/*
 * Pieza «rm-datos» (razonamiento matemático: Tablas, gráficos y suficiencia de datos; docs/teoria.md, sección 4).
 * Los datos en su soporte: la tabla de un cuaderno o de la pizarra de un campeonato, el gráfico de barras o de sectores
 * de un afiche del mural, y las tarjetas de una pregunta con sus datos I y II. Los soportes son dibujos de prueba de la
 * sesión (data-prueba), hasta que Gerson decida cuáles reemplaza.
 *
 * Afirmación de la figura: cada número se lee con su rótulo (su fila y su columna, la escala de su eje, el ángulo de su
 * sector); lo que se pide va con «?» y solo lo ya hallado va en violeta.
 *
 * datos = { escena, soporte: 'cuaderno' | 'pizarra' | 'afiche', titulo, nota, … }
 *   nota: texto | { t, papel, desde, hasta } | lista de variantes (se ve la última que el corte permite); su alto se reserva.
 *   escena 'tabla':    columnas: ['Mañana', …], filas: ['Jugos', …], celdas: [[casilla, …], …], total: true (raya sobre la
 *                      última fila), totalCol: true (raya antes de la última columna), reserva: n.º de filas que se reservan.
 *                      casilla = '' | texto | número | { t, papel, resalto, desde, hasta } | lista de variantes.
 *   escena 'barras':   min, max, paso (la escala del eje; si min > 0, el eje lleva su corte), guias: true (rayas tenues en
 *                      cada marca, para leer sin el valor escrito), barras: [{ n, v, papel, rot: true | '?' | texto, desde }]
 *                      (v null: no se dibuja la barra; rot true escribe el valor sobre la barra).
 *   escena 'sectores': total: 'Total: 120 alumnos', partes: [{ n, g (grados), rot, papel, arco: true, desde }] desde arriba
 *                      y en el sentido del reloj; el rótulo va fuera del círculo, junto a su sector.
 *   escena 'tarjetas': pregunta, infos: [{ n: 'I', t, marca: 'si' | 'no' | { m, papel, desde, hasta } | variantes }],
 *                      casos: [{ t, papel, desde, hasta } | variantes] (renglones bajo las tarjetas).
 * estado = { corte: 0..n }: se ve lo que tiene desde ≤ corte ≤ hasta. El alto no depende del corte.
 * Papeles de color (PAPELES): dato naranja, factor turquesa, seguro violeta (lo hallado), angulo carmín; sin papel, tinta.
 * El dibujo es una función pura de (datos, estado): sin ids, sin azar, sin reloj. Todo número lo trae quien llama.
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
  const W = 320, FY = 14, PIE = 16, R = 54;
  const PAPELES = { dato: 'o', factor: 'i', seguro: 'f', angulo: 'h' };
  const col = p => PAPELES[p] || null;
  const ve = (x, corte) => (x.desde || 0) <= corte && (x.hasta === undefined || corte <= x.hasta);
  // Una casilla, una nota o una marca: la última variante que el corte deja ver.
  function elige(c, corte, clave = 't') {
    if (c === null || c === undefined || c === '') return null;
    if (Array.isArray(c)) { let u = null; for (const x of c) { const y = elige(x, corte, clave); if (y) u = y; } return u; }
    if (typeof c !== 'object') return { [clave]: String(c) };
    return ve(c, corte) ? c : null;
  }
  const hay = c => c !== null && c !== undefined && c !== '';
  // Parte un texto en renglones que caben en «ancho».
  function renglones(texto, ancho, tam, peso) {
    const out = []; let linea = '';
    for (const p of String(texto).split(' ')) {
      const prueba = linea ? `${linea} ${p}` : p;
      if (linea && T.ancho(prueba, tam, peso) > ancho) { out.push(linea); linea = p; } else linea = prueba;
    }
    if (linea) out.push(linea);
    return out;
  }

  function soporte(tipo, alto) {
    const t = ['cuaderno', 'pizarra', 'afiche'].includes(tipo) ? tipo : 'afiche';
    let s = `<rect data-caja="si" x="8" y="${FY}" width="304" height="${T.n(alto - FY - 12)}" rx="${t === 'pizarra' ? 3 : 7}" fill="var(--card)" stroke="currentColor" stroke-width="${t === 'pizarra' ? 4 : 2}"/>`;
    if (t === 'cuaderno') for (let x = 40; x <= 280; x += 40) s += `<circle data-caja="si" cx="${x}" cy="${FY}" r="4" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
    if (t === 'pizarra') s += `<rect data-caja="si" x="110" y="${T.n(alto - 11)}" width="100" height="5" rx="2" fill="currentColor" fill-opacity="0.55"/>`;
    if (t === 'afiche') for (const x of [36, 256]) s += `<rect data-caja="si" x="${x}" y="8" width="28" height="11" rx="2" fill="currentColor" fill-opacity="0.28"/>`;
    return `<g data-objeto="${t}" data-prueba="si">${s}</g>`;
  }
  const titulo = d => (d.titulo ? T.rotulo(W / 2, 40, d.titulo, { ancla: 'middle', peso: 700, min: 14, max: 306 }) : '');
  function nota(d, corte, y) {
    const n = elige(d.nota, corte);
    return n ? `<g class="kit-aparece"${n.papel === 'seguro' ? ' data-marca="seguro"' : ''}>${T.rotulo(W / 2, y, n.t, { ancla: 'middle', peso: 600, color: col(n.papel), min: 14, max: 306 })}</g>` : '';
  }

  // ---------- Tabla ----------
  const AF = 30, AC = 26;
  function geoTabla(d) {
    const nf = Math.max((d.celdas || []).length, d.reserva || 0), nc = Math.max(1, (d.columnas || []).length, ...(d.celdas || [[]]).map(r => r.length));
    const cab = d.filas && d.filas.length ? Math.min(124, Math.max(44, ...d.filas.map(f => T.ancho(f, 16, 700) + 14))) : 0;
    const cw = Math.min(74, (288 - cab) / nc), xL = W / 2 - (cab + cw * nc) / 2, y0 = 50;
    const fin = y0 + AC + nf * AF;
    return { nf, nc, cab, cw, xL, y0, fin, alto: fin + (d.nota !== undefined ? 30 : 8) + PIE };
  }
  function tabla(d, corte) {
    const g = geoTabla(d), xC = g.xL + g.cab, xR = xC + g.cw * g.nc, filas = (d.celdas || []).length;
    let s = '', rej = '';
    const raya = (x1, y1, x2, y2, gr, op) => `<line x1="${T.n(x1)}" y1="${T.n(y1)}" x2="${T.n(x2)}" y2="${T.n(y2)}" stroke="currentColor" stroke-width="${gr}" stroke-opacity="${op}" stroke-linecap="round"/>`;
    rej += raya(g.xL, g.y0 + AC, xR, g.y0 + AC, 2, 0.8);
    for (let f = 1; f < filas; f++) rej += raya(g.xL, g.y0 + AC + f * AF, xR, g.y0 + AC + f * AF, d.total && f === filas - 1 ? 2 : 1, d.total && f === filas - 1 ? 0.8 : 0.35);
    if (g.cab) rej += raya(xC, g.y0, xC, g.y0 + AC + filas * AF, 1, 0.5);
    for (let c = 1; c < g.nc; c++) rej += raya(xC + c * g.cw, g.y0, xC + c * g.cw, g.y0 + AC + filas * AF, d.totalCol && c === g.nc - 1 ? 2 : 1, d.totalCol && c === g.nc - 1 ? 0.8 : 0.2);
    s += `<g class="kit-cuadricula">${rej}</g>`;
    (d.columnas || []).forEach((t, c) => { if (hay(t)) s += T.rotulo(xC + (c + 0.5) * g.cw, g.y0 + 19, t, { ancla: 'middle', peso: 700, tam: T.ancho(t, 16, 700) > g.cw - 10 ? 14 : 16, min: xC + c * g.cw + 2, max: xC + (c + 1) * g.cw - 2 }); });
    (d.filas || []).forEach((t, f) => { if (hay(t)) s += T.rotulo(g.xL + 5, g.y0 + AC + f * AF + 21, t, { peso: 700, min: g.xL + 2, max: xC - 2 }); });
    (d.celdas || []).forEach((r, f) => r.forEach((c0, c) => {
      const x = elige(c0, corte);
      if (!x) return;
      const X = xC + c * g.cw, Y = g.y0 + AC + f * AF;
      let u = '';
      if (x.resalto) u += `<rect data-caja="si" x="${T.n(X + 2)}" y="${T.n(Y + 2)}" width="${T.n(g.cw - 4)}" height="${AF - 4}" rx="4" fill="${T.color(col(x.papel))}" fill-opacity="0.14"/>`;
      u += T.rotulo(X + g.cw / 2, Y + 21, x.t, { ancla: 'middle', peso: 700, color: col(x.papel), tam: T.ancho(x.t, 16, 700) > g.cw - 6 ? 14 : 16, min: X + 2, max: X + g.cw - 2 });
      s += `<g class="kit-aparece"${x.papel === 'seguro' ? ' data-marca="seguro"' : ''}>${u}</g>`;
    }));
    return { s: s + nota(d, corte, g.fin + 22), alto: g.alto };
  }

  // ---------- Barras ----------
  const XA0 = 58, XB = 300, YT = 64, YB = 184;
  function barras(d, corte) {
    const min = d.min || 0, max = d.max, paso = d.paso || (max - min) / 4, bs = d.barras || [];
    // Con números anchos en el eje («1 200»), el eje se corre a la derecha para que el rótulo no toque el borde del soporte
    // (lector en frío, 10 dic: se comía el 1). Con los de siempre queda en XA.
    let ancho = 0; for (let v = min; v <= max + 1e-9; v += paso) ancho = Math.max(ancho, T.ancho(Kit.formatear(v, Number.isInteger(v) ? 0 : 1), 14));
    const XA = Math.max(XA0, Math.ceil(ancho) + 32);
    const Y = v => YB - (v - min) / (max - min) * (YB - YT);
    let s = '', eje = '';
    for (let v = min; v <= max + 1e-9; v += paso) {
      eje += `<line x1="${XA - 4}" y1="${T.n(Y(v))}" x2="${XA}" y2="${T.n(Y(v))}" stroke="currentColor" stroke-width="1"/>`;
      if (d.guias && v > min) eje += `<line data-caja="si" x1="${XA}" y1="${T.n(Y(v))}" x2="${XB}" y2="${T.n(Y(v))}" stroke="currentColor" stroke-width="1" stroke-opacity="0.28" stroke-dasharray="3 4"/>`;
      s += T.rotulo(XA - 10, Y(v) + 5, Kit.formatear(v, Number.isInteger(v) ? 0 : 1), { ancla: 'end', tam: 14, min: 12 });
    }
    if (min > 0) eje += `<path d="M${XA} ${YT - 6}L${XA} ${YB - 22}L${XA - 5} ${YB - 18}L${XA + 5} ${YB - 12}L${XA} ${YB - 8}L${XA} ${YB}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    else eje += `<line x1="${XA}" y1="${YT - 6}" x2="${XA}" y2="${YB}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    eje += `<line x1="${XA}" y1="${YB}" x2="${XB}" y2="${YB}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    const slot = (XB - XA) / Math.max(1, bs.length), bw = Math.min(46, slot * 0.62);
    bs.forEach((b, k) => {
      const cx = XA + slot * (k + 0.5);
      s += T.rotulo(cx, YB + 19, b.n, { ancla: 'middle', tam: T.ancho(b.n, 16, 600) > slot - 4 ? 14 : 16, peso: 600, min: XA + slot * k, max: XA + slot * (k + 1) });
      if (!ve(b, corte)) return;
      const c = T.color(col(b.papel)), tiene = b.v !== null && b.v !== undefined;
      let u = '';
      if (tiene) u += `<rect data-caja="si" x="${T.n(cx - bw / 2)}" y="${T.n(Y(b.v))}" width="${T.n(bw)}" height="${T.n(YB - Y(b.v))}" fill="${c}" fill-opacity="${b.papel ? 0.3 : 0.16}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;
      const rot = b.rot === true ? Kit.formatear(b.v, Number.isInteger(b.v) ? 0 : 1) : b.rot;
      if (hay(rot) && rot !== false) u += T.rotulo(cx, (tiene ? Y(b.v) : YB) - 7, rot, { ancla: 'middle', peso: 700, color: col(b.papel) });
      s += `<g class="kit-aparece"${b.papel === 'seguro' ? ' data-marca="seguro"' : ''}>${u}</g>`;
    });
    return { s: `<g class="kit-eje">${eje}</g>` + s + nota(d, corte, YB + 44), alto: YB + 26 + (d.nota !== undefined ? 26 : 0) + PIE };
  }

  // ---------- Sectores ----------
  const CX = 160, CY = 152;
  const rad = g => (g - 90) * Math.PI / 180;
  // Dónde va el rótulo de un sector: sobre el rayo de su mitad, lo más cerca posible sin tocar el círculo.
  function cajaRotulo(texto, medio, tam) {
    const a = rad(medio), ca = Math.cos(a), sa = Math.sin(a), w = T.ancho(texto, tam, 600);
    const ancla = ca > 0.2 ? 'start' : ca < -0.2 ? 'end' : 'middle';
    for (let r = R + 6; r < R + 110; r += 1) {
      // Si de costado no cabe, el rótulo se corre además hacia arriba o hacia abajo, del lado de su rayo.
      const x = CX + r * ca, y = CY + r * sa + tam * 0.3 + (sa >= 0 ? 1 : -1) * Math.max(0, r - (R + 30));
      let x0 = ancla === 'middle' ? x - w / 2 : ancla === 'end' ? x - w : x;
      x0 = Math.max(14, Math.min(306 - w, x0));
      const b = { x0, x1: x0 + w, y0: y - tam * 0.8, y1: y + tam * 0.25 };
      const dx = Math.max(b.x0 - CX, 0, CX - b.x1), dy = Math.max(b.y0 - CY, 0, CY - b.y1);
      if (Math.hypot(dx, dy) >= R + 4) return { x: x0, y, b };
    }
    return { x: 14, y: CY, b: null };
  }
  function geoSectores(d) {
    let desde = 0;
    return (d.partes || []).map(p => {
      const g = { p, de: desde, a: desde + p.g, medio: desde + p.g / 2 };
      desde += p.g;
      return g;
    });
  }
  const textoParte = p => (hay(p.rot) ? `${p.n}: ${p.rot}` : p.n);
  function sectores(d, corte) {
    let s = '', bordes = '';
    if (d.total) s += T.rotulo(W / 2, 60, d.total, { ancla: 'middle', tam: 14, min: 14, max: 306 });
    const pt = (g, r) => `${T.n(CX + r * Math.cos(rad(g)))} ${T.n(CY + r * Math.sin(rad(g)))}`;
    for (const g of geoSectores(d)) {
      const p = g.p, c = T.color(col(p.papel)), visto = ve(p, corte);
      const camino = p.g >= 359.99 ? `M${pt(0, R)}A${R} ${R} 0 1 1 ${pt(180, R)}A${R} ${R} 0 1 1 ${pt(0, R)}Z` : `M${CX} ${CY}L${pt(g.de, R)}A${R} ${R} 0 ${p.g > 180 ? 1 : 0} 1 ${pt(g.a, R)}Z`;
      bordes += `<path data-caja="si" d="${camino}" fill="${visto && p.papel ? c : 'currentColor'}" fill-opacity="${visto && p.papel ? 0.3 : 0.05}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
      if (!visto) continue;
      let u = '';
      if (p.arco && p.g < 359.99) u += `<path data-caja="si" d="M${pt(g.de, 20)}A20 20 0 ${p.g > 180 ? 1 : 0} 1 ${pt(g.a, 20)}" fill="none" stroke="${T.color('h')}" stroke-width="3" stroke-linecap="round"/>`;
      const txt = textoParte(p), tam = T.ancho(txt, 16, 600) > 78 ? 14 : 16, lugar = cajaRotulo(txt, g.medio, tam);
      u += `<text class="kit-txt" x="${T.n(lugar.x)}" y="${T.n(lugar.y)}" fill="${T.color(col(p.papel))}" font-size="${tam}" font-weight="600" style="font-variant-numeric:tabular-nums">${T.esc(txt)}</text>`;
      s += `<g class="kit-aparece"${p.papel === 'seguro' ? ' data-marca="seguro"' : ''}>${u}</g>`;
    }
    return { s: bordes + s + nota(d, corte, CY + R + 52), alto: CY + R + 34 + (d.nota !== undefined ? 26 : 0) + PIE };
  }

  // ---------- Tarjetas: la pregunta y sus datos I y II ----------
  function geoTarjetas(d) {
    const preg = renglones(d.pregunta || '', 280, 16, 700);
    let y = 26 + preg.length * 20 + 8;
    const infos = (d.infos || []).map(i => { const ls = renglones(i.t, 204, 14, 400), g = { i, ls, y, h: ls.length * 18 + 14 }; y += g.h + 8; return g; });
    const yCasos = y + 4, n = (d.casos || []).length;
    const fin = yCasos + n * 20;
    return { preg, infos, yCasos, fin, alto: fin + (d.nota !== undefined ? 28 : 4) + PIE };
  }
  function marca(cx, cy, m) {
    const c = T.color(col(m.papel));
    if (m.m === 'si') return `<path d="M${T.n(cx - 8)} ${T.n(cy)}L${T.n(cx - 2)} ${T.n(cy + 7)}L${T.n(cx + 9)} ${T.n(cy - 8)}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    return T.linea(cx - 7, cy - 7, cx + 7, cy + 7, { color: col(m.papel), grosor: 3 }) + T.linea(cx + 7, cy - 7, cx - 7, cy + 7, { color: col(m.papel), grosor: 3 });
  }
  function tarjetas(d, corte) {
    const g = geoTarjetas(d);
    let s = '';
    g.preg.forEach((l, k) => { s += T.rotulo(W / 2, 44 + k * 20, l, { ancla: 'middle', peso: 700, min: 14, max: 306 }); });
    for (const t of g.infos) {
      s += `<rect data-caja="si" x="16" y="${T.n(t.y)}" width="288" height="${T.n(t.h)}" rx="6" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.55" stroke-width="1"/>`;
      s += T.rotulo(26, t.y + 22, t.i.n, { peso: 700 });
      t.ls.forEach((l, k) => { s += T.rotulo(58, t.y + 21 + k * 18, l, { tam: 14, max: 268 }); });
      const m = elige(typeof t.i.marca === 'string' ? { m: t.i.marca } : t.i.marca, corte, 'm');
      if (m) s += `<g class="kit-aparece"${m.papel === 'seguro' ? ' data-marca="seguro"' : ''}>${marca(286, t.y + t.h / 2, m)}</g>`;
    }
    (d.casos || []).forEach((c0, k) => {
      const c = elige(c0, corte);
      if (c) s += `<g class="kit-aparece"${c.papel === 'seguro' ? ' data-marca="seguro"' : ''}>${T.rotulo(W / 2, g.yCasos + 15 + k * 20, c.t, { ancla: 'middle', tam: 14, peso: 600, color: col(c.papel), min: 14, max: 306 })}</g>`;
    });
    return { s: s + nota(d, corte, g.fin + 22), alto: g.alto };
  }

  const ESCENAS = { tabla, barras, sectores, tarjetas };
  function dibujar(d, e = {}) {
    const corte = e.corte || 0, r = (ESCENAS[d.escena] || tabla)(d, corte);
    return T.svg(W, r.alto, soporte(d.soporte, r.alto) + titulo(d) + r.s, { alt: alt(d) });
  }

  const ultimo = c => { const x = elige(c, 99); return x ? x.t : ''; };
  function alt(d) {
    const tit = d.titulo ? `«${d.titulo}»` : 'sin título';
    if (d.escena === 'barras') return `Gráfico de barras ${tit}, con el eje de ${d.min || 0} a ${d.max}: ${(d.barras || []).map(b => `${b.n}${b.v === null || b.v === undefined ? ', por hallar' : hay(b.rot) && b.rot !== true ? ` (${b.rot})` : ''}`).join('; ')}.`;
    if (d.escena === 'sectores') return `Gráfico de sectores ${tit}${d.total ? `, ${d.total}` : ''}: ${(d.partes || []).map(textoParte).join('; ')}.`;
    if (d.escena === 'tarjetas') return `Tarjetas con la pregunta «${d.pregunta || ''}» y sus datos: ${(d.infos || []).map(i => `${i.n}, ${i.t}`).join('; ')}.`;
    const filas = (d.celdas || []).map((r, f) => `${(d.filas || [])[f] || `fila ${f + 1}`}: ${r.map(ultimo).map(t => t || 'vacía').join(', ')}`);
    return `Tabla ${tit} con las columnas ${(d.columnas || []).join(', ')}. ${filas.join('; ')}.`;
  }

  return { id: 'rm-datos', dibujar, alt, PAPELES, constantes: { W, R, CX, CY, XA: XA0, XB, YT, YB }, geometria: { sectores: geoSectores, cajaRotulo, tabla: geoTabla, Y: (d, v) => YB - (v - (d.min || 0)) / (d.max - (d.min || 0)) * (YB - YT) } };
});
