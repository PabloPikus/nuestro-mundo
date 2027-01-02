/* Reproducir la historia: la cámara vuela de un lugar al siguiente, en orden, y en cada uno muestra la foto y lo que pasó. */
import {$,$$,esc,ico,nodo,ANCHO,fechaLarga,mayus,num,km,plural,aviso,toque,falta} from './base.js';
import {S,foto} from './datos.js';
import {M,Ojo,distancia,encender,paisaje,nombrePais,pantalla,merc} from './mapa.js';
import {plan,camAhora,frenar,Arcos,cabeza,lim,suave} from './vuelo.js';
import {elegirPin,onda} from './pines.js';
import {cat,disco} from './categorias.js';
import {V,ir,visibles,proximo,arcoHolo,camMundo,encuadre,zoomDe,esPaisaje,refrescar,soltarCamara,precargar,precargarRuta,trazar} from './nav.js';
import {dia,zona,marco,cargar,resumen} from './vistas.js';
let P=null;export const jugando=()=>!!P;
const LUZ=[1,.66,.62];
export function reproducir(){if(P)return;const L=visibles().filter(l=>V.k!=='pais'||l.cc===V.cc);if(!L.length){aviso('Primero agreguen un lugar.');return}if(!M.map){aviso('Este navegador no puede mostrar el mapa. La historia está en «Historia».',{ms:5000});return}
  toque();soltarCamara();const sub=V.filtro?cat(V.filtro).n:V.k==='pais'?nombrePais(V.cc):'';V.jugando=true;document.body.classList.add('jugando');
  const el=nodo(`<div class="play" role="dialog" aria-label="Nuestra historia"><div class="barras">${L.map(()=>'<i><u></u></i>').join('')}</div><div class="mandos"><button type="button" class="red" data-pausa aria-label="Pausa">${ico('pausa',20)}</button><button type="button" class="red" data-fin aria-label="Cerrar">${ico('cerrar',20)}</button></div><div class="lamina"></div><div class="ley" aria-live="polite"></div><div class="tramo"></div><div class="guia"><i class="punta"></i>${ico('avion',30)}</div><div class="tit0"></div><div class="final" hidden></div></div>`);
  document.body.append(el);P={el,L,sub,on:true,pausa:false,salto:0,i:-1,arcos:[]};history.pushState({...(history.state||{}),play:1},'');
  el.addEventListener('click',clic);tocar(el);addEventListener('keydown',tecla,true);despierta();M.arcos.l=[];M.arcos.alDibujar0=null;requestAnimationFrame(()=>el.classList.add('on'));pelicula(P).catch(e=>{console.error(e);cerrarPlay()})}
export function cerrarPlay(){if(!P)return;if(history.state&&history.state.play)history.back();else terminar()}
export function terminar(){if(!P)return;const p=P;P=null;p.on=false;M.alCuadro=null;frenar();removeEventListener('keydown',tecla,true);try{p.wl&&p.wl.release()}catch(e){}p.el.classList.remove('on');setTimeout(()=>p.el.remove(),450);V.jugando=false;document.body.classList.remove('jugando');encender(null);refrescar();V.id=null;ir({k:'mundo'},{atras:true})}
const despierta=async()=>{try{if(navigator.wakeLock&&P)P.wl=await navigator.wakeLock.request('screen')}catch(e){}};document.addEventListener('visibilitychange',()=>{if(!P)return;if(document.hidden)pausa(true);else despierta()});
function pausa(v){if(!P||P.termino)return;P.pausa=v??!P.pausa;P.el.classList.toggle('pausa',P.pausa);const b=$('[data-pausa]',P.el);b.innerHTML=ico(P.pausa?'play':'pausa',20);b.setAttribute('aria-label',P.pausa?'Seguir':'Pausa')}
const salta=n=>{if(!P||P.termino)return;if(P.pausa)pausa(false);P.salto=n};
function clic(e){const b=e.target.closest('button');if(b){if(b.dataset.pausa!==undefined)pausa();else if(b.dataset.fin!==undefined)cerrarPlay();else if(b.dataset.otra!==undefined){const p=P;p.termino=false;$('.final',p.el).hidden=true;p.el.classList.remove('fin');pelicula(p)}return}}
function tocar(el){let t=0,x=0,y=0,h=0,tuvo=false;el.addEventListener('pointerdown',e=>{if(e.target.closest('button,.final'))return;t=e.timeStamp;x=e.clientX;y=e.clientY;tuvo=false;clearTimeout(h);h=setTimeout(()=>{if(P&&!P.pausa){tuvo=true;pausa(true)}},260)});
  const f=e=>{clearTimeout(h);if(!t)return;const d=e.timeStamp-t,dy=e.clientY-y,dx=e.clientX-x;t=0;if(tuvo){pausa(false);return}if(e.type==='pointercancel')return;if(dy>90&&Math.abs(dx)<90){cerrarPlay();return}if(Math.abs(dx)>50){salta(dx<0?1:-1);return}if(d<260&&Math.hypot(dx,dy)<14)salta(e.clientX<innerWidth*.32?-1:1)};el.addEventListener('pointerup',f);el.addEventListener('pointercancel',f)}
