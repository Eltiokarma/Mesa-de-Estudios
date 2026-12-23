// Pruebas de la pieza «arit-feria» (Conjuntos): limpia, pura, de alto fijo, marcada como dibujo de prueba, todo dentro del
// lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo (docs/molde-unidad.md §6),
// en las muestras de abajo y en todas las figuras de la unidad que la usan (Lee, el juego en toda su grilla, la
// predicción, «Mira», la regla y los ejemplos). Usa las cajas de rm-pruebas.js; las pruebas comunes de ese archivo no
// sirven aquí porque prohíben el carmín, que en Conjuntos es el color de C.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./arit-feria.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'tombola', tambor: true, titulo: 'Premio: x es par', bolillas: Array.from({ length: 20 }, (_, i) => ({ t: String(i + 1), color: i % 2 ? 'o' : undefined, marco: i === 6 ? true : undefined })) },
  { escena: 'tombola', titulo: 'Doce bolillas', columnas: 6, bolillas: Array.from({ length: 12 }, (_, i) => ({ t: String(i + 1), marcas: [(i + 1) % 2 ? null : 'o', (i + 1) % 3 ? null : 'i'].filter(Boolean) })) },
  { escena: 'tombola', columnas: 8, bolillas: [14, 3, 9, 14, 20, 3, 6, 9].map((x, k) => ({ t: String(x), tenueDesde: k > 2 ? 1 : undefined, desde: k })), nota: [{ t: 'n(A) = 5', color: 'f', desde: 2 }] },
  { escena: 'loncheras', filasMin: 2, frutas: ['N', 'P', 'M'].map(t => ({ t, color: 'o' })), loncheras: [[], ['N'], ['P'], ['N', 'P'], ['M'], ['N', 'M'], ['P', 'M'], ['N', 'P', 'M']].map((f, k) => ({ frutas: f, marco: k === 3 ? true : undefined })) },
  { escena: 'loncheras', filasMin: 2, frutas: [{ t: 'N', color: 'o' }], loncheras: [{ frutas: [] }, { frutas: ['N'], marco: 'f', rotulo: 'A' }] },
  { escena: 'loncheras', frutas: ['N', 'M', 'P', 'D', 'R'].map(t => ({ t, color: 'o' })), loncheras: [{ frutas: [], rotulo: '?' }, { frutas: ['N', 'M'], rotulo: '?' }, { frutas: ['P', 'D', 'R'], rotulo: '?' }, { frutas: ['N', 'M', 'P', 'D', 'R'], rotulo: '?' }], nota: [{ t: '2 · 2 · 2 · 2 · 2 = 32', color: 'f', desde: 1 }] },
  { escena: 'credenciales', alumnos: ['Ana', 'Beto', 'Ceci', 'Dani', 'Eva', 'Félix', 'Gaby', 'Hugo'].map((t, k) => ({ t, grupos: { o: k % 2 === 0, i: k % 3 === 0, h: k > 4 ? true : null }, copia: k === 1, marco: k === 2 ? 'f' : undefined, desde: k > 5 ? 1 : 0 })) },
  { escena: 'carta', titulo: 'Comedor de la feria', platos: ['arroz', 'sopa', 'cau cau', 'ceviche'], bebidas: ['chicha', { t: 'agua', desde: 1 }], nota: ['Ana: (plato; bebida)', 'Beto: (bebida; plato)'] },
];

// Todas las figuras de la unidad que usan la pieza.
function deLaTeoria() {
  const def = require('../../../contenido/teoria/aritmetica/conjuntos.js');
  for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
  const out = [], add = (donde, pieza, dib) => { if (dib && dib.datos && (dib.pieza || pieza) === P.id) out.push({ donde, datos: dib.datos, estado: dib.estado || {} }); };
  for (const idea of def.ideas) {
    const p = idea.pieza;
    for (const [i, t] of ((idea.lee && idea.lee.tarjetas) || []).entries()) add(`${idea.id} lee ${i + 1}`, t.pieza || p, t.dibujo);
    const j = idea.juega, base = Teoria.inicio(j);
    for (const v of Teoria.grilla(j.controles || [])) add(`${idea.id} juega ${JSON.stringify(v)}`, j.pieza || p, j.dibujo(Object.assign({}, base, v)));
    add(`${idea.id} predice`, idea.predice.pieza || p, idea.predice.dibujo);
    add(`${idea.id} revelar`, idea.predice.pieza || p, idea.predice.revelar);
    for (const [i, paso] of idea.mira.pasos.entries()) add(`${idea.id} mira ${i + 1}`, idea.mira.pieza || p, { datos: idea.mira.datos, estado: paso.estado });
    if (idea.regla.dibujo) add(`${idea.id} regla`, p, idea.regla.dibujo);
    for (const [i, e] of (idea.ejemplos || []).entries()) if (e.figura) add(`${idea.id} ejemplo ${i + 1}`, e.figura.pieza, e.figura);
  }
  return out;
}

