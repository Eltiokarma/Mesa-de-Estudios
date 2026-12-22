/*
 * Seis escenas de laboratorio en 3D (Mesa 7, 22 dic 2026; docs/3d.md): convierte la mesa «Separar o transformar» de
 * quimica.materia-y-energia en lo que dibuja la pieza «quim-materia-3d» y en lo que miden su lectura y sus retos. Sin DOM.
 *
 *   escena({ caso, m, t }) → { datos, masas, listo, ... }
 *     caso  'filtrar'   arena y agua en un filtro de papel          (100 g de mezcla, m de arena)
 *           'destilar'  agua con sal en un matraz con mechero       (200 g de mezcla, m de sal)
 *           'iman'      arena con limaduras de hierro               (100 g, m de limaduras)
 *           'decantar'  agua y aceite en un embudo con llave        (100 g, m de aceite)
 *           'yodo'      m gramos de yodo que se vuelven gas en un frasco cerrado (cambio físico)
 *           'papel'     m gramos de papel (celulosa) que arden con el oxígeno justo en un frasco cerrado (cambio químico)
 *     m     10, 20, 30 o 40 g;  t  avance, de 0 a 1
 * Cada partícula de agua o de yodo dibujada vale G_FIG = 2,5 g; cada trozo de celulosa C₆H₁₀O₅, 10 g. Las masas salen de
 * contar las que ya pasaron, así la figura y la lectura dicen lo mismo.
 * Destilar: la mezcla es de 200 g (cada agua dibujada vale 5 g) para que toda la sal empiece disuelta. En 100 g de agua
 * se disuelven unos 36 g de NaCl a 20 °C (35,9 g; sube poco con la temperatura: unos 39 g a 100 °C). Con 100 g de mezcla,
 * 30 o 40 g de sal no cabían en 70 o 60 g de agua (25,2 y 21,6 g). Con 200 g, el caso más cargado es 40 g en 160 g de
 * agua: 25 g por cada 100 g. Mientras el agua se va, la sal que ya no cabe en la que queda se ordena en el fondo:
 * masas.disuelta nunca pasa de SOLUBILIDAD × agua que queda / 100.
 * Papel: C₆H₁₀O₅ + 6 O₂ → 6 CO₂ + 5 H₂O, con C = 12, H = 1, O = 16 (162 + 192 = 264 + 90).
 * Coordenadas: x a la derecha, y hacia arriba (la mesada en 0), z hacia el que mira.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Materia3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['filtrar', 'destilar', 'iman', 'decantar', 'yodo', 'papel'];
  const TOTAL = 100, G_FIG = 2.5, G_UNIDAD = 10, RHO_ACEITE = 0.92;
  const TOTAL_DESTILAR = 200, G_AGUA_DESTILAR = 5, SOLUBILIDAD = 36;   // g de NaCl por cada 100 g de agua, a 20 °C
  const MOLAR = { celulosa: 6 * 12 + 10 + 5 * 16, O2: 32, CO2: 44, H2O: 18 };
  // Medidas de los recipientes, compartidas con la pieza.
  const VASO = { filtrar: { x: 0, r: 0.5, alto: 1 }, destilar: { x: 1.15, r: 0.42, alto: 0.95 }, decantar: { x: 0, r: 0.45, alto: 1 } };
  const EMBUDO = { y0: 1.5, y1: 2.4, r: 0.68 }, MATRAZ = { x: -1, y: 1.2, r: 0.55, cuello: 2.15 };
  const TUBO = [[-1, 2.15, 0], [1.15, 1.3, 0]], COLUMNA = { r: 0.36, y0: 1.5, alto: 1.35 }, FRASCO = { r: 1.05, y0: 0.2, alto: 2.2 };
  const HV = 0.0078;                                      // alto por gramo en los vasos
  const HC = 1.1 / TOTAL;                                 // alto por mL en la columna
  const pinza = x => Math.max(0, Math.min(1, x));
  const suave = x => { x = pinza(x); return x * x * (3 - 2 * x); };
  const azar = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const mezcla = (p, q, x) => p.map((v, i) => v + (q[i] - v) * x);
  const dir = i => { const a = azar(i) * 6.2832, c = 1.6 * azar(i + 0.5) - 0.8, s = Math.sqrt(1 - c * c); return [s * Math.cos(a), c, s * Math.sin(a)]; };
  // Punto parejo dentro de un disco de radio r (espiral de girasol): no se amontonan.
  const disco = (i, n, r) => { const a = i * 2.39996, q = r * Math.sqrt((i + 0.5) / n); return [q * Math.cos(a), q * Math.sin(a)]; };
  const tiembla = (p, i, t, a) => p.map((v, k) => v + a * Math.sin(t * 40 + i * 2.1 + k * 1.7));
  // Camino por varios puntos, a paso parejo entre tramos.
  const camino = (ps, x) => { const s = pinza(x) * (ps.length - 1), i = Math.min(ps.length - 2, Math.floor(s)); return mezcla(ps[i], ps[i + 1], s - i); };
  // Una molécula de agua: el O en p y los dos H a 104,5°.
  function agua(p, i, g, d = 0.1) {
    const u = dir(i), w = Math.abs(u[1]) < 0.9 ? [u[2], 0, -u[0]] : [1, 0, 0], L = Math.hypot(...w), v = w.map(x => x / L), a = 0.912;
    g.O.push(p);
    for (const s of [-1, 1]) g.H.push(p.map((x, k) => x + d * (Math.cos(a) * u[k] + s * Math.sin(a) * v[k])));
  }
  const bolas = (id, el, r, puntos) => ({ id, el, r, puntos });

  const HACE = {
    filtrar(m, t) {
      const nA = (TOTAL - m) / G_FIG, g = { O: [], H: [] }, V = VASO.filtrar, E = EMBUDO; let pasan = 0;
      const enCono = (i, n, y) => { const r = (y - E.y0) / (E.y1 - E.y0) * E.r * 0.8, q = disco(i % 9, 9, r); return [q[0], y, q[1]]; };
      for (let i = 0; i < nA; i++) {
        const x = (t - 0.05 - 0.7 * i / nA) / 0.2, q = disco(i * 7 % nA, nA, V.r - 0.12);
        if (x >= 1) pasan++;
        const p = camino([enCono(i, nA, E.y0 + 0.2 + 0.6 * (i + 0.5) / nA), [0, E.y0 + 0.05, 0], [0, 1.15, 0], [q[0], 0.14 + (TOTAL - m) * HV * (i + 0.3) / nA, q[1]]], x);
        agua(tiembla(p, i, t, 0.015), i, g);
      }
      const nG = m * 1.5, granos = [];
      for (let i = 0; i < nG; i++) {
        const y1 = E.y0 + 0.14 + 0.52 * Math.cbrt((i + 0.5) / 60), a = i * 2.39996, r1 = (y1 - E.y0) / (E.y1 - E.y0) * E.r * 0.86 * Math.sqrt(azar(i + 3));
        const y0 = E.y0 + 0.2 + 0.6 * azar(i), r0 = (y0 - E.y0) / (E.y1 - E.y0) * E.r * 0.8 * Math.sqrt(azar(i + 3));
        granos.push(mezcla([r0 * Math.cos(a), y0, r0 * Math.sin(a)], [r1 * Math.cos(a), y1, r1 * Math.sin(a)], suave(t / 0.35)));
      }
      const w = pasan * G_FIG;
      return { grupos: [bolas('O', 'O', 0.065, g.O), bolas('H', 'H', 0.042, g.H), bolas('arena', 'arena', 0.055, granos)],
        liquidos: [{ id: 'agua', x: 0, y: 0.06, r: V.r - 0.03, alto: w * HV + 0.001, mat: 'agua' }],
        rotulos: [{ en: [1.15, 2.5, 0], texto: 'arena' }, { en: [1.1, 0.6, 0], texto: 'agua, H₂O' }, { en: [-1.2, 1.95, 0], texto: 'papel filtro' }],
        masas: { pasa: w, queda: TOTAL - m - w, solido: m }, listo: pasan === nA };
    },
    destilar(m, t) {
      const A0 = TOTAL_DESTILAR - m, GA = G_AGUA_DESTILAR, nA = A0 / GA, hv = HV * TOTAL / TOTAL_DESTILAR, g = { O: [], H: [] }, V = VASO.destilar, M = MATRAZ; let pasan = 0;
      const enMatraz = (i, n) => { const y = -0.42 + 0.5 * (i + 0.5) / n, q = disco(i * 7 % n, n, Math.sqrt(M.r * M.r - y * y) - 0.12); return [M.x + q[0], M.y + y, q[1]]; };
      for (let i = 0; i < nA; i++) {
        const j = nA - 1 - i, x = (t - 0.05 - 0.65 * j / nA) / 0.25, q = disco(j * 7 % nA, nA, V.r - 0.12);
        if (x >= 1) pasan++;
        const p = camino([enMatraz(i, nA), [M.x + 0.06 * dir(i)[0], 1.75, 0.06 * dir(i)[2]], TUBO[0], mezcla(TUBO[0], TUBO[1], 0.5), TUBO[1], [V.x + q[0], 0.14 + A0 * hv * (j + 0.3) / nA, q[1]]], x);
        agua(tiembla(p, i, t, 0.015), i, g);
      }
      // Na⁺ y Cl⁻: sueltos entre el agua mientras caben disueltos. El agua que queda (contada de corrido y nunca de más:
      // la figura que está por salir ya no cuenta) disuelve SOLUBILIDAD g por cada 100 g; lo que no cabe se ordena en el
      // fondo, alternado, de a un par Na⁺ y Cl⁻ (2,5 g de sal) por vez.
      const nI = 2 * m / G_FIG, na = [], cl = [], w = pasan * GA;
      const idas = t < 0.3 ? 0 : Math.min(nA, nA * (t - 0.3) / 0.65 + 1), cabe = SOLUBILIDAD * (A0 - idas * GA) / 100;
      const debe = Math.max(0, m - cabe); let cristal = 0;
      for (let i = 0; i < nI; i++) {
        const c = i % 16, fila = Math.floor(c / 4), col = c % 4, piso = Math.floor(i / 16), junta = pinza((debe - Math.floor(i / 2) * G_FIG) / G_FIG);
        const sitio = [M.x + (col - 1.5) * 0.13, M.y - M.r + 0.16 + piso * 0.13, (fila - 1.5) * 0.13];
        const p = mezcla(tiembla(enMatraz(i * 5 % nI, nI), i + 9, t, 0.02), sitio, suave(junta));
        cristal += junta * G_FIG / 2;
        ((fila + col + piso) % 2 ? na : cl).push(p);
      }
      return { grupos: [bolas('O', 'O', 0.065, g.O), bolas('H', 'H', 0.042, g.H), bolas('Na', 'Na', 0.055, na), bolas('Cl', 'Cl', 0.078, cl)],
        liquidos: [{ id: 'agua', x: V.x, y: 0.06, r: V.r - 0.03, alto: w * hv + 0.001, mat: 'agua' }],
        rotulos: [{ en: [-1.1, 0.12, 0.8], texto: 'sal: Na⁺ y Cl⁻' }, { en: [1.3, 1.25, 0.4], texto: 'agua, H₂O' }, { en: [0.45, 2.3, 0], texto: 'tubo frío' }],
        masas: { pasa: w, queda: A0 - w, solido: m, cristal, disuelta: m - cristal }, listo: pasan === nA };
    },
    iman(m, t) {
      const n = m * 1.5, nA = (TOTAL - m) * 1.2, hierro = [], ejes = [], arena = []; let pegadas = 0;
      const enBandeja = (i, k) => [1.15 * (2 * azar(i + k) - 1), 0.17 + 0.09 * azar(i + k + 0.3), 0.5 * (2 * azar(i + k + 0.6) - 1)];
      const barre = pinza(t / 0.7), im = [-1.3 + 2.6 * barre, 0.42 + 0.75 * suave((t - 0.72) / 0.2)];
      for (let i = 0; i < n; i++) {
        const p = enBandeja(i, 200), salto = (barre - (p[0] + 1.3) / 2.6) / 0.06 + 0.5, x = suave(salto);
        if (salto >= 1) pegadas++;
        // Pegadas alrededor de los dos polos, como erizo.
        const polo = i % 2 ? 1 : -1, u = dir(i), v = [u[0], -Math.abs(u[1]), u[2]];
        const q = [im[0] + polo * 0.27 + v[0] * 0.17, im[1] + 0.03 + v[1] * 0.14, v[2] * 0.17];
        hierro.push(mezcla(p, q, x)); const e = mezcla([u[0], 0.1, u[2]], v, x), L = Math.hypot(...e) || 1; ejes.push(e.map(c => c / L));
      }
      for (let i = 0; i < nA; i++) arena.push(enBandeja(i, 500));
      const w = Math.round(pegadas / n * m * 100) / 100;
      return { grupos: [Object.assign(bolas('hierro', 'hierro', 0.022, hierro), { ejes, largo: 0.17 }), bolas('arena', 'arena', 0.05, arena)],
        liquidos: [], iman: im,
        rotulos: [{ en: [-1.3, 0.05, 0.95], texto: 'arena' }, { en: t > 0.72 ? [im[0] - 0.5, im[1] + 0.95, 0] : [0.4, 0, 0.95], texto: 'limaduras de hierro' }],
        masas: { pasa: w, queda: m - w, solido: TOTAL - m }, listo: pegadas === n };
    },
    decantar(m, t) {
      const nA = (TOTAL - m) / G_FIG, nO = m / G_FIG, g = { O: [], H: [] }, C = COLUMNA, V = VASO.decantar, cadenas = [];
      const hA0 = (TOTAL - m) * HC, hO = m / RHO_ACEITE * HC, sube = suave(t / 0.25); let pasan = 0;
      for (let i = 0; i < nA; i++) if (t - 0.3 - 0.5 * i / nA >= 0.12 - 1e-9) pasan++;
      const abre = pinza((t - 0.3) / 0.62), hA = hA0 * (1 - abre), w = pasan * G_FIG;
      for (let i = 0; i < nA; i++) {
        const x = (t - 0.3 - 0.5 * i / nA) / 0.12, q = disco(i * 7 % nA, nA, C.r - 0.1), s = disco(i * 7 % nA, nA, V.r - 0.12);
        const alto0 = (i + 0.5) / nA, y = C.y0 + (hA0 + hO * (1 - sube)) * alto0 - (hA0 - hA) * 0.98;
        const p0 = [q[0], Math.max(C.y0 + 0.05, y), q[1]];
        agua(tiembla(camino([p0, [0, C.y0 - 0.15, 0], [0, 1.12, 0], [s[0], 0.14 + (TOTAL - m) * HV * (i + 0.3) / nA, s[1]]], x), i, t, 0.012), i, g);
      }
      for (let i = 0; i < nO; i++) {
        const q = disco(i * 5 % nO, nO, C.r - 0.18), u = dir(i + 40), y0 = C.y0 + 0.1 + (hA0 + hO - 0.2) * ((i * 7 % nO) + 0.5) / nO, y1 = C.y0 + hA + 0.06 + (hO - 0.12) * (i + 0.5) / nO;
        const c = tiembla([q[0], y0 + (y1 - y0) * sube, q[1]], i, t, 0.01);
        for (let k = -2; k <= 2; k++) cadenas.push([c[0] + u[0] * k * 0.065, c[1] + (k % 2 ? 0.025 : -0.01) + u[1] * k * 0.012, c[2] + u[2] * k * 0.065]);
      }
      return { grupos: [bolas('O', 'O', 0.06, g.O), bolas('H', 'H', 0.038, g.H), bolas('C', 'C', 0.045, cadenas)],
        liquidos: [{ id: 'agua', x: 0, y: 0.06, r: V.r - 0.03, alto: w * HV + 0.001, mat: 'agua' },
          { id: 'abajo', x: 0, y: C.y0, r: C.r - 0.02, alto: hA + hO * (1 - sube) + 0.001, mat: 'agua' },
          { id: 'aceite', x: 0, y: C.y0 + hA + hO * (1 - sube), r: C.r - 0.02, alto: hO * sube + 0.001, mat: 'aceite' }],
        rotulos: [{ en: [1, C.y0 + hA + hO / 2 + 0.1, 0], texto: 'aceite' }, { en: [1.1, 0.55, 0], texto: 'agua, H₂O' }, { en: [-0.9, 1.3, 0], texto: 'llave' }],
        masas: { pasa: w, queda: TOTAL - m - w, solido: m }, listo: pasan === nA };
    },
    yodo(m, t) {
      const n = m / G_FIG, I = []; let gas = 0;
      for (let i = 0; i < n; i++) {
        const x = (t - 0.05 - 0.6 * i / n) / 0.25, j = n - 1 - i, u = dir(i + 7);
        if (x >= 1) gas++;
        const solido = [((j % 4) - 1.5) * 0.24, FRASCO.y0 + 0.12 + Math.floor(j / 8) * 0.17, ((Math.floor(j / 4) % 2) - 0.5) * 0.3];
        const p = mezcla(tiembla(solido, i, t, 0.008), tiembla(SITIOS[i * 3 % SITIOS.length], i, t * 0.5, 0.09), suave(x));
        const e = mezcla([1, 0, 0], u, suave(x)), L = Math.hypot(...e) || 1;
        for (const s of [-1, 1]) I.push(p.map((v, k) => v + s * 0.085 * e[k] / L));
      }
      const w = gas * G_FIG;
      return { grupos: [bolas('I', 'I', 0.1, I)], liquidos: [], gas: w / 40,
        rotulos: [{ en: [1.25, 2.6, 0], texto: 'yodo gas, I₂', oculto: gas === 0 }, { en: [-1.2, 0.1, 0.8], texto: 'yodo sólido, I₂', oculto: gas === n }],
        masas: { pasa: w, queda: m - w, antes: m, despues: m }, listo: gas === n };
    },
    papel(m, t) {
      const n = m / G_UNIDAD, C = [], H = [], O = []; let quemadas = 0;
      for (let j = 0; j < n; j++) {
        const x = (t - 0.05 - 0.85 * j / n) / (0.85 / n), y = suave(x);
        if (x >= 1 - 1e-9) quemadas++;
        const c = [(j % 2 ? 0.42 : -0.42), 0.62 + (j < 2 ? 0 : 0.75), 0.4], a = k => k * Math.PI / 3 + 0.3;
        const anillo = (k, r, z) => [c[0] + r * Math.cos(a(k)), c[1] + r * Math.sin(a(k)), c[2] + z];
        const sitio = k => tiembla(SITIOS[(j * 17 + k) % SITIOS.length], j * 17 + k, t * 0.5, 0.05);
        const va = (de, al, l) => l.push(mezcla(de, al, y));
        const o2 = k => { const p = sitio(k), u = dir(j * 6 + k); return [-1, 1].map(s => p.map((v, q) => v + s * 0.07 * u[q])); };
        const libres = []; for (let k = 0; k < 6; k++) libres.push(...o2(k));
        const deO = [0, 1, 2, 3, 4].map(k => anillo(k, 0.24, 0.06)).concat(libres);          // 5 + 12 = 17 O
        for (let k = 0; k < 6; k++) {                                                         // 6 CO₂
          const p = sitio(6 + k), u = dir(j * 6 + k + 90);
          va(anillo(k, 0.14, 0), p, C);
          va(deO[2 * k], p.map((v, q) => v + 0.12 * u[q]), O); va(deO[2 * k + 1], p.map((v, q) => v - 0.12 * u[q]), O);
        }
        for (let k = 0; k < 5; k++) {                                                         // 5 H₂O
          const g = { O: [], H: [] }; agua(sitio(12 + k), j * 5 + k, g);
          va(deO[12 + k], g.O[0], O);
          va(anillo(k, 0.17, 0.13), g.H[0], H); va(anillo(k, 0.17, -0.13), g.H[1], H);
        }
      }
      const q = quemadas * G_UNIDAD, k = q / MOLAR.celulosa;
      return { grupos: [bolas('C', 'C', 0.07, C), bolas('O', 'O', 0.066, O), bolas('H', 'H', 0.042, H)], liquidos: [], papel: 1 - pinza((t - 0.05) / 0.85), llama: t > 0.03 && t < 0.9,
        rotulos: [{ en: [-1.2, 0.1, 0.8], texto: 'papel: C, H y O', oculto: quemadas === n }, { en: [1.2, 2.6, 0], texto: t > 0.5 ? 'CO₂ y H₂O' : 'oxígeno, O₂' }],
        masas: { queda: m - q, O2: 6 * MOLAR.O2 * k, CO2: 6 * MOLAR.CO2 * k, H2O: 5 * MOLAR.H2O * k, antes: m * (1 + 6 * MOLAR.O2 / MOLAR.celulosa) }, listo: quemadas === n };
    },
  };
  // Sitios del gas en el frasco: una malla separada 0,36, barajada, dentro del cilindro.
  const SITIOS = [];
  for (let y = 0; y < 5; y++) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
    const p = [a * 0.36 + (y % 2 ? 0.09 : -0.09), FRASCO.y0 + 0.3 + y * 0.38, b * 0.36];
    if (Math.hypot(p[0], p[2]) < FRASCO.r - 0.2) SITIOS.push(p);
  }
  SITIOS.map((p, i) => [azar(i + 31), p]).sort((p, q) => p[0] - q[0]).forEach((p, i) => { SITIOS[i] = p[1]; });

  const f = x => (Math.round(x * 10) / 10).toString().replace('.', ',');
  const ALT = {
    filtrar: (m, q) => `Un embudo con papel filtro sobre un vaso: la arena (${m} g) se queda en el papel y ya pasaron ${f(q.pasa)} g de agua.`,
    destilar: (m, q) => `Un matraz con agua y sal sobre un mechero: ya pasaron al vaso ${f(q.pasa)} g de agua y los ${m} g de sal siguen en el matraz.`,
    iman: (m, q) => `Un imán pasa sobre una bandeja con arena: ya levantó ${f(q.pasa)} g de los ${m} g de limaduras de hierro; la arena no se mueve.`,
    decantar: (m, q) => `Un embudo con llave: el aceite (${m} g) queda arriba y por la llave ya bajaron ${f(q.pasa)} g de agua.`,
    yodo: (m, q) => `Un frasco cerrado con ${m} g de yodo: ${f(q.pasa)} g ya son gas violeta, con las mismas moléculas I₂.`,
    papel: (m, q) => `Un frasco cerrado donde arde papel: quedan ${f(q.queda)} g de papel y se formaron ${f(q.CO2)} g de CO₂ y ${f(q.H2O)} g de agua.`,
  };
  function escena(v) {
    const caso = CASOS.includes(v.caso) ? v.caso : 'filtrar', m = v.m || 20, t = pinza(v.t || 0), r = HACE[caso](m, t);
    const { masas, listo, ...d } = r;
    return { caso, m, t, masas, listo, datos: Object.assign({ escena: 'materia', caso, m, t, vista: { giro: -24, inclinacion: caso === 'iman' ? 24 : 14 }, alt: ALT[caso](m, masas) }, d) };
  }
  return { escena, CASOS, TOTAL, TOTAL_DESTILAR, G_AGUA_DESTILAR, SOLUBILIDAD, G_FIG, G_UNIDAD, MOLAR, VASO, EMBUDO, MATRAZ, TUBO, COLUMNA, FRASCO, SITIOS };
});
