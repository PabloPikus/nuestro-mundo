/* Categorías: cada una con su ícono y su color. Las que crean ustedes se guardan junto con los lugares. */
import {S} from './datos.js';
import {ico,esc} from './base.js';
export const BASE=[
  {id:'recital',n:'Recitales',u:'Recital',i:'microphone-stage',c:'#b9a0ff'},
  {id:'gastro',n:'Gastronomía',u:'Gastronomía',i:'fork-knife',c:'#ffad70'},
  {id:'cafe',n:'Cafés',u:'Café',i:'coffee',c:'#e6b68c'},
  {id:'bar',n:'Bares',u:'Bar',i:'martini',c:'#ffd36b'},
  {id:'teatro',n:'Teatros',u:'Teatro',i:'mask-happy',c:'#ff8077'},
  {id:'cine',n:'Cines',u:'Cine',i:'film-slate',c:'#86b6ff'},
  {id:'museo',n:'Museos',u:'Museo',i:'bank',c:'#72d8d0'},
  {id:'estadio',n:'Estadios de fútbol',u:'Estadio de fútbol',i:'soccer-ball',c:'#7ede92'},
  {id:'parque',n:'Parques y naturaleza',u:'Naturaleza',i:'tree',c:'#add975'},
  {id:'playa',n:'Playas',u:'Playa',i:'island',c:'#66cff6'},
  {id:'viaje',n:'Viajes y escapadas',u:'Viaje',i:'suitcase-rolling',c:'#a4baff'},
  {id:'hotel',n:'Hoteles',u:'Hotel',i:'bed',c:'#d0b4ff'},
  {id:'fiesta',n:'Fiestas',u:'Fiesta',i:'confetti',c:'#ff9ad8'},
  {id:'casa',n:'En casa',u:'En casa',i:'house-line',c:'#ffc3aa'},
  {id:'momento',n:'Momentos',u:'Momento',i:'heart',c:'#ff8a8f'},
  {id:'otro',n:'Otros',u:'Otro',i:'star',c:'#bcc8ee'}];
export const COLORES=['#ff8a8f','#ffad70','#ffd36b','#add975','#7ede92','#72d8d0','#66cff6','#86b6ff','#b9a0ff','#ff9ad8','#e6b68c','#bcc8ee'];
export const todas=()=>{const p=(S.meta.cats||[]).filter(c=>!c.x);return [...BASE.slice(0,-1),...p,BASE[BASE.length-1]]};
export const cat=id=>BASE.find(c=>c.id===id)||(S.meta.cats||[]).find(c=>c.id===id)||BASE[BASE.length-1];
export const disco=(id,t=36,k='')=>{const c=cat(id);return `<span class="disco ${k}" style="--c:${c.c};--t:${t}px" title="${esc(c.u||c.n)}">${ico(c.i,Math.round(t*.58))}</span>`};
/* qué categoría sugerir según el tipo de lugar que devuelve el buscador. Solo cuando es claro */
const PISTA={theatre:'teatro',cinema:'cine',museum:'museo',gallery:'museo',arts_centre:'museo',restaurant:'gastro',fast_food:'gastro',food_court:'gastro',ice_cream:'gastro',bbq:'gastro',bakery:'cafe',cafe:'cafe',pastry:'cafe',bar:'bar',pub:'bar',biergarten:'bar',winery:'bar',nightclub:'fiesta',music_venue:'recital',events_venue:'recital',concert_hall:'recital',stadium:'estadio',park:'parque',garden:'parque',nature_reserve:'parque',national_park:'parque',peak:'parque',wood:'parque',viewpoint:'parque',zoo:'parque',beach:'playa',beach_resort:'playa',hotel:'hotel',hostel:'hotel',guest_house:'hotel',motel:'hotel',apartment:'hotel',chalet:'hotel',camp_site:'viaje',city:'viaje',town:'viaje',village:'viaje',island:'viaje',theme_park:'momento'};
/* estadios y clubes donde casi siempre se va a ver música */
const SALAS=/\b(estadio obras|obras sanitarias|luna park|movistar arena|antel arena|estadio malvinas|vorterix|niceto|trastienda|complejo c|c art media|anfiteatro|auditorio)\b/i;
export const sugerir=(tipo,nombre='')=>SALAS.test(nombre)?'recital':PISTA[tipo]||(/\b(caf[eé]|cafeter[ií]a)\b/i.test(nombre)?'cafe':/\bteatro\b/i.test(nombre)?'teatro':/\bmuseo\b/i.test(nombre)?'museo':/\b(parrilla|pizzer[ií]a|restaurante?|bodeg[oó]n|helader[ií]a)\b/i.test(nombre)?'gastro':/\bestadio\b/i.test(nombre)?'estadio':'');
/* tapa dibujada para los lugares que todavía no tienen foto */
export function tapa(id,semilla='',w=640,h=480){const c=cat(id);let s=7;for(const x of String(semilla))s=(s*31+x.charCodeAt(0))%9973;const r=()=>(s=(s*7919+13)%9973)/9973,g='t'+s;
  const px=w*(.62+r()*.2),py=h*(.34+r()*.2),an=Array.from({length:7},(_,i)=>`<circle cx="${px}" cy="${py}" r="${(h*.17)*(i+1)}" stroke-opacity="${.42-.05*i}"/>`).join(''),es=Array.from({length:26},()=>`<circle cx="${(r()*w).toFixed(0)}" cy="${(r()*h).toFixed(0)}" r="${(.6+r()*1.5).toFixed(1)}" fill-opacity="${(.25+r()*.6).toFixed(2)}"/>`).join(''),k=h*.56/256;
  return `<svg class="tapa" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="${g}" cx="${px/w}" cy="${py/h}" r="1"><stop offset="0" stop-color="${c.c}"/><stop offset=".34" stop-color="${c.c}" stop-opacity=".62"/><stop offset="1" stop-color="${c.c}" stop-opacity=".08"/></radialGradient></defs><rect width="${w}" height="${h}" fill="#0d1338"/><rect width="${w}" height="${h}" fill="url(#${g})"/><g fill="none" stroke="#fff" stroke-width="1.2">${an}</g><g fill="#fff">${es}</g><g transform="translate(${w*.5-h*.28} ${h*.47-h*.28}) scale(${k})" fill="#0b1030" fill-opacity=".88"><path d="${/d="([^"]+)"/.exec(ico(c.i))[1]}"/></g></svg>`}