function tecla(e){if(!P)return;const k=e.key;if(k==='Escape'){e.preventDefault();e.stopImmediatePropagation();cerrarPlay()}else if(k===' '){e.preventDefault();pausa()}else if(k==='ArrowRight')salta(1);else if(k==='ArrowLeft')salta(-1)}

/* corre una animación que se puede pausar y saltear. Devuelve fin, salto o corte */
const correr=(p,ms,f)=>new Promise(ok=>{let t=0,u=0;const g=n=>{if(!p.on)return ok('corte');if(p.salto)return ok('salto');if(u&&!p.pausa)t+=Math.min(64,n-u);u=n;const k=lim(t/ms,0,1);f(k,t);if(k>=1)ok('fin');else requestAnimationFrame(g)};requestAnimationFrame(g)});
const barra=(p,i,k)=>{$$('.barras u',p.el).forEach((u,j)=>{u.style.transform=`scaleX(${j<i?1:j===i?k:0})`})};
const pad=()=>{const H=innerHeight;return ANCHO.matches?{top:Math.round(H*.22),bottom:20,left:0,right:0}:{top:Math.round(H*.44),bottom:Math.round(H*.27),left:0,right:0}};
const destino=l=>{let h=0;for(const c of l.id)h=(h*31+c.charCodeAt(0))%997;const z=zoomDe(l);return {lng:l.lng,lat:l.lat,zoom:M.vivo?z-.35:Math.min(z,8),pitch:M.vivo?z>13?62:50:32,bearing:(h%90)-45,pad:pad()}};

const VUELO=d=>({vel:d>4e5?1.95:1.75,min:2300,max:7600,cabeceo:4});

async function pelicula(p){
  const t0=$('.tit0',p.el),a=p.L[0],b=p.L[p.L.length-1],el=p.el;let i=0,prev=null;p.i=-1;p.arcos=[];M.arcos.l=[];elegirPin(null);encender(null);barra(p,0,0);$('.ley',el).innerHTML='';$('.lamina',el).innerHTML='';
  /* apertura: el planeta entero y el título */
  t0.innerHTML=`<h2>${esc(S.muestra?'Nuestro Mundo':S.meta.titulo||'Nuestro Mundo')}</h2><p>${esc(p.sub?p.sub:p.L.length>1?`${plural(p.L.length,'lugar','lugares')}, desde el ${fechaLarga(a.fecha).replace(/^\S+ /,'')}`:mayus(fechaLarga(a.fecha)))}</p>`;
  const c=camMundo();c.pad={top:0,bottom:0,left:0,right:0};c.lng-=26;const P0=plan(camAhora(),c,{min:1100,max:2600,rumbo:false});precargar(a);precargarRuta(plan({...c,lng:c.lng+18},destino(a),VUELO(0)),esPaisaje(a));if((a.fotos||[])[0])foto(a.fotos[0].id);
  el.classList.add('abre');let r=await correr(p,P0.ms,k=>M.map.jumpTo(P0.en(k).cam));if(r==='corte')return;
  if(r==='fin')r=await correr(p,2100,k=>M.map.jumpTo({center:[c.lng+26*suave(k)*.7,c.lat]}));if(r==='corte')return;p.salto=0;el.classList.remove('abre');
  while(p.on&&i<p.L.length){p.i=i;const l=p.L[i];r=await vuelo(p,l,prev,i);if(r==='corte')return;if(r!=='salto')r=await estadia(p,l,i);if(r==='corte')return;
    if(r==='salto'){const s=p.salto;p.salto=0;guardarArcos(p);if(s<0){i=Math.max(0,i-1);prev=i?p.L[i-1]:null;p.arcos=p.arcos.slice(0,Math.max(0,i-1));M.arcos.l=[...p.arcos];continue}}
    prev=l;i++}
  if(p.on)await cierre(p)}
