/*
 * Escenas 3D de longitudes y áreas circulares (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa
 * «Cinco cosas redondas» de geometria.longitud-y-areas-circulares en lo que dibuja la pieza «geo-redondos-3d» y en lo que
 * miden su lectura y sus retos. Sin DOM: funciona en el navegador (window.Redondos3D) y en Node.
 *
 *   medir({ caso, r, R })   las medidas exactas, como múltiplos de π (campo …Pi) y en decimales
 *     rueda       rueda de juguete, radio r (cm): en una vuelta avanza 2πr
 *     pizza       radio r (dm), 12 tajadas: la fila mide casi πr por r; S = πr²
 *     colchoneta  rollo de radio R con un tubo de radio r (cm), hoja de 2 cm: el canto cubre π(R² − r²) enrollado o estirado
 *     cabra       cuerda r (m) atada en una esquina, por fuera, de una casa de 4 m × 4 m: ¾πr², y si r > 4 la cuerda
 *                 dobla en las otras dos esquinas y suma dos cuartos de círculo de radio r − 4
 *     pista       dos rectas de 10 m y curvas de radio r y R (m): la vuelta de afuera es 2π(R − r) más larga
 *   escena({ caso, r, R, t }) → { datos, …medidas }   t de 0 a 1 recorre la animación
 *
 * Coordenadas: y hacia arriba; el piso es y = 0. Las formas de la pieza se describen en su encabezado.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Redondos3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, CASOS = ['rueda', 'pizza', 'colchoneta', 'cabra', 'pista'];
  const HOJA = 2, CASA = 4, RECTA = 10, TAJADAS = 12;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const suave = x => { const u = lim(x, 0, 1); return u * u * (3 - 2 * u); };
  const mez = (a, b, s) => a + (b - a) * s;
  const num = (x, d) => String(Math.round(x * 10 ** (d === undefined ? 1 : d)) / 10 ** (d === undefined ? 1 : d)).replace('.', ',');
  const kpi = k => `${num(k, 2) === '1' ? '' : num(k, 2)}π`;

  function medir({ caso, r, R }) {
    const m = { caso, r, R };
    if (caso === 'rueda') m.LPi = 2 * r;
    if (caso === 'pizza') { m.LPi = 2 * r; m.basePi = r; m.SPi = r * r; }
    if (caso === 'colchoneta') { m.SPi = R * R - r * r; m.largoPi = m.SPi / HOJA; m.largo = m.largoPi * PI; }
    if (caso === 'cabra') { const s = Math.max(0, r - CASA); m.dobla = s; m.SPi = 0.75 * r * r + 0.5 * s * s; }
    if (caso === 'pista') { m.difPi = 2 * (R - r); m.adentro = 2 * RECTA + 2 * PI * r; m.afuera = 2 * RECTA + 2 * PI * R; }
    if (m.LPi !== undefined) m.L = m.LPi * PI;
    if (m.SPi !== undefined) m.S = m.SPi * PI;
    if (m.difPi !== undefined) m.dif = m.difPi * PI;
    return m;
  }

  // La cabra camina con la cuerda tirante; q de 0 a 1 en proporción a lo que anda. La casa ocupa x de 0 a 4 y z de −4 a 0;
  // la estaca está en (0, 0). Devuelve dónde dobla la cuerda (centro) y dónde está la cabra, en planta [x, z].
  function cabra(r, q) {
    const s = Math.max(0, r - CASA), a = s * PI / 2, b = 1.5 * PI * r, d = lim(q, 0, 1) * (2 * a + b);
    const en = (c, rad, ang) => ({ centro: c, pos: [c[0] + rad * Math.cos(ang), c[1] - rad * Math.sin(ang)] });
    if (d < a) return en([0, -CASA], s, d / s);
    if (d <= a + b) return en([0, 0], r, PI / 2 + (d - a) / r);
    return en([CASA, 0], s, (d - a - b) / s);
  }
  // Un corredor a la distancia d de la salida, en una pista de radio ρ: sale del medio de la recta de adelante (z = ρ).
  function corredor(rho, d) {
    const h = RECTA / 2, c = PI * rho;
    let x = d;
    if (x <= h) return { pos: [x, rho], giro: 0 };
    x -= h; if (x <= c) { const a = x / rho; return { pos: [h + rho * Math.sin(a), rho * Math.cos(a)], giro: a }; }
    x -= c; if (x <= RECTA) return { pos: [h - x, -rho], giro: PI };
    x -= RECTA; if (x <= c) { const a = x / rho; return { pos: [-h - rho * Math.sin(a), -rho * Math.cos(a)], giro: PI + a }; }
    x -= c; return { pos: [-h + x, rho], giro: 0 };
  }

  const caja = (id, en, tam, mat, rot) => ({ id, tipo: 'caja', en, tam, mat, rot });
  const cil = (id, en, tam, mat, rot) => ({ id, tipo: 'cilindro', en, tam, mat, rot });
  const bola = (id, en, tam, mat) => ({ id, tipo: 'esfera', en, tam, mat });
  const linea = (id, de, a, color, rotulo, extra) => Object.assign({ id, de, a, color, rotulo }, extra);

  const ESC = {
    rueda(m, t) {
      const { r, L } = m, q = suave((t - 0.05) / 0.75), x = L * q, z = 1, w = Math.max(1, r * 0.35), g = -x / r;
      const objs = [caja('mesa', [L / 2, -0.6, 0], [L + 4 * r, 1.2, 7 * r], 'madera')];
      objs.push(caja('regla', [L / 2, 0.1, z + r * 0.75], [L + r * 0.4, 0.2, r * 0.7], 'regla'));
      const rayas = Math.floor(L / 5);
      for (let i = 0; i <= rayas; i++) objs.push(caja('raya' + i, [i * 5, 0.22, z + r * 0.55], [r * 0.05, 0.06, r * 0.3], 'tinta'));
      objs.push(caja('cuaderno', [L * 0.72, 0.25, -2.2 * r], [2.6 * r, 0.5, 1.7 * r], 'cuaderno', [0, 0.2, 0]), caja('hojas', [L * 0.72, 0.55, -2.2 * r], [2.4 * r, 0.12, 1.55 * r], 'papel', [0, 0.2, 0]));
      objs.push(cil('lapiz', [L * 0.25, 0.12 * r, -2 * r], [0.22 * r, 2.4 * r, 0.22 * r], 'lapiz', [0, 0.5, PI / 2]));
      objs.push({ id: 'llanta', tipo: 'aro', en: [x, r, z - w / 2], tam: [2 * r, 2 * r, w * 1.6], mat: 'jebe', rot: [0, 0, g], mueve: true });
      objs.push({ id: 'disco', tipo: 'cilindroZ', en: [x, r, z - w / 2], tam: [1.7 * r, 1.7 * r, w * 0.5], mat: 'acero', rot: [0, 0, g], mueve: true });
      for (let i = 0; i < 3; i++) objs.push({ id: 'rayo' + i, tipo: 'caja', en: [x, r, z - w / 2], tam: [1.66 * r, 0.12 * r, w * 0.62], mat: 'aceroOsc', rot: [0, 0, g + i * PI / 3], mueve: true });
      const p = [x - r * Math.sin(-g), r - r * Math.cos(-g), z + w * 0.35];
      objs.push(Object.assign(bola('marca', p, [0.24 * r, 0.24 * r, 0.24 * r], 'marca'), { mueve: true }));
      return { objs, lineas: [linea('r', [x, r, z + w * 0.4], [x, 2 * r, z + w * 0.4], 'c-o', 'r', { etq: [0, 0.3 * r, 0] }),
        linea('L', [0, 0.35, z + 0.2 * r], [x, 0.35, z + 0.2 * r], null, q > 0.98 ? `2πr = ${kpi(m.LPi)} cm` : '', { en: [L / 2, 0, z + 1.6 * r], grosor: 1.5 })],
      regiones: [], centro: [L / 2, r * 0.8, 0], ancho: L + 2 * r, vista: { giro: -24, inclinacion: 24 },
      alt: `Una rueda de juguete de ${num(r)} cm de radio rueda sobre una mesa, junto a una regla con una raya cada 5 cm. En una vuelta avanza 2πr = ${kpi(m.LPi)} cm, unos ${num(L)} cm.` };
    },
    pizza(m, t) {
      const { r } = m, s = suave((t - 0.15) / 0.6), a = PI / TAJADAS, w = r * Math.sin(a), alto = 0.14 * r, objs = [];
      objs.push(caja('mesa', [0, -0.12 * r, 0], [4.6 * r, 0.16 * r, 3.4 * r], 'madera'), caja('mantel', [0, -0.02 * r, 0], [3.7 * r, 0.04 * r, 2.5 * r], 'mantel'));
      objs.push(cil('vaso', [-1.9 * r, 0.3 * r, -1.25 * r], [0.36 * r, 0.7 * r, 0.36 * r], 'vaso'), cil('aji', [1.85 * r, 0.12 * r, -1.25 * r], [0.6 * r, 0.24 * r, 0.6 * r], 'loza'));
      for (let i = 0; i < TAJADAS; i++) {
        const k = i >> 1, sube = i % 2 === 0, f0 = sube ? -PI + a + 2 * a * k : PI - a - 2 * a * k, f1 = sube ? -PI / 2 : PI / 2;
        const x1 = (i - (TAJADAS - 1) / 2) * w, z1 = sube ? -r / 2 : r / 2, salto = 0.55 * r * Math.sin(PI * s) * (sube ? 0.6 : 1);
        const en = [x1 * s, salto, z1 * s], rot = [0, mez(f0, f1, s), 0], tam = [r, alto, r];
        objs.push({ id: 'queso' + i, tipo: 'cuna', en, tam, rot, mat: sube ? 'queso' : 'quesoB', mueve: true }, { id: 'borde' + i, tipo: 'corteza', en, tam: [r, alto * 1.5, r], rot, mat: 'corteza', mueve: true });
        objs.push({ id: 'oliva' + i, tipo: 'esfera', en: [en[0] + 0.62 * r * Math.cos(rot[1]), salto + alto, en[2] - 0.62 * r * Math.sin(rot[1])], tam: [0.13 * r, 0.08 * r, 0.13 * r], mat: 'aceituna', mueve: true });
      }
      const X = TAJADAS * w / 2 + 0.16 * r, y = alto * 1.7;
      return { objs, lineas: [linea('r', [X * s, y, -r / 2 * s], [mez(r, X, s), y, r / 2 * s], 'c-o', 'r', { en: [mez(r / 2, X + 0.2 * r, s), y, 0.02 * r] }),
        linea('base', [-TAJADAS * w / 2, y, 0.68 * r], [TAJADAS * w / 2, y, 0.68 * r], null, 'casi πr', { oculta: s < 0.98, en: [0, y, 0.98 * r] })],
      regiones: [], centro: [0, 0.1 * r, 0], ancho: 4 * r, vista: { giro: -18, inclinacion: 44 },
      alt: `Una pizza de ${num(r)} dm de radio en 12 tajadas que se levantan y se acomodan en fila, una para cada lado. La fila es casi un rectángulo de base πr y altura r: cubre ${kpi(m.SPi)} dm².` };
    },
    colchoneta(m, t) {
      const { r, R, largo } = m, q = suave((t - 0.12) / 0.7), x = largo * q, rho = Math.sqrt(Math.max(r * r, R * R - HOJA * x / PI)), W = 28, F = W / 2, objs = [];
      objs.push(caja('piso', [largo / 2, -1.2, 0], [largo + 5 * R, 2, W + 5 * R], 'pisoGim'));
      const zp = -F - 1.4 * R;
      objs.push(cil('barra', [largo * 0.35, 5, zp], [2.2, 16, 2.2], 'aceroOsc', [0, 0, PI / 2]));
      for (const [i, dx] of [-9, 9].entries()) objs.push(cil('pesa' + i, [largo * 0.35 + dx, 5, zp], [10, 5, 10], 'jebe', [0, 0, PI / 2]));
      objs.push(cil('botella', [largo * 0.8, 9, zp], [6, 18, 6], 'botella'), cil('tapa', [largo * 0.8, 19, zp], [3.4, 3, 3.4], 'loza'));
      const cy = q > 0 ? rho : R;
      if (true) objs.push({ id: 'hoja', tipo: 'caja', en: [x / 2, HOJA / 2 - 0.1, -0.3], tam: [Math.max(x, 0.01), HOJA, W - 0.6], mat: 'espuma', mueve: true },
        { id: 'cantoHoja', tipo: 'caja', en: [x / 2, HOJA / 2 - 0.1, F - 0.2], tam: [Math.max(x, 0.01), HOJA, 0.5], mat: 'canto', mueve: true });
      objs.push({ id: 'rollo', tipo: 'anillo', en: [x, cy, -0.3], R: rho + 0.01, r, largo: W - 0.6, mat: 'espuma', mueve: true }, { id: 'cantoRollo', tipo: 'anillo', en: [x, cy, F - 0.2], R: rho + 0.02, r, largo: 0.6, mat: 'canto', mueve: true });
      objs.push({ id: 'tubo', tipo: 'anillo', en: [x, cy, 0], R: r, r: r * 0.86, largo: W + 1.5, mat: 'carton', mueve: true });
      const z = F + 1.2;
      return { objs, lineas: [linea('r', [x, cy, z], [x - r, cy, z], 'c-o', 'r', { en: [x - r - 0.32 * R, cy, z] }),
        linea('R', [x, R, z], [x + R * 0.707, R + R * 0.707, z], 'c-i', 'R', { oculta: q > 0.02, en: [x + R, 2 * R, z] }),
        linea('l', [0, 0.3, F + 0.45 * R], [x, 0.3, F + 0.45 * R], null, `largo ≈ ${num(largo, 0)} cm`, { oculta: q < 0.98, en: [largo / 2, 0, F + 1.1 * R] })],
      regiones: [], centro: [largo / 2, R * 0.6, 0], ancho: largo + 2 * R, vista: { giro: -28, inclinacion: 26 },
      alt: `Una colchoneta de 2 cm de grueso enrollada en un tubo de ${num(r)} cm de radio; el rollo tiene ${num(R)} cm de radio. Se desenrolla sola: su canto, de otro color, cubre ${kpi(m.SPi)} cm² enrollado y también estirado, y la hoja mide unos ${num(largo, 0)} cm.` };
    },
    cabra(m, t) {
      const { r } = m, q = lim((t - 0.04) / 0.84, 0, 1), c = cabra(r, q), ult = Math.max(r, CASA) + 1.6, objs = [], N = 72;
      objs.push(caja('pasto', [0.4, -0.15, -0.4], [2 * ult + 1, 0.3, 2 * ult + 1], 'pasto'));
      objs.push(caja('casa', [2, 1.2, -2], [CASA, 2.4, CASA], 'adobe'), { id: 'techo', tipo: 'techo', en: [2, 3.1, -2], tam: [CASA + 0.5, 1.4, CASA + 0.5], mat: 'teja' });
      objs.push(caja('puerta', [2.6, 0.85, 0.02], [0.9, 1.7, 0.06], 'maderaOsc'), caja('ventana', [-0.02, 1.4, -2], [0.06, 0.8, 1], 'vidrio'), caja('ventana2', [4.02, 1.4, -2], [0.06, 0.8, 1], 'vidrio'));
      objs.push(cil('estaca', [-0.05, 0.4, 0.05], [0.14, 0.8, 0.14], 'maderaOsc'));
      const e = 0.5, tr = [];
      // Triángulos desde donde dobla la cuerda; los cambios de esquina caen justo en un corte.
      const sob = Math.max(0, r - CASA) * PI / 2, tot = 2 * sob + 1.5 * PI * r;
      const cortes = [...new Set([sob / tot, 1 - sob / tot].concat(Array.from({ length: N + 1 }, (_, i) => i / N)))].sort((x, y) => x - y);
      for (let i = 0; i + 1 < cortes.length && cortes[i + 1] <= q + 1e-9; i++) {
        const o = cabra(r, (cortes[i] + cortes[i + 1]) / 2).centro, A = cabra(r, cortes[i]).pos, B = cabra(r, cortes[i + 1]).pos;
        if (cortes[i + 1] - cortes[i] > 1e-9) tr.push([o, A, B].map(p => [p[0], 0.03, p[1]]));
      }
      // La cabra mira en el sentido en que camina (perpendicular a la cuerda).
      const vx = c.pos[0] - c.centro[0], vz = c.pos[1] - c.centro[1], lv = Math.hypot(vx, vz) || 1, u = [vz / lv, -vx / lv], g = Math.atan2(-u[1], u[0]);
      // Se dibuja un poco hacia afuera de la pared, para no meterse en ella.
      const P = (a, y, b) => [c.pos[0] + u[0] * a - u[1] * b, y, c.pos[1] + u[1] * a + u[0] * b], rot = [0, g, 0], M = (o) => Object.assign(o, { mueve: true });
      objs.push(M(caja('lomo', P(0, 0.72, 0), [0.95, 0.5, 0.42], 'lana', rot)), M(caja('cabeza', P(0.62, 1.08, 0), [0.4, 0.32, 0.28], 'lana', rot)), M(caja('barba', P(0.72, 0.86, 0), [0.1, 0.16, 0.1], 'maderaOsc', rot)));
      for (const b of [-0.09, 0.09]) objs.push(M(caja('cuerno' + b, P(0.52, 1.36, b), [0.08, 0.3, 0.06], 'maderaOsc', rot)));
      for (const a of [-0.36, 0.36]) for (const b of [-0.14, 0.14]) objs.push(M(caja('pata' + a + b, P(a, 0.24, b), [0.12, 0.5, 0.11], 'maderaOsc', rot)));
      const C = [c.centro[0], e, c.centro[1]], fin = [c.pos[0], e, c.pos[1]], O = [0, e, 0];
      return { objs, lineas: [linea('c0', O, C, 'c-o', '', { oculta: c.centro[0] === 0 && c.centro[1] === 0 }), linea('r', C, fin, 'c-o', 'r', { en: [mez(C[0], fin[0], 0.55), e + 0.8, mez(C[2], fin[2], 0.55)] })],
      regiones: [{ id: 'comido', mat: 'comido', tris: tr }], centro: [0.4, 0.6, -0.4], ancho: 2 * ult + 1.5, vista: { giro: 28, inclinacion: 40 },
      alt: `Una cabra atada con una cuerda de ${num(r)} m a la esquina de una casa de 4 m por 4 m camina con la cuerda tirante.${m.dobla ? ' La cuerda dobla en las otras esquinas.' : ''} El pasto que alcanza, más claro, mide ${kpi(m.SPi)} m².` };
    },
    pista(m, t) {
      const { r, R } = m, d = m.afuera * lim((t - 0.04) / 0.86, 0, 1), h = RECTA / 2, objs = [], N = 20;
      const borde = rho => { const p = []; for (let i = 0; i <= N; i++) { const a = PI * i / N; p.push([h + rho * Math.sin(a), rho * Math.cos(a)]); } for (let i = 0; i <= N; i++) { const a = PI * i / N; p.push([-h - rho * Math.sin(a), -rho * Math.cos(a)]); } return p; };
      const anillo = (a, b, y) => { const A = borde(a), B = borde(b), o = []; A.forEach((p, i) => { const j = (i + 1) % A.length, v = q => [q[0], y, q[1]]; o.push([v(p), v(B[i]), v(B[j])], [v(p), v(B[j]), v(A[j])]); }); return o; };
      objs.push(caja('pasto', [0, -0.3, 0], [RECTA + 2 * R + 5, 0.5, 2 * R + 5], 'pasto'));
      objs.push(caja('meta', [0, 0.06, (r + R) / 2], [0.4, 0.06, R - r + 1.6], 'loza'));
      for (const x of [-1, 1]) objs.push(caja('poste' + x, [x * 2.2, 1, 0], [0.12, 2, 0.12], 'loza')); objs.push(caja('traves', [0, 2, 0], [4.5, 0.12, 0.12], 'loza'));
      for (let i = 0; i < 3; i++) objs.push(caja('grada' + i, [0, 0.35 + 0.5 * i, -R - 1.3 - 0.45 * i], [RECTA, 0.7 + i, 0.45], i % 2 ? 'acero' : 'aceroOsc'));
      const uno = (id, rho, dd, mat) => { const c = corredor(rho, dd), cs = Math.cos(c.giro), sn = Math.sin(c.giro), paso = Math.sin(dd * 2.4) * 0.35;
        const P = (a, y, b) => [c.pos[0] + cs * a + sn * b, y, c.pos[1] - sn * a + cs * b], rot = [0, c.giro, 0], M = o => objs.push(Object.assign(o, { mueve: true }));
        M(caja(id + 'torso', P(0, 2.1, 0), [0.7, 1.35, 1.1], mat, rot)); M(bola(id + 'cabeza', P(0.08, 3.25, 0), [0.95, 0.95, 0.95], 'piel'));
        M(caja(id + 'p1', P(paso * 1.5, 0.75, 0.28), [0.36, 1.4, 0.36], 'tinta', rot)); M(caja(id + 'p2', P(-paso * 1.5, 0.75, -0.28), [0.36, 1.4, 0.36], 'tinta', rot)); return c; };
      uno('a', r, Math.min(d, m.adentro), 'c-o'); uno('b', R, d, 'c-i');
      return { objs, lineas: [linea('r', [h, 0.2, 0], [h + r, 0.2, 0], 'c-o', 'r', { en: [h + r / 2, 0.9, 0] }), linea('R', [-h, 0.2, 0], [-h - R, 0.2, 0], 'c-i', 'R', { en: [-h - R * 0.55, 0.9, 0] })],
      regiones: [{ id: 'pista', mat: 'pista', tris: anillo(Math.max(0.4, r - 0.8), R + 0.8, 0) }, { id: 'la', color: 'c-o', tris: anillo(r - 0.09, r + 0.09, 0.05) }, { id: 'lb', color: 'c-i', tris: anillo(R - 0.09, R + 0.09, 0.05) }],
      centro: [0, 0.5, -0.5], ancho: RECTA + 2 * R + 3, vista: { giro: -20, inclinacion: 42 }, falta: Math.max(0, m.afuera - d), llego: d >= m.adentro - 1e-9,
      alt: `Dos corredores con la misma rapidez en una pista con dos rectas de 10 m y curvas de radios ${num(r)} m y ${num(R)} m. La vuelta de afuera es ${kpi(m.difPi)} m más larga que la de adentro, unos ${num(m.dif)} m.` };
    },
  };
  function escena(v) {
    const caso = CASOS.includes(v.caso) ? v.caso : 'rueda', m = medir({ caso, r: v.r, R: v.R }), e = ESC[caso](m, v.t || 0);
    return Object.assign(m, { falta: e.falta, llego: e.llego, datos: Object.assign(e, { caso, escena: `${caso}-${v.r}-${caso === 'colchoneta' || caso === 'pista' ? v.R : ''}`, escala: 4.2 / e.ancho }) });
  }
  return { CASOS, HOJA, CASA, RECTA, TAJADAS, medir, escena, cabra, corredor, kpi, num };
});
