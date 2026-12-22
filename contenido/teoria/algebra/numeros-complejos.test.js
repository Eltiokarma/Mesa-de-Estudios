// Pruebas propias de «Números complejos» (Etapa 16): estructura (seis ideas, 15 ejemplos por idea, letra correcta
// repartida; se toma la alternativa más larga que nombra la respuesta, porque «1 − i» está dentro de «−1 − i»), colores de la unidad (sin verde), y un recálculo propio de «Ahora tú» y «Así se resuelve» en 300 semillas
// por idea: con los números del caso (_v) se rehace la respuesta por otro camino (complejos como pares de decimales,
// potencias por multiplicación repetida, raíces comprobadas elevando, extremos recorriendo el borde del disco) y se lee
// cada opción de su texto. Una sola opción cumple y es la marcada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const def = require('./numeros-complejos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const RAD = Math.PI / 180;
const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
const pot = (p, n) => { let x = [1, 0]; for (let k = 0; k < n; k++) x = mul(x, p); return x; };
const polar = (r, g) => [r * Math.cos(g * RAD), r * Math.sin(g * RAD)];
const cerca = (p, q) => Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6 * (1 + Math.hypot(q[0], q[1]));
const real = u => { const q = u.match(/^([+-]?)(\d+)?(?:√(\d+))?(?:\/(\d+))?$/); if (!q || (q[2] === undefined && q[3] === undefined)) return NaN; return (q[1] === '-' ? -1 : 1) * (q[2] === undefined ? 1 : +q[2]) * Math.sqrt(q[3] === undefined ? 1 : +q[3]) / (q[4] === undefined ? 1 : +q[4]); };
// Lee «−2 + 2√3 i», «7/5 − 3/5 i», «5√2», «−i», «3 cis 120°»: devuelve el complejo [a, b].
function leer(t) {
  const s = String(t).replace(/[\s ]/g, '').replace(/−/g, '-');
  const m = s.match(/^(-?[\d√/]+)cis(-?\d+)°$/);
  if (m) return polar(real(m[1]), +m[2]);
  let a = 0, b = 0;
  for (const term of s.match(/[+-]?[^+-]+/g) || []) {
    if (/i$/.test(term)) { const c = term.slice(0, -1); b += c === '' || c === '+' ? 1 : c === '-' ? -1 : real(c); } else a += real(term);
  }
  return [a, b];
}
const centro = t => { const m = String(t).match(/^Centro (.+) y radio (\d+)$/); return m ? { c: leer(m[1]), R: +m[2] } : null; };
const angulo = t => +String(t).match(/(-?\d+)°$/)[1];
const BASES = [[1, 1], [1, -1], [-1, 1], [Math.sqrt(3), 1], [1, Math.sqrt(3)], [-Math.sqrt(3), 1]];
const ESPERA = {
  suma: d => a => cerca(leer(a), [d.k * d.z[0] + d.s * d.w[0], d.k * d.z[1] + d.s * d.w[1]]),
  despeje: d => a => cerca(leer(a), d.z) && cerca([d.k * leer(a)[0] + d.w[0], d.k * leer(a)[1] + d.w[1]], [d.k * d.z[0] + d.w[0], d.k * d.z[1] + d.w[1]]),
  real: d => a => cerca(leer(a), [d.m0 + d.p, 0]),
  igualdad: d => a => cerca(leer(a), [d.prod ? d.x * d.y : d.x + d.y, 0]),
  potI: d => a => cerca(leer(a), polar(1, 90 * d.n)),
  producto: d => a => cerca(leer(a), mul(d.z, d.w)),
  binomio: d => a => cerca(leer(a), polar(Math.SQRT2 ** d.n, 45 * d.s * d.n)),
  modulo: d => a => cerca(leer(a), [Math.hypot(d.z[0], d.z[1]), 0]),
  division: d => a => cerca(mul(leer(a), d.w), mul(d.w, d.q)),
  condicion: d => a => cerca(leer(a), [0, 2 * Math.sqrt(d.h * d.h - d.a * d.a)]),
  aBinomica: d => a => cerca(leer(a), polar(d.m, d.g)),
  operar: d => { const z = polar(d.r1, d.t1), w = polar(d.r2, d.t2); return a => angulo(a) >= 0 && angulo(a) < 360 && (d.div ? cerca(mul(leer(a), w), z) : cerca(leer(a), mul(z, w))); },
  aPolar: d => a => angulo(a) >= 0 && angulo(a) < 360 && cerca(leer(a), polar(d.fam45 ? d.k * Math.SQRT2 : 2 * d.k, d.g)),
  potencia: d => a => angulo(a) >= 0 && angulo(a) < 360 && cerca(leer(a), pot(polar(d.m, d.t), d.n)),
  raices: d => a => cerca(pot(leer(a), d.n), polar(d.m ** d.n, d.n * d.t0)),
  binPolar: d => a => cerca(leer(a), pot(BASES[d.base], d.n)),
  centro: d => a => { const c = centro(a); return !!c && cerca(c.c, d.z0) && c.R === d.R; },
  distancia: d => a => cerca(leer(a), [Math.hypot(d.z[0] - d.w[0], d.z[1] - d.w[1]), 0]),
  extremo: d => { let best = d.mayor ? -Infinity : Infinity; for (let g = 0; g < 360; g += 0.02) { const p = polar(d.R, g), m = Math.hypot(d.z0[0] + p[0], d.z0[1] + p[1]); best = d.mayor ? Math.max(best, m) : Math.min(best, m); } return a => Math.abs(leer(a)[0] - best) < 1e-3 && Math.abs(leer(a)[1]) < 1e-9; },
};
const plano = t => (Array.isArray(t) ? t.map(plano).join('') : t && typeof t === 'object' ? (t.t !== undefined ? String(t.t) : plano(t.raya || t.abs || t.negrita || t.sup || t.frac || '')) : String(t ?? ''));

