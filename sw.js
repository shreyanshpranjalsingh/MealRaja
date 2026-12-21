const cacheName='mealraja-shell-v1'
const assets=['/','/index.html','/style.css','/script.js','/kitchen.js','/manifest.webmanifest','/icon-192.png','/icon-512.png']
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)))
})
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mealraja-shell-')&&k!==cacheName).map(k=>caches.delete(k)))))
})
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(event.request.method!=='GET'||url.origin!==self.location.origin||!assets.includes(url.pathname))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    let response
    try{response=await fetch(event.request)}
    catch{return await cache.match(url.pathname)||Response.error()}
    if(response.ok)await cache.put(url.pathname,response.clone()).catch(()=>{})
    return response
  })())
})
