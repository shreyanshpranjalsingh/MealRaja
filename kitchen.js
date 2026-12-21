// All local recipe quantities are for two people.
function pantryIdeas(input, catalog) {
  const aliases = {aloo:'potato',aalu:'potato',आलू:'potato',potatoes:'potato',pyaz:'onion',pyaaz:'onion',प्याज:'onion',प्याज़:'onion',tamatar:'tomato',टमाटर:'tomato',tomatoes:'tomato',chawal:'rice',चावल:'rice',onions:'onion',carrots:'carrot',bananas:'banana',dahi:'yogurt',curd:'yogurt',दही:'yogurt',दूध:'milk',doodh:'milk',गोभी:'cauliflower',मटर:'peas',पनीर:'paneer',अदरक:'ginger',लहसुन:'garlic'}
  const terms=[...new Set(input.toLowerCase().split(/[,;\n]+/).map(t=>t.trim()).filter(Boolean).map(t=>Object.hasOwn(aliases,t)?aliases[t]:t))]
  if(!terms.length)return []
  const ideas=[]
  const veg=['potato','cauliflower','carrot','peas','capsicum','beans','cabbage','paneer','onion','tomato'].filter(v=>terms.includes(v))
  const rice=terms.some(t=>t==='rice'||t==='cooked rice')
  if(veg.length){
    const items=veg.map(v=>[v,Math.round((rice?240:450)/veg.length),'g'])
    if(rice)items.push(['cooked rice',2,'cups'])
    items.push(['oil',1,'tbsp'],['cumin',0.5,'tsp'],['salt',0.5,'tsp'])
    const names=veg.join(', ')
    const steps=['Wash and finely dice the vegetables. Cut any paneer into cubes.',
      'Heat the oil over medium heat. Add cumin and let it sizzle for 20 seconds.',
      'Add '+names+' and salt. Stir, cover and cook until tender, about 15 minutes. Add a splash of water if needed.']
    if(rice)steps.push('Fold in the cooked rice and stir until steaming hot throughout.')
    ideas.push({name:veg.slice(0,3).join(' & ') + (rice?' jeera rice':' masala'),type:rice?'Lunch':'Dinner',area:'Pantry',time:rice?30:25,items,steps})
  }
  const fruits=['banana','mango','apple','strawberry'].filter(t=>terms.includes(t))
  const dairy=terms.find(t=>['milk','yogurt'].includes(t))
  if(fruits.length&&dairy)ideas.push({name:fruits.join(' & ')+' smoothie',type:'Breakfast',area:'Pantry',time:5,
    items:[...fruits.map(f=>[f,Math.round(300/fruits.length),'g']),[dairy,1,'cup']],
    steps:['Wash, peel and chop the fruit. Remove any seeds or stones.','Blend the fruit with '+dairy+' until smooth. Serve in two glasses.']})
  const ranked=catalog.map(recipe=>({recipe,hits:terms.filter(term=>recipe.items.some(([item])=>item.toLowerCase().includes(term))).length}))
  return [...ideas,...ranked.filter(x=>x.hits).sort((a,b)=>b.hits-a.hits).slice(0,4).map(x=>x.recipe)]
}

function groceries(entries){
  const totals=new Map()
  for(const {recipe,amount} of entries){
    for(const [food,n,unit] of recipe.items){
      if(!recipe.time){
        const text=food+' · '+(n||'as needed')+' (original recipe)'
        totals.set(text,(totals.get(text)||0)+1)
        continue
      }
      const u=({cups:'cup',litres:'litre',cloves:'clove',slices:'slice',pods:'pod',leaves:'leaf'})[unit]||unit
      const key=JSON.stringify([food.trim().toLowerCase(),u])
      const item=totals.get(key)||{food,unit:u,value:0}
      item.value+=n*amount/2
      totals.set(key,item)
    }
  }
  return Array.from(totals,([k,v])=>typeof v==='number'?k+(v>1?' × '+v:''):v.food+' · '+Number(v.value.toFixed(3))+' '+v.unit).sort()
}

const samplePrices={'Fluffy Pancakes':24,'Avocado Toast':80,'Veg Fried Rice':32,'Tomato Pasta':45,'Greek Salad':70,'Margherita Pizza':90,'Butter Chicken':110,'Chocolate Brownies':35,'Mango Lassi':30,'Potato Wedges':22,'Masala Chai':12,'Banana Smoothie':23}
function planBudget(slots,prices,catalog,limit,people){
  const missing=[],unknown=new Set()
  let cost=0
  for(const {id,time,entry} of slots){
    if(entry){
      const name=entry.recipe.name
      if(!Object.hasOwn(prices,name))unknown.add(name)
      else cost+=prices[name]*entry.amount
    }else{
      const options=catalog.filter(r=>r.type===time||(time==='Dinner'&&r.type==='Lunch'))
        .filter(r=>Object.hasOwn(prices,r.name)).sort((a,b)=>prices[a.name]-prices[b.name])
      if(!options.length)return {error:'No priced recipes for '+time}
      cost+=prices[options[0].name]*people
      missing.push({id,options})
    }
  }
  if(unknown.size)return {error:'Add a price for '+Array.from(unknown).join(', ')}
  if(cost>limit)return {error:'Minimum for this week is ₹'+cost+' (₹'+(cost-limit)+' over budget). Existing meals are included.'}
  const additions={},used=new Map()
  for(const {id,options} of missing){
    const base=prices[options[0].name]
    const eligible=options.filter(r=>cost+(prices[r.name]-base)*people<=limit)
    const recipe=eligible.sort((a,b)=>(used.get(a.name)||0)-(used.get(b.name)||0))[0]
    cost+=(prices[recipe.name]-base)*people
    used.set(recipe.name,(used.get(recipe.name)||0)+1)
    additions[id]={recipe,amount:people}
  }
  return {additions,cost}
}

