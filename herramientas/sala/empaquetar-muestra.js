// Junta la muestra de los cursos 2D (app/sala/plano-muestra.html) en un solo HTML, para abrirla sin servidor.
//   node herramientas/sala/empaquetar-muestra.js <salida.html>
// Mete dentro los estilos, el núcleo, las piezas y las cinco unidades. No cambia nada del repo.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const RAIZ = path.join(__dirname, '../..'), leer = r => fs.readFileSync(path.join(RAIZ, r.startsWith('/') ? r.slice(1) : path.join('app/sala', r)), 'utf8');
const salida = process.argv[2];
if (!salida) { console.error('Falta la ruta de salida.'); process.exit(1); }
const muestra = leer('plano-muestra.js');
const ids = [...muestra.matchAll(/\{ id: '([a-z-]+\.[a-z-]+)', curso/g)].map(m => m[1]), textos = [...muestra.matchAll(/lectura: '(t\d+)'/g)].map(m => m[1]);
require(path.join(RAIZ, 'nucleo/teoria.js'));
const guiones = [], poner = r => { if (!guiones.includes(r)) guiones.push(r); };
for (const id of ids) {
  const archivo = `/contenido/teoria/${id.replace('.', '/')}.js`, def = require(path.join(RAIZ, archivo));
  // Las piezas 3D son del laboratorio, que la muestra no trae.
  (def.requiere || []).filter(r => !/3d\.js$/.test(r)).forEach(poner);
  poner(archivo);
}
const seguro = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
let html = leer('plano-muestra.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, r) => `<style>\n${leer(r)}\n</style>`)
  .replace(/<script src="([^"]+)"><\/script>\n?/g, (_, r) => (r === 'plano-muestra.js'
    ? `${guiones.map(g => `<script>${seguro(leer(g))}</script>`).join('\n')}\n<script>window.MUESTRA_TEXTOS=${seguro(JSON.stringify(Object.fromEntries(textos.map(t => [t, JSON.parse(leer(`/contenido/razonamiento-verbal/textos/${t}.json`))]))))}</script>\n<script>${seguro(muestra)}</script>\n`
    : `<script>${seguro(leer(r))}</script>\n`));
fs.writeFileSync(salida, html);
console.log(`${salida}: ${(html.length / 1024 / 1024).toFixed(2)} MB, ${ids.length} unidades, ${guiones.length} archivos`);
