/* Vuelos de cámara: se despega, se cruza el mundo por el camino más corto y se aterriza en el lugar.
   El recorrido es el de van Wijk y Nuij (alejarse lo justo según la distancia), calculado sobre la esfera. */
import {M,R,Ojo,circulo,distancia,rumbo,zoomGlobo,punto,pantalla,TIERRA,menosMov} from './mapa.js';
import {Arcos} from './arcos.js';
const mix=(a,b,t)=>a+(b-a)*t,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
export const suave=t=>t*t*(3-2*t);
export const giro=(a,b,t)=>a+(((b-a+540)%360)-180)*t;
/* arranca y frena de a poco; en el medio, velocidad constante */
const marcha=(t,a=.22,b=.34)=>{const k=1-(a+b)/2;return (t<a?t*t/(2*a):t<1-b?a/2+t-a:k-(1-t)**2/(2*b))/k};
/* cuánto se puede inclinar la cámara según la altura: de lejos el planeta se ve de frente */
export const topePitch=z=>z<2?14:z<5?14+(z-2)*7:z<9?35+(z-5)*3:z<13?47+(z-9)*3.2:z<15?60+(z-13)*1.5:63;
export const camAhora=()=>{const m=M.map,c=m.getCenter();return {lng:c.lng,lat:c.lat,zoom:m.getZoom(),pitch:m.getPitch(),bearing:m.getBearing(),pad:{...m.getPadding()}}};
export function trayecto(a,b,za,zb,curva=1.4){
  const W=Math.max(Ojo.w,Ojo.h,300),D=distancia(a,b)/TIERRA,cA=Math.cos(a.lat*R),cB=Math.cos(b.lat*R),esc=2**za*512/(2*Math.PI)/cA,z2=zb+Math.log2(cA/cB),u1=D*esc,w0=W,w1=W/2**(z2-za),p=curva,p2=p*p,g=circulo(a,b);
  const fin=(u,z)=>{const c=g(lim(u,0,1));return {lng:c.lng,lat:c.lat,u:lim(u,0,1),zoom:z+Math.log2(Math.cos(c.lat*R)/cA)}};
  if(u1<2||!isFinite(u1)){const S=Math.abs(z2-za)*Math.LN2/p;return {S:Math.max(S,.001),d:D*TIERRA,en:k=>fin(k,mix(za,z2,k))}}
  const ri=i=>{const b=(w1*w1-w0*w0+(i?-1:1)*p2*p2*u1*u1)/(2*(i?w1:w0)*p2*u1);return Math.log(Math.sqrt(b*b+1)-b)},r0=ri(0),r1=ri(1),S=(r1-r0)/p;
  if(!isFinite(S)||S<=0)return {S:1,d:D*TIERRA,en:k=>fin(k,mix(za,z2,k))};
  return {S,d:D*TIERRA,en:k=>{const s=k*S;return fin(w0*((Math.cosh(r0)*Math.tanh(r0+p*s)-Math.sinh(r0))/p2)/u1,za+Math.log2(Math.cosh(r0+p*s)/Math.cosh(r0)))}}}

let turno=0;
export const frenar=()=>{turno++;M.volando=false};
/* plan: la cámara en cada instante t (0 a 1) del vuelo desde a hasta b */
export function plan(a,b,o={}){
  const d={zoom:a.zoom,pitch:a.pitch,bearing:a.bearing,pad:a.pad,...b},T=trayecto(a,d,a.zoom,d.zoom,o.curva),piso=Math.min(a.zoom,d.zoom,zoomGlobo(Math.min(Ojo.w,Ojo.h)*.40,0));
  const ms=menosMov()?Math.min(700,o.ms||700):o.ms||lim(T.S/(o.vel||2.05)*1000,o.min||900,o.max||7200);
  const pa={top:0,bottom:0,left:0,right:0,...a.pad},pb={top:0,bottom:0,left:0,right:0,...d.pad};
  const rum=T.d>30?rumbo(a,d):d.bearing,kr=o.rumbo===false||T.d<600?0:T.d<6e4?.85:T.d<6e5?.5:.12;
  return {ms,d:T.d,en(t){const q=T.en(marcha(t)),e=suave(t),c=Math.sin(Math.PI*t);let z=q.zoom;const s=.35;
    if(t>=1)z=d.zoom;else if(t>0&&z<piso+s*3)z=piso+s*Math.log1p(Math.exp((z-piso)/s)); // piso suave: el planeta nunca se achica de más
    const pitch=Math.min(mix(a.pitch,d.pitch,e)+c*(o.cabeceo||0),t>=1||t<=0?90:topePitch(z)+(1-c)*30),padding={};for(const l in pb)padding[l]=mix(pa[l],pb[l],e);
    return {u:q.u,cam:{center:[q.lng,q.lat],zoom:z,pitch:lim(pitch,0,72),bearing:giro(giro(a.bearing,d.bearing,e),rum,c**1.3*kr),padding}}}}}
/* destino: {lng,lat,zoom,pitch,bearing,pad}. o: {ms, arco, alPaso(u,t), vel, curva} */
export function volar(b,o={}){const yo=++turno,m=M.map;if(!m)return Promise.resolve(false);m.stop();const P=plan(camAhora(),b,o);
  return new Promise(ok=>{M.volando=true;let t0=0;
    const paso=n=>{if(yo!==turno){ok(false);return}if(!t0)t0=n;const t=lim((n-t0)/P.ms,0,1),q=P.en(t);m.jumpTo(q.cam);
      if(o.arco)o.arco.hasta=cabeza(q.u);if(o.alPaso)o.alPaso(q.u,t);
      if(t<1)requestAnimationFrame(paso);else{M.volando=false;ok(true)}};
    requestAnimationFrame(paso)})}
/* la punta del arco va un poco adelante de la cámara */
export const cabeza=u=>Math.max(.0001,lim(u+.07*Math.sin(Math.PI*u),0,1));
/* giro lento alrededor del lugar. Devuelve cómo pararlo */
export function orbitar(vel=4){const yo=turno,m=M.map;let n0=0,v=0,on=true;if(menosMov())return ()=>{};
  const f=n=>{if(!on||yo!==turno)return;if(n0){const dt=Math.min(60,n-n0)/1000;v+=(vel-v)*Math.min(1,dt*1.1);m.jumpTo({bearing:m.getBearing()+v*dt})}n0=n;requestAnimationFrame(f)};requestAnimationFrame(f);return ()=>{on=false}}
export {Arcos,punto,pantalla,mix,lim};
