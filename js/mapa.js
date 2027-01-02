/* El globo: MapLibre, la proyección compartida con lo que va encima (luces, arcos, avión) y los movimientos de cámara. */
import * as ML from '../vendor/maplibre-gl.mjs';
import {estilo,edificio,PAISAJE,OPACO,VIDRIO,HOLO} from './estilo.js';
import {Arcos} from './arcos.js';
export const R=Math.PI/180,TIERRA=6371008.8;
export const M={map:null,ML,vivo:false,listo:null,quieto:false,pad:{top:0,bottom:0,left:0,right:0},idioma:'es'};
const RM=matchMedia('(prefers-reduced-motion:reduce)');
export const menosMov=()=>RM.matches;

/* ---------- proyección ----------
   La capa «ojo» guarda en cada cuadro las matrices con las que se dibujó el mapa. Con eso, lo que va encima
   (pines, arcos, avión) se ubica en el mismo cuadro y sin desfasarse. */
const ojo={m:null,f:null,t:0,c:[0,0,0],w:1,h:1,kz:0,n:0};
export const Ojo=ojo;
export const vec=(lng,lat)=>{const a=lat*R,b=lng*R,c=Math.cos(a);return [Math.sin(b)*c,Math.sin(a),Math.cos(b)*c]};
export const merc=(lng,lat)=>[(lng+180)/360,.5-Math.log(Math.tan(Math.PI/4+Math.max(-85.05,Math.min(85.05,lat))*R/2))/(2*Math.PI)];
export const desmerc=(x,y)=>[x*360-180,Math.atan(Math.sinh(Math.PI*(1-2*y)))/R];
function camara(m){ // centro de la cámara: el punto donde x, y y w dan cero
  const a=[[m[0],m[4],m[8]],[m[1],m[5],m[9]],[m[3],m[7],m[11]]],b=[-m[12],-m[13],-m[15]];
  const d=(p,q,r)=>p[0]*(q[1]*r[2]-q[2]*r[1])-p[1]*(q[0]*r[2]-q[2]*r[0])+p[2]*(q[0]*r[1]-q[1]*r[0]);
  const D=d(...a)||1e-12,col=i=>a.map((f,j)=>f.map((v,k)=>k===i?b[j]:v));
  return [0,1,2].map(i=>d(...col(i))/D)}
function mirar(args,map){const p=args.defaultProjectionData,el=map.getCanvas();
  ojo.t=p.projectionTransition||0;ojo.m=p.mainMatrix;ojo.f=p.fallbackMatrix;ojo.w=el.clientWidth;ojo.h=el.clientHeight;
  const c=map.getCenter();ojo.kz=1/(40075016.68*Math.cos(c.lat*R));ojo.cx=(c.lng+180)/360;
  if(ojo.t>0)ojo.c=camara(ojo.m);ojo.n++}
/* p: punto ya preparado {v:[esfera],m:[mercator]}, alt en metros. Devuelve [x,y,w] en el espacio de recorte */
export function recorte(v,mx,my,alt,o){const t=ojo.t;let gx=0,gy=0,gw=0,gz=0,fx=0,fy=0,fw=0,fz=0;
  if(t>0){const m=ojo.m,k=1+alt/TIERRA,x=v[0]*k,y=v[1]*k,z=v[2]*k;gx=m[0]*x+m[4]*y+m[8]*z+m[12];gy=m[1]*x+m[5]*y+m[9]*z+m[13];gz=m[2]*x+m[6]*y+m[10]*z+m[14];gw=m[3]*x+m[7]*y+m[11]*z+m[15]}
  if(t<1){const m=ojo.f,z=alt*ojo.kz;let x=mx;if(x-ojo.cx>.5)x-=1;else if(x-ojo.cx<-.5)x+=1;fx=m[0]*x+m[4]*my+m[8]*z+m[12];fy=m[1]*x+m[5]*my+m[9]*z+m[13];fz=m[2]*x+m[6]*my+m[10]*z+m[14];fw=m[3]*x+m[7]*my+m[11]*z+m[15]}
  o[0]=fx+(gx-fx)*t;o[1]=fy+(gy-fy)*t;o[2]=fz+(gz-fz)*t;o[3]=fw+(gw-fw)*t;return o}
/* 1: a la vista, 0: del otro lado del planeta */
export function visible(v,alt=0){if(ojo.t<.5)return 1;const c=ojo.c,k=1+alt/TIERRA,d0=v[0]*k-c[0],d1=v[1]*k-c[1],d2=v[2]*k-c[2],a=d0*d0+d1*d1+d2*d2,b=2*(c[0]*d0+c[1]*d1+c[2]*d2),q=c[0]*c[0]+c[1]*c[1]+c[2]*c[2]-1,D=b*b-4*a*q;
  if(D<=0)return 1;const t=(-b-Math.sqrt(D))/(2*a);return Math.max(0,Math.min(1,1-(1-t-.002)*Math.sqrt(a)*14))}
