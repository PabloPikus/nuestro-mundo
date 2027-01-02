/* Lo que se ve alrededor del mapa: encabezado, íconos de categorías, países, tarjetas, detalle del lugar e historia. */
import {$,$$,esc,ico,nodo,ANCHO,fechaLarga,fechaCorta,fechaMedia,mesAnio,diasEntre,hoy,plural,mayus,toque,num,km,falta} from './base.js';
import {S,foto} from './datos.js';
import {cat,disco,tapa,todas} from './categorias.js';
import {nombrePais,distancia} from './mapa.js';
import {V,ir,volver,lista,visibles,lugar,paises,inicio,refrescar,planes,proximo} from './nav.js';
import {Hoja} from './hoja.js';
import {capa} from './modal.js';
export const dia=l=>{const a=inicio();if(!a||!l.fecha)return 0;const n=diasEntre(a,l.fecha)+1;return n>0?n:0};
export const zona=l=>[l.barrio,l.ciudad,l.cc&&l.cc!=='AR'?nombrePais(l.cc):''].filter((x,i,a)=>x&&a.indexOf(x)===i).join(', ');
export const quien=p=>(p==='a'?S.meta.a.n:p==='b'?S.meta.b.n:'')||'';

/* ---------- fotos: primero la miniatura, después la foto entera cuando entra en pantalla ---------- */
const mira=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){mira.unobserve(e.target);poner(e.target)}},{rootMargin:'300px'});
async function poner(el){const u=await foto(el.dataset.foto);if(!u){el.classList.add('sin');return}const i=new Image();i.alt=el.dataset.alt||'';i.decoding='async';i.draggable=false;i.src=u;try{await i.decode()}catch(e){}el.append(i);requestAnimationFrame(()=>el.classList.add('ya'))}
export const cargar=r=>$$('[data-foto]:not(.visto)',r).forEach(e=>{e.classList.add('visto');mira.observe(e)});
export const marco=(l,i=0,k='')=>{const f=(l.fotos||[])[i];return f?`<span class="ft ${k}" data-foto="${esc(f.id)}" data-alt="Foto en ${esc(l.nombre)}"${f.th?` style="background-image:url('${esc(f.th)}')"`:''}></span>`:`<span class="ft ${k}">${tapa(l.cat,l.id)}</span>`};
const mini=l=>{const f=(l.fotos||[])[0];return f&&f.th?`<img src="${esc(f.th)}" alt="">`:disco(l.cat,46)};

/* ---------- encabezado ---------- */
const sub=()=>{const n=lista().length,p=new Set(lista().map(l=>l.cc)).size;if(S.muestra)return 'Historia de ejemplo';if(!n)return 'Acá empieza la historia';const d=S.meta.desde?diasEntre(S.meta.desde,hoy())+1:0;return `${plural(n,'lugar','lugares')} en ${plural(p,'país','países')}${d>0?`. Día ${num(d)} juntos`:''}`};
function cabeza(){const h=$('#cabeza'),a=S.meta.a.n,b=S.meta.b.n,letra=s=>esc((s||'?').trim()[0].toUpperCase());
  const izq=V.k==='mundo'?`<div class="tit"><h1>${esc(S.meta.titulo||'Nuestro Mundo')}</h1><p>${esc(sub())}</p></div>`:`<button class="red" type="button" data-volver aria-label="Volver">${ico('atras',22)}</button>${V.k==='pais'?`<div class="tit"><h1>${esc(nombrePais(V.cc))}</h1><p>${(n=>n?esc(plural(n,'lugar','lugares')):'Todavía no fueron')(visibles().filter(l=>l.cc===V.cc).length)}</p></div>`:''}`;
  h.innerHTML=`${izq}<button class="duo" type="button" data-nosotros aria-label="Nosotros: nombres, invitación y ajustes"><i style="--c:#ff8a8f">${a?letra(a):ico('corazon',15)}</i><i style="--c:#9fd0ff" class="${b?'':'falta'}">${b?letra(b):ico('mas',13)}</i>${S.nube==='clave'||S.nube==='error'?'<u></u>':''}</button>`}

