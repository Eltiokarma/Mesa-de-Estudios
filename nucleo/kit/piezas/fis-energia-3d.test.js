// Pruebas de la pieza «fis-energia-3d»: las escenas de «Juega» de Trabajo y energía (contenido/teoria/fisica/
// trabajo-y-energia.js), que el motor de plantillas/energia mueve cuadro a cuadro. El respaldo plano dibuja lo que calcula
// el motor, con cada energía de su color; el alt lo dice con sus números; la animación solo mueve (la forma no cambia con
// el reloj); cada escena cabe en el presupuesto de docs/3d.md (60 mallas, 20 000 triángulos) y se arma en three.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Kit = require('../kit.js');
const P = require('./fis-energia-3d.js');
const Teoria = require('../../teoria.js');
const def = require('../../../contenido/teoria/fisica/trabajo-y-energia.js');
const M = require('../../../plantillas/energia/motor.js');

const juegos = [...def.ideas.map(i => i.juega), ...def.laboratorio].filter(j => j.pieza === 'fis-energia-3d');
const animado = j => j.controles.filter(c => c.auto);
// Una muestra de la grilla de cada juego (con lo animado en varios instantes).
const muestra = (j, n = 60) => { const g = Teoria.grilla(j.controles), paso = Math.max(1, Math.floor(g.length / n)); return g.filter((_, i) => i % paso === 0); };

