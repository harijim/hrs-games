/* Let's Optimise the World v3: offline-first service worker. Precaches the whole game (including the intro film). */
const CACHE='lotw-v3-b716cff8db';
const ASSETS=["./", "./index.html", "./manifest.webmanifest", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon.svg", "./icons/maskable-192.png", "./icons/maskable-512.png", "./media/film_poster.jpg", "./media/intro_film.mp4"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lotw-v3-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
async function ranged(req,res){const h=req.headers.get('range');if(!h||!res)return res;const m=/bytes=(\d+)-(\d*)/.exec(h);if(!m)return res;
 const buf=await res.arrayBuffer();const s=+m[1],e=m[2]?Math.min(+m[2],buf.byteLength-1):buf.byteLength-1;
 return new Response(buf.slice(s,e+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':res.headers.get('Content-Type')||'video/mp4','Content-Range':`bytes ${s}-${e}/${buf.byteLength}`,'Content-Length':String(e-s+1),'Accept-Ranges':'bytes'}});}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url);if(url.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);
  if(req.mode==='navigate'){const hit=await c.match('./index.html')||await c.match('./');try{const net=await fetch(req);if(net.ok)c.put('./index.html',net.clone());return net;}catch(_){return hit||Response.error();}}
  const hit=await c.match(req,{ignoreSearch:true});if(hit)return req.headers.get('range')?ranged(req,hit.clone()):hit;
  try{const net=await fetch(req);if(net.ok&&!req.headers.get('range'))c.put(req,net.clone());return net;}catch(_){return Response.error();}})());});
