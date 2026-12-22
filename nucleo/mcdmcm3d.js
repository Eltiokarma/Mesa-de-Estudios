/*
 * Escenas 3D de MCD y MCM (Mesa 7, 22 dic 2026; docs/3d.md): convierten los tres números y la medida que prueba el alumno
 * en lo que dibuja la pieza «arit-mcdmcm-3d» y en lo que dicen la lectura y los retos. El MCD, el MCM, los cubos y los
 * ladrillos salen de plantillas/fracciones/motor.js (regla 1); aquí solo se ubican los objetos. Sin DOM: en el navegador es
 * window.McdMcm3D (con MotorFracciones ya cargado por `requiere`) y en Node, require('./mcdmcm3d.js').
 *
 *   escena({ caso, a, b, c, m, t }) → { datos, caso, tipo: 'mcd' | 'mcm', m, exacto, mejor, partes, sobra, cantidad, mcd, mcm }
 *     caso  'caja'       caja de cartón de a × b × c cm que se llena con cubos de lado m           (MCD: el tamaño)
 *           'poza'       poza de a × b dm y c dm de hondo, forrada con losetas cuadradas de lado m  (MCD: el tamaño)
 *           'kits'       a cuadernos, b lápices y c borradores repartidos en m bandejas iguales     (MCD: cuántos grupos)
 *           'ladrillos'  ladrillos de a × b × c cm que arman un cubo de lado m                      (MCM: la medida)
 *           'faros'      tres faros que destellan cada a, b y c segundos; m, el segundo que marca la bandera (MCM: el momento)
 *     exacto  m cumple en los tres números (divisor común, o múltiplo común); mejor: además es el MCD o el MCM
 *     partes, sobra   por número: cociente y resto de a ÷ m (MCD) o de m ÷ a (MCM)
 *     t  de 0 a 60: en los faros, los segundos; en las demás, solo cuánto va armado (ARMA segundos y queda completo; en 0 también
 *        se ve completo, para que una escena detenida o guardada al empezar no salga vacía)
 *
 * Coordenadas: x a la derecha (a), y hacia arriba (c), z hacia el que mira (b). La figura queda centrada en x y z.
 * Un lote = cajas o bolas iguales de color: { id, color, forma, cajas: [[cx, cy, cz, sx, sy, sz]…], ver }.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/fracciones/motor.js') : () => root.MotorFracciones);
  if (nodo) module.exports = api;
  else root.McdMcm3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = ['caja', 'poza', 'kits', 'ladrillos', 'faros'];
  const TIPO = { caja: 'mcd', poza: 'mcd', kits: 'mcd', ladrillos: 'mcm', faros: 'mcm' };
  const UNIDAD = { caja: 'cm', poza: 'dm', kits: '', ladrillos: 'cm', faros: 's' };
  const T_FIN = 60, ARMA = 12, MAX_LADRILLOS = 1200;
  const prod = l => l.reduce((x, y) => x * y, 1);
  const lote = (id, color, cajas, extra) => Object.assign({ id, color, forma: 'caja', cajas, ver: cajas.length }, extra || {});

  function cuenta(v) {
    const M = motor(), n = [v.a, v.b, v.c], tipo = TIPO[v.caso], m = v.m;
    const partes = n.map(x => (tipo === 'mcd' ? Math.floor(x / m) : Math.floor(m / x)));
    const sobra = n.map(x => (tipo === 'mcd' ? x % m : m % x));
    const mcd = M.mcd(n).valor, mcm = M.mcm(n).valor, exacto = sobra.every(r => r === 0);
    return { caso: v.caso, tipo, n, m, partes, sobra, exacto, mejor: exacto && m === (tipo === 'mcd' ? mcd : mcm), mcd, mcm };
  }
  // Lo que falta llenar de un bloque A × H × P (x, y, z) del que ya se llenó una esquina de la × lh × lp: hasta tres losas
  // que no se pisan. Todo desde la esquina (0, 0, 0).
  function huecos(T, l) {
    const s = [];
    if (T[0] > l[0]) s.push([(T[0] + l[0]) / 2, T[1] / 2, T[2] / 2, T[0] - l[0], T[1], T[2]]);
    if (T[2] > l[2]) s.push([l[0] / 2, T[1] / 2, (T[2] + l[2]) / 2, l[0], T[1], T[2] - l[2]]);
    if (T[1] > l[1]) s.push([l[0] / 2, (T[1] + l[1]) / 2, l[2] / 2, l[0], T[1] - l[1], l[2]]);
    return s.filter(q => q[3] * q[4] * q[5] > 0);
  }
  const corre = (cajas, dx, dz) => cajas.map(q => [q[0] - dx, q[1], q[2] - dz, q[3], q[4], q[5]]);
  const rot = (p, texto, color) => ({ p, texto, color: color || null });
  // Rótulos de los tres lados de un bloque centrado de A (x) × H (y) × P (z).
  const lados = (A, H, P, tx, o) => [rot([0, 0, P / 2 + o], tx[0]), rot([A / 2 + o, 0, 0], tx[1]), rot([-A / 2 - o * 0.6, H * 0.6, P / 2], tx[2])];

  function caja(v, r) {
    const { a, b, c, m } = v, q = motor().llenarCaja(a, b, c, m), l = r.partes.map(k => k * m), e = 0.94;
    const cubos = q.cubos.map(k => [k.x + m / 2, k.z + m / 2, k.y + m / 2, m * e, m * e, m * e]);
    return { cantidad: q.cantidad, lotes: [lote('piezas', r.exacto ? 'c-i' : 'claro', corre(cubos, a / 2, b / 2), { crece: true }),
      lote('sobra', 'c-o', corre(q.cantidad ? huecos([a, c, b], [l[0], l[2], l[1]]) : [[a / 2, c / 2, b / 2, a, c, b]], a / 2, b / 2), { vidrio: true })],
      medidas: [a, c, b], rotulos: lados(a, c, b, [`${a} cm`, `${b} cm`, `${c} cm`], 0.16 * Math.max(a, b, c)), lado: Math.max(a, b, c, 5) };
  }
  // La poza está hundida: su borde queda en y = 0 y el fondo en y = −c. Cada cara lleva su lote (mira hacia adentro).
  function poza(v, r) {
    const { a, b, c, m } = v, lotes = [], e = 0.92; let total = 0;
    const cara = (id, w, h, pone) => {
      const nw = Math.floor(w / m), nh = Math.floor(h / m), ls = [], ss = [];
      for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) ls.push(pone((i + 0.5) * m, (j + 0.5) * m, m * e, m * e));
      const W = nw * m, H = nh * m;
      if (!ls.length) ss.push(pone(w / 2, h / 2, w, h));
      else { if (w > W) ss.push(pone((w + W) / 2, h / 2, w - W, h)); if (h > H) ss.push(pone(W / 2, (h + H) / 2, W, h - H)); }
      total += ls.length;
      lotes.push(lote(id, r.exacto ? 'c-i' : 'claro', ls, { cara: id, crece: true }), lote(`${id}-sobra`, 'c-o', ss, { cara: id }));
    };
    cara('piso', a, b, (u, w, s, h) => [u - a / 2, -c, w - b / 2, s, 0, h]);
    cara('fondo', a, c, (u, w, s, h) => [u - a / 2, w - c, -b / 2, s, h, 0]);
    cara('frente', a, c, (u, w, s, h) => [u - a / 2, w - c, b / 2, s, h, 0]);
    cara('izq', b, c, (u, w, s, h) => [-a / 2, w - c, u - b / 2, 0, h, s]);
    cara('der', b, c, (u, w, s, h) => [a / 2, w - c, u - b / 2, 0, h, s]);
    const o = 1.1;
    return { cantidad: total, lotes, medidas: [a, c, b], lado: Math.max(a, b, c, 6),
      rotulos: [rot([0, 0.2, b / 2 + o], `${a} dm`), rot([a / 2 + o, 0.2, 0], `${b} dm`), rot([-a / 2, -c / 2, -b / 2], `${c} dm de hondo`)] };
  }
  // Bandejas en filas de hasta 4; en cada una, una pila de cuadernos, los lápices parados en su vaso y los borradores
  // apilados. Lo que no alcanza a repartirse parejo queda delante, en naranja.
  function kits(v, r) {
    const nb = Math.min(v.m, 12), col = Math.min(4, Math.ceil(Math.sqrt(nb))), filas = Math.ceil(nb / col), pX = 2.5, pZ = 2;
    const B = [], Q = [], L = [], G = [], S = [];
    for (let k = 0; k < nb; k++) {
      const x = ((k % col) - (col - 1) / 2) * pX, z = (Math.floor(k / col) - (filas - 1) / 2) * pZ - 0.4;
      B.push([x, 0.06, z, 2.1, 0.12, 1.6]);
      for (let i = 0; i < r.partes[0]; i++) Q.push([x - 0.45, 0.2 + i * 0.17, z, 0.85, 0.14, 1.15]);
      for (let i = 0; i < r.partes[1]; i++) L.push([x + 0.35 + (i % 3) * 0.17, 0.72, z - 0.5 + Math.floor(i / 3) * 0.17, 0.1, 1.2, 0.1]);
      for (let i = 0; i < r.partes[2]; i++) G.push([x + 0.55, 0.22 + i * 0.22, z + 0.5, 0.62, 0.18, 0.36]);
    }
    const zS = filas * pZ / 2 + 0.7;
    for (let i = 0; i < r.sobra[0]; i++) S.push([-2.4, 0.08 + i * 0.17, zS, 0.85, 0.14, 1.15]);
    for (let i = 0; i < r.sobra[1]; i++) S.push([-0.9 + i * 0.17, 0.05, zS, 0.1, 0.1, 1.2]);
    for (let i = 0; i < r.sobra[2]; i++) S.push([1.6 + (i % 2) * 0.72, 0.1 + Math.floor(i / 2) * 0.22, zS, 0.62, 0.18, 0.36]);
    const W = Math.max(col * pX, 5.4), P = filas * pZ + 2;
    return { cantidad: v.m, lotes: [lote('piezas', r.exacto ? 'c-i' : 'claro', B), lote('cuadernos', 'cuaderno', Q, { crece: true }), lote('lapices', 'lapiz', L, { crece: true }),
      lote('borradores', 'borrador', G, { crece: true }), lote('sobra', 'c-o', S)], medidas: [W, 1, P], lado: Math.max(W, P) * 0.92,
      rotulos: [rot([0, 2, -P / 2 - 0.5], `${v.m} ${v.m === 1 ? 'bandeja' : 'bandejas'}`, r.exacto ? 'c-i' : null)]
        .concat(S.length ? [rot([0, 0.1, zS + 1.1], `sobran ${r.sobra.reduce((x, y) => x + y, 0)}`, 'c-o')] : []) };
  }
  // El cubo de lado m. Con muchos ladrillos (más de MAX_LADRILLOS) solo se dibujan los de tres aristas, como en el motor.
  function ladrillos(v, r) {
    const { a, b, c, m } = v, [x, y, z] = r.partes, n = prod(r.partes), h = Math.min(0.12, m * 0.01 + 0.04), l = [], solo = n > MAX_LADRILLOS;
    const pon = (i, j, k) => l.push([(i + 0.5) * a, (k + 0.5) * c, (j + 0.5) * b, a - h, c - h, b - h]);
    if (n && !solo) for (let k = 0; k < z; k++) for (let j = 0; j < y; j++) for (let i = 0; i < x; i++) pon(i, j, k);
    else if (n) for (const q of motor().cuboDeLadrillos(a, b, c, m).aristas) pon(q.x / a, q.y / b, q.z / c);
    const S = n && !solo ? huecos([m, m, m], [x * a, z * c, y * b]) : [];
    return { cantidad: n, solo, lotes: [lote('piezas', 'arcilla', corre(l, m / 2, m / 2), { crece: true }), lote('sobra', 'c-o', corre(S, m / 2, m / 2), { vidrio: true })],
      medidas: [m, m, m], lado: Math.max(m, 4), rotulos: [rot([0, m * 1.12, 0], `cubo de ${m} cm`, r.exacto ? 'c-f' : null)]
        .concat(r.exacto ? [rot([0, 0, m * 0.66], `${x} de ${a}`), rot([m * 0.66, 0, 0], `${y} de ${b}`), rot([-m * 0.56, m * 0.5, m * 0.5], `${z} de ${c}`)] : [rot([0, 0, m * 0.68], n ? 'no cierra' : 'no cabe', 'c-o')]) };
  }
  // El muelle mide 60 segundos: 0,1 de escena por segundo. Un carril por faro; cada destello deja un farolito en su
  // segundo. El faro del medio va bien atrás: así los rótulos no se pisan al girar hasta 80° a cada lado. Donde los tres carriles tienen farolito a la vez, el tablón va en violeta.
  const xT = s => s / 10 - 3, CARRIL = [0.55, 0.95, 1.35], FARO = [[-2.5, -0.7, 2.2], [0, -3, 2.4], [2.5, -0.7, 2.2]];
  function faros(v, r) {
    const t = v.t, lotes = [], luz = r.n.map(p => t + 1e-9 >= p && t % p < 1);
    r.n.forEach((p, k) => {
      const l = []; for (let s = p; s <= T_FIN; s += p) l.push([xT(s), 0.24, CARRIL[k], 0.17, 0.17, 0.17]);
      lotes.push(lote(`destellos-${k}`, 'luz', l, { forma: 'bola', ver: Math.floor(t / p) }));
    });
    const j = []; for (let s = r.mcm; s <= T_FIN; s += r.mcm) j.push([xT(s), 0.135, 0.95, 0.12, 0.04, 1.25]);
    lotes.push(lote('juntos', 'c-f', j, { ver: Math.floor(t / r.mcm) }));
    return { cantidad: Math.floor(t / r.mcm), lotes, medidas: [6, 1, 1], lado: 6.4, faros: FARO.map((q, k) => ({ en: [q[0], 0, q[1]], alto: q[2], luz: luz[k] })),
      bote: [xT(t), 0, 1.95], bandera: { en: [xT(v.m), 0.12, 0.3], color: r.exacto ? 'c-f' : 'claro' }, juntos: luz.every(Boolean),
      rotulos: FARO.map((q, k) => rot([q[0], q[2] + 0.72, q[1]], `cada ${r.n[k]} s`)).concat([rot([xT(v.m), 1.05, 0.3], `${v.m} s`, r.exacto ? 'c-f' : null)]) };
  }
  const HACE = { caja, poza, kits, ladrillos, faros };
  const VISTA = { caja: { giro: -32, inclinacion: 30 }, poza: { giro: -28, inclinacion: 46 }, kits: { giro: -22, inclinacion: 34 }, ladrillos: { giro: -34, inclinacion: 24 }, faros: { giro: -14, inclinacion: 22 } };
  const ALTO = { caja: v => v.c / 2, poza: v => -v.c / 2 + 0.3, kits: () => 0.9, ladrillos: v => v.m / 2, faros: () => 0.9 };
  const junta = l => `${l[0]}, ${l[1]} y ${l[2]}`;
  function alt(v, r, q) {
    const s = `sobran ${junta(r.sobra)}`;
    if (v.caso === 'caja') return `Caja de cartón de ${v.a} por ${v.b} por ${v.c} cm con cubos de ${v.m} cm: caben ${q.cantidad}` + (r.exacto ? ' y la llenan justo.' : ` y ${s} cm en sus lados.`);
    if (v.caso === 'poza') return `Poza de ${v.a} por ${v.b} dm y ${v.c} dm de hondo con losetas de ${v.m} dm: entran ${q.cantidad} enteras` + (r.exacto ? ' y la cubren justo.' : ` y ${s} dm en sus lados.`);
    if (v.caso === 'kits') return `${v.a} cuadernos, ${v.b} lápices y ${v.c} borradores en ${v.m} bandejas: ${junta(r.partes)} en cada una` + (r.exacto ? ', sin que sobre nada.' : `, y ${s}.`);
    if (v.caso === 'ladrillos') return `Cubo de ${v.m} cm de lado con ladrillos de ${v.a} por ${v.b} por ${v.c} cm: ` + (r.exacto ? `cierra justo con ${q.cantidad}${q.solo ? '; se dibujan solo los de tres aristas' : ''}.` : 'no cierra.');
    return `Tres faros que destellan cada ${junta(r.n)} segundos; una bandera en el segundo ${v.m}: ` + (r.exacto ? 'ahí destellan los tres.' : 'ahí no destellan los tres.');
  }
  function escena(val) {
    const v = { caso: val.caso || 'caja', a: val.a, b: val.b, c: val.c, m: val.m, t: val.t === undefined ? T_FIN : val.t };
    const r = cuenta(v), q = HACE[v.caso](v, r), p = v.t > 0 ? Math.min(1, v.t / ARMA) : 1;
    for (const l of q.lotes) { if (l.crece) l.ver = Math.max(0, Math.ceil(l.cajas.length * p - 1e-9)); delete l.crece; }
    const datos = { escena: [v.caso, v.a, v.b, v.c, v.m].join('-'), caso: v.caso, vista: VISTA[v.caso], distancia: 9.4, escala: (v.caso === 'faros' ? 0.66 : v.caso === 'ladrillos' ? 0.45 : v.caso === 'poza' ? 0.49 : 0.56) * 6.4 / q.lado, centro: [0, ALTO[v.caso](v), 0],
      medidas: q.medidas, exacto: r.exacto, lotes: q.lotes, rotulos: q.rotulos, faros: q.faros || null, bote: q.bote || null, bandera: q.bandera || null, juntos: !!q.juntos, alt: alt(v, r, q) };
    return Object.assign(r, { cantidad: q.cantidad, solo: !!q.solo, datos });
  }
  return { escena, cuenta, huecos, CASOS, TIPO, UNIDAD, T_FIN, ARMA, MAX_LADRILLOS };
});
