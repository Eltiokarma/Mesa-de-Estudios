/*
 * Pieza «rm-ruedas» (razonamiento matemático, «Ruedas, poleas y engranajes»): engranajes con sus dientes, poleas y
 * ruedas con rayos, fajas abiertas y cruzadas (y cadenas) tendidas por sus tangentes de verdad, ruedas en un mismo eje,
 * cuerdas que bajan del borde a un bloque, el suelo y las barras de un objeto (bicicleta, soporte de un torno).
 * Dibujo de prueba (docs/plan-calidad.md, M4): los objetos van marcados con data-objeto y data-prueba.
 *
 * Afirmación de la figura: cada rueda está donde el dato dice y con su tamaño a una sola escala; dos engranajes que se
 * tocan comparten el paso de sus dientes (el radio va como los dientes) y engranan en el punto de contacto; la faja toca
 * las dos ruedas por sus tangentes. El sentido de giro es una flecha curva arriba de cada rueda; la marca es un punto del
 * borde que gira con la rueda (sirve para contar vueltas).
 *
 * Coordenadas en unidades, y hacia abajo. datos = {
 *   ancho: 10, alto: 6, objeto: 'manivela' | 'motor' | 'bici' | 'torno' | 'pozo' | null,
 *   ruedas: [{ id, x, y, r, dientes, rayos, color, ang (grados, horario desde arriba: lo que giró la rueda),
 *              fase (grados: dónde cae el primer diente), marca: grados desde arriba | true (0), giro: 1 | -1 | '?',
 *              manivela: true, rotulo, en: [x, y], ancla, desde, hasta, atras (contorno en trazos: va detrás),
 *              tapa: true (una carcasa cubre casi toda la rueda y deja ver el contacto: sus dientes no se pueden contar) }],
 *   fajas: [{ de: id, a: id, cruzada, cadena, color, desde, hasta }],
 *   cuerdas: [{ rueda: id, lado: 'izq' | 'der', hasta: y, bloque: 'X', color, flecha: 'sube' | 'baja', nota, notaLado,
 *               desde, hasta2 }],
 *   barras: [{ de: [x, y], a: [x, y] }], suelo: y,
 *   textos: [{ x, y, t, color, ancla, desde, hasta }], pie,
 *   recorte: [x, y, ancho, alto] (opcional, en px del marco de 320): la ventana que se muestra. Un juego la fija para
 *     todos sus estados, sin el aire vacío del marco, para que en el celular el dibujo salga más grande (23 dic).
 * }
 * estado = { corte }: se ve lo que tiene desde ≤ corte (y hasta ≥ corte). Función pura: sin ids, sin azar, sin reloj.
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
  const W = 320, PAD = 24, PIE = 28, ALTO_D = 3.5, BAJO_D = 3;
  const ve = (x, corte, h = 'hasta') => (x.desde || 0) <= corte && (x[h] === undefined || corte <= x[h]);
  const rad = g => g * Math.PI / 180;

  function geometria(d) {
    const ancho = d.ancho > 0 ? d.ancho : 10, alto = d.alto > 0 ? d.alto : 6, k = (W - 2 * PAD) / ancho;
    return { k, X: x => PAD + x * k, Y: y => PAD + y * k, alto: Math.round(2 * PAD + alto * k + PIE), base: PAD + alto * k };
  }
  // Punto de una circunferencia a un ángulo medido desde arriba, en sentido horario (y hacia abajo).
  const P = (cx, cy, r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const camino = (pts, cerrar) => 'M' + pts.map(p => `${T.n(p[0])} ${T.n(p[1])}`).join('L') + (cerrar ? 'Z' : '');

  function engranaje(cx, cy, R, z, a0) {
    const pts = [], paso = 2 * Math.PI / z, ri = R - BAJO_D, ro = R + ALTO_D;
    for (let i = 0; i < z; i++) {
      const c = a0 + i * paso;
      pts.push(P(cx, cy, ri, c - 0.27 * paso), P(cx, cy, ro, c - 0.15 * paso), P(cx, cy, ro, c + 0.15 * paso), P(cx, cy, ri, c + 0.27 * paso));
    }
    return camino(pts, true);
  }
  // Radio exterior de lo dibujado (para la flecha de giro y la faja).
  const borde = (w, g) => w.r * g.k + (w.dientes ? ALTO_D : 0);

  function rueda(g, w) {
    const cx = g.X(w.x), cy = g.Y(w.y), R = w.r * g.k, col = T.color(w.color), a = rad(w.ang || 0);
    // atras: la rueda grande de un mismo eje queda detrás de la que toca a la chica; su contorno va en trazos para que se
    // lea que la otra pasa por delante y no se mete dentro de ella (lector en frío, 23 dic).
    const op = w.atras ? '0.04' : '0.1', tr = w.atras ? ' stroke-dasharray="6 4"' : '';
    let s = '';
    if (w.dientes) {
      s += `<path d="${engranaje(cx, cy, R, w.dientes, a + rad(w.fase || 0))}" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-width="${T.GROSOR.contorno}" stroke-linejoin="round"${tr}/>`;
    } else {
      s += `<circle cx="${T.n(cx)}" cy="${T.n(cy)}" r="${T.n(R)}" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-width="${T.GROSOR.variable}"${tr}/>`;
      if (R > 14) s += `<circle cx="${T.n(cx)}" cy="${T.n(cy)}" r="${T.n(R - 5)}" fill="none" stroke="${col}" stroke-width="1" stroke-opacity="0.6"/>`;
    }
    if (w.rayos) for (let i = 0; i < 6; i++) { const [x2, y2] = P(cx, cy, R - 5, a + i * Math.PI / 3); s += T.linea(cx, cy, x2, y2, { color: w.color, grosor: 1 }); }
    s += `<circle cx="${T.n(cx)}" cy="${T.n(cy)}" r="3" fill="currentColor"/>`;
    if (w.marca !== undefined && w.marca !== false) {
      const am = a + rad(w.marca === true ? 0 : w.marca), [mx, my] = P(cx, cy, w.dientes ? R - BAJO_D - 4 : Math.max(4, R - 5), am);
      s += `<circle cx="${T.n(mx)}" cy="${T.n(my)}" r="4.5" fill="${col}" stroke="var(--card)" stroke-width="1.5"/>`;
    }
    if (w.manivela) {
      const am = a + Math.PI / 2, [x2, y2] = P(cx, cy, R * 0.7, am);
      s += T.linea(cx, cy, x2, y2, { grosor: 4 }) + `<circle cx="${T.n(x2)}" cy="${T.n(y2)}" r="5" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
    }
    return s;
  }

  // La carcasa: opaca, desde antes del centro hasta pasar el borde, hacia el lado que no toca a la rueda de su izquierda.
  function carcasa(g, w) {
    const R = borde(w, g) + 4, x = g.X(w.x) - w.r * g.k * 0.45, y = g.Y(w.y) - R, an = g.X(w.x) + R - x;
    const caja = f => `<rect x="${T.n(x)}" y="${T.n(y)}" width="${T.n(an)}" height="${T.n(2 * R)}" rx="8" ${f}/>`;
    return `<g data-objeto="carcasa" data-prueba="si">${caja('fill="var(--card)"')}${caja('fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"')}</g>`;
  }

  // El «?» va arriba; en la rueda de más a la derecha, a su derecha (por arriba pasan la faja o la cadena).
  function flechaGiro(g, w, ultima) {
    const cx = g.X(w.x), cy = g.Y(w.y), rr = borde(w, g) + 7;
    if (w.giro === '?') return ultima ? T.rotulo(cx + rr + 2, cy + 5, '?', { color: w.color, peso: 700, ancla: 'start' }) : T.rotulo(cx, cy - rr - 2, '?', { color: w.color, peso: 700, ancla: 'middle' });
    const sg = w.giro > 0 ? 1 : -1, a1 = -0.6 * sg, a2 = 0.6 * sg;
    const [x1, y1] = P(cx, cy, rr, a1), [x2, y2] = P(cx, cy, rr, a2), [x3, y3] = P(cx, cy, rr, a2 + 0.14 * sg);
    return `<path d="M${T.n(x1)} ${T.n(y1)}A${T.n(rr)} ${T.n(rr)} 0 0 ${sg > 0 ? 1 : 0} ${T.n(x2)} ${T.n(y2)}" fill="none" stroke="${T.color(w.color)}" stroke-width="${T.GROSOR.variable}" stroke-linecap="round"/>`
      + T.flecha(x2, y2, x3, y3, { color: w.color, grosor: T.GROSOR.variable });
  }

  // Faja (o cadena) tendida por las tangentes: abierta por las exteriores, cruzada por las interiores, con el tramo que
  // abraza cada rueda.
  function faja(g, f, ruedas) {
    const A = ruedas[f.de], B = ruedas[f.a];
    if (!A || !B) return '';
    const ax = g.X(A.x), ay = g.Y(A.y), bx = g.X(B.x), by = g.Y(B.y), ra = A.r * g.k + 2, rb = B.r * g.k + 2;
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy), phi = Math.atan2(dy, dx);
    const ang = (cx, cy, r, t) => [cx + r * Math.cos(t), cy + r * Math.sin(t)];
    const arco = (cx, cy, r, t0, t1) => { const n = 24, out = []; for (let i = 0; i <= n; i++) out.push(ang(cx, cy, r, t0 + (t1 - t0) * i / n)); return out; };
    let lineas, arcos;
    if (f.cruzada) {
      const b = Math.acos(Math.min(1, (ra + rb) / d));
      const a1 = phi + b, a2 = phi - b;
      lineas = [[ang(ax, ay, ra, a1), ang(bx, by, rb, a1 + Math.PI)], [ang(ax, ay, ra, a2), ang(bx, by, rb, a2 + Math.PI)]];
      arcos = [arco(ax, ay, ra, a1, 2 * Math.PI + a2), arco(bx, by, rb, a1 + Math.PI, a2 + 3 * Math.PI)];
    } else {
      const b = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / d)));
      lineas = [[ang(ax, ay, ra, phi + b), ang(bx, by, rb, phi + b)], [ang(ax, ay, ra, phi - b), ang(bx, by, rb, phi - b)]];
      arcos = [arco(ax, ay, ra, phi + b, 2 * Math.PI + phi - b), arco(bx, by, rb, phi - b, phi + b)];
    }
    const col = T.color(f.color), gr = f.cadena ? 4 : T.GROSOR.variable, disc = f.cadena ? ' stroke-dasharray="2 3"' : '';
    let s = '';
    for (const [p, q] of lineas) s += `<line x1="${T.n(p[0])}" y1="${T.n(p[1])}" x2="${T.n(q[0])}" y2="${T.n(q[1])}" stroke="${col}" stroke-width="${gr}" stroke-linecap="round"${disc}/>`;
    for (const a of arcos) s += `<path d="${camino(a)}" fill="none" stroke="${col}" stroke-width="${gr}" stroke-linecap="round"${disc}/>`;
    return s;
  }

  function cuerda(g, c, ruedas, corte) {
    const w = ruedas[c.rueda];
    if (!w) return '';
    const R = w.r * g.k + 1, x = g.X(w.x) + (c.lado === 'izq' ? -R : R), y0 = g.Y(w.y), y1 = g.Y(c.hasta);
    const col = T.color(c.color);
    let s = T.linea(x, y0, x, y1, { grosor: T.GROSOR.contorno });
    s += `<rect x="${T.n(x - 15)}" y="${T.n(y1)}" width="30" height="24" rx="3" fill="${col}" fill-opacity="0.16" stroke="${col}" stroke-width="2" data-caja="si"/>`;
    if (c.bloque) s += T.rotulo(x, y1 + 18, c.bloque, { color: c.color, peso: 700, ancla: 'middle' });
    if (c.flecha && (c.flechaDesde || 0) <= corte) {
      const fx = x + (c.notaLado === 'izq' ? -24 : 24), ya = y1 + 2, yb = y1 + 22;
      s += c.flecha === 'sube' ? T.flecha(fx, yb, fx, ya, { color: c.color, grosor: 2.5 }) : T.flecha(fx, ya, fx, yb, { color: c.color, grosor: 2.5 });
      if (c.nota) s += T.rotulo(fx + (c.notaLado === 'izq' ? -8 : 8), y1 + 18, c.nota, { color: c.color, peso: 700, ancla: c.notaLado === 'izq' ? 'end' : 'start' });
    }
    return s;
  }

  function dibujar(d, e = {}) {
    const g = geometria(d), corte = e.corte || 0, ruedas = {};
    for (const w of d.ruedas || []) ruedas[w.id] = w;
    let obj = '';
    for (const b of d.barras || []) obj += T.linea(g.X(b.de[0]), g.Y(b.de[1]), g.X(b.a[0]), g.Y(b.a[1]), { grosor: b.grosor || 3, opacidad: 0.75 });
    if (d.objeto === 'motor') {
      const w = (d.ruedas || [])[0];
      if (w) obj += `<rect x="${T.n(g.X(w.x) - 30)}" y="${T.n(g.Y(w.y) + w.r * g.k + 6)}" width="60" height="22" rx="4" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/>`;
    }
    if (d.suelo !== undefined) obj += T.linea(g.X(0), g.Y(d.suelo), g.X(d.ancho || 10), g.Y(d.suelo), { grosor: 2, opacidad: 0.7 });
    let s = d.objeto ? `<g data-objeto="${T.esc(d.objeto)}" data-prueba="si">${obj}</g>` : obj ? `<g>${obj}</g>` : '';
    // Las ruedas grandes primero: la chica de un mismo eje queda encima. La faja va después, encima de las ruedas: si
    // llega a la chica de una polea doble, se ve que la abraza a ella y no a la grande (lector en frío, 23 dic).
    const orden = (d.ruedas || []).filter(w => ve(w, corte)).slice().sort((a, b) => b.r - a.r);
    for (const w of orden) s += `<g class="kit-aparece">${rueda(g, w)}</g>`;
    for (const w of orden) if (w.tapa) s += carcasa(g, w);
    for (const f of (d.fajas || []).filter(f => ve(f, corte))) s += `<g class="kit-aparece">${faja(g, f, ruedas)}</g>`;
    for (const w of orden) if (w.giro) s += `<g class="kit-aparece">${flechaGiro(g, w, w.x >= Math.max(...orden.map(q => q.x)) && orden.filter(q => q.x === w.x).every(q => q.r <= w.r))}</g>`;
    for (const c of (d.cuerdas || []).filter(c => ve(c, corte, 'hasta2'))) s += `<g class="kit-aparece">${cuerda(g, c, ruedas, corte)}</g>`;
    // Rótulos: donde los pide la rueda (en), o en una fila bajo el mecanismo, de izquierda a derecha y sin pisarse
    // (se corren lo justo; si no caben en una fila, pasan a la siguiente).
    let fondo = Math.max(0, ...(d.ruedas || []).map(w => g.Y(w.y) + borde(w, g)));
    if (d.objeto === 'motor' && d.ruedas && d.ruedas[0]) fondo = Math.max(fondo, g.Y(d.ruedas[0].y) + d.ruedas[0].r * g.k + 28);
    const libres = [];
    // Dos ruedas de un mismo eje, en el orden de sus letras (B antes que C), sea cual sea la grande: el rótulo no cambia de
    // lugar cuando el juego cambia un radio.
    for (const w of orden.slice().sort((a, b) => a.x - b.x || String(a.id).localeCompare(String(b.id)))) if (w.rotulo) {
      if (w.en) s += `<g class="kit-aparece">${T.rotulo(g.X(w.en[0]), g.Y(w.en[1]) + 5, w.rotulo, { color: w.color, peso: 700, ancla: w.ancla || 'middle' })}</g>`;
      else libres.push({ w, an: T.ancho(w.rotulo, 16, 700), x: g.X(w.x) });
    }
    const filas = [];
    for (const r of libres) {
      let f = 0;
      for (;; f++) {
        const fila = filas[f] = filas[f] || [], ult = fila[fila.length - 1];
        const x0 = Math.max(4, r.x - r.an / 2, ult ? ult.fin + 12 : 4);
        if (x0 + r.an <= W - 4) { fila.push({ r, x0, fin: x0 + r.an }); break; }
      }
    }
    filas.forEach((fila, f) => {
      for (const q of fila) s += `<g class="kit-aparece">${T.rotulo(q.x0 + q.r.an / 2, fondo + 22 + 20 * f, q.r.w.rotulo, { color: q.r.w.color, peso: 700, ancla: 'middle', min: 4, max: W - 4 })}</g>`;
    });
    for (const t of (d.textos || []).filter(t => ve(t, corte))) s += `<g class="kit-aparece">${T.rotulo(g.X(t.x), g.Y(t.y) + 5, t.t, { color: t.color, peso: t.peso || 700, ancla: t.ancla || 'middle' })}</g>`;
    if (d.pie) s += T.rotulo(W / 2, g.base + PAD / 2 + 18, d.pie, { ancla: 'middle', peso: 700 });
    const rc = recorte(d);
    if (rc) return T.svg(rc[2], rc[3], `<g transform="translate(${T.n(-rc[0])} ${T.n(-rc[1])})">${s}</g>`, { alt: alt(d) });
    return T.svg(W, g.alto, s, { alt: alt(d) });
  }
  // La ventana pedida, si es válida: cuatro números finitos, con ancho y alto positivos.
  function recorte(d) {
    const r = d.recorte;
    return Array.isArray(r) && r.length === 4 && r.every(Number.isFinite) && r[2] > 0 && r[3] > 0 ? r : null;
  }

  const SENT = { 1: 'gira en sentido horario', '-1': 'gira en sentido antihorario', '?': 'sentido de giro por averiguar' };
  function alt(d) {
    const nom = w => w.rotulo || w.id;
    // Si el rótulo pregunta los dientes («B: ? dientes»), el texto alternativo no los dice (24 dic).
    const partes = (d.ruedas || []).map(w => `${w.dientes ? (/\? dientes/.test(w.rotulo || '') ? 'engranaje' : `engranaje de ${w.dientes} dientes`) : w.rayos ? 'rueda con rayos' : 'polea'} ${nom(w)}${w.tapa ? ', casi todo tapado por una carcasa' : ''}${w.giro ? `, ${SENT[w.giro]}` : ''}`);
    const ejes = [];
    for (const [i, a] of (d.ruedas || []).entries()) for (const b of (d.ruedas || []).slice(i + 1)) if (Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9) ejes.push(`${a.id} y ${b.id} en un mismo eje`);
    const fajas = (d.fajas || []).map(f => `${f.cadena ? 'cadena' : f.cruzada ? 'faja cruzada' : 'faja abierta'} entre ${f.de} y ${f.a}`);
    const cuerdas = (d.cuerdas || []).map(c => `bloque ${c.bloque || ''} colgado del lado ${c.lado === 'izq' ? 'izquierdo' : 'derecho'} de ${c.rueda}`);
    const txt = (d.textos || []).map(t => t.t);
    return `Mecanismo con ${partes.join('; ') || 'nada'}${ejes.length ? '; ' + ejes.join('; ') : ''}${fajas.length ? '; ' + fajas.join('; ') : ''}${cuerdas.length ? '; ' + cuerdas.join('; ') : ''}${txt.length ? '; rótulos ' + txt.join(', ') : ''}${d.pie ? '. ' + d.pie : ''}.`;
  }

  return { id: 'rm-ruedas', dibujar, alt, geometria, constantes: { W, PAD, ALTO_D } };
});
