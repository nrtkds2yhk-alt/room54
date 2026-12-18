const base=self.registration.scope, prefix='yu54:'+base+':',cacheName=prefix+'33e80fc95745d220';
const files=["index.html","manifest.json","OFL.txt","art0.json","art1.json","art2.json","art3.json","art4.json","art5.json","art6.json","art7.json","art8.json","art9.json"].map(path=>new URL(path,base).href);
const index=files.find(path=>path.endsWith('/index.html'));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 try{
  for(let i=0;i<files.length;i+=5)await Promise.all(files.slice(i,i+5).map(async url=>{
   const r=await fetch(url,{cache:'reload',credentials:'same-origin'});
   const type=r.headers.get('content-type')||'';
   if(!r.ok||r.redirected||(/text\/html/i.test(type)&&url!==index))throw Error('未获取应用资源');
   await cache.put(url,r)
  }))
 }catch(e){await caches.delete(cacheName);throw e}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
 await self.clients.claim()
})()));
self.addEventListener('message',e=>{
 if(e.data==='activate')e.waitUntil(self.skipWaiting());
 if(e.data==='check')e.waitUntil((async()=>{
  const keys=new Set((await (await caches.open(cacheName)).keys()).map(r=>r.url));
  e.source?.postMessage(files.every(f=>keys.has(f))?'ready':'missing')
 })())
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);url.hash='';
 const key=url.href===base?index:url.href;
 if(!files.includes(key))return;
 e.respondWith(caches.open(cacheName).then(c=>c.match(key)).then(r=>r||fetch(e.request)))
})
