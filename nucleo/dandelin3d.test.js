// Pruebas de nucleo/dandelin3d.js (Mesa 5, 17 dic 2026): las esferas de Dandelin, comprobadas con cálculo independiente
// (los vértices de la cónica sobre las generatrices, la distancia de un punto a un plano) y contra el corte del motor de
// plantillas/conicas (corte3d), que da el tipo y la excentricidad por otro camino.
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./dandelin3d.js');
const MC = require('../plantillas/conicas/motor.js');

const cerca = (a, b, tol = 1e-9, que = '') => assert.ok(Math.abs(a - b) <= tol, `${que} ${a} ≠ ${b}`);
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const GR = Math.PI / 180, tg = Math.tan(D.G * GR);
const enCono = p => Math.hypot(p[0], p[2]) - Math.abs(p[1]) / tg;
const enPlano = (fi, d, p) => p[1] - (Math.tan(fi * GR) * p[0] - d);
const TS = Array.from({ length: 41 }, (_, k) => k / 40);

test('cinco casos con el tipo y la excentricidad del corte del motor de cónicas', () => {
  assert.deepEqual(D.CASOS.map(c => c.id), ['circunferencia', 'elipse', 'alargada', 'parabola', 'hiperbola']);
  for (const c of D.CASOS) for (const d of [0.6, 1, 1.2]) {
    const e = D.escena({ caso: c.id, d, t: 0.3 }), k = MC.corte3d({ inclinacion: c.fi, generatriz: D.G, altura: d, alto: 2 });
    assert.equal(e.tipo, k.tipo, c.id);
    cerca(e.e, k.e, 1e-9, `${c.id} e`);
    cerca(e.e, Math.sin(c.fi * GR) / Math.sin(D.G * GR), 1e-9, `${c.id} e = sen φ / sen g`);
  }
});

test('a mano: circunferencia de radio d / tan g y elipse con 2a igual a la distancia entre sus vértices', () => {
  cerca(D.escena({ caso: 'circunferencia', d: 1, t: 0 }).param.r, 1 / tg, 1e-12, 'r');
  cerca(1 / tg, 0.466308, 1e-6, 'r con g = 65°');
  // Elipse φ = 30°, d = 1: los vértices están donde el plano y = m·x − 1 corta las generatrices y = −tan g·|x|.
  const m = Math.tan(30 * GR), x1 = 1 / (m + tg), x2 = -1 / (tg - m);
  const V1 = [x1, m * x1 - 1], V2 = [x2, m * x2 - 1], dosA = Math.hypot(V1[0] - V2[0], V1[1] - V2[1]);
  cerca(dosA, 1.161045, 1e-6, '2a a mano');
  cerca(2 * D.escena({ caso: 'elipse', d: 1, t: 0 }).param.a, dosA, 1e-9, '2a del motor');
});

test('la curva está en el cono y en el plano; P también', () => {
  for (const c of D.CASOS) {
    const e = D.escena({ caso: c.id, d: 1, t: 0.4 });
    assert.ok(e.curva.length >= 1 && e.curva.every(tr => tr.length > 20), c.id);
    for (const tr of e.curva) for (const p of tr) { cerca(enCono(p), 0, 1e-9, `${c.id} cono`); cerca(enPlano(c.fi, 1, p), 0, 1e-9, `${c.id} plano`); }
    cerca(enCono(e.P), 0, 1e-9, 'P en el cono'); cerca(D.margen(e, e.P), 0, 1e-9, 'P en el borde de la luz');
    assert.equal(D.dentro(e, [0, -1, 0]), true); assert.ok(D.margen(e, [0, -1, 0]) > 0); assert.ok(D.margen(e, [5, -1, 0]) < 0); cerca(enPlano(c.fi, 1, e.P), 0, 1e-9, 'P en el plano');
  }
  assert.equal(D.escena({ caso: 'hiperbola', d: 1, t: 0 }).curva.length, 2, 'la hipérbola tiene dos ramas');
});

test('cada esfera toca el plano en su foco y al cono en su circunferencia de contacto', () => {
  for (const c of D.CASOS) for (const d of [0.6, 1.2]) {
    const e = D.escena({ caso: c.id, d, t: 0 });
    assert.equal(e.esferas.length, c.id === 'parabola' ? 1 : 2, `${c.id}: esferas`);
    const n = [-Math.sin(c.fi * GR), Math.cos(c.fi * GR), 0];
    for (const s of e.esferas) {
      // Distancia del centro al plano −sen φ·x + cos φ·y + d·cos φ = 0, y a la generatriz (|c|·cos g).
      const dp = Math.abs(n[0] * s.centro[0] + n[1] * s.centro[1] + d * Math.cos(c.fi * GR));
      cerca(dp, s.r, 1e-9, `${c.id} tangente al plano`);
      cerca(Math.abs(s.centro[1]) * Math.cos(D.G * GR), s.r, 1e-9, `${c.id} tangente al cono`);
      cerca(enPlano(c.fi, d, s.foco), 0, 1e-9, 'el foco está en el plano');
      cerca(dist(s.foco, s.centro), s.r, 1e-9, 'el foco está en la esfera');
      // Un punto de la circunferencia de contacto está en el cono y en la esfera.
      const q = [s.contacto.radio, s.contacto.y, 0];
      cerca(enCono(q), 0, 1e-9, 'contacto en el cono'); cerca(dist(q, s.centro), s.r, 1e-9, 'contacto en la esfera');
    }
  }
  // Circunferencia: los dos focos caen en el centro.
  const ci = D.escena({ caso: 'circunferencia', d: 1, t: 0 });
  cerca(dist(ci.focos[0], ci.focos[1]), 0, 1e-12, 'focos juntos');
});

