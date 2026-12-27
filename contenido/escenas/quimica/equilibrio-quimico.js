/*
 * Equilibrio químico en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de las piezas de
 * contenido/teoria/quimica/equilibrio-quimico.js y pone en la mesa los recipientes: el tubo sellado en agua caliente, el
 * balón con llave, el tanque con manómetro, la jeringa.
 * Qué dice la profundidad, además de mostrar la cosa:
 *   · el pardo del gas es la concentración de NO₂: se oscurece o se aclara en su misma fracción;
 *   · en la repisa, cada tubo se para en el valor de su cuenta: con la cuenta correcta, los tres quedan en la misma línea;
 *   · en el equilibrio, unas moléculas se parten mientras otras se unen: el conteo no cambia, las moléculas sí.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['quimica.equilibrio-quimico'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l } = M, d = { ...q.datos }, corte = (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', juega = q.momento === 'juega', predice = q.momento === 'predice', v = q.valores || {}, O = M.cosas, PI = Math.PI;
  const E = (W, alto, partes, o) => ({ ...M.actos(partes.filter(p => p[1].length)), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.12, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o }), AT = { N: { el: 'N', r: 6 }, O: { el: 'O', r: 6 }, C: { el: 'C', r: 6 }, Ar: { m: 'mercurio', r: 7 } }, L = (W, x) => lab()(M, { ...d, atomos: AT, ...x }, W, corte), cuantas = (c, e) => c.particulas.reduce((n, p) => n + (p.e.startsWith(e) ? (p.n === undefined ? 1 : p.n) : 0), 0), ve = x => (x.desde || 0) <= corte;
  const numero = t => +String(t).replace(',', '.').match(/[\d.]+/)[0];

  // El NO₂ es pardo y el N₂O₄ no tiene color: el tono es la concentración de NO₂, en mol/L (1 mol/L, el más oscuro).
  const tono = c => 0.05 + 0.92 * Math.max(0, Math.min(0.92, c));
  const ampolla = (k, p, r, h, o = {}) => { const f = Array.from({ length: 6 }, (_, i) => [Math.sin(i * PI / 10), 1 - Math.cos(i * PI / 10)]), pf = q => [...f.map(([a, b]) => [a * r * q, r * (1 - q) + b * r * q]), ...f.slice().reverse().map(([a, b]) => [a * r * q, h - r * (1 - q) - b * r * q])]; return O.pon(k, p, [...(o.dentro || []), O.torno('g', 0, 0, 0, pf(0.93), 'oxido', { vidrio: o.dentro ? tono(o.no2) * 0.5 : tono(o.no2), sinFilo: true, liso: true }), O.torno('v', 0, 0, 0, pf(1), 'vidrio', { vidrio: 0.24, liso: true }), O.torno('x', 0, 0, h - r * 0.04, [[r * 0.16, 0], [r * 0.1, r * 0.4], [0, r * 0.44]], 'vidrio', { vidrio: 0.6 })]); };
  // El tubo en su baño: agua o aceite, con el termómetro al costado.
  const banio = (k, x, h, no2, T, o = {}) => { const r = h * 0.4; return [...O.cilindro(k, [x, 0, 0], r, h * 0.8, 0.8, { liquido: o.aceite ? 'aceite' : 'agua', claro: 0.24, dentro: ampolla('am', [-r * 0.26, 0, h * 0.05], h * 0.2, h * 1.02, { no2 }).map(c => ({ ...c, adentro: true })) }), ...O.termometro(`${k}t`, [x + r * 0.6, -r * 0.2, h * 0.08], h * 1.08, T / 160)]; };
  // La repisa numerada: una tabla con marcas de `min` a `max`, y X para pararse en un valor.
  const repisa = (k, x0, x1, z, e, o = {}) => { const n = Math.round((e.max - e.min) / e.paso), X = u => x0 + (x1 - x0) * (u - e.min) / (e.max - e.min), g = o.g || 0.16; return { X, cuerpos: [O.caja(`${k}t`, x0 - 0.3, -0.45, z - g, x1 + 0.3, 0.45, z, 'madera'), ...Array.from({ length: n + 1 }, (_, i) => O.raya(`${k}r${i}`, [[X(e.min + i * e.paso), -0.46, z], [X(e.min + i * e.paso), -0.46, z - g * (i % e.cada ? 0.4 : 0.85)]], 'noche', { g: i % e.cada ? 1 : 1.8, halo: 0 })), ...(o.mudo ? [] : Array.from({ length: Math.floor(n / e.cada) + 1 }, (_, i) => l(`${k}n${i}`, [X(e.min + i * e.cada * e.paso), -0.46, z - g], M.num(e.min + i * e.cada * e.paso, e.decimales), { tam: 13, dy: 10 })))] }; };
  // Q y Kc sobre una regla: Kc es una estaca clavada y Q, la bolita que rueda hacia ella.
  const reglon = (x0, x1, z, o = {}) => { const R = repisa('rg', x0, x1, z, d, { g: 0.24 }), out = [...R.cuerpos]; d.elementos.filter(ve).forEach((e, i) => { const c = e.color || 't';
    if (e.tipo === 'salto') { const a = R.X(e.a), b = R.X(e.b), h = 0.55 + Math.abs(b - a) * 0.12, y = -0.35, pts = Array.from({ length: 17 }, (_, j) => [a + (b - a) * j / 16, y, z + 0.32 + h * Math.sin(PI * j / 16)]); out.push(M.linea(`s${i}`, pts.slice(0, 15), c, { g: 3, halo: 0, atras: -2 }), M.flecha(`sf${i}`, pts[13], pts[16], c, { g: 3, atras: -2 })); return; }
    const x = R.X(e.x), kc = c === 'f', alto = kc ? (e.fila === 3 ? 1.75 : 1.05) : 0; if (kc) out.push(M.vara(`p${i}`, [x, 0, z], [x, 0, z + alto], 0.05, 'f'), M.esfera(`b${i}`, [x, 0, z + alto], 0.13, 'f')); else out.push(M.esfera(`b${i}`, [x, -0.35, z + 0.17], 0.17, undefined, { m: 'hierro' }));
    out.push(l(`e${i}`, [x, kc ? 0 : -0.45, z + (kc ? alto : 0)], [{ t: e.rotulo, c: kc ? 'f' : undefined }], { tam: 16, peso: 700, dy: kc ? -18 : 33, ancla: x > x1 - 1 ? 'der' : x < x0 + 1 ? 'izq' : undefined, dx: x > x1 - 1 ? 14 : x < x0 + 1 ? -14 : 0 })); }); return out; };

  // El estante: abajo, la regla de Q; arriba, el recipiente.
  const ALTO = 2.45, estante = [O.caja('es', -4.3, -0.6, ALTO - 0.14, 4.3, 1, ALTO, 'tabla', { atras: 2 }), ...[-4.15, 4.15].map((x, i) => O.caja(`ep${i}`, x - 0.12, 0.7, 0, x + 0.12, 0.95, ALTO - 0.14, 'tabla', { atras: 3 }))], arriba = c => O.pon('ar', [0, 0, ALTO], c);
  // Con `K`, un volumen `V` y los moles `s` de N₂O₄ que habría sin partir ninguno, la concentración de NO₂ en el equilibrio.
  const enEquilibrio = (K, V, s) => 2 * (-K * V + Math.sqrt(K * K * V * V + 16 * K * V * s)) / 8 / V;

  // ---------- la cosa de «Lee» ----------
  if (d.vista === 'objeto') {
    const de = (W, alto, partes, o) => { const a = L(W); return E(W, alto, [...partes, ['nombre', a.pie('nb', 0, a.dos(d.nombre, 40), { y: -1.1, dy: 18 })]], o); };
    if (d.objeto === 'tubo') return de(2.7, 4, [['el tubo en agua caliente', banio('ba', 0, 3, 0.3, 100)]]);
    if (d.objeto === 'bandeja') return de(3.2, 3.7, [['la bandeja', [O.caja('bd', -2.7, -0.8, 0, 2.7, 0.8, 0.14, 'madera')]], ['los tres tubos', [0.3, 0.6, 0.9].flatMap((c, i) => [...ampolla(`a${i}`, [(i - 1) * 1.7, 0, 0.14], 0.5, 2.7, { no2: c }), l(`n${i}`, [(i - 1) * 1.7, 0, 3], `${i + 1}`, { tam: 17, peso: 700, dy: -10 })])]]);
    if (d.objeto === 'llave') return de(3.7, 4, [['el balón', [...balon('bl', -1.5, 1.15, 0.3)]], ['la jeringa de gas', jeringaAcostada('jg', 0.05, 2.95)]]);
    if (d.objeto === 'cuaderno') return de(3.2, 3.6, [['el tubo recién cargado', ampolla('am', [-2, 0, 0], 0.55, 3, { no2: d.tono || 0.1 })], ['el cuaderno', [O.caja('cu', -0.9, 0.2, 0, 2.8, 0.42, 2.7, 'teja'), O.hueco('ho', -0.76, 2.68, 0.12, 2.6, 0.18, 'papel', { a: 1, a0: 1 }), ...[0.8, 1.42, 2.04].map((z, i) => O.raya(`h${i}`, [[-0.76, 0.16, z], [2.68, 0.16, z]], 'noche', { g: 1.2, halo: 0 })), ...[0.65, 1.7].map((x, i) => O.raya(`w${i}`, [[x, 0.16, 0.12], [x, 0.16, 2.6]], 'noche', { g: 1.2, halo: 0 })), l('c1', [1.17, 0.1, 2.32], 'N₂O₄', { tam: 14, peso: 600 }), l('c2', [2.2, 0.1, 2.32], 'NO₂', { tam: 14, peso: 600 }), ...['inicio', 'cambio', 'equil.'].map((t, i) => l(`f${i}`, [-0.05, 0.1, 1.73 - i * 0.62], t, { tam: 13 }))]]]);
    if (d.objeto === 'tanque') return de(2.8, 4.4, [['el tanque', O.tanque('ta', [-0.8, 0, 0], 4, { txt: 'N₂O₄ y NO₂', tam: 13 })], ['el manómetro', O.manometro('ma', [1.3, 0, 3], 0.8, 0.45)]]);
    if (d.objeto === 'jeringa') return de(2.7, 4.6, [['la jeringa', O.jeringa('je', [0, 0, 0], 0.85, 3, 0.72, { dentro: gas(0.85, 3, 0.72, 0.3) })]]);
    return null;
  }
  // El gas de una jeringa o de un balón: un relleno pardo.
  function gas(r, h, nivel, c) { return [O.torno('gs', 0, 0, 0, [[r * 0.94, 0.02], [r * 0.94, h * nivel]], 'oxido', { vidrio: tono(c), sinFilo: true, adentro: true })]; }
  function balon(k, x, R, c) { return O.pon(k, [x, 0, 0], [O.torno('p', 0, 0, 0, [[R * 0.62, 0], [R * 0.5, R * 0.16]], 'carbon'), O.torno('g', 0, 0, R * 0.08, Array.from({ length: 15 }, (_, i) => { const w = 0.3 + (PI - 0.52) * i / 14; return [R * 0.95 * Math.sin(w), R - R * 0.95 * Math.cos(w)]; }), 'oxido', { vidrio: tono(c), sinFilo: true, liso: true }), O.torno('v', 0, 0, R * 0.08, [...Array.from({ length: 15 }, (_, i) => { const w = 0.3 + (PI - 0.52) * i / 14; return [R * Math.sin(w), R - R * Math.cos(w)]; }), [R * 0.2, R * 2.5]], 'vidrio', { vidrio: 0.2, abierto: true, liso: true }), O.torno('l', 0, 0, R * 2.56, [[R * 0.26, 0], [R * 0.26, R * 0.2]], 'bronce'), O.palo('q', [-R * 0.1, -R * 0.26, R * 2.66], [R * 0.1, -R * 0.62, R * 2.66], R * 0.07, 'acero')]); }
  function jeringaAcostada(k, x, z) { const e = (a, b, r, m, o) => M.vara(`${k}${a}${b}`, [x + a, 0, z], [x + b, 0, z], r, undefined, { m, ...o }); return [e(-1.35, -0.2, 0.07, 'acero'), e(-0.2, 0, 0.16, 'carbon'), e(0, 1.1, 0.33, 'oxido', { vidrio: 0.35, sinFilo: true }), e(0, 2, 0.36, 'vidrio', { vidrio: 0.3 }), e(1.1, 1.25, 0.32, 'carbon'), e(1.25, 2.7, 0.08, 'acero'), e(2.7, 2.8, 0.36, 'plastico')]; }

  // Dos momentos de la misma ampolla, uno al lado del otro: las moléculas salen de los datos.
  const ampollas = (W, H, cs, o = {}) => { const b = L(W, { columnas: o.columnas }), s = b.u * (o.s || 1), n = cs.length, sep = o.sep || W * 1.02, r = o.r || 1.32, X = i => (i - (n - 1) / 2) * sep; return { b, X, r, partes: cs.map((c, i) => { const hay = b.vivas(c).length, no2 = cuantas(c, 'NO2'); return [c.titulo.toLowerCase(), [...ampolla(`a${i}`, [X(i), 0, 0], r, H, { no2: c.no2 === undefined ? no2 * 0.08 : c.no2, dentro: hay ? b.dentro(c, s, { r: r * 0.86, z0: r * 0.35, z1: H - r * 0.3 }) : [] }), ...(hay ? [] : [l(`q${i}`, [X(i), -r, H / 2], '?', { tam: 34, peso: 700 })]), ...b.pie(`n${i}`, X(i), [{ t: c.titulo, peso: 600 }, ...b.dos(c.rotulo, 18)], { y: -1.2, tam: 14.5 })]]; }) }; };
  const paso = (z, k = 'fl') => [M.flecha(k, [-0.42, -0.4, z], [0.42, -0.4, z], 't', { g: 4 })];

  if (q.idea === 'equilibrio-dinamico') {
    if (juega) { const W = 5.2, a = L(W), g = a.grafica(d, { x0: -0.65, x1: 4.75, z0: 1.05, z1: 5.2 }), [n2o4, no2] = d.puntos.slice(-2); return E(W, 6.2, [['el tubo en agua a 100 °C', [...banio('ba', -3.4, 3.2, no2.y, 100), ...a.pie('nb', -3.4, [{ t: `${M.num(d.puntos[0].x)} min`, c: 'i', peso: 700 }], { y: -1.2 })]], ['la gráfica', g.cuerpos]], { vuelca: 0.08 }); }
    // El minuto siguiente: una N₂O₄ se parte y dos NO₂ se unen. El conteo es el mismo.
    const W = 4.1, H = 4.2;
    if (d.cajas.length < 2) { const A = ampollas(2.9, H, d.cajas, { s: 1.35, r: 1.5 }); return E(2.9, 5.3, A.partes); }
    const sitio = [[0.22, 0.14], [0.76, 0.2], [0.24, 0.5], [0.8, 0.56], [0.5, 0.86]], suelto = [[0.5, 0.34], [0.2, 0.32], [0.5, 0.62], [0.72, 0.4], [0.22, 0.74], [0.8, 0.78]], P = (e, [x, y], resalta) => ({ e, n: 1, x, y, resalta }), parte = mira && (q.paso === 0 || q.paso === 2) || q.real, une = mira && (q.paso === 1 || q.paso === 2) || q.real;
    const antes = [...sitio.map((p, i) => P('N2O4', p, parte && i === 1)), ...suelto.map((p, i) => P('NO2', p, une && (i === 1 || i === 4)))];
    const luego = [...sitio.filter((_, i) => i !== 1).map(p => P('N2O4', p)), P('N2O4', [0.22, 0.32], une), ...suelto.filter((_, i) => i !== 1 && i !== 4).map(p => P('NO2', p)), P('NO2', [0.62, 0.14], parte), P('NO2', [0.88, 0.24], parte)];
    const cs = [{ ...d.cajas[0], particulas: antes, no2: 0.3 }, { ...d.cajas[1], particulas: luego, no2: 0.3 }], A = ampollas(W, H, cs, { s: 0.98, r: 1.6 });
    return E(W, 5.4, [A.partes[0], ['pasa un minuto', paso(2.3)], A.partes[1]]);
  }

  if (q.idea === 'kc-kp') {
    const CO2 = { CO2: [['C', 0, 0], ['O', -8, 0], ['O', 8, 0]] };
    // El horno cerrado: los sólidos ocupan el piso y el CO₂, todo el aire.
    const horno = (b, k, x, c, w = 1.45, h = 2.7) => { const n = cuantas(c, 'CaCO3'), co2 = cuantas(c, 'CO2'), sitios = [[-0.55, 0.62], [0.5, 0.78], [0, 0.5]]; return [O.caja(`${k}f`, x - w, 0.75, 0, x + w, 0.95, h, 'ladrillo', { atras: 4 }), O.caja(`${k}p`, x - w, -0.8, -0.16, x + w, 0.95, 0, 'ladrillo', { atras: 3.5 }), ...Array.from({ length: n }, (_, i) => O.piedra(`${k}c${i}`, [x + (n > 1 ? (i - 0.5) * 1.35 : -0.3), 0, 0], 0.46)).flat(), ...O.monton(`${k}o`, [x + (n > 1 ? 0 : 0.75), -0.45, 0], 0.32, 0.2, 'tiza', { granos: 0 }), ...Array.from({ length: co2 }, (_, i) => b.molecula(`${k}g${i}`, 'CO2', [x + sitios[i][0] * w, 0, h * sitios[i][1]], b.u * 1.25, { sinSombra: true })).flat(), O.caja(`${k}v`, x - w, -0.8, 0, x + w, 0.75, h, 'vidrio', { vidrio: 0.14, atras: -1 })]; };
    if (predice) { const W = 4.1, b = L(W, { especies: CO2 }); return E(W, 4.3, [...d.cajas.map((c, i) => [c.titulo.toLowerCase(), [...horno(b, `h${i}`, (i - 0.5) * 4.1, c), ...(c.rotulo.endsWith('?') ? [l(`q${i}`, [(i - 0.5) * 4.1, -0.9, 2], '?', { tam: 34, peso: 700 })] : []), ...b.pie(`n${i}`, (i - 0.5) * 4.1, [{ t: c.titulo, peso: 600 }, { t: c.rotulo, c: 'o', peso: 600 }], { y: -1.1 })]]), ['más sólido', paso(1.6)]]); }
    if (mira && q.paso === 3) { const W = 3, b = L(W, { especies: CO2 }); return E(W, 4.3, [['el horno cerrado', [...horno(b, 'ho', 0, { particulas: [{ e: 'CO2', n: 2 }, { e: 'CaCO3', n: 1 }] }, 2, 3), ...b.pie('nh', 0, [{ t: 'Kc = [CO₂] = 0,04', c: 'f', peso: 700, tam: 17 }, 'los sólidos no entran en la cuenta'], { y: -1.1 })]]]); }
    // Tres repisas: cada tubo se para en el valor de su cuenta.
    const W = 4.7, a = L(W), NO2 = [0.3, 0.6, 0.9], junta = d.elementos.length < 3, xs = junta ? [0, 1, 2].map(() => d.elementos[0].x) : d.elementos.map(e => e.x), z = i => 4.25 - i * 2;
    return E(W, 5.9, [...xs.map((x, i) => { const R = repisa(`r${i}`, -3.9, 4.1, z(i), d, { mudo: i < 2 }); return [`el tubo ${i + 1}`, [...R.cuerpos, ...ampolla(`a${i}`, [R.X(x), 0, z(i)], 0.27, 1.32, { no2: NO2[i] }), l(`n${i}`, [R.X(x), -0.3, z(i) + 0.66], `${i + 1}`, { tam: 16, peso: 700 }), ...(junta && i !== 1 ? [] : [l(`v${i}`, [R.X(x) + 0.34, 0, z(i) + 0.62], [{ t: junta ? d.elementos[0].rotulo : M.num(x, 2), c: junta ? 'f' : undefined }], { tam: 16, peso: 700, ancla: 'izq', dx: 4 })])]]; }), ...(junta ? [['la misma línea', [M.linea('ig', [[-3.9 + 8 * xs[0] / d.max, -0.5, 0.1], [-3.9 + 8 * xs[0] / d.max, -0.5, 5.7]], 'f', { g: 2.4, guion: [6, 5], halo: 0, atras: 1 })]]] : [])], { vuelca: 0.1 });
  }

  if (q.idea === 'cociente-q') {
    // En los dos últimos pasos de «Mira», lo que cuentan: retirar NO₂ deja Q por debajo, y después vuelve a Kc.
    if (mira && q.paso > 1) { const K = d.elementos[0].x, Q = 0.15 * 0.15 / 0.25; d.elementos = q.paso === 2 ? [d.elementos[0], { tipo: 'punto', x: Q, rotulo: `Q = ${M.num(Q, 2)}`, fila: 1 }, { tipo: 'salto', a: Q, b: K, fila: 1 }] : [{ ...d.elementos[0], rotulo: `Q = Kc = ${M.num(K, 2)}` }]; }
    // Lo que hay de NO₂ en el balón: el cambio del juego y, al esperar, el nuevo equilibrio con el mismo Kc.
    const K = d.elementos[0].x, eq = (n, o) => enEquilibrio(K, 1, n + o / 2), base = [0.25, 0.3], tras = { masNO2: [0.25, 0.6], masN2O4: [1, 0.3], menosNO2: [0.25, 0.15], menosN2O4: [0.1, 0.3] }[v.c], doble = [0.5, 0.6];
    const c = juega ? (v.m === 'nuevo' ? eq(...tras) : tras[1]) : q.real || (mira && q.paso === 0) ? doble[1] : mira && q.paso === 1 ? eq(...doble) : mira && q.paso === 2 ? 0.15 : mira && q.paso === 3 ? eq(0.25, 0.15) : base[1], mete = juega && v.m !== 'nuevo';
    return E(4.7, 6.2, [['el estante', estante], ['el balón', arriba(balon('bl', -2.3, 0.95, c))], ['la jeringa de gas', mete || !juega ? arriba(jeringaAcostada('jg', -1.05, 2.55)) : []], ['lo que hay adentro', [l('no', [-1.1, 0, ALTO + 1.1], [{ t: `[NO₂] = ${M.num(c, 2)} mol/L`, c: 'o' }], { tam: 17, peso: 700, ancla: 'izq' })]], ['la regla de Q', reglon(-3.7, 3.7, 0.3)]], { vuelca: 0.08 });
  }

  if (q.idea === 'grado-reaccion') {
    const W = 4.1, cs = d.cajas, A = ampollas(W, 4.2, cs, { s: 1.12, r: 1.55 }), cambio = mira && q.paso === 1 ? ['−1 N₂O₄', '+2 NO₂'] : predice && !q.real ? ['−1 N₂O₄', '+ ?'] : null;
    return E(W, 5.4, [A.partes[0], ['lo que cambia', [...paso(2.1), ...(cambio ? [l('c0', [0, -0.6, 2.1], cambio[0], { tam: 14, peso: 700, dy: -34 }), l('c1', [0, -0.6, 2.1], cambio[1], { tam: 14, peso: 700, dy: -18 })] : [])]], A.partes[1]]);
  }

  if (q.idea === 'presiones-kp') {
    // Los tanques: la chapa se abre para ver las moléculas, y el manómetro marca la presión total.
    const una = d.cajas.length < 2, W = una ? 3.2 : 4.2, b = L(W), H = 3.4, r = 1.3, X = i => (una ? -0.9 : (i - 0.5) * 4.2);
    return E(W, 6, d.cajas.map((c, i) => { const ar = c.particulas.every(p => p.e === 'Ar'), P = numero(c.rotulo.replace(/^[^\d]*/, '')), x = X(i); return [ar ? 'el argón' : `el tanque ${i + 1}`, [...O.pon(`t${i}`, [x, 0, 0], [...b.dentro(c, b.u * 1.05, { r: r * 0.92, z0: 0.35, z1: H * 0.94 }), O.torno('p', 0, 0, 0, [[r * 1.04, 0], [r * 1.04, 0.26]], 'carbon', { atras: 2 }), O.torno('c', 0, 0, 0.24, [[r, 0], [r, H * 0.86], [r * 0.8, H * 0.98], [r * 0.3, H * 1.06]], ar ? 'bronce' : 'acero', { vidrio: 0.28 }), O.torno('k', 0, 0, H * 1.14, [[r * 0.2, 0], [r * 0.2, 0.3]], 'bronce')]), ...(ar ? [] : O.manometro(`m${i}`, [una ? 1.9 : x, -0.1, una ? 2.6 : H + 1.35], una ? 0.95 : 0.7, P / 8)), ...b.pie(`n${i}`, x, [{ t: c.titulo, peso: 600 }, una ? null : c.rotulo], { y: -1.1 }), ...(una ? [l('pt', [1.9, 0, 1.5], c.rotulo, { tam: 16, peso: 700 })] : [])]]; }).concat([['lo que pasa', una ? [O.raya('mg', O.curva([[-0.9, 0, 3.9], [0.4, 0, 4.2], [1.5, 0, 3.8], [1.9, 0.1, 3.5]]), 'carbon', { g: 4 })] : d.flechas ? (d.cajas[1].particulas.every(p => p.e === 'Ar') ? [M.flecha('fl', [0.5, -0.5, 4.4], [-0.5, -0.5, 4.4], 't', { g: 4 })] : paso(1.9)) : []]]));
  }

  if (q.idea === 'le-chatelier') {
    const W = 4.7, S = 0.25 + 0.3 / 2, K = d.elementos.filter(e => e.tipo === 'punto' && e.color === 'f'), rg = () => ['la regla de Q', reglon(-3.7, 3.7, 0.3)];
    if (mira && q.paso > 0) d.elementos = [...d.elementos.filter(e => e.desde !== 1), { tipo: 'punto', x: K[0].x, rotulo: `Q = ${M.num(K[0].x, 2)}`, fila: 1 }];
    if (predice || (mira && q.paso > 0)) {
      // De agua a 100 °C a aceite a 120 °C.
      const ya = q.real || mira, no2 = ya ? enEquilibrio(K[K.length - 1].x, 1, S) : 0.3;
      return E(W, 6.2, [['el estante', estante], ['en agua a 100 °C', arriba([...banio('b0', -2.1, 2.5, 0.3, 100), l('t0', [-2.1, 0, 2.95], [{ t: '100 °C', c: 'h' }], { tam: 16, peso: 700, dy: -14 })])], ['al calentar', arriba(paso(1.4))], ['en aceite a 120 °C', arriba([...banio('b1', 2.1, 2.5, no2, 120, { aceite: true }), l('t1', [2.1, 0, 2.95], [{ t: '120 °C', c: 'h' }], { tam: 16, peso: 700, dy: -14 }), ...(ya ? [] : [l('q1', [1.9, -1.1, 1.1], '?', { tam: 32, peso: 700 })])])], rg()], { vuelca: 0.08 });
    }
    const V = juega ? +v.v : 0.5, no2 = juega && v.m === 'nuevo' ? enEquilibrio(K[0].x, V, S) : 0.3 / V, r = 0.85, h = 2.7, n = V / 2, zt = h * (0.1 + n * 0.55);
    return E(W, 6.2, [['el estante', estante], ['la jeringa', arriba([...O.jeringa('je', [-1.6, 0, 0], r, h, n, { tallo: 0.14, dentro: gas(r, h, n, no2) }), l('vt', [-1.6 + r * 1.1, 0, zt], [{ t: `${M.num(V)} L`, c: 'i' }], { tam: 17, peso: 700, ancla: 'izq', dx: 10, dy: -10 }), l('nt', [-1.6 + r * 1.1, 0, zt], [{ t: `[NO₂] = ${M.num(no2, 2)} mol/L`, c: 'o' }], { tam: 16, peso: 700, ancla: 'izq', dx: 10, dy: 10 })])], rg()], { vuelca: 0.08 });
  }
  return null;
});
