/*
 * Pieza «geo-razona» (3 dic 2026, etapa 14): los objetos de «Razonamiento con figuras» (geometria.razonamiento-con-figuras),
 * dibujados por la sesión como prueba (data-prueba; Gerson decide después cuáles reemplaza). Pieza propia de la unidad:
 * no toca geo-figura ni geo-objeto.
 *
 * Afirmación de la figura: lo que dice el enunciado se ve como objeto (las baldosas sobre la mesa, la cenefa de
 * mayólicas, las tarjetas del concurso, los paraderos de la avenida, el tijeral del techo, la ventana con sus listones,
 * las cajas apiladas); lo que se pide va con «?» hasta resolver.
 *
 * Escenas:
 *   'baldosas'  baldosas cuadradas iguales (celdas [col, fila], fila 0 arriba), sobre una mesa si mesa: true. Las uniones
 *               (lados que comparten dos baldosas) en turquesa si uniones: true; el borde, en tinta gruesa (o violeta si
 *               borde: 'seguro'). lado: rótulo del lado de una baldosa (bajo la primera de abajo a la izquierda).
 *               numeros: [{ c, f, t, papel }] un texto dentro de una baldosa.
 *   'serie'     mayólicas en fila (tarjetas: [{ flecha: 0..7 (en octavos de vuelta, 0 arriba, horario), punto: 0..3
 *               (esquina: 0 arriba a la izquierda, horario), rayas: n (en papelRayas), sombra: 0..3 (cuarto sombreado, horario desde
 *               arriba a la izquierda), oculta: true ('?'), rotulo, papel }]). analogia: true las pone de dos en dos con
 *               una flecha entre cada pareja (A → B, C → ?).
 *   'tarjetas'  tarjetas de un concurso clavadas en un tablero (figs: [{ forma: 'tri' | 'cua', esquinas: [t…] (tri:
 *               izquierda, derecha, arriba; cua: arriba izquierda, arriba derecha, abajo derecha, abajo izquierda),
 *               centro: t | { t, papel }, marca: { t, papel } }]).
 *   'paraderos' una avenida con p paraderos (nombres: ['A', …]); marcar: [{ de, a, papel }] un tramo entre dos paraderos.
 *   'abanico'   r rayos desde un vértice y t transversales que los cortan a todos; objeto: 'tijeral' lo dibuja como el
 *               tijeral de madera de un techo sobre dos paredes. marcar: [{ i, j, k, papel }] el triángulo de los rayos i
 *               y j con la transversal k (0 la de abajo). numeros: true numera los rayos abajo.
 *   'ventana'   una ventana de f filas y c columnas de vidrios, con su marco y sus listones; marcar: [{ c0, c1, f0, f1,
 *               papel }] (de la columna c0 a la c1, de la fila f0 a la f1, inclusive); estrella: [c, f] una marca en un
 *               vidrio; colores: true pinta los listones horizontales en naranja y los verticales en turquesa.
 *   'trazos'    una figura de líneas rectas para contar: puntos { id: [x, y] }, lineas: [[id, id, …]] (cada una recta,
 *               por esos puntos en orden), letras: { id: { t, dir } } (dir en grados), marcar: [{ puntos: [ids], papel }],
 *               vista: { x: [a, b], y: [c, d] }, alto.
 *   'cubos'     cubitos (cubos: [[i, j, k, papel?]], k hacia arriba), en perspectiva; cajas: true los dibuja como cajas de
 *               cartón (con su cinta); capas: px separa los pisos hacia arriba para ver los de adentro.
 *   'pisos'     los pisos de un cubo de cubitos, vistos desde arriba y uno al lado del otro: pisos: [{ titulo, celdas:
 *               [[papel | null | 'vacio', …] por fila] }].
 *
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato ...... naranja (o): las baldosas, el primer rasgo de una serie (la flecha), los rayos, los listones horizontales
 *   factor .... turquesa (i): las uniones, el segundo rasgo (el punto), las transversales, los listones verticales
 *   seguro .... violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ..... gris: lo que ya no cuenta
 *   (sin papel) tinta. Sin verde ni carmín.
 *
 * datos = { escena, meta: 'texto' (línea de arriba), nota: 'texto' | [{ t, papel, desde }] (líneas de abajo), notas: n }
 * estado = { corte }: se ve lo que tiene desde ≤ corte. El alto no cambia con el estado.
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Todo texto lo trae quien llama.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const T = nodo ? require('../trazo.js') : root.Kit.trazo;
  const api = fabrica(Kit, T);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, T) {
  'use strict';
  const W = 320, M = 4, TAM = 15, NOTA = 22, TENUE = 0.45;
  const PAPELES = { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' };
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const tok = p => (PAPELES[p] && PAPELES[p] !== 'tenue' ? PAPELES[p] : undefined);
  const col = p => (tok(p) ? `var(--c-${tok(p)})` : 'currentColor');
  const norm = x => (x === null || x === undefined ? null : typeof x === 'object' ? x : { t: String(x) });
  const ve = (x, corte) => !x || (x.desde || 0) <= corte;
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota : [{ t: d.nota }]);
  const g = (p, s, extra = '') => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}${extra}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  const linea = (x1, y1, x2, y2, c, w, o = '') => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o}/>`;
  const poli = (pts, attrs) => `<path d="M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}Z" ${attrs}/>`;
  const objeto = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;

  // ======================= Baldosas =======================
  function geoBaldosas(d, y) {
    const cs = d.celdas || [], cols = Math.max(1, ...cs.map(c => c[0] + 1)), filas = Math.max(1, ...cs.map(c => c[1] + 1));
    const s = d.s || Math.min(40, (W - 2 * M - 44) / cols, 150 / filas);
    const x0 = (W - cols * s) / 2, y0 = y + 14;
    return { s, x0, y0, cols, filas, alto: filas * s + 14 + (d.lado ? 34 : 16) };
  }
  function baldosas(d, G, corte) {
    const cs = d.celdas || [], hay = new Set(cs.map(c => `${c[0]},${c[1]}`)), { s, x0, y0 } = G;
    const X = c => x0 + c * s, Y = f => y0 + f * s;
    let fondo = '', tiles = '', uniones = '', borde = '', textos = '';
    if (d.mesa) fondo += `<rect${CAJA} x="${n(x0 - 14)}" y="${n(y0 - 10)}" width="${n(G.cols * s + 28)}" height="${n(G.filas * s + 20)}" rx="8" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>`;
    for (const [c, f] of cs) {
      const x = X(c), y = Y(f), m = s / 2;
      tiles += `<rect${CAJA} x="${n(x)}" y="${n(y)}" width="${n(s)}" height="${n(s)}" fill="var(--c-o)" fill-opacity="0.2"/>`;
      // La mayólica: un rombo pintado al centro (que se lea como baldosa y no como un cuadro vacío).
      tiles += `<path${CAJA} d="M${n(x + m)} ${n(y + s * 0.22)}L${n(x + s * 0.78)} ${n(y + m)}L${n(x + m)} ${n(y + s * 0.78)}L${n(x + s * 0.22)} ${n(y + m)}Z" fill="none" stroke="var(--c-o)" stroke-opacity="0.55" stroke-width="1.2"/>`;
    }
    // Cada lado de cada baldosa: compartido (unión) o del borde.
    const lados = [];
    for (const [c, f] of cs) {
      lados.push([c, f, c + 1, f, `${c},${f - 1}`], [c, f + 1, c + 1, f + 1, `${c},${f + 1}`], [c, f, c, f + 1, `${c - 1},${f}`], [c + 1, f, c + 1, f + 1, `${c + 1},${f}`]);
    }
    const vistas = new Set();
    for (const [a, b, c2, d2, vecino] of lados) {
      const k = [a, b, c2, d2].join(',');
      const compartido = hay.has(vecino);
      if (compartido) {
        if (vistas.has(k)) continue;
        vistas.add(k);
        uniones += d.uniones ? linea(X(a), Y(b), X(c2), Y(d2), 'var(--c-i)', 3.5) : linea(X(a), Y(b), X(c2), Y(d2), 'currentColor', 1, ' stroke-opacity="0.45"');
      } else borde += linea(X(a), Y(b), X(c2), Y(d2), d.borde === 'seguro' ? 'var(--c-f)' : 'currentColor', 3);
    }
    for (const q of d.numeros || []) if (ve(q, corte)) textos += g(q.papel, txt(X(q.c) + s / 2, Y(q.f) + s / 2 + 5, q.t, { ancla: 'middle', peso: 700, color: tok(q.papel) }));
    if (d.lado) {
      const abajo = Math.max(...cs.map(c => c[1])), c0 = Math.min(...cs.filter(c => c[1] === abajo).map(c => c[0]));
      textos += txt(X(c0) + s / 2, Y(abajo + 1) + 22, d.lado, { ancla: 'middle' });
    }
    const bordeG = d.borde === 'seguro' ? g('seguro', borde) : borde;
    return objeto('baldosas', fondo + tiles + uniones + bordeG + textos);
  }

  // ======================= Serie de mayólicas =======================
  function geoSerie(d, y) {
    const k = (d.tarjetas || []).length, gap = d.analogia ? 10 : 8, extra = d.analogia ? 2 * 26 + 16 : 0;
    const L = Math.min(52, (W - 2 * M - 8 - (k - 1) * gap - extra) / Math.max(1, k));
    return { L, gap, y0: y + 8, alto: L + 8 + 30 };
  }
  // Una flecha dentro de un cuadrado de centro (cx, cy) y lado L, girada «paso» octavos de vuelta.
  function flechaEn(cx, cy, L, paso, c) {
    const a = paso * Math.PI / 4, r = L * 0.3, dx = Math.sin(a), dy = -Math.cos(a);
    const x1 = cx - dx * r, y1 = cy - dy * r, x2 = cx + dx * r, y2 = cy + dy * r, b = L * 0.13, w = L * 0.11;
    const bx = x2 - dx * b, by = y2 - dy * b;
    return linea(x1, y1, bx, by, c, 3) + poli([[x2, y2], [bx - dy * w, by + dx * w], [bx + dy * w, by - dx * w]], `fill="${c}" stroke="${c}" stroke-width="1" stroke-linejoin="round"`);
  }
  function serie(d, G, corte) {
    const ts = d.tarjetas || [], { L, gap } = G;
    const xs = [];
    let x = M + 4;
    const ancho = ts.length * L + (ts.length - 1) * gap + (d.analogia ? 2 * 26 + 16 : 0);
    x = (W - ancho) / 2;
    ts.forEach((t, i) => {
      if (d.analogia && (i === 1 || i === 3)) x += 26;
      if (d.analogia && i === 2) x += 16;
      xs.push(x); x += L + gap;
    });
    let s = '';
    ts.forEach((t, i) => {
      const x0 = xs[i], y0 = G.y0, cx = x0 + L / 2, cy = y0 + L / 2, c0 = norm(t.rotulo);
      s += `<rect${CAJA} x="${n(x0)}" y="${n(y0)}" width="${n(L)}" height="${n(L)}" rx="3" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.5"/>`;
      if (t.oculta) s += txt(cx, cy + 7, '?', { ancla: 'middle', peso: 700, tam: 20 });
      else {
        if (t.sombra !== undefined && t.sombra !== null) {
          const q = [[0, 0], [1, 0], [1, 1], [0, 1]][t.sombra % 4];
          s += `<rect${CAJA} x="${n(x0 + q[0] * L / 2 + 1.5)}" y="${n(y0 + q[1] * L / 2 + 1.5)}" width="${n(L / 2 - 3)}" height="${n(L / 2 - 3)}" fill="currentColor" fill-opacity="0.22"/>`;
        }
        if (t.flecha !== undefined && t.flecha !== null) s += flechaEn(cx, cy, L, t.flecha, col(t.papelFlecha || 'dato'));
        if (t.punto !== undefined && t.punto !== null) {
          const q = [[0.18, 0.18], [0.82, 0.18], [0.82, 0.82], [0.18, 0.82]][t.punto % 4];
          s += `<circle cx="${n(x0 + q[0] * L)}" cy="${n(y0 + q[1] * L)}" r="${n(L * 0.08)}" fill="${col(t.papelPunto || 'factor')}"/>`;
        }
        for (let k = 0; k < (t.rayas || 0); k++) s += linea(x0 + L * 0.62 + k * L * 0.11, y0 + L * 0.7, x0 + L * 0.62 + k * L * 0.11, y0 + L * 0.9, t.papelRayas ? col(t.papelRayas) : 'currentColor', 2.2);
      }
      if (c0 && ve(c0, corte)) s += g(c0.papel, txt(cx, y0 + L + 20, c0.t, { ancla: 'middle', peso: c0.papel ? 700 : 400, color: tok(c0.papel) }));
    });
    if (d.analogia) for (const i of [0, 2]) if (xs[i + 1] !== undefined) s += T.flecha(xs[i] + L + 4, G.y0 + L / 2, xs[i + 1] - 4, G.y0 + L / 2, { grosor: 2 });
    return objeto('serie', s);
  }

  // ======================= Tarjetas de distribución =======================
  function geoTarjetas(d, y) {
    const k = Math.max(1, (d.figs || []).length), w = (W - 2 * M - 8) / k, h = Math.min(118, Math.max(92, w * 0.95));
    return { w, h, y0: y + 6, alto: h + 10 + 26 };
  }
  function tarjetas(d, G, corte) {
    const fs = d.figs || [], { w, h } = G;
    let s = `<rect${CAJA} x="${n(M + 1)}" y="${n(G.y0)}" width="${n(W - 2 * M - 2)}" height="${n(h + 4)}" rx="6" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>`;
    fs.forEach((F, i) => {
      const cx = M + 4 + w * i + w / 2, top = G.y0 + 12, bot = G.y0 + h - 6, half = Math.min(w / 2 - 6, 56);
      const es = (F.esquinas || []).map(norm), cen = norm(F.centro);
      const tam = 15, num = (x, y0, c) => (c && ve(c, corte) ? g(c.papel, txt(x, y0, c.t, { ancla: 'middle', peso: 700, tam, color: tok(c.papel), min: cx - w / 2 + 2, max: cx + w / 2 - 2 })) : '');
      if (F.forma === 'cua') {
        const L = Math.min(2 * half, bot - top), x0 = cx - L / 2, y0 = top + (bot - top - L) / 2;
        s += `<rect${CAJA} x="${n(x0)}" y="${n(y0)}" width="${n(L)}" height="${n(L)}" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="2"/>`;
        const pos = [[x0 + 13, y0 + 20], [x0 + L - 13, y0 + 20], [x0 + L - 13, y0 + L - 9], [x0 + 13, y0 + L - 9]];
        es.forEach((c, k) => { s += num(pos[k][0], pos[k][1], c); });
        s += num(cx, y0 + L / 2 + 6, cen);
      } else {
        const A = [cx - half, bot], B = [cx + half, bot], C = [cx, top];
        s += poli([A, B, C], `${CAJA} fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="2" stroke-linejoin="round"`);
        const pos = [[A[0] + 17, A[1] - 7], [B[0] - 17, B[1] - 7], [C[0], C[1] + 30]];
        es.forEach((c, k) => { s += num(pos[k][0], pos[k][1], c); });
        s += num(cx, top + (bot - top) * 0.72, cen);
      }
      const m = norm(F.marca);
      if (m && ve(m, corte)) s += g(m.papel, txt(cx, G.y0 + h + 26, m.t, { ancla: 'middle', peso: 700, color: tok(m.papel), min: cx - w / 2 + 1, max: cx + w / 2 - 1 }));
    });
    return objeto('tarjetas', s);
  }

  // ======================= Paraderos de una avenida =======================
  function geoParaderos(d, y) { return { y0: y + 4, alto: 104 }; }
  function paraderos(d, G, corte) {
    const p = Math.max(2, d.p || 2), x0 = M + 22, x1 = W - M - 22, yc = G.y0 + 62;
    const X = i => x0 + (x1 - x0) * i / (p - 1);
    let s = `<rect${CAJA} x="${n(M + 2)}" y="${n(yc - 8)}" width="${n(W - 2 * M - 4)}" height="16" rx="3" fill="currentColor" fill-opacity="0.12"/>`;
    s += linea(M + 10, yc, W - M - 10, yc, 'currentColor', 1.5, ' stroke-dasharray="6 6" stroke-opacity="0.6"');
    for (const m of d.marcar || []) if (ve(m, corte)) s += g(m.papel, linea(X(m.de), G.y0 + 32, X(m.a), G.y0 + 32, col(m.papel || 'dato'), 5), '');
    for (let i = 0; i < p; i++) {
      const x = X(i);
      s += linea(x, yc - 10, x, G.y0 + 12, 'currentColor', 2);
      s += `<rect${CAJA} x="${n(x - 7)}" y="${n(G.y0 + 2)}" width="14" height="12" rx="2" fill="var(--c-o)" fill-opacity="0.35" stroke="var(--c-o)" stroke-width="1.5"/>`;
      const nom = d.nombres && d.nombres[i];
      if (nom) s += txt(x, yc + 30, nom, { ancla: 'middle', peso: 700, min: x - 16, max: x + 16 });
    }
    return objeto('paraderos', s);
  }

  // ======================= Abanico (o tijeral) =======================
  function geoAbanico(d, y) { return { y0: y + 6, alto: d.objeto === 'tijeral' ? 178 : (d.numeros ? 168 : 150) }; }
  function abanico(d, G, corte) {
    const r = Math.max(2, d.r || 2), t = Math.max(1, d.t || 1), tij = d.objeto === 'tijeral';
    const V = [W / 2, G.y0 + 8], yb = G.y0 + (tij ? 120 : 128), xa = M + 30, xb = W - M - 30;
    const base = i => [xa + (xb - xa) * i / (r - 1), yb];
    // Las transversales, de abajo hacia arriba: la k corta los rayos a la altura yk.
    const yk = k => yb - k * (yb - V[1]) * 0.28;
    const corte_ = (i, k) => { const B = base(i), u = (yk(k) - V[1]) / (yb - V[1]); return [V[0] + (B[0] - V[0]) * u, yk(k)]; };
    let s = '';
    if (tij) {
      // Las dos paredes y el piso bajo la viga; el tijeral es de madera (trazo grueso).
      s += `<rect${CAJA} x="${n(xa - 6)}" y="${n(yb + 4)}" width="14" height="44" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>`;
      s += `<rect${CAJA} x="${n(xb - 8)}" y="${n(yb + 4)}" width="14" height="44" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>`;
      s += linea(M + 6, yb + 48, W - M - 6, yb + 48, 'currentColor', 2);
    }
    for (const m of d.marcar || []) if (ve(m, corte)) {
      const P1 = corte_(m.i, m.k), P2 = corte_(m.j, m.k);
      s += g(m.papel, poli([V, P1, P2], `${CAJA} fill="${col(m.papel || 'dato')}" fill-opacity="0.3" stroke="none"`));
    }
    for (let i = 0; i < r; i++) { const B = base(i); s += linea(V[0], V[1], B[0], B[1], tij ? 'currentColor' : 'var(--c-o)', tij ? 4 : 2.5, tij ? ' stroke-opacity="0.75"' : ''); }
    for (let k = 0; k < t; k++) {
      const A = corte_(0, k), B = corte_(r - 1, k), ext = tij && k === 0 ? 10 : 0;
      s += linea(A[0] - ext, A[1], B[0] + ext, B[1], 'var(--c-i)', tij ? 5 : 2.5);
    }
    if (d.numeros) for (let i = 0; i < r; i++) { const B = base(i); s += txt(B[0], yb + 24, String(i + 1), { ancla: 'middle', min: B[0] - 14, max: B[0] + 14 }); }
    return objeto(tij ? 'tijeral' : 'abanico', s);
  }

  // ======================= Ventana con listones =======================
  function geoVentana(d, y) {
    const c = Math.max(1, d.c || 1), f = Math.max(1, d.f || 1);
    const s = Math.min(48, (W - 2 * M - 40) / c, 130 / f);
    return { s, x0: (W - c * s) / 2, y0: y + 14, alto: f * s + 28 };
  }
  function ventana(d, G, corte) {
    const c = Math.max(1, d.c || 1), f = Math.max(1, d.f || 1), { s, x0, y0 } = G, X = i => x0 + i * s, Y = j => y0 + j * s;
    let out = `<rect${CAJA} x="${n(x0 - 9)}" y="${n(y0 - 9)}" width="${n(c * s + 18)}" height="${n(f * s + 18)}" rx="2" fill="currentColor" fill-opacity="0.12"/>`;
    out += `<rect${CAJA} x="${n(x0)}" y="${n(y0)}" width="${n(c * s)}" height="${n(f * s)}" fill="var(--c-i)" fill-opacity="0.07"/>`;
    for (const m of d.marcar || []) if (ve(m, corte)) out += g(m.papel, `<rect${CAJA} x="${n(X(m.c0))}" y="${n(Y(m.f0))}" width="${n((m.c1 - m.c0 + 1) * s)}" height="${n((m.f1 - m.f0 + 1) * s)}" fill="${col(m.papel || 'dato')}" fill-opacity="0.3" stroke="${col(m.papel || 'dato')}" stroke-width="3"/>`);
    const falta = (tipo, i, j) => (d.faltan || []).some(q => q.tipo === tipo && q.i === i && j >= q.desde && j < q.hasta);
    const ch = d.colores ? 'var(--c-o)' : 'currentColor', cv = d.colores ? 'var(--c-i)' : 'currentColor';
    for (let j = 0; j <= f; j++) for (let i = 0; i < c; i++) if (!falta('h', j, i)) out += linea(X(i), Y(j), X(i + 1), Y(j), ch, j === 0 || j === f ? 4 : 3);
    for (let i = 0; i <= c; i++) for (let j = 0; j < f; j++) if (!falta('v', i, j)) out += linea(X(i), Y(j), X(i), Y(j + 1), cv, i === 0 || i === c ? 4 : 3);
    if (d.estrella) out += txt(X(d.estrella[0]) + s / 2, Y(d.estrella[1]) + s / 2 + 6, '★', { ancla: 'middle', tam: 18 });
    return objeto('ventana', out);
  }

  // ======================= Figura de trazos para contar =======================
  function geoTrazos(d, y) { return { y0: y + 4, alto: d.alto || 170 }; }
  function trazos(d, G, corte) {
    const v = d.vista || { x: [0, 10], y: [0, 10] }, P = d.puntos || {};
    const k = Math.min((W - 2 * M - 40) / (v.x[1] - v.x[0]), (G.alto - 40) / (v.y[1] - v.y[0]));
    const ox = (W - (v.x[1] - v.x[0]) * k) / 2, oy = G.y0 + 20;
    const X = p => ox + (p[0] - v.x[0]) * k, Y = p => oy + (v.y[1] - p[1]) * k;
    let s = '';
    for (const m of d.marcar || []) if (ve(m, corte)) s += g(m.papel, poli(m.puntos.map(id => [X(P[id]), Y(P[id])]), `${CAJA} fill="${col(m.papel || 'dato')}" fill-opacity="0.3" stroke="none"`));
    for (const L of d.lineas || []) for (let i = 0; i + 1 < L.length; i++) s += linea(X(P[L[i]]), Y(P[L[i]]), X(P[L[i + 1]]), Y(P[L[i + 1]]), 'currentColor', 2);
    for (const [id, l] of Object.entries(d.letras || {})) {
      const L0 = norm(l), dir = (L0.dir === undefined ? 90 : L0.dir) * Math.PI / 180, x = X(P[id]) + Math.cos(dir) * 13, yy = Y(P[id]) - Math.sin(dir) * 13 + 5;
      s += txt(x, yy, L0.t, { ancla: 'middle', peso: 700, tam: 14 });
    }
    return objeto('trazos', s);
  }

  // ======================= Cubitos o cajas =======================
  const C30 = Math.cos(Math.PI / 6), S30 = 0.5;
  function proyectar(d) {
    const cs = d.cubos || [], sep = d.capas || 0;
    const pr = (i, j, k) => [(i - j) * C30, (i + j) * S30 - k - (sep ? Math.floor(k) * sep : 0)];
    const pts = [];
    for (const [i, j, k] of cs) for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) pts.push(pr(i + a, j + b, k + c));
    if (!pts.length) pts.push([0, 0]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return { pr, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }
  function geoCubos(d, y) {
    const P = proyectar(d), maxH = d.alto || 170;
    const e = Math.min(d.e || 34, (W - 2 * M - 16) / Math.max(1e-9, P.x1 - P.x0), (maxH - 12) / Math.max(1e-9, P.y1 - P.y0));
    const alto = (P.y1 - P.y0) * e + 14;
    return { P, e, ox: (W - (P.x1 - P.x0) * e) / 2 - P.x0 * e, oy: y + 7 - P.y0 * e, alto };
  }
  function cubos(d, G, corte) {
    const cs = (d.cubos || []).slice(), hay = new Set(cs.map(c => `${c[0]},${c[1]},${c[2]}`));
    const sep = d.capas || 0;
    const Qc = (i, j, k, kc) => { const p = [(i - j) * C30, (i + j) * S30 - k - (sep ? kc * sep : 0)]; return [G.ox + p[0] * G.e, G.oy + p[1] * G.e]; };
    cs.sort((a, b) => (a[2] - b[2]) || (a[0] + a[1] - b[0] - b[1]) || (a[0] - b[0]));
    let s = '';
    for (const [i, j, k, papel] of cs) {
      const c = col(papel), op = papel ? [0.45, 0.3, 0.18] : [0.2, 0.1, 0.04];
      const P = (a, b, h) => Qc(i + a, j + b, k + h, k);
      const arriba = sep || !hay.has(`${i},${j},${k + 1}`), der = !hay.has(`${i + 1},${j},${k}`), izq = !hay.has(`${i},${j + 1},${k}`);
      const borde = `stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"`;
      if (arriba) s += poli([P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], `${CAJA} fill="${c}" fill-opacity="${op[0]}" ${borde}`);
      if (der) s += poli([P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], `${CAJA} fill="${c}" fill-opacity="${op[1]}" ${borde}`);
      if (izq) s += poli([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], `${CAJA} fill="${c}" fill-opacity="${op[2]}" ${borde}`);
      if (d.cajas && arriba) { const a = P(0.5, 0, 1), b = P(0.5, 1, 1); s += linea(a[0], a[1], b[0], b[1], 'currentColor', 2, ' stroke-opacity="0.5" data-caja="si"'); }
    }
    return objeto(d.cajas ? 'cajas' : 'cubos', s);
  }

  // ======================= Pisos de un cubo, vistos desde arriba =======================
  function geoPisos(d, y) {
    const ps = d.pisos || [], k = Math.max(1, ps.length), nn = Math.max(1, ...ps.map(p => (p.celdas || []).length));
    const gap = 14, ancho = (W - 2 * M - 8 - (k - 1) * gap) / k, s = Math.min(30, ancho / nn, 120 / nn);
    return { s, nn, gap, y0: y + 4, alto: nn * s + 4 + 30 };
  }
  function pisos(d, G, corte) {
    const ps = d.pisos || [], k = ps.length, { s, gap } = G;
    const anchos = ps.map(p => ((p.celdas || [])[0] || []).length * s), total = anchos.reduce((a, b) => a + b, 0) + (k - 1) * gap;
    let x = (W - total) / 2, out = '';
    ps.forEach((p, q) => {
      (p.celdas || []).forEach((fila, j) => fila.forEach((papel, i) => {
        const vacio = papel === 'vacio';
        const celda = `<rect${CAJA} x="${n(x + i * s)}" y="${n(G.y0 + j * s)}" width="${n(s)}" height="${n(s)}" fill="${vacio ? 'none' : col(papel)}" fill-opacity="${papel && !vacio ? 0.42 : 0.08}" stroke="currentColor" stroke-width="1.2"${vacio ? ' stroke-dasharray="3 3" stroke-opacity="0.5"' : ''}/>`;
        out += papel === 'seguro' ? g('seguro', celda) : celda;
      }));
      const t = norm(p.titulo);
      if (t && ve(t, corte)) out += g(t.papel, txt(x + anchos[q] / 2, G.y0 + G.nn * s + 22, t.t, { ancla: 'middle', peso: 700, color: tok(t.papel), min: x - gap / 2 + 1, max: x + anchos[q] + gap / 2 - 1 }));
      x += anchos[q] + gap;
    });
    return objeto('pisos', out);
  }

  // ---------- Geometría común ----------
  const GEO = { baldosas: geoBaldosas, serie: geoSerie, tarjetas: geoTarjetas, paraderos: geoParaderos, abanico: geoAbanico, ventana: geoVentana, trazos: geoTrazos, cubos: geoCubos, pisos: geoPisos };
  const DIB = { baldosas, serie, tarjetas, paraderos, abanico, ventana, trazos, cubos, pisos };
  function geometria(d) {
    let y = M;
    const G = { yMeta: y };
    if (d.meta) y += 24;
    if (GEO[d.escena]) { Object.assign(G, GEO[d.escena](d, y)); y += G.alto; }
    const nNotas = Math.max(d.notas || 0, notasDe(d).length);
    G.yNota = y; G.nNotas = nNotas;
    y += nNotas * NOTA;
    G.altoTotal = Math.max(y + M, 40);
    return G;
  }
  function dibujar(d, e = {}) {
    const corte = e.corte || 0, G = geometria(d);
    let s = '';
    if (d.meta) s += txt(M + 2, G.yMeta + 16, d.meta, { peso: 700 });
    if (DIB[d.escena]) s += DIB[d.escena](d, G, corte);
    notasDe(d).forEach((x0, k) => { const x = norm(x0); if (ve(x, corte)) s += g(x.papel, txt(M + 2, G.yNota + 16 + k * NOTA, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); });
    return T.svg(W, G.altoTotal, s, { alt: alt(d) });
  }

  // ---------- Texto alternativo ----------
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t); };
  const DIR = ['arriba', 'arriba a la derecha', 'la derecha', 'abajo a la derecha', 'abajo', 'abajo a la izquierda', 'la izquierda', 'arriba a la izquierda'];
  const ESQ = ['arriba a la izquierda', 'arriba a la derecha', 'abajo a la derecha', 'abajo a la izquierda'];
  function alt(d) {
    const partes = [];
    if (d.meta) partes.push(d.meta);
    if (d.alt) partes.push(d.alt);
    else if (d.escena === 'baldosas') partes.push(`${(d.celdas || []).length} baldosas cuadradas iguales pegadas por sus lados${d.mesa ? ', sobre una mesa' : ''}${d.lado ? `; cada lado mide ${tt(d.lado)}` : ''}${d.uniones ? '; las uniones van en turquesa' : ''}`);
    else if (d.escena === 'serie') partes.push(`${d.analogia ? 'Analogía de mayólicas' : 'Cenefa de mayólicas'}: ${(d.tarjetas || []).map(t => (t.oculta ? `${tt(t.rotulo) || 'una'} oculta` : `${tt(t.rotulo)} ${t.flecha !== undefined && t.flecha !== null ? `flecha hacia ${DIR[t.flecha % 8]}` : ''}${t.punto !== undefined && t.punto !== null ? `, punto ${ESQ[t.punto % 4]}` : ''}`.trim())).join('; ')}`);
    else if (d.escena === 'tarjetas') partes.push(`Tarjetas en un tablero: ${(d.figs || []).map(F => `${F.forma === 'cua' ? 'cuadrado' : 'triángulo'} con ${(F.esquinas || []).map(tt).join(', ')} en las puntas y ${tt(F.centro) || 'nada'} al centro`).join('; ')}`);
    else if (d.escena === 'paraderos') partes.push(`Una avenida con ${d.p} paraderos en fila${d.nombres ? ` (${d.nombres.join(', ')})` : ''}`);
    else if (d.escena === 'abanico') partes.push(`${d.objeto === 'tijeral' ? 'El tijeral de madera de un techo' : 'Un abanico'}: ${d.r} rayos salen de un mismo vértice y ${d.t} transversal${d.t > 1 ? 'es' : ''} los corta${d.t > 1 ? 'n' : ''} a todos`);
    else if (d.escena === 'ventana') partes.push(`Una ventana de ${d.f} fila${d.f > 1 ? 's' : ''} y ${d.c} columna${d.c > 1 ? 's' : ''} de vidrios, con su marco y sus listones${d.faltan && d.faltan.length ? '; falta un tramo de listón' : ''}`);
    else if (d.escena === 'trazos') partes.push('Una figura de líneas rectas para contar');
    else if (d.escena === 'pisos') partes.push(`Los pisos del cubo vistos desde arriba: ${(d.pisos || []).map(p => tt(p.titulo)).filter(Boolean).join(', ')}`);
    else if (d.escena === 'cubos') { const k = (d.cubos || []).length; partes.push(`${k} ${d.cajas ? (k === 1 ? 'caja cúbica' : 'cajas cúbicas iguales, apiladas') : (k === 1 ? 'cubito' : 'cubitos iguales, juntos')} y vistos en perspectiva${d.capas ? ', con los pisos separados' : ''}`); }
    for (const x of notasDe(d)) partes.push(tt(x));
    return (partes.length ? partes.join('. ') : 'Una figura de razonamiento con figuras') + '.';
  }

  return { id: 'geo-razona', dibujar, alt, geometria, PAPELES, constantes: { W } };
});
