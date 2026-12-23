/*
 * Motor «conjuntos3d» (Mesa 8, 22 dic 2026): cuatro lugares donde un conjunto más pide una dirección más. Sin DOM.
 *
 *   loncheras  A = {naranja; agua; manzana}: cada lonchera es un subconjunto y cada dirección dice si un elemento entra.
 *   edificio   A = {1; 2; 3} (pisos), B = {x; y; z} (columnas), C = {calle; jardín} (lado): cada departamento es un trío.
 *   talleres   tres talleres como láminas redondas: juntas son un diagrama de Venn; separadas, cada una es un piso.
 *   cajas      cajas de vidrio que guardan objetos y otras cajas: C está en B y B está en A.
 *
 * escena({ caso, k, s, t }) → { caso, k, total, i, sel, …, datos }
 *   k: cuántos elementos o conjuntos entran (1 a 3) · s: cuánto se separan (0 a 1) · t: recorrido (0 a 1), que señala
 *   el elemento i de total. datos es lo que dibuja la pieza ari-conjuntos-3d: cuerpos y rótulos ya ubicados.
 * Colores (los de la unidad): A o su primer elemento, c-o; B o el segundo, c-i; C o el tercero, c-h; lo señalado, c-d.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Conjuntos3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['loncheras', 'edificio', 'talleres', 'cajas'];
  const COL = ['c-o', 'c-i', 'c-h'], NOMBRES = ['A', 'B', 'C'];
  const acotar = (x, a, b) => Math.max(a, Math.min(b, Number.isFinite(x) ? x : a));
  // Los elementos y los lugares de un trío se separan con punto y coma, como en la teoría de la unidad (etapa 18).
  const llaves = xs => (xs.length ? `{${xs.join('; ')}}` : '∅');
  const mezcla = (a, b, s) => a + (b - a) * s;

  // ---------- Lo que se cuenta (sin dibujo) ----------
  const LONCHERA = ['naranja', 'agua', 'manzana'];
  // La máscara dice qué elementos entran: el bit j es el elemento j.
  const subconjuntos = k => Array.from({ length: 2 ** k }, (_, m) => ({ m, xs: LONCHERA.slice(0, k).filter((_, j) => (m >> j) & 1) }));

  const PISOS = ['1', '2', '3'], COLUMNAS = ['x', 'y', 'z'], LADOS = ['calle', 'jardín'];
  function trios(k) {
    const out = [];
    for (let c = 0; c < (k > 2 ? 2 : 1); c++) for (let a = 0; a < 3; a++) for (let b = 0; b < (k > 1 ? 3 : 1); b++)
      out.push({ a, b, c, nombre: k === 1 ? PISOS[a] : `(${[PISOS[a], COLUMNAS[b], LADOS[c]].slice(0, k).join('; ')})` });
    return out;
  }

  // Los nueve alumnos: su lugar en el piso (x, z) y sus talleres salen de los círculos, no se escriben aparte.
  // Los mismos tres talleres de la idea «Tres conjuntos en el diagrama»: A danza, B ajedrez, C teatro.
  const TALLERES = ['danza', 'ajedrez', 'teatro'];
  const CIRC = [{ x: -1, z: 0.6 }, { x: 1, z: 0.6 }, { x: 0, z: -1.1 }], RADIO = 1.85;
  const ALUMNOS = [['Rosa', -2.1, 0.95], ['Luis', -1.35, 1.75], ['Nora', 2.05, 1.05], ['Iván', 0, -2.35], ['Elsa', 0, 1.6], ['Paco', -1.2, -0.65], ['Inés', 1.2, -0.65], ['Mía', 0, 0.1], ['Hugo', 2.35, -2.1]]
    .map(([nombre, x, z]) => ({ nombre, x, z, en: CIRC.map(c => Math.hypot(x - c.x, z - c.z) < RADIO) }));
  function talleres(k) {
    const xs = ALUMNOS.map(a => ({ nombre: a.nombre, x: a.x, z: a.z, en: [0, 1, 2].filter(j => j < k && a.en[j]) }));
    const n = [0, 1, 2].slice(0, k).map(j => xs.filter(a => a.en.includes(j)).length);
    return { xs, n, fichas: n.reduce((a, b) => a + b, 0), conFicha: xs.filter(a => a.en.length).length };
  }

  // padre: la caja (0 = A, 1 = B, 2 = C) que contiene directamente a cada cosa.
  function cajas(k) {
    const xs = [{ id: 'pelota', nombre: 'pelota', padre: 0 }, { id: 'dado', nombre: 'dado', padre: k > 1 ? 1 : 0 }, { id: 'trompo', nombre: 'trompo', padre: k - 1 }];
    for (let j = 1; j < k; j++) xs.push({ id: `caja${j}`, nombre: NOMBRES[j], padre: j - 1, caja: j });
    const dentro = j => xs.filter(x => x.padre === j);
    return { xs, dentro, n: [0, 1, 2].slice(0, k).map(j => dentro(j).length) };
  }

  // ---------- Cuerpos ----------
  const caja = (id, en, tam, extra) => Object.assign({ id, tipo: 'caja', en, tam }, extra);
  const cil = (id, en, tam, extra) => Object.assign({ id, tipo: 'cil', en, tam }, extra);
  const esf = (id, en, d, extra) => Object.assign({ id, tipo: 'esf', en, tam: [d, d, d] }, extra);

  function escLoncheras(k, s, i) {
    const subs = subconjuntos(k), sel = subs[i], cs = [], rs = [];
    const dx = mezcla(1.0, 1.75, s), dy = mezcla(1.55, 2.6, s), dz = mezcla(0.8, 1.75, s);
    const ent = [k > 0 ? dx : 0, k > 1 ? dz : 0], alto = k > 2 ? dy : 0;
    const lugar = m => [(m & 1 ? 1 : -1) * ent[0], (m & 2 ? -1 : 1) * ent[1], (m & 4 ? 1 : 0) * alto];
    cs.push(caja('mesa', [0, -0.2, 0], [2 * dx + 1.8, 0.16, (k > 1 ? 2 * dz : 0) + 1.4], { mat: 'madera' }));
    for (const { m, xs } of subs) {
      const [x, z, y] = lugar(m), p = `l${m}`, marco = m === sel.m ? { color: 'c-d' } : { mat: 'lonchera' };
      cs.push(caja(`${p}-fondo`, [x, y + 0.04, z], [1.3, 0.08, 0.72], marco));
      cs.push(caja(`${p}-fr`, [x, y + 0.14, z + 0.34], [1.3, 0.2, 0.05], marco), caja(`${p}-at`, [x, y + 0.14, z - 0.34], [1.3, 0.2, 0.05], marco));
      for (const l of [-1, 1]) cs.push(caja(`${p}-l${l}`, [x + l * 0.63, y + 0.14, z], [0.05, 0.2, 0.72], marco));
      for (const l of [-1, 1]) cs.push(caja(`${p}-sep${l}`, [x + l * 0.21, y + 0.12, z], [0.03, 0.14, 0.64], { mat: 'loncheraClara' }));
      // La tapa va baja (llega a 0,37; la naranja, a 0,46): vista desde atrás no tapa lo que la lonchera lleva.
      cs.push(caja(`${p}-tapa`, [x, y + 0.3, z - 0.4], [1.3, 0.14, 0.06], marco), caja(`${p}-tapa2`, [x, y + 0.3, z - 0.365], [1.14, 0.06, 0.02], { mat: 'loncheraClara' }));
      cs.push(caja(`${p}-asa`, [x, y + 0.12, z + 0.41], [0.42, 0.06, 0.09], { mat: 'oscuro' }));
      if (xs.includes('naranja')) cs.push(esf(`${p}-naranja`, [x - 0.42, y + 0.27, z], 0.38, { color: 'c-o' }), esf(`${p}-hojita`, [x - 0.42, y + 0.46, z], 0.08, { mat: 'hoja' }));
      if (xs.includes('agua')) cs.push(cil(`${p}-agua`, [x, y + 0.3, z], [0.25, 0.44, 0.25], { color: 'c-i' }), cil(`${p}-cuello`, [x, y + 0.56, z], [0.12, 0.1, 0.12], { color: 'c-i' }), cil(`${p}-tapita`, [x, y + 0.63, z], [0.16, 0.07, 0.16], { mat: 'blanco' }));
      if (xs.includes('manzana')) {
        cs.push(Object.assign(esf(`${p}-manzana`, [x + 0.42, y + 0.26, z], 0.38, { color: 'c-h' }), { tam: [0.4, 0.35, 0.4] }));
        cs.push(cil(`${p}-tallo`, [x + 0.42, y + 0.48, z], [0.03, 0.13, 0.03], { mat: 'maderaOsc' }), Object.assign(esf(`${p}-hoja`, [x + 0.49, y + 0.51, z], 0.1, { mat: 'hoja' }), { tam: [0.16, 0.04, 0.09] }));
      }
      // Varillas hacia la vecina que lleva un elemento más: su color es el del elemento que entra.
      for (let j = 0; j < k; j++) if (!((m >> j) & 1)) {
        const q = lugar(m | (1 << j)), b = 0.055;
        if (j === 0) cs.push(caja(`v${m}-0`, [0, y - 0.04, z], [2 * dx, b, b], { color: COL[0] }));
        if (j === 1) cs.push(caja(`v${m}-1`, [x, y - 0.04, 0], [b, b, 2 * dz], { color: COL[1] }));
        if (j === 2) cs.push(caja(`v${m}-2`, [x, (y + q[2]) / 2 - 0.04, z - 0.47], [b, dy, b], { color: COL[2] }));
      }
    }
    const o = lugar(0);
    rs.push({ en: [0, 0.05, o[1] + 0.3], texto: 'naranja', color: COL[0] });
    if (k > 1) rs.push({ en: [o[0] - 0.35, 0.05, 0], texto: 'agua', color: COL[1] });
    if (k > 2) rs.push({ en: [o[0] - 0.3, dy / 2 + 0.35, o[1] - 0.2], texto: 'manzana', color: COL[2] });
    const l = lugar(sel.m);
    rs.push({ en: [l[0], l[2] + 0.95, l[1] - 0.3], texto: llaves(sel.xs), color: 'c-d' });
    return { total: subs.length, sel: { m: sel.m, xs: sel.xs, nombre: llaves(sel.xs) }, cs, rs,
      escala: mezcla(0.95, 0.72, s), centro: [0, k > 2 ? alto / 2 + 0.2 : 0.2, 0], vista: { giro: -28, inclinacion: 24 },
      alt: `Un estante de varillas con ${subs.length} loncheras: cada una lleva algunos elementos de ${llaves(LONCHERA.slice(0, k))}. La señalada lleva ${sel.xs.length ? llaves(sel.xs) : 'nada'}.` };
  }

  function escEdificio(k, s, i) {
    const ts = trios(k), sel = ts[i], cs = [], rs = [];
    const w = 1.35, h = 0.95, f = 1.2, gx = s * 0.5, gy = s * 0.55, gz = s * 1.5;
    const X = b => (k > 1 ? (b - 1) * (w + gx) : 0), Y = a => 0.12 + h / 2 + a * (h + gy), Z = c => (k > 2 ? (c ? -1 : 1) * (f + gz) / 2 : 0);
    const ancho = k > 1 ? 3 * w + 2 * gx : w, fondo = k > 2 ? 2 * f + gz : f, lado = fondo / 2;
    cs.push(caja('suelo', [0, -0.06, 0], [6.4, 0.12, 6.2], { mat: 'vereda' }));
    cs.push(caja('pista', [0, 0.01, 2.62], [6.4, 0.04, 0.9], { mat: 'asfalto' }));
    for (const x of [-2.4, -0.8, 0.8, 2.4]) cs.push(caja(`raya${x}`, [x, 0.035, 2.62], [0.7, 0.02, 0.07], { mat: 'blanco' }));
    cs.push(caja('auto1', [1.9, 0.2, 2.78], [0.85, 0.22, 0.42], { mat: 'auto' }), caja('auto2', [1.86, 0.39, 2.78], [0.46, 0.18, 0.36], { mat: 'vidrio' }));
    for (const x of [1.62, 2.18]) cs.push(caja(`rueda${x}`, [x, 0.1, 2.78], [0.17, 0.17, 0.46], { mat: 'oscuro' }));
    cs.push(caja('pasto', [0, 0.01, -2.55], [6.4, 0.04, 1.05], { mat: 'pasto' }));
    for (const x of [-2.3, 0.2, 2.4]) cs.push(cil(`tronco${x}`, [x, 0.25, -2.65], [0.12, 0.5, 0.12], { mat: 'maderaOsc' }), esf(`copa${x}`, [x, 0.75, -2.65], 0.75, { mat: 'hoja' }));
    for (const { a, b, c } of ts) {
      const p = `d${a}${b}${c}`, x = X(b), y = Y(a), z = Z(c), es = a === sel.a && b === sel.b && c === sel.c;
      const cara = c ? -1 : 1;   // la ventana mira a la calle (adelante) o al jardín (atrás)
      cs.push(caja(p, [x, y, z], [w - 0.03, h - 0.03, f - 0.03], es ? { color: 'c-d' } : { mat: c ? 'muroB' : 'muroA' }));
      cs.push(caja(`${p}-v`, [x, y + 0.06, z + cara * f / 2], [0.62, 0.46, 0.04], { mat: es ? 'luz' : 'ventana' }));
      cs.push(caja(`${p}-b`, [x, y - 0.3, z + cara * (f / 2 + 0.1)], [0.86, 0.12, 0.2], { mat: 'balcon' }));
      if (a === 2) cs.push(caja(`${p}-t`, [x, y + h / 2 + 0.04, z], [w + 0.04, 0.1, f + 0.04], { mat: 'techo' }));
    }
    PISOS.forEach((t, a) => rs.push({ en: [-ancho / 2 - 0.3, Y(a), lado], texto: t, color: COL[0] }));
    if (k > 1) COLUMNAS.forEach((t, b) => rs.push({ en: [X(b), 0.12, lado + 0.35], texto: t, color: COL[1] }));
    if (k > 2) LADOS.forEach((t, c) => rs.push({ en: [ancho / 2 + 0.55, 0.3, Z(c)], texto: t, color: COL[2] }));
    rs.push({ en: [X(sel.b), Y(sel.a) + 0.1, Z(sel.c) + (sel.c ? -1 : 1) * (f / 2 + 0.25)], texto: sel.nombre, color: 'c-d' });
    return { total: ts.length, sel, cs, rs, escala: mezcla(0.66, 0.6, s), centro: [0, mezcla(1.4, 1.9, s), 0], vista: { giro: -34, inclinacion: 22 },
      alt: `La maqueta de un edificio con ${ts.length} departamentos de ${['A', 'A × B', 'A × B × C'][k - 1]}. El señalado es ${sel.nombre}${sel.c ? ', en la parte de atrás' : ''}.` };
  }

  function escTalleres(k, s, i) {
    const q = talleres(k), sel = q.xs[i], cs = [], rs = [];
    const H = j => 0.03 + j * 0.015 + s * (1.75 + 1.2 * j);
    cs.push(caja('patio', [0, -0.08, -0.2], [5.9, 0.14, 5.6], { mat: 'patio' }));
    for (let j = 0; j < k; j++) {
      const c = CIRC[j];
      cs.push(cil(`disco${j}`, [c.x, H(j), c.z], [2 * RADIO, 0.012, 2 * RADIO], { color: COL[j], opaco: 0.26 }));
      cs.push({ id: `borde${j}`, tipo: 'aro', en: [c.x, H(j), c.z], tam: [2 * RADIO, 2 * RADIO, 2 * RADIO], color: COL[j] });
      const lado = [[-1, 0.5], [1, 0.5], [0, -1]][j], n = Math.hypot(...lado);
      rs.push({ en: [c.x + lado[0] / n * RADIO, H(j) + 0.12, c.z + lado[1] / n * RADIO], texto: `${NOMBRES[j]}: ${TALLERES[j]}`, color: COL[j] });
    }
    q.xs.forEach((a, n) => {
      const es = n === i, tope = a.en.length ? H(a.en[a.en.length - 1]) : 0;
      cs.push(cil(`a${n}-cuerpo`, [a.x, 0.24, a.z], [0.32, 0.44, 0.32], es ? { color: 'c-d' } : { mat: 'alumno' }), esf(`a${n}-cabeza`, [a.x, 0.59, a.z], 0.3, { mat: 'piel' }));
      cs.push(Object.assign(esf(`a${n}-pelo`, [a.x, 0.66, a.z - 0.02], 0.3, { mat: 'pelo' }), { tam: [0.32, 0.22, 0.32] }));
      cs.push(cil(`a${n}-hilo`, [a.x, tope / 2, a.z], [es ? 0.05 : 0.025, Math.max(0.01, tope), es ? 0.05 : 0.025], es ? { color: 'c-d' } : { mat: 'hilo' }));
      a.en.forEach(j => cs.push(cil(`a${n}-f${j}`, [a.x, H(j) + 0.04, a.z], [0.46, 0.08, 0.46], { color: COL[j] })));
    });
    rs.push({ en: [sel.x, 0.12, sel.z + 0.3], texto: sel.nombre, color: 'c-d' });
    return { total: q.xs.length, sel: { nombre: sel.nombre, en: sel.en }, n: q.n, fichas: q.fichas, conFicha: q.conFicha, cs, rs,
      escala: mezcla(0.82, 0.62, s), centro: [0, H(k - 1) / 2 - 0.2, -0.2], vista: { giro: -24, inclinacion: 32 },
      alt: `Nueve alumnos en un patio y ${k === 1 ? 'una lámina redonda' : `${k} láminas redondas`}: ${TALLERES.slice(0, k).join(', ')}. Fichas en cada una: ${q.n.join(', ')}. ${sel.nombre} tiene ${sel.en.length}.` };
  }

  // Cajas de vidrio: lo juntado (s = 0) deja la pelota justo detrás de B y el dado justo detrás de C.
  function medidasCajas(k, s) {
    const m = (a, b) => mezcla(a, b, s);
    const A = { en: [0, 0, 0], tam: [m(3.0, 4.7), m(2.2, 2.3), m(2.9, 3.0)] };
    const B = { en: [m(0.15, 0.85), 0.1, m(0.42, 0.05)], tam: [m(2.1, 2.7), 1.6, m(1.75, 1.8)] };
    const C = { en: [B.en[0] + m(0.2, 0.62), 0.2, B.en[2] + m(0.38, 0.1)], tam: [m(1.05, 1.1), 1.1, m(0.8, 1.0)] };
    // Al separarse, la pelota y el dado salen primero de costado y después avanzan: así no atraviesan ninguna caja.
    const u = Math.min(1, s / 0.6), w = Math.max(0, (s - 0.6) / 0.4);
    return { cajas: [A, B, C].slice(0, k), pelota: [mezcla(-0.35, -1.65, u), 0.42, mezcla(-1.0, 0.2, w)], dado: [B.en[0] + mezcla(0.05, -0.85, u), 0.42, B.en[2] - mezcla(0.45, 0.1, w)], trompo: [C.en[0], 0.28, C.en[2]] };
  }
  function escCajas(k, s, i) {
    const q = cajas(k), sel = q.xs[i], M = medidasCajas(k, s), cs = [], rs = [];
    cs.push(caja('mesa', [0, -0.12, 0], [M.cajas[0].tam[0] + 1.3, 0.16, 4.1], { mat: 'madera' }), caja('pano', [0, -0.03, 0], [M.cajas[0].tam[0] + 0.7, 0.03, 3.5], { mat: 'pano' }));
    M.cajas.forEach((b, j) => {
      const [x, y, z] = b.en, [w, h, f] = b.tam, g = [0.075, 0.06, 0.05][j], es = sel.caja === j;
      cs.push(caja(`c${j}-vidrio`, [x, y + h / 2, z], [w, h, f], { color: COL[j], opaco: 0.09 }));
      cs.push(caja(`c${j}-base`, [x, y + 0.03, z], [w, 0.05, f], es ? { color: 'c-d' } : { mat: 'loncheraClara' }));
      for (const u of [-1, 1]) for (const v of [-1, 1]) {
        cs.push(caja(`c${j}x${u}${v}`, [x, y + (u + 1) / 2 * h, z + v * f / 2], [w + g, g, g], { color: COL[j] }));
        cs.push(caja(`c${j}y${u}${v}`, [x + u * w / 2, y + h / 2, z + v * f / 2], [g, h, g], { color: COL[j] }));
        cs.push(caja(`c${j}z${u}${v}`, [x + u * w / 2, y + (v + 1) / 2 * h, z], [g, g, f], { color: COL[j] }));
      }
      rs.push({ en: [x - w / 2, y + h + 0.12, z + f / 2], texto: NOMBRES[j], color: COL[j] });
    });
    const [px, py, pz] = M.pelota, [dx, dy, dz] = M.dado, [tx, ty, tz] = M.trompo, y0 = k > 1 ? 0 : -0.1, yt = [-0.2, -0.1, 0][k - 1];
    cs.push(esf('pelota', [px, py - 0.02, pz], 0.72, { mat: 'pelota' }), { id: 'franja', tipo: 'aro', en: [px, py - 0.02, pz], tam: [0.72, 1.6, 0.72], mat: 'blanco' });
    cs.push(caja('dado', [dx, dy + y0, dz], [0.52, 0.52, 0.52], { mat: 'blanco' }));
    const pt = (n, a, b, c) => cs.push(esf(`punto${n}`, [dx + a, dy + y0 + b, dz + c], 0.1, { mat: 'oscuro' }));
    pt(1, 0, 0.26, 0); pt(2, -0.12, 0.12, 0.26); pt(3, 0.12, -0.12, 0.26); pt(4, 0.26, 0.13, -0.13); pt(5, 0.26, 0, 0); pt(6, 0.26, -0.13, 0.13);
    pt(7, -0.26, 0.12, 0.12); pt(8, -0.26, -0.12, -0.12); pt(9, 0.12, 0.12, -0.26); pt(10, -0.12, -0.12, -0.26);
    cs.push({ id: 'trompo', tipo: 'cono', en: [tx, ty + yt + 0.3, tz], tam: [0.56, -0.46, 0.56], mat: 'trompo' }, cil('trompo-t', [tx, ty + yt + 0.57, tz], [0.56, 0.1, 0.56], { mat: 'trompoClaro' }));
    cs.push(cil('trompo-c', [tx, ty + yt + 0.68, tz], [0.14, 0.16, 0.14], { mat: 'trompo' }), cil('trompo-p', [tx, ty + yt + 0.04, tz], [0.04, 0.12, 0.04], { mat: 'oscuro' }));
    const lugar = { pelota: [px, 0.08, pz, 0.95], dado: [dx, dy + y0 - 0.25, dz, 0.9], trompo: [tx, ty + yt, tz, 0.76] }[sel.id];
    cs.push({ id: 'marca', tipo: 'aro', en: lugar ? lugar.slice(0, 3) : [0, 0, 0], tam: lugar ? [lugar[3], 1.6, lugar[3]] : [1, 1, 1], color: 'c-d', oculto: !lugar });
    const alto = { pelota: 0.95, dado: 0.85 + y0, trompo: 1.12 + yt }[sel.id];
    const b = sel.caja ? M.cajas[sel.caja] : null;
    rs.push({ en: b ? [b.en[0], 0.12, b.en[2] + b.tam[2] / 2] : [lugar[0], alto, lugar[2]], texto: b ? `caja ${sel.nombre}` : sel.nombre, color: 'c-d' });
    return { total: q.xs.length, sel, n: q.n, cs, rs, escala: mezcla(0.92, 0.76, s), centro: [0, 0.9, 0], vista: { giro: -12, inclinacion: 14 },
      alt: `${k === 1 ? 'Una caja de vidrio' : `${k} cajas de vidrio, una dentro de otra`}, con una pelota, un dado y un trompo. La caja A tiene ${q.n[0]} elementos. Señalado: ${sel.nombre}, que es elemento de ${NOMBRES[sel.padre]}.` };
  }

  const ESC = { loncheras: escLoncheras, edificio: escEdificio, talleres: escTalleres, cajas: escCajas };
  const totales = { loncheras: k => 2 ** k, edificio: k => trios(k).length, talleres: () => ALUMNOS.length, cajas: k => cajas(k).xs.length };
  function escena(v) {
    const caso = ESC[v && v.caso] ? v.caso : 'loncheras', k = Math.round(acotar(Number(v.k), 1, 3)), s = acotar(Number(v.s), 0, 1), t = acotar(Number(v.t), 0, 1);
    const total = totales[caso](k), i = Math.min(total - 1, Math.floor(t * total + 1e-9));
    const { cs, rs, escala, centro, vista, alt, ...resto } = ESC[caso](k, s, i);
    return Object.assign({ caso, k, s, i }, resto, { datos: { caso, escala, centro, vista, alt, cuerpos: cs, rotulos: rs } });
  }
  // ¿Dos casos muestran lo mismo? El mismo lugar, los mismos que entran, la misma separación y el mismo señalado. Sirve a
  // los retos que piden guardar: el recorrido puede seguir corriendo, pero lo guardado ya no cambia.
  function mismo(a, b) {
    if (!a || !b) return false;
    const x = escena(a), y = escena(b);
    return x.caso === y.caso && x.k === y.k && x.s === y.s && x.i === y.i;
  }
  return { CASOS, NOMBRES, LONCHERA, TALLERES, CIRC, RADIO, ALUMNOS, llaves, subconjuntos, trios, talleres, cajas, medidasCajas, escena, mismo };
});
