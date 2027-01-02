// Deja lista la versión para publicar: arma sw.js con la lista de archivos y su versión.
// Uso: node tools/armar.mjs   (correrlo siempre antes de subir cambios de js/, css/, vendor/, geo/, mundo/, cielo/, fonts/ o index.html)
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
const R=path.resolve(import.meta.dirname,'..'),lee=f=>fs.readFileSync(path.join(R,f));
const de=(d,x)=>fs.readdirSync(path.join(R,d),{recursive:true}).map(f=>path.posix.join(d,String(f).split(path.sep).join('/'))).filter(f=>x.test(f)).sort();
const A=['css/app.css',...de('js',/\.js$/),...de('vendor',/\.(mjs|css)$/),...de('geo',/\.json$/),...de('mundo',/\.webp$/),...de('cielo',/\.(bin|json|webp)$/),...de('fonts',/\.woff2$/),'icons/icono-180.png','icons/icono-192.png','icons/favicon.png','manifest.webmanifest','ios.webmanifest'];
const h=createHash('sha256');for(const f of [...A,'index.html','tools/plantillas/sw.js'])h.update(f).update(lee(f));const V=h.digest('hex').slice(0,10);
fs.writeFileSync(path.join(R,'sw.js'),lee('tools/plantillas/sw.js').toString().replace('__VER__',V).replace('__ARCHIVOS__',JSON.stringify(['./',...A])));
console.log('versión',V,'archivos',A.length,Math.round(A.reduce((s,f)=>s+fs.statSync(path.join(R,f)).size,0)/1024)+' KB');
