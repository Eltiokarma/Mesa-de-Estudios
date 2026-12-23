// Pruebas de nucleo/campo3d.js (Mesa 3.0, «Imanes, cables y cargas»). Cada número se rehace aquí con una cuenta
// suelta escrita a mano (μ0 = 4π × 10⁻⁷, carga y masa del electrón del motor), y la ley de Biot y Savart integrada se
// compara con las fórmulas de los libros: centro de una espira, interior de un solenoide corto, cable largo y bobinas
// separadas un radio.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./campo3d.js');
const M = require('../plantillas/magnetismo/motor.js');
const MU0 = 4 * Math.PI * 1e-7;
const cerca = (a, b, rel, que) => assert.ok(Math.abs(a - b) <= rel * Math.abs(b), `${que || ''} ${a} ≠ ${b}`);
const palabras = x => (typeof x === 'string' ? x : Object.values(x).join(' ')).split(/\s+/).filter(Boolean).length;

test('Biot y Savart: espira, solenoide corto, cable largo y par de bobinas, contra sus fórmulas', () => {
  for (const I of [2, 6, 10]) {
    const esp = [{ puntos: C.anillo([0, 0, 4], 3, 'x', 1, 400), cerrado: true, I }];
    cerca(C.biotSavart(esp, [0, 0, 4])[0], MU0 * I / (2 * 0.03), 1e-3, 'espira');
    // Solenoide de 8 cm y radio 1,5 cm: en el centro, μ0·n·I por ℓ/√(ℓ² + 4R²) (largo finito).
    const sol = [{ puntos: C.helice(1, 60), I }], L = 0.08, R = 0.015;
    cerca(C.biotSavart(sol, [0, 0, C.SOL.zc])[0], MU0 * (20 / L) * I * L / Math.sqrt(L * L + 4 * R * R), 0.01, 'solenoide');
    // Cable recto de 4 m: a 2 cm, 2 × 10⁻⁷ · I / d.
    const cab = [{ puntos: [[0, 0, -200], [0, 0, 200]], I }];
    const b = C.biotSavart([{ puntos: Array.from({ length: 2001 }, (_, k) => [0, 0, -200 + 0.2 * k]), I }], [2, 0, 0]);
    cerca(Math.hypot(...b), 2e-7 * I / 0.02, 1e-3, 'cable');
    assert.ok(b[1] > 0, 'corriente hacia arriba: en +x el campo va hacia +y (antihorario visto desde arriba)');
    assert.ok(cab);
    // Dos bobinas de N vueltas y radio R separadas R: (4/5)^{3/2} μ0 N I / R en el medio.
    cerca(C.campoBobinas(I), Math.pow(0.8, 1.5) * MU0 * C.BOB.N * I / (C.BOB.R / 100), 2e-3, 'bobinas');
  }
});

test('cable recto: B a 2 cm y brújulas que siguen el campo total (cable + Tierra)', () => {
  for (const I of [2, 4, 6, 8, 10]) for (const s of [1, -1]) {
    const r = C.escena({ caso: 'cable', I, s, t: 100 });
    cerca(r.medidas.B, 2e-7 * I / 0.02, 1e-12);
    cerca(r.medidas.razon, (2e-7 * I / 0.02) / 25e-6, 1e-12);
    assert.equal(r.datos.brujulas.length, 8);
    for (const b of r.datos.brujulas) {
      const [x, y] = b.en, d = Math.hypot(x, y) / 100, Bc = 2e-7 * I / d;
      // campo del cable: tangente, antihorario si sube; más el de la Tierra hacia +y
      const tx = -y / Math.hypot(x, y) * s, ty = x / Math.hypot(x, y) * s;
      const ang = Math.atan2(Bc * ty + 25e-6, Bc * tx) * 180 / Math.PI;
      const dif = ((b.ang - ang) % 360 + 540) % 360 - 180;
      assert.ok(Math.abs(dif) < 1e-6, `brújula en (${x}, ${y}): ${b.ang} y ${ang}`);
    }
    // Las líneas de campo dan vueltas en el sentido de la mano derecha.
    const l = r.datos.lineas[0].puntos, cr = (l[1][0] - l[0][0]) * l[0][1] - (l[1][1] - l[0][1]) * l[0][0];
    assert.ok(s > 0 ? cr < 0 : cr > 0);
  }
  // Apagada: todas al norte (90°); a medio encender, entre el norte y su rumbo final.
  for (const b of C.escena({ caso: 'cable', I: 6, s: 1, t: 0 }).datos.brujulas) assert.equal(b.ang, 90);
  // Con 10 A el campo del cable es 4 veces el de la Tierra: las brújulas siguen el círculo de cerca (menos de 15°).
  assert.ok(C.escena({ caso: 'cable', I: 10, s: 1 }).medidas.desvio < 15);
  assert.ok(C.escena({ caso: 'cable', I: 2, s: 1 }).medidas.desvio > 30);
});

