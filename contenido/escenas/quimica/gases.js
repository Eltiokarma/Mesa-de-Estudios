/*
 * Gases en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de las piezas quim-gases, quim-particulas,
 * ejes y quim-cadena (contenido/teoria/quimica/gases.js) y pone en la mesa la cosa: la llanta con su inflador, la jeringa, el
 * globo, el tanque de buceo.
 * Qué dice la profundidad: que un gas llena todo su recipiente, también hacia el fondo. El tamaño de cada globo y la altura de
 * cada émbolo son su volumen, a escala; la pelota de fútbol está para comparar.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['quimica.gases'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l } = M, d = q.datos || {}, corte = (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', juega = q.momento === 'juega', v = q.valores || {}, O = M.cosas;
  const E = (W, alto, partes, o) => ({ ...M.actos(partes), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.15, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o }), L = (W, x) => lab()(M, x || d, W, corte);
  const nums = t => (String(t).match(/\d+(,\d+)?/g) || []).map(x => +x.replace(',', '.')), R_ATM = 0.082;
  // Las moléculas de la gráfica de Graham y de la jeringa que acompaña a la recta: sus datos traen curvas y no especies.
  const AT = { N: { el: 'N', r: 5 }, O: { el: 'O', r: 5 }, He: { el: 'He', r: 5 }, H: { el: 'H', r: 4 }, C: { el: 'C', r: 6 }, S: { el: 'S', r: 7 } };
  const ES = { H2: [['H', -4, 0], ['H', 4, 0]], He: [['He', 0, 0]], CH4: [['C', 0, 0], ['H', -7, -5], ['H', 7, -5], ['H', -7, 5], ['H', 7, 5]], NH3: [['N', 0, 0], ['H', -7, 3], ['H', 7, 3], ['H', 0, -7]], N2: [['N', -5, 0], ['N', 5, 0]], O2: [['O', -5, 0], ['O', 5, 0]], CO2: [['C', 0, 0], ['O', -9, 0], ['O', 9, 0]], SO2: [['S', 0, 0], ['O', -8, 5], ['O', 8, 5]] };
  // El radio, en cm, de un globo que guarda V litros; y la pelota número 5, para comparar: 22 cm de lado a lado.
  const radio = V => Math.cbrt(750 * V / Math.PI), PELOTA = 11, vPelota = 4 / 3 * Math.PI * PELOTA ** 3 / 1000;
  const mide = (k, x, z, c, t, o) => l(k, [x, -0.5, z], [{ t, c }], Object.assign({ tam: 16, peso: 600 }, o));

  // ---------- la cosa de «Lee» ----------
  if (d.vista === 'objeto') {
    const de = (W, alto, partes, o) => { const a = L(W); return E(W, alto, [...partes, ['nombre', a.pie('nb', 0, a.dos(d.nombre, 40), { y: -1, dy: 18 })]], o); };
    if (d.objeto === 'llanta') return de(3.4, 4, [['la llanta', O.rueda('ru', [-1.1, 0, 0], 1.95)], ['el inflador', O.inflador('nf', [2.1, -0.5, 0], 2.7, 0.9, [-2.1, 0.3, 0.55])], ['el manómetro', O.manometro('ma', [2.3, 0, 3.4], 0.62, 0.45)]]);
    if (d.objeto === 'jeringa') return de(2.7, 4.3, [['la jeringa', O.jeringa('je', [0, 0, 0], 0.58, 2.7, 0.72)]]);
    if (d.objeto === 'pelota') return de(3, 3.7, [['la cancha', [O.torno('ps', 0, 0, -0.02, [[2.7, 0], [2.7, 0.06]], 'pasto', { junto: 'ps' })]], ['la pelota', O.pelota('pe', [-0.6, 0, 0.05], 1.45)], ['el inflador', O.inflador('nf', [1.9, -0.3, 0.05], 2.3, 0.7)]]);
    if (d.objeto === 'buceo') return de(3, 3.9, [['el tanque', O.tanque('ta', [-1, 0, 0], 3.9, { txt: d.etiqueta })]]);
    if (d.objeto === 'globo') return de(2.8, 4.2, [['el globo', [...O.globo('gl', [0, 0, 1.35], 1.25, { cuerda: 1.3 }), l('gt', [0, -1.3, 2.75], d.etiqueta || '', { tam: 20, peso: 700 })]], ['el amarre', O.piedra('pi', [0, 0, 0], 0.3)]]);
    if (d.objeto === 'botella') return de(3, 4.4, [['la botella', O.botella('bo', [-0.8, 0, 0], 2.3, { r: 0.62, liquido: 'vinagre', lleno: 0.6, rotulo: 'vinagre' })], ['el globo', O.globo('gl', [-0.8, 0, 2.3], 0.95)], ['el bicarbonato', O.bolsa('bi', [1.5, -0.2, 0], 1.5, 1.4, 'sal', { rotulo: 'bicarbonato', tam: 11 })]]);
    return null;
  }

  // ---------- la llanta ----------
  if (q.idea === 'presion-temperatura' && d.cajas) {
    if (juega) {
      const W = 4.7, a = L(W), c = d.cajas[0], [Pa, Pm] = nums(c.rotulo), k = Math.round(v.k || 0);
      return E(W, 5.8, [['la llanta', [...O.rueda('ru', [-3.05, 0, 0], 1.6), ...a.pie('nb', -2.7, [{ t: c.titulo.split(', ')[1], peso: 600 }, { t: `${M.num(Pa)} atm adentro` }], { y: -0.6 })]], ['el inflador', O.inflador('nf', [-0.55, -0.7, 0], 2.1, k % 2 ? 0.15 : 0.95, [-2.2, 0.2, 0.55])], ['el manómetro', [...O.manometro('ma', [-3.6, 0, 4.7], 0.85, Pm / 4), mide('mt', -2.6, 4.7, 'o', `${M.num(Pm)} atm`, { ancla: 'izq', tam: 15 })]], ['la lupa', a.lupa('lu', [2.3, 0, 2.75], 2.25, [-3, -0.3, 0.2], c, a.u * (a.vivas(c).length > 10 ? 0.95 : 1.25))]]);
    }
    // La misma llanta antes y después de la noche, con su termómetro.
    const W = 5, CW = 4.9, a = L(W), cs = d.cajas; return E(W, 6, cs.flatMap((c, i) => { const x = (i - 0.5) * CW, K = nums(c.titulo)[0], hay = a.vivas(c).length; return [[`la llanta ${c.titulo.toLowerCase()}`, [...O.rueda(`r${i}`, [x - 0.35, 0, 0], 1.12), ...O.termometro(`t${i}`, [x + 1.6, -0.2, 0], 2.05, (K - 233) / 80), mide(`k${i}`, x + 1.7, 2.1, 'h', `${M.num(K - 273)} °C`, { tam: 14, dy: -8 }), ...(i ? [0, 1, 2, 3].map(j => ({ ...O.hielo(`h${j}`, [x - 1.5 + j * 0.42 + (j > 1 ? 1.1 : 0), -0.9 - (j % 2) * 0.25, 0], [0.32, 0.32, 0.3], { claro: 0.55, g: j * 23 })[0] })) : []), ...a.pie(`n${i}`, x, [{ t: c.titulo, peso: 600 }, c.rotulo], { y: -1.1 })]], [`la lupa ${i + 1}`, hay ? a.lupa(`z${i}`, [x, 0, 4.25], 1.76, [x - 0.35, -0.3, 0.16], c, a.u * 0.98, { mango: false }) : a.lupa(`z${i}`, [x, 0, 4.25], 1.76, [x - 0.35, -0.3, 0.16], null, a.u, { mango: false })]]; }));
  }

  // ---------- la jeringa ----------
  const jeringa = (a, k, x, r, h, c, s, o = {}) => O.jeringa(k, [x, 0, 0], r, h, c.nivel, { tallo: 0.16, dentro: a.dentro(c, s, { r: r * 0.92, z0: 0.02, z1: h * c.nivel }), ...o });
  const frio = (x, r) => [0, 1, 2, 3, 4].flatMap(j => O.hielo(`f${j}`, [x + r * 1.5 * Math.cos(3.5 + j * 0.62), r * 1.35 * Math.sin(3.5 + j * 0.62), 0], [0.4, 0.4, 0.36], { claro: 0.55, g: j * 31 }));
  if (q.idea === 'una-condicion' && d.cajas) {
    if (juega) {
      const W = 4.5, a = L(W), c = d.cajas[0], T = nums(c.titulo)[0], [V, P] = nums(c.rotulo), r = 1.35, h = 3.7, x = -0.5, z = h * 0.1 + h * c.nivel;
      return E(W, 5.7, [['la jeringa', [...jeringa(a, 'je', x, r, h, c, a.u), mide('vt', x + r * 1.1, z, 'i', `${M.num(V)} L`, { ancla: 'izq', dx: 8 }), M.asa('asa', [x, -r * 0.95, z], [{ control: 'v', dir: [0, 0, h / 4] }], 'i')]], ['el termómetro', [...O.termometro('te', [-3.5, 0, 0], 4.3, (T - 150) / 300), mide('tt', -3.5, 4.45, 'h', `${M.num(T)} K`, { dy: -10 })]], ['el manómetro', [O.raya('mg', O.curva([[x, -0.2, 0.12], [1.4, -0.5, 0.05], [2.9, 0, 0.5], [3.15, 0.1, 1.3]]), 'carbon', { g: 4, junto: 'mg' }), ...O.manometro('ma', [3.15, 0, 2.1], 0.95, P / 4), mide('pt', 3.15, 1.1, 'o', `${M.num(P)} atm`, { dy: 14 })]]], { dice: 'Jala el émbolo, o usa − y +.', toque: () => null });
    }
    const W = 4.3, a = L(W), h = 4, r = 1.15, cs = d.cajas, N = cs.length, X = i => (i - (N - 1) / 2) * 4.2, z0 = h * 0.1 + h * cs[0].nivel;
    return E(W, 5.4, [...cs.map((c, i) => [`la jeringa ${c.titulo.toLowerCase()}`, [...jeringa(a, `j${i}`, X(i), r, h, c, a.u * 0.95), ...(i ? frio(X(i), r) : []), ...a.pie(`n${i}`, X(i), [{ t: c.titulo, c: 'h', peso: 600 }, { t: c.rotulo, c: 'i', peso: 600 }], { y: -1.7, tam: 15 })]]), ...(N > 1 ? [['la altura de antes', [M.linea('al', [[X(0) + r, -0.3, z0], [X(1) + r * 1.1, -0.3, z0]], 'i', { g: 2, guion: [5, 4], halo: 0, atras: -2 })]]] : [])]);
  }
  if (q.idea === 'una-condicion' && d.puntos) {
    const W = 5, a = L(W), g = a.grafica(d, { x0: -0.35, x1: 4.55, z0: 1.05, z1: 5.2 }), P = d.puntos.filter(a.ve).pop() || d.puntos[0], c = { nivel: P.y / 80, particulas: [{ e: 'N2', n: 6 }, { e: 'O2', n: 2 }] }, b = L(W, { ...d, especies: ES, atomos: AT });
    return E(W, 5.9, [['la jeringa', [...jeringa(b, 'je', -3.5, 1.05, 3.9, c, a.u * 0.82), ...(P.x < 300 ? frio(-3.5, 1.05) : []), ...a.pie('nb', -3.5, [{ t: `${M.num(P.x)} K`, c: 'h', peso: 600 }, { t: `${M.num(P.y)} mL`, c: 'i', peso: 600 }], { y: -1.4 })]], ['la recta', g.cuerpos]], { vuelca: 0.1 });
  }

  // ---------- un mol, a escala: 1 unidad de la escena son `cm` centímetros ----------
  if (q.idea === 'ecuacion-estado') {
    if (juega) {
      const W = 4.7, a = L(W), c = d.cajas[0], T = nums(c.titulo)[1], [P, V] = nums(c.rotulo), cm = 13.5, H = 4.4, r = Math.sqrt(V / c.nivel * 1000 / Math.PI / (H * cm)) / cm, x = -0.7, z = H * 0.1 + H * c.nivel;
      return E(W, 5.9, [['el cilindro', [...jeringa(a, 'je', x, r, H, c, a.u, { tallo: 0.12 }), mide('vt', x + r * 1.08, z, 'i', `${M.num(V)} L`, { ancla: 'izq', dx: 6 }), ...a.pie('nb', x, [{ t: '1 mol de gas', peso: 600 }], { y: -1.5 })]], ['el termómetro', [...O.termometro('te', [-3.8, 0, 0], 4.2, (T - 233) / 180), mide('tt', -3.8, 4.35, 'h', `${M.num(T)} K`, { dy: -10, tam: 15 })]], ['el manómetro', [...O.manometro('ma', [3.3, 0, 4.3], 0.85, P / 2.5), mide('pt', 3.3, 3.4, 'o', `${M.num(P)} atm`, { dy: 14, tam: 15 })]], ['la pelota', [...O.pelota('pe', [3.3, -0.3, 0], PELOTA / cm), ...a.pie('np', 3.3, [`pelota: ${M.num(vPelota, 1)} L`], { y: -1.1, tam: 13 })]]]);
    }
    const cm = 10, z = 0.35;
    if (mira && q.paso === 2) {
      const W = 4.4, a = L(W); return E(W, 4.6, [...[273, 300].map((T, i) => { const V = R_ATM * T, Rg = radio(V) / cm, x = i ? 2.15 : -2.15; return [`un mol a ${T} K`, [...O.globo(`g${i}`, [x, 0, z], Rg), l(`w${i}`, [x, -Rg * 1.02, z + Rg * 1.12], [{ t: `${M.num(V, 1)} L`, c: 'i' }], { tam: 20, peso: 700 }), ...a.pie(`n${i}`, x, [{ t: '1 mol', c: 'f', peso: 600 }, { t: `a ${T} K`, c: 'h' }], { y: -0.6 })]]; })]);
    }
    const W = 4.4, a = L(W), cs = d.cajas, V = 0.5 * R_ATM * 300, Rg = radio(V) / cm * 1.22, suelta = mira && q.paso === 3;
    return E(W, suelta ? 5.9 : 4.6, cs.map((c, i) => { const x = i ? 2.15 : -2.15, hay = a.vivas(c).length, alza = suelta && !i ? 2.1 : z; return [`el globo con ${c.titulo.split(' ').pop()}`, [...O.globo(`g${i}`, [x, 0, alza], Rg, { hueco: !hay, cuerda: suelta && !i ? 1.9 : 0, dentro: hay ? a.dentro(c, a.u * 1.15, { bola: Rg * 0.9, z: 0 }) : [] }), ...(hay ? [] : [l(`p${i}`, [x, -Rg, alza + Rg * 1.1], c.rotulo, { tam: 22, peso: 700 })]), ...a.pie(`n${i}`, x, [{ t: c.titulo, peso: 600 }, suelta ? { t: `${M.num(nums(c.titulo)[0] / V, 2)} g/L`, peso: 600 } : mira && q.paso === 1 ? { t: `${M.num(V, 1)} L`, c: 'i', peso: 600 } : hay ? { t: c.rotulo, c: 'f', peso: 600 } : null], { y: -0.8 })]]; }), suelta ? { aire: 4 } : {});
  }

  // ---------- la caja rígida con su manómetro ----------
  if (q.idea === 'presiones-parciales') {
    const c = d.cajas[0];
    if (mira && q.paso === 4) {
      // Amagat: cada gas solo, a la misma P y T, ocupa su parte del total.
      const W = 5.2, a = L(W), cu = c.cuenta.map(x => ({ e: x.e, t: x.texto.split(' ')[0], n: c.particulas.filter(p => p.e === x.e).reduce((m, p) => m + (p.n === undefined ? 1 : p.n), 0) })), T = cu.reduce((m, g) => m + g.n, 0), R = 1.62, G = [['Mezcla', 'V', cu, 1, -3.5], ...cu.map((g, i) => [g.t, `${M.num(g.n / T, 1)} V`, [g], g.n / T, [-0.25, 2.15, 4.2][i]])];
      return E(W, 4.7, G.map(([t, w, ps, f, x], i) => { const Rg = R * Math.cbrt(f), pq = ps.map(p => ({ e: p.e, n: p.n })); return [t, [...O.globo(`g${i}`, [x, 0, 0.35], Rg, { dentro: a.dentro({ particulas: pq }, a.u * 0.9, { bola: Rg * 0.9, z: 0 }) }), ...a.pie(`n${i}`, x, [{ t, peso: 600 }, { t: w, c: 'i', peso: 600 }], { y: -0.8 })]]; }));
    }
    const W = 4.5, a = L(W), P = (c.cuenta || []).filter(a.ve).reduce((s, x) => s + nums(x.texto).pop(), 0), w = 3.3, f = 1, h = 3.5;
    return E(W, 6, [['la caja', [...O.pon('cx', [-0.2, 0, 0], [O.caja('p', -w, -f, 0, w, f, 0.14, 'acero', { adentro: true, atras: 60 }), ...a.dentro(c, a.u * 1.2, { w: w * 0.94, f: f * 0.55, z0: 0.35, z1: h - 0.25 }), O.caja('v', -w * 0.97, -f * 0.95, 0.14, w * 0.97, f * 0.95, h, 'vidrio', { vidrio: 0.14 }), O.caja('t', -w, -f, h, w, f, h + 0.16, 'acero'), O.palo('c', [0, 0, h + 0.16], [0, 0, h + 0.5], 0.13, 'bronce')]), ...a.clave('ck', -0.2, c.cuenta, 0, { dy: 24, y: -1.2 })]], ['el manómetro', [...O.manometro('ma', [-0.2, 0, h + 1.4], 0.95, P / 1.6), mide('pt', 0.95, h + 1.4, 'o', `Total: ${M.num(P)} atm`, { ancla: 'izq' })]]]);
  }

  // ---------- Graham ----------
  if (q.idea === 'graham') {
    const ID = { 2: 'H2', 4: 'He', 16: 'CH4', 17: 'NH3', 28: 'N2', 32: 'O2', 44: 'CO2', 64: 'SO2' }, sub = t => t.replace(/\d/g, x => '₀₁₂₃₄₅₆₇₈₉'[x]);
    if (d.curvas) {
      // La gráfica y, delante, la carrera: en el mismo rato, cada molécula avanza según su rapidez.
      const W = 5, b = L(W, { ...d, especies: ES, atomos: AT }), g = b.grafica(d, { x0: -3.9, x1: 4.6, z0: 2.75, z1: 5.8 }), x0 = -3.9, uno = 8 / 4;
      return E(W, 6.5, [['la curva', g.cuerpos], ...d.puntos.map((p, i) => { const z = 1.35 - i * 0.85, x = x0 + p.y * uno, t = ID[p.x]; return [`gas ${i ? 'B' : 'A'}`, [M.vara(`tu${i}`, [x0, -0.6, z], [x0 + 8.4, -0.6, z], 0.3, undefined, { m: 'vidrio', vidrio: 0.18, junto: `tu${i}`, sinSombra: true }), M.linea(`ra${i}`, [[x0, -0.9, z], [x - 0.3, -0.9, z]], 'd', { g: 3, halo: 0, atras: -1 }), ...b.molecula(`mo${i}`, t, [x, -0.9, z], b.u * 1.05, { atras: -2 }), l(`nt${i}`, [x0 - 0.35, -0.9, z], sub(t), { tam: 14, ancla: 'der', peso: 600 }), l(`vt${i}`, [x, -0.9, z], [{ t: M.num(p.y, 2), c: 'd' }], { tam: 14, ancla: p.y > 3.2 ? 'der' : 'izq', dx: p.y > 3.2 ? -20 : 20, peso: 600 })]]; })], { vuelca: 0.08, aire: 4 });
    }
    // El tubo de un metro, con un globo de cada gas en sus puntas.
    const W = 5.2, b = L(W, { ...d, especies: ES, atomos: AT }), x0 = -3, x1 = 3, zt = 2, X = f => x0 + (x1 - x0) * f, cm = nums(d.largo)[0], sabe = d.marca !== undefined && b.ve(d), rv = mira ? corte : sabe ? 3 : 0, f = Number.isFinite(d.marca) ? d.marca : 0.5, partes = 5;
    if (mira && q.paso === 3) { const a = b; return E(4.2, 4.6, [[d.izq, 1, -2], [d.der, 4, 2]].map(([t, n, x], i) => [t, [...O.manometro(`cr${i}`, [x, 0, 2.6], 1.45, n * 0.2, { c: 't' }), O.palo(`cb${i}`, [x, 0, 4.05], [x, 0, 4.35], 0.16, 'acero', { junto: `cb${i}` }), l(`ct${i}`, [x, -0.3, 1.75], n === 1 ? 't' : `${n} t`, { tam: 20, peso: 700 }), ...a.pie(`n${i}`, x, [{ t: `${t} tarda`, peso: 600 }], { y: -0.4 })]])); }
    const lado = (k, s, t) => [...O.globo(`g${k}`, [s * 4.05, 0, zt - 0.95], 0.95).map(c => ({ ...c })), l(`w${k}`, [s * 4.05, -1, zt + 0.12], t, { tam: 18, peso: 700 })];
    return E(W, 4.4, [['los globos', [...lado('a', -1, d.izq), ...lado('b', 1, d.der)]], ['el tubo', [...[-2, 2].map((x, i) => O.palo(`so${i}`, [x, 0.3, 0], [x, 0.3, zt], 0.09, 'hierro', { junto: `so${i}` })), M.vara('tu', [x0 - 0.05, 0, zt], [x1 + 0.05, 0, zt], 0.36, undefined, { m: 'vidrio', vidrio: 0.2, sinSombra: true }), ...O.pon('re', [0, -0.9, 0], [O.caja('t', x0 - 0.12, -0.3, 0, x1 + 0.12, 0.3, 0.12, 'madera'), ...Array.from({ length: 11 }, (_, i) => O.raya(`r${i}`, [[X(i / 10), -0.3, 0.13], [X(i / 10), i % 2 ? -0.12 : 0.05, 0.13]], 'noche', { g: 1.4 }))]), ...[0, 0.2, 0.4, 0.6, 0.8, 1].map((t, i) => l(`rl${i}`, [X(t), -1.25, 0], i === 5 ? d.largo : M.num(cm * t), { tam: 13.5, dy: 13 }))]],
      ['las moléculas', [...b.molecula('ha', 'H2', [X(rv >= 3 ? f - 0.05 : rv ? 0.2 : 0.04), -0.4, zt], b.u * 1.15, { atras: -2 }), ...b.molecula('ob', 'O2', [X(rv >= 3 ? f + 0.05 : rv ? 0.95 : 0.96), -0.4, zt], b.u * 1.15, { atras: -2 }), ...(rv === 1 || rv === 2 ? [M.flecha('fa', [X(0.24), -0.5, zt + 0.8], [X(0.24) + 2.4, -0.5, zt + 0.8], 'd', { g: 0.1 }), l('fat', [X(0.24) + 1.2, -0.5, zt + 0.8], [{ t: '4', c: 'd' }], { tam: 17, dy: -14, peso: 700 }), M.flecha('fb', [X(0.95), -0.5, zt + 0.8], [X(0.95) - 0.6, -0.5, zt + 0.8], 'd', { g: 0.1 }), l('fbt', [X(0.95) - 0.3, -0.5, zt + 0.8], [{ t: '1', c: 'd' }], { tam: 17, dy: -14, peso: 700 })] : [])]],
      ['las partes', rv >= 2 ? Array.from({ length: partes + 1 }, (_, i) => M.linea(`pa${i}`, [[X(i / partes), -0.42, zt - 0.4], [X(i / partes), -0.42, zt + 0.4]], 't', { g: 1.6, halo: 0, atras: -1 })) : []],
      ['el encuentro', sabe || rv >= 3 ? [...M.cota('ce', [x0, -0.6, zt + 0.95], [X(f), -0.6, zt + 0.95], d.rotuloMarca, 'd', { dy: -13 }), M.linea('cl', [[X(f), -0.6, zt + 0.95], [X(f), -0.6, zt - 0.42]], 'd', { g: 2, guion: [4, 3], halo: 0 }), l('cr', [(X(f) + x1) / 2, -0.6, zt + 0.95], [{ t: `${M.num(cm * (1 - f))} cm`, c: 'd' }], { tam: 14, dy: -13 })] : []]]);
  }

  // ---------- el gas de una reacción ----------
  if (d.columnas) {
    const N = d.columnas[0].nodos, a = L(4.6), monte = (g, cm) => Math.cbrt(g / 1.1 * 3 / Math.PI / 0.62) / cm;   // el montón, a escala: cono de 0,62 de alto por radio
    if (juega) {
      const cm = 9, g = v.g || nums(N[0].texto)[0], V = nums(N[3].texto).slice(-1)[0], n = nums(N[2].texto).slice(-1)[0], Rg = radio(V) / cm, r = monte(g, cm) * 1.6, x = 1.3, hb = 2.2;
      return E(4.6, 5.9, [['el bicarbonato', [...O.pon('pl', [-2.7, -0.2, 0], [...O.plato('p', [0, 0, 0], 1.25), ...O.monton('m', [0, 0, 0.06], r, r * 0.62, 'sal')]), ...a.pie('nb', -2.7, [{ t: N[0].texto, peso: 600 }, { t: `${M.num(n)} mol`, c: 'f', peso: 600 }], { y: -1.2 })]], ['la flecha', [M.flecha('fl', [-1.1, -0.4, 0.75], [0.2, -0.4, 0.75], 't', { g: 0.1 }), l('ft', [-0.45, -0.4, 0.75], '1 : 1', { tam: 15, dy: -14 })]], ['la botella', O.botella('bo', [x, 0, 0], hb, { r: 0.6, liquido: 'vinagre', lleno: 0.5 })], ['el globo', [...O.globo('gl', [x, 0, hb + 0.05], Rg), l('gt', [x + Rg, -0.4, hb + Rg * 1.12], [{ t: `${M.num(V)} L`, c: 'i' }], { tam: 18, peso: 700, ancla: 'izq', dx: 6 }), ...a.pie('ng', x, [{ t: `${M.num(n)} mol de CO₂`, c: 'f', peso: 600 }, N[3].texto.replace(/: [\d,]+ L de CO₂$/, '')], { y: -0.8 })]], ['la condición', [l('co', [-4.4, 0, 5.4], a.dos(d.columnas[0].titulo, 16)[0], { tam: 14, ancla: 'izq' }), l('cp', [-4.4, 0, 5.4], a.dos(d.columnas[0].titulo, 16)[1] || '', { tam: 14, ancla: 'izq', dy: 17 })].filter(c => c.partes[0].t)]]);
    }
    const cm = 14.5, vis = N.filter(a.ve), ult = vis[vis.length - 1], V = nums(ult.texto).slice(-1)[0], esV = ult.color === 'i' && V && !/\?/.test(ult.texto), nO = vis.find(x => x.color === 'f'), cond = N.find(x => /normales/.test(x.texto)), Rg = radio(esV ? (/normales/.test(ult.texto) ? nums(ult.texto)[0] : V) : 67.2) / cm * 1.05, litros = esV ? (/normales/.test(ult.texto) ? nums(ult.texto).find(x => x > 3) : V) : null, r = monte(2 * 122.5, cm) * 1.5, x = 1.75;
    return E(4.6, 5.6, [['el clorato', [...O.pon('pl', [-2.6, -0.2, 0], [...O.plato('p', [0, 0, 0], 1.3), ...O.monton('m', [0, 0, 0.06], r, r * 0.62, 'sal')]), ...a.pie('nb', -2.6, [{ t: N[0].texto, peso: 600 }], { y: -1.2 })]], ['la flecha', [M.flecha('fl', [-1.9, -0.4, 1.75], [-0.5, -0.4, 1.75], 't', { g: 0.1 })]], ['el globo', [...O.globo('gl', [x, 0, 0.4], Rg, { hueco: !esV }), l('gt', [x, -Rg, 0.4 + Rg * 1.12], [{ t: litros ? `${M.num(litros)} L` : '? L', c: 'i' }], { tam: 22, peso: 700 }), ...a.pie('ng', x, [{ t: nO && !/\?/.test(nO.texto) ? `${M.num(nums(nO.texto).pop())} mol de O₂` : '? mol de O₂', c: 'f', peso: 600 }, esV || !mira ? (/27/.test(ult.texto) ? '27 °C y 1 atm' : 'condiciones normales') : null], { y: -0.8 })]], ['la reacción', [l('co', [-4.4, 0, 5.2], d.columnas[0].titulo, { tam: 15, ancla: 'izq', peso: 600 })]], ['la pelota', [...O.pelota('pe', [-0.2, -1.1, 0], PELOTA / cm)]]]);
  }
  return null;
});
