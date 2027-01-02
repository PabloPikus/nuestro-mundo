/* Dibuja el cielo en WebGL: el fondo con la Vía Láctea y el resplandor del horizonte, las líneas de las
   constelaciones, las estrellas, los planetas y la Luna con su fase. Va detrás del mapa: la ciudad lo tapa como en la realidad. */
const CAB='#version 300 es\nprecision highp float;\n';
const V_FONDO=CAB+`in vec2 a_p;out vec2 q;void main(){q=a_p;gl_Position=vec4(a_p,0.,1.);}`;
const F_FONDO=CAB+`in vec2 q;out vec4 o;uniform mat3 u_v,u_m;uniform vec2 u_t;uniform vec3 u_sol,u_luna,u_ciu;uniform float u_sa,u_luz,u_ck,u_on;uniform sampler2D u_via,u_rui;
float ruido(vec3 d){vec3 w=abs(d);w*=w*w;w/=w.x+w.y+w.z;vec3 p=d*1.35;float a=0.,k=.5;for(int i=0;i<4;i++){a+=k*(texture(u_rui,p.yz).r*w.x+texture(u_rui,p.zx).r*w.y+texture(u_rui,p.xy).r*w.z);p=p*2.17+.37;k*=.56;}return a/1.02;}
void main(){vec3 d=normalize(u_v[0]*q.x*u_t.x+u_v[1]*q.y*u_t.y+u_v[2]),e=d*u_m;float h=max(d.z,0.);
 vec3 c=mix(vec3(.088,.118,.282),vec3(.034,.050,.155),smoothstep(0.,.36,h));c=mix(c,vec3(.013,.020,.072),smoothstep(.22,1.,h));
 float dia=smoothstep(-15.,-3.,u_sa),m=texture(u_via,vec2(atan(e.y,e.x)/6.2831853,acos(clamp(e.z,-1.,1.))/3.14159265)).r,r=ruido(e);
 m*=.30+1.5*smoothstep(.30,.74,r);vec3 via=mix(vec3(.50,.58,.95),vec3(1.,.86,.80),smoothstep(.25,.95,m));
 c+=via*m*.46*u_on*(1.-dia)*(1.-.62*u_luz)*smoothstep(.0,.20,h);
 c+=vec3(.040,.040,.075)*(r-.5)*smoothstep(0.,.3,h)*u_on;
 c+=u_ciu*u_ck*(exp(-h*17.)*.19+exp(-h*5.)*.075);
 float g=max(dot(d,u_luna),0.);c+=vec3(.030,.046,.095)*u_luz*(.5+.5*h);c+=vec3(.80,.86,1.)*u_luz*(pow(g,26.)*.075+pow(g,260.)*.16+pow(g,2600.)*.34);
 if(u_sa>-18.){float t=smoothstep(-18.,-1.,u_sa),z=pow(.5+.5*dot(normalize(d.xy+1e-5),normalize(u_sol.xy+1e-5)),2.);
  c=mix(c,mix(vec3(.47,.62,.92),vec3(.12,.25,.62),smoothstep(0.,.8,h)),smoothstep(-9.,3.,u_sa)*.92);
  c+=t*(1.-.45*smoothstep(-5.,4.,u_sa))*z*(vec3(1.,.47,.24)*exp(-h*(13.-6.*t))*.95+vec3(.78,.30,.46)*exp(-h*5.)*.34);}
 if(d.z<0.){float k=smoothstep(0.,.10,-d.z);c=mix(c,vec3(.032,.046,.125),k);}
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/190.;o=vec4(c,1.);}`;
const V_EST=CAB+`in vec3 a_d;in vec4 a_c;in float a_k;out vec3 v_c;out vec4 v_f;uniform mat3 u_v,u_m;uniform vec2 u_t;uniform float u_px,u_lim,u_s,u_tit,u_esc,u_fijo;
void main(){vec3 w=u_m*a_d,c=w*u_v;float s=w.z,mg=a_c.a+min(2.6,.17*(1./max(s+.02,.045)-1.)),vis=smoothstep(u_lim+.55,u_lim-.75,mg)*smoothstep(-.004,.012,s);
 float tw=1.+u_tit*(.10+.55*pow(1.-clamp(s,0.,1.),5.))*sin(u_s*(2.4+5.*a_k)+a_k*611.)*(1.-u_fijo);
 float R=clamp(.86*pow(1.34,3.9-mg),.72,5.4)*u_px*pow(u_esc,.45),A=clamp(1.2*pow(10.,-.20*(mg-3.3)),.10,1.)*vis*tw,br=smoothstep(3.7,-.3,mg);
 float P=mix(3.2,8.5,br);gl_PointSize=A<.01?0.:R*2.*P;v_f=vec4(P,A,br,u_fijo);v_c=mix(a_c.rgb,a_c.rgb*vec3(1.+.18*(tw-1.),1.,1.-.25*(tw-1.)),1.);gl_Position=A<.01?vec4(2.,2.,0.,1.):vec4(c.x/u_t.x,c.y/u_t.y,0.,c.z);}`;
