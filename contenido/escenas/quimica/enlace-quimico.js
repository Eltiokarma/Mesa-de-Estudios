/*
 * Enlace químico en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de las piezas quim-enlace,
 * quim-particulas y quim-molecula (contenido/teoria/quimica/enlace-quimico.js) y pone en la mesa la cosa: el probador con su
 * pila y su foquito, la cuchara de sal, la ventana, el limpiador, la tiza.
 * Qué dice la profundidad: que un cristal es una red que sigue hacia atrás, no una fila de moléculas; que los electrones del
 * metal andan entre todos los iones; y que un par libre ocupa sitio alrededor de su átomo.
 * Colores: electrones violeta, carga fucsia. Los átomos llevan el color de su elemento.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['quimica.enlace-quimico'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l } = M, d = q.datos || {}, corte = q.real ? 9 : (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', O = M.cosas, PI = Math.PI, ve = x => (x.desde || 0) <= corte && !(x.hasta < corte);
  const E = (W, alto, partes, o) => ({ ...M.actos(partes), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.17, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o }), L = (W, x) => lab()(M, x || d, W, corte);
  const MATE = { Na: 'acero', K: 'acero', Mg: 'acero', Ca: 'hueso', Al: 'acero', Cu: 'cobre', S: 'azufre', F: 'pasto', B: 'barro', P: 'naranja', Be: 'hierro' };
  const cuerpo = (k, t, p, r, o) => M.esfera(k, p, r, undefined, { ...(MATE[t] ? { m: MATE[t] } : { el: t }), ...o });
  // La red: iones de los dos signos alternados en las tres direcciones, con el tamaño que les toca.
  const red = (k, [x0, y0, z0], n, paso, a, b, o = {}) => Array.from({ length: n[0] * n[1] * n[2] }, (_, i) => { const x = i % n[0], y = Math.floor(i / n[0]) % n[1], z = Math.floor(i / n[0] / n[1]), s = (x + y + z) % 2 ? b : a, corre = o.corre && z >= o.corre[0] ? o.corre[1] : 0; return M.esfera(`${k}${i}`, [x0 + (x - (n[0] - 1) / 2) * paso + corre, y0 + (y - (n[1] - 1) / 2) * paso, z0 + (z + 0.5) * paso], s.r * paso, undefined, { ...(s.m ? { m: s.m } : { el: s.el }), sinSombra: z > 0 }); });
  const NA = { m: 'acero', r: 0.36 }, CL = { el: 'Cl', r: 0.56 };

  // ---------- la cosa de «Lee», y el probador de «Juega» ----------
  const objeto = d => {
    const de = (W, alto, partes, o) => { const a = L(W); return E(W, alto, [...partes, ['nombre', a.pie('nb', 0, a.dos(d.nombre, 40), { y: -1.1, dy: 16 })]], o); };
    if (d.objeto === 'probador') {
      const c = d.contenido, x = 1.35, R = 1.3, liquido = /^agua/.test(c), on = Math.min(1, (d.prende || 0) / 2), za = liquido ? 0.75 : c === 'cobre' ? 0.62 : 0.95, p0 = [x - 0.62, 0, za], p1 = [x + 0.62, 0, za];
      const cable = (k, pts, m) => O.raya(k, O.curva(pts), m, { g: 3.2 });
      const cosa = liquido ? O.cilindro('va', [x, 0, 0], R, 2, 0.72, { claro: 0.45, dentro: [p0, p1].map((p, i) => O.palo(`el${i}`, [p[0] - x, 0, 0.35], [p[0] - x, 0, 2.5], 0.07, 'carbon', { adentro: true })) }) : c === 'cobre' ? [O.palo('co', [x - 1.25, 0, 0.42], [x + 1.25, 0, 0.42], 0.2, 'cobre'), ...[-1, 1].map(s => O.caja(`ap${s}`, x + s * 1 - 0.14, -0.3, 0, x + s * 1 + 0.14, 0.3, 0.26, 'madera', { junto: 'ap' + s }))] : O.pon('tr', [x, 0, 0], [O.caja('a', -0.85, -0.5, 0, 0.85, 0.5, 0.9, 'sal'), O.caja('b', 0.1, -0.7, 0, 0.95, -0.5, 0.5, 'sal', { atras: -1 }), O.caja('c', -0.5, -0.3, 0.9, 0.2, 0.3, 1.25, 'sal', { atras: -0.5 })]);
      const sobre = c === 'agua-sal' ? ['la sal', O.bolsa('bs', [3.35, -0.4, 0], 0.95, 0.95, 'sal', { rotulo: 'sal', tam: 12 })] : c === 'agua-azucar' ? ['el azúcar', O.bolsa('bs', [3.35, -0.4, 0], 1.05, 0.95, 'azucar', { rotulo: 'azúcar', tam: 11 })] : null, zt = liquido ? 2.45 : za + 0.1, sal = c === 'sal' ? 1.25 : 0;
      return de(3.95, 4.3, [['la pila', O.pila('pi', [-3, 0, 0], 1.35)], ['el foquito', O.foco('fo', [-1, 0.2, 0], 2.1, { prende: on })], ['lo que se prueba', cosa],
        ['los cables', [cable('c0', [[-2.68, 0, 1.9], [-2.3, 0, 2.3], [-1.9, 0, 1.2], [-1.45, 0.2, 0.1]], 'teja'), cable('c1', [[-0.55, 0.2, 0.1], [-0.1, 0, 0.5], [0.15, 0, 2.2], [p0[0] - 0.1, 0, Math.max(zt, sal) + 0.5], [p0[0], 0, liquido ? zt : sal ? 1.27 : 0.62]], 'teja'), cable('c2', [[-3.32, 0, 1.9], [-3.3, 0.3, 3.1], [-1, 0.6, 3.75], [1.6, 0.3, 3.7], [p1[0] + 0.2, 0, Math.max(zt, sal) + 0.6], [p1[0], 0, liquido ? zt : sal ? 0.92 : 0.62]], 'carbon')]], ...(sobre ? [sobre] : [])]);
    }
    if (d.objeto === 'sal') return de(3.3, 3, [['la cuchara', O.cuchara('cu', [-1.35, 0, 0.75], [2.9, 0, 1.75], 1.05)], ['la sal', Array.from({ length: 17 }, (_, i) => { const f = i < 8 ? 0 : i < 14 ? 1 : 2, n = [8, 6, 3][f], j = i - [0, 8, 14][f], a = j * 2 * PI / n + f, r = [0.72, 0.42, 0.16][f], t = 0.19, x = -1.35 + r * Math.cos(a), y = r * 0.6 * Math.sin(a), z = 1.28 + f * 0.3; return O.caja(`s${i}`, x - t, y - t, z, x + t, y + t, z + 2 * t, 'sal', { atras: -2 - z - (y < 0 ? 0.5 : 0) }); })]]);
    if (d.objeto === 'ventana') {
      const a = L(3.4), s = a.u * 1.45, W = 2.7, H = 3.5, dos = (k, e, x, z, g) => [-1, 1].map(t => cuerpo(`${k}${t}`, e, [x + t * 0.19 * Math.cos(g), -0.9, z + t * 0.19 * Math.sin(g)], 0.24, { filo: 0.8, atras: -3 }));
      return de(3.4, 4.1, [['la ventana', [M.lamina('vi', [[-W, 0.1, 0.3], [W, 0.1, 0.3], [W, 0.1, H], [-W, 0.1, H]], undefined, { m: 'vidrio', a: 0.5, a0: 0.35, borde: 0 }), ...[[-W - 0.2, 0.1, W + 0.2, 0.35], [-W - 0.2, H - 0.12, W + 0.2, H + 0.13], [-W, 1.78, W, 1.95]].map(([x0, z0, x1, z1], i) => O.caja(`h${i}`, x0, -0.12, z0, x1, 0.2, z1, 'madera', { junto: 'marco' })), ...[-W - 0.05, 0, W + 0.05].map((x, i) => O.caja(`v${i}`, x - 0.12, -0.12, 0.35, x + 0.12, 0.2, H - 0.12, 'madera', { junto: 'marco' })), O.caja('al', -W - 0.45, -0.45, 0, W + 0.45, 0.3, 0.1, 'tabla')]],
        ['el nitrógeno', [[-2.1, 3, 0.4], [-0.7, 2.4, -0.5], [0.8, 3.05, 1.1], [2.15, 2.45, 0.2], [-1.95, 1.2, -0.7], [1.6, 1.4, 0.9]].flatMap(([x, z, g], i) => dos(`n${i}`, 'N', x, z, g))], ['el oxígeno', [[-0.75, 0.95, 0.5], [2.2, 0.75, -0.4]].flatMap(([x, z, g], i) => dos(`o${i}`, 'O', x, z, g))]]);
    }
    if (d.objeto === 'limpiador') return de(3, 4, [['el limpiador', [...O.botella('bo', [-0.9, 0, 0], 3.9, { r: 0.95, liquido: 'aceite', rotulo: 'limpiador' }), l('nh', [-0.9, -1, 0.72], 'NH₃', { tam: 15, dy: 20 })]], ['el balde', O.balde('ba', [1.7, 0, 0], 0.95, 1.7, 0.6)]]);
    if (d.objeto === 'tiza') return de(3.3, 3.6, [['la pizarra', [O.caja('pz', -2.9, 0.5, 0.75, 2.9, 0.62, 3.4, 'noche'), O.caja('m0', -3.05, 0.42, 3.35, 3.05, 0.66, 3.55, 'madera'), O.caja('m1', -3.05, 0.42, 0.6, 3.05, 0.66, 0.8, 'madera'), O.raya('tr', Array.from({ length: 41 }, (_, i) => [-2.2 + i * 0.075, 0.4, 2.35 + 0.35 * Math.sin(i * 0.38)]), 'tiza', { g: 5, atras: -0.2 })]], ['las tizas', O.tizas('ti', [0.5, -0.5, 0], 2.6)]]);
    return null;
  };
  if (d.vista === 'objeto') return objeto(d);

  // ---------- tres materiales por dentro ----------
  if (q.idea === 'tres-enlaces' && d.cajas) {
    const cs = d.cajas, N = cs.length;
    // Los dos últimos pasos hablan de otra cosa: el azúcar, que no conduce, y dos átomos que comparten su par.
    if (mira && q.paso === 3) return objeto({ objeto: 'probador', contenido: 'agua-azucar', prende: 0, nombre: 'Agua con azúcar' });
    if (mira && q.paso === 4) {
      const z = 1.7; return E(2.7, 3.4, [['el hidrógeno', [cuerpo('h', 'H', [-1.25, 0, z], 0.55), l('hs', [-1.25, -0.4, z], 'H', { tam: 18, peso: 700 }), l('hd', [-1.25, 0, z + 0.6], [{ t: 'δ+', c: 'h' }], { tam: 19, peso: 700, dy: -12 })]], ['el cloro', [cuerpo('c', 'Cl', [1.1, 0, z], 0.95), l('cs', [1.1, -0.7, z], 'Cl', { tam: 18, peso: 700 }), l('cd', [1.1, 0, z + 1], [{ t: 'δ−', c: 'h' }], { tam: 19, peso: 700, dy: -12 })]],
        ['el par compartido', [M.globo('nu', [-0.75, 0, z], [0.1, 0, z], 0.16, 0.42, 'f', { vidrio: 0.3, sinFilo: true, atras: -0.5 }), ...[-1, 1].map(s => M.esfera(`e${s}`, [-0.12, -0.35, z + s * 0.17], 0.11, 'f', { sinSombra: true, atras: -2 })), l('nb', [0, -1.1, 0], 'El par está más cerca del cloro', { tam: 15, dy: 18 })]]], { vuelca: 0.1 });
    }
    if (N === 1) {
      const c = cs[0], n = (c.particulas || []).length, a = L(3.2);
      return E(3.2, 4.1, n ? [['el grano por dentro', [...red('r', [0, 0, 0], [4, 3, 4], 0.92, NA, CL), ...a.pie('nb', 0, [{ t: c.titulo, peso: 600 }, 'Na⁺ y Cl⁻, alternados'], { y: -1.3, tam: 15 })]]] : [['el grano de sal', [O.caja('gr', -1.55, -1.1, 0, 1.55, 1.1, 3, 'sal'), l('gq', [0, -1.12, 1.5], '?', { tam: 48, atras: -1 }), ...a.pie('nb', 0, [{ t: c.titulo, peso: 600 }], { y: -1.3, tam: 15 })]]], { vuelca: 0.24, giro: 0.38 });
    }
    const W = 4.9, a = L(W), CW = 3.25, X = i => (i - 1) * CW, H = 3.4, w = 1.32, f = 0.85, s = a.u * 1.12, ion = { Cu: 'cobre', Na: 'acero' };
    const datos = { ...d, atomos: { ...d.atomos, Na: { m: 'acero', r: 6, carga: '+' }, Cl: { el: 'Cl', r: 8, carga: '-' }, Cu: { m: 'cobre', r: 7, carga: '+' }, e: { color: 'f', r: 3 } } }, b = lab()(M, datos, W, corte);
    return E(W, H + 0.35, cs.map((c, i) => {
      // La sal y el cobre son redes: los iones van en su sitio. En el cobre, los electrones andan sueltos entre ellos.
      const hay = b.vivas(c).length, esCu = c.titulo === 'Cobre', suelta = p => ({ particulas: c.particulas.filter(p) }), dato = c.forma === 'vaso' ? b.dentro(c, s, { r: w * 0.95, z0: 0.05, z1: H * c.nivel }) : !hay ? [] : esCu ? [...red('cu', [0, 0, 0.12], [3, 2, 4], 0.8, { m: 'cobre', r: 0.36 }, { m: 'cobre', r: 0.36 }), ...b.dentro(suelta(x => x.e === 'e'), s * 1.6, { w: w * 0.95, f: 0.05, z0: 0.1, z1: H * 0.97 }).map(e => { const p = e.p.slice(); p[1] = -f * 0.95; return { ...e, p }; })].map(x => ({ ...x, adentro: true })) : red('na', [0, 0, 0.1], [4, 2, 5], 0.64, NA, CL).map(x => ({ ...x, adentro: true }));
      const vaso = c.forma === 'vaso' ? O.cilindro(`v${i}`, [X(i), 0, 0], w, H, c.nivel, { dentro: dato, claro: 0.32 }) : O.pon(`v${i}`, [X(i), 0, 0], [...dato, O.caja('b', -w, -f, 0, w, f, H, esCu ? 'cobre' : 'sal', { vidrio: hay ? 0.16 : 0.75 })]);
      return [c.titulo, [...vaso, ...a.pie(`n${i}`, X(i), [{ t: c.titulo, peso: 600 }], { y: -1.2, tam: 15 })]];
    }), { vuelca: 0.2 });
  }

  // ---------- los símbolos con sus electrones: átomos que entregan y reciben ----------
  if (d.vista === 'simbolos') {
    const F = d.filas.map(f => (Array.isArray(f) ? { fichas: f } : f)), RAD = { Na: 0.5, K: 0.56, Mg: 0.46, Ca: 0.54, Al: 0.42, F: 0.34, Cl: 0.42, O: 0.36, S: 0.44, N: 0.38 };
    if (mira && q.paso >= 4) {
      const roto = q.paso === 5, a = L(3.9); return E(3.9, 4.2, [['la red', [...red('r', [0, 0, 0], [6, 3, 4], 0.95, NA, CL, roto ? { corre: [2, 0.95] } : {}), ...a.pie('nb', 0, [roto ? 'Quedan frente a frente cargas iguales' : 'Cada ion, rodeado de los de otro signo'], { y: -1.4, tam: 14.5 })]]], { vuelca: 0.24, giro: 0.34 });
    }
    const alto = F.length > 1 ? 4.2 : 2.5, Z = i => (F.length > 1 ? [2.95, 0.85][i] : 1), E8 = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    // Un átomo: su núcleo con los de adentro, y alrededor sus electrones de valencia, de a dos por lado.
    const atomo = (k, t, x, z) => { const ion = t.corchetes, r = RAD[t.s] * (ion ? (t.puntos ? 1.22 : 0.74) : 1), n = t.puntos || 0, R = r + 0.2, lado = [0, 0, 0, 0]; for (let i = 0; i < n; i++) lado[n <= 4 ? i : i < 4 ? i : i - 4]++;
      return [cuerpo(k, t.s, [x, 0, z], r, { filo: 0.8 }), l(`${k}s`, [x, -r, z], t.s, { tam: 17, peso: 700 }), ...lado.flatMap((m, i) => Array.from({ length: m }, (_, j) => { const [ux, uz] = E8[i], o = m === 2 ? (j ? 0.13 : -0.13) : 0; return M.esfera(`${k}e${i}${j}`, [x + ux * R + uz * o, -0.15, z + uz * R + ux * o], 0.09, 'f', { sinSombra: true, atras: -1 }); })), ...(t.carga ? [l(`${k}c`, [x + R * 0.86, -r, z + R * 0.86], [{ t: { '⁺': '+', '⁻': '−' }[t.carga] || t.carga.replace('⁺', '+').replace('⁻', '−').replace('²', '2').replace('³', '3'), c: 'h' }], { tam: 17, peso: 700, dx: 5, atras: -2 })] : [])]; };
    const ancho = t => (typeof t === 'object' ? 2 * RAD[t.s] * (t.corchetes ? (t.puntos ? 1.22 : 0.9) : 1) + 0.95 : t === '→' ? 0.8 : t.length > 2 ? 0.2 + t.length * 0.24 : 0.5), W = Math.max(2.3, ...F.map(f => f.fichas.map(ancho).reduce((x, y) => x + y, 0) / 2 + 0.15));
    const filas = F.map((f, i) => { if (!ve(f)) return [[], []]; const an = f.fichas.map(ancho), T = an.reduce((x, y) => x + y, 0); let x = -T / 2; const xs = an.map(w => { x += w; return x - w / 2; }), z = Z(i); return [xs, f.fichas.flatMap((t, j) => (typeof t === 'object' ? atomo(`a${i}${j}`, t, xs[j], z) : t === '→' ? [M.flecha(`f${i}${j}`, [xs[j] - 0.26, 0, z], [xs[j] + 0.26, 0, z], 't', { g: 0.09 })] : [l(`t${i}${j}`, [xs[j], 0, z], t, { tam: t === '?' ? 34 : 19, peso: 600 })]))]; });
    const saltos = (d.transfiere || []).flatMap(([i, p, r], k) => { const [xs] = filas[i]; if (!xs.length || typeof F[i].fichas[p] !== 'object') return []; const x0 = xs[p], x1 = xs[r], z = Z(i) + 0.62, pts = Array.from({ length: 13 }, (_, j) => { const t = j / 12; return [x0 + (x1 - x0) * t, -0.3, z + 0.62 * Math.sin(PI * t)]; }); return [M.linea(`s${k}`, pts.slice(0, 12), 'f', { g: 3, atras: -2 }), M.flecha(`sp${k}`, pts[11], [x1, -0.3, z + 0.02], 'f', { g: 0.08, atras: -2 })]; });
    return E(W, alto, [...F.map((f, i) => [`la fila ${i + 1}`, filas[i][1]]), ['los electrones que pasan', saltos]].filter(p => p[1].length), { vuelca: 0.1 });
  }

  // ---------- estructuras de Lewis: bolas, barras y pares libres ----------
  // `x0` corre la molécula, `id` separa sus nombres de los de otra.
  const lewis = (d, x0 = 0, id = '') => {
    const S = 1.5, ys = d.atomos.map(a => a.y), alto = (Math.max(...ys) - Math.min(...ys)) * S, z0 = Math.max(...ys) * S + 1.05, R = { H: 0.36, C: 0.46, N: 0.46, O: 0.46, F: 0.42, Cl: 0.54, S: 0.56, P: 0.56, B: 0.44, Be: 0.44 }, P = Object.fromEntries(d.atomos.map(a => [a.id, [x0 + a.x * S, 0, z0 - a.y * S]])), T = Object.fromEntries(d.atomos.map(a => [a.id, a.t]));
    const barra = (e, i) => { if (!ve(e)) return []; const a = P[e.a], b = P[e.b], u = M.uno(M.res(b, a)), n = [-u[2], 0, u[0]], k = `${id}b${e.a}${e.b}`; return Array.from({ length: e.orden }, (_, j) => { const s = (j - (e.orden - 1) / 2) * 0.24, p = a.map((v, m) => v + n[m] * s), r = b.map((v, m) => v + n[m] * s); return e.discontinuo ? M.linea(`${k}${j}`, [p, r], e.color || 't', { g: 4, guion: [6, 6], halo: 0 }) : M.vara(`${k}${j}`, p, r, e.orden > 1 ? 0.075 : 0.1, e.color, e.color ? {} : { m: 'plastico' }); }); };
    // Un par libre es una nube con sus dos electrones, pegada a su átomo.
    const par = (p, i) => { if (!ve(p)) return []; const c = P[p.en], r = R[T[p.en]], g = p.ang * PI / 180, u = [Math.cos(g), 0, -Math.sin(g)], n = [-u[2], 0, u[0]], k = `${id}p${p.en}${p.ang}`, m = c.map((v, j) => v + u[j] * (r + 0.24)); return [M.globo(`${k}n`, c.map((v, j) => v + u[j] * r * 0.6), m, 0.1, 0.24, 'f', { vidrio: 0.3, sinSombra: true, sinFilo: true, atras: 0.5 }), ...[-1, 1].map(s => M.esfera(`${k}e${s}`, m.map((v, j) => v + n[j] * s * 0.13 - (j === 1 ? 0.2 : 0)), 0.085, 'f', { sinSombra: true, atras: -1 }))]; };
    const carga = (c, i) => { if (!ve(c)) return []; const g = c.ang * PI / 180, r = R[T[c.en]] + 0.42, p = P[c.en]; return [l(`c${i}`, [p[0] + r * Math.cos(g), -0.4, p[2] - r * Math.sin(g)], [{ t: c.t, c: c.color || 'h' }], { tam: 22, peso: 700, atras: -3 })]; };
    const bola = a => [cuerpo(`${id}a${a.id}`, a.t, P[a.id], R[a.t] || 0.46, { filo: 0.8 }), l(`${id}l${a.id}`, [P[a.id][0], -(R[a.t] || 0.46) * 0.6, P[a.id][2]], a.t, { tam: 17, peso: 700, atras: -1 })];
    const notas = (d.textos || []).flatMap((t, i) => (ve(t) ? [t.t === '•' ? M.esfera(`${id}x${i}`, [x0 + t.x * S - 0.05, -0.3, z0 - t.y * S], 0.1, 'f', { sinSombra: true }) : l(`${id}x${i}`, [x0 + t.x * S, -0.4, z0 - t.y * S], [{ t: t.t, c: t.color }], { tam: t.t === '?' ? 34 : 20, peso: 700, atras: -3 })] : []));
    return { alto: Math.max(3.4, alto + 2.1), partes: [['los átomos', d.atomos.filter(ve).flatMap(bola)], ['los enlaces', d.enlaces.flatMap(barra)], ['los pares libres', (d.pares || []).flatMap(par)], ['las notas', [...(d.cargas || []).flatMap(carga), ...notas]]] };
  };
  // Las que «Mira» nombra al final y que no están en su figura.
  const at = (id, t, x, y) => ({ id, t, x, y }), en = (a, b, orden = 1, color) => ({ a, b, orden, color }), centro = (t, v, us) => ({ atomos: [at('c', t, 0, 0), ...us.map(([x, y], i) => at(`l${i}`, v, x, y))], enlaces: us.map((_, i) => en('c', `l${i}`)) }), TRI = [[0, -1.2], [1.04, 0.6], [-1.04, 0.6]];
  const OTRAS = {
    HCN: { atomos: [at('h', 'H', -1.2, 0), at('c', 'C', 0, 0), at('n', 'N', 1.25, 0)], enlaces: [en('h', 'c'), en('c', 'n', 3)], pares: [{ en: 'n', ang: 0 }] },
    H3O: { ...centro('O', 'H', TRI), enlaces: [en('c', 'l0', 1, 'f'), en('c', 'l1'), en('c', 'l2')], pares: [{ en: 'c', ang: 90 }], textos: [{ x: 0.95, y: -1.1, t: '+', color: 'h' }] },
    BF3: centro('B', 'F', TRI), SF6: centro('S', 'F', [[0, -1.3], [1.13, -0.65], [1.13, 0.65], [0, 1.3], [-1.13, 0.65], [-1.13, -0.65]]),
    NO: { atomos: [at('n', 'N', -0.65, 0), at('o', 'O', 0.65, 0)], enlaces: [en('n', 'o', 2)], pares: [{ en: 'n', ang: 150 }, { en: 'o', ang: 45 }, { en: 'o', ang: -45 }], textos: [{ x: -1, y: -0.42, t: '•' }] },
  };
  if (d.atomos && d.enlaces) {
    const sola = (D, W = 3.1, nota) => { const m = lewis(D), a = L(W); return E(W, m.alto, [...m.partes, ['la nota', nota ? a.pie('nt', 0, nota, { y: -0.8, tam: 15 }) : []]].filter(p => p[1].length), { vuelca: 0.1 }); };
    if (mira && q.idea === 'lewis-octeto' && q.paso === 4) return sola(OTRAS.HCN, 3.1, ['HCN']);
    if (mira && q.idea === 'dativo-excepciones' && q.paso === 3) return sola(OTRAS.H3O, 3.1, ['H₃O⁺']);
    if (mira && q.idea === 'dativo-excepciones' && q.paso === 4) { const b = lewis(OTRAS.BF3, -2.45, 'b'), c = lewis(OTRAS.SF6, 2.35, 's'), a = L(4.5), n = (k, x, t, e) => a.pie(k, x, [{ t, peso: 600 }, { t: `centro: ${e} e⁻`, c: 'f' }], { y: -0.8, tam: 15 }); return E(4.5, c.alto, [['el BF₃', [...b.partes.flatMap(p => p[1]), ...n('nb', -2.45, 'BF₃', 6)]], ['el SF₆', [...c.partes.flatMap(p => p[1]), ...n('ns', 2.35, 'SF₆', 12)]]], { vuelca: 0.1 }); }
    if (mira && q.idea === 'dativo-excepciones' && q.paso === 5) return sola(OTRAS.NO, 2.6, ['NO: un electrón sin pareja']);
    return sola(d);
  }
  return null;
});
