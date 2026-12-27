/*
 * El taller del vaivén (docs/holograma.md, «Taller del vaivén»): arma en 3D los datos de la pieza fis-mas: el carrito con su
 * resorte sobre la repisa, la pesa colgada del marco, los péndulos y la rueda con su clavija, su linterna y su sombra.
 * No calcula física: pone cada cosa donde dicen los datos, y las flechas de una misma magnitud comparten escala.
 *
 *   Holo.vaiven(M, q).escena()   la escena, o null si la figura no es de aquí
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports, api = fabrica(() => (nodo ? require('./holo-tiro.js') : root.Holo.tiro), () => (nodo ? require('./holo-lab.js') : root.Holo.lab)); if (nodo) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { vaiven: api });
})(typeof self !== 'undefined' ? self : this, function (tiro, lab) {
  'use strict';
  const PI = Math.PI;
  return function (M, q) {
    const O = M.cosas, b = q.datos || {}, d = Array.isArray(b.pasos) ? b.pasos[Math.max(0, Math.min(b.pasos.length - 1, (q.estado && q.estado.paso) || 0))] : b, rico = (t, c) => tiro().rico(String(t).replace(/_\{([^}]*)\}/g, '_$1'), c), mat = (m, o) => Object.assign({ m }, o), col = c => (!c || c === 'tinta' ? undefined : c);
    const l = (n, p, t, o = {}) => M.l(n, p, rico(t, o.c), { tam: 15, peso: 700, ...o, c: undefined }), E = (partes, o) => ({ ...M.actos(partes.filter(p => p && p[1].length)), giro: 0, vuelca: 0.12, aire: 8, dura: q.momento === 'mira' || q.real ? 1100 : 450, libre: true, ...o });
    // Un resorte de verdad: una hélice de alambre entre dos puntos, acostada o colgada.
    const resorte = (n, a, z, r, vueltas, o) => { const N = vueltas * 9, eje = M.res(z, a), L = M.largo(eje) || 1, u = eje.map(v => v / L), e1 = Math.abs(u[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], e2 = [0, 1, 0], p0 = Math.min(0.14, L * 0.12); return O.raya(n, [a, ...Array.from({ length: N + 1 }, (_, i) => { const s = p0 + (L - 2 * p0) * i / N, w = i * 2 * PI / 9; return a.map((v, j) => v + u[j] * s + r * (e1[j] * Math.sin(w) + e2[j] * Math.cos(w))); }), z], 'hierro', { g: 2.4, halo: 0, ...o }); };
    const flecha = (n, a, z, c, t, o = {}) => [M.flecha(n, a, z, c, { g: 0.09, atras: -2 }), ...(t ? [l(`${n}t`, z, t, { c, tam: 16, atras: -4, ...o })] : [])];
    const textos = (H, abajo) => (d.textos || []).map((t, i) => (t.y > 110 ? l(`tx${i}`, [t.ancla === 'middle' ? abajo[0] : -4.5, abajo[1], abajo[2]], t.t, { c: col(t.color), tam: 16, dy: abajo[3] || 14, ancla: t.ancla === 'middle' ? undefined : 'izq' }) : l(`tx${i}`, [-4.6, 0, H], t.t, { c: col(t.color), ancla: 'izq' })));
    const crono = (p, t, r = 0.4) => { const s = /([\d,]+)\s*s/.exec(t); return ['el cronómetro', [...O.cronometro('cr', p, r, s ? (+s[1].replace(',', '.') / 60) % 1 : 0), l('crt', p, t, { c: 'f', tam: 16, dy: 15, ancla: p[0] > 3 ? undefined : undefined })]]; };

    // ---------- el carrito con su resorte ----------
    const carrito = (n, x, z, o) => { const w = 0.55, h = 0.42, r = 0.15; return O.pon(n, [x, 0, z], [...[-0.33, 0.33].flatMap((a, i) => [-1, 1].map(s => O.palo(`r${i}${s}`, [a, s * 0.4, r], [a, s * 0.47, r], r, 'carbon'))), O.caja('c', -w, -0.4, r * 1.1, w, 0.4, r + h, 'teja'), O.caja('b', -w * 0.8, -0.28, r + h, w * 0.8, 0.28, r + h + 0.04, 'tabla'), O.palo('p', [0, -0.42, r + 0.02], [0, -0.42, r + h], 0.025, 'papel')]).map(c => (o ? { ...c, ...o } : c)); };
    const conResorte = () => {
      const cs = d.carros && d.carros.length ? d.carros : [{ x: 0 }], dos = cs.length > 1, k = 2.4 / (d.A || 1), X = x => 0.95 + k * (x || 0), px = 0.034, sube = dos ? 2.35 : 0, H = d.barras ? 3.9 : dos ? 5.3 : 3.5, partes = [], ap = [];
      const niveles = cs.map((_, i) => (dos ? (i ? 0 : sube) : 0)); niveles.forEach((z, i) => ap.push(O.caja(`re${i}`, -4.5, -0.75, z - 0.14, 4.6, 0.75, z, 'madera'), M.linea(`ce${i}`, [[X(0), -0.76, z - 0.13], [X(0), -0.76, z + 0.02], [X(0), 0.7, z + 0.02]], 't', { g: 1.4, guion: [4, 4], halo: 0 }))); ap.push(O.caja('pa', -4.75, -0.75, -0.14, -4.5, 0.75, (dos ? sube : 0) + 1.25, 'ladrillo')); if (dos) ap.push(O.caja('pb', 4.6, -0.75, -0.14, 4.75, 0.75, sube, 'madera'));
      partes.push(['la repisa y la pared', ap]);
      const rg = d.regla || [{ x: -d.A, t: '−A' }, { x: 0, t: '0' }, { x: d.A, t: '+A' }], u = cs[cs.length - 1];
      partes.push(['la regla', [O.caja('ru', X(-d.A) - 0.4, -1.12, -0.14, X(d.A) + 0.4, -0.76, -0.04, 'papel'), ...rg.flatMap((m, i) => [O.raya(`rm${i}`, [[X(m.x), -0.78, -0.03], [X(m.x), -1.08, -0.03]], 'noche', { g: 2, halo: 0 }), ...(m.t ? [l(`rt${i}`, [X(m.x), -1.12, -0.14], m.t, { tam: 14, dy: 10 })] : [])]), ...(!dos && Number.isFinite(u.x) ? [M.punto('rx', [X(u.x), -0.94, -0.02], 'i', { r: 5, atras: -1 })] : [])]]);
      cs.forEach((c, i) => { const z = niveles[i], x = X(c.x), top = z + 0.62, nom = dos ? (i ? 'el segundo carrito' : 'el primer carrito') : 'el carrito';
        (c.fantasmas || []).forEach((f, j) => { const fx = typeof f === 'object' && f ? f.x : f; partes.push([`dónde estuvo ${i + 1}.${j + 1}`, [...carrito(`fa${i}${j}`, X(fx), z, { op: 0.3, sinSombra: true, atras: 0.5 }), ...(f && f.t ? [l(`ft${i}${j}`, [X(fx), 0, top], f.t, { tam: 14, dy: -10, atras: -3 })] : [])]]); });
        partes.push([dos ? `el resorte ${i + 1}` : 'el resorte', [resorte(`es${i}`, [-4.5, 0, z + 0.36], [x - 0.55, 0, z + 0.36], 0.19, 11)]], [nom, carrito(`ca${i}`, x, z)]);
        if (c.etiqueta) partes.push([`su nombre ${i + 1}`, [l(`et${i}`, [-4.4, -0.3, z + 0.85], c.etiqueta, { ancla: 'izq', dy: -8 })]]);
        let y = top + 0.62; const una = (n, v, e, t, cl, nom2) => { if (!Number.isFinite(v)) return; const sg = Math.sign(v), L = Math.max(0.45, Math.abs(v) * e * px); partes.push([`${nom2}${dos ? ` ${i + 1}` : ''}`, Math.abs(v) < 1e-9 ? [l(`${n}${i}`, [x, -0.3, y], t, { c: cl, tam: 16, dy: -4, atras: -4 })] : flecha(`${n}${i}`, [x, -0.45, y], [x + sg * L, -0.45, y], cl, t, { ancla: sg > 0 ? 'izq' : 'der', dx: sg * 7 })]); y += 0.62; };
        una('F', c.F, d.escalaF || 10, c.textoF || 'F', 'o', 'la fuerza'); una('a', c.a, d.escalaA || 4, c.textoA || 'a', 'h', 'la aceleración'); una('v', c.v, d.escalaV || 40, c.textoV || 'v', 'o', 'la velocidad'); });
      if (d.barras) { const B = d.barras, x0 = -4, w = 8, z = 3.05, e = w / (B.EM || 1), a = x0 + (B.EPE || 0) * e, c = a + (B.EC || 0) * e, h = 0.42, ps = [O.caja('bm', x0 - 0.06, -0.3, z - 0.06, x0 + w + 0.06, 0.3, z, 'madera')]; if (B.EPE > 0) { ps.push(O.caja('be', x0, -0.25, z, a, 0.25, z + h, 'acero')); for (let i = 0, s = 0.24; x0 + i * s + 0.16 < a; i++) ps.push(O.raya(`br${i}`, [[x0 + i * s + 0.03, -0.26, z + 0.02], [Math.min(a, x0 + i * s + 0.24), -0.26, z + h - 0.02]], 'noche', { g: 1.7, halo: 0, atras: -0.5 })); } if (B.EC > 0) ps.push(O.caja('bc', a, -0.25, z, c, 0.25, z + h, 'bronce')); ps.push(M.linea('bk', [[x0, -0.27, z], [x0 + w, -0.27, z], [x0 + w, -0.27, z + h], [x0, -0.27, z + h], [x0, -0.27, z]], 't', { g: 1.8, halo: 0, atras: -0.6 }));
        partes.push(['la energía', [...ps, ...(B.textoPE ? [l('bt', [x0, -0.3, z], B.textoPE, { ancla: 'izq', tam: 16, dy: 14, atras: -3 })] : []), ...(String(B.textoC || '').trim() ? [l('bu', [x0 + w, -0.3, z], B.textoC, { ancla: 'der', tam: 16, dy: 14, atras: -3 })] : [])]]); }
      if (d.crono) partes.push(crono([dos ? 3.7 : 3.9, 0.2, dos ? sube + 2 : 2.4], d.crono));
      partes.push(['los datos', textos(dos ? sube + 2.5 : 3, [X(0), -1.12, -0.14, 31])]);
      return E(partes, { caja: [4.85, 1.1, H], ancho: 4.85, alto: H, vuelca: dos ? 0.1 : 0.17 });
    };

    // ---------- la pesa colgada ----------
    const colgada = () => {
      const u = 0.0245, xc = -0.5, techo = 5.05, e = d.escala || 400, zN = techo - 58 * u, zE = zN - (d.delta || 0) * e * u, zP = zE - (d.x || 0) * e * u, r = 0.5, h = 0.72, partes = [];
      partes.push(['el marco', [O.caja('ba', -2.9, -0.85, -0.14, 2.9, 0.85, 0, 'madera'), ...[-2.7, 2.7].map((x, i) => O.palo(`po${i}`, [x, 0.25, 0], [x, 0.25, techo + 0.06], 0.09, 'tabla', { atras: 1 })), O.caja('vi', -2.85, 0.05, techo, 2.85, 0.45, techo + 0.2, 'madera')]]);
      partes.push(['el resorte', [resorte('es', [xc, 0.1, techo], [xc, 0.1, d.sinPesa ? zN : zP], 0.24, 12)]]);
      if (!d.sinPesa) partes.push(['la pesa', [Object.assign({ k: 'pe', t: 'torno', p: [xc, 0.1, zP - h, r * 0.92, 0, r, h * 0.08, r, h * 0.66, r * 0.8, h * 0.8, r * 0.2, h * 0.86, r * 0.14, h] }, mat('bronce')), ...(d.pesa ? [l('pt', [xc, -r, zP - h], d.pesa, { tam: 15, dy: 12, atras: -4 })] : [])]]);
      const raya = (n, z, a, c, o) => M.linea(n, [[xc + a, -0.3, z], [xc + c, -0.3, z]], 't', { g: 1.6, guion: [5, 4], halo: 0, atras: 0.5, ...o });
      if (d.delta > 0) partes.push(['dónde acababa sin pesa', [raya('ns', zN, -1.35, 0.95), ...(d.textoNat ? [d.fuerzas ? l('nt', [xc - 0.5, -0.3, zN], d.textoNat, { tam: 14, ancla: 'der', dx: -3, dy: -10 }) : l('nt', [xc + (d.regla ? -1.4 : 1), -0.3, zN], d.textoNat, { tam: 14, ancla: d.regla ? 'der' : 'izq', dx: d.regla ? -3 : 3 })] : [])]]);
      partes.push(['el equilibrio', [raya('eq', zE, -1.35, 1.35), ...(!d.fuerzas && !d.sinPesa ? [l('et', [xc + (d.regla ? -1.4 : 1.4), -0.3, zE], d.textoEq || 'equilibrio', { tam: 14, ancla: d.regla ? 'der' : 'izq', dx: d.regla ? -3 : 3 })] : [])]]);
      if (d.delta > 0 && d.textoDelta) partes.push(['el estiramiento', [M.linea('d0', [[xc - 1.2, -0.35, zN], [xc - 1.2, -0.35, zE]], 'd', { g: 3 }), ...[zN, zE].map((z, i) => M.linea(`d${i + 1}`, [[xc - 1.33, -0.35, z], [xc - 1.07, -0.35, z]], 'd', { g: 3 })), l('dt', [xc - 1.3, -0.35, (zN + zE) / 2], d.textoDelta, { c: 'd', tam: 16.5, ancla: 'der', dx: -6 })]]);
      if (d.fuerzas) { const x = xc + 1.05, z = zP - h / 2, F = d.fuerzas; if (F.arriba) partes.push(['la fuerza del resorte', flecha('fa', [x, -0.4, z + 0.04], [x, -0.4, z + 1.05], 'o', F.arriba, { ancla: 'izq', dx: 9, dy: 6 })]); if (F.abajo) partes.push(['el peso', flecha('fb', [x, -0.4, z - 0.04], [x, -0.4, z - 1.05], 'h', F.abajo, { ancla: 'izq', dx: 9, dy: -6 })]); }
      if (d.regla && d.A > 0) { const x = 2.05, A = d.A * e * u; partes.push(['la regla', [O.caja('ru', x - 0.14, -0.4, zE - A - 0.3, x + 0.14, -0.3, zE + A + 0.3, 'papel'), ...[[-1, '−A'], [0, '0'], [1, '+A']].flatMap(([v, t], i) => [O.raya(`rm${i}`, [[x - 0.13, -0.42, zE - v * A], [x + 0.08, -0.42, zE - v * A]], 'noche', { g: 2, halo: 0, atras: -0.4 }), ...(v === 0 && A < 0.4 && q.momento === 'predice' ? [] : [l(`rt${i}`, [x + 0.14, -0.4, zE - v * A], t, { tam: 14, ancla: 'izq', dx: 5 })])]), M.punto('rx', [x - 0.05, -0.45, zP], 'i', { r: 5, atras: -1 }), l('ry', [x, -0.4, zE + A + 0.3], 'x, + abajo', { c: 'i', tam: 14.5, dy: -13 })]]); }
      partes.push(['los datos', textos(techo, [0, -0.85, -0.14])]);
      return E(partes, { caja: [3.3, 0.9, 5.3], ancho: 3, alto: 5.3 });
    };

    // ---------- los péndulos ----------
    const pendulos = () => {
      const ps = d.pendulos || [], u = 0.0255, techo = 5, e = (d.escala || 150 / Math.max(...ps.map(p => p.L))) * u, dos = ps.length > 1, partes = [], w = dos ? 4.3 : 2.6;
      partes.push(['el marco', [O.caja('ba', -w, -0.95, -0.14, dos ? 0 - 0.05 : w, 0.95, 0, /Tierra/.test(ps[0].texto || '') ? 'pasto' : 'madera'), ...(dos ? [O.caja('bb', 0.05, -0.95, -0.14, w, 0.95, 0, /Luna/.test(ps[1].texto || '') ? 'piedra' : 'madera')] : []), ...(/Luna/.test((ps[1] || {}).texto || '') ? [[1.2, 0.3, 0.34], [3.3, -0.35, 0.42], [3.4, 0.55, 0.2]].map(([x, y, r], i) => O.raya(`cr${i}`, Array.from({ length: 17 }, (_, j) => [x + r * Math.cos(j * PI / 8), y + r * 0.8 * Math.sin(j * PI / 8), 0.01]), 'carbon', { g: 1.6, halo: 0 })) : []), ...[-w + 0.15, w - 0.15].map((x, i) => O.palo(`po${i}`, [x, 0.35, 0], [x, 0.35, techo + 0.1], 0.09, 'tabla', { atras: 1 })), O.caja('vi', -w, 0, techo, w, 0.4, techo + 0.2, 'madera')]]);
      ps.forEach((p, i) => { const cx = dos ? (i ? 2.15 : -2.15) : 0, L = p.L * e, a = (p.ang || 0) * PI / 180, B = [cx + L * Math.sin(a), 0, techo - L * Math.cos(a)], r = (p.tam || 10) * 0.031, en = (g, R) => [cx + R * Math.sin(g), 0, techo - R * Math.cos(g)], c = p.textoL ? 'd' : 't', leve = Number.isFinite(p.relleno) && p.relleno < 0.5, nom = dos ? ` ${i + 1}` : '';
        partes.push([`el péndulo${nom}`, [M.linea(`ve${i}`, [[cx, 0, techo], [cx, 0, Math.max(0.05, techo - L - r - 0.15)]], 't', { g: 1.3, guion: [5, 5], halo: 0, atras: 0.6 }), ...(p.arco ? [M.linea(`ar${i}`, Array.from({ length: 13 }, (_, j) => en((-1 + j / 6) * p.arco * PI / 180, L)), 't', { g: 1.5, guion: [4, 4], halo: 0, atras: 0.5 })] : []), O.palo(`ga${i}`, [cx, -0.05, techo - 0.02], [cx, 0.05, techo - 0.02], 0.07, 'hierro'), c === 'd' ? M.linea(`hi${i}`, [[cx, 0, techo], B], 'd', { g: 3 }) : O.raya(`hi${i}`, [[cx, 0, techo], B], 'noche', { g: 1.9, halo: 0 }), M.esfera(`bo${i}`, B, r, undefined, mat(leve ? 'madera' : 'hierro', { atras: -0.5 }))]]);
        if (p.textoL) partes.push([`su largo${nom}`, [l(`lt${i}`, en(a / 2, L * 0.5), p.textoL, { c: 'd', tam: 16.5, ancla: a >= 0 ? 'der' : 'izq', dx: a >= 0 ? -11 : 11, atras: -3 })]]);
        if (p.textoAng && Math.abs(a) > 0) { const R = Math.min(1.25, L * 0.4); partes.push([`el ángulo${nom}`, [M.linea(`an${i}`, Array.from({ length: 7 }, (_, j) => en(a * j / 6, R)), 't', { g: 2.4 }), l(`at${i}`, en(a, R), p.textoAng, { tam: 17, ancla: 'izq', dx: 8 })]]); }
        if (p.texto) partes.push([`su dato${nom}`, [l(`tt${i}`, [cx, -0.95, -0.1], p.texto, { tam: 16, dy: 14 })]]); });
      if (d.crono) partes.push(crono([w - 0.2, -0.3, 3.4], d.crono));
      partes.push(['los datos', textos(techo, [0, -0.95, -0.14, 34])]);
      return E(partes, { caja: [w + 0.2, 1, 5.3], ancho: w, alto: 5.3 });
    };

    // ---------- la rueda, la linterna y la sombra ----------
    const sombra = () => {
      const u = 0.0285, X = x => (x - 160) * u, Z = y => 0.12 + (206 - y) * u, cx = X(118), cz = Z(112), R = 64 * u, f = d.fase || 0, en = (a, r, y = 0) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)], P = en(f, R, -0.28), par = X(244), partes = [];
      partes.push(['la mesa', [O.caja('ba', -4.55, -0.95, -0.02, 4.6, 0.95, 0.1, 'madera'), O.palo('pi', [cx, 0.3, 0.1], [cx, 0.3, cz], 0.09, 'tabla', { atras: 1 })]]);
      partes.push(['la linterna', [O.palo('l0', [X(16), 0, 0.1], [X(16), 0, cz - 0.1], 0.06, 'tabla'), M.globo('l1', [X(6), 0, cz], [X(22), 0, cz], 0.16, 0.16, undefined, mat('carbon')), M.poli('l2', [-1, 1].flatMap(s => [-1, 1].flatMap(t => [[X(21), s * 0.16, cz + t * 0.16], [X(31), s * 0.3, cz + t * 0.3]])), undefined, mat('hierro')), ...[-0.24, 0, 0.24].map((z, i) => O.raya(`l3${i}`, [[X(34), 0, cz + z], [X(46), 0, cz + z * 1.5]], 'llama', { g: 3.4, halo: 0 }))]]);
      partes.push(['la rueda', [...[0.1].map((y, i) => O.raya(`r0${i}`, Array.from({ length: 49 }, (_, j) => en(j * PI / 24, R, y)), 'tabla', { g: 8, halo: 0 })), ...[0, 1, 2, 3, 4, 5].map(i => O.raya(`r1${i}`, [en(f + i * PI / 3, 0.1, 0.1), en(f + i * PI / 3, R - 0.05, 0.1)], 'tabla', { g: 3, halo: 0 })), O.palo('r2', [cx, -0.12, cz], [cx, 0.3, cz], 0.14, 'hierro')]]);
      if (d.textoFase) { const g = ((f % (2 * PI)) + 2 * PI) % (2 * PI), r = 0.72, am = g / 2 || 0.4; partes.push(['el ángulo', [M.linea('a0', [[cx, -0.2, cz], [cx + 0.95, -0.2, cz]], 't', { g: 1.5, guion: [4, 4], halo: 0, atras: -0.4 }), ...(g > 0.05 ? [M.linea('a1', Array.from({ length: 19 }, (_, i) => en(g * i / 18, r, -0.2)), 't', { g: 2.4, atras: -0.4 })] : []), l('a2', en(am, r + 0.22, -0.2), d.textoFase, { tam: 15.5, ancla: Math.cos(am) >= 0 ? 'izq' : 'der', dx: Math.cos(am) >= 0 ? 3 : -3, dy: g ? 0 : -8, atras: -4 })]]); }
      partes.push(['la clavija', [M.linea('ra', [[cx, -0.16, cz], en(f, R, -0.16)], 't', { g: 2.8, halo: 0, atras: -0.3 }), O.palo('cl', en(f, R, 0.12), P, 0.12, 'bronce', { atras: -0.5 })]]);
      partes.push(['la pared', [O.caja('pa', par, -0.95, 0.1, par + 0.24, 0.95, Z(22), 'pared'), ...(d.marcas === false ? [] : [[1, '+A'], [0, '0'], [-1, '−A']].flatMap(([v, t], i) => [O.raya(`m${i}`, [[par - 0.2, -0.3, cz + v * R], [par - 0.01, -0.3, cz + v * R]], 'noche', { g: 2, halo: 0, atras: -0.3 }), l(`mt${i}`, [par - 0.24, -0.3, cz + v * R], t, { tam: 14, ancla: 'der', dx: -3, atras: -3 })]))]]);
      partes.push(['su sombra', [M.linea('lu', [P, [par, -0.28, P[2]]], 't', { g: 1.5, guion: [5, 5], halo: 0, atras: -0.3 }), M.esfera('so', [par, -0.3, P[2]], 0.17, 'i', { atras: -1 })]]);
      if (d.pesa) partes.push(['la pesa colgada', [O.palo('ps', [X(300), 0.1, Z(6)], [par + 0.2, 0.1, Z(6)], 0.06, 'tabla'), resorte('pr', [X(300), 0, Z(6)], [X(300), 0, P[2] + 0.28], 0.16, 10), Object.assign({ k: 'pp', t: 'torno', p: [X(300), 0, P[2] - 0.28, 0.27, 0, 0.27, 0.4, 0.1, 0.5, 0.08, 0.58] }, mat('bronce'))]]);
      if (d.textoA) partes.push(['la amplitud', [l('ta', [cx, -0.3, cz - R], d.textoA, { c: 'i', tam: 15.5, dy: 17, atras: -3 })]]);
      const F = d.flechas || {}; if (F.v) { const L = F.v * 0.034, z = [P[0] - Math.sin(f) * L, -0.4, P[2] + Math.cos(f) * L]; partes.push(['la velocidad de la clavija', flecha('fv', [P[0], -0.4, P[2]], z, 'o', F.textoV || 'v', { ancla: 'der', dx: -8 })]); }
      if (F.a) { const L = F.a * 0.034, z = [P[0] - Math.cos(f) * L, -0.4, P[2] - Math.sin(f) * L]; partes.push(['la aceleración de la clavija', flecha('fc', [P[0], -0.4, P[2]], z, 'h', F.textoA, { ancla: 'izq', dx: 9 })]); }
      for (const [c, k, n] of [['sombraV', 'o', 'la velocidad de la sombra'], ['sombraA', 'h', 'la aceleración de la sombra']]) if (Number.isFinite(d[c]) && Math.abs(d[c]) > 1) partes.push([n, flecha(c, [par + 0.62, -0.4, P[2]], [par + 0.62, -0.4, P[2] + d[c] * 0.034], k, d[c === 'sombraV' ? 'textoSV' : 'textoSA'], { ancla: 'izq', dx: 8 })]);
      partes.push(['los datos', textos(5, [0, -0.95, 0])]);
      return E(partes, { caja: [4.75, 1, 5.35], ancho: 4.6, alto: 5.3, vuelca: 0.13 });
    };

    // ---------- la gráfica x–t: la pesa a su izquierda, a la altura de t = 0 ----------
    const grafica = () => {
      const e = d.ejes, s = { x0: -2, x1: 4.45, z0: 0.95, z1: 4.6, y: 0 }, G = lab()(M, e, 4.9, 0).grafica({ ...e, x: { cada: 2, ...e.x }, y: { ...e.y, cada: 1 } }, s), z = G.Z(((e.curvas || [])[0] || { puntos: [[0, 0]] }).puntos[0][1]);
      return E([['la pesa', [O.caja('ba', -4.7, -0.75, -0.1, -2.85, 0.75, 0, 'madera'), O.palo('po', [-4.55, 0.2, 0], [-4.55, 0.2, 5.3], 0.08, 'tabla'), O.palo('br', [-4.55, 0.2, 5.25], [-3.6, 0, 5.25], 0.07, 'tabla'), resorte('es', [-3.6, 0, 5.2], [-3.6, 0, z + 0.32], 0.2, 8), Object.assign({ k: 'pe', t: 'torno', p: [-3.6, 0, z - 0.32, 0.34, 0, 0.34, 0.48, 0.12, 0.58, 0.09, 0.66] }, mat('bronce'))]], ['la gráfica', G.cuerpos]], { caja: [4.9, 1, 5.35], ancho: 4.9, alto: 5.3, vuelca: 0.1 });
    };
    const de = { resorte: conResorte, vertical: colgada, pendulo: pendulos, sombra, grafica }[d.escena];
    return { escena: () => (de ? de() : null), resorte };
  };
});
