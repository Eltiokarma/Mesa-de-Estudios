// Pruebas de la pieza «rm-traslados» (Traslados y puntos cardinales): limpia, pura, de alto fijo, con sus objetos marcados
// como dibujo de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y
// no a ojo (docs/molde-unidad.md §6), en todas las figuras de la unidad que la usan (Lee, el juego en toda su grilla, la
// predicción, «Mira» paso a paso, la regla, «En el mundo», los ejemplos, «Así se resuelve» y «Ahora tú» en 60 semillas, y las
// mesas del laboratorio). Además: sin verde; el plano girado manda cada rumbo adonde dice la flecha N; las cartas y las barras
// suman lo mismo; y cada torre respeta la regla de los discos.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-traslados.js');
const R = require('./rm-pruebas.js');
const { formas, toca } = require('./rm-trazos.test.js');

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/traslados-y-puntos-cardinales.js');
  for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
  const out = [], add = (donde, pieza, dib) => { if (dib && dib.datos && (dib.pieza || pieza) === P.id) out.push({ donde, datos: dib.datos, estado: dib.estado || {} }); };
  for (const idea of def.ideas) {
    const p = idea.pieza;
    for (const [i, t] of idea.lee.tarjetas.entries()) add(`${idea.id} lee ${i + 1}`, t.pieza || p, t.dibujo);
    const j = idea.juega, base = Teoria.inicio(j);
    for (const v of Teoria.grilla(j.controles)) add(`${idea.id} juega ${JSON.stringify(v)}`, j.pieza || p, j.dibujo(Object.assign({}, base, v)));
    add(`${idea.id} predice`, p, idea.predice.dibujo);
    add(`${idea.id} revelar`, p, idea.predice.revelar);
    for (const [i, paso] of idea.mira.pasos.entries()) add(`${idea.id} mira ${i + 1}`, p, { datos: idea.mira.datos, estado: paso.estado });
    add(`${idea.id} regla`, p, idea.regla.dibujo);
    add(`${idea.id} mundo`, p, idea.mundo.figura);
    for (const [i, e] of idea.ejemplos.entries()) add(`${idea.id} ejemplo ${i + 1}`, p, e.figura);
    for (let s = 0; s < semillas; s++) {
      const a = idea.ahoraTu.generar(s), r = idea.resuelve.generar(s);
      add(`${idea.id} ahora tú ${s}`, p, a.dibujo);
      add(`${idea.id} ahora tú ${s} solución`, p, a.solucion.dibujo);
      add(`${idea.id} resuelve ${s}`, p, r.dibujo);
      for (const [k, x] of r.pasos.entries()) add(`${idea.id} resuelve ${s} paso ${k + 1}`, p, x.dibujo);
    }
  }
  for (const m of def.laboratorio) if (m.pieza === P.id) for (const v of Teoria.grilla(m.controles)) add(`mesa ${m.id} ${JSON.stringify(v)}`, m.pieza, m.dibujo(Object.assign({}, Teoria.inicio(m), v)));
  return out;
}
const TODAS = deLaTeoria(60);
const cortes = d => (d.porPasos || d.versiones ? [0, 1, 2, 3, 4, 5] : [0]);

test('hay figuras de las cuatro escenas y de las tres ideas (la prueba no corre en vacío)', () => {
  assert.ok(TODAS.length > 900, `${TODAS.length} figuras`);
  for (const e of ['calles', 'torre', 'cartas', 'hormiga']) assert.ok(TODAS.some(f => f.datos.escena === e), e);
  for (const id of ['camino-y-flecha', 'torre-que-se-muda', 'pasar-un-numero']) assert.ok(TODAS.some(f => f.donde.startsWith(id)), id);
});

test('limpia y pura: sin colores fijos ni verde, texto de 14 o más, con texto alternativo y marcada como prueba', () => {
  for (const { donde, datos, estado } of TODAS) {
    const s = P.dibujar(datos, estado);
    assert.ok(!/NaN|undefined|null|Infinity/.test(s), donde);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s) && !/var\(--c-d\)/.test(s), `${donde}: color`);
    assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(s), donde);
    for (const [, t] of s.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14, `${donde}: texto de ${t}`);
    assert.equal(s, P.dibujar(datos, estado), `${donde}: no es pura`);
    assert.ok(P.alt(datos).length > 30 && !/NaN|undefined/.test(P.alt(datos)), donde);
    if (datos.escena !== 'cartas' || datos.ana) assert.match(s, /data-objeto="[a-z]+" data-prueba="si"/, donde);
  }
});

