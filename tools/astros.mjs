// Arma vendor/astronomy.mjs y vendor/tz.mjs, que usa «El cielo de esa noche».
// Uso: node tools/astros.mjs <carpeta node_modules con astronomy-engine, @photostructure/tz-lookup y esbuild>
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const N=path.resolve(process.argv[2]),V=path.resolve(import.meta.dirname,'../vendor'),{build}=createRequire(pathToFileURL(path.join(N,'x.js')))('esbuild');
const ver=p=>JSON.parse(fs.readFileSync(path.join(N,p,'package.json'))).version;
// de la biblioteca de astronomía queda solo lo que se usa
await build({stdin:{contents:`export {MakeTime,Observer,Body,Rotation_EQJ_HOR,RotateVector,Equator,Illumination,MoonPhase,RotationAxis,SearchAltitude,Vector} from 'astronomy-engine'`,resolveDir:path.dirname(N)},bundle:true,format:'esm',minify:true,legalComments:'none',mainFields:['module','main'],outfile:path.join(V,'astronomy.mjs'),banner:{js:`/* Astronomy Engine ${ver('astronomy-engine')}. Copyright (c) 2019-2023 Don Cross. MIT License: https://github.com/cosinekitty/astronomy/blob/master/LICENSE */`}});
await build({stdin:{contents:`import t from '@photostructure/tz-lookup';export default t`,resolveDir:path.dirname(N)},bundle:true,format:'esm',minify:true,legalComments:'none',outfile:path.join(V,'tz.mjs'),banner:{js:`/* tz-lookup ${ver('@photostructure/tz-lookup')}. CC0 1.0: https://github.com/photostructure/tz-lookup */`}});
for(const f of ['astronomy.mjs','tz.mjs'])console.log(f,Math.round(fs.statSync(path.join(V,f)).size/1024)+' KB');