const F_EST=CAB+`in vec3 v_c;in vec4 v_f;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float n=r*v_f.x,b=1.-r;
 float nuc=mix(exp(-n*n*1.15),smoothstep(1.45,.75,n),v_f.w*.75),hal=b*b*b*(.10+.42*v_f.z),esp=(1.-v_f.w)*v_f.z*b*b*(exp(-abs(p.x)*v_f.x*3.4)+exp(-abs(p.y)*v_f.x*3.4))*.34;
 o=vec4((mix(v_c,vec3(1.),nuc*.62)*nuc+v_c*(hal+esp))*v_f.y,0.);}`;
const V_LIN=CAB+`in vec3 a_a,a_b;in vec4 a_o;out vec2 v_d;uniform mat3 u_v,u_m;uniform vec2 u_t,u_res;uniform float u_w,u_k,u_px;
void main(){vec3 wa=u_m*a_a,wb=u_m*a_b,A=wa*u_v,B=wb*u_v;float f=clamp((u_k-a_o.x)/(a_o.y-a_o.x),0.,1.);B=mix(A,B,f);gl_Position=vec4(2.,2.,0.,1.);v_d=vec2(0.);
 if(f<=0.||A.z<.03&&B.z<.03)return;if(A.z<.03)A=mix(A,B,(.03-A.z)/(B.z-A.z));if(B.z<.03)B=mix(B,A,(.03-B.z)/(A.z-B.z));
 vec2 a=A.xy/A.z/u_t*u_res*.5,b=B.xy/B.z/u_t*u_res*.5,d=b-a;float l=length(d);if(l<1.)return;d/=l;float g=min(l*.2,6.*u_px);a+=d*g;if(f>=1.)b-=d*g;
 float s=(gl_VertexID&1)==0?-1.:1.,w=u_w*a_o.z+1.;vec2 p=(gl_VertexID<2?a:b)+vec2(-d.y,d.x)*s*w;v_d=vec2(s*w,smoothstep(-.01,.07,min(wa.z,wb.z))*a_o.w);gl_Position=vec4(p/(u_res*.5),0.,1.);}`;
const F_LIN=CAB+`in vec2 v_d;out vec4 o;uniform float u_w,u_a;void main(){float a=smoothstep(u_w+1.,u_w-.5,abs(v_d.x))*v_d.y*u_a;o=vec4(vec3(.56,.76,1.)*a,0.);}`;
const V_LUN=CAB+`in vec2 a_p;out vec2 q;uniform vec2 u_c,u_r;void main(){q=a_p*1.06;gl_Position=vec4(u_c+a_p*u_r*1.06,0.,1.);}`;
const F_LUN=CAB+`in vec2 q;out vec4 o;uniform sampler2D u_tx;uniform vec3 u_l;uniform vec2 u_n;uniform float u_a,u_px,u_dia;
void main(){float r2=dot(q,q);if(r2>1.12)discard;float r=sqrt(r2),al=smoothstep(1.+1.2/u_px,1.-1.2/u_px,r);vec3 n=vec3(q,sqrt(max(0.,1.-r2)));
 vec2 t=vec2(q.x*u_n.y-q.y*u_n.x,dot(q,u_n));vec3 x=texture(u_tx,vec2(.5+.5*t.x,.5-.5*t.y)).rgb;
 float m0=max(dot(n,u_l),0.),s=2.*m0/(m0+n.z+.02);s=smoothstep(0.,.16,m0)*mix(s,1.,.35);vec3 c=x*(vec3(1.06,1.02,.95)*s+vec3(.050,.066,.115)*(1.-s));
 float a=al*u_a*mix(1.,clamp(s*1.3,0.,1.),u_dia);o=vec4(c*a,a);}`;

