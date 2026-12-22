// Pruebas de la pieza «quim-ph-3d» (mesa «El banco del pH», Mesa 6): lo que dibuja sale de nucleo/acidos3d.js; cada
// partícula de la lupa es una especie con sus átomos; el nivel del matraz guarda el volumen; los objetos no usan colores
// de variable; girar no cambia la figura; y la escena armada con three.js de verdad cumple el presupuesto de docs/3d.md
// (60 mallas, 20 000 triángulos) y se anima sin rearmarse.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const Kit = require('../kit.js');
const P = require('./quim-ph-3d.js');
const A = require('../../acidos3d.js');
const E = require('../../elementos.js');

const datos = (caso, t, extra) => Object.assign({ caso, t, e: A.escena(caso, t), rotulos: { pH: ['pH 1,00', 'pH 2,88'], V: 'V = 10,0 mL', lupa: ['x', 'y'], nombre: ['a', 'b'] } }, extra || {});
const CASOS = A.CASOS.map(c => c.valor);
const ts = [0, 0.25, 1, 2.2, 3, 5, 6.25, 6.3, 8, 9, 12.5, 14];

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['quim-ph-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.SPEC.ambiente, 'mesa');
});

test('cada partícula de la lupa se dibuja con todos sus átomos, dentro de su lupa', () => {
  for (const caso of CASOS) for (const t of ts) {
    const d = datos(caso, t);
    d.e.lupas.forEach((L, j) => {
      const at = P.atomos(d, j), esperado = L.particulas.reduce((s, q) => s + P.GLIFO[q.tipo].length, 0);
      assert.equal(at.length, esperado, `${caso} ${t} lupa ${j}`);
      const c = P.DISP[caso].lupas[j];
      for (const a of at) {
        const dd = Math.hypot(a.p[0] - c.c[0], a.p[1] - c.c[1], a.p[2] - c.c[2]);
        assert.ok(dd <= c.r * 1.42, `${caso} ${t}: un átomo fuera de la lupa (${dd.toFixed(2)})`);   // 1,25 de radio: la fórmula que cae entra desde arriba
      }
    });
  }
  // El hidronio lleva 3 H y el hidróxido 1: así se distinguen en la lupa.
  assert.equal(P.GLIFO.H3O.filter(a => a[0] === 'H').length, 3);
  assert.equal(P.GLIFO.OH.filter(a => a[0] === 'H').length, 1);
});

test('el nivel del matraz guarda el volumen: el doble de mL, el doble de volumen dibujado', () => {
  for (const mL of [10, 25, 50, 75]) {
    const y = P.nivelMatraz(mL), y2 = P.nivelMatraz(2 * mL > 125 ? 125 : 2 * mL);
    assert.ok(Math.abs(P.volCono(y) / P.volCono(P.nivelMatraz(125)) - mL / 125) < 1e-9, `${mL} mL`);
    assert.ok(y2 > y);
  }
  assert.ok(Math.abs(P.nivelVaso(100) - P.nivelVaso(10) - 9 * (P.nivelVaso(20) - P.nivelVaso(10))) < 1e-12);
});

test('las gotas caen mientras la bureta echa base, y se detienen al llegar a 50 mL', () => {
  assert.ok(P.gotas(datos('titula', 3)).every(y => typeof y === 'number'));
  assert.ok(P.gotas(datos('titula', 14)).every(y => y === null));
  assert.deepEqual(P.gotas(datos('casa', 3)), []);
});

test('el respaldo plano: SVG sin huecos, una bolita por átomo y el pH en carmín', () => {
  for (const caso of CASOS) for (const t of [0, 6.3, 14]) {
    const d = datos(caso, t), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|null/, `${caso} ${t}`);
    const n = d.e.lupas.reduce((k, _, j) => k + P.atomos(d, j).length, 0);
    assert.equal((s.match(/class="kit-atomo"/g) || []).length, n, caso);
    assert.match(s, /var\(--c-h/);
  }
});

test('girar no cambia la figura; la forma depende solo del caso', () => {
  const a = P.atomos(datos('titula', 3), 0), b = P.atomos(datos('titula', 3, { vista: { giro: 120, inclinacion: -40 } }), 0);
  assert.deepEqual(a, b);
  assert.equal(P.forma(datos('casa', 1)), P.forma(datos('casa', 13)));
  assert.notEqual(P.forma(datos('casa', 1)), P.forma(datos('titula', 1)));
});

test('los objetos y los líquidos llevan colores reales, lejos de los colores de las variables (claro y oscuro)', () => {
  const VAR = ['#a95300', '#07746e', '#c02a5c', '#3d6b0c', '#6b3dbd', '#f0a04a', '#3dcdc3', '#f17384', '#a3d65e', '#ab8cf2'];
  for (const [k, c] of Object.entries(Object.assign({}, P.OBJ, P.LIQ))) for (const v of VAR) assert.ok(E.deltaE00(c, v) > 12, `${k} ${c} se parece a ${v}`);
  // Las partículas van con la paleta de elementos, como las lupas de la unidad.
  assert.equal(P.colorAtomo('O', false), E.COLORES.O.claro);
  assert.equal(P.colorAtomo('Hw', true), E.COLORES.H.oscuro);
});

test('con three.js de verdad: presupuesto de 60 mallas y 20 000 triángulos, y se anima sin rearmarse', () => {
  const T = vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
  const rotulos = [];
  const h = {
    SEG: 24, ahorro: false, oscuro: () => false, varCss: (n, x) => x,
    material: (c, o) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color(c) }, o || {})),
    etiqueta: (p, t) => { const el = { t, style: {}, textContent: t }; rotulos.push(el); return el; }, moverEtiqueta: (el, p, t) => { if (t !== undefined) el.textContent = t; },
  };
  const tris = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
  for (const caso of CASOS) {
    const grupo = new T.Group(), d0 = datos(caso, 0);
    P.SPEC.construir(T, grupo, d0, {}, h);
    let mallas = 0, triangulos = 0;
    grupo.traverse(o => {
      if (o.isMesh || o.isLine || o.isLineSegments) mallas++;
      if (o.isMesh) triangulos += tris(o.geometry) * (o.isInstancedMesh ? o.instanceMatrix.count : 1);
    });
    assert.ok(mallas <= 60, `${caso}: ${mallas} mallas`);
    assert.ok(triangulos <= 20000, `${caso}: ${triangulos} triángulos`);
    // Cada cuadro de la animación se mueve sobre lo armado (mover no pide rearmar) y los rótulos dicen lo de la unidad.
    for (let k = 0; k <= A.T_MAX * 20; k += 3) assert.equal(P.SPEC.mover(T, grupo, datos(caso, k / 20), {}, h), true, `${caso} ${k / 20}`);
    assert.equal(P.SPEC.forma(datos(caso, 7)), P.SPEC.forma(d0));
  }
});
