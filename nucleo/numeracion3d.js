/*
 * Escenas 3D de Sistemas de numeración (Mesa 7, 22 dic 2026; docs/3d.md): la misma cantidad agrupada en cinco lugares,
 * cada uno con su base. Convierte los valores de la mesa «La misma cantidad, otra base» (aritmetica.numeracion) en lo
 * que dibuja la pieza «ari-numeracion-3d» y en lo que miden su lectura y sus retos. Las cifras salen del motor de la
 * plantilla (plantillas/numeracion/motor.js, aBase); solo la base 60, que ese motor no escribe (sus símbolos llegan a
 * 36), se divide aquí. Sin DOM: en el navegador es window.Numeracion3D y en Node, require('./numeracion3d.js').
 *
 *   escena({ caso, N, s }) → { datos, cifras, valores, texto, base, nivel, junto, ... }
 *     caso  'almacen'  cajas, base 10: filas de 10 y capas de 100
 *           'huevos'   base 12: docenas (cartones de 2 × 6) y gruesas (12 docenas)
 *           'bombones' base 5: filas de 5, capas de 25 y cajas cúbicas de 125
 *           'focos'    base 2: 8 focos; detrás de cada uno, un bloque con los cubitos que vale (1, 2, 4… 128)
 *           'reloj'    base 60: cada segundo es una cuenta; 60 dan una vuelta y suben un piso (hélice)
 *     N     cuántas unidades hay (1 a 240); s, de 0 (sueltas) a 1 (todo agrupado): pausa, junta, pausa…
 *   Son siempre las mismas N unidades: la unidad i de un nivel es la unidad i del siguiente. Agrupar solo las mueve.
 *
 * Coordenadas en celdas (una unidad mide 1): x a la derecha, y hacia arriba, z hacia el que mira; el piso es y = 0.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/numeracion/motor.js') : () => root.MotorNumeracion);
  if (nodo) module.exports = api;
  else root.Numeracion3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = ['almacen', 'huevos', 'bombones', 'focos', 'reloj'], N_MAX = 240;
  const SEP = 0.35, ENTRE = 2.4;                     // hueco entre piezas iguales y entre una clase y la siguiente
  const R_RELOJ = 6.2, PISO_RELOJ = 1.7, FOCOS = 8, Z_FOCO = 3.2;
  // Una pieza de orden k mide w × h × d y su unidad j va en rel(j) (centro, desde su esquina de atrás, abajo e izquierda).
  const uno = { w: 1, h: 1, d: 1, rel: () => [0.5, 0.5, 0.5] };
  const LUGAR = {
    almacen: { base: 10, etapas: 2, nombres: [['caja', 'cajas'], ['fila', 'filas'], ['capa', 'capas']], capas: [1, 3, 2], filas: [5, 1, 1],
      piezas: [uno, { w: 1, h: 1, d: 10, rel: j => [0.5, 0.5, j + 0.5] }, { w: 10, h: 1, d: 10, rel: j => [Math.floor(j / 10) + 0.5, 0.5, j % 10 + 0.5] }] },
    huevos: { base: 12, etapas: 2, nombres: [['huevo', 'huevos'], ['docena', 'docenas'], ['gruesa', 'gruesas']], capas: [1, 3, 1], filas: [4, 1, 1],
      piezas: [uno, { w: 2, h: 1.1, d: 6, rel: j => [j % 2 + 0.5, 0.6, Math.floor(j / 2) + 0.5] },
        { w: 6, h: 4.8, d: 6, rel: j => { const m = Math.floor(j / 12), i = j % 12; return [(m % 3) * 2 + i % 2 + 0.5, Math.floor(m / 3) * 1.2 + 0.6, Math.floor(i / 2) + 0.5]; } }] },
    bombones: { base: 5, etapas: 3, nombres: [['bombón', 'bombones'], ['fila', 'filas'], ['capa', 'capas'], ['caja', 'cajas']], capas: [1, 4, 5, 1], filas: [2, 1, 1, 1],
      piezas: [uno, { w: 1, h: 1, d: 5, rel: j => [0.5, 0.5, j + 0.5] }, { w: 5, h: 1, d: 5, rel: j => [Math.floor(j / 5) + 0.5, 0.5, j % 5 + 0.5] },
        { w: 5, h: 5, d: 5, rel: j => [Math.floor(j / 5) % 5 + 0.5, Math.floor(j / 25) + 0.5, j % 5 + 0.5] }] },
    focos: { base: 2, etapas: 1, nombres: [['cubito', 'cubitos']] },
    reloj: { base: 60, etapas: 1, nombres: [['segundo', 'segundos'], ['minuto', 'minutos']] },
  };
  // Bloque de 2^k cubitos: cada uno es dos del anterior (se dobla el fondo, el alto o el ancho).
  const BLOQUE2 = [[1, 1, 1], [1, 1, 2], [1, 2, 2], [2, 2, 2], [2, 2, 4], [2, 4, 4], [2, 4, 8], [2, 8, 8]];
  const X_FOCO = k => (3.5 - k) * 2.9;

  function cifrasDe(N, b) {
    if (b <= 36) return motor().aBase(N, b).cifras;
    const c = []; let x = N;
    do { c.unshift(x % b); x = Math.floor(x / b); } while (x > 0);
    return c;
  }
  // Un azar fijo por unidad, para que las sueltas no queden en formación.
  const azar = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const sueltas = (N, zc) => {
    const cols = Math.ceil(N / 12), pos = [];
    for (let i = 0; i < N; i++) pos.push([(Math.floor(i / 12) - (cols - 1) / 2) * 1.22 + (azar(i, 1) - 0.5) * 0.2, 0.5, (i % 12 - 5.5) * 1.22 + (zc || 0) + (azar(i, 2) - 0.5) * 0.2]);
    return pos;
  };

  // Dónde va cada unidad con grupos de hasta el orden L. grupos: { k, de, cuantas } (qué unidades junta cada pieza);
  // clases: { k, n, x } (cuántas piezas de cada orden y el medio de su sitio).
  function nivel(caso, N, L) {
    const G = LUGAR[caso], b = G.base;
    if (caso === 'focos') return L ? focos(N) : { pos: sueltas(N, -4), grupos: [], clases: [{ k: 0, n: N, x: 0, z: 5.4 }] };
    if (L === 0) return { pos: sueltas(N), grupos: [], clases: [{ k: 0, n: N, x: 0, z: 8.6 }] };
    if (caso === 'reloj') return reloj(N);
    const pos = [], grupos = [], clases = []; let i0 = 0, x0 = 0, resto = N;
    for (let k = L; k >= 0; k--) {
      const P = G.piezas[k], v = b ** k, n = Math.floor(resto / v), cap = L < G.etapas && k === L && caso !== 'huevos' ? Math.max(2, G.capas[k]) : G.capas[k], fil = G.filas[k];
      resto -= n * v;
      const cols = Math.max(1, Math.ceil(n / (cap * fil))), fondo = fil * P.d + (fil - 1) * SEP, ancho = cols * P.w + (cols - 1) * SEP;
      if (!n && !clases.length) continue;             // sin ceros a la izquierda; los del medio y el final guardan su sitio
      for (let j = 0; j < n; j++) {
        const y = (j % cap) * (P.h + SEP), z = -fondo / 2 + (Math.floor(j / cap) % fil) * (P.d + SEP), x = x0 + Math.floor(j / (cap * fil)) * (P.w + SEP);
        if (k) grupos.push({ k, de: i0, cuantas: v });
        for (let u = 0; u < v; u++) { const r = P.rel(u); pos.push([x + r[0], y + r[1], z + r[2]]); }
        i0 += v;
      }
      const w = n ? Math.max(ancho, 1.8) : 1.8;
      clases.push({ k, n, x: x0 + w / 2, z: (caso === 'almacen' ? 6 : 4) + (caso === 'huevos' ? Number(clases.length > 1) : clases.length % 2) * 2.2 });   // en dos filas: así no se pisan
      x0 += w + ENTRE;
    }
    const cx = (x0 - ENTRE) / 2;
    pos.forEach(p => { p[0] -= cx; }); clases.forEach(c => { c.x -= cx; });
    return { pos, grupos, clases };
  }
  function focos(N) {
    const pos = [], grupos = [], clases = []; let i0 = 0;
    for (let k = FOCOS - 1; k >= 0; k--) {
      const v = 2 ** k, n = Math.floor(N / v) % 2, [w, h, d] = BLOQUE2[k], x = X_FOCO(k);
      clases.push({ k, n, x, z: Z_FOCO });
      if (!n) continue;
      grupos.push({ k, de: i0, cuantas: v }); i0 += v;
      for (let u = 0; u < v; u++) pos.push([x - w / 2 + u % w + 0.5, Math.floor(u / w) % h + 0.5, 1 - Math.floor(u / (w * h)) - 0.5]);
    }
    return { pos, grupos, clases };
  }
  function reloj(N) {
    const m = Math.floor(N / 60), pos = [], grupos = [];
    for (let i = 0; i < N; i++) { const a = (i + 1) * Math.PI / 30; pos.push([R_RELOJ * Math.sin(a), 0.6 + (i + 1) / 60 * PISO_RELOJ, -R_RELOJ * Math.cos(a)]); }
    for (let g = 0; g < m; g++) grupos.push({ k: 1, de: g * 60, cuantas: 60 });
    return { pos, grupos, clases: [{ k: 1, n: m, x: 0 }, { k: 0, n: N % 60, x: 0 }] };
  }

  // El rótulo de los segundos va afuera de la última cuenta; el de los minutos, al otro lado.
  const puntaReloj = (N, lado) => { const a = N * Math.PI / 30, r = lado * (R_RELOJ + 2); return [r * Math.sin(a), 1 + N / 60 * PISO_RELOJ, -r * Math.cos(a)]; };

  const suave = u => u * u * (3 - 2 * u);
  const nombre = (caso, k, n) => LUGAR[caso].nombres[k][n === 1 ? 0 : 1];
  // El numeral como se escribe a mano: una cifra de dos símbolos va entre paréntesis, 1(11)5.
  const textoDe = cifras => cifras.map(c => (c > 9 ? `(${c})` : String(c))).join('');
  const VISTA = { almacen: { giro: -28, inclinacion: 30 }, huevos: { giro: -26, inclinacion: 28 }, bombones: { giro: -28, inclinacion: 26 }, focos: { giro: -24, inclinacion: 26 }, reloj: { giro: -18, inclinacion: 50 } };
  const CENTRO = { almacen: [0, 1.4, 0], huevos: [0, 1.6, 0], bombones: [0, 1.8, 0], focos: [0, 2.2, -1.5], reloj: [0, 2.2, 0] };
  const DIST = { almacen: 8.6, huevos: 8.4, bombones: 8.4, focos: 8.6, reloj: 7.9 };

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'almacen', G = LUGAR[caso];
    const N = Math.max(1, Math.min(N_MAX, Math.round(Number(val.N) || 1))), s = Math.max(0, Math.min(1, Number(val.s) || 0));
    // El recorrido: quieto en el nivel 0, junta, quieto en el nivel 1… y quieto al final, con tramos iguales.
    const tramos = 2 * G.etapas + 1, p = Math.min(s * tramos, tramos - 1e-9), t = Math.floor(p), L = Math.floor(t / 2), mueve = t % 2 === 1;
    const A = nivel(caso, N, L), B = mueve ? nivel(caso, N, L + 1) : A, u = mueve ? suave(p - t) : 0, alza = mueve ? Math.sin(Math.PI * (p - t)) * 1.6 : 0;
    const pos = A.pos.map((a, i) => { const c = B.pos[i]; return [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u + alza * (0.4 + 0.6 * azar(A.grupos.length ? 0 : i, 3)), a[2] + (c[2] - a[2]) * u]; });
    const cifras = cifrasDe(N, G.base), valores = cifras.map((c, i) => G.base ** (cifras.length - 1 - i));
    const junto = L === G.etapas, texto = textoDe(cifras), suelto = L === 0 ? 1 - u : 0;
    const rotulos = mueve ? [] : caso === 'focos' && junto
      ? A.clases.map(c => ({ texto: String(c.n), color: 'c-o', en: [c.x, 3.3, c.z] })).concat(A.clases.map(c => ({ texto: String(2 ** c.k), color: 'c-i', en: [c.x, 0.4, c.z + 2.3] })))
      : caso === 'reloj' && junto ? A.clases.map(c => ({ texto: c.k ? `${c.n} min` : `${c.n} s`, color: 'c-o', en: puntaReloj(N, c.k ? -1 : 1) }))
        : A.clases.map(c => ({ texto: `${c.n} ${nombre(caso, c.k, c.n)}`, color: L ? 'c-o' : 'c-f', en: [c.x, 0.4, c.z] }));
    const suma = cifras.map((c, i) => (valores[i] === 1 ? `${c}` : `${c} × ${valores[i]}`)).join(' + ');
    const alt = `${N} ${nombre(caso, 0, N)} en base ${G.base}` + (L === 0 ? ', todavía sin agrupar.'
      : junto ? (caso === 'reloj' ? `: ${cifras.length > 1 ? cifras[0] : 0} min y ${N % 60} s.` : `: ${suma}; se escribe ${texto} en base ${G.base}.`)
        : `: ${A.clases.map(c => `${c.n} ${nombre(caso, c.k, c.n)}`).join(', ')}; todavía se puede agrupar.`);
    const datos = { escena: caso, caso, N, vista: VISTA[caso], distancia: DIST[caso], centro: CENTRO[caso], pos, grupos: A.grupos, suelto, junto,
      cifras: caso === 'focos' ? focos(N).clases.map(c => c.n) : cifras, segundos: caso === 'reloj' ? (junto ? N % 60 : 0) : null, rotulos, alt };
    return { datos, caso, N, base: G.base, cifras, valores, suma, texto, nivel: L, mueve, junto, clases: A.clases, quieto: !mueve };
  }

  return { escena, nivel, CASOS, LUGAR, BLOQUE2, N_MAX, R_RELOJ, PISO_RELOJ, X_FOCO, Z_FOCO, textoDe, nombre, azar };
});
