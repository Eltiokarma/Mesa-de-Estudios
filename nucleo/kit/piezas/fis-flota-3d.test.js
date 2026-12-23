// Pruebas de la pieza «fis-flota-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/flotacion3d.js; girar no
// cambia la figura; mover (la animación) deja la escena igual que armarla de nuevo; los colores del material no se
// confunden con los de las variables.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), vm = require('vm'), path = require('path');
const Kit = require('../kit.js');
const P = require('./fis-flota-3d.js');
const F = require('../../flotacion3d.js');
const El = require('../../elementos.js');

const datos = (cuerpo, liquido, lado, t) => {
  const s = F.estado({ cuerpo, liquido, lado, t });
  return { tanque: { base: F.TANQUE.base, alto: F.TANQUE.alto }, capas: s.capas, cuerpo, lado: s.lado, z: s.z, E: s.E, W: s.W, N: s.N,
    t: s.t, toque: s.toque, quieto: s.quieto,
    textos: { E: `E = ${Kit.formatear(s.E, 1)} N`, W: `m · g = ${Kit.formatear(s.W, 1)} N`, N: `fondo: ${Kit.formatear(s.N, 1)} N`, V: 'Vₛ', cuerpo, capas: s.capas.map(k => k.nombre), final: 'listo' } };
};

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['fis-flota-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el respaldo plano pone el cubo, lo hundido y las flechas donde dice el motor', () => {
  const d = datos('madera', 'agua', 10, 100), p = P.plano(d), k = p.tanque.h / F.TANQUE.alto;
  assert.ok(Math.abs(p.sumergido.h / p.cubo.h - 0.6) < 1e-9);                  // 60 % hundido
  assert.ok(Math.abs(p.sumergido.y - p.capas[0].y) < 1e-9);                   // la parte hundida llega a la superficie
  const fE = p.flechas.find(f => f.id === 'E'), fW = p.flechas.find(f => f.id === 'W');
  assert.ok(Math.abs(Math.abs(fE.a[1] - fE.de[1]) - Math.abs(fW.a[1] - fW.de[1])) < 1e-9);   // flota: E = m · g
  assert.ok(!p.flechas.some(f => f.id === 'N'));
  assert.ok(k > 0);
  const s = P.dibujar(d);
  assert.match(s, /^<svg/); assert.match(s, /var\(--c-i/); assert.match(s, /var\(--c-f/); assert.match(s, /var\(--c-h/);
  // Al fondo: aparece la fuerza del fondo, y E es más corta que el peso.
  const h = P.plano(datos('hierro', 'agua', 10, 100));
  assert.ok(h.flechas.some(f => f.id === 'N'));
  assert.ok(Math.abs(h.cubo.y + h.cubo.h - (h.tanque.y + h.tanque.h)) < 1e-9); // apoyado en el fondo
});

test('todas las combinaciones, en toda la bajada, dan un SVG sano y puro', () => {
  for (const c of F.CUERPOS) for (const l of F.LIQUIDOS) for (const t of [0, 40, 100]) {
    const d = datos(c.id, l.id, 14, t), s = P.dibujar(d);
    assert.ok(!/NaN|undefined|Infinity/.test(s), `${c.id} en ${l.id}, t = ${t}`);
    assert.equal(s, P.dibujar(d));
  }
});

test('girar no cambia la figura: la vista mueve la proyección, no los largos', () => {
  const v = [0.3, -0.5, 0.81], g = P.girar(v, 37, -22);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  const d = datos('hielo', 'aceite-agua', 16, 100);
  assert.deepEqual(P.plano(d), P.plano(Object.assign({}, d, { vista: { giro: 100, inclinacion: 30 } })));
});

test('la onda sale solo justo después de tocar el líquido', () => {
  const d = datos('madera', 'agua', 10, 0);
  assert.equal(P.ondaDe(d), null);
  assert.equal(P.ondaDe(Object.assign({}, d, { t: d.toque })), 0);
  assert.equal(P.ondaDe(Object.assign({}, d, { t: 100 })), null);
});

test('colores de material y de líquido lejos de los colores de variable (ΔE00 ≥ 15, claro y oscuro)', () => {
  const vars = ['#a95300', '#07746e', '#c02a5c', '#3d6b0c', '#6b3dbd', '#f0a04a', '#3dcdc3', '#f17384', '#a3d65e', '#ab8cf2'];
  const cols = [...Object.values(P.LIQ).map(x => x.claro), ...Object.values(P.CUERPO).map(x => x.color)];
  for (const c of cols) for (const v of vars) assert.ok(El.deltaE00(c, v) >= 15, `${c} se confunde con ${v}`);
});

test('animación: la forma no cambia mientras baja, y mover deja la escena como armada de nuevo', () => {
  assert.equal(P.forma(datos('madera', 'agua', 10, 0)), P.forma(datos('madera', 'agua', 10, 90)));
  assert.notEqual(P.forma(datos('madera', 'agua', 10, 0)), P.forma(datos('hierro', 'agua', 10, 0)));
  const T = vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
  const h = {
    SEG: 8, ahorro: true, material: (c, o) => new T.MeshLambertMaterial(Object.assign({ color: new T.Color(c) }, o || {})), oscuro: () => false, varCss: (n, x) => x,
    etiqueta: (p, t) => ({ p: p.clone(), t }), moverEtiqueta: (el, p, t) => { el.p.copy(p); if (t !== undefined) el.t = t; },
  };
  // Sin DOM no hay lienzos: las texturas de lienzo se saltan (ahorro sin reflejo; madera sin vetas para la prueba).
  global.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: (o, k) => (k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}) }) }) };
  try {
    const armar = d => { const g = new T.Group(); P.spec.construir(T, g, d, {}, h); return g; };
    for (const [c, l] of [['madera', 'agua'], ['hierro', 'agua'], ['hielo', 'aceite-agua'], ['hierro', 'mercurio']]) {
      const g = armar(datos(c, l, 12, 10)), fin = datos(c, l, 12, 100);
      assert.equal(P.spec.mover(T, g, fin, {}, h), true);
      const ref = armar(fin);
      assert.equal(g.children.length, ref.children.length);
      g.traverse(o => { if (o.isMesh) assert.ok(Number.isFinite(o.position.y)); });
      g.children.forEach((o, i) => {
        const r = ref.children[i];
        assert.ok(o.position.distanceTo(r.position) < 1e-9, `${c} en ${l}: posición ${i}`);
        assert.ok(Math.abs(o.scale.y - r.scale.y) < 1e-9 && o.visible === r.visible, `${c} en ${l}: escala ${i}`);
      });
      let mallas = 0; ref.traverse(o => { if (o.isMesh) mallas++; });
      assert.ok(mallas <= 60);
    }
  } finally { delete global.document; }
});
