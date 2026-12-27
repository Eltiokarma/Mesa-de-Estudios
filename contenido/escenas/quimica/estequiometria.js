/*
 * Estequiometría en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de las piezas de
 * contenido/teoria/quimica/estequiometria.js y pone en la mesa la cosa: el aparato de la electrólisis, la cinta de magnesio
 * que arde, el cohete, el tubo con hierro y azufre, el horno de cal, el antiácido.
 * Qué dice la profundidad, además de mostrar la cosa:
 *   · los moles se ven como volumen de gas a igual presión y temperatura: el nivel de cada cilindro son sus moles;
 *   · los gramos se leen en una balanza de cocina, y los moles se cuentan en las cosas que hay encima;
 *   · lo que sobra se queda en el frasco, y por eso la balanza marca lo mismo antes y después;
 *   · cada H⁺ ocupa un puesto en su ion: θ es cuántos puestos se vacían.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['quimica.estequiometria'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l } = M, d = q.datos || {}, corte = q.real ? 9 : (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', juega = q.momento === 'juega', v = q.valores || {}, O = M.cosas, PI = Math.PI, ve = x => (x.desde || 0) <= corte;
  const E = (W, alto, partes, o) => ({ ...M.actos(partes), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.17, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o }), L = (W, x) => lab()(M, x || d, W, corte);
  const texto = t => (Array.isArray(t) ? t : [t]).map(p => (p && typeof p === 'object' ? p.t : p)).join(''), num = t => parseFloat(texto(t).replace(',', '.').replace('−', '-'));
  const AT = { H: { el: 'H', r: 4 }, O: { el: 'O', r: 6 }, N: { el: 'N', r: 6 } };
  const ES = { 'H₂': [['H', -4, 0], ['H', 4, 0]], 'O₂': [['O', -5, 0], ['O', 5, 0]], 'N₂': [['N', -5, 0], ['N', 5, 0]], 'NO': [['N', -5, 0], ['O', 6, 0]], 'H₂O': [['O', 0, -1], ['H', -6, 4], ['H', 6, 4]], 'NH₃': [['N', 0, -1], ['H', -7, 4], ['H', 7, 4], ['H', 0, 8]] };
  // La ecuación, escrita arriba de la mesa: los objetos no la reemplazan.
  const ecuacion = (e, z, o) => l('ecu', [0, 0, z], (Array.isArray(e) ? e : [e]).map(p => (typeof p === 'string' ? { t: p } : { t: p.t, c: (p.v || '').replace('c-', '') || undefined })), { tam: 16, peso: 600, ...o });
  const flecha = (k, x, z = 0.9) => M.flecha(k, [x - 0.36, -0.6, z], [x + 0.36, -0.6, z], 't', { g: 0.11, atras: -0.5 });

  // Un tubo boca abajo en la cubeta: el gas empuja el agua hacia abajo. `gas` es la fracción que ocupa.
  const campana = (k, x, z, r, h, gas, dentro = []) => { const domo = [[r, 0], [r, h - r], [r * 0.87, h - r * 0.5], [r * 0.5, h - r * 0.13], [0, h]], a = Math.max(0.02, (h - r * 0.6) * (1 - gas)); return O.pon(k, [x, 0, z], [...dentro, O.torno('a', 0, 0, 0, [[r * 0.95, 0], [r * 0.95, a]], 'agua', { vidrio: 0.6, sinFilo: true }), O.torno('v', 0, 0, 0, domo, 'vidrio', { vidrio: 0.16 })]); };
  const burbujas = (k, x, z0, z1, n = 5) => Array.from({ length: n }, (_, i) => M.esfera(`${k}${i}`, [x + 0.13 * Math.sin(i * 2.3), -0.1, z0 + (z1 - z0) * (i + 0.5) / n], 0.07, undefined, { m: 'papel', vidrio: 0.8, adentro: true, sinSombra: true, filo: 0.8 }));

  // ---------- la cosa de «Lee» ----------
  if (d.vista === 'objeto') {
    const de = (W, alto, partes, o) => { const a = L(W); return E(W, alto, [...partes, ['nombre', a.pie('nb', 0, a.dos(d.nombre, 40), { y: -1.1, dy: 16 })]], o); };
    if (d.objeto === 'electrolisis') {
      const R = 1.95, x = -0.75, z = 0.3, h = 3.1;
      return de(3.6, 3.8, [['la cubeta', O.cilindro('cu', [x, 0, 0], R, 1.7, 0.78, { claro: 0.4 })], ['el hidrógeno', [...campana('th', x - 0.75, z, 0.42, h, 0.6).map(c => ({ ...c, atras: -1 })), ...burbujas('bh', x - 0.75, z + 0.1, z + 1.1).map(c => ({ ...c, atras: -1.1 })), l('lh', [x - 0.75, -0.45, z + h * 0.72], 'H₂', { tam: 17, peso: 600 })]], ['el oxígeno', [...campana('to', x + 0.75, z, 0.42, h, 0.3).map(c => ({ ...c, atras: -1 })), ...burbujas('bo', x + 0.75, z + 0.1, z + 1.9, 4).map(c => ({ ...c, atras: -1.1 })), l('lo', [x + 0.75, -0.45, z + h * 0.8], 'O₂', { tam: 17, peso: 600 })]],
        ['la pila', [...O.pila('pi', [2.6, 0, 0], 1.3), O.raya('c0', O.curva([[2.28, 0, 1.85], [1.8, 0, 2.6], [1.3, 0, 1.9], [0.7, 0, 0.12], [x + 0.75, 0, 0.1], [x + 0.75, 0, 0.5]]), 'cobre', { g: 2.6 }), O.raya('c1', O.curva([[2.92, 0, 1.85], [3.2, -0.6, 1.6], [3.1, -1.2, 0.1], [0.4, -1.5, 0.06], [x - 0.75, -0.6, 0.1], [x - 0.75, 0, 0.5]]), 'carbon', { g: 2.6 })]]]);
    }
    if (d.objeto === 'magnesio') { const c = [-0.75, 0, 2.72]; return de(3, 3.9, [['el mechero', O.mechero('mc', [-0.75, 0, 0], 2.2)], ['la cinta', [M.lamina('hal', Array.from({ length: 24 }, (_, i) => { const a = i * PI / 12, r = i % 2 ? 0.42 : 1.05; return [c[0] + r * Math.cos(a), -0.1, c[2] + r * Math.sin(a)]; }), undefined, { m: 'papel', a: 0.95, a0: 0.95, borde: 0.3, atras: -3 }), O.raya('ci', O.curva([[c[0], -0.15, c[2]], [-0.2, -0.15, 2.95], [0.35, -0.15, 2.8]]), 'acero', { g: 5, atras: -3.1 }), O.palo('p0', [0.3, -0.15, 2.76], [2.6, -0.15, 3.35], 0.055, 'hierro', { atras: -3.2 }), O.palo('p1', [0.3, -0.15, 2.86], [2.6, -0.15, 3.6], 0.055, 'hierro', { atras: -3.2 })]]]); }
    if (d.objeto === 'cohete') return de(3, 4.8, [['el cohete', O.cohete('co', [0, 0, 0], 5, { a: 'H₂', b: 'O₂' })]]);
    if (d.objeto === 'hierro') { const a = [-0.75, 0, 1.95], b = [1.35, 0, 3.2]; return de(3, 3.7, [['el mechero', O.mechero('mc', [-0.85, 0, 0], 1.75)], ['el soporte', [O.caja('sb', 1.1, -0.6, 0, 2.5, 0.6, 0.14, 'tabla'), O.palo('sp', [1.9, 0.1, 0.14], [1.9, 0.1, 3.5], 0.07, 'hierro'), O.palo('sa', [1.9, 0.1, 2.85], [0.95, 0.1, 2.95], 0.06, 'hierro')]], ['el hierro y el azufre', O.tubo('tu', a, b, 0.34, { dentro: Array.from({ length: 26 }, (_, i) => { const t = 0.02 + 0.3 * (i / 26), s = ((i * 7) % 5) / 5 - 0.4; return M.esfera(`g${i}`, [a[0] + (b[0] - a[0]) * t + 0.12 * s, -0.12 + 0.2 * (((i * 3) % 4) / 4), a[2] + (b[2] - a[2]) * t - 0.1 - 0.16 * s], 0.075, undefined, { m: i % 2 ? 'azufre' : 'hierro', adentro: true, sinSombra: true, filo: 0.6 }); }) })]]); }
    if (d.objeto === 'caliza') return de(3.6, 3.5, [['el saco', [...O.bolsa('sa', [-1.6, 0, 0], 2.6, 2.4, 'sal', { papel: 'yute', rotulo: d.etiqueta, tam: 17 }), ...[[-2.1, 0, 2.75], [-1.5, -0.3, 2.95], [-0.95, 0.1, 2.72]].flatMap((p, i) => O.piedra(`ps${i}`, p, 0.42))]], ['la balanza', O.balanzaCocina('ba', [1.95, 0, 0], 2.2, '', { encima: [[-0.45, 0], [0.42, 0.1], [0, -0.4]].flatMap(([x, y], i) => O.piedra(`pb${i}`, [x, y, 1], 0.4)) })]]);
    if (d.objeto === 'antiacido') { const p = (k, x, y, z) => O.pon(k, [x, y, z], [O.torno('t', 0, 0, 0, [[0.4, 0], [0.44, 0.06], [0.44, 0.16], [0.4, 0.22]], 'pared'), O.raya('r', [[-0.3, -0.05, 0.23], [0.3, -0.05, 0.23]], 'pared', { g: 1.4, atras: -0.2 })]); return de(3, 3.4, [['el antiácido', O.frasco('fr', [-1, 0, 0], 3.2, { rotulo: d.etiqueta, tam: 16, tapa: 'agua' })], ['las pastillas', [...p('p0', 0.95, 0, 0), ...p('p1', 1.95, 0.1, 0), ...p('p2', 1.45, -0.1, 0.23)]]]); }
    return null;
  }

  // ---------- la razón molar: el agua que se parte y los gases en sus tubos ----------
  if (q.idea === 'razon-molar' && d.cajas) {
    const W = 4.6, a = L(W, { ...d, columnas: 3 }), dosCol = L(W, { ...d, columnas: 2 }), [A, G] = d.cajas, n = v.k, s = a.u * 1.12, H = 3.9, R = 1.25, z = 0.35, h = 3.5, r = 0.62, X = [-2.75, 1.05, 2.85];
    const gas = (k, x, e, n0) => { const f = 0.98 * n0 / 8, z1 = z + h, z0 = z1 - 0.2 - (h - 0.4) * f; return campana(k, x, z, r, h, f, dosCol.dentro({ particulas: [{ e, n: n0 }] }, s, { r: r * 0.95, z0: z0 - z, z1: h - 0.16 }).map(c => ({ ...c, k: `${e}${c.k}` }))); };
    return E(W, H + 0.3, [[A.titulo, [...O.cilindro('va', [X[0], 0, 0], R, H, 0.1 * n, { dentro: a.dentro(A, s, { r: R * 0.95, z0: 0.05, z1: H * 0.1 * n }) }), ...a.pie('na', X[0], [{ t: A.titulo, peso: 600 }], { y: -1.1, tam: 15 }), ...a.clave('ka', X[0], A.cuenta, 1, { y: -1.1, dy: 20 })]], ['la corriente', [flecha('fl', -0.95)]],
      ['la cubeta', O.cilindro('cu', [1.95, 0, 0], 2.05, 1.15, 0.7, { claro: 0.3 })], ['el hidrógeno', gas('gh', X[1], 'H2', n)], ['el oxígeno', gas('go', X[2], 'O2', n / 2)], ['los gases', [...a.pie('ng', 1.95, [{ t: G.titulo, peso: 600 }], { y: -1.6, tam: 15 }), ...a.clave('kg', 1.95, G.cuenta, 1, { y: -1.6, dy: 20 })]]]);
  }
  // El reactor: cada gas en su cilindro, a igual presión y temperatura; la tapa sube con los moles.
  if (q.idea === 'razon-molar' && d.filas) {
    const W = 4.7, a = lab()(M, { especies: ES, atomos: AT }, W, corte), F = d.filas.filter(ve), orden = mira ? ['NH₃', 'O₂', 'NO', 'H₂O'] : ['NH₃', 'H₂O'], N = orden.length, r = mira ? 0.86 : 1.05, paso = mira ? 2.32 : 4.4, X = i => (i - (N - 1) / 2) * paso, hz = 0.33, s = a.u * (mira ? 0.98 : 1.1), H = 12 * hz + 0.25;
    const gas = f => { const i = orden.indexOf(f.et), x = X(i), falta = f.oculto === 'der', n = falta ? 0 : num(f.der), z = n * hz, por = 2;
      const dentro = Array.from({ length: n }, (_, j) => { const c = Math.floor(j / por), e = j % por; return a.molecula(`${f.et}${j}`, f.et, [(e ? 1 : -1) * r * 0.43, (e ? 1 : -1) * r * 0.2 * (c % 2 ? 1 : -1), (c + 0.5) * hz * por], s, { adentro: true, viene: [0, 0, 0.8] }); }).flat();
      return [f.et, [...O.pon(`c${i}`, [x, 0, 0], [...dentro, O.torno('v', 0, 0, 0, [[r, 0], [r, H]], 'vidrio', { vidrio: 0.14, abierto: true }), ...(falta ? [] : [O.torno('t', 0, 0, z, [[r * 0.96, 0], [r * 0.96, 0.16]], 'acero'), O.palo('b', [0, 0, z + 0.16], [0, 0, Math.max(H, z) + 0.25], 0.07, 'acero')])]), ...(falta ? [l(`q${i}`, [x, -r, H * 0.42], '?', { tam: 40 })] : []),
        // El nombre va con su coeficiente, así que los cuatro juntos se leen como la ecuación.
        ...a.pie(`n${i}`, x, [{ t: [{ t: texto(f.izq), c: 'f' }, { t: ` ${f.et}` }], peso: 600 }, falta ? '? mol' : { t: `${n} mol`, c: 'f', peso: 600 }, mira && corte >= 4 && ['NH₃', 'H₂O'].includes(f.et) ? `${n} L` : null], { y: -r, tam: 15 })]]; };
    return E(W, H + 1.1, [...(d.ecuacion ? [['la ecuación', [ecuacion(d.ecuacion, H + 0.85)]]] : []), ...F.map(gas), ['la flecha', mira && F.length < 4 ? [] : [flecha('fl', 0, 1.6)]]].filter(p => p[1].length), { aire: 4 });
  }

  // ---------- de gramos a gramos: dos balanzas ----------
  const pesada = (k, x, w, lectura, encima, filas, a) => [...O.balanzaCocina(k, [x, 0, 0], w, lectura, { tam: 17, c: 'o', encima }), ...a.pie(`n${k}`, x, filas, { y: -w * 0.42, tam: 15 })];
  if (q.idea === 'via-de-los-moles' && juega) {
    const W = 4.6, a = L(W), c = d.columnas[0], [mMg, nMg, nO, mO] = c.nodos.map(n => n.texto), w = 3.5, n = num(nMg), base = w * 0.46;
    // Una cosa por mol; si queda medio mol, es la mitad.
    const sitio = [[-0.62, -0.42], [0.62, -0.42], [-0.62, 0.45], [0.62, 0.45]], cada = f => Array.from({ length: Math.ceil(n - 1e-9) }, (_, i) => f(i, Math.min(1, n - i), n <= 1 ? [0, 0] : sitio[i])).flat();
    const rollo = (i, t, [x, y]) => { const r = 0.5 * Math.sqrt(t); return O.pon(`r${i}`, [x, y, base], [O.torno('c', 0, 0, 0, [[r, 0], [r, 0.42]], 'acero'), O.raya('e', Array.from({ length: 49 }, (_, j) => { const f = j / 48, q0 = r * (0.95 - 0.75 * f); return [q0 * Math.cos(f * 7 * PI), q0 * Math.sin(f * 7 * PI), 0.43]; }), 'hierro', { g: 1.2, atras: -0.1 })]); };
    const polvo = (i, t, [x, y]) => O.monton(`m${i}`, [x, y, base], 0.56 * Math.cbrt(t), 0.5 * Math.cbrt(t), 'sal', { granos: 0 });
    const [f0, f1, f2] = c.flechas.map(f => f.texto);
    return E(W, 4.3, [['la ecuación', [ecuacion(c.titulo, 4)]], ['el magnesio', pesada('b0', -2.35, w, mMg.split(' de')[0], cada(rollo), [{ t: mMg, c: 'o', peso: 600 }, { t: f0, peso: 500, tam: 14 }, { t: nMg, c: 'f', peso: 600 }], a)], ['la flecha', [flecha('fl', 0, 0.75), l('fx', [0, -0.6, 0.75], f1, { tam: 14, peso: 500, dy: -17 })]], ['el óxido de magnesio', pesada('b1', 2.35, w, mO.split(' de')[0], cada(polvo), [{ t: nO, c: 'f', peso: 600 }, { t: f2, peso: 500, tam: 14 }, { t: mO, c: 'o', peso: 600 }], a)]]);
  }
  // Los gases, en globos iguales: cada globo es un mol, pese lo que pese.
  if (q.idea === 'via-de-los-moles') {
    const fin = mira && q.paso === 4, W = fin ? 4.9 : 3.75, a = lab()(M, { especies: ES, atomos: AT }, W, corte), nod = d.columnas[0].nodos.filter(ve).map(n => n.texto), oculta = nod.find(t => t.startsWith('?')), busca = r => nod.find(t => r.test(t)), R = 0.84;
    const grupo = (k, e, n, x, filas) => { const S = n === 1 ? [[0, 0.95]] : n === 2 ? [[-0.88, 0.95], [0.88, 0.95]] : [[-0.88, 0.6], [0.88, 0.6], [0, 2.14]]; return [e, [...S.flatMap(([dx, z], i) => O.globo(`${k}${i}`, [x + dx, (i === 2 ? 0.3 : 0), z], R, { cuerda: Math.min(0.9, z), dentro: a.molecula(`${k}m${i}`, e, [0, -R * 0.2, 0], a.u * 1.7, {}) })), ...a.pie(`n${k}`, x, filas.filter(Boolean), { y: -0.8, tam: 15 })]]; };
    const g = t => t && { t, c: 'o', peso: 600 }, m = t => t && { t, c: 'f', peso: 600 }, x0 = fin ? -3.95 : -2.2, x1 = fin ? -1.15 : 1.5, hay3 = busca(/mol de H₂/), col = d.columnas[0], fl = i => { const f = (col.flechas || [])[i]; return f && ve(f) ? { t: f.texto, peso: 500, tam: 14 } : null; };
    return E(W, col.titulo ? 4.7 : 4.1, [...(col.titulo ? [['la ecuación', [ecuacion(col.titulo, 4.45)]]] : []), grupo('gn', 'N₂', 1, x0, [g(busca(/g de N₂/)), fl(0), m(busca(/mol de N₂/))]), ...(hay3 && !fin && fl(1) ? [['la razón molar', [flecha('fr', (x0 + x1) / 2 - 0.42, 0.5), l('fx', [(x0 + x1) / 2 - 0.42, -0.6, 0.5], fl(1).t, { tam: 14, peso: 500, dy: -17 })]]] : []), ...(hay3 ? [grupo('gh', 'H₂', num(hay3), x1, [m(hay3), fl(2), g(busca(/g de H₂/))])] : oculta ? [['la incógnita', [l('qh', [x1, -0.4, 1.7], '?', { tam: 44 }), ...a.pie('nq', x1, [g(oculta)], { y: -0.8, tam: 15 })]]] : []), ...(fin ? [grupo('ga', 'NH₃', 2, 3.05, [g('34 g de NH₃'), m('2 mol de NH₃')]), ['la flecha', [flecha('fl', 0.95, 1)]]] : [])]);
  }

  // ---------- el que se acaba primero ----------
  if (q.idea === 'reactivo-limitante' && d.cajas) { const a = L(4.4, { ...d, columnas: 3 }); return E(4.4, 4.35, a.vasos(d.cajas, { H: 4.1, s: 1.2, flecha: true, duda: q.momento === 'predice', por: 2 })); }

  // ---------- lo que se forma y lo que sobra, en la balanza ----------
  if (q.idea === 'exceso' && d.filas) {
    const F = d.filas.filter(ve).map(f => ({ ...f, tramos: f.tramos.filter(ve) })), suma = f => f.tramos.reduce((t, x) => t + x.m, 0), g = t => `${M.num(t)} g`, W = 4.7;
    const filas = f => [{ t: f.titulo, peso: 600 }, ...f.tramos.map(t => ({ t: [{ t: `${t.sobra ? 'sobra ' : ''}${t.t}: ` }, { t: g(t.m), c: 'o' }] }))];
    if (juega) {
      const a = L(W), w = 3.7, base = w * 0.46, MAT = { Fe: 'hierro', S: 'azufre', FeS: 'carbon' }, R = m => 0.158 * Math.cbrt(m);
      const pila = f => { const an = f.tramos.map(t => R(t.m)), tot = an.reduce((x, y) => x + y, 0) * 2 + 0.12 * (an.length - 1); let x = -tot / 2; return f.tramos.flatMap((t, i) => { const r = an[i], px = x + r; x += 2 * r + 0.12; return [...O.monton(`m${t.t}${t.sobra ? 's' : ''}`, [px, 0, base], r, r * 0.8, MAT[t.t], { granos: 7 }), ...(t.sobra ? [a.aroDe(`ar${i}`, [px, -r, base + r * 0.4], r * 1.06)] : [])]; }); };
      return E(W, 3.5, [[F[0].titulo, pesada('b0', -2.4, w, g(suma(F[0])), pila(F[0]), filas(F[0]), a)], ['la flecha', [flecha('fl', 0, 0.5)]], [F[1].titulo, pesada('b1', 2.4, w, g(suma(F[1])), pila(F[1]), filas(F[1]), a)]]);
    }
    // Un frasco cerrado: nada entra ni sale, y cada molécula es un mol. Antes de responder, el frasco no los cuenta.
    const a = lab()(M, { especies: ES, atomos: AT, columnas: 2 }, W, corte), MM = { 'H₂': 2, 'O₂': 32, 'H₂O': 18 }, w = 3, base = w * 0.46, r = 1.05, H = 2.5, cuenta = mira || q.real;
    // La lectura no cambia aunque todavía no se haya encontrado lo que sobra: el frasco está cerrado.
    const frasco = (k, f, x) => { const dentro = cuenta && f ? a.dentro({ particulas: f.tramos.map(t => ({ e: t.t, n: Math.round(t.m / MM[t.t]), resalta: t.sobra })) }, a.u * 1.15, { r: r * 0.95, z0: 0.1, z1: H * 0.92 }) : [];
      return [f ? f.titulo : 'Después', [...pesada(k, x, w, f ? g(suma(F[0])) : '? g', [], f ? filas(f) : [{ t: 'Después', peso: 600 }], a), ...O.cilindro(`${k}f`, [x, 0, base], r, H, 0, { tapa: true, dentro }).map(c => ({ ...c, atras: (c.atras || 0) - 1 })), ...(f ? [] : [l(`q${k}`, [x, -r, base + H * 0.5], '?', { tam: 40 })])]]; };
    return E(W, 4.3, [frasco('b0', F[0], -2.4), ...(F[1] || q.momento === 'predice' ? [['la flecha', [flecha('fl', 0, 0.5)]], frasco('b1', F[1], 2.4)] : [])], { aire: 4 });
  }

  // ---------- pureza y rendimiento: las piedras, el horno y el balde de cal ----------
  if (q.idea === 'pureza-rendimiento' && Number.isFinite(d.total)) {
    const W = 4.8, a = L(W), pur = juega ? v.p : 100 - d.tramos[0].pct, ren = juega ? v.e : 100 - d.tramos[1].pct, T = d.total, pasos = [], sube = juega || corte >= 1, g = t => `${M.num(t, d.decimales)} g`;
    if (sube && pur < 100) pasos.push(['p', 100 - pur, T * (1 - pur / 100)]); if (corte >= 2 && ren < 100) pasos.push(['e', 100 - ren, T * pur / 100 * (1 - ren / 100)]);
    const puras = mira && corte === 0 ? 10 : Math.round(pur / 10), queda = T - pasos.reduce((t, p) => t + p[2], 0), caliza = Math.round(T / 0.56);
    // Diez piedras: cada una es la décima parte de la caliza. Las de barro no son CaCO₃.
    const lugar = [[-1, 0.35, 0], [0, 0.35, 0], [1, 0.35, 0], [-1.45, -0.45, 0], [-0.5, -0.5, 0], [0.5, -0.5, 0], [1.45, -0.45, 0], [-0.55, 0, 0.62], [0.55, 0, 0.62], [0, 0, 1.2]], orden = [9, 6, 4, 0, 8, 2, 3, 5, 7, 1];
    const piedras = lugar.map(([x, y, z], i) => { const c = O.piedra(`pi${i}`, [-3.15 + x * 0.86, y, z], 0.47); return orden.indexOf(i) < 10 - puras ? c.map(k => ({ ...k, m: 'barro' })) : c.map(k => ({ ...k, m: 'sal' })); }).flat();
    const H = 4.1, r = 0.95, x = 2.95, z = t => H * 0.94 * t / T; let arriba = T;
    const falta = pasos.map(([k, pct, m]) => { const z1 = z(arriba), z0 = z(arriba - m); arriba -= m; const aro = (n, zz) => M.linea(`${k}${n}`, Array.from({ length: 33 }, (_, i) => [x + r * 0.94 * Math.cos(i * PI / 16), r * 0.94 * Math.sin(i * PI / 16), zz]), 'h', { g: 1.8, guion: [5, 4], halo: 0, atras: -0.5 }); return [aro('a', z1), l(`${k}t`, [x, -r, (z0 + z1) / 2], [{ t: `−${M.num(pct)} %`, c: 'h' }], { tam: 15, peso: 600 }), l(`${k}m`, [x - r * 1.12, 0, (z0 + z1) / 2], [{ t: `−${g(m)}`, c: 'h' }], { tam: 14, ancla: 'der' })]; }).flat();
    return E(W, H + 0.3, [['la caliza', [...piedras, ...a.pie('nc', -3.15, [{ t: `${caliza} g de caliza`, peso: 600 }, mira && corte === 0 ? 'si fuera pura' : { t: `${M.num(pur)} % es CaCO₃`, c: 'h' }], { y: -1.1, tam: 14.5 })]], ['el horno', [...O.horno('ho', [0, 0.2, 0], 2.1), ...a.pie('nh', 0, [{ t: 'Horno', peso: 600 }, !mira || corte >= 2 ? { t: `rinde ${M.num(ren)} %`, c: 'h' } : null], { y: -1.1, tam: 14.5 })]],
      ['la cal viva', [...O.cilindro('cv', [x, 0, 0], r, H, 0, { dentro: [O.torno('p', 0, 0, 0, [[r * 0.94, 0.02], [r * 0.94, Math.max(0.05, z(queda))]], 'sal', { g: 0.8, adentro: true })] }), ...falta, ...a.pie('nv', x, [{ t: `CaO: ${g(queda)}`, c: 'o', peso: 600 }, !pasos.length && !juega ? 'sin descontar' : null], { y: -1.1, tam: 14.5 }),
      // El nivel se jala: a la izquierda, lo que deja la pureza; a la derecha, lo que entrega el horno.
      ...(juega ? [M.asa('asa', [x - r, -0.05, z(T * pur / 100)], [{ control: 'p', dir: [0, 0, z(T) / 100] }], 'h'), M.asa('asb', [x + r, -0.05, z(queda)], [{ control: 'e', dir: [0, 0, z(T) * pur / 1e4] }], 'h')] : [])]]], juega ? { dice: 'Jala los círculos del frasco, o usa − y +.', toque: () => null } : undefined);
  }

  // ---------- la masa equivalente: puestos que se vacían ----------
  if (q.idea === 'masa-equivalente' && d.fichas) {
    const W = 4.4, F = d.fichas.filter(ve), a = lab()(M, { especies: { H: [['H', 0, 0]], OH: [['O', -2, 0], ['H', 6, -4]] }, atomos: AT }, W, corte), NOMBRE = { hcl: 'HCl', h2so4: 'H₂SO₄', h3po4: 'H₃PO₄', caoh2: 'Ca(OH)₂', aloh3: 'Al(OH)₃' };
    const suelto = F.find(f => f.t.includes('cedido')), sale = F.find(f => /^(H⁺|OH⁻)$/.test(f.t)), otro = F.filter(f => f !== sale && f !== suelto), esH = juega ? /^h/.test(v.k) : true, puestos = Math.max(otro.reduce((t, f) => t + Math.abs(f.carga) * f.n, 0), (sale || { n: 0 }).n), P = 1.35, xc = 1.05, X = i => xc + (i - (puestos - 1) / 2) * P, z1 = 2.75, z0 = 1.05, r = 0.44;
    const ion = (k, H, p, t, c) => [...a.molecula(k, H ? 'H' : 'OH', p, r / (H ? 4 : 6.6), { viene: [0, 0, 0.9], el: undefined }).map((e, i) => ({ ...e, el: !H && i === 0 ? 'O' : 'H', vidrio: undefined })), l(`${k}t`, [p[0], p[1] - r, p[2]], [{ t, c }], { tam: 16, peso: 600, dy: p[2] === z0 ? 30 : -30 })];
    const nS = sale ? sale.n : 0, arriba = Array.from({ length: puestos }, (_, i) => (i < nS ? ion(`s${i}`, esH, [X(i), 0, z1], sale.t, sale.color) : mira || (suelto && !sale) ? [] : [a.aroDe(`h${i}`, [X(i), 0, z1], r)])).flat();
    let i0 = 0; const abajo = otro.flatMap((f, j) => Array.from({ length: f.n }, (_, n) => { const c = Math.abs(f.carga), xs = Array.from({ length: c }, (_, s) => X(i0 + s)); i0 += c; if (f.t === 'OH⁻') return ion(`o${j}${n}`, false, [xs[0], 0, z0], f.t, f.color); const m = (xs[0] + xs[c - 1]) / 2;
      return [c > 1 ? M.vara(`b${j}${n}`, [xs[0], 0, z0], [xs[c - 1], 0, z0], r * 1.15, undefined, { m: 'plastico' }) : M.esfera(`b${j}${n}`, [m, 0, z0], r * 1.15, undefined, { m: 'plastico' }), ...xs.map((x, s) => l(`g${j}${n}${s}`, [x, -r * 1.2, z0], f.carga < 0 ? '−' : '+', { tam: 22, peso: 700 })), l(`b${j}${n}t`, [m, -r * 1.2, z0], [{ t: f.t, c: f.color }], { tam: 16, peso: 600, dy: 30 })]; }).flat());
    const huecos = mira && !otro.length ? Array.from({ length: puestos }, (_, i) => a.aroDe(`k${i}`, [X(i), 0, z0], r)) : [], frente = Array.from({ length: puestos }, (_, i) => (i < nS && (otro.length || mira) ? [M.linea(`l${i}`, [[X(i), 0, z1 - r * 1.05], [X(i), 0, z0 + r * 1.2]], 't', { g: 2, halo: 0, guion: otro.length ? undefined : [4, 4], atras: 0.2 })] : [])).flat();
    const total = F.reduce((t, f) => t + f.carga * f.n, 0), rot = juega ? NOMBRE[v.k] : 'H₂SO₄';
    return E(W, 3.8, [['el frasco', O.frasco('fr', [-2.9, 0, 0], 3.1, { mat: esH ? 'barro' : 'plastico', rotulo: rot, tam: 14 })], ['los que se van', [...arriba, ...(suelto ? [...ion('su', true, [xc + 1.9, -0.2, z1], suelto.t, suelto.color), M.flecha('sf', [xc + 0.35, -0.2, z0 + 0.75], [xc + 1.45, -0.2, z1 - 0.42], 't', { g: 0.09 })] : [])]], ['los que quedan', [...abajo, ...huecos, ...frente]], ['la cuenta', a.pie('nt', xc, [`${d.neta}: ${total > 0 && !mira ? '+' : ''}${M.num(total)}`], { y: -0.9, tam: 15 })]].filter(p => p[1].length));
  }
  return null;
});
