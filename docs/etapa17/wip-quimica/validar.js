// validar.js [semillas] [--sin2]: carga la copia de trabajo y corre el validador de la teoría, con calidad 2 simulada.
const R = '/home/user/mesa-de-estudios', path = require('path');
const Teoria = require(R + '/nucleo/teoria.js');
const def = require(path.join(__dirname, 'electroquimica.dev.js'));
for (const r of def.requiere || []) require(R + r);
const cat = require(R + '/catalogo/cursos/quimica.json'), u = cat.unidades.find(x => x.id === def.unidad);
if (!process.argv.includes('--sin2')) def.calidad = 2;
const parcial = def.ideas.length < 6;
if (parcial) def.estado = 'borrador';
const p = Teoria.problemas(def, { temas: u.temas, semillas: +(process.argv[2] || 60) });
console.log(p.join('\n'));
console.log(`${p.length} problemas; ideas ${def.ideas.length}`);
