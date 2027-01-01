/* Agregar o editar un lugar: se busca, se elige la categoría, se suma la foto y se guarda. */
import {$,$$,LS,esc,ico,nodo,uid,hoy,iso,fechaCorta,aviso,toque,ANCHO,BAJA,km,mayus} from './base.js';
import {S,guardarLugar,borrarLugar,guardarMeta,foto} from './datos.js';
import {cat,disco,todas,sugerir,BASE,COLORES} from './categorias.js';
import {CAT} from './iconos.js';
import {M,paisEn,nombrePais,distancia,encender,paisaje} from './mapa.js';
import {volar} from './vuelo.js';
import {ponerPines,elegirPin,onda,mostrarPines} from './pines.js';
import {buscar,buscarMas,queHay,queEs,donde,deCoordenadas} from './buscar.js';
import {preparar} from './fotos.js';
import {V,ir,lista,visibles,lugar,refrescar,soltarCamara,camMundo,zoomDe,esPaisaje} from './nav.js';
import {modal} from './modal.js';
const Z={city:11.7,town:12.8,village:13.4,island:10.8,country:5,state:7,suburb:13.8,quarter:14.2,neighbourhood:14.2,beach:14.4,park:14.8,nature_reserve:12,national_park:10.5,peak:12.8,stadium:15.7,sports_centre:15.8,theme_park:15,aerodrome:13.2};
let A=null;
const cerca=()=>{const l=S.lugares[S.lugares.length-1],z=M.map?M.map.getZoom():0;if(z>7){const c=M.map.getCenter();return {lat:c.lat,lng:c.lng}}return A&&A.yo||(l?{lat:l.lat,lng:l.lng}:{lat:-34.6,lng:-58.44})};

export function agregar(){if(S.muestra){S.muestra=false;ir({k:'mundo'});refrescar()}soltarCamara();A={l:{nombre:'',cat:'',fecha:hoy(),hora:'',nota:''},fotos:[],tocoFecha:false};abrir();pasoBuscar()}
export function editar(id){const l=lugar(id);if(!l)return;soltarCamara();A={l:{...l},fotos:(l.fotos||[]).map(f=>({...f})),editar:id,tocoFecha:true};abrir();pasoDatos()}
/* borrador: por si el teléfono cierra la app mientras se elige la foto */
const borrador=()=>{if(A&&!A.editar&&A.l.lat!==undefined)LS.set('borrador',{l:A.l,t:Date.now()})};document.addEventListener('visibilitychange',()=>{if(document.hidden)borrador()});
export function retomar(l){soltarCamara();A={l,fotos:[],tocoFecha:true};abrir();pasoDatos()}
function abrir(){const yo=A;A.m=modal({clase:'alta',alCerrar(){LS.del('borrador');if(A!==yo)return;const algo=!yo.editar&&(yo.fotos.length||yo.l.nota||yo.l.lat!==undefined&&yo.l.cat);fin(algo);if(algo)aviso('No se guardó el lugar.',{accion:'Recuperar',ms:8000,fn(){A=yo;abrir();yo.l.lat===undefined?pasoBuscar():pasoDatos()}})}});
  A.m.el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||A!==yo||b.dataset.mx!==undefined||b.dataset.mv!==undefined)return;(yo.paso==='buscar'?clicBuscar:clicDatos)(b,b.dataset)})}