test('seis ideas con los id de antes, 15 ejemplos por idea (5 por nivel) y «En el mundo»', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['forma-binomica', 'por-i-gira', 'conjugado-modulo', 'polar', 'raices', 'regiones']);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
    assert.ok(i.mundo && i.mundo.fuente, `${i.id}: sin En el mundo`);
    assert.ok(i.juega.mision && i.predice.opciones.filter(o => o.correcta).length === 1);
  }
});

test('ejemplos de nivel 3: la respuesta está entre las alternativas y su letra se reparte (B, D, A, E, C)', () => {
  const cuenta = {};
  for (const i of def.ideas) {
    const letras = i.ejemplos.filter(e => e.nivel === 3).map(e => {
      const r = plano(e.respuesta), dentro = e.alternativas.filter(a => r.includes(a)).sort((x, y) => y.length - x.length), k = dentro.length ? e.alternativas.indexOf(dentro[0]) : -1;
      assert.ok(k >= 0, `${i.id} «${e.titulo}»: la respuesta no nombra una alternativa`);
      return 'ABCDE'[k];
    });
    assert.deepEqual(letras, ['B', 'D', 'A', 'E', 'C'], i.id);
    for (const l of letras) cuenta[l] = (cuenta[l] || 0) + 1;
  }
  assert.deepEqual(cuenta, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('colores de la unidad: z naranja, w turquesa, lo pedido violeta, ángulos carmín; nunca verde', () => {
  assert.deepEqual(def.colores, { 'primer complejo': 'o', 'segundo complejo': 'i', 'lo que se pide': 'f', 'ángulo': 'h' });
  const visto = new Set();
  const mira = v => { if (!v || typeof v !== 'object' || visto.has(v)) return; visto.add(v); if (typeof v.v === 'string') assert.notEqual(v.v, 'c-d'); if (v.color !== undefined) assert.notEqual(v.color, 'd'); for (const x of Object.values(v)) if (typeof x !== 'function') mira(x); };
  mira(def.ideas); mira(def.glosario);
  for (const i of def.ideas) for (let s = 0; s < 40; s++) { mira(i.ahoraTu.generar(s)); mira(i.resuelve.generar(s)); }
});

test('«Ahora tú»: una sola opción cumple, rehecha aparte, y es la marcada (300 semillas por idea)', () => {
  const tipos = new Set();
  for (const i of def.ideas) for (let s = 0; s < 300; s++) {
    const c = i.ahoraTu.generar(s), ok = c.opciones.filter(o => ESPERA[c._v.tipo](c._v)(o.texto));
    tipos.add(c._v.tipo);
    assert.equal(c.opciones.length, 4, `${i.id} semilla ${s}`);
    assert.equal(ok.length, 1, `${i.id} ${c._v.tipo} semilla ${s}: cumplen ${ok.map(o => o.texto).join(' | ')} de ${c.opciones.map(o => o.texto).join(' | ')}`);
    assert.ok(ok[0].correcta, `${i.id} ${c._v.tipo} semilla ${s}: la que cumple no es la marcada`);
    for (const o of c.opciones.filter(x => !x.correcta)) assert.match(o.siFuera, /^Bien /, `${i.id} semilla ${s}`);
  }
  assert.equal(tipos.size, Object.keys(ESPERA).length, 'salen todos los tipos');
});

test('«Así se resuelve»: la respuesta, rehecha aparte, es la del caso (200 semillas por idea)', () => {
  for (const i of def.ideas) for (let s = 0; s < 200; s++) {
    const c = i.resuelve.generar(s), r = plano(c.respuesta), valor = r.includes(' = ') ? r.slice(r.lastIndexOf(' = ') + 3) : r;
    const txt = c._v.tipo === 'centro' ? r : valor;
    assert.ok(ESPERA[c._v.tipo](c._v)(txt), `${i.id} ${c._v.tipo} semilla ${s}: «${r}»`);
    assert.ok(c.pasos.length >= 5 && c.pasos.length <= 7);
  }
});

test('la lectura de cada juego dice lo que el motor calcula, y la misión se puede cumplir y no viene cumplida', () => {
  for (const i of def.ideas) {
    const ctr = i.juega.controles, pasos = c => Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso);
    const inicio = Object.fromEntries(ctr.map(c => [c.id, c.inicio]));
    assert.equal(i.juega.mision.logrado(inicio), false, `${i.id}: misión cumplida al abrir`);
    let logra = 0;
    const rec = (k, v) => { if (k === ctr.length) { if (i.juega.mision.logrado(v)) logra++; assert.ok(!/NaN|undefined/.test(plano(i.juega.lectura(v)))); return; } for (const x of pasos(ctr[k])) rec(k + 1, Object.assign({}, v, { [ctr[k].id]: x })); };
    rec(0, {});
    assert.ok(logra >= 1, `${i.id}: nadie puede cumplir la misión`);
  }
});

// Auditoría y lector en frío (10 dic 2026; rutinas/auditoria/algebra.numeros-complejos.md y rutinas/frio/): cada prueba
// falla con la versión del constructor.
const figuras = x => JSON.stringify(x);
test('Lee no resuelve la misión: sus ejemplos de módulo y de distancia usan otros números', () => {
  const lee = id => JSON.stringify(def.ideas.find(i => i.id === id).lee);
  assert.ok(!/3 \+ 4i/.test(lee('conjugado-modulo')), 'idea 3: |3 + 4i| = 5 es la misión');
  assert.ok(!/3 \+ 4i/.test(lee('regiones')), 'idea 6: (4 + 3i) − (1 − i) es la misión');
});
test('el conjugado z̄ va en violeta en todas las figuras de la idea 3', () => {
  const i = def.ideas.find(x => x.id === 'conjugado-modulo');
  const txt = figuras([i.predice.dibujo, i.predice.revelar, i.mira, i.regla.dibujo]);
  for (const m of txt.matchAll(/"color":"(\w)","rotulo":"z̄"/g)) assert.equal(m[1], 'f');
  assert.ok(/"rotulo":"z̄"/.test(txt));
});
test('Datos sin el paso hecho: la potencia de potencia no trae el exponente de la pregunta; u² no es «lo que se busca»', () => {
  for (const i of def.ideas) for (const e of i.ejemplos) {
    const exp = plano(e.enunciado).match(/\)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?/), dato = (e.datos || []).map(plano).find(d => /potencia de potencia/.test(d));
    if (exp && dato) assert.ok(!dato.includes(`x${exp[1]}`), `${i.id}: ${dato}`);
    assert.ok(!(e.datos || []).map(plano).includes('u es el complejo que se busca') || !/u²/.test(plano(e.enunciado)), `${i.id}: ${plano(e.enunciado)}`);
  }
});
test('«En el mundo»: 60 Hz son 60 idas y vueltas por segundo, no 60 cambios de sentido; el Sabancaya con sus reportes fechados', () => {
  const m3 = JSON.stringify(def.ideas[2].mundo), m6 = JSON.stringify(def.ideas[5].mundo);
  assert.ok(!/cambia de sentido 60 veces/.test(m3));
  assert.ok(/2023/.test(m6) && /2024/.test(m6));
});
test('la voz de «Ahora tú» sirve para todos sus tipos', () => {
  assert.ok(!/Distribuye/.test(def.ideas[1].ahoraTu.voz), 'idea 2: también hay potencias de i');
  assert.ok(!/lo que se resta a z/.test(def.ideas[5].ahoraTu.voz), 'idea 6: lleva al signo cambiado');
  assert.ok(!/conjugado solo/.test(def.ideas[2].ahoraTu.voz), 'idea 3: también hay módulos y cocientes');
});
test('ningún distractor de «Ahora tú» queda a menos del 2 % de la correcta (200 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 200; s++) {
    const c = i.ahoraTu.generar(s), ok = c.opciones.find(o => o.correcta), v = leer(ok.texto);
    if (!v.every(Number.isFinite) || /cis|Centro/.test(ok.texto)) continue;
    for (const o of c.opciones.filter(x => !x.correcta)) {
      const w = leer(o.texto); if (!w.every(Number.isFinite)) continue;
      assert.ok(Math.hypot(w[0] - v[0], w[1] - v[1]) >= 0.02 * Math.hypot(v[0], v[1]), `${i.id} semilla ${s}: ${o.texto} junto a ${ok.texto}`);
    }
  }
});