function commandFor(text){
  const t=text.toLowerCase().replace(/[.!?।,]/g,'').trim()
  const commands={
    next:['next','next step','आगे','अगला','अगला चरण','अगला स्टेप','agla step'],
    back:['back','go back','previous','previous step','पीछे','पिछला','पिछला चरण','पिछला स्टेप'],
    repeat:['repeat','repeat step','say again','फिर से','दोहराओ','दोहराएं','दोहराएँ','दोबारा'],
    start:['start timer','resume timer','टाइमर शुरू करो','टाइमर चालू करो','टाइमर शुरू करें'],
    pause:['pause timer','stop timer','टाइमर रोको','टाइमर बंद करो','टाइमर रोकें']
  }
  return Object.keys(commands).find(action=>commands[action].includes(t))
}

function cookingCommands(language,repeat){
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
  const button=$('listen'),status=$('listenStatus')
  let enabled=false,paused=false,recognizer,restart
  const hi=()=>language.value==='hi'
  function label(){
    button.textContent=hi()?(enabled?'सुनना बंद करें':'बोलकर चलाएँ'):(enabled?'Stop listening':'Start voice commands')
    status.textContent=!Recognition?'Voice commands unavailable in this browser.':enabled?
      (hi()?'अगला, पिछला, दोहराओ, टाइमर शुरू करो, टाइमर रोको':'Say “next”, “back”, “repeat”, “start timer” or “pause timer”.'):
      (hi()?'आपका ब्राउज़र आवाज़ को ऑनलाइन भेज सकता है।':'Your browser may process microphone audio online.')
  }
  function pause(){
    paused=true
    clearTimeout(restart)
    const active=recognizer
    recognizer=null
    active?.abort()
  }
  function stop(){
    enabled=false
    pause()
    paused=false
    label()
  }
  function listen(){
    if(!enabled||paused||recognizer||!$('cook').open)return
    const mic=recognizer=new Recognition()
    mic.lang=hi()?'hi-IN':'en-IN'
    mic.continuous=false
    mic.interimResults=false
    mic.onresult=event=>{
      if(mic!==recognizer)return
      const action=commandFor(event.results[event.resultIndex][0].transcript)
      if(action==='next')$('nextStep').click()
      if(action==='back')$('backStep').click()
      if(action==='repeat')repeat()
      if(action==='start'&&$('runTimer').textContent!=='Pause')$('runTimer').click()
      if(action==='pause'&&$('runTimer').textContent==='Pause')$('runTimer').click()
    }
    mic.onend=()=>{
      if(recognizer!==mic)return
      recognizer=null
      restart=setTimeout(listen,350)
    }
    mic.onerror=e=>{
      if(recognizer!==mic||e.error==='no-speech')return
      stop()
      status.textContent='Microphone stopped ('+e.error+'). Check permissions and connection.'
    }
    try{mic.start()}catch{stop();status.textContent='Could not start microphone.'}
  }
  function resume(){paused=false;listen()}
  button.disabled=!Recognition
  button.onclick=()=>{if(enabled)stop();else{enabled=true;label();listen()}}
  label()
  return {stop,pause,resume,label}
}