/* ---------- 1. dónde ---------- */
let clicBuscar=()=>{};
function pasoBuscar(cambio){let t=0,ctl=null,ult='';const m=A.m;A.paso='buscar';A.cambio=!!cambio;
  m.poner({titulo:cambio?'Cambiar la ubicación':'¿Dónde estuvieron?',clase:'alta buscar',volver:cambio?()=>pasoDatos():null,html:`<label class="busca">${ico('buscar',20)}<input id="q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Nombre del lugar o dirección" aria-label="Buscar un lugar o una dirección"><button type="button" class="lim" aria-label="Borrar" hidden>${ico('cerrar',16)}</button></label><div id="res"></div>`});
  const q=$('#q',m.el),r=$('#res',m.el),lim=$('.lim',m.el);
  const rapidos=()=>{r.innerHTML=`<div class="rap"><button type="button" data-yo>${ico('aca',22)}<span><b>Estamos acá</b><small>Usar la ubicación de este celular</small></span></button><button type="button" data-foto1>${ico('fotos',22)}<span><b>Desde una foto</b><small>Toma la fecha y, si la foto lo guarda, el lugar</small></span></button><button type="button" data-mapa>${ico('mapa',22)}<span><b>Marcar en el mapa</b><small>Para lugares que no aparecen en el buscador</small></span></button></div>`};rapidos();
  const pintar=(l,msg)=>{const c=cerca();r.innerHTML=l.length?`<ul class="ress">${l.map((x,i)=>{const s=sugerir(x.tipo,x.nombre),d=distancia(c,x);return `<li><button type="button" data-r="${i}"><span class="ti"${s?` style="--c:${cat(s).c}"`:''}>${ico(s?cat(s).i:'pinlleno',20)}</span><span class="tx"><b>${esc(x.nombre)}</b><small>${esc([queEs(x),donde(x)].filter(Boolean).join(', '))}</small></span>${A.yo?`<small class="km">${km(d)}</small>`:''}</button></li>`}).join('')}</ul>${A.mas?'':`<button class="lk" type="button" data-mas>¿No es ninguno? Buscar más</button>`}<button class="lk" type="button" data-mapa>Marcarlo en el mapa</button>`:`<p class="nada">${esc(msg)}</p><div class="rap"><button type="button" data-mapa>${ico('mapa',22)}<span><b>Marcar en el mapa</b><small>Mové el mapa hasta el lugar exacto</small></span></button></div>`;A.rs=l};
  const correr=async mas=>{if(!A||A.m!==m||A.paso!=='buscar')return;const v=q.value.trim();if(ctl)ctl.abort();lim.hidden=!v;if(v.length<3){ult='';rapidos();return}const k=deCoordenadas(v);if(k){tomar(await queHay(k.lat,k.lng)||{...k,nombre:k.nombre||'Punto en el mapa',tipo:''},k.nombre);return}
    if(/^https?:\/\//i.test(v)){if(ctl)ctl.abort();ult='';pintar([],'Ese enlace no trae la ubicación adentro. Buscá el lugar por su nombre o marcalo en el mapa.');return}
    if(v===ult&&!mas)return;ult=v;const c=ctl=new AbortController();A.mas=!!mas;r.classList.add('cargando');if(!$('.ress',r))r.innerHTML='<ul class="ress esp">'+'<li><i></i><span><i></i><i></i></span></li>'.repeat(4)+'</ul>';
    try{let l=mas?await buscarMas(v,c.signal):await buscar(v,{cerca:cerca(),señal:c.signal});if(c.signal.aborted)return;if(!l.length&&!mas){A.mas=true;l=await buscarMas(v,c.signal).catch(()=>[])}if(c.signal.aborted)return;pintar(l,`No encontré «${v}». Probá con la calle y el número, o marcalo en el mapa.`)}
    catch(e){if(!c.signal.aborted)pintar([],navigator.onLine===false?'No hay conexión. Podés marcar el lugar en el mapa.':'El buscador no responde. Probá de nuevo o marcalo en el mapa.')}finally{if(ctl===c)r.classList.remove('cargando')}};
  q.addEventListener('input',()=>{clearTimeout(t);lim.hidden=!q.value;t=setTimeout(correr,q.value.length<5?420:300)});q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();clearTimeout(t);ult='';correr()}});
  lim.onclick=()=>{q.value='';ult='';rapidos();lim.hidden=true;q.focus()};
  clicBuscar=(b,d)=>{if(d.r!==undefined){toque();if(ctl)ctl.abort();clearTimeout(t);tomar(A.rs[+d.r])}else if(d.mas!==undefined)correr(true);else if(d.mapa!==undefined)elegirEnMapa();else if(d.yo!==undefined)aqui(b);else if(d.foto1!==undefined)desdeFoto()};
  if(!/iPad|iPhone|iPod/.test(navigator.userAgent))setTimeout(()=>q.focus(),420);else q.focus()}
function aqui(b){if(!navigator.geolocation){aviso('Este dispositivo no comparte la ubicación.');return}b.classList.add('esperando');navigator.geolocation.getCurrentPosition(async p=>{const {latitude:lat,longitude:lng}=p.coords;A.yo={lat,lng};const q=await queHay(lat,lng);b.classList.remove('esperando');tomar(q||{lat,lng,nombre:'Donde estamos',tipo:''})},e=>{b.classList.remove('esperando');aviso(e.code===1?'Para usarla, permití la ubicación en los ajustes del navegador.':'No pude obtener la ubicación. Buscá el lugar por nombre.',{ms:5200})},{enableHighAccuracy:true,timeout:12000,maximumAge:60000})}
/* el lugar elegido pasa al formulario */
function tomar(r,nombre){if(!r)return;const l=A.l,viejo=l.nombre&&A.editar;Object.assign(l,{dir:r.dir||'',barrio:r.barrio||'',ciudad:r.ciudad||'',cc:r.cc||paisEn(r.lng,r.lat),lat:r.lat,lng:r.lng,z:Z[r.tipo]||(r.clave==='natural'?13.5:0)});if(!viejo)l.nombre=nombre||r.nombre||'';
  if(!l.cat)l.cat=sugerir(r.tipo,l.nombre);pasoDatos()}

