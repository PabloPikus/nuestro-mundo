/* El cielo de esa noche: desde un lugar, la cámara baja hasta los techos, levanta la vista y aparecen las estrellas
   que había arriba ese día. La ciudad es el mismo mapa; el cielo va detrás y comparte la cámara, cuadro por cuadro. */
import {$,nodo,ico,esc,toque,ANCHO,fechaLarga,mayus,num,plural,aviso} from './base.js';
import {M,R,HOLO,menosMov} from './mapa.js';
import {cat} from './categorias.js';
import {V,ir,soltarCamara,camLugar,esPaisaje} from './nav.js';
import {capa} from './modal.js';
import {camAhora,suave,mix,lim} from './vuelo.js';
import {mostrarPines} from './pines.js';
import {cielo,noche,reloj,aplicar,ecuatorial,altura,rumbo,resumen,relato,nombreLuna} from './astros.js';
import {Lienzo} from './cielo-gl.js';

/* ---------- catálogo: se baja una vez y queda guardado ---------- */
let dat=null;const imagen=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=u});
export const datos=()=>dat||=(async()=>{const [b,j,via,luna]=await Promise.all([fetch('cielo/estrellas.bin').then(r=>r.arrayBuffer()),fetch('cielo/dibujos.json').then(r=>r.json()),imagen('cielo/via.webp'),imagen('cielo/luna.webp')]);
  const n=new Uint32Array(b,0,1)[0],ra=Float32Array.from(new Uint16Array(b,4,n),x=>x*360/65536),de=Float32Array.from(new Int16Array(b,4+2*n,n),x=>x*90/32767),mag=Float32Array.from(new Uint8Array(b,4+4*n,n),x=>x/25-2),bv=Float32Array.from(new Uint8Array(b,4+5*n,n),x=>x/100-.5);
  return {E:{n,ra,de,mag,bv},D:j.dibujos,N:j.nombres,via,luna,con:Object.fromEntries(j.dibujos.map(d=>[d[0],d[1]]))}})().catch(e=>{dat=null;throw e});
const CRUZ=ecuatorial(187.3,-59.9),ORION=ecuatorial(83.8,-1),MARIAS=ecuatorial(84.05,-1.2);

/* hacia dónde conviene mirar primero: donde estén la Luna, los planetas, la Cruz del Sur, Orión y las estrellas más brillantes */
function mejorVista(c,d){const P=[],alto=v=>Math.exp(-(((altura(v)-27)/19)**2));if(c.luna.alt>5&&c.luna.luz>.04)P.push([c.luna.v,2.6]);for(const p of c.planetas)if(p.alt>5&&p.mag<1.5&&c.sol.alt<-6)P.push([p.v,p.mag<-1.5?1.7:.8]);
  P.push([aplicar(c.m,...CRUZ),2.3],[aplicar(c.m,...ORION),2.1]);for(let i=0;i<46;i++)P.push([aplicar(c.m,...ecuatorial(d.E.ra[i],d.E.de[i])),.42*Math.pow(10,-.12*d.E.mag[i])]);
  let m=-1,a=0;for(let z=0;z<360;z+=5){let s=0;for(const [v,w] of P){if(v[2]<.05)continue;const k=((rumbo(v)-z+540)%360)-180;s+=w*alto(v)*Math.exp(-((k/17)**2))}if(s>m){m=s;a=z}}return a}

const frase=(c,va)=>{const v=aplicar(c.m,...CRUZ);return relato(c,{alt:altura(v),az:rumbo(v)},va)};
const titulo=(l,va)=>va?l.plan?'Así va a estar el cielo':'El cielo de esta noche':'El cielo de esa noche';
/* ---------- tarjeta en la ficha del lugar: las estrellas y la Luna de esa noche ---------- */
export async function tarjeta(b,l){const d=await datos();if(!b.isConnected)return;const N=noche(l),c=cielo(N.t,l.lat,l.lng),z=mejorVista(c,d),cv=$('canvas',b),q=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;cv.width=w*q;cv.height=h*q;const x=cv.getContext('2d');x.scale(q,q);
  const k=w/(76*R),pone=v=>{const a=((rumbo(v)-z+540)%360)-180,t=altura(v);return Math.abs(a)>44||t<4?null:[w/2+a*R*k*Math.cos(t*R*.6),h*1.02-(t-3)*R*k*.92]};
  x.strokeStyle='rgba(150,196,255,.3)';x.lineWidth=1;for(const g of d.D){if(g[2]>1&&g[0]!=='Cru')continue;for(const s of g[5])for(let i=0;i+3<s.length;i+=2){const p=pone(aplicar(c.m,...ecuatorial(s[i]/100,s[i+1]/100))),r=pone(aplicar(c.m,...ecuatorial(s[i+2]/100,s[i+3]/100)));if(p&&r){x.beginPath();x.moveTo(...p);x.lineTo(...r);x.stroke()}}}
  x.fillStyle='#fff';for(let i=0;i<1400;i++){const p=pone(aplicar(c.m,...ecuatorial(d.E.ra[i],d.E.de[i])));if(!p)continue;const g=d.E.mag[i];x.globalAlpha=lim(1.05-g*.17,.14,1);x.beginPath();x.arc(p[0],p[1],lim(1.9-g*.33,.45,2.3),0,6.3);x.fill()}x.globalAlpha=1;
  $('i',b).innerHTML=dibujoLuna(c.luna,c.sol);$('b',b).textContent=titulo(l,N.t>Date.now());$('small',b).textContent=resumen(c);b.classList.add('ya')}
