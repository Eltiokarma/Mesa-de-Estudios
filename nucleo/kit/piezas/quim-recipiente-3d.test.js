// Pruebas de la pieza «quim-recipiente-3d»: en cada instante, dentro del matraz están las moléculas que da el motor de
// plantillas/limitante-particulas (avance tras los paquetes que ya ocurrieron); los átomos de cada elemento no cambian
// (nada aparece ni desaparece: se reacomoda); lo que sobra lleva aro solo al final; la balanza marca la masa del motor;
// el respaldo plano y el alt muestran lo mismo; girar no cambia la figura; el presupuesto de triángulos se cumple.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-recipiente-3d.js');
const M = require('../../../plantillas/limitante-particulas/motor.js');

// Los datos que arma una unidad: todo lo químico sale del motor.
function caso(ec, ini, avance, t = 0) {
  const r = M.reaccion(ec), veces = M.porParticulas(r, ini).veces, k = Math.min(veces, Math.floor(avance));
  return { r, veces, k, datos: {
    reactivos: r.reactivos.map(([c, f]) => ({ f, c, n: ini[f] })), productos: r.productos.map(([c, f]) => ({ f, c })),
    veces, avance, t, cuentas: M.avance(r, ini, k), masa: `${M.masa(r, ini)} u`,
  } };
}
const AGUA = { reactivos: [[2, 'H2'], [1, 'O2']], productos: [[2, 'H2O']] };
const FES = { reactivos: [[1, 'Fe'], [1, 'S']], productos: [[1, 'FeS']] };
const ELECTRO = { reactivos: [[2, 'H2O']], productos: [[2, 'H2'], [1, 'O2']] };
const NH3 = { reactivos: [[1, 'N2'], [3, 'H2']], productos: [[2, 'NH3']] };
const MEZCLAS = [[AGUA, { H2: 4, O2: 4 }], [AGUA, { H2: 10, O2: 6 }], [AGUA, { H2: 6, O2: 3 }], [AGUA, { H2: 2, O2: 1 }], [AGUA, { H2: 9, O2: 2 }],
  [FES, { Fe: 8, S: 5 }], [FES, { Fe: 2, S: 8 }], [FES, { Fe: 4, S: 4 }], [ELECTRO, { H2O: 8 }], [ELECTRO, { H2O: 2 }], [NH3, { N2: 3, H2: 6 }]];
const instantes = v => { const xs = []; for (let a = 0; a <= v + 0.5 + 1e-9; a += 0.05) xs.push(Math.round(a * 100) / 100); return xs; };
const sinCeros = o => Object.fromEntries(Object.entries(o).filter(([, n]) => n > 0));
const atomosPor = d => { const c = {}; for (const a of P.escena(d).atomos) c[a.e] = (c[a.e] || 0) + 1; return c; };

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['quim-recipiente-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.ok(P.LUGARES.length >= 30, 'hay lugar para 30 moléculas o más');
});

test('en cada instante, dentro están las moléculas que da el motor', () => {
  for (const [ec, ini] of MEZCLAS) {
    const { veces } = caso(ec, ini, 0);
    for (const a of instantes(veces)) {
      const { datos, r, k } = caso(ec, ini, a);
      assert.deepEqual(P.conteo(datos), sinCeros(M.avance(r, ini, k)), `${JSON.stringify(ini)} en ${a}`);
    }
  }
});

test('los átomos de cada elemento no cambian: la reacción los reacomoda', () => {
  for (const [ec, ini] of MEZCLAS) {
    const { veces, datos: d0 } = caso(ec, ini, 0), base = atomosPor(d0);
    for (const a of instantes(veces)) assert.deepEqual(atomosPor(caso(ec, ini, a, a * 1.3).datos), base, `${JSON.stringify(ini)} en ${a}`);
  }
});

test('lo que sobra lleva aro solo cuando la reacción terminó, y son las moléculas que el motor deja', () => {
  for (const [ec, ini] of MEZCLAS) {
    const { veces, r } = caso(ec, ini, 0), fin = M.porParticulas(r, ini).sobran;
    for (const a of instantes(veces)) {
      const es = P.escena(caso(ec, ini, a).datos), aros = es.moleculas.filter(m => m.aro);
      if (a < veces) { assert.equal(aros.length, 0, `${JSON.stringify(ini)} en ${a}`); continue; }
      const c = {}; for (const m of aros) c[m.f] = (c[m.f] || 0) + 1;
      assert.deepEqual(c, sinCeros(fin), `${JSON.stringify(ini)}: sobrante`);
      assert.ok(aros.every(m => m.tipo === 'reactivo'));
    }
  }
});

