const test = require('node:test')
const assert = require('node:assert/strict')
const {createServer} = require('./server')

test('MealRaja routes', async t => {
  const server = createServer(async url => {
    if (url.searchParams.get('s') === 'fail') return new Response(null, {status: 503})
    return Response.json({meals: [{strMeal: url.searchParams.get('s')}]})
  }, ':memory:')
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const get = (path, options) => fetch('http://127.0.0.1:' + server.address().port + path, options)
  assert.equal((await get('/')).status, 200)
  assert.equal((await get('/server.js')).status, 404)
  assert.deepEqual(await (await get('/api/health')).json(), {status: 'ok'})
  assert.equal((await get('/api/recipes')).status, 400)
  assert.equal((await get('/api/recipes?q=fail')).status, 502)
  assert.equal((await get('/api/recipes', {method: 'POST'})).status, 405)
  assert.deepEqual(await (await get('/api/recipes?q=fish+%26+chips')).json(),
    {meals: [{strMeal: 'fish & chips'}]})
})

test('accounts persist across restarts and isolate favorites and meal plans', async t => {
  const fs = require('node:fs')
  const path = require('node:path')
  const folder = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'mealraja-'))
  const file = path.join(folder,'test.sqlite')
  let server
  async function start(){
    server=createServer(fetch,file)
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  }
  const stop=()=>new Promise(resolve=>server.close(resolve))
  await start()
  t.after(async()=>{
    await stop()
    fs.unlinkSync(file)
    fs.rmdirSync(folder)
  })
  let cookie=''
  async function call(route,body,status=200){
    const res=await fetch('http://127.0.0.1:'+server.address().port+'/api/'+route,{
      headers:{cookie,'content-type':'application/json'},
      method:body?'POST':'GET',body:JSON.stringify(body)
    })
    assert.equal(res.status,status)
    if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
    return res.json()
  }
  const credentials={email:'one@example.org',password:'example passphrase'}
  const recipe={name:'Soup',items:[['carrot',1,'cup']],steps:['Cook']}
  const data={email:credentials.email,revision:0,saved:[recipe],meals:{'2026-12-21Lunch':{recipe,amount:2}}}
  await call('data',data,401)
  await call('register',credentials)
  await call('register',credentials,409)
  await call('data',data)
  await call('data',data,409)
  const original=cookie
  await call('logout',{})
  cookie=original
  assert.equal((await call('session')).email,null)
  await call('register',{...credentials,email:'two@example.org'})
  assert.deepEqual((await call('session')).saved,[])
  await call('data',data,401)
  await stop()
  await start()
  await call('login',{...credentials,password:'wrong password'},401)
  await call('login',credentials)
  assert.deepEqual(await call('session'),{...data,revision:1})
})
