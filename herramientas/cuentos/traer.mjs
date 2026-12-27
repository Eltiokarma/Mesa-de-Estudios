// Trae un guion de Tilo (guiones-tilo/unidades/<curso>.<unidad>.mjs) al formato que lee la app, sin cambiarle una letra:
//   node herramientas/cuentos/traer.mjs <carpeta de guiones-tilo> algebra.productos-notables […]
// Escribe contenido/cuentos/<curso>/<unidad>.guion.js. Si el guion se corrige, se vuelve a traer; la escena va aparte.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const [, , casa, ...ids] = process.argv, RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
for (const id of ids) {
  const { ejercicio: g } = await import(pathToFileURL(path.join(casa, 'unidades', `${id}.mjs`))), [curso, unidad] = id.split('.');
  const frases = g.frases.map(f => Object.assign({ i: f.id, p: f.p, c: f.cara, t: f.texto, ve: f.ve }, f.opciones ? { o: f.opciones } : {}, f.marca ? { m: f.marca } : {}));
  const def = { unidad: g.unidad, titulo: g.titulo, enunciado: g.enunciado, ensena: g.ensena, partes: g.partes, dudas: g.dudas, frases }, sal = path.join(RAIZ, 'contenido', 'cuentos', curso, `${unidad}.guion.js`);
  fs.mkdirSync(path.dirname(sal), { recursive: true });
  fs.writeFileSync(sal, `// Guion de «${g.titulo}», traído con herramientas/cuentos/traer.mjs. No se corrige aquí: se corrige el guion y se vuelve a traer.\n(function (root, d) { if (typeof module === 'object' && module.exports) module.exports = d; else (root.GuionesDe = root.GuionesDe || {})[d.unidad] = d; })(typeof self !== 'undefined' ? self : this, ${JSON.stringify(def, null, 1)});\n`);
  console.log(sal, frases.length);
}
