/*
 * Estructura atómica en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de las piezas de
 * contenido/teoria/quimica/estructura-atomica.js y pone en la mesa la cosa: el hueso del museo y sus dos átomos, el
 * retablo y el pan de oro, el hotel del electrón, el casillero, el salero, las gotas de hierro y la combi sin techo.
 * Qué dice la profundidad, además de mostrar la cosa:
 *   · el núcleo es un racimo que se cuenta: una bolita por protón y una por neutrón, y los electrones lo rodean por todos
 *     lados (modelo: no es a escala);
 *   · la alfa entra al átomo y se ve por dónde pasa: por el borde, por el centro o de regreso;
 *   · el hotel es un edificio: sube de piso, tiene un pasillo más y en cada cuarto caben dos;
 *   · en la combi, cada fila de asientos queda encima de su caja.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['quimica.estructura-atomica'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l } = M, d = q.datos || {}, corte = (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', O = M.cosas, PI = Math.PI, ORO = 'bronce';
  const E = (W, alto, partes, o) => ({ ...M.actos(partes.filter(p => p[1].length)), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.12, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o });
  const ve = x => q.real || ((x.desde || 0) <= corte && (x.hasta === undefined || corte <= x.hasta)), rad = g => g * PI / 180;
  const dos = (t, max) => { if (t.length <= max) return [t]; const p = t.split(' '); let m = null; for (let i = 1; i < p.length; i++) { const r = [p.slice(0, i).join(' '), p.slice(i).join(' ')], w = Math.max(...r.map(x => x.length)); if (!m || w < m.w) m = { w, r }; } return m ? m.r : [t]; };
  const pie = (k, x, t, o = {}) => dos(t, o.max || 40).map((f, i) => l(`${k}${i}`, [x, o.y || 0, o.z || 0], [{ t: f, c: o.c }], { tam: o.tam || 15, peso: o.peso || 600, dy: (o.dy || 18) + i * 17 }));

  // Un camino con su punta: la flecha es solo el último tramo.
  const camino = (k, pts, c, g, o) => { const b = pts[pts.length - 1], z = pts[pts.length - 2], L = Math.hypot(...b.map((v, i) => v - z[i])), a = b.map((v, i) => v + (z[i] - v) * 0.55 / L); return [M.linea(k, L > 0.55 ? [...pts.slice(0, -1), a] : pts.slice(0, -1), c, { g, ...o }), M.flecha(`${k}p`, a, b, c, { g, ...o })]; };
  // Una esfera transparente con cosas adentro: se pinta por un perfil que gira.
  const bola = (k, c, R, mat, vidrio, dentro = [], o = {}) => [...dentro.map(x => ({ ...x, adentro: true, junto: k })), O.torno(`${k}g`, c[0], c[1], c[2] - R, Array.from({ length: 13 }, (_, i) => [R * Math.sin(i * PI / 12), R - R * Math.cos(i * PI / 12)]), mat, { vidrio, liso: true, junto: k, ...o })];
  // n sitios repartidos parejo sobre una esfera (o dentro de ella, si `lleno`).
  const sitios = (n, c, R, lleno, giro = 0) => Array.from({ length: n }, (_, i) => { const h = n === 1 ? 0 : 1 - 2 * (i + 0.5) / n, a = giro + i * 2.39996, r = Math.sqrt(1 - h * h), p = R * (lleno ? Math.cbrt((((i * 7) % n) + 0.5) / n) : 1); return [c[0] + p * r * Math.cos(a), c[1] + p * r * Math.sin(a) * 0.95, c[2] + p * h]; });
  // El átomo de los datos: el racimo contado, los electrones alrededor y lo que se va o llega.
  const atomo = (a, k, c, R) => {
    const no = x => (a.oculto || []).includes(x), A = a.Z + (a.N || 0), rn = R * 0.115, Rc = A > 1 ? rn * Math.cbrt(A) * 0.86 : 0, ne = a.e === undefined ? a.Z - (a.carga || 0) : a.e, sale = a.sale && ve(a.sale) ? a.sale.n || 1 : 0, llega = a.llega && ve(a.llega) ? a.llega.n || 1 : 0, out = [];
    const nucleo = no('Z') ? [M.esfera(`${k}n`, c, R * 0.36, undefined, { m: 'plastico' })] : sitios(A, c, Rc, true).map((p, i) => M.esfera(`${k}n${i}`, p, rn, Math.floor((i + 1) * a.Z / A) > Math.floor(i * a.Z / A) ? 'o' : 'i'));
    const nube = ne === null || no('e') ? [] : sitios(ne, c, R * 0.84, false, 0.6).map((p, i) => M.esfera(`${k}e${i}`, p, R * 0.062, 'f', i >= ne - llega ? { filo: 2 } : undefined));
    out.push(...bola(k, c, R, 'vidrio', 0.12, [...nucleo, ...nube]));
    if (no('Z')) out.push(l(`${k}q`, [c[0], c[1] - R * 0.4, c[2]], '?', { tam: 26, peso: 700 }));
    for (let i = 0; i < sale; i++) { const x = c[0] + R * (0.95 + 0.1 * i), z = c[2] + R * (0.95 - 0.28 * i); out.push(M.esfera(`${k}s${i}`, [x + R * 0.18, c[1], z + R * 0.16], R * 0.07, 'f'), M.flecha(`${k}sf${i}`, [c[0] + R * 0.62, c[1], c[2] + R * (0.66 - 0.2 * i)], [x + R * 0.06, c[1], z + R * 0.06], 'f', { g: 2.6, atras: -1 })); }
    out.push(l(`${k}t`, [c[0], c[1], c[2] + R], [{ t: a.titulo || a.simbolo || '' }, a.carga ? { t: M.sup ? M.sup(a.carga) : carga(a.carga), c: 'h' } : null].filter(Boolean), { tam: 16, peso: 700, dy: -16 }));
    const n = (id, v, u, col) => ({ t: `${no(id) ? '?' : v} ${u}`, c: no(id) ? undefined : col });
    out.push(l(`${k}c`, [c[0], c[1], c[2] - R], [n('Z', a.Z, 'p⁺', 'o'), ...(a.N === null || a.N === undefined ? [] : [{ t: '  ' }, n('N', a.N, 'n⁰', 'i')]), ...(ne === null ? [] : [{ t: '  ' }, n('e', ne, 'e⁻', 'f')])], { tam: 14.5, peso: 700, dy: 15 }));
    if (a.rotulo) out.push(l(`${k}r`, [c[0], c[1], c[2] - R], [{ t: a.rotulo, c: a.rotuloColor }], { tam: 15, peso: 700, dy: 33 }));
    return out;
  };
  const carga = n => `${Math.abs(n) > 1 ? '⁰¹²³⁴⁵⁶'[Math.abs(n)] : ''}${n > 0 ? '⁺' : '⁻'}`;

  // ---------- átomos sueltos y el hueso del museo ----------
  if (d.atomos) {
    const vis = d.atomos.filter(ve), n = d.lugares || Math.max(...d.atomos.map((a, i) => (a.lugar === undefined ? (vis.length < d.atomos.length && a.desde ? 0 : i) : a.lugar))) + 1, hueso = d.objeto === 'hueso', X = i => (i - (n - 1) / 2) * 4.3, R = n > 1 ? 1.55 : 1.8, z = hueso ? 3.75 : 2.65, W = n > 1 ? 4.35 : 3;
    const at = vis.map((a, i) => { const lg = a.lugar === undefined ? (n > 1 ? d.atomos.indexOf(a) : 0) : a.lugar; return [`átomo ${i + 1}`, atomo(a, `a${lg}`, [X(lg), 0, z], R), lg]; }), f = d.flecha && (d.flecha === true || ve(d.flecha));
    const lineas = hueso ? at.flatMap(([, , lg]) => [-1, 1].map(s => M.linea(`lu${lg}${s}`, [[X(lg) * 0.1, -0.9, 0.5], [X(lg) + s * R * 0.72, 0, z - R * 0.72]], 't', { g: 1.1, a: 0.45, guion: [4, 4], halo: 0, atras: 2 }))) : [];
    return E(W, hueso ? 5.9 : n > 1 ? 4.9 : 5.1, [...(hueso ? [['el hueso', [...O.hueso('hu', [0, -0.9, 0], 4.6), ...pie('hn', 0, d.titulo, { y: -1.5, dy: 20 })]], ['la lupa', lineas]] : []), ...at.map(x => x.slice(0, 2)), ...(f || (!hueso && n > 1 && vis.length > 1 && d.raya !== false) ? [['la flecha', [M.flecha('fl', [-0.42, -0.3, z], [0.42, -0.3, z], 't', { g: 0.1, atras: -1 })]]] : [])]);
  }

  // ---------- la lámina de oro y los modelos ----------
  const electrones = (k, n, c, R) => sitios(n, c, R, false, 0.4).map((p, i) => M.esfera(`${k}${i}`, p, 0.1, 'f'));
  const modelo = (k, m, c, R) => {
    if (m === 'dalton') return [M.esfera(`${k}d`, c, R, undefined, { m: ORO })];
    if (m === 'thomson') return [...bola(k, c, R, 'goma', 0.62, electrones(`${k}e`, 9, c, R * 0.66)), ...sitios(7, c, R * 0.62, false, 2).map((p, i) => l(`${k}m${i}`, p, [{ t: '+', c: 'h' }], { tam: 17, peso: 700 }))];
    if (m === 'nuclear') return bola(k, c, R, 'vidrio', 0.12, [M.esfera(`${k}n`, c, R * 0.09, 'o'), ...electrones(`${k}e`, 6, c, R * 0.8)]);
    return [...bola(k, c, R, 'plastico', 0.6), l(`${k}q`, [c[0], c[1] - R, c[2]], '?', { tam: 40, peso: 700 })];
  };
  const fuente = (x, z, s, bocas = [z]) => [O.caja('fu', x - 0.55 * s, -0.45 * s, 0, x + 0.55 * s, 0.45 * s, Math.max(z, ...bocas) + 0.45 * s, 'carbon'), ...bocas.map((b, i) => O.palo(`fb${i}`, [x + 0.5 * s, 0, b], [x + 0.62 * s, 0, b], (bocas.length > 1 ? 0.1 : 0.16) * s, 'acero', { atras: -1 }))];
  if (d.vista === 'zoom') {
    const banda = d.banda === 'retablo', c = [1.35, 0, 2.7], R = 1.95, W = 4.6, x0 = -3.5, alfas = d.alfas || [];
    const via = (a, i) => { const y = -0.02 * i, z = c[2] + a.b * R, s = a.b < 0 ? -1 : 1, g = rad(a.desvio || 0) * s, ini = [x0 + 0.65, y, z], dal = d.modelo === 'dalton', o = { atras: -3 };
      if (a.desvio >= 90) { const ch = [c[0] - (dal ? R * Math.sqrt(1 - a.b * a.b) + 0.05 : R * 0.16), y, z]; return camino(`v${i}`, a.desvio >= 179 ? [ini, ch, [ch[0], y, z + 0.26], [x0 + 1.5, y, z + 0.26]] : [ini, ch, [ch[0] + 2.3 * Math.cos(g), y, z + 2.3 * Math.sin(g)]], 't', 3, o); }
      const n = 14, L = 4.4 - c[0]; return camino(`v${i}`, [ini, ...Array.from({ length: n + 1 }, (_, j) => { const x = c[0] - 0.7 + j / n * (L + 0.7), w = Math.max(0, x - c[0] + 0.7); return [x, y, z + Math.tan(g) * (w < 1.4 ? w * w / 2.8 : w - 0.7)]; }).filter(p => p[2] > 0.25 && p[2] < 5.3)], 't', 3, o); };
    const retablo = (x, y, s) => O.pon('re', [x, y, 0], [O.caja('b', -1.3 * s, 0, 0, 1.3 * s, 0.5 * s, 0.4 * s, 'tabla'), O.caja('f', -1.1 * s, 0.2 * s, 0.4 * s, 1.1 * s, 0.5 * s, 2.6 * s, ORO), ...[-0.95, 0.95].map((q0, i) => O.cilindro ? O.torno(`c${i}`, q0 * s, 0.05 * s, 0.4 * s, [[0.17 * s, 0], [0.12 * s, 0.15 * s], [0.12 * s, 1.75 * s], [0.18 * s, 1.95 * s]], ORO) : null), O.hueco('n', -0.6 * s, 0.6 * s, 0.6 * s, 1.95 * s, 0.17 * s, 'noche', { a: 0.85, a0: 0.85, atras: -0.4 }), O.caja('t', -1.25 * s, -0.05 * s, 2.35 * s, 1.25 * s, 0.5 * s, 2.55 * s, ORO, { atras: -0.3 }), M.poli ? O.esferaMedia || M.esfera('x', [0, 0.3 * s, 2.6 * s], 0.42 * s, undefined, { m: ORO }) : null].filter(Boolean));
    const hoja = (x, y, h) => [O.caja('po', x - h * 0.42, y, 0.35, x + h * 0.42, y + 0.03, 0.35 + h, ORO, { filo: 1.5 }), O.caja('pp', x - h * 0.3, y - 0.2, 0, x + h * 0.3, y + 0.25, 0.35, 'tabla'), ...pie('pn', x, 'pan de oro', { y: y - 0.3, tam: 14 })];
    const zoom = (x, y, z) => [M.linea('z1', [[x, y, z + 0.2], [c[0] - R * 0.45, 0, c[2] + R * 0.9]], 't', { g: 1.1, a: 0.45, guion: [4, 4], halo: 0, atras: 2 }), M.linea('z2', [[x, y, z - 0.2], [c[0] - R * 0.45, 0, c[2] - R * 0.9]], 't', { g: 1.1, a: 0.45, guion: [4, 4], halo: 0, atras: 2 })];
    if (banda && !alfas.length) return E(4.8, 5.2, [['el retablo', [...retablo(-3.1, 0.4, 1.15), ...pie('rn', -3.1, 'Retablo', { y: 0.3, tam: 14 })]], ['el pan de oro', hoja(-0.75, -0.7, 1.05)], ['la lupa', zoom(-0.75, -0.7, 0.9)], ['un átomo de oro', [...modelo('at', d.modelo, [2.5, 0, 2.7], 1.75), ...pie('tt', 2.5, d.titulo, { z: 0.75 })]]].map(p => (p[0] === 'la lupa' ? [p[0], [M.linea('z1', [[-0.55, -0.7, 1.1], [1.75, 0, 4.25]], 't', { g: 1.1, a: 0.5, guion: [4, 4], halo: 0, atras: 2 }), M.linea('z2', [[-0.55, -0.7, 0.75], [1.75, 0, 1.15]], 't', { g: 1.1, a: 0.5, guion: [4, 4], halo: 0, atras: 2 })]] : p)));
    return E(W, 5.2, [...(d.fuente === false ? [] : [['la fuente de alfas', [...fuente(x0, 2.7, 1.1, alfas.length ? alfas.map(q0 => c[2] + q0.b * R) : undefined), ...pie('fn', x0, 'fuente de alfas', { max: 10, tam: 14, y: -0.5 })]]]), ['el átomo', [...modelo('at', d.modelo, c, R), ...pie('tt', c[0], d.titulo || '', { z: 0.75, max: 26 })]], ['las alfas', alfas.flatMap(via)]]);
  }
  if (d.vista === 'lamina') {
    const W = 4.7, z = 2.4, xf = -3.6, xl = 0, sal = [-24, -7, -3, 0, 1, 4, 8, 26], out = d.resultado ? [...sal.flatMap((g, i) => { const a = rad(g), y0 = (i % 3 - 1) * 0.3, z0 = z + (i - 3.5) * 0.17, L = 3.5; return [M.linea(`r${i}`, [[xf + 0.7, 0, z], [xl, y0, z0]], 't', { g: 1.8, atras: 1 }), ...camino(`s${i}`, [[xl, y0, z0], [xl + L * Math.cos(a), y0 * 2.4, z0 + L * Math.sin(a) * 0.8]], 't', 2, { atras: -1 })]; }), M.linea('b0', [[xf + 0.7, 0, z], [xl, -0.3, z - 0.95]], 'h', { g: 2.4, atras: 1 }), ...camino('b1', [[xl, -0.3, z - 0.95], [xl - 1.7, -0.7, z - 1.75]], 'h', 2.8, { atras: -1 })] : [l('q', [2.4, 0, z], '?', { tam: 44, peso: 700 })];
    return E(W, 5, [['la fuente de alfas', [...fuente(xf, z, 1.2), ...pie('fn', xf, 'fuente de alfas', { max: 10, tam: 14, y: -0.5 })]], ['la lámina de oro', [O.caja('lo', -0.04, -0.95, 0.6, 0.04, 0.95, 4.3, ORO, { filo: 1.6 }), O.caja('lb', -0.4, -0.8, 0, 0.4, 0.8, 0.3, 'tabla'), O.palo('lp', [0, 0, 0.3], [0, 0, 0.6], 0.1, 'tabla'), ...pie('ln', 0, 'lámina de oro', { max: 9, tam: 14, y: -0.9 })]], ['las alfas', out], ['el título', pie('ti', 0, d.titulo || '', { z: 5.1, dy: 0, tam: 16, peso: 700 })]], { giro: 0.3 });
  }
  if (d.vista === 'modelos') {
    const W = 4.6, r = 0.92, P = [[-2.9, 1.1, 2.55], [0, 1.1, 2.55], [2.9, 1.1, 2.55], [-1.6, -0.9, 0], [1.6, -0.9, 0]], N = [['Dalton', 1808], ['Thomson', 1904], ['Rutherford', 1911], ['Bohr', 1913], ['Actual', 1926]];
    const dib = (i, c) => { const k = `m${i}`; if (i === 0) return modelo(k, 'dalton', c, r).map(x => ({ ...x, m: 'piedra' })); if (i === 1) return [...bola(k, c, r, 'goma', 0.62, electrones(`${k}e`, 7, c, r * 0.66)), ...sitios(5, c, r * 0.6, false, 2).map((p, j) => l(`${k}m${j}`, p, [{ t: '+', c: 'h' }], { tam: 14, peso: 700 }))]; if (i === 2) return bola(k, c, r, 'vidrio', 0.14, [M.esfera(`${k}n`, c, 0.11, 'o'), ...electrones(`${k}e`, 6, c, r * 0.8)]);
      if (i === 3) { const aro = R => Array.from({ length: 41 }, (_, j) => [c[0] + R * Math.cos(j * PI / 20), c[1] + R * Math.sin(j * PI / 20) * 0.9, c[2] + R * Math.sin(j * PI / 20) * 0.42]); return [M.esfera(`${k}n`, c, 0.12, 'o'), ...[0.36, 0.68, 1.02].map((R, j) => M.linea(`${k}o${j}`, aro(R * r / 0.92 + 0.04), 't', { g: 1.6, halo: 0, atras: j ? 0.5 : 0 })), M.esfera(`${k}e`, aro(0.72)[36], 0.1, 'f'), M.flecha(`${k}f`, aro(1.06)[36], aro(0.76)[36], 'f', { g: 2, atras: -2 }), M.linea(`${k}l`, Array.from({ length: 25 }, (_, j) => [c[0] + 0.95 + j * 0.036, c[1] - 0.7, c[2] + 0.15 + 0.11 * Math.sin(j * 1.05)]), 'h', { g: 2, atras: -2 }), l(`${k}lt`, [c[0] + 1.5, c[1] - 0.7, c[2] + 0.3], [{ t: 'luz', c: 'h' }], { tam: 14, peso: 700, dy: -12 })]; }
      return Array.from({ length: 90 }, (_, j) => { const R = r * 1.12 * Math.pow((j * 0.5698403) % 1, 0.8), h = 1 - 2 * ((j * 0.7548777) % 1), a = j * 2.39996, s = Math.sqrt(1 - h * h); return M.punto(`${k}p${j}`, [c[0] + R * s * Math.cos(a), c[1] + R * s * Math.sin(a), c[2] + R * h], 'f', { r: 1.7, a: 0.8 }); }).concat([M.esfera(`${k}n`, c, 0.08, 'o')]); };
    const repisa = ['la repisa', [O.caja('es', -4.35, 0.4, 2.3, 4.35, 1.9, 2.45, 'tabla', { atras: 2 }), ...[-4.15, 4.15].map((x, i) => O.caja(`ep${i}`, x - 0.12, 1.6, 0, x + 0.12, 1.85, 2.3, 'tabla', { atras: 3 }))]];
    return E(W, 5.4, [repisa, ...N.map(([n, a], i) => { const [x, y, z] = P[i], on = q.real || corte >= i + 1, c = [x, y, z + r + 0.12]; return [n, on ? [O.torno(`b${i}`, x, y, z, [[0.42, 0], [0.34, 0.14]], 'tabla'), ...dib(i, c), l(`t${i}`, [x, y - 0.75, z], n, { tam: 15, peso: 700, dy: i < 3 ? 20 : 18 }), l(`a${i}`, [x, y - 0.75, z], String(a), { tam: 13.5, dy: i < 3 ? 36 : 34 })] : [O.torno(`b${i}`, x, y, z, [[0.42, 0], [0.34, 0.14]], 'tabla')]]; })]);
  }

  // ---------- electrones en sus cuartos ----------
  // Cómo se llena un pasillo de n cuartos con e electrones: uno en cada cuarto y recién después de a dos (Hund).
  const llena = f => { const n = f.cajas || { s: 1, p: 3, d: 5, f: 7 }[f.nombre.slice(-1)]; if (f.flechas) return f.flechas.map(x => [...x]); const c = Array.from({ length: n }, () => [0, 0]); if (f.vacia) return c; for (let i = 0; i < (f.e || 0); i++) c[i % n][i < n ? 0 : 1] = 1; const orden = Array.from({ length: f.e || 0 }, (_, i) => [i % n, i < n ? 0 : 1]); const s = f.sale && (f.saleDesde === undefined || q.real || corte >= f.saleDesde) ? f.sale : 0; for (let i = 0; i < s; i++) { const [a, b] = orden[orden.length - 1 - i]; c[a][b] = 2; } if (f.entran && !ve(f.entran)) for (let i = 0; i < f.entran.k; i++) { const [a, b] = orden[orden.length - 1 - i]; c[a][b] = 0; } return c; };
  const huesped = (k, x, y, z, h, w, c) => [0, 1].flatMap(j => { if (!c[j]) return []; const xx = x + (j ? 1 : -1) * w * 0.2 * (c[0] && c[1] ? 1 : 0), a = j ? 0.84 : 0.16, b = 1 - a, P = t => [xx, y, z + h * t]; if (c[j] === 1) return [M.flecha(`${k}${j}`, P(a), P(b), 'f', { g: 2.3, atras: -2 })]; const v = j ? 0.2 : -0.2; return [M.linea(`${k}${j}`, [P(a), P(b)], 'f', { g: 1.8, guion: [3, 3], halo: 0, atras: -2 }), M.linea(`${k}${j}c`, [[xx - w * 0.1, y, z + h * (b + v)], P(b), [xx + w * 0.1, y, z + h * (b + v)]], 'f', { g: 1.8, halo: 0, atras: -2 })]; });
  if (d.filas && d.paleta) return casillero(d, { solo: true });
  if (d.filas) {
    const F = d.filas.filter(ve).map(f => ({ ...f, n: +f.nombre[0], l: 'spdf'.indexOf(f.nombre.slice(-1)) })), T = d.filas.map(f => +f.nombre[0]), pisos = [...new Set(T)].sort((a, b) => a - b), RH = 0.86, SEP = 0.2, total = d.filas.length, alto = total * RH + pisos.length * SEP + 1.35, W = Math.max(4.5, alto * 0.62), e = W / 4.5, rw = 0.66 * e, x0 = -4 * e, xr = -1.7 * e, x1 = 4 * e, y = -0.5, out = [];
    let z = 0.1; for (const n of pisos) { const l0 = F.filter(f => f.n === n).sort((a, b) => a.l - b.l), h = d.filas.filter(f => +f.nombre[0] === n).length * RH, marca = d.piso === n, k = `p${n}`, cs = [O.caja(`${k}w`, x0, y, z, x1, 0.9, z + h + SEP - 0.08, marca ? 'queso' : 'pared', { atras: 1 }), O.caja(`${k}l`, x0 - 0.12, y - 0.16, z + h + SEP - 0.1, x1 + 0.12, y, z + h + SEP, 'losa')];
      cs.push(l(`${k}t`, [x0 + 0.12 * e, y - 0.02, z + h / 2], `Piso ${n}`, { tam: 13.5, peso: 700, ancla: 'izq' }));
      const todas = d.filas.filter(f => +f.nombre[0] === n).map(f => 'spdf'.indexOf(f.nombre.slice(-1))).sort();
      l0.forEach(f => { const j = todas.indexOf(f.l), zf = z + 0.08 + j * RH, c = llena(f), k2 = `f${f.nombre}`, h2 = RH * 0.78, tn = f.tenue; if (f.marca) cs.push(O.hueco(`${k2}m`, xr - 0.75 * e, xr + c.length * rw + 0.1, zf - 0.03, zf + h2 + 0.04, y - 0.01, 'papel', { a: 0.9, a0: 0.9, atras: 0.5 }));
        cs.push(l(`${k2}n`, [xr - 0.12 * e, y - 0.02, zf + h2 / 2], f.nombre, { tam: 15, peso: 700, ancla: 'der', a: tn ? 0.5 : undefined }));
        c.forEach((q0, i) => { const a = xr + i * rw, on = q0[0] === 1 || q0[1] === 1; cs.push(O.hueco(`${k2}c${i}`, a + rw * 0.06, a + rw * 0.94, zf, zf + h2, y - 0.02, on ? 'azucar' : tn ? 'cartulina' : 'acero', { a: 1, a0: 1, borde: tn ? 0.8 : 1.6 }), ...huesped(`${k2}e${i}`, a + rw / 2, y - 0.06, zf, h2, rw, q0)); });
        const cu = c.flat().filter(x => x === 1).length, t = d.precios ? `S/ ${f.precio !== undefined ? f.precio : f.n + f.l}` : d.cuenta ? `${f.oculto ? '?' : cu} e⁻` : ''; if (t) cs.push(l(`${k2}r`, [xr + c.length * rw + 0.12 * e, y - 0.02, zf + h2 / 2], [{ t, c: d.precios || f.oculto ? undefined : 'f' }], { tam: 14.5, peso: 700, ancla: 'izq', a: tn ? 0.5 : undefined })); });
      out.push([`piso ${n}`, cs]); z += h + SEP; }
    const techo = [O.caja('te', x0 - 0.2, y - 0.25, z, x1 + 0.2, 1, z + 0.12, 'teja'), O.caja('ca', -2.6 * e, y - 0.1, z + 0.12, 2.6 * e, y + 0.05, z + 0.95, 'tabla'), l('ct', [0, y - 0.12, z + 0.54], d.titulo || 'Hotel del electrón', { tam: 16, peso: 700 })];
    return E(W, alto, [...out, ['el techo', techo], ...(d.rotulo ? [['la cuenta', pie('ro', 0, d.rotulo, { y: -1, c: d.rotuloColor, peso: 700, tam: 15, max: 44 })]] : [])], { vuelca: 0.08 });
  }
  function casillero(cj, o = {}) {
    // El casillero de la recepción: un estante de madera, un pasillo por repisa y una casilla por orbital.
    const F = cj.filas, n = Math.max(...F.map(f => llena(f).length)), ml = !!cj.ml, RH = ml ? 1.55 : 0.95, cw = o.cw || 1, ch = 0.82, x0 = o.x === undefined ? -n * cw / 2 : o.x, y = o.y || 0, zb = o.z || 0.15, out = [], H = F.length * RH + 0.12;
    out.push(O.caja('cf', x0 - 0.18, y, zb - 0.12, x0 + n * cw + 0.18, y + 0.5, zb + H, 'madera', { atras: 1.5 }));
    F.forEach((f, i) => { if (!ve(f)) return; const z = zb + (F.length - 1 - i) * RH + (ml ? 0.6 : 0.06), c = llena(f), k = `k${i}`; out.push(l(`${k}n`, [x0 - 0.32, y, z + ch / 2], f.nombre, { tam: 16, peso: 700, ancla: 'der' }), O.caja(`${k}r`, x0 - 0.05, y - 0.32, z - 0.08, x0 + c.length * cw + 0.05, y, z, 'tabla'));
      c.forEach((q0, j) => { const a = x0 + j * cw, solo = cj.desapareados && (q0[0] === 1) !== (q0[1] === 1), on = q0[0] === 1 || q0[1] === 1; out.push(O.hueco(`${k}c${j}`, a + cw * 0.05, a + cw * 0.95, z, z + ch, y - 0.01, solo ? 'queso' : on ? 'azucar' : 'acero', { a: 1, a0: 1, borde: solo ? 2.6 : 1.4 }), ...huesped(`${k}e${j}`, a + cw / 2, y - 0.12, z, ch, cw, q0)); if (ml) out.push(l(`${k}m${j}`, [a + cw / 2, y - 0.32, z - 0.04], M.num(j - (c.length - 1) / 2).replace(/^(\d)/, j > (c.length - 1) / 2 ? '+$1' : '$1'), { tam: 13.5, peso: 600, dy: 13 })); });
      if (ml) out.push(l(`${k}ml`, [x0 - 0.32, y - 0.32, z - 0.04], 'mₗ', { tam: 14, dy: 13, ancla: 'der' }));
      const cu = c.flat().filter(x => x === 1).length; if (cj.cuenta !== false) out.push(l(`${k}t`, [x0 + c.length * cw + 0.3, y, z + ch / 2], [{ t: `${f.oculto ? '?' : cu} e⁻`, c: f.oculto ? undefined : 'f' }], { tam: 15, peso: 700, ancla: 'izq' }));
      (cj.ultimos || []).filter(u => u.fila === i && ve(u)).forEach((u, j) => { const cx = x0 + (u.caja + 0.5) * cw + (u.j ? 0.2 : -0.2) * cw * (c[u.caja][0] && c[u.caja][1] ? 1 : 0), cz = z + ch / 2; out.push(M.linea(`${k}u${j}`, Array.from({ length: 29 }, (_, g) => [cx + cw * 0.19 * Math.cos(g * PI / 14), y - 0.16, cz + ch * 0.5 * Math.sin(g * PI / 14)]), 'h', { g: 2.6, halo: 0, atras: -3 })); }); });
    if (cj.rotulo) out.push(...pie('cr', o.xr === undefined ? x0 + n * cw / 2 : o.xr, cj.rotulo, { y: y - 0.35, z: zb - 0.12, c: cj.rotuloColor, peso: 700, max: o.max || 34, dy: 19 }));
    if (!o.solo) return out;
    const W = Math.max(3.6, n * cw / 2 + 1.7); return E(W, H + 0.3, [['el casillero', out]]);
  }

  // ---------- la cosa y su casillero ----------
  if (d.cajas) {
    const cj = d.cajas, n = Math.max(...cj.filas.map(f => llena(f).length)), nf = cj.filas.length, H = nf * (cj.ml ? 1.55 : 0.95) + 0.3;
    if (d.objeto === 'combi') {
      const cw = 1.55, x0 = -n * cw / 2 + 0.1, base = [0, 1].map(j => 0.42 - j * 0.95), xa = x0 - 0.35, xb = x0 + n * cw + 1.5, c = llena(cj.filas[0]), z = 0.42;
      const combi = [...[xa + 0.9, xb - 0.9].flatMap((x, i) => [-1.15, 0.95].map((y, j) => O.palo(`r${i}${j}`, [x, y - 0.12, 0.34], [x, y + 0.12, 0.34], 0.34, 'carbon'))), O.caja('pi', xa, -1.15, 0.3, xb, 1.05, z, 'plastico', { atras: 2 }), O.caja('pf', xa, 0.95, z, xb, 1.05, 1.5, 'plastico', { atras: 2 }), O.caja('pt', xa, -1.15, z, xa + 0.1, 1.05, 1.5, 'plastico', { atras: 1 }), O.caja('pd', xb - 0.1, -1.15, z, xb, 1.05, 1.05, 'plastico'), O.caja('pl', xa, -1.17, 0.3, xb, -1.12, 0.62, 'acero'), O.palo('ti', [xb - 0.35, -0.5, z], [xb - 0.62, -0.5, 1.02], 0.05, 'carbon'), O.raya('tv', Array.from({ length: 21 }, (_, i) => [xb - 0.62 + 0.12 * Math.sin(i * PI / 10), -0.5 + 0.34 * Math.cos(i * PI / 10), 1.04 + 0.2 * Math.sin(i * PI / 10)]), 'carbon', { g: 4, halo: 0 }), O.caja('as', xb - 1.25, -0.86, z, xb - 0.85, -0.14, z + 0.36, 'mojada'), O.caja('ar', xb - 1.35, -0.86, z, xb - 1.23, -0.14, z + 0.95, 'mojada'), M.globo('ch', [xb - 1.02, -0.5, z + 0.42], [xb - 1.02, -0.5, z + 0.82], 0.27, 0.2, undefined, { m: 'acero' }), M.esfera('cc', [xb - 1.02, -0.5, z + 1.15], 0.21, undefined, { m: 'piel' }), M.esfera('cg', [xb - 1.0, -0.5, z + 1.24], 0.2, undefined, { m: 'carbon' })];
      const gente = c.flatMap((q0, i) => [0, 1].flatMap(j => { const x = x0 + (i + 0.5) * cw, y = base[j]; return [O.caja(`a${i}${j}`, x - 0.36, y - 0.36, z, x + 0.3, y + 0.36, z + 0.36, 'mojada'), O.caja(`b${i}${j}`, x - 0.46, y - 0.36, z, x - 0.34, y + 0.36, z + 0.95, 'mojada'), ...(q0[j] ? [M.globo(`g${i}${j}`, [x, y, z + 0.42], [x, y, z + 0.82], 0.27, 0.2, 'f'), M.esfera(`h${i}${j}`, [x, y, z + 1.15], 0.21, undefined, { m: 'piel' })] : [])]; }));
      return E(4.4, 5.4, [['la combi', [...combi, ...gente].map(x => ({ ...x }))], ['el casillero', casillero(cj, { cw, x: x0, y: 1.6, z: 2.55, xr: 0 })]], { vuelca: 0.26 });
    }
    const cw = n > 3 ? 0.95 : 1, W = 4.7, x0 = n > 3 ? -1.35 : -0.3, alto = Math.max(3.6, H + 0.2), xo = n > 3 ? -3.55 : -2.7, titulo = d.titulo || { salero: 'Sal de Maras', frasco: 'Gotas de sulfato ferroso' }[d.objeto] || '';
    const cosa = d.objeto === 'salero' ? [...O.salero('sa', [xo, -0.2, 0], 2.7), ...Array.from({ length: 7 }, (_, i) => O.caja(`gr${i}`, xo - 0.9 + i * 0.27, -1 + (i % 3) * 0.12, 0, xo - 0.8 + i * 0.27, -0.9 + (i % 3) * 0.12, 0.09, 'sal'))] : [...O.frasco('fr', [xo, -0.2, 0], 2.3, { mat: 'tabla', rotulo: 'Fe²⁺', tam: 15 }), O.torno('go', xo, -0.2, 2.25, [[0.2, 0], [0.24, 0.35], [0.1, 0.6], [0, 0.62]], 'goma'), M.esfera('gt', [xo + 1.05, -0.4, 0.12], 0.12, undefined, { m: 'oxido' })];
    return E(W, alto, [[d.objeto === 'salero' ? 'el salero' : 'el frasco', [...cosa, ...pie('on', xo, titulo, { max: 12, y: -0.9, tam: 14.5 })]], ['el casillero', casillero(cj, { cw, x: x0, xr: x0 + n * cw / 2, max: 24 })]]);
  }
  return null;
});