/* hacia dónde mira el lado iluminado, visto con el horizonte abajo: [derecha, arriba] */
const ladoLuz=(l,s)=>{const v=l.v,k=s.v[0]*v[0]+s.v[1]*v[1]+s.v[2]*v[2],t=s.v.map((x,i)=>x-k*v[i]);return enPantalla(v,t)};
const enPantalla=(v,t)=>{const a=Math.atan2(v[0],v[1]),s=Math.hypot(v[0],v[1]),x=t[0]*Math.cos(a)-t[1]*Math.sin(a),y=t[2]*s-(t[0]*Math.sin(a)+t[1]*Math.cos(a))*v[2],n=Math.hypot(x,y)||1;return [x/n,y/n]};
export function dibujoLuna(l,s){const [x,y]=ladoLuz(l,s),g=Math.atan2(y,x)/R,f=lim(l.luz,0,1),rx=Math.abs(1-2*f)*20;return `<svg viewBox="-22 -22 44 44" aria-hidden="true"><circle r="20" fill="#2b3468"/><g transform="rotate(${(-g).toFixed(1)})"><path d="M0-20A20 20 0 0 1 0 20A${rx.toFixed(2)} 20 0 0 ${f>.5?1:0} 0-20Z" fill="#fff4dc"/></g></svg>`}

/* ---------- vista ---------- */
let C=null;if(window.NM)window.NM.cielo=()=>C;
const INICIO={alt:12,fov:68},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const base=(az,alt)=>{const a=az*R,e=alt*R,s=Math.sin(a),c=Math.cos(a),S=Math.sin(e),K=Math.cos(e);return [[c,-s,0],[-S*s,-S*c,K],[K*s,K*c,S]]};
const ang=x=>((x%360)+540)%360-180,hacia=(a,b,t)=>a+ang(b-a)*t; // giros por el lado corto
const metros=(la,z)=>40075016.68*Math.cos(la*R)/(512*2**z);

