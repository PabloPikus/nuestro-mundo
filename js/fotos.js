/* Fotos: se achican en el celular antes de guardarse, y de ellas se lee la fecha y, si está, el lugar. */
const LADO=1800,MINI=168;
/* fecha y ubicación que la cámara guarda dentro del JPEG (EXIF) */
export async function datosFoto(file){const o={};try{const b=new DataView(await file.slice(0,262144).arrayBuffer());if(b.getUint16(0)!==0xFFD8)return o;let p=2;
  while(p<b.byteLength-4){const m=b.getUint16(p),l=b.getUint16(p+2);if(m===0xFFE1&&b.getUint32(p+4)===0x45786966){const t=p+10,le=b.getUint16(t)===0x4949,u2=x=>b.getUint16(t+x,le),u4=x=>b.getUint32(t+x,le);
      const txt=(x,n)=>{let s='';for(let i=0;i<n-1;i++)s+=String.fromCharCode(b.getUint8(t+x+i));return s},rac=x=>u4(x)/(u4(x+4)||1),dir=x=>{const r={};for(let i=0,n=u2(x);i<n;i++){const e=x+2+i*12;r[u2(e)]={tipo:u2(e+2),n:u4(e+4),v:e+8}}return r};
      const d0=dir(u4(4));if(d0[0x8769]){const d=dir(u4(d0[0x8769].v)),f=d[0x9003]||d[0x9004];if(f){const s=txt(u4(f.v),f.n),k=/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(s);if(k&&+k[1]>1990){o.fecha=`${k[1]}-${k[2]}-${k[3]}`;o.hora=`${k[4]}:${k[5]}`}}}
      if(d0[0x8825]){const g=dir(u4(d0[0x8825].v));if(g[2]&&g[4]){const gr=(e,ref)=>{const x=u4(e.v),s=String.fromCharCode(b.getUint8(t+ref.v));return (rac(x)+rac(x+8)/60+rac(x+16)/3600)*(/[SW]/.test(s)?-1:1)},la=gr(g[2],g[1]),lo=gr(g[4],g[3]);if(isFinite(la)&&isFinite(lo)&&(la||lo)&&Math.abs(la)<=90&&Math.abs(lo)<=180){o.lat=la;o.lng=lo}}}
      return o}
    if((m&0xFF00)!==0xFF00)break;p+=2+l}}catch(e){}return o}
const aBlob=(c,q)=>new Promise((r,x)=>c.toBlob(b=>b?r(b):x(Error('No se pudo preparar la foto')),'image/jpeg',q));
async function abrir(file){const u=URL.createObjectURL(file);try{const i=new Image();i.decoding='async';i.src=u;await i.decode();return i}catch(e){throw Error(/hei[cf]/i.test(file.type+file.name)?'Este navegador no puede abrir fotos HEIC. Probá desde el iPhone o pasala a JPG.':'No pude abrir esa foto. Probá con otra.')}finally{setTimeout(()=>URL.revokeObjectURL(u),4000)}}
export async function preparar(file){const d=await datosFoto(file),im=await abrir(file),W=im.naturalWidth,H=im.naturalHeight,k=Math.min(1,LADO/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k);
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,h);const blob=await aBlob(c,.84);
  const m=document.createElement('canvas'),l=Math.min(W,H);m.width=m.height=MINI;const y=m.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(im,(W-l)/2,(H-l)*(H>W?.36:.5),l,l,0,0,MINI,MINI);const th=m.toDataURL('image/jpeg',.66);
  c.width=c.height=0;return {blob,w,h,th,datos:d}}
