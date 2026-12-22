/*
 * Maquetas 3D del aire y del agua (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «Cinco maquetas
 * del ambiente» (quimica.ambiente-y-quimica-aplicada) en lo que dibuja la pieza «quim-ambiente-3d» y en lo que miden su
 * lectura y sus retos. Son maquetas que se cuentan, no un modelo del clima: las cantidades son las del dibujo (rayos,
 * moléculas, gotas, granos) y cada caso sigue una regla de la teoría de la unidad. Sin DOM: window.Cielo3D o require.
 *
 *   escena({ caso, n, t }) → { datos, total, cuenta, … }      n = 0…8 (cantidad), t = 0…6 s (tiempo del dibujo)
 *     'invernadero'  3n CO₂ sobre un valle; 15 rayos infrarrojos suben del suelo. Un rayo que pasa a menos de ALCANCE
 *                    del centro de un CO₂ se absorbe ahí (geometría); el CO₂ lo vuelve a emitir, la mitad de las veces
 *                    hacia el suelo. { total, cuenta: absorbidos, vuelven }
 *     'ozono'        n Cl en una capa de 36 O₃: cada Cl rompe uno por segundo y sigue (Cl + O₃ → ClO + O₂; ClO + O →
 *                    Cl + O₂). Un rayo UV por O₃: si falta su O₃, llega al suelo. No se dibuja el ozono que se vuelve a
 *                    formar. { total, cuenta: rotos }
 *     'lluvia'       3n SO₂ salen de una fundición, cruzan el cerro y llegan a la nube; cada uno da un H₂SO₄ (se
 *                    conserva el azufre), en una gota de las 24. { total: 24, cuenta: gotas con ácido }
 *     'smog'         3n NOₓ sobre una ciudad entre cerros; el sol sube y cada NOₓ que recibe su luz (sin un cerro en
 *                    medio: geometría) forma un O₃. { total: 3n, cuenta: O₃ formados }
 *     'agua'         4n granos de arcilla: de cada cuatro, tres se juntan en un flóculo que se asienta y uno sigue hasta
 *                    el filtro de arena. { total: 4n, asentados, filtrados }
 * Escena: x a la derecha, y hacia arriba, z hacia el que mira. Nada está a escala (la consigna lo dice).
 *
 * datos = { caso, n, vista, distancia, centro, terreno: { nx, nz, ancho, fondo, y: [...] }, cosas: [{ f, en, tam, mat, giro }],
 *           bolas: [{ id, color, r, en: [[x,y,z] | null] }], rayos: [{ id, color, r, lista: [[a, b] | null] }],
 *           rotulos: [{ texto, color, en }], alt }      null = no se ve en este instante (la lista no cambia de largo)
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Cielo3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['invernadero', 'ozono', 'lluvia', 'smog', 'agua'];
  const ANCHO = 4.4, FONDO = 3, NX = 34, NZ = 22, T_MAX = 6;
  const N_RAYOS = 15, ALCANCE = 0.3, N_O3 = 36, N_GOTAS = 24, TECHO = 2.75;
  const lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const suave = x => { const u = lim(x, 0, 1); return u * u * (3 - 2 * u); };
  const mez = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
  // Puntos repartidos sin azar (sucesión de Halton): los primeros k siempre son los mismos, así añadir no mueve lo que ya había.
  function halton(i, b) { let f = 1, r = 0; for (let k = i + 1; k > 0; k = Math.floor(k / b)) { f /= b; r += f * (k % b); } return r; }

  // ---------- Terreno: suma de cerros redondos, que baja a 0 en el borde de la maqueta ----------
  const CERROS = {
    invernadero: [[-1.5, -0.95, 0.75, 0.42], [-0.6, -1.05, 1.05, 0.45], [0.5, -1.1, 0.7, 0.45], [1.6, -0.8, 0.85, 0.42]],
    ozono: [[-1.2, -0.6, 0.35, 0.5], [0.9, -0.8, 0.5, 0.5], [1.5, 0.5, 0.25, 0.4]],
    lluvia: [[-0.1, -0.95, 1.15, 0.4], [0.05, -0.2, 1.35, 0.42], [-0.1, 0.65, 0.95, 0.4]],
    smog: [[1.65, -0.7, 1.05, 0.42], [1.7, 0.2, 1.25, 0.4], [1.55, 0.95, 0.7, 0.35], [-1.65, -0.6, 0.85, 0.42], [-1.7, 0.4, 0.95, 0.42], [0, -1.15, 0.7, 0.45]],
    agua: [[-1.4, -1.05, 0.6, 0.4], [0.2, -1.15, 0.45, 0.4], [1.5, -1.05, 0.5, 0.4]],
  };
  function altura(caso, x, z) {
    const bx = lim((ANCHO / 2 - Math.abs(x)) / 0.35, 0, 1), bz = lim((FONDO / 2 - Math.abs(z)) / 0.3, 0, 1);
    let y = 0;
    for (const [cx, cz, h, s] of CERROS[caso] || []) y += h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));
    return y * suave(bx) * suave(bz);
  }
  const TERRENO = {};
  function terreno(caso) {
    if (!TERRENO[caso]) {
      const y = [];
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) y.push(+altura(caso, -ANCHO / 2 + ANCHO * i / NX, -FONDO / 2 + FONDO * j / NZ).toFixed(3));
      TERRENO[caso] = { nx: NX, nz: NZ, ancho: ANCHO, fondo: FONDO, y };
    }
    return TERRENO[caso];
  }

  // ---------- Escenario ----------
  const caja = (en, tam, mat) => ({ f: 'caja', en, tam, mat }), cil = (en, r, h, mat) => ({ f: 'cil', en, tam: [2 * r, h, 2 * r], mat });
  const casa = (c, x, z, pared) => { const y = altura(c, x, z); return [caja([x, y + 0.09, z], [0.22, 0.2, 0.2], pared || 'pared'), { f: 'techo', en: [x, y + 0.255, z], tam: [0.36, 0.14, 0.34], mat: 'teja' }]; };
  const arbol = (c, x, z) => { const y = altura(c, x, z); return [cil([x, y + 0.05, z], 0.02, 0.12, 'tronco'), { f: 'cono', en: [x, y + 0.24, z], tam: [0.2, 0.3, 0.2], mat: 'hoja' }]; };
  const nube = (x, y, z, s, mat) => [[0, 0, 0, 1], [-0.34, -0.05, 0.06, 0.72], [0.36, -0.04, -0.04, 0.78], [0.08, 0.02, 0.3, 0.7], [-0.05, 0.03, -0.3, 0.68]].map(([a, b, c, r]) => ({ f: 'bola', en: [x + a * s, y + b * s, z + c * s], tam: [0.62 * r * s, 0.4 * r * s, 0.58 * r * s], mat }));
  const fabricaDe = (c, x, z) => [caja([x, 0.16, z], [0.55, 0.34, 0.42], 'ladrillo'), caja([x - 0.02, 0.36, z], [0.6, 0.06, 0.47], 'pizarra'), cil([x + 0.12, 0.5, z - 0.05], 0.06, 0.75, 'chimenea'), cil([x + 0.12, 0.83, z - 0.05], 0.064, 0.07, 'teja')];
  const FIJAS = {
    invernadero: () => [].concat(casa('invernadero', -0.9, 0.55), casa('invernadero', -0.45, 0.85), casa('invernadero', -0.35, 0.3), casa('invernadero', 0.1, 0.65), fabricaDe('invernadero', 1.25, 0.55),
      ...[[-1.6, 0.9], [-1.45, 0.5], [-1.75, 0.2], [0.6, 1.05], [0.55, 0.05], [-1.0, -0.1], [1.8, 1.1]].map(p => arbol('invernadero', ...p))),
    ozono: () => [].concat(casa('ozono', -0.3, 0.5), casa('ozono', 0.15, 0.75), casa('ozono', 0.35, 0.2), ...[[-1.5, 0.7], [-1.1, 0.4], [0.9, 0.9], [1.3, 0], [-0.6, -0.3]].map(p => arbol('ozono', ...p)),
      nube(-1.1, 0.95, 0.5, 0.6, 'nube'), nube(1.0, 1.0, -0.1, 0.55, 'nube')),
    lluvia: () => [].concat(fabricaDe('lluvia', -1.5, 0.35), casa('lluvia', -1.6, 1.0), casa('lluvia', -1.1, 1.05),
      [cil([1.35, 0.012, 0.25], 0.55, 0.03, 'lago')], ...[[0.95, -0.7], [1.3, -0.75], [1.75, -0.55], [1.0, 1.05], [1.6, 1.1]].map(p => arbol('lluvia', ...p)), casa('lluvia', 1.95, 0.9), nube(1.3, 2.3, 0.2, 1.25, 'nubeGris')),
    smog: () => [].concat(...[[-0.6, -0.3, 0.6], [-0.15, -0.35, 0.95], [0.3, -0.3, 0.7], [-0.65, 0.25, 0.4], [-0.2, 0.2, 0.55], [0.35, 0.2, 0.45], [0.75, -0.15, 0.4], [-0.6, 1.05, 0.3], [-0.1, 1.1, 0.35], [0.4, 1.05, 0.28]]
      .map(([x, z, h], i) => { const y = altura('smog', x, z); return [caja([x, y + h / 2 - 0.02, z], [0.26, h + 0.04, 0.26], i % 3 === 1 ? 'vidriera' : i % 3 ? 'pared' : 'edificio'), caja([x, y + h + 0.01, z], [0.29, 0.03, 0.29], 'pizarra')]; }),
    [caja([0, 0.012, 0.68], [2.5, 0.025, 0.28], 'pista')], ...[[-0.85, 0.62, 'autoA'], [-0.25, 0.74, 'autoB'], [0.3, 0.62, 'autoA'], [0.85, 0.74, 'autoB']].map(([x, z, m]) => [caja([x, 0.07, z], [0.2, 0.07, 0.1], m), caja([x - 0.01, 0.125, z], [0.1, 0.05, 0.09], 'vidriera')])),
    agua: () => {
      const L = [caja([0.05, 0.03, 0.2], [4, 0.06, 1.35], 'losa')];
      for (const [x, w] of TANQUES) L.push(caja([x, 0.09, 0.2], [w, 0.06, 0.95], 'cemento'), caja([x - w / 2, 0.42, 0.2], [0.05, 0.72, 0.95], 'cemento'), caja([x + w / 2, 0.42, 0.2], [0.05, 0.72, 0.95], 'cemento'), caja([x, 0.42, -0.275], [w, 0.72, 0.05], 'cemento'));
      L.push(caja([X_FIL, 0.19, 0.2], [0.8, 0.14, 0.9], 'grava'), caja([X_FIL, 0.33, 0.2], [0.8, 0.14, 0.9], 'arena'));
      L.push(cil([X_MEZ, 0.62, 0.2], 0.02, 0.8, 'pizarra'), caja([X_MEZ, 0.3, 0.2], [0.5, 0.06, 0.03], 'pizarra'));
      return L.concat(casa('agua', 1.9, 1.2), ...[[-1.9, 1.2], [-1.5, 1.25], [1.4, 1.25]].map(p => arbol('agua', ...p)));
    },
  };
  // La planta: mezclador, sedimentador y filtro; [centro x, ancho].
  const X_MEZ = -1.45, X_SED = -0.1, X_FIL = 1.4, TANQUES = [[X_MEZ, 0.9], [X_SED, 1.5], [X_FIL, 0.85]], Y_ARENA = 0.42;
  const FIJA = {};
  const fijas = c => FIJA[c] || (FIJA[c] = FIJAS[c]());

  // ---------- Los cinco casos ----------
  const largo = (k, n, f) => Array.from({ length: k }, (_, i) => (i < n ? f(i) : null));
  const co2 = i => [-1.7 + 3.4 * halton(i, 2), 1.45 + 0.85 * halton(i, 5), -1.05 + 2.1 * halton(i, 3)];
  const rayoIR = i => { const x = -1.8 + 3.6 * halton(i, 3), z = -1.05 + 2.2 * halton(i, 2); return { de: [x, altura('invernadero', x, z), z], u: [0.1 * (halton(i, 5) - 0.5), 1, 0] }; };
  // El primer CO₂ que el rayo encuentra: distancia del centro al rayo menor que ALCANCE.
  function choque(r, n) {
    let y = Infinity, cual = -1;
    const L = Math.hypot(...r.u), u = r.u.map(c => c / L);
    for (let i = 0; i < 3 * n; i++) {
      const w = co2(i).map((c, k) => c - r.de[k]), s = w[0] * u[0] + w[1] * u[1] + w[2] * u[2];
      if (s > 0 && s < y && Math.hypot(...w.map((c, k) => c - s * u[k])) < ALCANCE) { y = s; cual = i; }
    }
    return cual;
  }
  function invernadero(n, t) {
    let k = 0, vuelven = 0; const sube = [], sale = [];
    for (let i = 0; i < N_RAYOS; i++) {
      const r = rayoIR(i), c = choque(r, n), s = (TECHO - r.de[1]) / r.u[1], fin = c < 0 ? r.de.map((v, j) => v + r.u[j] * s) : co2(c), f = lim(t / 2.5, 0, 1);
      sube.push(f > 0 ? [r.de, mez(r.de, fin, f)] : null);
      if (c < 0) { sale.push(null); continue; }
      const abajo = k % 2 === 0; k++; if (abajo) vuelven++;
      const x = lim(fin[0] + (i % 3 - 1) * 0.4, -2, 2), z = lim(fin[2] + 0.35, -1.3, 1.3), g = lim((t - 2.5) / 2, 0, 1);
      sale.push(g > 0 ? [fin, mez(fin, abajo ? [x, altura('invernadero', x, z), z] : [x, TECHO, fin[2]], g)] : null);
    }
    return { total: N_RAYOS, cuenta: k, vuelven, bolas: [{ id: 'co2', forma: 'co2', r: 0.062, en: largo(24, 3 * n, co2) }],
      rayos: [{ id: 'sube', color: 'c-o', r: 0.014, lista: sube }, { id: 'sale', color: 'c-o', r: 0.022, lista: sale }],
      rotulos: [{ texto: 'infrarrojo', color: 'c-o', en: [-1.9, 1.05, 1] }].concat(n ? [{ texto: 'CO₂', en: [1.2, 2.5, 0.6] }] : []) };
  }
  // Capa de ozono: 36 lugares en espiral (de adentro hacia afuera), así el agujero crece desde el centro.
  const o3 = i => { const r = 1.32 * Math.sqrt((i + 0.5) / N_O3), a = i * 2.399963; return [1.4 * r * Math.cos(a), 1.95 + 0.09 * Math.sin(i * 1.7), r * Math.sin(a)]; };
  function ozono(n, t) {
    const pasos = Math.floor(t + 1e-9), rotos = Math.min(N_O3, n * pasos);
    const cl = largo(8, n, j => {
      const meta = p => (p < 0 ? [-1.2 + 0.35 * j, 1.45, 0.2] : j + n * p < N_O3 ? o3(j + n * p) : [o3(j)[0], 1.75, o3(j)[2]]);
      const q = mez(meta(pasos - 1), meta(pasos), suave(t - pasos)); return [q[0], q[1] - 0.12, q[2]];
    });
    const uv = Array.from({ length: N_O3 }, (_, i) => { const p = o3(i), x = p[0], z = p[2]; return [[x, TECHO, z], [x, i < rotos ? altura('ozono', x, z) : p[1] + 0.06, z]]; });
    return { total: N_O3, cuenta: rotos,
      bolas: [{ id: 'o3', forma: 'o3', color: 'c-i', r: 0.062, en: Array.from({ length: N_O3 }, (_, i) => (i < rotos ? null : o3(i))) }, { id: 'o2', forma: 'o2', mat: 'o2', r: 0.045, en: Array.from({ length: N_O3 }, (_, i) => (i < rotos ? o3(i) : null)) },
        { id: 'cl', mat: 'cloro', r: 0.1, en: cl }],
      rayos: [{ id: 'uv', color: 'c-f', r: 0.011, lista: uv }],
      rotulos: [{ texto: 'ultravioleta', color: 'c-f', en: [-1.2, 2.75, 0.3] }, { texto: 'O₃', color: 'c-i', en: [2.0, 1.95, 0.3] }].concat(n ? [{ texto: 'Cl', en: cl[0], sigue: true }] : []) };
  }
  const BOCA = [-1.38, 0.9, 0.3], NUBE = [1.3, 2.25, 0.2];
  function lluvia(n, t) {
    const so2 = largo(24, 3 * n, i => {
      const u = (t - 0.055 * i) / 1.7; if (u < 0 || u >= 1) return null;
      const s = suave(u), a = 0.22 * Math.sin(Math.PI * u); return [BOCA[0] + (NUBE[0] - BOCA[0]) * s, BOCA[1] + (NUBE[1] - 0.1 - BOCA[1]) * suave(1.5 * u) + a * (halton(i, 2) - 0.5), BOCA[2] + 1.6 * a * (halton(i, 3) - 0.5)];
    });
    // Las gotas caen en vueltas de 1,5 s; las que llevan H₂SO₄ se reparten entre las 24 (cada 5.ª, módulo 24).
    const acida = i => (i * 5) % N_GOTAS < 3 * n, gota = i => {
      const v = (t - 3 - halton(i, 5) * 1.5) / 1.5; if (v < 0) return null;
      const x = NUBE[0] - 0.5 + halton(i, 2), z = NUBE[2] - 0.45 + 0.9 * halton(i, 3), y = altura('lluvia', x, z) + 0.04; return [x, 2.1 + (y - 2.1) * (v % 1), z];
    };
    const g = cual => Array.from({ length: N_GOTAS }, (_, i) => (acida(i) === cual ? gota(i) : null));
    return { total: N_GOTAS, cuenta: Math.min(N_GOTAS, 3 * n), llueve: t >= 3,
      bolas: [{ id: 'so2', forma: 'so2', color: 'c-h', r: 0.055, en: so2 }, { id: 'acidas', forma: 'gota', color: 'c-h', r: 0.05, en: g(true) }, { id: 'gotas', forma: 'gota', mat: 'agua', r: 0.05, en: g(false) }], rayos: [],
      rotulos: n ? [{ texto: 'SO₂', color: 'c-h', en: [-1.38, 1.25, 0.3] }, { texto: 'H₂SO₄', color: 'c-h', en: [1.95, 1.3, 0.5] }] : [{ texto: 'lluvia', en: [1.95, 1.3, 0.5] }] };
  }
  const nox = i => [-0.95 + 1.9 * halton(i, 2), 0.42 + 0.75 * halton(i, 5), -0.55 + 1.6 * halton(i, 3)];
  const angSol = t => 75 * t / T_MAX;
  // Ángulo (grados) desde el que el sol, que sale por la derecha (+x), ya no queda tapado por un cerro para el punto p.
  function umbral(p) { let m = 0; for (let x = p[0] + 0.05; x < ANCHO / 2; x += 0.05) m = Math.max(m, Math.atan2(altura('smog', x, p[2]) - p[1], x - p[0]) * 180 / Math.PI); return m; }
  const conSol = (p, t) => t > 0 && angSol(t) > umbral(p);
  function smog(n, t) {
    const N = 3 * n, a = angSol(t) * Math.PI / 180, sol = [2.35 * Math.cos(a), 0.2 + 2.35 * Math.sin(a), 0]; let k = 0;
    for (let i = 0; i < N; i++) if (conSol(nox(i), t)) k++;
    return { total: N, cuenta: k,
      bolas: [{ id: 'nox', forma: 'o2', color: 'c-d', r: 0.062, en: largo(24, N, i => (conSol(nox(i), t) ? null : nox(i))) }, { id: 'o3', forma: 'o3', color: 'c-i', r: 0.062, en: largo(24, N, i => (conSol(nox(i), t) ? nox(i) : null)) }, { id: 'sol', mat: 'sol', r: 0.2, en: [sol] }], rayos: [],
      rotulos: [{ texto: 'sol', en: sol, sigue: true }].concat(n ? [{ texto: 'NOₓ', color: 'c-d', en: [-1.25, 1.35, 0.6], oculto: k === N }, { texto: 'O₃', color: 'c-i', en: [0.75, 1.45, 0.6], oculto: k === 0 }] : []) };
  }
  function agua(n, t) {
    const N = 4 * n, g = i => {
      const q = Math.floor(i / 4), j = i % 4, suelto = [X_MEZ - 0.36 + 0.72 * halton(i, 2), 0.2 + 0.5 * halton(i, 3), -0.15 + 0.75 * halton(i, 5)];
      const c = [X_MEZ - 0.3 + 0.6 * halton(q, 2), 0.35 + 0.3 * halton(q, 3), -0.1 + 0.6 * halton(q, 5)], d = [[-0.045, 0, 0], [0.045, 0, 0.02], [0, 0.07, 0]][j] || [0, 0, 0];
      const pega = p => p.map((v, k) => v + d[k]), u = suave(t / 1.5);
      if (j === 3) {     // el grano suelto pasa por encima de los tabiques y se queda en la arena
        const s = [X_SED - 0.5 + halton(q, 2), 0.6, suelto[2]], fA = [X_FIL - 0.32 + 0.64 * halton(q, 3), 0.7, suelto[2]];
        if (t <= 1.5) return suelto; if (t <= 2.5) return salto(suelto, s, suave(t - 1.5)); if (t <= 3.5) return s; if (t <= 4.5) return salto(s, fA, suave(t - 3.5));
        return mez(fA, [fA[0], Y_ARENA, fA[2]], suave((t - 4.5) / 0.8));
      }
      const s = [X_SED - 0.6 + 1.2 * halton(q, 3), 0.62, -0.1 + 0.62 * halton(q, 2)];
      if (t <= 1.5) return mez(suelto, pega(c), u); if (t <= 2.5) return salto(pega(c), pega(s), suave(t - 1.5));
      return mez(pega(s), pega([s[0], 0.16, s[2]]), suave((t - 2.5) / 1.5));
    };
    const as = t >= 4 ? 3 * n : 0, fi = t >= 5.3 ? n : 0;
    return { total: N, asentados: as, filtrados: fi, cuenta: as + fi, bolas: [{ id: 'granos', mat: 'arcilla', r: 0.05, en: largo(32, N, g) }], rayos: [],
      aguas: TANQUES.map(([x, w], i) => ({ en: [x, i === 2 ? 0.55 : 0.42, 0.2], tam: [w - 0.06, i === 2 ? 0.28 : 0.58, 0.9] })),
      rotulos: [{ texto: '1 mezclar', en: [X_MEZ, 1.15, 0.2] }, { texto: '2 asentar', en: [X_SED, 1.0, 0.2] }, { texto: '3 filtrar', en: [X_FIL, 1.0, 0.2] }] };
  }
  const salto = (a, b, u) => { const p = mez(a, b, u); p[1] += 0.45 * Math.sin(Math.PI * u); return p; };

  const HACE = { invernadero, ozono, lluvia, smog, agua };
  const VISTA = { invernadero: [-22, 14], ozono: [-20, 27], lluvia: [-24, 20], smog: [-20, 22], agua: [-22, 32] };
  const ALT = {
    invernadero: r => `Maqueta de un valle con ${r.moleculas} moléculas de CO₂ encima: atrapan ${r.cuenta} de ${r.total} rayos infrarrojos del suelo y ${r.vuelven} regresan a él.`,
    ozono: (r, n) => `Maqueta de la capa de ozono: ${n} átomos de cloro ya rompieron ${r.cuenta} de ${r.total} moléculas de O₃; por cada una pasa un rayo ultravioleta. No se dibuja el ozono que se vuelve a formar.`,
    lluvia: r => `Maqueta de una fundición y un lago separados por un cerro: ${r.cuenta} de ${r.total} gotas de lluvia llevan ácido.`,
    smog: r => `Maqueta de una ciudad entre cerros: la luz del sol ya alcanzó ${r.cuenta} de ${r.total} NOₓ y formó ${r.cuenta} O₃ junto al suelo.`,
    agua: r => `Maqueta de una planta de agua: de ${r.total} granos de arcilla, ${r.asentados} se asentaron y ${r.filtrados} quedaron en el filtro de arena.`,
  };
  function escena(val) {
    const caso = HACE[val.caso] ? val.caso : 'invernadero', n = lim(Math.round(val.n), 0, 8), t = lim(val.t === undefined ? T_MAX : val.t, 0, T_MAX);
    const r = HACE[caso](n, t); r.caso = caso; r.n = n; r.moleculas = 3 * n;
    r.datos = { caso, n, vista: { giro: VISTA[caso][0], inclinacion: VISTA[caso][1] }, distancia: 9.2, centro: [0, caso === 'agua' ? 0.4 : 1.15, 0], escala: caso === 'agua' ? 1.1 : 1,
      terreno: terreno(caso), cosas: fijas(caso), bolas: r.bolas, rayos: r.rayos, aguas: r.aguas || [], rotulos: r.rotulos, alt: ALT[caso](r, n) };
    return r;
  }
  return { CASOS, escena, altura, choque, rayoIR, co2, umbral, conSol, nox, angSol, N_RAYOS, N_O3, N_GOTAS, ALCANCE, T_MAX };
});
