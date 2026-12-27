/*
 * Temperatura y calor en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). No calcula nada: lee los datos de la pieza
 * fis-calor y pone la cosa de la que se habla.
 *   · el termómetro de cocina está metido en su vaso de agua, con las dos escalas a los lados de la misma columna;
 *   · el riel tiene durmientes, balasto y una junta, y la lupa la agranda a escala (0,195 de la mesa por milímetro);
 *   · las barras y la placa son de acero: lo que crecen por dilatación va exagerado, como dice su nota;
 *   · las ollas y los vasos tienen su nivel, su hielo y su lectura; la curva de cambio de fase va en la pizarra;
 *   · la pared es de adobe, cortada: a un lado la casa con su fogón, al otro el pasto de afuera. Su grosor va a escala.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['fisica.temperatura-y-calor'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const O = M.cosas, G = Math.PI / 180, mira = q.momento === 'mira', d = q.datos.pasos ? q.datos.pasos[Math.max(0, Math.min(q.datos.pasos.length - 1, (q.estado && q.estado.paso) || 0))] : q.datos;
  const E = (W, H, partes, o) => ({ ...M.actos(partes.filter(p => p[1].length)), caja: [W, 1.3, H], ancho: W, alto: H, vuelca: 0.12, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o });
  // «T_{e} = 60 °C» lleva subíndice.
  const partes = (t, c) => String(t).split(/(_\{[^}]*\})/).filter(Boolean).map(s => (s.startsWith('_{') ? { t: s.slice(2, -1), sub: true, c } : { t: s, c }));
  const l = (k, p, t, o = {}) => M.l(k, p, partes(t, o.c), { tam: 14.5, peso: 600, ...o, c: undefined }), num = t => { const m = /[-−]?\d+(?:,\d+)?/.exec(t || ''); return m ? +m[0].replace('−', '-').replace(',', '.') : null; };
  const dos = (t0, max) => { const t = t0 && t0.replace(/ · /g, '\u00a0·\u00a0').replace(/(\d) (?=\S)/g, '$1\u00a0'); if (!t || t.length <= max) return t ? [t] : []; const p = t.split(' '); let m = null; for (let i = 1; i < p.length; i++) { const a = p.slice(0, i).join(' '), b = p.slice(i).join(' '), w = Math.max(a.length, b.length); if (!m || w < m.w) m = { w, r: [a, b] }; } return m ? m.r : [t]; };
  // Filas al pie de un objeto: [texto, color] o texto.
  const pie = (k, x, filas, y = -1.2) => filas.filter(f => f && (!Array.isArray(f) || f[0])).map((f, i) => { const [t, c] = Array.isArray(f) ? f : [f]; return l(`${k}${i}`, [x, y, 0], t, { c, peso: c ? 700 : 600, dy: 16 + i * 17 }); });
  const cota = (k, x0, x1, y, z, c, t) => [M.linea(k, [[x0, y, z], [x1, y, z]], c, { g: 2.2 }), ...[x0, x1].map((x, i) => M.linea(`${k}${i}`, [[x, y, z - 0.13], [x, y, z + 0.13]], c, { g: 2.2 })), l(`${k}t`, [(x0 + x1) / 2, y, z], t, { c: c === 't' ? undefined : c, peso: 700, dy: 15 })];

  const delante = (cs, n = 1) => cs.map(b => ({ ...b, atras: (b.atras || 0) - n }));
  // Termómetro de varilla metido en un recipiente, con su lectura arriba.
  const varilla = (k, x, y, z, h, lee) => { const v = num(lee); return [...delante(O.termometro(k, [x, y, z], h, v === null ? 0.1 : 0.06 + 0.94 * Math.max(0, v) / 110, { rayas: 11 })), l(`${k}g`, [x, y, z + h], lee, { c: v === null && lee === '?' ? undefined : 'h', tam: lee === '?' ? 24 : 17, peso: 700, dy: -13 })]; };
  const cubos = (r, z, n) => Array.from({ length: n }, (_, i) => O.cubito(`h${i}`, [[-0.44, 0.06, 0.48][i % 3] * r, (i % 2 ? 0.26 : -0.22) * r, z + 0.24 * r + Math.floor(i / 3) * r * 0.44], r * 0.42, 12 + i * 29)).flat().map(b => ({ ...b, m: 'sal', vidrio: 0.86, atras: -0.3 }));
  const olla = (k, x, r, o) => { const fuego = o.fuego || o.burbujas, z = fuego ? r * 0.46 : 0; return [...O.olla(k, [x, 0, 0], r, { hornilla: !!fuego, nivel: o.nivel === undefined ? 0.7 : o.nivel, hierve: o.burbujas, dentro: o.hielo > 0 ? cubos(r, z, Math.round(6 * Math.min(1, o.hielo))) : [] }), ...(o.lee ? varilla(`${k}te`, x + r * 0.6, -r * 0.42, z + r * 0.12, r * 2, o.lee) : [])]; };
  const vaso = (k, x, y, z, h, o) => { const hielo = /^hielo/.test(o.contenido || ''), R = h * 0.36; return [...O.pon(`${k}h`, [x, y, z], hielo || o.hielo ? cubos(R * 0.9, h * 0.06, Math.round(6 * (o.hielo === undefined ? 0.8 : o.hielo))) : []), ...(hielo ? O.vaso(k, [x, y, z], h, { lleno: 0 }) : O.vaso(k, [x, y, z], h, { lleno: o.nivel === undefined ? 0.7 : o.nivel, liquido: o.contenido === 'arena' ? 'arena' : /mercurio/.test(o.titulo || '') ? 'mercurio' : 'agua' })), ...(o.lee ? varilla(`${k}te`, x + R * 0.42, y - R * 0.3, z + h * 0.08, h * 1.4, o.lee) : [])]; };
  // Termo cortado: dos paredes de vidrio con el vacío entre ellas, y su cuello.
  const termo = (k, x, h, nivel, o = {}) => { const r = h * 0.34; return O.pon(k, [x, 0, 0], [...(o.dentro || []), nivel > 0 && O.torno('l', 0, 0, 0, [[r * 0.76, h * 0.07], [r * 0.76, h * 0.07 + h * 0.62 * nivel]], 'agua', { vidrio: 0.62, sinFilo: true }), O.torno('i', 0, 0, 0, [[r * 0.78, h * 0.06], [r * 0.78, h * 0.7], [r * 0.5, h * 0.84], [r * 0.5, h]], 'acero', { vidrio: 0.3, abierto: true, g: 1 }), O.torno('e', 0, 0, 0, [[r * 0.96, 0], [r, h * 0.03], [r, h * 0.72], [r * 0.62, h * 0.86], [r * 0.62, h]], 'vidrio', { vidrio: 0.22, abierto: true, g: 1.4 }), O.torno('b', 0, 0, -h * 0.03, [[r * 1.06, 0], [r * 1.06, h * 0.035]], 'teja'), O.raya('c', Array.from({ length: 25 }, (_, i) => [r * 0.64 * Math.cos(i * 15 * G), r * 0.64 * Math.sin(i * 15 * G), h]), 'teja', { g: 4 })]); };

  // ---------- el termómetro de doble escala ----------
  if (d.escena === 'termometro') {
    const ts = d.termos.slice(0, 2), uno = ts.length === 1, X = i => (uno ? 0 : i ? 2.35 : -2.35), h = 4.3, r = 0.062 * h, z0 = 0.16, Z = c => z0 + 2.6 * r + c / 100 * (h - 4.2 * r), W = uno ? 3.3 : 4.6;
    return E(W, 5.05, ts.map((t, i) => {
      const x = X(i), k = `t${i}`, y = -0.5, tv = Math.max(0, Math.min(100, t.T)), cerca = (c, lee) => lee && Math.abs(c - tv) < 12, D = uno ? 1.5 : 1.12;
      return [ts.length > 1 ? `el termómetro ${i + 1}` : 'el termómetro', [...O.vaso(`${k}v`, [x, 0, 0], 1.75, { r: 1.06, lleno: 0.72 }), ...delante(O.termometro(k, [x, 0, z0], h, tv / 100, { r }), 1.5),
        ...[0, 20, 40, 60, 80, 100].flatMap(c => [...[-1, 1].map(s => M.linea(`${k}m${c}${s}`, [[x + s * r * 1.15, y, Z(c)], [x + s * r * 1.75, y, Z(c)]], 't', { g: 1.6 })), ...(cerca(c, t.leeC) ? [] : [M.l(`${k}c${c}`, [x - r * 1.9, y, Z(c)], String(c), { tam: 12.5, ancla: 'der' })]), ...((d.marcasF || c === 0 || c === 100) && !cerca(c, t.leeF) ? [M.l(`${k}f${c}`, [x + r * 1.9, y, Z(c)], String(1.8 * c + 32), { tam: 12.5, ancla: 'izq' })] : [])]),
        M.l(`${k}uc`, [x - r * 1.9, y, z0 + h], '°C', { tam: 13, ancla: 'der' }), M.l(`${k}uf`, [x + r * 1.9, y, z0 + h], '°F', { tam: 13, ancla: 'izq' }),
        ...(t.leeC ? [l(`${k}lc`, [x - D * 0.42, y, Z(tv)], t.leeC, { c: 'h', tam: 17, peso: 700, ancla: 'der' })] : []), ...(t.leeF ? [l(`${k}lf`, [x + D * 0.42, y, Z(tv)], t.leeF, { c: 'h', tam: t.leeF === '?' ? 22 : 17, peso: 700, ancla: 'izq' })] : []), ...pie(`${k}p`, x, [t.titulo, [t.abajo, t.colorAbajo]])]];
    }));
  }

  // ---------- el riel y su junta ----------
  if (d.escena === 'riel') {
    const W = 4.8, J = 2.35, mm = Math.max(0, Math.min(8, d.junta || 0)), g = mm > 0 ? 0.07 + mm * 0.012 : 0.015, R = 1.3, cx = 2.1, cz = 3.5, px = mm * 6 * R / 40, h = 0.5, yl = -0.6, aro = Array.from({ length: 33 }, (_, i) => [cx + R * Math.cos(i * 11.25 * G), yl, cz + R * Math.sin(i * 11.25 * G)]);
    const tramo = (k, a, b, y) => [O.caja(`${k}p`, a, y - 0.24, 0.42, b, y + 0.24, 0.5, 'acero'), O.caja(`${k}a`, a, y - 0.06, 0.5, b, y + 0.06, 0.72, 'hierro'), O.caja(`${k}c`, a, y - 0.15, 0.72, b, y + 0.15, 0.88, 'acero')];
    // En la lupa: el extremo de cada riel, cortado por el aro.
    const cabo = (k, s) => { const a = Math.asin(h / R), n = 7; return O.cara(k, [[cx + s * px / 2, yl - 0.1, cz - h], ...Array.from({ length: n }, (_, i) => { const w = -a + 2 * a * i / (n - 1); return [cx + s * R * 0.97 * Math.cos(w), yl - 0.1, cz + R * 0.97 * Math.sin(w)]; }), [cx + s * px / 2, yl - 0.1, cz + h]], 'acero', { a: 0.95, a0: 0.95, borde: 0.9, atras: -1 }); };
    return E(W, 5, [['la vía', [O.caja('ba', -4.7, -1.25, 0, 4.7, 1.25, 0.22, 'piedra'), ...Array.from({ length: 9 }, (_, i) => O.caja(`d${i}`, -4.45 + i * 1.03, -1.12, 0.22, -4 + i * 1.03, 1.12, 0.42, 'tabla')), ...[0.72, -0.72].flatMap((y, i) => [...tramo(`r${i}`, -4.6, J, y), ...tramo(`s${i}`, J + g, 4.6, y)]), O.palo('pe', [-4.2, -0.98, 0.62], [-4.2, -0.72, 0.62], 0.2, 'bronce'), l('pt', [-4.2, -0.9, 0.88], 'perno', { tam: 13, dy: -14 })]],
      ['la lupa', [O.cara('co', [[J + g / 2, -0.87, 0.9], [cx - R * 0.8, yl, cz - R * 0.6], [cx + R * 0.8, yl, cz - R * 0.6]], 'papel', { a: 0.3, a0: 0.3, borde: 0.2, atras: 0.6 }), O.cara('fo', aro.slice(0, 32), 'papel', { a: 0.8, a0: 0.8, borde: 0, atras: 0.5 }), cabo('c0', -1), cabo('c1', 1), O.raya('ar', aro, 'bronce', { g: 4.4, atras: 0.4 }), ...(px > 0 ? [-1, 1].map(s => M.linea(`j${s}`, [[cx + s * px / 2, yl - 0.2, cz + h + 0.08], [cx + s * px / 2, yl - 0.2, cz + h + 0.32]], 'i', { g: 2.4 })) : []), l('jt', [cx, yl - 0.2, cz - R], d.lupa || (d.cerrada ? 'junta cerrada' : `junta: ${M.num(mm)} mm`), { peso: 700, dy: 14 })]],
      ['las medidas', [...(d.largo ? cota('lg', -4.2, J, -1.35, -0.3, 'i', d.largo) : []), ...[[d.material], [d.dT, 'h'], [d.extra, d.colorExtra || 'i']].filter(f => f[0]).map(([t, c], i) => l(`m${i}`, [-4.7, -0.6, 4.7], t, { c, ancla: 'izq', peso: c ? 700 : 600, tam: c ? 16 : 14.5, dy: i * 21 }))]]], { vuelca: 0.2 });
  }

  // ---------- barras de acero que se alargan ----------
  if (d.escena === 'barras') {
    const bs = d.barras.slice(0, 3), n = bs.length, W = 4.8, u = 7.5 / 250, Z = i => (n - 1 - i) * 1.6 + 0.75, H = n * 1.6 + 0.35;
    return E(W, H, [['el tablero', [O.caja('ta', -4.6, 0.35, 0, 4.6, 0.5, H - 0.1, 'madera', { atras: 2 })]], ...bs.map((b, i) => { const z = Z(i), a = -4.2, e = a + 250 * u * Math.max(0.1, Math.min(1, b.largo || 0.8)), c = (b.crece || 0) * u, y = -0.2; return [`la barra ${i + 1}`, [...[a + 0.5, e - 0.5].map((x, j) => O.palo(`g${i}${j}`, [x, 0.35, z - 0.26], [x, -0.42, z - 0.26], 0.07, 'hierro')), O.palo(`b${i}`, [a, y, z], [e, y, z], 0.2, 'acero'), c > 0 && M.vara(`c${i}`, [e, y, z], [e + c, y, z], 0.2, 'f', { vidrio: 0.6 }), b.textoCrece && l(`tc${i}`, [e + c / 2, -0.45, z + 0.2], b.textoCrece, { c: 'f', peso: 700, dy: -12 }), b.titulo && l(`ti${i}`, [a, -0.45, z + 0.2], b.titulo, { ancla: 'izq', dy: -12 }), b.texto && l(`tx${i}`, [a, -0.45, z - 0.2], b.texto, { ancla: 'izq', c: b.color === undefined ? 'i' : b.color, peso: 700, dy: 14 })].filter(Boolean)]; }), ['la nota', pie('n', 0, dos(d.nota, 44))]]);
  }

  // ---------- la placa con su agujero ----------
  if (d.escena === 'placa') {
    const k = d.caliente ? 1.14 : 1, w = 5.4, h = 3.3, r = 0.86, cz = 2.45, y = -0.16, C = (R, a) => [R * Math.cos(a), y, cz + R * Math.sin(a)], anillo = (R, o) => Array.from({ length: 41 }, (_, i) => C(R, i * PI2 / 40)), PI2 = Math.PI * 2, marco = q2 => [[-w * q2 / 2, y, cz - h * q2 / 2], [w * q2 / 2, y, cz - h * q2 / 2], [w * q2 / 2, y, cz + h * q2 / 2], [-w * q2 / 2, y, cz + h * q2 / 2], [-w * q2 / 2, y, cz - h * q2 / 2]];
    return E(4.6, 4.9, [['la placa', [...[-1, 1].map(s => O.caja(`cu${s}`, s * 1.7 - 0.2, -0.7, 0, s * 1.7 + 0.2, 0.7, cz - h * k / 2 + 0.16, 'madera')), O.caja('pl', -w * k / 2, -0.14, cz - h * k / 2, w * k / 2, 0.14, cz + h * k / 2, 'acero'), O.cara('ho', anillo(r * k).slice(0, 40), 'noche', { a: 0.62, a0: 0.62, borde: 0.9, atras: -0.4 }), O.cara('fo', Array.from({ length: 20 }, (_, i) => { const p = C(r * k * 0.93, i * PI2 / 20); return [p[0] + 0.05, y, p[2] - 0.05]; }), 'papel', { a: 0.72, a0: 0.72, borde: 0, atras: -0.5 }), ...(d.caliente ? [-1.5, -0.5, 0.5, 1.5].flatMap((x, i) => O.fuego(`f${i}`, x * 0.62, -0.1, 0.02, 0.13, 0.5, { mat: 'naranja' })) : [])]],
      ...(d.caliente ? [['como era antes', [M.linea('am', marco(1), 't', { g: 1.9, guion: [6, 4], atras: -1 }), M.linea('ah', anillo(r), 't', { g: 1.9, guion: [5, 4], atras: -1 })]]] : []),
      ['los letreros', [...(d.agujero ? [l('ag', [0, y - 0.1, cz], d.agujero, { c: 'i', peso: 700, tam: 17, atras: -2 })] : []), ...pie('p', 0, [...dos(d.placa, 40), ...dos(d.nota, 44)])]]]);
  }

  // ---------- ollas, vasos y termos ----------
  if (d.escena === 'olla') {
    const rs = d.recipientes.slice(0, 2), uno = rs.length === 1, X = i => (uno ? 0 : i ? 2.3 : -2.3), W = uno ? 3.2 : 4.6;
    return E(W, uno ? 3.7 : 3.3, rs.map((o, i) => {
      const x = X(i), k = `r${i}`, cosa = o.tipo === 'vaso' ? vaso(k, x, 0, 0, uno ? 2.4 : 2.1, o) : o.tipo === 'termo' ? [...termo(k, x, 3, 0.7), ...(o.lee ? varilla(`${k}te`, x + 0.14, -0.1, 0.4, 3.1, o.lee) : [])] : olla(k, x, uno ? 1.3 : 1.05, o);
      return [`${{ vaso: 'el vaso', termo: 'el termo' }[o.tipo] || 'la olla'}${uno ? '' : ` ${i + 1}`}`, [...cosa, ...pie(`${k}p`, x, [...dos(o.titulo, uno ? 34 : 18), [o.abajo, o.colorAbajo]])]];
    }));
  }

  // ---------- la olla con hielo y su curva ----------
  if (d.escena === 'fase') {
    const W = 5, ejes = { x: { min: 0, max: d.qmax, paso: 4, nombre: 'Q', unidad: 'kcal', color: 'f' }, y: { min: d.tmin, max: d.tmax, paso: 20, nombre: 'T', unidad: '°C', color: 'h' }, curvas: [{ puntos: d.puntos, color: 'h' }], puntos: d.q === undefined ? [] : [{ x: Math.min(d.qmax, d.q), y: d.T, color: 'h' }] };
    if (d.marcasQ) ejes.x.paso = d.marcasQ[1] - d.marcasQ[0] || 4;
    return E(W, 5.1, [['la olla', olla('ob', -3.25, 1.15, { fuego: true, nivel: d.agua === undefined ? 0.5 : d.agua, hielo: d.hielo, burbujas: d.vapor, lee: d.lee })], ['la pizarra', lab()(M, ejes, W, 0).grafica(ejes, { x0: -0.55, x1: 4.55, z0: 1.05, z1: 4.6 }).cuerpos]], { vuelca: 0.1 });
  }

  // ---------- la mezcla en el termo ----------
  if (d.escena === 'termo') {
    const W = 4.8, lado = (o, s, metal) => {
      const k = s < 0 ? 'iz' : 'de', x = s * 3.35, z = 1.5, hielo = /hielo/.test(o.arriba || ''), nv = o.nivel === undefined ? 0.7 : Math.max(0.15, Math.min(1, o.nivel)), cosa = metal ? O.lingote(k, [x, 0, z], 1.5, { mat: 'hierro', g: s * 14 }) : vaso(k, x, 0, z, 1.45, hielo ? { contenido: 'hielo' } : { nivel: nv }), sup = metal ? z + 0.62 : z + 1.45;
      return [metal ? 'el fierro' : hielo ? 'el hielo' : s < 0 ? 'el vaso de la izquierda' : 'el vaso de la derecha', [O.caja(`${k}s`, x - 1.05, -0.75, 0, x + 1.05, 0.75, z, 'madera'), ...cosa, ...dos(o.arriba, 15).map((t, i, a) => l(`${k}a${i}`, [x, -0.2, sup], t, { dy: -14 - (a.length - 1 - i) * 17 })), ...dos(o.abajo, 14).map((t, i, a) => l(`${k}b${i}`, [x, -0.78, z * 0.74], t, { c: 'h', peso: 700, dy: (i - (a.length - 1) / 2) * 17 }))]];
    };
    return E(W, 4.4, [lado(d.izq, -1, d.metal === 'izq'), lado(d.der, 1, d.metal === 'der'), ['el termo', [...termo('te', 0, 2.75, 0.62), ...(d.lee ? [l('le', [0, 0, 4.15], d.lee, { c: 'h', peso: 700, tam: 18 })] : []), ...pie('tp', 0, ['termo', ...dos(d.nota, 40)])]], ['las flechas', [-1, 1].map(s => M.flecha(`f${s}`, [s * 2.35, -0.5, 3], [s * 0.72, -0.5, 3.05], 't', { g: 0.085, atras: -1 }))]]);
  }

  // ---------- la pared de adobe, cortada ----------
  if (d.escena === 'pared') {
    const W = 4.9, e = Math.max(0.1, Math.min(0.6, d.e || 0.3)), w = e * 5.6, a = w / 2, H = 3.3, f = 7, hz = H / f, y = -1.05, juntas = Array.from({ length: f }, (_, i) => { const z = i * hz, n = [], paso = 0.95; for (let x = -a + (i % 2 ? paso / 2 : paso); x < a - 0.12; x += paso) n.push(O.raya(`v${i}${n.length}`, [[x, y - 0.01, z], [x, y - 0.01, z + hz]], 'adobe', { g: 1.3, a: 0.7, atras: -0.2 })); return [...(i ? [O.raya(`h${i}`, [[-a, y - 0.01, z], [a, y - 0.01, z]], 'adobe', { g: 1.5, atras: -0.2 })] : []), ...n]; }).flat();
    const area = dos(d.area, 40);
    return E(W, 4.7, [['la casa', [O.caja('pi', -4.8, y, -0.12, a, 1.1, 0, 'madera'), M.poli('te', [[-4.8, y, H + 0.62], [a + 0.75, y, H - 0.02], [a + 0.75, 1.1, H - 0.02], [-4.8, 1.1, H + 0.62], [-4.8, y, H + 0.78], [a + 0.75, y, H + 0.14], [a + 0.75, 1.1, H + 0.14], [-4.8, 1.1, H + 0.78]], undefined, { m: 'yute' }), ...O.olla('ol', [-3.75, 0.35, 0], 0.62, {})]], ['afuera', [O.caja('pa', a, y, -0.12, 4.8, 1.1, 0, 'pasto'), ...O.piedra('r1', [4.2, 0.4, 0], 0.32), ...O.piedra('r2', [3.7, -0.5, 0], 0.18)]],
      ['la pared', [O.caja('pd', -a, y, 0, a, 1.1, H, 'adobe'), ...juntas]],
      ...(d.P ? [['el calor', [M.flecha('fl', [-a - 1.05, y - 0.3, 0.95], [a + 1.05, y - 0.3, 0.95], 't', { g: 0.1, atras: -2 }), l('pt', [0, y - 0.35, 0.95], d.P, { peso: 700, tam: d.P.length > 10 ? 15 : 17, dy: -19, atras: -3 })]]] : []),
      ['los letreros', [...[['adentro', d.dentro, -1], ['afuera', d.fuera, 1]].flatMap(([t, v, s]) => { const x = s * (a + (4.8 - a) / 2); return [l(`l${s}`, [x, y, 2.75], t, {}), ...(v ? [l(`t${s}`, [x, y, 2.75], v, { c: 'h', peso: 700, tam: 18, dy: 20 })] : [])]; }), ...(d.textoE ? cota('co', -a, a, y - 0.2, -0.42, 't', d.textoE) : []), ...area.map((t, i) => l(`ar${i}`, [0, y, -0.42], t, { dy: 34 + i * 17 }))]]]);
  }

  // ---------- el fierro y la madera al tacto ----------
  if (d.escena === 'tacto') {
    const W = 4.8, mano = /mano/.test(d.nota || ''), xf = -2.45, xb = 2.35;
    return E(W, 4.1, [['la baranda', [...[-1.45, 1.45].map((x, i) => O.palo(`q${i}`, [xf + x, 0, 0], [xf + x, 0, 2.25], 0.12, 'hierro')), ...Array.from({ length: 6 }, (_, i) => O.palo(`b${i}`, [xf - 1.05 + i * 0.42, 0, 0.45], [xf - 1.05 + i * 0.42, 0, 2.2], 0.05, 'hierro')), O.palo('ab', [xf - 1.45, 0, 0.45], [xf + 1.45, 0, 0.45], 0.07, 'hierro'), O.palo('ar', [xf - 1.7, 0, 2.28], [xf + 1.7, 0, 2.28], 0.15, 'hierro')]],
      ['la banca', [...[-1.4, 1.4].flatMap((x, i) => [-0.4, 0.4].map((y, j) => O.palo(`c${i}${j}`, [xb + x, y, 0], [xb + x, y, 1.05], 0.1, 'tabla'))), ...[-0.42, 0, 0.42].map((y, i) => O.caja(`t${i}`, xb - 1.75, y - 0.18, 1.05, xb + 1.75, y + 0.18, 1.24, 'madera'))]],
      ...(mano ? [['las manos', [...O.mano('m1', [xf, -0.05, 2.42], 1.25), ...O.mano('m2', [xb, -0.1, 1.24], 1.25)]]] : []),
      ['los letreros', [...[['fi', d.fierro, xf, 2.43, 'baranda de fierro'], ['ma', d.madera, xb, 1.24, 'banca de madera']].flatMap(([k, t, x, z, n]) => { const c = /°/.test(t || '') ? 'h' : 'i', largo = (t || '').length > 9; return [...(t && !largo ? [l(k, [mano ? x - 1 : x, -0.6, z], t, { c, peso: 700, tam: 18, dy: -24 })] : []), ...pie(`p${k}`, x, [n, largo && [t, c]], -0.7)]; }), ...dos(d.nota, 40).map((t, i) => l(`no${i}`, [0, 0, 4], t, { dy: i * 17 }))]]]);
  }

  // ---------- los tres caminos del calor ----------
  if (d.escena === 'caminos') {
    const W = 4.8, r = 1.45, x = 0.35, z = r * 0.46, zh = z + r * 1.02, giro = (k, s) => { const pts = Array.from({ length: 14 }, (_, i) => { const a = (200 - i * 23) * G; return [x + s * (0.68 + 0.5 * Math.cos(a)), -0.9, z + 0.7 + 0.5 * Math.sin(a)]; }); return [M.linea(k, pts.slice(0, 12), 'f', { g: 3, atras: -2 }), M.flecha(`${k}f`, pts[11], pts[13], 'f', { g: 0.075, atras: -2 })]; };
    return E(W, 4.1, [['la olla', [...O.olla('ol', [x, 0, 0], r, { nivel: 0.82 }), O.palo('ma', [x + r * 1.02, 0, zh], [x + r * 1.02 + 2.35, 0, zh + 0.12], 0.12, 'hierro')]], ['el cuy', O.cuy('cu', [-3.85, -0.3, 0], 1.75)],
      ['la conducción', [M.flecha('c', [x + r * 1.05 + 0.2, -0.3, zh + 0.5], [x + r * 1.05 + 2.1, -0.3, zh + 0.6], 'f', { g: 0.085, atras: -1 }), l('ct', [x + r * 1.05 + 1.15, -0.3, zh + 0.55], 'conducción', { dy: -20 })]], ['la convección', [...giro('v1', -1), ...giro('v2', 1), l('vt', [x - 0.5, 0, z + r * 1.15], 'convección', { dy: -24 })]],
      ['la radiación', [...[0.3, 0.62].flatMap((h, i) => { const a = [x - r * 0.75, -0.6, 0.35 + i * 0.12], b = [-2.9, -0.6, h + 0.02], n = 17, pts = Array.from({ length: n }, (_, j) => { const t = j / (n - 1); return [a[0] + (b[0] - a[0]) * t, a[1], a[2] + (b[2] - a[2]) * t + 0.09 * Math.sin(j * 1.25)]; }); return [M.linea(`r${i}`, pts.slice(0, 15), 'f', { g: 2.6, atras: -1 }), M.flecha(`rf${i}`, pts[13], pts[16], 'f', { g: 0.06, atras: -1 })]; }), l('rt', [-2.1, -0.6, 0.95], 'radiación', { dy: -10 })]]]);
  }
  return null;
});
