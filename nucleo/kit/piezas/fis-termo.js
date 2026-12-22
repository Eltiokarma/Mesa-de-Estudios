/*
 * Pieza «fis-termo» (física, docs/teoria.md): los objetos de la unidad «Termodinámica» (fisica.termodinamica), rehecha en
 * la etapa 14 (docs/etapa14/propuesta-fisica.md §2). Dibujos de prueba (data-prueba): Gerson decide después cuáles
 * reemplaza.
 *
 * Escenas (datos.escena):
 *   'cilindro' un cilindro de vidrio con gas y su pistón (con pesa, traba, funda aislante u hornilla debajo, a elección),
 *              sus lecturas arriba (P naranja, T carmín) y, a la derecha, un panel: el diagrama P–V o las barras Q, W y ΔU.
 *   'dos'      dos cilindros lado a lado, cada uno con sus lecturas, su título y su texto de abajo.
 *   'pv'       el diagrama P–V a todo el ancho: caminos con flechas, áreas (el trabajo) y puntos con sus guías.
 *   'motor'    un motor térmico entre una caldera (foco caliente) y el aire (foco frío), o una refrigeradora entre su
 *              interior y la cocina, con las flechas de Q_cal, W y Q_frío de ancho proporcional a su valor.
 *
 * Colores (los de la unidad): P naranja (el eje P, su lectura), V turquesa (el eje V, su lectura), T carmín (la lectura del
 * termómetro, las temperaturas de los focos), Q violeta (la flecha y la barra del calor). W, U, ΔU y las áreas del trabajo
 * en tinta (currentColor). Solo var(--c-*) y currentColor. Ancho 320, alto fijo 230. Los rótulos llevan un halo.
 *
 * Afirmación de la figura: el alto del gas es proporcional a su volumen (V / Vmax de la columna); en el diagrama P–V cada
 * punto está en su P y su V a escala, y el área sombreada es la que queda bajo el camino (o la encerrada); las barras
 * comparten escala (su alto es proporcional a su valor, con signo); en el motor, el ancho de cada flecha es proporcional a
 * la energía que lleva. La pieza no calcula física: dibuja lo que le dan (los números los pone la teoría, regla 1).
 *
 * Rótulos: un solo <text> por rótulo; «_{…}» baja a subíndice con un tspan (dy). Cada rótulo anota su caja y cada objeto
 * su forma (cajas(datos, estado)) para la prueba de encuadre y de choques.
 *
 * datos comunes: { escena, textos?: [{ x, y, t, ancla, color, peso, tam }], alt? }; para «Mira», datos = { pasos: [datos…] }
 *   con estado = { paso }.
 *  cilindro: { cil, panel? }
 *    cil = { V, Vmax? (6), pesa?: true, traba?: true, funda?: true, fuego?: true, P?: texto, T?: texto,
 *            Q?: { texto, sale?: true }, W?: { texto, baja?: true }, titulo?, abajo? }   (abajo y Q no van juntos: comparten renglón)
 *    panel = { tipo: 'pv', …pv } | { tipo: 'barras', barras: [{ rotulo, valor, texto, color?, tenue? }], max, nota? }
 *            (barras: color 'f' es Q, violeta; sin color es W, bloque macizo de tinta; `tenue` es ΔU, bloque hueco y rayado)
 *  dos:      { cils: [cil, cil] }
 *  pv:       { x: { max, paso }, y: { max, paso }, caminos: [{ puntos: [[V, P]…], flechas?, punteado?, rotulo?, en?: [V, P] }],
 *              areas: [{ puntos, cerrada?, negativa?, rotulo?, en?: [V, P] }], puntos: [{ V, P, rotulo?, guias?, abierto? }],
 *              curvas?: [{ puntos, rotulo?, en? }] }   (curvas: líneas finas punteadas, como una isoterma)
 *  motor:    { modo?: 'motor' | 'refri', qcal, w, qfrio (números para el ancho), max?, tcal?, tfrio?, focoCal?, focoFrio?,
 *              textoQcal?, textoW?, textoQfrio? }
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
  const W = 320, ALTO = 230;
  const n = T.n, esc = T.esc;
  const fmt = x => Kit.formatear(x, 2);

  // ---- Rótulos y cajas ----
  function txt(ctx, x, y, s, o = {}) {
    const tam = o.tam || 14, peso = o.peso || 600, ancla = o.ancla || 'start';
    const plano = String(s).replace(/_\{([^}]*)\}/g, '$1');
    const w = T.ancho(plano, tam, peso) * 0.97;
    const xx = T.encajar(x, plano, ancla, { tam, peso, min: o.min === undefined ? 5 : o.min, max: o.max === undefined ? W - 5 : o.max });
    const izq = ancla === 'middle' ? xx - w / 2 : ancla === 'end' ? xx - w : xx;
    ctx.cajas.push({ x0: izq, x1: izq + w, y0: y - tam * 0.78, y1: y + (/_\{/.test(s) ? 5 : tam * 0.22), t: plano });
    const partes = [];
    let resto = String(s), m;
    while ((m = resto.match(/_\{([^}]*)\}/))) {
      partes.push(esc(resto.slice(0, m.index)));
      partes.push(`<tspan dy="4" font-size="${Math.round(tam * 0.72)}">${esc(m[1])}</tspan><tspan dy="-4">​</tspan>`);
      resto = resto.slice(m.index + m[0].length);
    }
    partes.push(esc(resto));
    return `<text class="kit-txt" x="${n(xx)}" y="${n(y)}" fill="${T.color(o.color)}" stroke="var(--card)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" font-size="${tam}"${peso !== 400 ? ` font-weight="${peso}"` : ''}${ancla !== 'start' ? ` text-anchor="${ancla}"` : ''} style="font-variant-numeric:tabular-nums">${partes.join('')}</text>`;
  }
  const marca = (ctx, x0, y0, x1, y1) => { ctx.formas.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1) }); };
  const poli = (pts, o = {}) => `<path d="M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${o.cerrar ? 'Z' : ''}" fill="${o.relleno || 'none'}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''} stroke="${o.trazo || (o.relleno && !o.borde ? 'none' : 'currentColor')}" stroke-width="${o.g || 2}" stroke-linejoin="round" stroke-linecap="round"${o.punteada ? ' stroke-dasharray="5 4"' : ''}/>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}"${o.rx ? ` rx="${o.rx}"` : ''} fill="${o.relleno || 'none'}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''} stroke="${o.trazo || 'currentColor'}" stroke-width="${o.g === undefined ? 2 : o.g}"${o.punteada ? ' stroke-dasharray="5 4"' : ''}/>`;

  // ---------------- Cilindro con gas y pistón ----------------
  // El gas ocupa una columna de alto proporcional a V / Vmax (H = 96 px para Vmax). Pistón de 10 px; la pesa, encima.
  const H = 96, PARTICULAS = 12;
  function cilindro(ctx, c, cx, yB) {
    const w = 60, x0 = cx - w / 2, x1 = cx + w / 2, Vmax = c.Vmax || 6;
    const h = Math.max(8, H * Math.max(0, Math.min(1, (c.V || 0) / Vmax)));
    const yP = yB - h, yTop = yB - H - 12;
    let s = `<g data-prueba="cilindro">`;
    // Gas: relleno tenue y partículas repartidas por todo el gas (no son su tamaño ni su número reales). Siempre las mismas
    // 12 (3 filas de 4): la misma cantidad de gas se dibuja con el mismo número de partículas, en 2 L o en 6 L (auditoría
    // del 3 dic: con una grilla de densidad fija, el cilindro de 6 L de la Predice 1 tenía el triple de partículas).
    s += rect(x0 + 2, yP, w - 4, h - 1, { relleno: 'currentColor', op: 0.07, g: 0 });
    const filas = PARTICULAS / 4, cols = 4, paso = (h - 6) / filas;
    for (let i = 0; i < filas; i++) for (let j = 0; j < cols; j++) {
      const px = x0 + 21 + j * ((w - 30) / (cols - 1)) + ((i % 2) ? 3 : -2), py = yB - 3 - paso * (i + 0.5);
      s += `<circle data-particula="1" cx="${n(px)}" cy="${n(py)}" r="2.2" fill="currentColor" fill-opacity="0.55"/>`;
    }
    // Paredes y fondo de vidrio.
    s += poli([[x0, yTop], [x0, yB], [x1, yB], [x1, yTop]], { g: 2.5 });
    marca(ctx, x0, yTop, x1, yB);
    // Pistón con su vástago corto.
    s += rect(x0 + 2, yP - 10, w - 4, 10, { rx: 2, relleno: 'currentColor', op: 0.45, g: 1.5 });
    let yArriba = yP - 10;
    if (c.pesa) {
      s += `<g data-prueba="pesa">${rect(cx - 17, yP - 28, 34, 18, { rx: 3, relleno: 'currentColor', op: 0.7, g: 1.5 })}</g>`;
      yArriba = yP - 28;
    }
    marca(ctx, x0, yArriba, x1, yB);
    if (c.traba) {
      // Dos topes que salen de las paredes justo encima del pistón: el volumen no puede cambiar.
      const yt = yArriba - 3;
      s += `<g data-prueba="traba">${poli([[x0, yt - 9], [x0 + 14, yt - 3], [x0, yt + 3]], { cerrar: true, relleno: 'currentColor', borde: true, g: 1.5 })}${poli([[x1, yt - 9], [x1 - 14, yt - 3], [x1, yt + 3]], { cerrar: true, relleno: 'currentColor', borde: true, g: 1.5 })}</g>`;
      marca(ctx, x0, yt - 9, x1, yt + 3);
    }
    if (c.funda) {
      // Funda aislante: una capa gruesa rayada alrededor de las paredes y el fondo.
      let f = `<g data-prueba="funda">${poli([[x0 - 9, yTop + 4], [x0 - 9, yB + 9], [x1 + 9, yB + 9], [x1 + 9, yTop + 4]], { g: 1.5 })}`;
      for (let y = yTop + 10; y < yB + 6; y += 9) f += T.linea(x0 - 8, y + 5, x0 - 2, y - 1, { grosor: 1.2, opacidad: 0.6 }) + T.linea(x1 + 2, y + 5, x1 + 8, y - 1, { grosor: 1.2, opacidad: 0.6 });
      for (let x = x0 - 4; x < x1 + 6; x += 9) f += T.linea(x, yB + 8, x + 6, yB + 2, { grosor: 1.2, opacidad: 0.6 });
      s += f + '</g>';
      marca(ctx, x0 - 9, yTop + 4, x1 + 9, yB + 9);
    }
    // Termómetro metido en el gas (bulbo carmín) y manómetro en la pared derecha.
    const hTer = Math.max(10, Math.min(40, h - 10));
    s += `<g data-prueba="termometro">${rect(x0 + 8, yB - 6 - hTer, 5, hTer, { rx: 2.5, relleno: 'var(--card)', g: 1.2 })}<circle cx="${n(x0 + 10.5)}" cy="${n(yB - 7)}" r="4" fill="var(--c-h)" stroke="currentColor" stroke-width="1.2"/></g>`;
    const gx = x1 + 15, gy = yB - 22;
    s += `<g data-prueba="manometro">${T.linea(x1, gy, gx - 9, gy, { grosor: 2 })}<circle cx="${n(gx)}" cy="${n(gy)}" r="9" fill="var(--card)" stroke="currentColor" stroke-width="1.8"/>${T.linea(gx, gy, gx + 5, gy - 5, { grosor: 1.8, color: 'o' })}</g>`;
    marca(ctx, gx - 9, gy - 9, gx + 9, gy + 9);
    s += '</g>';
    if (c.fuego) {
      s += '<g data-prueba="hornilla">' + rect(cx - 38, yB + 18, 76, 7, { rx: 3, relleno: 'currentColor', op: 0.35 });
      for (const dx of [-22, -7, 8, 23]) s += `<path d="M${n(cx + dx)} ${n(yB + 17)}q-5 -7 0 -14q5 7 0 14Z" fill="var(--c-o)" fill-opacity="0.75" stroke="var(--c-o)" stroke-width="1"/>`;
      s += '</g>';
      marca(ctx, cx - 38, yB + 3, cx + 38, yB + 25);
    }
    // Flechas de calor (violeta, por abajo a la izquierda) y de trabajo (tinta, encima del pistón).
    if (c.Q) {
      // La flecha del calor sube (entra) o baja (sale) por la izquierda del fondo; su texto, debajo de su pie.
      const xq = x0 - 13, ya = 211, yb = yB - 30;
      s += T.flecha(xq, c.Q.sale ? yb : ya, xq, c.Q.sale ? ya : yb, { color: 'f', grosor: 3 });
      marca(ctx, xq - 6, yb, xq + 6, ya);
      s += txt(ctx, xq - 6, 223, c.Q.texto, { color: 'f', tam: 13 });
    }
    if (c.W) {
      const ya = yArriba - 4, yb = yArriba - 22;
      s += T.flecha(cx, c.W.baja ? yb : ya, cx, c.W.baja ? ya : yb, { grosor: 2.5 });
      marca(ctx, cx - 6, yb, cx + 6, ya);
      s += txt(ctx, cx, yb - 6, c.W.texto, { ancla: 'middle', tam: 13 });
    }
    return { s, x0, x1, yTop, yArriba };
  }
  // Lecturas arriba del cilindro: P (naranja) y T (carmín), en dos renglones (T sube al primero si no hay P).
  function lecturas(ctx, c, cx, max) {
    let s = '';
    const min = Math.max(5, cx - 72), lim = { min, max };
    if (c.titulo) s += txt(ctx, cx, 16, c.titulo, Object.assign({ ancla: 'middle', tam: 14, peso: 400 }, lim));
    const y0 = c.titulo ? 36 : 18;
    if (c.P) s += txt(ctx, cx, y0, c.P, Object.assign({ ancla: 'middle', color: 'o', tam: 14 }, lim));
    if (c.T) s += txt(ctx, cx, c.P ? y0 + 18 : y0, c.T, Object.assign({ ancla: 'middle', color: 'h', tam: 14 }, lim));
    return s;
  }

  // ---------------- Diagrama P–V ----------------
  // caja = { x0, x1, y0, y1 }: el rectángulo del plano (sin rótulos). Ejes: V turquesa abajo, P naranja a la izquierda.
  function pv(ctx, d, caja, chico) {
    const ex = d.x || { max: 8, paso: 2 }, ey = d.y || { max: 400, paso: 100 };
    const X = v => caja.x0 + (caja.x1 - caja.x0) * v / ex.max, Y = p => caja.y1 - (caja.y1 - caja.y0) * p / ey.max;
    const tam = chico ? 12 : 13;
    let s = '<g data-prueba="pv">';
    // Cuadrícula tenue y ejes.
    for (let v = ex.paso; v <= ex.max + 1e-9; v += ex.paso) s += T.linea(X(v), caja.y0, X(v), caja.y1, { grosor: 1, opacidad: 0.12 });
    for (let p = ey.paso; p <= ey.max + 1e-9; p += ey.paso) s += T.linea(caja.x0, Y(p), caja.x1, Y(p), { grosor: 1, opacidad: 0.12 });
    s += T.flecha(caja.x0, caja.y1, caja.x1 + 8, caja.y1, { grosor: 1.6, color: 'i' }) + T.flecha(caja.x0, caja.y1, caja.x0, caja.y0 - 8, { grosor: 1.6, color: 'o' });
    marca(ctx, caja.x0, caja.y0 - 8, caja.x1 + 8, caja.y1);
    s += '</g>';
    s += txt(ctx, caja.x0 + 6, caja.y0 - 4, `P (${ey.unidad || 'kPa'})`, { color: 'o', tam, peso: 600 });
    s += txt(ctx, caja.x1 + 6, caja.y1 + 17, `V (${ex.unidad || 'L'})`, { ancla: 'end', color: 'i', tam, peso: 600 });
    // Números de los ejes (cada paso, o cada dos si el plano es chico); ninguno debajo del rótulo «V (L)».
    const cadaX = ex.cada || (chico ? 2 : 1), cadaY = ey.cada || (chico ? 2 : 1);
    let k = 0;
    for (let v = ex.paso; v < ex.max - 1e-9; v += ex.paso) { k++; if (k % cadaX === 0 && X(v) < caja.x1 - 30) s += txt(ctx, X(v), caja.y1 + 15, fmt(v), { ancla: 'middle', tam: 12, peso: 400 }); }
    k = 0;
    for (let p = ey.paso; p < ey.max - 1e-9; p += ey.paso) { k++; if (k % cadaY === 0) s += txt(ctx, caja.x0 - 4, Y(p) + 4, fmt(p), { ancla: 'end', tam: 12, peso: 400, min: 2 }); }
    // Áreas (el trabajo): bajo el camino hasta el eje V, o encerradas. Una compresión, rayada y punteada.
    for (const a of d.areas || []) {
      const pts = a.cerrada ? a.puntos : [[a.puntos[0][0], 0], ...a.puntos, [a.puntos[a.puntos.length - 1][0], 0]];
      const pp = pts.map(([v, p]) => [X(v), Y(p)]);
      s += `<g data-prueba="area">${poli(pp, { cerrar: true, relleno: 'currentColor', op: a.negativa ? 0.08 : 0.18, borde: true, g: 1, trazo: 'currentColor', punteada: !!a.negativa })}</g>`;
      if (a.rotulo) {
        const [cv, cp] = a.en || [(Math.min(...a.puntos.map(q => q[0])) + Math.max(...a.puntos.map(q => q[0]))) / 2, Math.min(...a.puntos.map(q => q[1])) / 2];
        s += txt(ctx, X(cv), Y(cp) + 5, a.rotulo, { ancla: 'middle', tam, peso: 700 });
      }
    }
    for (const cu of d.curvas || []) {
      s += poli(cu.puntos.map(([v, p]) => [X(v), Y(p)]), { g: 1.4, punteada: true, trazo: 'var(--c-h)' });
      if (cu.rotulo) { const [v, p] = cu.en || cu.puntos[cu.puntos.length - 1]; s += txt(ctx, X(v), Y(p) - 6, cu.rotulo, { ancla: 'end', color: 'h', tam: 12 }); }
    }
    for (const cm of d.caminos || []) {
      const pp = cm.puntos.map(([v, p]) => [X(v), Y(p)]);
      s += poli(pp, { g: 2.5, punteada: !!cm.punteado });
      // Una flecha a la mitad de cada tramo largo. En un ciclo chico (auditoría del 3 dic: el rectángulo de 2 a 4 L del juego
      // del ciclo), las puntas de los tramos cortos se pisaban en las esquinas: van solo en los tramos de 40 o más, o en
      // el más largo si ninguno llega.
      const largos = pp.slice(1).map((b, i) => Math.hypot(b[0] - pp[i][0], b[1] - pp[i][1]));
      const umbral = Math.max(18, Math.min(40, Math.max(0, ...largos)));
      if (cm.flechas !== false) for (let i = 1; i < pp.length; i++) {
        const [a, b] = [pp[i - 1], pp[i]], L = largos[i - 1];
        if (L < umbral) continue;
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        s += T.flecha(mx - ux * 6, my - uy * 6, mx + ux * 6, my + uy * 6, { grosor: 2 });
      }
      if (cm.rotulo) { const [v, p] = cm.en || cm.puntos[Math.floor(cm.puntos.length / 2)]; s += txt(ctx, X(v), Y(p) - 7, cm.rotulo, { ancla: 'middle', tam }); }
    }
    for (const q of d.puntos || []) {
      if (q.guias) {
        s += T.linea(X(q.V), Y(q.P), X(q.V), caja.y1, { grosor: 1.2, discontinua: true, color: 'i' }) + T.linea(caja.x0, Y(q.P), X(q.V), Y(q.P), { grosor: 1.2, discontinua: true, color: 'o' });
      }
      s += `<circle cx="${n(X(q.V))}" cy="${n(Y(q.P))}" r="${chico ? 4 : 4.5}" fill="${q.abierto ? 'var(--card)' : 'currentColor'}" stroke="currentColor" stroke-width="2"/>`;
      marca(ctx, X(q.V) - 5, Y(q.P) - 5, X(q.V) + 5, Y(q.P) + 5);
      if (q.rotulo) {
        const dx = q.lado === 'izq' ? -8 : 8;
        s += txt(ctx, X(q.V) + dx, Y(q.P) + (q.abajo ? 16 : -7), q.rotulo, { ancla: q.lado === 'izq' ? 'end' : 'start', tam, peso: 700 });
      }
    }
    return s;
  }

  // ---------------- Barras Q, W y ΔU ----------------
  // Comparten escala: alto = 70 px · |valor| / max. Q violeta; W y ΔU en tinta, sin color propio (regla de la unidad), y
  // separados por la forma (auditoría del laboratorio, 22 dic): W es un bloque macizo y ΔU, un bloque hueco con rayas.
  // Antes ΔU era «la misma tinta más tenue», y en tema oscuro se confundía con W y con el violeta de Q.
  function rayas(x, y, w, h) {
    let s = '';
    // Rayas a 45°, una cada 6 px, recortadas a la barra: salen del borde de abajo hacia arriba y a la izquierda.
    for (let d = 6; d < w + h; d += 6) {
      const s0 = Math.max(0, d - w), s1 = Math.min(d, h);
      if (s1 - s0 > 0.5) s += T.linea(x + d - s0, y + h - s0, x + d - s1, y + h - s1, { grosor: 1.3 });
    }
    return `<g data-prueba="rayas">${s}</g>`;
  }
  function barras(ctx, d, caja) {
    const bs = (d.barras || []).slice(0, 3), max = d.max || Math.max(1, ...bs.map(b => Math.abs(b.valor || 0)));
    const conSub = bs.some(b => b.sub), y0 = caja.y0 + (conSub ? 100 : 112), esc_ = (conSub ? 62 : 70) / max, paso = (caja.x1 - caja.x0) / bs.length;
    let s = '<g data-prueba="barras">' + T.linea(caja.x0, y0, caja.x1, y0, { grosor: 1.5 }) + '</g>';
    marca(ctx, caja.x0, y0 - 1, caja.x1, y0 + 1);
    if (d.nota) s += txt(ctx, (caja.x0 + caja.x1) / 2, caja.y0 + 12, d.nota, { ancla: 'middle', tam: 12, peso: 400, min: caja.x0 - 4 });
    bs.forEach((b, i) => {
      const cx = caja.x0 + paso * (i + 0.5), hh = Math.abs(b.valor || 0) * esc_, arriba = (b.valor || 0) >= 0;
      const col = b.color === 'f' ? 'var(--c-f)' : 'currentColor';
      if (hh > 0.5) {
        const yb = arriba ? y0 - hh : y0;
        s += rect(cx - 13, yb, 26, hh, { rx: 3, relleno: b.tenue ? 'none' : col, op: b.tenue ? undefined : b.color === 'f' ? 0.3 : 0.9, trazo: col, g: 1.6 });
        if (b.tenue) s += rayas(cx - 13, yb, 26, hh);
      }
      marca(ctx, cx - 13, arriba ? y0 - hh : y0, cx + 13, arriba ? y0 : y0 + hh);
      const yt = arriba ? y0 - hh - 6 : y0 + hh + 15;
      if (b.texto) s += txt(ctx, cx, yt, b.texto, { ancla: 'middle', tam: 13, color: b.color, min: caja.x0 - 6, max: W - 5 });
      // «entra» o «sale», debajo de la letra (lector en frío, 3 dic): la misma barra hacia arriba es «entra» para Q y
      // «sale» para W.
      s += txt(ctx, cx, conSub ? caja.y1 - 12 : caja.y1, b.rotulo, { ancla: 'middle', tam: 14, color: b.color, peso: 700 });
      if (b.sub) s += txt(ctx, cx, caja.y1 + 2, b.sub, { ancla: 'middle', tam: 11, color: b.color, peso: 400 });
    });
    return s;
  }

  function panel(ctx, p, caja) {
    if (!p) return '';
    if (p.tipo === 'barras') return barras(ctx, p, caja);
    return pv(ctx, p, { x0: caja.x0 + 24, x1: caja.x1 - 12, y0: caja.y0 + 22, y1: caja.y1 - 22 }, true);
  }

  function escenaCilindro(ctx, d) {
    const c = d.cil || { V: 3 };
    const conPanel = !!d.panel, cx = conPanel ? 70 : 160;
    const yB = c.fuego ? 182 : 204;
    const r = cilindro(ctx, c, cx, yB);
    let s = r.s + lecturas(ctx, c, cx, conPanel ? 150 : W - 5);
    if (c.abajo) s += txt(ctx, cx, 222, c.abajo, { ancla: 'middle', tam: 13, peso: 400, max: conPanel ? 150 : W - 5 });
    if (conPanel) s += panel(ctx, d.panel, { x0: 162, x1: 308, y0: 8, y1: 216 });
    return s;
  }
  function escenaDos(ctx, d) {
    const cs = (d.cils || [{ V: 2 }, { V: 4 }]).slice(0, 2);
    let s = '';
    cs.forEach((c, i) => {
      const cx = 82 + i * 156, yB = c.fuego ? 182 : 204;
      s += cilindro(ctx, c, cx, yB).s + lecturas(ctx, c, cx, i ? W - 5 : 158);
      if (c.abajo) s += txt(ctx, cx, 222, c.abajo, { ancla: 'middle', tam: 13, peso: 400, min: i ? 162 : 5, max: i ? W - 5 : 158 });
    });
    return s;
  }
  function escenaPv(ctx, d) {
    return pv(ctx, d, { x0: 52, x1: 296, y0: 30, y1: 196 }, false);
  }

  // ---------------- Motor térmico y refrigeradora ----------------
  // Caldera arriba (foco caliente), aire abajo (foco frío); el motor en medio con su volante. Ancho de cada flecha:
  // 4 + 16 · valor / max (proporcional a la energía que lleva). En la refrigeradora las flechas van al revés y W entra.
  function banda(ctx, x1, y1, x2, y2, ancho, color) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, px = -uy, py = ux, a = ancho / 2, cab = Math.min(14, L * 0.45);
    const bx = x2 - ux * cab, by = y2 - uy * cab;
    const pts = [[x1 + px * a, y1 + py * a], [bx + px * a, by + py * a], [bx + px * (a + 6), by + py * (a + 6)], [x2, y2], [bx - px * (a + 6), by - py * (a + 6)], [bx - px * a, by - py * a], [x1 - px * a, y1 - py * a]];
    marca(ctx, Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1])));
    return poli(pts, { cerrar: true, relleno: color, op: 0.35, borde: true, trazo: color, g: 1.6 });
  }
  function escenaMotor(ctx, d) {
    const refri = d.modo === 'refri', max = d.max || Math.max(1, d.qcal || 0, d.w || 0, d.qfrio || 0);
    const ancho = v => 4 + 16 * Math.max(0, v || 0) / max;
    const cx = 120, cy = 116, R = 26;
    let s = '';
    // Focos: caja de la caldera (con llamas) o de la cocina, y caja del aire (o del interior de la refrigeradora).
    s += `<g data-prueba="foco-caliente">${rect(28, 6, 184, 44, { rx: 8, relleno: 'var(--c-h)', op: 0.1, trazo: 'var(--c-h)' })}`;
    if (!refri) for (const dx of [40, 54]) s += `<path d="M${dx} 42q-6 -9 0 -18q6 9 0 18Z" fill="var(--c-o)" fill-opacity="0.75" stroke="var(--c-o)" stroke-width="1"/>`;
    s += '</g>';
    marca(ctx, 28, 6, 212, 50);
    s += txt(ctx, refri ? 120 : 132, 22, d.focoCal || (refri ? 'la cocina' : 'caldera'), { ancla: 'middle', tam: 13, peso: 400 });
    if (d.tcal) s += txt(ctx, refri ? 120 : 132, 40, d.tcal, { ancla: 'middle', color: 'h', tam: 13 });
    s += `<g data-prueba="foco-frio">${rect(28, 182, 184, 42, { rx: 8, relleno: 'var(--c-i)', op: 0.08, trazo: 'currentColor' })}</g>`;
    marca(ctx, 28, 182, 212, 224);
    s += txt(ctx, 120, 199, d.focoFrio || (refri ? 'interior de la refrigeradora' : 'aire de afuera'), { ancla: 'middle', tam: 13, peso: 400 });
    if (d.tfrio) s += txt(ctx, 120, 219, d.tfrio, { ancla: 'middle', color: 'h', tam: 13 });
    // El motor: un círculo con su volante.
    s += `<g data-prueba="motor"><circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--card)" stroke="currentColor" stroke-width="2.5"/>`;
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; s += T.linea(cx, cy, cx + (R - 6) * Math.cos(a), cy + (R - 6) * Math.sin(a), { grosor: 1.6, opacidad: 0.6 }); }
    s += `<circle cx="${cx}" cy="${cy}" r="5" fill="currentColor"/></g>`;
    marca(ctx, cx - R, cy - R, cx + R, cy + R);
    // El volante solo parecía un ventilador (lector en frío, 3 dic): lleva su nombre al lado.
    s += txt(ctx, cx - R - 6, cy + 5, refri ? 'motor eléctrico' : 'motor', { ancla: 'end', tam: 12, peso: 400 });
    // Flechas: Q_cal entre la caldera y el motor; Q_frío entre el motor y el aire; W a la derecha.
    if (!refri) {
      s += banda(ctx, cx, 52, cx, cy - R - 3, ancho(d.qcal), 'var(--c-f)');
      s += banda(ctx, cx, cy + R + 3, cx, 180, ancho(d.qfrio), 'var(--c-f)');
      s += banda(ctx, cx + R + 3, cy, 262, cy, ancho(d.w), 'currentColor');
    } else {
      s += banda(ctx, cx, cy - R - 3, cx, 52, ancho(d.qcal), 'var(--c-f)');
      s += banda(ctx, cx, 180, cx, cy + R + 3, ancho(d.qfrio), 'var(--c-f)');
      s += banda(ctx, 262, cy, cx + R + 3, cy, ancho(d.w), 'currentColor');
      s += `<g data-prueba="enchufe">${rect(266, cy - 10, 16, 20, { rx: 3, relleno: 'currentColor', op: 0.3 })}${T.linea(282, cy - 5, 290, cy - 5, { grosor: 2 })}${T.linea(282, cy + 5, 290, cy + 5, { grosor: 2 })}</g>`;
      marca(ctx, 266, cy - 10, 290, cy + 10);
    }
    s += txt(ctx, cx - 22, 76, d.textoQcal || 'Q_{cal}', { ancla: 'end', color: 'f', tam: 13 });
    s += txt(ctx, cx - 22, 162, d.textoQfrio || 'Q_{frío}', { ancla: 'end', color: 'f', tam: 13 });
    s += txt(ctx, 214, cy - 16, d.textoW || 'W', { ancla: 'middle', tam: 13 });
    return s;
  }

  const elegido = (d, e) => (d && Array.isArray(d.pasos) ? d.pasos[Math.max(0, Math.min(d.pasos.length - 1, (e && e.paso) || 0))] : d);
  const ESCENAS = { cilindro: escenaCilindro, dos: escenaDos, pv: escenaPv, motor: escenaMotor };
  function construir(d, e) {
    d = elegido(d || {}, e) || {};
    const ctx = { cajas: [], formas: [] };
    let s = (ESCENAS[d.escena] || escenaCilindro)(ctx, d);
    for (const t of d.textos || []) s += txt(ctx, t.x, t.y, t.t, { ancla: t.ancla, color: t.color, peso: t.peso || 400, tam: t.tam || 13 });
    return { s: `<g data-prueba="fis-termo">${s}</g>`, ctx, d };
  }
  function dibujar(d, e) { const c = construir(d, e); return T.svg(W, ALTO, c.s, { alt: alt(c.d) }); }
  function cajas(d, e) { return construir(d, e).ctx; }

  function alt(d) {
    d = elegido(d || {}, {}) || {};
    if (d.alt) return d.alt;
    const conQue = c => [c.pesa && 'una pesa sobre el pistón', c.traba && 'el pistón trabado', c.funda && 'una funda aislante', c.fuego && 'una hornilla debajo'].filter(Boolean).join(', ');
    switch (d.escena) {
      case 'dos': return 'Dos cilindros de vidrio con gas y pistón, lado a lado, cada uno con su manómetro y su termómetro.';
      case 'pv': return 'Diagrama presión–volumen: el camino del gas con flechas y el área bajo el camino sombreada.';
      case 'motor': return d.modo === 'refri' ? 'Una refrigeradora: saca calor de su interior, usa energía eléctrica y echa calor a la cocina.' : 'Un motor térmico entre una caldera caliente y el aire frío: recibe calor, da trabajo y echa calor al aire.';
      default: {
        const c = d.cil || {}, extra = conQue(c);
        const pan = d.panel ? (d.panel.tipo === 'barras' ? '; al lado, las barras del calor, el trabajo y el cambio de energía interna' : '; al lado, el diagrama presión–volumen') : '';
        return `Cilindro de vidrio con gas y pistón, con manómetro y termómetro${extra ? `, ${extra}` : ''}${pan}.`;
      }
    }
  }

  return { id: 'fis-termo', dibujar, alt, cajas, constantes: { W, ALTO, H } };
});
