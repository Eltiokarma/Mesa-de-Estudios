/*
 * El taller de las ondas (docs/holograma.md, «Taller de las ondas»): arma en 3D los datos de la pieza fis-cuerda: la soga que
 * agita una alumna, atada a un poste o pasada por una polea; el resorte largo tendido en el piso; la cuerda de guitarra con su
 * vibrador, y el parlante con el alumno que mide. No calcula física: la soga pasa por los puntos de los datos, con la misma
 * escala de alturas que la figura.
 *
 *   Holo.onda(M, q).escena()   la escena, o null si la figura no es de aquí
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports, api = fabrica(() => (nodo ? require('./holo-tiro.js') : root.Holo.tiro), () => (nodo ? require('./holo-lab.js') : root.Holo.lab)); if (nodo) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { onda: api });
})(typeof self !== 'undefined' ? self : this, function (tiro, lab) {
  'use strict';
  const PI = Math.PI;
  return function (M, q) {
    const O = M.cosas, b = q.datos || {}, d = Array.isArray(b.pasos) ? b.pasos[Math.max(0, Math.min(b.pasos.length - 1, (q.estado && q.estado.paso) || 0))] : b, rico = (t, c) => tiro().rico(t, c), mat = (m, o) => Object.assign({ m }, o), col = c => (!c || c === 'tinta' ? undefined : c), num = v => String(Math.round(v * 100) / 100).replace('.', ',');
    const l = (n, p, t, o = {}) => M.l(n, p, rico(t, o.c), { tam: 15, peso: 700, ...o, c: undefined }), E = (partes, o) => ({ ...M.actos(partes.filter(p => p && p[1].length)), giro: 0, vuelca: 0.12, aire: 8, dura: q.momento === 'mira' || q.real ? 1100 : 450, libre: true, ...o });
    const L = d.largo || 4, xa = -3.3, xb = 4.05, k = (xb - xa) / L, X = x => xa + k * x, e = (d.escalaY || 7) * 0.03, z0 = d.escena === 'resorte' ? 0.75 : 1.45, Z = y => z0 + y * e, alto = 3.35;
    const ralo = p => { const n = Math.ceil(p.length / 110); return p.filter((_, i) => i % n === 0 || i === p.length - 1); }, traza = p => ralo(p.filter(v => v[0] >= -1e-9 && v[0] <= L + 1e-9)).map(([x, y]) => [X(x), 0, Z(y)]);

    // Una alumna o un alumno, de costado, con las dos manos en `mano`. H, su alto. Arrodillada si trabaja en el piso.
    const alumno = (n, [x, y, z], H, mano, o = {}) => { const s = o.mira || 1, T = (a, f, h) => [x + a * H * s, y + f * H, z + h * H], g = (m, a, c, r0, r1, t) => M.globo(`${n}.${m}`, a, c, r0 * H, r1 * H, undefined, mat(t)), v = o.rodilla ? -0.24 : 0, ropa = o.ropa || 'teja', piernas = o.rodilla ? [-0.07, 0.07].flatMap((f, i) => [g(`m${i}`, T(-0.02, f, 0.23), T(0.13, f, 0.06), 0.062, 0.05, 'noche'), g(`p${i}`, T(0.12, f, 0.045), T(-0.13, f, 0.04), 0.045, 0.034, 'noche')]) : [-0.06, 0.06].flatMap((f, i) => [g(`m${i}`, T(0, f, 0.47), T(i ? 0.05 : -0.04, f, 0.05), 0.06, 0.036, 'noche'), g(`z${i}`, T(i ? 0.04 : -0.05, f, 0.026), T(i ? 0.13 : 0.04, f, 0.024), 0.034, 0.028, 'carbon')]);
      const brazos = [-0.1, 0.1].flatMap((f, i) => { const h = T(0.03, f, 0.75 + v), m = [mano[0], mano[1] + f * 0.35 * H, mano[2]], c = [(h[0] + m[0]) / 2 - s * 0.02 * H, (h[1] + m[1]) / 2, (h[2] + m[2]) / 2 - 0.05 * H]; return [g(`b${i}`, h, c, 0.042, 0.034, ropa), g(`a${i}`, c, m, 0.03, 0.026, 'piel'), M.esfera(`${n}.d${i}`, m, 0.036 * H, undefined, mat('piel'))]; });
      return [...piernas, g('t', T(0, 0, 0.5 + v), T(0.02, 0, 0.75 + v), 0.088, 0.098, ropa), ...brazos, M.esfera(`${n}.c`, T(0.04, 0, 0.92 + v), 0.085 * H, undefined, mat('piel')), g('h', T(0, 0.01, 0.955 + v), T(0.05, 0.01, 0.975 + v), 0.08, 0.067, 'noche'), ...(o.trenza ? [g('tr', T(-0.06, 0, 0.92 + v), T(-0.1, 0, 0.72 + v), 0.04, 0.022, 'noche')] : [])]; };

    // Lo que comparten: el piso, la regla, los textos y las señales.
    const piso = (m = 'pasto') => ['el piso', [O.caja('pi', -4.75, -1.15, -0.12, 4.75, 0.95, 0, m)]];
    const regla = () => { if (!d.regla) return null; const paso = [0.1, 0.2, 0.5, 1, 2, 5, 10].find(v => L / v <= 8 + 1e-9) || 100, ms = []; for (let x = 0; x <= L + 1e-9; x += paso) ms.push(x); return ['la regla', [O.caja('ru', X(0) - 0.2, -1.05, 0, X(L) + 0.2, -0.7, 0.05, 'papel'), ...ms.flatMap((x, i) => [O.raya(`rm${i}`, [[X(x), -0.72, 0.06], [X(x), -0.95, 0.06]], 'noche', { g: 2, halo: 0 }), l(`rt${i}`, [X(x), -1.15, -0.12], num(x), { tam: 14, dy: 11 })]), l('ru x', [-4.6, -1.15, -0.12], 'x (m)', { tam: 14, dy: 11, ancla: 'izq' })]]; };
    const textos = () => ['los datos', (d.textos || []).map((t, i) => { const px = (t.x - 44) / 248 * (xb - xa) + xa, o = { c: col(t.color), tam: 16 }; if (d.alto && t.y > 40 && t.y < 100) return l(`tx${i}`, [X(d.alto.x) - 0.12, 0, Z(d.alto.y / 2)], t.t, { ...o, ancla: 'der', dx: -5, atras: -3 }); if (t.y > 110) return l(`tx${i}`, t.y > 170 ? [px, -1.15, -0.12] : [px, 0, z0 - 0.75], t.t, { ...o, dy: t.y > 170 ? 16 : 0 }); return l(`tx${i}`, [t.ancla === 'middle' ? px : t.ancla === 'end' ? 4.6 : -4.6, 0, alto], t.t, { ...o, ancla: t.ancla === 'middle' ? undefined : t.ancla === 'end' ? 'der' : 'izq' }); })];
    const senales = () => [
      ...(d.marcas || []).map((m, i) => [m.rotulo ? `la ${m.rotulo}` : `la marca ${i + 1}`, [M.punto(`ma${i}`, [X(m.x), -0.06, Z(m.y)], col(m.color) || 't', { r: 6, atras: -2 }), ...(m.rotulo ? [l(`mt${i}`, [X(m.x), -0.06, Z(m.y)], m.rotulo, { c: col(m.color), dy: m.lado === 'abajo' ? 17 : -17, atras: -4 })] : [])]]),
      ...(d.llaves || []).map((v, i) => { const z = Z(v.y) + 0.3; return [`la medida ${i + 1}`, [M.linea(`ll${i}`, [[X(v.de), 0, z - 0.18], [X(v.de), 0, z], [X(v.a), 0, z], [X(v.a), 0, z - 0.18]], col(v.color) || 't', { g: 2.8 }), ...(v.texto ? [l(`lt${i}`, [(X(v.de) + X(v.a)) / 2, 0, z], v.texto, { c: col(v.color), tam: 16, dy: -13, atras: -3 })] : [])]]; }),
      ...(d.alto ? [['la amplitud', [M.linea('al', [[X(d.alto.x) + 0.1, 0, z0], [X(d.alto.x) - 0.06, 0, z0], [X(d.alto.x) - 0.06, 0, Z(d.alto.y)], [X(d.alto.x) + 0.1, 0, Z(d.alto.y)]], col(d.alto.color) || 't', { g: 2.8 })]]] : []),
      ...(d.avance ? (() => { const x = (d.avance.texto || '').length > 14 ? -2.4 : -0.4, z = alto - 0.25; return [['hacia dónde avanza', [M.flecha('av', [x, 0, z], [x + 1.7, 0, z], col(d.avance.color) || 'o', { g: 0.1 }), ...(d.avance.texto ? [l('at', [x + 1.7, 0, z], d.avance.texto, { c: col(d.avance.color), tam: 16, ancla: 'izq', dx: 8 })] : [])]]]; })() : [])];

    // ---------- la soga ----------
    const soga = () => {
      const ps = d.perfiles || (d.perfil ? [{ puntos: d.perfil }] : []), y0 = ps.length ? ps[ps.length - 1].puntos[0][1] : 0, libre = d.fin === 'nada', polea = d.fin === 'polea', partes = [piso(libre || polea ? 'madera' : 'pasto'), regla()];
      if (!libre && d.mano !== false) partes.push(['quien agita la soga', alumno('al', [-4.05, 0.05, 0], 2.05, [xa - 0.06, 0, Z(y0)], { trenza: true })]);
      if (polea) partes.push(['la mesa', [O.caja('ms', xb - 1.35, -0.42, z0 - 0.5, xb + 0.1, 0.42, z0 - 0.38, 'tabla'), ...[[-1.2, -0.32], [-0.05, -0.32], [-1.2, 0.32], [-0.05, 0.32]].map(([a, f], i) => O.palo(`mp${i}`, [xb + a, f, 0], [xb + a, f, z0 - 0.5], 0.05, 'tabla'))]],
        ['la polea', [O.palo('ps', [xb + 0.02, 0, z0 - 0.4], [xb + 0.12, 0, z0 - 0.24], 0.05, 'hierro'), O.palo('po', [xb + 0.12, 0.08, z0 - 0.24], [xb + 0.12, -0.08, z0 - 0.24], 0.24, 'acero'), O.palo('pe', [xb + 0.12, -0.09, z0 - 0.24], [xb + 0.12, -0.12, z0 - 0.24], 0.06, 'hierro')]],
        ['la pesa', [O.raya('pc', [[xb + 0.36, 0, z0 - 0.24], [xb + 0.36, 0, 0.72]], 'yute', { g: 3.4, halo: 0 }), Object.assign({ k: 'pp', t: 'torno', p: [xb + 0.36, 0, 0.16, 0.27, 0, 0.27, 0.36, 0.1, 0.46, 0.07, 0.56] }, mat('bronce'))]]);
      else if (!libre) partes.push(['el poste', [O.palo('pt', [xb + 0.14, 0, 0], [xb + 0.14, 0, 2.55], 0.12, 'tabla'), ...[-0.05, 0.03].map((h, i) => O.raya(`pn${i}`, [[xb + 0.02, -0.08, Z(0) + h], [xb + 0.14, -0.13, Z(0) + h], [xb + 0.27, -0.08, Z(0) + h]], 'yute', { g: 3.4, halo: 0, atras: -0.4 }))]]);
      partes.push(['la soga quieta', [M.linea('sq', [[X(0), 0, z0], [X(L), 0, z0]], 't', { g: 1.3, guion: [3, 5], halo: 0, atras: 0.4 })]]);
      const vivos = ps.filter(p => !p.discontinua), punteados = ps.filter(p => p.discontinua);
      punteados.forEach((p, i) => partes.push([`la soga punteada${i ? ` ${i + 1}` : ''}`, [M.linea(`sp${i}`, traza(p.puntos), 't', { g: 2.2, guion: [7, 5], halo: 0, atras: 0.2 })]]));
      vivos.forEach((p, i) => { const j = i ? ` ${i + 1}` : '', g = (n, pts, w) => O.raya(n, traza(pts), 'yute', { g: w, halo: 0 }); if (d.union !== undefined) { const f = p.puntos.filter(v => v[0] <= d.union + 1e-9), r = p.puntos.filter(v => v[0] >= d.union - 1e-9); if (f.length > 1) partes.push([`la soga delgada${j}`, [g(`sd${i}`, f, 3.6)]]); partes.push([`la soga gruesa${j}`, [g(`sg${i}`, r, 8.5)]]); if (f.length > 1 && r.length) partes.push([`el nudo${j}`, [M.esfera(`nu${i}`, [X(d.union), 0, Z(r[0][1])], 0.12, undefined, mat('yute', { atras: -0.5 }))]]); } else partes.push([`la soga${j}`, [g(`so${i}`, p.puntos, 4.4)]]); });
      if (d.lazo) { const x = X(d.lazo.x), z = Z(d.lazo.y), c = d.lazo.color || 'i', ala = s => M.lamina(`la${s}`, [[x, -0.1, z], [x + s * 0.24, -0.12, z + 0.16], [x + s * 0.2, -0.12, z], [x + s * 0.24, -0.12, z - 0.16]], c, { a: 1, a0: 1, atras: -1 });
        partes.push(['dónde está amarrado', [M.linea('lg', [[x, -0.1, Math.min(z, z0) - 0.18], [x, -0.72, 0.06]], c, { g: 1.6, guion: [3, 4], halo: 0 })]], ['dónde estuvo el lazo', (d.fantasmasLazo || []).map((y, i) => M.linea(`lf${i}`, Array.from({ length: 13 }, (_, j) => [x + 0.15 * Math.cos(j * PI / 6), -0.1, Z(y) + 0.15 * Math.sin(j * PI / 6)]), c, { g: 1.9, guion: [3, 3], halo: 0, atras: -0.6 }))], ['el lazo', [ala(-1), ala(1), M.esfera('lc', [x, -0.12, z], 0.075, c, { atras: -1.4 })]]); }
      return E([...partes, ...senales(), textos()], { caja: [4.75, 1.1, alto + 0.25], ancho: 4.75, alto: alto + 0.2 });
    };

    // ---------- el resorte tendido en el piso: cada vuelta pasa por su espira ----------
    const resorte = () => {
      const es = d.espiras || [], r = 0.52, zc = r + 0.06, en = t => { const i = Math.max(0, Math.min(es.length - 1, Math.floor(t))), s = t - i, a = es[i], c = i + 1 < es.length ? es[i + 1] : a + (a - es[i - 1]); return X(a + (c - a) * s); }, vuelta = (a, z) => { const n = Math.max(8, Math.round((z - a) * 10)); return Array.from({ length: n + 1 }, (_, i) => { const t = a + (z - a) * i / n; return [en(t), -r * Math.cos(2 * PI * t), zc + r * Math.sin(2 * PI * t)]; }); }, m = d.marcada, c = d.color || 'i';
      return E([piso('madera'), ['quien empuja', alumno('al', [-4.2, 0, 0], 2.05, [xa - 0.28, 0, zc + 0.1], { rodilla: true, trenza: true })], ['la tabla que empuja', [O.caja('tb', xa - 0.2, -0.6, 0, xa - 0.1, 0.6, 1.2, 'tabla')]], ['el resorte', [O.raya('r0', vuelta(0, m === undefined ? es.length - 1 : m - 0.5), 'hierro', { g: 2, halo: 0 }), ...(m === undefined ? [] : [O.raya('r1', vuelta(m + 0.5, es.length - 1), 'hierro', { g: 2, halo: 0 })])]],
        ['dónde estuvo la espira', (d.fantasmas || []).map((x, i) => M.linea(`fa${i}`, Array.from({ length: 21 }, (_, j) => [X(x), -r * Math.cos(j * PI / 10), zc + r * Math.sin(j * PI / 10)]), c, { g: 2, guion: [4, 4], halo: 0 }))], ...(m === undefined ? [] : [['la espira pintada', [M.linea('rm', vuelta(m - 0.5, m + 0.5), c, { g: 4.6, atras: -1 })]]]), regla(), ...senales(), textos()], { caja: [4.75, 1.1, alto + 0.25], ancho: 4.75, alto: alto + 0.2, vuelca: 0.2 });
    };

    // ---------- la cuerda de guitarra ----------
    const guitarra = () => {
      const zt = z0 - 0.42, tr = p => p.map(([x, y]) => [X(x), 0, Z(y)]), par = [piso('madera')];
      par.push(['la guitarra', [O.caja('g0', xa - 0.35, -0.42, 0.1, X(L * 0.62), 0.42, zt, 'tabla'), ...[[X(L * 0.7), 0.78], [X(L * 0.915), 0.98]].map(([x, r], i) => O.torno(`g1${i}`, x, 0, 0.06, [[r, 0], [r, zt - 0.06]], 'madera')), O.caja('g1', X(L * 0.68), -0.72, 0.06, X(L * 0.86), 0.72, zt, 'madera'), ...[0.1, 0.2, 0.3, 0.39, 0.47, 0.54].map((t, i) => O.raya(`gt${i}`, [[X(L * t), -0.42, zt + 0.01], [X(L * t), 0.42, zt + 0.01]], 'acero', { g: 2, halo: 0 })), M.lamina('gb', Array.from({ length: 24 }, (_, i) => [X(L * 0.77) + 0.42 * Math.cos(i * PI / 12), 0.42 * Math.sin(i * PI / 12), zt + 0.01]), undefined, mat('noche', { a: 1, a0: 1 }))]]);
      par.push(['la cejuela y el puente', [O.caja('c0', xa - 0.07, -0.4, zt, xa + 0.07, 0.4, z0 - 0.02, 'papel'), O.caja('c1', xb - 0.07, -0.5, zt, xb + 0.07, 0.5, z0 - 0.02, 'papel')]]);
      if (d.vibrador) par.push(['el vibrador', [O.caja('v0', -4.6, -0.3, z0 + 0.62, -3.75, 0.3, z0 + 1.22, 'hierro'), O.raya('v1', Array.from({ length: 25 }, (_, i) => [-4.5 + i * 0.027, -0.31, z0 + 0.92 + 0.12 * Math.sin(i * PI / 6)]), 'leche', { g: 2.2, halo: 0, atras: -0.4 }), O.palo('v2', [-3.8, 0, z0 + 0.7], [xa + 0.12, 0, z0 + 0.05], 0.045, 'acero'), O.palo('v3', [-4.5, 0.1, 0], [-4.5, 0.1, z0 + 0.62], 0.05, 'tabla')]]);
      if (d.envolvente) { const r = ralo(d.envolvente); par.push(['hasta dónde llega', [M.linea('e0', tr(r), 't', { g: 1.7, guion: [5, 5], halo: 0, atras: 0.3 }), M.linea('e1', tr(r.map(([x, y]) => [x, -y])), 't', { g: 1.7, guion: [5, 5], halo: 0, atras: 0.3 })]]); }
      if (d.perfil) par.push(['la cuerda', [O.raya('cu', traza(d.perfil), 'bronce', { g: 3.6, halo: 0 })]]);
      if ((d.nodos || []).length) par.push(['los nodos', d.nodos.flatMap((x, i) => [M.punto(`no${i}`, [X(x), -0.05, z0], 't', { r: 5.5, atras: -2 })])]);
      return E([...par, regla(), ...senales(), textos()], { caja: [4.75, 1.1, alto + 0.25], ancho: 4.75, alto: alto + 0.2, vuelca: 0.2 });
    };

    // ---------- el parlante y quien mide ----------
    const parlante = () => {
      const x0 = -3.95, R = r => x0 + 7.75 * r / (d.rmax || 10), zc = 1.55, n = d.frentes || 4, par = [piso('piedra')], cajon = (s, x, y) => [O.caja(`p${s}`, x - 0.32, y - 0.34, zc - 0.62, x + 0.22, y + 0.34, zc + 0.58, 'noche'), O.palo(`q${s}`, [x + 0.22, y, zc - 0.14], [x + 0.25, y, zc - 0.14], 0.27, 'hierro'), O.palo(`u${s}`, [x + 0.25, y, zc - 0.14], [x + 0.28, y, zc - 0.14], 0.12, 'acero'), O.palo(`w${s}`, [x + 0.22, y, zc + 0.34], [x + 0.26, y, zc + 0.34], 0.1, 'acero')];
      par.push([d.dos ? 'los dos parlantes' : 'el parlante', [...(d.dos ? [...cajon('b', x0, 0.4), ...cajon('a', x0, -0.36)] : cajon('a', x0, 0)), O.palo('tr', [x0 - 0.05, 0, 0.35], [x0 - 0.05, 0, zc - 0.62], 0.06, 'acero'), ...[0, 120, 240].map((a, i) => O.palo(`t${i}`, [x0 - 0.05, 0, 0.45], [x0 - 0.05 + 0.42 * Math.cos(a * PI / 180), 0.42 * Math.sin(a * PI / 180), 0.02], 0.035, 'acero'))]]);
      par.push(['el sonido que se abre', Array.from({ length: n }, (_, i) => { const r = 7.75 * (i + 1) / (n + 0.5), a = Math.min(0.75, Math.asin(Math.min(1, 1.35 / r))); return [M.linea(`s${i}`, Array.from({ length: 19 }, (_, j) => { const w = -a + 2 * a * j / 18; return [x0 + 0.2 + r * Math.cos(w), 0, zc + r * Math.sin(w)]; }), 't', { g: 1.8, halo: 0, op: 0.55, atras: 0.6 })]; }).flat()]);
      if (d.r !== undefined) { const x = R(d.r), zm = 1.28; par.push(['quien mide', alumno('al', [x + 0.52, 0.05, 0], 2, [x + 0.06, -0.05, zm - 0.1], { mira: -1, ropa: 'hoja' })], ['el sonómetro', [O.caja('so', x - 0.1, -0.16, zm - 0.12, x + 0.1, -0.02, zm + 0.3, 'carbon'), O.caja('sp', x - 0.07, -0.175, zm + 0.1, x + 0.07, -0.165, zm + 0.24, 'leche'), O.palo('sm', [x, -0.09, zm + 0.3], [x, -0.09, zm + 0.42], 0.03, 'acero'), M.esfera('sc', [x, -0.09, zm + 0.48], 0.085, undefined, mat('noche'))]]);
        if (d.sonometro) par.push(['lo que marca', [l('st', [x + 0.4, -0.1, 2.4], d.sonometro, { c: col(d.colorS), tam: 18, dy: -4, atras: -4 })]]);
        if (d.cota !== false) par.push(['la distancia', [M.linea('co', [[x0, -1, 0.03], [x, -1, 0.03]], col(d.colorR) || 't', { g: 3 }), ...[x0, x].map((v, i) => M.linea(`c${i}`, [[v, -1.12, 0.03], [v, -0.88, 0.03]], col(d.colorR) || 't', { g: 3 })), ...(d.textoR ? [l('ct', [Math.max((x0 + x) / 2, -3.6), -1.15, -0.12], d.textoR, { c: col(d.colorR), tam: 16, dy: 12 })] : [])]]); }
      return E([...par, textos()], { caja: [4.75, 1.1, alto + 0.05], ancho: 4.75, alto });
    };

    // ---------- la película de un punto: el lazo sube y baja en su alambre, a la altura que marca la gráfica ----------
    const grafica = ej => {
      const s = { x0: -2, x1: 4.45, z0: 0.95, z1: 4.6, y: 0 }, G = lab()(M, ej, 4.9, 0).grafica(ej, s), z = G.Z(((ej.curvas || [])[0] || { puntos: [[0, 0]] }).puntos[0][1]), x = -3.75;
      return E([['el punto de la soga', [O.caja('ba', x - 0.6, -0.5, -0.1, x + 0.6, 0.5, 0, 'madera'), O.palo('va', [x, 0, 0], [x, 0, 4.9], 0.04, 'acero'), O.raya('so', Array.from({ length: 15 }, (_, i) => [x - 0.7 + i * 0.1, 0, z + 0.32 * (Math.cos((i - 7) * 0.33) - 1)]), 'yute', { g: 4.4, halo: 0 }), M.esfera('pu', [x, -0.05, z], 0.14, 'i', { atras: -1 })]], ['la gráfica', G.cuerpos]], { caja: [4.9, 1, 5.05], ancho: 4.9, alto: 5, vuelca: 0.1 });
    };
    const de = { soga, resorte, fija: guitarra, parlante, grafica: () => grafica(d.ejes) }[d.escena] || (d.curvas ? () => grafica(d) : null);
    return { escena: () => (de ? de() : null) };
  };
});
