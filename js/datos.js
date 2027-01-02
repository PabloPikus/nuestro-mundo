/* Los datos: primero se guardan en el celular (funciona sin conexión) y enseguida se pasan a la copia compartida. */
import {uid,LS} from './base.js';
import {Nube,ErrorNube} from './nube.js';
export const META0={titulo:'Nuestro Mundo',desde:'',a:{n:''},b:{n:''},cats:[],mod:0};
/* con: conexión {repo,token,rama}. nube: local (sin conectar) | ok | subiendo | sin (sin internet) | clave | error */
export const S={lugares:[],planes:[],meta:{...META0},yo:null,con:null,nube:'local',pend:0,ultima:0,muestra:false};
const oyentes=new Set();export const oir=f=>(oyentes.add(f),()=>oyentes.delete(f));const emitir=t=>{for(const f of oyentes)try{f(t)}catch(e){console.error(e)}};
export const orden=(a,b)=>(a.fecha+(a.hora||'~')).localeCompare(b.fecha+(b.hora||'~'))||a.creado-b.creado;
/* lo que viene: primero lo que tiene fecha, después lo demás */
export const ordenPlan=(a,b)=>((a.fecha||'9')+(a.hora||'~')).localeCompare((b.fecha||'9')+(b.hora||'~'))||a.creado-b.creado;

/* ---------- base del celular ---------- */
let dbp=null;const mem={kv:new Map(),lugares:new Map(),fotos:new Map(),cola:new Map()};
const abrir=()=>dbp||=new Promise(ok=>{let r;try{r=indexedDB.open('nuestro-mundo',1)}catch(e){ok(null);return}
  r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('kv');d.createObjectStore('lugares');d.createObjectStore('fotos');d.createObjectStore('cola')};
  r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result)};r.onerror=()=>ok(null);r.onblocked=()=>ok(null)});
const op=async(st,modo,f)=>{const d=await abrir();if(!d)return undefined;return new Promise((ok,no)=>{const t=d.transaction(st,modo),q=f(t.objectStore(st));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error||Error('No se pudo guardar en este celular'))})};
const DB={async get(s,k){return await abrir()?op(s,'readonly',o=>o.get(k)):mem[s].get(k)},async set(s,k,v){return await abrir()?op(s,'readwrite',o=>o.put(v,k)):void mem[s].set(k,v)},async del(s,k){return await abrir()?op(s,'readwrite',o=>o.delete(k)):void mem[s].delete(k)},
  async all(s){return await abrir()?op(s,'readonly',o=>o.getAll()):[...mem[s].values()]},async keys(s){return await abrir()?op(s,'readonly',o=>o.getAllKeys()):[...mem[s].keys()]},async clear(s){return await abrir()?op(s,'readwrite',o=>o.clear()):mem[s].clear()}};

let arbol={},nube=null;const escrito=new Map();
export async function iniciar(){
  S.lugares=((await DB.all('lugares'))||[]).sort(orden);S.planes=((await DB.get('kv','planes'))||[]).sort(ordenPlan);S.meta={...META0,...(await DB.get('kv','meta'))};S.yo=LS.get('yo');S.con=LS.get('con');arbol=(await DB.get('kv','arbol'))||{};
  S.pend=((await DB.keys('cola'))||[]).length;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  if(S.con){nube=new Nube(S.con);S.nube='ok'}emitir('todo')}
export const ponerYo=y=>{S.yo=y;LS.set('yo',y);emitir('meta')};

/* ---------- cambios ---------- */
const encolar=async(k,v)=>{await DB.set('cola',k,v);S.pend=(await DB.keys('cola')).length;if(S.con)sincronizar();else emitir('nube')};
export async function guardarLugar(l,blobs={}){
  const ahora=Date.now(),n={...l,id:l.id||uid(),mod:ahora,creado:l.creado||ahora,por:l.por||S.yo||'a'};
  for(const f of n.fotos||[])if(blobs[f.id]){await guardarFoto(f.id,blobs[f.id]);await DB.set('cola','1foto:'+f.id,{t:'foto',id:f.id})}
  const viejo=S.lugares.find(x=>x.id===n.id);await DB.set('lugares',n.id,n);S.lugares=[...S.lugares.filter(x=>x.id!==n.id),n].sort(orden);emitir('lugares');
  if(viejo)for(const f of viejo.fotos||[])if(!(n.fotos||[]).some(g=>g.id===f.id))await sacarFoto(f.id);
  await encolar('3lugar:'+n.id,{t:'lugar',id:n.id});return n}
