// Pruebas de nucleo/circuitos3d.js (Mesa 6, 17 dic 2026): lo que dice la mesa «El tablero de los focos» coincide con un
// cálculo aparte (resistencias en serie y en paralelo a mano, sin el motor), las corrientes de los cables cumplen la
// regla de los nudos, las cargas corren a una rapidez proporcional a la corriente y la vuelta de la animación empalma.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./circuitos3d.js');

const CASOS = C.CASOS.map(c => c.valor);
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
// Cálculo aparte: R_eq y la potencia de cada foco con las fórmulas de serie y paralelo (focos de 6 Ω, pilas de 1,5 V).
const par = (...rs) => 1 / rs.reduce((s, r) => s + 1 / r, 0);
function aMano(caso, p, q) {
  const R = 6, e = 1.5 * p, sano = n => n !== q;
  const fila = n => Array.from({ length: n }, (_, i) => i + 1);
  if (caso === 'uno' || caso === 'serie' || caso === 'navidad') {
    const ns = fila(caso === 'uno' ? 1 : caso === 'serie' ? 2 : 6), abierto = ns.some(n => !sano(n));
    const I = abierto ? 0 : e / (R * ns.length);
    return { I, P: ns.map(() => I * I * R), V1: abierto ? (q === 1 ? e : 0) : I * R };
  }
  if (caso === 'paralelo' || caso === 'casa') {
    const ns = fila(caso === 'paralelo' ? 2 : 3), vivos = ns.filter(sano).length;
    return { I: vivos * e / R, P: ns.map(n => (sano(n) ? e * e / R : 0)), V1: e };
  }
  // mixto: el 1 en serie con el 2 ∥ 3
  if (q === 1) return { I: 0, P: [0, 0, 0], V1: e };
  const Rp = q === 2 ? R : par(R, R), I = e / (R + Rp), Vp = I * Rp;
  return { I, P: [I * I * R, q === 2 ? 0 : Vp * Vp / R, Vp * Vp / R], V1: I * R };
}

test('lo que da el motor coincide con el cálculo a mano en todos los montajes, pilas y focos quemados', () => {
  for (const caso of CASOS) for (let p = 1; p <= 4; p++) for (const q of [0, 1, 2]) {
    const r = C.resolver({ caso, p, q }), m = aMano(caso, p, q);
    const nombre = `${caso} p=${p} q=${q}`;
    assert.ok(cerca(r.I, m.I), `${nombre}: I ${r.I} ≠ ${m.I}`);
    assert.ok(cerca(r.amperimetro.I, m.I), `${nombre}: el amperímetro marca ${r.amperimetro.I}`);
    assert.ok(cerca(r.voltimetro.V, m.V1), `${nombre}: el voltímetro marca ${r.voltimetro.V} y no ${m.V1}`);
    r.focos.forEach((x, i) => assert.ok(cerca(x.P, m.P[i]), `${nombre}: P del foco ${x.n}`));
    if (m.I > 0) assert.ok(cerca(r.Req, 1.5 * p / m.I), nombre); else assert.equal(r.Req, Infinity);
    // la energía: la pila entrega lo que los focos convierten
    assert.ok(cerca(r.Ptotal, r.eps * r.I), `${nombre}: P total`);
  }
});

test('el brillo sale de la potencia: mismo orden, 0 en un foco quemado o sin corriente y 1 con 6 W', () => {
  for (const caso of CASOS) for (let p = 1; p <= 4; p++) for (const q of [0, 1, 2]) {
    const fs = C.resolver({ caso, p, q }).focos;
    for (const a of fs) {
      assert.ok(cerca(a.brillo, Math.min(1, Math.sqrt(a.P / 6))));
      if (a.quemado || a.P === 0) assert.equal(a.brillo, 0);
      for (const b of fs) if (a.P > b.P + 1e-9) assert.ok(a.brillo > b.brillo);
    }
  }
  assert.equal(C.resolver({ caso: 'uno', p: 4, q: 0 }).focos[0].brillo, 1);
  // en serie brillan menos que en paralelo con la misma pila (la cuarta parte de la potencia)
  const s = C.resolver({ caso: 'serie', p: 2, q: 0 }).focos[0], pa = C.resolver({ caso: 'paralelo', p: 2, q: 0 }).focos[0];
  assert.ok(cerca(pa.P, 4 * s.P) && pa.brillo > s.brillo);
});

test('quemar un foco: en serie se apagan todos; en paralelo los otros siguen igual', () => {
  for (const caso of ['serie', 'navidad']) for (const q of [1, 2]) assert.ok(C.resolver({ caso, p: 4, q }).focos.every(x => x.P === 0), caso);
  const casa = C.resolver({ caso: 'casa', p: 4, q: 0 }), casaQ = C.resolver({ caso: 'casa', p: 4, q: 2 });
  assert.ok(cerca(casaQ.focos[0].P, casa.focos[0].P) && cerca(casaQ.focos[2].P, casa.focos[2].P) && casaQ.focos[1].P === 0);
  // mixto: si se quema el 2, el 1 baja y el 3 sube
  const mx = C.resolver({ caso: 'mixto', p: 4, q: 0 }), mxQ = C.resolver({ caso: 'mixto', p: 4, q: 2 });
  assert.ok(mxQ.focos[0].P < mx.focos[0].P && mxQ.focos[2].P > mx.focos[2].P);
  // un foco que el montaje no tiene no cambia nada
  assert.ok(cerca(C.resolver({ caso: 'uno', p: 3, q: 2 }).I, C.resolver({ caso: 'uno', p: 3, q: 0 }).I));
});