/* ---------- íconos de categorías ---------- */
export function riel(){const r=$('#riel'),n={};for(const l of lista())n[l.cat]=(n[l.cat]||0)+1;const c=todas().filter(x=>n[x.id]);r.hidden=c.length<2||V.k==='lugar';if(r.hidden){return}
  r.innerHTML=c.map(x=>`<button type="button" data-cat="${esc(x.id)}" style="--c:${x.c}" aria-pressed="${V.filtro===x.id}" aria-label="${esc(x.n)}: ${n[x.id]}">${ico(x.i,22)}<span>${esc(x.n)}<b>${n[x.id]}</b></span></button>`).join('')}
export function filtrar(c){toque();V.filtro=V.filtro===c?null:c;if(V.k==='pais'&&!visibles().some(l=>l.cc===V.cc))ir({k:'mundo'});else pintarTodo();refrescar()}

/* ---------- pie: países o lugares ---------- */
const tarjeta=l=>l.plan?`<button class="tj" type="button" data-lugar="${esc(l.id)}"><span class="im">${holo(l,26)}</span><span class="tx"><b>${esc(l.nombre)}</b><small>${esc(l.fecha?falta(l.fecha).t:'Algún día')}</small></span></button>`:`<button class="tj" type="button" data-lugar="${esc(l.id)}"><span class="im">${mini(l)}</span><span class="tx"><b>${esc(l.nombre)}</b><small>${esc([fechaCorta(l.fecha),l.barrio||l.ciudad].filter(Boolean).join(', '))}</small></span>${(l.fotos||[]).length?disco(l.cat,26):''}</button>`;
/* lo próximo, arriba de los países: con fecha, cuánto falta; sin fecha, la lista */
const holo=(l,t=24)=>`<span class="hd">${ico(cat(l.cat).i,t)}</span>`;
function prox(){const p=proximo(),l=planes();if(p)return `<button class="prox" type="button" data-lugar="${esc(p.id)}">${holo(p)}<span class="tx"><small>${esc(falta(p.fecha).t)}</small><b>${esc(p.nombre)}</b></span>${ico('sigue',18)}</button>`;return ''}
const chipViene=()=>proximo()?'':`<button class="chip viene" type="button" data-viene>${ico('viene',18)}Lo que viene${planes().length?`<b>${planes().length}</b>`:''}</button>`;
function pie(){const p=$('#pie');let h='';
  if(!lista().length&&!planes().length)h=`<div class="vacio"><h2>El primer lugar está por encenderse</h2><p>Agreguen un lugar al que hayan ido juntos y aparece iluminado en el mapa.</p><div class="bs"><button class="b p" type="button" data-agregar>${ico('mas',18)}Agregar el primero</button><button class="b" type="button" data-ejemplo>Ver un ejemplo</button></div>${S.con?'':'<button class="lk" type="button" data-tengo>Ya la tenemos en otro lado</button>'}</div>`;
  else if(V.k==='mundo'){const c=paises();h=`${prox()}<div class="chips">${chipViene()}${c.map(x=>`<button class="chip" type="button" data-pais="${esc(x.cc)}">${esc(x.nombre)}<b>${x.n}</b></button>`).join('')}</div>${ANCHO.matches&&lista().length?`<h2 class="sec">Los últimos</h2><div class="tjs">${[...visibles()].reverse().slice(0,12).map(tarjeta).join('')}</div>`:''}`}
  else if(V.k==='pais'){const l=[...visibles(),...planes()].filter(x=>x.cc===V.cc);h=l.length?`<div class="tjs">${l.map(tarjeta).join('')}</div>`:`<div class="vacio chico"><p>Todavía no fueron a ${esc(nombrePais(V.cc))}.</p><button class="b p" type="button" data-agregar>${ico('mas',18)}Agregar un lugar acá</button></div>`}
  p.innerHTML=h;p.dataset.v=lista().length||planes().length?V.k:'vacio'}

