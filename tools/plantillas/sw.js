/* Nuestro Mundo · funciona sin conexión. Generado por tools/armar.mjs: no editar a mano. */
const V='__VER__',APP='nm-app-'+V,CALLES='nm-calles',TIERRA='nm-tierra',TOPE={[CALLES]:700,[TIERRA]:600};
const ARCHIVOS=__ARCHIVOS__;
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(APP);await c.addAll(ARCHIVOS.map(u=>new Request(u,{cache:'no-cache'})));await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('nm-app-')&&k!==APP)await caches.delete(k);await self.clients.claim()})())});
/* la página sale de la copia guardada, siempre junto con su código: abre al instante y nunca mezcla versiones.
   La versión nueva la trae el navegador cuando cambia este archivo, y la app se actualiza sola. */
async function pagina(q){const c=await caches.open(APP),h=await c.match('./',{ignoreSearch:true});if(h)return h;try{const r=await fetch(q.url,{cache:'no-cache'});if(r.ok)c.put('./',r.clone()).catch(()=>{});return r}catch(e){return Response.error()}}
async function propio(q){const c=await caches.open(APP),h=await c.match(q,{ignoreSearch:true});if(h)return h;const r=await fetch(q);if(r.ok&&r.type==='basic')c.put(q,r.clone()).catch(()=>{});return r}
/* lo que ya se vio del mapa queda guardado */
let n=0;async function teja(q,k){const c=await caches.open(k),h=await c.match(q.url);if(h)return h;const r=await fetch(q);if(r.ok&&r.type!=='opaque')c.put(q.url,r.clone()).then(async()=>{if(++n%50)return;const l=await c.keys();for(let i=0;i<l.length-TOPE[k];i++)await c.delete(l[i])}).catch(()=>{});return r}
async function indice(q){const c=await caches.open(CALLES);try{const r=await fetch(q);if(r.ok)c.put(q.url,r.clone()).catch(()=>{});return r}catch(e){return (await c.match(q.url))||Response.error()}}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.hostname==='tiles.openfreemap.org'){e.respondWith(/\.pbf$/.test(u.pathname)?teja(q,CALLES):indice(q));return}
  if(u.hostname==='tiles.maps.eox.at'){e.respondWith(teja(q,TIERRA));return}
  if(u.origin!==location.origin)return;
  if(q.mode==='navigate'){e.respondWith(pagina(q));return}
  if(/\/sw\.js$/.test(u.pathname))return;
  e.respondWith(propio(q))});
