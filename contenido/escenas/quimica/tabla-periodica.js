/*
 * Tabla periódica en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de «quim-tira»
 * (contenido/teoria/quimica/tabla-periodica.js) y los pone en la mesa: el globo, el letrero y el foco; las fichas de
 * madera en su mueble; el clavo, el cable y el anillo; el probador. Propiedades periódicas usa esta misma escena para lo
 * que comparte («Lee», la tira y la tabla).
 * Qué dice la profundidad, además de mostrar la cosa:
 *   · cada ficha lleva pegado lo que dice su marca: una bolita ●, un cono ▲ o un cubo ■ (la leyenda no cambia);
 *   · la ficha elegida sale del mueble; el periodo y el grupo son marcos que la abrazan;
 *   · la escalera es un listón: a su izquierda quedan los metales.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['quimica.tabla-periodica'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const { l } = M, corte = (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', O = M.cosas, PI = Math.PI, NOBLES = [0, 2, 10, 18, 36, 54, 86, 118];
  const base = q.datos, d = base.escenas ? { simbolos: base.simbolos, marcas: base.marcas, ...base.escenas.reduce((a, e) => ((e.desde || 0) <= corte ? e : a), base.escenas[0]) } : base;
  const E = (W, alto, partes, o) => ({ ...M.actos(partes.filter(p => p[1].length)), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.1, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o });
  const ve = x => (x.desde || 0) <= corte && (x.hasta === undefined || corte <= x.hasta), pie = (k, x, t, o = {}) => l(k, [x, o.y || 0, o.z || 0], [{ t, c: o.c }], { tam: o.tam || 15, peso: o.peso || 600, dy: o.dy || 18 });
  const marco = (k, x0, x1, z0, z1, y, c, g = 3) => M.linea(k, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0, y, z0]], c, { g, halo: 0, atras: -2 });

  // La ficha de un elemento: su Z, su símbolo y, en su esquina, la forma que dice cómo se porta.
  let nf = 0;
  const ficha = (k, x, y, z, w, h, Z, o = {}) => {
    const m = (d.marcas || {})[Z], oc = (d.ocultos || []).includes(Z), inc = (d.incognitas || []).includes(Z), s = inc || oc ? '?' : (d.simbolos || {})[Z], r = w * 0.115, t = o.tam || 1, conM = Object.keys(d.marcas || {}).length > 0, out = [O.caja(k, x - w / 2, y, z, x + w / 2, y + 0.3, z + h, o.sale ? 'azucar' : 'cartulina', { atras: o.sale ? -1 : 0 })], cx = x + w * 0.31, cz = z + h * 0.78, yy = y - r * 0.6;
    out.push(...(nf > 5 ? [] : [l(`${k}z`, [conM ? x - w * 0.2 : x, y - 0.02, z + h * 0.78], [{ t: inc ? '?' : String(Z), c: 'o' }], { tam: 12 * t, peso: 700, sola: true, dentro: true, atras: -1 })]), l(`${k}s`, [x, y - 0.02, z + h * (nf > 5 ? 0.5 : 0.3)], inc ? '' : s || '', { tam: 14 * t, peso: 700, sola: true, dentro: true, atras: -1 }));
    if (m && !oc && !inc) out.push(m === 'inerte' ? M.esfera(`${k}m`, [cx, yy, cz], r * 1.1, undefined, { m: 'carbon', atras: -1.5 }) : m === 'blando' ? O.torno(`${k}m`, cx, yy, cz - r * 1.1, [[r * 1.25, 0], [0, r * 2.3]], 'carbon', { atras: -1.5 }) : O.caja(`${k}m`, cx - r, yy - r, cz - r, cx + r, yy + r * 0.6, cz + r, 'carbon', { atras: -1.5 }));
    return out;
  };

  // ---------- las cosas de todos los días ----------
  const persona = (k, x, s) => [M.globo(`${k}t`, [x, 0, 1.05], [x - s * 0.35, 0, 1.75], 0.34, 0.3, undefined, { m: 'tela' }), M.esfera(`${k}c`, [x - s * 0.5, -0.02, 2.25], 0.3, undefined, { m: 'piel' }), M.vara(`${k}p`, [x, 0.12, 0.95], [x + s * 0.45, 0.12, 0.08], 0.13, undefined, { m: 'noche' }), M.vara(`${k}q`, [x, -0.14, 0.95], [x - s * 0.25, -0.14, 0.08], 0.13, undefined, { m: 'noche' }), M.vara(`${k}b`, [x - s * 0.3, -0.3, 1.65], [x + s * 0.55 - s * 0.05, -0.35, 1.32], 0.09, undefined, { m: 'piel' }), M.vara(`${k}a`, [x - s * 0.3, -0.3, 1.65], [x + s * 0.85, -0.32, 1.3], 0.09, undefined, { m: 'piel', atras: -0.2 })];
  const cosas = {
    globo: (k, x, z) => O.globo(k, [x, 0, z + 0.75], 0.85, { cuerda: 0.75 }),
    letrero: (k, x, z) => [O.caja(`${k}c`, x - 1.15, 0, z + 0.25, x + 1.15, 0.2, z + 1.85, 'noche'), ...[-0.8, 0.8].map((q0, i) => O.palo(`${k}p${i}`, [x + q0, 0.1, z], [x + q0, 0.1, z + 0.25], 0.06, 'acero')), M.linea(`${k}u`, Array.from({ length: 41 }, (_, i) => { const a = i * PI / 20, r = 0.62; return [x + r * 1.05 * (16 * Math.sin(a) ** 3) / 17, -0.06, z + 1.08 + r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17]; }), 'h', { g: 5, atras: -1 })],
    foco: (k, x, z) => O.foco(k, [x, 0, z], 2.05, { prende: 0.9 }),
    sal: (k, x, z) => O.bolsa(k, [x, 0, z], 1.75, 1.7, 'sal', { rotulo: 'sal yodada', tam: 13 }),
    clavo: (k, x, z) => O.clavo(k, [x, 0, z], 2),
    cable: (k, x, z) => [O.raya(`${k}c`, O.curva([[x - 1, 0, z + 0.15], [x - 0.5, -0.1, z + 0.9], [x - 0.1, 0, z + 0.35], [x + 0.2, 0, z + 1.05]]), 'caucho', { g: 11 }), ...[-0.32, 0, 0.32].map((a, i) => O.raya(`${k}h${i}`, [[x + 0.2, -0.03, z + 1.05], [x + 0.42 + a * 0.4, -0.03, z + 1.45], [x + 0.55 + a * 1.4, -0.03, z + 1.95]], 'cobre', { g: 3.4, atras: -1 })), ...[-0.32, 0, 0.32].map((a, i) => O.palo(`${k}j${i}`, [x + 0.42 + a * 0.4, -0.05, z + 1.45], [x + 0.55 + a * 1.4, -0.05, z + 1.95], 0.045, 'cobre', { atras: -1.5 }))],
    anillo: (k, x, z) => [...Array.from({ length: 24 }, (_, i) => { const p = j => [x + 0.62 * Math.cos(j * PI / 12), 0, z + 0.72 + 0.62 * Math.sin(j * PI / 12)]; return O.palo(`${k}a${i}`, p(i), p(i + 1), 0.1, 'acero', { junto: `${k}a` }); }), O.torno(`${k}g`, x, 0, z + 1.38, [[0.05, 0], [0.3, 0.24], [0.2, 0.36], [0, 0.36]], 'vidrio', { atras: -1 })],
    cristal: (k, x, z) => [O.caja(`${k}c`, x - 0.62, -0.5, z, x + 0.5, 0.5, z + 1.1, 'sal'), O.caja(`${k}d`, x + 0.3, -0.75, z, x + 0.95, -0.2, z + 0.55, 'sal', { atras: -1 }), M.linea(`${k}l`, Array.from({ length: 37 }, (_, i) => [x + 1.35 * Math.cos(i * PI / 18), -1, z + 0.72 + 1.35 * Math.sin(i * PI / 18)]), 't', { g: 5, halo: 0, atras: -3 }), O.palo(`${k}m`, [x + 1.0, -1, z - 0.22], [x + 1.75, -1, z - 0.95], 0.13, 'tabla', { atras: -3 })],
    salero: (k, x, z) => O.salero(k, [x, 0, z], 2.5),
    romana: (k, x, z) => [O.palo(`${k}p`, [x - 1.25, 0.1, z], [x - 1.25, 0.1, z + 3.5], 0.09, 'tabla'), O.palo(`${k}t`, [x - 1.35, 0.1, z + 3.45], [x + 0.25, 0.1, z + 3.45], 0.08, 'tabla'), O.caja(`${k}b`, x - 1.8, -0.4, z, x - 0.7, 0.5, z + 0.12, 'tabla'), ...O.dinamometro(k, [x, 0, z + 1.35], 2.1, 0.45), ...O.bolsa(`${k}s`, [x, 0, z + 0.25], 0.95, 1.05, 'azucar', { papel: 'yute' })],
    soga: (k, x) => [...persona(`${k}a`, x - 2.5, 1), ...persona(`${k}b`, x + 2.5, -1), O.raya(`${k}s`, [[x - 3.2, -0.34, 1.05], [x - 1.7, -0.34, 1.31], [x, -0.34, 1.27], [x + 1.7, -0.34, 1.31], [x + 3.2, -0.34, 1.05]], 'yute', { g: 6, atras: -1 }), M.esfera(`${k}u`, [x, -0.36, 1.28], 0.17, undefined, { m: 'teja', atras: -1.4 }), M.linea(`${k}m`, [[x, -0.3, 0], [x, -0.3, 0.95]], 't', { g: 1.4, a: 0.5, guion: [4, 4], halo: 0 })],
  };
  // El probador: pila, foquito y el trozo que cierra el circuito. prende: 0, 1 o 2.
  const probador = (k, x, z, s, prende, mat) => { const c = (n, p, m) => O.raya(`${k}w${n}`, O.curva(p.map(([a, b]) => [x + a * s, 0, z + b * s])), m, { g: Math.max(1.6, 3 * s) }); return [...O.pila(`${k}p`, [x - 1.85 * s, 0, z], 0.95 * s), ...O.foco(`${k}f`, [x, 0, z], 1.75 * s, { prende: prende / 2 }), O.caja(`${k}m`, x + 1.35 * s, -0.3 * s, z, x + 2.3 * s, 0.3 * s, z + 0.5 * s, mat || 'acero'), c(0, [[-1.6, 1.35], [-1.1, 1.6], [-0.7, 0.6], [-0.3, 0.1]], 'teja'), c(1, [[0.3, 0.1], [0.75, 0.25], [1.1, 0.75], [1.5, 0.5]], 'teja'), c(2, [[-2.1, 1.35], [-1.7, 2.3], [0.2, 2.55], [1.9, 1.9], [2.15, 0.5]], 'carbon')]; };
  if (d.vista === 'objetos') {
    const os = d.objetos || [], n = os.length, conZ = os.some(o => o.Z), pr = os.some(o => o.que === 'probador'), soga = os.some(o => o.que === 'soga'), paso = pr ? 4.9 : 3, z0 = conZ ? 1.45 : 0.1, W = soga ? 4.4 : Math.max(2.9, n * paso / 2 + 0.25), alto = z0 + (os.some(o => o.que === 'romana') ? 3.9 : os.some(o => o.que === 'globo') ? 2.7 : pr ? 2.8 : 2.4);
    return E(W, alto, [...os.map((o, i) => { const x = (i - (n - 1) / 2) * paso, k = `o${i}`; return [o.nombre || o.que, [...(conZ ? [O.caja(`${k}b`, x - (o.que === 'probador' ? 2.6 : 1.25), 0.05, 0, x + (o.que === 'probador' ? 2.6 : 1.25), 1, z0 - 0.02, 'tabla', { atras: 1 })] : []), ...(o.que === 'probador' ? probador(k, x, z0, 1, o.prende || 0, o.Z === 14 ? 'mojada' : 'cobre') : cosas[o.que](k, x, z0)), ...(o.Z ? ficha(`${k}f`, x, -0.5, 0.08, 1.12, 1.2, o.Z, { sale: true, tam: 1.12 }) : []), ...(o.nombre ? [pie(`${k}n`, x, o.nombre, { y: -0.7 })] : [])]]; }), ...(d.rotulo ? [['la configuración', [pie('ro', 0, d.rotulo, { y: -0.7, dy: 38, peso: 700, tam: 16 })]]] : [])], { vuelca: 0.12 });
  }

  // ---------- las fichas en su mueble ----------
  const P = 0.98, cartas = [], fijos = [];
  const lugar = Z => { for (let p = 1; p <= 7; p++) { const a = NOBLES[p - 1] + 1, b = NOBLES[p]; if (Z < a || Z > b) continue; if (p === 1) return { col: Z === 1 ? 0 : 8, per: 1 }; return Z - a < 2 ? { col: Z - a, per: p } : b - Z < 6 ? { col: 8 - (b - Z), per: p } : null; } return null; };
  let nc, W, cab = 0.55;
  if (d.vista === 'tabla') {
    nc = 9; nf = d.periodos || 4; W = 5; for (let Z = 1; Z <= Math.min(d.hasta || 118, NOBLES[nf]); Z++) { const g = lugar(Z); if (g) cartas.push({ Z, ...g }); }
  } else if (d.vista === 'transicion') { nc = 10; nf = 2; W = 5.45; cab = 1; [4, 5].forEach((p, f) => { for (let c = 0; c < 10; c++) cartas.push({ Z: NOBLES[p - 1] + 3 + c, col: c, per: f + 1 }); }); } else {
    nc = Math.max(2, d.porFila || 8); let f0 = 1; cab = 0; if (d.cabeza) { cartas.push({ Z: 1, col: 0, per: 1 }, { Z: 2, col: nc - 1, per: 1 }); f0 = 2; } const a = d.desde && !base.escenas ? d.desde : d.vista === 'tira' && base.escenas ? 3 : d.desde || 1, b = d.hasta || 20; for (let Z = a; Z <= b; Z++) cartas.push({ Z, col: (Z - a) % nc, per: f0 + Math.floor((Z - a) / nc) }); nf = f0 - 1 + Math.ceil((b - a + 1) / nc); W = Math.max(nc < 5 ? 2.6 : 4.2, nc * P / 2 + 0.45);
  }
  const x0 = -nc * P / 2 + (d.vista === 'tira' ? 0 : 0.18), X = c => x0 + (c + 0.5) * P, RH = nf <= 3 ? 1.35 : nf === 4 ? 1.22 : nf === 5 ? 1.1 : 0.86, H = nf * RH + (nf > 5 && d.probador ? 0.45 : 0), Zf = p => 0.2 + (nf - p) * RH, w = P * 0.94, h = RH - 0.15, y = -0.15, res = (d.resaltar || []).filter(ve);
  fijos.push(O.caja('mu', x0 - 0.14, 0.18, 0, x0 + nc * P + 0.14, 0.4, H + 0.24, 'madera', { atras: 2 }), ...Array.from({ length: nf + 1 }, (_, i) => { const z = i === nf ? H : i * RH; return O.caja(`ba${i}`, x0 - 0.14, -0.28, z + 0.06, x0 + nc * P + 0.14, 0.18, z + 0.16, 'tabla', { atras: 1 }); }));
  const partes = [];
  const porFila = [...new Set(cartas.map(c => c.per))].map(p => [d.vista === 'tira' ? `la fila ${p}` : `el periodo ${d.vista === 'transicion' ? p + 3 : p}`, cartas.filter(c => c.per === p).flatMap(c => { const r = res.find(q0 => q0.Z === c.Z), yy = r ? y - 0.35 : y; return [...ficha(`f${c.Z}`, X(c.col), yy, Zf(c.per), w, h, c.Z, { sale: !!r }), ...(r ? [marco(`r${c.Z}`, X(c.col) - w / 2, X(c.col) + w / 2, Zf(c.per), Zf(c.per) + h, yy - 0.03, r.color || 't')] : [])]; })]);
  if (d.vista === 'tabla') {
    ['1', '2', '3–12', '13', '14', '15', '16', '17', '18'].forEach((g, c) => fijos.push(l(`g${c}`, [X(c), -0.1, H + 0.24], g, { tam: 12.5, peso: 600, dy: -9, sola: true })));
    for (let p = 4; p <= nf; p++) if (NOBLES[p - 1] + 3 <= (d.hasta || 118)) { const a = d.simbolos[p >= 6 ? NOBLES[p - 1] + 3 : NOBLES[p - 1] + 3], b = d.simbolos[NOBLES[p] - 6]; fijos.push(O.caja(`re${p}`, X(2) - w / 2, 0, Zf(p), X(2) + w / 2, 0.18, Zf(p) + h, 'tabla'), l(`ra${p}`, [X(2), -0.02, Zf(p) + h * (nf > 5 ? 0.5 : 0.68)], nf > 5 ? `${a}–${b}` : `${a} a`, { tam: nf > 5 ? 10.5 : 12, sola: true, dentro: true }), l(`rb${p}`, [X(2), -0.02, Zf(p) + h * 0.28], nf > 5 ? '' : b, { tam: 12, sola: true, dentro: true })); }
  }
  if (d.vista === 'transicion') { const R = ['IIIB', 'IVB', 'VB', 'VIB', 'VIIB', '', 'VIIIB', '', 'IB', 'IIB']; for (let c = 0; c < 10; c++) { fijos.push(l(`g${c}`, [X(c), -0.1, H + 0.24], String(c + 3), { tam: 13, peso: 700, dy: -26, sola: true })); if (R[c]) fijos.push(l(`h${c}`, [X(c), -0.1, H + 0.24], R[c], { tam: 12, dy: -10, sola: true })); } fijos.push(M.linea('ll', [[X(5) - 0.4, -0.1, H + 0.28], [X(7) + 0.4, -0.1, H + 0.28]], 't', { g: 1.6, halo: 0 })); }
  if (d.vista !== 'tira') for (let p = 1; p <= nf; p++) fijos.push(l(`p${p}`, [x0 - 0.2, -0.1, Zf(p) + h / 2], String(d.vista === 'transicion' ? p + 3 : p), { tam: 13, peso: 700, ancla: 'der', sola: true }));
  partes.push(['el mueble', fijos], ...porFila);
  if (d.fila && ve(d.fila)) partes.push(['el periodo marcado', [marco('fi', x0 - 0.04, x0 + nc * P + 0.04, Zf(d.fila.periodo) - 0.06, Zf(d.fila.periodo) + h + 0.08, y - 0.12, d.fila.color, 4)]]);
  if (d.columna && ve(d.columna)) { const g = d.columna.grupo, c = g <= 2 ? g - 1 : g - 10, ps = cartas.filter(q0 => q0.col === c).map(q0 => q0.per); partes.push(['el grupo marcado', [marco('co', X(c) - P / 2, X(c) + P / 2, Zf(Math.max(...ps)) - 0.08, Zf(Math.min(...ps)) + h + 0.1, y - 0.2, d.columna.color, 4)]]); }
  if (d.vista === 'tira' && d.columnas !== false) { const m = d.marcas || {}, oc = [...(d.ocultos || []), ...(d.incognitas || [])], mc = cartas.filter(c => m[c.Z] && !oc.includes(c.Z)); [...new Set(mc.map(c => m[c.Z]))].forEach(k => { const s = mc.filter(c => m[c.Z] === k), col = s[0].col; if (s.length < 2 || s.some(c => c.col !== col) || mc.some(c => c.col === col && m[c.Z] !== k)) return; const ps = s.map(c => c.per); partes.push([`la familia ${k}`, [marco(`fa${k}`, X(col) - P / 2, X(col) + P / 2, Zf(Math.max(...ps)) - 0.08, Zf(Math.min(...ps)) + h + 0.08, y - 0.2, 'h', 4)]]); }); }
  if (d.escalera) { const c = i => x0 + i * P, z = p => 0.12 + (nf - p + 1) * RH, pts = [[c(3), z(2)], [c(3), z(3)], [c(4), z(3)]]; if (nf >= 5) pts.push([c(4), z(5)], [c(5), z(5)]); else pts.push([c(4), z(nf + 1)]); if (nf >= 6) pts.push([c(5), z(6)], [c(6), z(6)], [c(6), z(7)]); else if (nf === 5) pts.push([c(5), z(6)]); partes.push(['la escalera', [M.linea('es', pts.map(([a, b]) => [a, y - 0.42, b]), 't', { g: 5.5, atras: -4 })]]); }
  if (d.probador) partes.push(['el probador', probador('pr', X(4.4), Zf(1) - 0.02, 0.48, d.probador.prende, { 6: 'carbon', 16: 'azufre', 53: 'mojada', 82: 'hierro' }[(res[0] || {}).Z])]);
  // «El símbolo de Lewis»: el yodo grande, con un electrón de valencia por bolita.
  if (mira && q.idea === 'ubicacion-lewis' && q.paso === 4) { const at = [[-1, 0.28], [-1, -0.28], [1, 0.28], [1, -0.28], [-0.28, 1], [0.28, 1], [0, -1]]; return E(2.9, 3.4, [['el símbolo', [O.torno('bs', 0, 0.3, 0, [[1.5, 0], [1.35, 0.14]], 'tabla'), l('ly', [0, 0, 1.72], 'I', { tam: 62, peso: 700 })]], ['los electrones de valencia', at.map(([a, b], i) => M.esfera(`e${i}`, [a * 0.98, 0, 1.72 + b * 1.05], 0.16, 'f'))], ['la cuenta', [pie('lc', 0, '7 electrones de valencia', { y: -1, c: 'f', peso: 700 })]]]); }
  if (d.rotulo) partes.push(['el rótulo', [pie('ro', 0, d.rotulo, { y: -0.5, peso: 700, tam: 16, c: d.rotuloColor, dy: 20 })]]);
  return E(W, H + 0.3 + cab, partes);
});