test('el alto no cambia con el corte ni al mover los controles del juego o de la mesa', () => {
  const altos = {};
  for (const { donde, datos, estado } of TODAS) {
    const hs = new Set([estado.corte || 0, ...cortes(datos)].map(c => R.altoDe(P.dibujar(datos, { corte: c }))));
    assert.equal(hs.size, 1, donde);
    const m = donde.match(/^(\S+ juega|mesa \S+)/);
    if (m) (altos[m[1]] = altos[m[1]] || new Set()).add([...hs][0]);
  }
  assert.equal(Object.keys(altos).length, 6);
  for (const [k, v] of Object.entries(altos)) assert.equal(v.size, 1, `${k}: ${[...v]}`);
});

test('todo cabe en el lienzo con 4 de margen y ningún rótulo pisa a otro ni a un trazo', () => {
  const malos = [];
  for (const { donde, datos } of TODAS) for (const c of cortes(datos)) {
    const s = P.dibujar(datos, { corte: c }), alto = R.altoDe(s), bs = R.cajas(s), txt = bs.filter(b => b.tag === 'text');
    for (const b of bs) if (!(b.x0 >= 3.99 && b.x1 <= 316.01 && b.y0 >= 3.99 && b.y1 <= alto - 3.99)) malos.push(`${donde}: ${b.tag} ${b.txt || ''} fuera [${b.x0.toFixed(1)}, ${b.y0.toFixed(1)}, ${b.x1.toFixed(1)}, ${b.y1.toFixed(1)}] de ${alto}`);
    if (datos.escena === 'hormiga') continue;
    const fs = formas(s);
    txt.forEach((t, i) => {
      for (const u of txt.slice(i + 1)) if (R.pisa(t, u)) malos.push(`${donde}: «${t.txt}» pisa «${u.txt}»`);
      for (const f of fs) if (toca(t, f)) malos.push(`${donde}: «${t.txt}» pisa un ${f.tag}`);
    });
  }
  assert.deepEqual([...new Set(malos)].slice(0, 25), [], `${malos.length} choques`);
});

test('el plano girado: cada rumbo va adonde manda la flecha N (al norte, hacia la flecha; al este, un cuarto de vuelta horario)', () => {
  const N = { arriba: [0, -1], der: [1, 0], abajo: [0, 1], izq: [-1, 0] };
  for (const [norte, [nx, ny]] of Object.entries(N)) {
    const fin = dir => { const g = P.geometria({ escena: 'calles', norte, tramos: [{ dir, n: 2 }] }); return [g.pts[1][0] - g.pts[0][0], g.pts[1][1] - g.pts[0][1]].map(v => v + 0); };
    assert.deepEqual(fin('N'), [2 * nx, 2 * ny].map(v => v + 0), norte);
    assert.deepEqual(fin('S'), [-2 * nx, -2 * ny].map(v => v + 0), norte);
    assert.deepEqual(fin('E'), [-2 * ny, 2 * nx].map(v => v + 0), norte);
    assert.deepEqual(fin('O'), [2 * ny, -2 * nx].map(v => v + 0), norte);
  }
});

test('la torre: ningún disco grande va sobre uno chico, y están todos', () => {
  for (const { donde, datos } of TODAS) if (datos.escena === 'torre') for (const v of datos.versiones || [datos]) {
    for (const p of v.palos) for (let i = 1; i < p.length; i++) assert.ok(p[i] < p[i - 1], donde);
    assert.deepEqual(v.palos.flat().sort((a, b) => a - b), Array.from({ length: datos.grande }, (_, k) => k + 1), donde);
  }
});

test('las cartas: el total no cambia al pasar, y lo que dice el dibujo es la suma de sus cartas', () => {
  for (const { donde, datos } of TODAS) if (datos.escena === 'cartas' && datos.ana) for (const v of datos.versiones || [{}]) {
    const d = Object.assign({}, datos, v), s = P.dibujar(Object.assign({}, d, { versiones: undefined }), {});
    const pasa = d.pasa || [], a = [...s.matchAll(/(Ana|Beto) suma (\d+)</g)].map(m => +m[2]), sum = xs => xs.reduce((x, y) => x + y, 0);
    // Con verSumas: false (auditoría, 23 dic) el dibujo no escribe ninguna suma: sumar es parte del ejercicio.
    assert.deepEqual(a, d.verSumas === false ? [] : [sum(d.ana) - sum(pasa), sum(d.beto) + sum(pasa)], donde);
  }
});
