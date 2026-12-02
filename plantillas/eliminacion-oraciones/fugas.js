// Reglas que no leen el texto, para medir fugas de forma en eliminación de oraciones (auditoría de Plan de redacción,
// 1 dic: la correcta no se puede adivinar por su forma). Cada regla da su acierto esperado (los empates se reparten al
// azar) sobre una lista de textos { t: título, o: [oraciones], s: número de la que sobra }. Lo usan la prueba de la
// unidad (contenido/teoria/razonamiento-verbal/eliminacion-de-oraciones.test.js) y la del generador.
const VACIAS = new Set(['para', 'como', 'este', 'esta', 'esto', 'estos', 'estas', 'cada', 'desde', 'tiene', 'tienen', 'todo', 'todos',
  'toda', 'todas', 'solo', 'unos', 'unas', 'pero', 'porque', 'cuando', 'donde', 'tambien', 'hace', 'sobre', 'entre', 'hasta', 'despues',
  'antes', 'siempre', 'nunca', 'algo', 'otro', 'otra', 'otros', 'otras']);
const pal = t => (t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-zñ]{4,}/g) || []).filter(w => !VACIAS.has(w));
const com = (a, b) => { const B = new Set(pal(b)); return new Set(pal(a).filter(w => B.has(w))).size; };
const esp = (sc, s, max) => { const m = max ? Math.max(...sc) : Math.min(...sc); const arg = sc.map((v, k) => (v === m ? k + 1 : 0)).filter(Boolean); return arg.includes(s) ? 1 / arg.length : 0; };
function par(x, despues) {
  let m = -1, ps = [];
  x.o.forEach((o, k) => x.o.forEach((p, j) => { if (j <= k) return; const c = com(o, p); if (c > m) { m = c; ps = [[k, j]]; } else if (c === m) ps.push([k, j]); }));
  return ps.filter(([k, j]) => (despues ? j : k) + 1 === x.s).length / ps.length;
}
const REGLAS = {
  corta: x => esp(x.o.map(o => o.length), x.s, false),
  larga: x => esp(x.o.map(o => o.length), x.s, true),
  menosTitulo: x => esp(x.o.map(o => com(o, x.t)), x.s, false),
  masTitulo: x => esp(x.o.map(o => com(o, x.t)), x.s, true),
  masParecida: x => esp(x.o.map((o, k) => Math.max(...x.o.map((p, j) => (j === k ? 0 : com(o, p))))), x.s, true),
  menosParecida: x => esp(x.o.map((o, k) => x.o.reduce((a, p, j) => a + (j === k ? 0 : com(o, p)), 0)), x.s, false),
  parDespues: x => par(x, true),
  parAntes: x => par(x, false),
};
module.exports = function fugas(items) {
  const out = { azar: items.reduce((a, x) => a + 1 / x.o.length, 0) / items.length };
  for (const [k, f] of Object.entries(REGLAS)) out[k] = items.reduce((a, x) => a + f(x), 0) / items.length;
  // El lugar más repetido de la que sobra, como regla fija.
  const f = {};
  for (const x of items) f[x.s] = (f[x.s] || 0) + 1;
  out.lugar = Math.max(...Object.values(f)) / items.length;
  return out;
};
