const checks={"season0.json":"ff443767e9316872a399bb7dfaaeb4951071e5e2315e0a17c26d90b55110865b","season1.json":"3a56ce164d86a00f66c1181588ae2639da3d74823281054fa8d5d337f77067b4","season2.json":"f7c1f2c4b4ab41af0a884b44e1dd67e0ccb9b04cd23c6b46205b59fd94c28cd2","season3.json":"be05e882efd94cb37db93812370b67e98f6e2049329aca1737f3694ca5cb8ec7","season4.json":"a0e2dc217a42b7fa9f8a5cb38903f6fae6bd3eb364ccc83b961aee61fc39c637","season5.json":"fd9097b1eab563d137d9fc703a1b4d47b2176f5949b79db9832bcc1807fb88e6","season6.json":"9b2ae794e405503e0935f61759ed5775d9b6adb185d271d639e208b53d8338f1","season7.json":"2f395e92ff3591def37f2e4a762dbd3aa227e38b0a6c41f5bb371097d5dcc2a6","season8.json":"dfcfc95dcb7350b7563fbda381365a0dbf8f30499681fb5604c19c012f323880","season9.json":"e3175464113802d2a1535f23202ee2f3689238bd6a7985f5e1b90c7761c75db3","season10.json":"f7039e72975643259a31eca96d7904807a831dba16f52e191a7ff6bd62d45571","index.html":"5d0fc439fc8c4a59a021f1b302c1db9741d3361ecec0a04986d732ec8740688d","manifest.json":"0504ddba5a643a9276ec7c7369393ee92eba31c3401c307bfabbd84a1db729f7","OFL.txt":"0333a85fe077b6849f8e417acc44e8bd879442ceb681e271acf93e2d57fd4e2e"};
const base=self.registration.scope, prefix='yu54:'+base+':',cacheName=prefix+'5d0fc439fc8c4a59';
const files=["index.html","manifest.json","OFL.txt","season0.json","season1.json","season2.json","season3.json","season4.json","season5.json","season6.json","season7.json","season8.json","season9.json","season10.json"].map(path=>new URL(path,base).href);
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
