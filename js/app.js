/* Arranque y botones. */
import {$,$$,LS,aviso,ANCHO,toque,espera,INSTALADA,IOS,ico,dir} from './base.js';
import {S,iniciar,oir,latir,leerEnlace} from './datos.js';
import {M,Ojo,crear,paisEn,menosMov} from './mapa.js';
import {iniciarPines,cuadroPines} from './pines.js';
import {V,ir,volver,lista,visibles,lugar,refrescar,alPintar,camMundo,soltarCamara,mecer} from './nav.js';
import {iniciarVistas,pintarTodo,riel,filtrar,historia,loQueViene,pesta,visor,cargar,hojaDetalle} from './vistas.js';
import {agregar,editar,yaFuimos,retomar,fotoDirecta} from './alta.js';
import {reproducir,cerrarPlay,terminar,jugando} from './play.js';
import {nosotros,bienvenida,unirse,direccion,instalar,tengoInvitacion} from './ajustes.js';
import {modal,atrasModal,hayModal} from './modal.js';
const inv=leerEnlace(location.hash);

/* ---------- cielo ---------- */
function estrellas(){const c=$('#estrellas'),d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;c.width=w*d;c.height=h*d;const x=c.getContext('2d');x.scale(d,d);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;const n=Math.round(w*h/2300);
  for(let i=0;i<n;i++){const g=r()<.94?r()*.85+.25:r()*1.2+.9;x.globalAlpha=.2+r()*.65;x.fillStyle=r()<.12?'#ffd9d2':r()<.3?'#cfe0ff':'#fff';x.beginPath();x.arc(r()*w,r()*h,g,0,6.283);x.fill()}}
/* resplandor alrededor del planeta */
function halo(){const h=$('#halo');if(!h)return;const z=M.map.getZoom();if(z>6||!Ojo.m||Ojo.t<.5){if(h.style.opacity!=='0')h.style.opacity=0;return}const m=Ojo.m,x=(m[12]/m[15]*.5+.5)*Ojo.w,y=(.5-m[13]/m[15]*.5)*Ojo.h,d=Math.hypot(...Ojo.c),r=1.5*Ojo.h/Math.sqrt(Math.max(.0001,d*d-1));h.style.transform=`translate3d(${x}px,${y}px,0) scale(${r/200})`;h.style.opacity=Math.max(0,Math.min(1,(6-z)/2.2))}
function credito(){const z=M.map.getZoom(),t=!M.vivo||z<4.6?'':z<9.2?'© Sentinel-2 cloudless, EOX':M.paisaje?'© OpenStreetMap. Sentinel-2 cloudless, EOX':'© OpenStreetMap',c=$('#cred');if(c.textContent!==t)c.textContent=t}
function centrar(){const b=$('#centrar'),z=M.map.getZoom(),on=V.k==='mundo'&&!V.jugando&&!M.volando&&lista().length&&z>camMundo().zoom+1;b.classList.toggle('on',!!on)}

/* ---------- arranque ---------- */
async function arrancar(){
  estrellas();await iniciar();iniciarVistas();alPintar(pintarTodo);pintarTodo();
  const vivo=!window.claude,c=camMundo.length!==undefined?{lng:-60,lat:-20}:{};let map;
  try{map=await crear($('#mapa'),{vivo,centro:[c.lng-50,c.lat],zoom:.9})}
  catch(e){console.error(e);$('#mapa').innerHTML='<p class="sinmapa">Este navegador no puede mostrar el globo. Los lugares y la historia se ven igual; para el mapa, actualizalo o abrí la app en otro.</p>'}
  if(map){let n=0;M.arcos.alDibujar=()=>{cuadroPines();halo();M.alCuadro&&M.alCuadro();if(++n%12===0){credito();centrar()}};
  iniciarPines(ids=>{toque();if(ids.length===1){ir({k:'lugar',id:ids[0]});return}const l=ids.map(lugar).filter(Boolean),cc=[...new Set(l.map(x=>x.cc))];if(V.k==='mundo'&&cc.length===1&&M.map.getZoom()<7)ir({k:'pais',cc:cc[0]});else acercar(l)});
  map.on('click',e=>{if(V.jugando||V.alta||e.originalEvent.target.closest&&e.originalEvent.target.closest('.pin'))return;if(hayModal())return;if(V.k==='lugar'){const h=hojaDetalle();if(!ANCHO.matches)h.ir(h.i===0?1:0);return}if(map.getZoom()>7.6)return;const cc=paisEn(e.lngLat.lng,e.lngLat.lat);if(cc&&cc!=='AQ'&&!(V.k==='pais'&&V.cc===cc)){toque();ir({k:'pais',cc})}});
  let tm=0;const suelta=e=>{if(!e.originalEvent||V.jugando)return;soltarCamara();clearTimeout(tm);if(V.k==='lugar'&&!ANCHO.matches){const h=hojaDetalle();if(h.abierta&&h.i>0)h.ir(0)}};for(const t of ['dragstart','zoomstart','rotatestart','pitchstart'])map.on(t,suelta);
  map.on('moveend',e=>{if(!e.originalEvent)return;clearTimeout(tm);tm=setTimeout(()=>{if(V.k==='mundo'&&!hayModal()&&!V.alta&&!V.jugando&&map.getZoom()<3.4)mecer()},9000)});
  /* si el teléfono le saca la memoria al mapa, se vuelve a cargar; nunca en medio de un lugar sin guardar */
  map.getCanvas().addEventListener('webglcontextlost',()=>{const t=setInterval(()=>{if(document.hidden||hayModal()||V.alta)return;clearInterval(t);location.reload()},1200)});
  refrescar();await Promise.race([M.listo,espera(2600)])}
  document.body.classList.add('listo');
  history.replaceState({k:'mundo'},'',inv?location.hash:'#mundo');if(!inv)direccion();ir({k:'mundo'},{atras:true});
  if(inv)unirse(inv,()=>{pintarTodo();refrescar();ir({...V},{atras:true})});else if(!LS.get('visto')&&!S.meta.mod&&!S.lugares.length)setTimeout(()=>bienvenida(()=>pintarTodo()),1500);
  else{const b=LS.get('borrador');LS.del('borrador');if(b&&Date.now()-b.t<36e5)setTimeout(()=>aviso('Quedó un lugar sin guardar.',{accion:'Seguir',ms:12000,fn:()=>retomar(b)}),900)}
  latir()}
