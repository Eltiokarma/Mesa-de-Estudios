/*
 * Teoría de «Óptica geométrica» (fisica.optica-geometrica), para 5.º de secundaria y preuniversitario. Rehecha el 23 dic
 * 2026 con el método delegado (docs/metodo/unidad/etapa-delegada.md y lecciones-e10-e11.md; propuesta en
 * docs/etapa19/propuesta-fisica.optica-geometrica.md; Gerson delegó el criterio y revisa después). Lo que usa de antes
 * (el seno de 30°, 37°, 53° y 60°; la rapidez) vuelve a ir en «Lee» y en Datos; el índice n = c / v se presenta aquí.
 *
 * Las seis ideas (los seis ids de antes, en el mismo orden, porque las mesas del laboratorio los nombran; las seis
 * cambian su Predice: REHECHAS_E6 en nucleo/avance.js, marca prediccionOG):
 *   1 `snell` «Reflexión y refracción» ................ un puntero láser que apunta a la superficie de una pecera.
 *   2 `reflexion-total` «Ángulo crítico» ............... una linterna en el fondo de una piscina, alumbrando hacia arriba.
 *   3 `espejo-plano` «Espejo plano» .................... una vela delante del espejo; Martina frente al espejo del ropero.
 *   4 `espejo-concavo` «Espejos esféricos» ............. una vela delante de un espejo cóncavo de maquillaje.
 *   5 `lente-delgada` «Lentes delgadas» ................ una vela, una lupa y una pantalla.
 *   6 `fabricante` «Fabricante y dioptrías» ............ una lente de anteojos vista de canto, con un haz de rayos.
 * Objetos: pieza fis-optica (nucleo/kit/piezas/fis-optica.js), dibujos de prueba (data-prueba).
 *
 * REGLA 1 (la física vive en el motor): todo ángulo, imagen, foco y potencia de las figuras, los juegos, «Así se
 * resuelve» y «Ahora tú» sale de las funciones de abajo (snellDe, critico, imagen, focoFab), que son código
 * determinístico. Los ejemplos van escritos a mano; optica-geometrica.test.js los rehace con esas funciones, con los
 * motores de plantillas/optica-lente-delgada y plantillas/optica-espejo-esferico y, aparte, con cuentas sueltas.
 *
 * Letras (propuesta §5; campo `letras`): θ₁ el ángulo del rayo que llega y θ₂ el del rayo que pasa, los dos desde la
 *   normal; θc el ángulo crítico; n el índice (n₁ del medio de donde viene la luz, n₂ del otro); c y v la rapidez de la
 *   luz en el vacío y en el medio; dₒ, dᵢ y f las distancias del objeto, de la imagen y focal; R el radio de curvatura;
 *   hₒ, hᵢ las alturas y m el aumento; P la potencia (D, dioptrías); n_L y n_M los índices de la lente y del medio.
 * Convenciones: dₒ > 0; f > 0 en el espejo cóncavo y la lente convergente, f < 0 en el convexo y la divergente; dᵢ > 0
 *   imagen real, dᵢ < 0 virtual; m < 0 invertida. Fabricante: 1/f = (n_L/n_M − 1)(1/R₁ + 1/R₂), R positivo en una cara
 *   convexa, negativo en una cóncava, y la cara plana no suma.
 * COLORES (un color por función, molde §5b; prueba en optica-geometrica.test.js): θ₁ y dₒ naranja (c-o), θ₂ y f
 *   turquesa (c-i), dᵢ y P violeta (c-f), θc carmín (c-h); n, R, h, m y los objetos en tinta. Sin verde. Las mesas del
 *   laboratorio no se tocaron en esta etapa: conservan su paleta (dₒ carmín, dᵢ verde) hasta que la cuenta B decida.
 * Errores: R3, R4, R5 con respaldo (docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md); S7
 *   (optica-espejos-esfericos.md); OPT-E1 (E1 de optica-ideas-erroneas.md). Los demás códigos son hipótesis de diseño
 *   (propuesta §4), varios salidos de las trampas de San Marcos (docs/datos/admision-unmsm.csv).
 */
