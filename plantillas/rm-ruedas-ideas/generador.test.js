// Pruebas del generador rm-ruedas-ideas: casos.json (verificados aparte en Python, ver su campo «verificacion»), los
// tipos por idea, los Datos y un recálculo independiente en 200 problemas por idea. El recálculo no usa las cuentas del
// generador: lee el enunciado que ve el alumno y lo resuelve con fracciones (vueltas, sentidos, MCM por búsqueda).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const lee = s => +String(s).replace(',', '.');
const f = x => String(Math.round(x * 100) / 100);
// Menor múltiplo común por búsqueda (sin la fórmula del máximo común divisor).
const primerComun = (a, b) => { for (let m = Math.max(a, b); ; m++) if (m % a === 0 && m % b === 0) return m; };
const N = '(\\d+(?:,\\d+)?)';

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' ');
  let m;
  if ((m = t.match(new RegExp(`engranaje A, de ${N} dientes, da ${N} vueltas? y mueve al engranaje B, de ${N} dientes`)))) { const [a, n, b] = m.slice(1).map(lee); return f(a * n / b); }
  if ((m = t.match(new RegExp(`engranaje A, de ${N} dientes, da ${N} vueltas?\\. Mientras tanto, el engranaje B, que toca a A, da ${N} vueltas?`)))) { const [a, n, nb] = m.slice(1).map(lee); return f(a * n / nb); }
  if ((m = t.match(new RegExp(`Una faja (abierta|cruzada) une la polea A, de ${N} cm de radio, con la polea B, de ${N} cm\\. A da ${N} vueltas?`)))) {
    const [ra, rb, n] = m.slice(2).map(lee); return `${f(ra * n / rb)}|${m[1] === 'abierta' ? 'mismo' : 'contrario'}`;
  }
  if ((m = t.match(new RegExp(`polea A, de ${N} cm de radio, con la polea B\\. Mientras A da ${N} vueltas?, B da ${N} vueltas?`)))) { const [ra, n, nb] = m.slice(1).map(lee); return f(ra * n / nb); }
  if ((m = t.match(new RegExp(`plato de ${N} dientes, piñón de ${N} y ruedas de ${N} cm de radio\\. .*El plato da ${N} vueltas?`)))) { const [zp, zq, R, pp] = m.slice(1).map(lee); return f(2 * R * pp * zp / zq); }
  if ((m = t.match(new RegExp(`el plato, de ${N} dientes, con el piñón, de ${N}\\. .*El plato da ${N} vueltas?`)))) { const [zp, zq, pp] = m.slice(1).map(lee); return f(zp * pp / zq); }
  if ((m = t.match(new RegExp(`A, de ${N} dientes, toca a B, de ${N}, y B toca a C, de ${N}\\. A da ${N} vueltas? en sentido (horario|antihorario)`)))) {
    const [a, , c, n] = m.slice(1, 5).map(lee); return `${f(a * n / c)}|${m[5] === 'horario' ? 1 : -1}`; // dos contactos: el sentido vuelve
  }
  if ((m = t.match(new RegExp(`A, de ${N} dientes, toca a B, de ${N}\\. C, de ${N}, va pegado al eje de B y toca a D, de ${N}\\. A da ${N} vueltas?`)))) {
    const [a, b, c, d, n] = m.slice(1).map(lee); const nb = a * n / b; return f(c * nb / d);
  }
  if ((m = t.match(new RegExp(`lado (izquierdo|derecho) de la garganta de ${N} cm de radio; Y, del lado (izquierdo|derecho) de la de ${N} cm\\. X sube ${N} cm`)))) {
    const rx = lee(m[2]), ry = lee(m[4]), d = lee(m[5]); return `${f(d / rx * ry)}|${m[1] === m[3] ? 'sube' : 'baja'}`;
  }
  if ((m = t.match(new RegExp(`polea de ${N} cm de radio\\. La polea da ${N} vueltas?`)))) { const [r, n] = m.slice(1).map(lee); return f(2 * r * n); }
  if ((m = t.match(new RegExp(`A tiene ${N} dientes y B, ${N}\\.`)))) {
    const [a, b] = m.slice(1).map(lee), M = primerComun(a, b);
    const ord = { segunda: 2, tercera: 3, cuarta: 4, quinta: 5, sexta: 6 }, q = t.match(/por (segunda|tercera|cuarta|quinta|sexta) vez/);
    return f((q ? ord[q[1]] : 1) * M / a);
  }
  throw new Error(`no sé recalcular: ${t}`);
}
const igual = (a, b) => String(a) === String(b);

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 12);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(p._datos, c.entrada, c.semilla);
    assert.equal(p.respuesta.valor, c.esperado, c.semilla);
    assert.equal(gen.calc.resolver(c.entrada), c.esperado, c.semilla);
  }
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo desde el texto coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(s, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p._datos.idea, idea);
    assert.equal(recalcular(p), p.respuesta.valor, `${idea} ${s}`);
  }
});

test('las alternativas: textos distintos, una correcta, y cada incorrecta explica su error', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${s}: repetidas`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(a.error && a.error.id && a.error.explicacion, `${s}: sin explicación`);
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos; texto sin NaN, undefined ni decimales con punto', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    assert.ok(p.datos.length > 0);
    for (const d of p.datos) assert.ok(String(d).split(/\s+/).length <= 22, d);
    const txt = plano([p.enunciado, p.pregunta, p.alternativas.map(a => a.texto), p.solucion]);
    assert.ok(!/NaN|undefined|\d\.\d|(^|[^\d,])1 vueltas/.test(txt), txt);
  }
});

probarFugas(gen, { semillas: 1800 });
probarGenerador(gen, { semillas: 400, recalcular, igual });
