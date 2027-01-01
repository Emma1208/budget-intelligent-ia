/* Budget intelligent IA — service worker PWA */
const CACHE='budget-ia-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  let url; try{url=new URL(req.url);}catch(err){return;}
  if(url.origin!==location.origin) return;
  if(url.pathname.endsWith('/bdd.json')){ e.respondWith(networkFirst(req)); return; }
  if(req.mode==='navigate'){ e.respondWith(networkFirst(req)); return; }
  e.respondWith(cacheFirst(req));
});
async function networkFirst(req){
  const cache=await caches.open(CACHE);
  try{ const r=await fetch(req); if(r&&r.ok) cache.put(req,r.clone()); return r; }
  catch(err){ const hit=await cache.match(req,{ignoreSearch:true}); if(hit) return hit;
    if(req.mode==='navigate'){ const s=await cache.match('./index.html'); if(s) return s; } throw err; }
}
async function cacheFirst(req){
  const cache=await caches.open(CACHE);
  const hit=await cache.match(req,{ignoreSearch:true});
  if(hit){ fetch(req).then(r=>{if(r&&r.ok)cache.put(req,r.clone());}).catch(()=>{}); return hit; }
  const r=await fetch(req); if(r&&r.ok) cache.put(req,r.clone()); return r;
}