const guardarArcos=p=>{for(const A of M.arcos.l)Object.assign(A,{hasta:1,cola:0,ancho:1.3,halo:9,alfa:.5})};

/* ---------- el vuelo ---------- */
async function vuelo(p,l,prev,i){const el=p.el,d=prev?distancia(prev,l):0,sig=p.L[i+1];$('.ley',el).classList.remove('on');$('.lamina',el).classList.remove('on');elegirPin(null);precargar(l);if(sig)precargar(sig);for(const f of (l.fotos||[]))foto(f.id);if(sig&&(sig.fotos||[])[0])foto(sig.fotos[0].id);
  const R=plan(camAhora(),destino(l),VUELO(d));let A=null;
  if(prev&&d>120){A=Arcos.crear(prev,l,{ancho:2.3,halo:17,alfa:1,color:LUZ,cola:1.15,resto:.5,hasta:.0001});p.arcos.push(A);M.arcos.l=[...p.arcos]}
  const g=$('.guia',el),lejos=d>9e4,tr=$('.tramo',el);g.classList.toggle('lejos',lejos);if(d>900){tr.innerHTML=`${ico(lejos?'avion':'ruta',18)}<span><b>${esc(km(d))}</b> hasta ${esc(d>4e4&&!(l.z&&l.z<13.5)?l.ciudad||l.nombre:l.nombre)}</span>`;tr.classList.add('on')}
  setTimeout(()=>{if(P===p&&p.i===i)encender(l,cat(l.cat).c)},Math.min(900,R.ms*.3));
  let kk=0,hecho=false;if(A)M.alCuadro=()=>guiar(g,A,A.hasta,kk); // se ubica con el cuadro ya dibujado: no se separa de la punta
  const r=await correr(p,R.ms,k=>{const q=R.en(k);kk=k;if(!hecho&&k>.42){hecho=true;paisaje(esPaisaje(l))}if(A)A.hasta=cabeza(q.u);M.map.jumpTo(q.cam);if(k>.72)tr.classList.remove('on');barra(p,i,k*.34)});
  M.alCuadro=null;g.classList.remove('on');tr.classList.remove('on');if(A)Object.assign(A,{hasta:1,cola:0,ancho:1.5,halo:10,alfa:.55});return r}
/* el avión (o la luz, si es cerca) va en la punta del arco, apuntando hacia donde vuela */
function guiar(g,A,t,k){const q=M.arcos.en(A,t),w=M.arcos.en(A,Math.max(0,t-.012)),a=pantalla({v:q.v,m:q.m},q.a),b=a&&pantalla({v:w.v,m:w.m},w.a);if(!a||!b)return;const on=a.on>.2&&k>.05&&k<.9&&t>.02;g.classList.toggle('on',on);const an=Math.atan2(a.y-b.y,a.x-b.x)*180/Math.PI;g.style.transform=`translate3d(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px,0) rotate(${(an+45).toFixed(1)}deg)`}