function setupKitchen(){
  const weekText=()=>shortDate(week)+' – '+shortDate(shiftDay(week,6))
  function slots(){
    return Array.from({length:7},(_,i)=>mealTimes.map(time=>{
      const id=dateKey(shiftDay(week,i))+time
      return {id,time,entry:meals[id]}
    })).flat()
  }
  function storageKey(name){return 'mealraja.'+JSON.stringify([accountEmail,name])}
  function read(name){
    try{return JSON.parse(localStorage.getItem(storageKey(name)))||{}}catch{return {}}
  }
  function write(name,value){
    try{localStorage.setItem(storageKey(name),JSON.stringify(value))}catch{}
  }
  $('pantryOpen').onclick=()=>$('pantry').showModal()
  function results(ideas,message){
    $('ideas').replaceChildren()
    $('pantryStatus').textContent=message
    for(const r of ideas){
      const row=el('button',null,'idea')
      row.append(el('strong',r.name+' ↗'),el('small',info(r)),el('span',r.items.map(i=>i[0]).join(', ')))
      row.onclick=()=>{
        $('pantry').close()
        feature(r)
        details(r)
      }
      $('ideas').append(row)
    }
  }
  $('pantryForm').onsubmit=e=>{
    e.preventDefault()
    const ideas=pantryIdeas($('ingredients').value,recipes)
    results(ideas,ideas.length?'Check the ingredients below for any extras you need.':'Try potato, onion and tomato, or banana and milk.')
  }
  $('askChef').onclick=async()=>{
    if(!$('pantryForm').reportValidity())return
    results([],'Generating a recipe for two…')
    const controls=Array.from($('pantryForm').elements)
    controls.forEach(c=>c.disabled=true)
    try{
      const recipe=await api('generate',{ingredients:$('ingredients').value})
      results([recipe],'AI suggestion · Select to cook, save or plan.')
    }catch(error){
      results(pantryIdeas($('ingredients').value,recipes),error.message+' Local matches below.')
    }finally{controls.forEach(c=>c.disabled=false)}
  }

  function shopping(){
    const entries=slots().filter(s=>s.entry).map(s=>s.entry)
    const lines=groceries(entries)
    const id='checked.'+dateKey(week),checked=read(id)
    $('shopWeek').textContent=weekText()+' · '+entries.length+' planned meals'
    $('shopItems').replaceChildren()
    function remaining(){return lines.filter(line=>!checked[line])}
    function update(){
      $('shopStatus').textContent=lines.length?remaining().length+' items remaining'+(entries.some(e=>!e.recipe.time)?'. Online recipes use original quantities.':''):'Add meals to this week to build your list.'
      $('copyList').disabled=!remaining().length
    }
    for(const line of lines){
      const label=el('label'),input=el('input')
      input.type='checkbox'
      input.checked=!!checked[line]
      input.onchange=()=>{checked[line]=input.checked;write(id,checked);update()}
      label.append(input,el('span',line))
      $('shopItems').append(label)
    }
    update()
    $('copyList').onclick=async()=>{
      const text=remaining().join('\n')
      try{await navigator.clipboard.writeText(text);$('shopStatus').textContent='Copied to clipboard.'}
      catch{prompt('Copy your list',text)}
    }
    $('shopping').showModal()
  }
  $('shopPlan').onclick=()=>{$('shopping').close();openWeek()}
  $('shopOpen').onclick=$('weekShop').onclick=shopping

  function budget(){
    const currentSlots=slots()
    $('budgetWeek').textContent=weekText()+' · Keeps existing meals. Prices are estimates per person.'
    const prices={...samplePrices,...read('prices')}
    const names=new Set([...recipes.filter(r=>mealTimes.includes(r.type)),...currentSlots.filter(s=>s.entry).map(s=>s.entry.recipe)].map(r=>r.name))
    $('prices').replaceChildren()
    const inputs=new Map()
    for(const name of names){
      const label=el('label',name),input=el('input')
      input.type='number';input.min=1;input.max=100000;input.required=true
      input.value=Object.hasOwn(prices,name)?prices[name]:''
      if(!input.value)$('prices').parentElement.open=true
      inputs.set(name,input)
      label.append(input);$('prices').append(label)
    }
    function preview(){
      const values=Object.fromEntries([...inputs].map(([name,input])=>[name,input.valueAsNumber]))
      const result=$('budgetForm').checkValidity()?planBudget(currentSlots,values,recipes,$('limit').valueAsNumber,$('diners').valueAsNumber):{error:'Enter a positive whole number in each field.'}
      const count=Object.keys(result.additions||{}).length
      $('estimate').textContent=result.error||('Estimated total ₹'+result.cost+' · '+count+' empty slots to fill · ₹'+($('limit').valueAsNumber-result.cost)+' left')
      $('fillWeek').disabled=!!result.error||!count
      if([...inputs.values()].every(i=>i.validity.valid))write('prices',{...prices,...values})
      return result
    }
    $('budgetForm').oninput=preview
    $('budgetForm').onsubmit=e=>{
      e.preventDefault()
      const result=preview()
      if(result.error)return
      Object.assign(meals,result.additions)
      persist(planStore,meals)
      $('budget').close()
      openWeek()
    }
    preview()
    $('budget').showModal()
  }
  $('budgetOpen').onclick=$('weekBudget').onclick=budget

  let installer
  if('serviceWorker' in navigator&&location.protocol!=='file:'){
    navigator.serviceWorker.register('/sw.js').catch(()=>{})
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e})
  $('install').hidden=matchMedia('(display-mode: standalone)').matches||!!navigator.standalone
  window.addEventListener('appinstalled',()=>{$('install').hidden=true})
  $('install').onclick=async()=>{
    if(installer){const event=installer;installer=null;await event.prompt();return}
    alert('Open MealRaja over HTTPS or localhost. On iPhone, use Safari → Share → Add to Home Screen. On Android or desktop, use your browser menu → Install app or Add to Home screen.')
  }
}
if(typeof document!=='undefined')setupKitchen()
if(typeof module!=='undefined')module.exports={pantryIdeas,groceries,planBudget,commandFor,cookingCommands}