export async function mirarCielo(l){if(C||!l)return;toque();let d;try{d=await datos()}catch(e){aviso('No pude abrir el cielo. Probá de nuevo con conexión.');return}if(C)return;
  const N=noche(l),c=cielo(N.t,l.lat,l.lng),az=mejorVista(c,d),color=l.plan?HOLO:cat(l.cat).c,va=N.t>Date.now(),tit=titulo(l,va);
  const el=nodo(`<div class="cielo" role="dialog" aria-modal="true" aria-label="${tit}"><div class="bruma"></div><div class="rotulos" aria-hidden="true"></div><div class="tope"><button class="red" type="button" data-salirc aria-label="Volver al lugar">${ico('atras',22)}</button><div class="tit"><h2>${tit}</h2><p>${esc(mayus(fechaLarga(l.fecha)))}</p></div></div>
   <div class="lados"><button class="red" type="button" data-lineas aria-pressed="true" aria-label="Constelaciones">${ico('lineas',21)}</button>${'DeviceOrientationEvent' in window&&matchMedia('(pointer:coarse)').matches?`<button class="red" type="button" data-mover aria-pressed="false" aria-label="Mirar moviendo el celular">${ico('mover',21)}</button>`:''}</div>
   <div class="abajo"><div class="dichos"><p class="rel" aria-live="polite">${esc(frase(c,va))}</p><p class="dato" role="status"></p></div><div class="hora"><button class="red" type="button" data-pasar aria-label="Ver pasar la noche">${ico('play',18)}</button><label><output></output><input type="range" min="0" max="1000" step="1" aria-label="Hora de la noche"><small>${reloj(N.desde,N.z)}</small><small>${reloj(N.hasta,N.z)}</small></label></div></div></div>`);
  let cv=$('#cielo'),gl;if(cv)cv.remove();cv=document.createElement('canvas');cv.id='cielo';cv.setAttribute('aria-hidden','true');$('#mapa').before(cv);
  cv.addEventListener('webglcontextlost',()=>{if(C&&C.cv===cv&&!C.sale){C.brusco=true;C.capa.cerrar()}}); // si el teléfono le saca la memoria, se vuelve al lugar
  try{gl=new Lienzo(cv);gl.cargar(d)}catch(e){console.error(e);cv.remove();aviso('Este navegador no puede mostrar el cielo.');return}
  soltarCamara();C={l,d,N,c,futuro:va,gl,cv,el,t:N.t,tt:N.t,az,alt:INICIO.alt,fov:INICIO.fov,taz:az,talt:INICIO.alt,tfov:INICIO.fov,va:0,vb:0,color:rgb(color).map((x,i)=>x*.5+[.36,.40,.78][i]*.5),la:1,tla:1,e:0,sale:false,t0:0,s0:0,quieta:0,rot:[]};
  const r=$('input',el),f=x=>(x-N.desde)/(N.hasta-N.desde)*1000;r.value=f(N.t);r.addEventListener('input',()=>{C.pasa=false;pasando();C.tt=N.desde+(N.hasta-N.desde)*r.value/1000});
  rotulos();mapaListo();C.entra=preparar(l,az);document.body.classList.add('mirando');V.alta=true;mostrarPines(false);
  C.capa=capa(el,salir);gestos(el);el.addEventListener('click',clic);addEventListener('resize',medir);medir();C.raf=requestAnimationFrame(cuadro)}

/* ---------- la ciudad como primer plano ---------- */
const LETRAS=['n-calles','n-agua','n-barrios','n-pueblos','n-ciudades'];
function mapaListo(){const m=M.map;if(!m||!M.vivo){C.sinMapa=true;$('#mapa').style.visibility='hidden';return}C.antes={sky:m.getSky(),max:m.getMaxPitch(),alfa:M.arcos.alfa,bri:m.getPaintProperty('satelite','raster-brightness-max')};m.setMaxPitch(180);m.setCenterClampedToGround(false);m.setSky(undefined); // sin su cielo, arriba del horizonte el mapa es transparente
  for(const k of LETRAS)if(m.getLayer(k))m.setLayoutProperty(k,'visibility','none');if(esPaisaje(C.l))m.setPaintProperty('satelite','raster-brightness-max',.36)}
function mapaComoAntes(){const m=M.map,a=C.antes;$('#mapa').style.visibility='';if(!m||!a)return;m.setCenterClampedToGround(true);m.setVerticalFieldOfView(36.87);m.setMaxPitch(a.max);m.setSky(a.sky);M.arcos.alfa=a.alfa;for(const k of LETRAS)if(m.getLayer(k))m.setLayoutProperty(k,'visibility','visible');m.setPaintProperty('satelite','raster-brightness-max',a.bri)}
/* altura de los edificios alrededor de un punto, para no quedar adentro de una torre */
function techos(lng,lat,rad){let h=0;try{const k=Math.cos(lat*R);for(const f of M.map.querySourceFeatures('calles',{sourceLayer:'building'})){const a=f.properties.render_height||0;if(a<=h)continue;const g=f.geometry,p=(g.type==='Polygon'?g.coordinates:g.coordinates[0])[0];if(p.some(q=>Math.hypot((q[0]-lng)*k,q[1]-lat)*111195<rad))h=a}}catch(e){}return h}
/* recorrido de la cámara: de como está ahora hasta los techos, mirando siempre al lugar y levantando la vista al final */
function preparar(l,az){const a=C.sinMapa?{lng:l.lng,lat:l.lat,zoom:15.7,pitch:60,bearing:az-20,pad:{}}:camAhora(),kx=111195*Math.cos(l.lat*R),ky=111195,H=innerHeight,D0=.5*H/Math.tan(36.87*R/2)*metros(a.lat,a.zoom),p0=a.pitch*R,b0=a.bearing*R,x=(a.lng-l.lng)*kx-Math.sin(b0)*D0*Math.sin(p0),y=(a.lat-l.lat)*ky-Math.cos(b0)*D0*Math.sin(p0);
  const sitio=(r,th)=>[l.lng+Math.sin(th*R)*r/kx,l.lat+Math.cos(th*R)*r/ky];let h1=64,d1=600;if(!C.sinMapa&&!esPaisaje(l)){const [o,n]=sitio(d1,az+180),t=techos(o,n,85);h1=lim(t+24,64,230);d1=Math.max(600,h1*7.6)}
  return {l,a,sitio,r0:Math.hypot(x,y),th0:(Math.atan2(x,y)/R+360)%360,h0:D0*Math.cos(p0),r1:d1,th1:(az+180)%360,h1,pad:{top:0,bottom:0,left:0,right:0,...a.pad}}}
