'use strict';
// Network-first game navigation, with validated offline fallback.
// Never touch localStorage, IndexedDB or other applications' caches.
const CACHE='crownweave-offline-v1';
const gameURL=()=>new URL('./play',self.registration.scope).href;
async function remember(response){
  if(!response.ok || !/text\/html/i.test(response.headers.get('content-type')||''))return;
  const html=await response.clone().text();
  if(!html.includes('CROWNWEAVE') || !html.includes('CrownSave') || !html.includes('</html>'))return;
  await (await caches.open(CACHE)).put(gameURL(),response.clone());
}
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim();
  try{await remember(await fetch(gameURL(),{cache:'no-store'}));}catch{}
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url),base=new URL(self.registration.scope);
  if(req.method!=='GET'||req.mode!=='navigate'||u.origin!==base.origin)return;
  if(!['','play','play.html','index.html'].some(p=>u.pathname===new URL(p,base).pathname))return;
  event.respondWith((async()=>{
    try{
      const res=await fetch(req);
      if(res.ok){try{await remember(res);}catch{}return res;}
      const backup=await caches.match(gameURL(),{cacheName:CACHE});
      return backup||res;
    }catch{
      const backup=await caches.match(gameURL(),{cacheName:CACHE}).catch(()=>null);
      return backup||new Response('<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Crownweave</title><body style="background:#183f38;color:#fff;font:18px system-ui;padding:24px"><h1>Crownweave</h1><p>Для первого запуска подключитесь к интернету. Ваши сохранения не удалены.</p><a style="color:#ffe2a5" href="./play">Повторить запуск</a></body></html>',{headers:{'Content-Type':'text/html; charset=utf-8'},status:503});
    }
  })());
});
self.addEventListener('message',event=>{if(event.data==='CROWNWEAVE_STATUS'&&event.ports[0])event.ports[0].postMessage('SAFARI_FIXED_1');});