const sacarFoto=async id=>{await DB.del('cola','1foto:'+id);await DB.del('fotos',id);urls.delete(id);if(arbol[`fotos/${id}.jpg`])await DB.set('cola','4sacar:'+id,{t:'sacar',id})};
export async function borrarLugar(id){const l=S.lugares.find(x=>x.id===id);if(!l)return;for(const f of l.fotos||[])await sacarFoto(f.id);await DB.del('lugares',id);await DB.del('cola','3lugar:'+id);S.lugares=S.lugares.filter(x=>x.id!==id);emitir('lugares');await encolar('5borrar:'+id,{t:'borrar',id})}
/* Lo que viene. Son pocos y sin fotos: van juntos en una sola clave de la base del teléfono.
   En la copia compartida, cada uno es un archivo de planes/. Cuando van, pasa a lugares/ con el mismo id. */
const ponerPlanes=async l=>{S.planes=l.sort(ordenPlan);await DB.set('kv','planes',S.planes)};
export async function guardarPlan(p){const ahora=Date.now(),{fotos,...q}=p,n={...q,plan:true,id:p.id||uid(),mod:ahora,creado:p.creado||ahora,por:p.por||S.yo||'a'};await ponerPlanes([...S.planes.filter(x=>x.id!==n.id),n]);emitir('lugares');await encolar('3plan:'+n.id,{t:'plan',id:n.id});return n}
export async function borrarPlan(id){if(!S.planes.some(x=>x.id===id))return;await ponerPlanes(S.planes.filter(x=>x.id!==id));await DB.del('cola','3plan:'+id);emitir('lugares');await encolar('5borrarplan:'+id,{t:'borrarplan',id})}
export async function guardarMeta(p){S.meta={...S.meta,...p,mod:Date.now()};await DB.set('kv','meta',S.meta);emitir('meta');await encolar('2meta',{t:'meta'})}

/* ---------- fotos ---------- */
/* se guardan como datos crudos: la base de Safari no acepta archivos en una ventana privada */
const guardarFoto=async(id,b)=>DB.set('fotos',id,await b.arrayBuffer());
const leerFoto=async id=>{const b=await DB.get('fotos',id);return b?b instanceof Blob?b:new Blob([b],{type:'image/jpeg'}):null};
const urls=new Map(),pidiendo=new Map();
export async function foto(id){if(urls.has(id))return urls.get(id);if(pidiendo.has(id))return pidiendo.get(id);
  const p=(async()=>{let b=await leerFoto(id);if(!b&&nube){const sha=arbol[`fotos/${id}.jpg`]||await nube.shaDe(`fotos/${id}.jpg`);if(sha){b=new Blob([await nube.leer(sha)],{type:'image/jpeg'});await guardarFoto(id,b).catch(()=>{})}}
    if(!b)return null;const u=URL.createObjectURL(b);urls.set(id,u);return u})().catch(()=>null).finally(()=>pidiendo.delete(id));pidiendo.set(id,p);return p}
/* baja de a poco las fotos que faltan, para verlas sin conexión */
let bajando=false;async function bajarFotos(){if(bajando||!nube||navigator.connection&&navigator.connection.saveData)return;bajando=true;try{const ya=new Set(await DB.keys('fotos'));for(const l of [...S.lugares].reverse())for(const f of l.fotos||[])if(!ya.has(f.id)&&arbol[`fotos/${f.id}.jpg`]){if(document.hidden)return;await foto(f.id);await new Promise(r=>setTimeout(r,250))}}finally{bajando=false}}

/* ---------- copia compartida ---------- */
const JSONB=o=>new Blob([JSON.stringify(o,null,1)],{type:'application/json'});
let enCurso=null,otra=false,frenado=0;
export function sincronizar(){if(!nube)return Promise.resolve(false);if(enCurso){otra=true;return enCurso}
  if(Date.now()<frenado)return Promise.resolve(false);
  enCurso=(async()=>{const n=nube;let k=false;try{await subir(n);await traer(n);if(nube===n){S.nube='ok';S.ultima=Date.now();k=true}}catch(e){if(nube!==n)return false;if(!(e instanceof ErrorNube))console.error(e);S.nube=e.tipo==='red'?'sin':e.tipo==='clave'?'clave':e.tipo==='espera'?'sin':'error';S.detalle=e.message;if(e.tipo==='espera')frenado=Date.now()+60000}
    finally{enCurso=null;emitir('nube')}if(otra){otra=false;if(k)return sincronizar()}if(k)bajarFotos();return k})();return enCurso}