const nadir=(r,h)=>Math.atan2(r,h)/R;
/* k: 0 en el lugar, 1 mirando el cielo */
function poner(k){const m=M.map,P=C.entra,a=P.a,e=suave(k),r=mix(P.r0,P.r1,e),h=mix(P.h0,P.h1,1-(1-e)**1.35),th=hacia(P.th0,P.th1,e),fov=mix(36.87,C.fov,suave(lim((k-.12)/.88,0,1))),n=nadir(r,h),n1=nadir(P.r1,P.h1),sube=suave(lim((k-.30)/.70,0,1));
  const az=hacia(th+180+ang(a.bearing-P.th0-180)*(1-e),C.az,sube),pitch=n+(a.pitch-nadir(P.r0,P.h0))*(1-e)+(90+C.alt-n1)*sube;C.cam={az:k>=1?C.az:az,alt:k>=1?C.alt:pitch-90,fov:k>=1?C.fov:fov};
  if(C.sinMapa)return;const pad=Object.fromEntries(Object.entries(P.pad).map(([q,v])=>[q,v*(1-e)])),visible=C.cam.alt<C.cam.fov/2+3,mp=$('#mapa');if(mp.style.visibility!==(visible?'':'hidden'))mp.style.visibility=visible?'':'hidden';if(!visible)return;
  const [x,y]=P.sitio(r,th),z=mix(a.zoom,16,e),D=.5*innerHeight/Math.tan(C.cam.fov*R/2)*metros(y,z),q=C.cam.alt*R,s=D*Math.cos(q),A=C.cam.az*R,o={center:[x+Math.sin(A)*s/(111195*Math.cos(y*R)),y+Math.cos(A)*s/111195],elevation:k<=0?0:h+D*Math.sin(q),zoom:z,pitch:lim(C.cam.pitch=90+C.cam.alt,0,180),bearing:C.cam.az,padding:pad};
  const firma=[x,y,h,C.cam.az,C.cam.alt,C.cam.fov,k].map(v=>v.toFixed(5)).join();if(firma===C.firma)return;C.firma=firma;M.arcos.alfa=C.antes.alfa*(1-lim(k*5,0,1));m.setVerticalFieldOfView(C.cam.fov);m.jumpTo(o);m.redraw()}

