// Pruebas de la pieza «quim-celda» (rehecha el 10 dic 2026, etapa 17): las flechas y los puntos de electrones van solo
// sobre el alambre (arriba de los vasos) y los iones solo abajo; los iones y los electrodos van en tinta; cada electrodo
// lleva su polo; y, con números (docs/molde-unidad.md §6), ningún rótulo se sale ni pisa a otro. Más las comunes del kit.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-celda.js');

// Comunes: sin NaN ni colores fijos, texto de 14 o más, solo tokens de variable, sin ids ni scripts, pura y alto fijo.
function sana(svg) {
  assert.ok(!/NaN|undefined|null|Infinity/.test(svg), svg.match(/.{30}(NaN|undefined|null|Infinity).{10}/));
  assert.ok(!/#[0-9a-f]{3,6}\b/i.test(svg), 'sin colores fijos');
  assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(svg));
  for (const [, t] of svg.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14, `texto de ${t}`);
  for (const [, c] of svg.matchAll(/var\(--c-([a-z])\)/g)) assert.ok(['i', 'f'].includes(c), `color ${c}: solo electrones (turquesa) y potencial (violeta)`);
}
const alto = svg => svg.match(/viewBox="0 0 320 ([\d.]+)"/)[1];
const solapan = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

const G = { tipo: 'galvanica', izq: { electrodo: 'Zn', disolucion: 'Zn²⁺', rol: 'ánodo', polo: '−', proceso: 'oxidación' }, der: { electrodo: 'Cu', disolucion: 'Cu²⁺', rol: 'cátodo', polo: '+', proceso: 'reducción' },
  electrones: 'der', iones: true, medidor: '1,10 V', desde: { iones: 1, roles: 2 } };
const E = { tipo: 'electrolitica', fuente: 'izq', disolucion: 'NaCl fundido', cationes: 'Na⁺', aniones: 'Cl⁻', izq: { electrodo: 'C', rol: 'ánodo', polo: '+', proceso: 'oxidación', producto: 'Cl₂', gas: true },
  der: { electrodo: 'C', rol: 'cátodo', polo: '−', proceso: 'reducción', producto: 'Na' }, electrones: 'der', iones: true, medidor: '5 A' };
const espejo = d => Object.assign({}, d, { izq: d.der, der: d.izq, electrones: d.electrones === 'der' ? 'izq' : 'der', fuente: d.fuente === 'izq' ? 'der' : 'izq' });
const CASOS = [G, espejo(G), E, espejo(E), Object.assign({}, G, { alambre: false, puente: false, electrones: null, iones: false, medidor: null }), Object.assign({}, G, { flujo: 0.3 }), Object.assign({}, E, { flujo: 0.7 }),
  Object.assign({}, E, { disolucion: 'Na₂SO₄ en agua', cationes: 'Na⁺', aniones: 'SO₄²⁻', izq: Object.assign({}, E.izq, { producto: 'O₂' }), der: Object.assign({}, E.der, { producto: 'H₂', gas: true }) }),
  Object.assign({}, G, { izq: Object.assign({}, G.izq, { electrodo: 'Mg', disolucion: 'Mg²⁺' }), der: Object.assign({}, G.der, { electrodo: 'Ag', disolucion: 'Ag⁺' }), medidor: '3,17 V' })];