const anotar=async(ruta,sha)=>{if(sha)arbol[ruta]=sha;else delete arbol[ruta];escrito.set(ruta,{sha,t:Date.now()});await DB.set('kv','arbol',arbol)};
async function poner(n,ruta,blob,msg,mio){ // si el otro lo cambió recién, gana la última edición
  for(let i=0;i<4;i++){try{return await anotar(ruta,await n.escribir(ruta,blob,arbol[ruta],msg))}catch(e){if(e.tipo!=='choque')throw e;
    const sha=await n.shaDe(ruta);if(sha&&mio&&sha!==arbol[ruta]){const r=JSON.parse(await (await n.leer(sha)).text());if((r.mod||0)>(mio.mod||0)){arbol[ruta]=sha;return r}}
    if(sha)arbol[ruta]=sha;else delete arbol[ruta];await new Promise(r=>setTimeout(r,400*(i+1)))}}
  throw new ErrorNube('otro','No se pudo guardar: volvé a probar en un rato')}
async function sacar(n,ruta,msg){for(let i=0;i<4;i++){const sha=arbol[ruta]||await n.shaDe(ruta);if(!sha)return anotar(ruta,null);try{await n.borrar(ruta,sha,msg);return anotar(ruta,null)}catch(e){if(e.tipo==='no')return anotar(ruta,null);if(e.tipo!=='choque')throw e;delete arbol[ruta];await new Promise(r=>setTimeout(r,400*(i+1)))}}}
async function subir(n){const ks=((await DB.keys('cola'))||[]).sort();if(ks.length){if(S.nube!=='sin')S.nube='subiendo';S.pend=ks.length;emitir('nube')} // sin conexión, no dice «guardando» hasta que algo suba
  const ver=o=>o.t==='meta'?S.meta.mod:o.t==='lugar'||o.t==='plan'?((o.t==='plan'?S.planes:S.lugares).find(x=>x.id===o.id)||{}).mod:0;
  for(const k of ks){const o=await DB.get('cola',k);if(!o)continue;const antes=ver(o);let otro=null;
    if(o.t==='foto'){const b=await leerFoto(o.id);if(b&&!arbol[`fotos/${o.id}.jpg`])await poner(n,`fotos/${o.id}.jpg`,b,'Foto nueva')}
    else if(o.t==='meta'){otro=await poner(n,'mundo.json',JSONB(S.meta),'Datos del mundo',S.meta);if(otro){S.meta={...META0,...otro};await DB.set('kv','meta',S.meta);emitir('meta')}}
    else if(o.t==='lugar'){const l=S.lugares.find(x=>x.id===o.id);if(l){otro=await poner(n,`lugares/${l.id}.json`,JSONB(l),'Lugar: '+l.nombre,l);if(otro){await recibir(otro);emitir('lugares')}}}
    else if(o.t==='plan'){const l=S.planes.find(x=>x.id===o.id);if(l){otro=await poner(n,`planes/${l.id}.json`,JSONB(l),'Lo que viene: '+l.nombre,l);if(otro){await recibirPlan(otro);emitir('lugares')}}}
    else if(o.t==='borrarplan')await sacar(n,`planes/${o.id}.json`,'Lo que viene: uno menos');
    else if(o.t==='sacar')await sacar(n,`fotos/${o.id}.jpg`,'Foto borrada');
    else if(o.t==='borrar')await sacar(n,`lugares/${o.id}.json`,'Lugar borrado');
    if(otro||antes===ver(o))await DB.del('cola',k); // si se volvió a editar mientras subía, queda para la próxima vuelta
    S.nube='subiendo';S.pend=(await DB.keys('cola')).length;emitir('nube')}
  if((await DB.keys('cola')).length)otra=true}
async function recibir(l){if(!l||!l.id||typeof l.lat!=='number')return;await DB.set('lugares',l.id,l);S.lugares=[...S.lugares.filter(x=>x.id!==l.id),l].sort(orden)}
async function recibirPlan(l){if(!l||!l.id||typeof l.lat!=='number')return;await ponerPlanes([...S.planes.filter(x=>x.id!==l.id),{...l,plan:true}])}
/* Trae lo que cambió el otro. Si los dos tocaron lo mismo, queda la edición más nueva.
   GitHub puede tardar unos segundos en mostrar lo recién guardado: en ese rato no se pisa ni se borra nada, y se vuelve a mirar. */