/* ---------- cuadro por cuadro ---------- */
function medir(){if(!C)return;C.w=innerWidth;C.h=innerHeight;C.gl.medir(C.w,C.h,Math.min(2,devicePixelRatio||1));C.firma='';C.sat=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0;C.bajo=ANCHO.matches?0:$('.hora',C.el).offsetHeight+24;C.texto=ANCHO.matches?0:$('.dichos',C.el).offsetHeight+10;C.zona=$('.abajo',C.el).offsetHeight+46}
function cuadro(n){if(!C)return;C.raf=requestAnimationFrame(cuadro);if(document.hidden)return;if(V.k!=='lugar'||V.id!==C.l.id){C.brusco=true;C.capa.cerrar();return}
  const dt=Math.min(.05,(n-(C.ult||n))/1000);C.ult=n;if(!C.t0)C.t0=n;const dur=menosMov()?1:C.sale?1500:3300;
  if(C.sale){C.k=Math.max(0,C.k-dt*1000/dur)}else if(C.k===undefined||C.k<1)C.k=Math.min(1,(n-C.t0)/dur);
  if(C.k>=1&&!C.llego){C.llego=n;C.el.classList.add('llego')}
  /* giro con inercia, zoom y hora: todo llega suave */
  if(C.llego&&!C.sale){if(!C.toca&&!C.sensor&&(Math.abs(C.va)>.5||Math.abs(C.vb)>.5)){C.taz+=C.va*dt;C.talt=lim(C.talt+C.vb*dt,-3,90);const f=Math.exp(-dt*3.4);C.va*=f;C.vb*=f}
    const s=1-Math.exp(-dt*(C.sensor?14:20));C.az+=ang(C.taz-C.az)*s;C.alt+=(C.talt-C.alt)*s;C.fov+=(C.tfov-C.fov)*s;C.az=(C.az+360)%360;
    if(!C.movio&&!menosMov()&&n-C.llego<4e4)C.taz+=dt*.5} // hasta que la tocan, gira apenas
  if(C.pasa){C.tt+=dt*(C.N.hasta-C.N.desde)/15;if(C.tt>=C.N.hasta){C.tt=C.N.hasta;C.pasa=false;pasando()}$('input',C.el).value=(C.tt-C.N.desde)/(C.N.hasta-C.N.desde)*1000}
  if(Math.abs(C.tt-C.t)>400){C.t+=(C.tt-C.t)*(C.pasa?1:1-Math.exp(-dt*11));C.c=cielo(C.t,C.l.lat,C.l.lng)}
  /* mientras la hora cambia el texto espera; cuando se queda quieta, cuenta lo que se ve a esa hora */
  if(C.pasa||Math.abs(C.tt-C.t)>400){C.cambio=n;C.el.classList.add('pasa')}else if(C.cambio&&n-C.cambio>300){C.cambio=0;const p=$('.rel',C.el),s=frase(C.c,C.futuro);if(p.textContent!==s){p.textContent=s;medir()}C.el.classList.remove('pasa')}
  C.la+=(C.tla-C.la)*(1-Math.exp(-dt*7));poner(C.k);
  const seg=C.llego?(n-C.llego)/1000:0,on=suave(lim((C.k-.28)/.6,0,1)),c=C.c,cam=C.cam,tv=Math.tan(cam.fov*R/2),th=tv*C.w/C.h,v=base(cam.az,cam.alt);C.v=v;C.tv=tv;C.th=th;
  C.cv.style.opacity=lim(C.k*3.2,0,1);const esc_=68/cam.fov,ho=C.h/2+Math.tan(cam.alt*R)/tv*C.h/2;C.horizonte=ho;$('.bruma',C.el).style.transform=`translate3d(0,${ho.toFixed(1)}px,0)`;
  const L=luna(c,esc_);C.gl.dibujar({v,t:[th,tv],c,ciudad:C.color,kc:esPaisaje(C.l)?.35:1,on,lim:menosMov()?6.7:mix(-1.5,6.7,lim(on*.35+seg/2.4,0,1)),lineas:C.sale?1:menosMov()?1:lim((seg-.5)/2.6,0,1),la:C.la*(C.sale?C.k:1),s:n/1000,tit:menosMov()?0:1,esc:esc_,luna:L});
  letras(seg);const o=$('output',C.el),hh=reloj(C.t,C.N.z);if(o.textContent!==hh)o.textContent=hh;const pp=lim((C.t-C.N.desde)/(C.N.hasta-C.N.desde),0,1);o.style.left=`calc(${(pp*100).toFixed(2)}% + ${((.5-pp)*26).toFixed(1)}px)`;
  if(C.sale&&C.k<=0)fin()}
const proy=(v,C_=C)=>{const z=v[0]*C_.v[2][0]+v[1]*C_.v[2][1]+v[2]*C_.v[2][2];if(z<.02)return null;return [(v[0]*C_.v[0][0]+v[1]*C_.v[0][1]+v[2]*C_.v[0][2])/z/C_.th,(v[0]*C_.v[1][0]+v[1]*C_.v[1][1]+v[2]*C_.v[1][2])/z/C_.tv]};
const px=p=>[(p[0]*.5+.5)*C.w,(.5-p[1]*.5)*C.h];
/* la Luna se dibuja más grande de lo que es, como la ve uno */
function luna(c,e){const p=proy(c.luna.v);if(!p||c.luna.alt<-4)return null;const gira=t=>{const q=c.luna.v.map((x,i)=>x+t[i]*.01),a=proy(q);if(!a)return [0,1];const x=(a[0]-p[0])*C.th,y=(a[1]-p[1])*C.tv,n=Math.hypot(x,y)||1;return [x/n,y/n]},tan=s=>{const k=s[0]*c.luna.v[0]+s[1]*c.luna.v[1]+s[2]*c.luna.v[2];return s.map((x,i)=>x-k*c.luna.v[i])};
  const s=gira(tan(c.sol.v)),n=gira(tan(c.luna.norte)),i=c.luna.angulo*R,r=lim(17*e,14,70);return {x:p[0],y:p[1],r,norte:n,luz:[Math.sin(i)*s[0],Math.sin(i)*s[1],Math.cos(i)],a:lim((c.luna.alt+.5)/2.5,0,1)*suave(lim((C.k-.5)/.4,0,1))}}

