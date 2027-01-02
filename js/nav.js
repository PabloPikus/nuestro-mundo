/* Dónde estamos parados: el mundo, un país o un lugar. Mueve la cámara y avisa a las vistas. */
import {S,foto} from './datos.js';
import {M,Ojo,paisaje,zoomGlobo,cajaPais,pintarVisitados,pintarElegido,encender,nombrePais,merc,desmerc,distancia} from './mapa.js';
import {volar,frenar,orbitar,plan,Arcos,camAhora} from './vuelo.js';
import {ponerPines,elegirPin} from './pines.js';
import {cat} from './categorias.js';
import {ANCHO,BAJA,dir,hoy} from './base.js';
import {MUESTRA,PLANES} from './ejemplo.js';
export const V={k:'mundo',cc:null,id:null,filtro:null,jugando:false,alta:false};
export const lista=()=>S.muestra?MUESTRA:S.lugares;
export const visibles=()=>V.filtro?lista().filter(l=>l.cat===V.filtro):lista();
/* lo que viene: los lugares a los que quieren ir. El que ya se encendió no se muestra más acá */
export const planes=()=>S.muestra?PLANES:S.planes.filter(p=>!S.lugares.some(l=>l.id===p.id));
export const planesVisibles=()=>V.filtro?planes().filter(l=>l.cat===V.filtro):planes();
export const proximo=()=>{const l=planes().filter(p=>p.fecha);return l.find(p=>p.fecha<hoy())||l[0]||null};
export const lugar=id=>lista().find(l=>l.id===id)||planes().find(l=>l.id===id);
export const inicio=()=>S.muestra?MUESTRA[0].fecha:S.meta.desde||(S.lugares[0]&&S.lugares[0].fecha)||'';
export const paises=()=>{const m=new Map();for(const l of visibles())m.set(l.cc||'?',(m.get(l.cc||'?')||0)+1);return [...m].map(([cc,n])=>({cc,n,nombre:cc==='?'?'Otros':nombrePais(cc)})).sort((a,b)=>b.n-a.n||a.nombre.localeCompare(b.nombre))};
let pintar=()=>{};export const alPintar=f=>{pintar=f};
const movil=()=>!ANCHO.matches,seg=(k)=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k))||0;
/* margen que ocupan los paneles: el lugar elegido queda centrado en la parte libre */
export function margen(k){const H=innerHeight,t=seg('--sat'),b=seg('--sab');if(!movil()){const c=BAJA();return {top:c?12:40,bottom:c?(k==='lugar'?12:62):k==='lugar'?40:110,left:k==='mundo'&&!lista().length&&!c?0:c?320:432,right:k==='lugar'?0:c?56:70}}
  return k==='lugar'?{top:30+t,bottom:Math.round(H*.58)-24,left:0,right:0}:k==='pais'?{top:104+t,bottom:238+b,left:40,right:64}:{top:78+t,bottom:(lista().length||planes().length?172+(proximo()?64:0):300)+b,left:0,right:0}}
export function camMundo(){const l=visibles().length?visibles():lista(),W=innerWidth,H=innerHeight,p=margen('mundo');let lat=-20,lng=-60;if(l.length){const o=l.reduce((a,x)=>{const k=Math.PI/180;a[0]+=Math.cos(x.lat*k)*Math.cos(x.lng*k);a[1]+=Math.cos(x.lat*k)*Math.sin(x.lng*k);a[2]+=Math.sin(x.lat*k);return a},[0,0,0]),n=Math.hypot(...o)||1;lng=Math.atan2(o[1],o[0])*180/Math.PI;lat=Math.max(-32,Math.min(34,Math.asin(o[2]/n)*180/Math.PI*.62))}
  const r=Math.min((W-p.left-p.right)*.5*.93,(H-p.top-p.bottom)*.5*.97);return {lng,lat,zoom:zoomGlobo(r,lat),pitch:0,bearing:0,pad:p}}
