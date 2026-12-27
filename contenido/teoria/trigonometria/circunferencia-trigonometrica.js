/*
 * Teoría de «Circunferencia trigonométrica» (trigonometria.circunferencia-trigonometrica), para 5.º de secundaria y
 * preuniversitario. Fuente del contenido: la propuesta docs/etapa10/propuesta-trigonometria.md (Etapa 10, 1 dic; Gerson
 * delegó el criterio: sus decisiones están en la sección 9). Compañera: Mara (coneja), cercana y rigurosa: cada línea es
 * un número con signo; su largo, ese número sin el signo.
 *
 * Seis ideas: `arcos-reales` (cada número real es un arco desde A), `lineas-seno-coseno` (P = (cos θ, sen θ), con signo),
 * `lineas-tangente-cotangente` (los cortes de OP con x = 1 y con y = 1), `lineas-secante-cosecante` (los cortes de la
 * recta que toca la C.T. en P con los ejes), `variacion-cuadrantes` (cómo varía cada línea y entre qué valores queda) y
 * `areas-ct` (las áreas se miden con largos). Objeto de cada primera pantalla (pieza trig-ct, dibujos de prueba): un
 * carrete de hilo, el pedal de una bicicleta, una lámpara frente a una pared, una pileta en el cruce de dos calles, un
 * aerogenerador y una ventana redonda.
 *
 * REGLA DE COLORES DE LA UNIDAD (propuesta §6, decisión 4; molde §5b, «un color fijo por magnitud»):
 *   - carmín (h): el arco θ y el número real t, con su arco desde A;
 *   - naranja (o): lo que se mide en vertical: sen θ (ordenada de P), tan θ (ordenada de T) y csc θ (ordenada de N);
 *   - turquesa (i): lo que se mide en horizontal: cos θ (abscisa de P), cot θ (abscisa de Q) y sec θ (abscisa de M);
 *   - violeta (f): el área que se pide en la idea 6 y su resultado;
 *   - tinta: ejes, la C.T., los objetos, las rectas auxiliares, el signo, el cuadrante y el valor de una razón en una
 *     respuesta (en negrita).
 *   Verde: no se usa. En cada dibujo de las ideas 2 a 4 van una vertical y una horizontal: nunca dos del mismo color.
 *   Lo comprueba circunferencia-trigonometrica.test.js en las figuras y los textos.
 * Letras (propuesta §5, campo `letras`): θ el arco o ángulo; t un número real (el largo de un arco); O el centro; A, B,
 * A′, B′ los cortes con los ejes; P el extremo del arco; x e y sus coordenadas; T y Q los cortes de OP con x = 1 y con
 * y = 1; M y N los cortes de la recta que toca la C.T. en P con los ejes; n un número entero de vueltas. Fuera: S, C, R
 * (en «Ángulo trigonométrico» son números de grados y radianes) y r (aquí el radio es 1).
 * Lo que no entra: las gráficas y el periodo (Funciones trigonométricas), sen² + cos² = 1 (Identidades), a sen x + b cos x.
 * Errores: TR3, TR10, TR11, TR12 y TR13 de docs/investigacion/trigonometria-ideas-erroneas.md (con la actualización del
 * 1 dic); REC-INVERSA (Gür 2009, parcial) y TRPN-TAN-CERO de la rama; los TRCT-* son hipótesis de aula (propuesta,
 * decisión 9). Las figuras de los puntos A, B, A′ y B′ obligan a nombrar las alternativas por su valor, nunca por su letra.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: cada número real es un arco desde A, y sus seis razones son tramos con signo de una misma figura.
 *   Persona y condiciones: postulante de 5.º o de academia, celular de 360 px de gama baja, con o sin conexión.
 *   Resultado observable: ubica un número real, compara razones con signo, acota una expresión por cuadrante y calcula
 *     áreas con largos.
 *   Orden de atención: 1.º el punto P del arco · 2.º la línea en estudio · acción: girar el objeto · fondo: el objeto.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿por qué cos 170° es menor que cos 100° si su línea es más larga, y por qué un área nunca es
 *     negativa aunque el seno lo sea?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de la circunferencia (plantillas/circunferencia-trig/motor.js) calcula la mesa «La noria» (Mesa 2.0).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/trig-ct.js'), require('../../../plantillas/circunferencia-trig/motor.js'))
    : fabrica(root.Kit, root.Kit.piezas['trig-ct'], root.MotorCircTrig);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, TCT, MC) {
  'use strict';
  const ROM = ['', 'I', 'II', 'III', 'IV'];

  // ======================= Ayudas de la unidad rehecha (Etapa 10) =======================
  const SEP = '   ·   ';
  const PZ = 'trig-ct';
  const TC = () => Kit.piezas[PZ] || TCT;
  // Colores de la unidad (cabecera).
  const dH = t => ({ v: 'c-h', t }), dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t });
  const neg = t => ({ negrita: [t] });
  const TH = dH('θ'), TT = dH('t');
  const PI = Math.PI, DOSPI = 2 * Math.PI;
  const gradDe = t => t * 180 / PI;
  const fx = (x, d = 2) => Kit.formatear(x, d);
  // Un número con signo como se escribe: «−5», «7,5».
  const nm = x => fx(x, 2);
  // El cuadrante de un número real (0 si cae sobre un eje).
  const cuadReal = t => { const m = ((t % DOSPI) + DOSPI) % DOSPI, e = m / (PI / 2); return Math.abs(e - Math.round(e)) < 1e-9 ? 0 : Math.floor(e) + 1; };
  function azarCT(sem) {
    let q = (sem * 2654435761 + 98765) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Opciones de «Ahora tú»: la correcta y los distractores sin repetir texto (la app las baraja).
  function opcionesCT(correcta, distractores) {
    const vistos = new Set([correcta]), ops = [{ id: 'c', texto: correcta, correcta: true }];
    for (const d of distractores) {
      if (!d || vistos.has(d.texto)) continue;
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
    for (let i = 0; i < 120; i++) {
      const c = caso(azarCT(sem * 7 + 17 + i * 7919));
      if (c && c.opciones.length >= 4 && !previos.has(firma(c.pregunta)) && !deRes.has(firma(c.pregunta))) return c;
    }
    throw new Error(`${caso.name}: no salió un caso distinto de los ejemplos`);
  }

  // Los cortes de la C.T. con los ejes. Sus rótulos van por fuera de la circunferencia.
  const PUNTOS_EJES = [
    { x: 1, y: 0, rotulo: 'A', lado: 'se' }, { x: 0, y: 1, rotulo: 'B', lado: 'ne' },
    { x: -1, y: 0, rotulo: 'A′', lado: 'so' }, { x: 0, y: -1, rotulo: 'B′', lado: 'se' },
  ];
  // La figura base: la C.T. de radio 1, sus cortes con los ejes y lo que se pida (objeto, arcos, puntos…).
  function ct(o = {}) {
    const d = {
      ventana: o.ventana || { x: [-1.45, 1.45], y: [-1.45, 1.45] },
      circulos: [{ r: 1 }].concat(o.circulos || []),
      arcos: o.arcos || [], rayos: o.rayos || [], segmentos: o.segmentos || [], rectas: o.rectas || [],
      puntos: (o.sinEjes ? [] : PUNTOS_EJES.filter(p => !(o.quitar || []).includes(p.rotulo))).concat(o.puntos || []),
      rotulos: o.rotulos || [],
    };
    if (o.objeto) d.objeto = o.objeto;
    if (o.poligonos) d.poligonos = o.poligonos;
    if (o.alt) d.alt = o.alt;
    return d;
  }
  const ladoDe = (x, y) => (y >= 0 ? (x >= 0 ? 'ne' : 'no') : (x >= 0 ? 'se' : 'so'));
  // El arco de un número real t desde A, sobre la circunferencia (el hilo sobre el carrete). Más de una vuelta: espiral.
  const arcoReal = (t, extra = {}) => Object.assign({ de: 0, a: gradDe(t), r: 1, espiral: Math.abs(t) > DOSPI ? 5 : 0, color: 'h' }, extra);
  const puntoReal = (t, rot = 'P', extra = {}) => Object.assign({ x: Math.cos(t), y: Math.sin(t), rotulo: rot, lado: ladoDe(Math.cos(t), Math.sin(t)), color: 'h' }, extra);

  // ---------- Idea 1: cada número real es un arco ----------
  // Cambia: el largo t del hilo, de −3 a 3. · Permanece: el carrete de radio 1, el origen de arcos A y las marcas 1, 2, 3.
  // Progresa: el arco carmín que se enrolla desde A. · Se reserva: t = 4, fuera del control y sin marca (la predicción).
  // Debe verse: que t es un largo de borde (en radios), no grados, y que su signo da el sentido.
  // Marcas del borde solo hasta 3 (el alcance del control): la marca 4 caía en el III y daba la predicción (propuesta §0.7).
  const MARCAS = [1, 2, 3, -1, -2, -3].map(k => ({ x: 0.78 * Math.cos(k) + (Math.abs(k) === 3 ? 0.06 : 0), y: 0.78 * Math.sin(k) + (k === 3 ? 0.1 : k === -3 ? -0.1 : 0), texto: k < 0 ? `−${-k}` : `${k}` }));
  const carrete = (t, o = {}) => ct({
    objeto: { tipo: 'carrete' },
    arcos: t ? [arcoReal(t)] : [],
    puntos: t ? [puntoReal(t)] : [],
    rotulos: o.marcas === false ? (o.rotulos || []) : MARCAS.concat(o.rotulos || []),
    alt: o.alt || (t ? `Carrete de hilo de radio 1 cm: el hilo se enrolla desde A un largo de ${fx(t)} cm, en sentido ${t > 0 ? 'antihorario' : 'horario'}, y termina en P` : 'Carrete de hilo de radio 1 cm con los puntos A, B, A′ y B′ y marcas cada 1 cm de borde'),
  });
  const ENTRE = { 1: ['0', 'π/2'], 2: ['π/2', 'π'], 3: ['π', '3π/2'], 4: ['3π/2', '2π'] };
  const ENTRE_NEG = { 4: ['−π/2', '0'], 3: ['−π', '−π/2'], 2: ['−3π/2', '−π'], 1: ['−2π', '−3π/2'] };
  function lecturaReal(t) {
    if (!t) return ['Con ', TT, ' = 0 no hay hilo enrollado: P está en A.'];
    const q = cuadReal(t), [a, b] = (t > 0 ? ENTRE : ENTRE_NEG)[q];
    return [TT, ` = ${nm(t)} está entre ${a} y ${b}: cuadrante ${ROM[q]}`];
  }
  // Datos de la idea 1 (herramientas, no el paso hecho).
  const D1 = {
    pi: 'π ≈ 3,14; una vuelta del borde mide 2π ≈ 6,28.',
    cuad: 'Cuadrantes: I, de 0 a π/2; II, hasta π; III, hasta 3π/2; IV, hasta 2π.',
    signo: 'Un arco positivo va en sentido antihorario desde A; uno negativo, en sentido horario.',
    vueltas: 'Dos arcos que se diferencian en vueltas completas de 2π terminan en el mismo punto.',
    radio: 'En la circunferencia trigonométrica el radio mide 1: un arco de largo t mide t radianes.',
    puntos: 'A(1, 0), B(0, 1), A′(−1, 0) y B′(0, −1).',
  };
  // Un número con π como se escribe: «7π/6», «−5π/4», «π», «−π/2».
  const piTxt = (k, d) => {
    const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)), m = g(k, d) || 1; k /= m; d /= m;
    if (k === 0) return '0';
    const s = k < 0 ? '−' : '', a = Math.abs(k);
    return `${s}${a === 1 ? '' : a}π${d === 1 ? '' : '/' + d}`;
  };

  // Ejemplos resueltos de la idea 1 (cuentas rehechas aparte, scratchpad e10/trigonometria/cuentas-ejemplos.js: el
  // cuadrante de cada t con Math, el resto de las vueltas y el punto final de cada arco con π de verdad).
  const conCT = o => ({ pieza: PZ, datos: ct(o), estado: {} });
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Un cuarto de vuelta', enunciado: 'En la circunferencia trigonométrica, ¿cuánto mide el arco que va de A hasta B en sentido antihorario?',
      datos: [D1.radio, 'La vuelta entera del borde mide 2π.'],
      figura: conCT({ arcos: [{ de: 0, a: 90, r: 1, espiral: 0, color: 'h', rotulo: '?' }], alt: 'Circunferencia trigonométrica con el arco de A hasta B marcado con un signo de pregunta' }),
      solucion: [{ texto: 'De A hasta B hay un cuarto de vuelta, así que el arco mide la cuarta parte de 2π:', ecuacion: ['2π ÷ 4 = ', dH('π/2'), ' ≈ 1,57'] }],
      respuesta: [dH('π/2'), ' ≈ 1,57'] },
    { nivel: 1, titulo: 'El número 2', enunciado: 'El número real t = 2 se ubica como un arco desde A. ¿En qué cuadrante termina?',
      datos: [D1.pi, D1.cuad], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: '2 pasa de π/2 ≈ 1,57 y no llega a π ≈ 3,14:', ecuacion: ['1,57 < ', TT, ' = 2 < 3,14'] }],
      respuesta: ['Cuadrante ', neg('II')] },
    { nivel: 1, titulo: 'Un arco negativo', enunciado: 'El número real t = −1 se ubica como un arco desde A. ¿En qué cuadrante termina?',
      datos: [D1.signo, D1.pi], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'Es negativo: va en sentido horario, hacia abajo. Un cuarto de vuelta hacia abajo mide π/2 ≈ 1,57, y 1 es menos:', ecuacion: ['−1,57 < ', TT, ' = −1 < 0'] }],
      respuesta: ['Cuadrante ', neg('IV')] },
    { nivel: 1, titulo: 'El arco de largo π', enunciado: 'Desde A se enrolla un arco de largo π en sentido antihorario. ¿En qué punto termina?',
      datos: [D1.pi, D1.puntos], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'π es media vuelta, porque la vuelta entera mide 2π. Media vuelta desde A llega al punto opuesto, A′.' }],
      respuesta: ['En ', neg('A′(−1, 0)')] },
    { nivel: 1, titulo: 'Tres cuartos al revés', enunciado: 'Desde A se enrolla el arco t = −3π/2. ¿En qué punto termina?',
      datos: [D1.signo, D1.puntos], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: '3π/2 son tres cuartos de vuelta. En sentido horario, desde A se pasa por B′ y por A′ y se llega a B.' }],
      respuesta: ['En ', neg('B(0, 1)')] },
    { nivel: 2, titulo: 'El número 5', enunciado: 'El número real t = 5 se ubica como un arco desde A. ¿En qué cuadrante termina?',
      datos: [D1.pi, D1.cuad], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'Tres cuartos de vuelta miden 3π/2 ≈ 4,71. 5 pasa de ahí y no llega a una vuelta:', ecuacion: ['4,71 < ', TT, ' = 5 < 6,28'] }],
      respuesta: ['Cuadrante ', neg('IV')] },
    { nivel: 2, titulo: 'Más de una vuelta', enunciado: 'El número real t = 8 se ubica como un arco desde A. ¿En qué cuadrante termina?',
      datos: [D1.pi, D1.cuad, D1.vueltas], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: '8 pasa de 2π ≈ 6,28: da una vuelta completa y sigue. Se quita la vuelta:', ecuacion: ['8 − 2π ≈ 1,72'] },
        { texto: '1,72 está entre π/2 ≈ 1,57 y π ≈ 3,14.' }],
      respuesta: ['Cuadrante ', neg('II')] },
    { nivel: 2, titulo: 'Negativo y largo', enunciado: 'El número real t = −4 se ubica como un arco desde A. ¿En qué cuadrante termina?',
      datos: [D1.signo, D1.pi, D1.cuad, D1.vueltas], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'Se le suma una vuelta, para tener un arco positivo que termina en el mismo punto:', ecuacion: ['−4 + 2π ≈ 2,28'] },
        { texto: '2,28 está entre π/2 ≈ 1,57 y π ≈ 3,14.' }],
      respuesta: ['Cuadrante ', neg('II')] },
    { nivel: 2, titulo: 'Con π a la vista', enunciado: 'El arco t = 7π/4 sale de A. ¿En qué cuadrante termina?',
      datos: [D1.cuad], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'Se comparan las fracciones de π con el mismo denominador: 3π/2 = 6π/4 y 2π = 8π/4.', ecuacion: ['6π/4 < ', TT, ' = 7π/4 < 8π/4'] }],
      respuesta: ['Cuadrante ', neg('IV')] },
    { nivel: 2, titulo: 'El mismo punto, positivo', enunciado: '¿Qué arco positivo, menor que 2π, termina en el mismo punto que t = −π/3?',
      datos: [D1.vueltas, D1.signo], figura: conCT({ arcos: [arcoReal(-PI / 3)], puntos: [puntoReal(-PI / 3)], alt: 'Circunferencia trigonométrica con el arco −π/3, en sentido horario, que termina en P' }),
      solucion: [{ texto: 'Sumarle una vuelta no cambia el punto P, y el arco queda positivo:', ecuacion: ['−π/3 + 2π = ', dH('5π/3')] }],
      respuesta: [TT, ' = ', dH('5π/3')] },
    { nivel: 3, titulo: '¿Cuál termina en el III?', enunciado: '¿Cuál de estos números reales, ubicado como arco desde A, termina en el cuadrante III?',
      alternativas: ['2', '3', '4', '5', '6'], datos: [D1.pi, D1.cuad],
      solucion: [{ texto: 'El III va de π ≈ 3,14 a 3π/2 ≈ 4,71, y solo 4 cae ahí:', ecuacion: ['3,14 < 4 < 4,71'] },
        { texto: '2 y 3 no llegan a π, así que terminan en el II; 5 y 6 pasan de 4,71 y terminan en el IV. Leídos como grados, los cinco quedarían en el I.' }],
      respuesta: [TT, ' = ', neg('4')] },
    { nivel: 3, titulo: 'Arcos de sentidos contrarios', enunciado: 'El arco α = 3π/4 y un arco negativo β terminan en el mismo punto P, y β da menos de una vuelta. ¿Cuánto vale β?',
      alternativas: ['−3π/4', '−5π/4', '−π/4', '5π/4', '−13π/4'], datos: [D1.vueltas, D1.signo],
      figura: conCT({ arcos: [{ de: 0, a: 135, r: 1, espiral: 0, color: 'h', rotulo: 'α' }], puntos: [puntoReal(3 * PI / 4)], alt: 'Circunferencia trigonométrica con el arco α de 3π/4 que termina en P, en el cuadrante II' }),
      solucion: [{ texto: 'Para llegar al mismo punto en sentido horario se quita una vuelta entera:', ecuacion: ['β = 3π/4 − 2π = ', dH('−5π/4')] },
        { texto: '−3π/4 solo le cambia el signo y termina en el III; −π/4 quita media vuelta; 5π/4 tiene el tamaño, pero es positivo; −13π/4 quita dos vueltas y da más de una.' }],
      respuesta: ['β = ', dH('−5π/4')] },
    { nivel: 3, titulo: 'La suma de dos arcos', enunciado: 'Los números α = 2 y β = −5 se ubican como arcos. ¿En qué cuadrante termina el arco α + β?',
      alternativas: ['En el II', 'En el IV', 'En el I', 'En el III', 'Sobre un eje'], datos: [D1.signo, D1.pi, D1.cuad],
      solucion: [{ texto: 'Primero se suma con signo, y queda un arco negativo:', ecuacion: ['α + β = 2 + (−5) = −3'] },
        { texto: '−3 pasa de −π/2 ≈ −1,57 y no llega a −π ≈ −3,14: en sentido horario termina en el III.', ecuacion: ['−3,14 < −3 < −1,57'] },
        { texto: 'En el II cae 3, sin el signo; en el IV, −3 leído como −3°; en el I, 7, que suma los largos; y sobre un eje, si se toma −3 como −π.' }],
      respuesta: [neg('En el III')] },
    { nivel: 3, titulo: 'Vueltas del hilo', enunciado: 'Desde A se enrollan 50 cm de hilo en un carrete de 1 cm de radio. ¿Cuántas vueltas completas da y en qué cuadrante termina?',
      alternativas: ['0 vueltas; termina en el I', '15 vueltas; termina en el II', '8 vueltas; termina en el II', '7 vueltas; termina en el I', '7 vueltas; termina en el IV'],
      datos: [D1.pi, D1.cuad, D1.vueltas],
      solucion: [{ texto: 'Cada vuelta mide 2π ≈ 6,28 cm, y 50 entre 6,28 da 7 y algo: 7 vueltas completas. El resto es', ecuacion: ['50 − 7 · 2π ≈ 6,02'] },
        { texto: '6,02 pasa de 3π/2 ≈ 4,71 y no llega a 2π ≈ 6,28: el hilo termina en el IV, justo antes de volver a A.' },
        { texto: 'Leer 50 como 50° da 0 vueltas y el I; tomar la vuelta como π da 15 y como 6 da 8; y un resto cercano a 2π no está en el I, sino a punto de llegar a A.' }],
      respuesta: [neg('7 vueltas; termina en el IV')] },
    { nivel: 3, titulo: 'Negativo hasta B′', enunciado: '¿Qué arco negativo, mayor que −2π, termina en B′?',
      alternativas: ['−π/2', '3π/2', '−3π/2', '−π', '−2π'], datos: [D1.signo, D1.puntos],
      figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'B′ está un cuarto de vuelta debajo de A: en sentido horario se llega con un cuarto de vuelta.', ecuacion: [TT, ' = ', dH('−π/2')] },
        { texto: '3π/2 también llega a B′, pero es positivo; −3π/2 termina en B; −π, en A′; y −2π da la vuelta entera y vuelve a A.' }],
      respuesta: [TT, ' = ', dH('−π/2')] },
  ];

  // «Así se resuelve»: arcos negativos o de más de una vuelta (los de «Ahora tú» salen de otra lista; la prueba propia
  // lo comprueba en 400 semillas).
  const RES1 = [-5, 9, -8, 11, 13.5, -10, 15, -2.5, 20, 7.5];
  const vueltasDe = t => Math.floor(t / DOSPI);
  function resuelveReal(t) {
    const q = cuadReal(t), n = vueltasDe(t), resto = t - n * DOSPI, [a, b] = ENTRE[q];
    const ajuste = n === 0 ? null : n > 0 ? [`${nm(t)} − ${n === 1 ? '' : n + ' · '}2π ≈ ${fx(resto)}`] : [`${nm(t)} + ${-n === 1 ? '' : -n + ' · '}2π ≈ ${fx(resto)}`];
    return {
      enunciado: `¿En qué cuadrante termina el arco t = ${nm(t)}, que sale de A?`,
      datos: [D1.pi, D1.cuad, D1.vueltas],
      dibujo: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      pasos: [
        { tipo: 'pide', texto: [`Piden el cuadrante donde termina un arco de largo ${nm(t)}, que sale de A ${t < 0 ? 'en sentido horario' : 'en sentido antihorario'}.`] },
        { tipo: 'datos', texto: [t < 0 ? 'Es negativo, y los cuadrantes de los datos van de 0 a 2π.' : `Pasa de 2π ≈ 6,28: da ${n === 1 ? 'una vuelta' : `${n} vueltas`} y sigue.`] },
        { tipo: 'regla', texto: [`Sumar o restar vueltas de 2π no cambia el punto P. ${Math.abs(n) === 1 ? `Se ${n > 0 ? 'resta' : 'suma'} una vuelta` : `Se ${n > 0 ? 'restan' : 'suman'} ${Math.abs(n)} vueltas`} para quedar entre 0 y 2π:`], ecuacion: ajuste },
        { tipo: 'cuentas', texto: [`${fx(resto)} está entre ${a} y ${b}:`], ecuacion: [`${fx(VAL_ENTRE[a])} < ${fx(resto)} < ${fx(VAL_ENTRE[b])}`] },
        { tipo: 'sentido', texto: [`Comprobación: con ${nm(t)} ${t < 0 ? 'en sentido horario' : 'desde A'} se recorren ${fx(Math.abs(t) / DOSPI, 2)} vueltas, y la parte que sobra cae en el ${ROM[q]}.`] },
      ],
      respuesta: ['Cuadrante ', neg(ROM[q])],
    };
  }
  const VAL_ENTRE = { '0': 0, 'π/2': PI / 2, 'π': PI, '3π/2': 3 * PI / 2, '2π': DOSPI };

  // «Ahora tú» de la idea 1: el cuadrante de un número (nivel 1 y 2), el arco que termina en el mismo punto (nivel 2) y
  // el arco de sentido contrario con π (nivel 3, San Marcos 2025-II).
  const QTXT = q => `Cuadrante ${ROM[q]}`;
  function casoCuadrante(rr) {
    let t = rr.ent(-26, 30) / 2;
    if (!t || RES1.includes(t) || [2, -1, 5, 8, -4, 4, -3].includes(t)) return null;
    if (Math.abs(t / (PI / 2) - Math.round(t / (PI / 2))) < 0.1) return null;
    const q = cuadReal(t), qGrados = (() => { const g = ((t % 360) + 360) % 360; return g === 0 || g % 90 === 0 ? 0 : Math.ceil(g / 90); })();
    const qSinSigno = cuadReal(Math.abs(t)), qUnidad = ((Math.ceil(Math.abs(t)) - 1) % 4) + 1;
    const n = vueltasDe(t), resto = t - n * DOSPI;
    const distr = [];
    for (const k of [1, 2, 3, 4].filter(k => k !== q)) {
      let d;
      if (k === qGrados) d = { id: `q${k}`, texto: QTXT(k), error: 'TR3', siFuera: `Sería cierto si t fueran grados: ${nm(t)}° está en el ${ROM[k]}. Aquí ${nm(t)} es un largo de arco, medido en radios.` };
      else if (t < 0 && k === qSinSigno) d = { id: `q${k}`, texto: QTXT(k), error: 'TR15', siFuera: `Ubicar ${nm(-t)} está bien, pero t es negativo: el arco va en sentido horario, hacia abajo desde A, y termina en otro cuadrante.` };
      else if (k === qUnidad) d = { id: `q${k}`, texto: QTXT(k), error: 'TRCT-CUADRANTE', siFuera: `Contar cuadrantes está bien, pero cada uno mide π/2 ≈ 1,57, no 1. Con cuadrantes de 1 saldría el ${ROM[k]}.` };
      else d = { id: `q${k}`, texto: QTXT(k), error: 'TRCT-CUADRANTE', siFuera: `Comparar con los cuartos de vuelta está bien, pero el ${ROM[k]} va de ${ENTRE[k][0]} a ${ENTRE[k][1]}, y ${fx(resto)} no está en ese tramo.` };
      distr.push(d);
    }
    return {
      pregunta: [`El número real `, TT, ` = ${nm(t)} se ubica como un arco desde A. ¿En qué cuadrante termina?`],
      datos: [D1.pi, D1.cuad].concat(n !== 0 ? [D1.vueltas] : []).concat(t < 0 ? [D1.signo] : []),
      opciones: opcionesCT(QTXT(q), distr),
      solucion: {
        texto: n === 0 ? `${nm(t)} está entre ${ENTRE[q][0]} y ${ENTRE[q][1]}.` : `Se ${n > 0 ? 'restan' : 'suman'} vueltas de 2π hasta quedar entre 0 y 2π: queda unos ${fx(resto)}, entre ${ENTRE[q][0]} y ${ENTRE[q][1]}.`,
        ecuacion: [`${fx(VAL_ENTRE[ENTRE[q][0]])} < ${fx(resto)} < ${fx(VAL_ENTRE[ENTRE[q][1]])}`],
        dibujo: conCT({ arcos: [arcoReal(t)], puntos: [puntoReal(t)], alt: `Arco de largo ${fx(t)} desde A, que termina en P en el cuadrante ${ROM[q]}` }),
      },
    };
  }
  function casoMismoPunto(rr) {
    const t0 = rr.uno([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), sg = rr.uno([1, -1]), t = sg * t0;
    const ok = t + DOSPI * (t < 0 ? 1 : -1) * 1;
    const txt = x => fx(x, 2);
    return {
      pregunta: [`¿Cuál de estos números termina en el mismo punto de la C.T. que `, TT, ` = ${nm(t)}?`],
      datos: [D1.pi, D1.vueltas],
      opciones: opcionesCT(txt(ok), [
        { id: 'media', texto: txt(t + (t < 0 ? PI : -PI)), error: 'TRCT-MEDIA', siFuera: `Sumar o restar un largo fijo está bien, pero π ≈ 3,14 es media vuelta: lleva al punto opuesto, no al mismo.` },
        { id: 'grados', texto: `${txt(t + (t < 0 ? 360 : -360))}`, error: 'TR3', siFuera: `Una vuelta sí devuelve al mismo punto, pero aquí la vuelta mide 2π ≈ 6,28 de borde, no 360: 360 son grados.` },
        { id: 'opuesto', texto: `${txt(-t)}`, error: 'TR15', siFuera: `El largo, ${txt(Math.abs(t))}, está bien, pero con el signo cambiado el arco va en el otro sentido y termina en otro punto.` },
      ]),
      solucion: { texto: `Dos arcos que se diferencian en una vuelta completa terminan en el mismo punto:`, ecuacion: [`${nm(t)} ${t < 0 ? '+' : '−'} 2π ≈ ${txt(ok)}`] },
    };
  }
  function casoSentidos(rr) {
    const [k, d] = rr.uno([[1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6], [7, 6], [5, 4], [4, 3], [5, 3], [7, 4], [11, 6]]);
    const a = piTxt(k, d), ok = piTxt(k - 2 * d, d);
    const cand = [
      { id: 'signo', texto: piTxt(-k, d), error: 'TR15', siFuera: `El tamaño de ${a} está bien, pero con solo el signo cambiado el arco termina en otro cuadrante: el reflejo de P en el eje x.` },
      { id: 'media', texto: piTxt(k - d, d), error: 'TRCT-MEDIA', siFuera: `Quitar un largo está bien, pero π es media vuelta: ${piTxt(k - d, d)} termina en el punto opuesto a P.` },
      { id: 'positivo', texto: piTxt(2 * d - k, d), error: 'TRCT-SENTIDO', siFuera: `El tamaño ${piTxt(2 * d - k, d)} está bien, pero es positivo: β tiene que ir en sentido horario.` },
      { id: 'dos', texto: piTxt(k - 4 * d, d), error: 'TRCT-VUELTAS', siFuera: `${piTxt(k - 4 * d, d)} sí termina en P, pero quita dos vueltas: β da menos de una vuelta.` },
    ].filter(c => c.texto !== ok && c.texto !== '0');
    return {
      pregunta: [`El arco α = ${a} y un arco negativo β terminan en el mismo punto P de la C.T., y β da menos de una vuelta. ¿Cuánto vale β?`],
      datos: [D1.vueltas, D1.signo],
      opciones: opcionesCT(ok, cand),
      solucion: { texto: 'β va al mismo punto en sentido horario: se le quita a α una vuelta entera.', ecuacion: [`β = ${a} − 2π = `, dH(ok)] },
    };
  }

  // «En el mundo» de la idea 1: la calculadora quita vueltas de 2π antes de hallar un seno (decisión del hecho en la
  // propuesta, §7b). Cuentas: 1000 = 159 vueltas y ≈ 0,97; 100 = 15 vueltas y ≈ 5,75 (entre 3π/2 y 2π).
  const MUNDO1 = (() => {
    const n1 = Math.floor(1000 / DOSPI), r1 = 1000 - n1 * DOSPI, n2 = Math.floor(100 / DOSPI), r2 = 100 - n2 * DOSPI;
    return {
      hecho: 'La calculadora quita vueltas antes de hallar un seno',
      parrafos: [
        'Para calcular sen 1000, una calculadora o un celular no recorre un arco de largo 1000 sobre una circunferencia. Primero ubica el número 1000 en la circunferencia trigonométrica: le quita vueltas completas de 2π hasta que el resto queda entre 0 y 2π, y recién con ese resto calcula el seno.',
        [`Con t = 1000 se quitan ${n1} vueltas completas, y el resto es un número pequeño:`,
          { linea: [`1000 − ${n1} · 2π ≈ ${fx(r1)}`] },
          'Si π lleva pocas cifras, ese resto sale mal. En 2014, el programador Bruce Dawson mostró que el seno que calculaban unos procesadores de Intel fallaba así cerca de los múltiplos de π, e Intel avisó hasta dónde se podía confiar en él.'],
      ],
      pregunta: {
        texto: `Con t = 100, una vuelta mide 2π ≈ 6,28 y ${n2} vueltas miden unos ${fx(n2 * DOSPI)}. ¿En qué cuadrante termina el arco?`,
        opciones: [
          { id: 'c', texto: 'En el cuadrante IV', correcta: true },
          { id: 'grados', texto: 'En el cuadrante II, como un giro de 100°', error: 'TR3',
            siFuera: 'Es cierto que un giro de 100° termina en el cuadrante II, pero aquí 100 es un largo de borde en una circunferencia de radio 1, no un número de grados.' },
          { id: 'tope', texto: 'En ninguno: pasa de 2π', error: 'TRCT-VUELTAS',
            siFuera: `Es cierto que 100 pasa de 2π, pero un arco puede dar muchas vueltas: se quitan las ${n2} completas y se ubica lo que sobra.` },
        ],
        porque: `Al quitar ${n2} vueltas queda ${fx(r2)}, que pasa de 3π/2 ≈ 4,71 y no llega a 2π ≈ 6,28: el arco termina en el cuadrante IV.`,
      },
      fuente: 'B. Dawson, randomascii (9 oct 2014): fsin usa π de 66 bits; The Register (10 oct 2014), con la respuesta de Intel.',
    };
  })();

  const arcosReales = {
    id: 'arcos-reales',
    titulo: 'Cada número real es un arco',
    pregunta: '¿Dónde termina el arco de un número real como 4 o −2?',
    temas: ['Elementos y arcos dirigidos', 'Ubicación de números reales'],
    pieza: PZ,
    aprendizaje: 'Cada número t es un arco desde A, antihorario si es positivo; su cuadrante sale de compararlo con π/2, π, 3π/2 y 2π.',
    actividad: 'Enrollar hilo en un carrete de radio 1 cm y ver dónde termina.',
    lee: {
      tarjetas: [
        { titulo: 'El carrete de hilo', texto: ['Visto de frente, un carrete de hilo es una circunferencia de 1 cm de radio. Su centro O es el origen, y el hilo empieza a enrollarse en A, el punto de la derecha. El largo de hilo enrollado es ', TT, '.'],
          pieza: PZ, dibujo: { datos: carrete(1.5, { marcas: false, alt: 'Carrete de hilo visto de frente: el hilo sale de A y se enrolla en sentido antihorario hasta P' }), estado: {} } },
        { titulo: 'La circunferencia trigonométrica', texto: 'Una circunferencia de radio 1 con centro en el origen se llama circunferencia trigonométrica (C.T.). Corta los ejes en A(1, 0), B(0, 1), A′(−1, 0) y B′(0, −1). Todo arco se mide desde A, el origen de arcos.' },
        { titulo: 'Un número, un largo con signo', texto: ['Un número real ', TT, ' se ubica enrollando un hilo de largo ', TT, ' desde A: si ', TT, ' es positivo, en sentido antihorario; si es negativo, en sentido horario. El hilo termina en un punto P. Un arco con signo, como este, se llama arco dirigido.'] },
        { titulo: 'Qué mirar al jugar', texto: '¿Cuántos centímetros de borde mide un cuarto de vuelta? Mira en qué cuadrante termina el hilo con cada largo.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: ['Un hilo se enrolla en un carrete de 1 cm de radio, desde A. Con ', TT, ' positivo va en sentido antihorario; con ', TT, ' negativo, horario.'],
      mision: {
        texto: ['Busca el mayor valor positivo de ', TT, ' cuyo arco todavía termine en el cuadrante I.'],
        logrado: val => val.t === 1.5,
        bien: 'Listo: 1,5 todavía es menos que π/2 ≈ 1,57, el cuarto de vuelta.',
      },
      voz: '¿Cuántos centímetros de borde mide un cuarto de vuelta?',
      leyenda: [
        { s: TT, t: 'largo de hilo enrollado, en cm, con signo' },
        { s: 'A', t: 'donde empieza el hilo: el origen de arcos' },
        { s: 'P', t: 'donde termina el hilo' },
        { s: 'B, A′, B′', t: 'los otros cortes con los ejes' },
        { s: '1, 2, 3', t: 'marcas cada 1 cm de borde' },
        { s: 'π/2', t: 'un cuarto de vuelta, unos 1,57 cm' },
      ],
      controles: [{ id: 't', etiqueta: 't', color: 'c-h', min: -3, max: 3, paso: 0.5, inicio: 1, unidad: 'cm', decimales: 1 }],
      dibujo: val => ({ datos: carrete(val.t), estado: {} }),
      lectura: val => lecturaReal(val.t),
      minimo: 3,
      arrastres: [{ id: 'extremo', etiqueta: 'el extremo P del hilo',
        donde: val => TC().enPx(carrete(val.t), Math.cos(val.t), Math.sin(val.t)),
        mover: (pt, val) => { const g = TC().anguloDe(carrete(val.t), pt, { cerca: gradDe(val.t) }); return { t: Math.max(-3, Math.min(3, Math.round(g * PI / 180 * 2) / 2)) }; } }],
    },
    predice: {
      pregunta: 'Si el hilo se enrolla un largo t = 4 cm desde A, en sentido antihorario, ¿en qué cuadrante termina?',
      datos: ['El radio del carrete mide 1 cm.', 'Una vuelta del borde mide 2π ≈ 6,28 cm; π ≈ 3,14.'],
      voz: 'Compara 4 con media vuelta y con tres cuartos de vuelta.',
      opciones: [
        { id: 'c', texto: 'En el III', correcta: true },
        { id: 'cuarto', texto: 'En el IV: 4 es el cuarto', error: 'TRCT-CUADRANTE', siFuera: 'Contar cuadrantes es buena idea, pero cada uno mide π/2 ≈ 1,57 cm de borde, no 1 cm. Con 4 cm todavía no se completan tres cuartos de vuelta.' },
        { id: 'grados', texto: 'En el I: 4 es un giro pequeño', error: 'TR3', siFuera: 'Sería cierto con 4°, un giro muy pequeño. Aquí 4 es un largo de hilo: 4 cm de borde, cuatro veces el radio.' },
        { id: 'ii', texto: 'En el II', error: 'TRCT-CUADRANTE', siFuera: 'El II termina en A′, a media vuelta, que mide π ≈ 3,14 cm. Como 4 es más, el hilo ya pasó A′.' },
      ],
      dibujo: { datos: carrete(0, { alt: 'Carrete de hilo de radio 1 cm con A, B, A′, B′ y marcas de 1, 2 y 3 cm de borde, en los dos sentidos' }), estado: {} },
      revelar: { datos: carrete(4, { rotulos: [{ x: -1.18, y: 0.2, texto: 'π' }, { x: 0.32, y: -1.18, texto: '3π/2' }], alt: 'El hilo de 4 cm pasa A′, a π ≈ 3,14 cm, y no llega a B′, a 3π/2 ≈ 4,71 cm: termina en el tercer cuadrante' }), estado: {} },
      coincide: 'Coincide: 4 pasa de π ≈ 3,14 y no llega a 3π/2 ≈ 4,71.',
      noCoincide: 'Revisemos: media vuelta mide π ≈ 3,14 y tres cuartos, unos 4,71; 4 queda entre los dos.',
    },
    mira: {
      haz: ['Sigue hasta media vuelta', 'Sigue tres cuartos de vuelta', 'Enrolla los 4 cm', 'Prueba con un largo negativo'],
      pieza: PZ,
      datos: ct({
        objeto: { tipo: 'carrete' },
        arcos: [
          { de: 0, a: 90, r: 1, espiral: 0, color: 'h', rotulo: 'π/2', flecha: false, desde: 1, hasta: 1 },
          { de: 0, a: 180, r: 1, espiral: 0, color: 'h', rotulo: 'π', flecha: false, desde: 2, hasta: 2 },
          { de: 0, a: 270, r: 1, espiral: 0, color: 'h', rotulo: '3π/2', flecha: false, desde: 3, hasta: 3 },
          { de: 0, a: gradDe(4), r: 1, espiral: 0, color: 'h', desde: 4, hasta: 4 },
          { de: 0, a: gradDe(-2), r: 1, espiral: 0, color: 'h', desde: 5 },
        ],
        puntos: [puntoReal(4, 'P', { desde: 4, hasta: 4 }), puntoReal(-2, 'P', { desde: 5 })],
        alt: 'Carrete de radio 1 cm: un cuarto, media y tres cuartos de vuelta desde A; después el arco 4, que termina en el tercer cuadrante, y el arco −2, en sentido horario',
      }),
      voz: 'Mide cada cuarto de vuelta en centímetros de borde.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con radio 1, la vuelta entera del borde mide 2π ≈ 6,28 cm. Un cuarto de vuelta, de A hasta B, mide la cuarta parte.', ecuacion: ['2π ÷ 4 = π/2 ≈ 1,57'] },
        { estado: { corte: 2 }, texto: 'Media vuelta, de A hasta A′, mide π ≈ 3,14 cm.', ecuacion: ['2π ÷ 2 = π ≈ 3,14'] },
        { estado: { corte: 3 }, texto: 'Tres cuartos de vuelta, de A hasta B′, miden 3π/2 ≈ 4,71 cm.', ecuacion: ['3 · π/2 = 3π/2 ≈ 4,71'] },
        { estado: { corte: 4 }, texto: '4 pasa de π y no llega a 3π/2: el hilo termina en el cuadrante III.', ecuacion: ['3,14 < 4 < 4,71'] },
        { estado: { corte: 5 }, texto: 'Con t negativo se cuenta igual, en sentido horario: −2 está entre −π y −π/2, así que también termina en el III.', ecuacion: ['−3,14 < −2 < −1,57'] },
      ],
    },
    regla: {
      texto: 'En la circunferencia trigonométrica (C.T.), de radio 1 y centro en el origen, cada número real t es un arco que sale de A: en sentido antihorario si t es positivo y horario si es negativo. Su cuadrante sale de comparar t con los cuartos de vuelta, como dice cada línea de abajo.',
      ecuacion: ['I: 0 < ', TT, ' < π/2', SEP, 'II: π/2 < ', TT, ' < π', SEP, 'III: π < ', TT, ' < 3π/2', SEP, 'IV: 3π/2 < ', TT, ' < 2π'],
      condicion: 'el radio mide 1, porque entonces el largo del arco es su medida en radianes. Si t pasa de 2π ≈ 6,28 o es negativo, antes se le suman o se le restan vueltas de 2π, que no cambian el punto P.',
      voz: 'Un número, un arco; el signo dice hacia dónde se enrolla.',
      dibujo: { pieza: PZ, datos: ct({ objeto: { tipo: 'carrete' }, rotulos: [{ x: -0.34, y: 1.2, texto: 'π/2' }, { x: -1.24, y: 0.2, texto: 'π' }, { x: -0.42, y: -1.24, texto: '3π/2' }, { x: 0.72, y: 0.2, texto: '0 y 2π' }],
        alt: 'Carrete con los largos de borde en cada corte con los ejes: π/2 en B, π en A′, 3π/2 en B′ y 0 y 2π en A, donde empieza y termina la vuelta' }), estado: {} },
    },
    mundo: MUNDO1,
    resuelve: { pieza: PZ, generar: sem => resuelveReal(RES1[((sem % RES1.length) + RES1.length) % RES1.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Compara con π/2, π y 3π/2; si hace falta, quita vueltas.',
      generar(sem) { return sinRepetir([casoCuadrante, casoMismoPunto, casoSentidos][((sem % 3) + 3) % 3], sem, arcosReales); },
    },
  };


  // ======================= Valores exactos (los notables y sus recíprocas) =======================
  const EXA = [[0, '0'], [0.5, '1/2'], [Math.SQRT2 / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(3), '√3'], [2, '2'], [2 * Math.sqrt(3) / 3, '2√3/3'], [Math.SQRT2, '√2']];
  const exactoDe = v => { const e = EXA.find(([n]) => Math.abs(Math.abs(v) - n) < 1e-9); return e ? (v < -1e-9 ? '−' : '') + e[1] : null; };
  // El valor de una razón como se escribe: exacto si es notable («−√3/2»), si no aproximado («≈ −0,64»).
  const valTxt = v => exactoDe(v) || `≈ ${fx(v)}`;
  const igualOAprox = v => (exactoDe(v) ? ` = ${exactoDe(v)}` : ` ≈ ${fx(v)}`);
  const RZ = {
    sen: g => Math.sin(g * PI / 180), cos: g => Math.cos(g * PI / 180),
    tan: g => (Math.abs(Math.cos(g * PI / 180)) < 1e-12 ? NaN : Math.tan(g * PI / 180)),
    cot: g => (Math.abs(Math.sin(g * PI / 180)) < 1e-12 ? NaN : 1 / Math.tan(g * PI / 180)),
    sec: g => (Math.abs(Math.cos(g * PI / 180)) < 1e-12 ? NaN : 1 / Math.cos(g * PI / 180)),
    csc: g => (Math.abs(Math.sin(g * PI / 180)) < 1e-12 ? NaN : 1 / Math.sin(g * PI / 180)),
  };
  const cuadG = g => { const m = ((g % 360) + 360) % 360; return m % 90 === 0 ? 0 : Math.ceil(m / 90); };
  const gr = g => `${String(g).replace('-', '−')}°`;

  // ---------- Idea 2: seno y coseno, coordenadas con signo ----------
  // Cambia: el giro θ de la biela, de 0° a 360°. · Permanece: el plato, el eje y la C.T. de radio 1 (la biela).
  // Progresa: la flecha naranja (sen θ, vertical) y la turquesa (cos θ, horizontal) del pedal P. · Se reserva: comparar
  // cos 100° y cos 170° (la predicción: el juego da coordenadas, no compara dos pedales). · Debe verse: que la flecha
  // más larga puede ser el número menor.
  const lineasSC = (g, o = {}) => {
    const x = Math.cos(g * PI / 180), y = Math.sin(g * PI / 180), seg = [];
    if (o.sen !== false && Math.abs(y) > 1e-9) seg.push({ de: [x, 0], a: [x, y], color: 'o', punta: Math.abs(y) > 0.05, rotulo: Math.abs(y) > 0.25 && o.rotulos !== false ? 'sen' : undefined, desde: o.desde, hasta: o.hasta });
    if (o.cos !== false && Math.abs(x) > 1e-9) seg.push({ de: [0, y], a: [x, y], color: 'i', punta: Math.abs(x) > 0.05, rotulo: Math.abs(x) > 0.25 && o.rotulos !== false ? 'cos' : undefined, desde: o.desde, hasta: o.hasta });
    return seg;
  };
  const puntoG = (g, rot = 'P', extra = {}) => { const x = Math.cos(g * PI / 180), y = Math.sin(g * PI / 180); return Object.assign({ x, y, rotulo: rot, lado: ladoDe(x, y) }, extra); };
  function pedalFig(g, o = {}) {
    return ct({
      objeto: { tipo: 'pedal', pedal: o.sinPedal ? undefined : g },
      arcos: g ? [{ de: 0, a: g, r: 0.3, color: 'h', rotulo: o.rotTheta === undefined ? 'θ' : o.rotTheta }] : [],
      segmentos: o.lineas === false ? [] : lineasSC(g, o),
      puntos: [puntoG(g)], quitar: o.quitar,
      alt: o.alt || `Pedal de bicicleta: la biela gira ${g} grados desde A; la flecha naranja va del eje x al pedal y la turquesa, del eje y al pedal`,
    });
  }
  function lecturaSC(g) {
    const x = Math.cos(g * PI / 180), y = Math.sin(g * PI / 180), ex = exactoDe(x) && exactoDe(y);
    const c = exactoDe(x) || fx(x), s = exactoDe(y) || fx(y);
    return [`P ${ex ? '=' : '≈'} (`, dI(c), '; ', dO(s), `): cos ${g}° y sen ${g}°`];
  }
  const D2 = {
    punto: 'El extremo del arco θ en la circunferencia trigonométrica es P(cos θ, sen θ).',
    cuad: 'Cuadrantes: I, de 0° a 90°; II, hasta 180°; III, hasta 270°; IV, hasta 360°.',
    signos: 'Signos de (x; y): en el I, (+; +); en el II, (−; +); en el III, (−; −); en el IV, (+; −).',
    pi: 'π ≈ 3,14; π/2 ≈ 1,57; 3π/2 ≈ 4,71; 2π ≈ 6,28.',
    real: 'Con un número real t, sen t y cos t son la ordenada y la abscisa del extremo del arco t.',
  };
  const notab = a => `cos ${a}° = ${exactoDe(Math.cos(a * PI / 180))}; sen ${a}° = ${exactoDe(Math.sin(a * PI / 180))}.`;

  // Ejemplos de la idea 2 (cuentas rehechas aparte en cuentas-ejemplos.js: cada coordenada con Math, cada orden con
  // los valores de verdad y cada distractor con su error).
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'El pedal arriba', enunciado: '¿Cuáles son las coordenadas del extremo del arco 90° en la C.T.?',
      datos: [D2.punto, 'B(0, 1) es el punto más alto de la C.T.'], figura: conCT({ arcos: [{ de: 0, a: 90, r: 0.3, color: 'h', rotulo: '90°' }], alt: 'Circunferencia trigonométrica con el arco de 90 grados' }),
      solucion: [{ texto: 'El arco de 90° termina en B: ahí la flecha coseno no existe, porque P no se aparta del eje y, y la flecha seno sube 1.', ecuacion: ['P = (', dI('0'), ', ', dO('1'), ')'] }],
      respuesta: ['P = (', dI('0'), ', ', dO('1'), ')'] },
    { nivel: 1, titulo: 'El signo del coseno', enunciado: '¿cos 120° es positivo o negativo?',
      datos: [D2.punto, D2.cuad], figura: conCT({ arcos: [{ de: 0, a: 120, r: 0.3, color: 'h', rotulo: '120°' }], rayos: [{ ang: 120, grosor: 'contorno', punta: false }], puntos: [puntoG(120)], alt: 'Circunferencia trigonométrica con el extremo P del arco de 120 grados, arriba a la izquierda' }),
      solucion: [{ texto: '120° termina en el II, a la izquierda del eje y: la abscisa de P, que es cos 120°, es negativa.' }],
      respuesta: [dI('cos 120°'), ' es ', neg('negativo')] },
    { nivel: 1, titulo: 'El seno de 270°', enunciado: '¿Cuánto vale sen 270°?',
      datos: [D2.punto, D1.puntos], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'El arco de 270° termina en B′, un radio debajo del centro: la ordenada de P es −1.', ecuacion: [dO('sen 270°'), ' = −1'] }],
      respuesta: [dO('sen 270°'), ' = ', neg('−1')] },
    { nivel: 1, titulo: 'El mayor seno', enunciado: '¿Cuál es el mayor valor que puede tomar sen θ?',
      datos: [D2.punto, 'El radio de la C.T. mide 1.'], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'sen θ es la altura de P, y ningún punto de la C.T. está más arriba que B, a un radio del centro.', ecuacion: [dO('sen θ'), ' ≤ 1'] }],
      respuesta: [neg('1'), ', en θ = 90°'] },
    { nivel: 1, titulo: 'El coseno de 180°', enunciado: '¿Cuánto vale cos 180°?',
      datos: [D2.punto, 'A′(−1, 0) es el punto de la C.T. más a la izquierda.'], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'Media vuelta desde A termina en A′, un radio a la izquierda del centro. Su abscisa es −1, no 1: el signo dice el lado.', ecuacion: [dI('cos 180°'), ' = −1'] }],
      respuesta: [dI('cos 180°'), ' = ', neg('−1')] },
    { nivel: 2, titulo: 'Las coordenadas en 210°', enunciado: 'P es el extremo del arco 210° en la C.T. ¿Cuáles son sus coordenadas?',
      datos: [D2.punto, notab(30), D2.signos], figura: conCT({ arcos: [{ de: 0, a: 210, r: 0.3, color: 'h', rotulo: '210°' }], rayos: [{ ang: 210, grosor: 'contorno', punta: false }], puntos: [puntoG(210)], alt: 'Circunferencia trigonométrica con el extremo P del arco de 210 grados, abajo a la izquierda' }),
      solucion: [{ texto: '210° termina en el III, 30° después de A′: sus coordenadas miden como las de 30°, y en el III las dos son negativas.', ecuacion: ['P = (', dI('−√3/2'), ', ', dO('−1/2'), ')'] }],
      respuesta: ['P = (', dI('−√3/2'), ', ', dO('−1/2'), ')'] },
    { nivel: 2, titulo: 'Dos senos a la misma altura', enunciado: '¿Cuál es mayor: sen 40° o sen 140°?',
      datos: [D2.punto, D2.cuad], figura: conCT({ rayos: [{ ang: 40, grosor: 'contorno', punta: false }, { ang: 140, grosor: 'contorno', punta: false }], rotulos: [{ x: 0.95, y: 0.86, texto: '40°' }, { x: -0.95, y: 0.86, texto: '140°' }], alt: 'Circunferencia trigonométrica con los radios de 40 y de 140 grados' }),
      solucion: [{ texto: '140° está tan lejos de A′ como 40° de A: los dos puntos son reflejo uno del otro en el eje y, a la misma altura.', ecuacion: [dO('sen 40°'), ' = ', dO('sen 140°'), ' ≈ 0,64'] }],
      respuesta: [neg('Son iguales')] },
    { nivel: 2, titulo: 'Dos cosenos negativos', enunciado: '¿Cuál es mayor: cos 200° o cos 250°?',
      datos: [D2.punto, D2.cuad], figura: conCT({ rayos: [{ ang: 200, grosor: 'contorno', punta: false }, { ang: 250, grosor: 'contorno', punta: false }], rotulos: [{ x: -1.18, y: -0.55, texto: '200°' }, { x: -0.62, y: -1.2, texto: '250°' }], alt: 'Circunferencia trigonométrica con los radios de 200 y de 250 grados' }),
      solucion: [{ texto: 'Los dos puntos están a la izquierda del eje y: los dos cosenos son negativos. El de 250° está más cerca del eje y, así que su número está más a la derecha.', ecuacion: [dI('cos 200°'), ' ≈ −0,94 < ', dI('cos 250°'), ' ≈ −0,34'] }],
      respuesta: [dI('cos 250°'), ' es ', neg('mayor')] },
    { nivel: 2, titulo: 'Tres senos en orden', enunciado: 'Ordena de menor a mayor: sen 100°, sen 200° y sen 300°.',
      datos: [D2.punto, D2.cuad], figura: conCT({ rayos: [100, 200, 300].map(a => ({ ang: a, grosor: 'contorno', punta: false })), alt: 'Circunferencia trigonométrica con los radios de 100, 200 y 300 grados' }),
      solucion: [{ texto: '100° termina arriba, casi en B; 200° apenas debajo del eje x; 300° bastante más abajo. Por altura, con signo:', ecuacion: [dO('sen 300°'), ' < ', dO('sen 200°'), ' < ', dO('sen 100°')] }],
      respuesta: [dO('sen 300°'), ' < ', dO('sen 200°'), ' < ', dO('sen 100°')] },
    { nivel: 2, titulo: 'El seno de un número', enunciado: 'Sin calculadora, ¿sen 3 es positivo o negativo? Aquí 3 es un número real, no son grados.',
      datos: [D2.real, D2.pi], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'El arco de largo 3 pasa de π/2 ≈ 1,57 y no llega a π ≈ 3,14: termina en el II, arriba del eje x.', ecuacion: ['1,57 < 3 < 3,14'] }],
      respuesta: [dO('sen 3'), ' es ', neg('positivo')] },
    { nivel: 3, titulo: 'El menor de cinco cosenos', enunciado: '¿Cuál de estos números es el menor?',
      alternativas: ['cos 250°', 'cos 340°', 'cos 20°', 'cos 100°', 'cos 170°'], datos: [D2.punto, D2.cuad],
      solucion: [{ texto: 'El menor es el punto que queda más a la izquierda. 170° está a 10° de A′, el punto con abscisa −1:', ecuacion: [dI('cos 170°'), ' ≈ −0,98'] },
        { texto: 'cos 250° ≈ −0,34 y cos 100° ≈ −0,17 también son negativos, pero más cerca del eje y; cos 20° y cos 340° son positivos. Elegir 340° por ser el ángulo mayor es confundir el ángulo con el valor.' }],
      respuesta: [dI('cos 170°')] },
    { nivel: 3, titulo: 'Senos de números reales', enunciado: 'Los números 1, 2, 3, 4 y 5 se ubican como arcos en la C.T. ¿Cuál tiene el mayor seno?',
      alternativas: ['sen 1', 'sen 2', 'sen 3', 'sen 4', 'sen 5'], datos: [D2.real, D2.pi],
      solucion: [{ texto: 'El seno más grande es el del punto más alto, el más cercano a B, a π/2 ≈ 1,57 de borde. El arco 2 está a 0,43 de B, y el 1, a 0,57:', ecuacion: [dO('sen 2'), ' ≈ 0,91 > ', dO('sen 1'), ' ≈ 0,84'] },
        { texto: 'sen 3 ≈ 0,14 está casi en A′; sen 4 y sen 5 son negativos, porque esos arcos terminan en el III y en el IV. Leídos como grados, el mayor sería sen 5.' }],
      respuesta: [dO('sen 2')] },
    { nivel: 3, titulo: 'La altura del pedal', enunciado: 'La biela de un pedal mide 17 cm y gira θ = 210° desde la horizontal hacia adelante. ¿Dónde está el pedal respecto del eje?',
      alternativas: ['8,5 cm arriba del eje', '8,5 cm debajo del eje', '14,7 cm debajo del eje', '14,7 cm arriba del eje', '17 cm debajo del eje'],
      datos: ['Con la biela de 17 cm, el pedal está en (17 · cos θ, 17 · sen θ), en cm.', notab(30), D2.signos],
      figura: { pieza: PZ, datos: ct({ objeto: { tipo: 'pedal', pedal: 210 }, arcos: [{ de: 0, a: 210, r: 0.3, color: 'h', rotulo: '210°' }], puntos: [puntoG(210)], alt: 'Pedal con la biela girada 210 grados desde adelante: el pedal P queda atrás y abajo' }), estado: {} },
      solucion: [{ texto: 'La altura del pedal es 17 · sen 210°, y en el III el seno es negativo, igual que el de 30° pero con signo menos:', ecuacion: ['17 · (−1/2) = ', dO('−8,5')] },
        { texto: 'Está 8,5 cm debajo del eje. 8,5 cm arriba olvida el signo; 14,7 cm usa el coseno, 17 · √3/2 ≈ 14,7; y 17 cm sería el pedal en B′.' }],
      respuesta: [neg('8,5 cm debajo del eje')] },
    { nivel: 3, titulo: 'Una suma con cuatro puntos', enunciado: 'Calcula E = sen 90° − cos 180° + sen 270° · cos 0°.',
      alternativas: ['−1', '0', '2', '1', '3'], datos: [D2.punto, 'A(1, 0), B(0, 1), A′(−1, 0) y B′(0, −1).'],
      solucion: [{ texto: 'Cada razón se lee en su punto: sen 90° = 1 en B, cos 180° = −1 en A′, sen 270° = −1 en B′ y cos 0° = 1 en A. Primero el producto:', ecuacion: ['E = 1 − (−1) + (−1) · 1 = ', neg('1')] },
        { texto: 'Con cos 180° = 1 sale −1; con sen 270° = 1 sale 3; con cos 0° = 0 sale 2; y cruzando seno y coseno en los cuatro puntos sale 0.' }],
      respuesta: ['E = ', neg('1')] },
    { nivel: 3, titulo: 'Los dos pedales', enunciado: 'Los dos pedales de una bicicleta están en lados opuestos del eje: si uno gira 50°, el otro gira 230°. ¿Qué relación hay entre sus alturas respecto del eje?',
      alternativas: ['Una es la opuesta de la otra', 'Son iguales', 'La de 230° es mayor', 'No se sabe sin calculadora'],
      datos: [D2.punto, 'Los dos pedales están en una misma recta que pasa por el eje, a la misma distancia de él.'],
      solucion: [{ texto: 'Los dos pedales son puntos opuestos de la C.T.: si uno está arriba, el otro está igual de abajo.', ecuacion: [dO('sen 230°'), ' = −', dO('sen 50°')] },
        { texto: '«Son iguales» mira solo el largo de las flechas; «la de 230° es mayor» cree que el seno crece con el ángulo; y «no se sabe sin calculadora» olvida que la C.T. basta.' }],
      respuesta: [neg('Una es la opuesta de la otra')] },
  ];

  // «Así se resuelve»: comparar dos senos o dos cosenos de grados (pares distintos de los de «Ahora tú», de los ejemplos,
  // de Mira y de la predicción; la prueba propia lo comprueba).
  const RES2 = [['cos', 130, 160], ['sen', 290, 340], ['cos', 220, 260], ['sen', 110, 160], ['cos', 300, 350], ['sen', 190, 230], ['cos', 30, 80], ['sen', 120, 170]];
  function resuelveComparar([fn, a, b]) {
    const va = RZ[fn](a), vb = RZ[fn](b), M = va > vb ? a : b, mn = M === a ? b : a, col = fn === 'sen' ? dO : dI;
    const eje = fn === 'sen' ? 'ordenada' : 'abscisa', lado = fn === 'sen' ? 'más arriba' : 'más a la derecha';
    return {
      enunciado: `¿Cuál es mayor: ${fn} ${a}° o ${fn} ${b}°?`,
      datos: [D2.punto, D2.cuad],
      dibujo: conCT({ rayos: [a, b].map(g => ({ ang: g, grosor: 'contorno', punta: false })), puntos: [puntoG(a, `${a}°`), puntoG(b, `${b}°`)], alt: `Circunferencia trigonométrica con los radios de ${a} y de ${b} grados, cada uno con su rótulo` }),
      pasos: [
        { tipo: 'pide', texto: [`Piden comparar ${fn} ${a}° con ${fn} ${b}°: dos números que pueden tener signo.`] },
        { tipo: 'datos', texto: [`${a}° termina en el cuadrante ${ROM[cuadG(a)]} y ${b}°, en el ${ROM[cuadG(b)]}.`] },
        { tipo: 'regla', texto: [`${fn} θ es la ${eje} del extremo P: se comparan como números, y el mayor es el punto que queda ${lado}.`] },
        { tipo: 'cuentas', texto: [`El punto de ${M}° queda ${lado} que el de ${mn}°. Con los valores aproximados:`], ecuacion: [col(`${fn} ${mn}°`), ` ≈ ${fx(RZ[fn](mn))} < `, col(`${fn} ${M}°`), ` ≈ ${fx(RZ[fn](M))}`] },
        { tipo: 'sentido', texto: [`Comprobación: ${Math.abs(RZ[fn](mn)) > Math.abs(RZ[fn](M)) ? `la flecha de ${mn}° es más larga, pero su número es menor: el signo manda` : `la flecha de ${M}° también es la más larga, y apunta hacia el lado positivo`}.`] },
      ],
      respuesta: [col(`${fn} ${M}°`), ' es mayor'],
    };
  }

  // «Ahora tú» de la idea 2: las coordenadas de P (nivel 1), comparar con signo en grados (nivel 2) y en radianes, con la
  // trampa de leerlos como grados (nivel 3: TR3).
  const COORD = [120, 135, 150, 210, 225, 240, 300, 315, 330];
  const par = (x, y) => `(${x}, ${y})`;
  function casoCoord(rr) {
    const g = rr.uno(COORD);
    const ref = [30, 45, 60].find(r => Math.abs(Math.abs(Math.cos(g * PI / 180)) - Math.cos(r * PI / 180)) < 1e-9);
    const c = exactoDe(Math.cos(g * PI / 180)), s = exactoDe(Math.sin(g * PI / 180)), sin = t => t.replace('−', '');
    const op = t => (t[0] === '−' ? t.slice(1) : `−${t}`);
    return {
      pregunta: [`P es el extremo del arco θ = ${g}° en la C.T. ¿Cuáles son sus coordenadas?`],
      datos: [D2.punto, notab(ref), D2.signos],
      opciones: opcionesCT(par(c, s), [
        { id: 'cruza', texto: par(s, c), error: 'TR11', siFuera: `Los valores son los de la tabla, pero cruzados: la abscisa de P es cos θ = ${c}, y la ordenada, sen θ = ${s}.` },
        { id: 'sin-signo', texto: par(sin(c), sin(s)), error: 'TR12', siFuera: `Los tamaños están bien, pero en el ${ROM[cuadG(g)]} el punto no está arriba y a la derecha: lleva los signos de su cuadrante.` },
        { id: 'signo-x', texto: par(op(c), s), error: 'TR12', siFuera: `La ordenada está bien, pero la abscisa tiene el signo cambiado: en el ${ROM[cuadG(g)]}, x es ${Math.cos(g * PI / 180) < 0 ? 'negativa' : 'positiva'}.` },
        { id: 'signo-y', texto: par(c, op(s)), error: 'TR12', siFuera: `La abscisa está bien, pero la ordenada tiene el signo cambiado: en el ${ROM[cuadG(g)]}, y es ${Math.sin(g * PI / 180) < 0 ? 'negativa' : 'positiva'}.` },
      ]),
      solucion: { texto: `${g}° termina en el ${ROM[cuadG(g)]}: sus coordenadas miden como las de ${ref}°, con los signos de ese cuadrante.`, ecuacion: ['P = (', dI(c), ', ', dO(s), ')'], dibujo: conCT({ segmentos: lineasSC(g), puntos: [puntoG(g)], alt: `Extremo P del arco de ${g} grados con sus dos flechas` }) },
    };
  }
  const PARES_VISTOS = new Set(['cos|100|170', 'sen|200|250', 'sen|40|140', 'cos|200|250'].concat(RES2.map(([f, a, b]) => `${f}|${a}|${b}`)));
  function casoComparar(rr) {
    const fn = rr.uno(['sen', 'cos']); let a = 10 * rr.ent(1, 35), b = 10 * rr.ent(1, 35);
    if (a === b || a % 90 === 0 || b % 90 === 0) return null;
    if (a > b) [a, b] = [b, a];
    if (PARES_VISTOS.has(`${fn}|${a}|${b}`)) return null;
    const va = RZ[fn](a), vb = RZ[fn](b), igual = Math.abs(va - vb) < 1e-9;
    if (!igual && Math.abs(va - vb) < 0.1) return null;
    const ok = igual ? 'Son iguales' : `${fn} ${va > vb ? a : b}°`, M = va > vb ? a : b, mn = M === a ? b : a;
    const d = [];
    if (!igual) {
      const largoMayor = Math.abs(RZ[fn](mn)) > Math.abs(RZ[fn](M));
      d.push({ id: 'otro', texto: `${fn} ${mn}°`, error: largoMayor ? 'TR12' : 'TR10',
        siFuera: largoMayor ? `Su flecha sí es más larga, pero con su signo: ${fn} ${mn}° ≈ ${fx(RZ[fn](mn))} está ${fn === 'sen' ? 'más abajo' : 'más a la izquierda'} que ${fn} ${M}° ≈ ${fx(RZ[fn](M))}.`
          : `Sería cierto si ${fn === 'sen' ? 'el seno' : 'el coseno'} creciera siempre con el ángulo, pero no: ${fn} ${mn}° ≈ ${fx(RZ[fn](mn))} y ${fn} ${M}° ≈ ${fx(RZ[fn](M))}.` });
      d.push({ id: 'iguales', texto: 'Son iguales', error: 'TRCT-COPIA', siFuera: `Serían iguales con dos puntos a la misma ${fn === 'sen' ? 'altura' : 'distancia del eje y, del mismo lado'}; aquí ${fn} ${a}° ≈ ${fx(va)} y ${fn} ${b}° ≈ ${fx(vb)}.` });
    } else {
      for (const g of [a, b]) d.push({ id: `g${g}`, texto: `${fn} ${g}°`, error: 'TR12', siFuera: `Mirar los dos puntos está bien, pero los dos quedan a la misma ${fn === 'sen' ? 'altura' : 'distancia del eje y, del mismo lado'}: valen lo mismo, ${fx(va)}.` });
    }
    d.push({ id: 'tabla', texto: 'No se sabe sin calculadora', error: 'TR13', siFuera: 'Es cierto que esos valores no se saben de memoria, pero la C.T. basta: se ve qué punto queda más arriba o más a la derecha.' });
    return {
      pregunta: [`¿Cuál es mayor: ${fn} ${a}° o ${fn} ${b}°?`],
      datos: [D2.punto, D2.cuad],
      opciones: opcionesCT(ok, d),
      solucion: { texto: igual ? 'Los dos puntos están a la misma distancia del eje, del mismo lado: los valores son iguales.' : `Con signo, el mayor es el punto que queda ${fn === 'sen' ? 'más arriba' : 'más a la derecha'}.`, ecuacion: [`${fn} ${a}° ≈ ${fx(va)} y ${fn} ${b}° ≈ ${fx(vb)}`] },
    };
  }
  function casoRadianes(rr) {
    const fn = rr.uno(['sen', 'cos']), a = rr.ent(1, 6), b = rr.ent(1, 6);
    if (a >= b) return null;
    const F = fn === 'sen' ? Math.sin : Math.cos, va = F(a), vb = F(b);
    if (Math.abs(va - vb) < 0.25) return null;
    const enGrados = F(a * PI / 180) > F(b * PI / 180) ? a : b, M = va > vb ? a : b, mn = M === a ? b : a;
    if (enGrados === M) return null;   // solo los pares donde leerlos como grados da la otra respuesta
    const q = t => ROM[cuadReal(t)];
    return {
      pregunta: [`Los números ${a} y ${b} se ubican como arcos en la C.T. ¿Cuál es mayor: ${fn} ${a} o ${fn} ${b}?`],
      datos: [D2.real, D2.pi],
      opciones: opcionesCT(`${fn} ${M}`, [
        { id: 'grados', texto: `${fn} ${mn}`, error: 'TR3', siFuera: `Sería cierto con grados: ${fn} ${mn}° es mayor que ${fn} ${M}°. Aquí ${a} y ${b} son largos de arco: terminan en el ${q(a)} y en el ${q(b)}.` },
        { id: 'iguales', texto: 'Son iguales', error: 'TRCT-COPIA', siFuera: `Serían iguales con dos puntos a la misma ${fn === 'sen' ? 'altura' : 'distancia del eje y'}; los arcos ${a} y ${b} terminan en el ${q(a)} y en el ${q(b)}, en otros lugares.` },
        { id: 'tabla', texto: 'No se sabe sin calculadora', error: 'TR13', siFuera: `Es cierto que ${fn} ${a} no se sabe de memoria, pero basta ubicar los arcos: ${a} termina en el ${q(a)} y ${b}, en el ${q(b)}.` },
      ]),
      solucion: { texto: `El arco ${a} termina en el ${q(a)} y el arco ${b}, en el ${q(b)}; el mayor es el punto que queda ${fn === 'sen' ? 'más arriba' : 'más a la derecha'}.`, ecuacion: [`${fn} ${a} ≈ ${fx(va)} y ${fn} ${b} ≈ ${fx(vb)}`], dibujo: conCT({ arcos: [arcoReal(a), arcoReal(b, { r: 0.75 })], puntos: [puntoReal(a, ''), puntoReal(b, '')], alt: `Arcos de largo ${a} y ${b} desde A` }) },
    };
  }

  // «En el mundo» de la idea 2: Galileo y las lunas de Júpiter vistas de canto (solo se ve la abscisa, r · cos θ).
  // Cuentas: cos 240° = −1/2 (a la izquierda, a la mitad de la distancia máxima); sen 240° ≈ −0,87 (el distractor TR11).
  const MUNDO2 = (() => {
    const svgL = `<svg viewBox="0 0 520 330" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="inherit">
      <text x="260" y="28" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor">Vista desde arriba</text>
      <circle cx="260" cy="135" r="90" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="6 6"/>
      <line x1="260" y1="135" x2="372" y2="135" stroke="currentColor" stroke-opacity="0.7" stroke-width="2" stroke-dasharray="7 5"/>
      <text x="378" y="142" font-size="20" fill="currentColor">θ = 0°</text>
      <line x1="260" y1="135" x2="215" y2="213" stroke="currentColor" stroke-opacity="0.7" stroke-width="2"/>
      <circle cx="260" cy="135" r="18" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="2"/>
      <path d="M296 135A36 36 0 1 0 242 166.2" fill="none" style="stroke:var(--c-h)" stroke-width="3"/>
      <text x="216" y="104" font-size="24" font-weight="700" style="fill:var(--c-h)">θ</text>
      <circle cx="215" cy="213" r="8" fill="currentColor"/>
      <text x="200" y="220" text-anchor="end" font-size="20" fill="currentColor">luna</text>
      <line x1="215" y1="222" x2="215" y2="278" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" stroke-dasharray="4 5"/>
      <line x1="110" y1="278" x2="410" y2="278" stroke="currentColor" stroke-opacity="0.4" stroke-width="2"/>
      <circle cx="260" cy="278" r="14" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="2"/>
      <circle cx="215" cy="278" r="7" fill="currentColor"/>
      <line x1="260" y1="302" x2="215" y2="302" style="stroke:var(--c-i)" stroke-width="5"/>
      <text x="290" y="318" font-size="20" fill="currentColor">vista desde la Tierra</text>
    </svg>`;
    return {
      hecho: 'Las lunas de Júpiter van y vienen en una recta',
      parrafos: [
        'En enero de 1610, Galileo apuntó su telescopio a Júpiter y vio, al lado del planeta, unas estrellitas alineadas. Noche tras noche cambiaban de lugar y de lado: eran cuatro lunas que giran alrededor de Júpiter, y desde la Tierra sus órbitas se ven casi de canto.',
        ['Vista de canto, de cada luna solo se nota cuánto se aparta hacia un lado o el otro del planeta. Con r el radio de su órbita, es la abscisa de su punto:',
          { linea: ['x = r · ', dI('cos θ')] },
          'Por eso cada luna parece ir y venir sobre una recta, y se la ve más lejos del planeta cuando θ vale 0° o 180°.'],
      ],
      figura: { svg: svgL, alt: 'Arriba, la órbita de una luna alrededor de Júpiter vista desde arriba, con la luna girada un ángulo θ. Abajo, lo que se ve desde la Tierra: la luna sobre una recta, apartada del planeta solo por su abscisa.' },
      pregunta: {
        texto: 'Calisto está a 240° de su giro, medido desde el punto de su órbita que queda más a la derecha de Júpiter. ¿Dónde se ve desde la Tierra?',
        opciones: [
          { id: 'c', texto: 'Hacia la izquierda, a la mitad de su máxima distancia', correcta: true },
          { id: 'signo', texto: 'Hacia la derecha, a la mitad de su máxima distancia', error: 'TR12',
            siFuera: 'La mitad de la distancia está bien, porque cos 240° mide 1/2 sin el signo. Pero es negativo: Calisto se ve del lado izquierdo.' },
          { id: 'seno', texto: 'Hacia la izquierda, casi a su máxima distancia', error: 'TR11',
            siFuera: 'El lado está bien, pero casi la distancia máxima sería √3/2 ≈ 0,87 de r, que es el seno de 240° sin signo; lo que se ve desde la Tierra es la abscisa.' },
        ],
        porque: 'cos 240° vale −1/2: la abscisa es negativa, así que Calisto se ve hacia la izquierda, a la mitad de r, su distancia máxima.',
      },
      fuente: 'Galileo, Sidereus Nuncius (1610); NASA Science, «Jupiter Moons».',
    };
  })();

  const senoCoseno = {
    id: 'lineas-seno-coseno',
    titulo: 'Seno y coseno con signo',
    pregunta: '¿Por qué cos 170° es menor que cos 100° si su flecha es más larga?',
    temas: ['Líneas seno y coseno'],
    pieza: PZ,
    aprendizaje: 'Seno y coseno son la ordenada y la abscisa de P, el extremo del arco: valen entre −1 y 1 y se comparan con signo.',
    actividad: 'Girar el pedal de una bicicleta y leer su altura y su avance, con signo.',
    lee: {
      tarjetas: [
        { titulo: 'El pedal', texto: ['El pedal de una bicicleta da vueltas alrededor del eje del plato. Si tomamos el largo de la biela, el brazo, como 1, el pedal P recorre una circunferencia trigonométrica, y su giro desde A es ', TH, '.'],
          pieza: PZ, dibujo: { datos: pedalFig(60, { lineas: false, alt: 'Pedal de bicicleta con la biela girada 60 grados desde A' }), estado: {} } },
        { titulo: 'Dos flechas', texto: ['La línea seno es la flecha vertical que va del eje x hasta P; su valor, con signo, es la ordenada de P. La línea coseno es la flecha horizontal que va del eje y hasta P; su valor es la abscisa.'] },
        { titulo: 'El signo de cada flecha', texto: 'Hacia arriba la línea seno es positiva y hacia abajo, negativa. Hacia la derecha la línea coseno es positiva y hacia la izquierda, negativa.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mira hacia dónde apunta cada flecha, no solo cuánto mide.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: ['La biela mide 1 y gira ', TH, ' desde A. La flecha naranja va del eje x al pedal; la turquesa, del eje y al pedal.'],
      mision: { texto: 'Lleva el pedal al punto más bajo de su vuelta.', logrado: val => val.g === 270, bien: 'Listo: ahí la flecha naranja baja 1 entero, el menor valor posible.' },
      voz: 'Mira hacia dónde apunta cada flecha, no solo cuánto mide.',
      leyenda: [
        { s: TH, t: 'giro de la biela desde A' },
        { s: dO('sen'), t: 'la altura del pedal, con signo' },
        { s: dI('cos'), t: 'el avance del pedal, con signo' },
        { s: 'P', t: 'el pedal' },
      ],
      controles: [{ id: 'g', etiqueta: 'θ', color: 'c-h', min: 0, max: 360, paso: 15, inicio: 60, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: pedalFig(val.g), estado: {} }),
      lectura: val => lecturaSC(val.g),
      minimo: 3,
      arrastres: [{ id: 'pedal', etiqueta: 'el pedal P',
        donde: val => TC().enPx(pedalFig(val.g), Math.cos(val.g * PI / 180), Math.sin(val.g * PI / 180)),
        mover: (pt, val) => { let g = TC().anguloDe(pedalFig(val.g), pt); if (g < 8 && val.g > 180) g = 360; return { g: Math.max(0, Math.min(360, Math.round(g / 15) * 15)) }; } }],
    },
    predice: {
      pregunta: '¿Cuál es mayor: cos 100° o cos 170°?',
      datos: ['La biela mide 1: el pedal recorre una circunferencia trigonométrica.', '100° y 170° están en el cuadrante II.'],
      voz: 'Piensa en los números, con su signo.',
      opciones: [
        { id: 'c', texto: 'cos 100°', correcta: true },
        { id: 'largo', texto: 'cos 170°: su línea es más larga', error: 'TR12', siFuera: 'Su línea sí es más larga, pero apunta a la izquierda: −0,98 es menor que −0,17.' },
        { id: 'angulo', texto: 'cos 170°: el ángulo es mayor', error: 'TR10', siFuera: 'Sería cierto si el coseno creciera con el ángulo, pero en el II el coseno baja.' },
        // Errores reales (1 dic, mesa er-rehacer): TR13 · BT14. Weber (2005): sin un triángulo con medidas, el alumno no
        // estima ni compara un valor del coseno.
        { id: 'tabla', texto: 'No se sabe sin una tabla o calculadora', error: 'TR13', siFuera: 'Es cierto que esos cosenos no se saben de memoria. Pero la circunferencia basta: las dos flechas apuntan a la izquierda, y la de 100° es más corta, así que su número es mayor.' },
      ],
      dibujo: { datos: ct({ objeto: { tipo: 'pedal' }, rayos: [{ ang: 100, grosor: 'contorno', punta: false }, { ang: 170, grosor: 'contorno', punta: false }], rotulos: [{ x: -0.32, y: 1.2, texto: '100°' }, { x: -1.22, y: 0.36, texto: '170°' }], alt: 'Plato del pedal con los radios de 100 y de 170 grados' }), estado: {} },
      revelar: { datos: ct({ objeto: { tipo: 'pedal' }, rayos: [{ ang: 100, grosor: 'contorno', punta: false }, { ang: 170, grosor: 'contorno', punta: false }], segmentos: lineasSC(100, { sen: false, rotulos: false }).concat(lineasSC(170, { sen: false, rotulos: false })),
        rotulos: [{ x: 0.42, y: 1.2, texto: 'cos 100° ≈ −0,17', color: 'i' }, { x: -0.62, y: -0.16, texto: 'cos 170° ≈ −0,98', color: 'i' }], alt: 'Las flechas coseno de 100 y de 170 grados apuntan a la izquierda: unos −0,17 y −0,98' }), estado: {} },
      coincide: 'Coincide: −0,17 está a la derecha de −0,98 en la recta numérica.',
      noCoincide: 'Revisemos: las dos flechas apuntan a la izquierda, al lado negativo.',
    },
    mira: {
      haz: ['Pasa a 170°', 'Lleva los dos a la recta', 'Haz lo mismo con el seno'],
      pieza: PZ,
      datos: ct({
        ventana: { x: [-1.45, 1.45], y: [-1.85, 1.45] },
        rayos: [{ ang: 100, grosor: 'contorno', punta: false, desde: 1, hasta: 3 }, { ang: 170, grosor: 'contorno', punta: false, desde: 2, hasta: 3 }, { ang: 200, grosor: 'contorno', punta: false, desde: 4 }, { ang: 250, grosor: 'contorno', punta: false, desde: 4 }],
        segmentos: lineasSC(100, { sen: false, rotulos: false, desde: 1, hasta: 3 }).concat(lineasSC(170, { sen: false, rotulos: false, desde: 2, hasta: 3 }),
          [{ de: [-1, -1.6], a: [1, -1.6], grosor: 'contorno', desde: 3, hasta: 3 }], lineasSC(200, { cos: false, rotulos: false, desde: 4 }), lineasSC(250, { cos: false, rotulos: false, desde: 4 })),
        puntos: [{ x: Math.cos(100 * PI / 180), y: -1.6, color: 'i', rotulo: '−0,17', lado: 'n', desde: 3, hasta: 3 }, { x: Math.cos(170 * PI / 180), y: -1.6, color: 'i', rotulo: '−0,98', lado: 'n', desde: 3, hasta: 3 }, { x: 1, y: -1.6, rotulo: '1', lado: 'n', desde: 3, hasta: 3 }],
        rotulos: [{ x: -0.45, y: 1.2, texto: '≈ −0,17', color: 'i', desde: 1, hasta: 1 }, { x: -0.5, y: 0.3, texto: '≈ −0,98', color: 'i', desde: 2, hasta: 2 }],
        quitar: ['B′'],
        alt: 'Los cosenos de 100 y de 170 grados llevados a una recta numérica: −0,17 queda a la derecha de −0,98; después, los senos de 200 y de 250 grados',
      }),
      voz: 'Lleva cada abscisa a una recta numérica.',
      pasos: [
        { estado: { corte: 1 }, texto: 'cos 100°: la flecha es corta y apunta a la izquierda, así que su valor es negativo y cercano a 0.', ecuacion: [dI('cos 100°'), ' ≈ −0,17'] },
        { estado: { corte: 2 }, texto: 'cos 170°: la flecha es larga y también apunta a la izquierda; su valor es negativo y cercano a −1.', ecuacion: [dI('cos 170°'), ' ≈ −0,98'] },
        { estado: { corte: 3 }, texto: 'En la recta numérica, el mayor es el que queda más a la derecha: −0,17.', ecuacion: [dI('cos 170°'), ' < ', dI('cos 100°')] },
        { estado: { corte: 4 }, texto: 'Con el seno pasa lo mismo en vertical: las dos flechas bajan, y la de 250° llega más abajo, así que su seno es el menor.', ecuacion: [dO('sen 250°'), ' ≈ −0,94 < ', dO('sen 200°'), ' ≈ −0,34'] },
      ],
    },
    regla: {
      texto: 'En la C.T., la línea seno es la ordenada del extremo P del arco θ y la línea coseno, su abscisa, cada una con su signo. Por eso valen entre −1 y 1 y se comparan como números: el mayor está más arriba o más a la derecha.',
      ecuacion: ['P = (', { llave: ['cos ', TH], nota: 'abscisa', color: 'c-i' }, ', ', { llave: ['sen ', TH], nota: 'ordenada', color: 'c-o' }, ')', SEP, '−1 ≤ ', dO('sen θ'), ' ≤ 1', SEP, '−1 ≤ ', dI('cos θ'), ' ≤ 1'],
      condicion: 'el radio mide 1 y el centro está en el origen. Con un número real t vale igual: sen t es la ordenada del extremo del arco t; por eso sen 3 es positivo, porque el arco 3 termina en el II.',
      voz: 'Un largo dice cuánto; la flecha dice el signo.',
      dibujo: { pieza: PZ, datos: pedalFig(150, { alt: 'Pedal girado 150 grados: la flecha seno sube y la flecha coseno apunta a la izquierda' }), estado: {} },
    },
    mundo: MUNDO2,
    resuelve: { pieza: PZ, generar: sem => resuelveComparar(RES2[((sem % RES2.length) + RES2.length) % RES2.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Ubica P en su cuadrante y lee cada línea con su signo.',
      generar(sem) { return sinRepetir([casoCoord, casoComparar, casoRadianes][((sem % 3) + 3) % 3], sem, senoCoseno); },
    },
  };


  // ---------- Idea 3: tangente y cotangente, los cortes de OP con x = 1 y con y = 1 ----------
  // Cambia: el giro θ de la lámpara. · Permanece: la pared x = 1, que toca la C.T. en A. · Progresa: la mancha de luz T y
  // su altura con signo. · Se reserva: la pared y = 1 (la predicción: el juego no la tiene). · Debe verse: que la recta OP
  // se prolonga en los dos sentidos y que T no tiene tope.
  const VT = { x: [-1.5, 1.7], y: [-2.3, 2.3] };
  // La recta OP entera (los dos haces), hasta el borde de la figura.
  const rectaOP = (g, v = VT, extra = {}) => { const c = Math.cos(g * PI / 180), s = Math.sin(g * PI / 180), L = 6; const rec = (a, b) => [Math.max(v.x[0], Math.min(v.x[1], a)), Math.max(v.y[0], Math.min(v.y[1], b))];
    // Se recorta a la ventana sin cambiar la dirección: se busca el largo que cabe en cada sentido.
    const cabe = sg => { let l = L; for (const [lo, hi, d] of [[v.x[0], v.x[1], c], [v.y[0], v.y[1], s]]) if (Math.abs(d) > 1e-9) l = Math.min(l, ((sg * d > 0 ? hi : lo) - 0) / (sg * d)); return Math.max(0, l - 0.02); };
    void rec; return Object.assign({ de: [-cabe(-1) * c, -cabe(-1) * s], a: [cabe(1) * c, cabe(1) * s], grosor: 'contorno', discontinua: true }, extra); };
  const enVT = (v, w = VT) => Number.isFinite(v) && v >= w.y[0] + 0.15 && v <= w.y[1] - 0.15;
  const enVTx = (v, w = VT) => Number.isFinite(v) && v >= w.x[0] + 0.15 && v <= w.x[1] - 0.15;
  function tanFig(g, o = {}) {
    const tn = RZ.tan(g), ct_ = RZ.cot(g), paredes = o.paredes || ['x'], seg = [rectaOP(g)], pts = [puntoG(g)];
    if (paredes.includes('x') && o.tan !== false && enVT(tn)) {
      if (Math.abs(tn) > 1e-9) seg.push({ de: [1, 0], a: [1, tn], color: 'o', punta: Math.abs(tn) > 0.06, rotulo: Math.abs(tn) > 0.35 ? 'tan' : undefined });
      pts.push({ x: 1, y: tn, color: 'o', rotulo: 'T', lado: tn >= 0 ? 'ne' : 'se' });
    }
    if (paredes.includes('y') && o.cot !== false && enVTx(ct_)) {
      if (Math.abs(ct_) > 1e-9) seg.push({ de: [0, 1], a: [ct_, 1], color: 'i', punta: Math.abs(ct_) > 0.06, rotulo: Math.abs(ct_) > 0.45 ? 'cot' : undefined });
      pts.push({ x: ct_, y: 1, color: 'i', rotulo: 'Q', lado: ct_ >= 0 ? 'ne' : 'no' });
    }
    return ct({ ventana: VT, objeto: { tipo: 'pared', paredes, lampara: g },
      arcos: g ? [{ de: 0, a: g, r: 0.3, color: 'h', rotulo: o.rotTheta === undefined ? 'θ' : o.rotTheta }] : [],
      segmentos: o.op === false ? [] : seg.slice(o.op === false ? 1 : 0), puntos: pts, quitar: o.quitar,
      alt: o.alt || `Lámpara en el centro girada ${g} grados, frente a ${paredes.length > 1 ? 'dos paredes' : 'la pared x = 1'}; la recta OP sigue los dos haces` });
  }
  function lecturaTan(g) {
    const tn = RZ.tan(g);
    if (!Number.isFinite(tn)) return ['OP paralela a la pared: no hay T ni ', dO('tan θ')];
    if (Math.abs(tn) < 1e-9) return [dO('tan θ'), ' = 0: T está en A'];
    return [dO('tan θ'), `${igualOAprox(tn)}: T está ${fx(Math.abs(tn))} ${tn > 0 ? 'arriba' : 'debajo'} de A`];
  }
  const D3 = {
    tq: 'T = (1, tan θ) es el corte de OP con x = 1; Q = (cot θ, 1), el de OP con y = 1.',
    cociente: 'tan θ = sen θ/cos θ y cot θ = cos θ/sen θ.',
    recip: 'cot θ = 1/tan θ.',
    no: 'tan θ no existe en 90° ni en 270°; cot θ no existe en 0° ni en 180°.',
  };
  const notab3 = a => `sen ${a}° = ${exactoDe(Math.sin(a * PI / 180))}; cos ${a}° = ${exactoDe(Math.cos(a * PI / 180))}.`;
  const figT = (g, paredes = ['x'], extra = {}) => ({ pieza: PZ, datos: tanFig(g, Object.assign({ paredes }, extra)), estado: {} });

  // Ejemplos de la idea 3 (cuentas rehechas aparte en cuentas-ejemplos.js: tan y cot con Math, los cortes con la recta
  // OP calculados como intersección de rectas y cada distractor con su error).
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'La tangente de 45°', enunciado: 'Para θ = 45°, ¿en qué punto corta la recta OP a la recta x = 1?',
      datos: [D3.tq, 'tan 45° = 1.'], figura: figT(45, ['x'], { tan: false, alt: 'Recta OP a 45 grados y la recta x = 1' }),
      solucion: [{ texto: 'La altura del corte es tan 45°, y en el I es positiva:', ecuacion: ['T = (1, ', dO('1'), ')'] }],
      respuesta: ['T = (1, ', dO('1'), ')'] },
    { nivel: 1, titulo: 'La cotangente de 90°', enunciado: '¿Cuánto vale cot 90°?',
      datos: [D3.tq], figura: figT(90, ['y'], { cot: false, alt: 'Recta OP vertical, a 90 grados, y la recta y = 1' }),
      solucion: [{ texto: 'Con θ = 90°, la recta OP es el eje y, y corta la recta y = 1 justo en B(0, 1). La abscisa de Q es 0.', ecuacion: [dI('cot 90°'), ' = 0'] }],
      respuesta: [dI('cot 90°'), ' = ', neg('0')] },
    { nivel: 1, titulo: 'El signo de tan 135°', enunciado: '¿tan 135° es positiva o negativa?',
      datos: [D3.tq], figura: figT(135, ['x'], { op: false, tan: false, alt: 'Lámpara girada 135 grados, con P en el cuadrante II y la recta x = 1 a la derecha, sin la recta OP' }),
      solucion: [{ texto: 'La recta OP sube hacia la izquierda; prolongada hacia el otro lado, baja hacia la derecha y corta x = 1 debajo de A.' }],
      respuesta: [dO('tan 135°'), ' es ', neg('negativa')] },
    { nivel: 1, titulo: '¿Existe tan 90°?', enunciado: '¿Existe tan 90°?',
      datos: [D3.tq], figura: figT(90, ['x'], { alt: 'Recta OP vertical, a 90 grados, paralela a la recta x = 1' }),
      solucion: [{ texto: 'Con 90°, OP es vertical, paralela a la recta x = 1: no la corta, así que no hay T.' }],
      respuesta: [neg('No existe')] },
    { nivel: 1, titulo: 'La cotangente de 45°', enunciado: 'Para θ = 45°, ¿en qué punto corta la recta OP a la recta y = 1?',
      datos: [D3.tq, 'cot 45° = 1.'], figura: figT(45, ['y'], { cot: false, alt: 'Recta OP a 45 grados y la recta y = 1' }),
      solucion: [{ texto: 'La abscisa del corte es cot 45°, positiva en el I:', ecuacion: ['Q = (', dI('1'), ', 1)'] }],
      respuesta: ['Q = (', dI('1'), ', 1)'] },
    { nivel: 2, titulo: 'El corte en 120°', enunciado: 'Para θ = 120°, ¿en qué punto corta la recta OP a la recta x = 1?',
      datos: [D3.tq, D3.cociente, notab3(60)], figura: figT(120, ['x'], { tan: false, alt: 'Recta OP a 120 grados, prolongada, y la recta x = 1' }),
      solucion: [{ texto: 'En 120°, sen θ = √3/2 y cos θ = −1/2, porque P está a la izquierda. Su cociente:', ecuacion: [dO('tan 120°'), ' = (√3/2) ÷ (−1/2) = −√3'] },
        { texto: 'T queda √3 ≈ 1,73 debajo de A.' }],
      respuesta: ['T = (1, ', dO('−√3'), ')'] },
    { nivel: 2, titulo: 'El corte en 210°', enunciado: 'Para θ = 210°, ¿en qué punto corta la recta OP a la recta y = 1?',
      datos: [D3.tq, D3.cociente, notab3(30)], figura: figT(210, ['y'], { cot: false, alt: 'Recta OP a 210 grados, prolongada, y la recta y = 1' }),
      solucion: [{ texto: 'En 210°, cos θ = −√3/2 y sen θ = −1/2. El cociente de dos negativos es positivo:', ecuacion: [dI('cot 210°'), ' = (−√3/2) ÷ (−1/2) = √3'] }],
      respuesta: ['Q = (', dI('√3'), ', 1)'] },
    { nivel: 2, titulo: 'Dos ángulos, una recta', enunciado: '¿Cuál es mayor: tan 60° o tan 240°?',
      datos: [D3.tq], figura: { pieza: PZ, datos: ct({ ventana: VT, rayos: [{ ang: 60, grosor: 'contorno', punta: false }, { ang: 240, grosor: 'contorno', punta: false }], rectas: [{ x: 1 }], rotulos: [{ x: 0.7, y: 1.2, texto: '60°' }, { x: -0.85, y: -1.25, texto: '240°' }], alt: 'Los radios de 60 y de 240 grados, opuestos, y la recta x = 1' }), estado: {} },
      solucion: [{ texto: '60° y 240° se diferencian en 180°: sus radios están en la misma recta OP, que corta x = 1 en el mismo punto T.', ecuacion: [dO('tan 60°'), ' = ', dO('tan 240°'), ' = √3'] }],
      respuesta: [neg('Son iguales')] },
    { nivel: 2, titulo: 'La tangente de 300°', enunciado: '¿Cuánto vale tan 300°?',
      datos: [D3.tq, D3.cociente, notab3(60)], figura: figT(300, ['x'], { tan: false, alt: 'Recta OP a 300 grados y la recta x = 1' }),
      solucion: [{ texto: 'En 300°, P está abajo a la derecha: sen θ = −√3/2 y cos θ = 1/2.', ecuacion: [dO('tan 300°'), ' = (−√3/2) ÷ (1/2) = −√3'] }],
      respuesta: [dO('tan 300°'), ' = ', neg('−√3')] },
    { nivel: 2, titulo: 'Los dos cortes en 30°', enunciado: 'Para θ = 30°, ¿dónde corta la recta OP a la recta x = 1 y dónde a la recta y = 1?',
      datos: [D3.tq, D3.cociente, notab3(30)], figura: figT(30, ['x', 'y'], { tan: false, cot: false, alt: 'Recta OP a 30 grados con las rectas x = 1 y y = 1' }),
      solucion: [{ texto: 'La tangente es el cociente del seno entre el coseno, y la cotangente, el del coseno entre el seno:', ecuacion: [dO('tan 30°'), ' = (1/2) ÷ (√3/2) = √3/3', SEP, dI('cot 30°'), ' = (√3/2) ÷ (1/2) = √3'] },
        { texto: 'Las dos son positivas en el I:', ecuacion: ['T = (1, ', dO('√3/3'), ')', SEP, 'Q = (', dI('√3'), ', 1)'] }],
      respuesta: ['T = (1, ', dO('√3/3'), ') y Q = (', dI('√3'), ', 1)'] },
    { nivel: 3, titulo: 'El corte en 240°', enunciado: 'Para θ = 240°, ¿en qué punto T corta la recta OP a la recta x = 1?',
      alternativas: ['(1, √3)', '(1, −√3)', '(√3/3, 1)', '(1, √3/3)', 'No la corta'], datos: [D3.tq, D3.cociente, notab3(60)],
      solucion: [{ texto: 'En 240°, sen θ = −√3/2 y cos θ = −1/2: los dos son negativos y su cociente es positivo.', ecuacion: [dO('tan 240°'), ' = (−√3/2) ÷ (−1/2) = √3'] },
        { texto: '(1, −√3) pone el signo de P, que está abajo; (1, √3/3) usa cos ÷ sen; (√3/3, 1) es Q, el corte con y = 1; y «no la corta» pasaría solo en 90° o en 270°.' }],
      respuesta: ['T = ', neg('(1, √3)')] },
    { nivel: 3, titulo: 'Tangente −1, P abajo', enunciado: '¿Para qué ángulo θ, entre 0° y 360°, vale tan θ = −1 con P debajo del eje x?',
      alternativas: ['135°', '225°', '315°', '45°', '−45°'], datos: [D3.tq, 'tan 45° = 1.'],
      solucion: [{ texto: 'Con tan θ = −1, la recta OP corta x = 1 un radio debajo de A: OP es la recta de 135° y de 315°. Con P abajo, es 315°.', ecuacion: [TH, ' = ', dH('315°')] },
        { texto: '135° también da −1, pero P está arriba; 45° y 225° dan +1; y −45° termina en el mismo punto que 315°, pero no está entre 0° y 360°.' }],
      respuesta: [TH, ' = ', dH('315°')] },
    { nivel: 3, titulo: 'De la tangente a Q', enunciado: 'θ está en el cuadrante III y tan θ = 2. ¿En qué punto corta la recta OP a la recta y = 1?',
      alternativas: ['(2, 1)', '(−1/2, 1)', '(1, 2)', '(−2, 1)', '(1/2, 1)'], datos: [D3.tq, D3.recip],
      solucion: [{ texto: 'La abscisa de Q es cot θ = 1/tan θ, con el mismo signo que la tangente:', ecuacion: [dI('cot θ'), ' = 1 ÷ 2 = 1/2'] },
        { texto: '(2, 1) usa la tangente como abscisa; (−1/2, 1) y (−2, 1) ponen el signo de P, que está abajo a la izquierda; y (1, 2) es T, el corte con x = 1.' }],
      respuesta: ['Q = ', neg('(1/2, 1)')] },
    { nivel: 3, titulo: 'Tres tangentes en orden', enunciado: '¿Cuál es el orden de menor a mayor de tan 100°, tan 170° y tan 200°?',
      alternativas: ['tan 170° < tan 100° < tan 200°', 'tan 200° < tan 170° < tan 100°', 'tan 100° < tan 170° < tan 200°', 'tan 100° < tan 200° < tan 170°'], datos: [D3.tq],
      figura: { pieza: PZ, datos: ct({ ventana: VT, rectas: [{ x: 1 }], rayos: [100, 170, 200].map(g => ({ ang: g, grosor: 'contorno', punta: false })), puntos: [100, 170, 200].map(g => puntoG(g, `${g}°`)), alt: 'Los radios de 100, 170 y 200 grados y la recta x = 1, sin prolongar' }), estado: {} },
      solucion: [{ texto: 'Con 100°, OP es casi vertical y corta x = 1 muy abajo; con 170°, apenas debajo de A; con 200°, apenas arriba de A.', ecuacion: [dO('tan 100°'), ' ≈ −5,67 < ', dO('tan 170°'), ' ≈ −0,18 < ', dO('tan 200°'), ' ≈ 0,36'] },
        { texto: 'Poner tan 170° primero mira el largo y no el signo; el orden al revés cree que la tangente baja; y el último orden pone tan 200° debajo de tan 170°, como si su corte también quedara debajo de A.' }],
      respuesta: [neg('tan 100° < tan 170° < tan 200°')] },
    { nivel: 3, titulo: 'La luz en la pared', enunciado: 'Una lámpara está a 3 m de una pared y su haz gira 60° desde la perpendicular a la pared. ¿A qué distancia del pie de la perpendicular da la luz?',
      alternativas: ['3/2 m', '√3 m', '3√3/2 m', '3√3 m', '6 m'],
      datos: ['Con la pared a 3 m, la luz da a 3 · tan θ del pie de la perpendicular.', 'sen 60° = √3/2; cos 60° = 1/2; tan 60° = √3.'],
      solucion: [{ texto: 'Es la recta x = 1 a escala 3: la distancia es 3 por la línea tangente.', ecuacion: ['3 · tan 60° = 3√3 ≈ 5,2'] },
        { texto: '3/2 m usa el coseno; 3√3/2 m usa el seno; √3 m olvida multiplicar por 3; y 6 m es el largo del haz hasta la pared, 3 · 2, no la distancia sobre la pared.' }],
      respuesta: [neg('3√3 m'), ' ≈ 5,2 m'] },
  ];

  // «Así se resuelve»: un corte T o Q con un ángulo notable (de esta lista; «Ahora tú» no los repite: lo comprueba la
  // prueba propia).
  const RES3 = [[150, 'x'], [240, 'y'], [330, 'x'], [135, 'y'], [210, 'x'], [300, 'y'], [225, 'x'], [150, 'y']];
  const refDe = g => { const m = ((g % 360) + 360) % 360; return m <= 90 ? m : m <= 180 ? 180 - m : m <= 270 ? m - 180 : 360 - m; };
  function resuelveCorte([g, pared]) {
    const esT = pared === 'x', v = esT ? RZ.tan(g) : RZ.cot(g), e = exactoDe(v), q = cuadG(g), a = refDe(g);
    const s = exactoDe(Math.sin(g * PI / 180)), c = exactoDe(Math.cos(g * PI / 180));
    return {
      enunciado: `Para θ = ${g}°, ¿en qué punto corta la recta OP a la recta ${esT ? 'x = 1' : 'y = 1'}?`,
      datos: [D3.tq, D3.cociente, notab3(a)],
      dibujo: figT(g, [pared], { tan: false, cot: false, alt: `Recta OP a ${g} grados, prolongada, y la recta ${esT ? 'x = 1' : 'y = 1'}` }),
      pasos: [
        { tipo: 'pide', texto: [`Piden el corte ${esT ? 'T' : 'Q'} de la recta OP con la recta ${esT ? 'x = 1' : 'y = 1'}, para θ = ${g}°.`] },
        { tipo: 'datos', texto: [`${g}° termina en el ${ROM[q]}, así que P = (cos θ, sen θ) = (${c}, ${s}).`] },
        { tipo: 'regla', texto: [esT ? 'La ordenada de T es tan θ, el cociente sen θ ÷ cos θ.' : 'La abscisa de Q es cot θ, el cociente cos θ ÷ sen θ.'] },
        { tipo: 'cuentas', texto: ['Con los signos de P:'], ecuacion: [esT ? dO(`tan ${g}°`) : dI(`cot ${g}°`), ` = (${esT ? s : c}) ÷ (${esT ? c : s}) = ${e}`] },
        { tipo: 'sentido', texto: [`Comprobación: OP prolongada ${v > 0 ? (esT ? 'sube hacia la derecha' : 'sube hacia la derecha') : (esT ? 'baja hacia la derecha' : 'sube hacia la izquierda')}, así que el corte queda ${esT ? (v > 0 ? 'arriba de A' : 'debajo de A') : (v > 0 ? 'a la derecha de B' : 'a la izquierda de B')}.`] },
      ],
      respuesta: esT ? ['T = (1, ', dO(e), ')'] : ['Q = (', dI(e), ', 1)'],
    };
  }

  // «Ahora tú» de la idea 3: el corte con un notable (nivel 1), dónde queda el corte según el cuadrante (nivel 2) y Q a
  // partir de la tangente y el cuadrante (nivel 3).
  const NOT3 = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330];
  function casoCorte(rr) {
    const g = rr.uno(NOT3), esT = rr.uno([true, false]);
    if (RES3.some(([a, p]) => a === g && (p === 'x') === esT) || (g === 120 && !esT)) return null;
    const v = esT ? RZ.tan(g) : RZ.cot(g), e = exactoDe(v), o = esT ? exactoDe(RZ.cot(g)) : exactoDe(RZ.tan(g));
    const op = t => (t[0] === '−' ? t.slice(1) : `−${t}`), pt = t => (esT ? `(1, ${t})` : `(${t}, 1)`);
    return {
      pregunta: [`Para θ = ${g}°, ¿en qué punto corta la recta OP a la recta ${esT ? 'x = 1' : 'y = 1'}?`],
      datos: [D3.tq, D3.cociente, notab3(refDe(g))],
      dibujo: figT(g, [esT ? 'x' : 'y'], { tan: false, cot: false, alt: `Recta OP a ${g} grados y la recta ${esT ? 'x = 1' : 'y = 1'}` }),
      opciones: opcionesCT(pt(e), [
        { id: 'signo', texto: pt(op(e)), error: 'TR12', siFuera: `El tamaño, ${op(e).replace('−', '')}, está bien, pero el signo sale de hacia dónde va OP prolongada en ${g}°.` },
        { id: 'otra', texto: pt(o), error: 'TR11', siFuera: `${o} es ${esT ? 'cot' : 'tan'} ${g}°: el cociente al revés, que da el corte con la otra recta.` },
        { id: 'nunca', texto: 'No la corta', error: 'TRPN-TAN-CERO', siFuera: `No la cortaría si OP fuera paralela a la recta, en ${esT ? '90° o 270°' : '0° o 180°'}. En ${g}° sí la corta.` },
      ]),
      solucion: { texto: `${esT ? 'tan' : 'cot'} ${g}° = ${e}: es la ${esT ? 'ordenada de T' : 'abscisa de Q'}.`, ecuacion: [esT ? 'T' : 'Q', ` = ${pt(e)}`], dibujo: figT(g, [esT ? 'x' : 'y']) },
    };
  }
  function casoLado(rr) {
    const q = rr.ent(1, 4), esT = rr.uno([true, false]), g = 90 * (q - 1) + rr.uno([20, 35, 50, 70]), v = esT ? RZ.tan(g) : RZ.cot(g);
    const ok = esT ? (v > 0 ? 'Arriba de A' : 'Debajo de A') : (v > 0 ? 'A la derecha de B' : 'A la izquierda de B');
    const mal = esT ? (v > 0 ? 'Debajo de A' : 'Arriba de A') : (v > 0 ? 'A la izquierda de B' : 'A la derecha de B');
    const yP = Math.sin(g * PI / 180) > 0 ? 'arriba' : 'abajo', xP = Math.cos(g * PI / 180) > 0 ? 'a la derecha' : 'a la izquierda';
    return {
      pregunta: [`P es el extremo de un arco θ del cuadrante ${ROM[q]}. ¿Dónde corta la recta OP a la recta ${esT ? 'x = 1' : 'y = 1'}?`],
      datos: [D3.tq, D2.signos],
      opciones: opcionesCT(ok, [
        { id: 'lado', texto: mal, error: 'TR12', siFuera: `Fijarse en P está bien: está ${yP} y ${xP}. Pero el corte sale de prolongar OP, y su signo es el de ${esT ? 'tan θ' : 'cot θ'}, un cociente.` },
        { id: 'nunca', texto: 'No la corta', error: 'TRPN-TAN-CERO', siFuera: `No la cortaría si OP fuera paralela a la recta, y eso solo pasa en ${esT ? '90° o 270°' : '0° o 180°'}: sobre un eje, no dentro de un cuadrante.` },
        { id: 'punto', texto: esT ? 'Justo en A' : 'Justo en B', error: 'TRCT-COPIA', siFuera: `El corte cae en ${esT ? 'A solo si tan θ = 0, en 0° o 180°' : 'B solo si cot θ = 0, en 90° o 270°'}; dentro de un cuadrante no pasa.` },
      ]),
      solucion: { texto: `En el ${ROM[q]}, ${esT ? 'tan θ' : 'cot θ'} es ${v > 0 ? 'positiva' : 'negativa'}: sen θ y cos θ tienen ${v > 0 ? 'el mismo signo' : 'signos contrarios'}.`, ecuacion: [esT ? dO('tan θ') : dI('cot θ'), v > 0 ? ' > 0' : ' < 0'] },
    };
  }
  const FRS = [[3, 4], [4, 3], [2, 1], [1, 2], [5, 12], [12, 5], [2, 3], [3, 2]];
  const frt = (n, d) => `${n < 0 ? '−' : ''}${Math.abs(n)}${d === 1 ? '' : '/' + d}`;
  function casoDeTan(rr) {
    const [n, d] = rr.uno(FRS), q = rr.ent(1, 4), sg = q === 1 || q === 3 ? 1 : -1;
    if (q === 3 && n === 2 && d === 1) return null;   // es el ejemplo 13
    const tanT = frt(sg * n, d), cot = frt(sg * d, n);
    return {
      pregunta: [`θ está en el cuadrante ${ROM[q]} y tan θ = ${tanT}. ¿En qué punto corta la recta OP a la recta y = 1?`],
      datos: [D3.tq, D3.recip],
      opciones: opcionesCT(`(${cot}, 1)`, [
        { id: 'tan', texto: `(${tanT}, 1)`, error: 'TR11', siFuera: `El signo está bien, pero ${tanT} es tan θ, la altura de T; la abscisa de Q es cot θ = 1/tan θ.` },
        { id: 'signo', texto: `(${frt(-sg * d, n)}, 1)`, error: 'TR12', siFuera: `El tamaño de cot θ está bien, pero la cotangente tiene el mismo signo que la tangente, no el de una coordenada de P.` },
        { id: 'T', texto: `(1, ${tanT})`, error: 'TR11', siFuera: `Ese es T, el corte con la recta x = 1. Con la recta y = 1, la ordenada es 1 y la abscisa es cot θ.` },
      ]),
      solucion: { texto: 'La abscisa de Q es cot θ = 1/tan θ, con el mismo signo que tan θ.', ecuacion: ['Q = (', dI(cot), ', 1)'] },
    };
  }

  // «En el mundo» de la idea 3: el mapa gnomónico pone cada lugar a R · tan θ del centro (Snyder, USGS 1987). Cuentas:
  // 10 · tan 45° = 10 cm; 10 · sen 45° ≈ 7,1 cm; 10 · sec 45° ≈ 14,1 cm.
  const MUNDO3 = {
    hecho: 'En el mapa gnomónico, la ruta más corta es recta',
    parrafos: [
      'Para trazar la ruta más corta entre dos puertos lejanos, los navegantes usan un mapa especial, el gnomónico, en el que esa ruta sale como una línea recta. Se arma mirando el globo desde su centro y llevando cada lugar a una hoja plana que toca el globo en un solo punto.',
      ['Un lugar a un ángulo θ del punto de contacto cae donde la recta que sale del centro corta la hoja. Con R el radio del globo, queda a esta distancia del contacto, el centro del mapa:',
        { linea: ['R · ', dO('tan θ')] },
        'Por eso los lugares lejanos se estiran, y ningún mapa gnomónico muestra media Tierra: a 90° la recta no corta la hoja.'],
    ],
    figura: { svg: `<svg viewBox="0 0 520 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="inherit">
      <circle cx="170" cy="180" r="90" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.6" stroke-width="2"/>
      <line x1="260" y1="30" x2="260" y2="300" stroke="currentColor" stroke-opacity="0.7" stroke-width="4"/>
      <text x="270" y="50" font-size="20" fill="currentColor">hoja del mapa</text>
      <line x1="170" y1="180" x2="260" y2="180" stroke="currentColor" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="6 5"/>
      <line x1="170" y1="180" x2="260" y2="104.5" stroke="currentColor" stroke-width="2"/>
      <path d="M205 180A35 35 0 0 0 196.8 157.5" fill="none" style="stroke:var(--c-h)" stroke-width="3"/>
      <text x="212" y="170" font-size="22" font-weight="700" style="fill:var(--c-h)">θ</text>
      <circle cx="170" cy="180" r="5" fill="currentColor"/>
      <text x="160" y="205" text-anchor="end" font-size="20" fill="currentColor">centro</text>
      <circle cx="238.9" cy="122.1" r="6" fill="currentColor" fill-opacity="0.5"/>
      <text x="222" y="98" text-anchor="end" font-size="20" fill="currentColor">lugar</text>
      <circle cx="260" cy="104.5" r="6" fill="currentColor"/>
      <circle cx="260" cy="180" r="6" fill="currentColor"/>
      <line x1="272" y1="180" x2="272" y2="104.5" style="stroke:var(--c-o)" stroke-width="5"/>
      <text x="282" y="148" font-size="20" font-weight="700" style="fill:var(--c-o)">R · tan θ</text>
      <text x="270" y="210" font-size="20" fill="currentColor">contacto:</text>
      <text x="270" y="234" font-size="20" fill="currentColor">el centro del mapa</text>
      <text x="170" y="300" text-anchor="middle" font-size="20" fill="currentColor">globo</text>
    </svg>`, alt: 'Un globo y la hoja del mapa que lo toca en un punto, el centro del mapa. Una recta sale del centro del globo, pasa por un lugar a un ángulo θ del contacto y corta la hoja a una distancia R · tan θ del contacto.' },
    pregunta: {
      texto: 'Un mapa gnomónico se hace con un globo de 10 cm de radio. ¿A qué distancia del centro del mapa queda un lugar que está a 45° del punto de contacto?',
      opciones: [
        { id: 'c', texto: '10 cm', correcta: true },
        { id: 'seno', texto: 'Unos 7,1 cm', error: 'TRCT-COPIA',
          siFuera: 'Multiplicar por R está bien, pero 10 · sen 45° ≈ 7,1 es la altura del lugar sobre el globo; en la hoja se mide hasta el corte de la recta, la línea tangente.' },
        { id: 'secante', texto: 'Unos 14,1 cm', error: 'TRCT-OT',
          siFuera: 'Llegar a la hoja está bien, pero 10 · √2 ≈ 14,1 cm es el largo de la recta desde el centro del globo, no la distancia sobre la hoja.' },
      ],
      porque: 'La distancia es 10 veces tan 45°, y tan 45° vale 1: el lugar queda a 10 cm del centro del mapa, lo mismo que el radio del globo.',
    },
    fuente: 'J. P. Snyder, Map Projections: A Working Manual, USGS Professional Paper 1395 (1987), proyección gnomónica.',
  };

  const tangente = {
    id: 'lineas-tangente-cotangente',
    titulo: 'Tangente y cotangente: dos rectas',
    pregunta: '¿Dónde se lee la tangente de un ángulo en la circunferencia trigonométrica?',
    temas: ['Líneas tangente y cotangente'],
    pieza: PZ,
    aprendizaje: 'tan θ es la ordenada del corte de OP con x = 1 y cot θ, la abscisa del corte con y = 1; sin tope.',
    actividad: 'Girar una lámpara de dos haces y seguir la mancha de luz en la pared.',
    lee: {
      tarjetas: [
        { titulo: 'La lámpara del cuarto', texto: 'Vista desde arriba, una lámpara en el centro O de un cuarto gira con dos haces de luz opuestos. La pared de la derecha es larga y está a 1 m de O.',
          pieza: PZ, dibujo: { datos: tanFig(30, { tan: false, alt: 'Lámpara de dos haces en el centro, vista desde arriba, frente a la pared de la derecha' }), estado: {} } },
        { titulo: 'Una recta que roza', texto: 'La pared es la recta x = 1. Toca la circunferencia trigonométrica solo en A, sin cortarla: es tangente a la circunferencia en A.' },
        { titulo: 'La línea tangente', texto: ['La recta OP, prolongada en los dos sentidos como los dos haces, corta la pared en un punto T. El tramo de A hasta T, con signo (arriba más, abajo menos), es la línea tangente: mide ', dO('tan θ'), '.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Sigue el punto T: ¿qué pasa cuando los haces se ponen paralelos a la pared?' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: ['La lámpara gira ', TH, ' desde A. La recta OP sigue los dos haces y corta la pared x = 1 en T.'],
      mision: { texto: 'Haz que la luz marque T un metro debajo de A.', logrado: val => Math.abs(RZ.tan(val.g) + 1) < 1e-9, bien: 'Listo: T está 1 m debajo de A, así que tan θ = −1.' },
      voz: 'Sigue el punto T: sube, baja o desaparece.',
      leyenda: [
        { s: TH, t: 'giro de la lámpara desde A' },
        { s: 'T', t: 'donde la luz toca la pared x = 1' },
        { s: dO('tan'), t: 'de A hasta T, con signo' },
        { s: 'P', t: 'extremo del arco θ' },
      ],
      controles: [{ id: 'g', etiqueta: 'θ', color: 'c-h', min: 0, max: 360, paso: 15, inicio: 60, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: tanFig(val.g), estado: {} }),
      lectura: val => lecturaTan(val.g),
      minimo: 3,
      arrastres: [{ id: 'punto-p', etiqueta: 'el punto P',
        donde: val => TC().enPx(tanFig(val.g), Math.cos(val.g * PI / 180), Math.sin(val.g * PI / 180)),
        mover: (pt, val) => { let g = TC().anguloDe(tanFig(val.g), pt); if (g < 8 && val.g > 180) g = 360; return { g: Math.max(0, Math.min(360, Math.round(g / 15) * 15)) }; } }],
    },
    predice: {
      pregunta: 'Ahora mira la pared del fondo, la recta y = 1, que toca la C.T. en B. Con θ = 120°, ¿dónde da la luz en esa pared?',
      datos: ['La pared del fondo es la recta y = 1.', 'θ = 120° está en el cuadrante II.'],
      voz: 'Prolonga la recta OP en los dos sentidos antes de decidir.',
      opciones: [
        { id: 'c', texto: 'A la izquierda de B', correcta: true },
        { id: 'derecha', texto: 'A la derecha de B', error: 'TR12', siFuera: 'El largo del tramo, unos 0,58, es correcto, pero la recta OP sube hacia la izquierda: el corte cae del lado izquierdo.' },
        { id: 'nunca', texto: 'No llega a esa pared', error: 'TRPN-TAN-CERO', siFuera: 'No llegaría si los haces fueran paralelos a la pared, en 0° o 180°. Con 120° sí la alcanzan.' },
        { id: 'otra', texto: 'En la pared x = 1, debajo de A', error: 'TR11', siFuera: 'Ese es el corte con la pared de la derecha, el de la tangente. La pregunta es por la pared del fondo, y = 1.' },
      ],
      dibujo: { datos: tanFig(120, { paredes: ['y'], cot: false, op: false, rotTheta: '120°', alt: 'Lámpara girada 120 grados y la pared del fondo, la recta y = 1, que toca la circunferencia en B' }), estado: {} },
      revelar: { datos: tanFig(120, { paredes: ['y'], rotTheta: '120°', alt: 'La recta OP de 120 grados corta la pared del fondo a la izquierda de B, en Q' }), estado: {} },
      coincide: `Coincide: el corte está en x = ${fx(RZ.cot(120))}, a la izquierda de B.`,
      noCoincide: 'Revisemos: la recta OP sube hacia la izquierda.',
    },
    mira: {
      haz: ['Compara los dos triángulos', 'Traza la recta de arriba', 'Busca el corte Q', 'Prueba con 120°'],
      pieza: PZ,
      datos: ct({
        ventana: VT, objeto: { tipo: 'pared', paredes: ['x', 'y'], lampara: 40 },
        arcos: [{ de: 0, a: 40, r: 0.3, color: 'h', rotulo: '40°', hasta: 4 }, { de: 0, a: 120, r: 0.3, color: 'h', rotulo: '120°', desde: 5 }],
        segmentos: [rectaOP(40, VT, { desde: 2, hasta: 4 }), { de: [1, 0], a: [1, RZ.tan(40)], color: 'o', punta: true, rotulo: 'tan', desde: 2, hasta: 4 },
          { de: [0, 1], a: [RZ.cot(40), 1], color: 'i', punta: true, rotulo: 'cot', desde: 4, hasta: 4 },
          rectaOP(120, VT, { desde: 5 }), { de: [0, 1], a: [RZ.cot(120), 1], color: 'i', punta: true, desde: 5 }],
        puntos: [puntoG(40, 'P', { hasta: 4 }), { x: 1, y: RZ.tan(40), color: 'o', rotulo: 'T', lado: 'se', desde: 2, hasta: 4 }, { x: RZ.cot(40), y: 1, color: 'i', rotulo: 'Q', lado: 'ne', desde: 4, hasta: 4 },
          puntoG(120, 'P', { desde: 5 }), { x: RZ.cot(120), y: 1, color: 'i', rotulo: 'Q', lado: 'no', desde: 5 }],
        alt: 'Con 40 grados, la recta OP corta x = 1 en T y y = 1 en Q; con 120 grados, corta y = 1 a la izquierda de B',
      }),
      voz: 'Dos rectas fijas, una misma recta OP prolongada.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La recta x = 1 toca la C.T. solo en A: es tangente a la circunferencia.', ecuacion: ['x = 1'] },
        { estado: { corte: 2 }, texto: 'P está a cos θ del eje y y a sen θ del eje x; T está a 1 del eje y, en la misma recta OP. Por semejanza, la altura de T es:', ecuacion: [dO('tan θ'), ' = ', { frac: [dO('sen θ'), dI('cos θ')] }] },
        { estado: { corte: 3 }, texto: 'La recta y = 1 toca la C.T. solo en B: también es tangente.', ecuacion: ['y = 1'] },
        { estado: { corte: 4 }, texto: 'OP corta esa recta en Q, y la abscisa de Q es la cotangente:', ecuacion: ['Q = (', dI('cot θ'), ', 1)'] },
        { estado: { corte: 5 }, texto: 'Con 120°, OP sube hacia la izquierda y corta y = 1 a la izquierda de B: la cotangente es negativa.', ecuacion: [dI('cot 120°'), ' = −√3/3 ≈ −0,58'] },
      ],
    },
    regla: {
      texto: 'La línea tangente es la ordenada de T, donde la recta OP corta a la recta vertical que toca la C.T. en A; la línea cotangente es la abscisa de Q, donde OP corta a la horizontal que la toca en B. Llevan signo, siempre el mismo, y pueden pasar de 1.',
      ecuacion: ['T = (1, ', { llave: ['tan ', TH], nota: 'ordenada de T', color: 'c-o' }, ')', SEP, 'Q = (', { llave: ['cot ', TH], nota: 'abscisa de Q', color: 'c-i' }, ', 1)'],
      condicion: 'la recta OP corta la recta: tan θ no existe en 90° ni en 270°, donde OP es vertical, y cot θ no existe en 0° ni en 180°, donde OP es horizontal.',
      voz: 'Si OP es paralela a la recta, no hay corte: no hay valor.',
      dibujo: { pieza: PZ, datos: tanFig(55, { paredes: ['x', 'y'], rotTheta: '55°', alt: 'Recta OP de 55 grados con sus dos cortes: T en x = 1 y Q en y = 1' }), estado: {} },
    },
    mundo: MUNDO3,
    resuelve: { pieza: PZ, generar: sem => resuelveCorte(RES3[((sem % RES3.length) + RES3.length) % RES3.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Prolonga OP y decide de qué lado cae el corte.',
      generar(sem) { return sinRepetir([casoCorte, casoLado, casoDeTan][((sem % 3) + 3) % 3], sem, tangente); },
    },
  };


  // ---------- Idea 4: secante y cosecante, los cortes de la recta que toca la C.T. en P ----------
  // Cambia: el punto de roce P de la vereda. · Permanece: la pileta de radio 1 y las dos calles (los ejes). · Progresa:
  // los cruces M (con el eje x) y N (con el eje y). · Se reserva: si sec θ puede valer 0,5 (la predicción). · Debe verse:
  // que M y N nunca entran a la pileta.
  const VS = { x: [-2.25, 2.25], y: [-2.25, 2.25] };
  const enVS = v => Number.isFinite(v) && Math.abs(v) <= 2.1;
  function secFig(g, o = {}) {
    const c = Math.cos(g * PI / 180), s = Math.sin(g * PI / 180), sc = RZ.sec(g), cs = RZ.csc(g), seg = [], pts = o.sinP ? [] : [puntoG(g)];
    // La vereda: la recta que toca la C.T. en P, perpendicular a OP, recortada a la ventana.
    const L = 6, dx = -s, dy = c;
    const lim = sg => { let l = L; for (const [lo, hi, p0, d] of [[VS.x[0], VS.x[1], c, dx], [VS.y[0], VS.y[1], s, dy]]) if (Math.abs(d) > 1e-9) l = Math.min(l, ((sg * d > 0 ? hi : lo) - p0) / (sg * d)); return Math.max(0, l - 0.02); };
    if (o.vereda !== false) seg.push({ de: [c - lim(-1) * dx, s - lim(-1) * dy], a: [c + lim(1) * dx, s + lim(1) * dy], grosor: 'contorno' });
    if (o.sec !== false && enVS(sc)) { seg.push({ de: [0, 0], a: [sc, 0], color: 'i', punta: true, rotulo: o.rotulos === false ? undefined : 'sec' }); pts.push({ x: sc, y: 0, color: 'i', rotulo: 'M', lado: s >= 0 ? 's' : 'n' }); }
    if (o.csc !== false && enVS(cs)) { seg.push({ de: [0, 0], a: [0, cs], color: 'o', punta: true, rotulo: o.rotulos === false ? undefined : 'csc' }); pts.push({ x: 0, y: cs, color: 'o', rotulo: 'N', lado: c >= 0 ? 'o' : 'e' }); }
    return ct({ ventana: VS, objeto: { tipo: 'pileta' },
      arcos: g ? [{ de: 0, a: g, r: 0.3, color: 'h', rotulo: o.rotTheta === undefined ? 'θ' : o.rotTheta }] : [],
      segmentos: seg, puntos: pts.concat(o.puntos || []), rotulos: o.rotulosExtra || [], quitar: o.quitar,
      alt: o.alt || `Pileta redonda de radio 1 en el cruce de dos calles; una vereda recta la roza en P, a ${g} grados, y cruza las calles en M y N` });
  }
  function lecturaSec(g) {
    const sc = RZ.sec(g), cs = RZ.csc(g);
    if (!Number.isFinite(sc)) return ['Vereda horizontal: no cruza el eje x; ', dO('csc θ'), igualOAprox(cs)];
    if (!Number.isFinite(cs)) return ['Vereda vertical: no cruza el eje y; ', dI('sec θ'), igualOAprox(sc)];
    return [dI('sec θ'), igualOAprox(sc), ' y ', dO('csc θ'), igualOAprox(cs), '; radio 1'];
  }
  const D4 = {
    mn: 'Recta que roza la C.T. en P: corta los ejes en M(sec θ, 0) y N(0, csc θ).',
    recip: 'sec θ = 1/cos θ y csc θ = 1/sen θ.',
    rango: 'sen θ y cos θ valen entre −1 y 1.',
    no: 'sec θ no existe si cos θ = 0; csc θ no existe si sen θ = 0.',
  };
  const notab4 = a => `sen ${a}° = ${exactoDe(Math.sin(a * PI / 180))}; cos ${a}° = ${exactoDe(Math.cos(a * PI / 180))}.`;
  const figS = (g, extra = {}) => ({ pieza: PZ, datos: secFig(g, extra), estado: {} });

  // Ejemplos de la idea 4 (cuentas rehechas aparte en cuentas-ejemplos.js: 1/cos y 1/sen con Math, los cortes de la
  // tangente con los ejes calculados como intersección de rectas, y la condición de k por fuerza bruta).
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'La secante de 60°', enunciado: 'Para θ = 60°, ¿en qué punto M cruza el eje x la recta que toca la C.T. en P?',
      datos: [D4.mn, D4.recip, 'cos 60° = 1/2.'], figura: figS(60, { sec: false, csc: false, alt: 'Pileta con la vereda que la roza en P, a 60 grados' }),
      solucion: [{ texto: 'La abscisa de M es la secante, la recíproca del coseno:', ecuacion: [dI('sec 60°'), ' = 1 ÷ (1/2) = 2'] }],
      respuesta: ['M = (', dI('2'), ', 0)'] },
    { nivel: 1, titulo: 'La cosecante de 90°', enunciado: '¿Cuánto vale csc 90°?',
      datos: [D4.recip, 'sen 90° = 1.'], figura: figS(90, { csc: false, alt: 'Pileta con la vereda horizontal que la roza arriba, en B' }),
      solucion: [{ texto: 'Con P en B, la recta que toca la C.T. es horizontal y cruza el eje y justo en B.', ecuacion: [dO('csc 90°'), ' = 1 ÷ 1 = 1'] }],
      respuesta: [dO('csc 90°'), ' = ', neg('1')] },
    { nivel: 1, titulo: '¿Existe sec 90°?', enunciado: '¿Existe sec 90°?',
      datos: [D4.mn, D4.recip, 'El arco de 90° termina en B(0, 1).'], figura: figS(90, { alt: 'Pileta con la vereda horizontal que la roza en B, paralela a la calle del eje x' }),
      solucion: [{ texto: 'Con 90°, P está en B y la vereda es horizontal, paralela al eje x: no lo cruza. Además, cos 90° es la abscisa de B, que es 0, y 1 ÷ 0 no se puede calcular.' }],
      respuesta: [neg('No existe')] },
    { nivel: 1, titulo: 'La cosecante de 30°', enunciado: '¿Cuánto vale csc 30°?',
      datos: [D4.recip, 'sen 30° = 1/2.'], figura: figS(30, { sec: false, csc: false, alt: 'Pileta con la vereda que la roza en P, a 30 grados' }),
      solucion: [{ texto: 'La cosecante es la recíproca del seno:', ecuacion: [dO('csc 30°'), ' = 1 ÷ (1/2) = 2'] }],
      respuesta: [dO('csc 30°'), ' = ', neg('2')] },
    { nivel: 1, titulo: 'El signo de sec 120°', enunciado: '¿sec 120° es positiva o negativa?',
      datos: [D4.mn, D4.recip], figura: figS(120, { sec: false, csc: false, alt: 'Pileta con la vereda que la roza en P, a 120 grados, arriba a la izquierda' }),
      solucion: [{ texto: 'P está a la izquierda del eje y, y la vereda, que baja hacia la izquierda, cruza el eje x del lado negativo. Es la recíproca de cos 120°, que es negativo.' }],
      respuesta: [dI('sec 120°'), ' es ', neg('negativa')] },
    { nivel: 2, titulo: 'La secante de 135°', enunciado: '¿Cuánto vale sec 135°?',
      datos: [D4.recip, notab4(45), D2.signos], figura: figS(135, { sec: false, csc: false, alt: 'Pileta con la vereda que la roza en P, a 135 grados' }),
      solucion: [{ texto: 'En 135°, cos θ = −√2/2, porque P está a la izquierda. Su recíproca, racionalizada:', ecuacion: [dI('sec 135°'), ' = 1 ÷ (−√2/2) = −√2'] }],
      respuesta: [dI('sec 135°'), ' = ', neg('−√2')] },
    { nivel: 2, titulo: 'La cosecante de 240°', enunciado: '¿Cuánto vale csc 240°?',
      datos: [D4.recip, notab4(60), D2.signos, '1/√3 = √3/3.'], figura: figS(240, { sec: false, csc: false, alt: 'Pileta con la vereda que la roza en P, a 240 grados' }),
      solucion: [{ texto: 'En 240°, sen θ = −√3/2, porque P está abajo. Su recíproca:', ecuacion: [dO('csc 240°'), ' = 1 ÷ (−√3/2) = −2/√3'] }, { texto: 'Se racionaliza:', ecuacion: ['−2/√3 = −2√3/3'] }],
      respuesta: [dO('csc 240°'), ' = ', neg('−2√3/3')] },
    { nivel: 2, titulo: '¿Puede csc θ valer 0,8?', enunciado: '¿Existe algún θ con csc θ = 0,8?',
      datos: [D4.recip, D4.rango], figura: figS(50, { alt: 'Pileta con la vereda que la roza en P y sus cruces con las calles' }),
      solucion: [{ texto: 'Si csc θ = 0,8, el seno sería su recíproca, mayor que 1, y ningún seno pasa de 1:', ecuacion: ['1 ÷ 0,8 = 1,25 > 1'] }],
      respuesta: [neg('No existe')] },
    { nivel: 2, titulo: 'Los dos cruces en 45°', enunciado: 'Para θ = 45°, ¿dónde cruza la vereda las dos calles, es decir, dónde están M y N?',
      datos: [D4.mn, D4.recip, notab4(45)], figura: figS(45, { sec: false, csc: false, alt: 'Pileta con la vereda que la roza en P, a 45 grados' }),
      solucion: [{ texto: 'Con 45°, seno y coseno valen √2/2, así que las dos recíprocas valen √2 ≈ 1,41:', ecuacion: ['M = (', dI('√2'), ', 0) y N = (0, ', dO('√2'), ')'] }],
      respuesta: ['M = (', dI('√2'), ', 0) y N = (0, ', dO('√2'), ')'] },
    { nivel: 2, titulo: 'La secante de 300°', enunciado: '¿Cuánto vale sec 300°?',
      datos: [D4.recip, notab4(60), D2.signos], figura: figS(300, { sec: false, csc: false, alt: 'Pileta con la vereda que la roza en P, a 300 grados' }),
      solucion: [{ texto: 'En 300°, P está a la derecha: cos θ = 1/2. Su recíproca:', ecuacion: [dI('sec 300°'), ' = 1 ÷ (1/2) = 2'] }],
      respuesta: [dI('sec 300°'), ' = ', neg('2')] },
    { nivel: 3, titulo: '¿Cuál puede ser la secante?', enunciado: '¿Cuál de estos números puede ser el valor de sec θ?',
      alternativas: ['0,5', '−1,5', '0', '−0,9', '0,99'], datos: [D4.recip, D4.rango],
      solucion: [{ texto: 'La secante vale −1 o menos, o 1 o más, porque es la recíproca de un número entre −1 y 1. Solo −1,5 cumple: su coseno sería', ecuacion: ['1 ÷ (−1,5) ≈ −0,67'] },
        { texto: '0,5, −0,9 y 0,99 están entre −1 y 1: pedirían un coseno mayor que 1 en tamaño; 0 no puede ser recíproca de ningún número.' }],
      respuesta: [dI('sec θ'), ' = ', neg('−1,5')] },
    { nivel: 3, titulo: 'Los valores de k', enunciado: 'Si sec θ = (2k − 1)/3, ¿para qué valores de k existe θ?',
      alternativas: ['−1 ≤ k ≤ 2', 'k ≥ 2', 'k < −1 o k > 2', '−2 ≤ k ≤ 1', 'k ≤ −1 o k ≥ 2'], datos: [D4.recip, D4.rango, 'k es un número real.'],
      solucion: [{ texto: 'La secante tiene que ser −1 o menos, o 1 o más:', ecuacion: ['(2k − 1)/3 ≤ −1  o  (2k − 1)/3 ≥ 1'] },
        { texto: 'De la primera, 2k − 1 ≤ −3, así que k ≤ −1; de la segunda, 2k − 1 ≥ 3, así que k ≥ 2.' },
        { texto: '−1 ≤ k ≤ 2 trata la secante como un coseno; k ≥ 2 olvida los negativos; k < −1 o k > 2 deja fuera −1 y 2, que dan sec θ = −1 y 1; −2 ≤ k ≤ 1 despeja mal.' }],
      respuesta: [neg('k ≤ −1 o k ≥ 2')] },
    { nivel: 3, titulo: 'La vereda y la calle', enunciado: 'Una pileta redonda tiene 4 m de radio y una vereda recta la roza en P, con θ = 60°. ¿A qué distancia del centro cruza la vereda la calle horizontal?',
      alternativas: ['8 m', '2 m', '8√3/3 m', '4√3 m', '4 m'], datos: ['Con radio 4 m, la vereda cruza la calle horizontal a 4 · sec θ del centro.', 'sen 60° = √3/2; cos 60° = 1/2; tan 60° = √3.'],
      solucion: [{ texto: 'Es la línea secante a escala 4:', ecuacion: ['4 · sec 60° = 4 · 2 = 8'] },
        { texto: '2 m usa el coseno, 4 · 1/2; 8√3/3 m usa la cosecante; 4√3 m, la tangente; y 4 m es el borde de la pileta, por donde la vereda no cruza la calle.' }],
      respuesta: [neg('8 m')] },
    { nivel: 3, titulo: 'Tres recíprocas en los ejes', enunciado: 'Calcula E = sec 180° + csc 270° + sec 0°.',
      alternativas: ['3', '1', '−2', '−1', '0'], datos: [D4.recip, 'A(1, 0), B(0, 1), A′(−1, 0) y B′(0, −1).'],
      solucion: [{ texto: 'cos 180° = −1, sen 270° = −1 y cos 0° = 1; sus recíprocas son −1, −1 y 1:', ecuacion: ['E = −1 + (−1) + 1 = −1'] },
        { texto: '3 toma los tres positivos; 1 usa sec 180° = 1; −2 olvida sec 0°; y 0 toma csc 270° como 0, el coseno de 270°.' }],
      respuesta: ['E = ', neg('−1')] },
    { nivel: 3, titulo: 'Las dos negativas', enunciado: '¿En qué cuadrante son negativas a la vez sec θ y csc θ?',
      alternativas: ['En el I', 'En el II', 'En el III', 'En el IV', 'En ninguno'], datos: [D4.recip, D2.signos],
      solucion: [{ texto: 'Cada recíproca tiene el signo de su razón: hacen falta coseno y seno negativos, y eso pasa en el III, abajo a la izquierda.' },
        { texto: 'En el I las dos son positivas; en el II solo la secante es negativa; en el IV, solo la cosecante; por eso «en ninguno» no va.' }],
      respuesta: [neg('En el III')] },
  ];

  // «Así se resuelve»: el valor de sec θ o csc θ con un notable, con su signo y su corte (lista propia).
  const RES4 = [['csc', 210], ['sec', 135], ['csc', 315], ['sec', 240], ['csc', 120], ['sec', 330], ['csc', 225], ['sec', 150]];
  function resuelveRecip([fn, g]) {
    const esSec = fn === 'sec', v = RZ[fn](g), e = exactoDe(v), base = esSec ? 'cos' : 'sen', bv = exactoDe(RZ[base](g)), col = esSec ? dI : dO;
    return {
      enunciado: `¿Cuánto vale ${fn} ${g}°, y dónde queda ${esSec ? 'M' : 'N'}?`,
      datos: [D4.mn, D4.recip, notab4(refDe(g)), D2.signos],
      dibujo: figS(g, { sec: false, csc: false, alt: `Pileta con la vereda que la roza en P, a ${g} grados` }),
      pasos: [
        { tipo: 'pide', texto: [`Piden ${fn} ${g}°: ${esSec ? 'la abscisa de M, donde la vereda cruza el eje x' : 'la ordenada de N, donde la vereda cruza el eje y'}.`] },
        { tipo: 'datos', texto: [`${g}° termina en el ${ROM[cuadG(g)]}, así que ${base} ${g}° = ${bv}.`] },
        { tipo: 'regla', texto: [`${esSec ? 'La secante es la recíproca del coseno' : 'La cosecante es la recíproca del seno'}, con su mismo signo.`] },
        { tipo: 'cuentas', texto: ['Se divide 1 entre ese valor y se racionaliza si hace falta:'], ecuacion: [col(`${fn} ${g}°`), ` = 1 ÷ (${bv}) = ${e}`] },
        { tipo: 'sentido', texto: [`Comprobación: ${e} ${Math.abs(v) >= 1 ? 'está fuera del tramo de −1 a 1' : ''}, así que ${esSec ? 'M' : 'N'} queda fuera de la pileta, ${v > 0 ? (esSec ? 'a la derecha' : 'arriba') : (esSec ? 'a la izquierda' : 'abajo')} de O.`] },
      ],
      respuesta: [col(`${fn} ${g}°`), ' = ', neg(e)],
    };
  }

  // «Ahora tú» de la idea 4: el valor con su signo (nivel 1), qué valores puede tomar (nivel 2) y la condición de k para
  // que exista θ (nivel 3).
  function casoRecip(rr) {
    const fn = rr.uno(['sec', 'csc']), g = rr.uno(NOT3);
    if (RES4.some(([f, a]) => f === fn && a === g)) return null;
    if ((fn === 'sec' && [60, 135, 300].includes(g)) || (fn === 'csc' && [30, 240].includes(g))) return null;
    const v = RZ[fn](g), e = exactoDe(v), base = fn === 'sec' ? 'cos' : 'sen', bv = exactoDe(RZ[base](g)), otra = exactoDe(RZ[fn === 'sec' ? 'csc' : 'sec'](g));
    const op = t => (t[0] === '−' ? t.slice(1) : `−${t}`);
    return {
      pregunta: [`¿Cuánto vale ${fn} ${g}°?`],
      datos: [D4.recip, notab4(refDe(g)), D2.signos],
      opciones: opcionesCT(e, [
        { id: 'signo', texto: op(e), error: 'TR12', siFuera: `El tamaño está bien, pero ${fn} ${g}° tiene el signo de ${base} ${g}° = ${bv}.` },
        { id: 'base', texto: bv, error: 'REC-INVERSA', siFuera: `${bv} es ${base} ${g}°, el punto de partida; ${fn} es su recíproca: 1 ÷ (${bv}).` },
        { id: 'otra', texto: otra, error: 'TR11', siFuera: `${otra} es ${fn === 'sec' ? 'csc' : 'sec'} ${g}°: la recíproca de la otra razón.` },
      ]),
      solucion: { texto: `${fn} es la recíproca de ${base}, con su mismo signo.`, ecuacion: [(fn === 'sec' ? dI : dO)(`${fn} ${g}°`), ` = 1 ÷ (${bv}) = ${e}`], dibujo: figS(g) },
    };
  }
  function casoPuede(rr) {
    const fn = rr.uno(['sec', 'csc', 'sen', 'cos']), grande = fn === 'sec' || fn === 'csc';
    const dentro = [-0.9, -0.7, -0.4, -0.2, 0.3, 0.5, 0.6, 0.8], fuera = [-2.5, -1.8, -1.3, 1.2, 1.5, 2, 3];
    const bien = rr.uno(grande ? fuera : dentro), malos = [];
    while (malos.length < 3) { const m = rr.uno(grande ? dentro : fuera); if (!malos.includes(m)) malos.push(m); }
    const rec = { sec: 'cos', csc: 'sen', sen: 'csc', cos: 'sec' }[fn];
    return {
      pregunta: [`¿Cuál de estos valores puede tomar ${fn} θ?`],
      datos: [D4.recip, D4.rango],
      opciones: opcionesCT(fx(bien), malos.map((m, i) => ({ id: `d${i}`, texto: fx(m), error: grande ? 'TRCT-RANGO' : 'TR12',
        siFuera: grande ? `${fx(m)} sería posible para ${rec} θ, que vale entre −1 y 1; ${fn} θ es su recíproca: −1 o menos, o 1 o más.` : `${fx(m)} sería posible para ${rec} θ, su recíproca; ${fn} θ es una coordenada de P y vale entre −1 y 1.` }))),
      solucion: { texto: grande ? `${fn} θ es la recíproca de un número entre −1 y 1: queda fuera de ese tramo.` : `${fn} θ es una coordenada de P: entre −1 y 1.`, ecuacion: grande ? [`${fn} θ ≤ −1  o  ${fn} θ ≥ 1`] : [`−1 ≤ ${fn} θ ≤ 1`] },
    };
  }
  // sec θ (o csc θ) = (a·k + b)/c: existe θ si (a·k + b)/c ≤ −1 o ≥ 1, es decir, k ≤ (−c − b)/a o k ≥ (c − b)/a.
  const KS = [];
  for (const a of [1, 2, 3]) for (const b of [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) for (const c of [2, 3, 4, 5]) {
    const lo = (-c - b) / a, hi = (c - b) / a;
    if (Number.isInteger(lo) && Number.isInteger(hi) && !(a === 2 && b === -1 && c === 3)) KS.push([a, b, c, lo, hi]);
  }
  const kTxt = (a, b, c) => `(${a === 1 ? '' : a}k ${b < 0 ? '−' : '+'} ${Math.abs(b)})/${c}`;
  const ent = n => String(n).replace('-', '−');
  function casoK(rr) {
    const fn = rr.uno(['sec', 'csc']), [a, b, c, lo, hi] = rr.uno(KS);
    return {
      pregunta: [`Si ${fn} θ = ${kTxt(a, b, c)}, ¿para qué valores de k existe θ?`],
      datos: [D4.recip, D4.rango, 'k es un número real.'],
      opciones: opcionesCT(`k ≤ ${ent(lo)} o k ≥ ${ent(hi)}`, [
        { id: 'como-cos', texto: `${ent(lo)} ≤ k ≤ ${ent(hi)}`, error: 'TRCT-RANGO', siFuera: `Despejar está bien, pero eso pide ${fn} θ entre −1 y 1, como un ${fn === 'sec' ? 'coseno' : 'seno'}; ${fn} θ vale −1 o menos, o 1 o más.` },
        { id: 'un-lado', texto: `k ≥ ${ent(hi)}`, error: 'TR12', siFuera: `La condición ${fn} θ ≥ 1 está bien, pero ${fn} θ también puede ser −1 o menos: falta k ≤ ${ent(lo)}.` },
        { id: 'estricta', texto: `k < ${ent(lo)} o k > ${ent(hi)}`, error: 'TRCT-BORDE', siFuera: `Los dos lados están bien, pero ${fn} θ sí puede valer −1 o 1: con k = ${ent(lo)} o k = ${ent(hi)} existe θ.` },
      ]),
      solucion: { texto: `${fn} θ ≤ −1 da k ≤ ${ent(lo)}, y ${fn} θ ≥ 1 da k ≥ ${ent(hi)}.`, ecuacion: [`${kTxt(a, b, c)} ≤ −1  o  ${kTxt(a, b, c)} ≥ 1`] },
    };
  }

  // «En el mundo» de la idea 4: un satélite geoestacionario está a unos 6,6 radios terrestres del centro, en el corte M
  // de la recta que roza la Tierra; sec θ ≈ 6,6 da θ ≈ 81°. Cuentas: 42 164 ÷ 6378 ≈ 6,61; acos(1/6,61) ≈ 81,3°.
  const MUNDO4 = (() => {
    const k = 42164 / 6378, th = Math.acos(1 / k) * 180 / PI;
    return {
      hecho: 'Los satélites geoestacionarios no ven los polos',
      parrafos: [
        `Los satélites geoestacionarios giran sobre el ecuador a unos 42 200 km del centro de la Tierra, unos ${fx(k, 1)} radios terrestres. El GOES-19, un satélite del clima, está casi en el meridiano de Lima, a 75,2° oeste. El borde de lo que ve lo marcan las rectas que salen del satélite y rozan la Tierra en un punto P.`,
        ['Cada recta toca la Tierra en P, y el satélite está donde la recta corta el plano del ecuador. Con el radio terrestre como 1 y θ la latitud de P:',
          { linea: [dI('sec θ'), ` ≈ ${fx(k, 1)}, así que `, dI('cos θ'), ` ≈ ${fx(1 / k, 2)} y θ ≈ ${fx(th, 0)}°`] },
          `Por eso esos satélites no ven más allá de unos ${fx(th, 0)}° de latitud, y las zonas cercanas a los polos necesitan satélites en otras órbitas.`],
      ],
      figura: { svg: `<svg viewBox="0 0 520 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="inherit">
      <circle cx="80" cy="150" r="60" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.7" stroke-width="2"/>
      <line x1="80" y1="150" x2="470" y2="150" stroke="currentColor" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="6 5"/>
      <line x1="476" y1="150" x2="89.1" y2="90.7" stroke="currentColor" stroke-width="2"/>
      <line x1="476" y1="150" x2="89.1" y2="209.3" stroke="currentColor" stroke-width="2"/>
      <line x1="80" y1="150" x2="89.1" y2="90.7" stroke="currentColor" stroke-opacity="0.6" stroke-width="2"/>
      <path d="M102 150A22 22 0 0 0 83.3 128.2" fill="none" style="stroke:var(--c-h)" stroke-width="3"/>
      <text x="104" y="136" font-size="22" font-weight="700" style="fill:var(--c-h)">θ</text>
      <circle cx="89.1" cy="90.7" r="5" fill="currentColor"/>
      <text x="98" y="78" font-size="20" font-weight="700" fill="currentColor">P</text>
      <rect x="466" y="141" width="20" height="18" rx="3" fill="currentColor"/>
      <text x="476" y="128" text-anchor="middle" font-size="20" fill="currentColor">satélite</text>
      <line x1="80" y1="262" x2="476" y2="262" style="stroke:var(--c-i)" stroke-width="4"/>
      <line x1="80" y1="254" x2="80" y2="270" style="stroke:var(--c-i)" stroke-width="2"/>
      <line x1="476" y1="254" x2="476" y2="270" style="stroke:var(--c-i)" stroke-width="2"/>
      <text x="280" y="290" text-anchor="middle" font-size="20" font-weight="700" style="fill:var(--c-i)">sec θ ≈ 6,6 radios</text>
      <text x="280" y="140" text-anchor="middle" font-size="18" fill="currentColor" fill-opacity="0.8">plano del ecuador</text>
      <text x="80" y="238" text-anchor="middle" font-size="20" fill="currentColor">Tierra</text>
    </svg>`, alt: 'La Tierra de radio 1 y un satélite sobre el plano del ecuador, a unos 6,6 radios del centro. Las dos rectas que salen del satélite rozan la Tierra en P, a una latitud θ: lo que queda más allá de P no se ve.' },
      pregunta: {
        texto: 'Un satélite más bajo está sobre el ecuador a 2 radios terrestres del centro. ¿Hasta qué latitud llega su vista?',
        opciones: [
          { id: 'c', texto: 'Hasta 60°', correcta: true },
          { id: 'seno', texto: 'Hasta 30°', error: 'TR11',
            siFuera: 'Usar la recíproca está bien, pero 30° sale de un seno de 1/2. Aquí el satélite está en el eje del ecuador: es la secante, y cos θ = 1/2 da 60°.' },
          { id: 'polo', texto: 'Hasta el polo, 90°', error: 'TRCT-RANGO',
            siFuera: 'Es cierto que cuanto más lejos está el satélite, más ve. Pero para ver el polo, sec θ tendría que ser infinita: a 90° la recta no corta el plano del ecuador.' },
        ],
        porque: 'Si sec θ vale 2, cos θ vale 1/2, y eso pasa con θ = 60°: el satélite ve hasta 60° de latitud.',
      },
      fuente: 'ESA, «Geostationary orbit»: órbita de 42 164 km de radio; ecuador de 6378 km; NOAA NESDIS (7 abr 2025): GOES-19 en 75,2° O.',
    };
  })();

  const secante = {
    id: 'lineas-secante-cosecante',
    titulo: 'Secante y cosecante: los cortes',
    pregunta: '¿Puede la secante de un ángulo valer 0,5?',
    temas: ['Líneas secante y cosecante'],
    pieza: PZ,
    aprendizaje: 'La recta que roza la C.T. en P corta los ejes en sec θ y csc θ, siempre fuera de la C.T.',
    actividad: 'Mover una vereda que roza una pileta redonda y ver dónde cruza las calles.',
    lee: {
      tarjetas: [
        { titulo: 'La pileta de la plaza', texto: 'En la plaza, dos calles se cruzan justo en el centro O de una pileta redonda; tomamos su radio como 1. Una vereda recta pasa rozando la pileta en un solo punto, P.',
          pieza: PZ, dibujo: { datos: secFig(50, { sec: false, csc: false, alt: 'Pileta redonda en el cruce de dos calles, con una vereda recta que la roza en P' }), estado: {} } },
        { titulo: 'Una tangente', texto: 'La vereda es tangente a la circunferencia en P: la toca solo ahí y forma un ángulo recto con el radio OP.' },
        { titulo: 'Dos cruces', texto: ['La vereda cruza la calle horizontal, el eje x, en un punto M, y la vertical, el eje y, en un punto N. La abscisa de M, con signo, es la línea secante: ', dI('sec θ'), '. La ordenada de N es la línea cosecante: ', dO('csc θ'), '.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cuando P pasa de un cuadrante a otro, ¿qué cruce se cambia de lado?' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: ['La vereda roza la pileta en P, girado ', TH, ' desde A. Cruza la calle horizontal en M y la vertical en N.'],
      mision: { texto: 'Haz que la vereda cruce la calle horizontal 2 a la izquierda de O.', logrado: val => Math.abs(RZ.sec(val.g) + 2) < 1e-9, bien: 'Listo: M está 2 a la izquierda de O, así que sec θ = −2.' },
      voz: 'Mueve P por toda la vuelta y sigue los dos cruces, M y N.',
      leyenda: [
        { s: TH, t: 'giro de P desde A' },
        { s: 'P', t: 'donde la vereda roza la pileta' },
        { s: 'M', t: 'cruce con la calle horizontal (eje x)' },
        { s: 'N', t: 'cruce con la calle vertical (eje y)' },
        { s: dI('sec'), t: 'de O hasta M, con signo' },
        { s: dO('csc'), t: 'de O hasta N, con signo' },
      ],
      controles: [{ id: 'g', etiqueta: 'θ', color: 'c-h', min: 0, max: 360, paso: 15, inicio: 30, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: secFig(val.g), estado: {} }),
      lectura: val => lecturaSec(val.g),
      minimo: 3,
      arrastres: [{ id: 'punto-p', etiqueta: 'el punto P',
        donde: val => TC().enPx(secFig(val.g), Math.cos(val.g * PI / 180), Math.sin(val.g * PI / 180)),
        mover: (pt, val) => { let g = TC().anguloDe(secFig(val.g), pt); if (g < 8 && val.g > 180) g = 360; return { g: Math.max(0, Math.min(360, Math.round(g / 15) * 15)) }; } }],
    },
    predice: {
      pregunta: '¿Existe algún ángulo θ con sec θ = 0,5?',
      datos: ['El radio de la pileta mide 1.', 'cos 60° = 0,5.'],
      voz: 'Piensa dónde caería M en la calle horizontal.',
      opciones: [
        { id: 'c', texto: 'No, para ningún θ', correcta: true },
        { id: 'sesenta', texto: 'Sí: θ = 60°', error: 'REC-INVERSA', siFuera: 'Que cos 60° vale 0,5 está bien recordado, pero la secante es su recíproca: sec 60° vale 2, el doble del radio.' },
        { id: 'cerca', texto: 'Sí: un θ cercano a 90°', error: 'TRCT-RANGO', siFuera: 'Cerca de 90° el coseno se acerca a 0, y la secante crece sin tope: M se aleja, no se acerca a O.' },
      ],
      dibujo: { datos: secFig(0, { vereda: false, sec: false, csc: false, sinP: true, puntos: [{ x: 0.5, y: 0, rotulo: '0,5', lado: 's', abierto: true }], quitar: [], alt: 'Pileta de radio 1 con el punto 0,5 marcado en la calle horizontal, dentro de la pileta' }), estado: {} },
      revelar: { datos: secFig(60, { puntos: [{ x: 0.5, y: 0, rotulo: '0,5', lado: 'n', abierto: true }], csc: false, alt: 'Con cos θ = 0,5 (θ = 60°), la vereda cruza la calle horizontal en M = 2, fuera de la pileta' }), estado: {} },
      coincide: 'Coincide: la vereda que roza la pileta nunca cruza las calles por dentro.',
      noCoincide: 'Revisemos: con cos θ = 0,5, M queda en 2, fuera de la pileta.',
    },
    mira: {
      haz: ['Busca el ángulo recto', 'Despeja OM', 'Haz lo mismo hacia arriba', 'Prueba con 60°'],
      pieza: PZ,
      datos: ct({
        ventana: VS, objeto: { tipo: 'pileta' },
        arcos: [{ de: 0, a: 60, r: 0.3, color: 'h', rotulo: '60°' }],
        segmentos: [{ de: [0, 0], a: [0.5, Math.sqrt(3) / 2], grosor: 'contorno', rotulo: '1', desde: 1 },
          { de: [2, 0], a: [0, 2 / Math.sqrt(3)], grosor: 'contorno', desde: 2 },
          { de: [0, 0], a: [2, 0], color: 'i', punta: true, desde: 3 },
          { de: [0, 0], a: [0, 2 / Math.sqrt(3)], color: 'o', punta: true, desde: 4 }],
        puntos: [puntoG(60), { x: 2, y: 0, color: 'i', rotulo: 'M', lado: 's', desde: 3 }, { x: 0, y: 2 / Math.sqrt(3), color: 'o', rotulo: 'N', lado: 'o', desde: 4 }],
        alt: 'Con 60 grados: el radio OP mide 1, la vereda es perpendicular a OP y cruza el eje x en M = 2 y el eje y en N',
      }),
      voz: 'El radio y la vereda forman un ángulo recto.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El radio OP mide 1, el radio de la pileta.', ecuacion: ['OP = 1'] },
        { estado: { corte: 2 }, texto: 'La vereda toca la pileta en P y es perpendicular al radio OP: el triángulo OPM tiene su ángulo recto en P.', ecuacion: ['OP ⟂ PM'] },
        { estado: { corte: 3 }, texto: 'En ese triángulo, cos θ es el cateto OP entre la hipotenusa OM. Despejando OM sale la secante:', ecuacion: ['OM = ', { frac: ['1', dI('cos θ')] }, ' = ', dI('sec θ')] },
        { estado: { corte: 4 }, texto: 'Igual con el eje y: ON es la recíproca del seno, la cosecante.', ecuacion: ['ON = ', { frac: ['1', dO('sen θ')] }, ' = ', dO('csc θ')] },
        { estado: { corte: 4 }, texto: 'Como cos θ vale entre −1 y 1, su recíproca vale −1 o menos, o 1 o más: M nunca entra a la pileta. Con θ = 60°:', ecuacion: [dI('sec 60°'), ' = 1 ÷ 0,5 = 2'] },
      ],
    },
    regla: {
      texto: 'La recta que toca la C.T. en P corta el eje x en M y el eje y en N. La abscisa de M es la secante y la ordenada de N, la cosecante, con su signo. Son recíprocas de números entre −1 y 1: valen −1 o menos, o 1 o más.',
      ecuacion: ['M = (', { llave: ['sec ', TH], nota: 'abscisa de M', color: 'c-i' }, ', 0)', SEP, 'N = (0, ', { llave: ['csc ', TH], nota: 'ordenada de N', color: 'c-o' }, ')', SEP,
        dI('sec θ'), ' = ', { frac: ['1', dI('cos θ')] }, SEP, dO('csc θ'), ' = ', { frac: ['1', dO('sen θ')] }, SEP, dI('sec θ'), ' ≤ −1  o  ', dI('sec θ'), ' ≥ 1'],
      condicion: 'el coseno o el seno no es 0: sec θ no existe en 90° ni en 270°, donde la recta es horizontal, y csc θ no existe en 0° ni en 180°. Cada una tiene el signo de su recíproca.',
      voz: 'La recíproca de un número entre −1 y 1 queda fuera de ese tramo.',
      dibujo: { pieza: PZ, datos: secFig(150, { rotTheta: '150°', alt: 'Vereda que roza la pileta en P, a 150 grados: M queda a la izquierda, fuera de la pileta, y N arriba' }), estado: {} },
    },
    mundo: MUNDO4,
    resuelve: { pieza: PZ, generar: sem => resuelveRecip(RES4[((sem % RES4.length) + RES4.length) % RES4.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero la razón de base; la recíproca lleva su signo.',
      generar(sem) { return sinRepetir([casoRecip, casoPuede, casoK][((sem % 3) + 3) % 3], sem, secante); },
    },
  };


  // ---------- Idea 5: cómo varía cada línea, y entre qué valores queda ----------
  // Cambia: el cuadrante y la línea (seno o coseno). · Permanece: el aerogenerador y la C.T. · Progresa: la línea al
  // entrar (punteada) y al salir (llena) del cuadrante. · Se reserva: la tangente en el II (la predicción; el control no
  // la ofrece). · Debe verse: que una línea que se acorta puede estar creciendo si es negativa.
  const VAR = {
    sen: [[0, 1], [1, 0], [0, -1], [-1, 0]], cos: [[1, 0], [0, -1], [-1, 0], [0, 1]],
    tan: [[0, Infinity], [-Infinity, 0], [0, Infinity], [-Infinity, 0]], cot: [[Infinity, 0], [0, -Infinity], [Infinity, 0], [0, -Infinity]],
    sec: [[1, Infinity], [-Infinity, -1], [-1, -Infinity], [Infinity, 1]], csc: [[Infinity, 1], [1, Infinity], [-Infinity, -1], [-1, -Infinity]],
  };
  const vtx = v => (v === Infinity ? '+∞' : v === -Infinity ? '−∞' : String(v).replace('-', '−'));
  function tramoFig(fn, q, o = {}) {
    const g0 = 90 * (q - 1) + 22, g1 = 90 * q - 22, col = fn === 'sen' ? 'o' : 'i';
    const ln = (g, disc) => { const x = Math.cos(g * PI / 180), y = Math.sin(g * PI / 180);
      return fn === 'sen' ? { de: [x, 0], a: [x, y], color: col, punta: true, discontinua: disc } : { de: [0, y], a: [x, y], color: col, punta: true, discontinua: disc }; };
    return ct({ objeto: { tipo: 'molino', aspa: g1 },
      arcos: [{ de: g0, a: g1, r: 1, espiral: 0, color: 'h' }],
      segmentos: [ln(g0, true), ln(g1, false)],
      puntos: [puntoG(g0, '', { abierto: true }), puntoG(g1, 'P', { color: 'h' })],
      alt: o.alt || `Aerogenerador: la punta P de un aspa recorre el cuadrante ${ROM[q]}; la línea ${fn === 'sen' ? 'seno' : 'coseno'} punteada al entrar y llena al salir` });
  }
  const D5 = {
    varia: ['Seno en 0°, 90°, 180°, 270° y 360°: 0, 1, 0, −1 y 0.', 'Coseno en 0°, 90°, 180°, 270° y 360°: 1, 0, −1, 0 y 1.'],
    tan: 'La tangente pasa de −∞ a +∞ en cada media vuelta; no existe en 90° ni en 270°.',
    cot: 'La cotangente pasa de +∞ a −∞ en cada media vuelta; no existe en 0° ni en 180°.',
    inter: '⟨a; b⟩: los números entre a y b, sin a ni b.',
    signo: 'Al multiplicar una desigualdad por un número negativo, el orden se invierte.',
    recip: 'sec θ = 1/cos θ.',
  };
  const iv = (a, b) => `⟨${ent(a)}; ${ent(b)}⟩`;

  // Ejemplos de la idea 5 (cuentas rehechas aparte en cuentas-ejemplos.js: la variación con Math en una malla de cada
  // cuadrante, los intervalos de cada expresión por fuerza bruta y cada distractor con su error).
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'El seno en el I', enunciado: '¿Cómo varía sen θ cuando θ va de 0° a 90°?',
      datos: [...D5.varia], figura: conCT({ arcos: [{ de: 0, a: 90, r: 1, espiral: 0, color: 'h' }], alt: 'Circunferencia trigonométrica con el primer cuadrante marcado' }),
      solucion: [{ texto: 'P sube de A hasta B: su altura pasa de 0 a 1 sin bajar nunca.', ecuacion: [dO('sen θ'), ': 0 → 1'] }],
      respuesta: [neg('Crece, de 0 a 1')] },
    { nivel: 1, titulo: 'El coseno en el II', enunciado: '¿Cómo varía cos θ cuando θ va de 90° a 180°?',
      datos: [...D5.varia], figura: conCT({ arcos: [{ de: 90, a: 180, r: 1, espiral: 0, color: 'h' }], alt: 'Circunferencia trigonométrica con el segundo cuadrante marcado' }),
      solucion: [{ texto: 'P va de B a A′: se corre hacia la izquierda, y su abscisa pasa de 0 a −1.', ecuacion: [dI('cos θ'), ': 0 → −1'] }],
      respuesta: [neg('Decrece, de 0 a −1')] },
    { nivel: 1, titulo: '¿Dónde crece el seno?', enunciado: '¿En qué cuadrantes crece sen θ?',
      datos: [...D5.varia], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'El seno sube de −1, en B′, a 1, en B: eso pasa en el IV, de −1 a 0, y en el I, de 0 a 1.' }],
      respuesta: [neg('En el IV y en el I')] },
    { nivel: 1, titulo: 'El seno en el II', enunciado: 'θ está en el cuadrante II. ¿Entre qué valores está sen θ?',
      datos: [...D5.varia, D5.inter], figura: conCT({ arcos: [{ de: 90, a: 180, r: 1, espiral: 0, color: 'h' }], alt: 'Circunferencia trigonométrica con el segundo cuadrante marcado' }),
      solucion: [{ texto: 'En el II el seno decrece de 1 a 0; dentro del cuadrante no toca ninguno de los dos valores.', ecuacion: [dO('sen θ'), ' ∈ ⟨0; 1⟩'] }],
      respuesta: [dO('sen θ'), ' ∈ ', neg('⟨0; 1⟩')] },
    { nivel: 1, titulo: 'La cotangente en el I', enunciado: '¿Cómo varía cot θ cuando θ va de 0° a 90°?',
      datos: [D5.cot, 'cot 90° = 0.'], figura: conCT({ arcos: [{ de: 0, a: 90, r: 1, espiral: 0, color: 'h' }], rectas: [{ y: 1 }], alt: 'Circunferencia trigonométrica con el primer cuadrante y la recta y = 1' }),
      solucion: [{ texto: 'Cerca de 0°, la recta OP es casi horizontal y corta y = 1 muy lejos a la derecha; en 90°, la corta en B.', ecuacion: [dI('cot θ'), ': +∞ → 0'] }],
      respuesta: [neg('Decrece, de +∞ a 0')] },
    { nivel: 2, titulo: 'El coseno en el III', enunciado: '¿Cómo varía cos θ cuando θ va de 180° a 270°?',
      datos: [...D5.varia], figura: conCT({ arcos: [{ de: 180, a: 270, r: 1, espiral: 0, color: 'h' }], alt: 'Circunferencia trigonométrica con el tercer cuadrante marcado' }),
      solucion: [{ texto: 'La flecha coseno se acorta, pero es negativa: pasa de −1 a 0, y eso es subir en la recta numérica.', ecuacion: [dI('cos θ'), ': −1 → 0'] }],
      respuesta: [neg('Crece, de −1 a 0')] },
    { nivel: 2, titulo: 'El coseno en el IV', enunciado: 'θ está en el cuadrante IV. ¿Entre qué valores está cos θ?',
      datos: [...D5.varia, D5.inter], figura: conCT({ arcos: [{ de: 270, a: 360, r: 1, espiral: 0, color: 'h' }], alt: 'Circunferencia trigonométrica con el cuarto cuadrante marcado' }),
      solucion: [{ texto: 'En el IV el coseno crece de 0, en B′, a 1, en A, sin tocarlos.', ecuacion: [dI('cos θ'), ' ∈ ⟨0; 1⟩'] }],
      respuesta: [dI('cos θ'), ' ∈ ', neg('⟨0; 1⟩')] },
    { nivel: 2, titulo: 'Una expresión en el I', enunciado: 'θ está en el cuadrante I. ¿Entre qué valores está 2 sen θ + 1?',
      datos: [...D5.varia, D5.inter], figura: conCT({ arcos: [{ de: 0, a: 90, r: 1, espiral: 0, color: 'h' }], alt: 'Circunferencia trigonométrica con el primer cuadrante marcado' }),
      solucion: [{ texto: 'En el I, 0 < sen θ < 1. Se multiplica por 2 y se suma 1 en los tres lados:', ecuacion: ['0 < ', dO('sen θ'), ' < 1  ⟹  1 < 2', dO('sen θ'), ' + 1 < 3'] }],
      respuesta: [neg('⟨1; 3⟩')] },
    { nivel: 2, titulo: 'La tangente en el IV', enunciado: '¿Cómo varía tan θ cuando θ va de 270° a 360°?',
      datos: [D5.tan, 'tan 360° = 0.'], figura: conCT({ ventana: { x: [-1.3, 1.6], y: [-3, 1.3] }, arcos: [{ de: 270, a: 360, r: 1, espiral: 0, color: 'h' }], rectas: [{ x: 1 }], alt: 'Circunferencia trigonométrica con el cuarto cuadrante y la recta x = 1' }),
      solucion: [{ texto: 'Poco después de 270°, OP es casi vertical y corta x = 1 muy abajo; al llegar a 360°, la corta en A. El corte sube todo el tiempo.', ecuacion: [dO('tan θ'), ': −∞ → 0'] }],
      respuesta: [neg('Crece, de −∞ a 0')] },
    { nivel: 2, titulo: 'Los dos bajan', enunciado: '¿En qué cuadrante decrecen a la vez sen θ y cos θ?',
      datos: [...D5.varia], figura: conCT({ alt: 'Circunferencia trigonométrica con los puntos A, B, A′ y B′' }),
      solucion: [{ texto: 'De B a A′, P baja y se corre a la izquierda: el seno va de 1 a 0 y el coseno, de 0 a −1.' }],
      respuesta: [neg('En el II')] },
    { nivel: 3, titulo: 'Una expresión con coseno', enunciado: 'θ está en el cuadrante II. ¿Entre qué valores está E = 3 − 2 cos θ?',
      alternativas: ['⟨1; 3⟩', '⟨1; 5⟩', '⟨3; 4⟩', '⟨3; 5⟩', '[3; 5]'], datos: [...D5.varia, D5.inter, D5.signo],
      solucion: [{ texto: 'En el II, −1 < cos θ < 0. Al multiplicar por −2 el orden se invierte, y luego se suma 3:', ecuacion: ['0 < −2', dI('cos θ'), ' < 2  ⟹  3 < E < 5'] },
        { texto: '⟨1; 3⟩ multiplica por 2 en vez de −2, sin el signo; ⟨1; 5⟩ usa todo el tramo de −1 a 1; ⟨3; 4⟩ olvida el 2; y [3; 5] incluye los extremos, que no se alcanzan dentro del cuadrante.' }],
      respuesta: ['E ∈ ', neg('⟨3; 5⟩')] },
    { nivel: 3, titulo: 'El máximo de la secante', enunciado: 'θ va de 120° a 180°, con los dos extremos. ¿Cuál es el mayor valor de sec θ?',
      alternativas: ['−1', '2', '−2', '1', 'No tiene máximo'], datos: [D5.recip, 'cos 120° = −1/2; cos 180° = −1.'],
      solucion: [{ texto: 'La secante en los dos extremos del tramo, como recíproca del coseno:', ecuacion: [dI('sec 120°'), ' = 1 ÷ (−1/2) = −2', SEP, dI('sec 180°'), ' = 1 ÷ (−1) = −1'] },
        { texto: 'En ese tramo el coseno decrece, así que la secante, su recíproca del mismo signo, crece de −2 a −1:', ecuacion: [dI('sec θ'), ': −2 → −1'] },
        { texto: '2 y −2 miran el tamaño 2, no el valor con signo; 1 olvida que sec 180° es negativa; y «no tiene máximo» falla, porque 180° entra en el tramo.' }],
      respuesta: [neg('−1'), ', en θ = 180°'] },
    { nivel: 3, titulo: 'Crecen y son negativas', enunciado: '¿En qué cuadrante sen θ y tan θ son negativas y las dos crecen?',
      alternativas: ['En el I', 'En el III', 'En el II', 'En ninguno', 'En el IV'], datos: [...D5.varia, D5.tan],
      solucion: [{ texto: 'En el IV el seno sube de −1 a 0 y la tangente, de −∞ a 0: las dos son negativas y crecen.' },
        { texto: 'En el I crecen, pero son positivas; en el II el seno decrece; en el III la tangente es positiva y el seno decrece; por eso «en ninguno» tampoco va.' }],
      respuesta: [neg('En el IV')] },
    { nivel: 3, titulo: 'Dos cuadrantes y un borde', enunciado: 'θ está entre 90° y 270°, sin esos dos valores. ¿Entre qué valores está E = 2 cos θ + 3?',
      alternativas: ['⟨1; 3⟩', '[1; 3⟩', '⟨3; 5⟩', '[1; 3]', '⟨1; 5⟩'], datos: [...D5.varia, D5.inter, '[a; b⟩: los números desde a, con a, hasta b, sin b.'],
      solucion: [{ texto: 'De 90° a 270°, el coseno baja de 0 a −1, en 180°, y vuelve a subir a 0. Toma el −1, porque 180° está dentro, pero no el 0, porque 90° y 270° quedan fuera:', ecuacion: ['−1 ≤ ', dI('cos θ'), ' < 0'] },
        { texto: 'Se multiplica por 2 y se suma 3 en los tres lados; el factor es positivo y el orden se queda:', ecuacion: ['1 ≤ 2', dI('cos θ'), ' + 3 < 3'] },
        { texto: '⟨1; 3⟩ deja fuera el 1, que sí se alcanza en 180°; [1; 3] incluye el 3, que pediría cos θ = 0; ⟨3; 5⟩ toma el coseno positivo; y ⟨1; 5⟩ usa todo el tramo de −1 a 1.' }],
      respuesta: ['E ∈ ', neg('[1; 3⟩')] },
    { nivel: 3, titulo: 'De 90° a 270°', enunciado: '¿Cómo varía cos θ cuando θ va de 90° a 270°?',
      alternativas: ['Siempre decrece', 'Crece hasta 180° y después decrece', 'Decrece hasta 180° y después crece', 'Siempre crece', 'Decrece hasta 180° y después se queda en −1'], datos: [...D5.varia],
      solucion: [{ texto: 'De 90° a 180° el coseno baja de 0 a −1; de 180° a 270° sube de −1 a 0. Cambia de sentido en A′.', ecuacion: [dI('cos θ'), ': 0 → −1 → 0'] },
        { texto: '«Siempre decrece» mira solo el II; «siempre crece», solo el III; «crece y después decrece» lee la variación al revés; y el coseno no se queda en −1, porque P sigue girando.' }],
      respuesta: [neg('Decrece hasta 180° y después crece')] },
  ];

  // Expresiones E = a · f(θ) + b con θ en un cuadrante (San Marcos 2023-I).
  const intervaloDe = (fn, q) => { const [x, y] = VAR[fn][q - 1]; return [Math.min(x, y), Math.max(x, y)]; };
  const exprTxt = (a, fn, b) => {
    const t = `${a === 1 ? '' : a === -1 ? '−' : ent(a) + ' '}${fn} θ`;
    return b === 0 ? t : `${t} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
  };
  // «Así se resuelve»: la expresión con su intervalo (lista propia; «Ahora tú» no la repite).
  const RES5 = [['cos', 3, 2, -1], ['sen', 1, -3, 2], ['cos', 2, 2, 1], ['sen', 4, -2, 3], ['cos', 1, 3, -2], ['sen', 2, 3, 1], ['cos', 4, -3, 1], ['sen', 3, 2, -2]];
  function resuelveExpr([fn, q, a, b]) {
    const [lo, hi] = intervaloDe(fn, q), e1 = a * lo + b, e2 = a * hi + b, m = Math.min(e1, e2), M = Math.max(e1, e2), col = fn === 'sen' ? dO : dI;
    return {
      enunciado: `θ está en el cuadrante ${ROM[q]}. ¿Entre qué valores está E = ${exprTxt(a, fn, b)}?`,
      datos: [...D5.varia, D5.inter, D5.signo],
      dibujo: conCT({ arcos: [{ de: 90 * (q - 1), a: 90 * q, r: 1, espiral: 0, color: 'h' }], alt: `Circunferencia trigonométrica con el cuadrante ${ROM[q]} marcado` }),
      pasos: [
        { tipo: 'pide', texto: [`Piden los valores que toma E = ${exprTxt(a, fn, b)} cuando θ recorre el cuadrante ${ROM[q]}, sin sus bordes.`] },
        { tipo: 'datos', texto: [`En el ${ROM[q]}, ${fn} θ va de ${ent(VAR[fn][q - 1][0])} a ${ent(VAR[fn][q - 1][1])}, sin tocarlos:`], ecuacion: [`${ent(lo)} < `, col(`${fn} θ`), ` < ${ent(hi)}`] },
        { tipo: 'regla', texto: [`Se hace la misma cuenta en los tres lados: por ${ent(a)} y después ${b < 0 ? 'menos' : 'más'} ${Math.abs(b)}. ${a < 0 ? 'Como el factor es negativo, el orden se invierte.' : 'El factor es positivo: el orden se queda.'}`] },
        { tipo: 'cuentas', texto: ['Con los dos extremos:'], ecuacion: [`${ent(a)} · ${lo < 0 ? `(${ent(lo)})` : ent(lo)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${ent(a * lo + b)}`, SEP, `${ent(a)} · ${hi < 0 ? `(${ent(hi)})` : ent(hi)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${ent(a * hi + b)}`] },
        { tipo: 'sentido', texto: [`Comprobación: con θ en la mitad del cuadrante, ${fn} θ ≈ ${fx(RZ[fn](90 * q - 45))} y E ≈ ${fx(a * RZ[fn](90 * q - 45) + b)}, que está entre ${ent(m)} y ${ent(M)}.`] },
      ],
      respuesta: ['E ∈ ', neg(iv(m, M))],
    };
  }

  // «Ahora tú» de la idea 5: cómo varía una línea en un cuadrante (nivel 1), entre qué valores está (nivel 2) y el
  // intervalo de una expresión, con la trampa de no invertir el orden (nivel 3, San Marcos 2023-I).
  const txtVar = (c, x, y) => `${c ? 'Crece' : 'Decrece'}, de ${vtx(x)} a ${vtx(y)}`;
  function casoVaria(rr) {
    const fn = rr.uno(['sen', 'cos', 'tan', 'cot']), q = rr.ent(1, 4);
    if (fn === 'tan' && q === 2) return null;   // es la predicción
    const [a, b] = VAR[fn][q - 1], crece = b > a;
    const abs = v => (Math.abs(v) === Infinity ? Infinity : Math.abs(v));
    return {
      pregunta: [`En el cuadrante ${ROM[q]}, ¿cómo varía ${fn} θ?`],
      datos: fn === 'tan' ? [D5.tan] : fn === 'cot' ? [D5.cot] : D5.varia,
      opciones: opcionesCT(txtVar(crece, a, b), [
        { id: 'sentido', texto: txtVar(!crece, b, a), error: 'TRCT-SENTIDO', siFuera: `Los extremos son correctos, pero θ avanza en sentido antihorario: se entra con ${vtx(a)} y se sale con ${vtx(b)}.` },
        { id: 'abs', texto: txtVar(abs(b) > abs(a), abs(a), abs(b)), error: 'TR12', siFuera: 'Ese sería el largo de la flecha, sin signo. El valor de la línea lleva su signo.' },
        { id: 'max', texto: 'Crece y luego decrece', error: 'TRCT-MAXIMO', siFuera: `Eso pasa a lo largo de una vuelta, pero dentro del ${ROM[q]} ${fn} θ va en un solo sentido.` },
      ]),
      solucion: { texto: `Al entrar al ${ROM[q]} vale ${vtx(a)} y al salir, ${vtx(b)}.`, ecuacion: [`${fn} θ: ${vtx(a)} → ${vtx(b)}`] },
    };
  }
  function casoEntre(rr) {
    const fn = rr.uno(['sen', 'cos']), q = rr.ent(1, 4);
    if ((fn === 'sen' && q === 2) || (fn === 'cos' && q === 4)) return null;   // son ejemplos
    const [lo, hi] = intervaloDe(fn, q), sin = v => Math.abs(v);
    const absI = iv(Math.min(sin(lo), sin(hi)), Math.max(sin(lo), sin(hi)));
    return {
      pregunta: [`θ está en el cuadrante ${ROM[q]}. ¿Entre qué valores está ${fn} θ?`],
      datos: [...D5.varia, D5.inter],
      opciones: opcionesCT(iv(lo, hi), [
        { id: 'abs', texto: absI, error: 'TR12', siFuera: `Los tamaños están bien, pero en el ${ROM[q]} ${fn} θ ${lo < 0 ? 'es negativo' : 'es positivo'}: el signo cambia el intervalo.` },
        { id: 'todo', texto: iv(-1, 1), error: 'TRCT-RANGO', siFuera: `Es cierto que ${fn} θ vale entre −1 y 1 en toda la vuelta, pero dentro de un solo cuadrante queda en un tramo más chico.` },
        { id: 'cerrado', texto: `[${ent(lo)}; ${ent(hi)}]`, error: 'TRCT-BORDE', siFuera: `Los extremos son los del ${ROM[q]}, pero dentro del cuadrante no se alcanzan: van sin corchetes.` },
      ]),
      solucion: { texto: `En el ${ROM[q]}, ${fn} θ va de ${ent(VAR[fn][q - 1][0])} a ${ent(VAR[fn][q - 1][1])}, sin tocarlos.`, ecuacion: [`${ent(lo)} < ${fn} θ < ${ent(hi)}`] },
    };
  }
  function casoExpr(rr) {
    const fn = rr.uno(['sen', 'cos']), q = rr.ent(1, 4), a = rr.uno([-3, -2, 2, 3]), b = rr.uno([-2, -1, 1, 2, 3, 4]);
    if (RES5.some(([f, qq, aa, bb]) => f === fn && qq === q && aa === a && bb === b)) return null;
    if ((fn === 'cos' && q === 2 && a === -2 && b === 3) || (fn === 'sen' && q === 3 && a === 2 && b === -1) || (fn === 'sen' && q === 1 && a === 2 && b === 1)) return null;
    const [lo, hi] = intervaloDe(fn, q), E = x => a * x + b, ok = iv(Math.min(E(lo), E(hi)), Math.max(E(lo), E(hi)));
    const A = Math.abs(a), sinInv = iv(A * lo + b, A * hi + b);
    const sinSig = (() => { const l = Math.min(Math.abs(lo), Math.abs(hi)), h = Math.max(Math.abs(lo), Math.abs(hi)); return iv(Math.min(E(l), E(h)), Math.max(E(l), E(h))); })();
    return {
      pregunta: [`θ está en el cuadrante ${ROM[q]}. ¿Entre qué valores está E = ${exprTxt(a, fn, b)}?`],
      datos: [...D5.varia, D5.inter, D5.signo],
      opciones: opcionesCT(ok, [
        { id: 'invierte', texto: sinInv, error: 'TRCT-INVIERTE', siFuera: `Partir de ${ent(lo)} < ${fn} θ < ${ent(hi)} está bien, pero el factor es ${ent(a)}: al multiplicar por un negativo, el orden se invierte.` },
        { id: 'signo', texto: sinSig, error: 'TR12', siFuera: `Operar en los dos extremos está bien, pero en el ${ROM[q]} ${fn} θ ${lo < 0 ? 'es negativo' : 'es positivo'}: el tramo de partida es ⟨${ent(lo)}; ${ent(hi)}⟩.` },
        { id: 'todo', texto: iv(b - A, b + A), error: 'TRCT-RANGO', siFuera: `Ese es el tramo de E en toda la vuelta, con ${fn} θ de −1 a 1. En el ${ROM[q]}, ${fn} θ queda entre ${ent(lo)} y ${ent(hi)}.` },
        { id: 'cerrado', texto: ok.replace('⟨', '[').replace('⟩', ']'), error: 'TRCT-BORDE', siFuera: 'Los extremos están bien calculados, pero dentro del cuadrante no se alcanzan: el intervalo es abierto.' },
      ]),
      solucion: { texto: `En el ${ROM[q]}, ${ent(lo)} < ${fn} θ < ${ent(hi)}. Por ${ent(a)}${a < 0 ? ' (el orden se invierte)' : ''} y ${b < 0 ? 'menos' : 'más'} ${Math.abs(b)}:`, ecuacion: [`E ∈ ${ok}`] },
    };
  }

  // «En el mundo» de la idea 5: la marea sube y baja como un seno; de la bajamar a la pleamar solo sube (NOAA; DHN).
  const MUNDO5 = {
    hecho: 'Después de la bajamar, el mar solo sube',
    parrafos: [
      'En los puertos del Perú, el nivel del mar sube y baja dos veces al día, por la atracción de la Luna y del Sol. Entre una bajamar y la pleamar siguiente pasan unas 6 horas, y después otras 6 hasta la bajamar que sigue.',
      ['Se describe, de forma aproximada, con un ángulo θ que da una vuelta por ciclo: el nivel respecto del nivel medio sigue a sen θ, con la pleamar en 90°.',
        { linea: ['nivel del mar ∝ ', dO('sen θ')] },
        'Como la bajamar queda en 270°, de la bajamar a la pleamar, en el IV y el I, el seno solo crece: el agua sube sin bajar.'],
    ],
    pregunta: {
      texto: 'Si el ciclo de la marea va en θ = 200°, ¿qué está haciendo el mar?',
      opciones: [
        { id: 'c', texto: 'Baja, y está debajo de su nivel medio', correcta: true },
        { id: 'sube', texto: 'Sube, porque ya pasó la media vuelta', error: 'TRCT-SENTIDO',
          siFuera: 'Es cierto que pasó la media vuelta, de 180°. Pero en el III el seno sigue bajando hasta −1, en 270°: la bajamar todavía no llega.' },
        { id: 'arriba', texto: 'Baja, y está arriba de su nivel medio', error: 'TR12',
          siFuera: 'Que el mar baja está bien, pero en el III el seno es negativo: el agua ya está debajo de su nivel medio.' },
      ],
      porque: 'En el III, de 180° a 270°, el seno es negativo y decrece de 0 a −1: el mar está debajo de su nivel medio y sigue bajando hasta la bajamar.',
    },
    fuente: 'NOAA Ocean Service, «Tides and Water Levels»; Dirección de Hidrografía y Navegación del Perú: mareas semidiurnas en la costa.',
  };

  const variacion = {
    id: 'variacion-cuadrantes',
    titulo: 'Cómo varía cada línea',
    pregunta: '¿Cómo cambia cada línea mientras el arco avanza, y entre qué valores queda?',
    temas: ['Variación de las líneas por cuadrante'],
    pieza: PZ,
    aprendizaje: 'En cada cuadrante, cada línea crece o decrece entre su valor al entrar y al salir; con eso se acota una expresión.',
    actividad: 'Mirar la punta de un aspa entrar y salir de cada cuadrante.',
    lee: {
      tarjetas: [
        { titulo: 'El aerogenerador', texto: 'Las aspas de un aerogenerador giran alrededor de su eje. Tomamos el largo de un aspa como 1: su punta P recorre una circunferencia trigonométrica.',
          pieza: PZ, dibujo: { datos: tramoFig('sen', 1, { alt: 'Aerogenerador con la punta P de un aspa en el primer cuadrante' }), estado: {} } },
        { titulo: 'Crecer y decrecer', texto: 'Mientras θ avanza en sentido antihorario, una línea es creciente si su valor aumenta y decreciente si disminuye. Se mira el número con su signo, no el largo de la flecha.' },
        { titulo: 'Al entrar y al salir', texto: 'En el juego, la flecha punteada es la línea cuando la punta entra al cuadrante, y la llena, cuando sale de él.' },
        { titulo: 'Qué mirar al jugar', texto: '¿En qué cuadrantes sube la punta? ¿En cuáles se corre a la derecha?' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Elige un cuadrante y una línea. La punta del aspa recorre ese cuadrante: compara la flecha punteada, al entrar, con la llena, al salir.',
      mision: { texto: 'Encuentra el cuadrante donde el seno y el coseno crecen los dos.', logrado: val => val.q === 4, bien: 'Listo: en el IV, seno de −1 a 0 y coseno de 0 a 1.' },
      voz: 'Pregunta si el número sube o baja, no si la flecha se alarga.',
      leyenda: [
        { s: 'P', t: 'la punta del aspa, al salir' },
        { s: dO('sen'), t: 'la altura de la punta, con signo' },
        { s: dI('cos'), t: 'su avance, con signo' },
        { s: 'punteada', t: 'la línea al entrar al cuadrante' },
        { s: 'llena', t: 'la línea al salir del cuadrante' },
      ],
      controles: [
        { id: 'q', etiqueta: 'Cuadrante', opciones: [{ valor: 1, texto: 'I' }, { valor: 2, texto: 'II' }, { valor: 3, texto: 'III' }, { valor: 4, texto: 'IV' }] },
        { id: 'fn', etiqueta: 'Línea', opciones: [{ valor: 'sen', texto: 'seno' }, { valor: 'cos', texto: 'coseno' }] },
      ],
      dibujo: val => ({ datos: tramoFig(val.fn, val.q), estado: {} }),
      lectura: val => { const [a, b] = VAR[val.fn][val.q - 1]; return [val.fn === 'sen' ? dO('sen') : dI('cos'), ` ${b > a ? 'crece' : 'decrece'}: de ${vtx(a)} al entrar a ${vtx(b)} al salir`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En el cuadrante II, de 90° a 180°, ¿cómo varía tan θ?',
      datos: ['El cuadrante II va de 90° a 180°.', 'La línea tangente se mide sobre la recta x = 1.'],
      voz: 'Recuerda dónde está la recta x = 1 y hacia dónde va el corte.',
      opciones: [
        { id: 'c', texto: 'Crece, de −∞ a 0', correcta: true },
        { id: 'largo', texto: 'Decrece: su línea se acorta', error: 'TR12', siFuera: 'Su línea sí se acorta, pero es negativa: de −5 a −1 el número sube.' },
        { id: 'copia', texto: 'Decrece, como el seno en el II', error: 'TRCT-COPIA', siFuera: 'El seno sí decrece en el II, pero la tangente se lee en otra recta, con otro corte.' },
        { id: 'sentido', texto: 'Decrece, de 0 a −∞', error: 'TRCT-SENTIDO', siFuera: 'Los extremos son correctos, pero al avanzar de 90° a 180° se entra con −∞ y se sale con 0.' },
      ],
      dibujo: { datos: ct({ ventana: { x: [-1.3, 1.6], y: [-3, 1.3] }, rectas: [{ x: 1 }], arcos: [{ de: 90, a: 180, r: 1, espiral: 0, color: 'h', rotulo: 'II' }], alt: 'Cuadrante II marcado y la recta x = 1' }), estado: {} },
      revelar: { datos: ct({ ventana: { x: [-1.3, 1.6], y: [-3, 1.3] }, rectas: [{ x: 1 }], arcos: [{ de: 90, a: 180, r: 1, espiral: 0, color: 'h' }],
        segmentos: [110, 135, 160].map(g => ({ de: [Math.cos(g * PI / 180) * 0.0, 0], a: [1, RZ.tan(g)], grosor: 'contorno', discontinua: true })),
        puntos: [110, 135, 160].map(g => ({ x: 1, y: RZ.tan(g), color: 'o', rotulo: `${g}°: ${fx(RZ.tan(g))}`, lado: 'e' })),
        alt: 'Tangentes de 110, 135 y 160 grados en la recta x = 1: unos −2,75, −1 y −0,36; suben hacia 0' }), estado: {} },
      coincide: 'Coincide: el corte T sube desde muy abajo hasta A.',
      noCoincide: 'Revisemos: los puntos T van subiendo hacia A.',
    },
    mira: {
      haz: ['Avanza a 135°', 'Acércate a 180°', 'Mira entre qué valores queda', 'Cambia el signo del factor'],
      pieza: PZ,
      datos: ct({
        ventana: { x: [-1.3, 1.6], y: [-3, 1.3] }, rectas: [{ x: 1 }],
        rayos: [110, 135, 160].map((g, i) => ({ ang: g, grosor: 'contorno', punta: false, desde: i + 1 })),
        segmentos: [110, 135, 160].map((g, i) => ({ de: [0, 0], a: [1, RZ.tan(g)], grosor: 'cuadricula', discontinua: true, desde: i + 1 })),
        puntos: [110, 135, 160].map((g, i) => ({ x: 1, y: RZ.tan(g), color: 'o', rotulo: fx(RZ.tan(g)), lado: 'e', desde: i + 1 })),
        alt: 'Tangentes de 110, 135 y 160 grados en la recta x = 1: unos −2,75, −1 y −0,36, cada una más arriba',
      }),
      voz: 'Sigue el punto T: ¿sube o baja?',
      pasos: [
        { estado: { corte: 1 }, texto: 'Poco después de 90°, la recta OP es casi vertical y corta x = 1 muy abajo.', ecuacion: [dO('tan 110°'), ` ≈ ${fx(RZ.tan(110))}`] },
        { estado: { corte: 2 }, texto: 'En 135°, el corte ya subió.', ecuacion: [dO('tan 135°'), ' = −1'] },
        { estado: { corte: 3 }, texto: 'Cerca de 180°, el corte llega casi a A. La flecha se acortó, pero el número subió: la tangente crece en el II.', ecuacion: [dO('tan 160°'), ` ≈ ${fx(RZ.tan(160))}`] },
        { estado: { corte: 3 }, texto: 'Con θ dentro de un cuadrante, una línea queda entre sus valores al entrar y al salir. Con el seno en el I y la cuenta 2 sen θ + 1:', ecuacion: ['0 < ', dO('sen θ'), ' < 1  ⟹  1 < 2', dO('sen θ'), ' + 1 < 3'] },
        { estado: { corte: 3 }, texto: 'Si el factor es negativo, el orden se invierte: con el coseno en el I, entre 0 y 1, la cuenta −3 cos θ queda entre −3 y 0.', ecuacion: ['0 < ', dI('cos θ'), ' < 1  ⟹  −3 < −3', dI('cos θ'), ' < 0'] },
      ],
    },
    regla: {
      texto: 'Mientras θ avanza, cada línea crece o decrece en todo un cuadrante, entre su valor al entrar y su valor al salir; crecer es aumentar con signo. Si θ está dentro de un cuadrante, la línea queda entre esos dos valores, sin tocarlos: en un intervalo abierto.',
      ecuacion: ['I: ', dO('sen'), ' 0 → 1; ', dI('cos'), ' 1 → 0', SEP, 'II: ', dO('sen'), ' 1 → 0; ', dI('cos'), ' 0 → −1', SEP, 'III: ', dO('sen'), ' 0 → −1; ', dI('cos'), ' −1 → 0', SEP, 'IV: ', dO('sen'), ' −1 → 0; ', dI('cos'), ' 0 → 1', SEP,
        dO('tan'), ' crece y ', dI('cot'), ' decrece en los cuatro'],
      condicion: 'θ avanza en sentido antihorario y se queda dentro de un cuadrante, sin llegar a sus bordes.',
      voz: 'Leamos el número con su signo, no el largo de la flecha.',
    },
    mundo: MUNDO5,
    resuelve: { pieza: PZ, generar: sem => resuelveExpr(RES5[((sem % RES5.length) + RES5.length) % RES5.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Escribe el valor al entrar y al salir; después, opera.',
      generar(sem) { return sinRepetir([casoVaria, casoEntre, casoExpr][((sem % 3) + 3) % 3], sem, variacion); },
    },
  };


  // ---------- Idea 6: las áreas se miden con largos ----------
  // Cambia: el giro θ de P, de 0° a 180° (P arriba del eje x). · Permanece: la ventana redonda de radio 1 m y la base OA.
  // Progresa: el vidrio OAP y su altura. · Se reserva: P debajo del eje x (la predicción: el control no llega). · Debe
  // verse: que la altura es un largo, y que un largo nunca es negativo.
  const VA = { x: [-1.45, 1.45], y: [-1.45, 1.45] };
  const PO = { x: 0, y: 0, rotulo: 'O', lado: 'so' };
  function areaFig(g, o = {}) {
    const c = Math.cos(g * PI / 180), s = Math.sin(g * PI / 180), seg = [];
    if (o.altura !== false && Math.abs(s) > 1e-9) seg.push({ de: [c, 0], a: [c, s], color: 'o', discontinua: o.alturaDisc === true, rotulo: o.rotAltura });
    return ct({ ventana: VA, objeto: { tipo: 'ventana' },
      poligonos: [{ puntos: [[0, 0], [1, 0], [c, s]], color: 'f' }],
      arcos: g ? [{ de: 0, a: g, r: 0.25, color: 'h', rotulo: o.rotTheta === undefined ? 'θ' : o.rotTheta }] : [],
      segmentos: seg, puntos: [PO, puntoG(g)], quitar: ['A′', 'B', 'B′'],
      alt: o.alt || `Ventana redonda de radio 1 m con el vidrio de color OAP; P está a ${g} grados y su altura sobre el eje x va en naranja` });
  }
  function lecturaArea(g) {
    const s = Math.sin(g * PI / 180);
    if (Math.abs(s) < 1e-9) return ['P sobre el eje x: no hay vidrio; área = 0'];
    return ['altura', igualOAprox(s), '; área = altura ÷ 2', igualOAprox(s / 2), ' m²'];
  }
  // Las figuras de los ejercicios: un triángulo con vértices en la C.T. (y en T si hace falta).
  const VERT = { O: [0, 0], A: [1, 0], B: [0, 1], 'A′': [-1, 0], 'B′': [0, -1] };
  function triFig(tri, g, o = {}) {
    const P = [Math.cos(g * PI / 180), Math.sin(g * PI / 180)], T = [1, RZ.tan(g)];
    const vs = tri === 'OAT' ? [VERT.O, VERT.A, T] : tri.replace('′', "'").match(/[A-Z]'?/g).map(v => (v === 'P' ? P : VERT[v.replace("'", '′')]));
    const extra = tri === 'OAT' ? [{ x: 1, y: T[1], rotulo: 'T', lado: T[1] > 0 ? 'ne' : 'se', color: 'o' }] : [];
    return { pieza: PZ, datos: ct({ ventana: tri === 'OAT' ? { x: [-1.45, 1.6], y: [-2, 2] } : VA, poligonos: [{ puntos: vs, color: 'f' }],
      arcos: [{ de: 0, a: g, r: 0.25, color: 'h', rotulo: o.rotTheta === undefined ? `${g}°` : o.rotTheta }],
      rectas: tri === 'OAT' ? [{ x: 1 }] : [], segmentos: tri === 'OAT' ? [rectaOP(g, { x: [-1.45, 1.6], y: [-2, 2] })] : [],
      puntos: [PO, puntoG(g)].concat(extra), alt: o.alt || `Circunferencia trigonométrica con el triángulo ${tri} pintado; P está a ${g} grados` }), estado: {} };
  }
  const D6 = {
    area: 'Área de un triángulo = base · altura ÷ 2.',
    largo: 'Un largo es el valor de la línea sin su signo: si la línea es negativa, su largo es su opuesto.',
    punto: 'P(cos θ, sen θ) es el extremo del arco θ en la circunferencia trigonométrica.',
    t: 'T(1, tan θ) es el corte de la recta OP con la recta x = 1.',
  };

  // Ejemplos de la idea 6 (cuentas rehechas aparte en cuentas-ejemplos.js: cada área con la fórmula del cordón, con los
  // vértices de verdad, y cada expresión comparada con esa área en 20 ángulos de su cuadrante).
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'El vidrio en 90°', enunciado: 'En la C.T., P es el extremo del arco 90°. ¿Cuánto mide el área del triángulo OAP?',
      datos: [D6.area, D6.punto], figura: triFig('OAP', 90),
      solucion: [{ texto: 'La base OA mide 1 y la altura es la de P, que está en B: mide 1.', ecuacion: ['Área = 1 · 1 ÷ 2 = ', dF('1/2')] }],
      respuesta: ['Área = ', dF('1/2')] },
    { nivel: 1, titulo: 'El vidrio en 30°', enunciado: 'En la C.T., P es el extremo del arco 30°. ¿Cuánto mide el área del triángulo OAP?',
      datos: [D6.area, D6.punto, 'sen 30° = 1/2.'], figura: triFig('OAP', 30),
      solucion: [{ texto: 'La altura de P es sen 30° = 1/2, que es positiva:', ecuacion: ['Área = 1 · (1/2) ÷ 2 = ', dF('1/4')] }],
      respuesta: ['Área = ', dF('1/4')] },
    { nivel: 1, titulo: 'La altura en 210°', enunciado: 'P es el extremo del arco 210°. ¿Cuánto mide la distancia de P al eje x?',
      datos: [D6.largo, 'sen 210° = −1/2.'], figura: conCT({ arcos: [{ de: 0, a: 210, r: 0.25, color: 'h', rotulo: '210°' }], puntos: [puntoG(210)], alt: 'Circunferencia trigonométrica con el extremo P del arco de 210 grados, debajo del eje x' }),
      solucion: [{ texto: 'La línea seno vale −1/2: apunta hacia abajo. Una distancia es un largo, el valor sin su signo:', ecuacion: ['−(−1/2) = 1/2'] }],
      respuesta: [neg('1/2')] },
    { nivel: 1, titulo: 'Con base en OB', enunciado: 'P es el extremo del arco 60°. ¿Cuánto mide el área del triángulo OBP?',
      datos: [D6.area, D6.punto, 'cos 60° = 1/2.'], figura: triFig('OBP', 60),
      solucion: [{ texto: 'La base OB está sobre el eje y y mide 1. La altura es la distancia de P al eje y: cos 60° = 1/2.', ecuacion: ['Área = 1 · (1/2) ÷ 2 = ', dF('1/4')] }],
      respuesta: ['Área = ', dF('1/4')] },
    { nivel: 1, titulo: 'El vidrio en 150°', enunciado: 'P es el extremo del arco 150°. ¿Cuánto mide el área del triángulo OAP?',
      datos: [D6.area, D6.punto, 'sen 150° = 1/2.'], figura: triFig('OAP', 150),
      solucion: [{ texto: 'P está arriba del eje x, a la altura sen 150° = 1/2:', ecuacion: ['Área = 1 · (1/2) ÷ 2 = ', dF('1/4')] }],
      respuesta: ['Área = ', dF('1/4')] },
    { nivel: 2, titulo: 'P debajo, en 300°', enunciado: 'P es el extremo del arco 300°. ¿Cuánto mide el área del triángulo OAP?',
      datos: [D6.area, D6.largo, 'sen 300° = −√3/2.'], figura: triFig('OAP', 300),
      solucion: [{ texto: 'sen 300° es negativo: P está debajo del eje x. La altura es su largo, √3/2:', ecuacion: ['Área = 1 · (√3/2) ÷ 2 = ', dF('√3/4')] }],
      respuesta: ['Área = ', dF('√3/4')] },
    { nivel: 2, titulo: 'Base de A a A′', enunciado: 'P es el extremo del arco 210°. ¿Cuánto mide el área del triángulo AA′P?',
      datos: [D6.area, D6.largo, 'sen 210° = −1/2.'], figura: triFig('AA′P', 210),
      solucion: [{ texto: 'La base AA′ es el diámetro: mide 2. La altura es el largo de sen 210°, 1/2:', ecuacion: ['Área = 2 · (1/2) ÷ 2 = ', dF('1/2')] }],
      respuesta: ['Área = ', dF('1/2')] },
    { nivel: 2, titulo: 'OBP en 135°', enunciado: 'P es el extremo del arco 135°. ¿Cuánto mide el área del triángulo OBP?',
      datos: [D6.area, D6.largo, 'cos 135° = −√2/2.'], figura: triFig('OBP', 135),
      solucion: [{ texto: 'La base OB mide 1. P está a la izquierda del eje y: su distancia a él es el largo de cos 135°, √2/2.', ecuacion: ['Área = 1 · (√2/2) ÷ 2 = ', dF('√2/4')] }],
      respuesta: ['Área = ', dF('√2/4')] },
    { nivel: 2, titulo: 'Con la línea tangente', enunciado: 'Para θ = 60°, la recta OP corta la recta x = 1 en T. ¿Cuánto mide el área del triángulo OAT?',
      datos: [D6.area, D6.t, 'tan 60° = √3.'], figura: triFig('OAT', 60),
      solucion: [{ texto: 'El triángulo tiene su ángulo recto en A: la base OA mide 1 y la altura AT mide tan 60° = √3.', ecuacion: ['Área = 1 · √3 ÷ 2 = ', dF('√3/2')] }],
      respuesta: ['Área = ', dF('√3/2')] },
    { nivel: 2, titulo: 'El área con θ', enunciado: 'θ está en el cuadrante IV. Expresa el área del triángulo OAP en función de θ.',
      datos: [D6.area, D6.largo, D6.punto], figura: triFig('OAP', 315, { rotTheta: 'θ' }),
      solucion: [{ texto: 'En el IV, sen θ es negativo: la altura de P mide −sen θ, que es positivo.', ecuacion: ['Área = 1 · (−', dO('sen θ'), ') ÷ 2 = ', dF('−sen θ/2')] }],
      respuesta: ['Área = ', dF('−sen θ/2')] },
    { nivel: 3, titulo: 'El triángulo AA′P', enunciado: 'θ está en el cuadrante III y P es el extremo del arco θ. ¿Cuál es el área del triángulo AA′P?',
      alternativas: ['sen θ', '−sen θ', '−sen θ/2', '−cos θ', 'cos θ'], datos: [D6.area, D6.largo, D6.punto], figura: triFig('AA′P', 225, { rotTheta: 'θ' }),
      solucion: [{ texto: 'La base AA′ mide 2. P está debajo del eje x: la altura mide −sen θ.', ecuacion: ['Área = 2 · (−', dO('sen θ'), ') ÷ 2 = ', dF('−sen θ')] },
        { texto: 'sen θ es negativo en el III, y un área no puede serlo; −sen θ/2 toma la base como 1; −cos θ y cos θ miden la distancia al eje y, que no es la altura sobre AA′.' }],
      respuesta: ['Área = ', dF('−sen θ')] },
    { nivel: 3, titulo: 'El triángulo BB′P', enunciado: 'θ está en el cuadrante II y P es el extremo del arco θ. ¿Cuál es el área del triángulo BB′P?',
      alternativas: ['−sen θ', 'cos θ', '−cos θ', '−cos θ/2', 'sen θ'], datos: [D6.area, D6.largo, D6.punto], figura: triFig('BB′P', 140, { rotTheta: 'θ' }),
      solucion: [{ texto: 'La base BB′ está sobre el eje y y mide 2; la altura es la distancia de P al eje y. En el II, cos θ es negativo, así que esa distancia mide −cos θ.', ecuacion: ['Área = 2 · (−', dI('cos θ'), ') ÷ 2 = ', dF('−cos θ')] },
        { texto: 'cos θ sale negativo; −cos θ/2 toma la base como 1; sen θ y −sen θ miden la altura sobre el eje x, que aquí no es la del triángulo.' }],
      respuesta: ['Área = ', dF('−cos θ')] },
    { nivel: 3, titulo: 'El cuadrilátero ABA′P', enunciado: 'θ está en el cuadrante IV. ¿Cuál es el área del cuadrilátero ABA′P, con P el extremo del arco θ?',
      alternativas: ['1 + sen θ', '(1 − sen θ)/2', '1 − cos θ', '1 − sen θ', '−sen θ'], datos: [D6.area, D6.largo, D6.punto], figura: triFig('ABA′P', 300, { rotTheta: 'θ' }),
      solucion: [{ texto: 'La diagonal AA′ lo parte en dos triángulos de base 2: ABA′, con altura 1, y AA′P, con altura −sen θ.', ecuacion: ['ABA′: 2 · 1 ÷ 2 = 1', SEP, 'AA′P: 2 · (−', dO('sen θ'), ') ÷ 2 = −', dO('sen θ')] },
        { texto: 'El cuadrilátero es la suma de los dos:', ecuacion: ['Área = 1 + (−', dO('sen θ'), ') = ', dF('1 − sen θ')] },
        { texto: '1 + sen θ usa la altura con su signo y resta; (1 − sen θ)/2 divide dos veces; 1 − cos θ usa la abscisa; y −sen θ olvida el triángulo ABA′.' }],
      respuesta: ['Área = ', dF('1 − sen θ')] },
    { nivel: 3, titulo: 'El triángulo OAT en 120°', enunciado: 'Para θ = 120°, la recta OP corta la recta x = 1 en T. ¿Cuánto mide el área del triángulo OAT?',
      alternativas: ['√3/2', '−√3/2', '√3', '1', '√3/4'], datos: [D6.area, D6.largo, D6.t, 'tan 120° = −√3.'], figura: triFig('OAT', 120),
      solucion: [{ texto: 'T está debajo de A, porque la tangente es negativa: el lado AT mide √3. La base OA mide 1.', ecuacion: ['Área = 1 · √3 ÷ 2 = ', dF('√3/2')] },
        { texto: '−√3/2 deja el signo de la tangente; √3 olvida dividir entre 2; 1 toma como altura el largo de OT, que es 2, en vez de AT; y √3/4 usa la altura de P, que es el área de OAP, no la de OAT.' }],
      respuesta: ['Área = ', dF('√3/2')] },
    { nivel: 3, titulo: 'Entre P, A y T', enunciado: 'Para θ = 60°, la recta OP corta la recta x = 1 en T. ¿Cuánto mide el área del triángulo APT?',
      alternativas: ['√3/2', '√3', '1/4', '3√3/4', '√3/4'], datos: [D6.area, D6.t, 'sen 60° = √3/2; cos 60° = 1/2; tan 60° = √3.'],
      figura: { pieza: PZ, datos: ct({ ventana: { x: [-1.45, 1.6], y: [-0.6, 2] }, poligonos: [{ puntos: [[1, 0], [0.5, Math.sqrt(3) / 2], [1, Math.sqrt(3)]], color: 'f' }], rectas: [{ x: 1 }],
        segmentos: [rectaOP(60, { x: [-1.45, 1.6], y: [-0.6, 2] }), { de: [1, 0], a: [1, Math.sqrt(3)], color: 'o', rotulo: 'tan' }],
        arcos: [{ de: 0, a: 60, r: 0.25, color: 'h', rotulo: '60°' }], puntos: [PO, puntoG(60), { x: 1, y: Math.sqrt(3), rotulo: 'T', lado: 'ne', color: 'o' }], quitar: ['A′', 'B′'],
        alt: 'Recta OP de 60 grados que corta x = 1 en T; el triángulo APT pintado y la línea tangente AT en naranja' }), estado: {} },
      solucion: [{ texto: 'Se toma como base AT, sobre la recta x = 1: mide tan 60°, que es √3. La altura es la distancia horizontal de P hasta esa recta:', ecuacion: ['altura = 1 − cos 60° = 1 − 1/2 = 1/2'] },
        { texto: 'Base por altura entre 2:', ecuacion: ['Área = √3 · (1/2) ÷ 2 = ', dF('√3/4')] },
        { texto: '√3/2 es el triángulo OAT entero; 3√3/4 suma OAT y OAP en vez de restar; √3 olvida la altura y el 2; y 1/4 usa 1 como base.' }],
      respuesta: ['Área = ', dF('√3/4')] },
  ];

  // Áreas de triángulos con vértices en la C.T.: base, altura (como línea con su signo) y cuadrante.
  const TRI = {
    OAP: { base: 1, linea: 'sen', txt: 'la base OA mide 1 y la altura es la distancia de P al eje x' },
    OBP: { base: 1, linea: 'cos', txt: 'la base OB mide 1 y la altura es la distancia de P al eje y' },
    'AA′P': { base: 2, linea: 'sen', txt: 'la base AA′ mide 2 y la altura es la distancia de P al eje x' },
    'BB′P': { base: 2, linea: 'cos', txt: 'la base BB′ mide 2 y la altura es la distancia de P al eje y' },
    OAT: { base: 1, linea: 'tan', txt: 'la base OA mide 1 y la altura es el largo AT' },
  };
  const QMEDIO = { 1: 50, 2: 140, 3: 230, 4: 310 };
  const signoEn = (linea, q) => Math.sign(RZ[linea](QMEDIO[q]));
  // El área en función de θ, como se escribe: «−sen θ/2», «cos θ», «tan θ/2».
  const areaExpr = (tri, q, sg = signoEn(TRI[tri].linea, q), base = TRI[tri].base) => `${sg < 0 ? '−' : ''}${TRI[tri].linea} θ${base === 1 ? '/2' : ''}`;
  const colL = l => (l === 'cos' ? dI : dO);
  // «Así se resuelve»: el área en función de θ (lista propia).
  const RES6 = [['OAP', 3], ['OBP', 2], ['AA′P', 4], ['BB′P', 3], ['OBP', 3], ['AA′P', 1], ['OAT', 2], ['OAP', 2]];
  function resuelveArea([tri, q]) {
    const t = TRI[tri], sg = signoEn(t.linea, q), e = areaExpr(tri, q);
    return {
      enunciado: `θ está en el cuadrante ${ROM[q]}. Expresa el área del triángulo ${tri} en función de θ${tri === 'OAT' ? ', con T el corte de OP con la recta x = 1' : ''}.`,
      datos: [D6.area, D6.largo, tri === 'OAT' ? D6.t : D6.punto],
      dibujo: triFig(tri, QMEDIO[q], { rotTheta: 'θ', alt: `Triángulo ${tri} con θ en el cuadrante ${ROM[q]}` }),
      pasos: [
        { tipo: 'pide', texto: [`Piden el área del triángulo ${tri} escrita con θ, que está en el ${ROM[q]}.`] },
        { tipo: 'datos', texto: [`En el triángulo, ${t.txt}, que es el largo de ${t.linea} θ.`] },
        { tipo: 'regla', texto: [`Un largo es el valor sin signo. En el ${ROM[q]}, ${t.linea} θ es ${sg < 0 ? 'negativ' : 'positiv'}${t.linea === 'tan' ? 'a' : 'o'}, así que su largo es ${sg < 0 ? `−${t.linea} θ` : `${t.linea} θ`}.`] },
        { tipo: 'cuentas', texto: ['Base por altura entre 2:'], ecuacion: [`Área = ${t.base} · (${sg < 0 ? '−' : ''}`, colL(t.linea)(`${t.linea} θ`), ') ÷ 2 = ', dF(e)] },
        { tipo: 'sentido', texto: [`Comprobación: con θ = ${QMEDIO[q]}°, ${t.linea} θ ≈ ${fx(RZ[t.linea](QMEDIO[q]))} y el área sale ${fx(t.base * Math.abs(RZ[t.linea](QMEDIO[q])) / 2)}, positiva, como debe ser un área.`] },
      ],
      respuesta: ['Área = ', dF(e)],
    };
  }

  // «Ahora tú» de la idea 6: el área con un notable (nivel 1 y 2), el área en función de θ (nivel 2, San Marcos 2025-I)
  // y un cuadrilátero partido en dos triángulos (nivel 3).
  const NOT6 = [120, 135, 150, 210, 225, 240, 300, 315, 330];
  function casoAreaNum(rr) {
    const tri = rr.uno(['OAP', 'OBP', 'AA′P', 'BB′P']), g = rr.uno(NOT6), t = TRI[tri], v = RZ[t.linea](g), otra = RZ[t.linea === 'sen' ? 'cos' : 'sen'](g);
    const mitad = x => ({ '1': '1/2', '1/2': '1/4', '√2/2': '√2/4', '√3/2': '√3/4' })[exactoDe(x)];
    const doble = x => ({ '1': '2', '1/2': '1', '√2/2': '√2', '√3/2': '√3' })[exactoDe(x)];
    const okTxt = t.base === 2 ? exactoDe(Math.abs(v)) : mitad(Math.abs(v));
    const sinMitad = t.base === 2 ? doble(Math.abs(v)) : exactoDe(Math.abs(v));
    const otraTxt = t.base === 2 ? exactoDe(Math.abs(otra)) : mitad(Math.abs(otra));
    if (otraTxt === okTxt) return null;
    return {
      pregunta: [`P es el extremo del arco ${g}° en la C.T. ¿Cuánto mide el área del triángulo ${tri}?`],
      datos: [D6.area, D6.largo, `En el triángulo ${tri}, ${t.txt}.`, `sen ${g}° = ${exactoDe(RZ.sen(g))}; cos ${g}° = ${exactoDe(RZ.cos(g))}.`],
      dibujo: triFig(tri, g),
      opciones: opcionesCT(okTxt, [
        { id: 'signo', texto: `−${okTxt}`, error: 'TR12', siFuera: `La cuenta está bien, pero con el signo de ${t.linea} ${g}°: un área es un largo por otro y no puede ser negativa.` },
        { id: 'cruza', texto: otraTxt, error: 'TR11', siFuera: `Base por altura entre 2 está bien, pero la altura sobre ${tri.startsWith('O') ? (t.linea === 'sen' ? 'OA' : 'OB') : (t.linea === 'sen' ? 'AA′' : 'BB′')} se mide con ${t.linea}, no con ${t.linea === 'sen' ? 'cos' : 'sen'}.` },
        { id: 'mitad', texto: sinMitad, error: 'TRCT-AREA-MITAD', siFuera: 'Base y altura están bien, pero falta dividir entre 2: el triángulo es la mitad del rectángulo.' },
      ]),
      solucion: { texto: `${t.txt[0].toUpperCase()}${t.txt.slice(1)}: el largo de ${t.linea} ${g}°, ${exactoDe(Math.abs(v))}.`, ecuacion: [`Área = ${t.base} · ${exactoDe(Math.abs(v))} ÷ 2 = `, dF(okTxt)] },
    };
  }
  function casoAreaExpr(rr) {
    const tri = rr.uno(['OAP', 'OBP', 'AA′P', 'BB′P', 'OAT']), q = rr.ent(1, 4);
    if (RES6.some(([a, b]) => a === tri && b === q) || (tri === 'OAP' && q === 4) || (tri === 'AA′P' && q === 3) || (tri === 'BB′P' && q === 2)) return null;
    const t = TRI[tri], sg = signoEn(t.linea, q), ok = areaExpr(tri, q), otraL = t.linea === 'cos' ? 'sen' : 'cos';
    const otraSg = Math.sign(RZ[otraL](QMEDIO[q]));
    return {
      pregunta: [`θ está en el cuadrante ${ROM[q]} y P es el extremo del arco θ${tri === 'OAT' ? '; T es el corte de OP con la recta x = 1' : ''}. ¿Cuál es el área del triángulo ${tri}?`],
      datos: [D6.area, D6.largo, `En el triángulo ${tri}, ${t.txt}.`, tri === 'OAT' ? D6.t : D6.punto],
      dibujo: triFig(tri, QMEDIO[q], { rotTheta: 'θ' }),
      opciones: opcionesCT(ok, [
        { id: 'signo', texto: areaExpr(tri, q, -sg), error: 'TR12', siFuera: `Base y altura están bien, pero en el ${ROM[q]} ${t.linea} θ es ${sg < 0 ? 'negativ' : 'positiv'}${t.linea === 'tan' ? 'a' : 'o'}: esa expresión daría un área ${sg < 0 ? 'negativa' : 'con el signo cambiado'}.` },
        { id: 'cruza', texto: `${otraSg < 0 ? '−' : ''}${otraL} θ${t.base === 1 ? '/2' : ''}`, error: 'TR11', siFuera: `El signo está bien pensado, pero la altura de este triángulo se mide con ${t.linea} θ, no con ${otraL} θ.` },
        { id: 'base', texto: t.base === 1 ? `${sg < 0 ? '−' : ''}${t.linea} θ` : `${sg < 0 ? '−' : ''}${t.linea} θ/2`, error: 'TRCT-AREA-MITAD', siFuera: t.base === 1 ? 'La altura está bien, pero falta dividir entre 2.' : `La altura está bien, pero la base ${tri.slice(0, 3)} mide 2, no 1.` },
      ]),
      solucion: { texto: `${t.txt[0].toUpperCase()}${t.txt.slice(1)}; en el ${ROM[q]} esa línea es ${sg < 0 ? 'negativa: su largo es su opuesto' : 'positiva'}.`, ecuacion: ['Área = ', dF(ok)] },
    };
  }
  // Cuadriláteros partidos por un diámetro: dos triángulos de base 2.
  const CUAD = [
    { nom: 'ABA′P', qs: [3, 4], linea: 'sen', fijo: 'B' }, { nom: 'AB′A′P', qs: [1, 2], linea: 'sen', fijo: 'B′' },
    { nom: 'BAB′P', qs: [2, 3], linea: 'cos', fijo: 'A' }, { nom: 'BA′B′P', qs: [1, 4], linea: 'cos', fijo: 'A′' },
  ];
  function casoCuad(rr) {
    const c = rr.uno(CUAD), q = rr.uno(c.qs);
    if (c.nom === 'ABA′P' && q === 4) return null;   // es el ejemplo 13
    const sg = signoEn(c.linea, q), ok = `1 ${sg < 0 ? '−' : '+'} ${c.linea} θ`, otra = c.linea === 'sen' ? 'cos' : 'sen';
    return {
      pregunta: [`θ está en el cuadrante ${ROM[q]} y P es el extremo del arco θ. ¿Cuál es el área del cuadrilátero ${c.nom}?`],
      datos: [D6.area, D6.largo, D6.punto],
      dibujo: triFig(c.nom, QMEDIO[q], { rotTheta: 'θ' }),
      opciones: opcionesCT(ok, [
        { id: 'signo', texto: `1 ${sg < 0 ? '+' : '−'} ${c.linea} θ`, error: 'TR12', siFuera: `Partir en dos triángulos está bien, pero la altura de P es el largo de ${c.linea} θ, que en el ${ROM[q]} es ${sg < 0 ? '−' : ''}${c.linea} θ.` },
        { id: 'cruza', texto: `1 ${sg < 0 ? '−' : '+'} ${otra} θ`, error: 'TR11', siFuera: `La suma de dos triángulos está bien, pero la altura de P sobre el diámetro se mide con ${c.linea} θ, no con ${otra} θ.` },
        { id: 'mitad', texto: `(1 ${sg < 0 ? '−' : '+'} ${c.linea} θ)/2`, error: 'TRCT-AREA-MITAD', siFuera: 'Cada triángulo ya se dividió entre 2: la base es el diámetro, que mide 2, y el 2 se simplifica.' },
        { id: 'uno', texto: `${sg < 0 ? '−' : ''}${c.linea} θ`, error: 'TRCT-AREA-MITAD', siFuera: `Ese es solo el triángulo con P; falta el otro, con vértice en ${c.fijo}, que mide 1.` },
      ]),
      solucion: { texto: `El diámetro lo parte en dos triángulos de base 2: uno con altura 1, el de ${c.fijo}, y otro con altura ${sg < 0 ? '−' : ''}${c.linea} θ.`, ecuacion: ['Área = 1 + (', `${sg < 0 ? '−' : ''}`, colL(c.linea)(`${c.linea} θ`), ') = ', dF(ok)] },
    };
  }

  // «En el mundo» de la idea 6: las tarjetas de video descartan los triángulos de espaldas con el signo de un área
  // (Khronos, OpenGL, glFrontFace). Cuenta: ½ · sen 330° = −0,25.
  const MUNDO6 = {
    hecho: 'Los videojuegos no dibujan los triángulos de espaldas',
    parrafos: [
      'En un videojuego en 3D, cada objeto está hecho de miles de triángulos. La computadora puede saltarse los que quedan de espaldas, porque no se ven, y así dibuja más rápido. Para saber cuáles son, no mide un área común: calcula un área con signo.',
      ['Con un vértice en O y otro en A, el tercer vértice P da esta área con signo:',
        { linea: ['½ · ', dO('sen θ')] },
        'Es positiva si P está arriba de OA, cuando O, A y P se recorren en sentido antihorario, y negativa si está abajo. Los programas de dibujo en 3D pueden descartar los triángulos con área negativa.'],
    ],
    pregunta: {
      texto: 'Un triángulo tiene vértices O, A y P, con P en 330° de la C.T. El programa descarta los de área con signo negativa. ¿Qué hace con este?',
      opciones: [
        { id: 'c', texto: 'Lo descarta: ½ · sen 330° es negativo', correcta: true },
        { id: 'largo', texto: 'Lo dibuja: su área mide 0,25', error: 'TR12',
          siFuera: 'Es cierto que el área, como largo, mide 0,25. Pero el programa no usa el largo: usa el valor con signo, la mitad de sen 330°, que es −0,25.' },
        { id: 'coseno', texto: 'Lo dibuja: cos 330° es positivo', error: 'TR11',
          siFuera: 'Es cierto que cos 330° es positivo, pero el área con signo de OAP sale de la altura de P, que es el seno, y en 330° es negativo.' },
      ],
      porque: 'La mitad de sen 330° es −0,25, un número negativo: P está debajo de OA, el recorrido O, A, P es horario y el triángulo queda de espaldas.',
    },
    fuente: 'Khronos Group, OpenGL Wiki, «Face Culling» (glFrontFace, con GL_CCW por defecto).',
  };

  const areas = {
    id: 'areas-ct',
    titulo: 'Áreas en la circunferencia',
    pregunta: '¿Cómo se calcula un área en la C.T. si el seno es negativo?',
    temas: ['Áreas en la circunferencia trigonométrica'],
    pieza: PZ,
    aprendizaje: 'Un área se calcula con largos, el valor de la línea sin signo: con P debajo del eje x, la altura mide −sen θ.',
    actividad: 'Mover un vértice del vidrio de una ventana redonda y medir su área.',
    lee: {
      tarjetas: [
        { titulo: 'La ventana redonda', texto: 'Una ventana redonda, como un ojo de buey, tiene 1 m de radio. Uno de sus vidrios es de color y tiene forma de triángulo: sus vértices son el centro O, el punto A del borde y otro punto P del borde.',
          pieza: PZ, dibujo: { datos: areaFig(70, { altura: false, alt: 'Ventana redonda con un vidrio triangular de color, de vértices O, A y P' }), estado: {} } },
        { titulo: 'Base y altura', texto: 'El área de un triángulo es base por altura entre 2. En el vidrio OAP, la base OA mide 1 m, y la altura es la distancia de P a la recta OA, el eje x.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mira cómo cambia el área del vidrio cuando P sube y baja por el borde.' },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: ['El vértice P del vidrio gira ', TH, ' desde A por el borde. La flecha naranja es la altura de P sobre la base OA.'],
      mision: { texto: 'Haz que el vidrio OAP tenga un área de 1/4 m².', logrado: val => Math.abs(Math.sin(val.g * PI / 180) / 2 - 0.25) < 1e-9, bien: 'Listo: la mitad de 1 m por 1/2 m es 1/4 m².' },
      voz: 'La altura es la flecha naranja: ¿cuánto mide?',
      leyenda: [
        { s: TH, t: 'giro de P desde A' },
        { s: 'OAP', t: 'el vidrio de color, un triángulo' },
        { s: dO('altura'), t: 'distancia de P al eje x' },
        { s: 'P', t: 'el vértice que se mueve' },
      ],
      controles: [{ id: 'g', etiqueta: 'θ', color: 'c-h', min: 0, max: 180, paso: 15, inicio: 90, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: areaFig(val.g), estado: {} }),
      lectura: val => lecturaArea(val.g),
      minimo: 3,
      arrastres: [{ id: 'vertice', etiqueta: 'el vértice P',
        donde: val => TC().enPx(areaFig(val.g), Math.cos(val.g * PI / 180), Math.sin(val.g * PI / 180)),
        mover: (pt, val) => { const g = TC().anguloDe(areaFig(val.g), pt); return { g: Math.max(0, Math.min(180, Math.round((g > 270 ? 0 : g > 180 ? 180 : g) / 15) * 15)) }; } }],
    },
    predice: {
      pregunta: 'Ahora P baja al cuadrante III, con θ = 240°. ¿Cuánto mide el área del vidrio OAP?',
      datos: ['sen 240° = −√3/2; cos 240° = −1/2.', 'El radio de la ventana mide 1 m.'],
      voz: '¿Una altura puede ser negativa?',
      opciones: [
        { id: 'c', texto: '√3/4 m²', correcta: true },
        { id: 'negativa', texto: '−√3/4 m²', error: 'TR12', siFuera: 'Usar sen 240° es la idea, pero con su signo da un área negativa. La altura es una distancia: mide √3/2, sin signo.' },
        { id: 'coseno', texto: '1/4 m²', error: 'TR11', siFuera: 'Quitar el signo está bien, pero 1/2 es el largo de cos 240°: la distancia de P al eje y. La altura sobre OA se mide hasta el eje x.' },
        { id: 'mitad', texto: '√3/2 m²', error: 'TRCT-AREA-MITAD', siFuera: 'La altura √3/2 está bien, pero falta dividir entre 2: base por altura entre 2.' },
      ],
      dibujo: { datos: areaFig(240, { altura: false, rotTheta: '240°', alt: 'Ventana redonda con el vértice P a 240 grados, debajo del eje x, y el vidrio OAP' }), estado: {} },
      revelar: { datos: areaFig(240, { rotTheta: '240°', rotAltura: '√3/2', alt: 'El vidrio OAP con P a 240 grados: su altura, de P al eje x, mide √3/2' }), estado: {} },
      coincide: 'Coincide: la altura mide √3/2 y el área, √3/4 m².',
      noCoincide: 'Revisemos: la altura es una distancia, el largo de sen 240° sin su signo.',
    },
    mira: {
      haz: ['Mide la altura', 'Calcula el área', 'Mueve P por debajo del eje', 'Cambia la base al eje y'],
      pieza: PZ,
      datos: Object.assign(areaFig(240, { rotTheta: '240°', alt: 'El vidrio OAP con P a 240 grados, la base OA y la altura de P al eje x' }), {
        segmentos: [{ de: [0, 0], a: [1, 0], grosor: 'variable', desde: 1 }, { de: [-0.5, 0], a: [-0.5, -Math.sqrt(3) / 2], color: 'o', desde: 2 }],
      }),
      voz: 'Una distancia nunca es negativa.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La base del vidrio es OA, un radio: mide 1 m.', ecuacion: ['OA = 1'] },
        { estado: { corte: 2 }, texto: 'La altura es la distancia de P al eje x. sen 240° = −√3/2 dice que P está abajo; la distancia es su largo:', ecuacion: ['−(−√3/2) = √3/2'] },
        { estado: { corte: 2 }, texto: 'Base por altura entre 2:', ecuacion: ['Área = 1 · (√3/2) ÷ 2 = ', dF('√3/4'), ' ≈ 0,43'] },
        { estado: { corte: 2 }, texto: 'Con P en cualquier lugar debajo del eje x pasa lo mismo: la altura mide −sen θ, que es positivo porque sen θ es negativo.', ecuacion: ['Área = ', { frac: [['1 · (−', dO('sen θ'), ')'], '2'] }] },
        { estado: { corte: 2 }, texto: 'Si la base está en el eje y, la altura es la distancia de P a ese eje: con P a la izquierda, mide −cos θ.', ecuacion: ['P a la izquierda: distancia = −', dI('cos θ')] },
      ],
    },
    regla: {
      texto: 'Un área se calcula con largos, y el largo de una línea es su valor sin signo. Si la línea es negativa, su largo es su opuesto: con P debajo del eje x, la altura de P mide −sen θ; con P a la izquierda del eje y, su distancia a ese eje mide −cos θ.',
      ecuacion: ['Área = base · altura ÷ 2', SEP, 'P arriba: altura = ', dO('sen θ'), SEP, 'P abajo: altura = −', dO('sen θ'), SEP, 'P a la izquierda: distancia = −', dI('cos θ')],
      condicion: 'el radio mide 1 y la altura se mide perpendicular a la base: hasta el eje x si la base está en el eje x, y hasta el eje y si está en el eje y.',
      voz: 'El signo dice de qué lado; el largo, cuánto mide.',
      dibujo: { pieza: PZ, datos: areaFig(300, { rotTheta: 'θ', rotAltura: '−sen θ', alt: 'El vidrio OAP con P debajo del eje x: su altura mide −sen θ' }), estado: {} },
    },
    mundo: MUNDO6,
    resuelve: { pieza: PZ, generar: sem => resuelveArea(RES6[((sem % RES6.length) + RES6.length) % RES6.length]) },
    ahoraTu: {
      pieza: PZ,
      voz: 'Base y altura; la altura, como largo, sin signo.',
      generar(sem) { return sinRepetir([casoAreaNum, casoAreaExpr, casoCuad][((sem % 3) + 3) % 3], sem, areas); },
    },
  };

  // ---------- Laboratorio (tres mesas sin preguntas; los colores de la unidad) ----------
  // Mesa 1: las seis líneas de un mismo P, por pares o todas juntas. Lo que sale de la ventana no se dibuja.
  const VL = { x: [-2.3, 2.3], y: [-2.3, 2.3] };
  const enVL = v => Number.isFinite(v) && Math.abs(v) <= 2.15;
  function seis(g, ver) {
    const x = Math.cos(g * PI / 180), y = Math.sin(g * PI / 180), tn = RZ.tan(g), co = RZ.cot(g), sc = RZ.sec(g), cs = RZ.csc(g);
    const todo = ver === 'seis', seg = [], pts = [], rectas = [];
    if (todo || ver === 'sc') seg.push(...lineasSC(g, { rotulos: true }));
    if (todo || ver === 'tc') {
      rectas.push({ x: 1 }, { y: 1 });
      if (enVL(tn) || enVL(co)) seg.push(rectaOP(g, VL, { grosor: 'cuadricula' }));
      if (enVL(tn)) { if (Math.abs(tn) > 1e-9) seg.push({ de: [1, 0], a: [1, tn], color: 'o', punta: Math.abs(tn) > 0.05 }); pts.push({ x: 1, y: tn, color: 'o', rotulo: 'tan', lado: 'e' }); }
      if (enVL(co)) { if (Math.abs(co) > 1e-9) seg.push({ de: [0, 1], a: [co, 1], color: 'i', punta: Math.abs(co) > 0.05 }); pts.push({ x: co, y: 1, color: 'i', rotulo: 'cot', lado: 'n' }); }
    }
    if (todo || ver === 'scc') {
      seg.push({ de: [x - 1.2 * y, y + 1.2 * x], a: [x + 1.2 * y, y - 1.2 * x], grosor: 'contorno' });
      if (enVL(sc)) { seg.push({ de: [0, 0], a: [sc, 0], color: 'i', punta: true }); pts.push({ x: sc, y: 0, color: 'i', rotulo: 'sec', lado: y >= 0 ? 's' : 'n' }); }
      if (enVL(cs)) { seg.push({ de: [0, 0], a: [0, cs], color: 'o', punta: true }); pts.push({ x: 0, y: cs, color: 'o', rotulo: 'csc', lado: x >= 0 ? 'o' : 'e' }); }
    }
    pts.push({ x, y, rotulo: 'P', lado: ladoDe(x, y) });
    return {
      ventana: ver === 'sc' ? { x: [-1.4, 1.4], y: [-1.4, 1.4] } : VL, circulos: [{ r: 1 }], rectas,
      rayos: [{ ang: g, grosor: 'contorno', punta: false }],
      arcos: g ? [{ de: 0, a: g, r: 0.25, color: 'h' }] : [],
      segmentos: seg, puntos: pts,
      alt: `Arco de ${g} grados en la circunferencia trigonométrica con sus líneas: seno ${fx(y)}, coseno ${fx(x)}`,
    };
  }
  const POSITIVAS = ['', 'las seis', 'sen y csc', 'tan y cot', 'cos y sec'];
  // Mesa 2: dos arcos y una misma línea, para comparar con signo. Los dos arcos van en carmín; el segundo, punteado.
  const TH1 = dH('θ₁'), TH2 = dH('θ₂');
  const FN = { sen: g => Math.sin(g * PI / 180), cos: g => Math.cos(g * PI / 180), tan: RZ.tan };
  function dosArcos(a, b, fn) {
    const col = fn === 'cos' ? 'i' : 'o', seg = [], pts = [], rectas = fn === 'tan' ? [{ x: 1 }] : [];
    for (const [g, k, disc] of [[a, '₁', false], [b, '₂', true]]) {
      const x = Math.cos(g * PI / 180), y = Math.sin(g * PI / 180), v = FN[fn](g);
      if (fn === 'sen' && Math.abs(y) > 1e-9) seg.push({ de: [x, 0], a: [x, y], color: col, punta: Math.abs(y) > 0.05, discontinua: disc });
      if (fn === 'cos' && Math.abs(x) > 1e-9) seg.push({ de: [0, y], a: [x, y], color: col, punta: Math.abs(x) > 0.05, discontinua: disc });
      if (fn === 'tan' && enVL(v)) { seg.push({ de: [0, 0], a: [1, v], grosor: 'cuadricula', discontinua: true }); pts.push({ x: 1, y: v, color: col, rotulo: `T${k}`, lado: 'e' }); }
      pts.push({ x, y, color: 'h', rotulo: `P${k}`, lado: ladoDe(x, y) });
    }
    return {
      ventana: fn === 'tan' ? VL : { x: [-1.4, 1.4], y: [-1.4, 1.4] }, circulos: [{ r: 1 }], rectas,
      rayos: [{ ang: a, grosor: 'contorno', punta: false }, { ang: b, grosor: 'contorno', punta: false, discontinua: true }],
      segmentos: seg, puntos: pts,
      alt: `Dos arcos, ${a} y ${b} grados, con su línea ${fn}`,
    };
  }
  // Mesa 3: el número real sin tope, con varias vueltas; el arco se abre en espiral para que se cuenten.
  function arcoLargo(t) {
    const x = Math.cos(t), y = Math.sin(t);
    return ct({ arcos: t ? [{ de: 0, a: gradDe(t), r: 0.78, espiral: 7, color: 'h' }] : [], puntos: [{ x, y, color: 'h', rotulo: 'P', lado: ladoDe(x, y) }],
      alt: `Arco dirigido de largo ${fx(t)} desde A, ${t >= 0 ? 'antihorario' : 'horario'}, que da ${Math.floor(Math.abs(t) / DOSPI)} vueltas completas` });
  }
  // Controles del laboratorio (los retos miran sus mismos rangos) y los valores de su grilla, como los ajusta el lector.
  const CTR_DOS = [
    { id: 'a', etiqueta: 'θ₁', color: 'c-h', min: 0, max: 360, paso: 5, inicio: 100, unidad: '°', decimales: 0 },
    { id: 'b', etiqueta: 'θ₂', color: 'c-h', min: 0, max: 360, paso: 5, inicio: 170, unidad: '°', decimales: 0 },
  ];
  const CTR_T = { id: 't', etiqueta: 't', color: 'c-h', min: -12, max: 12, paso: 0.1, inicio: 7.5, decimales: 1 };
  const grillaDe = c => Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => Math.round((c.min + k * c.paso) * 1e6) / 1e6);
  const SENOS = grillaDe(CTR_DOS[0]).map(FN.sen);
  const DIF_MAX = Math.max(...SENOS) - Math.min(...SENOS);
  const T_III = Math.min(...grillaDe(CTR_T).filter(t => t > 0 && cuadReal(t) === 3));
  const aA = t => Math.hypot(Math.cos(t) - 1, Math.sin(t));
  const CERCA_A = Math.min(...grillaDe(CTR_T).filter(t => t !== 0).map(aA));
  const iguales = (p, q) => Number.isFinite(p) && Number.isFinite(q) && Math.abs(p - q) < 1e-9;
  const mismoPunto = (a, b) => Math.abs(Math.cos(a * PI / 180) - Math.cos(b * PI / 180)) < 1e-9 && Math.abs(Math.sin(a * PI / 180) - Math.sin(b * PI / 180)) < 1e-9;
  const giroMano = (d, pt, actual) => { const a = TC().anguloDe(d, pt); return a < 8 && actual > 180 ? 360 : a; };
  const puntaPx = (d, g, L = 1) => TC().enPx(d, L * Math.cos(g * PI / 180), L * Math.sin(g * PI / 180));

  // ---------- Mesa 2.0: «La noria» (pieza trig-noria-3d, 17 dic 2026) ----------
  // La C.T. hecha noria en 3D: la canastilla cuelga de P y se arrastra por la rueda (arrastres3d); la rueda también gira
  // sola, despacio (θ con auto). Cinco casos: seno y coseno como flechas (con la sombra en el piso), signos por cuadrante,
  // ángulos notables con valores exactos, vueltas (coterminales) y la tangente como la luz de una lámpara en O sobre la
  // pared x = 1. Todo lo calcula el motor (punto, anguloAlArrastrar), el mismo que usa la pieza para dibujar.
  const NOTABLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  const CTR_NORIA = { id: 'g', etiqueta: 'θ', color: 'c-h', min: -720, max: 720, paso: 5, inicio: 30, unidad: '°', decimales: 0,
    auto: { velocidad: 20, modo: 'rebota' } };
  const pN = g => MC.punto(Math.round(g));
  const casoNoria = (v, c) => v.caso === c;
  const coterminales = (p, q) => p.caso === 'vueltas' && q.caso === 'vueltas' && p.g < 0 && q.g > 0 && MC.normalizar(p.g) === MC.normalizar(q.g);
  const valN = (x, ex) => (ex || (Number.isFinite(x) ? `≈ ${fx(x)}` : 'no existe'));
  // Hasta qué |tan θ| llega la pared dibujada (la pieza no pinta T más allá): la lectura avisa que T se sale.
  const T_PARED = () => (Kit.piezas['trig-noria-3d'] || {}).TMAX || 1.6;   // se busca al usarla: la pieza carga después
  const mesaNoria = {
    id: 'noria', titulo: 'La noria', pieza: 'trig-noria-3d',
    consigna: 'Elige un caso. Gira la noria con el dedo y arrastra la canastilla P por la rueda. La rueda también gira sola, despacio.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', inicio: 'lineas', opciones: [
        { valor: 'lineas', texto: 'Seno y coseno' }, { valor: 'signos', texto: 'Signos' }, { valor: 'notables', texto: 'Notables' },
        { valor: 'vueltas', texto: 'Vueltas' }, { valor: 'tangente', texto: 'Tangente' }] },
      CTR_NORIA,
    ],
    // El dedo en la rueda: el motor da el ángulo de esa dirección, el más cercano al de antes (sigue las vueltas). Con
    // «Notables», la canastilla salta a la marca más cercana.
    arrastres3d: [{ id: 'canastilla', etiqueta: 'Canastilla P',
      mover: (pt, v) => ({ g: MC.anguloAlArrastrar({ antes: v.g, x: pt.x, y: pt.y, paso: CTR_NORIA.paso, min: CTR_NORIA.min, max: CTR_NORIA.max,
        marcas: v.caso === 'notables' ? NOTABLES : undefined }).grados }) }],
    dibujo: v => ({ pieza: 'trig-noria-3d', datos: { caso: v.caso, g: Math.round(v.g) }, estado: {} }),
    // La lectura dice el valor y por qué tiene ese signo: arriba o abajo (seno), a la derecha o a la izquierda (coseno).
    lectura: v => {
      const g = Math.round(v.g), p = pN(g), q = p.cuadrante;
      const alto = p.sen > 1e-12 ? 'arriba' : p.sen < -1e-12 ? 'abajo' : 'en el eje';
      const lado = p.cos > 1e-12 ? 'a la derecha' : p.cos < -1e-12 ? 'a la izquierda' : 'en el eje';
      const sg = x => (x > 1e-12 ? '+' : x < -1e-12 ? '−' : '0');
      if (v.caso === 'signos') return q ? [`Cuadrante ${ROM[q]}: ${alto}, `, dO(`sen ${sg(p.sen)}`), `; ${lado}, `, dI(`cos ${sg(p.cos)}`)]
        : [TH, ` = ${g}°: sobre un eje`, SEP, dO(`sen ${sg(p.sen)}`), SEP, dI(`cos ${sg(p.cos)}`)];
      if (v.caso === 'notables') return p.textos.sen ? [dO(`sen ${ent(g)}° = ${p.textos.sen}`), SEP, dI(`cos ${ent(g)}° = ${p.textos.cos}`)]
        : [TH, ` = ${g}°: no es notable`, SEP, dO(`sen ≈ ${fx(p.sen)}`)];
      if (v.caso === 'vueltas') return [TH, ` = ${g}° = 360° · (${ent(p.vueltas)}) + ${p.reducido}°: mismo P que ${p.reducido}°`];
      if (v.caso === 'tangente') return p.tan === null ? [TH, ` = ${g}°: el haz es vertical; `, dO('tan θ no existe')]
        : [dO(`tan θ ${p.textos.tan ? '= ' + p.textos.tan : valN(p.tan)}`), `: T está ${p.tan > 1e-12 ? 'arriba de A' : p.tan < -1e-12 ? 'abajo de A' : 'en A'}${Math.abs(p.tan) > T_PARED() + 1e-12 ? ', fuera de la pared' : ''}`];
      return [dO(`sen θ ${p.textos.sen ? '= ' + p.textos.sen : valN(p.sen)}`), ` ${alto}`, SEP, dI(`cos θ ${p.textos.cos ? '= ' + p.textos.cos : valN(p.cos)}`), ` ${lado}`];
    },
    invitaciones: [
      { texto: 'En «Seno y coseno», haz que las dos flechas midan igual pero con signos contrarios.',
        logrado: v => casoNoria(v, 'lineas') && Math.abs(pN(v.g).sen) > 1e-9 && Math.abs(pN(v.g).sen + pN(v.g).cos) < 1e-9,
        bien: 'En 135° o en 315°: P queda sobre la diagonal y = −x.',
        pista: 'Busca a mitad de camino entre B y A′, o entre B′ y A.' },
      { texto: 'En «Signos», deja la canastilla donde el seno es negativo y el coseno, positivo.',
        logrado: v => casoNoria(v, 'signos') && pN(v.g).cuadrante === 4,
        bien: 'Cuadrante IV: P está abajo (sen −) y a la derecha (cos +).',
        pista: 'Abajo del eje x y a la derecha del eje y.' },
      { texto: 'En «Notables», busca un ángulo del cuadrante II con seno 1/2.',
        logrado: v => casoNoria(v, 'notables') && MC.normalizar(Math.round(v.g)) === 150,
        bien: '150°: la misma altura que 30°, reflejada en el eje y.',
        pista: 'Primero 30°; después, la canastilla a la misma altura, del otro lado.' },
      { texto: 'En «Vueltas», guarda un ángulo negativo y uno positivo con la canastilla en el mismo sitio.',
        logrado: (v, guardados) => guardados.some(p => guardados.some(q => coterminales(p, q))),
        bien: 'Son coterminales: se diferencian en vueltas completas de 360°.',
        pista: 'Guarda 60° y lleva la canastilla al mismo lugar girando hacia atrás.',
        testigo: [{ caso: 'vueltas', g: -300 }, { caso: 'vueltas', g: 60 }] },
      { texto: 'En «Vueltas», da más de una vuelta en sentido horario y termina en el cuadrante II.',
        logrado: v => casoNoria(v, 'vueltas') && v.g < -360 && pN(v.g).cuadrante === 2,
        bien: 'Por ejemplo, −600° = 360° · (−2) + 120°: lo que sobra cae en el II.',
        pista: 'Pasa −360° y sigue en sentido horario hasta arriba a la izquierda.' },
      { texto: 'En «Tangente», haz que la luz marque T a la altura 1, con la canastilla abajo.',
        logrado: v => casoNoria(v, 'tangente') && pN(v.g).tan !== null && Math.abs(pN(v.g).tan - 1) < 1e-9 && pN(v.g).sen < 0,
        bien: '225°: la luz sale hacia atrás y toca la pared en el mismo T que 45°.',
        pista: 'La lámpara alumbra a los dos lados: mira el haz que sale hacia la pared.' },
    ],
  };

  return {
    unidad: 'trigonometria.circunferencia-trigonometrica',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    // Tabla de letras (propuesta §5): una letra, un significado en toda la unidad.
    letras: { 'θ': 'el arco o ángulo, en grados o en radianes', t: 'un número real: el largo de un arco desde A', O: 'el centro de la C.T., en el origen',
      A: 'el origen de arcos, (1, 0)', B: 'el punto (0, 1)', 'A′': 'el punto (−1, 0)', 'B′': 'el punto (0, −1)', P: 'el extremo del arco θ',
      x: 'la abscisa de P', y: 'la ordenada de P', T: 'el corte de la recta OP con la recta x = 1', Q: 'el corte de la recta OP con la recta y = 1',
      M: 'el corte con el eje x de la recta que toca la C.T. en P', N: 'el corte con el eje y de la recta que toca la C.T. en P', n: 'un número entero de vueltas',
      k: 'un número real que se busca en una condición' },
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/trig-pos.js', '/nucleo/kit/piezas/trig-ct.js', '/plantillas/circunferencia-trig/motor.js', '/nucleo/kit/piezas/trig-noria-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-noria.js', '/app/sala/holo-ronda.js', '/contenido/escenas/trigonometria/circunferencia-trigonometrica.js'],
    // Laboratorio (docs/teoria.md §4b): tres mesas sin preguntas. La primera junta las seis líneas de un mismo P (las
    // ideas las muestran por pares); la segunda compara una línea en dos arcos a la vez, con signo; la tercera suelta el
    // número real hasta casi dos vueltas en cada sentido (la idea 1 llega a ±3). Las ideas 5 y 6 aportan su juego.
    laboratorio: [
      mesaNoria,
      {
        id: 'seis-lineas', titulo: 'Las seis líneas de P', pieza: 'trig-plano',
        consigna: 'Arrastra P por la circunferencia y elige qué líneas ver. La lectura dice en qué cuadrante estás y qué líneas son positivas.',
        controles: [
          { id: 'g', etiqueta: 'θ', color: 'c-h', min: 0, max: 360, paso: 5, inicio: 135, unidad: '°', decimales: 0 },
          { id: 'ver', etiqueta: 'Líneas', opciones: [{ valor: 'sc', texto: 'sen y cos' }, { valor: 'tc', texto: 'tan y cot' }, { valor: 'scc', texto: 'sec y csc' }, { valor: 'seis', texto: 'las seis' }] },
        ],
        dibujo: v => ({ datos: seis(v.g, v.ver), estado: {} }),
        lectura: v => {
          const q = cuadG(v.g);
          if (v.ver === 'seis') return [TH, ` = ${v.g}°: `, q ? `cuadrante ${ROM[q]}; positivas, ${POSITIVAS[q]}` : 'sobre un eje'];
          const [a, b] = { sc: ['sen', 'cos'], tc: ['tan', 'cot'], scc: ['sec', 'csc'] }[v.ver];
          const t = w => (Number.isFinite(w) ? fx(w) : 'no existe');
          return [TH, ` = ${v.g}°: ${a} ${t(RZ[a](v.g))} y ${b} ${t(RZ[b](v.g))}`];
        },
        arrastres: [{ id: 'punto-p', etiqueta: 'punto P del arco θ',
          donde: v => puntaPx(seis(v.g, v.ver), v.g),
          mover: (pt, v) => ({ g: giroMano(seis(v.g, v.ver), pt, v.g) }) }],
        invitaciones: [
          { texto: 'Haz que seno y coseno valgan lo mismo, con signo incluido.',
            logrado: v => iguales(FN.sen(v.g), FN.cos(v.g)),
            bien: 'Pasa en 45° y en 225°. ¿En cuál de los dos son negativos?' },
          { texto: 'Con las seis líneas, haz que solo tangente y cotangente sean positivas.',
            logrado: v => v.ver === 'seis' && cuadG(v.g) === 3,
            bien: 'En el III, x e y son negativas: solo sus cocientes quedan positivos.' },
          { texto: 'Con tan y cot a la vista, deja la tangente sin valor.',
            logrado: v => (v.ver === 'tc' || v.ver === 'seis') && !Number.isFinite(RZ.tan(v.g)),
            bien: 'OP vertical no corta la recta x = 1: sin corte, no hay tangente.' },
          { texto: 'Con sec y csc, busca el P cuya secante quede más cerca del centro.',
            logrado: v => (v.ver === 'scc' || v.ver === 'seis') && Number.isFinite(RZ.sec(v.g)) && Math.abs(Math.abs(RZ.sec(v.g)) - 1) < 1e-9,
            bien: 'Lo más cerca es 1 o −1: la secante nunca entra a la circunferencia.' },
          { texto: 'Guarda dos P de cuadrantes distintos con el mismo seno.',
            logrado: (v, guardados) => cuadG(v.g) > 0 && guardados.some(c => cuadG(c.g) > 0 && cuadG(c.g) !== cuadG(v.g) && iguales(FN.sen(c.g), FN.sen(v.g))),
            bien: 'Misma altura en dos cuadrantes: uno es el reflejo del otro en el eje y.' },
        ],
      },
      {
        id: 'dos-arcos', titulo: 'Dos arcos, una línea', pieza: 'trig-plano',
        consigna: 'Arrastra P₁ y la manija de θ₂, y elige la línea. Compara los dos valores con su signo, no por el largo.',
        controles: [
          CTR_DOS[0], CTR_DOS[1],
          { id: 'fn', etiqueta: 'Línea', opciones: [{ valor: 'cos', texto: 'coseno' }, { valor: 'sen', texto: 'seno' }, { valor: 'tan', texto: 'tangente' }] },
        ],
        dibujo: v => ({ datos: dosArcos(v.a, v.b, v.fn), estado: {} }),
        lectura: v => {
          const p = FN[v.fn](v.a), q = FN[v.fn](v.b), t = w => (Number.isFinite(w) ? fx(w) : 'no existe');
          const rel = !Number.isFinite(p) || !Number.isFinite(q) ? ' y ' : Math.abs(p - q) < 5e-3 ? ' = ' : p > q ? ' > ' : ' < ';
          return [`${v.fn} `, TH1, ` ${Number.isFinite(p) ? '≈' : ''} ${t(p)}`, rel, `${v.fn} `, TH2, ` ${Number.isFinite(q) ? '≈' : ''} ${t(q)}`];
        },
        arrastres: [
          { id: 'punto-1', etiqueta: 'punto P₁ del arco θ₁',
            donde: v => puntaPx(dosArcos(v.a, v.b, v.fn), v.a),
            mover: (pt, v) => ({ a: giroMano(dosArcos(v.a, v.b, v.fn), pt, v.a) }) },
          { id: 'rayo-2', etiqueta: 'rayo del arco θ₂',
            donde: v => puntaPx(dosArcos(v.a, v.b, v.fn), v.b, 0.65),
            mover: (pt, v) => ({ b: giroMano(dosArcos(v.a, v.b, v.fn), pt, v.b) }) },
        ],
        invitaciones: [
          { texto: 'Con el coseno, consigue que la línea más larga sea también la de mayor valor.',
            logrado: v => { const p = FN.cos(v.a), q = FN.cos(v.b); return v.fn === 'cos' && Math.abs(Math.abs(p) - Math.abs(q)) > 1e-9 && (Math.abs(p) > Math.abs(q)) === (p > q); },
            bien: 'La flecha larga apunta a la derecha: así largo y valor coinciden.' },
          { texto: 'Con la tangente, haz que dos arcos que terminan en puntos distintos den el mismo valor.',
            logrado: v => v.fn === 'tan' && !mismoPunto(v.a, v.b) && iguales(FN.tan(v.a), FN.tan(v.b)),
            bien: 'Separados por 180°: OP es la misma recta y corta en el mismo T.' },
          { texto: 'Con el seno, logra el mismo largo para los dos, pero con signos contrarios.',
            logrado: v => v.fn === 'sen' && Math.abs(FN.sen(v.a)) > 1e-9 && Math.abs(FN.sen(v.a) + FN.sen(v.b)) < 1e-9,
            bien: 'Mismo largo, signo opuesto: una flecha sube y la otra baja.' },
          { texto: 'Con el seno, haz que sen θ₁ − sen θ₂ sea lo más grande posible.',
            logrado: v => v.fn === 'sen' && Math.abs(FN.sen(v.a) - FN.sen(v.b) - DIF_MAX) < 1e-9,
            bien: 'θ₁ arriba en B y θ₂ abajo en B′: de 1 a −1 hay 2.' },
        ],
      },
      {
        id: 'numero-sin-tope', titulo: 'El número real, sin tope', pieza: 'trig-ct',
        consigna: 'Arrastra el extremo del arco y da más de una vuelta, en cualquier sentido. La lectura descuenta las vueltas completas de 2π.',
        controles: [CTR_T],
        dibujo: v => ({ datos: arcoLargo(v.t), estado: {} }),
        lectura: v => {
          const k = Math.floor(v.t / DOSPI), resto = v.t - DOSPI * k, q = cuadReal(v.t);
          return [TT, ` = ${fx(v.t)}: ${k === 0 ? 'sin vueltas' : `${k < 0 ? '(' + ent(k) + ')' : k} · 2π + ${fx(resto)}`}; ${q ? 'cuadrante ' + ROM[q] : 'sobre un eje'}`];
        },
        arrastres: [{ id: 'extremo', etiqueta: 'extremo P del arco t',
          donde: v => TC().enPx(arcoLargo(v.t), Math.cos(v.t), Math.sin(v.t)),
          mover: (pt, v) => ({ t: TC().anguloDe(arcoLargo(v.t), pt, { cerca: gradDe(v.t) }) * PI / 180 }) }],
        invitaciones: [
          { texto: 'Busca el menor t positivo que termine en el cuadrante III.',
            logrado: v => v.t === T_III,
            bien: 'Apenas pasa π ≈ 3,14: media vuelta y un poquito más.' },
          { texto: 'Con t distinto de 0, deja P lo más cerca posible de A.',
            logrado: v => v.t !== 0 && aA(v.t) <= CERCA_A + 1e-9,
            bien: 'Casi 2π ≈ 6,28: una vuelta completa mide 2π radios de arco.' },
          { texto: 'Da más de una vuelta en sentido horario y termina en el cuadrante II.',
            logrado: v => v.t < -DOSPI && cuadReal(v.t) === 2,
            bien: 'Se descuenta la vuelta completa y lo que sobra cae en el II.' },
          { texto: 'Guarda dos t de signo contrario que terminen en el mismo cuadrante.',
            logrado: (v, guardados) => cuadReal(v.t) > 0 && guardados.some(c => c.t * v.t < 0 && cuadReal(c.t) === cuadReal(v.t)),
            bien: 'El signo da el sentido; el cuadrante, el lugar donde termina el arco.' },
        ],
      },
    ],
    // Glosario del tema (docs/teoria.md, 4d): de 2 a 4 términos por idea, con `simple` y tres ejemplos. Seno, coseno,
    // tangente, cotangente, secante, cosecante, abscisa, ordenada y cuadrante vienen de unidades anteriores del curso.
    glosario: [
      { termino: 'noria', formas: ['noria', 'norias'],
        def: 'Rueda grande que gira sobre un eje horizontal y lleva canastillas colgadas del borde para pasear a la gente.',
        simple: 'La rueda de la feria que sube y baja a la gente en canastillas.',
        ejemplos: ['En la mesa, la noria mide 1 de radio y su centro es O.', 'Cada canastilla cuelga de un punto del borde y queda siempre derecha.', 'Cuando la rueda gira, la canastilla sube y baja como sen θ.'],
        ver: ['canastilla', 'circunferencia trigonométrica'] },
      { termino: 'canastilla', formas: ['canastilla', 'canastillas'],
        def: 'Asiento con techo que cuelga del borde de una noria. En la mesa, cuelga del punto P.',
        simple: 'El asiento de la noria, colgado del borde de la rueda.',
        ejemplos: ['La canastilla P cuelga del extremo del arco θ.', 'Con θ = 90°, la canastilla está en lo más alto: sen 90° = 1.', 'Su sombra en el piso queda a cos θ del pie del centro.'],
        ver: ['noria', 'línea seno'] },
      { termino: 'circunferencia trigonométrica', formas: ['circunferencias trigonométricas', 'circunferencia trigonométrica', 'C.T.'],
        def: 'Circunferencia de radio 1 con centro en el origen del plano. Sus arcos se miden desde A(1, 0), con signo.',
        simple: 'Una rueda de radio 1 puesta con su centro en el origen.',
        ejemplos: ['Corta los ejes en A(1, 0), B(0, 1), A′(−1, 0) y B′(0, −1).', 'Su vuelta entera mide 2π ≈ 6,28, porque su radio mide 1.', 'Un carrete de 1 cm de radio con su centro en el origen, medido en cm.'],
        ver: ['origen de arcos', 'arco dirigido'] },
      { termino: 'origen de arcos', def: 'El punto A(1, 0) de la circunferencia trigonométrica: desde ahí se mide todo arco.',
        simple: 'El punto de partida de todos los arcos: A, a la derecha.',
        ejemplos: ['El arco π sale de A y llega a A′.', 'El arco −π/2 sale de A y llega a B′.', 'En el carrete, A es donde empieza a enrollarse el hilo.'],
        ver: ['arco dirigido'] },
      { termino: 'arco dirigido', formas: ['arco dirigido', 'arcos dirigidos'],
        def: 'Arco medido desde A con signo: positivo en sentido antihorario y negativo en sentido horario.',
        simple: 'Un arco con signo: el signo dice hacia qué lado se enrolla.',
        ejemplos: ['t = 1: un radio de borde en sentido antihorario, hasta el I.', 't = −1: un radio de borde en sentido horario, hasta el IV.', 't = −π: media vuelta en sentido horario, hasta A′.'],
        ver: ['origen de arcos', 'número real'] },
      { termino: 'número real', formas: ['número real', 'números reales'],
        def: 'Cualquier número de la recta numérica, como −3, 1/2 o π. En la circunferencia trigonométrica es un arco desde A.',
        simple: 'Cualquier número de la recta: positivo, negativo, entero o con decimales.',
        ejemplos: ['−3, 1/2, 2,5 y π son números reales.', 'En la C.T., t = 2 es un arco de 2 radios de borde.', 't = −0,5 es medio radio de borde en sentido horario.'],
        ver: ['arco dirigido'] },
      { termino: 'línea seno', formas: ['línea seno', 'líneas seno'],
        def: 'Flecha vertical del eje x hasta P, el extremo del arco. Su valor con signo es sen θ.',
        simple: 'La altura de P, con signo: más arriba del eje x y menos abajo.',
        ejemplos: ['En 90° mide 1 y apunta hacia arriba: sen 90° = 1.', 'En 210° apunta hacia abajo y mide 1/2: sen 210° = −1/2.', 'En 180° no hay flecha, porque P está sobre el eje x: sen 180° = 0.'],
        ver: ['línea coseno', 'ordenada'] },
      { termino: 'línea coseno', formas: ['línea coseno', 'líneas coseno'],
        def: 'Flecha horizontal que va del eje y hasta P. Su valor con signo, la abscisa de P, es cos θ.',
        simple: 'Lo que P se aparta a la derecha (más) o a la izquierda (menos).',
        ejemplos: ['En 0° mide 1 y apunta a la derecha: cos 0° = 1.', 'En 180° mide 1 y apunta a la izquierda: cos 180° = −1.', 'En 60° apunta a la derecha y mide 1/2: cos 60° = 1/2.'],
        ver: ['línea seno', 'abscisa'] },
      { termino: 'biela', formas: ['biela', 'bielas'],
        def: 'Brazo de la bicicleta que une el pedal con el eje del plato. El pedal gira a su alrededor.',
        simple: 'El brazo que une el pedal con el eje de los pedales.',
        ejemplos: ['Una biela de bicicleta mide unos 17 cm.', 'Con la biela horizontal hacia adelante, el pedal está en A.', 'Las dos bielas de una bicicleta apuntan a lados opuestos.'],
        ver: ['línea seno'] },
      { termino: 'línea tangente', formas: ['línea tangente', 'líneas tangente'],
        def: 'Tramo de la recta x = 1 de A hasta T, el corte con OP. Mide tan θ.',
        simple: 'La altura de la mancha de luz en la pared x = 1.',
        ejemplos: ['En 45°, T está 1 arriba de A: tan 45° = 1.', 'En 0°, T coincide con A: tan 0° = 0.', 'En 90° no hay T: OP es paralela a la recta x = 1.'],
        ver: ['línea cotangente', 'tangente a la circunferencia'] },
      { termino: 'línea cotangente', formas: ['línea cotangente', 'líneas cotangente'],
        def: 'Tramo de la recta y = 1 de B hasta Q, el corte con OP. Mide cot θ.',
        simple: 'Cuánto se corre hacia un lado la luz en la pared y = 1.',
        ejemplos: ['En 45°, Q está 1 a la derecha de B: cot 45° = 1.', 'En 90°, Q coincide con B: cot 90° = 0.', 'En 0° no hay Q: OP es paralela a la recta y = 1.'],
        ver: ['línea tangente'] },
      { termino: 'tangente a la circunferencia', formas: ['tangente a la circunferencia', 'tangentes a la circunferencia'],
        def: 'Recta que toca la circunferencia en un solo punto y es perpendicular al radio que llega a ese punto.',
        simple: 'Una recta que roza la circunferencia sin cortarla.',
        ejemplos: ['La recta x = 1 es tangente a la C.T. en A.', 'La recta y = 1 es tangente a la C.T. en B.', 'Una vereda recta que roza una pileta redonda.'],
        ver: ['línea tangente'] },
      { termino: 'línea secante', formas: ['línea secante', 'líneas secante'],
        def: 'Tramo del eje x de O hasta M, donde lo cruza la recta que roza la C.T. en P.',
        simple: 'Dónde cruza el eje x la recta que roza la C.T. en P.',
        ejemplos: ['En 60°, M está en 2: sec 60° = 2.', 'En 180°, M está en −1: sec 180° = −1.', 'En 90° no hay M: la recta que toca en B es horizontal.'],
        ver: ['línea cosecante', 'tangente a la circunferencia'] },
      { termino: 'línea cosecante', formas: ['línea cosecante', 'líneas cosecante'],
        def: 'Tramo del eje y de O hasta N, donde lo cruza la recta que roza la C.T. en P.',
        simple: 'Dónde cruza el eje y la recta que roza la C.T. en P.',
        ejemplos: ['En 30°, N está en 2: csc 30° = 2.', 'En 270°, N está en −1: csc 270° = −1.', 'En 0° no hay N: la recta que toca en A es vertical.'],
        ver: ['línea secante'] },
      { termino: 'creciente', formas: ['creciente', 'crecientes'],
        def: 'Se dice de una línea cuyo valor, con signo, aumenta mientras el arco avanza, aunque la flecha se acorte.',
        simple: 'Que su número sube mientras el arco avanza.',
        ejemplos: ['En el I, el seno pasa de 0 a 1: es creciente.', 'En el III, el coseno pasa de −1 a 0: crece aunque la flecha se acorte.', 'De −5 a −2, un número sube: −2 es mayor.'],
        ver: ['decreciente'] },
      { termino: 'decreciente', formas: ['decreciente', 'decrecientes'],
        def: 'Se dice de una línea cuyo valor, con signo, disminuye mientras el arco avanza.',
        simple: 'Que su número baja mientras el arco avanza.',
        ejemplos: ['En el II, el coseno pasa de 0 a −1.', 'En el I, la cotangente baja de valores muy grandes a 0.', 'En el III, el seno pasa de 0 a −1, aunque la flecha se alargue.'],
        ver: ['creciente'] },
      { termino: 'intervalo abierto', formas: ['intervalo abierto', 'intervalos abiertos'],
        def: 'Todos los números entre a y b, sin a ni b. Se escribe ⟨a; b⟩.',
        simple: 'Los números que quedan entre dos, sin contar esos dos.',
        ejemplos: ['⟨0; 1⟩ tiene 0,5 y 0,99, pero no 0 ni 1.', 'Si θ está en el I, sen θ ∈ ⟨0; 1⟩.', 'Con corchetes, [0; 1], sí entran 0 y 1.'],
        ver: ['creciente'] },
      { termino: 'largo de una línea', formas: ['largo de una línea', 'largo de la línea', 'largos de las líneas'],
        def: 'Lo que mide la flecha de una línea, sin su signo: el valor, o su opuesto si es negativo.',
        simple: 'Lo que mide la flecha, sin fijarse hacia dónde apunta.',
        ejemplos: ['sen 210° = −1/2, y su largo es 1/2.', 'cos 120° = −1/2: la flecha mide 1/2.', 'tan 135° = −1: el tramo de A hasta T mide 1.'],
        ver: ['línea seno'] },
      { termino: 'ojo de buey', formas: ['ojo de buey', 'ojos de buey'],
        def: 'Ventana redonda, como las de los barcos.',
        simple: 'Una ventana redonda, de vidrio, con un marco grueso.',
        ejemplos: ['Las ventanas redondas de un barco son ojos de buey.', 'Una puerta de cocina con un vidrio redondo lleva un ojo de buey.', 'En esta idea, el ojo de buey tiene 1 m de radio.'],
        ver: ['largo de una línea'] },
    ],
    historia: {
      texto: 'En el siglo XV, Regiomontanus escribió De triangulis, que ordenó lo que se sabía de triángulos planos y esféricos para la astronomía. Sus tablas relacionaban lados y ángulos con muchos cálculos. La circunferencia de radio 1 es una elección moderna: quita el factor de escala y deja leer cada razón como un segmento. El problema sigue siendo el mismo: ver las seis razones juntas sin perder sus signos.',
      pregunta: '¿Qué gana una tabla si el radio vale exactamente 1?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Regiomontanus», MacTutor, University of St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Regiomontanus/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      noria: ['lineas-seno-coseno', 'arcos-reales', 'variacion-cuadrantes', 'lineas-tangente-cotangente'],
      'seis-lineas': ['lineas-seno-coseno', 'lineas-tangente-cotangente', 'lineas-secante-cosecante'],
      'dos-arcos': ['lineas-seno-coseno', 'variacion-cuadrantes'],
      'numero-sin-tope': ['arcos-reales'],
    },
    ideas: [arcosReales, senoCoseno, tangente, secante, variacion, areas],
  };
});
