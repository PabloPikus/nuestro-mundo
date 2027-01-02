/* Arcos de luz entre lugares, dibujados en WebGL sobre el globo y sobre la ciudad.
   Las posiciones se calculan en la CPU con doble precisión: así no tiemblan de cerca. */
import {recorte,visible,vec,merc,circulo,distancia,Ojo} from './mapa.js';
const VS=`#version 300 es
in vec4 a_p;in vec4 a_d;in vec4 a_c;out vec4 v_d;out vec4 v_c;void main(){gl_Position=a_p;v_d=a_d;v_c=a_c;}`;
const FS=`#version 300 es
precision highp float;in vec4 v_d;in vec4 v_c;uniform float u_t;out vec4 o;
void main(){float d=abs(v_d.x);float w=v_d.w;float nucleo=smoothstep(w+.10,w-.04,d);float halo=pow(max(0.,1.-d),2.4);
float a=v_d.z;float pulso=u_t<0.?0.:pow(max(0.,1.-abs(fract(v_d.y*1.-u_t)-.5)*2.6),6.);
float raya=v_c.a>1.5?smoothstep(.30,.24,abs(fract(v_d.y)-.5)):1.,ca=min(v_c.a,1.);
vec3 c=mix(v_c.rgb,vec3(1.),nucleo*(.35+.5*pulso));float al=(nucleo*(.78+.22*pulso)*raya+halo*(.34+.5*pulso)*(.45+.55*raya))*a*ca;o=vec4(c*al,al);}`;
const MAX=260*52;
export class Arcos{
  constructor(mirar){const S=this;this.l=[];this.flujo=-1;this.buf=new Float32Array(MAX*2*12);this.alfa=1;
    this.capa={id:'arcos',type:'custom',renderingMode:'2d',
      onAdd(map,gl){S.map=map;S.armar(gl)},
      render(gl,a){mirar(a);S.dibujar(gl);if(S.alDibujar)S.alDibujar()}}}
  armar(gl){const c=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x},p=this.p=gl.createProgram();
    gl.attachShader(p,c(gl.VERTEX_SHADER,VS));gl.attachShader(p,c(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);this.ut=gl.getUniformLocation(p,'u_t');
    this.vb=gl.createBuffer();this.ib=gl.createBuffer();this.va=gl.createVertexArray();gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,this.buf.byteLength,gl.DYNAMIC_DRAW);
    ['a_p','a_d','a_c'].forEach((n,i)=>{const k=gl.getAttribLocation(p,n);gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,4,gl.FLOAT,false,48,i*16)});
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bindVertexArray(null);this.ni=0}
  /* un arco: a y b con lng y lat; h: altura máxima en metros */
  static crear(a,b,o={}){const d=distancia(a,b),n=o.n||(d<3e3?40:Math.min(120,Math.round(72+d/4e4))),h=o.h??altura(d),f=circulo(a,b),P=[];
    /* más puntos cerca de las puntas, que es donde la cámara los ve de cerca */
    for(let i=0;i<=n;i++){const t=(1-Math.cos(Math.PI*i/n))/2,g=i===0?a:i===n?b:f(t),s=4*t*(1-t);P.push({v:vec(g.lng,g.lat),m:merc(g.lng,g.lat),a:h*Math.pow(s,.82)+(o.piso||0),t})}
    return {P,n,d,h,punta:Math.max(7,Math.min(32,6+d/2.7e5)),ancho:1.5,halo:11,color:[1,.62,.6],alfa:.6,desde:0,hasta:1,cola:0,a,b,...o}}
  en(arco,t){ // punto y altura en la fracción t
    t=Math.max(0,Math.min(1,t));const i=Math.max(0,Math.min(arco.n-1,Math.floor(Math.acos(1-2*t)/Math.PI*arco.n))),p=arco.P[i],q=arco.P[i+1],k=Math.max(0,Math.min(1,(t-p.t)/(q.t-p.t||1))),v=[0,1,2].map(j=>p.v[j]+(q.v[j]-p.v[j])*k),l=Math.hypot(...v);let mx=q.m[0];if(mx-p.m[0]>.5)mx-=1;else if(mx-p.m[0]<-.5)mx+=1;
    return {v:v.map(z=>z/l),m:[p.m[0]+(mx-p.m[0])*k,p.m[1]+(q.m[1]-p.m[1])*k],a:p.a+(q.a-p.a)*k}}
  dibujar(gl){const B=this.buf,W=Ojo.w,H=Ojo.h,I=[];let nv=0;if(!this.l.length||!Ojo.m)return;
    const c=[0,0,0,0];
    for(const A of this.l){if(A.alfa<=.003||nv+2*A.n+8>MAX*2)continue;
      const t0=A.desde,t1=A.hasta;if(t1<=t0)continue;const Q=[];
      const mete=(v,mx,my,al,t)=>{recorte(v,mx,my,al,c);if(c[3]<=1e-7){Q.push(null);return}
        let f=visible(v,al);if(A.cola)f*=Math.min(1,Math.max(0,1-(t1-t)/A.cola))**1.3*.85+.15*(A.resto??1);
        f*=Math.min(1,t*A.punta+.15)*(t1>=1?Math.min(1,(1-t)*A.punta+.15):1);Q.push([c[0],c[1],c[2],c[3],c[0]/c[3]*W/2,c[1]/c[3]*H/2,t,f])};
      const e=(x)=>{const q=this.en(A,x);mete(q.v,q.m[0],q.m[1],q.a,x)};
      if(t0>0)e(t0);for(const p of A.P)if(p.t>=t0&&p.t<=t1)mete(p.v,p.m[0],p.m[1],p.a,p.t);if(t1<1)e(t1);
      const an=A.halo,w=A.ancho/A.halo;let prev=-1;
      for(let i=0;i<Q.length;i++){const q=Q[i];if(!q){prev=-1;continue}const l=Q[i-1]||q,r=Q[i+1]||q;let dx=r[4]-l[4],dy=r[5]-l[5];const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;
        const ox=-dy*an/W*2*q[3],oy=dx*an/H*2*q[3],b=nv*12;
        for(let s=0;s<2;s++){const k=s?1:-1,z=b+s*12;B[z]=q[0]+ox*k;B[z+1]=q[1]+oy*k;B[z+2]=0;B[z+3]=q[3];B[z+4]=k;B[z+5]=q[6]*(A.puntos||A.ciclos||1)+(A.fase||0);B[z+6]=q[7]*A.alfa*this.alfa;B[z+7]=w;B[z+8]=A.color[0];B[z+9]=A.color[1];B[z+10]=A.color[2];B[z+11]=A.puntos?2:1}
        if(prev>=0)I.push(prev,prev+1,nv,prev+1,nv+1,nv);prev=nv;nv+=2}}
    if(!I.length)return;
    gl.useProgram(this.p);gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,B.subarray(0,nv*12));gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),gl.DYNAMIC_DRAW);
    gl.uniform1f(this.ut,this.flujo);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_INT,0);gl.bindVertexArray(null)}
}
/* cortos: saltan por encima de los edificios; largos: se despegan del planeta */
export const altura=d=>d<2e5?Math.max(90,d*.24):Math.min(1.5e6,4.8e4+(d-2e5)*.155);