/* ---------- detalle del lugar ---------- */
let hoja=null;
export const hojaDetalle=()=>hoja;
function detalle(l){const d=$('#detalle .cuerpo');d.parentNode.classList.toggle('dplan',!!l.plan);if(l.plan)return detallePlan(l,d);const n=(l.fotos||[]).length,t=lista(),i=t.indexOf(l),a=t[i-1],s=t[i+1],c=cat(l.cat),q=quien(l.por),D=dia(l),vec=(x,r)=>x?`<button type="button" class="vec ${r?'der':''}" data-lugar="${esc(x.id)}"><span class="im">${mini(x)}</span><span><small>${r?'Después':'Antes'}</small><b>${esc(x.nombre)}</b></span></button>`:'<span></span>';
  d.innerHTML=`<div class="galeria" style="--c:${c.c}"><div class="tira" data-nodrag>${n?l.fotos.map((_,k)=>`<button type="button" data-ver="${k}" aria-label="Ver la foto ${k+1} de ${n}">${marco(l,k)}</button>`).join(''):`<div>${marco(l)}</div>`}</div>${n>1?`<div class="puntos">${l.fotos.map((_,k)=>`<i class="${k?'':'on'}"></i>`).join('')}</div>`:''}<span class="sello">${disco(l.cat,46)}</span>${S.muestra||n>=12?'':`<button type="button" class="sumaf${n?' mas':''}" data-sumaf="${esc(l.id)}" aria-label="Agregar una foto">${ico('camara',20)}${n?'':'<span>Agregar una foto</span>'}</button>`}</div>
  <div class="info"><h2>${esc(l.nombre)}</h2><p class="cu">${D?`<b>Día ${num(D)}</b>`:''}<span>${esc(mayus(fechaLarga(l.fecha)))}${l.hora?`, ${esc(l.hora)} h`:''}</span></p>
  <button type="button" class="noche" data-cielo="${esc(l.id)}"><canvas aria-hidden="true"></canvas><span><b>El cielo de esa noche</b><small></small></span><i></i></button>
  ${l.nota?`<blockquote>${esc(l.nota).replace(/\n/g,'<br>')}</blockquote>`:''}
  <ul class="fichas"><li>${ico(c.i,20)}<span>${esc(c.u||c.n)}</span></li><li>${ico('pin',20)}<span>${esc([l.dir,zona(l)].filter(Boolean).join(', ')||`${l.lat.toFixed(4)}, ${l.lng.toFixed(4)}`)}</span></li>${q?`<li>${ico('corazon',20)}<span>Lo agregó ${esc(q)}</span></li>`:''}</ul>
  ${S.muestra?'':`<div class="bs"><button class="b" type="button" data-editar="${esc(l.id)}">${ico('editar',18)}Editar</button><a class="b" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}">${ico('llegar',18)}Cómo llegar</a></div>`}
  <div class="vecinos">${vec(a)}${vec(s,1)}</div></div>`;d.scrollTop=0;cargar(d);
  const no=$('.noche',d);import('./cielo.js').then(m=>m.tarjeta(no,l)).catch(()=>{no.hidden=true}); // se carga aparte: al abrir la app no hace falta
  const ti=$('.tira',d),pu=$$('.puntos i',d);if(pu.length)ti.addEventListener('scroll',()=>{const k=Math.round(ti.scrollLeft/ti.clientWidth);pu.forEach((x,j)=>x.classList.toggle('on',j===k))},{passive:true})}

/* un lugar al que todavía no fueron: el holograma, la cuenta regresiva y el botón que lo convierte en recuerdo */
function detallePlan(l,d){const c=cat(l.cat),q=quien(l.por),f=falta(l.fecha),ya=!f||f.n<=0,n=f&&f.n>1;
  d.innerHTML=`<div class="proy"><div class="piso"></div><div class="figura"><i class="luzh"></i><i class="aro"></i><i class="aro"></i><span class="plato">${ico(c.i,74)}</span></div><div class="cuenta0">${n?`<small>Faltan</small><b>${num(f.n)}</b><small>días</small>`:`<b class="pal">${esc(f?f.t:'Algún día')}</b>`}</div></div>
  <div class="info"><h2>${esc(l.nombre)}</h2><p class="cu"><span>${l.fecha?`${esc(mayus(fechaLarga(l.fecha)))}${l.hora?`, ${esc(l.hora)} h`:''}`:'Todavía sin fecha'}</span></p>
  ${l.nota?`<blockquote>${esc(l.nota).replace(/\n/g,'<br>')}</blockquote>`:''}
  ${S.muestra?'':`<div class="bs ppal">${ya?`<button class="b h" type="button" data-fuimos="${esc(l.id)}">${ico('corazon',18)}Ya fuimos, encenderlo</button>`:''}<button class="b" type="button" data-editar="${esc(l.id)}">${ico(l.fecha?'editar':'fecha',18)}${l.fecha?'Editar':'Poner fecha'}</button><a class="b" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}">${ico('llegar',18)}Cómo llegar</a></div>`}
  ${l.fecha?`<button type="button" class="noche" data-cielo="${esc(l.id)}"><canvas aria-hidden="true"></canvas><span><b>${f.n>=0?'Así va a estar el cielo':'El cielo de esa noche'}</b><small></small></span><i></i></button>`:''}
  <ul class="fichas"><li>${ico(c.i,20)}<span>${esc(c.u||c.n)}</span></li><li>${ico('pin',20)}<span>${esc([l.dir,zona(l)].filter(Boolean).join(', ')||`${l.lat.toFixed(4)}, ${l.lng.toFixed(4)}`)}</span></li>${q?`<li>${ico('corazon',20)}<span>Lo propuso ${esc(q)}</span></li>`:''}</ul>
  ${S.muestra||ya?'':`<button class="lk" type="button" data-fuimos="${esc(l.id)}">¿Ya fueron? Encenderlo ahora</button>`}</div>`;d.scrollTop=0;
  const no=$('.noche',d);if(no)import('./cielo.js').then(m=>m.tarjeta(no,l)).catch(()=>{no.hidden=true})}

/* ---------- visor a pantalla completa ---------- */
export function visor(l,i){const n=l.fotos.length,v=nodo(`<div class="visor" role="dialog" aria-modal="true" aria-label="Fotos de ${esc(l.nombre)}"><div class="tira">${l.fotos.map((_,k)=>`<div>${marco(l,k,'entera')}</div>`).join('')}</div><button class="red" type="button" aria-label="Cerrar">${ico('cerrar',22)}</button>${n>1?`<p class="cta"></p>`:''}</div>`),te=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')t.scrollBy({left:t.clientWidth*(e.key==='ArrowRight'?1:-1),behavior:'smooth'})};
  const o=capa(v,()=>removeEventListener('keydown',te)),t=$('.tira',v),c=$('.cta',v),cuenta=()=>{if(c)c.textContent=`${Math.round(t.scrollLeft/t.clientWidth)+1} de ${n}`};cargar(v);t.scrollLeft=t.clientWidth*i;cuenta();t.addEventListener('scroll',cuenta,{passive:true});addEventListener('keydown',te);$('.red',v).onclick=()=>o.cerrar();ampliar(v,t,()=>o.cerrar())}
/* pellizcar o tocar dos veces agranda la foto; arrastrarla hacia abajo cierra */
function ampliar(v,t,cerrar){let z=1,x=0,y=0,el=null,g=null,tap=0;const pinta=k=>{if(!el)return;el.style.transition=k?'transform .28s cubic-bezier(.2,.8,.2,1)':'none';el.style.transform=z===1&&!x&&!y?'':`translate(${x}px,${y}px) scale(${z})`;t.style.overflowX=z>1?'hidden':''};
  const limite=()=>{if(z<1.02){z=1;x=y=0;return}const W=t.clientWidth*(z-1)/2,H=t.clientHeight*(z-1)/2;x=Math.max(-W,Math.min(W,x));y=Math.max(-H,Math.min(H,y))},actual=()=>t.children[Math.round(t.scrollLeft/t.clientWidth)];
  const medio=e=>{const a=e.touches[0],b=e.touches[1];return b?{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}:{x:a.clientX,y:a.clientY,d:0}};
  const hasta=(nz,p)=>{const cx=t.clientWidth/2,cy=t.clientHeight/2,k=nz/z;x=(p.x-cx)*(1-k)+x*k;y=(p.y-cy)*(1-k)+y*k;z=nz};
  t.addEventListener('touchstart',e=>{const a=actual();if(a!==el){z=1;x=y=0;el=a}const m=medio(e);g={...m,x0:x,y0:y,z0:z,n:e.touches.length,modo:e.touches.length>1?'pinza':z>1?'mover':''};if(g.modo&&e.cancelable)e.preventDefault()},{passive:false});
  t.addEventListener('touchmove',e=>{if(!g)return;const m=medio(e);if(g.n>1||Math.hypot(m.x-g.x,m.y-g.y)>8)g.movio=true;if(g.modo==='pinza'){if(e.touches.length<2)return;e.preventDefault();x=g.x0;y=g.y0;z=g.z0;hasta(Math.max(.8,Math.min(5,g.z0*m.d/g.d)),g);x+=m.x-g.x;y+=m.y-g.y;pinta()}
    else if(g.modo==='mover'){e.preventDefault();x=g.x0+m.x-g.x;y=g.y0+m.y-g.y;pinta()}
    else{const dx=m.x-g.x,dy=m.y-g.y;if(g.modo===''&&Math.hypot(dx,dy)>8)g.modo=dy>Math.abs(dx)*1.2?'bajar':'lado';if(g.modo==='bajar'){e.preventDefault();y=Math.max(0,dy);v.style.setProperty('--f',Math.max(.25,1-y/480));pinta()}}},{passive:false});
  const fin=e=>{if(!g)return;const q=g;g=null;if(!q.movio&&q.n===1){if(e.timeStamp-tap<320){tap=0;if(z>1){z=1;x=y=0}else hasta(2.5,q);limite();pinta(true)}else tap=e.timeStamp;return}if(q.modo==='bajar'){if(y>110){cerrar();return}y=0;v.style.removeProperty('--f');pinta(true);return}if(q.modo==='pinza'||q.modo==='mover'){limite();pinta(true)}};t.addEventListener('touchend',fin);t.addEventListener('touchcancel',fin);
  t.addEventListener('dblclick',e=>{if(matchMedia('(pointer:coarse)').matches)return;el=actual();if(z>1){z=1;x=y=0}else hasta(2.5,{x:e.clientX,y:e.clientY});limite();pinta(true)})}

/* ---------- historia ---------- */
export const pesta=v=>`<div class="seg" role="group" aria-label="Qué ver"><button type="button" data-tab="0" aria-pressed="${!v}">Lo que vivimos</button><button type="button" data-tab="1" aria-pressed="${!!v}">Lo que viene</button></div>`;
/* la lista de lo que viene: primero lo que tiene fecha */
export function loQueViene(){const l=planes(),con=l.filter(p=>p.fecha),sin=l.filter(p=>!p.fecha),fila=p=>{const f=falta(p.fecha),n=f&&f.n>1;return `<button type="button" class="pv" data-lugar="${esc(p.id)}">${n?`<span class="nd"><b>${num(f.n)}</b><small>días</small></span>`:holo(p,26)}<span class="tx">${f&&!n?`<small class="ahora">${esc(f.t)}</small>`:''}<b>${esc(p.nombre)}</b><small>${esc([p.fecha?mayus(fechaMedia(p.fecha)):'',zona(p)].filter(Boolean).join(', '))}</small>${p.nota?`<em>${esc(p.nota)}</em>`:''}</span></button>`};
  return `<div class="hist viene">${l.length?`${con.length?`<div class="pvs">${con.map(fila).join('')}</div>`:''}${sin.length?`<h3>Algún día</h3><div class="pvs">${sin.map(fila).join('')}</div>`:''}`:`<div class="nadav"><span class="hd g">${ico('viene',40)}</span><h2>¿A dónde quieren ir?</h2><p>Lo que sumen acá aparece en el globo como un holograma. El día que vayan, se enciende y pasa a ser un recuerdo.</p></div>`}<footer>${S.muestra?'':`<button class="b h" type="button" data-agregarp>${ico('mas',18)}Sumar un lugar para ir</button>`}</footer></div>`}
export function historia(){const l=visibles(),t=lista(),n={};for(const x of t)n[x.cat]=(n[x.cat]||0)+1;const cs=todas().filter(x=>n[x.id]);let m='',h='';
  for(const x of l){const k=mesAnio(x.fecha);if(k!==m){m=k;h+=`<h3>${esc(k)}</h3>`}const D=dia(x);
    h+=`<article><span class="nodo">${disco(x.cat,38)}</span><button type="button" class="hito" data-lugar="${esc(x.id)}">${marco(x)}<span class="tx"><b>${esc(x.nombre)}</b><small>${D?`Día ${num(D)}. `:''}${esc(mayus(fechaMedia(x.fecha)))}${zona(x)?`, ${esc(x.barrio||x.ciudad)}`:''}</small>${x.nota?`<em>${esc(x.nota)}</em>`:''}</span></button></article>`}
  return `<div class="hist"><header><h2>Nuestra historia</h2><p>${esc(resumen(t))}</p></header>${cs.length>1?`<div class="chips">${cs.map(x=>`<button class="chip cc" type="button" data-hcat="${esc(x.id)}" aria-pressed="${V.filtro===x.id}" style="--c:${x.c}">${ico(x.i,18)}${esc(x.n)}<b>${n[x.id]}</b></button>`).join('')}</div>`:''}<div class="linea">${h||`<p class="nada">Todavía no hay lugares cargados.</p>`}</div><footer><p>Y esto recién empieza.</p>${S.muestra?'':`<button class="b p" type="button" data-agregar>${ico('mas',18)}Agregar un lugar</button>`}</footer></div>`}
export function resumen(l){if(!l.length)return 'Cuando agreguen lugares, se van a ordenar solos por fecha.';let m=0;for(let i=1;i<l.length;i++)m+=distancia(l[i-1],l[i]);const c=new Set(l.map(x=>x.ciudad||x.nombre)).size,p=new Set(l.map(x=>x.cc)).size;return `${plural(l.length,'lugar','lugares')}, ${plural(c,'ciudad','ciudades')}${p>1?`, ${plural(p,'país','países')}`:''}${m>1000?` y ${km(m)} de un lado a otro`:''}`}

export function pintarTodo(antes){const b=document.body;b.dataset.v=V.k;b.classList.toggle('vacia',!lista().length&&!planes().length);b.classList.toggle('muestra',S.muestra);cabeza();riel();pie();
  if(V.k==='lugar'){const l=lugar(V.id);if(l){detalle(l);if(!hoja.abierta)hoja.abrir(1)}}else if(hoja&&hoja.abierta)hoja.cerrar(false)}
export function iniciarVistas(){hoja=new Hoja($('#detalle'),{altos:[.2,.58,.93],alCerrar:()=>{if(V.k==='lugar')volver()}})}
