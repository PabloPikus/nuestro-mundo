/* Piezas chicas que usa toda la app: selectores, textos, fechas, avisos. */
import {UI,CAT} from './iconos.js';
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
/* todo texto que escribe una persona o que llega de afuera pasa por acá antes de entrar en la página */
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const nodo=html=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
export const ico=(n,t=22,k='')=>`<svg class="ico ${k}" width="${t}" height="${t}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${UI[n]||CAT[n]||''}"/></svg>`;
export const LS={get(k,d=null){try{const v=localStorage.getItem('nm.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('nm.'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('nm.'+k)}catch(e){}}};
/* La dirección que muestra el navegador. En el iPhone, mientras falte agregarla a inicio, lleva la conexión adentro: ver «direccion» en ajustes.js. */
export const DIR={lleva:''},dir=h=>DIR.lleva||h;
export const uid=()=>{const a=crypto.getRandomValues(new Uint8Array(9));return Date.now().toString(36)+[...a].map(x=>(x%36).toString(36)).join('')};
export const espera=ms=>new Promise(r=>setTimeout(r,ms));
export const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
export const INSTALADA=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
export const ANCHO=matchMedia('(min-width:960px),(orientation:landscape) and (max-height:500px) and (min-width:640px)');
/* celular acostado: los paneles son más angostos */
export const BAJA=()=>ANCHO.matches&&innerWidth<960;
export const toque=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};

/* ---------- fechas: siempre del lugar donde está el celular, nunca en UTC ---------- */
const dos=n=>String(n).padStart(2,'0');
export const iso=d=>`${d.getFullYear()}-${dos(d.getMonth()+1)}-${dos(d.getDate())}`;
export const hoy=()=>iso(new Date());
export const aFecha=s=>{const [a,m,d]=String(s).split('-').map(Number);return new Date(a,(m||1)-1,d||1)};
const fmt=o=>{const f=new Intl.DateTimeFormat('es-AR',o);return s=>s?f.format(aFecha(s)):''};
export const fechaLarga=(()=>{const f=fmt({weekday:'long',day:'numeric',month:'long',year:'numeric'});return s=>f(s).replace(',','')})();
export const fechaMedia=(()=>{const f=fmt({weekday:'long',day:'numeric',month:'long'});return s=>f(s).replace(',','')})();
export const fechaCorta=(()=>{const f=fmt({day:'numeric',month:'short'}),g=fmt({day:'numeric',month:'short',year:'numeric'});return s=>!s?'':(s.slice(0,4)===hoy().slice(0,4)||Math.abs(aFecha(s)-Date.now())<200*864e5?f(s):g(s)).replace(/\./g,'').replace(/ de /g,' ')})();
export const mesAnio=(()=>{const f=fmt({month:'long',year:'numeric'});return s=>{const t=f(s).replace(' de ',' ');return t[0].toUpperCase()+t.slice(1)}})();
export const diasEntre=(a,b)=>Math.round((aFecha(b)-aFecha(a))/864e5);
/* cuánto falta: [número, palabra] para mostrarlo en grande, y en un renglón */
export const falta=s=>{if(!s)return null;const n=diasEntre(hoy(),s);return {n,t:n<0?'¿Ya fueron?':n===0?'Es hoy':n===1?'Es mañana':`Faltan ${num(n)} días`}};
export const mayus=s=>s?s[0].toUpperCase()+s.slice(1):s;
export const num=n=>Number(n).toLocaleString('es-AR',{maximumFractionDigits:0});
export const km=m=>m<950?`${Math.max(10,Math.round(m/10)*10)} m`:m<2e4?`${(m/1000).toLocaleString('es-AR',{maximumFractionDigits:1})} km`:`${num(Math.round(m/1000))} km`;
export const plural=(n,a,b)=>`${num(n)} ${n===1?a:b}`;
export const sinTilde=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

/* ---------- avisos ---------- */
let tA=0;
export function aviso(txt,o={}){let a=$('#aviso');clearTimeout(tA);a.innerHTML=`${o.ico?ico(o.ico,20):''}<span>${esc(txt)}</span>${o.accion?`<button type="button">${esc(o.accion)}</button>`:''}`;if(o.accion)$('button',a).onclick=()=>{a.classList.remove('on');o.fn()};a.classList.add('on');tA=setTimeout(()=>a.classList.remove('on'),o.ms||(o.accion?6500:3400))}
export async function copiar(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0;font-size:16px';document.body.append(x);x.select();let k=false;try{k=document.execCommand('copy')}catch(e){}x.remove();return k}}
