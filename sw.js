'use strict';
// Crownweave Safari hotfix 1: cache canonical non-redirected document.
const CACHE='crownweave-v0.9.3';
const FILES=['./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
const scoped=x=>new URL(x,self.registration.scope).href;
const ROOT=scoped('./'),INDEX=scoped('./index.html');
async function loadClean(url){
  const r=await fetch(url,{cache:'reload',redirect:'error'});
  if(!r.ok||r.redirected)throw new Error('Invalid cache response: '+url);
  return r;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const urls=[ROOT,...FILES.map(scoped)];
  const responses=await Promise.all(urls.map(loadClean));
  const cache=await caches.open(CACHE);
  await cache.put(INDEX,responses[0].clone());
  await Promise.all(urls.map((url,i)=>cache.put(url,responses[i])));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('crownweave-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{
  if(event.data==='CROWNWEAVE_STATUS'&&event.ports[0])event.ports[0].postMessage('SAFARI_FIXED_1');
});
async function documentResponse(){
  const cache=await caches.open(CACHE);
  let r=await cache.match(ROOT);
  if(!r||!r.ok||r.redirected){
    r=await loadClean(ROOT);
    await cache.put(ROOT,r.clone());
    await cache.put(INDEX,r.clone());
  }
  // A newly constructed response has no redirect history or inherited URL.
  return new Response(await r.arrayBuffer(),{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'}});
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  const u=new URL(event.request.url);
  if(event.request.mode==='navigate'&&(u.pathname===new URL(ROOT).pathname||u.pathname===new URL(INDEX).pathname)){
    event.respondWith(documentResponse());return;
  }
  if(FILES.map(scoped).includes(event.request.url))event.respondWith(caches.open(CACHE).then(c=>c.match(event.request)).then(r=>r&&r.ok&&!r.redirected?r:fetch(event.request)));
});
