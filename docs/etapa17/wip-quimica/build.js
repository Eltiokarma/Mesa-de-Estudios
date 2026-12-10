// build.js <ideas separadas por coma: 1,2,…> [destino]: arma la unidad con las partes que haya y la deja en el destino.
// Sin destino: una copia de trabajo en el scratch, con los require absolutos.
const fs = require('fs'), path = require('path'), R = '/home/user/mesa-de-estudios', D = __dirname;
const ids = (process.argv[2] || '1').split(',').map(Number), destino = process.argv[3];
const NOMBRES = { 1: 'ideaPila', 2: 'ideaFem', 3: 'ideaEsp', 4: 'ideaElec', 5: 'ideaFar', 6: 'ideaPou' };
const lee = f => fs.readFileSync(path.join(D, f), 'utf8');
let s = lee('p0.js');
for (const k of ids) s += lee(`p${k}.js`);
s += `\n  const IDEAS = [${ids.map(k => NOMBRES[k]).join(', ')}];\n`;
s += lee('pglos.js');
for (const k of ids) if (k > 1) s += lee(`pglos${k}.js`);
s += lee('pcierre.js') + lee('plab.js') + lee('pfin.js');
const IDS = { 1: 'pila-galvanica', 2: 'potencial-fem', 3: 'espontaneidad', 4: 'celda-electrolitica', 5: 'electrolisis-faraday', 6: 'pourbaix' };
if (ids.length < 6) { s = s.replace("estado: 'completa'", "estado: 'borrador'"); s = s.replace(/const LAB_IDEAS = \{[^}]*\};/, m => m.replace(/\['([a-z-]+)'\]/g, (x, id) => (ids.some(k => IDS[k] === id) ? x : `['${IDS[ids[0]]}']`))); }
if (destino) fs.writeFileSync(destino, s);
else fs.writeFileSync(path.join(D, 'electroquimica.dev.js'), s.replace(/require\('\.\.\/\.\.\/\.\.\//g, `require('${R}/`));
console.log(s.length);
