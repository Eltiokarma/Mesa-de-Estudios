/*
 * Cinética química en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de las piezas de
 * contenido/teoria/quimica/cinetica-quimica.js y pone la cosa junto a su gráfica: el vaso del colorante, el globo que se
 * infla con el gas, los tubos de la gradilla.
 * Qué dice la profundidad, además de mostrar la cosa:
 *   · el color del vaso es la concentración: se aclara en la misma fracción que baja la curva;
 *   · el perfil de energía es un cerro que hay que pasar: su cumbre está a la altura que marca la regla, y el catalizador
 *     es otro camino, más bajo, por delante del mismo cerro;
 *   · el globo guarda de verdad el volumen de gas que da la recta, a la escala del matraz.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['quimica.cinetica-quimica'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l } = M, d = q.datos || {}, corte = (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', juega = q.momento === 'juega', predice = q.momento === 'predice', v = q.valores || {}, O = M.cosas, PI = Math.PI;
  const E = (W, alto, partes, o) => ({ ...M.actos(partes), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.12, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o }), L = (W, x) => lab()(M, x || d, W, corte), ve = x => (x.desde || 0) <= corte;
  const curva = (pts, t) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < t) i++; const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); };

  // El color es la concentración: `parte` va de 0 a 1.
  const tinte = parte => 0.05 + 0.87 * Math.max(0, Math.min(1, parte));
  const vasoColor = (k, x, y, r, h, parte) => O.cilindro(k, [x, y, 0], r, h, 0.76, { liquido: 'permanganato', claro: tinte(parte), dentro: [O.torno('ag', 0, 0, 0, [[r * 0.94, h * 0.014], [r * 0.94, h * 0.75]], 'agua', { vidrio: 0.26, sinFilo: true, adentro: true })] });
  const burbujas = (n, r, z0, z1) => Array.from({ length: n }, (_, i) => M.esfera(`b${i}`, [r * 0.8 * Math.sqrt(((i * 7) % 11 + 0.5) / 11) * Math.cos(i * 2.4), r * 0.7 * Math.sin(i * 2.4) * 0.8, z0 + (z1 - z0) * ((i * 0.618 + (i % 5) * 0.17) % 1)], r * (0.06 + (i % 3) * 0.02), undefined, { m: 'papel', vidrio: 0.8, adentro: true, sinSombra: true, filo: 0.8 }));
  // El mármol en ácido: la misma masa, en trozo o en polvo.
  const marmol = (k, x, r, h, polvo, n) => O.cilindro(k, [x, 0, 0], r, h, 0.72, { claro: 0.3, dentro: [...(polvo ? O.monton('m', [0, 0, h * 0.02], r * 0.72, h * 0.15, 'tiza', { granos: 0 }) : O.piedra('m', [0, 0, h * 0.02], r * 0.42)).map(c => ({ ...c, adentro: true })), ...burbujas(n, r, h * 0.16, h * 0.7)] });

  // ---------- la cosa de «Lee» ----------
  if (d.vista === 'objeto') {
    const de = (W, alto, partes, o) => { const a = L(W); return E(W, alto, [...partes, ['nombre', a.pie('nb', 0, a.dos(d.nombre, 40), { y: -1.1, dy: 18 })]], o); };
    const baja = Array.from({ length: 25 }, (_, i) => [i / 24, 0.92 * 2 ** (-i / 24 * 2.7)]);
    if (d.objeto === 'sensor') return de(4.6, 4, [['el colorante', [...vasoColor('va', -2.9, 0, 0.95, 2.4, 0.8), O.palo('so', [-2.6, -0.1, 0.5], [-2.6, -0.1, 2.9], 0.09, 'carbon')]], ['la pantalla del sensor', [O.raya('ca', Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [-2.6 + 2 * t, -0.1 + 0.2 * t, 2.9 + 0.75 * Math.sin(PI * t) - 0.9 * t]; }), 'carbon', { g: 3, halo: 0 }), ...O.pantalla('pa', [0.75, 0.2, 0], 2.9, 2.1, baja)]], ['el cronómetro', O.cronometro('cr', [3.45, -0.3, 0], 0.72, 0.18)]]);
    if (d.objeto === 'mitad') return de(3.4, 4.2, [['la pantalla del medidor', O.pantalla('pa', [0, 0, 0], 5, 3.2, baja, { marca: [1 / 2.7, 0.46] })]]);
    if (d.objeto === 'hornilla') return de(3.4, 3.2, [['la hornilla', O.hornilla('ho', [1, 0, 0], 1.6)], ['el encendedor', O.encendedor('en', [0.2, -0.6, 0.85], 3.3)]]);
    if (d.objeto === 'marmol') { const n = d.quieto ? [0, 0] : [6, 24], a = L(3.4); return de(3.4, 3.8, [['el mármol en trozo', [...marmol('vt', -1.65, 1.15, 2.7, false, n[0]), l('nt', [-1.65, 0, 2.8], 'trozo', { tam: 16, peso: 600, dy: -16 })]], ['el mármol en polvo', [...marmol('vp', 1.65, 1.15, 2.7, true, n[1]), l('np', [1.65, 0, 2.8], 'polvo', { tam: 16, peso: 600, dy: -16 })]]]); }
    if (d.objeto === 'frasco') { const r = 0.85, h = 2.6; return de(3.2, 4.3, [['el agua oxigenada', O.frasco('fr', [-1.4, 0, 0], 3.1, { mat: 'tabla', rotulo: 'H₂O₂', tam: 17 })], ['la espuma', [...O.cilindro('va', [1.45, 0, 0], r, h, 0.3), ...O.pon('es', [1.45, 0, 0], Array.from({ length: 46 }, (_, i) => { const t = i / 45, a = i * 2.4, z = h * (0.34 + 0.86 * t), R = (z > h ? r * 1.02 * Math.sqrt(Math.max(0, 1 - ((z - h) / (h * 0.3)) ** 2)) : r * 0.82) * Math.sqrt(((i * 5) % 9 + 1) / 9.5); return M.esfera(`e${i}`, [R * Math.cos(a), R * Math.sin(a), z], 0.17 + (i % 4) * 0.035, undefined, { m: 'papel', sinSombra: true, adentro: z < h, filo: 0.6 }); }))]]]); }
    if (d.objeto === 'gradilla') return de(4, 3.6, [['los tres tubos', [...O.gradilla('gr', [-0.9, 0, 0], 4.2, 0.42, [0.15, 0.4, 0.95].map(c => ({ liquido: 'sulfato', claro: tinte(c) }))), ...[0, 1, 2].map(i => l(`n${i}`, [-0.9 + (i - 1) * 1.4, 0, 3.1], `${i + 1}`, { tam: 17, peso: 700, dy: -10 }))]], ['el cronómetro', O.cronometro('cr', [2.75, -0.3, 0], 0.85, 0.12)]]);
    return null;
  }

  // ---------- el cerro de la energía ----------
  if (d.y && d.y.nombre === 'E') {
    const W = 4.7, X = t => -3.75 + 8.1 * t / d.x.max, H = 4.1, Z = e => H * e / d.y.max, cerros = d.curvas.filter(c => c.puntos.length > 9), otras = d.curvas.filter(c => c.puntos.length <= 9), alta = cerros[0], baja = cerros[1] && ve(cerros[1]) ? cerros[1] : null, P = d.puntos, cima = P[1], fin = P[2], f = baja ? 0.4 : 0.7, yb = -1.1, ya = (baja ? yb : -f) - 0.1;
    const pasa = c => c.puntos.map(([a, b]) => [X(a), Z(b)]);
    const regla = [O.caja('re', X(0) - 0.42, ya, 0, X(0) - 0.2, ya + 0.16, H + 0.1, 'tabla'), ...Array.from({ length: Math.round(d.y.max / d.y.paso) + 1 }, (_, i) => i * d.y.paso).flatMap(e => [O.raya(`rr${e}`, [[X(0) - 0.32, ya - 0.02, Z(e)], [X(0) - 0.2, ya - 0.02, Z(e)]], 'noche', { g: 1.8 }), l(`rn${e}`, [X(0) - 0.42, ya, Z(e)], M.num(e), { tam: 12.5, ancla: 'der', dx: -3 })]), l('rt', [X(0) - 0.4, ya, H + 0.1], [{ t: `${d.y.nombre} (${d.y.unidad})`, c: 'i' }], { tam: 14, dy: -14, ancla: 'izq', dx: -14 })];
    // Dónde va la pelota: arranca con los reactivos, sube a la cumbre y baja a los productos.
    const xs = baja ? baja.puntos : alta.puntos, tope = (a, b) => xs.filter(p => p[0] >= a && p[0] <= b).reduce((m, p) => (p[1] > m[1] ? p : m)), e1 = baja && tope(0, cima.x), e2 = baja && tope(cima.x, d.x.max), en = !baja ? (juega ? 1 : predice ? (q.real ? 9.2 : 1) : [cima.x, cima.x, 12, 12, 12][q.paso || 0]) : predice ? 12 : [e1[0], cima.x, 1, 12, 12][q.paso || 0];
    const r = 0.3, bola = O.pelota('pe', [X(en), baja ? yb + 0.3 : 0, Z(curva(xs, en)) + 0.02], r).map(c => ({ ...c, atras: baja ? -1.2 : 0.4 }));
    const linea = (c, i) => { const [a, b] = c.puntos, largo = c.puntos.length === 2 && c.rotulo; return [M.linea(`c${i}`, c.puntos.map(([t, e]) => [X(t), ya, Z(e)]), c.color || 't', { g: largo ? 3.2 : 1.8, guion: largo ? undefined : [5, 4], halo: largo ? 2 : 0, atras: -3 }), ...(largo ? [M.flecha(`f${i}`, [X(b[0]), ya, Z(a[1] + (b[1] - a[1]) * 0.7)], [X(b[0]), ya, Z(b[1])], c.color, { g: 3.2, atras: -3 }), l(`l${i}`, [X(a[0]), ya, Z((a[1] + b[1]) / 2)], [{ t: c.rotulo, c: c.color }], { tam: 16, peso: 700, ancla: 'izq', dx: 7 })] : [])]; };
    const nivel = (p, i) => l(`p${i}`, [X(p.x), ya, Z(p.y)], p.rotulo, { tam: 16, peso: 700, dy: i === 1 ? (baja ? -20 : Math.abs(en - cima.x) < 0.1 ? -46 : -26) : 15, ancla: i ? undefined : 'izq', dx: i ? 0 : 4 });
    const partes = [['la regla de la energía', regla], ['el cerro', [...O.cerro('ce', [0, 0, 0], pasa(alta), f, { atras: baja ? 4 : 1 }), l('av', [X(d.x.max), ya, 0], 'avance de la reacción', { tam: 13, dy: 13, ancla: 'der' })]], ...(baja ? [['el otro camino', [...O.cerro('cb', [0, yb + 0.3, 0], pasa(baja), 0.3, { mat: 'adobe', techo: 'tabla' }), ...(corte < 2 || predice ? [l('ct', [X(10.6), ya, Z(fin.y)], 'con catalizador', { tam: 15, peso: 600, dy: predice ? -44 : -22 })] : [])]]] : []), ['la pelota', bola], ['las alturas', P.slice(0, 3).map(nivel)], ...otras.filter(ve).map((c, i) => [c.rotulo ? c.rotulo : `la raya ${i + 1}`, linea(c, i)])];
    if (baja && mira && corte >= 2) partes.push(['las especies de cada etapa', [l('io', [X(cima.x), ya, 0], 'IO⁻', { tam: 17, peso: 700, dy: -16 })]]);
    if (baja && mira && q.paso === 2) { const valle = P[3].y, ini = P[0].y; [[e1, ini, 1], [e2, valle, 2]].forEach(([c, desde, n]) => partes.push([`la etapa ${n}`, [M.flecha(`eg${n}`, [X(c[0]), ya, Z(desde)], [X(c[0]), ya, Z(c[1])], 'i', { g: 3.2, atras: -3 }), l(`et${n}`, [X(c[0]), ya, Z(c[1])], [{ t: `${n}: ${M.num(Math.round(c[1] - desde))}`, c: 'i' }], { tam: 16, peso: 700, dy: -14 })]])); }
    const asas = juega ? [['las asas', [M.asa('asa', [X(cima.x), ya, Z(cima.y)], [{ control: 'c', dir: [0, 0, H / d.y.max] }], 'i'), M.asa('asb', [X(fin.x), ya, Z(fin.y)], [{ control: 'p', dir: [0, 0, H / d.y.max] }], 'i')]]] : [];
    return E(W, 5.4, [...partes, ...asas], { vuelca: 0.1, ...(juega ? { dice: 'Jala la cima o los productos', toque: () => null } : {}) });
  }

  // ---------- las dos etapas del agua oxigenada ----------
  if (d.vista === 'etapas') {
    const AT = { H: { el: 'H', r: 5 }, O: { el: 'O', r: 8 }, I: { m: 'noche', r: 10.5 }, Im: { m: 'noche', r: 10.5, carga: '-' } }, ES = { 'H₂O₂': [['O', -6, 0], ['O', 6, 0], ['H', -12, -7], ['H', 12, 7]], 'I⁻': [['Im', 0, 0]], 'IO⁻': [['I', -6, 0], ['O', 8, 0]], 'H₂O': [['O', 0, -2], ['H', -7, 5], ['H', 7, 5]], 'O₂': [['O', -6, 0], ['O', 6, 0]] };
    const W = 4.6, b = L(W, { ...d, especies: ES, atomos: AT }), s = b.u * 1.35, n = d.hasta || 1, filas = d.etapas.slice(0, n), z = i => (n > 1 ? [4.6, 1.95] : [3.2])[i];
    const partes = filas.map((t, i) => { const [izq, der] = t.split(' → ').map(x => x.split(' + ')), pz = [...izq.flatMap((e, j) => (j ? ['+', { e, lado: 'entra' }] : [{ e, lado: 'entra' }])), '→', ...der.flatMap((e, j) => (j ? ['+', { e, lado: 'sale' }] : [{ e, lado: 'sale' }]))], an = pz.map(x => (x === '+' ? 0.45 : x === '→' ? 0.9 : 1.25)), tot = an.reduce((a, c) => a + c, 0), k = Math.min(1.25, 8.7 / tot); let x = -tot * k / 2;
      return [`la etapa ${i + 1}`, [l(`et${i}`, [-W + 0.1, 0, z(i) + 1.5], `Etapa ${i + 1}`, { tam: 15, peso: 600, ancla: 'izq' }), ...pz.flatMap((p, j) => { const cx = x + an[j] * k / 2; x += an[j] * k; if (typeof p === 'string') return p === '+' ? [l(`m${i}${j}`, [cx, 0, z(i)], '+', { tam: 20, peso: 700 })] : [M.flecha(`m${i}${j}`, [cx - 0.32, 0, z(i)], [cx + 0.32, 0, z(i)], 't', { g: 2.6 })]; const es = p.e === d.sigue; return [...b.molecula(`s${i}${j}`, p.e, [cx, 0, z(i)], s, { sinSombra: !i && n > 1 }), l(`n${i}${j}`, [cx, 0, z(i) - 0.55], p.e, { tam: es ? 16 : 14, peso: es ? 700 : 500, dy: 9 }), ...(es ? [b.aroDe(`a${i}${j}`, [cx, -0.3, z(i)], 0.62), l(`d${i}${j}`, [cx, 0, z(i) + 0.66], p.lado, { tam: 15, peso: 700, dy: -6 })] : [])]; })]]; });
    if (n > 1 && d.global) partes.push(['la suma', [l('gl', [0, 0, 0.35], `Global: ${d.global}`, { tam: 16, peso: 600 })]]);
    return E(W, 6.4, partes);
  }

  // ---------- la cosa y su gráfica ----------
  const W = 5.2, a = L(W), sitio = { x0: -0.65, x1: 4.75, z0: 1.05, z1: 5.2 }, g = () => a.grafica(d, sitio), al = -3.35;
  const cifra = (k, x, z, t, c, o) => l(k, [x, -0.8, z], [{ t, c }], Object.assign({ tam: 16, peso: 700 }, o));

  if (q.idea === 'rapidez-pendiente') {
    // Las especies de la predicción: por cada 4 NH₃ que se gastan se forman 6 H₂O.
    const R = { NH3: 4, H2O: 6 }, AT = { H: { el: 'H', r: 4 }, N: { el: 'N', r: 7 }, O: { el: 'O', r: 7 } }, ES = { NH3: [['N', 0, 0], ['H', 0, -7.5], ['H', -7, 4], ['H', 7, 4]], H2O: [['O', 0, -2], ['H', -7, 4], ['H', 7, 4]] };
    const grupo = (b, k, e, x, z, s, col) => Array.from({ length: R[e] }, (_, i) => b.molecula(`${k}${i}`, e, [x + (i % col - (col - 1) / 2) * 24 * s, (i % 2) * 0.12, z + ((Math.ceil(R[e] / col) - 1) / 2 - Math.floor(i / col)) * 24 * s], s)).flat();
    const nh3 = predice ? (d.curvas[0].puntos[0][1] - d.curvas[0].puntos[1][1]) / d.curvas[0].puntos[1][0] : 0.4, h2o = nh3 * R.H2O / R.NH3;
    if (predice) { const b = L(W, { ...d, especies: ES, atomos: AT }), s = b.u * 1.05; return E(W, 6.2, [['el amoniaco', [...grupo(b, 'n', 'NH3', al - 0.2, 4.5, s, 2), cifra('nn', al - 0.2, 3.35, '4 NH₃')]], ['el agua', [...grupo(b, 'h', 'H2O', al - 0.2, 1.95, s, 3), cifra('hn', al - 0.2, 0.85, '6 H₂O')]], ['la gráfica', g().cuerpos]], { vuelca: 0.08 }); }
    if (mira && q.paso >= 2) { const w = 4.4, b = L(w, { ...d, especies: ES, atomos: AT }), s = b.u * 1.35, u = 'mol/(L·min)', junta = q.paso === 3, t = (e, x) => (junta ? `${M.num(x, 1)} / ${R[e]} = ${M.num(x / R[e], 1)}` : M.num(x, 1)); return E(w, 4, [['el amoniaco que se gasta', [...grupo(b, 'n', 'NH3', -2.45, 2.1, s, 2), ...b.pie('np', -2.45, [{ t: '4 NH₃', peso: 700, tam: 17 }, { t: t('NH3', nh3), c: 'f', peso: 700, tam: 17 }, { t: u, c: 'f' }], { y: 0, dy: 0 })]], ['el agua que se forma', [M.flecha('fl', [-0.8, 0, 2.1], [0.1, 0, 2.1], 't', { g: 4 }), ...grupo(b, 'h', 'H2O', 2.2, 2.1, s, 3), ...b.pie('hp', 2.2, [{ t: '6 H₂O', peso: 700, tam: 17 }, { t: t('H2O', h2o), c: 'f', peso: 700, tam: 17 }, { t: u, c: 'f' }], { y: 0, dy: 0 })]]]); }
    const pts = d.puntos.filter(ve).slice(-2), c0 = d.y.max;
    return E(W, 6.2, [...pts.map((p, i) => [`el vaso del minuto ${M.num(p.x)}`, [...vasoColor(`v${i}`, al + (i ? 0.95 : -0.95), 0, 0.78, 2.6, p.y / c0), ...a.pie(`n${i}`, al + (i ? 0.95 : -0.95), [{ t: `${M.num(p.x)} min`, c: 'i', peso: 600 }, { t: M.num(p.y, 2), c: 'o', peso: 700 }], { y: -0.9 })]]), ['la curva del colorante', g().cuerpos], ...(juega ? [['el asa', (h => [M.asa('asa', [h.X(pts[0].x), -0.2, h.Z(pts[0].y)], [{ control: 'a', dir: [h.X(1) - h.X(0), 0, h.Z(curva(d.curvas[0].puntos, Math.min(9, pts[0].x + 1))) - h.Z(pts[0].y)] }], 'i')])(g())]] : [])], { vuelca: 0.08, ...(juega ? { dice: 'Jala el punto por la curva', toque: () => null } : {}) });
  }

  if (q.idea === 'factores-velocidad') {
    // El matraz: 1 unidad de la escena son `cm` centímetros. El globo lleva los mL que da la recta.
    const cm = 5, matraz = (k, x, mL, T, rapidez, h = 2.7) => { const R = Math.max(0.2, Math.cbrt(3 * mL / (4 * PI)) / cm); return [...O.erlenmeyer(k, [x, 0, 0], h, 0.5, { dentro: [...O.piedra('m', [0, 0, 0.04], 0.36).map(c => ({ ...c, adentro: true })), ...burbujas(Math.min(26, Math.round(rapidez * 4)), h * 0.27, 0.6, h * 0.34)] }), ...O.globo(`${k}g`, [x, 0, h * 0.98], R)]; };
    if (juega) { const fin = d.curvas[0].puntos[1], mL = fin[1], rap = mL / d.curvas[1].puntos[1][1]; return E(W, 6.2, [['el matraz y su globo', [...matraz('ma', al + 0.35, mL, v.T, rap), ...a.pie('nm', al + 0.35, [{ t: `${M.num(mL)} mL`, peso: 700 }, `a los ${M.num(fin[0])} min`], { y: -1 })]], ['el termómetro', [...O.termometro('te', [al - 1.35, 0, 0], 3.4, v.T / 50), cifra('tt', al - 1.35, 3.45, `${M.num(v.T)} °C`, 'h', { dy: -10, tam: 15 })]], ['la recta del gas', g().cuerpos]], { vuelca: 0.08 }); }
    if (mira && q.paso >= 3) { const w = 4, b = L(w), base = 20, Ts = [20, 40], mL = T => base * 2 ** ((T - 20) / 10); return E(w, 5.2, Ts.map((T, i) => { const x = i ? 1.75 : -2.1; return [`el matraz a ${T} °C`, [...matraz(`m${i}`, x + 0.3, mL(T), T, mL(T) / base), ...O.termometro(`t${i}`, [x - 1.25, 0, 0], 3.2, T / 50), ...b.pie(`n${i}`, x + 0.1, [{ t: `${T} °C`, c: 'h', peso: 700, tam: 17 }, q.paso > 3 ? { t: `${M.num(mL(T))} mL en 2 min`, peso: 600 } : null], { y: -1.1 })]]; }), { vuelca: 0.12 }); }
    const hay = (d.curvas || []).map(ve), ultima = mira && q.paso === 2 || q.real;
    return E(W, 6.2, [['el mármol en trozo', [...marmol('vt', al - 0.95, 0.78, 2.6, false, hay[1] ? 6 : 0), ...a.pie('nt', al - 0.95, [{ t: 'trozo', peso: 600 }, ultima ? { t: `${M.num(d.curvas[0].puntos.slice(-1)[0][1], 2)} g`, peso: 700 } : null], { y: -0.9 })]], ['el mármol en polvo', [...marmol('vp', al + 0.95, 0.78, 2.6, true, hay[0] ? 24 : 0), ...a.pie('np', al + 0.95, [{ t: 'polvo', peso: 600 }, ultima ? { t: `${M.num(d.curvas[0].puntos.slice(-1)[0][1], 2)} g`, peso: 700 } : null], { y: -0.9 })]], ['la gráfica del CO₂', g().cuerpos]], { vuelca: 0.08 });
  }

  if (q.idea === 'orden-reaccion') {
    const P = d.puntos.filter(ve), r = 0.36, tubo = c => ({ liquido: 'sulfato', claro: tinte(c / 0.4) });
    if (mira) { const TA = [0.1, 0.2, 0.1], TB = [0.1, 0.1, 0.2], ancho = 3.3; return E(W, 6.2, [['los tubos', [...O.gradilla('gr', [al - 0.15, 0, 0], ancho, r, TA.map((c, i) => (i < P.length ? tubo(c) : { lleno: 0 }))), ...TA.flatMap((c, i) => { const x = al - 0.15 + (i - 1) * ancho / 3; return [l(`t${i}`, [x, 0, r * 7.4], `${i + 1}`, { tam: 17, peso: 700, dy: -9 })]; }), ...a.pie('ny', al - 0.15, [['[A]', TA], ['[B]', TB]].map(([t, c]) => ({ t: `${t}:  ${c.slice(0, P.length).map(z => M.num(z, 1)).join('   ')}`, c: 'o', peso: 600 })), { y: -0.9 })]], ['la gráfica', g().cuerpos]], { vuelca: 0.08 }); }
    const n = predice ? 'B' : 'A', ancho = 2.7, G = g();
    return E(W, 6.2, [['los dos tubos', [...O.gradilla('gr', [al, 0, 0], ancho, 0.42, P.map(p => tubo(p.x))), ...a.pie('ny', al, [{ t: `[${n}] en mol/L` }], { y: -0.9, dy: 36 }), ...P.flatMap((p, i) => a.pie(`n${i}`, al + (i - 0.5) * ancho / 2, [{ t: M.num(p.x, predice ? 1 : 2), c: 'o', peso: 700, tam: 16 }], { y: -0.9 }))]], ['la gráfica', G.cuerpos], ...(juega ? [['el asa', [M.asa('asa', [G.X(P[1].x), -0.2, G.Z(P[1].y)], [{ control: 'a', dir: [G.X(1) - G.X(0), 0, G.Z(2 * P[1].y / P[1].x) - G.Z(0)] }], 'o')]]] : [])], { vuelca: 0.08, ...(juega ? { dice: 'Jala el punto violeta', toque: () => null } : {}) });
  }

  if (q.idea === 'vida-media') {
    if (mira && q.paso >= 2) { const w = 4.6, b = L(w), X = i => (i - 1.5) * 2.25; return E(w, 4, [0, 1, 2, 3].map(i => [i ? `${i} vidas medias` : 'el inicio', [...vasoColor(`v${i}`, X(i), 0, 0.82, 2.5, 2 ** -i), ...b.pie(`n${i}`, X(i), [{ t: i ? `[A]₀ / ${2 ** i}` : '[A]₀', c: 'o', peso: 700, tam: 16 }], { y: -0.95 }), ...(i ? [M.linea(`s${i}`, Array.from({ length: 13 }, (_, j) => [X(i - 1) + 2.25 * j / 12, 0, 2.75 + 0.55 * Math.sin(PI * j / 12)]), 'i', { g: 2.6, halo: 0 }), l(`t${i}`, [X(i) - 1.125, 0, 3.3], [{ t: q.paso === 2 ? '20 min' : 't₁/₂', c: 'i' }], { tam: 15, peso: 700, dy: -11 })] : [])]])); }
    const pts = d.puntos.filter(ve), p = pts[pts.length - 1], G = g();
    return E(W, 6.2, [['el vaso', [...vasoColor('va', al - 0.8, 0, 0.95, 2.8, p.y / d.y.max), ...a.pie('nv', al - 0.8, [{ t: `${M.num(p.y, 2)} mol/L`, c: 'o', peso: 700 }], { y: -1.1 })]], ['el cronómetro', [...O.cronometro('cr', [al + 1.2, -0.2, 0], 0.62, p.x / 60), ...a.pie('nc', al + 1.25, [{ t: `${M.num(p.x)} min`, c: 'i', peso: 700 }], { y: -1.1 })]], ['la gráfica', G.cuerpos], ...(juega ? [['el asa', [M.asa('asa', [G.X(p.x), -0.2, G.Z(p.y)], [{ control: 't', dir: [G.X(1) - G.X(0), 0, (G.Z(p.y / 2) - G.Z(p.y)) / 14] }], 'i')]]] : [])], { vuelca: 0.08, ...(juega ? { dice: 'Jala el punto por la curva', toque: () => null } : {}) });
  }
  return null;
});
