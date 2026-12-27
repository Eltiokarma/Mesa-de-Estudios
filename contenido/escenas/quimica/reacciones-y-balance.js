/*
 * Reacciones y balance en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de las piezas de
 * contenido/teoria/quimica/reacciones-y-balance.js y pone en la mesa la cosa: los vasos del laboratorio, el horno de cal, la
 * hornilla, el árbol de plata, el frasco de permanganato.
 * Qué dice la profundidad, además de mostrar la cosa:
 *   · balancear es nivelar una balanza: los platillos pesan los átomos de cada lado (Holo.lab, `platillos`), así que quedan a
 *     nivel solo cuando la ecuación cuadra;
 *   · el estado de oxidación es una escalera: el átomo que sube se oxida y el que baja se reduce;
 *   · cada electrón que sale de un átomo tiene que caber en otro: se ven los puestos vacíos y los electrones que sobran.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['quimica.reacciones-y-balance'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l } = M, d = q.datos || {}, corte = (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', v = q.valores || {}, O = M.cosas, PI = Math.PI;
  const E = (W, alto, partes, o) => ({ ...M.actos(partes), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.17, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o }), L = (W, x) => lab()(M, x || d, W, corte);
  const texto = t => (Array.isArray(t) ? t : [t]).map(p => (p && typeof p === 'object' ? p.t : p)).join('');

  // Las especies que la unidad solo escribe: las de las semirreacciones y las de los electrones.
  const AT = { H: { el: 'H', r: 4 }, Hm: { el: 'H', r: 5, carga: '+' }, O: { el: 'O', r: 6 }, N: { el: 'N', r: 6 }, Mn: { el: 'Mn', color: 'f', r: 8 }, Fe: { el: 'Fe', r: 7 }, C: { el: 'C', r: 6 }, e: { el: 'e', color: 'i', r: 4.6, carga: '-' } };
  const ES = { H: [['Hm', 0, 0]], e: [['e', 0, 0]], H2O: [['O', 0, -1], ['H', -6, 4], ['H', 6, 4]], OH: [['O', -3, 0], ['H', 5, -3]], MnO4: [['Mn', 0, 0], ['O', -10, 0], ['O', 10, 0], ['O', 0, -10], ['O', 0, 10]], Mn: [['Mn', 0, 0]], NO3: [['N', 0, 0], ['O', -8, 5], ['O', 8, 5], ['O', 0, -9]], NO: [['N', -5, 0], ['O', 6, 0]], Fe2O3: [['Fe', -7, -5], ['Fe', 7, -5], ['O', -12, 6], ['O', 0, 8], ['O', 12, 6]], CO: [['C', -5, 0], ['O', 6, 0]] };
  const van = (...p) => p.flatMap(([e, n]) => Array.from({ length: n }, () => e));

  // ---------- la cosa de «Lee» ----------
  const humito = (k, x, y, z, h, n = 3) => Array.from({ length: n }, (_, i) => O.raya(`${k}${i}`, Array.from({ length: 9 }, (_, j) => [x + (i - (n - 1) / 2) * h * 0.3 + h * 0.06 * Math.sin(j * 1.1 + i), y, z + j * h / 8]), 'agua', { g: 2.2, halo: 0 }));
  // El vaso con la lámina de zinc: la parte sumergida se viste de cobre.
  const zinc = (k, x, y, h) => { const r = h * 0.38, n = 0.72, a = r * 0.3; return O.cilindro(k, [x, y, 0], r, h, n, { liquido: 'sulfato', claro: 0.5, dentro: [O.caja('pz', -a, -0.05, h * n, a, 0.05, h * 1.3, 'acero', { adentro: false }), O.caja('pc', -a, -0.05, h * 0.05, a, 0.05, h * n, 'cobre', { adentro: true }), ...[0, 1, 2, 3, 4, 5, 6].map(i => M.esfera(`g${i}`, [a * (i % 2 ? 0.7 : -0.6), -0.12, h * (0.1 + i * 0.085)], h * 0.03, undefined, { m: 'cobre', adentro: true, sinSombra: true }))] }); };
  // El árbol de plata: la espiral de cobre con sus cristales.
  const plata = (k, x, y, h) => { const r = h * 0.42, n = 0.72, q0 = r * 0.42, pt = t => [q0 * Math.cos(t * 6 * PI), q0 * Math.sin(t * 6 * PI), h * (0.62 - 0.5 * t)]; return O.cilindro(k, [x, y, 0], r, h, n, { liquido: 'sulfato', claro: 0.42, dentro: [O.raya('e0', [[0, 0, h * 1.28], [0, 0, h * n], pt(0)], 'cobre', { g: 4 }), O.raya('e1', Array.from({ length: 61 }, (_, i) => pt(i / 60)), 'cobre', { g: 4, adentro: true }), ...Array.from({ length: 16 }, (_, i) => { const [a, b, z] = pt((i + 0.5) / 16), f = 1.5; return M.globo(`c${i}`, [a, b, z], [a * (1 + f * (0.5 + (i % 3) * 0.24)), b * (1 + f * (0.5 + (i % 3) * 0.24)), z + h * 0.035 * ((i % 4) - 1)], h * 0.028, h * 0.008, undefined, { m: 'acero', adentro: true, sinSombra: true, filo: 0.8 }); })] }); };
  if (d.vista === 'objeto') {
    const de = (W, alto, partes, o) => { const a = L(W); return E(W, alto, [...partes, ['nombre', a.pie('nb', 0, a.dos(d.nombre, 40), { y: -1, dy: 18 })]], o); };
    if (d.objeto === 'mesa') { const R = 1.12, H = 2.5; return de(4, 4.1, [['las burbujas', O.cilindro('va', [-2.75, 0, 0], R, H, 0.7, { dentro: Array.from({ length: 12 }, (_, i) => M.esfera(`b${i}`, [0.62 * Math.cos(i * 2.4) * (0.4 + (i % 3) * 0.3), 0.5 * Math.sin(i * 2.4), H * (0.07 + 0.056 * i)], 0.07 + (i % 3) * 0.025, undefined, { m: 'papel', vidrio: 0.8, adentro: true, sinSombra: true, filo: 0.8 })) })],
      ['el sólido', O.cilindro('vb', [0, 0, 0], R, H, 0.7, { dentro: [O.torno('s', 0, 0, 0.04, [[R * 0.88, 0], [R * 0.7, H * 0.07], [R * 0.3, H * 0.14], [0, H * 0.15]], 'barro', { adentro: true })] })], ['el calor', [...O.cilindro('vc', [2.75, 0, 0], R, H, 0.7), ...humito('hu', 2.75, 0, H + 0.25, 1.1)]]]); }
    if (d.objeto === 'horno') return de(3.3, 4.6, [['el horno de cal', O.horno('ho', [0, 0, 0], 3.9)]]);
    if (d.objeto === 'cocina') return de(3, 3.4, [['la hornilla', O.hornilla('hn', [0, 0, 0], 1.75, { llama: true })], ['la olla', O.olla('ol', [0, 0, 0.86], 1.2, { hornilla: false })]]);
    if (d.objeto === 'zinc') return de(3, 4.1, [['el zinc en el sulfato', zinc('vz', 0, 0, 3)]]);
    if (d.objeto === 'plata') return de(3, 4.1, [['el árbol de plata', plata('vp', 0, 0, 3)]]);
    if (d.objeto === 'permanganato') return de(3.2, 3.3, [['el frasco', O.frasco('fr', [-1.35, 0, 0], 3, { mat: 'permanganato', rotulo: d.etiqueta, tam: 15 })], ['el vaso', O.vaso('va', [1.6, 0, 0], 2.3, { r: 0.95, liquido: 'permanganato', lleno: 0.68 })]]);
    return null;
  }

  // ---------- partículas en su vaso o en su frasco ----------
  if (q.idea === 'indicios' && d.cajas) {
    const W = 4.4, a = L(W), cs = d.cajas, H = 4.1;
    // En «Juega», cada fenómeno trae su cosa: vapor sobre el agua que hierve, el termómetro de la cal viva.
    const k = v.k, extra = q.momento !== 'juega' ? [] : k === 'hervir' ? [['el vapor', humito('hu', 2.25, 0, H + 0.2, 0.9)]] : k === 'calor' ? [['el termómetro', cs.flatMap((c, i) => O.termometro(`te${i}`, [(i - 0.5) * 4.5 + 1.15, 0.3, 0.5], H + 0.5, i ? 0.25 + 0.6 * Math.min(1, (v.t || 0) / 8) : 0.25))]] : [];
    if (cs.length === 1) { const c = cs[0]; return E(4.4, H + 0.2, a.vasos([{ ...c, titulo: c.titulo }], { R: 2.5, H, s: 1.25, por: 3 })); }
    return E(W, H + (extra.length ? 0.9 : 0.25), [...a.vasos(cs, { H, flecha: d.flechas, por: 2 }), ...extra]);
  }
  // A, B, X e Y son átomos cualesquiera: no llevan el color de un elemento, sino cuatro materiales que no se confunden.
  if (q.idea === 'clasificar' && d.cajas) { const LETRA = { A: 'carbon', B: 'papel', X: 'bronce', Y: 'teja' }, a = L(4.4, { ...d, atomos: Object.fromEntries(Object.entries(d.atomos).map(([k, t]) => [k, { ...t, m: LETRA[k] }])) }); return E(4.4, 4.2, a.vasos(d.cajas, { H: 3.8, s: 1.5, flecha: true, por: 2 })); }

  // ---------- clasificar: dos fuegos, y hacia dónde va el calor ----------
  if (d.columnas) {
    const W = 4.6, a = L(W), ve = c => d.columnas[c].nodos.map(n => (a.ve(n) ? n.texto : null)), [f, c] = [ve(0), ve(1)], corto = t => t && t.split(':')[0], dos = !!f[3], x0 = dos ? -2.35 : 0, w = dos ? 3 : 3.7;
    const rayo = (k, p, z) => M.flecha(k, p, z, 'h', { g: 0.13, atras: -2 });
    return E(W, 4.9, [['el horno de cal', [...O.horno('ho', [x0, 0, 0], w), ...a.pie('nh', x0, [f[1] && { t: f[1], peso: 600 }, c[1] && { t: c[1], c: 'h', peso: 600 }], { y: -1.6, tam: 15 })]], ['el calor que entra', c[1] ? [rayo('ca', [x0 - w * 0.62, -1.9, w * 0.42], [x0 - w * 0.2, -1.9, w * 0.13]), l('ct', [x0 - w * 0.6, -1.9, w * 0.46], [{ t: 'calor', c: 'h' }], { tam: 15, dy: -10 })] : []],
      ['la hornilla', dos ? [...O.hornilla('hn', [2.35, 0, 0], 1.25, { llama: true }), ...a.pie('nn', 2.35, [{ t: corto(f[3]), peso: 600 }, { t: c[3], c: 'h', peso: 600 }], { y: -1.6, tam: 15 })] : []], ['el calor que sale', dos ? [rayo('sa', [2.35, 0, 1.55], [2.35, 0, 2.75]), l('st', [2.35, 0, 2.8], [{ t: 'calor', c: 'h' }], { tam: 15, dy: -12 })] : []]]);
  }

  // ---------- tanteo: la balanza de los átomos ----------
  if (q.idea === 'tanteo' && d.cajas) {
    const delante = cs => cs.map(c => ({ ...c, atras: (c.atras || 0) - 6 }));
    const W = 4.4, a = L(W), [I, D] = d.cajas, lista = c => a.vivas(c).map(p => p.e), B = a.platillos(lista(I), lista(D), 2.35, { duda: true, vacia: true, s: 0.92 });
    const pie = (k, x, c) => [...a.pie(`n${k}`, x, [{ t: c.titulo, peso: 600 }], { y: -1.6, tam: 15 }), ...a.clave(`k${k}`, x, c.cuenta, 1, { y: -1.6, dy: 19, por: 3 })];
    return E(W, B.alto + 0.5, [['la balanza', B.balanza], [I.titulo, [...B.izq, ...pie('i', B.xi, I)]], [D.titulo, [...B.der, ...pie('d', B.xd, D)]], ...(q.real ? [['el agua oxigenada', delante(O.frasco('ao', [0, -1.7, 0], 1.5, { mat: 'barro', rotulo: 'H₂O₂', tam: 12 }))]] : mira ? [['el clavo', delante(O.clavo('cl', [0, -1.7, 0], 1.6, { oxido: corte >= 1 }))]] : [])]);
  }

  // ---------- la escalera del estado de oxidación ----------
  if (d.elementos && Number.isFinite(d.min)) {
    const n = Math.round((d.max - d.min) / d.paso) + 1, W = 4.7, sw = 2 * W * 0.985 / n, hz = 0.4, F = 0.95, X = e => (e - (d.min + d.max) / 2) * sw, Z = e => (e - d.min + 1) * hz, a = L(W), r = 0.33;
    const grada = Array.from({ length: n }, (_, i) => { const e = d.min + i * d.paso; return [O.caja(`g${i}`, X(e) - sw / 2, -F, 0, X(e) + sw / 2, F, Z(e), e === 0 ? 'tabla' : 'madera', { junto: 'gr', atras: 3 - i * 0.01 }), l(`gn${i}`, [X(e), -F - 0.02, Z(e)], M.num(e), { tam: 15, peso: e === 0 ? 700 : 500, dy: 12 })]; }).flat();
    const MAT = { Zn: 'acero', Cu: 'cobre', Ag: 'acero', Mg: 'acero' }, saltos = d.elementos.filter(e => e.tipo === 'salto'), cuenta = q.idea === 'oxida-reduce';
    const atomos = saltos.map((s, i) => { const visto = a.ve(s), y = i ? 0.5 : -0.5, el = (/(?:^|\s)([A-Z][a-z]?)(?=:)/.exec(s.rotulo) || [])[1], bola = (k, e, o) => M.esfera(k, [X(e), y, Z(e) + r], r, undefined, { ...(MAT[el] ? { m: MAT[el] } : { el }), txt: undefined, ...o }), de = [X(s.a), y - 0.1, Z(s.a) + r], sube = s.b > s.a, ne = Math.abs(s.b - s.a), alto = Math.max(Z(s.a), Z(s.b)) + r * 2 + 0.34 + i * 1.02;
      if (!visto) return [s.rotulo.split(':')[0], []];
      const arco = Array.from({ length: 13 }, (_, j) => { const t = j / 12, x = X(s.a) + (X(s.b) - X(s.a)) * t, z0 = Z(s.a) + r * 2 + (Z(s.b) - Z(s.a)) * t; return [x, y - 0.1, z0 + (alto - 0.18 - Math.max(Z(s.a), Z(s.b)) - r * 2) * Math.sin(PI * t) ** 0.8]; });
      return [s.rotulo.split(':')[0], [bola(`f${i}`, s.a, { hueco: true, op: 0.6 }), bola(`b${i}`, s.b, { viene: [X(s.a) - X(s.b), 0, Z(s.a) - Z(s.b)], arco: 0.8 }), M.linea(`a${i}`, arco.slice(0, 12), 'o', { g: 3.2, atras: -3 }), M.flecha(`p${i}`, arco[11], [X(s.b), y - 0.1, Z(s.b) + r * 2 + 0.03], 'o', { g: 0.08, atras: -3 }), l(`t${i}`, [(X(s.a) + X(s.b)) / 2, y - 0.1, alto], [{ t: s.rotulo, c: 'o' }], { tam: 15, peso: 600, dy: -8 }),
        ...(cuenta ? [...a.molecula(`e${i}`, 'e', [X(s.b) + (sube ? r * 1.7 : -r * 1.9), y - r, Z(s.b) + r * 1.1], a.u * 0.9, { atras: -3 }).map(c => ({ ...c, c: c.t === 'esfera' ? 'i' : c.c })), l(`m${i}`, [X(s.b) + (sube ? r * 1.7 : -r * 1.9), y - r, Z(s.b) + r * 1.1], [{ t: `${sube ? '−' : '+'}${ne}`, c: 'i' }], { tam: 14, dy: -15, atras: -3 })] : [])]]; });
    // La reacción de verdad, detrás de los escalones bajos.
    const k = q.momento === 'juega' ? v.k : mira ? 'zn' : null, y = 1.9, x = -W * 0.62;
    const cosa = k === 'zn' ? ['el vaso con zinc', zinc('vz', x, y, 2.6)] : k === 'cu' ? ['el árbol de plata', plata('vp', x, y, 2.6)] : k === 'mg' ? ['la cinta de magnesio', [...O.mechero('mc', [x - 0.2, y, 0], 2.1)]] : k === 'h2' ? null : q.momento === 'predice' ? ['el alto horno', O.altoHorno('ah', [x - 0.2, y, 0], 3.9)] : null;
    return E(W, 5.2, [...(cosa ? [cosa] : []), ['la escalera', [...grada, l('eo', [X(d.min) - sw / 2, -F, 0], [{ t: 'estado de oxidación, EO', c: 'o' }], { tam: 14, ancla: 'izq', dy: 15 })]], ...atomos.filter(p => p[1].length)], { vuelca: 0.2 });
  }

  // ---------- electrones que se entregan y puestos que los reciben ----------
  const num = t => parseInt(texto(t).replace('−', '-'), 10);
  // La ecuación con sus coeficientes de ahora, escrita arriba: es la que se está cuadrando.
  const ecuacion = z => (d.ecuacion ? [['la ecuación', [l('ecu', [0, 0, z], (Array.isArray(d.ecuacion) ? d.ecuacion : [d.ecuacion]).map(p => (typeof p === 'string' ? { t: p } : { t: p.t, c: (p.v || '').replace('c-', '') || undefined })), { tam: 15.5, peso: 600 })]]] : []);
  if (q.idea === 'cambio-eo' && d.vista === 'inventario') {
    const W = 4.6, a = lab()(M, { especies: ES, atomos: AT }, W, corte), u = a.u, F = d.filas.filter(f => (f.desde || 0) <= corte), fila = et => F.find(f => f.et === et), juega = q.momento === 'juega';
    const da = juega ? { n: num(fila('átomos').izq), por: 2, m: 'cobre', t: 'Cu' } : { n: fila('unidades') ? num(fila('unidades').der) : 1, por: num(fila('por unidad').der), e: 'CO', t: 'CO' };
    const toma = juega ? { n: num(fila('átomos').der), por: 1, m: 'acero', t: 'Ag⁺' } : { n: fila('unidades') ? num(fila('unidades').izq) : 1, por: num(fila('por unidad').izq), e: 'Fe2O3', t: 'Fe₂O₃' };
    const total = [da.n * da.por, toma.n * toma.por], pasa = Math.min(...total), r = 0.42, z1 = 3.25, z0 = 0.95, y1 = 0.5, y0 = -0.7, R = u * 5.6, paso = Math.min(1.5, 2 * (W - 0.5) / Math.max(da.n, 1));
    const tabla = (k, z, y) => [O.caja(`${k}t`, -W * 0.96, y - 0.55, z - 0.14, W * 0.96, y + 0.55, z, 'madera', { junto: k, atras: 4 }), ...[-1, 1].map(s => O.caja(`${k}p${s}`, s * W * 0.9 - 0.09, y - 0.4, 0, s * W * 0.9 + 0.09, y + 0.4, z - 0.14, 'tabla', { junto: k, atras: 4.1 }))];
    const cuerpo = (k, g, x, y, z) => (g.e ? a.molecula(k, g.e, [x, y, z + r], u * (g.e === 'CO' ? 1.5 : 1.9), { atras: 0 }) : [M.esfera(k, [x, y, z + r], r, undefined, { m: g.m })]);
    const electron = (k, p, o) => a.molecula(k, 'e', p, R / 4.6, o), hueco = (k, p) => a.aroDe(k, p, R * 1.05);
    // Los puestos: arriba los que entregan, abajo los que reciben, cada uno frente al suyo.
    const xDe = (i, n, p) => (i - (n - 1) / 2) * p, da1 = Array.from({ length: total[0] }, (_, i) => { const g = Math.floor(i / da.por); return [xDe(g, da.n, juega ? 1.9 : 2.6) + ((i % da.por) - (da.por - 1) / 2) * R * 2.3, y1 - 0.5, z1 + r * 2 + R * 1.15]; });
    const pt = juega ? 1.3 : 0, to = Array.from({ length: total[1] }, (_, i) => { const g = Math.floor(i / toma.por); return [xDe(g, toma.n, pt || 3) + ((i % toma.por) - (toma.por - 1) / 2) * R * 2.5, y0 - 0.5, z0 + r * 2 + R * 1.25 + (juega ? 0 : u * 6)]; });
    const listo = juega ? true : corte >= 2, iguales = total[0] === total[1];
    return E(W, d.ecuacion ? 6 : 5.4, [...ecuacion(5.65), ['la repisa de arriba', tabla('ra', z1, y1)], ['los que entregan', [...Array.from({ length: da.n }, (_, i) => cuerpo(`da${i}`, da, xDe(i, da.n, juega ? 1.9 : 2.6), y1, z1)).flat(), l('dt', [-W * 0.94, y1 - 0.6, z1], [{ t: `${da.n} ${da.t}: ` }, { t: `${total[0]} e⁻`, c: 'i' }], { tam: 15, peso: 600, ancla: 'izq', dy: 17 })]],
      ['la repisa de abajo', tabla('rb', z0, y0)], ['los que reciben', [...Array.from({ length: toma.n }, (_, i) => cuerpo(`to${i}`, toma, xDe(i, toma.n, pt || 3), y0, z0)).flat(), l('tt', [-W * 0.94, y0 - 0.6, z0], [{ t: `${toma.n} ${toma.t}: ` }, { t: `${total[1]} e⁻`, c: 'i' }], { tam: 15, peso: 600, ancla: 'izq', dy: 17 })]],
      ['los electrones', [...da1.flatMap((p, i) => (listo && i < pasa ? [] : electron(`el${i}`, p, { atras: -3 }))), ...to.flatMap((p, i) => (listo && i < pasa ? electron(`el${i}`, p, { atras: -3, viene: [0, 0, 1.6] }) : [hueco(`hu${i}`, p)]))]],
      ...(listo ? [['la cuenta', [l('ig', [W * 0.94, y0 - 0.6, z0], iguales ? 'nadie se queda sin puesto' : total[0] > total[1] ? `sobran ${total[0] - total[1]} e⁻` : `faltan ${total[1] - total[0]} e⁻`, { tam: 14, ancla: 'der', dy: 17 })]]] : [])], { vuelca: 0.12 });
  }

  // ---------- ion-electrón: la balanza, y la carga de cada lado ----------
  if (q.idea === 'ion-electron' && d.vista === 'inventario') {
    const W = 4.6, a = lab()(M, { especies: ES, atomos: AT }, W, corte), juega = q.momento === 'juega', w = v.w || 0, h = v.h || 0, e = v.e || 0;
    const izq = juega ? van(['MnO4', 1], ['H', h], ['e', e]) : mira ? (corte >= 4 ? van(['NO3', 1], ['H2O', 4], ['e', 3]) : van(['NO3', 1], ['H', corte >= 2 ? 4 : 0], ['e', corte >= 3 ? 3 : 0])) : van(['NO3', 1]);
    const der = juega ? van(['Mn', 1], ['H2O', w]) : mira ? van(['NO', 1], ['H2O', corte >= 1 ? 2 : 0], ['OH', corte >= 4 ? 4 : 0]) : van(['NO', 1], ['H2O', q.real ? 2 : 0]);
    const B = a.platillos(izq, der, 2.45, { s: 0.84 }), F = d.filas.filter(f => (f.desde || 0) <= corte), sg = f => (f.igual === undefined ? '' : f.igual ? ' ✓' : ' ≠');
    const pie = (k, x, lado) => a.pie(`n${k}`, x, F.map(f => ({ t: `${f.et === 'básico' ? '' : `${f.et}: `}${texto(f[lado])}${lado === 'der' ? sg(f) : ''}`, c: f.colorEt })), { y: -1.6, tam: 15 });
    return E(W, B.alto + (d.ecuacion ? 1 : 0.4), [...ecuacion(B.alto + 0.65), ['la balanza', B.balanza], ['el lado izquierdo', [...B.izq, ...pie('i', B.xi, 'izq')]], ['el lado derecho', [...B.der, ...pie('d', B.xd, 'der')]]], { aire: 4 });
  }
  return null;
});
