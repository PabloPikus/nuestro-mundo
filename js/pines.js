/* Las luces del mapa: un pin por lugar, con su foto y el ícono de su categoría.
   Los que quedan muy juntos se agrupan; al acercarse, el grupo se abre y cada uno vuelve a su sitio. */
import {M,punto,pantalla,merc,desmerc,HOLO} from './mapa.js';
import {cat} from './categorias.js';
import {ico,esc} from './base.js';
const RADIO=54,ENCIMA=22,act=new Map();let cont=null,L=[],elegido=null,paso=null,alTocar=()=>{},clave='',oculto=false;
export function iniciarPines(f){alTocar=f;cont=document.createElement('div');cont.id='pines';M.map.getCanvasContainer().append(cont);
  cont.addEventListener('click',e=>{const b=e.target.closest('.pin');if(!b||b.dataset.va)return;e.stopPropagation();const d=act.get(b.dataset.k);if(d)alTocar(d.ids)})}
export function ponerPines(l){L=l.map(x=>({l:x,p:punto(x.lng,x.lat)}));clave='';agrupar(true)}
export function elegirPin(id){if(elegido===id)return;elegido=id;clave='';agrupar(true)}
export const mostrarPines=v=>{oculto=!v;cont&&cont.classList.toggle('no',!v)};
function grupos(z){const esc=512*2**z,g=[];
  for(const x of L){if(x.l.id===elegido){g.push({solo:1,xs:[x],x:x.p.m[0],y:x.p.m[1]});continue}
    const q=g.find(q=>!q.solo&&Math.hypot(q.x-x.p.m[0],q.y-x.p.m[1])*esc<(!q.xs[0].l.plan===!x.l.plan?RADIO:ENCIMA));
    if(q){q.xs.push(x);const n=q.xs.length;q.cx=(q.cx*(n-1)+x.p.m[0])/n;q.cy=(q.cy*(n-1)+x.p.m[1])/n}else g.push({xs:[x],x:x.p.m[0],y:x.p.m[1],cx:x.p.m[0],cy:x.p.m[1]})}
  return g}
/* los que todavía no visitaron van de holograma. Si quedan encima de uno visitado, se suman a él con una marca celeste */
const cara=l=>{const f=(l.fotos||[])[0];return f&&f.th&&!l.plan?`<img src="${esc(f.th)}" alt="" draggable="false">`:`<i>${ico(cat(l.cat).i,22)}</i>`};
function agrupar(forzar){if(!M.map||!cont)return;const z=M.map.getZoom(),s=Math.round(z*2)/2;if(!forzar&&s===paso)return;paso=s;
  const G=grupos(s),k=G.map(g=>g.xs.map(x=>x.l.id+(x.l.mod||'')).join()).join('|')+elegido;if(k===clave)return;clave=k;
  const nuevo=new Map();for(const g of G){const ids=g.xs.map(x=>x.l.id),kk=ids.join('+');nuevo.set(kk,{ids,g})}
  const antes=[...act.values()];
  for(const [kk,d] of act)if(!nuevo.has(kk)||nuevo.get(kk).g.xs.some(x=>x.l.mod!==d.mods[x.l.id])||d.sel!==(d.ids.length===1&&d.ids[0]===elegido)){act.delete(kk);if(nuevo.has(kk)){d.el.remove();nuevo.get(kk).mismo=1}else{d.el.dataset.va=1;d.el.classList.add('va');setTimeout(()=>d.el.remove(),320)}}
  for(const [kk,{ids,g,mismo}] of nuevo){if(act.has(kk))continue;const si=g.xs.filter(x=>!x.l.plan),holo=!si.length,xs=holo?g.xs:si,a=xs[holo?0:xs.length-1].l,n=xs.length,mas=!holo&&si.length<g.xs.length,c=cat(a.cat),b=document.createElement('button');b.type='button';b.dataset.k=kk;b.tabIndex=-1;
    const sel=ids.length===1&&ids[0]===elegido;b.className='pin'+(n>1?' grupo':'')+(sel?' sel':'')+(holo?' holo':'');b.style.setProperty('--c',holo?HOLO:c.c);b.setAttribute('aria-label',n>1?`${n} lugares${holo?' para ir':''}`:holo?`${a.nombre}, para ir`:a.nombre);
    b.innerHTML=`<span class="m">${holo?'<span class="haz"></span>':''}<span class="tallo"></span><span class="cara">${cara(a)}</span>${n>1?`<span class="cara b">${cara(xs[holo?1:xs.length-2].l)}</span><b class="n">${n}</b>`:`<span class="chapa">${ico(c.i,13)}</span><span class="rot">${esc(a.nombre)}</span>`}${mas?`<span class="hb">${ico('viene',14)}</span>`:''}${holo&&sel?'<span class="radar"><i></i><i></i></span>':''}</span>`;
    const v=ids.length>1,ll=v?desmerc(g.cx,g.cy):[a.lng,a.lat],d={el:b,ids,p:v?punto(...ll):g.xs[0].p,mods:Object.fromEntries(g.xs.map(x=>[x.l.id,x.l.mod])),sel,z:0};
    /* sale desde donde estaba su grupo */
    if(!mismo){const o=antes.find(q=>q.ids.some(i=>ids.includes(i))),m=b.firstElementChild,s0=o&&pantalla(o.p),s1=pantalla(d.p);m.style.transition='none';m.style.transform=s0&&s1&&s0.on>.3?`translate(${s0.x-s1.x}px,${s0.y-s1.y}px) scale(.55)`:'scale(0)';m.style.opacity=o?1:0;requestAnimationFrame(()=>requestAnimationFrame(()=>{m.style.transition='';m.style.transform='';m.style.opacity=''}))}
    act.set(kk,d);cont.append(b)}
  cuadroPines()}
let alto=-1;
export function cuadroPines(){if(!cont)return;if(!oculto)agrupar(false);const z=M.map.getZoom(),h=Math.round(Math.max(5,Math.min(30,(z-5)*3.1)));if(h!==alto){alto=h;cont.style.setProperty('--alto',h+'px');cont.classList.toggle('cerca',z>13.6);cont.classList.toggle('lejos',z<5)}
  for(const d of act.values()){const s=pantalla(d.p);if(!s)continue;const on=s.on>.12?1:0;if(on!==d.on){d.on=on;d.el.classList.toggle('atras',!on)}if(!on)continue;
    d.el.style.transform=`translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0)`;const zi=d.sel?9999:Math.max(1,Math.round(s.y));if(Math.abs(zi-d.z)>3){d.z=zi;d.el.style.zIndex=zi}}}
/* efecto al encender un lugar nuevo */
export function onda(l,color){const s=pantalla(punto(l.lng,l.lat));if(!s)return;const o=document.createElement('div');o.className='onda';o.style.setProperty('--c',color);o.innerHTML='<i></i><i></i><i></i>';const p=punto(l.lng,l.lat);cont.append(o);let on=true;const f=()=>{if(!on)return;const q=pantalla(p);o.style.transform=`translate3d(${q.x}px,${q.y}px,0)`;requestAnimationFrame(f)};f();setTimeout(()=>{on=false;o.remove()},2600)}
