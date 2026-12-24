/*
 * Pieza «rm-traslados» (23 dic 2026, tanda B3): los objetos de «Traslados y puntos cardinales»
 * (contenido/teoria/razonamiento-matematico/traslados-y-puntos-cardinales.js), dibujados por la sesión como prueba
 * (data-prueba; Gerson decide después cuáles reemplaza, docs/plan-calidad.md M4). Cuatro escenas (datos.escena):
 *
 * «calles»: el plano de un barrio, con sus manzanas, la salida (una casa) y el final (un pin), o el mar con su cuadrícula.
 *   Afirmación: cada tramo va por donde manda su rumbo, y la flecha recta une la salida con el final, a la misma escala.
 *   { tramos: [{ dir: 'N'|'S'|'E'|'O', n }], norte: 'arriba'|'der'|'abajo'|'izq', ancho, alto, sal: [col, fila], agua, medio,
 *     sinRumbo, recta: false, rotRecta: '5', netos: true, rotNetos: ['x = 3', 'y = 4'], final: false, pie,
 *     porPasos, desdeRecta, desdeNetos }
 *   ancho y alto van en cuadras (sin ellos, los del camino más un borde). Los rumbos son los reales: con el plano girado
 *   (norte), la pieza decide hacia dónde de la hoja va cada uno. porPasos: el tramo k se ve desde el corte k. medio: la punta
 *   de cada tramo va a la mitad (en las mesas, la manija tapa el extremo).
 * «torre»: la torre de Hanói de madera, con sus palos A, B y C.
 *   Afirmación: el disco grande solo pasa cuando los de encima ya están en otro palo.
 *   { palos: [[4, 3], [2, 1], []], grande: 4, tope: 5, leyenda: true, mueve: [de, a], pie, versiones: [{ palos, mueve }] }
 *   tope: cuántos discos caben (el alto no cambia). versiones: el corte k muestra la versión k (para «Mira»).
 * «cartas»: las cartas con puntos de dos personas y dos barras con sus sumas.
 *   Afirmación: lo que sale de una suma entra en la otra; por eso la diferencia cambia dos veces.
 *   { nombres: ['Ana', 'Beto'], ana: [...], beto: [...], sumas: [30, 18], pasa: [6], vuelve: [2], barras: false,
 *     verDif: false, tope: 30, unidad, pie, versiones: [...] }
 *   ana y beto son las cartas del inicio; pasa y vuelve, las que cambian de mano. Sin cartas, solo barras (con sumas).
 *
 * «hormiga»: una hormiga del desierto, su ida torcida y su vuelta recta. Sin datos.
 *
 * estado = { corte }. El alto no cambia con el corte. Colores: solo var(--c-o|i|h|f) y currentColor (sin verde).
 * El dibujo es una función pura de (datos, estado): sin ids, sin azar, sin reloj.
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
  const W = 320, PIE = 28, n = T.n;
  // El renglón del pie se reserva solo si la figura lo trae o si lo traerá otra versión suya (reservaPie): la hoja no queda con un hueco.
  const pieDe = d => (d.pie || d.reservaPie || (d.versiones || []).some(v => v.pie) ? PIE : 0);
  const col = c => T.color(c);
  const num = v => String(Math.round(v * 100) / 100).replace('-', '−').replace('.', ',');
  const caja = (x, y, t, ancla, tam = 16) => { const w = T.ancho(t, tam, 700), x0 = ancla === 'middle' ? x - w / 2 : ancla === 'end' ? x - w : x; return { x0, y0: y - tam * 0.8, x1: x0 + w, y1: y + tam * 0.25 }; };
  const pisa = (a, b, m = 1.5) => a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;
  function segToca(b, [x1, y1, x2, y2], e) {
    const X0 = b.x0 - e, X1 = b.x1 + e, Y0 = b.y0 - e, Y1 = b.y1 + e, dx = x2 - x1, dy = y2 - y1;
    let t0 = 0, t1 = 1;
    for (const [p, q] of [[-dx, x1 - X0], [dx, X1 - x1], [-dy, y1 - Y0], [dy, Y1 - y1]]) {
      if (p === 0) { if (q < 0) return false; continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    return true;
  }
  const aparece = s => `<g class="kit-aparece">${s}</g>`;

  // ---------- Calles ----------
  const HOJA = {
    arriba: { N: [0, -1], S: [0, 1], E: [1, 0], O: [-1, 0] },
    der: { N: [1, 0], S: [-1, 0], E: [0, 1], O: [0, -1] },
    abajo: { N: [0, 1], S: [0, -1], E: [-1, 0], O: [1, 0] },
    izq: { N: [-1, 0], S: [1, 0], E: [0, -1], O: [0, 1] },
  };
  const AREA = { x0: 14, x1: 268, y0: 26, alto: 196 };
  function calles(d) {
    const giro = HOJA[d.norte || 'arriba'], tr = (d.tramos || []).filter(t => t.n > 0);
    const rel = [[0, 0]];
    for (const t of tr) { const p = rel[rel.length - 1], v = giro[t.dir]; rel.push([p[0] + v[0] * t.n, p[1] + v[1] * t.n]); }
    const xs = rel.map(p => p[0]), ys = rel.map(p => p[1]), mx = Math.min(...xs), my = Math.min(...ys), bx = Math.max(...xs) - mx, by = Math.max(...ys) - my;
    const ancho = d.ancho || Math.max(7, bx + 2), alto = d.alto || Math.max(4, by + 2);
    const sal = d.sal || [Math.floor((ancho - bx) / 2) - mx, Math.floor((alto - by) / 2) - my];
    const k = Math.min((AREA.x1 - AREA.x0) / ancho, AREA.alto / alto), ox = AREA.x0 + (AREA.x1 - AREA.x0 - k * ancho) / 2;
    const X = x => ox + x * k, Y = y => AREA.y0 + y * k;
    const pts = rel.map(p => [sal[0] + p[0], sal[1] + p[1]]);
    return { k, X, Y, ancho, alto, sal, pts, tr, base: AREA.y0 + alto * k, altoSvg: Math.round(AREA.y0 + alto * k + 14 + pieDe(d)), giro };
  }
  // Dos trazos sobre la misma calle van uno al lado del otro: lo que se corre cada uno, en px.
  function corridas(segs) {
    const out = [];
    segs.forEach((s, i) => {
      const hor = Math.abs(s[1] - s[3]) < 1e-6, usados = new Set();
      for (let j = 0; j < i; j++) {
        const q = segs[j], hq = Math.abs(q[1] - q[3]) < 1e-6;
        if (hq !== hor || Math.abs(hor ? q[1] - s[1] : q[0] - s[0]) > 1e-6) continue;
        const [a0, a1] = hor ? [Math.min(s[0], s[2]), Math.max(s[0], s[2])] : [Math.min(s[1], s[3]), Math.max(s[1], s[3])];
        const [b0, b1] = hor ? [Math.min(q[0], q[2]), Math.max(q[0], q[2])] : [Math.min(q[1], q[3]), Math.max(q[1], q[3])];
        if (Math.min(a1, b1) - Math.max(a0, b0) > 1e-6) usados.add(out[j]);
      }
      out.push([0, 8, -8, 16, -16].find(v => !usados.has(v)) || 0);
    });
    return segs.map((s, i) => (Math.abs(s[1] - s[3]) < 1e-6 ? [s[0], s[1] + out[i], s[2], s[3] + out[i]] : [s[0] + out[i], s[1], s[2] + out[i], s[3]]));
  }
  function norteSvg(o) {
    const cx = W - 24, g = { grosor: 2 };
    if (o === 'abajo') return T.flecha(cx, 14, cx, 44, g) + T.rotulo(cx, 62, 'N', { peso: 700, ancla: 'middle' });
    if (o === 'der' || o === 'izq') return (o === 'der' ? T.flecha(cx - 15, 40, cx + 15, 40, g) : T.flecha(cx + 15, 40, cx - 15, 40, g)) + T.rotulo(cx, 28, 'N', { peso: 700, ancla: 'middle' });
    return T.flecha(cx, 62, cx, 32, g) + T.rotulo(cx, 25, 'N', { peso: 700, ancla: 'middle' });
  }
  function casa(x, y) {
    return `<path d="M${n(x - 9)} ${n(y - 1)}L${n(x)} ${n(y - 10)}L${n(x + 9)} ${n(y - 1)}L${n(x + 7)} ${n(y - 1)}L${n(x + 7)} ${n(y + 8)}L${n(x - 7)} ${n(y + 8)}L${n(x - 7)} ${n(y - 1)}Z" fill="var(--card)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><rect x="${n(x - 2)}" y="${n(y + 2)}" width="4" height="6" fill="currentColor"/>`;
  }
  // El pin apunta al final desde el lado (u, v) que está libre: arriba, a un costado o abajo.
  function pin(x, y, [u, v]) {
    const p = (largo, lado) => `${n(x + u * largo - v * lado)} ${n(y + v * largo + u * lado)}`;
    return `<path d="M${n(x)} ${n(y)}L${p(12, -7)}A8 8 0 1 1 ${p(12, 7)}Z" fill="var(--card)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="${n(x + u * 15)}" cy="${n(y + v * 15)}" r="2.6" fill="currentColor"/>`;
  }
  const cajaPin = (x, y, [u, v]) => ({ x0: Math.min(x, x + u * 24) - (u ? 1 : 9), x1: Math.max(x, x + u * 24) + (u ? 1 : 9), y0: Math.min(y, y + v * 24) - (v ? 1 : 9), y1: Math.max(y, y + v * 24) + (v ? 1 : 9) });
  function dibujarCalles(d, corte) {
    const g = calles(d), { X, Y, k } = g, P = g.pts.map(p => [X(p[0]), Y(p[1])]), S = P[0], F = P[P.length - 1];
    let s = '';
    // El barrio: una manzana por cuadrito. En el mar, solo la cuadrícula.
    if (d.agua) {
      s += `<rect data-caja="si" x="${n(X(0))}" y="${n(Y(0))}" width="${n(g.ancho * k)}" height="${n(g.alto * k)}" rx="6" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.3" stroke-width="1"/>`;
      for (let i = 1; i < g.ancho; i++) s += `<line data-caja="si" x1="${n(X(i))}" y1="${n(Y(0))}" x2="${n(X(i))}" y2="${n(Y(g.alto))}" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>`;
      for (let j = 1; j < g.alto; j++) s += `<line data-caja="si" x1="${n(X(0))}" y1="${n(Y(j))}" x2="${n(X(g.ancho))}" y2="${n(Y(j))}" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>`;
    } else {
      const m = Math.min(4, k * 0.16);
      for (let i = 0; i < g.ancho; i++) for (let j = 0; j < g.alto; j++) s += `<rect data-caja="si" x="${n(X(i) + m)}" y="${n(Y(j) + m)}" width="${n(k - 2 * m)}" height="${n(k - 2 * m)}" rx="3" fill="currentColor" fill-opacity="0.09"/>`;
    }
    s = `<g data-objeto="${d.agua ? 'mar' : 'calles'}" data-prueba="si">${s}</g><g class="kit-eje">${norteSvg(d.norte)}</g>`;
    const cerrado = Math.hypot(F[0] - S[0], F[1] - S[1]) < 1, conFinal = d.final !== false && g.tr.length > 0;
    const crudos = g.tr.map((t, i) => [P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]]);
    // Netos: de la salida, primero lo este-oeste y después lo norte-sur (o al revés, si así pisan menos el camino).
    let netos = [], primeroY = false;
    if (d.netos && !cerrado) {
      const esq = [[F[0], S[1]], [S[0], F[1]]], segs = q => [[S[0], S[1], q[0], q[1]], [q[0], q[1], F[0], F[1]]];
      const libre = q => { const c = corridas(crudos.concat(segs(q))); return segs(q).every((x, i) => Math.abs(c[crudos.length + i][0] - x[0]) + Math.abs(c[crudos.length + i][1] - x[1]) < 1e-6); };
      const e = esq.find(libre) || esq[0];
      netos = segs(e); primeroY = e === esq[1];
    }
    const todas = corridas(crudos.concat(netos)), camino = todas.slice(0, crudos.length), nets = todas.slice(crudos.length);
    const recta = d.recta !== false && !cerrado && g.tr.length ? [S[0], S[1], F[0], F[1]] : null;
    const muros = todas.concat(recta ? [recta] : []);
    const puestos = [{ x0: S[0] - 10, y0: S[1] - 11, x1: S[0] + 10, y1: S[1] + 9 }];
    const encoge = c => ({ x0: c.x0 + 4, y0: c.y0 + 4, x1: c.x1 - 4, y1: c.y1 - 4 }), libre = u => { const c = encoge(cajaPin(F[0] + u[0] * 5, F[1] + u[1] * 5, u)); return c.x0 >= 2 && c.y1 <= g.altoSvg - 6 && !muros.some(m => segToca(c, m, 1.5)); };
    const LADOS = [[0, -1], [1, 0], [-1, 0], [0, 1]], lado = LADOS.find(libre) || LADOS[0];
    if (conFinal && !cerrado) puestos.push(cajaPin(F[0], F[1], lado));
    const mitad = sg => Math.min(1, 0.5 + 8 / (Math.hypot(sg[2] - sg[0], sg[3] - sg[1]) || 1));
    for (const sg of camino.concat(recta ? [recta] : [])) {
      const f = d.medio && sg !== recta ? mitad(sg) : 1, a = Math.atan2(sg[3] - sg[1], sg[2] - sg[0]), px = sg[0] + (sg[2] - sg[0]) * f, py = sg[1] + (sg[3] - sg[1]) * f;
      const vs = [[0, 0], [-13, 8], [-13, -8]].map(([u, v]) => [px + u * Math.cos(a) - v * Math.sin(a), py + u * Math.sin(a) + v * Math.cos(a)]);
      puestos.push({ x0: Math.min(...vs.map(v => v[0])), y0: Math.min(...vs.map(v => v[1])), x1: Math.max(...vs.map(v => v[0])), y1: Math.max(...vs.map(v => v[1])) });
    }
    const cabe = c => c.x0 >= 5 && c.x1 <= (c.y0 > 68 ? W - 5 : W - 46) && c.y0 >= 5 && c.y1 <= g.base + 8;
    // Prueba los lugares pedidos y, si todos chocan, busca alrededor del primero el más cercano que esté libre.
    const poner = (cands, t) => {
      const [bx, by, ba] = cands[0], cerca = [];
      for (let r = 6; r <= 90; r += 3) for (let a = 0; a < 16; a++) cerca.push([bx + r * Math.cos(a * Math.PI / 8), by + r * Math.sin(a * Math.PI / 8), ba]);
      let ok = null;
      for (const [x, y, a] of cands.concat(cerca)) {
        const c = caja(x, y, t, a);
        if (cabe(c) && !puestos.some(p => pisa(c, p)) && !muros.some(m => segToca(c, m, 3))) { ok = { x, y, a, c }; break; }
      }
      if (!ok) ok = { x: bx, y: by, a: ba, c: caja(bx, by, t, ba) };
      puestos.push(ok.c);
      return ok;
    };
    const alLado = (sg, t) => {
      const out = [], [x1, y1, x2, y2] = sg, L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, w = T.ancho(t, 16, 700);
      for (const extra of [6, 10, 14, 20, 28]) for (const f of [0.5, 0.35, 0.65, 0.2, 0.8, 0, 1]) for (const lado of [1, -1]) {
        const nx = -uy * lado, ny = ux * lado, sep = extra + Math.abs(nx) * w / 2 + Math.abs(ny) * 8;
        out.push([x1 + (x2 - x1) * f + nx * sep, y1 + (y2 - y1) * f + ny * sep + 5.5, 'middle']);
      }
      return out;
    };
    const ronda = ([x, y], alto) => [[x + 14, y + 6, 'start'], [x - 14, y + 6, 'end'], [x, y + 25, 'middle'], [x, y - alto, 'middle'], [x + 12, y + 22, 'start'], [x - 12, y + 22, 'end'], [x + 14, y - 12, 'start'], [x - 14, y - 12, 'end']];
    // Orden de colocación: los dos puntos, las medidas de los tramos y, al final, la flecha y los netos.
    const rs = poner(ronda(S, 16), cerrado && conFinal ? 'salida y final' : 'salida');
    const rf = conFinal && !cerrado ? poner(ronda(F, 30).concat([[F[0] + lado[0] * 28, F[1] + 6, lado[0] < 0 ? 'end' : 'start'], [F[0], F[1] + 40, 'middle']]), 'final') : null;
    const rt = g.tr.map((t, i) => poner(alLado(camino[i], `${t.n} ${t.dir}`), d.sinRumbo ? String(t.n) : `${t.n} ${t.dir}`));
    const rotN = (d.rotNetos || []).slice(); if (primeroY) rotN.reverse();
    const rn = nets.map((sg, i) => { const t = rotN[i]; return t && Math.hypot(sg[2] - sg[0], sg[3] - sg[1]) > 1 ? poner(alLado(sg, t), t) : null; });
    const rr = recta && d.rotRecta ? poner(alLado(recta, d.rotRecta), d.rotRecta) : null;
    const txt = (q, t, c) => T.rotulo(q.x, q.y, t, { color: c, peso: 700, ancla: q.a });
    const ve = (desde, x) => ((desde || 0) <= corte ? aparece(x) : '');
    // El pin va debajo de los trazos: la punta de la flecha recta se ve entera.
    if (rf) s += ve(d.porPasos ? g.tr.length : 0, pin(F[0], F[1], lado) + txt(rf, 'final'));
    camino.forEach((sg, i) => {
      let x;
      if (d.medio) {
        const f = mitad(sg);
        x = T.linea(sg[0], sg[1], sg[2], sg[3], { color: 'o', grosor: 3 }) + T.flecha(sg[0], sg[1], sg[0] + (sg[2] - sg[0]) * f, sg[1] + (sg[3] - sg[1]) * f, { color: 'o', grosor: 3 });
      } else x = T.flecha(sg[0], sg[1], sg[2], sg[3], { color: 'o', grosor: 3 });
      s += ve(d.porPasos ? i + 1 : 0, x + txt(rt[i], d.sinRumbo ? String(g.tr[i].n) : `${g.tr[i].n} ${g.tr[i].dir}`, 'o'));
    });
    if (nets.length) s += ve(d.desdeNetos, nets.map((sg, i) => (Math.hypot(sg[2] - sg[0], sg[3] - sg[1]) > 1 ? T.linea(sg[0], sg[1], sg[2], sg[3], { grosor: 2, discontinua: true }) + (rn[i] ? txt(rn[i], rotN[i]) : '') : '')).join(''));
    if (recta) s += ve(d.desdeRecta, T.flecha(recta[0], recta[1], recta[2], recta[3], { color: 'i', grosor: 3 }) + (rr ? txt(rr, d.rotRecta, 'i') : ''));
    s += casa(S[0], S[1]) + txt(rs, cerrado && conFinal ? 'salida y final' : 'salida');
    if (d.pie) s += T.rotulo(W / 2, g.base + 10 + 18, d.pie, { ancla: 'middle', peso: 700 });
    return T.svg(W, g.altoSvg, s, { alt: alt(d) });
  }

  // ---------- Torre ----------
  const PALO = [58, 160, 262];
  function torre(d) {
    const lista = d.versiones ? d.versiones[0].palos : d.palos, tope = Math.max(d.tope || 0, ...lista.map(p => p.length), 3);
    const dh = tope <= 6 ? 20 : 15, piso = 40 + tope * dh;
    return { tope, dh, piso, X: k => PALO[k], cima: (k, cuantos) => ({ x: PALO[k], y: piso - cuantos * dh }), medio: t => 13 + 33 * (t - 1) / Math.max(1, tope - 1), alto: piso + 12 + 24 + (d.leyenda ? 26 : 0) + pieDe(d) };
  }
  function dibujarTorre(d, corte) {
    const g = torre(d), v = d.versiones ? d.versiones[Math.min(corte, d.versiones.length - 1)] : d, grande = d.grande;
    let s = `<rect x="6" y="${g.piso}" width="308" height="10" rx="4" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="2"/>`;
    v.palos.forEach((discos, p) => {
      const arriba = g.piso - discos.length * g.dh;
      s += `<line x1="${PALO[p]}" y1="30" x2="${PALO[p]}" y2="${n(arriba)}" stroke="currentColor" stroke-width="5" stroke-opacity="0.45" stroke-linecap="round"/>`;
      discos.forEach((t, i) => {
        const w = g.medio(t), y = g.piso - (i + 1) * g.dh, c = col(t === grande ? 'h' : 'i');
        s += `<rect data-caja="si" x="${n(PALO[p] - w)}" y="${n(y + 1)}" width="${n(2 * w)}" height="${g.dh - 2}" rx="5" fill="var(--card)"/><rect data-caja="si" x="${n(PALO[p] - w)}" y="${n(y + 1)}" width="${n(2 * w)}" height="${g.dh - 2}" rx="5" fill="${c}" fill-opacity="0.28" stroke="${c}" stroke-width="2"/>`;
        if (g.dh >= 20) s += T.rotulo(PALO[p], y + 15, String(t), { peso: 700, ancla: 'middle', tam: 14 });
      });
      s += T.rotulo(PALO[p], g.piso + 28, 'ABC'[p], { peso: 700, ancla: 'middle' });
    });
    if (v.mueve) s += T.flecha(PALO[v.mueve[0]], 14, PALO[v.mueve[1]], 14, { color: 'h', grosor: 3 });
    s = `<g data-objeto="torre" data-prueba="si">${s}</g>`;
    if (d.leyenda) {
      const y = g.piso + 12 + 24, k = v.palos.reduce((m, p) => m + p.length, 0) - 1, cuadro = (x, c) => `<rect x="${n(x)}" y="${n(y + 5)}" width="14" height="12" rx="3" fill="${col(c)}" fill-opacity="0.28" stroke="${col(c)}" stroke-width="2"/>`;
      const a = 'disco grande', b = k === 1 ? '1 de encima' : `${k} de encima`, wa = 20 + T.ancho(a, 16, 700), wb = 20 + T.ancho(b, 16, 700);
      let x = (W - (k > 0 ? wa + 26 + wb : wa)) / 2;
      s += cuadro(x, 'h') + T.rotulo(x + 20, y + 17, a, { peso: 700 });
      if (k > 0) { x += wa + 26; s += cuadro(x, 'i') + T.rotulo(x + 20, y + 17, b, { peso: 700 }); }
    }
    if (d.pie || v.pie) s += T.rotulo(W / 2, g.alto - 9, v.pie || d.pie, { ancla: 'middle', peso: 700 });
    return T.svg(W, g.alto, s, { alt: alt(d) });
  }

  // ---------- Cartas ----------
  const CW = 30, CH = 38, X0 = 12;
  const suma = xs => xs.reduce((m, x) => m + x, 0);
  function manos(d) {
    const a = (d.ana || []).map(v => ({ v })), b = (d.beto || []).map(v => ({ v }));
    const saca = (de, a2, vs) => { for (const v of vs || []) { const q = de.find(x => x.v === v && !x.fue && !x.nueva); if (q) { q.fue = true; a2.push({ v, nueva: true }); } } };
    saca(a, b, d.pasa); saca(b, a, d.vuelve);
    const viva = xs => suma(xs.filter(x => !x.fue).map(x => x.v)), S = d.sumas || [viva(a), viva(b)];
    return { a, b, S };
  }
  function cartas(d0) {
    const d = d0.versiones ? Object.assign({}, d0, d0.versiones[0]) : d0;
    const hay = !!d.ana, barras = d.barras !== false, yB = hay ? 2 * (CH + 34) + 8 : 8;
    const fila = (k, xs) => { const y = 8 + k * (CH + 34) + 22, paso = Math.min(CW + 6, (W - 2 * X0 - CW) / Math.max(1, xs.length - 1)); return xs.map((x, i) => ({ v: x.v, x: X0 + i * paso, y, cx: X0 + i * paso + CW / 2, cy: y + CH / 2 })); };
    const m = manos(d);
    return { hay, barras, yB, filas: hay ? [fila(0, m.a), fila(1, m.b)] : [], alto: yB + (barras ? 86 : 0) + pieDe(d) };
  }
  function dibujarCartas(d0, corte) {
    const d = d0.versiones ? Object.assign({}, d0, d0.versiones[Math.min(corte, d0.versiones.length - 1)]) : d0;
    const g = cartas(d0), m = manos(d), nom = d.nombres || ['Ana', 'Beto'], u = d.unidad ? ` ${d.unidad}` : '';
    let s = '';
    if (g.hay) {
      const filas = cartas(d).filas;
      [m.a, m.b].forEach((xs, k) => {
        const y = 8 + k * (CH + 34);
        s += T.rotulo(X0, y + 14, d.verSumas === false ? nom[k] : `${nom[k]} suma ${num(m.S[k])}${u}`, { peso: 700 });
        xs.forEach((x, i) => {
          const q = filas[k][i], c = x.nueva ? 'var(--c-i)' : 'currentColor';
          s += x.fue
            ? `<rect x="${n(q.x + 1)}" y="${q.y + 1}" width="${CW - 2}" height="${CH - 2}" rx="5" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" stroke-dasharray="4 4"/>`
            : `<rect data-caja="si" x="${n(q.x + 1)}" y="${q.y + 1}" width="${CW - 2}" height="${CH - 2}" rx="5" fill="var(--card)" stroke="${c}" stroke-width="${x.nueva ? 3 : 2}"/>${T.rotulo(q.cx, q.cy + 6, num(x.v), { color: x.nueva ? 'i' : null, peso: 700, ancla: 'middle' })}`;
        });
      });
      s = `<g data-objeto="cartas" data-prueba="si">${s}</g>`;
    }
    if (g.barras) {
      const xb = 14 + Math.max(...nom.map(t => T.ancho(t, 16, 700))) + 8, tope = Math.max(d.tope || 0, ...m.S), e = (W - 14 - xb) / tope, y = g.yB;
      m.S.forEach((v, k) => {
        s += T.rotulo(12, y + k * 28 + 16, nom[k], { peso: 700 });
        s += `<rect data-caja="si" x="${n(xb)}" y="${y + k * 28}" width="${n(Math.max(2, v * e))}" height="22" rx="4" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2"/>`;
        if (d.verSumas !== false) s += T.rotulo(xb + 7, y + k * 28 + 16.5, num(v), { peso: 700 });
      });
      const dif = Math.abs(m.S[0] - m.S[1]), k = m.S[0] <= m.S[1] ? 0 : 1, xa = xb + Math.min(...m.S) * e;
      if (dif > 0) s += `<rect data-caja="si" x="${n(xa + 2)}" y="${y + k * 28}" width="${n(Math.max(2, dif * e - 2))}" height="22" rx="4" fill="var(--c-o)" fill-opacity="0.18" stroke="var(--c-o)" stroke-width="2" stroke-dasharray="5 4"/>`;
      const t = d.verDif === false ? 'diferencia' : `diferencia ${num(dif)}`;
      if (dif > 0 || d.verDif !== false) s += T.rotulo(xa + dif * e / 2, y + 74, t, { color: 'o', peso: 700, ancla: 'middle', min: 6, max: W - 6 });
    }
    if (d.pie) s += T.rotulo(W / 2, g.alto - 9, d.pie, { ancla: 'middle', peso: 700 });
    return T.svg(W, g.alto, s, { alt: alt(d0) });
  }

  // ---------- La hormiga («En el mundo») ----------
  function dibujarHormiga() {
    const P = [[40, 150], [70, 96], [116, 122], [136, 60], [184, 92], [206, 40], [262, 62]];
    let s = '<rect x="4" y="4" width="312" height="182" rx="10" fill="currentColor" fill-opacity="0.05"/>';
    s += `<path d="M${P.map(p => p.join(' ')).join('L')}" fill="none" stroke="var(--c-o)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += T.flecha(256, 70, 54, 147, { color: 'i', grosor: 3 });
    s += `<ellipse cx="40" cy="154" rx="13" ry="7" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="2"/>`;
    // La comida, al final de la ida: unas migas. La hormiga va aparte, ya de vuelta sobre la línea recta (lector en frío, 23 dic:
    // dibujada junto al rótulo «comida» se tomaba por la comida).
    const a = P[P.length - 1], h = [175, 101];
    s += [[-7, 2, 3], [0, -3, 3.5], [7, 3, 3], [2, 5, 2.5]].map(([dx, dy, r]) => `<circle cx="${a[0] + dx}" cy="${a[1] + dy}" r="${r}" fill="currentColor" fill-opacity="0.55"/>`).join('');
    s += `<g stroke="currentColor" stroke-width="1.5" stroke-linecap="round">${[-6, 0, 6].map(k => `<line x1="${n(h[0] + k)}" y1="${n(h[1])}" x2="${n(h[0] + k - 3)}" y2="${n(h[1] - 9)}"/><line x1="${n(h[0] + k)}" y1="${n(h[1])}" x2="${n(h[0] + k + 3)}" y2="${n(h[1] + 9)}"/>`).join('')}</g><circle cx="${h[0] - 8}" cy="${h[1]}" r="5" fill="currentColor"/><circle cx="${h[0]}" cy="${h[1]}" r="3.5" fill="currentColor"/><circle cx="${h[0] + 8}" cy="${h[1]}" r="4.5" fill="currentColor"/>`;
    s += T.rotulo(40, 178, 'nido', { peso: 700, ancla: 'middle' }) + T.rotulo(262, 40, 'comida', { peso: 700, ancla: 'middle' }) + T.rotulo(64, 30, 'ida', { color: 'o', peso: 700 }) + T.rotulo(100, 156, 'vuelta', { color: 'i', peso: 700 }) + T.rotulo(192, 119, 'hormiga', { peso: 700 });
    return T.svg(W, 190, `<g data-objeto="hormiga" data-prueba="si">${s}</g>`, { alt: alt({ escena: 'hormiga' }) });
  }

  // ---------- Común ----------
  const ESC = { calles: [calles, dibujarCalles], torre: [torre, dibujarTorre], cartas: [cartas, dibujarCartas], hormiga: [() => ({ alto: 190 }), dibujarHormiga] };
  function dibujar(d, e = {}) { return ESC[d.escena][1](d, e.corte || 0); }
  function geometria(d) { return ESC[d.escena][0](d); }
  const RUMBO = { N: 'norte', S: 'sur', E: 'este', O: 'oeste' }, HACIA = { arriba: 'hacia arriba', der: 'a la derecha', abajo: 'hacia abajo', izq: 'a la izquierda' };
  const VA = { N: 'arriba', S: 'abajo', E: 'a la derecha', O: 'a la izquierda' };
  function alt(d) {
    const pie = d.pie ? ` ${d.pie}.` : '';
    if (d.escena === 'calles') {
      const giro = HOJA[d.norte || 'arriba'], ver = t => { const v = giro[t.dir]; return VA[Object.keys(HOJA.arriba).find(k => HOJA.arriba[k][0] === v[0] && HOJA.arriba[k][1] === v[1])]; };
      const cam = (d.tramos || []).filter(t => t.n > 0).map(t => (d.sinRumbo ? `${t.n} hacia ${ver(t)}`.replace('hacia a ', 'a ') : `${t.n} al ${RUMBO[t.dir]}`)).join(', ');
      return `${d.agua ? 'Mapa del mar con cuadrícula' : 'Plano de un barrio con sus manzanas'}; la flecha N apunta ${HACIA[d.norte || 'arriba']}. Camino naranja desde la salida: ${cam || 'ninguno'}.${d.recta !== false ? ' Una flecha turquesa une la salida con el final.' : ''}${pie}`;
    }
    if (d.escena === 'torre') {
      const p = (d.versiones ? d.versiones[0] : d).palos;
      return `Torre de Hanói con tres palos. ${p.map((x, k) => `Palo ${'ABC'[k]}: ${x.length ? `${x.length} ${x.length === 1 ? 'disco' : 'discos'}` : 'vacío'}`).join('; ')}.${pie}`;
    }
    if (d.escena === 'hormiga') return 'Una hormiga del desierto sale del nido por un camino torcido, en naranja, y vuelve por una línea recta, en turquesa.';
    const q = d.versiones ? Object.assign({}, d, d.versiones[0]) : d, m = manos(q), nom = d.nombres || ['Ana', 'Beto'];
    const mano = (xs, k) => `${nom[k]}${q.ana ? ` tiene las cartas ${xs.filter(x => !x.fue).map(x => num(x.v)).join(', ')}` : ''}${q.verSumas === false ? '' : `${q.ana ? ' y' : ''} suma ${num(m.S[k])}`}`;
    return `${q.ana ? 'Cartas con puntos' : 'Dos barras que comparan sumas'}: ${mano(m.a, 0)}; ${mano(m.b, 1)}.${pie}`;
  }

  return { id: 'rm-traslados', dibujar, alt, geometria, constantes: { W, PALO } };
});