test('los focos de Dandelin son los focos de la ecuación (u0 ± c, o el vértice − p)', () => {
  for (const id of ['elipse', 'alargada', 'hiperbola']) {
    const e = D.escena({ caso: id, d: 1, t: 0 }), us = e.focos.map(p => D.enPlano(e, p).u).sort((a, b) => a - b);
    const P = e.param;
    cerca(us[0], P.u0 - P.c, 1e-9, id); cerca(us[1], P.u0 + P.c, 1e-9, id);
  }
  const pa = D.escena({ caso: 'parabola', d: 1, t: 0 });
  cerca(D.enPlano(pa, pa.focos[0]).u, pa.param.uv - pa.param.p, 1e-9, 'foco de la parábola');
  cerca(pa.directrices[0].u, pa.param.uv + pa.param.p, 1e-9, 'directriz de la parábola');
});

test('lo que no cambia: la suma, la diferencia, PF = PD y los tramos de tangente', () => {
  for (const c of D.CASOS) for (const d of [0.6, 0.8, 1, 1.2]) {
    const ref = D.escena({ caso: c.id, d, t: 0 });
    for (const t of TS) {
      const e = D.escena({ caso: c.id, d, t }), M = e.medidas;
      cerca(M.PF1, M.PA1, 1e-9, `${c.id} PF₁ = PA₁`);
      if (M.PF2 !== undefined) cerca(M.PF2, M.PA2, 1e-9, `${c.id} PF₂ = PA₂`);
      if (e.tipo === 'elipse' || e.tipo === 'circunferencia') { cerca(M.suma, 2 * e.param.a, 1e-9, 'suma = 2a'); cerca(M.suma, ref.medidas.suma, 1e-9); }
      if (e.tipo === 'hiperbola') cerca(M.dif, 2 * e.param.a, 1e-9, 'diferencia = 2a');
      if (e.tipo === 'parabola') cerca(M.PF1, M.PD, 1e-9, 'PF = PD');
      // Foco y directriz de la misma esfera: PF = e·PD (salvo en la circunferencia, sin directriz).
      if (e.directrices.length) cerca(M.PF1, e.e * Math.abs(e.uv.u - e.directrices[0].u), 1e-9, `${c.id} PF = e·PD`);
      // Las dos columnas de la pieza miden lo mismo.
      const alto = l => l.reduce((s, b) => s + b.alto, 0);
      cerca(alto(e.barras.izq), alto(e.barras.der), 1e-9, `${c.id} columnas`);
    }
  }
});

test('P en t = 0,25 de la elipse queda a igual distancia de los focos; en t = 0,5, en el vértice', () => {
  for (const id of ['elipse', 'alargada']) {
    const e = D.escena({ caso: id, d: 1, t: 0.25 });
    cerca(e.medidas.PF1, e.medidas.PF2, 1e-9, id); cerca(e.medidas.PF1, e.param.a, 1e-9, 'cada tramo mide a');
  }
  const pa = D.escena({ caso: 'parabola', d: 1, t: 0.5 });
  cerca(pa.medidas.PF1, pa.param.p, 1e-9, 'vértice de la parábola: PF = p');
  const hi = D.escena({ caso: 'hiperbola', d: 1, t: 0.5 });
  cerca(hi.medidas.PF1, hi.param.c - hi.param.a, 1e-9, 'vértice de la hipérbola: PF₁ = c − a');
});

test('bajar el plano agranda la curva sin cambiar su forma (e fija, medidas proporcionales a d)', () => {
  for (const c of D.CASOS) {
    // En las curvas abiertas, P recorre el tramo que cabe en el cono dibujado: se compara en el vértice (t = 0,5).
    const t = c.id === 'parabola' || c.id === 'hiperbola' ? 0.5 : 0.3;
    const a = D.escena({ caso: c.id, d: 0.6, t }), b = D.escena({ caso: c.id, d: 1.2, t });
    cerca(a.e, b.e, 1e-12, c.id);
    cerca(b.medidas.PF1 / a.medidas.PF1, 2, 1e-9, `${c.id} PF₁ escala con d`);
    assert.deepEqual(a.encuadre, b.encuadre, 'el encuadre del caso no cambia con d');
  }
});

test('la ecuación en el plano y los errores de entrada', () => {
  assert.equal(D.escena({ caso: 'circunferencia', d: 1.2, t: 0 }).ecuacion, 'x² + y² = 0,56²');
  assert.match(D.escena({ caso: 'elipse', d: 1, t: 0 }).ecuacion, /^x²\/0,58² \+ y²\/0,\d+² = 1$/);
  assert.match(D.escena({ caso: 'hiperbola', d: 1, t: 0 }).ecuacion, /^x²\/[\d,]+² − y²\/[\d,]+² = 1$/);
  assert.match(D.escena({ caso: 'parabola', d: 1, t: 0 }).ecuacion, /^y² = 4·[\d,]+·x$/);
  assert.throws(() => D.escena({ caso: 'nada', d: 1, t: 0 }), /caso/);
  assert.throws(() => D.escena({ caso: 'elipse', d: 3, t: 0 }), /d va/);
  for (const c of D.CASOS) for (const p of D.escena({ caso: c.id, d: 1, t: 0 }).plano.esquinas) assert.ok(p.every(Number.isFinite));
});