import {volar} from './vuelo.js';import {encuadre,margen} from './nav.js';
const acercar=l=>{const p=margen(V.k);soltarCamara();const e=encuadre(l,p,16.5);volar({...e,zoom:Math.max(e.zoom,M.map.getZoom()+1),pitch:e.zoom>11?45:M.map.getPitch(),bearing:M.map.getBearing(),pad:p},{max:3200,rumbo:false})};

oir(t=>{if(t==='lugares'||t==='todo'){if(V.k==='lugar'&&!lugar(V.id)&&!V.jugando){V.id=null;ir({k:'mundo'},{atras:true})}else if(!V.jugando)pintarTodo();if(M.map&&!V.jugando&&!V.alta&&!hayAlta())refrescar()}else if(t==='meta'){pintarTodo();document.title=S.meta.titulo||'Nuestro Mundo';const a=$('meta[name=apple-mobile-web-app-title]');if(a)a.content=(S.meta.titulo||'Nuestro Mundo').slice(0,24)}
  else if(t==='nube'){if(S.nube==='clave'&&!LS.get('avisoClave')){LS.set('avisoClave',1);aviso('La conexión dejó de funcionar. Hay que poner una clave nueva.',{accion:'Ver',fn:nosotros})}if(S.nube==='ok')LS.del('avisoClave');const u=$('.duo u');if(!!u!==(S.nube==='clave'||S.nube==='error'))pintarTodo()}});
const hayAlta=()=>!!$('.modal.alta');

