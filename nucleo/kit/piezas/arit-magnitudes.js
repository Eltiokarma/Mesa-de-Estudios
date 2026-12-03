/*
 * Pieza «arit-magnitudes» (3 dic 2026, etapa 13): los objetos de «Magnitudes proporcionales y reparto», dibujados por la
 * sesión como prueba (data-prueba; Gerson decide después cuáles reemplaza). La usa
 * contenido/teoria/aritmetica/magnitudes-proporcionales.js.
 *
 * Afirmación de la figura: lo que dice el enunciado se ve como objeto (la balanza que cobra, el tanque y su caño, la olla
 * común, la cuadrilla que pinta, los sobres del premio, los quesos); lo que se pide va con «?» hasta resolver.
 *
 * Una figura apila una o más escenas: datos = { escenas: [escena, …], nota } o una sola escena en `escena` (con sus
 * campos al mismo nivel). Escenas:
 *   balanza   { kg, papas, pantalla: [txtKg, txtSoles], pie }: la balanza del mercado con las papas en el plato.
 *   grafica   { x: { max, nombre }, y: { max, nombre }, lineas: [{ puntos, papel, discontinua, desde }],
 *               puntos: [{ x, y, papel, hueco, rotulo, desde }], alto }: un plano chico; los ejes en tinta.
 *   tanque    { capacidad, lleno (0 a 1), caudal, tiempo, rotulo }: el tanque de la azotea, su caño y dos rótulos.
 *   olla      { sacos, personas, dias }: la olla común, los sacos de víveres y la gente (un ícono por 10 personas).
 *   cuadrilla { aulas, pintadas, pintores, horas, dias }: las aulas, cuánto está pintado y los pintores.
 *   sobres    { sobres: [{ titulo, indice, monto, papel, icono: 'grupo' | 'nieto', alto }], total }: tres sobres.
 *   quesos    { quesos: [{ ancho, alto, rotulo, papel }], escala }: quesos de la misma forma, a escala.
 *   tabla     { columnas: [{ t, papel }], filas: [[celda, …], …], icono }: los casos de una regla de tres; celda: texto o
 *               { t, papel }.
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato .... naranja (o): la magnitud que se elige (kilos, caudal, sacos, obreros, índices)
 *   factor .. turquesa (i): la que responde (soles, tiempo, días que alcanzan, horas al día, el total)
 *   seguro .. violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ... gris: lo que ya no cuenta
 *   (sin papel) tinta. Sin verde ni carmín (el carmín de k vive solo en las ecuaciones).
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
  // Un texto con su papel: { t, papel } o 'texto'.
  const rot = (x, y, c, o = {}) => { const z = norm(c); if (!z || z.t === '') return ''; return g(z.papel === 'seguro' ? 'seguro' : undefined, txt(x, y, z.t, Object.assign({ color: tok(z.papel), peso: tok(z.papel) ? 700 : (o.peso || 400) }, o))); };
  const obj = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;
  const linea = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.c || 'currentColor'}" stroke-width="${o.w || 2}"${o.op ? ` stroke-opacity="${o.op}"` : ''}${o.da ? ' stroke-dasharray="5 4"' : ''} stroke-linecap="round"/>`;

  // ---------- Íconos (cx al centro, yb la base; caben en s × s, s = 20 por defecto) ----------
  function icono(nombre, cx, yb, papel, o = {}) {
    const e = (o.s || 20) / 20, X = d => n(cx + d * e), Y = d => n(yb + d * e), R = r => n(r * e);
    const c = col(papel), op = tok(papel) ? 0.32 : 0.16, sw = n(1.4 * Math.max(0.8, e));
    const st = `stroke="${c}" stroke-width="${sw}"`;
    if (nombre === 'papa') return `<ellipse cx="${X(0)}" cy="${Y(-6)}" rx="${R(9)}" ry="${R(6)}" fill="${c}" fill-opacity="${op}" ${st}/>`
      + `<circle cx="${X(-3)}" cy="${Y(-7)}" r="${R(0.9)}" fill="${c}"/><circle cx="${X(3)}" cy="${Y(-5)}" r="${R(0.9)}" fill="${c}"/>`;
    if (nombre === 'saco') return `<path d="M${X(-7)} ${Y(-15)}L${X(7)} ${Y(-15)}L${X(9)} ${Y(-1)}L${X(-9)} ${Y(-1)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`
      + `<path d="M${X(-4)} ${Y(-15)}L${X(-2)} ${Y(-19)}L${X(2)} ${Y(-19)}L${X(4)} ${Y(-15)}" fill="none" ${st} stroke-linejoin="round"/>`
      + `<line x1="${X(-5)}" y1="${Y(-8)}" x2="${X(5)}" y2="${Y(-8)}" ${st}/>`;
    if (nombre === 'persona' || nombre === 'pintor') {
      let s = `<circle cx="${X(0)}" cy="${Y(-15.5)}" r="${R(3.4)}" fill="${c}" fill-opacity="${op}" ${st}/>`
        + `<path d="M${X(-5)} ${Y(-1)}L${X(-4.5)} ${Y(-10)}L${X(4.5)} ${Y(-10)}L${X(5)} ${Y(-1)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`;
      if (nombre === 'pintor') s += `<line x1="${X(4.5)}" y1="${Y(-8)}" x2="${X(9)}" y2="${Y(-16)}" ${st} stroke-linecap="round"/>`
        + `<rect x="${X(7.5)}" y="${Y(-19)}" width="${R(3.5)}" height="${R(3.5)}" fill="${c}" ${st}/>`;
      return s;
    }
    if (nombre === 'olla') return `<rect x="${X(-9)}" y="${Y(-12)}" width="${R(18)}" height="${R(11)}" rx="${R(2)}" fill="${c}" fill-opacity="${op}" ${st}/>`
      + `<line x1="${X(-10.5)}" y1="${Y(-12)}" x2="${X(10.5)}" y2="${Y(-12)}" ${st} stroke-linecap="round"/>`
      + `<line x1="${X(-12)}" y1="${Y(-9)}" x2="${X(-9)}" y2="${Y(-9)}" ${st}/><line x1="${X(9)}" y1="${Y(-9)}" x2="${X(12)}" y2="${Y(-9)}" ${st}/>`
      + `<path d="M${X(-3)} ${Y(-15)}L${X(-2)} ${Y(-18)}M${X(2)} ${Y(-15)}L${X(3)} ${Y(-18)}" fill="none" ${st}/>`;
    if (nombre === 'taxi') return `<path d="M${X(-11)} ${Y(-4)}L${X(-11)} ${Y(-10)}L${X(-6)} ${Y(-11)}L${X(-3)} ${Y(-16)}L${X(5)} ${Y(-16)}L${X(8)} ${Y(-11)}L${X(11)} ${Y(-10)}L${X(11)} ${Y(-4)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`
      + `<rect x="${X(-2)}" y="${Y(-19)}" width="${R(4)}" height="${R(3)}" fill="${c}" ${st}/>`
      + `<circle cx="${X(-6)}" cy="${Y(-3.5)}" r="${R(2.6)}" fill="currentColor"/><circle cx="${X(6)}" cy="${Y(-3.5)}" r="${R(2.6)}" fill="currentColor"/>`;
    if (nombre === 'gota') return `<path d="M${X(0)} ${Y(-18)}L${X(5)} ${Y(-8)}L${X(4)} ${Y(-4)}L${X(0)} ${Y(-2)}L${X(-4)} ${Y(-4)}L${X(-5)} ${Y(-8)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`;
    if (nombre === 'reloj') return `<circle cx="${X(0)}" cy="${Y(-10)}" r="${R(8.5)}" fill="${c}" fill-opacity="${op * 0.5}" ${st}/>`
      + `<line x1="${X(0)}" y1="${Y(-10)}" x2="${X(0)}" y2="${Y(-15.5)}" ${st} stroke-linecap="round"/><line x1="${X(0)}" y1="${Y(-10)}" x2="${X(4)}" y2="${Y(-8)}" ${st} stroke-linecap="round"/>`;
    return `<circle cx="${X(0)}" cy="${Y(-10)}" r="${R(7)}" fill="${c}" fill-opacity="${op}" ${st}/>`;
  }

  // ---------- Balanza del mercado ----------
  function balanza(d, y0) {
    const kg = Math.max(0, +d.kg || 0), np = d.papas !== undefined ? d.papas : Math.round(kg * 2);
    let s = '';
    // Plato y papas (un ícono cada medio kilo), en dos filas de seis.
    s += `<path d="M${n(78)} ${n(y0 + 46)}L${n(242)} ${n(y0 + 46)}L${n(232)} ${n(y0 + 52)}L${n(88)} ${n(y0 + 52)}Z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
    for (let i = 0; i < Math.min(np, 12); i++) s += icono('papa', 102 + (i % 6) * 23 + (i >= 6 ? 11 : 0), y0 + 46 - (i >= 6 ? 10 : 0), 'dato', { s: 18 });
    s += linea(160, y0 + 52, 160, y0 + 58, { w: 3 });
    // Cuerpo con su pantalla (caja: los rótulos van adentro a propósito).
    s += `<rect${CAJA} x="60" y="${n(y0 + 58)}" width="200" height="44" rx="6" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="2"/>`;
    s += `<rect${CAJA} x="70" y="${n(y0 + 64)}" width="180" height="32" rx="4" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1"/>`;
    const p = d.pantalla || [];
    s += rot(80, y0 + 86, p[0], { peso: 700 });
    s += rot(240, y0 + 86, p[1], { ancla: 'end', peso: 700 });
    let alto = 108;
    if (d.pie) { s += rot(W / 2, y0 + 124, d.pie, { ancla: 'middle' }); alto = 132; }
    return { alto, svg: obj('balanza', s) };
  }

  // ---------- Gráfica chica ----------
  const PX0 = 52, PX1 = 300;
  function grafica(d, y0, corte) {
    const H = d.alto || 92, PY0 = y0 + 24, PY1 = PY0 + H, xm = d.x.max, ym = d.y.max;
    const X = v => PX0 + (PX1 - PX0) * v / xm, Y = v => PY1 - (PY1 - PY0) * v / ym;
    let s = linea(PX0, PY1, PX1 + 6, PY1, { w: 1.5 }) + linea(PX0, PY1, PX0, PY0 - 4, { w: 1.5 });
    s += txt(PX0 - 6, PY0 - 12, d.y.nombre || '', { color: d.y.color, peso: 700 });
    s += txt(PX0 - 6, Y(ym) + 5, String(d.y.marca !== undefined ? d.y.marca : ym), { ancla: 'end', tam: 14 });
    s += txt(PX0 - 6, PY1 + 5, '0', { ancla: 'end', tam: 14 });
    s += txt(X(xm), PY1 + 18, String(d.x.marca !== undefined ? d.x.marca : xm), { ancla: 'middle', tam: 14 });
    s += txt(PX1 + 6, PY1 + 36, d.x.nombre || '', { ancla: 'end', color: d.x.color, peso: 700 });
    for (const l of d.lineas || []) {
      if (!ve(l, corte)) continue;
      const pts = l.puntos.filter(q => q[0] >= 0 && q[0] <= xm && q[1] >= 0 && q[1] <= ym * 1.0001);
      if (pts.length < 2) continue;
      const c = col(l.papel);
      // Cada tramo es su propia línea: así la prueba de rótulos mide el tramo, no la caja de toda la curva.
      let t = '';
      for (let i = 1; i < pts.length; i++) {
        const ax = X(pts[i - 1][0]), ay = Y(pts[i - 1][1]), bx = X(pts[i][0]), by = Y(pts[i][1]), k = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 16));
        for (let j = 0; j < k; j++) t += `<line x1="${n(ax + (bx - ax) * j / k)}" y1="${n(ay + (by - ay) * j / k)}" x2="${n(ax + (bx - ax) * (j + 1) / k)}" y2="${n(ay + (by - ay) * (j + 1) / k)}" stroke="${c}" stroke-width="2.5"${l.discontinua ? ' stroke-dasharray="6 4"' : ' stroke-linecap="round"'}/>`;
      }
      s += g(l.papel === 'tenue' ? 'tenue' : undefined, t);
    }
    for (const q of d.puntos || []) {
      if (!ve(q, corte)) continue;
      const c = col(q.papel);
      let t = `<circle cx="${n(X(q.x))}" cy="${n(Y(q.y))}" r="${q.hueco ? 3.5 : 4.5}" fill="${q.hueco ? 'none' : c}" stroke="${c}" stroke-width="${q.hueco ? 1.5 : 2}"/>`;
      if (q.rotulo) t += txt(X(q.x) + (q.izq ? -9 : 9), Y(q.y) + (q.abajo ? 18 : -8), q.rotulo, { ancla: q.izq ? 'end' : 'start', tam: 14, color: tok(q.papel), peso: 700 });
      s += g(q.papel === 'seguro' ? 'seguro' : q.papel === 'tenue' ? 'tenue' : undefined, t);
    }
    return { alto: H + 64, svg: obj('grafica', s) };
  }

  // ---------- Tanque de la azotea ----------
  function tanque(d, y0) {
    const x0 = 24, x1 = 136, top = y0 + 30, base = y0 + 132, ll = Math.max(0, Math.min(1, +d.lleno || 0));
    let s = '';
    s += `<rect${CAJA} x="${x0}" y="${n(top)}" width="${x1 - x0}" height="${n(base - top)}" rx="10" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="2.5"/>`;
    if (ll > 0) s += `<rect${CAJA} x="${x0 + 2}" y="${n(base - (base - top - 2) * ll)}" width="${x1 - x0 - 4}" height="${n((base - top - 2) * ll)}" rx="8" fill="var(--c-i)" fill-opacity="0.22"/>`;
    if (d.capacidad) s += txt(x0 + 8, top + 22, d.capacidad, { peso: 700 });
    // Caño: tubo que llega por arriba, la llave y el chorro.
    s += linea(300, y0 + 12, 112, y0 + 12, { w: 4, op: 0.7 }) + linea(112, y0 + 12, 112, y0 + 24, { w: 4, op: 0.7 });
    s += `<rect x="180" y="${n(y0 + 6)}" width="12" height="12" rx="2" fill="var(--c-o)" fill-opacity="0.4" stroke="var(--c-o)" stroke-width="1.5"/>`;
    if (d.chorro !== false) s += linea(112, y0 + 28, 112, Math.max(y0 + 32, base - (base - top - 2) * ll - 2), { c: 'var(--c-i)', w: 2, da: true });
    s += rot(152, y0 + 54, d.caudalTitulo || 'Caudal');
    s += rot(152, y0 + 74, d.caudal);
    s += rot(152, y0 + 104, d.tiempoTitulo || 'Tiempo');
    s += rot(152, y0 + 124, d.tiempo);
    return { alto: 140, svg: obj('tanque', s) };
  }

  // ---------- Olla común ----------
  function olla(d, y0) {
    const ns = Math.max(0, Math.min(6, Math.round(+d.sacos || 0))), np = Math.max(0, Math.min(6, Math.round((+d.personas || 0) / 10)));
    let s = icono('olla', 274, y0 + 58, null, { s: 52 });
    s += rot(M + 4, y0 + 16, d.rotuloSacos);
    for (let i = 0; i < ns; i++) s += icono('saco', 20 + i * 32, y0 + 48, 'dato', { s: 26 });
    s += rot(M + 4, y0+ 72, d.rotuloPersonas);
    for (let i = 0; i < np; i++) s += icono('persona', 18 + i * 28, y0 + 102, null, { s: 24 });
    s += rot(M + 4, y0 + 126, d.rotuloDias);
    return { alto: 132, svg: obj('olla', s) };
  }

  // ---------- Cuadrilla que pinta aulas ----------
  function cuadrilla(d, y0) {
    const na = Math.max(1, Math.min(6, +d.aulas || 6)), pin = Math.max(0, Math.min(1, +d.pintadas || 0)), np = Math.max(0, Math.min(6, +d.pintores || 0));
    const aw = 46, gap = (W - 2 * M - na * aw) / (na + 1);
    let s = rot(M + 4, y0 + 16, d.rotuloAulas, { peso: 700 });
    const pintadasN = pin * na;
    for (let i = 0; i < na; i++) {
      const x = M + gap + i * (aw + gap), y = y0 + 26, f = Math.max(0, Math.min(1, pintadasN - i));
      s += `<rect x="${n(x)}" y="${n(y)}" width="${aw}" height="34" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
      if (f > 0) s += `<rect x="${n(x + 1)}" y="${n(y + 1)}" width="${n((aw - 2) * f)}" height="32" fill="var(--c-i)" fill-opacity="0.3"/>`;
      s += `<rect x="${n(x + 6)}" y="${n(y + 12)}" width="10" height="22" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
      s += `<rect x="${n(x + 24)}" y="${n(y + 8)}" width="16" height="10" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
    }
    for (let i = 0; i < np; i++) s += icono('pintor', 24 + i * 34, y0 + 94, 'dato', { s: 26 });
    s += rot(M + 4, y0 + 118, d.rotuloPintores);
    s += rot(W - M - 4, y0 + 118, d.rotuloHoras, { ancla: 'end' });
    s += rot(M + 4, y0 + 142, d.rotuloDias);
    return { alto: 150, svg: obj('cuadrilla', s) };
  }

  // ---------- Sobres ----------
  function sobres(d, y0, corte) {
    const ss = d.sobres || [], nc = Math.max(1, ss.length), cw = (W - 2 * M) / nc;
    let s = '';
    ss.forEach((x, i) => {
      const cx = M + cw * (i + 0.5), lim = { min: M + cw * i + 2, max: M + cw * (i + 1) - 2 };
      let t = '';
      if (x.titulo) t += txt(cx, y0 + 16, x.titulo, Object.assign({ ancla: 'middle', peso: 700 }, lim));
      if (x.icono === 'grupo') for (let k = 0; k < 3; k++) t += icono('persona', cx - 18 + k * 18, y0 + 52, null, { s: 20 });
      else if (x.icono === 'nieto') { const sz = 18 + 2.4 * (+x.alto || 4); t += icono('persona', cx, y0 + 54, null, { s: Math.min(32, sz) }); }
      t += rot(cx, y0 + 74, x.indice, Object.assign({ ancla: 'middle' }, lim));
      t += `<rect${CAJA} x="${n(cx - 38)}" y="${n(y0 + 82)}" width="76" height="34" rx="4" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.5"/>`;
      t += `<path d="M${n(cx - 38)} ${n(y0 + 82)}L${n(cx)} ${n(y0 + 92)}L${n(cx + 38)} ${n(y0 + 82)}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.6"/>`;
      const m = norm(x.monto);
      if (m && ve(m, corte)) t += rot(cx, y0 + 111, m, Object.assign({ ancla: 'middle', peso: 700 }, lim));
      s += t;
    });
    if (d.total) s += rot(W / 2, y0 + 140, d.total, { ancla: 'middle', peso: 700 });
    return { alto: d.total ? 148 : 124, svg: obj('sobres', s) };
  }

  // ---------- Quesos de la misma forma ----------
  function quesos(d, y0) {
    const qs = d.quesos || [], esc = d.escala || 3, nc = Math.max(1, qs.length), cw = (W - 2 * M) / nc;
    const hmax = Math.max(...qs.map(q => (+q.alto || 1) * esc)), base = y0 + 18 + hmax + 12;
    let s = '';
    qs.forEach((q, i) => {
      const cx = M + cw * (i + 0.5), w = (+q.ancho || 1) * esc, h = (+q.alto || 1) * esc, ry = Math.max(4, w * 0.16), c = col(q.papel);
      s += `<path${CAJA} d="M${n(cx - w / 2)} ${n(base - h)}L${n(cx - w / 2)} ${n(base)}L${n(cx + w / 2)} ${n(base)}L${n(cx + w / 2)} ${n(base - h)}Z" fill="${c}" fill-opacity="0.18" stroke="${c}" stroke-width="2"/>`;
      s += `<ellipse${CAJA} cx="${n(cx)}" cy="${n(base - h)}" rx="${n(w / 2)}" ry="${n(ry)}" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="2"/>`;
      s += rot(cx, base + 22, q.rotulo, { ancla: 'middle', min: M + cw * i + 2, max: M + cw * (i + 1) - 2 });
      if (q.pie) s += rot(cx, base + 42, q.pie, { ancla: 'middle', min: M + cw * i + 2, max: M + cw * (i + 1) - 2 });
    });
    return { alto: base - y0 + (qs.some(q => q.pie) ? 50 : 30), svg: obj('quesos', s) };
  }

  // ---------- Tabla ----------
  function tabla(d, y0, corte) {
    const cs = d.columnas || [], nc = Math.max(1, cs.length), xi = d.icono ? 46 : M, cw = (W - M - xi) / nc, fs = d.filas || [];
    let s = '';
    if (d.icono) s += icono(d.icono, 24, y0 + 34, null, { s: 34 });
    cs.forEach((c, j) => { s += rot(xi + cw * (j + 0.5), y0 + 18, c, { ancla: 'middle', peso: 700, min: xi + cw * j + 1, max: xi + cw * (j + 1) - 1 }); });
    s += linea(xi + 2, y0 + 26, W - M - 2, y0 + 26, { w: 1.2, op: 0.6 });
    fs.forEach((f, i) => {
      if (!ve(f.desde !== undefined ? f : null, corte)) return;
      const celdas = Array.isArray(f) ? f : f.celdas;
      celdas.forEach((c, j) => { s += rot(xi + cw * (j + 0.5), y0 + 48 + i * 26, c, { ancla: 'middle', min: xi + cw * j + 1, max: xi + cw * (j + 1) - 1 }); });
    });
    return { alto: 32 + fs.length * 26 + 4, svg: obj('tabla', s) };
  }

  const DIB = { balanza, grafica, tanque, olla, cuadrilla, sobres, quesos, tabla };
  const escenasDe = d => (Array.isArray(d.escenas) ? d.escenas : d.escena ? [d] : []);
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota : [{ t: d.nota }]);
  function dibujar(d, e = {}) {
    const corte = e.corte || 0;
    let y = M, s = '';
    if (d.meta) { s += txt(M + 2, y + 16, d.meta, { peso: 700 }); y += 24; }
    for (const es of escenasDe(d)) {
      const f = DIB[es.escena];
      if (!f) continue;
      const r = f(es, y, corte);
      s += r.svg; y += r.alto;
    }
    notasDe(d).forEach(x0 => { const x = norm(x0); if (ve(x, corte)) s += g(x.papel, txt(M + 2, y + 16, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); y += NOTA; });
    return T.svg(W, Math.max(y + M, 40), s, { alt: alt(d) });
  }
  function geometria(d) { return { alto: +dibujar(d).match(/viewBox="0 0 320 ([\d.]+)"/)[1] }; }

  // ---------- Texto alternativo ----------
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t === undefined ? '' : c.t); };
  function altEscena(x) {
    switch (x.escena) {
      case 'balanza': return `La balanza del mercado con papas en el plato; su pantalla marca ${tt((x.pantalla || [])[0])} y ${tt((x.pantalla || [])[1])}${x.pie ? `; ${tt(x.pie)}` : ''}`;
      case 'grafica': return `Una gráfica de ${x.y.nombre || 'y'} contra ${x.x.nombre || 'x'}, con ${(x.lineas || []).length} línea(s) y ${(x.puntos || []).length} punto(s)${(x.puntos || []).filter(p => p.rotulo).map(p => `; punto ${p.rotulo}`).join('')}`;
      case 'tanque': return `El tanque de agua de la azotea${x.capacidad ? ` de ${x.capacidad}` : ''}, con un caño que le echa agua; ${tt(x.caudalTitulo || 'Caudal')}: ${tt(x.caudal)}; ${tt(x.tiempoTitulo || 'Tiempo')}: ${tt(x.tiempo)}`;
      case 'olla': return `La olla común: ${tt(x.rotuloSacos)}; ${tt(x.rotuloPersonas)}; ${tt(x.rotuloDias)}`;
      case 'cuadrilla': return `Aulas del colegio que se pintan y los pintores: ${tt(x.rotuloAulas)}; ${tt(x.rotuloPintores)}; ${tt(x.rotuloHoras)}; ${tt(x.rotuloDias)}`;
      case 'sobres': return `Sobres de un reparto: ${(x.sobres || []).map(z => `${tt(z.titulo)} (${tt(z.indice)}): ${tt(z.monto) || 'sin abrir'}`).join('; ')}${x.total ? `; ${tt(x.total)}` : ''}`;
      case 'quesos': return `Quesos de la misma forma, a escala: ${(x.quesos || []).map(q => tt(q.rotulo)).join('; ')}`;
      case 'tabla': return `Tabla con las columnas ${(x.columnas || []).map(tt).join(', ')}: ${(x.filas || []).map(f => (Array.isArray(f) ? f : f.celdas).map(tt).join(', ')).join('; ')}`;
      default: return '';
    }
  }
  function alt(d) {
    const partes = [];
    if (d.meta) partes.push(d.meta);
    for (const x of escenasDe(d)) partes.push(altEscena(x));
    for (const x of notasDe(d)) partes.push(tt(x));
    return (partes.filter(Boolean).join('. ') || 'Objetos de un problema de magnitudes proporcionales') + '.';
  }

  return { id: 'arit-magnitudes', dibujar, alt, geometria, PAPELES, icono };
});
