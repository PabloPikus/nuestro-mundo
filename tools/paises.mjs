// Arma geo/paises.json (TopoJSON, liviano) desde los límites 1:50m de Natural Earth ya recortados a {c: código, n: nombre}.
// Uso: npm i topojson-server && node tools/paises.mjs tools/paises.tmp.json   (el .tmp.json lo deja tools/mundo.py)
import fs from 'node:fs';import path from 'node:path';import * as ts from 'topojson-server';
const R=path.resolve(import.meta.dirname,'..'),g=JSON.parse(fs.readFileSync(process.argv[2]||path.join(R,'tools/paises.tmp.json')));
const t=ts.topology({p:g},2e5);fs.writeFileSync(path.join(R,'geo/paises.json'),JSON.stringify(t));console.log('países',g.features.length,'arcos',t.arcs.length);