const _o=[0,0,0,0];
export function pantalla(p,alt=0){if(!ojo.m)return null;recorte(p.v,p.m[0],p.m[1],alt,_o);if(_o[3]<=1e-9)return {x:-9999,y:-9999,on:0};return {x:(_o[0]/_o[3]*.5+.5)*ojo.w,y:(.5-_o[1]/_o[3]*.5)*ojo.h,on:visible(p.v,alt)}}
export const punto=(lng,lat)=>({lng,lat,v:vec(lng,lat),m:merc(lng,lat)});

/* ---------- arranque ---------- */
const json=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r.json()};
export async function crear(el,{base='./',vivo=true,centro,zoom}){
  M.vivo=vivo;const [topo,nom]=await Promise.all([json(base+'geo/paises.json'),json(base+'geo/nombres.json'),...['600 20px "Mapa semibold"','500 20px "Mapa medium"'].map(f=>document.fonts.load(f).catch(()=>{}))]);
  const P=paisesDe(topo);M.paises=P.features;M.nom=Object.fromEntries(nom.map(x=>[x[0],x[1]]));M.topo=topo;
  M.nombres={type:'FeatureCollection',features:nom.map(([c,n,x,y,m,r])=>({type:'Feature',properties:{c,n,m,r,v:false},geometry:{type:'Point',coordinates:[x,y]}}))};
  const map=M.map=new ML.Map({container:el,style:estilo({base:new URL(base,location.href).href,vivo,paises:P.todo,bordes:P.bordes,nombres:M.nombres}),center:centro,zoom,minZoom:.4,maxZoom:18.6,maxPitch:72,attributionControl:false,fadeDuration:260,pixelRatio:Math.min(devicePixelRatio||1,2),renderWorldCopies:false,canvasContextAttributes:{antialias:true,powerPreference:'high-performance'},dragRotate:true,touchPitch:true,keyboard:false,doubleClickZoom:false,clickTolerance:6,maxTileCacheZoomLevels:3});
  map.touchZoomRotate.enableRotation();
  M.arcos=new Arcos(a=>mirar(a,map));
  map.on('error',e=>{if(e&&e.error&&!/Failed to fetch|NetworkError|Load failed|AbortError|status/i.test(String(e.error.message||e.error)))console.warn('mapa',e.error)});
  await new Promise(r=>map.once('style.load',r));map.addLayer(M.arcos.capa);
  M.listo=new Promise(r=>{map.once('idle',r);setTimeout(r,6000)});return map}

/* ---------- países ---------- */
function paisesDe(topo){const T=topo.transform,A=topo.arcs.map(a=>{let x=0,y=0;return a.map(p=>{x+=p[0];y+=p[1];return [x*T.scale[0]+T.translate[0],y*T.scale[1]+T.translate[1]]})});
  const G=topo.objects.p.geometries,uso=new Int8Array(A.length),arco=i=>i<0?[...A[~i]].reverse():A[i],anillo=r=>{const o=[];r.forEach((i,k)=>{const a=arco(i);for(let j=k?1:0;j<a.length;j++)o.push(a[j])});return o};
  const features=G.map(g=>{const ps=g.type==='Polygon'?[g.arcs]:g.type==='MultiPolygon'?g.arcs:[];ps.flat().flat().forEach(i=>uso[i<0?~i:i]++);return {type:'Feature',properties:g.properties,geometry:{type:'MultiPolygon',coordinates:ps.map(p=>p.map(anillo))}}});
  /* cada línea una sola vez: las que comparten dos países no se dibujan dobles */
  const bordes={type:'FeatureCollection',features:A.map((a,i)=>({type:'Feature',properties:{i:uso[i]>1?1:0},geometry:{type:'LineString',coordinates:a}})).filter((f,i)=>uso[i]&&!(f.geometry.coordinates.every(c=>Math.abs(c[0])>179.9)||f.geometry.coordinates.every(c=>c[1]<-84)))};
  return {features,todo:{type:'FeatureCollection',features},bordes}}
const enAnillo=(r,x,y)=>{let k=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k}return k};
const caja=f=>{if(f.caja)return f.caja;let n=-90,s=90,e=-180,w=180;for(const p of f.geometry.coordinates)for(const c of p[0]){if(c[1]>n)n=c[1];if(c[1]<s)s=c[1];if(c[0]>e)e=c[0];if(c[0]<w)w=c[0]}return f.caja=[w,s,e,n]};
export function paisEn(lng,lat){for(const f of M.paises){const b=caja(f);if(lng<b[0]||lng>b[2]||lat<b[1]||lat>b[3])continue;if(f.geometry.coordinates.some(p=>enAnillo(p[0],lng,lat)&&!p.slice(1).some(h=>enAnillo(h,lng,lat))))return f.properties.c}
  /* en la costa el contorno simplificado puede dejar el punto en el agua: vale el país más cercano, hasta unos 25 km */
  let q='',d=.06;for(const f of M.paises){const b=caja(f);if(lng<b[0]-.3||lng>b[2]+.3||lat<b[1]-.3||lat>b[3]+.3)continue;const k=Math.cos(lat*R);for(const p of f.geometry.coordinates)for(const c of p[0]){const e=((c[0]-lng)*k)**2+(c[1]-lat)**2;if(e<d){d=e;q=f.properties.c}}}return q}
