/* Hoja que sube desde abajo en el celular (se arrastra con el dedo) y queda como panel en la computadora. */
import {$,ANCHO} from './base.js';
export class Hoja{
  /* el: el panel. cuerpo: lo que hace scroll. altos: [medio, alto] como fracción de la pantalla */
  constructor(el,{altos=[.58,.93],alCerrar,alMover}={}){this.el=el;this.altos=altos;this.alCerrar=alCerrar;this.alMover=alMover||(()=>{});this.p=0;this.abierta=false;this.gestos()}
  get cuerpo(){return $('.cuerpo',this.el)||this.el}
  px(i){return Math.round(innerHeight*this.altos[i])}
  abrir(i=0){this.abierta=true;this.i=i;this.el.hidden=false;this.el.style.height=this.px(this.altos.length-1)+'px';void this.el.offsetHeight;this.el.classList.add('on');this.ir(i)}
  ir(i){this.i=i;this.y=this.px(this.altos.length-1)-this.px(i);this.el.style.transition='';this.el.style.setProperty('--y',ANCHO.matches?'0px':this.y+'px');this.el.classList.toggle('alta',i===this.altos.length-1);this.alMover(i)}
  cerrar(avisar=true){if(!this.abierta)return;this.abierta=false;this.el.classList.remove('on','alta');this.el.style.transition='';this.el.style.setProperty('--y','110%');setTimeout(()=>{if(!this.abierta)this.el.hidden=true},380);if(avisar&&this.alCerrar)this.alCerrar()}
  ajustar(){if(this.abierta){this.el.style.height=this.px(this.altos.length-1)+'px';this.ir(this.i)}}
  gestos(){let g=null;const el=this.el;
    el.addEventListener('touchstart',e=>{if(ANCHO.matches||e.touches.length>1||!this.abierta)return;const t=e.touches[0],c=this.cuerpo;g={y:t.clientY,x:t.clientX,y0:this.y,t:e.timeStamp,ly:t.clientY,lt:e.timeStamp,v:0,dentro:c.contains(e.target),modo:'',st:c.scrollTop,fijo:e.target.closest('input,textarea,select,[data-nodrag]')}},{passive:true});
    el.addEventListener('touchmove',e=>{if(!g)return;const t=e.touches[0],dy=t.clientY-g.y,dx=t.clientX-g.x;
      if(!g.modo){if(Math.hypot(dx,dy)<7)return;if(Math.abs(dx)>Math.abs(dy)*1.1||g.fijo){g=null;return}
        const arriba=this.i===this.altos.length-1;g.modo=g.dentro&&arriba&&(dy<0||g.st>0)?'scroll':'mover';if(g.modo==='scroll'){g=null;return}g.y=t.clientY;el.style.transition='none'}
      if(e.cancelable)e.preventDefault();const y=Math.max(-14,g.y0+t.clientY-g.y);this.y=y;el.style.setProperty('--y',y+'px');const dt=Math.max(1,e.timeStamp-g.lt);g.v=.6*g.v+.4*(t.clientY-g.ly)/dt;g.ly=t.clientY;g.lt=e.timeStamp},{passive:false});
    const fin=()=>{if(!g||!g.modo){g=null;return}const H=this.px(this.altos.length-1),y=this.y+g.v*160,ps=this.altos.map((_,i)=>H-this.px(i));let m=0;ps.forEach((p,i)=>{if(Math.abs(p-y)<Math.abs(ps[m]-y))m=i});const baja=y>ps[0]+Math.min(130,this.px(0)*.35);g=null;if(baja&&this.alCerrar)this.cerrar();else this.ir(m)};
    el.addEventListener('touchend',fin);el.addEventListener('touchcancel',fin);
    el.addEventListener('click',e=>{if(e.target.closest('.asa')&&!ANCHO.matches)this.ir(this.i===this.altos.length-1?0:this.altos.length-1)})}
}
