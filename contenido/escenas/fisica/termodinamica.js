/*
 * Termodinámica en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). No calcula nada: lee los datos de la pieza fis-termo.
 *   · el cilindro tiene pistón de acero, manómetro y termómetro. El alto del gas es su volumen, a escala, y adentro van siempre
 *     las mismas bolitas: si el pistón baja, quedan más juntas. La traba son dos pernos; la funda es de tecnopor, cortada;
 *   · la energía llena tubos de vidrio sobre una repisa, que es el cero: lo positivo sube y lo negativo cuelga;
 *   · el diagrama P–V va en la pizarra, al lado del cilindro o, si el camino se cierra, del pistón con su volante, que repite;
 *   · la caldera, la refrigeradora y el árbol son los focos. El grueso de cada flecha es la energía que lleva.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['fisica.termodinamica'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const O = M.cosas, G = Math.PI / 180, mira = q.momento === 'mira', d = q.datos.pasos ? q.datos.pasos[Math.max(0, Math.min(q.datos.pasos.length - 1, (q.estado && q.estado.paso) || 0))] : q.datos;
  const E = (W, H, partes, o) => ({ ...M.actos(partes.filter(p => p[1].length)), caja: [W, 1.3, H], ancho: W, alto: H, vuelca: 0.12, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o });
  // «T_{e} = 60 °C» lleva subíndice.
  const partes = (t, c) => String(t).split(/(_\{[^}]*\})/).filter(Boolean).map(s => (s.startsWith('_{') ? { t: s.slice(2, -1), sub: true, c } : { t: s, c }));
  const l = (k, p, t, o = {}) => M.l(k, p, partes(t, o.c), { tam: 14.5, peso: 600, ...o, c: undefined }), num = t => { const m = /[-−]?\d+(?:,\d+)?/.exec(t || ''); return m ? +m[0].replace('−', '-').replace(',', '.') : null; };
  // Filas al pie de un objeto: [texto, color] o texto.
  const pie = (k, x, filas, y = -1.2) => filas.filter(f => f && (!Array.isArray(f) || f[0])).map((f, i) => { const [t, c] = Array.isArray(f) ? f : [f]; return l(`${k}${i}`, [x, y, 0], t, { c, peso: c ? 700 : 600, dy: 16 + i * 17 }); });
  const delante = (cs, n = 1) => cs.map(b => ({ ...b, atras: (b.atras || 0) - n }));

  const LL = 6;
  // El cilindro de pie en (x, 0): r, su radio; H, el alto del gas a 6 litros.
  const cilindro = (k, x, c, r, H) => {
    const z = c.fuego ? r * 0.46 : 0.24, zg = z + 0.08 + H * Math.max(0.08, Math.min(1, c.V / LL)), P = num(c.P), T = num(c.T), y = -r, zp = zg + r * 0.3, alza = c.pesa ? r * 1.3 : r * 0.55;
    return O.pon(k, [x, 0, 0], [
      ...(c.fuego ? O.hornilla('ho', [0, 0, 0], r, { llama: true }) : [O.torno('ba', 0, 0, 0, [[r * 1.16, 0], [r * 1.16, 0.24]], c.funda ? 'tiza' : 'madera')]),
      ...Array.from({ length: 14 }, (_, i) => M.esfera(`g${i}`, [r * 0.8 * Math.cos(i * 137.5 * G) * Math.sqrt((i + 0.5) / 14), r * 0.8 * Math.sin(i * 137.5 * G) * Math.sqrt((i + 0.5) / 14), z + 0.2 + (zg - z - 0.34) * ((i * 0.382 + 0.1) % 1)], r * 0.075, undefined, { m: 'tiza', sinSombra: true })),
      O.torno('pi', 0, 0, zg, [[r * 0.95, 0], [r * 0.95, r * 0.3]], 'acero'), ...(c.pesa ? O.pesa('pe', [0, 0, zp], r * 0.56) : [O.palo('va', [0, 0, zp], [0, 0, zp + r * 0.4], r * 0.1, 'acero'), O.palo('as', [-r * 0.36, 0, zp + r * 0.45], [r * 0.36, 0, zp + r * 0.45], r * 0.1, 'tabla')]),
      ...(c.traba ? [-1, 1].map(s => O.palo(`tr${s}`, [s * r * 1.3, -0.02, zp + 0.09], [s * r * 0.5, -0.02, zp + 0.09], 0.09, 'bronce')) : []),
      O.torno('vi', 0, 0, z, [[r, 0], [r, H + 0.55]], 'vidrio', { vidrio: 0.16, abierto: true }),
      ...(c.funda ? [-1, 1].map(s => O.caja(`fu${s}`, s > 0 ? r * 1.03 : -r * 1.42, -r * 0.2, 0.02, s > 0 ? r * 1.42 : -r * 1.03, r * 1.3, z + H + 0.55, 'tiza')).concat(O.caja('fa', -r * 1.42, r * 1.05, 0.02, r * 1.42, r * 1.3, z + H + 0.55, 'tiza', { atras: 1 })) : []),
      ...(T === null ? [] : delante(O.termometro('te', [r * 0.52, y, z + 0.1], Math.min(H, 2.3) * 0.86, 0.1 + 0.8 * T / 700, { rayas: 7 }))),
      ...(P === null || c.funda ? [] : [O.palo('ca', [-r, -0.05, z + 0.28], [-r * 1.42, -0.05, z + 0.28], 0.06, 'bronce'), ...O.manometro('ma', [-r * 1.42, -0.1, z + 0.62], r * 0.4, P / 600)])]).concat(
      c.Q ? [M.flecha(`${k}q`, c.Q.sale ? [x + r * 0.55, y - 0.4, z + 0.4] : [x + r * 1.95, y - 0.4, z * 0.4], c.Q.sale ? [x + r * 1.95, y - 0.4, z + 0.4] : [x + r * 0.62, y - 0.4, z * 0.4 + 0.18], 'f', { g: 0.11, atras: -2 })] : [],
      c.W ? [M.flecha(`${k}w`, [x - r * 1.3, y, c.W.baja ? zp + alza + 0.75 : zp + 0.15], [x - r * 1.3, y, c.W.baja ? zp + 0.05 : zp + 0.95], 't', { g: 0.11, atras: -2 })] : []);
  };
  const lecturas = (k, x, c, z) => [c.T && l(`${k}T`, [x, 0, z], c.T, { c: 'h', peso: 700, tam: 16, dy: c.P ? -19 : 0 }), c.P && l(`${k}P`, [x, 0, z], c.P, { c: 'o', peso: 700, tam: c.P.length > 13 ? 14 : 16 })].filter(Boolean);
  const abajo = c => [c.titulo, c.Q && [c.Q.texto, 'f'], c.W && [c.W.texto, 't'], c.abajo].filter(Boolean);
  const nombreDe = c => (c.funda ? 'el cilindro forrado' : c.traba ? 'el cilindro trabado' : 'el cilindro');

  // La pizarra P–V, con una flecha a la mitad de cada tramo.
  const pizarra = (W, p, s) => {
    const cu = [...(p.curvas || []).map(c => ({ ...c, color: 'tinta', discontinua: true })), ...(p.caminos || []).map(c => ({ puntos: c.puntos, color: 'tinta', discontinua: c.punteado }))];
    const e = { x: { min: 0, nombre: 'V', unidad: 'L', color: 'i', ...p.x }, y: { min: 0, nombre: 'P', unidad: 'kPa', color: 'o', ...p.y }, curvas: cu, puntos: (p.puntos || []).map(q => ({ x: q.V, y: q.P, color: 'tinta', guias: q.guias, abierto: q.abierto })) }, g = lab()(M, e, W, 0).grafica(e, s), Y = -0.35;
    // El área es el trabajo: el mismo carbón que llena el tubo de W.
    const areas = (p.areas || []).map((a, i) => O.cara(`ar${i}`, (a.cerrada ? a.puntos : [[a.puntos[0][0], 0], ...a.puntos, [a.puntos[a.puntos.length - 1][0], 0]]).map(([v, w]) => [g.X(v), -0.08, g.Z(w)]), 'carbon', { a: 0.34, a0: 0.34, borde: 0, atras: 0.2, sinSombra: true }));
    const puntas = (p.caminos || []).flatMap((c, i) => c.puntos.slice(1).flatMap((b, j) => { const a = c.puntos[j], A = [g.X(a[0]), g.Z(a[1])], B = [g.X(b[0]), g.Z(b[1])], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = Math.min(0.5, 0.42 / (L || 1)) / 2; return L < 0.5 ? [] : [M.flecha(`pf${i}${j}`, [A[0] + (B[0] - A[0]) * (0.5 - u), Y, A[1] + (B[1] - A[1]) * (0.5 - u)], [A[0] + (B[0] - A[0]) * (0.5 + u), Y, A[1] + (B[1] - A[1]) * (0.5 + u)], undefined, { m: 'noche', g: 0.1, atras: -2 })]; }));
    const rot = [...(p.caminos || []).filter(c => c.rotulo).map((c, i) => l(`pr${i}`, [g.X(c.en[0]), Y, g.Z(c.en[1])], c.rotulo, { peso: 700, tam: 16, dy: -16, atras: -3 })), ...(p.areas || []).filter(a => a.rotulo).map((a, i) => l(`pa${i}`, [g.X(a.en[0]), Y, Math.max(g.Z(a.en[1]), s.z0 + 0.34)], a.rotulo, { peso: 700, tam: 15, atras: -3 })), ...(p.puntos || []).filter(q => q.rotulo).map((q, i) => l(`pp${i}`, [g.X(q.V), Y, g.Z(q.P)], q.rotulo, { peso: 700, tam: 15, dx: q.lado === 'izq' ? -11 : 11, dy: -9, atras: -3 }))];
    return [...g.cuerpos, ...areas, ...puntas, ...rot];
  };
  // Tubos de vidrio sobre la repisa del cero.
  const barras = (p, x0, x1) => {
    const n = p.barras.length, z0 = 2.35, u = 1.55 / p.max, X = i => x0 + (x1 - x0) * (i + 0.5) / n, r = 0.42;
    return [O.caja('re', x0, -0.55, z0 - 0.09, x1, 0.55, z0 + 0.09, 'madera'), ...[x0 + 0.14, x1 - 0.14].map((x, i) => O.palo(`rp${i}`, [x, 0.4, 0], [x, 0.4, z0], 0.09, 'tabla', { atras: 1 })), l('r0', [x0, -0.55, z0], '0', { ancla: 'der', dx: -5, peso: 700 }),
      ...p.barras.flatMap((b, i) => { const v = Math.max(-1.12, Math.min(1.12, b.valor / p.max)) * p.max, a = Math.abs(v) * u, z = v < 0 ? z0 - 0.09 - a : z0 + 0.09, c = b.color || 't', tip = v < 0 ? z : z0 + 0.09 + a;
        return [O.torno(`bv${i}`, X(i), 0, v < 0 ? z0 - 0.09 - 1.72 : z0 + 0.09, [[r, 0], [r, 1.72]], 'vidrio', { vidrio: 0.16, abierto: true }), ...(a > 0.01 ? [{ k: `bl${i}`, t: 'torno', p: [X(i), 0, z, r * 0.9, 0, r * 0.9, a], ...(b.color ? { c: b.color } : { m: 'carbon' }), vidrio: b.tenue ? 0.42 : 0.92 }] : []),
          l(`bt${i}`, [X(i), -0.5, tip], b.texto, { c, peso: 700, tam: b.texto === '?' ? 24 : 15, dy: v < 0 ? 15 : -13, atras: -2 }), l(`bn${i}`, [X(i), -0.5, 0], b.rotulo, { c, peso: 700, tam: 17, dy: 6, atras: -2 }), ...(b.sub ? [l(`bs${i}`, [X(i), -0.5, 0], b.sub, { tam: 14, dy: 23, atras: -2 })] : [])]; }), ...(p.nota ? [l('bo', [(x0 + x1) / 2, -0.5, 0], p.nota, { tam: 13.5, dy: 42 })] : [])];
  };
  // Un pistón con su biela y su volante: vuelve siempre al punto de partida.
  const volante = (k, x, R, zc, a = 40) => { const w = [x + R * 0.62 * Math.cos(a * G), -0.2, zc + R * 0.62 * Math.sin(a * G)]; return O.pon(k, [0, 0, 0], [O.torno('b', x, 0, 0, [[R * 0.8, 0], [R * 0.8, 0.14]], 'madera'), O.palo('p', [x, 0.18, 0.1], [x, 0.18, zc], 0.12, 'tabla'), ...O.rueda('r', [x, 0, zc - R], R, { g: R * 0.13 }), M.esfera('m', w, 0.1, undefined, { m: 'bronce', atras: -1 })]); };

  if (d.escena === 'cilindro') {
    const c = d.cil, p = d.panel;
    if (!p) return E(3.6, 5, [[nombreDe(c), cilindro('ci', 0, c, 1.1, 2.5)], ['los letreros', [...lecturas('le', 0, c, 4.95), ...pie('lp', 0, abajo(c))]]]);
    const W = 5, x = p.tipo === 'pv' ? -3.3 : -3.2;
    return E(W, 5.1, [[nombreDe(c), cilindro('ci', x, c, 0.82, 2.2)], ['los letreros', [...lecturas('le', x, c, 4.75), ...pie('lp', x, abajo(c))]], p.tipo === 'pv' ? ['la pizarra', pizarra(W, p, { x0: -0.65, x1: 4.55, z0: 1.05, z1: 4.6 })] : ['los tubos de energía', barras(p, -1.1, 4.7)]], { vuelca: 0.1 });
  }

  if (d.escena === 'dos') return E(4.8, 5, d.cils.slice(0, 2).map((c, i) => { const x = i ? 2.4 : -2.4; return [`${nombreDe(c)} ${i + 1}`, [...cilindro(`c${i}`, x, c, 0.95, 2.4), ...lecturas(`l${i}`, x, c, 4.7), ...pie(`p${i}`, x, abajo(c))]]; }));

  if (d.escena === 'pv') {
    const W = 5, cs = d.caminos || [], f = (cs[0] || { puntos: [] }).puntos, cierra = f.length > 2 && f[0].join() === f[f.length - 1].join(), fin = f[f.length - 1] || [3, 100], tx = (d.textos || []).map((t, i) => l(`tx${i}`, [3.1, 0, 5.05], t.t, { c: t.color, peso: 700, tam: 16, dy: -14 }));
    return E(W, 5.1, [cierra ? ['el motor', [...volante('vo', -3.75, 0.86, 1.25), ...pie('vp', -3.75, ['repite', 'el ciclo'])]] : ['el cilindro', [...cilindro('ci', -3.7, { V: fin[0], pesa: true }, 0.72, 2.2), ...pie('cp', -3.7, [[`${M.num(fin[0])} L al final`, 'i']])]], ['la pizarra', pizarra(W, d, { x0: -1.55, x1: 4.55, z0: 1.05, z1: 4.6 })], ...(tx.length ? [['el resultado', tx]] : [])], { vuelca: 0.1 });
  }

  if (d.escena === 'motor') {
    const W = 4.9, refri = d.modo === 'refri', max = d.max || Math.max(1, d.qcal, d.w, d.qfrio), g = v => 0.055 + 0.2 * Math.max(0, v || 0) / max, xh = -3.85, xc = 3.85, z = 1.2, fl = (k, a, b, v, c) => M.flecha(k, a, b, c, { g: g(v), atras: -1 }), S = (a, b) => (refri ? [b, a] : [a, b]);
    const caldera = [O.caja('ch', xh - 0.8, -0.7, 0, xh + 0.8, 0.7, 0.8, 'ladrillo'), O.hueco('cb', xh - 0.42, xh + 0.42, 0.08, 0.6, -0.72, 'noche', { a: 0.9, a0: 0.9 }), ...O.fuego('cf', xh, -0.78, 0.08, 0.2, 0.48), O.torno('ct', xh, 0, 0.8, [[0.72, 0], [0.76, 0.1], [0.76, 1.15], [0.6, 1.45], [0.3, 1.6]], 'cobre'), O.palo('cc', [xh - 0.1, 0.1, 2.3], [xh - 0.1, 0.1, 3.1], 0.17, 'hierro'), ...O.manometro('cm', [xh + 0.05, -0.85, 1.55], 0.3, 0.7)];
    const cocina = [O.caja('mt', xh - 0.85, -0.6, 1.05, xh + 0.85, 0.6, 1.2, 'madera'), ...[-0.7, 0.7].flatMap((x, i) => [-0.45, 0.45].map((y, j) => O.palo(`mp${i}${j}`, [xh + x, y, 0], [xh + x, y, 1.05], 0.07, 'tabla'))), ...O.jarra('ja', [xh - 0.35, 0, 1.2], 1, { liquido: 'chicha' }), ...O.plato('pl', [xh + 0.42, -0.1, 1.2], 0.36), ...O.queso('qu', [xh + 0.42, -0.1, 1.24], 0.22)];
    const aire = [O.torno('pa', xc, 0, 0, [[0.95, 0], [0.95, 0.08]], 'pasto'), ...O.arbol('ar', [xc, 0.1, 0.08], 2.5)];
    const nevera = [O.caja('rc', xc - 0.72, -0.1, 0, xc + 0.72, 0.7, 3, 'plastico'), O.hueco('ri', xc - 0.58, xc + 0.58, 0.16, 2.84, -0.12, 'tiza', { a: 1, a0: 1 }), ...[1, 1.95].map((h, i) => O.caja(`re${i}`, xc - 0.58, -0.3, h, xc + 0.58, -0.12, h + 0.06, 'vidrio')), ...O.botella('bo', [xc - 0.3, -0.34, 1.06], 0.8), ...O.queso('qs', [xc + 0.22, -0.34, 1.06], 0.26), ...O.huevo('hu', [xc - 0.2, -0.34, 2.01], 0.16), ...O.huevo('hv', [xc + 0.15, -0.34, 2.01], 0.16), ...O.jarra('jb', [xc, -0.34, 0.16], 0.72, {})];
    const [a, b] = S([xh + 0.95, -0.2, z], [-1, -0.2, z]), [e, f] = S([1, -0.2, z], [xc - 0.95, -0.2, z]), [w0, w1] = S([0, -0.2, 2.2], [0, -0.2, 3.3]);
    const enchufe = refri ? [O.caja('en', -0.36, 0.1, 3.42, 0.36, 0.2, 3.95, 'plastico'), ...[-0.12, 0.12].map((x, i) => O.raya(`eo${i}`, [[x, 0.08, 3.58], [x, 0.08, 3.78]], 'noche', { g: 3 }))] : [];
    return E(W, 4.6, [[refri ? 'la cocina' : 'la caldera', refri ? cocina : caldera], ['el motor', [...volante('mo', 0, 0.76, z), ...enchufe]], [refri ? 'la refrigeradora' : 'el aire de afuera', refri ? nevera : aire],
      ['el calor de la fuente caliente', [fl('qc', a, b, d.qcal, 'f'), l('qct', [-1.85, -0.3, 2.35], d.textoQcal, { c: 'f', peso: 700, tam: 14.5 })]], ['el trabajo', [fl('w', w0, w1, d.w, 't'), l('wt', [0, -0.3, refri ? 3.95 : 3.35], d.textoW, { peso: 700, tam: 16, dy: -14 })]], ['el calor de la fuente fría', [fl('qf', e, f, d.qfrio, 'f'), l('qft', [1.85, -0.3, 2.35], d.textoQfrio, { c: 'f', peso: 700, tam: 14.5 })]],
      ['los letreros', [...pie('lh', xh, [d.focoCal || (refri ? 'la cocina' : 'caldera'), [d.tcal, 'h']]), ...pie('lm', 0, [refri ? 'motor eléctrico' : 'motor', ...(d.textos || []).map(t => [t.t, 't'])]), ...pie('lc', xc, [d.focoFrio || (refri ? 'refrigeradora' : 'aire de afuera'), [d.tfrio, 'h']])]]]);
  }
  return null;
});