/* ---------- marcar en el mapa ---------- */
function elegirEnMapa(){if(!M.map){aviso('Este navegador no puede mostrar el mapa. Buscá la dirección.');return}const yo=A;A.m.el.classList.add('corrida');const m=M.map,z=m.getZoom(),c=cerca();V.alta=true;document.body.classList.add('marcando');mostrarPines(false);
  const b=nodo(`<div class="mirar"><div class="cruz">${ico('pinlleno',46)}<i></i></div><div class="mcaja"><p><b>Mové el mapa</b><span>El punto queda donde está el pin.</span></p><div class="bs"><button class="b" type="button" data-no>Cancelar</button><button class="b p" type="button" data-si disabled>Es acá</button></div></div></div>`);document.body.append(b);
  const pad={top:0,bottom:0,left:0,right:0};volar(A.l.lat?{lng:A.l.lng,lat:A.l.lat,zoom:16,pitch:0,bearing:0,pad}:z<10?{...c,zoom:12.5,pitch:0,bearing:0,pad}:{zoom:z,pitch:0,bearing:0,pad},{max:2600});
  let r=null,n=0,t=0;const mira=()=>{clearTimeout(t);t=setTimeout(async()=>{if(M.volando)return mira();const k=++n,p=m.getCenter(),s=$('.mcaja span',b);if(m.getZoom()<9){$('.mcaja b',b).textContent='Acercate un poco más';s.textContent='Con dos dedos, hasta ver las calles.';$('[data-si]',b).disabled=true;return}
    const q=await queHay(p.lat,p.lng);if(k!==n)return;r=q||{lat:p.lat,lng:p.lng,nombre:'',tipo:'',dir:'',barrio:'',ciudad:'',cc:paisEn(p.lng,p.lat)};r.lat=p.lat;r.lng=p.lng;const calle=r.dir||r.nombre;$('.mcaja b',b).textContent=calle||`${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;s.textContent=[r.barrio,r.ciudad].filter(Boolean).join(', ')||'Punto en el mapa';$('[data-si]',b).disabled=false},420)};
  m.on('moveend',mira);mira();
  const fuera=()=>{m.off('moveend',mira);clearTimeout(t);n++;b.classList.add('chau');setTimeout(()=>b.remove(),250);V.alta=false;document.body.classList.remove('marcando');mostrarPines(true);yo.m.el.classList.remove('corrida')};
  b.onclick=e=>{const x=e.target.closest('button');if(!x)return;if(x.dataset.no!==undefined)fuera();else{const q={...r};if(!q.dir&&q.clave!=='amenity'&&q.nombre){q.dir=q.nombre}fuera();tomar(q,A.l.nombre||(['house','house_number','residential','primary','secondary','tertiary','unclassified'].includes(q.tipo)?'':q.nombre))}}}

/* ---------- desde una foto ---------- */
const pedirFotos=multiple=>new Promise(r=>{borrador();const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=multiple;i.style.display='none';document.body.append(i);i.onchange=()=>{r([...i.files]);i.remove()};i.oncancel=()=>{r([]);i.remove()};i.click()});
async function sumarFotos(fs){let d=null;for(const f of fs.slice(0,12-A.fotos.length)){const p={id:uid(),th:'',cargando:true};A.fotos.push(p);if(A.paso==='datos')pintarFotos();try{const r=await preparar(f);Object.assign(p,{blob:r.blob,w:r.w,h:r.h,th:r.th,url:URL.createObjectURL(r.blob),cargando:false});if(!d&&(r.datos.fecha||r.datos.lat))d=r.datos}catch(e){A.fotos.splice(A.fotos.indexOf(p),1);aviso(e.message,{ms:5000})}if(A&&A.paso==='datos')pintarFotos()}
  if(d&&d.fecha&&!A.tocoFecha&&d.fecha<=hoy()&&d.fecha!==A.l.fecha){A.l.fecha=d.fecha;A.l.hora=d.hora||'';if(A.paso==='datos')pintarFecha(true)}return d}
async function desdeFoto(){const fs=await pedirFotos(true);if(!fs.length||!A)return;const r=$('#res',A.m.el);r.innerHTML='<p class="nada">Leyendo la foto…</p>';const d=await sumarFotos(fs);if(!A)return;
  if(d&&d.lat!==undefined){const q=await queHay(d.lat,d.lng);tomar(q||{lat:d.lat,lng:d.lng,nombre:'',tipo:''},q&&q.clave!=='highway'&&q.clave!=='place'?q.nombre:'')}
  else if(A.fotos.length){r.innerHTML=`<p class="nada">La foto quedó lista${d&&d.fecha?` y es del ${esc(fechaCorta(d.fecha))}`:''}, pero no trae la ubicación. Buscá el lugar por nombre y la sumo.</p>`;$('#q',A.m.el).focus()}else r.innerHTML=''}

/* sumar fotos a un lugar ya guardado, sin pasar por el formulario */
export async function fotoDirecta(id){const fs=await pedirFotos(true);if(!fs.length)return;aviso('Preparando la foto…',{ms:20000,ico:'fotos'});const bl={},n=[];let mal='';for(const f of fs.slice(0,12))try{const r=await preparar(f),i=uid();bl[i]=r.blob;n.push({id:i,w:r.w,h:r.h,th:r.th})}catch(e){mal=e.message}
  const l=lugar(id);if(!l||!n.length){aviso(mal||'No pude abrir esa foto.',{ms:5000});return}try{await guardarLugar({...l,fotos:[...(l.fotos||[]),...n].slice(0,12)},bl);aviso(mal||(n.length>1?'Fotos guardadas':'Foto guardada'),{ico:mal?'':'ok'})}catch(e){aviso('No se pudo guardar. Probá de nuevo.',{ms:5000})}}

/* ---------- 2. los datos ---------- */
let clicDatos=()=>{};
function pasoDatos(){const e=A.editar,m=A.m;A.paso='datos';m.poner({titulo:e?'Editar lugar':'Nuevo lugar',clase:'alta datos',html:'<form id="f" novalidate></form>',volver:e?null:()=>pasoBuscar(),pie:`<button class="b p ancho" type="button" data-guardar>${e?'Guardar cambios':'Guardar lugar'}</button>`});pintarForm();mostrar();
  clicDatos=async(b,d)=>{
    if(d.guardar!==undefined)guardar();
    else if(d.c){toque();A.l.cat=d.c;$$('[data-c]',m.el).forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.c===d.c)));$('.cats',m.el).classList.remove('falta');mostrar(true)}
    else if(d.nueva!==undefined)nuevaCat();else if(d.cambiar!==undefined)pasoBuscar(true);
    else if(d.sumar!==undefined){const fs=await pedirFotos(true);if(fs.length&&A)sumarFotos(fs)}
    else if(d.fotoX!==undefined){A.fotos.splice(+d.fotoX,1);pintarFotos()}
    else if(d.portada!==undefined){const [x]=A.fotos.splice(+d.portada,1);A.fotos.unshift(x);pintarFotos()}
    else if(d.hoy!==undefined){const x=new Date();x.setDate(x.getDate()-(+d.hoy));A.l.fecha=iso(x);A.tocoFecha=true;pintarFecha()}
    else if(d.borrar!==undefined){if(d.seguro){const id=A.editar,nom=A.l.nombre;A=null;m.cerrar();await borrarLugar(id);V.id=null;setTimeout(()=>{ir({k:'mundo'});refrescar();aviso(`Se borró ${nom}`,{ico:'borrar'})},60)}else{b.dataset.seguro=1;b.innerHTML=`${ico('borrar',18)}Tocá de nuevo para borrarlo`;b.classList.add('rojo');setTimeout(()=>{if(b.isConnected){delete b.dataset.seguro;b.classList.remove('rojo');b.innerHTML=`${ico('borrar',18)}Borrar este lugar`}},4200)}}}}
function pintarForm(){const l=A.l,f=$('#f',A.m.el);f.innerHTML=`<div class="lug"><textarea id="nom" rows="1" maxlength="90" placeholder="¿Cómo se llama el lugar?" aria-label="Nombre del lugar" enterkeyhint="done" autocomplete="off">${esc(l.nombre)}</textarea><button type="button" class="dirc" data-cambiar>${ico('pin',18)}<span>${esc([l.dir,l.barrio,l.ciudad,l.cc&&l.cc!=='AR'?nombrePais(l.cc):''].filter((x,i,a)=>x&&x!==l.nombre&&a.indexOf(x)===i).join(', ')||`${l.lat.toFixed(4)}, ${l.lng.toFixed(4)}`)}</span><u>Cambiar</u></button></div>
  <fieldset><legend>Categoría</legend><div class="cats">${todas().map(c=>`<button type="button" data-c="${esc(c.id)}" aria-pressed="${c.id===l.cat}" style="--c:${c.c}"><i>${ico(c.i,24)}</i><span>${esc(c.n)}</span></button>`).join('')}<button type="button" data-nueva class="nueva"><i>${ico('mas',20)}</i><span>Nueva</span></button></div></fieldset>
  <fieldset><legend>Fotos</legend><div class="fots"></div></fieldset>
  <fieldset><legend>Cuándo</legend><div class="cuando"></div></fieldset>
  <fieldset><legend>Qué pasó</legend><textarea id="nota" maxlength="1200" rows="3" placeholder="Lo que quieran acordarse de ese día" aria-label="Qué pasó ese día">${esc(l.nota)}</textarea></fieldset>
  ${A.editar?`<button type="button" class="b borrar" data-borrar>${ico('borrar',18)}Borrar este lugar</button>`:''}`;
  const nom=$('#nom',f),crece=()=>{nom.style.height='auto';nom.style.height=nom.scrollHeight+2+'px'};nom.oninput=()=>{l.nombre=nom.value=nom.value.replace(/\n/g,' ');nom.classList.remove('falta');crece()};nom.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();nom.blur()}};crece();$('#nota',f).oninput=e=>{l.nota=e.target.value;e.target.style.height='auto';e.target.style.height=Math.min(260,e.target.scrollHeight+2)+'px'};f.onsubmit=e=>{e.preventDefault();document.activeElement.blur()};pintarFotos();pintarFecha()}
function pintarFecha(deFoto){const c=$('.cuando',A.m.el),l=A.l,y=new Date();y.setDate(y.getDate()-1);c.innerHTML=`<div class="fh"><label><span>Fecha</span><input id="fec" type="date" required max="${hoy()}" value="${esc(l.fecha)}" data-v></label><label><span>Hora, si se acuerdan</span><input id="hor" type="time" value="${esc(l.hora||'')}"${l.hora?' data-v':''}></label></div><div class="qs"><button type="button" class="chip" data-hoy="0" aria-pressed="${l.fecha===hoy()}">Hoy</button><button type="button" class="chip" data-hoy="1" aria-pressed="${l.fecha===iso(y)}">Ayer</button>${deFoto?`<small>Tomé la fecha de la foto.</small>`:''}</div>`;
  $('#fec',c).onchange=e=>{if(e.target.value){l.fecha=e.target.value;A.tocoFecha=true;pintarFecha()}};$('#hor',c).onchange=e=>{l.hora=e.target.value}}
async function pintarFotos(){const c=$('.fots',A.m.el);if(!c)return;c.innerHTML=A.fotos.map((f,i)=>`<div class="fo${f.cargando?' carga':''}" style="${f.th?`background-image:url('${esc(f.th)}')`:''}">${f.url?`<img src="${f.url}" alt="">`:''}<button type="button" class="qx" data-foto-x="${i}" aria-label="Quitar la foto ${i+1}">${ico('cerrar',14)}</button>${i?`<button type="button" class="pr" data-portada="${i}">Hacer portada</button>`:A.fotos.length>1?'<span class="pr">Portada</span>':''}</div>`).join('')+(A.fotos.length<12?`<button type="button" class="sumar${A.fotos.length?'':' sola'}" data-sumar>${ico('camara',26)}<span>${A.fotos.length?'Otra':'Agregar una foto de ese día'}</span></button>`:'')}
/* muestra en el mapa el lugar que se está cargando */
function mostrar(soloColor){const l=A.l;if(l.lat===undefined)return;const c=cat(l.cat||'otro');encender(l,l.cat?c.c:'#ff8a8f');const pa=esPaisaje({...l,cat:l.cat||'otro'});if(soloColor)paisaje(pa);else setTimeout(()=>{if(A&&A.l===l)paisaje(pa)},1500);const t={...l,id:l.id||'nuevo',cat:l.cat||'momento',mod:Date.now(),fotos:A.fotos.filter(f=>f.th)};ponerPines([...visibles().filter(x=>x.id!==t.id),t]);elegirPin(t.id);if(soloColor)return;const H=innerHeight;volar({lng:l.lng,lat:l.lat,zoom:M.vivo?(l.z||zoomDe({...l,cat:l.cat||'otro'})-.4):8,pitch:M.vivo?50:20,bearing:0,pad:ANCHO.matches?{top:BAJA()?10:40,bottom:BAJA()?10:40,left:BAJA()?Math.min(450,innerWidth*.58):470,right:0}:{top:20,bottom:Math.round(H*.7),left:0,right:0}},{max:4200,rumbo:false})}
async function guardar(){const l=A.l,m=A.m;l.nombre=l.nombre.trim();l.nota=(l.nota||'').trim();
  if(!l.nombre){const n=$('#nom',m.el);n.classList.add('falta');n.focus();aviso('Falta el nombre del lugar.');return}
  if(!l.cat){const c=$('.cats',m.el);c.classList.add('falta');c.scrollIntoView({block:'center',behavior:'smooth'});aviso('Elegí una categoría.');return}
  if(A.fotos.some(f=>f.cargando)){aviso('Esperá un segundo: se está preparando la foto.');return}
  const b=$('[data-guardar]',m.el);b.disabled=true;const nuevo=!A.editar,blobs={};for(const f of A.fotos)if(f.blob)blobs[f.id]=f.blob;l.fotos=A.fotos.map(({id,w,h,th})=>({id,w,h,th}));
  try{const g=await guardarLugar(l,blobs);for(const f of A.fotos)if(f.url)setTimeout(()=>URL.revokeObjectURL(f.url),2000);A=null;m.cerrar();toque();
    setTimeout(()=>{if(V.filtro&&V.filtro!==g.cat)V.filtro=null;refrescar();if(V.k==='lugar'&&V.id===g.id)V.id=null;ir({k:'lugar',id:g.id});if(nuevo)setTimeout(()=>{onda(g,cat(g.cat).c);aviso(S.lugares.length===1?'Se encendió el primer lugar':'Se encendió un lugar nuevo',{ico:'corazon'})},900);else aviso('Cambios guardados',{ico:'ok'})},80)}
  catch(e){b.disabled=false;aviso(/quota/i.test(e.name+e.message)?'No hay más espacio en este celular. Liberá un poco y probá otra vez.':'No se pudo guardar. Probá de nuevo.',{ms:5200})}}
function fin(guarda){if(A&&!guarda)for(const f of A.fotos)if(f.url)URL.revokeObjectURL(f.url);A=null;elegirPin(V.id);refrescar();const l=V.id&&lugar(V.id);encender(l,l?cat(l.cat).c:undefined);ir({...V},{atras:true})}

/* ---------- categoría propia ---------- */
function nuevaCat(){let i='guitar',c=COLORES[4];const m=modal({titulo:'Nueva categoría',clase:'ncat',html:`<div class="vista"></div><label class="campo"><span>Nombre</span><input id="cn" maxlength="28" placeholder="Por ejemplo, Kayak" autocomplete="off"></label><div class="cols" role="group" aria-label="Color">${COLORES.map(x=>`<button type="button" data-col="${x}" style="--c:${x}" aria-label="Color ${x}" aria-pressed="${x===c}"></button>`).join('')}</div><div class="icos" role="group" aria-label="Ícono">${Object.keys(CAT).map(k=>`<button type="button" data-i="${k}" aria-pressed="${k===i}" aria-label="${k.replace(/-/g,' ')}">${ico(k,24)}</button>`).join('')}</div>`,pie:'<button class="b p ancho" type="button" data-ok>Crear categoría</button>'});
  const v=()=>{$('.vista',m.el).innerHTML=`<span class="disco" style="--c:${c};--t:72px">${ico(i,40)}</span>`;$$('[data-col]',m.el).forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.col===c)));$$('[data-i]',m.el).forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.i===i)))};v();
  m.el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.col){c=b.dataset.col;v()}else if(b.dataset.i){i=b.dataset.i;v()}else if(b.dataset.ok!==undefined){const n=$('#cn',m.el).value.trim();if(!n){$('#cn',m.el).focus();aviso('Ponele un nombre.');return}const id='p'+uid();await guardarMeta({cats:[...(S.meta.cats||[]),{id,n,u:n,i,c}]});m.cerrar();if(A){A.l.cat=id;setTimeout(()=>{const y=A.m.cuerpo.scrollTop;pintarForm();A.m.cuerpo.scrollTop=y;mostrar(true)},60)}}})}
