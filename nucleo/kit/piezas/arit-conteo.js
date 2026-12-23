/*
 * Pieza «arit-conteo» (aritmética, «Análisis combinatorio», tanda B2, 23 dic 2026): los objetos de la unidad. Dibujos de
 * prueba (data-prueba): Gerson decide después cuáles reemplaza.
 *
 * Afirmación de la figura: cada bandeja, mesa, tarjeta o palabra dibujada es un resultado; lo que no se dibuja, se dice.
 *
 * datos = { escena, … } | { escenas: [{ escena, zona, desde, hasta, … }] }   (zonas: una debajo de otra)
 *   desde, hasta: la escena se ve con desde ≤ corte ≤ hasta; su lugar se reserva siempre.
 *   menus       { entradas: [t], segundos: [t] }                       una bandeja por cada pareja
 *   platos      { grupos: [{ n, t, c, tipo: 'hondo' | 'plano' }] }      platos sueltos, un grupo por fila
 *   cuadro      { m, k, filas, t }                                      m filas de k bandejas chicas; se llenan `filas`
 *   caminos     { lugares: [t], tramos: [n], directos }                 n caminos entre lugares seguidos
 *   casillas    { cs: [{ t, sub, c }], arriba }                         un casillero por puesto, con sus opciones
 *   podio       { n, r }                                                n corredores y r puestos; van los r primeros
 *   ronda       { mesas: [{ orden: [t], rotulo, c, marca: [t] }], asientos } mesas redondas vistas desde arriba
 *   letras      { fichas: [{ t, sub, c }] }                             letras en fichas de madera
 *   palabras    { ps: [t], columnas }                                   lista de palabras o códigos
 *   equipos     { grupos: [[t, …]], columnas, c }                       una tarjeta por grupo
 *   fila        { personas: [{ t, c }], bloque: { a, b, t } }           personas en fila; el bloque encierra de a hasta b
 *   cuadricula  { a, b, de, hasta, por: [x, y] }                        calles: a cuadras al este y b al norte
 *   circulo     { n }                                                   n puntos en una circunferencia
 *   nota        { t, c }                                                una línea de texto
 * estado = { corte }
 * Colores: lo que hay para elegir, naranja (o); los puestos o la segunda elección, turquesa (i); los resultados, violeta (f);
 * lo que hace iguales a varios órdenes (giros, copias, bloque), carmín (h). Función pura de (datos, estado).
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
  const rect = (x, y, w, h, c, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${o.rx === undefined ? 4 : o.rx}" fill="${C(c)}" fill-opacity="${o.op === undefined ? 0.1 : o.op}" stroke="${C(c)}" stroke-width="${o.g || 1.5}"${o.disc ? ' stroke-dasharray="4 4"' : ''}/>`;
  const circ = (x, y, r, c, o = {}) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${C(c)}" fill-opacity="${o.op === undefined ? 0.14 : o.op}" stroke="${C(c)}" stroke-width="${o.g || 1.5}"/>`;
  const trazo = (d, c, o = {}) => `<path d="${d}" fill="${o.lleno ? C(c) : 'none'}"${o.lleno ? ' fill-opacity="0.16"' : ''} stroke="${C(c)}" stroke-width="${o.g || 1.5}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Una persona: cabeza y hombros, con su letra en el pecho. (x, y): centro de la base; mide 26 × 38.
  const persona = (x, y, t, c) => circ(x, y - 30, 7, c) + trazo(`M${n(x - 13)} ${n(y)}V${n(y - 10)}Q${n(x - 13)} ${n(y - 20)} ${n(x)} ${n(y - 20)}Q${n(x + 13)} ${n(y - 20)} ${n(x + 13)} ${n(y - 10)}V${n(y)}Z`, c, { lleno: true }) + (t ? txt(x, y - 4, t, { color: c, peso: 700 }) : '');
  // Plato hondo (sopa) o plano (segundo), de frente; (x, y): centro; mide 2a × a.
  const plato = (x, y, a, tipo, c) => (tipo === 'hondo' ? trazo(`M${n(x - a)} ${n(y - a * 0.3)}H${n(x + a)}Q${n(x + a * 0.8)} ${n(y + a * 0.55)} ${n(x)} ${n(y + a * 0.55)}Q${n(x - a * 0.8)} ${n(y + a * 0.55)} ${n(x - a)} ${n(y - a * 0.3)}Z`, c, { lleno: true })
    : `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(a * 0.5)}" fill="${C(c)}" fill-opacity="0.12" stroke="${C(c)}" stroke-width="1.5"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a * 0.55)}" ry="${n(a * 0.26)}" fill="${C(c)}" fill-opacity="0.3"/>`);

  const porFila = q => (q <= 2 ? q : 3);
  const E = {
    menus: {
      alto: e => 26 + 36 * Math.max(e.entradas.length, e.filas || 0) + 4,
      dibujar(e) {
        const w = Math.min(64, 244 / e.segundos.length); let s = '';
        e.segundos.forEach((t, j) => { s += txt(72 + w * (j + 0.5), 18, t, { color: 'i', peso: 700 }); });
        e.entradas.forEach((t, i) => {
          const y = 26 + 36 * i; s += txt(66, y + 22, t, { color: 'o', peso: 700, ancla: 'end' });
          e.segundos.forEach((_, j) => { const x = 72 + w * (j + 0.5); s += rect(x - 26, y + 3, 52, 28, 'f', { op: 0.06, rx: 6 }) + plato(x - 12, y + 16, 9, 'hondo', 'o') + plato(x + 11, y + 17, 11, 'plano', 'i'); });
        });
        return s;
      },
    },
    platos: {
      alto: e => 42 * e.grupos.length + 4,
      dibujar(e) {
        let s = '';
        e.grupos.forEach((g, i) => { const y = 24 + 42 * i, p = Math.min(38, 216 / g.n); s += txt(8, y + 5, g.t, { color: g.c, peso: 700, ancla: 'start' }); for (let j = 0; j < g.n; j++) s += plato(108 + p * j, y, Math.min(15, p / 2 - 2), g.tipo, g.c); });
        return s;
      },
    },
    cuadro: {
      alto: e => 24 * e.m + (e.t ? 24 : 4),
      dibujar(e) {
        const w = Math.min(38, 260 / e.k), x0 = (W - w * e.k) / 2; let s = '';
        for (let i = 0; i < e.m; i++) for (let j = 0; j < e.k; j++) { const si = i < (e.filas === undefined ? e.m : e.filas); s += rect(x0 + w * j + 2, 24 * i + 3, w - 4, 19, si ? 'f' : null, { op: si ? 0.2 : 0.03, g: si ? 1.5 : 0.8 }); }
        if (e.t) s += txt(W / 2, 24 * e.m + 18, e.t, { color: 'f', peso: 700 });
        return s;
      },
    },
    caminos: {
      alto: e => (e.directos ? 134 : 96),
      dibujar(e) {
        const q = e.tramos.length, X = i => 34 + 252 * i / q, y = 44, col = ['o', 'i', 'f']; let s = '';
        e.tramos.forEach((k, i) => { const a = X(i) + 15, b = X(i + 1) - 15; for (let j = 0; j < k; j++) { const d = k === 1 ? 0 : 68 * (j / (k - 1) - 0.5); s += trazo(`M${n(a)} ${n(y + d * 0.18)}Q${n((a + b) / 2)} ${n(y + d)} ${n(b)} ${n(y + d * 0.18)}`, col[i], { g: 2 }); } });
        for (let j = 0; j < (e.directos || 0); j++) s += trazo(`M${n(X(0) - 5 + 6 * j)} ${n(y + 16)}Q${n(W / 2)} ${n(y + 112 - 26 * j)} ${n(X(q) + 5 - 6 * j)} ${n(y + 16)}`, 'h', { g: 2 });
        e.lugares.forEach((t, i) => { s += `<circle cx="${n(X(i))}" cy="${y}" r="15" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/>` + txt(X(i), y + 5, t, { peso: 700 }); });
        return s;
      },
    },
    casillas: {
      alto: e => (e.arriba ? 22 : 0) + (e.cs.some(c => c.sub) ? 68 : 48),
      dibujar(e) {
        const k = e.cs.length, w = Math.min(k > 3 ? 62 : 84, 304 / k), wc = Math.min(54, w - 8), x0 = (W - w * k) / 2, y = e.arriba ? 24 : 4; let s = e.arriba ? txt(W / 2, 16, e.arriba, { color: e.ac }) : '';
        e.cs.forEach((c, j) => { const x = x0 + w * (j + 0.5); s += rect(x - wc / 2, y, wc, 36, c.c || 'o', { op: 0.08 }) + txt(x, y + 25, c.t, { color: c.c || 'o', peso: 700, tam: 18 }); if (c.sub) s += txt(x, y + 55, c.sub, { color: 'i' }); });
        return s;
      },
    },
    podio: {
      alto: () => 190,
      dibujar(e) {
        const L = 'ABCDEFGH', p = Math.min(44, 304 / e.n), w = Math.min(70, 300 / e.r), x0 = (W - w * e.r) / 2; let s = '';
        for (let i = 0; i < e.n; i++) { const x = (W - p * e.n) / 2 + p * (i + 0.5); s += i < e.r ? `<g class="kit-tenue">${persona(x, 44, L[i], null)}</g>` : persona(x, 44, L[i], 'o'); }
        for (let j = 0; j < e.r; j++) { const x = x0 + w * (j + 0.5), h = 62 - 9 * j; s += persona(x, 168 - h, L[j], 'i') + rect(x - w / 2 + 1, 168 - h, w - 2, h, 'i', { op: 0.1, rx: 2 }) + txt(x, 187, `${j + 1}.º`, { color: 'i' }) + txt(x, 160, String(e.n - j), { color: 'o', peso: 700, tam: 18 }); }
        return s;
      },
    },
    ronda: {
      alto: e => { const g = porFila(e.mesas.length); return (g === 3 ? 122 : 158) * Math.ceil(e.mesas.length / g); },
      dibujar(e) {
        const g = porFila(e.mesas.length), chica = g === 3, H = chica ? 122 : 158, R = chica ? 34 : 50, rp = chica ? 11 : 14; let s = '';
        e.mesas.forEach((m, i) => {
          const f = Math.floor(i / g), enF = Math.min(g, e.mesas.length - f * g), x = W / enF * (i % g + 0.5), y = H * f + R + rp + 3, k = m.orden.length;
          s += circ(x, y, R - rp - 4, null, { op: 0.05 });
          m.orden.forEach((t, j) => { const a = -Math.PI / 2 + 2 * Math.PI * j / k, px = x + R * Math.cos(a), py = y + R * Math.sin(a), c = (m.marca || []).includes(t) ? 'h' : t === '?' || t === '' ? null : 'o'; s += (t === '' ? `<circle cx="${n(px)}" cy="${n(py)}" r="${rp}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 3"/>` : circ(px, py, rp, c) + txt(px, py + 5, t, { color: c, peso: 700, min: 0, max: W })); });
          if (m.rotulo) s += txt(x, y + R + rp + 17, m.rotulo, { color: m.c, peso: 700 });
        });
        return s;
      },
    },
    letras: {
      alto: () => 48,
      dibujar(e) { const k = e.fichas.length, w = Math.min(44, 304 / k), x0 = (W - w * k) / 2; return e.fichas.map((c, j) => rect(x0 + w * j + 2, 5, w - 4, 38, c.c || 'o', { op: 0.1 }) + txt(x0 + w * (j + 0.5), 30, c.t + (c.sub || ''), { color: c.c || 'o', peso: 700, tam: w < 36 ? 15 : 18 })).join(''); },
    },
    palabras: {
      alto: e => 24 * Math.max(Math.ceil(e.ps.length / (e.columnas || 6)), e.filas || 0) + 6,
      dibujar(e) { const k = e.columnas || 6, w = Math.min(100, 308 / k), q = Math.min(k, e.ps.length), x0 = (W - w * q) / 2; return e.ps.map((t, i) => txt(x0 + w * (i % k + 0.5), 24 * Math.floor(i / k) + 19, t, { color: e.c || 'f', peso: 700, tam: 14 })).join(''); },
    },
    equipos: {
      alto: e => 32 * Math.max(Math.ceil(e.grupos.length / (e.columnas || 4)), e.filas || 0) + 4,
      dibujar(e) {
        const k = e.columnas || 4, w = 308 / k, x0 = 6 + w * Math.max(0, k - e.grupos.length) / 2; let s = '';
        e.grupos.forEach((g, i) => { const x = x0 + w * (i % k), y = 32 * Math.floor(i / k) + 3, p = Math.min(18, (w - 12) / g.length); s += rect(x + 2, y, w - 4, 26, e.c || 'f', { op: 0.07, rx: 6 }); g.forEach((t, j) => { const px = x + w / 2 + p * (j - (g.length - 1) / 2); s += circ(px, y + 13, 8, 'o', { g: 1, op: 0.1 }) + txt(px, y + 17.5, t, { color: 'o', peso: 700, tam: 12 }); }); });
        return s;
      },
    },
    fila: {
      alto: e => 46 + (e.bloque ? 30 : 0),
      dibujar(e) {
        const k = e.personas.length, p = Math.min(48, 304 / k), X = j => (W - p * k) / 2 + p * (j + 0.5), y = e.bloque ? 46 : 42; let s = '';
        if (e.bloque) s += rect(X(e.bloque.a) - p / 2 + 1, 3, p * (e.bloque.b - e.bloque.a + 1) - 2, 48, 'h', { op: 0.06, disc: true, rx: 8 }) + txt((X(e.bloque.a) + X(e.bloque.b)) / 2, 68, e.bloque.t, { color: 'h', peso: 700 });
        e.personas.forEach((q, j) => { s += persona(X(j), y, q.t, q.c === undefined ? 'o' : q.c); });
        return s;
      },
    },
    cuadricula: {
      alto: e => 34 * e.b + 46,
      dibujar(e) {
        const u = 34, x0 = (W - u * e.a) / 2, X = i => x0 + u * i, Y = j => 22 + u * (e.b - j); let s = '';
        for (let i = 0; i <= e.a; i++) s += T.linea(X(i), Y(0), X(i), Y(e.b), { grosor: 1.2, opacidad: 0.5 });
        for (let j = 0; j <= e.b; j++) s += T.linea(X(0), Y(j), X(e.a), Y(j), { grosor: 1.2, opacidad: 0.5 });
        s += circ(X(0), Y(0), 5, 'o', { op: 1 }) + circ(X(e.a), Y(e.b), 5, 'i', { op: 1 }) + txt(X(0), Y(0) + 20, e.de, { color: 'o', peso: 700 }) + txt(X(e.a), Y(e.b) - 9, e.hasta, { color: 'i', peso: 700 });
        if (e.por) s += circ(X(e.por[0]), Y(e.por[1]), 6, 'h', { op: 1 }) + txt(X(e.por[0]) + 8, Y(e.por[1]) - 8, e.pnombre, { color: 'h', peso: 700, ancla: 'start' });
        return s;
      },
    },
    circulo: {
      alto: () => 142,
      dibujar(e) { let s = circ(W / 2, 71, 54, null, { op: 0.03 }); for (let i = 0; i < e.n; i++) { const a = -Math.PI / 2 + 2 * Math.PI * i / e.n; s += circ(W / 2 + 54 * Math.cos(a), 71 + 54 * Math.sin(a), 5, 'o', { op: 1 }); } return s; },
    },
    nota: { alto: () => 24, dibujar: e => txt(W / 2, 17, e.t, { color: e.c, peso: 700 }) },
  };

  const lista = d => (d.escenas || [d]).map((e, i) => Object.assign({ zona: e.zona === undefined ? i : e.zona }, e));
  function geometria(d) {
    const zs = {}; for (const e of lista(d)) zs[e.zona] = Math.max(zs[e.zona] || 0, E[e.escena].alto(e));
    const y = {}; let t = 4; for (const k of Object.keys(zs).sort((a, b) => a - b)) { y[k] = t; t += zs[k] + 4; }
    return { y, alto: t + 2 };
  }
  function dibujar(d, estado = {}) {
    const g = geometria(d), c = estado.corte || 0; let s = '';
    for (const e of lista(d)) {
      if ((e.desde || 0) > c || (e.hasta !== undefined && c > e.hasta)) continue;
      s += `<g transform="translate(0 ${n(g.y[e.zona])})" data-prueba="arit-conteo">${E[e.escena].dibujar(e)}</g>`;
    }
    return T.svg(W, g.alto, s, { alt: alt(d) });
  }
  const DICE = {
    menus: e => `Bandejas de comida: ${e.entradas.length} filas (${e.entradas.join(', ')}) por ${e.segundos.length} columnas (${e.segundos.join(', ')})`,
    platos: e => `Platos: ${e.grupos.map(g => `${g.n} de ${g.t}`).join(' y ')}`,
    cuadro: e => `${e.m} filas de ${e.k} bandejas`,
    caminos: e => `Lugares ${e.lugares.join(', ')} con ${e.tramos.join(' y ')} caminos entre ellos${e.directos ? ` y ${e.directos} directos` : ''}`,
    casillas: e => `Casilleros en orden: ${e.cs.map(c => `${c.sub ? c.sub + ' ' : ''}${c.t}`).join(', ')}`,
    podio: e => `${e.n} corredores y un podio de ${e.r} ${e.r === 1 ? 'puesto' : 'puestos'}`,
    ronda: e => `Mesas redondas vistas desde arriba: ${e.mesas.map(m => m.orden.map(t => t || 'vacío').join('-')).join('; ')}`,
    letras: e => `Fichas con letras: ${e.fichas.map(c => c.t).join(' ')}`,
    palabras: e => `Lista: ${e.ps.join(', ')}`,
    equipos: e => `Tarjetas de grupos: ${e.grupos.map(g => g.join('')).join(', ')}`,
    fila: e => `Personas en fila: ${e.personas.map(p => p.t || 'una persona').join(', ')}${e.bloque ? `; ${e.bloque.t} encerrados juntos` : ''}`,
    cuadricula: e => `Calles en cuadrícula: ${e.a} cuadras al este y ${e.b} al norte`,
    circulo: e => `${e.n} puntos en una circunferencia`, nota: e => e.t,
  };
  function alt(d) { return d.alt || lista(d).filter(e => !e.desde).map(e => DICE[e.escena](e)).join('. '); }

  return { id: 'arit-conteo', dibujar, alt, geometria, ESCENAS: Object.keys(E) };
});
