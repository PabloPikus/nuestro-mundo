/* Qué había en el cielo: el Sol, la Luna, los planetas y las estrellas, para un lugar y una hora.
   Todo se calcula en el teléfono. Los vectores van en (este, norte, arriba). */
import {MakeTime,Observer,Body,Rotation_EQJ_HOR,RotateVector,Equator,Illumination,MoonPhase,RotationAxis,SearchAltitude,Vector} from '../vendor/astronomy.mjs';
import husoDe from '../vendor/tz.mjs';
const R=Math.PI/180,MIN=6e4,HORA=36e5,DIA=864e5;
export const PLANETAS=[['Mercury','Mercurio','#d9cfc4'],['Venus','Venus','#fff6dc'],['Mars','Marte','#ff9a6b'],['Jupiter','Júpiter','#ffe9c8'],['Saturn','Saturno','#f5dca4']];

/* ---------- la hora del lugar: el cielo depende de la hora de ahí, no de la del teléfono ---------- */
export const huso=(lat,lng)=>{try{return husoDe(lat,lng)}catch(e){return 'UTC'}};
const fmts=new Map(),partes=(t,z)=>{let f=fmts.get(z);if(!f)fmts.set(z,f=new Intl.DateTimeFormat('en-US',{timeZone:z,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}));const o={};for(const p of f.formatToParts(t))o[p.type]=+p.value;return o};
const corre=(t,z)=>{const p=partes(t,z);return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-Math.floor(t/1000)*1000};
export function aUTC(fecha,hora,z){const [a,m,d]=fecha.split('-').map(Number),[h,n]=(hora||'12:00').split(':').map(Number),u=Date.UTC(a,m-1,d,h,n);let t=u-corre(u,z);t=u-corre(t,z);return t}
export const reloj=(t,z)=>{const p=partes(t,z);return `${p.hour}:${String(p.minute).padStart(2,'0')}`};

/* ---------- el cielo en un instante ---------- */
const enu=v=>[-v.y,v.x,v.z]; // la biblioteca da (norte, oeste, arriba)
const unidad=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
export const altura=v=>Math.asin(Math.max(-1,Math.min(1,v[2])))/R,rumbo=v=>(Math.atan2(v[0],v[1])/R+360)%360;
const cuerpo=(b,T,O,M)=>{const e=Equator(b,T,O,false,true);return [unidad(enu(RotateVector(M,e.vec))),e.dist]};
export const altSol=(t,lat,lng)=>{const T=MakeTime(new Date(t)),O=new Observer(lat,lng,0);return altura(cuerpo(Body.Sun,T,O,Rotation_EQJ_HOR(T,O))[0])};
export function cielo(t,lat,lng){const T=MakeTime(new Date(t)),O=new Observer(lat,lng,0),M=Rotation_EQJ_HOR(T,O),eje=(x,y,z)=>enu(RotateVector(M,new Vector(x,y,z,T)));
  const a=eje(1,0,0),b=eje(0,1,0),c=eje(0,0,1),[sol]=cuerpo(Body.Sun,T,O,M),[luna,ld]=cuerpo(Body.Moon,T,O,M),il=Illumination(Body.Moon,T),fase=MoonPhase(T),n=RotationAxis(Body.Moon,T).north;
  return {t,lat,lng,m:[...a,...b,...c], // por columnas: lleva de (ascensión recta, declinación) a (este, norte, arriba)
    sol:{v:sol,alt:altura(sol)},luna:{v:luna,alt:altura(luna),az:rumbo(luna),km:ld*149597870.7,luz:il.phase_fraction,angulo:il.phase_angle,fase,norte:unidad(eje(n.x,n.y,n.z))},
    planetas:PLANETAS.map(([k,n,c])=>{const [v,ua]=cuerpo(k,T,O,M);return {k,n,c,v,ua,alt:altura(v),az:rumbo(v),mag:Illumination(k,T).mag}})}}