export function encuadre(ps,pad,max=11.4){const xs=ps.map(p=>merc(p.lng,p.lat)),a=Math.min(...xs.map(x=>x[0])),b=Math.max(...xs.map(x=>x[0])),c=Math.min(...xs.map(x=>x[1])),d=Math.max(...xs.map(x=>x[1])),W=Math.max(120,innerWidth-pad.left-pad.right),H=Math.max(120,innerHeight-pad.top-pad.bottom),[lng,lat]=desmerc((a+b)/2,(c+d)/2),z=Math.log2(Math.min(W/Math.max(1e-9,b-a),H/Math.max(1e-9,d-c))/512)-.25;return {lng,lat,zoom:Math.max(1.2,Math.min(max,z))}}
export function camPais(cc){const p=margen('pais'),l=[...visibles(),...planesVisibles()].filter(x=>x.cc===cc||!x.cc&&cc==='?');let e;if(l.length)e=encuadre(l,p,l.length>1?13.2:11);else{const b=cajaPais(cc);if(!b)return camMundo();e=encuadre([{lng:b[0],lat:b[1]},{lng:b[2],lat:b[3]}],p,7)}
  return {...e,pitch:e.zoom>9?34:e.zoom>5?16:0,bearing:0,pad:p}}
/* lugares que se ven mejor en la foto satelital: naturaleza, playas y pueblos */
const CAMPO=new Set(['tree','island','mountains','tent','campfire','sailboat','waves','person-simple-hike','person-simple-ski','park','plant','binoculars','lighthouse','flower','flower-lotus','horse','anchor']);
export const zoomDe=l=>l.z||(CAMPO.has(cat(l.cat).i)?14.2:16);
export const esPaisaje=l=>!!l&&(CAMPO.has(cat(l.cat).i)?zoomDe(l)<=14.6:cat(l.cat).i==='suitcase-rolling'&&l.z>0&&l.z<=13.6);
export function camLugar(l){let h=0;for(const c of l.id)h=(h*31+c.charCodeAt(0))%997;const z=zoomDe(l);return {lng:l.lng,lat:l.lat,zoom:M.vivo?z-(movil()?.25:0):Math.min(z,8.2),pitch:M.vivo?z>13?60:48:30,bearing:(h%70)-35,pad:margen('lugar')}}

let parar=null;const quieto=()=>{if(parar){parar();parar=null}clearTimeout(tO)};let tO=0;
export function soltarCamara(){quieto();frenar()}
/* o: {atras: viene del botón atrás, sinVolar} */
export async function ir(v,o={}){const antes={...V};Object.assign(V,{cc:null,id:null},v);if(V.k==='lugar'){const l=lugar(V.id);if(!l){V.k='mundo';V.id=null}else V.cc=l.cc}
  if(!o.atras&&(antes.k!==V.k||antes.cc!==V.cc||antes.id!==V.id)){const h=V.k==='pais'?'#pais-'+V.cc.toLowerCase():V.k==='lugar'?'#lugar-'+V.id:'#mundo';const e={k:V.k,cc:V.cc,id:V.id};antes.k===V.k&&V.k!=='pais'?history.replaceState(e,'',dir(h)):history.pushState(e,'',dir(h))}
  quieto();const l=V.k==='lugar'?lugar(V.id):null;elegirPin(V.id);pintarElegido(V.k==='mundo'?null:V.cc);encender(l,l?cat(l.cat).c:undefined,!!l&&(l.plan||o.holo));pintar(antes);
  if(l)for(const f of (l.fotos||[]).slice(0,2))foto(f.id);
  if(o.sinVolar||!M.map)return;const b=V.k==='mundo'?camMundo():V.k==='pais'?camPais(V.cc):camLugar(l);const como={vel:V.k==='lugar'?2.35:2.5,max:6200,rumbo:V.k==='lugar'};if(l)precargar(l);const pa=esPaisaje(l);if(V.k!=='mundo')precargarRuta(plan(camAhora(),b,como),pa);
  let hecho=false;como.alPaso=(u,t)=>{if(!hecho&&t>.42){hecho=true;paisaje(pa)}};const ok=await volar(b,como);
  if(ok&&V.k==='lugar'&&V.id===v.id){parar=orbitar(2.6);tO=setTimeout(quieto,45000)}else if(ok&&V.k==='mundo')mecer()}
