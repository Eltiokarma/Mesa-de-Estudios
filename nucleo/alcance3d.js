/*
 * Motor «alcance3d» (Mesa 8, 22 dic 2026): algo fijo en el espacio (una antena, un dron, lo alto de una torre, el foco de
 * un sismo) y una línea recta en el suelo. Lo usa la mesa «Hasta dónde llega» de algebra.valor-absoluto-y-radicales.
 *
 *   x   posición en la línea, de 0 a 16           a   posición de la línea que queda justo enfrente de lo fijo
 *   d   separación en el suelo, de lo fijo a la línea     h   altura sobre el suelo (en el sismo, profundidad)
 *   |x − a|                 distancia sobre la línea
 *   D = √(|x − a|² + d² + h²)   distancia en el espacio
 *   R   alcance (en el cable, su largo). Con D = R: |x − a|² = R² − d² − h² = r2 → dos puntos, uno o ninguno.
 *
 * calcular({ caso, x, d, h }) → números; escena({ caso, x, d, h }) → { datos } para la pieza alg-alcance-3d: cuerpos simples
 * ya ubicados, en unidades de la línea (1 = 1 m; en el sismo, 1 km). Las distancias están a escala; las personas, los
 * árboles, las casas y los aparatos van más grandes, para que se reconozcan.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Alcance3d = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const LARGO = 16, RIO = 3;   // la línea va de 0 a 16; en el caso del cable, el río ocupa de 0 a 3
  const CASOS = {
    antena: { R: 9, a: 8, u: 'm', cerca: 'hay señal', justo: 'justo llega', lejos: 'no llega' },
    dron: { R: 11, a: 7, u: 'm', cerca: 'hay señal', justo: 'justo llega', lejos: 'sin señal' },
    cable: { R: 9, a: 6, u: 'm', cerca: 'flojo', justo: 'tenso', lejos: 'no alcanza' },
    // El borde exacto del sismo es un supuesto (uno real se siente cada vez menos): el estado y el rótulo de R lo avisan.
    sismo: { R: 10, a: 9, u: 'km', cerca: 'se siente (modelo)', justo: 'apenas se siente (modelo)', lejos: 'no se siente (modelo)' },
  };
  const NOMBRES = Object.keys(CASOS);
  const red = (n, k) => Math.round(n * 10 ** k) / 10 ** k;
  const num = (n, k = 2) => String(red(n, k)).replace('.', ',').replace('-', '−');

  // x se lee con un decimal, también mientras avanza sola: así la cuenta sale de los números que se ven.
  function calcular({ caso, x: x0, d, h }) {
    const x = red(x0, 1);
    const c = CASOS[caso] || CASOS.antena, s = red(Math.abs(x - c.a), 1), D2 = s * s + d * d + h * h, D = Math.sqrt(D2), r2 = c.R * c.R - d * d - h * h;
    // «Justo» solo con D² = R² exacto. Si la distancia se lee igual a R sin serlo (√81,09 = 9,005 → 9), `casi` dice de qué
    // lado queda, y la lectura escribe «un poco más» o «un poco menos» en vez de «9 > 9».
    const Dl = red(D, 2), rel = D2 === c.R * c.R ? '=' : D < c.R ? '<' : '>', casi = rel !== '=' && Dl === c.R ? (rel === '>' ? 'más' : 'menos') : null;
    // En el cable, la estaca en el río (x ≤ 3) no sirve aunque la cuenta salga: el estado lo dice si el cable llega.
    const enRio = caso === 'cable' && x <= RIO;
    const estado = (rel === '=' ? c.justo : rel === '<' ? c.cerca : c.lejos) + (!enRio || rel === '>' ? '' : rel === '=' ? ', pero termina en el río' : '; termina en el río');
    const puntos = r2 < 0 ? [] : r2 === 0 ? [c.a] : [c.a - Math.sqrt(r2), c.a + Math.sqrt(r2)];
    return { caso, x, d, h, a: c.a, R: c.R, u: c.u, s, D2, D, exacta: Math.abs(Dl - D) < 1e-9, r2, r: r2 < 0 ? null : Math.sqrt(r2), rel, casi, enRio, puntos, estado,
      // En el cable, un punto sirve si cae en tierra firme, dentro de la línea.
      sirven: puntos.filter(p => p <= LARGO && (caso === 'cable' ? p > RIO : p >= 0)) };
  }

  const caja = (id, mat, en, tam, o) => Object.assign({ id, tipo: 'caja', mat, en, tam }, o);
  const cil = (id, mat, en, ancho, alto, o) => Object.assign({ id, tipo: 'cil', mat, en, tam: [ancho, alto, ancho] }, o);
  const esf = (id, mat, en, tam, o) => Object.assign({ id, tipo: 'esf', mat, en, tam: Array.isArray(tam) ? tam : [tam, tam, tam] }, o);
  const barra = (id, mat, de, a, r, o) => Object.assign({ id, tipo: 'barra', mat, de, a, r }, o);
  const entre = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  // Árboles y casas son fondo: la pieza los esconde cuando la cámara pasa detrás.
  const F = { fondo: true };
  const arbol = (id, x, z, k = 1) => [cil(`${id}t`, 'tronco', [x, 0.7 * k, z], 0.35 * k, 1.4 * k, F), esf(`${id}c`, 'hoja', [x, 2.1 * k, z], 2.1 * k, F)];
  const casa = (id, x, z, mat) => [caja(`${id}m`, mat, [x, 0.8, z], [2.2, 1.6, 1.9], F), caja(`${id}t`, 'teja', [x, 1.72, z], [2.6, 0.25, 2.3], F)];
  // Una persona en x que mira hacia el fondo; su ropa es violeta porque ella está en x.
  const persona = (x, z) => [caja('piernas', 'pantalon', [x, 0.5, z], [0.6, 1, 0.4]), Object.assign(caja('torso', null, [x, 1.5, z], [0.85, 1.1, 0.5]), { color: 'c-f' }),
    esf('cabeza', 'piel', [x, 2.45, z], 0.75), esf('pelo', 'pelo', [x, 2.6, z + 0.08], [0.8, 0.6, 0.8])];

  // Disco del suelo que queda dentro del alcance, recortado al terreno [x0, x1] × [z0, z1]: puntos [x, z] en orden.
  function disco(cx, cz, r, x0, x1, z0, z1) {
    let P = Array.from({ length: 72 }, (_, i) => [cx + r * Math.cos(i * Math.PI / 36), cz + r * Math.sin(i * Math.PI / 36)]);
    for (const [k, lim, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) {
      const dentro = p => s * (p[k] - lim) >= 0, Q = [];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        if (dentro(p)) Q.push(p);
        if (dentro(p) !== dentro(q)) Q.push(entre(p, q, (lim - p[k]) / (q[k] - p[k])));
      });
      P = Q; if (!P.length) break;
    }
    return P;
  }

  // El cable flojo: parábola entre los dos extremos con la comba que da su largo (s ≈ √(3/8 · D(L − D))), sin hundirse.
  function curvaCable(p, q, L, D, n) {
    const comba = D < L ? Math.sqrt(3 / 8 * D * (L - D)) : 0, fin = D > L ? entre(p, q, L / D) : q;
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, m = entre(p, fin, t); return [m[0], Math.max(0.12, m[1] - 4 * comba * t * (1 - t)), m[2]]; });
  }

  const TERRENO = { x0: -1.5, x1: 17.5, z0: -10.5, z1: 2.6 };
  function escena(v) {
    const q = calcular(v), { caso, x, d, h, a, R, s, D, r2 } = q, T = TERRENO, sub = caso === 'sismo';
    const S = [a, sub ? -h : h, -d], P = [x, 0.12, 0], pie = [a, 0.12, -d], frente = [a, 0.12, 0];
    const mx = (T.x0 + T.x1) / 2, mz = (T.z0 + T.z1) / 2, lx = T.x1 - T.x0, lz = T.z1 - T.z0;
    const C = [];
    // ---- Suelo y línea
    C.push(caja('suelo', caso === 'antena' ? 'plaza' : caso === 'sismo' ? 'tierra' : 'pasto', [mx, -0.2, mz], [lx, 0.4, lz], sub ? { opaco: 0.4 } : {}));
    C.push(caja('linea', sub || caso === 'antena' ? 'pista' : 'sendero', [8, 0.04, 0], [lx, 0.08, caso === 'antena' ? 1.7 : 2]));
    for (let i = 0; i <= LARGO; i += 2) C.push(caja(`m${i}`, 'marca', [i, 0.1, 0.62], [0.1, 0.06, 0.4]));
    // ---- Lo que alcanza R: el casquete entre lo fijo y el suelo, su corte con el suelo y el tramo de la línea
    const rs = R * R - h * h > 0 ? Math.sqrt(R * R - h * h) : 0;
    C.push({ id: 'domo', tipo: 'domo', mat: 'alcance', en: S, R, h: S[1], opaco: 0.17 });
    if (rs > 0.05) C.push({ id: 'disco', tipo: 'poli', mat: 'alcance', puntos: disco(a, -d, rs, T.x0, T.x1, T.z0, T.z1), y: 0.03, opaco: 0.42 });
    if (caso !== 'cable' && r2 > 0) {
      const lo = Math.max(0, a - q.r), hi = Math.min(LARGO, a + q.r);
      C.push(Object.assign(caja('tramo', null, [(lo + hi) / 2, 0.12, 0], [hi - lo, 0.08, 0.5]), { color: 'c-f' }));
    }
    if (caso !== 'cable' && r2 === 0) C.push(Object.assign(cil('tramo', null, [a, 0.12, 0], 0.7, 0.1), { color: 'c-f' }));
    // ---- Lo fijo y su lugar
    if (caso === 'antena') {
      C.push(cil('mastil', 'metal', [a, h / 2, -d], 0.3, h), cil('base', 'metal', [a, 0.15, -d], 1.1, 0.3), caja('equipo', 'blanco', [a, h, -d], [1.5, 0.5, 0.8]),
        barra('ant1', 'oscuro', [a - 0.5, h + 0.2, -d], [a - 0.95, h + 1.5, -d], 0.09), barra('ant2', 'oscuro', [a + 0.5, h + 0.2, -d], [a + 0.95, h + 1.5, -d], 0.09));
      C.push(...casa('c1', 0.6, -9, 'adobe'), ...casa('c2', 15.6, -9, 'muroB'), ...arbol('t1', 3.6, -9.2), ...arbol('t2', 13, -9.3, 0.9));
      C.push(caja('banca', 'madera', [2.6, 0.5, -3.4], [2, 0.2, 0.8]), caja('bancap', 'oscuro', [2.6, 0.2, -3.4], [1.4, 0.4, 0.5]));
    } else if (caso === 'dron') {
      C.push(caja('cuerpo', 'blanco', S, [1.5, 0.6, 1.5]), esf('lente', 'oscuro', [a, h - 0.3, -d + 0.5], 0.55));
      for (const [i, sx, sz] of [[1, -1, -1], [2, 1, -1], [3, -1, 1], [4, 1, 1]]) {
        const e = [a + sx * 1.5, h + 0.12, -d + sz * 1.5];
        C.push(barra(`brazo${i}`, 'oscuro', S, e, 0.13), cil(`helice${i}`, 'helice', [e[0], e[1] + 0.18, e[2]], 2, 0.07, { opaco: 0.75 }));
      }
      C.push(cil('sombra', 'sombra', [a, 0.05, -d], 3, 0.04, { opaco: 0.45 }));
      C.push(...arbol('t1', 0.6, -9, 1.1), ...arbol('t2', 2.9, -9.6, 0.8), ...arbol('t3', 15.4, -8.8, 1.2), ...casa('c1', 12.6, -9.4, 'adobe'));
    } else if (caso === 'cable') {
      C.push(caja('rio', 'agua', [RIO / 2 - 0.2, 0.1, mz], [RIO + 0.4, 0.08, lz]));
      for (const [i, sx, sz] of [[1, -1, -1], [2, 1, -1], [3, -1, 1], [4, 1, 1]]) C.push(barra(`pata${i}`, 'madera', [a + sx * 0.95, 0, -d + sz * 0.95], [a + sx * 0.45, h - 0.1, -d + sz * 0.45], 0.13));
      C.push(caja('piso', 'maderaOsc', [a, h - 0.1, -d], [1.6, 0.2, 1.6]), caja('techo', 'teja', [a, h + 1.7, -d], [2, 0.2, 2]));
      for (const [i, sx, sz] of [[1, -1, -1], [2, 1, -1], [3, -1, 1], [4, 1, 1]]) C.push(cil(`poste${i}`, 'madera', [a + sx * 0.65, h + 0.8, -d + sz * 0.65], 0.14, 1.7));
      C.push(...arbol('t1', 12.6, -9.3, 1.1), ...arbol('t2', 15.6, -8.6, 1.2));
    } else {
      // El subsuelo: capas sin tapas que solo muestran sus caras del fondo, así nunca tapan (tampoco vistas desde abajo).
      [['capa1', 0, 2.6], ['capa2', 2.6, 6], ['capa3', 6, 10]].forEach(([id, y0, y1]) => C.push(caja(id, id, [mx, -(y0 + y1) / 2 - 0.4, mz], [lx, y1 - y0, lz], { dentro: true, tipo: 'marco' })));
      C.push({ id: 'foco', tipo: 'pico', mat: 'foco', en: S, tam: [1.5, 1.5, 1.5] }, cil('epicentro', 'oscuro', [a, 0.05, -d], 0.7, 0.1));
      C.push(...casa('c1', 1.6, -4.5, 'adobe'), ...casa('c2', 15, -7.4, 'muroB'), ...casa('c3', 12.4, -8.8, 'adobe'), ...arbol('t1', 3.8, -8.6));
    }
    // ---- Quien está en x (se mueve con x)
    const vivo = [];
    if (caso === 'cable') {
      vivo.push(Object.assign(cil('estaca', null, [x, 0.45, 0], 0.32, 0.9), { color: 'c-f' }));
      const pts = curvaCable(S, P, R, D, 10);
      for (let i = 0; i < 10; i++) vivo.push(barra(`soga${i}`, 'soga', pts[i], pts[i + 1], 0.1));
    } else if (sub) {
      vivo.push(Object.assign(caja('bus', null, [x, 0.95, 0], [2.5, 1.1, 1.1]), { color: 'c-f' }), caja('lunas', 'vidrio', [x, 1.15, 0], [2.1, 0.45, 1.16]));
      for (const [i, sx] of [[1, -0.75], [2, 0.75]]) vivo.push(Object.assign(cil(`rueda${i}`, 'oscuro', [x + sx, 0.4, 0], 0.6, 1.2), { rx: Math.PI / 2 }));
    } else {
      vivo.push(...persona(x, 0.1));
      const m = [x + 0.6, 1.75, -0.35];
      vivo.push(caja('aparato', q.rel === '>' ? 'apagado' : 'prendido', m, caso === 'dron' ? [0.8, 0.45, 0.2] : [0.42, 0.75, 0.14]));
    }
    // ---- Las medidas: la separación y la altura en tinta; |x − a| en turquesa; la distancia en el espacio en naranja
    if (d > 0) C.push(barra('md', 'tinta', pie, frente, 0.07));
    if (caso === 'dron' || sub) C.push(barra('mh', 'tinta', [a, 0, -d], S, 0.06));
    if (caso === 'cable') C.push(barra('mh', 'tinta', [a, 0, -d], S, 0.06));
    C.push(barra('mr', 'tinta', S, [a + R * (caso === 'cable' ? 0.94 : -0.94), S[1], -d - R * 0.342], 0.05));
    C.push(Object.assign(cil('a', null, [a, 0.17, 0], 0.5, 0.16), { color: 'c-o' }));
    vivo.push(Object.assign(barra('ms', null, [a, 0.24, 0], [x, 0.24, 0], 0.13, { oculto: s < 0.05 }), { color: 'c-i' }));
    const llega = D > R ? entre(S, P, R / D) : P;
    vivo.push(Object.assign(barra('mD', null, S, llega, 0.1), { color: 'c-o' }));
    vivo.push(Object.assign(barra('falta', null, llega, P, 0.06, { opaco: 0.35, oculto: D <= R + 1e-9 }), { color: 'c-o' }));
    const fila = 2.4, lado = x > a ? -1 : 1;   // d y h se rotulan del lado donde no está x
    // El orden es la prioridad: si dos rótulos chocan, se aparta el que viene después.
    const rotulos = [
      { id: 'x', en: [x, caso === 'cable' ? 1.4 : 3.5, 0], texto: `x = ${num(x, 1)}`, color: 'c-f' },
      { id: 'h', en: [a + lado * 1.6, S[1] * 0.55, -d], texto: `h = ${h}` },
      { id: 'D', en: entre(S, P, 0.5), texto: `${num(D)} ${q.u}`, color: 'c-o' },
      { id: 'a', en: [a, 0, fila], texto: `a = ${a}`, color: 'c-o' },
      { id: 's', en: [(a + x) / 2, 0.2, fila], texto: `|x − ${a}| = ${num(s)}`, color: 'c-i', oculto: s < 0.05 },
      { id: 'd', en: [a + lado * 1.6, 0, -d * 0.5], texto: `d = ${d}`, oculto: d === 0 },
      { id: 'cero', en: [0, 0.2, fila], texto: '0' },
      { id: 'R', en: [a + R * (caso === 'cable' ? 0.94 : -0.94), S[1] + (sub ? 0 : 0.8), -d - R * 0.342], texto: `R = ${R} ${q.u}${sub ? ' (supuesto)' : ''}` },
    ];
    // Lo que ningún rótulo debe tapar: lo fijo y lo que está en x (ancho y alto, en unidades de la línea).
    // De la antena, el mástil entero (del suelo a la punta, h + 1,5), para que de costado ningún rótulo lo tape.
    const libres = [caso === 'antena' ? { en: [a, (h + 1.5) / 2, -d], ancho: 2.4, alto: h + 1.7 } : { en: [a, S[1] + (caso === 'cable' ? 0.7 : 0.3), -d], ancho: caso === 'dron' ? 4.6 : 2.4, alto: caso === 'cable' ? 2.6 : 1.8 }, { en: [x, sub ? 1 : caso === 'cable' ? 0.45 : 1.5, 0], ancho: sub ? 2.6 : 1.3, alto: sub ? 1.5 : caso === 'cable' ? 1 : 3 }];
    const lados = q.r2 < 0 ? 'ningún punto' : q.r2 === 0 ? 'un solo punto' : 'dos puntos';
    const NOM = { antena: 'Una antena de wifi junto a una vereda', dron: 'Un dron de juguete cerca de un camino', cable: 'Una torre con un cable de largo fijo y una estaca en el sendero', sismo: 'El foco de un sismo debajo de una carretera' };
    return { calculo: q, datos: { caso, vista: { giro: caso === 'cable' ? 24 : -24, inclinacion: sub ? 24 : 27 }, distancia: sub ? 10.6 : 8.9, escala: 0.27, centro: sub ? [8, -4.2, -3.8] : [8, 3, -3.4],
      cuerpos: C.concat(vivo), fijos: C.length, clave: `${caso}|${d}|${h}`, rotulos, libres,
      alt: `${NOM[caso]}: ${sub ? 'profundidad' : 'altura'} ${h} ${q.u}, separación ${d} ${q.u}, alcance ${R} ${q.u}. Con x en ${num(x, 1)}, la distancia es ${num(D)} ${q.u}: ${q.estado}. La línea tiene ${lados} a ${R} ${q.u}.` } };
  }
  return { CASOS, NOMBRES, LARGO, RIO, TERRENO, num, calcular, escena, disco, curvaCable };
});
