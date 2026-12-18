const checks={"life0.json":"558994c6e7dcbeeb4a49efa200b61cb02b45599dffd9efe5033177797d6ba9c8","life1.json":"7fe8c4817afffb602f29b46d83d823d87eb1086068224dfb0b19e17d97d42d23","life2.json":"04427484c2ea5bc7532d14be7a176272e8f06148470586498ecd7fbc39ed26f9","life3.json":"06660de0965b66fe216bd0029bc7d13ebb77cb559f227356bc1407d11e326b43","life4.json":"cba5e8068a64ca272f77356b9895ffed4d4846971eff90b846d695479825eaed","life5.json":"ca1c5207d095696f97510e2b5f19bc0f8543cf31e6f41646628f1c8417a40b8d","life6.json":"61e639e700f647ea073e9ae79b23aeeeb9f4d69386f99d8aac17121ee1f3ca48","life7.json":"f5dcb5e8b55a91909aac2613c8e14897cb2bb60af77e9547c7f552d9645e4768","life8.json":"cab4c4ecba01bf5b841b9c34b1916a7afdec22a3e9a187cecae9e4b82793fb02","life9.json":"e6feba934dae710384a2fb109d649b4cecfdf8d3ca9598f89dee8fb90f7c3b6c","index.html":"7de65e0e72fecaae828c792086cba5baaa627c1c1a156189fab4fd3c1580acd2","manifest.json":"0504ddba5a643a9276ec7c7369393ee92eba31c3401c307bfabbd84a1db729f7","OFL.txt":"0333a85fe077b6849f8e417acc44e8bd879442ceb681e271acf93e2d57fd4e2e"};
const base=self.registration.scope, prefix='yu54:'+base+':',cacheName=prefix+'7de65e0e72fecaae';
const files=["index.html","manifest.json","OFL.txt","life0.json","life1.json","life2.json","life3.json","life4.json","life5.json","life6.json","life7.json","life8.json","life9.json"].map(path=>new URL(path,base).href);
const index=files.find(path=>path.endsWith('/index.html'));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 try{
  for(let i=0;i<files.length;i+=5)await Promise.all(files.slice(i,i+5).map(async url=>{
   const r=await fetch(url,{cache:'reload',credentials:'same-origin'});
   const type=r.headers.get('content-type')||'';
   if(!r.ok||r.redirected||(/text\/html/i.test(type)&&url!==index))throw Error('未获取应用资源');
   const data=await r.clone().arrayBuffer()
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('')
   if(checks[url.split('/').pop()]!==digest)throw Error('版本不一致')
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