/* color de cada estrella según su temperatura */
const color=bv=>{const t=4600*(1/(.92*bv+1.7)+1/(.92*bv+.62))/100,l=x=>Math.max(0,Math.min(255,x))/255;let r=t<=66?255:329.7*Math.pow(t-60,-.1332),g=t<=66?99.47*Math.log(t)-161.1:288.1*Math.pow(t-60,-.0755),b=t>=66?255:t<=19?0:138.5*Math.log(t-10)-305;const m=x=>.36+.64*l(x);return [m(r),m(g),m(b)]};
const R=Math.PI/180,vec=(ra,de)=>{const a=ra*R,d=de*R,c=Math.cos(d);return [c*Math.cos(a),c*Math.sin(a),Math.sin(d)]};

export class Lienzo{
  constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)throw Error('sin webgl2');
    const P=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return {p,u}};
    this.fondo=P(V_FONDO,F_FONDO);this.est=P(V_EST,F_EST);this.lin=P(V_LIN,F_LIN);this.lun=P(V_LUN,F_LUN);
    this.q=this.malla(this.fondo.p,[['a_p',2]],new Float32Array([-1,-1,1,-1,-1,1,1,1]));this.q2=this.malla(this.lun.p,[['a_p',2]],new Float32Array([-1,-1,1,-1,-1,1,1,1]));
    /* textura de ruido que se repite sin que se note, para las nubes de la Vía Láctea */
    const n=128,g=16,z=new Uint8Array(n*n);let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647,G=Array.from({length:g*g},r),su=t=>t*t*(3-2*t);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=x/n*g,b=y/n*g,i=a|0,j=b|0,f=su(a-i),h=su(b-j),v=(p,q)=>G[((q+g)%g)*g+(p+g)%g];z[y*n+x]=255*((v(i,j)*(1-f)+v(i+1,j)*f)*(1-h)+(v(i,j+1)*(1-f)+v(i+1,j+1)*f)*h)}
    this.rui=this.tex(t=>gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,n,n,0,gl.RED,gl.UNSIGNED_BYTE,z),gl.REPEAT);this.via=this.luna=null}
  tex(pone,wrap){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);pone(t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap||gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap===gl.REPEAT?gl.REPEAT:gl.CLAMP_TO_EDGE);return t}
  imagen(im,wrapS){const gl=this.gl,t=this.tex(()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im));if(wrapS)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);return t}
  malla(p,at,datos,divisor=0){const gl=this.gl,va=gl.createVertexArray(),b=gl.createBuffer(),paso=at.reduce((s,a)=>s+a[1],0)*4;gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,datos,divisor||datos.length<200?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);let o=0;for(const [n,c] of at){const k=gl.getAttribLocation(p,n);if(k>=0){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,c,gl.FLOAT,false,paso,o);if(divisor)gl.vertexAttribDivisor(k,divisor)}o+=c*4}gl.bindVertexArray(null);return {va,b,n:datos.length*4/paso}}
  /* E: {n,ra,de,mag,bv}; D: dibujos; via y luna: imágenes */
  cargar({E,D,via,luna}){const A=new Float32Array(E.n*8);for(let i=0;i<E.n;i++){const v=vec(E.ra[i],E.de[i]),c=color(E.bv[i]);A.set([...v,...c,E.mag[i],((i*7919)%1009)/1009],i*8)}
    this.ne=this.malla(this.est.p,[['a_d',3],['a_c',4],['a_k',1]],A);this.np=this.malla(this.est.p,[['a_d',3],['a_c',4],['a_k',1]],new Float32Array(5*8));
    const L=[];for(const d of D){let n=0;const tot=d[5].reduce((s,l)=>s+l.length/2-1,0),peso=d[0]==='Cru'?1:d[2]===1?.74:d[2]===2?.6:.42;for(const l of d[5])for(let i=0;i+3<l.length;i+=2){L.push(...vec(l[i]/100,l[i+1]/100),...vec(l[i+2]/100,l[i+3]/100),n/tot*.72,n/tot*.72+.28,d[0]==='Cru'?1.25:1,peso);n++}}
    this.nl=this.malla(this.lin.p,[['a_a',3],['a_b',3],['a_o',4]],new Float32Array(L),1);this.via=this.imagen(via,true);this.luna=this.imagen(luna)}
  medir(w,h,px){const W=Math.round(w*px),H=Math.round(h*px);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}this.px=px}
  /* o: {v: cámara (derecha, arriba, adelante), t: [tan x, tan y], c: lo que hay en el cielo, ciudad, kc, on, lim, lineas, s, tit, esc, luna:{x,y,r,norte,luz}} */
  dibujar(o){const gl=this.gl,W=this.cv.width,H=this.cv.height,c=o.c,M=new Float32Array(c.m),Vv=new Float32Array(o.v.flat());if(gl.isContextLost()||!this.ne)return;gl.viewport(0,0,W,H);gl.disable(gl.BLEND);
    const usa=(p,m)=>{gl.useProgram(p.p);p.u.u_v&&gl.uniformMatrix3fv(p.u.u_v,false,Vv);p.u.u_m&&gl.uniformMatrix3fv(p.u.u_m,false,m);p.u.u_t&&gl.uniform2f(p.u.u_t,...o.t);return p.u},tx=(u,t,k)=>{gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,k)};
    let u=usa(this.fondo,M);const brillo=c.luna.alt>-1?c.luna.luz**1.6*Math.min(1,(c.luna.alt+1)/12):0;gl.uniform3f(u.u_sol,...c.sol.v);gl.uniform3f(u.u_luna,...c.luna.v);gl.uniform3f(u.u_ciu,...o.ciudad);gl.uniform1f(u.u_sa,c.sol.alt);gl.uniform1f(u.u_luz,brillo*o.on);gl.uniform1f(u.u_ck,o.kc);gl.uniform1f(u.u_on,o.on);tx(u.u_via,this.via,0);tx(u.u_rui,this.rui,1);
    gl.bindVertexArray(this.q.va);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    const cla=Math.max(0,Math.min(1,(c.sol.alt+15)/11)),lim=Math.min(o.lim,6.7-7.6*cla*cla*(3-2*cla)-.5*brillo);
    if(o.lineas>.01&&cla<1){u=usa(this.lin,M);gl.uniform2f(u.u_res,W,H);gl.uniform1f(u.u_w,.42*this.px);gl.uniform1f(u.u_k,o.lineas);gl.uniform1f(u.u_px,this.px);gl.uniform1f(u.u_a,.40*(1-cla)*o.la);gl.bindVertexArray(this.nl.va);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.nl.n)}
    u=usa(this.est,M);gl.uniform1f(u.u_px,this.px);gl.uniform1f(u.u_lim,lim);gl.uniform1f(u.u_s,o.s);gl.uniform1f(u.u_tit,o.tit);gl.uniform1f(u.u_esc,o.esc);gl.uniform1f(u.u_fijo,0);gl.bindVertexArray(this.ne.va);gl.drawArrays(gl.POINTS,0,this.ne.n);
    /* planetas: no titilan */
    const P=new Float32Array(40),hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);c.planetas.forEach((p,i)=>P.set([...p.v,...hx(p.c),p.mag-.5,0],i*8));gl.bindVertexArray(this.np.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.np.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,P);gl.uniformMatrix3fv(u.u_m,false,new Float32Array([1,0,0,0,1,0,0,0,1]));gl.uniform1f(u.u_lim,Math.min(o.lim,3.2-6.5*cla*cla));gl.uniform1f(u.u_fijo,1);gl.drawArrays(gl.POINTS,0,5);
    const L=o.luna;if(L&&L.a>.01){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);u=usa(this.lun,M);gl.uniform2f(u.u_c,L.x,L.y);gl.uniform2f(u.u_r,L.r*this.px*2/W,L.r*this.px*2/H);gl.uniform3f(u.u_l,...L.luz);gl.uniform2f(u.u_n,...L.norte);gl.uniform1f(u.u_a,L.a);gl.uniform1f(u.u_px,L.r*this.px);gl.uniform1f(u.u_dia,cla);tx(u.u_tx,this.luna,0);gl.bindVertexArray(this.q2.va);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    gl.bindVertexArray(null)}
  soltar(){const x=this.gl.getExtension('WEBGL_lose_context');x&&x.loseContext()}
}