const TEORIA = deLaTeoria();
const TODAS = [...MUESTRAS.map((datos, i) => ({ donde: `muestra ${i + 1}`, datos, estado: {} })), ...TEORIA];
const CORTES = [0, 1, 2, 3, 4, 5, 6, 7, 8];

test('arit-feria: hay figuras de la teoría (la prueba no corre en vacío)', () => assert.ok(TEORIA.length >= 20, `${TEORIA.length} figuras`));

test('arit-feria: limpia, pura, con texto alternativo; colores solo de la paleta de conjuntos (sin verde)', () => {
  for (const { donde, datos, estado } of TODAS) {
    const s = P.dibujar(datos, estado);
    assert.ok(!/NaN|undefined|null|Infinity|\btrue\b/.test(s), donde);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), `${donde}: color fijo`);
    assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(s), donde);
    for (const [, t] of s.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14, `${donde}: texto de ${t}`);
    assert.equal(s, P.dibujar(datos, estado), `${donde}: no es pura`);
    assert.ok(P.alt(datos).length > 30, donde);
    for (const [, c] of s.matchAll(/var\(--c-([a-z])\)/g)) assert.ok('oihf'.includes(c), `${donde}: color ${c}`);
  }
});

test('arit-feria: el alto no cambia con el corte; los objetos van marcados como dibujo de prueba', () => {
  for (const { donde, datos, estado } of TODAS) {
    const altos = new Set(CORTES.map(c => R.altoDe(P.dibujar(datos, Object.assign({}, estado, { corte: c })))));
    assert.equal(altos.size, 1, donde);
    assert.match(P.dibujar(datos, estado), /data-objeto="[a-z]+" data-prueba="si"/, donde);
  }
});

test('arit-feria: el juego de las loncheras tiene el mismo alto con 1, 2 o 3 frutas', () => {
  const altos = new Set(TEORIA.filter(f => /^potencia juega/.test(f.donde)).map(f => R.altoDe(P.dibujar(f.datos, f.estado))));
  assert.equal(altos.size, 1, [...altos].join(', '));
});

test('arit-feria: todo cabe en el lienzo con 4 de margen, en todos los cortes', () => {
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const s = P.dibujar(datos, Object.assign({}, estado, { corte: c })), alto = R.altoDe(s);
    for (const b of R.cajas(s)) assert.ok(b.x0 >= 3.99 && b.x1 <= 316.01 && b.y0 >= 3.99 && b.y1 <= alto - 3.99, `${donde} (corte ${c}): ${b.tag} ${b.txt || ''} fuera [${b.x0.toFixed(1)}, ${b.y0.toFixed(1)}, ${b.x1.toFixed(1)}, ${b.y1.toFixed(1)}] de 320 × ${alto}`);
  }
});

test('arit-feria: ningún rótulo pisa a otro rótulo ni a un trazo (salvo los marcos que lo contienen)', () => {
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const bs = R.cajas(P.dibujar(datos, Object.assign({}, estado, { corte: c }))), txt = bs.filter(b => b.tag === 'text'), otros = bs.filter(b => b.tag !== 'text' && !b.caja);
    for (let i = 0; i < txt.length; i++) {
      for (let j = i + 1; j < txt.length; j++) assert.ok(!R.pisa(txt[i], txt[j]), `${donde} (corte ${c}): «${txt[i].txt}» pisa «${txt[j].txt}»`);
      for (const x of otros) assert.ok(!R.pisa(txt[i], x), `${donde} (corte ${c}): «${txt[i].txt}» pisa un ${x.tag}`);
    }
  }
});

test('arit-feria: cada escena dibuja lo que trae; tenueDesde apaga la bolilla solo desde su corte', () => {
  const t = MUESTRAS[2], s0 = P.dibujar(t, { corte: 0 }), s8 = P.dibujar(t, { corte: 8 });
  assert.equal((s0.match(/<g opacity="0.4">/g) || []).length, 0);
  assert.equal((s8.match(/<g opacity="0.4">/g) || []).length, 5);
  const l = P.dibujar(MUESTRAS[3], {});
  assert.equal((l.match(/var\(--c-o\)/g) || []).length, 3, 'tres frutas con el color de A');
  assert.equal((l.match(/stroke-width="3"/g) || []).length, 1, 'una lonchera marcada');
  const c = P.dibujar(MUESTRAS[6], { corte: 1 });
  for (const a of MUESTRAS[6].alumnos) assert.ok(c.includes(`>${a.t}<`), a.t);
});
