/*
 * Escenas 3D de series (Mesa 8, 22 dic 2026; docs/3d.md): cinco objetos cuyos trozos son los términos a₁, a₂, …, aₙ de una
 * sucesión y que juntos forman la suma Sₙ. Es el motor de la mesa «Sumas que se arman» (algebra.sucesiones-y-series) y de
 * la pieza «alg-series-3d». Sin DOM: en el navegador es window.Series3D.
 *
 *   escena({ caso, n: 1…5, s: 0…1 }) → { caso, n, s, terminos, suma, resto, lado, datos }
 *     caso  'cubos'    cubos macizos de lado 1, 2, …, n (aₖ = k³) que se extienden en un piso cuadrado de lado 1 + 2 + … + n
 *           'capas'    un cubo n × n × n abierto en capas de tres caras (aₖ: los cubitos de la capa k)
 *           'mitades'  un bloque de 4 × 4 × 2 cubitos que se llena por mitades: a lo ancho, a lo hondo, a lo alto, …
 *           'reparto'  un queso cúbico partido en 8: siete partes van a siete platos y la octava se vuelve a partir
 *           'adorno'   un cubo con otro más pequeño (0,42 de su lado) en cada cara libre, y así otra vez (aₖ: los cubos nuevos)
 *     n     cuántos términos se suman
 *     s     cuánto está desarmado (0: armado; 1: desarmado del todo)
 *   terminos, suma, resto: fracciones [numerador, denominador] exactas. Los de 'cubos', 'capas' y 'adorno' se cuentan pieza
 *   por pieza; 'mitades' y 'reparto' se miden por el volumen de sus trozos. series3d.test.js los compara con cuentas a mano.
 *
 * datos (medidas en unidades del objeto; x a la derecha, y arriba, z hacia quien mira):
 *   cubos: [{ p: centro, l: [lx, ly, lz], ry, tono: 0 | 1 (términos anteriores) | 2 (el último) | 3 (neutro) }]
 *   cuerpos: [{ tipo: 'caja' | 'cil', en, tam, mat | color }]  marcos: [{ en, tam, color }]  rotulos: [{ en, texto, color, oculto }]
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Series3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['cubos', 'capas', 'mitades', 'reparto', 'adorno'];
  const NMAX = 5;
  const suave = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  const red = ([p, q]) => { const g = mcd(p, q) || 1; return [p / g, q / g]; };
  const mas = (a, b) => red([a[0] * b[1] + b[0] * a[1], a[1] * b[1]]);
  const num = x => String(x).replace(/\B(?=(\d{3})+$)/g, x >= 10000 ? ' ' : '');
  const fr = ([p, q]) => (q === 1 ? num(p) : `${num(p)}/${num(q)}`);
  const subi = k => String(k).replace(/\d/g, c => '₀₁₂₃₄₅₆₇₈₉'[c]);
  const tono = (k, n) => (k === n ? 2 : k % 2);
  const G = 0.95;                                              // un cubito de lado 1 se dibuja de 0,95: la ranura deja contarlos

  // ---------- 1³ + 2³ + … + n³ ----------
  // El cubo k está en la diagonal del piso, sobre la franja que va de T(k − 1) a T(k). Su losa de abajo no se mueve; las
  // demás se deslizan a los dos brazos de la franja y bajan. Si k es par, la losa de arriba se parte en dos mitades.
  function cubos(n, s) {
    const out = [], rot = [], T = k => { let t = 0; for (let i = 1; i <= k; i++) t += i; return t; };
    const L = T(n), h = suave(s / 0.65), b = suave((s - 0.6) / 0.4), tot = [];
    for (let k = 1; k <= n; k++) {
      const a = T(k - 1), cen = a + k / 2; let cuenta = 0;
      const losa = (alto, lx, lz, de, hasta, giro) => {        // de y hasta: centros [X, Z] en el piso
        const cx = de[0] + (hasta[0] - de[0]) * h, cz = de[1] + (hasta[1] - de[1]) * h, ry = giro * Math.PI / 2 * h;
        for (let i = 0; i < lx; i++) for (let j = 0; j < lz; j++) {
          const u = i + 0.5 - lx / 2, v = j + 0.5 - lz / 2;
          out.push({ p: [cx + u * Math.cos(ry) + v * Math.sin(ry) - L / 2, alto * (1 - b) + 0.5, L / 2 - (cz - u * Math.sin(ry) + v * Math.cos(ry))], l: [G, G, G], ry: -ry, tono: tono(k, n) });
          cuenta++;
        }
      };
      losa(0, k, k, [cen, cen], [cen, cen], 0);
      const enteras = k % 2 ? k - 1 : k - 2;
      for (let j = 1; j <= enteras; j++) {
        const m = Math.ceil(j / 2) - 1, q = a - (m + 0.5) * k;
        losa(j, k, k, [cen, cen], j % 2 ? [cen, q] : [q, cen], 0);
      }
      if (k % 2 === 0) {
        losa(k - 1, k, k / 2, [cen, a + k / 4], [cen, k / 4], 0);
        losa(k - 1, k, k / 2, [cen, a + 3 * k / 4], [k / 4, cen], 1);
      }
      tot.push([cuenta, 1]);
      rot.push({ en: [cen - L / 2, 1 + (k - 1) * (1 - b) + 0.05 * L, L / 2 - cen], texto: num(cuenta), color: 'c-o' });
    }
    const g = 0.012 * L, m = L / 2 + g, borde = [[0, m, L + 4 * g, 2 * g], [0, -m, L + 4 * g, 2 * g], [m, 0, 2 * g, L], [-m, 0, 2 * g, L]];
    rot.push({ en: [0, 0.06 * L, L / 2 + 0.09 * L], texto: `lado ${L}`, color: 'c-d' }, { en: n === 2 ? [L / 2 + 0.09 * L, 0.06 * L, L / 4] : [-L / 2 - 0.09 * L, 0.06 * L, 0], texto: `lado ${L}`, color: 'c-d' });   // con n = 2, a la derecha: a la izquierda cae sobre el cubito
    return { terminos: tot, resto: null, lado: L, cubos: out, rotulos: rot, escala: 3.45 / L, centro: [0, 0.1 * L, 0], vista: { giro: -28, inclinacion: 38 },
      marcos: [], cuerpos: [{ tipo: 'caja', en: [0, -0.055 * L, 0], tam: [1.5 * L, 0.07 * L, 1.42 * L], mat: 'patio' }, { tipo: 'caja', en: [0, -0.01 * L, 0], tam: [L * 1.03, 0.022 * L, L * 1.03], mat: 'loseta' },
        ...borde.map(([x, z, lx, lz]) => ({ tipo: 'caja', en: [x, 0.012 * L, z], tam: [lx, 0.024 * L, lz], color: 'c-d' })),
        ...[[-0.66, -0.62], [0.66, -0.62]].flatMap(([x, z]) => [{ tipo: 'cil', en: [x * L, 0.05 * L, z * L], tam: [0.11 * L, 0.14 * L, 0.11 * L], mat: 'maceta' }, { tipo: 'cil', en: [x * L, 0.17 * L, z * L], tam: [0.15 * L, 0.12 * L, 0.15 * L], mat: 'hoja' }])],
      alt: `${n === 1 ? 'Un cubo' : `Cubos macizos de lado 1 a ${n}`}, con ${tot.map(t => t[0]).join(', ')} cubitos, ${s > 0.95 ? `extendidos en un piso cuadrado de lado ${L}` : 'sobre la diagonal de un patio cuadrado'}.` };
  }

  // ---------- Capas de un cubo ----------
  // La esquina de partida queda adelante, arriba y a la derecha; la capa k son los cubitos cuya mayor distancia a ella es k.
  function capas(n, s) {
    const out = [], rot = [], cuenta = Array(n + 1).fill(0), paso = 1.15 * suave(s), H = n / 2, aire = k => (n - k) * paso;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let m = 0; m < n; m++) {
      const k = Math.max(i, j, m) + 1, d = aire(k); cuenta[k]++;
      out.push({ p: [H - i - 0.5 + d, n - j - 0.5 + d, H - m - 0.5 + d], l: [G, G, G], ry: 0, tono: tono(k, n) });
    }
    for (let k = 1; k <= n; k++) { const d = aire(k); rot.push({ en: [H - k + 0.5 + d, n + d + 0.35, H - 0.5 + d], texto: num(cuenta[k]), color: 'c-o', oculto: k < n && s < 0.3 }); }
    const tam = n + (n - 1) * 1.15, c = (n - 1) * 1.15 / 2;
    rot.push({ en: [0, 0.06 * tam, H + 0.1 * tam], texto: `lado ${n}`, color: 'c-d' });
    return { terminos: cuenta.slice(1).map(x => [x, 1]), resto: null, lado: n, cubos: out, rotulos: rot, escala: 3.3 / Math.max(2.4, tam), centro: [c * 0.8, Math.max(2.4, tam) * 0.38, c * 0.8], vista: { giro: -22, inclinacion: 20 }, marcos: [],
      cuerpos: mesa(Math.max(2.4, tam) * 1.25, Math.max(2.4, tam) * 1.05, c * 0.6, c * 0.6),
      alt: `Un cubo de lado ${n} hecho de cubitos, ${s < 0.05 ? 'armado' : 'abierto en capas'}: ${cuenta.slice(1).join(', ')} cubitos por capa.` };
  }
  // Tablero de madera con dos listones; su cara de arriba está en y = 0.
  function mesa(a, f, x, z) {
    const e = a * 0.035;
    return [{ tipo: 'caja', en: [x, -e / 2, z], tam: [a, e, f], mat: 'madera' }, { tipo: 'caja', en: [x - a * 0.38, -e * 1.5, z], tam: [a * 0.06, e, f * 0.96], mat: 'maderaOsc' }, { tipo: 'caja', en: [x + a * 0.38, -e * 1.5, z], tam: [a * 0.06, e, f * 0.96], mat: 'maderaOsc' }];
  }

  // ---------- 1/2 + 1/4 + 1/8 + … ----------
  function mitades(n, s) {
    const DIM = [4, 2, 4], EJE = [0, 2, 1], total = 32, sep = 1.1 * suave(s);
    const lo = [0, 0, 0], hi = DIM.slice(), corre = [0, 0, 0], out = [], ter = [], rot = [];
    const aEsc = p => [p[0] - 2 + corre[0], p[1] + corre[1], p[2] - 2 + corre[2]];
    for (let k = 1; k <= n; k++) {
      const e = EJE[(k - 1) % 3], medio = (lo[e] + hi[e]) / 2, fin = hi.slice(); fin[e] = medio;
      const vol = [0, 1, 2].reduce((v, i) => v * (fin[i] - lo[i]), 1);
      for (let x = lo[0]; x < fin[0]; x++) for (let y = lo[1]; y < fin[1]; y++) for (let z = lo[2]; z < fin[2]; z++) out.push({ p: aEsc([x + 0.5, y + 0.5, z + 0.5]), l: [G, G, G], ry: 0, tono: tono(k, n) });
      ter.push(red([vol, total]));
      const c = aEsc([(lo[0] + fin[0]) / 2, fin[1], (lo[2] + fin[2]) / 2]); rot.push({ en: [c[0], c[1] + 0.3, c[2]], texto: fr(red([vol, total])), color: 'c-o', oculto: k < n && s < 0.3 });
      lo[e] = medio; corre[e] += sep * (k > 3 ? 0.6 : 1);
    }
    const vol = [0, 1, 2].reduce((v, i) => v * (hi[i] - lo[i]), 1), resto = red([vol, total]), c = aEsc([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]);
    rot.push({ en: [c[0] + 0.2, c[1] + (hi[1] - lo[1]) / 2 + 0.75, c[2]], texto: `falta ${fr(resto)}`, color: 'c-h' });
    return { terminos: ter, resto, lado: null, cubos: out, rotulos: rot, escala: 0.66, centro: [0.7, 1.05, 0.4], vista: { giro: -30, inclinacion: 32 },
      marcos: [{ en: c, tam: [0, 1, 2].map(i => hi[i] - lo[i]), color: 'c-h' }], cuerpos: mesa(8, 7, 0.7, 0.6),
      alt: `Un bloque de 32 cubitos lleno por mitades: los trozos son ${ter.map(fr).join(', ')} del bloque y falta ${fr(resto)}.` };
  }

  // ---------- 1/8 + 1/64 + 1/512 + … ----------
  // Ocho partes por etapa: la de adelante, arriba y a la derecha se vuelve a partir; cada una de las otras va a un plato.
  const OCT = [[1, -1, 1], [-1, 1, 1], [-1, -1, 1], [-1, 1, -1], [-1, -1, -1], [1, 1, -1], [1, -1, -1]], R = 2.95;
  const PLATO = OCT.map((o, i) => { const a = (45 + i * 360 / 7) * Math.PI / 180; return [R * Math.cos(a), R * Math.sin(a)]; });
  function reparto(n, s) {
    const Q = 2, BASE = 0.12, out = [], ter = [], rot = [], u = suave(s), arco = Math.sin(Math.PI * u) * 1.1;
    let lado = Q, esq = [Q / 2, BASE + Q, Q / 2], alto = 0;    // esq: la esquina que queda; alto: lo ya apilado en cada plato
    for (let k = 1; k <= n; k++) {
      const l = lado / 2, c = esq.map(v => v - l);
      OCT.forEach((o, i) => {
        const p = o.map((v, j) => c[j] + v * l / 2), q = [PLATO[i][0], 0.1 + alto + l / 2, PLATO[i][1]];
        const v = p.map((x, j) => x + (q[j] - x) * u + (j === 1 ? arco : 0));
        out.push({ p: v, l: [l, l, l].map(x => x * 0.985), ry: 0, tono: i === 1 ? 2 : 3, plato: i });
        if (i === 1) rot.push({ en: [v[0] - 0.2 - l, v[1], v[2]], texto: fr(red([l * l * l * 1e9, Q * Q * Q * 1e9])), color: 'c-o', oculto: k < n && (k > 3 || s < 0.3) });
      });
      ter.push(red([1, Math.round((Q / l) ** 3)]));
      alto += l; lado = l;
    }
    const m = esq.map(v => v - lado / 2), v = [m[0] * (1 - u), m[1] + (BASE + lado / 2 - m[1]) * u, m[2] * (1 - u)], resto = [1, Math.round((Q / lado) ** 3)];
    out.push({ p: v, l: [lado, lado, lado].map(x => x * 0.985), ry: 0, tono: 3, plato: null });
    rot.push({ en: [v[0] + 0.3 + 0.8 * u, v[1] + lado / 2 + 0.55, v[2]], texto: `queda ${fr(resto)}` });
    rot.push({ en: [PLATO[1][0], 0.2, PLATO[1][1] + 1.05], texto: 'un plato', color: 'c-o' });   // el plato que se cuenta
    const platos = PLATO.flatMap(([x, z], i) => [{ tipo: 'cil', en: [x, 0.05, z], tam: [1.75, 0.08, 1.75], mat: i === 1 ? 'platoTuyo' : 'plato' }]);
    return { terminos: ter, resto, lado: null, cubos: out, rotulos: rot, escala: 0.6, centro: [0, 0.55, 0], vista: { giro: -14, inclinacion: 34 }, marcos: [],
      cuerpos: [{ tipo: 'cil', en: [0, -0.1, 0], tam: [8.3, 0.2, 8.3], mat: 'madera' }, { tipo: 'cil', en: [0, -0.45, 0], tam: [1.6, 0.5, 1.6], mat: 'maderaOsc' }, { tipo: 'caja', en: [0, 0.06, 0], tam: [2.7, 0.12, 2.7], mat: 'tabla' }, ...platos],
      alt: `Un queso cúbico repartido en siete platos en ${n} ${n === 1 ? 'etapa' : 'etapas'}: cada plato recibe ${ter.map(fr).join(', ')} del queso y queda ${fr(resto)}.` };
  }

  // ---------- 1 + 6 + 6 · 5 + … ----------
  // Cada cubo nuevo mide 0,42 del lado del anterior. Con la mitad no cabe: en la etapa 5, 24 cubos caían dentro del cubo
  // central (un cubo de la etapa 4 ya lo tocaba). Hasta 0,44 cada cubo toca solo al cubo del que sale y le quedan 5 caras
  // libres; 0,42 deja además un hueco visible entre vecinos.
  const RAZON = 0.42;
  const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const MARCA = [null, [1], [2, 0], [0, 4, 2], [3, 0, 4, 3]];  // el cubo de cada etapa que lleva el rótulo: camino de caras
  function adorno(n, s) {
    const hueco = 0.3 * suave(s), out = [], cuenta = [], rot = []; let gen = [{ p: [0, 0, 0], de: -1, camino: '' }], l = 1, tope = 0.5;
    for (let k = 1; k <= n; k++) {
      gen.forEach(c => { out.push({ p: c.p, l: [l * 0.985, l * 0.985, l * 0.985], ry: 0, tono: tono(k, n) }); tope = Math.max(tope, c.p[1] + l / 2); });
      cuenta.push(gen.length);
      const m = MARCA[k - 1], c = gen.find(x => x.camino === (m || []).join('')), e = l / 2 + 0.06, lado = m && DIR[m[m.length - 1]][0] > 0 ? 1 : -1;
      rot.push({ en: [c.p[0] + lado * e, c.p[1] + e, c.p[2] + e], texto: num(gen.length), color: 'c-o' });   // en una esquina: ahí no se pega ningún cubo
      const h = l * RAZON;
      gen = gen.flatMap(q => DIR.map((e, i) => (i === (q.de < 0 ? -1 : q.de ^ 1) ? null : { p: q.p.map((v, j) => v + e[j] * (l / 2 + h / 2 + hueco * h)), de: i, camino: q.camino + i }))).filter(Boolean);
      l = h;
    }
    const Y = 1.5, B = -1.5, X = -1.5;   // desarmado del todo, el adorno llega a 1,41 del centro: no toca el soporte
    return { terminos: cuenta.map(x => [x, 1]), resto: null, lado: null, cubos: out, rotulos: rot, escala: 1.55, centro: [-0.11, 0.08, 0], vista: { giro: -28, inclinacion: 18 }, marcos: [],
      cuerpos: [{ tipo: 'cil', en: [X + 0.68, B - 0.06, 0], tam: [1.93, 0.11, 1.48], mat: 'madera' }, { tipo: 'cil', en: [X, (Y + B) / 2, 0], tam: [0.09, Y - B + 0.09, 0.09], mat: 'maderaOsc' }, { tipo: 'caja', en: [X / 2 + 0.035, Y, 0], tam: [-X + 0.17, 0.09, 0.09], mat: 'maderaOsc' },
        { tipo: 'cil', en: [0, (Y + tope) / 2, 0], tam: [0.02, Y - tope, 0.02], mat: 'hilo' }],
      alt: `Un adorno colgado de un soporte: un cubo con cubos más pequeños en cada cara libre, en ${n} ${n === 1 ? 'etapa' : 'etapas'} de ${cuenta.map(num).join(', ')} cubos.` };
  }

  const ARMAR = { cubos, capas, mitades, reparto, adorno };
  function escena(v) {
    const caso = CASOS.includes(v && v.caso) ? v.caso : CASOS[0], n = Math.max(1, Math.min(NMAX, Math.round((v && v.n) || 1))), s = Math.max(0, Math.min(1, +(v && v.s) || 0));
    const e = ARMAR[caso](n, s), suma = e.terminos.reduce(mas, [0, 1]);
    return { caso, n, s, terminos: e.terminos, suma, resto: e.resto, lado: e.lado,
      datos: { caso, n, cubos: e.cubos, cuerpos: e.cuerpos, marcos: e.marcos, rotulos: e.rotulos, escala: e.escala, centro: e.centro, vista: e.vista, alt: `${e.alt} La suma es ${fr(suma)}.` } };
  }
  // «1 + 8 + 27» o, con cuatro fracciones o más, «1/8 + … + 1/4096».
  function sumandos(e) {
    const t = e.terminos.map(fr), frac = e.terminos.some(x => x[1] > 1);
    return frac && t.length > 3 ? `${t[0]} + … + ${t[t.length - 1]}` : t.join(' + ');
  }
  return { CASOS, NMAX, escena, sumandos, fr, subi };
});
