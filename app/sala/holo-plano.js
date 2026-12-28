/*
 * El taller de geometría (docs/holograma.md, «Taller de geometría»): pone en 3D cualquier figura plana del curso sin
 * perder nada de lo que dice. Lee los trazos que ya dibuja la pieza (geo-objeto, geo-figura…), a la misma escala, y los
 * levanta: los segmentos son varillas, los ángulos cuñas de color, los puntos bolitas y los rótulos quedan en su sitio.
 * Lo que la figura plana marca como objeto (data-objeto: una pista, una viga, una cartulina) se cambia por el objeto de verdad.
 *
 *   Holo.plano(M, q, o).escena()
 *   o.pie: true, la figura se mira de frente (un tijeral, una escalera); si no, está acostada y se mira desde arriba
 *   o.suelo: el material de lo que hay debajo · o.vuelca, o.tam (letra) · o.objetos: { nombre: (T) → cuerpos }, los de la escena
 *   o.ajusta: el piso no cuenta para el tamaño; la figura llena la escena y el piso sigue hasta el borde
 *   o.derecha: px de más a la derecha, para una cosa que va al costado de la figura (T.B[2] ya los cuenta)
 *   o.hoja: el material de la hoja cuadriculada (papel, corcho…): la cuadrícula se imprime en ella, y los ejes encima
 *   o.asa: (arrastre, punto) → [dx, dy], para sacar un asa de encima de lo que nombra: se jala igual, solo se ve corrida
 *   o.mueve: (texto, dice, trazos) → [dx, dy], para correr un rótulo que en 3D quedaría debajo de un asa o de un objeto
 *   o.acomoda: (trazos, pieza), antes de medir: para una figura muy alta, corre o cambia los trazos de sitio (y puede fijar o.marco)
 *   o.letra: (texto, dice) → lo que cambia de ese rótulo (tam; clavada: que no lo muevan a buscar otro sitio; p: su punto en el espacio)
 *   T: { L, grupo, F, U, placa, cinta, punto, … }: los trazos de ese objeto y las herramientas para reemplazarlos
 */