export const nombrePais=c=>(M.nom&&M.nom[c])||(()=>{try{return new Intl.DisplayNames(['es'],{type:'region'}).of(c)}catch(e){return c}})();
/* la parte principal de un país, sin islas lejanas, para encuadrarlo */
export function cajaPais(c){const f=M.paises.find(f=>f.properties.c===c);if(!f)return null;const ar=f.geometry.coordinates.map(p=>{let a=0;const r=p[0];for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]-r[i][0])*(r[j][1]+r[i][1]);return Math.abs(a)}),mx=Math.max(...ar);let b=[180,90,-180,-90];f.geometry.coordinates.forEach((p,i)=>{if(ar[i]<mx*.12)return;for(const q of p[0]){b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]);b[2]=Math.max(b[2],q[0]);b[3]=Math.max(b[3],q[1])}});return b}

/* ---------- pintar ---------- */
export function pintarVisitados(cs){const m=M.map;if(!m)return;const f=['in',['get','c'],['literal',cs]];m.setFilter('pais-visitado',f);m.setFilter('visitado-borde',f);const s=new Set(cs);let k=false;for(const x of M.nombres.features){const v=s.has(x.properties.c);if(v!==x.properties.v){x.properties.v=v;k=true}}if(k)m.getSource('nombres').setData(M.nombres)}
export const pintarElegido=c=>M.map&&M.map.setFilter('pais-elegido',['==',['get','c'],c||'-']);
let pai=false;
/* cambia entre la ciudad de noche y el paisaje satelital. Conviene llamarla con la cámara alta: ahí no se nota */
export function paisaje(si){const m=M.map;si=!!si;if(!m||!M.vivo||pai===si)return;pai=M.paisaje=si;m.setLayerZoomRange('satelite',4,si?24:10.8);for(const [c,p,a,b] of PAISAJE)m.setPaintProperty(c,p,si?b:a)}
let enc='';export {HOLO};
/* enciende los edificios alrededor de un lugar. holo: todavía no fueron */
export function encender(p,color,holo){const m=M.map,k=p?p.lng+','+p.lat+(holo?'holo':color):'';if(holo)color=HOLO;if(!m||k===enc)return;enc=k;m.getSource('marca').setData({type:'FeatureCollection',features:p?[{type:'Feature',properties:{color},geometry:{type:'Point',coordinates:[p.lng,p.lat]}}]:[]});if(M.vivo){m.setPaintProperty('edificios','fill-extrusion-color',edificio(p?[p.lng,p.lat]:null,color,holo));m.setPaintProperty('edificios','fill-extrusion-opacity',p&&holo?VIDRIO:OPACO)}}

/* ---------- cuentas de cámara ---------- */
export const distancia=(a,b)=>{const p=vec(a.lng,a.lat),q=vec(b.lng,b.lat);return 2*Math.asin(Math.min(1,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/2))*TIERRA};
export const rumbo=(a,b)=>{const f=a.lat*R,g=b.lat*R,d=(b.lng-a.lng)*R;return Math.atan2(Math.sin(d)*Math.cos(g),Math.cos(f)*Math.sin(g)-Math.sin(f)*Math.cos(g)*Math.cos(d))/R};
export function circulo(a,b){const p=vec(a.lng,a.lat),q=vec(b.lng,b.lat),w=Math.acos(Math.max(-1,Math.min(1,p[0]*q[0]+p[1]*q[1]+p[2]*q[2]))),s=Math.sin(w);return t=>{if(w<1e-9)return {lng:a.lng+(b.lng-a.lng)*t,lat:a.lat+(b.lat-a.lat)*t};const i=Math.sin((1-t)*w)/s,j=Math.sin(t*w)/s,x=p[0]*i+q[0]*j,y=p[1]*i+q[1]*j,z=p[2]*i+q[2]*j;return {lng:Math.atan2(x,z)/R,lat:Math.asin(Math.max(-1,Math.min(1,y)))/R}}}
/* zoom para que el planeta tenga radio r en pantalla */
export function zoomGlobo(r,lat){const h=M.map.getCanvas().clientHeight,d=.5/Math.tan(36.87*R/2)*h,G=(r*r+r*Math.sqrt(r*r+d*d))/d;return Math.log2(G*2*Math.PI*Math.cos(lat*R)/512)}
