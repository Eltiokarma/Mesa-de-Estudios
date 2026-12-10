/*
 * Pieza «fis-electrico» (física, docs/teoria.md): los objetos y los esquemas de la unidad «Corriente eléctrica y
 * circuitos» (fisica.corriente-y-circuitos), rehecha en la etapa 16 (docs/etapa16/propuesta-fisica.md §2). Los objetos son
 * dibujos de prueba (data-prueba): Gerson decide después cuáles reemplaza.
 *
 * Escenas (datos.escena):
 *   'circuito' una malla con la fuente a la izquierda, hasta tres elementos en el cable de arriba, uno en el de abajo y,
 *              a la derecha, un cable que cierra o hasta tres ramas en paralelo (de uno o dos elementos). Con
 *              estilo 'objeto' se dibujan las cosas (pilas, foco, medidores de caja, interruptor de palanca); con
 *              estilo 'esquema' (el de los exámenes), sus símbolos.
 *   'alambres' de uno a tres alambres estirados, con su largo y su grosor a escala entre ellos.
 *   'aparatos' uno o dos aparatos con su placa (foco, hervidor o pila).
 *   'grafica'  dos ejes con rectas, puntos y un área sombreada (V contra I, I contra t).
 *   'nudo'     un nudo con sus cables y la flecha de la corriente de cada uno.
 *
 * Colores (los de la unidad): corriente carmín (h: flechas y lecturas de amperímetro), voltaje y fem naranja (o: rótulo de
 * la fuente y lecturas de voltímetro), resistencia turquesa (i: resistencias, alambres y sus rótulos), potencia violeta
 * (f: el brillo del foco). Lo demás en tinta. Solo var(--c-*) y currentColor. Ancho 320, alto fijo 236.
 *
 * Afirmación de la figura: el circuito es un esquema de conexiones (topología, no distancias). Lo que mide cada aparato
 * está escrito en él o pegado a él. El brillo del foco (largo de sus rayos y relleno) crece con el número `brillo` (0 a 1)
 * que da quien llama. En 'alambres', el largo dibujado es proporcional a `largo` y el diámetro dibujado a la raíz de
 * `area`. En 'grafica', cada punto está en sus coordenadas a escala. La pieza no calcula física: dibuja lo que le dan
 * (los números los pone la teoría, regla 1).
 *
 * Rótulos: un solo <text> por rótulo; «_{…}» baja a subíndice con un tspan. Cada rótulo anota su caja y cada objeto su
 * forma (cajas(datos, estado)) para la prueba de encuadre y de choques.
 *
 * datos comunes: { escena, textos?: [{ x, y, t, ancla, color, peso, tam }], alt? }; para «Mira», { pasos: [datos…] } con
 *   estado = { paso }.
 *  circuito: { estilo, fuente, serie: [el…], ramas: [el | [el, el]…], abajo: el?, interruptor?: 'abierto' | 'cerrado',
 *              linterna?: true (con estilo 'objeto': la linterna cerrada arriba a la izquierda) }
 *    fuente = { tipo?: 'pilas' | 'bateria', n?: 1..4, invertidas?: [k…], rotulo?, r?: texto, voltimetro?: texto,
 *               corriente?: texto, color? }
 *    el = { tipo: 'foco' | 'R' | 'alambre' | 'A' | 'pila' | 'int', rotulo?, color?, lectura? (A), brillo? (foco),
 *           voltimetro?: texto, corriente?: texto, k? y grueso? (alambre), abierto? (int), invertida? (pila) }
 *  alambres: { alambres: [{ largo: 0..1, area: número relativo, titulo?, abajo?, color? }] }
 *  aparatos: { aparatos: [{ tipo: 'foco' | 'hervidor' | 'pila', placa: [texto…], brillo?, titulo?, abajo? }] }
 *  grafica:  { x: { max, paso, nombre, color? }, y: { max, paso, nombre, color? },
 *              rectas: [{ puntos: [[x, y]…], rotulo?, en?: [x, y], color?, punteada? }],
 *              puntos: [{ x, y, rotulo?, guias? }], areas: [{ puntos: [[x, y]…], rotulo?, en? }] }
 *  nudo:     { cables: [{ lado: 'izq' | 'der' | 'arr' | 'aba', entra: bool, texto }] }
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
  const W = 320, ALTO = 236;
  const XL = 62, XR = 300, YT = 72, YB = 208;
  const n = T.n, esc = T.esc;

  // ---- Rótulos y cajas ----
  function txt(ctx, x, y, s, o = {}) {
    const tam = o.tam || 13, peso = o.peso || 600, ancla = o.ancla || 'start';
    const plano = String(s).replace(/_\{([^}]*)\}/g, '$1');
    const w = T.ancho(plano, tam, peso) * 0.97;
    const xx = T.encajar(x, plano, ancla, { tam, peso, min: o.min === undefined ? 5 : o.min, max: o.max === undefined ? W - 5 : o.max });
    const izq = ancla === 'middle' ? xx - w / 2 : ancla === 'end' ? xx - w : xx;
    if (!o.dentro) ctx.cajas.push({ x0: izq, x1: izq + w, y0: y - tam * 0.78, y1: y + (/_\{/.test(s) ? 5 : tam * 0.22), t: plano });
    const partes = [];
    let resto = String(s), m;
    while ((m = resto.match(/_\{([^}]*)\}/))) {
      partes.push(esc(resto.slice(0, m.index)));
      partes.push(`<tspan dy="4" font-size="${Math.round(tam * 0.72)}">${esc(m[1])}</tspan><tspan dy="-4">​</tspan>`);
      resto = resto.slice(m.index + m[0].length);
    }
    partes.push(esc(resto));
    return `<text class="kit-txt" x="${n(xx)}" y="${n(y)}" fill="${T.color(o.color)}" stroke="var(--card)" stroke-width="${o.dentro ? 0 : 4}" stroke-linejoin="round" paint-order="stroke" font-size="${tam}"${peso !== 400 ? ` font-weight="${peso}"` : ''}${ancla !== 'start' ? ` text-anchor="${ancla}"` : ''} style="font-variant-numeric:tabular-nums">${partes.join('')}</text>`;
  }
  const marca = (ctx, x0, y0, x1, y1, t) => { ctx.formas.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1), t }); };
  const rect = (x, y, w, h, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}"${o.rx ? ` rx="${o.rx}"` : ''} fill="${o.relleno || 'none'}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''} stroke="${o.trazo || 'currentColor'}" stroke-width="${o.g === undefined ? 2 : o.g}"${o.punteada ? ' stroke-dasharray="4 3"' : ''}/>`;
  const cable = (x1, y1, x2, y2) => T.linea(x1, y1, x2, y2, { grosor: 2 });
  const punto = (x, y, r = 3.5) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="currentColor"/>`;
  const camino = (pts, o = {}) => `<path d="M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${o.cerrar ? 'Z' : ''}" fill="${o.relleno || 'none'}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''} stroke="${o.trazo || 'currentColor'}" stroke-width="${o.g || 2}" stroke-linejoin="round" stroke-linecap="round"${o.punteada ? ' stroke-dasharray="4 3"' : ''}/>`;
  const COLOR_DE = { R: 'i', alambre: 'i', pila: 'o', A: 'h', V: 'o' };

  // ---------------- Símbolos y objetos ----------------
  // Cada uno se dibuja centrado en (x, y) sobre un cable horizontal (h) o vertical. Devuelve { s, m, alto }: el SVG, el
  // semilargo que ocupa sobre el cable y el semiancho hacia los lados (para alejar los rótulos).
  const giro = (x, y, h, s) => (h ? s : `<g transform="rotate(90 ${n(x)} ${n(y)})">${s}</g>`);
  function foco(e, x, y, objeto) {
    const b = Math.max(0, Math.min(1, e.brillo || 0));
    let s = '';
    if (b > 0.02) {
      const r1 = 15, r2 = 17 + 7 * Math.sqrt(b);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; s += `<line x1="${n(x + r1 * Math.cos(a))}" y1="${n(y + r1 * Math.sin(a))}" x2="${n(x + r2 * Math.cos(a))}" y2="${n(y + r2 * Math.sin(a))}" stroke="var(--c-f)" stroke-width="2.2" stroke-linecap="round"/>`; }
    }
    s += `<circle cx="${n(x)}" cy="${n(y)}" r="11" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
    if (b > 0.02) s += `<circle cx="${n(x)}" cy="${n(y)}" r="10" fill="var(--c-f)" fill-opacity="${n(0.15 + 0.5 * b)}"/>`;
    if (objeto) {
      // Foco de rosca (dibujo de prueba, 10 dic): dos postes, el filamento en zigzag entre ellos y la rosca debajo del vidrio.
      s += camino([[x - 4, y + 9], [x - 4, y + 1]], { g: 1.4 }) + camino([[x + 4, y + 9], [x + 4, y + 1]], { g: 1.4 })
        + camino([[x - 4, y + 1], [x - 2, y - 4], [x, y + 1], [x + 2, y - 4], [x + 4, y + 1]], { g: 1.6 })
        + rect(x - 6, y + 10, 12, 8, { rx: 1.5, relleno: 'var(--card)', g: 1.6 }) + T.linea(x - 6, y + 13, x + 6, y + 13, { grosor: 1.2 }) + T.linea(x - 6, y + 16, x + 6, y + 16, { grosor: 1.2 });
    } else s += T.linea(x - 7, y - 7, x + 7, y + 7, { grosor: 1.8 }) + T.linea(x - 7, y + 7, x + 7, y - 7, { grosor: 1.8 });
    return { s: `<g data-prueba="foco" data-brillo="${n(b)}">${s}</g>`, m: 11, alto: Math.max(objeto ? 19 : 12, b > 0.02 ? 18 + 7 * Math.sqrt(b) : 12) };
  }
  function resistencia(e, x, y, h, objeto) {
    const c = T.color(e.color || 'i');
    let s;
    if (objeto) {
      s = rect(x - 18, y - 7, 36, 14, { rx: 5, relleno: 'var(--card)', trazo: c }) + rect(x - 18, y - 7, 36, 14, { rx: 5, relleno: c, op: 0.18, g: 0 });
      for (const dx of [-8, 0, 8]) s += `<line x1="${n(x + dx)}" y1="${n(y - 6)}" x2="${n(x + dx)}" y2="${n(y + 6)}" stroke="${c}" stroke-width="2.5"/>`;
    } else {
      const pts = [[x - 18, y]];
      for (let j = 0; j < 6; j++) pts.push([x - 15 + 6 * j, y + (j % 2 ? 6 : -6)]);
      pts.push([x + 18, y]);
      s = camino(pts, { trazo: c, g: 2.2 });
    }
    return { s: giro(x, y, h, `<g data-prueba="resistencia">${s}</g>`), m: 18, alto: 8 };
  }
  // Alambre estirado sobre una regla, con una pinza: la corriente recorre solo la parte de color (fracción k del total).
  const AM = 62;
  function alambre(e, x, y) {
    const k = Math.max(0.05, Math.min(1, e.k === undefined ? 1 : e.k)), xk = x - AM + 2 * AM * k, g = e.grueso ? 5 : 2.6, c = T.color(e.color || 'i');
    let s = rect(x - AM, y + 9, 2 * AM, 8, { rx: 2, relleno: 'currentColor', op: 0.12, g: 1 });
    for (let j = 0; j <= 6; j++) s += `<line x1="${n(x - AM + 2 * AM * j / 6)}" y1="${n(y + 9)}" x2="${n(x - AM + 2 * AM * j / 6)}" y2="${n(y + (j % 2 ? 13 : 17))}" stroke="currentColor" stroke-width="1"/>`;
    s += `<line x1="${n(xk)}" y1="${n(y)}" x2="${n(x + AM)}" y2="${n(y)}" stroke="currentColor" stroke-width="${g}" stroke-opacity="0.3" stroke-linecap="round"/>`;
    s += `<line data-largo="${n(2 * AM * k)}" x1="${n(x - AM)}" y1="${n(y)}" x2="${n(xk)}" y2="${n(y)}" stroke="${c}" stroke-width="${g}" stroke-linecap="round"/>`;
    // La pinza: un puente por arriba lleva la corriente desde la pinza hasta el borne de salida.
    s += camino([[xk, y - 3], [xk, y - 13], [x + AM, y - 13], [x + AM, y]], { g: 1.6 }) + camino([[xk - 4, y - 9], [xk, y - 2], [xk + 4, y - 9]], { cerrar: true, relleno: 'currentColor', g: 1 });
    return { s: `<g data-prueba="alambre">${s}</g>`, m: AM, alto: 18 };
  }
  // Medidor: una caja con su lectura (objeto) o un círculo con su letra (esquema); la lectura va aparte en el esquema.
  function medidor(ctx, letra, lectura, x, y, objeto) {
    const col = letra === 'A' ? 'h' : 'o';
    if (objeto) {
      const t = lectura || letra, w = Math.max(40, T.ancho(t, 12, 700) + 12);
      marca(ctx, x - w / 2, y - 11, x + w / 2, y + 11, `medidor ${t}`);
      return { s: `<g data-prueba="medidor">${rect(x - w / 2, y - 11, w, 22, { rx: 5, relleno: 'var(--card)' })}${txt(ctx, x, y + 4.5, t, { ancla: 'middle', tam: 12, peso: 700, color: col, dentro: true })}</g>`, m: w / 2, alto: 12, dentro: true };
    }
    marca(ctx, x - 11, y - 11, x + 11, y + 11, `medidor ${letra}`);
    return { s: `<circle cx="${n(x)}" cy="${n(y)}" r="11" fill="var(--card)" stroke="currentColor" stroke-width="2"/>${txt(ctx, x, y + 4.5, letra, { ancla: 'middle', tam: 13, peso: 700, dentro: true })}`, m: 11, alto: 12, dentro: false };
  }
  function celda(e, x, y, h, objeto, ctx) {
    const c = T.color(e.color || 'o'), inv = e.invertida ? -1 : 1;
    let s;
    if (objeto) {
      // Pila tumbada: el polo positivo (el botón) mira hacia donde empuja la corriente.
      s = rect(x - 13, y - 7, 26, 14, { rx: 3, relleno: 'var(--card)', trazo: c }) + rect(x - 13, y - 7, 26, 14, { rx: 3, relleno: c, op: 0.2, g: 0 })
        + rect(x + inv * 13 - (inv > 0 ? 0 : 3), y - 3, 3, 6, { relleno: c, trazo: c, g: 1 });
    } else {
      s = `<line x1="${n(x + inv * 4)}" y1="${n(y - 11)}" x2="${n(x + inv * 4)}" y2="${n(y + 11)}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`
        + `<line x1="${n(x - inv * 4)}" y1="${n(y - 6)}" x2="${n(x - inv * 4)}" y2="${n(y + 6)}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    }
    // En el esquema, el + junto a la raya larga (10 dic, auditoría: «a la batería de 3 V le falta el +»).
    const mas = objeto || !ctx ? '' : h ? txt(ctx, x + inv * 10, y - 16, '+', { ancla: 'middle', tam: 13, peso: 700 }) : txt(ctx, x - 15, y + inv * 10 + 4, '+', { ancla: 'end', tam: 13, peso: 700 });
    return { s: giro(x, y, h, `<g data-prueba="pila"${e.invertida ? ' data-invertida="1"' : ''}>${s}</g>`) + mas, m: objeto ? 16 : 5, alto: 12 };
  }
  function interruptor(e, x, y) {
    const ab = e.abierto;
    return { s: `<g data-prueba="interruptor" data-abierto="${ab ? 1 : 0}">${punto(x - 12, y, 3)}${punto(x + 12, y, 3)}${T.linea(x - 12, y, ab ? x + 8 : x + 12, ab ? y - 13 : y, { grosor: 2.4 })}</g>`, m: 12, alto: ab ? 14 : 4 };
  }
  function simbolo(ctx, e, x, y, h, objeto) {
    switch (e.tipo) {
      case 'foco': return foco(e, x, y, objeto);
      case 'A': return medidor(ctx, 'A', e.lectura, x, y, objeto);
      case 'V': return medidor(ctx, 'V', e.lectura, x, y, objeto);   // un voltímetro puesto en serie (por error)
      case 'pila': return celda(e, x, y, h, objeto, ctx);
      case 'int': return interruptor(e, x, y);
      case 'alambre': return alambre(e, x, y);
      default: return resistencia(e, x, y, h, objeto);
    }
  }

  // ---------------- Circuito ----------------
  function fuente(ctx, f, objeto) {
    const yF = f.r ? 118 : 140, yR = 176;
    let s = '', y0, y1;
    if (objeto && f.bloque) {
      // Batería de bloque (10 dic, auditoría): una caja con su borne +, para que 12 V no parezcan dos pilas de linterna.
      // Ancha y baja, con dos bornes arriba y franjas: se ve como la batería de una moto, no como una pila alargada.
      const c = T.color(f.color || 'o'), alto = 40, top = yF - alto / 2, w = 17;
      s += `<g data-prueba="bateria">${rect(XL - w, top, 2 * w, alto, { rx: 3, relleno: 'var(--card)', trazo: c })}${rect(XL - w, top, 2 * w, alto, { rx: 3, relleno: c, op: 0.2, g: 0 })}`
        + rect(XL - 3, top - 5, 6, 5, { relleno: c, trazo: c, g: 1 }) + rect(XL + w - 10, top - 4, 6, 4, { relleno: 'var(--card)', trazo: c, g: 1 })
        + `<line x1="${n(XL - w + 5)}" y1="${n(top + 14)}" x2="${n(XL + w - 5)}" y2="${n(top + 14)}" stroke="${c}" stroke-width="1.4"/>`
        + `<line x1="${n(XL - w + 5)}" y1="${n(top + 22)}" x2="${n(XL + w - 5)}" y2="${n(top + 22)}" stroke="${c}" stroke-width="1.4"/>` + '</g>';
      y0 = top - 5; y1 = top + alto;
      marca(ctx, XL - w, y0, XL + w, y1, 'fuente');
    } else if (objeto) {
      const k = Math.max(1, Math.min(4, f.n || 1)), hP = 24, alto = k * hP + (k - 1) * 2, top = yF - alto / 2, c = T.color(f.color || 'o');
      for (let j = 0; j < k; j++) {
        const yt = top + j * (hP + 2), inv = (f.invertidas || []).includes(j);
        s += `<g data-prueba="pila"${inv ? ' data-invertida="1"' : ''}>${rect(XL - 8, yt + (inv ? 0 : 3), 16, hP - 3, { rx: 3, relleno: 'var(--card)', trazo: c })}${rect(XL - 8, yt + (inv ? 0 : 3), 16, hP - 3, { rx: 3, relleno: c, op: 0.2, g: 0 })}`
          + rect(XL - 3, inv ? yt + hP - 3 : yt, 6, 3, { relleno: c, trazo: c, g: 1 }) + '</g>';
        if (inv) s += txt(ctx, XL - 13, yt + hP + 1, '+', { ancla: 'end', tam: 13, peso: 700 }) + txt(ctx, XL + 13, yt + hP / 2 + 5, '← al revés', { tam: 12, color: 'o' });
      }
      y0 = top; y1 = top + alto;
      if (f.tipo === 'bateria' || f.r) s += rect(XL - 13, y0 - 5, 26, y1 - y0 + 10, { rx: 5, g: 1.4 });
      marca(ctx, XL - 13, y0 - 5, XL + 13, y1 + 5, 'fuente');
    } else {
      const c = T.color(f.color || 'o');
      s += `<g data-prueba="fuente"><line x1="${XL - 14}" y1="${yF - 5}" x2="${XL + 14}" y2="${yF - 5}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/><line x1="${XL - 7}" y1="${yF + 5}" x2="${XL + 7}" y2="${yF + 5}" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>`;
      y0 = yF - 6; y1 = yF + 8;
      marca(ctx, XL - 14, y0, XL + 14, y1, 'fuente');
    }
    s += f.bloque && objeto ? txt(ctx, XL - 20, y0 + 10, '+', { tam: 13, peso: 700, ancla: 'end' }) : txt(ctx, XL + (objeto ? 13 : 19), y0 + (objeto ? 8 : -5), '+', { tam: 13, peso: 700 });
    s += cable(XL, YT, XL, y0);
    if (f.r && !objeto) {
      s += cable(XL, y1, XL, yR - 18) + resistencia({ color: 'i' }, XL, yR, false, false).s + cable(XL, yR + 18, XL, YB);
      s += rect(XL - 16, yF - 22, 32, yR - yF + 46, { rx: 8, g: 1, punteada: true });
      marca(ctx, XL - 16, yF - 22, XL + 16, yR + 24, 'pila real');
    } else s += cable(XL, y1, XL, YB);
    const bajoPilas = objeto && (f.invertidas || []).length;   // con una pila al revés, el rótulo va debajo de las pilas
    if (f.rotulo) s += txt(ctx, XL + (f.r && !objeto ? 22 : bajoPilas ? 9 : f.bloque && objeto ? 23 : 19), bajoPilas ? y1 + 16 : yF + (objeto && (f.n || 1) === 1 && !f.bloque ? 14 : 5), f.rotulo, { color: f.color || 'o' });
    if (f.r) s += txt(ctx, XL + (objeto ? 19 : 22), objeto ? yF + 22 : yR + 5, f.r, { color: 'i' });
    if (f.voltimetro !== undefined && f.voltimetro !== null) {
      const ya = objeto ? y0 - 12 : yF - 30, yb = objeto ? y1 + 12 : (f.r ? yR + 30 : yF + 30), ym = (ya + yb) / 2, xm = 24;
      s += camino([[XL, ya], [xm, ya], [xm, ym - 11]], { g: 1.2, punteada: true }) + camino([[xm, ym + 11], [xm, yb], [XL, yb]], { g: 1.2, punteada: true }) + punto(XL, ya, 2.5) + punto(XL, yb, 2.5);
      s += medidor(ctx, 'V', f.voltimetro, xm, ym, true).s;   // siempre de caja: a la izquierda no cabe la lectura suelta
    }
    return s;
  }
  function escenaCircuito(ctx, d) {
    const objeto = d.estilo === 'objeto', f = d.fuente || {};
    const serie = (d.serie || []).slice(0, 3), ramas = (d.ramas || []).slice(0, 3).map(r => (Array.isArray(r) ? r.slice(0, 2) : [r]));
    const xRam = ramas.length === 1 ? [262] : ramas.length === 2 ? [184, 262] : [138, 200, 262];
    const xFin = ramas.length ? xRam[xRam.length - 1] : XR;
    let s = fuente(ctx, f, objeto);
    // linterna: true (dibujo de prueba, 10 dic): arriba a la izquierda, la linterna cerrada, para que se reconozca que el
    // circuito de abajo es lo que lleva por dentro. Con brillo, su haz sale por el vidrio.
    if (d.linterna && objeto) {
      const lx = 12, ly = 26, foco0 = (d.serie || []).find(e => e.tipo === 'foco'), luz = foco0 && foco0.brillo > 0.02;
      s += '<g data-prueba="linterna">' + rect(lx, ly - 7, 58, 14, { rx: 6, relleno: 'currentColor', op: 0.12, g: 1.8 })
        + camino([[lx + 58, ly - 7], [lx + 74, ly - 12], [lx + 74, ly + 12], [lx + 58, ly + 7]], { cerrar: true, relleno: 'currentColor', op: 0.12, g: 1.8 })
        + T.linea(lx + 76, ly - 11, lx + 76, ly + 11, { grosor: 2.4 }) + rect(lx + 24, ly - 11, 10, 4, { rx: 1.5, relleno: 'currentColor', g: 1 });
      if (luz) s += camino([[lx + 79, ly - 9], [lx + 98, ly - 16]], { trazo: 'var(--c-f)', g: 2 }) + camino([[lx + 79, ly], [lx + 100, ly]], { trazo: 'var(--c-f)', g: 2 }) + camino([[lx + 79, ly + 9], [lx + 98, ly + 16]], { trazo: 'var(--c-f)', g: 2 });
      s += '</g>';
      marca(ctx, lx, ly - 12, lx + (luz ? 100 : 77), ly + 16, 'linterna');
    }
    // Corriente de la fuente: una flecha sobre el cable de arriba, al salir del polo positivo.
    const xS0 = XL + (f.corriente ? 44 : 22), xS1 = (ramas.length ? xRam[0] : XR) - 16;
    if (f.corriente) {
      s += T.flecha(XL + 8, YT, XL + 30, YT, { color: 'h', grosor: 3 });
      s += txt(ctx, XL + 4, YT - 9, f.corriente, { color: 'h', tam: 12 });
    }
    // Cable de arriba con los elementos en serie.
    const xs = serie.map((_, k) => xS0 + (xS1 - xS0) * (k + 0.5) / serie.length);
    let x = XL;
    serie.forEach((e, k) => {
      const sb = simbolo(ctx, e, xs[k], YT, true, objeto);
      s += cable(x, YT, xs[k] - sb.m, YT) + sb.s;
      x = xs[k] + sb.m;
      if (e.tipo !== 'A') marca(ctx, xs[k] - sb.m, YT - sb.alto, xs[k] + sb.m, YT + sb.alto, e.tipo);
      const col = e.color === undefined ? COLOR_DE[e.tipo] : e.color;
      if (e.tipo === 'A' && !sb.dentro && e.lectura) s += txt(ctx, xs[k], YT + 27, e.lectura, { ancla: 'middle', color: 'h', tam: 12, peso: 700 });
      if (e.rotulo) s += txt(ctx, xs[k], YT + sb.alto + (e.tipo === 'A' && !sb.dentro && e.lectura ? 31 : 17), e.rotulo, { ancla: 'middle', color: col, tam: 12.5 });
      if (e.voltimetro !== undefined && e.voltimetro !== null) {
        const yv = YT - 44, a = xs[k] - sb.m - 3, b = xs[k] + sb.m + 3;
        const md = medidor(ctx, 'V', e.voltimetro, xs[k], yv, objeto);
        s += camino([[a, YT], [a, yv], [xs[k] - md.m, yv]], { g: 1.2, punteada: true }) + camino([[xs[k] + md.m, yv], [b, yv], [b, YT]], { g: 1.2, punteada: true }) + punto(a, YT, 2.5) + punto(b, YT, 2.5) + md.s;
        if (!md.dentro && e.voltimetro) s += txt(ctx, xs[k] + 16, yv + 4.5, e.voltimetro, { tam: 12, peso: 700, color: 'o' });
      }
      if (e.corriente) {
        s += T.flecha(xs[k] - sb.m - 26, YT, xs[k] - sb.m - 7, YT, { color: 'h', grosor: 3 });
        s += txt(ctx, xs[k] - sb.m - 7, YT - 9, e.corriente, { ancla: 'end', color: 'h', tam: 12 });
      }
    });
    s += cable(x, YT, xFin, YT);
    // Cable de abajo: un elemento (el amperímetro «después del foco») o el interruptor.
    const xm = (XL + xFin) / 2;
    if (d.abajo) {
      const e = d.abajo, sb = simbolo(ctx, e, xm, YB, true, objeto);
      s += cable(XL, YB, xm - sb.m, YB) + sb.s + cable(xm + sb.m, YB, xFin, YB);
      if (e.tipo === 'A' && !sb.dentro && e.lectura) s += txt(ctx, xm, YB - 17, e.lectura, { ancla: 'middle', color: 'h', tam: 12, peso: 700 });
      if (e.rotulo) s += txt(ctx, xm, YB - 17 - (e.tipo === 'A' && !sb.dentro && e.lectura ? 14 : 0), e.rotulo, { ancla: 'middle', color: e.color === undefined ? COLOR_DE[e.tipo] : e.color, tam: 12.5 });
    } else if (d.interruptor) {
      const sb = interruptor({ abierto: d.interruptor === 'abierto' }, xm, YB);
      s += cable(XL, YB, xm - 12, YB) + sb.s + cable(xm + 12, YB, xFin, YB);
      marca(ctx, xm - 14, YB - sb.alto, xm + 14, YB + 3, 'interruptor');
    } else s += cable(XL, YB, xFin, YB);
    // Ramas en paralelo o el cable que cierra.
    if (!ramas.length) s += cable(XR, YT, XR, YB);
    ramas.forEach((els, k) => {
      const xr = xRam[k], ys = els.length === 1 ? [140] : [112, 172];
      let y = YT;
      els.forEach((e, j) => {
        const sb = simbolo(ctx, e, xr, ys[j], false, objeto), my = e.tipo === 'A' && sb.dentro ? 11 : sb.m, mx = e.tipo === 'A' && sb.dentro ? sb.m : sb.alto;
        s += cable(xr, y, xr, ys[j] - my) + sb.s;
        y = ys[j] + my;
        if (e.tipo !== 'A') marca(ctx, xr - mx, ys[j] - my, xr + mx, ys[j] + my, e.tipo);
        const col = e.color === undefined ? COLOR_DE[e.tipo] : e.color, xt = xr + mx + 5;
        const lineas = [e.tipo === 'A' && !sb.dentro && e.lectura ? [e.lectura, 'h'] : null, e.rotulo ? [e.rotulo, col] : null, e.voltimetro ? [e.voltimetro, 'o'] : null].filter(Boolean);
        lineas.forEach((l, i) => { s += txt(ctx, xt, ys[j] + 5 + 14 * (i - (lineas.length - 1) / 2), l[0], { color: l[1], tam: 12.5 }); });
        if (e.corriente) {
          s += T.flecha(xr, YT + 4, xr, YT + 22, { color: 'h', grosor: 3 });
          s += txt(ctx, xr + 8, YT + 18, e.corriente, { color: 'h', tam: 12 });
        }
      });
      s += cable(xr, y, xr, YB) + punto(xr, YT) + punto(xr, YB);
    });
    return s;
  }

  // ---------------- Alambres ----------------
  function escenaAlambres(ctx, d) {
    const as = (d.alambres || []).slice(0, 3), ys = as.length === 1 ? [118] : as.length === 2 ? [78, 168] : [54, 122, 190];
    const LMAX = 220, x0 = 40;
    let s = '';
    as.forEach((a, k) => {
      const y = ys[k], L = LMAX * Math.max(0.1, Math.min(1, a.largo || 1)), dia = 10 * Math.sqrt(Math.max(0.2, a.area || 1)), c = T.color(a.color || 'i');
      s += `<g data-prueba="alambre" data-largo="${n(L)}" data-diametro="${n(dia)}">` + rect(x0, y - dia / 2, L, dia, { relleno: 'var(--card)', trazo: c, g: 1.8 }) + rect(x0, y - dia / 2, L, dia, { relleno: c, op: 0.25, g: 0 })
        + `<ellipse cx="${n(x0 + L)}" cy="${n(y)}" rx="${n(Math.max(2, dia / 4))}" ry="${n(dia / 2)}" fill="var(--card)" stroke="${c}" stroke-width="1.8"/></g>`;
      marca(ctx, x0, y - dia / 2, x0 + L + dia / 4, y + dia / 2, 'alambre');
      if (a.titulo) s += txt(ctx, x0, y - dia / 2 - 9, a.titulo, { tam: 12.5 });
      if (a.abajo) s += txt(ctx, x0, y + dia / 2 + 17, a.abajo, { tam: 12.5, peso: 400 });
    });
    return s;
  }

  // ---------------- Aparatos con su placa ----------------
  function escenaAparatos(ctx, d) {
    const as = (d.aparatos || []).slice(0, 2), xs = as.length === 1 ? [160] : [88, 232];
    let s = '';
    as.forEach((a, k) => {
      const cx = xs[k], cy = 92;
      if (a.titulo) s += txt(ctx, cx, 24, a.titulo, { ancla: 'middle', tam: 13 });
      if (a.tipo === 'hervidor') {
        s += '<g data-prueba="hervidor">' + camino([[cx - 22, cy + 34], [cx - 17, cy - 22], [cx + 17, cy - 22], [cx + 22, cy + 34]], { cerrar: true, relleno: 'currentColor', op: 0.1 })
          + camino([[cx - 17, cy - 22], [cx - 30, cy - 14], [cx - 20, cy - 8]]) + `<path d="M${n(cx + 18)} ${n(cy - 14)}q22 4 18 24q-4 16 -16 14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`
          + rect(cx - 26, cy + 34, 52, 7, { rx: 3, relleno: 'currentColor', op: 0.4 }) + rect(cx - 9, cy - 28, 18, 6, { rx: 3, relleno: 'currentColor', op: 0.4 }) + '</g>';
        marca(ctx, cx - 30, cy - 28, cx + 40, cy + 41, 'hervidor');
      } else if (a.tipo === 'pila') {
        s += '<g data-prueba="pila">' + rect(cx - 13, cy - 26, 26, 62, { rx: 5, relleno: 'var(--card)', trazo: 'var(--c-o)' }) + rect(cx - 13, cy - 26, 26, 62, { rx: 5, relleno: 'var(--c-o)', op: 0.2, g: 0 }) + rect(cx - 5, cy - 32, 10, 6, { relleno: 'var(--c-o)', trazo: 'var(--c-o)', g: 1 }) + '</g>';
        s += txt(ctx, cx - 20, cy - 16, '+', { ancla: 'end', peso: 700 });
        marca(ctx, cx - 13, cy - 32, cx + 13, cy + 36, 'pila');
      } else {
        const b = Math.max(0, Math.min(1, a.brillo || 0)), R = 24;
        let g = '';
        if (b > 0.02) for (let j = 0; j < 10; j++) { const an = Math.PI - 0.5 + j * (Math.PI + 1) / 9, r1 = R + 5, r2 = R + 8 + 12 * Math.sqrt(b); g += `<line x1="${n(cx + r1 * Math.cos(an))}" y1="${n(cy - 6 + r1 * Math.sin(an))}" x2="${n(cx + r2 * Math.cos(an))}" y2="${n(cy - 6 + r2 * Math.sin(an))}" stroke="var(--c-f)" stroke-width="2.4" stroke-linecap="round"/>`; }
        g += `<circle cx="${n(cx)}" cy="${n(cy - 6)}" r="${R}" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
        if (b > 0.02) g += `<circle cx="${n(cx)}" cy="${n(cy - 6)}" r="${R - 1}" fill="var(--c-f)" fill-opacity="${n(0.12 + 0.5 * b)}"/>`;
        g += camino([[cx - 9, cy + 16], [cx - 6, cy - 6], [cx - 3, cy + 2], [cx, cy - 8], [cx + 3, cy + 2], [cx + 6, cy - 6], [cx + 9, cy + 16]], { g: 1.6 });
        g += rect(cx - 11, cy + 17, 22, 17, { rx: 3, relleno: 'currentColor', op: 0.35 }) + T.linea(cx - 11, cy + 23, cx + 11, cy + 23, { grosor: 1.2 }) + T.linea(cx - 11, cy + 28, cx + 11, cy + 28, { grosor: 1.2 });
        s += `<g data-prueba="foco" data-brillo="${n(b)}">${g}</g>`;
        marca(ctx, cx - R - (b > 0.02 ? 20 : 0), cy - 6 - R - (b > 0.02 ? 20 : 0), cx + R + (b > 0.02 ? 20 : 0), cy + 34, 'foco');
      }
      // La placa: los datos que el aparato trae escritos.
      const lineas = (a.placa || []).slice(0, 3), wP = Math.max(54, ...lineas.map(l => T.ancho(l, 12.5, 700) + 14)), hP = 8 + 16 * lineas.length, yP = 142;
      if (lineas.length) {
        s += `<g data-prueba="placa">${rect(cx - wP / 2, yP, wP, hP, { rx: 4, relleno: 'var(--card)', g: 1.5 })}`;
        lineas.forEach((l, i) => { s += txt(ctx, cx, yP + 17 + 16 * i, l, { ancla: 'middle', tam: 12.5, peso: 700, dentro: true }); });
        s += '</g>';
        marca(ctx, cx - wP / 2, yP, cx + wP / 2, yP + hP, 'placa');
      }
      if (a.abajo) s += txt(ctx, cx, 222, a.abajo, { ancla: 'middle', tam: 12.5 });
    });
    return s;
  }

  // ---------------- Gráfica ----------------
  const GX0 = 52, GX1 = 296, GY0 = 196, GY1 = 26;
  function escenaGrafica(ctx, d) {
    const ex = Object.assign({ max: 4, paso: 1, nombre: 'I (A)', color: 'h' }, d.x), ey = Object.assign({ max: 12, paso: 3, nombre: 'V (V)', color: 'o' }, d.y);
    const X = v => GX0 + (GX1 - GX0) * v / ex.max, Y = v => GY0 - (GY0 - GY1) * v / ey.max;
    let s = '';
    for (const a of d.areas || []) {
      s += camino(a.puntos.map(p => [X(p[0]), Y(p[1])]), { cerrar: true, relleno: 'currentColor', op: 0.14, trazo: 'none' });
      if (a.rotulo) s += txt(ctx, X(a.en[0]), Y(a.en[1]), a.rotulo, { ancla: 'middle', tam: 12.5 });
    }
    for (let v = ex.paso; v <= ex.max + 1e-9; v += ex.paso) { s += T.linea(X(v), GY0, X(v), GY0 + 5, { grosor: 1 }) + T.linea(X(v), GY0, X(v), GY1, { grosor: 1, opacidad: 0.12 }); s += txt(ctx, X(v), GY0 + 18, Kit.formatear(v, 2), { ancla: 'middle', tam: 11.5, peso: 400 }); }
    for (let v = ey.paso; v <= ey.max + 1e-9; v += ey.paso) { s += T.linea(GX0 - 5, Y(v), GX0, Y(v), { grosor: 1 }) + T.linea(GX0, Y(v), GX1, Y(v), { grosor: 1, opacidad: 0.12 }); s += txt(ctx, GX0 - 8, Y(v) + 4, Kit.formatear(v, 2), { ancla: 'end', tam: 11.5, peso: 400 }); }
    s += txt(ctx, GX0 - 8, GY0 + 18, '0', { ancla: 'end', tam: 11.5, peso: 400 });
    s += T.linea(GX0, GY0, GX1 + 8, GY0, { grosor: 1.6 }) + T.linea(GX0, GY0, GX0, GY1 - 8, { grosor: 1.6 });
    s += txt(ctx, GX1 + 14, GY0 + 32, ex.nombre, { ancla: 'end', tam: 12.5, color: ex.color }) + txt(ctx, 8, GY1 - 10, ey.nombre, { tam: 12.5, color: ey.color });
    ctx.formas.push({ x0: GX0, x1: GX1 + 8, y0: GY1 - 8, y1: GY0, t: 'ejes', fondo: true });
    for (const r of d.rectas || []) {
      s += `<g data-recta="1">${camino(r.puntos.map(p => [X(p[0]), Y(p[1])]), { trazo: T.color(r.color), g: 2.6, punteada: r.punteada })}</g>`;
      if (r.rotulo) s += txt(ctx, X(r.en[0]), Y(r.en[1]), r.rotulo, { ancla: r.ancla || 'start', tam: 12.5, color: r.color });
    }
    for (const p of d.puntos || []) {
      if (p.guias) s += T.linea(X(p.x), Y(p.y), X(p.x), GY0, { grosor: 1.2, discontinua: true }) + T.linea(X(p.x), Y(p.y), GX0, Y(p.y), { grosor: 1.2, discontinua: true });
      s += `<circle data-punto="1" cx="${n(X(p.x))}" cy="${n(Y(p.y))}" r="4.5" fill="currentColor" stroke="var(--card)" stroke-width="1.5"/>`;
      if (p.rotulo) s += txt(ctx, X(p.x) + (p.izq ? -8 : 8), Y(p.y) - 8, p.rotulo, { ancla: p.izq ? 'end' : 'start', tam: 12.5 });
    }
    return s;
  }

  // ---------------- Nudo ----------------
  function escenaNudo(ctx, d) {
    const cx = 160, cy = 118, L = 92, DIR = { izq: [-1, 0], der: [1, 0], arr: [0, -1], aba: [0, 1] };
    let s = '';
    for (const c of (d.cables || []).slice(0, 4)) {
      const [dx, dy] = DIR[c.lado] || DIR.izq, largo = dy ? 78 : L, x1 = cx + dx * largo, y1 = cy + dy * largo;
      s += cable(cx, cy, x1, y1);
      const a = [cx + dx * largo * 0.72, cy + dy * largo * 0.72], b = [cx + dx * largo * 0.38, cy + dy * largo * 0.38];
      s += `<g data-flecha="${c.entra ? 'entra' : 'sale'}">${c.entra ? T.flecha(a[0], a[1], b[0], b[1], { color: 'h', grosor: 3 }) : T.flecha(b[0], b[1], a[0], a[1], { color: 'h', grosor: 3 })}</g>`;
      marca(ctx, Math.min(cx, x1) - (dy ? 7 : 0), Math.min(cy, y1) - (dx ? 7 : 0), Math.max(cx, x1) + (dy ? 7 : 0), Math.max(cy, y1) + (dx ? 7 : 0), `cable ${c.lado}`);
      if (c.texto) s += dy ? txt(ctx, cx + 12, cy + dy * largo * 0.6 + 4, c.texto, { color: 'h' }) : txt(ctx, cx + dx * largo * 0.56, cy - 12, c.texto, { ancla: 'middle', color: 'h' });
    }
    s += `<circle data-prueba="nudo" cx="${cx}" cy="${cy}" r="6" fill="currentColor"/>`;
    if (d.titulo) s += txt(ctx, 8, 22, d.titulo, { tam: 12.5, peso: 400 });
    return s;
  }

  const elegido = (d, e) => (d && Array.isArray(d.pasos) ? d.pasos[Math.max(0, Math.min(d.pasos.length - 1, (e && e.paso) || 0))] : d);
  const ESCENAS = { circuito: escenaCircuito, alambres: escenaAlambres, aparatos: escenaAparatos, grafica: escenaGrafica, nudo: escenaNudo };
  function construir(d, e) {
    d = elegido(d || {}, e) || {};
    const ctx = { cajas: [], formas: [] };
    let s = (ESCENAS[d.escena] || escenaCircuito)(ctx, d);
    for (const t of d.textos || []) s += txt(ctx, t.x, t.y, t.t, { ancla: t.ancla, color: t.color, peso: t.peso || 400, tam: t.tam || 12.5 });
    return { s: `<g data-prueba="fis-electrico">${s}</g>`, ctx, d };
  }
  function dibujar(d, e) { const c = construir(d, e); return T.svg(W, ALTO, c.s, { alt: alt(c.d) }); }
  function cajas(d, e) { return construir(d, e).ctx; }

  const NOMBRE = { foco: 'un foco', R: 'una resistencia', alambre: 'un alambre sobre una regla', A: 'un amperímetro', V: 'un voltímetro', pila: 'una pila', int: 'un interruptor' };
  function alt(d) {
    d = elegido(d || {}, {}) || {};
    if (d.alt) return d.alt;
    const de = e => `${NOMBRE[e.tipo] || 'una resistencia'}${e.rotulo ? ` (${String(e.rotulo).replace(/_\{([^}]*)\}/g, '$1')})` : ''}${e.lectura ? ` que marca ${e.lectura}` : ''}${e.voltimetro ? `, con un voltímetro que marca ${e.voltimetro}` : ''}`;
    switch (d.escena) {
      case 'alambres': return `${(d.alambres || []).length === 1 ? 'Un alambre estirado' : 'Alambres estirados, uno bajo el otro'}, con su largo y su grosor a escala.`;
      case 'aparatos': return `${(d.aparatos || []).map(a => (a.tipo === 'hervidor' ? 'Un hervidor eléctrico' : a.tipo === 'pila' ? 'Una pila' : 'Un foco')).join(' y ').replace(/ y U/g, ' y u')} con los datos de su placa.`;
      case 'grafica': return `Gráfica de ${(d.y || {}).nombre || 'V (V)'} contra ${(d.x || {}).nombre || 'I (A)'}.`;
      case 'nudo': return 'Un nudo donde se juntan varios cables, con la flecha de la corriente de cada uno.';
      default: {
        const f = d.fuente || {}, ramas = (d.ramas || []).map(r => (Array.isArray(r) ? r : [r]));
        let t = `${d.linterna && d.estilo === 'objeto' ? 'Una linterna y, abierto, el circuito que lleva por dentro' : `Circuito ${d.estilo === 'objeto' ? 'dibujado con sus objetos' : 'en esquema'}`}: una fuente${f.rotulo ? ` (${String(f.rotulo).replace(/_\{([^}]*)\}/g, '$1')})` : ''}${f.r ? ' con resistencia interna' : ''}${f.voltimetro ? `, con un voltímetro en sus bornes que marca ${f.voltimetro}` : ''}`;
        if ((d.serie || []).length) t += `; en el cable de arriba, ${d.serie.map(de).join(', ')}`;
        if (ramas.length) t += `; en ${ramas.length} ramas en paralelo, ${ramas.map(r => r.map(de).join(' con ')).join('; ')}`;
        if (d.abajo) t += `; en el cable de vuelta, ${de(d.abajo)}`;
        if (d.interruptor) t += `; el interruptor está ${d.interruptor}`;
        return t + '.';
      }
    }
  }

  return { id: 'fis-electrico', dibujar, alt, cajas, constantes: { W, ALTO, AM } };
});