test('se registra en el kit con su parte viva; las seis ideas y las tres mesas la usan', () => {
  assert.equal(Kit.piezas['fis-energia-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(def.ideas.filter(i => i.juega.pieza === 'fis-energia-3d').length, 6);
  assert.equal(def.laboratorio.filter(m => m.pieza === 'fis-energia-3d').length, 3);
  assert.ok(def.requiere.indexOf('/plantillas/energia/motor.js') < def.requiere.indexOf('/nucleo/kit/piezas/fis-energia-3d.js'), 'el motor se carga antes');
});

test('todo lo que se anima trae auto, y la consigna dice la cámara lenta o rápida cuando el tiempo no es real', () => {
  for (const i of def.ideas) {
    const a = animado(i.juega);
    if (i.id === 'energia-potencial') { assert.equal(a.length, 0); continue; }   // la maceta no se mueve: se gira el edificio
    assert.equal(a.length, 1, i.id);
    if (a[0].auto.velocidad !== 1) assert.match(i.juega.consigna + a[0].etiqueta, /cámara (lenta|rápida)/, i.id);
  }
});

test('el respaldo plano no tiene NaN y escribe cada energía con su color (E_PG carmín, calor turquesa, W naranja)', () => {
  for (const j of juegos) for (const v of muestra(j)) {
    const d = j.dibujo(v).datos, s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|Infinity/, `${d.escena} ${JSON.stringify(v)}`);
    for (const b of d.barras || []) for (const p of b.partes) {
      const c = p.color ? `var\\(--${p.color}, #[0-9a-f]{6}\\)` : 'currentColor';
      assert.match(s, new RegExp(`fill="${c}"[^>]*>${p.nombre.split('_')[0]}`), `${d.escena}: ${p.nombre}`);
    }
  }
  const col = { E_PG: 'c-h', calor: 'c-i', W: 'c-o', E_C: undefined };
  for (const j of juegos) for (const b of j.dibujo(Teoria.inicio(j)).datos.barras) for (const p of b.partes) assert.equal(p.color, col[p.nombre], p.nombre);
});

test('la columna muestra lo que calcula el motor en cada cuadro', () => {
  const [i1, i2, i3, i4, i5, i6] = def.ideas.map(i => i.juega);
  const v = (j, val) => j.dibujo(val).datos.barras.map(b => b.partes.map(p => p.v));
  assert.deepEqual(v(i1, { F: 40, ang: 37, x: 2.5 }), [[80]]);                         // 32 N por 2,5 m
  const e2 = M.empujon({ m: 20, F: 30, d: 3, piso: 5.6 }).en(1);
  assert.deepEqual(v(i2, { F: 30, d: 3, reloj: 1 }), [[e2.W], [e2.Ec]]);
  assert.equal(e2.W, e2.Ec);
  assert.deepEqual(v(i3, { b: 9, ref: 12 }), [[-60]]);                                   // la misión: −60 J bajo la azotea
  const [ec4, ep4] = v(i4, { h: 1.8, reloj: 2 })[0];
  assert.equal(ep4, 0); assert.equal(ec4, 540);                                          // abajo: 540 J de cinética
  const r5 = M.rampaRoce({ m: 2, h: 5, mu: 0.3, angulo: 37 }), fin5 = v(i5, { h: 5, mu: 0.3, reloj: 2.7 })[0];
  assert.deepEqual(fin5.map(x => Math.round(x * 1e9) / 1e9), [60, 40, 0]);              // la misión: 40 J de calor
  assert.ok(r5.tAbajo < 2.7);
  assert.deepEqual(v(i6, { t: 40, reloj: 20 }), [[2500]]);                              // a la mitad del tiempo, la mitad
  assert.deepEqual(v(i6, { t: 10, reloj: 30 }), [[5000]]);                              // ya llegó
});

test('el alt cuenta la escena con sus números', () => {
  const [i1, , i3, i4, i5, i6] = def.ideas.map(i => i.juega);
  assert.match(P.alt(i1.dibujo({ F: 40, ang: 37, x: 5 }).datos), /lleva 160 J/);
  assert.match(P.alt(i3.dibujo({ b: 3, ref: 12 }).datos), /h = −9 m.*−180 J/);
  assert.match(P.alt(i4.dibujo({ h: 5, reloj: 0 }).datos), /energía potencial 1.500 J y cinética 0 J/);
  assert.match(P.alt(i5.dibujo({ h: 5, mu: 0.3, reloj: 2.7 }).datos), /40 J ya son calor/);
  assert.match(P.alt(i6.dibujo({ t: 25, reloj: 25 }).datos), /200 W.*a 10 m y lleva 5.000 J/);
});

test('animar solo mueve: la forma no cambia con el avance o el reloj, y cambia si cambia la escena armada', () => {
  for (const j of juegos) for (const a of animado(j)) {
    const base = Teoria.inicio(j), formas = new Set();
    for (let x = a.min; x <= a.max + 1e-9; x += (a.max - a.min) / 17) formas.add(P.forma(j.dibujo(Object.assign({}, base, { [a.id]: x })).datos));
    assert.equal(formas.size, 1, `${j.dibujo(base).datos.escena}: ${formas.size} formas`);
  }
  const i5 = def.ideas[4].juega;
  assert.notEqual(P.forma(i5.dibujo({ h: 2, mu: 0, reloj: 0 }).datos), P.forma(i5.dibujo({ h: 5, mu: 0, reloj: 0 }).datos), 'otra rampa: se rearma');
});

test('en three.js: cada escena cabe en el presupuesto, mover deja todo donde lo pondría armarla de nuevo', () => {
  const T = vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
  const etq = () => ({ style: {}, classList: { add() {} }, innerHTML: '' });
  const h = { SEG: 24, ahorro: false, oscuro: () => false, varCss: (n, x) => x, etiqueta: etq, moverEtiqueta: () => {},
    material: (c, o) => new T.MeshLambertMaterial(Object.assign({ color: new T.Color(c) }, o || {})) };
  const armar = d => { const g = new T.Group(); const r = P.SPEC.construir(T, g, d, {}, h); g.updateMatrixWorld(true); return { g, r }; };
  const cuenta = g => { let mallas = 0, tri = 0; g.traverse(o => { if (o.isMesh) { mallas++; const geo = o.geometry; tri += (geo.index ? geo.index.count : geo.getAttribute('position').count) / 3; } }); return { mallas, tri }; };
  const posiciones = g => { const xs = []; g.traverseVisible(o => { if (o.isMesh) { const p = new T.Vector3(); o.getWorldPosition(p); xs.push(p); } }); return xs; };
  for (const j of juegos) {
    const base = Teoria.inicio(j), a = animado(j)[0];
    for (const v of [base, ...muestra(j, 6)]) {
      const d = j.dibujo(v).datos, { g, r } = armar(d), c = cuenta(g);
      assert.ok(c.mallas <= 60, `${d.escena}: ${c.mallas} mallas`);
      assert.ok(c.tri <= 20000, `${d.escena}: ${c.tri} triángulos`);
      assert.ok(r.aria && r.tocables.length >= 1, `${d.escena}: aria y algo que tocar`);
      g.traverse(o => { if (o.isMesh) { const p = o.geometry.getAttribute('position').array; for (const x of p) assert.ok(Number.isFinite(x), `${d.escena}: NaN en una malla`); } });
      if (!a) continue;
      // Mover desde otro instante deja las mallas visibles donde las pone armar en este instante.
      const otro = Object.assign({}, v, { [a.id]: a.max - v[a.id] });
      const { g: g2 } = armar(j.dibujo(otro).datos);
      assert.equal(P.SPEC.mover(T, g2, d, {}, h), true);
      g2.updateMatrixWorld(true);
      const p1 = posiciones(g), p2 = posiciones(g2);
      assert.equal(p1.length, p2.length, `${d.escena}: lo visible`);
      p1.forEach((p, k) => assert.ok(p.distanceTo(p2[k]) < 1e-6, `${d.escena}: malla ${k} fuera de lugar`));
    }
  }
  assert.equal(P.SPEC.mover(T, new T.Group(), juegos[0].dibujo(Teoria.inicio(juegos[0])).datos, {}, h), false);   // sin escena: rearma
});

test('los subíndices se escriben bien: E_PG con PG abajo, en el plano y en los rótulos vivos', () => {
  const d = def.ideas[3].juega.dibujo({ h: 3.2, reloj: 0.5 }).datos;
  assert.match(P.dibujar(d), />E<tspan baseline-shift="sub" font-size="10">PG<\/tspan>: /);
  assert.doesNotMatch(P.dibujar(d), />E_PG/);
});
