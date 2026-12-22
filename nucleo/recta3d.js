/*
 * Escenas 3D de «Recta en el plano» (Mesa 7, 22 dic 2026; docs/3d.md): la pendiente m = Δy ÷ Δx = tan θ en cinco lugares.
 * Convierte los valores de la mesa «La pendiente en cinco lugares» en lo que dibuja la pieza «trig-pendiente-3d» y en lo
 * que miden su lectura y sus retos: la figura, la lectura y los retos usan el mismo número (regla 1). Sin DOM: en el
 * navegador es window.Recta3D y en Node, require('./recta3d.js').
 *
 *   escena({ caso, dx, dy, t }) → { datos, m, m2, theta, porcentaje, avance, subida }
 *     caso  'teleferico' cable entre dos torres (cada cuadro, 100 m)    'escalera'  escalera eléctrica y su pasamanos
 *           'tobogan'    tobogán de parque                              'carretera' vía con su señal de porcentaje: Δx va de
 *           'vigas'      dos vigas de un techo, perpendiculares                     10 en 10 m y Δy de 1 en 1 m, a escala real
 *     dx    cuadros que avanza A → B hacia la derecha (0 a 6); dy, los que sube (−4 a 4); t, parte del recorrido (0 a 1)
 *   m es null si Δx = 0 (la vertical no tiene pendiente); theta, en grados, está entre 0 y 180.
 *
 * Coordenadas de la escena, en cuadros: x a la derecha, y hacia arriba, z hacia el que mira. La recta está en un plano
 * vertical (z constante): al girar, la inclinación aparente cambia y m no.
 * Sólidos: { f: 'caja', en, tam, giro } · { f: 'tubo', de, a, r, r2 } · { f: 'bola', en, r } · { f: 'losa', pts, z0, z1 },
 * con su material `mat`, `luz` (opacidad) y `fondo` (se esconde si se mira desde atrás).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Recta3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['teleferico', 'escalera', 'tobogan', 'carretera', 'vigas'];
  // Metros que vale un cuadro, a lo largo y a lo alto. En la carretera la altura se dibuja a la misma escala (1 m = 0,1).
  const METROS = { teleferico: [100, 100], escalera: [1, 1], tobogan: [1, 1], carretera: [10, 1], vigas: [1, 1] };
  const BASE = { teleferico: 1.5, escalera: 0.1, tobogan: 0.35, carretera: 0.7, vigas: 2.3 };   // altura del extremo más bajo
  const FRENTE = { teleferico: 0, escalera: 0.62, tobogan: 0.5, carretera: 0.95, vigas: 0.1 };  // z del plano de la recta
  const GRA = 180 / Math.PI, LARGO2 = 2.2;
  const f = (x, d = 2) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ',');
  };
  const caja = (en, tam, mat, o) => Object.assign({ f: 'caja', en, tam, mat }, o);
  const tubo = (de, a, r, mat, o) => Object.assign({ f: 'tubo', de, a, r, mat }, o);
  const bola = (en, r, mat, o) => Object.assign({ f: 'bola', en, r, mat }, o);
  const losa = (pts, z0, z1, mat, o) => Object.assign({ f: 'losa', pts, z0, z1, mat }, o);
  const cono = (en, r, alto, mat, o) => tubo(en, [en[0], en[1] + alto, en[2]], r, mat, Object.assign({ r2: 0 }, o));
  const arbol = (x, z, k = 1) => [tubo([x, 0, z], [x, 1.1 * k, z], 0.11 * k, 'tronco', { fondo: true }), bola([x, 1.6 * k, z], 0.68 * k, 'hoja', { fondo: true }), bola([x + 0.4 * k, 1.25 * k, z + 0.15], 0.42 * k, 'hoja', { fondo: true })];
  const persona = ropa => [tubo([0, 0, 0], [0, 0.62, 0], 0.13, ropa, { r2: 0.17 }), bola([0, 0.8, 0], 0.15, 'piel'), bola([0, 0.86, -0.03], 0.145, 'pelo')];

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : CASOS[0];
    const dx = Math.max(0, Number(val.dx) || 0), dy = Number(val.dy) || 0, t = Math.min(1, Math.max(0, Number(val.t) || 0));
    const [mx, my] = METROS[caso], avance = dx * mx, subida = dy * my;
    const m = dx === 0 ? null : subida / avance;
    const punto = dx === 0 && dy === 0;
    const theta = punto ? null : dx === 0 ? 90 : (Math.atan(m) * GRA + 180) % 180;
    // Extremos de la recta en la escena: A a la izquierda, B a la derecha; el más bajo, a la altura BASE.
    const h = subida / mx, zf = FRENTE[caso], bajo = BASE[caso];
    const A = [-dx / 2, bajo + Math.max(0, -h), zf], B = [dx / 2, bajo + Math.max(0, h), zf];
    const L = Math.hypot(dx, h), alto = h >= 0 ? B : A, abajo = h >= 0 ? A : B, sg = h >= 0 ? 1 : -1;
    const en = (p, z) => [p[0], p[1], z], por = s => [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s];
    const giro = L === 0 ? 0 : Math.atan2(h, dx) * GRA;
    const r = { solidos: [], moviles: [], lineas: [] }, S = r.solidos;
    // Desde el extremo alto hasta el bajo: por ahí baja lo que resbala.
    const baja = s => por(h >= 0 ? 1 - s : s);
    let m2 = null, segunda = null;

    if (caso === 'teleferico') {
      S.push(tubo([0, -0.12, 0], [0, 0, 0], 4.3, 'pasto'));
      for (const [x, z, rr, al] of [[-2.7, -2.6, 1.5, 3.1], [0.2, -3, 2, 4.4], [2.8, -2.5, 1.4, 3.4]]) S.push(cono([x, 0, z], rr, al, 'cerro', { fondo: true }), cono([x, al * 0.7, z], rr * 0.31, al * 0.305, 'nieve', { fondo: true }));
      for (const p of [A, B]) {
        S.push(tubo([p[0], 0, -0.34], [p[0], p[1] + 0.1, -0.34], 0.13, 'acero', { r2: 0.07 }), caja([p[0], p[1] + 0.06, -0.15], [0.16, 0.1, 0.5], 'aceroOsc'), caja([p[0], 0.08, -0.34], [0.6, 0.16, 0.6], 'cemento'));
      }
      S.push(tubo(A, B, 0.025, 'aceroOsc'));
      r.moviles.push({ en: en(por(t), 0), giro: 0, partes: [tubo([0, 0, 0], [0, -0.4, 0], 0.025, 'aceroOsc'), caja([0, -0.66, 0], [0.62, 0.5, 0.46], 'cabina'), caja([0, -0.6, 0], [0.64, 0.22, 0.48], 'vidrio'), caja([0, -0.39, 0], [0.68, 0.05, 0.52], 'aceroOsc')] });
    } else if (caso === 'escalera') {
      const o = dx === 0 ? [-0.85, 0] : [0, 0.85], z = 0.55;      // el pasamanos: la misma recta, corrida
      S.push(caja([0, -0.05, 0], [8.4, 0.1, 3], 'piso'));
      if (Math.abs(h) > 0) {
        const xs = alto[0] + (h >= 0 ? 0.75 : -0.75);
        S.push(caja([xs, alto[1] - 0.06, 0], [1.5, 0.12, 1.5], 'piso'), tubo([alto[0] + sg * 1.25, 0, -0.5], [alto[0] + sg * 1.25, alto[1] - 0.1, -0.5], 0.1, 'cemento'), tubo([alto[0] + sg * 1.25, 0, 0.5], [alto[0] + sg * 1.25, alto[1] - 0.1, 0.5], 0.1, 'cemento'));
      }
      if (!punto) for (const zz of [-z, z]) {
        S.push(losa([[A[0], A[1]], [B[0], B[1]], [B[0] + o[0], B[1] + o[1]], [A[0] + o[0], A[1] + o[1]]], zz - 0.02, zz + 0.02, 'vidrio', { luz: 0.35 }));
        S.push(tubo([A[0] + o[0], A[1] + o[1], zz], [B[0] + o[0], B[1] + o[1], zz], 0.055, 'goma'));
      }
      if (!punto) S.push(caja([0, (A[1] + B[1]) / 2 - (dx ? 0.13 : 0), 0], [L, 0.14, 1], 'aceroOsc', { giro }));
      const N = 10;
      for (let i = 0; i < N; i++) r.moviles.push({ en: en(por((i / N + t) % 1), 0), giro: 0, partes: [caja([0, 0, 0], [0.4, 0.1, 0.94], 'acero')] });
      r.moviles.push({ en: [por(t)[0], por(t)[1] + 0.05, 0], giro: 0, partes: persona('ropa') });
      segunda = { de: [A[0] + o[0], A[1] + o[1], zf], a: [B[0] + o[0], B[1] + o[1], zf] };
      m2 = m;
    } else if (caso === 'tobogan') {
      S.push(tubo([0, -0.12, 0], [0, 0, 0], 4.2, 'arena'));
      S.push(...arbol(-2.7, -1.9, 1.35), ...arbol(2.6, -2.1, 1.1));
      if (!punto) {
        S.push(caja([0, (A[1] + B[1]) / 2 - (dx ? 0.05 : 0), 0], [L, 0.07, 0.8], 'plastico', { giro }));
        for (const z of [-0.42, 0.42]) S.push(caja([0, (A[1] + B[1]) / 2 + (dx ? 0.05 : 0), z], [L, 0.24, 0.06], 'borde', { giro }));
      }
      // Torre: plataforma en el extremo alto y su escalera de mano.
      const xt = alto[0] + sg * 0.4, xe = alto[0] + sg * 0.85;
      S.push(caja([xt, alto[1] - 0.06, 0], [0.8, 0.1, 0.9], 'madera'));
      for (const z of [-0.36, 0.36]) S.push(tubo([alto[0] + sg * 0.1, 0, z], [alto[0] + sg * 0.1, alto[1] + 0.7, z], 0.05, 'madera'), tubo([xe, 0, z], [xe, alto[1] + 0.7, z], 0.05, 'madera'));
      for (let y = 0.35; y < alto[1] - 0.1; y += 0.45) S.push(tubo([xe, y, -0.36], [xe, y, 0.36], 0.035, 'aceroOsc'));
      const q = baja(t);
      r.moviles.push({ en: [q[0], q[1] + 0.02, 0], giro: dx ? giro : 0, partes: persona('ropa') });
    } else if (caso === 'carretera') {
      const x0 = -3.9, x1 = 3.9, zc = 0.95;
      S.push(losa([[x0, 0], [x1, 0], [x1, B[1] - 0.05], [B[0], B[1] - 0.05], [A[0], A[1] - 0.05], [x0, A[1] - 0.05]], -1.5, zc, 'tierra'));
      S.push(losa([[x0, A[1] - 0.05], [A[0], A[1] - 0.05], [B[0], B[1] - 0.05], [x1, B[1] - 0.05], [x1, B[1]], [B[0], B[1]], [A[0], A[1]], [x0, A[1]]], -0.75, zc - 0.05, 'asfalto'));
      const piso = x => (x <= A[0] ? A[1] : x >= B[0] ? B[1] : A[1] + (B[1] - A[1]) * (x - A[0]) / dx), ang = x => (x > A[0] && x < B[0] ? giro : 0);
      for (let i = 0; i < 9; i++) { const x = -3.6 + i * 0.9; S.push(caja([x, piso(x) + 0.006, 0.1], [0.42, 0.012, 0.06], 'raya', { giro: ang(x) })); }
      for (const [x, rr, al] of [[-2.6, 1.5, 2], [0.4, 1.9, 2.9], [3, 1.3, 1.8]]) S.push(cono([x, 0, -3.1], rr, al, 'cerro', { fondo: true }));
      S.push(tubo([-3.1, 0.5, -1.1], [-3.1, A[1] + 1.5, -1.1], 0.04, 'acero'), caja([-3.1, A[1] + 1.5, -1.05], [0.62, 0.62, 0.05], 'senal', { giro: 45 }));
      r.senal = [-3.1, A[1] + 1.5, -1];
      const x = -3.3 + 6.6 * t;
      r.moviles.push({ en: [x, piso(x), 0.5], giro: ang(x), partes: [caja([0, 0.2, 0], [0.86, 0.2, 0.4], 'cabina'), caja([-0.05, 0.38, 0], [0.46, 0.18, 0.36], 'vidrio'),
        ...[-0.26, 0.26].flatMap(a => [-0.18, 0.18].map(z => tubo([a, 0.09, z - 0.04], [a, 0.09, z + 0.04], 0.09, 'goma')))] });
    } else {
      S.push(caja([0.5 * sg, -0.05, -0.8], [8.4, 0.1, 3.6], 'pasto'), caja([0.5 * sg, 0.02, -0.8], [6.6, 0.06, 2.3], 'cemento'));
      const d2 = L ? [h / L, -dx / L] : [0, 0], fin = [alto[0] + d2[0] * LARGO2, alto[1] + d2[1] * LARGO2];
      // Con Δy = 0 la segunda viga baja del extremo B; con Δx = 0 es horizontal.
      const inc2 = Math.atan2(d2[1], d2[0]) * GRA;
      for (const z of [0, -1.6]) {
        if (!punto) S.push(caja([0, (A[1] + B[1]) / 2, z], [L, 0.17, 0.17], 'madera', { giro }), caja([(alto[0] + fin[0]) / 2, (alto[1] + fin[1]) / 2, z], [LARGO2, 0.17, 0.17], 'maderaOsc', { giro: inc2 }));
        S.push(caja([abajo[0], abajo[1] / 2, z], [0.14, abajo[1], 0.14], 'tronco'));
        if (!punto && Math.abs(d2[0]) > 0.05) S.push(caja([fin[0], fin[1] / 2, z], [0.14, fin[1], 0.14], 'tronco'));
      }
      for (const p of [abajo, alto, fin]) S.push(caja([p[0], p[1] + 0.12, -0.8], [0.12, 0.1, 2], 'tronco'));
      // Un gato camina por la viga de atrás.
      const q = por(t);
      r.moviles.push({ en: [q[0], q[1] + 0.08, -1.6], giro: dx ? giro : 90, partes: [caja([0, 0.2, 0], [0.4, 0.16, 0.14], 'pelo'), bola([0.26, 0.32, 0], 0.11, 'pelo'), tubo([-0.2, 0.24, 0], [-0.34, 0.5, 0], 0.025, 'pelo'), ...[-0.14, 0.14].map(a => caja([a, 0.07, 0], [0.05, 0.14, 0.12], 'pelo'))] });
      if (!punto) {
        segunda = { de: en(alto, zf), a: en(fin, zf) };
        m2 = dy === 0 ? null : -dx / h;
        const u = [(abajo[0] - alto[0]) / L * 0.3, (abajo[1] - alto[1]) / L * 0.3], w = [d2[0] * 0.3, d2[1] * 0.3];
        if (dy === 0) { u[0] = -0.3; u[1] = 0; }
        r.recto = [[u[0], u[1]], [u[0] + w[0], u[1] + w[1]], [w[0], w[1]]].map(p => [alto[0] + p[0], alto[1] + p[1], zf]);
      }
    }

    // Avance y subida desde A, la recta, el ángulo (en el extremo bajo, desde el eje x positivo) y los rótulos.
    const u = ' m', C = [B[0], A[1], zf], medio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, zf];
    const dos = caso === 'vigas' || caso === 'escalera';
    // La carretera rotula m con cuatro decimales, como su lectura (−0,0667 y no −0,07).
    const nom = dos ? 'm₁' : 'm', rot = (v, s) => `${s} = ${f(v, caso === 'carretera' ? 4 : 2)}`;
    if (dx > 0) r.lineas.push({ id: 'dx', de: A, a: C, color: 'c-i', grosor: 0.8 });
    if (dy !== 0) r.lineas.push({ id: 'dy', de: C, a: B, color: 'c-h', grosor: 0.8 });
    if (!punto) r.lineas.push({ id: 'm', de: A, a: B, color: 'c-o', grosor: 1.2 });
    if (segunda && !punto) r.lineas.push(Object.assign({ id: 'm2', color: 'c-o', grosor: 1 }, segunda));
    const arco = [];
    if (theta) for (let i = 0; i <= 14; i++) { const a = theta * i / 14 / GRA; arco.push([abajo[0] + 0.75 * Math.cos(a), abajo[1] + 0.75 * Math.sin(a), zf]); }
    const base = theta ? { de: abajo, a: [abajo[0] + 1.1, abajo[1], zf] } : null;
    const rotulos = [];
    const pon = (id, p, texto, color) => rotulos.push({ id, en: p, texto, color });
    const mr = por(dy === 0 ? 0.5 : 0.62);
    // Una recta vertical no lleva rótulo de m (22 dic, auditoría del laboratorio): decir «no hay» adelantaba la respuesta
    // de la Predice de la idea «pendiente». La figura muestra Δx = 0 m y θ = 90°; la división queda para el alumno.
    if (!punto && m !== null) pon('m', dx ? [mr[0] - 0.6 * sg, mr[1] + 0.5, zf] : [mr[0] - 1.3, mr[1], zf], rot(m, nom), 'c-o');
    if (segunda && !punto && m2 !== null) { const q = medio(segunda.de, segunda.a); pon('m2', caso === 'vigas' ? dx ? [q[0] + 0.75 * sg, q[1] + 0.45, zf] : [q[0], q[1] + 0.45, zf] : dx ? [q[0] - 1.1 * sg, q[1] + 0.45, zf] : [q[0] - 1, q[1] - 0.6, zf], rot(m2, 'm₂'), 'c-o'); }
    pon('dy', [B[0] + (dx ? 0.7 : 1.3), (A[1] + B[1]) / 2 + (caso === 'vigas' && dx ? -0.35 : 0.2), zf], `Δy = ${f(subida)}${u}`, 'c-h');
    pon('dx', caso === 'escalera' && dx && h >= 0 ? [0.7, A[1] + 0.35, zf] : [0, A[1] + (h >= 0 ? -0.4 : 0.4), zf], `Δx = ${f(avance)}${u}`, 'c-i');
    if (theta) { const a = theta / 2 / GRA; pon('theta', [abajo[0] + 1.35 * Math.cos(a), abajo[1] + 1.1 * Math.sin(a), zf], `θ ${entero(theta) ? '=' : '≈'} ${f(theta, theta < 10 || theta > 170 ? 1 : 0)}°`, 'c-o'); }
    if (r.senal) pon('senal', r.senal, m === null ? '¿%?' : `${f(Math.abs(m) * 100, 0)} %`, null);
    const como = punto ? 'los dos extremos están en el mismo punto' : m === null ? `recta vertical: ${subida < 0 ? 'baja' : 'sube'} ${f(Math.abs(subida))} m sin avanzar; inclinación 90°` : `avanza ${f(avance)} m y ${subida < 0 ? 'baja' : 'sube'} ${f(Math.abs(subida))} m; pendiente ${f(m)}, inclinación ${f(theta, 1)}°`;
    const alt = `${NOMBRE[caso]}: ${como}.${caso === 'vigas' && !punto ? ` La otra viga forma ángulo recto con ella${m2 === null ? ' y es vertical' : ` y tiene pendiente ${f(m2)}`}.` : caso === 'escalera' && m !== null ? ' El pasamanos es paralelo y tiene la misma pendiente.' : ''}`;
    // Lo que dice el objeto que se mueve cuando se toca: en estos dos lugares no está a escala.
    if (caso === 'teleferico') r.moviles[0].dice = 'La cabina está dibujada mucho más grande que a escala, para que se vea.';
    if (caso === 'carretera') r.moviles[0].dice = 'El auto está dibujado más grande que a escala, para que se vea.';
    const datos = Object.assign(r, { escena: caso, caso, dx, dy, vista: VISTA[caso], distancia: DIST[caso], centro: [caso === 'vigas' ? 0.6 * sg : 0, CENTRO[caso], 0], arco, base, rotulos, alt });
    return { datos, caso, m, m2, theta, punto, avance, subida, porcentaje: m === null ? null : m * 100, A, B };
  }
  const entero = x => Math.abs(x - Math.round(x)) < 1e-9;
  const NOMBRE = { teleferico: 'Cable de un teleférico', escalera: 'Escalera eléctrica', tobogan: 'Tobogán', carretera: 'Carretera', vigas: 'Viga de un techo' };
  const VISTA = { teleferico: { giro: -24, inclinacion: 12 }, escalera: { giro: -28, inclinacion: 14 }, tobogan: { giro: -26, inclinacion: 14 }, carretera: { giro: -14, inclinacion: 12 }, vigas: { giro: -26, inclinacion: 12 } };
  const DIST = { teleferico: 6.9, escalera: 6.6, tobogan: 6.7, carretera: 6.6, vigas: 7 };
  const CENTRO = { teleferico: 2.2, escalera: 1.8, tobogan: 1.8, carretera: 1.1, vigas: 2.7 };
  return { escena, CASOS, METROS, LARGO2, f };
});
