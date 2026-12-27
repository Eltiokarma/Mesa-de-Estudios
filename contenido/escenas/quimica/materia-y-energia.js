/*
 * Materia y energía en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). No calcula nada: lee los mismos datos que
 * las piezas quim-vasos, quim-cocina y quim-particulas (contenido/teoria/quimica/materia-y-energia.js) y pone en la mesa la
 * cosa de la que se habla: el vaso, la olla, la jarra de chicha, el clavo, el lingote, el balón de gas, el hueso.
 * Qué dice la profundidad: que son dos tamaños distintos. Las cosas están apoyadas en la mesa y la lupa flota encima, con su
 * cono: lo de adentro es lo mismo, muy aumentado. Los átomos van con el color de su elemento, como dice la leyenda.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, K = () => (nodo ? (require('../../../nucleo/kit/piezas/quim-vasos.js'), require('../../../nucleo/kit/kit.js')) : root.Kit); if (nodo) module.exports = f(K); else (root.EscenasDe = root.EscenasDe || {})['quimica.materia-y-energia'] = f(K); })(typeof self !== 'undefined' ? self : this, Kit => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l } = M, mover = (b, [x, y, z]) => { const p = b.p.slice(), todos = ['linea', 'lamina', 'poli', 'flecha'].includes(b.t), n = todos ? p.length : b.t === 'capsula' ? 8 : 3, s = b.t === 'capsula' ? 4 : 3; for (let i = 0; i < n; i += s) { p[i] += x; p[i + 1] += y; p[i + 2] += z; } return { ...b, p }; }, O = M.cosas, corte = (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', G = Math.PI / 180;
  let d = q.datos || {};
  const E = (partes, caja, o) => ({ ...M.actos(partes), caja, ancho: caja[0], alto: caja[2], vuelca: 0.17, giro: 0, aire: 10, dura: mira || q.real ? 1300 : 600, libre: true, ...o });
  // Un título al pie de su objeto; si no cabe en su ancho, en dos líneas.
  const dos = (t, max) => { if (!t || t.length <= max) return t ? [t] : []; const p = t.split(' '); let m = null; for (let i = 1; i < p.length; i++) { const a = p.slice(0, i).join(' '), b = p.slice(i).join(' '), w = Math.max(a.length, b.length); if (!m || w < m.w) m = { w, r: [a, b] }; } return m ? m.r : [t]; };
  const pie = (k, x, y, t, max, o = {}) => dos(t, max).map((s, i) => l(`${k}${i}`, [x, y, 0], [{ t: s, c: o.c }], { tam: o.tam || 14.5, dy: (o.dy || 18) + i * 17 }));

  // El gas que arde (quim-particulas): las mismas dos cajas, puestas sobre la hornilla antes y después de prender.
  if (d.cajas) {
    if (d.cajas.length !== 2) return null;
    const junta = c => { const m = new Map(); for (const p of c.particulas) m.set(p.e, (m.get(p.e) || 0) + p.n); return [...m].map(([e, n]) => ({ e, n })); };
    d = { atomos: d.atomos, especies: d.especies, clave: true, flechas: true, separacion: 26, recipientes: d.cajas.map((c, i) => ({ tipo: 'hornilla', titulo: c.titulo, rotulo: c.rotulo, llama: i === 1 && corte >= 2, lupa: { foco: 0.62, desde: i + 1, capas: [{ particulas: junta(c) }] } })) };
    // Los dos últimos pasos comparan con la olla y con el hueso: se cambia la cosa, con las mismas partículas que en «Juega».
    const de = (tipo, t, foco, ps, o) => ({ tipo, titulo: t, ...o, lupa: { foco, capas: [{ particulas: ps, orden: tipo === 'hueso' ? 'filas' : undefined }] } }), H2O = n => [{ e: 'H2O', n }];
    if (mira && q.paso === 4) d.recipientes = [de('olla', 'El agua', 0.3, H2O(6)), de('olla', 'El vapor', 0.95, H2O(3), { hierve: true, nivel: 0.45 })];
    if (mira && q.paso === 5) d.recipientes = [de('hueso', 'Carbono-14', 0.1, [{ e: 'C', n: 7 }]), de('hueso', 'Miles de años después', 0.1, [{ e: 'C', n: 4 }, { e: 'N', n: 3 }])];
  }

  // ---------- vasos y lupas (quim-vasos) ----------
  if (d.recipientes) {
    const rs = d.recipientes.slice(0, 3), N = rs.length, hay = rs.some(r => r.lupa), V = Kit().piezas['quim-vasos'], g = V.geometria(d), CW = N === 3 ? 3.7 : 4.7, X = i => (N === 1 && hay ? -2.5 : (i - (N - 1) / 2) * CW), h = !hay ? 3.1 : N === 1 ? 3 : 2.1;
    const RL = N === 1 ? 2.2 : Math.min(2.05, CW * 0.45), zl = N === 1 ? 2.5 : h + 0.62 + RL, esc = RL / g.lupa.R, yl = N === 1 ? -0.2 : 0.1;
    // La cosa, con su base en el piso. Devuelve sus cuerpos y su radio, para saber de dónde sale el cono de la lupa.
    const cosa = (r, i) => {
      const x = X(i), k = `c${i}`, p = [x, 0, 0];
      switch (r.tipo) {
        case 'olla': return O.olla(k, p, h * 0.44, { nivel: r.nivel === undefined ? 0.72 : r.nivel, hierve: r.hierve });
        case 'jarra': return O.jarra(k, p, h, { espuma: r.espuma });
        case 'ropa': return O.polo(k, p, h * 0.82, { mojado: r.mojada });
        case 'clavo': return O.clavo(k, p, h, { oxido: r.oxido });
        case 'hornilla': return O.hornilla(k, [x, 0, 0], h * 0.5, { llama: r.llama });
        case 'hueso': return O.hueso(k, [x, 0, hay && N > 1 ? h * 0.2 : 0.4], Math.min(CW * 0.78, 3.4), { g: -8 });
        case 'botella': return [...O.botella(k, p, h * 1.12, { r: h * 0.23 }), ...(r.gotas ? O.gotas(`${k}g`, p, h * 0.23, h * 1.12) : [])];
        default: {
          // El vaso y lo que tiene adentro: aceite encima, cubitos, granos que se van disolviendo o arena en el fondo.
          const R = h * 0.36, e = h * 0.05, nv = r.nivel === undefined ? 0.75 : r.nivel, z = e + (h * 0.92 - e) * nv, ap = r.capa ? r.capa.alto * h * 0.8 : 0, rad = q2 => R * (0.8 + 0.2 * q2 / h), f = r.fondo, c = f && (f.cantidad === undefined ? 1 : f.cantidad), n = f ? Math.round((f.tipo === 'arena' ? 16 : 14) * c) : 0;
          const grano = (_, j) => { const a = j * 137.5 * G, u = R * 0.62 * Math.sqrt((j + 0.4) / 16); return f.tipo === 'arena' ? M.esfera(`a${j}`, [u * Math.cos(a), u * Math.sin(a), e + h * 0.03], h * 0.026, undefined, { m: 'arena', sinSombra: true }) : O.caja(`a${j}`, u * Math.cos(a) - h * 0.026, u * Math.sin(a) - h * 0.026, e, u * Math.cos(a) + h * 0.026, u * Math.sin(a) + h * 0.026, e + h * 0.05, 'papel', { sinSombra: true, g: 0.7 }); };
          return O.pon(k, p, [O.torno('l', 0, 0, 0, [[rad(e) * 0.93, e], [rad(z - ap) * 0.94, z - ap]], 'agua', { vidrio: 0.6, sinFilo: true }), f && f.tipo === 'arena' && O.torno('ar', 0, 0, 0, [[R * 0.76, e], [R * 0.7, e + h * 0.07]], 'arena', { sinFilo: true }), ...Array.from({ length: n }, grano), ap && O.torno('ac', 0, 0, 0, [[rad(z - ap) * 0.94, z - ap], [rad(z) * 0.94, z]], 'aceite', { vidrio: 0.85, sinFilo: true }),
            ...Array.from({ length: r.cubitos || 0 }, (_, j) => O.cubito(`h${j}`, [(j - ((r.cubitos || 1) - 1) / 2) * R * 0.8, j % 2 ? 0.12 * R : -0.2 * R, z - h * 0.02], R * 0.62, 18 + j * 31)).flat(), O.torno('v', 0, 0, 0, [[R * 0.8, 0], [R, h]], 'vidrio', { vidrio: 0.26, abierto: true })]);
        }
      }
    };
    // La lupa: un aro de bronce con su mango, y adentro las partículas en las mismas celdas que calcula la pieza.
    const lupa = (r, i) => {
      const L = r.lupa; if (!L || (mira && (L.desde || 0) > corte)) return [];
      const cx = N === 1 ? 2.1 : X(i), k = `z${i}`, aro = (R, y) => Array.from({ length: 33 }, (_, j) => [cx + R * Math.cos(j * 11.25 * G), y, zl + R * Math.sin(j * 11.25 * G)]), fz = h * (r.tipo === 'hueso' ? 0.36 : r.tipo === 'hornilla' ? 0.4 : r.tipo === 'clavo' ? 0.62 : 0.05 + 0.85 * (L.foco || 0)), fx = X(i), px = ([a, b]) => [cx + (a - g.cx(i)) * esc, zl - (b - g.lupa.cy) * esc];
      const out = [M.lamina(`${k}c`, N === 1 ? [[fx, -0.3, fz], [cx - RL * 0.5, yl, zl + RL * 0.86], [cx - RL * 0.5, yl, zl - RL * 0.86]] : [[fx, -0.3, fz], [cx - RL * 0.8, yl, zl - RL * 0.6], [cx + RL * 0.8, yl, zl - RL * 0.6]], undefined, { m: 'papel', a: 0.16, a0: 0.3, borde: 0.18, atras: 0.6 }), M.punto(`${k}f`, [fx, -h * 0.4, fz], 't', { r: 3.4, hueco: true, atras: -5 }),
        M.lamina(`${k}l`, aro(RL, yl).slice(0, 32), undefined, { m: 'papel', a: 0.46, a0: 0.46, borde: 0, atras: 0.5 }), M.linea(`${k}a`, aro(RL, yl), undefined, { m: 'bronce', g: 4.4, atras: 0.45 })];
      if (N < 3) out.push(M.vara(`${k}m`, [cx + RL * 0.74, yl, zl - RL * 0.74], [cx + RL * 1.02, yl, zl - RL * 1.02], RL * 0.075, undefined, { m: 'tabla', atras: 0.55 }));
      if (L.vacia) return [...out, l(`${k}q`, [cx, yl - 0.2, zl], '?', { tam: 34 })];
      const cs = V.celdas(d, g, i), e2 = d.escala || 1;
      (L.capas || []).forEach((c, ci) => {
        let n = 0; for (const s of c.particulas || []) for (let j = 0; j < Math.max(0, Math.round(s.n === undefined ? 1 : s.n)) && n < cs[ci].lista.length; j++, n++) {
          const [a, b] = cs[ci].lista[n], at = d.especies[s.e] || [], solo = at.length === 1 ? 1.28 : 1;
          at.forEach(([t, dx, dy], u) => { const A = d.atomos[t], [x, z] = px([a + dx * e2, b + dy * e2]), ra = A.r * e2 * esc * 0.97 * solo; out.push(M.esfera(`${k}p${ci}.${s.e}${j}.${u}`, [x, yl - 0.25 - (u % 3) * 0.04, z], ra, undefined, { el: A.el, vidrio: A.el === 'H' && ra * 30 < 40 ? 0.5 : undefined, sinSombra: true, atras: -1 - n * 0.01 - u * 0.001, viene: [0, 0, 0.3] })); });
        }
        if (ci < (L.capas || []).length - 1) { const [, z] = px([0, cs[ci].y2]), w = Math.sqrt(Math.max(0, RL * RL - (z - zl) ** 2)) * 0.95; out.push(M.linea(`${k}b${ci}`, [[cx - w, yl - 0.1, z], [cx + w, yl - 0.1, z]], 't', { g: 1.5, guion: [4, 3], halo: 0, atras: -0.9 })); }
      });
      return out;
    };
    // La clave: cada elemento que se ve, con su bolita y su símbolo.
    const els = d.clave ? V.elementosDe(d, mira ? corte : Infinity) : [], top = hay ? (N === 1 ? zl + RL : zl + RL) : h * 1.12;
    const W = N === 1 ? (hay ? 4.6 : 2.6) : N * CW / 2, max = N === 3 ? 13 : 18, zk = -(25 + 19 * Math.max(...rs.map(r => dos(r.titulo, max).length + (r.rotulo ? 1 : 0)))) * 2 * W / 330, cl = els.flatMap((s, i) => { const el = typeof s === 'string' ? s : s.el, x = (i - (els.length - 1) / 2) * 46 * 2 * W / 330; return [M.esfera(`ke${el}`, [x - 0.24, -1.1, zk], 5.4 * 2 * W / 330, undefined, { el, vidrio: el === 'H' ? 0.5 : undefined, sinSombra: true, atras: -3 }), l(`kt${el}`, [x + 0.12, -1.1, zk], el, { tam: 14, ancla: 'izq', dy: 1 })]; });
    const flecha = d.flechas && N > 1 ? Array.from({ length: N - 1 }, (_, i) => M.flecha(`fl${i}`, [X(i) + CW * 0.44, -0.5, 0.5], [X(i + 1) - CW * 0.44 + 0.12, -0.5, 0.5], 't', { g: 0.09, atras: -0.5 })) : [];
    return E([...rs.map((r, i) => [r.titulo, [...cosa(r, i), ...pie(`t${i}`, N === 1 && hay ? X(0) : X(i), -1.1, r.titulo, max, { tam: N === 3 ? 13.5 : 14.5, dy: 8 }), ...(r.rotulo ? [l(`r${i}`, [X(i), -1.1, 0], r.rotulo, { tam: 14, dy: 26 })] : [])]]), ...rs.map((r, i) => [`lupa ${i + 1}`, lupa(r, i)]).filter(x => x[1].length), ...(flecha.length ? [['flecha', flecha]] : []), ...(cl.length ? [['clave', cl]] : [])], [W, 1.2, top], { aire: 6 });
  }
  // ---------- la cocina y sus medidas (quim-cocina) ----------
  const os = (d.objetos || []).filter(o => (o.desde || 0) <= corte || !mira), ve = r => !mira || (r.desde || 0) <= corte, num = t => { const m = /-?\d+(?:,\d+)?/.exec(t || ''); return m ? +m[0].replace(',', '.') : null; };
  const rot = (k, x, y, o, dy, max) => { const t = dos(o.titulo, max); return [...pie(`${k}t`, x, y, o.titulo, max, { dy }), ...(o.rotulos || []).filter(ve).map((r, i) => l(`${k}r${i}`, [x, y, 0], [{ t: r.texto, c: r.color }], { tam: 16.5, dy: dy + (t.length + i) * 17 + 3 }))]; };
  const tipos = os.map(o => o.tipo).join(' ');

  // Pesar y medir: el objeto en la balanza y el mismo en la probeta. En centímetros y con su volumen verdadero: el agua sube
  // justo lo que el objeto ocupa, y esa rebanada va pintada con el color del volumen.
  if (tipos === 'balanza probeta') {
    const [ba, pr] = os, V = pr.despues - pr.antes, parte = q.momento === 'juega' && q.valores.trozo ? q.valores.trozo / 100 : 1, V1 = V / parte, r = 2.18, h = pr.max / (Math.PI * (0.94 * r) ** 2) / 0.87, xb = -5.6, xp = 2.9, w = 8.4;
    // El objeto partido: se corta a lo largo, así que el pedazo conserva su grueso.
    const cosa = de => {
      if (ba.carga === 'piedra') { const a = Math.cbrt(V / (4.19 * 0.86 * 1.55)) * 1.04; return de ? O.piedra('ob', [0, 0, 0], a * 1.55, { fondo: 0.56, alto: 0.645 }) : O.piedra('ob', [0, 0, 0], a, { alto: 1.55 }); }
      if (ba.carga === 'medalla') { const R = 1.95, t = V1 / (Math.PI * R * R), gajo = (k, a0, a1) => { const n = Math.max(2, Math.ceil((a1 - a0) / 15)), v = [...(a1 - a0 < 179 ? [[0, 0]] : []), ...Array.from({ length: n + 1 }, (_, j) => { const w = (a0 + (a1 - a0) * j / n) * G; return [R * Math.cos(w), R * Math.sin(w)]; })]; return M.poli(k, [...v.map(a => [...a, 0]), ...v.map(a => [...a, t])], undefined, { m: 'bronce', filo: 0.5 }); }, fin = 360 * parte;
        return parte === 1 ? O.medalla('ob', [0, 0, 0], R, { cinta: false }).map(b => (b.k === 'ob.d' ? { ...b, p: [0, 0, 0, R, 0, R, t] } : { ...b, p: [0, 0, t, R * 0.72, 0, R * 0.68, 0.12] })) : O.pon('ob', [0, 0, 0], [fin > 180 && gajo('g2', 180, fin), gajo('g1', 0, Math.min(180, fin))]); }
      const L = Math.cbrt(V1 / (0.52 * 0.34 * 0.813)), W = L * 0.52, H = L * 0.34, c = L * parte, pt = (x, y, z) => (de ? [x - c / 2, y, z] : [z - H / 2, y, x]);
      const a1 = Math.min(L * 0.1, c * 0.5), sup = parte === 1 ? c - L * 0.1 : c, v = [[0, -W / 2, 0], [c, -W / 2, 0], [c, W / 2, 0], [0, W / 2, 0], [a1, -W * 0.4, H], [sup, -W * 0.4, H], [sup, W * 0.4, H], [a1, W * 0.4, H]].map(([x, y, z]) => pt(x, y, z));
      return O.pon('ob', [0, 0, 0], [M.poli('g', v, undefined, { m: 'bronce' })]);
    };
    const z = f => O.probeta.z(h, f), marca = (k, v, t, c, dy) => [M.linea(`${k}l`, [[xp + r * 0.7, -r * 0.8, z(v / pr.max)], [xp + r * 1.3, -r * 0.6, z(v / pr.max)]], c, { g: 2.2, guion: k === 'an' ? [4, 3] : undefined }), l(`${k}t`, [xp + r * 1.36, -r * 0.6, z(v / pr.max)], [{ t, c }], { tam: 14, ancla: 'izq', dy })];
    const sube = O.torno('sube', 0, 0, z(pr.antes / pr.max), [[r * 0.95, 0], [r * 0.95, Math.max(0.02, z(pr.despues / pr.max) - z(pr.antes / pr.max))]], undefined, { m: undefined, c: 'i', vidrio: 0.42, sinFilo: true, sinSombra: true });
    return E([['la balanza', [...O.balanzaCocina('ba', [xb, 0, 0], w, ba.pantalla, { tam: 16, c: ba.color, encima: cosa(true).map(b => mover(b, [0, 0, w * 0.46])) }), ...rot('b', xb, -w * 0.4, ba, 18, 16)]],
      ['la probeta', [...O.probeta('pr', [xp, 0, 0], r, h, pr.despues / pr.max, { dentro: [...cosa(false).map(b => mover(b, [0, 0, h * 0.055])), sube] }), ...marca('an', pr.antes, `antes ${pr.antes}`, 't', V < 9 ? 8 : 0), ...marca('de', pr.despues, `después ${M.num(pr.despues)}`, 'i', V < 9 ? -8 : 0), l('ml', [xp, 0, h], 'mL', { tam: 13, dy: -14 }), ...rot('p', xp, -w * 0.4, pr, 18, 16)]]], [10.6, 4.2, h * 1.02], { vuelca: 0.14 });
  }

  // Ollas y vasos con su termómetro, solos o con su curva en la pizarra.
  const T = (k, x, y, z, h, o) => { const v = num(o.termometro); return [...O.termometro(k, [x, y, z], h, v === null ? 0.12 : 0.06 + 0.94 * Math.max(0, v) / 110, { c: 'd', rayas: 11 }), l(`${k}g`, [x, y, z + h], [{ t: o.termometro, c: v === null ? 't' : 'd' }], { tam: v === null ? 24 : 18, dy: -14 })]; };
  const olla = (k, x, r, o, nivel) => { const z = r * 0.46; return [...O.olla(k, [x, 0, 0], r, { nivel, hierve: o.hierve }), ...T(`${k}te`, x + r * 0.6, -r * 0.5, z + r * 0.16, r * 1.95, o)]; };
  const vasoHielo = (k, x, h, o, cubos) => { const R = h * 0.42, z = h * 0.78; return [...O.pon(k, [x, 0, 0], [O.torno('l', 0, 0, 0, [[R * 0.8, h * 0.05], [R * 0.92, z]], 'agua', { vidrio: 0.55, sinFilo: true }), ...Array.from({ length: cubos }, (_, j) => O.cubito(`h${j}`, [[-0.42, 0.02, 0.2][j % 3] * R, [-0.24, 0.3, -0.34][j % 3] * R, z - h * 0.03 - (j === 1 ? h * 0.05 : 0)], R * 0.56, 14 + j * 34)).flat(), O.torno('v', 0, 0, 0, [[R * 0.84, 0], [R, h]], 'vidrio', { vidrio: 0.26, abierto: true })]), ...T(`${k}te`, x + R * 0.6, 0.05, h * 0.1, h * 1.36, o)]; };
  if (/^(olla|vaso)( olla)?$/.test(tipos)) {
    if (os.length === 1) { const o = os[0]; return E([[o.tipo === 'olla' ? 'la olla' : 'el vaso', [...(o.tipo === 'olla' ? olla('ob', 0, 1.2, o, 0.76) : vasoHielo('ob', 0, 2.4, o, o.cubitos || 0)), ...rot('ob', 0, -1.4, o, 22, 30)]]], [2.4, 1.4, 3.5]); }
    // Mismo fuego, distinta cantidad: la olla de 3 L es la de 1 L agrandada hasta que le quepan tres.
    const L = os.map(o => +(/(\d+) L/.exec(o.titulo) || [0, 1])[1]), R = L.map(v => 0.95 * Math.cbrt(v)), xs = [-2.15, 1.75];
    return E(os.map((o, i) => [`la olla ${i + 1}`, [...olla(`o${i}`, xs[i], R[i], o, 0.76), ...rot(`o${i}`, xs[i], -1.6, o, 16, 22)]]), [3.55, 1.6, 4.1]);
  }
  if (/^(olla|vaso) curva$/.test(tipos)) {
    const [o, cu] = os, esV = o.tipo === 'vaso', X0 = 0.35, X1 = 4.3, Z0 = 0.75, Z1 = 3.25, y = 0, X = v => X0 + (X1 - X0) * v / cu.xmax, Z = t => Z0 + (Z1 - Z0) * (t - cu.ymin) / (cu.ymax - cu.ymin), col = cu.colorY, P = cu.puntos;
    // Hasta dónde va el calor entregado: el control en «Juega»; en «Mira», el tramo del paso.
    const QMAX = P[P.length - 1][0], hasta = cu.hasta !== undefined ? Math.min(cu.hasta, cu.xmax) : esV && mira ? (q.paso ? QMAX : P[1][0] / 2) : QMAX, tr = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, ya] = P[i - 1], [c, yc] = P[i]; if (hasta >= c) { tr.push(P[i]); continue; } if (hasta > a) tr.push([hasta, ya + (yc - ya) * (hasta - a) / (c - a)]); break; }
    if (cu.hasta > QMAX) tr.push([hasta, P[P.length - 1][1]]); const [qf, tf] = tr[tr.length - 1], lin = p => p.map(([a, c]) => [X(a), y - 0.12, Z(c)]);
    const pz = [O.caja('pz', X0 - 0.75, y, 0.05, X1 + 0.35, y + 0.12, Z1 + 0.42, 'papel', { atras: 2 }), O.palo('pp1', [X0 - 0.4, y + 0.3, 0], [X0 - 0.4, y + 0.14, Z1], 0.05, 'tabla', { atras: 3 }), O.palo('pp2', [X1, y + 0.3, 0], [X1, y + 0.14, Z1], 0.05, 'tabla', { atras: 3 }),
      M.linea('ex', [[X0, y - 0.05, Z0], [X1 + 0.15, y - 0.05, Z0]], 't', { g: 1.8, halo: 0, atras: 1 }), M.linea('ey', [[X0, y - 0.05, Z0], [X0, y - 0.05, Z1 + 0.15]], 't', { g: 1.8, halo: 0, atras: 1 }), ...cu.xMarcas.map((v, i) => l(`mx${i}`, [X(v), y - 0.05, Z0], M.num(v), { tam: 12.5, dy: 11 })), ...cu.yMarcas.map((v, i) => l(`my${i}`, [X0, y - 0.05, Z(v)], M.num(v), { tam: 12.5, ancla: 'der', dx: -6 })), ...cu.yMarcas.filter(v => v > cu.ymin).map((v, i) => M.linea(`gy${i}`, [[X0, y - 0.05, Z(v)], [X1, y - 0.05, Z(v)]], 't', { g: 0.8, a: 0.25, halo: 0, atras: 1 })),
      l('nx', [(X0 + X1) / 2, y - 0.05, Z0], [{ t: cu.x, c: cu.colorX }], { tam: 14, dy: 29 }), l('ny', [X0, y - 0.05, Z1 + 0.15], [{ t: cu.y, c: cu.colorY }], { tam: 14, dy: -8, ancla: 'izq', dx: -14 }), ...(tr.length > 1 ? [M.linea('cur', lin(tr), col, { g: 3.6, atras: -1 })] : []), M.punto('pc', lin([tr[tr.length - 1]])[0], col, { r: 5, hueco: true, atras: -2 })];
    if (q.momento === 'juega' && cu.hasta !== undefined) pz.push(M.asa('as', [X(hasta), y - 0.2, Z(tf)], [{ control: 'q', dir: [(X1 - X0) / cu.xmax, 0, 0] }], cu.colorX));
    const queda = esV ? Math.ceil(o.cubitos * Math.max(0, 1 - qf / P[1][0])) : 0, tv = esV ? { ...o, termometro: `${M.num(tf, 0)} °C` } : o;
    return E([[esV ? 'el vaso' : 'la olla', [...(esV ? vasoHielo('ob', -2.75, 2.1, tv, queda) : olla('ob', -2.8, 1.18, o, o.nivel <= 0.02 ? 0 : 0.76 * Math.min(1, (o.nivel === undefined ? 0.72 : o.nivel) / 0.72))), ...rot('ob', -2.75, -1.4, o, 16, 17)]], ['la pizarra', pz]], [4.65, 1.4, 3.7], { vuelca: 0.1, dura: mira ? 1300 : undefined });
  }

  // El balón de gas: uno solo, o los que harían falta para igualar una pizca de masa.
  const balon = os.find(o => o.tipo === 'balon'), fila = os.find(o => o.tipo === 'balones'), pesa = os.find(o => o.tipo === 'balanza');
  if (balon && !fila) return E([['el balón', [...O.balon('bn', [0, 0, 0], 3), ...rot('bn', 0, -1.2, balon, 22, 30)]]], [2.4, 1.2, 3.1]);
  if (balon && fila && pesa) {
    const llenos = fila.valor / fila.por, n = fila.total, col = i => [(i % 10 - 4.5) * 0.92, -1.0 - Math.floor(i / 10) * 1.55], h = 1.1, meta = Math.round((fila.meta || 0) / fila.por);
    // Cada balón chico vale lo que dice su rótulo; el que va a medias se llena hasta donde llega.
    const chico = i => { const [x, y] = col(i), f = Math.max(0, Math.min(1, llenos - i)); return [...O.balon(`g${i}`, [x, y, 0], h, f >= 0.5 ? { c: fila.color, fino: 0.8 } : { mat: 'vidrio', vidrio: 0.4, fino: 0.8 })]; };
    const [, ya] = col(0), yf = ya - 0.55, marco = meta ? [M.linea('meta', [[-4.72, ya + 0.6, 0.02], [4.72, ya + 0.6, 0.02], [4.72, yf, 0.02], [-4.72, yf, 0.02], [-4.72, ya + 0.6, 0.02]], 't', { g: 1.8, guion: [6, 4], atras: 1 })] : [];
    const s = (fila.rotulos || [])[0];
    return E([['la balanza', [...O.balanzaCocina('ba', [-2.5, 1.7, 0], 2.7, pesa.pantalla, { tam: 15, c: pesa.color, encima: O.monton('mo', [0, 0, 1.24], 0.07, 0.05, 'sal', { granos: 3 }) }), ...dos(pesa.titulo, 22).map((t, i, a) => l(`bt${i}`, [-2.5, 1.7, 1.55], t, { tam: 14, dy: -(a.length - i) * 17 + 4 }))]], ['el balón de gas', [...O.balon('bn', [2.3, 1.8, 0], 2.5), ...(balon.rotulos || []).map((r, i) => l(`bn${i}`, [2.3, 1.8, 2.5], [{ t: r.texto, c: r.color }], { tam: 16, dy: -12 }))]],
      ['los balones', [...marco, ...Array.from({ length: n }, (_, i) => chico(i)).flat(), ...pie('ft', 0, -3.2, fila.titulo, 52, { dy: s ? 36 : 18, tam: 12.5 }), ...(s ? [l('fr', [0, -3.2, 0], [{ t: s.texto, c: s.color }], { tam: 18, dy: 16 })] : [])]]], [4.95, 3.1, 3], { vuelca: 0.4 });
  }

  // La balanza del Sol: cuatro núcleos de hidrógeno contra uno de helio. El lado que pesa más baja.
  if (tipos === 'balanza2') {
    const o = os[0], b = O.balanza('ba', [0, 0, 0], 2.5, { izq: -7, der: 7 }[o.inclina] || 0, { h: 3.7, cuelga: 2.5, r: 1.5 }), nu = (k, [x, y, z], ns) => ns.map((s, i) => { const n = ns.length, R = s === 'He' ? 0.7 : 0.45, a = (i * 360 / n + 45) * G, u = n > 1 ? 0.74 : 0; return M.esfera(`${k}${i}`, [x + u * Math.cos(a), y + u * Math.sin(a), z + R + 0.1], R, undefined, { el: s, txt: s, tam: 14 }); });
    return E([['la balanza', b.cuerpos], ['los hidrógenos', nu('h', b.izq, o.izq.nucleos)], ['el helio', nu('e', b.der, o.der.nucleos)], ['lo que dice', [...(o.inclina === 'duda' ? [l('q', [0, 0, 4.1], '?', { tam: 30, dy: -10 })] : []), ...rot('ob', 0, -1.5, o, 22, 30)]]], [4.3, 1.6, 4.1], { vuelca: 0.18 });
  }
  return null;
});
