'use strict';
const CACHE='crownweave-v0.9.3';
const FILES=['./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
const scoped=x=>new URL(x,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('crownweave-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;const u=new URL(event.request.url);if(event.request.mode==='navigate'&&(u.pathname===new URL(scoped('./')).pathname||u.pathname===new URL(scoped('./index.html')).pathname)){event.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||fetch(event.request)));return;}if(FILES.map(scoped).includes(event.request.url))event.respondWith(caches.open(CACHE).then(c=>c.match(event.request)).then(r=>r||fetch(event.request)));});