test('se registra en el kit', () => assert.equal(Kit.piezas['quim-celda'], P));
test('fidelidad: electrones sobre el alambre, iones abajo; los iones y los electrodos, en tinta', () => {
  for (const d of [G, E, espejo(G), espejo(E)]) {
    const s = P.dibujar(d, { corte: 2 });
    const grupo = g => s.match(new RegExp('class="' + g + '[^"]*">(.*?)</g>(?=<g class|</svg>)'))[1];
    const ys = g => [...grupo(g).matchAll(/y[12]="([\d.]+)"/g)].map(x => +x[1]);
    assert.ok(ys('kit-electrones').every(y => y < 40), d.tipo);
    assert.ok(ys('kit-iones').every(y => y > 60), d.tipo);
    assert.ok(!/var\(--c-/.test(grupo('kit-iones')), 'los iones van en tinta, con su signo');
    assert.ok(/var\(--c-i\)/.test(grupo('kit-electrones')), 'los electrones, en turquesa');
    assert.ok(!/class="kit-electrodo"[^>]*var\(--c-/.test(s), 'los electrodos, en tinta');
  }
  assert.ok(!/kit-iones/.test(P.dibujar(G, { corte: 0 })));
});
test('los iones van hacia donde deben: cationes al cátodo y aniones al ánodo, esté donde esté cada uno', () => {
  for (const d of [G, espejo(G), E, espejo(E)]) {
    const s = P.dibujar(d, { corte: 2 }), q = s.match(/class="kit-iones[^"]*">(.*?)<\/g>(?=<g class|<\/svg>)/)[1];
    // Cada flecha: una línea (x1 → x2) seguida de su punta; después, el círculo del ion, con «+» (dos trazos) o «−» (uno).
    const flechas = [...q.matchAll(/<line x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"[^>]*\/><path[^>]*\/><\/g><circle[^>]*\/><path d="([^"]+)"/g)].map(m => ({ der: +m[2] > +m[1], mas: /V/.test(m[3]) }));
    assert.equal(flechas.length, 2);
    const catDer = d.der.rol === 'cátodo';
    for (const f of flechas) assert.equal(f.der, f.mas ? catDer : !catDer, `${d.tipo}: ${f.mas ? 'catión' : 'anión'} mal dirigido`);
  }
});
test('polos: el rol lleva su signo, y la fuente pone el «+» del lado que dicen los datos', () => {
  assert.match(P.dibujar(G, { corte: 2 }), />ánodo \(−\)<.*>cátodo \(\+\)</);
  for (const lado of ['izq', 'der']) {
    const g = P.geometria(Object.assign({}, E, { fuente: lado })), mas = g.textos.find(t => t.txt === '+'), menos = g.textos.find(t => t.txt === '−');
    assert.equal(mas.x0 < menos.x0, lado === 'izq');
  }
});
test('lo que no está conectado se dibuja punteado, y el voltímetro sin lectura dice «V»', () => {
  const s = P.dibujar(Object.assign({}, G, { alambre: false, puente: false, medidor: null, electrones: null, iones: false }), {});
  assert.match(s, /class="kit-alambre"[^>]*stroke-dasharray/); assert.match(s, /class="kit-puente"[^>]*stroke-dasharray/); assert.match(s, />V<\/text>/);
  const c = P.dibujar(G, { corte: 2 });
  assert.ok(!/class="kit-alambre"[^>]*stroke-dasharray/.test(c)); assert.match(c, /fill="var\(--c-f\)"[^>]*>1,10 V</);
});
test('con números: ningún rótulo se sale del lienzo ni pisa a otro', () => {
  for (const d of CASOS) for (const corte of [0, 2]) {
    const g = P.geometria(d, { corte });
    for (const t of g.textos) assert.ok(t.x0 >= g.M - 0.5 && t.x1 <= g.W - g.M + 0.5 && t.y0 >= 0 && t.y1 <= g.H, `«${t.txt}» se sale`);
    for (let i = 0; i < g.textos.length; i++) for (let j = i + 1; j < g.textos.length; j++) assert.ok(!solapan(g.textos[i], g.textos[j]), `«${g.textos[i].txt}» pisa «${g.textos[j].txt}» (${d.tipo})`);
  }
});
test('comunes: sana, pura, alto fijo y alt', () => {
  for (const d of CASOS) {
    const s0 = P.dibujar(d, { corte: 0 }), s2 = P.dibujar(d, { corte: 2 });
    sana(s0); sana(s2); assert.equal(s2, P.dibujar(d, { corte: 2 })); assert.equal(alto(s0), alto(s2)); assert.equal(alto(s0), '236');
  }
  assert.match(P.alt(G), /por el alambre/); assert.match(P.alt(E), /sale Cl₂/);
});
test('flujo y grosor: sin ellos el dibujo no cambia; electrones solo en el alambre, iones en el puente', () => {
  assert.equal(P.dibujar(Object.assign({}, G, { grosor: { izq: 1, der: 1 } }), { corte: 2 }), P.dibujar(G, { corte: 2 }));
  for (const d of [G, E]) for (const electrones of ['der', 'izq']) {
    const dd = Object.assign({}, d, { electrones });
    const a = P.dibujar(Object.assign({}, dd, { flujo: 0.2 }), { corte: 2 }), b = P.dibujar(Object.assign({}, dd, { flujo: 0.7 }), { corte: 2 });
    sana(a); assert.notEqual(a, b, 'los puntos avanzan con flujo');
    assert.equal(a, P.dibujar(Object.assign({}, dd, { flujo: 3.2 }), { corte: 2 }), 'periódico en s');
    const cy = g => [...(a.match(new RegExp(`class="${g}">(.*?)</g>`)) || ['', ''])[1].matchAll(/cy="([\d.]+)"/g)].map(x => +x[1]);
    const e = cy('kit-flujo-e');
    assert.ok(e.length > 4 && e.every(y => y < 96), `${d.tipo}: electrones sobre el alambre`);
    if (d.tipo === 'galvanica') { const io = cy('kit-flujo-iones'); assert.ok(io.length > 2 && io.every(y => y > 80), 'iones en el puente'); }
  }
  // Sentido: con flujo creciente, el primer electrón del tramo de arriba se corre hacia donde dice `electrones`.
  const x1 = (s, el) => +P.dibujar(Object.assign({}, G, { electrones: el, flujo: s }), { corte: 2 }).match(/kit-flujo-e">.*?cx="([\d.]+)" cy="40"/)[1];
  assert.ok(x1(0.3, 'der') > x1(0.1, 'der'));
  assert.ok(x1(0.3, 'izq') < x1(0.1, 'izq'));
  assert.ok(!/kit-flujo-e/.test(P.dibujar(Object.assign({}, G, { flujo: 0.5, desde: { electrones: 1 } }), { corte: 0 })));
  const w = g => +P.dibujar(Object.assign({}, G, { grosor: { izq: g } }), { corte: 2 }).match(/class="kit-electrodo" x="[\d.]+" y="62" width="([\d.]+)"/)[1];
  assert.equal(w(1), 14); assert.ok(w(0.5) < 14 && w(1.5) > 14);
});
