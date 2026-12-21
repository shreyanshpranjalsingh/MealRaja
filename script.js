const $=id=>document.getElementById(id)
const recipes=[
['Butter Chicken','Indian','Dinner',40,'1603894584373-5ac82b2ae398','300 g chicken breast|2 tbsp butter|1 cup tomato puree|0.5 cup cream|2 tsp garam masala|1 tsp grated garlic|0.5 tsp salt','Cube the chicken and brown in melted butter for 6 minutes.|Stir in garlic, spices and salt. Add tomato puree and simmer for 20 minutes, until chicken is cooked through.|Stir in cream and cook gently for 3 minutes.'],
['Fluffy Pancakes','American','Breakfast',20,'1528207776546-365bb710ee93','1 cup flour|1 tsp baking powder|1 tbsp sugar|1 whole egg|0.75 cup milk|1 tbsp butter','Mix the dry ingredients. Whisk in egg and milk just until combined.|Melt butter in a skillet over medium heat. Add batter a quarter cup at a time.|When bubbles appear, flip and cook until golden and set.'],
['Margherita Pizza','Italian','Lunch',25,'1574071318508-1cdbab80d002','250 g pizza dough|0.5 cup tomato sauce|125 g mozzarella|8 leaves basil|1 tbsp olive oil','Preheat oven to 240°C with a baking tray inside.|Stretch dough thinly on parchment. Spread sauce and add sliced cheese.|Transfer to the hot tray and bake for 10–14 minutes until crisp. Finish with basil and oil.'],
['Veg Fried Rice','Chinese','Dinner',20,'1603133872878-684f208fb84b','2 cups cooked rice|1 cup diced carrots and peas|2 tbsp soy sauce|1 tbsp sesame oil|2 cloves garlic|2 whole spring onions','Heat oil in a wok. Fry chopped garlic and spring onion whites for 30 seconds.|Stir-fry carrots and peas until tender. Add rice and soy sauce.|Toss over high heat until steaming hot. Top with sliced onion greens.'],
['Chocolate Brownies','American','Dessert',35,'1606313564200-e75d5e30476c','50 g butter|60 g sugar|1 whole egg|25 g cocoa powder|35 g flour','Heat oven to 175°C. Melt butter and mix with sugar.|Cool slightly, beat in egg and fold in flour and cocoa.|Spread in a lined small loaf tin. Bake for 20–25 minutes until a skewer comes out with moist crumbs.'],
['Avocado Toast','Australian','Breakfast',10,'1541519227354-08fa5d50c44d','4 slices bread|1 whole avocado|1 tbsp lemon juice|0.25 tsp salt|0.5 tsp chilli flakes','Toast the bread until crisp.|Mash avocado with lemon and salt. Spread on toast and finish with chilli flakes.'],
['Tomato Pasta','Italian','Lunch',25,'1621996346565-e3dbc646d9a9','180 g spaghetti|1 cup crushed tomatoes|2 cloves garlic|1 tbsp olive oil|1 tsp salt|2 litres water','Boil water with salt and cook spaghetti according to packet directions. Drain.|Meanwhile soften sliced garlic in oil. Add tomatoes and simmer for 12 minutes.|Toss pasta through the sauce.'],
['Mango Lassi','Indian','Drinks',5,'1553530666-ba11a7da3888','1 cup diced mango|1 cup plain yogurt|0.5 cup milk|1 tbsp sugar|0.25 tsp cardamom','Blend mango with milk and sugar until smooth.|Add yogurt and cardamom. Blend briefly and serve chilled.'],
['Potato Wedges','British','Snacks',40,'1573080496219-bb080dd4f877','400 g potatoes|1 tbsp oil|1 tsp paprika|0.5 tsp salt','Heat oven to 220°C. Cut potatoes into even wedges.|Toss with oil, paprika and salt. Spread on a tray.|Roast for 30–35 minutes, turning halfway, until tender and crisp.'],
['Greek Salad','Greek','Lunch',10,'1540420773420-3366772f4999','2 whole tomatoes|1 whole cucumber|80 g feta|12 whole olives|1 tbsp olive oil|1 tsp lemon juice','Chop tomatoes and cucumber. Toss with olives.|Add crumbled feta and dress with oil and lemon juice.'],
['Masala Chai','Indian','Drinks',12,'1571934811356-5cc061b6821f','1 cup water|1 cup milk|2 tsp black tea|2 tsp sugar|2 pods cardamom|1 tsp grated ginger','Boil water with crushed cardamom and ginger for 4 minutes.|Add tea, milk and sugar. Simmer gently for 4 minutes then strain.'],
['Banana Smoothie','American','Breakfast',5,'1553530666-ba11a7da3888','2 whole bananas|1 cup milk|0.5 cup yogurt|1 tbsp honey','Peel and slice bananas.|Blend all ingredients until creamy and serve immediately.']
].map(([name,area,type,time,image,list,steps])=>({name,area,type,time,image:'https://images.unsplash.com/photo-'+image+'?auto=format&fit=crop&w=1250&q=85',items:list.split('|').map(line=>{let [n,u,...food]=line.split(' ');return [food.join(' '),+n,u]}),steps:steps.split('|')}))
let saved=[]
let category='All',onlySaved=false,current,visible=[],extra=[],timer,version=0
const key=r=>r.name.toLowerCase()
const liked=r=>saved.some(s=>key(s)===key(r))
function el(tag,value,cls){let e=document.createElement(tag);if(value!=null)e.textContent=value;if(cls)e.className=cls;return e}
function art(r){
 const box=el('div',null,'art'),c=el('canvas'),g=c.getContext('2d')
 c.width=900;c.height=600
 const disc=(x,y,size,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,size,0,Math.PI*2);g.fill()}
 let seed=r.name.charCodeAt(0),rand=()=>((seed=seed*16807%2147483647)/2147483647)
 g.fillStyle='#39261d';g.fillRect(0,0,900,600)
 for(let i=0;i<18000;i++)disc(rand()*900,rand()*600,rand()*2,'#ffd39b12')
 g.translate(460,300)
 ;['#160d09','#bd915d','#272422','#151311'].forEach((color,i)=>disc(0,0,[281,267,261,243][i],color))
 const colors=['#c4430c','#daa04a','#e47723','#dfb960','#612c16','#86aa38','#d65617','#ffb91e','#e99828','#508329','#b96829','#f4df9a']
 let index=recipes.indexOf(r),base=colors[index]||colors[0]
 disc(0,0,230,base)
 for(let i=0;i<2700;i++){let a=rand()*7,d=225*Math.sqrt(rand());disc(Math.sin(a)*d,Math.cos(a)*d,rand()*5,i%2?'#fff3ba22':'#4b070024')}
 if(r.type!=='Drinks'){
 for(let i=0;i<60;i++){g.rotate(2.4);let d=25*Math.sqrt(i);g.fillStyle='#41160055';g.fillRect(d-21,-18,49,48);g.fillStyle=index===2?'#fff1be':base;g.fillRect(d-23,-24,46,46);g.fillStyle='#ffcf6a66';g.fillRect(d-22,-23,41,10)}
 g.beginPath();for(let t=0;t<18;t+=.05)g.lineTo(10*t*Math.cos(t),8*t*Math.sin(t));g.strokeStyle='#fff1c9';g.lineWidth=5;g.stroke()
 for(let i=0;i<48;i++){g.rotate(rand()*5);disc(rand()*195,0,rand()*9,index===1||index===4?'#382434':'#63a22d')}
 }
 if(r.image){const img=new Image();img.alt='';img.onload=()=>box.append(img);img.src=r.image}
 box.append(c);return box
}
function info(r){return [r.area,r.type,r.time&&r.time+' min'].filter(Boolean).join('   •   ')}
function heart(b,r){b.textContent=liked(r)?'♥':'♡';b.setAttribute('aria-label',(liked(r)?'Unsave ':'Save ')+r.name);b.onclick=()=>{saved=liked(r)?saved.filter(s=>key(s)!==key(r)):[...saved,r];persist('mealraja',saved);render();heart($('favorite'),current)}}
function feature(r){
 current=r;$('title').textContent=r.name;$('meta').textContent=info(r);heart($('favorite'),r)
 $('label').textContent=r===recipes[0]?'✦   RECIPE OF THE DAY':'✦   FEATURED RECIPE'

 $('scene').replaceChildren(art(r))


}
function render(){
 $('count').textContent=saved.length||'';$('home').classList.toggle('active',!onlySaved);$('saved').classList.toggle('active',onlySaved)
 let q=$('query').value.trim().toLowerCase()
 visible=(onlySaved?saved:[...recipes,...extra]).filter(r=>(category==='All'||category===r.type)&&[r.name,r.area,r.type,...r.items.map(i=>i[0])].join(' ').toLowerCase().includes(q))
 $('heading').textContent=onlySaved?'Saved recipes':q?'Search results':'Explore recipes'
 $('grid').replaceChildren();$('filters').replaceChildren()
 for(let type of ['All','Breakfast','Lunch','Dinner','Snacks','Dessert','Drinks']){
 let b=el('button',type,category===type?'chosen':'');b.onclick=()=>{category=type;$('query').value='';search()};$('filters').append(b)}
 $('status').textContent=visible.length?'':onlySaved&&!saved.length?'Tap a heart to save your first recipe.':'No matches. Try another meal or ingredient.'
 for(let r of visible){
 let card=el('article'),b=el('button'),p=el('div',null,'photo'),h=el('button',null,'heart')
 p.append(art(r));b.append(p,el('h3',r.name),el('p',info(r)));heart(h,r);b.onclick=()=>{feature(r);details(r)};card.append(b,h);$('grid').append(card)
 }
}
let people=2
function details(r){
 const d=$('details'),form=el('form',null,'people')
 const label=el('label','How many people are you cooking for?')
 const input=el('input'),submit=el('button','Show recipe','primary')
 input.type='number';input.min=1;input.step=1;input.required=true
 input.id='people';input.value=people;label.htmlFor=input.id
 form.append(label,input,submit)
 if(!r.time)form.append(el('p','This online recipe has no serving count, so the original quantities will be shown.'))
 form.onsubmit=e=>{
  e.preventDefault()
  if(!Number.isSafeInteger(input.valueAsNumber)||input.valueAsNumber<1)return
  people=input.valueAsNumber
  showRecipe(r)
 }
 d.replaceChildren(el('h2',r.name),form)
 $('recipe').showModal();$('recipe').scrollTop=0
 input.focus();input.select()
}
// Approximate kcal, protein, carbohydrate and fat (g) per listed kitchen unit.
// Gram entries are per 100 g. Assumes raw meat, dry pasta and whole dairy.
const nutrients={
 'g chicken breast':[120,22.5,0,2.6],'tbsp butter':[102,.1,0,11.5],
 'cup tomato puree':[95,4.1,22,.5],'cup cream':[810,6.8,6.8,86],
 'tsp garam masala':[7,.3,1.2,.3],'tsp grated garlic':[4,.2,1,0],
 'tsp salt':[0,0,0,0],'cup flour':[455,13,95,1.2],
 'tsp baking powder':[2,0,1,0],'tbsp sugar':[49,0,12.6,0],
 'whole egg':[72,6.3,.4,4.8],'cup milk':[149,7.7,11.7,7.9],
 'g pizza dough':[250,8,48,3],'cup tomato sauce':[59,3,13,.7],
 'g mozzarella':[300,22,2.2,22],'leaves basil':[.2,0,0,0],
 'tbsp olive oil':[119,0,0,13.5],'cups cooked rice':[205,4.3,44.5,.4],
 'cup diced carrots and peas':[80,4,16,.5],'tbsp soy sauce':[9,1.3,.8,.1],
 'tbsp sesame oil':[120,0,0,13.6],'cloves garlic':[4,.2,1,0],
 'whole spring onions':[5,.3,1.1,0],'g butter':[717,.9,.1,81],
 'g sugar':[387,0,100,0],'g cocoa powder':[228,19.6,58,13.7],
 'g flour':[364,10.3,76.3,1],'slices bread':[80,3,15,1],
 'whole avocado':[240,3,13,22],'tbsp lemon juice':[3,0,1,0],
 'tsp chilli flakes':[6,.2,1,.3],'g spaghetti':[371,13,75,1.5],
 'cup crushed tomatoes':[76,4,17,.7],'litres water':[0,0,0,0],
 'cup diced mango':[99,1.4,25,.6],'cup plain yogurt':[149,8.5,11.4,8],
 'tsp cardamom':[6,.2,1.4,.1],'g potatoes':[77,2,17.5,.1],
 'tbsp oil':[120,0,0,13.6],'tsp paprika':[6,.3,1.2,.3],
 'whole tomatoes':[22,1.1,4.8,.2],'whole cucumber':[45,2,11,.3],
 'g feta':[265,14,4,21.5],'whole olives':[5,0,.2,.5],
 'tsp lemon juice':[1,0,.3,0],'cup water':[0,0,0,0],
 'tsp black tea':[0,0,0,0],'tsp sugar':[16,0,4.2,0],
 'pods cardamom':[1,0,.2,0],'tsp grated ginger':[2,0,.4,0],
 'whole bananas':[105,1.3,27,.4],'cup yogurt':[149,8.5,11.4,8],
 'tbsp honey':[64,.1,17.3,0]
}
function nutritionFor(r,servings){
 if(!r.time)return null
 const total=[0,0,0,0]
 for(const [food,quantity,unit] of r.items){
  const values=nutrients[unit+' '+food]
  if(!values)return null
  const scale=quantity*servings/2/(unit==='g'?100:1)
  values.forEach((value,i)=>total[i]+=value*scale)
 }
 return total
}
function displayNutrition(box,r,amount){
 const each=nutritionFor(r,1),all=nutritionFor(r,amount)
 box.replaceChildren(el('h3','Estimated nutrition'))
 if(!each){
  box.append(el('p','Nutrition unavailable for this recipe.'))
  return
 }
 const table=el('table')
 const header=table.insertRow()
 for(const label of ['Nutrient','Per person','Total ('+amount+')'])header.append(el('th',label))
 ;['Calories','Protein','Carbs','Fat'].forEach((name,i)=>{
  const row=table.insertRow()
  row.append(el('th',name))
  for(const n of [each[i],all[i]])row.insertCell().textContent=i?n.toFixed(1)+' g':Math.round(n)+' kcal'
 })
 box.append(table,el('small','Based on standard portions and whole dairy. Brands and ingredient sizes vary. Totals use unrounded values.'))
}

