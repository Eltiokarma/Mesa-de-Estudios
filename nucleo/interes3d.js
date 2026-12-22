/*
 * Motor «interes3d» (Mesa 8, 22 dic 2026; docs/3d.md): una deuda de S/ 1000 hecha de cubitos de S/ 1, para la mesa
 * «La deuda en cubitos» de aritmetica.interes-y-descuento. Sin DOM.
 *
 * El capital es un bloque de 10 × 10 × 10 cubitos. Con r % por periodo, cada periodo agrega un grosor de r/10 cubitos por
 * un lado nuevo (ancho, fondo, alto). Una pieza que crece en un solo lado es interés del capital (una losa, 10 × 10 × g);
 * la que crece en dos o tres es interés sobre el interés (barra 10 × g × g, esquina g × g × g). El volumen de cada pieza,
 * en cubitos, son sus soles: todo sale de sus medidas.
 *
 *   bloque(g, n, compuesto) → [{ id, en: [x, y, z], tam, lados, soles }]   piezas con la esquina del capital en el origen
 *   cuenta({ caso, r, n })  → { g, simple, compuesto, extra, ... }         soles de cada caso
 *   escena({ caso, r, n, t }) → cuenta + datos para la pieza ari-interes-3d (t: 0 armado, 1 separado)
 *
 * Casos: prestamo (interés compuesto) · contraste (simple y compuesto) · seguido (la misma tasa nominal anual, capitalizada
 * 1 o n veces en un año) · caja (interés simple: 10 billetes de S/ 100 × r soles por billete × n periodos).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Interes3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const L = 10;                                   // lado del bloque del capital, en cubitos
  const CASOS = ['prestamo', 'contraste', 'seguido', 'caja'];
  const EJES = [0, 2, 1];                         // el orden en que crece: ancho, fondo, alto
  const HUECO = 3;                                // cuánto se apartan las piezas con t = 1
  const suma = xs => xs.reduce((a, b) => a + b, 0);
  const soles = ps => suma(ps.map(p => p.soles));

  function bloque(g, n, compuesto = true, sep = 0) {
    const ps = [];
    for (let s = 0; s < 1 << n; s++) {
      const crece = EJES.filter((e, k) => k < n && s & (1 << k));
      if (!compuesto && crece.length > 1) continue;
      const tam = [0, 1, 2].map(e => (crece.includes(e) ? g : L));
      const de = [0, 1, 2].map(e => (crece.includes(e) ? L + sep : 0));
      ps.push({ id: `p${s}`, lados: crece.length, tam, en: de.map((v, e) => v + tam[e] / 2), soles: tam[0] * tam[1] * tam[2] });
    }
    return ps;
  }

  function cuenta({ caso, r, n }) {
    if (caso === 'caja') return { caso, r, n, porPeriodo: L * r, interes: L * r * n };
    if (caso === 'seguido') {
      const una = bloque(r / 10, 1), varias = bloque(r / n / 10, n);
      return { caso, r, n, g: r / 10, gn: r / n / 10, simple: soles(una), compuesto: soles(varias), extra: soles(varias.filter(p => p.lados > 1)) };
    }
    const c = bloque(r / 10, n), s = bloque(r / 10, n, false);
    return { caso, r, n, g: r / 10, simple: soles(s), compuesto: soles(c), extra: soles(c.filter(p => p.lados > 1)) };
  }

  // ---------- Textos de la figura ----------
  const cifra = v => { const x = Math.round(v * 100 + 1e-7) / 100; return (Number.isInteger(x) ? String(x) : x.toFixed(2)).replace('.', ','); };
  const med = v => String(+v.toFixed(2)).replace('.', ',');
  const sol = v => `S/ ${cifra(v)}`;
  const suave = t => { const x = Math.max(0, Math.min(1, (t - 0.2) / 0.6)); return x * x * (3 - 2 * x); };   // descansa armado y separado

  function escena(v) {
    const q = cuenta(v), { caso, r, n } = q, s = suave(v.t || 0), sep = HUECO * s, cuerpos = [], rotulos = [];
    // cara: hacia dónde mira el rótulo. Al girar, solo se ve si ese lado da a la cámara: así no tapa la cara contraria.
    const rot = (en, texto, color, cara) => rotulos.push({ en, texto, color, cara });
    // El lado del capital y el grosor, al pie del bloque: por delante y por detrás.
    const medidas = (x0, g, k) => [[frente(g, k), [0, 0, 1]], [-1.4, [0, 0, -1]]].forEach(([z, cara]) => {
      rot([x0 + L / 2, 0.6, z], med(L), 'c-o', cara); rot([x0 + L + sep + g / 2, 0.6, z], med(g), 'c-i', cara);
    });
    const caja = (id, en, tam, mat, mas) => cuerpos.push(Object.assign({ id, en, tam, mat }, mas));
    const MAT = ['capital', 'interes', 'extra', 'extra'];
    const poner = (pre, ps, x0) => ps.forEach(p => caja(pre + p.id, [p.en[0] + x0, p.en[1], p.en[2]], p.tam, MAT[p.lados], { rejilla: true }));
    const tablero = (x0, x1, z0, z1) => caja('tablero', [(x0 + x1) / 2, -0.6, (z0 + z1) / 2], [x1 - x0, 1.2, z1 - z0], 'madera');
    const base = (pre, x0, g, k) => { const a = k > 1 ? L + HUECO + g : L; caja(`${pre}base`, [x0 + (L + HUECO + g) / 2, 0.02 - 0.2, a / 2], [L + HUECO + g + 1.6, 0.5, a + 1.6], 'bandeja'); };
    let vista, escala, centro, alt;
    const frente = (g, k) => (k > 1 ? L + sep + g : L) + 1.2;
    const cima = (g, k) => (k > 2 ? L + sep + g : L);

    if (caso === 'prestamo') {
      const g = q.g, z = frente(g, n);
      tablero(-11, 17.5, -3, 17.5);
      utiles(caja);
      poner('a', bloque(g, n, true, sep), 0);
      if (n < 3) rot([3, L + 0.6, 3], sol(L * L * L), 'c-o'); else rot([-0.4, 5, -0.4], sol(L * L * L), 'c-o', [-1, 0, -1]);
      rot([L + sep + g + 0.3, 5, 2], `${n > 1 ? `${n} losas` : '1 losa'} de ${sol(L * L * g)}`, undefined, [1, 0, 0]);
      if (n > 1) rot([L + sep + g, n > 2 ? 3 : L + 1.4, L + sep + g], `${n > 2 ? '3 barras' : '1 barra'} de ${sol(L * g * g)}`, 'c-f', [1, 0, 1]);
      if (n > 2) rot([L + sep + g, L + sep + g + 1.4, L + sep + g], `1 esquina de ${sol(g * g * g)}`, 'c-f', [1, 0, 1]);
      medidas(0, g, n);
      vista = { giro: -35, inclinacion: 24 }; escala = 0.18; centro = [4.5, 5, 7];
      alt = `Bloque de ${sol(1000)} que crece ${med(g)} cubitos por ${n > 1 ? `${n} lados` : 'un lado'}: en total, ${sol(q.compuesto)}; ${sol(q.extra)} son interés sobre el interés.`;
    } else if (caso === 'contraste' || caso === 'seguido') {
      const dos = caso === 'contraste', X = [-20, 4], g = q.g, gb = dos ? g : q.gn, na = dos ? n : 1;
      tablero(-22, 21, -3, dos ? 18 : 25);
      base('a', X[0], g, na); base('b', X[1], gb, n);
      poner('a', bloque(g, na, !dos, sep), X[0]); poner('b', bloque(gb, n, true, sep), X[1]);
      const veces = k => (k > 1 ? `${k} veces` : '1 vez');
      rot([X[0] + 5, cima(g, na) + 3, 5], `${dos ? 'Simple' : '1 vez'}: ${sol(q.simple)}`);
      rot([X[1] + 5, cima(gb, n) + 3, 5], `${dos ? 'Compuesto' : veces(n)}: ${sol(q.compuesto)}`);
      if (n > 1) rot([X[1] + L + sep + gb, L + 0.6, L + sep + gb], `${sol(q.extra)} más`, 'c-f', [1, 0, 1]);
      medidas(X[0], g, na); if (!dos) medidas(X[1], gb, n);
      if (!dos) { calendario(caja, 'a', X[0] + 1, 18, 1); calendario(caja, 'b', X[1] + 1, 18, n); rot([X[0] + 5, 0.5, 25.4], '12 meses', undefined, [0, 0, 1]); }
      vista = dos ? { giro: -35, inclinacion: 24 } : { giro: -22, inclinacion: 30 }; escala = dos ? 0.135 : 0.13; centro = [-0.5, dos ? 5 : 3.5, dos ? 7 : 10];
      alt = dos ? `Dos bloques con ${n > 1 ? `${n} periodos` : 'un periodo'}: a interés simple, ${sol(q.simple)}; a interés compuesto, ${sol(q.compuesto)}.`
        : `Dos bloques de un año: si la deuda capitaliza una vez, ${sol(q.simple)}; si capitaliza ${veces(n)}, ${sol(q.compuesto)}.`;
    } else {
      const alto = k => k * (1 + 1.6 * s);
      tablero(-10, r + 3, -3, 14);
      for (let k = 0; k < L; k++) { caja(`b${k}`, [-4.6, 0.1, k + 0.5], [6.4, 0.3, 0.7], 'capital'); caja(`c${k}`, [-4.6, 0.14, k + 0.5], [1.1, 0.3, 0.42], 'papel'); }
      for (let k = 0; k < n; k++) caja(`i${k}`, [r / 2, alto(k) + 0.5, 5], [r, 1, L], 'interes', { rejilla: true });
      rot([-4.6, 0.4, 11], '10 billetes de S/ 100', 'c-o', [0, 0, 1]); rot([-4.6, 0.4, -1], '10 billetes de S/ 100', 'c-o', [0, 0, -1]);
      rot([r / 2, 0.6, 11.4], med(r), 'c-i', [0, 0, 1]); rot([r / 2, 0.6, -1.4], med(r), 'c-i', [0, 0, -1]); rot([r + 1.2, 0.3, 5], med(L), 'c-o', [1, 0, 0]);
      rot([r / 2, alto(n - 1) + 2.4, 0], n > 1 ? `${n} capas de ${sol(q.porPeriodo)}` : `1 capa de ${sol(q.porPeriodo)}`);
      // La caja va de 6 a 30 cubitos de largo: la vista se acerca o se aleja para que quepa, y la rejilla da la medida.
      vista = { giro: -24, inclinacion: 34 }; escala = Math.min(0.21, 5.4 / (r + 13)); centro = [(r - 7) / 2, 1.6, 5.5];
      alt = `Caja de ${L} × ${r} × ${n} cubitos: ${sol(q.interes)} de interés simple por ${sol(1000)}.`;
    }
    return Object.assign(q, { datos: { caso, vista, escala, centro, cuerpos, rotulos, alt } });
  }

  // Lo que hay sobre la mesa del prestamista: calculadora, libreta y lapicero. Son bajos: no tapan el bloque al girar.
  function utiles(caja) {
    caja('calc', [-6.5, 0.45, 12], [5, 0.9, 7.4], 'oscuro'); caja('pantalla', [-6.5, 0.95, 9.6], [4, 0.14, 1.5], 'pantalla');
    for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) caja(`tecla${f}${c}`, [-7.9 + c * 1.4, 1, 11.4 + f * 1.4], [1, 0.3, 1], c === 2 ? 'teclaB' : 'papel');
    caja('libreta', [-6.5, 0.25, 2], [6, 0.5, 8], 'tapa'); caja('hojas', [-6.3, 0.55, 2], [5.4, 0.16, 7.4], 'papel');
    for (let k = 0; k < 4; k++) caja(`raya${k}`, [-6.3, 0.65, -0.4 + k * 1.4], [4.2, 0.04, 0.14], 'raya');
    caja('lapicero', [-4.6, 0.85, 2.4], [0.36, 0.36, 5.4], 'lapiz');
  }
  // Calendario de 12 meses, acostado delante de cada bloque: los meses oscuros son los que capitalizan.
  function calendario(caja, pre, x, z, veces) {
    caja(`${pre}cal`, [x + 4, 0.15, z + 2.6], [9, 0.3, 6.4], 'papel');
    for (let m = 1; m <= 12; m++) caja(`${pre}mes${m}`, [x + 1 + ((m - 1) % 4) * 2, 0.4, z + 0.7 + Math.floor((m - 1) / 4) * 1.9], [1.6, 0.26, 1.5], m % (12 / veces) === 0 ? 'oscuro' : 'raya');
  }
  return { CASOS, bloque, cuenta, escena, sol, med };
});
