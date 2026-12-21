const { DatabaseSync } = require('node:sqlite')
const crypto = require('node:crypto')
const scrypt = require('node:util').promisify(crypto.scrypt)
const token = () => crypto.randomBytes(32).toString('hex')
const digest = value => crypto.createHash('sha256').update(value).digest('hex')
const lifetime = 7 * 86400

function validData({saved, meals}) {
  const recipe = r => typeof r?.name === 'string' && Array.isArray(r.items) &&
    r.items.every(i => Array.isArray(i) && typeof i[0] === 'string') &&
    Array.isArray(r.steps) && r.steps.every(s => typeof s === 'string')
  return Array.isArray(saved) && saved.every(recipe) && meals && typeof meals === 'object' &&
    !Array.isArray(meals) && Object.entries(meals).every(([slot, entry]) =>
      /^\d{4}-\d\d-\d\d(Breakfast|Lunch|Dinner)$/.test(slot) &&
      recipe(entry?.recipe) && Number.isSafeInteger(entry.amount) && entry.amount > 0)
}

function accounts(server, filename, json, request) {
  const db = new DatabaseSync(filename)
  server.on('close', () => db.close())
  db.exec("CREATE TABLE IF NOT EXISTS users (email TEXT PRIMARY KEY, salt TEXT, hash TEXT, data TEXT DEFAULT '{\"saved\":[],\"meals\":{}}', revision INTEGER DEFAULT 0); CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, email TEXT, expires INTEGER)")
  const attempts = new Map()
  return async function handle(req, res, path) {
    res.setHeader('Cache-Control', 'no-store')
    const fail = (status, error) => json(res, status, {error})
    const now = Date.now()
    const cookie = req.headers.cookie?.match(/(?:^|;\s*)mealraja=([a-f0-9]{64})(?:;|$)/)?.[1]
    const id = digest(cookie || '')
    const setCookie = value => res.setHeader('Set-Cookie', 'mealraja=' + value +
      '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + (value ? lifetime : 0) +
      (process.env.SECURE_COOKIE === '1' ? '; Secure' : ''))
    const session = () => db.prepare('SELECT email,data,revision FROM sessions JOIN users USING(email) WHERE id=? AND expires>?').get(id, Date.now())
    if (path === '/api/session' && req.method === 'GET') {
      const user = session()
      return json(res, 200, user ? {email:user.email, revision:user.revision, ...JSON.parse(user.data)} : {email:null})
    }
    if (req.method !== 'POST') return fail(405, 'POST required')
    if (req.headers['content-type'] !== 'application/json' ||
        (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin'))
      return fail(403, 'Same-origin JSON required')
    let body
    try {
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > (path === '/api/data' ? 4194304 : 4096)) return fail(413, 'Data too large')
        chunks.push(chunk)
      }
      body = JSON.parse(Buffer.concat(chunks))
      if (!body || typeof body !== 'object') throw new Error()
    } catch { return fail(400, 'Invalid JSON') }
    if (path === '/api/generate') {
      const user = session()
      if (!user) return fail(401,'Log in to generate an AI recipe, or use the local builder.')
      const [status,result] = await require('./chef')(body.ingredients,user.email,request)
      return json(res,status,result)
    }
    if (path === '/api/logout') {
      db.prepare('DELETE FROM sessions WHERE id=?').run(id)
      setCookie('')
      return json(res, 200, {ok:true})
    }
    if (path === '/api/data') {
      const user = session()
      if (!user || user.email !== body.email) return fail(401, 'Account changed or session expired. Reload to sign in.')
      if (!validData(body)) return fail(400, 'Invalid recipes or meal plan')
      const data = JSON.stringify({saved:body.saved, meals:body.meals})
      if (body.revision !== user.revision) return fail(409, 'Another tab changed your data. Reload before editing.')
      db.prepare('UPDATE users SET data=?,revision=revision+1 WHERE email=?').run(data,user.email)
      return json(res, 200, {revision:user.revision+1})
    }
    const email = typeof body.email === 'string' && body.email.trim().toLowerCase()
    const password = body.password
    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== 'string' || password.length < 12 || password.length > 256)
      return fail(400, 'Enter a valid email and a password of 12 to 256 characters.')
    for (const [ip, limit] of attempts) if (limit.until <= now) attempts.delete(ip)
    const ip = req.socket.remoteAddress
    const limit = attempts.get(ip) || {count:0,until:now+60000}
    attempts.set(ip, limit)
    if (++limit.count > 20) return fail(429, 'Too many attempts. Try again in a minute.')
    const register = path === '/api/register'
    const user = db.prepare('SELECT salt,hash FROM users WHERE email=?').get(email)
    const salt = register ? token() : user?.salt || token()
    const hash = await scrypt(password, salt, 64, {N:32768, r:8, p:3, maxmem:67108864})
    if (register) {
      const result = db.prepare('INSERT OR IGNORE INTO users(email,salt,hash) VALUES(?,?,?)').run(email,salt,hash.toString('hex'))
      if (!result.changes) return fail(409, 'Email already registered. Please log in.')
    } else if (!user || !crypto.timingSafeEqual(hash,Buffer.from(user.hash,'hex'))) {
      return fail(401, 'Incorrect email or password.')
    }
    const value = token()
    db.prepare('DELETE FROM sessions WHERE id=? OR expires<=?').run(id,now)
    db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(value),email,now+lifetime*1000)
    setCookie(value)
    json(res, 200, {email})
  }
}
module.exports = accounts
