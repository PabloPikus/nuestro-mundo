/* Dónde estamos parados: el mundo, un país o un lugar. Mueve la cámara y avisa a las vistas. */
import {S,foto} from './datos.js';
import {M,Ojo,zoomGlobo,cajaPais,pintarVisitados,pintarElegido,encender,nombrePais,merc,desmerc,distancia} from './mapa.js';
import {volar,frenar,orbitar,Arcos,camAhora} from './vuelo.js';
import {ponerPines,elegirPin} from './pines.js';
import {cat} from './categorias.js';
import {ANCHO,BAJA} from './base.js';
import {MUESTRA} from './ejemplo.js';
export const V={k:'mundo',cc:null,id:null,filtro:null,jugando:false,alta:false};
export const lista=()=>S.muestra?MUESTRA:S.lugares;
export const visibles=()=>V.filtro?lista().filter(l=>l.cat===V.filtro):lista();
export const lugar=id=>lista().find(l=>l.id===id);
export const inicio=()=>S.muestra?MUESTRA[0].fecha:S.meta.desde||(S.lugares[0]&&S.lugares[0].fecha)||'';
export const paises=()=>{const m=new Map();for(const l of visibles())m.set(l.cc||'?',(m.get(l.cc||'?')||0)+1);return [...m].map(([cc,n])=>({cc,n,nombre:cc==='?'?'Otros':nombrePais(cc)})).sort((a,b)=>b.n-a.n||a.nombre.localeCompare(b.nombre))};
let pintar=()=>{};export const alPintar=f=>{pintar=f};
const movil=()=>!ANCHO.matches,seg=(k)=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k))||0;
/* margen que ocupan los paneles: el lugar elegido queda centrado en la parte libre */
export function margen(k){const H=innerHeight,t=seg('--sat'),b=seg('--sab');if(!movil()){const c=BAJA();return {top:c?12:40,bottom:c?(k==='lugar'?12:62):k==='lugar'?40:110,left:k==='mundo'&&!lista().length&&!c?0:c?320:432,right:k==='lugar'?0:c?56:70}}
  return k==='lugar'?{top:30+t,bottom:Math.round(H*.58)-24,left:0,right:0}:k==='pais'?{top:104+t,bottom:238+b,left:40,right:64}:{top:78+t,bottom:(lista().length?172:300)+b,left:0,right:0}}
export function camMundo(){const l=visibles().length?visibles():lista(),W=innerWidth,H=innerHeight,p=margen('mundo');let lat=-20,lng=-60;if(l.length){const o=l.reduce((a,x)=>{const k=Math.PI/180;a[0]+=Math.cos(x.lat*k)*Math.cos(x.lng*k);a[1]+=Math.cos(x.lat*k)*Math.sin(x.lng*k);a[2]+=Math.sin(x.lat*k);return a},[0,0,0]),n=Math.hypot(...o)||1;lng=Math.atan2(o[1],o[0])*180/Math.PI;lat=Math.max(-32,Math.min(34,Math.asin(o[2]/n)*180/Math.PI*.62))}
  const r=Math.min((W-p.left-p.right)*.5*.93,(H-p.top-p.bottom)*.5*.97);return {lng,lat,zoom:zoomGlobo(r,lat),pitch:0,bearing:0,pad:p}}
export function encuadre(ps,pad,max=11.4){const xs=ps.map(p=>merc(p.lng,p.lat)),a=Math.min(...xs.map(x=>x[0])),b=Math.max(...xs.map(x=>x[0])),c=Math.min(...xs.map(x=>x[1])),d=Math.max(...xs.map(x=>x[1])),W=Math.max(120,innerWidth-pad.left-pad.right),H=Math.max(120,innerHeight-pad.top-pad.bottom),[lng,lat]=desmerc((a+b)/2,(c+d)/2),z=Math.log2(Math.min(W/Math.max(1e-9,b-a),H/Math.max(1e-9,d-c))/512)-.25;return {lng,lat,zoom:Math.max(1.2,Math.min(max,z))}}
export function camPais(cc){const p=margen('pais'),l=visibles().filter(x=>x.cc===cc||!x.cc&&cc==='?');let e;if(l.length)e=encuadre(l,p,l.length>1?13.2:11);else{const b=cajaPais(cc);if(!b)return camMundo();e=encuadre([{lng:b[0],lat:b[1]},{lng:b[2],lat:b[3]}],p,7)}
  return {...e,pitch:e.zoom>9?34:e.zoom>5?16:0,bearing:0,pad:p}}
