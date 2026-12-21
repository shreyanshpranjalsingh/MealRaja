const {test}=require('node:test')
const assert=require('node:assert/strict')
const {pantryIdeas,groceries,planBudget,commandFor}=require('./kitchen')
const generate=require('./chef')
const {createServer}=require('./server')

test('pantry matches Hindi and English and grocery items scale across meals',()=>{
  const [recipe]=pantryIdeas('आलू, pyaz, tomato, rice',[])
  assert.equal(recipe.type,'Lunch')
  assert.equal(recipe.items.length,7)
  const list=groceries([{recipe,amount:1},{recipe,amount:3}])
  assert.ok(list.includes('cooked rice · 4 cup'))
  assert.ok(list.includes('potato · 160 g'))
  assert.ok(list.includes('salt · 1 tsp'))
  assert.equal(list.length,7)
  assert.deepEqual(pantryIdeas('  , ',[]),[])
})

test('budget respects occupied slots, minimum cost, and serving count',()=>{
  const a={name:'A',type:'Lunch'}, b={name:'B',type:'Dinner'}
  const slots=[{id:'old',entry:{recipe:b,amount:1}}, {id:'new',time:'Lunch'},{id:'later',time:'Dinner'}]
  const prices={A:30,B:60}
  assert.match(planBudget(slots,prices,[a,b],179,2).error,/180/)
  const result=planBudget(slots,prices,[a,b],180,2)
  assert.equal(result.cost,180)
  assert.deepEqual(Object.keys(result.additions),['new','later'])
  assert.equal(result.additions.later.amount,2)
  assert.equal(planBudget(slots,prices,[a,b],240,2).cost,240)
})
test('commands accept either language and ignore unrelated speech',()=>{
  assert.equal(commandFor('Next step!'),'next')
  assert.equal(commandFor('पिछला चरण।'),'back')
  assert.equal(commandFor('टाइमर शुरू करो'),'start')
  assert.equal(commandFor('pause timer'),'pause')
  assert.equal(commandFor('दोहराओ'),'repeat')
  assert.equal(commandFor('next week'),undefined)
})
test('AI generation validates output and handles missing credentials',async()=>{
  const recipe={name:'Rice',type:'Lunch',items:[['rice',1,'cup']],steps:['Cook rice'],time:20}
  const mock=data=>async()=>Response.json({choices:[{message:{content:JSON.stringify(data)}}]})
  const [code,result]=await generate('rice','test',mock(recipe),'mock')
  assert.equal(code,200)
  assert.deepEqual(result.items,recipe.items)
  assert.equal((await generate('rice','test',mock({}),'mock'))[0],502)
  assert.equal((await generate('rice','test',mock({}),''))[0],503)
})
test('install assets are served and anonymous AI requests are blocked',async t=>{
  const server=createServer(fetch,':memory:')
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const url='http://127.0.0.1:'+server.address().port
  const manifest=await (await fetch(url+'/manifest.webmanifest')).json()
  for(const path of [...manifest.icons.map(i=>i.src),'/sw.js','/kitchen.js',manifest.start_url]){
    assert.equal((await fetch(url+path)).status,200)
  }
  assert.equal((await fetch(url+'/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,401)
})