/* ---------- en el lugar ---------- */
async function estadia(p,l,i){const el=p.el,c=cat(l.cat),n=Math.max(1,(l.fotos||[]).length),D=dia(l),ley=$('.ley',el),la=$('.lamina',el),f0=(l.fotos||[])[0],ap=f0&&f0.w?lim(f0.w/f0.h,.72,1.5):1.25;
  paisaje(esPaisaje(l));elegirPin(l.id);onda(l,c.c);la.style.setProperty('--ap',ap);la.style.setProperty('--c',c.c);la.innerHTML=Array.from({length:n},(_,k)=>`<div class="${k?'':'on'}">${marco(l,k)}</div>`).join('');cargar(la);
  ley.innerHTML=`<div class="dd">${disco(l.cat,40)}${D?`<b>Día ${num(D)}</b>`:''}</div><h2>${esc(l.nombre)}</h2><p>${esc(mayus(fechaLarga(l.fecha)))}${zona(l)?`<br>${esc(zona(l))}`:''}</p>${l.nota?`<blockquote>${esc(l.nota)}</blockquote>`:''}`;
  requestAnimationFrame(()=>{la.classList.add('on');ley.classList.add('on')});
  const sig=p.L[i+1];if(sig)precargarRuta(plan(destino(l),destino(sig),VUELO(distancia(l,sig))),esPaisaje(sig)); // mientras se mira este, se baja el camino al próximo
  const ms=4300+Math.min(6000,(l.nota||'').length*48)+(n-1)*2700,b0=M.map.getBearing(),z0=M.map.getZoom(),ca=$$('div',la).filter(x=>x.parentNode===la);let v=0,ult=0;
  return correr(p,ms,(k,t)=>{const dt=(t-ult)/1000;ult=t;v+=(3.4-v)*Math.min(1,dt*1.2);M.map.jumpTo({bearing:M.map.getBearing()+v*dt,zoom:z0+.32*suave(k)});barra(p,i,.34+.66*k);const j=Math.min(n-1,Math.floor(k*n));ca.forEach((x,q)=>x.classList.toggle('on',q===j))})}

/* ---------- cierre ---------- */
async function cierre(p){const el=p.el,L=p.L;barra(p,L.length,1);$('.ley',el).classList.remove('on');$('.lamina',el).classList.remove('on');encender(null);elegirPin(null);guardarArcos(p);
  /* al final aparece lo que viene, con su línea de puntos */
  const pr=p.sub?null:proximo(),fa=pr&&falta(pr.fecha),sigue=pr&&fa.n>=0,h=sigue&&arcoHolo(L[L.length-1],pr),L2=sigue?[...L,pr]:L;if(h)M.arcos.l=[...M.arcos.l,h];
  const ps={top:70,bottom:Math.round(innerHeight*(ANCHO.matches?.36:.44)),left:40,right:40};let c=encuadre(L2,ps,11.5);if(L2.length<2||c.zoom<3.2){c=camMundo()}c.pad=ps;c.pitch=c.zoom>8?40:0;c.bearing=0;
  const R=plan(camAhora(),c,{min:2200,max:5200,rumbo:false});const f=$('.final',el);f.innerHTML=`<h2>Y esto recién empieza</h2><p>${esc(mayus(resumen(L)))}.</p>${sigue?`<p class="sigue">${ico('viene',20)}<span>${fa.n>1?`<b>${esc(fa.t)}</b> para ${esc(pr.nombre)}`:`<b>${esc(fa.t)}:</b> ${esc(pr.nombre)}`}</span></p>`:''}<div class="bs"><button class="b" type="button" data-otra>${ico('otra',18)}Ver de nuevo</button><button class="b p" type="button" data-fin>Volver al mundo</button></div>`;
  const r=await correr(p,R.ms,k=>M.map.jumpTo(R.en(k).cam));if(r==='corte')return;p.salto=0;p.termino=true;f.hidden=false;requestAnimationFrame(()=>el.classList.add('fin'));
  let t0=0;const b0=M.map.getBearing(),g=n=>{if(!p.on||!p.termino)return;if(!t0)t0=n;const t=(n-t0)/1000;if(c.zoom>4)M.map.jumpTo({bearing:b0+t*1.1});else M.map.jumpTo({center:[c.lng+t*1.1,c.lat]});if(t<60)requestAnimationFrame(g)};requestAnimationFrame(g)}
