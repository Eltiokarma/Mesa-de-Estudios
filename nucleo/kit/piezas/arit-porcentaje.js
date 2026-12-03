/*
 * Pieza «arit-porcentaje» (3 dic 2026, etapa 14): los objetos de «Tanto por ciento y operaciones comerciales», dibujados
 * por la sesión como prueba (data-prueba; Gerson decide después cuáles reemplaza). La usa
 * contenido/teoria/aritmetica/porcentajes.js (docs/etapa14/propuesta-aritmetica.md §2).
 *
 * Afirmación de la figura: cada porcentaje se toma de una base que se ve (el aula entera, el precio de antes, el costo, el
 * valor de la boleta); lo que se pide va con «?» hasta resolver.
 *
 * Una figura apila una o más escenas: datos = { escenas: [escena, …], nota } o una sola escena en `escena` (con sus
 * campos al mismo nivel). Escenas:
 *   aula      { alumnos, marcados, titulo, rotulo, desconocido, pie }: los alumnos de un aula, uno por figura; los
 *               marcados van rellenos. Con desconocido: true se dibujan solo los marcados y una caja «?» (el resto no se
 *               conoce). Hasta 10 por fila. Con restoDesde: k, el resto va en esa caja hasta el corte k (Mira: la base no
 *               se cuenta en el primer paso); el alto es el del aula entera.
 *   objeto    { icono: 'mochila' | 'casaca' | 'chompa' | 'polo' | 'cuaderno', lineas: [texto, …] }: la prenda o el útil,
 *               grande, con hasta tres líneas a su derecha.
 *   etiquetas { items: [{ titulo, monto, pie, desde }], flechas: [{ t, papel, desde }] }: dos o tres etiquetas de precio
 *               seguidas; la flecha de una a la siguiente lleva el cambio encima.
 *   boleta    { titulo, filas: [{ t, monto, negrita, desde }] }: la boleta de venta; la última fila va bajo una raya.
 *   barras    { barras: [{ rotulo, valor, papel, texto, tramo: { desde: valor, hasta: valor }, desde }], max }: barras a la
 *               misma escala (el largo es el valor); tramo marca con trazo punteado una parte de la barra.
 *   tabla     { columnas: [{ t, papel }], filas: [[celda, …], …] }: una tabla; celda: texto o { t, papel }.
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato .... naranja (o): la base (el aula, el precio de antes, el costo, el valor de venta)
 *   factor .. turquesa (i): el porcentaje y su factor
 *   seguro .. violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ... gris: lo que ya no cuenta
 *   (sin papel) tinta: la parte, la ganancia, el IGV cuando son datos. Sin verde ni carmín.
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
  const rot = (x, y, c, o = {}) => { const z = norm(c); if (!z || z.t === '') return ''; return g(z.papel === 'seguro' ? 'seguro' : z.papel === 'tenue' ? 'tenue' : undefined, txt(x, y, z.t, Object.assign({ color: tok(z.papel), peso: tok(z.papel) ? 700 : (o.peso || 400) }, o))); };
  const obj = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;
  const linea = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.c || 'currentColor'}" stroke-width="${o.w || 2}"${o.op ? ` stroke-opacity="${o.op}"` : ''}${o.da ? ' stroke-dasharray="5 4"' : ''} stroke-linecap="round"/>`;

  // ---------- Íconos (cx al centro, yb la base; caben en s × s, s = 20 por defecto) ----------
  const PRENDA = [[-5, -18], [-10, -15], [-12, -9], [-8, -8], [-7, -1], [7, -1], [8, -8], [12, -9], [10, -15], [5, -18], [2, -16], [-2, -16]];
  function icono(nombre, cx, yb, o = {}) {
    const e = (o.s || 20) / 20, X = d => n(cx + d * e), Y = d => n(yb + d * e), R = r => n(r * e);
    const c = o.color || 'currentColor', op = o.relleno ? 0.85 : 0.1, sw = n(1.3 * Math.max(0.8, Math.min(2, e)));
    const st = `stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"`;
    if (nombre === 'alumno') return `<circle cx="${X(0)}" cy="${Y(-15)}" r="${R(4.2)}" fill="${c}" fill-opacity="${op}" ${st}/>`
      + `<path d="M${X(-6)} ${Y(-1)}L${X(-5)} ${Y(-9)}L${X(5)} ${Y(-9)}L${X(6)} ${Y(-1)}Z" fill="${c}" fill-opacity="${op}" ${st}/>`;
    // Mochila (lector en frío, 3 dic: la caja con asa se leía como maletín): cuerpo de arriba redondo, asa de mano,
    // las dos correas a los costados, cierre en arco y bolsillo delantero.
    if (nombre === 'mochila') {
      const P = pts => pts.map(([a, b2], i) => `${i ? 'L' : 'M'}${X(a)} ${Y(b2)}`).join('');
      return `<path d="${P([[-8, -1], [-8, -12], [-7.4, -15], [-5.5, -17.2], [-3, -18], [3, -18], [5.5, -17.2], [7.4, -15], [8, -12], [8, -1]])}Z" fill="${c}" fill-opacity="0.14" ${st}/>`
        + `<path d="${P([[-2.5, -18], [-1.5, -20], [1.5, -20], [2.5, -18]])}" fill="none" ${st}/>`
        + `<path d="${P([[-8, -15], [-10.2, -12], [-10.6, -9], [-10.2, -6], [-8, -3]])}${P([[8, -15], [10.2, -12], [10.6, -9], [10.2, -6], [8, -3]])}" fill="none" ${st}/>`
        + `<path d="${P([[-5.5, -12.5], [-3, -13.8], [0, -14.2], [3, -13.8], [5.5, -12.5]])}" fill="none" ${st}/>`
        + `<rect x="${X(-5.5)}" y="${Y(-9)}" width="${R(11)}" height="${R(6.5)}" rx="${R(2)}" fill="${c}" fill-opacity="0.22" ${st}/>`;
    }
    if (nombre === 'casaca' || nombre === 'chompa' || nombre === 'polo') {
      let s = `<path d="M${PRENDA.map(([a, b]) => `${X(a)} ${Y(b)}`).join('L')}Z" fill="${c}" fill-opacity="0.14" ${st}/>`;
      if (nombre === 'casaca') s += `<line x1="${X(0)}" y1="${Y(-16)}" x2="${X(0)}" y2="${Y(-1)}" ${st}/>`
        + `<rect x="${X(-5.5)}" y="${Y(-7)}" width="${R(3)}" height="${R(2.5)}" fill="none" ${st}/><rect x="${X(2.5)}" y="${Y(-7)}" width="${R(3)}" height="${R(2.5)}" fill="none" ${st}/>`;
      if (nombre === 'chompa') s += `<path d="M${X(-7)} ${Y(-6)}L${X(-5)} ${Y(-8)}L${X(-3)} ${Y(-6)}L${X(-1)} ${Y(-8)}L${X(1)} ${Y(-6)}L${X(3)} ${Y(-8)}L${X(5)} ${Y(-6)}L${X(7)} ${Y(-8)}" fill="none" ${st}/>`
        + `<path d="M${X(-7)} ${Y(-3)}L${X(-5)} ${Y(-5)}L${X(-3)} ${Y(-3)}L${X(-1)} ${Y(-5)}L${X(1)} ${Y(-3)}L${X(3)} ${Y(-5)}L${X(5)} ${Y(-3)}L${X(7)} ${Y(-5)}" fill="none" ${st}/>`;
      if (nombre === 'polo') s += `<path d="M${X(-2)} ${Y(-16)}L${X(0)} ${Y(-13.5)}L${X(2)} ${Y(-16)}" fill="none" ${st}/>`;
      return s;
    }
    if (nombre === 'cuaderno') return `<rect x="${X(-7)}" y="${Y(-18)}" width="${R(14)}" height="${R(17)}" rx="${R(1)}" fill="${c}" fill-opacity="0.14" ${st}/>`
      + `<line x1="${X(-4.5)}" y1="${Y(-18)}" x2="${X(-4.5)}" y2="${Y(-1)}" ${st}/>`
      + `<rect x="${X(-2)}" y="${Y(-14)}" width="${R(7)}" height="${R(3.5)}" fill="none" ${st}/>`;
    return `<circle cx="${X(0)}" cy="${Y(-10)}" r="${R(7)}" fill="${c}" fill-opacity="0.14" ${st}/>`;
  }

  // ---------- Aula: un alumno por figura ----------
  const COLS = 10, CW = 30, CH = 30;
  function aula(d, y0, corte) {
    const N = Math.max(0, Math.min(100, Math.round(+d.alumnos || 0))), mk = Math.max(0, Math.min(d.desconocido ? 40 : N, Math.round(+d.marcados || 0)));
    const verMarca = ve(d.marcaDesde !== undefined ? { desde: d.marcaDesde } : null, corte);
    let s = '';
    if (d.titulo) s += rot(M + 4, y0 + 16, d.titulo, { peso: 700 });
    if (d.rotulo && ve(norm(d.rotulo), corte)) s += rot(W - M - 4, y0 + 16, d.rotulo, { ancla: 'end' });
    const cuantos = d.desconocido ? mk : N, filas = Math.max(1, Math.ceil(cuantos / COLS));
    const oculto = !d.desconocido && d.restoDesde !== undefined && corte < d.restoDesde;
    const x0 = W / 2 - (COLS * CW) / 2;
    for (let i = 0; i < (oculto ? mk : cuantos); i++) {
      const cx = x0 + CW * (i % COLS + 0.5), yb = y0 + 24 + CH * (Math.floor(i / COLS) + 1) - 2;
      s += icono('alumno', cx, yb, { s: 22, relleno: i < mk && verMarca });
    }
    let y = y0 + 24 + CH * filas;
    if (oculto) {
      const yc = y0 + 24 + CH * Math.max(1, Math.ceil(mk / COLS));
      s += `<rect${CAJA} x="${n(x0 + 4)}" y="${n(yc + 4)}" width="${n(COLS * CW - 8)}" height="30" rx="6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      s += rot(W / 2, yc + 24, d.cajaTexto || 'los demás: ?', { ancla: 'middle' });
    }
    if (d.desconocido) {
      // Lo que no se conoce: una caja punteada con «?», debajo de los marcados.
      s += `<rect${CAJA} x="${n(x0 + 4)}" y="${n(y + 4)}" width="${n(COLS * CW - 8)}" height="30" rx="6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      s += rot(W / 2, y + 24, d.cajaTexto || 'los demás: ?', { ancla: 'middle' });
      y += 38;
    }
    if (d.pie) { if (ve(norm(d.pie), corte)) s += rot(M + 4, y + 18, d.pie); y += 26; }
    return { alto: y - y0 + 4, svg: obj('aula', s) };
  }

  // ---------- Objeto grande con sus líneas ----------
  function objeto(d, y0) {
    let s = icono(d.icono || 'mochila', 52, y0 + 76, { s: 72 });
    (d.lineas || []).slice(0, 3).forEach((l, i) => { s += rot(110, y0 + 26 + 22 * i, l, { min: 108 }); });
    return { alto: 84, svg: obj('objeto', s) };
  }

  // ---------- Etiquetas de precio ----------
  function etiquetas(d, y0, corte) {
    const its = d.items || [], k = Math.max(1, its.length), tw = k >= 3 ? 92 : 112, X0 = M + 2, gap = k > 1 ? (W - 2 * X0 - k * tw) / (k - 1) : 0;
    const top = y0 + 26, h = 50, conPie = its.some(z => z.pie);
    let s = '';
    its.forEach((z, i) => {
      const x = X0 + i * (tw + gap), cx = x + tw / 2 + 4, lim = { min: x + 12, max: x + tw - 3 };
      s += `<path${CAJA} d="M${n(x + 10)} ${n(top)}L${n(x + tw)} ${n(top)}L${n(x + tw)} ${n(top + h)}L${n(x + 10)} ${n(top + h)}L${n(x)} ${n(top + h / 2)}Z" fill="${col(z.papel)}" fill-opacity="0.07" stroke="currentColor" stroke-width="1.8"/>`;
      s += `<circle${CAJA} cx="${n(x + 9)}" cy="${n(top + h / 2)}" r="3" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
      if (z.titulo) s += rot(cx, top + 18, z.titulo, Object.assign({ ancla: 'middle', tam: 14 }, lim));
      const m = norm(z.monto);
      if (m && ve(m, corte) && ve(z, corte)) s += rot(cx, top + 40, m, Object.assign({ ancla: 'middle', peso: 700 }, lim));
      if (z.pie) s += rot(x + tw / 2, top + h + 20, z.pie, { ancla: 'middle', tam: 14, min: x, max: x + tw });
    });
    (d.flechas || []).forEach((f, i) => {
      if (i >= k - 1 || !ve(f, corte)) return;
      const xa = X0 + i * (tw + gap) + tw + 3, xb = X0 + (i + 1) * (tw + gap) - 3, ym = top + h / 2;
      s += `<g>${linea(xa, ym, xb - 7, ym, { w: 2, c: col(f.papel) })}<path d="M${n(xb)} ${n(ym)}L${n(xb - 8)} ${n(ym - 4.5)}L${n(xb - 8)} ${n(ym + 4.5)}Z" fill="${col(f.papel)}"/></g>`;
      if (f.t) s += rot((xa + xb) / 2, y0 + 16, f, { ancla: 'middle' });
    });
    return { alto: 26 + h + (conPie ? 30 : 6), svg: obj('etiquetas', s) };
  }

  // ---------- Boleta de venta ----------
  function boleta(d, y0, corte) {
    const fs = d.filas || [], x0 = 46, x1 = 274, top = y0 + 4, hy = top + 26;
    let s = '';
    const alto = 26 + fs.length * 26 + 22;
    // Borde de la boleta con el corte en zigzag abajo (caja: los rótulos van adentro a propósito).
    const base = top + alto - 10;
    let zz = `M${x0} ${n(top)}L${x1} ${n(top)}L${x1} ${n(base)}`;
    for (let x = x1, i = 0; x > x0; x -= 12, i++) zz += `L${n(Math.max(x0, x - 6))} ${n(base + (i % 2 ? 0 : 5))}L${n(Math.max(x0, x - 12))} ${n(base)}`;
    s += `<path${CAJA} d="${zz}Z" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`;
    s += rot(W / 2, top + 19, d.titulo || 'BOLETA DE VENTA', { ancla: 'middle', peso: 700, tam: 14 });
    s += `<line${CAJA} x1="${x0 + 8}" y1="${n(hy)}" x2="${x1 - 8}" y2="${n(hy)}" stroke="currentColor" stroke-width="1" stroke-opacity="0.5"/>`;
    fs.forEach((f, i) => {
      const yb = hy + 20 + i * 26;
      if (i === fs.length - 1 && fs.length > 1) s += `<line${CAJA} x1="${x0 + 8}" y1="${n(yb - 17)}" x2="${x1 - 8}" y2="${n(yb - 17)}" stroke="currentColor" stroke-width="1.4"/>`;
      s += rot(x0 + 10, yb, f.t, { peso: f.negrita ? 700 : 400, min: x0 + 8, max: x1 - 90 });
      const m = norm(f.monto);
      if (m && ve(m, corte) && ve(f, corte)) s += rot(x1 - 10, yb, m, { ancla: 'end', peso: f.negrita ? 700 : 400, min: x1 - 100, max: x1 - 8 });
    });
    return { alto: alto + 4, svg: obj('boleta', s) };
  }

  // ---------- Barras a la misma escala ----------
  function barras(d, y0, corte) {
    const bs = d.barras || [], mx = Math.max(1e-9, d.max || Math.max(...bs.map(b => +b.valor || 0))), X0 = 8, L = 228;
    let s = '';
    bs.forEach((b, i) => {
      if (!ve(b, corte)) return;
      const y = y0 + i * 46, w = L * (+b.valor || 0) / mx, c = col(b.papel);
      let t = '';
      const tx = (x, yy, c, o) => { const z = norm(c); return z && z.t !== '' ? txt(x, yy, z.t, Object.assign({ color: tok(z.papel || b.papel), peso: tok(z.papel || b.papel) ? 700 : 400 }, o)) : ''; };
      if (b.rotulo) t += tx(X0, y + 14, b.rotulo, { tam: 14 });
      t += `<rect${CAJA} x="${X0}" y="${n(y + 20)}" width="${n(Math.max(2, w))}" height="18" rx="3" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="1.6"/>`;
      // El tramo punteado ciñe la barra (de y + 19 a y + 39): no toca el rótulo de arriba, y el monto va después de
      // lo que llegue más lejos, la barra o el tramo (lector en frío, 3 dic: tapaba «rebaja» y «S/ 162»).
      let fin = X0 + w;
      if (b.tramo) {
        const a = X0 + L * b.tramo.desde / mx, z = X0 + L * b.tramo.hasta / mx;
        fin = Math.max(fin, z);
        t += `<rect${CAJA} x="${n(a)}" y="${n(y + 19)}" width="${n(Math.max(2, z - a))}" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      }
      if (b.texto) t += tx(fin + 8, y + 34, b.texto, { min: fin + 6 });
      s += g(b.papel === 'seguro' ? 'seguro' : undefined, t);
    });
    return { alto: bs.length * 46 + 4, svg: obj('barras', s) };
  }

  // ---------- Tabla ----------
  function tabla(d, y0, corte) {
    const cs = d.columnas || [], nc = Math.max(1, cs.length), cw = (W - 2 * M) / nc, fs = d.filas || [];
    let s = '';
    cs.forEach((c, j) => { s += rot(M + cw * (j + 0.5), y0 + 18, c, { ancla: 'middle', peso: 700, min: M + cw * j + 1, max: M + cw * (j + 1) - 1 }); });
    s += linea(M + 2, y0 + 26, W - M - 2, y0 + 26, { w: 1.2, op: 0.6 });
    fs.forEach((f, i) => {
      if (!ve(f.desde !== undefined ? f : null, corte)) return;
      const celdas = Array.isArray(f) ? f : f.celdas;
      celdas.forEach((c, j) => { if (ve(norm(c), corte)) s += rot(M + cw * (j + 0.5), y0 + 48 + i * 26, c, { ancla: 'middle', peso: j === 0 ? 700 : 400, min: M + cw * j + 1, max: M + cw * (j + 1) - 1 }); });
    });
    return { alto: 32 + fs.length * 26 + 4, svg: obj('tabla', s) };
  }

  const DIB = { aula, objeto, etiquetas, boleta, barras, tabla };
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
    notasDe(d).forEach(x0 => { const x = norm(x0); if (ve(x, corte)) s += g(x.papel, txt(M + 2, y + 16, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); y += NOTA; });
    return T.svg(W, Math.max(y + M, 40), s, { alt: alt(d) });
  }
  function geometria(d) { return { alto: +dibujar(d).match(/viewBox="0 0 320 ([\d.]+)"/)[1] }; }

  // ---------- Texto alternativo ----------
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t === undefined ? '' : c.t); };
  const NOMBRE = { mochila: 'una mochila', casaca: 'una casaca', chompa: 'una chompa', polo: 'un polo', cuaderno: 'un cuaderno' };
  function altEscena(x) {
    switch (x.escena) {
      case 'aula': return x.desconocido
        ? `${tt(x.titulo) || 'Un aula'}: ${x.marcados} alumnos marcados y una caja con los demás, que no se conocen`
        : `${tt(x.titulo) || 'Un aula'} con ${x.alumnos} alumnos, ${x.marcados} de ellos marcados${x.rotulo ? `; ${tt(x.rotulo)}` : ''}`;
      case 'objeto': return `Dibujo de ${NOMBRE[x.icono] || 'un objeto'}${(x.lineas || []).length ? `: ${(x.lineas || []).map(tt).join('; ')}` : ''}`;
      case 'etiquetas': return `Etiquetas de precio seguidas: ${(x.items || []).map((z, i) => `${tt(z.titulo)} ${tt(z.monto) || '?'}${(x.flechas || [])[i] ? `, ${tt(x.flechas[i])} →` : ''}`).join(' ')}`;
      case 'boleta': return `Boleta de venta: ${(x.filas || []).map(f => `${tt(f.t)} ${tt(f.monto) || '?'}`).join('; ')}`;
      case 'barras': return `Barras a la misma escala: ${(x.barras || []).map(b => `${tt(b.rotulo)} ${tt(b.texto)}`).join('; ')}`;
      case 'tabla': return `Tabla con las columnas ${(x.columnas || []).map(tt).join(', ')}: ${(x.filas || []).map(f => (Array.isArray(f) ? f : f.celdas).map(tt).join(', ')).join('; ')}`;
      default: return '';
    }
  }
  function alt(d) {
    const partes = [];
    for (const x of escenasDe(d)) partes.push(altEscena(x));
    for (const x of notasDe(d)) partes.push(tt(x));
    return (partes.filter(Boolean).join('. ') || 'Objetos de un problema de porcentajes') + '.';
  }

  return { id: 'arit-porcentaje', dibujar, alt, geometria, PAPELES, icono };
});