test('espira y solenoide: B del motor y líneas que siguen el campo de Biot y Savart', () => {
  for (const I of [2, 6, 10]) {
    cerca(C.escena({ caso: 'espira', I, s: 1 }).medidas.B, MU0 * I / 0.06, 1e-9);
    cerca(C.escena({ caso: 'solenoide', I, s: 1 }).medidas.B, MU0 * (20 / 0.08) * I, 1e-9);
  }
  // Las líneas van en el sentido del campo: cada tramo apunta casi como B en su punto medio.
  for (const [caso, al] of [['espira', s => [{ puntos: C.anillo([0, 0, C.ESPIRA.zc], C.ESPIRA.R, 'x', s), cerrado: true, I: 1 }]],
    ['solenoide', s => [{ puntos: C.helice(s, 16), I: 1 }]]]) for (const s of [1, -1]) {
    const ls = C.lineasDe(caso, s);
    assert.ok(ls.length >= 7, `${caso}: ${ls.length} líneas`);
    for (const l of ls) for (let k = 0; k + 1 < l.puntos.length; k += 7) {
      const p = l.puntos[k], q = l.puntos[k + 1], m = p.map((x, i) => (x + q[i]) / 2), B = C.biotSavart(al(s), m);
      const d = q.map((x, i) => x - p[i]), cos = (d[0] * B[0] + d[1] * B[1] + d[2] * B[2]) / Math.hypot(...d) / Math.hypot(...B);
      assert.ok(cos > 0.9, `${caso} ${s}: tramo ${k} con cos ${cos}`);
    }
    // En el centro, la línea del eje va hacia +x con s = 1 y hacia −x con s = −1.
    const eje = ls[0].puntos, i = eje.findIndex(p => p[0] > -0.5);
    assert.ok(s * (eje[i + 1][0] - eje[i][0]) > 0);
  }
});

test('imán de barra: las líneas salen del norte y las brújulas siguen el campo del imán', () => {
  for (const s of [1, -1]) {
    const r = C.escena({ caso: 'iman', s });
    assert.ok(r.datos.lineas.length >= 15);
    for (const l of r.datos.lineas) {
      // Cada línea empieza más cerca del norte que del sur, o termina más cerca del sur (las que se trazan desde el sur).
      const N = [s * 4, 0, C.IMAN.zc], S = [-s * 4, 0, C.IMAN.zc], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      const a = l.puntos[0], b = l.puntos[l.puntos.length - 1];
      assert.ok(dist(a, N) < dist(a, S) || dist(b, S) < dist(b, N));
    }
    for (const b of r.datos.brujulas) {
      const B = M.campoIman({ x: 0, y: 0, largo: 0.08, ang: s > 0 ? 0 : 180 }, { x: b.en[0] / 100, y: b.en[1] / 100 });
      cerca(b.ang, Math.atan2(B.y, B.x) * 180 / Math.PI, 1e-9);
    }
    assert.equal(r.medidas.norteDerecha, s > 0);
  }
});

