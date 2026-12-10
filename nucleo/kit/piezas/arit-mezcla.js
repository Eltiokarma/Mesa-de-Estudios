/*
 * Pieza «arit-mezcla» (10 dic 2026, etapa 16): los objetos de «Mezclas y aleaciones», dibujados por la sesión como prueba
 * (data-prueba; Gerson decide después cuáles reemplaza). La usa contenido/teoria/aritmetica/mezclas-y-aleaciones.js
 * (docs/etapa16/propuesta-aritmetica.md §2).
 *
 * Afirmación de la figura: en una mezcla se ven las cantidades de cada ingrediente (naranja) y lo que vale cada unidad
 * (turquesa: su precio, su concentración o su ley); lo que se pide va con «?» hasta resolver.
 *
 * Una figura apila una o más escenas: datos = { escenas: [escena, …], nota } o una sola escena en `escena` (con sus
 * campos al mismo nivel). Escenas:
 *   recipientes { items: [{ icono, titulo, lineas: [texto, …], tam, nivel, desde }], signos: ['+', '='] }: de uno a tres
 *                 recipientes en fila (saco, jarra, olla, bidon, lingote, anillo, cadena), cada uno con su título arriba y hasta
 *                 tres líneas debajo; entre uno y otro puede ir un signo. tam (0,6 a 1) achica el dibujo; tono (0 a 0,6) es lo oscuro del relleno; nivel (0 a 1, solo la
 *                 jarra) es la altura del líquido, y con 0 la jarra va vacía.
 *   tiras       { tiras: [{ rotulo, total, puro, texto, desde }], max }: tiras a la misma escala (el largo es la cantidad
 *                 total); la parte pura va rellena desde la izquierda. Es una cuenta, no una foto: en la mezcla real lo
 *                 puro está repartido.
 *   recta       { min, max, puntos: [{ x, arriba, abajo, papel, hueco, desde }], tramos: [{ a, b, t, desde }] }: una recta
 *                 de valores (precios, porcentajes o leyes) con sus puntos; los tramos marcan distancias debajo.
 *   aspa        { cabeza: [izq, centro, der], a, b, m, da, db, pie }: el aspa. a y b son los valores de los dos
 *                 ingredientes (a arriba), m la meta al centro; da (arriba a la derecha) y db (abajo) son las partes de
 *                 cada ingrediente, que salen de la diferencia en diagonal.
 *   tabla       { columnas: [{ t, papel }], filas: [[celda, …], …] }: una tabla; celda: texto o { t, papel, desde }.
 * Un texto es 'texto' o { t, papel, desde }. Papeles de color (quien llama dice el papel, no el color):
 *   dato .... naranja (o): la cantidad de cada ingrediente (kilos, litros, gramos)
 *   factor .. turquesa (i): lo que vale cada unidad (precio, concentración, ley, quilates)
 *   seguro .. violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ... gris: lo que no cuenta
 *   (sin papel) tinta: lo que aporta cada ingrediente (soles, litros puros, gramos de oro) y el agua. Sin verde ni carmín.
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
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  // Un texto con su papel y su corte: { t, papel, desde } o 'texto'.
  const rot = (x, y, c, corte, o = {}) => {
    const z = norm(c);
    if (!z || z.t === '' || z.t === undefined || !ve(z, corte)) return '';
    return g(z.papel === 'seguro' ? 'seguro' : z.papel === 'tenue' ? 'tenue' : undefined, txt(x, y, z.t, Object.assign({ color: tok(z.papel), peso: tok(z.papel) ? 700 : (o.peso || 400) }, o)));
  };
  const obj = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;
  const linea = (x1, y1, x2, y2, o = {}) => `<line${o.caja ? CAJA : ''} x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.c || 'currentColor'}" stroke-width="${o.w || 2}"${o.op ? ` stroke-opacity="${o.op}"` : ''}${o.da ? ' stroke-dasharray="5 4"' : ''} stroke-linecap="round"/>`;

  // ---------- Íconos (cx al centro, yb la base; caben en s × s) ----------
  function icono(nombre, cx, yb, o = {}) {
    const e = (o.s || 20) / 20, X = d => n(cx + d * e), Y = d => n(yb + d * e), R = r => n(r * e);
    const c = 'currentColor', sw = n(1.3 * Math.max(0.8, Math.min(1.6, e)));
    const st = `stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
    const P = pts => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a)} ${Y(b)}`).join('');
    const op = o.tono === undefined ? 0.12 : Math.max(0, Math.min(0.6, +o.tono)), lleno = `fill="${c}" fill-opacity="${n(op)}"`;
    switch (nombre) {
      // Saco de yute: panza ancha, cuello amarrado y la boca abierta arriba, con una costura.
      case 'saco': return `<path d="${P([[-7, -1], [-9, -7], [-7, -13], [-3, -15.5], [3, -15.5], [7, -13], [9, -7], [7, -1]])}Z" ${lleno} ${st}/>`
        + `<path d="${P([[-3, -15.5], [-5.5, -19.5], [5.5, -19.5], [3, -15.5]])}" fill="none" ${st}/>`
        + `<path d="${P([[-3.4, -15.5], [3.4, -15.5]])}" fill="none" stroke="${c}" stroke-width="${n(2.4 * Math.max(0.8, Math.min(1.6, e)))}" stroke-linecap="round"/>`
        + `<path d="${P([[-4, -5], [-1.5, -6.5], [1.5, -5], [4, -6.5]])}" fill="none" ${st}/>`;
      // Jarra: pico a la izquierda, asa a la derecha y el líquido hasta la mitad; con o.nivel (0 a 1), el líquido sube
      // con los litros (1 es la jarra llena hasta el borde del cuerpo) y con 0 la jarra va vacía.
      case 'jarra': {
        const nv = o.nivel === undefined ? null : Math.max(0, Math.min(1, +o.nivel || 0)), yl = nv === null ? -10.5 : -1.6 - 13.4 * nv;
        const xi = y => -5.5 - (-1 - y) / 14, xd = y => 5 - (-1 - y) / 16;
        return `<path d="${P([[-5.5, -1], [-6.5, -15], [-9, -18], [-4.5, -17], [4, -17], [5, -1]])}Z" fill="none" ${st}/>`
        + (nv === 0 ? '' : `<path data-liquido="si" d="${P([[-5.6, -1.6], [xi(yl) - 0.1, yl], [xd(yl) - 0.1, yl], [4.9, -1.6]])}Z" fill="${c}" fill-opacity="${n(o.tono === undefined ? 0.2 : op)}" stroke="none"/>`)
        + `<path d="M${X(4.3)} ${Y(-14)}A${R(4.5)} ${R(4.5)} 0 0 1 ${X(4.7)} ${Y(-5)}" fill="none" ${st}/>`;
      }
      // Olla con tapa, perilla y dos asas.
      case 'olla': return `<rect x="${X(-8)}" y="${Y(-11)}" width="${R(16)}" height="${R(10)}" rx="${R(2)}" ${lleno} ${st}/>`
        + `<path d="${P([[-9, -12.5], [9, -12.5]])}${P([[-8, -8], [-10, -8]])}${P([[8, -8], [10, -8]])}" fill="none" ${st}/>`
        + `<circle cx="${X(0)}" cy="${Y(-14.6)}" r="${R(1.3)}" fill="${c}" ${st}/>`;
      // Bidón de refresco: botellón con hombros, cuello con tapa y un caño abajo a la derecha (sin patas: antes parecía
      // una maleta con ruedas, lector en frío del 10 dic).
      case 'bidon': return `<path d="${P([[-6, -1], [-7.5, -3], [-7.5, -12], [-4.5, -15], [-2.2, -15.5], [-2.2, -17.5], [2.2, -17.5], [2.2, -15.5], [4.5, -15], [7.5, -12], [7.5, -3], [6, -1]])}Z" ${lleno} ${st}/>`
        + `<rect x="${X(-3)}" y="${Y(-19.5)}" width="${R(6)}" height="${R(2)}" rx="${R(0.6)}" fill="${c}" fill-opacity="0.35" ${st}/>`
        + `<path d="${P([[7.5, -5.5], [10, -5.5], [10, -3]])}" fill="none" ${st}/>`;
      // Lingote: barra con la cara de arriba a la vista.
      case 'lingote': return `<path d="${P([[-9.5, -1], [-7.5, -8], [7.5, -8], [9.5, -1]])}Z" ${lleno} ${st}/>`
        + `<path d="${P([[-7.5, -8], [-5, -12.5], [5, -12.5], [7.5, -8]])}Z" fill="${c}" fill-opacity="${n(Math.min(0.6, op + 0.16))}" ${st}/>`;
      // Anillo con su piedra.
      case 'anillo': return `<circle cx="${X(0)}" cy="${Y(-7.5)}" r="${R(6)}" fill="none" stroke="${c}" stroke-width="${n(2.6 * Math.max(0.8, Math.min(1.6, e)))}"/>`
        + `<path d="${P([[-2.8, -14.5], [0, -18.5], [2.8, -14.5], [0, -12.6]])}Z" fill="${c}" fill-opacity="0.3" ${st}/>`;
      // Cadena: tres eslabones enlazados.
      case 'cadena': return [-6, 0, 6].map((d, i) => `<ellipse cx="${X(d)}" cy="${Y(-9)}" rx="${R(i % 2 ? 2.2 : 4)}" ry="${R(i % 2 ? 4.5 : 2.6)}" fill="none" stroke="${c}" stroke-width="${n(2 * Math.max(0.8, Math.min(1.6, e)))}"/>`).join('');
      default: return `<circle cx="${X(0)}" cy="${Y(-10)}" r="${R(7)}" ${lleno} ${st}/>`;
    }
  }

  // ---------- Recipientes en fila ----------
  const S = 50;
  function recipientes(d, y0, corte) {
    const its = (d.items || []).slice(0, 3), k = Math.max(1, its.length), cw = (W - 2 * M) / k;
    const nl = Math.max(0, ...its.map(z => (z.lineas || []).length)), conTitulo = its.some(z => z.titulo);
    const top = y0 + (conTitulo ? 22 : 2), base = top + S;
    let s = '';
    its.forEach((z, i) => {
      if (!ve(z, corte)) return;
      const x0 = M + cw * i, cx = x0 + cw / 2, lim = { min: x0 + 1, max: x0 + cw - 1 };
      if (z.titulo) s += rot(cx, y0 + 16, z.titulo, corte, Object.assign({ ancla: 'middle', peso: 700, tam: 14 }, lim));
      s += icono(z.icono || 'saco', cx, base, { s: S * Math.max(0.6, Math.min(1, z.tam || 1)), nivel: z.nivel, tono: z.tono });
      (z.lineas || []).forEach((l, j) => { s += rot(cx, base + 19 + 19 * j, l, corte, Object.assign({ ancla: 'middle', tam: 14 }, lim)); });
    });
    (d.signos || []).forEach((sg, i) => { if (i < k - 1 && sg) s += rot(M + cw * (i + 1), top + S / 2 + 7, sg, corte, { ancla: 'middle', peso: 700, tam: 18 }); });
    return { alto: (conTitulo ? 22 : 2) + S + 8 + 19 * nl + 4, svg: obj('recipientes', s) };
  }

  // ---------- Tiras: cantidad total y parte pura ----------
  function tiras(d, y0, corte) {
    const ts = d.tiras || [], mx = Math.max(1e-9, d.max || Math.max(...ts.map(b => +b.total || 0))), X0 = 8, L = 190;
    let s = '';
    ts.forEach((b, i) => {
      if (!ve(b, corte)) return;
      const y = y0 + i * 46, w = Math.max(2, L * (+b.total || 0) / mx), wp = Math.max(0, Math.min(w, L * (+b.puro || 0) / mx));
      let t = '';
      if (b.rotulo) t += rot(X0, y + 14, b.rotulo, corte, { tam: 14 });
      t += `<rect${CAJA} x="${X0}" y="${n(y + 20)}" width="${n(w)}" height="18" rx="3" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.6"/>`;
      if (wp > 0) t += `<rect${CAJA} x="${X0}" y="${n(y + 20)}" width="${n(wp)}" height="18" rx="3" fill="currentColor" fill-opacity="0.5" stroke="currentColor" stroke-width="1.6"/>`;
      if (b.texto) t += rot(X0 + w + 8, y + 34, b.texto, corte, { min: X0 + w + 6 });
      s += g(undefined, t);
    });
    return { alto: ts.length * 46 + 4, svg: obj('tiras', s) };
  }

  // ---------- Recta de valores ----------
  function recta(d, y0, corte) {
    const X0 = 34, X1 = 286, lo = +d.min, hi = +d.max, px = v => X0 + (X1 - X0) * (v - lo) / Math.max(1e-9, hi - lo), ya = y0 + 44;
    const trs = d.tramos || [];
    let s = linea(X0 - 14, ya, X1 + 14, ya, { w: 2, op: 0.7, caja: true });
    (d.puntos || []).forEach(p => {
      if (!ve(p, corte)) return;
      const x = px(+p.x), c = col(p.papel);
      let t = `<circle${CAJA} cx="${n(x)}" cy="${n(ya)}" r="5.5" fill="${p.hueco ? 'none' : c}" stroke="${c}" stroke-width="2"/>`;
      if (p.arriba) t += rot(x, y0 + 22, Object.assign({ papel: p.papel }, norm(p.arriba), { desde: 0 }), corte, { ancla: 'middle' });
      if (p.abajo) t += rot(x, y0 + 70, Object.assign({ papel: p.papel }, norm(p.abajo), { desde: 0 }), corte, { ancla: 'middle' });
      s += g(p.papel === 'seguro' ? 'seguro' : undefined, t);
    });
    trs.forEach((tr, i) => {
      if (!ve(tr, corte)) return;
      const a = px(Math.min(tr.a, tr.b)), b = px(Math.max(tr.a, tr.b)), y = y0 + 84;
      s += `<path${CAJA} d="M${n(a + 1)} ${n(y - 5)}L${n(a + 1)} ${n(y)}L${n(b - 1)} ${n(y)}L${n(b - 1)} ${n(y - 5)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`;
      const cabe = trs.every(z => String(norm(z.t).t).length * 7.5 + 8 <= Math.abs(px(z.b) - px(z.a)));
      s += rot((a + b) / 2, y + 19 + (cabe ? 0 : 19 * (i % 2)), Object.assign({}, norm(tr.t), { desde: 0 }), corte, { ancla: 'middle', tam: 14 });
    });
    return { alto: trs.length ? 84 + 19 * Math.min(2, trs.length) + 10 : 80, svg: obj('recta', s) };
  }

  // ---------- El aspa ----------
  function aspa(d, y0, corte) {
    const cab = d.cabeza || [], yc0 = y0 + (cab.length ? 22 : 0), yt = yc0 + 24, yb = yc0 + 88, ym = yc0 + 56;
    let s = '';
    cab.forEach((c, i) => { s += rot([58, 160, 262][i], y0 + 16, c, corte, { ancla: 'middle', tam: 14, min: [6, 116, 216][i], max: [104, 204, 314][i] }); });
    const L = { ancla: 'middle', min: 6, max: 94, peso: 700 }, R = { ancla: 'middle', min: 226, max: 314, peso: 700 };
    s += rot(58, yt, d.a, corte, L) + rot(58, yb, d.b, corte, L);
    s += `<rect${CAJA} x="128" y="${n(ym - 18)}" width="64" height="26" rx="6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.6"/>`;
    s += rot(160, ym, d.m, corte, { ancla: 'middle', min: 131, max: 189, peso: 700 });
    // Las dos diagonales: de cada valor, pasando por la meta, a las partes del otro lado.
    const seg = (x1, y1, x2, y2) => linea(x1, y1, x2, y2, { w: 1.8, op: 0.75 });
    const punta = (x, y, dy) => `<path d="M${n(x)} ${n(y)}L${n(x - 8)} ${n(y - dy * 1.5)}L${n(x - 4.5)} ${n(y - dy * 6.5)}Z" fill="currentColor"/>`;
    s += seg(98, yt - 2, 126, ym - 20) + seg(98, yb - 8, 126, ym + 10);
    const verDa = ve(norm(d.da), corte) && norm(d.da), verDb = ve(norm(d.db), corte) && norm(d.db);
    if (verDb) s += seg(194, ym + 10, 222, yb - 8) + punta(222, yb - 8, 1);
    if (verDa) s += seg(194, ym - 20, 222, yt - 2) + punta(222, yt - 2, -1);
    s += rot(262, yt, d.da, corte, R) + rot(262, yb, d.db, corte, R);
    let alto = (cab.length ? 22 : 0) + 100;
    if (d.pie) { s += rot(M + 4, y0 + alto + 14, d.pie, corte, { tam: 14 }); alto += 24; }
    return { alto: alto + 4, svg: obj('aspa', s) };
  }

  // ---------- Tabla ----------
  function tabla(d, y0, corte) {
    const cs = d.columnas || [], nc = Math.max(1, cs.length), cw = (W - 2 * M) / nc, fs = d.filas || [];
    let s = '';
    cs.forEach((c, j) => { s += rot(M + cw * (j + 0.5), y0 + 18, c, corte, { ancla: 'middle', peso: 700, tam: 14, min: M + cw * j + 1, max: M + cw * (j + 1) - 1 }); });
    s += linea(M + 2, y0 + 26, W - M - 2, y0 + 26, { w: 1.2, op: 0.6, caja: true });
    fs.forEach((f, i) => {
      const celdas = Array.isArray(f) ? f : f.celdas;
      if (!Array.isArray(f) && !ve(f, corte)) return;
      if (!Array.isArray(f) && f.raya) s += linea(M + 2, y0 + 30 + i * 26, W - M - 2, y0 + 30 + i * 26, { w: 1.2, op: 0.6, caja: true });
      celdas.forEach((c, j) => { s += rot(M + cw * (j + 0.5), y0 + 48 + i * 26, c, corte, { ancla: 'middle', tam: 14, peso: j === 0 ? 700 : 400, min: M + cw * j + 1, max: M + cw * (j + 1) - 1 }); });
    });
    return { alto: 32 + fs.length * 26 + 4, svg: obj('tabla', s) };
  }

  const DIB = { recipientes, tiras, recta, aspa, tabla };
  const escenasDe = d => (Array.isArray(d.escenas) ? d.escenas : d.escena ? [d] : []);
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota : [{ t: d.nota }]);
  function dibujar(d, e = {}) {
    const corte = e.corte || 0;
    let y = M, s = '';
    for (const es of escenasDe(d)) {
      const f = DIB[es.escena];
      if (!f) continue;
      const r = f(es, y, corte);
      s += r.svg; y += r.alto;
    }
    notasDe(d).forEach(x0 => { s += rot(M + 2, y + 16, x0, corte, {}); y += NOTA; });
    return T.svg(W, Math.max(y + M, 40), s, { alt: alt(d) });
  }
  function geometria(d) { return { alto: +dibujar(d).match(/viewBox="0 0 320 ([\d.]+)"/)[1] }; }

  // ---------- Texto alternativo ----------
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t === undefined ? '' : c.t); };
  const NOMBRE = { saco: 'un saco', jarra: 'una jarra', olla: 'una olla', bidon: 'un bidón', lingote: 'un lingote', anillo: 'un anillo', cadena: 'una cadena' };
  function altEscena(x) {
    switch (x.escena) {
      case 'recipientes': return (x.items || []).map(z => `${NOMBRE[z.icono] || 'un recipiente'}${z.titulo ? ` (${tt(z.titulo)})` : ''}${(z.lineas || []).length ? `: ${(z.lineas || []).map(tt).join(', ')}` : ''}`).join('; ');
      case 'tiras': return `Tiras a la misma escala, con la parte pura rellena: ${(x.tiras || []).map(b => `${tt(b.rotulo)} ${tt(b.texto)}`).join('; ')}`;
      case 'recta': return `Recta de valores de ${x.min} a ${x.max} con los puntos ${(x.puntos || []).map(p => tt(p.arriba) || tt(p.abajo) || p.x).join(', ')}${(x.tramos || []).length ? `; distancias: ${(x.tramos || []).map(t => tt(t.t)).join(', ')}` : ''}`;
      case 'aspa': return `Aspa: a la izquierda ${tt(x.a)} y ${tt(x.b)}, al centro ${tt(x.m)}, a la derecha ${tt(x.da) || '?'} y ${tt(x.db) || '?'}`;
      case 'tabla': return `Tabla con las columnas ${(x.columnas || []).map(tt).join(', ')}: ${(x.filas || []).map(f => (Array.isArray(f) ? f : f.celdas).map(tt).join(', ')).join('; ')}`;
      default: return '';
    }
  }
  function alt(d) {
    const partes = [];
    for (const x of escenasDe(d)) partes.push(altEscena(x));
    for (const x of notasDe(d)) partes.push(tt(x));
    return (partes.filter(Boolean).join('. ') || 'Objetos de un problema de mezclas') + '. Dibujo de una mezcla y sus ingredientes.';
  }

  return { id: 'arit-mezcla', dibujar, alt, geometria, PAPELES, icono };
});
