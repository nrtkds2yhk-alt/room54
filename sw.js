const checks={"paws0.json":"d02a2e9bb60fbc1d0fccdb825a0c07767685920d52c4d1f5b831c9eebaa90548","paws1.json":"8e84a5758d5d1b2f7a52b95283c327cceb58587d14e5cdb7e2af8f8ba7bafed9","paws2.json":"0c8e3695958cc4668b1081aaba19e02fd654b015fc3c716c41f12ac41b934841","paws3.json":"a2e208b4932be89c63bc6fadb7f29cfbd856f5cc88ba2662414406cb9b0392da","paws4.json":"3aafc4b5b027bd69a522be4779c8e3da9445d37cf4e3278a04699bdfcaf8517d","paws5.json":"1e7830f039889f591e582494a21d373035e0c70c07f9720ec2013b5c0602a4d7","paws6.json":"a7f7601d304130a3faabcaf23b86ac110d1c6ca9abdc84adcc80eb45d1afa934","paws7.json":"1ffe45aca9c325fd0189e251b3c253db102a9a4a606e0a811140895344ee3279","paws8.json":"86ab78db81e1c2a1a0f849a843245b574085aed578a5c5b80cb07c4e1cf2633d","paws9.json":"4f1e453d03f638e7e8d7eb4fc7ae7dda14a30df58bf399c58b76ade6559eb931","paws10.json":"402ee2d5b04945d2df0c59e3a79fd232733cce565854186b6de5357240edb0e8","paws11.json":"1cb4ec5e23d3f18ff3aebdca75ced483998bbfb9740675e2b9dd2b7c70eb23d0","paws12.json":"7b04ffcbc719de8a7ce5c3deb952b07b32702779ef5f9604f68d619b2c54ac1e","paws13.json":"555228190403bf937e79e86ab8305827ec703af616831810ec5d411029ddc7fe","cats-180.png":"0d91519d68f142fadefc19abfe61b17c1f0da237c6c255a49c1a9c8355e49b34","cats-192.png":"86e5970e1dbd4ffa675bc64911f23122b708e55d9fecd82ee928ebc1c8d25803","cats-512.png":"c47da14cca846ef4d0c6a664399ac7c2d0c7d741016788832f1d46a06742bd37","cats-maskable-512.png":"06a4fa568f0553a25e3af6f13e7301894ee254ea7e72800a1d88717878a296c2","index.html":"a6111eb8dbe01475af7d442abec726990c5c687064a42dbe315a9831b832938c","OFL.txt":"0333a85fe077b6849f8e417acc44e8bd879442ceb681e271acf93e2d57fd4e2e","manifest.json":"119a3f5e0cb1142f7ba9a05de51239de2f85ebf57bf8270da96217a0be6d20fa"};
const base=self.registration.scope, prefix='yu54:'+base+':',cacheName=prefix+'a6111eb8dbe01475';
const files=["index.html","manifest.json","OFL.txt","paws0.json","paws1.json","paws2.json","paws3.json","paws4.json","paws5.json","paws6.json","paws7.json","paws8.json","paws9.json","paws10.json","paws11.json","paws12.json","paws13.json","cats-180.png","cats-192.png","cats-512.png","cats-maskable-512.png"].map(path=>new URL(path,base).href);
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
   if(checks[url.slice(base.length)]!==digest)throw Error('版本不一致')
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