function showRecipe(r){
 const nutrition=el('section',null,'nutrition')
 nutrition.setAttribute('aria-live','polite')
 const d=$('details'),list=el('div'),steps=el('ol')
 d.replaceChildren(el('h2',r.name),el('p',info(r)))
 if(r.video){let link=el('a','Watch cooking video ↗');link.href='https://www.youtube.com/watch?v='+r.video;link.target='_blank';link.rel='noopener';d.append(link)}
 const cookButton=el('button','Start cooking assistant','primary cookStart')
 cookButton.disabled=!r.steps.length
 cookButton.onclick=()=>startCooking(r,amount,list)
 d.append(cookButton,el('h3','Ingredients'))
 let amount=people,number=el('span')
 const planButton=el('button','＋ Add to planner')
 planButton.onclick=()=>editMeal(dateKey(new Date()),mealTimes.includes(r.type)?r.type:'Dinner',r,amount)
 function update(){
 people=amount
 number.textContent='  '+amount+(amount===1?' person':' people')+'  '
 displayNutrition(nutrition,r,amount)
 list.replaceChildren()
 for(let [food,n,u] of r.items){
 let row=el('div',null,'row')
 row.append(el('span',food),el('b',r.time?Number((n*amount/2).toFixed(3))+' '+u:n||'As needed'));list.append(row)}
 }
 if(r.time){
 let minus=el('button','−'),plus=el('button','+')
 minus.onclick=()=>{amount=Math.max(1,amount-1);update()};plus.onclick=()=>{amount++;update()};d.append(minus,number,plus)
 }else d.append(el('p','Cooking for '+amount+(amount===1?' person':' people')+'. TheMealDB does not specify servings. Quantities are unchanged.'))
 update();for(let s of r.steps)steps.append(el('li',s))
 d.append(planButton,list,nutrition,el('h3','Method'),steps);$('recipe').scrollTop=0
 $('close').focus()
}
function convert(m){
 let items=[]
 for(let i=1;i<=20;i++){let name=m['strIngredient'+i]?.trim();if(name)items.push([name,m['strMeasure'+i]?.trim()])}
 return {name:m.strMeal,area:m.strArea,type:m.strCategory,image:m.strMealThumb,items,steps:m.strInstructions.split(/\r?\n/).filter(s=>s.trim()),video:m.strYoutube?.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1]}
}
function search(immediate=false){
 clearTimeout(timer);let id=++version,q=$('query').value.trim();extra=[];render()
 if(visible.length&&visible[0]!==current)feature(visible[0])
 if(q.length<2||onlySaved||visible.length)return
 $('status').textContent='Searching more recipes…'
 timer=setTimeout(async()=>{
 try{
 const endpoint=location.protocol==='file:'?'https://www.themealdb.com/api/json/v1/1/search.php?s=':'/api/recipes?q='
 const res=await fetch(endpoint+encodeURIComponent(q),{signal:AbortSignal.timeout(8000)})
 if(!res.ok)throw new Error('Recipe search unavailable')
 const data=await res.json();if(id!==version)return
 extra=(data.meals||[]).map(convert);render();if(visible.length)feature(visible[0])
 }catch{if(id===version)$('status').textContent='No local matches. Online search is unavailable right now.'}
 },immediate?0:400)
}
$('query').oninput=()=>{category='All';search()}
$('search').onsubmit=e=>{e.preventDefault();category='All';search(true);$('hero').scrollIntoView({behavior:'smooth'})}
$('open').onclick=()=>details(current)
$('close').onclick=()=>$('recipe').close()
function setPhotoView(enabled){
 $('recipe').classList.toggle('photo-view',enabled)
 $('photoToggle').textContent=enabled?'Back to recipe':'View full-screen photo'
}
$('photoToggle').onclick=()=>setPhotoView(!$('recipe').classList.contains('photo-view'))
$('recipe').onclose=()=>setPhotoView(false)