/* ---------- nombres ---------- */
function rotulos(){const d=C.d,caja=$('.rotulos',C.el),pon=(k,t,cl,o)=>{const e=nodo(`<span class="${cl}">${esc(t)}</span>`);caja.append(e);C.rot.push({k,e,t,x:0,y:0,on:0,...o})};
  for(const [n,a] of [['Norte',0],['Este',90],['Sur',180],['Oeste',270]])pon('punto',n,'pc',{v:[Math.sin(a*R),Math.cos(a*R),0],p:1});for(const [n,a] of [['noreste',45],['sudeste',135],['sudoeste',225],['noroeste',315]])pon('punto',n,'pc ch',{v:[Math.sin(a*R),Math.cos(a*R),0],p:6});
  pon('luna','Luna','pl',{p:0});C.c.planetas.forEach((p,i)=>pon('planeta',p.n,'pl',{i,p:0}));
  const fuertes=[];for(let i=0;i<30;i++)fuertes.push(ecuatorial(d.E.ra[i],d.E.de[i]));
  for(const g of d.D){const q=ecuatorial(g[3]/100,g[4]/100),v=aplicar(C.c.m,...q),pisa=fuertes.some(s=>{const w=aplicar(C.c.m,...s);return v[0]*w[0]+v[1]*w[1]+v[2]*w[2]>Math.cos(3.4*R)});pon('con',g[1],'cn'+(g[0]==='Cru'?' cru':''),{q,r:g[2],p:g[0]==='Cru'?1:2+g[2],id:g[0],baja:pisa?17:0})}
  for(const s of d.N)pon('estrella',s[1],'es',{q:ecuatorial(d.E.ra[s[0]],d.E.de[s[0]]),m:d.E.mag[s[0]],s,p:3+Math.max(0,d.E.mag[s[0]]),off:1})}
function letras(seg){const c=C.c,cla=lim((c.sol.alt+14)/9,0,1),f=C.cam.fov,listo=C.sale?0:lim((seg-.2)/.8,0,1),con=C.sale?0:lim((seg-1.5)/1.2,0,1),puestos=[],ancho=ANCHO.matches,arriba=ancho?10:88+C.sat,abajo=C.h-C.bajo-(C.el.classList.contains('mueve')?0:C.texto);
  for(const r of C.rot){let a=listo,v=r.v,dy=0;
    if(r.k==='con'){if(!(r.r===1||r.id==='Cru'||r.r===2&&f<72||f<46)){if(r.on)oculta(r);continue}a=con*(1-cla)*C.la;v=aplicar(c.m,...r.q);dy=r.id==='Cru'?3.9*C.h/f+12:r.baja}
    else if(r.k==='estrella'){const sel=C.sel===r;if(!sel&&!(r.m<.55&&f<61||r.m<1.7&&f<50||f<40)){if(r.on)oculta(r);continue}a=sel?1:con*(1-cla);v=aplicar(c.m,...r.q);dy=sel?31:15}
    else if(r.k==='luna'){v=c.luna.v;a*=c.luna.alt>1&&c.luna.luz>.01?1:0;dy=lim(17*68/f,14,70)+(C.sel===r?25:14)}
    else if(r.k==='planeta'){const p=c.planetas[r.i];v=p.v;a*=p.mag<2.3?1-lim((c.sol.alt+(p.mag<-3?4:9))/5,0,1):0;dy=C.sel===r?31:17}
    const s=Math.max(0,v[2]);if(r.k!=='punto')a*=lim((altura(v)-1.5)/4,0,1);const p=a>.02?proy(v):null;if(!p||Math.abs(p[0])>1.1||Math.abs(p[1])>1.06){if(r.on)oculta(r);continue}
    let [x,y]=px(p);if(r.k==='punto')y-=13;else y+=dy;if(ancho&&(y<98&&x<440||x<540&&y>C.h-C.zona)){if(r.on)oculta(r);continue}r.w||=r.e.offsetWidth;const w=r.w/2+5;a*=lim((C.w-w-x)/14,0,1)*lim((x-w)/14,0,1)*lim((y-arriba)/24,0,1)*lim((abajo-y)/20+1,0,1);if(a<.02){if(r.on)oculta(r);continue}
    r.x=x;r.y=y;r.a=a;puestos.push(r)}
  /* si dos nombres se pisan, queda el más importante */
  puestos.sort((a,b)=>a.p-b.p);const ya=[];for(const r of puestos){const w=r.w/2+4;if(C.sel!==r&&ya.some(q=>Math.abs(q.x-r.x)<w+q.w/2&&Math.abs(q.y-r.y)<17)){if(r.on)oculta(r);continue}ya.push(r);r.on=1;r.e.style.transform=`translate3d(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px,0) translate(-50%,-50%)`;r.e.style.opacity=r.a.toFixed(2)}
  const e=C.marca;if(e&&C.sel){const v=posDe(C.sel),p=proy(v);if(p){const [x,y]=px(p);e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;e.style.opacity=altura(v)>0?1:0}else e.style.opacity=0}}
