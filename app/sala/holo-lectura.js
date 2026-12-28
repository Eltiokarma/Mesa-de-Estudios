/*
 * El taller de la lectura (docs/holograma.md, «Taller de la lectura»): pone el texto de Razonamiento verbal en un soporte de verdad.
 * Lee los datos y el estado de la pieza rv-soporte (y los de rv-definicion, que la usa) y arma el mural de corcho, la puerta, el
 * cartel colgado, el folleto, el cuaderno de espiral, el celular, la hoja de examen o el diccionario, con el texto pintado encima.
 * Sobre la repisa de abajo está parado aquello de lo que habla cada oración, con su mismo número: lo marcado sale adelante con su
 * color, lo que la frase deja fuera queda atrás. No quita nada de lo que mostraba la figura plana.
 *
 *   Holo.lectura(M, q, o).escena()   la escena, o null si la figura no es de aquí
 *   o.cosas: { o1: 'papa', B: 'queso' }  qué objeto acompaña a cada oración, hoja, fila, barra o alternativa (Holo.nombra) ·
 *            también [{ de: 'o1', cosa: 'papa', n: '1' }], para poner más de uno o cambiar el orden
 *   o.reglas: [[/papa/, 'papa'], …]  lo mismo, según el texto de cada una
 *   o.alto: alto de los objetos en unidades de la hoja (52)
 *
 * La hoja mide W de ancho; su letra va pintada (`pinta`): crece y se achica con el papel, así cada tira cae bajo sus palabras.
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { lectura: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ANCHOS = [336, 324, 312, 300, 288, 276, 264], REPISAS = [52, 38, 30, 0], META = 14.6, BASTA = 13.8, U = 0.02, TAM = 13.4, LH = 16.6, NUM = 15, PAD = 10, COL = ['i', 'o', 'f'];
  // Lo que ocupa cada letra de Archivo, en centésimas de su tamaño: con esto se parten los renglones y se ponen las tiras.
  const ANCHO = {}; for (const [w, s] of [[20, "'"], [22, 'ijl'], [28, 'ftíIÍ .,;:!/'], [34, 'r¡()-·'], [36, '"'], [40, '°'], [50, 'cksvxyzJ'], [56, 'abdeghnopquñáéóúüL0123456789?«»–_'], [58, '+=×<>'], [62, 'FTZ¿'], [66, 'ABEKPSVXYÁÉ'], [72, 'wCDHNRUÑÚ'], [78, 'GOQÓ'], [84, 'mM'], [88, '%'], [94, 'W'], [100, '—…→']]) for (const c of s) ANCHO[c] = w / 100;
  const largo = (t, tam = TAM, peso = 400) => { let w = 0; for (const c of String(t)) w += ANCHO[c] || 0.6; return w * tam * (peso > 500 ? 1.075 : 1); };
  function partir(t, w, tam = TAM, peso = 400) { const out = []; let r = ''; for (const p of String(t || '').replace(/(^| )(las|los|a|de) (?=\d)/g, '$1$2~').split(/[ \t\n]+/).filter(Boolean).map(v => v.replace(/^(las|los|a|de)~(?=\d)/, '$1 '))) { const z = r ? `${r} ${p}` : p; if (r && largo(z, tam, peso) > w) { out.push(r); r = p; } else r = z; } if (r) out.push(r); return out; }
  // Una oración en trozos: cada renglón guarda sus trozos, con el nombre de cada uno. Un trozo con reserva ocupa siempre lo mismo.
  function trozos(o, w, sinReserva) {
    const out = [], esp = largo(' ');  let r = null; const cabe = f => f.reserva && Math.max(largo(f.t, TAM, 700), largo(f.reserva, TAM, 700)) <= w * 0.9;
    for (const f of o.frags) { const peso = f.negrita ? 700 : 400; for (const p of cabe(f) ? [String(f.t)] : String(f.t).split(/\s+/).filter(Boolean)) {
      const a = Math.max(largo(p, TAM, peso), cabe(f) ? largo(f.reserva, TAM, peso) : 0), pegado = /^[.,;:!?)»]/.test(p); if (r && !pegado && r.w + esp + a > w) { out.push(r); r = null; } if (!r) r = { w: 0, tr: [] };
      const sep = r.tr.length && !pegado ? ' ' : '', u = r.tr[r.tr.length - 1]; if (u && u.f === f.id) u.t += sep + p; else r.tr.push({ f: f.id, t: p, pre: sep, negrita: !!f.negrita }); r.w += (sep ? esp : 0) + a; } }
    if (r) out.push(r);
    // Una reserva más larga que el renglón se parte como todo, y guarda los renglones que ocuparía.
    if (!sinReserva && o.frags.some(f => f.reserva && !cabe(f))) for (let n = trozos({ frags: o.frags.map(f => (f.reserva ? { ...f, t: f.reserva } : f)) }, w, true).length; out.length < n;) out.push({ w: 0, tr: null });
    return out;
  }

  // ---------- dónde va cada cosa ----------
  // Devuelve los papeles y sus renglones en unidades de la hoja, de arriba hacia abajo.
  const MARCO = { mural: [9, 9, 20], puerta: [16, 12, 22], cartel: [6, 8, 27], folleto: [10, 8, 20], cuaderno: [8, 8, 31], mensaje: [14, 12, 30], simulacro: [9, 8, 18], diccionario: [16, 10, 8] };
  function hojaDe(h, x, w, y0, aire = 0) {
    const it = [], tx = x + PAD, tw = w - 2 * PAD; let y = y0, cabe = true; const sube = (t, a) => { it.push({ t, x: tx, y: y + (a.lh || LH) / 2, w: tw, ...a }); y += a.lh || LH; };
    const firma = [h.de ? `De: ${h.de}` : '', h.para ? `Para: ${h.para}` : ''].filter(Boolean).join(' · ');
    if (h.titulo) { const una = firma && largo(h.titulo, 14.4, 700) + largo(firma, 11.6) + 14 < tw; for (const t of partir(h.titulo, tw, 14.4, 700)) sube(t, { tipo: 'titulo', tam: 14.4, peso: 700, lh: 17.6 }); if (una) it.push({ tipo: 'firma', t: firma, x: tx + tw, y: y - 8.2, tam: 11.6, ancla: 'der' }); else for (const t of partir(firma, tw, 11.8)) sube(t, { tipo: 'firma', tam: 11.8, lh: 14.6 }); y += 3; }
    else if (firma) { for (const t of partir(firma, tw, 11.8)) sube(t, { tipo: 'firma', tam: 11.8, lh: 14.6 }); y += 2; }
    (h.oraciones || []).forEach((s, i) => {
      const n = s.num !== undefined ? String(s.num) : `${i + 1}`, top = y, ls = s.frags ? trozos(s, tw - NUM - aire) : partir(s.lema ? `${s.lema}. ${s.t}` : s.t, tw - NUM - aire).map(t => ({ t }));
      ls.forEach((r, j) => { if (r.tr !== null) it.push({ tipo: 'linea', id: s.id, x: tx + NUM, y: y + LH / 2, tam: TAM, ...r, ...(s.lema && !j ? { lema: `${s.lema}.` } : {}) }); y += LH; });
      it.push({ tipo: 'tira', id: s.id, x: tx - 3, y: top - 1, w: tw + 6, h: y - top + 1.5, n, nx: tx + 4, ny: top + LH / 2 }); y += aire && ls.length < 2 ? 12 : 3.4;
    });
    if (h.tabla) { const b = h.tabla, n = (b.cols || []).length || 1, fil = b.filas || [], nat = Array.from({ length: n }, (_, j) => Math.max(largo((b.cols || [])[j] || '', 12.6, 700), ...fil.map(f => largo((f.celdas || [])[j] || '', TAM, j ? 400 : 600))) + (j ? 5 : 8)), suma = l => l.reduce((p, v) => p + v, 0), an = b.anchos && suma(b.anchos) <= tw && nat.every((v, j) => v <= b.anchos[j]) ? b.anchos : nat, s = suma(an), xs = an.reduce((p, v) => p.concat(p[p.length - 1] + v * Math.max(1, tw / s)), [tx]), hf = 18.4;
      // En una hoja angosta, el nombre de la fila baja a otro renglón: la letra no se achica.
      const n0 = f => String((f.celdas || [])[0] || ''), sobra = s - tw; if (sobra > 0) { const pal = Math.max(...fil.flatMap(f => n0(f).split(' ')).map(t => largo(t, TAM, 600))) + 8; if (an[0] - sobra >= pal) { an[0] -= sobra; for (let j = 1; j < xs.length; j++) xs[j] = tx + suma(an.slice(0, j)); } else cabe = false; } const dobla = f => (sobra > 0 ? partir(n0(f), an[0] - 7, TAM, 600) : [n0(f)]);
      y += 2; if (b.titulo) for (const t of partir(b.titulo, tw, 12.8, 700)) sube(t, { tipo: 'titulo', tam: 12.8, peso: 700, lh: 16.4 });
      (b.cols || []).forEach((t, j) => it.push({ tipo: 'cabeza', t, x: xs[j] + 3, y: y + 8.6, tam: 12.6, peso: 700 })); y += 17.4; it.push({ tipo: 'raya', x: tx, w: tw, y });
      fil.forEach((f, i) => { const D = dobla(f), h1 = hf + (D.length - 1) * 14.6; it.push({ tipo: 'tira', id: f.id, x: tx - 3, y: y + 1, w: tw + 6, h: h1 - 2, fila: true }); (f.celdas || []).forEach((t, j) => (j ? [String(t)] : D).forEach((u, m, U) => it.push({ tipo: 'celda', id: f.id, t: u, x: xs[j] + 3, y: y + h1 / 2 + (m - (U.length - 1) / 2) * 14.6, tam: TAM, peso: j ? 400 : 600 }))); y += h1; if (i < fil.length - 1) it.push({ tipo: 'raya', x: tx, w: tw, y, fina: true }); });
      if (b.nota) for (const t of partir(b.nota, tw, 11.8)) sube(t, { tipo: 'firma', tam: 11.8, lh: 15 }); y += 3; }
    if (h.barras) { const b = h.barras, I = b.items || [], nom = Math.max(...I.map(i => largo(i.t, 12.8, 600))) + 10, max = b.max || Math.max(1, ...I.map(i => i.v)), val = Math.max(...I.map(i => largo(`${i.v}${b.unidad || ''}`, 13.4, 700))) + 10, eje = b.eje && Number.isFinite(b.eje.min) && b.eje.min < max ? b.eje : null, min = eje ? eje.min : 0, L = tw - nom - val, hb = I.length > 3 ? 19 : 23;
      if (L < 84) cabe = false; y += 2; if (b.titulo) for (const t of partir(b.titulo, tw, 12.8, 700)) sube(t, { tipo: 'titulo', tam: 12.8, peso: 700, lh: 16.4 });
      I.forEach(i => { it.push({ tipo: 'barra', id: i.id, x: tx + nom, y: y + 2, h: hb - 5, w: L * Math.max(0, i.v - min) / (max - min), t: i.t, nx: tx, v: `${i.v}${b.unidad || ''}`, peso: 600 }); y += hb; });
      if (eje) { it.push({ tipo: 'eje', x: tx + nom, w: L, y: y + 1, min: `${min}${b.unidad || ''}`, max: `${max}${b.unidad || ''}`, corte: min > 0, h: I.length * hb }); y += 17; }
      if (b.nota) for (const t of partir(b.nota, tw, 11.8)) sube(t, { tipo: 'firma', tam: 11.8, lh: 15 }); y += 3; }
    return { it, y, cabe };   // cabe: si la tabla o las barras entran en ese ancho
  }
  // La entrada de una definición (rv-definicion): su palabra, la clase y los rasgos, cada uno en su casillero.
  function entradaDe(e, x, w, y0) { const it = [], tx = x + PAD, tw = w - 2 * PAD; let y = y0; it.push({ tipo: 'titulo', t: e.termino || '', x: tx, y: y + 9, tam: 15.4, peso: 700 }); if (e.rotulo) it.push({ tipo: 'firma', t: e.rotulo, x: tx + tw, y: y + 9, tam: 11.8, ancla: 'der' }); y += 20; for (const p of e.partes || []) { it.push({ tipo: 'pieza', id: p.id, t: p.papel || 'Rasgo', hueco: p.hueco || '?', casilla: !!p.casilla, x: tx, y, w: tw, h: 21 }); y += 24; } return { it, y: y + 1 }; }
  function disponer(d, aire, W = ANCHOS[0]) {
    const S = d.soporte && typeof d.soporte === 'object' ? d.soporte : d.hojas ? d : null, sop = S ? (MARCO[S.soporte] ? S.soporte : 'mural') : 'diccionario', [mx, my, cab] = MARCO[sop], pap = [], it = []; let y = cab, cabe = true;
    const x = sop === 'diccionario' ? 22 : mx, w = W - x - (sop === 'diccionario' ? 8 : mx);
    if (S && sop === 'simulacro') { const top = y; y += 5; const cb = 'Simulacro · Razonamiento verbal', pg = S.numero ? `Pregunta ${S.numero}` : '', una = largo(cb, 12.4, 700) + largo(pg, 11.8) + 10 < w - 2 * PAD; it.push({ tipo: 'titulo', t: cb, x: x + PAD, y: y + 8, tam: 12.4, peso: 700 }); if (pg) { if (!una) y += 14; it.push({ tipo: 'firma', t: pg, x: una ? x + w - PAD : x + PAD, y: y + 8, tam: 11.8, ancla: una ? 'der' : 'izq' }); } y += 18; it.push({ tipo: 'raya', x: x + PAD, w: w - 2 * PAD, y }); y += 4;
      for (const h of S.hojas) { const r = hojaDe(h, x, w, y, aire); it.push(...r.it); y = r.y + 1; cabe = cabe && r.cabe; } const tx = x + PAD, tw = w - 2 * PAD;
      if (S.pregunta) { y += 1; for (const t of partir(S.pregunta, tw, TAM, 700)) { it.push({ tipo: 'pregunta', t, x: tx, y: y + LH / 2, tam: TAM, peso: 700 }); y += LH; } y += 3; }
      const A = S.alternativas || [], dos = A.length > 2 && A.every(a => largo(a.t) < tw / 2 - 26), F = dos ? Math.ceil(A.length / 2) : A.length, y1 = y; let yy = y;
      A.forEach((a, i) => { const c = dos ? Math.floor(i / F) : 0, ax = tx + c * (tw / 2 + 2), ay = dos ? y1 + (i % F) * 20 : yy, ls = partir(a.t, (dos ? tw / 2 : tw) - 24); it.push({ tipo: 'tira', id: a.id, x: ax - 3, y: ay, w: (dos ? tw / 2 - 1 : tw + 6), h: ls.length * LH + 1.5, letra: a.id, nx: ax + 7, ny: ay + 0.7 + LH / 2 }); ls.forEach((t, j) => it.push({ tipo: 'linea', id: a.id, t, x: ax + 20, y: ay + 0.7 + (j + 0.5) * LH, tam: TAM })); yy = ay + ls.length * LH + 4; y = Math.max(y, yy); });
      y += 3; pap.push({ x, y: top, w, h: y - top }); y += my; }
    else if (S) { const H = S.hojas || []; H.forEach((h, k) => { const chica = h.chica && sop === 'mural', px = chica ? x + 34 : x, pw = chica ? w - 34 : w, top = y, r = hojaDe(h, px, pw, y + 6, aire); it.push(...r.it); cabe = cabe && r.cabe; y = r.y + 3; pap.push({ x: px, y: top, w: pw, h: y - top, id: h.id, k, banda: sop === 'cartel' && h.titulo ? partir(h.titulo, pw - 20, 14.4, 700).length * 17.6 + 8 : 0 }); y += k < H.length - 1 ? 9 : 0; }); y += my; }
    const fin = y, extra = [];
    if (d.entrada) { const top = S ? y + 8 : 8, r = entradaDe(d.entrada, 22, W - 30, top + 6); it.push(...r.it); y = r.y + 4; extra.push({ x: 22, y: top, w: W - 30, h: y - top, ficha: true }); if (!S) pap.push(extra.pop()); y += 4; }
    if (d.casos) { const top = y + 4, r = hojaDe({ tabla: { titulo: d.casos.titulo, cols: d.casos.cols, filas: d.casos.filas } }, 3, W - 6, top + 3); cabe = cabe && r.cabe; r.it.forEach(z => { if (z.id !== undefined) z.caso = true; }); it.push(...r.it, { tipo: 'sello', x: 3 + PAD, y: r.y + 8, tam: 13.4 }); y = r.y + 20; extra.push({ x: 3, y: top, w: W - 6, h: y - top }); }
    if (S && S.frase) { const et = `${S.frase.etiqueta || 'Frase'}:`, a = largo(et, TAM, 700) + 6, ls = partir(`«${S.frase.t}»`, W - 36 - a), top = y + 7; it.push({ tipo: 'tira', id: 'frase', x: 12, y: top + 3, w: W - 24, h: ls.length * LH + 3 }, { tipo: 'linea', id: 'frase', et: true, t: et, x: 18, y: top + 4.5 + LH / 2, tam: TAM, peso: 700 }, ...ls.map((t, j) => ({ tipo: 'linea', id: 'frase', t, x: 18 + a, y: top + 4.5 + (j + 0.5) * LH, tam: TAM }))); y = top + ls.length * LH + 9; extra.push({ x: 8, y: top, w: W - 16, h: y - top, frase: true }); }
    return { S, sop, pap, extra, it, fin, alto: y + 1, cab, cabe };
  }

  const cajaDe = (W, H) => [W / 2 * U + 0.06, 0.76, H * U + 0.06];
  return Object.assign(function (M, q, o = {}) {
    const O = M.cosas, d = q.datos || {}, est = q.estado || {};
    function escena() {
      if (!d.hojas && !(d.soporte && d.soporte.hojas) && !d.entrada) return null;
      const { W, h0, gradas, L } = elegir(), e = est.soporte && typeof est.soporte === 'object' ? { ...est.soporte } : est, propio = est.soporte ? est : d.entrada || d.casos ? est : {}, mk = { ...(e.marcas || {}) }, en = n => new Set([...(e[n] || []), ...(propio !== e ? propio[n] || [] : [])]), ten = en('tenue'), tac = en('tachar'), tap = en('tapar'), sen = en('senal'); Object.assign(mk, propio.filas || {});
      const c = id => (COL.includes(mk[id]) ? mk[id] : null), cae = id => tac.has(id), flojo = id => ten.has(id) || cae(id);
      // ---------- los objetos de la repisa ----------
      const cosas = h0 ? lasCosas(L) : [], hay = cosas.length > 0, { hc, paso1, base } = repisa(hay, h0, gradas), H = L.alto + base, F = (x, y, h = 0) => [(x - W / 2) * U, -h, (H - y) * U], hu = v => v * U;
      const out = [], hojas = [], act = (n, l) => out.push([n, l.flat(3).filter(Boolean)]);
      const placa = (k, x, y, w, h, f0, f1, mat, a) => O.caja(k, (x - W / 2) * U, -f1, (H - y - h) * U, (x + w - W / 2) * U, -f0, (H - y) * U, mat, a);
      const lam = (k, x, y, w, h, f, col, a = {}) => M.lamina(k, [F(x, y, f), F(x + w, y, f), F(x + w, y + h, f), F(x, y + h, f)], col, { a: 0.3, a0: 0.3, borde: 0, sinSombra: true, atras: 1, ...a });
      const letra = (k, x, y, partes, a = {}) => M.l(k, F(x, y, a.f || 0.1), partes, { tam: TAM, ancla: 'izq', peso: 500, clavada: true, atras: 1, ...a, pinta: (a.tam || TAM) * U });
      const raya = (k, pts, mat, a = {}) => O.raya(k, pts, mat, { g: 1.4, halo: 0, sinSombra: true, atras: 1, ...a });

      // ---------- el soporte ----------
      act('el soporte', soporte());
      function soporte() {
        const s = L.sop, y1 = L.fin, w = W, P = L.pap, l = [], at = { atras: 6 };
        if (!L.S) l.push(...libro(P[0]));
        else if (s === 'mural') { l.push(placa('co', 5, 5, w - 10, y1 - 8, -0.06, 0, 'yute', { atras: 7 })); for (const [i, r] of [[0, [0, 0, w, 16]], [1, [0, y1 - 6, w, 7]], [2, [0, 0, 6, y1]], [3, [w - 6, 0, 6, y1]]]) l.push(placa(`mr${i}`, ...r, -0.08, 0.06, 'madera', { atras: 5 })); }
        else if (s === 'puerta') { l.push(placa('pu', 6, 0, w - 12, y1 + 2, -0.12, 0, 'madera', { atras: 7 }), ...[[-1, 0], [1, 1]].map(([z, i]) => placa(`pj${i}`, z < 0 ? 0 : w - 8, -2, 8, y1 + 4, -0.14, 0.05, 'tabla', { atras: 6 })), placa('pd', 0, -4, w, 7, -0.14, 0.05, 'tabla', { atras: 5.5 }), M.esfera('pm', F(w - 13, y1 * 0.56, 0.12), 0.085, undefined, { m: 'bronce', atras: 1 })); }
        else if (s === 'cartel') { l.push(...[-1, 1].map((z, i) => raya(`cs${i}`, [F(w / 2 + z * 40, 12, 0.04), F(w / 2 + z * 110, L.cab + 1, 0.04)], 'yute', { g: 2.8, atras: 5 })), placa('cb', 2, L.cab - 5, w - 4, y1 - L.cab + 6, -0.1, 0, 'tabla', { atras: 7 })); }
        else if (s === 'folleto') l.push(placa('fo', 5, L.cab - 5, w - 6, y1 - L.cab + 2, -0.05, -0.02, 'cartulina', { atras: 7 }));
        else if (s === 'cuaderno') { l.push(placa('cu', 3, L.cab - 10, w - 6, y1 - L.cab + 9, -0.09, 0, 'teja', { atras: 7 })); for (let i = 0; i < 17; i++) { const x = 18 + i * (w - 36) / 16; l.push(O.raya(`cr${i}`, [F(x, L.cab - 1, 0.07), F(x, L.cab - 9, 0.13), F(x, L.cab - 13, 0.02), F(x, L.cab - 8, -0.1)], 'acero', { g: 2.4, halo: 0, sinSombra: true, atras: 1 })); } }
        else if (s === 'mensaje') { const g = (k, x, y, a, h, r, f0, f1, mat, ex) => { const p = []; for (const [cx, cy, t] of [[x + a - r, y + r, 0], [x + r, y + r, 90], [x + r, y + h - r, 180], [x + a - r, y + h - r, 270]]) for (let i = 0; i <= 4; i++) { const z = (t + i * 22.5) * Math.PI / 180; p.push([(cx + r * Math.cos(z) - w / 2) * U, (H - cy + r * Math.sin(z)) * U]); } return M.perfil(k, p, -f1, -f0, undefined, { m: mat, ...ex }); }; l.push(g('ce', 1, 0, w - 2, y1 + 2, 17, -0.14, 0, 'noche', { atras: 7 }), g('cp', 6, 5, w - 12, y1 - 8, 13, 0, 0.02, 'losa', { atras: 6 }), placa('cg', 7, 8, w - 14, 19, 0.02, 0.035, 'sulfato', { atras: 5.5, sinFilo: true }), M.esfera('ca', F(22, 17.5, 0.05), 0.13, undefined, { m: 'piel', atras: 1, sinSombra: true })); }
        else if (s === 'simulacro') l.push(placa('ex', 2, L.cab - 12, w - 4, y1 - L.cab + 13, -0.08, 0, 'madera', { atras: 7 }), placa('eg', w / 2 - 34, L.cab - 16, 68, 13, 0, 0.12, 'acero', { atras: 1.5 }), placa('eh', w / 2 - 12, L.cab - 20, 24, 6, 0, 0.09, 'acero', { atras: 2 }));
        else if (s === 'diccionario') l.push(...libro(P[0]));
        // El lugar, en su letrero.
        const lug = L.S && L.S.lugar; if (lug) { if (s === 'mensaje') l.push(letra('lug', 34, 17.5, lug, { tam: 13, peso: 700, f: 0.05 })); else if (s !== 'simulacro' && s !== 'diccionario') { const a = Math.min(w - 40, largo(lug, 12.4, 700)) + 16, cx = s === 'cuaderno' || s === 'folleto' ? a / 2 + 4 : w / 2, yy = s === 'puerta' ? 2 : s === 'mural' ? 0 : -2; l.push(placa('lp', cx - a / 2, yy, a, 16, 0.05, 0.1, 'papel', { atras: 1.5 }), letra('lug', cx, yy + 8.2, lug, { tam: 12.4, peso: 700, ancla: undefined, f: 0.12 })); } else if (s === 'diccionario') l.push(letra('lug', W - 14, 4, lug, { tam: 10.5, peso: 600, ancla: 'der', f: 0.05 })); }
        return l;
      }
      function libro(p) { const n = 3; return [placa('lb', p.x - 16, p.y - 4, p.w + 22, p.h + 8, -0.26, -0.2, 'teja', { atras: 8 }), placa('lh', p.x - 6, p.y - 1, p.w + 8, p.h + 3, -0.2, 0, 'hoja' in M ? 'papel' : 'papel', { atras: 7 }), placa('ll', p.x - 17, p.y - 4, 11, p.h + 8, -0.26, 0.04, 'teja', { atras: 6 }), ...Array.from({ length: n }, (_, i) => placa(`lu${i}`, p.x + p.w - 1, p.y + 10 + i * 26, 7, 15, -0.14, 0.02, ['sulfato', 'azufre', 'hoja'][i], { atras: 5 }))]; }

      // ---------- los papeles y su letra ----------
      const pega = L.sop, f0 = 0.035;
      L.pap.forEach((p, i) => { const l = [placa(`pa${i}`, p.x, p.y, p.w, p.h, 0, f0, p.ficha ? 'papel' : 'papel', { atras: 5 })];
        if (p.banda) l.push(placa(`pb${i}`, p.x, p.y, p.w, p.banda, f0, f0 + 0.015, 'queso', { atras: 4.6, sinFilo: true }));
        if (pega === 'mural') l.push(M.esfera(`ch${i}`, F(p.x + p.w / 2, p.y + 1, 0.09), 0.065, undefined, { m: 'teja', atras: 0.5 }));
        if (pega === 'puerta') l.push(...[0, 1].map(z => O.cara(`ci${i}${z}`, (z ? [[-15, -5], [14, 4], [11, 12], [-18, 3]] : [[-14, 4], [15, -5], [18, 3], [-11, 12]]).map(([a, b]) => F(p.x + (z ? p.w - 10 : 10) + a, p.y + b, 0.05)), 'queso', { a: 0.75, a0: 0.75, atras: 1.4, sinSombra: true })));
        if (pega === 'cuaderno') { const g = []; for (let y = p.y + 12; y < p.y + p.h - 3; y += 12) g.push(raya(`gh${i}${y | 0}`, [F(p.x + 2, y, f0 + 0.002), F(p.x + p.w - 2, y, f0 + 0.002)], 'sulfato', { g: 0.7, a: 0.35, atras: 4.5 })); for (let x = p.x + 12; x < p.x + p.w - 3; x += 12) g.push(raya(`gv${i}${x | 0}`, [F(x, p.y + 2, f0 + 0.002), F(x, p.y + p.h - 2, f0 + 0.002)], 'sulfato', { g: 0.7, a: 0.35, atras: 4.5 })); l.push(...g); }
        hojas.push(l); });
      L.extra.forEach((p, i) => hojas.push([...(p.ficha ? libro(p) : [placa(`xb${i}`, p.x - 3, p.y - 2, p.w + 6, p.h + 5, -0.07, 0, p.frase ? 'carton' : 'madera', { atras: 7 })]), placa(`xp${i}`, p.x, p.y, p.w, p.h, 0, f0, 'cartulina', { atras: 5 }), p.frase && M.esfera(`xc${i}`, F(p.x + p.w / 2, p.y, 0.08), 0.06, undefined, { m: 'teja', atras: 0.5 })]));
      act('el papel', hojas);
      const FILA = new Set(L.it.filter(z => z.fila).map(z => z.id)), salto = id => (c(id) ? (FILA.has(id) ? 0.06 : 0.13) : flojo(id) ? 0.005 : 0.03), GRUPO = {}, mete = (id, ...l) => { (GRUPO[id] = GRUPO[id] || []).push(...l); };
      L.it.forEach((z, i) => {
        const id = z.id, k = `i${i}`, col = id !== undefined && c(id), f = f0 + (id !== undefined ? salto(id) : 0) + 0.02, op = flojo(id) ? 0.6 : 1, g = id === undefined ? '·' : id;
        if (z.tipo === 'raya') return mete('·', raya(k, [F(z.x, z.y, f0 + 0.01), F(z.x + z.w, z.y, f0 + 0.01)], z.fina ? 'losa' : 'noche', { g: z.fina ? 0.9 : 1.6 }));
        if (z.tipo === 'tira') {   // el renglón entero: sale del papel cuando está marcado
          const real = z.letra || z.n !== undefined || z.fila || id === 'frase'; if (!real) return; const s = salto(id);
          if (col) mete(g, placa(`${k}p`, z.x, z.y, z.w, z.h, f0, f0 + s, 'papel', { atras: 3 }), lam(`${k}l`, z.x, z.y, z.w, z.h, f0 + s + 0.004, col, { a: 0.26, a0: 0.26, atras: 2.8 }), placa(`${k}b`, z.x - 2.5, z.y, 3.2, z.h, f0, f0 + s + 0.02, undefined, { c: col, m: undefined, atras: 2.6 }));
          if (sen.has(id)) mete(g, raya(`${k}s`, [[z.nx - 7, z.ny - 8], [z.nx + 7, z.ny - 8], [z.nx + 7, z.ny + 7.4], [z.nx - 7, z.ny + 7.4], [z.nx - 7, z.ny - 8]].map(p => F(p[0], p[1], f)), 'noche', { g: 2 }));
          if (z.letra) mete(g, O.pon(`${k}o`, [0, 0, 0], [M.lamina('d', Array.from({ length: 20 }, (_, j) => F(z.nx + 7.4 * Math.cos(j * Math.PI / 10), z.ny + 7.4 * Math.sin(j * Math.PI / 10), f)), col || undefined, { ...(col ? {} : { m: 'losa' }), a: 0.85, a0: 0.85, borde: 0.6, sinSombra: true, atras: 1.5, toca: id })]), letra(`${k}n`, z.nx, z.ny + 0.3, z.letra, { tam: 11.4, peso: 700, ancla: undefined, op, f }));
          else if (z.n) mete(g, letra(`${k}n`, z.nx, z.ny, z.n, { tam: 12.4, peso: 700, ancla: undefined, op, f }));
          if (tap.has(id)) mete(g, placa(`${k}t`, z.x + (z.n || z.letra ? 18 : id === 'frase' ? largo(`${(L.S.frase || {}).etiqueta || 'Frase'}:`, TAM, 700) + 10 : 2), z.y + 1.5, z.w - (z.n || z.letra ? 20 : id === 'frase' ? largo(`${(L.S.frase || {}).etiqueta || 'Frase'}:`, TAM, 700) + 13 : 4), z.h - 3, f0, f + 0.03, 'carton', { atras: 1.2 }));
          return;
        }
        if (z.tipo === 'barra') { const cc = col; mete(g, letra(`${k}n`, z.nx, z.y + z.h / 2, z.t, { tam: 12.8, peso: 600, op, f: f0 + 0.02 }), z.w > 0.5 && placa(`${k}b`, z.x, z.y, z.w, z.h, f0, 0.3, cc ? undefined : 'sulfato', { ...(cc ? { c: cc, m: undefined } : {}), op: flojo(id) ? 0.45 : 1, atras: 2 }), letra(`${k}v`, z.x + z.w + 6, z.y + z.h / 2, z.v, { tam: 13.4, peso: 700, op, f: 0.1 })); return; }
        if (z.tipo === 'eje') { mete('·', raya(k, [F(z.x, z.y - z.h, f0 + 0.01), F(z.x, z.y, f0 + 0.01), ...(z.corte ? [F(z.x + 5, z.y, f0 + 0.01), F(z.x + 8, z.y - 4, f0 + 0.01), F(z.x + 11, z.y + 4, f0 + 0.01), F(z.x + 14, z.y, f0 + 0.01)] : []), F(z.x + z.w, z.y, f0 + 0.01)], 'noche', { g: 1.8 }), letra(`${k}a`, z.x, z.y + 9, z.min, { tam: 12, peso: 700, ancla: undefined }), letra(`${k}z`, z.x + z.w, z.y + 9, z.max, { tam: 12, peso: 700, ancla: undefined })); return; }
        if (z.tipo === 'pieza') { const t = (est.partes || {})[id], si = typeof t === 'string' && t.trim(), cc = est.color === 'f' ? 'f' : 'o', x = z.x + 48, w = z.w - 48, u = si ? 0.12 : 0.012; mete(g, letra(`${k}r`, z.x, z.y + z.h / 2, z.t, { tam: 12.2, peso: 700, op: 0.85 }), si ? [placa(`${k}p`, x, z.y, w, z.h, f0, f0 + u, 'papel', { atras: 3 }), lam(`${k}l`, x, z.y, w, z.h, f0 + u + 0.004, cc, { a: 0.26, a0: 0.26, atras: 2.8 }), placa(`${k}b`, x - 2.5, z.y, 3.2, z.h, f0, f0 + u + 0.02, undefined, { c: cc, m: undefined, atras: 2.6 })] : raya(`${k}h`, [[x, z.y + 1], [x + w, z.y + 1], [x + w, z.y + z.h - 1], [x, z.y + z.h - 1], [x, z.y + 1]].map(p => F(p[0], p[1], f0 + 0.01)), 'noche', { g: 1.2, guion: [4, 4], a: 0.6 }),
          z.casilla && [placa(`${k}c`, x + 7, z.y + 4.5, 12, 12, f0 + u, f0 + u + 0.03, si ? 'noche' : 'losa', { atras: 1.6, toca: id }), si && raya(`${k}k`, [F(x + 9.5, z.y + 10.5, f0 + u + 0.04), F(x + 12, z.y + 13.4, f0 + u + 0.04), F(x + 16.6, z.y + 7, f0 + u + 0.04)], 'papel', { g: 2.2, atras: 0.8 })], letra(`${k}t`, x + (z.casilla ? 25 : 8), z.y + z.h / 2, si ? t : z.hueco, { tam: 13.2, peso: si ? 700 : 500, op: si ? 1 : 0.65, f: f0 + u + 0.02 })); return; }
        if (z.tipo === 'sello') { const s = est.sello; if (s && s.t) mete('·', letra(k, z.x, z.y, [{ t: s.t, c: COL.includes(s.c) ? s.c : undefined }], { peso: 700 })); return; }
        if (id !== undefined && tap.has(id) && z.tipo === 'linea' && !z.et) return;
        if (z.tr) return mete(g, letra(k, z.x, z.y, z.tr.map(t => { const cc = c(t.f), tt = cae(t.f); return { t: t.pre + t.t, pre: t.pre.length, ...(cc ? { marca: cc } : {}), ...(tt ? { tacha: true } : {}), ...(tt || ten.has(t.f) ? { op: 0.6 } : {}), ...(t.negrita ? { peso: 700 } : {}) }; }), { op, f }));
        const fondo = e.fondo || id === 'frase', p = z.lema && z.t.startsWith(z.lema) ? [{ t: z.lema, peso: 700 }, { t: z.t.slice(z.lema.length) }] : [{ t: z.t }]; if (col && !fondo && z.tipo === 'linea') p.forEach(r => { r.marca = col; r.solo = 'raya'; }); if (cae(id) && !z.et) p.forEach(r => { r.tacha = true; });
        mete(g, letra(k, z.x, z.y, p, { tam: z.tam, peso: z.peso || 500, ancla: z.ancla || 'izq', op: z.tipo === 'firma' ? 0.8 : op, f }));
      });
      act('las letras', GRUPO['·'] || []); const nom = id => { const z = L.it.find(t => t.id === id && t.tipo === 'tira'); return id === 'frase' ? 'la frase' : z && z.letra ? `la alternativa ${z.letra}` : z && z.n ? `la oración ${z.n}` : `el renglón ${id}`; };
      const usa = new Set(); Object.keys(GRUPO).filter(k => k !== '·').forEach(id => { let n = nom(id); while (usa.has(n)) n += '′'; usa.add(n); act(n, GRUPO[id]); });

      // ---------- la repisa ----------
      if (hay) {
        // Si no caben de buen tamaño en una fila, van en dos gradas: las primeras arriba.
        const n = cosas.length, n1 = gradas > 1 ? Math.ceil(n / 2) : n;
        act('la repisa', [O.caja('rep', -W / 2 * U - 0.06, -0.76, 0, W / 2 * U + 0.06, 0.3, hu(16), 'madera', { atras: 0.02 }), gradas > 1 && O.caja('re2', -W / 2 * U - 0.06, -0.08, 0, W / 2 * U + 0.06, 0.42, hu(16 + paso1), 'madera', { atras: 0.6 })]);
        cosas.forEach((a, i) => { const alta = gradas > 1 && i < n1, m = gradas > 1 ? (alta ? n1 : n - n1) : n, j = alta || gradas === 1 ? i : i - n1, zt = hu(16 + (alta ? paso1 : 0)), yo = alta ? 0.24 : gradas > 1 ? -0.3 : -0.16, yn = alta ? -0.1 : -0.78, baja = alta ? 10.5 : 7.5, C = M.nombra(a.cosa), F2 = cosas.slice(gradas > 1 && !alta ? n1 : 0, gradas > 1 && alta ? n1 : n).map(z => anchoDe(z) + 0.25), tot = F2.reduce((p, v) => p + v, 0), util = Math.min(W - 12, tot * hc * 1.5), k = util / tot, x0 = F2.slice(0, j).reduce((p, v) => p + v, 0), an = hu(F2[j] * k) * 0.94, x = hu(-util / 2 + (x0 + F2[j] / 2) * k);
          const guardado = a.guardado, col = guardado ? null : c(a.de), fl = flojo(a.de) || tap.has(a.de), esc = Math.min(hu(hc) * (a.tam || 1), an / C.w); let l = O.pon(`c${i}`, [x, yo, zt + (col ? 0.05 : 0)], (guardado ? M.nombra('sorpresa') : C).hace(guardado ? Math.min(hu(hc) * 0.8, hu(Math.min(...F2) * k) * 0.94 / M.nombra('sorpresa').w) : esc)); if (fl) l = l.map(b => ({ ...b, op: 0.4 }));
          act(guardado ? `la caja ${i + 1}` : `${a.cosa} ${i + 1}`, [...l.map(b => ({ ...b, atras: (b.atras || 0) - (alta ? 0.5 : 2) })), col && M.b(`c${i}d`, x - Math.min(an * 0.52, esc * C.w * 0.56), yo - (alta ? 0.18 : 0.42), zt, x + Math.min(an * 0.52, esc * C.w * 0.56), yo + 0.2, zt + 0.05, col, { atras: alta ? 0.1 : -1 }), a.n && M.l(`c${i}n`, [x, yn, zt - hu(baja)], [{ t: String(a.n), c: col || undefined }], { tam: 12.4, pinta: 12.4 * U, peso: 700, clavada: true, op: fl ? 0.55 : 1 })]); });
      }
      if (hay) act('las patas', [placa('pt', W / 2 - 60, L.alto - 4, 120, base - 10, -0.2, -0.12, 'tabla', { atras: 9 })]);

      const toq = (d.soporte && d.soporte.toques) || d.toques || {}, asas = losAsas(L, F, W); if (asas.length) act('el asa', asas);
      const toque = Object.keys(toq).length ? (id, v) => { const k = toq[id], t = (q.controles || []).find(z => z.id === k); if (!t) return null; const op = t.opciones ? t.opciones.map(z => (z && z.valor !== undefined ? z.valor : z)) : [t.min, t.max]; return { [k]: op[(op.indexOf(v[k]) + 1) % op.length] }; } : undefined;
      const mira = q.momento === 'mira' || q.real; return { ...M.actos(out.filter(p => p[1].length)), vuelca: 0.1, giro: 0, aire: 4, dura: mira ? 900 : 420, toque, lee: TAM * U, repisa: hay ? h0 : -h0, ancho0: W, caja: cajaDe(W, H), ancho: W / 2 * U, alto: H * U };
    }
    // Leer es la lección: manda la letra. Se prueban hojas de distinto ancho (una más angosta da letra más grande y más renglones) y
    // repisas de distinto alto, y queda la repisa más grande que deja la letra en su meta. Si ninguna llega, gana la letra: el objeto
    // cede su sitio. `q.mide` dice cuántos px mide una unidad de la escena en esta pantalla (holo-sala.js). Solo mira los datos, no
    // las marcas: la hoja no cambia de ancho mientras se juega.
    function elegir() {
      const aire = q.momento === 'juega' && (q.arrastres || []).length ? 22 : 0, mide = q.mide || (([w, , h]) => Math.min(164 / w, 372 / h)); let mejor = null;
      const Ls = ANCHOS.map(W => [W, disponer(d, aire, W)]).filter(([, L], i) => !i || L.cabe), cosas = lasCosas(Ls[0][1]);
      for (const h0 of cosas.length ? REPISAS : [0]) { let u = null; const pide = cosas.reduce((t, a) => t + M.nombra(a.cosa).w * h0 + 8, 0);
        for (const [W, L] of Ls) for (const gradas of h0 > 40 && cosas.length > 3 && pide > W * 1.45 ? [2, 1] : [1]) { const px = Math.min(META + 1.4, mide(cajaDe(W, L.alto + repisa(h0 > 0, h0, gradas).base)) * TAM * U); if (!u || px > u.px + 0.05 && !(u.px >= META && u.gradas > gradas)) u = { W, L, h0, gradas, px }; }
        if (!mejor || (h0 || mejor.px < BASTA) && u.px > mejor.px + 0.35) mejor = u; if (mejor.px >= META) break; }
      return mejor;
    }
    function repisa(hay, h0, gradas) { const hc = hay ? (gradas > 1 ? h0 * 0.82 : h0) : 0, paso1 = hc + 12; return { hc, paso1, base: hay ? hc + 24 + (gradas - 1) * (paso1 + 7) : 10 }; }
    // Qué se para en la repisa: lo que la escena de la unidad nombra, en el orden del texto.
    function lasCosas(L) { let C = typeof o.cosas === 'function' ? o.cosas(q, L.S || {}) : o.reglas ? segun(L) : o.cosas; if (!C) return []; if (!Array.isArray(C)) C = Object.entries(C).map(([de, cosa]) => ({ de, cosa })); return C.filter(a => a && a.cosa && M.nombra && M.nombra(a.cosa)).map(a => { const z = L.it.find(t => t.id === a.de && t.tipo === 'tira'); return { ...a, fila: !!(z && z.fila), n: a.n !== undefined ? a.n : z ? z.letra || z.n || '' : '' }; }).filter((a, i, T) => a.fila || a.n && a.n !== '–' || T.findIndex(b => b.cosa === a.cosa) === i).map((a, i) => ({ ...a, espera: espera(i), guardado: oculto(a, i) })); }   // sin número, un objeto repetido no dice nada nuevo
    // Un objeto que daría la respuesta espera en su caja cerrada hasta que el alumno conteste (`o.guarda`, por momento): `deja` son los
    // primeros que se ven siempre (el par base, la oración de partida) y `ve`, las marcas que en su oración dicen que ya la acertó.
    // Con la misión cumplida, o ya revelada la predicción, se abren todas.
    function espera(i) { const g = (o.guarda || {})[q.momento]; return !!g && i >= (g.deja || 0); }
    const anchoDe = a => Math.max(M.nombra(a.cosa).w, a.espera ? 0.8 : 0);   // el sitio no cambia al abrirse la caja
    function oculto(a, i) {
      const g = (o.guarda || {})[q.momento]; if (!espera(i) || q.real || q.logrado) return false; if (!g.ve) return true;
      const E = est.soporte && typeof est.soporte === 'object' ? est.soporte : est, mk = E.marcas || {}, S = d.soporte && d.soporte.hojas ? d.soporte : d, s = (S.hojas || []).flatMap(h => h.oraciones || []).find(z => z.id === a.de);
      return ![a.de, ...((s && s.frags) || []).map(f => f.id)].some(id => id !== undefined && mk[id] && g.ve.includes(mk[id]));
    }
    // Por reglas: de cada oración, fila, barra o alternativa, el primer objeto cuya regla calza con su texto. La frase calza con «Frase: …». Con una tabla de casos, la repisa es de los casos.
    function segun(L) {
      const T = [], S = L.S || {}; (S.hojas || []).forEach(h => { (d.casos ? [] : h.oraciones || []).forEach(s => T.push([s.id, s.lema ? `${s.lema}: ${s.t}` : s.t])); ((h.tabla || {}).filas || []).forEach(f => T.push([f.id, (f.celdas || [])[0]])); ((h.barras || {}).items || []).forEach(b => T.push([b.id, b.t])); }); (S.alternativas || []).forEach(a => T.push([a.id, a.t])); if (S.frase) T.push(['frase', `Frase: ${S.frase.t}`]); ((d.casos || {}).filas || []).forEach(f => T.push([f.id, (f.celdas || [])[0]]));
      return T.map(([de, t]) => { const r = o.reglas.find(z => (de !== 'frase' || /^Frase/.test(z[0].source)) && z[0].test(String(t))); return r && { de, cosa: r[1] }; }).filter(Boolean);
    }
    // Las manijas de la figura plana, puestas en el mismo renglón de esta hoja. El dedo se mueve en las medidas de la hoja plana.
    function losAsas(L, F, W) {
      if (q.momento !== 'juega' || !q.arrastres || !q.valores || !L.S) return []; const P = Kit_('rv-soporte'); if (!P) return []; const A = P.disponer(L.S), pos = (I, t) => I.filter(z => z.tipo === t && z.id !== undefined), pl = [...pos(A.items, 'num'), ...pos(A.items, 'letra')], mi = pos(L.it, 'tira').filter(z => z.ny !== undefined), par = pl.map(a => { const m = mi.find(z => z.id === a.id); return m && { a: a.y - 5, b: m.ny, x: m.nx }; }).filter(Boolean); if (!par.length) return [];
      const a0 = par[0], a1 = par[par.length - 1], sy = par.length > 1 ? (a1.b - a0.b) / (a1.a - a0.a) : 0.8;
      return q.arrastres.map(r => { let p; try { p = r.donde(q.valores); } catch { return null; } if (!p) return null; const u = par.reduce((m, z) => (Math.abs(z.a - p.y) < Math.abs(m.a - p.y) ? z : m)), x = W - 17, w = F(x, u.b, 0.3), e = [[1, 0], [0, 1]].map(([dx, dy]) => F(x + dx * 1.04, u.b + dy * sy, 0.3).map((n, i) => n - w[i])); return Object.assign(M.asa(`asa-${r.id}`, w, [], (/c-([a-z])$/.exec(r.color || '') || [])[1]), { toma: r.id, en: [p.x, p.y], base: e }); }).filter(Boolean);
    }
    return { escena, disponer };
  }, { disponer, largo, partir, U });
  function Kit_(id) { const K = typeof self !== 'undefined' && self.Kit ? self.Kit : typeof global !== 'undefined' ? global.Kit : null; return K && K.piezas ? K.piezas[id] : null; }
});
