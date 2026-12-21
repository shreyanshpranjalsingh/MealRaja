const http = require('node:http')
const fs = require('node:fs/promises')
const types = {
  '/kitchen.js':'text/javascript',
  '/manifest.webmanifest':'application/manifest+json',
  '/sw.js':'text/javascript',
  '/icon-192.png':'image/png',
  '/icon-512.png':'image/png',
  '/cooker.png': 'image/png',
  '/index.html': 'text/html',
  '/style.css': 'text/css',
  '/script.js': 'text/javascript'
}

function json(res, status, body) {
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'})
  res.end(JSON.stringify(body))
}

function createServer(request = fetch, filename = __dirname + '/mealraja.sqlite') {
  const server = http.createServer(async (req, res) => {
    let url
    try {
      url = new URL(req.url, 'http://localhost')
    } catch {
      return json(res, 400, {error: 'Invalid URL'})
    }
    if (['/api/generate','/api/session','/api/register','/api/login','/api/logout','/api/data'].includes(url.pathname)) {
      try { return await account(req, res, url.pathname) }
      catch { return json(res, 500, {error:'Account service unavailable'}) }
    }
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.setHeader('Allow', 'GET, HEAD')
      return json(res, 405, {error: 'Method not allowed'})
    }
    if (url.pathname === '/api/health') return json(res, 200, {status: 'ok'})
    if (url.pathname === '/api/recipes') {
      const query = url.searchParams.get('q')?.trim()
      if (!query || query.length > 100) {
        return json(res, 400, {error: 'Enter a search term of 1 to 100 characters'})
      }
      const endpoint = new URL('https://www.themealdb.com/api/json/v1/1/search.php')
      endpoint.searchParams.set('s', query)
      try {
        const response = await request(endpoint, {signal: AbortSignal.timeout(7000)})
        if (!response.ok) throw new Error('Search failed')
        const {meals} = await response.json()
        if (meals !== null && !Array.isArray(meals)) throw new Error('Invalid response')
        return json(res, 200, {meals: meals ?? []})
      } catch (error) {
        return json(res, error.name === 'TimeoutError' ? 504 : 502, {error: 'Recipe search unavailable'})
      }
    }
    const path = url.pathname === '/' ? '/index.html' : url.pathname
    if (!Object.hasOwn(types, path)) return json(res, 404, {error: 'Not found'})
    try {
      const file = await fs.readFile(__dirname + path)
      res.writeHead(200, {'Content-Type': types[path]})
      res.end(file)
    } catch {
      json(res, 500, {error: 'Unable to load file'})
    }
  })
  const account = require('./accounts')(server, filename, json, request)
  return server
}

if (require.main === module) {
  const host = process.env.HOST || '127.0.0.1'
  const server = createServer()
  server.listen(Number(process.env.PORT || 8080), host, () => {
    console.log('MealRaja running at http://' + host + ':' + server.address().port)
  })
}

module.exports = {createServer}