const oculta=r=>{r.on=0;r.e.style.opacity=0},posDe=r=>r.k==='luna'?C.c.luna.v:r.k==='planeta'?C.c.planetas[r.i].v:r.q?aplicar(C.c.m,...r.q):r.v;

/* ---------- tocar algo del cielo ---------- */
const anio=f=>+f.slice(0,4);
function contar(r){const f=C.l.fecha,va=C.futuro;if(r.k==='luna'){const l=C.c.luna;return [`Luna ${nombreLuna(l)}`,`Iluminada al ${Math.round(l.luz*100)} %, a ${num(Math.round(l.km/1000)*1000)} km.`]}
  if(r.k==='planeta'){const p=C.c.planetas[r.i],m=Math.round(p.ua*8.3168);return [p.n,`Esa noche ${va?'va a estar':'estaba'} a ${num(Math.round(p.ua*149.5979))} millones de km. Su luz ${va?'va a tardar':'tardó'} ${plural(m,'minuto','minutos')} en llegar.`]}
  const [,n,d,c]=r.s,a=anio(f)-d,q=d<1000?10:100;return [n,`En ${C.d.con[c]}. La luz que ${va?'van a ver':'vieron'} esa noche salió de ahí ${d<30?`en ${Math.round(a)}`:d<190?`hacia ${Math.round(a/5)*5}`:`hace unos ${num(Math.round(d/q)*q)} años`}.`]}
function elegir(x,y){let m=34,s=null;for(const r of C.rot){if(r.k==='punto'||r.k==='con')continue;const v=posDe(r);if(v[2]<.01||r.k==='planeta'&&C.c.planetas[r.i].mag>2.3)continue;const p=proy(v);if(!p)continue;const [a,b]=px(p),d=Math.hypot(a-x,b-y)-(r.k==='luna'?16:0)+(r.k==='estrella'?r.m*2:0);if(d<m){m=d;s=r}}
  if(C.marca){C.marca.remove();C.marca=null}const c=$('.dato',C.el);if(!s||s===C.sel){C.sel=null;C.el.classList.remove('cuenta');return}toque();C.sel=s;const [t,p]=contar(s);c.innerHTML=`<b>${esc(t)}</b><span>${esc(p)}</span>`;C.el.classList.add('cuenta');C.marca=nodo('<i class="mira"></i>');if(s.k==='luna')C.marca.style.setProperty('--t',lim(17*68/C.cam.fov,14,70)*2+18+'px');$('.rotulos',C.el).append(C.marca)}