export const volver=()=>{if(V.k==='lugar')return ir(V.cc&&lista().filter(l=>l.cc===V.cc).length>1?{k:'pais',cc:V.cc}:{k:'mundo'});return ir({k:'mundo'})};
/* en reposo, el planeta se mece apenas */
export function mecer(){quieto();if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;let on=true,t0=0;const c0=camAhora(),f=n=>{if(!on||V.k!=='mundo'||M.volando)return;if(document.hidden){t0=0;requestAnimationFrame(f);return}if(!t0)t0=n;const t=(n-t0)/1000,a=Math.min(1,t/5);M.map.jumpTo({center:[c0.lng+Math.sin(t*.16)*13*a,c0.lat+Math.sin(t*.11)*1.6*a]});if(t<75)requestAnimationFrame(f)};parar=()=>{on=false};requestAnimationFrame(f)}
/* de lo último que vivieron a lo próximo: una línea de puntos celeste */
export const arcoHolo=(u,p)=>{const d=distancia(u,p);return d<250?null:Arcos.crear(u,p,{n:Math.max(60,Math.min(140,Math.round(d/5e4))),ancho:1.5,halo:10,alfa:.72,color:[.5,.86,1],puntos:Math.round(Math.max(12,Math.min(44,d/2.4e4)))})};
/* líneas de luz entre un lugar y el siguiente */
export function trazar(){const l=visibles(),A=[];for(let i=1;i<l.length;i++){const d=distancia(l[i-1],l[i]);if(d<250)continue;A.push(Arcos.crear(l[i-1],l[i],{n:l.length>140?30:0,ancho:1.3,halo:9,alfa:.55,color:[1,.64,.62]}))}const p=proximo(),u=l[l.length-1];const h=p&&u&&!V.filtro&&arcoHolo(u,p);if(h)A.push(h);
  if(M.arcos){M.arcos.l=A;M.map.triggerRepaint()}}
export function refrescar(){if(!M.map)return;pintarVisitados([...new Set(lista().map(l=>l.cc).filter(Boolean))]);ponerPines([...visibles(),...planesVisibles()]);if(!V.jugando)trazar()}
/* ---------- mapas por adelantado ----------
   Los mosaicos se piden antes de que la cámara llegue, y quedan guardados: así el vuelo no muestra huecos. */
const pedidos=new Set(),espera=[];let andando=0;
const sigue=()=>{while(andando<6&&espera.length){const u=espera.shift();andando++;fetch(u,{priority:'low'}).then(r=>r.ok?r.arrayBuffer():0).catch(()=>pedidos.delete(u)).finally(()=>{andando--;sigue()})}};
function pedir(fuente,z,x,y){const s=M.map.getSource(fuente),t=s&&s.tiles&&s.tiles[0],n=2**z;if(!t||y<0||y>=n)return;const u=t.replace('{z}',z).replace('{x}',((x%n)+n)%n).replace('{y}',y);if(!pedidos.has(u)){pedidos.add(u);espera.push(u)}}
const bloque=(fuente,z,mx,my,ax,ay)=>{const n=2**z,a=Math.floor(mx*n),b=Math.floor(my*n);for(let i=-ax;i<=ax;i++)for(let j=-ay;j<=ay;j++)pedir(fuente,z,a+i,b+j)};
/* alrededor de un lugar */
export function precargar(l){if(!M.vivo||!M.map)return;const m=merc(l.lng,l.lat),z=Math.min(14,Math.floor(zoomDe(l)));bloque('calles',z,...m,1,1);bloque('calles',z-1,...m,0,1);bloque('calles',z-2,...m,0,1);sigue()}
/* a lo largo de un vuelo ya calculado */
export function precargarRuta(P,foto){if(!M.vivo||!M.map||navigator.connection&&navigator.connection.saveData)return;
  for(let k=0;k<=14;k++){const c=P.en(k/14).cam,z=c.zoom,m=merc(c.center[0],c.center[1]);if(z>=3.2)bloque('calles',Math.min(14,Math.floor(z)),...m,z<9?0:1,1);if(z>4&&(z<11||foto&&k>6))bloque('satelite',Math.max(4,Math.min(14,Math.round(z+1))),...m,z<11?1:2,2)}sigue()}
export {Ojo};
