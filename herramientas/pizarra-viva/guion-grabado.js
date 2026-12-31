// Del guion grabado de Tilo saca lo que la lección necesita aunque no se oiga: subtítulo, cara, boca y en qué segundo cae cada palabra.
//   node herramientas/pizarra-viva/guion-grabado.js <carpeta del guion y la voz> → app/pizarra/guion-tilo.js
// La grabación (voz*.js) no va en el repositorio: se copia al armar la página (docs/pizarra-viva.md, «Dónde va la voz»).
'use strict';
const fs = require('fs'), path = require('path'), { palabras } = require('../personajes3d/palabras.js'), P = path.join(__dirname, '../../app/pizarra/'), V = process.argv[2]; if (!V) { console.error('Falta la carpeta del guion'); process.exit(1); }
const w = {}; new Function('window', fs.readFileSync(path.join(V, 'guion.js'), 'utf8'))(w);
const DICHO = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(V, 'obra/frases3.json'), 'utf8')).map(f => [f.id, f.partes.map(p => p.voz).join(' ')])), F = Object.fromEntries(w.GUION.frases.map(f => [f.id, f])), sale = {};
for (const id of ['rampa', 'rosa', 'doble', 'nico']) sale[id] = Object.keys(require(`${P}leccion-${id}.js`).frases).filter(k => F[k]).map(k => { const f = Object.assign({}, F[k]); delete f.acc; f.palabras = palabras(DICHO[k], F[k].boca, F[k].cues, F[k].dur); return f; });
fs.writeFileSync(P + 'guion-tilo.js', `// Lo arma herramientas/pizarra-viva/guion-grabado.js con la grabación de Tilo: no se edita a mano.\nwindow.GUION_PIZARRA = Object.assign(window.GUION_PIZARRA || {}, {\n${Object.entries(sale).map(([k, l]) => `${k}: [\n${l.map(f => JSON.stringify(f)).join(',\n')}\n]`).join(',\n')}\n});\n`);
console.log(Object.entries(sale).map(([k, l]) => `${k} ${l.length}`).join(' · '), fs.statSync(P + 'guion-tilo.js').size);