export const zoomDe=l=>l.z||16;
export function camLugar(l){let h=0;for(const c of l.id)h=(h*31+c.charCodeAt(0))%997;const z=zoomDe(l);return {lng:l.lng,lat:l.lat,zoom:M.vivo?z-(movil()?.25:0):Math.min(z,8.2),pitch:M.vivo?z>13?60:48:30,bearing:(h%70)-35,pad:margen('lugar')}}

let parar=null;const quieto=()=>{if(parar){parar();parar=null}clearTimeout(tO)};let tO=0;
export function soltarCamara(){quieto();frenar()}
/* o: {atras: viene del botón atrás, sinVolar} */
export async function ir(v,o={}){const antes={...V};Object.assign(V,{cc:null,id:null},v);if(V.k==='lugar'){const l=lugar(V.id);if(!l){V.k='mundo';V.id=null}else V.cc=l.cc}
  if(!o.atras&&(antes.k!==V.k||antes.cc!==V.cc||antes.id!==V.id)){const h=V.k==='pais'?'#pais-'+V.cc.toLowerCase():V.k==='lugar'?'#lugar-'+V.id:'#mundo';const e={k:V.k,cc:V.cc,id:V.id};antes.k===V.k&&V.k!=='pais'?history.replaceState(e,'',h):history.pushState(e,'',h)}
  quieto();const l=V.k==='lugar'?lugar(V.id):null;elegirPin(V.id);pintarElegido(V.k==='mundo'?null:V.cc);encender(l,l?cat(l.cat).c:undefined);pintar(antes);
  if(l)for(const f of (l.fotos||[]).slice(0,2))foto(f.id);
  if(o.sinVolar||!M.map)return;const b=V.k==='mundo'?camMundo():V.k==='pais'?camPais(V.cc):camLugar(l);if(l)precargar(l);
  const ok=await volar(b,{vel:V.k==='lugar'?2.35:2.5,max:6200,rumbo:V.k==='lugar'});
  if(ok&&V.k==='lugar'&&V.id===v.id){parar=orbitar(2.6);tO=setTimeout(quieto,45000)}else if(ok&&V.k==='mundo')mecer()}
export const volver=()=>{if(V.k==='lugar')return ir(V.cc&&lista().filter(l=>l.cc===V.cc).length>1?{k:'pais',cc:V.cc}:{k:'mundo'});return ir({k:'mundo'})};
/* en reposo, el planeta se mece apenas */
export function mecer(){quieto();if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;let on=true,t0=0;const c0=camAhora(),f=n=>{if(!on||V.k!=='mundo'||M.volando)return;if(document.hidden){t0=0;requestAnimationFrame(f);return}if(!t0)t0=n;const t=(n-t0)/1000,a=Math.min(1,t/5);M.map.jumpTo({center:[c0.lng+Math.sin(t*.16)*13*a,c0.lat+Math.sin(t*.11)*1.6*a]});if(t<75)requestAnimationFrame(f)};parar=()=>{on=false};requestAnimationFrame(f)}
/* líneas de luz entre un lugar y el siguiente */
export function trazar(){const l=visibles(),A=[];for(let i=1;i<l.length;i++){const d=distancia(l[i-1],l[i]);if(d<250)continue;A.push(Arcos.crear(l[i-1],l[i],{ancho:1.3,halo:9,alfa:.55,color:[1,.64,.62]}))}if(M.arcos){M.arcos.l=A;M.map.triggerRepaint()}}
export function refrescar(){if(!M.map)return;pintarVisitados([...new Set(lista().map(l=>l.cc).filter(Boolean))]);ponerPines(visibles());if(!V.jugando)trazar()}
/* pide por adelantado el mapa del lugar al que se va, así al aterrizar ya está */
const pedidos=new Set();export function precargar(p){if(!M.vivo)return;const s=M.map.getSource('calles'),u=s&&s.tiles&&s.tiles[0];if(!u)return;const [x,y]=merc(p.lng,p.lat);for(const z of [14,13,11]){const n=2**z,a=Math.floor(x*n),b=Math.floor(y*n),r=z===14?1:0;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const q=u.replace('{z}',z).replace('{x}',a+i).replace('{y}',b+j);if(!pedidos.has(q)){pedidos.add(q);fetch(q,{priority:'low'}).catch(()=>pedidos.delete(q))}}}}
export {Ojo};
