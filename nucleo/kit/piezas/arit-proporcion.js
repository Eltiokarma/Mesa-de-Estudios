/*
 * Pieza «arit-proporcion» (3 dic 2026, etapa 12): los objetos de «Razones y proporciones», dibujados por la sesión como
 * prueba (data-prueba; Gerson decide después cuáles reemplaza). La usa contenido/teoria/aritmetica/razones-y-proporciones.js.
 *
 * Afirmación de la figura: lo que dice el enunciado se ve como objeto (las jarras con sus vasos, la receta, los paquetes
 * de útiles, los ramos, las cintas, la combi de ida y vuelta, la reunión); lo que se pide va con «?» hasta resolver.
 *
 * Escenas:
 *   'jarras'     jarras (o un vaso) a la misma escala, con su nivel y sus marcas de vaso. Si no está a escala, quien llama
 *                lo dice en la nota.
 *   'grupos'     columnas (una receta, un ramo, un momento de la reunión); en cada una, filas de íconos de una clase con
 *                su rótulo. Si no se sabe cuántos hay, un ícono y «× ?».
 *   'paquetes'   paquetes iguales (el patrón de la razón dentro de una caja), en filas; con cantidad '?', un paquete y
 *                «× ?».
 *   'etiquetas'  tarjetas de texto con íconos («2 rosas por cada 3 claveles»), una por renglón.
 *   'cintas'     cintas de tela a la misma escala, con un tramo marcado (el que se corta o se pega).
 *   'viaje'      dos pueblos, la pista y la combi; arriba la ida y abajo la vuelta, con su rapidez.
 *   'medidas'    (auditoría, 3 dic) dos medidas de una misma magnitud como barras, cada una con el objeto de su clase a la
 *                izquierda: un reloj para un tiempo, una pesa para un peso, una regla para un largo. Lo que no es un
 *                líquido ya no se dibuja como jarra y vaso (lector en frío: «un tiempo dentro de una jarra»).
 *   'mosaico'    un rectángulo de cuadraditos de 1 × 1 y, al lado, un cuadrado que se busca (punteado, con «?»).
 *
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato ...... naranja (o): la primera clase y los antecedentes (jarra 1, jugo, lápices, rosas, varones)
 *   factor .... turquesa (i): la segunda clase y los consecuentes (jarra 2, agua, lapiceros, claveles, mujeres)
 *   seguro .... violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ..... gris: lo que ya no cuenta o queda fuera
 *   (sin papel) tinta: la tercera clase (lirios), totales. Sin verde ni carmín.
 *
 * datos = {
 *   escena, meta: 'texto' (línea de arriba), nota: 'texto' | [{ t, papel, desde }] (líneas de abajo), notas: n (reserva)
 *   jarras:    jarras: [{ alto, lleno: n | '?', marcas: paso, papel, rotulo, pie, forma: 'jarra' | 'vaso', desde }], max
 *   grupos:    columnas: [{ titulo, papel, filas: [{ icono, n: n | '?', cap, papel, rotulo, nuevos, desde }] }], tam
 *   paquetes:  patron: [{ icono, n, papel }], cantidad: n | '?', cap, desdeTodos: k (los paquetes aparecen desde el corte k)
 *   etiquetas: tarjetas: [[{ icono, t, papel } | 'texto', …], …] (cada tarjeta, un renglón), desde: [k, …] (opcional)
 *   cintas:    cintas: [{ largo, papel, rotulo, tramo: { de, a, papel, desde } }], max
 *   viaje:     de, a, ida: { t, papel }, vuelta: { t, papel }
 *   medidas:   tipo: 'tiempo' | 'peso' | 'largo', barras: [{ largo, papel, rotulo }], max (si no está a escala, quien
 *              llama lo dice en la nota)
 *   mosaico:   ancho, alto, lado: '?' | texto (rótulo del cuadrado), cuadrado: true (dibuja el cuadrado), unidad: 'cm',
 *              aEscala: true (el cuadrado a la escala del rectángulo; si no, de un tamaño fijo, y quien llama lo dice)
 * }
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
  const W = 320, M = 4, TAM = 15, NOTA = 22, LIN = 20, TENUE = 0.45;
  const PAPELES = { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' };
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const tok = p => (PAPELES[p] && PAPELES[p] !== 'tenue' ? PAPELES[p] : undefined);
  const col = p => (tok(p) ? `var(--c-${tok(p)})` : 'currentColor');
  const norm = x => (x === null || x === undefined ? null : typeof x === 'object' ? x : { t: String(x) });
  const ve = (x, corte) => !x || (x.desde || 0) <= corte;
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota : [{ t: d.nota }]);
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  const obj = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;

  // ---------- Íconos (cx al centro, yb la base; caben en s × s, s = 20 por defecto) ----------
  function icono(nombre, cx, yb, papel, o = {}) {
    const e = (o.s || 20) / 20, X = d => n(cx + d * e), Y = d => n(yb + d * e), R = r => n(r * e);
    const c = col(papel), op = tok(papel) ? 0.32 : 0.16, sw = n(1.4 * Math.max(0.8, e)), da = o.nuevo ? ' stroke-dasharray="2 2"' : '';
    const st = `stroke="${c}" stroke-width="${sw}"${da}`;
    if (nombre === 'vaso') {   // vaso con refresco hasta 3/4
      return `<path d="M${X(-6)} ${Y(-18)}L${X(6)} ${Y(-18)}L${X(4.5)} ${Y(-1)}L${X(-4.5)} ${Y(-1)}Z" fill="${c}" fill-opacity="${op * 0.35}" ${st} stroke-linejoin="round"/>`
        + `<path d="M${X(-5.4)} ${Y(-13)}L${X(5.4)} ${Y(-13)}L${X(4.5)} ${Y(-1)}L${X(-4.5)} ${Y(-1)}Z" fill="${c}" fill-opacity="${op * 1.6}"/>`;
    }
    if (nombre === 'lapiz') {  // lápiz de pie: punta arriba, cuerpo, borrador
      return `<path d="M${X(-3.5)} ${Y(-13)}L${X(0)} ${Y(-19)}L${X(3.5)} ${Y(-13)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`
        + `<rect x="${X(-3.5)}" y="${Y(-13)}" width="${R(7)}" height="${R(10)}" fill="${c}" fill-opacity="${op * 1.5}" ${st}/>`
        + `<rect x="${X(-3.5)}" y="${Y(-3)}" width="${R(7)}" height="${R(2.5)}" fill="${c}" ${st}/>`;
    }
    if (nombre === 'lapicero') {   // lapicero: capuchón con clip arriba, cuerpo y punta de bolita abajo (3 dic: con punta)
      return `<rect x="${X(-2.6)}" y="${Y(-19)}" width="${R(5.2)}" height="${R(14)}" rx="${R(1.6)}" fill="${c}" fill-opacity="${op}" ${st}/>`
        + `<path d="M${X(-2.6)} ${Y(-5)}L${X(2.6)} ${Y(-5)}L${X(0.6)} ${Y(-1.6)}L${X(-0.6)} ${Y(-1.6)}Z" fill="${c}" fill-opacity="${op * 1.5}" ${st} stroke-linejoin="round"/>`
        + `<line x1="${X(-2.6)}" y1="${Y(-12)}" x2="${X(2.6)}" y2="${Y(-12)}" ${st}/>`
        + `<line x1="${X(4.4)}" y1="${Y(-18)}" x2="${X(4.4)}" y2="${Y(-12)}" ${st} stroke-linecap="round"/>`;
    }
    if (nombre === 'rosa' || nombre === 'clavel' || nombre === 'lirio') {
      const tallo = `<line x1="${X(0)}" y1="${Y(-9)}" x2="${X(0)}" y2="${Y(-1)}" stroke="currentColor" stroke-width="${sw}" stroke-opacity="0.6"${da}/>`
        + `<path d="M${X(0)} ${Y(-4)}L${X(3.5)} ${Y(-6.5)}L${X(1)} ${Y(-6)}Z" fill="currentColor" fill-opacity="0.45"/>`;
      // Rosa (3 dic): un capullo en copa, con dos pétalos de lado y el pétalo de adentro enrollado; ya no un círculo con
      // punto, que el lector en frío leyó como paleta o girasol.
      if (nombre === 'rosa') return tallo + `<path d="M${X(-5.5)} ${Y(-16)}L${X(-5)} ${Y(-11)}L${X(-2.5)} ${Y(-8.8)}L${X(2.5)} ${Y(-8.8)}L${X(5)} ${Y(-11)}L${X(5.5)} ${Y(-16)}L${X(3)} ${Y(-14)}L${X(0)} ${Y(-14.6)}L${X(-3)} ${Y(-14)}Z" fill="${c}" fill-opacity="${op * 1.4}" ${st} stroke-linejoin="round"/>`
        + `<path d="M${X(-3)} ${Y(-14)}L${X(-1.6)} ${Y(-18.6)}L${X(0)} ${Y(-17.2)}L${X(1.6)} ${Y(-18.6)}L${X(3)} ${Y(-14)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`
        + `<path d="M${X(-1.2)} ${Y(-15.4)}L${X(0.8)} ${Y(-16.6)}L${X(1.2)} ${Y(-14.8)}" fill="none" ${st}/>`;
      if (nombre === 'clavel') return tallo + `<path d="M${X(-6)} ${Y(-10)}L${X(-5)} ${Y(-17)}L${X(-2.5)} ${Y(-13.5)}L${X(0)} ${Y(-19)}L${X(2.5)} ${Y(-13.5)}L${X(5)} ${Y(-17)}L${X(6)} ${Y(-10)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`;
      return tallo + `<path d="M${X(0)} ${Y(-19)}L${X(3)} ${Y(-10)}L${X(-3)} ${Y(-10)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`
        + `<path d="M${X(-7)} ${Y(-15)}L${X(-1)} ${Y(-10)}L${X(-4)} ${Y(-9)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`
        + `<path d="M${X(7)} ${Y(-15)}L${X(1)} ${Y(-10)}L${X(4)} ${Y(-9)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`;
    }
    if (nombre === 'varon' || nombre === 'mujer') {
      const cab = `<circle cx="${X(0)}" cy="${Y(-15.5)}" r="${R(3.4)}" fill="${c}" fill-opacity="${op}" ${st}/>`;
      if (nombre === 'varon') return cab + `<rect x="${X(-4)}" y="${Y(-11)}" width="${R(8)}" height="${R(10)}" rx="${R(2)}" fill="${c}" fill-opacity="${op}" ${st}/>`;
      return cab + `<path d="M${X(0)} ${Y(-11.5)}L${X(5.5)} ${Y(-1)}L${X(-5.5)} ${Y(-1)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`;
    }
    if (nombre === 'casa') {
      return `<path d="M${X(-9)} ${Y(-9)}L${X(0)} ${Y(-18)}L${X(9)} ${Y(-9)}Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="${sw}" stroke-linejoin="round"/>`
        + `<rect x="${X(-7)}" y="${Y(-9)}" width="${R(14)}" height="${R(8)}" fill="none" stroke="currentColor" stroke-width="${sw}"/>`;
    }
    if (nombre === 'combi') {
      return `<rect x="${X(-11)}" y="${Y(-14)}" width="${R(22)}" height="${R(10)}" rx="${R(2)}" fill="${c}" fill-opacity="${op}" ${st}/>`
        + `<rect x="${X(-8)}" y="${Y(-12)}" width="${R(5)}" height="${R(4)}" fill="none" ${st}/><rect x="${X(-1)}" y="${Y(-12)}" width="${R(5)}" height="${R(4)}" fill="none" ${st}/>`
        + `<circle cx="${X(-6)}" cy="${Y(-3.5)}" r="${R(2.4)}" fill="currentColor"/><circle cx="${X(6)}" cy="${Y(-3.5)}" r="${R(2.4)}" fill="currentColor"/>`;
    }
    if (nombre === 'reloj') {   // reloj de pared: esfera, doce marcas y dos agujas
      let r = `<circle cx="${X(0)}" cy="${Y(-10)}" r="${R(8.5)}" fill="${c}" fill-opacity="${op * 0.5}" ${st}/>`;
      for (let h = 0; h < 12; h += 3) { const an = h * Math.PI / 6; r += `<line x1="${n(cx + 6.5 * e * Math.sin(an))}" y1="${n(yb + (-10 - 6.5 * Math.cos(an)) * e)}" x2="${n(cx + 8 * e * Math.sin(an))}" y2="${n(yb + (-10 - 8 * Math.cos(an)) * e)}" ${st}/>`; }
      return r + `<line x1="${X(0)}" y1="${Y(-10)}" x2="${X(0)}" y2="${Y(-15.5)}" ${st} stroke-linecap="round"/><line x1="${X(0)}" y1="${Y(-10)}" x2="${X(4)}" y2="${Y(-8)}" ${st} stroke-linecap="round"/>`;
    }
    if (nombre === 'pesa') {    // pesa de balanza: cuerpo de trapecio y asa arriba
      return `<path d="M${X(-3)} ${Y(-13)}L${X(-2)} ${Y(-17)}L${X(2)} ${Y(-17)}L${X(3)} ${Y(-13)}" fill="none" ${st} stroke-linejoin="round"/>`
        + `<path d="M${X(-5)} ${Y(-13)}L${X(5)} ${Y(-13)}L${X(8)} ${Y(-1)}L${X(-8)} ${Y(-1)}Z" fill="${c}" fill-opacity="${op}" ${st} stroke-linejoin="round"/>`;
    }
    if (nombre === 'regla') {   // regla de medir, inclinada, con sus marcas
      let r = `<rect x="${X(-9)}" y="${Y(-13)}" width="${R(18)}" height="${R(7)}" rx="${R(1)}" fill="${c}" fill-opacity="${op}" ${st}/>`;
      for (let k = -6; k <= 6; k += 3) r += `<line x1="${X(k)}" y1="${Y(-13)}" x2="${X(k)}" y2="${Y(k % 6 === 0 ? -8.5 : -10.5)}" ${st}/>`;
      return r;
    }
    return `<circle cx="${X(0)}" cy="${Y(-10)}" r="${R(7)}" fill="${c}" fill-opacity="${op}" ${st}/>`;
  }

  // ---------- Jarras ----------
  const JH = 118;   // alto de la jarra más alta
  function geoJarras(d, y) { return { y0: y, alto: LIN + 6 + JH + 4 + LIN + 2 }; }
  function jarras(d, G, corte) {
    const js = d.jarras || [], cw = (W - 2 * M) / Math.max(1, js.length), max = d.max || Math.max(1, ...js.map(j => +j.alto || 1));
    const base = G.y0 + LIN + 6 + JH;
    let s = `<line x1="${n(M + 2)}" y1="${n(base + 1.5)}" x2="${n(W - M - 2)}" y2="${n(base + 1.5)}" stroke="currentColor" stroke-width="2" stroke-opacity="0.5" stroke-linecap="round"/>`;
    js.forEach((j, i) => {
      if (!ve(j, corte)) return;
      const cx = M + cw * (i + 0.5), vaso = j.forma === 'vaso', h = JH * (+j.alto || 1) / max, w = vaso ? 26 : Math.min(58, cw - 34), top = base - h, c = col(j.papel);
      let t = '';
      if (vaso) t += `<path${CAJA} d="M${n(cx - w / 2)} ${n(top)}L${n(cx + w / 2)} ${n(top)}L${n(cx + w / 2 - 4)} ${n(base)}L${n(cx - w / 2 + 4)} ${n(base)}Z" fill="${c}" fill-opacity="0.08" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;
      else {
        t += `<rect${CAJA} x="${n(cx - w / 2)}" y="${n(top)}" width="${n(w)}" height="${n(h)}" rx="5" fill="${c}" fill-opacity="0.06" stroke="${c}" stroke-width="2"/>`;
        const ha = Math.min(26, h * 0.45), ya = top + Math.min(10, h * 0.2);
        t += `<path d="M${n(cx + w / 2)} ${n(ya)}L${n(cx + w / 2 + 9)} ${n(ya + 4)}L${n(cx + w / 2 + 9)} ${n(ya + ha - 4)}L${n(cx + w / 2)} ${n(ya + ha)}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;
      }
      if (j.lleno === '?') t += txt(cx, base - h / 2 + 7, '?', { ancla: 'middle', peso: 700, tam: 20, color: tok(j.papel) });
      else if (+j.lleno > 0) {
        const hl = JH * j.lleno / max, x0 = vaso ? cx - w / 2 + 4 * (1 - hl / h) : cx - w / 2 + 1.5, x1 = vaso ? cx + w / 2 - 4 * (1 - hl / h) : cx + w / 2 - 1.5;
        t += `<path d="M${n(x0)} ${n(base - hl)}L${n(x1)} ${n(base - hl)}L${n(vaso ? cx + w / 2 - 4 : x1)} ${n(base - 1)}L${n(vaso ? cx - w / 2 + 4 : x0)} ${n(base - 1)}Z" fill="${c}" fill-opacity="0.32"/>`;
      }
      if (+j.marcas > 0) for (let v = j.marcas; v < (+j.alto || 0) - 1e-9; v += j.marcas) {
        const yy = base - JH * v / max;
        t += `<line x1="${n(cx - w / 2 + 2)}" y1="${n(yy)}" x2="${n(cx - w / 2 + 11)}" y2="${n(yy)}" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.7"/>`;
      }
      if (j.rotulo) t += txt(cx, top - 8, j.rotulo, { ancla: 'middle', peso: 700, color: tok(j.papel), min: M + cw * i + 1, max: M + cw * (i + 1) - 1 });
      if (j.pie) t += txt(cx, base + 20, j.pie, { ancla: 'middle', color: tok(j.papel), min: M + cw * i + 1, max: M + cw * (i + 1) - 1 });
      s += g(j.papel === 'tenue' ? 'tenue' : j.papel === 'seguro' ? 'seguro' : undefined, t);
    });
    return obj('jarras', s);
  }

  // ---------- Grupos (columnas de filas de íconos) ----------
  const tamG = d => d.tam || 20;
  function porFilaG(d, nc) { const s = tamG(d); return Math.max(1, Math.floor(((W - 2 * M) / nc - 10) / (s + 3))); }
  function filasDe(f, pf) { const cap = Math.max(+f.cap || 0, f.n === '?' ? 1 : +f.n || 0, 1); return Math.ceil(cap / pf); }
  function altoColumna(c, d, pf) {
    let h = c.titulo ? LIN + 2 : 0;
    for (const f of c.filas || []) h += (f.rotulo ? LIN : 0) + filasDe(f, pf) * (tamG(d) + 4) + 4;
    return h;
  }
  function geoGrupos(d, y) {
    const cs = d.columnas || [], pf = porFilaG(d, Math.max(1, cs.length));
    return { y0: y + 2, alto: 6 + Math.max(0, ...cs.map(c => altoColumna(c, d, pf))) + 4, pf };
  }
  function grupos(d, G, corte) {
    const cs = d.columnas || [], nc = Math.max(1, cs.length), cw = (W - 2 * M) / nc, s0 = tamG(d);
    let s = '';
    cs.forEach((c, i) => {
      if (!ve(c, corte)) return;
      const x0 = M + cw * i, lim = { min: x0 + 3, max: x0 + cw - 3 };
      let y = G.y0 + 2, t = '';
      if (nc > 1) t += `<rect${CAJA} x="${n(x0 + 2)}" y="${n(G.y0)}" width="${n(cw - 4)}" height="${n(G.alto - 6)}" rx="6" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1" stroke-opacity="0.5"/>`;
      if (c.titulo) { t += txt(x0 + 8, y + 15, c.titulo, Object.assign({ peso: 700 }, lim)); y += LIN + 2; }
      for (const f of c.filas || []) {
        if (f.rotulo) { if (ve(f, corte)) t += g(f.papel === 'seguro' ? 'seguro' : undefined, txt(x0 + 8, y + 15, f.rotulo, Object.assign({ color: tok(f.papel), peso: tok(f.papel) ? 700 : 400 }, lim))); y += LIN; }
        const filas = filasDe(f, G.pf);
        if (ve(f, corte)) {
          if (f.n === '?') {
            t += icono(f.icono, x0 + 8 + s0 / 2, y + s0 + 2, f.papel, { s: s0 });
            t += txt(x0 + 12 + s0, y + s0 - 2, '× ?', Object.assign({ peso: 700, color: tok(f.papel) }, lim));
          } else {
            const k = +f.n || 0, nuevos = +f.nuevos || 0;
            for (let j = 0; j < k; j++) t += icono(f.icono, x0 + 8 + s0 / 2 + (j % G.pf) * (s0 + 3), y + s0 + 2 + Math.floor(j / G.pf) * (s0 + 4), f.papel, { s: s0, nuevo: j >= k - nuevos });
          }
        }
        y += filas * (s0 + 4) + 4;
      }
      s += g(c.papel === 'tenue' ? 'tenue' : undefined, t);
    });
    return obj('grupos', s);
  }

  // ---------- Paquetes ----------
  const SP = 18;
  const anchoPaq = d => (d.patron || []).reduce((a, p) => a + p.n * (SP + 2), 0) + 10;
  function porFilaP(d) { return Math.max(1, Math.floor((W - 2 * M + 6) / (anchoPaq(d) + 6))); }
  function geoPaquetes(d, y) {
    const cap = Math.max(+d.cap || 0, d.cantidad === '?' ? 1 : +d.cantidad || 1, 1), filas = Math.ceil(cap / porFilaP(d));
    return { y0: y + 2, alto: filas * (SP + 16) + 4 };
  }
  function paquete(d, x, y, papel) {
    const w = anchoPaq(d);
    let s = `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(SP + 10)}" rx="5" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.2"${papel === 'tenue' ? ' stroke-dasharray="3 3"' : ''}/>`;
    let xx = x + 5 + SP / 2;
    for (const p of d.patron || []) for (let j = 0; j < p.n; j++) { s += icono(p.icono, xx, y + SP + 5, p.papel, { s: SP }); xx += SP + 2; }
    return s;
  }
  function paquetes(d, G, corte) {
    const pf = porFilaP(d), w = anchoPaq(d);
    let s = '';
    if (d.cantidad === '?') {
      s += paquete(d, M + 2, G.y0, null);
      s += txt(M + w + 10, G.y0 + 20, '× ?', { peso: 700 });
    } else {
      const k = +d.cantidad || 0;
      for (let j = 0; j < k; j++) {
        if (j > 0 && (d.desdeTodos || 0) > corte) break;
        s += paquete(d, M + 2 + (j % pf) * (w + 6), G.y0 + Math.floor(j / pf) * (SP + 16), null);
      }
    }
    return obj('paquetes', s);
  }

  // ---------- Etiquetas (tarjetas de un renglón) ----------
  const TH = 32;
  function geoEtiquetas(d, y) { return { y0: y + 2, alto: (d.tarjetas || []).length * (TH + 6) + 2 }; }
  function etiquetas(d, G, corte) {
    let s = '';
    (d.tarjetas || []).forEach((tar, i) => {
      if (((d.desde || [])[i] || 0) > corte) return;
      const y = G.y0 + i * (TH + 6);
      let t = `<rect${CAJA} x="${n(M + 1)}" y="${n(y)}" width="${n(W - 2 * M - 2)}" height="${n(TH)}" rx="6" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.2"/>`;
      let x = M + 8;
      for (const it of tar) {
        const c = norm(it);
        if (c.icono) { t += icono(c.icono, x + 9, y + TH - 6, c.papel, { s: 18 }); x += 20; }
        const tx = String(c.t || '');
        if (tx) { t += txt(x, y + TH / 2 + 5, tx, { color: tok(c.papel), peso: tok(c.papel) ? 700 : 400 }); x += T.ancho(tx, TAM, tok(c.papel) ? 700 : 400) + 4; }
      }
      s += t;
    });
    return obj('etiquetas', s);
  }

  // ---------- Cintas ----------
  const CH = 18, CX0 = M + 4, CW = W - 2 * M - 16;
  function geoCintas(d, y) { return { y0: y, alto: (d.cintas || []).length * (LIN + CH + 10) + 2 }; }
  function cintas(d, G, corte) {
    const cs = d.cintas || [], max = d.max || Math.max(1, ...cs.map(c => +c.largo || 0), ...cs.map(c => (c.tramo ? +c.tramo.a || 0 : 0)));
    const X = v => CX0 + CW * v / max;
    let s = '';
    cs.forEach((c, i) => {
      const y = G.y0 + i * (LIN + CH + 10) + LIN + 2, col0 = col(c.papel), L = +c.largo || 0;
      let t = '';
      if (c.rotulo) t += txt(CX0, y - 6, c.rotulo, { peso: 700, color: tok(c.papel) });
      if (L > 0) t += `<path d="M${n(X(0))} ${n(y)}L${n(X(L))} ${n(y)}L${n(X(L) - 5)} ${n(y + CH / 2)}L${n(X(L))} ${n(y + CH)}L${n(X(0))} ${n(y + CH)}Z" fill="${col0}" fill-opacity="0.3" stroke="${col0}" stroke-width="2" stroke-linejoin="round"/>`;
      s += g(c.papel === 'tenue' ? 'tenue' : undefined, t);
      if (c.tramo && ve(c.tramo, corte)) {
        const tr = c.tramo, cc = col(tr.papel);
        s += g(tr.papel, `<rect x="${n(X(tr.de))}" y="${n(y + 3)}" width="${n(X(tr.a) - X(tr.de))}" height="${n(CH - 6)}" fill="${cc}" fill-opacity="0.22" stroke="${cc}" stroke-width="1.5" stroke-dasharray="3 2"/>`);
      }
    });
    return obj('cintas', s);
  }

  // ---------- Viaje ----------
  function geoViaje(d, y) { return { y0: y, alto: 118 }; }
  function viaje(d, G) {
    const yr = G.y0 + 64, xa = M + 20, xb = W - M - 20;
    let s = icono('casa', xa, yr - 2, null) + icono('casa', xb, yr - 2, null);
    s += `<line x1="${n(xa + 14)}" y1="${n(yr + 2)}" x2="${n(xb - 14)}" y2="${n(yr + 2)}" stroke="currentColor" stroke-width="3" stroke-opacity="0.55" stroke-linecap="round"/>`;
    s += icono('combi', W / 2, yr - 2, null, { s: 24 });
    const ida = norm(d.ida), vu = norm(d.vuelta);
    if (ida) s += T.flecha(xa + 30, G.y0 + 10, xb - 30, G.y0 + 10, { color: tok(ida.papel), grosor: 2 }) + txt(W / 2, G.y0 + 30, `ida: ${ida.t}`, { ancla: 'middle', peso: 700, color: tok(ida.papel) });
    if (vu) s += T.flecha(xb - 30, yr + 42, xa + 30, yr + 42, { color: tok(vu.papel), grosor: 2 }) + txt(W / 2, yr + 30, `vuelta: ${vu.t}`, { ancla: 'middle', peso: 700, color: tok(vu.papel) });
    s += txt(xa - 14, yr + 20, d.de || '', { peso: 700 }) + txt(xb + 14, yr + 20, d.a || '', { peso: 700, ancla: 'end' });
    return obj('viaje', s);
  }

  // ---------- Medidas (barras de una magnitud con el objeto de su clase) ----------
  const ICONO_MEDIDA = { tiempo: 'reloj', peso: 'pesa', largo: 'regla' };
  const BH = 16, BX0 = M + 34, BW = W - M - 6 - (M + 34);
  function geoMedidas(d, y) { return { y0: y, alto: (d.barras || []).length * (LIN + BH + 12) + 2 }; }
  function medidas(d, G) {
    const bs = d.barras || [], max = d.max || Math.max(1, ...bs.map(x => +x.largo || 0)), ic = ICONO_MEDIDA[d.tipo] || 'reloj';
    let s = '';
    bs.forEach((x, i) => {
      const y = G.y0 + i * (LIN + BH + 12) + LIN + 2, c0 = col(x.papel), L = Math.max(0, +x.largo || 0);
      let t = icono(ic, M + 14, y + BH + 2, x.papel);
      if (x.rotulo) t += txt(BX0, y - 6, x.rotulo, { peso: 700, color: tok(x.papel) });
      if (L > 0) t += `<rect${CAJA} x="${n(BX0)}" y="${n(y)}" width="${n(BW * L / max)}" height="${BH}" rx="3" fill="${c0}" fill-opacity="0.28" stroke="${c0}" stroke-width="2"/>`;
      s += g(x.papel === 'tenue' ? 'tenue' : undefined, t);
    });
    return obj('medidas', s);
  }

  // ---------- Mosaico ----------
  function geoMosaico(d, y) { return { y0: y + 2, alto: 146 }; }
  function mosaico(d, G) {
    const a = +d.ancho || 1, b = +d.alto || 1, lado = Math.sqrt(a * b), u = Math.min(112 / Math.max(b, lado), 220 / (a + lado));
    const x0 = M + 8, y0 = G.y0 + 4 + (Math.max(b, lado) - b) * u, base = G.y0 + 4 + Math.max(b, lado) * u, uni = d.unidad || 'cm';
    let s = '';
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) s += `<rect x="${n(x0 + i * u)}" y="${n(y0 + j * u)}" width="${n(u)}" height="${n(u)}" fill="var(--c-o)" fill-opacity="0.12" stroke="var(--c-o)" stroke-width="1"/>`;
    s += txt(x0 + a * u / 2, y0 + b * u + 18, `${a} ${uni}`, { ancla: 'middle', peso: 700, color: 'o' });
    s += txt(x0 + a * u + 5, y0 + b * u / 2 + 5, `${b} ${uni}`, { peso: 700, color: 'o' });
    if (d.cuadrado !== false) {
      const ls = d.aEscala ? lado * u : Math.min(84, base - G.y0 - 8), xs = W - M - 10 - ls, ys = base - ls;
      s += `<rect x="${n(xs)}" y="${n(ys)}" width="${n(ls)}" height="${n(ls)}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>`;
      s += txt(xs + ls / 2, ys + ls + 18, d.lado === undefined ? 'lado ?' : String(d.lado), { ancla: 'middle', peso: 700 });
    }
    return obj('mosaico', s);
  }

  // ---------- Geometría común ----------
  const GEO = { jarras: geoJarras, grupos: geoGrupos, paquetes: geoPaquetes, etiquetas: geoEtiquetas, cintas: geoCintas, viaje: geoViaje, medidas: geoMedidas, mosaico: geoMosaico };
  const DIB = { jarras, grupos, paquetes, etiquetas, cintas, viaje, medidas, mosaico };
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
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t === undefined ? '' : c.t); };
  const NOMBRE = { vaso: 'vasos', lapiz: 'lápices', lapicero: 'lapiceros', rosa: 'rosas', clavel: 'claveles', lirio: 'lirios', varon: 'varones', mujer: 'mujeres' };
  function alt(d) {
    const partes = [];
    if (d.meta) partes.push(d.meta);
    if (d.escena === 'jarras') partes.push(`Recipientes a la misma escala: ${(d.jarras || []).map(j => `${j.forma === 'vaso' ? 'un vaso' : 'una jarra'}${j.rotulo ? ` (${j.rotulo})` : ''}${j.lleno === '?' ? ' con contenido que se pregunta' : ''}${j.pie ? `, ${j.pie}` : ''}`).join('; ')}`);
    if (d.escena === 'grupos') partes.push((d.columnas || []).map(c => `${c.titulo ? `${c.titulo}: ` : ''}${(c.filas || []).map(f => `${f.n === '?' ? 'no se sabe cuántos' : f.n} ${NOMBRE[f.icono] || f.icono}${f.nuevos ? `, ${f.nuevos} recién llegados` : ''}`).join(' y ')}`).join('; '));
    if (d.escena === 'paquetes') partes.push(`Paquetes iguales de ${(d.patron || []).map(p => `${p.n} ${NOMBRE[p.icono] || p.icono}`).join(' y ')}; ${d.cantidad === '?' ? 'no se sabe cuántos paquetes hay' : `${d.cantidad} paquetes`}`);
    if (d.escena === 'etiquetas') partes.push(`Tarjetas: ${(d.tarjetas || []).map(tar => tar.map(tt).join('')).join('; ')}`);
    if (d.escena === 'cintas') partes.push(`Cintas de tela a la misma escala: ${(d.cintas || []).map(c => tt(c.rotulo) || `${c.largo}`).join('; ')}`);
    if (d.escena === 'medidas') partes.push(`${{ tiempo: 'Dos tiempos, cada uno con un reloj', peso: 'Dos pesos, cada uno con una pesa', largo: 'Dos largos, cada uno con una regla' }[d.tipo] || 'Dos medidas'} y una barra: ${(d.barras || []).map(x => tt(x.rotulo) || `${x.largo}`).join('; ')}`);
    if (d.escena === 'viaje') partes.push(`Una combi va de ${d.de} a ${d.a} (${tt(d.ida)}) y vuelve por la misma pista (${tt(d.vuelta)})`);
    if (d.escena === 'mosaico') partes.push(`Rectángulo de ${d.ancho} por ${d.alto} cuadraditos de 1 ${d.unidad || 'cm'} de lado${d.cuadrado === false ? '' : ', y al lado un cuadrado punteado cuyo lado se pregunta'}`);
    for (const x of notasDe(d)) partes.push(tt(x));
    return (partes.length ? partes.join('. ') : 'Objetos de un problema de razones y proporciones') + '.';
  }

  return { id: 'arit-proporcion', dibujar, alt, geometria, PAPELES, icono };
});
