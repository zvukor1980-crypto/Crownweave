'use strict';
// Emergency online-only launch: do not intercept any network request.
// No localStorage or IndexedDB is modified.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('message',event=>{if(event.data==='CROWNWEAVE_STATUS'&&event.ports[0])event.ports[0].postMessage('SAFARI_FIXED_1');});
