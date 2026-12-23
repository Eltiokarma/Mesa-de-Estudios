/*
 * Pieza «arit-feria» (22 dic 2026, etapa 18): los objetos de «Conjuntos» (contenido/teoria/aritmetica/conjuntos.js),
 * dibujados por la sesión como prueba (data-prueba; Gerson decide después cuáles reemplaza, docs/plan-calidad.md M4).
 * Hilo de la unidad: la feria del colegio (docs/etapa18/propuesta-aritmetica.md).
 *
 * Afirmación de la figura: cada objeto dibujado es un elemento que se puede señalar (una bolilla, una fruta, un alumno,
 * un plato); lo que dice a qué conjunto pertenece va pegado a él, como una marca. Nada se cuenta por el tamaño.
 *
 * Escenas:
 *   'tombola'      la tómbola de la feria (el tambor con su manivela) y sus bolillas numeradas, en filas;
 *   'loncheras'    el frutero del quiosco (sus frutas, con su inicial) y las loncheras que se arman con ellas;
 *   'credenciales' las credenciales de los alumnos (con su clip), cada una con las insignias de los grupos en que está;
 *   'carta'        la pizarra del comedor con la carta del día: platos a la izquierda, bebidas a la derecha.
 *
 * Papeles de color (quien llama dice el token; molde §5b): naranja (o) A, turquesa (i) B, carmín (h) C, violeta (f) lo
 * que se pide, solo al resolver. Lo demás, en tinta. Las marcas de grupo se distinguen también por la forma: A cuadrado,
 * B círculo, C triángulo; «no está» va hueco y punteado (WCAG 1.4.1: el color no es la única señal).
 *
 * datos = {
 *   escena,
 *   titulo: 'texto',                       una línea arriba (el letrero)
 *   bolillas: [{ t: '7', color, marcas: ['o', 'i'], marco: 'f' | true, tenue, tenueDesde, desde }],   columnas: 10   (tombola)
 *     marco: true es un borde grueso del color del texto; tenueDesde: n la apaga desde el corte n.
 *   tambor: true                           el tambor dibujado a la izquierda del letrero                (tombola)
 *   frutas: [{ t: 'N', color, desde }]     las frutas del frutero, con su inicial                       (loncheras)
 *   filasMin: n                            filas de loncheras reservadas (el alto no cambia si cambian)  (loncheras)
 *   loncheras: [{ frutas: ['N', 'P'], marco: 'f', rotulo: 'texto', tenue, desde }]   en filas de 4      (loncheras)
 *   alumnos: [{ t: 'Ana', grupos: { o: true, i: false, h: null }, copia, marco, tenue, desde }], columnas: 4 (credenciales)
 *   platos: ['Arroz con pollo', …], bebidas: ['Chicha', …], colorPlatos: 'o', colorBebidas: 'i'        (carta)
 *   nota: 'texto' | [{ t, color, desde, fuerte }], notas: n    líneas al final (se reservan aunque no se vean)
 * }
 * estado = { corte: 0..n (o paso) }: se ve lo que tiene desde ≤ corte. El alto no cambia con el estado.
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
  const W = 320, M = 6, NOTA = 21;
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const ve = (x, c) => !x || (x.desde || 0) <= c;
  const lineas = x => (x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]).map(l => (typeof l === 'object' && l !== null ? l : { t: String(l) }));
  const col = c => T.color(c);

  // Marca de grupo: A cuadrado, B círculo, C triángulo. si: true lleno; false hueco punteado; null no se dibuja.
  function marca(cx, cy, c, si, r = 5) {
    if (si === null || si === undefined) return '';
    const rel = si ? `fill="${col(c)}" stroke="${col(c)}"` : `fill="none" stroke="${col(c)}" stroke-dasharray="2 2"`;
    if (c === 'o') return `<rect x="${n(cx - r)}" y="${n(cy - r)}" width="${n(2 * r)}" height="${n(2 * r)}" ${rel} stroke-width="1.5"/>`;
    if (c === 'i') return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" ${rel} stroke-width="1.5"/>`;
    return `<path d="M${n(cx)} ${n(cy - r - 1)} L${n(cx + r + 1)} ${n(cy + r)} L${n(cx - r - 1)} ${n(cy + r)} Z" ${rel} stroke-width="1.5"/>`;
  }

  // ---- Alto de cada escena (sale de los datos, nunca del corte) ----
  const filasDe = (k, c) => Math.max(1, Math.ceil(k / c));
  const altoTitulo = d => (d.titulo || d.tambor ? (d.tambor ? 66 : 28) : 0);
  function altoCuerpo(d) {
    if (d.escena === 'tombola') { const c = d.columnas || 10, conMarcas = (d.bolillas || []).some(b => b.marcas && b.marcas.length); return filasDe((d.bolillas || []).length, c) * (conMarcas ? 44 : 32) + 4; }
    if (d.escena === 'loncheras') return 52 + Math.max(d.filasMin || 1, filasDe((d.loncheras || []).length, 4)) * 74;
    if (d.escena === 'credenciales') return filasDe((d.alumnos || []).length, d.columnas || 4) * 70 + 2;
    if (d.escena === 'carta') return 34 + Math.max((d.platos || []).length, (d.bebidas || []).length) * 24 + 10;
    return 40;
  }
  const notasDe = d => Math.max(d.notas || 0, lineas(d.nota).length);
  const alto = d => M + altoTitulo(d) + altoCuerpo(d) + notasDe(d) * NOTA + M;

  // ---- Letrero (con o sin tambor) ----
  function letrero(d, y0) {
    let s = '';
    if (d.tambor) {
      // El tambor: un hexágono con su eje, una manivela y el soporte (dibujo de prueba).
      const cx = 40, cy = y0 + 28, r = 22, pts = [0, 1, 2, 3, 4, 5].map(k => [cx + r * Math.cos(Math.PI / 3 * k), cy + r * Math.sin(Math.PI / 3 * k)]);
      s += `<path d="M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join(' L')} Z" fill="none" stroke="currentColor" stroke-width="2"/>`;
      s += `<path d="M${n(cx - 12)} ${n(cy - 6)} L${n(cx + 12)} ${n(cy + 6)} M${n(cx - 12)} ${n(cy + 6)} L${n(cx + 12)} ${n(cy - 6)}" stroke="currentColor" stroke-width="1" fill="none" opacity="0.5"/>`;
      s += `<path d="M${n(cx)} ${n(cy)} L${n(cx + r + 10)} ${n(cy)} L${n(cx + r + 10)} ${n(cy + 12)}" stroke="currentColor" stroke-width="2" fill="none"/>`;
      s += `<path d="M${n(cx - 14)} ${n(cy + 34)} L${n(cx)} ${n(cy)} L${n(cx + 14)} ${n(cy + 34)}" stroke="currentColor" stroke-width="2" fill="none"/>`;
      if (d.titulo) s += T.rotulo(84, y0 + 34, d.titulo, { peso: 700, min: 84 });
    } else if (d.titulo) s += T.rotulo(W / 2, y0 + 18, d.titulo, { peso: 700, ancla: 'middle' });
    return s;
  }

  // ---- Escenas ----
  function tombola(d, y0, c) {
    const cols = d.columnas || 10, bs = d.bolillas || [], conMarcas = bs.some(b => b.marcas && b.marcas.length), alto = conMarcas ? 44 : 32;
    const paso = (W - 2 * M) / cols;
    let s = '';
    bs.forEach((b, k) => {
      const cx = M + paso * (k % cols + 0.5), cy = y0 + 18 + Math.floor(k / cols) * alto, r = Math.min(13, paso / 2 - 1.5);
      if (!ve(b, c)) { s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 3" opacity="0.4"/>`; return; }
      const op = b.tenue || (b.tenueDesde !== undefined && c >= b.tenueDesde) ? ' opacity="0.4"' : '';
      const borde = b.marco ? col(b.marco) : b.color ? col(b.color) : 'currentColor';
      s += `<g${op}><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${b.color ? col(b.color) : 'none'}" fill-opacity="${b.color ? 0.16 : 0}" stroke="${borde}" stroke-width="${b.marco ? 3 : 1.5}"${CAJA}/>`;
      s += T.rotulo(cx, cy + 5, b.t, { ancla: 'middle', tam: 14, peso: 700, min: cx - paso / 2, max: cx + paso / 2 });
      (b.marcas || []).forEach((m, j, ms) => { s += marca(cx + (j - (ms.length - 1) / 2) * 12, cy + r + 9, m, true, 4); });
      s += '</g>';
    });
    return `<g data-objeto="tombola" data-prueba="si">${s}</g>`;
  }

  function fruta(cx, cy, t, o = {}) {
    // Una fruta: círculo con su hojita y la inicial adentro; el borde lleva el color de su conjunto.
    return `<g${o.tenue ? ' opacity="0.4"' : ''}><circle cx="${n(cx)}" cy="${n(cy)}" r="11" fill="none" stroke="${o.color ? col(o.color) : 'currentColor'}" stroke-width="${o.color ? 2 : 1.5}"${CAJA}/>`
      + `<path d="M${n(cx)} ${n(cy - 11)} L${n(cx + 5)} ${n(cy - 16)}" stroke="currentColor" stroke-width="1.5" fill="none"/>`
      + T.rotulo(cx, cy + 5, t, { ancla: 'middle', tam: 14, peso: 700 }) + '</g>';
  }
  function loncheras(d, y0, c) {
    let s = '';
    // El frutero: un tazón y las frutas encima.
    const fs = d.frutas || [], cx0 = W / 2 - (fs.length - 1) * 14;
    s += `<path d="M${n(W / 2 - 92)} ${n(y0 + 32)} L${n(W / 2 + 92)} ${n(y0 + 32)} L${n(W / 2 + 72)} ${n(y0 + 46)} L${n(W / 2 - 72)} ${n(y0 + 46)} Z" fill="none" stroke="currentColor" stroke-width="2"${CAJA}/>`;
    fs.forEach((f, k) => { if (ve(f, c)) s += fruta(cx0 + k * 28, y0 + 20, f.t, f); });
    const ls = d.loncheras || [], w = (W - 2 * M) / 4;
    ls.forEach((l, k) => {
      const x = M + (k % 4) * w + 4, y = y0 + 56 + Math.floor(k / 4) * 74, ww = w - 8;
      if (!ve(l, c)) return;
      const op = l.tenue ? ' opacity="0.4"' : '';
      s += `<g${op}><rect x="${n(x)}" y="${n(y + 10)}" width="${n(ww)}" height="38" rx="6" fill="none" stroke="${l.marco ? col(l.marco) : 'currentColor'}" stroke-width="${l.marco ? 3 : 2}"${CAJA}/>`;
      s += `<path d="M${n(x + ww / 2 - 12)} ${n(y + 10)} L${n(x + ww / 2 - 12)} ${n(y + 3)} L${n(x + ww / 2 + 12)} ${n(y + 3)} L${n(x + ww / 2 + 12)} ${n(y + 10)}" stroke="currentColor" stroke-width="2" fill="none"/>`;
      const fr = l.frutas || [];
      if (!fr.length) s += T.rotulo(x + ww / 2, y + 35, 'vacía', { ancla: 'middle', tam: 14 });
      else fr.forEach((t, j) => { s += T.rotulo(x + ww / 2 + (j - (fr.length - 1) / 2) * (fr.length > 3 ? 12 : 15), y + 35, t, { ancla: 'middle', tam: 14, peso: 700 }); });
      if (l.rotulo) s += T.rotulo(x + ww / 2, y + 66, l.rotulo, { ancla: 'middle', tam: 14, color: typeof l.marco === 'string' ? l.marco : undefined, min: x - 2, max: x + ww + 2 });
      s += '</g>';
    });
    return `<g data-objeto="loncheras" data-prueba="si">${s}</g>`;
  }

  function credenciales(d, y0, c) {
    const cols = d.columnas || 4, as = d.alumnos || [], w = (W - 2 * M) / cols;
    let s = '';
    as.forEach((a, k) => {
      const x = M + (k % cols) * w + 4, y = y0 + Math.floor(k / cols) * 70 + 8, ww = w - 8, h = 56;
      if (!ve(a, c)) return;
      const op = a.tenue ? ' opacity="0.4"' : '';
      s += `<g${op}>`;
      if (a.copia) s += `<rect x="${n(x + 3)}" y="${n(y + 4)}" width="${n(ww - 3)}" height="${h - 2}" rx="5" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2"${CAJA}/>`;
      s += `<rect x="${n(x)}" y="${n(y)}" width="${n(ww - 3)}" height="${h - 4}" rx="5" fill="none" stroke="${a.marco ? col(a.marco) : 'currentColor'}" stroke-width="${a.marco ? 3 : 1.5}"${CAJA}/>`;
      // El clip de la credencial.
      s += `<rect x="${n(x + (ww - 3) / 2 - 7)}" y="${n(y - 4)}" width="14" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
      s += T.rotulo(x + (ww - 3) / 2, y + 19, a.t, { ancla: 'middle', tam: 14, peso: 700, min: x, max: x + ww - 3 });
      const gs = ['o', 'i', 'h'].filter(g => a.grupos && a.grupos[g] !== undefined && a.grupos[g] !== null);
      gs.forEach((g, j) => { s += marca(x + (ww - 3) / 2 + (j - (gs.length - 1) / 2) * 16, y + 36, g, !!a.grupos[g]); });
      s += '</g>';
    });
    return `<g data-objeto="credenciales" data-prueba="si">${s}</g>`;
  }

  function carta(d, y0, c) {
    const ps = d.platos || [], bs = d.bebidas || [], filas = Math.max(ps.length, bs.length), h = 34 + filas * 24;
    let s = `<rect x="${M + 2}" y="${n(y0 + 2)}" width="${W - 2 * M - 4}" height="${n(h)}" rx="6" fill="none" stroke="currentColor" stroke-width="3"${CAJA}/>`;
    s += T.rotulo(84, y0 + 24, 'Platos', { ancla: 'middle', peso: 700, color: d.colorPlatos || 'o' });
    s += T.rotulo(236, y0 + 24, 'Bebidas', { ancla: 'middle', peso: 700, color: d.colorBebidas || 'i' });
    s += `<line x1="160" y1="${n(y0 + 10)}" x2="160" y2="${n(y0 + h - 6)}" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3"/>`;
    ps.forEach((p, k) => { const t = typeof p === 'object' ? p : { t: p }; if (ve(t, c)) s += T.rotulo(84, y0 + 50 + k * 24, t.t, { ancla: 'middle', tam: 14, min: 12, max: 156 }); });
    bs.forEach((b, k) => { const t = typeof b === 'object' ? b : { t: b }; if (ve(t, c)) s += T.rotulo(236, y0 + 50 + k * 24, t.t, { ancla: 'middle', tam: 14, min: 164, max: 308 }); });
    return `<g data-objeto="carta" data-prueba="si">${s}</g>`;
  }

  const ESCENAS = { tombola, loncheras, credenciales, carta };

  function dibujar(d, estado = {}) {
    const c = Math.max(0, estado.corte !== undefined ? estado.corte : estado.paso || 0);
    let y = M, s = letrero(d, y);
    y += altoTitulo(d);
    s += (ESCENAS[d.escena] || (() => ''))(d, y, c);
    y += altoCuerpo(d);
    lineas(d.nota).forEach((l, k) => { if (ve(l, c)) s += T.rotulo(W / 2, y + k * NOTA + 16, l.t, { ancla: 'middle', tam: 15, color: l.color, peso: l.fuerte ? 700 : 400 }); });
    return T.svg(W, alto(d), s, { alt: alt(d) });
  }

  function alt(d) {
    if (d.alt) return d.alt;
    const tit = d.titulo ? `${d.titulo}. ` : '';
    if (d.escena === 'tombola') return `${tit}Tómbola con ${(d.bolillas || []).length} bolillas: ${(d.bolillas || []).map(b => b.t).join(', ')}`;
    if (d.escena === 'loncheras') return `${tit}Frutero con ${(d.frutas || []).map(f => f.t).join(', ') || 'ninguna fruta'} y ${(d.loncheras || []).length} loncheras: ${(d.loncheras || []).map(l => (l.frutas || []).join(' ') || 'vacía').join('; ')}`;
    if (d.escena === 'credenciales') return `${tit}Credenciales de ${(d.alumnos || []).map(a => a.t).join(', ')}, con las marcas de sus grupos`;
    if (d.escena === 'carta') return `${tit}Carta del comedor. Platos: ${(d.platos || []).map(p => p.t || p).join(', ')}. Bebidas: ${(d.bebidas || []).map(p => p.t || p).join(', ')}`;
    return 'Objeto de la feria del colegio';
  }

  return { id: 'arit-feria', dibujar, alt, alto };
});
