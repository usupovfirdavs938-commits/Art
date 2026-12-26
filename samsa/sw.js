const cacheName='art-samsa-v1';
const root=self.registration.scope;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(['./','app.webmanifest','icon192.png','icon512.png','icon180.png']);
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('art-samsa-')&&k!==cacheName)await caches.delete(k);
  await clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(root))return;
  const path=r.url.slice(root.length).split('?')[0];
  if(path===''||path==='index.html'){
    e.respondWith((async()=>{
      const cache=await caches.open(cacheName);
      try{
        const res=await fetch(r,{cache:'no-cache'});
        if(res.ok){await cache.put(root,res.clone());return res;}
        return await cache.match(root)||res;
      }catch{return await cache.match(root)||Response.error();}
    })());
  }else if(/^(img\/.*\.webp|icon\d+\.png|app\.webmanifest)$/.test(path)){
    e.respondWith((async()=>{
      const cache=await caches.open(cacheName);
      const hit=await cache.match(r);
      if(hit)return hit;
      try{
        const res=await fetch(r);
        if(res.ok)await cache.put(r,res.clone());
        return res;
      }catch{return await cache.match(r.url.replace(/(-sm)?\.webp/,'-sm.webp'))||Response.error();}
    })());
  }
});