test('cada cable lleva un múltiplo de 1/24 A (la vuelta empalma) y en cada nudo entra lo que sale', () => {
  for (const caso of CASOS) for (let p = 1; p <= 4; p++) for (const q of [0, 1, 2]) {
    const r = C.resolver({ caso, p, q });
    for (const c of r.cables) {
      assert.ok(c.exacto < 1e-9, `${caso} ${p} ${q} ${c.id}: ${c.I} A no es múltiplo de 1/24`);
      if (!c.punta) assert.ok(cerca(c.pasos, Math.round(c.I * 48)));
      else assert.ok(c.I < 1e-12, 'las puntas del voltímetro no llevan corriente');
    }
    // nudos: en cada punto, la corriente que llega por cables y focos es la que sale (sentido de cada cable: puntos[0] → puntos[1])
    const mt = C.montaje(caso, p), balance = new Map(), sumar = (pt, I) => { const k = pt.join(','); balance.set(k, (balance.get(k) || 0) + I); };
    for (const c of r.cables) { sumar(c.puntos[0], -c.I); sumar(c.puntos[1], c.I); }
    for (const x of r.focos) { sumar(x.de, -x.I); sumar(x.a, x.I); }
    sumar(mt.puntos.r1, -r.amperimetro.I); sumar(mt.puntos.r0, r.amperimetro.I);
    sumar(mt.puntos.n, -r.I); sumar(mt.puntos.p, r.I);
    for (const [k, v] of balance) assert.ok(Math.abs(v) < 1e-9, `${caso} ${p} ${q}: el nudo ${k} no cuadra (${v})`);
  }
});

test('las cargas: parejas, siempre sobre su cable, con rapidez proporcional a I y la vuelta sin salto', () => {
  const r = C.resolver({ caso: 'casa', p: 4, q: 0 });
  const clave = ps => ps.map(p => p.map(v => v.toFixed(6)).join(',')).sort().join(' ');
  for (const c of r.cables.filter(x => !x.punta)) {
    const a = C.cargasEn(c, 0), b = C.cargasEn(c, C.T_VUELTA);
    assert.ok(a.length >= 1);
    assert.equal(clave(a), clave(b), `${c.id}: la vuelta empalma`);
    for (const p of C.cargasEn(c, 3.3)) {
      const [u, v] = c.puntos, L = Math.hypot(v[0] - u[0], v[1] - u[1]);
      const d1 = Math.hypot(p[0] - u[0], p[1] - u[1]), d2 = Math.hypot(v[0] - p[0], v[1] - p[1]);
      assert.ok(Math.abs(d1 + d2 - L) < 1e-9, `${c.id}: la carga está sobre el cable`);
    }
  }
  // rapidez: lo que avanza una carga en un instante corto, entre cables de la casa (3 A, 2 A y 1 A)
  const avance = c => { const L = C.largo(c.puntos), n = Math.max(1, Math.round(L / 0.24)); return c.pasos * (L / n) / C.T_VUELTA; };
  const porI = r.cables.filter(c => !c.punta && c.I > 0).map(c => avance(c) / c.I);
  const m = porI.reduce((s, x) => s + x, 0) / porI.length;
  for (const x of porI) assert.ok(Math.abs(x / m - 1) < 0.15, 'rapidez proporcional a I (con la separación de cada cable, ±15 %)');
  // sin corriente, quietas
  const ab = C.resolver({ caso: 'serie', p: 4, q: 1 });
  for (const c of ab.cables) assert.equal(clave(C.cargasEn(c, 0)), clave(C.cargasEn(c, 5)));
});

test('la escena: rótulos con los números del motor y medidores dentro de su escala', () => {
  for (const caso of CASOS) for (let p = 1; p <= 4; p++) for (const q of [0, 1, 2]) {
    const { datos, medidas } = C.escena({ caso, p, q, t: 2 });
    assert.ok(datos.amperimetro.fraccion >= 0 && datos.amperimetro.fraccion <= 1 && cerca(datos.amperimetro.fraccion, medidas.I / C.ESCALA_A));
    assert.ok(datos.voltimetro.fraccion >= 0 && datos.voltimetro.fraccion <= 1);
    assert.match(datos.fem.rotulo, /^ε = /);
    for (const r of datos.rotulos) assert.match(r.texto, /^P[₁-₆] = /);
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(datos)), `${caso} ${p} ${q}`);
  }
  const d = C.escena({ caso: 'serie', p: 4, q: 0, t: 0 }).datos;
  assert.equal(d.amperimetro.rotulo, 'I = 0,5 A');
  assert.equal(d.voltimetro.rotulo, 'V₁ = 3 V');
  assert.deepEqual(d.rotulos.map(r => r.texto), ['P₁ = 1,5 W', 'P₂ = 1,5 W']);
});