async function traer(n){const a=await n.arbol();if(!a)return;const cola=new Set(await DB.keys('cola')),ya=Date.now();let k=false,km=false,otraVez=false;
  const rec=r=>{const e=escrito.get(r);return e&&ya-e.t<60000?e:null},RUTA=/^(lugares|planes)\/([\w-]+)\.json$/,vale=r=>r==='mundo.json'||RUTA.test(r);
  const nuevos=Object.keys(a).filter(r=>vale(r)&&a[r]!==arbol[r]);
  for(let i=0;i<nuevos.length;i+=6)await Promise.all(nuevos.slice(i,i+6).map(async r=>{const e=rec(r);if(e&&!e.sha){otraVez=true;return}
    const o=JSON.parse(await (await n.leer(a[r])).text()),[,tipo,id]=RUTA.exec(r)||[],me=!tipo,pl=tipo==='planes',mio=me?S.meta:(pl?S.planes:S.lugares).find(x=>x.id===id),c=me?'2meta':(pl?'3plan:':'3lugar:')+id;if(!me&&cola.has((pl?'5borrarplan:':'5borrar:')+id)){arbol[r]=a[r];return}
    if(!mio||(o.mod||0)>=(mio.mod||0)){if(me){S.meta={...META0,...o};await DB.set('kv','meta',S.meta);km=true}else{await (pl?recibirPlan:recibir)({...o,id});k=true}arbol[r]=a[r];if(cola.has(c))await DB.del('cola',c)}
    else if(cola.has(c))arbol[r]=a[r];
    else if(e)otraVez=true;
    else{arbol[r]=a[r];await DB.set('cola',c,me?{t:'meta'}:{t:pl?'plan':'lugar',id});otra=true}}));
  for(const r of Object.keys(arbol))if(!a[r]){const e=rec(r);if(e&&e.sha){otraVez=true;continue}delete arbol[r];const [,tipo,id]=RUTA.exec(r)||[];if(tipo==='lugares'){if(!cola.has('3lugar:'+id)&&S.lugares.some(x=>x.id===id)){await DB.del('lugares',id);S.lugares=S.lugares.filter(x=>x.id!==id);k=true}}else if(tipo==='planes'&&!cola.has('3plan:'+id)&&S.planes.some(x=>x.id===id)){await ponerPlanes(S.planes.filter(x=>x.id!==id));k=true}}
  for(const r of Object.keys(a))if(r.startsWith('fotos/')){const e=rec(r);if(!e||e.sha)arbol[r]=a[r]}
  if(otraVez){n.cab='';n.etag=''}
  await DB.set('kv','arbol',arbol);if(km)emitir('meta');if(k)emitir('lugares');
  for(const p of S.planes.filter(p=>S.lugares.some(l=>l.id===p.id)))await borrarPlan(p.id)} // ya fueron: uno lo encendió mientras el otro lo editaba
export async function conectar({repo,token,rama}){const n=new Nube({repo,token,rama});await n.probar();nube=n;S.con={repo,token,rama:n.rama};LS.set('con',S.con);S.nube='ok';
  /* lo que ya estaba cargado en este celular se suma a la copia compartida */
  const a=await n.arbol()||{};/* los nombres y la fecha que ya comparten valen más que los que se hayan escrito acá antes de conectarla */
  if(a['mundo.json']&&!arbol['mundo.json']&&S.meta.mod){S.meta={...S.meta,mod:0};await DB.set('kv','meta',S.meta);await DB.del('cola','2meta')}
  if(!a['mundo.json']&&S.meta.mod)await DB.set('cola','2meta',{t:'meta'});for(const l of S.lugares)if(!a[`lugares/${l.id}.json`]&&!arbol[`lugares/${l.id}.json`]){for(const f of l.fotos||[])if(!a[`fotos/${f.id}.jpg`])await DB.set('cola','1foto:'+f.id,{t:'foto',id:f.id});await DB.set('cola','3lugar:'+l.id,{t:'lugar',id:l.id})}
  for(const l of S.planes)if(!a[`planes/${l.id}.json`]&&!arbol[`planes/${l.id}.json`])await DB.set('cola','3plan:'+l.id,{t:'plan',id:l.id});
  n.cab='';n.etag='';emitir('nube');return sincronizar()}
export function desconectar(){nube=null;S.con=null;LS.del('con');S.nube='local';emitir('nube')}
/* revisa cada tanto si el otro agregó algo */
export function latir(){const v=()=>{if(nube&&!document.hidden)sincronizar()};setInterval(v,12000);for(const e of ['online','focus','pageshow'])addEventListener(e,v);document.addEventListener('visibilitychange',v)}

/* ---------- invitación: viaja en la parte del enlace que no se manda a ningún servidor ---------- */
const a64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),de64=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
export const enlace=yo=>S.con?`${location.origin}${location.pathname}#unirse=${a64(JSON.stringify([S.con.repo,S.con.token,yo||'']))}`:'';
export function leerEnlace(h){const m=/#unirse=([\w-]+)/.exec(h);if(!m)return null;try{const [repo,token,yo]=JSON.parse(de64(m[1]));return /^[\w.-]+\/[\w.-]+$/.test(repo)&&token?{repo,token,yo}:null}catch(e){return null}}