test('las moléculas no salen del matraz', () => {
  for (const [ec, ini] of MEZCLAS) {
    const { veces } = caso(ec, ini, 0);
    for (const a of instantes(veces)) for (const x of P.escena(caso(ec, ini, a, a * 2.1).datos).atomos) {
      const y = x.p[1], rr = Math.hypot(x.p[0], x.p[2]);
      assert.ok(y - x.r > -1.35 && y + x.r < 0.85, `altura ${y}`);
      const borde = y < -1.08 ? 1.5 : 1.64 + (0.56 - 1.64) * (y + 1.08) / 1.86;
      assert.ok(rr + x.r < borde + 0.02, `${JSON.stringify(ini)} en ${a}: un ${x.e} toca el vidrio (${rr + x.r} contra ${borde})`);
    }
  }
});

test('la balanza y el rótulo: la masa del motor y lo que hay dentro, en el plano y en el alt', () => {
  const { datos } = caso(AGUA, { H2: 4, O2: 4 }, 1.2);
  assert.equal(datos.masa, '136 u');
  assert.equal(P.dentro(datos), '2 H₂O + 2 H₂ + 3 O₂');
  const s = P.dibujar(datos);
  assert.match(s, /^<svg/);
  assert.doesNotMatch(s, /NaN|undefined|null/);
  assert.match(s, />136 u</);
  assert.match(s, />2 H₂O \+ 2 H₂ \+ 3 O₂</);
  assert.equal((s.match(/class="kit-atomo"/g) || []).length, P.escena(datos).atomos.length);
  assert.match(P.alt(datos), /dentro hay 2 H₂O \+ 2 H₂ \+ 3 O₂\. La balanza marca 136 u\./);
  const fin = caso(AGUA, { H2: 4, O2: 4 }, 2.5).datos;
  assert.match(P.alt(fin), /Sobra O₂, con aro/);
  assert.equal((P.dibujar(fin).match(/class="kit-aro"/g) || []).length, 2);
  // Con FeS, de a uno: el sulfuro de hierro y lo que queda.
  assert.equal(P.dentro(caso(FES, { Fe: 8, S: 5 }, 9).datos), '5 FeS + 3 Fe');
});

test('los colores son de la paleta de elementos; aro, balanza y rótulos en tinta (ningún color de variable)', () => {
  const s = P.dibujar(caso(FES, { Fe: 8, S: 5 }, 9).datos);
  assert.match(s, /var\(--el-Fe/); assert.match(s, /var\(--el-S/);
  assert.doesNotMatch(s, /--c-[a-z]/);
});

test('girar no cambia la figura; la forma no depende del avance ni del tiempo', () => {
  const v = [0.7, -0.2, 1.1];
  assert.ok(Math.abs(Math.hypot(...P.girar(v, 40, -25)) - Math.hypot(...v)) < 1e-12);
  const a = caso(AGUA, { H2: 6, O2: 4 }, 1.7, 3).datos;
  const otraVista = Object.assign({}, a, { vista: { giro: 80, inclinacion: -10 } });
  assert.deepEqual(P.escena(otraVista), P.escena(a));
  assert.equal(P.plano(otraVista).atomos.length, P.plano(a).atomos.length);
  assert.equal(P.forma(a), P.forma(caso(AGUA, { H2: 6, O2: 4 }, 0, 9).datos));
  assert.notEqual(P.forma(a), P.forma(caso(AGUA, { H2: 6, O2: 5 }, 0).datos));
});

test('presupuesto: menos de 20 000 triángulos en la mezcla más grande del juego', () => {
  const { datos } = caso(AGUA, { H2: 10, O2: 6 }, 0);
  const esferas = Object.values(P.cupos(datos)).reduce((s, n) => s + n, 0);
  const porEsfera = 12 * 8 * 2, aros = 16 * 28 * 6 * 2, vidrio = 24 * 2 * 9 * 2;
  assert.ok(esferas * porEsfera + aros + vidrio < 20000, `${esferas} esferas`);
});