function change(step){let a=visible.length>1?visible:recipes;feature(a[(a.indexOf(current)+step+a.length)%a.length])}
$('next').onclick=()=>change(1);$('prev').onclick=()=>change(-1)
function reset(savedOnly){onlySaved=savedOnly;category='All';$('query').value='';search()}
$('home').onclick=()=>reset(false);$('saved').onclick=()=>{reset(true);$('browse').scrollIntoView({behavior:'smooth'})}
$('random').onclick=()=>{let old=current;reset(false);let options=recipes.filter(r=>r!==old);feature(options[Math.floor(Math.random()*options.length)])}
const videos='nHj09xU40bM 9zCVCL4V8JQ GSxWfKv2vl8 hoZccEa0Pqo y3CUrEc7EhU 2ezxWTSao4A w0tzHlOOiyE wXQXhLEk_hI i5ZWRViXO8c kwq4vl610iY GNUovVDU4Xk wA8pUeXPIXY'.split(' ')
recipes.forEach((r,i)=>r.video=videos[i])
const welcome=document.querySelector('.welcome')
function skipWelcome(){
 welcome.remove()
 document.removeEventListener('keydown',skipWelcome)
}
welcome.addEventListener('click',skipWelcome)
document.addEventListener('keydown',skipWelcome)
setTimeout(skipWelcome,1800)
render();feature(recipes[0])

