// Junta la voz ya grabada con la lección: node herramientas/letras-dos-comas/voz.js <carpeta de la grabación>
//   Antes, herramientas/teoria-mundos/voz-a-guion.py <carpeta> <reconocedor> comas deja guion-comas-voz.js y <carpeta>/voz-comas.js.
//   Aquí el primero pasa a guion-voz.js (segundos y boca, va en el repositorio) y del segundo sale <carpeta>/comas.js, la voz con el nombre de la lección
//   delante de cada frase («comas-a1»): las de Tilo también se llaman «a1» y todas comparten window.VOZ3. Ese archivo NO va en el repositorio, que es público.
'use strict';
const fs = require('fs'), path = require('path'), D = process.argv[2]; if (!D) { console.error('Falta la carpeta de la grabación'); process.exit(1); }
const g = path.join(__dirname, '../teoria-mundos/guion-comas-voz.js'); if (fs.existsSync(g)) fs.renameSync(g, path.join(__dirname, 'guion-voz.js'));
const w = {}; new Function('window', fs.readFileSync(path.join(D, 'voz-comas.js'), 'utf8'))(w); const v = Object.fromEntries(Object.entries(w.VOZ3).map(([k, b]) => ['comas-' + k, b]));
fs.writeFileSync(path.join(D, 'comas.js'), `window.VOZ3=Object.assign(window.VOZ3||{},${JSON.stringify(v)});\n`); console.log(Object.keys(v).length, 'frases');
