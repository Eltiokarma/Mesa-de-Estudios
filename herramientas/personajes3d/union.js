/* Une a los compañeros con app/sala/aula.js, que tiene dueño: por eso está aparte (docs/personajes-3d.md).
 *   node herramientas/personajes3d/union.js            dice si las líneas todavía calzan, sin tocar nada
 *   node herramientas/personajes3d/union.js --aplicar  las escribe en app/sala/aula.js */
'use strict';
const CAMBIOS = [
  ['  // ---------- Letreros HTML pegados', "  // ---------- Compañeros (aula-personajes.js): llegan después de los módulos ----------\n  let gente = null; cargando.then(() => { if (soltado || !root.AulaPersonajes) return; gente = AulaPersonajes.abrir({ THREE: T, escena: esc, plano, base: base.replace(/sala\\/aula\\/$/, 'personajes/'), pedir, quieto, leccion: op.leccion }); gente.ir(donde); pedir(); });\n\n  // ---------- Letreros HTML pegados"],
  ['const s = sitio(d); donde = d; ', 'const s = sitio(d); donde = d; if (gente) gente.ir(d); '],
  ['    if (!quieto()) polvo.hora.value = t / 1000; afinar(); poner();', '    if (!quieto()) polvo.hora.value = t / 1000; afinar(); poner();\n    const anda = gente && gente.mover(seguido ? dt / 1000 : 0, { x: c.x, y: c.y, z: c.z, giro: c.giro, medio: Math.atan(Math.tan(c.campo * R / 2) * w / h) });'],
  ['if (vivo || late || sucio) {', 'if (vivo || late || anda || sucio) {'],
  ['    if (r0) return r0; q = rayo.ray.intersectPlane', "    const p1 = gente && gente.tocar(rayo.ray); if (p1 && (!r0 || p1.d < dm)) return { tipo: 'personaje', personaje: p1.id, curso: p1.curso };\n    if (r0) return r0; q = rayo.ray.intersectPlane"],
  ['if (z) op.tocar(z); };', "if (z && z.tipo === 'personaje') return gente.saluda(z.personaje); if (z) op.tocar(z); };"],
  ['M.pieza.resaltar(i); pedir(); },', 'M.pieza.resaltar(i); const z = M && M.temas.find(q => q.i === i); if (gente) gente.tema(id, z ? local(id, z.centro) : null); pedir(); },'],
  ['soltar() { soltado = true;', 'soltar() { soltado = true; if (gente) gente.soltar();'],
  ['return {\n    el, plano,', 'return {\n    get gente() { return gente; }, el, plano,'],
];
function unir(texto) { if (texto.includes('AulaPersonajes')) return texto; for (const [a, b] of CAMBIOS) { if (texto.split(a).length !== 2) throw new Error('Ya no calza: ' + a.trim().slice(0, 70)); texto = texto.replace(a, () => b); } return texto; }
module.exports = { unir };
if (require.main === module) { const fs = require('fs'), f = require('path').join(__dirname, '..', '..', 'app', 'sala', 'aula.js'), t = unir(fs.readFileSync(f, 'utf8')); if (process.argv.includes('--aplicar')) { fs.writeFileSync(f, t); console.log('Listo: app/sala/aula.js ya tiene a los compañeros.'); } else console.log('Las nueve líneas calzan.'); }
