/*
 * Generador «Simetría»: la práctica de las cuatro ideas de geometria.simetria (contenido/teoria/geometria/simetria.js).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['geo-simetria']) y en Node.
 * Propuesta: docs/etapa15/propuesta-geometria.md. Etapa 15: la unidad no tenía práctica por idea (solo la escena
 * plantillas/simetria, que queda marcada para rehacer).
 *
 * Tipos por idea (nivel 1: un paso; 2: dos pasos; 3: de examen). Todas las respuestas son un número positivo:
 *   simetria-axial    absc (1): la abscisa de P′ con el eje x = h · distPP (2): cuánto mide PP′ · rio (3): el recorrido
 *                     mínimo de A a B tocando una recta
 *   simetria-central  ordC (1): la ordenada de P′ respecto de O · distC (2): cuánto mide PP′ · paral (3): la suma de
 *                     las coordenadas del cuarto vértice de un paralelogramo
 *   dos-reflejos      tras (1): la traslación con dos ejes paralelos · ang (2): el ángulo entre los ejes desde el giro ·
 *                     final (3): la abscisa final tras dos rectas verticales
 *   simetria-plano    cota (1): la altura de P′ con el plano z = c · planos (2): planos de simetría de un sólido ·
 *                     cable (3): el cable mínimo que toca el piso
 * Todos se resuelven con el texto (sin figura).
 *
 * Datos (contrato, punto 13): una línea por dato, las mismas de la teoría, nunca el paso hecho. Errores: BG10
 * (documentado: Moravcová y otros, 2021) y GE-SIM (hipótesis) de docs/investigacion/geometria-ideas-erroneas.md y de la
 * investigación de la etapa 15. Cada explicación dice qué es el valor que dio el alumno. Cuentas comprobadas aparte
 * (casos.json, «verificacion») y en generador.test.js, que rehace cada respuesta con construcciones geométricas.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geo-simetria';
  const GE = 'docs/investigacion/geometria-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const pn = x => (x < 0 ? `(${f(x)})` : f(x));
  const par = p => `(${f(p[0])}; ${f(p[1])})`, tri = p => `(${f(p[0])}; ${f(p[1])}; ${f(p[2])})`;
  const er = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: id === 'BG10' ? 'documentado' : 'hipotesis', fuente: GE });
  const exacto = x => Math.abs(Math.round(x * 100) / 100 - x) < 1e-9;
  const num = x => f(x), u = un => x => `${exacto(x) ? '' : '≈ '}${f(x)} ${un}`, gr = x => `${f(x)}°`;
  const ent = (rng, lo, hi) => lo + Math.floor(rng.sig() * (hi - lo + 1));
  const sig = rng => (rng.sig() < 0.5 ? -1 : 1);

  const D = {
    per: 'Simétrico respecto de una recta: P′ está en la perpendicular al eje por P, a igual distancia y del otro lado.',
    xh: 'Respecto de la recta x = h: (x; y) → (2h − x; y).',
    yk: 'Respecto de la recta y = k: (x; y) → (x; 2k − y).',
    ex: 'Respecto del eje x: (x; y) → (x; −y).',
    cons: 'Una reflexión conserva las distancias: un segmento y su imagen miden lo mismo.',
    recto: 'El camino más corto entre dos puntos es el segmento que los une.',
    dist: 'Distancia entre (x₁; y₁) y (x₂; y₂): √((x₂ − x₁)² + (y₂ − y₁)²).',
    cen: 'Simétrico respecto de un punto O: O es el punto medio de PP′.',
    oh: 'Respecto del punto O(h; k): (x; y) → (2h − x; 2k − y).',
    para: 'En un paralelogramo, las diagonales se cortan en su punto medio.',
    dpar: 'Dos reflejos en ejes paralelos separados d: una traslación de 2d, del primer eje hacia el segundo.',
    dcor: 'Dos reflejos en ejes que se cortan en O con ángulo θ: un giro de 2θ alrededor de O.',
    orden: 'Primero se refleja en la primera recta; después, lo que salió se refleja en la segunda.',
    pl: 'Simétrico respecto de un plano: P′ está en la perpendicular al plano por P, a igual distancia y del otro lado.',
    xyz: 'Coordenadas en el espacio: (x; y; z); el piso es el plano xy y z es la altura.',
    pxy: 'Respecto del plano xy: (x; y; z) → (x; y; −z).',
    pzc: 'Respecto del plano horizontal z = c: (x; y; z) → (x; y; 2c − z).',
    d3: 'Distancia entre (x₁; y₁; z₁) y (x₂; y₂; z₂): √((x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²).',
    cons3: 'Un reflejo en un plano conserva las distancias: AQ = A′Q si Q está en el plano.',
    tp: 'Un sólido tiene un plano de simetría si, al reflejarlo en ese plano, cae sobre sí mismo.',
    te: 'Una figura tiene un eje de simetría si, al reflejarla en esa recta, cae sobre sí misma.',
  };
  const TERNAS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 9, 15]];

  // ---------- Idea 1: reflejo en una recta ----------
  function absc(rng) {
    const h = ent(rng, 2, 6), a = h - ent(rng, 1, 7), b = ent(rng, 1, 6) * sig(rng), x = 2 * h - a;
    return { enunciado: [`El punto P${par([a, b])} se refleja en la recta x = ${h}.`], pregunta: ['¿Cuál es la abscisa (la x) de su simétrico P′?'], datos: [D.per, D.xh, D.yk], correcta: x, fmt: num,
      errores: [er('GE-SIM1', Math.abs(a), `Cambiar el signo de la x sirve con el eje y. Con la recta x = ${h}, la x pasa a 2 · ${h} − ${pn(a)}.`),
        er('GE-SIM3', h - a, `${f(h - a)} es la distancia de P al eje. La abscisa de P′ es la del eje más esa distancia.`),
        er('GE-SIM1', Math.abs(2 * h - b), 'La cuenta 2h menos la coordenada está bien, pero se hizo con la y. La recta x = h es vertical: cambia la x.'),
        er('GE-SIM3', h, `${h} es la abscisa del eje: ahí llega la perpendicular desde P. El simétrico queda del otro lado, a la misma distancia.`)],
      solucion: [['El eje es vertical: la y no cambia y la x pasa al otro lado, a la misma distancia.'], [`2 · ${h} − ${pn(a)} = `, v('x', f(x)), '.']], _datos: { tipo: 'absc', idea: 'simetria-axial', nivel: 1 } };
  }
  function distPP(rng) {
    const k = ent(rng, -3, 3), d = ent(rng, 2, 9), a = ent(rng, -5, 5), b = k + d * sig(rng);
    return { enunciado: [`El punto P${par([a, b])} se refleja en la recta y = ${f(k)}.`], pregunta: ['¿Qué distancia hay entre P y su simétrico P′?'], datos: [D.per, D.xh, D.yk], correcta: 2 * d, fmt: num,
      errores: [er('GE-SIM3', d, `${d} es la distancia de P al eje. P′ está del otro lado, a otro tanto: entre los dos hay el doble.`),
        er('GE-SIM1', 2 * Math.abs(b), 'Eso sería con el eje x como espejo. La distancia al eje se mide hasta la recta dada, no hasta el eje x.'),
        er('GE-SIM1', 2 * Math.abs(a), 'La recta y = k es horizontal: la distancia de P a ella se mide en vertical, con las y, no con las x.'),
        er('GE-SIM3', 4 * d, 'Duplicar está bien, pero una vez: una distancia hasta el eje y otra igual del otro lado.')],
      solucion: [[`La distancia de P al eje se mide en vertical: ${f(d)}.`], [`PP′ = 2 · ${f(d)} = `, v('x', f(2 * d)), '.']], _datos: { tipo: 'distPP', idea: 'simetria-axial', nivel: 2 } };
  }
  function rio(rng) {
    const [dx, sy, L] = rng.elegir(TERNAS), p = ent(rng, 1, sy - 1), q = sy - p, a = ent(rng, 0, 4), A = [a, p], B = [a + dx, q], km = u('km');
    return { enunciado: [`Un canal recto corre por el eje x. Hay que ir de A${par(A)} al canal y después a B${par(B)}. Las coordenadas están en kilómetros.`], pregunta: ['¿Cuánto mide el camino más corto?'], datos: [D.ex, D.cons, D.recto, D.dist], correcta: L, fmt: km,
      errores: [er('GE-SIM-directo', Math.hypot(dx, q - p), 'Ese es el segmento de A a B, que no toca el canal. Se refleja A en el canal y se mide de A′ a B.'),
        er('GE-SIM-directo', p + dx + q, 'Ese camino baja recto al canal, sigue por la orilla y sube: toca el canal, pero no es el más corto.'),
        er('GE-SIM-directo', dx + Math.abs(q - p), 'Sumar lo que se avanza a lo ancho y a lo alto no da la distancia, y ese camino no toca el canal.'),
        er('GE-SIM-directo', dx, `${dx} km es solo lo que se avanza a lo ancho. Falta bajar hasta el canal y volver a subir.`)],
      solucion: [[`Se refleja A en el canal: A′${par([a, -p])}. El camino A–Q–B mide lo mismo que A′–Q–B.`], [`A′B = √(${dx}² + ${sy}²) = `, v('x', km(L)), '.']], _datos: { tipo: 'rio', idea: 'simetria-axial', nivel: 3 } };
  }

  // ---------- Idea 2: simetría central ----------
  function ordC(rng) {
    const O = [ent(rng, -4, 4), ent(rng, 2, 6)], Pp = [O[0] + ent(rng, 1, 5) * sig(rng), O[1] - ent(rng, 1, 7)], y = 2 * O[1] - Pp[1];
    return { enunciado: [`El punto P${par(Pp)} tiene su simétrico P′ respecto del punto O${par(O)}.`], pregunta: ['¿Cuál es la ordenada (la y) de P′?'], datos: [D.cen, D.oh], correcta: y, fmt: num,
      errores: [er('BG10', Math.abs(Pp[1]), 'Dejar la y igual, o solo cambiarle el signo, es reflejar en una recta. Respecto de un punto cambian las dos coordenadas.'),
        er('GE-SIM3', O[1] - Pp[1], `${f(O[1] - Pp[1])} es lo que sube de P a O. Falta subir otro tanto desde O.`),
        er('GE-SIM3', O[1], `${O[1]} es la ordenada del centro. P′ queda al otro lado de O, a la misma distancia.`),
        er('GE-SIM3', y + O[1] - Pp[1], 'Desde P se sube dos veces la distancia hasta O, no tres.'),
        er('GE-SIM3', 2 * y - Pp[1], 'O es el punto medio de PP′; aquí se tomó a P′ como punto medio de otro tramo, y quedó demasiado lejos.'),
        er('GE-SIM1', Math.abs(2 * O[0] - Pp[0]), 'Esa cuenta está bien hecha, pero con las x: es la abscisa de P′, no su ordenada.')],
      solucion: [['O queda en la mitad de PP′: la y de P′ es dos veces la de O menos la de P.'], [`2 · ${O[1]} − ${pn(Pp[1])} = `, v('x', f(y)), '.']], _datos: { tipo: 'ordC', idea: 'simetria-central', nivel: 1 } };
  }
  function distC(rng) {
    const [dx, dy, L] = rng.elegir(TERNAS.slice(0, 6)), Pp = [ent(rng, -3, 3), ent(rng, -3, 3)], O = [Pp[0] + dx * sig(rng), Pp[1] + dy * sig(rng)];
    return { enunciado: [`P′ es el simétrico de P${par(Pp)} respecto del punto O${par(O)}.`], pregunta: ['¿Cuánto mide el segmento PP′?'], datos: [D.cen, D.dist], correcta: 2 * L, fmt: num,
      errores: [er('GE-SIM-pie', L, `${L} es la distancia de P a O. P′ está al otro lado de O, a otro tanto.`),
        er('GE-SIM4', 2 * (dx + dy), 'Duplicar está bien, pero la distancia de P a O no es la suma de lo que se avanza en x y en y: lleva raíz.'),
        er('GE-SIM4', dx + dy, 'Sumar lo que se avanza en x y en y no da la distancia de P a O; y además hay que duplicarla.'),
        er('GE-SIM3', 4 * L, 'Duplicar está bien, pero una sola vez: de P a O y de O a P′.')],
      solucion: [[`PO = √(${dx}² + ${dy}²) = ${L}.`], [`PP′ = 2 · ${L} = `, v('x', f(2 * L)), '.']], _datos: { tipo: 'distC', idea: 'simetria-central', nivel: 2 } };
  }
  function paral(rng) {
    const O = [ent(rng, 4, 7), ent(rng, 4, 7)], A = [O[0] - ent(rng, 2, 4), O[1] - ent(rng, 2, 3)], B = [O[0] + ent(rng, 1, 3), O[1] - ent(rng, 1, 3)], Dv = [2 * O[0] - B[0], 2 * O[1] - B[1]], C = [2 * O[0] - A[0], 2 * O[1] - A[1]];
    return { enunciado: [`En el paralelogramo ABCD, A${par(A)}, B${par(B)}, y las diagonales AC y BD se cortan en O${par(O)}.`], pregunta: ['¿Cuánto suman las dos coordenadas del vértice D?'], datos: [D.para, D.cen, D.oh], correcta: Dv[0] + Dv[1], fmt: num,
      errores: [er('GE-SIM4', C[0] + C[1], `Esa suma es la del vértice C${par(C)}, el de enfrente de A. D está enfrente de B.`),
        er('BG10', Dv[0] + B[1], 'Se cambió solo la x de B, como al reflejar en una recta vertical. Respecto de O cambian las dos coordenadas.'),
        er('GE-SIM3', Math.abs(O[0] - B[0] + O[1] - B[1]), 'Restar las coordenadas de B y O da el paso de B a O. Falta darlo otra vez desde O.'),
        er('GE-SIM3', O[0] + O[1], `Esa suma es la del punto O${par(O)}. D queda al otro lado de O, a la misma distancia que B.`)],
      solucion: [['Las diagonales se cortan en su punto medio: D es el simétrico de B respecto de O.'], [`D(2 · ${O[0]} − ${pn(B[0])}; 2 · ${O[1]} − ${pn(B[1])}) = D${par(Dv)}.`], [`${f(Dv[0])} + ${pn(Dv[1])} = `, v('x', f(Dv[0] + Dv[1])), '.']], _datos: { tipo: 'paral', idea: 'simetria-central', nivel: 3 } };
  }

  // ---------- Idea 3: dos reflejos seguidos ----------
  function tras(rng) {
    const d = rng.elegir([12, 15, 18, 25, 35, 45, 60, 75]), cm = u('cm');
    return { enunciado: [`Dos espejos paralelos están separados ${d} cm. Una figura se refleja en uno, y esa imagen, en el otro.`], pregunta: ['¿Cuánto quedó trasladada la figura?'], datos: [D.dpar, D.dcor], correcta: 2 * d, fmt: cm,
      errores: [er('GE-SIM-angulo', d, 'La traslación no mide lo que separa a los espejos, sino el doble.'),
        er('GE-SIM-angulo', d / 2, 'La separación no se parte: se duplica.'),
        er('GE-SIM-angulo', 4 * d, 'Duplicar está bien, pero una sola vez.'),
        er('GE-SIM-angulo', 3 * d, 'La figura cruza la separación dos veces, una por reflejo, no tres.')],
      solucion: [['Ejes paralelos: los dos reflejos son una traslación del doble de la separación.'], [`2 · ${d} = `, v('x', cm(2 * d)), '.']], _datos: { tipo: 'tras', idea: 'dos-reflejos', nivel: 1 } };
  }
  function ang(rng) {
    const th = rng.elegir([20, 25, 35, 40, 50, 55, 65, 70, 80]), g = 2 * th;
    return { enunciado: [`Una figura se reflejó en un eje, y su imagen, en otro eje que corta al primero en O. En total giró ${g}° alrededor de O.`], pregunta: ['¿Qué ángulo forman los dos ejes?'], datos: [D.dpar, D.dcor], correcta: th, fmt: gr,
      errores: [er('GE-SIM-angulo', g, 'El ángulo entre los ejes no es igual al giro: el giro es su doble.'),
        er('GE-SIM-angulo', 2 * g, 'El doble va al revés: el giro es el doble del ángulo. Aquí te dan el giro, así que se divide.'),
        er('GE-SIM-cancela', 90, 'Con ejes a 90° el giro habría sido de 180°, media vuelta.'),
        er('GE-SIM-angulo', 180 - g, 'No hay que completar a 180°: el ángulo entre los ejes es la mitad del giro.')],
      solucion: [['Ejes que se cortan: el giro es el doble del ángulo entre ellos.'], [`${g}° ÷ 2 = `, v('x', gr(th)), '.']], _datos: { tipo: 'ang', idea: 'dos-reflejos', nivel: 2 } };
  }
  function final(rng) {
    const h1 = ent(rng, 1, 4), sp = ent(rng, 2, 5), h2 = h1 + sp, a = ent(rng, 1, 6), b = ent(rng, 1, 6) * sig(rng), x1 = 2 * h1 - a, x2 = 2 * h2 - x1;
    return { enunciado: [`El punto P${par([a, b])} se refleja en la recta x = ${h1}, y su imagen, en la recta x = ${h2}.`], pregunta: ['¿Cuál es la abscisa (la x) del punto final?'], datos: [D.xh, D.orden, D.dpar], correcta: x2, fmt: num,
      errores: [er('GE-SIM-inicial', 2 * h2 - a, 'La fórmula está bien usada, pero sobre P. El segundo reflejo se aplica a la imagen del primero.'),
        er('GE-SIM-angulo', a + sp, 'P no avanza la separación de los ejes, sino el doble.'),
        er('GE-SIM-orden', Math.abs(a - 2 * sp), 'La traslación va del primer eje hacia el segundo: aquí, hacia la derecha.'),
        er('GE-SIM-angulo', a + 4 * sp, 'Duplicar la separación de los ejes está bien, pero una sola vez.'),
        er('GE-SIM-angulo', a + 3 * sp, 'P avanza dos veces la separación de los ejes, no tres.'),
        er('GE-SIM-inicial', Math.abs(x1), 'Esa es la abscisa de la primera imagen. Falta el segundo reflejo.')],
      solucion: [[`Primer reflejo: 2 · ${h1} − ${a} = ${f(x1)}.`], [`Segundo reflejo, sobre esa imagen: 2 · ${h2} − ${pn(x1)} = `, v('x', f(x2)), '.']], _datos: { tipo: 'final', idea: 'dos-reflejos', nivel: 3 } };
  }

  // ---------- Idea 4: reflejo en un plano ----------
  function cota(rng) {
    const c = ent(rng, 4, 8), z = c - ent(rng, 1, 9), Pp = [ent(rng, 1, 5) * sig(rng), ent(rng, 1, 5) * sig(rng), z], zz = 2 * c - z;
    return { enunciado: [`El punto P${tri(Pp)} se refleja en el plano horizontal z = ${c}.`], pregunta: ['¿Cuál es la altura (la z) de su simétrico P′?'], datos: [D.xyz, D.pl, D.pxy, D.pzc], correcta: zz, fmt: num,
      errores: [er('GE-SIM1', Math.abs(z), `Cambiar el signo de z sirve con el plano xy. Con el plano z = ${c}, la z pasa a 2 · ${c} − ${pn(z)}.`),
        er('GE-SIM3', c - z, `${f(c - z)} es la distancia de P al plano. La altura de P′ es la del plano más esa distancia.`),
        er('GE-SIM-pie', c, `${c} es la altura del plano: ahí llega la perpendicular desde P. El simétrico queda del otro lado.`),
        er('GE-SIM3', 2 * c, 'Falta restar la altura de P: la z pasa a dos veces la del plano menos la de P.')],
      solucion: [['El plano es horizontal: x e y no cambian, y la z pasa al otro lado, a la misma distancia.'], [`2 · ${c} − ${pn(z)} = `, v('x', f(zz)), '.']], _datos: { tipo: 'cota', idea: 'simetria-plano', nivel: 1 } };
  }
  const SOL = [
    { nom: 'un prisma recto de base cuadrada, más alto que ancho', n: 5, por: '4 planos verticales, uno por cada eje del cuadrado de la base, y 1 horizontal a media altura', e: [[9, 'Esos son los del cubo. Aquí las caras laterales son rectángulos: los planos inclinados ya no sirven.'], [4, 'Los 4 verticales están bien. Falta el horizontal, a media altura.'], [3, 'Los 3 paralelos a las caras están bien. Faltan los 2 verticales por las diagonales de la base.'], [6, 'Hay un solo plano horizontal, no dos: el que pasa a media altura.']] },
    { nom: 'una caja con largo, ancho y alto distintos', n: 3, por: 'solo los 3 planos paralelos a las caras, a media distancia entre dos caras opuestas', e: [[9, 'Esos son los del cubo. Con tres medidas distintas, ningún plano por aristas opuestas sirve.'], [6, 'Los 3 paralelos a las caras están bien. Un plano por la diagonal de una cara rectangular no es de simetría.'], [5, 'Los 3 paralelos a las caras están bien. Los que pasan por diagonales de una cara no: la cara es un rectángulo.'], [1, 'No es uno solo: hay un plano por cada par de caras opuestas.']] },
    { nom: 'una pirámide regular de base cuadrada', n: 4, por: '4 planos verticales por la punta, uno por cada eje del cuadrado de la base; no hay horizontal', e: [[5, 'Los 4 verticales están bien. No hay plano horizontal: la punta no tiene pareja abajo.'], [2, 'Faltan los 2 planos que pasan por las diagonales de la base.'], [8, 'Cada plano se contó dos veces: el cuadrado tiene 4 ejes, y por cada uno pasa un solo plano.'], [9, 'Esos son los del cubo. En la pirámide, todos los planos pasan por la punta.']] },
    { nom: 'un prisma recto cuya base es un triángulo equilátero', n: 4, por: '3 planos verticales, uno por cada eje del triángulo de la base, y 1 horizontal a media altura', e: [[3, 'Los 3 verticales están bien. Falta el horizontal, a media altura.'], [6, 'Cada plano vertical se contó dos veces. Son 3 verticales y 1 horizontal.'], [5, 'Los verticales son 3, no 4: uno por cada eje del triángulo equilátero.'], [1, 'El horizontal está bien. Faltan los 3 verticales, uno por cada eje de la base.']] },
    { nom: 'un prisma recto cuya base es un hexágono regular', n: 7, por: '6 planos verticales, uno por cada eje del hexágono de la base, y 1 horizontal a media altura', e: [[6, 'Los 6 verticales están bien. Falta el horizontal, a media altura.'], [4, 'El hexágono regular tiene 6 ejes: 3 por vértices opuestos y 3 por puntos medios de lados opuestos.'], [12, 'Cada plano vertical se contó dos veces. Son 6 verticales y 1 horizontal.'], [3, 'Faltan los 3 planos por los puntos medios de lados opuestos, y el horizontal.']] },
  ];
  function planos(rng) {
    const g = rng.elegir(SOL), pls = x => `${f(x)} ${x === 1 ? 'plano' : 'planos'}`;
    return { enunciado: [`Piensa en ${g.nom}.`], pregunta: ['¿Cuántos planos de simetría tiene?'], datos: [D.tp, D.te], correcta: g.n, fmt: pls,
      errores: g.e.map(([n, t]) => er('GE-SIM5', n, t)),
      solucion: [[`Se cuentan por clases: ${g.por}.`], ['En total, ', v('x', pls(g.n)), '.']], _datos: { tipo: 'planos', idea: 'simetria-plano', nivel: 2 } };
  }
  function cable(rng) {
    const [dx, dy, sz, L] = rng.elegir([[2, 3, 6, 7], [3, 2, 6, 7], [1, 4, 8, 9], [4, 1, 8, 9], [2, 6, 9, 11], [6, 2, 9, 11], [4, 4, 7, 9], [3, 4, 12, 13], [4, 3, 12, 13], [6, 6, 7, 11]]);
    let p = ent(rng, 1, sz - 1); if (2 * p === sz) p += 1;
    const q = sz - p, B = [dx, dy, q], m = u('m');
    return { enunciado: [`En un cuarto, el piso es el plano xy y las coordenadas están en metros. Un cable va de A(0; 0; ${p}) a un punto del piso y de ahí a B${tri(B)}.`], pregunta: ['¿Cuánto mide el cable, como mínimo?'], datos: [D.pxy, D.cons3, D.recto, D.d3], correcta: L, fmt: m,
      errores: [er('GE-SIM-directo', Math.hypot(dx, dy, q - p), 'Ese es el segmento de A a B, que no toca el piso. Se refleja A en el piso y se mide de A′ a B.'),
        er('GE-SIM-directo', p + Math.hypot(dx, dy) + q, 'Ese cable baja recto, cruza el piso y sube recto: toca el piso, pero no es el más corto.'),
        er('GE-SIM-directo', dx + dy + sz, 'Sumar lo que se avanza en cada dirección no da la distancia: lleva raíz.'),
        er('GE-SIM-directo', Math.hypot(dx, dy), 'Eso es solo lo que se avanza sobre el piso. Falta bajar desde A y subir hasta B.')],
      solucion: [[`Se refleja A en el piso: A′(0; 0; ${f(-p)}). El cable A–Q–B mide lo mismo que A′–Q–B.`], [`A′B = √(${dx}² + ${dy}² + ${sz}²) = `, v('x', m(L)), '.']], _datos: { tipo: 'cable', idea: 'simetria-plano', nivel: 3 } };
  }

  const TIPOS = { absc, distPP, rio, ordC, distC, paral, tras, ang, final, cota, planos, cable };
  const IDEAS = {
    'simetria-axial': ['absc', 'distPP', 'rio'],
    'simetria-central': ['ordC', 'distC', 'paral'],
    'dos-reflejos': ['tras', 'ang', 'final'],
    'simetria-plano': ['cota', 'planos', 'cable'],
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cuatro ideas.
  const PAPEL = { 'papel-1': 'absc', 'papel-2': 'ordC', 'papel-3': 'tras', 'papel-4': 'cota', 'papel-5': 'distC', 'papel-6': 'planos', 'papel-7': 'rio', 'papel-8': 'final' };
  // Prueba del curso (reserva sim-01 y sim-02: catalogo/pruebas/geometria.json): los tipos que miden esos ítems. Los
  // ítems usan otros contextos y números (pruebas.test.js comprueba que no repiten un problema de este generador).
  const PRUEBA = { 'sim-01': 'rio', 'sim-02': 'planos' };

  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[String(semilla)] || PRUEBA[String(semilla)] || opciones.tipo;
    const idea = opciones.idea && IDEAS[opciones.idea] ? opciones.idea : rng.elegir(Object.keys(IDEAS));
    const tipo = fijo || rng.elegir(IDEAS[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const pr = TIPOS[tipo](rng);
      if (!(pr.correcta > 0)) continue;
      const errores = pr.errores.filter(e => Number.isFinite(e.valor) && e.valor > 0 && Math.abs(e.valor - pr.correcta) >= 0.02 * pr.correcta && P.enEscala(e.valor, pr.correcta, e.id));
      const alternativas = P.armar({ correcta: pr.correcta, errores, rng, texto: pr.fmt });
      if (alternativas.length < 4) continue;
      return { id: `${ID}#${semilla}`, variables: { x: { nombre: 'lo que se pide', color: 'f' } },
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: pr.correcta, unidad: '' }, _datos: Object.assign({ valor: pr.correcta }, pr._datos) };
    }
    throw new Error(`${ID}: no se pudo generar un problema con 4 alternativas distintas (${tipo})`);
  }

  // TIPOS_POR_IDEA: lo que lee el catálogo para «Practicar por idea» (herramientas/construir-catalogo.js).
  return { id: ID, titulo: 'Simetría', generar, TIPOS: Object.keys(TIPOS), IDEAS, TIPOS_POR_IDEA: IDEAS };
});