// Auditoría del laboratorio (22 dic 2026): el caracol dejaba ver en su piso 2 que dos giros de 90° dan −z, el mecanismo
// de la Predice anterior de la idea 2 (1 · i · i). La nueva multiplica 2i por −i, que ni el juego ni la mesa hacen.
test('idea 2: la Predice multiplica por −i; su respuesta y sus tres errores, rehechos aparte', () => {
  const p = def.ideas[1].predice, por = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
  const op = id => leer(p.opciones.find(o => o.id === id).texto);
  assert.match(p.pregunta, /2i .* por −i/);
  assert.deepEqual(por([0, 2], [0, -1]).map(x => x + 0), [2, 0]);             // (2i)(−i) = −2i² = 2
  assert.deepEqual(leer(p.opciones.find(o => o.correcta).texto), [2, 0]);
  assert.deepEqual(op('sin-opuesto'), por([0, 2], [0, 1]).map(x => x + 0));    // 2i · i = −2: sin el opuesto
  assert.deepEqual(op('no-gira'), por([0, 2], [-1, 0]).map(x => x + 0));       // 2i · (−1) = −2i: sin el giro
  assert.deepEqual(op('suma'), [0 + 0, 2 - 1]);                                // 2i + (−i) = i
  for (const o of p.opciones.filter(x => !x.correcta)) assert.match(o.siFuera, /^Bien .* Pero .* (Quedaría|sí daría) /);
  // La mesa del laboratorio no multiplica por −i ni escribe el opuesto de un giro.
  const mesa = def.laboratorio.find(m => m.id === 'lugares-3d');
  for (const a of [-3, 0, 3]) for (const b of [1, 2, 3]) for (let t = 0; t <= 8; t++) assert.ok(!/por −i|opuesto/.test(plano(mesa.lectura({ caso: 'escalera', a, b, t }))));
});
test('mesa «Cuatro lugares»: el puente dice su cuenta y el patio no da por exacta una raíz', () => {
  const mesa = def.laboratorio.find(m => m.id === 'lugares-3d');
  assert.equal(plano(mesa.lectura({ caso: 'puente', a: 1, b: 2, t: 0 })), '(x − 1)² + 4 vale 0 en 1 + 2i y 1 − 2i');
  assert.equal(plano(mesa.lectura({ caso: 'patio', a: -3, b: 1, t: 8 })), 'Termina en −1 − i, a √2 ≈ 1,41 de la fuente');
  assert.equal(plano(mesa.lectura({ caso: 'patio', a: 1, b: 2, t: 8 })), 'Termina en 3, a 3 de la fuente');
  assert.match(mesa.consigna, /\(x − a\)² \+ b²/);
  assert.ok(!/raíces reales/.test(JSON.stringify(mesa.invitaciones)));
});
