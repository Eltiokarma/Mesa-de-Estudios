/*
 * El taller de las medidas (docs/holograma.md, «Taller de las medidas»): arma en 3D los datos de fis-medida (el poste de luz
 * con sus tres reglas), fis-area (losetas que se cuentan y el cubo de un litro) y fis-balanza-dim (la balanza que pesa
 * dimensiones). La combi de fis-combi la pone Holo.avenida. Todo va a la escala de los datos y no calcula nada más.
 *
 *   Holo.medida(M, q).escena()   la escena, o null si la figura no es de aquí
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports, api = fabrica(() => (nodo ? require('./holo-tiro.js') : root.Holo.tiro), () => (nodo ? require('./holo-avenida.js') : root.Holo.avenida)); if (nodo) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { medida: api });
})(typeof self !== 'undefined' ? self : this, function (tiro, avenida) {
  'use strict';
  const PI = Math.PI, SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴' }, REGLAS = [{ unidad: 'm', k: 1, menor: 0.5, mayor: 1, numero: 2, decimales: 2 }, { unidad: 'dm', k: 10, menor: 5, mayor: 10, numero: 20, decimales: 1 }, { unidad: 'cm', k: 100, menor: 25, mayor: 100, numero: 200, decimales: 0 }];
  return function (M, q) {
    const O = M.cosas, b = q.datos || {}, e0 = q.estado || {}, d = Array.isArray(b.vistas) ? { color: b.color, ...b.vistas[Math.max(0, Math.min(b.vistas.length - 1, Math.round(e0.vista || 0)))] } : b, mat = (m, o) => Object.assign({ m }, o), col = c => (!c || c === 'tinta' ? undefined : c), mira = q.momento === 'mira';
    const l = (n, p, t, o = {}) => M.l(n, p, [{ t: String(t), c: o.c }], { tam: 15, peso: 700, atras: -5, ...o, c: undefined }), E = (partes, o) => ({ ...M.actos(partes.filter(p => p && p[1].length)), giro: 0, vuelca: 0.12, aire: 8, dura: mira || q.real ? 1100 : 450, libre: true, ...o }), num = (v, n) => M.num(v, n);

    // ---------- el poste y sus tres reglas ----------
    const poste = () => { const max = d.max || 10, k = 6.2 / max, z = (d.alto || 0) * k, c = col(d.color) || 'o', xp = -2.75, rs = (d.reglas || REGLAS), out = [['la vereda', [O.caja('piso', -4.7, -1.1, -0.14, 4.7, 1.2, 0, 'losa', { atras: 6 })]]];
      out.push(['el poste', [O.caja('pb', xp - 0.26, -0.26, 0, xp + 0.26, 0.26, 0.24, 'hierro', { atras: 1 }), O.palo('pp', [xp, 0, 0.2], [xp, 0, Math.max(0.3, z - 0.08)], 0.085, 'acero'), O.palo('pa', [xp, 0, Math.max(0.3, z - 0.08)], [xp + 0.62, 0, Math.max(0.36, z - 0.05)], 0.055, 'acero'), M.globo('pl', [xp + 0.55, 0, Math.max(0.3, z - 0.1)], [xp + 0.95, 0, Math.max(0.3, z - 0.12)], 0.1, 0.13, undefined, mat('noche')), M.punto('pf', [xp + 0.8, -0.1, Math.max(0.2, z - 0.22)], undefined, { m: 'azufre', r: 5, atras: -1 })]]);
      if (d.persona !== false) out.push(['una persona de 1,6 m', tiro().persona(M, O, 'pe', [xp + 1.1, -0.35, 0], 1.6 * k, 'quieta')]);
      out.push(['el alto', [M.linea('co', [[xp - 0.85, -0.1, 0], [xp - 0.85, -0.1, z]], c, { g: 3.4, halo: 0 }), ...[0, z].map((h, i) => M.linea(`ct${i}`, [[xp - 1.03, -0.1, h], [xp - 0.67, -0.1, h]], c, { g: 3.4, halo: 0 })), l('cl', [xp - 1.05, -0.1, z / 2], d.variable || 'L', { c, tam: 19, ancla: 'der', dx: -5 })]]);
      rs.forEach((r, i) => { const x0 = -0.75 + i * 1.95, w = 1.05, n = Math.round(max * r.k / r.menor), T = (a, h, z2) => [x0 + a, -0.12, z2 === undefined ? h : z2], marcas = []; for (let j = 1; j <= n; j++) { const v = j * r.menor, h = v / r.k * k, g = Math.abs(v / r.numero - Math.round(v / r.numero)) < 1e-9, m = Math.abs(v / r.mayor - Math.round(v / r.mayor)) < 1e-9; marcas.push(O.raya(`r${i}m${j}`, [T(0.02, h), T(g ? 0.42 : m ? 0.3 : 0.16, h)], 'noche', { g: g ? 2 : 1.2, halo: 0, atras: -0.4 })); if (g && Math.abs(h - z) > 0.36) marcas.push(l(`r${i}n${j}`, T(w - 0.06, h), String(Math.round(v)), { ancla: 'der', tam: 13.5, peso: 600 })); }
        out.push([`la regla en ${r.unidad}`, [O.caja(`r${i}`, x0, -0.1, 0, x0 + w, 0.1, 6.45, ['madera', 'queso', 'carton'][i % 3], { atras: 2 }), ...marcas, l(`r${i}u`, [x0 + w / 2, -1.1, 0], r.unidad, { tam: 17, dy: 14 }), l(`r${i}v`, T(w / 2, z), `${num((d.alto || 0) * r.k, r.decimales)} ${r.unidad}`, { c, tam: 16, dy: -13 })]]); });
      out.push(['la línea a la misma altura', [M.linea('hl', [[xp + 0.2, -0.16, z], [4.2, -0.16, z]], c, { g: 2, halo: 0, guion: [6, 4], atras: -1 })]]);
      return E(out, { caja: [4.7, 1.1, 6.9], ancho: 4.7, alto: 6.9, vuelca: 0.08, aire: 14 }); };

    // ---------- las losetas que se cuentan ----------
    const losetas = () => { const qs = d.cuadros, dos = qs.length > 1, c = col(d.color) || 'f', out = []; let alto = 0;
      qs.forEach((p, i) => { const S = dos ? 4.1 : 5.6, max = p.max || p.lado, s = S * p.lado / max, cx = dos ? (i ? 2.45 : -2.45) : 0, x0 = cx - s / 2, y1 = S / 2, y0 = y1 - s, n = Math.round(p.lado * (p.celdas || 1)), h = 0.16, N = t => (dos ? `${t} ${i + 1}` : t), L = [], paso = s / n;
        for (let j = 1; j < n; j++) { const a = j * paso, o = { g: n > 14 ? 0.7 : 1.3, halo: 0, atras: -0.3 }; L.push(O.raya(`q${i}x${j}`, [[x0 + a, y0, h + 0.01], [x0 + a, y1, h + 0.01]], 'noche', o), O.raya(`q${i}y${j}`, [[x0, y0 + a, h + 0.01], [x0 + s, y0 + a, h + 0.01]], 'noche', o)); }
        out.push([N('el piso'), [O.caja(`q${i}`, x0, y0, 0, x0 + s, y1, h, i ? 'losa' : 'ladrillo', { atras: 2 })]], [N('las juntas'), L]);
        if (p.fila) out.push([N('una fila'), [M.lamina(`q${i}f`, [[x0, y0, h + 0.02], [x0 + s, y0, h + 0.02], [x0 + s, y0 + paso, h + 0.02], [x0, y0 + paso, h + 0.02]], c, { a: 0.6, a0: 0.6, borde: 2, sinSombra: true, atras: -0.2 })]]);
        out.push([N('el lado'), [M.linea(`q${i}l`, [[x0, y1 + 0.2, h], [x0 + s, y1 + 0.2, h]], 't', { g: 2.2, halo: 0 }), ...[x0, x0 + s].map((x, j) => M.linea(`q${i}t${j}`, [[x, y1 + 0.08, h], [x, y1 + 0.32, h]], 't', { g: 2.2, halo: 0 })), l(`q${i}a`, [cx, y1 + 0.2, h], p.arriba, { dy: -14 })]], [N('el área'), [l(`q${i}b`, [cx, -S / 2, 0], p.abajo, { c, tam: dos ? 16 : 18, dy: 16 }), l(`q${i}n`, [cx, -S / 2, 0], p.nombre, { tam: 14, dy: 35, peso: 600 })]]); alto = S; });
      return E(out, { caja: [4.8, alto / 2 + 0.75, 0.9], ancho: 4.8, alto: 0.9, vuelca: 0.85, aire: 26, giro: 0 }); };
    // El cubo de un litro: un envase de vidrio lleno de agua, con sus cubitos marcados, y una caja de leche al lado.
    const cubo = () => { const u = d.cubo, n = u.n, s = 3.9, x0 = -3.3, y0 = -s / 2, y1 = s / 2, c = col(d.color) || 'f', g = [], z0 = 1.5, o = { g: 1, halo: 0, atras: -0.4 }; for (let j = 0; j <= n; j++) { const a = s * j / n; g.push(O.raya(`gx${j}`, [[x0 + a, y0, z0], [x0 + a, y0, z0 + s], [x0 + a, y1, z0 + s]], 'noche', o), O.raya(`gz${j}`, [[x0, y0, z0 + a], [x0 + s, y0, z0 + a], [x0 + s, y1, z0 + a]], 'noche', o), O.raya(`gy${j}`, [[x0, y0 + a, z0 + s], [x0 + s, y0 + a, z0 + s], [x0 + s, y0 + a, z0]], 'noche', o)); }
      const k = s / n, p = [2.55, -0.2];   // la caja de leche de un litro, a la misma escala: 7 × 7 × 20 cm
      return E([['el cubo de 10 cm', [O.caja('cu', x0, y0, z0, x0 + s, y1, z0 + s, 'agua', { a: 0.75, a0: 0.75, atras: 2 })]], ['sus cubitos', [...g, M.lamina('un', [[x0, y0 - 0.01, z0 + s - k], [x0 + k, y0 - 0.01, z0 + s - k], [x0 + k, y0 - 0.01, z0 + s], [x0, y0 - 0.01, z0 + s]], c, { a: 0.85, a0: 0.85, borde: 1.6, sinSombra: true, atras: -0.6 })]],
        ['la caja de leche', [O.caja('le', p[0] - 3.5 * k, p[1] - 3.5 * k, z0, p[0] + 3.5 * k, p[1] + 3.5 * k, z0 + 18 * k, 'leche', { atras: 1 }), M.poli('lt', [[p[0] - 3.5 * k, p[1] - 3.5 * k, z0 + 18 * k], [p[0] + 3.5 * k, p[1] - 3.5 * k, z0 + 18 * k], [p[0] + 3.5 * k, p[1] + 3.5 * k, z0 + 18 * k], [p[0] - 3.5 * k, p[1] + 3.5 * k, z0 + 18 * k], [p[0] - 3.5 * k, p[1] - 0.3 * k, z0 + 21 * k], [p[0] + 3.5 * k, p[1] - 0.3 * k, z0 + 21 * k], [p[0] + 3.5 * k, p[1] + 0.3 * k, z0 + 21 * k], [p[0] - 3.5 * k, p[1] + 0.3 * k, z0 + 21 * k]], undefined, mat('sulfato', { atras: 0.8 })), O.caja('lb', p[0] - 3.55 * k, p[1] - 3.6 * k, z0 + 5 * k, p[0] + 3.55 * k, p[1] - 3.5 * k, z0 + 9 * k, 'sulfato', { atras: 0.6 }), l('ll', [p[0], p[1] - 3.6 * k, z0 + 13 * k], '1 L', { tam: 17, dentro: true })]],
        ['las medidas', [l('ca', [x0 + s / 2, y0, z0], u.arriba, { dy: 15 }), l('cb', [0, y0, 0], u.abajo, { c, tam: 16.5, dy: 6 }), l('cn', [0, y0, 0], u.nombre, { tam: 14, dy: 24, peso: 600 })]]], { caja: [4.4, 2.3, 9.9], ancho: 4.4, alto: 9.7, vuelca: 0.3, giro: 0.28 }); };

    // ---------- la balanza de las dimensiones ----------
    const dim = (x = []) => ['M', 'L', 'T'].map((f, i) => (x[i] ? (x[i] === 1 ? f : f + String(x[i]).split('').map(c => SUP[c]).join('')) : '')).filter(Boolean).join(' ') || '1';
    const balanza = () => { const c = col(d.color || b.color) || 'o', cq = col(d.colorOculta || b.colorOculta) || 'f', L = [d.izq || {}, d.der || {}], sabe = !L.some(x => x.oculta), ok = sabe && dim(L[0].exps) === dim(L[1].exps), vale = sabe && !d.sinVeredicto && !b.sinVeredicto, a = vale && !ok ? 9 * PI / 180 : 0, zE = 5.4, R = 2.95, out = [];
      out.push(['la balanza', [O.caja('ba', -1.5, -0.8, 0, 1.5, 0.8, 0.26, 'madera', { atras: 3 }), O.palo('bp', [0, 0.1, 0.26], [0, 0.1, zE], 0.13, 'bronce', { atras: 1 }), M.esfera('bb', [0, 0, zE + 0.05], 0.2, undefined, mat('bronce')), O.palo('br', [-R * Math.cos(a), 0, zE + R * Math.sin(a)], [R * Math.cos(a), 0, zE - R * Math.sin(a)], 0.09, 'bronce'), M.flecha('ag', [0, -0.12, zE], [-Math.sin(a) * 1.1, -0.12, zE - Math.cos(a) * 1.1], undefined, { m: 'noche', g: 0.05, atras: -0.5 })]]);
      L.forEach((o, i) => { const s = i ? 1 : -1, x = s * R * Math.cos(a), z = zE - s * R * Math.sin(a), zp = z - 3.1, r = 1.35, t = o.oculta ? '?' : dim(o.exps), w = 1.12;
        out.push([i ? 'el platillo derecho' : 'el platillo izquierdo', [...[-r * 0.95, r * 0.95].map((f, j) => O.raya(`h${i}${j}`, [[x, 0, z], [x + f, 0, zp + 0.08]], 'noche', { g: 1.5, halo: 0, atras: 0.4 })), O.raya(`h${i}2`, [[x, 0, z], [x, 0.9, zp + 0.08]], 'noche', { g: 1.2, halo: 0, atras: 0.8 }), O.torno(`pl${i}`, x, 0, zp - 0.16, [[0.3, 0], [1.1, 0.07], [r, 0.24], [r * 0.93, 0.24], [0.25, 0.12]], 'bronce')]],
          [i ? 'lo de la derecha' : 'lo de la izquierda', [O.caja(`pe${i}`, x - w, -0.5, zp + 0.04, x + w, 0.4, zp + 1.46, 'carton', { atras: -0.4 }), l(`pn${i}`, [x, -0.5, zp + 1.06], o.nombre || '', { tam: 16, dentro: true }), l(`pd${i}`, [x, -0.5, zp + 0.42], t, { c: o.oculta ? cq : c, tam: o.oculta ? 21 : 18, dentro: true })]]); });
      if (vale) out.push(['el veredicto', [l('ve', [0, -0.8, 0], ok ? 'Cuadra: los dos lados son iguales' : 'No cuadra: los lados son distintos', { dy: 18, tam: 15.5 })]]);
      return E(out, { caja: [4.45, 1.2, 6.1], ancho: 4.45, alto: 6, vuelca: 0.14, aire: 4 }); };

    const escena = () => {
      if (d.izq || d.der) return balanza(); if (d.cubo) return cubo(); if (d.cuadros) return losetas(); if (d.objeto === 'poste') return poste();
      if (d.v !== undefined && d.segundos !== undefined) return avenida()(M, { ...q, datos: { ...d, vista: 'avenida', min: 0, flecha: d.segundos > 0 && !(mira && !(e0.corte > 0)), color: d.color || 'o', colorT: 'i' } }).escena();
      return null; };
    return { escena };
  };
});
