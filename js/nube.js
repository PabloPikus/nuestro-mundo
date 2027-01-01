/* La copia compartida: un repositorio privado de GitHub. Cada lugar es un archivo y cada foto también,
   así los dos pueden cargar cosas al mismo tiempo sin pisarse. */
const API='https://api.github.com/repos/';
export class ErrorNube extends Error{constructor(tipo,m){super(m);this.tipo=tipo}} // tipo: red | clave | espera | choque | no | otro
const b64=b=>new Promise((r,x)=>{const f=new FileReader();f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=()=>x(f.error);f.readAsDataURL(b)});
export class Nube{
  constructor({repo,token,rama}){this.repo=repo;this.token=token;this.rama=rama||'main';this.etag=''}
  async pedir(ruta,{metodo='GET',cuerpo,acepta='application/vnd.github+json',etag}={}){
    const h={Authorization:'Bearer '+this.token,Accept:acepta,'X-GitHub-Api-Version':'2022-11-28'};if(etag)h['If-None-Match']=etag;if(cuerpo)h['Content-Type']='application/json';
    let r;try{const c=new AbortController(),t=setTimeout(()=>c.abort(),45000);r=await fetch(API+this.repo+ruta,{method:metodo,headers:h,body:cuerpo?JSON.stringify(cuerpo):undefined,cache:'no-store',signal:c.signal});clearTimeout(t)}catch(e){throw new ErrorNube('red','Sin conexión')}
    if(r.ok||r.status===304)return r;
    if(r.status===401)throw new ErrorNube('clave','La clave no es válida o venció');
    if(r.status===429||r.status===403&&(r.headers.get('retry-after')||r.headers.get('x-ratelimit-remaining')==='0'))throw new ErrorNube('espera','GitHub pide esperar un poco');
    if(r.status===403)throw new ErrorNube('clave','La clave no tiene permiso para guardar');
    if(r.status===404)throw new ErrorNube('no','No encontré '+ruta);
    if(r.status===409||r.status===422)throw new ErrorNube('choque','Alguien lo cambió recién');
    throw new ErrorNube('otro','GitHub respondió '+r.status)}
  /* comprueba que la clave abre el repositorio y que puede escribir */
  async probar(){let j;try{j=await (await this.pedir('')).json()}catch(e){if(e.tipo==='no')throw new ErrorNube('clave','La clave no llega al repositorio '+this.repo);throw e}
    if(!j.private)throw new ErrorNube('otro','Ese repositorio es público: las fotos quedarían a la vista. Elegí uno privado.');
    if(j.permissions&&!j.permissions.push)throw new ErrorNube('clave','La clave puede leer, pero no guardar. Revisá que el permiso «Contents» diga «Read and write».');
    this.rama=j.default_branch||'main';return true}
  /* null si no cambió nada desde la última vez */
  async arbol(){const r=await this.pedir('/git/ref/heads/'+this.rama,{etag:this.etag});if(r.status===304)return null;const et=r.headers.get('etag')||'',s=(await r.json()).object.sha;
    if(s===this.cab){this.etag=et;return null}const j=await (await this.pedir(`/git/trees/${s}?recursive=1`)).json(),m={};for(const x of j.tree)if(x.type==='blob')m[x.path]=x.sha;this.cab=s;this.etag=et;return m}
  async leer(sha){return (await this.pedir('/git/blobs/'+sha,{acepta:'application/vnd.github.raw+json'})).blob()}
  async shaDe(ruta){try{return (await (await this.pedir('/contents/'+ruta+'?ref='+this.rama)).json()).sha}catch(e){if(e.tipo==='no')return null;throw e}}
  async escribir(ruta,blob,sha,msg){const c={message:msg,content:await b64(blob),branch:this.rama};if(sha)c.sha=sha;return (await (await this.pedir('/contents/'+ruta,{metodo:'PUT',cuerpo:c})).json()).content.sha}
  async borrar(ruta,sha,msg){await this.pedir('/contents/'+ruta,{metodo:'DELETE',cuerpo:{message:msg,sha,branch:this.rama}})}
}
