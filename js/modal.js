/* Ventanas que suben desde abajo. El botón o el gesto de «atrás» las cierra, como en cualquier app del teléfono. */
import {$,$$,nodo,ico,esc,ANCHO} from './base.js';
const pila=[];export const hayModal=()=>pila.length>0;
/* suma algo a la pila: «atrás», Escape y cerrar() lo sacan en orden */
function apilar(o){Object.assign(o,{foco:document.activeElement,vivo:true,cerrar(){if(!o.vivo)return;if(history.state&&history.state.modal===pila.length&&pila[pila.length-1]===o)history.back();else quitar(o)}});
  pila.push(o);history.pushState({...(history.state||{}),modal:pila.length},'');document.body.classList.add('conmodal');requestAnimationFrame(()=>requestAnimationFrame(()=>o.el.classList.add('on')));return o}
/* una capa propia a pantalla completa, sin el marco de las ventanas */
export const capa=(el,alCerrar)=>{document.body.append(el);return apilar({el,caja:el,alCerrar})};
export function modal({titulo='',html='',clase='',alCerrar,volver,pie=''}){
  const m=nodo('<div class="modal" role="dialog" aria-modal="true"><div class="fondo"></div><section class="caja"></section></div>');
  const o={el:m,caja:$('.caja',m),alCerrar,
    /* cambia todo el contenido sin cerrar: así una misma ventana tiene varios pasos */
    poner({titulo='',html='',clase='',volver,pie=''}){m.className=`modal ${clase}${m.classList.contains('on')?' on':''}`;m.setAttribute('aria-label',titulo);
      o.caja.innerHTML=`<header class="bar"><span class="asa"></span>${volver?`<button class="red chico" type="button" data-mv aria-label="Volver">${ico('atras',20)}</button>`:''}<h2>${esc(titulo)}</h2><button class="red chico" type="button" data-mx aria-label="Cerrar">${ico('cerrar',20)}</button></header><div class="cuerpo">${html}</div>${pie?`<footer class="pie">${pie}</footer>`:''}`;
      o.cuerpo=$('.cuerpo',m);$('[data-mx]',m).onclick=()=>o.cerrar();if(volver)$('[data-mv]',m).onclick=volver;arrastre(o)}};
  document.body.append(m);apilar(o);o.poner({titulo,html,clase,volver,pie});$('.fondo',m).onclick=()=>o.cerrar();return o}
function quitar(o){if(!o.vivo)return;o.vivo=false;const i=pila.indexOf(o);if(i>=0)pila.splice(i,1);o.el.classList.remove('on');document.body.classList.toggle('conmodal',pila.length>0);if(o.alCerrar)o.alCerrar();setTimeout(()=>o.el.remove(),380);try{o.foco&&o.foco.focus&&o.foco.focus({preventScroll:true})}catch(e){}}
/* devuelve true si «atrás» cerró una ventana */
export function atrasModal(st){const n=(st&&st.modal)||0;let k=false;while(pila.length>n){quitar(pila[pila.length-1]);k=true}return k}
addEventListener('keydown',e=>{if(e.key==='Escape'&&pila.length){e.preventDefault();pila[pila.length-1].cerrar()}
  if(e.key==='Tab'&&pila.length){const f=$$('button,input,textarea,a[href],select',pila[pila.length-1].caja).filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const a=f[0],b=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}}});
function arrastre(o){const b=$('.bar',o.caja);let y0=null,y=0,t0=0;b.addEventListener('touchstart',e=>{if(ANCHO.matches||e.target.closest('button'))return;y0=e.touches[0].clientY;t0=e.timeStamp;o.caja.style.transition='none'},{passive:true});
  b.addEventListener('touchmove',e=>{if(y0==null)return;if(e.cancelable)e.preventDefault();y=Math.max(0,e.touches[0].clientY-y0);o.caja.style.transform=`translateY(${y}px)`},{passive:false});
  const f=e=>{if(y0==null)return;y0=null;o.caja.style.transition='';o.caja.style.transform='';if(y>130||y>40&&y/(e.timeStamp-t0)>.55)o.cerrar();y=0};b.addEventListener('touchend',f);b.addEventListener('touchcancel',f)}
