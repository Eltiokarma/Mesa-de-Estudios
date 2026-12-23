// Pruebas de la pieza «quim-equilibrio-3d» (Mesa 5): el respaldo plano y el alt muestran lo que calcula el motor
// (nucleo/equilibrio3d.js), girar no cambia la figura y la animación no rearma la escena.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-equilibrio-3d.js');
const E = require('../../equilibrio3d.js');

const datos = v => E.escena(v).datos;

test('se registra en el kit con dibujar, alt y montar', () => {
  assert.equal(Kit.piezas['quim-equilibrio-3d'], P);
  for (const f of ['dibujar', 'alt', 'montar']) assert.equal(typeof P[f], 'function');
});

test('el respaldo dibuja un círculo por átomo visible y la lectura de Q y Kc del motor', () => {
  const d = datos({ r: 'no2', c: 'nada', t: 12 });
  const svg = P.dibujar(d, {});
  assert.match(svg, /^<svg[^>]*viewBox="0 0 340 260"/);
  const atomos = d.moleculas.filter(m => m.escala > 0.02).reduce((n, m) => n + d.formas[m.f].length, 0);
  assert.equal((svg.match(/class="kit-atomo/g) || []).length, atomos);
  assert.match(svg, /Kc = 0,36/);
  assert.match(svg, /Q = 0,36/);
  assert.match(svg, />\[N₂O₄\]</); assert.match(svg, />\[NO₂\]</);
  // El reactivo con trazo lleno y el producto con trazo cortado, los dos naranja (concentración).
  assert.equal((svg.match(/class="kit-curva var c-o"/g) || []).length, 2);
  assert.equal((svg.match(/stroke-dasharray="5 3"/g) || []).length, 1);
  assert.match(svg, /data-prueba="1"/);
  // Los rótulos de las moléculas dicen cuántas enteras hay de cada sustancia de la gráfica.
  assert.match(svg, new RegExp(`>${d.conteo.N2O4} N₂O₄<`)); assert.match(svg, new RegExp(`>${d.conteo.NO2} NO₂<`));
});

test('el alt dice las concentraciones, Q, Kc y el sentido del motor', () => {
  const I = E.escena({ r: 'nh3', c: 'comprime', t: 10 });
  const a = P.alt(I.datos);
  assert.match(a, /0,50 L/);
  assert.match(a, /Q = 0,12 y Kc = 0,50/);
  assert.match(a, /avanza hacia NH₃/);
  assert.match(P.dibujar(I.datos, {}), /aria-label="Recipiente con N₂ \+ 3 H₂ ⇌ 2 NH₃/);
});

test('el émbolo baja al comprimir y la placa se enciende al calentar', () => {
  const a = P.dibujar(datos({ r: 'no2', c: 'comprime', t: 9 }), {}), b = P.dibujar(datos({ r: 'no2', c: 'comprime', t: 20 }), {});
  const alto = s => +/height="([\d.]+)" fill="currentColor" fill-opacity="[\d.]+" stroke="currentColor" stroke-opacity="0.5" class="kit-recipiente"/.exec(s)[1];
  assert.ok(alto(b) < alto(a) * 0.6, `${alto(a)} → ${alto(b)}`);
  assert.doesNotMatch(P.dibujar(datos({ r: 'no2', c: 'calienta', t: 9 }), {}), /kit-placa/);
  assert.match(P.dibujar(datos({ r: 'no2', c: 'calienta', t: 14 }), {}), /kit-placa/);
});

test('la gráfica deja huella hasta t y la aguja de Q llega a la marca de Kc en el equilibrio', () => {
  const pts = s => (/<polyline points="([^"]*)"/.exec(s)[1].split(' ')).length;
  assert.equal(pts(P.dibujar(datos({ r: 'no2', c: 'nada', t: 5 }), {})), 51);
  assert.equal(pts(P.dibujar(datos({ r: 'no2', c: 'nada', t: 20 }), {})), 201);
  const eq = datos({ r: 'no2', c: 'nada', t: 20 }), cero = datos({ r: 'no2', c: 'nada', t: 0 }), atras = datos({ r: 'no2', c: 'comprime', t: 10 });
  assert.ok(Math.abs(eq.aguja) < 0.01);
  assert.equal(cero.aguja, -1);                 // Q = 0: la aguja, en el extremo de «faltan productos»
  assert.ok(atras.aguja > 0.1);                  // comprimido: Q > Kc, a la derecha
  assert.ok(P.xAguja(atras) > P.xAguja(eq));
});

test('los rótulos de las curvas no se tapan aunque las concentraciones se crucen', () => {
  for (const r of ['no2', 'nh3', 'hi']) for (const c of E.CAMBIOS.map(x => x.valor)) for (let t = 0; t <= 24; t += 1) {
    const ps = P.rotulosCurvas(datos({ r, c, t }));
    // A 360 px un rótulo mide unos 0,5 de alto (revisión del 22 dic): 0,6 o más entre los dos, y ninguno baja hasta el de Kc.
    assert.ok(Math.abs(ps[0].pos[1] - ps[1].pos[1]) >= 0.6, `${r} ${c} t = ${t}`);
    for (const q of ps) assert.ok(q.pos[1] >= 1.3 - 1e-9 && q.pos[1] <= 2.75 + 1e-9, `${r} ${c} t = ${t}: altura ${q.pos[1]}`);
    // El rótulo va pasado el cursor: no tapa lo ya dibujado ni llega al recipiente al empezar.
    assert.ok(ps[0].pos[0] >= 1.1 - 1e-9, `${r} ${c} t = ${t}: x ${ps[0].pos[0]}`);
  }
});

test('girar no cambia la figura; la animación no cambia la forma (no rearma la escena)', () => {
  const d = datos({ r: 'hi', c: 'agrega', t: 15 });
  assert.equal(P.dibujar(d, { giro: 80, inclinacion: -30 }), P.dibujar(d, {}));
  assert.equal(P.spec.clave(d), P.spec.clave(datos({ r: 'nh3', c: 'nada', t: 0 })));
  assert.equal(P.forma(datos({ r: 'hi', c: 'agrega', t: 1 })), P.forma(datos({ r: 'hi', c: 'agrega', t: 23 })));
  assert.notEqual(P.forma(datos({ r: 'hi', c: 'agrega', t: 1 })), P.forma(datos({ r: 'hi', c: 'quita', t: 1 })));
});

test('presupuesto: a lo sumo 120 átomos por elemento a la vez', () => {
  for (const r of ['no2', 'nh3', 'hi']) for (const c of E.CAMBIOS.map(x => x.valor)) for (let t = 0; t <= 24; t += 0.5) {
    const d = datos({ r, c, t }), n = {};
    for (const m of d.moleculas) for (const [el] of d.formas[m.f]) n[el] = (n[el] || 0) + 1;
    for (const [el, k] of Object.entries(n)) assert.ok(k <= 120, `${r} ${c} t = ${t}: ${k} átomos de ${el}`);
  }
});

test('tocar una molécula dice qué sustancia es', () => {
  const d = datos({ r: 'no2', c: 'nada', t: 12 });
  assert.match(P.nota(d, d.moleculas.find(m => m.f === 'NO2')), /dióxido de nitrógeno/);
  assert.equal(P.nota(d, null), '');
});

test('los rótulos de las moléculas se pegan a moléculas enteras de su sustancia y no se enciman', () => {
  for (const r of ['no2', 'nh3', 'hi']) for (const c of ['nada', 'comprime']) {
    let antes = {};
    for (let t = 0; t <= 24; t += 0.1) {
      const d = datos({ r, c, t: Math.round(t * 10) / 10 }), a = P.anclas(d, antes), l = P.lugaresMol(d, a);
      d.curvas.forEach(cv => { const m = d.moleculas.find(x => x.id === a[cv.sp]); if (m) assert.equal(m.f, cv.sp); });
      const [p, q] = d.curvas.map(cv => l[cv.sp]);
      if (p && q) {
        // A 360 px un rótulo mide unos 0,5 de alto y 1,7 de ancho: uno va siempre 0,6 o más sobre el otro.
        assert.ok(Math.abs(p[1] - q[1]) >= 0.6, `${r} ${c} t = ${t.toFixed(1)}`);
        // Y ninguno sale hacia la pizarra ni baja hasta el rótulo de Q.
        for (const z of [p, q]) assert.ok(z[0] <= 0.2 + 1e-9 && z[1] >= 0.75 - 1e-9, `${r} ${c} t = ${t.toFixed(1)}: ${z}`);
      }
      antes = a;
    }
  }
});