/* ---------- botones ---------- */
function verHistoria(viene){const o=modal({titulo:'Historia',clase:'historia',html:viene?loQueViene():historia()});$('.bar h2',o.el).outerHTML=pesta(viene);cargar(o.el);o.el.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t){e.stopPropagation();if(t.getAttribute('aria-pressed')==='true')return;toque();for(const x of $$('[data-tab]',o.el))x.setAttribute('aria-pressed',String(x===t));o.cuerpo.innerHTML=t.dataset.tab==='1'?loQueViene():historia();o.cuerpo.scrollTop=0;cargar(o.el);return}const b=e.target.closest('[data-hcat]');if(!b)return;e.stopPropagation();filtrar(b.dataset.hcat);const x=$('.hist .chips',o.el),s=x?x.scrollLeft:0;o.cuerpo.innerHTML=historia();cargar(o.el);const y=$('.hist .chips',o.el);if(y)y.scrollLeft=s})}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
  if(d.agregar!==undefined){toque();cerrarVentanas(()=>agregar())}
  else if(d.agregarp!==undefined){toque();cerrarVentanas(()=>agregar(true))}
  else if(d.fuimos!==undefined){toque();yaFuimos(d.fuimos)}
  else if(d.viene!==undefined){toque();verHistoria(true)}
  else if(d.play!==undefined)cerrarVentanas(reproducir);
  else if(d.historia!==undefined){toque();verHistoria()}
  else if(d.nosotros!==undefined){toque();nosotros()}
  else if(d.tengo!==undefined){toque();tengoInvitacion('Ya la tenemos en otro lado')}
  else if(d.instalar!==undefined){toque();instalar()}
  else if(d.yaesta!==undefined){toque();LS.set('inicio',1);direccion();aviso('Si la querés agregar después, está en «Nosotros».')}
  else if(d.volver!==undefined){toque();volver()}
  else if(d.mundo!==undefined){toque();ir({k:'mundo'})}
  else if(d.pais!==undefined){toque();ir({k:'pais',cc:d.pais})}
  else if(d.lugar!==undefined){toque();cerrarVentanas(()=>ir({k:'lugar',id:d.lugar}))}
  else if(d.cat!==undefined)filtrar(d.cat);
  else if(d.editar!==undefined)editar(d.editar);
  else if(d.sumaf!==undefined){toque();fotoDirecta(d.sumaf)}
  else if(d.ver!==undefined)visor(lugar(V.id),+d.ver);
  else if(d.cielo!==undefined)import('./cielo.js').then(m=>m.mirarCielo(lugar(d.cielo)));
  else if(d.ejemplo!==undefined){toque();S.muestra=true;V.filtro=null;pintarTodo();refrescar();ir({k:'mundo'},{atras:true});setTimeout(()=>{if(S.muestra)reproducir()},1500)}
  else if(d.salir!==undefined){S.muestra=false;V.filtro=null;pintarTodo();refrescar();ir({k:'mundo'})}});
/* fecha u hora sin completar: se ve más apagada (algunos iPhone muestran ahí el día de hoy) */
document.addEventListener('input',e=>{const t=e.target;if(t.type==='date'||t.type==='time')t.toggleAttribute('data-v',!!t.value)});
/* si hay una ventana abierta, primero se cierra y después se hace lo que se pidió */
function cerrarVentanas(f){const m=$$('.modal');if(!m.length||!hayModal()){f();return}const st=history.state||{},n=st.modal||0;if(n){const h=()=>{removeEventListener('popstate',h);setTimeout(f,40)};addEventListener('popstate',h);history.go(-n)}else f()}
addEventListener('popstate',e=>{const s=e.state;if(jugando()&&!(s&&s.play)){terminar();history.replaceState({k:'mundo'},'',dir('#mundo'));return}if(atrasModal(s))return;if(s&&s.modal)return;ir(s&&s.k?{k:s.k,cc:s.cc||null,id:s.id||null}:{k:'mundo'},{atras:true})});
addEventListener('popstate',()=>direccion());
addEventListener('keydown',e=>{if(e.defaultPrevented||hayModal()||jugando()||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='Escape'&&V.k!=='mundo')volver();else if(e.key==='n'||e.key==='+')agregar();else if(e.key===' '&&document.activeElement===document.body){e.preventDefault();reproducir()}
  else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&V.k==='lugar'){const l=visibles(),i=l.findIndex(x=>x.id===V.id)+(e.key==='ArrowRight'?1:-1);if(l[i])ir({k:'lugar',id:l[i].id})}});
let tr=0;addEventListener('resize',()=>{clearTimeout(tr);tr=setTimeout(()=>{estrellas();const h=hojaDetalle();if(h)h.ajustar();if(M.map&&!hayModal()&&!V.jugando&&!V.alta){pintarTodo();ir({...V},{atras:true})}},260)});
/* en los iPhone, la altura real de la pantalla y los bordes redondeados */
const bordes=()=>{const s=getComputedStyle($('#bordes'));document.documentElement.style.setProperty('--sat',s.paddingTop);document.documentElement.style.setProperty('--sab',s.paddingBottom)};bordes();addEventListener('resize',bordes);

/* versión nueva: se baja sola y se aplica si todavía no se tocó nada, o la próxima vez que se vuelve a la app */
if('serviceWorker' in navigator&&!window.claude&&(location.protocol==='https:'||location.search.includes('sw=1'))){const sw=navigator.serviceWorker;let ya=!!sw.controller,nueva=false,reg=null,miro=Date.now(),tocado=false;for(const t of ['pointerdown','keydown'])addEventListener(t,()=>{tocado=true},{once:true,capture:true});const libre=()=>!hayModal()&&!jugando()&&!V.alta;
  sw.register('sw.js').then(r=>{reg=r}).catch(()=>{});sw.addEventListener('controllerchange',()=>{if(!ya){ya=true;return}nueva=true;if(!tocado&&libre())location.reload()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(nueva&&libre())location.reload();else if(reg&&Date.now()-miro>18e5){miro=Date.now();reg.update().catch(()=>{})}})}
window.NM={S,V,M,ir,reproducir,agregar};arrancar();
