/*
 * Teoría de «Simetría en el plano y en el espacio» (geometria.simetria). Molde: docs/teoria.md.
 * Propuesta: docs/etapa15/propuesta-geometria.md (etapa 15, 10 dic 2026; criterio delegado). Fuente: programa de
 * Erlangen (Klein, 1872): una transformación se estudia por lo que conserva. Investigación previa (por verificar,
 * todo recalculado): docs/investigacion/etapa15/geometria.simetria.md.
 * Compañera: Neri (nutria). Pieza: geo-figura (los objetos, hoja, banderín, espejos y canica, son dibujos de prueba).
 *
 * Ficha de tarea
 *   Promesa: construir el simétrico de un punto respecto de una recta, de un punto y de un plano con su condición (la
 *     perpendicular y la misma distancia; el centro en la mitad), saber qué resulta de dos reflejos seguidos y decidir
 *     si una figura o un sólido tiene eje, centro o plano de simetría.
 *   Persona y condiciones: postulante de 5.º de secundaria, celular a 360 px, sin audio, quizás sin conexión.
 *   Resultado observable: halla simétricos en coordenadas (ejes, rectas x = h, y = k, y = x, un centro, un plano), ejes
 *     y centros de una figura, la traslación o el giro de dos reflejos, planos de simetría de un sólido y un recorrido
 *     mínimo con una reflexión.
 *   Orden de atención: 1.º la figura y su lectura · 2.º la pregunta · acción: «Comprobar» · fondo: Neri.
 *   Duda que resuelve: «¿reflejar es pasar al otro lado en horizontal?»: no; se cruza por la perpendicular al eje.
 *
 * Notación (propuesta §5; va también en `letras`): P, A, B, C, D puntos; P′ («P prima») la imagen de P; P″ la imagen de
 * la imagen; O el centro de simetría o el cruce de dos ejes; M el punto del eje en la mitad de PP′; r y s las rectas que
 * hacen de eje; (x; y; z) coordenadas, z la altura; h y k la abscisa y la ordenada de la referencia (la recta x = h, la
 * recta y = k, el centro O(h; k)); c la altura de un plano horizontal; d la separación de dos ejes paralelos; θ el
 * ángulo entre dos ejes; n el número de lados.
 * Colores (un color por papel en toda la unidad; propuesta §6): naranja (c-o) el punto o la figura original; turquesa
 * (c-i) la referencia: el eje, el centro o el plano; violeta (c-f) la imagen, lo que se pide; carmín (c-h) los ángulos.
 * Sin verde. En las figuras de Predice y de los ejemplos, lo pedido no se dibuja. En la idea 3, el segundo eje y la
 * imagen intermedia van en tinta. La prueba de la unidad (simetria.test.js) lo comprueba.
 * Códigos: BG10 y BG11 documentados (Moravcová y otros, 2021); GE-SIM-oblicuo documentado (Götz y Gasteiger, 2022);
 * los demás GE-SIM, hipótesis (docs/investigacion/geometria-ideas-erroneas.md y la investigación de la etapa 15).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/geo-figura.js'))
    : fabrica(root.Kit, root.Kit.piezas['geo-figura']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, G) {
  'use strict';
  const U = G.util;
  const PZ = 'geo-figura';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const casi = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  const exacto = x => casi(Math.round(x * 100) / 100, x);
  const ig = x => (exacto(x) ? ' = ' : ' ≈ ');
  const par = p => `(${f(p[0])}; ${f(p[1])})`;
  const tri = p => `(${f(p[0])}; ${f(p[1])}; ${f(p[2])})`;
  // Un negativo dentro de una cuenta va entre paréntesis: «2 · 3 − (−4)», nunca «− −4».
  const pn = x => (x < 0 ? `(${f(x)})` : f(x));
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dH = t => ({ v: 'c-h', t }), dF = t => ({ v: 'c-f', t });
  const Y = '   y   ', FL = '   →   ', RL = '   ·   ', SEP = '   ·   ';
  // Una relación que no se parte en dos líneas: sus espacios pasan a espacios duros (como en Polígonos regulares).
  const junto = x => (typeof x === 'string' ? (x === Y || x === FL || x === RL ? x : x.replace(/(?<! ) (?! )/g, ' ')) : Array.isArray(x) ? x.map(junto) : x && x.t ? Object.assign({}, x, { t: junto(x.t) }) : x);
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  const pt = (id, p, o = {}) => Object.assign({ id, x: p[0], y: p[1], z: p[2] }, o);
  const mueve = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
  const enPantalla = (datos, p) => G.aPantalla(datos, p);
  const alPlano = (datos, q) => G.aPlano(datos, q);
  const FG = (datos, estado = {}) => ({ pieza: PZ, datos, estado });

  // ---------- Las cuentas de la unidad (regla 1: todo número sale de aquí) ----------
  const refV = (p, h) => [2 * h - p[0], p[1]];          // reflejo en la recta vertical x = h
  const refH = (p, k) => [p[0], 2 * k - p[1]];          // reflejo en la recta horizontal y = k
  const refD = p => [p[1], p[0]];                       // reflejo en la recta y = x
  const refO = (p, o) => p.map((v, i) => 2 * o[i] - v); // simétrico respecto del punto o (también con tres coordenadas)
  const medio = (p, q) => p.map((v, i) => (v + q[i]) / 2);
  const dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
  // Reflejo de q en la recta que pasa por A con dirección de a grados.
  const refleja = (q, A, a) => {
    const c = Math.cos(U.rad(2 * a)), sn = Math.sin(U.rad(2 * a)), x = q[0] - A[0], y = q[1] - A[1];
    return [A[0] + c * x + sn * y, A[1] + sn * x - c * y];
  };

  // ---------- Opciones ----------
  // Con texto (un punto, una recta, una frase): la correcta y los errores que dan un texto distinto; hasta cuatro.
  function opsT(bien, malos) {
    const vistos = new Set([bien]), out = [{ id: 'c', texto: bien, correcta: true }];
    for (const m of malos) { if (!m || vistos.has(m.texto)) continue; vistos.add(m.texto); out.push(m); }
    return out.slice(0, 4);
  }
  const opcionesTexto = opsT;
  // Con número: además, ningún distractor a menos del 2 % de la correcta ni negativo.
  function ops(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]), out = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (!Number.isFinite(d.valor) || d.valor <= 0 || Math.abs(d.valor - correcta) < 0.02 * Math.abs(correcta)) continue;
      const txt = fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt); out.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera });
    }
    return out.slice(0, 4);
  }
  // «Ahora tú» no repite un ejemplo de su idea ni la predicción (lección 8): firma de números y pregunta.
  const firmaDe = t => { const q = Kit.plano(t); return `${(q.match(/−?\d+(?:,\d+)?/g) || []).join(' ')}|${((q.match(/¿[^?]*\?/g) || []).pop() || '').replace(/−?\d+(?:,\d+)?/g, '#')}`; };
  const firmasDe = (ejs, mas = []) => new Set(ejs.map(e => firmaDe(e.enunciado)).concat(mas.map(firmaDe)));
  // Ni repite un punto ni los números de los primeros casos de «Así se resuelve» (lector en frío, 10 dic: el primer
  // «Ahora tú» de la idea 1 volvía a pedir P(−1; 5), el punto del primer «Así se resuelve»).
  const tuplasDe = t => (Kit.plano(t).match(/\((−?\d+(?:,\d+)?(?:; −?\d+(?:,\d+)?)+)\)/g) || []);
  const numsDe = t => (Kit.plano(t).match(/−?\d+(?:,\d+)?/g) || []).join(' ');
  function deResuelve(fn, s) {
    const out = new Set();
    for (const k of new Set([0, 1, 2, s])) { try { const e = fn(k).enunciado; tuplasDe(e).forEach(x => out.add(x)); if (numsDe(e)) out.add(`#${numsDe(e)}`); } catch (e) { /* sin caso */ } }
    return out;
  }
  const repite = (t, evitar) => !!evitar && (tuplasDe(t).some(x => evitar.has(x)) || (!!numsDe(t) && evitar.has(`#${numsDe(t)}`)));
  function conCuatro(caso, r, vetadas, evitar) {
    for (let i = 0; i < 400; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && !(vetadas && vetadas.has(firmaDe(c.pregunta))) && !repite(c.pregunta, evitar)) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  // Un ejemplo resuelto: pasos = [[texto, ecuacion?], …].
  const ej = (nivel, titulo, enunciado, datos, figura, pasos, respuesta) => Object.assign({ nivel, titulo, enunciado, datos,
    solucion: pasos.map(([texto, ecuacion]) => (ecuacion ? { texto, ecuacion: junto(ecuacion) } : { texto })), respuesta: junto(respuesta) }, figura ? { figura: FG(figura) } : {});

  // ---------- Figuras en la cuadrícula (geo-figura) ----------
  //   pts: [[id, [x, y], rótulo (sin él, el id; null: sin letra), color, lado en grados, más props]] · ejeV: h (la recta
  //   x = h, en turquesa) · ejeH: k · diag: la recta y = x · segs: [[de, a, props]] · rots, regs, angs, circs: tal cual.
  //   La vista sale de los puntos y de los ejes, con margen; coord: false quita los ejes de coordenadas.
  // Acomoda los rótulos que no traen lugar fijo (cierre, 10 dic: en las figuras generadas, «P(−1; 5)» caía sobre el eje y,
  // y «y = 1», sobre los ejes de coordenadas). Prueba lugares alrededor de cada punto, y los dos extremos de cada eje
  // turquesa, y se queda con el primero que no pisa un trazo, otro rótulo, un punto ni el borde. Ancho como Kit.trazo.
  const anchoTxt = t => { let w = 0; for (const ch of String(t)) w += /\s/.test(ch) ? 0.28 : /[0-9]/.test(ch) ? 0.56 : /[ilI.,:;'|!]/.test(ch) ? 0.28 : /[mwMW%]/.test(ch) ? 0.82 : 0.55; return w * 16 * 1.05; };
  function acomoda(d, autoPts, autoRots) {
    const g = G.geometria(d), trazos = [], cajas = [];
    if (d.ejes) {
      trazos.push([[g.X(g.x0), g.Y(0)], [g.X(g.x1) + 8, g.Y(0)]], [[g.X(0), g.Y(g.y0)], [g.X(0), g.Y(g.y1) - 8]]);
      cajas.push({ x0: g.X(g.x1) - 10, x1: g.X(g.x1) + 4, y0: g.Y(0) - 20, y1: g.Y(0) - 6 }, { x0: g.X(0) + 6, x1: g.X(0) + 20, y0: g.Y(g.y1) - 10, y1: g.Y(g.y1) + 8 });
    }
    for (const sg of d.segmentos || []) { const a = g.S(sg.de), b = g.S(sg.a); if (a && b) trazos.push([a, b]); }
    const pts = (d.puntos || []).filter(q => !q.sinPunto).map(q => [q.id, g.S(q.id)]);
    const libre = c => c.x0 >= 2 && c.x1 <= 318 && c.y0 >= 2 && c.y1 <= g.alto - 2
      && !cajas.some(b => !(c.x1 + 2 < b.x0 || b.x1 + 2 < c.x0 || c.y1 + 2 < b.y0 || b.y1 + 2 < c.y0))
      && !pts.some(([id, p]) => id !== c.id && p && p[0] > c.x0 - 4 && p[0] < c.x1 + 4 && p[1] > c.y0 - 4 && p[1] < c.y1 + 4)
      && !trazos.some(([a, b]) => { for (let t = 0; t <= 1; t += 0.01) { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (x > c.x0 - 2 && x < c.x1 + 2 && y > c.y0 - 2 && y < c.y1 + 2) return true; } return false; });
    const cajaR = r => { const p = g.S([r.x, r.y, 0]), w = anchoTxt(r.texto), x0 = r.ancla === 'start' ? p[0] : r.ancla === 'end' ? p[0] - w : p[0] - w / 2; return { x0, x1: x0 + w, y0: p[1] - 8, y1: p[1] + 7 }; };
    for (const r of d.rotulos || []) {
      const ops = autoRots.has(r) ? r.opciones : [r];
      const bien = ops.find(x => libre(cajaR(Object.assign({}, r, x)))) || ops[0];
      Object.assign(r, { x: bien.x, y: bien.y, ancla: bien.ancla }); delete r.opciones;
      cajas.push(cajaR(r));
    }
    const cajaP = (q, lado, lejos) => { const [x, y] = g.S(q.id), a = lado * Math.PI / 180, dl = 15 + lejos, w = anchoTxt(q.rotulo), cx = x + Math.cos(a) * dl, cy = y - Math.sin(a) * dl; return { id: q.id, x0: cx - w / 2, x1: cx + w / 2, y0: cy - 8, y1: cy + 7 }; };
    const orden = (d.puntos || []).filter(q => q.rotulo).sort((a, b) => autoPts.has(a) - autoPts.has(b));
    for (const q of orden) {
      if (autoPts.has(q)) {
        const w = anchoTxt(q.rotulo), lados = [[q.lado === undefined ? 90 : q.lado, +q.lejos || 0], [90, 0], [-90, 0], [45, 0], [135, 0], [-45, 0], [-135, 0], [0, w / 2 - 8], [180, w / 2 - 8], [90, 12], [-90, 12], [45, 14], [135, 14], [-45, 14], [-135, 14], [0, w / 2 + 6], [180, w / 2 + 6], [90, 26], [-90, 26], [45, 30], [135, 30], [-45, 30], [-135, 30], [0, w / 2 + 22], [180, w / 2 + 22]];
        const bien = lados.find(([l, j]) => libre(cajaP(q, l, j))) || lados[0];
        q.lado = bien[0]; if (bien[1]) q.lejos = Math.round(bien[1]); else delete q.lejos;
      }
      cajas.push(cajaP(q, q.lado === undefined ? 90 : q.lado, +q.lejos || 0));
    }
    return d;
  }
  function fig2(o) {
    const pts = o.pts || [], xs = [], ys = [];
    for (const p of pts) { xs.push(p[1][0]); ys.push(p[1][1]); }
    if (o.ejeV !== undefined) xs.push(o.ejeV);
    if (o.ejeH !== undefined) ys.push(o.ejeH);
    if (o.ejeV2 !== undefined) xs.push(o.ejeV2);
    if (o.ejeH2 !== undefined) ys.push(o.ejeH2);
    if (o.coord !== false) { xs.push(0); ys.push(0); }
    const m = o.margen === undefined ? 1.6 : o.margen;
    const v = o.vista || { x: [Math.min(...xs) - m, Math.max(...xs) + m], y: [Math.min(...ys) - m, Math.max(...ys) + m] };
    const autoPts = new Set(), autoRots = new Set();
    const puntos = pts.map(([id, p, rot, color, lado, mas]) => { const q = Object.assign(pt(id, p, { rotulo: rot === undefined ? id : rot || undefined, color, lado: lado === undefined ? 90 : lado }), mas || {}); autoPts.add(q); return q; });
    const segmentos = (o.segs || []).map(([de, a, x]) => Object.assign({ de, a }, x)), rotulos = (o.rots || []).slice();
    const eje = (id, a, b, texto, rx, ry, ancla, color = 'i') => {
      puntos.push(pt(`~${id}a`, a, { sinPunto: true }), pt(`~${id}b`, b, { sinPunto: true }));
      segmentos.unshift({ de: `~${id}a`, a: `~${id}b`, color, grosor: 'variable' });
      if (texto) { const r = { x: rx, y: ry, texto, color, ancla }; if (Array.isArray(rx)) { r.opciones = rx.map(([x, y, an]) => ({ x, y, ancla: an })); Object.assign(r, r.opciones[0]); autoRots.add(r); } rotulos.push(r); }
    };
    if (o.ejeV !== undefined) eje('v', [o.ejeV, v.y[0]], [o.ejeV, v.y[1]], o.rotV === undefined ? `x = ${f(o.ejeV)}` : o.rotV, [v.y[1] - 0.5, v.y[0] + 0.5, v.y[1] - 1.5, v.y[0] + 1.5, (v.y[0] + v.y[1]) / 2].flatMap(y => (o.ejeV2 > o.ejeV ? [[o.ejeV - 0.25, y, 'end'], [o.ejeV + 0.25, y, 'start']] : [[o.ejeV + 0.25, y, 'start'], [o.ejeV - 0.25, y, 'end']])));
    if (o.ejeH !== undefined) eje('h', [v.x[0], o.ejeH], [v.x[1], o.ejeH], o.rotH === undefined ? `y = ${f(o.ejeH)}` : o.rotH, [-0.8, 0.8, -1.3, 1.3].flatMap(dy => [[v.x[0] + 0.15, o.ejeH + dy, 'start'], [v.x[1] - 0.15, o.ejeH + dy, 'end'], ...[0.5, 0.25, 0.75].map(t => [v.x[0] + (v.x[1] - v.x[0]) * t, o.ejeH + dy, 'middle'])]));
    // Un segundo eje (idea 3), en tinta: ejeV2 o ejeH2 (cierre, 10 dic: el ejemplo 6 nombraba x = 4 y no la dibujaba).
    if (o.ejeV2 !== undefined) eje('w', [o.ejeV2, v.y[0]], [o.ejeV2, v.y[1]], `x = ${f(o.ejeV2)}`, [v.y[1] - 0.5, v.y[0] + 0.5, v.y[1] - 1.5, v.y[0] + 1.5, (v.y[0] + v.y[1]) / 2].flatMap(y => [[o.ejeV2 + 0.15, y, 'start'], [o.ejeV2 - 0.15, y, 'end']]), undefined, undefined, null);
    if (o.ejeH2 !== undefined) eje('g', [v.x[0], o.ejeH2], [v.x[1], o.ejeH2], `y = ${f(o.ejeH2)}`, [-0.8, 0.8, -1.3, 1.3].flatMap(dy => [[v.x[0] + 0.15, o.ejeH2 + dy, 'start'], [v.x[1] - 0.15, o.ejeH2 + dy, 'end'], ...[0.5, 0.25, 0.75].map(t => [v.x[0] + (v.x[1] - v.x[0]) * t, o.ejeH2 + dy, 'middle'])]), undefined, undefined, null);
    if (o.diag) { const a = Math.max(v.x[0], v.y[0]), b = Math.min(v.x[1], v.y[1]); eje('d', [a, a], [b, b], 'y = x', b - 0.2, b - 1.1, 'start'); }
    return acomoda({ alt: o.alt, vista: v, cuadricula: { paso: 1 }, ejes: o.coord !== false, alto: o.alto, puntos, segmentos, regiones: o.regs, angulos: o.angs, circulos: o.circs, rotulos }, autoPts, autoRots);
  }
  const pc = (id, p) => `${id}${par(p)}`;
  // El banderín (una marca que no tiene ninguna simetría): con él se ve si la imagen quedó volteada o solo girada. Su
  // punta P es el primer punto.
  const BAND = [[0, 0], [-1.5, 0.5], [-2, -1], [-1, -2], [-0.5, -1]];
  // El palo del banderín (ideas 2 y 3; lector en frío, 10 dic: sin palo no se reconocía): sigue el lado del banderín que
  // va de (−1,5; 0,5) a (−2; −1) y sobresale por los dos extremos. Se transforma igual que el banderín.
  const PALO = [[-1.25, 1.25], [-2.3, -1.9]];
  const conPalo = (pref, extremos, o = {}) => ({ puntos: [pt(`${pref}a`, extremos[0], { sinPunto: true }), pt(`${pref}b`, extremos[1], { sinPunto: true })],
    segmento: Object.assign({ de: `${pref}a`, a: `${pref}b`, grosor: 'contorno' }, o) });

  // ---------- Datos (contrato, punto 13): una línea por dato, herramientas y no el paso hecho ----------
  const D = {
    per: 'Simétrico respecto de una recta: P′ está en la perpendicular al eje por P, a igual distancia y del otro lado.',
    ex: 'Respecto del eje x: (x; y) → (x; −y).',
    ey: 'Respecto del eje y: (x; y) → (−x; y).',
    xh: 'Respecto de la recta x = h: (x; y) → (2h − x; y).',
    yk: 'Respecto de la recta y = k: (x; y) → (x; 2k − y).',
    yx: 'Respecto de la recta y = x: (x; y) → (y; x).',
    med: 'El eje es la mediatriz de PP′: pasa por su punto medio y lo corta en ángulo recto.',
    pm: 'Punto medio de (x₁; y₁) y (x₂; y₂): ((x₁ + x₂) ÷ 2; (y₁ + y₂) ÷ 2).',
    dist: 'Distancia entre (x₁; y₁) y (x₂; y₂): √((x₂ − x₁)² + (y₂ − y₁)²).',
    cons: 'Una reflexión conserva las distancias: un segmento y su imagen miden lo mismo.',
    recto: 'El camino más corto entre dos puntos es el segmento que los une.',
    area: 'Área de un triángulo: base por altura entre 2.',
    cen: 'Simétrico respecto de un punto O: O es el punto medio de PP′.',
    oh: 'Respecto del punto O(h; k): (x; y) → (2h − x; 2k − y).',
    or: 'Respecto del origen (0; 0): (x; y) → (−x; −y).',
    tc: 'Una figura tiene centro de simetría si, al girarla media vuelta alrededor de ese punto, cae sobre sí misma.',
    te: 'Una figura tiene un eje de simetría si, al reflejarla en esa recta, cae sobre sí misma.',
    para: 'En un paralelogramo, las diagonales se cortan en su punto medio.',
    dpar: 'Dos reflejos en ejes paralelos separados d: una traslación de 2d, del primer eje hacia el segundo.',
    dcor: 'Dos reflejos en ejes que se cortan en O con ángulo θ: un giro de 2θ alrededor de O.',
    orden: 'Primero se refleja en la primera recta que nombra el problema; después, lo que salió se refleja en la segunda.',
    mov: 'Una traslación desliza la figura sin girarla; un giro la hace dar vuelta alrededor de un punto fijo.',
    sep: 'Separación de las rectas x = h₁ y x = h₂: la diferencia entre h₂ y h₁, sin signo.',
    pl: 'Simétrico respecto de un plano: P′ está en la perpendicular al plano por P, a igual distancia y del otro lado.',
    xyz: 'Coordenadas en el espacio: (x; y; z); el piso es el plano xy y z es la altura.',
    pxy: 'Respecto del plano xy: (x; y; z) → (x; y; −z).',
    pxz: 'Respecto del plano xz: (x; y; z) → (x; −y; z).',
    pyz: 'Respecto del plano yz: (x; y; z) → (−x; y; z).',
    pzc: 'Respecto del plano horizontal z = c: (x; y; z) → (x; y; 2c − z).',
    d3: 'Distancia entre (x₁; y₁; z₁) y (x₂; y₂; z₂): √((x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²).',
    tp: 'Un sólido tiene un plano de simetría si, al reflejarlo en ese plano, cae sobre sí mismo.',
    o3: 'Respecto del origen (0; 0; 0): (x; y; z) → (−x; −y; −z).',
    cons3: 'Un reflejo en un plano conserva las distancias: AQ = A′Q si Q está en el plano.',
  };

  // ======================= Idea 1: reflejo en una recta =======================
  // Objeto de la primera pantalla: una hoja cuadriculada con una marca de tinta (el banderín) y un doblez vertical.
  // Cambia: dónde va el doblez · Permanece: la marca · Progresa: P y P′ a igual distancia del doblez · Se reserva: un
  // doblez inclinado (Predice) · Debe verse: se cruza por la perpendicular, y la marca queda volteada.
  const P1 = [-3, 1], META1 = [5, 1];
  const hoja = k => {
    const orig = mueve(BAND, P1[0], P1[1]), img = orig.map(q => refV(q, k)), Pp = refV(P1, k);
    return {
      alt: `Una hoja cuadriculada con una marca de tinta y un doblez vertical: la esquina P de la marca y su imagen P′ quedan a ${f(k - P1[0])} del doblez, una a cada lado, y la marca reflejada queda volteada`,
      vista: { x: [-5.6, 8.6], y: [-3.5, 3.2] }, cuadricula: { paso: 1 }, alto: 210,
      puntos: [pt('P', P1, { rotulo: 'P', color: 'o', lado: 90 }), pt('Q', Pp, { rotulo: 'P′', color: 'f', lado: 90 }), pt('M', [k, P1[1]], { sinPunto: true }),
        pt('e1', [k, -2.5], { sinPunto: true }), pt('e2', [k, 3.2], { sinPunto: true })],
      regiones: [{ puntos: [[-5.5, -2.5], [8.5, -2.5], [8.5, 3.1], [-5.5, 3.1]], opacidad: 0.04, sinBorde: false },
        { puntos: orig, color: 'o', opacidad: 0.3, sinBorde: false }, { puntos: img, color: 'f', opacidad: 0.3, sinBorde: false }],
      circulos: [{ centro: META1, r: 0.5, discontinua: true }],
      segmentos: [{ de: 'e1', a: 'e2', color: 'i', grosor: 'variable' }, { de: 'P', a: 'M', discontinua: true, grosor: 'fino', marcas: 1 }, { de: 'M', a: 'Q', discontinua: true, grosor: 'fino', marcas: 1 }],
      // Abajo de la hoja, dónde está x = 0 (lector en frío, 10 dic: el control dice «doblez en x =» y la hoja no
      // mostraba dónde está x = 0).
      rotulos: [{ x: k + 0.25, y: -1.7, texto: 'doblez', color: 'i', ancla: 'start' }, { x: 0, y: -3.1, texto: 'x = 0', ancla: 'middle' }],
    };
  };
  const PRED1 = 'Ahora el doblez es inclinado: pasa por (0; 0) y por (4; 4). La esquina P de la marca está en (5; 1). Al doblar la hoja, ¿dónde cae su imagen P′?';
  const oblicuo = (o = {}) => {
    const P = [5, 1], Q = [1, 5], M = [3, 3], k = o.pasos || {};
    return {
      alt: o.alt || 'Una hoja cuadriculada con un doblez inclinado que pasa por (0; 0) y por (4; 4), y el punto P en (5; 1)',
      vista: { x: [-1.6, 7.2], y: [-1.6, 6.8] }, cuadricula: { paso: 1 }, ejes: true, alto: 290,
      puntos: [pt('P', P, { rotulo: 'P(5; 1)', color: 'o', lado: -90 }), pt('e1', [-1.2, -1.2], { sinPunto: true }), pt('e2', [6.4, 6.4], { sinPunto: true }),
        ...(o.sol ? [pt('M', M, { rotulo: 'M(3; 3)', lado: 180, lejos: 22, desde: k.m || 0 }), pt('Q', Q, { rotulo: 'P′(1; 5)', color: 'f', lado: 45, desde: k.q || 0 })] : [])],
      segmentos: [{ de: 'e1', a: 'e2', color: 'i', grosor: 'variable' },
        ...(o.sol ? [{ de: 'P', a: 'M', discontinua: true, marcas: 1, desde: k.m || 0 }, { de: 'M', a: 'Q', discontinua: true, marcas: 1, desde: k.q || 0 }] : [])],
      angulos: o.sol ? [{ en: 'M', de: 'e2', a: 'P', color: 'h', desde: k.m || 0 }] : [],
      rotulos: [{ x: 5.6, y: 4.6, texto: 'doblez', color: 'i', ancla: 'start' }],
    };
  };
  const reglaAxial = () => ({
    alt: 'Un punto P, el eje r y el simétrico P′: el segmento PP′ corta al eje en ángulo recto en M, y PM mide lo mismo que MP′',
    vista: { x: [-4.4, 4.4], y: [-2.2, 2.6] }, alto: 190,
    puntos: [pt('P', [-3, 0.5], { rotulo: 'P', color: 'o', lado: 90 }), pt('Q', [3, 0.5], { rotulo: 'P′', color: 'f', lado: 90 }), pt('M', [0, 0.5], { rotulo: 'M', lado: -45, lejos: 4 }),
      pt('e1', [0, -2.2], { sinPunto: true }), pt('e2', [0, 2.6], { sinPunto: true })],
    segmentos: [{ de: 'e1', a: 'e2', color: 'i', grosor: 'variable' }, { de: 'P', a: 'M', discontinua: true, marcas: 1 }, { de: 'M', a: 'Q', discontinua: true, marcas: 1 }],
    angulos: [{ en: 'M', de: 'e2', a: 'P', color: 'h' }],
    rotulos: [{ x: 0.3, y: 2.1, texto: 'eje r', color: 'i', ancla: 'start' }],
  });

  // Ejemplos de la idea 1. Cuentas rehechas aparte (simetria.test.js, «ejemplos»: cada simétrico se rehace con el pie
  // de la perpendicular, sin las fórmulas de la unidad; distancias y áreas, con sus coordenadas).
  const EJ1 = [
    ej(1, 'Reflejo en el eje x', 'Halla el simétrico de P(3; 4) respecto del eje x.', [D.per, D.ex, D.ey],
      fig2({ alt: 'El punto P(3; 4) y el eje x, que hace de eje de simetría', pts: [['P', [3, 4], pc('P', [3, 4]), 'o']], ejeH: 0, rotH: null, vista: { x: [-1.6, 5.6], y: [-5.2, 5.4] } }),
      [['El eje x es horizontal, así que la perpendicular por P es vertical. P está 4 arriba del eje: su simétrico queda 4 abajo, con la misma x.', ['(3; 4) → ', dF('(3; −4)')]]],
      ['P′ = ', dF('(3; −4)')]),
    ej(1, 'Reflejo en el eje y', 'Halla el simétrico de P(−5; 2) respecto del eje y.', [D.per, D.ex, D.ey],
      fig2({ alt: 'El punto P(−5; 2) y el eje y, que hace de eje de simetría', pts: [['P', [-5, 2], pc('P', [-5, 2]), 'o']], ejeV: 0, rotV: null, vista: { x: [-6.8, 6.8], y: [-1.6, 3.8] } }),
      [['El eje y es vertical: se cruza en horizontal. P está 5 a la izquierda del eje; su simétrico queda 5 a la derecha, con la misma y.', ['(−5; 2) → ', dF('(5; 2)')]]],
      ['P′ = ', dF('(5; 2)')]),
    ej(1, 'Un eje vertical corrido', 'Halla el simétrico de P(1; 3) respecto de la recta x = 4.', [D.per, D.xh, D.yk],
      fig2({ alt: 'El punto P(1; 3) y la recta vertical x = 4, que hace de eje de simetría', pts: [['P', [1, 3], pc('P', [1, 3]), 'o']], ejeV: 4, vista: { x: [-1.6, 8.6], y: [-1.6, 5.2] } }),
      [['El eje es vertical, con h = 4: la y no cambia y la x pasa al otro lado del eje.', ['2 · 4 − 1 = 7']],
        ['P estaba 3 a la izquierda de la recta; su simétrico queda 3 a la derecha.', ['(1; 3) → ', dF('(7; 3)')]]],
      ['P′ = ', dF('(7; 3)')]),
    ej(1, 'Un eje horizontal corrido', 'Halla el simétrico de P(2; 5) respecto de la recta y = 1.', [D.per, D.xh, D.yk],
      fig2({ alt: 'El punto P(2; 5) y la recta horizontal y = 1, que hace de eje de simetría', pts: [['P', [2, 5], pc('P', [2, 5]), 'o']], ejeH: 1, vista: { x: [-1.6, 5.6], y: [-4.4, 6.6] } }),
      [['El eje es horizontal, con k = 1: la x no cambia y la y pasa al otro lado del eje.', ['2 · 1 − 5 = −3']],
        ['P estaba 4 arriba de la recta; su simétrico queda 4 abajo.', ['(2; 5) → ', dF('(2; −3)')]]],
      ['P′ = ', dF('(2; −3)')]),
    ej(1, 'Un punto sobre el eje', 'El punto P(−2; 6) se refleja en la recta x = −2. ¿Dónde queda su simétrico?', [D.per, D.xh],
      fig2({ alt: 'El punto P(−2; 6), que está sobre la recta vertical x = −2', pts: [['P', [-2, 6], pc('P', [-2, 6]), 'o', 0, { lejos: 26 }]], ejeV: -2, rotV: null, rots: [{ x: -2.25, y: 0.9, texto: 'x = −2', color: 'i', ancla: 'end' }], vista: { x: [-5.6, 3.6], y: [-1.6, 7.6] } }),
      [['P tiene x = −2: está sobre el eje, a distancia cero. Su simétrico queda a distancia cero del otro lado: es el mismo punto.', ['2 · (−2) − (−2) = −2']]],
      ['P′ = ', dF('(−2; 6)'), ', el mismo punto']),
    ej(2, 'El eje inclinado y = x', 'Halla el simétrico de P(6; 2) respecto de la recta y = x, con la perpendicular y el punto medio.', [D.per, D.med, D.pm],
      fig2({ alt: 'El punto P(6; 2) y la recta inclinada y = x, que hace de eje de simetría', pts: [['P', [6, 2], pc('P', [6, 2]), 'o', -90]], diag: true, vista: { x: [-1.6, 7.6], y: [-1.6, 7.6] }, alto: 290 }),
      [['La recta y = x sube en diagonal; su perpendicular baja en diagonal. Desde P, 2 a la izquierda y 2 arriba se llega a M(4; 4), que está en el eje.'],
        ['M es el punto medio de PP′: el mismo paso otra vez, 2 a la izquierda y 2 arriba, da el simétrico.', ['(4 − 2; 4 + 2) = ', dF('(2; 6)')]]],
      ['P′ = ', dF('(2; 6)')]),
    ej(2, 'Hallar el eje', 'Una reflexión lleva P(−1; 3) a P′(7; 3). ¿Cuál es el eje de simetría?', [D.med, D.pm],
      fig2({ alt: 'Los puntos P(−1; 3) y P′(7; 3), a la misma altura', pts: [['P', [-1, 3], pc('P', [-1, 3]), 'o'], ['Q', [7, 3], pc('P′', [7, 3]), 'f']], vista: { x: [-3.4, 9.4], y: [-1.6, 5.2] } }),
      [['El eje pasa por el punto medio M de PP′.', ['M = ((−1 + 7) ÷ 2; 3) = (3; 3)']],
        ['Además corta a PP′ en ángulo recto. PP′ es horizontal, así que el eje es la recta vertical que pasa por M.', [dI('x = 3')]]],
      ['El eje es la recta ', dI('x = 3')]),
    ej(2, 'De P a su imagen', 'P(−3; 2) se refleja en la recta x = 2. ¿Qué distancia hay entre P y su simétrico P′?', [D.per, D.xh],
      fig2({ alt: 'El punto P(−3; 2) y la recta vertical x = 2, que hace de eje de simetría', pts: [['P', [-3, 2], pc('P', [-3, 2]), 'o']], ejeV: 2, vista: { x: [-5.4, 9], y: [-1.6, 4.4] } }),
      [['P está a 5 del eje, medido por la perpendicular.', ['2 − (−3) = 5']],
        ['P′ queda a 5 del otro lado: entre los dos hay el doble.', ['PP′ = 2 · 5 = ', dF('10')]]],
      ['PP′ = ', dF('10')]),
    ej(2, 'Un segmento y su reflejo', 'El segmento de extremos A(1; 1) y B(4; 5) se refleja en el eje y. ¿Cuánto mide su imagen A′B′?', [D.ey, D.dist],
      fig2({ alt: 'El segmento de A(1; 1) a B(4; 5) y el eje y, que hace de eje de simetría', pts: [['A', [1, 1], pc('A', [1, 1]), 'o', -90], ['B', [4, 5], pc('B', [4, 5]), 'o']], segs: [['A', 'B', { color: 'o' }]], ejeV: 0, rotV: null, vista: { x: [-5.6, 5.6], y: [-1.6, 6.6] } }),
      [['Se refleja cada extremo: cambia el signo de la x.', ['A′(−1; 1)', Y, 'B′(−4; 5)']],
        ['Con la distancia entre dos puntos:', ['A′B′ = √((−3)² + 4²) = √25 = ', dF('5')]],
        ['AB también mide 5: una reflexión no cambia las medidas.']],
      ['A′B′ = ', dF('5')]),
    ej(2, 'Un triángulo reflejado', 'El triángulo de vértices A(1; 1), B(4; 1) y C(2; 3) se refleja en la recta x = 5. Halla los vértices de la imagen.', [D.xh, D.yk],
      fig2({ alt: 'El triángulo ABC, con A(1; 1), B(4; 1) y C(2; 3), y la recta vertical x = 5', pts: [['A', [1, 1], 'A', 'o', -90], ['B', [4, 1], 'B', 'o', -90], ['C', [2, 3], 'C', 'o']], regs: [{ puntos: ['A', 'B', 'C'], color: 'o', opacidad: 0.2, sinBorde: false }], ejeV: 5, vista: { x: [-1.6, 10.6], y: [-1.6, 4.6] } }),
      [['Se refleja vértice por vértice: la y queda igual y la x pasa a 2 · 5 − x.', ['A′(10 − 1; 1)', Y, 'B′(10 − 4; 1)', Y, 'C′(10 − 2; 3)']],
        ['Se unen las imágenes en el mismo orden. El triángulo queda volteado: B′ está ahora a la izquierda de A′.']],
      [dF('A′(9; 1)'), ', ', dF('B′(6; 1)'), ' y ', dF('C′(8; 3)')]),
    ej(3, 'El camino más corto al río', 'El río corre por el eje x. Desde la casa A(1; 2) hay que ir al río y después al corral B(9; 4). Las coordenadas están en kilómetros. ¿Cuánto mide el camino más corto?', [D.ex, D.cons, D.recto, D.dist],
      fig2({ alt: 'La casa A(1; 2) y el corral B(9; 4), los dos al mismo lado del río, que corre por el eje x', pts: [['A', [1, 2], pc('A', [1, 2]), 'o'], ['B', [9, 4], pc('B', [9, 4]), 'o']], ejeH: 0, rotH: 'río', vista: { x: [-1.6, 11], y: [-3.4, 5.6] } }),
      [['Se refleja A en el río: A′(1; −2). Si Q es un punto del río, AQ mide lo mismo que A′Q, así que el camino A–Q–B mide lo mismo que A′–Q–B.'],
        ['De A′ a B, lo más corto es el segmento, que cruza el río en el mejor punto Q.', ['A′B = √((9 − 1)² + (4 − (−2))²) = √(64 + 36) = ', dF('10')]]],
      ['El camino más corto mide ', dF('10 km')]),
    ej(3, 'Dos incógnitas en el reflejo', 'Los puntos P(2a − 1; 4) y Q(−7; b + 1) son simétricos respecto del eje y. Halla a y b.', [D.ey],
      null,
      [['Respecto del eje y, las x son opuestas: la de P es 7.', ['2a − 1 = 7', FL, 'a = 4']],
        ['Las y son iguales.', ['b + 1 = 4', FL, 'b = 3']],
        ['Comprobación: P(7; 4) y Q(−7; 4) están a la misma altura y a 7 del eje, uno a cada lado.']],
      [dF('a = 4'), ' y ', dF('b = 3')]),
    ej(3, 'El área no cambia', 'El triángulo de vértices A(1; 1), B(7; 1) y C(3; 5) se refleja en la recta y = −1. Halla los vértices de la imagen y su área.', [D.yk, D.area, D.cons],
      fig2({ alt: 'El triángulo ABC, con A(1; 1), B(7; 1) y C(3; 5), y la recta horizontal y = −1', pts: [['A', [1, 1], 'A', 'o', 180], ['B', [7, 1], 'B', 'o', 0], ['C', [3, 5], 'C', 'o']], regs: [{ puntos: ['A', 'B', 'C'], color: 'o', opacidad: 0.2, sinBorde: false }], ejeH: -1, vista: { x: [-1.6, 9], y: [-8.4, 6.4] }, alto: 300 }),
      [['La x queda igual y la y pasa a 2 · (−1) − y, que es −2 − y. A y B tienen y = 1; C tiene y = 5.', ['A′(1; −3)', Y, 'B′(7; −3)', Y, 'C′(3; −7)']],
        ['La imagen tiene las mismas medidas: base A′B′ = 6 y altura 4, como el triángulo ABC.', ['6 · 4 ÷ 2 = ', dF('12')]]],
      [dF('A′(1; −3)'), ', ', dF('B′(7; −3)'), ', ', dF('C′(3; −7)'), '; área ', dF('12')]),
    ej(3, 'Del reflejo a otro punto', 'P(1; 7) se refleja en la recta y = x. ¿Qué distancia hay entre su imagen P′ y el punto Q(4; −3)?', [D.yx, D.dist],
      fig2({ alt: 'Los puntos P(1; 7) y Q(4; −3), y la recta inclinada y = x', pts: [['P', [1, 7], pc('P', [1, 7]), 'o', 180, { lejos: 26 }], ['Q', [4, -3], pc('Q', [4, -3]), undefined, -90]], diag: true, vista: { x: [-4.4, 9], y: [-4.6, 8.6] }, alto: 300 }),
      [['Respecto de y = x se intercambian las coordenadas.', ['P′(7; 1)']],
        ['Con la distancia entre P′ y Q:', ['√((4 − 7)² + (−3 − 1)²) = √(9 + 16) = ', dF('5')]]],
      ['P′Q = ', dF('5')]),
    ej(3, 'Un eje que no se ve', 'Una reflexión lleva A(−2; 1) a A′(6; 1). ¿A dónde lleva esa misma reflexión al punto B(3; 4)?', [D.med, D.pm, D.xh],
      fig2({ alt: 'Los puntos A(−2; 1), A′(6; 1) y B(3; 4)', pts: [['A', [-2, 1], pc('A', [-2, 1]), 'o', -90], ['Q', [6, 1], pc('A′', [6, 1]), 'f', -90], ['B', [3, 4], pc('B', [3, 4]), 'o']], vista: { x: [-4.4, 8.4], y: [-1.6, 5.8] } }),
      [['El eje es la mediatriz de AA′: pasa por su punto medio, (2; 1), y como AA′ es horizontal, es vertical.', [dI('x = 2')]],
        ['Con h = 2, B pasa al otro lado del eje a la misma altura.', ['2 · 2 − 3 = 1', FL, dF('B′(1; 4)')]]],
      ['B′ = ', dF('(1; 4)')]),
  ];

  // «En el mundo» (4k). Hecho a la vista en las calles; la NTS 051-MINSA no se pudo leer en su texto oficial (solo resúmenes), así que no se cita (cierre, 10 dic).
  const MUNDO1 = {
    hecho: 'La palabra AMBULANCIA se pinta al revés',
    parrafos: [
      'En el frente de muchas ambulancias, la palabra AMBULANCIA está pintada al revés, como si la hubieran reflejado en una recta vertical. No es un descuido del pintor: está pensada para el conductor que va adelante y la mira por su espejo retrovisor.',
      'Un espejo plano hace con las letras lo mismo que el doblez con la marca de tinta: conserva sus medidas, pero las deja volteadas. Como la palabra ya está volteada en el capó, el retrovisor la voltea de nuevo, y el conductor la lee derecha y cede el paso.',
    ],
    figura: { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120" width="320" height="120"><rect x="20" y="24" width="280" height="72" rx="12" fill="none" stroke="currentColor" stroke-width="2"/><text x="-160" y="72" transform="scale(-1 1)" text-anchor="middle" font-size="34" font-weight="700" fill="var(--c-o)" font-family="inherit">AMBULANCIA</text></svg>',
      alt: 'El frente de una ambulancia con la palabra AMBULANCIA pintada al revés, como en un espejo' },
    pregunta: {
      texto: 'Una letra se ve igual en el retrovisor si una recta vertical la parte en dos mitades que son reflejo una de la otra. ¿Cuál de estas letras cumple eso?',
      opciones: [
        { id: 'c', texto: 'La A', correcta: true },
        { id: 'n', texto: 'La N', error: 'BG10', siFuera: 'Es cierto que la N queda igual si le das media vuelta, pero eso no es un reflejo. En el espejo, su trazo inclinado sale hacia el otro lado.' },
        { id: 'c-hor', texto: 'La C', error: 'GE-SIM-oblicuo', siFuera: 'La C sí tiene dos mitades que son reflejo, pero las separa una recta horizontal. Con una recta vertical, su abertura pasa al otro lado.' },
        { id: 'l', texto: 'La L', error: 'GE-SIM1', siFuera: 'La L conserva su tamaño en el espejo, como toda figura. Pero ninguna recta la parte en dos mitades reflejadas: su pie queda apuntando al otro lado.' },
      ],
      porque: 'El simétrico de cada punto queda a la misma distancia de la recta vertical, del otro lado. En la A, cada punto de la mitad izquierda tiene su pareja en la derecha: el reflejo cae sobre la misma letra.',
    },
    fuente: 'Rotulado habitual de las ambulancias, que se ve en el frente de las del Perú y de muchos otros países.',
  };

  // «Así se resuelve» (idea 1): tres tipos que «Ahora tú» no pregunta igual (eje horizontal, distancia y eje desde P y P′).
  function resuelve1(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const P = [r.ent(-5, 5), r.ent(3, 7)], k = r.ent(-2, 2), Q = refH(P, k);
      return {
        enunciado: `El punto P${par(P)} se refleja en la recta y = ${f(k)}. ¿Cuál es su simétrico P′?`,
        datos: [D.per, D.xh, D.yk],
        dibujo: FG(fig2({ alt: `El punto P${par(P)} y la recta horizontal y = ${f(k)}, que hace de eje de simetría`, pts: [['P', P, pc('P', P), 'o']], ejeH: k, rotH: k === 0 ? null : undefined, vista: { x: [Math.min(P[0], 0) - 2.6, Math.max(P[0], 0) + 2.6], y: [Math.min(Q[1], 0) - 1.6, P[1] + 1.8] }, alto: 300 })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el simétrico de P: el punto que queda del otro lado del eje, justo enfrente de P.' },
          { tipo: 'datos', texto: `P${par(P)} y el eje, que es la recta horizontal y = ${f(k)}. P está ${f(P[1] - k)} arriba del eje.` },
          { tipo: 'regla', texto: 'El eje es horizontal, así que la perpendicular por P es vertical: la x no cambia. De las dos fórmulas, sirve la de la recta y = k.', ecuacion: junto(['(x; y) → (x; 2', dI('k'), ' − y)']) },
          { tipo: 'cuentas', texto: `Se reemplaza k = ${f(k)} y la y de P:`, ecuacion: junto([`2 · ${pn(k)} − ${f(P[1])} = ${f(Q[1])}`, FL, 'P′ = ', dF(par(Q))]) },
          { tipo: 'sentido', texto: `P′ quedó ${f(k - Q[1])} abajo del eje, lo mismo que P tenía arriba, y en la misma vertical: el eje corta a PP′ por la mitad.` },
        ],
        respuesta: junto(['P′ = ', dF(par(Q))]),
      };
    }
    if (t === 1) {
      const h = r.ent(-2, 3), P = [h - r.ent(2, 6), r.ent(1, 5)], d = h - P[0];
      return {
        enunciado: `El punto P${par(P)} se refleja en la recta x = ${f(h)}. ¿Qué distancia hay entre P y su simétrico P′?`,
        datos: [D.per, D.xh],
        dibujo: FG(fig2({ alt: `El punto P${par(P)} y la recta vertical x = ${f(h)}, que hace de eje de simetría`, pts: [['P', P, pc('P', P), 'o']], ejeV: h, rotV: h === 0 ? null : undefined, vista: { x: [P[0] - 2.6, 2 * h - P[0] + 2.6], y: [-1.6, P[1] + 2.4] } })),
        pasos: [
          { tipo: 'pide', texto: 'Piden cuánto mide el segmento PP′, que une a P con su simétrico.' },
          { tipo: 'datos', texto: `P${par(P)} y el eje, la recta vertical x = ${f(h)}.` },
          { tipo: 'regla', texto: 'P′ queda en la perpendicular al eje, a la misma distancia que P y del otro lado. Entre P y P′ hay dos veces la distancia de P al eje.' },
          { tipo: 'cuentas', texto: 'La distancia de P al eje se mide en horizontal; después se duplica:', ecuacion: junto([`${f(h)} − ${pn(P[0])} = ${f(d)}`, FL, `PP′ = 2 · ${f(d)} = `, dF(f(2 * d))]) },
          { tipo: 'sentido', texto: `Con la fórmula, P′ = ${par(refV(P, h))}: está a la misma altura que P y a ${f(2 * d)} de él. Coincide.` },
        ],
        respuesta: junto(['PP′ = ', dF(f(2 * d))]),
      };
    }
    const a = r.ent(-5, 5), b = r.ent(-3, 1), c = b + 2 * r.ent(2, 4), m = (b + c) / 2, P = [a, c], Q = [a, b];
    return {
      enunciado: `Una reflexión lleva P${par(P)} a P′${par(Q)}. ¿Cuál es el eje de simetría?`,
      datos: [D.med, D.pm],
      dibujo: FG(fig2({ alt: `Los puntos P${par(P)} y P′${par(Q)}, uno encima del otro`, pts: [['P', P, pc('P', P), 'o'], ['Q', Q, pc('P′', Q), 'f', -90]], vista: { x: [Math.min(a, 0) - 3, Math.max(a, 0) + 3], y: [Math.min(b, 0) - 2.2, Math.max(c, 0) + 2.2] }, alto: 300 })),
      pasos: [
        { tipo: 'pide', texto: 'Piden la recta que hace de espejo entre P y P′.' },
        { tipo: 'datos', texto: `P${par(P)} y su imagen P′${par(Q)}: tienen la misma x, así que PP′ es vertical.` },
        { tipo: 'regla', texto: 'El eje es la mediatriz de PP′: pasa por su punto medio M y lo corta en ángulo recto.' },
        { tipo: 'cuentas', texto: 'El punto medio, y por él la recta perpendicular a PP′, que es horizontal:', ecuacion: junto([`M = (${f(a)}; (${f(c)} + ${pn(b)}) ÷ 2) = ${par([a, m])}`, FL, dI(`y = ${f(m)}`)]) },
        { tipo: 'sentido', texto: `P está ${f(c - m)} arriba de la recta y = ${f(m)}, y P′, ${f(m - b)} abajo: misma distancia, lados opuestos.` },
      ],
      respuesta: junto(['El eje es la recta ', dI(`y = ${f(m)}`)]),
    };
  }

  // «Ahora tú» (idea 1). Errores: GE-SIM1 (toma otro eje), GE-SIM2 (cambia las dos, como respecto del origen),
  // GE-SIM-oblicuo (cruza en horizontal o vertical un eje inclinado; documentado), GE-SIM-pie (se queda en el eje),
  // GE-SIM-directo (mide el camino sin reflejar). Hipótesis salvo el documentado.
  function casoEjes(r) {
    const P = [r.ent(1, 6) * r.de([-1, 1]), r.ent(1, 6) * r.de([-1, 1])], enX = r() < 0.5, Q = enX ? [P[0], -P[1]] : [-P[0], P[1]];
    if (Math.abs(P[0]) === Math.abs(P[1])) return null;
    return { pregunta: `¿Cuál es el simétrico de P${par(P)} respecto del eje ${enX ? 'x' : 'y'}?`, datos: [D.per],
      dibujo: FG(fig2({ alt: `El punto P${par(P)} y el eje ${enX ? 'x' : 'y'}, que hace de eje de simetría`, pts: [['P', P, pc('P', P), 'o', P[1] > 0 ? 90 : -90]], [enX ? 'ejeH' : 'ejeV']: 0, rotH: null, rotV: null, vista: { x: [-7.6, 7.6], y: [-7.6, 7.6] }, alto: 300 })),
      opciones: opsT(par(Q), [
        { id: 'otro', texto: par(enX ? [-P[0], P[1]] : [P[0], -P[1]]), error: 'GE-SIM1', siFuera: `Cambiar el signo de una sola coordenada está bien. Pero ese punto es el reflejo en el eje ${enX ? 'y' : 'x'}: respecto del eje ${enX ? 'x' : 'y'} cambia la ${enX ? 'y' : 'x'}.` },
        { id: 'dos', texto: par([-P[0], -P[1]]), error: 'GE-SIM2', siFuera: `Pasar al otro lado está bien, pero cambiaron las dos coordenadas: eso es media vuelta alrededor del origen. Respecto del eje ${enX ? 'x' : 'y'} solo cambia la ${enX ? 'y' : 'x'}.` },
        { id: 'cruza', texto: par([P[1], P[0]]), error: 'GE-SIM-oblicuo', siFuera: `Las coordenadas no se intercambian: eso pasa con la recta inclinada y = x. El eje ${enX ? 'x' : 'y'} deja igual la ${enX ? 'x' : 'y'} y le cambia el signo a la otra.` },
      ]),
      solucion: { texto: `El eje ${enX ? 'x es horizontal: se cruza en vertical, la x queda igual y la y cambia de signo' : 'y es vertical: se cruza en horizontal, la y queda igual y la x cambia de signo'}.`, ecuacion: junto([`${par(P)} → `, dF(par(Q))]) } };
  }
  function casoRecta(r) {
    const h = r.ent(1, 4) * r.de([-1, 1]), P = [h + r.ent(1, 5) * r.de([-1, 1]), r.ent(1, 6) * r.de([-1, 1])], Q = refV(P, h);
    if (P[0] === 0 || P[0] === P[1]) return null;
    return { pregunta: `¿Cuál es el simétrico de P${par(P)} respecto de la recta x = ${f(h)}?`, datos: [D.per],
      dibujo: FG(fig2({ alt: `El punto P${par(P)} y la recta vertical x = ${f(h)}, que hace de eje de simetría`, pts: [['P', P, pc('P', P), 'o', P[1] > 0 ? 90 : -90]], ejeV: h, vista: { x: [-10.6, 10.6], y: [-8.2, 9.4] }, alto: 300 })),
      opciones: opsT(par(Q), [
        { id: 'ejey', texto: par([-P[0], P[1]]), error: 'GE-SIM1', siFuera: `Cambiar el signo de la x sirve cuando el espejo es el eje y. Aquí el eje es la recta x = ${f(h)}: la x pasa a 2 · ${pn(h)} − ${pn(P[0])}.` },
        { id: 'una', texto: par([h - P[0], P[1]]), error: 'GE-SIM3', siFuera: `Dejar la y igual está bien. Pero la x no es ${f(h)} − ${pn(P[0])}: hay que llegar al eje y avanzar otro tanto, por eso h va dos veces.` },
        { id: 'otra', texto: par([P[0], 2 * h - P[1]]), error: 'GE-SIM1', siFuera: `La cuenta 2h menos la coordenada está bien, pero se aplicó a la y. La recta x = ${f(h)} es vertical: se cruza en horizontal y cambia la x.` },
        { id: 'dos', texto: par([2 * h - P[0], -P[1]]), error: 'GE-SIM2', siFuera: 'La x quedó bien calculada. Pero la y no cambia: P y su simétrico quedan a la misma altura, uno a cada lado del eje vertical.' },
      ]),
      solucion: { texto: `El eje es vertical, con h = ${f(h)}: la y no cambia y la x pasa al otro lado, a la misma distancia.`, ecuacion: junto([`2 · ${pn(h)} − ${pn(P[0])} = ${f(Q[0])}`, FL, 'P′ = ', dF(par(Q))]) } };
  }
  function casoDiag(r) {
    const P = [r.ent(1, 7) * r.de([-1, 1]), r.ent(1, 7) * r.de([-1, 1])], Q = refD(P);
    if (Math.abs(P[0]) === Math.abs(P[1])) return null;
    return { pregunta: `¿Cuál es el simétrico de P${par(P)} respecto de la recta y = x?`, datos: [D.per],
      dibujo: FG(fig2({ alt: `El punto P${par(P)} y la recta inclinada y = x, que hace de eje de simetría`, pts: [['P', P, pc('P', P), 'o', P[1] > P[0] ? 90 : -90]], diag: true, vista: { x: [-8.6, 8.6], y: [-8.6, 8.6] }, alto: 300 })),
      opciones: opsT(par(Q), [
        { id: 'hor', texto: par([-P[0], P[1]]), error: 'GE-SIM-oblicuo', siFuera: 'Cruzar en horizontal sirve cuando el eje es vertical. La recta y = x es inclinada: se cruza por su perpendicular, y las coordenadas se intercambian.' },
        { id: 'ver', texto: par([P[0], -P[1]]), error: 'GE-SIM-oblicuo', siFuera: 'Cruzar en vertical sirve cuando el eje es horizontal. La recta y = x es inclinada: se cruza por su perpendicular, y las coordenadas se intercambian.' },
        { id: 'dos', texto: par([-P[0], -P[1]]), error: 'GE-SIM2', siFuera: 'Cambiar los dos signos es media vuelta alrededor del origen, no un reflejo. Respecto de y = x no cambia ningún signo: se intercambian x e y.' },
      ]),
      solucion: { texto: 'La perpendicular a y = x baja en diagonal y llega al eje en el punto medio de PP′. El resultado intercambia las coordenadas.', ecuacion: junto([`${par(P)} → `, dF(par(Q))]) } };
  }
  function casoEje(r) {
    const b = r.ent(-4, 5), a = r.ent(-6, 1), c = a + 2 * r.ent(2, 4), m = (a + c) / 2;
    if (m === 0 || c - a === m || (c - a) / 2 === m) return null;
    const P = [a, b], Q = [c, b];
    return { pregunta: `Una reflexión lleva P${par(P)} a P′${par(Q)}. ¿Cuál es el eje de simetría?`, datos: [D.med, D.pm],
      dibujo: FG(fig2({ alt: `Los puntos P${par(P)} y P′${par(Q)}, a la misma altura`, pts: [['P', P, pc('P', P), 'o'], ['Q', Q, pc('P′', Q), 'f', -90]], vista: { x: [-8.6, 11.6], y: [-5.6, 7.2] } })),
      opciones: opsT(`La recta x = ${f(m)}`, [
        { id: 'resta', texto: `La recta x = ${f(c - a)}`, error: 'GE-SIM4', siFuera: `Que el eje sea vertical está bien. Pero ${f(c - a)} es la distancia entre P y P′; el eje pasa por su punto medio, que tiene x = ${f(m)}.` },
        { id: 'mitad', texto: `La recta x = ${f((c - a) / 2)}`, error: 'GE-SIM4', siFuera: `Partir por la mitad está bien, pero ${f((c - a) / 2)} es media distancia, no un lugar. El punto medio se saca sumando las x y dividiendo entre 2.` },
        { id: 'une', texto: `La recta y = ${f(b)}`, error: 'BG11', siFuera: `La recta y = ${f(b)} pasa por P y por P′, pero no los intercambia: deja a cada uno en su sitio. El eje que lleva P a P′ es su mediatriz.` },
      ]),
      solucion: { texto: 'El eje es la mediatriz de PP′: pasa por el punto medio y, como PP′ es horizontal, es vertical.', ecuacion: junto([`(${pn(a)} + ${pn(c)}) ÷ 2 = ${f(m)}`, FL, dI(`x = ${f(m)}`)]) } };
  }
  const km = x => `${exacto(x) ? '' : '≈ '}${f(x)} km`;
  function casoRio(r) {
    const [dx, sy, L] = r.de([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [12, 9, 15], [9, 12, 15]]);
    const p = r.ent(1, sy - 1), q = sy - p, a = r.ent(0, 3), A = [a, p], B = [a + dx, q];
    if (p === q) return null;
    const directo = Math.hypot(dx, q - p), baja = p + dx + q;
    return { pregunta: `El río corre por el eje x. Hay que ir de A${par(A)} al río y después a B${par(B)}. Las coordenadas están en kilómetros. ¿Cuánto mide el camino más corto?`,
      datos: [D.ex, D.cons, D.recto, D.dist],
      dibujo: FG(fig2({ alt: `Los puntos A${par(A)} y B${par(B)}, al mismo lado del río, que corre por el eje x`, pts: [['A', A, pc('A', A), 'o'], ['B', B, pc('B', B), 'o']], ejeH: 0, rotH: 'río', vista: { x: [-2.6, 20], y: [-4, 16.4] }, alto: 300 })),
      opciones: ops(L, [
        { id: 'directo', valor: directo, error: 'GE-SIM-directo', siFuera: `La distancia entre dos puntos está bien usada, pero ${km(directo)} es el segmento de A a B, que no toca el río. Hay que reflejar A y medir de A′ a B.` },
        { id: 'baja', valor: baja, error: 'GE-SIM-directo', siFuera: `Ese camino sí toca el río: baja ${f(p)}, camina ${f(dx)} por la orilla y sube ${f(q)}. Pero no es el más corto: el segmento de A′ a B mide menos.` },
        { id: 'suma', valor: dx + Math.abs(q - p), error: 'GE-SIM-directo', siFuera: 'Avanzar a lo ancho y a lo alto por separado no es la distancia, y ese camino tampoco toca el río. Se refleja A en el río y se mide el segmento de A′ a B.' },
      ], km),
      solucion: { texto: `Se refleja A en el río: A′${par([a, -p])}. El camino A–Q–B mide lo mismo que A′–Q–B, y el más corto es el segmento A′B.`, ecuacion: junto([`√(${f(dx)}² + ${f(sy)}²) = √${f(dx * dx + sy * sy)} = `, dF(`${f(L)} km`)]) } };
  }

  const ideaAxial = {
    id: 'simetria-axial',
    titulo: 'Reflejo en una recta',
    pregunta: '¿Dónde cae una marca de tinta cuando doblas la hoja?',
    temas: ['Simetría respecto de una recta'],
    pieza: PZ,
    aprendizaje: 'El simétrico de P queda en la perpendicular al eje, a la misma distancia y del otro lado: el eje es la mediatriz de PP′.',
    actividad: 'Mover el doblez de una hoja y ver dónde cae la copia de una marca.',
    // Lee: la hoja, las palabras y qué mirar. No habla del doblez inclinado (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Una marca y un doblez', texto: 'Si doblas una hoja con una marca de tinta fresca, la tinta mancha la otra mitad y deja una copia. Esa copia no cae en cualquier parte. En este tema vas a decir exactamente dónde cae, sin doblar nada.' },
        { titulo: 'Eje, imagen y simétrico', texto: 'La línea del doblez es el eje de simetría. La copia de un punto P es su imagen, o su simétrico, y se escribe P′, que se lee «P prima». Copiar así una figura, punto por punto, es reflejarla: el resultado es su reflexión.',
          pieza: PZ, dibujo: { datos: hoja(0.5), estado: {} } },
        { titulo: 'Dónde está cada punto', texto: 'La hoja es cuadriculada. Un punto se ubica con dos números, sus coordenadas: (x; y) dice cuánto está a la derecha y cuánto arriba del origen, el punto (0; 0). Con signo menos, a la izquierda o abajo. Una recta vertical se nombra por su x: x = 2.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve el doblez y mira dos cosas: a qué distancia del doblez queda cada punto y su imagen, y hacia dónde mira la marca copiada.' },
      ],
    },
    ejemplos: EJ1,
    juega: {
      pieza: PZ,
      consigna: 'Una hoja cuadriculada tiene una marca de tinta. Al doblarla por la línea turquesa, la marca deja su copia del otro lado.',
      mision: { texto: 'Mueve el doblez hasta que P′ caiga dentro del aro.', logrado: v => casi(v.k, 1),
        bien: 'Listo: P quedó a 4 del doblez, y P′ a 4 del otro lado.' },
      voz: 'Mueve el doblez. Compara las dos distancias y mira la copia.',
      leyenda: [
        { s: dO('P'), t: 'una esquina de la marca de tinta' },
        { s: dF('P′'), t: 'la imagen de P; se lee «P prima»' },
        { s: dI('doblez'), t: 'la línea por donde se dobla la hoja' },
      ],
      controles: [{ id: 'k', etiqueta: 'doblez en x =', min: -1, max: 1.5, paso: 0.5, inicio: 0, unidad: '', decimales: 1, color: 'c-i' }],
      dibujo: v => ({ datos: hoja(v.k), estado: {} }),
      arrastres: [{ id: 'doblez', etiqueta: 'doblez', color: 'c-i',
        donde: v => enPantalla(hoja(v.k), [v.k, 2.6]),
        mover: (q, v) => ({ k: alPlano(hoja(v.k), q)[0] }) }],
      lectura: v => [dO('P'), ` a ${f(v.k - P1[0])} del doblez`, Y, dF('P′'), ` a ${f(v.k - P1[0])}, del otro lado`],
      minimo: 3,
    },
    predice: {
      pregunta: PRED1,
      datos: ['Cada cuadrito de la hoja mide 1 de lado.', 'El doblez pasa por las esquinas de los cuadritos: (0; 0), (1; 1), (2; 2)…'],
      voz: 'En el juego el doblez era vertical. Aquí ya no.',
      opciones: [
        { id: 'c', texto: 'En (1; 5)', correcta: true },
        { id: 'horizontal', texto: 'En (−3; 1)', error: 'GE-SIM-oblicuo', siFuera: 'Poner la misma distancia a cada lado está bien. Pero se midió en horizontal, como con el doblez vertical: 4 hasta el doblez y 4 más. Con un doblez inclinado se cruza por su perpendicular.' },
        { id: 'vertical', texto: 'En (5; 9)', error: 'GE-SIM-oblicuo', siFuera: 'Poner la misma distancia a cada lado está bien. Pero se midió en vertical: 4 hacia arriba hasta el doblez y 4 más. Con un doblez inclinado se cruza por su perpendicular.' },
        { id: 'pie', texto: 'En (3; 3)', error: 'GE-SIM-pie', siFuera: 'Ir por la perpendicular al doblez está bien: así se llega a (3; 3). Pero ese punto está sobre el doblez; la imagen queda del otro lado, a la misma distancia.' },
      ],
      dibujo: { datos: oblicuo(), estado: {} },
      revelar: { datos: oblicuo({ sol: true, alt: 'La misma hoja: de P(5; 1) sale la perpendicular al doblez, que lo toca en M(3; 3); del otro lado, a la misma distancia, está P′(1; 5)' }), estado: {} },
      coincide: 'Coincide: se cruza por la perpendicular al doblez, que pasa por (3; 3), y del otro lado queda (1; 5).',
      noCoincide: 'Revisemos: con el doblez inclinado ya no se cruza en horizontal ni en vertical. Se cruza por la perpendicular: de (5; 1) a (3; 3), y otro tanto hasta (1; 5).',
    },
    mira: {
      haz: ['Camina de P hasta el doblez', 'Repite el paso al otro lado', 'Comprueba el ángulo recto en M'],
      pieza: PZ,
      datos: oblicuo({ sol: true, pasos: { m: 1, q: 2 }, alt: 'La hoja con el doblez inclinado: de P(5; 1) sale la perpendicular al doblez, que lo toca en M(3; 3); del otro lado, a la misma distancia, está P′(1; 5)' }),
      voz: 'Perpendicular al doblez, y la misma distancia del otro lado.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Al doblar la hoja, cada punto viaja al otro lado por el camino más corto hacia el doblez: la perpendicular al doblez.' },
        { estado: { corte: 1 }, texto: 'El doblez sube en diagonal, así que su perpendicular baja en diagonal. Desde P, 2 cuadritos a la izquierda y 2 arriba se llega al doblez en M.', ecuacion: junto(['P(5; 1)', FL, 'M(3; 3)']) },
        { estado: { corte: 2 }, texto: 'Del otro lado se repite el mismo paso, 2 a la izquierda y 2 arriba, porque la imagen queda a la misma distancia del doblez.', ecuacion: junto(['M(3; 3)', FL, dF('P′(1; 5)')]) },
        { estado: { corte: 2 }, texto: 'El doblez hace de eje de simetría: corta al segmento PP′ en ángulo recto y justo por su mitad. Es su mediatriz.', ecuacion: junto(['PM = MP′']) },
      ],
    },
    regla: {
      texto: 'El simétrico de un punto P respecto de una recta, el eje, es el punto P′ que está en la perpendicular al eje por P, a la misma distancia y del otro lado. Por eso el eje es la mediatriz de PP′. Un punto del eje es su propio simétrico. La figura reflejada conserva sus medidas, pero queda volteada.',
      ecuacion: [junto(['x = ', dI('h'), ':   (x; y) → (2', dI('h'), ' − x; y)']), RL, junto(['y = ', dI('k'), ':   (x; y) → (x; 2', dI('k'), ' − y)']), RL, junto('y = x:   (x; y) → (y; x)')],
      condicion: 'la distancia al eje se mide por la perpendicular, no en horizontal ni en vertical, salvo que el eje sea vertical u horizontal. El eje y es la recta x = 0, y el eje x, la recta y = 0.',
      voz: 'Primero mira cómo es el eje; después cruza por la perpendicular.',
      dibujo: { pieza: PZ, datos: reglaAxial(), estado: {} },
    },
    mundo: MUNDO1,
    resuelve: { pieza: PZ, generar: resuelve1 },
    ahoraTu: {
      pieza: PZ,
      voz: 'Mira si el eje es vertical, horizontal o inclinado. Después, la perpendicular.',
      generar(s) { return conCuatro([casoEjes, casoRecta, casoDiag, casoEje, casoRio][s % 5], azar(s + 7), firmasDe(EJ1, [PRED1]), deResuelve(resuelve1, s)); },
    },
  };

  // ======================= Idea 2: simetría respecto de un punto =======================
  // Objeto de la primera pantalla: un banderín de cartulina sujeto con un chinche a un tablero cuadriculado.
  // Cambia: dónde va el chinche O · Permanece: el banderín · Progresa: O en la mitad de PP′ · Se reserva: si una figura
  // entera cae sobre sí misma (Predice: el romboide) · Debe verse: media vuelta no voltea, y tener centro no es tener eje.
  const P2 = [-2, -1], META2 = [4, 3];
  const tablero = (ox, oy) => {
    const O = [ox, oy], orig = mueve(BAND, P2[0], P2[1]), img = orig.map(q => refO(q, O)), Pp = refO(P2, O), d = dist(P2, O);
    const p0 = mueve(PALO, P2[0], P2[1]), pa = conPalo('~p', p0), pb = conPalo('~q', p0.map(q => refO(q, O)));
    const dir = Math.round(Math.atan2(O[1] - P2[1], O[0] - P2[0]) * 180 / Math.PI);
    const datos = {
      alt: `Un banderín de cartulina y su copia girada media vuelta alrededor del chinche O${par(O)}: O queda en la mitad entre la punta P y su imagen P′, a ${f(d)} de cada una`,
      vista: { x: [-4.8, 8.4], y: [-3.6, 7.4] }, cuadricula: { paso: 1 }, ejes: true, alto: 290,
      puntos: [pt('O', O, { rotulo: 'O', color: 'i', lado: dir - 90 }), pt('P', P2, { rotulo: 'P', color: 'o', lado: dir + 180 }), pt('Q', Pp, { rotulo: 'P′', color: 'f', lado: Math.round(Math.atan2(Pp[1] - O[1], Pp[0] - O[0]) * 180 / Math.PI) })],
      regiones: [{ puntos: [[-4.7, -3.5], [8.3, -3.5], [8.3, 7.3], [-4.7, 7.3]], opacidad: 0.04, sinBorde: false },
        { puntos: orig, color: 'o', opacidad: 0.3, sinBorde: false }, { puntos: img, color: 'f', opacidad: 0.3, sinBorde: false }],
      circulos: [{ centro: META2, r: 0.5, discontinua: true }, { centro: O, r: 0.28, color: 'i', relleno: true }],
      segmentos: [pa.segmento, pb.segmento, ...(d > 1e-9 ? [{ de: 'P', a: 'O', discontinua: true, grosor: 'fino', marcas: 1 }, { de: 'O', a: 'Q', discontinua: true, grosor: 'fino', marcas: 1 }] : [])],
    };
    datos.puntos.push(...pa.puntos, ...pb.puntos);
    // Los rótulos prueban lugares desde el preferido (P detrás de su punta, O al costado de PP′) hasta uno libre.
    return acomoda(datos, new Set(datos.puntos.filter(q => q.rotulo)), new Set());
  };
  const PRED2 = 'Este romboide de cartulina calza justo en su hueco del tablero. Se prueban dos movimientos: darle media vuelta alrededor de O, o voltearlo sobre la diagonal AC, como al doblar una hoja. ¿Con cuál vuelve a calzar en su hueco?';
  const ROMB = { A: [0, 0], B: [5, 0], C: [7, 3], D: [2, 3] };
  const romboide = (o = {}) => {
    const k = o.pasos || {}, O = medio(ROMB.A, ROMB.C), Bp = refleja(ROMB.B, ROMB.A, U.grados(Math.atan2(3, 7)));
    return {
      alt: o.alt || 'Un romboide ABCD de cartulina, con sus dos diagonales, que se cortan en el punto O',
      vista: { x: [-1.4, 8.4], y: [-1.4, 5] }, alto: 240,
      puntos: [pt('A', ROMB.A, { rotulo: 'A', lado: -135 }), pt('B', ROMB.B, { rotulo: 'B', lado: -45 }), pt('C', ROMB.C, { rotulo: 'C', lado: 45 }), pt('D', ROMB.D, { rotulo: 'D', lado: 135 }),
        pt('O', O, { rotulo: 'O', color: 'i', lado: -100, lejos: 10 }),
        ...(o.sol ? [pt('Bp', Bp, { rotulo: 'B′', hueco: true, color: 'f', lado: 90, desde: k.b || 0 })] : [])],
      regiones: [{ puntos: ['A', 'B', 'C', 'D'], color: 'o', opacidad: 0.2, sinBorde: false }],
      segmentos: [{ de: 'A', a: 'C', grosor: 'fino', discontinua: true, marcas: o.sol ? undefined : 0 }, { de: 'B', a: 'D', grosor: 'fino', discontinua: true },
        ...(o.sol ? [{ de: 'A', a: 'O', color: 'i', marcas: 1, desde: k.m || 0, hasta: k.mh }, { de: 'O', a: 'C', color: 'i', marcas: 1, desde: k.m || 0, hasta: k.mh },
          { de: 'B', a: 'O', color: 'i', marcas: 2, desde: k.m || 0, hasta: k.mh }, { de: 'O', a: 'D', color: 'i', marcas: 2, desde: k.m || 0, hasta: k.mh },
          { de: 'B', a: 'Bp', discontinua: true, color: 'f', grosor: 'fino', desde: k.b || 0 }] : [])],
    };
  };
  const reglaCentral = () => ({
    alt: 'Un punto P, el centro O y el simétrico P′ en una misma recta: O está en la mitad, y PO mide lo mismo que OP′',
    vista: { x: [-4.4, 4.4], y: [-2.4, 2.6] }, alto: 190,
    puntos: [pt('P', [-3, -1], { rotulo: 'P', color: 'o', lado: 90 }), pt('Q', [3, 1], { rotulo: 'P′', color: 'f', lado: 90 }), pt('O', [0, 0], { rotulo: 'O', color: 'i', lado: -60, lejos: 2 })],
    segmentos: [{ de: 'P', a: 'O', discontinua: true, marcas: 1 }, { de: 'O', a: 'Q', discontinua: true, marcas: 1 }],
  });

  // Figuras para contar ejes y centro. ejes: cuántos; centro: si tiene; cuales: qué rectas son sus ejes.
  const nEjes = n => (n === 0 ? 'Ningún eje' : n === 1 ? '1 eje' : `${n} ejes`);
  const simTxt = (ejes, centro) => `${nEjes(ejes)} y ${centro ? 'tiene' : 'no tiene'} centro`;
  const MEDIA = 'con media vuelta alrededor del cruce de las diagonales, cada vértice cae sobre el de enfrente';
  const FIG_AT = [
    { nom: 'un rectángulo que no es cuadrado', ejes: 2, centro: true, por: 'Sus ejes son las dos rectas que pasan por los puntos medios de lados opuestos. Las diagonales no lo son. El cruce de las diagonales es su centro.', malos: [
      [4, true, 'GE-SIM-diagonal', 'El centro está bien. Pero las diagonales no son ejes: al voltear el rectángulo sobre una diagonal, los otros dos vértices caen fuera. Solo sirven las rectas por los puntos medios de lados opuestos.'],
      [2, false, 'GE-SIM-fijo', `Los 2 ejes están bien. Pero también tiene centro: ${MEDIA}.`],
      [0, true, 'GE-SIM-diagonal', 'El centro está bien, como en todo paralelogramo. Pero el rectángulo tiene además ejes: por sus ángulos rectos, las rectas que pasan por los puntos medios de lados opuestos lo reflejan sobre sí mismo.']] },
    { nom: 'un cuadrado', ejes: 4, centro: true, por: 'Sus ejes son las dos diagonales y las dos rectas que pasan por los puntos medios de lados opuestos. El cruce de las diagonales es su centro.', malos: [
      [2, true, 'GE-SIM-diagonal', 'El centro está bien. Pero faltan ejes: además de las dos rectas por los puntos medios de lados opuestos, en el cuadrado las dos diagonales también lo reflejan sobre sí mismo.'],
      [4, false, 'GE-SIM-fijo', `Los 4 ejes están bien. Pero también tiene centro: ${MEDIA}.`],
      [8, true, 'GE-SIM-doble', 'El centro está bien. Pero cada eje se contó dos veces: la recta que pasa por dos vértices opuestos, o por dos puntos medios opuestos, es una sola.']] },
    { nom: 'un triángulo equilátero', ejes: 3, centro: false, por: 'Sus ejes van de cada vértice al punto medio del lado opuesto. No tiene centro: con media vuelta, el vértice de arriba queda abajo, donde no había vértice.', malos: [
      [3, true, 'BG10', 'Los 3 ejes están bien. Pero no tiene centro de simetría: con media vuelta, el vértice de arriba queda abajo, donde no había vértice. Que los ejes se crucen en un punto no basta.'],
      [1, false, 'GE-SIM-diagonal', 'Que no tenga centro está bien. Pero no hay un solo eje: como los tres lados son iguales, cada vértice tiene el suyo, la recta que va al punto medio del lado opuesto.'],
      [6, false, 'GE-SIM-doble', 'Que no tenga centro está bien. Pero cada eje pasa por un vértice y por el punto medio del lado opuesto: es una sola recta, no dos.']] },
    { nom: 'un pentágono regular', ejes: 5, centro: false, por: 'Sus ejes van de cada vértice al punto medio del lado opuesto. No tiene centro: con media vuelta, cada vértice cae frente a un lado.', malos: [
      [5, true, 'BG10', 'Los 5 ejes están bien. Pero con media vuelta cada vértice cae frente a un lado, no sobre otro vértice: con un número impar de lados no hay centro de simetría.'],
      [10, false, 'GE-SIM-doble', 'Que no tenga centro está bien. Pero cada eje une un vértice con el punto medio del lado opuesto: es una sola recta, y hay una por vértice.'],
      [0, false, 'GE-SIM-diagonal', 'Que no tenga centro está bien. Pero sí tiene ejes: la recta que va de cada vértice al punto medio del lado opuesto lo parte en dos mitades reflejadas.']] },
  ];
  const FIG_RES = [
    { nom: 'un rombo que no es cuadrado', ejes: 2, centro: true, prueba: 'Al voltearlo sobre una diagonal, los otros dos vértices se intercambian, porque sus cuatro lados son iguales: las dos diagonales son ejes. Las rectas por los puntos medios de los lados no lo son.', sentido: 'Es un paralelogramo: con media vuelta alrededor del cruce de las diagonales, cada vértice cae sobre el de enfrente.' },
    { nom: 'un trapecio isósceles', ejes: 1, centro: false, prueba: 'La recta que une los puntos medios de las dos bases lo parte en dos mitades reflejadas: es su único eje. Ninguna otra recta lo refleja sobre sí mismo.', sentido: 'Con media vuelta, la base mayor pasaría al lugar de la menor, y no miden lo mismo: no tiene centro.' },
    { nom: 'un hexágono regular', ejes: 6, centro: true, prueba: 'Tres ejes pasan por vértices opuestos y otros tres, por los puntos medios de lados opuestos: tantos ejes como lados.', sentido: 'Tiene un número par de lados: con media vuelta, cada vértice cae sobre el de enfrente. Su centro es centro de simetría.' },
  ];

  // Ejemplos de la idea 2. Cuentas rehechas aparte (simetria.test.js: cada simétrico central se rehace comprobando que
  // el centro queda en la mitad; distancias y perímetros, con sus coordenadas).
  const figC = (alt, pts, mas = {}) => fig2(Object.assign({ alt, pts }, mas));
  const EJ2 = [
    ej(1, 'Media vuelta en el origen', 'Halla el simétrico de P(4; −3) respecto del origen.', [D.cen, D.or],
      figC('El punto P(4; −3) y el origen O', [['P', [4, -3], pc('P', [4, -3]), 'o', -90], ['O', [0, 0], 'O', 'i', 135]], { vista: { x: [-6, 6], y: [-4.8, 4.8] } }),
      [['El origen queda en la mitad de PP′: cada coordenada pasa a su opuesta.', ['(4; −3) → ', dF('(−4; 3)')]]],
      ['P′ = ', dF('(−4; 3)')]),
    ej(1, 'Un centro fuera del origen', 'Halla el simétrico de P(5; 3) respecto del punto O(2; 1).', [D.cen, D.oh],
      figC('El punto P(5; 3) y el centro O(2; 1)', [['P', [5, 3], pc('P', [5, 3]), 'o'], ['O', [2, 1], pc('O', [2, 1]), 'i', -90]], { vista: { x: [-3, 7], y: [-3, 4.8] } }),
      [['De P a O se baja 3 en x y 2 en y. Del otro lado de O se repite el mismo paso.', ['2 · 2 − 5 = −1', Y, '2 · 1 − 3 = −1']]],
      ['P′ = ', dF('(−1; −1)')]),
    ej(1, 'Hallar el centro', 'P(−2; 5) y P′(6; 1) son simétricos respecto de un punto O. ¿Cuál es O?', [D.cen, D.pm],
      figC('Los puntos P(−2; 5) y P′(6; 1)', [['P', [-2, 5], pc('P', [-2, 5]), 'o'], ['Q', [6, 1], pc('P′', [6, 1]), 'f', -90]], { vista: { x: [-4.6, 8.6], y: [-1.6, 6.8] } }),
      [['El centro es el punto medio de PP′: su x es la mitad de la suma de las x, y su y, la mitad de la suma de las y.', ['(−2 + 6) ÷ 2 = 2', Y, '(5 + 1) ÷ 2 = 3']]],
      ['O = ', dI('(2; 3)')]),
    ej(1, 'El centro de un rectángulo', 'Un rectángulo tiene vértices A(0; 0), B(6; 0), C(6; 4) y D(0; 4). ¿Dónde está su centro de simetría?', [D.tc, D.pm],
      figC('El rectángulo ABCD, con A(0; 0), B(6; 0), C(6; 4) y D(0; 4)', [['A', [0, 0], 'A', 'o', -135], ['B', [6, 0], 'B', 'o', -45], ['C', [6, 4], 'C', 'o', 45], ['D', [0, 4], 'D', 'o', 135]], { regs: [{ puntos: ['A', 'B', 'C', 'D'], color: 'o', opacidad: 0.2, sinBorde: false }], vista: { x: [-1.6, 7.6], y: [-1.6, 5.6] } }),
      [['Con media vuelta, A debe caer sobre C: el centro es el punto medio de la diagonal AC.', ['((0 + 6) ÷ 2; (0 + 4) ÷ 2) = ', dI('(3; 2)')]],
        ['El punto medio de BD también es (3; 2): con esa media vuelta, los cuatro vértices caen sobre vértices.']],
      ['El centro es ', dI('(3; 2)')]),
    ej(1, 'Un punto sobre un eje', 'Halla el simétrico de P(0; 5) respecto del origen.', [D.cen, D.or],
      figC('El punto P(0; 5), sobre el eje y, y el origen O', [['P', [0, 5], pc('P', [0, 5]), 'o', 0, { lejos: 24 }], ['O', [0, 0], 'O', 'i', 135]], { vista: { x: [-4.6, 4.6], y: [-6.4, 6.4] }, alto: 290 }),
      [['Las dos coordenadas pasan a su opuesta; el opuesto de 0 es 0. P′ queda en el mismo eje, 5 abajo del origen.', ['(0; 5) → ', dF('(0; −5)')]]],
      ['P′ = ', dF('(0; −5)')]),
    ej(2, 'Las simetrías de un rombo', '¿Cuántos ejes de simetría tiene un rombo que no es cuadrado? ¿Tiene centro de simetría?', [D.te, D.tc, D.para],
      { alt: 'Un rombo con sus dos diagonales', vista: { x: [-4.4, 4.4], y: [-2.8, 2.8] }, alto: 200,
        puntos: [pt('A', [-3.5, 0], { rotulo: 'A', lado: 180 }), pt('B', [0, -2], { rotulo: 'B', lado: -90 }), pt('C', [3.5, 0], { rotulo: 'C', lado: 0 }), pt('D', [0, 2], { rotulo: 'D', lado: 90 })],
        regiones: [{ puntos: ['A', 'B', 'C', 'D'], color: 'o', opacidad: 0.2, sinBorde: false }], segmentos: [{ de: 'A', a: 'C', grosor: 'fino', discontinua: true }, { de: 'B', a: 'D', grosor: 'fino', discontinua: true }] },
      [['Sus cuatro lados son iguales: al voltearlo sobre la diagonal AC, B y D se intercambian. Lo mismo con BD. Las dos diagonales son ejes.'],
        ['Es un paralelogramo: sus diagonales se cortan en su punto medio, y con media vuelta alrededor de ese punto cada vértice cae sobre el de enfrente.']],
      [dF('2 ejes'), ' (sus diagonales) y ', dF('tiene centro')]),
    ej(2, 'De P a su simétrico', 'P′ es el simétrico de P(1; 2) respecto de O(4; 6). ¿Cuánto mide el segmento PP′?', [D.cen, D.dist],
      figC('El punto P(1; 2) y el centro O(4; 6)', [['P', [1, 2], pc('P', [1, 2]), 'o', -90], ['O', [4, 6], pc('O', [4, 6]), 'i']], { vista: { x: [-1.6, 9], y: [-1.6, 11.6] }, alto: 300 }),
      [['Primero, la distancia de P al centro. De P a O se avanza 3 a lo ancho y 4 a lo alto:', ['PO = √(3² + 4²) = √25 = 5']],
        ['O está en la mitad de PP′, así que el segmento entero mide el doble.', ['PP′ = 2 · 5 = ', dF('10')]]],
      ['PP′ = ', dF('10')]),
    ej(2, 'Un triángulo con media vuelta', 'El triángulo de vértices A(1; 1), B(4; 1) y C(1; 3) gira media vuelta alrededor de O(2; 0). Halla los vértices de la imagen.', [D.cen, D.oh],
      figC('El triángulo ABC, con A(1; 1), B(4; 1) y C(1; 3), y el centro O(2; 0)', [['A', [1, 1], 'A', 'o', 180], ['B', [4, 1], 'B', 'o', 0], ['C', [1, 3], 'C', 'o'], ['O', [2, 0], pc('O', [2, 0]), 'i', -90]], { regs: [{ puntos: ['A', 'B', 'C'], color: 'o', opacidad: 0.2, sinBorde: false }], vista: { x: [-1.6, 5.6], y: [-4.4, 4.4] }, alto: 290 }),
      [['Con h = 2 y k = 0, cada vértice (x; y) pasa a (4 − x; −y).', ['A′(4 − 1; −1)', Y, 'B′(4 − 4; −1)', Y, 'C′(4 − 1; −3)']],
        ['El triángulo queda girado, de cabeza, pero no volteado: sus vértices se recorren en el mismo sentido.']],
      [dF('A′(3; −1)'), ', ', dF('B′(0; −1)'), ' y ', dF('C′(3; −3)')]),
    ej(2, 'Los vértices que faltan', 'En el paralelogramo ABCD, A(1; 1), B(5; 2), y las diagonales se cortan en O(4; 3). Halla C y D.', [D.para, D.cen, D.oh],
      figC('Los vértices A(1; 1) y B(5; 2) de un paralelogramo y el punto O(4; 3), donde se cortan sus diagonales', [['A', [1, 1], pc('A', [1, 1]), 'o', -90], ['B', [5, 2], pc('B', [5, 2]), 'o', -90], ['O', [4, 3], pc('O', [4, 3]), 'i']], { vista: { x: [-1.6, 9], y: [-1.6, 6.6] } }),
      [['O es el punto medio de las dos diagonales: C es el simétrico de A respecto de O.', ['C(2 · 4 − 1; 2 · 3 − 1)']], ['Y D es el simétrico de B respecto de O.', ['D(2 · 4 − 5; 2 · 3 − 2)']]],
      [dF('C(7; 5)'), ' y ', dF('D(3; 4)')]),
    ej(2, 'Dos incógnitas con centro', 'Los puntos P(a + 2; 5) y Q(−6; b − 1) son simétricos respecto del origen. Halla a y b.', [D.or],
      null,
      [['Respecto del origen, las x son opuestas: la de P es 6.', ['a + 2 = 6', FL, 'a = 4']],
        ['Las y también son opuestas: la de Q es −5.', ['b − 1 = −5', FL, 'b = −4']]],
      [dF('a = 4'), ' y ', dF('b = −4')]),
    ej(3, 'Ejes de un polígono regular', 'Un polígono regular tiene 9 ejes de simetría. ¿Cuántos lados tiene? ¿Tiene centro de simetría?', [D.te, D.tc, 'Un polígono regular de n lados tiene n ejes de simetría.'],
      null,
      [['Tiene tantos ejes como lados: 9 lados. Con un número impar de lados, cada eje va de un vértice al punto medio del lado opuesto.'],
        ['Con media vuelta, cada vértice caería frente a un lado y no sobre otro vértice: no tiene centro de simetría. Lo tendría con un número par de lados.']],
      [dF('9 lados'), '; ', dF('no tiene centro')]),
    ej(3, 'Un centro que no se ve', 'Una simetría central lleva A(1; 2) a A′(5; 8). ¿A dónde lleva esa misma simetría al punto B(4; 1)?', [D.cen, D.pm, D.oh],
      figC('Los puntos A(1; 2), A′(5; 8) y B(4; 1)', [['A', [1, 2], pc('A', [1, 2]), 'o', 180, { lejos: 26 }], ['Q', [5, 8], pc('A′', [5, 8]), 'f', 0, { lejos: 30 }], ['B', [4, 1], pc('B', [4, 1]), 'o', -90]], { vista: { x: [-3, 9.4], y: [-1.6, 10.6] }, alto: 300 }),
      [['El centro es el punto medio de AA′.', ['O = ((1 + 5) ÷ 2; (2 + 8) ÷ 2) = (3; 5)']],
        ['Con h = 3 y k = 5 se halla la imagen de B.', ['2 · 3 − 4 = 2', Y, '2 · 5 − 1 = 9']]],
      ['B′ = ', dF('(2; 9)')]),
    ej(3, 'El perímetro no cambia', 'El triángulo de vértices A(0; 0), B(3; 0) y C(0; 4) gira media vuelta alrededor de O(1; 1). Halla los vértices de la imagen y su perímetro.', [D.oh, D.dist, D.cons],
      figC('El triángulo ABC, con A(0; 0), B(3; 0) y C(0; 4), y el centro O(1; 1)', [['A', [0, 0], 'A', 'o', -135], ['B', [3, 0], 'B', 'o', -45], ['C', [0, 4], 'C', 'o', 135], ['O', [1, 1], 'O', 'i', 45]], { regs: [{ puntos: ['A', 'B', 'C'], color: 'o', opacidad: 0.2, sinBorde: false }], vista: { x: [-2.6, 4.6], y: [-3.6, 5.6] }, alto: 300 }),
      [['Con h = 1 y k = 1, cada vértice (x; y) pasa a (2 − x; 2 − y).', ['A′(2; 2)', Y, 'B′(−1; 2)', Y, 'C′(2; −2)']],
        ['La imagen mide lo mismo que el original: catetos 3 y 4, e hipotenusa √(3² + 4²) = 5.', ['3 + 4 + 5 = ', dF('12')]]],
      [dF('A′(2; 2)'), ', ', dF('B′(−1; 2)'), ', ', dF('C′(2; −2)'), '; perímetro ', dF('12')]),
    ej(3, 'Las simetrías de un segmento', '¿Cuántos ejes de simetría tiene un segmento AB? ¿Tiene centro de simetría?', [D.te, D.tc],
      { alt: 'Un segmento de extremos A y B', vista: { x: [-4.4, 4.4], y: [-1.6, 1.6] }, alto: 130,
        puntos: [pt('A', [-3, 0], { rotulo: 'A', color: 'o', lado: 90 }), pt('B', [3, 0], { rotulo: 'B', color: 'o', lado: 90 })], segmentos: [{ de: 'A', a: 'B', color: 'o' }] },
      [['Su mediatriz es un eje: al reflejar en ella, A y B se intercambian.'],
        ['La recta que contiene al segmento también es un eje: todos sus puntos están sobre ella y quedan en su lugar. Suele olvidarse.'],
        ['Con media vuelta alrededor del punto medio, A cae sobre B y B sobre A: ese punto es su centro.']],
      [dF('2 ejes'), ' y ', dF('tiene centro'), ', su punto medio']),
    ej(3, 'Eje contra centro', 'Sea P(3; 2). Q es su simétrico respecto del eje y, y R, su simétrico respecto del origen. ¿Cuánto mide QR?', [D.ey, D.or, D.dist],
      figC('El punto P(3; 2), el eje y y el origen O', [['P', [3, 2], pc('P', [3, 2]), 'o'], ['O', [0, 0], 'O', 'i', -135]], { ejeV: 0, rotV: null, vista: { x: [-5.6, 5.6], y: [-4.4, 4.4] }, alto: 290 }),
      [['Respecto del eje y cambia solo la x; respecto del origen cambian las dos.', ['Q(−3; 2)', Y, 'R(−3; −2)']],
        ['Q y R tienen la misma x: el segmento QR es vertical.', ['QR = 2 − (−2) = ', dF('4')]]],
      ['QR = ', dF('4')]),
  ];

  // «En el mundo»: las figuras de los naipes, de dos cabezas. Fuente: International Playing-Card Society.
  const MUNDO2 = {
    hecho: 'El rey de los naipes no tiene pies',
    parrafos: [
      'En una baraja antigua, el rey, la reina y la sota se dibujaban de cuerpo entero, con pies. Si la carta te llegaba de cabeza, la girabas para mirarla bien, y se cuenta que ese gesto les avisaba a los demás jugadores que tenías una figura en la mano.',
      'En el siglo XIX los fabricantes cambiaron el dibujo: partieron la figura por la mitad y la repitieron girada media vuelta en torno al centro de la carta. Desde entonces la carta tiene centro de simetría: de cabeza se ve exactamente igual, y nadie necesita girarla.',
    ],
    figura: { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200"><rect x="100" y="14" width="120" height="172" rx="12" fill="none" stroke="currentColor" stroke-width="2"/><line x1="100" y1="100" x2="220" y2="100" stroke="currentColor" stroke-width="1" stroke-dasharray="4 5"/><g fill="none" stroke="var(--c-o)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="160" cy="58" r="13"/><path d="M146 40l5 -12l9 9l9 -9l5 12"/><path d="M130 100c4 -22 16 -28 30 -28s26 6 30 28"/></g><g fill="none" stroke="var(--c-f)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(180 160 100)"><circle cx="160" cy="58" r="13"/><path d="M146 40l5 -12l9 9l9 -9l5 12"/><path d="M130 100c4 -22 16 -28 30 -28s26 6 30 28"/></g><circle cx="160" cy="100" r="4" fill="var(--c-i)"/></svg>',
      alt: 'Un naipe con una figura de dos cabezas: la mitad de abajo es la de arriba girada media vuelta alrededor del centro de la carta' },
    pregunta: {
      texto: 'Un fabricante quiere que una carta se vea igual de cabeza. ¿Qué debe cumplir su dibujo?',
      opciones: [
        { id: 'c', texto: 'Que cada punto tenga su pareja al otro lado del centro', correcta: true },
        { id: 'eje-v', texto: 'Que su mitad izquierda sea el reflejo de la derecha', error: 'BG10', siFuera: 'Eso le da un eje vertical, que es otra simetría. Una carta así, puesta de cabeza, puede verse distinta: un corazón sigue teniendo su eje, pero queda con la punta hacia arriba.' },
        { id: 'eje-h', texto: 'Que su mitad de arriba sea el reflejo de la de abajo', error: 'BG10', siFuera: 'Está cerca: arriba y abajo se parecen. Pero un reflejo voltea, y la figura reflejada miraría hacia el otro lado. Poner la carta de cabeza es girarla, no reflejarla.' },
        { id: 'iguales', texto: 'Que sus dos mitades tengan la misma área', error: 'GE-SIM-mitades', siFuera: 'Tener mitades de igual tamaño no alcanza: cualquier recta por el centro de la carta la parte así. Hace falta que cada punto del dibujo tenga su pareja.' },
      ],
      porque: 'Poner la carta de cabeza es girarla media vuelta en torno a su centro. Se ve igual solo si ese centro queda en la mitad entre cada punto del dibujo y otro punto igual: un centro de simetría.',
    },
    fuente: 'International Playing-Card Society (i-p-c-s.org) y Encyclopaedia Britannica, «Playing card»: figuras de dos cabezas, siglo XIX.',
  };

  function resuelve2(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const O = [r.ent(-2, 3), r.ent(-2, 3)], A = [O[0] - r.ent(1, 3), O[1] + r.ent(1, 3)], B = [O[0] + r.ent(2, 4), O[1] + r.ent(2, 4)], Q = refO(B, O);
      return {
        enunciado: `Una regla de extremos A${par(A)} y B${par(B)} gira media vuelta alrededor del punto O${par(O)}. ¿Dónde queda el extremo B?`,
        datos: [D.cen, D.oh, D.or],
        dibujo: FG(fig2({ alt: `El segmento de A${par(A)} a B${par(B)} y el punto O${par(O)}`, pts: [['A', A, 'A', 'o'], ['B', B, pc('B', B), 'o'], ['O', O, pc('O', O), 'i', -90]], segs: [['A', 'B', { color: 'o' }]], vista: { x: [Math.min(Q[0], A[0], 0) - 2.4, Math.max(B[0], 0) + 2.4], y: [Math.min(Q[1], 0) - 2, Math.max(B[1], A[1], 0) + 2] }, alto: 300 })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la imagen de B: dónde queda ese extremo después de la media vuelta.' },
          { tipo: 'datos', texto: `B${par(B)} y el centro O${par(O)}. El otro extremo, A, no hace falta para hallar la imagen de B.` },
          { tipo: 'regla', texto: 'Media vuelta alrededor de O es la simetría respecto de O: O queda en la mitad entre B y su imagen. El centro no es el origen, así que sirve la fórmula con h y k.', ecuacion: junto(['(x; y) → (2', dI('h'), ' − x; 2', dI('k'), ' − y)']) },
          { tipo: 'cuentas', texto: `Con h = ${f(O[0])} y k = ${f(O[1])}:`, ecuacion: junto([`2 · ${pn(O[0])} − ${pn(B[0])} = ${f(Q[0])}`, Y, `2 · ${pn(O[1])} − ${pn(B[1])} = ${f(Q[1])}`]) },
          { tipo: 'sentido', texto: `De B a O se retrocede ${f(B[0] - O[0])} en x y ${f(B[1] - O[1])} en y; de O a B′${par(Q)}, otro tanto. O quedó en la mitad.` },
        ],
        respuesta: junto(['B′ = ', dF(par(Q))]),
      };
    }
    if (t === 1) {
      const g = FIG_RES[Math.floor(s / 3) % FIG_RES.length];
      return {
        enunciado: `¿Cuántos ejes de simetría tiene ${g.nom}? ¿Tiene centro de simetría?`,
        datos: [D.te, D.tc, D.para],
        pasos: [
          { tipo: 'pide', texto: 'Piden dos cosas distintas: cuántas rectas lo reflejan sobre sí mismo, y si hay un punto que lo deja igual con media vuelta.' },
          { tipo: 'regla', texto: 'Cada prueba se hace con toda la figura: una recta es eje solo si cada vértice cae sobre un vértice; un punto es centro solo si pasa lo mismo con la media vuelta.' },
          { tipo: 'aplica', texto: g.prueba },
          { tipo: 'sentido', texto: g.sentido },
        ],
        respuesta: [dF(nEjes(g.ejes).toLowerCase()), ' y ', dF(g.centro ? 'tiene centro' : 'no tiene centro')],
      };
    }
    const A = [r.ent(-5, 1), r.ent(-4, 2)], O = [A[0] + r.ent(2, 4), A[1] + r.ent(1, 4)], C = refO(A, O);
    return {
      enunciado: `A${par(A)} y C${par(C)} son vértices opuestos de un paralelogramo. ¿Dónde está su centro de simetría?`,
      datos: [D.tc, D.para, D.pm],
      dibujo: FG(fig2({ alt: `Los puntos A${par(A)} y C${par(C)}, vértices opuestos de un paralelogramo`, pts: [['A', A, pc('A', A), 'o', -90], ['C', C, pc('C', C), 'o']], vista: { x: [Math.min(A[0], 0) - 3, Math.max(C[0], 0) + 3], y: [Math.min(A[1], 0) - 2.2, Math.max(C[1], 0) + 2.2] }, alto: 300 })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el punto alrededor del cual, con media vuelta, el paralelogramo cae sobre sí mismo.' },
        { tipo: 'datos', texto: `Dos vértices opuestos: A${par(A)} y C${par(C)}. Los une una diagonal.` },
        { tipo: 'regla', texto: 'Con la media vuelta, A debe caer sobre C. El centro queda entonces en la mitad de AC: es el punto medio de la diagonal.' },
        { tipo: 'cuentas', texto: 'El punto medio de A y C:', ecuacion: junto([`((${pn(A[0])} + ${pn(C[0])}) ÷ 2; (${pn(A[1])} + ${pn(C[1])}) ÷ 2) = `, dI(par(O))]) },
        { tipo: 'sentido', texto: `De A a O${par(O)} se avanza ${f(O[0] - A[0])} en x y ${f(O[1] - A[1])} en y, lo mismo que de O a C. La otra diagonal pasa por el mismo punto.` },
      ],
      respuesta: junto(['El centro es ', dI(par(O))]),
    };
  }

  // «Ahora tú» (idea 2). Errores: BG10 (refleja en una recta por O; documentado), GE-SIM2 (usa el origen), GE-SIM3 (no
  // duplica), GE-SIM4 (punto medio mal armado), GE-SIM-pie (se queda en el centro), GE-SIM-diagonal, GE-SIM-fijo y
  // GE-SIM-doble (ejes y centro de una figura; el de las diagonales, documentado en el romboide: Moravcová y otros, 2021).
  function casoCentro(r) {
    const O = [r.ent(1, 3) * r.de([-1, 1]), r.ent(1, 3) * r.de([-1, 1])], P = [O[0] + r.ent(1, 5) * r.de([-1, 1]), O[1] + r.ent(1, 5) * r.de([-1, 1])], Q = refO(P, O);
    if (P[0] === 0 || P[1] === 0) return null;
    return { pregunta: `¿Cuál es el simétrico de P${par(P)} respecto del punto O${par(O)}?`, datos: [D.cen],
      dibujo: FG(fig2({ alt: `El punto P${par(P)} y el centro O${par(O)}`, pts: [['P', P, pc('P', P), 'o', P[1] > O[1] ? 90 : -90], ['O', O, pc('O', O), 'i', P[1] > O[1] ? -90 : 90]], vista: { x: [-10.6, 10.6], y: [-9.6, 9.6] }, alto: 300 })),
      opciones: opsT(par(Q), [
        { id: 'eje', texto: par([Q[0], P[1]]), error: 'BG10', siFuera: 'Llevar P al otro lado de O está bien. Pero ese punto es su reflejo en la recta vertical que pasa por O: respecto de un punto cambian las dos coordenadas.' },
        { id: 'origen', texto: par([-P[0], -P[1]]), error: 'GE-SIM2', siFuera: `Cambiar los dos signos sirve cuando el centro es el origen. Aquí el centro es O${par(O)}: cada coordenada pasa a dos veces la de O menos la de P.` },
        { id: 'una', texto: par([O[0] - P[0], O[1] - P[1]]), error: 'GE-SIM3', siFuera: 'Restar las coordenadas de P y O da el paso de P a O. Falta darlo otra vez desde O: por eso las coordenadas de O van dos veces.' },
      ]),
      solucion: { texto: 'O queda en la mitad de PP′: cada coordenada de P′ es dos veces la de O menos la de P.', ecuacion: junto([`2 · ${pn(O[0])} − ${pn(P[0])} = ${f(Q[0])}`, Y, `2 · ${pn(O[1])} − ${pn(P[1])} = ${f(Q[1])}`, FL, dF(par(Q))]) } };
  }
  function casoHallaCentro(r) {
    const O = [r.ent(-3, 3), r.ent(-3, 3)], dx = r.ent(1, 4) * r.de([-1, 1]), dy = r.ent(1, 4) * r.de([-1, 1]), P = [O[0] - dx, O[1] - dy], Q = [O[0] + dx, O[1] + dy];
    if (O[0] === 0 && O[1] === 0) return null;
    return { pregunta: `P${par(P)} y P′${par(Q)} son simétricos respecto de un punto O. ¿Cuál es O?`, datos: [D.cen, D.pm],
      dibujo: FG(fig2({ alt: `Los puntos P${par(P)} y P′${par(Q)}`, pts: [['P', P, pc('P', P), 'o', dy > 0 ? -90 : 90], ['Q', Q, pc('P′', Q), 'f', dy > 0 ? 90 : -90]], vista: { x: [-9.6, 9.6], y: [-8.6, 8.6] }, alto: 300 })),
      opciones: opsT(par(O), [
        { id: 'suma', texto: par([P[0] + Q[0], P[1] + Q[1]]), error: 'GE-SIM4', siFuera: 'Sumar las coordenadas está bien, pero falta dividir entre 2: el centro es el punto medio de PP′.' },
        { id: 'resta', texto: par([dx, dy]), error: 'GE-SIM4', siFuera: 'Restar y partir entre 2 da medio paso de P a P′, que no es un lugar. El punto medio se saca sumando las coordenadas y dividiendo entre 2.' },
        { id: 'origen', texto: '(0; 0)', error: 'GE-SIM2', siFuera: 'El origen sería el centro solo si las coordenadas de P′ fueran las opuestas de las de P. Aquí no lo son: el centro es el punto medio de PP′.' },
        { id: 'paso', texto: par([2 * dx, 2 * dy]), error: 'GE-SIM4', siFuera: 'Restar las coordenadas da el paso entero de P a P′. El centro está a medio camino: se suman las coordenadas y se divide entre 2.' },
      ]),
      solucion: { texto: 'El centro es el punto medio de PP′.', ecuacion: junto([`((${pn(P[0])} + ${pn(Q[0])}) ÷ 2; (${pn(P[1])} + ${pn(Q[1])}) ÷ 2) = `, dI(par(O))]) } };
  }
  function casoDistCentro(r) {
    const [dx, dy, L] = r.de([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]);
    const P = [r.ent(-3, 3), r.ent(-3, 3)], O = [P[0] + dx * r.de([-1, 1]), P[1] + dy * r.de([-1, 1])];
    return { pregunta: `P′ es el simétrico de P${par(P)} respecto del punto O${par(O)}. ¿Cuánto mide el segmento PP′?`, datos: [D.cen, D.dist],
      opciones: ops(2 * L, [
        { id: 'mitad', valor: L, error: 'GE-SIM-pie', siFuera: `La distancia entre dos puntos está bien usada: ${f(L)} es lo que hay de P a O. Pero P′ está al otro lado de O, a otro tanto.` },
        { id: 'suma', valor: 2 * (dx + dy), error: 'GE-SIM4', siFuera: 'Duplicar está bien, porque O queda en la mitad. Pero la distancia de P a O no es la suma de lo que se avanza en x y en y: se usa la raíz de la suma de los cuadrados.' },
        { id: 'catetos', valor: dx + dy, error: 'GE-SIM4', siFuera: `Avanzar ${f(dx)} en x y ${f(dy)} en y lleva de P a O, pero la distancia se mide en línea recta, con la raíz. Y después hay que duplicarla.` },
      ], x => f(x)),
      solucion: { texto: 'O está en la mitad de PP′: se halla PO y se duplica.', ecuacion: junto([`PO = √(${f(dx)}² + ${f(dy)}²) = ${f(L)}`, FL, `PP′ = 2 · ${f(L)} = `, dF(f(2 * L))]) } };
  }
  function casoParal(r) {
    const O = [r.ent(2, 5), r.ent(2, 5)], A = [O[0] - r.ent(2, 4), O[1] - r.ent(1, 3)], B = [O[0] + r.ent(1, 3), O[1] - r.ent(1, 2)], C = refO(A, O), Dp = refO(B, O);
    if (casi((B[0] - A[0]) * (O[1] - A[1]), (B[1] - A[1]) * (O[0] - A[0]))) return null;
    return { pregunta: `En el paralelogramo ABCD, A${par(A)}, B${par(B)}, y las diagonales AC y BD se cortan en O${par(O)}. ¿Cuál es el vértice D?`, datos: [D.para, D.cen],
      dibujo: FG(fig2({ alt: `Los vértices A${par(A)} y B${par(B)} de un paralelogramo y el punto O${par(O)}, donde se cortan sus diagonales`, pts: [['A', A, pc('A', A), 'o', -90], ['B', B, pc('B', B), 'o', -90], ['O', O, pc('O', O), 'i']], vista: { x: [-3.6, 12.6], y: [-2.6, 11.6] }, alto: 300 })),
      opciones: opsT(par(Dp), [
        { id: 'vc', texto: par(C), error: 'GE-SIM4', siFuera: `La cuenta está bien hecha, pero con A: ${par(C)} es el vértice C, el de enfrente de A. D está enfrente de B, sobre la diagonal BD.` },
        { id: 'eje', texto: par([Dp[0], B[1]]), error: 'BG10', siFuera: 'Llevar B al otro lado de O está bien. Pero ese punto es su reflejo en la recta vertical que pasa por O: respecto de un punto cambian las dos coordenadas.' },
        { id: 'una', texto: par([O[0] - B[0], O[1] - B[1]]), error: 'GE-SIM3', siFuera: 'Restar las coordenadas de B y O da el paso de B a O. Falta darlo otra vez desde O: las coordenadas de O van dos veces.' },
      ]),
      solucion: { texto: 'Las diagonales se cortan en su punto medio: D es el simétrico de B respecto de O.', ecuacion: junto([`2 · ${f(O[0])} − ${pn(B[0])} = ${f(Dp[0])}`, Y, `2 · ${f(O[1])} − ${pn(B[1])} = ${f(Dp[1])}`, FL, dF(`D${par(Dp)}`)]) } };
  }
  function casoFigura(r) {
    const g = r.de(FIG_AT);
    return { pregunta: `¿Cuántos ejes de simetría tiene ${g.nom}, y tiene o no centro de simetría?`, datos: [D.te, D.tc],
      opciones: opsT(simTxt(g.ejes, g.centro), g.malos.map(([e, c, error, siFuera], i) => ({ id: `m${i}`, texto: simTxt(e, c), error, siFuera }))),
      solucion: { texto: g.por } };
  }

  const ideaCentral = {
    id: 'simetria-central',
    titulo: 'Simetría central: media vuelta',
    pregunta: '¿Qué figuras quedan igual después de darles media vuelta?',
    temas: ['Simetría respecto de un punto'],
    pieza: PZ,
    aprendizaje: 'El centro queda en la mitad de PP′: es media vuelta, que gira sin voltear. Tener centro de simetría no es tener un eje.',
    actividad: 'Mover el chinche de un banderín y ver dónde cae su copia girada.',
    // Lee: el chinche, la media vuelta y las palabras. No dice qué figuras tienen centro ni eje (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Un chinche y media vuelta', texto: 'Clava un banderín de cartulina en un tablero con un chinche y dale media vuelta: lo que apuntaba a la derecha apunta ahora a la izquierda, y lo de arriba queda abajo. El chinche es lo único que no se mueve.' },
        { titulo: 'Simetría central', texto: 'Girar media vuelta alrededor de un punto O se llama simetría central, y O es el centro. Cada punto P pasa a su simétrico P′, al otro lado de O. Si con esa media vuelta la figura se puede superponer consigo misma, O es su centro de simetría.',
          pieza: PZ, dibujo: { datos: tablero(0, 0), estado: {} } },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve el chinche y mira dos cosas: cómo queda O respecto de P y de P′, y si la copia del banderín sale volteada, como en el doblez, o solo girada.' },
      ],
    },
    ejemplos: EJ2,
    juega: {
      pieza: PZ,
      consigna: 'Un banderín de cartulina está sujeto al tablero con un chinche en O. La copia violeta es el banderín con media vuelta.',
      mision: { texto: 'Mueve el chinche O hasta que P′ caiga dentro del aro.', logrado: v => casi(v.ox, 1) && casi(v.oy, 1),
        bien: 'Listo: O quedó justo en la mitad entre P y P′.' },
      voz: 'Mueve el chinche. Mira dónde queda O entre P y P′.',
      leyenda: [
        { s: dO('P'), t: 'la punta del banderín' },
        { s: dF('P′'), t: 'la imagen de P' },
        { s: dI('O'), t: 'el chinche, que no se mueve' },
      ],
      controles: [
        { id: 'ox', etiqueta: 'x de O', min: 0, max: 2, paso: 0.5, inicio: 0, unidad: '', decimales: 1, color: 'c-i' },
        { id: 'oy', etiqueta: 'y de O', min: 0, max: 2, paso: 0.5, inicio: 0, unidad: '', decimales: 1, color: 'c-i' },
      ],
      dibujo: v => ({ datos: tablero(v.ox, v.oy), estado: {} }),
      arrastres: [{ id: 'chinche', etiqueta: 'chinche O', color: 'c-i',
        donde: v => enPantalla(tablero(v.ox, v.oy), [v.ox, v.oy]),
        mover: (q, v) => { const p = alPlano(tablero(v.ox, v.oy), q); return { ox: p[0], oy: p[1] }; } }],
      lectura: v => { const d = dist(P2, [v.ox, v.oy]); return [dO('P'), dI('O'), `${ig(d)}${f(d)}`, Y, dI('O'), dF('P′'), `${ig(d)}${f(d)}: `, dI('O'), ' al medio']; },
      minimo: 3,
    },
    predice: {
      pregunta: PRED2,
      datos: ['ABCD es un paralelogramo: sus lados opuestos son paralelos e iguales.', 'Los lados AB y BC no miden lo mismo, y sus ángulos no son rectos.', 'O es el punto donde se cortan las diagonales AC y BD.'],
      voz: 'Imagina cada movimiento con la cartulina en la mano.',
      opciones: [
        { id: 'c', texto: 'Solo con la media vuelta', correcta: true },
        { id: 'dos', texto: 'Con los dos movimientos', error: 'GE-SIM-diagonal', siFuera: 'Es cierto que la diagonal AC parte el romboide en dos triángulos iguales. Pero al voltearlo, B no cae sobre D: los triángulos son iguales sin ser reflejo uno del otro.' },
        { id: 'doblez', texto: 'Solo al voltearlo sobre AC', error: 'BG10', siFuera: 'Voltear sobre una recta y dar media vuelta no son lo mismo. Al voltear sobre AC, B cae fuera del hueco; con la media vuelta, cada vértice cae sobre el de enfrente.' },
        { id: 'ninguno', texto: 'Con ninguno de los dos', error: 'GE-SIM-fijo', siFuera: 'Es verdad que con la media vuelta cada vértice cambia de sitio. Pero la figura entera vuelve a ocupar su hueco: A cae donde estaba C, y B donde estaba D.' },
      ],
      dibujo: { datos: romboide(), estado: {} },
      revelar: { datos: romboide({ sol: true, alt: 'El romboide ABCD: O está en la mitad de cada diagonal, y al voltear sobre AC el vértice B cae en B′, fuera del romboide y lejos de D' }), estado: {} },
      coincide: 'Coincide: con media vuelta, cada vértice cae sobre el de enfrente; al voltearlo sobre AC, B cae fuera del hueco.',
      noCoincide: 'Revisemos: O está en la mitad de las dos diagonales, así que con media vuelta A cae sobre C y B sobre D. Al voltear sobre AC, en cambio, B no cae sobre D.',
    },
    mira: {
      haz: ['Dale media vuelta sobre O', 'Voltéalo sobre AC', 'Compara las dos pruebas', 'Piensa en otras figuras'],
      pieza: PZ,
      datos: romboide({ sol: true, pasos: { m: 1, mh: 2, b: 3 }, alt: 'El romboide ABCD: O está en la mitad de cada diagonal, y al voltear sobre AC el vértice B cae en B′, fuera del romboide y lejos de D' }),
      voz: 'Primero la media vuelta; después, el volteo sobre la diagonal.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En un paralelogramo, las diagonales se cortan en su punto medio: O está a la misma distancia de A que de C, y de B que de D.', ecuacion: junto(['OA = OC', Y, 'OB = OD']) },
        { estado: { corte: 2 }, texto: 'Con media vuelta alrededor de O, A cae donde estaba C, y B donde estaba D. Los vértices se intercambian, pero el romboide ocupa el mismo hueco: O es su centro de simetría.' },
        { estado: { corte: 3 }, texto: 'Al voltearlo sobre AC, A y C no se mueven, y B pasa a B′, que no es D. Para que cayera en D, BD tendría que ser perpendicular a AC, y no lo es.' },
        { estado: { corte: 3 }, texto: 'El romboide tiene centro de simetría, pero ningún eje. Son dos pruebas distintas, y cada una se hace con la figura entera.' },
        { estado: { corte: 3 }, texto: 'Con esas pruebas, el rectángulo y el rombo tienen centro y 2 ejes; el cuadrado, centro y 4 ejes. Un polígono regular de n lados tiene n ejes, y centro si n es par.' },
      ],
    },
    regla: {
      texto: 'El simétrico de P respecto de un punto O es el punto P′ que deja a O en la mitad de PP′: media vuelta alrededor de O. La figura queda girada, no volteada. Una figura tiene centro de simetría si con esa media vuelta cae sobre sí misma, y tiene un eje si cae sobre sí misma al reflejarla.',
      ecuacion: [junto(['centro O(', dI('h'), '; ', dI('k'), '):']), RL, junto(['(x; y) → (2', dI('h'), ' − x; 2', dI('k'), ' − y)']), RL, junto('origen:   (x; y) → (−x; −y)')],
      condicion: 'O está en la recta PP′, en su mitad. Todo paralelogramo tiene centro, el cruce de sus diagonales; ejes, solo el rectángulo y el rombo (2) y el cuadrado (4). Un polígono regular de n lados tiene n ejes, y centro si n es par.',
      voz: 'El centro siempre al medio. Y cada prueba, con la figura entera.',
      dibujo: { pieza: PZ, datos: reglaCentral(), estado: {} },
    },
    mundo: MUNDO2,
    resuelve: { pieza: PZ, generar: resuelve2 },
    ahoraTu: {
      pieza: PZ,
      voz: '¿Te piden un punto o las simetrías de una figura? Empieza por ahí.',
      generar(s) { return conCuatro([casoCentro, casoHallaCentro, casoFigura, casoDistCentro, casoParal][s % 5], azar(s + 7), firmasDe(EJ2, [PRED2]), deResuelve(resuelve2, s)); },
    },
  };

  // ======================= Idea 3: dos reflejos seguidos =======================
  // Objeto de la primera pantalla: dos espejos de pie sobre una mesa, vistos desde arriba, y el banderín.
  // Cambia: la separación de los espejos · Permanece: el banderín y el primer espejo · Progresa: el banderín final
  // avanza el doble de la separación · Se reserva: espejos que se cruzan (Predice) · Debe verse: dos reflejos no voltean.
  const P3 = [-2, 0.5];
  const mesa = (d, o = {}) => {
    const orig = mueve(BAND, P3[0], P3[1]), r1 = orig.map(q => refV(q, 0)), r2 = r1.map(q => refV(q, d));
    const p0 = mueve(PALO, P3[0], P3[1]), p1 = p0.map(q => refV(q, 0)), pa = conPalo('~p', p0), pm = conPalo('~m', p1, { discontinua: true, grosor: 'fino' }), pb = conPalo('~q', p1.map(q => refV(q, d)));
    const datos = {
      alt: o.alt || `Una mesa vista desde arriba con dos espejos paralelos separados ${f(d)}: el banderín se refleja en el primero y esa imagen, en el segundo; el banderín final queda ${f(2 * d)} a la derecha del original, sin voltear`,
      vista: { x: [-4.6, 4.8], y: [-2.4, 2.6] }, cuadricula: { paso: 1 }, alto: 200,
      puntos: [pt('P', P3, { rotulo: 'P', color: 'o', lado: 90 }), pt('P1', refV(P3, 0), { rotulo: 'P′', hueco: true, lado: d === 2 ? 180 : 90 }), pt('P2', refV(refV(P3, 0), d), { rotulo: 'P″', color: 'f', lado: d < 2 ? 120 : d === 2 ? 0 : 30, lejos: 4 }),
        pt('r1', [0, -2.4], { sinPunto: true }), pt('r2', [0, 2.6], { sinPunto: true }), pt('s1', [d, -2.4], { sinPunto: true }), pt('s2', [d, 2.6], { sinPunto: true }), ...pa.puntos, ...pm.puntos, ...pb.puntos],
      regiones: [{ puntos: orig, color: 'o', opacidad: 0.3, sinBorde: false }, { puntos: r1, opacidad: 0.04, discontinua: true }, { puntos: r2, color: 'f', opacidad: 0.3, sinBorde: false }],
      segmentos: [{ de: 'r1', a: 'r2', color: 'i', grosor: 'variable' }, { de: 's1', a: 's2', grosor: 'variable' }, pa.segmento, pm.segmento, pb.segmento],
      rotulos: [{ x: -0.25, y: -2, texto: 'r', color: 'i', ancla: 'end' }, { x: d + 0.25, y: -2, texto: 's', ancla: 'start' }],
    };
    return acomoda(datos, new Set(datos.puntos.filter(q => q.rotulo)), new Set());
  };
  const PRED3 = 'Ahora los dos espejos se cruzan en ángulo recto en el punto O. El banderín se refleja primero en r, y esa imagen se refleja en s. ¿Qué movimiento único lleva el banderín original al final?';
  const cruz = (o = {}) => {
    const k = o.pasos || {}, orig = mueve(BAND, 3, 2.5), r1 = orig.map(q => [-q[0], q[1]]), r2 = r1.map(q => [q[0], -q[1]]);
    const p0 = mueve(PALO, 3, 2.5), p1 = p0.map(q => [-q[0], q[1]]), pa = conPalo('~p', p0), pm = conPalo('~m', p1, { discontinua: true, grosor: 'fino', desde: k.a || 0 }), pb = conPalo('~q', p1.map(q => [q[0], -q[1]]), { desde: k.b || 0 });
    return {
      alt: o.alt || 'Dos espejos que se cruzan en ángulo recto en O, el espejo r vertical y el espejo s horizontal, y el banderín arriba a la derecha',
      vista: { x: [-3.8, 3.8], y: [-3.8, 3.8] }, cuadricula: { paso: 1 }, alto: 290,
      puntos: [pt('O', [0, 0], { rotulo: 'O', lado: -45, lejos: 2 }), pt('r1', [0, -3.8], { sinPunto: true }), pt('r2', [0, 3.8], { sinPunto: true }), pt('s1', [-3.8, 0], { sinPunto: true }), pt('s2', [3.8, 0], { sinPunto: true }),
        pt('P', [3, 2.5], { rotulo: 'P', color: 'o', lado: 90 }), ...pa.puntos, ...(o.sol ? [...pm.puntos, ...pb.puntos] : []),
        ...(o.sol ? [pt('P1', [-3, 2.5], { rotulo: 'P′', hueco: true, lado: 90, desde: k.a || 0 }), pt('P2', [-3, -2.5], { rotulo: 'P″', color: 'f', lado: -90, desde: k.b || 0 })] : [])],
      regiones: [{ puntos: orig, color: 'o', opacidad: 0.3, sinBorde: false },
        ...(o.sol ? [{ puntos: r1, opacidad: 0.04, discontinua: true, desde: k.a || 0 }, { puntos: r2, color: 'f', opacidad: 0.3, sinBorde: false, desde: k.b || 0 }] : [])],
      segmentos: [{ de: 'r1', a: 'r2', color: 'i', grosor: 'variable' }, { de: 's1', a: 's2', grosor: 'variable' }, pa.segmento, ...(o.sol ? [pm.segmento, pb.segmento] : []),
        ...(o.sol ? [{ de: 'P', a: 'P2', discontinua: true, grosor: 'fino', desde: k.c || 0 }] : [])],
      angulos: [{ en: 'O', de: 's2', a: 'r2', color: 'h' }],
      rotulos: [{ x: 0.3, y: -3.3, texto: 'r', color: 'i', ancla: 'start' }, { x: 3.4, y: -0.5, texto: 's', ancla: 'middle' }],
    };
  };

  // Ejemplos de la idea 3. Cuentas rehechas aparte (simetria.test.js: cada cadena se rehace reflejando dos veces con el
  // pie de la perpendicular; traslaciones y giros, midiendo el resultado).
  const EJ3 = [
    ej(1, 'Dos espejos paralelos', 'Dos espejos paralelos están separados 4 cm. Una figura se refleja en uno, y esa imagen, en el otro. ¿Cuánto se trasladó la figura?', [D.dpar, D.dcor], null,
      [['Los ejes son paralelos: el resultado es una traslación del doble de la separación.', ['2 · 4 = ', dF('8 cm')]]],
      ['Se trasladó ', dF('8 cm')]),
    ej(1, 'Dos espejos que se cortan', 'Dos ejes se cortan en O y forman un ángulo de 30°. Una figura se refleja en uno y después en el otro. ¿Cuánto giró?', [D.dpar, D.dcor], null,
      [['Los ejes se cortan: el resultado es un giro alrededor de O, del doble del ángulo entre ellos.', ['2 · 30° = ', dF('60°')]]],
      ['Giró ', dF('60°'), ' alrededor de O']),
    ej(1, 'Dos veces el mismo eje', 'El punto P(3; 2) se refleja en el eje x, y su imagen se vuelve a reflejar en el eje x. ¿Dónde queda?', [D.ex], null,
      [['El primer reflejo cambia el signo de la y; el segundo lo cambia de nuevo.', ['(3; 2)', FL, '(3; −2)', FL, dF('(3; 2)')]],
        ['Reflejar dos veces en el mismo eje devuelve cada punto a su lugar.']],
      ['P″ = ', dF('(3; 2)'), ', el mismo punto']),
    ej(1, 'Eje y, después eje x', 'El punto P(2; 5) se refleja en el eje y, y su imagen se refleja en el eje x. ¿Dónde queda?', [D.ex, D.ey, D.orden],
      fig2({ alt: 'El punto P(2; 5) y los dos ejes de coordenadas', pts: [['P', [2, 5], pc('P', [2, 5]), 'o']], vista: { x: [-5.6, 5.6], y: [-6.6, 6.8] }, alto: 290 }),
      [['Primero cambia la x; después, en lo que salió, cambia la y.', ['(2; 5)', FL, '(−2; 5)', FL, dF('(−2; −5)')]],
        ['Los ejes forman 90°: los dos reflejos juntos son un giro de 180° alrededor del origen.']],
      ['P″ = ', dF('(−2; −5)')]),
    ej(1, 'La separación de los espejos', 'Después de reflejarse en dos espejos paralelos, uno tras otro, una figura quedó trasladada 14 cm. ¿Qué separación tienen los espejos?', [D.dpar], null,
      [['La traslación es el doble de la separación: la separación es la mitad.', ['14 ÷ 2 = ', dF('7 cm')]]],
      ['Están separados ', dF('7 cm')]),
    ej(2, 'Dos rectas verticales', 'El punto P(2; 3) se refleja en la recta x = 1, y su imagen, en la recta x = 4. Halla el punto final P″.', [D.xh, D.orden],
      fig2({ alt: 'El punto P(2; 3) y las rectas verticales x = 1 y x = 4', pts: [['P', [2, 3], pc('P', [2, 3]), 'o']], ejeV: 1, ejeV2: 4, vista: { x: [-1.6, 9.6], y: [-1.6, 4.8] } }),
      [['Primer reflejo, con h = 1:', ['2 · 1 − 2 = 0', FL, 'P′(0; 3)']],
        ['Segundo reflejo, con h = 4, sobre P′ y no sobre P:', ['2 · 4 − 0 = 8', FL, dF('P″(8; 3)')]],
        ['P avanzó 6 a la derecha: el doble de la separación de las rectas, que es 3.']],
      ['P″ = ', dF('(8; 3)')]),
    ej(2, 'El orden cambia el resultado', 'El punto P(2; 3) se refleja primero en la recta x = 4, y su imagen, en la recta x = 1. Halla el punto final P″.', [D.xh, D.orden], null,
      [['Primer reflejo, con h = 4:', ['2 · 4 − 2 = 6', FL, 'P′(6; 3)']],
        ['Segundo reflejo, con h = 1:', ['2 · 1 − 6 = −4', FL, dF('P″(−4; 3)')]],
        ['P retrocedió 6: la traslación va del primer eje hacia el segundo, que ahora está a la izquierda.']],
      ['P″ = ', dF('(−4; 3)')]),
    ej(2, 'Dos rectas horizontales', 'El punto P(1; 0) se refleja en la recta y = −1, y su imagen, en la recta y = 2. Halla el punto final P″.', [D.yk, D.orden],
      fig2({ alt: 'El punto P(1; 0), la primera recta y = −1, en turquesa, y la segunda, y = 2', pts: [['P', [1, 0], pc('P', [1, 0]), 'o']], ejeH: -1, ejeH2: 2, margen: 2.2, alto: 260 }),
      [['Primer reflejo, con k = −1: la y pasa a 2k − y.', ['2 · (−1) − 0 = −2', FL, 'P′(1; −2)']],
        ['Segundo reflejo, con k = 2:', ['2 · 2 − (−2) = 6', FL, dF('P″(1; 6)')]],
        ['P subió 6: el doble de la separación de las rectas, que es 3.']],
      ['P″ = ', dF('(1; 6)')]),
    ej(2, 'Del giro al ángulo', 'Dos reflejos seguidos, en ejes que se cortan, hicieron girar una figura 150°. ¿Qué ángulo forman los ejes?', [D.dcor], null,
      [['El giro es el doble del ángulo entre los ejes: el ángulo es la mitad del giro.', ['150° ÷ 2 = ', dF('75°')]]],
      ['Los ejes forman ', dF('75°')]),
    ej(2, 'Tres reflejos', 'Una letra F se refleja tres veces seguidas, en tres rectas distintas. ¿Queda volteada, como en un espejo, o derecha?', ['Cada reflejo voltea la figura: la deja como se ve en un espejo.', D.orden], null,
      [['El primer reflejo la voltea. El segundo voltea la imagen volteada: queda derecha.'],
        ['El tercero la voltea otra vez. Con un número impar de reflejos, la figura queda volteada; con un número par, derecha.']],
      ['Queda ', dF('volteada')]),
    ej(3, 'Un eje inclinado en la cadena', 'El punto P(4; 1) se refleja en el eje x, y su imagen, en la recta y = x. Halla el punto final y di qué giro hizo P alrededor del origen.', [D.ex, D.yx, D.dcor],
      fig2({ alt: 'El punto P(4; 1), el eje x y la recta inclinada y = x', pts: [['P', [4, 1], pc('P', [4, 1]), 'o']], diag: true, vista: { x: [-3.6, 5.6], y: [-3.6, 5.6] }, alto: 290 }),
      [['Primero el eje x; después, en lo que salió, se intercambian las coordenadas.', ['(4; 1)', FL, '(4; −1)', FL, dF('(−1; 4)')]],
        ['El eje x y la recta y = x forman 45°: los dos reflejos son un giro de 2 · 45° = 90°, del primer eje hacia el segundo.']],
      ['P″ = ', dF('(−1; 4)'), ': un giro de ', dF('90°')]),
    ej(3, 'El segundo eje, desconocido', 'P(1; 5) se refleja en la recta x = 2, y su imagen, en otra recta vertical, x = h. El punto final es (11; 5). Halla h.', [D.xh, D.dpar, D.sep], null,
      [['Los ejes son paralelos: P se trasladó 11 − 1 = 10, el doble de su separación. Están separados 5.'],
        ['La traslación fue hacia la derecha: el segundo eje está a la derecha del primero.', ['h = 2 + 5 = ', dF('7')]],
        ['Comprobación: P′(3; 5), y 2 · 7 − 3 = 11.']],
      [dF('h = 7')]),
    ej(3, 'Un triángulo entre dos ejes', 'El triángulo de vértices A(0; 0), B(2; 0) y C(0; 1) se refleja en la recta x = 3, y su imagen, en la recta x = 5. Halla los vértices finales.', [D.xh, D.dpar, D.sep], null,
      [['Los ejes son paralelos y están separados 2: los dos reflejos son una traslación de 4, hacia la derecha.'],
        ['Cada vértice avanza 4 en x.', ['A″(4; 0)', Y, 'B″(6; 0)', Y, 'C″(4; 1)']],
        ['Comprobación con A: 2 · 3 − 0 = 6, y 2 · 5 − 6 = 4.']],
      [dF('A″(4; 0)'), ', ', dF('B″(6; 0)'), ' y ', dF('C″(4; 1)')]),
    ej(3, 'Un punto sobre el primer eje', 'El punto P(3; 0) se refleja en el eje x, y su imagen, en la recta y = x. ¿Dónde queda, y qué distancia hay entre P y el punto final?', [D.ex, D.yx, D.dist], null,
      [['P está sobre el eje x: el primer reflejo no lo mueve. El segundo intercambia sus coordenadas.', ['(3; 0)', FL, '(3; 0)', FL, dF('(0; 3)')]],
        ['Con la distancia entre dos puntos:', ['√(3² + 3²) = √18 ≈ ', dF('4,24')]]],
      ['P″ = ', dF('(0; 3)'), ', a ', dF('≈ 4,24'), ' de P']),
    ej(3, 'La distancia no depende de P', 'Un punto P se refleja en la recta x = −1, y su imagen, en la recta x = 5. ¿Qué distancia hay entre P y el punto final P″?', [D.dpar, D.sep], null,
      [['Las rectas están separadas 5 − (−1) = 6.'],
        ['Dos reflejos en ejes paralelos trasladan todos los puntos lo mismo, estén donde estén.', ['2 · 6 = ', dF('12')]]],
      ['PP″ = ', dF('12')]),
  ];

  // «En el mundo»: el periscopio. Hecho de óptica elemental; el periscopio de espejos se describe desde el siglo XVII.
  const MUNDO3 = {
    hecho: 'El periscopio no voltea lo que muestra',
    parrafos: [
      'Un periscopio sencillo es un tubo con dos espejos planos, uno arriba y otro abajo, colocados paralelos entre sí. La luz rebota en el de arriba, baja por el tubo y rebota en el de abajo antes de llegar al ojo. Sirve para mirar por encima de una pared o de una multitud.',
      'En un solo espejo, un letrero se ve volteado, con las letras al revés. En el periscopio se lee bien, porque la luz se refleja dos veces y el segundo reflejo deshace el volteo del primero. Como los espejos son paralelos, la imagen sale derecha y solo desplazada: se ve como si el ojo estuviera arriba.',
    ],
    figura: { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" width="320" height="220"><path d="M110 20h110v50h-50v100h-60z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M110 170h60v30h-110v-30z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><line x1="112" y1="68" x2="168" y2="22" stroke="var(--c-i)" stroke-width="5" stroke-linecap="round"/><line x1="112" y1="198" x2="168" y2="152" stroke="var(--c-i)" stroke-width="5" stroke-linecap="round"/><path d="M290 45H140V175H40" fill="none" stroke="var(--c-o)" stroke-width="3" stroke-dasharray="6 5" stroke-linejoin="round"/><circle cx="34" cy="175" r="7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
      alt: 'Un periscopio: un tubo con dos espejos paralelos inclinados; la luz entra por arriba, se refleja en los dos y sale por abajo hacia el ojo' },
    pregunta: {
      texto: 'En un caleidoscopio, dos espejos se juntan por un borde y forman 60°. Una figura se refleja en uno y su imagen, en el otro. ¿Cómo queda esa segunda imagen respecto de la figura?',
      opciones: [
        { id: 'c', texto: 'Girada 120° alrededor del borde, sin voltear', correcta: true },
        { id: 'ang', texto: 'Girada 60° alrededor del borde, sin voltear', error: 'GE-SIM-angulo', siFuera: 'Que sea un giro sin volteo está bien. Pero el giro no es el ángulo entre los espejos, sino el doble: cada reflejo aporta lo suyo.' },
        { id: 'tras', texto: 'Desplazada sin girar, como en el periscopio', error: 'GE-SIM-traslada', siFuera: 'En el periscopio la imagen solo se desplaza porque sus espejos son paralelos. Aquí los espejos se cortan en un borde: el resultado es un giro alrededor de ese borde.' },
        { id: 'can', texto: 'Igual que la figura, en el mismo lugar', error: 'GE-SIM-cancela', siFuera: 'El segundo reflejo sí deshace el volteo del primero. Pero la figura solo vuelve a su lugar si los dos reflejos son en el mismo espejo; aquí son dos espejos distintos.' },
      ],
      porque: 'Dos reflejos en ejes que se cortan dan un giro del doble de su ángulo alrededor del cruce: 2 · 60° = 120°. Y un número par de reflejos no voltea.',
    },
    fuente: 'Óptica del espejo plano (Hecht, Óptica, cap. 5). Caleidoscopio: patente británica n.º 4136 de David Brewster, 1817.',
  };

  function resuelve3(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const k1 = r.ent(-3, 1), k2 = k1 + r.ent(1, 4) * r.de([-1, 1]), P = [r.ent(-5, 5), r.ent(-4, 4)], Q = refH(P, k1), R = refH(Q, k2);
      return {
        enunciado: `El punto P${par(P)} se refleja en la recta y = ${f(k1)}, y su imagen, en la recta y = ${f(k2)}. ¿Cuál es el punto final P″?`,
        datos: [D.yk, D.orden, D.dpar],
        dibujo: FG(fig2({ alt: `El punto P${par(P)}, la primera recta y = ${f(k1)}, en turquesa, y la segunda, y = ${f(k2)}`, pts: [['P', P, pc('P', P), 'o']], ejeH: k1, ejeH2: k2, margen: 2.2, alto: 300 })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el punto final, P″: la imagen de la imagen de P.' },
          { tipo: 'datos', texto: `P${par(P)} y dos ejes horizontales, en este orden: primero y = ${f(k1)}, después y = ${f(k2)}.` },
          { tipo: 'regla', texto: 'Cada reflejo usa la fórmula de la recta y = k, y el segundo se aplica a lo que dejó el primero, no a P.', ecuacion: junto(['(x; y) → (x; 2', dI('k'), ' − y)']) },
          { tipo: 'cuentas', texto: 'La x no cambia. La y, paso a paso:', ecuacion: junto([`2 · ${pn(k1)} − ${pn(P[1])} = ${f(Q[1])}`, FL, `2 · ${pn(k2)} − ${pn(Q[1])} = ${f(R[1])}`]) },
          { tipo: 'sentido', texto: `Los ejes son paralelos y están separados ${f(Math.abs(k2 - k1))}: P debía moverse ${f(2 * Math.abs(k2 - k1))} hacia ${k2 > k1 ? 'arriba' : 'abajo'}, del primer eje hacia el segundo. Así fue.` },
        ],
        respuesta: junto(['P″ = ', dF(par(R))]),
      };
    }
    if (t === 1) {
      const th = r.de([20, 25, 35, 40, 50, 55, 65, 70, 80]), g = 2 * th;
      return {
        enunciado: `Una figura se reflejó en un eje y su imagen, en otro eje que corta al primero en O. En total giró ${f(g)}° alrededor de O. ¿Qué ángulo forman los ejes?`,
        datos: [D.dpar, D.dcor],
        pasos: [
          { tipo: 'pide', texto: 'Piden el ángulo θ entre los dos ejes.' },
          { tipo: 'datos', texto: `Los ejes se cortan en O, y los dos reflejos juntos giraron la figura ${f(g)}°.` },
          { tipo: 'regla', texto: 'Los ejes se cortan, así que sirve la regla del giro: dos reflejos giran el doble del ángulo entre los ejes.', ecuacion: junto(['giro = 2', dH('θ')]) },
          { tipo: 'cuentas', texto: 'El ángulo es la mitad del giro:', ecuacion: junto([dH('θ'), ` = ${f(g)}° ÷ 2 = `, dF(`${f(th)}°`)]) },
          { tipo: 'sentido', texto: `Es menor que 90°: con ejes perpendiculares el giro habría sido de 180°, y aquí fue de ${f(g)}°.` },
        ],
        respuesta: junto([dH('θ'), ' = ', dF(`${f(th)}°`)]),
      };
    }
    const P = [r.ent(1, 6) * r.de([-1, 1]), r.ent(1, 6) * r.de([-1, 1])];
    return {
      enunciado: `El punto P${par(P)} se refleja en el eje y, y su imagen, en el eje x. ¿Cuál es el punto final P″?`,
      datos: [D.ex, D.ey, D.orden, D.dcor],
      pasos: [
        { tipo: 'pide', texto: 'Piden P″, el punto que queda después de los dos reflejos.' },
        { tipo: 'datos', texto: `P${par(P)} y dos ejes que se cortan en el origen y forman 90°: primero el eje y, después el eje x.` },
        { tipo: 'regla', texto: 'Respecto del eje y cambia de signo la x; respecto del eje x, la y. El segundo cambio se hace sobre la imagen del primero.' },
        { tipo: 'cuentas', texto: 'Un reflejo después del otro:', ecuacion: junto([par(P), FL, par([-P[0], P[1]]), FL, dF(par([-P[0], -P[1]]))]) },
        { tipo: 'sentido', texto: 'Cambiaron los dos signos: el origen quedó en la mitad de PP″. Es un giro de 2 · 90° = 180° alrededor del origen, como dice la regla.' },
      ],
      respuesta: junto(['P″ = ', dF(par([-P[0], -P[1]]))]),
    };
  }

  // «Ahora tú» (idea 3). Errores (hipótesis de la etapa 15): GE-SIM-angulo (no duplica), GE-SIM-orden (invierte el
  // orden), GE-SIM-cancela (cree que se anulan), GE-SIM-inicial (aplica el segundo reflejo al punto inicial).
  const cmT = x => `${f(x)} cm`, grT = x => `${f(x)}°`;
  function casoParalelas(r) {
    const h1 = r.ent(-3, 3), sp = r.ent(1, 4) * r.de([-1, 1]), h2 = h1 + sp, P = [r.ent(-5, 5), r.ent(1, 5) * r.de([-1, 1])], Q = refV(P, h1), R = refV(Q, h2);
    return { pregunta: `El punto P${par(P)} se refleja en la recta x = ${f(h1)}, y su imagen, en la recta x = ${f(h2)}. ¿Cuál es el punto final P″?`, datos: [D.orden, D.per],
      dibujo: FG(fig2({ alt: `El punto P${par(P)}, la primera recta x = ${f(h1)}, en turquesa, y la segunda, x = ${f(h2)}`, pts: [['P', P, pc('P', P), 'o']], ejeV: h1, ejeV2: h2, margen: 1.4, alto: 260 })),
      opciones: opsT(par(R), [
        { id: 'inicial', texto: par(refV(P, h2)), error: 'GE-SIM-inicial', siFuera: `La fórmula está bien usada, pero sobre P. El segundo reflejo se aplica a la imagen del primero, P′${par(Q)}, no al punto inicial.` },
        { id: 'orden', texto: par([P[0] - 2 * sp, P[1]]), error: 'GE-SIM-orden', siFuera: 'El tamaño de la traslación está bien: el doble de la separación. Pero va del primer eje hacia el segundo, y aquí quedó en sentido contrario.' },
        { id: 'una', texto: par([P[0] + sp, P[1]]), error: 'GE-SIM-angulo', siFuera: 'Mover P en la dirección correcta está bien. Pero no avanza la separación de los ejes, sino el doble: cada reflejo aporta su parte.' },
        { id: 'primero', texto: par(Q), error: 'GE-SIM-inicial', siFuera: `Ese es P′, la imagen del primer reflejo. Falta reflejarlo en la recta x = ${f(h2)}.` },
      ]),
      solucion: { texto: 'Se refleja paso a paso; el segundo reflejo se aplica a la imagen del primero.', ecuacion: junto([`2 · ${pn(h1)} − ${pn(P[0])} = ${f(Q[0])}`, FL, `2 · ${pn(h2)} − ${pn(Q[0])} = ${f(R[0])}`, FL, dF(par(R))]) } };
  }
  function casoTraslada(r) {
    const d = r.de([12, 15, 18, 25, 35, 45, 60, 75]);
    return { pregunta: `Dos espejos paralelos están separados ${d} cm. Una figura se refleja en uno, y esa imagen, en el otro. ¿Cuánto quedó trasladada la figura?`, datos: [D.mov],
      opciones: ops(2 * d, [
        { id: 'una', valor: d, error: 'GE-SIM-angulo', siFuera: 'Que sea una traslación está bien. Pero no mide lo que separa a los espejos, sino el doble: la figura cruza esa separación en cada reflejo.' },
        { id: 'mitad', valor: d / 2, error: 'GE-SIM-angulo', siFuera: 'La separación no se parte: se duplica. La mitad saldría si te dieran la traslación y pidieran la separación.' },
        { id: 'cuatro', valor: 4 * d, error: 'GE-SIM-angulo', siFuera: 'Duplicar está bien, pero una sola vez. La traslación es dos veces la separación, no cuatro.' },
      ], cmT),
      solucion: { texto: 'Ejes paralelos: los dos reflejos son una traslación del doble de la separación.', ecuacion: junto([`2 · ${d} = `, dF(cmT(2 * d))]) } };
  }
  function casoGira(r) {
    const th = r.de([20, 25, 35, 40, 50, 55, 65, 70, 80]);
    return { pregunta: `Dos ejes se cortan en O y forman un ángulo de ${th}°. Una figura se refleja en uno, y su imagen, en el otro. ¿Cuánto giró la figura alrededor de O?`, datos: [D.mov],
      opciones: ops(2 * th, [
        { id: 'una', valor: th, error: 'GE-SIM-angulo', siFuera: 'Que sea un giro alrededor de O está bien. Pero no mide lo que abren los ejes, sino el doble.' },
        { id: 'media', valor: 180, error: 'GE-SIM-cancela', siFuera: 'Media vuelta sale solo cuando los ejes forman 90°. Con otro ángulo, el giro es el doble de ese ángulo.' },
        { id: 'mitad', valor: th / 2, error: 'GE-SIM-angulo', siFuera: 'El ángulo no se parte: se duplica. La mitad saldría si te dieran el giro y pidieran el ángulo entre los ejes.' },
      ], grT),
      solucion: { texto: 'Ejes que se cortan: los dos reflejos son un giro del doble del ángulo entre ellos.', ecuacion: junto([`2 · ${th}° = `, dF(grT(2 * th))]) } };
  }
  function casoSepara(r) {
    const d = r.de([6, 9, 14, 16, 22, 26, 34, 42]);
    return { pregunta: `Una figura se reflejó en un espejo, y su imagen, en otro espejo paralelo al primero. Quedó trasladada ${2 * d} cm. ¿Qué separación tienen los espejos?`, datos: [D.mov],
      opciones: ops(d, [
        { id: 'igual', valor: 2 * d, error: 'GE-SIM-angulo', siFuera: 'La traslación no es igual a la separación: es su doble. Entonces la separación es la mitad de lo que se trasladó la figura.' },
        { id: 'doble', valor: 4 * d, error: 'GE-SIM-angulo', siFuera: 'El doble va al revés: la traslación es el doble de la separación. Aquí te dan la traslación, así que se divide entre 2.' },
        { id: 'cuarto', valor: d / 2, error: 'GE-SIM-angulo', siFuera: 'Dividir está bien, pero entre 2 y una sola vez: la traslación es dos veces la separación.' },
      ], cmT),
      solucion: { texto: 'La traslación es el doble de la separación: la separación es la mitad.', ecuacion: junto([`${2 * d} ÷ 2 = `, dF(cmT(d))]) } };
  }
  function casoCadena(r) {
    const P = [r.ent(1, 6) * r.de([-1, 1]), r.ent(1, 6) * r.de([-1, 1])], xPrimero = r() < 0.5;
    if (Math.abs(P[0]) === Math.abs(P[1])) return null;
    const m1 = xPrimero ? [P[0], -P[1]] : refD(P), R = xPrimero ? refD(m1) : [m1[0], -m1[1]], alreves = xPrimero ? [P[1], -P[0]] : [-P[1], P[0]];
    const uno = xPrimero ? 'el eje x' : 'la recta y = x', dos = xPrimero ? 'la recta y = x' : 'el eje x';
    return { pregunta: `El punto P${par(P)} se refleja en ${uno}, y su imagen, en ${dos}. ¿Cuál es el punto final P″?`, datos: [D.orden, D.per],
      opciones: opsT(par(R), [
        { id: 'orden', texto: par(alreves), error: 'GE-SIM-orden', siFuera: `Las dos fórmulas están bien usadas, pero en el otro orden. Primero va ${uno}, y lo que sale se refleja en ${dos}.` },
        { id: 'primero', texto: par(m1), error: 'GE-SIM-inicial', siFuera: `Ese es P′, la imagen del primer reflejo. Falta reflejarlo en ${dos}.` },
        { id: 'media', texto: par([-P[0], -P[1]]), error: 'GE-SIM-cancela', siFuera: 'Cambiar los dos signos es media vuelta, que sale con ejes a 90°. El eje x y la recta y = x forman 45°: el giro es de 90°.' },
      ]),
      solucion: { texto: `Primero ${uno}; después, sobre esa imagen, ${dos}. Los ejes forman 45°: es un giro de 90°.`, ecuacion: junto([par(P), FL, par(m1), FL, dF(par(R))]) } };
  }

  const ideaDos = {
    id: 'dos-reflejos',
    titulo: 'Dos reflejos seguidos',
    pregunta: '¿Qué movimiento resulta de reflejar una figura dos veces?',
    temas: ['Composición de dos reflexiones'],
    pieza: PZ,
    aprendizaje: 'Dos reflejos en ejes paralelos trasladan el doble de su separación; en ejes que se cortan, giran el doble de su ángulo. No voltean.',
    actividad: 'Separar dos espejos paralelos y seguir al banderín por sus dos reflejos.',
    // Lee: los dos espejos, el orden y las palabras. No habla de espejos que se cruzan (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Un reflejo después de otro', texto: 'Sobre una mesa hay dos espejos de pie, r y s, y los miramos desde arriba. El banderín se refleja en r. Después, esa imagen se refleja en s. Hacer un movimiento y luego otro sobre lo que quedó se llama composición.' },
        { titulo: 'Tres banderines', texto: 'P es la punta del banderín original. P′ es su imagen en r, que solo está de paso y va punteada. P″, que se lee «P doble prima», es la imagen de P′ en s: la punta del banderín final.',
          pieza: PZ, dibujo: { datos: mesa(1), estado: {} } },
        { titulo: 'Dos movimientos conocidos', texto: 'Una traslación desliza la figura sin girarla: todos sus puntos avanzan lo mismo, hacia el mismo lado. Un giro la hace dar vuelta alrededor de un punto fijo, un cierto ángulo. Ninguno de los dos voltea la figura.' },
        { titulo: 'Qué mirar al jugar', texto: 'Separa los espejos y compara el banderín final con el original: si quedó volteado, y cuánto se movió respecto de lo que separa a los espejos.' },
      ],
    },
    ejemplos: EJ3,
    juega: {
      pieza: PZ,
      consigna: 'Dos espejos paralelos sobre una mesa, vistos desde arriba. El banderín se refleja en r, y esa imagen, en s.',
      mision: { texto: 'Separa los espejos hasta que el banderín final quede 3 a la derecha del original.', logrado: v => casi(v.d, 1.5),
        bien: 'Listo: con los espejos a 1,5, el banderín avanzó 3 y no quedó volteado.' },
      voz: 'Mueve el espejo s. Compara el banderín violeta con el naranja.',
      leyenda: [
        { s: dI('r'), t: 'el primer espejo' },
        { s: 's', t: 'el segundo espejo' },
        { s: dO('P'), t: 'la punta del banderín' },
        { s: 'P′', t: 'la imagen de P en r' },
        { s: dF('P″'), t: 'la imagen de P′ en s' },
      ],
      controles: [{ id: 'd', etiqueta: 'separación', min: 0.5, max: 2.5, paso: 0.5, inicio: 1, unidad: '', decimales: 1 }],
      dibujo: v => ({ datos: mesa(v.d), estado: {} }),
      arrastres: [{ id: 'espejo-s', etiqueta: 'espejo s',
        donde: v => enPantalla(mesa(v.d), [v.d, 2.1]),
        mover: (q, v) => ({ d: alPlano(mesa(v.d), q)[0] }) }],
      lectura: v => [`Espejos a ${f(v.d)}`, FL, 'el banderín avanzó ', dF(f(2 * v.d))],
      minimo: 3,
    },
    predice: {
      pregunta: PRED3,
      datos: ['Los espejos r y s forman 90°.', 'El banderín no toca ningún espejo.'],
      voz: 'En el juego los espejos eran paralelos. Ahora se cruzan.',
      opciones: [
        { id: 'c', texto: 'Una media vuelta alrededor de O', correcta: true },
        { id: 'cancela', texto: 'Ninguno: el segundo reflejo deshace al primero', error: 'GE-SIM-cancela', siFuera: 'El segundo reflejo sí deshace el volteo: el banderín final queda derecho. Pero no vuelve a su lugar; eso pasaría solo si se reflejara dos veces en el mismo espejo.' },
        { id: 'cuarto', texto: 'Un cuarto de vuelta alrededor de O', error: 'GE-SIM-angulo', siFuera: 'Que sea un giro alrededor de O está bien. Pero no mide los 90° que forman los espejos: cada reflejo aporta su parte, y el giro resulta el doble.' },
        { id: 'desliza', texto: 'Un deslizamiento sin giro, como en el juego', error: 'GE-SIM-traslada', siFuera: 'Con espejos paralelos sí salió un deslizamiento. Pero estos se cruzan en O, y O no se mueve con ningún reflejo: en un deslizamiento todos los puntos se mueven.' },
      ],
      dibujo: { datos: cruz(), estado: {} },
      revelar: { datos: cruz({ sol: true, alt: 'Los dos espejos en ángulo recto: el banderín se refleja en r y esa imagen, en s; el banderín final queda al otro lado de O, girado media vuelta respecto del original' }), estado: {} },
      coincide: 'Coincide: el banderín final es el original con media vuelta alrededor de O, el cruce de los espejos.',
      noCoincide: 'Revisemos: el primer reflejo lo pasa a la izquierda; el segundo, abajo. El banderín final queda al otro lado de O, derecho y de cabeza: media vuelta.',
    },
    mira: {
      haz: ['Refleja ahora en s', 'Une P con P″ y mira O', 'Compara el giro con los 90°'],
      pieza: PZ,
      datos: cruz({ sol: true, pasos: { a: 1, b: 2, c: 3 }, alt: 'Los dos espejos en ángulo recto: el banderín se refleja en r y esa imagen, en s; el banderín final queda al otro lado de O, girado media vuelta respecto del original' }),
      voz: 'Sigue la punta P por los dos reflejos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Primer reflejo, en r: la punta P pasa a P′, a la misma altura y al otro lado de r. El banderín queda volteado.' },
        { estado: { corte: 2 }, texto: 'Segundo reflejo, en s: P′ pasa a P″, debajo de s. El banderín se voltea otra vez, y queda derecho, aunque de cabeza.' },
        { estado: { corte: 3 }, texto: 'P, O y P″ están en una misma recta, con O en la mitad. Pasa con todos los puntos del banderín: es una media vuelta alrededor de O.' },
        { estado: { corte: 3 }, texto: 'Los espejos forman 90° y el giro fue de 180°: el doble. Con otro ángulo entre los espejos, el giro también es el doble de ese ángulo.', ecuacion: junto('2 · 90° = 180°') },
      ],
    },
    regla: {
      texto: 'Dos reflejos, primero en r y después en s, equivalen a un solo movimiento que no voltea la figura. Si los ejes son paralelos y están separados d, es una traslación de 2d, del primero hacia el segundo. Si se cortan en O y forman un ángulo θ, es un giro de 2θ alrededor de O; con 90°, media vuelta.',
      ecuacion: [junto(['ejes paralelos:']), RL, junto(['traslación de 2d']), RL, junto(['ejes que se cortan:']), RL, junto(['giro de 2', dH('θ')])],
      condicion: 'el segundo reflejo se aplica a la imagen que dejó el primero, no a la figura original. Si se cambia el orden, la traslación o el giro van en sentido contrario. Dos reflejos en el mismo eje devuelven la figura a su lugar.',
      voz: '¿Paralelos o se cortan? De eso depende todo.',
      dibujo: { pieza: PZ, datos: mesa(1.5, { alt: 'Dos ejes paralelos r y s: el punto P se refleja en r y da P′, y P′ se refleja en s y da P″, que queda trasladado el doble de la separación de los ejes' }), estado: {} },
    },
    mundo: MUNDO3,
    resuelve: { pieza: PZ, generar: resuelve3 },
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero mira si los ejes son paralelos o se cortan.',
      generar(s) { return conCuatro([casoParalelas, casoTraslada, casoGira, casoSepara, casoCadena][s % 5], azar(s + 7), firmasDe(EJ3, [PRED3]), deResuelve(resuelve3, s)); },
    },
  };

  // ======================= Idea 4: reflejo en un plano =======================
  // Objeto de la primera pantalla: un espejo acostado sobre la mesa y una canica colgada encima.
  // Cambia: la altura de la canica P · Permanece: el espejo · Progresa: P′ a la misma distancia, debajo · Se reserva: los
  // planos de simetría del cubo (Predice) · Debe verse: se cruza por la perpendicular al plano.
  const TD = { giro: -30, alza: 22 };
  const planoFig = (h, x) => {
    const P = [x, h, 0.6], Pp = [x, -h, 0.6], H = [x, 0, 0.6];
    return {
      alt: `Una canica P colgada a ${f(h)} sobre un espejo acostado y su simétrico P′ a ${f(h)} debajo, en la misma perpendicular al espejo, que lo toca en H`,
      tresD: TD, vista: { x: [-3.6, 3.6], y: [-3.6, 3.4] },
      puntos: [pt('P', P, { rotulo: 'P', color: 'o', lado: 0 }), pt('Q', Pp, { rotulo: 'P′', color: 'f', lado: 0 }), pt('H', H, { rotulo: 'H', lado: 180, lejos: 6 })],
      // La canica, una bolita naranja (lector en frío, 10 dic: solo se veía el aro de la manija).
      circulos: [{ centro: P, r: 0.22, color: 'o', relleno: true }],
      regiones: [{ puntos: [[-2.5, 0, -2], [2.5, 0, -2], [2.5, 0, 2], [-2.5, 0, 2]], color: 'i', opacidad: 0.16, sinBorde: false }],
      segmentos: [{ de: 'P', a: 'H', color: 'o', grosor: 'variable', marcas: 1 }, { de: 'H', a: 'Q', color: 'f', grosor: 'variable', discontinua: true, marcas: 1 }],

    };
  };
  const C3 = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  const CARAS = [['P4', 'P5', 'P6', 'P7'], ['P1', 'P0', 'P3', 'P2'], ['P5', 'P1', 'P2', 'P6'], ['P0', 'P4', 'P7', 'P3'], ['P7', 'P6', 'P2', 'P3'], ['P0', 'P1', 'P5', 'P4']];
  const cubo = (o = {}) => {
    const k = o.pasos || {};
    const planos = o.planos ? [
      { puntos: [[0, -1.3, -1.3], [0, 1.3, -1.3], [0, 1.3, 1.3], [0, -1.3, 1.3]], color: 'i', opacidad: 0.22, discontinua: true, desde: k.p1 || 0, hasta: k.h1 },
      { puntos: [[-1.3, 0, -1.3], [1.3, 0, -1.3], [1.3, 0, 1.3], [-1.3, 0, 1.3]], color: 'i', opacidad: 0.22, discontinua: true, desde: k.p1 || 0, hasta: k.h1 },
      { puntos: [[-1.3, -1.3, 0], [1.3, -1.3, 0], [1.3, 1.3, 0], [-1.3, 1.3, 0]], color: 'i', opacidad: 0.22, discontinua: true, desde: k.p1 || 0, hasta: k.h1 },
      { puntos: [[-1, -1, -1], [1, -1, 1], [1, 1, 1], [-1, 1, -1]], color: 'f', opacidad: 0.25, discontinua: true, desde: k.p2 || 0 },
      { puntos: [[-1, -1, 1], [1, -1, -1], [1, 1, -1], [-1, 1, 1]], color: 'f', opacidad: 0.25, discontinua: true, desde: k.p2 || 0 },
    ] : [];
    return {
      alt: o.alt || 'Un cubo, con sus caras, sus aristas y sus vértices',
      tresD: TD, vista: { x: [-2, 2], y: [-2, 2] },
      puntos: C3.map(([x, y, z], i) => pt('P' + i, [x, y, z], { sinPunto: true })),
      solidos: [{ caras: CARAS, color: 'o' }], regiones: planos,
    };
  };
  const PRED4 = 'Un plano de simetría parte un sólido en dos mitades, y cada una es el reflejo de la otra en ese plano. ¿Cuántos planos de simetría tiene un cubo?';

  // Sólidos para contar planos de simetría (los números los comprueba simetria.test.js con nucleo/solidos3d.js).
  const SOL_AT = [
    { nom: 'un prisma recto de base cuadrada, más alto que ancho', n: 5, por: 'Cuatro planos verticales, uno por cada eje de simetría del cuadrado de la base, y uno horizontal a media altura.', malos: [
      [9, 'GE-SIM5', 'Contar por clases está bien, pero 9 son los del cubo. Aquí las caras laterales son rectángulos: los planos inclinados que pasan por aristas opuestas de arriba y de abajo ya no sirven.'],
      [4, 'GE-SIM5', 'Los 4 planos verticales están bien: uno por cada eje del cuadrado de la base. Falta el horizontal, a media altura, que refleja la base de arriba en la de abajo.'],
      [3, 'GE-SIM5', 'Los 3 planos paralelos a las caras están bien. Faltan los dos verticales que pasan por las diagonales de la base cuadrada.']] },
    { nom: 'una caja de zapatos, con largo, ancho y alto distintos', n: 3, por: 'Solo los tres planos paralelos a las caras, cada uno a media distancia entre dos caras opuestas. Sus caras son rectángulos, y la diagonal de un rectángulo no es eje.', malos: [
      [9, 'GE-SIM5', 'Contar por clases está bien, pero 9 son los del cubo. Con tres medidas distintas, ningún plano que pase por aristas opuestas refleja la caja sobre sí misma.'],
      [6, 'GE-SIM-diagonal', 'Los 3 planos paralelos a las caras están bien. Los otros 3 no: las caras son rectángulos, y un plano por la diagonal de un rectángulo no lo refleja sobre sí mismo.'],
      [5, 'GE-SIM-diagonal', 'Los 3 planos paralelos a las caras están bien. Los dos que pasan por diagonales de una cara no: esa cara es un rectángulo, y su diagonal no es eje de simetría.']] },
    { nom: 'una pirámide regular de base cuadrada', n: 4, por: 'Cuatro planos verticales que pasan por la punta, uno por cada eje de simetría del cuadrado de la base. No hay plano horizontal: la punta no tiene pareja abajo.', malos: [
      [5, 'GE-SIM5', 'Los 4 planos verticales están bien. Pero no hay un quinto, horizontal: reflejada hacia abajo, la punta no cae sobre ningún punto de la pirámide.'],
      [2, 'GE-SIM5', 'Dos planos verticales están bien: los que pasan por los puntos medios de lados opuestos de la base. Faltan los dos que pasan por las diagonales del cuadrado.'],
      [8, 'GE-SIM-doble', 'Contar por los ejes de la base está bien, pero cada plano se contó dos veces. El cuadrado tiene 4 ejes, y por cada uno pasa un solo plano.']] },
    { nom: 'un prisma recto cuya base es un triángulo equilátero', n: 4, por: 'Tres planos verticales, uno por cada eje de simetría del triángulo de la base, y uno horizontal a media altura.', malos: [
      [3, 'GE-SIM5', 'Los 3 planos verticales están bien: uno por cada eje del triángulo de la base. Falta el horizontal, a media altura, que refleja una base en la otra.'],
      [6, 'GE-SIM-doble', 'Contar por los ejes de la base está bien, pero cada plano vertical se contó dos veces. Son 3 verticales, y hay uno más, horizontal.'],
      [5, 'GE-SIM5', 'El plano horizontal está bien. Pero los verticales son 3, no 4: uno por cada eje del triángulo equilátero de la base.']] },
  ];
  const SOL_RES = [
    { nom: 'un prisma recto cuya base es un hexágono regular', n: 7, v: 'El hexágono regular de la base tiene 6 ejes de simetría: por cada uno pasa un plano vertical que refleja el prisma sobre sí mismo.', hz: 'Las dos bases son iguales: un plano horizontal a media altura refleja una en la otra.', cu: '6 + 1 = ' },
    { nom: 'una pirámide regular cuya base es un hexágono regular', n: 6, v: 'El hexágono regular de la base tiene 6 ejes de simetría: por cada uno, y por la punta, pasa un plano vertical que refleja la pirámide sobre sí misma.', hz: 'No hay plano horizontal: reflejada hacia abajo, la punta no cae sobre ningún punto de la pirámide.', cu: '6 + 0 = ' },
    { nom: 'un prisma recto cuya base es un pentágono regular', n: 6, v: 'El pentágono regular de la base tiene 5 ejes de simetría: por cada uno pasa un plano vertical que refleja el prisma sobre sí mismo.', hz: 'Las dos bases son iguales: un plano horizontal a media altura refleja una en la otra.', cu: '5 + 1 = ' },
  ];

  // Ejemplos de la idea 4. Cuentas rehechas aparte (simetria.test.js: cada simétrico se rehace con el pie de la
  // perpendicular al plano; distancias con sus tres coordenadas; planos de simetría, con nucleo/solidos3d.js).
  const EJ4 = [
    ej(1, 'Reflejo en el piso', 'El piso es el plano xy. Halla el simétrico de P(2; 3; 4) respecto del piso.', [D.xyz, D.pl], null,
      [['P está 4 arriba del piso. Su simétrico queda 4 debajo, en la misma vertical: x e y no cambian.', ['(2; 3; 4) → ', dF('(2; 3; −4)')]]],
      ['P′ = ', dF('(2; 3; −4)')]),
    ej(1, 'Reflejo en el plano yz', 'Halla el simétrico de P(−1; 5; 2) respecto del plano yz.', [D.xyz, D.pl], null,
      [['El plano yz contiene a los ejes y y z: la perpendicular a él va en la dirección de x. Cambia de signo la x.', ['(−1; 5; 2) → ', dF('(1; 5; 2)')]]],
      ['P′ = ', dF('(1; 5; 2)')]),
    ej(1, 'Reflejo en el plano xz', 'Halla el simétrico de P(3; −2; 6) respecto del plano xz.', [D.xyz, D.pl], null,
      [['Cambia de signo la coordenada que no está en el nombre del plano: la y.', ['(3; −2; 6) → ', dF('(3; 2; 6)')]]],
      ['P′ = ', dF('(3; 2; 6)')]),
    ej(1, 'Una canica sobre un espejo', 'Una canica cuelga a 1,2 m sobre un espejo acostado en el piso. ¿A qué distancia de la canica está su simétrico respecto del espejo?', [D.pl],
      planoFig(1.2, 0),
      [['El simétrico está a 1,2 m del espejo, debajo, en la misma perpendicular. Entre los dos hay el doble.', ['2 · 1,2 = ', dF('2,4 m')]]],
      ['Está a ', dF('2,4 m'), ' de la canica']),
    ej(1, 'Un punto del plano', 'Halla el simétrico de P(4; 1; 0) respecto del plano xy.', [D.xyz, D.pl, D.pxy], null,
      [['P tiene z = 0: está en el plano xy, a distancia cero. Su simétrico es el mismo punto; el opuesto de 0 es 0.']],
      ['P′ = ', dF('(4; 1; 0)'), ', el mismo punto']),
    ej(2, 'Un plano a 3 de altura', 'Halla el simétrico de P(1; 2; 5) respecto del plano horizontal z = 3.', [D.xyz, D.pl, D.pzc], null,
      [['P está 2 arriba del plano: su simétrico queda 2 abajo, a altura 1. Con la fórmula, c = 3.', ['2 · 3 − 5 = 1']],
        ['Las otras dos coordenadas no cambian.', [dF('P′(1; 2; 1)')]]],
      ['P′ = ', dF('(1; 2; 1)')]),
    ej(2, 'Hallar el plano', 'Un reflejo en un plano horizontal lleva P(2; 1; 7) a P′(2; 1; −1). ¿Cuál es ese plano?', [D.xyz, D.pl, D.pm], null,
      [['El plano corta a PP′ por su mitad. PP′ es vertical: solo cambia la z.', ['(7 + (−1)) ÷ 2 = 3']],
        ['El plano horizontal que pasa por esa altura es el buscado.', [dI('z = 3')]]],
      ['El plano ', dI('z = 3')]),
    ej(2, 'Los planos de una caja', '¿Cuántos planos de simetría tiene un ladrillo, con largo, ancho y alto distintos?', [D.tp, 'Cada cara del ladrillo es un rectángulo que no es cuadrado: sus diagonales no son ejes de simetría.'], null,
      [['Un plano paralelo a dos caras opuestas, a media distancia entre ellas, refleja una en la otra. Hay tres pares de caras opuestas: tres planos.'],
        ['Un plano por la diagonal de una cara no sirve: la cara es un rectángulo, y su diagonal no es eje de simetría.']],
      [dF('3 planos'), ' de simetría']),
    ej(2, 'De P a su reflejo', 'P′ es el simétrico de P(3; 4; −6) respecto del plano xy. ¿Cuánto mide PP′?', [D.xyz, D.pl, D.pxy], null,
      [['P está 6 debajo del plano xy; su simétrico, 6 arriba, en la misma vertical.', ['P′(3; 4; 6)']],
        ['El segmento PP′ es vertical y mide el doble de la distancia al plano.', ['2 · 6 = ', dF('12')]]],
      ['PP′ = ', dF('12')]),
    ej(2, 'Dos planos seguidos', 'P(1; 2; 3) se refleja en el plano xy, y su imagen, en el plano yz. Halla el punto final.', [D.xyz, D.pl], null,
      [['Primero cambia de signo la z; después, en lo que salió, la x.', ['(1; 2; 3)', FL, '(1; 2; −3)', FL, dF('(−1; 2; −3)')]]],
      ['P″ = ', dF('(−1; 2; −3)')]),
    ej(3, 'El cable más corto', 'En un cuarto, el piso es el plano xy y las coordenadas están en metros. Un cable va de A(0; 0; 2) a un punto del piso y de ahí a B(3; 4; 10). ¿Cuánto mide, como mínimo?', [D.pxy, D.cons3, D.recto, D.d3], null,
      [['Se refleja A en el piso: A′(0; 0; −2). Si Q es un punto del piso, AQ = A′Q: el cable A–Q–B mide lo mismo que A′–Q–B.'],
        ['De A′ a B, lo más corto es el segmento.', ['√(3² + 4² + (10 − (−2))²) = √(9 + 16 + 144) = ', dF('13')]]],
      ['Mide como mínimo ', dF('13 m')]),
    ej(3, 'Los planos inclinados del cubo', 'De los planos de simetría de un cubo, ¿cuántos pasan por dos aristas opuestas?', [D.tp, 'Un cubo tiene 12 aristas. Dos aristas son opuestas si son paralelas y no están en una misma cara.'],
      cubo(),
      [['Cada arista tiene una sola arista opuesta: las 12 aristas forman 6 pares.', ['12 ÷ 2 = 6']],
        ['Por cada par pasa un plano que corta al cubo en diagonal y refleja una mitad en la otra.']],
      [dF('6 planos')]),
    ej(3, 'Simetría central en el espacio', 'Halla el simétrico de P(2; −3; 5) respecto del origen, y la distancia entre P y su simétrico.', [D.xyz, D.o3, D.d3], null,
      [['Respecto de un punto, en el espacio pasa lo mismo que en el plano: el centro queda en la mitad. Cambian las tres coordenadas.', ['P′(−2; 3; −5)']],
        ['Con la distancia entre dos puntos:', ['√(4² + 6² + 10²) = √152 ≈ ', dF('12,33')]]],
      ['P′ = ', dF('(−2; 3; −5)'), '; PP′ ≈ ', dF('12,33')]),
    ej(3, 'Pirámide de base cuadrada', '¿Cuántos planos de simetría tiene una pirámide regular de base cuadrada?', [D.tp, D.te, 'Los ejes de simetría de un cuadrado son sus dos diagonales y las dos rectas que unen puntos medios de lados opuestos.'], null,
      [['Todo plano de simetría debe dejar la punta en su lugar: pasa por ella y es vertical.'],
        ['En la base, ese plano deja una recta que tiene que ser eje del cuadrado, y el cuadrado tiene 4 ejes: 4 planos.'],
        ['No hay plano horizontal: la punta no tiene pareja abajo.']],
      [dF('4 planos'), ' de simetría']),
    ej(3, 'Del reflejo a otro punto', 'P(1; 2; 3) se refleja en el plano xy. ¿Qué distancia hay entre su imagen P′ y el punto Q(4; 6; 9)?', [D.xyz, D.pxy, D.d3], null,
      [['Respecto del plano xy cambia de signo la z.', ['P′(1; 2; −3)']],
        ['Entre P′ y Q, la diferencia de alturas lleva el signo de P′:', ['9 − (−3) = 12']],
        ['Con la distancia entre dos puntos:', ['√(3² + 4² + 12²) = √169 = ', dF('13')]]],
      ['P′Q = ', dF('13')]),
  ];

  // «En el mundo»: manos y guantes. Fuente: M. Gardner, The New Ambidextrous Universe (1990), caps. 1 a 3.
  const MUNDO4 = {
    hecho: 'Tu mano izquierda es el reflejo de la derecha',
    parrafos: [
      'Junta las palmas de tus manos: cada dedo queda frente a su pareja, como si entre las dos hubiera un espejo. La mano izquierda es el reflejo de la derecha en ese plano, con las mismas medidas, dedo por dedo.',
      'Y sin embargo no son iguales: por más que gires la mano derecha, nunca ocupa el lugar de la izquierda. Por eso un guante derecho no le queda a la mano izquierda, y los guantes, los zapatos y las tijeras se fabrican en dos versiones, una reflejo de la otra.',
    ],
    pregunta: {
      texto: 'Una taza con una sola asa sí es igual a su reflejo. ¿Cuántos planos de simetría tiene?',
      opciones: [
        { id: 'c', texto: 'Uno: el que corta el asa a lo largo', correcta: true },
        { id: 'cero', texto: 'Ninguno, por culpa del asa', error: 'GE-SIM5', siFuera: 'Es cierto que el asa rompe casi todas las simetrías de la taza. Pero queda una: el plano vertical que pasa por el medio del asa refleja una mitad de la taza en la otra.' },
        { id: 'dos', texto: 'Dos: ese y otro perpendicular a él', error: 'GE-SIM5', siFuera: 'El plano que corta el asa a lo largo está bien. El perpendicular no: dejaría el asa de un lado y nada del otro, y el asa no tendría pareja.' },
        { id: 'inf', texto: 'Infinitos, porque la taza es redonda', error: 'GE-SIM-marcas', siFuera: 'Una taza sin asa sí tendría infinitos: todos los verticales por su centro. Pero el asa es parte de la taza, y solo un plano la refleja sobre sí misma.' },
      ],
      porque: 'Un plano es de simetría si el reflejo de cada punto del objeto es otro punto del objeto. Con el asa, eso solo pasa en el plano vertical que la parte en dos mitades iguales.',
    },
    fuente: 'Martin Gardner, The New Ambidextrous Universe (W. H. Freeman, 1990), capítulos 1 a 3: espejos y manos.',
  };

  function resuelve4(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const P = [r.ent(-4, 4), r.ent(-4, 4), r.ent(4, 8)], c = r.ent(1, 3), z = 2 * c - P[2];
      return {
        enunciado: `Una repisa de vidrio está en el plano horizontal z = ${f(c)}. ¿Cuál es el simétrico de P${tri(P)} respecto de ese plano?`,
        datos: [D.xyz, D.pl, D.pxy, D.pzc],
        pasos: [
          { tipo: 'pide', texto: 'Piden el simétrico de P: el punto que queda del otro lado del plano, justo enfrente.' },
          { tipo: 'datos', texto: `P${tri(P)} y el plano horizontal z = ${f(c)}. P está ${f(P[2] - c)} arriba del plano.` },
          { tipo: 'regla', texto: 'El plano no es el piso (z = 0), sino uno horizontal a altura c: la perpendicular es vertical, así que x e y no cambian, y z pasa al otro lado.', ecuacion: junto(['(x; y; z) → (x; y; 2', dI('c'), ' − z)']) },
          { tipo: 'cuentas', texto: `Con c = ${f(c)}:`, ecuacion: junto([`2 · ${f(c)} − ${f(P[2])} = ${f(z)}`, FL, 'P′ = ', dF(tri([P[0], P[1], z]))]) },
          { tipo: 'sentido', texto: `P′ quedó ${f(c - z)} debajo del plano, lo mismo que P tenía arriba, y en la misma vertical.` },
        ],
        respuesta: junto(['P′ = ', dF(tri([P[0], P[1], z]))]),
      };
    }
    if (t === 1) {
      const g = SOL_RES[Math.floor(s / 3) % SOL_RES.length];
      return {
        enunciado: `¿Cuántos planos de simetría tiene ${g.nom}?`,
        datos: [D.tp, D.te, 'Un polígono regular de n lados tiene n ejes de simetría.'],
        pasos: [
          { tipo: 'pide', texto: 'Piden todos los planos que reflejan el sólido sobre sí mismo.' },
          { tipo: 'regla', texto: 'Se cuentan por clases, para que no se escape ninguno: primero los verticales, que salen de los ejes de simetría de la base; después, si lo hay, el horizontal.' },
          { tipo: 'aplica', texto: `${g.v} ${g.hz}` },
          { tipo: 'cuentas', texto: 'Verticales más horizontales:', ecuacion: junto([g.cu, dF(`${g.n}`)]) },
        ],
        respuesta: [dF(`${g.n} planos`), ' de simetría'],
      };
    }
    const pl = r.de(['xz', 'yz']), i = pl === 'xz' ? 1 : 0, Pb = [r.ent(-5, 5), r.ent(-5, 5), r.ent(-5, 5)];
    Pb[i] = r.ent(2, 9) * r.de([-1, 1]);
    const Q = Pb.slice(); Q[i] = -Q[i];
    return {
      enunciado: `P′ es el simétrico de P${tri(Pb)} respecto del plano ${pl}. ¿Cuánto mide el segmento PP′?`,
      datos: [D.xyz, D.pl, D.pxy, D.pxz, D.pyz],
      pasos: [
        { tipo: 'pide', texto: 'Piden la distancia entre P y su simétrico.' },
        { tipo: 'datos', texto: `P${tri(Pb)} y el plano ${pl}, que contiene a los ejes ${pl[0]} y ${pl[1]}.` },
        { tipo: 'regla', texto: `P′ queda en la perpendicular al plano, a la misma distancia y del otro lado. La perpendicular al plano ${pl} va en la dirección de ${i === 1 ? 'y' : 'x'}: esa coordenada mide la distancia al plano.` },
        { tipo: 'cuentas', texto: `P está a ${f(Math.abs(Pb[i]))} del plano; entre P y P′ hay el doble:`, ecuacion: junto([`2 · ${f(Math.abs(Pb[i]))} = `, dF(f(2 * Math.abs(Pb[i])))]) },
        { tipo: 'sentido', texto: `Con la fórmula, P′ = ${tri(Q)}: solo cambió la ${i === 1 ? 'y' : 'x'}, de ${f(Pb[i])} a ${f(Q[i])}. La diferencia es ${f(2 * Math.abs(Pb[i]))}.` },
      ],
      respuesta: junto(['PP′ = ', dF(f(2 * Math.abs(Pb[i])))]),
    };
  }

  // «Ahora tú» (idea 4). Errores (hipótesis): GE-SIM1 (otro plano), GE-SIM2 (cambia los tres signos), GE-SIM3 (no
  // duplica), GE-SIM-pie (se queda en el plano), GE-SIM5 (cuenta mal los planos), GE-SIM-directo (no refleja).
  const mT = x => `${exacto(x) ? '' : '≈ '}${f(x)} m`;
  function casoPlanoCoord(r) {
    const P = [r.ent(1, 6) * r.de([-1, 1]), r.ent(1, 6) * r.de([-1, 1]), r.ent(1, 6) * r.de([-1, 1])], t = r.ent(0, 2);
    const nom = ['xy', 'xz', 'yz'], cam = [2, 1, 0], ref = i => P.map((v, j) => (j === cam[i] ? -v : v)), otros = [0, 1, 2].filter(i => i !== t);
    return { pregunta: `¿Cuál es el simétrico de P${tri(P)} respecto del plano ${nom[t]}?`, datos: [D.xyz, D.pl],
      opciones: opsT(tri(ref(t)), otros.map(i => ({ id: `p${nom[i]}`, texto: tri(ref(i)), error: 'GE-SIM1', siFuera: `Cambiar un solo signo está bien. Pero ese punto es el reflejo en el plano ${nom[i]}: respecto del plano ${nom[t]} cambia la coordenada que no está en su nombre.` }))
        .concat([{ id: 'tres', texto: tri(P.map(v => -v)), error: 'GE-SIM2', siFuera: 'Cambiar los tres signos es la simetría respecto del origen, que es un punto. Respecto de un plano cambia una sola coordenada: la perpendicular a él.' }])),
      solucion: { texto: `El plano ${nom[t]} contiene a los ejes ${nom[t][0]} y ${nom[t][1]}: la perpendicular va en la dirección de ${'xyz'[cam[t]]}, y esa coordenada cambia de signo.`, ecuacion: junto([tri(P), FL, dF(tri(ref(t)))]) } };
  }
  function casoPlanoAltura(r) {
    const c = r.ent(1, 4), P = [r.ent(1, 5) * r.de([-1, 1]), r.ent(1, 5) * r.de([-1, 1]), c + r.ent(1, 5)], z = 2 * c - P[2];
    if (z === 0 || c - P[2] === z) return null;
    const con = v => [P[0], P[1], v];
    return { pregunta: `¿Cuál es el simétrico de P${tri(P)} respecto del plano horizontal z = ${f(c)}?`, datos: [D.xyz, D.pl],
      opciones: opsT(tri(con(z)), [
        { id: 'piso', texto: tri(con(-P[2])), error: 'GE-SIM1', siFuera: `Cambiar el signo de z sirve cuando el plano es el xy, a altura 0. Este plano está a altura ${f(c)}: la z pasa a 2 · ${f(c)} − ${f(P[2])}.` },
        { id: 'una', texto: tri(con(c - P[2])), error: 'GE-SIM3', siFuera: `Dejar x e y iguales está bien. Pero la z no es ${f(c)} − ${f(P[2])}: hay que llegar al plano y bajar otro tanto, por eso c va dos veces.` },
        { id: 'pie', texto: tri(con(c)), error: 'GE-SIM-pie', siFuera: 'Bajar por la perpendicular está bien, pero ese punto está en el plano: es donde la perpendicular lo toca. El simétrico queda del otro lado, a la misma distancia.' },
      ]),
      solucion: { texto: `El plano es horizontal: x e y no cambian. P está ${f(P[2] - c)} arriba del plano, y su simétrico, ${f(P[2] - c)} abajo.`, ecuacion: junto([`2 · ${f(c)} − ${f(P[2])} = ${f(z)}`, FL, dF(tri(con(z)))]) } };
  }
  function casoDistPlano(r) {
    const a = r.de([0.8, 1.2, 1.4, 1.5, 1.6, 1.8, 2.2, 2.5]), obj = r.de(['Un foco', 'Una lámpara', 'Un adorno', 'Una canica']);
    return { pregunta: `${obj} cuelga a ${f(a)} m sobre un espejo acostado en el piso. ¿A qué distancia ${obj.startsWith('Una') ? 'de ella' : 'de él'} está su simétrico respecto del espejo?`, datos: [D.pl],
      dibujo: FG(planoFig(a, 0)),
      opciones: ops(2 * a, [
        { id: 'pie', valor: a, error: 'GE-SIM-pie', siFuera: `Medir por la perpendicular está bien: ${f(a)} m es la distancia hasta el espejo. El simétrico está del otro lado, otro tanto más allá.` },
        { id: 'mitad', valor: a / 2, error: 'GE-SIM3', siFuera: 'La distancia al espejo no se parte: el simétrico queda a esa misma distancia, del otro lado. Entre los dos hay el doble.' },
        { id: 'cuatro', valor: 4 * a, error: 'GE-SIM3', siFuera: 'Duplicar está bien, pero una sola vez: una distancia hasta el espejo y otra igual del otro lado.' },
      ], mT),
      solucion: { texto: 'El simétrico queda en la perpendicular al espejo, a la misma distancia y del otro lado.', ecuacion: junto([`2 · ${f(a)} = `, dF(mT(2 * a))]) } };
  }
  function casoSolido(r) {
    const g = r.de(SOL_AT);
    return { pregunta: `¿Cuántos planos de simetría tiene ${g.nom}?`, datos: [D.tp, D.te],
      opciones: opsT(`${g.n}`, g.malos.map(([n, error, siFuera], i) => ({ id: `m${i}`, texto: `${n}`, error, siFuera }))),
      solucion: { texto: g.por } };
  }
  function casoCable(r) {
    const [dx, dy, sz, L] = r.de([[2, 3, 6, 7], [3, 2, 6, 7], [1, 4, 8, 9], [4, 1, 8, 9], [2, 6, 9, 11], [6, 2, 9, 11], [4, 4, 7, 9], [3, 4, 12, 13], [4, 3, 12, 13], [6, 6, 7, 11]]);
    const p = r.ent(1, sz - 1), q = sz - p, B = [dx, dy, q];
    if (p === q) return null;
    const directo = Math.hypot(dx, dy, q - p), baja = p + Math.hypot(dx, dy) + q;
    return { pregunta: `En un cuarto, el piso es el plano xy y las coordenadas están en metros. Un cable va de A(0; 0; ${p}) a un punto del piso y de ahí a B${tri(B)}. ¿Cuánto mide, como mínimo?`,
      datos: [D.pxy, D.cons3, D.recto, D.d3],
      opciones: ops(L, [
        { id: 'directo', valor: directo, error: 'GE-SIM-directo', siFuera: `La distancia entre dos puntos está bien usada, pero ${mT(directo)} es el segmento de A a B, que no toca el piso. Hay que reflejar A en el piso y medir de A′ a B.` },
        { id: 'baja', valor: baja, error: 'GE-SIM-directo', siFuera: 'Ese cable sí toca el piso: baja recto desde A, cruza el piso y sube recto hasta B. Pero no es el más corto: el que sigue el segmento de A′ a B mide menos.' },
        { id: 'suma', valor: dx + dy + sz, error: 'GE-SIM-directo', siFuera: 'Sumar lo que se avanza en cada dirección no da la distancia. Se refleja A en el piso y se mide el segmento de A′ a B con la raíz.' },
      ], mT),
      solucion: { texto: `Se refleja A en el piso: A′(0; 0; ${f(-p)}). El cable A–Q–B mide lo mismo que A′–Q–B, y lo más corto es el segmento A′B.`, ecuacion: junto([`√(${dx}² + ${dy}² + ${sz}²) = √${dx * dx + dy * dy + sz * sz} = `, dF(mT(L))]) } };
  }

  const planoIdea = {
    id: 'simetria-plano',
    titulo: 'Reflejo en un plano',
    pregunta: '¿Dónde queda el reflejo de un punto en un espejo plano?',
    temas: ['Simetría respecto de un plano'],
    pieza: PZ,
    aprendizaje: 'El simétrico queda en la perpendicular al plano, a igual distancia, del otro lado; un sólido tiene plano de simetría si su reflejo lo cubre.',
    actividad: 'Subir y bajar una canica sobre un espejo acostado y medir hasta su reflejo.',
    // Lee: el espejo como plano, las tres coordenadas y qué mirar. No cuenta planos de ningún sólido (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Del papel al espacio', texto: 'En una hoja, el espejo era una recta. En el espacio, un espejo es una superficie plana: un plano. Aquí hay un espejo acostado sobre la mesa y una canica colgada encima. La recta que cae a plomo sobre el espejo es una perpendicular al plano.',
          pieza: PZ, dibujo: { datos: planoFig(1.5, 0), estado: {} } },
        { titulo: 'Tres coordenadas', texto: 'En el espacio un punto necesita tres números: (x; y; z). Los dos primeros lo ubican sobre el piso, como en la hoja, y z dice a qué altura está. El piso es el plano xy; los planos xz y yz son dos paredes que se juntan en una esquina.' },
        { titulo: 'Sólidos y planos de simetría', texto: 'Un sólido es un cuerpo con volumen, como una caja o un cubo, que tiene caras planas y aristas. Si un plano lo parte en dos mitades y cada una es el reflejo de la otra, ese plano es un plano de simetría del sólido.' },
        { titulo: 'Qué mirar al jugar', texto: 'Sube y baja la canica. Mira por dónde se va de P a su reflejo P′, y compara las dos distancias al espejo.' },
      ],
    },
    ejemplos: EJ4,
    juega: {
      pieza: PZ,
      consigna: 'Una canica P cuelga sobre un espejo acostado en la mesa. Su simétrico P′ aparece debajo del espejo.',
      mision: { texto: 'Sube o baja la canica hasta que P y P′ queden a 5 de distancia.', logrado: v => casi(v.h, 2.5),
        bien: 'Listo: P a 2,5 del espejo y P′ a 2,5 del otro lado.' },
      voz: 'Sube y corre la canica. Mira la perpendicular al espejo.',
      leyenda: [
        { s: dO('P'), t: 'la canica' },
        { s: dF('P′'), t: 'su simétrico respecto del espejo' },
        { s: 'H', t: 'donde la perpendicular toca el espejo' },
      ],
      controles: [
        { id: 'h', etiqueta: 'altura de P', min: 0.5, max: 2.5, paso: 0.5, inicio: 2, unidad: '', decimales: 1, color: 'c-o' },
        { id: 'x', etiqueta: 'P a lo ancho', min: -1.5, max: 1.5, paso: 0.5, inicio: 0, unidad: '', decimales: 1 },
      ],
      dibujo: v => ({ datos: planoFig(v.h, v.x), estado: {} }),
      arrastres: [
        { id: 'punto-p', etiqueta: 'canica P, sube o baja', color: 'c-o',
          donde: v => enPantalla(planoFig(v.h, v.x), [v.x, v.h, 0.6]),
          mover: (q, v) => ({ h: G.sobreRecta(planoFig(v.h, v.x), [v.x, 0, 0.6], [v.x, 1, 0.6], q) }) },
        { id: 'pie-h', etiqueta: 'punto H, sobre el espejo', color: 'c-i',
          donde: v => enPantalla(planoFig(v.h, v.x), [v.x, 0, 0.6]),
          mover: (q, v) => ({ x: G.sobreRecta(planoFig(v.h, v.x), [0, 0, 0.6], [1, 0, 0.6], q) }) },
      ],
      lectura: v => [dO('P'), ` a ${f(v.h)} del espejo`, Y, dF('P′'), ` a ${f(v.h)}, del otro lado`],
      minimo: 3,
    },
    predice: {
      pregunta: PRED4,
      datos: ['Un cubo tiene 6 caras cuadradas iguales, 12 aristas y 8 vértices.'],
      voz: 'Cuenta por clases: así no se te escapa ninguno.',
      opciones: [
        { id: 'c', texto: '9', correcta: true },
        { id: 'tres', texto: '3', error: 'GE-SIM5', siFuera: 'Los 3 planos paralelos a las caras están bien. Faltan los que cortan al cubo en diagonal, pasando por dos aristas opuestas.' },
        { id: 'seis', texto: '6', error: 'GE-SIM5', siFuera: 'Los 6 planos que pasan por dos aristas opuestas están bien. Faltan los 3 que son paralelos a las caras y pasan por el centro.' },
        { id: 'doce', texto: '12', error: 'GE-SIM-doble', siFuera: 'Buscar planos que pasen por las aristas está bien. Pero cada uno de esos planos pasa por dos aristas, no por una; y además están los paralelos a las caras.' },
      ],
      dibujo: { datos: cubo(), estado: {} },
      revelar: { datos: cubo({ planos: true, alt: 'El cubo con cinco de sus planos de simetría: los tres paralelos a las caras y dos de los que pasan por aristas opuestas' }), estado: {} },
      coincide: 'Coincide: 3 planos paralelos a las caras más 6 que pasan por aristas opuestas.',
      noCoincide: 'Revisemos por clases: 3 planos paralelos a las caras, por el centro, y 6 que pasan por dos aristas opuestas. En total, 9.',
    },
    mira: {
      haz: ['Corta ahora por dos aristas', 'Busca si queda otro plano'],
      pieza: PZ,
      datos: cubo({ planos: true, pasos: { p1: 1, h1: 1, p2: 2 }, alt: 'El cubo con sus planos de simetría por clases: los tres paralelos a las caras y dos de los seis que pasan por aristas opuestas' }),
      voz: 'Primero una clase de planos; después, la otra.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Primera clase: un plano paralelo a dos caras opuestas, a media distancia, refleja una en la otra. El cubo tiene 3 pares de caras opuestas: 3 planos.' },
        { estado: { corte: 2 }, texto: 'Segunda clase: un plano que pasa por dos aristas opuestas corta al cubo en diagonal. Las 12 aristas forman 6 pares: 6 planos. Aquí se ven dos.', ecuacion: junto('12 ÷ 2 = 6') },
        { estado: { corte: 2 }, texto: 'Cualquier otro plano deja algún vértice sin pareja. En total, el cubo tiene nueve planos de simetría.', ecuacion: junto('3 + 6 = 9') },
      ],
    },
    regla: {
      texto: 'El simétrico de P respecto de un plano es el punto P′ que está en la perpendicular al plano por P, a la misma distancia y del otro lado. Un sólido tiene un plano de simetría si, al reflejarlo en ese plano, cae sobre sí mismo. Los planos de un sólido se cuentan por clases; el cubo tiene 9.',
      ecuacion: [junto('plano xy:   (x; y; z) → (x; y; −z)'), RL, junto(['plano z = ', dI('c'), ':']), RL, junto(['(x; y; z) → (x; y; 2', dI('c'), ' − z)'])],
      condicion: 'el plano corta a PP′ en ángulo recto y por su mitad: es su plano mediador. Respecto del plano xz cambia de signo la y, y respecto del plano yz, la x: la coordenada que no está en el nombre del plano.',
      voz: 'Como en la hoja, pero el espejo ahora es un plano.',
      dibujo: { pieza: PZ, datos: planoFig(1.5, 0), estado: {} },
    },
    mundo: MUNDO4,
    resuelve: { pieza: PZ, generar: resuelve4 },
    ahoraTu: {
      pieza: PZ,
      voz: '¿Qué coordenada es perpendicular al plano? Esa es la que cambia.',
      generar(s) { return conCuatro([casoPlanoCoord, casoPlanoAltura, casoDistPlano, casoSolido, casoCable][s % 5], azar(s + 7), firmasDe(EJ4, [PRED4]), deResuelve(resuelve4, s)); },
    },
  };

  const F = [[0, 0], [0.6, 0], [0.6, 1.4], [1.6, 1.4], [1.6, 2], [0.6, 2], [0.6, 2.6], [2, 2.6], [2, 3.2], [0, 3.2]];
  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // F más chica (tres cuartos), para que la F y su imagen quepan juntas con el eje a cualquier ángulo.
  const F34 = F.map(([x, y]) => [0.75 * x, 0.75 * y]);
  // Mesa 1, más rica que la idea 1: el eje pasa por el origen y gira (el caso oblicuo que la idea reserva), y la F se
  // arrastra a cualquier lado. P es la esquina de arriba a la derecha; la lectura da el ángulo del eje y PM = MP′.
  const espejoGira = (a, fx, fy) => {
    const orig = mueve(F34, fx, fy), img = orig.map(q => refleja(q, [0, 0], a)), P = orig[7], Pp = img[7], M = [(P[0] + Pp[0]) / 2, (P[1] + Pp[1]) / 2];
    const e = [Math.cos(U.rad(a)), Math.sin(U.rad(a))], d = U.dist(P, M), lejos = d > 1e-6;
    return {
      alt: `Letra F y su reflejo en una recta por el origen inclinada ${f(a, 0)}°: P y P′ están a ${f(d)} del eje, y la F queda al revés`,
      vista: { x: [-5, 5], y: [-4.6, 4.6] }, cuadricula: { paso: 1 }, ejes: true,
      puntos: [pt('P', P, { rotulo: 'P', color: 'o', lado: 90 }), pt('Q', Pp, { rotulo: "P'", color: 'f', lado: 90 }), pt('M', M, { sinPunto: true }),
        pt('e1', [-e[0], -e[1]], { sinPunto: true }), pt('e2', [e[0], e[1]], { sinPunto: true })],
      regiones: [{ puntos: orig, color: 'o', opacidad: 0.3, sinBorde: false }, { puntos: img, color: 'f', opacidad: 0.3, sinBorde: false }],
      segmentos: [{ de: 'e1', a: 'e2', color: 'i', grosor: 'variable', recta: true }, ...(lejos ? [{ de: 'P', a: 'M', discontinua: true, grosor: 'fino', marcas: 1 }, { de: 'M', a: 'Q', discontinua: true, grosor: 'fino', marcas: 1 }] : [])],
      angulos: lejos ? [{ en: 'M', de: 'P', a: 'e2', color: 'i' }] : [],
    };
  };
  // Ángulo de la recta (0° a 180°) que pasa por el origen y por q; cerca de 180° vuelve a 0°.
  const direccion = (q, paso) => { let g = U.grados(Math.atan2(q[1], q[0])); if (g < 0) g += 180; if (g >= 180) g -= 180; return g > 180 - paso / 2 ? g - 180 : g; };
  // Motor de los retos: P y su imagen P′ con las mismas funciones que dibujan (mueve, F34, refleja).
  const ppDe = v => { const P = mueve(F34, v.fx, v.fy)[7]; return [P, refleja(P, [0, 0], v.a)]; };
  const sepPP = v => U.dist(...ppDe(v));
  // La mayor separación PP′ de toda la grilla de la mesa (se calcula una vez, con el mismo motor).
  const MAX_PP = (() => { let m = 0; for (let a = 0; a <= 165; a += 15) for (let fx = -3; fx <= 1.5; fx += 0.5) for (let fy = -3; fy <= 1; fy += 0.5) m = Math.max(m, sepPP({ a, fx, fy })); return m; })();
  const mesaEspejo = {
    id: 'espejo-que-gira', titulo: 'Espejo que gira', pieza: 'geo-figura',
    consigna: 'Gira el eje desde su manija y arrastra la F. Busca cuándo P′ cae sobre P y cuándo intercambia coordenadas.',
    controles: [
      { id: 'a', etiqueta: 'ángulo del eje', min: 0, max: 165, paso: 15, inicio: 45, unidad: '°', decimales: 0, color: 'c-i' },
      { id: 'fx', etiqueta: 'F a lo ancho', min: -3, max: 1.5, paso: 0.5, inicio: 0.5, unidad: '', decimales: 1, color: 'c-o' },
      { id: 'fy', etiqueta: 'F a lo alto', min: -3, max: 1, paso: 0.5, inicio: -2.5, unidad: '', decimales: 1, color: 'c-o' },
    ],
    dibujo: v => ({ datos: espejoGira(v.a, v.fx, v.fy), estado: {} }),
    arrastres: [
      // Se agarra el eje a 3,5 del origen y se gira; el ángulo sale de atan2.
      { id: 'eje', etiqueta: 'eje, gíralo', color: 'c-i',
        donde: v => enPantalla(espejoGira(v.a, v.fx, v.fy), [3.5 * Math.cos(U.rad(v.a)), 3.5 * Math.sin(U.rad(v.a))]),
        mover: (pt, v) => ({ a: direccion(alPlano(espejoGira(v.a, v.fx, v.fy), pt), 15) }) },
      // Se agarra la esquina de abajo de la F (su punto de anclaje) y se arrastra la letra entera.
      { id: 'letra', etiqueta: 'letra F', color: 'c-o',
        donde: v => enPantalla(espejoGira(v.a, v.fx, v.fy), [v.fx, v.fy]),
        mover: (pt, v) => { const q = alPlano(espejoGira(v.a, v.fx, v.fy), pt); return { fx: q[0], fy: q[1] }; } },
    ],
    lectura: v => {
      const P = mueve(F34, v.fx, v.fy)[7], Pp = refleja(P, [0, 0], v.a);
      return [`eje a ${f(v.a, 0)}°`, SEP, `P${par(P)} → P′${par(Pp)}`];
    },
    invitaciones: [
      { texto: 'Haz que P′ caiga justo sobre P.',
        logrado: v => sepPP(v) < 1e-6,
        bien: 'P quedó sobre el eje: es su propio simétrico. ¿Pasa con otro punto?' },
      { texto: 'Gira el eje hasta que P′ cambie solo el signo de la x de P.',
        logrado: v => { const [P, Q] = ppDe(v); return Math.abs(P[0]) > 1e-6 && Math.abs(Q[0] + P[0]) < 1e-6 && Math.abs(Q[1] - P[1]) < 1e-6; },
        bien: 'Eje vertical: es el eje y, y su regla es (−x; y).' },
      { texto: 'Separa P de su reflejo P′ lo más que puedas.',
        logrado: v => sepPP(v) > MAX_PP - 1e-6,
        bien: 'PP′ es el doble de la distancia de P al eje: aléjalo del espejo.' },
      { texto: 'Guarda dos casos con la F quieta y ejes perpendiculares. Compara los P′.',
        logrado: (v, guardados) => guardados.some(g => g.fx === v.fx && g.fy === v.fy && Math.abs(Math.abs(g.a - v.a) - 90) < 1e-9
          && (([q1, q2]) => Math.hypot(q1[0] + q2[0], q1[1] + q2[1]) < 1e-6)([ppDe(g)[1], ppDe(v)[1]])),
        bien: 'Los dos P′ quedan opuestos respecto del origen: media vuelta entre ellos.' },
    ],
  };
  // Mesa 2: dos espejos seguidos. La idea 2 solo predice un caso (dos ejes perpendiculares); aquí se mueve el segundo
  // espejo: paralelo al primero da una traslación de 2d; si se cortan con ángulo θ, un giro de 2θ (con 90°, media vuelta).
  const dosEspejos = (modo, d, t) => {
    const orig = mueve(F34, -3, -1), A2 = modo === 'paralelos' ? [d, 0] : [0, 0], a2 = modo === 'paralelos' ? 90 : 90 + t;
    const r1 = orig.map(q => refleja(q, [0, 0], 90)), r2 = r1.map(q => refleja(q, A2, a2)), e = [Math.cos(U.rad(a2)), Math.sin(U.rad(a2))];
    const giro = modo === 'paralelos' ? `una traslación de ${f(2 * d)} a la derecha` : `un giro de ${f(2 * t, 0)}° en el origen`;
    return {
      alt: `Letra F reflejada en el eje y y después en un segundo espejo ${modo === 'paralelos' ? `paralelo, a ${f(d)}` : `que lo corta a ${f(t, 0)}°`}: el resultado es ${giro}`,
      vista: { x: [-5, 5], y: [-4.4, 4.4] }, cuadricula: { paso: 1 }, ejes: true,
      puntos: [pt('m1a', [0, -4.4], { sinPunto: true }), pt('m1b', [0, 4.4], { sinPunto: true }),
        pt('m2a', [A2[0] - e[0], A2[1] - e[1]], { sinPunto: true }), pt('m2b', [A2[0] + e[0], A2[1] + e[1]], { sinPunto: true })],
      regiones: [{ puntos: orig, color: 'o', opacidad: 0.3, sinBorde: false }, { puntos: r1, color: 'i', opacidad: 0.12, discontinua: true }, { puntos: r2, color: 'f', opacidad: 0.3, sinBorde: false }],
      segmentos: [{ de: 'm1a', a: 'm1b', color: 'i', grosor: 'variable', recta: true }, { de: 'm2a', a: 'm2b', color: undefined, grosor: 'variable', recta: true }],
    };
  };
  // Motor de los retos: la F original y la final, tal como las dibuja dosEspejos.
  const finalDe = v => { const d = dosEspejos(v.modo, v.d, v.t); return { o: d.regiones[0].puntos, f: d.regiones[2].puntos }; };
  const desplazaDe = v => { const { o, f: q } = finalDe(v); return [q[0][0] - o[0][0], q[0][1] - o[0][1]]; };
  const esTraslacion = (v, dx, dy) => { const { o, f: q } = finalDe(v); return o.every((p, k) => Math.abs(q[k][0] - p[0] - dx) < 1e-6 && Math.abs(q[k][1] - p[1] - dy) < 1e-6); };
  // Giro de la F final respecto de la original, en grados (0 a 360), medido con su primer lado.
  const giroDe = v => { const { o, f: q } = finalDe(v); let g = U.grados(Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]) - Math.atan2(o[1][1] - o[0][1], o[1][0] - o[0][0])); while (g < 0) g += 360; while (g >= 360) g -= 360; return g; };
  const MIN_GIRO = Math.min(...[15, 30, 45, 60, 75, 90].map(t => giroDe({ modo: 'cortan', d: 1.5, t })));
  const mesaDos = {
    id: 'dos-espejos', titulo: 'Dos espejos', pieza: 'geo-figura',
    consigna: 'La F se refleja en el eje y, y luego en el segundo espejo. Muévelo: paralelo o cortando. Mira la F final.',
    controles: [
      { id: 'modo', etiqueta: 'Espejos', opciones: [{ valor: 'paralelos', texto: 'paralelos' }, { valor: 'cortan', texto: 'se cortan' }] },
      { id: 'd', etiqueta: 'separación (paralelos)', min: 0.5, max: 2.5, paso: 0.5, inicio: 1.5, unidad: '', decimales: 1 },
      { id: 't', etiqueta: 'ángulo θ (se cortan)', min: 15, max: 90, paso: 15, inicio: 45, unidad: '°', decimales: 0 },
    ],
    dibujo: v => ({ datos: dosEspejos(v.modo, v.d, v.t), estado: {} }),
    // Una sola manija sobre el segundo espejo: si son paralelos, lo corre (d); si se cortan, lo gira en el origen (θ).
    arrastres: [{ id: 'espejo-2', etiqueta: 'segundo espejo',
      donde: v => enPantalla(dosEspejos(v.modo, v.d, v.t), v.modo === 'paralelos' ? [v.d, 3] : [4 * Math.cos(U.rad(90 + v.t)), 4 * Math.sin(U.rad(90 + v.t))]),
      mover: (pt, v) => {
        const q = alPlano(dosEspejos(v.modo, v.d, v.t), pt);
        return v.modo === 'paralelos' ? { d: q[0] } : { t: U.grados(Math.atan2(q[1], q[0])) - 90 };
      } }],
    lectura: v => (v.modo === 'paralelos'
      ? [`paralelos a ${f(v.d)}`, SEP, `traslación de ${f(2 * v.d)}`]
      : [`se cortan a ${f(v.t, 0)}°`, SEP, `giro de ${f(2 * v.t, 0)}°`]),
    invitaciones: [
      { texto: 'Consigue que la F final quede 4 a la derecha de la original.',
        logrado: v => esTraslacion(v, 4, 0),
        bien: 'Espejos a 2: la F avanza 4. Comprueba si siempre sale el doble.' },
      { texto: 'Haz que la F final quede girada media vuelta, de cabeza.',
        logrado: v => { const { o, f: q } = finalDe(v); return o.every((p, k) => Math.abs(q[k][0] + p[0]) < 1e-6 && Math.abs(q[k][1] + p[1]) < 1e-6); },
        bien: 'Espejos perpendiculares: dos reflejos dan media vuelta, la simetría central.' },
      { texto: 'Busca el giro más pequeño que logran los dos espejos.',
        logrado: v => v.modo === 'cortan' && Math.abs(giroDe(v) - MIN_GIRO) < 1e-6,
        bien: 'Con θ = 15° la F gira 30°: el giro es el doble del ángulo.' },
      { texto: 'Guarda dos espejos paralelos, uno al doble de separación que el otro.',
        logrado: (v, guardados) => v.modo === 'paralelos' && guardados.some(g => g.modo === 'paralelos' && g.d !== v.d
          && (Math.abs(2 * desplazaDe(g)[0] - desplazaDe(v)[0]) < 1e-6 || Math.abs(2 * desplazaDe(v)[0] - desplazaDe(g)[0]) < 1e-6)),
        bien: 'Doble separación, doble traslación: la F avanza siempre 2d.' },
    ],
  };

  // Retos de la mesa del plano: P, P′ y H salen de planoFig, la misma función que dibuja.
  const plano3 = v => { const ps = planoFig(v.h, v.x).puntos.map(p => [p.x, p.y, p.z]); return { P: ps[0], Q: ps[1], H: ps[2] }; };
  const sepPlano = v => { const { P, Q } = plano3(v); return U.dist(P, Q); };
  const MAX_PLANO = Math.max(...[0.5, 1, 1.5, 2, 2.5].map(h => sepPlano({ h, x: 0 })));
  const retosPlano = [
    { texto: 'Lleva P lo más lejos que puedas de su simétrico P′.',
      logrado: v => sepPlano(v) > MAX_PLANO - 1e-9,
      bien: 'P′ se aleja igual que P: PP′ es el doble de la altura.' },
    { texto: 'Haz que P y P′ queden justo a 3 de distancia.',
      logrado: v => Math.abs(sepPlano(v) - 3) < 1e-9,
      bien: 'Uno arriba y uno abajo: el plano queda justo en la mitad.' },
    { texto: 'Guarda dos casos con la misma proyección H y distinta altura.',
      logrado: (v, guardados) => guardados.some(g => g.h !== v.h && U.dist(plano3(g).H, plano3(v).H) < 1e-9),
      bien: 'H no se movió con la altura: P y P′ comparten su proyección.' },
  ];

  // ---------- Planos que parten el sólido (laboratorio 3D, ronda 4: exploración libre, sin predicciones) ----------
  // El reflejo y la prueba de simetría los calcula nucleo/solidos3d.js a través de la pieza geo-simetria-3d: los retos
  // miden lo mismo que se dibuja (regla 1). El plano pasa siempre por el centro; se inclina desde el piso y se gira.
  const S3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/solidos3d.js') : self.Solidos3D);
  const SOLIDOS = [['cubo', 'Cubo'], ['ortoedro', 'Ortoedro'], ['prisma-4', 'Prisma cuadrado'], ['prisma-3', 'Prisma triangular'],
    ['prisma-6', 'Prisma hexagonal'], ['piramide-4', 'Pirámide cuadrada'], ['tetraedro', 'Tetraedro']];
  const datosSim = v => ({ solido: v.solido, normal: S3().normalDe(v.inc, v.giro), todos: v.ver === 'todos' });
  const esSim = v => S3().esPlanoSimetria(S3().poliedro(v.solido), S3().normalDe(v.inc, v.giro));
  const cuantos = id => S3().planosSimetria(S3().poliedro(id)).length;
  const mesaPlanos3d = {
    id: 'planos-3d', titulo: 'Planos que parten el sólido', pieza: 'geo-simetria-3d',
    consigna: 'Gira el sólido con el dedo. Inclina y gira el plano verde: es de simetría si el reflejo naranja cae justo encima.',
    controles: [
      { id: 'solido', etiqueta: 'Sólido', opciones: SOLIDOS.map(([valor, texto]) => ({ valor, texto })) },
      { id: 'inc', etiqueta: 'Inclinación del plano', color: 'c-d', min: 0, max: 90, paso: 15, inicio: 0, unidad: '°', decimales: 0 },
      { id: 'giro', etiqueta: 'Giro del plano', color: 'c-d', min: 0, max: 345, paso: 15, inicio: 0, unidad: '°', decimales: 0 },
      { id: 'ver', etiqueta: 'A la vista', opciones: [{ valor: 'uno', texto: 'un plano' }, { valor: 'todos', texto: 'todos los de simetría' }] },
    ],
    dibujo: v => ({ datos: datosSim(v), estado: {} }),
    lectura: v => (v.ver === 'todos' ? [{ v: 'c-d', t: `${cuantos(v.solido)} planos de simetría` }]
      : esSim(v) ? ['El reflejo coincide: ', { v: 'c-d', t: 'plano de simetría' }] : ['El reflejo queda corrido: no es de simetría']),
    invitaciones: [
      { texto: 'En el cubo, halla un plano de simetría que no sea paralelo a ninguna cara.',
        logrado: v => v.solido === 'cubo' && v.ver === 'uno' && esSim(v) && v.inc % 90 !== 0,
        bien: 'Pasa por dos aristas opuestas. Lo vimos en uno; ¿cuántas parejas de aristas hay?',
        pista: 'Inclina el plano 45° y prueba giros de 90° en 90°.' },
      { texto: 'Encuentra un plano de simetría del tetraedro.',
        logrado: v => v.solido === 'tetraedro' && v.ver === 'uno' && esSim(v),
        bien: 'Contiene una arista y corta la opuesta por su mitad. Hay uno por arista: seis.',
        pista: 'Con inclinación 45°, prueba giros de 180° y 270°.' },
      { texto: 'En el prisma triangular, halla un plano de simetría vertical.',
        logrado: v => v.solido === 'prisma-3' && v.ver === 'uno' && v.inc === 90 && esSim(v),
        bien: 'Pasa por una arista lateral y por el medio de la cara de enfrente.',
        pista: 'Deja la inclinación en 90° y gira el plano de 30° en 30°.' },
      { texto: 'Muestra todos los planos y busca el sólido que tiene más.',
        logrado: v => v.ver === 'todos' && SOLIDOS.every(([id]) => cuantos(id) <= cuantos(v.solido)),
        bien: 'El cubo gana con 9. Que lo veamos aquí no basta: cuéntalos por clases.' },
      { texto: 'Guarda el prisma cuadrado y la pirámide cuadrada con todos sus planos. Compara.',
        logrado: (v, guardados) => ['prisma-4', 'piramide-4'].every(id => guardados.some(g => g.solido === id && g.ver === 'todos')),
        bien: 'La pirámide pierde el plano horizontal: su punta no tiene pareja abajo.' },
    ],
  };

  // ---------- Objetos que calzan consigo mismos (Mesa 7, 22 dic 2026: exploración libre, sin predicciones) ----------
  // Una mariposa, una flor de seis pétalos, un ventilador de tres aspas, un cubo de madera, un cántaro de dos asas y una
  // silla. Si el movimiento deja al objeto igual lo comprueba nucleo/simetria3d.js con las partes que dibuja la pieza
  // geo-objetos-simetria-3d: la figura, la lectura y los retos usan la misma cuenta.
  const SO = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/simetria3d.js') : self.Simetria3D);
  const calzaO = v => SO().calza(v.caso, v.mov, v.ang) && !SO().nulo(v);
  const REFLEJOS = ['plano-v', 'plano-h'];
  const mesaObjetos3d = {
    id: 'objetos-3d', titulo: 'Objetos que calzan consigo mismos', pieza: 'geo-objetos-simetria-3d',
    consigna: 'Una copia naranja sale sola del objeto. Si al llegar no sobra naranja, es una simetría. Cambia el movimiento y gira la vista.',
    controles: [
      { id: 'caso', etiqueta: 'Objeto', opciones: [{ valor: 'mariposa', texto: 'Mariposa' }, { valor: 'flor', texto: 'Flor' }, { valor: 'ventilador', texto: 'Ventilador' },
        { valor: 'cubo', texto: 'Cubo' }, { valor: 'cantaro', texto: 'Cántaro' }, { valor: 'silla', texto: 'Silla' }], inicio: 'mariposa' },
      { id: 'mov', etiqueta: 'Movimiento', opciones: [{ valor: 'plano-v', texto: 'Reflejo: plano vertical' }, { valor: 'plano-h', texto: 'Reflejo: plano horizontal' },
        { valor: 'eje-v', texto: 'Giro: eje vertical' }, { valor: 'eje-d', texto: 'Giro: eje inclinado' }, { valor: 'centro', texto: 'Por el centro' }], inicio: 'plano-v' },
      { id: 'ang', etiqueta: 'Ángulo del plano vertical o del giro', min: 0, max: 345, paso: 15, inicio: 45, unidad: '°', decimales: 0 },
      { id: 't', etiqueta: 'Avance de la copia', min: 0, max: 1, paso: 0.05, inicio: 0, decimales: 2, auto: { velocidad: 0.25, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: SO().escena(v).datos, estado: {} }),
    lectura: v => {
      if (SO().nulo(v)) return ['Giro de 0°: la copia no se movió'];
      const si = calzaO(v), que = v.mov === 'centro' ? ['c-f', 'centro de simetría'] : REFLEJOS.includes(v.mov) ? ['c-d', 'plano de simetría'] : ['c-h', `giro de ${v.ang}°`];
      if (!si) return ['Sobra naranja: no es una simetría'];
      return SO().esGiro(v.mov) ? ['Calza con un ', { v: que[0], t: que[1] }, `: ${SO().orden(v.caso, v.mov)} veces por vuelta`] : ['Calza: es ', { v: que[0], t: que[1] }];
    },
    invitaciones: [
      { texto: 'Halla el plano vertical que parte la silla en dos mitades iguales.',
        logrado: v => v.caso === 'silla' && v.mov === 'plano-v' && calzaO(v),
        bien: 'Es su único plano de simetría: pasa por el medio del asiento y del respaldo.',
        pista: 'Mira la silla desde arriba: el plano tiene que cortar el respaldo por la mitad.' },
      { texto: 'Busca el menor giro que deja la flor igual.',
        logrado: v => v.caso === 'flor' && v.mov === 'eje-v' && v.ang === 60,
        bien: 'Son seis pétalos iguales: 360° ÷ 6 = 60°.',
        pista: 'Cada pétalo tiene que caer donde estaba el siguiente.' },
      { texto: 'Guarda la flor y el ventilador con el mismo plano vertical: uno calza, el otro no.',
        logrado: (v, gs) => gs.some(a => a.caso === 'flor' && a.mov === 'plano-v' && calzaO(a) && gs.some(b => b.caso === 'ventilador' && b.mov === 'plano-v' && b.ang === a.ang)),
        testigo: [{ caso: 'flor', mov: 'plano-v', ang: 30, t: 1 }, { caso: 'ventilador', mov: 'plano-v', ang: 30, t: 1 }],
        bien: 'El reflejo inclina las aspas al revés: el ventilador calza al girar, pero no al reflejarse.',
        pista: 'Halla un plano de la flor, guárdalo y cambia solo el objeto.' },
      { texto: 'Encuentra el objeto que calza al pasar cada punto por el centro.',
        logrado: v => v.mov === 'centro' && calzaO(v),
        bien: 'Cada vértice del cubo tiene su pareja al otro lado del centro.',
        pista: 'Lo de arriba tiene que ser igual que lo de abajo.' },
      { texto: 'Haz girar el cubo sobre una de sus puntas hasta que calce.',
        logrado: v => v.caso === 'cubo' && v.mov === 'eje-d' && calzaO(v),
        bien: 'En la punta se juntan tres caras: calza cada 120°.',
        pista: 'Usa el eje de giro inclinado. ¿Cuántas caras se juntan en esa punta?' },
      { texto: 'Guarda un reflejo y un giro que dejen igual el cántaro.',
        logrado: (v, gs) => gs.some(a => a.caso === 'cantaro' && a.mov === 'plano-v' && calzaO(a)) && gs.some(b => b.caso === 'cantaro' && b.mov === 'eje-v' && calzaO(b)),
        testigo: [{ caso: 'cantaro', mov: 'plano-v', ang: 60, t: 1 }, { caso: 'cantaro', mov: 'eje-v', ang: 180, t: 1 }],
        bien: 'Con una sola asa, perdería la media vuelta y uno de sus dos planos.',
        pista: 'El plano pasa por las dos asas o entre ellas; el giro las intercambia.' },
    ],
  };

  return {
    unidad: 'geometria.simetria',
    version: '1.0.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/solidos3d.js', '/nucleo/kit/piezas/geo-simetria-3d.js', '/nucleo/simetria3d.js', '/nucleo/kit/piezas/geo-objetos-simetria-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-espacio.js', '/contenido/escenas/geometria/simetria.js'],
    historia: {
      texto: 'La simetría aparece en muchas prácticas visuales y no tiene un único inventor. Un cambio bien documentado es el programa de Erlangen de Felix Klein, en 1872: organizar las geometrías según las transformaciones y lo que estas conservan. Así, una reflexión importa por lo que hace con puntos, distancias y orientación, no solo por verse bonita.',
      pregunta: '¿Qué conserva una reflexión y qué cambia?',
      fuente: { titulo: 'K. S. Kedlaya, Geometry Unbound, cap. 3 (transformaciones)', url: 'https://kskedlaya.org/geometryunbound/gu-060118.pdf' },
    },
    letras: { P: 'un punto', A: 'un punto', B: 'un punto', C: 'un punto', D: 'un punto', Q: 'un punto', O: 'el centro de simetría o el cruce de dos ejes', M: 'el punto del eje en la mitad de PP′',
      r: 'la recta que hace de primer eje', s: 'la recta que hace de segundo eje', x: 'abscisa: posición a lo ancho', y: 'ordenada: posición a lo alto', z: 'altura sobre el piso',
      h: 'abscisa de la referencia: la recta x = h o el centro O(h; k)', k: 'ordenada de la referencia: la recta y = k o el centro O(h; k)', c: 'altura de un plano horizontal, z = c',
      d: 'separación entre dos ejes paralelos', 'θ': 'ángulo entre dos ejes que se cortan', n: 'número de lados' },
    // Glosario (docs/teoria.md, 4d): las palabras que este tema estrena en el curso. Mediatriz, punto medio, perpendicular
    // y paralelogramo vienen de unidades anteriores. Ningún ejemplo trae la respuesta de una Predice.
    glosario: [
      { termino: 'imagen', formas: ['imagen', 'imágenes'], simple: 'La copia de un punto: adonde va a parar después del movimiento.', def: 'Punto o figura que resulta de aplicarle una transformación a otro. La de P se escribe P′.',
        ejemplos: ['Al doblar la hoja, la mancha que deja la tinta es la imagen de la marca.', 'Respecto del eje x, la imagen de (2; 3) es (2; −3).', 'La imagen de un punto del eje es el mismo punto.'], ver: ['simétrico', 'transformación'] },
      { termino: 'eje de simetría', formas: ['eje de simetría', 'ejes de simetría'], simple: 'La línea del doblez: lo de un lado cae sobre lo del otro.', def: 'Recta que hace de espejo: es la mediatriz de cada segmento entre un punto y su imagen.',
        ejemplos: ['Con el eje x = 2, el punto (0; 3) va a (4; 3).', 'Un cuadrado tiene 4: sus dos diagonales y las dos rectas por los puntos medios de lados opuestos.', 'La línea por donde doblas una hoja para que sus dos mitades calcen.'], ver: ['reflexión', 'mediatriz'] },
      { termino: 'simétrico', formas: ['simétrico', 'simétricos', 'simétrica', 'simétricas'], simple: 'El punto de enfrente: igual de lejos, del otro lado.', def: 'Imagen de un punto o de una figura: a igual distancia del eje, centro o plano, del otro lado.',
        ejemplos: ['Respecto del eje x, el de P(5; 1) es (5; −1).', 'Respecto del origen, el de (2; −4) es (−2; 4).', 'Respecto del piso, el de un foco a 2 m de altura está 2 m debajo del piso.'], ver: ['simetría', 'imagen'] },
      { termino: 'reflexión', formas: ['reflexión', 'reflexiones', 'reflejo', 'reflejos', 'reflejar', 'refleja', 'reflejan'], simple: 'Lo que hace un espejo: copia al otro lado y voltea.', def: 'Simetría que actúa como un espejo, en una recta o en un plano. Conserva las medidas y voltea la figura.',
        ejemplos: ['Tu cara en el espejo: mismas medidas, pero el lunar pasa al otro lado.', 'La marca de tinta que queda al doblar una hoja.', 'La reflexión en el eje y lleva (3; 1) a (−3; 1).'], ver: ['orientación', 'eje de simetría'] },
      { termino: 'simetría', def: 'Transformación que lleva cada punto al otro lado de un eje, un centro o un plano, a igual distancia.',
        ejemplos: ['Respecto de una recta: el reflejo en un doblez.', 'Respecto de un punto: girar la figura hasta dejarla de cabeza.', 'Respecto de un plano: el reflejo en un espejo.'], ver: ['simétrico', 'eje de simetría', 'simetría central', 'plano de simetría'] },
      { termino: 'coordenadas', formas: ['coordenada', 'coordenadas'], def: 'Números que ubican un punto: (x; y), cuánto a lo ancho y cuánto a lo alto del origen.',
        ejemplos: ['(3; 2): 3 a la derecha del origen y 2 arriba.', '(−1; 4): 1 a la izquierda y 4 arriba.', '(2; 3; 5): sobre el piso en (2; 3), a 5 de altura.'], ver: ['origen'] },
      { termino: 'origen', def: 'El punto (0; 0), donde se cortan el eje x y el eje y. En el espacio, (0; 0; 0).',
        ejemplos: ['La esquina desde la que se cuentan los cuadritos de la hoja.', 'El punto donde se cruzan los dos ejes de coordenadas.', 'El simétrico de (3; 2) respecto del origen es (−3; −2).'], ver: ['coordenadas'] },
      { termino: 'transformación', formas: ['transformación', 'transformaciones'], def: 'Regla que lleva cada punto de una figura a otro punto, que se llama su imagen.',
        ejemplos: ['Reflejar una figura en una recta.', 'Deslizar una figura 3 cuadritos a la derecha.', 'Girar una figura alrededor de un punto.'], ver: ['simetría', 'traslación'] },
      { termino: 'orientación', def: 'Hacia dónde mira una figura o en qué sentido se recorren sus vértices: la letra derecha o al revés.',
        ejemplos: ['Reflejada en el eje y, la F queda al revés.', 'Girada, la F queda de cabeza, pero no al revés.', 'Un triángulo ABC recorrido en sentido horario, tras un reflejo, se recorre en sentido antihorario.'], ver: ['reflexión'] },
      { termino: 'simetría central', simple: 'Girar algo hasta dejarlo de cabeza, alrededor de un punto fijo.', def: 'Simetría respecto de un punto O, el centro, que queda en la mitad de cada segmento PP′.',
        ejemplos: ['Respecto de O(1; 0), el punto P(3; 2) va a (−1; −2).', 'Respecto del origen, (4; −1) va a (−4; 1).', 'Poner un naipe de cabeza sin levantarlo de la mesa.'], ver: ['centro de simetría'] },
      { termino: 'centro de simetría', formas: ['centro de simetría', 'centros de simetría'], simple: 'El punto donde clavas el chinche para que la figura, de cabeza, calce igual.', def: 'Punto de una figura tal que la simetría central respecto de él deja la figura sobre sí misma.',
        ejemplos: ['El cruce de las diagonales de un rectángulo.', 'El centro de una circunferencia.', 'El punto medio de un segmento.'], ver: ['simetría central'] },
      { termino: 'superponer', formas: ['superponer', 'superpone', 'superponen', 'superponerse'], simple: 'Poner una figura encima de otra y ver si calzan.', def: 'Poner una figura sobre otra de modo que coincidan punto por punto.',
        ejemplos: ['Dos monedas iguales, una encima de la otra.', 'Calcar un dibujo y poner el calco sobre el original.', 'Un guante derecho no se puede superponer con uno izquierdo.'] },
      { termino: 'composición', formas: ['composición', 'composiciones'], simple: 'Hacer un movimiento y después otro, sobre lo que quedó.', def: 'Aplicar una transformación al resultado de otra, en un orden dado.',
        ejemplos: ['Reflejar en un espejo y después en otro.', 'Girar una ficha y luego deslizarla.', 'Reflejar dos veces en el mismo eje: todo vuelve a su lugar.'], ver: ['transformación'] },
      { termino: 'traslación', formas: ['traslación', 'traslaciones'], simple: 'Deslizar algo sin girarlo, como una ficha sobre la mesa.', def: 'Mover toda la figura la misma distancia y en la misma dirección, sin girarla ni voltearla.',
        ejemplos: ['Dos espejos paralelos a 2 cm trasladan la figura 4 cm.', 'Correr una silla 1 m hacia la pared, sin girarla.', 'Llevar cada punto (x; y) a (x + 3; y).'] },
      { termino: 'giro', formas: ['giro', 'giros'], simple: 'Dar vuelta alrededor de un punto que no se mueve.', def: 'Movimiento que hace dar vuelta a la figura un cierto ángulo alrededor de un punto fijo, sin voltearla.',
        ejemplos: ['La aguja de un reloj gira alrededor de su centro.', 'Dos reflejos en ejes que forman 25° dan un giro de 50°.', 'Una puerta que se abre gira alrededor de sus bisagras.'], ver: ['traslación'] },
      { termino: 'perpendicular al plano', simple: 'Recta que cae a plomo sobre una superficie plana.', def: 'Recta que forma 90° con todas las rectas del plano que pasan por el punto donde lo toca.',
        ejemplos: ['El hilo de una plomada respecto del piso.', 'La pata de una mesa respecto del tablero.', 'Un clavo bien clavado en una pared.'], ver: ['perpendicular'] },
      { termino: 'plano de simetría', formas: ['plano de simetría', 'planos de simetría'], simple: 'Un corte que deja dos mitades, cada una reflejo de la otra.', def: 'Plano que parte un sólido en dos mitades, cada una reflejo exacto de la otra en ese plano.',
        ejemplos: ['Un ladrillo tiene 3, paralelos a sus caras.', 'Una pirámide de base cuadrada tiene 4, todos por su punta.', 'El plano que parte una taza por el medio de su asa.'], ver: ['plano mediador'] },
      { termino: 'eje de giro', formas: ['eje de giro', 'ejes de giro'], simple: 'La varilla alrededor de la cual da vueltas un objeto.', def: 'Recta fija alrededor de la cual gira un cuerpo. Sus puntos no se mueven durante el giro.',
        ejemplos: ['El tubo del que cuelga un ventilador de techo.', 'La línea por donde pasan las bisagras de una puerta.', 'Un trompo parado gira alrededor de la recta que baja por su punta.'], ver: ['giro'] },
      { termino: 'plano mediador', simple: 'El plano que queda justo a mitad de camino entre dos puntos.', def: 'Plano perpendicular a un segmento por su punto medio: sus puntos están a igual distancia de ambos extremos.',
        ejemplos: ['El espejo, respecto de una canica y su reflejo.', 'El piso, respecto de un foco a 2 m de altura y un punto 2 m debajo.', 'El plano xy, respecto de (1; 2; 3) y (1; 2; −3).'], ver: ['plano de simetría', 'punto medio'] },
      { termino: 'sólido', formas: ['sólido', 'sólidos'], def: 'Figura de tres dimensiones que encierra una parte del espacio, como un cubo o una esfera.',
        ejemplos: ['Una caja de zapatos.', 'Un dado.', 'Una pelota.'], ver: ['volumen'] },
      { termino: 'cara', formas: ['cara', 'caras'], def: 'Cada uno de los polígonos planos que limitan un cuerpo de tres dimensiones.',
        ejemplos: ['Un cubo tiene 6 caras cuadradas.', 'Un ladrillo tiene 6 caras rectangulares.', 'Una pirámide de base cuadrada tiene 5: la base y 4 triángulos.'], ver: ['arista'] },
      { termino: 'arista', formas: ['arista', 'aristas'], def: 'Segmento donde se juntan dos caras de un sólido.',
        ejemplos: ['Un cubo tiene 12.', 'El filo de una caja.', 'Una pirámide de base cuadrada tiene 8.'] },
      { termino: 'ortoedro', formas: ['ortoedro', 'ortoedros'], def: 'Caja de seis caras rectangulares, con largo, ancho y alto que pueden ser distintos.',
        ejemplos: ['Un ladrillo.', 'Una caja de zapatos.', 'Si sus tres medidas son iguales, es un cubo.'], ver: ['paralelepípedo'] },
    ],
    // Laboratorio: primero los objetos reales que calzan consigo mismos y los planos que parten el sólido, en 3D (exploración libre); después, el espejo que gira y los dos espejos son más ricos que sus ideas; la tercera mesa es el juego del
    // reflejo en un plano, con sus dos manijas en 3D.
    laboratorio: [mesaObjetos3d, mesaPlanos3d, mesaEspejo, mesaDos, Object.assign({ id: 'reflejo-plano', titulo: 'Reflejo en un plano', pieza: 'geo-figura', invitaciones: retosPlano }, planoIdea.juega)],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'objetos-3d': ['simetria-plano', 'simetria-central'],
      'planos-3d': ['simetria-plano'],
      'espejo-que-gira': ['simetria-axial'],
      'dos-espejos': ['dos-reflejos'],
      'reflejo-plano': ['simetria-plano'],
    },
    ideas: [ideaAxial, ideaCentral, ideaDos, planoIdea],
  };
});
