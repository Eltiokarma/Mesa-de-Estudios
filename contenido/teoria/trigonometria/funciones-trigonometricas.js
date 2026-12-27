/*
 * Teoría de «Funciones trigonométricas» (trigonometria.funciones-trigonometricas), para 5.º de secundaria y
 * preuniversitario. Fuente del contenido: la propuesta docs/etapa11/propuesta-trigonometria.md (Etapa 11, 1 dic; Gerson
 * delegó el criterio: sus decisiones están en la sección 9). Compañera: Mara (coneja), cercana y rigurosa: la gráfica
 * anota algo que se ve; el periodo se mide sobre el eje, no se supone.
 *
 * Seis ideas: `altura-desenrollada` (sen x y cos x como alturas y avances que se anotan), `amplitud-periodo` (A y D:
 * amplitud y línea media), `periodo-general` (B: el periodo 2π/|B|, la frecuencia y la suma de dos ondas),
 * `tangente-ramas` (asíntotas, ramas y periodo π), `secante-copas` (los recíprocos nunca caen entre −1 y 1) y
 * `rango-tramo` (el rango cuando x recorre un tramo, la cuadrática en seno). Objeto de cada primera pantalla (pieza
 * trig-fn, dibujos de prueba): una rueda de la fortuna, la misma rueda en metros, la rueda trasera de una bicicleta,
 * una lámpara frente a una pared, un pan cortado en diagonal y la rueda con un tramo marcado.
 *
 * REGLA DE COLORES DE LA UNIDAD (propuesta §6; la de la rama, decidida en Circunferencia trigonométrica):
 *   - carmín (h): x, la entrada, y su marca en el eje;
 *   - naranja (o): la curva y el valor de sen, tan y csc;
 *   - turquesa (i): la curva y el valor de cos, cot y sec;
 *   - violeta (f): el periodo T (su llave) y el rango en un tramo (la franja);
 *   - tinta: A, B, C, D, ejes, asíntotas, objetos, la línea media y el valor de una razón en una respuesta (en negrita).
 *   Verde: no se usa. Lo comprueba funciones-trigonometricas.test.js.
 * Letras (propuesta §5, campo `letras`): x la entrada (un número real, en radianes); y la salida; P la canastilla o el
 * punto que gira; A, B, C, D los números de y = A sen(Bx + C) + D; T el periodo; f la frecuencia; k un entero; u un valor
 * de sen x o cos x que se acota; a y b los bordes de un tramo.
 * Lo que no entra: identidades (cos² = 1 − sen²), a sen x + b cos x, |sen x|, ecuaciones (todos los x con sen x = k).
 * Errores: TR11, TR12, TR13, TR20 y REC-INVERSA (parciales) y TR18, TR19 (hipótesis) de
 * docs/investigacion/trigonometria-ideas-erroneas.md; FUN-RANGO-FUERA es F-RAN de Weber (2005), parcial; TRCT-* de la rama;
 * FUN-*, PER-*, TAN-*, SEC-* son hipótesis de aula (propuesta, decisión 8).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: cada función trigonométrica es una gráfica que anota algo de una vuelta; se reconoce por su rango, sus
 *     asíntotas y su periodo.
 *   Persona y condiciones: postulante de 5.º o de academia, celular de 360 px de gama baja, con o sin conexión.
 *   Resultado observable: da el rango, el periodo y el dominio de una función trigonométrica transformada, y el rango
 *     cuando x recorre un tramo.
 *   Orden de atención: 1.º el objeto que gira · 2.º el punto de la gráfica que lo anota · acción: girar · fondo: el plano.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿por qué 2 sen(x/2) tarda 4π en repetirse, y por qué en un tramo el máximo no siempre está en un
 *     borde?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/trig-fn.js'), require('../../../plantillas/circunferencia-trig/motor.js'), require('../../../nucleo/ondas3d.js'))
    : fabrica(root.Kit, root.Kit.piezas['trig-fn'], root.MotorCircTrig, root.Ondas3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, TFN, MCT, O3) {
  'use strict';

  // ======================= Ayudas de la unidad rehecha (Etapa 11) =======================
  const SEP = '   ·   ';
  const PZ = 'trig-fn';
  const TF = () => Kit.piezas[PZ] || TFN;
  const dH = t => ({ v: 'c-h', t }), dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t });
  const neg = t => ({ negrita: [t] });
  const X = dH('x');
  const PI = Math.PI, DOSPI = 2 * PI;
  const rad = g => g * PI / 180;
  const fx = (x, d = 2) => Kit.formatear(x, d);
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  // k·π/d como se escribe: «7π/6», «−π/2», «2π», «0».
  function piQ(k, d = 1) {
    if (d < 0) { k = -k; d = -d; }
    const g = mcd(k, d) || 1; k /= g; d /= g;
    if (k === 0) return '0';
    return `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}π${d === 1 ? '' : '/' + d}`;
  }
  const piG = g => piQ(g, 180);
  // El control va en grados y la gráfica en radianes (lector en frío, 1 dic): la marca carmín de x en el eje de la gráfica
  // lleva el giro en grados, para ver dónde cae 30° entre π/2 y π.
  const GR = g => `${String(g).replace('-', '−')}°`;
  // Una fracción p/q como se escribe: «3/2», «−1/4», «5».
  function qt(p, q = 1) {
    if (q < 0) { p = -p; q = -q; }
    const g = mcd(p, q) || 1;
    return `${p < 0 ? '−' : ''}${Math.abs(p / g)}${q / g === 1 ? '' : '/' + q / g}`;
  }
  const ent = k => (k < 0 ? `−${-k}` : `${k}`);
  // Valores exactos de los notables (y sus recíprocas); si no hay, null.
  const EXA = [[0, '0'], [0.5, '1/2'], [Math.SQRT2 / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(3), '√3'], [2, '2'], [2 * Math.sqrt(3) / 3, '2√3/3'], [Math.SQRT2, '√2']];
  const exactoDe = v => { const e = EXA.find(([n]) => Math.abs(Math.abs(v) - n) < 1e-9); return e ? (v < -1e-9 ? '−' : '') + e[1] : null; };
  const valTxt = v => exactoDe(v) || `≈ ${fx(v)}`;
  function azar(sem) {
    let q = (sem * 2654435761 + 424242) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Opciones de «Ahora tú»: la correcta y los distractores sin repetir texto (la app las baraja).
  function opcionesFT(correcta, distractores) {
    const vistos = new Set([correcta]), ops = [{ id: 'c', texto: correcta, correcta: true }];
    for (const d of distractores) {
      if (!d || d.texto === null || d.texto === undefined || vistos.has(d.texto)) continue;
      vistos.add(d.texto);
      ops.push({ id: d.id, texto: d.texto, error: d.error, siFuera: d.siFuera });
    }
    return ops.slice(0, 5);
  }
  // Un caso de «Ahora tú» que no repite un ejemplo, la predicción ni «Así se resuelve» de su idea.
  const firma = x => Kit.plano(x).replace(/\s+/g, ' ').trim();
  function sinRepetir(caso, sem, idea) {
    const previos = new Set((idea.ejemplos || []).map(e => firma(e.enunciado)).concat([firma(idea.predice.pregunta)]));
    const deRes = new Set();
    if (idea.resuelve) for (let s = 0; s < 12; s++) deRes.add(firma(idea.resuelve.generar(s).enunciado));
    for (let i = 0; i < 200; i++) {
      const c = caso(azar(sem * 7 + 17 + i * 7919));
      if (c && c.opciones.length >= 4 && !previos.has(firma(c.pregunta)) && !deRes.has(firma(c.pregunta))) return c;
    }
    throw new Error(`${caso.name}: no salió un caso distinto de los ejemplos`);
  }
  const muestra = (fn, a, b, n = 160) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [x, fn(x)]; });
  // Ramas separadas por las asíntotas: una poligonal entre cada par; null entre ramas.
  function ramas(fn, a, b, asint, n = 70) {
    const cortes = [a, ...asint.filter(x => x > a + 1e-9 && x < b - 1e-9), b], pts = [];
    for (let i = 0; i < cortes.length - 1; i++) {
      const lo = cortes[i] + (asint.some(s => Math.abs(s - cortes[i]) < 1e-9) ? 2e-3 : 0), hi = cortes[i + 1] - (asint.some(s => Math.abs(s - cortes[i + 1]) < 1e-9) ? 2e-3 : 0);
      pts.push(...muestra(fn, lo, hi, n), null);
    }
    return pts;
  }
  // El eje x siempre va en y = 0 (lector en frío, 1 dic: en «Así se resuelve» de la idea 6 cruzaba en y = 1): cada plano
  // calculado incluye el 0 en su rango vertical.
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  const ONDA = (o = {}) => Object.assign({ x: { min: 0, max: DOSPI, cada: 2 }, y: { min: -1.6, max: 1.6, paso: 1 } }, o);
  const FNS = { sen: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x) };
  const COL = { sen: 'o', tan: 'o', csc: 'o', cos: 'i', cot: 'i', sec: 'i' };
  const dFn = (fn, t) => ({ v: `c-${COL[fn]}`, t });
  const grafica = (fn, a, b, extra = {}) => Object.assign({ puntos: muestra(FNS[fn], a, b), color: COL[fn] }, extra);

  // ---------- Idea 1: la vuelta hecha gráfica ----------
  // Cambia: el giro x de la rueda, de 0 a 2π. · Permanece: la rueda de radio 1 y el plano. · Progresa: la curva naranja
  // del seno, que se dibuja hasta x. · Se reserva: el coseno (la predicción). · Debe verse: que la gráfica anota la
  // altura de P, sin salir de −1 y 1.
  const rueda1 = (g, extra = {}) => {
    const x = rad(g), y = Math.sin(x), e = exactoDe(y);
    return ONDA(Object.assign({
      objeto: { tipo: 'rueda', r: 1, cy: 0, ang: g }, enlace: { x, y },
      curvas: x > 0 ? [{ puntos: muestra(Math.sin, 0, x, Math.max(4, Math.round(g / 3))), color: 'o' }] : [],
      puntos: [{ x, y, color: 'o', rotulo: e || fx(y), lado: y >= 0 ? 'ne' : 'se' }],
      marcas: [{ x, color: 'h', rotulo: GR(g) }],
      alt: `Rueda de la fortuna de radio 1 con la canastilla P girada ${piG(g)}; la gráfica del seno anota su altura, ${e || '≈ ' + fx(y)}`,
    }, extra));
  };
  function lectura1(g) {
    const y = Math.sin(rad(g)), v = exactoDe(y) || fx(y), m = exactoDe(Math.abs(y)) || fx(Math.abs(y));
    const igual = exactoDe(y) ? ' = ' : ' ≈ ';
    if (Math.abs(y) < 1e-9) return [dO('sen'), `(${piG(g)}) = 0: P está a la altura del eje`];
    return [dO('sen'), `(${piG(g)})${igual}${v}: P está ${m} ${y > 0 ? 'sobre' : 'bajo'} el eje`];
  }
  const D1 = {
    altura: 'sen x es la altura del punto P que gira en una circunferencia de radio 1, medida desde el centro.',
    avance: 'cos x es cuánto se aparta P a la derecha del centro (si va a la izquierda, es negativo).',
    vuelta: 'Una vuelta completa es un giro de 2π; π ≈ 3,14.',
    repite: 'sen x y cos x se repiten cada 2π.',
    radio: 'El radio de la circunferencia trigonométrica mide 1.',
  };
  // Ejemplos de la idea 1 (cuentas rehechas aparte, scratchpad e11/trigonometria/cuentas-ejemplos.js: cada valor con
  // Math.sin y Math.cos, y los cortes contados con un barrido de x).
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'El punto más alto', enunciado: 'Entre x = 0 y x = 2π, ¿en qué x está el punto más alto de la gráfica de y = sen x?',
      datos: [D1.altura, 'Un cuarto de vuelta es un giro de π/2.'],
      figura: fig(ONDA({ objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 0 }, alt: 'Rueda de la fortuna de radio 1 con la canastilla a la derecha, a la altura del eje, y el plano vacío' })),
      solucion: [{ texto: 'La altura de P llega a 1, la más grande, cuando P está arriba del todo, a un cuarto de vuelta:', ecuacion: [dO('sen'), '(π/2) = 1'] }],
      respuesta: [X, ' = ', dH('π/2')] },
    { nivel: 1, titulo: 'Donde el coseno vale −1', enunciado: 'Entre x = 0 y x = 2π, ¿en qué x vale −1 la función y = cos x?',
      datos: [D1.avance, D1.radio],
      solucion: [{ texto: 'cos x vale −1 cuando P está lo más a la izquierda posible, a media vuelta de su punto de partida:', ecuacion: [dI('cos'), ' π = −1'] }],
      respuesta: [X, ' = ', dH('π')] },
    { nivel: 1, titulo: 'El rango del coseno', enunciado: '¿Entre qué valores se mueve la función y = cos x?',
      datos: [D1.avance, D1.radio],
      solucion: [{ texto: 'P nunca se aparta del centro más que el radio, ni a la derecha ni a la izquierda:', ecuacion: ['−1 ≤ ', dI('cos x'), ' ≤ 1'] }],
      respuesta: ['Rango: ', dI('[−1; 1]')] },
    { nivel: 1, titulo: 'Una vuelta después', enunciado: 'La gráfica de y = sen x pasa por el punto (π/6; 1/2). ¿Qué altura tiene la gráfica en x = π/6 + 2π?',
      datos: [D1.vuelta],
      solucion: [{ texto: 'Una vuelta más deja a P en el mismo lugar, así que la altura se repite:', ecuacion: [dO('sen'), '(π/6 + 2π) = ', dO('sen'), '(π/6)'] }],
      respuesta: [dO('1/2')] },
    { nivel: 1, titulo: 'Los cortes con el eje', enunciado: 'Entre x = 0 y x = 2π, ¿en qué valores de x corta la gráfica de y = sen x al eje x?',
      datos: [D1.altura, 'En el eje x, la altura es 0.'],
      solucion: [{ texto: 'La altura de P es 0 cuando P está a la derecha o a la izquierda del centro: al empezar, a media vuelta y al cerrar la vuelta.', ecuacion: [dO('sen'), ' 0 = ', dO('sen'), ' π = ', dO('sen'), ' 2π = 0'] }],
      respuesta: [X, ' = ', dH('0'), ', ', dH('π'), ' y ', dH('2π')] },
    { nivel: 2, titulo: 'Dos vueltas completas', enunciado: '¿Cuánto vale y = cos x en x = 4π?',
      datos: [D1.vuelta, 'cos 0 = 1.'],
      solucion: [{ texto: '4π son dos vueltas completas:', ecuacion: ['4π = 2 · 2π'] },
        { texto: 'Después de dos vueltas, P vuelve a su punto de partida, a la derecha del centro, donde el coseno vale 1.' }],
      respuesta: [dI('cos'), ' 4π = ', dI('1')] },
    { nivel: 2, titulo: 'Sube o baja', enunciado: 'Cuando x va de 0 a π, ¿la gráfica de y = cos x sube o baja?',
      datos: [D1.avance, 'En x = 0, P está en el punto más a la derecha de la circunferencia.'],
      solucion: [{ texto: 'En media vuelta, P va del punto más a la derecha al más a la izquierda, por arriba:', ecuacion: [dI('cos'), ' 0 = 1', SEP, dI('cos'), ' π = −1'] },
        { texto: 'Mientras P avanza, cada vez se aparta menos a la derecha y después más a la izquierda: el coseno baja todo el tiempo.' }],
      respuesta: [neg('Baja'), ', de 1 a −1'] },
    { nivel: 2, titulo: 'Seno o coseno', enunciado: 'En x = π/3, ¿cuál es mayor: sen x o cos x?',
      datos: ['En x = π/3 = 60°, el punto que gira forma con el centro un triángulo rectángulo de hipotenusa 1.', 'Con hipotenusa 1, el cateto opuesto a 30° mide 1/2 y el opuesto a 60°, √3/2.', 'sen x es la ordenada de ese punto y cos x, su abscisa.', '√3/2 ≈ 0,87.'],
      solucion: [{ texto: 'La altura del punto es el cateto opuesto al ángulo de 60° del centro, y el avance, el cateto opuesto a 30°:', ecuacion: [dO('sen'), '(π/3) = √3/2 ≈ 0,87', SEP, dI('cos'), '(π/3) = 1/2'] },
        { texto: 'Como 0,87 es mayor que 0,5, gana el seno.' }],
      respuesta: [dO('sen x'), ' es mayor'] },
    { nivel: 2, titulo: 'Donde se cruzan', enunciado: 'Entre x = 0 y x = 2π, ¿en qué valores de x se cortan las gráficas de y = sen x y de y = cos x?',
      datos: ['Dos gráficas se cortan donde valen lo mismo.', 'En x = π/4, el punto que gira está en (√2/2; √2/2).'],
      figura: fig(ONDA({ curvas: [grafica('sen', 0, DOSPI, { rotulo: 'sen x', en: [PI / 2, 1], lado: 'n' }), grafica('cos', 0, DOSPI, { rotulo: 'cos x', en: [DOSPI, 1], lado: 'no' })],
        alt: 'Gráficas de sen x en naranja y de cos x en turquesa, de 0 a 2π' })),
      solucion: [{ texto: 'Seno y coseno valen lo mismo cuando el punto que gira está a igual distancia de los dos ejes, sobre la diagonal que pasa por el centro: en el cuadrante I y en el III.' },
        { texto: 'En π/4 los dos valen √2/2; media vuelta después, en 5π/4, los dos valen −√2/2.', ecuacion: ['π/4 + π = 5π/4'] }],
      respuesta: [X, ' = ', dH('π/4'), ' y ', dH('5π/4')] },
    { nivel: 2, titulo: 'La canastilla tras 7π/2', enunciado: 'Una rueda de la fortuna de radio 1 gira 7π/2 desde que la canastilla estaba a la derecha, a la altura del eje. ¿A qué altura queda respecto del eje?',
      datos: [D1.vuelta, 'La altura de la canastilla es sen x, con el radio como unidad.'],
      figura: fig(ONDA({ objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 0 }, alt: 'Rueda de la fortuna de radio 1 con la canastilla a la derecha, a la altura del eje' })),
      solucion: [{ texto: 'Se quita una vuelta completa, que no cambia el lugar de la canastilla:', ecuacion: ['7π/2 − 2π = 3π/2'] },
        { texto: 'Tres cuartos de vuelta la dejan abajo del todo:', ecuacion: [dO('sen'), '(3π/2) = −1'] }],
      respuesta: [dO('−1'), ': un radio debajo del eje'] },
    { nivel: 3, titulo: 'Cortes con la recta 1/2', enunciado: '¿Cuántas veces corta la gráfica de y = sen x a la recta y = 1/2 entre x = 0 y x = 4π?',
      alternativas: ['1', '2', '3', '4', '8'], datos: ['sen(π/6) = 1/2 y sen(5π/6) = 1/2.', D1.repite],
      figura: fig(ONDA({ x: { min: 0, max: 4 * PI, cada: 2 }, curvas: [grafica('sen', 0, DOSPI)], rectas: [{ y: 0.5, rotulo: 'y = 1/2' }],
        alt: 'Gráfica de sen x dibujada solo en la primera vuelta, de 0 a 2π, y la recta y = 1/2 hasta 4π' })),
      solucion: [{ texto: 'En la primera vuelta, la altura 1/2 se alcanza dos veces, una subiendo y otra bajando:', ecuacion: ['x = π/6', SEP, 'x = 5π/6'] },
        { texto: 'La segunda vuelta repite la primera, así que hay dos cortes más:', ecuacion: ['π/6 + 2π = 13π/6', SEP, '5π/6 + 2π = 17π/6'] },
        { texto: '2 cuenta solo la primera vuelta; 1 toma un solo corte en todo el tramo; 3 olvida uno de la segunda vuelta; 8 cuenta cuatro cortes por vuelta.' }],
      respuesta: [neg('4'), ' cortes'] },
    { nivel: 3, titulo: 'Un valor posible', enunciado: '¿Cuál de estos números puede ser un valor de y = cos x?',
      alternativas: ['√3', '3/2', '−√3/2', 'π/2', '−4/3'], datos: ['√3 ≈ 1,73; √3/2 ≈ 0,87; π/2 ≈ 1,57.', D1.avance, D1.radio],
      solucion: [{ texto: 'cos x es la abscisa de un punto de una circunferencia de radio 1, así que queda entre −1 y 1:', ecuacion: ['−1 ≤ ', dI('cos x'), ' ≤ 1'] },
        { texto: '−√3/2 ≈ −0,87 cae en ese tramo: lo da, por ejemplo, x = 5π/6.' },
        { texto: '√3, 3/2, π/2 y −4/3 se salen del tramo; π/2 además es un valor de x, no de cos x.' }],
      respuesta: [dI('−√3/2')] },
    { nivel: 3, titulo: 'Cortes de seno y coseno', enunciado: '¿En cuántos puntos se cortan las gráficas de y = sen x y de y = cos x entre x = 0 y x = 4π?',
      alternativas: ['2', '4', '1', '8', '0'], datos: ['En la primera vuelta, sen x y cos x valen lo mismo solo en π/4 y en 5π/4.', D1.repite],
      solucion: [{ texto: 'En la primera vuelta las gráficas se cortan dos veces. Como las dos funciones se repiten cada 2π, en la segunda vuelta se cortan otras dos veces:', ecuacion: ['π/4 + 2π = 9π/4', SEP, '5π/4 + 2π = 13π/4'] },
        { texto: '2 cuenta solo la primera vuelta; 1 toma un solo corte por vuelta y se queda en la primera; 8 cuenta el doble; 0 cree que no se tocan porque una empieza en 0 y la otra en 1.' }],
      respuesta: [neg('4'), ' puntos'] },
    { nivel: 3, titulo: 'De π/2 a 3π/2', enunciado: 'Cuando x va de π/2 a 3π/2, ¿cómo cambia y = sen x?',
      alternativas: ['Sube de −1 a 1', 'Baja de 1 a 0', 'Se queda en 1', 'Sube de 0 a 1', 'Baja de 1 a −1'], datos: [D1.altura, 'P gira en sentido antihorario.'],
      solucion: [{ texto: 'En π/2 la altura es la mayor y en 3π/2, la menor:', ecuacion: [dO('sen'), '(π/2) = 1', SEP, dO('sen'), '(3π/2) = −1'] },
        { texto: 'Entre los dos, P baja por el lado izquierdo de la circunferencia sin volver a subir: la altura baja todo el tiempo.' },
        { texto: '«Sube de −1 a 1» lee el tramo al revés; «baja de 1 a 0» se detiene en π; «se queda en 1» confunde la cresta con el tramo; «sube de 0 a 1» describe el tramo de 0 a π/2.' }],
      respuesta: [neg('Baja de 1 a −1')] },
    { nivel: 3, titulo: 'Vuelve a valer 1', enunciado: 'Después de x = 0, ¿cuál es el menor x positivo en que y = cos x vuelve a valer 1?',
      alternativas: ['2π', 'π', 'π/2', '4π', '1'], datos: [D1.avance, 'cos 0 = 1.', D1.vuelta],
      solucion: [{ texto: 'cos x vale 1 solo cuando P está en el punto más a la derecha. Desde ahí, P vuelve a ese punto al completar una vuelta:', ecuacion: [dI('cos'), ' 2π = 1'] },
        { texto: 'En π vale −1 y en π/2 vale 0; 4π también da 1, pero no es el menor; 1 confunde el valor de la función con el valor de x.' }],
      respuesta: [X, ' = ', dH('2π')] },
  ];

  // «Ahora tú» de la idea 1: dónde está un extremo (1), qué valor puede tomar (2) y cuántos cortes con una recta en un
  // tramo de varias vueltas (3, examen: gráficas e intersecciones). «Así se resuelve» cuenta cortes del coseno; los de
  // «Ahora tú» son del seno.
  const XS = [['0', 0], ['π/2', PI / 2], ['π', PI], ['3π/2', 3 * PI / 2], ['2π', DOSPI]];
  const EXTREMO = { sen: { máximo: 'π/2', mínimo: '3π/2' }, cos: { máximo: '2π', mínimo: 'π' } };
  function casoExtremo(rr) {
    const fn = rr.uno(['sen', 'cos']), que = rr.uno(['máximo', 'mínimo']), ok = EXTREMO[fn][que];
    const otra = fn === 'sen' ? 'cos' : 'sen', contrario = que === 'máximo' ? 'mínimo' : 'máximo';
    const d = [];
    for (const [t, x] of XS.filter(([t]) => t !== ok && t !== '0')) {
      const v = exactoDe(FNS[fn](x));
      if (t === EXTREMO[otra][que]) d.push({ id: 'cruce', texto: t, error: 'TR11', siFuera: `Ubicar un ${que} está bien, pero en ${t} es ${otra === 'sen' ? 'el seno' : 'el coseno'} el que llega a su ${que}. Ahí ${fn} x vale ${v}.` });
      else if (t === EXTREMO[fn][contrario]) d.push({ id: 'signo', texto: t, error: 'TR12', siFuera: `En ${t} la gráfica sí llega a un extremo, pero vale ${v}: es el ${contrario}, no el ${que}.` });
      else d.push({ id: `x${t}`, texto: t, error: 'FUN-POSICION', siFuera: `Buscar un cuarto de vuelta está bien, pero en ${t} ${fn} x vale ${v}, que no es su ${que}.` });
    }
    return {
      pregunta: [`¿En qué x de ⟨0; 2π] alcanza y = `, dFn(fn, `${fn} x`), ` su valor ${que}?`],
      datos: [fn === 'sen' ? D1.altura : D1.avance, '⟨0; 2π] son los x de 0 a 2π, sin el 0.'],
      opciones: opcionesFT(ok, d),
      solucion: { texto: `${fn === 'sen' ? 'La altura' : 'El avance'} de P es ${que === 'máximo' ? 'el mayor' : 'el menor'} cuando P está ${fn === 'sen' ? (que === 'máximo' ? 'arriba' : 'abajo') : (que === 'máximo' ? 'a la derecha' : 'a la izquierda')} del todo:`,
        ecuacion: [dFn(fn, fn), `(${ok}) = ${que === 'máximo' ? '1' : '−1'}`] },
    };
  }
  const DENTRO = ['−1/2', '√2/2', '−√3/2', '1', '−1', '0,4', '−0,9', '1/3', '−√2/2'];
  const FUERA = [['√3', '≈ 1,73', 'R'], ['3/2', '= 1,5', 'R'], ['π/2', '≈ 1,57', 'X'], ['−√2', '≈ −1,41', 'R'], ['−5/4', '= −1,25', 'R'], ['2', '', 'R'], ['π/3', '≈ 1,05', 'X'], ['−π', '≈ −3,14', 'X']];
  function casoPosible(rr) {
    const fn = rr.uno(['sen', 'cos']), ok = rr.uno(DENTRO), malos = [];
    while (malos.length < 3) { const m = rr.uno(FUERA); if (!malos.includes(m)) malos.push(m); }
    return {
      pregunta: ['¿Cuál de estos números puede ser un valor de y = ', dFn(fn, `${fn} x`), '?'],
      datos: [fn === 'sen' ? D1.altura : D1.avance, D1.radio, '√3 ≈ 1,73; √2 ≈ 1,41; π ≈ 3,14.'],
      opciones: opcionesFT(ok, malos.map(([t, a, k]) => (k === 'X'
        ? { id: `f${t}`, texto: t, error: 'FUN-X-Y', siFuera: `${t} sí es un valor que puede tomar x, el giro. Pero ${t} ${a} pasa de 1 en tamaño, y ${fn} x nunca sale de −1 a 1.` }
        : { id: `f${t}`, texto: t, error: 'FUN-RANGO-FUERA', siFuera: `Es un número real, pero ${t}${a ? ' ' + a : ''} se sale del tramo de −1 a 1: P nunca se aparta del centro más que el radio.` }))),
      solucion: { texto: `${fn} x es una coordenada de un punto de la circunferencia de radio 1: queda entre −1 y 1, y ${ok} cae en ese tramo.`, ecuacion: ['−1 ≤ ', dFn(fn, `${fn} x`), ' ≤ 1'] },
    };
  }
  // Cortes de y = fn x con y = k en [0; nπ], contados con un barrido fino (regla 1: la cuenta la hace el código).
  function cortes(fn, k, n) {
    const F = FNS[fn], N = 19999; let c = 0;
    for (let i = 0; i < N; i++) { const a = n * PI * i / N, b = n * PI * (i + 1) / N; if ((F(a) - k) * (F(b) - k) < 0 || Math.abs(F(b) - k) < 1e-12) c++; }
    return c;
  }
  const KS = { '1/2': 0.5, '−1/2': -0.5, '√2/2': Math.SQRT2 / 2, '−√3/2': -Math.sqrt(3) / 2, '√3/2': Math.sqrt(3) / 2, '−√2/2': -Math.SQRT2 / 2 };
  const PRIMERA = (fn, kt) => {
    const k = KS[kt], a = fn === 'sen' ? Math.asin(k) : Math.acos(k);
    const xs = fn === 'sen' ? [a < 0 ? PI - a : a, a < 0 ? DOSPI + a : PI - a] : [a, DOSPI - a];
    return xs.sort((p, q) => p - q).map(x => piQ(Math.round(x / PI * 12), 12));
  };
  function datosCortes(fn, kt) {
    const [p, q] = PRIMERA(fn, kt);
    return [`En la primera vuelta, ${fn} x = ${kt} solo en x = ${p} y en x = ${q}.`, D1.repite];
  }
  function casoCortes(rr) {
    const kt = rr.uno(['1/2', '−1/2', '√2/2', '−√3/2', '√3/2']), n = rr.uno([3, 4, 5]), fn = 'sen';
    const ok = cortes(fn, KS[kt], n), una = 2, mitad = Math.floor(n / 2), otro = cortes(fn, -KS[kt], n);
    return {
      pregunta: ['¿Cuántas veces corta la gráfica de y = ', dO('sen x'), ` a la recta y = ${kt} entre x = 0 y x = ${piQ(n)}?`],
      datos: datosCortes(fn, kt),
      opciones: opcionesFT(String(ok), [
        { id: 'una', texto: String(una), error: 'TR22', siFuera: `Los dos cortes de la primera vuelta están bien, pero la gráfica sigue hasta ${piQ(n)} y repite lo que hizo.` },
        { id: 'mitad', texto: String(mitad), error: 'TR22', siFuera: `Contar las vueltas está bien, pero en cada vuelta completa hay dos cortes, no uno.` },
        { id: 'signo', texto: String(otro), error: 'TR12', siFuera: `Ese sería el número de cortes con y = ${KS[kt] > 0 ? '−' : ''}${kt.replace('−', '')}, del otro lado del eje. Con ${kt}, los cortes caen en otras partes de cada vuelta.` },
        { id: 'doble', texto: String(2 * n), error: 'FUN-DOBLE', siFuera: `Dos cortes por cada vuelta está bien, pero ${piQ(n)} no son ${n} vueltas: cada vuelta mide 2π.` },
        { id: 'mas', texto: String(ok + 1), error: 'FUN-BORDE-CORTE', siFuera: `Repetir la primera vuelta está bien, pero el último corte que cuentas ya pasa de ${piQ(n)}.` },
      ]),
      solucion: { texto: `Se toman los dos cortes de la primera vuelta y se les suma 2π mientras no pasen de ${piQ(n)}: quedan ${ok}.`, ecuacion: [`${ok} cortes en [0; ${piQ(n)}]`] },
    };
  }
  // «Así se resuelve» de la idea 1: los cortes del coseno (lista propia; la prueba comprueba que no repite «Ahora tú»).
  const RES1 = [['1/2', 3], ['−1/2', 4], ['√2/2', 3], ['−√3/2', 5], ['√3/2', 4], ['−√2/2', 3], ['1/2', 5], ['−1/2', 3], ['√3/2', 5], ['√2/2', 4]];
  function resuelveCortes(kt, n) {
    const fn = 'cos', k = KS[kt], ok = cortes(fn, k, n), [p, q] = PRIMERA(fn, kt);
    const lista = [];
    for (const x0 of [p, q]) {
      const v = Math.acos(k) * (x0 === p ? 1 : -1) + (x0 === p ? 0 : DOSPI);
      for (let j = 0; v + j * DOSPI <= n * PI + 1e-9; j++) lista.push(piQ(Math.round((v + j * DOSPI) / PI * 12), 12));
    }
    return {
      enunciado: [`¿Cuántas veces corta la gráfica de y = `, dI('cos x'), ` a la recta y = ${kt} entre x = 0 y x = ${piQ(n)}?`],
      datos: datosCortes(fn, kt),
      dibujo: fig(ONDA({ x: { min: 0, max: n * PI, cada: n > 4 ? 1 : 2 }, curvas: [grafica('cos', 0, DOSPI)], rectas: [{ y: k, rotulo: `y = ${kt}` }],
        alt: `Gráfica de cos x dibujada en su primera vuelta y la recta y = ${kt} hasta ${piQ(n)}` })),
      pasos: [
        { tipo: 'pide', texto: [`Piden cuántas veces la curva del coseno cruza la recta horizontal y = ${kt} en el tramo de 0 a ${piQ(n)}.`] },
        { tipo: 'datos', texto: [`En la primera vuelta, el coseno vale ${kt} en ${p} y en ${q}. El tramo mide ${piQ(n)}: ${n % 2 ? (n === 1 ? 'media vuelta' : `${(n - 1) / 2} ${n === 3 ? 'vuelta' : 'vueltas'} y media`) : `${n / 2} ${n === 2 ? 'vuelta' : 'vueltas'}`}.`] },
        { tipo: 'regla', texto: ['El coseno se repite cada 2π: cada corte de la primera vuelta vuelve a aparecer 2π más adelante, mientras no pase del tramo.'], ecuacion: [dI('cos'), '(x + 2π) = ', dI('cos'), ' x'] },
        { tipo: 'cuentas', texto: ['Sumo 2π a cada corte y me quedo con los que no pasan del borde:'], ecuacion: [lista.join('; ')],
          dibujo: fig(ONDA({ x: { min: 0, max: n * PI, cada: n > 4 ? 1 : 2 }, curvas: [grafica('cos', 0, n * PI)], rectas: [{ y: k, rotulo: `y = ${kt}` }],
            alt: `Gráfica de cos x de 0 a ${piQ(n)} con la recta y = ${kt}` })) },
        { tipo: 'sentido', texto: [`Cada vuelta completa aporta dos cortes; ${n % 2 ? 'la media vuelta final aporta uno' : 'no sobra ningún tramo'}. En total, ${ok}.`] },
      ],
      respuesta: [neg(String(ok)), ' cortes'],
    };
  }

  // «En el mundo» de la idea 1: los audífonos que cancelan el ruido con la misma onda corrida media vuelta.
  const MUNDO1 = {
    hecho: 'Audífonos que apagan el ruido con otra onda',
    parrafos: [
      'El ruido del motor de un bus llega al oído como una onda: el aire empuja y afloja una y otra vez. Unos audífonos con cancelación de ruido escuchan esa onda con un micrófono y, en el mismo instante, emiten otra igual pero corrida media vuelta.',
      ['Correr la onda media vuelta, un giro de π, le cambia el signo a cada valor del seno:',
        { linea: [dO('sen'), '(x + π) = −', dO('sen'), ' x'] },
        'Donde una onda empuja el aire, la otra lo afloja, y las dos se anulan en el oído. La idea la patentó Paul Lueg en 1936, mucho antes de que existieran estos audífonos.'],
    ],
    pregunta: {
      texto: 'Si el audífono se atrasara una vuelta entera, un giro de 2π, en vez de media vuelta, ¿qué pasaría con el ruido?',
      opciones: [
        { id: 'c', texto: 'Se oiría más fuerte: las dos ondas empujan a la vez', correcta: true },
        { id: 'anula', texto: 'Se apagaría igual: también es una onda corrida', error: 'FUN-CORRE-ANULA',
          siFuera: 'Es cierto que correr una onda puede apagar otra, pero solo cuando la corre media vuelta. Una vuelta entera deja cada valor del seno igual.' },
        { id: 'media', texto: 'Se apagaría a medias', error: 'FUN-CORRE-MEDIA',
          siFuera: 'Pensar que el atraso cambia algo está bien, pero una vuelta entera devuelve la onda a su mismo lugar: queda igual a la del ruido, no a medias.' },
      ],
      porque: 'El seno se repite cada 2π: atrasada una vuelta, la onda del audífono es igual a la del ruido. Las dos empujan el aire a la vez y el ruido se refuerza.',
    },
    fuente: 'P. Lueg, «Process of silencing sound oscillations», patente US 2 043 416 (9 jun 1936).',
  };

  const senCos = {
    id: 'altura-desenrollada',
    titulo: 'La vuelta hecha gráfica',
    pregunta: '¿Qué dibuja la altura de una rueda que gira?',
    temas: ['Funciones seno y coseno'],
    pieza: PZ,
    aprendizaje: 'sen x anota la altura del punto que gira; cos x, su avance. Las dos van de −1 a 1 y se repiten cada 2π.',
    actividad: 'Girar una rueda de la fortuna y ver cómo se dibuja la altura de la canastilla.',
    lee: {
      tarjetas: [
        { titulo: 'La rueda de la fortuna', texto: ['Una rueda de la fortuna de radio 1 gira desde que la canastilla P estaba a la derecha, a la altura del eje. En el dibujo ya giró un poco: el arco carmín marca ese giro, ', X, ', en radianes. La altura de P sobre el eje es sen x, y su avance a la derecha, cos x.'],
          pieza: PZ, dibujo: { datos: ONDA({ objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 50, tramo: [0, 50] }, alt: 'Rueda de la fortuna de radio 1: la canastilla P salió de la derecha, a la altura del eje, y giró un poco hacia arriba; el arco carmín marca el giro x' }), estado: {} } },
        { titulo: 'Una función', texto: 'A cada giro x le toca una sola altura: eso hace que y = sen x sea una función trigonométrica. Si se anota la altura para cada x, una al lado de otra, sale una gráfica: x a lo ancho, la altura a lo alto.' },
        { titulo: 'El eje x mide giros', texto: ['En el eje de abajo, ', X, ' va en radianes: π/2 es un cuarto de vuelta, π es media vuelta, unos 3,14, y 2π es la vuelta entera.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Gira la rueda y sigue la raya punteada: lleva la altura de la canastilla al punto de la gráfica. ¿Hasta dónde sube y hasta dónde baja la curva?' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'En una rueda de la fortuna de radio 1, la gráfica anota la altura de la canastilla P para cada giro x.',
      mision: {
        texto: ['Busca otro ', X, ' de la primera vuelta con la canastilla a 1/2 del eje.'],
        logrado: val => val.g === 150,
        bien: 'Listo: en 5π/6 la canastilla vuelve a 1/2. Dos giros, la misma altura.',
      },
      voz: '¿A qué altura queda la canastilla en cada cuarto de vuelta?',
      leyenda: [
        { s: X, t: 'cuánto giró la rueda, en radianes' },
        { s: 'P', t: 'la canastilla' },
        { s: dO('sen x'), t: 'altura de P sobre el eje, en radios' },
        { s: 'π', t: 'media vuelta, unos 3,14' },
      ],
      controles: [{ id: 'g', etiqueta: 'x', color: 'c-h', min: 0, max: 360, paso: 15, inicio: 30, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: rueda1(val.g), estado: {} }),
      lectura: val => lectura1(val.g),
      minimo: 3,
      arrastres: [{ id: 'punto', etiqueta: 'punto de la gráfica: cambia x', color: 'c-h',
        donde: val => { const g = TF().geometria(rueda1(val.g)), x = rad(val.g); return { x: g.X(x), y: g.Y(Math.sin(x)) }; },
        mover: (pt, val) => ({ g: Math.max(0, Math.min(360, TF().geometria(rueda1(val.g)).xDe(pt.x) * 180 / PI)) }) }],
    },
    predice: {
      pregunta: 'Ahora la gráfica anota cos x: cuánto se aparta la canastilla a la derecha del eje de la rueda. ¿Cómo empieza esa gráfica en x = 0?',
      datos: ['En x = 0, la canastilla está en el punto más a la derecha de la rueda.', 'El radio de la rueda mide 1.'],
      voz: 'Piensa dónde está la canastilla al empezar.',
      opciones: [
        { id: 'c', texto: 'En 1, y baja hasta −1 en x = π', correcta: true },
        { id: 'seno', texto: 'En 0, y sube hasta 1 en x = π/2', error: 'TR11', siFuera: 'Así empieza el seno, que anota la altura. Pero en x = 0 la canastilla está en el punto más a la derecha: se aparta 1 del eje, no 0.' },
        { id: 'baja', texto: 'En 0, y baja hasta −1 en x = π/2', error: 'TR20', siFuera: 'Es cierto que la gráfica baja al empezar, pero la canastilla ya está lo más a la derecha posible: la gráfica empieza en 1, no en 0.' },
        { id: 'menos', texto: 'En −1, y sube hasta 1 en x = π', error: 'TR12', siFuera: 'Leer el avance como un número con signo está bien, pero a la derecha del eje es positivo: la gráfica empieza en 1, no en −1.' },
      ],
      dibujo: { datos: ONDA({ objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 0 }, alt: 'Rueda de la fortuna con la canastilla en el punto más a la derecha y el plano de la gráfica vacío' }), estado: {} },
      revelar: { datos: ONDA({ objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 0 }, curvas: [grafica('cos', 0, DOSPI, { rotulo: 'cos x', en: [3 * PI / 2, 0], lado: 'se' })],
        puntos: [{ x: 0, y: 1, color: 'i', rotulo: '1', lado: 'ne' }, { x: PI, y: -1, color: 'i', rotulo: '−1', lado: 's' }],
        alt: 'La gráfica de cos x empieza en 1, baja hasta −1 en π y vuelve a 1 en 2π' }), estado: {} },
      coincide: 'Coincide: el coseno empieza en 1, baja hasta −1 en π y vuelve a 1 en 2π.',
      noCoincide: 'Revisemos: en x = 0 la canastilla está a la derecha, a 1 del eje; en π, a la izquierda, a −1.',
    },
    mira: {
      haz: ['Da una segunda vuelta', 'Anota el avance', 'Mira la banda'],
      pieza: PZ,
      datos: ONDA({
        x: { min: 0, max: 4 * PI, cada: 2 },
        franjas: [{ eje: 'y', de: -1, a: 1, color: 'f', desde: 4 }],
        curvas: [grafica('sen', 0, DOSPI, { desde: 1, rotulo: 'sen x', en: [PI / 2, 1], lado: 'n' }), grafica('sen', DOSPI, 4 * PI, { desde: 2 }),
          grafica('cos', 0, 4 * PI, { desde: 3, discontinua: true, rotulo: 'cos x', en: [DOSPI, 1], lado: 'ne' })],
        alt: 'Gráficas de sen x y cos x de 0 a 4π: las dos quedan entre −1 y 1 y repiten su forma cada 2π',
      }),
      voz: 'Una vuelta de la rueda, un tramo de gráfica.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En una vuelta, el seno sube de 0 a 1 en π/2, baja hasta −1 en 3π/2 y vuelve a 0 en 2π.', ecuacion: [dO('sen'), '(π/2) = 1', SEP, dO('sen'), '(3π/2) = −1'] },
        { estado: { corte: 2 }, texto: 'En la segunda vuelta, la canastilla pasa por los mismos lugares: la gráfica repite su forma.', ecuacion: [dO('sen'), '(', X, ' + 2π) = ', dO('sen'), ' ', X] },
        { estado: { corte: 3 }, texto: 'El coseno anota el avance a la derecha: empieza en 1, llega a −1 en π y vuelve a 1 en 2π.', ecuacion: [dI('cos'), ' 0 = 1', SEP, dI('cos'), ' π = −1'] },
        { estado: { corte: 4 }, texto: 'Ninguna de las dos sale de la banda entre −1 y 1: la canastilla nunca se aparta del eje más que el radio.', ecuacion: ['−1 ≤ ', dO('sen x'), ' ≤ 1', SEP, '−1 ≤ ', dI('cos x'), ' ≤ 1'] },
      ],
    },
    regla: {
      texto: 'Las funciones y = sen x e y = cos x existen para todo número real x. Las dos toman todos los valores de −1 a 1, su rango, y se repiten cada 2π. El seno empieza en 0, llega a 1 en π/2 y a −1 en 3π/2; el coseno empieza en 1 y llega a −1 en π.',
      ecuacion: ['Rango: [−1; 1]', SEP, dO('sen'), '(', X, ' + 2π) = ', dO('sen'), ' ', X, SEP, dI('cos'), '(', X, ' + 2π) = ', dI('cos'), ' ', X],
      condicion: 'x se mide en radianes: un giro de x radios de arco. Si x estuviera en grados, la vuelta mediría 360°.',
      voz: 'Una vuelta, una onda; la onda nunca sale de −1 a 1.',
      dibujo: { pieza: PZ, datos: ONDA({ curvas: [grafica('sen', 0, DOSPI, { rotulo: 'sen x', en: [PI / 2, 1], lado: 'n' }), grafica('cos', 0, DOSPI, { discontinua: true, rotulo: 'cos x', en: [DOSPI, 1], lado: 'no' })],
        rectas: [{ y: 1 }, { y: -1 }], periodos: [{ de: 0, a: DOSPI, y: 1.42, color: 'f', rotulo: 'una vuelta: 2π' }],
        alt: 'Gráficas de sen x y cos x en una vuelta, de 0 a 2π, entre las rectas y = 1 e y = −1; la llave de 2π marca una vuelta' }), estado: {} },
    },
    mundo: MUNDO1,
    resuelve: { pieza: PZ, generar: sem => resuelveCortes(...RES1[((sem % RES1.length) + RES1.length) % RES1.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Piensa dónde está la canastilla antes de mirar las opciones.',
      generar(sem) { return sinRepetir([casoExtremo, casoPosible, casoCortes][((sem % 3) + 3) % 3], sem, senCos); },
    },
  };

  // ---------- Idea 2: amplitud y línea media ----------
  // Cambia: el radio A de la rueda y la altura D de su eje. · Permanece: la vuelta de 0 a 2π. · Progresa: la onda que
  // sube y baja A alrededor de la recta y = D. · Se reserva: A negativa (la predicción). · Debe verse: que D sube la onda
  // entera y A la estira, cada uno por su lado.
  const YR = { min: 0, max: 22, paso: 2 };
  const rueda2 = (A, D) => ({
    x: { min: 0, max: DOSPI, cada: 2 }, y: YR,
    objeto: { tipo: 'rueda', r: A, cy: D, ang: 90, suelo: 0 }, enlace: { x: PI / 2, y: D + A },
    rectas: [{ y: D, rotulo: 'línea media', lado: 'no' }],
    curvas: [{ puntos: muestra(x => A * Math.sin(x) + D, 0, DOSPI), color: 'o' }],
    puntos: [{ x: PI / 2, y: D + A, color: 'o', rotulo: `${D + A} m`, lado: 'ne' }, { x: 3 * PI / 2, y: D - A, color: 'o', rotulo: `${D - A} m`, lado: 'se' }],
    alt: `Rueda de la fortuna de radio ${A} m con el eje a ${D} m del suelo; la gráfica de la altura de la canastilla va de ${D - A} m a ${D + A} m alrededor de la línea media, a ${D} m`,
  });
  // Una expresión y = A fn x + D como se escribe: «y = −3 cos x + 2», «y = 4 sen x − 1», «y = sen x + 3».
  const coef = A => (A === 1 ? '' : A === -1 ? '−' : `${ent(A)} `);
  const masD = D => (D ? (D < 0 ? ` − ${-D}` : ` + ${D}`) : '');
  const exprAD = (A, fn, D) => `y = ${coef(A)}${fn} x${masD(D)}`;
  const exprDA = (D, A, fn) => `y = ${ent(D)} ${A < 0 ? '−' : '+'} ${Math.abs(A) === 1 ? '' : Math.abs(A) + ' '}${fn} x`;
  const D2 = {
    rango: 'sen x y cos x toman todos los valores de −1 a 1.',
    forma: 'En y = A sen x + D (o con cos x), la onda sube y baja |A| alrededor de la recta y = D.',
    amp: 'La amplitud es |A|, el valor de A sin su signo.',
  };
  // Ejemplos de la idea 2 (cuentas rehechas aparte, cuentas-ejemplos.js: máximos y mínimos con un barrido de x).
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'La amplitud', enunciado: '¿Cuál es la amplitud de y = 5 sen x?',
      datos: [D2.forma, D2.amp],
      solucion: [{ texto: 'El número que multiplica al seno es 5, y no se suma nada al final:', ecuacion: ['amplitud = |5| = 5'] }],
      respuesta: ['Amplitud: ', neg('5')] },
    { nivel: 1, titulo: 'La línea media', enunciado: '¿Cuál es la línea media de y = 2 cos x + 3?',
      datos: [D2.forma],
      solucion: [{ texto: 'El número que se suma al final es 3: la onda sube y baja 2 alrededor de la recta y = 3.' }],
      respuesta: ['La recta y = ', neg('3')] },
    { nivel: 1, titulo: 'Hasta dónde sube', enunciado: '¿Cuál es el valor máximo de y = 4 sen x + 1?',
      datos: [D2.rango],
      solucion: [{ texto: 'El seno llega a 1, su valor más alto, y entonces:', ecuacion: ['4 · 1 + 1 = 5'] }],
      respuesta: ['Máximo: ', dO('5')] },
    { nivel: 1, titulo: 'Hasta dónde baja', enunciado: '¿Cuál es el valor mínimo de y = 3 cos x + 2?',
      datos: [D2.rango],
      solucion: [{ texto: 'El coseno llega a −1, su valor más bajo, y entonces:', ecuacion: ['3 · (−1) + 2 = −1'] }],
      respuesta: ['Mínimo: ', dI('−1')] },
    { nivel: 1, titulo: 'La rueda de la feria', enunciado: 'Una rueda de la fortuna tiene 6 m de radio y su eje está a 8 m del suelo. ¿Entre qué alturas se mueve la canastilla?',
      datos: ['La canastilla sube y baja un radio respecto de la altura del eje.'],
      figura: fig({ x: { min: 0, max: DOSPI, cada: 2 }, y: YR, objeto: { tipo: 'rueda', r: 6, cy: 8, ang: 0, suelo: 0 }, alt: 'Rueda de la fortuna de 6 m de radio con el eje a 8 m del suelo, junto a un plano vacío' }),
      solucion: [{ texto: 'Abajo del todo, la canastilla queda un radio bajo el eje; arriba, un radio sobre él:', ecuacion: ['8 − 6 = 2', SEP, '8 + 6 = 14'] }],
      respuesta: ['De ', neg('2 m'), ' a ', neg('14 m')] },
    { nivel: 2, titulo: 'Con A negativa', enunciado: '¿Cuál es la amplitud de y = −3 cos x + 2?',
      datos: [D2.forma, D2.amp],
      solucion: [{ texto: 'Aquí A = −3. La amplitud es una distancia, así que no lleva signo:', ecuacion: ['|−3| = 3'] },
        { texto: 'El signo menos solo voltea la onda: empieza en su punto más bajo en vez del más alto.' }],
      respuesta: ['Amplitud: ', neg('3')] },
    { nivel: 2, titulo: 'El rango con una resta', enunciado: '¿Cuál es el rango de y = 2 sen x − 5?',
      datos: [D2.rango],
      solucion: [{ texto: 'Se reemplaza el seno por su valor más bajo y por el más alto:', ecuacion: ['2 · (−1) − 5 = −7', SEP, '2 · 1 − 5 = −3'] },
        { texto: 'La onda queda entera debajo del eje x, alrededor de la recta y = −5.' }],
      respuesta: ['Rango: ', dO('[−7; −3]')] },
    { nivel: 2, titulo: 'Hallar A y D', enunciado: 'Una onda y = A sen x + D, con A positiva, va de −1 a 5. ¿Cuánto valen A y D?',
      datos: [D2.forma, 'La línea media está a la mitad entre el mínimo y el máximo.'],
      solucion: [{ texto: 'La línea media es el promedio de los extremos, y la amplitud es lo que falta para llegar al máximo:', ecuacion: ['(5 + (−1)) ÷ 2 = 2', SEP, '5 − 2 = 3'] }],
      respuesta: ['A = ', neg('3'), ' y D = ', neg('2')] },
    { nivel: 2, titulo: 'Un máximo con coseno', enunciado: '¿En qué x de [0; 2π] alcanza y = −2 cos x + 1 su valor máximo, y cuánto vale?',
      datos: ['cos x vale 1 en x = 0 y en x = 2π, y vale −1 en x = π.'],
      solucion: [{ texto: 'El coseno va multiplicado por −2, un número negativo: el valor más alto llega cuando el coseno es el más bajo, −1:', ecuacion: ['−2 · (−1) + 1 = 3'] },
        { texto: 'Eso pasa en x = π. En 0 y en 2π, la expresión vale −1: es su mínimo.' }],
      respuesta: ['En ', X, ' = ', dH('π'), '; máximo ', dI('3')] },
    { nivel: 2, titulo: 'Frío y calor de un día', enunciado: 'En un día de Juliaca, la temperatura en °C se modela con y = 8 sen x + 5, para x de 0 a 2π. ¿Cuántos grados hay entre la más alta y la más baja?',
      datos: [D2.rango, 'Modelo con valores aproximados.'],
      solucion: [{ texto: 'La más alta y la más baja del día:', ecuacion: ['8 · 1 + 5 = 13', SEP, '8 · (−1) + 5 = −3'] },
        { texto: 'La diferencia es el doble de la amplitud:', ecuacion: ['13 − (−3) = 16'] }],
      respuesta: [neg('16 °C')] },
    { nivel: 3, titulo: 'El mínimo con un menos adelante', enunciado: '¿Cuál es el valor mínimo de y = −4 sen x + 3?',
      alternativas: ['−1', '7', '−4', '3', '1'], datos: [D2.rango],
      solucion: [{ texto: 'El seno va multiplicado por −4, un número negativo: el mínimo llega cuando el seno vale 1, su valor más alto:', ecuacion: ['−4 · 1 + 3 = −1'] },
        { texto: '7 es el máximo, que llega con el seno en −1; −4 es A sola, sin la línea media; 3 es la línea media; 1 resta la línea media a la amplitud.' }],
      respuesta: ['Mínimo: ', dO('−1')] },
    { nivel: 3, titulo: 'La canastilla de un modelo', enunciado: 'La altura de una canastilla, en metros, sigue h = 9 − 7 cos x. ¿Entre qué alturas se mueve?',
      alternativas: ['[2; 9]', '[−7; 7]', '[−16; −2]', '[9; 16]', '[2; 16]'], datos: [D2.rango],
      solucion: [{ texto: 'La onda sube y baja 7 m alrededor de 9 m:', ecuacion: ['9 − 7 = 2', SEP, '9 + 7 = 16'] },
        { texto: '[2; 9] se queda en la línea media; [−7; 7] olvida los 9 m del eje; [−16; −2] cambia los signos; [9; 16] solo mira la mitad de arriba.' }],
      respuesta: [dI('[2; 16]'), ', en metros'] },
    { nivel: 3, titulo: 'La ecuación de la onda', enunciado: 'Una onda de la forma y = D + A cos x, con A positiva, tiene su máximo en 7 y su mínimo en −3. ¿Cuál es su ecuación?',
      alternativas: ['y = −3 + 7 cos x', 'y = 2 + 7 cos x', 'y = 7 + 5 cos x', 'y = 2 + 5 cos x', 'y = 5 + 2 cos x'], datos: [D2.forma, 'La línea media está a la mitad entre el mínimo y el máximo.'],
      solucion: [{ texto: 'La línea media es el promedio de los extremos, y la amplitud, la distancia de ahí al máximo:', ecuacion: ['(7 + (−3)) ÷ 2 = 2', SEP, '7 − 2 = 5'] },
        { texto: 'y = −3 + 7 cos x pone el mínimo y el máximo tal cual, y su máximo sería 4; y = 2 + 7 cos x toma el máximo como amplitud y subiría a 9.' },
        { texto: 'y = 7 + 5 cos x pone la línea media en el máximo; y = 5 + 2 cos x cambia A por D y bajaría solo a 3.' }],
      respuesta: [neg('y = 2 + 5 cos x')] },
    { nivel: 3, titulo: 'La más alta en la puna', enunciado: 'En un día de invierno, la temperatura de un pueblo de la puna, en °C, sigue y = 4 − 9 sen x. ¿Cuál fue la más alta?',
      alternativas: ['−5 °C', '4 °C', '13 °C', '9 °C', '−9 °C'], datos: [D2.rango, 'Modelo con valores aproximados.'],
      solucion: [{ texto: 'El seno va multiplicado por −9, un número negativo: la más alta llega cuando el seno vale −1:', ecuacion: ['4 − 9 · (−1) = 13'] },
        { texto: '−5 °C es la más baja; 4 °C es la línea media; 9 °C es la amplitud sola; −9 °C toma A con su signo, sin la línea media.' }],
      respuesta: ['La más alta: ', dO('13 °C')] },
    { nivel: 3, titulo: 'El mismo rango', enunciado: '¿Cuál de estas funciones tiene el mismo rango que y = 3 sen x + 1?',
      alternativas: ['y = 3 cos x − 1', 'y = −3 cos x + 1', 'y = 2 sen x + 2', 'y = 4 sen x', 'y = 3 sen x + 3'], datos: [D2.forma, D2.rango],
      solucion: [{ texto: 'y = 3 sen x + 1 va de 1 − 3 a 1 + 3, es decir, de −2 a 4. Hace falta la misma línea media, 1, y la misma amplitud, 3:', ecuacion: ['|−3| = 3'] },
        { texto: 'y = −3 cos x + 1 la tiene: el signo menos no cambia la amplitud. y = 3 cos x − 1 va de −4 a 2; y = 2 sen x + 2, de 0 a 4; y = 4 sen x, de −4 a 4; y = 3 sen x + 3, de 0 a 6.' }],
      respuesta: [neg('y = −3 cos x + 1')] },
  ];

  // «Ahora tú» de la idea 2: la amplitud (1), un extremo (2) y la ecuación a partir del máximo y el mínimo (3, examen,
  // San Marcos 2026-II). «Así se resuelve» pide el rango, de otra lista.
  const AS2 = [-5, -4, -3, -2, 2, 3, 4, 5, 6], DS2 = [-3, -2, -1, 1, 2, 3, 4];
  function casoAmplitud(rr) {
    const A = rr.uno(AS2), D = rr.uno(DS2), fn = rr.uno(['sen', 'cos']), a = Math.abs(A);
    return {
      pregunta: [`¿Cuál es la amplitud de `, dFn(fn, exprAD(A, fn, D)), '?'],
      // Lector en frío (1 dic): «la amplitud es |A|» regalaba la respuesta. Ahora van la definición y el rango del seno.
      datos: [`En y = A ${fn} x + D, la recta y = D es la línea media.`, 'La amplitud es lo que la onda sube sobre su línea media.', D2.rango],
      opciones: opcionesFT(String(a), [
        A < 0 ? { id: 'signo', texto: ent(A), error: 'FUN-AMP-SIGNO', siFuera: `Tomar el número que multiplica a ${fn} x está bien, pero la amplitud es una distancia: no lleva el signo de A.` } : null,
        { id: 'd', texto: ent(D), error: 'FUN-SOLO-D', siFuera: `${ent(D)} es la línea media, adonde sube o baja la onda entera. La amplitud es lo que la onda sube sobre ella.` },
        { id: 'max', texto: ent(D + a), error: 'TR19', siFuera: `${ent(D + a)} es el valor máximo de la onda. La amplitud se mide desde la línea media, y = ${ent(D)}, no desde el eje.` },
        { id: 'doble', texto: String(2 * a), error: 'FUN-AMP-DOBLE', siFuera: `${2 * a} es lo que hay del valle a la cresta. La amplitud es la mitad: solo de la línea media a la cresta.` },
      ]),
      solucion: { texto: `A = ${ent(A)}: la amplitud es su valor sin signo. D = ${ent(D)} solo sube o baja la onda.`, ecuacion: [`|${ent(A)}| = ${a}`] },
    };
  }
  function casoExtremo2(rr) {
    const A = rr.uno(AS2), D = rr.uno(DS2), fn = rr.uno(['sen', 'cos']), a = Math.abs(A), que = rr.uno(['máximo', 'mínimo']);
    const ok = que === 'máximo' ? D + a : D - a, otro = que === 'máximo' ? D - a : D + a, signo = que === 'máximo' ? D + A : D - A;
    return {
      pregunta: [`¿Cuál es el valor ${que} de `, dFn(fn, exprAD(A, fn, D)), '?'],
      datos: [`${fn} x toma todos los valores de −1 a 1.`],
      opciones: opcionesFT(ent(ok), [
        { id: 'otro', texto: ent(otro), error: 'FUN-MAX-MIN', siFuera: `${ent(otro)} sí es un extremo de la onda, pero es el ${que === 'máximo' ? 'mínimo' : 'máximo'}.` },
        { id: 'signo', texto: ent(signo), error: 'FUN-AMP-SIGNO', siFuera: `Sumar A con la línea media está bien, pero con A = ${ent(A)} hay que mirar qué valor de ${fn} x da el ${que}: el signo de A cambia cuál es.` },
        { id: 'a', texto: String(a), error: 'TR19', siFuera: `${a} es la amplitud, lo que la onda sube y baja. Falta contarla desde la línea media, y = ${ent(D)}.` },
        { id: 'd', texto: ent(D), error: 'FUN-SOLO-D', siFuera: `${ent(D)} es la línea media, el centro de la onda. La onda ${que === 'máximo' ? 'sube' : 'baja'} ${a} más.` },
      ]),
      solucion: { texto: `El ${que} llega cuando ${fn} x vale ${(que === 'máximo') === (A > 0) ? '1' : '−1'}:`, ecuacion: [`${ent(A)} · ${(que === 'máximo') === (A > 0) ? '1' : '(−1)'} ${D < 0 ? '−' : '+'} ${Math.abs(D)} = ${ent(ok)}`] },
    };
  }
  function casoModelo(rr) {
    const D = rr.uno([-2, -1, 1, 2, 3, 4, 5]), A = rr.uno([2, 3, 4, 5, 6]), fn = rr.uno(['sen', 'cos']);
    const m = D - A, M = D + A;
    return {
      pregunta: [`Una onda de la forma y = D + A ${fn} x, con A positiva, tiene su máximo en ${ent(M)} y su mínimo en ${ent(m)}. ¿Cuál es su ecuación?`],
      datos: ['La línea media está a la mitad entre el mínimo y el máximo.', 'La amplitud es la distancia de la línea media al máximo.'],
      opciones: opcionesFT(exprDA(D, A, fn), [
        { id: 'crudo', texto: exprDA(m, M, fn), error: 'FUN-PARAM-CRUDO', siFuera: `Usar el mínimo y el máximo está bien, pero no van tal cual: esa onda subiría hasta ${ent(m + Math.abs(M))}.` },
        { id: 'amp', texto: exprDA(D, M, fn), error: 'TR19', siFuera: `La línea media está bien, pero ${ent(M)} es el máximo, no la amplitud: esa onda subiría hasta ${ent(D + Math.abs(M))}.` },
        { id: 'dmax', texto: exprDA(M, A, fn), error: 'FUN-D-MAX', siFuera: `La amplitud está bien, pero la línea media es el promedio de los extremos, no el máximo: esa onda subiría hasta ${ent(M + A)}.` },
        { id: 'cambia', texto: exprDA(A, D, fn), error: 'FUN-CAMBIA-AD', siFuera: `Los dos números están bien calculados, pero en lugares cambiados: ${ent(A)} es la amplitud y ${ent(D)} la línea media.` },
      ]),
      solucion: { texto: 'La línea media es el promedio de los extremos y la amplitud, lo que falta hasta el máximo:', ecuacion: [`D = (${ent(M)} + ${m < 0 ? `(${ent(m)})` : m}) ÷ 2 = ${ent(D)}`, SEP, `A = ${ent(M)} − ${D < 0 ? `(${ent(D)})` : D} = ${A}`] },
    };
  }
  // «Así se resuelve» de la idea 2: el rango de y = A fn x + D (lista propia).
  const RES2 = [[3, 'cos', -2], [-2, 'sen', 4], [5, 'sen', 1], [-4, 'cos', -1], [2, 'cos', 3], [-6, 'sen', 2], [4, 'sen', -3], [-3, 'cos', 5], [7, 'cos', 2], [-5, 'sen', -2]];
  function resuelveRango2(A, fn, D) {
    const a = Math.abs(A), lo = D - a, hi = D + a;
    return {
      enunciado: ['¿Cuál es el rango de ', dFn(fn, exprAD(A, fn, D)), '?'],
      datos: [`${fn} x toma todos los valores de −1 a 1.`],
      dibujo: fig({ x: { min: 0, max: DOSPI, cada: 2 }, y: { min: Math.min(0, lo - 2), max: Math.max(0, hi + 2), paso: 1 }, rectas: [{ y: D, rotulo: 'línea media', lado: 'no' }], alt: `Plano con la línea media y = ${ent(D)}` }),
      pasos: [
        { tipo: 'pide', texto: ['Piden el rango: todos los valores que toma y mientras x recorre los números reales.'] },
        { tipo: 'datos', texto: [`A = ${ent(A)} multiplica a ${fn} x y D = ${ent(D)} se suma al final.`] },
        { tipo: 'regla', texto: ['La onda sube y baja |A| alrededor de la línea media y = D: va de D − |A| a D + |A|. El signo de A solo voltea la onda.'], ecuacion: ['Rango: [D − |A|; D + |A|]'] },
        { tipo: 'cuentas', texto: [`Con |A| = ${a} y D = ${ent(D)}:`], ecuacion: [`${ent(D)} − ${a} = ${ent(lo)}`, SEP, `${ent(D)} + ${a} = ${ent(hi)}`],
          dibujo: fig({ x: { min: 0, max: DOSPI, cada: 2 }, y: { min: Math.min(0, lo - 2), max: Math.max(0, hi + 2), paso: 1 }, rectas: [{ y: D, rotulo: 'línea media', lado: 'no' }],
            curvas: [{ puntos: muestra(x => A * FNS[fn](x) + D, 0, DOSPI), color: COL[fn] }], franjas: [{ eje: 'y', de: lo, a: hi, color: 'f' }],
            alt: `Onda ${exprAD(A, fn, D)}: va de ${ent(lo)} a ${ent(hi)}` }) },
        { tipo: 'sentido', texto: [`El rango mide ${2 * a}, el doble de la amplitud, y su centro es ${ent(D)}, la línea media.`] },
      ],
      respuesta: ['Rango: ', dFn(fn, `[${ent(lo)}; ${ent(hi)}]`)],
    };
  }

  // «En el mundo» de la idea 2: las horas de luz en Puno y en Lima (solsticios de 2026; auditoría: rehecho con el cálculo astronómico, 11 h 11 / 13 h 4 y 11 h 25 / 12 h 50).
  const MUNDO2 = {
    hecho: 'En Puno, el día largo dura casi dos horas más',
    parrafos: [
      'Las horas de luz de cada día suben y bajan a lo largo del año como una onda. En Puno, el día más corto es el 21 de junio, con unas 11 h 11 min de luz, y el más largo es el 21 de diciembre, con unas 13 h 4 min.',
      ['La línea media de esa onda es el promedio de los dos extremos, y su amplitud es la mitad de lo que hay entre ellos:',
        { linea: ['(11 h 11 min + 13 h 4 min) ÷ 2 ≈ 12 h 8 min'] },
        { linea: ['(13 h 4 min − 11 h 11 min) ÷ 2 ≈ 57 min'] },
        'Cerca de la línea ecuatorial, la amplitud es casi cero: allí el día dura unas 12 horas durante todo el año.'],
    ],
    pregunta: {
      texto: 'En Lima la línea media es casi la misma, unas 12 h 8 min, y el día más largo dura unas 12 h 50 min. ¿Cuánto dura más o menos el día más corto?',
      opciones: [
        { id: 'c', texto: 'Unas 11 h 26 min', correcta: true },
        { id: 'puno', texto: 'Unas 11 h 11 min, igual que en Puno', error: 'FUN-AMP-FIJA',
          siFuera: 'Es cierto que la línea media es casi la misma, pero en Lima el día más largo es más corto: la amplitud es menor, y el día más corto también queda más cerca de la línea media.' },
        { id: 'media', texto: 'Unas 12 h 8 min, la línea media', error: 'FUN-SOLO-D',
          siFuera: 'La línea media es el centro de la onda, pero las horas de luz bajan por debajo de ella en el invierno tanto como suben en el verano.' },
      ],
      porque: 'El día más largo está unos 42 min sobre la línea media, y el más corto, lo mismo por debajo: unas 11 h 26 min. Medido dura 11 h 25 min; el minuto sale del redondeo.',
    },
    fuente: 'Horas de salida y puesta del Sol en Puno y Lima, solsticios de 2026 (sunrise-sunset.org; time.now).',
  };

  const amplitud = {
    id: 'amplitud-periodo',
    titulo: 'Amplitud y línea media',
    pregunta: '¿Qué cambia el número de adelante y qué cambia el que se suma?',
    temas: ['Amplitud, periodo y frecuencia'],
    pieza: PZ,
    aprendizaje: 'En y = A sen x + D la onda sube y baja |A| alrededor de y = D: va de D − |A| a D + |A|.',
    actividad: 'Armar una rueda de la fortuna con su radio y la altura de su eje.',
    lee: {
      tarjetas: [
        { titulo: 'Una rueda de verdad', texto: 'Una rueda de la fortuna de feria mide unos metros de radio, y su eje está bastante sobre el suelo. La gráfica anota la altura de la canastilla sobre el suelo, en metros, mientras la rueda gira.',
          pieza: PZ, dibujo: { datos: { x: { min: 0, max: DOSPI, cada: 2 }, y: YR, objeto: { tipo: 'rueda', r: 5, cy: 9, ang: 30, suelo: 0 }, alt: 'Rueda de la fortuna de 5 m de radio con su eje a 9 m del suelo' }, estado: {} } },
        { titulo: 'Dos números', texto: ['La altura sigue y = A sen x + D. ', 'D es la altura del eje: la recta y = D se llama línea media, porque la onda queda partida en dos mitades iguales por ella. A es el radio: cuánto sube y baja la canastilla.'] },
        { titulo: 'Amplitud', texto: 'Lo que la onda sube sobre su línea media se llama amplitud. Es una distancia, así que nunca es negativa.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve primero la altura del eje y mira toda la onda; después cambia el radio y mira la cresta y el valle.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Una rueda de la fortuna tiene radio A y su eje a D metros del suelo. La gráfica anota la altura de la canastilla.',
      mision: {
        texto: 'Arma la rueda para que la canastilla vaya de 1 m a 15 m.',
        logrado: val => val.A === 7 && val.D === 8,
        bien: 'Listo: eje a 8 m y radio de 7 m.',
      },
      voz: '¿Qué mueve la onda entera y qué la estira?',
      leyenda: [
        { s: 'A', t: 'el radio de la rueda, en metros' },
        { s: 'D', t: 'altura del eje sobre el suelo' },
        { s: X, t: 'cuánto giró la rueda' },
        { s: 'línea media', t: 'la recta y = D, altura del eje' },
      ],
      controles: [
        { id: 'A', etiqueta: 'A', min: 3, max: 7, paso: 1, inicio: 4, unidad: 'm', decimales: 0 },
        { id: 'D', etiqueta: 'D', min: 8, max: 12, paso: 1, inicio: 10, unidad: 'm', decimales: 0 },
      ],
      dibujo: val => ({ datos: rueda2(val.A, val.D), estado: {} }),
      lectura: val => [`De ${val.D - val.A} m a ${val.D + val.A} m, centrada en ${val.D} m`],
      minimo: 3,
    },
    predice: {
      pregunta: '¿Cuál es el valor máximo de y = −3 sen x + 1?',
      datos: ['sen x toma todos los valores de −1 a 1.'],
      voz: 'Piensa qué valor del seno hace más grande la expresión.',
      opciones: [
        { id: 'c', texto: '4', correcta: true },
        { id: 'signo', texto: '−2', error: 'FUN-AMP-SIGNO', siFuera: 'Sumar el número de adelante con la línea media es buena idea, pero con su signo da −2. La onda sube 3 sobre su línea media, sea A positiva o negativa.' },
        { id: 'amp', texto: '3', error: 'TR19', siFuera: 'El 3 es lo que la onda sube y baja. Pero lo hace alrededor de y = 1, no del eje x: el máximo queda 3 más arriba de 1.' },
        { id: 'd', texto: '1', error: 'FUN-SOLO-D', siFuera: '1 es la línea media, el centro de la onda. La onda sube por encima de ella.' },
      ],
      dibujo: { datos: { x: { min: 0, max: DOSPI, cada: 2 }, y: { min: -3, max: 5, paso: 1 }, alt: 'Plano vacío con x de 0 a 2π e y de −3 a 5' }, estado: {} },
      revelar: { datos: { x: { min: 0, max: DOSPI, cada: 2 }, y: { min: -3, max: 5, paso: 1 }, rectas: [{ y: 1, rotulo: 'línea media', lado: 'no' }],
        curvas: [{ puntos: muestra(x => -3 * Math.sin(x) + 1, 0, DOSPI), color: 'o' }], puntos: [{ x: 3 * PI / 2, y: 4, color: 'o', rotulo: '4', lado: 'n' }],
        alt: 'La onda −3 sen x + 1 empieza bajando y sube hasta 4 en x = 3π/2' }, estado: {} },
      coincide: 'Coincide: con A = −3 la onda empieza bajando, pero sube hasta 4 en x = 3π/2.',
      noCoincide: 'Revisemos: cuando sen x vale −1, la expresión vale −3 · (−1) + 1, que es 4.',
    },
    mira: {
      haz: ['Multiplica por 3', 'Suma 1', 'Cambia el signo del 3'],
      pieza: PZ,
      datos: {
        x: { min: 0, max: DOSPI, cada: 2 }, y: { min: -3, max: 5, paso: 1 },
        rectas: [{ y: 1, rotulo: 'y = 1', lado: 'no', desde: 3 }],
        curvas: [{ puntos: muestra(Math.sin, 0, DOSPI), color: null, discontinua: true, rotulo: 'sen x', en: [PI / 2, 1], lado: 'se', desde: 1 },
          { puntos: muestra(x => 3 * Math.sin(x), 0, DOSPI), color: 'o', desde: 2, hasta: 2, rotulo: '3 sen x', en: [PI / 2, 3], lado: 'ne' },
          { puntos: muestra(x => 3 * Math.sin(x) + 1, 0, DOSPI), color: 'o', desde: 3, hasta: 3, rotulo: '3 sen x + 1', en: [PI / 2, 4], lado: 'ne' },
          { puntos: muestra(x => -3 * Math.sin(x) + 1, 0, DOSPI), color: 'o', desde: 4, rotulo: '−3 sen x + 1', en: [3 * PI / 2, 4], lado: 'no' }],
        alt: 'sen x; 3 sen x, que sube a 3; 3 sen x + 1, centrada en y = 1; y −3 sen x + 1, la misma onda volteada',
      },
      voz: 'D mueve la onda entera; A la estira.',
      pasos: [
        { estado: { corte: 1 }, texto: 'sen x va de −1 a 1, alrededor del eje x.', ecuacion: ['−1 ≤ ', dO('sen x'), ' ≤ 1'] },
        { estado: { corte: 2 }, texto: 'Multiplicar por 3 estira la onda hacia arriba y hacia abajo: ahora va de −3 a 3. Ese 3 es la amplitud.', ecuacion: ['amplitud = |3| = 3'] },
        { estado: { corte: 3 }, texto: 'Sumar 1 sube la onda entera: la línea media pasa a y = 1, y la onda va de −2 a 4.', ecuacion: ['1 − 3 = −2', SEP, '1 + 3 = 4'] },
        { estado: { corte: 4 }, texto: 'Con −3 la onda se voltea y empieza bajando, pero sube y baja lo mismo: su máximo sigue en 4, ahora en x = 3π/2.', ecuacion: ['amplitud = |−3| = 3'] },
      ],
    },
    regla: {
      texto: 'En y = A sen x + D, o en y = A cos x + D, la onda sube y baja |A| alrededor de la línea media y = D. |A| es la amplitud: la distancia de la línea media a la cresta. El máximo y el mínimo quedan a |A| de la línea media, arriba y abajo.',
      ecuacion: ['amplitud = |A|', SEP, 'máximo = D + |A|', SEP, 'mínimo = D − |A|', SEP, 'y = −3 sen x + 1: de 1 − 3 = −2 a 1 + 3 = 4'],
      condicion: 'A no vale 0. Si A es negativa, la onda empieza bajando en vez de subir, pero su amplitud sigue siendo |A|.',
      voz: 'Arriba y abajo, lo mismo: |A| desde la línea media.',
      dibujo: { pieza: PZ, datos: { x: { min: 0, max: DOSPI, cada: 2 }, y: { min: -3, max: 5, paso: 1 }, rectas: [{ y: 1, rotulo: 'y = 1', en: 0.12, lado: 'ne' }],
        curvas: [{ puntos: muestra(x => -3 * Math.sin(x) + 1, 0, DOSPI), color: 'o', rotulo: '−3 sen x + 1', en: [PI / 2, -2], lado: 'se' }],
        puntos: [{ x: 3 * PI / 2, y: 4, color: 'o', rotulo: '4', lado: 'n' }, { x: PI / 2, y: -2, color: 'o', rotulo: '−2', lado: 'o' }],
        alt: 'La onda −3 sen x + 1 sube y baja 3 alrededor de la línea media y = 1: de −2 a 4' }, estado: {} },
    },
    mundo: MUNDO2,
    resuelve: { pieza: PZ, generar: sem => resuelveRango2(...RES2[((sem % RES2.length) + RES2.length) % RES2.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Separa los dos números: uno estira, el otro sube.',
      generar(sem) { return sinRepetir([casoAmplitud, casoExtremo2, casoModelo][((sem % 3) + 3) % 3], sem, amplitud); },
    },
  };

  // ---------- Idea 3: el periodo, el ancho de la onda ----------
  // Cambia: el piñón B (vueltas de la rueda por vuelta del pedal) y el giro x del pedal. · Permanece: la vuelta del
  // pedal, de 0 a 2π. · Progresa: la onda de la válvula, más apretada con B grande. · Se reserva: B = 1/2 (la
  // predicción). · Debe verse: que B cambia el ancho de la onda y no su altura.
  const TT = dF('T');
  const bici3 = (B, g) => {
    const x = rad(g), y = Math.sin(B * x);
    return ONDA({
      objeto: { tipo: 'bici', B, ang: g }, enlace: { x, y },
      curvas: [{ puntos: muestra(t => Math.sin(B * t), 0, DOSPI, 240), color: 'o' }],
      puntos: [{ x, y, color: 'o' }], marcas: [{ x, color: 'h', rotulo: GR(g) }],
      alt: `Rueda trasera de una bicicleta que da ${B} ${B === 1 ? 'vuelta' : 'vueltas'} por cada vuelta del pedal; la gráfica de la altura de la válvula, sen(${B}x), con el pedal girado ${piG(g)}`,
    });
  };
  // B como se escribe dentro de la función: «3x», «x/2», «2x/3».
  const bx = (p, q = 1) => (q === 1 ? (p === 1 ? 'x' : `${p}x`) : p === 1 ? `x/${q}` : `${p}x/${q}`);
  const fnB = (fn, p, q = 1) => (q === 1 && p !== 1 ? `${fn} ${bx(p, q)}` : `${fn}(${bx(p, q)})`);
  const D3 = {
    T: 'El periodo de y = A sen(Bx + C) + D, o con coseno, es T = 2π/|B|.',
    f: 'La frecuencia es f = 1/T: cuántas ondas caben en cada unidad de x.',
    suma: 'Una suma de dos ondas se repite en el menor tramo que contiene un número entero de periodos de cada una.',
  };
  // Ejemplos de la idea 3 (cuentas rehechas aparte, cuentas-ejemplos.js: cada periodo comprobado con la función, que
  // vuelve a dar los mismos valores en 200 puntos, y con ningún periodo menor).
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'El periodo de sen 3x', enunciado: '¿Cuál es el periodo de y = sen 3x?',
      datos: [D3.T],
      solucion: [{ texto: 'Aquí B = 3: el giro va tres veces más rápido, y la onda se completa en un tercio de 2π.', ecuacion: [TT, ' = 2π ÷ 3 = 2π/3'] }],
      respuesta: [TT, ' = ', dF('2π/3')] },
    { nivel: 1, titulo: 'Un coseno lento', enunciado: '¿Cuál es el periodo de y = cos(x/3)?',
      datos: [D3.T],
      solucion: [{ texto: 'Aquí B = 1/3: el giro va a un tercio de la velocidad, y la onda tarda el triple. Dividir entre 1/3 es multiplicar por 3:', ecuacion: [TT, ' = 2π ÷ 1/3 = 6π'] }],
      respuesta: [TT, ' = ', dF('6π')] },
    { nivel: 1, titulo: 'Lo de adelante no cuenta', enunciado: '¿Cuál es el periodo de y = 5 sen 2x?',
      datos: [D3.T],
      solucion: [{ texto: 'El 5 estira la altura de la onda; el ancho lo decide el 2 que multiplica a x:', ecuacion: [TT, ' = 2π ÷ 2 = π'] }],
      respuesta: [TT, ' = ', dF('π')] },
    { nivel: 1, titulo: 'La frecuencia', enunciado: '¿Cuál es la frecuencia de y = sen 4x?',
      datos: [D3.T, D3.f],
      solucion: [{ texto: 'Primero el periodo, y después la frecuencia, que es 1 entre él:', ecuacion: [TT, ' = 2π ÷ 4 = π/2', SEP, 'f = 1 ÷ π/2 = 2/π'] },
        { texto: 'En cada unidad de x caben 2/π ≈ 0,64 ondas.' }],
      respuesta: ['f = ', dF('2/π')] },
    { nivel: 1, titulo: 'La válvula de la bicicleta', enunciado: 'La rueda trasera de una bicicleta da 2 vueltas por cada vuelta del pedal, y la altura de su válvula es sen 2x, con x el giro del pedal. ¿Cada cuánto giro del pedal se repite esa altura?',
      datos: [D3.T],
      figura: fig(ONDA({ objeto: { tipo: 'bici', B: 2, ang: 0 }, alt: 'Rueda trasera de una bicicleta con su válvula a la derecha y el pedal; el plano de la gráfica vacío' })),
      solucion: [{ texto: 'Por cada vuelta del pedal, la válvula da dos vueltas: repite su altura en media vuelta del pedal.', ecuacion: [TT, ' = 2π ÷ 2 = π'] }],
      respuesta: ['Cada ', dF('π'), ' de giro del pedal'] },
    { nivel: 2, titulo: 'Con todos los números', enunciado: '¿Cuál es el periodo de y = 4 cos(4x − π/2) + 1?',
      datos: [D3.T],
      solucion: [{ texto: 'Solo cuenta el 4 que multiplica a x. El 4 de adelante, el π/2 de adentro y el 1 del final no cambian el ancho:', ecuacion: [TT, ' = 2π ÷ 4 = π/2'] }],
      respuesta: [TT, ' = ', dF('π/2')] },
    { nivel: 2, titulo: 'B fraccionaria', enunciado: '¿Cuál es el periodo de y = sen(2x/3)?',
      datos: [D3.T],
      solucion: [{ texto: 'Aquí B = 2/3. Dividir entre 2/3 es multiplicar por 3/2:', ecuacion: [TT, ' = 2π ÷ 2/3 = 3π'] },
        { texto: 'B es menor que 1, así que la onda se estira: 3π es más que 2π.' }],
      respuesta: [TT, ' = ', dF('3π')] },
    { nivel: 2, titulo: 'Con x en grados', enunciado: 'Si x se mide en grados, ¿cuál es el periodo de y = sen 4x?',
      datos: [D3.T, 'Una vuelta mide 2π rad, es decir, 360°.'],
      solucion: [{ texto: 'El periodo es una vuelta entre B. Con x en grados, la vuelta mide 360° en vez de 2π:', ecuacion: [TT, ' = 360° ÷ 4 = 90°'] }],
      respuesta: [TT, ' = ', dF('90°')] },
    { nivel: 2, titulo: 'Del periodo a B', enunciado: 'La onda y = sen Bx, con B positivo, se repite cada π/3. ¿Cuánto vale B?',
      datos: [D3.T],
      solucion: [{ texto: 'Si T = 2π/B, entonces B = 2π/T:', ecuacion: ['B = 2π ÷ π/3 = 6'] }],
      respuesta: ['B = ', neg('6')] },
    { nivel: 2, titulo: 'Dos ondas del mismo ancho', enunciado: '¿Cuál es el periodo de y = sen 2x + cos 2x?',
      datos: [D3.T, D3.suma],
      solucion: [{ texto: 'Las dos ondas tienen B = 2, así que las dos se repiten cada π:', ecuacion: ['2π ÷ 2 = π'] },
        { texto: 'Como vuelven a empezar juntas en π, la suma también se repite cada π.' }],
      respuesta: [TT, ' = ', dF('π')] },
    { nivel: 3, titulo: 'La suma de dos ondas', enunciado: '¿Cuál es el periodo de y = sen 4x + cos 6x?',
      alternativas: ['π/3', 'π', '5π/6', 'π/5', '2π'], datos: [D3.T, D3.suma],
      solucion: [{ texto: 'sen 4x se repite cada π/2 y cos 6x, cada π/3. Se busca el primer tramo que contiene un número entero de cada uno:', ecuacion: ['2 · π/2 = 3 · π/3 = π'] },
        { texto: 'π/3 solo le sirve a cos 6x; 5π/6 suma los dos periodos; π/5 suma los B; 2π también sirve, pero no es el menor.' }],
      respuesta: [TT, ' = ', dF('π')] },
    { nivel: 3, titulo: 'Fracción, fase y altura', enunciado: '¿Cuál es el periodo de y = 3 sen(5x/2 + π/4) − 7?',
      alternativas: ['5π', '2π', '2π/3', '2π/5', '4π/5'], datos: [D3.T],
      solucion: [{ texto: 'B = 5/2; el 3, el π/4 y el 7 no cambian el ancho. Dividir entre 5/2 es multiplicar por 2/5:', ecuacion: [TT, ' = 2π ÷ 5/2 = 4π/5'] },
        { texto: '5π multiplica por 5/2 en vez de dividir; 2π ignora B; 2π/3 divide entre la amplitud; 2π/5 toma B = 5 y olvida el 2 de abajo.' }],
      respuesta: [TT, ' = ', dF('4π/5')] },
    { nivel: 3, titulo: 'Una luz que parpadea', enunciado: 'El brillo de una luz de feria sigue y = cos(πt/2), con t en segundos. ¿Cada cuántos segundos se repite?',
      alternativas: ['4 s', '2 s', '1/4 s', 'π/2 s'], datos: ['El periodo de y = cos(Bt) es 2π/|B|.', D3.f.replace('unidad de x', 'unidad de t')],
      solucion: [{ texto: 'Aquí B = π/2, porque multiplica a t:', ecuacion: [TT, ' = 2π ÷ π/2 = 4'] },
        { texto: '2 s divide π, como si fuera una tangente; 1/4 s es la frecuencia, las ondas por segundo, no el periodo; π/2 s copia B.' }],
      respuesta: [TT, ' = ', dF('4 s')] },
    { nivel: 3, titulo: 'Una suma lenta', enunciado: '¿Cuál es el periodo de y = sen(x/2) + cos(x/3)?',
      alternativas: ['4π', '6π', '12π', '10π', '24π'], datos: [D3.T, D3.suma],
      solucion: [{ texto: 'sen(x/2) se repite cada 4π y cos(x/3), cada 6π. El primer tramo que contiene un número entero de cada uno:', ecuacion: ['3 · 4π = 2 · 6π = 12π'] },
        { texto: '4π y 6π solo le sirven a una de las dos ondas; 10π suma los periodos; 24π también sirve, pero no es el menor.' }],
      respuesta: [TT, ' = ', dF('12π')] },
    { nivel: 3, titulo: 'Doble de rápido', enunciado: 'La onda y = 2 sen Bx, con B positivo, tiene periodo 3π. ¿Cuál es el periodo de y = cos 2Bx?',
      alternativas: ['6π', '3π', '4π/3', '3π/2', 'π/3'], datos: [D3.T],
      solucion: [{ texto: 'Primero B, a partir del periodo:', ecuacion: ['B = 2π ÷ 3π = 2/3'] },
        { texto: 'Entonces 2B = 4/3, y la onda nueva va el doble de rápido:', ecuacion: [TT, ' = 2π ÷ 4/3 = 3π/2'] },
        { texto: '6π multiplica el periodo por 2 en vez de dividirlo; 3π copia el de antes; 4π/3 es 2B, no un periodo; π/3 toma B = 3.' }],
      respuesta: [TT, ' = ', dF('3π/2')] },
  ];

  // «Ahora tú» de la idea 3: el periodo de A fn(Bx) (1), el de la forma completa con B fraccionaria (2) y el de una suma
  // de dos ondas (3, examen). «Así se resuelve» suma ondas con x dividida (otra lista).
  function casoPeriodo1(rr) {
    const fn = rr.uno(['sen', 'cos']), A = rr.uno([1, 2, 3, 4, -2, -5]);
    const [p, q] = rr.uno([[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [1, 2], [1, 3], [1, 4]]);
    const ok = piQ(2 * q, p);
    return {
      pregunta: ['¿Cuál es el periodo de ', dFn(fn, `y = ${coef(A)}${fnB(fn, p, q)}`), '?'],
      datos: [D3.T],
      opciones: opcionesFT(ok, [
        { id: 'mult', texto: piQ(2 * p, q), error: 'TR18', siFuera: `Usar 2π y B = ${qt(p, q)} está bien, pero B no multiplica al periodo: lo divide.` },
        { id: 'fijo', texto: '2π', error: 'PER-FIJO', siFuera: `2π es el periodo de ${fn} x. Con B = ${qt(p, q)}, el giro va a otra velocidad y el ancho cambia.` },
        Math.abs(A) !== 1 ? { id: 'amp', texto: piQ(2, Math.abs(A)), error: 'PER-AMPLITUD', siFuera: `Dividir 2π está bien, pero entre B: el ${Math.abs(A)} de adelante cambia la altura, no el ancho.` } : null,
        { id: 'tan', texto: piQ(q, p), error: 'PER-TAN', siFuera: `Dividir entre B está bien, pero ${fn} x se repite cada 2π, no cada π: π es el de la tangente.` },
      ]),
      solucion: { texto: `Solo cuenta B = ${qt(p, q)}, el número que multiplica a x:`, ecuacion: [TT, ` = 2π ÷ ${qt(p, q)} = ${ok}`] },
    };
  }
  const CS = [['π/3', 1, 3], ['π/4', 1, 4], ['π/6', 1, 6], ['π/2', 1, 2]];
  function casoPeriodo2(rr) {
    const fn = rr.uno(['sen', 'cos']), A = rr.uno([2, 3, 4, 5, -3, -4]), D = rr.uno([1, 2, 3, -1, -2, -5]);
    const [p, q] = rr.uno([[2, 3], [3, 2], [3, 4], [4, 3], [5, 2], [2, 5], [5, 3], [3, 5]]);
    const [C] = rr.uno(CS), sg = rr.uno(['+', '−']);
    const ok = piQ(2 * q, p);
    return {
      pregunta: ['¿Cuál es el periodo de ', dFn(fn, `y = ${coef(A)}${fn}(${bx(p, q)} ${sg} ${C})${masD(D)}`), '?'],
      datos: [D3.T],
      opciones: opcionesFT(ok, [
        { id: 'mult', texto: piQ(2 * p, q), error: 'TR18', siFuera: `Usar B = ${qt(p, q)} está bien, pero el periodo es 2π dividido entre B, no multiplicado.` },
        { id: 'num', texto: piQ(2, p), error: 'FUN-B-ENTERO', siFuera: `Dividir 2π entre B está bien, pero B es ${qt(p, q)}, no ${p}: falta el ${q} de abajo.` },
        { id: 'amp', texto: piQ(2, Math.abs(A)), error: 'PER-AMPLITUD', siFuera: `Dividir 2π está bien, pero entre B: el ${Math.abs(A)} de adelante solo cambia la altura.` },
        { id: 'fijo', texto: '2π', error: 'PER-FIJO', siFuera: 'Es cierto que C y D no cambian el periodo, pero B sí: con B distinto de 1, la onda no tarda 2π.' },
      ]),
      solucion: { texto: `B = ${qt(p, q)}; A, C y D no cambian el periodo. Dividir entre ${qt(p, q)} es multiplicar por ${qt(q, p)}:`, ecuacion: [TT, ` = 2π ÷ ${qt(p, q)} = ${ok}`] },
    };
  }
  const SUMAS = [[2, 3], [4, 6], [3, 6], [2, 5], [6, 9], [4, 10], [3, 4], [6, 8], [2, 6], [4, 5], [6, 10], [3, 9]];
  function casoSuma(rr) {
    const [m, n] = rr.uno(SUMAS), [f1, f2] = rr.uno([['sen', 'sen'], ['sen', 'cos'], ['cos', 'cos'], ['cos', 'sen']]);
    const g = mcd(m, n), ok = piQ(2, g);
    return {
      pregunta: [`¿Cuál es el periodo de y = `, dFn(f1, `${f1} ${m}x`), ' + ', dFn(f2, `${f2} ${n}x`), '?'],
      datos: [D3.T, D3.suma],
      opciones: opcionesFT(ok, [
        { id: 'menor', texto: piQ(2, Math.max(m, n)), error: 'PER-MENOR', siFuera: `En ${piQ(2, Math.max(m, n))} vuelve a empezar la onda más rápida, pero la otra todavía no.` },
        { id: 'mayor', texto: piQ(2, Math.min(m, n)), error: 'FUN-PER-MAYOR', siFuera: `Tomar el periodo más largo está bien encaminado, pero en ${piQ(2, Math.min(m, n))} la onda rápida no siempre completó un número entero de vueltas.` },
        { id: 'suma', texto: piQ(2 * (m + n), m * n), error: 'PER-SUMA', siFuera: 'Sumar los dos periodos no asegura que las dos ondas coincidan: se busca un tramo que contenga un número entero de cada uno.' },
        { id: 'b', texto: piQ(2, m + n), error: 'FUN-SUMA-B', siFuera: 'Sumar los B sería cierto si se sumaran los ángulos dentro de una sola función, no dos ondas.' },
        g > 1 ? { id: 'fijo', texto: '2π', error: 'PER-FIJO', siFuera: `2π es un periodo común de las dos, pero hay uno menor: ${ok}.` } : null,
      ].filter(d => !d || d.texto !== ok)),
      solucion: { texto: `Periodos ${piQ(2, m)} y ${piQ(2, n)}: el menor tramo con un número entero de cada uno es ${ok}.`, ecuacion: [`${m / g} · ${piQ(2, m)} = ${n / g} · ${piQ(2, n)} = ${ok}`] },
    };
  }
  // «Así se resuelve» de la idea 3: la suma de dos ondas con x dividida (lista propia, sin el par 2 y 3 del ejemplo).
  const RES3 = [[2, 5], [3, 4], [4, 6], [2, 4], [3, 6], [4, 10], [2, 7], [5, 3], [6, 4], [3, 5]];
  const mcm = (a, b) => a / mcd(a, b) * b;
  function resuelveSuma(a, b) {
    const L = mcm(a, b), ok = piQ(2 * L, 1);
    const datos = { x: { min: 0, max: 2 * PI * L, cada: 1 }, y: { min: -2.5, max: 2.5, paso: 1 } };
    // Rótulos lejos del eje y (lector en frío, 1 dic: tapaban el «1» del eje): el del seno sobre una cresta que no esté pegada
    // al eje; el del coseno sobre su última cresta, a la derecha.
    const xs = PI * a / 2 + (PI * a / 2 < 0.2 * 2 * PI * L ? 2 * PI * a : 0);
    const curv = [{ puntos: muestra(x => Math.sin(x / a), 0, 2 * PI * L, 300), color: 'o', discontinua: true, rotulo: `sen(x/${a})`, en: [xs, 1], lado: 'n' },
      { puntos: muestra(x => Math.cos(x / b), 0, 2 * PI * L, 300), color: 'i', discontinua: true, rotulo: `cos(x/${b})`, en: [2 * PI * L, 1], lado: 'no' }];
    return {
      enunciado: ['¿Cuál es el periodo de y = ', dO(`sen(x/${a})`), ' + ', dI(`cos(x/${b})`), '?'],
      datos: [D3.T, D3.suma],
      dibujo: fig(Object.assign({}, datos, { curvas: curv, alt: `Las ondas sen(x/${a}) y cos(x/${b}), cada una con su ancho` })),
      pasos: [
        { tipo: 'pide', texto: ['Piden el periodo de la suma: el primer avance de x en que las dos ondas vuelven a empezar juntas.'] },
        { tipo: 'datos', texto: [`En sen(x/${a}), B = 1/${a}; en cos(x/${b}), B = 1/${b}.`] },
        { tipo: 'regla', texto: ['Cada onda se repite cada 2π/|B|. La suma se repite en el menor tramo que contiene un número entero de periodos de cada una.'], ecuacion: [TT, ' = 2π/|B|'] },
        { tipo: 'cuentas', texto: [`Los periodos son ${piQ(2 * a)} y ${piQ(2 * b)}. Cuento cuántas veces cabe cada uno hasta que coinciden:`], ecuacion: [`${L / a} · ${piQ(2 * a)} = ${L / b} · ${piQ(2 * b)} = ${ok}`],
          dibujo: fig(Object.assign({}, datos, { curvas: curv, periodos: [{ de: 0, a: 2 * PI * L, y: -2.1, color: 'f', rotulo: `T = ${ok}` }], alt: `Las dos ondas vuelven a empezar juntas en ${ok}` })) },
        { tipo: 'sentido', texto: [`${ok} es múltiplo de los dos periodos, y ninguno menor lo es: antes, siempre una de las ondas queda a mitad de camino.`] },
      ],
      respuesta: [TT, ' = ', dF(ok)],
    };
  }

  // «En el mundo» de la idea 3: la corriente alterna de 60 Hz y el parpadeo de los focos.
  const MUNDO3 = {
    hecho: 'Los focos parpadean 120 veces por segundo',
    parrafos: [
      ['La corriente de los enchufes del Perú es alterna: su voltaje sube y baja como una onda seno, 60 veces por segundo. Esa es su frecuencia, 60 hercios, y su periodo es un sesentavo de segundo:',
        { linea: [TT, ' = 1/60 s ≈ 0,017 s'] }],
      'Un foco brilla más cuando el voltaje está en su cresta y también cuando está en su valle, porque ahí la corriente es más fuerte, en un sentido o en el otro. Por eso parpadea dos veces en cada onda, 120 veces por segundo: el ojo no lo nota, pero la cámara lenta de un celular sí lo muestra.',
    ],
    pregunta: {
      texto: 'En Europa la corriente es de 50 hercios: 50 ondas por segundo. ¿Cuántas veces por segundo parpadea allá un foco?',
      opciones: [
        { id: 'c', texto: '100 veces', correcta: true },
        { id: 'una', texto: '50 veces, una por onda', error: 'FUN-UNA-POR-ONDA',
          siFuera: 'Contar por ondas está bien, pero en cada onda el voltaje pasa por una cresta y por un valle, y el foco brilla en los dos.' },
        { id: 'peru', texto: '120 veces, como en el Perú', error: 'FUN-FREC-FIJA',
          siFuera: 'Es cierto que se parpadea dos veces por onda, pero con 50 ondas por segundo, no con 60.' },
      ],
      porque: 'Con 50 ondas por segundo y dos parpadeos en cada onda, el foco parpadea 100 veces por segundo; su periodo es más largo que en el Perú.',
    },
    fuente: 'COES-SINAC y CEPAL: el sistema eléctrico peruano opera a 60 Hz; parpadeo de la luz al doble de la frecuencia de la red, IEEE 1789-2015.',
  };

  const periodo = {
    id: 'periodo-general',
    titulo: 'El periodo, ancho de la onda',
    pregunta: '¿Cada cuánto se repite una onda como sen 3x?',
    temas: ['Amplitud, periodo y frecuencia', 'Periodo de funciones generalizadas'],
    pieza: PZ,
    aprendizaje: 'El periodo de A sen(Bx + C) + D es 2π/|B|: solo B lo cambia. Una suma se repite cuando sus dos ondas coinciden.',
    actividad: 'Cambiar el piñón de una bicicleta y medir cada cuánto se repite la válvula.',
    lee: {
      tarjetas: [
        { titulo: 'El piñón de la bicicleta', texto: 'En una bicicleta con cambios, la cadena une el plato de los pedales con un piñón de la rueda trasera. Con un plato de 48 dientes y un piñón de 16, la rueda da 3 vueltas por cada vuelta del pedal.',
          pieza: PZ, dibujo: { datos: ONDA({ objeto: { tipo: 'bici', B: 3, ang: 30 }, alt: 'Rueda trasera de una bicicleta con su válvula, y el pedal arriba a la izquierda' }), estado: {} } },
        { titulo: 'B: vueltas por vuelta', texto: ['Si el pedal gira ', X, ', la rueda gira B · x, donde B cuenta las vueltas de la rueda por cada vuelta del pedal. La altura de la válvula es sen(Bx).'] },
        { titulo: 'El periodo', texto: ['El periodo ', TT, ' es lo que avanza x hasta que la gráfica vuelve a empezar igual. Se mide sobre el eje x, con una llave.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el piñón y cuenta cuántas ondas completas caben en una vuelta del pedal, de 0 a 2π.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Al pedalear, la rueda trasera gira B veces por cada vuelta del pedal. La gráfica anota la altura de la válvula P.',
      mision: {
        texto: ['Elige B para que la válvula repita su altura cada π/2 de pedal.'],
        logrado: val => val.B === 4,
        bien: 'Listo: con B = 4, la rueda da cuatro vueltas por pedalada, una cada π/2.',
      },
      voz: '¿Cuántas ondas caben en una vuelta del pedal?',
      leyenda: [
        { s: X, t: 'cuánto giró el pedal' },
        { s: 'B', t: 'vueltas de la rueda por vuelta del pedal' },
        { s: 'P', t: 'la válvula de la llanta' },
        { s: dO('sen(Bx)'), t: 'altura de la válvula, en radios' },
      ],
      controles: [
        { id: 'B', etiqueta: 'B', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'g', etiqueta: 'x', color: 'c-h', min: 0, max: 360, paso: 15, inicio: 60, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: bici3(val.B, val.g), estado: {} }),
      lectura: val => [`B = ${val.B}: la rueda da ${val.B} ${val.B === 1 ? 'vuelta' : 'vueltas'} por vuelta del pedal`],
      minimo: 3,
    },
    predice: {
      pregunta: '¿Cuál es el periodo de y = 2 sen(x/2)? Aquí x va multiplicado por 1/2.',
      datos: ['Una vuelta completa de la rueda es un giro de 2π.', 'π ≈ 3,14.'],
      voz: 'Piensa cuánto debe girar el pedal para que x/2 dé una vuelta.',
      opciones: [
        { id: 'c', texto: '4π', correcta: true },
        { id: 'mult', texto: 'π, que es 2π · 1/2', error: 'TR18', siFuera: 'Usar 2π y el 1/2 está bien, pero el número que multiplica a x no multiplica al periodo. Con 1/2, la rueda va más lenta que el pedal, y la onda tarda más, no menos.' },
        { id: 'fijo', texto: '2π, como sen x', error: 'PER-FIJO', siFuera: '2π es el periodo de sen x. Con x/2, la rueda da media vuelta por vuelta del pedal: le falta otra vuelta del pedal.' },
        { id: 'amp', texto: '2, el número de adelante', error: 'PER-AMPLITUD', siFuera: 'El 2 de adelante es la amplitud: estira la altura, no el ancho.' },
      ],
      dibujo: { datos: ONDA({ x: { min: 0, max: 4 * PI, cada: 2 }, y: { min: -2.5, max: 2.5, paso: 1 }, curvas: [{ puntos: muestra(Math.sin, 0, 4 * PI), color: null, discontinua: true, rotulo: 'sen x', en: [PI / 2, 1], lado: 'n' }],
        alt: 'La onda sen x, discontinua, de 0 a 4π' }), estado: {} },
      revelar: { datos: ONDA({ x: { min: 0, max: 4 * PI, cada: 2 }, y: { min: -2.5, max: 2.5, paso: 1 }, curvas: [{ puntos: muestra(Math.sin, 0, 4 * PI), color: null, discontinua: true },
        { puntos: muestra(x => 2 * Math.sin(x / 2), 0, 4 * PI), color: 'o', rotulo: '2 sen(x/2)', en: [PI, 2], lado: 'ne' }], periodos: [{ de: 0, a: 4 * PI, y: -2.2, color: 'f', rotulo: 'T = 4π' }],
        alt: 'La onda 2 sen(x/2) tarda 4π en repetirse, el doble que sen x' }), estado: {} },
      coincide: 'Coincide: x/2 completa una vuelta cuando x llega a 4π.',
      noCoincide: 'Revisemos: para que x/2 llegue a 2π, x tiene que llegar a 4π.',
    },
    mira: {
      haz: ['Gira el doble de rápido', 'Gira a la mitad', 'Estira y sube la onda', 'Suma dos ondas'],
      pieza: PZ,
      datos: {
        x: { min: 0, max: 4 * PI, cada: 2 }, y: { min: -2.5, max: 3.5, paso: 1 },
        curvas: [{ puntos: muestra(Math.sin, 0, 4 * PI), color: null, discontinua: true, desde: 1, hasta: 3, rotulo: 'sen x', en: [PI / 2, 1], lado: 'n' },
          { puntos: muestra(x => Math.sin(2 * x), 0, 4 * PI, 300), color: 'o', desde: 2, hasta: 2, rotulo: 'sen 2x', en: [PI / 4, 1], lado: 'ne' },
          { puntos: muestra(x => Math.sin(x / 2), 0, 4 * PI), color: 'o', desde: 3, hasta: 3, rotulo: 'sen(x/2)', en: [PI, 1], lado: 'ne' },
          { puntos: muestra(x => 2 * Math.sin(x / 2) + 1, 0, 4 * PI), color: 'o', desde: 4, rotulo: '2 sen(x/2) + 1', en: [PI, 3], lado: 'se' }],
        periodos: [{ de: 0, a: DOSPI, y: -1.5, color: 'f', rotulo: '2π', desde: 1, hasta: 1 }, { de: 0, a: PI, y: -1.5, color: 'f', rotulo: 'π', desde: 2, hasta: 2 },
          { de: 0, a: 4 * PI, y: -2.1, color: 'f', rotulo: 'T = 4π', desde: 3 }],
        alt: 'sen x se repite cada 2π; sen 2x, cada π; sen(x/2), cada 4π; 2 sen(x/2) + 1, más alta y subida, también cada 4π',
      },
      voz: 'B decide el ancho; los demás números, no.',
      pasos: [
        { estado: { corte: 1 }, texto: 'sen x da una vuelta completa cuando x avanza 2π: ese es su periodo.', ecuacion: [TT, ' = 2π'] },
        { estado: { corte: 2 }, texto: 'Con 2x, el giro va el doble de rápido: la onda se completa en la mitad.', ecuacion: [TT, ' = 2π ÷ 2 = π'] },
        { estado: { corte: 3 }, texto: 'Con x/2, el giro va a la mitad de rápido: la onda tarda el doble.', ecuacion: [TT, ' = 2π ÷ 1/2 = 4π'] },
        { estado: { corte: 4 }, texto: 'Estirarla o subirla no cambia cuándo vuelve a empezar: 2 sen(x/2) + 1 también se repite cada 4π.', ecuacion: [TT, ' = 4π'] },
        { estado: { corte: 4 }, texto: 'Una suma de dos ondas se repite cuando las dos vuelven a empezar juntas: sen 2x cada π y sen 3x cada 2π/3 coinciden recién en 2π.', ecuacion: ['2 · π = 3 · 2π/3 = 2π'] },
      ],
    },
    regla: {
      texto: 'En y = A sen(Bx + C) + D, el periodo T, lo que avanza x mientras la onda da una vuelta, es 2π entre |B|; A, C y D no lo cambian. La frecuencia es 1 entre T. Una suma de dos ondas se repite en el menor tramo con un número entero de periodos de cada una.',
      ecuacion: [TT, ' = 2π/|B|', SEP, 'f = 1/', TT, SEP, 'y = 2 sen(x/2): ', TT, ' = 2π ÷ 1/2 = 4π'],
      condicion: 'B no vale 0 y x está en radianes. Lo mismo vale para el coseno. Con x en grados, el periodo es 360° entre |B|.',
      voz: 'Solo el número que multiplica a x cambia el ancho.',
      dibujo: { pieza: PZ, datos: { x: { min: 0, max: 4 * PI, cada: 2 }, y: { min: -2.5, max: 2.5, paso: 1 },
        curvas: [{ puntos: muestra(x => 2 * Math.sin(x / 2), 0, 4 * PI), color: 'o', rotulo: '2 sen(x/2)', en: [PI, 2], lado: 'ne' }],
        periodos: [{ de: 0, a: 4 * PI, y: -2.2, color: 'f', rotulo: 'T = 4π' }], alt: 'La onda 2 sen(x/2) con la llave de su periodo, 4π' }, estado: {} },
    },
    mundo: MUNDO3,
    resuelve: { pieza: PZ, generar: sem => resuelveSuma(...RES3[((sem % RES3.length) + RES3.length) % RES3.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Busca el número que multiplica a x; lo demás no cuenta.',
      generar(sem) { return sinRepetir([casoPeriodo1, casoPeriodo2, casoSuma][((sem % 3) + 3) % 3], sem, periodo); },
    },
  };

  // ---------- Idea 4: tangente y cotangente, ramas ----------
  // Cambia: el giro x de la lámpara. · Permanece: la pared a 1 m y las asíntotas. · Progresa: la rama que sube sin tope
  // junto a cada asíntota. · Se reserva: un valor fuera de la pared visible (la predicción). · Debe verse: que la mancha
  // sale de la pared cerca de π/2 y que el otro haz repite las alturas cada π.
  const ASI4 = [-PI / 2, PI / 2, 3 * PI / 2];
  const lampara4 = g => {
    const x = rad(g), c = Math.cos(x), y = Math.abs(c) > 1e-9 ? Math.tan(x) : null, ve = y !== null && Math.abs(y) <= 3;
    return {
      x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -3, max: 3, paso: 1 },
      objeto: { tipo: 'lampara', ang: g }, enlace: ve ? { x, y } : undefined,
      asintotas: ASI4.map(a => ({ x: a })),
      curvas: [{ puntos: ramas(Math.tan, -PI / 2, 3 * PI / 2, ASI4), color: 'o' }],
      puntos: ve ? [{ x, y, color: 'o' }] : [], marcas: [{ x, color: 'h', rotulo: GR(g) }],
      alt: y === null ? `Lámpara girada ${piG(g)}: el haz va paralelo a la pared y no hay mancha; la gráfica de tan x tiene ahí una asíntota`
        : `Lámpara girada ${piG(g)}: la mancha de luz está a ${valTxt(y)} m del centro de la pared; la gráfica de tan x lo anota`,
    };
  };
  function lectura4(g) {
    const x = rad(g);
    if (Math.abs(Math.cos(x)) < 1e-9) return [`En ${piG(g)} el haz no toca la pared: `, dO('tan'), ' no existe'];
    const y = Math.tan(x), e = exactoDe(y);
    return [dO('tan'), `(${piG(g)}) ${e ? '=' : '≈'} ${e || fx(y)}: la mancha, a ${e ? e.replace('−', '') : fx(Math.abs(y))} m ${y >= 0 ? 'arriba' : 'abajo'}`];
  }
  const D4 = {
    tan: 'tan x = sen x/cos x y cot x = cos x/sen x.',
    frac: 'Una fracción no existe si su denominador vale 0.',
    T: 'El periodo de y = A tan(Bx + C) + D, o con cotangente, es π/|B|.',
  };
  // Ejemplos de la idea 4 (cuentas rehechas aparte, cuentas-ejemplos.js: cada valor con Math.tan, las asíntotas como
  // ceros del denominador y los periodos comprobados en 200 puntos).
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Donde no hay tangente', enunciado: 'Entre x = 0 y x = π, ¿en qué x no existe y = tan x?',
      datos: [D4.tan, D4.frac],
      solucion: [{ texto: 'El denominador de la tangente es el coseno, y vale 0 cuando el punto que gira está arriba del todo, a un cuarto de vuelta:', ecuacion: [dI('cos'), '(π/2) = 0'] }],
      respuesta: [X, ' = ', dH('π/2')] },
    { nivel: 1, titulo: 'Cada cuánto se repite', enunciado: '¿Cada cuánto se repite la gráfica de y = tan x?',
      datos: [D4.tan, 'Si x avanza π, el seno y el coseno cambian de signo los dos.'],
      solucion: [{ texto: 'Si el numerador y el denominador cambian de signo a la vez, el cociente queda igual:', ecuacion: [dO('tan'), '(x + π) = ', dO('tan'), ' x'] }],
      respuesta: [TT, ' = ', dF('π')] },
    { nivel: 1, titulo: 'La cotangente en π/2', enunciado: '¿Cuánto vale y = cot x en x = π/2?',
      datos: [D4.tan, 'En π/2, el coseno vale 0 y el seno vale 1.'],
      solucion: [{ texto: 'Aquí el 0 está arriba, en el numerador, y el denominador no se anula: la cotangente existe y vale 0.', ecuacion: [dI('cot'), '(π/2) = 0 ÷ 1 = 0'] }],
      respuesta: [dI('cot'), '(π/2) = ', dI('0')] },
    { nivel: 1, titulo: 'El rango de la cotangente', enunciado: '¿Qué valores puede tomar y = cot x?',
      datos: [D4.tan, 'Cerca de x = 0, el seno es muy pequeño y el coseno, casi 1.'],
      solucion: [{ texto: 'Cerca de 0, se divide casi 1 entre algo muy pequeño: el cociente crece tanto como se quiera, positivo a un lado de 0 y negativo al otro. En cada rama pasa por todos los números.' }],
      respuesta: [dI('Todos los números reales')] },
    { nivel: 1, titulo: 'La mancha en la pared', enunciado: 'Una lámpara está a 1 m de una pared. Con giro 0, su haz da de frente a la pared, a la altura de la lámpara. Si gira π/4 hacia arriba, ¿a qué altura da la mancha de luz?',
      datos: ['La altura de la mancha es tan x metros, con x el giro de la lámpara.', 'En π/4, el seno y el coseno valen lo mismo.'],
      figura: fig({ x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -3, max: 3, paso: 1 }, objeto: { tipo: 'lampara', ang: 0 }, alt: 'Lámpara frente a una pared a 1 m, con el haz apuntando a la pared' }),
      solucion: [{ texto: 'Si el seno y el coseno valen lo mismo, su cociente es 1:', ecuacion: [dO('tan'), '(π/4) = 1'] }],
      respuesta: [dO('1 m'), ' sobre el centro'] },
    { nivel: 2, titulo: 'El periodo de tan 3x', enunciado: '¿Cuál es el periodo de y = tan 3x?',
      datos: [D4.T],
      solucion: [{ texto: 'La tangente se repite cada π, y B = 3 la hace ir tres veces más rápido:', ecuacion: [TT, ' = π ÷ 3 = π/3'] }],
      respuesta: [TT, ' = ', dF('π/3')] },
    { nivel: 2, titulo: 'Una cotangente lenta', enunciado: '¿Cuál es el periodo de y = 2 cot(x/4)?',
      datos: [D4.T],
      solucion: [{ texto: 'Aquí B = 1/4; el 2 de adelante no cambia el ancho. Dividir entre 1/4 es multiplicar por 4:', ecuacion: [TT, ' = π ÷ 1/4 = 4π'] }],
      respuesta: [TT, ' = ', dF('4π')] },
    { nivel: 2, titulo: 'Asíntotas de tan 2x', enunciado: 'Entre x = 0 y x = π, ¿dónde tiene asíntotas y = tan 2x?',
      datos: ['tan 2x no existe cuando 2x = π/2 + kπ, con k entero.'],
      solucion: [{ texto: 'Dentro del tramo, 2x va de 0 a 2π, y pasa por π/2 y por 3π/2. Se divide entre 2:', ecuacion: [X, ' = π/4', SEP, X, ' = 3π/4'] }],
      respuesta: ['En ', X, ' = ', dH('π/4'), ' y en ', X, ' = ', dH('3π/4')] },
    { nivel: 2, titulo: 'El signo en una rama', enunciado: '¿Es positiva o negativa y = tan x en x = 2π/3?',
      datos: [D4.tan, 'En 2π/3, el seno vale √3/2 y el coseno, −1/2.'],
      solucion: [{ texto: 'Un positivo entre un negativo da negativo:', ecuacion: [dO('tan'), '(2π/3) = (√3/2) ÷ (−1/2) = −√3'] }],
      respuesta: ['Negativa: ', dO('−√3')] },
    { nivel: 2, titulo: 'Con todos los números', enunciado: '¿Cuál es el periodo de y = 5 tan(2x + π/3) − 1?',
      datos: [D4.T],
      solucion: [{ texto: 'Solo cuenta el 2 que multiplica a x; el 5, el π/3 y el 1 no cambian el ancho:', ecuacion: [TT, ' = π ÷ 2 = π/2'] }],
      respuesta: [TT, ' = ', dF('π/2')] },
    { nivel: 3, titulo: 'Asíntotas en un tramo', enunciado: '¿Cuántas asíntotas tiene la gráfica de y = tan x entre x = 0 y x = 3π?',
      alternativas: ['2', '6', '3', '4', '1'], datos: [D4.tan, D4.frac],
      solucion: [{ texto: 'Hay asíntota donde el coseno vale 0: en π/2 y cada π más. Dentro del tramo:', ecuacion: [X, ' = π/2; 3π/2; 5π/2'] },
        { texto: '2 cuenta solo hasta 2π; 6 pone una cada π/2; 4 cuenta también 0 o 3π, donde la tangente vale 0; 1 se queda con la primera.' }],
      respuesta: [neg('3'), ' asíntotas'] },
    { nivel: 3, titulo: 'El dominio de cot 2x', enunciado: '¿Cuál de estos valores de x NO está en el dominio de y = cot 2x?',
      alternativas: ['π/2', 'π/4', 'π/3', 'π/6', '3π/4'], datos: [D4.tan, D4.frac],
      solucion: [{ texto: 'cot 2x no existe donde sen 2x vale 0, es decir, cuando 2x es un múltiplo de π. Con x = π/2:', ecuacion: ['2 · π/2 = π', SEP, dO('sen'), ' π = 0'] },
        { texto: 'π/4 y 3π/4 dan 2x = π/2 y 3π/2, donde la cotangente vale 0, que sí existe; π/3 y π/6 dan ángulos donde el seno no se anula.' }],
      respuesta: [X, ' = ', dH('π/2')] },
    { nivel: 3, titulo: 'Dos tangentes que se suman', enunciado: '¿Cuál es el periodo de y = tan 2x + tan 3x?',
      alternativas: ['π/3', '2π', 'π/5', '5π/6', 'π'], datos: [D4.T, 'Una suma de dos ondas se repite en el menor tramo con un número entero de periodos de cada una.'],
      solucion: [{ texto: 'tan 2x se repite cada π/2 y tan 3x, cada π/3. El menor tramo que contiene un número entero de los dos:', ecuacion: ['2 · π/2 = 3 · π/3 = π'] },
        { texto: 'π/3 solo le sirve a tan 3x; 2π usa el periodo del seno; π/5 divide entre la suma de los B; 5π/6 suma los dos periodos.' }],
      respuesta: [TT, ' = ', dF('π')] },
    { nivel: 3, titulo: 'La mancha que se escapa', enunciado: 'Una lámpara a 1 m de una pared gira x hacia arriba; con giro 0, su haz da de frente a la pared. ¿Para qué giros la mancha queda a más de √3 m sobre la altura de la lámpara?',
      alternativas: ['De π/6 a π/3', 'De π/3 a 2π/3', 'Solo en π/3', 'Entre π/3 y π/2, sin los bordes', 'De 0 a π/3'],
      datos: ['La altura de la mancha es tan x metros.', 'tan(π/3) = √3.', 'En cada rama, la tangente crece.'],
      solucion: [{ texto: 'En la rama que empieza en 0, la tangente crece sin tope hasta π/2. En π/3 vale justo √3 y pasa de √3 justo después; en π/2 el haz ya va paralelo a la pared. Por eso ninguno de los dos bordes cuenta.' },
        { texto: '«De π/6 a π/3» y «de 0 a π/3» dan alturas menores que √3; «de π/3 a 2π/3» pasa por π/2, donde no hay mancha, y después da alturas negativas; «solo en π/3» es el borde, donde la altura es justo √3.' }],
      respuesta: [neg('Entre π/3 y π/2, sin los bordes')] },
    { nivel: 3, titulo: 'Tangente y cotangente', enunciado: '¿En qué x de ⟨0; π/2⟩ se cortan las gráficas de y = tan x y de y = cot x?',
      alternativas: ['π/6', 'π/4', 'π/3', 'No se cortan', 'π/2'], datos: ['cot x = 1/tan x.', 'tan(π/6) = √3/3; tan(π/4) = 1; tan(π/3) = √3.'],
      solucion: [{ texto: 'Se cortan donde la tangente es igual a 1 entre sí misma, y eso solo pasa si vale 1:', ecuacion: [dO('tan'), '(π/4) = 1', SEP, dI('cot'), '(π/4) = 1'] },
        { texto: 'En π/6 y en π/3 una vale √3/3 y la otra √3; π/2 no está en el tramo y ahí la tangente no existe; «no se cortan» olvida que una crece y la otra decrece.' }],
      respuesta: [X, ' = ', dH('π/4')] },
  ];

  // «Ahora tú» de la idea 4: qué x no está en el dominio (1), el periodo de A tan(Bx + C) + D (2) y la asíntota de
  // tan Bx (3, examen: dominio). «Así se resuelve» pide el periodo, con otros B.
  function casoDominio(rr) {
    const fn = rr.uno(['tan', 'cot']), esTan = fn === 'tan', k = rr.ent(-1, 3);
    const malo = esTan ? piQ(2 * k + 1, 2) : piQ(k, 1);
    const otro = esTan ? piQ(k, 1) : piQ(2 * k + 1, 2);
    const v1 = piQ(4 * k + 1, 4), v2 = piQ(3 * k + 1, 3), x1 = (4 * k + 1) * PI / 4, x2 = (3 * k + 1) * PI / 3;
    const val = x => valTxt(FNS[fn](x));
    return {
      pregunta: ['¿Cuál de estos valores de x NO está en el dominio de y = ', dFn(fn, `${fn} x`), '?'],
      datos: [D4.tan, D4.frac],
      opciones: opcionesFT(malo, [
        { id: 'otro', texto: otro, error: 'TR11', siFuera: `Buscar dónde se anula un denominador está bien, pero en ${otro} se anula el ${esTan ? 'seno' : 'coseno'}, que está arriba: ahí ${fn} x vale 0 y existe.` },
        { id: 'v1', texto: v1, error: 'FUN-DOM-VALOR', siFuera: `En ${v1} el denominador no se anula: ${fn} x existe y vale ${val(x1)}.` },
        { id: 'v2', texto: v2, error: 'FUN-DOM-VALOR', siFuera: `En ${v2} el denominador no se anula: ${fn} x existe y vale ${val(x2)}.` },
      ]),
      solucion: { texto: `El denominador de ${fn} x es ${esTan ? 'cos x' : 'sen x'}, y se anula en ${malo}:`, ecuacion: [esTan ? dI('cos') : dO('sen'), `(${malo}) = 0`] },
    };
  }
  const BT = [[2, 1], [3, 1], [4, 1], [1, 2], [1, 3], [2, 3]];
  function casoPeriodoTan(rr) {
    const fn = rr.uno(['tan', 'cot']), [p, q] = rr.uno(BT), A = rr.uno([1, 2, 3, -2, 4]), D = rr.uno([0, 1, -2, 3]);
    const [C] = rr.uno(CS), ok = piQ(q, p);
    const dentro = `${bx(p, q)} + ${C}`;
    return {
      pregunta: ['¿Cuál es el periodo de ', dFn(fn, `y = ${coef(A)}${fn}(${dentro})${masD(D)}`), '?'],
      datos: [D4.T],
      opciones: opcionesFT(ok, [
        { id: 'seno', texto: piQ(2 * q, p), error: 'PER-TAN', siFuera: `Dividir entre B está bien, pero ${fn} x se repite cada π, no cada 2π como el seno.` },
        { id: 'mult', texto: piQ(p, q), error: 'TR18', siFuera: `Usar π y B = ${qt(p, q)} está bien, pero B divide al periodo, no lo multiplica.` },
        { id: 'fijo', texto: 'π', error: 'PER-FIJO', siFuera: `π es el periodo de ${fn} x. Con B = ${qt(p, q)}, el ancho cambia.` },
        Math.abs(A) !== 1 ? { id: 'amp', texto: piQ(1, Math.abs(A)), error: 'PER-AMPLITUD', siFuera: `Dividir π está bien, pero entre B: el ${Math.abs(A)} de adelante solo estira la gráfica en vertical.` } : null,
      ]),
      solucion: { texto: `${fn} x se repite cada π; solo cuenta B = ${qt(p, q)}:`, ecuacion: [TT, ` = π ÷ ${qt(p, q)} = ${ok}`] },
    };
  }
  function casoAsintotaB(rr) {
    const [p, q] = rr.uno([[2, 1], [4, 1], [1, 2], [2, 3]]), impar = rr.uno([1, 3]);
    // tan(Bx) no existe donde Bx = impar · π/2: x = impar · q · π/(2p).
    const malo = piQ(impar * q, 2 * p), cero = piQ(q, p), uno = piQ(q, 4 * p);
    const xs = [['π/2', PI / 2], [cero, q * PI / p], [uno, q * PI / (4 * p)]];
    const val = x => valTxt(Math.tan(p / q * x));
    return {
      pregunta: ['¿Cuál de estos valores de x NO está en el dominio de y = ', dO(q === 1 ? `tan ${bx(p, q)}` : `tan(${bx(p, q)})`), '?'],
      datos: ['La tangente no existe cuando lo que va dentro de ella vale π/2 + kπ, con k entero.'],
      opciones: opcionesFT(malo, [
        { id: 'copia', texto: 'π/2', error: 'FUN-ASI-SIN-B', siFuera: `π/2 es una asíntota de tan x, pero aquí la tangente es de ${bx(p, q)}: en x = π/2 vale ${val(xs[0][1])}.` },
        { id: 'cero', texto: cero, error: 'TRPN-TAN-CERO', siFuera: `En ${cero} la tangente vale 0, y 0 sí es un valor: existe.` },
        { id: 'uno', texto: uno, error: 'FUN-DOM-VALOR', siFuera: `En ${uno}, ${bx(p, q)} vale π/4 y la tangente vale 1: existe.` },
      ]),
      solucion: { texto: `Con x = ${malo}, lo que va dentro de la tangente vale ${piQ(impar, 2)}, y ahí la tangente no existe.`, ecuacion: [dO('tan'), `: lo de adentro ≠ π/2 + kπ`] },
    };
  }
  // «Así se resuelve» de la idea 4: el periodo de A tan(Bx + C) + D o con cot, con B de otra lista.
  const RES4 = [['tan', 5, 1, 3, 'π/4', 2], ['cot', 3, 4, -2, 'π/6', 1], ['tan', 5, 2, 1, 'π/3', -1], ['cot', 6, 1, 4, 'π/2', 0], ['tan', 2, 5, -3, 'π/4', 2],
    ['cot', 3, 2, 2, 'π/3', -4], ['tan', 6, 1, -1, 'π/6', 3], ['cot', 4, 5, 5, 'π/4', -2], ['tan', 3, 4, 2, 'π/2', 1], ['cot', 5, 3, -3, 'π/3', 0]];
  function resuelvePeriodoTan(fn, p, q, A, C, D) {
    const ok = piQ(q, p), expr = `y = ${coef(A)}${fn}(${bx(p, q)} + ${C})${masD(D)}`;
    const B = p / q, Cn = { 'π/2': PI / 2, 'π/3': PI / 3, 'π/4': PI / 4, 'π/6': PI / 6 }[C];
    const asi = []; for (let j = -6; j <= 30; j++) { const a = ((fn === 'tan' ? PI / 2 : 0) + j * PI - Cn) / B; if (a > 1e-6 && a < DOSPI - 1e-6) asi.push(a); }
    const F = x => A * FNS[fn](B * x + Cn) + D;
    const base = extra => fig(Object.assign({ x: { min: 0, max: DOSPI, cada: 2 }, y: { min: Math.min(0, D - 5), max: Math.max(0, D + 5), paso: 1 }, asintotas: asi.map(a => ({ x: a })),
      curvas: [{ puntos: ramas(F, 0, DOSPI, asi, 30), color: COL[fn] }], alt: `Gráfica de ${expr} de 0 a 2π, con sus asíntotas` }, extra));
    return {
      enunciado: ['¿Cuál es el periodo de ', dFn(fn, expr), '?'],
      datos: [D4.T],
      dibujo: base({}),
      pasos: [
        { tipo: 'pide', texto: ['Piden el periodo: cada cuánto vuelve a empezar igual la gráfica, medido sobre el eje x.'] },
        { tipo: 'datos', texto: [`Es una ${fn === 'tan' ? 'tangente' : 'cotangente'} con A = ${ent(A)}, B = ${qt(p, q)}, C = ${C} y D = ${ent(D)}.`] },
        { tipo: 'regla', texto: ['La tangente y la cotangente se repiten cada π; el número B que multiplica a x divide ese periodo. A, C y D no cambian el ancho.'], ecuacion: [TT, ' = π/|B|'] },
        { tipo: 'cuentas', texto: [`Divido π entre ${qt(p, q)}:`], ecuacion: [TT, ` = π ÷ ${qt(p, q)} = ${ok}`],
          dibujo: base({ periodos: [{ de: asi[Math.max(0, Math.floor(asi.length / 2) - 1)], a: asi[Math.max(0, Math.floor(asi.length / 2) - 1)] + q * PI / p, y: D - 4.4, color: 'f', rotulo: `T = ${ok}` }] }) },
        { tipo: 'sentido', texto: [`Entre dos asíntotas seguidas hay justo un periodo: la llave va de una a la otra y mide ${ok}.`] },
      ],
      respuesta: [TT, ' = ', dF(ok)],
    };
  }

  // «En el mundo» de la idea 4: un lente rectilíneo (el que deja rectas las líneas rectas) no llega a 180° porque la tangente no existe
  // en 90°. Auditoría (1 dic): antes decía «lente común»; los ojo de pez pasan de 180°, así que se nombra el tipo de lente.
  const MUNDO4 = {
    hecho: 'Ningún lente rectilíneo abarca 180°',
    parrafos: [
      'Casi todas las cámaras usan lentes rectilíneos, los que dejan rectas las líneas rectas. En ellos, un objeto a cierto ángulo del centro de la vista sale en la foto a una distancia del centro que sigue a la tangente de ese ángulo. Por eso la gran angular de un celular estira las orillas.',
      'Cerca de 90°, la tangente crece sin tope, y en 90° no existe: lo que está justo a un costado de la cámara tendría que salir infinitamente lejos. Por eso un lente rectilíneo nunca llega a abarcar 180°. Los ojo de pez sí pasan de 180°, porque no siguen a la tangente y curvan las rectas.',
    ],
    pregunta: {
      texto: 'Con un lente rectilíneo, un objeto a 45° del centro de la vista sale a 1 cm del centro de la foto. Si tan 45° = 1 y tan 60° ≈ 1,73, ¿a cuánto sale uno a 60°?',
      opciones: [
        { id: 'c', texto: 'A unos 1,73 cm', correcta: true },
        { id: 'lineal', texto: 'A unos 1,33 cm, porque 60 es 4/3 de 45', error: 'TR10',
          siFuera: 'Comparar los dos ángulos está bien, pero la distancia en la foto sigue a la tangente, no al ángulo, y la tangente crece más rápido.' },
        { id: 'seno', texto: 'A unos 0,87 cm, que es sen 60°', error: 'TR9',
          siFuera: 'Usar una razón del ángulo está bien, pero es la tangente: el seno nunca pasa de 1 y no explicaría por qué las orillas se estiran.' },
      ],
      porque: 'Como la distancia sigue a la tangente, y tan 60° es unas 1,73 veces tan 45°, el objeto a 60° sale a unos 1,73 cm del centro.',
    },
    fuente: 'Proyección rectilínea (f · tan θ) y de ojo de pez (f · θ): patente US 8 638 507; Wikipedia, «Fisheye lens».',
  };

  const tangente = {
    id: 'tangente-ramas',
    titulo: 'Tangente y cotangente: ramas',
    pregunta: '¿Por qué la gráfica de la tangente está partida en pedazos?',
    temas: ['Funciones tangente y cotangente'],
    pieza: PZ,
    aprendizaje: 'Tangente y cotangente no existen donde su denominador vale 0; cada rama toma todos los reales y se repiten cada π.',
    actividad: 'Girar una lámpara frente a una pared y seguir la mancha de luz.',
    lee: {
      tarjetas: [
        { titulo: 'La lámpara y la pared', texto: 'Una lámpara con dos haces, uno a cada lado, gira frente a una pared que está a 1 m. Con giro 0, un haz da de frente a la pared, a la altura de la lámpara; si la lámpara gira hacia arriba, la mancha de luz sube por la pared.',
          pieza: PZ, dibujo: { datos: { x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -3, max: 3, paso: 1 }, objeto: { tipo: 'lampara', ang: 30 }, alt: 'Lámpara de dos haces frente a una pared a 1 m; la mancha de luz un poco arriba del centro' }, estado: {} } },
        { titulo: 'Un cociente', texto: 'La altura de la mancha es tan x, la tangente del giro: el seno dividido entre el coseno. La cotangente es al revés, el coseno entre el seno. Una división pide que el número de abajo, el denominador, no valga 0.',
          ecuacion: [dO('tan x'), ' = ', { frac: [[dO('sen x')], [dI('cos x')]] }, SEP, dI('cot x'), ' = ', { frac: [[dI('cos x')], [dO('sen x')]] }] },
        { titulo: 'Asíntotas', texto: 'Donde una función no existe, su gráfica tiene una recta vertical discontinua llamada asíntota: la curva se le acerca sin tocarla. Cada trozo de curva entre dos asíntotas se llama rama.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira la lámpara y mira qué pasa con la mancha cuando el haz se acerca a ir paralelo a la pared. Mira también el otro haz.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Una lámpara de dos haces gira frente a una pared que está a 1 m. La gráfica anota la altura de la mancha de luz.',
      mision: {
        texto: ['Busca un giro ', X, ' mayor que π con la mancha otra vez 1 m arriba.'],
        logrado: val => val.g === 225,
        bien: 'Listo: en 5π/4 el otro haz da en el mismo lugar.',
      },
      voz: '¿Qué pasa con la mancha cuando el haz casi va paralelo a la pared?',
      leyenda: [
        { s: X, t: 'cuánto giró la lámpara' },
        { s: dO('tan x'), t: 'altura de la mancha, en metros' },
        { s: 'asíntota', t: 'recta discontinua: ahí tan x no existe' },
      ],
      controles: [{ id: 'g', etiqueta: 'x', color: 'c-h', min: -75, max: 255, paso: 15, inicio: 45, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: lampara4(val.g), estado: {} }),
      lectura: val => lectura4(val.g),
      minimo: 3,
      arrastres: [{ id: 'marca-x', etiqueta: 'marca de x sobre el eje', color: 'c-h',
        donde: val => { const g = TF().geometria(lampara4(val.g)); return { x: g.X(rad(val.g)), y: g.Y(0) }; },
        mover: (pt, val) => ({ g: Math.max(-75, Math.min(255, TF().geometria(lampara4(val.g)).xDe(pt.x) * 180 / PI)) }) }],
    },
    predice: {
      pregunta: '¿Hay algún x para el que tan x = 1000?',
      datos: ['La pared está a 1 m de la lámpara.', 'La gráfica del juego solo muestra alturas de −3 a 3.'],
      voz: 'La pared sigue más allá de lo que se ve.',
      opciones: [
        { id: 'c', texto: 'Sí, muy cerca de π/2', correcta: true },
        { id: 'rango', texto: 'No: la tangente no pasa de 1', error: 'TAN-RANGO', siFuera: 'El seno y el coseno no pasan de 1, pero su cociente sí: crece mucho cuando el coseno se achica.' },
        { id: 'ventana', texto: 'No: la gráfica llega solo hasta 3', error: 'TAN-VENTANA', siFuera: 'La gráfica del juego se corta en 3, pero la pared sigue: la mancha sube más allá de lo que se ve.' },
        { id: 'asintota', texto: 'Sí, justo en x = π/2', error: 'TAN-ASINTOTA', siFuera: 'Cerca de π/2 sí; justo en π/2 el coseno vale 0, el haz va paralelo a la pared y no hay mancha.' },
      ],
      dibujo: { datos: Object.assign(lampara4(30), { puntos: [], enlace: undefined, marcas: [] }), estado: {} },
      revelar: { datos: Object.assign(lampara4(30), { puntos: [{ x: Math.atan(1000), y: 3, color: 'o', rotulo: '1000 más arriba', lado: 'o' }], enlace: undefined, marcas: [],
        alt: 'La rama de la tangente sale por arriba cerca de π/2: en x ≈ 1,5698 la mancha está a 1000 m' }), estado: {} },
      coincide: 'Coincide: en x ≈ 1,5698, un poco antes de π/2, la tangente vale 1000.',
      noCoincide: 'Revisemos: cerca de π/2 el coseno es diminuto, y el cociente crece tanto como se quiera.',
    },
    mira: {
      haz: ['Acércate a la asíntota', 'Avanza media vuelta', 'Pasa a la cotangente', 'Gira el doble de rápido'],
      pieza: PZ,
      datos: {
        x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -3, max: 3, paso: 1 },
        asintotas: [...ASI4.map(a => ({ x: a, desde: 1, hasta: 3 })), { x: 0, desde: 4, hasta: 4 }, { x: PI, desde: 4, hasta: 4 },
          ...[-PI / 4, PI / 4, 3 * PI / 4, 5 * PI / 4].map(a => ({ x: a, desde: 5 }))],
        curvas: [{ puntos: muestra(Math.cos, -PI / 2, 3 * PI / 2), color: 'i', discontinua: true, rotulo: 'cos x', en: [0, 1], lado: 'ne', hasta: 1 },
          { puntos: ramas(Math.tan, -PI / 2, 3 * PI / 2, ASI4), color: 'o', desde: 2, hasta: 3, rotulo: 'tan x', en: [1.2, Math.tan(1.2)], lado: 'e' },
          { puntos: ramas(FNS.cot, -PI / 2, 3 * PI / 2, [0, PI]), color: 'i', desde: 4, hasta: 4, rotulo: 'cot x', en: [2.6, FNS.cot(2.6)], lado: 'ne' },
          { puntos: ramas(x => Math.tan(2 * x), -PI / 2, 3 * PI / 2, [-PI / 4, PI / 4, 3 * PI / 4, 5 * PI / 4]), color: 'o', desde: 5, rotulo: 'tan 2x', en: [0.6, Math.tan(1.2)], lado: 'e' }],
        periodos: [{ de: PI / 2, a: 3 * PI / 2, y: 2.5, color: 'f', rotulo: 'T = π', desde: 3, hasta: 3 }, { de: -PI / 4, a: PI / 4, y: -2.6, color: 'f', rotulo: 'π/2', desde: 5 }],
        alt: 'La tangente tiene asíntotas donde el coseno vale 0 y se repite cada π; la cotangente, donde el seno vale 0; tan 2x, cada π/2',
      },
      voz: 'Donde el coseno vale 0, la tangente no existe.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El coseno vale 0 en π/2 y en 3π/2: ahí la tangente no existe y su gráfica tiene asíntotas.', ecuacion: [X, ' ≠ π/2 + kπ'] },
        { estado: { corte: 2 }, texto: 'Cerca de una asíntota, el coseno es diminuto y el cociente crece sin tope: cada rama toma todos los números reales.', ecuacion: ['rango de ', dO('tan x'), ': todos los reales'] },
        { estado: { corte: 3 }, texto: 'Media vuelta después, el seno y el coseno cambian de signo los dos, y el cociente queda igual: la tangente se repite cada π.', ecuacion: [dO('tan'), '(x + π) = ', dO('tan'), ' x'] },
        { estado: { corte: 4 }, texto: 'La cotangente tiene sus asíntotas donde el seno vale 0, en 0 y en π, y cada rama baja.', ecuacion: [X, ' ≠ kπ'] },
        { estado: { corte: 5 }, texto: 'Con 2x, el giro va el doble de rápido: tan 2x se repite cada π/2.', ecuacion: [TT, ' = π ÷ 2 = π/2'] },
      ],
    },
    regla: {
      texto: 'La tangente no existe donde el coseno vale 0, y la cotangente, donde el seno vale 0: ahí sus gráficas tienen asíntotas. Entre dos asíntotas, cada rama toma todos los números reales; la tangente crece y la cotangente decrece. Las dos se repiten cada π, y con Bx, cada π entre |B|.',
      ecuacion: [dO('tan'), ': ', X, ' ≠ π/2 + kπ', SEP, dI('cot'), ': ', X, ' ≠ kπ', SEP, TT, ' = π/|B|', SEP, 'tan 2x: ', TT, ' = π ÷ 2 = π/2'],
      condicion: 'k es un número entero, x está en radianes y B no vale 0.',
      voz: 'Una rama entre dos asíntotas; otra igual, π después.',
      dibujo: { pieza: PZ, datos: { x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -3, max: 3, paso: 1 }, asintotas: ASI4.map(a => ({ x: a })),
        // La cotangente también se ve aquí, discontinua (lector en frío, 1 dic: «está en el título y nunca la vi»).
        curvas: [{ puntos: ramas(Math.tan, -PI / 2, 3 * PI / 2, ASI4), color: 'o', rotulo: 'tan x', en: [-1.1, Math.tan(-1.1)], lado: 'e' },
          { puntos: ramas(FNS.cot, -PI / 2, 3 * PI / 2, [0, PI]), color: 'i', discontinua: true, rotulo: 'cot x', en: [2.75, FNS.cot(2.75)], lado: 'so' }],
        periodos: [{ de: PI / 2, a: 3 * PI / 2, y: 2.5, color: 'f', rotulo: 'T = π' }],
        alt: 'La tangente entre las asíntotas −π/2, π/2 y 3π/2: dos ramas iguales, separadas por π; la cotangente, discontinua, baja en cada rama y no existe en 0 ni en π' }, estado: {} },
    },
    mundo: MUNDO4,
    resuelve: { pieza: PZ, generar: sem => resuelvePeriodoTan(...RES4[((sem % RES4.length) + RES4.length) % RES4.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero mira qué te piden: dónde no existe o cada cuánto se repite.',
      generar(sem) { return sinRepetir([casoDominio, casoPeriodoTan, casoAsintotaB][((sem % 3) + 3) % 3], sem, tangente); },
    },
  };

  // ---------- Idea 5: secante y cosecante, copas ----------
  // Cambia: la inclinación x del corte del pan, de −75° a 75°. · Permanece: el grosor del pan, que vale 1. · Progresa:
  // la primera copa de la secante. · Se reserva: lo que pasa entre π/2 y 3π/2 (la predicción). · Debe verse: que el corte
  // nunca mide menos que el grosor y que crece sin tope al acostarse.
  const pan5 = g => {
    const x = rad(g), y = 1 / Math.cos(x);
    return {
      x: { min: -PI / 2, max: PI / 2, cada: 4 }, y: { min: -1, max: 4, paso: 1 },
      objeto: { tipo: 'pan', ang: g }, asintotas: [{ x: -PI / 2 }, { x: PI / 2 }],
      rectas: [{ y: 1, rotulo: 'grosor', en: -PI / 2 + 0.08, lado: 'se' }],
      curvas: [{ puntos: muestra(t => 1 / Math.cos(t), -PI / 2 + 0.05, PI / 2 - 0.05, 120), color: 'i' }],
      puntos: y <= 4 ? [{ x, y, color: 'i', rotulo: exactoDe(y) || fx(y), lado: 'n' }] : [], marcas: [{ x, color: 'h', rotulo: GR(g) }],
      alt: `Pan cortado con una inclinación de ${piG(g)}: el corte mide ${valTxt(y)} veces el grosor; la gráfica de sec x lo anota`,
    };
  };
  function lectura5(g) {
    const y = 1 / Math.cos(rad(g)), e = exactoDe(y);
    if (g === 0) return [dI('sec'), ' 0 = 1: corte recto, mide justo el grosor'];
    return [dI('sec'), `(${piG(g)}) ${e ? '=' : '≈'} ${e || fx(y)}: corte de ${e || fx(y)} grosores`];
  }
  const ASI5 = [-PI / 2, PI / 2, 3 * PI / 2];
  const D5 = {
    rec: 'sec x = 1/cos x y csc x = 1/sen x.',
    frac: 'Una fracción no existe si su denominador vale 0.',
    rango: 'sen x y cos x toman todos los valores de −1 a 1.',
    secR: 'sec x y csc x toman los valores de 1 para arriba y los de −1 para abajo.',
  };
  // Ejemplos de la idea 5 (cuentas rehechas aparte, cuentas-ejemplos.js: cada valor con 1/Math.cos y 1/Math.sin, los
  // rangos con un barrido de x y los dominios como ceros del denominador).
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'La secante de π/3', enunciado: '¿Cuánto vale y = sec x en x = π/3?',
      datos: [D5.rec, 'cos(π/3) = 1/2.'],
      solucion: [{ texto: '1 entre un medio es 2:', ecuacion: [dI('sec'), '(π/3) = 1 ÷ 1/2 = 2'] }],
      respuesta: [dI('sec'), '(π/3) = ', dI('2')] },
    { nivel: 1, titulo: 'Donde no hay cosecante', enunciado: 'Entre x = 0 y x = 2π, ¿en qué valores de x no existe y = csc x?',
      datos: [D5.rec, D5.frac],
      solucion: [{ texto: 'El denominador es el seno, y vale 0 cuando el punto que gira está sobre el eje x: al empezar, a media vuelta y al cerrar la vuelta.', ecuacion: [dO('sen'), ' 0 = ', dO('sen'), ' π = ', dO('sen'), ' 2π = 0'] }],
      respuesta: [X, ' = ', dH('0'), ', ', dH('π'), ' y ', dH('2π')] },
    { nivel: 1, titulo: 'La punta de una copa', enunciado: 'Entre x = −π/2 y x = π/2, ¿cuál es el valor más bajo de y = sec x?',
      datos: ['La secante es el recíproco del coseno.', 'Entre −π/2 y π/2, el coseno es positivo y vale como mucho 1.'],
      solucion: [{ texto: '1 entre el coseno es lo más chico cuando el coseno es lo más grande, 1, en x = 0:', ecuacion: [dI('sec'), ' 0 = 1 ÷ 1 = 1'] }],
      respuesta: ['El más bajo: ', dI('1')] },
    { nivel: 1, titulo: 'Un valor imposible', enunciado: '¿Puede la función y = csc x valer 1/3?',
      datos: [D5.rec, D5.rango],
      solucion: [{ texto: 'Para que 1 entre el seno dé 1/3, el seno tendría que valer 3, y el seno no pasa de 1.' }],
      respuesta: [neg('No'), ': ningún seno vale 3'] },
    { nivel: 1, titulo: 'El pan en diagonal', enunciado: 'Un pan de 6 cm de grosor está echado sobre la mesa. Un corte recto, vertical, mide lo mismo que el grosor. Si se corta con una inclinación de π/3 respecto de la vertical, ¿cuánto mide el corte?',
      datos: ['El corte mide el grosor por sec x, con x la inclinación.', 'cos(π/3) = 1/2.'],
      figura: fig({ x: { min: -PI / 2, max: PI / 2, cada: 4 }, y: { min: -1, max: 4, paso: 1 }, objeto: { tipo: 'pan', ang: 60 }, alt: 'Pan largo cortado en diagonal, con el plano de la gráfica vacío' }),
      solucion: [{ texto: 'sec(π/3) es 1 entre un medio, 2: el corte mide el doble del grosor.', ecuacion: ['6 · 2 = 12'] }],
      respuesta: [dI('12 cm')] },
    { nivel: 2, titulo: 'El rango con A y D', enunciado: '¿Cuál es el rango de y = 3 sec x + 1?',
      datos: [D5.secR],
      solucion: [{ texto: 'Los bordes de la franja vacía se mueven con la cuenta:', ecuacion: ['3 · (−1) + 1 = −2', SEP, '3 · 1 + 1 = 4'] },
        { texto: 'La gráfica toma todo lo que está desde 4 para arriba y desde −2 para abajo.' }],
      respuesta: ['Rango: ', dI('⟨−∞; −2] ∪ [4; +∞⟩')] },
    { nivel: 2, titulo: 'El periodo de la cosecante', enunciado: '¿Cuál es el periodo de y = csc 2x?',
      datos: ['La cosecante se repite cada 2π, como el seno.', 'El número B que multiplica a x divide el periodo.'],
      solucion: [{ texto: 'Aquí B = 2:', ecuacion: [TT, ' = 2π ÷ 2 = π'] }],
      respuesta: [TT, ' = ', dF('π')] },
    { nivel: 2, titulo: 'Una fracción con coseno', enunciado: '¿Para qué x de [0; 2π] no existe y = 2/(1 − cos x)?',
      datos: [D5.frac, 'cos 0 = 1.'],
      solucion: [{ texto: 'El denominador vale 0 cuando el coseno vale 1:', ecuacion: ['1 − ', dI('cos x'), ' = 0'] },
        { texto: 'El coseno vale 1 cuando el punto que gira está a la derecha: al empezar y al cerrar la vuelta.' }],
      respuesta: [X, ' = ', dH('0'), ' y ', X, ' = ', dH('2π')] },
    { nivel: 2, titulo: 'Una secante negativa', enunciado: '¿Cuánto vale y = sec x en x = 2π/3?',
      datos: [D5.rec, 'cos(2π/3) = −1/2.'],
      solucion: [{ texto: '1 entre un número negativo da negativo:', ecuacion: [dI('sec'), '(2π/3) = 1 ÷ (−1/2) = −2'] }],
      respuesta: [dI('sec'), '(2π/3) = ', dI('−2')] },
    { nivel: 2, titulo: 'Una copa boca abajo', enunciado: 'Entre x = π y x = 2π, ¿cuál es el valor más alto de y = csc x?',
      datos: [D5.rec, 'Entre π y 2π, el seno es negativo y su valor más bajo es −1, en 3π/2.'],
      solucion: [{ texto: 'Allí la cosecante es negativa y forma una copa boca abajo. Su punta, el valor más alto, está donde el seno vale −1:', ecuacion: [dO('csc'), '(3π/2) = 1 ÷ (−1) = −1'] }],
      respuesta: ['El más alto: ', dO('−1')] },
    { nivel: 3, titulo: 'Un valor posible', enunciado: '¿Cuál de estos números puede ser un valor de y = sec x?',
      alternativas: ['1/2', '0', '−1/3', '√3/2', '−5/4'], datos: [D5.rec, D5.rango],
      solucion: [{ texto: 'Como el coseno queda entre −1 y 1, su recíproco nunca queda entre −1 y 1. −5/4 cumple: lo da un coseno de −4/5.', ecuacion: ['1 ÷ (−4/5) = −5/4'] },
        { texto: '1/2, −1/3 y √3/2 caen entre −1 y 1: son valores del coseno, no de la secante; 0 no sale nunca, porque 1 entre un número nunca da 0.' }],
      respuesta: [dI('−5/4')] },
    { nivel: 3, titulo: 'El rango con un menos adelante', enunciado: '¿Cuál es el rango de y = −2 csc x + 3?',
      alternativas: ['[1; 5]', '⟨−∞; 1] ∪ [5; +∞⟩', '⟨−∞; −2] ∪ [2; +∞⟩', '⟨−∞; −5] ∪ [−1; +∞⟩', 'ℝ'], datos: [D5.secR],
      solucion: [{ texto: 'Los bordes de la franja vacía son las cuentas con csc x = 1 y con csc x = −1:', ecuacion: ['−2 · 1 + 3 = 1', SEP, '−2 · (−1) + 3 = 5'] },
        { texto: 'La franja vacía queda entre 1 y 5. [1; 5] es justo esa franja, no el rango; ⟨−∞; −2] ∪ [2; +∞⟩ olvida el 3; ⟨−∞; −5] ∪ [−1; +∞⟩ resta el 3 en vez de sumarlo; ℝ es el rango de la tangente.' }],
      respuesta: ['Rango: ', dO('⟨−∞; 1] ∪ [5; +∞⟩')] },
    { nivel: 3, titulo: 'El dominio de una fracción', enunciado: '¿Qué valores de x quedan fuera del dominio de y = 3/(1 + sen x)? (k es un número entero.)',
      alternativas: ['3π/2 + 2kπ', 'π/2 + 2kπ', 'π/2 + kπ', 'kπ', 'π + 2kπ'], datos: [D5.frac, 'sen x vale 1 solo en π/2 y vale −1 solo en 3π/2, en cada vuelta.'],
      solucion: [{ texto: 'El denominador vale 0 cuando el seno vale −1:', ecuacion: ['1 + ', dO('sen x'), ' = 0'] },
        { texto: 'Eso pasa en 3π/2 y en cada vuelta más. π/2 + 2kπ resuelve 1 − sen x = 0; π/2 + kπ son los ceros del coseno; kπ, los del seno; π + 2kπ hace 1 + cos x = 0.' }],
      respuesta: [X, ' = ', dH('3π/2 + 2kπ')] },
    { nivel: 3, titulo: 'El corte de un tubo', enunciado: 'Un tubo de 10 cm de diámetro está echado sobre la mesa. Un corte recto, vertical, mide 10 cm; uno en diagonal mide 20 cm. ¿Qué inclinación tiene ese corte respecto de la vertical?',
      alternativas: ['π/6', 'π/4', '2π/3', 'π/3', 'π/2'], datos: ['El corte mide el diámetro por sec x, con x la inclinación.', 'cos(π/6) = √3/2; cos(π/4) = √2/2; cos(π/3) = 1/2.'],
      solucion: [{ texto: 'El corte mide el doble del diámetro, así que sec x = 2 y el coseno vale 1/2:', ecuacion: ['20 ÷ 10 = 2'] },
        { texto: 'π/6 y π/4 darían cortes de unos 11,5 cm y 14,1 cm; 2π/3 tiene coseno −1/2, y no es la inclinación de un corte; π/2 sería un corte a lo largo del tubo, que no termina.' }],
      respuesta: [X, ' = ', dH('π/3')] },
    { nivel: 3, titulo: 'Asíntotas de la secante', enunciado: '¿Cuántas asíntotas tiene la gráfica de y = sec x entre x = 0 y x = 2π?',
      alternativas: ['1', '4', '2', '3', '0'], datos: [D5.rec, D5.frac],
      solucion: [{ texto: 'Hay asíntota donde el coseno vale 0. En la primera vuelta:', ecuacion: [X, ' = π/2', SEP, X, ' = 3π/2'] },
        { texto: '1 se queda con la primera; 4 suma también los ceros del seno; 3 cuenta también 0 o 2π, donde la secante vale 1; 0 cree que la secante existe siempre, como el coseno.' }],
      respuesta: [neg('2'), ' asíntotas'] },
  ];

  // «Ahora tú» de la idea 5: qué valor puede tomar (1), el rango de A fn x + D (2) y el dominio de una fracción con seno
  // o coseno (3, examen). «Así se resuelve» pide el rango, de otra lista.
  const SIRVEN = ['2', '−2', '3/2', '−√2', '2√3/3', '−5/4', '√2', '1', '−1', '5/3'];
  const NOSIRVEN = [['1/2', 'SEC-RANGO-SENO'], ['−1/3', 'SEC-RANGO-SENO'], ['√3/2', 'SEC-RANGO-SENO'], ['0', 'FUN-REC-CERO'], ['−√2/2', 'SEC-RANGO-SENO'], ['2/3', 'SEC-RANGO-SENO']];
  function casoSecPosible(rr) {
    const fn = rr.uno(['sec', 'csc']), base = fn === 'sec' ? 'coseno' : 'seno', ok = rr.uno(SIRVEN), malos = [];
    while (malos.length < 3) { const m = rr.uno(NOSIRVEN); if (!malos.includes(m)) malos.push(m); }
    return {
      pregunta: ['¿Cuál de estos números puede ser un valor de y = ', dFn(fn, `${fn} x`), '?'],
      datos: [D5.rec, D5.rango],
      opciones: opcionesFT(ok, malos.map(([t, e]) => (e === 'FUN-REC-CERO'
        ? { id: 'cero', texto: t, error: e, siFuera: `Pensar en 1 entre el ${base} está bien, pero 1 entre un número nunca da 0.` }
        : { id: `m${t}`, texto: t, error: e, siFuera: `${t} sí puede ser un valor del ${base}, pero ${fn} x es 1 entre él: nunca queda entre −1 y 1.` }))),
      solucion: { texto: `El ${base} queda entre −1 y 1, así que su recíproco queda de 1 para arriba o de −1 para abajo. ${ok} cumple.`, ecuacion: ['|', dFn(fn, `${fn} x`), '| ≥ 1'] },
    };
  }
  const Rsec = (lo, hi) => `⟨−∞; ${ent(lo)}] ∪ [${ent(hi)}; +∞⟩`;
  function casoSecRango(rr) {
    const fn = rr.uno(['sec', 'csc']), A = rr.uno([1, 2, 3, 4, -2, -3]), D = rr.uno([0, 1, 2, -1, -3, 4]), a = Math.abs(A);
    const expr = `y = ${coef(A)}${fn} x${masD(D)}`;
    return {
      pregunta: ['¿Cuál es el rango de ', dFn(fn, expr), '?'],
      datos: [D5.secR],
      opciones: opcionesFT(Rsec(D - a, D + a), [
        { id: 'franja', texto: `[${ent(D - a)}; ${ent(D + a)}]`, error: 'SEC-RANGO-SENO', siFuera: `Los bordes ${ent(D - a)} y ${ent(D + a)} están bien, pero ese tramo es la franja vacía: ${fn} x vive fuera de ella.` },
        { id: 'todo', texto: 'ℝ', error: 'SEC-TODO', siFuera: `Es cierto que ${fn} x crece sin tope, pero la franja del medio queda vacía: no toma todos los reales.` },
        D ? { id: 'sinD', texto: Rsec(-a, a), error: 'SEC-SIN-D', siFuera: `La forma está bien, pero falta mover todo ${Math.abs(D)} hacia ${D > 0 ? 'arriba' : 'abajo'}.` } : null,
        a !== 1 ? { id: 'sinA', texto: Rsec(D - 1, D + 1), error: 'SEC-SIN-A', siFuera: `Mover los bordes con D está bien, pero las copas empiezan en ±${a}, no en ±1: A estira la gráfica.` } : null,
        { id: 'restaD', texto: Rsec(-D - a, -D + a), error: 'FUN-RESTA-D', siFuera: `Estirar con A está bien, pero D se suma, no se resta.` },
      ]),
      solucion: { texto: `Los bordes de la franja vacía, con ${fn} x = −1 y con ${fn} x = 1:`, ecuacion: [`${ent(D)} − ${a} = ${ent(D - a)}`, SEP, `${ent(D)} + ${a} = ${ent(D + a)}`] },
    };
  }
  const FRAC = { '1 − sen x': 'π/2 + 2kπ', '1 + sen x': '3π/2 + 2kπ', '1 − cos x': '2kπ', '1 + cos x': 'π + 2kπ' };
  function casoDomFrac(rr) {
    const den = rr.uno(Object.keys(FRAC)), k = rr.uno([1, 2, 4, 5]), ok = `x = ${FRAC[den]}`;
    const esSen = den.includes('sen'), otroSigno = den.replace(/[−+]/, s => (s === '−' ? '+' : '−'));
    const otraFn = den.replace(esSen ? 'sen' : 'cos', esSen ? 'cos' : 'sen');
    return {
      pregunta: [`¿Qué valores de x quedan fuera del dominio de y = ${k}/(${den})? (k es un número entero.)`],
      datos: [D5.frac, 'En cada vuelta, sen x vale 1 en π/2 y −1 en 3π/2.', 'En cada vuelta, cos x vale 1 en 0 y −1 en π.'],
      opciones: opcionesFT(ok, [
        { id: 'signo', texto: `x = ${FRAC[otroSigno]}`, error: 'TR12', siFuera: `Igualar el denominador a 0 está bien, pero esos x anulan ${otroSigno}: el signo cambia qué valor de la función hace falta.` },
        { id: 'fn', texto: `x = ${FRAC[otraFn]}`, error: 'TR11', siFuera: `La cuenta del signo está bien, pero esos x anulan ${otraFn}: cambiaste el ${esSen ? 'seno' : 'coseno'} por el ${esSen ? 'coseno' : 'seno'}.` },
        { id: 'ambos', texto: esSen ? 'x = π/2 + kπ' : 'x = kπ', error: 'FUN-DOM-AMBOS', siFuera: `En esos x, ${esSen ? 'el seno' : 'el coseno'} vale 1 o −1; pero ${den} solo se anula con uno de los dos valores.` },
      ]),
      solucion: { texto: `El denominador vale 0 cuando ${esSen ? 'sen' : 'cos'} x vale ${den.includes('−') ? '1' : '−1'}, y eso pasa una vez en cada vuelta:`, ecuacion: [`${den} = 0`] },
    };
  }
  // «Así se resuelve» de la idea 5: el rango de A fn x + D (lista propia).
  const RES5 = [['csc', 2, 1], ['sec', -3, 2], ['csc', 4, -1], ['sec', 5, 0], ['csc', -1, 3], ['sec', 2, -4], ['csc', 3, 2], ['sec', -4, 1], ['csc', 5, -2], ['sec', 3, 3]];
  function resuelveSecRango(fn, A, D) {
    const a = Math.abs(A), lo = D - a, hi = D + a, expr = `y = ${coef(A)}${fn} x${masD(D)}`;
    const asi = fn === 'sec' ? ASI5 : [0, PI];
    const F = x => A * FNS[fn](x) + D;
    const base = extra => fig(Object.assign({ x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: Math.min(0, lo - 4), max: Math.max(0, hi + 4), paso: 2 }, asintotas: asi.map(s => ({ x: s })),
      curvas: [{ puntos: ramas(F, -PI / 2, 3 * PI / 2, asi, 60), color: COL[fn] }], alt: `Gráfica de ${expr}: copas con asíntotas` }, extra));
    return {
      enunciado: ['¿Cuál es el rango de ', dFn(fn, expr), '?'],
      datos: [D5.secR],
      dibujo: base({}),
      pasos: [
        { tipo: 'pide', texto: ['Piden el rango: todos los valores que toma y.'] },
        { tipo: 'datos', texto: [`A = ${ent(A)} multiplica a ${fn} x y D = ${ent(D)} se suma al final.`] },
        { tipo: 'regla', texto: [`${fn} x nunca queda entre −1 y 1. Multiplicar por A y sumar D mueve esa franja vacía: sus bordes pasan a D − |A| y D + |A|.`], ecuacion: ['Rango: ⟨−∞; D − |A|] ∪ [D + |A|; +∞⟩'] },
        { tipo: 'cuentas', texto: [`Con |A| = ${a} y D = ${ent(D)}:`], ecuacion: [`${ent(D)} − ${a} = ${ent(lo)}`, SEP, `${ent(D)} + ${a} = ${ent(hi)}`],
          dibujo: base({ franjas: [{ eje: 'y', de: lo, a: hi }], rectas: [{ y: lo, rotulo: ent(lo), lado: 'se' }, { y: hi, rotulo: ent(hi), lado: 'ne' }] }) },
        { tipo: 'sentido', texto: [`Las puntas de las copas están en ${ent(lo)} y en ${ent(hi)}; entre ellas no pasa la gráfica.`] },
      ],
      respuesta: ['Rango: ', dFn(fn, Rsec(lo, hi))],
    };
  }

  // «En el mundo» de la idea 5: las carreteras de montaña suben en zigzag; su largo es el desnivel por la cosecante.
  const MUNDO5 = {
    hecho: 'Las carreteras de montaña suben en zigzag',
    parrafos: [
      ['Un auto o un bus no puede subir una cuesta muy empinada, así que las carreteras de montaña suben poco a poco, en zigzag. Si un tramo sube con una inclinación medida desde el suelo, su largo es el desnivel multiplicado por la cosecante de esa inclinación:',
        { linea: ['largo = desnivel · ', dO('csc'), '(inclinación)'] }],
      'En el pan, la inclinación se medía desde la vertical e iba la secante; aquí se mide desde el suelo y va la cosecante. Con inclinaciones pequeñas la cosecante es enorme, y el camino se alarga mucho. La carretera Hiram Bingham, en zigzag hasta Machu Picchu, mide unos 8 km y sube unos 400 m: veinte veces su desnivel.',
    ],
    pregunta: {
      texto: '¿Puede una carretera que sube 400 m medir menos de 400 m de largo?',
      opciones: [
        { id: 'c', texto: 'No: la cosecante nunca baja de 1', correcta: true },
        { id: 'empinada', texto: 'Sí, si es muy empinada', error: 'FUN-RANGO-FUERA',
          siFuera: 'Es cierto que más empinada es más corta, pero ni subiendo en vertical baja de 400 m: en 90° la cosecante vale 1.' },
        { id: 'zigzag', texto: 'Sí, si tiene menos curvas', error: 'FUN-ZIGZAG',
          siFuera: 'Quitar curvas acorta el camino, pero no lo deja más corto que la subida: cada tramo mide su desnivel por una cosecante de 1 o más.' },
      ],
      porque: 'El largo es el desnivel por la cosecante de la inclinación, y para inclinaciones de 0° a 90° la cosecante es 1 o más: en el mejor caso, el camino mide lo mismo que su subida.',
    },
    fuente: 'El Peruano, «La ruta a la maravilla»: carretera Hiram Bingham en zigzag, unos 8 km; altitudes de Machu Picchu y del río.',
  };

  const secante = {
    id: 'secante-copas',
    titulo: 'Secante y cosecante: copas',
    pregunta: '¿Qué valores nunca toma la secante?',
    temas: ['Funciones secante y cosecante'],
    pieza: PZ,
    aprendizaje: 'sec x y csc x, recíprocos de cos x y sen x, nunca toman valores entre −1 y 1: forman copas cada 2π.',
    actividad: 'Cortar un pan en diagonal y medir cuánto mide el corte.',
    lee: {
      tarjetas: [
        { titulo: 'El pan en diagonal', texto: 'Si un pan largo se corta recto, el corte mide lo mismo que su grosor. Si se corta inclinado, el corte sale más largo: las rodajas en diagonal son más grandes.',
          pieza: PZ, dibujo: { datos: { x: { min: -PI / 2, max: PI / 2, cada: 4 }, y: { min: -1, max: 4, paso: 1 }, objeto: { tipo: 'pan', ang: 45 }, alt: 'Pan largo cortado con una inclinación de π/4' }, estado: {} } },
        { titulo: 'Uno entre el coseno', texto: ['Con la inclinación ', X, ' medida desde la vertical, el corte mide el grosor dividido entre cos x. A 1 entre cos x se le llama secante, sec x; a 1 entre sen x, cosecante, csc x.'],
          ecuacion: [dI('sec x'), ' = ', { frac: ['1', [dI('cos x')]] }, SEP, dO('csc x'), ' = ', { frac: ['1', [dO('sen x')]] }] },
        { titulo: 'Recíprocos', texto: 'Dos números son recíprocos si uno es 1 entre el otro, como 2 y 1/2. Cuando uno se achica, el otro crece.' },
        { titulo: 'Qué mirar al jugar', texto: 'Inclina el corte hacia un lado y hacia el otro. ¿Puede el corte medir menos que el grosor? ¿Qué pasa cuando el corte casi se acuesta?' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Un pan largo se corta inclinado. La gráfica anota el largo del corte, medido en grosores del pan, según la inclinación x.',
      mision: {
        texto: 'Inclina el corte para que mida el doble del grosor.',
        logrado: val => Math.abs(val.g) === 60,
        bien: 'Listo: inclinado π/3, el corte mide dos grosores; con −π/3, también.',
      },
      voz: '¿Puede el corte medir menos que el grosor?',
      leyenda: [
        { s: X, t: 'inclinación del corte respecto de la vertical' },
        { s: dI('sec x'), t: 'largo del corte, en grosores del pan' },
        { s: 'grosor', t: 'el ancho del pan: vale 1' },
      ],
      controles: [{ id: 'g', etiqueta: 'x', color: 'c-h', min: -75, max: 75, paso: 15, inicio: 30, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: pan5(val.g), estado: {} }),
      lectura: val => lectura5(val.g),
      minimo: 3,
    },
    predice: {
      pregunta: 'El juego llegó hasta π/2. Entre π/2 y 3π/2, ¿qué valores toma y = sec x?',
      datos: ['Entre π/2 y 3π/2, el coseno es negativo, y en π vale −1.'],
      voz: 'Piensa qué da 1 entre un número negativo.',
      opciones: [
        { id: 'c', texto: '−1 o menos: una copa boca abajo con la punta en −1', correcta: true },
        { id: 'signo', texto: '1 o más: otra copa boca arriba', error: 'TR12', siFuera: 'La forma de copa está bien, pero allí el coseno es negativo, y 1 entre un negativo es negativo: la copa queda debajo del eje.' },
        { id: 'tan', texto: 'Todos los números reales, como la tangente', error: 'FUN-COMO-TAN', siFuera: 'Es cierto que hay asíntotas, como en la tangente, pero el coseno nunca baja de −1: su recíproco nunca llega a valores entre −1 y 1.' },
        { id: 'copia', texto: 'Entre −1 y 0, como el coseno', error: 'SEC-RANGO-SENO', siFuera: 'Es cierto que el coseno queda entre −1 y 0, pero la secante es 1 entre él: dividir 1 entre un número chico da un número grande.' },
      ],
      dibujo: { datos: { x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -4, max: 4, paso: 1 }, asintotas: ASI5.map(a => ({ x: a })),
        curvas: [{ puntos: muestra(x => 1 / Math.cos(x), -PI / 2 + 0.05, PI / 2 - 0.05, 120), color: 'i', rotulo: 'sec x', en: [0.9, 1 / Math.cos(0.9)], lado: 'e' }],
        alt: 'La primera copa de sec x, entre −π/2 y π/2; de π/2 a 3π/2 el plano está vacío' }, estado: {} },
      revelar: { datos: { x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -4, max: 4, paso: 1 }, asintotas: ASI5.map(a => ({ x: a })),
        curvas: [{ puntos: ramas(FNS.sec, -PI / 2, 3 * PI / 2, ASI5, 120), color: 'i', rotulo: 'sec x', en: [0.9, 1 / Math.cos(0.9)], lado: 'e' }],
        puntos: [{ x: PI, y: -1, color: 'i', rotulo: '−1', lado: 's' }],
        alt: 'Entre π/2 y 3π/2, sec x forma una copa boca abajo con su punta en −1, en x = π' }, estado: {} },
      coincide: 'Coincide: entre π/2 y 3π/2 la secante es −1 o menos, con su punta en −1 cuando x = π.',
      noCoincide: 'Revisemos: allí el coseno es negativo y vale como poco −1; 1 entre él es −1 o menos.',
    },
    mira: {
      haz: ['Busca las puntas', 'Mira la franja vacía', 'Pasa a la cosecante', 'Estira y sube las copas'],
      pieza: PZ,
      datos: {
        x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -4, max: 4, paso: 1 },
        franjas: [{ eje: 'y', de: -1, a: 1, desde: 3, hasta: 3 }],
        asintotas: [...ASI5.map(a => ({ x: a, desde: 1, hasta: 3 })), { x: 0, desde: 4, hasta: 4 }, { x: PI, desde: 4, hasta: 4 }, ...ASI5.map(a => ({ x: a, desde: 5 }))],
        curvas: [{ puntos: muestra(Math.cos, -PI / 2, 3 * PI / 2), color: 'i', discontinua: true, rotulo: 'cos x', en: [0, 1], lado: 'so', hasta: 3 },
          { puntos: ramas(FNS.sec, -PI / 2, 3 * PI / 2, ASI5, 120), color: 'i', desde: 2, hasta: 3, rotulo: 'sec x', en: [0.9, 1 / Math.cos(0.9)], lado: 'e' },
          { puntos: ramas(FNS.csc, -PI / 2, 3 * PI / 2, [0, PI], 120), color: 'o', desde: 4, hasta: 4, rotulo: 'csc x', en: [PI / 2 + 0.7, FNS.csc(PI / 2 + 0.7)], lado: 'e' },
          { puntos: ramas(x => 2 / Math.cos(x) + 1, -PI / 2, 3 * PI / 2, ASI5, 120), color: 'i', desde: 5, rotulo: '2 sec x + 1', en: [0.6, 2 / Math.cos(0.6) + 1], lado: 'e' }],
        rectas: [{ y: 3, desde: 5 }, { y: -1, desde: 5 }],
        alt: 'El coseno y su recíproco, la secante, con la franja de −1 a 1 vacía; la cosecante; y 2 sec x + 1, con las puntas en 3 y en −1',
      },
      voz: 'El recíproco de algo pequeño es grande.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La secante es 1 entre el coseno: no existe donde el coseno vale 0, en π/2 y en 3π/2.', ecuacion: [X, ' ≠ π/2 + kπ'] },
        { estado: { corte: 2 }, texto: 'Donde el coseno vale 1 o −1, la secante vale lo mismo: ahí están las puntas de las copas.', ecuacion: [dI('sec'), ' 0 = 1', SEP, dI('sec'), ' π = −1'] },
        { estado: { corte: 3 }, texto: 'Como el coseno nunca pasa de 1 en tamaño, su recíproco nunca baja de 1 en tamaño: la franja de −1 a 1 queda vacía.', ecuacion: ['|', dI('sec x'), '| ≥ 1'] },
        { estado: { corte: 4 }, texto: 'La cosecante es 1 entre el seno: sus asíntotas están donde el seno vale 0, y sus puntas, donde vale 1 o −1.', ecuacion: [X, ' ≠ kπ'] },
        { estado: { corte: 5 }, texto: 'En y = 2 sec x + 1, las puntas de las copas pasan a 1 + 2 y a 1 − 2: la franja vacía va de −1 a 3.', ecuacion: ['1 − 2 = −1', SEP, '1 + 2 = 3'] },
      ],
    },
    regla: {
      texto: 'La secante, 1 entre cos x, no existe donde el coseno vale 0; la cosecante, 1 entre sen x, donde el seno vale 0. Como seno y coseno van de −1 a 1, sus recíprocos nunca quedan entre −1 y 1: son copas con punta en 1 o −1. Con A y D, la franja vacía se mueve.',
      ecuacion: ['|', dI('sec x'), '| ≥ 1', SEP, '|', dO('csc x'), '| ≥ 1', SEP, dI('sec'), ': ', X, ' ≠ π/2 + kπ', SEP, dO('csc'), ': ', X, ' ≠ kπ', SEP, 'y = A sec x + D: vacía de D − |A| a D + |A|', SEP, 'y = 2 sec x + 1: y ≤ −1 o y ≥ 3'],
      condicion: 'k es un número entero y x está en radianes. Las dos se repiten cada 2π, y una fracción con seno o coseno abajo no existe donde ese denominador vale 0.',
      voz: 'Lo que el coseno no alcanza, la secante lo salta.',
      dibujo: { pieza: PZ, datos: { x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -4, max: 5, paso: 1 }, asintotas: ASI5.map(a => ({ x: a })),
        franjas: [{ eje: 'y', de: -1, a: 3 }], rectas: [{ y: 3 }, { y: -1 }], puntos: [{ x: 0, y: 3, color: 'i', rotulo: '3', lado: 'se' }, { x: PI, y: -1, color: 'i', rotulo: '−1', lado: 's' }],
        curvas: [{ puntos: ramas(x => 2 / Math.cos(x) + 1, -PI / 2, 3 * PI / 2, ASI5, 120), color: 'i', rotulo: '2 sec x + 1', en: [0.6, 2 / Math.cos(0.6) + 1], lado: 'e' }],
        alt: 'La gráfica de 2 sec x + 1: copas con las puntas en 3 y en −1, y entre ellas una franja vacía' }, estado: {} },
    },
    mundo: MUNDO5,
    resuelve: { pieza: PZ, generar: sem => resuelveSecRango(...RES5[((sem % RES5.length) + RES5.length) % RES5.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Piensa en 1 entre el seno o el coseno.',
      generar(sem) { return sinRepetir([casoSecPosible, casoSecRango, casoDomFrac][((sem % 3) + 3) % 3], sem, secante); },
    },
  };

  // ---------- Idea 6: el rango en un tramo ----------
  // Cambia: el fin b del tramo que recorre la canastilla, desde x = 0. · Permanece: la rueda de radio 1. · Progresa: la
  // franja violeta de alturas que se alcanzan. · Se reserva: un tramo que no empieza en 0 y contiene la cresta (la
  // predicción). · Debe verse: que el máximo o el mínimo de un tramo puede estar adentro, no en un borde.
  // Menor y mayor valor de f en [a; b] (en radianes): los bordes y los puntos donde f tiene cresta o valle adentro.
  function extremos(f, a, b, criticos) {
    const xs = [a, b, ...criticos.filter(c => c > a + 1e-9 && c < b - 1e-9)];
    const vs = xs.map(f);
    return [Math.min(...vs), Math.max(...vs)];
  }
  const CRIT = { sen: k => PI / 2 + k * PI, cos: k => k * PI };
  const criticos = fn => Array.from({ length: 9 }, (_, k) => CRIT[fn](k - 2));
  const ext = (fn, a, b) => extremos(FNS[fn], a, b, criticos(fn));
  const cerrado = (m, M) => `[${exactoDe(m) || fx(m)}; ${exactoDe(M) || fx(M)}]`;
  const tramo6 = (b, extra = {}) => {
    const B = rad(b), [m, M] = ext('sen', 0, B);
    return Object.assign(ONDA({
      objeto: { tipo: 'rueda', r: 1, cy: 0, ang: b, tramo: [0, b] }, enlace: { x: B, y: Math.sin(B) },
      franjas: [{ de: 0, a: B, color: 'h' }, { eje: 'y', de: m, a: M, color: 'f' }],
      curvas: [{ puntos: muestra(Math.sin, 0, DOSPI), color: null, discontinua: true }, { puntos: muestra(Math.sin, 0, B, Math.max(4, Math.round(b / 3))), color: 'o' }],
      marcas: [{ x: B, color: 'h', rotulo: 'b' }],
      alt: `Rueda de la fortuna con el tramo de 0 a ${piG(b)} marcado; en ese tramo la altura de la canastilla va de ${exactoDe(m) || fx(m)} a ${exactoDe(M) || fx(M)}`,
    }), extra);
  };
  const D6 = {
    regla: 'En un tramo, los extremos están en los bordes o en una cresta o un valle que caiga dentro.',
    u: 'u = sen x toma todos los valores de −1 a 1.',
    abierto: '⟨a; b⟩: los números entre a y b, sin a ni b; [a; b], con a y b.',
  };
  // Ejemplos de la idea 6 (cuentas rehechas aparte, cuentas-ejemplos.js: cada rango con un barrido de 20 000 puntos del
  // tramo y comparado con los valores exactos).
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'Un tramo sin cresta', enunciado: 'Si x va de 0 a π/3, ¿entre qué valores está sen x?',
      datos: ['sen 0 = 0; sen(π/3) = √3/2.', 'De 0 a π/2, el seno crece.'],
      solucion: [{ texto: 'En todo el tramo el seno crece: el menor valor está en el borde de inicio y el mayor, en el final.' }],
      respuesta: [dO('[0; √3/2]')] },
    { nivel: 1, titulo: 'Un tramo con cresta', enunciado: 'Si x va de π/3 a 5π/6, ¿cuál es el valor más alto de sen x?',
      datos: ['sen(π/3) = √3/2; sen(π/2) = 1; sen(5π/6) = 1/2.'],
      solucion: [{ texto: 'El tramo contiene π/2, donde está la cresta del seno. Ahí vale 1, más que en los dos bordes.' }],
      respuesta: ['El más alto: ', dO('1')] },
    { nivel: 1, titulo: 'Un coseno que baja', enunciado: 'Si x va de π/2 a π, ¿entre qué valores está cos x?',
      datos: ['cos(π/2) = 0; cos π = −1.', 'De 0 a π, el coseno decrece.'],
      solucion: [{ texto: 'En todo el tramo el coseno baja: empieza en 0 y termina en −1.' }],
      respuesta: [dI('[−1; 0]')] },
    { nivel: 1, titulo: 'Un valle adentro', enunciado: 'Si x va de π a 2π, ¿cuál es el valor más bajo de sen x?',
      datos: ['sen π = 0; sen(3π/2) = −1; sen 2π = 0.'],
      solucion: [{ texto: 'En los dos bordes el seno vale 0, pero el tramo contiene 3π/2, el valle, donde vale −1.' }],
      respuesta: ['El más bajo: ', dO('−1')] },
    { nivel: 1, titulo: 'La canastilla en un tramo', enunciado: 'La canastilla de una rueda de radio 1 recorre el tramo de x = 0 a x = 3π/4. ¿Cuál es su altura más baja respecto del eje?',
      datos: ['La altura de la canastilla es sen x.', 'sen 0 = 0; sen(π/2) = 1; sen(3π/4) = √2/2.'],
      figura: fig(ONDA({ objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 135, tramo: [0, 135] }, alt: 'Rueda de la fortuna con el tramo de 0 a 3π/4 marcado' })),
      solucion: [{ texto: 'La canastilla sube hasta 1 y baja hasta √2/2, que es más que 0: lo más bajo es al empezar.' }],
      respuesta: ['La más baja: ', dO('0')] },
    { nivel: 2, titulo: 'Con una cuenta encima', enunciado: 'Si x va de π/6 a π/2, ¿entre qué valores está y = 4 sen x − 1?',
      datos: ['sen(π/6) = 1/2; sen(π/2) = 1.', 'De 0 a π/2, el seno crece.'],
      solucion: [{ texto: 'Primero el seno: va de 1/2 a 1. Después la cuenta, con cada extremo:', ecuacion: ['4 · 1/2 − 1 = 1', SEP, '4 · 1 − 1 = 3'] }],
      respuesta: [dO('[1; 3]')] },
    { nivel: 2, titulo: 'Con un menos adelante', enunciado: 'Si x va de 0 a π/3, ¿entre qué valores está y = 3 − 2 cos x?',
      datos: ['cos 0 = 1; cos(π/3) = 1/2.', 'De 0 a π, el coseno decrece.'],
      solucion: [{ texto: 'El coseno va de 1/2 a 1. Al multiplicar por −2 el orden se invierte:', ecuacion: ['3 − 2 · 1 = 1', SEP, '3 − 2 · 1/2 = 2'] },
        { texto: 'El valor más bajo sale con el coseno más alto.' }],
      respuesta: [dI('[1; 2]')] },
    { nivel: 2, titulo: 'Un tramo abierto', enunciado: 'Si x está en ⟨0; π/2⟩, ¿entre qué valores está cos x?',
      datos: ['cos 0 = 1; cos(π/2) = 0.', 'De 0 a π, el coseno decrece.', D6.abierto],
      solucion: [{ texto: 'El coseno baja de 1 a 0, pero los bordes no están en el tramo: el coseno se acerca a 1 y a 0 sin llegar.' }],
      respuesta: [dI('⟨0; 1⟩')] },
    { nivel: 2, titulo: 'El seno al cuadrado', enunciado: '¿Entre qué valores está y = sen² x, con x real?',
      datos: [D6.u, 'sen² x es (sen x)².'],
      solucion: [{ texto: 'Con u de −1 a 1, u² vale lo menos en el centro, donde u vale 0, y lo más en los dos bordes:', ecuacion: ['0² = 0', SEP, '(−1)² = 1² = 1'] }],
      respuesta: [dO('[0; 1]')] },
    { nivel: 2, titulo: 'Una cuadrática que sube', enunciado: '¿Entre qué valores está y = sen² x + 2 sen x, con x real?',
      datos: [D6.u, 'La parábola y = u² + 2u tiene su vértice en u = −1.'],
      solucion: [{ texto: 'Desde el vértice, en u = −1, la parábola solo sube hasta u = 1:', ecuacion: ['(−1)² + 2 · (−1) = −1', SEP, '1² + 2 · 1 = 3'] }],
      respuesta: [dO('[−1; 3]')] },
    { nivel: 3, titulo: 'La trampa de los bordes', enunciado: 'Si x va de π/4 a 5π/4, ¿entre qué valores está y = cos x?',
      alternativas: ['[−√2/2; √2/2]', '[−1; √2/2]', '[−1; 1]', '[0; √2/2]', '⟨−1; √2/2⟩'], datos: ['cos(π/4) = √2/2; cos π = −1; cos(5π/4) = −√2/2.', D6.regla],
      solucion: [{ texto: 'El coseno baja de √2/2 hasta −1 en π, que está dentro del tramo, y después sube a −√2/2. El más alto está en el borde de inicio y el más bajo, en el valle.' },
        { texto: '[−√2/2; √2/2] solo mira los bordes; [−1; 1] es el de toda la vuelta; [0; √2/2] se detiene en π/2; ⟨−1; √2/2⟩ deja fuera −1 y √2/2, que sí se alcanzan.' }],
      respuesta: [dI('[−1; √2/2]')] },
    { nivel: 3, titulo: 'Una cuadrática con vértice', enunciado: '¿Entre qué valores está y = sen² x − sen x, con x real?',
      alternativas: ['[0; 2]', '[−1/4; +∞⟩', '[−1/4; 2]', '[−1/4; 0]', '[0; 1]'], datos: [D6.u, 'La parábola y = u² − u tiene su vértice en u = 1/2.'],
      solucion: [{ texto: 'El vértice, u = 1/2, está entre −1 y 1: ahí está el mínimo. El máximo está en el borde más lejano, u = −1:', ecuacion: ['(1/2)² − 1/2 = −1/4', SEP, '(−1)² − (−1) = 2'] },
        { texto: '[0; 2] solo evalúa u en 1 y en −1, y [0; 1] es el rango de sen² x solo.' },
        { texto: '[−1/4; +∞⟩ olvida que u no pasa de 1, y [−1/4; 0] solo mira u de 0 a 1.' }],
      respuesta: [dO('[−1/4; 2]')] },
    { nivel: 3, titulo: 'Una fracción con coseno', enunciado: '¿Entre qué valores está y = (cos x + 3)/(cos x + 2), con x real?',
      alternativas: ['[2/3; 4]', '[1; 2]', '[3/2; 2]', '[4/3; 2]', '[4/3; 3/2]'], datos: ['u = cos x toma todos los valores de −1 a 1.'],
      solucion: [{ texto: 'Se separa la fracción: el numerador es el denominador más 1.', ecuacion: ['(u + 3)/(u + 2) = 1 + 1/(u + 2)'] },
        { texto: 'u + 2 va de 1 a 3, así que 1/(u + 2) va de 1/3 a 1, y y va de 4/3 a 2.', ecuacion: ['1 + 1/3 = 4/3', SEP, '1 + 1 = 2'] },
        { texto: '[2/3; 4] toma el numerador y el denominador con valores de u distintos; [1; 2] deja que u + 2 crezca sin tope; [3/2; 2] toma u en 0 en vez de en 1; [4/3; 3/2] solo mira u de 0 a 1.' }],
      respuesta: [dI('[4/3; 2]')] },
    { nivel: 3, titulo: 'La canastilla entre dos giros', enunciado: 'La altura de una canastilla, en metros, es h = 10 + 8 sen x. Entre x = π/6 y x = 7π/6, ¿cuánto hay entre su altura más alta y la más baja?',
      alternativas: ['8 m', '16 m', '4 m', '6 m', '12 m'], datos: ['sen(π/6) = 1/2; sen(π/2) = 1; sen(7π/6) = −1/2.', D6.regla],
      solucion: [{ texto: 'El tramo contiene la cresta, en π/2. El seno va de −1/2, en el borde final, a 1, en la cresta:', ecuacion: ['10 + 8 · 1 = 18', SEP, '10 + 8 · (−1/2) = 6', SEP, '18 − 6 = 12'] },
        { texto: '8 m solo mira los bordes, de 6 m a 14 m; 16 m es la diferencia de toda la vuelta; 4 m va del borde de inicio a la cresta; 6 m es la altura más baja, no la diferencia.' }],
      respuesta: [dO('12 m')] },
    { nivel: 3, titulo: 'Lo que mide el rango', enunciado: 'Con x de 0 a π/2, ¿cuánto hay entre el máximo y el mínimo de y = cos² x − cos x + 1?',
      alternativas: ['1/4', '0', '9/4', '3/4', '1'], datos: ['cos 0 = 1; cos(π/2) = 0.', 'La parábola y = u² − u + 1 tiene su vértice en u = 1/2.'],
      solucion: [{ texto: 'Con u = cos x, u va de 0 a 1, y el vértice, u = 1/2, cae adentro: ahí está el mínimo. En los dos bordes vale lo mismo:', ecuacion: ['(1/2)² − 1/2 + 1 = 3/4', SEP, '0² − 0 + 1 = 1² − 1 + 1 = 1', SEP, '1 − 3/4 = 1/4'] },
        { texto: '0 solo mira los bordes, que valen lo mismo; 9/4 toma u de −1 a 1, como si x diera la vuelta entera; 3/4 es el mínimo y 1 el máximo, no lo que hay entre ellos.' }],
      respuesta: [dI('1/4')] },
  ];

  // «Ahora tú» de la idea 6: el rango de sen x o cos x en un tramo (1), el de A fn x + D en un tramo (2) y el de una
  // cuadrática en seno o coseno con x real (3, examen, San Marcos 2027-I). «Así se resuelve» resuelve cuadráticas con
  // coseno, de otra lista.
  const TRAMOS = [[30, 120], [45, 225], [60, 150], [120, 300], [210, 330], [0, 135], [150, 270], [240, 360], [30, 210], [90, 240], [300, 420], [45, 135], [135, 315], [180, 300]];
  function casoTramo(rr) {
    const fn = rr.uno(['sen', 'cos']), [a, b] = rr.uno(TRAMOS), A = rad(a), B = rad(b), F = FNS[fn];
    const [m, M] = ext(fn, A, B), ok = cerrado(m, M);
    const bordes = cerrado(Math.min(F(A), F(B)), Math.max(F(A), F(B)));
    const otra = fn === 'sen' ? 'cos' : 'sen', [m2, M2] = ext(otra, A, B);
    return {
      pregunta: [`Si x va de ${piG(a)} a ${piG(b)}, ¿entre qué valores está `, dFn(fn, `${fn} x`), '?'],
      datos: [`${fn} x vale ${exactoDe(F(A))} en ${piG(a)} y ${exactoDe(F(B))} en ${piG(b)}.`, `${fn === 'sen' ? 'El seno tiene su cresta en π/2 y su valle en 3π/2' : 'El coseno tiene su cresta en 0 y en 2π, y su valle en π'}, en cada vuelta.`],
      opciones: opcionesFT(ok, [
        { id: 'bordes', texto: bordes, error: 'FUN-BORDES', siFuera: 'Mirar los bordes está bien, pero dentro del tramo hay una cresta o un valle, y ahí la función llega más lejos.' },
        { id: 'vuelta', texto: '[−1; 1]', error: 'TRCT-RANGO', siFuera: `[−1; 1] es el rango de toda la vuelta. En este tramo, ${fn} x no recorre todos esos valores.` },
        { id: 'otra', texto: cerrado(m2, M2), error: 'TR11', siFuera: `Buscar bordes y crestas está bien, pero esos son los valores de ${otra} x en el tramo, no los de ${fn} x.` },
        { id: 'abierto', texto: `⟨${exactoDe(m) || fx(m)}; ${exactoDe(M) || fx(M)}⟩`, error: 'FUN-ABIERTO', siFuera: 'Los extremos están bien, pero sí se alcanzan: el tramo incluye sus bordes, y la cresta o el valle también.' },
      ]),
      solucion: { texto: 'Se comparan los valores en los bordes con los de las crestas y valles que caen dentro: el menor y el mayor son los extremos.', ecuacion: [`x en [${piG(a)}; ${piG(b)}]: `, dFn(fn, `${fn} x`), ` en ${ok}`] },
    };
  }
  function casoTramoAD(rr) {
    const fn = rr.uno(['sen', 'cos']), [a, b] = rr.uno(TRAMOS), A = rad(a), B = rad(b);
    const k = rr.uno([2, 3, 4, -2, -3, -4]), D = rr.uno([1, 2, 3, -1, 5]);
    const [m, M] = ext(fn, A, B);
    const g = u => k * u + D, lo = Math.min(g(m), g(M)), hi = Math.max(g(m), g(M));
    const t = v => exactoDe(v) || (Number.isInteger(Math.round(v * 1e9) / 1e9) ? ent(Math.round(v)) : null);
    const txt = (p, q) => { const P = t(p) || qExacto(p), Q = t(q) || qExacto(q); return P && Q ? `[${P}; ${Q}]` : null; };
    const ok = txt(lo, hi);
    if (!ok) return null;
    const expr = `y = ${coef(k)}${fn} x${masD(D)}`;
    return {
      pregunta: [`Si x va de ${piG(a)} a ${piG(b)}, ¿entre qué valores está `, dFn(fn, expr), '?'],
      datos: [`En ese tramo, ${fn} x va de ${exactoDe(m)} a ${exactoDe(M)}.`, 'Al multiplicar una desigualdad por un número negativo, el orden se invierte.'],
      opciones: opcionesFT(ok, [
        k < 0 ? { id: 'invierte', texto: `[${t(g(m)) || qExacto(g(m))}; ${t(g(M)) || qExacto(g(M))}]`, error: 'TRCT-INVIERTE', siFuera: `Hacer la cuenta con los dos extremos está bien, pero con ${ent(k)}, que es negativo, el orden se invierte: el número más chico queda a la derecha.` } : null,
        { id: 'vuelta', texto: `[${ent(D - Math.abs(k))}; ${ent(D + Math.abs(k))}]`, error: 'TRCT-RANGO', siFuera: `Ese es el rango si x da toda la vuelta. En el tramo, ${fn} x no va de −1 a 1.` },
        { id: 'sinD', texto: txt(Math.min(k * m, k * M), Math.max(k * m, k * M)), error: 'SEC-SIN-D', siFuera: `Multiplicar los extremos por ${ent(k)} está bien, pero falta sumar ${ent(D)}.` },
        { id: 'tramo', texto: `[${exactoDe(m)}; ${exactoDe(M)}]`, error: 'FUN-SOLO-BASE', siFuera: `Ese es el tramo de ${fn} x. Falta hacer la cuenta de la expresión con cada extremo.` },
      ]),
      solucion: { texto: `${fn} x va de ${exactoDe(m)} a ${exactoDe(M)}; se hace la cuenta con cada extremo${k < 0 ? ' y se ordenan, porque el factor es negativo' : ''}.`, ecuacion: [dFn(fn, expr.replace('y = ', '')), ` en ${ok}`] },
    };
  }
  // Un número como fracción simple («−1/4», «7/4») si sale limpia, o con radicales de los notables; si no, null.
  function qExacto(v) {
    for (let d = 1; d <= 12; d++) { const n = Math.round(v * d); if (Math.abs(v * d - n) < 1e-9) return qt(n, d); }
    for (const [r, s] of [[Math.sqrt(3), '√3'], [Math.SQRT2, '√2']]) for (const c of [1, 2, 3, 4]) for (let d = 1; d <= 4; d++) for (let e = -8; e <= 8; e++) {
      const x = e + c * r / d; if (Math.abs(x - v) < 1e-9) return `${e ? ent(e) + ' + ' : ''}${c === 1 ? '' : c}${s}${d === 1 ? '' : '/' + d}`;
      const y = e - c * r / d; if (Math.abs(y - v) < 1e-9) return `${e ? ent(e) + ' − ' : '−'}${c === 1 ? '' : c}${s}${d === 1 ? '' : '/' + d}`;
    }
    return null;
  }
  // La cuadrática y = u² + p·u + q con u = fn x, x real: u de −1 a 1.
  function cuad(p, q) {
    const f = u => u * u + p * u + q, u0 = -p / 2;
    const vs = [f(-1), f(1)].concat(Math.abs(u0) <= 1 ? [f(u0)] : []);
    return { f, u0, m: Math.min(...vs), M: Math.max(...vs) };
  }
  const exprCuad = (fn, p, q) => `y = ${fn}² x${p ? (p < 0 ? ' − ' : ' + ') + (Math.abs(p) === 1 ? '' : Math.abs(p) + ' ') + fn + ' x' : ''}${masD(q)}`;
  function casoCuad(rr) {
    const fn = rr.uno(['sen', 'cos']), p = rr.uno([-2, -1, 1, 2]), q = rr.uno([-2, -1, 0, 1, 2, 3]);
    const { f, m, M } = cuad(p, q), Q = v => qExacto(v);
    const ok = `[${Q(m)}; ${Q(M)}]`;
    const bordes = `[${Q(Math.min(f(-1), f(1)))}; ${Q(Math.max(f(-1), f(1)))}]`;
    const cero = [f(0), f(1), ...(-p / 2 >= 0 && -p / 2 <= 1 ? [f(-p / 2)] : [])];
    return {
      pregunta: ['¿Entre qué valores está ', dFn(fn, exprCuad(fn, p, q)), ', con x real?'],
      datos: [`u = ${fn} x toma todos los valores de −1 a 1.`, `La parábola y = u² ${p < 0 ? '−' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}u${masD(q)} tiene su vértice en u = ${qt(-p, 2)}.`],
      opciones: opcionesFT(ok, [
        { id: 'bordes', texto: bordes, error: 'FUN-BORDES', siFuera: 'Evaluar en u = −1 y u = 1 está bien, pero el vértice cae entre ellos, y ahí está el mínimo.' },
        { id: 'tope', texto: `[${Q(m)}; +∞⟩`, error: 'FUN-SIN-TOPE', siFuera: 'El mínimo en el vértice está bien, pero u no pasa de 1 ni baja de −1: la parábola no sigue subiendo sin tope.' },
        { id: 'cero', texto: `[${Q(Math.min(...cero))}; ${Q(Math.max(...cero))}]`, error: 'FUN-DESDE-CERO', siFuera: `Acotar u está bien, pero ${fn} x también toma valores negativos: u va de −1 a 1, no de 0 a 1.` },
        { id: 'base', texto: '[−1; 1]', error: 'FUN-SOLO-BASE', siFuera: `[−1; 1] es lo que toma u = ${fn} x. Falta llevar esos valores a la parábola.` },
      ]),
      solucion: { texto: `Con u de −1 a 1, el vértice u = ${qt(-p, 2)} da el mínimo; el máximo está en el borde más lejano.`, ecuacion: [`u = ${qt(-p, 2)}: y = ${Q(m)}`, SEP, `u = ${p > 0 ? '1' : '−1'}: y = ${Q(M)}`] },
    };
  }
  // «Así se resuelve» de la idea 6: cuadráticas en coseno con otros p y q (lista propia).
  const RES6 = [[-1, 3], [1, -2], [-2, 4], [2, -3], [-1, -1], [1, 4], [-2, 0], [2, 2], [-1, 5], [1, 0]];
  function resuelveCuad(p, q) {
    const fn = 'cos', { m, M } = cuad(p, q), Q = v => qExacto(v), uM = p > 0 ? 1 : -1;
    const ecu = `y = u² ${p < 0 ? '−' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}u${masD(q)}`;
    const dib = extra => fig(Object.assign({ x: { min: 0, max: DOSPI, cada: 2 }, y: { min: Math.min(0, Math.floor(m) - 1), max: Math.max(0, Math.ceil(M) + 1), paso: 1 },
      curvas: [{ puntos: muestra(x => { const u = Math.cos(x); return u * u + p * u + q; }, 0, DOSPI, 240), color: 'i' }], alt: `Gráfica de ${exprCuad(fn, p, q)} en una vuelta` }, extra));
    return {
      enunciado: ['¿Entre qué valores está ', dI(exprCuad(fn, p, q)), ', con x real?'],
      datos: ['u = cos x toma todos los valores de −1 a 1.', `La parábola ${ecu} tiene su vértice en u = ${qt(-p, 2)}.`],
      dibujo: dib({}),
      pasos: [
        { tipo: 'pide', texto: ['Piden el rango: el menor y el mayor valor de y cuando x recorre todos los reales.'] },
        { tipo: 'datos', texto: ['Con u = cos x, la expresión es una parábola en u, y u solo puede ir de −1 a 1:'], ecuacion: [ecu] },
        { tipo: 'regla', texto: ['Si la expresión depende de u = cos x, primero se acota u y después la expresión de u: el vértice, si cae dentro, y los bordes del tramo de u.'], ecuacion: ['−1 ≤ u ≤ 1'] },
        { tipo: 'cuentas', texto: [`El vértice, u = ${qt(-p, 2)}, cae entre −1 y 1. El máximo está en el borde más lejano del vértice, u = ${uM < 0 ? '−1' : '1'}:`], ecuacion: [`u = ${qt(-p, 2)}: y = ${Q(m)}`, SEP, `u = ${uM < 0 ? '−1' : '1'}: y = ${Q(M)}`],
          dibujo: dib({ franjas: [{ eje: 'y', de: m, a: M, color: 'f' }] }) },
        { tipo: 'sentido', texto: [`La gráfica sube y baja entre ${Q(m)} y ${Q(M)} sin salir de la franja: el rango no llega a valores que u no puede dar.`] },
      ],
      respuesta: ['Rango: ', dI(`[${Q(m)}; ${Q(M)}]`)],
    };
  }

  // «En el mundo» de la idea 6: las heladas de Puno llegan antes del amanecer (SENAMHI).
  const MUNDO6 = {
    hecho: 'En Puno, las heladas llegan antes del amanecer',
    parrafos: [
      'En el altiplano, la temperatura de cada día sube y baja como una onda: el suelo se calienta con el Sol hasta media tarde y se enfría durante toda la noche. La temperatura más baja del día llega de madrugada, cerca de la salida del Sol, y por eso las heladas que queman los cultivos caen de madrugada.',
      'Un termómetro que solo mira un tramo de horas no siempre ve la mínima del día. De las 6 de la tarde a la medianoche la temperatura baja todo el tiempo, y en ese tramo la más baja está en el borde, a la medianoche.',
    ],
    pregunta: {
      texto: 'Un sensor mide solo de 9 de la mañana a 1 de la tarde, mientras la temperatura sube. ¿Cuándo marca la más alta de ese tramo?',
      opciones: [
        { id: 'c', texto: 'A la 1 de la tarde, en el borde final', correcta: true },
        { id: 'dia', texto: 'A media tarde, con la máxima del día', error: 'TRCT-RANGO',
          siFuera: 'Es cierto que la máxima del día llega a media tarde, pero ese momento está fuera del tramo que mira el sensor.' },
        { id: 'mitad', texto: 'A las 11, a la mitad del tramo', error: 'FUN-MITAD',
          siFuera: 'Buscar la más alta dentro del tramo está bien, pero mientras la temperatura sube no hay ninguna cresta adentro: a las 11 todavía le falta subir.' },
      ],
      porque: 'En ese tramo la temperatura solo sube: no hay cresta adentro, así que la más alta está en el borde final, a la 1 de la tarde.',
    },
    fuente: 'SENAMHI, avisos de heladas y glosario: la temperatura mínima es la menor del día y «generalmente se da en horas de la madrugada».',
  };

  const rangoTramo = {
    id: 'rango-tramo',
    titulo: 'El rango en un tramo',
    pregunta: 'Si x solo recorre un tramo, ¿entre qué valores queda la función?',
    temas: ['Rango y extremos en un tramo'],
    pieza: PZ,
    aprendizaje: 'Si x recorre solo un tramo, el rango sale de los valores en los bordes y en las crestas o valles que caen dentro.',
    actividad: 'Marcar un tramo del recorrido de la rueda y ver qué alturas alcanza.',
    lee: {
      tarjetas: [
        { titulo: 'Un pedazo del recorrido', texto: ['A veces la rueda no da la vuelta entera: la canastilla solo recorre un tramo, desde el giro 0 hasta el giro b. En ese tramo no tiene por qué alcanzar todas las alturas de la vuelta.'],
          pieza: PZ, dibujo: { datos: tramo6(90, { franjas: [], alt: 'Rueda de la fortuna con un tramo de un cuarto de vuelta marcado' }), estado: {} } },
        { titulo: 'Bordes, crestas y valles', texto: 'Un tramo tiene dos bordes: donde empieza y donde termina. La gráfica puede tener dentro una cresta, su punto más alto, o un valle, su punto más bajo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Alarga el tramo y mira la franja violeta, que marca las alturas que alcanza la canastilla. ¿Cuándo deja de crecer por arriba? ¿Cuándo empieza a bajar del eje?' },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'La canastilla recorre solo el tramo de x = 0 a x = b. La franja carmín marca ese tramo; la violeta, las alturas que alcanza.',
      mision: {
        texto: 'Deja el tramo más largo en el que la altura vaya justo de 0 a 1.',
        logrado: val => val.b === 180,
        bien: 'Listo: hasta π. Un poco más y la canastilla baja del eje.',
      },
      voz: '¿La altura más alta está siempre en un borde del tramo?',
      leyenda: [
        { s: X, t: 'cuánto giró la rueda' },
        { s: 'b', t: 'fin del tramo, que empieza en 0' },
        { s: 'franja carmín', t: 'el tramo de x, de 0 a b' },
        { s: 'franja violeta', t: 'alturas que alcanza la canastilla' },
      ],
      controles: [{ id: 'b', etiqueta: 'b', color: 'c-h', min: 15, max: 360, paso: 15, inicio: 60, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: tramo6(val.b), estado: {} }),
      lectura: val => { const [m, M] = ext('sen', 0, rad(val.b)); return [`En [0; ${piG(val.b)}], `, dO('sen x'), ` va de ${exactoDe(m) || fx(m)} a ${exactoDe(M) || fx(M)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora el tramo va de x = π/6 a x = 2π/3. ¿Entre qué valores está sen x?',
      datos: ['sen(π/6) = 1/2; sen(π/2) = 1; sen(2π/3) = √3/2 ≈ 0,87.'],
      voz: 'Recorre el tramo entero, no solo sus bordes.',
      opciones: [
        { id: 'c', texto: 'De 1/2 a 1', correcta: true },
        { id: 'bordes', texto: 'De 1/2 a √3/2, sus valores en los bordes', error: 'FUN-BORDES', siFuera: 'Mirar los bordes está bien, pero en el camino la canastilla pasa por lo más alto, en π/2: ahí sen x vale 1, más que en los bordes.' },
        { id: 'vuelta', texto: 'De −1 a 1', error: 'TRCT-RANGO', siFuera: 'De −1 a 1 es toda la vuelta. En este tramo la canastilla no baja del eje.' },
        { id: 'cero', texto: 'De 0 a 1', error: 'FUN-DESDE-CERO', siFuera: 'El tramo no empieza en 0 sino en π/6, donde la canastilla ya está a 1/2.' },
      ],
      dibujo: { datos: ONDA({ objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 120, tramo: [30, 120] }, franjas: [{ de: PI / 6, a: 2 * PI / 3, color: 'h' }],
        curvas: [{ puntos: muestra(Math.sin, 0, DOSPI), color: null, discontinua: true }], alt: 'Rueda de la fortuna con el tramo de π/6 a 2π/3 marcado y la gráfica del seno sin franja de alturas' }), estado: {} },
      revelar: { datos: ONDA({ objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 120, tramo: [30, 120] }, franjas: [{ de: PI / 6, a: 2 * PI / 3, color: 'h' }, { eje: 'y', de: 0.5, a: 1, color: 'f' }],
        curvas: [{ puntos: muestra(Math.sin, 0, DOSPI), color: null, discontinua: true }, { puntos: muestra(Math.sin, PI / 6, 2 * PI / 3), color: 'o' }],
        puntos: [{ x: PI / 2, y: 1, color: 'o', rotulo: '1', lado: 'n' }], alt: 'En el tramo de π/6 a 2π/3, el seno pasa por su cresta: va de 1/2 a 1' }), estado: {} },
      coincide: 'Coincide: el tramo pasa por π/2, donde el seno vale 1; lo más bajo es 1/2, al empezar.',
      noCoincide: 'Revisemos: el tramo contiene π/2, la cresta, donde sen x vale 1; el valor más bajo está en el borde π/6.',
    },
    mira: {
      haz: ['Busca la cresta', 'Escribe el rango', 'Aplica la cuenta por pasos', 'Prueba con una cuadrática'],
      pieza: PZ,
      datos: ONDA({
        franjas: [{ de: PI / 6, a: 2 * PI / 3, color: 'h', desde: 1 }, { eje: 'y', de: 0.5, a: 1, color: 'f', desde: 3 }],
        curvas: [{ puntos: muestra(Math.sin, 0, DOSPI), color: null, discontinua: true }, { puntos: muestra(Math.sin, PI / 6, 2 * PI / 3), color: 'o', desde: 1 }],
        puntos: [{ x: PI / 6, y: 0.5, color: 'o', rotulo: '1/2', lado: 'se', desde: 1 }, { x: 2 * PI / 3, y: Math.sqrt(3) / 2, color: 'o', rotulo: '√3/2', lado: 'e', desde: 1 },
          { x: PI / 2, y: 1, color: 'o', rotulo: '1', lado: 'n', desde: 2 }],
        alt: 'El tramo de π/6 a 2π/3: los bordes valen 1/2 y √3/2, la cresta en π/2 vale 1, y la franja de alturas va de 1/2 a 1',
      }),
      voz: 'Bordes y crestas: los dos cuentan.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En los bordes del tramo, el seno vale 1/2 y √3/2.', ecuacion: [dO('sen'), '(π/6) = 1/2', SEP, dO('sen'), '(2π/3) = √3/2 ≈ 0,87'] },
        { estado: { corte: 2 }, texto: 'Pero el tramo contiene π/2, la cresta del seno: ahí vale 1, más que en los bordes.', ecuacion: [dO('sen'), '(π/2) = 1'] },
        { estado: { corte: 3 }, texto: 'El rango en el tramo va del menor al mayor de esos valores.', ecuacion: ['x en [π/6; 2π/3]: ', dO('sen x'), ' en [1/2; 1]'] },
        { estado: { corte: 3 }, texto: 'Con una cuenta encima, se acota por pasos: si sen x va de 1/2 a 1, 2 sen x + 1 va de 2 a 3.', ecuacion: ['2 · 1/2 + 1 = 2', SEP, '2 · 1 + 1 = 3'] },
        { estado: { corte: 3 }, texto: 'Si la expresión es una cuadrática en sen x, se llama u a sen x: u va de −1 a 1, y se mira el vértice de la parábola, si cae adentro, y los bordes.', ecuacion: ['−1 ≤ u ≤ 1'] },
      ],
    },
    regla: {
      texto: 'Si x recorre solo un tramo, el rango sale de los valores en los bordes y en cada cresta o valle que caiga dentro: el menor y el mayor son los extremos. Si la expresión depende de sen x o de cos x, se llama u a ese valor: primero se acota u y luego la expresión de u.',
      // Lector en frío (1 dic): la segunda línea («u = sen x: −1 ≤ u ≤ 1») era de otro caso; ahora sigue el mismo tramo.
      ecuacion: ['x en [π/6; 2π/3]: ', dO('sen x'), ' en [1/2; 1]', SEP, 'u = ', dO('sen x'), ' en [1/2; 1]: 2u + 1 en [2; 3]'],
      condicion: 'el tramo es un intervalo cerrado, [a; b], con sus bordes, y la expresión existe en todo él. Si el tramo es abierto, ⟨a; b⟩, los valores de los bordes no se alcanzan.',
      voz: 'Primero el tramo de la función; después, la cuenta.',
      dibujo: { pieza: PZ, datos: ONDA({ objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 90, tramo: [30, 120] }, franjas: [{ de: PI / 6, a: 2 * PI / 3, color: 'h' }, { eje: 'y', de: 0.5, a: 1, color: 'f' }],
        curvas: [{ puntos: muestra(Math.sin, 0, DOSPI), color: null, discontinua: true }, { puntos: muestra(Math.sin, PI / 6, 2 * PI / 3), color: 'o' }],
        puntos: [{ x: PI / 2, y: 1, color: 'o', rotulo: '1', lado: 'n' }, { x: PI / 6, y: 0.5, color: 'o', rotulo: '1/2', lado: 'se' }],
        alt: 'La rueda con el tramo de π/6 a 2π/3: la canastilla pasa por lo más alto; la franja de alturas va de 1/2 a 1' }), estado: {} },
    },
    mundo: MUNDO6,
    resuelve: { pieza: PZ, generar: sem => resuelveCuad(...RES6[((sem % RES6.length) + RES6.length) % RES6.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Mira los bordes y busca si hay una cresta o un valle adentro.',
      generar(sem) { return sinRepetir([casoTramo, casoTramoAD, casoCuad][((sem % 3) + 3) % 3], sem, rangoTramo); },
    },
  };

  // ---------- Laboratorio (sin preguntas; con los colores de la unidad) ----------
  // Las cuatro mesas de antes conservan su id y sus retos. Usan la pieza trig-onda (sin objeto).
  const TO = () => Kit.piezas['trig-onda'];
  const G = d => TO().geometria(d);
  const aGrados = r => r * 180 / PI;
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  // Mesa 1: la onda completa y = A sen(Bx) + D, con A negativa, B fraccionaria y D, en una ventana de 0 a 4π.
  const perB = B => piQ(4, Math.round(2 * B));   // 2π/B con B múltiplo de 1/2
  const YL = 6, LLY = -YL + 0.5;
  const ondaLab = (A, B, D) => ({
    x: { min: 0, max: 4 * PI, cada: 1 }, y: { min: -YL, max: YL, paso: 1 },
    rectas: [{ y: D, color: null }],
    curvas: [{ puntos: muestra(Math.sin, 0, 4 * PI), color: null, discontinua: true },
      { puntos: muestra(x => A * Math.sin(B * x) + D, 0, 4 * PI, 320), color: 'o' }],
    periodos: [{ de: 0, a: 2 * PI / B, y: LLY, color: 'f', rotulo: `T = ${perB(B)}` }],
    puntos: [{ x: PI / (2 * B), y: A + D, color: 'o' }],
    alt: `Onda ${fx(A)} sen(${fx(B)}x) + ${fx(D)}: va de ${fx(D - Math.abs(A))} a ${fx(D + Math.abs(A))} y se repite cada ${perB(B)}`,
  });
  // Mesa 2: las cuatro funciones con asíntotas, con un x que se arrastra de 5° en 5°.
  const CUATRO = {
    tan: { F: Math.tan, base: 'sen/cos', den: Math.cos, asi: [-PI / 2, PI / 2, 3 * PI / 2] },
    cot: { F: FNS.cot, base: 'cos/sen', den: Math.sin, asi: [0, PI, 2 * PI] },
    sec: { F: FNS.sec, base: '1/cos', den: Math.cos, asi: [-PI / 2, PI / 2, 3 * PI / 2] },
    csc: { F: FNS.csc, base: '1/sen', den: Math.sin, asi: [0, PI, 2 * PI] },
  };
  const YC = 4;
  const ondaCuatro = (fn, xg) => {
    const C = CUATRO[fn], x = rad(xg), ok = Math.abs(C.den(x)) > 1e-9, v = ok ? C.F(x) : null;
    return {
      x: { min: -PI / 2, max: 2 * PI, cada: 4 }, y: { min: -YC, max: YC, paso: 1 },
      rectas: fn === 'sec' || fn === 'csc' ? [{ y: 1, color: null }, { y: -1, color: null }] : [],
      asintotas: C.asi.map(a => ({ x: a })),
      curvas: [{ puntos: ramas(C.F, -PI / 2, 2 * PI, C.asi), color: COL[fn] },
        ...(ok ? [{ puntos: [[x, 0], [x, lim(v, -YC, YC)]], color: 'h' }] : [])],
      puntos: ok && Math.abs(v) <= YC ? [{ x, y: v, color: COL[fn] }] : [],
      alt: `Gráfica de ${fn} x con el punto x = ${fx(xg)}°: ${ok ? `vale ${fx(v)}` : 'asíntota'}`,
    };
  };
  // Mesa 3: la suma de dos senos y su periodo común.
  const ondaSuma = (m, n) => {
    const g = mcd(m, n);
    return {
      x: { min: 0, max: DOSPI, cada: 2 }, y: { min: -2.5, max: 2.5, paso: 1 },
      curvas: [{ puntos: muestra(x => Math.sin(m * x), 0, DOSPI, 240), color: null, discontinua: true },
        { puntos: muestra(x => Math.sin(n * x), 0, DOSPI, 240), color: null, discontinua: true },
        { puntos: muestra(x => Math.sin(m * x) + Math.sin(n * x), 0, DOSPI, 360), color: 'o' }],
      periodos: [{ de: 0, a: DOSPI / g, y: -2.2, color: 'f', rotulo: `T = ${piQ(2, g)}` }],
      alt: `Suma de sen ${m}x y sen ${n}x: se repite cada ${piQ(2, g)}`,
    };
  };
  const laboratorio = [
    {
      id: 'onda-completa', titulo: 'La onda con tres perillas', pieza: 'trig-onda',
      consigna: 'Arrastra la cresta (alto A), el fin de la llave violeta (periodo) y la línea media (D). Prueba A negativa y B = 1/2.',
      controles: [
        { id: 'A', etiqueta: 'A', min: -3, max: 3, paso: 0.5, inicio: 2, decimales: 1 },
        { id: 'B', etiqueta: 'B', min: 0.5, max: 4, paso: 0.5, inicio: 1, decimales: 1 },
        { id: 'D', etiqueta: 'D', min: -2, max: 2, paso: 0.5, inicio: 0, decimales: 1 },
      ],
      dibujo: val => ({ datos: ondaLab(val.A, val.B, val.D), estado: {} }),
      lectura: val => [`amplitud ${fx(Math.abs(val.A))}`, SEP, TT, ` = ${perB(val.B)}`, SEP, `de ${fx(val.D - Math.abs(val.A))} a ${fx(val.D + Math.abs(val.A))}`],
      arrastres: [
        { id: 'cresta', etiqueta: 'punto a un cuarto de onda: alto A',
          donde: val => { const g = G(ondaLab(val.A, val.B, val.D)); return { x: g.X(PI / (2 * val.B)), y: g.Y(val.A + val.D) }; },
          mover: (pt, val) => ({ A: G(ondaLab(val.A, val.B, val.D)).yDe(pt.y) - val.D }) },
        { id: 'llave', etiqueta: 'fin de la llave del periodo: cambia B', color: 'c-f',
          donde: val => { const g = G(ondaLab(val.A, val.B, val.D)); return { x: g.X(2 * PI / val.B), y: g.Y(LLY) }; },
          mover: (pt, val) => ({ B: 2 * PI / Math.max(0.2, G(ondaLab(val.A, val.B, val.D)).xDe(pt.x)) }) },
        { id: 'media', etiqueta: 'línea media: cambia D',
          donde: val => { const g = G(ondaLab(val.A, val.B, val.D)); return { x: g.X(3.8 * PI), y: g.Y(val.D) }; },
          mover: (pt, val) => ({ D: G(ondaLab(val.A, val.B, val.D)).yDe(pt.y) }) },
      ],
    },
    {
      id: 'cuatro-funciones', titulo: 'Tangente, cotangente, secante, cosecante', pieza: 'trig-onda',
      consigna: 'Elige la función y arrastra la marca de x por el eje, de 5° en 5°. Acércate a una asíntota y mira el valor.',
      controles: [
        { id: 'fn', etiqueta: 'Función', opciones: [{ valor: 'tan', texto: 'tan x' }, { valor: 'cot', texto: 'cot x' }, { valor: 'sec', texto: 'sec x' }, { valor: 'csc', texto: 'csc x' }], inicio: 'sec' },
        { id: 'g', etiqueta: 'x', color: 'c-h', min: -90, max: 360, paso: 5, inicio: 60, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: ondaCuatro(val.fn, val.g), estado: {} }),
      lectura: val => {
        const C = CUATRO[val.fn], x = rad(val.g), ok = Math.abs(C.den(x)) > 1e-9;
        return [dFn(val.fn, val.fn), `(${piG(val.g)}) ${ok ? `≈ ${fx(C.F(x))}` : 'no existe: asíntota'}`, SEP, `es ${C.base}`];
      },
      arrastres: [{ id: 'marca-x', etiqueta: 'marca de x sobre el eje', color: 'c-h',
        donde: val => { const g = G(ondaCuatro(val.fn, val.g)); return { x: g.X(rad(val.g)), y: g.Y(0) }; },
        mover: (pt, val) => ({ g: aGrados(G(ondaCuatro(val.fn, val.g)).xDe(pt.x)) }) }],
    },
    {
      id: 'suma-de-ondas', titulo: 'Dos ondas que se suman', pieza: 'trig-onda',
      consigna: 'Elige m y n. La naranja es sen mx + sen nx. La llave violeta marca cuándo las dos discontinuas vuelven a empezar juntas.',
      controles: [
        { id: 'm', etiqueta: 'm', min: 1, max: 6, paso: 1, inicio: 2, decimales: 0 },
        { id: 'n', etiqueta: 'n', min: 1, max: 6, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: val => ({ datos: ondaSuma(val.m, val.n), estado: {} }),
      lectura: val => [`sen ${val.m === 1 ? '' : val.m}x + sen ${val.n === 1 ? '' : val.n}x: `, TT, ` = ${piQ(2, mcd(val.m, val.n))}`],
    },
  ];
  const mismo = (g, v) => Object.keys(v).every(k => g[k] === v[k]);
  const control = (k, id) => laboratorio[k].controles.find(c => c.id === id);
  const valorCuatro = v => { const C = CUATRO[v.fn], x = rad(v.g); return Math.abs(C.den(x)) > 1e-9 ? C.F(x) : null; };
  const MAX_CUATRO = (() => {
    const c = control(1, 'g'), m = {};
    for (const fn of Object.keys(CUATRO)) { m[fn] = 0; for (let g = c.min; g <= c.max; g += c.paso) { const y = valorCuatro({ fn, g }); if (y !== null) m[fn] = Math.max(m[fn], Math.abs(y)); } }
    return m;
  })();
  const MAX_MCD = (() => { const c = control(2, 'm'); let k = 1; for (let m = c.min; m <= c.max; m++) for (let n = c.min; n <= c.max; n++) if (m !== n) k = Math.max(k, mcd(m, n)); return k; })();
  laboratorio[0].invitaciones = [
    { texto: 'Haz que la onda vaya justo de −1 a 3.',
      logrado: v => Math.abs(v.D - Math.abs(v.A) + 1) < 1e-9 && Math.abs(v.D + Math.abs(v.A) - 3) < 1e-9,
      bien: 'Línea media en 1 y amplitud 2: D sube todo; A decide el alto.' },
    { texto: 'Busca el periodo más largo que deja la mesa.',
      logrado: v => 2 * PI / v.B > 2 * PI / control(0, 'B').min - 1e-9,
      bien: 'Con B más chico, la onda es más ancha: la llave ocupa toda la ventana.' },
    { texto: 'Haz que la onda empiece bajando desde su línea media.',
      logrado: v => v.A < 0,
      bien: 'A negativa voltea la onda; la amplitud sigue siendo |A|.' },
    { texto: 'Guarda dos ondas con el mismo rango y distinto A.',
      logrado: (v, guardados) => guardados.some(g => mismo(g, v))
        && guardados.some(g => g.A !== v.A && Math.abs(g.D - Math.abs(g.A) - (v.D - Math.abs(v.A))) < 1e-9 && Math.abs(g.D + Math.abs(g.A) - (v.D + Math.abs(v.A))) < 1e-9),
      bien: 'A y −A dan el mismo rango: la altura no mira el signo.' },
  ];
  laboratorio[1].invitaciones = [
    { texto: 'Pon x justo sobre una asíntota de la función elegida.',
      logrado: v => valorCuatro(v) === null,
      bien: 'Ahí el denominador vale 0: la función no existe en ese x.' },
    { texto: 'Acércate a una asíntota hasta lograr el valor más grande posible.',
      logrado: v => valorCuatro(v) !== null && Math.abs(valorCuatro(v)) > MAX_CUATRO[v.fn] - 1e-9,
      bien: 'El valor ya sale de la ventana. Más cerca, crecería sin tope.' },
    { texto: 'Con secante o cosecante, busca un x donde valga justo 1 o −1.',
      logrado: v => (v.fn === 'sec' || v.fn === 'csc') && valorCuatro(v) !== null && Math.abs(Math.abs(valorCuatro(v)) - 1) < 1e-9,
      bien: 'Ahí está la punta de una copa: su base toca 1 o −1.' },
    { texto: 'Guarda tan y cot en un mismo x, y multiplica sus valores.',
      logrado: (v, guardados) => guardados.some(g => mismo(g, v)) && ['tan', 'cot'].includes(v.fn) && valorCuatro(v)
        && guardados.some(g => g.g === v.g && ['tan', 'cot'].includes(g.fn) && g.fn !== v.fn && Math.abs(valorCuatro(g) * valorCuatro(v) - 1) < 1e-9),
      bien: 'Multiplicadas dan 1: cada una es 1 entre la otra.' },
  ];
  laboratorio[2].invitaciones = [
    { texto: 'Consigue que la suma naranja se repita cada π.',
      logrado: v => Math.abs(2 * PI / mcd(v.m, v.n) - PI) < 1e-9,
      bien: 'Con m y n pares, las dos vuelven a empezar juntas en π.' },
    { texto: 'Con m distinto de n, busca el periodo común más corto.',
      logrado: v => v.m !== v.n && mcd(v.m, v.n) === MAX_MCD,
      bien: 'sen 3x y sen 6x coinciden cada 2π/3: el periodo de la más lenta.' },
    { texto: 'Haz que la naranja sea una sola onda, el doble de alta.',
      logrado: v => v.m === v.n,
      bien: 'Con m = n, la suma es 2 sen mx: misma onda, doble amplitud.' },
    { texto: 'Guarda dos pares distintos con el mismo periodo común, que no sea 2π.',
      logrado: (v, guardados) => guardados.some(g => mismo(g, v)) && mcd(v.m, v.n) > 1
        && guardados.some(g => mcd(g.m, g.n) === mcd(v.m, v.n) && !(g.m === v.m && g.n === v.n) && !(g.m === v.n && g.n === v.m)),
      bien: 'El periodo no depende de m y n solos, sino de lo que comparten.' },
  ];

  // La hélice y su sombra (laboratorio 3D, exploración libre). Periodo, vueltas y P los calcula
  // plantillas/circunferencia-trig/motor.js (helice), el mismo que usa la pieza trig-helice-3d.
  const heliceDe = v => MCT.helice({ A: v.A, B: v.B, g: v.x, hasta: 720 });
  const mesaHelice = {
    id: 'helice-sombra', titulo: 'La hélice y su sombra', pieza: 'trig-helice-3d',
    consigna: 'Gira la hélice: de frente es una circunferencia; de costado, la onda de la pared. Mueve A, B y la x de P.',
    controles: [
      { id: 'A', etiqueta: 'A', min: 0.5, max: 2, paso: 0.5, inicio: 1.5, decimales: 1 },
      { id: 'B', etiqueta: 'B', min: 0.5, max: 3, paso: 0.5, inicio: 1.5, decimales: 1 },
      { id: 'x', etiqueta: 'x de P', color: 'c-h', min: 0, max: 720, paso: 15, inicio: 120, unidad: '°', decimales: 0 },
    ],
    dibujo: v => ({ datos: { A: v.A, B: v.B, g: v.x }, estado: { piso: true } }),
    lectura: v => { const r = heliceDe(v); return [`${fx(r.vueltas)} ${fx(r.vueltas) === '1' ? 'vuelta' : 'vueltas'}; `, TT, ` = ${fx(r.T)}°; altura de P: ${fx(r.P.alto)}`]; },
    invitaciones: [
      { texto: 'Lleva a P a la cresta: lo más alto de la onda.',
        logrado: v => Math.abs(heliceDe(v).P.sen - 1) < 1e-9,
        bien: 'Arriba del todo en su vuelta: el seno vale 1 y la altura es A.',
        pista: 'Avanza P hasta que quede encima del eje.' },
      { texto: 'Haz que una vuelta de la hélice mida 180°.',
        logrado: v => Math.abs(heliceDe(v).T - 180) < 1e-9,
        bien: 'Una vuelta de P es un periodo: con B = 2, 360° entre 2.',
        pista: 'El periodo es 360° entre B.' },
      { texto: 'Pon a P donde sus dos sombras, pared y piso, miden lo mismo.',
        logrado: v => { const q = heliceDe(v).P; return Math.abs(q.sen - q.cos) < 1e-9; },
        bien: 'Seno igual a coseno: P va a 45° de su vuelta, en la diagonal.',
        pista: 'Con B = 1, busca x = 45°.' },
      { texto: 'Consigue la hélice más apretada que permite la mesa.',
        logrado: (v, gs, mesa) => v.B === mesa.controles.find(c => c.id === 'B').max,
        bien: 'Más vueltas en el mismo tramo: B grande, periodo corto.' },
      { texto: 'Guarda dos casos con la misma B y distinta A: compara los periodos.',
        logrado: (v, gs) => gs.some(p => gs.some(q => p.B === q.B && p.A !== q.A)),
        bien: 'A cambia el radio y la altura de la onda, no cuánto dura una vuelta.' },
    ],
  };

  // Cuatro lugares, una misma onda (Mesa 7, 22 dic 2026; laboratorio 3D, exploración libre): un muelle con marea, un foco en
  // la rueda de una bicicleta, un bloque en un resorte y una cuerda de guitarra. Las alturas y los tiempos los calcula
  // nucleo/ondas3d.js con el motor de la circunferencia trigonométrica (pieza trig-ondas-3d): la figura, la lectura y los
  // retos usan el mismo número.
  const o3 = v => O3.escena(v);
  const igual3 = (p, q) => ['caso', 'A', 'B', 'C', 'D'].every(k => p[k] === q[k]);
  const mesaOndas3d = {
    id: 'ondas-3d', titulo: 'Cuatro lugares, una misma onda', pieza: 'trig-ondas-3d',
    consigna: 'Cada lugar sigue y = A sen(Bx + C) + D. Cambia sus números y gira la escena. Los tiempos y tamaños no están a escala.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: [{ valor: 'marea', texto: 'Marea' }, { valor: 'rueda', texto: 'Rueda' }, { valor: 'resorte', texto: 'Resorte' }, { valor: 'cuerda', texto: 'Guitarra' }], inicio: 'marea' },
      { id: 'A', etiqueta: 'A', color: 'c-o', min: 0.5, max: 2, paso: 0.5, inicio: 1.5, decimales: 1 },
      { id: 'B', etiqueta: 'B', color: 'c-f', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
      { id: 'C', etiqueta: 'C', color: 'c-i', min: 0, max: 315, paso: 45, inicio: 0, unidad: '°', decimales: 0 },
      { id: 'D', etiqueta: 'D', color: 'c-d', min: 2.5, max: 4, paso: 0.5, inicio: 3, decimales: 1 },
      { id: 'x', etiqueta: 'x', min: 0, max: 360, paso: 15, inicio: 150, unidad: '°', decimales: 0, auto: { velocidad: 45, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: o3(v).datos, estado: {} }),
    // Una oración que nombra lo que sube y baja; el periodo en grados ya está rotulado en la figura (T).
    lectura: v => { const r = o3(v); return [`${r.sujeto} sube de ${fx(r.bajo)} a ${fx(r.alto)} ${r.unidad} ${r.periodo}.`]; },
    invitaciones: [
      { texto: 'En el muelle, logra que la marea baje hasta 0,5 m.',
        logrado: v => v.caso === 'marea' && Math.abs(o3(v).bajo - 0.5) < 1e-9,
        bien: 'El agua baja hasta 0,5 m. Compara ese número con D y con A.',
        pista: 'Baja la línea media D y agranda la amplitud A todo lo que puedas.' },
      { texto: 'Logra que la guitarra vibre 440 veces por segundo.',
        logrado: v => v.caso === 'cuerda' && Math.abs(1 / o3(v).real - 440) < 1e-6,
        bien: 'Con B = 4 caben cuatro ondas donde había una. Mira cuánto mide T ahora.',
        pista: 'Con B = 1 vibra 110 veces por segundo.' },
      { texto: 'Logra que el resorte esté en lo más alto cuando x = 0.',
        logrado: v => v.caso === 'resorte' && Math.abs(o3(v).inicio - o3(v).alto) < 1e-9,
        bien: 'Con C = 90°, la onda empieza en su cresta: sen 90° = 1.',
        pista: 'Mira el punto turquesa del papel: C decide su altura.' },
      { texto: 'En la rueda, pausa con el foco a la altura del eje. Puedes cambiar C.',
        logrado: v => v.caso === 'rueda' && Math.abs(o3(v).y - v.D) < 1e-9,
        bien: 'Ahí el seno vale 0 y la altura es D, la línea media.',
        pista: 'Mueve x paso a paso. Si el foco no llega, pon C en 0°.' },
      { texto: 'Guarda dos lugares distintos con los mismos A, B, C y D.',
        logrado: (v, gs) => gs.some(q => igual3(q, v)) && gs.some(q => q.caso !== v.caso && ['A', 'B', 'C', 'D'].every(k => q[k] === v[k])),
        bien: 'La onda del papel es idéntica: solo cambian la unidad y lo que dura.',
        pista: 'Guarda un caso, cambia solo el lugar y guarda otra vez.' },
    ],
  };

  // ---------- Figuras de los ejemplos (lector en frío, 1 dic) ----------
  // Las tarjetas sin dibujo no seguían a la rama (Circunferencia trigonométrica: 69 de 90 con figura). Cada figura muestra el
  // planteamiento: el objeto del enunciado, la función de base (sen x, cos x, tan x…) que ya dicen los datos, o el tramo de x
  // pedido; nunca la función transformada ni el valor que se pide (molde §3).
  const BASE = (fn, o = {}) => {
    const w = o.x || { min: 0, max: DOSPI, cada: 2 }, y = o.y || { min: -1.6, max: 1.6, paso: 1 };
    const asi = fn === 'tan' || fn === 'sec' ? [-PI / 2, PI / 2, 3 * PI / 2, 5 * PI / 2] : fn === 'cot' || fn === 'csc' ? [0, PI, DOSPI, 3 * PI] : null;
    const a = o.desde !== undefined ? o.desde : w.min, b = o.hasta !== undefined ? o.hasta : w.max;
    const puntos = asi ? ramas(FNS[fn], a, b, asi.filter(v => v >= a - 1e-9 && v <= b + 1e-9)) : muestra(FNS[fn], a, b);
    return fig(Object.assign({ x: w, y, curvas: [{ puntos, color: COL[fn], discontinua: true, rotulo: `${fn} x`, lado: o.lado || 'ne', en: o.en }],
      asintotas: asi && !o.sinAsintotas ? asi.filter(v => v >= w.min && v <= w.max && v >= a - 1e-9 && v <= b + 1e-9).map(v => ({ x: v })) : undefined,
      alt: o.alt || `La gráfica de base, ${fn} x, discontinua${o.extra ? '; ' + o.extra : ''}` }, o.mas || {}));
  };
  // El tramo pedido, sin la curva: con ella se leería la respuesta en la cuadrícula.
  const TRAMO = (fn, a, b, alt) => fig(ONDA({ franjas: [{ de: a, a: b, color: 'h' }], marcas: [{ x: a, color: 'h' }, { x: b, color: 'h' }], alt }));
  const RUEDA = (ang, alt, extra = {}) => fig(ONDA({ objeto: Object.assign({ tipo: 'rueda', r: 1, cy: 0, ang }, extra), alt }));
  const PL4 = { x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -3, max: 3, paso: 1 } };
  const PL5 = { x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -4, max: 4, paso: 1 } };
  const LAMP = (ang, alt) => fig(Object.assign({}, PL4, { objeto: { tipo: 'lampara', ang }, alt }));
  const PAN = (ang, alt) => fig({ x: { min: -PI / 2, max: PI / 2, cada: 4 }, y: { min: -1, max: 4, paso: 1 }, objeto: { tipo: 'pan', ang }, alt });
  const Y2 = (lo, hi) => ({ min: lo, max: hi, paso: hi - lo > 12 ? 2 : 1 });
  const FIGURAS = {
    1: { 2: RUEDA(0, 'Rueda de radio 1 con la canastilla a la derecha, al empezar'), 3: RUEDA(0, 'Rueda de radio 1 con la canastilla a la derecha'),
      4: RUEDA(30, 'Rueda de radio 1 con la canastilla girada π/6', { tramo: [0, 30] }), 5: RUEDA(0, 'Rueda de radio 1 con la canastilla a la derecha, a la altura del eje'),
      6: RUEDA(0, 'Rueda de radio 1 con la canastilla en su punto de partida'), 7: RUEDA(0, 'Rueda de radio 1 con la canastilla en el punto más a la derecha'),
      8: RUEDA(60, 'Rueda de radio 1 con la canastilla girada π/3', { tramo: [0, 60] }), 12: RUEDA(0, 'Rueda de radio 1: la canastilla nunca se aparta del eje más que el radio'),
      13: fig(ONDA({ x: { min: 0, max: 4 * PI, cada: 2 }, curvas: [grafica('sen', 0, DOSPI, { rotulo: 'sen x', en: [PI / 2, 1], lado: 'n' }), grafica('cos', 0, DOSPI, { discontinua: true, rotulo: 'cos x', en: [DOSPI, 1], lado: 'n' })],
        alt: 'Gráficas de sen x y cos x solo en la primera vuelta, de 0 a 2π, en un eje que llega a 4π' })),
      14: RUEDA(90, 'Rueda de radio 1 con la canastilla arriba del todo y el recorrido de π/2 a 3π/2 marcado por la izquierda', { tramo: [90, 270] }),
      15: RUEDA(0, 'Rueda de radio 1 con la canastilla a la derecha, en su punto de partida') },
    2: { 1: BASE('sen', { y: Y2(-6, 6), en: [PI / 2, 1], lado: 'n' }), 2: BASE('cos', { y: Y2(-1, 6), en: [0, 1], lado: 'ne' }), 3: BASE('sen', { y: Y2(-6, 6), en: [PI / 2, 1], lado: 'n' }),
      4: BASE('cos', { y: Y2(-6, 6), en: [0, 1], lado: 'ne' }), 6: BASE('cos', { y: Y2(-6, 6), en: [0, 1], lado: 'ne' }), 7: BASE('sen', { y: Y2(-8, 2), en: [PI / 2, 1], lado: 'n' }),
      8: fig({ x: { min: 0, max: DOSPI, cada: 2 }, y: Y2(-2, 6), rectas: [{ y: 5, rotulo: 'máximo: 5', lado: 'no' }, { y: -1, rotulo: 'mínimo: −1', lado: 'no' }], alt: 'Las rectas del máximo, 5, y del mínimo, −1, de la onda' }),
      9: BASE('cos', { y: Y2(-4, 4), en: [0, 1], lado: 'ne' }), 10: BASE('sen', { y: Y2(-10, 14), en: [PI / 2, 1], lado: 'n' }), 11: BASE('sen', { y: Y2(-8, 8), en: [PI / 2, 1], lado: 'n' }),
      12: fig({ x: { min: 0, max: DOSPI, cada: 2 }, y: { min: 0, max: 24, paso: 4, sinNumeros: true }, objeto: { tipo: 'rueda', r: 7, cy: 9, ang: 270, suelo: 0 }, alt: 'Rueda de la fortuna con la canastilla abajo del todo, junto a un plano vacío, sin números en el eje vertical' }),
      13: fig({ x: { min: 0, max: DOSPI, cada: 2 }, y: Y2(-4, 8), rectas: [{ y: 7, rotulo: 'máximo: 7', lado: 'no' }, { y: -3, rotulo: 'mínimo: −3', lado: 'no' }], alt: 'Las rectas del máximo, 7, y del mínimo, −3, de la onda' }),
      14: BASE('sen', { y: Y2(-14, 14), en: [PI / 2, 1], lado: 'n' }), 15: BASE('sen', { y: Y2(-5, 6), en: [PI / 2, 1], lado: 'n' }) },
    3: Object.fromEntries([1, 2, 3, 4, 6, 7, 9, 10, 11, 12, 14, 15].map(k => [k, fig(ONDA({ curvas: [grafica('sen', 0, DOSPI, { discontinua: true, rotulo: 'sen x', en: [PI / 2, 1], lado: 'n' })],
      periodos: [{ de: 0, a: DOSPI, y: -1.35, color: 'f', rotulo: '2π' }], alt: 'La onda de base, sen x, con su periodo de 2π marcado por la llave violeta' }))])),
    4: { 1: LAMP(30, 'Lámpara frente a una pared a 1 m, girada un poco hacia arriba'), 2: LAMP(30, 'Lámpara de dos haces frente a una pared a 1 m'),
      3: LAMP(0, 'Lámpara con un haz de frente a la pared, giro 0'), 4: LAMP(-30, 'Lámpara frente a la pared, girada un poco hacia abajo'),
      6: BASE('tan', Object.assign({ en: [1.1, Math.tan(1.1)], lado: 'e' }, PL4)), 7: BASE('tan', Object.assign({ en: [1.1, Math.tan(1.1)], lado: 'e' }, PL4)),
      8: BASE('tan', Object.assign({ en: [1.1, Math.tan(1.1)], lado: 'e' }, PL4)), 9: BASE('tan', Object.assign({ desde: -PI / 2, hasta: PI / 2, en: [1.1, Math.tan(1.1)], lado: 'e' }, PL4)),
      10: BASE('tan', Object.assign({ en: [1.1, Math.tan(1.1)], lado: 'e' }, PL4)), 11: BASE('tan', Object.assign({ desde: -PI / 2, hasta: PI / 2, en: [1.1, Math.tan(1.1)], lado: 'e' }, PL4)),
      12: BASE('cot', Object.assign({ desde: 0, hasta: PI, en: [0.5, FNS.cot(0.5)], lado: 'e' }, PL4)), 13: BASE('tan', Object.assign({ en: [1.1, Math.tan(1.1)], lado: 'e' }, PL4)),
      14: LAMP(0, 'Lámpara a 1 m de la pared, con giro 0: un haz da de frente a la pared, a la altura de la lámpara'),
      15: BASE('tan', Object.assign({ desde: -PI / 2, hasta: PI / 2, en: [1.1, Math.tan(1.1)], lado: 'e' }, PL4)) },
    5: { 1: PAN(60, 'Pan largo cortado con una inclinación de π/3 respecto de la vertical'), 3: PAN(45, 'Pan largo cortado en diagonal'),
      4: BASE('sen', Object.assign({ en: [PI / 2, 1], lado: 'n' }, PL5)), 6: BASE('sec', Object.assign({ en: [0.9, 1 / Math.cos(0.9)], lado: 'e' }, PL5)),
      7: BASE('csc', Object.assign({ en: [PI / 2, 1], lado: 'n' }, PL5)), 9: BASE('cos', Object.assign({ en: [0, 1], lado: 'ne' }, PL5)),
      10: BASE('sen', Object.assign({ en: [PI / 2, 1], lado: 'n' }, PL5)), 11: BASE('cos', Object.assign({ en: [0, 1], lado: 'ne' }, PL5)),
      12: BASE('csc', Object.assign({ en: [PI / 2, 1], lado: 'n' }, PL5)), 13: BASE('sen', Object.assign({ en: [PI / 2, 1], lado: 'n' }, PL5)),
    },
    6: { 1: RUEDA(60, 'Rueda de radio 1 con el tramo de 0 a π/3 marcado', { tramo: [0, 60] }), 2: RUEDA(150, 'Rueda de radio 1 con el tramo de π/3 a 5π/6 marcado', { tramo: [60, 150] }),
      3: TRAMO('cos', PI / 2, PI, 'El plano con el tramo de x de π/2 a π marcado'),
      4: RUEDA(360, 'Rueda de radio 1 con el tramo de π a 2π marcado', { tramo: [180, 360] }),
      6: TRAMO('sen', PI / 6, PI / 2, 'El plano con el tramo de x de π/6 a π/2 marcado'),
      7: TRAMO('cos', 0, PI / 3, 'El plano con el tramo de x de 0 a π/3 marcado'),
      8: TRAMO('cos', 0, PI / 2, 'El plano con el tramo abierto de x, de 0 a π/2, marcado'),
      11: TRAMO('cos', PI / 4, 5 * PI / 4, 'El plano con el tramo de x de π/4 a 5π/4 marcado'),
      14: RUEDA(210, 'Rueda con el tramo de π/6 a 7π/6 marcado', { tramo: [30, 210] }),
      15: TRAMO('cos', 0, PI / 2, 'El plano con el tramo de x de 0 a π/2 marcado') },
  };
  [EJEMPLOS_1, EJEMPLOS_2, EJEMPLOS_3, EJEMPLOS_4, EJEMPLOS_5, EJEMPLOS_6].forEach((L, i) => {
    for (const [k, f] of Object.entries(FIGURAS[i + 1] || {})) if (!L[k - 1].figura) L[k - 1].figura = f;
  });

  return {
    unidad: 'trigonometria.funciones-trigonometricas',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    // Tabla de letras (propuesta §5): una letra, un significado en toda la unidad.
    letras: { x: 'la entrada: un número real, el giro en radianes', y: 'la salida: el valor de la función', P: 'la canastilla o el punto que gira',
      A: 'el número que multiplica a la función', B: 'el número que multiplica a x', C: 'el número que se suma a Bx dentro de la función',
      D: 'el número que se suma al final: la altura de la línea media', T: 'el periodo', f: 'la frecuencia', k: 'un número entero',
      u: 'un valor de sen x o de cos x que se acota', a: 'el borde de inicio de un tramo', b: 'el borde final de un tramo', t: 'el tiempo, en segundos', h: 'la altura de una canastilla, en metros' },
    requiere: ['/nucleo/kit/piezas/trig-onda.js', '/nucleo/kit/piezas/trig-fn.js', '/plantillas/circunferencia-trig/motor.js', '/nucleo/kit/piezas/trig-helice-3d.js', '/nucleo/ondas3d.js', '/nucleo/kit/piezas/trig-ondas-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-noria.js', '/app/sala/holo-ronda.js', '/contenido/escenas/trigonometria/funciones-trigonometricas.js'],
    // Laboratorio (docs/teoria.md §4b), sin preguntas: «onda-completa» junta A (también negativa), B fraccionaria y D;
    // «cuatro-funciones» acerca x a las asíntotas de 5° en 5°; «suma-de-ondas» prueba el periodo común con cualquier m
    // y n; «helice-sombra» muestra la onda como la sombra de una hélice; «ondas-3d» da un lugar real a A, B, C y D.
    glosario: [
      { termino: 'función trigonométrica', formas: ['función trigonométrica', 'funciones trigonométricas'],
        def: 'Regla que a cada número real x le asigna un solo valor: su seno, coseno, tangente u otra razón.',
        simple: 'Una regla que a cada giro le da un solo número.',
        ejemplos: ['y = sen x: a cada giro le toca la altura del punto que gira.', 'y = cos x: a x = 0 le toca 1.', 'Dos giros distintos pueden dar el mismo valor: sen(π/6) y sen(5π/6).'],
        ver: ['gráfica', 'rango'] },
      { termino: 'gráfica', formas: ['gráfica', 'gráficas'],
        def: 'Dibujo de todos los puntos (x; y) que cumplen una regla: x a lo ancho, y a lo alto.',
        simple: 'El dibujo que anota, para cada entrada, su salida a lo alto.',
        ejemplos: ['La gráfica de sen x pasa por (π/2; 1).', 'La gráfica de cos x empieza en (0; 1).', 'La gráfica de una rueda que gira anota la altura de su canastilla.'],
        ver: ['función trigonométrica'] },
      { termino: 'rango', formas: ['rango', 'rangos'],
        def: 'Todos los valores que toma y cuando x recorre los valores permitidos.',
        simple: 'Las salidas que de verdad aparecen.',
        ejemplos: ['El rango de sen x es [−1; 1].', 'El de cos x + 3 es [2; 4].', 'El de tan x son todos los números reales.'],
        ver: ['función trigonométrica'] },
      { termino: 'línea media', formas: ['línea media', 'líneas medias'],
        def: 'Recta y = D alrededor de la cual sube y baja la onda A sen x + D.',
        simple: 'La altura del centro de la onda, a mitad de camino.',
        ejemplos: ['La línea media de y = 2 sen x + 5 es y = 5.', 'En una rueda de la fortuna, está a la altura del eje.', 'La de y = 3 cos x es el eje x, y = 0.'],
        ver: ['valle'] },
      { termino: 'valle', formas: ['valle', 'valles'],
        def: 'El punto más bajo de una onda, a |A| debajo de su línea media.',
        simple: 'El fondo de la onda, donde deja de bajar.',
        ejemplos: ['El valle de sen x está en x = 3π/2, con y = −1.', 'El de cos x está en x = π.', 'El de 2 sen x + 5 está en y = 3.'],
        ver: ['línea media'] },
      { termino: 'periodo', simbolo: 'T', formas: ['periodo', 'periodos'],
        def: 'El menor avance de x después del cual la gráfica vuelve a repetirse igual.',
        simple: 'Cada cuánto vuelve a empezar igual la onda.',
        ejemplos: ['sen x y cos x se repiten cada 2π.', 'tan x se repite cada π.', 'sen 3x se repite cada 2π/3.'],
        ver: ['frecuencia'] },
      { termino: 'frecuencia', simbolo: 'f', formas: ['frecuencia', 'frecuencias'],
        def: 'Cuántas ondas completas caben en cada unidad de x (o de tiempo): es 1 entre el periodo.',
        simple: 'Cuántas ondas caben en cada unidad.',
        ejemplos: ['Si T = π, la frecuencia es 1/π.', 'La corriente del Perú hace 60 ondas por segundo.', 'A más frecuencia, menos periodo.'],
        ver: ['periodo'] },
      { termino: 'marea', formas: ['marea', 'mareas'],
        def: 'Subida y bajada del nivel del mar que se repite cada día, sobre todo por la atracción de la Luna.',
        simple: 'El mar que sube y baja solo en la orilla.',
        ejemplos: ['En muchas costas, la marea sube dos veces al día.', 'Con marea baja, la lancha queda más abajo del muelle.', 'Los puertos publican tablas con la hora de cada marea.'],
        ver: ['línea media', 'periodo'] },
      { termino: 'piñón', formas: ['piñón', 'piñones'],
        def: 'Rueda dentada chica de la rueda trasera de una bicicleta; la cadena la une con el plato de los pedales.',
        simple: 'La rueda con dientes que mueve la rueda de atrás.',
        ejemplos: ['Un piñón de 16 dientes con un plato de 48 da 3 vueltas por pedalada.', 'Con un piñón más chico, la rueda gira más rápido.', 'Las bicicletas con cambios tienen varios piñones.'],
        ver: ['periodo'] },
      { termino: 'asíntota', formas: ['asíntota', 'asíntotas'],
        def: 'Recta vertical donde la función no existe y a la que la gráfica se acerca sin tocarla.',
        simple: 'La raya donde la curva se escapa sin llegar.',
        ejemplos: ['tan x tiene una en x = π/2.', 'cot x tiene una en x = 0.', 'sec x tiene una en x = 3π/2.'],
        ver: ['haz de luz'] },
      { termino: 'haz de luz', formas: ['haz de luz', 'haz', 'haces'],
        def: 'Chorro de luz angosto que sale de una lámpara en una dirección.',
        simple: 'El chorro de luz que sale de una lámpara.',
        ejemplos: ['El haz de una linterna deja una mancha en la pared.', 'Si el haz va paralelo a la pared, no hay mancha.', 'La lámpara del juego tiene dos haces opuestos.'],
        ver: ['asíntota'] },
      { termino: 'franja', formas: ['franja', 'franjas'],
        def: 'Banda horizontal del plano entre dos valores de y.',
        simple: 'Una banda entre dos alturas.',
        ejemplos: ['La franja de −1 a 1 queda vacía en sec x.', 'sen x vive en la franja de −1 a 1.', 'En el juego del tramo, la franja violeta marca las alturas.'],
        ver: ['asíntota'] },
      { termino: 'inclinación', formas: ['inclinación', 'inclinaciones'],
        def: 'Ángulo que forma una línea o un corte con la vertical o con la horizontal.',
        simple: 'Qué tan torcido está un corte.',
        ejemplos: ['Un corte recto tiene inclinación 0.', 'Con inclinación π/3 desde la vertical, el corte mide el doble.', 'Una carretera de montaña tiene poca inclinación.'],
        ver: ['franja'] },
      { termino: 'rodaja', formas: ['rodaja', 'rodajas'],
        def: 'Pedazo delgado que se corta de un pan, una fruta o una verdura alargada.',
        simple: 'Un pedazo delgado cortado de algo alargado.',
        ejemplos: ['Una rodaja de pan cortada recto es redonda.', 'Cortada en diagonal, la rodaja sale más larga.', 'Las rodajas de zanahoria en diagonal se usan en los salteados.'],
        ver: ['inclinación'] },
      { termino: 'tramo', formas: ['tramo', 'tramos'],
        def: 'Parte de los valores de x entre un borde de inicio y uno final.',
        simple: 'Un pedazo del recorrido, de un punto a otro.',
        ejemplos: ['El tramo de π/6 a 2π/3 contiene a π/2.', 'En el tramo de 0 a π/2, el seno crece.', 'Un sensor que mide de 9 a 13 horas mira un tramo del día.'],
        ver: ['intervalo cerrado'] },
      { termino: 'intervalo cerrado', formas: ['intervalo cerrado', 'intervalos cerrados'],
        def: 'Todos los números entre a y b, con a y b incluidos. Se escribe [a; b].',
        simple: 'Los números entre dos, contando a esos dos.',
        ejemplos: ['[0; 1] tiene a 0, a 0,5 y a 1.', 'El rango de sen x es [−1; 1].', 'En ⟨0; 1⟩, sin corchetes, no entran 0 ni 1.'],
        ver: ['tramo'] },
      { termino: 'helada', formas: ['helada', 'heladas'],
        def: 'Bajada de la temperatura del aire a 0 °C o menos, que congela el agua de las plantas.',
        simple: 'Cuando la madrugada baja de cero grados.',
        ejemplos: ['En el altiplano, las heladas son frecuentes de mayo a agosto.', 'Una helada puede quemar las hojas de la papa.', 'Las heladas caen de madrugada.'],
        ver: ['tramo'] },
    ],
    laboratorio: [mesaOndas3d, mesaHelice, ...laboratorio],
    historia: {
      texto: 'En 1748, Euler publicó la Introductio in analysin infinitorum, que puso a las funciones en el centro del análisis. Seno y coseno dejaron de ser solo valores de una tabla para resolver triángulos: pasaron a ser funciones que cambian sin fin mientras el ángulo gira, con preguntas nuevas sobre su altura, su repetición y su desplazamiento.',
      pregunta: '¿Qué cambia si piensas el seno como algo que se mueve?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Leonhard Euler», MacTutor, University of St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Euler/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov). Las ideas sin mesa propia aportan su juego.
    laboratorioIdeas: {
      'ondas-3d': ['amplitud-periodo', 'altura-desenrollada', 'periodo-general'],
      'helice-sombra': ['altura-desenrollada', 'periodo-general'],
      'onda-completa': ['amplitud-periodo', 'periodo-general'],
      'cuatro-funciones': ['tangente-ramas', 'secante-copas'],
      'suma-de-ondas': ['periodo-general'],
    },
    ideas: [senCos, amplitud, periodo, tangente, secante, rangoTramo],
  };
});