/* Weekly planner. Use local calendar dates, including across time-zone changes. */
const mealTimes=['Breakfast','Lunch','Dinner']
const planStore='mealraja.weekly.v1'
let meals={},week=monday(new Date()),choices=[],editing='',storageOK=true
function dateKey(date){
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
function shiftDay(date,n){
 return new Date(date.getFullYear(),date.getMonth(),date.getDate()+n,12)
}
function monday(date){return shiftDay(date,-((date.getDay()+6)%7))}
function shortDate(date){return date.toLocaleDateString('en-GB',{day:'numeric',month:'short'})}
function dailyNutrition(entries){
 const totals=[0,0,0,0]
 let known=0
 for(const entry of entries){
  const values=nutritionFor(entry.recipe,1)
  if(!values)continue
  known++
  values.forEach((v,i)=>totals[i]+=v)
 }
 if(!known)return entries.length?'Nutrition unavailable':''
 const [k,p,c,f]=totals.map(Math.round)
 return (known<entries.length?'Partial · ':'')+k+' kcal · '+p+' g protein · '+c+' g carbs · '+f+' g fat'
}
function drawWeek(){
 const end=shiftDay(week,6)
 $('weekLabel').textContent=shortDate(week)+(week.getFullYear()!==end.getFullYear()?' '+week.getFullYear():'')+' – '+shortDate(end)+' '+end.getFullYear()
 $('days').replaceChildren()
 let count=0
 for(let i=0;i<7;i++){
  const date=shiftDay(week,i),day=dateKey(date),row=el('section',null,'planDay')
  const title=el('h3',date.toLocaleDateString('en-GB',{weekday:'short'})+' '+shortDate(date))
  if(day===dateKey(new Date()))title.className='today'
  row.append(title)
  const entries=[]
  for(const time of mealTimes){
   const entry=meals[day+time],b=el('button',null,'mealSlot')
   b.append(el('small',time))
   if(entry){
    entries.push(entry)
    b.classList.add('filled')
    b.append(el('strong',entry.recipe.name),el('small',entry.amount+(entry.amount===1?' person':' people')))
   }else b.append(el('span','＋ Add'))
   b.onclick=()=>editMeal(day,time)
   row.append(b)
  }
  count+=entries.length
  if(entries.length)row.append(el('small',dailyNutrition(entries),'daily'))
  $('days').append(row)
 }
 $('progress').textContent=count+' of 21 meals planned · '+storageStatus()
}
function openWeek(){
 drawWeek()
 if(!$('planner').open)$('planner').showModal()
 $('planner').scrollTop=0
}
function slotKey(){return $('mealDate').value+$('mealTime').value}
function slotNote(){
 const existing=meals[slotKey()]
 const warnings=[]
 if(existing&&slotKey()!==editing)warnings.push('Saving will replace '+existing.recipe.name+'.')
 if(!choices[$('mealChoice').selectedIndex]?.time)warnings.push('Original quantities only. Nutrition unavailable.')
 $('slotNote').textContent=warnings.join(' ')
}
function editMeal(day,time,recipe,amount){
 const entry=meals[day+time]
 editing=!recipe&&entry?day+time:''
 $('slotTitle').textContent=editing?'Edit meal':'Plan a meal'
 $('mealDate').value=day
 $('mealTime').value=time
 $('mealCount').value=amount||entry?.amount||people
 $('removeMeal').hidden=!editing
 const selected=recipe||entry?.recipe
 choices=[...new Map([...recipes,...saved,...extra,...(selected?[selected]:[])].map(r=>[key(r),r])).values()]
 $('mealChoice').replaceChildren(...choices.map((r,i)=>new Option(r.name,String(i))))
 $('mealChoice').selectedIndex=choices.findIndex(r=>selected?key(r)===key(selected):r.type===time)
 slotNote()
 $('slot').showModal()
}
function commitMeal(remove){
 const date=new Date($('mealDate').value+'T12:00:00')
 if(!remove){
  const amount=$('mealCount').valueAsNumber
  if(!Number.isSafeInteger(amount)||amount<1)return
  if(meals[slotKey()]&&slotKey()!==editing&&!confirm('Replace the existing meal?'))return
  meals[slotKey()]={recipe:choices[$('mealChoice').selectedIndex],amount}
  week=monday(date)
 }
 if(editing&&(remove||editing!==slotKey()))delete meals[editing]
 persist(planStore,meals)
 $('slot').close()
 if($('recipe').open)$('recipe').close()
 openWeek()
}
$('planOpen').onclick=openWeek
$('weekBack').onclick=()=>{week=shiftDay(week,-7);drawWeek()}
$('weekNext').onclick=()=>{week=shiftDay(week,7);drawWeek()}
$('thisWeek').onclick=()=>{week=monday(new Date());drawWeek()}
$('slotForm').onchange=slotNote
$('slotForm').onsubmit=e=>{e.preventDefault();commitMeal(false)}
$('removeMeal').onclick=()=>commitMeal(true)

/* Guided cooking */
function suggestedSeconds(text){
 const match=text.match(/(\d+(?:\.\d+)?)(?:\s*(?:–|-|to)\s*\d+)?\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/i)
 if(!match)return 0
 const factor={s:1,m:60,h:3600}[match[2][0].toLowerCase()]
 const seconds=Math.round(Number(match[1])*factor)
 return seconds<=86400?seconds:0
}
function clockText(seconds){
 return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
}
let chimeContext
function ring(){
 if(chimeContext?.state!=='running')return
 for(const offset of [0,.35,.7]){
  const tone=chimeContext.createOscillator(),volume=chimeContext.createGain()
  const start=chimeContext.currentTime+offset
  tone.frequency.value=880
  volume.gain.setValueAtTime(.15,start)
  volume.gain.exponentialRampToValueAtTime(.001,start+.3)
  tone.connect(volume).connect(chimeContext.destination)
  tone.start(start);tone.stop(start+.31)
 }
}
const hindiSteps={
 'Butter Chicken':['चिकन के छोटे टुकड़े कर लें। मक्खन पिघलाएँ और चिकन को छह मिनट तक सुनहरा होने दें।','अब लहसुन, मसाले और नमक मिलाएँ। टमाटर की प्यूरी डालकर बीस मिनट तक धीमी आँच पर पकाएँ। ध्यान रखें कि चिकन अंदर तक पक जाए।','क्रीम मिलाएँ और धीमी आँच पर तीन मिनट और पकाएँ।'],
 'Fluffy Pancakes':['सारी सूखी सामग्री मिला लें। अंडा और दूध डालकर हल्के हाथ से फेंटें। बस इतना कि सब मिल जाए।','मध्यम आँच पर पैन में मक्खन पिघलाएँ। हर पैनकेक के लिए एक चौथाई कप घोल डालें।','जब ऊपर बुलबुले दिखने लगें, तो पैनकेक पलट दें। सुनहरा होने और अंदर तक पकने दें।'],
 'Margherita Pizza':['ओवन में बेकिंग ट्रे रखकर उसे दो सौ चालीस डिग्री सेल्सियस तक गरम करें।','बेकिंग पेपर पर पिज़्ज़ा का आटा पतला फैला लें। सॉस लगाएँ और चीज़ के स्लाइस रखें।','पिज़्ज़ा को गरम ट्रे पर रखें। दस से चौदह मिनट तक कुरकुरा होने तक बेक करें। ऊपर से बेसिल की पत्तियाँ और तेल डालें।'],
 'Veg Fried Rice':['कड़ाही में तेल गरम करें। कटा हुआ लहसुन और हरे प्याज़ का सफ़ेद हिस्सा तीस सेकंड तक भूनें।','गाजर और मटर डालकर नरम होने तक चलाते हुए भूनें। अब चावल और सोया सॉस मिलाएँ।','तेज़ आँच पर चलाते रहें, जब तक चावल से भाप उठने लगे। ऊपर से हरे प्याज़ की कटी हुई पत्तियाँ डालें।'],
 'Chocolate Brownies':['ओवन को एक सौ पचहत्तर डिग्री सेल्सियस तक गरम करें। मक्खन पिघलाकर उसमें चीनी मिलाएँ।','थोड़ा ठंडा होने दें। अंडा डालकर फेंटें और फिर मैदा और कोको हल्के हाथ से मिलाएँ।','एक छोटे लोफ़ टिन में बेकिंग पेपर लगाकर घोल फैलाएँ। बीस से पच्चीस मिनट तक बेक करें। सींक डालकर देखें, उस पर थोड़े नम टुकड़े चिपके होने चाहिए।'],
 'Avocado Toast':['ब्रेड को कुरकुरा होने तक सेंक लें।','एवोकाडो को नींबू के रस और नमक के साथ मसल लें। टोस्ट पर फैलाएँ और ऊपर से चिली फ्लेक्स छिड़कें।'],
 'Tomato Pasta':['नमक डालकर पानी उबालें। पैकेट पर दिए निर्देशों के अनुसार स्पेगेटी पकाएँ और पानी छान लें।','इस बीच, तेल में लहसुन के पतले टुकड़े नरम होने तक भूनें। टमाटर डालकर बारह मिनट धीमी आँच पर पकाएँ।','अब पास्ता को सॉस में अच्छी तरह मिला लें।'],
 'Mango Lassi':['आम, दूध और चीनी को मिक्सर में एकदम चिकना होने तक चलाएँ।','दही और इलायची मिलाएँ। कुछ पल और चलाएँ और ठंडी लस्सी परोसें।'],
 'Potato Wedges':['ओवन को दो सौ बीस डिग्री सेल्सियस तक गरम करें। आलू को बराबर आकार की मोटी फाँकों में काटें।','आलू में तेल, पपरिका और नमक मिलाकर ट्रे पर फैला दें।','तीस से पैंतीस मिनट तक बेक करें। आधा समय बीतने पर आलू पलट दें ताकि वे अंदर से नरम और बाहर से कुरकुरे हो जाएँ।'],
 'Greek Salad':['टमाटर और खीरा काट लें। अब जैतून के साथ मिलाएँ।','फ़ेटा चीज़ को चूरा करके डालें। ऊपर से तेल और नींबू का रस मिलाएँ।'],
 'Masala Chai':['पानी में कुटी हुई इलायची और अदरक डालकर चार मिनट तक उबालें।','चायपत्ती, दूध और चीनी डालें। धीमी आँच पर चार मिनट तक पकाएँ और फिर चाय छान लें।'],
 'Banana Smoothie':['केले छीलकर छोटे टुकड़ों में काट लें।','सारी सामग्री को मिक्सर में गाढ़ा और मुलायम होने तक चलाएँ। तुरंत परोसें।']
}
function startCooking(r,amount,list){
 const dialog=$('cook'),speech=window.speechSynthesis
 let index=0,reading=false,interval=null,remaining=0,deadline=0,timerStep=0
 $('cookName').textContent=r.name
 $('cookSummary').textContent=r.time?'Ingredients for '+amount+(amount===1?' person':' people'):'Ingredients · original quantities'
 $('cookItems').replaceChildren(list.cloneNode(true))
 dialog.querySelector('details').open=false
 $('voice').hidden=!speech||!window.SpeechSynthesisUtterance
 const language=$('voiceLanguage'),choice=$('voiceChoice')
 const builtin=recipes.find(item=>item.name===r.name&&JSON.stringify(item.steps)===JSON.stringify(r.steps))
 let translated=builtin?hindiSteps[r.name]:null,activeLine,voices=[],busy=false
 const hindi=()=>language.value==='hi'
 const preference=key=>{try{return localStorage.getItem('mealraja.'+key)}catch{}}
 function remember(key,value){try{localStorage.setItem('mealraja.'+key,value)}catch{}}
 language.value=preference('language')==='hi'&&translated?'hi':'en'
 function loadVoices(){
  const score=v=>(/Neerja|Swara|Kalpana|Heera|Veena|Samantha|Aria|Jenny|Sonia|Zira/i.test(v.name)?8:0)+
   (/natural|neural/i.test(v.name)?4:0)+(/[-_]IN$/i.test(v.lang)?2:0)
  voices=(speech?.getVoices()||[]).filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===language.value)
   .sort((a,b)=>score(b)-score(a))
  choice.replaceChildren(new Option(hindi()?'मधुर आवाज़ (ऑटो)':'Gentle (Auto)',''),
   ...voices.map(v=>new Option(v.name,v.voiceURI)))
  choice.value=preference('voice.'+language.value)||''
  if(choice.selectedIndex<0)choice.selectedIndex=0
  choice.disabled=!voices.length||$('voice').hidden
 }
 function voiceLabel(){
  $('voice').textContent=hindi()?(reading?'आवाज़ बंद करें':'सुनें'):(reading?'Turn voice off':'Read aloud')
 }
 function showInstruction(){
  const n=index+1,total=r.steps.length
  $('stepCount').textContent=hindi()?'चरण '+n+' / '+total:'Step '+n+' of '+total
  $('instruction').lang=language.value
  $('instruction').textContent=hindi()?translated[index]:r.steps[index]
  $('backStep').textContent=hindi()?'← पिछला':'← Back'
  $('nextStep').textContent=hindi()?(n===total?'समाप्त':'अगला →'):(n===total?'Finish':'Next step →')
  voiceLabel()
  if(reading)narrate()
 }
 function voiceError(){
  reading=false
  voiceLabel()
  $('voiceStatus').textContent=hindi()?'हिन्दी आवाज़ उपलब्ध नहीं है। डिवाइस में हिन्दी की आवाज़ जोड़ें।':'Could not play speech. Check your browser voice settings.'
 }
 function narrate(){
  activeLine=null
  speech.cancel()
  if(!voices.length&&speech.getVoices().length)return voiceError()
  const intro=hindi()?'चरण '+(index+1)+'। ':$('stepCount').textContent+'. '
  const line=new SpeechSynthesisUtterance(intro+$('instruction').textContent)
  activeLine=line
  const selected=voices.find(v=>v.voiceURI===choice.value)||voices[0]
  if(selected)line.voice=selected
  line.lang=selected?.lang||(hindi()?'hi-IN':'en-IN')
  line.rate=0.91
  line.pitch=1.06
  line.volume=0.9
  line.onerror=e=>{
   if(activeLine!==line||!reading||['interrupted','canceled'].includes(e.error)||!dialog.open)return
   commands.resume()
   voiceError()
  }
  commands.pause()
  line.onend=()=>{if(activeLine===line)commands.resume()}
  speech.speak(line)
 }
 $('voice').onclick=()=>{
  reading=!reading
  $('voiceStatus').textContent=''
  voiceLabel()
  if(reading)narrate()
  else {speech.cancel();commands.resume()}
 }
 const unavailable=$('voice').hidden?'Voice unavailable in this browser.':''
 $('voiceStatus').textContent=unavailable
 loadVoices()
 speech?.addEventListener('voiceschanged',loadVoices)
 choice.onchange=()=>{
  remember('voice.'+language.value,choice.value)
  if(reading)narrate()
 }
 language.onchange=async()=>{
  commands.stop()
  $('voiceStatus').textContent=unavailable
  if(hindi()&&!translated){
   let translator
   try{
    busy=true
    language.disabled=$('backStep').disabled=$('nextStep').disabled=$('voice').disabled=choice.disabled=true
    if(reading)speech.cancel()
    $('voiceStatus').textContent='Preparing Hindi translation…'
    translator=await window.Translator.create({sourceLanguage:'en',targetLanguage:'hi'})
    translated=[]
    for(const text of r.steps){
     if(!busy)return
     translated.push(await translator.translate(text))
    }
    if(!busy)return
    $('voiceStatus').textContent=unavailable
   }catch{
    if(!busy)return
    translated=null
    language.value='en'
    $('voiceStatus').textContent='Hindi translation unavailable for this online recipe. The 12 built-in recipes include Hindi.'
   }finally{
    translator?.destroy()
    if(busy){
     busy=false
     language.disabled=$('nextStep').disabled=$('voice').disabled=false
     $('backStep').disabled=index===0
    }
   }
  }
  if(translated)remember('language',language.value)
  commands.label()
  loadVoices()
  showInstruction()
 }
 function showTime(){
  $('clockFace').textContent=clockText(remaining)
  $('runTimer').textContent=interval!==null?'Pause':remaining?'Resume':'Start'
  $('mins').disabled=$('secs').disabled=remaining>0
 }
 function reset(){
  clearInterval(interval);interval=null;remaining=0
  const suggestion=suggestedSeconds(r.steps[index])
  $('mins').value=Math.floor(suggestion/60)
  $('secs').value=suggestion%60
  $('timerStatus').textContent=suggestion?'Suggested time for this step. Adjust before starting.':'Set a time for this step.'
  showTime()
  $('clockFace').textContent=clockText(suggestion)
 }
 function tick(){
  remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000))
  if(!remaining){
   clearInterval(interval);interval=null
   $('timerStatus').textContent='Time is up for step '+timerStep+'!'
   ring()
  }
  showTime()
 }
 $('timerForm').onsubmit=e=>{
  e.preventDefault()
  if(interval!==null){
   tick()
   if(!remaining)return
   clearInterval(interval);interval=null
   $('timerStatus').textContent='Paused · step '+timerStep
   showTime();return
  }
  if(!remaining){
   remaining=Number($('mins').value)*60+Number($('secs').value)
   if(!remaining){$('timerStatus').textContent='Enter at least one second.';return}
   timerStep=index+1
  }
  try{
   if(window.AudioContext){
    chimeContext??=new AudioContext()
    chimeContext.resume().catch(()=>{})
   }
  }catch{}
  deadline=Date.now()+remaining*1000
  interval=setInterval(tick,250)
  $('timerStatus').textContent='Timing step '+timerStep+' · Keep this tab open.'
  showTime()
 }
 $('timerForm').oninput=()=>{
  $('clockFace').textContent=clockText(Math.max(0,Number($('mins').value)*60+Number($('secs').value)))
 }
 $('resetTimer').onclick=reset
 function step(){
  $('cookProgress').max=r.steps.length
  $('cookProgress').value=index+1
  $('backStep').disabled=index===0
  if(!remaining)reset()
  showInstruction()
 }
 function exit(){
  if(remaining&&!confirm('Stop the timer and leave cooking mode?'))return
  busy=false
  language.disabled=$('nextStep').disabled=$('voice').disabled=false
  speech?.removeEventListener('voiceschanged',loadVoices)
  commands.stop()
  clearInterval(interval)
  if(reading){reading=false;speech.cancel()}
  dialog.close()
 }
 const commands=cookingCommands(language,()=>{
  if(!$('voice').hidden){reading=true;voiceLabel();narrate()}
 })
 $('backStep').onclick=()=>{if(index>0){index--;step()}}
 $('nextStep').onclick=()=>{if(index===r.steps.length-1)exit();else{index++;step()}}
 $('exitCook').onclick=exit
 dialog.oncancel=e=>{e.preventDefault();exit()}
 step()
 dialog.showModal()
 dialog.scrollTop=0
}

