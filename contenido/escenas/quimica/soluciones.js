/*
 * Soluciones y coloides en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de las piezas
 * quim-soluciones, quim-particulas y ejes (contenido/teoria/quimica/soluciones.js) y pone en la mesa la cosa: los vasos, el
 * frasco en la balanza, el suero, el matraz, la jarra de jarabe, la bureta.
 * Qué dice la profundidad: que lo disuelto está repartido en todo el líquido, no pintado en una cara. El nivel de cada vaso
 * es su volumen, así que las mismas bolitas en más agua quedan de verdad más separadas.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['quimica.soluciones'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l } = M, d = q.datos || {}, corte = (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', juega = q.momento === 'juega', v = q.valores || {}, O = M.cosas;
  const E = (W, alto, partes, o) => ({ ...M.actos(partes), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.17, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o }), L = W => lab()(M, d, W, corte);

  // El frasco tapado en la balanza de cocina; el sobre de azúcar, al lado.
  const balanza = (x, w, { lectura, contenido, sobre }) => { const h = w * 0.5, r = w * 0.27, nivel = 0.72; return [...O.balanzaCocina('ba', [x, 0, 0], w, lectura, { tam: 16, c: 't', encima: O.cilindro('fr', [0, 0, w * 0.46], r, h, nivel, { tapa: true, claro: 0.6, dentro: contenido === 'granos' ? [O.torno('g', 0, 0, 0, [[r * 0.8, h * 0.02], [0, h * 0.2]], 'azucar')] : [] }) }), ...(sobre ? O.bolsa('sb', [x + w * 0.82, -0.3, 0], w * 0.32, w * 0.34, 'azucar', { rotulo: sobre, tam: 13 }) : [])]; };
  // Cuánto sólido queda en el fondo: un montón cuyo volumen sigue a los gramos.
  const fondo = (k, x, g, R, mat = 'sal') => { if (g < 0.05) return []; const r = Math.min(R * 0.86, 0.23 * Math.cbrt(g)), h = r * 0.62 * Math.max(1, (0.23 * Math.cbrt(g) / (R * 0.86)) ** 3); return O.pon(k, [x, 0, 0.07], [O.torno('m', 0, 0, 0, [[r, 0], [r * 0.8, h * 0.4], [r * 0.4, h * 0.86], [0, h]], mat, { g: 1.2, adentro: true }), ...Array.from({ length: Math.min(12, 3 + Math.round(g / 6)) }, (_, i) => { const a = i * 2.4, b = r * (0.25 + 0.6 * ((i * 7) % 5) / 5), t = 0.045; return O.caja(`c${i}`, b * Math.cos(a) - t, b * Math.sin(a) - t, h * (1 - b / r) * 0.96, b * Math.cos(a) + t, b * Math.sin(a) + t, h * (1 - b / r) * 0.96 + 2 * t, 'papel', { g: 0.7, sinSombra: true, adentro: true }); })]); };

  // ---------- quim-soluciones ----------
  if (d.vista === 'objeto') {
    if (d.objeto === 'vasos') { const a = L(4.4), n = [['agua', 'con sal'], ['leche', 'leche'], ['turbia', 'agua de río']]; return E(4.4, 4.6, [...n.map(([m, t], i) => [t, [...O.vaso(`v${i}`, [(i - 1) * 2.95, 0, 0], 4.1, { r: 1.32, liquido: m, lleno: 0.82 }), ...(m === 'turbia' ? [0, 1, 2, 3, 4, 5, 6, 7].map(j => M.esfera(`t${j}`, [2.95 + 0.72 * Math.cos(j * 2.4), -1.2, 0.5 + j * 0.32], 0.055, undefined, { m: 'barro', sinSombra: true, sinFilo: true, atras: -1 })) : []), ...a.pie(`n${i}`, (i - 1) * 2.95, [{ t, peso: 600 }], { y: -1 })]]), ['nombre', a.pie('nb', 0, [d.nombre], { y: -1, dy: 36 })]]); }
    if (d.objeto === 'saturado') { const a = L(3.4), R = 1.25; return E(3.4, 4.3, [['el vaso', [...O.cilindro('vs', [-1.35, 0, 0], R, 3.3, 0.78, { dentro: [...fondo('sf', 0, 14, R).map(c => ({ ...c, k: `s${c.k}` })), ...O.cuchara('cu', [-0.2, -0.2, 0.62], [1.05, 0, 4.4], 0.26).map(c => ({ ...c, adentro: true }))] })]], ['la sal', O.bolsa('bs', [1.95, 0, 0], 1.75, 1.9, 'sal', { rotulo: 'sal' })], ['nombre', a.pie('nb', 0, a.dos(d.nombre, 40), { y: -1.1 })]]); }
    if (d.objeto === 'suero') { const a = L(3); return E(3, 3.9, [['el suero', O.suero('su', [-0.4, 0, 0], 3.9, { rotulo: 'NaCl 0,9 %' })], ['nombre', a.pie('nb', 0, [d.nombre])]]); }
    if (d.objeto === 'matraz') { const a = L(2.9); return E(2.9, 3.7, [['el matraz', O.matraz('mt', [-1, 0, 0], 0.95, { lleno: true })], ['la glucosa', O.bolsa('gl', [1.35, 0, 0], 1.6, 1.3, 'azucar', { rotulo: 'glucosa' })], ['nombre', a.pie('nb', 0, [d.nombre])]]); }
    if (d.objeto === 'jarabe') { const a = L(3.1); return E(3.1, 3.9, [['el jarabe', O.botella('jb', [-1.55, 0, 0], 3.9, { r: 0.85, liquido: 'barro', lleno: 0.95, rotulo: 'jarabe' })], ['la jarra', [...O.cilindro('jr', [1.05, 0, 0], 1.15, 2.9, 0.66, { asa: true, pico: true }), l('ja', [1.05, -1.15, 1], 'agua', { tam: 14 })]], ['nombre', a.pie('nb', 0, [d.nombre])]]); }
    if (d.objeto === 'bureta') { const a = L(3); return E(3, 4.4, [['la bureta', O.bureta('bu', [0.3, 0, 0], 1.75, 2.6, 0.8, { gota: true, pie: 1.15 })], ['el matraz', O.erlenmeyer('er', [0.3, 0, 0.09], 1.6, 0.42)], ['nombre', a.pie('nb', 0, a.dos(d.nombre, 40))]]); }
    return null;
  }
  if (d.vista === 'balanza') { const a = L(3.5); return E(3.5, 4.1, [['la balanza', balanza(d.sobre ? -0.7 : 0, 3.7, d)], ['nombre', a.pie('nb', 0, [d.rotulo ? { t: d.rotulo, peso: 600 } : null, d.rotulo ? null : d.nombre || 'Balanza de cocina'], { y: -1.5 })]]); }
  if (d.vista === 'botellas') {
    const W = 3.5, a = L(W); return E(W, 4, d.etiquetas.map((e, i) => { const x = i ? 1.65 : -1.65, r = 1.12; return [`el frasco ${e.titulo}`, [...O.pon(`f${i}`, [x, 0, 0], [O.torno('c', 0, 0, 0, [[r, 0], [r, 2.3], [r * 0.48, 2.95], [r * 0.44, 3.3]], 'barro'), O.torno('t', 0, 0, 3.3, [[r * 0.52, 0], [r * 0.52, 0.42]], 'plastico'), O.hueco('e', -r * 0.86, r * 0.86, 0.42, 2.02, -r * 1.01, 'papel', { a: 0.97, a0: 0.97 })]), ...e.lineas.map((t, j) => l(`e${i}${j}`, [x, -r * 1.02, 1.7 - j * 0.48], [t], { tam: 14.5 })), ...a.pie(`n${i}`, x, [{ t: e.titulo, tam: 18 }], { y: -1 })]]; }));
  }
  // Los porcentajes: la solución en la balanza y la misma masa en una columna de 0 a 100 %. Los tres últimos pasos de «Mira»
  // cambian de cosa, con los números que dice su texto: el mililitro que pesa 1,07 g, el vinagre y una pizca en un kilo.
  if (d.vista === 'barra') {
    const paso = mira ? q.paso : 0;
    if (paso === 4) { const a = L(3.8); return E(3.8, 4.2, [['un kilo de solución', balanza(-0.9, 3.7, { lectura: '1 kg', contenido: 'agua' })], ['un miligramo', [...O.plato('pl', [2.7, -0.4, 0], 0.7, 'noche'), ...O.monton('mg', [2.7, -0.4, 0.05], 0.15, 0.1, 'sal', { granos: 4 }), l('mt', [2.7, -0.4, 0.24], '1 mg', { tam: 16, dy: -26 }), ...a.pie('np', 2.7, ['de soluto'], { y: -1.1 })]], ['nombre', a.pie('nb', -0.9, [[{ t: '1 ppm', c: 'o' }, { t: ' = 1 mg en 1 kg' }]], { y: -1.5 })]]); }
    const vin = paso === 3, D = vin ? { sto: 5, ste: 95, nombre: 'ácido', u: 'mL' } : { sto: d.sto, ste: d.ste, nombre: d.nombre || 'sal', u: 'g' }, W = 4.5, a = L(W), tot = D.sto + D.ste, H = 5, r = 0.92, xc = 1.05, f = D.sto / tot, z = p => H * p, aro = Array.from({ length: 17 }, (_, i) => [xc + r * 1.05 * Math.cos(Math.PI + i * Math.PI / 16), -r * 1.05 * Math.sin(i * Math.PI / 16), z(f)]);
    const cosa = vin ? O.botella('vi', [-2.8, 0, 0], 4.6, { r: 0.95, liquido: 'vinagre', rotulo: 'vinagre' }) : paso === 1 ? [...O.cilindro('pr', [-2.8, 0, 0], 1.05, 3.4, 0.8, { rayas: 7, pico: true, claro: 0.55 }), l('pm', [-2.8, -1.05, 1.4], '100 mL', { tam: 15 })] : balanza(-2.7, 3.4, { lectura: `${M.num(tot)} g`, contenido: 'agua' });
    return E(W, H + 0.3, [[vin ? 'el vinagre' : 'la solución', [...cosa, ...a.pie('nb', -2.7, [{ t: vin ? '100 mL de vinagre' : `Solución: ${M.num(tot)} g`, peso: 600 }], { y: vin || paso === 1 ? -0.8 : -1.3 })]], ['la columna', [...O.pon('co', [xc, 0, 0], [O.torno('s', 0, 0, 0, [[r * 0.96, 0.02], [r * 0.96, z(f)]], vin ? 'vinagre' : 'sal', { g: 0.8 }), O.torno('a', 0, 0, z(f), [[r * 0.96, 0], [r * 0.96, H - z(f)]], 'agua', { vidrio: 0.5, sinFilo: true }), O.torno('v', 0, 0, 0, [[r, 0], [r, H]], 'vidrio', { vidrio: 0.14, abierto: true })]), ...[0, 25, 50, 75, 100].flatMap((p, i) => [M.linea(`r${i}`, [[xc - r * 1.02, -0.05, z(p / 100)], [xc - r * 1.24, -0.05, z(p / 100)]], 't', { g: 1.6, halo: 0 }), l(`p${i}`, [xc - r * 1.3, -0.05, z(p / 100)], `${p} %`, { tam: 13, ancla: 'der' })]),
      ...(d.oculto ? [] : [M.linea('ra', aro, 'o', { g: 4, atras: -1 })]), l('ts', [xc + r * 1.2, -0.1, z(f)], `${D.nombre}: ${M.num(D.sto)} ${D.u}`, { tam: 15, ancla: 'izq', dy: 2 }), l('ta', [xc + r * 1.2, -0.1, z((1 + f) / 2)], `agua: ${M.num(D.ste)} ${D.u}`, { tam: 15, ancla: 'izq' })]]]);
  }

  // ---------- la curva de solubilidad (ejes) ----------
  if (d.curvas) {
    const W = 5, a = L(W), g = a.grafica(d, { x0: -0.35, x1: 4.55, z0: 1.05, z1: 5.2 }, { nombreY: 'm (g en 100 g de agua)' }), P = d.puntos || [], R = 1.2;
    // Qué hay en el vaso: lo que se echó, lo que cabe a esa temperatura y lo que sobra.
    const enfria = (d.curvas[2] || {}).puntos, e = juega ? { T: P[0].x, m: P[0].y, S: P[1] ? P[1].y : P[0].y, n: 'KNO₃' } : corte < 3 ? { T: P[0].x, m: P[0].y, S: P[1].y, n: 'sal' } : corte === 3 ? { T: P[2].x, m: P[2].y, S: P[2].y, n: 'KNO₃' } : { T: enfria[0][0], m: enfria[1][1], S: enfria[0][1], n: 'KNO₃' };
    const sobra = juega ? Math.max(0, e.m - (d.curvas[1] ? d.curvas[1].puntos[0][1] : e.m)) : Math.max(0, e.m - e.S);
    return E(W, 5.9, [['el vaso', [...O.cilindro('vs', [-3.5, 0, 0], R, 3.3, 0.74, { dentro: fondo('sf', 0, sobra, R).map(c => ({ ...c, k: `s${c.k}` })) }), ...O.termometro('te', [-2.95, 0.3, 0.4], 4.2, 0.08 + 0.9 * e.T / 100, { c: d.x.color }), l('tt', [-3.1, 0.3, 4.6], [{ t: `${M.num(e.T)} °C`, c: d.x.color }], { tam: 16, dy: -10 }), ...a.pie('nb', -3.5, ['100 g de agua', { t: `${M.num(e.m)} g de ${e.n}`, peso: 600 }], { tam: 13.5, y: -0.9 })]], ['la curva', juega ? [...g.cuerpos, M.asa('asa', [g.X(e.T), -0.25, g.Z(e.m)], [{ control: 'T', dir: [g.X(1) - g.X(0), 0, 0] }, { control: 'm', dir: [0, 0, g.Z(1) - g.Z(0)] }], 't')] : g.cuerpos]], { vuelca: 0.1, dice: juega ? 'Arrastra el punto lleno, o usa − y +.' : undefined, toque: () => null });
  }

  // ---------- partículas (quim-particulas) ----------
  if (!d.cajas) return null;
  const cs = d.cajas, N = cs.length;
  if (q.idea === 'sistemas-dispersos') {
    // Tres mezclas y su lupa. La tierra del río se asienta: se aclara el agua y aparece el barro del fondo.
    const que = c => { const e = (c.particulas[0] || {}).e; return e === 'grumo' ? 'turbia' : e === 'grasa' ? 'leche' : 'agua'; }, cae = (c, a) => { const y = a.vivas(c).map(p => p.y); return y.length ? y.filter(z => z > 0.8).length / y.length : 0; };
    const vaso = (k, x, h, c, a) => { const m = que(c), r = h * 0.36, f = m === 'turbia' ? cae(c, a) : 0; return O.pon(k, [x, 0, 0], [f > 0 && O.torno('b', 0, 0, 0, [[r * 0.82, h * 0.05], [r * 0.84, h * (0.05 + 0.08 * f)]], 'barro', { sinFilo: true }), O.torno('l', 0, 0, 0, [[r * 0.8, h * 0.05], [r * 0.95, h * 0.86]], m === 'turbia' && f > 0.9 ? 'agua' : m, { vidrio: m === 'agua' ? 0.6 : m === 'turbia' ? 0.92 - 0.35 * f : 0.95, sinFilo: true }), O.torno('v', 0, 0, 0, [[r * 0.8, 0], [r, h]], 'vidrio', { vidrio: 0.24, abierto: true })]); };
    if (mira && q.paso === 4) { const a = L(3.6); return E(3.6, 4, [['la balanza', balanza(0, 3.7, { lectura: '320 g', contenido: 'disuelto' })], ['nombre', a.pie('nb', 0, ['300 g del frasco con agua + 20 g de azúcar'], { y: -1.5 })]]); }
    if (N === 1) { const W = 4.7, a = L(W), R = 2.35, c = cs[0]; return E(W, 5.7, [['el vaso', [...vaso('vs', -3, 3.9, c, a), ...a.pie('nb', -3, a.dos(c.titulo, 14), { y: -1 })]], ['la lupa', a.lupa('lu', [2.05, 0, 3.25], R, [-3, -1.2, 1.8], c, a.u * 1.35)]]); }
    const W = 5.3, a = L(W), CW = 3.5; return E(W, 6.3, [...cs.map((c, i) => [c.titulo, [...vaso(`v${i}`, (i - 1) * CW, 2.6, c, a), ...a.pie(`n${i}`, (i - 1) * CW, [{ t: c.titulo, peso: 600 }, c.rotulo], { tam: 14, y: -0.8 })]]), ...cs.map((c, i) => [`lupa ${i + 1}`, a.vivas(c).length ? a.lupa(`z${i}`, [(i - 1) * CW, 0, 4.55], 1.66, [(i - 1) * CW, -0.8, 1.3], c, a.u * 0.95, { mango: false }) : []])]);
  }
  // Uno, dos o tres recipientes con lo que guardan. El nivel es la fracción de la caja: mismo radio, así que alto es volumen.
  const alto = (d.alto || 150) > 170, W = N === 3 ? 5.2 : N === 2 ? 4.4 : 4.6, CW = N === 3 ? 3.45 : 4.5, a = L(W), R = N === 3 ? 1.2 : 1.5, H = alto ? 5.5 : N === 3 ? 5 : 4.7, X = i => (i - (N - 1) / 2) * CW, s = a.u * (N === 3 ? 0.95 : 1.15);
  if (q.idea === 'concentracion' && N === 1) {
    // La glucosa que se pesó, el matraz con su marca y la lupa que muestra su interior.
    const c = cs[0], g = v.g || 0, r = 0.27 * Math.cbrt(g); return E(4.6, 5.5, [['el matraz', [...O.matraz('mt', [-2.9, 0, 0], 1.45, {}), ...a.pie('nb', -2.9, a.dos(c.rotulo, 14), { y: -1 })]], ['la glucosa', [...O.monton('gl', [-0.35, -0.9, 0], Math.min(1, r), r * 0.62, 'azucar', { granos: 7 }), l('gt', [-0.35, -0.9, r * 0.6], [{ t: `${M.num(g)} g` }], { tam: 16, dy: -13 })]], ['la lupa', a.lupa('lu', [2.25, 0, 3.2], 2.2, [-2.9, -1.3, 1.3], c, a.u * 1.35, { m: 'agua' })]]);
  }
  if (q.idea === 'estequiometria-solucion' && N === 1) {
    // La bureta baja lo que sube el vaso.
    const c = cs[0], z = (H * 0.6) * c.nivel, x = -0.4; return E(4.6, 6.1, [['la bureta', [...O.bureta('bu', [x, 0, 0], 3.2, 2.9, Math.max(0, 1 - (v.v || 0) / 50), { gota: true, pie: 2.7 }), l('bt', [x + 0.25, 0, 5.2], [{ t: `${M.num(v.v || 0)} mL de NaOH`, c: 'i' }], { tam: 15, ancla: 'izq', dx: 6 })]], ['el vaso', [...O.cilindro('vs', [x, 0, 0], 1.9, H * 0.6, c.nivel, { dentro: a.dentro(c, a.u * 1.35, { r: 1.85, z0: 0.05, z1: z }) }), l('vt', [x + 2, -0.4, z], c.rotulo, { tam: 15, ancla: 'izq', dx: 6 }), ...a.clave('ck', 0, c.cuenta, 0, { dy: 20, y: -1.6 })]]], { aire: 4 });
  }
  const tipo = c => (c.titulo === 'Jarra' || c.titulo === 'Queda' || c.titulo === 'Lo que queda' ? 'jarra' : c.titulo === 'Matraz' ? 'matraz' : 'vaso');
  const uno = (c, i) => { const x = X(i), t = tipo(c), z = H * c.nivel;
    if (t === 'matraz') { const B = Math.cbrt(3 * R * R * z / 4); return O.matraz(`c${i}`, [x, 0, 0], B, { dentro: a.dentro(c, s, { bola: B * 0.92, z: B * 0.94 }) }); }
    return O.cilindro(`c${i}`, [x, 0, 0], R, H, c.nivel, { asa: t === 'jarra', pico: t === 'jarra', rayas: alto ? 9 : 6, dentro: a.dentro(c, s, { r: R * 0.95, z0: 0.05, z1: z }) }); };
  return E(W, H + 0.25, [...cs.map((c, i) => [c.titulo, [...uno(c, i), ...a.pie(`n${i}`, X(i), [{ t: c.titulo, peso: 600 }, c.rotulo ? { t: c.rotulo, c: /L$/.test(c.rotulo) ? 'i' : undefined } : null], { tam: N === 3 ? 14 : 15, y: -R * 0.85 }), ...a.clave(`k${i}`, X(i), c.cuenta, 1, { dy: 20, y: -R * 0.85 })]]), ...(d.flechas && N > 1 ? [['la flecha', [M.flecha('fl', [-0.42, -0.6, 0.9], [0.42, -0.6, 0.9], 't', { g: 0.11, atras: -0.5 })]]] : [])]);
});
