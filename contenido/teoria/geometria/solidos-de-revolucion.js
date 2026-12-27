/*
 * Teoría de «Cilindro, cono y esfera» (geometria.solidos-de-revolucion). Molde: docs/teoria.md. Propuesta:
 * docs/etapa19/propuesta-geometria.solidos-de-revolucion.md (etapa 19, 23 dic 2026; criterio delegado). Fuentes:
 * docs/investigacion/etapa19/geometria.solidos-de-revolucion.md (por verificar) y docs/investigacion/geometria-ideas-erroneas.md;
 * Arquímedes, Sobre la esfera y el cilindro; Euclides XII; Pappus, Colección, libro VII.
 * Compañera: Neri (nutria). Pieza: geo-figura (3D para los sólidos; corte axial en 2D para la esfera y Pappus).
 *
 * Ficha de tarea
 *   Promesa: separar lo que envuelve (área) de lo que cabe (volumen), la altura de la generatriz, la zona del casquete,
 *     y saber de dónde sale cada fórmula (desarrollo, corte, centroide).
 *   Persona y condiciones: postulante de 5.º de secundaria, celular a 360 px, sin audio, quizás sin conexión.
 *   Resultado observable: calcula áreas y volúmenes de cilindro, tronco de cilindro, cono, tronco de cono y esfera; el
 *     ángulo del desarrollo de un cono; zonas, casquetes, husos, cuñas y segmentos; volúmenes con Pappus-Guldin.
 *   Orden de atención: 1.º la figura y su lectura · 2.º la pregunta · acción: «Comprobar» · fondo: Neri.
 *   Duda que resuelve: «¿h o g?», «¿cuántos conos llenan el cilindro?» y «¿la rodaja de la punta tiene menos cáscara?».
 *
 * Notación (propuesta §5): r radio de una base (en el tronco de cono, el menor; también el del círculo que gira o el de
 * un corte de esfera); R radio de la esfera o radio mayor del tronco; h altura; g generatriz (g₁ y g₂ en el tronco de
 * cilindro); θ ángulo del sector, del huso o de la cuña; d una distancia (del centro al plano de un corte, o del centroide
 * al eje); A un área (A_L lateral, A_B de una base, A_T total); V un volumen; L la longitud de la curva que gira.
 * Colores (propuesta §6): radios naranja (c-o); altura turquesa (c-i); lo pedido violeta (c-f); ángulos carmín (c-h); la
 * generatriz, la distancia d, el área de la región que gira y L en tinta. Sin verde (iba junto al naranja). En las
 * figuras, lo pedido va con «?» en tinta. Cada figura sale de las medidas de su caso, a escala (la prueba lo compara).
 * Códigos: GE14, GE19, GE20, GE21 (docs/investigacion/geometria-ideas-erroneas.md); G-LIN, G-TOD, G-CONST, G-BASE, G-MED,
 * G-TAPA y G-CIR (informe de la etapa 19; G-ALT y G-RAD documentados, los demás hipótesis); GE-REV1 a GE-REV6 y los
 * GE-REV-* nuevos son hipótesis.
 * Cuentas: contenido/teoria/geometria/solidos-de-revolucion.test.js rehace cada respuesta leyendo el texto, con
 * fórmulas escritas aparte (y el volumen de la esfera, el cono y Pappus también por integración numérica).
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
  const GF = 'geo-figura';
  const fig = (datos, estado = {}) => ({ pieza: GF, datos, estado });
  const f = (n, d = 2) => Kit.formatear(n, d);
  // Un múltiplo de π: «π», «12π», «2,5π» (nunca «1π»).
  // Un múltiplo de π: «π», «12π»; si no es entero, la fracción exacta, «8π/3» (lo pide la regla de igualdades).
  const piEnt = k => (Math.abs(k - 1) < 1e-9 ? 'π' : `${f(k)}π`);
  const pi = k => (Math.abs(k - Math.round(k)) < 1e-9 ? piEnt(Math.round(k)) : piQ(k));
  // Un múltiplo racional de π, exacto: «8π/3», «12π», «π/2» (denominador hasta 12; si no hay, «≈ 2,67π»).
  function piQ(x) {
    for (let d = 1; d <= 12; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) { const g = (a, b) => (b ? g(b, a % b) : a), m = g(Math.abs(n), d); return d / m === 1 ? piEnt(n / m) : `${n / m === 1 ? '' : n / m}π/${d / m}`; } }
    return `≈ ${piEnt(x)}`;
  }
  const pi2 = k => (Math.abs(k - 1) < 1e-9 ? 'π²' : `${f(k)}π²`);
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t }), dH = t => ({ v: 'c-h', t });
  // Un color por variable en toda la unidad: las áreas (A, A_L, A_T, A_B, zona, casquete, huso) en carmín; los volúmenes
  // en violeta; θ en tinta (el carmín ya es del área, que en la idea 3 va junto al ángulo).
  const dA = t => ({ v: 'c-h', t });
  const AL = { sub: [dA('A'), 'L'] }, AT = { sub: [dA('A'), 'T'] }, AB = { sub: [dA('A'), 'B'] };
  // Si en un mismo momento o ejercicio salen dos áreas distintas, solo una va en carmín (la que se pide): la otra, en
  // tinta (la prueba lo revisa).
  const AL0 = { sub: ['A', 'L'] }, AT0 = { sub: ['A', 'T'] };
  // El rótulo del radio de la base, debajo de la elipse (no pegado a la raya discontinua del radio).
  const rotRadio = (texto, R, y0, dx = 0, color = 'o') => ({ x: dx + R * 0.5, y: y0, z: R * 0.87 + 0.75, texto, color });
  const g1 = { sub: ['g', '1'] }, g2 = { sub: ['g', '2'] };
  const Y = '   y   ', FL = '   →   ', SEP = ';   ';
  // Una relación que no se parte en dos líneas: sus espacios pasan a espacios duros (U+00A0); los separadores no.
  // junto: los espacios sueltos de una cuenta pasan a no separables; entre un trozo de texto y una ficha (que el navegador
  // podría partir) va un «unidor de palabras» (U+2060), para que «R = ⏎ 5 cm» no se parta. Y, FL y SEP siguen partibles.
  const WJ = '\u2060';
  const juntoUno = x => (typeof x === 'string' ? (x === Y || x === FL || x === SEP ? x : x.replace(/(?<! ) (?! )/g, '\u00a0')) : Array.isArray(x) ? junto(x) : x && x.t ? Object.assign({}, x, { t: juntoUno(x.t) }) : x);
  const libre = x => x === Y || x === FL || x === SEP;
  const junto = x => {
    if (!Array.isArray(x)) return juntoUno(x);
    const out = x.map(juntoUno);
    for (let k = 0; k < out.length; k++) {
      if (typeof out[k] !== 'string' || libre(x[k])) continue;
      if (k + 1 < out.length && typeof out[k + 1] === 'object' && out[k + 1] !== null) out[k] += WJ;
      if (k > 0 && typeof out[k - 1] === 'object' && out[k - 1] !== null) out[k] = WJ + out[k];
    }
    return out;
  };
  const nb = t => t.replace(/ /g, '\u00a0');
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  // Las opciones: la correcta y los errores que dan un valor distinto; siempre 4 si se puede. Un distractor a menos del
  // 2 % de la correcta, repetido o no positivo se deja fuera.
  // Devuelve todas las alternativas válidas (con su valor en _v); conCuatro elige después las tres que van.
  function ops(correcta, distractores, fmt = x => pi(x), n = Infinity) {
    const cv = typeof correcta === 'object' ? correcta : { valor: correcta, texto: fmt(correcta) };
    const vistos = new Set([cv.texto]);
    const out = [{ id: 'c', texto: cv.texto, correcta: true, _v: cv.valor }];
    for (const d of distractores) {
      if (d.valor !== undefined && cv.valor !== undefined) {
        if (!Number.isFinite(d.valor) || d.valor <= 0) continue;
        if (Math.abs(d.valor - cv.valor) < 0.02 * Math.abs(cv.valor)) continue;
      }
      const txt = d.texto || fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      out.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera, _v: d.valor });
    }
    return out.slice(0, n);
  }
  // Tres distractores elegidos para que la correcta no se adivine por tamaño (auditoría, 23 dic): se sortea cuántos quedan
  // por debajo de la correcta, con pesos 15 %, 35 %, 35 % y 15 % (la mayor o la menor, menos a menudo que en medio, y
  // ninguna posición por encima del 35 % o 40 % en la idea), entre los repartos que el caso permite.
  const PESOS_RANGO = [0.15, 0.35, 0.35, 0.15];
  function elegirTres(opciones, r) {
    const [c, ...ds] = opciones, sin = o => { const x = Object.assign({}, o); delete x._v; return x; };
    if (!Number.isFinite(c._v) || ds.some(d => !Number.isFinite(d._v))) return [c, ...ds.slice(0, 3)].map(sin);
    const bajo = ds.filter(d => d._v < c._v), alto = ds.filter(d => d._v > c._v);
    const posibles = [0, 1, 2, 3].filter(t => bajo.length >= t && alto.length >= 3 - t);
    let x = r() * posibles.reduce((a, t) => a + PESOS_RANGO[t], 0), t = posibles[posibles.length - 1];
    for (const k of posibles) { x -= PESOS_RANGO[k]; if (x < 0) { t = k; break; } }
    const tomar = (l, m) => { const q = l.slice(), out = []; while (out.length < m) out.push(q.splice(r.ent(0, q.length - 1), 1)[0]); return out; };
    const elegidos = new Set([...tomar(bajo, t), ...tomar(alto, 3 - t)]);
    return [c, ...ds.filter(d => elegidos.has(d))].map(sin);
  }
  // «Ahora tú» no repite un ejemplo de su idea ni la predicción: firma de números y pregunta.
  const firmaDe = t => { const q = Kit.plano(t); return `${(q.match(/\d+(?:,\d+)?/g) || []).join(' ')}|${((q.match(/¿[^?]*\?/g) || []).pop() || '').replace(/\d+(?:,\d+)?/g, '#')}`; };
  const firmasDe = (ejs, mas = []) => new Set(ejs.map(e => firmaDe(e.enunciado)).concat(mas.map(firmaDe)));
  function conCuatro(caso, r, vetadas) {
    for (let i = 0; i < 400; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && !(vetadas && vetadas.has(firmaDe(c.pregunta)))) return Object.assign(c, { opciones: elegirTres(c.opciones, r) }); }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  const pt = (id, p, o = {}) => Object.assign({ id, x: p[0], y: p[1], z: p[2] }, o);

  // ---------- 3D: proyección y siluetas (eje vertical, sin giro) ----------
  const ALZA = 20, TD = { giro: 0, alza: ALZA };
  const enPantalla = (datos, p) => G.aPantalla(datos, p);
  const sobre = (datos, A, B, p) => G.sobreRecta(datos, A, B, p);
  const alPlano = (datos, p) => G.aPlano(datos, p);
  const circ = (y, r, de = 0, a = 360, n = 48) => Array.from({ length: n + 1 }, (_, k) => { const t = U.rad(de + (a - de) * k / n); return [r * Math.cos(t), y, r * Math.sin(t)]; });
  // Parámetro t del punto de tangencia de la silueta de un cono de punta a altura ya sobre la base (y0, r).
  const tangente = (y0, ya, r) => { const s = Math.sin(U.rad(ALZA)), c = Math.cos(U.rad(ALZA)); return Math.asin(Math.max(-1, Math.min(1, r * s / ((y0 - ya) * c)))); };
  const enT = (y, r, t) => [r * Math.cos(t), y, r * Math.sin(t)];
  // Escala de una figura: el mayor de (ancho, alto) del sólido entra en «lugar» unidades del lienzo.
  const escalaDe = (ancho, alto, lugar = 3.6) => lugar / Math.max(ancho, alto * 1.05);
  // La altura de un cono o un tronco, rotulada en una cota turquesa por fuera del sólido, a su izquierda (adentro, el
  // borde inclinado cruzaba el rótulo: lector en frío, 23 dic).
  function cotaAltura(d, p, x, y0, y1, texto) {
    d.puntos.push(pt(p + 'Ha', [x, y0, 0], { sinPunto: true }), pt(p + 'Hb', [x, y1, 0], { sinPunto: true }));
    d.segmentos.push({ de: p + 'Ha', a: p + 'Hb', color: 'i', grosor: 'variable', texto, lado: 1 });
  }

  // ======================= Idea 1: cilindro y tronco de cilindro =======================
  // Cambia: la altura de la lata · Permanece: el radio, 4 cm · Progresa: etiqueta y capacidad · Se reserva: el doble de
  // radio (el juego nunca cambia el radio) · Debe verse: la etiqueta abierta es un rectángulo y lo que cabe es base por altura.
  // La lata o el cilindro, a escala de sus medidas (k: unidades del lienzo por cm). o.r, o.h: rótulos del radio y de la
  // altura (o nada); o.etiqueta: la banda de papel; o.tapa: el aro de la tapa; o.k: escala fija (el juego);
  // o.dx: corrimiento a la derecha; o.pre: prefijo de los ids (dos sólidos en una figura); o.base: pinta la base.
  function cilPartes(r, h, o = {}) {
    const k = o.k || escalaDe(2 * r, h), R = r * k, H = h * k, dx = o.dx || 0, y0 = o.y0 ?? -H / 2, y1 = y0 + H, p = o.pre || '';
    const mov = q => [q[0] + dx, q[1], q[2]], c = (y, rr) => circ(y, rr).map(mov);
    const d = { puntos: [], curvas: [], regiones: [], segmentos: [], rotulos: [] };
    d.puntos.push(pt(p + 'O', mov([0, y0, 0]), { sinPunto: true }), pt(p + 'Ra', mov([R, y0, 0]), { sinPunto: true }), pt(p + 'L0', mov([-R, y0, 0]), { sinPunto: true }),
      pt(p + 'L1', mov([-R, y1, 0]), { sinPunto: true }), pt(p + 'D0', mov([R, y0, 0]), { sinPunto: true }), pt(p + 'D1', mov([R, y1, 0]), { sinPunto: true }));
    if (o.base) d.regiones.push({ puntos: c(y0, R), color: 'o', opacidad: 0.14, sinBorde: true, desde: o.baseDesde, hasta: o.baseHasta });
    if (o.etiqueta) {
      const a = y0 + 0.16 * H, b = y1 - 0.16 * H, fr = [...circ(a, R, 180, 360, 24), ...circ(b, R, 360, 180, 24)].map(mov);
      d.regiones.push({ puntos: fr, color: 'h', opacidad: 0.2, sinBorde: true });
      d.curvas.push({ puntos: circ(a, R, 180, 360, 24).map(mov), color: 'h' }, { puntos: circ(b, R, 180, 360, 24).map(mov), color: 'h' });
    }
    d.curvas.push({ puntos: c(y0, R), atras: true }, { puntos: c(y1, R) });
    if (o.tapa) d.curvas.push({ puntos: c(y1, R * 0.84), grosor: 'fino' });
    // o.hIzq: la altura va en el borde izquierdo (cuando a la derecha hay otro sólido).
    const [hd, hn] = o.hIzq ? ['D', 'L'] : ['L', 'D'];
    d.segmentos.push({ de: p + hd + '0', a: p + hd + '1', grosor: 'contorno' },
      { de: p + hn + '0', a: p + hn + '1', color: o.h !== undefined ? 'i' : undefined, grosor: o.h !== undefined ? 'variable' : 'contorno', texto: o.h || undefined });
    if (o.r !== undefined) { d.segmentos.push({ de: p + 'O', a: p + 'Ra', color: 'o', discontinua: true }); if (o.r) d.rotulos.push(rotRadio(o.r, R, y0, dx)); }
    return d;
  }
  // La etiqueta abierta: un rectángulo de 2πr por h en el plano de la pantalla, a la derecha del cilindro (misma escala).
  function etiquetaAbierta(r, h, k, dx, o = {}) {
    const w = 2 * Math.PI * r * k, H = h * k, y0 = o.y0 ?? -H / 2, x0 = dx;
    return { puntos: [pt('E0', [x0, y0, 0], { sinPunto: true }), pt('E1', [x0 + w, y0, 0], { sinPunto: true }), pt('E2', [x0 + w, y0 + H, 0], { sinPunto: true }), pt('E3', [x0, y0 + H, 0], { sinPunto: true })],
      regiones: [{ puntos: [[x0, y0, 0], [x0 + w, y0, 0], [x0 + w, y0 + H, 0], [x0, y0 + H, 0]], color: 'h', opacidad: 0.2, sinBorde: true, desde: o.desde }],
      segmentos: [{ de: 'E0', a: 'E1', texto: o.largo, lado: 1, desde: o.desde }, { de: 'E1', a: 'E2', color: 'i', grosor: 'variable', texto: o.alto, desde: o.desde },
        { de: 'E2', a: 'E3', desde: o.desde }, { de: 'E3', a: 'E0', desde: o.desde }] };
  }
  // Un tramo de una figura de «Mira»: sus elementos se ven de los pasos de a hasta, con los ids con prefijo.
  function tramo(d, pre, de, hasta) {
    const out = {};
    for (const k of ['puntos', 'curvas', 'regiones', 'segmentos', 'rotulos']) out[k] = (d[k] || []).map(e => Object.assign({}, e, e.id ? { id: pre + e.id } : {}, e.de ? { de: pre + e.de, a: pre + e.a } : {}, { desde: de, hasta }));
    return out;
  }
  const junta = (...ps) => ps.reduce((a, b) => { for (const k of Object.keys(b)) a[k] = (a[k] || []).concat(b[k]); return a; }, {});
  function cilFig(r, h, alt, o = {}) {
    const k = o.k || escalaDe(2 * r, h);
    return Object.assign({ alt, tresD: TD, vista: o.vista || { x: [-2.4, 2.4], y: [-2.2, 2.2] } }, cilPartes(r, h, Object.assign({}, o, { k })));
  }
  // Tronco de cilindro de radio r, generatriz menor g1 (a la izquierda) y mayor g2 (a la derecha); o.m: el eje con la
  // altura promedio (rótulo o.m); o.r, o.g1, o.g2: rótulos.
  // o.k, o.dx, o.pre: escala, corrimiento e ids, para ponerlo junto a otras piezas (la regla de la idea 1).
  function tronCilFig(r, ga, gb, alt, o = {}) {
    const k = o.k || escalaDe(2 * r, gb), R = r * k, y0 = o.y0 ?? -gb * k / 2, gm = (ga + gb) / 2 * k, dg = (gb - ga) / 2 * k, dx = o.dx || 0, p = o.pre || '';
    const mov = q => [q[0] + dx, q[1], q[2]];
    const top = Array.from({ length: 49 }, (_, i) => { const t = 2 * Math.PI * i / 48; return mov([R * Math.cos(t), y0 + gm + dg * Math.cos(t), R * Math.sin(t)]); });
    const d = { alt, tresD: TD, vista: { x: [-2.4, 2.4], y: [-2.2, 2.2] },
      puntos: [pt(p + 'O', mov([0, y0, 0]), { sinPunto: true }), pt(p + 'Ra', mov([R, y0, 0]), { sinPunto: true }), pt(p + 'L0', mov([-R, y0, 0]), { sinPunto: true }), pt(p + 'L1', mov([-R, y0 + ga * k, 0]), { sinPunto: true }),
        pt(p + 'D0', mov([R, y0, 0]), { sinPunto: true }), pt(p + 'D1', mov([R, y0 + gb * k, 0]), { sinPunto: true }), pt(p + 'M1', mov([0, y0 + gm, 0]), { sinPunto: true })],
      curvas: [{ puntos: circ(y0, R).map(mov), atras: true }, { puntos: top }],
      regiones: [{ puntos: circ(y0, R).map(mov), color: 'o', opacidad: 0.1, sinBorde: true }],
      segmentos: [{ de: p + 'L0', a: p + 'L1', grosor: 'variable', texto: o.g1, lado: o.ladoG1 ?? 1 }, { de: p + 'D0', a: p + 'D1', grosor: 'variable', texto: o.g2 }],
      rotulos: [] };
    if (o.r !== undefined) { d.segmentos.push({ de: p + 'O', a: p + 'Ra', color: 'o', discontinua: true }); if (o.r) d.rotulos.push(rotRadio(o.r, R, y0, dx)); }
    if (o.m !== undefined) d.segmentos.push({ de: p + 'O', a: p + 'M1', color: 'i', discontinua: true, texto: o.m || undefined, desde: o.mDesde });
    return d;
  }

  const D_AL = ['Área lateral del cilindro: ', AL, ' = 2π', dO('r'), dI('h'), '.'];
  const D_AB = ['Área de una base: π', { sup: [dO('r'), '2'] }, '.'];
  const D_AT = ['Área total del cilindro cerrado: ', AT, ' = 2π', dO('r'), dI('h'), ' + 2π', { sup: [dO('r'), '2'] }, '.'];
  const D_V = ['Volumen del cilindro: ', dF('V'), ' = π', { sup: [dO('r'), '2'] }, dI('h'), '.'];
  const D_TC = ['Volumen del tronco de cilindro: ', dF('V'), ' = π', { sup: [dO('r'), '2'] }, ' · ', { frac: [[g1, ' + ', g2], '2'] }, '.'];
  const D_LITRO = '1 litro = 1000 cm³ y 1 m³ = 1000 litros.';
  const D_PI = 'π ≈ 3,14.';

  // Ejemplos de la idea 1. Cuentas rehechas en solidos-de-revolucion.test.js con las fórmulas escritas aparte.
  const EJ1 = [
    { nivel: 1, titulo: 'Lo que cabe en una lata',
      figura: fig(cilFig(5, 12, 'Una lata de 5 cm de radio y 12 cm de alto.', { r: '5 cm', h: '12 cm', tapa: true })),
      enunciado: 'Una lata de conserva tiene forma de cilindro de 5 cm de radio y 12 cm de alto. ¿Qué volumen le cabe?',
      datos: [D_V],
      solucion: [{ texto: 'Lo que cabe es el área de la base por la altura:', ecuacion: junto([dF('V'), ' = π · ', dO('5'), '² · ', dI('12'), ' = ', dF('300π cm³')]) }],
      respuesta: [dF('300π cm³'), ', unos 942 cm³'] },
    { nivel: 1, titulo: 'La etiqueta de papel',
      figura: fig(cilFig(4, 10, 'Una lata de 4 cm de radio y 10 cm de alto con su etiqueta de papel, que cubre la pared de abajo arriba.', { r: '4 cm', h: '10 cm', etiqueta: true })),
      enunciado: 'La etiqueta de una lata cubre toda su pared, de abajo arriba. La lata mide 4 cm de radio y 10 cm de alto. ¿Cuánto papel tiene la etiqueta?',
      datos: [D_AL],
      solucion: [{ texto: 'La etiqueta abierta es un rectángulo: su largo es el borde de la base, 2π · 4 = 8π cm, y su ancho es la altura.', ecuacion: junto([AL, ' = 8π · ', dI('10'), ' = ', dA('80π cm²')]) }],
      respuesta: [dA('80π cm²'), ', unos 251 cm²'] },
    { nivel: 1, titulo: 'Con el diámetro',
      enunciado: 'Un tarro cilíndrico mide 10 cm de diámetro y 8 cm de alto. ¿Qué volumen le cabe?',
      datos: [D_V, 'El radio es la mitad del diámetro.'],
      solucion: [{ texto: 'La fórmula pide el radio, no el diámetro: r = 10 ÷ 2 = 5 cm.' },
        { texto: 'Ahora sí:', ecuacion: junto([dF('V'), ' = π · ', dO('5'), '² · ', dI('8'), ' = ', dF('200π cm³')]) },
        { texto: 'Con el diámetro en lugar del radio saldría 800π cm³, cuatro veces más.' }],
      respuesta: [dF('200π cm³')] },
    { nivel: 1, titulo: 'Las dos tapas',
      enunciado: 'Una lata cerrada tiene 3 cm de radio. ¿Cuánta lámina llevan, juntas, su tapa y su fondo?',
      datos: [D_AB],
      solucion: [{ texto: 'La tapa y el fondo son dos círculos iguales de radio 3 cm:', ecuacion: junto(['2 · π · ', dO('3'), '² = 2 · 9π = ', dA('18π cm²')]) }],
      respuesta: [dA('18π cm²')] },
    { nivel: 1, titulo: 'Un tronco de cilindro',
      figura: fig(tronCilFig(2, 5, 9, 'Un cilindro de 2 cm de radio cortado en diagonal: su generatriz menor mide 5 cm y la mayor, 9 cm.', { r: '2 cm', g1: '5 cm', g2: '9 cm' })),
      enunciado: 'Un cilindro de 2 cm de radio se corta con un plano inclinado que no toca la base. La generatriz menor mide 5 cm y la mayor, 9 cm. ¿Qué volumen tiene?',
      datos: [D_TC],
      solucion: [{ texto: 'La altura que vale es el promedio de las dos generatrices:', ecuacion: junto([{ frac: ['5 + 9', '2'] }, ' = 7 cm']) },
        { texto: 'Base por esa altura:', ecuacion: junto([dF('V'), ' = π · ', dO('2'), '² · 7 = ', dF('28π cm³')]) }],
      respuesta: [dF('28π cm³')] },
    { nivel: 2, titulo: 'La lata cerrada',
      enunciado: 'Una lata cerrada mide 3 cm de radio y 10 cm de alto. ¿Cuánta lámina se usó para hacerla, con su tapa y su fondo?',
      datos: [D_AT],
      solucion: [{ texto: 'La pared:', ecuacion: junto([AL0, ' = 2π · ', dO('3'), ' · ', dI('10'), ' = 60π cm²']) },
        { texto: 'Las dos bases:', ecuacion: junto(['2π · ', dO('3'), '² = 18π cm²']) },
        { texto: 'Se suman:', ecuacion: junto([AT, ' = 60π + 18π = ', dA('78π cm²')]) }],
      respuesta: [dA('78π cm²')] },
    { nivel: 2, titulo: 'Litros de un balde',
      enunciado: 'Un balde cilíndrico mide 15 cm de radio y 40 cm de alto. ¿Cuántos litros le caben?',
      datos: [D_V, D_LITRO, D_PI],
      solucion: [{ texto: 'Primero el volumen en centímetros cúbicos:', ecuacion: junto([dF('V'), ' = π · ', dO('15'), '² · ', dI('40'), ' = 9000π cm³']) },
        { texto: 'Con π ≈ 3,14 son unos 28 260 cm³. Cada litro son 1000 cm³:', ecuacion: junto(['28 260 ÷ 1000 = ', dF('28,26 litros')]) }],
      respuesta: [dF('unos 28,3 litros')] },
    { nivel: 2, titulo: 'La altura de un tanque',
      enunciado: 'Un tanque cilíndrico de 2 m de radio guarda 36π m³ de agua cuando está lleno. ¿Qué altura tiene?',
      datos: [D_V],
      solucion: [{ texto: 'El área de la base es π · 2² = 4π m². El volumen es esa área por la altura:', ecuacion: junto(['4π · ', dI('h'), ' = 36π', FL, dI('h'), ' = 9 m']) }],
      respuesta: [dI('9 m')] },
    { nivel: 2, titulo: 'De la etiqueta al volumen',
      enunciado: 'La etiqueta de una lata de 10 cm de alto cubre toda su pared y tiene 60π cm² de papel. ¿Qué volumen le cabe a la lata?',
      datos: [D_AL, D_V],
      solucion: [{ texto: 'De la etiqueta sale el radio:', ecuacion: junto(['2π · ', dO('r'), ' · 10 = 60π', FL, dO('r'), ' = 3 cm']) },
        { texto: 'Con el radio, el volumen:', ecuacion: junto([dF('V'), ' = π · ', dO('3'), '² · ', dI('10'), ' = ', dF('90π cm³')]) }],
      respuesta: [dF('90π cm³')] },
    { nivel: 2, titulo: 'El tacho cortado',
      figura: fig(tronCilFig(20, 50, 70, 'Un tacho de 40 cm de diámetro con la boca cortada en diagonal: su pared mide 50 cm por un lado y 70 cm por el otro.', { g1: '50 cm', g2: '70 cm' })),
      enunciado: 'Un tacho mide 40 cm de diámetro y su boca está cortada en diagonal: su pared mide 50 cm por el lado más corto y 70 cm por el más largo. ¿Qué volumen le cabe?',
      datos: [D_TC],
      solucion: [{ texto: 'El radio es 40 ÷ 2 = 20 cm, y la altura promedio, (50 + 70) ÷ 2 = 60 cm.' },
        { texto: 'Base por la altura promedio:', ecuacion: junto([dF('V'), ' = π · ', dO('20'), '² · 60 = ', dF('24 000π cm³')]) }],
      respuesta: [dF('24 000π cm³'), ', unos 75 litros'] },
    { nivel: 3, titulo: 'Más ancho y más bajo',
      enunciado: 'Un cilindro tiene el doble de radio que otro y la mitad de su altura. ¿Cuántas veces cabe más en el primero?',
      datos: [D_V],
      alternativas: ['La mitad', 'Igual', 'El doble', 'El cuádruple', 'Ocho veces'],
      solucion: [{ texto: 'Con el doble de radio, la base es 2² = 4 veces mayor; con la mitad de altura, se toma la mitad:', ecuacion: junto(['4 · ', { frac: ['1', '2'] }, ' = 2']) },
        { texto: '«Igual» cree que el doble y la mitad se anulan; el cuádruple olvida la altura; ocho veces eleva al cubo; la mitad toma solo la altura.' }],
      respuesta: [dF('el doble')] },
    { nivel: 3, titulo: 'Desde el área lateral',
      figura: fig(tronCilFig(3, 5, 11, 'Un tronco de cilindro de 3 cm de radio; sus generatrices no se conocen.', { r: '3 cm', g1: '?', g2: '?' })),
      enunciado: 'Un tronco de cilindro de 3 cm de radio tiene 48π cm² de área lateral. ¿Cuál es su volumen?',
      datos: [['Área lateral del tronco de cilindro: ', AL, ' = 2π', dO('r'), ' · ', { frac: [[g1, ' + ', g2], '2'] }, '.'], D_TC],
      alternativas: ['48π cm³', '72π cm³', '144π cm³', '36π cm³', '24π cm³'],
      solucion: [{ texto: 'No hace falta cada generatriz: basta su promedio, que sale del área lateral:', ecuacion: junto(['2π · ', dO('3'), ' · promedio = 48π', FL, 'promedio = 8 cm']) },
        { texto: 'Base por ese promedio:', ecuacion: junto([dF('V'), ' = π · ', dO('3'), '² · 8 = ', dF('72π cm³')]) },
        { texto: '48π cm³ copia el número del área. Con 8 cm como suma de las generatrices, el promedio sería 4 y saldría 36π cm³; si se usa la suma, 16 cm, sin dividir entre 2, sale 144π cm³. Sin elevar el radio al cuadrado, π · 3 · 8 = 24π cm³.' }],
      respuesta: [dF('72π cm³')] },
    { nivel: 3, titulo: 'El agua que sube',
      enunciado: 'En un vaso cilíndrico de 5 cm de radio, con agua, se hunde por completo un cubo de 5 cm de arista y no se derrama nada. ¿Cuánto sube el agua?',
      datos: [D_V, 'Volumen del cubo de arista a: a³.'],
      alternativas: ['1/π cm', '5 cm', '25/π cm', '5/π cm'],
      solucion: [{ texto: 'El agua sube lo que ocupa el cubo de 5 cm de arista, que tiene 125 cm³. Ese volumen es un cilindro de agua de radio 5 cm, y su altura h es lo que sube:', ecuacion: junto(['π · ', dO('5'), '² · ', dI('h'), ' = 125', FL, dI('h'), ' = ', { frac: ['125', '25π'] }, ' = ', dF('5/π cm')]) },
        { texto: '5 cm olvida el π de la base; 25/π cm divide entre π · 5 y no entre π · 5²; 1/π cm divide entre π · 5³.' }],
      respuesta: [dF('5/π cm'), ', unos 1,6 cm'] },
    { nivel: 3, titulo: 'La etiqueta abierta',
      enunciado: 'La etiqueta de una lata, abierta, es un rectángulo de 16π cm de largo y 10 cm de ancho, y cubre toda la pared. ¿Qué volumen le cabe a la lata?',
      datos: [D_AL, D_V],
      alternativas: ['160π cm³', '2560π cm³', '80π cm³', '640π cm³'],
      solucion: [{ texto: 'El largo de la etiqueta da la vuelta a la base: es 2πr.', ecuacion: junto(['2π', dO('r'), ' = 16π', FL, dO('r'), ' = 8 cm']) },
        { texto: 'El ancho es la altura:', ecuacion: junto([dF('V'), ' = π · ', dO('8'), '² · ', dI('10'), ' = ', dF('640π cm³')]) },
        { texto: '2560π cm³ usa 16 cm como radio, sin dividir entre 2π; 160π cm³ usa 4 cm, la mitad del radio; 80π cm³ no eleva el radio al cuadrado: π · 8 · 10.' }],
      respuesta: [dF('640π cm³')] },
    { nivel: 3, titulo: 'La pared de un tubo',
      enunciado: 'Un tubo de concreto mide 20 cm de largo; por fuera tiene 5 cm de radio y por dentro, 4 cm. ¿Cuánto concreto tiene?',
      datos: [D_V],
      alternativas: ['180π cm³', '20π cm³', '500π cm³', '320π cm³', '820π cm³'],
      solucion: [{ texto: 'El concreto es el cilindro de afuera menos el hueco de adentro:', ecuacion: junto(['π · ', dO('5'), '² · 20 − π · ', dO('4'), '² · 20 = 500π − 320π = ', dF('180π cm³')]) },
        { texto: '500π y 320π cm³ son cada cilindro solo; 20π cm³ resta los radios antes de elevar: π · 1² · 20; 820π cm³ suma los dos cilindros en lugar de restarlos.' }],
      respuesta: [dF('180π cm³')] },
  ];

  // «Ahora tú» de la idea 1. Tipos: la cuenta básica (radio o diámetro), cuánto cambia si cambian r y h, el tronco,
  // el camino de vuelta (de lo que cabe a la altura o de la etiqueta al volumen) y los litros.
  const OBJ1 = ['Una lata', 'Un tarro', 'Un vaso', 'Una olla', 'Un tacho'];
  function casoBasico1(r) {
    const rr = r.ent(2, 9), h = r.ent(3, 15), diam = r() < 0.4, pide = r.de(['AL', 'AT', 'V']), obj = r.de(OBJ1);
    const dato = diam ? `${2 * rr} cm de diámetro` : `${rr} cm de radio`;
    const val = { AL: 2 * rr * h, AT: 2 * rr * h + 2 * rr * rr, V: rr * rr * h }[pide], u = pide === 'V' ? 'cm³' : 'cm²';
    const nom = { AL: 'cuánta lámina tiene su pared (su área lateral)', AT: 'cuánta lámina tiene en total, con tapa y fondo', V: 'qué volumen le cabe' }[pide];
    const malos = [];
    if (diam) malos.push({ id: 'diam', valor: { AL: 4 * rr * h, AT: 4 * rr * h + 8 * rr * rr, V: 4 * rr * rr * h }[pide], error: 'G-RAD', siFuera: `Usaste bien la fórmula, pero con el diámetro, ${2 * rr} cm, donde va el radio, ${rr} cm. Así sale ${pi({ AL: 4 * rr * h, AT: 4 * rr * h + 8 * rr * rr, V: 4 * rr * rr * h }[pide])} ${u}.` });
    if (pide === 'V') malos.push({ id: 'area', valor: 2 * rr * h, error: 'GE14', siFuera: `Tomaste bien el radio y la altura, pero calculaste la pared: 2π · ${rr} · ${h} = ${pi(2 * rr * h)} cm². Lo que cabe es base por altura.` },
      { id: 'sincuad', valor: rr * h, error: 'GE19', siFuera: `El radio va al cuadrado en la base: π · ${rr}², no π · ${rr}. Sin elevar sale ${pi(rr * h)}.` },
      { id: 'tercio', valor: rr * rr * h / 3, error: 'GE20', siFuera: `La base y la altura están bien, pero no se divide entre 3: eso es para una punta. Así sale ${pi(rr * rr * h / 3)}.` });
    if (pide === 'AL') malos.push({ id: 'vol', valor: rr * rr * h, error: 'GE14', siFuera: `Tomaste bien el radio y la altura, pero calculaste lo que cabe, π · ${rr}² · ${h} = ${pi(rr * rr * h)} cm³. La pared es 2πrh.` },
      { id: 'sin2', valor: rr * h, error: 'GE19', siFuera: `El largo de la pared abierta es todo el borde de la base, 2πr. Con πr sale ${pi(rr * h)} cm².` },
      { id: 'total', valor: 2 * rr * h + 2 * rr * rr, error: 'GE-REV2', siFuera: `La pared, ${pi(2 * rr * h)}, está bien, pero le sumaste las dos bases: ese es el total, ${pi(2 * rr * h + 2 * rr * rr)} cm².` });
    if (pide === 'AT') malos.push({ id: 'una', valor: 2 * rr * h + rr * rr, error: 'GE-REV2', siFuera: `Sumaste bien la pared y una base, pero la lata cerrada tiene dos: tapa y fondo. Con una sale ${pi(2 * rr * h + rr * rr)}.` },
      { id: 'lat', valor: 2 * rr * h, error: 'GE-REV2', siFuera: `La pared, ${pi(2 * rr * h)} cm², está bien, pero faltan la tapa y el fondo.` },
      { id: 'vol', valor: rr * rr * h, error: 'GE14', siFuera: `Ese es lo que cabe, π · ${rr}² · ${h} = ${pi(rr * rr * h)} cm³, no la lámina.` });
    return { pregunta: `${obj} cilíndric${obj.startsWith('Una') ? 'a' : 'o'}${pide === 'AT' ? ' cerrad' + (obj.startsWith('Una') ? 'a' : 'o') : ''} mide ${dato} y ${h} cm de alto. ¿${nom[0].toUpperCase()}${nom.slice(1)}?`,
      datos: [pide === 'V' ? D_V : pide === 'AL' ? D_AL : D_AT].concat(diam ? ['El radio es la mitad del diámetro.'] : []),
      opciones: ops({ valor: val, texto: `${pi(val)} ${u}` }, malos, x => `${pi(x)} ${u}`),
      solucion: { texto: diam ? `Con el radio, ${rr} cm:` : 'Con r y h:', ecuacion: junto([pide === 'V' ? dF('V') : pide === 'AL' ? AL : AT, ' = ', pide === 'V' ? `π · ${rr}² · ${h}` : pide === 'AL' ? `2π · ${rr} · ${h}` : `2π · ${rr} · ${h} + 2π · ${rr}²`, ' = ', (pide === 'V' ? dF : dA)(`${pi(val)} ${u}`)]) } };
  }
  const VECES = { 0.5: 'la mitad', 1: 'lo mismo', 2: 'el doble', 3: 'el triple', 4: 'el cuádruple' };
  const veces = x => VECES[x] || `${f(x)} veces`;
  function casoFactor1(r) {
    const kr = r.de([2, 3]), kh = r.de([1, 2, 0.5]), x = kr * kr * kh;
    const dh = kh === 1 ? 'la misma altura' : kh === 2 ? 'el doble de altura' : 'la mitad de altura';
    return { pregunta: `Un cilindro tiene ${kr === 2 ? 'el doble' : 'el triple'} de radio que otro y ${dh}. ¿Cuántas veces le cabe al primero lo que le cabe al segundo?`,
      datos: [D_V],
      opciones: ops({ valor: x, texto: veces(x) }, [
        { id: 'lin', valor: kr * kh, texto: veces(kr * kh), error: 'G-LIN', siFuera: `Tomaste bien la altura, pero el radio va al cuadrado en la base: ${kr} veces el radio da ${kr * kr} veces la base. Sin elevar sale ${veces(kr * kh)}.` },
        { id: 'cubo', valor: kr ** 3 * kh, texto: veces(kr ** 3 * kh), error: 'G-TOD', siFuera: `El radio va al cuadrado, no al cubo: ${kr}² = ${kr * kr}. Con el cubo sale ${veces(kr ** 3 * kh)}.` },
        { id: 'solo', valor: kr * kr, texto: veces(kr * kr), error: 'G-CONST', siFuera: `La base sí crece ${kr * kr} veces, pero la altura también cambió y multiplica.` },
        { id: 'sum', valor: kr + kh, texto: veces(kr + kh), error: 'G-LIN', siFuera: 'Los cambios no se suman: la base y la altura se multiplican.' },
      ], veces),
      solucion: { texto: `La base cambia ${kr}² = ${kr * kr} veces y la altura, ${f(kh)}:`, ecuacion: junto([`${kr * kr} · ${f(kh)} = `, dF(veces(x))]) } };
  }
  function casoTronco1(r) {
    const rr = r.ent(2, 8), ga = r.ent(3, 9), gb = ga + 2 * r.ent(1, 5), m = (ga + gb) / 2, V = rr * rr * m, obj = r.de(['Un tacho', 'Un tubo de PVC', 'Un poste de madera cortado en bisel']);
    return { pregunta: `${obj} es un tronco de cilindro: radio de ${rr} cm y generatrices de ${ga} cm y ${gb} cm. ¿Qué volumen tiene?`,
      datos: [D_TC],
      opciones: ops({ valor: V, texto: `${pi(V)} cm³` }, [
        { id: 'max', valor: rr * rr * gb, error: 'GE-REV1', siFuera: `Usaste bien la base, π · ${rr}², pero con la generatriz mayor: ese cilindro de ${pi(rr * rr * gb)} cm³ contiene al tronco.` },
        { id: 'min', valor: rr * rr * ga, error: 'GE-REV1', siFuera: `Con la generatriz menor sale ${pi(rr * rr * ga)} cm³: ese cilindro queda dentro del tronco. Va el promedio.` },
        { id: 'suma', valor: rr * rr * (ga + gb), error: 'GE-REV1', siFuera: `Sumaste las generatrices sin dividir entre 2: así sale ${pi(rr * rr * (ga + gb))} cm³, el doble.` },
        { id: 'resta', valor: rr * rr * (gb - ga), error: 'GE-REV1', siFuera: 'La altura que vale es el promedio de las generatrices, no su diferencia.' },
      ], x => `${pi(x)} cm³`),
      solucion: { texto: `Altura promedio, (${ga} + ${gb}) ÷ 2 = ${f(m)} cm:`, ecuacion: junto([dF('V'), ` = π · ${rr}² · ${f(m)} = `, dF(`${pi(V)} cm³`)]) } };
  }
  function casoVuelta1(r) {
    const rr = r.ent(2, 7), h = r.ent(4, 12);
    if (r() < 0.5) return { pregunta: `Un tanque cilíndrico de ${rr} m de radio guarda ${pi(rr * rr * h)} m³ de agua cuando está lleno. ¿Qué altura tiene?`,
      datos: [D_V],
      opciones: ops({ valor: h, texto: `${h} m` }, [
        { id: 'sinc', valor: rr * h, texto: `${rr * h} m`, error: 'GE19', siFuera: `Dividiste ${pi(rr * rr * h)} entre π · ${rr} y no entre π · ${rr}²: así queda ${rr * h} m.` },
        { id: 'diam', valor: h / 4, texto: `${f(h / 4)} m`, error: 'G-RAD', siFuera: `Tomaste como radio el doble, ${2 * rr} m: la base sale 4 veces mayor y la altura, ${f(h / 4)} m.` },
        { id: 'tri', valor: 3 * h, texto: `${3 * h} m`, error: 'GE20', siFuera: 'Usaste la fórmula con un tercio, que es para una punta. El cilindro no la lleva.' },
        { id: 'r', valor: rr * rr * h, texto: `${rr * rr * h} m`, error: 'GE19', siFuera: 'Quitaste el π, pero falta dividir entre el radio al cuadrado.' },
      ], x => `${f(x)} m`),
      solucion: { texto: `La base es π · ${rr}² = ${pi(rr * rr)} m²:`, ecuacion: junto([`${pi(rr * rr)} · `, dI('h'), ` = ${pi(rr * rr * h)}`, FL, dI('h'), ' = ', dI(`${h} m`)]) } };
    const AL0 = 2 * rr * h, V = rr * rr * h;
    return { pregunta: `La etiqueta de una lata de ${h} cm de alto cubre toda su pared y tiene ${pi(AL0)} cm² de papel. ¿Qué volumen le cabe?`,
      datos: [D_AL, D_V],
      opciones: ops({ valor: V, texto: `${pi(V)} cm³` }, [
        { id: 'diam', valor: 4 * V, error: 'G-RAD', siFuera: `Despejaste ${2 * rr} cm, el diámetro: falta el 2 de 2πrh. Con ese número sale ${pi(4 * V)} cm³.` },
        { id: 'al', valor: AL0, error: 'GE14', siFuera: `${pi(AL0)} es el papel de la etiqueta, un área. Lo que cabe es base por altura.` },
        { id: 'sinc', valor: rr * h, error: 'GE19', siFuera: `El radio, ${rr} cm, está bien, pero no lo elevaste al cuadrado: así sale ${pi(rr * h)} cm³.` },
        { id: 'mitad', valor: V / 4, error: 'G-RAD', siFuera: `Tomaste la mitad del radio, ${f(rr / 2)} cm: la base queda cuatro veces menor.` },
      ], x => `${pi(x)} cm³`),
      solucion: { texto: `De la etiqueta, 2π · r · ${h} = ${pi(AL0)}, sale r = ${rr} cm. Entonces:`, ecuacion: junto([dF('V'), ` = π · ${rr}² · ${h} = `, dF(`${pi(V)} cm³`)]) } };
  }
  function casoLitros1(r) {
    // Medidas que dan litros con dos decimales exactos usando π ≈ 3,14.
    const rr = r.de([10, 20, 15, 25, 30]), h = r.de([20, 40, 50, 60, 80]), cc = 3.14 * rr * rr * h, L = cc / 1000;
    return { pregunta: `Un balde cilíndrico mide ${rr} cm de radio y ${h} cm de alto. ¿Cuántos litros le caben, más o menos?`,
      datos: [D_V, D_LITRO, D_PI],
      opciones: ops({ valor: L, texto: `${f(L)} L` }, [
        { id: 'cc', valor: cc / 100, texto: `${f(cc / 100)} L`, error: 'G-UNI', siFuera: `El volumen, ${f(cc)} cm³, está bien, pero un litro son 1000 cm³, no 100. Así sale ${f(cc / 100)} L.` },
        { id: 'diam', valor: L / 4, texto: `${f(L / 4)} L`, error: 'G-RAD', siFuera: `Usaste la mitad del radio: la base queda cuatro veces menor y salen ${f(L / 4)} L.` },
        { id: 'sinc', valor: L / rr, texto: `${f(L / rr)} L`, error: 'GE19', siFuera: 'El radio va al cuadrado en la base: π · r², no π · r.' },
        { id: 'mil', valor: cc / 10000, texto: `${f(cc / 10000)} L`, error: 'G-UNI', siFuera: 'Dividiste entre 10 000: un litro son 1000 cm³.' },
      ], x => `${f(x)} L`),
      solucion: { texto: `El volumen es π · ${rr}² · ${h} ≈ ${f(cc)} cm³. En litros:`, ecuacion: junto([`${f(cc)} ÷ 1000 ≈ `, dF(`${f(L)} L`)]) } };
  }
  const PRED1 = 'Dos latas miden 10 cm de alto. La primera tiene 4 cm de radio, como la del juego; la otra, el doble de radio. ¿Cuántas veces le cabe a la otra la leche de la primera?';
  function resuelveCil(s) {
    const r = azar(s + 900);
    if (s % 2 === 0) {
      const rr = [3, 5, 6, 4, 7, 2][(s / 2) % 6], h = r.ent(6, 14), lat = 2 * rr * h, bas = 2 * rr * rr;
      return {
        enunciado: `Se fabrica una lata cerrada de ${2 * rr} cm de diámetro y ${h} cm de alto. ¿Cuánta lámina se necesita, sin contar desperdicios?`,
        datos: [D_AT, 'El radio es la mitad del diámetro.'],
        dibujo: fig(cilFig(rr, h, `Una lata cerrada de ${2 * rr} cm de diámetro y ${h} cm de alto.`, { r: `${rr} cm`, h: `${h} cm`, tapa: true })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la lámina: la superficie de toda la lata, con su pared, su tapa y su fondo. Es un área, no lo que cabe.' },
          { tipo: 'datos', texto: `El diámetro es ${2 * rr} cm, así que el radio mide ${rr} cm. La altura es ${h} cm.` },
          { tipo: 'regla', texto: 'La pared abierta es un rectángulo de 2πr por h; la tapa y el fondo son dos círculos de radio r.', ecuacion: junto([AT, ' = 2π', dO('r'), dI('h'), ' + 2π', { sup: [dO('r'), '2'] }]) },
          { tipo: 'cuentas', texto: 'La pared y las dos bases, y después se suman:', ecuacion: junto([`2π · ${rr} · ${h} = ${pi(lat)}`, Y, `2π · ${rr}² = ${pi(bas)}`, FL, AT, ' = ', dA(`${pi(lat + bas)} cm²`)]) },
          // La pared (2πrh) lleva más que las dos bases (2πr²) solo si la altura pasa del radio: se dice lo que toca en cada caso.
          { tipo: 'sentido', texto: `Son unos ${f((lat + bas) * Math.PI, 0)} cm². ${h > rr ? `La pared lleva más lámina que las dos bases juntas, porque la altura, ${h} cm, es mayor que el radio, ${rr} cm.` : h === rr ? 'La pared lleva tanta lámina como las dos bases juntas, porque la altura es igual al radio.' : `Las dos bases juntas llevan más lámina que la pared, porque el radio, ${rr} cm, es mayor que la altura, ${h} cm.`}` },
        ],
        respuesta: [dA(`${pi(lat + bas)} cm²`)],
      };
    }
    const rr = [3, 2, 5, 4, 6, 1][((s - 1) / 2) % 6], ga = r.ent(4, 8), gb = ga + 2 * r.ent(1, 4), m = (ga + gb) / 2;
    return {
      enunciado: `Un trozo de tronco de árbol, de ${2 * rr} dm de diámetro, se cortó en diagonal: su corteza mide ${ga} dm por un lado y ${gb} dm por el otro. ¿Qué volumen de madera tiene?`,
      datos: [D_TC, 'El radio es la mitad del diámetro.'],
      dibujo: fig(tronCilFig(rr, ga, gb, `Un tronco de ${2 * rr} dm de diámetro cortado en diagonal: ${ga} dm por un lado y ${gb} dm por el otro.`, { r: `${rr} dm`, g1: `${ga} dm`, g2: `${gb} dm` })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el volumen de un cilindro cortado en diagonal: un tronco de cilindro.' },
        { tipo: 'datos', texto: `El radio es ${rr} dm. Las generatrices, las rayas de la corteza más corta y más larga, miden ${ga} dm y ${gb} dm.` },
        { tipo: 'regla', texto: 'Lo que el corte le quita a un lado se lo pone al otro: el tronco tiene el volumen del cilindro de altura promedio.', ecuacion: junto([dF('V'), ' = π', { sup: [dO('r'), '2'] }, ' · ', { frac: [[g1, ' + ', g2], '2'] }]) },
        { tipo: 'cuentas', texto: 'Primero el promedio y después base por altura:', ecuacion: junto([`(${ga} + ${gb}) ÷ 2 = ${f(m)}`, FL, dF('V'), ` = π · ${rr}² · ${f(m)} = `, dF(`${pi(rr * rr * m)} dm³`)]) },
        { tipo: 'sentido', texto: `Queda entre el cilindro de ${ga} dm, ${pi(rr * rr * ga)} dm³, y el de ${gb} dm, ${pi(rr * rr * gb)} dm³: tiene sentido.` },
      ],
      respuesta: [dF(`${pi(rr * rr * m)} dm³`)],
    };
  }

  // En el mundo (idea 1). Fuente leída en la segunda auditoría (23 dic 2026): IS 1783 (Part 1): 2014, «Drums, Large,
  // Fixed Ends: Grade A Drums», Bureau of Indian Standards (archive.org/details/gov.in.is.1783.1.2014), hecha con ayuda
  // de la ISO 15750: tambores de acero de 200 L nominales, diámetro interior 571,5 mm, exterior 585 mm como máximo,
  // altura total 878 mm, capacidad bruta mínima 210 L. Antes citaba Wikipedia (218 L), que no se pudo abrir.
  const MUNDO_CIL = {
    hecho: 'El cilindro de 200 litros no se llena hasta arriba',
    parrafos: [
      'En muchas casas del Perú el agua se guarda en cilindros de 200 litros. Son tambores de acero que se fabrican según normas: una de ellas pide unos 58 cm de ancho y 88 cm de alto por fuera.',
      'Esa misma norma exige que, llenos hasta el borde, les quepan por lo menos 210 litros. Por eso un cilindro «de 200 litros» con sus 200 litros no queda lleno: arriba sobra un espacio de unos 10 litros o más.',
    ],
    figura: fig(cilFig(29, 88, 'Un cilindro para guardar agua, de unos 58 cm de ancho y 88 cm de alto.', { tapa: true, h: '88 cm' })),
    pregunta: {
      texto: 'En un cilindro de 25 cm de radio se echan 100 litros de agua. ¿Hasta qué altura llega, con π ≈ 3,14?',
      opciones: [
        { id: 'c', texto: 'Unos 51 cm', correcta: true },
        { id: 'diam', texto: 'Unos 13 cm', error: 'G-RAD', siFuera: 'Repartiste bien los 100 000 cm³ sobre la base, pero con el diámetro, 50 cm, como radio. La base queda cuatro veces mayor.' },
        { id: 'unidad', texto: 'Unos 5 cm', error: 'G-UNI', siFuera: 'La idea de dividir entre la base está bien, pero un litro son 1000 cm³: 100 litros son 100 000 cm³, no 10 000.' },
        { id: 'sincuad', texto: 'Unos 1274 cm', error: 'GE19', siFuera: 'Dividiste entre π · 25 y no entre π · 25²: el radio va al cuadrado en la base. Más de 12 metros no cabe en un cilindro.' },
      ],
      porque: 'La base mide 3,14 · 25² ≈ 1962,5 cm². Los 100 000 cm³ de agua, repartidos en esa base, suben unos 51 cm.',
    },
    fuente: 'Bureau of Indian Standards, IS 1783 (Part 1): 2014, tambores de acero de 200 litros (en archive.org).',
  };

  const cilIdea = {
    id: 'cilindro',
    titulo: 'Cilindro y tronco de cilindro',
    pregunta: '¿Qué mide la etiqueta de una lata y qué le cabe?',
    temas: ['Cilindro y tronco de cilindro'],
    pieza: GF,
    aprendizaje: 'La etiqueta abierta es un rectángulo de 2πr por h; lo que cabe es base por altura; con corte inclinado, vale la generatriz promedio.',
    actividad: 'Cambiar la altura de una lata y comparar su etiqueta con lo que le cabe.',
    lee: {
      tarjetas: [
        { titulo: 'Una lata es un cilindro', texto: 'Una lata de leche tiene dos bases redondas iguales, la tapa y el fondo, unidas por una pared curva. Esa forma se llama cilindro. Su radio es el de la base y su altura, la distancia entre la tapa y el fondo.',
          pieza: GF, dibujo: fig(cilFig(4, 10, 'Una lata de leche con su etiqueta de papel.', { r: 'r', h: 'h', etiqueta: true, tapa: true })) },
        { titulo: 'Envolver o llenar', texto: 'Con una lata se pueden preguntar dos cosas distintas. Cuánto papel lleva su etiqueta es un área: se mide en centímetros cuadrados. Cuánta leche le cabe es un volumen: se mide en centímetros cúbicos.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a cambiar la altura de una lata de 4 cm de radio. Mira cómo cambian juntas la etiqueta y lo que le cabe, y fíjate en qué número multiplica a la altura en cada una.' },
      ],
    },
    ejemplos: EJ1,
    juega: {
      pieza: GF,
      consigna: 'Una lata de leche de 4 cm de radio, con su etiqueta de papel. Cambia su altura.',
      mision: { texto: 'Haz que la etiqueta tenga 64π cm² de papel.', logrado: v => v.h === 8,
        bien: 'Con 8 cm de alto, la etiqueta abierta mide 8π cm por 8 cm.' },
      voz: 'La etiqueta envuelve; la leche llena.',
      leyenda: [
        { s: dO('r'), t: 'el radio de la lata: 4 cm' },
        { s: dI('h'), t: 'la altura de la lata' },
        { s: AL, t: 'el papel de la etiqueta (área lateral)' },
        { s: dF('V'), t: 'lo que le cabe (volumen)' },
      ],
      controles: [{ id: 'h', etiqueta: 'altura', min: 4, max: 12, paso: 1, inicio: 6, unidad: 'cm', decimales: 0, color: 'c-i' }],
      dibujo: v => ({ datos: cilFig(4, v.h, `Una lata de 4 cm de radio y ${v.h} cm de alto con su etiqueta.`, { k: 0.34, r: 'r = 4 cm', h: `h = ${v.h} cm`, etiqueta: true, tapa: true }), estado: {} }),
      lectura: v => [junto([AL, ` = 2π · 4 · ${v.h} = ${pi(8 * v.h)} cm²`]), SEP, junto([dF('V'), ` = π · 4² · ${v.h} = ${pi(16 * v.h)} cm³`])],
      minimo: 3,
    },
    predice: {
      pregunta: PRED1,
      datos: ['La primera lata: 4 cm de radio y 10 cm de alto.', 'La otra lata: 8 cm de radio y 10 cm de alto.', 'Área de un círculo de 4 cm de radio: 16π cm².'],
      voz: 'En el juego el radio no cambiaba. Ahora sí.',
      opciones: [
        { id: 'c', texto: 'Cuatro veces', correcta: true },
        { id: 'lin', texto: 'Dos veces, como el radio', error: 'G-LIN', siFuera: 'Es cierto que el radio se duplica y que la altura no cambia. Pero la base crece en dos direcciones a la vez, de lado a lado y de adelante atrás, y su área no es solo el doble.' },
        { id: 'tod', texto: 'Ocho veces, porque la lata creció', error: 'G-TOD', siFuera: 'Bien visto que crece más que el radio. Pero ocho sería si también se duplicara la altura, y aquí la altura es la misma.' },
        { id: 'igual', texto: 'Lo mismo, porque tienen la misma altura', error: 'G-CONST', siFuera: 'La altura sí es la misma, y en el juego lo que cabe dependía de ella. Pero también depende de la base, y esta base es mucho más ancha.' },
      ],
      dibujo: fig(Object.assign({ alt: 'Dos latas de 10 cm de alto: una de 4 cm de radio y otra de 8 cm de radio.', tresD: TD, vista: { x: [-3.4, 3.4], y: [-1.9, 1.9] } },
        junta(cilPartes(4, 10, { k: 0.15, dx: -2.05, pre: 'a', r: '4 cm', h: '10 cm', hIzq: true }), cilPartes(8, 10, { k: 0.15, dx: 1.1, pre: 'b', r: '8 cm', h: '10 cm' })))),
      revelar: fig(Object.assign({ alt: 'Las dos latas con sus bases pintadas: la de 8 cm de radio tiene 64π cm² de base, cuatro veces los 16π cm² de la otra.', tresD: TD, vista: { x: [-3.4, 3.4], y: [-1.9, 1.9] } },
        junta(cilPartes(4, 10, { k: 0.15, dx: -2.05, pre: 'a', r: '4 cm', h: '10 cm', base: true, hIzq: true }), cilPartes(8, 10, { k: 0.15, dx: 1.1, pre: 'b', r: '8 cm', h: '10 cm', base: true })))),
      coincide: 'Coincide: la base de 8 cm de radio mide 64π cm², cuatro veces 16π cm².',
      noCoincide: 'Revisemos: la base de 8 cm de radio mide 64π cm², cuatro veces la de 4 cm. Con la misma altura, cabe cuatro veces más.',
    },
    mira: {
      haz: ['Pinta las dos bases', 'Compara lo que les cabe', 'Abre la etiqueta', 'Corta la lata en diagonal'],
      pieza: GF,
      datos: (() => {
        const latas = junta(cilPartes(4, 10, { k: 0.15, dx: -2.05, pre: 'a', r: '4 cm', h: '10 cm', base: true, hIzq: true }), cilPartes(8, 10, { k: 0.15, dx: 1.1, pre: 'b', r: '8 cm', h: '10 cm', base: true }));
        const etiq = junta(cilPartes(4, 10, { k: 0.15, dx: -2.3, pre: 'c', r: '4 cm', h: '10 cm', hIzq: true }), etiquetaAbierta(4, 10, 0.15, -1.3, { largo: '8π cm', alto: '10 cm' }));
        const tron = tronCilFig(3, 4, 10, '', { m: 'promedio', g1: '4 cm', g2: '10 cm' });
        return Object.assign({ alt: 'Las dos latas de 10 cm de alto, de 4 cm y 8 cm de radio, con sus bases pintadas. Después, una lata con su etiqueta abierta en un rectángulo de 8π cm por 10 cm, y un cilindro cortado en diagonal con su altura promedio.', tresD: TD, vista: { x: [-3.4, 3.4], y: [-1.9, 1.9] } },
          junta(tramo(latas, '', 0, 2), tramo(etiq, 'e', 3, 3), tramo(tron, 't', 4, 4)));
      })(),
      voz: 'Base por altura, y la base lleva el radio al cuadrado.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Lo que cabe en una lata es como una pila de monedas iguales: el área de la base, repetida a lo largo de la altura.', ecuacion: junto([dF('V'), ' = π', { sup: [dO('r'), '2'] }, ' · ', dI('h')]) },
        { estado: { corte: 1 }, texto: 'La base de la primera lata mide 16π cm², y la de la segunda, 64π cm²: cuatro veces más.', ecuacion: junto(['π · 8² = 64π = 4 · 16π']) },
        { estado: { corte: 2 }, texto: 'Con la misma altura de 10 cm, a la segunda le cabe cuatro veces lo de la primera.', ecuacion: junto(['640π = 4 · 160π']) },
        { estado: { corte: 3 }, texto: 'La etiqueta abierta es un rectángulo: su largo da la vuelta a la base, 2πr, y su ancho es la altura h.', ecuacion: junto([AL, ' = 2π', dO('r'), ' · ', dI('h')]) },
        { estado: { corte: 4 }, texto: 'Si el corte de arriba es inclinado, lo que falta en el lado bajo sobra en el alto: vale la altura promedio de las generatrices.', ecuacion: junto([{ frac: ['4 + 10', '2'] }, ' = 7 cm']) },
      ],
    },
    regla: {
      texto: 'Un cilindro recto tiene dos bases circulares de radio r separadas por la altura h. Su pared abierta es un rectángulo de 2πr por h, y lo que le cabe es el área de la base por la altura. Un tronco de cilindro, cortado en diagonal, tiene el volumen del cilindro con la altura promedio de sus generatrices.',
      ecuacion: [{ llave: junto([AL, ' = 2π', dO('r'), dI('h'), SEP, AT0, ' = 2π', dO('r'), dI('h'), ' + 2π', { sup: [dO('r'), '2'] }, SEP, dF('V'), ' = π', { sup: [dO('r'), '2'] }, dI('h')]), nota: 'cilindro' }, '   ',
        { llave: junto([dF('V'), ' = π', { sup: [dO('r'), '2'] }, ' · ', { frac: [[g1, ' + ', g2], '2'] }]), nota: 'tronco de cilindro' }],
      condicion: 'el cilindro es recto, con las generatrices perpendiculares a las bases, y el corte inclinado no toca la base de abajo; en un cilindro inclinado, la altura es la distancia entre las bases y no la generatriz.',
      voz: 'El radio va al cuadrado; la altura, una vez.',
      // Con el tronco de cilindro a la derecha: sin él, g₁ y g₂ de la fórmula no se veían en ningún lado (lector en frío).
      dibujo: fig(Object.assign({ alt: 'Un cilindro de radio r y altura h y, a su lado, su pared abierta: un rectángulo de 2πr de largo y h de ancho. A la derecha, un tronco de cilindro cortado en diagonal, con su generatriz menor g₁ y la mayor g₂.', tresD: TD, vista: { x: [-3.2, 6.4], y: [-1.4, 1.4] } },
        junta(cilPartes(1, 1.7, { k: 0.7, dx: -2.4, r: 'r', h: 'h', hIzq: true }), etiquetaAbierta(1, 1.7, 0.7, -1.35, { largo: '2πr', alto: 'h' }),
          (({ puntos, curvas, regiones, segmentos, rotulos }) => ({ puntos, curvas, regiones, segmentos, rotulos }))(tronCilFig(1, 1.6, 2.6, '', { k: 0.6, dx: 5.4, y0: -0.8, pre: 't', g1: 'g₁', g2: 'g₂' }))))),
    },
    mundo: MUNDO_CIL,
    resuelve: { pieza: GF, generar: resuelveCil },
    ahoraTu: {
      pieza: GF,
      voz: 'Primero decide: ¿te piden lo que envuelve o lo que cabe?',
      generar(s) { return conCuatro([casoBasico1, casoFactor1, casoTronco1, casoVuelta1, casoLitros1][s % 5], azar(s + 7), firmasDe(EJ1, [PRED1])); },
    },
  };

  // ======================= Idea 2: cono y tronco de cono =======================
  // Cambia: la altura del cucurucho · Permanece: el radio, 3 cm · Progresa: la generatriz · Se reserva: el volumen (el
  // juego no lo muestra) · Debe verse: la altura va por dentro y la generatriz por el borde.
  // Un cono a escala (k: unidades del lienzo por cm): base de radio r en y0, vértice arriba. Las siluetas son las tangentes
  // exactas a la elipse de la base. o.r, o.h, o.g: rótulos; o.dx, o.pre, o.k, o.y0 como en cilPartes; o.base: la pinta.
  function conoPartes(r, h, o = {}) {
    const k = o.k || escalaDe(2 * r, h), R = r * k, H = h * k, dx = o.dx || 0, y0 = o.y0 ?? -H / 2, ya = y0 + H, p = o.pre || '';
    const t = tangente(y0, ya, R), mov = q => [q[0] + dx, q[1], q[2]];
    const d = { puntos: [pt(p + 'V', mov([0, ya, 0]), { sinPunto: true }), pt(p + 'O', mov([0, y0, 0]), { sinPunto: true }), pt(p + 'Ra', mov([R, y0, 0]), { sinPunto: true }),
      pt(p + 'T', mov(enT(y0, R, t)), { sinPunto: true }), pt(p + 'T2', mov(enT(y0, R, Math.PI - t)), { sinPunto: true })],
    curvas: [{ puntos: circ(y0, R).map(mov), atras: true }], regiones: [], rotulos: [],
    segmentos: [{ de: p + 'V', a: p + 'T2', grosor: 'contorno' }, { de: p + 'V', a: p + 'T', grosor: o.g !== undefined ? 'variable' : 'contorno', texto: o.g || undefined }] };
    if (o.base) d.regiones.push({ puntos: circ(y0, R).map(mov), color: 'o', opacidad: 0.14, sinBorde: true });
    if (o.h !== undefined) { d.segmentos.push({ de: p + 'V', a: p + 'O', color: 'i', discontinua: true, grosor: 'variable' }); if (o.h) cotaAltura(d, p, dx - R - 0.3, y0, ya, o.h); }
    if (o.r !== undefined) { d.segmentos.push({ de: p + 'O', a: p + 'Ra', color: 'o', discontinua: true }); if (o.r) d.rotulos.push(rotRadio(o.r, R, y0, dx)); }
    return d;
  }
  function conoFigura(r, h, alt, o = {}) {
    return Object.assign({ alt, tresD: TD, vista: o.vista || { x: [-2.4, 2.4], y: [-2.2, 2.2] } }, conoPartes(r, h, o));
  }
  // Tronco de cono a escala: base mayor R abajo, menor r arriba, altura h. La silueta es la del cono completo.
  // o.bocaArriba: la base mayor va arriba (una maceta o un balde, como en su enunciado); si no, abajo.
  function troncoPartes(Rm, rm, h, o = {}) {
    const k = o.k || escalaDe(2 * Rm, h), A = Rm * k, a = rm * k, H = h * k, y0 = o.y0 ?? -H / 2, y1 = y0 + H, p = o.pre || '', dx = o.dx || 0;
    const up = !!o.bocaArriba, yA = up ? y1 : y0, ya = up ? y0 : y1;   // altura de la base mayor (A) y de la menor (a)
    const t = tangente(yA, yA + (ya - yA) * Rm / (Rm - rm), A), mov = q => [q[0] + dx, q[1], q[2]];
    const d = { puntos: [pt(p + 'O', mov([0, yA, 0]), { sinPunto: true }), pt(p + 'O1', mov([0, ya, 0]), { sinPunto: true }), pt(p + 'Ra', mov([A, yA, 0]), { sinPunto: true }), pt(p + 'ra', mov([a, ya, 0]), { sinPunto: true }),
      pt(p + 'T', mov(enT(yA, A, t)), { sinPunto: true }), pt(p + 'T2', mov(enT(yA, A, Math.PI - t)), { sinPunto: true }), pt(p + 'U', mov(enT(ya, a, t)), { sinPunto: true }), pt(p + 'U2', mov(enT(ya, a, Math.PI - t)), { sinPunto: true })],
    curvas: up ? [{ puntos: circ(y0, a).map(mov), atras: true }, { puntos: circ(y1, A).map(mov) }] : [{ puntos: circ(y0, A).map(mov), atras: true }, { puntos: circ(y1, a).map(mov) }], regiones: [], rotulos: [],
    segmentos: [{ de: p + 'U2', a: p + 'T2', grosor: 'contorno' }, { de: p + 'U', a: p + 'T', grosor: o.g !== undefined ? 'variable' : 'contorno', texto: o.g || undefined }] };
    if (o.h !== undefined) { d.segmentos.push({ de: p + 'O1', a: p + 'O', color: 'i', discontinua: true, grosor: 'variable' }); if (o.h) cotaAltura(d, p, dx - A - 0.3, y0, y1, o.h); }
    if (o.R !== undefined) { d.segmentos.push({ de: p + 'O', a: p + 'Ra', color: 'o', discontinua: true }); if (o.R) d.rotulos.push(o.bocaArriba ? Object.assign(rotRadio(o.R, A, yA, dx), { z: -(A * 0.87 + 0.75) }) : rotRadio(o.R, A, yA, dx)); }   // boca arriba: el rótulo de la boca, por detrás (arriba), lejos del borde inclinado
    if (o.r !== undefined) d.segmentos.push({ de: p + 'O1', a: p + 'ra', color: 'o', discontinua: true, texto: o.r || undefined });
    return d;
  }
  function troncoFigura(Rm, rm, h, alt, o = {}) {
    return Object.assign({ alt, tresD: TD, vista: o.vista || { x: [-2.4, 2.4], y: [-2.2, 2.2] } }, troncoPartes(Rm, rm, h, o));
  }
  // Pirámide de n lados inscrita en el cono y prisma inscrito en el cilindro (de «Mira»): aristas, las de atrás discontinuas.
  function inscritos(n, r, h, k, pre, desde, hasta) {
    const R = r * k, H = h * k, y0 = -H / 2, y1 = H / 2, vs = Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * (i + 0.5) / n + Math.PI / 2; return [R * Math.cos(a), R * Math.sin(a)]; });
    const pts = [pt(pre + 'V', [0, y1, 0], { sinPunto: true, desde, hasta })], seg = [];
    vs.forEach(([x, z], i) => { pts.push(pt(`${pre}b${i}`, [x, y0, z], { sinPunto: true, desde, hasta }), pt(`${pre}t${i}`, [x, y1, z], { sinPunto: true, desde, hasta })); });
    vs.forEach(([, z], i) => {
      const j = (i + 1) % n, atras = z < -1e-9 || vs[j][1] < -1e-9;
      seg.push({ de: `${pre}b${i}`, a: `${pre}b${j}`, color: 'f', grosor: 'fino', discontinua: atras, desde, hasta },
        { de: `${pre}t${i}`, a: `${pre}t${j}`, grosor: 'fino', desde, hasta },
        { de: `${pre}b${i}`, a: `${pre}t${i}`, grosor: 'fino', discontinua: z < -1e-9, desde, hasta },
        { de: `${pre}V`, a: `${pre}b${i}`, color: 'f', grosor: 'fino', discontinua: z < -1e-9, desde, hasta });
    });
    return { puntos: pts, segmentos: seg };
  }
  // El agua de un cono vaciada en el cilindro: llega a la fracción dada de la altura (banda del frente, pintada).
  function aguaHasta(r, h, k, fraccion, dx = 0) {
    const R = r * k, y0 = -h * k / 2, yw = y0 + h * k * fraccion, mov = q => [q[0] + dx, q[1], q[2]];
    return { regiones: [{ puntos: [...circ(y0, R, 180, 360, 24), ...circ(yw, R, 360, 180, 24)].map(mov), color: 'f', opacidad: 0.25, sinBorde: true }],
      curvas: [{ puntos: circ(yw, R).map(mov), color: 'f', grosor: 'fino' }] };
  }

  const D_G = ['Generatriz del cono: ', junto([{ sup: ['g', '2'] }, ' = ', { sup: [dO('r'), '2'] }, ' + ', { sup: [dI('h'), '2'] }]), '.'];
  const D_VC = ['Volumen del cono: ', dF('V'), ' = ', { frac: [['π', { sup: [dO('r'), '2'] }, dI('h')], '3'] }, '.'];
  const D_VT = ['Volumen del tronco de cono: ', dF('V'), ' = ', { frac: [['π', dI('h')], '3'] }, '(', { sup: [dO('R'), '2'] }, ' + ', dO('R'), dO('r'), ' + ', { sup: [dO('r'), '2'] }, ').'];

  // Ejemplos de la idea 2. Cuentas rehechas en solidos-de-revolucion.test.js.
  const EJ2 = [
    { nivel: 1, titulo: 'Lo que cabe en un barquillo',
      figura: fig(conoFigura(3, 10, 'Un cono de 3 cm de radio y 10 cm de alto, con la punta hacia arriba.', { r: '3 cm', h: '10 cm' })),
      enunciado: 'Un barquillo tiene forma de cono de 3 cm de radio y 10 cm de alto. ¿Qué volumen le cabe?',
      datos: [D_VC],
      solucion: [{ texto: 'Un tercio de base por altura:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 3² · 10', '3'] }, ' = ', { frac: ['90π', '3'] }, ' = ', dF('30π cm³')]) }],
      respuesta: [dF('30π cm³'), ', unos 94 cm³'] },
    { nivel: 1, titulo: 'La generatriz',
      figura: fig(conoFigura(5, 12, 'Un cono de 5 cm de radio y 12 cm de alto; su generatriz no se conoce.', { r: '5 cm', h: '12 cm', g: '?' })),
      enunciado: 'Un cono mide 5 cm de radio y 12 cm de alto. ¿Cuánto mide su generatriz?',
      datos: [D_G],
      solucion: [{ texto: 'La altura, el radio y la generatriz forman un triángulo rectángulo: la generatriz es la hipotenusa.', ecuacion: junto([{ sup: ['g', '2'] }, ' = 5² + 12² = 169', FL, 'g = 13 cm']) }],
      respuesta: ['13 cm'] },
    { nivel: 1, titulo: 'La altura escondida',
      figura: fig(conoFigura(6, 8, 'Un cono de 6 cm de radio con generatriz de 10 cm; su altura no se conoce.', { r: '6 cm', h: '?', g: '10 cm' })),
      enunciado: 'Un cono tiene 6 cm de radio y su generatriz mide 10 cm. ¿Cuál es su altura?',
      datos: [D_G],
      solucion: [{ texto: 'Se despeja la altura del triángulo rectángulo:', ecuacion: junto([{ sup: [dI('h'), '2'] }, ' = 10² − 6² = 64', FL, dI('h'), ' = ', dI('8 cm')]) }],
      respuesta: [dI('8 cm')] },
    { nivel: 1, titulo: 'Un cono de tránsito',
      enunciado: 'Un cono de tránsito macizo mide 30 cm de diámetro en la base y 40 cm de alto. ¿Qué volumen tiene?',
      datos: [D_VC, 'El radio es la mitad del diámetro.'],
      solucion: [{ texto: 'El radio es 15 cm.', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 15² · 40', '3'] }, ' = ', { frac: ['9000π', '3'] }, ' = ', dF('3000π cm³')]) }],
      respuesta: [dF('3000π cm³')] },
    { nivel: 1, titulo: 'Un tronco de cono',
      figura: fig(troncoFigura(4, 2, 3, 'Un tronco de cono de radios 4 cm y 2 cm y 3 cm de alto.', { R: '4 cm', r: '2 cm', h: '3 cm' })),
      enunciado: 'Un tronco de cono tiene radios de 4 cm y 2 cm, y 3 cm de altura. ¿Qué volumen tiene?',
      datos: [D_VT],
      solucion: [{ texto: 'Los tres términos del paréntesis:', ecuacion: junto(['4² + 4 · 2 + 2² = 16 + 8 + 4 = 28']) },
        { texto: 'Por π · h ÷ 3:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 3', '3'] }, ' · 28 = ', dF('28π cm³')]) }],
      respuesta: [dF('28π cm³')] },
    { nivel: 2, titulo: 'Desde la generatriz',
      enunciado: 'Un cono tiene 6 cm de radio y 10 cm de generatriz. ¿Qué volumen tiene?',
      datos: [D_G, D_VC],
      solucion: [{ texto: 'El volumen pide la altura, no la generatriz:', ecuacion: junto([{ sup: [dI('h'), '2'] }, ' = 10² − 6²', FL, dI('h'), ' = 8 cm']) },
        { texto: 'Ahora sí:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 6² · 8', '3'] }, ' = ', dF('96π cm³')]) },
        { texto: 'Con la generatriz en lugar de la altura saldría 120π cm³, que es demasiado.' }],
      respuesta: [dF('96π cm³')] },
    { nivel: 2, titulo: 'Cortar la punta',
      figura: fig(troncoFigura(6, 3, 6, 'El tronco que queda de un cono de 6 cm de radio y 12 cm de alto cortado a la mitad de su altura: radios de 6 cm y 3 cm y 6 cm de alto.', { R: '6 cm', r: '3 cm', h: '6 cm' })),
      enunciado: 'A un cono de 6 cm de radio y 12 cm de alto se le corta la punta a la mitad de su altura, con un plano paralelo a la base. ¿Qué volumen tiene el tronco que queda?',
      datos: [D_VC],
      solucion: [{ texto: 'El cono entero:', ecuacion: junto([{ frac: ['π · 6² · 12', '3'] }, ' = 144π cm³']) },
        { texto: 'La punta es un cono de 6 cm de alto y 3 cm de radio, la mitad en cada medida:', ecuacion: junto([{ frac: ['π · 3² · 6', '3'] }, ' = 18π cm³']) },
        { texto: 'El tronco es lo que queda:', ecuacion: junto([dF('V'), ' = 144π − 18π = ', dF('126π cm³')]) }],
      respuesta: [dF('126π cm³')] },
    { nivel: 2, titulo: 'Una maceta en litros',
      figura: fig(troncoFigura(15, 10, 24, 'Una maceta con forma de tronco de cono: 30 cm de diámetro arriba, 20 cm abajo y 24 cm de alto, con la boca arriba.', { bocaArriba: true, R: '15 cm', r: '10 cm', h: '24 cm' })),
      enunciado: 'Una maceta tiene forma de tronco de cono: 30 cm de diámetro en la boca, 20 cm en el fondo y 24 cm de alto. ¿Cuántos litros de tierra le caben, más o menos?',
      datos: [D_VT, D_LITRO, D_PI],
      solucion: [{ texto: 'Los radios son 15 cm y 10 cm:', ecuacion: junto(['15² + 15 · 10 + 10² = 475']) },
        { texto: 'El volumen:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 24', '3'] }, ' · 475 = 3800π cm³']) },
        { texto: 'Con π ≈ 3,14 son 11 932 cm³: unos 11,9 litros.' }],
      respuesta: [dF('unos 11,9 litros')] },
    { nivel: 2, titulo: 'Una copa cónica',
      enunciado: 'Una copa tiene forma de cono de 4 cm de radio y 6 cm de alto. ¿Cuántos centímetros cúbicos le caben, más o menos?',
      datos: [D_VC, D_PI],
      solucion: [{ texto: 'Un tercio de base por altura:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 4² · 6', '3'] }, ' = 32π cm³']) },
        { texto: 'Con π ≈ 3,14: 32 · 3,14 ≈ 100,5 cm³.' }],
      respuesta: [dF('unos 100 cm³')] },
    { nivel: 2, titulo: 'La generatriz del tronco',
      figura: fig(troncoFigura(7, 4, 4, 'Un tronco de cono de radios 7 cm y 4 cm y 4 cm de alto; su generatriz no se conoce.', { R: '7 cm', r: '4 cm', h: '4 cm', g: '?' })),
      enunciado: 'Un tronco de cono tiene radios de 7 cm y 4 cm, y 4 cm de alto. ¿Cuánto mide su generatriz?',
      datos: [D_G],
      solucion: [{ texto: 'En el corte por el eje, la generatriz es la hipotenusa de un triángulo rectángulo: un cateto es la altura y el otro, la diferencia de los radios, 7 − 4 = 3.' },
        { texto: 'Pitágoras:', ecuacion: junto([{ sup: ['g', '2'] }, ' = 3² + 4² = 25', FL, 'g = 5 cm']) }],
      respuesta: ['5 cm'] },
    { nivel: 3, titulo: 'Un silo',
      enunciado: 'Un silo es un cilindro de 3 m de radio y 10 m de alto con un techo en forma de cono de 4 m de alto. ¿Qué volumen encierra en total?',
      datos: [D_V, D_VC],
      alternativas: ['90π m³', '126π m³', '102π m³', '94π m³'],
      solucion: [{ texto: 'El cilindro:', ecuacion: junto(['π · 3² · 10 = 90π m³']) },
        { texto: 'El techo, con la misma base:', ecuacion: junto([{ frac: ['π · 3² · 4', '3'] }, ' = 12π m³']) },
        { texto: 'En total, 102π m³. 90π m³ olvida el techo; 126π m³ no divide el techo entre 3; 94π m³ no eleva el radio del techo al cuadrado.' }],
      respuesta: [dF('102π m³')] },
    { nivel: 3, titulo: 'El triángulo que gira',
      figura: fig({ alt: 'Un triángulo rectángulo de catetos 6 cm y 8 cm; el cateto de 8 cm está sobre el eje de giro.', vista: { x: [-1.6, 2.6], y: [-1.9, 1.9] },
        puntos: [pt('A', [0, -1.3]), pt('B', [1.8, -1.3]), pt('C', [0, 1.1]), pt('E0', [0, -1.8], { sinPunto: true }), pt('E1', [0, 1.8], { sinPunto: true })],
        regiones: [{ puntos: ['A', 'B', 'C'], color: 'o', opacidad: 0.12 }],
        segmentos: [{ de: 'E0', a: 'E1', discontinua: true, grosor: 'fino' }, { de: 'A', a: 'B', color: 'o', texto: '6 cm' }, { de: 'A', a: 'C', color: 'i', texto: '8 cm' }, { de: 'B', a: 'C' }],
        angulos: [{ en: 'A', de: 'B', a: 'C', recto: true }] }),
      enunciado: 'Un triángulo rectángulo de catetos 6 cm y 8 cm gira una vuelta completa alrededor del cateto de 8 cm. ¿Qué volumen tiene el sólido que engendra?',
      datos: [D_VC],
      alternativas: ['96π cm³', '128π cm³', '288π cm³', '384π cm³'],
      solucion: [{ texto: 'Engendra un cono: el cateto del eje es la altura, 8 cm, y el otro es el radio, 6 cm.' },
        { texto: 'Su volumen:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 6² · 8', '3'] }, ' = ', dF('96π cm³')]) },
        { texto: '128π cm³ gira sobre el otro cateto; 288π cm³ no divide entre 3; 384π cm³ cambia los catetos y no divide.' }],
      respuesta: [dF('96π cm³')] },
    { nivel: 3, titulo: 'El tronco desde su generatriz',
      figura: fig(troncoFigura(9, 5, 3, 'Un tronco de cono de radios 9 cm y 5 cm con generatriz de 5 cm; su altura no se conoce.', { R: '9 cm', r: '5 cm', h: '?', g: '5 cm' })),
      enunciado: 'Un tronco de cono tiene radios de 9 cm y 5 cm, y su generatriz mide 5 cm. ¿Qué volumen tiene?',
      datos: [D_G, D_VT],
      alternativas: ['453π cm³', '755π/3 cm³', '106π cm³', '196π cm³', '151π cm³'],
      solucion: [{ texto: 'La altura sale del triángulo con catetos h y 9 − 5 = 4:', ecuacion: junto([{ sup: [dI('h'), '2'] }, ' = 5² − 4² = 9', FL, dI('h'), ' = 3 cm']) },
        { texto: 'El paréntesis: 81 + 45 + 25 = 151. Entonces:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 3', '3'] }, ' · 151 = ', dF('151π cm³')]) },
        { texto: '453π no divide entre 3; 755π/3 usa la generatriz como altura; 106π olvida el término R · r; 196π usa (R + r)².' }],
      respuesta: [dF('151π cm³')] },
    { nivel: 3, titulo: 'Un embudo',
      enunciado: 'Un embudo es un tronco de cono de radios 6 cm y 1 cm y 6 cm de alto, unido a un tubo de 1 cm de radio y 5 cm de largo. ¿Cuánta agua le cabe, tapado abajo?',
      datos: [D_V, D_VT],
      alternativas: ['86π cm³', '91π cm³', '263π cm³', '81π cm³'],
      solucion: [{ texto: 'El tronco:', ecuacion: junto([{ frac: ['π · 6', '3'] }, ' · (36 + 6 + 1) = 86π cm³']) },
        { texto: 'El tubo:', ecuacion: junto(['π · 1² · 5 = 5π cm³']) },
        { texto: 'Se suman: 91π cm³. 86π olvida el tubo; 263π no divide el tronco entre 3; 81π resta el tubo en vez de sumarlo.' }],
      respuesta: [dF('91π cm³')] },
    { nivel: 3, titulo: 'Generatriz y altura',
      enunciado: 'Un cono tiene 13 cm de generatriz y 12 cm de altura. ¿Qué volumen tiene?',
      datos: [D_G, D_VC],
      alternativas: ['300π cm³', '65π cm³', '676π cm³', '100π cm³'],
      solucion: [{ texto: 'Primero el radio:', ecuacion: junto([{ sup: [dO('r'), '2'] }, ' = 13² − 12² = 25', FL, dO('r'), ' = 5 cm']) },
        { texto: 'Después el volumen:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 5² · 12', '3'] }, ' = ', dF('100π cm³')]) },
        { texto: '300π no divide entre 3; 676π usa la generatriz como radio; 65π es π · 5 · 13, que no es un volumen.' }],
      respuesta: [dF('100π cm³')] },
  ];

  // «Ahora tú» de la idea 2. Tipos: volumen del cono (radio o diámetro), el triángulo de r, h y g, el tronco, la
  // altura de un cono que iguala a un cilindro y un sólido compuesto.
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 16, 20], [20, 21, 29]];
  function casoVolCono(r) {
    const rr = r.ent(2, 9), h = 3 * r.ent(1, 5), diam = r() < 0.4, V = rr * rr * h / 3, obj = r.de(['Un barquillo', 'Un cono de papel', 'Un trompo macizo', 'Un pisapapeles']);
    return { pregunta: `${obj} tiene forma de cono de ${diam ? `${2 * rr} cm de diámetro` : `${rr} cm de radio`} y ${h} cm de alto. ¿Qué volumen tiene?`,
      datos: [D_VC].concat(diam ? ['El radio es la mitad del diámetro.'] : []),
      opciones: ops({ valor: V, texto: `${pi(V)} cm³` }, [
        { id: 'sin3', valor: 3 * V, error: 'G-BASE', siFuera: `Base por altura, π · ${rr}² · ${h} = ${pi(3 * V)} cm³, es lo que cabe en el cilindro de la misma base y altura. El cono es un tercio.` },
        { id: 'mitad', valor: 3 * V / 2, error: 'G-MED', siFuera: `Dividiste entre 2, como en el área de un triángulo: así sale ${pi(3 * V / 2)} cm³. En un sólido con punta se divide entre 3.` },
        diam ? { id: 'diam', valor: 4 * V, error: 'G-RAD', siFuera: `Usaste el diámetro, ${2 * rr} cm, como radio: la base sale cuatro veces mayor, ${pi(4 * V)} cm³.` }
          : { id: 'sinc', valor: rr * h / 3, error: 'GE19', siFuera: `El radio va al cuadrado: π · ${rr}², no π · ${rr}. Sin elevar sale ${pi(rr * h / 3)} cm³.` },
        { id: 'sinc2', valor: rr * h / 3, error: 'GE19', siFuera: `El radio va al cuadrado: π · ${rr}², no π · ${rr}. Sin elevar sale ${pi(rr * h / 3)} cm³.` },
        diam ? null : { id: 'cuarto', valor: V / 4, error: 'G-RAD', siFuera: `Partiste el radio entre 2, como si ${rr} cm fuera el diámetro: la base sale cuatro veces menor, ${pi(V / 4)} cm³. Te dieron el radio.` },
      ].filter(Boolean), x => `${pi(x)} cm³`),
      solucion: { texto: diam ? `Con el radio, ${rr} cm:` : 'Un tercio de base por altura:', ecuacion: junto([dF('V'), ` = π · ${rr}² · ${h} ÷ 3 = `, dF(`${pi(V)} cm³`)]) } };
  }
  function casoPitagoras(r) {
    const [a, b, c] = r.de(TRIPLES), alto = r() < 0.5, rr = alto ? a : b, h = alto ? b : a, pide = r.de(['g', 'h', 'r']);
    const dado = { g: `${rr} cm de radio y ${h} cm de altura`, h: `${rr} cm de radio y ${c} cm de generatriz`, r: `${h} cm de altura y ${c} cm de generatriz` }[pide];
    const val = { g: c, h, r: rr }[pide], nom = { g: 'su generatriz', h: 'su altura', r: 'el radio de su base' }[pide];
    const o1 = pide === 'h' ? rr : h;   // el cateto que se da, cuando piden el otro
    const malos = pide === 'g'
      ? [{ id: 'suma', valor: rr + h, error: 'G-ALT', siFuera: `Sumaste los catetos: ${rr} + ${h} = ${rr + h} cm. Se suman sus cuadrados y se saca la raíz.` },
        { id: 'h', valor: h, error: 'G-ALT', siFuera: `${h} cm es la altura, que va por dentro. La generatriz va por el borde y es más larga.` },
        { id: 'resta', valor: Math.abs(h - rr), error: 'G-ALT', siFuera: `La generatriz es la hipotenusa: es más larga que el radio y que la altura, no su diferencia, ${Math.abs(h - rr)} cm.` },
        { id: 'r', valor: rr, error: 'G-ALT', siFuera: `${rr} cm es el radio de la base. La generatriz va del vértice al borde y es más larga que el radio.` },
        { id: 'sinraiz', valor: c * c, error: 'G-ALT', siFuera: `${c * c} es g², la suma de los cuadrados: falta sacar la raíz.` }]
      : [{ id: 'resta', valor: c - o1, error: 'G-ALT', siFuera: `Restaste sin cuadrados: ${c} − ${o1} = ${c - o1}. Se restan los cuadrados y se saca la raíz.` },
        { id: 'suma', valor: Math.sqrt(c * c + o1 * o1), texto: `√${c * c + o1 * o1} cm`, error: 'G-ALT', siFuera: `Sumaste los cuadrados y sale √${c * c + o1 * o1}, pero la generatriz ya es la hipotenusa: ${c}² − ${o1}², no ${c}² + ${o1}².` },
        { id: 'g', valor: c, error: 'G-ALT', siFuera: `${c} cm es la generatriz, el borde. Lo que piden es un cateto, más corto.` },
        { id: 'sinraiz', valor: val * val, error: 'G-ALT', siFuera: `${val * val} es el cuadrado de lo que piden: falta sacar la raíz.` },
        { id: 'otro', valor: o1, error: 'G-ALT', siFuera: `${o1} cm es el otro dato que te dieron, no lo que piden. Sale de restar los cuadrados: ${c}² − ${o1}².` }];
    const nomLetra = { h: dI('h'), r: dO('r') }[pide];
    return { pregunta: `Un cono tiene ${dado}. ¿Cuánto mide ${nom}?`,
      datos: [D_G],
      opciones: ops({ valor: val, texto: `${val} cm` }, malos, x => `${f(x)} cm`),
      solucion: { texto: 'La altura, el radio y la generatriz forman un triángulo rectángulo:', ecuacion: junto(pide === 'g' ? [`g² = ${rr}² + ${h}² = ${c * c}`, FL, `g = ${c} cm`] : [{ sup: [nomLetra, '2'] }, ` = ${c}² − ${o1}² = ${val * val}`, FL, nomLetra, ` = ${val} cm`]) } };
  }
  function casoTronco2(r) {
    const rm = r.ent(1, 5), Rm = rm + r.ent(1, 5), h = 3 * r.ent(1, 4), P = Rm * Rm + Rm * rm + rm * rm, V = h * P / 3;
    return { pregunta: `${r.de(['Una maceta', 'Un balde', 'Un molde de gelatina', 'Un vaso de papel'])} tiene forma de tronco de cono de radios ${Rm} cm y ${rm} cm y ${h} cm de alto. ¿Qué volumen tiene?`,
      datos: [D_VT],
      opciones: ops({ valor: V, texto: `${pi(V)} cm³` }, [
        { id: 'sin3', valor: 3 * V, error: 'G-BASE', siFuera: `El paréntesis, ${P}, está bien, pero falta dividir entre 3: así sale ${pi(3 * V)} cm³.` },
        { id: 'sinRr', valor: h * (Rm * Rm + rm * rm) / 3, error: 'GE-REV-TRONCO', siFuera: `Olvidaste el término del medio, ${Rm} · ${rm}: el paréntesis tiene tres sumandos. Sin él sale ${pi(h * (Rm * Rm + rm * rm) / 3)} cm³.` },
        { id: 'cuad', valor: h * (Rm + rm) ** 2 / 3, error: 'GE-REV-TRONCO', siFuera: `Usaste (${Rm} + ${rm})² = ${(Rm + rm) ** 2} y sale ${pi(h * (Rm + rm) ** 2 / 3)} cm³; el paréntesis es R² + Rr + r² = ${P}.` },
        { id: 'prom', valor: h * ((Rm + rm) / 2) ** 2, error: 'GE-REV-TRONCO', siFuera: `Tomaste un cilindro con el radio promedio, ${f((Rm + rm) / 2)} cm: sale ${pi(h * ((Rm + rm) / 2) ** 2)} cm³, un poco menos que el tronco.` },
        { id: 'bases', valor: h * (Rm * Rm + rm * rm) / 2, error: 'GE-REV-TRONCO', siFuera: `Promediaste las dos bases y multiplicaste por la altura: sale ${pi(h * (Rm * Rm + rm * rm) / 2)} cm³, un poco más que el tronco. Eso no vale para un tronco de cono.` },
        { id: 'chica', valor: h * rm * rm, error: 'GE-REV-TRONCO', siFuera: `Usaste solo la base chica, de ${rm} cm, como en un cilindro: sale ${pi(h * rm * rm)} cm³, que se queda corto.` },
      ], x => `${pi(x)} cm³`),
      solucion: { texto: `El paréntesis: ${Rm}² + ${Rm} · ${rm} + ${rm}² = ${P}.`, ecuacion: junto([dF('V'), ` = π · ${h} ÷ 3 · ${P} = `, dF(`${pi(V)} cm³`)]) } };
  }
  function casoIguala(r) {
    const rr = r.ent(2, 8), H = r.ent(2, 9);
    return { pregunta: `Un cilindro y un cono tienen la misma base, de ${rr} cm de radio, y les cabe lo mismo. El cilindro mide ${H} cm de alto. ¿Cuánto mide de alto el cono?`,
      datos: [D_V, D_VC],
      opciones: ops({ valor: 3 * H, texto: `${3 * H} cm` }, [
        { id: 'igual', valor: H, error: 'G-BASE', siFuera: `Con la misma base y ${H} cm de alto, al cono le cabe mucho menos. Para que le quepa lo mismo, tiene que ser más alto.` },
        { id: 'tercio', valor: H / 3, error: 'G-BASE', siFuera: `Dividiste entre 3 cuando había que multiplicar: un cono de ${f(H / 3)} cm tendría todavía menos volumen.` },
        { id: 'doble', valor: 2 * H, error: 'G-MED', siFuera: `Pensaste que el cono es la mitad del cilindro y te salió ${2 * H} cm. Es un tercio.` },
        { id: 'nueve', valor: 9 * H, error: 'G-TOD', siFuera: `La base es la misma; la altura compensa el tercio una sola vez, no dos: ${9 * H} cm es demasiado.` },
      ], x => `${f(x)} cm`),
      solucion: { texto: 'Con la misma base, el cono necesita el triple de altura:', ecuacion: junto([`π · ${rr}² · ${H} = π · ${rr}² · `, dI('h'), ' ÷ 3', FL, dI('h'), ` = ${3 * H} cm`]) } };
  }
  function casoCompuesto2(r) {
    const rr = r.ent(2, 5), H = r.ent(4, 10), h = 3 * r.ent(1, 2), V = rr * rr * H + rr * rr * h / 3;
    return { pregunta: `Un silo es un cilindro de ${rr} m de radio y ${H} m de alto, con un techo en forma de cono de ${h} m de alto. ¿Qué volumen encierra?`,
      datos: [D_V, D_VC],
      opciones: ops({ valor: V, texto: `${pi(V)} m³` }, [
        { id: 'sin3', valor: rr * rr * (H + h), error: 'G-BASE', siFuera: `El cilindro está bien, pero el techo no se divide entre 3: así sale ${pi(rr * rr * (H + h))} m³.` },
        { id: 'solo', valor: rr * rr * H, error: 'GE-REV2', siFuera: `${pi(rr * rr * H)} m³ es solo el cilindro: falta el techo.` },
        { id: 'mitad', valor: rr * rr * H + rr * rr * h / 2, error: 'G-MED', siFuera: `El techo es un tercio de su cilindro, no la mitad: con la mitad sale ${pi(rr * rr * H + rr * rr * h / 2)} m³.` },
        { id: 'sinc', valor: rr * rr * H + rr * h / 3, error: 'GE19', siFuera: `En el techo, el radio va al cuadrado; sin elevar sale ${pi(rr * rr * H + rr * h / 3)} m³.` },
        { id: 'todo3', valor: rr * rr * (H + h) / 3, error: 'G-BASE', siFuera: `El tercio es solo del techo, que es el cono. El cilindro va entero: dividiendo todo el silo entre 3 sale ${pi(rr * rr * (H + h) / 3)} m³.` },
      ], x => `${pi(x)} m³`),
      solucion: { texto: 'El cilindro más el techo:', ecuacion: junto([`π · ${rr}² · ${H} + π · ${rr}² · ${h} ÷ 3 = `, dF(`${pi(V)} m³`)]) } };
  }
  // Predice de la idea 2 (auditoría, 23 dic): ya no pregunta cuántos cucuruchos llenan el vaso, porque el torno lo da en su
  // lectura («1/3 del cilindro» con el triángulo) y en un reto, y «La región que gira» en otro. Ahora compara un tronco de
  // cono con el cilindro del radio promedio (en el tronco de cilindro de la idea 1 el promedio sí valía). Ninguna mesa
  // arma un tronco de radio 6: el torno llega a radio 3.
  const PRED2 = 'Una maceta tiene forma de tronco de cono, con radios de 6 cm y 2 cm y 3 cm de alto. Un vaso cilíndrico tiene el radio promedio, 4 cm, y la misma altura. ¿A cuál le cabe más?';
  const KP2 = 0.2;   // escala común de la maceta y el vaso de la Predice
  const macetaYVaso = (alt, o = {}) => Object.assign({ alt, tresD: TD, vista: { x: [-3.2, 2.6], y: [-1.1, 1.1] } },
    junta(troncoPartes(6, 2, 3, { k: KP2, dx: -1.2, bocaArriba: true, R: '6 cm', r: '2 cm', h: '3 cm' }), cilPartes(4, 3, { k: KP2, dx: 1.5, pre: 'b', r: '4 cm', h: '3 cm' })),
    o.rotulos ? { rotulos: o.rotulos } : {});
  const MACETAS = [[12, 8, 15], [10, 5, 12], [9, 6, 10], [20, 10, 30], [14, 7, 9], [8, 4, 21]];
  const CONOS_G = [[9, 15], [8, 17], [12, 13], [7, 25], [15, 17], [12, 20]];
  function resuelveCono(s) {
    if (s % 2 === 0) {
      const [Rm, rm, h] = MACETAS[(s / 2) % MACETAS.length], P = Rm * Rm + Rm * rm + rm * rm, V = h * P / 3, L = V * 3.14 / 1000;
      return {
        enunciado: `Una maceta tiene forma de tronco de cono: ${2 * Rm} cm de diámetro en la boca, ${2 * rm} cm en el fondo y ${h} cm de alto. ¿Cuántos litros de tierra le caben, más o menos?`,
        datos: [D_VT, D_LITRO, D_PI],
        dibujo: fig(troncoFigura(Rm, rm, h, `Una maceta de ${2 * Rm} cm de diámetro en la boca, ${2 * rm} cm en el fondo y ${h} cm de alto, con la boca arriba.`, { bocaArriba: true, R: `${Rm} cm`, r: `${rm} cm`, h: `${h} cm` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden lo que cabe en un cono al que le falta la punta: el volumen de un tronco de cono, en litros.' },
          { tipo: 'datos', texto: `Los radios son la mitad de los diámetros: ${Rm} cm y ${rm} cm. La altura es ${h} cm.` },
          { tipo: 'regla', texto: 'El tronco es un cono grande menos el de la punta; todo junto da esta fórmula:', ecuacion: junto([dF('V'), ' = ', { frac: [['π', dI('h')], '3'] }, '(', { sup: [dO('R'), '2'] }, ' + ', dO('R'), dO('r'), ' + ', { sup: [dO('r'), '2'] }, ')']) },
          { tipo: 'cuentas', texto: 'Primero el paréntesis y después el resto:', ecuacion: junto([`${Rm}² + ${Rm} · ${rm} + ${rm}² = ${P}`, FL, dF('V'), ` = π · ${h} ÷ 3 · ${P} = ${pi(V)} cm³`]) },
          { tipo: 'sentido', texto: `Con π ≈ 3,14 son unos ${f(V * 3.14, 0)} cm³, unos ${f(L, 1)} litros. Queda entre el cilindro angosto y el ancho de la misma altura.` },
        ],
        respuesta: [dF(`unos ${f(L, 1)} litros`)],
      };
    }
    const [rr, g] = CONOS_G[((s - 1) / 2) % CONOS_G.length], h = Math.round(Math.sqrt(g * g - rr * rr)), V = rr * rr * h / 3;
    return {
      enunciado: `Un gorro de cartulina tiene forma de cono de ${rr} cm de radio; de la punta al borde, por fuera, mide ${g} cm. ¿Cuánto aire cabe dentro?`,
      datos: [D_G, D_VC],
      dibujo: fig(conoFigura(rr, h, `Un gorro en forma de cono de ${rr} cm de radio y ${g} cm de generatriz; la altura no se conoce.`, { r: `${rr} cm`, g: `${g} cm`, h: '?' })),
      pasos: [
        { tipo: 'pide', texto: 'Piden lo que cabe dentro del gorro: el volumen de un cono.' },
        { tipo: 'datos', texto: `El radio es ${rr} cm. Lo que mide por fuera, de la punta al borde, es la generatriz: ${g} cm. No es la altura.` },
        { tipo: 'regla', texto: 'La altura sale del triángulo rectángulo de la altura, el radio y la generatriz; el volumen es un tercio de base por altura.', ecuacion: junto([{ sup: ['g', '2'] }, ' = ', { sup: [dO('r'), '2'] }, ' + ', { sup: [dI('h'), '2'] }, SEP, dF('V'), ' = ', { frac: [['π', { sup: [dO('r'), '2'] }, dI('h')], '3'] }]) },
        { tipo: 'cuentas', texto: 'Primero la altura y después el volumen:', ecuacion: junto([dI('h'), ` = √(${g}² − ${rr}²) = ${h}`, FL, dF('V'), ` = π · ${rr}² · ${h} ÷ 3 = `, dF(`${pi(V)} cm³`)]) },
        { tipo: 'sentido', texto: `La altura, ${h} cm, es menor que la generatriz, ${g} cm, como debe ser: la generatriz es la hipotenusa.` },
      ],
      respuesta: [dF(`${pi(V)} cm³`)],
    };
  }

  // En el mundo (idea 2). Fuente leída en la segunda auditoría (23 dic 2026): R. A. Bagnold, «The Physics of Blown Sand
  // and Desert Dunes» (Methuen, 1941; archive.org/details/in.ernet.dli.2015.220669): «the limiting angle of repose
  // (about 34°)», «the maximum angle of repose of 34°». tan 34° ≈ 0,67: la altura del montón es unos 2/3 de su radio.
  const MUNDO_CONO = {
    hecho: 'La arena seca siempre se apila con la misma inclinación',
    parrafos: [
      'Cuando se echa arena seca desde un mismo punto, se forma un cono. Por más arena que caiga, sus lados no se empinan más: la arena resbala hasta quedar inclinada unos 34°.',
      'Ese ángulo se llama ángulo de reposo, y cada material tiene el suyo. Con 34°, la altura del montón es unos dos tercios de su radio. Por eso, en una obra basta medir el ancho del montón para estimar cuánta arena hay.',
    ],
    figura: fig(conoFigura(3, 2, 'Un montón de arena en forma de cono, de 3 m de radio y 2 m de alto.', { r: '3 m', h: '2 m', base: true })),
    pregunta: {
      texto: 'Un montón de arena tiene 3 m de radio y 2 m de alto. ¿Cuánta arena tiene, con π ≈ 3,14?',
      opciones: [
        { id: 'c', texto: 'Unos 19 m³', correcta: true },
        { id: 'sin3', texto: 'Unos 57 m³', error: 'G-BASE', siFuera: 'Base por altura, π · 3² · 2 ≈ 57 m³, es el cilindro que envuelve al montón. El cono es un tercio de eso.' },
        { id: 'diam', texto: 'Unos 75 m³', error: 'G-RAD', siFuera: 'Tomaste 6 m, el ancho del montón, como radio: la base sale cuatro veces mayor. El radio es 3 m.' },
        { id: 'sinpi', texto: 'Unos 6 m³', error: 'GE19', siFuera: 'La cuenta 3² · 2 ÷ 3 = 6 está bien, pero falta multiplicar por π: la base es un círculo.' },
      ],
      porque: 'V = π · 3² · 2 ÷ 3 = 6π ≈ 18,8 m³: unos 19 m³.',
    },
    fuente: 'R. A. Bagnold, «The Physics of Blown Sand and Desert Dunes», 1941: ángulo de reposo de la arena, unos 34°.',
  };

  const conoIdea = {
    id: 'cono',
    titulo: 'Cono y tronco de cono',
    pregunta: '¿Cuánto le cabe a un cucurucho?',
    temas: ['Cono y tronco de cono'],
    pieza: GF,
    aprendizaje: 'La altura del cono va por dentro y la generatriz por el borde: g² = r² + h². Su volumen es un tercio de base por altura.',
    actividad: 'Cambiar la altura de un cucurucho y ver cómo cambia su generatriz.',
    lee: {
      tarjetas: [
        { titulo: 'Un cucurucho es un cono', texto: 'Un cono tiene una base redonda y una punta, el vértice. Sale de hacer girar un triángulo rectángulo sobre uno de sus catetos: por eso es un sólido de revolución, como el cilindro.',
          pieza: GF, dibujo: fig(conoFigura(3, 7, 'Un cucurucho con su radio r, su altura h y su generatriz g.', { r: 'r', h: 'h', g: 'g' })) },
        { titulo: 'Altura y generatriz', texto: 'La altura baja por dentro, del vértice al centro de la base. La generatriz va por fuera, del vértice al borde. Son medidas distintas, y confundirlas es un error muy común.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a cambiar la altura de un cucurucho de 3 cm de radio. Mira cómo cambia la generatriz y compárala con la altura.' },
      ],
    },
    ejemplos: EJ2,
    juega: {
      pieza: GF,
      consigna: 'Un cucurucho de 3 cm de radio. Cambia su altura y mira su generatriz.',
      mision: { texto: 'Haz que la generatriz mida 5 cm.', logrado: v => v.h === 4,
        bien: 'Con 4 cm de alto: 3² + 4² = 25, y la raíz es 5.' },
      voz: 'La altura va por dentro; la generatriz, por el borde.',
      leyenda: [
        { s: dO('r'), t: 'el radio de la base: 3 cm' },
        { s: dI('h'), t: 'la altura, por dentro' },
        { s: 'g', t: 'la generatriz, por el borde' },
      ],
      controles: [{ id: 'h', etiqueta: 'altura', min: 1, max: 8, paso: 1, inicio: 7, unidad: 'cm', decimales: 0, color: 'c-i' }],
      dibujo: v => ({ datos: conoFigura(3, v.h, `Un cucurucho de 3 cm de radio y ${v.h} cm de alto.`, { k: 0.42, r: 'r = 3 cm', h: `h = ${v.h} cm`, g: 'g' }), estado: {} }),
      lectura: v => [junto(['g = √(3² + ', dI(String(v.h)), '²) ', Number.isInteger(Math.hypot(3, v.h)) ? '=' : '≈', ` ${f(Math.hypot(3, v.h))} cm`])],
      minimo: 3,
    },
    predice: {
      pregunta: PRED2,
      datos: ['La maceta: radios de 6 cm y 2 cm, y 3 cm de alto.', 'El vaso: 4 cm de radio y 3 cm de alto. Le caben π · 4² · 3 = 48π cm³.'],
      voz: 'No viste volúmenes. ¿Qué gana la parte ancha y qué pierde la angosta?',
      opciones: [
        { id: 'c', texto: 'A la maceta, un poco más', correcta: true },
        { id: 'prom', texto: 'Les cabe lo mismo: el radio promedio compensa', error: 'GE-REV-TRONCO', siFuera: 'En el tronco de cilindro el promedio sí valía, porque la altura crece pareja. Aquí lo que crece parejo es el radio, y el radio va al cuadrado: la parte ancha gana más de lo que pierde la angosta.' },
        { id: 'vaso', texto: 'Al vaso, porque la maceta se angosta abajo', error: 'G-BASE', siFuera: 'Es cierto que abajo la maceta es más angosta que el vaso. Pero arriba es más ancha, y como el radio va al cuadrado, lo que gana arriba pesa más.' },
        { id: 'doble', texto: 'A la maceta, el doble', error: 'G-TOD', siFuera: 'Bien que a la maceta le cabe más. Pero solo es más ancha en la parte de arriba: la diferencia es chica, no el doble.' },
      ],
      dibujo: fig(macetaYVaso('Una maceta en forma de tronco de cono, de radios 6 cm y 2 cm y 3 cm de alto, con la boca arriba, junto a un vaso de 4 cm de radio y 3 cm de alto.')),
      revelar: fig(macetaYVaso('La maceta y el vaso: a la maceta le caben 52π cm³ y al vaso, 48π cm³.',
        { rotulos: [{ x: -1.2, y: 0.75, texto: '52π cm³', color: 'f' }, { x: 1.5, y: 0.75, texto: '48π cm³', color: 'f' }] })),
      coincide: 'Coincide: a la maceta le caben π · 3 ÷ 3 · (36 + 12 + 4) = 52π cm³, un poco más que los 48π cm³ del vaso.',
      noCoincide: 'Revisemos: a la maceta le caben π · 3 ÷ 3 · (36 + 12 + 4) = 52π cm³, y al vaso, 48π cm³. Le cabe un poco más a la maceta.',
    },
    mira: {
      haz: ['Mete una pirámide de 6 lados', 'Pásala a 12 lados', 'Llena el vaso con el cono', 'Corta la punta del cono'],
      pieza: GF,
      datos: (() => {
        const k = 0.38, base = junta(conoPartes(3, 8, { k, r: '3 cm', h: '8 cm' }), cilPartes(3, 8, { k, pre: 'c' }));
        const mv = macetaYVaso('', { rotulos: [{ x: -1.2, y: 0.75, texto: '52π cm³', color: 'f' }, { x: 1.5, y: 0.75, texto: '48π cm³', color: 'f' }] });
        return Object.assign({ alt: 'Un cono dentro de su cilindro. Después, una pirámide de 6 lados dentro del cono y su prisma dentro del cilindro; luego de 12 lados; después, el agua de un cono llega a un tercio del cilindro. Al final, la maceta de la pregunta junto al vaso del radio promedio.', tresD: TD, vista: { x: [-3.2, 2.6], y: [-1.9, 1.9] } },
          junta(tramo(base, '', 0, 3), inscritos(6, 3, 8, k, 'p', 1, 1), inscritos(12, 3, 8, k, 'q', 2, 2), tramo(aguaHasta(3, 8, k, 1 / 3), 'w', 3, 3), tramo(mv, 'm', 4, 4)));
      })(),
      voz: 'Una pirámide es un tercio de su prisma; el cono, también.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El cucurucho cabe justo en el vaso: comparten la base y la altura.' },
        { estado: { corte: 1 }, texto: 'Dentro del cono cabe una pirámide de seis lados, y dentro del vaso, su prisma. Ya sabes que la pirámide es un tercio de su prisma.', ecuacion: junto(['pirámide = ', { frac: ['1', '3'] }, ' prisma']) },
        { estado: { corte: 2 }, texto: 'Con doce lados, la pirámide casi llena el cono y el prisma casi llena el vaso. La razón sigue siendo un tercio.' },
        { estado: { corte: 3 }, texto: 'Con muchísimos lados, la pirámide es el cono: el cono es un tercio del cilindro de su misma base y altura. Su agua llega a un tercio del vaso.', ecuacion: junto([dF('V'), ' = ', { frac: [['π', { sup: [dO('r'), '2'] }, dI('h')], '3'] }]) },
        { estado: { corte: 4 }, texto: 'Un tronco es un cono grande menos su punta. A la maceta le caben 52π cm³, más que los 48π cm³ del vaso: el radio va al cuadrado y la parte ancha pesa más.', ecuacion: junto([dF('V'), ' = ', { frac: [['π', dI('h')], '3'] }, '(', { sup: [dO('R'), '2'] }, ' + ', dO('R'), dO('r'), ' + ', { sup: [dO('r'), '2'] }, ')']) },
      ],
    },
    regla: {
      texto: 'En un cono recto, la altura h, el radio r y la generatriz g forman un triángulo rectángulo con g como hipotenusa. El cono es un tercio del cilindro de su misma base y altura. Un tronco de cono, con radios R y r, es un cono menos su punta.',
      ecuacion: [{ llave: junto([{ sup: ['g', '2'] }, ' = ', { sup: [dO('r'), '2'] }, ' + ', { sup: [dI('h'), '2'] }, SEP, dF('V'), ' = ', { frac: [['π', { sup: [dO('r'), '2'] }, dI('h')], '3'] }]), nota: 'cono' }, '   ',
        { llave: junto([dF('V'), ' = ', { frac: [['π', dI('h')], '3'] }, '(', { sup: [dO('R'), '2'] }, ' + ', dO('R'), dO('r'), ' + ', { sup: [dO('r'), '2'] }, ')']), nota: 'tronco de cono' }],
      condicion: 'el vértice está justo encima del centro de la base, y el tronco se corta con un plano paralelo a la base.',
      voz: 'Un tercio de base por altura, y la altura nunca es la generatriz.',
      dibujo: fig(conoFigura(3, 6, 'Un cono con su radio r, su altura h por dentro y su generatriz g por el borde.', { r: 'r', h: 'h', g: 'g' })),
    },
    mundo: MUNDO_CONO,
    resuelve: { pieza: GF, generar: resuelveCono },
    ahoraTu: {
      pieza: GF,
      voz: 'Antes de calcular, mira si te dieron la altura o la generatriz.',
      generar(s) { return conCuatro([casoVolCono, casoPitagoras, casoTronco2, casoIguala, casoCompuesto2][s % 5], azar(s + 7), firmasDe(EJ2, [PRED2])); },
    },
  };

  // ======================= Idea 3: desarrollo del cono =======================
  // Cambia: el ángulo del sector de cartulina · Permanece: su radio, 12 cm (la generatriz) · Progresa: el radio de la
  // base del gorro · Se reserva: el área del sector (el juego no da áreas) · Debe verse: el arco del sector es el borde
  // de la base: θ/360° = r/g.
  // Un sector de radio g y ángulo θ, en el plano de la pantalla, con el vértice arriba y abierto hacia abajo, a escala k
  // y centrado en (cx, cy). o.circulo: el círculo entero de cartulina, discontinuo; o.g, o.th: rótulos; o.pre: ids.
  function sectorPartes(g, th, k, cx, cy, o = {}) {
    const G0 = g * k, de = 270 - th / 2, a = 270 + th / 2, p = o.pre || 's';
    const arco = Array.from({ length: 49 }, (_, i) => { const t = U.rad(de + (a - de) * i / 48); return [cx + G0 * Math.cos(t), cy + G0 * Math.sin(t), 0]; });
    const P1 = arco[0], P2 = arco[48], ra = 0.18 + 0.05 * (th < 90);
    const d = { puntos: [pt(p + 'V', [cx, cy, 0], { sinPunto: true }), pt(p + 'A', P1, { sinPunto: true }), pt(p + 'B', P2, { sinPunto: true })],
      regiones: [{ puntos: [[cx, cy, 0], ...arco], color: o.color || 'h', opacidad: o.opacidad ?? 0.2, sinBorde: true }],
      curvas: [{ puntos: arco, color: o.colorArco, grosor: o.colorArco ? 'variable' : undefined },
        { puntos: Array.from({ length: 25 }, (_, i) => { const t = U.rad(de + (a - de) * i / 24); return [cx + ra * Math.cos(t), cy + ra * Math.sin(t), 0]; }), grosor: 'fino' }],
      segmentos: [{ de: p + 'V', a: p + 'A', texto: o.g || undefined, lado: 1 }, { de: p + 'V', a: p + 'B' }], rotulos: [] };
    // El radio del sector va rotulado sobre su borde recto de la izquierda, por fuera del sector (suelto, lo cruzaba la circunferencia
    // punteada y no se sabía a qué segmento iba: lector en frío, 23 dic).
    if (o.circulo) d.curvas.push({ puntos: Array.from({ length: 73 }, (_, i) => { const t = U.rad(5 * i); return [cx + G0 * Math.cos(t), cy + G0 * Math.sin(t), 0]; }), discontinua: true, grosor: 'fino' });
    if (o.th) d.rotulos.push({ x: cx, y: cy - ra - 0.3, texto: o.th });
    return d;
  }
  // Sector solo, en 2D, a escala de su radio: para los ejemplos.
  // La vista sale del sector: uno de más de 180° sube por encima de su vértice (el de 288° se salía del recuadro).
  function sectorFigura(g, th, alt, o = {}) {
    const k = 1.9 / g, d = sectorPartes(g, th, k, 0, 1.0, o), ys = d.regiones[0].puntos.map(q => q[1]);
    return Object.assign({ alt, tresD: { giro: 0, alza: 0 }, vista: { x: [-2.4, 2.4], y: [Math.min(...ys) - 0.7, Math.max(...ys) + 0.3] } }, d);
  }
  // El sector y, a su lado, el cono que arma (misma escala): r = g · θ/360.
  function sectorYCono(g, th, alt, o = {}) {
    const k = o.k || 1.45 / g, r = g * th / 360, h = Math.sqrt(Math.max(0, g * g - r * r));
    return Object.assign({ alt, tresD: TD, vista: { x: [-3.4, 3.4], y: [-1.9, 1.9] } },
      junta(sectorPartes(g, th, k, -1.6, 1.2, { g: o.g, th: o.th, circulo: o.circulo }), conoPartes(r, h, { k, dx: 1.75, y0: -0.9, pre: 'c', r: o.r, g: o.gc })));
  }
  // Tronco de cono abierto: un trozo de corona de radios G (grande) y G − g, con el ángulo θ = 360° · R/G.
  function coronaFigura(Rm, rm, g, alt, o = {}) {
    const G = g * Rm / (Rm - rm), Gc = G - g, th = 360 * Rm / G, k = 1.9 / G, cy = 1.0, de = 270 - th / 2, a = 270 + th / 2;
    const arc = (rad, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const t = U.rad(de + (a - de) * i / n); return [rad * k * Math.cos(t), cy + rad * k * Math.sin(t)]; });
    const ext = arc(G), int = arc(Gc);
    const ys = ext.concat(int).map(q => q[1]);   // la vista sale del trozo de corona (uno de más de 180° sube)
    return { alt, vista: { x: [-2.4, 2.4], y: [Math.min(-1.6, Math.min(...ys) - 0.3), Math.max(1.6, Math.max(...ys) + 0.3)] },
      puntos: [pt('A', ext[0], { sinPunto: true }), pt('B', int[0], { sinPunto: true }), pt('C', ext[48], { sinPunto: true }), pt('D', int[48], { sinPunto: true })],
      regiones: [{ puntos: [...ext, ...int.slice().reverse()], color: 'h', opacidad: 0.2, sinBorde: true }],
      curvas: [{ puntos: ext }, { puntos: int }],
      segmentos: [{ de: 'B', a: 'A', texto: o.g }, { de: 'D', a: 'C' }] };
  }

  const D_TH = ['Ángulo del sector: θ = 360° · ', { frac: [dO('r'), 'g'] }, '.'];
  const D_ALC = ['Área lateral del cono: ', AL, ' = π', dO('r'), 'g.'];
  const D_ATC = ['Área total del cono: ', AT, ' = π', dO('r'), 'g + π', { sup: [dO('r'), '2'] }, '.'];
  const D_ALT = ['Área lateral del tronco de cono: ', AL, ' = π(', dO('R'), ' + ', dO('r'), ')g.'];
  const D_SEC = ['Área de un sector de radio g y ángulo θ: ', { frac: ['θ', '360°'] }, ' · π', { sup: ['g', '2'] }, '.'];

  // Ejemplos de la idea 3. Cuentas rehechas en solidos-de-revolucion.test.js.
  const EJ3 = [
    { nivel: 1, titulo: 'El ángulo del sector',
      figura: fig(conoFigura(5, Math.sqrt(119), 'Un cono de 5 cm de radio y 12 cm de generatriz.', { r: '5 cm', g: '12 cm' })),
      enunciado: 'Un cono tiene 5 cm de radio y 12 cm de generatriz. Si se corta por una generatriz y se abre, ¿qué ángulo tiene el sector?',
      datos: [D_TH],
      solucion: [{ texto: 'El sector tiene radio 12 cm y su arco es el borde de la base:', ecuacion: junto(['θ = 360° · ', { frac: [dO('5'), '12'] }, ' = 150°']) }],
      respuesta: ['150°'] },
    { nivel: 1, titulo: 'El área lateral',
      enunciado: 'Un cono tiene 5 cm de radio y 13 cm de generatriz. ¿Cuánto mide su área lateral?',
      datos: [D_ALC],
      solucion: [{ texto: 'Radio por generatriz por π:', ecuacion: junto([AL, ' = π · ', dO('5'), ' · 13 = ', dA('65π cm²')]) }],
      respuesta: [dA('65π cm²')] },
    { nivel: 1, titulo: 'El radio de la base',
      figura: fig(sectorFigura(10, 216, 'Un sector de cartulina de 10 cm de radio y 216°.', { g: '10 cm', th: '216°' })),
      enunciado: 'Con un sector de cartulina de 10 cm de radio y 216° se arma un cono. ¿Qué radio tiene su base?',
      datos: [D_TH],
      solucion: [{ texto: 'Se despeja r de la relación del ángulo:', ecuacion: junto(['216° = 360° · ', { frac: [dO('r'), '10'] }, FL, dO('r'), ' = 10 · ', { frac: ['216', '360'] }, ' = ', dO('6 cm')]) }],
      respuesta: [dO('6 cm')] },
    { nivel: 1, titulo: 'Un cono cerrado',
      enunciado: 'Un cono de madera tiene 3 cm de radio y 7 cm de generatriz. ¿Cuánto mide toda su superficie, con la base?',
      datos: [D_ATC],
      solucion: [{ texto: 'La parte curva y la base:', ecuacion: junto(['π · 3 · 7 + π · 3² = 21π + 9π']) },
        { texto: 'Se suman:', ecuacion: junto([AT, ' = ', dA('30π cm²')]) }],
      respuesta: [dA('30π cm²')] },
    { nivel: 1, titulo: 'Un gorro de payaso',
      figura: fig(conoFigura(6, 8, 'Un gorro de 6 cm de radio y 8 cm de alto; su generatriz no se conoce.', { r: '6 cm', h: '8 cm', g: '?' })),
      enunciado: 'Un gorro de payaso tiene forma de cono de 6 cm de radio y 8 cm de alto. ¿Cuánta cartulina lleva?',
      datos: [D_G, D_ALC],
      solucion: [{ texto: 'El área lateral pide la generatriz, no la altura:', ecuacion: junto(['g = √(6² + 8²) = 10 cm']) },
        { texto: 'Entonces:', ecuacion: junto([AL, ' = π · ', dO('6'), ' · 10 = ', dA('60π cm²')]) }],
      respuesta: [dA('60π cm²')] },
    { nivel: 2, titulo: 'Con medio círculo',
      figura: fig(sectorFigura(16, 180, 'Medio círculo de cartulina de 16 cm de radio.', { g: '16 cm', th: '180°' })),
      enunciado: 'Con medio círculo de cartulina de 16 cm de radio se arma un cono. ¿Qué radio tiene su base?',
      datos: [D_TH],
      solucion: [{ texto: 'El arco de medio círculo mide la mitad de 2π · 16, es decir, 16π cm. Ese arco da la vuelta a la base:', ecuacion: junto(['2π', dO('r'), ' = 16π', FL, dO('r'), ' = ', dO('8 cm')]) },
        { texto: 'La generatriz, 16 cm, es el doble del radio: es un cono equilátero.' }],
      respuesta: [dO('8 cm')] },
    { nivel: 2, titulo: 'Una pantalla de lámpara',
      figura: fig(coronaFigura(10, 6, 5, 'La pantalla abierta: un trozo de corona circular cuyo borde recto mide 5 cm.', { g: '5 cm' })),
      enunciado: 'Una pantalla de lámpara es un tronco de cono sin tapas, de radios 10 cm y 6 cm y generatriz de 5 cm. ¿Cuánta tela lleva?',
      datos: [D_ALT],
      solucion: [{ texto: 'Abierta, la pantalla es un trozo de corona. Su área:', ecuacion: junto([AL, ' = π · (', dO('10'), ' + ', dO('6'), ') · 5 = ', dA('80π cm²')]) }],
      respuesta: [dA('80π cm²')] },
    { nivel: 2, titulo: 'Del sector al volumen',
      figura: fig(sectorFigura(10, 288, 'Un sector de 10 cm de radio y 288°.', { g: '10 cm', th: '288°' })),
      enunciado: 'Con un sector de 10 cm de radio y 288° se arma un cono. ¿Qué volumen tiene?',
      datos: [D_TH, D_G, D_VC],
      solucion: [{ texto: 'El radio de la base:', ecuacion: junto([dO('r'), ' = 10 · ', { frac: ['288', '360'] }, ' = 8 cm']) },
        { texto: 'La generatriz es el radio del sector, 10 cm; la altura:', ecuacion: junto([dI('h'), ' = √(10² − 8²) = 6 cm']) },
        { texto: 'El volumen:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 8² · 6', '3'] }, ' = ', dF('128π cm³')]) }],
      respuesta: [dF('128π cm³')] },
    { nivel: 2, titulo: 'El papel de un embudo',
      enunciado: 'Un embudo de papel es un tronco de cono de radios 9 cm y 3 cm, con generatriz de 10 cm. ¿Cuánto papel tiene?',
      datos: [D_ALT],
      solucion: [{ texto: 'Su pared abierta es un trozo de corona:', ecuacion: junto([AL, ' = π · (', dO('9'), ' + ', dO('3'), ') · 10 = ', dA('120π cm²')]) }],
      respuesta: [dA('120π cm²')] },
    { nivel: 2, titulo: 'Pintar un cono',
      enunciado: 'Se pinta entero un cono de madera de 4 cm de radio y 6 cm de generatriz, con su base. ¿Qué área se pinta?',
      datos: [D_ATC],
      solucion: [{ texto: 'La parte curva y la base:', ecuacion: junto(['π · 4 · 6 + π · 4² = 24π + 16π']) },
        { texto: 'En total:', ecuacion: junto([AT, ' = ', dA('40π cm²')]) }],
      respuesta: [dA('40π cm²')] },
    { nivel: 3, titulo: 'Un cuarto de círculo',
      figura: fig(sectorFigura(20, 90, 'Un cuarto de círculo de 20 cm de radio.', { g: '20 cm', th: '90°' })),
      enunciado: 'Con un cuarto de círculo de 20 cm de radio se arma un cono. ¿Qué radio tiene su base?',
      datos: [D_TH],
      alternativas: ['10 cm', '5 cm', '20 cm', '10π cm'],
      solucion: [{ texto: 'El arco del cuarto de círculo mide 2π · 20 ÷ 4 = 10π cm y es el borde de la base:', ecuacion: junto(['2π', dO('r'), ' = 10π', FL, dO('r'), ' = ', dO('5 cm')]) },
        { texto: '10 cm divide el radio entre 2 en vez de entre 4; 20 cm es la generatriz; 10π cm es el largo del arco, no el radio.' }],
      respuesta: [dO('5 cm')] },
    { nivel: 3, titulo: 'La altura del cono',
      figura: fig(sectorFigura(15, 216, 'Un sector de 15 cm de radio y 216°.', { g: '15 cm', th: '216°' })),
      enunciado: 'Con un sector de 15 cm de radio y 216° se arma un cono. ¿Qué altura tiene?',
      datos: [D_TH, D_G],
      alternativas: ['9 cm', '15 cm', '6 cm', '12 cm'],
      solucion: [{ texto: 'El radio de la base:', ecuacion: junto([dO('r'), ' = 15 · ', { frac: ['216', '360'] }, ' = 9 cm']) },
        { texto: 'La generatriz es 15 cm:', ecuacion: junto([dI('h'), ' = √(15² − 9²) = √144 = ', dI('12 cm')]) },
        { texto: '9 cm es el radio; 15 cm, la generatriz; 6 cm resta sin cuadrados: 15 − 9.' }],
      respuesta: [dI('12 cm')] },
    { nivel: 3, titulo: 'El tronco cerrado',
      enunciado: 'Un tronco de cono macizo tiene radios de 6 cm y 3 cm y generatriz de 5 cm. ¿Cuánto mide toda su superficie, con sus dos bases?',
      datos: [['Área lateral del tronco de cono: ', AL0, ' = π(', dO('R'), ' + ', dO('r'), ')g.'], ['Área de una base: π', { sup: [dO('r'), '2'] }, '.']],
      alternativas: ['90π cm²', '45π cm²', '81π cm²', '54π cm²'],
      solucion: [{ texto: 'La pared:', ecuacion: junto([AL0, ' = π · (6 + 3) · 5 = 45π cm²']) },
        { texto: 'Las dos bases: π · 6² + π · 3² = 36π + 9π = 45π cm². En total, ', ecuacion: junto([AT, ' = ', dA('90π cm²')]) },
        { texto: '45π cm² es solo la pared; 81π cm² le suma solo la base grande; 54π cm², solo la chica.' }],
      respuesta: [dA('90π cm²')] },
    { nivel: 3, titulo: 'Del área al volumen',
      enunciado: 'Un cono de 3 cm de radio tiene 15π cm² de área lateral. ¿Cuál es su volumen?',
      datos: [D_ALC, D_G, D_VC],
      alternativas: ['45π cm³', '15π cm³', '36π cm³', '4π cm³', '12π cm³'],
      solucion: [{ texto: 'De π · 3 · g = 15π sale g = 5 cm. La altura:', ecuacion: junto([dI('h'), ' = √(5² − 3²) = 4 cm']) },
        { texto: 'El volumen:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 3² · 4', '3'] }, ' = ', dF('12π cm³')]) },
        { texto: '15π cm³ usa la generatriz como altura; 45π cm³, además, no divide entre 3; 36π cm³ no divide entre 3; 4π cm³ no eleva el radio al cuadrado.' }],
      respuesta: [dF('12π cm³')] },
    { nivel: 3, titulo: 'Un sector de 240°',
      figura: fig(sectorFigura(6, 240, 'Un sector de 6 cm de radio y 240°.', { g: '6 cm', th: '240°' })),
      enunciado: 'Con un sector circular de 6 cm de radio y 240° se arma un cono. ¿Qué volumen tiene?',
      datos: [D_TH, D_G, D_VC],
      alternativas: ['32π cm³', '16√5π cm³', '32√5π/3 cm³', '96π cm³'],
      solucion: [{ texto: 'El radio de la base: r = 6 · 240 ÷ 360 = 4 cm. La altura:', ecuacion: junto([dI('h'), ' = √(6² − 4²) = √20 = 2√5 cm']) },
        { texto: 'El volumen:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 4² · 2√5', '3'] }, ' = ', dF('32√5π/3 cm³')]) },
        { texto: '32π cm³ usa la generatriz, 6 cm, como altura; 96π cm³, además, no divide entre 3; 16√5π cm³ divide entre 2 en vez de entre 3.' }],
      respuesta: [dF('32√5π/3 cm³'), ', unos 74,9 cm³'] },
  ];

  // «Ahora tú» de la idea 3. Tipos: el ángulo del sector, el radio de la base, el área lateral (con g o con h), el área
  // total y el tronco abierto.
  const PARES_RG = [[2, 9], [3, 8], [5, 9], [3, 10], [4, 9], [7, 12], [5, 8], [2, 5], [3, 4], [7, 10], [9, 20], [1, 6]];
  function casoAngulo3(r) {
    const [rr, g] = r.de(PARES_RG), th = 360 * rr / g, texto = x => `${Math.abs(x * 10 - Math.round(x * 10)) < 1e-9 ? '' : '≈ '}${f(x, 1)}°`;
    return { pregunta: `Un cono de ${rr} cm de radio y ${g} cm de generatriz se abre cortándolo por una generatriz. ¿Qué ángulo tiene el sector?`,
      datos: [D_TH],
      opciones: ops({ valor: th, texto: texto(th) }, [
        { id: 'mitad', valor: 180 * rr / g, texto: texto(180 * rr / g), error: 'GE-REV-SECTOR', siFuera: `Usaste 180° en lugar de 360°: el sector sale de un círculo entero, y así queda ${texto(180 * rr / g)}.` },
        { id: 'inv', valor: 360 * (g - rr) / g, texto: texto(360 * (g - rr) / g), error: 'GE-REV-SECTOR', siFuera: `${texto(360 * (g - rr) / g)} es lo que se recorta y sobra del círculo, no el sector que forma el cono.` },
        { id: 'arco', valor: 2 * Math.PI * rr, texto: `${f(2 * Math.PI * rr, 1)}°`, error: 'GE-REV-SECTOR', siFuera: `Tomaste el largo del arco, 2π · ${rr} ≈ ${f(2 * Math.PI * rr, 1)} cm, como si fuera el ángulo. El ángulo es la fracción r/g de 360°.` },
        { id: 'rg', valor: rr * g, texto: `${rr * g}°`, error: 'GE-REV-SECTOR', siFuera: `Multiplicaste ${rr} · ${g} = ${rr * g}; el ángulo es la fracción r/g de 360°.` },
      ], texto),
      solucion: { texto: 'El arco del sector da la vuelta a la base:', ecuacion: junto([`θ = 360° · ${rr}/${g} `, Math.abs(th * 10 - Math.round(th * 10)) < 1e-9 ? '= ' : '≈ ', `${f(th, 1)}°`]) } };
  }
  function casoRadio3(r) {
    const g = r.de([6, 9, 10, 12, 15, 18, 20, 24]), th = r.de([60, 90, 120, 144, 180, 216, 240, 270, 300]), rr = g * th / 360;
    if (!Number.isInteger(rr * 10)) return casoRadio3(r);
    return { pregunta: `Con un sector de cartulina de ${g} cm de radio y ${th}° se arma un cono. ¿Qué radio tiene su base?`,
      datos: [D_TH],
      opciones: ops({ valor: rr, texto: `${f(rr)} cm` }, [
        { id: 'g', valor: g, error: 'GE-REV-SECTOR', siFuera: `${g} cm es el radio del sector: en el cono es la generatriz, no el radio de la base.` },
        { id: 'arco', valor: 2 * Math.PI * rr, texto: `${f(2 * rr)}π cm`, error: 'GE-REV-SECTOR', siFuera: `${f(2 * rr)}π cm es el largo del arco, que da la vuelta a la base. El radio sale de dividirlo entre 2π.` },
        { id: 'mitad', valor: rr / 2, error: 'GE-REV-SECTOR', siFuera: `El arco del sector es la circunferencia de la base, 2πr: no hay que dividir otra vez entre 2. Así sale ${f(rr / 2)} cm.` },
        { id: 'doble', valor: 2 * rr, error: 'GE-REV-SECTOR', siFuera: `${f(2 * rr)} cm sería el diámetro de la base, no su radio.` },
      ], x => `${f(x)} cm`),
      solucion: { texto: 'Se despeja r:', ecuacion: junto([dO('r'), ` = ${g} · ${th}/360 = `, dO(`${f(rr)} cm`)]) } };
  }
  function casoLateral3(r) {
    const conH = r() < 0.5, [a, b, c] = r.de(TRIPLES), rr = a, h = b, g = c;
    const dato = conH ? `${rr} cm de radio y ${h} cm de altura` : `${rr} cm de radio y ${g} cm de generatriz`;
    const obj = r.de(['Un gorro de fiesta', 'Un cucurucho de papel', 'Un cono de tránsito hueco']);
    return { pregunta: `${obj} tiene forma de cono de ${dato}. ¿Cuánto mide su superficie lateral?`,
      datos: conH ? [D_G, D_ALC] : [D_ALC],
      opciones: ops({ valor: rr * g, texto: `${pi(rr * g)} cm²` }, [
        { id: 'dos', valor: 2 * rr * g, error: 'GE19', siFuera: `2πrg = ${pi(2 * rr * g)} cm² sería si el sector fuera un rectángulo como la etiqueta de la lata. El sector es la mitad de eso.` },
        conH ? { id: 'h', valor: rr * h, error: 'G-ALT', siFuera: `Usaste la altura, ${h} cm, en lugar de la generatriz, ${g} cm: el área lateral va por el borde.` }
          : { id: 'base', valor: rr * rr, error: 'G-CIR', siFuera: `π · ${rr}² = ${pi(rr * rr)} cm² es la base, no la pared.` },
        { id: 'tot', valor: rr * g + rr * rr, error: 'G-TAPA', siFuera: `Le sumaste la base, π · ${rr}²: eso es el área total, ${pi(rr * g + rr * rr)} cm².` },
        { id: 'g2', valor: g * g, error: 'GE-REV-SECTOR', siFuera: `π · ${g}² = ${pi(g * g)} cm² es el círculo entero de cartulina; el sector es solo una parte.` },
      ], x => `${pi(x)} cm²`),
      solucion: { texto: conH ? `Primero la generatriz: g = √(${rr}² + ${h}²) = ${g} cm. Después:` : 'Radio por generatriz por π:', ecuacion: junto([AL, ` = π · ${rr} · ${g} = `, dA(`${pi(rr * g)} cm²`)]) } };
  }
  function casoTotal3(r) {
    const rr = r.ent(2, 8), g = rr + r.ent(1, 9), T = rr * g + rr * rr;
    return { pregunta: `Se forra por completo, con su base, un cono de ${rr} cm de radio y ${g} cm de generatriz. ¿Cuánto papel se usa?`,
      datos: [D_ATC],
      opciones: ops({ valor: T, texto: `${pi(T)} cm²` }, [
        { id: 'lat', valor: rr * g, error: 'G-TAPA', siFuera: `${pi(rr * g)} cm² es solo la parte curva: falta la base, π · ${rr}².` },
        { id: 'dos', valor: 2 * rr * g + rr * rr, error: 'GE19', siFuera: `La parte curva es πrg, no 2πrg: con el 2 sale ${pi(2 * rr * g + rr * rr)} cm².` },
        { id: 'dosb', valor: rr * g + 2 * rr * rr, error: 'G-TAPA', siFuera: `El cono tiene una sola base: con dos sale ${pi(rr * g + 2 * rr * rr)} cm².` },
        { id: 'diam', valor: rr * g + 4 * rr * rr, error: 'G-RAD', siFuera: 'En la base va el radio al cuadrado, no el diámetro.' },
      ], x => `${pi(x)} cm²`),
      solucion: { texto: 'La parte curva y la base:', ecuacion: junto([AT, ` = π · ${rr} · ${g} + π · ${rr}² = `, dA(`${pi(T)} cm²`)]) } };
  }
  function casoCorona3(r) {
    // La generatriz es más larga que la diferencia de los radios: si no, el tronco no existe (auditoría, 23 dic: salían
    // radios 8 y 3 con generatriz 4).
    const rm = r.ent(2, 6), Rm = rm + r.ent(2, 6), g = r.ent(Rm - rm + 1, 12), A = (Rm + rm) * g;
    return { pregunta: `${r.de(['Una pantalla de lámpara', 'Un balde sin fondo', 'Un embudo de papel'])} es un tronco de cono sin tapas de radios ${Rm} cm y ${rm} cm y generatriz de ${g} cm. ¿Cuánto material tiene su pared?`,
      datos: [D_ALT],
      opciones: ops({ valor: A, texto: `${pi(A)} cm²` }, [
        { id: 'dos', valor: 2 * A, error: 'GE19', siFuera: `Con 2π(R + r)g sale ${pi(2 * A)} cm², el doble: el trozo de corona es como un trapecio, con la semisuma de los bordes.` },
        { id: 'grande', valor: Rm * g, error: 'GE-REV-TRONCO', siFuera: `Usaste solo el radio mayor: π · ${Rm} · ${g} = ${pi(Rm * g)} cm². Van los dos radios.` },
        { id: 'resta', valor: (Rm - rm) * g, error: 'GE-REV-TRONCO', siFuera: `Los radios se suman, no se restan: π(${Rm} − ${rm}) · ${g} = ${pi((Rm - rm) * g)} cm² es demasiado poco.` },
        { id: 'tapas', valor: A + Rm * Rm + rm * rm, error: 'G-TAPA', siFuera: 'Sumaste las dos tapas, pero el tronco no tiene tapas.' },
      ], x => `${pi(x)} cm²`),
      solucion: { texto: 'La pared abierta es un trozo de corona:', ecuacion: junto([AL, ` = π · (${Rm} + ${rm}) · ${g} = `, dA(`${pi(A)} cm²`)]) } };
  }
  const PRED3 = 'Con el sector del juego, de 12 cm de radio y 120°, se arma un gorro de 4 cm de radio. ¿Cuánta cartulina tiene su superficie?';
  const GORROS = [[3, 4, 5], [8, 6, 10], [5, 12, 13], [7, 24, 25], [9, 12, 15], [8, 15, 17]];
  const PANTALLAS = [[12, 8, 5], [15, 9, 10], [10, 4, 8], [14, 6, 10], [9, 5, 6], [11, 7, 5]];
  function resuelveDes(s) {
    if (s % 2 === 0) {
      const [rr, h, g] = GORROS[(s / 2) % GORROS.length], th = 360 * rr / g;
      return {
        enunciado: `Se quiere armar un gorro de cartulina de ${rr} cm de radio y ${h} cm de alto. ¿Qué ángulo debe tener el sector que se recorta?`,
        datos: [D_G, D_TH],
        dibujo: fig(conoFigura(rr, h, `El gorro: un cono de ${rr} cm de radio y ${h} cm de alto.`, { r: `${rr} cm`, h: `${h} cm`, g: '?' })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el ángulo del sector de cartulina que, enrollado, forma el gorro.' },
          { tipo: 'datos', texto: `El radio de la base es ${rr} cm y la altura, ${h} cm. El radio del sector será la generatriz, que todavía no se conoce.` },
          { tipo: 'regla', texto: 'El arco del sector da la vuelta a la base, así que el sector es la fracción r/g de un círculo:', ecuacion: junto(['θ = 360° · ', { frac: [dO('r'), 'g'] }]) },
          { tipo: 'cuentas', texto: 'Primero la generatriz y después el ángulo:', ecuacion: junto([`g = √(${rr}² + ${h}²) = ${g}`, FL, `θ = 360° · ${rr}/${g} ${Number.isInteger(th) ? '=' : '≈'} ${f(th, 1)}°`]) },
          { tipo: 'sentido', texto: `El radio es ${f(rr / g * 100, 0)} % de la generatriz, y el sector es ese mismo porcentaje del círculo.` },
        ],
        respuesta: [`${Number.isInteger(th) ? '' : 'unos '}${f(th, 1)}°`],
      };
    }
    const [Rm, rm, g] = PANTALLAS[((s - 1) / 2) % PANTALLAS.length], A = (Rm + rm) * g;
    return {
      enunciado: `Una pantalla de lámpara es un tronco de cono sin tapas: ${2 * Rm} cm de diámetro abajo, ${2 * rm} cm arriba y ${g} cm de borde inclinado. ¿Cuánta tela lleva, sin contar costuras?`,
      datos: [D_ALT, 'El radio es la mitad del diámetro.'],
      dibujo: fig(coronaFigura(Rm, rm, g, `La pantalla abierta: un trozo de corona cuyo borde recto mide ${g} cm.`, { g: `${g} cm` })),
      pasos: [
        { tipo: 'pide', texto: 'Piden la tela de la pared de un tronco de cono: su área lateral.' },
        { tipo: 'datos', texto: `Los radios son ${Rm} cm y ${rm} cm. El borde inclinado es la generatriz: ${g} cm.` },
        { tipo: 'regla', texto: 'Abierta, la pared es un trozo de corona: como un trapecio, con la semisuma de los dos bordes curvos por la generatriz.', ecuacion: junto([AL, ' = π(', dO('R'), ' + ', dO('r'), ')g']) },
        { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: junto([AL, ` = π · (${Rm} + ${rm}) · ${g} = `, dA(`${pi(A)} cm²`)]) },
        { tipo: 'sentido', texto: `Son unos ${f(A * Math.PI, 0)} cm². El borde de abajo mide ${pi(2 * Rm)} cm y el de arriba, ${pi(2 * rm)} cm.` },
      ],
      respuesta: [dA(`${pi(A)} cm²`)],
    };
  }

  // En el mundo (idea 3). Snyder, «Map Projections: A Working Manual», USGS Professional Paper 1395 (1987): el cono y
  // el cilindro se desarrollan en el plano sin estirarse; la esfera no. Leído en la segunda auditoría (23 dic 2026) en
  // archive.org/details/Snyder1987MapProjectionsAWorkingManual: «three types of developable surfaces… the cylinder, the
  // cone, and the plane»; «If the cone is cut along one meridian and unrolled, a conic projection results».
  const MUNDO_DES = {
    hecho: 'Los mapas se dibujan sobre conos y cilindros',
    parrafos: [
      'Una cáscara de naranja no se puede aplanar sin romperla. A la esfera le pasa lo mismo: no hay manera de extenderla sobre una mesa sin estirarla o rasgarla.',
      'El cono y el cilindro sí se abren sin deformarse. Por eso muchos mapas proyectan la Tierra sobre un cono de papel que la envuelve y después lo abren: el mapa queda dibujado en un sector circular.',
    ],
    figura: fig(sectorYCono(10, 252, 'Un sector de papel de 10 cm de radio y el cono que forma al enrollarse: así se abre el cono de un mapa.', { g: 'g' })),
    pregunta: {
      texto: 'Un cono de papel para un mapa tiene 10 cm de generatriz y 5 cm de radio. Abierto, ¿qué parte de un círculo es?',
      opciones: [
        { id: 'c', texto: 'La mitad', correcta: true },
        { id: 'cuarto', texto: 'Un cuarto', error: 'GE-REV-SECTOR', siFuera: 'El radio es la mitad de la generatriz, y el sector es esa misma fracción del círculo. Dividir dos veces entre 2 da un cuarto.' },
        { id: 'todo', texto: 'El círculo entero', error: 'GE-REV-SECTOR', siFuera: 'Con el círculo entero de 10 cm el arco mediría 20π cm, pero la base solo mide 10π cm de borde.' },
        { id: 'tres', texto: 'Tres cuartos', error: 'GE-REV-SECTOR', siFuera: 'El arco del sector es el borde de la base, 2π · 5 = 10π cm, y el círculo entero mide 20π cm: es la mitad.' },
      ],
      porque: 'θ = 360° · 5/10 = 180°: medio círculo. Es un cono equilátero.',
    },
    fuente: 'J. P. Snyder, «Map Projections: A Working Manual», USGS Professional Paper 1395, 1987.',
  };

  const desIdea = {
    id: 'desarrollo',
    titulo: 'Desarrollo del cono',
    pregunta: '¿Qué forma tiene un cono abierto?',
    temas: ['Desarrollos de superficies'],
    pieza: GF,
    aprendizaje: 'Abierto, un cono es un sector de radio g cuyo arco mide 2πr: su ángulo es 360° · r/g y su área lateral, πrg.',
    actividad: 'Abrir más o menos un sector de cartulina y ver el gorro que arma.',
    lee: {
      tarjetas: [
        { titulo: 'Un gorro de cartulina', texto: 'Para armar un gorro de fiesta se recorta un sector circular de cartulina y se juntan sus dos bordes rectos. El sector abierto se llama el desarrollo del cono.',
          pieza: GF, dibujo: fig(sectorYCono(12, 150, 'Un sector de cartulina y el gorro que forma al enrollarlo.', { g: 'g', th: 'θ', gc: 'g', r: 'r' })) },
        { titulo: 'Qué va a dónde', texto: 'El radio del sector se convierte en la generatriz del gorro. El arco curvo del sector se convierte en el borde de la base. La punta del sector es el vértice.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a abrir o cerrar un sector de 12 cm de radio. Mira cómo cambia el radio de la base del gorro cuando cambia el ángulo.' },
      ],
    },
    ejemplos: EJ3,
    juega: {
      pieza: GF,
      consigna: 'Un sector de cartulina de 12 cm de radio. Cambia su ángulo y mira el gorro.',
      mision: { texto: 'Arma un gorro cuya base tenga 8 cm de radio.', logrado: v => v.th === 240,
        bien: 'Con 240°, el arco mide 16π cm: justo el borde de una base de 8 cm.' },
      voz: 'El arco del sector es el borde de la base.',
      leyenda: [
        { s: 'θ', t: 'el ángulo del sector' },
        { s: 'g', t: 'el radio del sector: la generatriz, 12 cm' },
        { s: dO('r'), t: 'el radio de la base del gorro' },
      ],
      controles: [{ id: 'th', etiqueta: 'ángulo θ', min: 30, max: 330, paso: 30, inicio: 150, unidad: '°', decimales: 0 }],
      dibujo: v => ({ datos: sectorYCono(12, v.th, `Un sector de 12 cm de radio y ${v.th}°, y el gorro de ${f(12 * v.th / 360)} cm de radio que forma.`, { k: 0.12, g: 'g', th: `${v.th}°`, gc: 'g', r: 'r', circulo: true }), estado: {} }),
      lectura: v => [junto([dO('r'), ` = 12 · ${v.th}° ÷ 360° = `, dO(`${f(12 * v.th / 360)} cm`)])],
      minimo: 3,
    },
    predice: {
      pregunta: PRED3,
      datos: ['El círculo de cartulina entero, de 12 cm de radio: 144π cm².', 'La base del gorro: 4 cm de radio.'],
      voz: 'Piensa qué parte del círculo es el sector.',
      opciones: [
        { id: 'c', texto: '48π cm²', correcta: true },
        { id: 'base', texto: '16π cm², el círculo de la base', error: 'G-CIR', siFuera: 'Ese es el círculo del fondo, π · 4². El gorro no tiene fondo: su superficie es la cartulina del sector, que es mucho más grande.' },
        { id: 'dos', texto: '96π cm², como la etiqueta de la lata', error: 'GE19', siFuera: 'En la lata, la pared abierta era un rectángulo de 2πr por la altura. Aquí la pared abierta es un sector: se angosta hasta la punta.' },
        { id: 'todo', texto: '144π cm², todo el círculo', error: 'GE-REV-SECTOR', siFuera: 'Bien que la cartulina sale del círculo de 12 cm. Pero el gorro usa solo el sector, y lo demás se recorta.' },
      ],
      dibujo: fig(sectorYCono(12, 120, 'El sector de 12 cm de radio y 120° junto al gorro de 4 cm de radio que forma.', { g: '12 cm', th: '120°', r: '4 cm', circulo: true })),
      // El círculo de cartulina partido en tres sectores iguales de 120°: el del gorro es uno de ellos.
      revelar: fig((() => {
        const d = sectorYCono(12, 120, 'El círculo de cartulina partido en tres sectores iguales de 120°: el del gorro es uno de los tres, 48π de 144π cm².', { g: '12 cm', th: '120°', r: '4 cm', circulo: true });
        const k = 1.45 / 12, cx = -1.6, cy = 1.2, G0 = 12 * k;
        d.puntos.push(pt('sT', [cx, cy + G0, 0], { sinPunto: true }));
        d.segmentos.push({ de: 'sV', a: 'sT', discontinua: true, grosor: 'fino' });
        d.rotulos.push({ x: cx, y: cy - G0 * 0.62, texto: '48π cm²', color: 'h' });
        return d;
      })()),
      coincide: 'Coincide: 120° es un tercio del círculo, y un tercio de 144π es 48π cm².',
      noCoincide: 'Revisemos: el sector de 120° es un tercio del círculo de 144π cm². Su área es 48π cm².',
    },
    mira: {
      haz: ['Sigue el arco del sector', 'Compáralo con el círculo', 'Mide la cartulina', 'Piensa en un tronco de cono'],
      pieza: GF,
      datos: (() => {
        const d = sectorYCono(12, 120, 'El sector de 12 cm y 120° con su arco resaltado, y el gorro de 4 cm de radio con el borde de su base resaltado. Al final, un tronco de cono abierto en un trozo de corona.', { g: '12 cm', th: '120°', r: '4 cm', circulo: true });
        d.curvas[0] = Object.assign({}, d.curvas[0], { color: 'o', grosor: 'variable', desde: 1 });
        d.curvas.push({ puntos: circ(-0.9, 4 * 1.45 / 12).map(q => [q[0] + 1.75, q[1], q[2]]), color: 'o', grosor: 'variable', atras: true, desde: 1 });
        return d;
      })(),
      voz: 'La fracción del círculo es r/g.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El sector de 12 cm de radio y 120° arma un gorro de 4 cm de radio: el radio del sector es la generatriz.' },
        { estado: { corte: 1 }, texto: 'El arco del sector se enrolla y forma el borde de la base. Los dos miden lo mismo: 2π · 4 = 8π cm.', ecuacion: junto(['arco = 2π', dO('r')]) },
        { estado: { corte: 2 }, texto: 'El círculo entero de 12 cm tiene un borde de 24π cm. El arco es 8π de 24π: un tercio. El sector es la misma fracción del círculo.', ecuacion: junto([{ frac: ['θ', '360°'] }, ' = ', { frac: [dO('r'), 'g'] }, ' = ', { frac: ['4', '12'] }]) },
        { estado: { corte: 3 }, texto: 'El área del sector es esa fracción del círculo: un tercio de 144π cm² es 48π cm². En general, la fracción r/g de πg² da πrg.', ecuacion: junto([AL, ' = ', { frac: [dO('r'), 'g'] }, ' · π', { sup: ['g', '2'] }, ' = π', dO('r'), 'g']) },
        { estado: { corte: 4 }, texto: 'Un tronco de cono abierto es un sector grande menos uno chico: un trozo de corona. Su área es π(R + r)g.', ecuacion: junto([AL, ' = π(', dO('R'), ' + ', dO('r'), ')g']) },
      ],
    },
    regla: {
      texto: 'Abierto por una generatriz, un cono recto es un sector circular: su radio es la generatriz g y su arco, el borde de la base, 2πr. El sector es la fracción r/g del círculo. El tronco de cono abre en un trozo de corona.',
      ecuacion: [{ llave: junto(['θ = 360° · ', { frac: [dO('r'), 'g'] }, SEP, AL, ' = π', dO('r'), 'g', SEP, AT0, ' = π', dO('r'), 'g + π', { sup: [dO('r'), '2'] }]), nota: 'cono' }, '   ',
        { llave: junto([{ sub: ['A', 'L'] }, ' = π(', dO('R'), ' + ', dO('r'), ')g']), nota: 'tronco de cono' }],
      condicion: 'el cono es recto, con todas sus generatrices de igual largo, y el ángulo θ está en grados.',
      voz: 'Radio del sector: g. Arco del sector: 2πr.',
      dibujo: fig(sectorYCono(12, 150, 'Un sector de radio g y ángulo θ y el cono que forma: el radio del sector es la generatriz y el arco es el borde de la base.', { g: 'g', th: 'θ', gc: 'g', r: 'r' })),
    },
    mundo: MUNDO_DES,
    resuelve: { pieza: GF, generar: resuelveDes },
    ahoraTu: {
      pieza: GF,
      voz: 'El radio del sector es la generatriz, no el radio de la base.',
      generar(s) { return conCuatro([casoAngulo3, casoRadio3, casoLateral3, casoTotal3, casoCorona3][s % 5], azar(s + 7), firmasDe(EJ3, [PRED3])); },
    },
  };

  // ======================= Idea 4: superficie esférica, zona y casquete =======================
  // Cambia: el grosor de una rodaja del medio de la naranja · Permanece: el radio, 5 cm · Progresa: la cáscara y la
  // banda del tarro que la envuelve · Se reserva: una rodaja junto a la punta (el juego solo corta en el medio) · Debe
  // verse: la cáscara de una rodaja es la banda del tarro: 2πRh.
  // Corte por el eje de una esfera de radio R (2D, a escala), con franjas entre planos horizontales. franjas: [[y1, y2],
  // ...] en cm desde el centro (y1 < y2); la zona va en carmín. o.tarro: el cilindro que la envuelve, discontinuo;
  // o.banda: la banda del tarro de cada franja; o.h: rótulos de la altura de cada franja; o.R: rótulo del radio;
  // o.cortes: los radios de los círculos de corte, con rótulo.
  function zonaCorte(R, franjas, alt, o = {}) {
    const k = (o.lugar || 1.7) / R, Rk = R * k, ang = y => U.grados(Math.asin(Math.max(-1, Math.min(1, y / R))));
    const d = { alt, vista: o.vista || { x: [-2.6, 2.6], y: [-2.1, 2.1] }, puntos: [pt('O', [0, 0], { sinPunto: !o.centro })],
      circulos: [{ centro: 'O', r: Rk }], regiones: [], segmentos: [], curvas: [], rotulos: [] };
    // El tarro: paredes llenas, tapa y fondo punteados, y su nombre arriba (punteado entero no se reconocía: lector en frío).
    if (o.tarro) d.segmentos.push({ de: 'T0', a: 'T1', grosor: 'fino' }, { de: 'T2', a: 'T3', grosor: 'fino' }, { de: 'T1', a: 'T3', discontinua: true, grosor: 'fino' }, { de: 'T0', a: 'T2', discontinua: true, grosor: 'fino' }),
      d.rotulos.push({ x: -Rk, y: Rk + 0.22, texto: 'tarro', ancla: 'start' }),
      d.puntos.push(pt('T0', [-Rk, -Rk], { sinPunto: true }), pt('T1', [-Rk, Rk], { sinPunto: true }), pt('T2', [Rk, -Rk], { sinPunto: true }), pt('T3', [Rk, Rk], { sinPunto: true }));
    franjas.forEach(([y1, y2], i) => {
      const a = y1 * k, b = y2 * k, sa = Math.sqrt(Math.max(0, Rk * Rk - a * a)), sb = Math.sqrt(Math.max(0, Rk * Rk - b * b)), A = ang(y1), B = ang(y2);
      const der = U.arco([0, 0], Rk, A, B, 24), izq = U.arco([0, 0], Rk, 180 - B, 180 - A, 24);
      d.regiones.push({ puntos: [[-sa, a], [sa, a], ...der, [sb, b], [-sb, b], ...izq], color: 'h', opacidad: 0.13, sinBorde: true });
      d.curvas.push({ puntos: der, color: 'h', grosor: 'variable' }, { puntos: izq, color: 'h', grosor: 'variable' });
      d.puntos.push(pt(`a${i}`, [-sa, a], { sinPunto: true }), pt(`b${i}`, [sa, a], { sinPunto: true }), pt(`c${i}`, [-sb, b], { sinPunto: true }), pt(`e${i}`, [sb, b], { sinPunto: true }),
        pt(`h${i}a`, [Rk + 0.28, a], { sinPunto: true }), pt(`h${i}b`, [Rk + 0.28, b], { sinPunto: true }), pt(`k${i}a`, [Rk, a], { sinPunto: true }), pt(`k${i}b`, [Rk, b], { sinPunto: true }),
        pt(`m${i}a`, [-Rk, a], { sinPunto: true }), pt(`m${i}b`, [-Rk, b], { sinPunto: true }), pt(`o${i}a`, [0, a], { sinPunto: true }), pt(`o${i}b`, [0, b], { sinPunto: true }));
      if (Math.abs(y1) < R - 1e-9) d.segmentos.push({ de: `a${i}`, a: `b${i}`, grosor: 'fino', discontinua: true });
      if (Math.abs(y2) < R - 1e-9) d.segmentos.push({ de: `c${i}`, a: `e${i}`, grosor: 'fino', discontinua: true });
      if (o.banda) d.segmentos.push({ de: `k${i}a`, a: `k${i}b`, grosor: 'variable' }, { de: `m${i}a`, a: `m${i}b`, grosor: 'variable' });
      if (o.h) d.segmentos.push({ de: `h${i}a`, a: `h${i}b`, color: 'i', grosor: 'variable', texto: o.h[i] || undefined });
      if (o.cortes && o.cortes[i]) {
        const [ya, yb] = [y1, y2], cual = Math.abs(ya) < R - 1e-9 && (Math.abs(yb) >= R - 1e-9 || Math.abs(ya) <= Math.abs(yb)) ? 'a' : 'b';
        d.segmentos.push({ de: `o${i}${cual}`, a: cual === 'a' ? `b${i}` : `e${i}`, color: 'o', discontinua: true, texto: o.cortes[i], lado: -1 });
      }
    });
    if (o.R) { const p = U.polar([0, 0], Rk, o.angR ?? 300); d.puntos.push(pt('RR', p, { sinPunto: true })); d.segmentos.push({ de: 'O', a: 'RR', color: 'o', texto: o.R }); }
    if (o.d) { d.puntos.push(pt('D1', [0, o.d[0] * k], { sinPunto: true })); d.segmentos.push({ de: 'O', a: 'D1', texto: o.d[1], lado: -1 }); }
    return d;
  }

  const D_AE = ['Área de la esfera: ', dA('A'), ' = 4π', { sup: [dO('R'), '2'] }, '.'];
  const D_AZ = ['Área de una zona o de un casquete: ', dA('A'), ' = 2π', dO('R'), dI('h'), '.'];
  const D_HU = ['Área de un huso de ángulo θ: ', junto([dA('A'), ' = 4π', { sup: [dO('R'), '2'] }, ' · θ/360°']), '.'];
  const D_CORTE = ['Corte a la distancia d del centro: ', junto([{ sup: [dO('r'), '2'] }, ' = ', { sup: [dO('R'), '2'] }, ' − ', { sup: ['d', '2'] }]), '.'];
  // Las mismas fórmulas con la A en tinta, para un ejercicio que ya tiene otra área en color.
  const D_AE0 = ['Área de la esfera: A = 4π', { sup: [dO('R'), '2'] }, '.'];

  // Ejemplos de la idea 4. Cuentas rehechas en solidos-de-revolucion.test.js.
  const EJ4 = [
    { nivel: 1, titulo: 'Toda la esfera',
      enunciado: 'Una pelota tiene 3 cm de radio. ¿Cuánto mide su superficie?',
      datos: [D_AE],
      solucion: [{ texto: 'Cuatro veces π por el radio al cuadrado:', ecuacion: junto([dA('A'), ' = 4π · ', dO('3'), '² = ', dA('36π cm²')]) }],
      respuesta: [dA('36π cm²'), ', unos 113 cm²'] },
    { nivel: 1, titulo: 'Una zona',
      figura: fig(zonaCorte(6, [[-1, 1]], 'Corte de una esfera de 6 cm de radio con una franja de 2 cm alrededor del centro.', { R: '6 cm', h: ['2 cm'] })),
      enunciado: 'Dos planos paralelos separados 2 cm cortan una esfera de 6 cm de radio. ¿Cuánto mide la zona entre ellos?',
      datos: [D_AZ],
      solucion: [{ texto: 'Solo importan el radio y la distancia entre los planos:', ecuacion: junto([dA('A'), ' = 2π · ', dO('6'), ' · ', dI('2'), ' = ', dA('24π cm²')]) }],
      respuesta: [dA('24π cm²')] },
    { nivel: 1, titulo: 'Un casquete',
      figura: fig(zonaCorte(10, [[7, 10]], 'Corte de una esfera de 10 cm de radio con un casquete de 3 cm de altura arriba.', { R: '10 cm', h: ['3 cm'] })),
      enunciado: 'A una esfera de 10 cm de radio se le corta un casquete de 3 cm de altura. ¿Cuánto mide su superficie curva?',
      datos: [D_AZ],
      solucion: [{ texto: 'El casquete es una zona con un solo plano:', ecuacion: junto([dA('A'), ' = 2π · ', dO('10'), ' · ', dI('3'), ' = ', dA('60π cm²')]) }],
      respuesta: [dA('60π cm²')] },
    { nivel: 1, titulo: 'Media esfera',
      enunciado: 'Una cúpula tiene forma de media esfera de 5 m de radio. ¿Cuánto mide su superficie curva?',
      datos: [D_AE],
      solucion: [{ texto: 'Es la mitad de la superficie de la esfera:', ecuacion: junto([dA('A'), ' = ', { frac: ['4π · 5²', '2'] }, ' = ', dA('50π m²')]) }],
      respuesta: [dA('50π m²')] },
    { nivel: 1, titulo: 'El radio desde el área',
      enunciado: 'La superficie de una esfera mide 100π cm². ¿Cuál es su radio?',
      datos: [D_AE],
      solucion: [{ texto: 'Se despeja el radio:', ecuacion: junto(['4π', { sup: [dO('R'), '2'] }, ' = 100π', FL, { sup: [dO('R'), '2'] }, ' = 25', FL, dO('R'), ' = ', dO('5 cm')]) }],
      respuesta: [dO('5 cm')] },
    { nivel: 2, titulo: 'Una pelota de cuero',
      enunciado: 'Una pelota de fútbol mide unos 22 cm de diámetro. ¿Cuánto cuero tiene su superficie, más o menos?',
      datos: [D_AE, 'El radio es la mitad del diámetro.', D_PI],
      solucion: [{ texto: 'El radio es 11 cm:', ecuacion: junto([dA('A'), ' = 4π · ', dO('11'), '² = 484π cm²']) },
        { texto: 'Con π ≈ 3,14 son unos 1520 cm².' }],
      respuesta: [dA('unos 1520 cm²')] },
    { nivel: 2, titulo: 'La altura del casquete',
      enunciado: 'Un casquete de una esfera de 5 cm de radio tiene 30π cm² de superficie. ¿Qué altura tiene?',
      datos: [D_AZ],
      solucion: [{ texto: 'Se despeja la altura:', ecuacion: junto(['2π · ', dO('5'), ' · ', dI('h'), ' = 30π', FL, dI('h'), ' = ', dI('3 cm')]) }],
      respuesta: [dI('3 cm')] },
    { nivel: 2, titulo: 'Entre dos cortes',
      figura: fig(zonaCorte(13, [[5, 12]], 'Corte de una esfera de 13 cm de radio con dos planos del mismo lado que cortan círculos de 12 cm y 5 cm de radio.', { R: '13 cm', cortes: ['12 cm'], h: ['?'] })),
      enunciado: 'Dos planos paralelos, del mismo lado del centro, cortan una esfera de 13 cm de radio en círculos de 12 cm y 5 cm de radio. ¿Cuánto mide la zona entre ellos?',
      datos: [D_CORTE, D_AZ],
      solucion: [{ texto: 'Las distancias de los planos al centro:', ecuacion: junto(['√(13² − 12²) = 5', Y, '√(13² − 5²) = 12']) },
        { texto: 'La altura de la zona es 12 − 5 = 7 cm:', ecuacion: junto([dA('A'), ' = 2π · ', dO('13'), ' · ', dI('7'), ' = ', dA('182π cm²')]) }],
      respuesta: [dA('182π cm²')] },
    { nivel: 2, titulo: 'Un huso',
      enunciado: 'Un huso esférico de una esfera de 6 cm de radio tiene un ángulo de 60°. ¿Cuánto mide?',
      datos: [D_HU],
      solucion: [{ texto: 'La esfera mide 4π · 6² = 144π cm². El huso es 60/360, un sexto:', ecuacion: junto([dA('A'), ' = ', { frac: ['144π', '6'] }, ' = ', dA('24π cm²')]) }],
      respuesta: [dA('24π cm²')] },
    { nivel: 2, titulo: 'Pintar una cúpula',
      enunciado: 'Se pinta por fuera una cúpula en forma de media esfera de 4 m de radio. Un litro de pintura cubre 10 m². ¿Cuántos litros hacen falta?',
      datos: [D_AE, D_PI],
      solucion: [{ texto: 'La cúpula es media esfera:', ecuacion: junto([dA('A'), ' = ', { frac: ['4π · 4²', '2'] }, ' = 32π m²']) },
        { texto: 'Son unos 100,5 m². A 10 m² por litro, hacen falta unos 10 litros.' }],
      respuesta: ['unos 10 litros'] },
    { nivel: 3, titulo: 'El casquete chico',
      figura: fig(zonaCorte(5, [[3, 5]], 'Corte de una esfera de 5 cm de radio por un plano que deja un círculo de 4 cm de radio.', { R: '5 cm', cortes: ['4 cm'], h: ['?'] })),
      enunciado: 'Un plano corta una esfera de 5 cm de radio en un círculo de 4 cm de radio. ¿Cuánto mide el casquete más pequeño?',
      datos: [D_CORTE, D_AZ],
      alternativas: ['80π cm²', '16π cm²', '30π cm²', '10π cm²', '20π cm²'],
      solucion: [{ texto: 'El plano está a d = √(5² − 4²) = 3 cm del centro, así que el casquete chico tiene 5 − 3 = 2 cm de altura:', ecuacion: junto([dA('A'), ' = 2π · ', dO('5'), ' · ', dI('2'), ' = ', dA('20π cm²')]) },
        { texto: '80π cm² es el casquete grande; 16π cm² es el círculo plano del corte; 30π cm² toma la distancia, 3 cm, como altura; 10π cm² olvida el 2.' }],
      respuesta: [dA('20π cm²')] },
    { nivel: 3, titulo: 'La franja del medio',
      figura: fig(zonaCorte(6, [[-2, 2]], 'Corte de una esfera de 6 cm de radio por dos planos a 2 cm del centro, uno arriba y otro abajo.', { R: '6 cm', h: ['?'] })),
      enunciado: 'Dos planos paralelos, a 2 cm del centro y a lados opuestos, cortan una esfera de 6 cm de radio. ¿Cuánto mide la zona entre ellos?',
      datos: [D_AZ],
      alternativas: ['48π cm²', '144π cm²', '96π cm²', '24π cm²'],
      solucion: [{ texto: 'Los planos están separados 2 + 2 = 4 cm:', ecuacion: junto([dA('A'), ' = 2π · ', dO('6'), ' · ', dI('4'), ' = ', dA('48π cm²')]) },
        { texto: '144π cm² es toda la esfera; 96π cm² son los dos casquetes juntos; 24π cm² usa h = 2.' }],
      respuesta: [dA('48π cm²')] },
    { nivel: 3, titulo: 'Desde el círculo máximo',
      enunciado: 'El círculo máximo de una esfera tiene 9π cm² de área. ¿Cuánto mide la superficie de la esfera?',
      datos: [D_AE0, ['Área de un círculo de radio r: π', { sup: [dO('r'), '2'] }, '.']],
      alternativas: ['9π cm²', '18π cm²', '36π cm²', '27π cm²'],
      solucion: [{ texto: 'El círculo máximo tiene el radio de la esfera:', ecuacion: junto(['π', { sup: [dO('R'), '2'] }, ' = 9π', FL, dO('R'), ' = 3 cm']) },
        { texto: 'La esfera mide 4π · 3² = 36π cm²: cuatro círculos máximos. 9π es el círculo; 18π, dos; 27π, tres.' }],
      respuesta: [dA('36π cm²')] },
    { nivel: 3, titulo: 'Un huso de 45°',
      enunciado: 'Una pelota de 4 cm de radio está pintada en gajos iguales de 45°. ¿Cuánto mide cada gajo?',
      datos: [D_HU],
      alternativas: ['16π cm²', '8π cm²', '2π cm²', '4π cm²'],
      solucion: [{ texto: 'La pelota mide 4π · 4² = 64π cm², y 45° es un octavo de vuelta:', ecuacion: junto([dA('A'), ' = ', { frac: ['64π', '8'] }, ' = ', dA('8π cm²')]) },
        { texto: '16π cm² divide entre 4, como si 45° fuera un cuarto de 180°; 2π cm² usa el círculo, π · 4², en lugar de la esfera; 4π cm² divide entre 16.' }],
      respuesta: [dA('8π cm²')] },
    { nivel: 3, titulo: 'La pared del tarro',
      enunciado: 'Una pelota de 4 cm de radio entra justa en un tarro cilíndrico: lo toca a los lados, arriba y abajo. ¿Cuánto mide la pared curva del tarro?',
      datos: [D_AL],
      alternativas: ['128π cm²', '32π cm²', '16π cm²', '64π cm²'],
      solucion: [{ texto: 'El tarro tiene 4 cm de radio y 8 cm de alto, el diámetro de la pelota:', ecuacion: junto([AL, ' = 2π · ', dO('4'), ' · ', dI('8'), ' = ', dA('64π cm²')]) },
        { texto: 'Es lo mismo que mide la pelota, 4π · 4². 128π usa el diámetro como radio; 32π toma la altura igual al radio; 16π es el círculo de la tapa.' }],
      respuesta: [dA('64π cm²')] },
  ];

  // «Ahora tú» de la idea 4. Tipos: la esfera entera (radio o diámetro), la zona y el casquete, el casquete desde el
  // círculo del corte, el huso y el radio desde el área.
  const CORTES = [[5, 4, 3], [5, 3, 4], [10, 8, 6], [10, 6, 8], [13, 12, 5], [13, 5, 12], [17, 15, 8], [17, 8, 15], [25, 24, 7], [25, 7, 24]];
  function casoEsfera4(r) {
    const R = r.ent(2, 12), diam = r() < 0.4, A = 4 * R * R;
    return { pregunta: `${r.de(['Una pelota', 'Una canica gigante', 'Un globo inflado', 'Una boya'])} tiene forma de esfera de ${diam ? `${2 * R} cm de diámetro` : `${R} cm de radio`}. ¿Cuánto mide su superficie?`,
      datos: [D_AE].concat(diam ? ['El radio es la mitad del diámetro.'] : []),
      opciones: ops({ valor: A, texto: `${pi(A)} cm²` }, [
        { id: 'circ', valor: R * R, error: 'G-CIR', siFuera: `π · ${R}² = ${pi(R * R)} cm² es el círculo máximo; la esfera mide cuatro de ellos.` },
        { id: 'dos', valor: 2 * R * R, error: 'G-CIR', siFuera: `2π · ${R}² = ${pi(2 * R * R)} cm² es solo media esfera.` },
        diam ? { id: 'diam', valor: 4 * A, error: 'G-RAD', siFuera: `Usaste el diámetro, ${2 * R} cm, como radio: así sale ${pi(4 * A)} cm², cuatro veces más.` }
          : { id: 'vol', valor: 4 * R ** 3 / 3, error: 'GE14', siFuera: `Elevaste el radio al cubo, como en un volumen: ${pi(4 * R ** 3 / 3)} no es un área.` },
        { id: 'sinc', valor: 4 * R, error: 'GE19', siFuera: `El radio va al cuadrado: 4π · ${R}², no 4π · ${R}.` },
      ], x => `${pi(x)} cm²`),
      solucion: { texto: diam ? `Con el radio, ${R} cm:` : 'Cuatro círculos máximos:', ecuacion: junto([dA('A'), ` = 4π · ${R}² = `, dA(`${pi(A)} cm²`)]) } };
  }
  function casoZona4(r) {
    const R = r.ent(3, 12), h = r.ent(1, Math.min(2 * R - 1, 9)), casq = r() < 0.5, A = 2 * R * h;
    const q = casq ? `A una esfera de ${R} cm de radio se le corta un casquete de ${h} cm de altura. ¿Cuánto mide su superficie curva?`
      : `Dos planos paralelos separados ${h} cm cortan una esfera de ${R} cm de radio. ¿Cuánto mide la zona entre ellos?`;
    return { pregunta: q, datos: [D_AZ],
      opciones: ops({ valor: A, texto: `${pi(A)} cm²` }, [
        { id: 'sin2', valor: R * h, error: 'GE-REV-ZONA', siFuera: `Falta el 2: la banda del tarro mide 2πR por h. Sin él sale ${pi(R * h)} cm².` },
        { id: 'circ', valor: h * h, error: 'G-CIR', siFuera: `π · ${h}² = ${pi(h * h)} cm² trata la altura como un radio. La zona se calcula con el radio de la esfera.` },
        { id: 'esf', valor: 4 * R * R, error: 'GE-REV-ZONA', siFuera: `${pi(4 * R * R)} cm² es toda la esfera, no la parte entre los planos.` },
        { id: 'diam', valor: 4 * R * h, error: 'G-RAD', siFuera: `Usaste el diámetro, ${2 * R} cm, en lugar del radio: así sale ${pi(4 * R * h)} cm², el doble.` },
      ], x => `${pi(x)} cm²`),
      solucion: { texto: 'Solo importan el radio de la esfera y la altura:', ecuacion: junto([dA('A'), ` = 2π · ${R} · ${h} = `, dA(`${pi(A)} cm²`)]) } };
  }
  function casoCasquete4(r) {
    const [R, rc, dd] = r.de(CORTES), chico = r() < 0.6, h = chico ? R - dd : R + dd, A = 2 * R * h;
    return { pregunta: `Un plano corta una esfera de ${R} cm de radio en un círculo de ${rc} cm de radio. ¿Cuánto mide el casquete ${chico ? 'más pequeño' : 'más grande'}?`,
      datos: [D_CORTE, D_AZ],
      opciones: ops({ valor: A, texto: `${pi(A)} cm²` }, [
        { id: 'otro', valor: 2 * R * (chico ? R + dd : R - dd), error: 'GE-REV-ZONA', siFuera: `Ese es el casquete ${chico ? 'grande' : 'chico'}, de ${chico ? R + dd : R - dd} cm de altura.` },
        { id: 'd', valor: 2 * R * dd, error: 'GE-REV-ZONA', siFuera: `Usaste la distancia al centro, ${dd} cm, como altura: la altura del casquete va del plano a la punta.` },
        { id: 'plano', valor: rc * rc, error: 'G-CIR', siFuera: `π · ${rc}² = ${pi(rc * rc)} cm² es el círculo plano del corte, no la cáscara curva.` },
        { id: 'rc', valor: 2 * R * rc, error: 'GE-REV-ZONA', siFuera: `Usaste el radio del corte, ${rc} cm, como altura del casquete.` },
      ], x => `${pi(x)} cm²`),
      solucion: { texto: `El plano está a √(${R}² − ${rc}²) = ${dd} cm del centro; la altura es ${R} ${chico ? '−' : '+'} ${dd} = ${h} cm:`, ecuacion: junto([dA('A'), ` = 2π · ${R} · ${h} = `, dA(`${pi(A)} cm²`)]) } };
  }
  function casoHuso4(r) {
    const R = r.ent(2, 9), th = r.de([30, 40, 45, 60, 72, 90, 120]), A = 4 * R * R * th / 360;
    return { pregunta: `Un huso esférico de una esfera de ${R} cm de radio tiene un ángulo de ${th}°. ¿Cuánto mide?`,
      datos: [D_HU],
      opciones: ops({ valor: A, texto: `${piQ(A)} cm²` }, [
        { id: '180', valor: 4 * R * R * th / 180, error: 'GE-REV-HUSO', siFuera: `Dividiste entre 180° en lugar de 360°: el huso es la fracción θ/360° de toda la esfera. Así sale ${piQ(4 * R * R * th / 180)} cm².` },
        { id: 'circ', valor: R * R * th / 360, error: 'G-CIR', siFuera: `Tomaste la fracción del círculo máximo, π · ${R}²; el huso es parte de la esfera, 4π · ${R}².` },
        { id: 'esf', valor: 4 * R * R, error: 'GE-REV-HUSO', siFuera: `${pi(4 * R * R)} cm² es toda la esfera.` },
        { id: 'sin', valor: 2 * R * R * th / 360, error: 'GE-REV-HUSO', siFuera: `Usaste media esfera, 2π · ${R}²: el huso va de un polo al otro.` },
      ], x => `${piQ(x)} cm²`),
      solucion: { texto: `La esfera mide ${pi(4 * R * R)} cm²; el huso es ${th}/360 de ella:`, ecuacion: junto([dA('A'), ` = ${th}/360 · ${pi(4 * R * R)} = `, dA(`${piQ(A)} cm²`)]) } };
  }
  function casoRadio4(r) {
    const R = r.ent(2, 15), A = 4 * R * R;
    return { pregunta: `La superficie de una esfera mide ${pi(A)} cm². ¿Cuál es su radio?`,
      datos: [D_AE],
      opciones: ops({ valor: R, texto: `${R} cm` }, [
        { id: 'diam', valor: 2 * R, error: 'G-RAD', siFuera: `${2 * R} cm es el diámetro: dividiste entre π y no entre 4π.` },
        { id: 'sinraiz', valor: R * R, error: 'GE19', siFuera: `${R * R} es el radio al cuadrado; falta sacar la raíz.` },
        { id: 'cuarto', valor: A / 4, error: 'GE19', siFuera: `Dividiste entre 4π y te quedaste con ${A / 4}, sin sacar la raíz.` },
        { id: 'mitad', valor: R / 2, error: 'G-RAD', siFuera: 'Dividiste otra vez entre 2: el resultado de la raíz ya es el radio.' },
      ], x => `${f(x)} cm`),
      solucion: { texto: 'Se despeja el radio:', ecuacion: junto([`4π · R² = ${pi(A)}`, FL, `R² = ${R * R}`, FL, dO('R'), ` = ${R} cm`]) } };
  }
  const PRED4 = 'Se pela entera una naranja de 5 cm de radio, y con su cáscara se cubren círculos de 5 cm de radio. ¿Cuántos círculos alcanza a cubrir?';
  const CASQ_RES = [[10, 6], [10, 8], [13, 12], [13, 5], [17, 15], [25, 24]];
  const ZONAS_RES = [[25, 24, 20], [25, 20, 7], [10, 8, 6], [17, 15, 8], [5, 4, 3], [25, 24, 15]];
  function resuelveZona(s) {
    if (s % 2 === 0) {
      const [R, rc] = CASQ_RES[(s / 2) % CASQ_RES.length], dd = Math.round(Math.sqrt(R * R - rc * rc)), h = R - dd;
      return {
        enunciado: `Se corta una esfera de ${R} cm de radio con un plano, y el corte es un círculo de ${rc} cm de radio. ¿Cuánto mide la superficie curva del pedazo más pequeño?`,
        datos: [D_CORTE, D_AZ],
        dibujo: fig(zonaCorte(R, [[dd, R]], `Corte de una esfera de ${R} cm de radio; el plano deja un círculo de ${rc} cm de radio y un casquete arriba.`, { R: `${R} cm`, cortes: [`${rc} cm`], h: ['?'] })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la cáscara del pedazo chico: el área de un casquete.' },
          { tipo: 'datos', texto: `El radio de la esfera es ${R} cm y el del círculo del corte, ${rc} cm. Falta la altura del casquete.` },
          { tipo: 'regla', texto: 'El centro, el borde del corte y el centro del corte forman un triángulo rectángulo. El casquete mide como la banda del tarro de su altura.', ecuacion: junto([{ sup: [dO('r'), '2'] }, ' = ', { sup: [dO('R'), '2'] }, ' − ', { sup: ['d', '2'] }, SEP, dA('A'), ' = 2π', dO('R'), dI('h')]) },
          { tipo: 'cuentas', texto: 'La distancia del plano al centro y la altura que queda hasta la punta:', ecuacion: junto([`d = √(${R}² − ${rc}²) = ${dd}`, FL, dI('h'), ` = ${R} − ${dd} = ${h}`, FL, dA('A'), ` = 2π · ${R} · ${h} = `, dA(`${pi(2 * R * h)} cm²`)]) },
          { tipo: 'sentido', texto: `Es menos de la mitad de la esfera, ${pi(2 * R * R)} cm², como debe ser para el pedazo chico.` },
        ],
        respuesta: [dA(`${pi(2 * R * h)} cm²`)],
      };
    }
    const [R, r1, r2] = ZONAS_RES[((s - 1) / 2) % ZONAS_RES.length], d1 = Math.round(Math.sqrt(R * R - r1 * r1)), d2 = Math.round(Math.sqrt(R * R - r2 * r2)), h = d2 - d1;
    return {
      enunciado: `Dos planos paralelos, del mismo lado del centro, cortan una esfera de ${R} cm de radio en círculos de ${r1} cm y ${r2} cm de radio. ¿Cuánto mide la zona entre ellos?`,
      datos: [D_CORTE, D_AZ],
      dibujo: fig(zonaCorte(R, [[d1, d2]], `Corte de una esfera de ${R} cm de radio con dos planos del mismo lado que dejan círculos de ${r1} cm y ${r2} cm.`, { R: `${R} cm`, h: ['?'] })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el área de la zona entre dos planos paralelos.' },
        { tipo: 'datos', texto: `El radio de la esfera es ${R} cm; los círculos de los cortes, ${r1} cm y ${r2} cm. La altura de la zona no se da.` },
        { tipo: 'regla', texto: 'Cada corte está a una distancia d del centro, con r² = R² − d². La zona mide 2πRh, donde h es la distancia entre los planos.', ecuacion: junto([dA('A'), ' = 2π', dO('R'), dI('h')]) },
        { tipo: 'cuentas', texto: 'Las dos distancias, su diferencia y el área:', ecuacion: junto([`√(${R}² − ${r1}²) = ${d1}`, Y, `√(${R}² − ${r2}²) = ${d2}`, FL, dI('h'), ` = ${h}`, FL, dA('A'), ` = `, dA(`${pi(2 * R * h)} cm²`)]) },
        { tipo: 'sentido', texto: 'El círculo más chico está más lejos del centro, como debe ser. Los planos están del mismo lado, así que las distancias se restan.' },
      ],
      respuesta: [dA(`${pi(2 * R * h)} cm²`)],
    };
  }

  // En el mundo (idea 4). Arquímedes, «Sobre la esfera y el cilindro» I (zona = banda del cilindro); la proyección
  // cilíndrica equivalente de Lambert (Snyder, USGS 1987) usa esa propiedad: entre 30° S y 30° N, h = 2R sen 30° = R, y la
  // franja tiene 2πR², la mitad de 4πR² (cotejado con el buscador el 23 dic 2026; la cuenta la rehace la prueba).
  const MUNDO_ZONA = {
    hecho: 'Media Tierra queda entre los paralelos de 30°',
    parrafos: [
      'En un globo terráqueo, la franja entre los paralelos 30° norte y 30° sur parece angosta. Sin embargo, encierra la mitad de toda la superficie del planeta.',
      'La razón está en la regla de Arquímedes sobre las zonas de la esfera. Esos paralelos están a medio radio sobre y bajo el plano del ecuador, así que la franja tiene la altura de un radio. Su área es 2πR · R, justo la mitad de 4πR².',
    ],
    figura: fig(zonaCorte(2, [[-1, 1]], 'Corte de la Tierra con la franja entre los paralelos 30° norte y 30° sur: su altura es un radio.', { h: ['R'], tarro: true })),
    pregunta: {
      texto: '¿Qué parte de la superficie de la Tierra está al norte del paralelo 30° norte?',
      opciones: [
        { id: 'c', texto: 'Un cuarto', correcta: true },
        { id: 'sexto', texto: 'Un sexto, como 60° de 360°', error: 'GE-REV-ZONA', siFuera: 'Repartir por grados da partes iguales solo en los husos, de polo a polo. Las franjas se miden por su altura.' },
        { id: 'tercio', texto: 'Un tercio, como 60° de 180°', error: 'GE-REV-ZONA', siFuera: 'Del paralelo al polo hay 60°, pero el área no va con los grados: va con la altura, y esa altura es medio radio.' },
        { id: 'mitad', texto: 'La mitad', error: 'GE-REV-ZONA', siFuera: 'La mitad es la franja entre 30° sur y 30° norte. Al norte de 30° queda la mitad de lo que sobra.' },
      ],
      porque: 'El casquete al norte de 30° N tiene altura R − R/2 = R/2. Su área es 2πR · R/2 = πR², un cuarto de 4πR².',
    },
    fuente: 'O’Connor y Robertson, «Archimedes», MacTutor: «Sobre la esfera y el cilindro», área de un segmento de esfera.',
  };

  const zonaIdea = {
    id: 'zona-y-casquete',
    titulo: 'Superficie esférica, zona y casquete',
    pregunta: '¿Cuánta cáscara tiene una rodaja de naranja?',
    temas: ['Superficie esférica, zona y casquete'],
    pieza: GF,
    aprendizaje: 'Una zona entre dos planos paralelos mide 2πRh, como la banda del cilindro que envuelve a la esfera; toda la esfera mide 4πR².',
    actividad: 'Cortar rodajas de una naranja y comparar su cáscara con la banda del tarro.',
    lee: {
      tarjetas: [
        { titulo: 'Rodajas de naranja', texto: 'Si se corta una naranja con dos cortes paralelos, la cáscara de la rodaja es una zona esférica. Si el corte es uno solo, la tapa que sale es un casquete. El corte que pasa por el centro es un círculo máximo.',
          pieza: GF, dibujo: fig(zonaCorte(5, [[-1, 1], [3, 5]], 'Corte de una naranja con una rodaja del medio y un casquete arriba.', { R: 'R' })) },
        { titulo: 'La naranja en su tarro', texto: 'Imagina la naranja dentro de un tarro cilíndrico que le queda justo. Cada rodaja de la naranja tiene, a su lado, una banda del tarro con el mismo grosor.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a cambiar el grosor de una rodaja del medio de una naranja de 5 cm de radio. Compara su cáscara con la banda del tarro que la rodea.' },
      ],
    },
    ejemplos: EJ4,
    juega: {
      pieza: GF,
      consigna: 'Una naranja de 5 cm de radio en su tarro. Cambia el grosor de la rodaja del medio.',
      mision: { texto: 'Corta una rodaja con 40π cm² de cáscara.', logrado: v => v.h === 4,
        bien: 'Con 4 cm de grosor, la banda del tarro mide 2π · 5 · 4 = 40π cm².' },
      voz: 'Mira la cáscara y la banda del tarro.',
      leyenda: [
        { s: dO('R'), t: 'el radio de la naranja: 5 cm' },
        { s: dI('h'), t: 'el grosor de la rodaja' },
        { s: dA('A'), t: 'la cáscara de la rodaja' },
      ],
      controles: [{ id: 'h', etiqueta: 'grosor h', min: 1, max: 8, paso: 1, inicio: 2, unidad: 'cm', decimales: 0, color: 'c-i' }],
      dibujo: v => ({ datos: zonaCorte(5, [[-v.h / 2, v.h / 2]], `Corte de una naranja de 5 cm de radio en su tarro con una rodaja del medio de ${v.h} cm.`, { R: 'R', h: [`${v.h} cm`], tarro: true, banda: true }), estado: {} }),
      lectura: v => [junto([dA('A'), ' = 2π · 5 · ', dI(String(v.h)), ` = ${pi(10 * v.h)} cm²`])],
      minimo: 3,
    },
    predice: {
      pregunta: PRED4,
      datos: ['Cada círculo es como el corte de la naranja por su centro: mide 25π cm².'],
      voz: 'En el juego no llegaste a pelar la naranja entera.',
      opciones: [
        { id: 'c', texto: 'Cuatro círculos', correcta: true },
        { id: 'dos', texto: 'Dos círculos, el de adelante y el de atrás', error: 'GE-REV-ESF1', siFuera: 'Es razonable pensar en la cara de adelante y la de atrás. Pero la cáscara se curva hacia los lados, y eso le da más área que a dos caras planas.' },
        { id: 'tres', texto: 'Tres círculos', error: 'GE-REV-ESF1', siFuera: 'Bien que son más de dos: la cáscara se curva. Pero mide lo mismo que la pared del tarro que la envuelve, y esa pared alcanza para más.' },
        { id: 'seis', texto: 'Seis círculos, como las caras de una caja', error: 'GE-REV-ESF1', siFuera: 'La caja que envuelve a la naranja tiene seis caras, pero la naranja deja vacías las esquinas: su cáscara cubre menos.' },
      ],
      dibujo: fig(zonaCorte(5, [], 'Corte de una naranja de 5 cm de radio por su centro: un círculo de 5 cm de radio.', { R: '5 cm' })),
      revelar: fig(zonaCorte(5, [[-5, 5]], 'La cáscara de toda la naranja junto a la pared del tarro que la envuelve, de 10 cm de alto: miden lo mismo.', { R: '5 cm', h: ['10 cm'], tarro: true, banda: true })),
      coincide: 'Coincide: la cáscara mide como la pared del tarro, 2π · 5 · 10 = 100π cm²: cuatro círculos de 25π cm².',
      noCoincide: 'Revisemos: la cáscara entera mide como la pared del tarro, 2π · 5 · 10 = 100π cm². Eso son cuatro círculos de 25π cm².',
    },
    mira: {
      haz: ['Mira la tapa de la punta', 'Compara las dos cáscaras', 'Mira qué es lo que importa', 'Toma la naranja entera'],
      pieza: GF,
      datos: (() => {
        const d = zonaCorte(5, [[-1, 1], [3, 5]], 'Corte de una naranja de 5 cm de radio en su tarro: la rodaja del medio y la tapa de la punta con sus bandas. Al final, la esfera entera y su tarro.', { R: '5 cm', h: ['2 cm', '2 cm'], tarro: true, banda: true });
        // Una sola área en carmín por paso: la rodaja del medio (paso 1), la tapa (pasos 2 a 4, con la rodaja en tinta) y
        // la esfera entera con su tarro de 10 cm (paso 5).
        const de = (e, i) => { const m = /^(?:[abce](\d)|[hkm](\d)[ab])$/.exec(e.de || ''); return !!m && (m[1] || m[2]) === String(i); };
        const [r0, r1] = d.regiones, [c0, c1, c2, c3] = d.curvas;
        Object.assign(r0, { hasta: 0 }); Object.assign(c0, { hasta: 0 }); Object.assign(c1, { hasta: 0 });
        d.regiones.push({ puntos: r0.puntos, opacidad: 0.08, sinBorde: true, desde: 1, hasta: 3 });
        d.curvas.push({ puntos: c0.puntos, grosor: 'variable', desde: 1, hasta: 3 }, { puntos: c1.puntos, grosor: 'variable', desde: 1, hasta: 3 });
        Object.assign(r1, { desde: 1, hasta: 3 }); for (const c of [c2, c3]) Object.assign(c, { desde: 1, hasta: 3 });
        for (const e of d.segmentos) { if (de(e, 0)) e.hasta = 3; if (de(e, 1)) Object.assign(e, { desde: 1, hasta: 3 }); }
        const Rk = 1.7;
        d.puntos.push(pt('Z0', [Rk + 0.28, -Rk], { sinPunto: true }), pt('Z1', [Rk + 0.28, Rk], { sinPunto: true }));
        d.regiones.push({ puntos: U.arco([0, 0], Rk, 0, 360, 72), color: 'h', opacidad: 0.13, sinBorde: true, desde: 4 });
        d.circulos.push({ centro: 'O', r: Rk, color: 'h', grosor: 'variable', desde: 4 });
        d.segmentos.push({ de: 'T0', a: 'T1', grosor: 'variable', desde: 4 }, { de: 'T2', a: 'T3', grosor: 'variable', desde: 4 },
          { de: 'Z0', a: 'Z1', color: 'i', grosor: 'variable', texto: '10 cm', desde: 4 });
        return d;
      })(),
      voz: 'Más inclinada, pero más corta: se compensa justo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En el medio, la cáscara de la rodaja está casi parada, como la pared del tarro: su área es la de su banda.', ecuacion: junto([dA('A'), ' = 2π · 5 · 2 = 20π']) },
        { estado: { corte: 1 }, texto: 'En la punta, la cáscara va inclinada: por cada centímetro de grosor hay más cáscara. Pero también da una vuelta más corta.' },
        { estado: { corte: 2 }, texto: 'Arquímedes probó que las dos cosas se compensan exactamente. Por eso la tapa también tiene la cáscara de su banda: 20π cm².' },
        { estado: { corte: 3 }, texto: 'Vale para cualquier zona y para cualquier casquete: solo importan el radio de la esfera y la distancia entre los planos.', ecuacion: junto([dA('A'), ' = 2π', dO('R'), dI('h')]) },
        { estado: { corte: 4 }, texto: 'La esfera entera es una zona de altura 2R: mide lo que la pared de su tarro, 2πR · 2R, cuatro círculos máximos.', ecuacion: junto(['A = 2π', dO('R'), ' · 2', dO('R'), ' = 4π', { sup: [dO('R'), '2'] }]) },
      ],
    },
    regla: {
      texto: 'Una zona esférica, entre dos planos paralelos separados h, mide lo mismo que la banda del cilindro que envuelve a la esfera: 2πRh, en cualquier lugar de la esfera. El casquete es una zona con un solo plano. La esfera entera mide 4πR², y un huso de ángulo θ es la fracción θ/360° de ella.',
      ecuacion: [{ llave: junto([dA('A'), ' = 2π', dO('R'), dI('h')]), nota: 'zona o casquete' }, '   ', { llave: junto(['A = 4π', { sup: [dO('R'), '2'] }]), nota: 'esfera' }, '   ',
        { llave: junto(['A = ', { frac: ['θ', '360°'] }, ' · 4π', { sup: [dO('R'), '2'] }]), nota: 'huso' }],
      condicion: 'los planos son paralelos y h es la distancia entre ellos, medida en la dirección perpendicular a ellos.',
      voz: 'Zona: 2πRh. No importa dónde se corte.',
      dibujo: fig(zonaCorte(5, [[1, 3]], 'Corte de una esfera de radio R con una zona de altura h y su banda en el cilindro que la envuelve.', { R: 'R', h: ['h'], tarro: true, banda: true })),
    },
    mundo: MUNDO_ZONA,
    resuelve: { pieza: GF, generar: resuelveZona },
    ahoraTu: {
      pieza: GF,
      voz: 'Mira primero qué te piden: la esfera entera, una zona, un casquete o un huso.',
      generar(s) { return conCuatro([casoEsfera4, casoZona4, casoCasquete4, casoHuso4, casoRadio4][s % 5], azar(s + 7), firmasDe(EJ4, [PRED4])); },
    },
  };

  // ======================= Idea 5: volumen de la esfera =======================
  // Cambia: la distancia del corte al centro de una pelota · Permanece: el radio, 5 cm · Progresa: el radio del corte ·
  // Se reserva: qué parte del tarro ocupa la pelota (el juego no da volúmenes) · Debe verse: cada corte de la semiesfera
  // tiene el área del cilindro menos la del cono: r² = R² − d².
  // Corte por el eje de una esfera de radio R (2D, a escala) con un plano a la distancia d del centro: el radio del corte
  // (naranja), la distancia d (tinta) y el radio R. o.R, o.r, o.d: rótulos; o.tarro: el cilindro que la envuelve.
  function esferaCorte(R, d, alt, o = {}) {
    const k = 1.7 / R, Rk = R * k, dk = d * k, rk = Math.sqrt(Math.max(0, R * R - d * d)) * k;
    const D = { alt, vista: { x: [-2.6, 2.6], y: [-2.1, 2.1] },
      puntos: [pt('O', [0, 0]), pt('P', [0, dk], { sinPunto: true }), pt('Q', [rk, dk], { sinPunto: true }), pt('Q2', [-rk, dk], { sinPunto: true }), pt('L0', [-Rk - 0.3, dk], { sinPunto: true }), pt('L1', [Rk + 0.3, dk], { sinPunto: true }), pt('RR', U.polar([0, 0], Rk, 235), { sinPunto: true })],
      circulos: [{ centro: 'O', r: Rk }],
      segmentos: [{ de: 'L0', a: 'L1', grosor: 'fino', discontinua: true }, { de: 'P', a: 'Q', color: 'o', grosor: 'variable', texto: o.r }, { de: 'Q2', a: 'P', color: 'o', discontinua: true },
        { de: 'O', a: 'P', texto: o.d, lado: -1 }, { de: 'O', a: 'Q', color: 'o', grosor: 'fino' }, { de: 'O', a: 'RR', color: 'o', texto: o.R }],
      angulos: d > 0 ? [{ en: 'P', de: 'Q', a: 'O', recto: true }] : [] };
    if (o.tarro) D.puntos.push(pt('T0', [-Rk, -Rk], { sinPunto: true }), pt('T1', [-Rk, Rk], { sinPunto: true }), pt('T2', [Rk, -Rk], { sinPunto: true }), pt('T3', [Rk, Rk], { sinPunto: true })),
      D.segmentos.push({ de: 'T0', a: 'T1', discontinua: true, grosor: 'fino' }, { de: 'T2', a: 'T3', discontinua: true, grosor: 'fino' }, { de: 'T1', a: 'T3', discontinua: true, grosor: 'fino' }, { de: 'T0', a: 'T2', discontinua: true, grosor: 'fino' });
    return D;
  }
  // La esfera en su tarro justo, en 3D, a escala: para Predice.
  function esferaEnTarro(R, alt, o = {}) {
    const k = 1.5 / R, Rk = R * k;
    return Object.assign({ alt, tresD: TD, vista: { x: [-2.4, 2.4], y: [-2.1, 2.1] } },
      junta(cilPartes(R, 2 * R, { k, r: o.r, h: o.h }), { curvas: [{ puntos: U.arco([0, 0], Rk, 0, 360, 72).map(p => [p[0], p[1], 0]) }, { puntos: circ(0, Rk), atras: true, grosor: 'fino' }],
        regiones: [{ puntos: U.arco([0, 0], Rk, 0, 360, 72).map(p => [p[0], p[1], 0]), color: 'f', opacidad: o.pinta ? 0.2 : 0.06, sinBorde: true }] }));
  }
  // El argumento de Cavalieri: a la izquierda, media esfera; a la derecha, el cilindro de radio R y altura R con un cono
  // de vértice en el centro. Un plano a la altura d corta un círculo de radio r = √(R² − d²) y un anillo de radios R y d.
  function cavalieri(R, d, alt, o = {}) {
    const k = 1.3 / R, Rk = R * k, dk = d * k, rk = Math.sqrt(R * R - d * d) * k, xi = -1.6, xd = 1.6, y0 = -0.75, yd = y0 + dk, desde = o.desde ?? 0;
    return { alt, vista: { x: [-3.1, 3.1], y: [-1.1, 1.25] },
      puntos: [pt('I0', [xi - Rk, y0], { sinPunto: true }), pt('I1', [xi + Rk, y0], { sinPunto: true }), pt('IO', [xi, y0], { sinPunto: true }),
        pt('D0', [xd - Rk, y0], { sinPunto: true }), pt('D1', [xd + Rk, y0], { sinPunto: true }), pt('D2', [xd + Rk, y0 + Rk], { sinPunto: true }), pt('D3', [xd - Rk, y0 + Rk], { sinPunto: true }), pt('DO', [xd, y0], { sinPunto: true }),
        pt('a1', [xi - rk, yd], { sinPunto: true, desde }), pt('a2', [xi + rk, yd], { sinPunto: true, desde }),
        pt('b1', [xd - Rk, yd], { sinPunto: true, desde }), pt('b2', [xd - dk, yd], { sinPunto: true, desde }), pt('b3', [xd + dk, yd], { sinPunto: true, desde }), pt('b4', [xd + Rk, yd], { sinPunto: true, desde })],
      curvas: [{ puntos: U.arco([xi, y0], Rk, 0, 180, 48) }],
      regiones: [{ puntos: [[xd - Rk, y0 + Rk], [xd, y0], [xd + Rk, y0 + Rk]], color: 'f', opacidad: 0.12, sinBorde: true }],
      segmentos: [{ de: 'I0', a: 'I1' }, { de: 'D0', a: 'D1' }, { de: 'D1', a: 'D2' }, { de: 'D2', a: 'D3' }, { de: 'D3', a: 'D0' }, { de: 'DO', a: 'D2', grosor: 'fino' }, { de: 'DO', a: 'D3', grosor: 'fino' },
        { de: 'a1', a: 'a2', grosor: 'variable', desde }, { de: 'b1', a: 'b2', grosor: 'variable', desde }, { de: 'b3', a: 'b4', grosor: 'variable', desde }],
      rotulos: o.rotulos || [] };
  }

  const D_VE = ['Volumen de la esfera: ', dF('V'), ' = ', { frac: ['4', '3'] }, 'π', { sup: [dO('R'), '3'] }, '.'];
  const D_SEG = ['Volumen de un segmento esférico de altura h: ', dF('V'), ' = ', { frac: [['π', { sup: [dI('h'), '2'] }, '(3', dO('R'), ' − ', dI('h'), ')'], '3'] }, '.'];
  const D_CU = ['Volumen de una cuña de ángulo θ: ', dF('V'), ' = ', { frac: ['θ', '360°'] }, ' · ', { frac: ['4', '3'] }, 'π', { sup: [dO('R'), '3'] }, '.'];

  // Ejemplos de la idea 5. Cuentas rehechas en solidos-de-revolucion.test.js.
  const EJ5 = [
    { nivel: 1, titulo: 'Lo que cabe en una pelota',
      enunciado: 'Una pelota tiene 3 cm de radio. ¿Qué volumen encierra?',
      datos: [D_VE],
      solucion: [{ texto: 'Cuatro tercios de π por el radio al cubo:', ecuacion: junto([dF('V'), ' = ', { frac: ['4', '3'] }, 'π · ', dO('3'), '³ = ', { frac: ['4 · 27', '3'] }, 'π = ', dF('36π cm³')]) }],
      respuesta: [dF('36π cm³'), ', unos 113 cm³'] },
    { nivel: 1, titulo: 'Un bol',
      enunciado: 'Un bol tiene forma de media esfera de 6 cm de radio. ¿Cuánto le cabe?',
      datos: [D_VE],
      solucion: [{ texto: 'La mitad de la esfera:', ecuacion: junto([dF('V'), ' = ', { frac: ['1', '2'] }, ' · ', { frac: ['4', '3'] }, 'π · ', dO('6'), '³ = ', { frac: ['2', '3'] }, 'π · 216 = ', dF('144π cm³')]) }],
      respuesta: [dF('144π cm³')] },
    { nivel: 1, titulo: 'Con el diámetro',
      enunciado: 'Una bola de billar gigante mide 12 cm de diámetro. ¿Qué volumen tiene?',
      datos: [D_VE, 'El radio es la mitad del diámetro.'],
      solucion: [{ texto: 'El radio es 6 cm:', ecuacion: junto([dF('V'), ' = ', { frac: ['4', '3'] }, 'π · ', dO('6'), '³ = ', dF('288π cm³')]) },
        { texto: 'Con el diámetro en la fórmula saldría ocho veces más.' }],
      respuesta: [dF('288π cm³')] },
    { nivel: 1, titulo: 'El radio del corte',
      figura: fig(esferaCorte(13, 5, 'Corte de una esfera de 13 cm de radio por un plano a 5 cm del centro.', { R: '13 cm', d: '5 cm', r: '?' })),
      enunciado: 'Un plano corta una esfera de 13 cm de radio a 5 cm de su centro. ¿Qué radio tiene el círculo del corte?',
      datos: [D_CORTE],
      solucion: [{ texto: 'El centro, el centro del corte y su borde forman un triángulo rectángulo con hipotenusa R:', ecuacion: junto([{ sup: [dO('r'), '2'] }, ' = 13² − 5² = 144', FL, dO('r'), ' = ', dO('12 cm')]) }],
      respuesta: [dO('12 cm')] },
    { nivel: 1, titulo: 'Una cuña',
      enunciado: 'Una sandía esférica de 6 cm de radio se corta en una cuña de 30°. ¿Qué volumen tiene la cuña?',
      datos: [D_CU],
      solucion: [{ texto: 'La sandía entera: ', ecuacion: junto([{ frac: ['4', '3'] }, 'π · 6³ = 288π cm³']) },
        { texto: '30° es la doceava parte de la vuelta:', ecuacion: junto([dF('V'), ' = ', { frac: ['288π', '12'] }, ' = ', dF('24π cm³')]) }],
      respuesta: [dF('24π cm³')] },
    { nivel: 2, titulo: 'Esferas fundidas',
      enunciado: 'Se funden 8 bolitas de metal de 1 cm de radio y con todo el metal se hace una sola bola. ¿Qué radio tiene?',
      datos: [D_VE],
      solucion: [{ texto: 'El metal no cambia: 8 bolitas tienen 8 · (4/3)π · 1³ = (4/3)π · 8.' },
        { texto: 'La bola grande tiene (4/3)πR³, así que:', ecuacion: junto([{ sup: [dO('R'), '3'] }, ' = 8', FL, dO('R'), ' = ', dO('2 cm')]) }],
      respuesta: [dO('2 cm')] },
    { nivel: 2, titulo: 'Un segmento esférico',
      figura: fig(zonaCorte(5, [[3, 5]], 'Corte de una esfera de 5 cm de radio; el plano deja arriba un pedazo de 2 cm de altura.', { R: '5 cm', h: ['2 cm'] })),
      enunciado: 'Un plano corta de una esfera de 5 cm de radio un pedazo de 2 cm de altura. ¿Qué volumen tiene ese pedazo?',
      datos: [D_SEG],
      solucion: [{ texto: 'Con R = 5 y h = 2:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 2² · (15 − 2)', '3'] }, ' = ', dF('52π/3 cm³')]) }],
      respuesta: [dF('52π/3 cm³'), ', unos 54,5 cm³'] },
    { nivel: 2, titulo: 'El agua que sube',
      enunciado: 'En un vaso cilíndrico de 6 cm de radio, con agua, se hunde por completo una bola de 3 cm de radio. ¿Cuánto sube el agua?',
      datos: [D_VE, D_V],
      solucion: [{ texto: 'El agua sube lo que ocupa la bola:', ecuacion: junto([{ frac: ['4', '3'] }, 'π · 3³ = 36π cm³']) },
        { texto: 'Ese volumen es un cilindro de agua de 6 cm de radio, y su altura h es lo que sube:', ecuacion: junto(['π · 6² · ', dI('h'), ' = 36π', FL, dI('h'), ' = 1 cm']) }],
      respuesta: ['1 cm'] },
    { nivel: 2, titulo: 'El radio desde el volumen',
      enunciado: 'Una esfera tiene un volumen de 288π cm³. ¿Cuál es su radio?',
      datos: [D_VE],
      solucion: [{ texto: 'Se despeja el radio:', ecuacion: junto([{ frac: ['4', '3'] }, 'π', { sup: [dO('R'), '3'] }, ' = 288π', FL, { sup: [dO('R'), '3'] }, ' = 216', FL, dO('R'), ' = ', dO('6 cm')]) }],
      respuesta: [dO('6 cm')] },
    { nivel: 2, titulo: 'Un tanque esférico',
      enunciado: 'Un tanque de gas tiene forma de esfera de 1 m de radio. ¿Cuántos litros le caben, más o menos?',
      datos: [D_VE, D_LITRO, D_PI],
      solucion: [{ texto: 'El volumen:', ecuacion: junto([dF('V'), ' = ', { frac: ['4', '3'] }, ' · 3,14 · 1³ ≈ 4,19 m³']) },
        { texto: 'Cada metro cúbico son 1000 litros: unos 4190 litros.' }],
      respuesta: [dF('unos 4190 litros')] },
    { nivel: 3, titulo: 'Un cono en el bol',
      enunciado: 'Dentro de un bol de media esfera de 6 cm de radio se pone un cono macizo con la misma base y la punta en el fondo del bol. ¿Cuánto espacio queda libre?',
      datos: [D_VE, D_VC],
      alternativas: ['72π cm³', '144π cm³', '216π cm³', '36π cm³'],
      solucion: [{ texto: 'El bol: ', ecuacion: junto([{ frac: ['2', '3'] }, 'π · 6³ = 144π cm³']) },
        { texto: 'El cono tiene 6 cm de radio y 6 cm de alto:', ecuacion: junto([{ frac: ['π · 6² · 6', '3'] }, ' = 72π cm³']) },
        { texto: 'Queda 144π − 72π = 72π cm³. 144π cm³ es el bol vacío; 216π cm³ suma en lugar de restar; 36π cm³ toma el cono como la mitad de su cilindro, 108π cm³.' }],
      respuesta: [dF('72π cm³')] },
    { nivel: 3, titulo: 'Un helado',
      enunciado: 'Un barquillo cónico de 3 cm de radio y 10 cm de alto está lleno de helado, y encima lleva media bola de helado del mismo radio. ¿Cuánto helado hay?',
      datos: [D_VC, D_VE],
      alternativas: ['66π cm³', '48π cm³', '30π cm³', '108π cm³'],
      solucion: [{ texto: 'El cono: π · 3² · 10 ÷ 3 = 30π cm³. La media bola: ', ecuacion: junto([{ frac: ['2', '3'] }, 'π · 3³ = 18π cm³']) },
        { texto: 'En total, 48π cm³. 66π cm³ pone la bola entera; 30π cm³ olvida la bola; 108π cm³ no divide el cono entre 3.' }],
      respuesta: [dF('48π cm³')] },
    { nivel: 3, titulo: 'Agua en un bol',
      figura: fig(zonaCorte(10, [[-10, -6]], 'Corte de un bol esférico de 10 cm de radio con agua hasta 4 cm de altura.', { R: '10 cm', h: ['4 cm'] })),
      enunciado: 'Un bol con forma de media esfera de 10 cm de radio tiene agua hasta 4 cm de altura. ¿Cuánta agua hay?',
      datos: [D_SEG],
      alternativas: ['416π cm³', '80π cm³', '416π/3 cm³', '64π cm³'],
      solucion: [{ texto: 'El agua es un segmento esférico de altura 4 cm:', ecuacion: junto([dF('V'), ' = ', { frac: ['π · 4² · (30 − 4)', '3'] }, ' = ', dF('416π/3 cm³')]) },
        { texto: '416π cm³ no divide entre 3; 80π cm³ es el área mojada, 2π · 10 · 4, no un volumen; 64π cm³ toma un cilindro de radio y altura 4.' }],
      respuesta: [dF('416π/3 cm³'), ', unos 436 cm³'] },
    { nivel: 3, titulo: 'Una pelota hueca',
      enunciado: 'Una pelota hueca de plástico mide 5 cm de radio por fuera y 4 cm por dentro. ¿Cuánto plástico tiene?',
      datos: [D_VE],
      alternativas: ['500π/3 cm³', '4π/3 cm³', '100π cm³', '244π/3 cm³'],
      solucion: [{ texto: 'La esfera de afuera menos el hueco:', ecuacion: junto([dF('V'), ' = ', { frac: ['4π(5³ − 4³)', '3'] }, ' = ', { frac: ['4π · 61', '3'] }, ' = ', dF('244π/3 cm³')]) },
        { texto: '500π/3 cm³ es la pelota maciza; 4π/3 cm³ resta los radios antes de elevar; 100π cm³ multiplica el área de afuera por 1 cm de grosor, que se pasa.' }],
      respuesta: [dF('244π/3 cm³'), ', unos 255,5 cm³'] },
    { nivel: 3, titulo: 'La esfera en el cubo',
      enunciado: 'Una esfera entra justa en una caja cúbica de 6 cm de arista: toca sus seis caras. ¿Qué volumen tiene la esfera?',
      datos: [D_VE],
      alternativas: ['288π cm³', '216 cm³', '108π cm³', '54π cm³', '36π cm³'],
      solucion: [{ texto: 'El diámetro es la arista, así que el radio es 3 cm:', ecuacion: junto([dF('V'), ' = ', { frac: ['4', '3'] }, 'π · ', dO('3'), '³ = ', dF('36π cm³')]) },
        { texto: '288π cm³ usa la arista como radio; 216 cm³ es la caja; 108π cm³ no divide entre 3; 54π cm³ es el cilindro que la envuelve.' }],
      respuesta: [dF('36π cm³')] },
  ];

  // «Ahora tú» de la idea 5. Tipos: la esfera (radio o diámetro), la semiesfera, la cuña, el segmento y el radio desde
  // el volumen.
  function casoVolEsfera5(r) {
    const R = 3 * r.ent(1, 4), diam = r() < 0.4, V = 4 * R ** 3 / 3;
    return { pregunta: `${r.de(['Una bola de madera', 'Una boya', 'Una pelota maciza', 'Un globo de nieve'])} tiene forma de esfera de ${diam ? `${2 * R} cm de diámetro` : `${R} cm de radio`}. ¿Qué volumen tiene?`,
      datos: [D_VE].concat(diam ? ['El radio es la mitad del diámetro.'] : []),
      opciones: ops({ valor: V, texto: `${pi(V)} cm³` }, [
        { id: 'area', valor: 4 * R * R, error: 'GE14', siFuera: `4π · ${R}² = ${pi(4 * R * R)} es el área de la superficie, no lo que encierra.` },
        { id: 'sin3', valor: 4 * R ** 3, error: 'GE-REV5', siFuera: `Falta dividir entre 3: 4π · ${R}³ = ${pi(4 * R ** 3)} cm³ es el triple.` },
        diam ? { id: 'diam', valor: 8 * V, error: 'G-RAD', siFuera: `Usaste el diámetro, ${2 * R} cm, como radio: al cubo, sale ocho veces más, ${pi(8 * V)} cm³.` }
          : { id: 'cuad', valor: 4 * R * R / 3, error: 'GE19', siFuera: `El radio va al cubo en un volumen: con R² sale ${pi(4 * R * R / 3)}.` },
        { id: 'cil', valor: 2 * R ** 3, error: 'GE-REV5', siFuera: `${pi(2 * R ** 3)} cm³ es el tarro que envuelve a la esfera.` },
      ], x => `${pi(x)} cm³`),
      solucion: { texto: diam ? `Con el radio, ${R} cm:` : 'Cuatro tercios de π por el radio al cubo:', ecuacion: junto([dF('V'), ` = 4/3 · π · ${R}³ = `, dF(`${pi(V)} cm³`)]) } };
  }
  function casoSemi5(r) {
    const R = 3 * r.ent(1, 4), V = 2 * R ** 3 / 3;
    return { pregunta: `${r.de(['Un bol', 'Una cúpula maciza', 'Media sandía'])} tiene forma de media esfera de ${R} cm de radio. ¿Qué volumen tiene?`,
      datos: [D_VE],
      opciones: ops({ valor: V, texto: `${pi(V)} cm³` }, [
        { id: 'entera', valor: 2 * V, error: 'GE-REV5', siFuera: `${pi(2 * V)} cm³ es la esfera entera: falta la mitad.` },
        { id: 'area', valor: 2 * R * R, error: 'GE14', siFuera: `2π · ${R}² = ${pi(2 * R * R)} es la superficie curva, un área.` },
        { id: 'cono', valor: R ** 3 / 3, error: 'GE20', siFuera: `${pi(R ** 3 / 3)} cm³ es el cono de la misma base y altura: la media esfera es el doble.` },
        { id: 'cil', valor: R ** 3, error: 'GE-REV5', siFuera: `${pi(R ** 3)} cm³ es el cilindro que la envuelve.` },
      ], x => `${pi(x)} cm³`),
      solucion: { texto: 'La mitad de la esfera:', ecuacion: junto([dF('V'), ` = 2/3 · π · ${R}³ = `, dF(`${pi(V)} cm³`)]) } };
  }
  function casoCuna5(r) {
    const R = 3 * r.ent(1, 3), th = r.de([30, 40, 45, 60, 90, 120]), V = 4 * R ** 3 / 3 * th / 360;
    return { pregunta: `Una naranja esférica de ${R} cm de radio se corta en una cuña de ${th}°. ¿Qué volumen tiene la cuña?`,
      datos: [D_CU],
      opciones: ops({ valor: V, texto: `${piQ(V)} cm³` }, [
        { id: '180', valor: 2 * V, error: 'GE-REV-HUSO', siFuera: `Dividiste entre 180° en lugar de 360°: así sale ${piQ(2 * V)} cm³.` },
        { id: 'huso', valor: 4 * R * R * th / 360, error: 'GE14', siFuera: `${piQ(4 * R * R * th / 360)} es el huso, la cáscara de la cuña: un área.` },
        { id: 'entera', valor: 4 * R ** 3 / 3, error: 'GE-REV-HUSO', siFuera: `${piQ(4 * R ** 3 / 3)} cm³ es la naranja entera.` },
        { id: 'sin3', valor: 3 * V, error: 'GE-REV5', siFuera: `Falta dividir entre 3 en el volumen de la esfera: así sale ${piQ(3 * V)} cm³.` },
      ], x => `${piQ(x)} cm³`),
      solucion: { texto: `La naranja: 4/3 · π · ${R}³ = ${piQ(4 * R ** 3 / 3)} cm³. La cuña es ${th}/360 de ella:`, ecuacion: junto([dF('V'), ' = ', dF(`${piQ(V)} cm³`)]) } };
  }
  function casoSeg5(r) {
    const R = r.ent(3, 10), h = r.ent(1, R - 1), num = h * h * (3 * R - h);
    const fmt = x => (Number.isInteger(x / 3) ? pi(x / 3) : `${f(x)}π/3`);
    return { pregunta: `Un plano corta de una esfera de ${R} cm de radio un pedazo de ${h} cm de altura. ¿Qué volumen tiene ese pedazo?`,
      datos: [D_SEG],
      opciones: ops({ valor: num / 3, texto: `${fmt(num)} cm³` }, [
        { id: 'sin3', valor: num, texto: `${pi(num)} cm³`, error: 'GE-REV-SEG', siFuera: `Falta dividir entre 3: π · ${h}² · (${3 * R} − ${h}) = ${pi(num)} cm³.` },
        { id: 'area', valor: 2 * R * h, texto: `${pi(2 * R * h)} cm³`, error: 'GE14', siFuera: `2π · ${R} · ${h} = ${pi(2 * R * h)} es el área del casquete, no el volumen del pedazo.` },
        { id: 'cil', valor: h * h * h, texto: `${pi(h ** 3)} cm³`, error: 'GE-REV-SEG', siFuera: `π · ${h}² · ${h} toma un cilindro de radio igual a la altura; el pedazo es más ancho.` },
        { id: 'R', valor: h * h * (3 * h - R) / 3, texto: `${fmt(h * h * (3 * h - R))} cm³`, error: 'GE-REV-SEG', siFuera: 'Cambiaste R por h dentro del paréntesis: es 3R − h.' },
      ], x => `${fmt(3 * x)} cm³`),
      solucion: { texto: `Con R = ${R} y h = ${h}:`, ecuacion: junto([dF('V'), ` = π · ${h}² · (${3 * R} − ${h}) ÷ 3 = `, dF(`${fmt(num)} cm³`)]) } };
  }
  function casoRadio5(r) {
    const R = r.ent(2, 9), V = 4 * R ** 3 / 3, fmt = x => (Number.isInteger(x) ? pi(x) : `${f(3 * x)}π/3`);
    return { pregunta: `Una esfera tiene un volumen de ${fmt(V)} cm³. ¿Cuál es su radio?`,
      datos: [D_VE],
      opciones: ops({ valor: R, texto: `${R} cm` }, [
        { id: 'cubo', valor: R ** 3, error: 'GE19', siFuera: `${R ** 3} es el radio al cubo: falta la raíz cúbica.` },
        { id: 'diam', valor: 2 * R, error: 'G-RAD', siFuera: `${2 * R} cm es el diámetro.` },
        // Con R = 4 o 9 la raíz cuadrada de R³ es entera (√64 = 8, el diámetro de R = 4): ese error no se ofrece.
        { id: 'raiz2', valor: Math.sqrt(R ** 3), texto: `√${R ** 3} cm`, error: 'GE19', siFuera: 'Sacaste raíz cuadrada; el radio está al cubo, va la raíz cúbica.' },
        { id: 'sin', valor: R ** 3 * 4 / 3, error: 'GE19', siFuera: 'Solo quitaste el π: faltan el 4/3 y la raíz cúbica.' },
      ].filter(o => o.id !== 'raiz2' || !Number.isInteger(Math.sqrt(R ** 3))), x => `${f(x)} cm`),
      solucion: { texto: 'Se despeja el radio:', ecuacion: junto([`4/3 · π · R³ = ${fmt(V)}`, FL, `R³ = ${R ** 3}`, FL, dO('R'), ` = ${R} cm`]) } };
  }
  const PRED5 = 'Un plano corta, a la misma altura, una media pelota y un tarro de su mismo ancho con un cono adentro. ¿Qué tiene más área: el círculo de la pelota o el anillo entre tarro y cono?';
  const BOLES = [9, 12, 15, 6, 18, 21];
  const SUBE = [[12, 6], [4, 3], [10, 5], [8, 4], [9, 6], [15, 10]];
  function resuelveEsf(s) {
    if (s % 2 === 0) {
      const R = BOLES[(s / 2) % BOLES.length], V = 2 * R ** 3 / 3, L = V * 3.14 / 1000;
      return {
        enunciado: `Una olla tiene forma de media esfera de ${2 * R} cm de diámetro. ¿Cuántos litros de sopa le caben, llena hasta el borde?`,
        datos: [D_VE, D_LITRO, D_PI, 'El radio es la mitad del diámetro.'],
        dibujo: fig(zonaCorte(R, [[-R, 0]], `Corte de una olla en forma de media esfera de ${R} cm de radio.`, { R: `${R} cm` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden lo que cabe en media esfera, en litros.' },
          { tipo: 'datos', texto: `El diámetro es ${2 * R} cm, así que el radio es ${R} cm.` },
          { tipo: 'regla', texto: 'La media esfera es la mitad de la esfera: dos tercios de π por el radio al cubo.', ecuacion: junto([dF('V'), ' = ', { frac: ['1', '2'] }, ' · ', { frac: ['4', '3'] }, 'π', { sup: [dO('R'), '3'] }, ' = ', { frac: ['2', '3'] }, 'π', { sup: [dO('R'), '3'] }]) },
          { tipo: 'cuentas', texto: 'El volumen y su paso a litros:', ecuacion: junto([dF('V'), ` = 2/3 · π · ${R}³ = ${pi(V)} cm³ ≈ ${f(V * 3.14, 0)} cm³`, FL, dF(`${f(L, 2)} L`)]) },
          { tipo: 'sentido', texto: `El cilindro de la misma boca y ${R} cm de alto tendría π · ${R}³ ≈ ${f(3.14 * R ** 3, 0)} cm³: la olla lleva menos, como debe ser.` },
        ],
        respuesta: [dF(`unos ${f(L, 1)} litros`)],
      };
    }
    const [Rc, Rb] = SUBE[((s - 1) / 2) % SUBE.length], sube = 4 * Rb ** 3 / (3 * Rc * Rc);
    const exacto = Math.abs(sube * 100 - Math.round(sube * 100)) < 1e-9;
    return {
      enunciado: `En un balde cilíndrico de ${Rc} cm de radio, con agua, se hunde por completo una bola de ${Rb} cm de radio. ¿Cuánto sube el agua?`,
      datos: [D_VE, D_V],
      pasos: [
        { tipo: 'pide', texto: 'Piden cuánto sube el agua: la altura de la capa de agua que la bola desplaza.' },
        { tipo: 'datos', texto: `El balde tiene ${Rc} cm de radio y la bola, ${Rb} cm. La bola queda toda bajo el agua.` },
        { tipo: 'regla', texto: 'El agua sube lo que ocupa la bola; esa capa es un cilindro con la base del balde.', ecuacion: junto([{ frac: ['4', '3'] }, 'π', { sup: [dO('R'), '3'] }, ' = π', { sup: [dO('r'), '2'] }, ' · s']) },
        { tipo: 'cuentas', texto: 'El volumen de la bola, repartido sobre la base del balde:', ecuacion: junto([`4/3 · π · ${Rb}³ = ${pi(4 * Rb ** 3 / 3)}`, FL, `s = ${pi(4 * Rb ** 3 / 3)} ÷ ${pi(Rc * Rc)} ${exacto ? '=' : '≈'} ${f(sube)} cm`]) },
        { tipo: 'sentido', texto: `Sube menos que el diámetro de la bola, ${2 * Rb} cm, porque el balde es ${Rc > Rb ? 'más ancho que ella' : 'igual de ancho'}.` },
      ],
      respuesta: [`${exacto ? '' : 'unos '}${f(sube)} cm`],
    };
  }

  // En el mundo (idea 5). Fuente leída en la segunda auditoría (23 dic 2026): Snyder, «Map Projections: A Working
  // Manual» (USGS, 1987; archive.org): tabla 2, radio de la Luna 1738,0 km; radio de la esfera de igual volumen que la
  // Tierra, 6 371 221 m. (6371 ÷ 1738)³ ≈ 49,3: «unas 50 lunas» sale de la cuenta. Antes citaba hojas de la NASA (1737 km).
  const MUNDO_ESF = {
    hecho: 'En la Tierra cabrían unas 50 lunas',
    parrafos: [
      'La Luna tiene unos 1738 km de radio y la Tierra, unos 6371 km. El radio de la Tierra es algo menos de cuatro veces el de la Luna.',
      'Sin embargo, si la Tierra fuera hueca, adentro cabrían unas 50 lunas. El volumen crece con el cubo del radio, y eso multiplica cualquier diferencia de tamaño.',
    ],
    figura: fig({ alt: 'La Tierra y la Luna dibujadas a escala: la Luna tiene un poco más de un cuarto del radio de la Tierra.', vista: { x: [-2.6, 2.6], y: [-2.0, 1.7] },
      puntos: [pt('T', [-0.6, 0]), pt('L', [1.75, 0])], circulos: [{ centro: 'T', r: 1.5 }, { centro: 'L', r: 1.5 * 1738 / 6371 }],
      rotulos: [{ x: -0.6, y: -1.85, texto: 'Tierra' }, { x: 1.75, y: -0.7, texto: 'Luna' }] }),
    pregunta: {
      texto: 'Con un radio de unos 1738 km, ¿cuál es el volumen de la Luna, más o menos?',
      opciones: [
        { id: 'c', texto: 'Unos 22 000 millones de km³', correcta: true },
        { id: 'sin3', texto: 'Unos 66 000 millones de km³', error: 'GE-REV5', siFuera: 'Usaste 4πR³ sin dividir entre 3: sale el triple.' },
        { id: 'area', texto: 'Unos 38 millones de km³', error: 'GE14', siFuera: 'Calculaste 4πR², la superficie de la Luna en km²: es un área, no un volumen.' },
        { id: 'cono', texto: 'Unos 5500 millones de km³', error: 'GE20', siFuera: 'Tomaste un tercio de πR³, como en un cono. La esfera es cuatro tercios.' },
      ],
      porque: 'V = 4/3 · π · 1738³ ≈ 2,2 · 10¹⁰ km³: unos 22 000 millones de km³.',
    },
    fuente: 'J. P. Snyder, «Map Projections: A Working Manual», USGS, 1987: radios de la Luna y de la Tierra.',
  };

  const esfIdea = {
    id: 'esfera',
    titulo: 'Volumen de la esfera',
    pregunta: '¿Cuánto ocupa una pelota en su tarro?',
    temas: ['Esfera y sus partes'],
    pieza: GF,
    aprendizaje: 'Cada corte de la semiesfera tiene el área del cilindro menos la del cono: la esfera ocupa dos tercios de su tarro, 4πR³/3.',
    actividad: 'Cortar una pelota a distintas distancias del centro y medir el corte.',
    lee: {
      tarjetas: [
        { titulo: 'Cortes de una pelota', texto: 'Todo corte plano de una esfera es un círculo. El más grande pasa por el centro y tiene el radio R de la esfera. Si el plano se aleja una distancia d del centro, el círculo se achica.',
          pieza: GF, dibujo: fig(esferaCorte(5, 3, 'Corte de una pelota por un plano a la distancia d del centro: un círculo de radio r.', { R: 'R', d: 'd', r: 'r' })) },
        { titulo: 'Pedazos de esfera', texto: 'Media esfera se llama semiesfera. Un corte recto separa un segmento esférico, como el agua de un bol. Dos cortes por el eje, como un gajo, forman una cuña esférica.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a mover un corte en una pelota de 5 cm de radio. Mira el triángulo que forman R, d y el radio del corte.' },
      ],
    },
    ejemplos: EJ5,
    juega: {
      pieza: GF,
      consigna: 'Una pelota de 5 cm de radio. Mueve el plano del corte y mira el círculo que deja.',
      mision: { texto: 'Haz un corte de 4 cm de radio.', logrado: v => v.d === 3,
        bien: 'A 3 cm del centro: 5² − 3² = 16, y el radio del corte es 4 cm.' },
      voz: 'R, d y el radio del corte forman un triángulo rectángulo.',
      leyenda: [
        { s: dO('R'), t: 'el radio de la pelota: 5 cm' },
        { s: 'd', t: 'la distancia del corte al centro' },
        { s: dO('r'), t: 'el radio del corte' },
      ],
      controles: [{ id: 'd', etiqueta: 'distancia d', min: 0, max: 5, paso: 1, inicio: 1, unidad: 'cm', decimales: 0 }],
      dibujo: v => ({ datos: esferaCorte(5, v.d, `Corte de una pelota de 5 cm de radio por un plano a ${v.d} cm del centro.`, { R: 'R', d: v.d ? 'd' : undefined, r: 'r' }), estado: {} }),
      lectura: v => { const r2 = 25 - v.d * v.d, r = Math.sqrt(r2); return [junto([dO('r'), ` = √(5² − ${v.d}²) `, Number.isInteger(r) ? '=' : '≈', ' ', dO(`${f(r)} cm`)])]; },
      minimo: 3,
    },
    predice: {
      pregunta: PRED5,
      datos: ['La media pelota y el tarro tienen 5 cm de radio; el tarro, 5 cm de alto.', 'El cono tiene su base en la tapa del tarro y su punta en el centro del fondo.', 'El plano corta a los dos a 3 cm sobre su base.'],
      voz: 'En el juego viste el corte de la pelota a 3 cm del centro.',
      opciones: [
        { id: 'c', texto: 'Los dos tienen la misma área', correcta: true },
        { id: 'circ', texto: 'El círculo, porque está lleno', error: 'GE-REV5', siFuera: 'Es cierto que el anillo tiene un hueco. Pero llega hasta el borde del tarro, a 5 cm, y el círculo solo hasta 4 cm.' },
        { id: 'anillo', texto: 'El anillo, porque llega al borde del tarro', error: 'GE-REV5', siFuera: 'Bien visto que el anillo es más ancho. Pero a esa altura el cono le quita un hueco de 3 cm de radio, y eso le resta bastante.' },
        { id: 'doble', texto: 'El anillo, casi el doble', error: 'GE-REV5', siFuera: 'El anillo va de 3 cm a 5 cm del eje y el círculo de 0 a 4 cm: sus áreas no están tan lejos. Haz las dos cuentas.' },
      ],
      dibujo: fig(cavalieri(5, 3, 'Media pelota de 5 cm de radio junto a un tarro de 5 cm de radio y 5 cm de alto con un cono adentro de punta abajo, y un plano a 3 cm de altura que corta a los dos.', { rotulos: [{ x: -1.6, y: 0.95, texto: 'media pelota' }, { x: 1.6, y: 0.95, texto: 'tarro − cono' }] })),
      revelar: fig(cavalieri(5, 3, 'El corte de la media pelota, un círculo de 4 cm de radio, y el anillo entre el tarro y el cono, de radios 5 cm y 3 cm: los dos miden 16π cm².', { rotulos: [{ x: -1.6, y: 0.95, texto: '16π cm²' }, { x: 1.6, y: 0.95, texto: '16π cm²' }] })),
      coincide: 'Coincide: el círculo mide π · 4² = 16π cm² y el anillo, π · 5² − π · 3² = 16π cm².',
      noCoincide: 'Revisemos: el círculo mide π · 4² = 16π cm², y el anillo, π · 5² − π · 3² = 16π cm². Son iguales.',
    },
    mira: {
      haz: ['Corta la media pelota', 'Corta el tarro y el cono', 'Compara los volúmenes', 'Dobla para la pelota entera'],
      pieza: GF,
      datos: cavalieri(5, 3, 'Media pelota de 5 cm de radio junto a un tarro de 5 cm de radio y 5 cm de alto con un cono adentro de vértice abajo. Un plano a 3 cm de altura corta un círculo en la media pelota y un anillo entre el cilindro y el cono.',
        { desde: 1, rotulos: [{ x: -1.6, y: 0.95, texto: 'media pelota' }, { x: 1.6, y: 0.95, texto: 'tarro − cono' }] }),
      voz: 'Mismos cortes a cada altura, mismo volumen.',
      pasos: [
        { estado: { corte: 0 }, texto: 'A la izquierda, media pelota de radio R. A la derecha, un tarro cilíndrico de radio R y altura R con un cono adentro, de punta abajo.' },
        { estado: { corte: 1 }, texto: 'A la altura d, la media pelota se corta en un círculo de radio r, con r² = R² − d²: su área es π(R² − d²).', ecuacion: junto(['π', { sup: [dO('r'), '2'] }, ' = π(', { sup: [dO('R'), '2'] }, ' − ', { sup: ['d', '2'] }, ')']) },
        { estado: { corte: 2 }, texto: 'A la misma altura, el cono tiene radio d. Lo que queda entre el tarro y el cono es un anillo de área πR² − πd²: la misma.', ecuacion: junto(['π', { sup: [dO('R'), '2'] }, ' − π', { sup: ['d', '2'] }]) },
        { estado: { corte: 3 }, texto: 'Si a cada altura los cortes miden lo mismo, los volúmenes son iguales: es el principio de Cavalieri. La media pelota es el tarro menos el cono.', ecuacion: junto(['π', { sup: [dO('R'), '3'] }, ' − ', { frac: ['1', '3'] }, 'π', { sup: [dO('R'), '3'] }, ' = ', { frac: ['2', '3'] }, 'π', { sup: [dO('R'), '3'] }]) },
        { estado: { corte: 4 }, texto: 'La pelota entera es el doble, 4πR³/3. Su tarro, de altura 2R, tiene 2πR³: la pelota ocupa dos tercios.', ecuacion: junto([dF('V'), ' = ', { frac: ['4', '3'] }, 'π', { sup: [dO('R'), '3'] }]) },
      ],
    },
    regla: {
      texto: 'Una esfera de radio R encierra cuatro tercios de π por R al cubo: dos tercios del cilindro que la envuelve. Una semiesfera es la mitad; una cuña de ángulo θ, la fracción θ/360°. Un segmento esférico de altura h se calcula con su propia fórmula.',
      ecuacion: [{ llave: junto([dF('V'), ' = ', { frac: ['4', '3'] }, 'π', { sup: [dO('R'), '3'] }]), nota: 'esfera' }, '   ',
        { llave: junto(['V = ', { frac: ['θ', '360°'] }, ' · ', { frac: ['4', '3'] }, 'π', { sup: [dO('R'), '3'] }]), nota: 'cuña' }, '   ',
        { llave: junto(['V = ', { frac: [['π', { sup: [dI('h'), '2'] }, '(3', dO('R'), ' − ', dI('h'), ')'], '3'] }]), nota: 'segmento' }],
      condicion: 'R es el radio de la esfera; en el segmento, h se mide del plano del corte a la punta, en perpendicular.',
      voz: 'Radio al cubo, por cuatro tercios de π.',
      dibujo: fig(esferaEnTarro(5, 'Una esfera de radio R dentro del cilindro que la envuelve, de radio R y altura 2R.', { r: 'R', h: '2R', pinta: true })),
    },
    mundo: MUNDO_ESF,
    resuelve: { pieza: GF, generar: resuelveEsf },
    ahoraTu: {
      pieza: GF,
      voz: 'En el volumen, el radio va al cubo; en el área, al cuadrado.',
      generar(s) { return conCuatro([casoVolEsfera5, casoSemi5, casoCuna5, casoSeg5, casoRadio5][s % 5], azar(s + 7), firmasDe(EJ5, [PRED5])); },
    },
  };

  // ======================= Idea 6: teorema de Pappus-Guldin =======================
  // Cambia: la distancia de un rectángulo al eje · Permanece: el rectángulo, 2 cm por 4 cm · Progresa: el volumen del
  // tubo y el camino de su centro · Se reserva: una región redonda (el juego solo gira rectángulos) · Debe verse: el
  // volumen es el área por el camino del centroide.
  // Corte por el eje (2D, a escala): el eje vertical en x = 0, la región a la derecha con su centroide G a la distancia
  // d, y su reflejo a la izquierda (más tenue). forma: { rect: [ancho, alto] } | { circ: radio } | { tri: [base, alto] }
  // (triángulo rectángulo con el cateto vertical del lado del eje). o.d, o.A, o.medidas: rótulos; o.camino: la vuelta de G.
  function pappusCorte(forma, d, alt, o = {}) {
    const ancho = forma.rect ? forma.rect[0] : forma.circ ? 2 * forma.circ : forma.tri[0], alto = forma.rect ? forma.rect[1] : forma.circ ? 2 * forma.circ : forma.tri[1];
    const ext = d + (forma.tri ? 2 * ancho / 3 : ancho / 2), k = Math.min(2.5 / ext, 2.9 / alto), yc = forma.tri ? alto / 3 : 0;
    const figura = sg => {
      if (forma.circ) return U.arco([sg * d * k, 0], forma.circ * k, 0, 360, 48);
      if (forma.rect) { const [w, h] = forma.rect, x0 = (d - w / 2) * k, x1 = (d + w / 2) * k; return [[sg * x0, -h / 2 * k], [sg * x1, -h / 2 * k], [sg * x1, h / 2 * k], [sg * x0, h / 2 * k]]; }
      const [b, h] = forma.tri, x0 = (d - b / 3) * k, y0 = -yc * k; return [[sg * x0, y0], [sg * (x0 + b * k), y0], [sg * x0, y0 + h * k]];
    };
    const yE = Math.max(alto * k / 2 + 0.3, 1.6);
    const D = { alt, vista: o.vista || { x: [-3.1, 3.1], y: [-yE - 0.1, yE + 0.1] },
      puntos: [pt('E0', [0, -yE], { sinPunto: true }), pt('E1', [0, yE], { sinPunto: true }), pt('G', [d * k, 0], { rotulo: 'G', lado: 300 }), pt('H', [0, 0], { sinPunto: true })],
      regiones: [{ puntos: figura(1), color: 'h', opacidad: 0.25 }, { puntos: figura(-1), color: 'h', opacidad: 0.06, sinBorde: true }],
      curvas: [], rotulos: [{ x: 0.12, y: yE - 0.05, texto: 'eje', ancla: 'start' }],
      segmentos: [{ de: 'E0', a: 'E1', discontinua: true, grosor: 'fino' }, { de: 'H', a: 'G', discontinua: true, grosor: 'fino' }] };
    // La distancia d, en una cota por debajo de la región (sobre el radio H–G, el lado de la región cruzaba el rótulo).
    // Si el lado de abajo lleva su medida, la cota baja más: a la misma altura, «2 cm» y «d = 2 cm» se encimaban
    // (segunda auditoría, 23 dic). La vista crece hacia abajo lo mismo.
    const baja = o.medidas && !forma.circ ? 0.55 : 0;
    const yd = Math.min(...figura(1).map(q => q[1])) - 0.3 - baja;
    if (baja && !o.vista) D.vista.y[0] = Math.min(D.vista.y[0], yd - 0.45);
    D.puntos.push(pt('Da', [0, yd], { sinPunto: true }), pt('Db', [d * k, yd], { sinPunto: true }));
    D.segmentos.push({ de: 'Da', a: 'Db', texto: o.d ?? 'd' });
    D.curvas.push({ puntos: figura(1).concat([figura(1)[0]]) });
    if (o.camino) D.curvas.push({ puntos: U.arco([0, 0], 1, 0, 360, 48).map(p => [p[0] * d * k, p[1] * d * k * 0.08]), discontinua: true, grosor: 'fino' });
    if (o.medidas && forma.rect) {
      const [w, h] = forma.rect, x0 = (d - w / 2) * k, x1 = (d + w / 2) * k;
      D.puntos.push(pt('R0', [x0, -h / 2 * k], { sinPunto: true }), pt('R1', [x1, -h / 2 * k], { sinPunto: true }), pt('R2', [x1, h / 2 * k], { sinPunto: true }));
      D.segmentos.push({ de: 'R0', a: 'R1', texto: o.medidas[0] }, { de: 'R1', a: 'R2', texto: o.medidas[1] });
    }
    // El radio del círculo, hacia arriba: hacia la derecha se montaba sobre la G.
    if (o.medidas && forma.circ) { D.puntos.push(pt('C1', [d * k, forma.circ * k], { sinPunto: true })); D.segmentos.push({ de: 'G', a: 'C1', color: 'o', texto: o.medidas[0], lado: -1 }); }
    if (o.medidas && forma.tri) {
      const [b, h] = forma.tri, x0 = (d - b / 3) * k, y0 = -yc * k;
      D.puntos.push(pt('T0', [x0, y0], { sinPunto: true }), pt('T1', [x0 + b * k, y0], { sinPunto: true }), pt('T2', [x0, y0 + h * k], { sinPunto: true }));
      D.segmentos.push({ de: 'T0', a: 'T1', texto: o.medidas[0] }, { de: 'T0', a: 'T2', texto: o.medidas[1], lado: -1 });
    }
    if (o.A) D.rotulos.push({ x: d * k, y: Math.max(...figura(1).map(q => q[1])) + 0.3, texto: o.A, color: 'h' });
    return D;
  }

  const D_PA = ['Teorema de Pappus-Guldin (volumen): ', dF('V'), ' = ', dA('A'), ' · 2πd.'];
  const D_PS = ['Teorema de Pappus-Guldin (superficie): S = L · 2πd.'];
  const D_CIRC = ['Área de un círculo de radio r: π', { sup: [dO('r'), '2'] }, '; su borde mide 2π', dO('r'), '.'];

  // Ejemplos de la idea 6. Cuentas rehechas en solidos-de-revolucion.test.js (y comprobadas con cilindros y conos
  // cuando se puede).
  const EJ6 = [
    { nivel: 1, titulo: 'Un cuadrado que gira',
      figura: fig(pappusCorte({ rect: [2, 2] }, 3, 'Un cuadrado de 2 cm de lado con su centro a 3 cm del eje.', { d: '3 cm', medidas: ['2 cm', '2 cm'] })),
      enunciado: 'Un cuadrado de 2 cm de lado gira alrededor de un eje de su plano. Su centro está a 3 cm del eje y el eje no lo toca. ¿Qué volumen engendra?',
      datos: [D_PA],
      solucion: [{ texto: 'El área es 4 cm² y el centro recorre una vuelta de radio 3 cm:', ecuacion: junto([dF('V'), ' = ', dA('4'), ' · 2π · 3 = ', dF('24π cm³')]) }],
      respuesta: [dF('24π cm³')] },
    { nivel: 1, titulo: 'Un rectángulo',
      enunciado: 'Un rectángulo de 3 cm por 2 cm gira alrededor de un eje que no lo toca, y su centro está a 4 cm del eje. ¿Qué volumen engendra?',
      datos: [D_PA],
      solucion: [{ texto: 'Área por camino del centro:', ecuacion: junto([dF('V'), ' = ', dA('6'), ' · 2π · 4 = ', dF('48π cm³')]) }],
      respuesta: [dF('48π cm³')] },
    { nivel: 1, titulo: 'El camino del centro',
      enunciado: 'El centroide de una región está a 5 cm del eje. ¿Cuánto recorre en una vuelta completa?',
      datos: ['Una vuelta de radio d mide 2πd.'],
      solucion: [{ texto: 'Recorre una circunferencia de radio 5 cm:', ecuacion: junto(['2π · 5 = 10π cm']) }],
      respuesta: ['10π cm, unos 31,4 cm'] },
    { nivel: 1, titulo: 'Un círculo que gira',
      figura: fig(pappusCorte({ circ: 1 }, 4, 'Un círculo de 1 cm de radio con su centro a 4 cm del eje.', { d: '4 cm', medidas: ['1 cm'] })),
      enunciado: 'Un círculo de 1 cm de radio gira alrededor de un eje que está a 4 cm de su centro. ¿Qué volumen tiene el anillo que engendra?',
      datos: [D_PA, D_CIRC],
      solucion: [{ texto: 'El área es π · 1² = π cm², y el centro recorre 2π · 4 = 8π cm:', ecuacion: junto([dF('V'), ' = ', dA('π'), ' · 8π = ', dF('8π² cm³')]) }],
      respuesta: [dF('8π² cm³'), ', unos 79 cm³'] },
    { nivel: 1, titulo: 'La superficie de un anillo',
      enunciado: 'Una circunferencia de 1 cm de radio gira alrededor de un eje a 4 cm de su centro. ¿Qué área tiene la superficie que engendra?',
      datos: [D_PS, D_CIRC],
      solucion: [{ texto: 'La línea mide 2π · 1 = 2π cm, y su centro recorre 2π · 4 = 8π cm:', ecuacion: junto(['S = 2π · 8π = 16π² cm²']) }],
      respuesta: ['16π² cm²'] },
    { nivel: 2, titulo: 'Comprobar con el cilindro',
      figura: fig(pappusCorte({ rect: [3, 5] }, 1.5, 'Un rectángulo de 3 cm por 5 cm pegado al eje por su lado de 5 cm.', { d: '1,5 cm', medidas: ['3 cm', '5 cm'] })),
      enunciado: 'Un rectángulo de 3 cm por 5 cm gira alrededor de su lado de 5 cm. Calcula el volumen con Pappus y compruébalo con el cilindro.',
      datos: [D_PA, D_V],
      solucion: [{ texto: 'El centro está a 1,5 cm del eje:', ecuacion: junto([dF('V'), ' = ', dA('15'), ' · 2π · 1,5 = ', dF('45π cm³')]) },
        { texto: 'El cilindro de radio 3 y altura 5 da lo mismo: π · 3² · 5 = 45π cm³.' }],
      respuesta: [dF('45π cm³')] },
    { nivel: 2, titulo: 'Un triángulo que gira',
      figura: fig(pappusCorte({ tri: [3, 4] }, 1, 'Un triángulo rectángulo con el cateto de 4 cm sobre el eje y el de 3 cm perpendicular.', { d: '1 cm', medidas: ['3 cm', '4 cm'] })),
      enunciado: 'Un triángulo rectángulo de catetos 3 cm y 4 cm gira alrededor del cateto de 4 cm. Su centroide está a 1 cm del eje. Calcula el volumen con Pappus.',
      datos: [D_PA],
      solucion: [{ texto: 'El área es 3 · 4 ÷ 2 = 6 cm²:', ecuacion: junto([dF('V'), ' = ', dA('6'), ' · 2π · 1 = ', dF('12π cm³')]) },
        { texto: 'Es el cono de radio 3 y altura 4: π · 9 · 4 ÷ 3 = 12π cm³.' }],
      respuesta: [dF('12π cm³')] },
    { nivel: 2, titulo: 'Una cámara de llanta',
      enunciado: 'La cámara de una llanta tiene forma de rosquilla: su corte es un círculo de 3 cm de radio, con el centro a 10 cm del eje. ¿Cuánto aire le cabe?',
      datos: [D_PA, D_CIRC],
      solucion: [{ texto: 'El área del corte es 9π cm² y el centro recorre 20π cm:', ecuacion: junto([dF('V'), ' = ', dA('9π'), ' · 20π = ', dF('180π² cm³')]) }],
      respuesta: [dF('180π² cm³'), ', unos 1777 cm³'] },
    { nivel: 2, titulo: 'La distancia desconocida',
      enunciado: 'Un cuadrado de 2 cm de lado gira alrededor de un eje que no lo toca y engendra 40π cm³. ¿A qué distancia del eje está su centro?',
      datos: [D_PA],
      solucion: [{ texto: 'Se despeja d:', ecuacion: junto(['4 · 2π · d = 40π', FL, 'd = 5 cm']) }],
      respuesta: ['5 cm'] },
    { nivel: 2, titulo: 'La pared de un tubo',
      enunciado: 'Un segmento de 4 cm, paralelo al eje y a 3 cm de él, da una vuelta. ¿Qué área tiene la superficie que engendra?',
      datos: [D_PS],
      solucion: [{ texto: 'Su punto medio recorre 2π · 3 = 6π cm:', ecuacion: junto(['S = 4 · 6π = 24π cm²']) },
        { texto: 'Es la pared de un cilindro de radio 3 y altura 4: 2π · 3 · 4 = 24π cm².' }],
      respuesta: ['24π cm²'] },
    { nivel: 3, titulo: 'El triángulo lejos del eje',
      figura: fig(pappusCorte({ tri: [3, 4] }, 4, 'Un triángulo rectángulo de catetos 3 cm y 4 cm; su cateto de 4 cm es paralelo al eje y está a 3 cm de él.', { d: '?', medidas: ['3 cm', '4 cm'] })),
      enunciado: 'Un triángulo rectángulo de catetos 3 cm y 4 cm tiene su cateto de 4 cm paralelo al eje, a 3 cm de él, y el otro cateto apunta hacia afuera. ¿Qué volumen engendra al girar?',
      datos: [D_PA, 'El centroide de un triángulo rectángulo está a un tercio de cada cateto, desde el ángulo recto.'],
      alternativas: ['36π cm³', '72π cm³', '24π cm³', '96π cm³', '48π cm³'],
      solucion: [{ texto: 'El centroide está a 3 + 3 ÷ 3 = 4 cm del eje, y el área es 6 cm²:', ecuacion: junto([dF('V'), ' = ', dA('6'), ' · 2π · 4 = ', dF('48π cm³')]) },
        { texto: '36π cm³ usa el cateto cercano, a 3 cm; 72π cm³, el vértice lejano, a 6 cm; 24π cm³ da media vuelta; 96π cm³ usa el rectángulo de 12 cm².' }],
      respuesta: [dF('48π cm³')] },
    { nivel: 3, titulo: 'El centroide del semicírculo',
      enunciado: 'Un semicírculo de 3 cm de radio gira alrededor de su diámetro y engendra una esfera. ¿A qué distancia del diámetro está su centroide?',
      datos: [D_PA, D_VE, D_CIRC],
      alternativas: ['4/π cm', '3/2 cm', '4 cm', 'π/4 cm'],
      solucion: [{ texto: 'La esfera tiene 4/3 · π · 3³ = 36π cm³, y el semicírculo, 9π/2 cm². Pappus al revés:', ecuacion: junto([{ frac: ['9π', '2'] }, ' · 2π · d = 36π', FL, 'd = ', { frac: ['4', 'π'] }, ' cm']) },
        { texto: 'Son unos 1,27 cm. 3/2 cm es la mitad del radio; 4 cm olvida un π; π/4 cm invierte la fracción.' }],
      respuesta: ['4/π cm, unos 1,27 cm'] },
    { nivel: 3, titulo: 'La superficie de una rosquilla',
      enunciado: 'El corte de una rosquilla de plástico es un círculo de 3 cm de radio, con su centro a 8 cm del eje. ¿Cuánto plástico tiene su superficie?',
      datos: [D_PS, D_CIRC],
      alternativas: ['144π² cm²', '96π² cm²', '48π² cm²', '132π² cm²'],
      solucion: [{ texto: 'La línea que gira es la circunferencia, 2π · 3 = 6π cm, y su centro recorre 16π cm:', ecuacion: junto(['S = 6π · 16π = 96π² cm²']) },
        { texto: '144π² es el volumen, con el área del círculo; 48π² da media vuelta; 132π² usa el borde de afuera, a 11 cm.' }],
      respuesta: ['96π² cm²'] },
    { nivel: 3, titulo: 'Un tubo con hueco',
      figura: fig(pappusCorte({ rect: [2, 6] }, 5, 'Un rectángulo de 2 cm por 6 cm, paralelo al eje, con su lado cercano a 4 cm del eje.', { d: '?', medidas: ['2 cm', '6 cm'] })),
      enunciado: 'Un rectángulo de 2 cm de ancho y 6 cm de alto, paralelo al eje, tiene su lado cercano a 4 cm del eje. ¿Qué volumen engendra?',
      datos: [D_PA, D_V],
      alternativas: ['96π cm³', '144π cm³', '120π cm³', '60π cm³'],
      solucion: [{ texto: 'El centro está a 4 + 1 = 5 cm:', ecuacion: junto([dF('V'), ' = ', dA('12'), ' · 2π · 5 = ', dF('120π cm³')]) },
        { texto: 'Con cilindros: π(6² − 4²) · 6 = 120π cm³. 96π usa d = 4; 144π, d = 6; 60π da media vuelta.' }],
      respuesta: [dF('120π cm³')] },
    { nivel: 3, titulo: 'Pegado al eje',
      enunciado: 'Un cuadrado de 2 cm de lado gira alrededor de uno de sus lados. ¿Qué volumen engendra?',
      datos: [D_PA],
      alternativas: ['4π cm³', '16π cm³', '2π cm³', '8π cm³'],
      solucion: [{ texto: 'El centro está a 1 cm del eje:', ecuacion: junto([dF('V'), ' = ', dA('4'), ' · 2π · 1 = ', dF('8π cm³')]) },
        { texto: 'Es el cilindro de radio 2 y altura 2. 4π da media vuelta; 16π toma d = 2, el lado lejano; 2π usa un cilindro de radio 1.' }],
      respuesta: [dF('8π cm³')] },
  ];

  // «Ahora tú» de la idea 6. Tipos: el rectángulo que gira, la rosquilla (volumen), la superficie de la rosquilla, la
  // distancia desde el volumen y el triángulo con un cateto paralelo al eje.
  function casoRect6(r) {
    const w = r.ent(1, 4), h = r.ent(2, 6), cerca = r.ent(1, 6), d = cerca + w / 2, A = w * h, V = 2 * A * d;
    return { pregunta: `Un rectángulo de ${w} cm de ancho y ${h} cm de alto, paralelo al eje, tiene su lado cercano a ${cerca} cm del eje. ¿Qué volumen engendra al girar?`,
      datos: [D_PA],
      opciones: ops({ valor: V, texto: `${pi(V)} cm³` }, [
        { id: 'cerca', valor: 2 * A * cerca, error: 'GE-REV3', siFuera: `Usaste el lado cercano, a ${cerca} cm. Va la distancia del centro, ${f(d)} cm. Así sale ${pi(2 * A * cerca)} cm³.` },
        { id: 'lejos', valor: 2 * A * (cerca + w), error: 'GE-REV3', siFuera: `Usaste el lado lejano, a ${cerca + w} cm, y sale ${pi(2 * A * (cerca + w))} cm³. Va la distancia del centro, ${f(d)} cm.` },
        { id: 'media', valor: A * d, error: 'GE-REV3', siFuera: `El centro recorre una vuelta entera, 2πd, no πd: con πd sale ${pi(A * d)} cm³.` },
        { id: 'tubo', valor: A * d * d, error: 'GE-REV6', siFuera: `Multiplicaste por d al cuadrado, como en un círculo, y sale ${pi(A * d * d)} cm³. Pappus usa el camino del centro, 2πd.` },
      ], x => `${pi(x)} cm³`),
      solucion: { texto: `El centro está a ${cerca} + ${f(w / 2)} = ${f(d)} cm del eje:`, ecuacion: junto([dF('V'), ` = ${A} · 2π · ${f(d)} = `, dF(`${pi(V)} cm³`)]) } };
  }
  function casoToro6(r) {
    const rr = r.ent(1, 4), d = rr + r.ent(1, 6), V = 2 * rr * rr * d;
    return { pregunta: `${r.de(['Una rosquilla', 'Un flotador', 'Un anillo de goma'])} tiene un corte circular de ${rr} cm de radio, con el centro a ${d} cm del eje. ¿Qué volumen tiene?`,
      datos: [D_PA, D_CIRC],
      opciones: ops({ valor: V, texto: `${pi2(V)} cm³` }, [
        { id: 'cerca', valor: 2 * rr * rr * (d - rr), error: 'GE-REV3', siFuera: `Usaste el borde cercano, a ${d - rr} cm; el centro está a ${d} cm. Así sale ${pi2(2 * rr * rr * (d - rr))} cm³.` },
        { id: 'lejos', valor: 2 * rr * rr * (d + rr), error: 'GE-REV3', siFuera: `Usaste el borde lejano, a ${d + rr} cm; el centro está a ${d} cm. Así sale ${pi2(2 * rr * rr * (d + rr))} cm³.` },
        { id: 'media', valor: rr * rr * d, error: 'GE-REV3', siFuera: `Con πd, media vuelta, sale ${pi2(rr * rr * d)} cm³: el centro da la vuelta entera, 2πd.` },
        { id: 'lin', valor: 4 * rr * d, error: 'GE14', siFuera: `Usaste el borde del círculo, 2π · ${rr}, en lugar de su área: eso da la superficie, ${pi2(4 * rr * d)} cm².` },
      ], x => `${pi2(x)} cm³`),
      solucion: { texto: `El área es π · ${rr}² = ${pi(rr * rr)} cm² y el centro recorre 2π · ${d} = ${pi(2 * d)} cm:`, ecuacion: junto([dF('V'), ` = ${pi(rr * rr)} · ${pi(2 * d)} = `, dF(`${pi2(V)} cm³`)]) } };
  }
  function casoSup6(r) {
    const rr = r.ent(1, 4), d = rr + r.ent(1, 6), S = 4 * rr * d;
    return { pregunta: `Una circunferencia de ${rr} cm de radio gira alrededor de un eje a ${d} cm de su centro. ¿Qué área tiene la superficie que engendra?`,
      datos: [D_PS, D_CIRC],
      opciones: ops({ valor: S, texto: `${pi2(S)} cm²` }, [
        { id: 'vol', valor: 2 * rr * rr * d, error: 'GE14', siFuera: `Usaste el área del círculo y salió ${pi2(2 * rr * rr * d)}, que es el volumen. La superficie usa la longitud de la circunferencia.` },
        { id: 'media', valor: 2 * rr * d, error: 'GE-REV3', siFuera: `Con πd, media vuelta, sale ${pi2(2 * rr * d)} cm². El centro da la vuelta entera.` },
        { id: 'lejos', valor: 4 * rr * (d + rr), error: 'GE-REV3', siFuera: `Usaste el borde lejano, a ${d + rr} cm: así sale ${pi2(4 * rr * (d + rr))} cm².` },
        { id: 'cerca', valor: 4 * rr * (d - rr), error: 'GE-REV3', siFuera: `Usaste el borde cercano, a ${d - rr} cm: así sale ${pi2(4 * rr * (d - rr))} cm².` },
      ], x => `${pi2(x)} cm²`),
      solucion: { texto: `La circunferencia mide ${pi(2 * rr)} cm y su centro recorre ${pi(2 * d)} cm:`, ecuacion: junto([`S = ${pi(2 * rr)} · ${pi(2 * d)} = ${pi2(S)} cm²`]) } };
  }
  function casoDist6(r) {
    const l = r.ent(1, 4), d = l / 2 + r.ent(1, 6), A = l * l, V = 2 * A * d;
    return { pregunta: `Un cuadrado de ${l} cm de lado gira alrededor de un eje que no lo toca y engendra ${pi(V)} cm³. ¿A qué distancia del eje está su centro?`,
      datos: [D_PA],
      opciones: ops({ valor: d, texto: `${f(d)} cm` }, [
        { id: 'sin2', valor: 2 * d, error: 'GE-REV3', siFuera: `Dividiste entre π y no entre 2π: así queda ${f(2 * d)} cm.` },
        { id: 'sinA', valor: A * d, error: 'GE-REV3', siFuera: `Falta dividir entre el área, ${A} cm²: así queda ${f(A * d)} cm.` },
        { id: 'lado', valor: d - l / 2, error: 'GE-REV3', siFuera: `${f(d - l / 2)} cm es la distancia del lado cercano, no la del centro.` },
        { id: 'diam', valor: d + l / 2, error: 'GE-REV3', siFuera: `${f(d + l / 2)} cm es la distancia del lado lejano, no la del centro.` },
      ], x => `${f(x)} cm`),
      solucion: { texto: 'Se despeja d:', ecuacion: junto([`${A} · 2π · d = ${pi(V)}`, FL, `d = ${f(d)} cm`]) } };
  }
  function casoTri6(r) {
    const b = 3 * r.ent(1, 3), h = r.ent(2, 6), cerca = r.ent(0, 5), d = cerca + b / 3, A = b * h / 2, V = 2 * A * d;
    const q = cerca ? `tiene su cateto de ${h} cm paralelo al eje, a ${cerca} cm de él, y el otro apunta hacia afuera` : `gira alrededor de su cateto de ${h} cm`;
    return { pregunta: `Un triángulo rectángulo de catetos ${b} cm y ${h} cm ${q}. ¿Qué volumen engendra al girar?`,
      datos: [D_PA, 'El centroide de un triángulo rectángulo está a un tercio de cada cateto, desde el ángulo recto.'],
      opciones: ops({ valor: V, texto: `${pi(V)} cm³` }, [
        { id: 'medio', valor: 2 * A * (cerca + b / 2), error: 'GE-REV3', siFuera: `Pusiste el centroide a la mitad del cateto; en un triángulo está a un tercio. Así sale ${pi(2 * A * (cerca + b / 2))} cm³.` },
        { id: 'rect', valor: 4 * A * d, error: 'GE-REV3', siFuera: `Usaste el área del rectángulo, ${b * h} cm², y sale ${pi(4 * A * d)} cm³. El triángulo es la mitad.` },
        { id: 'media', valor: A * d, error: 'GE-REV3', siFuera: `Con πd, media vuelta, sale ${pi(A * d)} cm³.` },
        { id: 'lejos', valor: 2 * A * (cerca + b), error: 'GE-REV3', siFuera: `Usaste el vértice lejano, a ${cerca + b} cm, y sale ${pi(2 * A * (cerca + b))} cm³.` },
      ], x => `${pi(x)} cm³`),
      solucion: { texto: `El área es ${f(A)} cm² y el centroide está a ${cerca ? `${cerca} + ` : ''}${b} ÷ 3 = ${f(d)} cm del eje:`, ecuacion: junto([dF('V'), ` = ${f(A)} · 2π · ${f(d)} = `, dF(`${pi(V)} cm³`)]) } };
  }
  const PRED6 = 'Un flotador sale de girar un círculo de 2 dm de radio cuyo centro está a 5 dm del eje. ¿Qué volumen tiene?';
  const TOROS = [[2, 6], [1, 5], [3, 7], [2, 9], [4, 10], [1, 8]];
  const TUBOS = [[2, 3, 5], [4, 1, 6], [3, 2, 4], [2, 5, 3], [6, 2, 8], [1, 4, 7]];
  function resuelvePapp(s) {
    if (s % 2 === 0) {
      const [rr, d] = TOROS[(s / 2) % TOROS.length], V = 2 * rr * rr * d;
      return {
        enunciado: `Una rosquilla tiene un corte circular de ${rr} cm de radio, y el centro de ese círculo está a ${d} cm del eje. ¿Qué volumen tiene?`,
        datos: [D_PA, D_CIRC],
        dibujo: fig(pappusCorte({ circ: rr }, d, `Un círculo de ${rr} cm de radio con su centro a ${d} cm del eje.`, { d: `${d} cm`, medidas: [`${rr} cm`] })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el volumen de la rosquilla, que sale de girar un círculo alrededor de un eje que no lo toca.' },
          { tipo: 'datos', texto: `El círculo tiene ${rr} cm de radio y su centro, que es su centroide, está a ${d} cm del eje.` },
          { tipo: 'regla', texto: 'Pappus: el volumen es el área de la región por el camino de su centroide.', ecuacion: junto([dF('V'), ' = ', dA('A'), ' · 2πd']) },
          { tipo: 'cuentas', texto: 'El área del círculo por el camino de su centro:', ecuacion: junto([dA(`${pi(rr * rr)}`), ` · 2π · ${d} = `, dF(`${pi2(V)} cm³`)]) },
          { tipo: 'sentido', texto: `Son unos ${f(V * Math.PI * Math.PI, 0)} cm³. Queda entre lo que darían los bordes, a ${d - rr} cm y a ${d + rr} cm del eje.` },
        ],
        respuesta: [dF(`${pi2(V)} cm³`)],
      };
    }
    const [w, cerca, h] = TUBOS[((s - 1) / 2) % TUBOS.length], d = cerca + w / 2, A = w * h, V = 2 * A * d, R1 = cerca + w;
    return {
      enunciado: `Un rectángulo de ${w} cm de ancho y ${h} cm de alto, paralelo al eje, tiene su lado cercano a ${cerca} cm del eje. ¿Qué volumen engendra? Compruébalo con cilindros.`,
      datos: [D_PA, D_V],
      dibujo: fig(pappusCorte({ rect: [w, h] }, d, `Un rectángulo de ${w} cm por ${h} cm con su lado cercano a ${cerca} cm del eje.`, { d: '?', medidas: [`${w} cm`, `${h} cm`] })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el volumen del tubo que engendra el rectángulo, y comprobarlo de otra forma.' },
        { tipo: 'datos', texto: `El área es ${w} · ${h} = ${A} cm². El centro está a ${cerca} + ${f(w / 2)} = ${f(d)} cm del eje.` },
        { tipo: 'regla', texto: 'Pappus: área por el camino del centroide. El tubo también es un cilindro menos su hueco.', ecuacion: junto([dF('V'), ' = ', dA('A'), ' · 2πd']) },
        { tipo: 'cuentas', texto: `Con Pappus, y con un cilindro de radio ${R1} cm menos su hueco de ${cerca} cm:`, ecuacion: junto([dF('V'), ` = ${A} · 2π · ${f(d)} = ${pi(V)}`, Y, `π(${R1}² − ${cerca}²) · ${h} = ${pi((R1 * R1 - cerca * cerca) * h)}`]) },
        { tipo: 'sentido', texto: 'Los dos caminos dan lo mismo. Pappus ahorra pensar en el hueco.' },
      ],
      respuesta: [dF(`${pi(V)} cm³`)],
    };
  }

  // En el mundo (idea 6). Fuentes leídas en la segunda auditoría (23 dic 2026): P. Rodrigues y otros, «Sensitivity of
  // alpha-particle-driven Alfvén eigenmodes to q-profile variation in ITER scenarios», arXiv:1601.01485 («the minor radius
  // a = 2 m… the tokamak's geometric axis Rvac = 6.2 m»); J. E. Vitela, «Stabilization of burn conditions in an ITER FEAT
  // like tokamak…», arXiv:physics/0410118 («The plasma core volume is assumed 837 m³»); bobinas que encierran el plasma:
  // arXiv:1506.00659. Con un corte circular de 2 m a 6,2 m del eje, Pappus da 4π · 2π · 6,2 ≈ 489,5 m³: el corte real es
  // más grande que ese círculo (se deduce de las dos cifras). La forma de D, la temperatura y el lugar no se pudieron
  // cotejar en una fuente abierta y salieron del texto.
  const MUNDO_PAPP = {
    hecho: 'El plasma del reactor ITER tiene forma de rosquilla',
    parrafos: [
      'En el reactor experimental de fusión ITER, el plasma es un gas muy caliente que se mantiene encerrado dentro de grandes bobinas. Ese plasma forma un anillo que tiene la forma de una rosquilla.',
      'La rosquilla tiene 6,2 m de radio mayor, del eje al centro del corte, y 2 m de radio menor. Los estudios del reactor le calculan a su plasma unos 840 m³: más de lo que da un corte redondo de 2 m de radio, así que su corte real es más grande que ese círculo.',
    ],
    figura: fig(pappusCorte({ circ: 2 }, 6.2, 'Corte de una rosquilla con un círculo de 2 m de radio cuyo centro está a 6,2 m del eje.', { d: '6,2 m', medidas: ['2 m'] })),
    pregunta: {
      texto: 'Si el corte del plasma fuera un círculo de 2 m de radio a 6,2 m del eje, ¿qué volumen tendría, más o menos?',
      opciones: [
        { id: 'c', texto: 'Unos 490 m³', correcta: true },
        { id: 'media', texto: 'Unos 245 m³', error: 'GE-REV3', siFuera: 'Usaste πd, media vuelta. El centro del corte da la vuelta entera, 2π · 6,2.' },
        { id: 'sinpi', texto: 'Unos 156 m³', error: 'GE-REV3', siFuera: 'El área, 4π ≈ 12,6 m², está bien, pero falta el π del camino: 2π · 6,2 ≈ 39 m.' },
        { id: 'diam', texto: 'Unos 1960 m³', error: 'G-RAD', siFuera: 'Tomaste 4 m, el ancho del corte, como su radio: el área sale cuatro veces mayor.' },
      ],
      porque: 'V = π · 2² · 2π · 6,2 ≈ 490 m³. Al plasma real se le calculan unos 840 m³: su corte es más grande que un círculo de 2 m de radio.',
    },
    fuente: 'P. Rodrigues y otros, arXiv:1601.01485 (radios de 6,2 m y 2 m); J. E. Vitela, arXiv:physics/0410118 (volumen).',
  };

  const pappIdea = {
    id: 'pappus',
    titulo: 'Teorema de Pappus-Guldin',
    pregunta: '¿Cuánto encierra una rosquilla?',
    temas: ['Teorema de Pappus-Guldin'],
    pieza: GF,
    aprendizaje: 'Una región que gira sobre un eje que no la cruza engendra un volumen igual a su área por el camino de su centroide.',
    actividad: 'Alejar del eje un rectángulo que gira y comparar el tubo con su centro.',
    lee: {
      tarjetas: [
        { titulo: 'Figuras que giran', texto: 'Si una figura plana gira alrededor de una recta de su plano, engendra un sólido. Un rectángulo pegado al eje engendra un cilindro; si se aleja del eje, engendra un tubo con un hueco.',
          pieza: GF, dibujo: fig(pappusCorte({ rect: [2, 4] }, 3, 'Un rectángulo a cierta distancia del eje y su reflejo al otro lado: al girar, engendra un tubo.', { camino: true })) },
        { titulo: 'El centroide', texto: 'El centroide de una figura es su punto de equilibrio: si la recortas en cartón, se sostiene sobre un dedo puesto ahí. En un rectángulo o en un círculo, es su centro.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a alejar del eje un rectángulo de 2 cm por 4 cm. Compara el volumen del tubo con el camino que recorre su centro.' },
      ],
    },
    ejemplos: EJ6,
    juega: {
      pieza: GF,
      consigna: 'Un rectángulo de 2 cm por 4 cm gira alrededor del eje. Cambia la distancia d de su centro al eje.',
      mision: { texto: 'Haz un tubo de 96π cm³.', logrado: v => v.d === 6,
        bien: 'Con el centro a 6 cm: 8 cm² por un camino de 12π cm.' },
      voz: 'Mira el volumen del tubo y el camino del centro.',
      leyenda: [
        { s: 'd', t: 'la distancia del centro G al eje' },
        { s: dF('V'), t: 'el volumen del tubo' },
      ],
      controles: [{ id: 'd', etiqueta: 'distancia d', min: 1, max: 7, paso: 1, inicio: 2, unidad: 'cm', decimales: 0 }],
      dibujo: v => ({ datos: pappusCorte({ rect: [2, 4] }, v.d, `Un rectángulo de 2 cm por 4 cm con su centro a ${v.d} cm del eje.`, { d: `d = ${v.d} cm`, medidas: ['2 cm', '4 cm'], camino: true }), estado: {} }),
      lectura: v => [junto([dF('V'), ` = ${pi(16 * v.d)} cm³`]), SEP, `camino de G = 2π · ${v.d} = ${pi(2 * v.d)} cm`],
      minimo: 3,
    },
    predice: {
      pregunta: PRED6,
      datos: ['El círculo del flotador tiene 2 dm de radio: su área es 4π dm².', 'Su centro está a 5 dm del eje; su borde cercano, a 3 dm, y el lejano, a 7 dm.'],
      voz: 'En el juego solo giraron rectángulos.',
      opciones: [
        { id: 'c', texto: '40π² dm³', correcta: true },
        { id: 'cerca', texto: '24π² dm³', error: 'GE-REV3', siFuera: 'Usaste el borde de adentro, a 3 dm. Pero la mitad del círculo está más lejos que el centro y la otra mitad más cerca: cuenta la distancia del centro.' },
        { id: 'lejos', texto: '56π² dm³', error: 'GE-REV3', siFuera: 'Usaste el borde de afuera, a 7 dm. Ese borde recorre más, pero el de adentro recorre menos: se equilibran en el centro.' },
        { id: 'media', texto: '20π² dm³', error: 'GE-REV3', siFuera: 'Bien que el área es 4π y que el centro está a 5 dm. Pero en una vuelta completa el centro recorre 2π · 5, no π · 5.' },
      ],
      dibujo: fig(pappusCorte({ circ: 2 }, 5, 'Un círculo de 2 dm de radio con su centro a 5 dm del eje.', { d: '5 dm', medidas: ['2 dm'] })),
      revelar: fig(pappusCorte({ circ: 2 }, 5, 'El centro del círculo recorre una vuelta de 5 dm de radio: 10π dm.', { d: '5 dm', medidas: ['2 dm'], camino: true })),
      coincide: 'Coincide: el área, 4π dm², por el camino del centro, 10π dm, da 40π² dm³.',
      noCoincide: 'Revisemos: el área del círculo, 4π dm², por el camino de su centro, 2π · 5 = 10π dm, da 40π² dm³.',
    },
    mira: {
      haz: ['Mide el camino del centro', 'Mira qué lado compensa', 'Llévalo al flotador', 'Vale también para una línea'],
      pieza: GF,
      datos: pappusCorte({ rect: [2, 4] }, 3, 'Un rectángulo de 2 cm por 4 cm con su centro a 3 cm del eje y el camino que recorre su centro.', { d: '3 cm', medidas: ['2 cm', '4 cm'], camino: true }),
      voz: 'Área por camino del centroide.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El rectángulo de 2 cm por 4 cm con su centro a 3 cm del eje engendra un tubo: un cilindro de radio 4 menos un hueco de radio 2.', ecuacion: junto([dF('V'), ' = π · 4² · 4 − π · 2² · 4 = 48π']) },
        { estado: { corte: 1 }, texto: 'El área del rectángulo es 8 cm², y su centro recorre una vuelta de 2π · 3 = 6π cm. Su producto da lo mismo.', ecuacion: junto([dA('8'), ' · 6π = 48π']) },
        { estado: { corte: 2 }, texto: 'No es casualidad. Lo que la parte de afuera gana por estar lejos, la de adentro lo pierde por estar cerca. Se equilibra justo en el centroide.' },
        { estado: { corte: 3 }, texto: 'Vale para cualquier región, si el eje no la cruza: es el teorema de Pappus-Guldin. Para el flotador, 4π · 10π = 40π² dm³.', ecuacion: junto([dF('V'), ' = ', dA('A'), ' · 2πd']) },
        { estado: { corte: 4 }, texto: 'Con una línea que gira pasa lo mismo: su longitud por el camino de su centro da el área de la superficie.', ecuacion: junto(['S = L · 2πd']) },
      ],
    },
    regla: {
      texto: 'Si una región plana de área A gira una vuelta alrededor de un eje de su plano que no la cruza, engendra un volumen igual a su área por el camino de su centroide. Si gira una línea de longitud L, engendra una superficie igual a su longitud por el camino de su centroide.',
      ecuacion: [{ llave: junto([dF('V'), ' = ', dA('A'), ' · 2πd']), nota: 'volumen' }, '   ', { llave: junto(['S = L · 2πd']), nota: 'superficie' }],
      condicion: 'el eje está en el plano de la región y no la corta; d es la distancia del centroide al eje.',
      voz: 'Área por el camino del centroide.',
      dibujo: fig(pappusCorte({ circ: 1 }, 3, 'Una región circular de área A con su centroide G a la distancia d del eje, y el camino que recorre G.', { A: 'A', camino: true })),
    },
    mundo: MUNDO_PAPP,
    resuelve: { pieza: GF, generar: resuelvePapp },
    ahoraTu: {
      pieza: GF,
      voz: 'Busca el centroide antes de medir la distancia al eje.',
      generar(s) { return conCuatro([casoRect6, casoToro6, casoSup6, casoDist6, casoTri6][s % 5], azar(s + 7), firmasDe(EJ6, [PRED6])); },
    },
  };

  // ======================= Glosario =======================
  // Cada término cae en la primera idea que lo usa (Glosario.porIdea). Los ejemplos se rehicieron con node; ninguno
  // trae el 4 de la idea 1, el 3 de la idea 2, el 48π de la idea 3, el «igual» de la idea 4, los 2/3 de la idea 5 ni
  // el 6π² de la idea 6.
  const GLOSARIO = [
    // Idea 1
    { termino: 'cilindro', formas: ['cilindro', 'cilindros', 'cilíndrico', 'cilíndrica', 'cilíndricos', 'cilíndricas'],
      def: 'Sólido con dos bases circulares iguales y paralelas unidas por una superficie curva; lo engendra un rectángulo que gira.',
      simple: 'La forma de una lata: dos círculos iguales unidos por una pared.',
      ejemplos: ['Una lata de leche y un tubo de PVC son cilindros.', 'Un cilindro de 2 cm de radio y 5 cm de alto tiene un volumen de 20π cm³.', 'Un vaso que se ensancha hacia arriba no es un cilindro.'] },
    { termino: 'generatriz', simbolo: 'g', formas: ['generatriz', 'generatrices'],
      def: 'Segmento recto de la superficie lateral que une las bases o, en el cono, el vértice con la base.',
      simple: 'Una raya recta de la pared, de un borde al otro.',
      ejemplos: ['En una lata derecha, cada generatriz mide lo mismo que la altura.', 'En un cono de radio 6 y altura 8, la generatriz mide 10.', 'En un cono, la generatriz es más larga que la altura.'] },
    { termino: 'tronco de cilindro', formas: ['tronco de cilindro', 'troncos de cilindro'],
      def: 'Parte de un cilindro comprendida entre una base y un corte inclinado que no la toca; sus generatrices miden distinto.',
      simple: 'Un cilindro cortado en diagonal.',
      ejemplos: ['Un tubo cortado en bisel para unirlo a otro es un tronco de cilindro.', 'Radio 1 y generatrices 3 y 5: V = π · 1² · 4 = 4π.', 'Si las dos generatrices miden igual, el tronco es un cilindro.'] },
    // Idea 2
    { termino: 'cono', formas: ['cono', 'conos', 'cónico', 'cónica'],
      def: 'Sólido de base circular que se cierra en un vértice; lo engendra un triángulo rectángulo que gira sobre un cateto.',
      simple: 'La forma de un cucurucho: una base redonda y una punta.',
      ejemplos: ['Un cono de tránsito y un cucurucho tienen forma de cono.', 'Un cono de radio 6 y altura 8 tiene generatriz 10.', 'Una pirámide no es un cono: su base no es un círculo.'] },
    { termino: 'tronco de cono', formas: ['tronco de cono', 'troncos de cono'],
      def: 'Parte de un cono comprendida entre la base y un corte paralelo a ella.',
      simple: 'Un cono al que le cortaron la punta, como una maceta.',
      ejemplos: ['Una maceta y un balde que se abren hacia arriba son troncos de cono.', 'Una maceta de 30 cm de diámetro arriba y 20 cm abajo es un tronco de cono.', 'Sus dos bases son círculos de radios distintos.'] },
    { termino: 'sólido de revolución', formas: ['sólido de revolución', 'sólidos de revolución'],
      def: 'Cuerpo que engendra una región plana al dar una vuelta completa alrededor de una recta, el eje.',
      simple: 'Lo que sale de hacer girar una figura plana alrededor de una recta.',
      ejemplos: ['Un rectángulo que gira sobre uno de sus lados engendra un cilindro.', 'Un semicírculo que gira sobre su diámetro engendra una esfera.', 'Un cubo no es un sólido de revolución.'] },
    // Idea 3
    { termino: 'superficie lateral', formas: ['superficie lateral', 'superficies laterales'],
      def: 'Lo que cubre al sólido sin contar sus bases: en el cono y el cilindro, la parte curva.',
      simple: 'La pared del sólido, sin la tapa ni el fondo.',
      ejemplos: ['La etiqueta de una lata cubre su superficie lateral.', 'La superficie lateral de un cono de radio 6 y generatriz 10 mide 60π.', 'La superficie lateral de un cono abierta es un sector circular.'] },
    { termino: 'cono equilátero', formas: ['cono equilátero', 'conos equiláteros'],
      def: 'Cono cuya generatriz mide lo que el diámetro de la base: su corte por el eje es equilátero.',
      simple: 'Un cono cuya generatriz es el doble de su radio.',
      ejemplos: ['Radio 5 y generatriz 10: es un cono equilátero.', 'Abierto, un cono equilátero es medio círculo.', 'Radio 3 y generatriz 5 no es equilátero.'] },
    // Idea 4
    { termino: 'esfera', formas: ['esfera', 'esferas', 'esférica', 'esférico'],
      def: 'Sólido de los puntos que distan del centro a lo más el radio; lo engendra un semicírculo que gira.',
      simple: 'La forma de una pelota.',
      ejemplos: ['Una canica y una naranja son casi esferas.', 'Una esfera de radio 3 tiene un área de 36π.', 'Todo corte plano de una esfera es un círculo.'] },
    { termino: 'zona esférica', formas: ['zona esférica', 'zonas esféricas'],
      def: 'Parte de la superficie de una esfera comprendida entre dos planos paralelos que la cortan.',
      simple: 'La cáscara de una rodaja de naranja.',
      ejemplos: ['La franja entre dos paralelos de un globo terráqueo es una zona esférica.', 'Radio 4 y planos separados 1: área 2π · 4 · 1 = 8π.', 'La zona no incluye los dos círculos planos de los cortes.'] },
    { termino: 'casquete', formas: ['casquete', 'casquetes', 'casquete esférico', 'casquetes esféricos'],
      def: 'Parte de la superficie de una esfera que corta un solo plano, como una tapa.',
      simple: 'La tapa redonda que queda al cortar una pelota con un plano.',
      ejemplos: ['La cáscara de la punta de una naranja cortada es un casquete.', 'Radio 3 y altura 1: área 2π · 3 · 1 = 6π.', 'Un plano por el centro corta dos casquetes iguales, de media esfera cada uno.'] },
    { termino: 'círculo máximo', formas: ['círculo máximo', 'círculos máximos'],
      def: 'Corte de la esfera por un plano que pasa por su centro: el círculo más grande que cabe en ella.',
      simple: 'El corte que pasa por el centro de la pelota.',
      ejemplos: ['El ecuador es un círculo máximo de la Tierra.', 'En una esfera de radio 3, el círculo máximo tiene área 9π.', 'Un corte lejos del centro da un círculo menor.'] },
    { termino: 'huso esférico', formas: ['huso esférico', 'husos esféricos', 'huso', 'husos'],
      def: 'Parte de la superficie esférica entre dos semicircunferencias máximas que unen los mismos polos.',
      simple: 'Un gajo de la cáscara de una naranja.',
      ejemplos: ['Cada gajo pelado de una mandarina deja un huso de cáscara.', 'Un huso de 90° es la cuarta parte de la superficie.', 'Los husos horarios de la Tierra son husos de 15°.'] },
    // Idea 5
    { termino: 'semiesfera', formas: ['semiesfera', 'semiesferas'],
      def: 'Cada una de las dos mitades en que un plano por el centro divide a la esfera.',
      simple: 'Media pelota.',
      ejemplos: ['Una cúpula y un bol pueden tener forma de semiesfera.', 'Una semiesfera de radio 3 tiene 18π de superficie curva.', 'Cerrada, una semiesfera tiene además un círculo plano.'] },
    { termino: 'cuña esférica', formas: ['cuña esférica', 'cuñas esféricas', 'cuña', 'cuñas'],
      def: 'Parte de la esfera comprendida entre dos semicírculos máximos con el mismo diámetro; su superficie curva es un huso.',
      simple: 'Un gajo entero de naranja, con su pulpa.',
      ejemplos: ['Un gajo de mandarina es casi una cuña esférica.', 'Una cuña de 90° es la cuarta parte de la esfera.', 'Una cuña de 180° es una semiesfera.'] },
    { termino: 'segmento esférico', formas: ['segmento esférico', 'segmentos esféricos'],
      def: 'Parte de la esfera que corta un plano: el sólido que queda bajo un casquete.',
      simple: 'El pedazo de pelota que se separa con un corte recto.',
      ejemplos: ['El agua que llena un bol redondo hasta cierta altura es un segmento esférico.', 'Radio 3 y altura 1: V = π · 1² · (9 − 1) / 3 = 8π/3.', 'Si el corte pasa por el centro, el segmento es una semiesfera.'] },
    // Idea 6
    { termino: 'centroide', formas: ['centroide', 'centroides'],
      def: 'Punto de equilibrio de una región plana, su centro de gravedad. En un rectángulo o un círculo, su centro.',
      simple: 'El punto donde la figura, recortada en cartón, se equilibra sobre un dedo.',
      ejemplos: ['El centroide de un círculo es su centro.', 'En un rectángulo, el centroide es el cruce de sus diagonales.', 'En un triángulo, el centroide es el baricentro.'] },
    { termino: 'teorema de Pappus-Guldin', formas: ['teorema de Pappus-Guldin', 'Pappus-Guldin', 'Pappus'],
      def: 'Una región que gira sobre un eje que no la cruza engendra su área por el camino de su centroide.',
      simple: 'Volumen = área × camino del centro de la figura.',
      ejemplos: ['Un cuadrado de área 4 con su centro a 3 del eje engendra 4 · 2π · 3 = 24π.', 'Si la región cruza el eje, el teorema no vale.', 'Pappus lo escribió en Alejandría hacia el año 340.'] },
    { termino: 'toro', formas: ['toro', 'toros'],
      def: 'Sólido con forma de rosquilla: lo engendra un círculo que gira alrededor de un eje que no lo corta.',
      simple: 'La forma de una rosquilla o un flotador.',
      ejemplos: ['Una rosquilla y una cámara de llanta tienen forma de toro.', 'Un círculo de radio 1 con su centro a 4 del eje engendra 8π².', 'Si el eje toca el círculo, el agujero del toro se cierra.'] },
  ];
  // ======================= Figuras de las mesas del laboratorio (de la versión 0.2.0) =======================
  // Colores de las mesas, los de la teoría (segunda auditoría, 23 dic): r y R naranja, h turquesa, V violeta, áreas (y la
  // región que gira, que es un área) carmín; g, d, G, el eje y el camino del centroide, en tinta. El giro θ de las mesas
  // 3D va en verde, que la teoría no usa para otra cosa.
  const SEP_LAB = '   ·   ';
  // Se reserva: radio 3 y altura 4 · Debe verse: el área lateral usa g; el volumen usa h.
  const conoFig = (r, h, o = {}) => {
    const k = o.pasos || {}, e = o.escala || 0.55, y0 = -1.7, R = r * e, ya = y0 + h * e, t = tangente(y0, ya, R), T = enT(y0, R, t), T2 = enT(y0, R, Math.PI - t);
    return {
      alt: o.alt || `Cono de radio ${r} y altura ${h}: generatriz √(${r}² + ${h}²) = ${f(Math.hypot(r, h))}`,
      tresD: TD, vista: { x: [-2.4, 2.4], y: [-2.3, 2.4] },
      puntos: [pt('V', [0, ya, 0], { rotulo: 'V', lado: 90 }), pt('O', [0, y0, 0], { color: 'i' }), pt('A', [R, y0, 0], { sinPunto: true }), pt('T', T, { sinPunto: true }), pt('T2', T2, { sinPunto: true })],
      curvas: [{ puntos: circ(y0, R), atras: true }],
      regiones: [{ puntos: circ(y0, R), color: 'o', opacidad: 0.1, sinBorde: true }],
      segmentos: [{ de: 'V', a: 'T2', grosor: 'contorno' }, { de: 'V', a: 'T', grosor: 'variable', texto: o.g, desde: k.g || 0 },
        { de: 'V', a: 'O', color: 'i', discontinua: true, grosor: 'variable', texto: o.h ?? `${h}`, lado: -1 }, { de: 'O', a: 'A', color: 'o', discontinua: true, texto: o.r ?? `${r}`, lado: 1 }],
    };
  };
  // Se reserva: la franja junto al polo · Debe verse: la zona tiene el área de la banda del cilindro: 2πRh.
  const zonaFig = (y1, h, o = {}) => {
    const R = 2.2, e = R / 5, a = y1 * e, b = (y1 + h) * e, sa = Math.sqrt(Math.max(0, R * R - a * a)), sb = Math.sqrt(Math.max(0, R * R - b * b));
    const angA = U.grados(Math.asin(a / R)), angB = U.grados(Math.asin(Math.min(1, b / R)));
    return {
      alt: o.alt || `Corte de una esfera de radio 5 con una franja de espesor ${h}: la zona y la banda del cilindro que la envuelve tienen la misma área, 2π · 5 · ${h} = ${pi(10 * h)}`,
      vista: { x: [-3.4, 3.4], y: [-2.7, 2.7] },
      puntos: [pt('O', [0, 0], { rotulo: 'O', lado: 200 }), pt('a0', [-R - 0.5, a], { sinPunto: true }), pt('a1', [R + 0.5, a], { sinPunto: true }), pt('b0', [-R - 0.5, b], { sinPunto: true }), pt('b1', [R + 0.5, b], { sinPunto: true }),
        pt('c0', [-R, -R], { sinPunto: true }), pt('c1', [-R, R], { sinPunto: true }), pt('d0', [R, -R], { sinPunto: true }), pt('d1', [R, R], { sinPunto: true }), pt('k0', [-R - 0.3, a], { sinPunto: true }), pt('k1', [-R - 0.3, b], { sinPunto: true })],
      circulos: [{ centro: 'O', r: R, grosor: 'contorno' }],
      arcos: [{ centro: [0, 0], r: R, de: angA, a: angB, color: 'h', grosor: 'variable' }, { centro: [0, 0], r: R, de: 180 - angB, a: 180 - angA, color: 'h', grosor: 'variable' }],
      regiones: [{ puntos: [[-sa, a], [sa, a], ...U.arco([0, 0], R, angA, angB, 20), ...U.arco([0, 0], R, 180 - angB, 180 - angA, 20)].filter(Boolean), color: 'h', opacidad: 0.12 },
        { puntos: [[R, a], [R, b], [R + 0.05, b], [R + 0.05, a]], color: 'i', opacidad: 0.6 }],
      segmentos: [{ de: 'a0', a: 'a1', grosor: 'fino', discontinua: true }, { de: 'b0', a: 'b1', grosor: 'fino', discontinua: true }, { de: 'c0', a: 'c1', discontinua: true, grosor: 'fino' }, { de: 'd0', a: 'd1', discontinua: true, grosor: 'fino' },
        { de: 'k0', a: 'k1', color: 'i', grosor: 'variable', texto: `${f(h)}`, lado: 1 }],
    };
  };
  const EZ = 2.2 / 5, ZX = 2.7;   // ZX: los tiradores de los planos, a la derecha; la cota del espesor va a la izquierda (los tiradores la tapaban)
  const zonaArrastre = (id, h, color) => Object.assign({ id: 'plano-bajo', etiqueta: 'plano de abajo de la franja' }, color ? { color } : {}, {
    donde: v => enPantalla(zonaFig(v[id], typeof h === 'number' ? h : v[h]), [ZX, v[id] * EZ]),
    mover: (p, v) => ({ [id]: alPlano(zonaFig(v[id], typeof h === 'number' ? h : v[h]), p)[1] / EZ }) });
  // Se reserva: el cuadrado de lado 2 a 3 del eje · Debe verse: volumen = área por camino del centroide.
  const pappFig = (d, o = {}) => {
    const a = o.a ?? 1.2, k = o.pasos || {}, c = o.circulo, yd = -Math.max(a / 2, 0.28 * d) - 0.3;   // yd: la cota de d, bajo la región y bajo la vuelta de G
    return {
      alt: o.alt || `Región ${c ? 'circular' : 'cuadrada'} cuyo centro está a ${f(d)} del eje; al girar, el centro recorre 2π · ${f(d)}`,
      vista: { x: [-4.6, 4.6], y: [-2.6, 2.6] },
      puntos: [pt('E0', [0, -2.4], { sinPunto: true }), pt('E1', [0, 2.4], { sinPunto: true, rotulo: 'eje', lado: 90 }), pt('G', [d, 0], { rotulo: 'G', lado: 315 }), pt('H', [0, 0], { sinPunto: true }), pt('Da', [0, yd], { sinPunto: true }), pt('Db', [d, yd], { sinPunto: true }), pt('Gm', [-d, 0], { sinPunto: true, desde: k.g ?? 99 })],
      regiones: c ? [{ puntos: U.arco([d, 0], a / 2, 0, 360, 36), color: 'h', opacidad: 0.3, sinBorde: false }, { puntos: U.arco([-d, 0], a / 2, 0, 360, 36), color: 'h', opacidad: 0.08, discontinua: true, desde: k.g ?? 99 }]
        : [{ puntos: [[d - a / 2, -a / 2], [d + a / 2, -a / 2], [d + a / 2, a / 2], [d - a / 2, a / 2]], color: 'h', opacidad: 0.3, sinBorde: false }, { puntos: [[-d - a / 2, -a / 2], [-d + a / 2, -a / 2], [-d + a / 2, a / 2], [-d - a / 2, a / 2]], color: 'h', opacidad: 0.08, discontinua: true, desde: k.g ?? 99 }],
      curvas: [{ puntos: U.arco([0, 0], 1, 0, 360, 48).map(p => [p[0] * d, p[1] * d * 0.28]), discontinua: true, desde: k.g ?? 99 }],
      segmentos: [{ de: 'E0', a: 'E1', grosor: 'variable', discontinua: true }, { de: 'H', a: 'G', discontinua: true, grosor: 'fino' }, { de: 'Da', a: 'Db', texto: o.d ?? 'd', lado: 1 }],
      rotulos: o.A ? [{ x: d, y: -a / 2 - 0.45, texto: o.A, color: 'h' }] : [],
    };
  };
  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 1, más rica que las ideas 2 y 3: radio y altura libres a la vez (en la idea el radio queda en 3), con la
  // generatriz, el área lateral, el volumen y el ángulo del desarrollo en una sola lectura.
  // Medidas del cono de la mesa: generatriz, área lateral y volumen (en múltiplos de π) y ángulo del desarrollo.
  const conoMedidas = v => { const g = Math.hypot(v.r, v.h); return { g, lateral: v.r * g, V: v.r * v.r * v.h / 3, sector: 360 * v.r / g }; };
  const conoLibre = v => conoFig(v.r, v.h, { r: f(v.r), h: f(v.h), g: f(Math.hypot(v.r, v.h)) });
  // El menor radio de la mesa cuyo volumen pasa de 20π con la mayor altura (se calcula, no se escribe).
  const CONO_RMIN = (() => { for (let r = 1; r <= 3.5; r += 0.5) if (conoMedidas({ r, h: 7 }).V > 20) return r; return null; })();
  const mesaCono = {
    id: 'cono-libre', titulo: 'Cono con radio y altura', pieza: 'geo-figura',
    consigna: 'Arrastra la punta V y el borde de la base. Haz un cono chato y uno alto: compara g, lateral y volumen.',
    controles: [
      { id: 'r', etiqueta: 'radio', min: 1, max: 3.5, paso: 0.5, inicio: 3, unidad: '', decimales: 1, color: 'c-o' },
      { id: 'h', etiqueta: 'altura', min: 1.5, max: 7, paso: 0.5, inicio: 4, unidad: '', decimales: 1, color: 'c-i' },
    ],
    dibujo: v => ({ datos: conoLibre(v), estado: {} }),
    arrastres: [
      { id: 'punta-v', etiqueta: 'punta V del cono', color: 'c-i',
        donde: v => enPantalla(conoLibre(v), [0, -1.7 + 0.55 * v.h, 0]),
        mover: (p, v) => ({ h: sobre(conoLibre(v), [0, -1.7, 0], [0, -1.15, 0], p) }) },
      { id: 'borde', etiqueta: 'borde de la base', color: 'c-o',
        donde: v => enPantalla(conoLibre(v), [0.55 * v.r, -1.7, 0]),
        mover: (p, v) => ({ r: sobre(conoLibre(v), [0, -1.7, 0], [0.55, -1.7, 0], p) }) },
    ],
    lectura: v => { const m = conoMedidas(v); return [nb(`g = ${f(m.g)}`), SEP_LAB, nb(`lateral ${pi(m.lateral)}`), SEP_LAB, nb(`V = ${pi(m.V)}`), SEP_LAB, nb(`sector ${f(m.sector, 0)}°`)]; },
    // Retos: cada uno se comprueba con conoMedidas, la misma cuenta de la lectura (lateral y V en múltiplos de π).
    invitaciones: [
      { texto: 'Arma un cono cuya generatriz mida justo 6,5.',
        logrado: v => Math.abs(conoMedidas(v).g - 6.5) < 1e-9,
        bien: 'Radio 2,5 y altura 6: un triángulo 5, 12, 13 a la mitad.' },
      { texto: 'Haz un cono tan alto que su sector desarrollado mida menos de 90°.',
        logrado: v => conoMedidas(v).sector < 90,
        bien: 'El sector se cierra porque g crece y r no. ¿Llega a 0°?' },
      { texto: 'Busca el menor radio con el que el volumen pase de 20π.',
        // El menor radio de la grilla que lo logra, con la altura más grande de la mesa.
        logrado: v => conoMedidas(v).V > 20 && v.r === CONO_RMIN,
        bien: 'Con menos radio no alcanza ni con la altura máxima: el radio va al cuadrado.' },
      { texto: 'Guarda dos conos con el mismo volumen y distinta altura.',
        logrado: (v, guardados) => guardados.some(g => g.h !== v.h && Math.abs(conoMedidas(g).V - conoMedidas(v).V) < 1e-9),
        bien: 'Mismo volumen, otra altura: compara ahora sus áreas laterales.' },
    ],
  };
  // Mesa 2, más rica que la idea 6: cuadrado o círculo, de tamaño libre, y el caso que la idea no deja probar: si la
  // región cruza el eje, Pappus ya no vale (las dos mitades barren el mismo anillo).
  const pappLibre = v => pappFig(v.d, { a: v.a, circulo: v.forma === 'circulo', d: f(v.d), pasos: { g: 0 },
    alt: `Región ${v.forma === 'circulo' ? 'circular de diámetro' : 'cuadrada de lado'} ${f(v.a)} con su centro a ${f(v.d)} del eje${v.d < v.a / 2 ? '; cruza el eje' : ''}` });
  // Área (en el círculo, coeficiente de π: A = π · a²/4), volumen por Pappus (coeficiente de π o de π²) y si cruza el eje.
  const pappMedidas = v => { const circ = v.forma === 'circulo', A = circ ? v.a * v.a / 4 : v.a * v.a; return { circ, A, V: 2 * A * v.d, cruza: v.d < v.a / 2 }; };
  const volReal = v => { const m = pappMedidas(v); return m.V * (m.circ ? Math.PI * Math.PI : Math.PI); };
  // El mayor volumen con el círculo en la mesa: se busca en la grilla de a y d (no se escribe a mano).
  const PAPP_MAX_CIRC = (() => { let m = 0; for (let a = 0.5; a <= 2.5 + 1e-9; a += 0.5) for (let d = 0.5; d <= 3.5 + 1e-9; d += 0.25) { const v = { forma: 'circulo', a, d }; if (!pappMedidas(v).cruza) m = Math.max(m, volReal(v)); } return m; })();
  const mesaPappus = {
    id: 'pappus-libre', titulo: 'Pappus con cualquier región', pieza: 'geo-figura',
    consigna: 'Elige la forma. Arrastra G y el borde de arriba. Acerca la región hasta que cruce el eje.',
    controles: [
      { id: 'forma', etiqueta: 'región', opciones: [{ valor: 'cuadrado', texto: 'cuadrado' }, { valor: 'circulo', texto: 'círculo' }] },
      { id: 'a', etiqueta: 'lado o diámetro', min: 0.5, max: 2.5, paso: 0.5, inicio: 2, unidad: '', decimales: 1, color: 'c-h' },
      { id: 'd', etiqueta: 'distancia de G al eje', min: 0.5, max: 3.5, paso: 0.25, inicio: 2, unidad: '', decimales: 2 },
    ],
    dibujo: v => ({ datos: pappLibre(v), estado: {} }),
    arrastres: [
      { id: 'centro-g', etiqueta: 'centro G de la región',
        donde: v => enPantalla(pappLibre(v), [v.d, 0]),
        mover: (p, v) => ({ d: alPlano(pappLibre(v), p)[0] }) },
      { id: 'borde', etiqueta: 'borde de arriba de la región', color: 'c-h',
        donde: v => enPantalla(pappLibre(v), [v.d, v.a / 2]),
        mover: (p, v) => ({ a: 2 * alPlano(pappLibre(v), p)[1] }) },
    ],
    lectura: v => {
      const m = pappMedidas(v);
      const A = { v: 'c-h', t: nb(`A = ${m.circ ? pi(m.A) : f(m.A)}`) };   // el área en carmín y el volumen en violeta, como en la teoría
      if (m.cruza) return [A, SEP_LAB, nb('cruza el eje: Pappus no vale')];
      return [A, SEP_LAB, { v: 'c-f', t: nb(`V = ${m.circ ? pi2(m.V) : pi(m.V)}`) }];
    },
    // Retos: se comprueban con pappMedidas, la misma cuenta de la lectura. V es el coeficiente de π (cuadrado) o de
    // π² (círculo); para comparar las dos formas se pasa a número con volReal.
    invitaciones: [
      { texto: 'Acerca la región hasta que toque el eje sin cruzarlo.',
        logrado: v => Math.abs(v.d - v.a / 2) < 1e-9,
        bien: 'Tocando el eje, el agujero del anillo se cierra. ¿Y si la región cruza?' },
      { texto: 'Guarda dos cuadrados de distinto lado que engendren el mismo volumen.',
        logrado: (v, guardados) => v.forma === 'cuadrado' && !pappMedidas(v).cruza && guardados.some(g => g.forma === 'cuadrado'
          && g.a !== v.a && !pappMedidas(g).cruza && Math.abs(pappMedidas(g).V - pappMedidas(v).V) < 1e-9),
        bien: 'Menos área, más lejos del eje: el camino del centro compensa.' },
      { texto: 'Guarda un cuadrado y un círculo de igual medida y distancia. ¿Cuál engendra más?',
        logrado: (v, guardados) => !pappMedidas(v).cruza && guardados.some(g => g.forma !== v.forma && g.a === v.a && g.d === v.d),
        bien: 'El círculo cabe dentro del cuadrado: menos área, menos volumen.' },
      { texto: 'Con el círculo, arma el toro de mayor volumen que permite la mesa.',
        logrado: v => v.forma === 'circulo' && !pappMedidas(v).cruza && volReal(v) >= PAPP_MAX_CIRC - 1e-9,
        bien: 'Diámetro y distancia al máximo: área grande y camino largo.' },
    ],
  };
  // Mesa 3, más rica que la idea 5: el espesor también cambia y la franja llega a los polos (casquete).
  // La franja de la mesa (esfera de radio 5): toca un polo si su plano bajo está en −5 o el alto en 5.
  const esCasquete = v => v.y === -5 || v.y + v.h === 5;
  const cruzaEcuador = v => v.y < 0 && v.y + v.h > 0;
  const zonaArea = v => 10 * v.h;   // 2π · 5 · h, en múltiplos de π
  // El mayor casquete de la mesa: se busca en la grilla de y y h.
  const ZONA_MAX_CASQUETE = (() => { let m = 0; for (let y = -5; y <= 1; y++) for (let h = 1; h <= 4; h++) if (esCasquete({ y, h })) m = Math.max(m, zonaArea({ y, h })); return m; })();
  const mesaZona = {
    id: 'zona-libre', titulo: 'Franja de espesor libre', pieza: 'geo-figura',
    consigna: 'Arrastra los dos planos: el de abajo mueve la franja, el de arriba cambia el espesor. Llega a un polo: casquete.',
    controles: [
      { id: 'y', etiqueta: 'altura del plano bajo', min: -5, max: 1, paso: 1, inicio: -1, unidad: '', decimales: 0 },
      { id: 'h', etiqueta: 'espesor', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0, color: 'c-i' },
    ],
    dibujo: v => ({ datos: zonaFig(v.y, v.h), estado: {} }),
    arrastres: [zonaArrastre('y', 'h'), { id: 'plano-alto', etiqueta: 'plano de arriba de la franja', color: 'c-i',
      donde: v => enPantalla(zonaFig(v.y, v.h), [ZX, (v.y + v.h) * EZ]),
      mover: (p, v) => ({ h: alPlano(zonaFig(v.y, v.h), p)[1] / EZ - v.y }) }],
    lectura: v => [junto([dA(esCasquete(v) ? 'casquete' : 'zona'), ' = 2π · 5 · ', dI(String(v.h)), ` = ${pi(zonaArea(v))}`])],
    // Retos: se comprueban con esCasquete y zonaArea, las mismas cuentas de la lectura (el área en múltiplos de π).
    invitaciones: [
      { texto: 'Lleva la franja hasta un polo para que sea un casquete.',
        logrado: v => esCasquete(v),
        bien: 'Un solo plano corta el casquete. Su área sigue siendo 2πRh.' },
      { texto: 'Consigue una zona de área 30π sin tocar los polos.',
        logrado: v => !esCasquete(v) && Math.abs(zonaArea(v) - 30) < 1e-9,
        bien: 'Espesor 3, esté donde esté: solo importan R y h.' },
      { texto: 'Arma el casquete de mayor área que permite la mesa.',
        logrado: v => esCasquete(v) && zonaArea(v) === ZONA_MAX_CASQUETE,
        bien: 'El mayor espesor da la mayor área. ¿Qué pasaría con espesor 10?' },
      { texto: 'Guarda una franja junto a un polo y otra en el ecuador, del mismo espesor.',
        logrado: (v, guardados) => guardados.some(g => g.h === v.h && ((esCasquete(g) && cruzaEcuador(v)) || (esCasquete(v) && cruzaEcuador(g)))),
        bien: 'Una ancha y baja, otra angosta e inclinada: la misma área.' },
    ],
  };

  // ---------- La región que gira (laboratorio 3D, ronda 4: exploración libre, sin predicciones) ----------
  // Perfil, centroide y volumen los calcula nucleo/solidos3d.js (revolucion) a través de la pieza geo-revolucion-3d:
  // los retos miden lo mismo que se dibuja (regla 1). El giro es un control con − y +, no una animación.
  const S3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/solidos3d.js') : self.Solidos3D);
  const rev = v => S3().revolucion(v.region, v.d, v.grados);
  const mesaGira3d = {
    id: 'region-gira-3d', titulo: 'La región que gira', pieza: 'geo-revolucion-3d',
    consigna: 'Elige una región, sepárala del eje y súbele el giro: mira qué sólido barre. Gira la vista con el dedo.',
    controles: [
      { id: 'region', etiqueta: 'Región', opciones: [{ valor: 'rectangulo', texto: 'rectángulo' }, { valor: 'triangulo', texto: 'triángulo' },
        { valor: 'semicirculo', texto: 'semicírculo' }, { valor: 'circulo', texto: 'círculo' }] },
      { id: 'd', etiqueta: 'distancia al eje', min: 0, max: 2, paso: 0.5, inicio: 0, decimales: 1 },
      { id: 'grados', etiqueta: 'giro', color: 'c-d', min: 0, max: 360, paso: 30, inicio: 90, unidad: '°', decimales: 0 },
    ],
    dibujo: v => ({ datos: { region: v.region, d: v.d, grados: v.grados }, estado: {} }),
    lectura: v => { const r = rev(v); return [{ v: 'c-f', t: `V = ${f(r.volumen)}` }, SEP_LAB, r.entero ? r.solido : `${f(v.grados, 0)}° de 360°`]; },
    invitaciones: [
      { texto: 'Arma una esfera completa.',
        logrado: v => rev(v).entero && rev(v).solido === 'esfera',
        bien: 'El semicírculo pegado al eje barre la esfera: V = 4/3 · π · r³.',
        pista: 'Usa el semicírculo pegado al eje y da la vuelta entera.' },
      { texto: 'Arma un sólido con un túnel en el medio.',
        logrado: v => rev(v).entero && v.d > 0,
        bien: 'La región no toca el eje: al girar deja un hueco alrededor de él.',
        pista: 'Separa la región del eje y gira 360°.' },
      { texto: 'Barre justo la mitad del volumen de la vuelta entera.',
        logrado: v => v.grados > 0 && Math.abs(2 * rev(v).volumen - rev(v).completo) < 1e-9,
        bien: 'Media vuelta, medio volumen: el volumen crece parejo con el ángulo.' },
      { texto: 'Guarda un cilindro y un cono completos, de igual radio y altura.',
        logrado: (v, guardados) => ['cilindro', 'cono'].every(s => guardados.some(g => rev(g).entero && rev(g).solido === s)),
        bien: 'El cono es un tercio: la mitad de área y su centroide más cerca del eje.' },
      { texto: 'Guarda dos vueltas enteras del rectángulo, una con el doble de volumen.',
        logrado: (v, guardados) => guardados.some(a => guardados.some(b => a.region === 'rectangulo' && b.region === 'rectangulo'
          && rev(a).entero && rev(b).entero && Math.abs(rev(a).volumen - 2 * rev(b).volumen) < 1e-9)),
        bien: 'Se dobló el camino del centroide, no la distancia al eje. Así lo dice Pappus.' },
    ],
  };

  // ---------- El torno (Mesa 2.0, 17 dic 2026: exploración libre, sin predicciones) ----------
  // Un torno de alfarero: la región gira con el plato y va dejando la superficie que barre; el ángulo avanza solo y se
  // arrastra. Cinco regiones con las mismas medidas del sólido (r, el radio mayor; h, la altura). Volumen y área los
  // calcula nucleo/torno3d.js, el mismo motor que dibuja la pieza geo-torno-3d (regla 1): los retos miden lo que se ve.
  const TR = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/torno3d.js') : self.Torno3D);
  const tor = v => TR().torno(v.caso, v.r, v.h, v.th);
  const igual = (a, b) => Math.abs(a - b) < 1e-9;
  const completo = (v, caso, solido) => v.caso === caso && v.th === 360 && (!solido || tor(v).solido === solido);
  const mesaTorno = {
    id: 'torno-3d', titulo: 'El torno', pieza: 'geo-torno-3d',
    consigna: 'Mira cómo la región barre el sólido y llena la probeta. Cambia la región; arrastra r, h y el tirador verde.',
    controles: [
      { id: 'caso', etiqueta: 'Región', opciones: [{ valor: 'rectangulo', texto: 'rectángulo' }, { valor: 'triangulo', texto: 'triángulo' },
        { valor: 'semielipse', texto: 'media elipse' }, { valor: 'trapecio', texto: 'trapecio' }, { valor: 'anillo', texto: 'rectángulo apartado' }] },
      { id: 'r', etiqueta: 'radio r', color: 'c-o', min: 0.5, max: 3, paso: 0.5, inicio: 2, unidad: '', decimales: 1 },
      { id: 'h', etiqueta: 'altura h', color: 'c-i', min: 1, max: 6, paso: 0.5, inicio: 3, unidad: '', decimales: 1 },
      { id: 'th', etiqueta: 'giro θ', color: 'c-d', min: 0, max: 360, paso: 15, inicio: 0, unidad: '°', decimales: 0,
        auto: { velocidad: 30, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: { caso: v.caso, r: v.r, h: v.h, grados: v.th }, estado: {} }),
    lectura: v => {
      const t = tor(v), P = k => { const x = TR().enPi(k); return x[0] === '≈' ? x : `= ${x}`; };
      const V = { v: 'c-f', t: nb(`V ${P(t.Vg)}`) }, A = { v: 'c-h', t: nb(`A ${P(t.Ag)}`) };
      // Vuelta entera: qué parte del cilindro que lo envuelve (πr²h) ocupa el sólido, como en la probeta.
      if (t.entero) return [nb(t.solido), SEP_LAB, { v: 'c-f', t: nb(`V ${P(t.Vg)}: ${t.parte === 1 ? 'todo el' : `${TR().fraccion(t.parte)} del`} cilindro`) }, SEP_LAB, A];
      return [{ v: 'c-d', t: nb(`θ = ${f(v.th, 0)}°`) }, SEP_LAB, V, SEP_LAB, A];
    },
    // Retos: cada uno se comprueba con tor (nucleo/torno3d.js), la misma cuenta de la lectura y de la pieza.
    invitaciones: [
      { texto: 'Haz que el torno engendre una esfera completa.',
        logrado: v => completo(v, 'semielipse', 'esfera'),
        bien: 'La media elipse es un semicírculo cuando h = 2r. V = 4πr³/3.',
        pista: 'Elige la media elipse, haz h el doble de r y da la vuelta entera.' },
      { texto: 'Con el rectángulo, detén el giro cuando haya barrido un cono de igual r y h.',
        logrado: v => v.caso === 'rectangulo' && igual(tor(v).Vg, TR().region('triangulo', v.r, v.h).Vpi),
        bien: 'A los 120°: un tercio de vuelta llena un tercio del cilindro, como el cono.',
        pista: 'El cono es un tercio del cilindro. ¿Qué parte de la vuelta es eso?' },
      { texto: 'Guarda una esfera y el cilindro que la envuelve, completos. ¿Qué parte ocupa la esfera?',
        logrado: (v, guardados) => { const todos = guardados.concat([v]);
          return todos.some(e => completo(e, 'semielipse', 'esfera') && todos.some(c => completo(c, 'rectangulo') && c.r === e.r && c.h === e.h)); },
        bien: 'Dos tercios del cilindro, lo que Arquímedes pidió grabar en su tumba.',
        testigo: [{ caso: 'semielipse', r: 1.5, h: 3, th: 360 }, { caso: 'rectangulo', r: 1.5, h: 3, th: 360 }] },
      // El cono de 6π (r 1,5 y h 2), no el de 24π (r 3 y h 4): ese es el de la Predice de la idea 2 y su «bien» daba el 15π.
      { texto: 'Arma un cono completo cuya área total sea 6π.',
        logrado: v => completo(v, 'triangulo') && igual(tor(v).Api, 6),
        bien: 'r = 1,5 y h = 2 dan g = 2,5: base 2,25π y lateral 3,75π.' },
      { texto: 'Arma un tronco de cono completo de volumen 7π.',
        logrado: v => completo(v, 'trapecio') && igual(tor(v).Vpi, 7),
        bien: 'Radios 2 y 1, altura 3: V = π · 3/3 · (4 + 2 + 1) = 7π.' },
      { texto: 'Arma un tubo completo de volumen 27π.',
        logrado: v => completo(v, 'anillo') && igual(tor(v).Vpi, 27),
        bien: 'Radios 3 y 1,5, altura 4: 36π de cilindro menos 9π de hueco.' },
    ],
  };

  // ======================= La unidad =======================
  const IDEAS = [cilIdea, conoIdea, desIdea, zonaIdea, esfIdea, pappIdea];
  return {
    unidad: 'geometria.solidos-de-revolucion',
    version: '1.0.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/solidos3d.js', '/nucleo/kit/piezas/geo-revolucion-3d.js', '/nucleo/torno3d.js', '/nucleo/kit/piezas/geo-torno-3d.js', '/app/sala/holo-espacio.js', '/contenido/escenas/geometria/solidos-de-revolucion.js'],
    // La historia no dice qué parte del cilindro ocupa la esfera: eso lo descubre el «Mira» de la idea 5, después de su Predice.
    historia: {
      texto: 'Arquímedes demostró muchas cosas, pero una le gustó más que todas: la relación entre una esfera y el cilindro que la envuelve justo. Pidió que la grabaran en su tumba. Más de un siglo después, Cicerón la buscó en Sicilia y la halló entre la maleza: la reconoció por esa figura.',
      pregunta: '¿Qué tendrá de especial una esfera dentro de su cilindro?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Archimedes», MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Archimedes/' },
    },
    // Tabla de letras (propuesta §5): cada letra con un solo significado en la unidad.
    letras: {
      r: 'el radio de una base (cilindro o cono), el menor de un tronco de cono, el del círculo que gira o el de un corte de la esfera',
      R: 'el radio de la esfera, o el mayor de un tronco de cono',
      h: 'la altura: la distancia entre las bases, o del vértice a la base; en una zona o un casquete, la distancia entre sus planos',
      g: 'la generatriz: el segmento recto sobre la superficie que une las bases (o el vértice con la base); en un tronco de cilindro, g₁ la menor y g₂ la mayor',
      θ: 'el ángulo del sector de un desarrollo, o el de un huso o una cuña',
      d: 'una distancia: del centro de la esfera al plano de un corte, o del centroide de la región al eje',
      A: 'un área; A_L la lateral, A_B la de una base y A_T la total',
      V: 'un volumen',
      L: 'la longitud de la línea que gira',
      S: 'el área de la superficie que engendra una línea al girar',
    },
    // Glosario (docs/teoria.md, 4d): lo que este tema estrena. «Área lateral», «área total» y «principio de Cavalieri»
    // vienen de «Prisma y pirámide»; «sector circular» y «corona circular», de «Longitud y áreas circulares»;
    // «desarrollo», de «Geometría del espacio». Ningún ejemplo trae la respuesta de una predicción.
    glosario: GLOSARIO,
    // Laboratorio: las cinco mesas de la versión 0.2.0, con sus ids y en su orden.
    laboratorio: [mesaTorno, mesaGira3d, mesaCono, mesaPappus, mesaZona],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'torno-3d': ['cilindro', 'cono', 'esfera'],
      'region-gira-3d': ['pappus'],
      'cono-libre': ['cono', 'desarrollo'],
      'pappus-libre': ['pappus'],
      'zona-libre': ['zona-y-casquete'],
    },
    ideas: IDEAS,
  };
});