export const aplicar=(m,x,y,z)=>[m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z];
export const ecuatorial=(ra,de)=>{const a=ra*R,d=de*R,c=Math.cos(d);return [c*Math.cos(a),c*Math.sin(a),Math.sin(d)]};

/* ---------- qué momento de esa noche mostrar ----------
   Si anotaron la hora y ya era de noche, esa. Si no, apenas terminó de oscurecer. desde y hasta: puesta y salida del Sol. */
export function noche(l){const z=huso(l.lat,l.lng),O=new Observer(l.lat,l.lng,0),busca=(s,t,d,a)=>{const r=SearchAltitude(Body.Sun,O,s,MakeTime(new Date(t)),d,a);return r?r.date.getTime():null};
  const t0=l.hora?aUTC(l.fecha,l.hora,z):0;
  if(t0&&altSol(t0,l.lat,l.lng)<-6){let desde=null,d=t0-DIA;for(let i=0;i<3&&d<t0;i++){const x=busca(-1,d,1.1,-.83);if(!x||x>=t0)break;desde=x;d=x+6*HORA}return {z,t:t0,desde:desde??t0-6*HORA,hasta:busca(1,t0,1.1,-.83)??t0+6*HORA,suya:true}}
  const medio=aUTC(l.fecha,'12:00',z),desde=busca(-1,medio,1,-.83);
  if(!desde){const t=medio+12*HORA;return {z,t,desde:t-5*HORA,hasta:t+5*HORA,suya:false,clara:altSol(t,l.lat,l.lng)>-6}} // verano o invierno polar
  const hasta=busca(1,desde+MIN,1.1,-.83)??desde+12*HORA;let t=busca(-1,desde,.6,-14);if(!t||t>hasta)t=(desde+hasta)/2;
  return {z,t,desde,hasta,suya:false,clara:altSol(t,l.lat,l.lng)>-6}}

/* ---------- en palabras ---------- */
const PUNTOS=['norte','noreste','este','sudeste','sur','sudoeste','oeste','noroeste'];
export const punto=az=>PUNTOS[Math.round(az/45)%8];
export function nombreLuna(l){const c=l.fase<180,f=l.luz;return f<.02?'nueva':f>.975?'llena':Math.abs(f-.5)<.07?(c?'en cuarto creciente':'en cuarto menguante'):c?(f>.88?'casi llena':'creciente'):'menguante'}
const junta=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' y '+l[l.length-1];
const vistos=c=>c.planetas.filter(p=>p.alt>4&&p.mag<2&&c.sol.alt<(p.mag<-3?-3:-8));
/* renglón corto para la tarjeta del lugar */
export function resumen(c){const p=vistos(c).sort((a,b)=>a.mag-b.mag).map(x=>x.n),l=c.luna;return `${nombreLuna(l).replace(/^en c/,'C').replace(/^(?!C)/,'Luna ')}${p.length?`. ${junta(p.slice(0,3))} a la vista`:''}`}
/* lo que se cuenta al abrirlo. va: todavía no pasó */
export function relato(c,cruz,va){const l=c.luna,f=[],p=vistos(c).sort((a,b)=>a.mag-b.mag),nom=nombreLuna(l),es=va?'va a estar':'estaba';
  f.push(l.luz<.02?`${va?'Va a ser':'Era'} luna nueva: la noche más oscura del mes`:`La Luna ${es} ${nom}${l.alt<=0?', pero debajo del horizonte':nom==='llena'?'':`, iluminada al ${Math.round(l.luz*100)} %`}`);
  if(p.length)f.push(p.length===1?`${p[0].n} ${va?'va a brillar':'brillaba'} al ${punto(p[0].az)}`:`Se ${va?'van a ver':'veían'} ${junta(p.map(x=>x.n))}`);
  if(cruz&&cruz.alt>6&&c.sol.alt<-9)f.push(`La Cruz del Sur ${es} al ${punto(cruz.az)}`);
  return f.join('. ')+'.'}