(function (root, fabrica) {
  const api = fabrica(root); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { plano: api });
})(typeof self !== 'undefined' ? self : globalThis, function (root) {
  'use strict';
  const PI = Math.PI, U = 1 / 33, TIN = 'currentColor';

  // ---------- leer la figura ----------
  // Un trazo SVG a listas de puntos. Los arcos se parten en tramos cortos y recuerdan su centro: de ahí sale la cuña.
  function camino(d) {
    const t = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [], out = []; let i = 0, c = '', x = 0, y = 0, s = null, ma = null; const n = () => +t[i++];
    const nuevo = () => { s = { pts: [[x, y]], arcos: [] }; out.push(s); }, va = (a, b) => { x = a; y = b; if (!s || s.cerrada) nuevo(); else s.pts.push([x, y]); };
    while (i < t.length) {
      if (/[a-zA-Z]/.test(t[i])) c = t[i++]; const re = c === c.toLowerCase(), C = c.toUpperCase(), ox = re ? x : 0, oy = re ? y : 0;
      if (C === 'Z') { if (s) s.cerrada = true; continue; }
      if (C === 'M') { x = ox + n(); y = oy + n(); nuevo(); c = re ? 'l' : 'L'; } else if (C === 'L') { const a = n(); va(ox + a, oy + n()); } else if (C === 'H') va(ox + n(), y); else if (C === 'V') va(x, oy + n());
      else if (C === 'Q' || C === 'C' || C === 'T') { const k = C === 'C' ? 3 : 2, p = [[x, y]]; if (C === 'T') p.push(ma ? [2 * x - ma[0], 2 * y - ma[1]] : [x, y]); for (let j = p.length - 1; j < k; j++) { const a = n(); p.push([ox + a, oy + n()]); } ma = p[k - 1]; const N = 10; for (let j = 1; j <= N; j++) { let w = p; const u = j / N; while (w.length > 1) w = w.slice(1).map((b, m) => [w[m][0] + (b[0] - w[m][0]) * u, w[m][1] + (b[1] - w[m][1]) * u]); va(...w[0]); } }
      else if (C === 'A') {
        const rx = n(), ry = n(); n(); const gr = n(), se = n(), a = n(), fx = ox + a, fy = oy + n(), r = Math.max((rx + ry) / 2, Math.hypot(fx - x, fy - y) / 2), mx = (x + fx) / 2, my = (y + fy) / 2, L = Math.hypot(fx - x, fy - y) || 1e-6, h = Math.sqrt(Math.max(0, r * r - L * L / 4)), g = gr === se ? 1 : -1, cx = mx + g * h * (fy - y) / L, cy = my - g * h * (fx - x) / L;
        let a0 = Math.atan2(y - cy, x - cx), a1 = Math.atan2(fy - cy, fx - cx); if (se && a1 < a0) a1 += 2 * PI; if (!se && a1 > a0) a1 -= 2 * PI; const N = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 0.16)); s.arcos.push({ c: [cx, cy], r, a0, a1 });
        for (let j = 1; j <= N; j++) { const w = a0 + (a1 - a0) * j / N; va(cx + r * Math.cos(w), cy + r * Math.sin(w)); } x = fx; y = fy;
      } else i++;
    }
    return out;
  }
  const circulo = (cx, cy, rx, ry, N = 40) => Array.from({ length: N }, (_, i) => [cx + rx * Math.cos(2 * PI * i / N), cy + (ry || rx) * Math.sin(2 * PI * i / N)]);
  const limpio = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&');
  const tinte = c => { const m = /--c-([a-z])/.exec(c || ''); return m ? m[1] : c === TIN || !c ? 't' : /card/.test(c) ? 'papel' : 't'; };
  // translate y rotate de los <g>: el de más adentro va primero.
  const gira = (l, p) => l.slice().reverse().reduce((q, t) => [...t.matchAll(/(translate|rotate)\(([^)]*)\)/g)].reverse().reduce(([x, y], [, f, n]) => { const [a, b = 0, c = 0] = n.split(/[ ,]+/).map(Number); if (f === 'translate') return [x + a, y + b]; const w = a * PI / 180, k = Math.cos(w), s = Math.sin(w); return [b + (x - b) * k - (y - c) * s, c + (x - b) * s + (y - c) * k]; }, q), p);
  // [{ t: 'trazo' | 'circulo' | 'texto', obj: nombre del objeto o '', … }] en el orden en que se dibujan.
  function leer(svg) {
    const out = [], pila = [], re = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>([^<]*)/g; let m, tx = null; const vb = /viewBox="([-\d. ]+)"/.exec(svg), veces = {};
    while ((m = re.exec(svg))) {
      const [, fin, tag, crudo, solo, dice] = m, a = {}; for (const z of crudo.matchAll(/([a-zA-Z][a-zA-Z0-9-]*)="([^"]*)"/g)) a[z[1]] = z[2];
      if (tag === 'g') { if (fin) pila.pop(); else if (!solo) pila.push(Object.assign({}, pila[pila.length - 1], a['data-objeto'] ? { obj: a['data-objeto'] } : null, a.opacity ? { op: +a.opacity } : null, a.transform ? { gira: [...((pila[pila.length - 1] || {}).gira || []), a.transform] } : null)); continue; }
      if (tag === 'text') { if (fin) { if (tx.partes.some(p => p.t.trim())) out.push(tx); tx = null; } else { tx = { t: 'texto', obj: (pila[pila.length - 1] || {}).obj || '', x: +a.x, y: +a.y, tam: +a['font-size'] || 16, peso: +a['font-weight'] || 500, ancla: a['text-anchor'] || 'start', c: tinte(a.fill), op: a['fill-opacity'] ? +a['fill-opacity'] : a.opacity ? +a.opacity : 1, partes: [], ...((pila[pila.length - 1] || {}).gira ? { gira: pila[pila.length - 1].gira } : null) }; if (dice) tx.partes.push({ t: limpio(dice) }); } continue; }
      if (tag === 'tspan' && tx) { if (!fin) { const s = a['font-size'] && parseFloat(a['font-size']) < tx.tam * 0.9 || a['baseline-shift'] || +a.dy > 0; tx.partes.push({ t: limpio(dice), ...(s ? { sub: true } : null), ...(/italic/.test(a['font-style'] || '') ? { i: true } : null), ...(a.fill ? { c: tinte(a.fill) } : null) }); } else if (dice) tx.partes.push({ t: limpio(dice) }); continue; }
      if (fin || !['path', 'line', 'rect', 'circle', 'ellipse', 'polygon', 'polyline'].includes(tag)) continue;
      const y = pila[pila.length - 1] || {}, sin = v => !v || v === 'none' || v === 'transparent', est = { obj: y.obj || '', ...(a.class ? { clase: a.class } : null), op: y.op === undefined ? 1 : y.op, relleno: sin(a.fill) ? (tag !== 'line' && a.fill === undefined ? TIN : null) : a.fill, ro: a['fill-opacity'] === undefined ? 1 : +a['fill-opacity'], raya: sin(a.stroke) ? null : a.stroke, so: a['stroke-opacity'] === undefined ? 1 : +a['stroke-opacity'], w: +a['stroke-width'] || 1, guion: a['stroke-dasharray'] && a['stroke-dasharray'] !== 'none' ? true : undefined, ...(y.gira ? { gira: y.gira } : null) };
      if (a.opacity) est.op *= +a.opacity;
      if (tag === 'circle' || tag === 'ellipse') out.push({ t: 'circulo', x: +a.cx, y: +a.cy, r: +(a.r || a.rx), ry: +(a.r || a.ry), ...est });
      else { const d = tag === 'path' ? camino(a.d || '') : tag === 'line' ? [{ pts: [[+a.x1, +a.y1], [+a.x2, +a.y2]], arcos: [] }] : tag === 'rect' ? [{ pts: [[+a.x, +a.y], [+a.x + +a.width, +a.y], [+a.x + +a.width, +a.y + +a.height], [+a.x, +a.y + +a.height]], arcos: [], cerrada: true, rect: true }] : [{ pts: (a.points || '').trim().split(/\s+/).map(p => p.split(',').map(Number)), arcos: [], cerrada: tag === 'polygon' }]; out.push({ t: 'trazo', L: d.filter(s => s.pts.length > 1), ...est }); }
    }
    for (const p of out) if (p.gira) { if (p.t !== 'trazo') [p.x, p.y] = gira(p.gira, [p.x, p.y]); else p.L.forEach(s => { s.pts = s.pts.map(z => gira(p.gira, z)); s.arcos.forEach(z => { z.c = gira(p.gira, z.c); }); s.rect = undefined; }); }
    for (const p of out) { const f = `${p.obj}${p.t[0]}`; p.n = veces[f] = (veces[f] || 0) + 1; }
    return { L: out, vb: vb ? vb[1].trim().split(/\s+/).map(Number) : [0, 0, 320, 240] };
  }
  const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
  const caja = p => { const x = p.map(a => a[0]), y = p.map(a => a[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }, largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const seco = p => p.filter((a, i) => largo(a, p[(i + 1) % p.length]) > 0.05);

  function plano(M, q, o = {}) {
    const O = M.cosas, Kit = typeof module === 'object' && module.exports ? require('../../nucleo/kit/kit.js') : root.Kit, P = Kit && Kit.piezas && Kit.piezas[q.pieza]; if (!P) return { escena: () => null };
    const { L, vb } = leer(P.dibujar(q.datos, q.estado || {})); if (o.acomoda) o.acomoda(L, P); if (o.mueve) for (const p of L) if (p.t === 'texto') { const d = o.mueve(p, p.partes.map(z => z.t).join(''), L); if (d) { p.x += d[0]; p.y += d[1]; } }
    const pie = !!o.pie, J = q.momento === 'juega', mira = q.momento === 'mira';
    // Lo que ocupa la figura de verdad: el fondo pintado (un rectángulo casi de borde a borde) no cuenta.
    const tela = p => p.t === 'trazo' && p.L.length === 1 && p.L[0].rect && p.ro <= 0.12 && p.L[0].pts[1][0] - p.L[0].pts[0][0] > 200 && !p.raya;
    const B = [1e9, 1e9, -1e9, -1e9], suma = b => { if (b[3] - b[1] > vb[3] * 1.5) b = [b[0], Math.max(b[1], vb[1]), b[2], Math.min(b[3], vb[1] + vb[3])]; B[0] = Math.min(B[0], b[0]); B[1] = Math.min(B[1], b[1]); B[2] = Math.max(B[2], b[2]); B[3] = Math.max(B[3], b[3]); };
    for (const p of L) { if (tela(p)) { if (!o.fondoCuenta) continue; } if (o.ajusta && p.obj && p.t === 'trazo' && (p.raya && !p.relleno && p.w <= 1.6 && p.so <= 0.45 && !p.guion || p.L[0].rect && largo(p.L[0].pts[0], p.L[0].pts[1]) > 200)) continue; if (p.t === 'texto') { const w = p.partes.reduce((s, z) => s + z.t.length * p.tam * (z.sub ? 0.36 : 0.54), 0), x = p.ancla === 'middle' ? p.x - w / 2 : p.ancla === 'end' ? p.x - w : p.x; suma([x, p.y - p.tam * 0.8, x + w, p.y + p.tam * 0.2]); } else if (p.t === 'circulo') suma([p.x - p.r, p.y - (p.ry || p.r), p.x + p.r, p.y + (p.ry || p.r)]); else p.L.forEach(s => suma(caja(s.pts))); }
    if (o.marco) suma(o.marco); const mg = o.margen === undefined ? 10 : o.margen; B[0] = Math.max(vb[0] - 4, B[0] - mg); B[2] = Math.min(vb[0] + vb[2] + 4, B[2] + mg); if (o.lados) { B[0] -= o.lados; B[2] += o.lados; } B[3] += o.baja || 0; B[2] += o.derecha || 0; B[1] -= pie ? 2 : mg * 0.7; B[3] += pie ? 4 : mg * 0.7;
    const HL = o.h || 0.1, ZL = HL > 0.3 ? HL : 0.06, HC = Math.max(0.15, HL + 0.02), cx = (B[0] + B[2]) / 2, cy = (B[1] + B[3]) / 2, W = (B[2] - B[0]) / 2 * U, A = (B[3] - B[1]) * U, h0 = o.alza || 0;
    // Del papel a la mesa: h es lo que sale hacia quien mira (hacia arriba, si la figura está acostada).
    const F = pie ? (x, y, h = 0) => [(x - cx) * U, -h, (B[3] - y) * U + h0] : (x, y, h = 0) => [(x - cx) * U, (cy - y) * U, h];
    const mat = (m, a) => Object.assign({}, m ? { m } : null, a);
    const placa = (k, pts, a, b, m, x = {}) => { let p = seco(pts); if (area(p) > 0) p = p.slice().reverse(); const n = p.length, r = [...Array(n).keys()]; return M.poli(k, [...p.map(z => F(z[0], z[1], a)), ...p.map(z => F(z[0], z[1], b))], x.c, mat(m, { caras: [r.map(i => i + n), r.slice().reverse(), ...r.map(i => [i, (i + 1) % n, (i + 1) % n + n, i + n])], ...x, c: x.c })); };
    // Una cinta: un camino ancho, una pista, un tablón. Un tramo por placa.
    const cinta = (k, pts, ancho, a, b, m, x = {}) => pts.slice(1).map((z, i) => { const p = pts[i], d = largo(p, z) || 1, nx = -(z[1] - p[1]) / d * ancho / 2, ny = (z[0] - p[0]) / d * ancho / 2, e = x.punta || 0, ex = (z[0] - p[0]) / d * e, ey = (z[1] - p[1]) / d * e; return placa(`${k}${i}`, [[p[0] - ex + nx, p[1] - ey + ny], [z[0] + ex + nx, z[1] + ey + ny], [z[0] + ex - nx, z[1] + ey - ny], [p[0] - ex - nx, p[1] - ey - ny]], a, b, m, x); });
    const vara = (k, a, b, r, c, m, h = 0.1, x) => M.vara(k, F(a[0], a[1], h), F(b[0], b[1], h), r, c === 't' ? undefined : c, mat(c === 't' ? m || 'noche' : undefined, x)), hilo = (k, pts, c, x) => M.linea(k, pts.map(p => F(p[0], p[1], (x && x.h) || 0.1)), c === 't' || c === 'papel' ? undefined : c, Object.assign({ g: 2, halo: 0 }, c === 'papel' ? { m: 'tiza' } : c === 't' ? { m: 'noche' } : null, x, { h: undefined }));
    // La clave de cada trazo: al jugar, su lugar en la lista (se mueve con el control); en el cuento, su forma (lo que ya estaba no se mueve).
    const firma = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }, vistas = {}, clave = (p, pre) => { const b = J ? `${pre}${p.n}` : `${pre}${firma(JSON.stringify(p.t === 'texto' ? [p.partes, p.x, p.y] : p.t === 'circulo' ? [p.x, p.y, p.r] : p.L.map(s => s.pts)))}`; vistas[b] = (vistas[b] || 0) + 1; return vistas[b] > 1 ? `${b}_${vistas[b]}` : b; };
    const T = { L, q, P, d: q.datos, B, F, U, W, A, cx, cy, M, O, placa, cinta, vara, hilo, mat, caja, largo, circulo, pie, J, vb, clave };
    // Un objeto de verdad parado en el punto (x, y) de la figura acostada, girado para mirar según dir (en px de la figura).
    T.pon = (k, x, y, lista, dir, h = 0) => O.pon(k, F(x, y, h), lista, dir ? Math.atan2(-dir[1], dir[0]) * 180 / PI : 0);
    T.puntos = () => { try { const f = P.escena ? P.escena(q.datos).fig : q.datos, D = q.datos.figura || q.datos; const r = {}; for (const z of f.puntos || []) { const w = (P.aPantalla || Kit.piezas['geo-objeto'].aPantalla)(q.datos, z.id); r[z.id] = [w.x, w.y]; } return r; } catch { return {}; } };

    // ---------- lo que se repite en toda figura ----------
    const letra = p => { const c = p.c === 't' || p.c === 'papel' ? undefined : p.c, tam = o.tam || 15; return M.l(clave(p, 't'), F(p.x, p.y - p.tam * 0.35, ZL), p.partes.map(z => ({ t: z.t, ...(z.c && z.c !== 't' ? { c: z.c } : c ? { c } : null), ...(z.sub ? { sub: true } : null), ...(z.i ? { i: true } : null) })), { tam: p.tam < 15 ? tam * Math.max(0.86, p.tam / 16) : tam, peso: p.peso, atras: -8, op: p.op, ...(p.ancla === 'middle' ? null : { ancla: p.ancla === 'end' ? 'der' : 'izq' }), ...(o.letra && o.letra(p, p.partes.map(z => z.t).join(''))) }); };
    function trazo(p, m) {
      const k = clave(p, 'z'), out = []; if (p.t === 'circulo') return redondo(p, k, m);
      p.L.forEach((s, i) => {
        const kk = p.L.length > 1 ? `${k}-${i}` : k, c = tinte(p.raya), cr = tinte(p.relleno), recto = s.pts.length === 2 || (!s.arcos.length && s.pts.length < 5);
        if (p.relleno && s.cerrada) {
          if (cr === 'papel') out.push(placa(`${kk}f`, s.pts, 0.02, HL - 0.02, m || 'cartulina', { sinFilo: !p.raya }));
          else if (p.ro > 0.5 && !p.raya || m) out.push(placa(`${kk}f`, s.pts, 0.03, HL, cr === 't' ? m || 'noche' : undefined, { c: cr === 't' ? undefined : cr, sinFilo: true }));
          else out.push(M.lamina(`${kk}f`, s.pts.map(z => F(z[0], z[1], HL - 0.045)), cr === 't' ? undefined : cr, mat(cr === 't' ? 'piedra' : undefined, { a: Math.min(0.5, p.ro * 2.2), a0: Math.min(0.5, p.ro * 2.2), borde: 0 })));
        }
        if (!p.raya) return; const pts = s.cerrada ? [...s.pts, s.pts[0]] : s.pts, suave = p.so * p.op;
        if (p.relleno && cr === 'papel') return;
        const cu = s.arcos.length === 1 && s.arcos[0]; if (cu && !p.guion && cu.r < 60 && p.w <= 3 && Math.abs(cu.a1 - cu.a0) < 6 && o.cunas !== false && !p.L.some((z, j) => j > i && z.arcos[0] && largo(z.arcos[0].c, cu.c) < 0.5)) out.push(M.lamina(`${kk}c`, [cu.c, ...s.pts].map(z => F(z[0], z[1], HL - 0.03)), c === 't' ? undefined : c, mat(c === 't' ? 'piedra' : undefined, { a: 0.26, a0: 0.26, borde: 0 })));
        if (p.guion) out.push(hilo(kk, pts, c, { g: Math.max(1.8, p.w), guion: [6, 5], op: Math.max(0.55, suave), h: HL }));
        else if (recto && suave > 0.6 && p.w >= 1.9 && pts.length === 2 && largo(...pts) > 14) out.push(vara(kk, pts[0], pts[1], p.w >= 2.5 ? 0.055 : c === 't' ? 0.034 : 0.045, c, null, HL));
        else if (recto && suave > 0.6 && p.w >= 1.9 && s.cerrada) pts.slice(1).forEach((z, j) => out.push(vara(`${kk}l${j}`, pts[j], z, p.w >= 2.5 ? 0.055 : 0.034, c, null, HL)));
        else out.push(hilo(kk, pts, c, { g: Math.max(1.2, p.w * 1.1), op: suave < 0.3 ? 0.35 : suave, ...(s.pts.length > 5 && !s.cerrada && p.w >= 2.5 ? { h: HC + 0.02, atras: -1 } : { h: HL + 0.01 }) }));
      });
      return out;
    }
    // La cuadrícula: una hoja de verdad con sus rayitas. Si la figura trae el borde de la hoja, las rayas llegan hasta él.
    const reja = o.hoja && L.find(p => p.t === 'trazo' && !p.obj && !p.relleno && p.w <= 1 && p.L.length >= 5 && p.L.every(s => s.pts.length === 2)), bj = reja && caja(reja.L.flatMap(s => s.pts)), marco = reja && L.find(p => p.t === 'trazo' && !p.obj && p.relleno && p.ro <= 0.05 && p.L[0].cerrada && (b => (b[2] - b[0]) * (b[3] - b[1]) > 0.6 * (bj[2] - bj[0]) * (bj[3] - bj[1]))(caja(p.L[0].pts))), hoja = reja && (marco ? caja(marco.L[0].pts) : [bj[0] - 5, bj[1] - 5, bj[2] + 5, bj[3] + 5]); T.hoja = hoja;
    const cuaderno = () => [placa('hoja', [[hoja[0], hoja[1]], [hoja[2], hoja[1]], [hoja[2], hoja[3]], [hoja[0], hoja[3]]], 0, 0.045, o.hoja, { atras: 16 }), ...reja.L.map((s, i) => { const v = Math.abs(s.pts[0][0] - s.pts[1][0]) < 0.1, e = v ? 0 : 1, d = 1 - e, c = s.pts.map(z => { const w = z.slice(); w[d] = Math.max(hoja[d] + 1, Math.min(hoja[d + 2] - 1, z[d])); return w; }); return s.pts[0][e] < hoja[e] + 1 || s.pts[0][e] > hoja[e + 2] - 1 ? null : hilo(`rj${i}`, c, 't', { g: 1, op: 0.26, h: 0.05, atras: 15 }); }).filter(Boolean)];
    // Un círculo chico es un punto (una bolita); uno grande, un disco o un aro.
    function redondo(p, k, m) {
      const c = tinte(p.raya), cr = p.relleno ? tinte(p.relleno) : null, out = [];
      if (p.r <= 7) return [M.esfera(k, F(p.x, p.y, HL), Math.max(0.07, p.r * U * 0.95), cr && cr !== 't' && cr !== 'papel' ? cr : c !== 't' && p.raya ? c : undefined, mat(cr === 'papel' && c === 't' || !p.raya && cr === 'papel' ? 'hueso' : cr === 't' || !cr && c === 't' ? 'noche' : undefined))];
      const pts = circulo(p.x, p.y, p.r, p.ry); if (cr === 'papel' || m) out.push(placa(`${k}f`, pts, 0.02, 0.14, m || 'cartulina', { sinFilo: true })); else if (cr) out.push(M.lamina(`${k}f`, pts.map(z => F(z[0], z[1], HL - 0.045)), cr === 't' ? undefined : cr, mat(cr === 't' ? 'piedra' : undefined, { a: Math.min(0.5, p.ro * 2.2), a0: Math.min(0.5, p.ro * 2.2), borde: 0 })));
      if (p.raya) out.push(hilo(k, [...pts, pts[0]], c, { g: Math.max(1.4, p.w), op: Math.max(0.4, p.so * p.op), ...(p.guion ? { guion: [6, 5] } : null), h: HC })); return out;
    }
    Object.assign(T, { trazo, redondo, letra });

    // El asa: la misma manija de la figura plana, en el mismo punto. Jala en las direcciones en que sus controles la mueven.
    function asas() {
      if (!J || !q.arrastres || !q.valores) return []; const v = q.valores;
      return q.arrastres.map(a => { const p = a.donde(v), mueve = []; for (const c of q.controles || []) { if (c.opciones || !(c.max > c.min)) continue; const paso = (c.max - c.min) / 40, s = v[c.id] + paso <= c.max ? 1 : -1; let z; try { z = a.donde(Object.assign({}, v, { [c.id]: v[c.id] + s * paso })); } catch { continue; } const dx = (z.x - p.x) * s, dy = (z.y - p.y) * s, l = Math.hypot(dx, dy); if (l > 0.05) mueve.push({ control: c.id, dir: [F(p.x + dx / l * 30, p.y + dy / l * 30, 0), F(p.x, p.y, 0)].reduce((x, y) => x.map((n, i) => n - y[i])) }); }
        const e = [[1, 0], [0, 1]].map(([x, y]) => { const w = F(p.x + x * 10, p.y + y * 10, 0), z = F(p.x, p.y, 0); return w.map((n, i) => (n - z[i]) / 10); });
        const s0 = (o.asa && o.asa(a, p)) || [0, 0];
        return Object.assign(M.asa(`asa-${a.id}`, F(p.x + s0[0], p.y + s0[1], ZL > 0.3 ? HL + 0.1 : 0.25), mueve, (/c-([a-z])$/.exec(a.color || '') || [])[1]), { toma: a.id, en: [p.x, p.y], base: e }); });
    }

    function escena() {
      const grupos = new Map(), suelto = [], ab = {}; for (const p of L) { if (p.t === 'texto') continue; if (p.obj) { if (!grupos.has(p.obj)) grupos.set(p.obj, []); grupos.get(p.obj).push(p); } else suelto.push(p); }
      const actos = [], fondo = [], hechos = Object.assign({}, plano.OBJETOS, o.objetos); T.suelto = suelto; T.grupos = grupos;
      if (reja) { actos.push(['la hoja', cuaderno()]); suelto.splice(0, suelto.length, ...suelto.filter(p => p !== reja && p !== marco)); }
      if (o.antes) for (const [n, c] of o.antes(T) || []) actos.push([n, c]);
      for (const [n, g] of grupos) { const h = hechos[`${n}-${q.datos.tipo}`] || hechos[n], r = h ? h(Object.assign(ab, T, { grupo: g })) : g.flatMap(p => trazo(p)); if (r && r.length) actos.push([o.nombres && o.nombres[n] || n, r.filter(Boolean)]); }
      const quita = T.quita || ab.quita || new Set(); actos.push(['la figura', suelto.filter(p => !quita.has(p)).flatMap(p => (o.suelto && o.suelto(p, T)) || trazo(p))]); actos.push(['los nombres', L.filter(p => p.t === 'texto' && !quita.has(p)).map(letra)]);
      if (o.suelo && !pie) fondo.push(placa('suelo', [[B[0], B[1]], [B[2], B[1]], [B[2], B[3]], [B[0], B[3]]], -0.16, 0, o.suelo, { atras: 30, filo: 0.5 }));
      if (fondo.length) actos.unshift(['el suelo', fondo]); const as = asas(); if (as.length) actos.push(['el círculo', as]);
      const vu = o.vuelca === undefined ? (pie ? 0.12 : 0.98) : o.vuelca, an = Math.max(W, o.ancho || 0) + 0.05;
      return { ...M.actos(actos.filter(p => p[1].length)), giro: 0, vuelca: vu, aire: 4, dura: mira || q.real ? 1100 : 420, libre: true, caja: pie ? [an, o.fondo || 0.6, A + h0] : [an, A / 2 + 0.05, o.alto || 0.3], ancho: an, alto: pie ? A + h0 : Math.max(1, A * 0.8) };
    }
    return Object.assign(T, { escena });
  }
  plano.leer = leer; plano.OBJETOS = {};
  return plano;
});
