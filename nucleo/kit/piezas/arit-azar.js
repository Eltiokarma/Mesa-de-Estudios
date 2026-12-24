/*
 * Pieza «arit-azar» (aritmética, «Probabilidades», etapa 20, 23 dic 2026): los objetos de la unidad. Dibujos de prueba
 * (data-prueba): Gerson decide después cuáles reemplaza.
 *
 * Afirmación de la figura: cada casilla, ficha, tarjeta o cuaderno dibujado es un resultado igual de probable; la
 * probabilidad se lee contando, nunca midiendo áreas (salvo en la ruleta, donde el ángulo de cada sector es su parte).
 *
 * Fidelidad: los dos dados dan siempre las 36 casillas; la bolsa dibuja una ficha por ficha (hasta 14); las tarjetas,
 * una por persona (hasta 40); la caja, los 100 cuadernos. La prueba lo comprueba con números.
 *
 * datos = { escena, … } | { escenas: [{ escena, zona, desde, hasta, … }] }   (zonas: una debajo de otra)
 *   desde, hasta: la escena se ve con desde ≤ corte ≤ hasta; su lugar se reserva siempre.
 *   dados     { arriba: [a, b] | true, texto: 'suma' | 'par' | 'nada', celdas: [[i, j, c]], tenue: [[i, j]] | 'resto' }
 *             la tabla de los dos dados: fila i = dado blanco, columna j = dado negro. arriba dibuja los dos dados con
 *             esas caras (true: con «?»). tenue 'resto' atenúa las casillas sin color.
 *   bolsas    { bolsas: [{ rotulo, fichas: [{ c, ic: 'estrella' | 'luna', t }], fuera: [ficha] }] }   una o dos bolsas
 *   tarjetas  { grupos: { AB, A, B, '' }, columnas, ver: [zonas], marca: [zonas], pie }   una tarjeta por persona;
 *             A lleva un peón (ajedrez, naranja) y B una nota (danza, turquesa). Las zonas fuera de ver van tenues.
 *   resumen   { titulo, filas: [{ ic: 'A' | 'B' | 'AB' | '', t, c }] }   solo los totales de un salón, una fila por grupo
 *             con su ícono (peón, nota o los dos): para una Predice que no debe contarse tarjeta por tarjeta
 *   arbol     { ramas: [{ t, p, c, fin, hijos: [{ t, p, c, fin, cf }] }] }   árbol de dos niveles, rótulo p en cada rama
 *   fabrica   { a, fa, fb, marcas }   caja de 100 cuadernos: a de la máquina A (naranja), el resto de B (turquesa);
 *             fa y fb fallados de cada una (marcados en carmín si marcas no es false)
 *   ruleta    { sectores: [{ p, t, q, c }] }   ruleta con un sector por valor (ángulo = p · 360°) y su leyenda
 *   caras     { caras: [t], pie: [q] }   las caras de un dado en fila, con un texto bajo cada una
 *   nota      { t, c }   una línea de texto
 * estado = { corte }. Función pura de (datos, estado): sin ids, sin azar, sin reloj. Lienzo de 320 de ancho.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../kit.js') : root.Kit, nodo ? require('../trazo.js') : root.Kit.trazo);
  (nodo ? require('../kit.js') : root.Kit).registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, T) {
  'use strict';
  const W = 320, n = T.n, C = c => T.color(c);
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, t, Object.assign({ ancla: 'middle', min: 4, max: W - 4 }, o));
  const rect = (x, y, w, h, c, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${o.rx === undefined ? 4 : o.rx}" fill="${o.fondo || C(c)}" fill-opacity="${o.op === undefined ? 0.1 : o.op}" stroke="${C(c)}" stroke-width="${o.g || 1.5}"${o.so !== undefined ? ` stroke-opacity="${o.so}"` : ''}/>`;
  const circ = (x, y, r, c, o = {}) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${o.fondo || C(c)}" fill-opacity="${o.op === undefined ? 0.14 : o.op}" stroke="${o.trazo || C(c)}" stroke-width="${o.g || 1.5}"/>`;
  const camino = (d, c, o = {}) => `<path d="${d}" fill="${o.lleno ? (o.fondo || C(c)) : 'none'}"${o.lleno ? ` fill-opacity="${o.op === undefined ? 0.16 : o.op}"` : ''} stroke="${o.trazo || C(c)}" stroke-width="${o.g || 1.5}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
  // Un dado visto de frente: blanco (fondo de la tarjeta, puntos de tinta) o negro (tinta, puntos del fondo).
  function dado(x, y, s, cara, negro) {
    let t = `<rect x="${n(x)}" y="${n(y)}" width="${n(s)}" height="${n(s)}" rx="${n(s * 0.2)}" fill="${negro ? 'currentColor' : 'var(--card)'}" stroke="currentColor" stroke-width="1.6"/>`;
    if (PIPS[cara]) for (const [a, b] of PIPS[cara]) t += `<circle cx="${n(x + s * (0.25 + 0.25 * a))}" cy="${n(y + s * (0.25 + 0.25 * b))}" r="${n(s * 0.09)}" fill="${negro ? 'var(--card)' : 'currentColor'}"/>`;
    else t += `<text class="kit-txt" x="${n(x + s / 2)}" y="${n(y + s * 0.68)}" font-size="${Math.round(s * 0.5)}" font-weight="700" text-anchor="middle" fill="${negro ? 'var(--card)' : 'currentColor'}">?</text>`;
    return t;
  }
  // Estrella de cinco puntas y luna creciente dentro de una ficha de radio r centrada en (x, y).
  const estrella = (x, y, r, fill) => { let d = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.26 : r * 0.62; d += `${k ? 'L' : 'M'}${n(x + q * Math.cos(a))} ${n(y + q * Math.sin(a))}`; } return `<path d="${d}Z" fill="${fill}"/>`; };
  // Luna creciente: el borde de un círculo de radio 0,62 r por la izquierda y, de vuelta, un arco más abierto (radio 0,8 r).
  const luna = (x, y, r, fill) => `<path d="M${n(x + r * 0.1)} ${n(y - r * 0.62)}A${n(r * 0.62)} ${n(r * 0.62)} 0 1 0 ${n(x + r * 0.1)} ${n(y + r * 0.62)}A${n(r * 0.8)} ${n(r * 0.8)} 0 0 1 ${n(x + r * 0.1)} ${n(y - r * 0.62)}Z" fill="${fill}"/>`;
  function ficha(x, y, f, r = 10) {
    const lleno = !!f.c, tinta = lleno ? 'var(--card)' : 'currentColor';
    let s = lleno ? circ(x, y, r, f.c, { op: 0.9 }) : circ(x, y, r, null, { fondo: 'var(--card)', op: 1 });
    if (f.ic === 'estrella') s += estrella(x, y, r, tinta);
    else if (f.ic === 'luna') s += luna(x, y, r, tinta);
    else if (f.t) s += `<text class="kit-txt" x="${n(x)}" y="${n(y + 3.6)}" font-size="10" font-weight="700" text-anchor="middle" fill="${tinta}">${T.esc(f.t)}</text>`;
    return s;
  }
  // Íconos de las tarjetas: un peón (ajedrez) y una nota musical (danza), de unos 10 × 12.
  // El peón de ajedrez: cabeza redonda, collar, cuerpo que se abre y una base ancha (lector en frío: el de antes parecía
  // una cerradura).
  const peon = (x, y, c) => circ(x, y - 5, 2.4, c, { op: 1, g: 1 }) + rect(x - 3, y - 2.6, 6, 1.4, c, { op: 1, rx: 0.6, g: 0.6 })
    + camino(`M${n(x - 1.4)} ${n(y - 1.2)}Q${n(x - 1.6)} ${n(y + 2.6)} ${n(x - 3.2)} ${n(y + 3.6)}H${n(x + 3.2)}Q${n(x + 1.6)} ${n(y + 2.6)} ${n(x + 1.4)} ${n(y - 1.2)}Z`, c, { lleno: true, op: 1, g: 0.8 })
    + rect(x - 4.6, y + 3.6, 9.2, 2.2, c, { op: 1, rx: 1, g: 0.6 });
  const notaM = (x, y, c) => `<ellipse cx="${n(x - 2)}" cy="${n(y + 3)}" rx="2.8" ry="2.1" fill="${C(c)}"/>` + camino(`M${n(x + 0.6)} ${n(y + 3)}V${n(y - 6)}Q${n(x + 3)} ${n(y - 3)} ${n(x + 4.5)} ${n(y - 2)}`, c, { g: 1.4 });
  const ZONAS = ['AB', 'A', 'B', ''];
  const cuantas = e => ZONAS.reduce((a, z) => a + (e.grupos[z] || 0), 0);

  const E = {
    dados: {
      alto: e => (e.arriba ? 56 : 0) + 26 + 6 * 24 + 2,
      dibujar(e) {
        let s = '', y0 = 0;
        if (e.arriba) {
          const [a, b] = Array.isArray(e.arriba) ? e.arriba : ['?', '?'];
          s += dado(92, 2, 32, a, false) + dado(196, 2, 32, b, true);
          s += txt(108, 50, 'dado blanco', { tam: 12 }) + txt(212, 50, 'dado negro', { tam: 12 });
          y0 = 56;
        }
        const x0 = 44, cw = (W - 4 - x0) / 6, ch = 24, yg = y0 + 26;
        for (let j = 1; j <= 6; j++) s += dado(x0 + cw * (j - 0.5) - 9, y0 + 3, 18, j, true);
        for (let i = 1; i <= 6; i++) s += dado(14, yg + ch * (i - 1) + 3, 18, i, false);
        const col = {}; for (const [i, j, c] of e.celdas || []) col[`${i},${j}`] = c;
        const ten = {}; if (Array.isArray(e.tenue)) for (const [i, j] of e.tenue) ten[`${i},${j}`] = 1;
        for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
          const x = x0 + cw * (j - 1), y = yg + ch * (i - 1), c = col[`${i},${j}`], tn = ten[`${i},${j}`] || (e.tenue === 'resto' && !c);
          s += c ? rect(x + 1, y + 1, cw - 2, ch - 2, c, { op: 0.24, rx: 3, g: 1.4 }) : rect(x + 1, y + 1, cw - 2, ch - 2, null, { op: 0, rx: 3, g: 1, so: tn ? 0.12 : 0.3 });
          const t = e.texto === 'suma' ? String(i + j) : e.texto === 'nada' ? '' : `${i};${j}`;
          if (t) s += `<g${tn ? ' opacity="0.3"' : ''}>${txt(x + cw / 2, y + 16, t, { tam: e.texto === 'suma' ? 13 : 11, peso: c ? 700 : 400 })}</g>`;
        }
        return s;
      },
    },
    bolsas: {
      alto: e => { const g = geoBolsas(e); return g.alto; },
      dibujar(e) {
        const g = geoBolsas(e); let s = '';
        g.bolsas.forEach(b => {
          const { x0, x1, yt, yb } = b, h = yb - yt;
          if (b.rotulo) s += txt((x0 + x1) / 2, 13, b.rotulo, { tam: 13, peso: 700 });
          const cx = (x0 + x1) / 2;
          s += camino(`M${n(x0 + 30)} ${n(yt)}Q${n(x0 - 4)} ${n(yt + 10)} ${n(x0 + 1)} ${n(yt + h * 0.55)}Q${n(x0 + 2)} ${n(yb)} ${n(x0 + 26)} ${n(yb)}L${n(x1 - 26)} ${n(yb)}Q${n(x1 - 2)} ${n(yb)} ${n(x1 - 1)} ${n(yt + h * 0.55)}Q${n(x1 + 4)} ${n(yt + 10)} ${n(x1 - 30)} ${n(yt)}Z`, null, { lleno: true, op: 0.05, g: 1.8 });
          // La boca fruncida de la bolsa, con su cordón y el nudo.
          s += camino(`M${n(x0 + 30)} ${n(yt)}Q${n(cx)} ${n(yt + 6)} ${n(x1 - 30)} ${n(yt)}M${n(cx - 4)} ${n(yt + 3)}Q${n(cx - 16)} ${n(yt - 6)} ${n(cx - 8)} ${n(yt - 7)}M${n(cx + 4)} ${n(yt + 3)}Q${n(cx + 16)} ${n(yt - 6)} ${n(cx + 8)} ${n(yt - 7)}`, null, { g: 1.2 });
          b.pos.forEach(([x, y], k) => { s += ficha(x, y, b.fichas[k]); });
          if (b.conFuera) {
            s += txt(x0 + 2, yb + 23, 'afuera:', { tam: 12, ancla: 'start' });
            b.posFuera.forEach(([x, y], k) => { s += ficha(x, y, b.fuera[k]); });
          }
        });
        return s;
      },
    },
    tarjetas: {
      alto: e => { const cols = e.columnas || 6; return Math.ceil(cuantas(e) / cols) * 38 + (e.pie ? 24 : 0) + 2; },
      dibujar(e) {
        const cols = e.columnas || 6, w = (W - 8 - (cols - 1) * 4) / cols, h = 34, ver = e.ver || ZONAS, marca = e.marca || [];
        let s = '', k = 0;
        for (const z of ZONAS) for (let q = 0; q < (e.grupos[z] || 0); q++, k++) {
          const x = 4 + (k % cols) * (w + 4), y = 2 + Math.floor(k / cols) * 38, tn = !ver.includes(z);
          let t = marca.includes(z) ? rect(x, y, w, h, 'f', { op: 0.12, rx: 5, g: 2 }) : rect(x, y, w, h, null, { fondo: 'var(--card)', op: 1, rx: 5, g: 1.2, so: 0.55 });
          // La persona, a la izquierda; los talleres, a la derecha.
          const px = x + Math.min(10, w * 0.24);
          t += circ(px, y + 11, 4, null, { op: 0.15, g: 1.2 }) + camino(`M${n(px - 7)} ${n(y + h - 5)}Q${n(px - 7)} ${n(y + 17)} ${n(px)} ${n(y + 17)}Q${n(px + 7)} ${n(y + 17)} ${n(px + 7)} ${n(y + h - 5)}`, null, { g: 1.2 });
          if (z.includes('A')) t += peon(x + w - 16, y + 12, 'o');
          if (z.includes('B')) t += notaM(x + w - 6, y + h - 10, 'i');
          s += tn ? `<g opacity="0.22">${t}</g>` : t;
        }
        if (e.pie) s += txt(W / 2, Math.ceil(cuantas(e) / cols) * 38 + 18, e.pie, { tam: 13, peso: 600 });
        return s;
      },
    },
    // Los totales de un salón, sin una tarjeta por persona: «ajedrez: 18», «danza: 15», «los dos: 6».
    resumen: {
      alto: e => (e.titulo ? 26 : 0) + e.filas.length * 28 + 4,
      dibujar(e) {
        let s = '', y = 2;
        if (e.titulo) { s += txt(W / 2, 17, e.titulo, { tam: 14, peso: 700 }); y = 28; }
        const x0 = 56, w = W - 2 * x0;
        e.filas.forEach((q, k) => {
          const yy = y + k * 28;
          s += rect(x0, yy, w, 24, q.c || null, { op: q.c ? 0.1 : 0, rx: 5, g: 1.2 });
          if (q.ic.includes('A')) s += peon(x0 + 14, yy + 12, 'o');
          if (q.ic.includes('B')) s += notaM(x0 + (q.ic === 'AB' ? 28 : 14), yy + 10, 'i');
          s += txt(x0 + 42, yy + 17, q.t, { tam: 13, ancla: 'start', peso: 600, color: q.c });
        });
        return s;
      },
    },
    arbol: {
      alto: e => hojas(e).length * 30 + 8,
      dibujar(e) {
        const hs = hojas(e); let s = '', k = 0;
        const ys1 = e.ramas.map(r => { const m = (r.hijos && r.hijos.length) || 1, y = 18 + 30 * (k + (m - 1) / 2); k += m; return y; });
        const yr = (ys1[0] + ys1[ys1.length - 1]) / 2;
        s += circ(8, yr, 3.5, null, { op: 1 });
        k = 0;
        e.ramas.forEach((r, a) => {
          const y1 = ys1[a];
          s += T.linea(11, yr, 76, y1, { grosor: 1.6, color: r.c });
          if (r.p) s += txt(...lado(11, yr, 76, y1, 0.55), r.p, { tam: 12, peso: 700, color: r.c });
          s += txt(80, y1 + 4, r.t, { tam: 12, ancla: 'start', peso: 700, color: r.c });
          if (!r.hijos || !r.hijos.length) { if (r.fin) s += txt(W - 6, y1 + 4, r.fin, { tam: 12, ancla: 'end' }); k++; return; }
          r.hijos.forEach(h => {
            const y2 = 18 + 30 * k; k++;
            s += T.linea(140, y1, 210, y2, { grosor: 1.6, color: h.c });
            if (h.p) s += txt(...lado(140, y1, 210, y2, 0.6), h.p, { tam: 12, peso: 700, color: h.c });
            s += txt(214, y2 + 4, h.t, { tam: 12, ancla: 'start', peso: 700, color: h.c });
            if (h.fin) s += txt(W - 4, y2 + 4, h.fin, { tam: 12, ancla: 'end', ...(h.cf ? { color: h.cf, peso: 700 } : {}) });
          });
        });
        return s;
      },
    },
    fabrica: {
      alto: () => 44 + 10 * 16 + 4,
      dibujar(e) {
        // Una máquina que saca cuadernos: el cuerpo con su engranaje, la boca de salida y un cuaderno que sale (lector en
        // frío: la de antes parecía una cámara de fotos).
        const engranaje = (cx, cy, c) => { let d = ''; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; d += `M${n(cx + 4 * Math.cos(a))} ${n(cy + 4 * Math.sin(a))}L${n(cx + 6.4 * Math.cos(a))} ${n(cy + 6.4 * Math.sin(a))}`; } return camino(d, c, { g: 1.6 }) + circ(cx, cy, 4, c, { op: 0.4, g: 1.2 }); };
        const maq = (x, c, t) => rect(x, 4, 24, 26, c, { op: 0.18, rx: 3 }) + engranaje(x + 12, 15, c) + rect(x + 24, 20, 6, 8, c, { op: 0.3, rx: 1, g: 1 })
          + rect(x + 31, 21, 7, 9, c, { op: 0.9, rx: 1, g: 1 }) + camino(`M${n(x + 33)} ${n(24)}H${n(x + 36.5)}M${n(x + 33)} ${n(27)}H${n(x + 36.5)}`, null, { trazo: 'var(--card)', g: 0.8 })
          + txt(x + 42, 24, t, { tam: 13, ancla: 'start', peso: 700, color: c });
        let s = maq(40, 'o', 'máquina A') + maq(180, 'i', 'máquina B');
        const x0 = 80, y0 = 40, a = Math.max(0, Math.min(100, e.a | 0));
        for (let k = 0; k < 100; k++) {
          const x = x0 + (k % 10) * 16, y = y0 + Math.floor(k / 10) * 16, deA = k < a;
          const malo = e.marcas !== false && (deA ? k >= a - (e.fa | 0) : k >= 100 - (e.fb | 0));
          s += rect(x, y, 13, 13, deA ? 'o' : 'i', { op: 0.22, rx: 2, g: 1.2 });
          if (malo) s += camino(`M${n(x + 2.5)} ${n(y + 2.5)}L${n(x + 10.5)} ${n(y + 10.5)}M${n(x + 10.5)} ${n(y + 2.5)}L${n(x + 2.5)} ${n(y + 10.5)}`, 'h', { g: 2.2 });
        }
        return s;
      },
    },
    ruleta: {
      alto: () => 176,
      dibujar(e) {
        const cx = 92, cy = 88, r = 80; let s = '', a0 = -Math.PI / 2;
        e.sectores.forEach((q, k) => {
          const a1 = a0 + 2 * Math.PI * q.p, lg = q.p > 0.5 ? 1 : 0;
          s += `<path d="M${cx} ${cy}L${n(cx + r * Math.cos(a0))} ${n(cy + r * Math.sin(a0))}A${r} ${r} 0 ${lg} 1 ${n(cx + r * Math.cos(a1))} ${n(cy + r * Math.sin(a1))}Z" fill="${C(q.c)}" fill-opacity="${[0.12, 0.26, 0.4, 0.18][k % 4]}" stroke="var(--card)" stroke-width="2"/>`;
          const am = (a0 + a1) / 2; s += txt(cx + r * 0.6 * Math.cos(am), cy + r * 0.6 * Math.sin(am) + 5, q.t, { tam: 13, peso: 700 });
          s += txt(196, 40 + k * 26, `${q.t}: ${q.q}`, { tam: 13, ancla: 'start' });
          a0 = a1;
        });
        s += circ(cx, cy, r, null, { op: 0, g: 1.8 }) + camino(`M${cx} ${cy - r - 8}L${cx - 6} ${cy - r - 18}H${cx + 6}Z`, null, { lleno: true, op: 1 });
        return s;
      },
    },
    caras: {
      alto: e => 34 + (e.pie ? 20 : 0),
      dibujar(e) {
        const m = e.caras.length, paso = Math.min(48, (W - 8) / m), x0 = (W - paso * m) / 2; let s = '';
        e.caras.forEach((t, k) => { s += dado(x0 + paso * k + (paso - 30) / 2, 2, 30, t, false); if (e.pie) s += txt(x0 + paso * (k + 0.5), 50, e.pie[k], { tam: 12 }); });
        return s;
      },
    },
    nota: { alto: () => 24, dibujar: e => txt(W / 2, 17, e.t, { color: e.c, peso: 700, tam: 14 }) },
  };
  function geoBolsas(e) {
    const bs = e.bolsas || [], dos = bs.length > 1, conFuera = bs.some(b => b.fuera !== undefined);
    const ancho = dos ? 148 : 200, conRot = bs.some(b => b.rotulo), yt = conRot ? 30 : 12;
    const cols = Math.floor((ancho - 26) / 24);
    const filas = Math.max(1, ...bs.map(b => Math.ceil((b.fichas || []).length / cols)));
    const yb = yt + 28 + filas * 24;
    const bolsas = bs.map((b, i) => {
      const cx = dos ? (i ? 240 : 80) : W / 2, x0 = cx - ancho / 2, x1 = cx + ancho / 2, fs = b.fichas || [];
      const pos = fs.map((_, k) => { const fila = Math.floor(k / cols), enFila = Math.min(cols, fs.length - fila * cols); return [cx + (k % cols - (enFila - 1) / 2) * 24, yt + 24 + (filas - Math.ceil(fs.length / cols)) * 12 + fila * 24]; });
      const posFuera = (b.fuera || []).map((_, k) => [x0 + 66 + k * 24, yb + 19]);
      return Object.assign({}, b, { fichas: fs, x0, x1, yt, yb, pos, posFuera, conFuera });
    });
    return { bolsas, alto: yb + (conFuera ? 36 : 4) };
  }
  // El rótulo de una rama: arriba a la izquierda si sube, abajo a la derecha si baja (no toca la línea ni a la vecina).
  const lado = (xa, ya, xb, yb, t) => { const x = xa + (xb - xa) * t, y = ya + (yb - ya) * t; return yb < ya - 1 ? [x - 8, y - 6] : yb > ya + 1 ? [x + 8, y + 15] : [x, y - 6]; };
  const hojas = e => e.ramas.flatMap(r => (r.hijos && r.hijos.length ? r.hijos : [r]));

  const lista = d => (d.escenas || [d]).map((e, i) => Object.assign({ zona: e.zona === undefined ? i : e.zona }, e));
  function geometria(d) {
    const zs = {}; for (const e of lista(d)) zs[e.zona] = Math.max(zs[e.zona] || 0, E[e.escena].alto(e));
    const y = {}; let t = 4; for (const k of Object.keys(zs).sort((a, b) => a - b)) { y[k] = t; t += zs[k] + 4; }
    return { y, alto: t + 2 };
  }
  function dibujar(d, estado = {}) {
    const g = geometria(d), c = (estado && estado.corte) || 0; let s = '';
    for (const e of lista(d)) {
      if ((e.desde || 0) > c || (e.hasta !== undefined && c > e.hasta)) continue;
      s += `<g transform="translate(0 ${n(g.y[e.zona])})" data-prueba="arit-azar">${E[e.escena].dibujar(e)}</g>`;
    }
    return T.svg(W, g.alto, s, { alt: alt(d) });
  }
  const contar = (xs, c) => xs.filter(f => (c === 'estrella' || c === 'luna' ? f.ic === c : f.c === c)).length;
  const DICE = {
    dados: e => `Tabla de los dos dados: 36 casillas, filas del dado blanco y columnas del negro${(e.celdas || []).length ? `; ${(e.celdas || []).length} casillas marcadas` : ''}`,
    bolsas: e => e.bolsas.map(b => `${b.rotulo || 'Bolsa'}: ${b.fichas.length} fichas${contar(b.fichas, 'estrella') ? `, ${contar(b.fichas, 'estrella')} con estrella y ${contar(b.fichas, 'luna')} con luna` : contar(b.fichas, 'o') ? `, ${contar(b.fichas, 'o')} anaranjadas y ${b.fichas.length - contar(b.fichas, 'o')} blancas` : ''}${b.fuera && b.fuera.length ? `; afuera, ${b.fuera.length}` : ''}`).join('. '),
    tarjetas: e => `${cuantas(e)} tarjetas de alumnos: ${e.grupos.AB || 0} con los dos talleres, ${e.grupos.A || 0} solo con ajedrez, ${e.grupos.B || 0} solo con danza y ${e.grupos[''] || 0} sin taller`,
    resumen: e => `${e.titulo ? e.titulo + ': ' : ''}${e.filas.map(q => q.t).join(', ')}`,
    arbol: e => `Árbol: ${e.ramas.map(r => `${r.t}${r.p ? ` (${r.p})` : ''}${r.hijos ? ' y luego ' + r.hijos.map(h => `${h.t}${h.p ? ` (${h.p})` : ''}`).join(' o ') : ''}`).join('; ')}`,
    fabrica: e => `Caja de 100 cuadernos: ${e.a} de la máquina A y ${100 - e.a} de la B${e.marcas !== false ? `; fallados: ${e.fa} de A y ${e.fb} de B` : ''}`,
    ruleta: e => `Ruleta: ${e.sectores.map(q => `${q.t} con ${q.q}`).join(', ')}`,
    caras: e => `Caras de un dado: ${e.caras.join(', ')}`,
    nota: e => e.t,
  };
  function alt(d) { return d.alt || lista(d).filter(e => !e.desde).map(e => DICE[e.escena](e)).join('. '); }

  return { id: 'arit-azar', dibujar, alt, geometria, ESCENAS: Object.keys(E) };
});