/* ---------- dedos, mouse, teclado y sensores ---------- */
function gestos(el){const P=new Map();let d0=0,f0=0,x0=0,y0=0,t0=0,mov=false,ut=0;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('button,label,.dato'))return;P.set(e.pointerId,[e.clientX,e.clientY]);try{el.setPointerCapture(e.pointerId)}catch(_){}C.toca=true;C.va=C.vb=0;ut=e.timeStamp;if(P.size===1){x0=e.clientX;y0=e.clientY;t0=e.timeStamp;mov=false}else{const [a,b]=[...P.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);f0=C.tfov;mov=true}});
  el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p||!C)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(!mov&&Math.hypot(e.clientX-x0,e.clientY-y0)<7)return;if(!mov){mov=true;C.movio=true;el.classList.add('mueve')}
    if(P.size>1){const [a,b]=[...P.values()];C.tfov=lim(f0*d0/Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1])),16,84)}const g=C.tfov/C.h/(P.size>1?2:1),k=g/Math.max(.28,Math.cos(C.talt*R)),dt=Math.max(6,e.timeStamp-ut);ut=e.timeStamp;C.taz-=dx*k;C.talt=lim(C.talt+dy*g,-3,90);C.va=.6*C.va+.4*(-dx*k/dt*1000);C.vb=.6*C.vb+.4*(dy*g/dt*1000);if(C.sensor){C.sensor.a-=dx*k;C.va=C.vb=0}});
  const fin=e=>{if(!P.delete(e.pointerId)||!C)return;if(P.size)return;C.toca=false;if(e.timeStamp-ut>90)C.va=C.vb=0;if(!mov&&e.type==='pointerup'&&e.timeStamp-t0<400&&C.llego)elegir(e.clientX,e.clientY);clearTimeout(C.tm);C.tm=setTimeout(()=>el.classList.remove('mueve'),1500)};el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin);
  el.addEventListener('wheel',e=>{e.preventDefault();C.movio=true;C.tfov=lim(C.tfov*Math.exp(e.deltaY*.0014),16,84)},{passive:false});
  C.tecla=e=>{const k={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,9],ArrowDown:[0,-9]}[e.key];if(e.target.matches&&e.target.matches('input'))return;if(k){e.preventDefault();C.movio=true;C.taz+=k[0];C.talt=lim(C.talt+k[1],-3,90)}else if(e.key==='+'||e.key==='-')C.tfov=lim(C.tfov*(e.key==='+'?.85:1.18),16,84)};addEventListener('keydown',C.tecla)}
function clic(e){const b=e.target.closest('button');if(!b||!C)return;toque();const d=b.dataset;if(d.salirc!==undefined)C.capa.cerrar();else if(d.lineas!==undefined){C.tla=C.tla?0:1;b.setAttribute('aria-pressed',String(!!C.tla))}else if(d.pasar!==undefined){C.pasa=!C.pasa;if(C.pasa&&C.tt>=C.N.hasta-6e4){C.tt=C.N.desde;C.t=C.N.desde}pasando()}else if(d.mover!==undefined)sensor(b)}
function pasando(){const b=$('[data-pasar]',C.el);b.innerHTML=ico(C.pasa?'pausa':'play',18);b.setAttribute('aria-label',C.pasa?'Pausa':'Ver pasar la noche')}
/* mover el celular mueve la vista: la altura es la real y el rumbo sigue desde donde estaba */
async function sensor(b){const fuera=()=>{removeEventListener('deviceorientation',C.orienta);C.sensor=null;b.setAttribute('aria-pressed','false')};if(C.sensor){fuera();return}
  try{const D=DeviceOrientationEvent;if(D.requestPermission&&await D.requestPermission()!=='granted'){aviso('Para usarlo, permití el movimiento en los ajustes de Safari.',{ms:5200});return}}catch(e){return}if(!C)return;
  C.sensor={a:null};C.movio=true;b.setAttribute('aria-pressed','true');let vio=false;C.orienta=e=>{if(!C||e.beta==null)return;vio=true;const a=(e.alpha||0)*R,x=e.beta*R,y=e.gamma*R,ca=Math.cos(a),sa=Math.sin(a),cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),f=[-(ca*sy+sa*sx*cy),-(sa*sy-ca*sx*cy),-cx*cy],az=Math.atan2(f[0],f[1])/R,al=Math.asin(lim(f[2],-1,1))/R;
    if(C.sensor.a===null)C.sensor.a=C.taz-az;C.taz=az+C.sensor.a;C.talt=lim(al,-3,89)};addEventListener('deviceorientation',C.orienta);setTimeout(()=>{if(C&&C.sensor&&!vio){fuera();aviso('Este dispositivo no avisa cuando se mueve.')}},1500)}

/* ---------- salida ---------- */
function salir(){if(!C||C.sale)return;C.sale=true;C.pasa=false;C.k=C.k??0;clearTimeout(C.tm);removeEventListener('keydown',C.tecla);removeEventListener('resize',medir);if(C.orienta)removeEventListener('deviceorientation',C.orienta);document.body.classList.remove('mirando');if(C.brusco||C.sinMapa&&!M.map)fin()}
function fin(){const c=C;if(!c)return;cancelAnimationFrame(c.raf);mapaComoAntes();C=null;V.alta=false;mostrarPines(true);c.cv.style.opacity=0;setTimeout(()=>{c.gl.soltar();c.cv.remove()},300);if(V.k==='lugar'&&V.id===c.l.id)ir({...V},{atras:true});else if(c.brusco)ir({...V},{atras:true})}