let accountEmail=null,revision=0,registering=false,pending=0,writes=Promise.resolve()
async function api(route,body){
 const response=await fetch('/api/'+route,{
  ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),
  signal:AbortSignal.timeout(route==='generate'?35000:15000)
 })
 const result=await response.json()
 if(!response.ok)throw new Error(result.error||'Account service unavailable')
 return result
}
function storageStatus(){
 if(pending)return 'Saving…'
 if(!storageOK)return 'Changes have not been saved.'
 return accountEmail?'Saved to your account':'Saved in this browser'
}
function persist(key,value){
 if(!accountEmail){
  try{localStorage.setItem(key,JSON.stringify(value));storageOK=true}
  catch{storageOK=false;alert('Browser storage unavailable. Changes will be lost on reload.')}
  return
 }
 const snapshot=structuredClone({email:accountEmail,saved,meals})
 pending++
 writes=writes.then(async()=>{
  try{
   const result=await api('data',{...snapshot,revision})
   revision=result.revision
   storageOK=true
  }catch(error){
   storageOK=false
   alert('Changes were not saved. '+error.message)
  }finally{
   pending--
   if($('planner').open)drawWeek()
  }
 })
}
window.addEventListener('beforeunload',event=>{
 if(pending){event.preventDefault();event.returnValue=true}
})
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
function displayAccount(signup){
 registering=signup
 const title=accountEmail?'My account':signup?'Create account':'Log in'
 $('authTitle').textContent=$('submitAuth').textContent=title
 $('authInfo').textContent=accountEmail||'Save recipes and meal plans across devices. Guest data stays in this browser.'
 $('logout').hidden=!accountEmail
 $('authForm').hidden=!!accountEmail
 $('switchAuth').textContent=signup?'Already registered? Log in':'Create an account'
 $('password').autocomplete=signup?'new-password':'current-password'
 $('authError').textContent=''
}
$('account').onclick=()=>{displayAccount(false);$('auth').showModal()}
$('switchAuth').onclick=()=>displayAccount(!registering)
$('auth').onclose=()=>$('authForm').reset()
async function changeAccount(route,body){
 const buttons=$('auth').querySelectorAll('button')
 buttons.forEach(b=>b.disabled=true)
 $('authError').textContent=''
 try{
  await writes
  await api(route,body)
  location.reload()
 }catch(error){
  $('authError').textContent=error.message
  buttons.forEach(b=>b.disabled=false)
 }
}
$('authForm').onsubmit=event=>{
 event.preventDefault()
 changeAccount(registering?'register':'login',{email:$('email').value,password:$('password').value})
}
$('logout').onclick=()=>changeAccount('logout',{})
async function loadAccount(){
 document.body.inert=true
 try{
  const offline=location.protocol==='file:'
  const state=offline?{}:await api('session').catch(()=>{
   $('account').textContent='Retry login'
   $('account').onclick=()=>location.reload()
   alert('Could not load your account. Using guest mode until you reload.')
   return {}
  })
  if(state.email){
   accountEmail=state.email
   revision=state.revision
   saved=state.saved
   meals=state.meals
   $('account').textContent='Account'
  }else{
   try{saved=JSON.parse(localStorage.mealraja||'[]')||[]}catch{}
   try{meals=JSON.parse(localStorage.getItem(planStore)||'{}')||{}}catch{storageOK=false}
   if(offline)$('account').onclick=()=>{
    if(confirm('Login requires the local server. Open MealRaja at http://127.0.0.1:8080? If the server is off, double-click Start MealRaja.cmd in the project folder.'))location.assign('http://127.0.0.1:8080/')
   }
  }
  render()
  heart($('favorite'),current)
 }finally{document.body.inert=false}
}
loadAccount()