test('electrón: radio m·v·sen θ/(|q|B), hélice de paso v·cos θ·T, fuerza hacia el eje y perpendicular a v', () => {
  const e = 1.6e-19, me = 9.1e-31, v = 1.2e7;
  for (const I of [2, 6, 10]) for (const th of [0, 30, 60, 90]) for (const s of [1, -1]) {
    const r = C.escena({ caso: 'carga', I, s, th, t: 37 }), B = C.campoBobinas(I), m = r.medidas;
    const sen = Math.sin(th * Math.PI / 180), cos = Math.cos(th * Math.PI / 180);
    if (th === 0) assert.equal(m.F, 0); else cerca(m.F, e * v * B * sen, 1e-9);
    if (th === 0) { assert.equal(m.forma, 'recta'); assert.equal(r.datos.flechas.length, 1); continue; }
    cerca(m.r, me * v * sen / (e * B), 1e-9);
    assert.equal(m.forma, th === 90 ? 'círculo' : 'hélice');
    if (th < 90) cerca(m.paso, v * cos * 2 * Math.PI * me / (e * B), 1e-9);
    // La trayectoria queda a r del eje de las bobinas y sube con v·cos θ.
    for (const p of r.datos.trayecto.puntos) cerca(Math.hypot(p[0], p[1]), m.r * 100, 1e-6);
    const F = r.datos.flechas.find(x => x.color === 'c-h'), V = r.datos.flechas.find(x => x.color === 'c-o');
    const dF = F.a.map((x, i) => x - F.de[i]), dV = V.a.map((x, i) => x - V.de[i]);
    assert.ok(Math.abs(dF[0] * dV[0] + dF[1] * dV[1] + dF[2] * dV[2]) < 1e-6 * Math.hypot(...dF) * Math.hypot(...dV), 'F ⊥ v');
    assert.ok(Math.abs(dF[2]) < 1e-9, 'F ⊥ B (horizontal)');
    assert.ok(dF[0] * F.de[0] + dF[1] * F.de[1] < 0, 'F apunta hacia el eje');
  }
  // Un electrón con B hacia arriba gira en sentido antihorario visto desde arriba; con B al revés, horario.
  assert.equal(C.escena({ caso: 'carga', I: 6, s: 1, th: 90 }).medidas.sentidoGiro, 'antihorario');
  assert.equal(C.escena({ caso: 'carga', I: 6, s: -1, th: 90 }).medidas.sentidoGiro, 'horario');
});

test('dos cables: 2 × 10⁻⁷ I²/d por metro, iguales se atraen, opuestos se repelen, flechas iguales', () => {
  for (const I of [2, 6, 10]) for (const caso of ['iguales', 'opuestos']) for (const s of [1, -1]) {
    const r = C.escena({ caso, I, s, t: 100 });
    cerca(r.medidas.porLargo, 2e-7 * I * I / 0.04, 1e-9);
    assert.equal(r.medidas.tipo, caso === 'iguales' ? 'atraccion' : 'repulsion');
    const [a, b] = r.datos.flechas;
    const da = a.a[0] - a.de[0], db = b.a[0] - b.de[0];
    cerca(Math.abs(da), Math.abs(db), 1e-12);
    // Se atraen: la flecha del cable de la izquierda (x < 0) apunta a +x.
    assert.ok(caso === 'iguales' ? da > 0 : da < 0);
  }
});

test('lectura de 12 palabras o menos, y la corriente apagada al empezar', () => {
  for (const c of C.CASOS) for (const t of [0, 20, 100]) for (const th of [0, 45, 90]) {
    const r = C.escena({ caso: c.valor, I: 6, s: 1, th, t });
    assert.ok(palabras(C.lectura(r, t)) + 2 <= 12, `${c.valor}: ${JSON.stringify(C.lectura(r, t))}`);
  }
  assert.match(C.lectura(C.escena({ caso: 'cable', I: 6, s: 1, t: 0 }), 0), /apagada/);
  assert.equal(C.escena({ caso: 'espira', I: 6, s: 1, t: 0 }).datos.crecer, 0);
  assert.equal(C.escena({ caso: 'espira', I: 6, s: 1, t: 80 }).datos.crecer, 1);
});