(function (root, fabrica) {
  // nucleo/optica3d.js calcula la mesa 3D «La vela y sus imágenes» (Mesa 3.0, 17 dic).
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/optica3d.js')) : fabrica(root.Kit, root.Optica3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, O3) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  function azar(sm) {
    let q = (sm * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = arr => arr[Math.floor(r() * arr.length)];
    return r;
  }
  // Opciones de «Ahora tú»: la correcta y tres errores con valor distinto (la app las baraja). Cada siFuera recibe el
  // texto de su alternativa: así la explicación dice exactamente el valor que ese error produce.
  // El último número que se lee en una alternativa (null si no tiene): «unos 36,9°» → 36,9; «√2 ≈ 1,41» → 1,41.
  const num = t => { const m = String(t).replace(/\s/g, '').replace(/−/g, '-').match(/-?\d+(?:,\d+)?/g); return m ? +m[m.length - 1].replace(',', '.') : null; };
  function opciones(correcta, distractores, fmt) {
    const bien = typeof correcta === 'string' ? correcta : fmt(correcta), vistos = new Set([bien]);
    const ops = [{ id: 'c', texto: bien, correcta: true }];
    for (const d of distractores) {
      if (!d || (d.texto === undefined && !Number.isFinite(d.valor))) continue;
      // Un valor que no se escribe exacto con esos decimales va con «unos» (lecciones, 15).
      const t0 = d.texto !== undefined ? d.texto : fmt(d.valor), m = String(t0).replace(/\s/g, '').replace('−', '-').match(/-?\d+(?:,\d+)?/);
      const t = d.texto === undefined && m && Math.abs(+m[0].replace(',', '.') - d.valor) > 1e-9 * Math.max(1, Math.abs(d.valor)) ? `unos ${t0}` : t0;
      // Tampoco dos opciones que digan casi lo mismo: «37°» y «unos 37°», o «√2 ≈ 1,41» y «1,41» (auditoría, 23 dic).
      const v = num(t);
      if (vistos.has(t) || (v !== null && ops.some(o => num(o.texto) !== null && Math.abs(num(o.texto) - v) <= 0.02 * Math.max(Math.abs(v), 1e-9)))) continue;
      vistos.add(t);
      ops.push({ id: d.id, texto: t, error: d.error, valor: d.valor, siFuera: typeof d.siFuera === 'function' ? d.siFuera(t) : d.siFuera });
    }
    return ops.slice(0, 4);
  }
  // Ningún distractor a menos del 2 % de la correcta, y todos distintos entre sí con el formato que se ve.
  const lejos = (bien, fmt, ...vs) => vs.every(v => Number.isFinite(v) && Math.abs(v - bien) > 0.02 * Math.abs(bien || 1))
    && new Set([bien, ...vs].map(fmt)).size === vs.length + 1;
  const elegir = fn => { for (let i = 0; i < 4000; i++) { const c = fn(); if (c) return c; } throw new Error('óptica: sin caso'); };
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  // Un valor con su «unos» si no sale exacto con esos decimales (lecciones, 15).
  const talCual = (x, d = 1) => `${exacto(x, d) ? '' : 'unos '}${f(x, d)}`;
  const SEP = '   ·   ';
  const RAD = Math.PI / 180, GR = 180 / Math.PI;

  // ---- La física de la unidad (regla 1): código determinístico, sin redondeos de tabla ----
  // Snell: n₁ · sen θ₁ = n₂ · sen θ₂. Devuelve θ₂ en grados, o null si la luz no puede pasar (reflexión total).
  const snellDe = (na, nb, a) => { const s = na * Math.sin(a * RAD) / nb; return s > 1 + 1e-12 ? null : Math.asin(Math.min(1, s)) * GR; };
  // Ángulo crítico de la luz que va de na hacia nb (solo si na > nb).
  const critico = (na, nb) => (na > nb ? Math.asin(nb / na) * GR : null);
  // Espejo o lente delgada: 1/f = 1/dₒ + 1/dᵢ; m = −dᵢ/dₒ. null si el objeto está en el foco (no hay imagen).
  const imagen = (fv, d) => { if (Math.abs(d - fv) < 1e-9) return null; const di = 1 / (1 / fv - 1 / d); return { di, m: -di / d }; };
  // Fabricante: 1/f = (n_L/n_M − 1)(1/R₁ + 1/R₂), con R > 0 en una cara convexa, R < 0 en una cóncava, Infinity si es plana.
  const inv = R => (Number.isFinite(R) ? 1 / R : 0);
  const focoFab = (nL, nM, R1, R2) => 1 / ((nL / nM - 1) * (inv(R1) + inv(R2)));
  // Senos de la tabla que usa el examen (los de 37° y 53° son los del triángulo 3-4-5, aproximados).
  const CRIT_MON = Math.asin(0.8) * GR, XMON = 6 * Math.tan(CRIT_MON * RAD);   // la moneda de los ejemplos: 53° y 8 cm
  const SEN = { 16: 0.28, 30: 0.5, 37: 0.6, 45: Math.SQRT1_2, 53: 0.8, 60: Math.sqrt(3) / 2, 74: 0.96, 90: 1 };
  const SEN_TXT = { 16: '0,28', 30: '1/2', 37: '0,6', 45: '√2/2', 53: '0,8', 60: '√3/2', 74: '0,96', 90: '1' };

  // ---- Letras con su color (un color por función) ----
  const c = (col, t) => ({ v: `c-${col}`, t });
  const sub = (b, i) => ({ sub: [b, i] });
  const T1 = sub(c('o', 'θ'), '1'), T2 = sub(c('i', 'θ'), '2'), TC = sub(c('h', 'θ'), 'c');
  const DO = sub(c('o', 'd'), 'o'), DI = sub(c('f', 'd'), 'i'), FF = c('i', 'f'), PP = c('f', 'P');
  const N1 = sub('n', '1'), N2 = sub('n', '2'), NL = sub('n', 'L'), NM = sub('n', 'M'), R1 = sub('R', '1'), R2 = sub('R', '2');
  const HO = sub('h', 'o'), HI = sub('h', 'i');
  const pO = t => c('o', t), pI = t => c('i', t), pF = t => c('f', t), pH = t => c('h', t);
  const neg = l => ({ negrita: [l] });
  const frac = (a, b) => ({ frac: [a, b] });
  const FIG = (datos, estado = {}) => ({ pieza: 'fis-optica', datos, estado });
  const nTxt = x => (Math.abs(x - 4 / 3) < 1e-9 ? '4/3' : Math.abs(x - Math.sqrt(3)) < 1e-9 ? '√3' : Math.abs(x - Math.SQRT2) < 1e-9 ? '√2' : f(x, 2));

  // ---- Datos de la unidad (contrato, punto 13): herramientas, no el paso hecho ----
  const D = {
    reflejo: 'El rayo reflejado forma con la normal el mismo ángulo que el rayo que llega',
    normal: 'La normal es perpendicular a la superficie: el ángulo con la superficie y el ángulo con la normal suman 90°',
    snell: [N1, ' · sen ', T1, ' = ', N2, ' · sen ', T2, ' (ángulos medidos desde la normal)'],
    n: 'Índice de refracción: n = c / v',
    c: 'Luz en el vacío: c = 3 × 10⁸ m/s',
    aire: 'Índice del aire: 1',
    agua: 'Índice del agua: 4/3',
    sen37: 'sen 37° = 0,6; sen 53° = 0,8',
    sen30: 'sen 30° = 1/2; sen 60° = √3/2 ≈ 0,87',
    sen45: 'sen 45° = √2/2 ≈ 0,71',
    sen16: 'sen 16° = 0,28; sen 74° = 0,96',
    tan37: 'tan 37° = 3/4; tan 53° = 4/3',
    critico: ['sen ', TC, ' = ', N2, ' / ', N1, ', si la luz va hacia un medio de índice menor (', N2, ' < ', N1, ')'],
    pasa: 'Con un ángulo mayor que el crítico, la luz no sale: se refleja toda',
    plano: 'Espejo plano: la imagen queda tan lejos detrás del espejo como el objeto está delante',
    // Antes decía «el espejo debe medir la mitad de la altura», que es la respuesta (lector en frío, 23 dic).
    mitad: 'Cada punto del cuerpo se ve en el espejo a la mitad de la altura entre ese punto y los ojos',
    ecu: [frac('1', FF), ' = ', frac('1', DO), ' + ', frac('1', DI)],
    fR: [FF, ' = R / 2 en un espejo esférico de radio R'],
    signos: 'f es positiva si el espejo es cóncavo o la lente converge, y negativa si es convexo o la lente diverge',
    // En la idea 4 todavía no hay lentes (lector en frío, 23 dic): su Datos solo habla de espejos.
    signosE: 'f es positiva si el espejo es cóncavo y negativa si es convexo',
    signosL: 'f es positiva si la lente converge y negativa si diverge',
    real: [DI, ' > 0: imagen real; ', DI, ' < 0: imagen virtual'],
    m: ['Aumento: m = −', DI, ' / ', DO, ' = ', HI, ' / ', HO, ' (m < 0: imagen invertida)'],
    fab: [frac('1', FF), ' = (', NL, ' / ', NM, ' − 1)(', frac('1', R1), ' + ', frac('1', R2), ')'],
    Rsig: 'R positivo si la cara es convexa, negativo si es cóncava; una cara plana no suma',
    P: [PP, ' = 1 / ', FF, ', con ', FF, ' en metros: P sale en dioptrías (D)'],
    suma: 'Dos lentes delgadas juntas: sus potencias se suman',
    cm: '1 m = 100 cm',
  };

  // =====================================================================================================================
  // Idea 1: reflexión y refracción. Un puntero láser apunta a la superficie de una pecera; la luz rebota y entra. El
  // ángulo de adentro sale de snellDe. Se reserva: la luz que sale del agua al aire (Predice; R5 no se desvía al salir,
  // 56,8 %; R3 se acerca como al entrar; R4 no sale del agua, 13,6 %).
  // =====================================================================================================================
  const V1 = { x0: -10, x1: 10, y0: -7, y1: 7 };
  const LR = 6.2;
  const MEDIOS = { agua: 4 / 3, vidrio: 1.5, diamante: 2.42 };
  const polar = (L, ang) => [L * Math.cos(ang * RAD), L * Math.sin(ang * RAD)];
  // La frontera: arriba y abajo dos medios; la luz llega desde arriba (desde: 1) o desde abajo (desde: -1) con ta y
  // pasa con tb (null: no pasa). La fuente es un láser o una linterna. Todo ángulo, desde la normal.
  function frontera(o) {
    const s = o.desde === -1 ? -1 : 1, ta = o.ta, tb = o.tb;
    const angF = s > 0 ? 90 + ta : 270 - ta, angP = s > 0 ? -90 + tb : 90 - tb, angR = s > 0 ? 90 - ta : 270 + ta;
    // La fuente se acerca al punto de llegada cuando el rayo va casi vertical: así el láser y la linterna caben enteros
    // en su medio (lector en frío, 23 dic: la linterna se salía por el fondo de la piscina).
    const largo = o.fuente === 'linterna' ? 2.9 : 3.2, LF = Math.min(LR, 6.2 / Math.max(Math.cos(ta * RAD), 1e-6) - largo);
    const F = polar(LF, angF), lineas = [{ puntos: [[0, 6.6], [0, -6.6]], punteada: true, grosor: 1.2, op: 0.7 }];
    lineas.push({ puntos: [F, [0, 0]], grosor: 2.4, puntas: [0.55] });
    if (o.reflejado) lineas.push({ puntos: [[0, 0], polar(LR * (o.reflejado === 'todo' ? 1 : 0.85), angR)], grosor: o.reflejado === 'todo' ? 2.4 : 1.6, op: o.reflejado === 'todo' ? 1 : 0.55, puntas: [0.6] });
    if (tb !== null && tb !== undefined && !o.ocultaP) lineas.push({ puntos: [[0, 0], polar(LR, angP)], grosor: 2.4, puntas: [0.6] });
    // Cada rótulo va del lado de afuera de su rayo, lejos de la normal, para que ninguna línea lo cruce.
    const fuera = (borde, hacia) => borde + hacia * 16;
    const arcos = o.rotA === false ? [] : [{ c: [0, 0], r: 34, de: s > 0 ? 90 : 270 - ta, a: s > 0 ? 90 + ta : 270, color: o.colorA || 'o', texto: o.rotA, rt: 46,
      en: s > 0 ? (ta > 55 ? 90 + ta / 2 : Math.min(fuera(90 + ta, 1), 168)) : Math.max(fuera(270 - ta, -1), 192), ancla: 'end' }];
    if (tb !== null && tb !== undefined && !o.ocultaP && o.rotB !== false) arcos.push({ c: [0, 0], r: 30, de: s > 0 ? -90 : 90 - tb, a: s > 0 ? -90 + tb : 90, color: 'i', texto: o.rotB, rt: 44,
      // Un rayo de salida casi rasante deja el rótulo dentro del ángulo, entre la normal y el rayo.
      en: s > 0 ? Math.min(fuera(-90 + tb, 1), -12) : tb > 55 ? 90 - tb / 2 : Math.max(fuera(90 - tb, -1), 12), ancla: 'start' });
    if (o.rotR) arcos.push({ c: [0, 0], r: 24, de: s > 0 ? 90 - ta : 270, a: s > 0 ? 90 : 270 + ta, texto: o.rotR, rt: 40,
      en: s > 0 ? Math.max(fuera(90 - ta, -1), 12) : Math.min(fuera(270 + ta, 1), 348), ancla: 'start' });
    const datos = { vista: V1, medios: [{ x0: -10, x1: 10, y0: -7, y1: 0 }], lineas, arcos,
      // Los nombres de los medios van en las esquinas de la derecha, lejos de la fuente y de los rótulos de los ángulos.
      textos: [{ x: 9, y: 6.2, t: o.arriba || 'aire', ancla: 'end' }, { x: 9, y: -6.3, t: o.abajo || 'agua', ancla: 'end' }].concat(o.textos || []),
      alt: o.alt };
    datos[o.fuente === 'linterna' ? 'linternas' : 'lasers'] = [{ x: F[0], y: F[1], ang: angF + 180 }];
    return FIG(datos);
  }
  const juegoSnell = val => {
    const n = MEDIOS[val.m], b = snellDe(1, n, val.a);
    return frontera({ ta: val.a, tb: b, reflejado: true, abajo: `${val.m}, n = ${nTxt(n)}`, rotA: `θ_{1} = ${f(val.a, 0)}°`, rotB: `θ_{2} = ${f(b, 1)}°`,
      alt: `Un puntero láser apunta a la superficie con ${f(val.a, 0)}° desde la normal; dentro del ${val.m} el rayo forma ${f(b, 1)}° con la normal y una parte de la luz rebota.` });
  };
  // Predice: la luz sale del agua al aire con 37° adentro. Sale con unos 53° (sen θ₂ = 4/3 · 0,6 = 0,8).
  const SALE = snellDe(4 / 3, 1, Math.asin(0.6) * GR);
  const saleFig = revela => frontera({ desde: -1, ta: 37, tb: revela ? SALE : null, fuente: 'linterna', reflejado: revela, rotA: 'θ_{1} = 37°', rotB: revela ? `θ_{2} ≈ ${f(SALE, 0)}°` : false,
    textos: revela ? [] : [{ x: 3.4, y: 3.6, t: '?', peso: 700, tam: 16 }],
    alt: revela ? `La linterna en el agua apunta con 37° desde la normal; en el aire, el rayo se aleja de la normal y forma unos ${f(SALE, 0)}°.`
      : 'Una linterna dentro del agua apunta hacia la superficie con 37° desde la normal; arriba, en el aire, un signo de pregunta.' });

  // Ejemplos de la idea 1. Cuentas rehechas aparte en optica-geometrica.test.js: 35; 90 − 25; 3/1,5; 3/1,25; 0 → 0;
  // 0,8 · 3/4; 0,8 / (1/2); (√3/2)/(1/2); 4/3 · 0,6 / 1,6; 90 − 53 y 0,8/0,6; 1,5/2,4 · 0,8; 53 − 37; 37 (lámina);
  // 1 · 0,8 = 4/3 · sen θ. Letras de nivel 3: C, A, E, B, D.
  const EJEMPLOS_SNELL = [
    { nivel: 1, titulo: 'El ángulo del rayo reflejado',
      enunciado: ['Un rayo de sol llega a la superficie quieta de un lago formando 35° con la normal. ¿Qué ángulo forma con la normal el rayo que rebota?'],
      datos: [D.reflejo],
      solucion: [{ texto: 'El rayo que rebota sale del otro lado de la normal, con el mismo ángulo que el rayo que llega.' }],
      respuesta: ['El rayo reflejado forma ', neg('35°'), ' con la normal'] },
    { nivel: 1, titulo: 'Desde la normal, no la superficie',
      enunciado: ['Un rayo llega al agua formando 25° con la superficie. ¿Qué ángulo de incidencia hay que usar en la ley de Snell?'],
      datos: [D.normal],
      solucion: [{ texto: 'Snell usa el ángulo con la normal, que es perpendicular a la superficie: los dos ángulos suman 90°.', ecuacion: [T1, ' = 90° − 25° = ', pO('65°')] }],
      respuesta: [T1, ' = ', pO('65°')] },
    { nivel: 1, titulo: 'La rapidez dentro del vidrio',
      enunciado: ['El índice de refracción de un vidrio es 1,5. ¿Con qué rapidez viaja la luz dentro de él?'],
      datos: [D.n, D.c],
      solucion: [{ texto: 'De n = c / v se despeja la rapidez: v = c / n.', ecuacion: ['v = ', frac('3 × 10⁸', '1,5'), ' = ', neg('2 × 10⁸ m/s')] }],
      respuesta: ['v = ', neg('2 × 10⁸ m/s')] },
    { nivel: 1, titulo: 'El índice del diamante',
      enunciado: ['Dentro de un diamante, la luz viaja a 1,25 × 10⁸ m/s. ¿Cuál es el índice de refracción del diamante?'],
      datos: [D.n, D.c],
      solucion: [{ texto: 'El índice dice cuántas veces más lenta va la luz que en el vacío:', ecuacion: ['n = ', frac('3 × 10⁸', '1,25 × 10⁸'), ' = ', neg('2,4')] }],
      respuesta: ['n = ', neg('2,4')] },
    { nivel: 1, titulo: 'Un rayo por la normal',
      enunciado: ['Un rayo entra del aire al agua siguiendo la normal, con ', T1, ' = 0°. ¿Qué ángulo forma con la normal dentro del agua?'],
      datos: [D.snell, D.agua, 'sen 0° = 0'],
      solucion: [
        { texto: 'Con Snell:', ecuacion: ['1 · sen 0° = ', frac('4', '3'), ' · sen ', T2, '  →  sen ', T2, ' = 0'] },
        { texto: 'El único ángulo con seno cero es 0°: el rayo sigue derecho, sin desviarse.' },
      ],
      respuesta: [T2, ' = ', pI('0°'), ': no se desvía'] },
    { nivel: 2, titulo: 'Del aire al agua',
      enunciado: ['Un rayo pasa del aire al agua con ', T1, ' = 53°. ¿Qué ángulo forma con la normal dentro del agua?'],
      datos: [D.snell, D.aire, D.agua, D.sen37],
      solucion: [
        { texto: 'Se escribe Snell con los datos:', ecuacion: ['1 · 0,8 = ', frac('4', '3'), ' · sen ', T2] },
        { texto: 'Se despeja el seno y se busca el ángulo en los datos:', ecuacion: ['sen ', T2, ' = 0,8 · ', frac('3', '4'), ' = 0,6  →  ', T2, ' = ', pI('37°')] },
      ],
      respuesta: [T2, ' = ', pI('37°')] },
    { nivel: 2, titulo: 'El índice de un plástico',
      enunciado: ['Un rayo pasa del aire a un plástico transparente. Llega con ', T1, ' = 53° y, adentro, forma ', T2, ' = 30° con la normal. ¿Cuál es el índice del plástico?'],
      datos: [D.snell, D.aire, D.sen37, D.sen30],
      solucion: [
        { texto: 'Snell con el aire arriba:', ecuacion: ['1 · sen 53° = n · sen 30°'] },
        { texto: 'Se despeja n:', ecuacion: ['n = ', frac('0,8', '0,5'), ' = ', neg('1,6')] },
      ],
      respuesta: ['n = ', neg('1,6')] },
    { nivel: 2, titulo: 'Con el transportador',
      enunciado: ['Con un transportador se mide que un rayo llega a un bloque de vidrio formando 30° con la superficie y que, adentro, forma 60° con la superficie. ¿Cuál es el índice del vidrio?'],
      datos: [D.snell, D.aire, D.normal, D.sen30],
      solucion: [
        { texto: 'Primero, los ángulos desde la normal:', ecuacion: [T1, ' = 90° − 30° = 60°', SEP, T2, ' = 90° − 60° = 30°'] },
        { texto: 'Después, Snell con el aire arriba:', ecuacion: ['n = ', frac('sen 60°', 'sen 30°'), ' = √3 ≈ ', neg('1,73')] },
      ],
      respuesta: ['n = √3 ≈ ', neg('1,73')] },
    { nivel: 2, titulo: 'Del agua al vidrio',
      enunciado: ['Un rayo pasa del agua a un vidrio de índice 1,6, con ', T1, ' = 37°. ¿Qué ángulo forma con la normal dentro del vidrio?'],
      datos: [D.snell, D.agua, D.sen37, D.sen30],
      solucion: [
        { texto: 'El producto del índice por el seno es igual a los dos lados:', ecuacion: [frac('4', '3'), ' · 0,6 = 1,6 · sen ', T2] },
        { texto: 'A la izquierda queda 0,8:', ecuacion: ['sen ', T2, ' = ', frac('0,8', '1,6'), ' = 0,5  →  ', T2, ' = ', pI('30°')] },
      ],
      respuesta: [T2, ' = ', pI('30°')] },
    { nivel: 2, titulo: 'Reflejado y refractado en ángulo recto',
      enunciado: ['Un rayo llega del aire a un líquido con ', T1, ' = 53°. El rayo que rebota y el que entra forman 90° entre sí. ¿Cuál es el índice del líquido?'],
      datos: [D.snell, D.aire, D.reflejo, D.sen37],
      solucion: [
        { texto: 'El reflejado forma 53° con la normal. Entre él y el que entra hay 90°, así que el que entra forma con la normal:', ecuacion: [T2, ' = 180° − 53° − 90° = 37°'] },
        { texto: 'Snell:', ecuacion: ['n = ', frac('0,8', '0,6'), ' = ', frac('4', '3'), ' ≈ ', neg('1,33')] },
      ],
      respuesta: ['n = 4/3 ≈ ', neg('1,33')] },
    { nivel: 3, titulo: 'Snell con rapideces',
      enunciado: ['La luz pasa de un medio donde viaja a 2,4 × 10⁸ m/s a otro donde viaja a 1,5 × 10⁸ m/s. Llega con ', T1, ' = 53°. ¿Cuánto vale ', T2, '?'],
      alternativas: ['53°', '60°', '30°', 'La luz no pasa', 'Unos 39°'],
      datos: [D.snell, D.n, D.sen37, D.sen30],
      solucion: [
        { texto: 'Como n = c / v, en Snell se puede cambiar cada índice por 1/v:', ecuacion: ['sen ', T2, ' = ', frac('1,5', '2,4'), ' · 0,8 = 0,5  →  ', T2, ' = ', pI('30°')] },
        { texto: '53° supone que no se desvía; 60° es el ángulo con la superficie. Con las rapideces al revés, el seno daría 1,28, más que 1: eso lleva a «La luz no pasa». Unos 39° toma 1,5 / 2,4 como seno, sin multiplicar por sen 53°.' },
      ],
      respuesta: [neg('C'), ', ', T2, ' = ', pI('30°')] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre la luz',
      enunciado: ['I. Del aire al agua, la luz se acerca a la normal. II. La luz va más rápido en el vidrio que en el aire. III. El rayo reflejado sale con el mismo ángulo con que llega. ¿Cuáles son verdaderas?'],
      alternativas: ['I y III', 'Solo I', 'I, II y III', 'Solo III', 'II y III'],
      datos: [D.n, D.reflejo],
      solucion: [
        { texto: 'I es verdadera: el agua tiene más índice que el aire. II es falsa: n = c / v es mayor que 1 en el vidrio, así que allí la luz va más lenta. III es verdadera.' },
        { texto: '«Solo I» y «Solo III» dejan fuera una verdadera; «I, II y III» y «II y III» aceptan II.' },
      ],
      respuesta: [neg('A'), ', I y III'] },
    { nivel: 3, titulo: 'Cuánto se desvía el rayo',
      enunciado: ['Un rayo pasa del aire al agua con ', T1, ' = 53°. ¿Cuántos grados se desvía respecto de la dirección que traía?'],
      alternativas: ['37°', '53°', '90°', '0°', '16°'],
      datos: [D.snell, D.agua, D.sen37],
      solucion: [
        { texto: 'Dentro del agua, ', ecuacion: ['sen ', T2, ' = 0,8 · ', frac('3', '4'), ' = 0,6  →  ', T2, ' = 37°'] },
        { texto: 'Sin el agua, el rayo seguiría con 53°. La desviación es la diferencia:', ecuacion: ['53° − 37° = ', neg('16°')] },
        { texto: '37° es el ángulo de adentro y 53°, el de afuera: ninguno es la desviación. 90° es su suma, y 0° sería no desviarse.' },
      ],
      respuesta: [neg('E'), ', 16°'] },
    { nivel: 3, titulo: 'Una lámina de vidrio',
      enunciado: ['Un rayo atraviesa una lámina de vidrio de caras paralelas (n = 1,5) que está en el aire. Entra con ', T1, ' = 37°. ¿Qué ángulo forma con la normal al salir por la otra cara?'],
      alternativas: ['Unos 24°', '37°', '53°', 'No sale', '0°'],
      datos: [D.snell, D.aire, D.sen37],
      solucion: [
        { texto: ['Al entrar, 1 · sen 37° = 1,5 · sen ', T2, '. En la otra cara, la luz llega con ese mismo ', T2, ', porque las caras son paralelas.'] },
        { texto: ['Al salir: 1,5 · sen ', T2, ' = 1 · sen θ₃. El producto es el mismo de la primera cara, así que sen θ₃ = sen 37° y el rayo sale con:'], ecuacion: ['θ₃ = ', neg('37°')] },
        { texto: 'Unos 24° es el ángulo dentro del vidrio; 53° supone que se desvía más al salir; «no sale» y 0° no cumplen el producto n · sen θ.' },
      ],
      respuesta: [neg('B'), ', 37°: sale paralelo al rayo que entró'] },
    { nivel: 3, titulo: 'Aceite sobre agua',
      enunciado: ['Una capa de aceite (n = 1,5) flota sobre agua (n = 4/3). Un rayo baja del aire al aceite con ', T1, ' = 53° y sigue hasta el agua. ¿Qué ángulo forma con la normal dentro del agua?'],
      alternativas: ['53°', 'Unos 32°', 'Unos 24°', '37°', 'Unos 64°'],
      datos: [D.snell, D.aire, D.sen37],
      solucion: [
        { texto: 'En cada cara, n · sen θ se conserva. Del aire al agua el producto no cambia, sin importar el aceite:', ecuacion: ['1 · 0,8 = ', frac('4', '3'), ' · sen θ  →  sen θ = 0,6'] },
        { texto: ['El ángulo en el agua es ', neg('37°'), '. 53° supone que no se desvía. Unos 32° es el ángulo dentro del aceite. Unos 24° divide entre los dos índices. Unos 64° pone 53° dentro del aceite.'] },
      ],
      respuesta: [neg('D'), ', 37°'] },
  ];

  // Así se resuelve y Ahora tú: Snell con índices; el índice leído con el transportador (ángulos desde la superficie);
  // Snell con rapideces. Listas distintas para «Así se resuelve» (resuelto) y «Ahora tú».
  const SNELL_RES = [{ n1: 1, n2: 4 / 3, a: 53, b: 37 }, { n1: 1, n2: 1.2, a: 37, b: 30 }];
  const SNELL_AT = [{ n1: 1, n2: 1.6, a: 53, b: 30 }, { n1: 1, n2: 1.6, a: 74, b: 37 }, { n1: 4 / 3, n2: 1.6, a: 37, b: 30 }, { n1: 1.2, n2: 1.6, a: 53, b: 37 }, { n1: 1, n2: 1.2, a: 74, b: 53 }];
  const TRANS_RES = [{ a: 53, b: 37 }, { a: 37, b: 30 }];
  const TRANS_AT = [{ a: 53, b: 30 }, { a: 60, b: 30 }, { a: 74, b: 37 }, { a: 45, b: 30 }, { a: 74, b: 53 }];
  const RAP_RES = [{ v1: 3, v2: 2.25, a: 53, b: 37 }, { v1: 2.4, v2: 2, a: 37, b: 30 }];
  const RAP_AT = [{ v1: 3, v2: 2.5, a: 74, b: 53 }, { v1: 2, v2: 1.25, a: 74, b: 37 }, { v1: 1.5, v2: 1.25, a: 37, b: 30 }, { v1: 2, v2: 1.5, a: 53, b: 37 }, { v1: 2.4, v2: 1.5, a: 74, b: 37 }];
  const medioN = x => (x === 1 ? 'el aire' : Math.abs(x - 4 / 3) < 1e-9 ? 'el agua' : `un medio de índice ${nTxt(x)}`);
  const grados = x => `${f(x, 0)}°`;
  const datosSen = (...angs) => {
    const out = [];
    if (angs.some(a => a === 37 || a === 53)) out.push(D.sen37);
    if (angs.some(a => a === 30 || a === 60)) out.push(D.sen30);
    if (angs.some(a => a === 16 || a === 74)) out.push(D.sen16);
    if (angs.includes(45)) out.push(D.sen45);
    return out;
  };
  function casoSnell(tipo, r, resuelto) {
    if (tipo === 0) return Object.assign({ tipo }, r.de(resuelto ? SNELL_RES : SNELL_AT));
    if (tipo === 1) { const q = r.de(resuelto ? TRANS_RES : TRANS_AT); return Object.assign({ tipo, n: SEN[q.a] / SEN[q.b] }, q); }
    return Object.assign({ tipo }, r.de(resuelto ? RAP_RES : RAP_AT));
  }
  const enunSnell = q => (q.tipo === 0
    ? [`Un rayo pasa ${`de ${medioN(q.n1)} a ${medioN(q.n2)}`.replace(/\bde el /, 'del ').replace(/\ba el /, 'al ')} con `, T1, ` = ${q.a}°. ¿Qué ángulo forma con la normal después de pasar?`]
    : q.tipo === 1
      ? [`Con un transportador se mide que un rayo llega desde el aire formando ${90 - q.a}° con la superficie de un bloque y que, adentro, forma ${90 - q.b}° con la superficie. ¿Cuál es el índice del bloque?`]
      : [`La luz pasa de un medio donde viaja a ${f(q.v1)} × 10⁸ m/s a otro donde viaja a ${f(q.v2)} × 10⁸ m/s. Llega con `, T1, ` = ${q.a}°. ¿Cuánto vale `, T2, '?']);
  const datosSnell = q => (q.tipo === 0 ? [D.snell, ...(q.n1 === 1 || q.n2 === 1 ? [D.aire] : []), ...(q.n1 === 4 / 3 || q.n2 === 4 / 3 ? [D.agua] : []), ...datosSen(q.a, q.b)]
    : q.tipo === 1 ? [D.snell, D.aire, D.normal, ...datosSen(q.a, q.b)] : [D.snell, D.n, ...datosSen(q.a, q.b)]);
  const nFmt = x => (Math.abs(x - Math.sqrt(3)) < 1e-9 ? '√3 ≈ 1,73' : Math.abs(x - Math.SQRT2) < 1e-9 ? '√2 ≈ 1,41' : Math.abs(x - 4 / 3) < 1e-9 ? '4/3 ≈ 1,33' : f(x, 2));

  const snell = {
    id: 'snell',
    titulo: 'Reflexión y refracción',
    pregunta: '¿Por qué la luz se dobla al entrar al agua, y cuánto se dobla?',
    temas: ['Reflexión y refracción'],
    pieza: 'fis-optica',
    aprendizaje: 'La luz que rebota sale con el mismo ángulo; la que entra cumple n₁ · sen θ₁ = n₂ · sen θ₂, desde la normal.',
    actividad: 'Inclinar un puntero láser sobre una pecera y mirar cuánto se dobla el rayo.',
    lee: {
      tarjetas: [
        { titulo: 'El rayo de luz', texto: ['Dentro de un mismo material, como el aire o el agua, la luz avanza en línea recta. Un rayo es la línea que dibuja ese camino. Cuando un rayo llega a la superficie del agua, una parte de la luz rebota y otra parte entra.'],
          dibujo: frontera({ ta: 40, tb: snellDe(1, 4 / 3, 40), reflejado: true, rotB: false, alt: 'Un puntero láser apunta a la superficie del agua: una parte del rayo rebota hacia arriba y otra parte entra al agua.' }) },
        { titulo: 'La normal y los ángulos', texto: ['La normal es una recta perpendicular a la superficie en el punto donde llega el rayo; aquí va punteada. Los ángulos de la luz se miden desde la normal: ', T1, ' es el del rayo que llega y ', T2, ', el del rayo que entra.'] },
        { titulo: 'El índice de refracción', texto: ['La luz va más lenta en el agua que en el aire. El índice de refracción n de un material dice cuántas veces más lenta: n = c / v, donde c es la rapidez de la luz en el vacío y v, su rapidez en el material. El aire tiene n = 1 y el agua, n = 4/3.'] },
      ],
    },
    ejemplos: EJEMPLOS_SNELL,
    juega: {
      pieza: 'fis-optica',
      consigna: 'Un puntero láser apunta a la superficie de una pecera. Tú cambias su inclinación y el material de abajo.',
      mision: {
        texto: 'Haz que el rayo dentro del agua forme 30° con la normal.',
        logrado: val => val.m === 'agua' && Math.abs(snellDe(1, MEDIOS.agua, val.a) - 30) <= 1,
        bien: 'Listo: adentro, el rayo quedó más cerca de la normal que afuera.',
        pista: 'Con el agua elegida, inclina más el láser: el ángulo de adentro crece más despacio.',
      },
      voz: '¿El rayo de adentro queda más cerca de la normal, o más lejos?',
      leyenda: [
        { s: T1, t: 'ángulo del rayo que llega' },
        { s: T2, t: 'ángulo del rayo que entra' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Inclinación del láser', color: 'c-o', min: 10, max: 80, paso: 1, inicio: 20, unidad: '°', decimales: 0 },
        { id: 'm', etiqueta: 'Material de abajo', opciones: [{ valor: 'agua', texto: 'agua' }, { valor: 'vidrio', texto: 'vidrio' }, { valor: 'diamante', texto: 'diamante' }] },
      ],
      dibujo: val => juegoSnell(val),
      lectura: val => [`1 · sen ${f(val.a, 0)}° = ${nTxt(MEDIOS[val.m])} · sen ${f(snellDe(1, MEDIOS[val.m], val.a), 1)}°`],
      minimo: 4,
    },
    predice: {
      pregunta: 'Ahora la luz va al revés: una linterna dentro del agua alumbra hacia la superficie, y su rayo forma 37° con la normal. ¿Qué ángulo forma con la normal en el aire?',
      datos: ['Índice del agua: 4/3; índice del aire: 1', D.sen37],
      opciones: [
        { id: 'c', texto: 'Unos 53°: se aleja de la normal', correcta: true },
        { id: 'recto', texto: '37°: sale sin desviarse', error: 'R5',
          siFuera: 'Es cierto que adentro el rayo forma 37°. Pero la luz se desvía cada vez que cambia de material: también al salir del agua.' },
        { id: 'acerca', texto: 'Unos 27°: se acerca a la normal, como al entrar', error: 'R3',
          siFuera: 'Usar los dos índices está bien, pero el producto n · sen θ es igual a los dos lados: en el aire n es menor, así que el seno crece.' },
        { id: 'nosale', texto: 'No sale: se queda dentro del agua', error: 'R4',
          siFuera: 'Es cierto que una parte de la luz rebota en la superficie. Pero con 37° adentro, otra parte sí sale al aire.' },
      ],
      dibujo: saleFig(false),
      revelar: saleFig(true),
      coincide: 'Coincide: al salir al aire, la luz se aleja de la normal y forma unos 53°.',
    },
    mira: {
      haz: ['Deja entrar la luz', 'Compara los dos lados', 'Hazla salir del agua', 'Mándala por la normal'],
      pieza: 'fis-optica',
      datos: { pasos: [
        frontera({ ta: 53, tb: null, reflejado: true, rotA: 'θ_{1} = 53°', rotR: '53°', alt: 'El láser llega con 53° desde la normal y el rayo reflejado sale del otro lado con 53°.' }).datos,
        frontera({ ta: 53, tb: snellDe(1, 4 / 3, 53), reflejado: true, rotA: 'θ_{1} = 53°', rotB: 'θ_{2} = 37°', alt: 'El rayo entra al agua y se acerca a la normal: forma 37° con ella.' }).datos,
        frontera({ ta: 53, tb: snellDe(1, 4 / 3, 53), rotA: 'θ_{1} = 53°', rotB: 'θ_{2} = 37°', alt: 'El rayo que llega con 53° y el que entra con 37°, sin el reflejado.' }).datos,
        frontera({ desde: -1, ta: 37, tb: SALE, fuente: 'linterna', rotA: 'θ_{1} = 37°', rotB: `θ_{2} ≈ ${f(SALE, 0)}°`, alt: 'Desde el agua, con 37°, el rayo sale al aire alejándose de la normal: unos 53°.' }).datos,
        frontera({ ta: 0.001, tb: 0.001, rotA: false, rotB: false, textos: [{ x: 1.5, y: 2.2, t: 'por la normal, sigue recto', ancla: 'start' }], alt: 'Un rayo que baja por la normal entra al agua sin desviarse.' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Una parte de la luz rebota. El rayo reflejado sale del otro lado de la normal, con el mismo ángulo que el rayo que llega.', ecuacion: ['ángulo del reflejado = ', T1] },
        { estado: { paso: 1 }, texto: 'La otra parte entra al agua y se dobla hacia la normal, porque allí la luz va más lenta.', ecuacion: ['n = ', frac('c', 'v')] },
        { estado: { paso: 2 }, texto: 'El índice por el seno del ángulo da lo mismo a los dos lados. En el aire, 1 · 0,8 = 0,8; en el agua, 4/3 · 0,6 = 0,8.', ecuacion: [N1, ' · sen ', T1, ' = ', N2, ' · sen ', T2] },
        { estado: { paso: 3 }, texto: 'Al salir del agua se cumple lo mismo, al revés: el seno crece y el rayo se aleja de la normal.', ecuacion: [frac('4', '3'), ' · 0,6 = 1 · sen ', T2, '  →  ', T2, ' ≈ 53°'] },
        { estado: { paso: 4 }, texto: 'Si el rayo llega por la normal, su seno es cero a los dos lados: entra sin doblarse.', ecuacion: [T1, ' = 0°  →  ', T2, ' = 0°'] },
      ],
    },
    regla: {
      texto: 'La luz que rebota sale con el mismo ángulo con que llega. La que pasa a otro material se dobla: el índice por el seno del ángulo es igual a los dos lados. Hacia el material de mayor índice, el rayo se acerca a la normal; hacia el de menor índice, se aleja.',
      ecuacion: [N1, ' · sen ', T1, ' = ', N2, ' · sen ', T2, SEP, 'n = ', frac('c', 'v')],
      condicion: 'los dos ángulos se miden desde la normal, no desde la superficie.',
      voz: 'Siempre desde la normal. Y el producto n · sen θ no cambia.',
      dibujo: frontera({ ta: 53, tb: snellDe(1, 4 / 3, 53), reflejado: true, rotA: 'θ_{1} = 53°', rotB: 'θ_{2} = 37°', alt: 'El rayo llega con 53°, rebota una parte y entra al agua con 37° desde la normal.' }),
    },
    mundo: {
      hecho: 'El Sol se ve aunque ya se ocultó',
      parrafos: [
        'El aire es más denso cerca del suelo, así que su índice de refracción crece a medida que la luz baja por la atmósfera. Por eso la luz del Sol no llega en línea recta: se dobla poco a poco mientras atraviesa el aire.',
        'Al atardecer, esa desviación levanta la imagen del Sol algo más de medio grado, un poco más que el ancho del Sol en el cielo. Cuando su borde parece tocar el horizonte, el Sol ya está, en realidad, por debajo de él.',
      ],
      pregunta: {
        texto: 'Si la Tierra no tuviera atmósfera, ¿el Sol se ocultaría antes o después que ahora?',
        opciones: [
          { id: 'c', texto: 'Antes: nada levantaría su imagen', correcta: true },
          { id: 'despues', texto: 'Después: sin aire, la luz llega más lejos', error: 'OG-ALCANCE',
            siFuera: 'Es cierto que el aire absorbe un poco de luz. Pero lo que retrasa la puesta es que el aire dobla la luz, y sin aire nada la doblaría.' },
          { id: 'igual', texto: 'A la misma hora: el aire no cambia nada', error: 'R1',
            siFuera: 'Es cierto que el aire desvía muy poco la luz. Pero ese medio grado basta para ver el Sol unos minutos más.' },
        ],
        porque: 'La atmósfera dobla la luz y nos muestra el Sol más alto de lo que está. Sin ese doblez, lo veríamos en su lugar real, que ya está más abajo.',
      },
      fuente: 'A. Jenkins, «The Sun’s position in the sky», arXiv:1208.1043: en el horizonte, el Sol está unos 0,6° más abajo de donde se ve.',
    },
    resuelve: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm + 900), q = casoSnell(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: enunSnell(q), datos: datosSnell(q),
            pasos: [
              { tipo: 'pide', texto: ['Piden el ángulo después de pasar, ', T2, ', medido desde la normal.'] },
              { tipo: 'datos', texto: [`Viene de un índice ${nTxt(q.n1)} con `, T1, ` = ${q.a}°, y pasa a un índice ${nTxt(q.n2)}.`] },
              { tipo: 'regla', texto: 'El índice por el seno del ángulo es igual a los dos lados de la superficie.', ecuacion: [N1, ' · sen ', T1, ' = ', N2, ' · sen ', T2] },
              { tipo: 'cuentas', texto: 'Se despeja el seno y se busca el ángulo en los datos:', ecuacion: ['sen ', T2, ` = ${nTxt(q.n1)} · ${SEN_TXT[q.a]} / ${nTxt(q.n2)} = ${SEN_TXT[q.b]}  →  `, T2, ' = ', pI(`${q.b}°`)] },
              { tipo: 'sentido', texto: `Menor que ${q.a}°: la luz pasó a un medio de mayor índice y se acercó a la normal.` },
            ],
            respuesta: [T2, ' = ', pI(`${q.b}°`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: enunSnell(q), datos: datosSnell(q),
            pasos: [
              { tipo: 'pide', texto: 'Piden el índice n del bloque.' },
              { tipo: 'datos', texto: `Los ángulos medidos son con la superficie: ${90 - q.a}° afuera y ${90 - q.b}° adentro.` },
              { tipo: 'regla', texto: 'Snell usa los ángulos desde la normal, que con la superficie suman 90°.', ecuacion: [T1, ` = 90° − ${90 - q.a}° = ${q.a}°`, SEP, T2, ` = 90° − ${90 - q.b}° = ${q.b}°`] },
              { tipo: 'cuentas', texto: 'Con el aire afuera, 1 · sen θ₁ = n · sen θ₂:', ecuacion: ['n = ', frac(SEN_TXT[q.a], SEN_TXT[q.b]), ' = ', neg(nFmt(q.n))] },
              { tipo: 'sentido', texto: 'Mayor que 1, como debe ser: adentro el rayo quedó más cerca de la normal.' },
            ],
            respuesta: ['n = ', neg(nFmt(q.n))],
          };
        }
        return {
          enunciado: enunSnell(q), datos: datosSnell(q),
          pasos: [
            { tipo: 'pide', texto: ['Piden el ángulo en el segundo medio, ', T2, '.'] },
            { tipo: 'datos', texto: [`La luz va de ${f(q.v1)} × 10⁸ m/s a ${f(q.v2)} × 10⁸ m/s, con `, T1, ` = ${q.a}°.`] },
            { tipo: 'regla', texto: 'Como n = c / v, cada índice se cambia por c / v en Snell, y c se cancela: el seno es proporcional a la rapidez.', ecuacion: [frac(['sen ', T1], 'v₁'), ' = ', frac(['sen ', T2], 'v₂')] },
            { tipo: 'cuentas', texto: 'Se despeja el seno:', ecuacion: ['sen ', T2, ` = ${f(q.v2)} / ${f(q.v1)} · ${SEN_TXT[q.a]} = ${SEN_TXT[q.b]}  →  `, T2, ' = ', pI(`${q.b}°`)] },
            { tipo: 'sentido', texto: 'La luz se frenó al pasar, así que se acercó a la normal: el ángulo bajó.' },
          ],
          respuesta: [T2, ' = ', pI(`${q.b}°`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm), q = casoSnell((sm + 1) % 3, r, false);
        if (q.tipo === 1) {
          const sup = Math.cos(q.a * RAD) / Math.cos(q.b * RAD);
          return {
            pregunta: enunSnell(q), datos: datosSnell(q),
            opciones: opciones(nFmt(q.n), [
              { id: 'superficie', texto: f(sup, 2), error: 'SN-SUPERFICIE', siFuera: t => `Dividir los senos está bien, pero de los ángulos desde la normal: ${q.a}° y ${q.b}°. Con los de la superficie sale ${t}.` },
              { id: 'invertida', texto: f(1 / q.n, 2), error: 'SN-INVERSA', siFuera: t => `Usar Snell está bien, pero el seno del aire va arriba: n = sen θ₁ / sen θ₂. Invertido sale ${t}, menos que 1.` },
              { id: 'angulos', texto: f(q.a / q.b, 2), error: 'SN-ANGULOS', siFuera: t => `Comparar los dos ángulos está bien, pero Snell divide sus senos, no los ángulos. Así sale ${t}.` },
              { id: 'angsup', texto: f((90 - q.b) / (90 - q.a), 2), error: 'SN-ANGULOS', siFuera: t => `Usar los dos ángulos medidos está bien, pero Snell divide los senos de los ángulos desde la normal. Dividiendo lo medido sale ${t}.` },
              { id: 'senouno', texto: f(SEN[q.a], 2), error: 'SN-SOLOSENO', siFuera: t => `Hallar el seno del ángulo de entrada está bien, pero falta dividirlo entre el seno del ángulo de adentro. Sin dividir sale ${t}.` },
            ]),
            solucion: { texto: 'Primero los ángulos desde la normal, después Snell:', ecuacion: ['n = ', frac(`sen ${q.a}°`, `sen ${q.b}°`), ' = ', neg(nFmt(q.n))] },
          };
        }
        const inv = q.tipo === 0 ? snellDe(q.n2, q.n1, q.a) : snellDe(q.v1, q.v2, q.a);
        const err = [
          { id: 'recto', valor: q.a, error: 'R1', siFuera: 'Es cierto que el rayo sigue hacia el mismo lado. Pero al cambiar de medio se dobla: el ángulo cambia.' },
          { id: 'superficie', valor: 90 - q.b, error: 'SN-SUPERFICIE', siFuera: t => `Hallar el seno está bien, pero ${t} es el ángulo con la superficie; Snell da el ángulo con la normal.` },
        ];
        if (inv !== null) err.push({ id: 'invertida', valor: inv, error: 'R3', siFuera: t => `Usar Snell está bien, pero los datos van cada uno con su medio. Cruzados sale ${t}.` });
        else if (q.tipo === 2) err.push({ id: 'sinseno', valor: Math.asin(q.v2 / q.v1) * GR, error: 'SN-SINSENO', siFuera: t => `Dividir las rapideces está bien, pero ese cociente se multiplica por sen ${q.a}°. Sin eso sale ${t}.` });
        else err.push({ id: 'desvio', valor: q.a - q.b, error: 'SN-DESVIO', siFuera: t => `Hallar cuánto se doblaba está bien, pero ${t} es la desviación, no el ángulo con la normal.` });
        // De reserva, por si otro distractor coincide con la correcta: la proporción con los ángulos, sin senos.
        err.push({ id: 'angulos', valor: q.tipo === 0 ? q.a * q.n1 / q.n2 : q.a * q.v2 / q.v1, error: 'SN-ANGULOS', siFuera: t => `Usar la proporción de Snell está bien, pero con los senos de los ángulos, no con los ángulos. Así sale ${t}.` });
        return {
          pregunta: enunSnell(q), datos: datosSnell(q),
          opciones: opciones(q.b, err, grados),
          solucion: q.tipo === 0
            ? { texto: 'El índice por el seno es igual a los dos lados:', ecuacion: ['sen ', T2, ` = ${nTxt(q.n1)} · ${SEN_TXT[q.a]} / ${nTxt(q.n2)} = ${SEN_TXT[q.b]}  →  `, T2, ' = ', pI(`${q.b}°`)] }
            : { texto: 'El seno es proporcional a la rapidez:', ecuacion: ['sen ', T2, ` = ${f(q.v2)} / ${f(q.v1)} · ${SEN_TXT[q.a]} = ${SEN_TXT[q.b]}  →  `, T2, ' = ', pI(`${q.b}°`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 2: ángulo crítico y reflexión total. Una linterna en el fondo de una piscina alumbra hacia arriba. El juego no
  // llega al ángulo crítico del agua (48,6°): su tope es 48°. Se reserva: la linterna a 60° (Predice; RT-RASANTE y
  // RT-SIEMPRE, hipótesis; R5).
  // =====================================================================================================================
  const N_AGUA = 4 / 3, CRIT_AGUA = critico(N_AGUA, 1);
  const juegoTotal = val => {
    const b = snellDe(N_AGUA, 1, val.a);
    return frontera({ desde: -1, ta: val.a, tb: b, fuente: 'linterna', reflejado: true, rotA: `θ_{1} = ${f(val.a, 1)}°`, rotB: `θ_{2} = ${f(b, 1)}°`,
      alt: `Una linterna en el fondo de la piscina apunta con ${f(val.a, 1)}° desde la normal; en el aire, el rayo forma ${f(b, 1)}° con la normal.` });
  };
  const atrapadaFig = revela => frontera({ desde: -1, ta: 60, tb: null, fuente: 'linterna', reflejado: revela ? 'todo' : false, rotA: 'θ_{1} = 60°',
    textos: revela ? [] : [{ x: 3.4, y: 3.6, t: '?', peso: 700, tam: 16 }],
    alt: revela ? 'La linterna apunta con 60° desde la normal: ningún rayo sale al aire y toda la luz rebota hacia el agua.'
      : 'Una linterna dentro del agua apunta a la superficie con 60° desde la normal; arriba, en el aire, un signo de pregunta.' });
  const TABLA_CRIT = 'sen 24,4° ≈ 0,41; sen 41,8° ≈ 0,67; sen 48,6° ≈ 0,75';

  // Ejemplos de la idea 2. Cuentas rehechas aparte en optica-geometrica.test.js: 1/(4/3); 1/1,5; aire → agua sin θc;
  // 1/0,6; 53 > 48,6; (4/3)/(5/3); 2 · 3/4; 6 · 4/3; 45 > 41,8; 1/sen 45°; 1/2,42; 4,5 · 4/3; (4/3)/1,5; 1,2/1,5.
  // Letras de nivel 3: D, B, A, E, C.
  const EJEMPLOS_TOTAL = [
    { nivel: 1, titulo: 'El ángulo crítico del agua',
      enunciado: ['La luz va del agua (n = 4/3) al aire. ¿Cuál es su ángulo crítico?'],
      datos: [D.critico, D.aire, TABLA_CRIT],
      solucion: [{ texto: 'El aire tiene menos índice que el agua, así que hay ángulo crítico:', ecuacion: ['sen ', TC, ' = ', frac('1', '4/3'), ' = 0,75  →  ', TC, ' ≈ ', pH('48,6°')] }],
      respuesta: [TC, ' ≈ ', pH('48,6°')] },
    { nivel: 1, titulo: 'Del vidrio al aire',
      enunciado: ['La luz va de un vidrio de índice 1,5 al aire. ¿Cuál es su ángulo crítico?'],
      datos: [D.critico, D.aire, TABLA_CRIT],
      solucion: [{ texto: 'Del vidrio al aire baja el índice:', ecuacion: ['sen ', TC, ' = ', frac('1', '1,5'), ' ≈ 0,67  →  ', TC, ' ≈ ', pH('41,8°')] }],
      respuesta: [TC, ' ≈ ', pH('41,8°')] },
    { nivel: 1, titulo: '¿Hay ángulo crítico?',
      enunciado: ['La luz va del aire al agua. ¿Tiene un ángulo crítico?'],
      datos: [D.critico, D.aire, D.agua],
      solucion: [{ texto: 'El ángulo crítico existe solo si la luz va hacia un medio de menor índice. Aquí va del aire, de índice 1, al agua, de índice 4/3: el índice sube.' }],
      respuesta: [neg('No'), ': del aire al agua, la luz siempre entra'] },
    { nivel: 1, titulo: 'El índice desde el ángulo crítico',
      enunciado: ['La luz que va de un vidrio al aire tiene un ángulo crítico de 37°. ¿Cuál es el índice del vidrio?'],
      datos: [D.critico, D.aire, D.sen37],
      solucion: [{ texto: 'Con el aire afuera, sen θc = 1 / n. Se despeja n:', ecuacion: ['n = ', frac('1', '0,6'), ' = ', frac('5', '3'), ' ≈ ', neg('1,67')] }],
      respuesta: ['n = 5/3 ≈ ', neg('1,67')] },
    { nivel: 1, titulo: '¿Sale o no sale?',
      enunciado: ['Una linterna sumergida alumbra la superficie del agua con ', T1, ' = 53° desde la normal. ¿Sale su luz al aire?'],
      datos: [D.critico, D.agua, TABLA_CRIT, D.pasa],
      solucion: [{ texto: 'El ángulo crítico del agua es unos 48,6°, y 53° es mayor.' }],
      respuesta: [neg('No sale'), ': se refleja toda hacia el agua'] },
    { nivel: 2, titulo: 'Del vidrio al agua',
      enunciado: ['Un rayo va de un vidrio de índice 5/3 hacia el agua (n = 4/3). ¿Cuál es el ángulo crítico?'],
      datos: [D.critico, D.sen37],
      solucion: [
        { texto: 'Ahora el medio de afuera es el agua, no el aire:', ecuacion: ['sen ', TC, ' = ', frac('4/3', '5/3'), ' = 0,8'] },
        { texto: 'En los datos, el ángulo con seno 0,8 es 53°:', ecuacion: [TC, ' = ', pH('53°')] },
      ],
      respuesta: [TC, ' = ', pH('53°')] },
    { nivel: 2, titulo: 'El círculo de luz',
      figura: FIG({ vista: { x0: -6, x1: 6, y0: -4.6, y1: 3 }, medios: [{ x0: -6, x1: 6, y0: -4.6, y1: 0, texto: 'líquido' }],
        lineas: [{ puntos: [[0, -3.6], [-2.7, 0]], grosor: 2 }, { puntos: [[0, -3.6], [2.7, 0]], grosor: 2 }, { puntos: [[0, -3.6], [0, 0]], punteada: true, grosor: 1.2 }],
        puntos: [{ x: 0, y: -3.6, r: 5 }], cotas: [{ de: [0, 0.5], a: [2.7, 0.5], texto: 'R = ?' }, { de: [0.5, -3.6], a: [0.5, 0], texto: 'h = 2 m' }],
        alt: 'Un foco en el fondo de un estanque; dos rayos suben inclinados y marcan el borde del círculo por donde sale la luz, de radio R.' }),
      enunciado: ['Un foco está en el fondo de un estanque, a 2 m de profundidad, en un líquido de índice 5/3. La luz solo sale al aire por un círculo de la superficie. ¿Cuál es su radio R?'],
      datos: [D.critico, D.aire, D.sen37, D.tan37, 'En el borde del círculo, el rayo llega con el ángulo crítico'],
      solucion: [
        { texto: 'Primero el ángulo crítico:', ecuacion: ['sen ', TC, ' = ', frac('1', '5/3'), ' = 0,6  →  ', TC, ' = 37°'] },
        { texto: 'El radio es el cateto opuesto a θc, y la profundidad, el cateto vecino:', ecuacion: ['R = 2 · tan 37° = 2 · ', frac('3', '4'), ' = ', neg('1,5 m')] },
      ],
      respuesta: ['R = ', neg('1,5 m')] },
    // La moneda: θc = asen(4/5) y el rayo toca la superficie a 6 · tan θc del pie de la moneda.
    { nivel: 2, titulo: 'La moneda que deja de verse',
      enunciado: ['Una moneda está a 6 cm de profundidad en un líquido de índice 5/4. Desde la moneda, la luz sale por la superficie solo hasta cierta distancia horizontal. ¿Cuál es esa distancia?'],
      datos: [D.critico, D.aire, D.sen37, D.tan37],
      // Figura (lector en frío, 23 dic): la moneda, la profundidad y el último rayo que sale, rasante. El rayo va con su
      // ángulo, calculado; la distancia horizontal queda como pregunta.
      figura: FIG({ vista: { x0: -4, x1: 14, y0: -8.6, y1: 3.4 },
        medios: [{ x0: -3.7, x1: 13.7, y0: -8.3, y1: 0, op: 0.12, texto: 'líquido (n = 5/4)', tx: 4.6, ty: -7.6 }],
        rects: [{ x: 0, y: -6, w: 1.8, h: 0.4, relleno: 'card', grosor: 1.6 }],
        lineas: [{ puntos: [[XMON, -2.6], [XMON, 2]], grosor: 1, punteada: true, op: 0.7 },
          { puntos: [[0, -5.8], [XMON, 0], [13.6, 0]], grosor: 1.6, puntas: [0.3] }],
        arcos: [{ c: [XMON, 0], r: 26, de: 270 - CRIT_MON, a: 270, color: 'h', texto: 'θ_{c}', en: 270 - CRIT_MON / 2 }],
        cotas: [{ de: [-2.2, -6], a: [-2.2, 0], texto: '6 cm', lado: -1 }, { de: [0, 1.4], a: [XMON, 1.4], texto: 'x = ?', lado: 1 }],
        textos: [{ x: 13.4, y: 2.4, t: 'aire', ancla: 'end' }, { x: 0, y: -7.1, t: 'moneda' }],
        alt: 'Una moneda a 6 cm de profundidad; el último rayo que sale llega a la superficie con el ángulo crítico y sigue rasante. La distancia horizontal x es la pregunta.' }),
      solucion: [
        { texto: 'El último rayo que sale llega con el ángulo crítico:', ecuacion: ['sen ', TC, ' = ', frac('1', '5/4'), ' = 0,8  →  ', TC, ' = 53°'] },
        { texto: 'La distancia horizontal es el cateto opuesto:', ecuacion: ['x = 6 · tan 53° = 6 · ', frac('4', '3'), ' = ', neg('8 cm')] },
      ],
      respuesta: ['x = ', neg('8 cm')] },
    { nivel: 2, titulo: 'Un prisma que refleja',
      enunciado: ['Un rayo entra sin desviarse a un prisma de vidrio (n = 1,5) y llega a su cara inclinada formando 45° con la normal. Afuera hay aire. ¿Sale por esa cara?'],
      datos: [D.critico, D.aire, TABLA_CRIT, D.pasa],
      solucion: [
        { texto: 'El ángulo crítico del vidrio con el aire:', ecuacion: ['sen ', TC, ' = ', frac('1', '1,5'), ' ≈ 0,67  →  ', TC, ' ≈ 41,8°'] },
        { texto: 'El rayo llega con 45°, más que 41,8°: no sale y se refleja toda. Así trabajan los prismas de unos binoculares.' },
      ],
      respuesta: [neg('No sale'), ': se refleja toda en la cara inclinada'] },
    { nivel: 2, titulo: 'El índice mínimo del prisma',
      enunciado: ['Un prisma en el aire debe reflejar toda la luz que llega a una cara con 45° desde la normal. ¿Qué índice mínimo necesita?'],
      datos: [D.critico, D.sen45, D.pasa],
      solucion: [
        { texto: 'Se necesita que el ángulo crítico sea, como mucho, 45°:', ecuacion: ['sen ', TC, ' = ', frac('1', 'n'), ' ≤ sen 45°'] },
        { texto: 'Se despeja n:', ecuacion: ['n ≥ ', frac('1', 'sen 45°'), ' = √2 ≈ ', neg('1,41')] },
      ],
      respuesta: ['n ≥ √2 ≈ ', neg('1,41')] },
    { nivel: 3, titulo: 'El brillo del diamante',
      enunciado: ['El índice del diamante es 2,42. ¿Cuál es el ángulo crítico de la luz que va del diamante al aire?'],
      alternativas: ['Unos 66°', 'Unos 42°', '90°', 'Unos 24°', 'Unos 49°'],
      datos: [D.critico, D.aire, TABLA_CRIT],
      solucion: [
        { texto: 'Con el aire afuera:', ecuacion: ['sen ', TC, ' = ', frac('1', '2,42'), ' ≈ 0,41  →  ', TC, ' ≈ ', pH('24,4°')] },
        { texto: 'Unos 66° se mide desde la superficie; unos 42° es el del vidrio y unos 49°, el del agua; 90° es el ángulo de afuera, no el crítico.' },
      ],
      respuesta: [neg('D'), ', unos 24°'] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre el ángulo crítico',
      enunciado: ['I. Del agua al aire hay ángulo crítico. II. Del aire al vidrio, con un ángulo grande, la luz puede no entrar. III. Pasado el ángulo crítico, la luz se refleja toda. ¿Cuáles son verdaderas?'],
      alternativas: ['Solo I', 'I y III', 'I, II y III', 'II y III', 'Solo III'],
      datos: [D.critico, D.pasa],
      solucion: [
        { texto: 'I es verdadera: el índice baja. II es falsa: hacia un medio de mayor índice, la luz siempre entra. III es verdadera.' },
        { texto: '«Solo I» y «Solo III» dejan fuera una verdadera; «I, II y III» y «II y III» aceptan II.' },
      ],
      respuesta: [neg('B'), ', I y III'] },
    { nivel: 3, titulo: 'El círculo de luz del estanque',
      enunciado: ['Un foco está a 4,5 m de profundidad en un estanque con un líquido de índice 5/4. ¿Cuál es el radio del círculo por donde sale la luz al aire?'],
      alternativas: ['6 m', 'Unos 3,4 m', '7,5 m', '4,5 m', '3,6 m'],
      datos: [D.critico, D.aire, D.sen37, D.tan37],
      solucion: [
        { texto: 'El ángulo crítico:', ecuacion: ['sen ', TC, ' = ', frac('1', '5/4'), ' = 0,8  →  ', TC, ' = 53°'] },
        { texto: 'El radio es el cateto opuesto a θc:', ecuacion: ['R = 4,5 · tan 53° = 4,5 · ', frac('4', '3'), ' = ', neg('6 m')] },
        { texto: 'Unos 3,4 m usa tan 37°; 7,5 m es la hipotenusa; 4,5 m es la profundidad; 3,6 m usa el seno de 53°.' },
      ],
      respuesta: [neg('A'), ', 6 m'] },
    { nivel: 3, titulo: 'Del vidrio al agua',
      enunciado: ['Un rayo va de un vidrio de índice 1,5 al agua (n = 4/3). ¿Cuál es el ángulo crítico?'],
      alternativas: ['Unos 42°', 'Unos 49°', 'Unos 27°', 'No hay ángulo crítico', 'Unos 63°'],
      datos: [D.critico, 'sen 27,3° ≈ 0,46; sen 41,8° ≈ 0,67; sen 48,6° ≈ 0,75; sen 62,7° ≈ 0,89'],
      solucion: [
        { texto: 'El agua tiene menos índice que el vidrio, así que hay ángulo crítico:', ecuacion: ['sen ', TC, ' = ', frac('4/3', '1,5'), ' ≈ 0,89  →  ', TC, ' ≈ 62,7°'] },
        { texto: 'Unos 42° pone aire en lugar de agua, y unos 49° es el del agua con el aire. Unos 27° se mide desde la superficie. «No hay ángulo crítico» olvida que el índice baja.' },
      ],
      respuesta: [neg('E'), ', unos 63°'] },
    { nivel: 3, titulo: 'La luz atrapada en una fibra',
      enunciado: ['Una fibra óptica tiene un núcleo de índice 1,5 y una cubierta de índice 1,2. ¿Con qué ángulo mínimo, desde la normal, debe llegar la luz a la pared para quedar atrapada?'],
      alternativas: ['37°', 'Unos 42°', '53°', '90°', '0°'],
      datos: [D.critico, D.sen37, TABLA_CRIT, D.pasa],
      solucion: [
        { texto: 'La luz va del núcleo a la cubierta:', ecuacion: ['sen ', TC, ' = ', frac('1,2', '1,5'), ' = 0,8  →  ', TC, ' = 53°'] },
        { texto: '37° se mide desde la pared; unos 42° pone aire en lugar de la cubierta; 90° es el rayo de afuera, rasante; con 0° la luz cruza la pared.' },
      ],
      respuesta: [neg('C'), ', 53°'] },
  ];

  // Así se resuelve y Ahora tú: el ángulo crítico; el índice a partir de θc; el círculo de luz (R = h · tan θc). Listas
  // distintas para «Así se resuelve» y «Ahora tú».
  const CRIT_RES = [{ n1: 5 / 3, n2: 1, c: 37 }, { n1: 2, n2: 1, c: 30 }];
  const CRIT_AT = [{ n1: 1.25, n2: 1, c: 53 }, { n1: 5 / 3, n2: 4 / 3, c: 53 }, { n1: Math.SQRT2, n2: 1, c: 45 }, { n1: 1.5, n2: 1.2, c: 53 }, { n1: 2, n2: 1.2, c: 37 }, { n1: 2.4, n2: 1.2, c: 30 }];
  const NDE_RES = [{ c: 37, n2: 1 }, { c: 30, n2: 1 }];
  const NDE_AT = [{ c: 53, n2: 1 }, { c: 45, n2: 1 }, { c: 53, n2: 4 / 3 }, { c: 60, n2: 1 }, { c: 37, n2: 4 / 3 }];
  const CIR_RES = [{ n: 5 / 3, c: 37, h: 4 }, { n: 1.25, c: 53, h: 3 }];
  const CIR_AT = [{ n: 5 / 3, c: 37, h: 8 }, { n: 1.25, c: 53, h: 6 }, { n: Math.SQRT2, c: 45, h: 5 }, { n: 5 / 3, c: 37, h: 12 }, { n: 1.25, c: 53, h: 9 }];
  const TAN = { 37: 0.75, 45: 1, 53: 4 / 3 }, TAN_TXT = { 37: '3/4', 45: '1', 53: '4/3' };
  const nPal = x => (Math.abs(x - 5 / 3) < 1e-9 ? '5/3' : Math.abs(x - 4 / 3) < 1e-9 ? '4/3' : Math.abs(x - Math.SQRT2) < 1e-9 ? '√2' : f(x, 2));
  // Cada medio con su nombre: antes todo n₂ ≠ 1 se llamaba «agua (n = 4/3)», también el de 1,2 (auditoría, 23 dic).
  const afuera = n2 => (n2 === 1 ? 'el aire' : Math.abs(n2 - 4 / 3) < 1e-9 ? 'el agua (n = 4/3)' : `un plástico de índice ${nPal(n2)}`);
  const sinArticulo = t => t.replace(/^el /, '');
  const COS = { 37: 0.8, 45: Math.SQRT1_2, 53: 0.6, 60: 0.5, 30: Math.sqrt(3) / 2 };
  function casoTotal(tipo, r, resuelto) {
    if (tipo === 0) return Object.assign({ tipo }, r.de(resuelto ? CRIT_RES : CRIT_AT));
    if (tipo === 1) { const q = r.de(resuelto ? NDE_RES : NDE_AT); return Object.assign({ tipo, n: q.n2 / SEN[q.c] }, q); }
    const q = r.de(resuelto ? CIR_RES : CIR_AT);
    return Object.assign({ tipo, R: q.h * TAN[q.c] }, q);
  }
  const enunTotal = q => (q.tipo === 0 ? [`La luz va de un medio de índice ${nPal(q.n1)} hacia ${afuera(q.n2)}. ¿Cuál es su ángulo crítico?`]
    : q.tipo === 1 ? [`La luz que va de un material hacia ${afuera(q.n2)} tiene un ángulo crítico de ${q.c}°. ¿Cuál es el índice del material?`]
      : [`Un foco está a ${f(q.h)} m de profundidad en un estanque con un líquido de índice ${nPal(q.n)}. ¿Cuál es el radio del círculo por donde sale la luz al aire?`]);
  const datosTotal = q => [D.critico, ...(q.tipo === 2 || q.n2 === 1 ? [D.aire] : []), ...datosSen(q.c), ...(q.tipo === 2 ? [D.tan37, 'tan 45° = 1'] : [])];
  const nFmt2 = x => (Math.abs(x - 5 / 3) < 1e-9 ? '5/3 ≈ 1,67' : Math.abs(x - Math.SQRT2) < 1e-9 ? '√2 ≈ 1,41' : Math.abs(x - 2 / Math.sqrt(3)) < 1e-9 ? '2/√3 ≈ 1,15' : Math.abs(x - 20 / 9) < 1e-9 ? '20/9 ≈ 2,22' : f(x, 2));

  const totalIdea = {
    id: 'reflexion-total',
    titulo: 'Ángulo crítico y reflexión total',
    pregunta: '¿Hasta qué inclinación puede salir del agua la luz de una linterna?',
    temas: ['Reflexión total'],
    pieza: 'fis-optica',
    aprendizaje: 'Hacia un medio de menor índice, con θc la luz sale rasante; con un ángulo mayor, se refleja toda.',
    actividad: 'Inclinar una linterna en el fondo de una piscina hasta que su luz salga rasante.',
    lee: {
      tarjetas: [
        { titulo: 'Del agua al aire', texto: ['Cuando la luz sale del agua al aire, pasa a un medio de menor índice y se aleja de la normal. Por eso, en el aire, el ángulo ', T2, ' es mayor que el ángulo ', T1, ' de adentro.'],
          dibujo: frontera({ desde: -1, ta: 30, tb: snellDe(N_AGUA, 1, 30), fuente: 'linterna', rotA: 'θ_{1} = 30°', rotB: `θ_{2} ≈ ${f(snellDe(N_AGUA, 1, 30), 0)}°`, alt: 'Una linterna en el agua apunta con 30° desde la normal; en el aire, el rayo forma unos 42° con la normal.' }) },
        { titulo: 'Un ángulo que crece más rápido', texto: ['Snell dice que el seno de afuera es 4/3 del seno de adentro. Así, cuando la linterna se inclina un poco más, el rayo de afuera se inclina bastante más. Al jugar, mira cuánto le queda al rayo de afuera para tocar la superficie.'] },
      ],
    },
    ejemplos: EJEMPLOS_TOTAL,
    juega: {
      pieza: 'fis-optica',
      consigna: 'Una linterna está en el fondo de una piscina y alumbra hacia la superficie. Tú cambias su inclinación.',
      mision: {
        texto: 'Haz que la luz salga casi rozando la superficie del agua.',
        logrado: val => snellDe(N_AGUA, 1, val.a) >= 80,
        bien: 'Listo: el rayo de afuera casi toca la superficie.',
        pista: 'Inclina la linterna hasta casi el final del control.',
      },
      voz: 'Cada grado de adentro, ¿cuántos grados mueve el rayo de afuera?',
      leyenda: [
        { s: T1, t: 'ángulo de la linterna, en el agua' },
        { s: T2, t: 'ángulo del rayo en el aire' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Inclinación de la linterna', color: 'c-o', min: 0, max: 48, paso: 0.5, inicio: 20, unidad: '°', decimales: 1 },
      ],
      dibujo: val => juegoTotal(val),
      lectura: val => [`4/3 · sen ${f(val.a, 1)}° = 1 · sen ${f(snellDe(N_AGUA, 1, val.a), 1)}°`],
      minimo: 4,
    },
    predice: {
      pregunta: 'La linterna se inclina más todavía, hasta que su rayo forma 60° con la normal dentro del agua. ¿Qué pasa con su luz al llegar a la superficie?',
      datos: ['Índice del agua: 4/3; índice del aire: 1', 'sen 60° ≈ 0,87'],
      opciones: [
        { id: 'c', texto: 'No sale: toda la luz rebota hacia el agua', correcta: true },
        { id: 'rasante', texto: 'Sale rozando la superficie, a 90°', error: 'RT-RASANTE',
          siFuera: 'Es cierto que con más inclinación el rayo de afuera se acerca a la superficie. Pero 90° es el tope, y con 60° adentro el seno de afuera tendría que pasar de 1.' },
        { id: 'abre', texto: 'Sale con unos 80°, un poco más abierto que antes', error: 'RT-SIEMPRE',
          siFuera: 'Es cierto que el ángulo de afuera crece con el de adentro. Pero no puede pasar de 90°, y con 60° adentro ya no hay ángulo que cumpla Snell.' },
        { id: 'recto', texto: 'Sale con 60°, sin desviarse', error: 'R5',
          siFuera: 'Es cierto que el rayo llega a la superficie con 60°. Pero al cambiar de material la luz se desvía, y aquí ni siquiera alcanza a salir.' },
      ],
      dibujo: atrapadaFig(false),
      revelar: atrapadaFig(true),
      coincide: 'Coincide: pasado el ángulo crítico, la luz no sale y rebota entera hacia el agua.',
    },
    mira: {
      haz: ['Llega al ángulo crítico', 'Pásate del crítico', 'Hazla entrar desde el aire'],
      pieza: 'fis-optica',
      datos: { pasos: [
        frontera({ desde: -1, ta: 30, tb: snellDe(N_AGUA, 1, 30), fuente: 'linterna', reflejado: true, rotA: 'θ_{1} = 30°', rotB: `θ_{2} ≈ ${f(snellDe(N_AGUA, 1, 30), 0)}°`, alt: 'Con 30° adentro, la luz sale con unos 42° y una parte pequeña rebota.' }).datos,
        frontera({ desde: -1, ta: CRIT_AGUA, tb: 90, fuente: 'linterna', reflejado: true, colorA: 'h', rotA: `θ_{c} ≈ ${f(CRIT_AGUA, 1)}°`, rotB: false, textos: [{ x: 5.6, y: 0.7, t: 'rasante' }], alt: 'Con unos 48,6° adentro, el rayo sale rozando la superficie.' }).datos,
        frontera({ desde: -1, ta: 60, tb: null, fuente: 'linterna', reflejado: 'todo', rotA: 'θ_{1} = 60°', alt: 'Con 60° adentro, la luz no sale: rebota toda hacia el agua.' }).datos,
        frontera({ ta: 60, tb: snellDe(1, N_AGUA, 60), reflejado: true, rotA: 'θ_{1} = 60°', rotB: `θ_{2} ≈ ${f(snellDe(1, N_AGUA, 60), 0)}°`, alt: 'Del aire al agua, con 60°, la luz sí entra: se acerca a la normal.' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Mientras el ángulo de adentro es pequeño, la luz sale y se aleja de la normal. Una parte pequeña rebota.' },
        { estado: { paso: 1 }, texto: 'Con unos 48,6°, el rayo sale rozando la superficie, a 90°. Ese ángulo de adentro se llama ángulo crítico.', ecuacion: ['sen ', TC, ' = ', frac('1', '4/3'), ' = 0,75  →  ', TC, ' ≈ 48,6°'] },
        { estado: { paso: 2 }, texto: 'Con más de 48,6°, Snell pide un seno mayor que 1, y ningún ángulo lo tiene: la luz no sale. Rebota toda, como en un espejo.', ecuacion: [frac('4', '3'), ' · sen 60° ≈ 1,15 > 1'] },
        { estado: { paso: 3 }, texto: 'Esto solo pasa hacia un medio de menor índice. Del aire al agua, la luz siempre entra, con cualquier ángulo.', ecuacion: ['sen ', TC, ' = ', frac(N2, N1), ' solo si ', N2, ' < ', N1] },
      ],
    },
    regla: {
      texto: 'Cuando la luz va hacia un medio de menor índice, hay un ángulo crítico: con él, el rayo sale rozando la superficie. Con un ángulo mayor, la luz no sale y se refleja toda. Si va hacia un medio de mayor índice, no hay ángulo crítico.',
      ecuacion: ['sen ', TC, ' = ', frac(N2, N1)],
      condicion: 'la luz va del medio de índice n₁ al de índice n₂, que es menor.',
      voz: 'Solo hacia un medio de menor índice. Y pasado θc, todo rebota.',
      dibujo: frontera({ desde: -1, ta: CRIT_AGUA, tb: 90, fuente: 'linterna', reflejado: true, colorA: 'h', rotA: `θ_{c} ≈ ${f(CRIT_AGUA, 1)}°`, rotB: false, textos: [{ x: 5.6, y: 0.7, t: 'rasante' }], alt: 'La linterna apunta con el ángulo crítico del agua, unos 48,6°, y el rayo sale rozando la superficie.' }),
    },
    mundo: {
      hecho: 'La luz viaja atrapada dentro de la fibra óptica',
      parrafos: [
        'Una fibra óptica es un hilo de vidrio casi tan fino como un cabello, envuelto en otra capa de vidrio con un índice un poco menor. La luz entra por un extremo y choca con la pared del hilo con un ángulo mayor que el crítico.',
        'En cada choque la luz vuelve entera al núcleo, así que avanza en zigzag aunque el hilo se curve. Por fibras así viaja el internet de la Red Dorsal Nacional, que según el MTC tiene unos 13 500 km y llega a 180 capitales de provincia.',
      ],
      pregunta: {
        texto: 'Si la capa que envuelve al hilo tuviera más índice que el hilo, ¿la luz seguiría atrapada?',
        opciones: [
          { id: 'c', texto: 'No: escaparía por la pared, porque ya no habría ángulo crítico', correcta: true },
          { id: 'vidrio', texto: 'Sí: el vidrio siempre guarda la luz', error: 'RT-VIDRIO',
            siFuera: 'Es cierto que la luz viaja bien dentro del vidrio. Pero queda atrapada por el ángulo crítico, y ese solo existe si afuera el índice es menor.' },
          { id: 'mas', texto: 'Sí, y mejor todavía: más índice atrapa más', error: 'RT-MAS',
            siFuera: 'Es cierto que el índice decide si la luz queda atrapada. Pero lo que importa es que afuera sea menor que adentro, no que sea mayor.' },
        ],
        porque: 'El ángulo crítico existe solo si la luz va hacia un medio de menor índice. Con una capa de mayor índice, la luz pasaría a la capa en cada choque.',
      },
      fuente: 'T. Anaya y otros, «Escuelas rurales en el Perú», Educación 30(58), 2021 (SciELO Perú), con datos del MTC: 13 500 km y 180 capitales.',
    },
    resuelve: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm + 900), q = casoTotal(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: enunTotal(q), datos: datosTotal(q),
            pasos: [
              { tipo: 'pide', texto: ['Piden el ángulo crítico, ', TC, '.'] },
              { tipo: 'datos', texto: `La luz va de un índice ${nPal(q.n1)} ${`a ${afuera(q.n2)}`.replace(/^a el /, 'al ')}, de índice ${nPal(q.n2)}: el índice baja, así que hay ángulo crítico.` },
              { tipo: 'regla', texto: 'Con el ángulo crítico, el rayo sale a 90° y sen 90° = 1. Snell queda así:', ecuacion: ['sen ', TC, ' = ', frac(N2, N1)] },
              { tipo: 'cuentas', texto: 'Se divide y se busca el ángulo en los datos:', ecuacion: ['sen ', TC, ` = ${nPal(q.n2)} / ${nPal(q.n1)} = ${SEN_TXT[q.c]}  →  `, TC, ' = ', pH(`${q.c}°`)] },
              { tipo: 'sentido', texto: `Con un ángulo mayor que ${q.c}°, la luz ya no sale: se refleja toda.` },
            ],
            respuesta: [TC, ' = ', pH(`${q.c}°`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: enunTotal(q), datos: datosTotal(q),
            pasos: [
              { tipo: 'pide', texto: ['Piden el índice ', N1, ' del material.'] },
              { tipo: 'datos', texto: [TC, ` = ${q.c}°, y afuera hay ${afuera(q.n2)}.`] },
              { tipo: 'regla', texto: 'El ángulo crítico cumple sen θc = n₂ / n₁. Se despeja el índice de adentro.', ecuacion: [N1, ' = ', frac(N2, ['sen ', TC])] },
              { tipo: 'cuentas', texto: 'Con los datos:', ecuacion: [N1, ' = ', frac(nPal(q.n2), SEN_TXT[q.c]), ' = ', neg(nFmt2(q.n))] },
              { tipo: 'sentido', texto: 'Mayor que el índice de afuera, como debe ser: si no, no habría ángulo crítico.' },
            ],
            respuesta: [N1, ' = ', neg(nFmt2(q.n))],
          };
        }
        return {
          enunciado: enunTotal(q), datos: datosTotal(q),
          pasos: [
            { tipo: 'pide', texto: 'Piden el radio R del círculo de luz.' },
            { tipo: 'datos', texto: `Profundidad ${f(q.h)} m; índice ${nPal(q.n)} y aire afuera.` },
            { tipo: 'regla', texto: 'En el borde del círculo, el rayo llega con el ángulo crítico. El radio es el cateto opuesto a θc, y la profundidad, el vecino.', ecuacion: ['R = h · tan ', TC] },
            { tipo: 'cuentas', texto: 'Primero θc y después el radio:', ecuacion: ['sen ', TC, ` = 1 / ${nPal(q.n)} = ${SEN_TXT[q.c]}  →  R = ${f(q.h)} · ${TAN_TXT[q.c]} = `, neg(`${f(q.R)} m`)] },
            { tipo: 'sentido', texto: 'Fuera de ese círculo, la luz llega con más ángulo que el crítico y no sale.' },
          ],
          respuesta: ['R = ', neg(`${f(q.R)} m`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm), q = casoTotal((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          const err = [{ id: 'superficie', valor: 90 - q.c, error: 'SN-SUPERFICIE', siFuera: t => `Hallar el ángulo está bien, pero ${t} se mide desde la superficie; θc se mide desde la normal.` },
            { id: 'nohay', texto: 'No hay ángulo crítico', error: 'RT-NOHAY', siFuera: 'Es cierto que hacia un medio de mayor índice no hay ángulo crítico. Pero aquí el índice baja, y entonces sí hay.' }];
          if (q.n2 === 1) err.push({ id: 'rasante', texto: '90°', error: 'RT-RASANTE', siFuera: 'Es cierto que 90° aparece en el ángulo crítico. Pero es el ángulo de afuera, el del rayo rasante; θc es el de adentro.' });
          else err.push({ id: 'aire', valor: Math.asin(1 / q.n1) * GR, error: 'RT-AIRE', siFuera: t => `Usar sen θc = n₂ / n₁ está bien, pero afuera hay ${sinArticulo(afuera(q.n2))}, no aire. Con aire sale ${t}.` });
          err.push({ id: 'grados', valor: 90 * q.n2 / q.n1, error: 'SN-ANGULOS', siFuera: t => `Comparar los dos índices está bien, pero la proporción va con los senos, no con los ángulos. Con los ángulos sale ${t}.` });
          return { pregunta: enunTotal(q), datos: datosTotal(q), opciones: opciones(q.c, err, grados),
            solucion: { texto: 'El índice de afuera entre el de adentro:', ecuacion: ['sen ', TC, ` = ${nPal(q.n2)} / ${nPal(q.n1)} = ${SEN_TXT[q.c]}  →  `, TC, ' = ', pH(`${q.c}°`)] } };
        }
        if (q.tipo === 1) {
          return { pregunta: enunTotal(q), datos: datosTotal(q),
            opciones: opciones(nFmt2(q.n), [
              { id: 'invertida', texto: f(SEN[q.c] / q.n2, 2), error: 'SN-INVERSA', siFuera: t => `Usar el ángulo crítico está bien, pero el índice de adentro va solo: n₁ = n₂ / sen θc. Al revés sale ${t}.` },
              { id: 'coseno', texto: f(q.n2 / COS[q.c], 2), error: 'SN-SUPERFICIE', siFuera: t => `Despejar n₁ está bien, pero con el seno del ángulo desde la normal. Con el coseno sale ${t}.` },
              { id: 'producto', texto: f(q.n2 * SEN[q.c], 2), error: 'RT-PRODUCTO', siFuera: t => `Usar el índice de afuera está bien, pero se divide entre sen θc, no se multiplica. Multiplicado sale ${t}.` },
              // Usar la tangente en lugar del seno: cubre los casos en que otro error repite valor (√2 con 45°, 0,8 con 53°).
              { id: 'tangente', texto: f(q.n2 / (SEN[q.c] / COS[q.c]), 2), error: 'RT-TANGENTE', siFuera: t => `Dividir el índice de afuera entre una razón de θc está bien, pero es el seno, no la tangente. Con la tangente sale ${t}.` },
              { id: 'grados', texto: f(q.n2 * 90 / q.c, 2), error: 'SN-ANGULOS', siFuera: t => `Comparar con el rayo rasante de 90° está bien, pero se usan los senos, no los ángulos. Con los ángulos sale ${t}.` },
            ]),
            solucion: { texto: 'Se despeja el índice de adentro:', ecuacion: [N1, ' = ', frac(nPal(q.n2), SEN_TXT[q.c]), ' = ', neg(nFmt2(q.n))] } };
        }
        const m = x => `${f(x, 2)} m`;
        return { pregunta: enunTotal(q), datos: datosTotal(q),
          opciones: opciones(q.R, [
            { id: 'complemento', valor: q.h / TAN[q.c], error: 'RT-TAN', siFuera: t => `Usar la tangente está bien, pero de θc, que está en el foco, frente al radio. Con el otro ángulo sale ${t}.` },
            { id: 'hipotenusa', valor: q.h / COS[q.c], error: 'RT-HIPOTENUSA', siFuera: t => `Hallar θc está bien, pero ${t} es el largo del rayo inclinado, no el radio.` },
            { id: 'seno', valor: q.h * SEN[q.c], error: 'RT-SENO', siFuera: t => `Hallar θc está bien, pero el radio es la profundidad por la tangente. Con el seno sale ${t}.` },
            { id: 'diametro', valor: 2 * q.R, error: 'RT-DIAMETRO', siFuera: t => `Usar la tangente de θc está bien, pero ${t} es el ancho del círculo; piden su radio.` },
          ], m),
          solucion: { texto: 'El radio es la profundidad por la tangente de θc:', ecuacion: [`R = ${f(q.h)} · ${TAN_TXT[q.c]} = `, neg(m(q.R))] } };
      },
    },
  };

  // =====================================================================================================================
  // El banco óptico (ideas 3 a 5): una vela delante de un espejo o de una lente que está en x = 0. Todo en centímetros,
  // con una sola escala. La vela está a la izquierda, en x = −dₒ. Lente: la imagen real queda a la derecha (x = dᵢ) y la
  // virtual, a la izquierda. Espejo: lo real queda delante, a la izquierda (x = −dᵢ), y lo virtual, detrás. Los rayos se
  // trazan con las reglas de los rayos principales, sin mirar la imagen; la prueba de la unidad comprueba que se cruzan
  // (o se cruzan sus prolongaciones) en la imagen que da `imagen`.
  // =====================================================================================================================
  // Recorta un segmento a la vista (Liang–Barsky), con un margen de 0,3 cm. null si queda fuera.
  function recorta(v, a, b) {
    const x0 = v.x0 + 0.3, x1 = v.x1 - 0.3, y0 = v.y0 + 0.3, y1 = v.y1 - 0.3, dx = b[0] - a[0], dy = b[1] - a[1];
    let t0 = 0, t1 = 1;
    const p = [-dx, dx, -dy, dy], q = [a[0] - x0, x1 - a[0], a[1] - y0, y1 - a[1]];
    for (let i = 0; i < 4; i++) {
      if (p[i] === 0) { if (q[i] < 0) return null; continue; }
      const r = q[i] / p[i];
      if (p[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [[a[0] + t0 * dx, a[1] + t0 * dy], [a[0] + t1 * dx, a[1] + t1 * dy]];
  }
  // Rayos principales desde la punta de la vela (−d, h), en coordenadas de lente (lo de después del elemento, a la
  // derecha). fv = Infinity: espejo plano. Cada rayo: { y0 (donde toca el elemento), pendiente después }.
  // Píxeles por centímetro de una vista en la pieza (320 × 230, margen 6).
  const escala = v => Math.min(308 / (v.x1 - v.x0), 218 / (v.y1 - v.y0));
  function rayosPrincipales(fv, d, h) {
    if (!Number.isFinite(fv)) return [{ y0: h, k: 0 }, { y0: 0, k: -h / d }];
    const r = [{ y0: h, k: -h / fv }, { y0: 0, k: -h / d }];
    // El tercer rayo (por el foco) solo va si toca el espejo o la lente cerca del eje (|y₀| ≤ 1,6 h): con la vela cerca
    // del foco tocaría muy lejos, alargaría el espejo hasta las cotas, y con dos rayos ya se ve dónde se cruzan.
    if (Math.abs(d - fv) > 1e-9 && Math.abs(h * fv / (d - fv)) <= 1.6 * Math.abs(h)) r.push({ y0: -h * fv / (d - fv), k: 0 });
    return r;
  }
  // o = { tipo: 'plano'|'espejo'|'lente', fv, d, h, vista, rayos?, imagen?, cotas?: ['o','i','f'], tapa?, tenue?, pantalla?,
  //       oculta? (la imagen no se dibuja), textos?, alt }
  function banco(o) {
    const v = o.vista, espejo = o.tipo !== 'lente', fv = o.tipo === 'plano' ? Infinity : o.fv;
    const im = o.tipo === 'plano' ? { di: -o.d, m: 1 } : imagen(fv, o.d);
    const X = x => (espejo ? -x : x);   // de coordenadas de lente a la mesa
    const lineas = [{ puntos: [[v.x0 + 0.3, 0], [v.x1 - 0.3, 0]], grosor: 1, op: 0.45 }];
    const P = [-o.d, o.h];
    // Espejo plano (lector en frío, 23 dic): dos rayos de la punta de la llama que rebotan por encima del piso, uno de
    // ellos hasta un ojo; sus prolongaciones (salvo con `oculta`) se juntan en la imagen. La pendiente no depende de dₒ,
    // así que el ojo cabe en la vista con cualquier distancia del control.
    const ojos = [];
    if (o.tipo === 'plano' && o.rayos !== false) {
      // Los dos rayos suben al espejo y rebotan hacia arriba: ninguno cruza la vela ni baja del piso.
      const ka = 0.22, kb = 0.07, ya = o.h + ka * o.d, yb = o.h + kb * o.d, xe = -o.d - 6, ye = ya + ka * (o.d + 6);
      const conOjo = xe > v.x0 + 1.2 && ye < v.y1 - 1;
      for (const [y, k] of [[ya, ka], [yb, kb]]) {
        lineas.push({ puntos: [P, [0, y]], grosor: 1.6, puntas: [0.55] });
        const fin = k === ka && conOjo ? [[0, y], [xe + 0.9, ye - 0.9 * ka]] : (recorta(v, [0, y], [v.x0, y - k * v.x0]) || [[0, y], [0, y]]);
        lineas.push({ puntos: fin, grosor: 1.6, puntas: [0.5] });
        if (!o.oculta) lineas.push({ puntos: [[0, y], [o.d, o.h]], grosor: 1.2, punteada: true, op: 0.8 });
      }
      if (conOjo) ojos.push({ x: xe, y: ye, ang: Math.atan2(ya - ye, -xe) * GR });
    } else if (o.rayos !== false) {
      // Después del espejo o la lente, cada rayo llega un poco más allá de la imagen real (no hasta el borde), o se abre
      // un trecho corto si la imagen es virtual: así los rayos no cruzan las cotas ni los rótulos de abajo (lector en
      // frío, 23 dic). Sin imagen (la vela en el foco), los rayos paralelos llegan al borde.
      const hasta = !im ? (espejo ? -v.x0 : v.x1) : im.di > 0 ? 1.3 * im.di : Math.max(0.8 * o.d, 1.2 * Math.abs(fv));
      for (const [i, r] of rayosPrincipales(fv, o.d, o.h).entries()) {
        if (o.tapa === 'arriba' && r.y0 > 0) continue;
        const antes = recorta(v, P, [0, r.y0]);
        const despues = recorta(v, [X(0), r.y0], [X(hasta), r.y0 + r.k * hasta]);
        if (antes) lineas.push({ puntos: antes, grosor: 1.6, puntas: [0.55] });
        if (despues) lineas.push({ puntos: despues, grosor: 1.6, puntas: [0.5] });
        if (im && im.di < 0) { const atras = recorta(v, [X(0), r.y0], [X(im.di), im.m * o.h]); if (atras) lineas.push({ puntos: atras, grosor: 1.2, punteada: true, op: 0.8 }); }
        if (o.unRayo && i === 0) break;
      }
    }
    const datos = { vista: v, lineas, ojos, velas: [{ x: -o.d, y: 0, alto: o.h }], puntos: [], textos: (o.textos || []).slice(), cotas: [], rects: [] };
    // El espejo plano se apoya en el piso (y = 0): no sigue por debajo.
    if (o.tipo === 'plano') { const alto = o.alto || Math.max(2.4 * o.h, 6); datos.espejos = [{ x: 0, y: alto / 2, alto, tipo: 'plano', mira: 'izq' }]; }
    else {
      // El espejo o la lente es tan alto como haga falta para que todo rayo dibujado lo toque.
      const toques = o.rayos === false ? [] : rayosPrincipales(fv, o.d, o.h).map(r => Math.abs(r.y0));
      const alto = o.alto || Math.max(2.8 * o.h, ...toques.map(y => 2 * y + 1));
      if (espejo) datos.espejos = [{ x: 0, y: 0, alto, tipo: fv > 0 ? 'concavo' : 'convexo', mira: 'izq', curva: o.curva }];
      else datos.lentes = [{ x: 0, y: 0, alto, tipo: fv > 0 ? 'convergente' : 'divergente', tapa: o.tapa }];
    }
    // El espejo tiene un solo foco: delante si es cóncavo, detrás si es convexo. La lente tiene uno a cada lado.
    if (Number.isFinite(fv)) for (const xF of espejo ? [fv] : [fv, -fv]) {
      const x = espejo ? -xF : xF;
      // La «F» va justo debajo del foco, a unos 17 px: ahí queda el hueco entre los dos rayos que se abren desde el foco.
      // En la lente, el foco del otro lado tiene debajo los tres rayos que ya cruzaron (segunda auditoría: la «F» salía
      // tachada): en la lente convergente, su letra va arriba y a la derecha del punto, donde no pasa ninguno.
      const otroLado = !espejo && fv > 0 && x > 0 && o.rayos !== false;
      if (x > v.x0 + 0.5 && x < v.x1 - 0.5) { datos.puntos.push({ x, y: 0, r: 3.5, color: 'i' });
        datos.textos.push(otroLado ? { x: x + 6 / escala(v), y: 6 / escala(v), t: 'F', color: 'i', peso: 700, ancla: 'start' } : { x: !espejo && fv < 0 && x > 0 ? x - 7 / escala(v) : x, y: (!espejo && fv < 0 && x > 0 ? -27 : -17) / escala(v), t: 'F', color: 'i', peso: 700 }); }
    }
    if (im && !o.oculta) {
      const xi = X(im.di), hi = im.m * o.h;
      if (xi > v.x0 + 0.5 && xi < v.x1 - 0.5 && hi > v.y0 + 0.3 && hi < v.y1 - 0.3) datos.velas.push({ x: xi, y: 0, alto: hi, imagen: true, real: im.di > 0, tenue: o.tenue });
      else datos.textos.push({ x: (v.x0 + v.x1) / 2, y: v.y0 + 1.2 * (v.y1 - v.y0) / 24, t: 'la imagen queda fuera del dibujo' });
    }
    if (im && o.pantalla && im.di > 0) datos.rects.push({ x: X(im.di) + 0.6, y: 0, w: 0.8, h: Math.min(v.y1 - v.y0 - 1, 2.8 * o.h), relleno: 'card', grosor: 1.6 });
    // Las cotas van debajo de todo lo dibujado (rayos, imagen y espejo o lente), una debajo de la otra.
    const k = escala(v);
    let fondo = Math.min(0, ...lineas.flatMap(l => l.puntos.map(p => p[1])), ...datos.velas.map(x => Math.min(0, x.alto)), ...(datos.espejos || datos.lentes).map(e => e.y - e.alto / 2));
    if (o.tipo === 'plano') fondo = 0;
    const baja = Math.max(fondo - 9 / k, v.y0 + 48 / k), bajaI = baja - 24 / k;
    for (const k of o.cotas || []) {
      // Una medida corta (menos de 90 px) apoya su rótulo en el extremo de afuera, para que no pise el espejo o la lente.
      const pl = o.tipo === 'plano' || o.d * escala(v) < 90;
      if (k === 'o') datos.cotas.push({ de: [-o.d, baja], a: [0, baja], texto: o.rotO || `d_{o} = ${f(o.d, 1)} cm`, color: 'o', lado: -1, ancla: pl ? 'end' : undefined });
      if (k === 'i' && im) datos.cotas.push({ de: [0, bajaI], a: [X(im.di), bajaI], texto: o.rotI || `d_{i} = ${f(im.di, 1)} cm`, color: 'f', lado: -1, ancla: pl ? 'start' : undefined });
    }
    // La pregunta de un ejemplo (lector en frío, 23 dic): una flecha punteada corta que sale del espejo o la lente hacia
    // el lado donde se mide dᵢ, con su rótulo. Su largo es fijo (40 px): no dice dónde cae la imagen.
    if (o.preg) datos.flechas = [{ de: [0, 1.2 * o.h], ang: espejo ? 180 : 0, px: 40, color: 'f', punteada: true, texto: o.preg }];
    datos.alt = o.alt;
    return FIG(datos);
  }

  // =====================================================================================================================
  // Idea 3: espejo plano. Una vela delante de un espejo plano; Martina frente al espejo del ropero. La imagen queda
  // detrás, a la misma distancia (en la convención de la idea 4, dᵢ = −dₒ; aquí se dice con palabras). Se reserva: qué
  // parte del cuerpo se ve al retroceder (Predice; S7, 70 %; EP-MAS y EP-MENOS, hipótesis).
  // =====================================================================================================================
  const V3 = { x0: -16, x1: 16, y0: -5, y1: 12 };
  const H3 = 6;
  const juegoPlano = val => banco({ tipo: 'plano', d: val.d, h: H3, vista: V3, alto: 11, cotas: ['o', 'i'], rotO: `d_{o} = ${f(val.d)} cm`, rotI: `${f(val.d)} cm detrás`,
    textos: [{ x: Math.min(13.2, Math.max(3, val.d)), y: H3 + 1.4, t: 'imagen' }],
    alt: `Una vela a ${f(val.d)} cm de un espejo plano; su imagen, punteada, queda ${f(val.d)} cm detrás del espejo, derecha y del mismo alto.` });
  // Martina (1,60 m; ojos a 0,93 de su altura) frente a un espejo colgado entre 120 cm y 175 cm del piso. Ve un punto de
  // su cuerpo por la mitad de la altura entre ese punto y sus ojos: desde 2 · 120 − ojos hasta la cabeza, a cualquier D.
  const ALTO_M = 160, OJOS = 0.93 * ALTO_M, E_ABAJO = 120, E_ARRIBA = 175, VE_DESDE = 2 * E_ABAJO - OJOS;
  const V_ROPERO = { x0: -250, x1: 30, y0: -12, y1: 215 };
  function ropero(D, o = {}) {
    const lineas = [{ puntos: [[V_ROPERO.x0 + 1, 0], [V_ROPERO.x1 - 1, 0]], grosor: 1.2, op: 0.6 }];
    const ojo = [-D, OJOS];
    // La luz va de un punto del cuerpo al espejo y del espejo al ojo: la cintura rebota en el borde de abajo, y la
    // coronilla, a medio camino entre su altura y la de los ojos.
    if (o.rayos !== false) {
      const cima = (ALTO_M + OJOS) / 2;
      lineas.push({ puntos: [[-D + 6, VE_DESDE], [0, E_ABAJO], ojo], grosor: 1.4, op: 0.8, puntas: [0.3, 0.8] });
      lineas.push({ puntos: [[-D + 4, ALTO_M], [0, cima], ojo], grosor: 1.4, op: 0.8, puntas: [0.3, 0.8] });
    }
    const d = { vista: V_ROPERO, lineas, personas: [{ x: -D, y: 0, alto: ALTO_M, mira: 'der' }],
      espejos: [{ x: 0, y: (E_ABAJO + E_ARRIBA) / 2, alto: E_ARRIBA - E_ABAJO, tipo: 'plano', mira: 'izq' }],
      cotas: o.marca === false ? [] : [{ de: [-D - 22, VE_DESDE], a: [-D - 22, ALTO_M], texto: o.marca || 'se ve', lado: -1 }],
      textos: o.textos || [], alt: o.alt };
    return FIG(d);
  }
  const martinaFig = revela => (revela
    ? ropero(170, { alt: 'Martina, más lejos del espejo: los rayos se inclinan menos, pero tocan el espejo en los mismos puntos y ella se ve de la cintura para arriba.' })
    : ropero(70, { textos: [{ x: -150, y: 40, t: 'retrocede dos pasos ←' }], alt: 'Martina frente al espejo del ropero: los rayos que van de sus ojos a los bordes del espejo muestran que se ve de la cintura para arriba.' }));

  // Ejemplos de la idea 3. Cuentas rehechas aparte en optica-geometrica.test.js: 30 + 30; 2 · (2 − 0,5); 1,6; virtual;
  // izquierda y derecha; 1,70/2; 1,60/2; 2 · 1; 2 · 20; 360/90 − 1; 1,60/2; solo II; 360/60 − 1; 1,5; 2 · 40.
  // Letras de nivel 3: B, E, C, A, D.
  const EJEMPLOS_PLANO = [
    { nivel: 1, titulo: 'Delante y detrás',
      enunciado: ['Una vela está a 30 cm de un espejo plano. ¿A qué distancia de la vela queda su imagen?'],
      datos: [D.plano],
      solucion: [
        { texto: 'La imagen queda 30 cm detrás del espejo, tan lejos como la vela delante.' },
        { texto: 'De la vela a su imagen hay las dos distancias:', ecuacion: ['30 + 30 = ', neg('60 cm')] },
      ],
      respuesta: [neg('60 cm')] },
    { nivel: 1, titulo: 'Te acercas al espejo',
      enunciado: ['Estás a 2 m de un espejo plano y avanzas 0,5 m hacia él. ¿A qué distancia de tu imagen quedas?'],
      datos: [D.plano],
      solucion: [
        { texto: 'Ahora estás a 2 − 0,5 = 1,5 m del espejo, y tu imagen, a 1,5 m detrás de él.' },
        { texto: 'Entre tú y tu imagen:', ecuacion: ['2 · 1,5 = ', neg('3 m')] },
      ],
      respuesta: [neg('3 m')] },
    { nivel: 1, titulo: 'El tamaño de la imagen',
      enunciado: ['Una persona de 1,6 m se para a 3 m de un espejo plano. ¿Cuánto mide su imagen?'],
      datos: [D.plano, 'Cada punto de la imagen queda frente a su punto del objeto, a la misma altura'],
      solucion: [{ texto: 'La cabeza de la imagen queda a la altura de la cabeza, y sus pies, a la de los pies. Así, sin importar la distancia, la imagen mide lo mismo que la persona.' }],
      respuesta: [neg('1,6 m')] },
    { nivel: 1, titulo: '¿Se puede proyectar?',
      enunciado: ['Pones una hoja blanca detrás de un espejo plano, donde está la imagen de una vela. ¿Aparece la imagen en la hoja?'],
      datos: [D.plano, 'Una imagen virtual no se puede recoger en una pantalla'],
      solucion: [{ texto: 'Detrás del espejo no llega luz de la vela: los rayos solo parecen venir de allí. La imagen es virtual.' }],
      respuesta: [neg('No'), ': es una imagen virtual'] },
    { nivel: 1, titulo: 'La mano que levantas',
      enunciado: ['Levantas la mano derecha frente a un espejo plano. ¿Qué mano levanta tu imagen, vista desde donde estás?'],
      datos: [D.plano, 'Cada punto de la imagen queda frente a su punto del objeto'],
      solucion: [{ texto: 'Tu mano derecha queda frente a su imagen, del mismo lado del espejo. Pero tu imagen te mira de frente: para ella, esa es su mano izquierda.' }],
      respuesta: ['Levanta la mano que tiene enfrente, que para ella es la ', neg('izquierda')] },
    { nivel: 2, titulo: 'El espejo de cuerpo entero',
      enunciado: ['Carlos mide 1,70 m. ¿Cuánto debe medir, como mínimo, un espejo de pared para que se vea entero?'],
      datos: [D.mitad],
      solucion: [
        { texto: 'Los pies se ven a la mitad entre los pies y los ojos; la coronilla, a la mitad entre los ojos y la coronilla. Entre esas dos marcas va la mitad de la altura, a cualquier distancia:', ecuacion: [frac('1,70', '2'), ' = ', neg('0,85 m')] },
      ],
      respuesta: [neg('0,85 m')] },
    { nivel: 2, titulo: 'El borde de abajo del espejo',
      enunciado: ['Los ojos de Lucía están a 1,60 m del piso. ¿A qué altura debe estar el borde de abajo de un espejo de pared para que ella vea sus pies?'],
      datos: ['Cada punto del cuerpo se ve en el espejo a la mitad de la altura entre ese punto y los ojos'],
      solucion: [{ texto: 'Los pies están en el piso, a 0 m. El borde va a la mitad entre el piso y los ojos:', ecuacion: [frac('0 + 1,60', '2'), ' = ', neg('0,80 m')] }],
      respuesta: [neg('0,80 m'), ' del piso'] },
    { nivel: 2, titulo: 'Tu imagen viene hacia ti',
      enunciado: ['Caminas hacia un espejo plano a 1 m/s. ¿Con qué rapidez se acerca tu imagen a ti?'],
      datos: [D.plano],
      solucion: [
        { texto: 'Cada segundo te acercas 1 m al espejo, y tu imagen se acerca otro metro desde el otro lado.' },
        { texto: 'Entre los dos se acercan:', ecuacion: ['1 + 1 = ', neg('2 m/s')] },
      ],
      respuesta: [neg('2 m/s')] },
    { nivel: 2, titulo: 'El espejo se aleja',
      enunciado: ['Una vela está quieta delante de un espejo plano. El espejo se aleja 20 cm de la vela. ¿Cuánto se aleja la imagen de la vela?'],
      datos: [D.plano],
      solucion: [
        { texto: 'La distancia de la vela al espejo crece 20 cm, y la imagen sigue tan lejos detrás como la vela delante.' },
        { texto: 'Crecen las dos distancias:', ecuacion: ['2 · 20 = ', neg('40 cm')] },
      ],
      respuesta: [neg('40 cm')] },
    { nivel: 2, titulo: 'Dos espejos en ángulo recto',
      enunciado: ['Dos espejos planos forman un ángulo de 90°, y una vela está entre ellos. ¿Cuántas imágenes de la vela se ven?'],
      datos: ['Dos espejos en ángulo θ dan N = 360°/θ − 1 imágenes, si 360°/θ es un número par'],
      solucion: [{ texto: 'Con 90°:', ecuacion: ['N = ', frac('360°', '90°'), ' − 1 = ', neg('3')] }],
      respuesta: [neg('3 imágenes')] },
    { nivel: 3, titulo: 'Rosa quiere verse entera',
      enunciado: ['Rosa mide 1,60 m y quiere verse entera en un espejo colgado en la pared. ¿Qué altura mínima debe tener el espejo?'],
      alternativas: ['1,60 m', '0,80 m', '0,40 m', 'Depende de la distancia', '3,20 m'],
      datos: [D.mitad],
      solucion: [
        { texto: 'Los pies se ven a la mitad entre los pies y los ojos; la coronilla, a la mitad entre los ojos y la coronilla. Entre las dos marcas va la mitad de su altura:', ecuacion: [frac('1,60', '2'), ' = ', neg('0,80 m')] },
        { texto: '1,60 m es su altura entera; 0,40 m es la cuarta parte; 3,20 m, el doble. «Depende de la distancia» falla porque alejarse no cambia la parte que cabe en el espejo.' },
      ],
      respuesta: [neg('B'), ', 0,80 m'] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre el espejo plano',
      enunciado: ['I. La imagen de un espejo plano es real. II. La imagen queda detrás del espejo, a la misma distancia que el objeto delante. III. Si te alejas del espejo, ves una parte mayor de tu cuerpo. ¿Cuáles son verdaderas?'],
      alternativas: ['I y II', 'II y III', 'Las tres', 'Solo I', 'Solo II'],
      datos: [D.plano, D.mitad],
      solucion: [
        { texto: 'I es falsa: ninguna luz pasa por detrás del espejo, así que la imagen es virtual. II es verdadera. III es falsa: la parte que se ve no depende de la distancia.' },
        { texto: '«I y II», «Las tres» y «Solo I» aceptan I; «II y III» acepta III.' },
      ],
      respuesta: [neg('E'), ', solo II'] },
    { nivel: 3, titulo: 'Dos espejos a 60°',
      enunciado: ['Dos espejos planos forman 60° y una vela está entre ellos. ¿Cuántas imágenes de la vela se ven?'],
      alternativas: ['6', '4', '5', '3', '7'],
      datos: ['Dos espejos en ángulo θ dan N = 360°/θ − 1 imágenes, si 360°/θ es un número par'],
      solucion: [
        { texto: 'Con 60°:', ecuacion: ['N = ', frac('360°', '60°'), ' − 1 = ', neg('5')] },
        { texto: '6 cuenta también la vela; 4 resta dos; 3 son las de 90° y 7, las de 45°.' },
      ],
      respuesta: [neg('C'), ', 5 imágenes'] },
    { nivel: 3, titulo: 'Un niño corre hacia el espejo',
      enunciado: ['Un niño corre hacia un espejo plano a 1,5 m/s. ¿Con qué rapidez se acerca su imagen al espejo?'],
      alternativas: ['1,5 m/s', '3 m/s', '0 m/s', '0,75 m/s', '6 m/s'],
      datos: [D.plano],
      solucion: [
        { texto: 'La imagen está siempre tan lejos detrás como el niño delante: si él se acerca 1,5 m cada segundo, ella también.' },
        { texto: '3 m/s es lo que se acerca la imagen al niño, no al espejo. 0 m/s supone que la imagen está quieta; 0,75 m/s es la mitad, y 6 m/s, el cuádruple.' },
      ],
      respuesta: [neg('A'), ', 1,5 m/s'] },
    { nivel: 3, titulo: 'El espejo se acerca',
      enunciado: ['Una vela está a 50 cm de un espejo plano. El espejo se acerca 10 cm a la vela. ¿A qué distancia de la vela queda ahora su imagen?'],
      alternativas: ['100 cm', '90 cm', '60 cm', '80 cm', '40 cm'],
      datos: [D.plano],
      solucion: [
        { texto: 'Ahora la vela está a 50 − 10 = 40 cm del espejo, y su imagen, 40 cm detrás.' },
        { texto: 'De la vela a la imagen:', ecuacion: ['2 · 40 = ', neg('80 cm')] },
        { texto: '100 cm es la distancia de antes; 90 cm mueve solo la imagen; 60 cm suma 50 y 10; 40 cm es la distancia al espejo.' },
      ],
      respuesta: [neg('D'), ', 80 cm'] },
  ];

  // Así se resuelve y Ahora tú: la distancia a la imagen cuando la persona se mueve; el espejo mínimo (H/2); la rapidez
  // de la imagen. Listas distintas para «Así se resuelve» y «Ahora tú».
  const PL_DIST_RES = [{ x: 3, y: 1, va: 1 }, { x: 2.5, y: 0.5, va: -1 }];
  const PL_DIST_AT = [{ x: 4, y: 1.5, va: 1 }, { x: 5, y: 0.8, va: 1 }, { x: 1.8, y: 0.6, va: -1 }, { x: 3.5, y: 2, va: 1 }, { x: 2, y: 1.2, va: -1 }];
  const PL_ALTO_RES = [1.8, 1.5], PL_ALTO_AT = [1.6, 1.7, 1.64, 1.76, 1.2];
  const PL_RAP_RES = [1, 0.8], PL_RAP_AT = [1.2, 0.5, 1.5, 2, 0.9];
  function casoPlano(tipo, r, resuelto) {
    if (tipo === 0) { const q = r.de(resuelto ? PL_DIST_RES : PL_DIST_AT), x2 = q.x - q.va * q.y; return Object.assign({ tipo, x2, bien: 2 * x2 }, q); }
    if (tipo === 1) { const H = r.de(resuelto ? PL_ALTO_RES : PL_ALTO_AT); return { tipo, H, lejos: r.de([1, 2, 3]), bien: H / 2 }; }
    const v = r.de(resuelto ? PL_RAP_RES : PL_RAP_AT);
    return { tipo, v, bien: 2 * v };
  }
  const enunPlano = q => (q.tipo === 0 ? [`Estás a ${f(q.x)} m de un espejo plano y ${q.va > 0 ? 'avanzas' : 'retrocedes'} ${f(q.y)} m. ¿A qué distancia de tu imagen quedas?`]
    : q.tipo === 1 ? [`Una persona de ${f(q.H)} m está a ${f(q.lejos)} m de un espejo de pared. ¿Qué altura mínima debe tener el espejo para que se vea entera?`]
      : [`Caminas hacia un espejo plano a ${f(q.v)} m/s. ¿Con qué rapidez se acerca tu imagen a ti?`]);
  const datosPlano = q => (q.tipo === 1 ? [D.mitad] : [D.plano]);

  const planoIdea = {
    id: 'espejo-plano',
    titulo: 'Espejo plano',
    pregunta: '¿Dónde está la imagen que ves en un espejo plano, y qué tamaño tiene?',
    temas: ['Espejos planos'],
    pieza: 'fis-optica',
    aprendizaje: 'La imagen está tan detrás del espejo como el objeto delante; es derecha, virtual y del mismo tamaño.',
    actividad: 'Mover una vela frente a un espejo plano y medir dónde queda su imagen.',
    lee: {
      tarjetas: [
        { titulo: 'Cómo ves en un espejo', texto: ['La luz de la vela rebota en el espejo y llega a tu ojo. Tu ojo no sabe que la luz rebotó: sigue los rayos en línea recta hacia atrás y ve la vela detrás del espejo.'],
          dibujo: banco({ tipo: 'plano', d: 8, h: H3, vista: V3, alto: 11, textos: [{ x: 8, y: H3 + 1.4, t: 'imagen' }], alt: 'Una vela delante de un espejo plano; los rayos que rebotan, prolongados hacia atrás, llegan a la imagen punteada detrás del espejo.' }) },
        { titulo: 'Una imagen que no se toca', texto: ['Detrás del espejo no llega luz de la vela: solo parece que los rayos salen de allí. Una imagen así se llama imagen virtual, y no se puede recoger en una pantalla.'] },
      ],
    },
    ejemplos: EJEMPLOS_PLANO,
    juega: {
      pieza: 'fis-optica',
      consigna: 'Una vela está delante de un espejo plano. Tú la acercas o la alejas del espejo, y miras su imagen.',
      mision: {
        texto: 'Deja la vela a 16 cm de su propia imagen.',
        logrado: val => val.d === 8,
        bien: 'Listo: la imagen queda tan lejos detrás del espejo como la vela delante.',
        pista: 'Cuando la vela se aleja del espejo, su imagen también se aleja.',
      },
      voz: 'Cuando acercas la vela, ¿qué hace su imagen?',
      leyenda: [
        { s: DO, t: 'distancia de la vela al espejo' },
        { s: pF('detrás'), t: 'distancia de la imagen al espejo' },
      ],
      controles: [
        { id: 'd', etiqueta: 'Distancia de la vela al espejo', color: 'c-o', min: 2, max: 14, paso: 1, inicio: 4, unidad: 'cm', decimales: 0 },
      ],
      dibujo: val => juegoPlano(val),
      lectura: val => [`De la vela a su imagen: 2 · ${f(val.d)} = ${f(2 * val.d)} cm`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Martina, frente al espejo del ropero, se ve desde la cintura hasta la cabeza. Retrocede dos pasos y vuelve a mirarse. ¿Qué parte de su cuerpo ve ahora?',
      datos: ['El espejo no se mueve y Martina mira su propio reflejo'],
      opciones: [
        { id: 'c', texto: 'La misma: desde la cintura hasta la cabeza', correcta: true },
        { id: 'entera', texto: 'Se ve entera, de los pies a la cabeza', error: 'S7',
          siFuera: 'Es cierto que al alejarse su imagen se ve más pequeña. Pero el espejo también se ve más pequeño, en la misma medida: la parte del cuerpo que cabe no cambia.' },
        { id: 'rodillas', texto: 'Un poco más: desde las rodillas', error: 'EP-MAS',
          siFuera: 'Es cierto que algo cambia al retroceder: los rayos se inclinan menos. Pero siguen tocando el espejo en sus mismos bordes, y muestran los mismos puntos del cuerpo.' },
        { id: 'pecho', texto: 'Menos: solo desde el pecho', error: 'EP-MENOS',
          siFuera: 'Es cierto que de lejos todo se ve más chico. Pero lo que cabe en el espejo depende de la altura del espejo y de sus ojos, no de la distancia.' },
      ],
      dibujo: martinaFig(false),
      revelar: martinaFig(true),
      coincide: 'Coincide: al retroceder, Martina sigue viéndose de la cintura para arriba.',
    },
    mira: {
      haz: ['Prolonga los rayos', 'Pon a Martina al espejo', 'Hazla retroceder'],
      pieza: 'fis-optica',
      datos: { pasos: [
        banco({ tipo: 'plano', d: 8, h: H3, vista: V3, alto: 11, oculta: true, alt: 'Dos rayos salen de la punta de la llama y rebotan en el espejo con el mismo ángulo con que llegan.' }).datos,
        banco({ tipo: 'plano', d: 8, h: H3, vista: V3, alto: 11, cotas: ['o', 'i'], rotO: 'd_{o} = 8 cm', rotI: '8 cm detrás', textos: [{ x: 8, y: H3 + 1.4, t: 'imagen' }], alt: 'Los rayos prolongados hacia atrás se juntan 8 cm detrás del espejo: allí está la imagen, derecha y del mismo alto.' }).datos,
        ropero(70, { alt: 'Martina cerca del espejo: se ve de la cintura para arriba.' }).datos,
        ropero(170, { alt: 'Martina lejos del espejo: se sigue viendo de la cintura para arriba.' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Cada rayo de la punta de la llama rebota con el mismo ángulo con que llega al espejo.' },
        { estado: { paso: 1 }, texto: 'Prolongados hacia atrás, los rayos se juntan detrás del espejo, a la misma distancia que la vela delante. Allí está la imagen: derecha, del mismo alto y virtual.' },
        { estado: { paso: 2 }, texto: 'Martina ve cada punto de su cuerpo en el espejo a la mitad de la altura entre ese punto y sus ojos. El borde de abajo, a 120 cm, le muestra su cintura.', ecuacion: [`2 · 120 − ${f(OJOS, 1)} = ${f(VE_DESDE, 1)} cm`] },
        { estado: { paso: 3 }, texto: 'Si retrocede, los rayos se inclinan menos, pero esa mitad de altura no cambia: ve la misma parte de su cuerpo. Para verse entera necesita un espejo de la mitad de su altura.' },
      ],
    },
    regla: {
      texto: 'La imagen de un espejo plano está detrás de él, a la misma distancia que el objeto delante. Es derecha, virtual y del mismo tamaño que el objeto. Para verse de pies a cabeza basta un espejo de la mitad de la altura de la persona, a cualquier distancia.',
      ecuacion: ['distancia de la imagen = ', DO, SEP, 'espejo mínimo = ', frac('H', '2')],
      condicion: 'el espejo es plano y el objeto está delante de su cara que refleja.',
      voz: 'Igual de lejos, igual de alto, y del otro lado.',
      dibujo: banco({ tipo: 'plano', d: 8, h: H3, vista: V3, alto: 11, cotas: ['o', 'i'], rotO: 'd_{o} = 8 cm', rotI: '8 cm detrás', textos: [{ x: 8, y: H3 + 1.4, t: 'imagen' }], alt: 'La vela a 8 cm del espejo y su imagen 8 cm detrás, derecha y del mismo alto.' }),
    },
    mundo: {
      hecho: 'El fantasma de Pepper era una imagen en un vidrio',
      parrafos: [
        'En 1862, en un teatro de Londres, el público vio aparecer un fantasma transparente que caminaba junto a los actores. El truco era un vidrio grande e inclinado, puesto entre el escenario y la sala, que nadie notaba.',
        'Un actor escondido debajo del escenario, muy iluminado, se reflejaba en ese vidrio como en un espejo plano. Su imagen se veía detrás del vidrio, sobre el escenario, y parecía moverse entre los demás actores.',
      ],
      pregunta: {
        texto: 'Si el actor escondido se acercaba 1 m al vidrio, ¿qué hacía el fantasma?',
        opciones: [
          { id: 'c', texto: 'También se acercaba 1 m al vidrio, desde el otro lado', correcta: true },
          { id: 'aleja', texto: 'Se alejaba 1 m del vidrio', error: 'EP-ALEJA',
            siFuera: 'Es cierto que el fantasma estaba del otro lado del vidrio. Pero la imagen queda tan lejos detrás como el objeto delante: si uno se acerca, la otra también.' },
          { id: 'quieto', texto: 'Se quedaba quieto en su lugar', error: 'EP-FIJA',
            siFuera: 'Es cierto que el vidrio no se movía. Pero la imagen sigue al actor: cada paso de él es un paso del fantasma.' },
        ],
        porque: 'En un espejo plano, la imagen está siempre tan lejos detrás del espejo como el objeto delante. Cada centímetro que el actor se acercaba, el fantasma también se acercaba.',
      },
      fuente: 'J. H. Pepper, The True History of the Ghost (1890), en archive.org: Royal Polytechnic, Londres, Navidad de 1862.',
    },
    resuelve: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm + 900), q = casoPlano(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: enunPlano(q), datos: datosPlano(q),
            pasos: [
              { tipo: 'pide', texto: 'Piden la distancia entre tú y tu imagen al final.' },
              { tipo: 'datos', texto: `Al principio, ${f(q.x)} m al espejo; ${q.va > 0 ? 'te acercas' : 'te alejas'} ${f(q.y)} m.` },
              { tipo: 'regla', texto: 'Tu imagen está siempre tan lejos detrás del espejo como tú delante: entre los dos hay el doble de tu distancia al espejo.' },
              { tipo: 'cuentas', texto: 'Primero tu nueva distancia al espejo, después el doble:', ecuacion: [`${f(q.x)} ${q.va > 0 ? '−' : '+'} ${f(q.y)} = ${f(q.x2)} m`, SEP, `2 · ${f(q.x2)} = `, neg(`${f(q.bien)} m`)] },
              { tipo: 'sentido', texto: q.va > 0 ? 'Más cerca del espejo, más cerca de la imagen: la distancia bajó el doble de lo que avanzaste.' : 'Al retroceder, la imagen también retrocede: la distancia subió el doble.' },
            ],
            respuesta: [neg(`${f(q.bien)} m`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: enunPlano(q), datos: datosPlano(q),
            pasos: [
              { tipo: 'pide', texto: 'Piden la altura mínima del espejo.' },
              { tipo: 'datos', texto: `La persona mide ${f(q.H)} m. La distancia al espejo, ${f(q.lejos)} m, no hace falta.` },
              { tipo: 'regla', texto: 'Cada punto del cuerpo se ve en el espejo a la mitad de la altura entre ese punto y los ojos: el espejo necesita la mitad de la altura de la persona.', ecuacion: ['espejo mínimo = ', frac('H', '2')] },
              { tipo: 'cuentas', texto: 'La mitad de la altura:', ecuacion: [frac(f(q.H), '2'), ' = ', neg(`${f(q.bien)} m`)] },
              { tipo: 'sentido', texto: 'A cualquier distancia sirve el mismo espejo: alejarse no muestra más cuerpo.' },
            ],
            respuesta: [neg(`${f(q.bien)} m`)],
          };
        }
        return {
          enunciado: enunPlano(q), datos: datosPlano(q),
          pasos: [
            { tipo: 'pide', texto: 'Piden con qué rapidez se acerca la imagen a ti.' },
            { tipo: 'datos', texto: `Te acercas al espejo a ${f(q.v)} m/s.` },
            { tipo: 'regla', texto: 'La imagen está siempre tan lejos detrás como tú delante: si te acercas al espejo, ella se acerca igual desde el otro lado.' },
            { tipo: 'cuentas', texto: 'Se suman las dos rapideces hacia el espejo:', ecuacion: [`${f(q.v)} + ${f(q.v)} = `, neg(`${f(q.bien)} m/s`)] },
            { tipo: 'sentido', texto: `Respecto del espejo, la imagen va a ${f(q.v)} m/s; respecto de ti, al doble.` },
          ],
          respuesta: [neg(`${f(q.bien)} m/s`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm), q = casoPlano((sm + 1) % 3, r, false), m = x => `${f(x, 2)} m`, ms = x => `${f(x, 2)} m/s`;
        if (q.tipo === 0) {
          return { pregunta: enunPlano(q), datos: datosPlano(q),
            opciones: opciones(q.bien, [
              { id: 'espejo', valor: q.x2, error: 'EP-ESPEJO', siFuera: t => `Hallar tu nueva distancia al espejo está bien, pero ${t} es solo hasta el espejo; la imagen está otro tanto detrás.` },
              { id: 'solo', valor: 2 * q.x - q.va * q.y, error: 'EP-SOLO', siFuera: t => `Doblar la distancia está bien, pero tu imagen también se movió ${f(q.y)} m. Si solo te mueves tú, sale ${t}.` },
              { id: 'antes', valor: 2 * q.x, error: 'EP-ANTES', siFuera: t => `Doblar la distancia al espejo está bien, pero la de después de moverte. Con la de antes sale ${t}.` },
            ], m),
            solucion: { texto: 'Nueva distancia al espejo, y después el doble:', ecuacion: [`2 · (${f(q.x)} ${q.va > 0 ? '−' : '+'} ${f(q.y)}) = `, neg(m(q.bien))] } };
        }
        if (q.tipo === 1) {
          return { pregunta: enunPlano(q), datos: datosPlano(q),
            opciones: opciones(q.bien, [
              { id: 'entero', valor: q.H, error: 'EP-ENTERO', siFuera: t => `Es cierto que la imagen mide ${t}, como la persona. Pero el espejo está a medio camino de la imagen y basta con la mitad.` },
              { id: 'cuarto', valor: q.H / 4, error: 'EP-CUARTO', siFuera: t => `Partir la altura está bien, pero en dos, no en cuatro: ${t} no deja ver los pies y la cabeza a la vez.` },
              { id: 'doble', valor: 2 * q.H, error: 'EP-DOBLE', siFuera: t => `Es cierto que entre la persona y su imagen hay el doble de distancia. Pero eso no dobla la altura del espejo: ${t} sobra.` },
            ], m),
            solucion: { texto: 'Pies y coronilla se ven a la mitad entre cada uno y los ojos: el espejo mide la mitad de la altura, a cualquier distancia:', ecuacion: [frac(f(q.H), '2'), ' = ', neg(m(q.bien))] } };
        }
        return { pregunta: enunPlano(q), datos: datosPlano(q),
          opciones: opciones(q.bien, [
            { id: 'igual', valor: q.v, error: 'EP-RAPIDEZ', siFuera: t => `Es cierto que la imagen se mueve a ${t}, pero respecto del espejo. Respecto de ti se suman las dos rapideces.` },
            { id: 'mitad', valor: q.v / 2, error: 'EP-MITAD', siFuera: t => `Comparar las dos rapideces está bien, pero la imagen no va más lenta que tú: ${t} es la mitad.` },
            { id: 'quieta', texto: '0 m/s', error: 'EP-FIJA', siFuera: 'Es cierto que el espejo está quieto. Pero la imagen no: sigue tus pasos desde el otro lado.' },
          ], ms),
          solucion: { texto: 'Tú y tu imagen se acercan al espejo a la misma rapidez:', ecuacion: [`${f(q.v)} + ${f(q.v)} = `, neg(ms(q.bien))] } };
      },
    },
  };

  // =====================================================================================================================
  // Idea 4: espejos esféricos. Una vela delante de un espejo cóncavo de maquillaje, de f = 10 cm. La imagen sale de
  // `imagen` (1/f = 1/dₒ + 1/dᵢ). El juego no baja de 14 cm. Se reserva: qué pasa con la imagen si se cambia el espejo
  // por otro más curvo, de f = 5 cm, con la vela quieta (Predice; EC-CRECE, EC-VIRTUAL y EC-SOLODO, hipótesis).
  // =====================================================================================================================
  const F4 = 10, H4 = 5;
  const V4 = { x0: -44, x1: 6, y0: -25, y1: 7 };
  const V4B = { x0: -26, x1: 22, y0: -15, y1: 16 };
  const juegoEspejo = val => banco({ tipo: 'espejo', fv: F4, d: val.d, h: H4, vista: V4, cotas: ['o', 'i'],
    alt: (() => { const g = imagen(F4, val.d); return `Una vela a ${f(val.d)} cm de un espejo cóncavo de f = 10 cm; su imagen queda a ${f(g.di, 1)} cm, delante del espejo, invertida y ${-g.m > 1 ? 'más grande' : -g.m < 1 ? 'más pequeña' : 'del mismo alto'}.`; })() });
  const lecturaImagen = (fv, d) => { const g = imagen(fv, d); return [DI, ` = 1 / (1/${f(fv)} − 1/${f(d)}) ${exacto(g.di, 1) ? '=' : '≈'} ${f(g.di, 1)} cm`]; };
  // La Predice: la vela quieta a 20 cm (imagen del mismo tamaño, la misión) y otro espejo más curvo, de f = 5 cm. La mesa
  // 3D del laboratorio muestra como caso propio la vela dentro del foco (Espejo de aumento), así que la Predice no la usa.
  const V4C = { x0: -26, x1: 6, y0: -13, y1: 12 };
  const curvoFig = revela => banco({ tipo: 'espejo', fv: revela ? 5 : F4, d: 20, h: H4, vista: V4C, curva: revela ? 1.4 : 0.6, cotas: revela ? ['o', 'i'] : ['o'],
    // Antes de responder, el dibujo es el caso de antes, marcado como tal y con la imagen tenue (auditoría, 23 dic): no
    // se lee como «la imagen no cambia». La del espejo nuevo se ve recién al revelar.
    rotO: 'd_{o} = 20 cm', oculta: false, tenue: !revela,
    textos: revela ? [{ x: -25, y: 10.6, t: 'ahora: f = 5 cm', ancla: 'start', peso: 700 }] : [{ x: -25, y: 10.6, t: 'antes: f = 10 cm', ancla: 'start' }, { x: -25, y: 8.6, t: 'ahora: f = 5 cm → ¿imagen?', ancla: 'start', peso: 700 }],
    alt: revela ? 'Con el espejo más curvo, de f = 5 cm, los rayos se cruzan a unos 6,7 cm del espejo: la imagen real queda más cerca y mide un tercio de la vela.'
      : 'La vela a 20 cm de un espejo cóncavo de f = 10 cm: su imagen real, invertida y del mismo alto, queda también a 20 cm.' });

  // Ejemplos de la idea 4. Cuentas rehechas aparte en optica-geometrica.test.js (con imagen y con el motor de
  // plantillas/optica-espejo-esferico): 30/2; −40/2; (10, 30) → 15; −15/30; (12, 24) → 24; (20, 10) → −20; (−30, 60) →
  // −20; (10, 15) → 30 y m = −2; (12, 36 imagen) → 18; (40, 10) → 8. Nivel 3: (20, 30) → 60; (−10, 15) → −6; dentro del
  // foco; m = −3 con f = 15 → 20; (−0,6 m, 3 m) → −0,5 m. Letras de nivel 3: E, C, D, B, A.
  const EJEMPLOS_ESPEJO = [
    { nivel: 1, titulo: 'La distancia focal',
      enunciado: ['Un espejo cóncavo sale de una esfera de radio R = 30 cm. ¿Cuál es su distancia focal?'],
      datos: [D.fR, D.signosE],
      solucion: [{ texto: 'La distancia focal es la mitad del radio, y en un cóncavo es positiva:', ecuacion: [FF, ' = ', frac('30', '2'), ' = ', pI('15 cm')] }],
      respuesta: [FF, ' = ', pI('15 cm')] },
    { nivel: 1, titulo: 'El signo de un convexo',
      enunciado: ['Un espejo convexo tiene radio de curvatura R = 40 cm. ¿Cuál es su distancia focal, con su signo?'],
      datos: [D.fR, D.signosE],
      solucion: [{ texto: 'La mitad del radio es 20 cm, y en un convexo f es negativa:', ecuacion: [FF, ' = −', frac('40', '2'), ' = ', pI('−20 cm')] }],
      respuesta: [FF, ' = ', pI('−20 cm')] },
    { nivel: 1, titulo: 'Dónde queda la imagen',
      figura: banco({ tipo: 'espejo', fv: 10, d: 30, h: 4, vista: { x0: -34, x1: 6, y0: -12, y1: 14 }, oculta: true, rayos: false, cotas: ['o'], rotO: 'd_{o} = 30 cm', preg: 'd_{i} = ?',
        alt: 'Una vela a 30 cm de un espejo cóncavo con su foco a 10 cm; falta ubicar la imagen.' }),
      enunciado: ['Una vela está a 30 cm de un espejo cóncavo de ', FF, ' = 10 cm. ¿A qué distancia del espejo queda su imagen?'],
      datos: [D.ecu, D.real],
      solucion: [
        { texto: 'Se despeja 1/dᵢ:', ecuacion: [frac('1', DI), ' = ', frac('1', '10'), ' − ', frac('1', '30'), ' = ', frac('2', '30')] },
        { texto: 'Se invierte:', ecuacion: [DI, ' = ', pF('15 cm'), ': positiva, imagen real delante del espejo'] },
      ],
      respuesta: [DI, ' = ', pF('15 cm'), ', real'] },
    { nivel: 1, titulo: 'El aumento',
      enunciado: ['Una vela está a 30 cm de un espejo cóncavo y su imagen queda a ', DI, ' = 15 cm. ¿Cuál es el aumento?'],
      datos: [D.m],
      solucion: [{ texto: 'El aumento compara las distancias:', ecuacion: ['m = −', frac('15', '30'), ' = ', neg('−0,5')] }, { texto: 'Negativo: invertida. Vale la mitad: la imagen mide la mitad de la vela.' }],
      respuesta: ['m = ', neg('−0,5'), ': invertida y de la mitad'] },
    { nivel: 1, titulo: 'En el centro de curvatura',
      enunciado: ['Un espejo cóncavo tiene R = 24 cm. Una vela se pone justo a 24 cm del espejo. ¿Dónde queda su imagen?'],
      datos: [D.fR, D.ecu],
      solucion: [
        { texto: 'La distancia focal es 12 cm:', ecuacion: [frac('1', DI), ' = ', frac('1', '12'), ' − ', frac('1', '24'), ' = ', frac('1', '24')] },
        { texto: ['Así que ', DI, ' = 24 cm: la imagen queda en el mismo lugar que la vela, invertida y del mismo tamaño.'] },
      ],
      respuesta: [DI, ' = ', pF('24 cm')] },
    { nivel: 2, titulo: 'Un espejo de maquillaje',
      enunciado: ['Un espejo de maquillaje es cóncavo, con ', FF, ' = 20 cm. Una cara está a 10 cm de él. ¿Dónde queda su imagen y cuál es el aumento?'],
      datos: [D.ecu, D.real, D.m],
      solucion: [
        { texto: 'La cara está dentro del foco:', ecuacion: [frac('1', DI), ' = ', frac('1', '20'), ' − ', frac('1', '10'), ' = −', frac('1', '20'), '  →  ', DI, ' = −20 cm'] },
        { texto: 'Negativa: imagen virtual, detrás del espejo.', ecuacion: ['m = −', frac('−20', '10'), ' = ', neg('2')] },
      ],
      respuesta: [DI, ' = ', pF('−20 cm'), ', m = ', neg('2'), ': virtual, derecha y el doble'] },
    { nivel: 2, titulo: 'El espejo de una tienda',
      enunciado: ['El espejo convexo de una tienda tiene R = 60 cm. Un cliente está a 60 cm de él. ¿Dónde queda su imagen?'],
      datos: [D.fR, D.signosE, D.ecu],
      solucion: [
        { texto: 'Convexo: f = −30 cm.', ecuacion: [frac('1', DI), ' = −', frac('1', '30'), ' − ', frac('1', '60'), ' = −', frac('3', '60')] },
        { texto: 'Se invierte:', ecuacion: [DI, ' = ', pF('−20 cm'), ': virtual, detrás del espejo'] },
      ],
      respuesta: [DI, ' = ', pF('−20 cm')] },
    { nivel: 2, titulo: 'La altura de la imagen',
      enunciado: ['Una vela de 3 cm está a 15 cm de un espejo cóncavo de ', FF, ' = 10 cm. ¿Cuánto mide su imagen?'],
      datos: [D.ecu, D.m],
      solucion: [
        { texto: 'Primero la imagen:', ecuacion: [frac('1', DI), ' = ', frac('1', '10'), ' − ', frac('1', '15'), ' = ', frac('1', '30'), '  →  ', DI, ' = 30 cm'] },
        { texto: 'El aumento y la altura:', ecuacion: ['m = −', frac('30', '15'), ' = −2', SEP, HI, ' = −2 · 3 = ', neg('−6 cm')] },
      ],
      respuesta: [HI, ' = ', neg('−6 cm'), ': 6 cm, invertida'] },
    { nivel: 2, titulo: 'Dónde poner la vela',
      enunciado: ['Con un espejo cóncavo de ', FF, ' = 12 cm se quiere una imagen real a 36 cm del espejo. ¿A qué distancia hay que poner la vela?'],
      datos: [D.ecu],
      solucion: [{ texto: 'Ahora se despeja 1/dₒ:', ecuacion: [frac('1', DO), ' = ', frac('1', '12'), ' − ', frac('1', '36'), ' = ', frac('2', '36'), '  →  ', DO, ' = ', pO('18 cm')] }],
      respuesta: [DO, ' = ', pO('18 cm')] },
    { nivel: 2, titulo: 'El foco con dos distancias',
      enunciado: ['Una vela a 40 cm de un espejo cóncavo da una imagen real a 10 cm de él. ¿Cuál es el radio de curvatura del espejo?'],
      datos: [D.ecu, D.fR],
      solucion: [
        { texto: 'Primero la distancia focal:', ecuacion: [frac('1', FF), ' = ', frac('1', '40'), ' + ', frac('1', '10'), ' = ', frac('5', '40'), '  →  ', FF, ' = 8 cm'] },
        { texto: 'El radio es el doble:', ecuacion: ['R = 2 · 8 = ', neg('16 cm')] },
      ],
      respuesta: ['R = ', neg('16 cm')] },
    { nivel: 3, titulo: 'El radio no es el foco',
      enunciado: ['Un espejo cóncavo tiene radio de curvatura 40 cm. Una vela está a 30 cm de él. ¿A qué distancia del espejo queda su imagen?'],
      alternativas: ['12 cm', '−120 cm', '−12 cm', '30 cm', '60 cm'],
      datos: [D.fR, D.ecu],
      solucion: [
        { texto: 'La distancia focal es la mitad del radio, 20 cm:', ecuacion: [frac('1', DI), ' = ', frac('1', '20'), ' − ', frac('1', '30'), ' = ', frac('1', '60'), '  →  ', DI, ' = ', pF('60 cm')] },
        { texto: '−120 cm usa el radio como si fuera f; 12 cm suma en vez de restar; −12 cm toma f negativa, como en un convexo; 30 cm es la distancia de la vela.' },
      ],
      respuesta: [neg('E'), ', 60 cm'] },
    { nivel: 3, titulo: 'Un convexo no tiene f positiva',
      enunciado: ['Un espejo convexo tiene radio de curvatura 20 cm. Un objeto está a 15 cm de él. ¿Dónde queda su imagen?'],
      alternativas: ['30 cm', '−30 cm', '−6 cm', '6 cm', '−15 cm'],
      datos: [D.fR, D.signosE, D.ecu],
      solucion: [
        { texto: 'Convexo: f = −10 cm.', ecuacion: [frac('1', DI), ' = −', frac('1', '10'), ' − ', frac('1', '15'), ' = −', frac('5', '30'), '  →  ', DI, ' = ', pF('−6 cm')] },
        { texto: '30 cm toma f positiva; −30 cm, además, le cambia el signo; 6 cm pierde el signo; −15 cm sería un espejo plano.' },
      ],
      respuesta: [neg('C'), ', −6 cm'] },
    { nivel: 3, titulo: 'Entre el foco y el espejo',
      enunciado: ['Un objeto está entre el foco y un espejo cóncavo. I. Su imagen es real. II. Su imagen es derecha. III. Su imagen es mayor que el objeto. ¿Cuáles son verdaderas?'],
      alternativas: ['Solo I', 'I y III', 'Las tres', 'II y III', 'Solo II'],
      datos: [D.ecu, D.real, D.m],
      solucion: [
        { texto: 'Con dₒ < f, 1/dᵢ = 1/f − 1/dₒ sale negativo: la imagen es virtual, así que I es falsa. Es derecha y mayor: II y III son verdaderas.' },
        { texto: '«Solo I», «I y III» y «Las tres» la creen real; «Solo II» olvida que crece.' },
      ],
      respuesta: [neg('D'), ', II y III'] },
    { nivel: 3, titulo: 'Tres veces más grande',
      enunciado: ['Un espejo cóncavo de ', FF, ' = 15 cm da una imagen real tres veces más alta que el objeto. ¿A qué distancia del espejo está el objeto?'],
      alternativas: ['10 cm', '20 cm', '45 cm', '60 cm', '5 cm'],
      datos: [D.ecu, D.m],
      solucion: [
        { texto: ['Real y tres veces más alta: m = −3, así que ', DI, ' = 3 · ', DO, '.'], ecuacion: [frac('1', '15'), ' = ', frac('1', DO), ' + ', frac('1', ['3', DO]), ' = ', frac('4', ['3', DO])] },
        { texto: ['Se despeja ', DO, ': multiplicando en cruz, 3 · ', DO, ' = 4 · 15 = 60.'], ecuacion: [DO, ' = ', frac('60', '3'), ' = ', pO('20 cm')] },
        { texto: '10 cm da una imagen virtual tres veces mayor; 45 cm es 3f; 60 cm es la distancia de la imagen; 5 cm es f/3.' },
      ],
      respuesta: [neg('B'), ', 20 cm'] },
    { nivel: 3, titulo: 'El retrovisor del copiloto',
      enunciado: ['Un retrovisor convexo tiene R = 1,2 m. Un auto está a 3 m del espejo. ¿Dónde se ve su imagen?'],
      alternativas: ['0,5 m detrás', '0,75 m delante', 'Unos 0,86 m detrás', '3 m detrás', '0,6 m detrás'],
      datos: [D.fR, D.signosE, D.ecu],
      solucion: [
        { texto: 'Convexo: f = −0,6 m.', ecuacion: [frac('1', DI), ' = −', frac('1', '0,6'), ' − ', frac('1', '3'), ' = −2  →  ', DI, ' = ', pF('−0,5 m')] },
        { texto: '0,75 m delante toma f positiva; unos 0,86 m usa el radio como f; 3 m detrás sería un espejo plano; 0,6 m es el foco.' },
      ],
      respuesta: [neg('A'), ', 0,5 m detrás'] },
  ];

  // Así se resuelve y Ahora tú: la imagen de un cóncavo; la de un convexo dado su radio; la altura de la imagen. Listas
  // distintas para «Así se resuelve» y «Ahora tú».
  const CON_RES = [{ fv: 10, d: 15 }, { fv: 12, d: 36 }];
  const CON_AT = [{ fv: 10, d: 30 }, { fv: 12, d: 18 }, { fv: 15, d: 20 }, { fv: 8, d: 12 }, { fv: 20, d: 10 }, { fv: 15, d: 10 }, { fv: 6, d: 9 }, { fv: 20, d: 60 }];
  const VEX_RES = [{ R: 20, d: 15 }, { R: 40, d: 60 }];
  const VEX_AT = [{ R: 20, d: 10 }, { R: 20, d: 30 }, { R: 40, d: 20 }, { R: 40, d: 30 }, { R: 60, d: 60 }, { R: 60, d: 20 }, { R: 20, d: 40 }, { R: 40, d: 80 }];
  const ALT_RES = [{ fv: 10, d: 15, h: 2 }, { fv: 12, d: 18, h: 3 }];
  const ALT_AT = [{ fv: 10, d: 30, h: 4 }, { fv: 20, d: 30, h: 3 }, { fv: 12, d: 36, h: 6 }, { fv: 8, d: 12, h: 2.5 }, { fv: 15, d: 20, h: 1.5 }, { fv: 20, d: 10, h: 3 }];
  function casoEspejo(tipo, r, resuelto) {
    if (tipo === 0) { const q = r.de(resuelto ? CON_RES : CON_AT); return Object.assign({ tipo }, q, imagen(q.fv, q.d)); }
    if (tipo === 1) { const q = r.de(resuelto ? VEX_RES : VEX_AT); return Object.assign({ tipo, fv: -q.R / 2 }, q, imagen(-q.R / 2, q.d)); }
    const q = r.de(resuelto ? ALT_RES : ALT_AT), g = imagen(q.fv, q.d);
    return Object.assign({ tipo, hi: g.m * q.h }, q, g);
  }
  const enunEspejo = q => (q.tipo === 0 ? ['Una vela está a ', `${f(q.d)} cm de un espejo cóncavo de `, FF, ` = ${f(q.fv)} cm. ¿A qué distancia del espejo queda su imagen?`]
    : q.tipo === 1 ? [`Un objeto está a ${f(q.d)} cm de un espejo convexo de radio de curvatura ${f(q.R)} cm. ¿Dónde queda su imagen?`]
      : [`Una vela de ${f(q.h)} cm está a ${f(q.d)} cm de un espejo cóncavo de `, FF, ` = ${f(q.fv)} cm. ¿Cuánto mide su imagen, con su signo?`]);
  const datosEspejo = q => (q.tipo === 1 ? [D.fR, D.signosE, D.ecu] : q.tipo === 2 ? [D.ecu, D.m] : [D.ecu, D.real]);
  const cmS = x => `${f(x, 1)} cm`;
  // 1/dᵢ = 1/f − 1/dₒ, escrito con sus signos (f negativa: «−1/10 − 1/15»).
  const despejeDi = (fv, d) => [frac('1', DI), ' = ', fv < 0 ? '−' : '', frac('1', f(Math.abs(fv))), ' − ', frac('1', f(d))];
  const comoEs = g => `${g.di > 0 ? 'real' : 'virtual'}, ${g.m < 0 ? 'invertida' : 'derecha'} y ${Math.abs(g.m) > 1 + 1e-9 ? 'más grande' : Math.abs(g.m) < 1 - 1e-9 ? 'más pequeña' : 'del mismo tamaño'}`;

  const concavo = {
    id: 'espejo-concavo',
    titulo: 'Espejos esféricos',
    pregunta: '¿Dónde se forma la imagen en un espejo curvo, y cómo es?',
    temas: ['Espejos esféricos'],
    pieza: 'fis-optica',
    aprendizaje: '1/f = 1/dₒ + 1/dᵢ con f = R/2; f es positiva en el espejo cóncavo y negativa en el convexo.',
    actividad: 'Alejar una vela de un espejo cóncavo y mirar cómo cambia su imagen.',
    lee: {
      tarjetas: [
        { titulo: 'Espejos curvos', texto: ['Un espejo cóncavo se curva hacia adentro, como el interior de una cuchara; uno convexo se curva hacia afuera, como su dorso. El cóncavo junta en un punto, el foco F, los rayos que le llegan paralelos al eje.'],
          dibujo: FIG({ vista: { x0: -26, x1: 6, y0: -11, y1: 11 }, lineas: [{ puntos: [[-25.7, 0], [5.7, 0]], grosor: 1, op: 0.45 },
            ...[5, 2.5, -2.5, -5].map(y => ({ puntos: [[-25, y], [0, y], [-25, y - 25 * y / 10]], grosor: 1.5, puntas: [0.3, 0.75] }))],
            espejos: [{ x: 0, y: 0, alto: 16, tipo: 'concavo', mira: 'izq' }], puntos: [{ x: -10, y: 0, r: 3.5, color: 'i' }], textos: [{ x: -10, y: -1.6, t: 'F', color: 'i', peso: 700 }],
            alt: 'Cuatro rayos paralelos al eje llegan a un espejo cóncavo y rebotan juntándose en el foco F.' }) },
        { titulo: 'La distancia focal', texto: ['La distancia del espejo al foco es la distancia focal ', FF, ', y vale la mitad del radio R de la esfera de la que sale el espejo. En un espejo cóncavo, ', FF, ' es positiva; en uno convexo, el foco queda detrás y ', FF, ' es negativa.'] },
        { titulo: 'La imagen real', texto: ['Si los rayos de un punto de la vela se juntan de verdad delante del espejo, allí se forma una imagen real, que sí se puede recoger en una pantalla. Al jugar, mira si la imagen queda derecha o invertida, y cuándo crece.'] },
      ],
    },
    ejemplos: EJEMPLOS_ESPEJO,
    juega: {
      pieza: 'fis-optica',
      consigna: 'Una vela está delante de un espejo cóncavo de maquillaje, de f = 10 cm. Tú la alejas o la acercas.',
      mision: {
        texto: 'Logra una imagen real del mismo tamaño que la vela.',
        logrado: val => val.d === 20,
        bien: 'Listo: la vela y su imagen quedan a la misma distancia del espejo.',
        pista: 'Busca el lugar donde la imagen queda justo debajo de la vela.',
      },
      voz: '¿La imagen crece o se achica cuando acercas la vela?',
      leyenda: [
        { s: DO, t: 'distancia de la vela al espejo' },
        { s: FF, t: 'distancia focal: del espejo al foco' },
        { s: DI, t: 'distancia de la imagen al espejo' },
      ],
      controles: [
        { id: 'd', etiqueta: 'Distancia de la vela al espejo', color: 'c-o', min: 14, max: 40, paso: 1, inicio: 32, unidad: 'cm', decimales: 0 },
      ],
      dibujo: val => juegoEspejo(val),
      lectura: val => lecturaImagen(F4, val.d),
      minimo: 4,
    },
    predice: {
      pregunta: 'Con la vela a 20 cm, la imagen sale del mismo tamaño. Sin mover la vela, cambias el espejo por otro más curvo, de f = 5 cm. ¿Qué pasa con la imagen?',
      datos: ['Antes: f = 10 cm; ahora: f = 5 cm', 'La vela sigue a 20 cm del espejo'],
      opciones: [
        { id: 'c', texto: 'Se acerca al espejo y se achica', correcta: true },
        { id: 'crece', texto: 'Se acerca al espejo y crece', error: 'EC-CRECE',
          siFuera: 'Es cierto que la imagen se acerca al espejo. Pero el espejo más curvo junta los rayos antes, y una imagen más cerca del espejo que la vela sale más chica.' },
        { id: 'virtual', texto: 'Pasa detrás del espejo y queda derecha', error: 'EC-VIRTUAL',
          siFuera: 'Es cierto que el espejo más curvo cambia mucho la imagen. Pero la vela sigue lejos del foco, que ahora está a 5 cm, así que la imagen sigue siendo real.' },
        { id: 'igual', texto: 'No cambia, porque la vela no se movió', error: 'EC-SOLODO',
          siFuera: 'Es cierto que la distancia de la vela no cambió. Pero la imagen depende también de la distancia focal, y esa sí cambió.' },
      ],
      dibujo: curvoFig(false),
      revelar: curvoFig(true),
      coincide: 'Coincide: el espejo más curvo junta los rayos más cerca, y la imagen real queda a unos 6,7 cm, de un tercio del alto.',
    },
    mira: {
      haz: ['Mira dónde se cruzan', 'Curva más el espejo', 'Acerca la vela', 'Cambia a un convexo'],
      pieza: 'fis-optica',
      datos: { pasos: [
        banco({ tipo: 'espejo', fv: F4, d: 30, h: H4, vista: V4, oculta: true, alt: 'Tres rayos salen de la punta de la llama: el paralelo rebota por el foco, el que pasa por el foco rebota paralelo y el que llega al vértice, el centro del espejo, rebota simétrico respecto al eje.' }).datos,
        banco({ tipo: 'espejo', fv: F4, d: 30, h: H4, vista: V4, cotas: ['o', 'i'], alt: 'Los tres rayos se cruzan a 15 cm del espejo: allí está la imagen real, invertida y de la mitad del alto.' }).datos,
        banco({ tipo: 'espejo', fv: 5, d: 20, h: H4, vista: V4C, curva: 1.4, cotas: ['o', 'i'], alt: 'Con un espejo más curvo, de f = 5 cm, y la vela a 20 cm, los rayos se cruzan a unos 6,7 cm: la imagen real mide un tercio.' }).datos,
        banco({ tipo: 'espejo', fv: F4, d: 6, h: H4, vista: V4B, cotas: ['o', 'i'], alt: 'Con la vela a 6 cm, los rayos se abren; sus prolongaciones se juntan 15 cm detrás del espejo.' }).datos,
        banco({ tipo: 'espejo', fv: -10, d: 30, h: H4, vista: { x0: -34, x1: 16, y0: -14, y1: 14 }, cotas: ['o', 'i'], alt: 'Un espejo convexo con su foco detrás: la imagen queda detrás, derecha y más pequeña.' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Tres rayos fáciles: el paralelo al eje rebota por el foco; el que pasa por el foco rebota paralelo; el que llega al vértice, el punto del medio del espejo, rebota simétrico respecto al eje.' },
        { estado: { paso: 1 }, texto: 'Donde se cruzan está la punta de la imagen: a 15 cm, invertida y de la mitad del alto. Es real.', ecuacion: [frac('1', '10'), ' = ', frac('1', '30'), ' + ', frac('1', '15'), SEP, 'm = −', frac('15', '30'), ' = −0,5'] },
        { estado: { paso: 2 }, texto: 'Un espejo más curvo tiene el foco más cerca y junta antes los rayos. Con f = 5 cm y la vela a 20 cm, la imagen real queda a unos 6,7 cm.', ecuacion: [frac('1', DI), ' = ', frac('1', '5'), ' − ', frac('1', '20'), ' = ', frac('3', '20'), '  →  ', DI, ' ≈ 6,7 cm', SEP, 'm = −', frac('1', '3')] },
        { estado: { paso: 3 }, texto: 'Con la vela dentro del foco, los rayos se abren al rebotar. Sus prolongaciones se juntan detrás del espejo: imagen virtual, derecha y mayor.', ecuacion: [frac('1', DI), ' = ', frac('1', '10'), ' − ', frac('1', '6'), '  →  ', DI, ' = −15 cm', SEP, 'm = 2,5'] },
        { estado: { paso: 4 }, texto: 'En un convexo, el foco queda detrás y f es negativa: su imagen siempre es virtual, derecha y más pequeña.', ecuacion: [frac('1', DI), ' = −', frac('1', '10'), ' − ', frac('1', '30'), '  →  ', DI, ' = −7,5 cm'] },
      ],
    },
    regla: {
      texto: 'Un espejo esférico cumple 1/f = 1/dₒ + 1/dᵢ, con f = R/2: positiva en el cóncavo y negativa en el convexo. Si dᵢ sale positiva, la imagen es real y está delante; si sale negativa, es virtual y está detrás. El aumento m = −dᵢ/dₒ dice su tamaño y si está invertida.',
      ecuacion: [frac('1', FF), ' = ', frac('1', DO), ' + ', frac('1', DI), SEP, FF, ' = ', frac('R', '2'), SEP, 'm = −', frac(DI, DO)],
      condicion: 'el espejo es poco curvo y los rayos llegan cerca de su eje.',
      voz: 'Una sola ecuación, y los signos dicen de qué lado y cómo.',
      dibujo: banco({ tipo: 'espejo', fv: F4, d: 30, h: H4, vista: V4, cotas: ['o', 'i'], alt: 'La vela a 30 cm del espejo cóncavo de f = 10 cm y su imagen real a 15 cm, invertida.' }),
    },
    mundo: {
      hecho: 'El retrovisor del copiloto avisa que achica',
      parrafos: [
        'El espejo del lado del copiloto de muchos autos es convexo, porque así muestra un campo de visión más amplio que un espejo plano. A cambio, sus imágenes son virtuales y más pequeñas que los objetos.',
        'Como un auto que se ve pequeño parece lejano, la norma FMVSS 111 de Estados Unidos exige grabar en ese espejo la frase «Objects in mirror are closer than they appear». En español quiere decir que los objetos están más cerca de lo que parecen.',
      ],
      pregunta: {
        texto: '¿Por qué del lado del conductor se usa un espejo plano y no uno convexo?',
        opciones: [
          { id: 'c', texto: 'Porque el plano no cambia el tamaño, y así se calcula bien la distancia', correcta: true },
          { id: 'campo', texto: 'Porque el plano muestra un campo de visión más amplio', error: 'EC-CAMPO',
            siFuera: 'Es cierto que el campo de visión importa en un retrovisor. Pero es el convexo el que muestra más; el plano se elige porque no achica.' },
          { id: 'real', texto: 'Porque el convexo da imágenes reales que confunden', error: 'EC-REAL',
            siFuera: 'Es cierto que la imagen del convexo puede confundir. Pero no es real: es virtual y más pequeña, y eso engaña sobre la distancia.' },
        ],
        porque: 'La imagen del espejo plano tiene el mismo tamaño que el objeto, así que el conductor juzga bien a qué distancia viene un auto. El convexo achica y hace parecer lejos lo que está cerca.',
      },
      fuente: '49 CFR 571.111 (FMVSS 111), S5.4.2, leído en archive.org: el espejo convexo del lado del pasajero lleva ese aviso.',
    },
    resuelve: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm + 900), q = casoEspejo(sm % 3, r, true);
        if (q.tipo === 0 || q.tipo === 1) {
          return {
            enunciado: enunEspejo(q), datos: datosEspejo(q),
            pasos: [
              { tipo: 'pide', texto: ['Piden la distancia de la imagen, ', DI, ', con su signo.'] },
              { tipo: 'datos', texto: q.tipo === 0 ? [DO, ` = ${f(q.d)} cm y `, FF, ` = ${f(q.fv)} cm, positiva porque el espejo es cóncavo.`]
                : [DO, ` = ${f(q.d)} cm. Convexo de radio ${f(q.R)} cm: `, FF, ` = −${f(q.R)}/2 = ${f(q.fv)} cm.`] },
              { tipo: 'regla', texto: 'La ecuación del espejo, despejando la distancia de la imagen:', ecuacion: [frac('1', DI), ' = ', frac('1', FF), ' − ', frac('1', DO)] },
              { tipo: 'cuentas', texto: 'Con los datos, y se invierte al final:', ecuacion: [...despejeDi(q.fv, q.d), '  →  ', DI, ' = ', pF(cmS(q.di))] },
              { tipo: 'sentido', texto: `${q.di > 0 ? 'Positiva: la imagen es real y está delante del espejo' : 'Negativa: la imagen es virtual y está detrás del espejo'}; con m = ${f(q.m, 2)}, es ${comoEs(q)}.` },
            ],
            respuesta: [DI, ' = ', pF(cmS(q.di))],
          };
        }
        return {
          enunciado: enunEspejo(q), datos: datosEspejo(q),
          pasos: [
            { tipo: 'pide', texto: ['Piden la altura de la imagen, ', HI, ', con su signo.'] },
            { tipo: 'datos', texto: [HO, ` = ${f(q.h)} cm, `, DO, ` = ${f(q.d)} cm y `, FF, ` = ${f(q.fv)} cm.`] },
            { tipo: 'regla', texto: 'Primero la imagen con la ecuación del espejo; después el aumento, que compara alturas.', ecuacion: ['m = −', frac(DI, DO), ' = ', frac(HI, HO)] },
            { tipo: 'cuentas', texto: 'La imagen, el aumento y la altura:', ecuacion: [DI, ` = ${cmS(q.di)}`, SEP, `m = ${f(q.m, 2)}`, SEP, HI, ` = ${f(q.m, 2)} · ${f(q.h)} = `, neg(cmS(q.hi))] },
            { tipo: 'sentido', texto: `${q.hi < 0 ? 'El signo menos dice que la imagen está invertida' : 'Positiva: la imagen está derecha'}; mide ${f(Math.abs(q.hi), 1)} cm.` },
          ],
          respuesta: [HI, ' = ', neg(cmS(q.hi))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm), q = casoEspejo((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return { pregunta: enunEspejo(q), datos: datosEspejo(q),
            opciones: opciones(q.di, [
              { id: 'suma', valor: 1 / (1 / q.fv + 1 / q.d), error: 'OP-SUMA', siFuera: t => `Usar la ecuación está bien, pero al despejar 1/dᵢ se resta 1/dₒ. Sumando sale ${t}.` },
              { id: 'signo', valor: -q.di, error: 'OP-SIGNO', siFuera: t => `Despejar 1/dᵢ está bien, pero el signo dice si la imagen es real o virtual. Con el signo cambiado sale ${t}.` },
              { id: 'resta', valor: q.d - q.fv, error: 'OP-RESTA', siFuera: t => `Comparar la vela con el foco está bien, pero la ecuación usa inversas, no resta distancias. Restando sale ${t}.` },
            ], cmS),
            solucion: { texto: 'Se despeja 1/dᵢ y se invierte:', ecuacion: [...despejeDi(q.fv, q.d), '  →  ', DI, ' = ', pF(cmS(q.di))] } };
        }
        if (q.tipo === 1) {
          const pos = Math.abs(q.d - q.R / 2) > 1e-9 ? 1 / (2 / q.R - 1 / q.d) : null;
          const err = [
            { id: 'radio', valor: 1 / (-1 / q.R - 1 / q.d), error: 'OP-RADIO', siFuera: t => `Poner f negativa está bien, pero f es la mitad del radio. Con el radio entero sale ${t}.` },
            { id: 'sinsigno', valor: -q.di, error: 'OP-SIGNO', siFuera: t => `Despejar 1/dᵢ está bien, pero la imagen de un convexo queda detrás y su distancia es negativa. Sin signo sale ${t}.` },
          ];
          if (pos !== null) err.push({ id: 'positiva', valor: pos, error: 'OP-CONVEXO', siFuera: t => `Usar la mitad del radio está bien, pero en un convexo f es negativa. Con f positiva sale ${t}.` });
          else err.push({ id: 'plano', valor: -q.d, error: 'OP-PLANO', siFuera: t => `Es cierto que la imagen queda detrás. Pero el convexo la acerca al espejo; ${t} sería la de un espejo plano.` });
          return { pregunta: enunEspejo(q), datos: datosEspejo(q), opciones: opciones(q.di, err, cmS),
            solucion: { texto: `Convexo: f = ${f(q.fv)} cm. Se despeja 1/dᵢ:`, ecuacion: [...despejeDi(q.fv, q.d), '  →  ', DI, ' = ', pF(cmS(q.di))] } };
        }
        return { pregunta: enunEspejo(q), datos: datosEspejo(q),
          opciones: opciones(q.hi, [
            { id: 'sinsigno', valor: -q.hi, error: 'OP-SIGNO', siFuera: t => `El tamaño está bien, pero el signo dice si la imagen está derecha o invertida. Sin cambiarlo sale ${t}.` },
            { id: 'inversa', valor: q.h * (-q.d / q.di), error: 'OP-AUMENTO', siFuera: t => `Usar el aumento está bien, pero m = −dᵢ / dₒ: arriba va la imagen. Invertido sale ${t}.` },
            { id: 'igual', valor: q.h, error: 'OP-IGUAL', siFuera: t => `Es cierto que en un espejo plano la imagen mide ${t}. Pero este espejo es curvo y cambia el tamaño.` },
          ], cmS),
          solucion: { texto: 'La imagen, el aumento y la altura:', ecuacion: [DI, ` = ${cmS(q.di)}`, SEP, `m = ${f(q.m, 2)}`, SEP, HI, ` = ${f(q.m, 2)} · ${f(q.h)} = `, neg(cmS(q.hi))] } };
      },
    },
  };

  // =====================================================================================================================
  // Idea 5: lentes delgadas. Una vela delante de una lupa de f = 10 cm, con una pantalla al otro lado. La imagen sale de
  // `imagen`. Se reserva: tapar la mitad de arriba de la lupa (Predice; OPT-E1, media lente da media imagen, 66 %;
  // LE-NADA y LE-IGUAL, hipótesis).
  // =====================================================================================================================
  const F5 = 10, H5 = 6;
  const V5 = { x0: -38, x1: 46, y0: -28, y1: 27 };
  const V5B = { x0: -30, x1: 30, y0: -16, y1: 16 };
  const juegoLente = val => { const g = imagen(F5, val.d); return banco({ tipo: 'lente', fv: F5, d: val.d, h: H5, vista: V5, cotas: ['o', 'i'], pantalla: true,
    alt: `Una vela a ${f(val.d)} cm de una lupa de f = 10 cm; su imagen queda a ${f(g.di, 1)} cm, al otro lado, sobre la pantalla: invertida y ${-g.m > 1 + 1e-9 ? 'más grande' : -g.m < 1 - 1e-9 ? 'más pequeña' : 'del mismo alto'}.` }); };
  const tapaFig = revela => banco({ tipo: 'lente', fv: F5, d: 20, h: 5, vista: V5B, tapa: 'arriba', rayos: revela, oculta: !revela, tenue: true, pantalla: true,
    textos: revela ? [{ x: -12, y: 12.5, t: 'cartulina' }] : [{ x: -12, y: 12.5, t: 'cartulina' }, { x: 16.5, y: 8, t: '?', peso: 700, tam: 16 }, { x: 20.6, y: -14, t: 'pantalla' }],
    alt: revela ? 'La lupa con su mitad de arriba tapada: los rayos que pasan por la mitad de abajo forman en la pantalla la imagen entera de la vela, más tenue.'
      : 'Una vela a 20 cm de una lupa con su mitad de arriba tapada por una cartulina; al otro lado, la pantalla con un signo de pregunta.' });

  // Ejemplos de la idea 5. Cuentas rehechas aparte en optica-geometrica.test.js (con imagen y con el motor de
  // plantillas/optica-lente-delgada): (10, 12) → 60; −60/12; (10, 5) → −10 y m = 2; (−20, 20) → −10 y m = 0,5;
  // divergente; (5, 30) → 6; (30, 60) → f = 20; (15, 30) → 30 + 30; (10, 14) → 35, m = −2,5, hᵢ = −10; m = 3 virtual
  // con f = 12 → 8. Nivel 3: d + dᵢ = 75 con f = 12 → 15; solo III; (−15, 30) → −10; m = −4 con f = 12 → 15;
  // (8, 6) → −24. Letras de nivel 3: A, D, B, C, E.
  const EJEMPLOS_LENTE = [
    { nivel: 1, titulo: 'La imagen de un proyector',
      figura: banco({ tipo: 'lente', fv: 10, d: 12, h: 3, vista: { x0: -15, x1: 15, y0: -9, y1: 9 }, oculta: true, rayos: false, cotas: ['o'], rotO: 'd_{o} = 12 cm', preg: 'd_{i} = ?',
        alt: 'Una vela a 12 cm de una lente convergente con sus focos a 10 cm; falta ubicar la imagen al otro lado.' }),
      enunciado: ['La diapositiva de un proyector está a 12 cm de una lente convergente de ', FF, ' = 10 cm. ¿A qué distancia de la lente se forma la imagen?'],
      datos: [D.ecu, D.real],
      solucion: [
        { texto: 'Se despeja 1/dᵢ:', ecuacion: [frac('1', DI), ' = ', frac('1', '10'), ' − ', frac('1', '12'), ' = ', frac('1', '60')] },
        { texto: 'Positiva: imagen real, al otro lado de la lente.', ecuacion: [DI, ' = ', pF('60 cm')] },
      ],
      respuesta: [DI, ' = ', pF('60 cm'), ', real'] },
    { nivel: 1, titulo: 'El aumento del proyector',
      enunciado: ['La diapositiva está a 12 cm de la lente y su imagen, a 60 cm. ¿Cuál es el aumento?'],
      datos: [D.m],
      solucion: [{ texto: 'Se comparan las distancias:', ecuacion: ['m = −', frac('60', '12'), ' = ', neg('−5')] }, { texto: 'La imagen sale invertida y cinco veces más alta: por eso la diapositiva se pone de cabeza.' }],
      respuesta: ['m = ', neg('−5')] },
    { nivel: 1, titulo: 'Una lupa',
      enunciado: ['Una lupa tiene ', FF, ' = 10 cm y una hormiga está a 5 cm de ella. ¿Dónde queda su imagen y cuál es el aumento?'],
      datos: [D.ecu, D.real, D.m],
      solucion: [
        { texto: 'La hormiga está dentro del foco:', ecuacion: [frac('1', DI), ' = ', frac('1', '10'), ' − ', frac('1', '5'), ' = −', frac('1', '10'), '  →  ', DI, ' = −10 cm'] },
        { texto: 'Negativa: virtual, del mismo lado que la hormiga.', ecuacion: ['m = −', frac('−10', '5'), ' = ', neg('2')] },
      ],
      respuesta: [DI, ' = ', pF('−10 cm'), ', m = ', neg('2'), ': virtual, derecha y el doble'] },
    { nivel: 1, titulo: 'Una lente divergente',
      enunciado: ['Una lente divergente tiene ', FF, ' = −20 cm. Un objeto está a 20 cm de ella. ¿Dónde queda su imagen?'],
      datos: [D.ecu, D.signosL],
      solucion: [{ texto: 'Con f negativa:', ecuacion: [frac('1', DI), ' = −', frac('1', '20'), ' − ', frac('1', '20'), ' = −', frac('1', '10'), '  →  ', DI, ' = ', pF('−10 cm')] }, { texto: 'Virtual, del lado del objeto, derecha y de la mitad: m = 0,5.' }],
      respuesta: [DI, ' = ', pF('−10 cm')] },
    { nivel: 1, titulo: '¿Qué lente es?',
      enunciado: ['Una lente da, de cualquier objeto, una imagen virtual, derecha y más pequeña. ¿Es convergente o divergente?'],
      datos: [D.signosL, D.real],
      solucion: [{ texto: 'Con f negativa, 1/dᵢ = 1/f − 1/dₒ siempre sale negativo: la imagen es virtual y menor para cualquier objeto. Una convergente da imágenes reales si el objeto está lejos.' }],
      respuesta: [neg('Divergente')] },
    { nivel: 2, titulo: 'La cámara de un celular',
      enunciado: ['La lente de una cámara tiene ', FF, ' = 5 cm y fotografía una flor a 30 cm. ¿A qué distancia de la lente debe estar el sensor?'],
      datos: [D.ecu],
      solucion: [{ texto: 'El sensor va donde se forma la imagen real:', ecuacion: [frac('1', DI), ' = ', frac('1', '5'), ' − ', frac('1', '30'), ' = ', frac('5', '30'), '  →  ', DI, ' = ', pF('6 cm')] }],
      respuesta: [DI, ' = ', pF('6 cm')] },
    { nivel: 2, titulo: 'El foco con dos distancias',
      enunciado: ['Una vela a 30 cm de una lente da una imagen nítida en una pantalla a 60 cm, al otro lado. ¿Cuál es la distancia focal?'],
      datos: [D.ecu],
      solucion: [{ texto: 'Las dos distancias son positivas:', ecuacion: [frac('1', FF), ' = ', frac('1', '30'), ' + ', frac('1', '60'), ' = ', frac('3', '60'), '  →  ', FF, ' = ', pI('20 cm')] }],
      respuesta: [FF, ' = ', pI('20 cm')] },
    { nivel: 2, titulo: 'De la vela a la pantalla',
      enunciado: ['Una vela está a 30 cm de una lente convergente de ', FF, ' = 15 cm. ¿A qué distancia de la vela hay que poner la pantalla?'],
      datos: [D.ecu],
      solucion: [
        { texto: 'Primero la imagen:', ecuacion: [frac('1', DI), ' = ', frac('1', '15'), ' − ', frac('1', '30'), ' = ', frac('1', '30'), '  →  ', DI, ' = 30 cm'] },
        { texto: 'La pantalla está al otro lado de la lente:', ecuacion: ['30 + 30 = ', neg('60 cm')] },
      ],
      respuesta: [neg('60 cm'), ' de la vela'] },
    { nivel: 2, titulo: 'La altura en la pantalla',
      enunciado: ['Una vela de 4 cm está a 14 cm de una lente de ', FF, ' = 10 cm. ¿Cuánto mide su imagen en la pantalla?'],
      datos: [D.ecu, D.m],
      solucion: [
        { texto: 'La imagen:', ecuacion: [frac('1', DI), ' = ', frac('1', '10'), ' − ', frac('1', '14'), ' = ', frac('4', '140'), '  →  ', DI, ' = 35 cm'] },
        { texto: 'El aumento y la altura:', ecuacion: ['m = −', frac('35', '14'), ' = −2,5', SEP, HI, ' = −2,5 · 4 = ', neg('−10 cm')] },
      ],
      respuesta: [HI, ' = ', neg('−10 cm'), ': 10 cm, invertida'] },
    { nivel: 2, titulo: 'Dónde poner la lupa',
      enunciado: ['Con una lupa de ', FF, ' = 12 cm se quiere ver una estampilla tres veces más grande y derecha. ¿A qué distancia de la lupa va la estampilla?'],
      datos: [D.ecu, D.m],
      solucion: [
        { texto: ['Derecha y tres veces mayor: m = 3, así que ', DI, ' = −3 · ', DO, ' (virtual).'] },
        { texto: 'En la ecuación:', ecuacion: [frac('1', '12'), ' = ', frac('1', DO), ' − ', frac('1', ['3', DO]), ' = ', frac('2', ['3', DO]), '  →  ', DO, ' = ', pO('8 cm')] },
      ],
      respuesta: [DO, ' = ', pO('8 cm')] },
    { nivel: 3, titulo: 'La pantalla a 75 cm',
      enunciado: ['Una vela y una pantalla están a 75 cm. Entre ellas, una lente de ', FF, ' = 12 cm da una imagen nítida y queda más cerca de la vela. ¿A qué distancia de la vela está la lente?'],
      alternativas: ['15 cm', '37,5 cm', '12 cm', '60 cm', '24 cm'],
      datos: [D.ecu],
      solucion: [
        { texto: ['Si ', DO, ' = x, la imagen está a 75 − x:'], ecuacion: [frac('1', 'x'), ' + ', frac('1', '75 − x'), ' = ', frac('1', '12')] },
        { texto: 'Se suman las fracciones de la izquierda, (75 − x + x) / (x · (75 − x)) = 75 / (x · (75 − x)), y se multiplica en cruz:', ecuacion: ['x · (75 − x) = 75 · 12 = 900'] },
        { texto: 'Las soluciones son 15 cm y 60 cm. La lente está más cerca de la vela, así que x = 15 cm.', ecuacion: ['15 · 60 = 900'] },
        { texto: '60 cm es la otra solución, con la lente más cerca de la pantalla; 37,5 cm es el medio; 12 cm es f, y 24 cm, 2f.' },
      ],
      respuesta: [neg('A'), ', 15 cm'] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre lentes',
      enunciado: ['I. Una lente divergente puede dar una imagen real. II. Si tapas media lupa, la imagen queda partida. III. La imagen real de una lente se forma al otro lado. ¿Cuáles son verdaderas?'],
      alternativas: ['I y III', 'II y III', 'Solo I', 'Solo III', 'Las tres'],
      datos: [D.ecu, D.real],
      solucion: [
        { texto: 'I es falsa: con f negativa, dᵢ sale siempre negativa. II es falsa: la imagen queda entera, con menos luz. III es verdadera.' },
        { texto: '«I y III», «Solo I» y «Las tres» aceptan I; «II y III» acepta II.' },
      ],
      respuesta: [neg('D'), ', solo III'] },
    { nivel: 3, titulo: 'Una lente divergente',
      enunciado: ['Una lente divergente tiene ', FF, ' = −15 cm. Un objeto está a 30 cm de ella. ¿Dónde queda su imagen?'],
      alternativas: ['30 cm', '−10 cm', '10 cm', '−30 cm', '−15 cm'],
      datos: [D.ecu, D.signosL],
      solucion: [
        { texto: 'Con f negativa:', ecuacion: [frac('1', DI), ' = −', frac('1', '15'), ' − ', frac('1', '30'), ' = −', frac('3', '30'), '  →  ', DI, ' = ', pF('−10 cm')] },
        { texto: '30 cm toma f positiva; 10 cm pierde el signo; −30 cm suma 1/dₒ en lugar de restarlo; −15 cm es el foco.' },
      ],
      respuesta: [neg('B'), ', −10 cm'] },
    { nivel: 3, titulo: 'Cuatro veces más grande',
      enunciado: ['Una lente convergente de ', FF, ' = 12 cm debe dar en una pantalla una imagen cuatro veces más alta que el objeto. ¿A qué distancia de la lente va el objeto?'],
      alternativas: ['48 cm', '60 cm', '15 cm', '3 cm', '9 cm'],
      datos: [D.ecu, D.m],
      solucion: [
        { texto: ['En una pantalla, la imagen es real: m = −4, así que ', DI, ' = 4 · ', DO, '.'], ecuacion: [frac('1', '12'), ' = ', frac('1', DO), ' + ', frac('1', ['4', DO]), ' = ', frac('5', ['4', DO])] },
        { texto: ['Se despeja ', DO, ': multiplicando en cruz, 4 · ', DO, ' = 5 · 12 = 60.'], ecuacion: [DO, ' = ', frac('60', '4'), ' = ', pO('15 cm')] },
        { texto: '48 cm es 4f; 60 cm es la distancia de la imagen; 3 cm es f/4; 9 cm da una imagen virtual, que no sale en la pantalla.' },
      ],
      respuesta: [neg('C'), ', 15 cm'] },
    { nivel: 3, titulo: 'La estampilla bajo la lupa',
      enunciado: ['Una lupa de ', FF, ' = 8 cm se pone a 6 cm de una estampilla. ¿Dónde queda la imagen y cómo es?'],
      alternativas: ['24 cm: real', 'Unos 3,4 cm: real', '−2 cm: virtual', '6 cm: virtual', '−24 cm: virtual'],
      datos: [D.ecu, D.real],
      solucion: [
        { texto: 'La estampilla está dentro del foco:', ecuacion: [frac('1', DI), ' = ', frac('1', '8'), ' − ', frac('1', '6'), ' = −', frac('1', '24'), '  →  ', DI, ' = ', pF('−24 cm')] },
        { texto: '24 cm pierde el signo; unos 3,4 cm suma en vez de restar; −2 cm resta las distancias; 6 cm es la de la estampilla.' },
      ],
      respuesta: [neg('E'), ', −24 cm: virtual'] },
  ];

  // Así se resuelve y Ahora tú: la imagen de una convergente; la de una divergente; dónde poner el objeto para un
  // aumento. Listas distintas para «Así se resuelve» y «Ahora tú».
  const LC_RES = [{ fv: 10, d: 15 }, { fv: 20, d: 60 }];
  const LC_AT = [{ fv: 10, d: 30 }, { fv: 12, d: 18 }, { fv: 15, d: 20 }, { fv: 8, d: 12 }, { fv: 20, d: 10 }, { fv: 12, d: 6 }, { fv: 6, d: 9 }, { fv: 15, d: 60 }];
  const LD_RES = [{ fv: -10, d: 15 }, { fv: -20, d: 20 }];
  const LD_AT = [{ fv: -10, d: 10 }, { fv: -20, d: 30 }, { fv: -30, d: 60 }, { fv: -15, d: 30 }, { fv: -12, d: 12 }, { fv: -12, d: 24 }, { fv: -6, d: 12 }];
  const LO_RES = [{ fv: 10, m: 2 }, { fv: 12, m: 3 }];
  const LO_AT = [{ fv: 12, m: 4 }, { fv: 8, m: 2 }, { fv: 10, m: 5 }, { fv: 6, m: 3 }, { fv: 12, m: 2 }, { fv: 8, m: 4 }];
  function casoLente(tipo, r, resuelto) {
    if (tipo === 0) { const q = r.de(resuelto ? LC_RES : LC_AT); return Object.assign({ tipo }, q, imagen(q.fv, q.d)); }
    if (tipo === 1) { const q = r.de(resuelto ? LD_RES : LD_AT); return Object.assign({ tipo }, q, imagen(q.fv, q.d)); }
    const q = r.de(resuelto ? LO_RES : LO_AT);
    return Object.assign({ tipo, d: q.fv * (1 + 1 / q.m), di: q.fv * (1 + q.m) }, q);
  }
  const veces = m => (m === 2 ? 'dos' : m === 3 ? 'tres' : m === 4 ? 'cuatro' : 'cinco');
  const enunLente = q => (q.tipo === 2 ? ['Una lente convergente de ', FF, ` = ${f(q.fv)} cm debe dar en una pantalla una imagen ${veces(q.m)} veces más alta que el objeto. ¿A qué distancia de la lente va el objeto?`]
    : [`Un objeto está a ${f(q.d)} cm de una lente ${q.tipo === 0 ? 'convergente' : 'divergente'} de `, FF, ` = ${f(q.fv)} cm. ¿Dónde queda su imagen?`]);
  const datosLente = q => (q.tipo === 1 ? [D.ecu, D.signosL] : q.tipo === 2 ? [D.ecu, D.m] : [D.ecu, D.real]);

  const lenteIdea = {
    id: 'lente-delgada',
    titulo: 'Lentes delgadas',
    pregunta: '¿Dónde forma su imagen una lupa, y de qué lado queda?',
    temas: ['Lentes delgadas'],
    pieza: 'fis-optica',
    aprendizaje: 'Una lente cumple 1/f = 1/dₒ + 1/dᵢ; su imagen real queda al otro lado, y la divergente tiene f negativa.',
    actividad: 'Mover una vela frente a una lupa y buscar su imagen en una pantalla.',
    lee: {
      tarjetas: [
        { titulo: 'Dos clases de lentes', texto: ['Una lente convergente es más gruesa en el centro que en los bordes, como una lupa, y junta en su foco los rayos que llegan paralelos. Una lente divergente es más delgada en el centro y los separa.'],
          dibujo: FIG({ vista: { x0: -22, x1: 22, y0: -12, y1: 12 }, lineas: [{ puntos: [[-21.7, 0], [21.7, 0]], grosor: 1, op: 0.45 },
            ...[6, 3.5, -3.5, -6].map(y => ({ puntos: [[-21, y], [0, y], [21, y - 21 * y / 10]], grosor: 1.5, puntas: [0.3, 0.75] }))],
            lentes: [{ x: 0, y: 0, alto: 16, tipo: 'convergente' }], puntos: [{ x: 10, y: 0, r: 3.5, color: 'i' }, { x: -10, y: 0, r: 3.5, color: 'i' }],
            textos: [{ x: 10, y: -1.7, t: 'F', color: 'i', peso: 700 }, { x: -10, y: -1.7, t: 'F', color: 'i', peso: 700 }],
            alt: 'Cuatro rayos paralelos atraviesan una lente convergente y se juntan en su foco, al otro lado.' }) },
        { titulo: 'La misma ecuación', texto: ['Una lente delgada cumple la misma ecuación que un espejo esférico, con su distancia focal ', FF, '. La diferencia es el lado: la imagen real de una lente se forma al otro lado, donde se puede poner una pantalla.'] },
      ],
    },
    ejemplos: EJEMPLOS_LENTE,
    juega: {
      pieza: 'fis-optica',
      consigna: 'Una vela está delante de una lupa de f = 10 cm, y al otro lado hay una pantalla. Tú mueves la vela.',
      mision: {
        texto: 'Forma la imagen de la vela a 30 cm de la lupa.',
        logrado: val => val.d === 15,
        bien: 'Listo: la imagen salió invertida y más grande que la vela.',
        pista: 'Acerca la vela a la lupa, sin llegar a su foco.',
      },
      voz: 'Cuando la vela se acerca al foco, ¿adónde se va su imagen?',
      leyenda: [
        { s: DO, t: 'distancia de la vela a la lupa' },
        { s: FF, t: 'distancia focal de la lupa' },
        { s: DI, t: 'distancia de la imagen a la lupa' },
      ],
      controles: [
        { id: 'd', etiqueta: 'Distancia de la vela a la lupa', color: 'c-o', min: 13, max: 35, paso: 1, inicio: 30, unidad: 'cm', decimales: 0 },
      ],
      dibujo: val => juegoLente(val),
      lectura: val => lecturaImagen(F5, val.d),
      minimo: 4,
    },
    predice: {
      pregunta: 'Con la vela a 20 cm, su imagen se ve nítida en la pantalla. Tapas con una cartulina la mitad de arriba de la lupa. ¿Qué pasa con la imagen?',
      datos: ['La lupa tiene f = 10 cm; la cartulina no toca la vela ni la pantalla'],
      opciones: [
        { id: 'c', texto: 'Se ve entera, pero con menos brillo', correcta: true },
        { id: 'mitad', texto: 'Solo se ve la mitad de la imagen', error: 'OPT-E1',
          siFuera: 'Es cierto que la cartulina detiene la mitad de la luz. Pero cada punto de la vela manda rayos a toda la lupa, y la mitad de abajo basta para formar todos los puntos.' },
        { id: 'nada', texto: 'La imagen desaparece', error: 'LE-NADA',
          siFuera: 'Es cierto que la imagen pierde luz. Pero la mitad de abajo de la lupa sigue juntando los rayos de cada punto de la vela.' },
        { id: 'igual', texto: 'Se ve entera e igual de brillante', error: 'LE-IGUAL',
          siFuera: 'Es cierto que la imagen sigue entera. Pero a la pantalla llega la mitad de la luz, así que se ve más tenue.' },
      ],
      dibujo: tapaFig(false),
      revelar: tapaFig(true),
      coincide: 'Coincide: la imagen sigue entera, porque la mitad de abajo de la lupa recibe luz de todos los puntos de la vela; solo pierde brillo.',
    },
    mira: {
      haz: ['Mira dónde se cruzan', 'Tapa la mitad de la lente', 'Acerca la vela', 'Cambia a una divergente'],
      pieza: 'fis-optica',
      datos: { pasos: [
        banco({ tipo: 'lente', fv: F5, d: 20, h: 5, vista: V5B, oculta: true, alt: 'Tres rayos salen de la punta de la llama: el paralelo sale por el foco del otro lado, el del centro sigue recto y el que pasa por el foco sale paralelo.' }).datos,
        banco({ tipo: 'lente', fv: F5, d: 20, h: 5, vista: V5B, cotas: ['o', 'i'], pantalla: true, alt: 'Los tres rayos se cruzan a 20 cm, al otro lado: la imagen real, invertida y del mismo alto.' }).datos,
        banco({ tipo: 'lente', fv: F5, d: 20, h: 5, vista: V5B, tapa: 'arriba', tenue: true, pantalla: true, alt: 'Con la mitad de arriba tapada, solo pasa el rayo de abajo, pero la imagen se forma entera y más tenue.' }).datos,
        banco({ tipo: 'lente', fv: F5, d: 5, h: 4, vista: { x0: -16, x1: 16, y0: -10, y1: 12 }, cotas: ['o', 'i'], alt: 'Con la vela a 5 cm, dentro del foco, los rayos salen abiertos: sus prolongaciones dan una imagen virtual a 10 cm, del lado de la vela, derecha y el doble.' }).datos,
        banco({ tipo: 'lente', fv: -10, d: 20, h: 5, vista: V5B, cotas: ['o', 'i'], alt: 'Una lente divergente: la imagen queda del lado de la vela, virtual, derecha y más pequeña.' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Tres rayos fáciles: el paralelo al eje sale por el foco del otro lado; el que pasa por el centro sigue recto; el que pasa por el foco de este lado sale paralelo.' },
        { estado: { paso: 1 }, texto: 'Donde se cruzan, al otro lado, está la imagen real. Con la vela a 20 cm, queda a 20 cm, invertida y del mismo tamaño.', ecuacion: [frac('1', '10'), ' = ', frac('1', '20'), ' + ', frac('1', '20')] },
        { estado: { paso: 2 }, texto: 'Con la mitad de arriba tapada, de cada punto de la vela todavía pasan rayos por abajo: la imagen se forma entera, con la mitad de la luz.' },
        { estado: { paso: 3 }, texto: 'Si la vela está más cerca que el foco, los rayos salen abiertos: se ve una imagen virtual, derecha y más grande, del lado de la vela. Así funciona una lupa.', ecuacion: [frac('1', DI), ' = ', frac('1', '10'), ' − ', frac('1', '5'), '  →  ', DI, ' = −10 cm'] },
        { estado: { paso: 4 }, texto: 'Una lente divergente tiene f negativa: su imagen siempre es virtual, derecha y más pequeña.', ecuacion: [frac('1', DI), ' = −', frac('1', '10'), ' − ', frac('1', '20'), '  →  ', DI, ' ≈ −6,7 cm'] },
      ],
    },
    regla: {
      texto: 'Una lente delgada cumple 1/f = 1/dₒ + 1/dᵢ, igual que un espejo. La convergente tiene f positiva y la divergente, negativa. Si dᵢ sale positiva, la imagen es real y queda al otro lado; si sale negativa, es virtual y queda del lado del objeto. Cada punto del objeto manda luz a toda la lente.',
      ecuacion: [frac('1', FF), ' = ', frac('1', DO), ' + ', frac('1', DI), SEP, 'm = −', frac(DI, DO)],
      condicion: 'la lente es delgada y los rayos pasan cerca de su eje.',
      voz: 'La misma ecuación del espejo; la imagen real, al otro lado.',
      dibujo: banco({ tipo: 'lente', fv: F5, d: 20, h: 5, vista: V5B, cotas: ['o', 'i'], pantalla: true, alt: 'La vela a 20 cm de una lupa de f = 10 cm y su imagen real a 20 cm, al otro lado, invertida.' }),
    },
    mundo: {
      hecho: 'Tu retina recibe el mundo de cabeza',
      parrafos: [
        'El ojo funciona como una cámara: la córnea y el cristalino forman una lente convergente, y la retina, al fondo del ojo, hace de pantalla. La imagen que se forma en la retina es real y está invertida.',
        'Johannes Kepler lo explicó en 1604, en un libro sobre óptica: fue la primera explicación correcta de cómo funciona el ojo. Hoy se sabe que el cerebro interpreta la imagen invertida y nos hace ver el mundo derecho.',
      ],
      pregunta: {
        texto: 'Para formar en la retina la imagen real de un objeto lejano, ¿qué tipo de lente es el ojo?',
        opciones: [
          { id: 'c', texto: 'Convergente: junta los rayos sobre la retina', correcta: true },
          { id: 'div', texto: 'Divergente: separa los rayos para que llenen la retina', error: 'LE-DIVERGE',
            siFuera: 'Es cierto que la imagen tiene que cubrir una parte de la retina. Pero una lente divergente da imágenes virtuales, y en una pantalla solo se forma una imagen real.' },
          { id: 'nada', texto: 'Ninguna: la retina recibe la luz tal como llega', error: 'LE-SINLENTE',
            siFuera: 'Es cierto que la luz entra al ojo por la pupila. Pero sin una lente, los rayos de cada punto se repartirían por toda la retina y no habría imagen.' },
        ],
        porque: 'Solo una lente convergente junta en un punto los rayos que salen de un punto del objeto. Por eso la imagen de la retina es real, como la de un proyector en la pared.',
      },
      fuente: 'MacTutor (Universidad de St Andrews), biografía de Johannes Kepler: Ad Vitellionem paralipomena (1604) y la imagen invertida en la retina.',
    },
    resuelve: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm + 900), q = casoLente(sm % 3, r, true);
        if (q.tipo !== 2) {
          return {
            enunciado: enunLente(q), datos: datosLente(q),
            pasos: [
              { tipo: 'pide', texto: ['Piden la distancia de la imagen, ', DI, ', con su signo.'] },
              { tipo: 'datos', texto: [DO, ` = ${f(q.d)} cm y `, FF, ` = ${f(q.fv)} cm, ${q.fv > 0 ? 'positiva porque la lente es convergente' : 'negativa porque la lente es divergente'}.`] },
              { tipo: 'regla', texto: 'La ecuación de la lente, despejando la distancia de la imagen:', ecuacion: [frac('1', DI), ' = ', frac('1', FF), ' − ', frac('1', DO)] },
              { tipo: 'cuentas', texto: 'Con los datos, y se invierte al final:', ecuacion: [...despejeDi(q.fv, q.d), '  →  ', DI, ' = ', pF(cmS(q.di))] },
              { tipo: 'sentido', texto: `${q.di > 0 ? 'Positiva: imagen real, al otro lado de la lente' : 'Negativa: imagen virtual, del lado del objeto'}; con m = ${f(q.m, 2)}, es ${comoEs(q)}.` },
            ],
            respuesta: [DI, ' = ', pF(cmS(q.di))],
          };
        }
        return {
          enunciado: enunLente(q), datos: datosLente(q),
          pasos: [
            { tipo: 'pide', texto: ['Piden la distancia del objeto, ', DO, '.'] },
            { tipo: 'datos', texto: [FF, ` = ${f(q.fv)} cm. En una pantalla la imagen es real e invertida: m = −${q.m}.`] },
            { tipo: 'regla', texto: ['Con m = −dᵢ/dₒ, la imagen está a ', DI, ` = ${q.m} · `, DO, '. Eso se pone en la ecuación de la lente.'], ecuacion: [frac('1', FF), ' = ', frac('1', DO), ' + ', frac('1', [`${q.m}`, DO]), ' = ', frac(`${q.m + 1}`, [`${q.m}`, DO])] },
            { tipo: 'cuentas', texto: 'Se despeja:', ecuacion: [DO, ` = ${f(q.fv)} · ${q.m + 1} / ${q.m} = `, pO(cmS(q.d))] },
            { tipo: 'sentido', texto: `Entre f y 2f, como debe ser para una imagen real más grande; la imagen queda a ${f(q.di)} cm.` },
          ],
          respuesta: [DO, ' = ', pO(cmS(q.d))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm), q = casoLente((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return { pregunta: enunLente(q), datos: datosLente(q),
            opciones: opciones(q.di, [
              { id: 'suma', valor: 1 / (1 / q.fv + 1 / q.d), error: 'OP-SUMA', siFuera: t => `Usar la ecuación está bien, pero al despejar 1/dᵢ se resta 1/dₒ. Sumando sale ${t}.` },
              { id: 'signo', valor: -q.di, error: 'OP-SIGNO', siFuera: t => `Despejar 1/dᵢ está bien, pero el signo dice de qué lado queda la imagen. Con el signo cambiado sale ${t}.` },
              { id: 'resta', valor: q.d - q.fv, error: 'OP-RESTA', siFuera: t => `Comparar el objeto con el foco está bien, pero la ecuación usa inversas, no resta distancias. Restando sale ${t}.` },
            ], cmS),
            solucion: { texto: 'Se despeja 1/dᵢ y se invierte:', ecuacion: [...despejeDi(q.fv, q.d), '  →  ', DI, ' = ', pF(cmS(q.di))] } };
        }
        if (q.tipo === 1) {
          const pos = Math.abs(q.d + q.fv) > 1e-9 ? 1 / (-1 / q.fv - 1 / q.d) : null;
          const err = [
            { id: 'sinsigno', valor: -q.di, error: 'OP-SIGNO', siFuera: t => `Despejar 1/dᵢ está bien, pero la imagen de una divergente es virtual y su distancia, negativa. Sin signo sale ${t}.` },
            { id: 'alreves', valor: 1 / (1 / q.d - 1 / q.fv), error: 'OP-ALREVES', siFuera: t => `Usar las inversas está bien, pero 1/dᵢ = 1/f − 1/dₒ. Restando al revés sale ${t}.` },
          ];
          if (pos !== null) err.push({ id: 'positiva', valor: pos, error: 'OP-CONVEXO', siFuera: t => `Usar la ecuación está bien, pero una lente divergente tiene f negativa. Con f positiva sale ${t}.` });
          err.push({ id: 'resta', valor: q.d - q.fv, error: 'OP-RESTA', siFuera: t => `Comparar el objeto con el foco está bien, pero la ecuación usa inversas, no resta distancias. Restando sale ${t}.` });
          err.push({ id: 'foco', valor: q.fv, error: 'OP-FOCO', siFuera: t => `Es cierto que la imagen queda del lado del objeto. Pero ${t} es el foco, no la imagen.` });
          return { pregunta: enunLente(q), datos: datosLente(q), opciones: opciones(q.di, err, cmS),
            solucion: { texto: 'Con f negativa, se despeja 1/dᵢ:', ecuacion: [...despejeDi(q.fv, q.d), '  →  ', DI, ' = ', pF(cmS(q.di))] } };
        }
        return { pregunta: enunLente(q), datos: datosLente(q),
          opciones: opciones(q.d, [
            { id: 'veces', valor: q.m * q.fv, error: 'LE-VECES', siFuera: t => `Usar el aumento está bien, pero multiplica las distancias del objeto y de la imagen, no a f. Así sale ${t}.` },
            { id: 'imagen', valor: q.di, error: 'LE-IMAGEN', siFuera: t => `Hallar las distancias está bien, pero ${t} es la de la imagen; piden la del objeto.` },
            { id: 'virtual', valor: q.fv * (1 - 1 / q.m), error: 'LE-VIRTUAL', siFuera: t => `Plantear la ecuación está bien, pero en una pantalla la imagen es real: m es negativo. Con m positivo sale ${t}.` },
          ], cmS),
          solucion: { texto: ['Con ', DI, ` = ${q.m} · `, DO, ' en la ecuación:'], ecuacion: [DO, ` = ${f(q.fv)} · ${q.m + 1} / ${q.m} = `, pO(cmS(q.d))] } };
      },
    },
  };

  // =====================================================================================================================
  // Idea 6: ecuación del fabricante y potencia. Una lente de anteojos vista de canto: un haz paralelo la atraviesa y se
  // junta en su foco, que sale de focoFab. Se reserva: la lupa sumergida en agua (Predice; FAB-AIRE, FAB-INVERSA y
  // FAB-DIVERGE, hipótesis).
  // =====================================================================================================================
  const V6 = { x0: -14, x1: 56, y0: -25, y1: 25 };
  const V6B = { x0: -12, x1: 48, y0: -21, y1: 21 };
  // Un haz paralelo que llega por la izquierda a una lente en x = 0 y se junta en x = fv (o se abre desde x = fv < 0).
  function haz(fv, o = {}) {
    const v = o.vista || V6, alto = o.alto || 13, ys = o.ys || [4.5, 2.25, -2.25, -4.5];
    const lineas = [{ puntos: [[v.x0 + 0.3, 0], [v.x1 - 0.3, 0]], grosor: 1, op: 0.45 }];
    for (const y of ys) {
      lineas.push({ puntos: [[v.x0 + 0.5, y], [0, y]], grosor: 1.6, puntas: [0.5] });
      if (o.oculta) continue;
      // Con la regla debajo (vista V6), un haz que se abre mucho después del foco se corta antes de llegar a ella.
      const tope = v === V6 && !o.preg && fv > 0 ? fv * (1 + (alto / 2 + 1.5) / Math.abs(y)) : Infinity;
      const x2 = Math.min(v.x1 - 0.3, tope), s = recorta(v, [0, y], [x2, y - y * x2 / fv]);
      if (s) lineas.push({ puntos: s, grosor: 1.6, puntas: [0.35] });
      if (fv < 0) { const a = recorta(v, [0, y], [fv, 0]); if (a) lineas.push({ puntos: a, grosor: 1.2, punteada: true, op: 0.8 }); }
    }
    const d = { vista: v, lineas, lentes: [{ x: 0, y: 0, alto, tipo: fv > 0 ? 'convergente' : 'divergente', grosor: o.grosor === undefined ? 0.6 : o.grosor }],
      puntos: [], cotas: [], textos: (o.textos || []).slice(), medios: o.medio ? [o.medio] : [] };
    if (!o.oculta && fv > v.x0 + 0.5 && fv < v.x1 - 0.5) {
      d.puntos.push({ x: fv, y: 0, r: 3.5, color: 'i' });
      d.cotas.push({ de: [0, -alto / 2 - 2.5], a: [fv, -alto / 2 - 2.5], texto: o.rotF || `f = ${f(fv, 1)} cm`, color: 'i', lado: -1,
        ancla: Math.abs(fv) * escala(v) < 80 ? 'start' : undefined });
    }
    // Regla en centímetros bajo la lente (segunda auditoría, 23 dic). En celular, la app achica la figura fija de «Juega»
    // (a 390 × 844, al 85 % de la de «Lee»), y un foco de 25 cm medía en pantalla casi lo mismo que el de 20 cm de la
    // tarjeta anterior. Con la regla, cada foco se lee contra sus marcas, que se achican con él.
    if (v === V6 && !o.preg) {
      const yR = -alto / 2 - 11;
      d.lineas.push({ puntos: [[0, yR], [50, yR]], grosor: 1, op: 0.6 });
      for (let x = 0; x <= 50; x += 10) {
        d.lineas.push({ puntos: [[x, yR], [x, yR + 1.4]], grosor: 1, op: 0.6 });
        d.textos.push({ x, y: yR - 3.6, t: x === 50 ? '50 cm' : String(x), ancla: 'middle', tam: 11, peso: 500 });
      }
    }
    // La pregunta de un ejemplo: flecha corta de largo fijo desde la lente, que no dice dónde cae el foco.
    if (o.preg) d.flechas = [{ de: [0, alto / 2 + 1], ang: 0, px: 40, color: 'i', punteada: true, texto: o.preg }];
    d.alt = o.alt;
    return FIG(d);
  }
  const grosorDe = R => Math.min(1, 10 / Math.abs(R));
  const juegoFab = val => { const fv = focoFab(val.n, 1, val.R, val.R);
    return haz(fv, { grosor: grosorDe(val.R), textos: [{ x: -7, y: 14, t: `n = ${f(val.n, 1)}` }, { x: -7, y: 10.5, t: `R = ${f(val.R)} cm` }],
      alt: `Una lente biconvexa de índice ${f(val.n, 1)} y caras de radio ${f(val.R)} cm junta el haz paralelo a ${f(fv, 1)} cm: su potencia es ${f(100 / fv, 1)} D.` }); };
  const N_AGUA6 = 4 / 3, F_AIRE = 10, F_AGUA = focoFab(1.5, N_AGUA6, 10, 10);   // la lupa de f = 10 cm tiene R = 10 cm
  const aguaMedio = { x0: V6B.x0 + 0.2, x1: V6B.x1 - 0.2, y0: V6B.y0 + 0.2, y1: V6B.y1 - 0.2, op: 0.12, texto: 'agua', tx: V6B.x0 + 4, ty: V6B.y1 - 3 };
  const sumergidaFig = revela => haz(revela ? F_AGUA : F_AIRE, { vista: V6B, medio: aguaMedio, oculta: !revela, rotF: revela ? undefined : '',
    textos: revela ? [] : [{ x: 24, y: 5, t: '?', peso: 700, tam: 16 }],
    alt: revela ? 'La lupa dentro del agua: el haz se dobla menos y se junta mucho más lejos, a 40 cm de la lente.'
      : 'La lupa sumergida en agua; el haz paralelo llega desde la izquierda y falta ver dónde se junta.' });

  // Ejemplos de la idea 6. Cuentas rehechas aparte en optica-geometrica.test.js (con focoFab): 1/0,5; 1/0,25; 1/−2;
  // (1,5; 20; 20) → 20; (1,5; 10; plana) → 20; (1,6; 30; 20) → 20; (1,5; −20; −20) → −20; 3 − 1; (1,5 en 1,25; 20) →
  // 50 cm; (1,5; 25; 25) → 4 D. Nivel 3: (1,5; 40; 40) → 40 cm; 4 + (−2,5); solo I y III; (1,6; 15; plana) → 25 cm y
  // 4 D; −2,5 D. Letras de nivel 3: C, E, A, D, B.
  const EJEMPLOS_FAB = [
    { nivel: 1, titulo: 'De metros a dioptrías',
      enunciado: ['Una lupa tiene distancia focal ', FF, ' = 0,5 m. ¿Cuál es su potencia?'],
      datos: [D.P],
      solucion: [{ texto: 'La potencia es la inversa de f en metros:', ecuacion: [PP, ' = ', frac('1', '0,5'), ' = ', pF('2 D')] }],
      respuesta: [PP, ' = ', pF('2 D')] },
    { nivel: 1, titulo: 'Primero a metros',
      enunciado: ['Una lente convergente tiene ', FF, ' = 25 cm. ¿Cuál es su potencia en dioptrías?'],
      datos: [D.P, D.cm],
      solucion: [{ texto: 'Se pasa f a metros, 25 cm = 0,25 m, y se invierte:', ecuacion: [PP, ' = ', frac('1', '0,25'), ' = ', pF('4 D')] }],
      respuesta: [PP, ' = ', pF('4 D')] },
    { nivel: 1, titulo: 'Una receta de −2 D',
      enunciado: ['La receta de unos anteojos dice −2 D. ¿Cuál es la distancia focal de esas lentes, y qué tipo de lente son?'],
      datos: [D.P, D.signos],
      solucion: [{ texto: 'Se invierte la potencia:', ecuacion: [FF, ' = ', frac('1', '−2'), ' = ', pI('−0,5 m')] }, { texto: 'La distancia focal es negativa: son lentes divergentes, que se usan para la miopía.' }],
      respuesta: [FF, ' = ', pI('−0,5 m'), ': divergentes'] },
    { nivel: 1, titulo: 'Una lente biconvexa',
      figura: haz(20, { grosor: 0.5, oculta: true, textos: [{ x: -7, y: 14, t: 'n = 1,5' }, { x: -7, y: 10.5, t: 'R = 20 cm' }], preg: 'f = ?',
        alt: 'Una lente biconvexa de vidrio de índice 1,5, con caras de radio 20 cm; falta hallar dónde junta el haz.' }),
      enunciado: ['Una lente biconvexa de vidrio de índice 1,5 tiene sus dos caras de radio 20 cm. ¿Cuál es su distancia focal en el aire?'],
      datos: [D.fab, D.Rsig, D.aire],
      solucion: [
        { texto: 'Las dos caras son convexas, así que los dos radios son positivos:', ecuacion: [frac('1', FF), ' = (1,5 − 1)(', frac('1', '20'), ' + ', frac('1', '20'), ') = ', frac('1', '20')] },
        { texto: 'Se invierte:', ecuacion: [FF, ' = ', pI('20 cm')] },
      ],
      respuesta: [FF, ' = ', pI('20 cm')] },
    { nivel: 1, titulo: 'Una cara plana',
      enunciado: ['Una lente planoconvexa de índice 1,5 tiene su cara curva de radio 10 cm. ¿Cuál es su distancia focal en el aire?'],
      datos: [D.fab, D.Rsig, D.aire],
      solucion: [
        { texto: 'La cara plana no suma:', ecuacion: [frac('1', FF), ' = (1,5 − 1) · ', frac('1', '10'), ' = ', frac('1', '20')] },
        { texto: 'Se invierte:', ecuacion: [FF, ' = ', pI('20 cm')] },
      ],
      respuesta: [FF, ' = ', pI('20 cm')] },
    { nivel: 2, titulo: 'Dos caras distintas',
      enunciado: ['Una lente biconvexa de índice 1,6 tiene caras de radios 30 cm y 20 cm. ¿Cuál es su distancia focal, y su potencia?'],
      datos: [D.fab, D.Rsig, D.P],
      solucion: [
        { texto: 'Los dos radios son positivos:', ecuacion: [frac('1', FF), ' = 0,6 · (', frac('1', '30'), ' + ', frac('1', '20'), ') = ', frac('1', '20')] },
        { texto: 'Así que f = 20 cm = 0,2 m:', ecuacion: [PP, ' = ', frac('1', '0,2'), ' = ', pF('5 D')] },
      ],
      respuesta: [FF, ' = ', pI('20 cm'), ', ', PP, ' = ', pF('5 D')] },
    { nivel: 2, titulo: 'Una lente bicóncava',
      enunciado: ['Una lente bicóncava de índice 1,5 tiene sus dos caras de radio 20 cm. ¿Cuál es su distancia focal?'],
      datos: [D.fab, D.Rsig],
      solucion: [
        { texto: 'Las dos caras son cóncavas: los dos radios son negativos.', ecuacion: [frac('1', FF), ' = 0,5 · (−', frac('1', '20'), ' − ', frac('1', '20'), ') = −', frac('1', '20')] },
        { texto: 'Se invierte:', ecuacion: [FF, ' = ', pI('−20 cm'), ': divergente'] },
      ],
      respuesta: [FF, ' = ', pI('−20 cm')] },
    { nivel: 2, titulo: 'Dos lentes juntas',
      enunciado: ['Una lente de +3 D se pega a otra de −1 D. ¿Cuál es la distancia focal del par?'],
      datos: [D.suma, D.P],
      solucion: [
        { texto: 'Las potencias se suman:', ecuacion: [PP, ' = 3 + (−1) = 2 D'] },
        { texto: 'Se invierte:', ecuacion: [FF, ' = ', frac('1', '2'), ' = ', pI('0,5 m')] },
      ],
      respuesta: [FF, ' = ', pI('0,5 m'), ' = 50 cm'] },
    { nivel: 2, titulo: 'Una lente dentro de un líquido',
      enunciado: ['Una lente biconvexa de índice 1,5, con caras de radio 20 cm, se sumerge en un líquido de índice 1,25. ¿Cuál es ahora su distancia focal?'],
      datos: [D.fab, D.Rsig],
      solucion: [
        { texto: ['Ahora ', NL, ' / ', NM, ' = 1,5 / 1,25 = 1,2:'], ecuacion: [frac('1', FF), ' = (1,2 − 1)(', frac('1', '20'), ' + ', frac('1', '20'), ') = ', frac('1', '50')] },
        { texto: 'Se invierte:', ecuacion: [FF, ' = ', pI('50 cm')] },
      ],
      respuesta: [FF, ' = ', pI('50 cm')] },
    { nivel: 2, titulo: 'La potencia desde los radios',
      enunciado: ['Una lente biconvexa de índice 1,5 tiene sus dos caras de radio 25 cm. ¿Cuál es su potencia en el aire?'],
      datos: [D.fab, D.Rsig, D.P],
      solucion: [
        { texto: 'Primero el foco:', ecuacion: [frac('1', FF), ' = 0,5 · ', frac('2', '25'), ' = ', frac('1', '25'), '  →  ', FF, ' = 25 cm = 0,25 m'] },
        { texto: 'La potencia:', ecuacion: [PP, ' = ', frac('1', '0,25'), ' = ', pF('4 D')] },
      ],
      respuesta: [PP, ' = ', pF('4 D')] },
    { nivel: 3, titulo: 'Caras más planas',
      enunciado: ['Una lente biconvexa de índice 1,5 tiene sus dos caras de radio 40 cm. ¿Cuál es su distancia focal en el aire?'],
      alternativas: ['20 cm', '80 cm', '40 cm', '−40 cm', '26,7 cm'],
      datos: [D.fab, D.Rsig, D.aire],
      solucion: [
        { texto: 'Los dos radios son positivos:', ecuacion: [frac('1', FF), ' = 0,5 · ', frac('2', '40'), ' = ', frac('1', '40'), '  →  ', FF, ' = ', pI('40 cm')] },
        { texto: '20 cm es la mitad del radio, como en un espejo; 80 cm cuenta una sola cara; −40 cm toma los radios negativos; 26,7 cm usa n = 1,5 en vez de n − 1 y cuenta una sola cara.' },
      ],
      respuesta: [neg('C'), ', 40 cm'] },
    { nivel: 3, titulo: 'Un par de lentes',
      enunciado: ['Una lente de ', FF, ' = 25 cm se pega a una divergente de ', FF, ' = −40 cm. ¿Cuál es la potencia del par?'],
      alternativas: ['−15 D', '6,5 D', '0,015 D', '−1,5 D', '1,5 D'],
      datos: [D.suma, D.P, D.cm],
      solucion: [
        { texto: 'En metros, las potencias son 1/0,25 = 4 D y 1/(−0,4) = −2,5 D. Se suman:', ecuacion: [PP, ' = 4 + (−2,5) = ', pF('1,5 D')] },
        { texto: '−15 D suma los focos en centímetros; 6,5 D olvida el signo de la divergente; 0,015 D suma 1/25 y −1/40 en centímetros, sin pasar a metros; −1,5 D cambia el signo del resultado.' },
      ],
      respuesta: [neg('E'), ', 1,5 D'] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre la potencia',
      enunciado: ['I. Una lente de −4 D es divergente. II. Si una lente se curva más, su potencia baja. III. Una lente de 4 D tiene f = 25 cm. ¿Cuáles son verdaderas?'],
      alternativas: ['I y III', 'Solo I', 'Las tres', 'II y III', 'Solo III'],
      datos: [D.P, D.fab],
      solucion: [
        { texto: 'I es verdadera: la potencia negativa es de una divergente. II es falsa: con radios menores, 1/f crece y la potencia sube. III es verdadera: 1/4 m = 25 cm.' },
        { texto: '«Solo I» y «Solo III» dejan una verdadera; «Las tres» y «II y III» aceptan II.' },
      ],
      respuesta: [neg('A'), ', I y III'] },
    { nivel: 3, titulo: 'Una planoconvexa de índice 1,6',
      enunciado: ['Una lente planoconvexa de índice 1,6 tiene su cara curva de radio 15 cm. ¿Cuál es su potencia en el aire?'],
      alternativas: ['8 D', '25 D', '10,7 D', '4 D', '6,7 D'],
      datos: [D.fab, D.Rsig, D.P, D.aire],
      solucion: [
        { texto: 'La cara plana tiene radio infinito: su 1/R es 0 y no suma.', ecuacion: [frac('1', FF), ' = 0,6 · ', frac('1', '15'), ' = ', frac('1', '25'), '  →  ', FF, ' = 25 cm'] },
        { texto: 'En metros, f = 0,25 m:', ecuacion: [PP, ' = ', frac('1', '0,25'), ' = ', pF('4 D')] },
        { texto: '8 D cuenta dos caras curvas; 25 D toma los 25 cm del foco como si fueran dioptrías; unos 10,7 D usan n = 1,6 en vez de n − 1; unos 6,7 D salen de 1/0,15, el radio en vez del foco.' },
      ],
      respuesta: [neg('D'), ', 4 D'] },
    { nivel: 3, titulo: 'Los anteojos de Pedro',
      enunciado: ['Las lentes de Pedro son divergentes, con ', FF, ' = −40 cm. ¿Qué potencia dice su receta?'],
      alternativas: ['2,5 D', '−2,5 D', '−0,4 D', '−40 D', '−0,025 D'],
      datos: [D.P, D.cm],
      solucion: [
        { texto: 'En metros, f = −0,4 m:', ecuacion: [PP, ' = ', frac('1', '−0,4'), ' = ', pF('−2,5 D')] },
        { texto: '2,5 D pierde el signo; −0,4 D no invierte; −40 D usa los centímetros sin invertir; −0,025 D invierte los centímetros.' },
      ],
      respuesta: [neg('B'), ', −2,5 D'] },
  ];

  // Así se resuelve y Ahora tú: el foco con la ecuación del fabricante; la potencia de una lente simétrica; dos lentes
  // juntas. Listas distintas para «Así se resuelve» y «Ahora tú». Las lentes se nombran por sus caras.
  const P_INF = Infinity;
  const FOCO_RES = [{ n: 1.5, R1: 20, R2: 20 }, { n: 1.6, R1: 30, R2: P_INF }];
  const FOCO_AT = [{ n: 1.5, R1: 10, R2: 10 }, { n: 1.5, R1: 30, R2: P_INF }, { n: 1.6, R1: 20, R2: 30 }, { n: 1.5, R1: -20, R2: -20 }, { n: 1.8, R1: 40, R2: 40 }, { n: 1.4, R1: 20, R2: P_INF }, { n: 1.5, R1: 15, R2: 30 }, { n: 1.6, R1: -30, R2: -30 }];
  const POT_RES = [{ n: 1.5, R: 25 }, { n: 1.6, R: 24 }];
  const POT_AT = [{ n: 1.5, R: 50 }, { n: 1.5, R: 20 }, { n: 1.5, R: 10 }, { n: 1.8, R: 40 }, { n: 1.6, R: 60 }, { n: 1.5, R: -25 }, { n: 1.5, R: -50 }, { n: 1.6, R: -30 }];
  const SUMA_RES = [{ f1: 20, f2: -100 }, { f1: 25, f2: 100 }];
  const SUMA_AT = [{ f1: 50, f2: 50 }, { f1: 40, f2: 40 }, { f1: 10, f2: -20 }, { f1: 25, f2: -50 }, { f1: 50, f2: -100 }, { f1: 20, f2: -25 }, { f1: 10, f2: 40 }];
  const nombreLente = (R1, R2) => { const pl = !Number.isFinite(R2); return R1 > 0 ? (pl ? 'planoconvexa' : 'biconvexa') : (pl ? 'planocóncava' : 'bicóncava'); };
  function casoFab(tipo, r, resuelto) {
    if (tipo === 0) { const q = r.de(resuelto ? FOCO_RES : FOCO_AT); return Object.assign({ tipo, fv: focoFab(q.n, 1, q.R1, q.R2) }, q); }
    if (tipo === 1) { const q = r.de(resuelto ? POT_RES : POT_AT), fv = focoFab(q.n, 1, q.R, q.R); return Object.assign({ tipo, fv, P: 100 / fv }, q); }
    const q = r.de(resuelto ? SUMA_RES : SUMA_AT), P = 100 / q.f1 + 100 / q.f2;
    return Object.assign({ tipo, P, fv: 100 / P }, q);
  }
  const radios = q => (Number.isFinite(q.R2) ? (Math.abs(q.R1) === Math.abs(q.R2) ? `sus dos caras de radio ${f(Math.abs(q.R1))} cm` : `caras de radios ${f(Math.abs(q.R1))} cm y ${f(Math.abs(q.R2))} cm`) : `su cara curva de radio ${f(Math.abs(q.R1))} cm`);
  const enunFab = q => (q.tipo === 0 ? [`Una lente ${nombreLente(q.R1, q.R2)} de índice ${f(q.n, 1)} tiene ${radios(q)}. ¿Cuál es su distancia focal en el aire?`]
    : q.tipo === 1 ? [`Una lente ${nombreLente(q.R, q.R)} de índice ${f(q.n, 1)} tiene sus dos caras de radio ${f(Math.abs(q.R))} cm. ¿Cuál es su potencia en el aire?`]
      : ['Una lente de ', FF, ` = ${f(q.f1)} cm se pega a otra de `, FF, ` = ${f(q.f2)} cm. ¿Cuál es la distancia focal del par?`]);
  const datosFab = q => (q.tipo === 2 ? [D.suma, D.P, D.cm] : q.tipo === 1 ? [D.fab, D.Rsig, D.P] : [D.fab, D.Rsig, D.aire]);
  // 1/R con su signo: «1/20», «−1/20» o nada si la cara es plana.
  const termR = R => (R < 0 ? ['−', frac('1', f(-R))] : [frac('1', f(R))]);
  const cuentaFab = (n, R1, R2) => [frac('1', FF), ` = ${f(n - 1, 1)} · `, ...(Number.isFinite(R2) ? ['(', ...termR(R1), R2 < 0 ? ' − ' : ' + ', frac('1', f(Math.abs(R2))), ')'] : termR(R1))];
  const dioptS = x => `${f(x, 2)} D`;

  const fab = {
    id: 'fabricante',
    titulo: 'Fabricante y dioptrías',
    pregunta: '¿De qué depende el foco de una lente, y qué mide una dioptría?',
    temas: ['Ecuación del fabricante y potencia de una lente'],
    pieza: 'fis-optica',
    aprendizaje: 'El foco depende del vidrio, del medio y de la curva de las caras; la potencia, P = 1/f, se mide en dioptrías.',
    actividad: 'Cambiar la curva y el vidrio de una lente y mirar dónde junta la luz.',
    lee: {
      tarjetas: [
        { titulo: 'Cómo se fabrica el foco', texto: ['Quien talla una lente decide dos cosas: cuánto se curvan sus caras, medido con el radio R de cada una, y de qué vidrio es, medido con su índice. La ecuación del fabricante junta las dos para dar la distancia focal.'],
          dibujo: haz(20, { grosor: 0.5, alt: 'Un haz paralelo atraviesa una lente biconvexa y se junta en su foco, a 20 cm.' }) },
        { titulo: 'La potencia', texto: ['El óptico no habla de distancia focal sino de potencia, ', PP, ', que es la inversa de ', FF, ' medida en metros. Se mide en dioptrías (D): una lente de 1 D tiene su foco a 1 m, y la potencia de una divergente es negativa.'] },
      ],
    },
    ejemplos: EJEMPLOS_FAB,
    juega: {
      pieza: 'fis-optica',
      consigna: 'Un haz paralelo atraviesa una lente biconvexa en el aire. Tú cambias el radio de sus caras y el índice del vidrio.',
      mision: {
        texto: 'Fabrica una lente de 5 D, es decir, de foco 20 cm.',
        logrado: val => Math.abs(focoFab(val.n, 1, val.R, val.R) - 20) < 1e-6,
        bien: 'Listo: con ese vidrio y esa curva, el haz se junta a 0,2 m.',
        pista: 'Prueba primero con el vidrio de índice 1,5 y busca el radio.',
      },
      voz: '¿Qué pasa con el foco cuando la lente se curva más?',
      leyenda: [
        { s: 'R', t: 'radio de curvatura de cada cara' },
        { s: 'n', t: 'índice del vidrio de la lente' },
        { s: FF, t: 'distancia focal: hasta donde se junta el haz' },
        { s: PP, t: 'potencia, en dioptrías' },
      ],
      controles: [
        { id: 'R', etiqueta: 'Radio de las caras', min: 10, max: 40, paso: 5, inicio: 30, unidad: 'cm', decimales: 0 },
        { id: 'n', etiqueta: 'Índice del vidrio', min: 1.4, max: 1.8, paso: 0.1, inicio: 1.6, decimales: 1 },
      ],
      dibujo: val => juegoFab(val),
      lectura: val => { const fv = focoFab(val.n, 1, val.R, val.R); return [FF, ` ${exacto(fv, 1) ? '=' : '≈'} ${f(fv, 1)} cm, así que `, PP, ` ${exacto(100 / fv, 1) ? '=' : '≈'} ${f(100 / fv, 1)} D`]; },
      minimo: 4,
    },
    predice: {
      pregunta: 'Una lupa de vidrio tiene su foco a 10 cm en el aire. La sumerges en una pecera llena de agua y le haces llegar el mismo haz paralelo. ¿Dónde se junta ahora la luz?',
      datos: ['Índice del vidrio de la lupa: 1,5', 'Índice del agua: 4/3'],
      opciones: [
        { id: 'c', texto: 'Mucho más lejos: a 40 cm de la lupa', correcta: true },
        { id: 'igual', texto: 'En el mismo lugar: a 10 cm', error: 'FAB-AIRE',
          siFuera: 'Es cierto que la lupa no cambió de forma. Pero el foco depende de cuánto más denso es el vidrio que lo que lo rodea, y el agua se parece más al vidrio que el aire.' },
        { id: 'cerca', texto: 'Más cerca: a 7,5 cm', error: 'FAB-INVERSA',
          siFuera: 'Es cierto que el agua cambia el foco. Pero lo aleja: la luz se dobla menos al pasar del agua al vidrio que al pasar del aire al vidrio.' },
        { id: 'abre', texto: 'Ya no se junta: los rayos se abren', error: 'FAB-DIVERGE',
          siFuera: 'Es cierto que la lupa pierde fuerza en el agua. Pero el vidrio sigue siendo más denso que el agua, así que la lupa sigue juntando la luz.' },
      ],
      dibujo: sumergidaFig(false),
      revelar: sumergidaFig(true),
      coincide: 'Coincide: dentro del agua, la lupa sigue siendo convergente, pero junta la luz cuatro veces más lejos.',
    },
    mira: {
      haz: ['Curva más las caras', 'Compara los índices', 'Métela en el agua', 'Hunde las dos caras'],
      pieza: 'fis-optica',
      datos: { pasos: [
        haz(20, { grosor: 0.5, textos: [{ x: -7, y: 14, t: 'n = 1,5' }, { x: -7, y: 10.5, t: 'R = 20 cm' }], alt: 'Una lente biconvexa de índice 1,5 y caras de radio 20 cm junta el haz a 20 cm.' }).datos,
        haz(10, { grosor: 1, textos: [{ x: -7, y: 14, t: 'n = 1,5' }, { x: -7, y: 10.5, t: 'R = 10 cm' }], alt: 'Con caras de radio 10 cm, más curvas, la misma lente junta el haz a 10 cm.' }).datos,
        haz(F_AIRE, { vista: V6B, grosor: 1, alt: 'La lupa de f = 10 cm en el aire.' }).datos,
        haz(F_AGUA, { vista: V6B, grosor: 1, medio: aguaMedio, alt: 'La misma lupa en el agua junta el haz a 40 cm.' }).datos,
        // Paso 5 (lector en frío, 23 dic): la bicóncava se ve antes de pedirla en «Ahora tú». Misma escala que V6.
        haz(focoFab(1.5, 1, -20, -20), { vista: { x0: -30, x1: 40, y0: -25, y1: 25 }, grosor: 0.5, rotF: 'f = −20 cm',
          textos: [{ x: -28, y: 14, t: 'n = 1,5', ancla: 'start' }, { x: -28, y: 10.5, t: 'R = −20 cm en las dos caras', ancla: 'start' }],
          alt: 'Una lente bicóncava de índice 1,5 y caras de radio 20 cm abre el haz: los rayos parecen salir de un punto 20 cm antes de la lente.' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Con vidrio de índice 1,5 y caras de radio 20 cm, el haz se junta a 20 cm: la potencia es 5 D.', ecuacion: [frac('1', FF), ' = (1,5 − 1)(', frac('1', '20'), ' + ', frac('1', '20'), ') = ', frac('1', '20')] },
        { estado: { paso: 1 }, texto: 'Si las caras se curvan más, el radio baja a 10 cm y el foco se acerca a 10 cm: la potencia sube a 10 D.', ecuacion: [frac('1', FF), ' = 0,5 · ', frac('2', '10'), ' = ', frac('1', '10')] },
        { estado: { paso: 2 }, texto: 'Lo que cuenta es cuánto más grande es el índice del vidrio que el de lo que lo rodea: la razón menos 1. En el aire, 1,5 / 1 − 1 = 0,5.' },
        { estado: { paso: 3 }, texto: 'En el agua, 1,5 / (4/3) − 1 = 0,125, cuatro veces menos que 0,5: la luz se dobla menos y el foco se aleja cuatro veces.', ecuacion: [frac('0,5', '0,125'), ' = 4', SEP, FF, ' = 4 · 10 = 40 cm'] },
        { estado: { paso: 4 }, texto: 'Una lente bicóncava tiene las dos caras hundidas: sus dos radios son negativos y f sale negativa. Abre el haz, como si saliera de un punto antes de la lente: es divergente.', ecuacion: [frac('1', FF), ' = 0,5 · (−', frac('1', '20'), ' − ', frac('1', '20'), ') = −', frac('1', '20')] },
      ],
    },
    regla: {
      texto: 'El foco de una lente delgada depende de los radios de sus caras y de cuánto mayor es el índice de la lente que el del medio. La potencia es la inversa del foco en metros y se mide en dioptrías; dos lentes juntas suman sus potencias.',
      ecuacion: [frac('1', FF), ' = (', frac(NL, NM), ' − 1)(', frac('1', R1), ' + ', frac('1', R2), ')', SEP, PP, ' = ', frac('1', FF)],
      condicion: 'la lente es delgada, R es positivo en una cara convexa y f va en metros para P.',
      voz: 'Más curva, más potencia; más parecido al medio, menos.',
      dibujo: haz(20, { grosor: 0.5, textos: [{ x: -7, y: 14, t: 'n = 1,5' }, { x: -7, y: 10.5, t: 'R = 20 cm' }], alt: 'La lente biconvexa de índice 1,5 y radio 20 cm junta el haz a 20 cm: 5 D.' }),
    },
    mundo: {
      hecho: 'La córnea es la lente más fuerte del ojo',
      parrafos: [
        'De toda la potencia con que el ojo humano enfoca la luz, unas dos terceras partes las pone la córnea, la capa transparente del frente. El cristalino, que está detrás, aporta el resto y cambia de forma para enfocar de cerca.',
        'La córnea es tan potente porque su cara de adelante toca el aire, y la luz pasa del aire a un tejido de índice cercano a 1,38. El cristalino, en cambio, está rodeado de líquidos de índice parecido al suyo, y por eso dobla menos la luz.',
      ],
      pregunta: {
        texto: 'Al bucear sin máscara, todo se ve borroso. ¿Por qué?',
        opciones: [
          { id: 'c', texto: 'El agua toca la córnea y esta pierde casi toda su potencia', correcta: true },
          { id: 'sal', texto: 'La sal del agua irrita el ojo y lo nubla', error: 'FAB-IRRITA',
            siFuera: 'Es cierto que el agua de mar irrita los ojos. Pero bajo el agua de una piscina también se ve borroso: el problema es la luz, no la sal.' },
          { id: 'oscuro', texto: 'Bajo el agua llega muy poca luz', error: 'FAB-LUZ',
            siFuera: 'Es cierto que bajo el agua hay menos luz. Pero se ve borroso aun con buena luz, cerca de la superficie: la córnea ya no enfoca.' },
        ],
        porque: 'El índice del agua es muy parecido al de la córnea, así que la luz casi no se dobla al entrar al ojo. Una máscara deja aire delante de la córnea y le devuelve su potencia.',
      },
      fuente: '«Light and living matter», arXiv:2612.01287: la córnea, de índice 1,376, da unos dos tercios de la potencia del ojo.',
    },
    resuelve: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm + 900), q = casoFab(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: enunFab(q), datos: datosFab(q),
            pasos: [
              { tipo: 'pide', texto: ['Piden la distancia focal ', FF, ' de la lente en el aire.'] },
              { tipo: 'datos', texto: [`Índice ${f(q.n, 1)} en el aire, así que `, NL, ' / ', NM, ` − 1 = ${f(q.n - 1, 1)}. ${Number.isFinite(q.R2) ? `Las dos caras son ${q.R1 > 0 ? 'convexas' : 'cóncavas'}` : `La cara curva es ${q.R1 > 0 ? 'convexa' : 'cóncava'}`}, con R ${q.R1 > 0 ? 'positivo' : 'negativo'}.`] },
              { tipo: 'regla', texto: Number.isFinite(q.R2) ? 'La ecuación del fabricante suma las inversas de los dos radios, cada uno con su signo.' : 'La ecuación del fabricante: la cara plana no suma, porque su radio es infinito.', ecuacion: D.fab },
              { tipo: 'cuentas', texto: 'Con los datos, y se invierte al final:', ecuacion: [...cuentaFab(q.n, q.R1, q.R2), '  →  ', FF, ' = ', pI(cmS(q.fv))] },
              { tipo: 'sentido', texto: q.fv > 0 ? 'Positiva: la lente es convergente, como corresponde a caras convexas.' : 'Negativa: la lente es divergente, como corresponde a caras cóncavas.' },
            ],
            respuesta: [FF, ' = ', pI(cmS(q.fv))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: enunFab(q), datos: datosFab(q),
            pasos: [
              { tipo: 'pide', texto: ['Piden la potencia ', PP, ', en dioptrías.'] },
              { tipo: 'datos', texto: `Índice ${f(q.n, 1)} en el aire; dos caras de radio ${f(q.R)} cm, ${q.R > 0 ? 'positivo porque son convexas' : 'negativo porque son cóncavas'}.` },
              { tipo: 'regla', texto: 'Primero el foco con la ecuación del fabricante; después la potencia, con el foco en metros.', ecuacion: [PP, ' = ', frac('1', FF)] },
              { tipo: 'cuentas', texto: 'El foco y la potencia:', ecuacion: [...cuentaFab(q.n, q.R, q.R), '  →  ', FF, ` = ${cmS(q.fv)}`, SEP, PP, ' = ', frac('1', f(q.fv / 100, 2)), ' = ', pF(dioptS(q.P))] },
              { tipo: 'sentido', texto: q.P > 0 ? `${f(q.P)} dioptrías positivas: una lente convergente, como las de los anteojos para leer.` : `Potencia negativa: una lente divergente, como las de los anteojos para la miopía.` },
            ],
            respuesta: [PP, ' = ', pF(dioptS(q.P))],
          };
        }
        return {
          enunciado: enunFab(q), datos: datosFab(q),
          pasos: [
            { tipo: 'pide', texto: ['Piden la distancia focal del par de lentes.'] },
            { tipo: 'datos', texto: `En metros, los focos son ${f(q.f1 / 100, 2)} m y ${f(q.f2 / 100, 2)} m.` },
            { tipo: 'regla', texto: 'Dos lentes delgadas juntas suman sus potencias; el foco del par es la inversa de esa suma.', ecuacion: [PP, ' = ', sub('P', '1'), ' + ', sub('P', '2')] },
            { tipo: 'cuentas', texto: 'Las potencias, su suma y el foco:', ecuacion: [`${f(100 / q.f1)} + (${f(100 / q.f2)}) = ${f(q.P)} D`, SEP, FF, ` = 1 / ${f(q.P)} m = `, pI(cmS(q.fv))] },
            { tipo: 'sentido', texto: q.f2 < 0 ? 'La divergente le resta potencia a la otra, así que el par junta la luz más lejos.' : 'Las dos suman potencia, así que el par junta la luz más cerca que cada una sola.' },
          ],
          respuesta: [FF, ' = ', pI(cmS(q.fv))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-optica',
      generar(sm) {
        const r = azar(sm), q = casoFab((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          const s = inv(q.R1) + inv(q.R2);
          return { pregunta: enunFab(q), datos: datosFab(q),
            opciones: opciones(q.fv, [
              { id: 'n', valor: 1 / (q.n * s), error: 'FAB-N', siFuera: t => `Sumar las inversas de los radios está bien, pero se multiplica por n − 1, no por n. Con n sale ${t}.` },
              { id: 'signo', valor: -q.fv, error: 'FAB-SIGNO', siFuera: t => `La cuenta está bien, pero el signo dice si la lente junta o abre la luz. Con el signo cambiado sale ${t}.` },
              Number.isFinite(q.R2)
                ? { id: 'una', valor: 1 / ((q.n - 1) * inv(q.R1)), error: 'FAB-UNA', siFuera: t => `Usar n − 1 está bien, pero las dos caras curvas suman. Con una sola sale ${t}.` }
                : { id: 'dos', valor: 1 / ((q.n - 1) * 2 * inv(q.R1)), error: 'FAB-PLANA', siFuera: t => `Usar n − 1 está bien, pero la cara plana no suma. Contándola como curva sale ${t}.` },
            ], cmS),
            solucion: { texto: 'La ecuación del fabricante, y se invierte:', ecuacion: [...cuentaFab(q.n, q.R1, q.R2), '  →  ', FF, ' = ', pI(cmS(q.fv))] } };
        }
        if (q.tipo === 1) {
          return { pregunta: enunFab(q), datos: datosFab(q),
            opciones: opciones(q.P, [
              { id: 'cm', valor: 1 / q.fv, error: 'FAB-CM', siFuera: t => `Hallar el foco está bien, pero la potencia usa el foco en metros. Con centímetros sale ${t}.` },
              { id: 'signo', valor: -q.P, error: 'FAB-SIGNO', siFuera: t => `El tamaño está bien, pero el signo dice si la lente junta o abre la luz. Con el signo cambiado sale ${t}.` },
              { id: 'n', valor: 100 * q.n * 2 / q.R, error: 'FAB-N', siFuera: t => `Usar las dos caras está bien, pero se multiplica por n − 1, no por n. Con n sale ${t}.` },
            ], dioptS),
            solucion: { texto: 'El foco, y su inversa en metros:', ecuacion: [...cuentaFab(q.n, q.R, q.R), '  →  ', FF, ` = ${cmS(q.fv)}`, SEP, PP, ' = ', pF(dioptS(q.P))] } };
        }
        return { pregunta: enunFab(q), datos: datosFab(q),
          opciones: opciones(q.fv, [
            { id: 'focos', valor: q.f1 + q.f2, error: 'FAB-FOCOS', siFuera: t => `Juntar las dos lentes está bien, pero se suman sus potencias, no sus focos. Sumando focos sale ${t}.` },
            q.f2 < 0
              ? { id: 'signo', valor: 100 / (100 / q.f1 + Math.abs(100 / q.f2)), error: 'FAB-SIGNO', siFuera: t => `Sumar potencias está bien, pero la de una divergente es negativa. Sin su signo sale ${t}.` }
              : { id: 'invertir', valor: q.P, error: 'FAB-INVERTIR', siFuera: t => `Sumar potencias está bien, pero ${f(q.P)} D es la potencia del par, no su foco: falta invertirla. Sin invertir sale ${t}.` },
            { id: 'media', valor: (q.f1 + q.f2) / 2, error: 'FAB-MEDIA', siFuera: t => `Combinar los dos focos está bien, pero no se promedian: se suman las potencias. El promedio da ${t}.` },
          ], cmS),
          solucion: { texto: 'Se suman las potencias y se invierte:', ecuacion: [`${f(100 / q.f1)} + (${f(100 / q.f2)}) = ${f(q.P)} D`, SEP, FF, ' = ', pI(cmS(q.fv))] } };
      },
    },
  };

  // =====================================================================================================================
  // Glosario (docs/teoria.md, 4d): cada término entra en la primera idea que lo usa. Ninguna definición ni ejemplo trae
  // la respuesta de una Predice (regla glosario-predice). «Foco» no se define: en el curso también es la bombilla.
  // =====================================================================================================================
  const GLOSARIO = [
    { termino: 'refracción', formas: ['refracción', 'refracta', 'refractan', 'se refracta'],
      def: 'Cambio de dirección de la luz al pasar de un material transparente a otro, porque cambia su rapidez.',
      simple: 'Cuando la luz se dobla al pasar de un material a otro.',
      ejemplos: ['Un lápiz dentro de un vaso con agua parece quebrado.', 'Una piscina parece menos honda de lo que es.', 'Un prisma de vidrio desvía un rayo de luz.'],
      ver: ['recta normal'] },
    { termino: 'recta normal', formas: ['recta normal', 'rectas normales', 'la normal'],
      def: 'Línea perpendicular a la superficie en el punto donde llega el rayo. Desde ella se miden los ángulos.',
      simple: 'La línea que sale derecha, a 90°, de la superficie.',
      ejemplos: ['Sobre el agua quieta, la normal es vertical.', 'En un espejo de pared, la normal es horizontal.', 'Un rayo que llega por la normal no se dobla.'],
      ver: ['refracción'] },
    { termino: 'ángulo crítico', simbolo: 'θc', formas: ['ángulo crítico', 'ángulos críticos', 'ángulo límite'],
      def: 'Ángulo de llegada con el que el rayo sale rasante, al ir hacia un material de índice menor.',
      simple: 'El ángulo con el que la luz apenas logra salir, rasante.',
      ejemplos: ['Del vidrio al aire: unos 41,8°.', 'Del diamante al aire: unos 24,4°.', 'Del aire al agua no hay ángulo crítico.'],
      ver: ['reflexión total'] },
    { termino: 'reflexión total', formas: ['reflexión total', 'reflexión interna total'],
      def: 'Con un ángulo mayor que el crítico, la luz que va hacia un índice menor no pasa: rebota toda.',
      simple: 'Cuando la luz no puede salir y rebota entera.',
      ejemplos: ['La luz viaja así dentro de una fibra óptica.', 'Los prismas de unos binoculares la usan como espejo.', 'Un diamante bien tallado brilla por ella.'],
      ver: ['ángulo crítico'] },
    { termino: 'espejo plano', formas: ['espejo plano', 'espejos planos'],
      def: 'Superficie lisa y plana que refleja la luz. Su imagen es derecha, del mismo tamaño y queda detrás.',
      simple: 'Un espejo común, liso y sin curva.',
      ejemplos: ['El espejo del baño.', 'El espejo de cuerpo entero de un ropero.', 'Una vitrina oscura que refleja la calle.'],
      ver: ['imagen virtual'] },
    { termino: 'imagen virtual', formas: ['imagen virtual', 'imágenes virtuales'],
      def: 'Imagen donde los rayos solo parecen juntarse: se ve, pero no se puede recoger en una pantalla.',
      simple: 'Una imagen que se ve, pero no sale en una pantalla.',
      ejemplos: ['Tu cara en un espejo plano.', 'Una letra vista con una lupa.', 'Un auto en el retrovisor del copiloto.'],
      ver: ['imagen real'] },
    { termino: 'espejo cóncavo', formas: ['espejo cóncavo', 'espejos cóncavos'],
      def: 'Espejo curvo hacia adentro, como el interior de una cuchara. Junta en su foco los rayos que llegan paralelos.',
      simple: 'Un espejo hundido, como el interior de una cuchara.',
      ejemplos: ['Un espejo de maquillaje que agranda la cara.', 'El reflector de una linterna.', 'La antena parabólica refleja ondas igual.'],
      ver: ['espejo convexo', 'distancia focal'] },
    { termino: 'espejo convexo', formas: ['espejo convexo', 'espejos convexos'],
      def: 'Espejo curvo hacia afuera, como el dorso de una cuchara. Separa los rayos y da imágenes más pequeñas.',
      simple: 'Un espejo abombado, como el dorso de una cuchara.',
      ejemplos: ['El espejo de una esquina de la tienda.', 'Los espejos de las curvas cerradas de una carretera.', 'Una esfera navideña brillante.'],
      ver: ['espejo cóncavo'] },
    { termino: 'distancia focal', simbolo: 'f', medida: 'cm', formas: ['distancia focal', 'distancias focales'],
      def: 'Distancia del espejo o la lente a su foco: positiva si junta los rayos, negativa si los separa.',
      simple: 'La distancia hasta el punto donde se juntan los rayos.',
      ejemplos: ['Un espejo de radio 30 cm tiene f = 15 cm.', 'Una lupa común tiene unos 10 cm.', 'Un espejo convexo de radio 40 cm tiene f = −20 cm.'],
      ver: ['espejo cóncavo'] },
    { termino: 'imagen real', formas: ['imagen real', 'imágenes reales'],
      def: 'Imagen donde los rayos sí se juntan: se puede recoger en una pantalla.',
      simple: 'Una imagen que se puede proyectar en una pantalla.',
      ejemplos: ['La de un proyector sobre la pared.', 'La que se forma en el sensor de una cámara.', 'La que se forma en la retina del ojo.'],
      ver: ['imagen virtual'] },
    { termino: 'lente convergente', formas: ['lente convergente', 'lentes convergentes'],
      def: 'Lente más gruesa en el centro que en los bordes. Junta los rayos paralelos y su f es positiva.',
      simple: 'Una lente gruesa en el centro, como una lupa.',
      ejemplos: ['Una lupa.', 'La lente de un proyector.', 'Los anteojos para leer de cerca.'],
      ver: ['lente divergente', 'distancia focal'] },
    { termino: 'lente divergente', formas: ['lente divergente', 'lentes divergentes'],
      def: 'Lente más delgada en el centro que en los bordes. Separa los rayos paralelos y su f es negativa.',
      simple: 'Una lente delgada en el centro, que separa la luz.',
      ejemplos: ['Los anteojos para la miopía.', 'La mirilla de una puerta.', 'Una lente bicóncava de laboratorio.'],
      ver: ['lente convergente'] },
    { termino: 'ecuación del fabricante', formas: ['ecuación del fabricante'],
      def: 'Da la distancia focal de una lente según los radios de sus caras y los índices de lente y medio.',
      simple: 'La fórmula que dice el foco según la forma y el vidrio.',
      ejemplos: ['Con ella se tallan las lentes de unos anteojos.', 'Vidrio 1,5 y radios de 20 cm: f = 20 cm.', 'Planoconvexa de índice 1,5 y radio 10 cm: f = 20 cm.'],
      ver: ['potencia de una lente'] },
    { termino: 'potencia de una lente', simbolo: 'P', medida: 'D', formas: ['potencia de una lente', 'potencia de la lente', 'potencia'],
      def: 'Inversa de la distancia focal medida en metros. Dice cuánto dobla la luz la lente.',
      simple: 'Cuánto dobla la luz una lente: 1 / f, en metros.',
      ejemplos: ['f = 0,2 m: P = 5 D.', 'f = 0,5 m: P = 2 D.', 'Una lente divergente de f = −0,25 m: −4 D.'],
      ver: ['dioptría'] },
    { termino: 'dioptría', simbolo: 'D', formas: ['dioptría', 'dioptrías'],
      def: 'Unidad de la potencia de una lente: es la potencia de una lente con su foco a un metro.',
      simple: 'La unidad de la potencia de una lente.',
      ejemplos: ['Una receta de anteojos de +2 D.', 'Una lupa fuerte tiene unas 10 D.', 'Unos anteojos para la miopía de −3 D.'],
      ver: ['potencia de una lente'] },
  ];

  // Letras de la unidad (campo `letras`, regla letras-datos).
  const LETRAS = { 'θ₁': 'ángulo del rayo que llega, desde la normal', 'θ₂': 'ángulo del rayo que pasa (o del reflejado), desde la normal',
    θ_1: 'ángulo del rayo que llega, desde la normal', θ_2: 'ángulo del rayo que pasa, desde la normal', θ_c: 'ángulo crítico',
    'θ': 'ángulo entre dos espejos', n: 'índice de refracción', 'n₁': 'índice del medio de donde viene la luz', 'n₂': 'índice del otro medio',
    n_1: 'índice del medio de donde viene la luz', n_2: 'índice del otro medio', n_L: 'índice de la lente', n_M: 'índice del medio que rodea la lente',
    c: 'rapidez de la luz en el vacío, 3 × 10⁸ m/s', v: 'rapidez de la luz en el medio', 'dₒ': 'distancia del objeto al espejo o a la lente',
    'dᵢ': 'distancia de la imagen al espejo o a la lente', d_o: 'distancia del objeto', d_i: 'distancia de la imagen', f: 'distancia focal',
    R: 'radio de curvatura', 'R₁': 'radio de la primera cara', 'R₂': 'radio de la segunda cara', R_1: 'radio de la primera cara', R_2: 'radio de la segunda cara',
    'hₒ': 'altura del objeto', 'hᵢ': 'altura de la imagen (negativa si está invertida)', h_o: 'altura del objeto', h_i: 'altura de la imagen',
    m: 'aumento', P: 'potencia de la lente, en dioptrías', 'P₁': 'potencia de la primera lente', 'P₂': 'potencia de la segunda lente', P_1: 'potencia de la primera lente', P_2: 'potencia de la segunda lente',
    H: 'altura de la persona', N: 'número de imágenes', D: 'dioptría (unidad de la potencia)', x: 'distancia que se busca' };

  // =====================================================================================================================
  // Laboratorio: las cuatro mesas de antes, sin cambios (la etapa no toca el laboratorio; las escenas 3D son de la Mesa 3.0).
  // Su código va en un bloque propio para que sus nombres no choquen con los de la teoría rehecha; sus colores son los
  // de la teoría (regla 4, segunda auditoría: dₒ naranja, dᵢ violeta, f turquesa, θc carmín; θ entre espejos, verde). La mesa «fabricante» conserva el juego viejo de la idea 6.
  // =====================================================================================================================
  const LAB = (() => {
    const t1 = { sub: [{ v: 'c-o', t: 'θ' }, '1'] }, t2 = { sub: [{ v: 'c-i', t: 'θ' }, '2'] }, tc = { sub: [{ v: 'c-h', t: 'θ' }, 'c'] };
    const dO = { sub: [{ v: 'c-o', t: 'd' }, 'o'] }, dI = { sub: [{ v: 'c-f', t: 'd' }, 'i'] }, fF = { v: 'c-i', t: 'f' };
    const n1 = { sub: ['n', '1'] }, n2 = { sub: ['n', '2'] };
    const COL = { o: 'o', i: 'f', f: 'i', r: 'tinta' };
    const rad = g => g * Math.PI / 180, grad = r => r * 180 / Math.PI;
    const refracta = (na, nb, a) => { const s = na * Math.sin(rad(a)) / nb; return s > 1 ? null : grad(Math.asin(s)); };
    const INT = () => Kit.piezas['fis-interfaz'], BANCO = () => Kit.piezas['fis-banco-optico'];
    const LR = 104;   // largo de los rayos en fis-interfaz
    const manijaRayo = a => { const p = INT().pto(a, LR, 'ai'); return { x: p[0], y: p[1] }; };
    const anguloDe = pt => { const { CX, CY } = INT().constantes; return grad(Math.atan2(CX - pt.x, CY - pt.y)); };
    const puntaObjeto = datos => { const g = BANCO().geometria(datos), o = datos.objeto; return { x: g.X(-o.d), y: g.Y(o.h) }; };
    const dDe = (datos, pt) => -(pt.x - BANCO().geometria(datos).XE) / BANCO().geometria(datos).sx;
    const hDe = (datos, pt) => (BANCO().constantes.EJE - pt.y) / BANCO().geometria(datos).sy;
    const imgEsp = (fv, d0, h) => { const di = 1 / (1 / fv - 1 / d0); return { d: di, h: -h * di / d0 }; };
    const fFab = (n, R, nm = 1) => 1 / ((n / nm - 1) * (2 / R));
    // El juego de la idea 6 antes de la etapa 19: la mesa «fabricante» lo sigue usando.
    const JUEGA_FAB_VIEJO = {
        consigna: 'Un haz paralelo atraviesa una lente biconvexa en el aire. El radio de sus caras cambia solo: mira el foco. Cambia el índice del vidrio.',
        voz: 'Mira dónde se juntan los rayos cuando la lente se curva más.',
        controles: [
          { id: 'R', etiqueta: 'R', min: 10, max: 40, paso: 10, inicio: 20, unidad: 'cm', decimales: 0, auto: { velocidad: 8, modo: 'rebota' } },
          { id: 'n', etiqueta: 'n', min: 1.4, max: 1.8, paso: 0.1, inicio: 1.5, unidad: '', decimales: 1 },
        ],
        // Segunda auditoría (23 dic): la mesa usa el dibujo de la teoría (el de «Juega»), con la cota de f bajo la lente y
        // la regla en centímetros. En el banco viejo, «F» quedaba encima de «f = 20 cm» y un rayo cruzaba la otra «F».
        dibujo: val => juegoFab(val),
        lectura: val => { const fv = fFab(val.n, val.R); return [fF, ` = ${f(fv, 1)}\u00a0cm · P = ${f(100 / fv, 1)}\u00a0D`]; },
        minimo: 3,
    };
    // Mesas del laboratorio.
    const MEDIOS_LAB = { aire: 1, agua: 4 / 3, vidrio: 1.5, diamante: 2.42 };   // agua: 4/3, como en la teoría (se rotula 1,33)
    // El menor ángulo crítico entre todas las parejas de medios de la mesa (para el reto del extremo).
    const N_LAB = Object.values(MEDIOS_LAB);
    const CRIT_MIN = Math.min(...N_LAB.flatMap(na => N_LAB.filter(nb => nb < na).map(nb => grad(Math.asin(nb / na)))));
    // Aumento de la imagen del banco (null si el objeto está en el foco).
    const aumentoBanco = val => (Math.abs(val.d - fDe(val)) < 1e-9 ? null : -imgEsp(fDe(val), val.d, val.h).d / val.d);
    const frontera = val => {
      const na = MEDIOS_LAB[val.m1], nb = MEDIOS_LAB[val.m2], b = refracta(na, nb, val.a);
      const c = na > nb ? grad(Math.asin(nb / na)) : null;
      return { datos: { n1: na, n2: nb, nombre1: val.m1, nombre2: val.m2, t1: val.a, t2: b, reflejado: true, critico: c,
        rotulos: { t1: `θ₁ = ${f(val.a, 0)}°`, t2: b === null ? undefined : `θ₂ = ${f(b, 1)}°` } }, estado: {} };
    };
    const fDe = val => (val.e.endsWith('-') ? -1 : 1) * val.f;   // f con signo: divergente o convexo, negativa
    const bancoLibre = val => {
      const lenteSi = val.e.startsWith('lente'), fv = fDe(val);
      const enFoco = Math.abs(val.d - fv) < 1e-9;
      let im = enFoco ? null : imgEsp(fv, val.d, val.h);
      const rayos = fv > 0 ? ['paralelo', 'centro', 'foco'] : ['paralelo', 'centro'];
      const datos = { tipo: lenteSi ? 'lente' : 'espejo', f: fv, alcance: 40, alto: 6, colores: COL, objeto: { d: val.d, h: val.h }, imagen: null, rayos: enFoco ? rayos.filter(r => r !== 'foco') : rayos, rotulos: { o: 'objeto' } };
      // La imagen se dibuja solo si cae dentro de la figura (cerca del foco se va lejos y crece); la lectura la da igual.
      const g = BANCO().geometria(datos), xi = im && (lenteSi ? im.d : -im.d);
      if (im && xi >= g.xmin && xi <= g.xmax && Math.abs(im.h) <= datos.alto) Object.assign(datos, { imagen: im, rotulos: { o: 'objeto', i: 'imagen' } });
      else im = null;
      return { datos, estado: {} };
    };

    // Mesa 3.0 (17 dic 2026): «La vela y sus imágenes». Nueve casos con la misma vela: espejo plano, dos espejos en
    // ángulo, espejo cóncavo (con la vela lejos y dentro del foco), retrovisor, lupa, proyector, lente divergente y pecera.
    // Todo lo calcula nucleo/optica3d.js (1/f = 1/dₒ + 1/dᵢ, m = −dᵢ/dₒ; imágenes de dos espejos reflejando; Snell en el
    // agua); el control t es el camino de la luz desde la llama (se mueve solo); los retos miran la imagen, no t.
    const thS = { v: 'c-d', t: 'θ' };
    const escDe = v => O3.escena({ caso: v.caso, o: v.o, f: v.f, th: Number(v.th) });
    const cm = x => `${f(x, Math.abs(x - Math.round(x)) < 1e-9 ? 0 : 1)} cm`;
    const vela = v => {
      const e = escDe(v), g = e.img;
      const rotulos = { dO: `dₒ = ${cm(e.o)}` };
      if (e.elem === 'dos') Object.assign(rotulos, { th: `θ = ${e.th}°`, n: `${e.n} imágenes` });
      else if (e.elem === 'agua') Object.assign(rotulos, { dI: `se ve a ${cm(-g.i)}`, img: 'aquí la ves' });
      else if (!g.enFoco) Object.assign(rotulos, { dI: `dᵢ = ${cm(g.i)}`, img: g.real ? 'imagen real' : 'imagen virtual' });
      if (O3.CURVOS.includes(e.elem)) rotulos.F = 'F';
      if (!g.enFoco && !e.cabe) rotulos.lejos = 'La imagen queda muy lejos';
      const lugar = e.elem === 'dos' ? `${e.n} imágenes, una en cada cuña de ${e.th}°` : e.elem === 'agua' ? `la moneda a ${cm(e.o)} de profundidad se ve a ${cm(-g.i)}`
        : g.enFoco ? 'la vela está en el foco: los rayos salen paralelos y no hay imagen' : `la imagen queda a dᵢ = ${cm(g.i)}, ${e.texto}`;
      return { datos: { esc: e, av: O3.avance(e, v.t), marco: O3.encuadre(e.caso), rotulos, t: v.t,
        alt: `${e.nombre} en 3D, con la vela a ${cm(e.o)}${e.f ? ` y f = ${cm(e.f)}` : ''}: ${lugar}.` }, estado: {} };
    };
    const lecturaVela = v => {
      const e = escDe(v), g = e.img;
      if (e.elem === 'dos') return [thS, ` = ${e.th}°: 360/${e.th} − 1 = ${e.n} imágenes`];
      if (e.elem === 'agua') return [`Se ve a ${cm(-g.i)} de profundidad, no a ${cm(e.o)}`];
      if (g.enFoco) return ['En el foco: rayos paralelos, no hay imagen'];
      if (e.elem === 'plano') return [dI, ` = ${cm(g.i)}: detrás, igual de lejos y de alto`];
      return [dI, ` = ${cm(g.i)}, m = ${f(g.m, 2)}: ${g.real ? 'real' : 'virtual'}, ${g.derecha ? 'derecha' : 'invertida'}`];
    };
    const imgDe = v => escDe(v).img;
    // Lo que la mesa hace en la página (j.montar de app/teoria.js): al elegir otro caso, dₒ, f y θ toman los valores de ese
    // caso; al cambiar el caso, dₒ, f o θ, la luz vuelve a salir de la llama (t = 0) y la animación sigue. Con movimiento
    // reducido, todo formado (t = 100).
    function montarVela(controles, o) {
      const raiz = controles && controles.closest && controles.closest('.te-labo, .te-idea');
      if (!raiz || typeof window === 'undefined') return;
      const v = o.valores, quieto = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      const claveDe = () => `${v.caso},${v.o},${v.f},${v.th}`;
      let clave = claveDe(), casoAntes = v.caso;
      const empezar = extra => {
        o.pintar(Object.assign({ t: quieto() ? 100 : 0 }, extra));
        const seguir = controles.querySelector('.te-play[aria-pressed="true"]');
        if (seguir && !quieto()) seguir.click();
      };
      // deCaso: el toque fue en el control «Caso». «Muéstrame», «Volver al inicio» y un caso guardado traen sus propios
      // dₒ, f y θ: ahí no se ponen los valores de partida del caso (si no, «Muéstrame» terminaba mostrando otra cosa).
      const revisar = deCaso => {
        if (!controles.isConnected) { soltar(); return; }
        const extra = {};
        if (v.caso !== casoAntes && deCaso) {
          const c = O3.CASOS[v.caso];
          extra.o = c.o; if (c.f) extra.f = c.f; if (c.th) extra.th = String(c.th);
        }
        casoAntes = v.caso;
        if (Object.keys(extra).length || claveDe() !== clave) { empezar(extra); clave = claveDe(); }
      };
      const alCambiar = ev => { const deCaso = !!(ev && ev.target && ev.target.closest && ev.target.closest('[data-c="caso"]')); setTimeout(() => revisar(deCaso), 0); };
      function soltar() { raiz.removeEventListener('click', alCambiar); raiz.removeEventListener('input', alCambiar); }
      raiz.addEventListener('click', alCambiar); raiz.addEventListener('input', alCambiar);
      if (quieto()) o.pintar({ t: 100 });
    }
    return {
      laboratorio: [
        {
          // Mesa 3.0 (17 dic 2026): exploración libre, sin predicciones. Todo lo calcula nucleo/optica3d.js.
          id: 'vela-imagenes', titulo: 'La vela y sus imágenes', pieza: 'fis-optica-3d',
          consigna: 'Elige un caso y mira cómo viaja la luz de la vela. Acerca o aleja la vela; gira para ver los rayos.',
          controles: [
            { id: 'caso', etiqueta: 'Caso', inicio: 'proyector', opciones: O3.ORDEN.map(k => ({ valor: k, texto: O3.CASOS[k].nombre })) },
            { id: 'o', etiqueta: 'dₒ', color: 'c-o', min: 5, max: 40, paso: 1, inicio: 15, unidad: 'cm', decimales: 0 },
            { id: 'f', etiqueta: '|f|', color: 'c-i', min: 5, max: 20, paso: 5, inicio: 10, unidad: 'cm', decimales: 0 },
            { id: 'th', etiqueta: 'θ entre espejos', color: 'c-d', inicio: '60', opciones: ['120', '90', '72', '60', '45', '30'].map(k => ({ valor: k, texto: `${k}°` })) },
            { id: 't', etiqueta: 'Luz', min: 0, max: 100, paso: 5, inicio: 0, unidad: '%', decimales: 0, auto: { velocidad: 20 } },
          ],
          dibujo: vela,
          lectura: lecturaVela,
          montar: montarVela,
          invitaciones: [
            { texto: 'Consigue una imagen real del mismo tamaño que la vela.', logrado: v => { const g = imgDe(v); return !g.enFoco && Math.abs(g.m + 1) < 1e-9; },
              bien: 'La vela a 2f: la imagen también a 2f, invertida y del mismo alto.', pista: 'Con la lente convergente o el espejo cóncavo, pon dₒ en el doble de f.',
              testigo: [{ caso: 'proyector', o: 20, f: 10, th: '60', t: 100 }] },
            { texto: 'Proyecta en la pantalla una imagen al menos tres veces más alta que la vela.', logrado: v => { const e = escDe(v); return e.img.real && e.cabe && e.img.m <= -3 + 1e-9; },
              bien: 'Cerca del foco, la imagen se va lejos y crece: así amplía un proyector.', pista: 'Usa una lente con f grande y acerca la vela al foco sin llegar.',
              testigo: [{ caso: 'proyector', o: 20, f: 15, th: '60', t: 100 }] },
            { texto: 'Pon la vela justo en el foco y mira los rayos salir paralelos.', logrado: v => imgDe(v).enFoco === true,
              bien: 'Los rayos no se juntan ni parecen salir de un punto: no hay imagen.', pista: 'Pon dₒ igual a |f| con la lente convergente o el espejo cóncavo.',
              testigo: [{ caso: 'concavo', o: 10, f: 10, th: '60', t: 100 }] },
            { texto: 'Con dos espejos, consigue ver siete imágenes de la vela.', logrado: v => escDe(v).elem === 'dos' && escDe(v).n === 7,
              bien: 'Con 45°, la vuelta tiene 8 cuñas: la vela y 7 imágenes.', pista: 'Elige «Dos espejos» y cierra el ángulo.',
              testigo: [{ caso: 'dos', o: 12, f: 10, th: '45', t: 100 }] },
            { texto: 'En la pecera, haz que la moneda parezca subir 9 cm o más.', logrado: v => { const e = escDe(v); return e.elem === 'agua' && e.o + e.img.i >= 9 - 1e-9; },
              bien: 'Siempre se ve a 3/4 de su hondura: más honda, más sube.', pista: 'Elige la pecera y baja más la moneda.',
              testigo: [{ caso: 'pecera', o: 36, f: 10, th: '60', t: 100 }] },
            { texto: 'Guarda dos imágenes virtuales derechas: una más grande y otra más pequeña.',
              logrado: (v, g) => { const tipoDe = x => { const i = imgDe(x); return i.enFoco || i.real ? '' : i.m > 1 + 1e-9 ? 'mayor' : i.m < 1 - 1e-9 ? 'menor' : ''; };
                return g.some(a => tipoDe(a) === 'mayor') && g.some(b => tipoDe(b) === 'menor'); },
              bien: 'La lupa agranda y el retrovisor achica: las dos son virtuales y derechas.', pista: 'Prueba la lupa y el retrovisor; guarda los dos.',
              testigo: [{ caso: 'lupa', o: 6, f: 10, th: '60', t: 100 }, { caso: 'retrovisor', o: 20, f: 10, th: '60', t: 100 }] },
          ],
        },
        {
          id: 'frontera-libre', titulo: 'Dos medios a elección', pieza: 'fis-interfaz',
          consigna: 'El rayo gira solo. Elige el medio de arriba y el de abajo. ¿En qué casos queda atrapado?',
          controles: [
            { id: 'a', etiqueta: 'θ₁', color: 'c-o', min: 0, max: 85, paso: 1, inicio: 50, unidad: '°', decimales: 0, auto: { velocidad: 15, modo: 'rebota' } },
            // Arranca del aire al agua (segunda auditoría, regla 3): la mesa abría del vidrio al aire con 50°, ya en reflexión
            // total, que es la respuesta del Predice de la idea 2. Ahora la reflexión total se encuentra explorando.
            { id: 'm1', etiqueta: 'Arriba', inicio: 'aire', opciones: Object.keys(MEDIOS_LAB).map(k => ({ valor: k, texto: k })) },
            { id: 'm2', etiqueta: 'Abajo', inicio: 'agua', opciones: Object.keys(MEDIOS_LAB).map(k => ({ valor: k, texto: k })) },
          ],
          dibujo: val => frontera(val),
          lectura: val => {
            const na = MEDIOS_LAB[val.m1], nb = MEDIOS_LAB[val.m2], b = refracta(na, nb, val.a);
            return b === null ? [t1, ` = ${f(val.a, 0)}°: reflexión total (`, tc, ` = ${f(grad(Math.asin(nb / na)), 1)}°)`] : [t1, ` = ${f(val.a, 0)}°: `, t2, ` = ${f(b, 1)}°`];
          },
          arrastres: [{ id: 'rayo', etiqueta: 'comienzo del rayo incidente', color: 'c-o', donde: val => manijaRayo(val.a), mover: pt => ({ a: anguloDe(pt) }) }],
          invitaciones: [
            { texto: 'Pon el rayo a menos de un grado del ángulo crítico, todavía saliendo.',
              logrado: val => { const c = frontera(val).datos.critico; return c !== null && refracta(MEDIOS_LAB[val.m1], MEDIOS_LAB[val.m2], val.a) !== null && c - val.a < 1; },
              bien: 'Casi en el ángulo crítico, el rayo sale pegado a la superficie.' },
            { texto: 'Con dos medios distintos, haz que el rayo cruce sin desviarse.',
              logrado: val => val.m1 !== val.m2 && refracta(MEDIOS_LAB[val.m1], MEDIOS_LAB[val.m2], val.a) === val.a,
              bien: 'Por la recta normal no se desvía. ¿Cambió su rapidez al entrar?' },
            { texto: 'Busca la pareja de medios con el ángulo crítico más pequeño.',
              logrado: val => { const c = frontera(val).datos.critico; return c !== null && c <= CRIT_MIN + 1e-9; },
              bien: 'Del diamante al aire, 24,4°: por eso el diamante atrapa tanta luz.' },
            { texto: 'Guarda dos casos con el mismo θ₁: en uno sale el rayo y en otro no.',
              logrado: (val, guardados) => {
                const sale = x => refracta(MEDIOS_LAB[x.m1], MEDIOS_LAB[x.m2], x.a) !== null;
                return guardados.some(g => g.a === val.a && sale(g) !== sale(val)) && guardados.some(g => g.a === val.a && g.m1 === val.m1 && g.m2 === val.m2);
              },
              bien: 'Mismo ángulo de incidencia: la pareja de medios decide la reflexión total.' },
          ],
        },
        {
          id: 'banco-libre', titulo: 'Lentes y espejos', pieza: 'fis-banco-optico',
          consigna: 'Elige lente o espejo, convergente o divergente. Arrastra la punta del objeto: cambia su distancia y su altura. Prueba ponerlo justo en el foco.',
          controles: [
            { id: 'e', etiqueta: 'Elemento', opciones: [{ valor: 'lente+', texto: 'lente convergente' }, { valor: 'lente-', texto: 'lente divergente' }, { valor: 'espejo+', texto: 'espejo cóncavo' }, { valor: 'espejo-', texto: 'espejo convexo' }] },
            { id: 'f', etiqueta: '|f|', color: 'c-i', min: 5, max: 15, paso: 5, inicio: 10, unidad: 'cm', decimales: 0 },
            { id: 'd', etiqueta: 'dₒ', color: 'c-o', min: 2, max: 36, paso: 1, inicio: 25, unidad: 'cm', decimales: 0 },
            { id: 'h', etiqueta: 'alto', min: 1, max: 4, paso: 0.5, inicio: 2, unidad: 'cm', decimales: 1 },
          ],
          dibujo: val => bancoLibre(val),
          lectura: val => {
            const fv = fDe(val);
            if (Math.abs(val.d - fv) < 1e-9) return [dO, ' = ', fF, `: los rayos salen paralelos`];
            const im = imgEsp(fv, val.d, val.h);
            return [dO, ` = ${f(val.d, 0)} cm: `, dI, ` = ${f(im.d, 1)} cm · m = ${f(-im.d / val.d, 2)}`];
          },
          arrastres: [{ id: 'objeto', etiqueta: 'punta del objeto (distancia y altura)', color: 'c-o',
            donde: val => puntaObjeto(bancoLibre(val).datos),
            mover: (pt, val) => ({ d: dDe(bancoLibre(val).datos, pt), h: hDe(bancoLibre(val).datos, pt) }) }],
          invitaciones: [
            { texto: 'Pon el objeto justo en el foco de una lente convergente.',
              logrado: val => val.e === 'lente+' && aumentoBanco(val) === null,
              bien: 'En el foco los rayos salen paralelos: no se forma imagen.' },
            { texto: 'Consigue una imagen virtual más grande que el objeto.',
              logrado: val => { const m = aumentoBanco(val); return m !== null && imgEsp(fDe(val), val.d, val.h).d < 0 && m > 1; },
              bien: 'Objeto dentro del foco de algo convergente: así trabaja una lupa.' },
            { texto: 'Logra una imagen real del mismo tamaño que el objeto.',
              logrado: val => { const m = aumentoBanco(val); return m !== null && Math.abs(m + 1) < 1e-9; },
              bien: 'Objeto a dos veces f: imagen invertida, del mismo tamaño, también a 2f.' },
            { texto: 'Guarda una lente y un espejo con el mismo f y el objeto igual.',
              logrado: (val, guardados) => aumentoBanco(val) !== null
                && guardados.some(g => g.e[0] !== val.e[0] && fDe(g) === fDe(val) && g.d === val.d && g.h === val.h)
                && guardados.some(g => g.e === val.e && g.f === val.f && g.d === val.d && g.h === val.h),
              bien: 'Mismo aumento con la misma ecuación. Cambia de qué lado queda la imagen.' },
          ],
        },
        Object.assign({ id: 'fabricante', titulo: 'Curvatura, índice y foco', pieza: 'fis-optica', invitaciones: [
          { texto: 'Consigue una lente de 10 dioptrías.',
            logrado: val => Math.abs(100 / fFab(val.n, val.R) - 10) < 1e-6,
            bien: 'f = 10 cm: caras curvas y vidrio común ya hacen una lupa fuerte.' },
          { texto: 'Haz que el foco quede a 50 cm.',
            logrado: val => Math.abs(fFab(val.n, val.R) - 50) < 1e-6,
            bien: 'Solo 2 dioptrías: una lente casi plana desvía poco la luz.' },
          { texto: 'Busca la lente más potente que permite la mesa.',
            logrado: val => 100 / fFab(val.n, val.R) >= 100 / fFab(1.8, 10) - 1e-9,
            bien: 'Caras muy curvas y mucho índice: el foco se acerca a la lente.' },
          { texto: 'Guarda dos lentes distintas con la misma distancia focal.',
            logrado: (val, guardados) => guardados.some(g => (g.n !== val.n || g.R !== val.R) && Math.abs(fFab(g.n, g.R) - fFab(val.n, val.R)) < 1e-6)
              && guardados.some(g => g.n === val.n && g.R === val.R),
            bien: 'Más índice compensa caras menos curvas: f depende de los dos.' },
        ] }, JUEGA_FAB_VIEJO),
      ],
      historia: {
        texto: 'Explicar la visión obligaba a separar lo que hace el ojo de lo que hace la luz. En el siglo XI, Ibn al-Haytham combinó geometría y experimentos para estudiar reflexión y refracción, discutiendo a los autores griegos. Su Libro de óptica se tradujo al latín y siguió leyéndose siglos después.',
        pregunta: '¿Cómo probarías que la luz va del objeto al ojo y no al revés?',
        fuente: { titulo: 'MacTutor (Universidad de St Andrews): Abu Ali al-Hasan ibn al-Haytham', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Haytham/' },
      },
      // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
      // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
      laboratorioIdeas: {
        'vela-imagenes': ['espejo-plano', 'espejo-concavo', 'lente-delgada'],
        'frontera-libre': ['snell', 'reflexion-total'],
        'banco-libre': ['lente-delgada', 'espejo-concavo'],
        'fabricante': ['fabricante'],
      },
    };
  })();

  // En los ejemplos del espejo y de la lente, «1/dᵢ = … → dᵢ = …» no cabe en un renglón de 390 px: la inversión va en
  // un paso aparte (herramientas/ecuaciones-ancho.js).
  for (const idea of [concavo, lenteIdea]) for (const e of idea.ejemplos) {
    if (!Array.isArray(e.solucion)) continue;
    e.solucion = e.solucion.flatMap(st => {
      const ec = st.ecuacion, k = Array.isArray(ec) ? ec.findIndex(x => typeof x === 'string' && x.includes('→')) : -1;
      if (k < 0) return [st];
      const [a, b] = ec[k].split('→');
      const antes = [...ec.slice(0, k), a.trimEnd()].filter(x => x !== ''), despues = [b.trimStart(), ...ec.slice(k + 1)].filter(x => x !== '');
      return [Object.assign({}, st, { ecuacion: antes }), { texto: 'Se invierte el resultado:', ecuacion: despues }];
    });
  }
  return {
    unidad: 'fisica.optica-geometrica',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/fis-optica.js', '/nucleo/kit/piezas/fis-interfaz.js', '/nucleo/kit/piezas/fis-banco-optico.js', '/nucleo/optica3d.js', '/nucleo/kit/piezas/fis-optica-3d.js',
      '/app/sala/holo-tiro.js', '/app/sala/holo-optica.js', '/contenido/escenas/fisica/optica-geometrica.js'],
    glosario: GLOSARIO,
    laboratorio: LAB.laboratorio,
    historia: LAB.historia,
    laboratorioIdeas: LAB.laboratorioIdeas,
    ideas: [snell, totalIdea, planoIdea, concavo, lenteIdea, fab],
  };
});
