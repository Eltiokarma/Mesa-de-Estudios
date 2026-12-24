/*
 * Pieza «rm-rutas» (23 dic 2026, etapa 20): los objetos de «Rutas y visualización espacial»
 * (contenido/teoria/razonamiento-matematico/rutas-y-visualizacion-espacial.js), dibujados por la sesión como prueba
 * (data-prueba; Gerson decide después cuáles reemplaza, docs/plan-calidad.md M4).
 *
 * Afirmación de la figura: cada número está en la esquina, el vértice o la letra que cuenta; lo cerrado se ve cerrado
 * (✗ carmín) y lo obligado, con su anillo. La pieza no cuenta nada: dibuja lo que la unidad le pasa (regla 1).
 *
 * Seis modos (datos.modo):
 *   'cuadras'  el plano de un barrio en cuadrícula: m cuadras al este (derecha) y n al norte (arriba). datos = {
 *              m, n, marco: [M, N] (alto fijo), esquinas: { 'i,j': { t, color, desde, hasta } }, puntos: true (un punto
 *              en cada esquina sin número), cerradas: ['i,j'], cortes: ['i,j|k,l'] (calle cortada), diagonales:
 *              ['i,j|k,l'], obligado: 'i,j' (anillo turquesa y «P») u obligados: [['i,j', rótulo]], rutas: [{ pts: ['i,j', …], color, desde, hasta }],
 *              casa: 'A', colegio: 'B' (rótulos de la casa y del colegio; null los quita), pie }.
 *   'red'      el mapa de caminos entre pueblos. datos = { nodos: [{ id, x, y, t }], grupos: [{ de, a, k, color,
 *              cuenta, desde, hasta }] (k caminos entre dos pueblos), ancho, alto, pie }. x, y en unidades de 10 × alto.
 *   'caja'     una caja de alambre en perspectiva: a de ancho, b de fondo, c de alto. datos = { a, b, c, marco: [A, B, C],
 *              nums: { 'x,y,z': { t, color, desde, hasta } }, cerrados: ['x,y,z'], cortes: ['x,y,z|x,y,z'],
 *              ruta: { pts: ['x,y,z', …], color }, entradas: [{ de, a, color, desde, hasta }], hormiga: true, pie }.
 *   'letras'   un cartel de letras. datos = { nodos: [{ id, x, y, t, num, color, desde, hasta }], enlaces: [[id, id]],
 *              ancho, alto, pie }. El número va a la derecha de su letra.
 *   'pila'     una pila de cajas iguales en perspectiva, con sus vistas al lado. datos = { alturas: [[…]] (fila 0 es la del
 *              fondo, la última la del frente), iso: true, planta: [[celda]] o null (celda: texto, { t, color, desde,
 *              hasta } o una lista de esos, para llenar la planta por pasos), vistas:
 *              ['frente', 'lado', 'arriba'], frente: [alturas] y lado: [alturas] (si no hay alturas), resalta: { 'f,c':
 *              color } (casillas de la planta), pie }. La vista de lado es la que se ve desde la derecha: a su izquierda
 *              queda el frente.
 *   'caras'    caras en 3D (un desarrollo plano, a medio plegar o cerrado), ya calculadas por la unidad con
 *              nucleo/espacial3d.js. datos = { caras: [{ p: [[x, y, z] × 4], t, tono, afuera: [nx, ny, nz], desde,
 *              hasta }], extra: [[x, y, z]] (puntos que fijan el encuadre), rotulos: [{ p, t, color, desde, hasta }],
 *              plano: true (el cartón de frente, sin perspectiva), maxAlto, pie }. En 3D se ve desde adelante, arriba y
 *              a la derecha; el encuadre cuenta todas las caras, también las que el corte esconde.
 * estado = { corte }: se ve lo que tiene desde ≤ corte ≤ hasta. El alto no cambia con el corte.
 * Colores: solo var(--c-o|i|f|h) y currentColor (nunca verde: va junto al naranja). Pura: sin ids, azar ni reloj.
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
  const W = 320, n = T.n;
  const COL = c => (['o', 'i', 'f', 'h'].includes(c) ? c : null);
  const ve = (x, corte) => !x || ((x.desde || 0) <= corte && (x.hasta === undefined || corte <= x.hasta));
  const linea = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${T.color(o.color)}" stroke-width="${o.g || 2}" stroke-linecap="round"${o.disc ? ' stroke-dasharray="5 5"' : ''}${o.op !== undefined ? ` stroke-opacity="${o.op}"` : ''}${o.caja ? ' data-caja="si"' : ''}/>`;
  const poli = (pts, o = {}) => `<path d="M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${o.cerrado ? 'Z' : ''}" fill="${o.relleno !== undefined ? T.color(o.color) : 'none'}"${o.relleno !== undefined ? ` fill-opacity="${o.relleno}"` : ''} stroke="${o.trazo === false ? 'none' : T.color(o.color)}" stroke-width="${o.g || 2}" stroke-linejoin="round" stroke-linecap="round"${o.op !== undefined ? ` stroke-opacity="${o.op}"` : ''}${o.caja ? ' data-caja="si"' : ''}/>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, t, { color: COL(o.color), peso: o.peso || 700, ancla: o.ancla || 'middle', tam: o.tam });
  // Un número dentro de su círculo (el círculo es el marco del número: data-caja).
  function bola(x, y, r, t, o = {}) {
    const c = COL(o.color);
    let s = `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="var(--card)" stroke="${T.color(c)}" stroke-width="${c ? 3 : 2}"${o.disc ? ' stroke-dasharray="4 3"' : ''} data-caja="si"/>`;
    if (t !== undefined && t !== null && t !== '') {
      const tam = String(t).length >= 3 ? 14 : r >= 14 ? 16 : 14;
      s += `<text class="kit-txt" x="${n(x)}" y="${n(y + tam * 0.36)}" fill="${T.color(c)}" font-size="${tam}" font-weight="700" text-anchor="middle" style="font-variant-numeric:tabular-nums">${T.esc(t)}</text>`;
    }
    return s;
  }
  // Esquina cerrada: círculo carmín con ✗ (o, si ya lleva su número, el 0 dentro de un círculo carmín punteado).
  function cerrada(x, y, r, t) {
    if (t !== undefined) return bola(x, y, r, t, { color: 'h', disc: true });
    const k = r * 0.5;
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="var(--card)" stroke="var(--c-h)" stroke-width="3" data-caja="si"/>` + linea(x - k, y - k, x + k, y + k, { color: 'h', g: 3, caja: true }) + linea(x - k, y + k, x + k, y - k, { color: 'h', g: 3, caja: true });
  }
  const tacha = (x, y, k = 6) => linea(x - k, y - k, x + k, y + k, { color: 'h', g: 3 }) + linea(x - k, y + k, x + k, y - k, { color: 'h', g: 3 });
  // Recorta un segmento en sus puntas (los círculos no quedan tachados).
  function recorte(x1, y1, x2, y2, r1, r2) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    return [x1 + ux * r1, y1 + uy * r1, x2 - ux * r2, y2 - uy * r2];
  }

  // ---------- Objetos (dibujo de prueba) ----------
  // La casa: paredes, techo a dos aguas y una puerta. El colegio: un edificio con su bandera.
  function casa(x, y) {
    return `<g data-objeto="casa" data-prueba="si">${poli([[x - 10, y + 9], [x - 10, y - 2], [x, y - 11], [x + 10, y - 2], [x + 10, y + 9]], { cerrado: true, color: null, relleno: 0.14, g: 2 })}${poli([[x - 3, y + 9], [x - 3, y + 2], [x + 3, y + 2], [x + 3, y + 9]], { g: 1.5 })}</g>`;
  }
  function colegio(x, y) {
    return `<g data-objeto="colegio" data-prueba="si">${poli([[x - 12, y + 9], [x - 12, y - 4], [x + 12, y - 4], [x + 12, y + 9]], { cerrado: true, relleno: 0.14, g: 2 })}${linea(x, y - 4, x, y - 16, { g: 1.5 })}${poli([[x, y - 16], [x + 8, y - 13], [x, y - 10]], { cerrado: true, relleno: 0.5, g: 1, color: 'o' })}${linea(x - 6, y + 2, x - 6, y + 5, { g: 2 })}${linea(x + 6, y + 2, x + 6, y + 5, { g: 2 })}</g>`;
  }

  // ---------- 'cuadras' ----------
  function geoCuadras(d) {
    const [M, N] = d.marco || [d.m, d.n], hay3 = Object.values(d.esquinas || {}).some(e => String(e.t || '').length >= 3);
    const s = Math.min(50, 226 / Math.max(M, 1), 196 / Math.max(N, 1)), r = hay3 ? 14 : 12;
    const top = 40, bot = 36 + (d.pie ? 24 : 0);
    const x0 = (W - d.m * s) / 2, yb = top + N * s;
    return { s, r, top, x0, yb, alto: Math.round(top + N * s + bot), P: k => { const [i, j] = k.split(',').map(Number); return [x0 + i * s, yb - j * s]; } };
  }
  function cuadras(d, corte) {
    const g = geoCuadras(d), { s, r, P } = g, es = d.esquinas || {}, cerr = new Set(d.cerradas || []);
    const obl = Object.fromEntries((d.obligados || []).concat(d.obligado ? [[d.obligado, 'P']] : []));
    const conBola = k => (es[k] && ve(es[k], corte) && es[k].t !== undefined) || cerr.has(k) || !!obl[k];
    const radio = k => (conBola(k) ? r : d.puntos ? 4.5 : 0);
    let fondo = '', calles = '', enc = '';
    const diag = new Set((d.diagonales || []).map(x => x.split('|').map(k => k.split(',').map(Number)).map(p => Math.min(p[0], 99)).join()));
    // Las manzanas (un techo claro con dos ventanas): no se dibujan donde una diagonal cruza la cuadra.
    const cruza = new Set((d.diagonales || []).map(x => { const [[a, b], [c, e]] = x.split('|').map(k => k.split(',').map(Number)); return `${Math.min(a, c)},${Math.min(b, e)}`; }));
    for (let i = 0; i < d.m; i++) for (let j = 0; j < d.n; j++) {
      const [x, y] = P(`${i},${j}`), m = Math.min(9, s * 0.2);
      if (cruza.has(`${i},${j}`)) continue;
      fondo += `<rect x="${n(x + m)}" y="${n(y - s + m)}" width="${n(s - 2 * m)}" height="${n(s - 2 * m)}" rx="4" fill="currentColor" fill-opacity="0.08" data-caja="si"/>`;
    }
    void diag;
    const cortes = new Set(d.cortes || []);
    const calle = (k1, k2) => {
      const [x1, y1] = P(k1), [x2, y2] = P(k2), [a, b, c, e] = recorte(x1, y1, x2, y2, radio(k1) + 1, radio(k2) + 1);
      const corta = cortes.has(`${k1}|${k2}`) || cortes.has(`${k2}|${k1}`);
      calles += linea(a, b, c, e, { g: 4, op: corta ? 0.25 : 0.55 });
      if (corta) calles += tacha((x1 + x2) / 2, (y1 + y2) / 2);
    };
    for (let i = 0; i <= d.m; i++) for (let j = 0; j <= d.n; j++) {
      if (i < d.m) calle(`${i},${j}`, `${i + 1},${j}`);
      if (j < d.n) calle(`${i},${j}`, `${i},${j + 1}`);
    }
    for (const x of d.diagonales || []) { const [k1, k2] = x.split('|'); calle(k1, k2); }
    for (const ru of d.rutas || []) {
      if (!ve(ru, corte)) continue;
      const pts = ru.pts.map(P);
      for (let k = 0; k + 1 < pts.length; k++) {
        const [a, b, c, e] = recorte(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], radio(ru.pts[k]) + 1, radio(ru.pts[k + 1]) + 1);
        enc += linea(a, b, c, e, { color: COL(ru.color), g: 5 });
      }
    }
    let bolas = '';
    for (let i = 0; i <= d.m; i++) for (let j = 0; j <= d.n; j++) {
      const k = `${i},${j}`, [x, y] = P(k), e = es[k] && ve(es[k], corte) ? es[k] : null;
      if (cerr.has(k)) bolas += cerrada(x, y, r, e && e.t !== undefined ? e.t : undefined);
      else if (e && e.t !== undefined) bolas += bola(x, y, r, e.t, { color: e.color });
      else if (obl[k]) bolas += bola(x, y, r, '', {});
      else if (d.puntos) bolas += `<circle cx="${n(x)}" cy="${n(y)}" r="4.5" fill="currentColor"/>`;
      if (obl[k]) {
        bolas += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r + 4)}" fill="none" stroke="var(--c-i)" stroke-width="3" data-caja="si"/>`;
        bolas += txt(x - r - 6, y - r - 4, obl[k], { color: 'i', ancla: 'end' });
      }
    }
    let obj = '';
    const [xa, ya] = P('0,0'), [xb, yb] = P(`${d.m},${d.n}`);
    if (d.casa !== null) { obj += casa(xa - 28, ya); if (d.casa) obj += txt(xa - 28, ya + 27, d.casa); }
    if (d.colegio !== null) { obj += colegio(xb + 30, yb); if (d.colegio) obj += txt(xb + 30, yb - 22, d.colegio); }
    let pie = '';
    if (d.pie) pie = txt(W / 2, g.alto - 12, d.pie, { peso: 600 });
    return { s: fondo + calles + enc + bolas + obj + pie, alto: g.alto };
  }

  // ---------- 'red' ----------
  function red(d, corte) {
    const ancho = d.ancho || 10, alto = d.alto || 5, k = (W - 60) / ancho, X = x => 30 + x * k, Y = y => 26 + y * k;
    const H = Math.round(26 + alto * k + 30 + (d.pie ? 24 : 0)), R = 17;
    const mapa = Object.fromEntries((d.nodos || []).map(v => [v.id, v]));
    let s = '';
    for (const gr of d.grupos || []) {
      if (!ve(gr, corte)) continue;
      const p = mapa[gr.de], q = mapa[gr.a], x1 = X(p.x), y1 = Y(p.y), x2 = X(q.x), y2 = Y(q.y);
      const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
      for (let c = 0; c < gr.k; c++) {
        const off = (c - (gr.k - 1) / 2) * 13, pts = [];
        for (let t = 0; t <= 12; t++) {
          const f = t / 12, b = Math.sin(Math.PI * f) * off, ax = x1 + ux * (R + 2) + (x2 - x1 - 2 * ux * (R + 2)) * f, ay = y1 + uy * (R + 2) + (y2 - y1 - 2 * uy * (R + 2)) * f;
          pts.push([ax + nx * b, ay + ny * b]);
        }
        s += poli(pts, { color: COL(gr.color), g: 3 });
      }
      if (gr.cuenta) {
        const off = ((gr.k - 1) / 2) * 13 + 18, mx = (x1 + x2) / 2 - nx * off, my = (y1 + y2) / 2 - ny * off;
        s += txt(mx, my + 5, gr.cuenta, { color: COL(gr.color) });
      }
    }
    for (const v of d.nodos || []) {
      const x = X(v.x), y = Y(v.y);
      s += `<circle cx="${n(x)}" cy="${n(y)}" r="${R}" fill="var(--card)" stroke="currentColor" stroke-width="2" data-caja="si"/>`;
      // El pueblo: dos casitas dentro del círculo.
      s += `<g data-objeto="pueblo" data-prueba="si">${poli([[x - 11, y + 7], [x - 11, y - 1], [x - 6, y - 6], [x - 1, y - 1], [x - 1, y + 7]], { cerrado: true, relleno: 0.2, g: 1.5, caja: true })}${poli([[x + 1, y + 9], [x + 1, y - 3], [x + 6, y - 9], [x + 11, y - 3], [x + 11, y + 9]], { cerrado: true, relleno: 0.2, g: 1.5, caja: true })}</g>`;
      if (v.t) s += txt(x, y + R + 18, v.t);
    }
    if (d.pie) s += txt(W / 2, H - 12, d.pie, { peso: 600 });
    return { s, alto: H };
  }

  // ---------- 'caja' ----------
  // Perspectiva caballera: x a la derecha, y (el fondo) en diagonal hacia arriba y a la derecha, z hacia arriba.
  function geoCaja(d) {
    const [A, B, C] = d.marco || [d.a, d.b, d.c];
    // Fondo oblicuo (KX, KZ): elegidos para que dos vértices distintos de una caja de hasta 3 de fondo no caigan cerca.
    const KX = 0.65, KZ = 0.35, s = Math.min(76, 220 / (A + KX * B), 168 / (C + KZ * B));
    // Abajo, la hormiga (a la izquierda) y la rosa de direcciones (a la derecha): 24 px más (lectura en frío, 23 dic).
    const top = 44, alto = Math.round(top + (C + KZ * B) * s + 68 + (d.pie ? 24 : 0));
    const ox = (W - (d.a + KX * d.b) * s) / 2, oy = top + (C + KZ * B) * s;
    return { s, alto, oy, KX, KZ, P: k => { const [x, y, z] = String(k).split(',').map(Number); return [ox + s * (x + KX * y), oy - s * (z + KZ * y)]; } };
  }
  function cajaAl(d, corte) {
    const g = geoCaja(d), { P } = g, R = 12, nums = d.nums || {}, cerr = new Set(d.cerrados || []), cortes = new Set(d.cortes || []);
    const tiene = k => (nums[k] && ve(nums[k], corte)) || cerr.has(k);
    const rad = k => (tiene(k) ? R + 1 : 4);
    let s = '', top = '';
    // Se mira la caja desde adelante, arriba y a la derecha: se ven la cara de adelante (y = 0), la de arriba (z = c) y la
    // de la derecha (x = a). Las demás aristas quedan detrás o adentro: van punteadas y más tenues (lectura en frío, 23 dic).
    const deCara = (k1, k2) => { const p = k1.split(',').map(Number), q = k2.split(',').map(Number); return (p[1] === 0 && q[1] === 0) || (p[2] === d.c && q[2] === d.c) || (p[0] === d.a && q[0] === d.a); };
    const arista = (k1, k2, o = {}) => {
      const [x1, y1] = P(k1), [x2, y2] = P(k2), [a, b, c, e] = recorte(x1, y1, x2, y2, rad(k1), rad(k2));
      const corta = cortes.has(`${k1}|${k2}`) || cortes.has(`${k2}|${k1}`), oculta = !deCara(k1, k2);
      s += linea(a, b, c, e, { g: o.g || 2.5, color: o.color, op: corta ? 0.3 : oculta ? 0.45 : o.op, disc: oculta && !corta });
      if (corta) s += tacha((x1 + x2) / 2, (y1 + y2) / 2);
    };
    for (let x = 0; x <= d.a; x++) for (let y = 0; y <= d.b; y++) for (let z = 0; z <= d.c; z++) {
      const k = `${x},${y},${z}`;
      if (x < d.a) arista(k, `${x + 1},${y},${z}`);
      if (y < d.b) arista(k, `${x},${y + 1},${z}`);
      if (z < d.c) arista(k, `${x},${y},${z + 1}`);
    }
    if (d.ruta) for (let i = 0; i + 1 < d.ruta.pts.length; i++) {
      const k1 = d.ruta.pts[i], k2 = d.ruta.pts[i + 1], [x1, y1] = P(k1), [x2, y2] = P(k2), [a, b, c, e] = recorte(x1, y1, x2, y2, rad(k1), rad(k2));
      top += linea(a, b, c, e, { color: COL(d.ruta.color || 'o'), g: 5 });
    }
    for (const en of d.entradas || []) {
      if (!ve(en, corte)) continue;
      const [x1, y1] = P(en.de), [x2, y2] = P(en.a), [a, b, c, e] = recorte(x1, y1, x2, y2, rad(en.de), rad(en.a));
      top += T.flecha(a, b, c, e, { color: COL(en.color || 'o'), grosor: 3 });
    }
    s += top;
    for (let x = 0; x <= d.a; x++) for (let y = 0; y <= d.b; y++) for (let z = 0; z <= d.c; z++) {
      const k = `${x},${y},${z}`, [px, py] = P(k), e = nums[k] && ve(nums[k], corte) ? nums[k] : null;
      if (cerr.has(k)) s += cerrada(px, py, R, e ? e.t : undefined);
      else if (e) s += bola(px, py, R, e.t, { color: e.color });
      else s += `<circle cx="${n(px)}" cy="${n(py)}" r="4" fill="currentColor"/>`;
    }
    const [ax, ay] = P('0,0,0'), [bx, by] = P(`${d.a},${d.b},${d.c}`);
    if (d.hormiga) {
      // La hormiga, debajo de A y mirando hacia la derecha, vista desde arriba (lectura en frío, 23 dic: la de tres
      // bolitas en fila parecía una flecha): abdomen grande, tórax y cabeza separados por cinturas, seis patas dobladas
      // que salen del tórax y dos antenas en V. Unos 34 px de largo.
      const hx = ax + 2, hy = ay + 36;
      let h = `<ellipse cx="${n(hx - 10)}" cy="${n(hy)}" rx="7.5" ry="5.5" fill="currentColor" data-caja="si"/>`;
      h += `<ellipse cx="${n(hx + 1)}" cy="${n(hy)}" rx="4" ry="3" fill="currentColor"/>`;
      h += `<circle cx="${n(hx + 9)}" cy="${n(hy)}" r="3.6" fill="currentColor"/>`;
      for (const [dx, ex] of [[-2, -7], [1, 0], [4, 7]]) for (const sg of [-1, 1]) h += poli([[hx + dx, hy], [hx + dx + ex / 2, hy + sg * 6], [hx + dx + ex, hy + sg * 10]], { g: 1.4 });
      for (const sg of [-1, 1]) h += poli([[hx + 11, hy + sg * 1.5], [hx + 15, hy + sg * 6], [hx + 19, hy + sg * 7]], { g: 1.2 });
      s += `<g data-objeto="hormiga" data-prueba="si">${h}</g>`;
    }
    if (d.ejes !== false) {
      // La rosa de direcciones, abajo a la derecha: los tres pasos de una ruta mínima. El fondo va en diagonal, como en el dibujo.
      const x0 = W - 112, y0 = g.oy + 56, L = 26, fx = L * g.KX / Math.hypot(g.KX, g.KZ), fy = L * g.KZ / Math.hypot(g.KX, g.KZ);
      const fl = (x2, y2) => { const l = Math.hypot(x2 - x0, y2 - y0), ux = (x2 - x0) / l, uy = (y2 - y0) / l;
        return linea(x0, y0, x2 - ux * 4, y2 - uy * 4, { g: 1.6 }) + poli([[x2, y2], [x2 - ux * 7 - uy * 3.5, y2 - uy * 7 + ux * 3.5], [x2 - ux * 7 + uy * 3.5, y2 - uy * 7 - ux * 3.5]], { cerrado: true, relleno: 1, g: 1 }); };
      let e = fl(x0 + L, y0) + fl(x0, y0 - L) + fl(x0 + fx, y0 - fy);
      e += txt(x0 + L + 5, y0 + 4, 'derecha', { ancla: 'start', tam: 11, peso: 600 }) + txt(x0, y0 - L - 5, 'arriba', { tam: 11, peso: 600 }) + txt(x0 + fx + 5, y0 - fy - 3, 'fondo', { ancla: 'start', tam: 11, peso: 600 });
      s += `<g data-objeto="direcciones">${e}</g>`;
    }
    s += txt(ax - 20, ay + 6, 'A', { ancla: 'end' }) + txt(bx + 16, by - 8, 'B', { ancla: 'start' });
    if (d.pie) s += txt(W / 2, g.alto - 12, d.pie, { peso: 600 });
    return { s, alto: g.alto };
  }

  // ---------- 'letras' ----------
  function letras(d, corte) {
    const ancho = d.ancho || 10, alto = d.alto || 6, k = (W - 64) / ancho, X = x => 32 + x * k, Y = y => 40 + y * k;
    // El radio de las letras baja si quedan muy juntas, para que entre dos letras unidas se vea la línea (lectura en frío,
    // 23 dic: en ESCUELA los círculos se tocaban): a lo más el 36 % de la distancia entre las dos letras más cercanas.
    const ns = d.nodos || [];
    let dmin = Infinity;
    for (let a = 0; a < ns.length; a++) for (let b = a + 1; b < ns.length; b++) dmin = Math.min(dmin, Math.hypot(X(ns[a].x) - X(ns[b].x), Y(ns[a].y) - Y(ns[b].y)));
    const H = Math.round(40 + alto * k + 34 + (d.pie ? 24 : 0)), R = Math.max(10, Math.min(15, Math.floor(dmin * 0.36)));
    const mapa = Object.fromEntries((d.nodos || []).map(v => [v.id, v]));
    let s = '';
    // El cartel: una cartulina clara con su borde, detrás de las letras.
    const xs = (d.nodos || []).map(v => X(v.x)), ys = (d.nodos || []).map(v => Y(v.y));
    if (xs.length) {
      const x0 = Math.max(5, Math.min(...xs) - 28), x1 = Math.min(W - 5, Math.max(...xs) + 40), y0 = Math.max(5, Math.min(...ys) - 30), y1 = Math.min(H - 5, Math.max(...ys) + 24);
      s += `<g data-objeto="cartel" data-prueba="si"><rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" rx="6" fill="var(--c-o)" fill-opacity="0.07" stroke="var(--c-o)" stroke-opacity="0.4" stroke-width="1" data-caja="si"/></g>`;
    }
    for (const [a, b] of d.enlaces || []) {
      const p = mapa[a], q = mapa[b], [x1, y1, x2, y2] = recorte(X(p.x), Y(p.y), X(q.x), Y(q.y), R + 2, R + 2);
      s += linea(x1, y1, x2, y2, { g: 1.5, op: 0.55 });
    }
    for (const v of d.nodos || []) {
      const x = X(v.x), y = Y(v.y), c = v.marca ? COL(v.marca) : null;
      s += `<circle cx="${n(x)}" cy="${n(y)}" r="${R}" fill="var(--card)" stroke="${T.color(c)}" stroke-width="${c ? 3 : 1.5}" data-caja="si"/>`;
      s += `<text class="kit-txt" x="${n(x)}" y="${n(y + R * 0.4)}" fill="currentColor" font-size="${n(Math.max(14, R + 1))}" font-weight="700" text-anchor="middle">${T.esc(v.t)}</text>`;
      if (v.num !== undefined && ve(v, corte)) s += txt(x + R + 3, y + 5, String(v.num), { color: COL(v.color), ancla: 'start', tam: 14 });
    }
    if (d.pie) s += txt(W / 2, H - 12, d.pie, { peso: 600 });
    return { s, alto: H };
  }

  // ---------- 'pila' ----------
  // A la izquierda, la pila en perspectiva (o la planta grande); a la derecha, las vistas pedidas, una bajo otra.
  function pila(d, corte) {
    const M = d.alturas || null, filas = M ? M.length : 3, cols = M ? M[0].length : 3;
    const hmax = d.hmax || 4, s = 32, k = 0.5, q = 0.4;
    const isoW = s * (cols + k * filas), isoH = s * (hmax + q * filas);
    const ox = 18, oy = 34 + isoH;
    let iso = '';
    if (d.iso !== false && M) {
      // Cada caja: cara de frente, de arriba y de la derecha; se pintan de atrás hacia adelante y de abajo hacia arriba.
      const P = (x, dd, z) => [ox + s * (x + k * dd), oy - s * (z + q * dd)];
      for (let dd = filas - 1; dd >= 0; dd--) for (let z = 0; z < hmax; z++) for (let c = 0; c < cols; c++) {
        const f = filas - 1 - dd;
        if (M[f][c] <= z) continue;
        const fr = [P(c, dd, z), P(c + 1, dd, z), P(c + 1, dd, z + 1), P(c, dd, z + 1)];
        const ar = [P(c, dd, z + 1), P(c + 1, dd, z + 1), P(c + 1, dd + 1, z + 1), P(c, dd + 1, z + 1)];
        const de = [P(c + 1, dd, z), P(c + 1, dd + 1, z), P(c + 1, dd + 1, z + 1), P(c + 1, dd, z + 1)];
        for (const [cara, t] of [[de, 0.34], [ar, 0.1], [fr, 0.2]]) iso += `<path d="M${cara.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}Z" fill="var(--card)" data-caja="si"/>` + poli(cara, { cerrado: true, relleno: t, g: 1.3, caja: true });
      }
      iso = `<g data-objeto="pila" data-prueba="si"><rect x="${n(ox - 6)}" y="${n(oy - 2)}" width="${n(isoW + 12)}" height="6" rx="2" fill="currentColor" fill-opacity="0.25" data-caja="si"/>${iso}</g>`;
      iso += txt(ox + s * cols / 2, oy + 22, 'frente ↑', { tam: 14, peso: 600 });
      iso += txt(ox + isoW + 6, oy - s * q * filas / 2 - s * 0.2 + 5, '← lado', { tam: 14, peso: 600, ancla: 'start' });
    } else if (d.planta) {
      // La planta grande: un cuadro por casilla, con su número (o «?»). Arriba el fondo, abajo el frente.
      const c0 = 40, x0 = ox + 8, y0 = 44;
      let rejilla = '';
      for (let f = 0; f < d.planta.length; f++) for (let c = 0; c < d.planta[0].length; c++) {
        const col = d.resalta && COL(d.resalta[`${f},${c}`]);
        rejilla += `<rect x="${n(x0 + c * c0)}" y="${n(y0 + f * c0)}" width="${c0}" height="${c0}" fill="${col ? T.color(col) : 'none'}"${col ? ' fill-opacity="0.12"' : ''} stroke="currentColor" stroke-width="1.5" data-caja="si"/>`;
      }
      iso += `<g data-objeto="planta" data-prueba="si">${rejilla}</g>`;
      for (let f = 0; f < d.planta.length; f++) for (let c = 0; c < d.planta[0].length; c++) {
        const col = d.resalta && COL(d.resalta[`${f},${c}`]);
        const cel = d.planta[f][c], lista = Array.isArray(cel) ? cel : [typeof cel === 'object' && cel !== null ? cel : { t: cel }];
        for (const x of lista) if (x.t !== '' && x.t !== null && x.t !== undefined && ve(x, corte)) iso += txt(x0 + c * c0 + c0 / 2, y0 + f * c0 + c0 / 2 + 6, String(x.t), { color: COL(x.color) || col });
      }
      iso += txt(x0 + 1.5 * c0, y0 + 3 * c0 + 22, 'frente ↑', { tam: 14, peso: 600 });
      iso += txt(x0 + 3 * c0 + 8, y0 + 1.5 * c0 + 5, '← lado', { tam: 14, peso: 600, ancla: 'start' });
    }
    // Las vistas: cuadraditos de 15 (frente y lado) o la planta chica con sus números (arriba).
    const vx = 226, cv = 15;
    let y = 22, vis = '';
    const fr = M ? M[0].map((_, c) => Math.max(...M.map(r => r[c]))) : d.frente, la = M ? M.map(r => Math.max(...r)).reverse() : d.lado;
    for (const v of d.vistas || []) {
      if (v === 'frente' || v === 'lado' || v === 'atras' || v === 'izquierda') {
        const alts = v === 'frente' ? fr : v === 'lado' ? la : v === 'atras' ? fr.slice().reverse() : la.slice().reverse();
        const color = v === 'frente' || v === 'atras' ? 'o' : 'i', nom = { frente: 'Frente', lado: 'Lado', atras: 'Atrás', izquierda: 'Izquierda' }[v];
        vis += txt(vx, y + 12, nom, { tam: 14, ancla: 'start', color });
        const base = y + 22 + hmax * cv;
        vis += linea(vx - 3, base, vx + alts.length * cv + 3, base, { g: 2 });
        alts.forEach((h, i) => { for (let z = 0; z < h; z++) vis += `<rect x="${n(vx + i * cv)}" y="${n(base - (z + 1) * cv)}" width="${cv}" height="${cv}" fill="var(--c-${color})" fill-opacity="0.3" stroke="var(--c-${color})" stroke-width="1.2" data-caja="si"/>`; });
        y = base + 10;
      } else if (v === 'arriba' && M) {
        const ca = 22;
        vis += txt(vx, y + 12, 'Arriba', { tam: 14, ancla: 'start' });
        for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
          vis += `<rect x="${n(vx + c * ca)}" y="${n(y + 20 + f * ca)}" width="${ca}" height="${ca}" fill="none" stroke="currentColor" stroke-width="1.2" data-caja="si"/>`;
          if (M[f][c]) vis += txt(vx + c * ca + ca / 2, y + 20 + f * ca + ca / 2 + 5, String(M[f][c]), { tam: 14 });
        }
        y += 20 + filas * ca + 10;
      }
    }
    const alto = Math.round(Math.max(oy + 34, y + 6, d.iso === false || !M ? 44 + 3 * 40 + 36 : 0) + (d.pie ? 24 : 0));
    let pie = '';
    if (d.pie) pie = txt(W / 2, alto - 12, d.pie, { peso: 600 });
    return { s: iso + vis + pie, alto };
  }

  // ---------- 'caras' ----------
  // En 3D se mira desde adelante (−y), la derecha (+x) y arriba (+z). Con plano: true, el cartón se ve de frente, sin
  // perspectiva (x a la derecha, y hacia arriba). Las caras se pintan de la más lejana a la más cercana, cada una con su
  // fondo opaco; la letra solo va en las caras que miran hacia afuera (afuera: la normal del lado impreso).
  const V = [0.42, -0.62, 0.66];
  function caras(d, corte) {
    const todas = d.caras || [], vis = todas.filter(c => ve(c, corte));
    const pts = todas.flatMap(c => c.p).concat(d.extra || [], (d.rotulos || []).map(r => r.p));
    const PX = d.plano ? p => p[0] : p => p[0] + 0.36 * p[1], PY = d.plano ? p => -p[1] : p => -0.5 * p[1] - 0.85 * p[2];
    const x0 = Math.min(...pts.map(PX)), x1 = Math.max(...pts.map(PX)), y0 = Math.min(...pts.map(PY)), y1 = Math.max(...pts.map(PY));
    const s = Math.min(d.plano ? 46 : 54, 270 / Math.max(x1 - x0, 1), (d.maxAlto || 200) / Math.max(y1 - y0, 1));
    const ox = (W - s * (x1 - x0)) / 2 - s * x0, oy = 26 - s * y0, alto = Math.round(26 + s * (y1 - y0) + 26 + (d.pie ? 24 : 0));
    const P = p => [ox + s * PX(p), oy + s * PY(p)];
    const prof = c => (d.plano ? 0 : c.p.reduce((a, p) => a + p[0] * V[0] + p[1] * V[1] + p[2] * V[2], 0) / 4);
    const orden = vis.map((c, i) => ({ c, i })).sort((a, b) => prof(a.c) - prof(b.c) || a.i - b.i);
    let s2 = '';
    for (const { c } of orden) {
      const visible = d.plano || !c.afuera || (c.afuera[0] * V[0] + c.afuera[1] * V[1] + c.afuera[2] * V[2]) > 0.05;
      const col = COL(c.tono), q = c.p.map(P);
      s2 += `<path d="M${q.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}Z" fill="var(--card)" data-caja="si"/>`;
      s2 += poli(q, { cerrado: true, color: col, relleno: visible ? (col ? 0.3 : 0.1) : 0.04, g: col ? 2.5 : 1.8, caja: true });
      if (visible && c.t) {
        const cx = q.reduce((a, p) => a + p[0], 0) / 4, cy = q.reduce((a, p) => a + p[1], 0) / 4;
        s2 += `<text class="kit-txt" x="${n(cx)}" y="${n(cy + 6)}" fill="${T.color(col)}" font-size="16" font-weight="700" text-anchor="middle">${T.esc(c.t)}</text>`;
      }
    }
    s2 = `<g data-objeto="carton" data-prueba="si">${s2}</g>`;
    for (const r of d.rotulos || []) if (ve(r, corte)) { const [x, y] = P(r.p); s2 += txt(x, y + 6, r.t, { color: COL(r.color) }); }
    if (d.pie) s2 += txt(W / 2, alto - 12, d.pie, { peso: 600, color: d.colorPie });
    return { s: s2, alto };
  }

  const MODOS = { cuadras, red, caja: cajaAl, letras, pila, caras };
  function dibujar(d, e = {}) {
    const corte = e.corte || 0, f = MODOS[d.modo] || cuadras, r = f(d, corte);
    return T.svg(W, r.alto, r.s, { alt: alt(d) });
  }
  function alt(d) {
    const lista = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
    if (d.modo === 'red') return `Mapa de caminos entre ${lista((d.nodos || []).map(v => v.t || v.id))}: ${(d.grupos || []).map(g => `${g.k} ${g.k === 1 ? 'camino' : 'caminos'} de ${g.de} a ${g.a}`).join(', ')}.${d.pie ? ' ' + d.pie : ''}`;
    if (d.modo === 'caja') return `Caja de alambre de ${d.a} de ancho, ${d.b} de fondo y ${d.c} de alto, de A a la esquina opuesta B${(d.cerrados || []).length ? `, con ${d.cerrados.length} vértice cerrado` : ''}${Object.keys(d.nums || {}).length ? ', con números en los vértices' : ''}.${d.pie ? ' ' + d.pie : ''}`;
    if (d.modo === 'letras') return `Cartel con las letras ${(d.nodos || []).map(v => v.t).join(' ')} unidas por líneas.${d.pie ? ' ' + d.pie : ''}`;
    if (d.modo === 'pila') return `${d.alturas ? `Pila de cajas de alturas ${d.alturas.map(r => r.join(', ')).join(' / ')} (del fondo al frente)` : 'Planta de una pila de cajas'}; vistas: ${(d.vistas || []).join(', ') || 'ninguna'}.${d.pie ? ' ' + d.pie : ''}`;
    if (d.modo === 'caras') {
      const cs = d.caras || [], ls = cs.map(c => c.t).filter(Boolean), rs = (d.rotulos || []).map(r => r.t);
      return `${d.plano ? `Cartón de ${cs.length} cuadros, visto de frente` : `Caja de cartón de ${cs.length} caras, a medio plegar o cerrada, vista desde adelante, arriba y a la derecha`}${ls.length ? `, con las letras ${ls.join(', ')}` : ''}${rs.length ? `; rótulos: ${rs.join(', ')}` : ''}.${d.pie ? ' ' + d.pie : ''}`;
    }
    return `Plano de un barrio de ${d.m} cuadras al este y ${d.n} al norte, de la casa al colegio${(d.cerradas || []).length ? `, con ${d.cerradas.length} ${d.cerradas.length === 1 ? 'esquina cerrada' : 'esquinas cerradas'}` : ''}${d.obligado || (d.obligados || []).length ? ', con esquinas marcadas por donde se debe pasar' : ''}${(d.diagonales || []).length ? ', con una calle en diagonal' : ''}.${d.pie ? ' ' + d.pie : ''}`;
  }

  return { id: 'rm-rutas', dibujar, alt, constantes: { W } };
});
