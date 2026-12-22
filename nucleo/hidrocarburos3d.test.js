// Pruebas de nucleo/hidrocarburos3d.js: los valores se calculan aquí a mano (largos y ángulos de tabla), sin el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('./hidrocarburos3d.js');
const MH = require('../plantillas/hidrocarburos/motor.js');
const casi = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const m = (caso, i, giro = 0) => H.escena({ caso, giro }).moleculas[i];

test('fórmulas: C₂H₆, C₂H₄, C₄H₈, C₅H₁₂, C₂H₂, C₆H₆ y C₆H₁₂; cis/trans y las cadenas C₅ comparten fórmula', () => {
  const de = c => H.escena({ caso: c, giro: 0 }).moleculas.map(x => x.formula);
  assert.deepEqual(de('simple'), ['C₂H₆', 'C₂H₄']);
  assert.deepEqual(de('lados'), ['C₄H₈', 'C₄H₈']);
  assert.deepEqual(de('cadena'), ['C₅H₁₂', 'C₅H₁₂']);
  assert.deepEqual(de('recto'), ['C₂H₄', 'C₂H₂']);
  assert.deepEqual(de('anillos'), ['C₆H₆', 'C₆H₁₂']);
  assert.deepEqual(H.CASOS.filter(c => H.escena({ caso: c }).mismaFormula), ['lados', 'cadena']);
});

test('cada carbono suma 4 enlaces, cada H uno, con los largos de tabla y sin átomos encimados', () => {
  const L = { 1: 154, 1.5: 140, 2: 134, 3: 120 };
  for (const c of H.CASOS) for (const x of H.escena({ caso: c }).moleculas) {
    x.atomos.forEach(a => casi(x.enlaces.filter(e => e.a === a.id || e.b === a.id).reduce((s, e) => s + e.orden, 0), a.t === 'C' ? 4 : 1));
    for (const e of x.enlaces) { const A = x.atomos[e.a], B = x.atomos[e.b]; casi(dist(A.pos, B.pos), A.t === B.t ? L[e.orden] : x.id === 'etino' ? 106 : 109, 1e-6); }
    for (const a of x.atomos) for (const b of x.atomos) if (a.id < b.id) assert.ok(dist(a.pos, b.pos) > 100, `${x.id} ${a.id}-${b.id}`);
  }
});

test('ángulos: 109,47° en los sp³, 120° en eteno y benceno, 180° en el etino', () => {
  const ang = { etano: 109.4712, pentano: 109.4712, dimetilpropano: 109.4712, ciclohexano: 109.4712, eteno: 120, benceno: 120, etino: 180 };
  for (const c of H.CASOS) for (const x of H.escena({ caso: c }).moleculas) if (ang[x.id]) for (const a of x.atomos.filter(q => q.t === 'C')) {
    const v = x.enlaces.filter(e => e.a === a.id || e.b === a.id).map(e => x.atomos[e.a === a.id ? e.b : e.a].pos);
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) casi(H.angulo(v[i], a.pos, v[j]), ang[x.id], 1e-3);
  }
  casi(m('recto', 0).angulo, 120); casi(m('recto', 1).angulo, 180, 1e-4);
});

test('CH₃ del but-2-eno: cis 134 + 2·154·cos 60° = 288 pm; trans, raíz de 288² + (308 · sen 60°)² = 392,5 pm', () => {
  casi(m('lados', 0).distancia, 288, 1e-6);
  casi(m('lados', 1).distancia, 392.5455, 1e-3);
});

test('girar media molécula de etano da la misma forma que el motor de la plantilla; el eteno no cambia', () => {
  for (let g = 0; g < 360; g += 15) {
    const x = m('simple', 0, g), c = MH.conformacion('etano', g);
    c.atomos.forEach((a, i) => casi(dist(x.pos[i], [-a.pos[1] * 154, a.pos[0] * 154, a.pos[2] * 154]), 0));
    assert.deepEqual(m('simple', 1, g).pos, m('simple', 1, 0).pos);
    assert.equal(x.forma, { 0: 'eclipsada', 60: 'alternada' }[g % 120] || 'intermedia');
  }
});

test('la lámina: planos enteros eteno (6), etino (4) y benceno (12); el ciclohexano no apoya ninguno', () => {
  const p = c => H.escena({ caso: c, giro: 75, lamina: 'si' }).moleculas.map(x => [x.enPlano, x.total]);
  assert.deepEqual(p('recto'), [[6, 6], [4, 4]]);
  assert.deepEqual(p('anillos'), [[12, 12], [0, 18]]);
  assert.deepEqual(p('lados'), [[8, 12], [8, 12]]);                 // 4 C, los 2 H del doble y un H de cada CH₃
  assert.deepEqual(p('cadena'), [[7, 17], [5, 17]]);                // 5 C y 2 H; 3 C y 2 H
});

test('la silla: desnivel de 154/3 = 51,3 pm entre carbonos vecinos; el benceno, 0', () => {
  casi(m('anillos', 0).desnivel, 0); casi(m('anillos', 1).desnivel, 51.3333, 1e-3);
});

test('ebullición de la tabla del motor: pentano 36,1 °C y 2,2-dimetilpropano 9,5 °C', () => {
  assert.equal(m('cadena', 0).teb, 36.1); assert.equal(m('cadena', 1).teb, 9.5);
});

test('los modelos quedan sobre la mesada y no se tocan entre sí al girar', () => {
  for (const c of H.CASOS) for (let g = 0; g < 360; g += 30) {
    const [a, b] = H.escena({ caso: c, giro: g }).datos.modelos.map(q => q.atomos.map(x => { const r = H.girarY(x.pos, q.giro); return r.map((v, i) => v + q.en[i]); }));
    for (const p of a.concat(b)) assert.ok(p[1] > 0.4, `${c}: ${p[1]}`);
    for (const p of a) for (const q of b) assert.ok(dist(p, q) > 0.6, `${c} a ${g}°: ${dist(p, q)}`);
  }
});
