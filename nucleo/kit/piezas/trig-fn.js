/*
 * Pieza «trig-fn» (1 dic 2026, Etapa 11): la gráfica de una función trigonométrica con un objeto reconocible a su
 * izquierda, para la teoría de «Funciones trigonométricas» (contenido/teoria/trigonometria/funciones-trigonometricas.js).
 * El objeto y la gráfica comparten la escala vertical: una raya punteada (enlace) lleva la altura del objeto al punto de la
 * gráfica, para que se vea que la gráfica anota algo del objeto. Sin objeto, la gráfica ocupa todo el ancho.
 * Dibujos de prueba (data-prueba): Gerson decide después cuáles reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: la gráfica anota, para cada x, una medida del objeto (la altura de la canastilla, de la
 * válvula o de la mancha de luz; el largo de un corte).
 *
 * Fidelidad: las marcas de π van en su valor real (el largo de una llave es el periodo); el objeto usa la misma escala
 * vertical que la gráfica (salvo el pan, que es un esquema con su propia escala y sin enlace).
 *
 * datos = {
 *   x: { min, max, cada },                 marcas cada π/cada (2: π/2; 4: π/4; 1: π)
 *   y: { min, max, paso, decimales, sinNumeros },   sinNumeros: el eje sin sus números (cuando leerlos ya es la respuesta)
 *   alto: 180,                              alto del plano en px (opcional)
 *   objeto: { tipo, … }                     opcional, uno de:
 *     rueda    rueda de la fortuna: r (radio, en unidades de y), cy (altura del eje), ang (grados de la canastilla P),
 *              suelo (y del suelo; si no, el borde de abajo), tramo: [a, b] en grados (arco del recorrido marcado)
 *     bici     rueda trasera de radio 1 con su válvula P en el ángulo B · ang y su piñón; el plato con su biela (ang) y la
 *              cadena, abajo a la derecha
 *     lampara  lámpara de dos haces que gira ang grados, frente a una pared a 1 de distancia; la mancha a la altura tan
 *     pan      un pan largo de grosor fijo cortado en diagonal: el corte forma ang grados con la vertical (punteada, con el
 *              ángulo en carmín)
 *   enlace: { x, y }                        raya punteada del punto del objeto al punto (x, y) de la gráfica
 *   curvas:   [{ puntos: [[x, y] | null], color, discontinua, rotulo, desde, hasta }]
 *   asintotas:[{ x, desde, hasta }]
 *   rectas:   [{ y, color, rotulo, en, lado, desde, hasta }]   rectas y = k, discontinuas (en: x del rótulo)
 *   periodos: [{ de, a, y, color, rotulo, desde, hasta }]    llave horizontal
 *   franjas:  [{ de, a, eje: 'x' | 'y', color, desde, hasta }]
 *   puntos:   [{ x, y, color, rotulo, abierto, lado, desde, hasta }]
 *   marcas:   [{ x, color, rotulo }]                          marca sobre el eje x (la entrada, en carmín)
 *   alt
 * }
 * Los rótulos de curvas, rectas y puntos se acomodan solos: cada uno prueba sus lados, empezando por el pedido, y se
 * queda con el primero que no pisa otro texto, un punto ni una curva (lección 11 de la Etapa 10).
 * estado = { corte }: se ve lo que tiene desde ≤ corte (y hasta ≥ corte).
 * El dibujo es una función pura de (datos, estado): sin ids, sin azar, sin reloj.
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
  const W = 320, PY0 = 26, ABAJO = 40;
  const n = T.n, rad = g => g * Math.PI / 180;
  const TENUE = 'stroke="currentColor" stroke-opacity="0.4"';

  function geometria(d) {
    const x = d.x || { min: 0, max: 2 * Math.PI }, y = d.y || { min: -1.5, max: 1.5 };
    const ALTO = d.alto || 180, PY1 = PY0 + ALTO;
    const PX0 = d.objeto ? 160 : 40, PX1 = d.objeto ? 306 : 300;
    const X = v => PX0 + (PX1 - PX0) * (v - x.min) / ((x.max - x.min) || 1);
    const Y = v => PY1 - (PY1 - PY0) * (v - y.min) / ((y.max - y.min) || 1);
    const xDe = px => x.min + (px - PX0) * ((x.max - x.min) || 1) / (PX1 - PX0);
    const yDe = py => y.min + (PY1 - py) * ((y.max - y.min) || 1) / (PY1 - PY0);
    const ky = (PY1 - PY0) / ((y.max - y.min) || 1);
    return { x, y, X, Y, xDe, yDe, PX0, PX1, PY0, PY1, ky, xc: 64, alto: PY1 + ABAJO };
  }

  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  function piTexto(k, cada) {
    if (k === 0) return '0';
    const g = mcd(k, cada), nu = k / g, de = cada / g, a = Math.abs(nu);
    return `${nu < 0 ? '−' : ''}${a === 1 ? '' : a}π${de === 1 ? '' : '/' + de}`;
  }

  // ---------- Objetos (a la izquierda, misma escala vertical) ----------
  function rueda(g, o) {
    const R = (o.r || 1) * g.ky, X0 = g.xc, Y0 = g.Y(o.cy || 0), a = rad(o.ang || 0);
    const piso = o.suelo === undefined ? g.PY1 : g.Y(o.suelo);
    // Las patas en A hasta el suelo y la línea del suelo.
    let s = `<path d="M${n(X0 - R * 0.55)} ${n(piso)}L${n(X0)} ${n(Y0)}L${n(X0 + R * 0.55)} ${n(piso)}" fill="none" ${TENUE} stroke-width="3" stroke-linejoin="round"/>`;
    s += `<line x1="${n(X0 - R * 0.85)}" y1="${n(piso)}" x2="${n(X0 + R * 0.85)}" y2="${n(piso)}" stroke="currentColor" stroke-opacity="0.5" stroke-width="2"/>`;
    s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R)}" fill="none" ${TENUE} stroke-width="2.5"/>`;
    for (let k = 0; k < 8; k++) {
      const b = rad(45 * k);
      s += `<line x1="${n(X0)}" y1="${n(Y0)}" x2="${n(X0 + R * Math.cos(b))}" y2="${n(Y0 - R * Math.sin(b))}" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.2"/>`;
      // Las canastillas cuelgan de la rueda (la de P se dibuja aparte, más marcada).
      const cx = X0 + R * Math.cos(b), cy = Y0 - R * Math.sin(b);
      s += `<rect x="${n(cx - 5)}" y="${n(cy)}" width="10" height="8" rx="2" fill="currentColor" fill-opacity="0.12" ${TENUE} stroke-width="1"/>`;
    }
    if (o.tramo) {
      const [p, q] = o.tramo.map(rad), m = Math.max(2, Math.round(Math.abs(q - p) / 0.05));
      let dd = '';
      for (let i = 0; i <= m; i++) { const t = p + (q - p) * i / m; dd += `${i ? 'L' : 'M'}${n(X0 + R * Math.cos(t))} ${n(Y0 - R * Math.sin(t))}`; }
      s += `<path d="${dd}" fill="none" stroke="var(--c-h)" stroke-width="5" stroke-opacity="0.55" stroke-linecap="round"/>`;
    }
    s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="4" fill="currentColor" fill-opacity="0.55"/>`;
    const px = X0 + R * Math.cos(a), py = Y0 - R * Math.sin(a);
    s += `<rect x="${n(px - 7)}" y="${n(py - 1)}" width="14" height="11" rx="3" fill="var(--c-h)" fill-opacity="0.35" stroke="var(--c-h)" stroke-width="1.5"/>`;
    return { svg: s, punto: [px, py] };
  }

  // Una rueda dentada: círculo con dientes cortos alrededor (el plato y el piñón).
  function dentada(cx, cy, r, dientes) {
    let s = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>`;
    for (let k = 0; k < dientes; k++) {
      const b = 2 * Math.PI * k / dientes;
      s += `<line x1="${n(cx + r * Math.cos(b))}" y1="${n(cy - r * Math.sin(b))}" x2="${n(cx + (r + 3) * Math.cos(b))}" y2="${n(cy - (r + 3) * Math.sin(b))}" stroke="currentColor" stroke-opacity="0.6" stroke-width="2"/>`;
    }
    return s;
  }
  // Rótulo chico de una parte del objeto (gris, para no competir con las variables).
  const parte = (x, y, t, ancla = 'middle') => T.rotulo(x, y, t, { ancla, color: undefined, clase: 'kit-parte' }).replace('fill="currentColor"', 'fill="currentColor" fill-opacity="0.7"');

  function bici(g, o) {
    // Lector en frío (1 dic): el plato, el piñón y la cadena no se reconocían. Ahora el plato dentado con su biela y su pedal
    // va abajo a la derecha de la rueda, el piñón dentado en el eje de la rueda (más chico cuanto mayor es B) y la cadena
    // los une, como en una bicicleta de verdad.
    const B = o.B || 1, R = g.ky, X0 = g.xc, Y0 = g.Y(0), a = rad(B * (o.ang || 0));
    let s = `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R)}" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="6"/>`;
    s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R - 5)}" fill="none" ${TENUE} stroke-width="1.5"/>`;
    for (let k = 0; k < 16; k++) { const b = rad(22.5 * k); s += `<line x1="${n(X0)}" y1="${n(Y0)}" x2="${n(X0 + (R - 5) * Math.cos(b))}" y2="${n(Y0 - (R - 5) * Math.sin(b))}" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>`; }
    const rp = 15, rq = rp / B, px0 = 116, py0 = g.PY1 + 18, ap = rad(o.ang || 0);
    // La cadena: las dos rectas que abrazan el plato y el piñón.
    const dx = X0 - px0, dy = Y0 - py0, L = Math.hypot(dx, dy), th = Math.atan2(dy, dx), al = Math.asin((rp - rq) / L);
    for (const sg of [1, -1]) {
      const f = th + sg * (Math.PI / 2 + al);
      s += `<line x1="${n(px0 + rp * Math.cos(f))}" y1="${n(py0 + rp * Math.sin(f))}" x2="${n(X0 + rq * Math.cos(f))}" y2="${n(Y0 + rq * Math.sin(f))}" stroke="currentColor" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="3 2"/>`;
    }
    s += dentada(px0, py0, rp, 16) + dentada(X0, Y0, rq, Math.max(6, Math.round(16 / B)));
    // La biela en el ángulo x (carmín) con su pedal.
    const bx = px0 + (rp + 5) * Math.cos(ap), by = py0 - (rp + 5) * Math.sin(ap);
    s += `<line x1="${px0}" y1="${n(py0)}" x2="${n(bx)}" y2="${n(by)}" stroke="var(--c-h)" stroke-width="3.5" stroke-linecap="round"/>`;
    s += `<rect x="${n(bx - 5)}" y="${n(by - 2.5)}" width="10" height="5" rx="1.5" fill="var(--c-h)"/>`;
    s += parte(px0 - rp - 8, py0 + 5, 'plato', 'end');
    s += `<line x1="${n(X0 + rq + 2)}" y1="${n(Y0 - rq - 2)}" x2="${n(X0 + 22)}" y2="${n(g.PY0 + 12)}" ${TENUE} stroke-width="1"/>` + parte(X0 + 24, g.PY0 + 10, 'piñón', 'start');
    // La válvula P sobre la llanta.
    const vx = X0 + R * Math.cos(a), vy = Y0 - R * Math.sin(a);
    s += `<circle cx="${n(vx)}" cy="${n(vy)}" r="5" fill="currentColor" fill-opacity="0.6"/>`;
    return { svg: s, punto: [vx, vy] };
  }

  function lampara(g, o) {
    // Lector en frío (1 dic): no se reconocía la lámpara y solo se veía un haz. Ahora tiene pie, una cabeza con dos focos
    // (uno a cada lado) y dos haces de luz; el de atrás se corta en el borde, pero siempre se ve un tramo.
    const L = g.ky, X0 = 34, Y0 = g.Y(0), a = rad(o.ang || 0), XW = X0 + L;
    let s = `<line x1="${n(XW)}" y1="${n(g.PY0)}" x2="${n(XW)}" y2="${n(g.PY1)}" stroke="currentColor" stroke-opacity="0.55" stroke-width="5"/>`;
    for (let y = g.PY0 + 6; y < g.PY1 - 4; y += 12) s += `<line x1="${n(XW + 3)}" y1="${n(y)}" x2="${n(XW + 11)}" y2="${n(y - 8)}" ${TENUE} stroke-width="1.5"/>`;
    // El pie de la lámpara, hasta el piso.
    s += `<line x1="${X0}" y1="${n(Y0)}" x2="${X0}" y2="${n(g.PY1)}" stroke="currentColor" stroke-opacity="0.5" stroke-width="3"/>`;
    s += `<line x1="${X0 - 12}" y1="${n(g.PY1)}" x2="${X0 + 12}" y2="${n(g.PY1)}" stroke="currentColor" stroke-opacity="0.5" stroke-width="3" stroke-linecap="round"/>`;
    const ux = Math.cos(a), uy = -Math.sin(a);
    const haz = sg => {
      const dx = sg * ux, dy = sg * uy;
      let t = 2.2 * L;
      if (dx > 1e-6) t = Math.min(t, L / dx);
      if (dx < -1e-6) t = Math.min(t, (X0 - 4) / -dx);
      if (dy < -1e-6) t = Math.min(t, (Y0 - g.PY0 + 6) / -dy);
      if (dy > 1e-6) t = Math.min(t, (g.PY1 - Y0) / dy);
      const ex = X0 + dx * t, ey = Y0 + dy * t, ab = 0.12;
      const px = -dy * Math.tan(ab) * t, py = dx * Math.tan(ab) * t;
      return `<path d="M${n(X0)} ${n(Y0)}L${n(ex + px)} ${n(ey + py)}L${n(ex - px)} ${n(ey - py)}Z" fill="var(--c-o)" fill-opacity="0.16"/>`
        + `<line x1="${n(X0)}" y1="${n(Y0)}" x2="${n(ex)}" y2="${n(ey)}" stroke="var(--c-o)" stroke-opacity="0.5" stroke-width="1.5"/>`;
    };
    s += haz(1) + haz(-1);
    // La cabeza: una cápsula a lo largo del haz, con un foco en cada punta.
    const hx = 11 * ux, hy = 11 * uy;
    s += `<line x1="${n(X0 - hx)}" y1="${n(Y0 - hy)}" x2="${n(X0 + hx)}" y2="${n(Y0 + hy)}" stroke="currentColor" stroke-opacity="0.6" stroke-width="10" stroke-linecap="round"/>`;
    for (const sg of [1, -1]) s += `<circle cx="${n(X0 + sg * hx)}" cy="${n(Y0 + sg * hy)}" r="3" fill="var(--c-o)"/>`;
    s += parte(X0, g.PY1 + 20, 'lámpara') + parte(XW + 8, g.PY0 - 8, 'pared', 'middle');
    const c = Math.cos(a);
    let punto = null;
    if (Math.abs(c) > 1e-9) {
      const yv = Math.tan(a), py = g.Y(yv);
      if (py >= g.PY0 && py <= g.PY1) { punto = [XW, py]; s += `<circle cx="${n(XW)}" cy="${n(py)}" r="7" fill="var(--c-o)" fill-opacity="0.45" stroke="var(--c-o)" stroke-width="1.5"/>`; }
    }
    return { svg: s, punto };
  }

  function pan(g, o) {
    // Esquema sin la escala de la gráfica: un pan de 30 px de grosor, el corte que forma ang con la vertical.
    const yc = (g.PY0 + g.PY1) / 2, h = 30, x0 = 10, x1 = 130, xc = 70, a = rad(o.ang || 0);
    let s = `<rect x="${x0}" y="${n(yc - h / 2)}" width="${x1 - x0}" height="${h}" rx="15" fill="currentColor" fill-opacity="0.1" ${TENUE} stroke-width="2"/>`;
    for (let k = 0; k < 5; k++) s += `<line x1="${n(x0 + 18 + 22 * k)}" y1="${n(yc - h / 2 + 3)}" x2="${n(x0 + 28 + 22 * k)}" y2="${n(yc - h / 2 + 9)}" ${TENUE} stroke-width="1.5"/>`;
    const dx = (h / 2) * Math.tan(a);
    s += `<line x1="${n(xc - dx)}" y1="${n(yc + h / 2)}" x2="${n(xc + dx)}" y2="${n(yc - h / 2)}" stroke="var(--c-i)" stroke-width="3.5" stroke-linecap="round"/>`;
    // La vertical de referencia (punteada) y el ángulo x en carmín, desde la vertical hasta el corte (lector en frío, 1 dic:
    // «respecto de la vertical» no se veía).
    s += `<line x1="${xc}" y1="${n(yc - h / 2 - 12)}" x2="${xc}" y2="${n(yc + h / 2 + 12)}" ${TENUE} stroke-width="1.5" stroke-dasharray="3 3"/>`;
    if (Math.abs(o.ang || 0) > 2) {
      const r = 22, a0v = -Math.PI / 2, a1v = -Math.PI / 2 + a, m = 12;
      let dd = '';
      for (let i = 0; i <= m; i++) { const t = a0v + (a1v - a0v) * i / m; dd += `${i ? 'L' : 'M'}${n(xc + r * Math.cos(t))} ${n(yc + r * Math.sin(t))}`; }
      s += `<path d="${dd}" fill="none" stroke="var(--c-h)" stroke-width="2.5"/>`;
    }
    s += parte(xc, yc + h / 2 + 30, 'vertical');
    // El grosor, con su cota a la izquierda.
    s += `<line x1="${x0 - 4}" y1="${n(yc - h / 2)}" x2="${x0 - 4}" y2="${n(yc + h / 2)}" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>`;
    return { svg: s, punto: null };
  }

  const OBJETOS = { rueda, bici, lampara, pan };
  const NOMBRE = { rueda: 'Una rueda de la fortuna con su canastilla P', bici: 'La rueda trasera de una bicicleta con su válvula P y el pedal',
    lampara: 'Una lámpara de dos haces que gira frente a una pared', pan: 'Un pan largo cortado en diagonal' };

  // ---------- El plano ----------
  function plano(d, g) {
    let s = '', grid = '';
    const cada = (d.x && d.x.cada) || 2, paso = Math.PI / cada, ks = [];
    for (let k = Math.ceil(g.x.min / paso - 1e-9); k * paso <= g.x.max + 1e-9; k++) ks.push(k);
    const py = (d.y && d.y.paso) || 1, ys = [];
    for (let k = Math.ceil(g.y.min / py - 1e-9); k * py <= g.y.max + 1e-9; k++) ys.push(Math.round(k * py * 1e9) / 1e9);
    for (const k of ks) grid += T.linea(g.X(k * paso), g.PY0, g.X(k * paso), g.PY1, { grosor: T.GROSOR.cuadricula, opacidad: 0.18 });
    for (const v of ys) grid += T.linea(g.PX0, g.Y(v), g.PX1, g.Y(v), { grosor: T.GROSOR.cuadricula, opacidad: 0.18 });
    s += `<g class="kit-cuadricula">${grid}</g>`;
    const ceroY = g.Y(Math.min(g.y.max, Math.max(g.y.min, 0)));
    const ejeX = g.x.min <= 0 && g.x.max >= 0 ? g.X(0) : g.PX0;
    s += `<g class="kit-eje">${T.flecha(g.PX0 - 4, ceroY, g.PX1 + 12, ceroY, { grosor: T.GROSOR.contorno })}${T.flecha(ejeX, g.PY1 + 4, ejeX, g.PY0 - 14, { grosor: T.GROSOR.contorno })}</g>`;
    const sep = (g.PX1 - g.PX0) * paso / ((g.x.max - g.x.min) || 1);
    const anchoMax = Math.max(...ks.map(k => T.ancho(piTexto(k, cada), 15))) + 10;   // «−π/2 −π/4» salían pegados
    const salto = [1, 2, 4, 8, 16].find(m => sep * m >= anchoMax) || 32;
    for (const k of ks) if (k % salto === 0 && k !== 0) s += T.rotulo(g.X(k * paso), g.PY1 + 22, piTexto(k, cada), { ancla: 'middle', clase: 'kit-num', min: g.PX0 - 20, tam: 15 });
    const dec = d.y && d.y.decimales !== undefined ? d.y.decimales : 0;
    const sepY = (g.PY1 - g.PY0) * py / ((g.y.max - g.y.min) || 1), saltoY = sepY >= 18 ? 1 : sepY >= 9 ? 2 : 4;
    if (!(d.y && d.y.sinNumeros)) ys.forEach(v => { const k = Math.round(v / py); if (k % saltoY === 0 && Math.abs(v) > 1e-9) s += T.rotulo(g.PX0 - 6, g.Y(v) + 5, Kit.formatear(v, dec), { ancla: 'end', clase: 'kit-num', min: d.objeto ? 128 : 0 }); });
    s += T.rotulo(g.PX1 + 12, ceroY - 10, 'x', { ancla: 'end', peso: 700, color: 'h' });
    return s;
  }

  function camino(g, puntos) {
    const lo = g.y.min, hi = g.y.max;
    let s = '', abierto = false, prev = null;
    const mover = (x, y) => { s += `${abierto ? 'L' : 'M'}${n(g.X(x))} ${n(g.Y(y))}`; abierto = true; };
    for (const p of puntos || []) {
      if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) { prev = null; abierto = false; continue; }
      const dentro = p[1] >= lo && p[1] <= hi;
      if (!prev) { if (dentro) mover(p[0], p[1]); prev = p; continue; }
      const prevDentro = prev[1] >= lo && prev[1] <= hi;
      const corte = lim => prev[0] + (p[0] - prev[0]) * (lim - prev[1]) / (p[1] - prev[1]);
      if (prevDentro && dentro) mover(p[0], p[1]);
      else if (prevDentro && !dentro) { const lim = p[1] > hi ? hi : lo; mover(corte(lim), lim); abierto = false; }
      else if (!prevDentro && dentro) { const lim = prev[1] > hi ? hi : lo; abierto = false; mover(corte(lim), lim); mover(p[0], p[1]); }
      prev = p;
    }
    return s;
  }

  // ---------- Rótulos que se acomodan solos ----------
  // Los ocho lados de siempre y, si ninguno está libre, ocho más alejados (lector en frío, 1 dic: rótulos encimados).
  const LADOS = { n: [0, -12], s: [0, 22], e: [10, 5], o: [-10, 5], ne: [8, -8], no: [-8, -8], se: [8, 20], so: [-8, 20],
    n2: [0, -30], s2: [0, 40], ne2: [8, -26], no2: [-8, -26], se2: [8, 38], so2: [-8, 38], e2: [30, 5], o2: [-30, 5] };
  const pisa = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0;
  const cajasTexto = svg => [...svg.matchAll(/<text[^>]*?x="([-\d.]+)" y="([-\d.]+)"[^>]*?font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)].map(m => {
    const tam = +m[3], peso = /font-weight="700"/.test(m[4]) ? 700 : 400, ancla = (m[4].match(/text-anchor="(\w+)"/) || [])[1] || 'start';
    const w = T.ancho(m[5], tam, peso), x0 = ancla === 'middle' ? +m[1] - w / 2 : ancla === 'end' ? +m[1] - w : +m[1];
    return [x0, +m[2] - 0.72 * tam, x0 + w, +m[2] + 0.18 * tam];
  });
  function cajasCurva(g, puntos) {
    const c = [];
    for (const p of puntos || []) if (p && Number.isFinite(p[1]) && p[1] >= g.y.min && p[1] <= g.y.max) { const x = g.X(p[0]), y = g.Y(p[1]); c.push([x - 2, y - 2, x + 2, y + 2]); }
    return c;
  }
  // Busca el lado de un rótulo: el pedido primero; el primero libre de textos, puntos y curvas; si no, libre de textos.
  function ubicar(texto, X, Y, lado, ocupadas, trazos, H) {
    const w = T.ancho(texto, 16, 700);
    // Margen de 4 px alrededor (lector en frío, 1 dic: «2√3/3» quedaba pegado a «grosor»).
    const caja = l => { const [dx, dy] = LADOS[l], x0 = dx > 0 ? X + dx : dx < 0 ? X + dx - w : X - w / 2, yb = Y + dy; return [x0 - 4, yb - 0.72 * 16 - 3, x0 + w + 4, yb + 0.18 * 16 + 3]; };
    const orden = [lado || 'ne'].concat(Object.keys(LADOS).filter(l => l !== (lado || 'ne')));
    const dentro = c => c[0] >= -2 && c[2] <= W + 2 && c[1] >= -1 && c[3] <= H + 1;
    const libre = (l, t) => { const c = caja(l); return dentro(c) && !ocupadas.some(o => pisa(c, o)) && !(t && trazos.some(o => pisa(c, o))); };
    const ok = orden.find(l => libre(l, true)) || orden.find(l => libre(l, false)) || (lado || 'ne');
    ocupadas.push(caja(ok));
    const [dx, dy] = LADOS[ok];
    return { x: X + dx, y: Y + dy, ancla: dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle', lado: ok };
  }

  function dibujar(d, estado = {}) {
    const g = geometria(d), H = g.alto;
    const corte = Math.max(0, estado.corte || 0);
    const ve = e => (e.desde || 0) <= corte && !(e.hasta < corte);
    const nuevo = e => ((e.desde || 0) === corte && corte > 0 ? ' kit-nuevo' : '');
    let fondo = '', s = '';
    for (const b of d.franjas || []) if (ve(b)) {
      let x1 = g.PX0, x2 = g.PX1, y1 = g.PY0, y2 = g.PY1;
      if (b.eje === 'y') { y1 = g.Y(Math.min(g.y.max, Math.max(b.de, b.a))); y2 = g.Y(Math.max(g.y.min, Math.min(b.de, b.a))); }
      else { x1 = g.X(Math.max(g.x.min, Math.min(b.de, b.a))); x2 = g.X(Math.min(g.x.max, Math.max(b.de, b.a))); }
      fondo += `<rect class="kit-aparece${nuevo(b)}" x="${n(x1)}" y="${n(y1)}" width="${n(Math.max(0, x2 - x1))}" height="${n(Math.max(0, y2 - y1))}" fill="${T.color(b.color)}" fill-opacity="0.13"/>`;
    }
    const o = d.objeto, obj = o && OBJETOS[o.tipo] ? OBJETOS[o.tipo](g, o) : null;
    if (obj) fondo += `<g class="kit-objeto" data-objeto="${o.tipo}" data-prueba="si">${obj.svg}</g>`;
    fondo += plano(d, g);
    for (const a of d.asintotas || []) if (ve(a) && a.x >= g.x.min && a.x <= g.x.max) s += T.linea(g.X(a.x), g.PY0, g.X(a.x), g.PY1, { grosor: T.GROSOR.contorno, discontinua: true, opacidad: 0.7, clase: 'kit-aparece' + nuevo(a) });
    const rotulos = [];   // { texto, X, Y, lado, color, cls, prio }
    for (const r of d.rectas || []) if (ve(r) && r.y >= g.y.min && r.y <= g.y.max) {
      s += T.linea(g.PX0, g.Y(r.y), g.PX1, g.Y(r.y), { color: r.color, grosor: T.GROSOR.contorno, discontinua: true, clase: 'kit-aparece' + nuevo(r) });
      if (r.rotulo) rotulos.push({ texto: r.rotulo, X: r.en !== undefined ? g.X(r.en) : g.PX1 - 4, Y: g.Y(r.y), lado: r.lado || 'no', color: r.color, cls: nuevo(r) });
    }
    const trazos = [];
    for (const c of d.curvas || []) if (ve(c)) {
      const p = camino(g, c.puntos);
      const col = c.color === undefined ? 'o' : c.color;
      if (p) s += `<path class="kit-aparece${nuevo(c)}" d="${p}" fill="none" stroke="${T.color(col)}" stroke-width="${T.GROSOR.variable}" stroke-linecap="round" stroke-linejoin="round"${c.discontinua ? ' stroke-dasharray="6 4"' : ''}/>`;
      trazos.push(...cajasCurva(g, c.puntos));
      if (c.rotulo) {
        const u = c.en || [...(c.puntos || [])].reverse().find(q => q && Number.isFinite(q[1]) && q[1] >= g.y.min && q[1] <= g.y.max);
        if (u) rotulos.push({ texto: c.rotulo, X: g.X(u[0]), Y: g.Y(u[1]), lado: c.lado, color: col, cls: nuevo(c) });
      }
    }
    for (const p of d.periodos || []) if (ve(p)) s += `<g class="kit-aparece${nuevo(p)}">${T.cota(g.X(p.de), g.X(p.a), g.Y(p.y), { texto: p.rotulo, color: p.color, peso: 700, lado: p.lado })}</g>`;
    const marcaRot = [];   // el rótulo de la marca de x va primero: su lugar es bajo el eje
    for (const m of d.marcas || []) if (ve(m) && m.x >= g.x.min - 1e-9 && m.x <= g.x.max + 1e-9) {
      const X = g.X(m.x), Y0 = g.Y(Math.min(g.y.max, Math.max(g.y.min, 0)));
      s += `<path class="kit-aparece${nuevo(m)}" d="M${n(X)} ${n(Y0 + 2)}L${n(X - 6)} ${n(Y0 + 12)}L${n(X + 6)} ${n(Y0 + 12)}Z" fill="${T.color(m.color || 'h')}"/>`;
      if (m.rotulo) marcaRot.push({ texto: m.rotulo, X, Y: Y0 + 8, lado: 's', color: m.color || 'h', cls: nuevo(m) });
    }
    if (d.enlace && obj && obj.punto && ve(d.enlace)) {
      const [ox, oy] = obj.punto, gx = g.X(d.enlace.x), gy = g.Y(d.enlace.y);
      if (gy >= g.PY0 - 1 && gy <= g.PY1 + 1) s += `<line x1="${n(ox)}" y1="${n(oy)}" x2="${n(gx)}" y2="${n(gy)}" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="3 4"/>`;
    }
    const discos = [];
    for (const p of d.puntos || []) if (ve(p) && p.y >= g.y.min && p.y <= g.y.max && p.x >= g.x.min - 1e-9 && p.x <= g.x.max + 1e-9) {
      const col = T.color(p.color), X = g.X(p.x), Y = g.Y(p.y);
      s += `<circle class="kit-aparece${nuevo(p)}" cx="${n(X)}" cy="${n(Y)}" r="5" fill="${p.abierto ? 'var(--card)' : col}" stroke="${col}" stroke-width="2.5"/>`;
      discos.push([X - 6, Y - 6, X + 6, Y + 6]);
      if (p.rotulo) rotulos.unshift({ texto: p.rotulo, X, Y, lado: p.lado, color: p.color, cls: nuevo(p) });
    }
    // Los rótulos, al final: cada uno se ubica donde no pisa lo ya dibujado.
    rotulos.unshift(...marcaRot);
    const base = fondo + s;
    const ocupadas = cajasTexto(base).map(c => [c[0] - 2, c[1] - 2, c[2] + 2, c[3] + 2]).concat(discos);
    let txt = '';
    for (const r of rotulos) {
      const u = ubicar(r.texto, r.X, r.Y, r.lado, ocupadas, trazos, H);
      txt += T.rotulo(u.x, u.y, r.texto, { color: r.color, peso: 700, ancla: u.ancla, clase: 'kit-aparece' + r.cls });
    }
    return T.svg(W, H, base + txt, { alt: alt(d) });
  }

  function alt(d) {
    if (d.alt) return d.alt;
    const o = d.objeto && NOMBRE[d.objeto.tipo] ? NOMBRE[d.objeto.tipo] + ' y su gráfica' : 'Gráfica con el eje x en radianes';
    const partes = [...(d.curvas || []), ...(d.periodos || []), ...(d.puntos || [])].filter(e => e.rotulo).map(e => e.rotulo);
    return `${o}${partes.length ? ': ' + partes.join('; ') : ''}`;
  }

  return { id: 'trig-fn', dibujar, alt, geometria, piTexto, OBJETOS: Object.keys(OBJETOS) };
});
