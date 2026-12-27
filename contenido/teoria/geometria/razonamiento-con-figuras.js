/*
 * Teoría de «Razonamiento con figuras» (geometria.razonamiento-con-figuras). Molde: docs/teoria.md. Propuesta:
 * docs/etapa14/propuesta-geometria.md (etapa 14, 3 dic 2026; criterio delegado). Fuentes: Battista y Clements (1996)
 * para los cubitos que no se ven; el resto, cuentas propias comprobadas una por una en la prueba de la unidad.
 * Compañera: Neri (nutria). Pieza propia: geo-razona (nucleo/kit/piezas/geo-razona.js); el laboratorio 3D usa
 * geo-cubitos-3d.
 *
 * Ficha de tarea
 *   Promesa: razonar con figuras sin confiar en la vista: el borde de piezas pegadas se cuenta por uniones, una serie se
 *     parte en rasgos con su propio ciclo, una regla se prueba en todas las figuras, los segmentos y los triángulos se
 *     cuentan por parejas, los rectángulos por dos parejas de líneas y los cubitos por pisos y por clases.
 *   Persona y condiciones: postulante de 5.º de secundaria, celular a 360 px, sin audio, quizás sin conexión.
 *   Resultado observable: calcula el perímetro de figuras de cuadrados iguales con 4N − 2E; halla la figura del lugar n
 *     con el resto de dividir; elige la regla de una distribución que cumple en todas; cuenta segmentos, triángulos de
 *     un abanico, rectángulos de una cuadrícula y cubitos de un cubo pintado, con su fórmula y sin dibujarlos todos.
 *   Orden de atención: 1.º la figura y su lectura · 2.º la pregunta · acción: «Comprobar» · fondo: Neri.
 *   Duda que resuelve: «¿cómo sé que no me faltó contar nada?»: se cuenta por lo que fija cada figura (una pareja de
 *     puntos, de rayos, de líneas), no mirándolas una por una.
 *
 * Notación (propuesta §5): ℓ el lado de cada baldosa; N el número de baldosas; E las uniones; P el perímetro; n el lugar
 * de una figura en una serie (en los cubos, los cubitos por arista); k el ciclo de un rasgo; a, b, c los números de una
 * tarjeta; p los puntos de una recta; r los rayos de un abanico; t las transversales; h y v los listones (o líneas)
 * horizontales y verticales.
 * Colores (propuesta §6): naranja (c-o) las baldosas, el primer rasgo de una serie, los puntos o rayos, los listones
 * horizontales y la arista n; turquesa (c-i) las uniones, el segundo rasgo, las transversales y los listones verticales;
 * violeta (c-f) solo lo pedido, en el texto del resuelto y en la respuesta; en las figuras lo pedido va con «?». Sin
 * verde ni carmín fuera del laboratorio 3D (sus cuatro colores nombran las clases de cubitos).
 * Códigos: GE4 y GE13 documentados, GE5 parcial; GE-RCF1 a GE-RCF12, hipótesis (docs/investigacion/geometria-ideas-erroneas.md).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/geo-razona.js'))
    : fabrica(root.Kit, root.Kit.piezas['geo-razona']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, PR) {
  'use strict';
  const GR = 'geo-razona';
  const fig = (datos, estado = {}) => ({ pieza: GR, datos, estado });
  const f = (x, d = 2) => Kit.formatear(x, d);
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t });
  const Y = '   y   ', FL = '   →   ', RL = '   ·   ', SEP = ';   ';
  // Una relación que no se parte en dos líneas: sus espacios pasan a espacios duros (U+00A0); los separadores no
  // (contenido/teoria/geometria/junto.test.js).
  const junto = x => (typeof x === 'string' ? (x === Y || x === FL || x === RL || x === SEP ? x : x.replace(/(?<! ) (?! )/g, '\u00a0')) : Array.isArray(x) ? x.map(junto) : x && x.t ? Object.assign({}, x, { t: junto(x.t) }) : x);
  const NO_ESC = ' El dibujo no está a escala.';
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  // Las opciones: la correcta y los errores que dan un valor distinto; siempre 4 si se puede. Con valor numérico, un
  // distractor a menos del 2 % de la correcta se deja fuera. Con texto (una figura descrita), se compara el texto.
  function ops(correcta, distractores, fmt, n = 4) {
    const cv = typeof correcta === 'object' ? correcta : { valor: correcta, texto: fmt(correcta) };
    const vistos = new Set([cv.texto]);
    const out = [{ id: 'c', texto: cv.texto, correcta: true }];
    for (const d of distractores) {
      if (d.valor !== undefined && cv.valor !== undefined) {
        if (!Number.isFinite(d.valor) || d.valor < 0) continue;
        if (Math.abs(d.valor - cv.valor) < 0.02 * Math.abs(cv.valor) || d.valor === cv.valor) continue;
      }
      const txt = d.texto || fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      out.push({ id: d.id, texto: txt, error: d.error, siFuera: typeof d.siFuera === 'function' ? d.siFuera(txt) : d.siFuera });
    }
    return out.slice(0, n);
  }
  // «Ahora tú» no repite un ejemplo de su idea ni la predicción: firma de números y pregunta.
  const firmaDe = t => { const q = Kit.plano(t); return `${(q.match(/\d+(?:[   ]\d{3})*(?:,\d+)?/g) || []).join(' ')}|${((q.match(/¿[^?]*\?/g) || []).pop() || '').replace(/\d+(?:,\d+)?/g, '#')}`; };
  const firmasDe = (ejs, mas = []) => new Set(ejs.map(e => firmaDe(e.enunciado)).concat(mas.map(firmaDe)));
  function conCuatro(caso, r, vetadas) {
    for (let i = 0; i < 400; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && !(vetadas && vetadas.has(firmaDe(c.pregunta)))) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  const cm = x => `${f(x)} cm`;
  // Un número con su sustantivo, sin «1 uniones» (texto-crudo).
  const pl = (k, uno, varios) => `${f(k)} ${k === 1 ? uno : varios}`;
  const ORD = k => `${k}.ª`;
  // Las alternativas A–E de un ejemplo de nivel 3: la correcta en el lugar pedido.
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];
  function alternativas(correcta, otras, letra) {
    const i = LETRAS.indexOf(letra), l = otras.slice(0, 4);
    l.splice(i, 0, correcta);
    return l;
  }

  // ======================= Idea 1: el perímetro de piezas pegadas =======================
  // Las uniones de una figura de baldosas (celdas [col, fila]): pares de celdas que comparten un lado.
  const unionesDe = cs => { const h = new Set(cs.map(c => `${c[0]},${c[1]}`)); return cs.reduce((k, [c, r]) => k + (h.has(`${c + 1},${r}`) ? 1 : 0) + (h.has(`${c},${r + 1}`) ? 1 : 0), 0); };
  const ladosDe = cs => 4 * cs.length - 2 * unionesDe(cs);
  const rect = (fi, co) => { const l = []; for (let r = 0; r < fi; r++) for (let c = 0; c < co; c++) l.push([c, r]); return l; };
  const fila = k => rect(1, k);
  const FORMAS = {
    fila: fila(5),
    ele: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
    te: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]],
    cruz: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
    escalera: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]],
    bloque: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
  };
  const NOMBRE_FORMA = { fila: 'en fila', ele: 'en L', te: 'en T', cruz: 'en cruz', escalera: 'en escalera', bloque: 'en bloque' };
  const balJuego = forma => ({ escena: 'baldosas', celdas: FORMAS[forma], mesa: true, uniones: true, lado: '10 cm',
    alt: `Cinco baldosas cuadradas de 10 cm, pegadas ${NOMBRE_FORMA[forma]} sobre una mesa; las uniones van en turquesa.` });
  const lecturaBal = v => { const E = unionesDe(FORMAS[v.forma]); return [dO('N = 5'), SEP, dI(`E = ${E}`), SEP, `P = ${cm(10 * ladosDe(FORMAS[v.forma]))}`]; };
  const D_P = ['Perímetro de una figura de baldosas: ', junto(['P = (4 · ', dO('N'), ' − 2 · ', dI('E'), ') · ℓ'])];
  const D_UNION = 'Una unión es un lado que comparten dos baldosas.';
  const D_RECT = 'En un rectángulo de baldosas, cada fila tiene una unión menos que columnas, y entre dos filas vecinas hay una por columna.';
  const balFig = (celdas, lado, alt, o = {}) => fig(Object.assign({ escena: 'baldosas', celdas, lado, alt }, o));

  // 160 cm; 80 cm; 3 uniones; 50 cm; 220 cm | 140 cm; 40 cm; 8 uniones; 144 cm; 120 cm | A 140 cm; B 200 cm; C 240 cm;
  // D 160 cm; E 20 cm.
  const EJ1 = [];
  EJ1.push({ nivel: 1, titulo: 'Tres en fila',
    figura: balFig(fila(3), '20 cm', 'Tres baldosas cuadradas de 20 cm de lado, pegadas en fila.'),
    enunciado: 'Tres baldosas cuadradas de 20 cm de lado se pegan en fila. ¿Cuánto mide el borde de la figura?',
    datos: [D_P, D_UNION],
    solucion: [{ texto: 'Tres baldosas traen 3 · 4 = 12 lados. Hay 2 uniones, y cada una esconde dos lados:', ecuacion: junto('12 − 2 · 2 = 8 lados') },
      { texto: 'Cada lado mide 20 cm:', ecuacion: junto(['8 · 20 = ', dF('160 cm')]) }],
    respuesta: [junto('P = '), dF('160 cm')] });
  EJ1.push({ nivel: 1, titulo: 'Un cuadrado de cuatro',
    figura: balFig(rect(2, 2), '10 cm', 'Cuatro baldosas cuadradas de 10 cm, pegadas en un cuadrado de 2 por 2.'),
    enunciado: 'Cuatro baldosas cuadradas de 10 cm de lado forman un cuadrado de 2 por 2. ¿Cuánto mide su borde?',
    datos: [D_P, D_UNION],
    solucion: [{ texto: 'Hay 4 uniones: una en cada fila y una en cada columna. Los lados que quedan afuera:', ecuacion: junto('4 · 4 − 2 · 4 = 8 lados') },
      { texto: 'Cada lado mide 10 cm:', ecuacion: junto(['8 · 10 = ', dF('80 cm')]) }],
    respuesta: [junto('P = '), dF('80 cm')] });
  EJ1.push({ nivel: 1, titulo: 'Contar las uniones',
    figura: balFig([[0, 0], [0, 1], [0, 2], [1, 2]], null, 'Cuatro baldosas cuadradas pegadas en forma de L: tres en columna y una al lado de la de abajo.'),
    enunciado: 'Cuatro baldosas cuadradas forman una L: tres en columna y una pegada al lado de la de abajo. ¿Cuántas uniones tiene la figura?',
    datos: [D_UNION],
    solucion: [{ texto: 'En la columna, la 1.ª toca a la 2.ª y la 2.ª a la 3.ª: 2 uniones. La de al lado toca solo a la de abajo: 1 más.', ecuacion: junto(['2 + 1 = ', dF('3')]) }],
    respuesta: [junto('E = '), dF('3 uniones')] });
  EJ1.push({ nivel: 1, titulo: 'Una T chica',
    figura: balFig([[0, 0], [1, 0], [2, 0], [1, 1]], '5 cm', 'Cuatro baldosas cuadradas de 5 cm en forma de T: tres en fila y una debajo de la del medio.'),
    enunciado: 'Cuatro baldosas cuadradas de 5 cm de lado forman una T: tres en fila y una debajo de la del medio. ¿Cuánto mide el borde?',
    datos: [D_P, D_UNION],
    solucion: [{ texto: 'Las uniones son 3: dos en la fila y una con la de abajo. Los lados del borde:', ecuacion: junto('4 · 4 − 2 · 3 = 10 lados') },
      { texto: 'Cada lado mide 5 cm:', ecuacion: junto(['10 · 5 = ', dF('50 cm')]) }],
    respuesta: [junto('P = '), dF('50 cm')] });
  EJ1.push({ nivel: 1, titulo: 'Diez en fila',
    enunciado: 'Diez baldosas cuadradas de 10 cm de lado se pegan en una sola fila. ¿Cuánto mide el borde de la figura?',
    datos: [D_P, D_UNION],
    solucion: [{ texto: 'En una fila de 10 hay 9 uniones, una entre cada dos vecinas:', ecuacion: junto('4 · 10 − 2 · 9 = 22 lados') },
      { texto: 'Cada lado mide 10 cm:', ecuacion: junto(['22 · 10 = ', dF('220 cm')]) }],
    respuesta: [junto('P = '), dF('220 cm')] });

  EJ1.push({ nivel: 2, titulo: 'Un rectángulo de doce',
    figura: balFig(rect(3, 4), '10 cm', 'Doce baldosas cuadradas de 10 cm, en un rectángulo de 3 filas y 4 columnas.'),
    enunciado: 'Doce baldosas cuadradas de 10 cm de lado forman un rectángulo de 3 filas y 4 columnas. ¿Cuánto mide su borde?',
    datos: [D_P, D_RECT],
    solucion: [{ texto: 'Cada fila tiene 3 uniones, y entre filas vecinas hay 4: ', ecuacion: junto('3 · 3 + 4 · 2 = 17 uniones') },
      { texto: 'Los lados del borde y su medida:', ecuacion: junto(['4 · 12 − 2 · 17 = 14', FL, '14 · 10 = ', dF('140 cm')]) },
      { texto: 'Se comprueba con el rectángulo: 30 cm de alto y 40 cm de ancho dan 2 · (30 + 40) = 140 cm.' }],
    respuesta: [junto('P = '), dF('140 cm')] });
  EJ1.push({ nivel: 2, titulo: 'Fila contra rectángulo',
    enunciado: 'Con seis baldosas cuadradas de 10 cm de lado se arma una fila, y después un rectángulo de 2 filas y 3 columnas. ¿Cuánto más largo es el borde de la fila?',
    datos: [D_P, D_RECT],
    solucion: [{ texto: 'La fila tiene 5 uniones; el rectángulo, 2 · 2 + 3 · 1 = 7:', ecuacion: junto(['4 · 6 − 2 · 5 = 14 lados', Y, '4 · 6 − 2 · 7 = 10 lados']) },
      { texto: 'La diferencia es de 4 lados de 10 cm:', ecuacion: junto(['(14 − 10) · 10 = ', dF('40 cm')]) }],
    respuesta: [dF('40 cm más')] });
  EJ1.push({ nivel: 2, titulo: 'Las uniones desde el borde',
    enunciado: 'Siete baldosas cuadradas de 10 cm de lado forman una figura cuyo borde mide 120 cm. ¿Cuántas uniones tiene?',
    datos: [D_P],
    solucion: [{ texto: 'El borde tiene 120 ÷ 10 = 12 lados. Las 7 baldosas traen 28 lados; cada unión esconde dos:', ecuacion: junto(['28 − 2 · E = 12', FL, 'E = 16 ÷ 2 = ', dF('8')]) }],
    respuesta: [junto('E = '), dF('8 uniones')] });
  EJ1.push({ nivel: 2, titulo: 'Una cruz de mayólicas',
    figura: balFig(FORMAS.cruz, '12 cm', 'Cinco baldosas cuadradas de 12 cm en forma de cruz: una al centro y una en cada lado.'),
    enunciado: 'Cinco mayólicas cuadradas de 12 cm de lado forman una cruz: una al centro y una pegada a cada lado. ¿Cuánto mide su borde?',
    datos: [D_P, D_UNION],
    solucion: [{ texto: 'Las 4 de afuera tocan solo a la del centro: 4 uniones.', ecuacion: junto('4 · 5 − 2 · 4 = 12 lados') },
      { texto: 'Cada lado mide 12 cm:', ecuacion: junto(['12 · 12 = ', dF('144 cm')]) }],
    respuesta: [junto('P = '), dF('144 cm')] });
  EJ1.push({ nivel: 2, titulo: 'Una escalera',
    figura: balFig([[0, 2], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], '10 cm', 'Seis baldosas cuadradas de 10 cm en escalera: columnas de 1, 2 y 3 baldosas, apoyadas abajo.'),
    enunciado: 'Seis baldosas cuadradas de 10 cm forman una escalera de tres columnas, de 1, 2 y 3 baldosas, apoyadas en el mismo piso. ¿Cuánto mide su borde?',
    datos: [D_P, D_UNION],
    solucion: [{ texto: 'En las columnas hay 0 + 1 + 2 = 3 uniones; entre columnas vecinas, 1 + 2 = 3 más:', ecuacion: junto('4 · 6 − 2 · 6 = 12 lados') },
      { texto: 'Cada lado mide 10 cm:', ecuacion: junto(['12 · 10 = ', dF('120 cm')]) },
      { texto: 'Es lo mismo que el borde de un cuadrado de 30 cm: los escalones solo cambian de lugar los tramos del borde.' }],
    respuesta: [junto('P = '), dF('120 cm')] });

  // Nivel 3 (tipo examen, con alternativas; letras de la correcta: A, B, C, D, E).
  EJ1.push({ nivel: 3, titulo: 'Quitar una esquina',
    figura: balFig(rect(3, 4).filter(([c, r]) => !(c === 3 && r === 0)), '10 cm', 'Un rectángulo de 3 por 4 baldosas de 10 cm al que le falta la baldosa de la esquina de arriba a la derecha.'),
    enunciado: 'A un rectángulo de 3 filas y 4 columnas de baldosas cuadradas de 10 cm se le quita la baldosa de una esquina. ¿Cuánto mide ahora el borde?',
    alternativas: alternativas('140 cm', ['130 cm', '120 cm', '150 cm', '110 cm'], 'A'),
    datos: [D_P, D_RECT],
    solucion: [{ texto: 'El rectángulo tenía 17 uniones; la baldosa de la esquina se lleva 2:', ecuacion: junto('4 · 11 − 2 · 15 = 14 lados') },
      { texto: 'Cada lado mide 10 cm:', ecuacion: junto(['14 · 10 = ', dF('140 cm')]) },
      { texto: 'Se fueron dos lados de afuera y aparecieron dos de adentro: el borde no cambia. 130 cm y 120 cm restan lados al quitar la baldosa; 150 cm suma uno; 110 cm cuenta 11 lados, uno por baldosa.' }],
    respuesta: [{ negrita: 'A' }, ', ', dF('140 cm')] });
  EJ1.push({ nivel: 3, titulo: 'El borde más largo',
    enunciado: 'Con nueve baldosas cuadradas de 10 cm, pegadas lado con lado y sin huecos, ¿cuál es el borde más largo que se puede lograr?',
    alternativas: alternativas('200 cm', ['120 cm', '360 cm', '180 cm', '90 cm'], 'B'),
    datos: [D_P, D_UNION],
    solucion: [{ texto: 'El borde crece cuando hay menos uniones. Para que las 9 queden pegadas hacen falta al menos 8, como en una fila:', ecuacion: junto('4 · 9 − 2 · 8 = 20 lados') },
      { texto: 'Cada lado mide 10 cm:', ecuacion: junto(['20 · 10 = ', dF('200 cm')]) },
      { texto: '120 cm es el borde más corto, el del cuadrado de 3 por 3; 360 cm cuenta los 36 lados sin uniones, con las baldosas sueltas; 180 cm cuenta 9 uniones; 90 cm da un lado por baldosa.' }],
    respuesta: [{ negrita: 'B' }, ', ', dF('200 cm')] });
  EJ1.push({ nivel: 3, titulo: 'Un marco con hueco',
    figura: balFig(rect(4, 4).filter(([c, r]) => !((c === 1 || c === 2) && (r === 1 || r === 2))), '10 cm', 'Doce baldosas cuadradas de 10 cm forman un marco de 4 por 4 con un hueco de 2 por 2 al centro.'),
    enunciado: 'Doce baldosas cuadradas de 10 cm forman un marco cuadrado de 4 por 4, con un hueco de 2 por 2 en el centro. ¿Cuánto suman el borde de afuera y el del hueco?',
    alternativas: alternativas('240 cm', ['160 cm', '200 cm', '320 cm', '120 cm'], 'C'),
    datos: [D_P, D_UNION],
    solucion: [{ texto: 'En el marco, cada baldosa toca a dos vecinas, y cada unión se cuenta en sus dos baldosas: 12 uniones.', ecuacion: junto('4 · 12 − 2 · 12 = 24 lados') },
      { texto: 'Cada lado mide 10 cm:', ecuacion: junto(['24 · 10 = ', dF('240 cm')]) },
      { texto: 'Por separado: afuera 16 lados y en el hueco 8. 160 cm es solo el de afuera; 200 cm cuenta la mitad del hueco; 320 cm toma las uniones como si fueran 8; 120 cm da un lado por baldosa.' }],
    respuesta: [{ negrita: 'C' }, ', ', dF('240 cm')] });
  EJ1.push({ nivel: 3, titulo: 'Una U',
    figura: balFig([[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0]], '10 cm', 'Siete baldosas cuadradas de 10 cm en forma de U: dos columnas de tres unidas abajo por una baldosa.'),
    enunciado: 'Siete baldosas cuadradas de 10 cm forman una U: dos columnas de tres, unidas abajo por una baldosa. ¿Cuánto mide el borde?',
    alternativas: alternativas('160 cm', ['120 cm', '140 cm', '280 cm', '200 cm'], 'D'),
    datos: [D_P, D_UNION],
    solucion: [{ texto: 'Cada columna tiene 2 uniones y la baldosa de abajo toca a las dos columnas: 6 uniones.', ecuacion: junto('4 · 7 − 2 · 6 = 16 lados') },
      { texto: 'Cada lado mide 10 cm:', ecuacion: junto(['16 · 10 = ', dF('160 cm')]) },
      { texto: '120 cm toma el borde del cuadrado de 3 por 3 que rodea la U y olvida las dos paredes del hueco de arriba, de 2 lados cada una; 140 cm suma una sola pared; 280 cm cuenta los 28 lados sin uniones; 200 cm usa 4 uniones.' }],
    respuesta: [{ negrita: 'D' }, ', ', dF('160 cm')] });
  EJ1.push({ nivel: 3, titulo: 'Doce de dos maneras',
    enunciado: 'Con doce baldosas cuadradas de 10 cm se arma un rectángulo de 2 por 6 y otro de 3 por 4. ¿En cuánto se diferencian sus bordes?',
    alternativas: alternativas('20 cm', ['0 cm', '10 cm', '40 cm', '140 cm'], 'E'),
    datos: [D_P, D_RECT],
    solucion: [{ texto: 'Un rectángulo de baldosas tiene de borde 2 · (filas + columnas) lados:', ecuacion: junto(['2 · (2 + 6) = 16', Y, '2 · (3 + 4) = 14']) },
      { texto: 'La diferencia es de 2 lados de 10 cm:', ecuacion: junto(['(16 − 14) · 10 = ', dF('20 cm')]) },
      { texto: '0 cm supone que con las mismas baldosas sale el mismo borde; 10 cm cuenta un lado de diferencia; 40 cm cuenta 4; 140 cm es el borde del de 3 por 4.' }],
    respuesta: [{ negrita: 'E' }, ', ', dF('20 cm')] });

  // ---------- Predice de la idea 1 ----------
  const PRED1 = 'Seis baldosas cuadradas de 15 cm de lado forman un rectángulo de 2 filas y 3 columnas. ¿Cuánto mide el borde del rectángulo?';
  const R23 = rect(2, 3);

  // «Así se resuelve» (tres tipos; otros números y otras figuras que «Ahora tú»): el borde de un rectángulo con el lado
  // dado, las uniones desde el borde y lo que se ahorra al juntar una fila en rectángulo.
  function resuelvePer(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const fi = r.ent(2, 4), co = r.ent(fi + 1, 6), l = r.de([5, 8, 10, 12, 20, 25]), N = fi * co, E = fi * (co - 1) + co * (fi - 1), L = 4 * N - 2 * E;
      return {
        enunciado: `En un patio, ${N} losetas cuadradas de ${l} cm de lado forman un rectángulo de ${fi} filas y ${co} columnas. ¿Cuánto mide su borde?`,
        datos: [D_P, D_RECT],
        dibujo: balFig(rect(fi, co), `${l} cm`, `${N} losetas cuadradas de ${l} cm en un rectángulo de ${fi} filas y ${co} columnas.`),
        pasos: [
          { tipo: 'pide', texto: 'Piden el perímetro P del rectángulo de losetas.' },
          { tipo: 'datos', texto: `Son ${N} losetas de ${l} cm, en ${fi} filas y ${co} columnas.` },
          { tipo: 'regla', texto: 'Cada loseta trae 4 lados y cada unión esconde dos.', ecuacion: junto(['P = (4 · ', dO('N'), ' − 2 · ', dI('E'), ') · ℓ']) },
          { tipo: 'cuentas', texto: 'Las uniones, los lados del borde y su medida:', ecuacion: junto([`${fi} · ${co - 1} + ${co} · ${fi - 1} = ${E}`, FL, `4 · ${N} − 2 · ${E} = ${L}`, FL, `${L} · ${l} = `, dF(cm(L * l))]) },
          { tipo: 'sentido', texto: `Se comprueba con el rectángulo entero: 2 · (${fi * l} + ${co * l}) = ${cm(L * l)}.` },
        ],
        respuesta: [junto('P = '), dF(cm(L * l))],
      };
    }
    if (t === 1) {
      const N = r.ent(6, 12), E = r.ent(N - 1, N + 3), l = r.de([10, 20, 25]), L = 4 * N - 2 * E;
      return {
        enunciado: `Unas ${N} losetas cuadradas de ${l} cm de lado, pegadas lado con lado, forman una figura cuyo borde mide ${cm(L * l)}. ¿Cuántas uniones tiene la figura?`,
        datos: [D_P, D_UNION],
        dibujo: null,
        pasos: [
          { tipo: 'pide', texto: 'Piden el número de uniones E.' },
          { tipo: 'datos', texto: `Son ${N} losetas de ${l} cm, y el borde mide ${cm(L * l)}.` },
          { tipo: 'regla', texto: 'El borde tiene 4 lados por loseta, menos dos por cada unión.', ecuacion: junto(['P = (4 · ', dO('N'), ' − 2 · ', dI('E'), ') · ℓ']) },
          { tipo: 'cuentas', texto: 'Los lados del borde y, después, las uniones:', ecuacion: junto([`${L * l} ÷ ${l} = ${L}`, FL, `4 · ${N} − 2 · E = ${L}`, FL, `E = ${4 * N - L} ÷ 2 = `, dF(`${E}`)]) },
          { tipo: 'sentido', texto: `Para que ${N} losetas queden pegadas hacen falta al menos ${N - 1} uniones; ${E} cumple.` },
        ],
        respuesta: [junto('E = '), dF(pl(E, 'unión', 'uniones'))],
      };
    }
    const fi = r.ent(2, 3), co = r.ent(3, 6), l = r.de([10, 15, 20]), N = fi * co, Lf = 2 * N + 2, Lr = 2 * (fi + co);
    return {
      enunciado: `Un niño pega ${N} cuadrados de cartón de ${l} cm de lado en una sola fila y, después, los vuelve a pegar en un rectángulo de ${fi} filas y ${co} columnas. ¿Cuánto se acorta el borde?`,
      datos: [D_P, D_RECT],
      dibujo: balFig(rect(fi, co), `${l} cm`, `${N} cuadrados de cartón de ${l} cm en un rectángulo de ${fi} filas y ${co} columnas.`),
      pasos: [
        { tipo: 'pide', texto: 'Piden la diferencia entre el borde de la fila y el del rectángulo.' },
        { tipo: 'datos', texto: `Son ${N} cuadrados de ${l} cm: una fila de ${N}, y un rectángulo de ${fi} por ${co}.` },
        { tipo: 'regla', texto: 'Más uniones, menos borde: cada unión esconde dos lados.', ecuacion: junto(['P = (4 · ', dO('N'), ' − 2 · ', dI('E'), ') · ℓ']) },
        { tipo: 'cuentas', texto: `La fila tiene ${N - 1} uniones; el rectángulo, ${N * 2 - fi - co}:`, ecuacion: junto([`4 · ${N} − 2 · ${N - 1} = ${Lf}`, Y, `4 · ${N} − 2 · ${2 * N - fi - co} = ${Lr}`, FL, `(${Lf} − ${Lr}) · ${l} = `, dF(cm((Lf - Lr) * l))]) },
        { tipo: 'sentido', texto: 'Los mismos cuadrados cubren lo mismo, pero el rectángulo esconde más lados: su borde es más corto.' },
      ],
      respuesta: [dF(`${cm((Lf - Lr) * l)} más corto`)],
    };
  }
  // «Ahora tú» de la idea 1. Tipos: fila, rectángulo, figura en L, fila contra rectángulo y baldosa de esquina (examen).
  const ERR_P = {
    todos: (N, l) => ({ id: 'todos', valor: 4 * N * l, error: 'GE-RCF1', siFuera: `${cm(4 * N * l)} cuenta los 4 lados de cada baldosa. Un lado compartido queda adentro y no es borde.` }),
    uno: (N, l) => ({ id: 'uno', valor: N * l, error: 'GE4', siFuera: `${cm(N * l)} da un lado por baldosa. El borde se cuenta tramo por tramo alrededor de la figura.` }),
    medio: (N, E, l) => ({ id: 'medio', valor: (4 * N - E) * l, error: 'GE-RCF1', siFuera: `${cm((4 * N - E) * l)} quita un solo lado por unión. Cada unión esconde dos: uno de cada baldosa.` }),
  };
  function casoFila1(r) {
    const N = r.ent(4, 15), l = r.de([5, 10, 15, 20, 30]), L = 2 * N + 2;
    return { pregunta: `Se pegan ${N} baldosas cuadradas de ${l} cm de lado en una sola fila. ¿Cuánto mide el borde de la figura?`,
      datos: [D_P, D_UNION],
      opciones: ops(L * l, [ERR_P.todos(N, l), ERR_P.medio(N, N - 1, l), ERR_P.uno(N, l)], cm),
      solucion: { texto: `En la fila hay ${N - 1} uniones.`, ecuacion: junto([`(4 · ${N} − 2 · ${N - 1}) · ${l} = `, dF(cm(L * l))]) } };
  }
  function casoRect1(r) {
    const fi = r.ent(2, 5), co = r.ent(2, 6), l = r.de([5, 10, 20, 25]), N = fi * co, E = fi * (co - 1) + co * (fi - 1), L = 4 * N - 2 * E;
    return { pregunta: `Con ${N} baldosas cuadradas de ${l} cm de lado se forma un rectángulo de ${fi} filas y ${co} columnas. ¿Cuánto mide su borde?`,
      datos: [D_P, D_RECT],
      opciones: ops(L * l, [ERR_P.todos(N, l), ERR_P.medio(N, E, l), { id: 'fila', valor: (2 * N + 2) * l, error: 'GE5', siFuera: `${cm((2 * N + 2) * l)} es el borde de las ${N} baldosas en fila. Juntas en rectángulo esconden más lados.` }, ERR_P.uno(N, l)], cm),
      solucion: { texto: `El rectángulo tiene ${E} uniones; es lo mismo que 2 · (${fi * l} + ${co * l}).`, ecuacion: junto([`(4 · ${N} − 2 · ${E}) · ${l} = `, dF(cm(L * l))]) } };
  }
  function casoEle1(r) {
    const a = r.ent(3, 7), b = r.ent(2, 6), l = r.de([10, 20]), N = a + b - 1, L = 2 * N + 2;
    const celdas = []; for (let i = 0; i < a; i++) celdas.push([0, i]); for (let j = 1; j < b; j++) celdas.push([j, a - 1]);
    return { pregunta: `Unas baldosas cuadradas de ${l} cm forman una L: una columna de ${a} y, pegadas a la de abajo, ${pl(b - 1, 'baldosa más', 'baldosas más')} en fila. ¿Cuánto mide el borde?`,
      datos: [D_P, D_UNION],
      dibujo: balFig(celdas, `${l} cm`, `Baldosas cuadradas de ${l} cm en forma de L: una columna de ${a} y ${b - 1} en fila junto a la de abajo.`),
      opciones: ops(L * l, [ERR_P.todos(N, l), ERR_P.medio(N, N - 1, l), { id: 'rect', valor: 2 * (a + b) * l + 2 * l, error: 'GE-RCF2', siFuera: `${cm(2 * (a + b) * l + 2 * l)} suma dos lados de más. El borde de una L es el del rectángulo que la encierra: 2 · (${a} + ${b}) lados.` }, ERR_P.uno(N, l)], cm),
      solucion: { texto: `Son ${N} baldosas y ${N - 1} uniones; da lo mismo que el rectángulo que la encierra.`, ecuacion: junto([`(4 · ${N} − 2 · ${N - 1}) · ${l} = `, dF(cm(L * l))]) } };
  }
  function casoAhorro1(r) {
    const fi = r.ent(2, 4), co = r.ent(fi, 6), l = r.de([5, 10, 20]), N = fi * co, d = (2 * N + 2 - 2 * (fi + co)) * l;
    return { pregunta: `Con ${N} baldosas cuadradas de ${l} cm se arma una fila y, después, un rectángulo de ${fi} filas y ${co} columnas. ¿Cuánto más largo es el borde de la fila?`,
      datos: [D_P, D_RECT],
      opciones: ops(d, [
        { id: 'cero', valor: 0, texto: '0 cm', error: 'GE5', siFuera: '0 cm supone que las mismas baldosas dan el mismo borde. Lo que no cambia es lo que cubren; el borde, sí.' },
        { id: 'fila', valor: (2 * N + 2) * l, error: 'GE-RCF1', siFuera: `${cm((2 * N + 2) * l)} es el borde de la fila entera, no la diferencia.` },
        { id: 'medio', valor: d / 2, error: 'GE-RCF1', siFuera: `${cm(d / 2)} quita un solo lado por cada unión de más. Cada unión esconde dos.` },
        { id: 'doble', valor: 2 * d, error: 'GE-RCF1', siFuera: `${cm(2 * d)} cuenta dos veces cada lado escondido.` },
      ], cm),
      solucion: { texto: `La fila tiene ${2 * N + 2} lados de borde y el rectángulo, 2 · (${fi} + ${co}).`, ecuacion: junto([`(${2 * N + 2} − ${2 * (fi + co)}) · ${l} = `, dF(cm(d))]) } };
  }
  function casoEsquina1(r) {
    const fi = r.ent(2, 5), co = r.ent(3, 6), l = r.de([10, 20, 25]), L = 2 * (fi + co);
    return { pregunta: `A un rectángulo de ${fi} filas y ${co} columnas de baldosas cuadradas de ${l} cm se le quita la baldosa de una esquina. ¿Cuánto mide ahora el borde?`,
      datos: [D_P, D_RECT],
      opciones: ops(L * l, [
        { id: 'menos2', valor: (L - 2) * l, error: 'GE5', siFuera: `${cm((L - 2) * l)} resta los dos lados de afuera de la baldosa, pero olvida los dos de adentro que quedan al aire.` },
        { id: 'menos1', valor: (L - 1) * l, error: 'GE5', siFuera: `${cm((L - 1) * l)} resta un lado al quitar la baldosa. Se van dos de afuera y aparecen dos de adentro.` },
        { id: 'mas2', valor: (L + 2) * l, error: 'GE-RCF2', siFuera: `${cm((L + 2) * l)} suma los dos lados de adentro sin restar los de afuera.` },
      ], cm),
      solucion: { texto: 'Se van dos lados de afuera y quedan al aire dos de adentro: el borde no cambia.', ecuacion: junto([`2 · (${fi} + ${co}) · ${l} = `, dF(cm(L * l))]) } };
  }

  // ======================= En el mundo: los pingüinos emperador se juntan (idea 1) =======================
  // Ancel, Visser, Handrich, Masman y Le Maho (1997), «Energy saving in huddling penguins», Nature 385, 304-305. Los
  // números de la pregunta (16 pingüinos) son propios.
  const MUNDO_PER = {
    hecho: 'Los pingüinos emperador se juntan contra el frío',
    parrafos: [
      'En el invierno de la Antártida, los machos del pingüino emperador cuidan el huevo durante unos dos meses, sin comer. Para no perder calor, se aprietan en grupos de cientos o miles, hombro con hombro.',
      'Un equipo francés midió que, apretados en grupo, gastan bastante menos energía que solos. El viento helado solo toca a los que están en el borde del grupo, y los pingüinos se turnan para pasar al centro.',
    ],
    figura: fig({ escena: 'baldosas', celdas: rect(4, 4), uniones: true, alt: 'Un grupo de 16 pingüinos visto desde arriba como 16 cuadrados en un bloque de 4 por 4; las uniones van en turquesa.' }),
    pregunta: {
      texto: 'Imagina a cada pingüino como un cuadrado. Si 16 pingüinos pasan de una fila a un bloque de 4 por 4, ¿qué pasa con los lados que quedan al viento?',
      opciones: [
        { id: 'c', texto: 'Bajan a menos de la mitad', correcta: true },
        { id: 'igual', texto: 'Quedan igual: son los mismos 16', error: 'GE5',
          siFuera: 'Los mismos 16 cubren lo mismo, pero en bloque se tocan más entre ellos, y cada contacto esconde dos lados.' },
        { id: 'poco', texto: 'Bajan apenas un poco', error: 'GE-RCF1',
          siFuera: 'En fila hay 15 contactos; en bloque, 24. Los 9 contactos de más esconden 18 lados.' },
        { id: 'suben', texto: 'Suben, porque el grupo es más ancho', error: 'GE-RCF2',
          siFuera: 'El bloque es más ancho, pero mucho más corto. El borde de un rectángulo depende de su ancho más su largo.' },
      ],
      porque: 'En fila quedan 4 · 16 − 2 · 15 = 34 lados al viento; en bloque, 4 · 16 − 2 · 24 = 16.',
    },
    fuente: 'Ancel y otros (1997), «Energy saving in huddling penguins», Nature 385, 304-305.',
  };

  const ideaPer = {
    id: 'perimetro',
    titulo: 'Perímetro de piezas pegadas',
    pregunta: '¿Por qué juntar las piezas acorta el borde?',
    temas: ['Perímetros de figuras'],
    pieza: GR,
    aprendizaje: 'Cada pieza cuadrada trae cuatro lados al borde y cada unión esconde dos; por eso las mismas piezas dan bordes distintos.',
    actividad: 'Juntar cinco baldosas de varias maneras y comparar el largo de su borde.',
    lee: {
      tarjetas: [
        { titulo: 'Baldosas sobre la mesa', texto: 'Un albañil prueba cómo poner unas baldosas cuadradas iguales antes de pegarlas. Las junta lado con lado, siempre con lados completos, y mira la figura que forman.',
          pieza: GR, dibujo: fig({ escena: 'baldosas', celdas: FORMAS.te, mesa: true, lado: '10 cm', alt: 'Cinco baldosas cuadradas de 10 cm, juntas en forma de T sobre una mesa.' }) },
        { titulo: 'El borde', texto: 'El perímetro de la figura es el largo de su borde, la vuelta completa por afuera. Se escribe P y se mide en centímetros.' },
        { titulo: 'Las uniones', texto: 'Donde dos baldosas se tocan hay una unión: un lado de una contra un lado de la otra. Ese tramo queda adentro de la figura.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la forma de las cinco baldosas. Cuenta las uniones y mira cómo cambia el largo del borde.' },
      ],
    },
    ejemplos: EJ1,
    juega: {
      pieza: GR,
      consigna: 'Cinco baldosas cuadradas de 10 cm se juntan de varias maneras sobre una mesa.',
      mision: { texto: 'Arma la figura de 5 baldosas con el borde más corto.', logrado: v => v.forma === 'bloque',
        bien: 'Listo: en bloque hay 5 uniones y el borde baja a 100 cm.' },
      voz: 'Cambia la forma y cuenta las uniones.',
      leyenda: [
        { s: 'N', t: 'las baldosas' },
        { s: 'E', t: 'las uniones, en turquesa' },
        { s: 'P', t: 'el borde de la figura' },
      ],
      controles: [{ id: 'forma', etiqueta: 'forma', opciones: Object.keys(FORMAS).map(k => ({ valor: k, texto: NOMBRE_FORMA[k] })) }],
      dibujo: v => ({ datos: balJuego(v.forma), estado: {} }),
      lectura: lecturaBal,
      minimo: 3,
    },
    predice: {
      pregunta: PRED1,
      datos: ['Cada baldosa es un cuadrado de 15 cm de lado.', 'Las 6 baldosas forman 2 filas de 3.'],
      voz: 'En el juego, más uniones daban menos borde. ¿Y con seis en rectángulo?',
      opciones: [
        { id: 'c', texto: '150 cm', correcta: true },
        { id: 'todos', texto: '360 cm', error: 'GE-RCF1', siFuera: '360 cm cuenta los 4 lados de las 6 baldosas, 24 lados. Los que se tocan quedan adentro.' },
        { id: 'fila', texto: '210 cm', error: 'GE5', siFuera: '210 cm es el borde de las 6 en fila. En rectángulo se tocan más, y el borde se acorta.' },
        { id: 'uno', texto: '90 cm', error: 'GE4', siFuera: '90 cm da un lado por baldosa. El borde se recorre por afuera, tramo por tramo.' },
      ],
      dibujo: balFig(R23, '15 cm', 'Seis baldosas cuadradas de 15 cm en un rectángulo de 2 filas y 3 columnas; el borde lleva «?».', { meta: 'P = ?' }),
      revelar: balFig(R23, '15 cm', 'El mismo rectángulo con sus 7 uniones en turquesa y el borde marcado: 10 lados de 15 cm.', { uniones: true, borde: 'seguro', meta: 'P = 10 · 15 = 150 cm' }),
      coincide: 'Coincide: 24 lados menos 14 escondidos en las 7 uniones dejan 10 lados, 150 cm.',
      noCoincide: 'Revisemos: hay 7 uniones, y cada una esconde dos lados. Quedan 24 − 14 = 10 lados de 15 cm: 150 cm.',
    },
    mira: {
      haz: ['Cuenta las uniones', 'Quita dos lados por unión', 'Multiplica por los 15 cm'],
      pieza: GR,
      datos: { escena: 'baldosas', celdas: R23, lado: '15 cm', uniones: true, nota: [{ t: '24 − 2 · 7 = 10 lados', desde: 2 }, { t: '10 · 15 = 150 cm', papel: 'seguro', desde: 3 }], notas: 2,
        alt: 'Seis baldosas de 15 cm en un rectángulo de 2 por 3, con sus 7 uniones en turquesa.' },
      voz: 'Cada unión esconde dos lados.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Seis baldosas sueltas traen 4 lados cada una:', ecuacion: junto([dO('N'), ' = 6', FL, '4 · 6 = 24 lados']) },
        { estado: { corte: 1 }, texto: 'En cada fila hay 2 uniones, y entre las dos filas, 3 más:', ecuacion: junto(['2 · 2 + 3 = 7 uniones']) },
        { estado: { corte: 2 }, texto: 'Cada unión esconde dos lados, uno de cada baldosa:', ecuacion: junto('24 − 2 · 7 = 10 lados') },
        { estado: { corte: 3 }, texto: 'Cada lado mide 15 cm:', ecuacion: junto('10 · 15 = 150 cm') },
      ],
    },
    regla: {
      texto: 'Cada baldosa trae 4 lados al borde, y cada unión esconde dos, uno de cada baldosa que se toca. Cada lado mide ℓ, el lado de la baldosa. Con las mismas baldosas, más uniones dan menos borde: la fila tiene el borde más largo y la figura más apretada, el más corto.',
      ecuacion: junto(['P = (4 · ', dO('N'), ' − 2 · ', dI('E'), ') · ℓ']),
      condicion: 'Baldosas cuadradas iguales, pegadas lado con lado completo. Si la figura encierra un hueco, el borde del hueco también se cuenta.',
      voz: 'Cuatro lados por baldosa, menos dos por unión.',
      dibujo: fig({ escena: 'baldosas', celdas: FORMAS.bloque, uniones: true, lado: 'ℓ', alt: 'Cinco baldosas de lado ℓ en bloque, con sus 5 uniones en turquesa.' }),
    },
    mundo: MUNDO_PER,
    resuelve: { pieza: GR, generar: resuelvePer },
    ahoraTu: {
      pieza: GR,
      voz: 'Cuenta las uniones antes de medir.',
      generar(s) { return conCuatro([casoFila1, casoRect1, casoEle1, casoAhorro1, casoEsquina1][s % 5], azar(s + 7), firmasDe(EJ1, [PRED1])); },
    },
  };

  // ======================= Idea 2: series y analogías =======================
  // Rasgos de una mayólica: la flecha (en octavos de vuelta, 0 arriba, en sentido horario), las rayas (1, 2, 3…),
  // el cuarto sombreado y el punto (0 arriba a la izquierda, en sentido horario).
  const DIRS = ['hacia arriba', 'arriba a la derecha', 'hacia la derecha', 'abajo a la derecha', 'hacia abajo', 'abajo a la izquierda', 'hacia la izquierda', 'arriba a la izquierda'];
  const ESQS = ['arriba a la izquierda', 'arriba a la derecha', 'abajo a la derecha', 'abajo a la izquierda'];
  const resto = (n, k) => ((n - 1) % k) + 1;   // el lugar del ciclo que le toca a la figura n (de 1 a k)
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  const mcm = (a, b) => a * b / mcd(a, b);
  // Una cenefa: la flecha gira «paso» octavos por mayólica (2: un cuarto de vuelta) y las rayas van de 1 a kr.
  const may = (n, o) => {
    const t = {};
    if (o.paso) t.flecha = (o.f0 || 0) + o.paso * (n - 1);
    if (o.kr) { t.rayas = resto(n, o.kr); t.papelRayas = 'factor'; }
    if (o.sombra) t.sombra = (n - 1) % 4;
    if (o.punto) { t.punto = (n - 1) % 4; t.papelPunto = 'factor'; }
    return t;
  };
  const flechaDe = (n, o) => `flecha ${DIRS[((o.f0 || 0) + o.paso * (n - 1)) % 8]}`;
  const rayasDe = (n, o) => pl(resto(n, o.kr), 'raya', 'rayas');
  const descr = (n, o) => { const l = []; if (o.paso) l.push(flechaDe(n, o)); if (o.kr) l.push(`con ${rayasDe(n, o)}`); if (o.punto) l.push(`punto ${ESQS[(n - 1) % 4]}`); if (o.sombra) l.push(`sombra ${ESQS[(n - 1) % 4]}`); const s = l.join(', '); return s[0].toUpperCase() + s.slice(1); };
  const serieFig = (lugares, o, alt, extra = {}) => fig(Object.assign({ escena: 'serie', alt,
    tarjetas: lugares.map(n => (n === '?' ? { oculta: true, rotulo: '?' } : Object.assign(may(n, o), { rotulo: ORD(n) }))) }, extra));
  const C4 = { paso: 2 }, C8 = { paso: 1 }, C4R3 = { paso: 2, kr: 3 };
  const D_RESTO = ['Ciclo de k: la figura n es como la del resto de n ÷ ', dO('k'), '; con resto 0, como la del lugar k.'];
  // El dato del giro que usa el problema (lector en frío, 3 dic: «un cuarto son 2 octavos» despistaba donde todo es en cuartos).
  const D_CUA = 'Una vuelta entera son 4 cuartos de vuelta.', D_OCT = 'Una vuelta entera son 8 octavos de vuelta.';
  const D_MCM = 'Dos rasgos con ciclos de k₁ y k₂ figuras vuelven a coincidir cada mcm(k₁, k₂) figuras.';
  const D_ANALOG = 'En una analogía, el cambio de la 1.ª figura a la 2.ª se repite desde la 3.ª.';

  // Arriba; 1 raya; abajo a la derecha; hacia arriba; arriba a la derecha | derecha; 25.ª; derecha y 3 rayas; izquierda y
  // abajo a la izquierda; 10 | C abajo y 2 rayas; A 8; E 3 rayas e izquierda; B 5; D abajo a la derecha y abajo a la izquierda.
  const EJ2 = [];
  EJ2.push({ nivel: 1, titulo: 'La quinta flecha',
    figura: serieFig([1, 2, 3, 4, '?'], C4, 'Cuatro mayólicas: la flecha apunta arriba, a la derecha, abajo y a la izquierda; la 5.ª lleva «?».'),
    enunciado: 'En una cenefa, la flecha de cada mayólica gira un cuarto de vuelta, en sentido horario, respecto de la anterior. La 1.ª apunta hacia arriba. ¿Hacia dónde apunta la 5.ª?',
    datos: [D_RESTO, D_CUA],
    solucion: [{ texto: 'La flecha vuelve a apuntar igual cada 4 mayólicas. 5 ÷ 4 deja resto 1:', ecuacion: junto('5 = 4 · 1 + 1') },
      { texto: 'La 5.ª es como la 1.ª: apunta hacia arriba.' }],
    respuesta: [dF('hacia arriba')] });
  EJ2.push({ nivel: 1, titulo: 'Las rayas',
    figura: serieFig([1, 2, 3, 4, 5, '?'], { kr: 3 }, 'Cinco mayólicas con 1, 2, 3, 1 y 2 rayas; la 6.ª lleva «?».'),
    enunciado: 'En una cenefa, las mayólicas llevan 1, 2, 3, 1, 2, 3… rayas. ¿Cuántas rayas lleva la 10.ª?',
    datos: [D_RESTO],
    solucion: [{ texto: 'Las rayas se repiten cada 3 mayólicas. 10 ÷ 3 deja resto 1:', ecuacion: junto('10 = 3 · 3 + 1') },
      { texto: 'La 10.ª es como la 1.ª.' }],
    respuesta: [dF('1 raya')] });
  EJ2.push({ nivel: 1, titulo: 'Un octavo de vuelta',
    figura: serieFig([1, 2, 3, '?'], C8, 'Tres mayólicas: la flecha apunta arriba, arriba a la derecha y a la derecha; la 4.ª lleva «?».'),
    enunciado: 'La flecha de cada mayólica gira un octavo de vuelta, en sentido horario, respecto de la anterior. La 1.ª apunta hacia arriba. ¿Hacia dónde apunta la 4.ª?',
    datos: [D_OCT],
    solucion: [{ texto: 'De la 1.ª a la 4.ª hay 3 giros de un octavo:', ecuacion: junto('4 − 1 = 3 octavos') },
      { texto: 'Tres octavos desde arriba: arriba a la derecha, a la derecha y abajo a la derecha.' }],
    respuesta: [dF('abajo a la derecha')] });
  EJ2.push({ nivel: 1, titulo: 'Una analogía de flechas',
    figura: fig({ escena: 'serie', analogia: true, tarjetas: [{ flecha: 0, rotulo: 'A' }, { flecha: 2, rotulo: 'B' }, { flecha: 6, rotulo: 'C' }, { oculta: true, rotulo: '?' }],
      alt: 'Analogía: A, flecha arriba, va a B, flecha a la derecha. C, flecha a la izquierda, va a una mayólica con «?».' }),
    enunciado: 'A tiene la flecha hacia arriba y B, hacia la derecha: de A a B, la flecha gira. C tiene la flecha hacia la izquierda. A es a B como C es a… ¿hacia dónde apunta su flecha?',
    datos: [D_ANALOG, D_CUA],
    solucion: [{ texto: 'De A a B, la flecha gira un cuarto de vuelta en sentido horario. Se repite desde C: de la izquierda, un cuarto de vuelta lleva hacia arriba.' }],
    respuesta: [dF('hacia arriba')] });
  EJ2.push({ nivel: 1, titulo: 'La sombra que gira',
    figura: serieFig([1, 2, 3, 4, '?'], { sombra: true }, 'Cuatro mayólicas con un cuarto sombreado que pasa de arriba a la izquierda a arriba a la derecha, abajo a la derecha y abajo a la izquierda; la 5.ª lleva «?».'),
    enunciado: 'En cada mayólica hay un cuarto sombreado, que avanza una esquina en sentido horario. En la 1.ª está arriba a la izquierda. ¿Dónde está en la 6.ª?',
    datos: [D_RESTO],
    solucion: [{ texto: 'La sombra vuelve a su lugar cada 4 mayólicas. 6 ÷ 4 deja resto 2:', ecuacion: junto('6 = 4 · 1 + 2') },
      { texto: 'La 6.ª es como la 2.ª.' }],
    respuesta: [dF('arriba a la derecha')] });

  EJ2.push({ nivel: 2, titulo: 'La mayólica 50',
    enunciado: 'La flecha de cada mayólica gira un cuarto de vuelta, en sentido horario, respecto de la anterior. La 1.ª apunta hacia arriba. ¿Hacia dónde apunta la 50.ª?',
    datos: [D_RESTO, D_CUA],
    solucion: [{ texto: 'El ciclo es de 4. 50 ÷ 4 da 12 y deja resto 2:', ecuacion: junto('50 = 4 · 12 + 2') },
      { texto: 'La 50.ª es como la 2.ª: un cuarto de vuelta desde arriba.' }],
    respuesta: [dF('hacia la derecha')] });
  EJ2.push({ nivel: 2, titulo: 'Cuándo vuelve todo',
    figura: serieFig([1, 2, 3, 4, 5], { paso: 1, kr: 3 }, 'Cinco mayólicas: la flecha gira un octavo de vuelta cada vez y las rayas van 1, 2, 3, 1, 2.'),
    enunciado: 'En cada mayólica, la flecha gira un octavo de vuelta y las rayas van 1, 2, 3, 1, 2, 3… ¿Cuál es la primera mayólica, después de la 1.ª, igual a la 1.ª?',
    datos: [D_MCM, D_OCT],
    solucion: [{ texto: 'La flecha se repite cada 8 mayólicas y las rayas, cada 3. Coinciden cada mínimo común múltiplo:', ecuacion: junto('mcm(8, 3) = 24') },
      { texto: 'Después de 24 mayólicas más, todo vuelve a empezar:', ecuacion: junto(['1 + 24 = ', dF('25')]) }],
    respuesta: [dF('la 25.ª')] });
  EJ2.push({ nivel: 2, titulo: 'Dos rasgos en la 30',
    enunciado: 'En cada mayólica, la flecha gira un cuarto de vuelta en sentido horario y las rayas van 1, 2, 3, 1, 2, 3… La 1.ª: flecha hacia arriba y 1 raya. ¿Cómo es la 30.ª?',
    datos: [D_RESTO, D_CUA],
    solucion: [{ texto: 'Cada rasgo, con su ciclo. La flecha, de 4; las rayas, de 3:', ecuacion: junto(['30 = 4 · 7 + 2', Y, '30 = 3 · 10 + 0']) },
      { texto: 'La flecha es como la de la 2.ª; las rayas, con resto 0, como las de la 3.ª.' }],
    respuesta: [dF('flecha hacia la derecha, con 3 rayas')] });
  EJ2.push({ nivel: 2, titulo: 'Analogía con dos cambios',
    figura: fig({ escena: 'serie', analogia: true, tarjetas: [{ flecha: 0, punto: 0, papelPunto: 'factor', rotulo: 'A' }, { flecha: 4, punto: 2, papelPunto: 'factor', rotulo: 'B' }, { flecha: 2, punto: 1, papelPunto: 'factor', rotulo: 'C' }, { oculta: true, rotulo: '?' }],
      alt: 'Analogía: A, flecha arriba y punto arriba a la izquierda, va a B, flecha abajo y punto abajo a la derecha. C, flecha a la derecha y punto arriba a la derecha, va a una mayólica con «?».' }),
    enunciado: 'En la analogía del dibujo, de A a B la mayólica entera gira, con su flecha y su punto. A es a B como C es a… ¿cómo son la flecha y el punto de la que falta?',
    datos: [D_ANALOG],
    solucion: [{ texto: 'De A a B, la flecha y el punto dan media vuelta: cada uno pasa al lado opuesto.' },
      { texto: 'Desde C, la flecha pasa de la derecha a la izquierda y el punto, de arriba a la derecha a abajo a la izquierda.' }],
    respuesta: [dF('flecha hacia la izquierda, punto abajo a la izquierda')] });
  EJ2.push({ nivel: 2, titulo: 'Cuántas apuntan arriba',
    enunciado: 'La flecha de cada mayólica gira un cuarto de vuelta, en sentido horario. La 1.ª apunta hacia arriba. De las primeras 40 mayólicas, ¿cuántas apuntan hacia arriba?',
    datos: [D_RESTO],
    solucion: [{ texto: 'Apuntan hacia arriba la 1.ª, la 5.ª, la 9.ª…: una en cada grupo de 4.', ecuacion: junto(['40 ÷ 4 = ', dF('10')]) }],
    respuesta: [dF('10 mayólicas')] });

  // Nivel 3 (letras de la correcta: C, A, E, B, D).
  EJ2.push({ nivel: 3, titulo: 'La mayólica 2027',
    enunciado: 'En cada mayólica, la flecha gira un cuarto de vuelta en sentido horario y las rayas van 1, 2, 3, 1, 2, 3… La 1.ª: flecha hacia arriba y 1 raya. ¿Cómo es la 2027.ª?',
    alternativas: alternativas('Flecha hacia abajo, con 2 rayas', ['Flecha hacia la izquierda, con 2 rayas', 'Flecha hacia abajo, con 3 rayas', 'Flecha hacia la derecha, con 1 raya', 'Flecha hacia arriba, con 2 rayas'], 'C'),
    datos: [D_RESTO, D_CUA],
    solucion: [{ texto: 'La flecha, con ciclo de 4; las rayas, con ciclo de 3:', ecuacion: junto(['2027 = 4 · 506 + 3', Y, '2027 = 3 · 675 + 2']) },
      { texto: 'La flecha es como la de la 3.ª, hacia abajo; las rayas, como las de la 2.ª.' },
      { texto: 'A cuenta un giro de más; B se equivoca en el resto de las rayas; D es la 2026.ª, un lugar antes; E pone la flecha como la de la 1.ª.' }],
    respuesta: [{ negrita: 'C' }, ', ', dF('flecha hacia abajo, con 2 rayas')] });
  EJ2.push({ nivel: 3, titulo: 'Cada cuánto se repite',
    enunciado: 'En una cenefa, la flecha gira un octavo de vuelta de una mayólica a la siguiente, y un cuarto sombreado avanza una esquina en sentido horario. ¿Cada cuántas mayólicas se repite el dibujo completo?',
    alternativas: alternativas('8', ['32', '12', '4', '16'], 'A'),
    datos: [D_MCM, D_OCT],
    solucion: [{ texto: 'La flecha se repite cada 8 y la sombra, cada 4. Coinciden en el mínimo común múltiplo:', ecuacion: junto(['mcm(8, 4) = ', dF('8')]) },
      { texto: '32 multiplica los ciclos, pero 8 ya es múltiplo de 4; 12 los suma; 4 es solo el ciclo de la sombra; 16 es un múltiplo común, no el menor.' }],
    respuesta: [{ negrita: 'A' }, ', ', dF('cada 8 mayólicas')] });
  EJ2.push({ nivel: 3, titulo: 'Rayas y flecha',
    figura: fig({ escena: 'serie', analogia: true, tarjetas: [{ flecha: 0, rayas: 2, papelRayas: 'factor', rotulo: 'A' }, { flecha: 2, rayas: 3, papelRayas: 'factor', rotulo: 'B' }, { flecha: 4, rayas: 2, papelRayas: 'factor', rotulo: 'C' }, { oculta: true, rotulo: '?' }],
      alt: 'Analogía: A, flecha arriba y 2 rayas, va a B, flecha a la derecha y 3 rayas. C, flecha abajo y 2 rayas, va a una mayólica con «?».' }),
    enunciado: 'A: flecha hacia arriba y 2 rayas. B: flecha hacia la derecha y 3 rayas; de A a B, la flecha gira. C: flecha hacia abajo y 2 rayas. A es a B como C es a…',
    alternativas: alternativas('3 rayas, flecha hacia la izquierda', ['2 rayas, flecha hacia la izquierda', '3 rayas, flecha hacia abajo', '3 rayas, flecha hacia arriba', '1 raya, flecha hacia la izquierda'], 'E'),
    datos: [D_ANALOG],
    solucion: [{ texto: 'De A a B, la flecha gira un cuarto de vuelta en sentido horario y se agrega una raya.' },
      { texto: 'Desde C: de abajo, un cuarto de vuelta lleva a la izquierda, y de 2 rayas se pasa a 3.' },
      { texto: 'A olvida la raya nueva; B olvida el giro; C gira media vuelta; D quita una raya en vez de agregarla.' }],
    respuesta: [{ negrita: 'E' }, ', ', dF('3 rayas, flecha hacia la izquierda')] });
  EJ2.push({ nivel: 3, titulo: 'Iguales a la primera',
    enunciado: 'La flecha de cada mayólica gira un cuarto de vuelta, en sentido horario, y las rayas van 1, 2, 3, 1, 2, 3… De las primeras 60 mayólicas, ¿cuántas son iguales a la 1.ª, contando la 1.ª?',
    alternativas: alternativas('5', ['4', '15', '20', '12'], 'B'),
    datos: [D_MCM],
    solucion: [{ texto: 'Los dos rasgos vuelven a coincidir cada mcm(4, 3) = 12 mayólicas. Iguales a la 1.ª son ella misma y las que vienen 12, 24, 36 y 48 lugares después; la siguiente, la 61.ª, ya pasa de 60:', ecuacion: junto(['1, 13, 25, 37, 49', FL, '4 + 1 = ', dF('5')]) },
      { texto: '4 deja fuera a la 1.ª; 15 mira solo la flecha; 20 mira solo las rayas; 12 es el ciclo, no la cuenta.' }],
    respuesta: [{ negrita: 'B' }, ', ', dF('5 mayólicas')] });
  EJ2.push({ nivel: 3, titulo: 'La mayólica 100',
    figura: serieFig([1, 2, 3, 4, 5], { paso: 1, punto: true }, 'Cinco mayólicas: la flecha gira un octavo de vuelta cada vez y el punto avanza una esquina en sentido horario.'),
    enunciado: 'En cada mayólica, la flecha gira un octavo de vuelta y el punto avanza una esquina, los dos en sentido horario. La 1.ª: flecha hacia arriba y punto arriba a la izquierda. ¿Cómo es la 100.ª?',
    alternativas: alternativas('Flecha abajo a la derecha, punto abajo a la izquierda', ['Flecha abajo a la derecha, punto arriba a la izquierda', 'Flecha hacia arriba, punto abajo a la izquierda', 'Flecha hacia abajo, punto abajo a la izquierda', 'Flecha abajo a la derecha, punto abajo a la derecha'], 'D'),
    datos: [D_RESTO, D_OCT],
    solucion: [{ texto: 'La flecha tiene ciclo de 8 y el punto, de 4:', ecuacion: junto(['100 = 8 · 12 + 4', Y, '100 = 4 · 25 + 0']) },
      { texto: 'La flecha es como la de la 4.ª, tres octavos desde arriba; el punto, con resto 0, como el de la 4.ª.' },
      { texto: 'A toma el resto 0 del punto como la 1.ª; B pone la flecha como la de la 1.ª; C gira un octavo de más; E pone el punto como el de la 3.ª.' }],
    respuesta: [{ negrita: 'D' }, ', ', dF('flecha abajo a la derecha, punto abajo a la izquierda')] });

  // ---------- Predice de la idea 2 ----------
  const PRED2 = 'En la cenefa del juego, la 1.ª mayólica tiene la flecha hacia arriba y 1 raya. ¿Cómo es la mayólica 100?';
  // «Así se resuelve» (tres tipos): un rasgo en un lugar lejano, dos rasgos en un lugar lejano y cada cuánto se repite todo.
  function resuelveSer(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const n = r.ent(31, 199), o = r.de([C4, C8]), k = o.paso === 2 ? 4 : 8, q = Math.floor((n - 1) / k), rr = n - k * q, rs = n % k;
      return {
        enunciado: `En el piso de un patio, la flecha de cada mayólica gira ${o.paso === 2 ? 'un cuarto' : 'un octavo'} de vuelta, en sentido horario, respecto de la anterior. La 1.ª apunta hacia arriba. ¿Hacia dónde apunta la ${n}.ª?`,
        datos: [D_RESTO, o.paso === 2 ? D_CUA : D_OCT],
        dibujo: serieFig([1, 2, 3, '?'], o, `Tres mayólicas con la flecha que gira ${o.paso === 2 ? 'un cuarto' : 'un octavo'} de vuelta cada vez; después, una con «?».`),
        pasos: [
          { tipo: 'pide', texto: `Piden hacia dónde apunta la flecha de la mayólica ${n}.` },
          { tipo: 'datos', texto: `La flecha vuelve a apuntar igual cada ${k} mayólicas.` },
          { tipo: 'regla', texto: 'En un ciclo de k, la figura n es como la del resto de n ÷ k (q es el cociente); con resto 0, como la del lugar k.', ecuacion: junto(['n = ', dO('k'), ' · q + resto']) },
          { tipo: 'cuentas', texto: `Se divide ${n} entre ${k}:`, ecuacion: junto(`${n} = ${k} · ${Math.floor(n / k)} + ${rs}`) },
          { tipo: 'sentido', texto: `Es como la ${ORD(rr)}, que tiene ${rr - 1} ${rr - 1 === 1 ? 'giro' : 'giros'} desde la 1.ª: la flecha apunta ${DIRS[(o.paso * (rr - 1)) % 8]}.` },
        ],
        respuesta: [dF(DIRS[(o.paso * (n - 1)) % 8])],
      };
    }
    if (t === 1) {
      const n = r.ent(40, 300), a = n % 4, b = n % 3;
      return {
        enunciado: `En cada mayólica, la flecha gira un cuarto de vuelta en sentido horario y las rayas van 1, 2, 3, 1, 2, 3… La 1.ª: flecha hacia arriba y 1 raya. ¿Cómo es la ${n}.ª?`,
        datos: [D_RESTO, D_CUA],
        dibujo: serieFig([1, 2, 3, 4, '?'], C4R3, 'Cuatro mayólicas con la flecha que gira un cuarto de vuelta y 1, 2, 3 y 1 rayas; después, una con «?».'),
        pasos: [
          { tipo: 'pide', texto: `Piden la flecha y las rayas de la mayólica ${n}.` },
          { tipo: 'datos', texto: 'La flecha se repite cada 4 mayólicas y las rayas, cada 3.' },
          { tipo: 'regla', texto: 'Cada rasgo se mira con su propio ciclo.', ecuacion: junto(['n = ', dO('k'), ' · q + resto']) },
          { tipo: 'cuentas', texto: 'Un resto para cada rasgo:', ecuacion: junto([`${n} = 4 · ${Math.floor(n / 4)} + ${a}`, Y, `${n} = 3 · ${Math.floor(n / 3)} + ${b}`]) },
          { tipo: 'sentido', texto: `La flecha es como la de la ${ORD(resto(n, 4))} y las rayas, como las de la ${ORD(resto(n, 3))}.` },
        ],
        respuesta: [dF(descr(n, C4R3))],
      };
    }
    const k1 = r.de([4, 6, 8]), k2 = r.de([3, 5, 6, 10].filter(x => x !== k1)), m = mcm(k1, k2);
    return {
      enunciado: `Un letrero luminoso repite un dibujo cada ${k1} segundos y un color cada ${k2} segundos. Los dos acaban de empezar a la vez. ¿Dentro de cuántos segundos vuelven a empezar juntos?`,
      datos: [D_MCM],
      dibujo: null,
      pasos: [
        { tipo: 'pide', texto: 'Piden cuándo coinciden los dos ciclos por primera vez.' },
        { tipo: 'datos', texto: `El dibujo tiene ciclo de ${k1} s; el color, de ${k2} s.` },
        { tipo: 'regla', texto: 'Dos ciclos vuelven a coincidir en su mínimo común múltiplo.', ecuacion: junto('mcm(k₁, k₂)') },
        { tipo: 'cuentas', texto: `Los múltiplos de ${k1} hasta encontrar uno de ${k2}:`, ecuacion: junto(['mcm(', `${k1}, ${k2}) = `, dF(`${m}`)]) },
        { tipo: 'sentido', texto: `${m} es múltiplo de ${k1} y de ${k2}${m < k1 * k2 ? `, y es menor que ${k1} · ${k2}, porque ${k1} y ${k2} comparten un factor` : ''}.` },
      ],
      respuesta: [dF(`${m} s`)],
    };
  }
  // «Ahora tú» de la idea 2. Tipos: un rasgo, dos rasgos, cuántas iguales a la 1.ª, cada cuánto se repite y una analogía.
  function casoUno2(r) {
    const n = r.ent(13, 99), k = 4, l = DIRS.filter((_, i) => i % 2 === 0);
    const ok = l[(n - 1) % 4];
    return { pregunta: `La flecha de cada mayólica gira un cuarto de vuelta, en sentido horario. La 1.ª apunta hacia arriba. ¿Hacia dónde apunta la ${n}.ª?`,
      datos: [D_RESTO, D_CUA],
      opciones: ops({ texto: `Flecha ${ok}` }, [
        { id: 'mas', texto: `Flecha ${l[n % 4]}`, error: 'GE-RCF3', siFuera: `Esa cuenta ${n} giros desde la 1.ª. De la 1.ª a la ${n}.ª hay ${n - 1}.` },
        { id: 'menos', texto: `Flecha ${l[(n + 2) % 4]}`, error: 'GE-RCF3', siFuera: 'Esa cuenta un giro de menos.' },
        { id: 'opuesta', texto: `Flecha ${l[(n + 1) % 4]}`, error: 'GE-RCF3', siFuera: `Esa queda media vuelta corrida: cuenta dos giros de más. El ciclo es de ${k}, y el resto de ${n} ÷ ${k} dice a cuál de las 4 primeras se parece.` },
      ], null),
      solucion: { texto: `${n} ÷ 4 deja resto ${n % 4}: es como la ${ORD(resto(n, 4))}.`, ecuacion: junto([`${n} = 4 · ${Math.floor(n / 4)} + ${n % 4}`, FL, dF(ok)]) } };
  }
  function casoDos2(r) {
    const n = r.ent(20, 150), ok = descr(n, C4R3);
    return { pregunta: `En cada mayólica, la flecha gira un cuarto de vuelta en sentido horario y las rayas van 1, 2, 3, 1, 2, 3… La 1.ª: flecha hacia arriba y 1 raya. ¿Cómo es la ${n}.ª?`,
      datos: [D_RESTO, D_CUA],
      opciones: ops({ texto: ok }, [
        { id: 'unciclo', texto: `${flechaDe(n, C4R3)[0].toUpperCase()}${flechaDe(n, C4R3).slice(1)}, con ${rayasDe(n % 4 === 0 ? 3 : resto(n, 4), C4R3)}`, error: 'GE-RCF4', siFuera: 'Las rayas no siguen el ciclo de la flecha: tienen su propio ciclo, de 3.' },
        { id: 'mas', texto: descr(n + 1, C4R3), error: 'GE-RCF3', siFuera: `Esa es la ${n + 1}.ª: cuenta un lugar de más.` },
        { id: 'menos', texto: descr(n - 1, C4R3), error: 'GE-RCF3', siFuera: `Esa es la ${n - 1}.ª: cuenta un lugar de menos.` },
        { id: 'dos', texto: descr(n + 2, C4R3), error: 'GE-RCF3', siFuera: `Esa es la ${n + 2}.ª: cuenta dos lugares de más.` },
      ], null),
      solucion: { texto: `La flecha, con ciclo 4, es como la de la ${ORD(resto(n, 4))}; las rayas, con ciclo 3, como las de la ${ORD(resto(n, 3))}.`, ecuacion: junto([`${n} = 4 · ${Math.floor(n / 4)} + ${n % 4}`, Y, `${n} = 3 · ${Math.floor(n / 3)} + ${n % 3}`]) } };
  }
  function casoIguales2(r) {
    const k1 = r.de([4, 8]), k2 = r.de([3, 5]), m = mcm(k1, k2), N = m * r.ent(3, 8) + r.ent(1, m - 1), cuenta = Math.floor((N - 1) / m) + 1;
    return { pregunta: `En una cenefa, la flecha se repite cada ${k1} mayólicas y las rayas, cada ${k2}. De las primeras ${N}, ¿cuántas son iguales a la 1.ª, contando la 1.ª?`,
      datos: [D_MCM],
      opciones: ops(cuenta, [
        { id: 'sin1', valor: cuenta - 1, error: 'GE-RCF3', siFuera: 'Esa cuenta deja fuera a la 1.ª, que también es igual a sí misma.' },
        { id: 'k1', valor: Math.floor((N - 1) / k1) + 1, error: 'GE-RCF4', siFuera: `Esa cuenta mira solo la flecha. Las rayas también tienen que coincidir.` },
        { id: 'k2', valor: Math.floor((N - 1) / k2) + 1, error: 'GE-RCF4', siFuera: 'Esa cuenta mira solo las rayas. La flecha también tiene que coincidir.' },
        { id: 'div', valor: Math.floor(N / m), error: 'GE-RCF3', siFuera: `Esa divide ${N} entre ${m} sin contar la 1.ª aparte.` },
      ], x => `${x}`),
      solucion: { texto: `Coinciden cada mcm(${k1}, ${k2}) = ${m}: la 1.ª, la ${1 + m}.ª, y así hasta la ${1 + m * (cuenta - 1)}.ª.`, ecuacion: junto([`1 + ${m} · ${cuenta - 1} = ${1 + m * (cuenta - 1)}`, FL, dF(`${cuenta}`)]) } };
  }
  function casoMcm2(r) {
    const k1 = r.de([4, 6, 8, 9, 10]), k2 = r.de([6, 12, 15].filter(x => x !== k1)), m = mcm(k1, k2);
    return { pregunta: `Un semáforo de juguete cambia de dibujo con un ciclo de ${k1} segundos y de sonido con un ciclo de ${k2} segundos. Empiezan juntos. ¿Cada cuántos segundos vuelven a empezar juntos?`,
      datos: [D_MCM],
      opciones: ops(m, [
        { id: 'prod', valor: k1 * k2, error: 'GE-RCF5', siFuera: `${k1 * k2} s es ${k1} · ${k2}: un múltiplo común, pero no el menor.` },
        { id: 'suma', valor: k1 + k2, error: 'GE-RCF5', siFuera: `${k1 + k2} s suma los ciclos. Coinciden en un múltiplo de los dos.` },
        { id: 'mayor', valor: Math.max(k1, k2), error: 'GE-RCF4', siFuera: `${Math.max(k1, k2)} s mira un solo ciclo.` },
        { id: 'mcd', valor: mcd(k1, k2), error: 'GE-RCF5', siFuera: `${mcd(k1, k2)} s es el mayor divisor común, no un múltiplo.` },
      ], x => `${x} s`),
      solucion: { texto: `El primer múltiplo de ${k1} que también es múltiplo de ${k2}:`, ecuacion: junto(['mcm(', `${k1}, ${k2}) = `, dF(`${m} s`)]) } };
  }
  function casoAnalogia2(r) {
    const g = r.de([2, 4, 6]), a0 = r.de([0, 2]), c0 = r.de([4, 6].filter(x => x !== a0)), ok = (c0 + g) % 8, gt = { 2: 'un cuarto de vuelta en sentido horario', 4: 'media vuelta', 6: 'un cuarto de vuelta en contra del reloj' }[g];
    return { pregunta: `A tiene la flecha ${DIRS[a0]} y B, ${DIRS[(a0 + g) % 8]}: la flecha gira. C la tiene ${DIRS[c0]}. A es a B como C es a… ¿hacia dónde apunta la flecha que falta?`,
      datos: [D_ANALOG],
      dibujo: fig({ escena: 'serie', analogia: true, tarjetas: [{ flecha: a0, rotulo: 'A' }, { flecha: (a0 + g) % 8, rotulo: 'B' }, { flecha: c0, rotulo: 'C' }, { oculta: true, rotulo: '?' }], alt: 'Analogía de flechas: A va a B; C va a una mayólica con «?».' }),
      opciones: ops({ texto: `Flecha ${DIRS[ok]}` }, [
        { id: 'copia', texto: `Flecha ${DIRS[(a0 + g) % 8]}`, error: 'GE-RCF6', siFuera: 'Esa copia la flecha de B. Lo que se repite es el cambio de A a B, aplicado a C.' },
        { id: 'igual', texto: `Flecha ${DIRS[c0]}`, error: 'GE-RCF6', siFuera: 'Esa deja la flecha de C sin cambiar. De A a B hubo un giro.' },
        { id: 'contra', texto: `Flecha ${DIRS[(c0 + 8 - g) % 8]}`, error: 'GE-RCF6', siFuera: 'Esa gira hacia el otro lado.' },
        { id: 'media', texto: `Flecha ${DIRS[(c0 + 4) % 8]}`, error: 'GE-RCF6', siFuera: 'Esa da media vuelta; el giro de A a B fue otro.' },
      ], null),
      solucion: { texto: `De A a B, la flecha da ${gt}; desde C, lo mismo.`, ecuacion: junto([dF(`flecha ${DIRS[ok]}`)]) } };
  }

  // ======================= En el mundo: cigarras de 13 y de 17 años (idea 2) =======================
  // Universidad de Connecticut, Cicada Central: las crías XIII (17 años) y XIX (13 años) salieron juntas en 2024 por
  // primera vez desde 1803. La pregunta pide la siguiente coincidencia.
  const MUNDO_SER = {
    hecho: 'Dos cigarras que se encuentran cada 221 años',
    parrafos: [
      'En el este de Estados Unidos viven cigarras que pasan casi toda su vida bajo tierra y salen todas juntas, millones a la vez, en años fijos. Según su especie, unas salen cada 17 años y otras, cada 13 años.',
      ['En 2024, en el estado de Illinois, salieron a la vez una cría de 17 años y otra de 13. La última vez que habían coincidido fue en 1803:',
        { linea: junto('2024 − 1803 = 221 = 13 · 17') },
        'Como 13 y 17 no tienen divisores comunes, sus ciclos solo coinciden cada 13 · 17 años.'],
    ],
    pregunta: {
      texto: 'Si las dos crías siguen con sus ciclos, ¿en qué año vuelven a salir juntas?',
      opciones: [
        { id: 'c', texto: 'En 2245', correcta: true },
        { id: 'suma', texto: 'En 2054', error: 'GE-RCF5', siFuera: '2054 suma 13 + 17 = 30 años. En 30 años ninguna de las dos completa un número entero de ciclos.' },
        { id: 'k17', texto: 'En 2041', error: 'GE-RCF4', siFuera: 'En 2041 sale solo la cría de 17 años; la de 13 sale en 2037.' },
        { id: 'k13', texto: 'En 2037', error: 'GE-RCF4', siFuera: 'En 2037 sale solo la cría de 13 años; la de 17 todavía está bajo tierra.' },
      ],
      porque: 'Vuelven a coincidir 221 años después de 2024: en 2024 + 221 = 2245.',
    },
    fuente: 'Universidad de Connecticut, Cicada Central: crías XIII y XIX (2024).',
  };

  const ideaSer = {
    id: 'series-y-analogias',
    titulo: 'Series con ciclos',
    pregunta: '¿Cómo sé cuál va en el lugar 100 sin dibujarlas todas?',
    temas: ['Series y analogías de figuras'],
    pieza: GR,
    aprendizaje: 'Cada rasgo de una serie se repite con su ciclo; el resto de dividir el lugar entre el ciclo dice a qué figura se parece.',
    actividad: 'Recorrer una cenefa de mayólicas y buscar cuándo se repite la primera.',
    lee: {
      tarjetas: [
        { titulo: 'Una cenefa de mayólicas', texto: 'Una cenefa es una franja de mayólicas que adorna una pared. En esta, cada mayólica tiene una flecha y unas rayas, y las dos cambian de una mayólica a la siguiente.',
          pieza: GR, dibujo: serieFig([1, 2, 3, 4, 5], C4R3, 'Cinco mayólicas en fila: la flecha gira un cuarto de vuelta cada vez y las rayas van 1, 2, 3, 1 y 2.') },
        { titulo: 'Un rasgo, un ciclo', texto: 'La flecha gira un cuarto de vuelta en cada mayólica: cada 4 vuelve a apuntar igual. Las rayas van 1, 2, 3 y empiezan de nuevo: cada 3 se repiten.' },
        { titulo: 'El lugar', texto: 'Cada mayólica tiene su lugar en la fila: 1.ª, 2.ª, 3.ª… El lugar se escribe n, y lo que tarda un rasgo en repetirse, su ciclo, se escribe k.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve el lugar de la última mayólica. Mira a cuál de las primeras se parece su flecha y a cuál sus rayas.' },
      ],
    },
    ejemplos: EJ2,
    juega: {
      pieza: GR,
      consigna: 'Una cenefa larga: se ven las cuatro primeras mayólicas y la del lugar que elijas.',
      mision: { texto: 'Busca la primera mayólica, después de la 1.ª, igual a la 1.ª.', logrado: v => v.n === 13,
        bien: 'Listo: la 13.ª repite la flecha y las rayas de la 1.ª.' },
      voz: 'Mueve el lugar y compara con las primeras.',
      leyenda: [
        { s: 'n', t: 'el lugar de la mayólica' },
        { s: 'flecha', t: 'en naranja, gira un cuarto de vuelta' },
        { s: 'rayas', t: 'en turquesa, van 1, 2, 3' },
      ],
      controles: [{ id: 'n', etiqueta: 'lugar de la última', min: 5, max: 24, paso: 1, inicio: 6, unidad: '', decimales: 0 }],
      dibujo: v => ({ datos: { escena: 'serie', tarjetas: [1, 2, 3, 4, v.n].map(n => Object.assign(may(n, C4R3), { rotulo: ORD(n) })), alt: `Las cuatro primeras mayólicas de la cenefa y la ${v.n}.ª.` }, estado: {} }),
      lectura: v => [`n = ${v.n}`, SEP, dO(`flecha como la ${ORD(resto(v.n, 4))}`), SEP, dI(`rayas como la ${ORD(resto(v.n, 3))}`)],
      minimo: 3,
    },
    predice: {
      pregunta: PRED2,
      datos: ['De una mayólica a la siguiente, la flecha gira un cuarto de vuelta, en sentido horario.', 'Las rayas van 1, 2, 3, 1, 2, 3…'],
      voz: 'En el juego viste lugares cercanos. ¿Y el lugar 100?',
      opciones: [
        { id: 'c', texto: 'Flecha hacia la izquierda, con 1 raya', correcta: true },
        { id: 'cero', texto: 'Flecha hacia arriba, con 1 raya', error: 'GE-RCF3', siFuera: 'Las rayas están bien. Pero 100 ÷ 4 deja resto 0: la flecha es como la de la 4.ª, no como la de la 1.ª.' },
        { id: 'unciclo', texto: 'Flecha hacia la izquierda, con 3 rayas', error: 'GE-RCF4', siFuera: 'La flecha está bien. Las rayas tienen otro ciclo, de 3: 100 ÷ 3 deja resto 1.' },
        { id: 'mas', texto: 'Flecha hacia arriba, con 2 rayas', error: 'GE-RCF3', siFuera: 'Esa es la 101.ª: de la 1.ª a la 100.ª hay 99 pasos, no 100.' },
      ],
      dibujo: serieFig([1, 2, 3, 4, '?'], C4R3, 'Las cuatro primeras mayólicas de la cenefa y la 100.ª, con «?».'),
      revelar: fig({ escena: 'serie', alt: 'Las cuatro primeras mayólicas y la 100.ª: flecha hacia la izquierda y 1 raya.', tarjetas: [1, 2, 3, 4, 100].map(n => Object.assign(may(n, C4R3), { rotulo: ORD(n) })) }),
      coincide: 'Coincide: con ciclo 4 la flecha es como la de la 4.ª; con ciclo 3, las rayas como las de la 1.ª.',
      noCoincide: 'Revisemos: 100 ÷ 4 deja resto 0 y 100 ÷ 3 deja resto 1. La flecha, como la 4.ª; las rayas, como la 1.ª.',
    },
    mira: {
      haz: ['Divide 100 entre 4', 'Divide 100 entre 3', 'Junta la flecha y las rayas'],
      pieza: GR,
      datos: { escena: 'serie', tarjetas: [1, 2, 3, 4, 100].map(n => Object.assign(may(n, C4R3), { rotulo: n === 100 ? { t: '100.ª', papel: 'seguro' } : ORD(n) })),
        nota: [{ t: '100 = 4 · 25 + 0', papel: 'dato', desde: 1 }, { t: '100 = 3 · 33 + 1', papel: 'factor', desde: 2 }], notas: 2,
        alt: 'Las cuatro primeras mayólicas de la cenefa y la 100.ª.' },
      voz: 'Cada rasgo, con su propio ciclo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La flecha vuelve a apuntar igual cada 4 mayólicas; las rayas, cada 3.', ecuacion: junto([dO('k'), ' = 4', Y, dI('k'), ' = 3']) },
        { estado: { corte: 1 }, texto: '100 ÷ 4 deja resto 0: la flecha es como la de la 4.ª, hacia la izquierda.', ecuacion: junto('100 = 4 · 25 + 0') },
        { estado: { corte: 2 }, texto: '100 ÷ 3 deja resto 1: las rayas son como las de la 1.ª.', ecuacion: junto('100 = 3 · 33 + 1') },
        { estado: { corte: 3 }, texto: 'La 100.ª tiene la flecha hacia la izquierda y 1 raya.' },
      ],
    },
    regla: {
      texto: 'Si un rasgo se repite cada k figuras, se divide el lugar n entre k; q es el cociente. La figura n tiene el rasgo como la del lugar del resto; con resto 0, como la del lugar k. Todo se repite cada mcm de los ciclos. En una analogía, el cambio de A a B se repite en C.',
      ecuacion: junto(['n = ', dO('k'), ' · q + resto']),
      condicion: 'Cada rasgo cambia siempre con el mismo paso; se comprueba en todas las figuras que se dan, no solo en dos.',
      voz: 'El resto dice a cuál se parece.',
    },
    mundo: MUNDO_SER,
    resuelve: { pieza: GR, generar: resuelveSer },
    ahoraTu: {
      pieza: GR,
      voz: 'Divide el lugar entre el ciclo y mira el resto.',
      generar(s) { return conCuatro([casoUno2, casoDos2, casoIguales2, casoMcm2, casoAnalogia2][s % 5], azar(s + 7), firmasDe(EJ2, [PRED2])); },
    },
  };

  // ======================= Idea 3: distribuciones =======================
  // Reglas candidatas: el texto que ve el alumno y su cuenta. a, b, c (y d en los cuadrados) son las puntas.
  const REG = {
    'a + b + c': q => q[0] + q[1] + q[2], 'a · b − c': q => q[0] * q[1] - q[2], 'a · b + c': q => q[0] * q[1] + q[2],
    '(a + b) · c': q => (q[0] + q[1]) * q[2], 'a · b · c': q => q[0] * q[1] * q[2], 'a + b − c': q => q[0] + q[1] - q[2],
    'a − b + c': q => q[0] - q[1] + q[2], '2 · c': q => 2 * q[2], 'a + b': q => q[0] + q[1], 'a + b · c': q => q[0] + q[1] * q[2],
    '(a + b) · 2': q => (q[0] + q[1]) * 2, 'a · c − b': q => q[0] * q[2] - q[1], 'a + b − 1': q => q[0] + q[1] - 1, 'c + 2': q => q[2] + 2,
    '(a − b) · c': q => (q[0] - q[1]) * q[2], '2 · (a + b + c)': q => 2 * (q[0] + q[1] + q[2]), 'a · c + b': q => q[0] * q[2] + q[1],
    'b · c + a': q => q[1] * q[2] + q[0], '3 · c': q => 3 * q[2], 'a + b + c + 1': q => q[0] + q[1] + q[2] + 1,
    'a · c − b · d': q => q[0] * q[2] - q[1] * q[3], '(a + c) − (b + d)': q => q[0] + q[2] - q[1] - q[3], 'a + b + c + d': q => q[0] + q[1] + q[2] + q[3],
    'a · b − c · d': q => q[0] * q[1] - q[2] * q[3], 'a · c + b · d': q => q[0] * q[2] + q[1] * q[3], '(a + c) · (b + d)': q => (q[0] + q[2]) * (q[1] + q[3]),
  };
  // La regla con los números en su lugar: «a · b − c» con 2, 3, 4 → «2 · 3 − 4».
  const conNum = (t, q) => t.replace(/[abcd]/g, l => `${q['abcd'.indexOf(l)]}`);
  const cumple = (t, carta) => REG[t](carta.slice(0, -1)) === carta[carta.length - 1];
  const listaReglas = ts => (ts.length === 2 ? `${ts[0]} o ${ts[1]}` : `${ts.slice(0, -1).join(', ')} o ${ts[ts.length - 1]}`);
  const D_ABC = 'a, b y c: los números de la punta izquierda, la derecha y la de arriba.';
  const D_ABCD = 'a, b, c y d: las esquinas, desde la de arriba a la izquierda, en sentido horario.';
  const D_CANDIDATAS = ts => `La regla es una de estas: ${listaReglas(ts)}.`;
  // Si alguna mezcla · con + o −, va también el orden de las operaciones (lector en frío, 3 dic: con a + b · c salía 28
  // en vez de 22).
  const D_ORDEN = 'Se multiplica antes de sumar o restar, salvo lo que va entre paréntesis.';
  const candidatas = ts => [D_CANDIDATAS(ts)].concat(ts.some(t => /·/.test(t) && /[+−]/.test(t)) ? [D_ORDEN] : []);
  const tarjetasFig = (forma, cartas, falta, alt, o = {}) => fig(Object.assign({ escena: 'tarjetas', alt,
    figs: cartas.map(c => ({ forma, esquinas: c.slice(0, -1).map(String), centro: String(c[c.length - 1]) }))
      .concat(falta ? [{ forma, esquinas: falta.map(x => (x === null ? '?' : String(x))), centro: o.centroFalta === undefined ? '?' : String(o.centroFalta) }] : []) }, o.extra || {}));
  const altCartas = (forma, cartas, falta) => `Tarjetas en un tablero: ${cartas.map(c => `${c.slice(0, -1).join(', ')} en las puntas y ${c[c.length - 1]} al centro`).join('; ')}${falta ? `; la última, ${falta.join(', ')} en las puntas y «?» al centro` : ''}.`;
  // Un ejemplo de «¿qué número va al centro?»: comprueba que una sola regla candidata cumple en todas las completas.
  function distEj(o) {
    const forma = o.forma || 'tri', ok = o.reglas.filter(t => o.cartas.every(c => cumple(t, c)));
    if (ok.length !== 1) throw new Error(`distEj «${o.titulo}»: cumplen ${ok.length} reglas`);
    const t = ok[0], val = REG[t](o.falta), ord = k => ORD(k + 1);
    const malas = o.reglas.filter(x => x !== t).map(x => { const i = o.cartas.findIndex(c => !cumple(x, c)); return `${x} falla en la ${ord(i)} tarjeta: da ${f(REG[x](o.cartas[i].slice(0, -1)))}, no ${o.cartas[i][o.cartas[i].length - 1]}.`; });
    const e = {
      nivel: o.nivel, titulo: o.titulo,
      figura: tarjetasFig(forma, o.cartas, o.falta, altCartas(forma, o.cartas, o.falta)),
      enunciado: o.enunciado || `En las tarjetas del dibujo, el número del centro sale de las ${forma === 'cua' ? 'esquinas' : 'puntas'} con una misma regla. La última tiene ${listaReglas(o.falta.map(String)).replace(' o ', ' y ')}. ¿Qué número va a su centro?`,
      datos: [forma === 'cua' ? D_ABCD : D_ABC, ...candidatas(o.reglas)],
      solucion: [{ texto: `Cada regla se prueba en todas las tarjetas completas. ${malas.join(' ')}` },
        { texto: `${t} cumple en todas:`, ecuacion: junto(o.cartas.map(c => `${conNum(t, c)} = ${c[c.length - 1]}`).reduce((l, x, i) => (i ? l.concat([Y, x]) : [x]), [])) },
        { texto: 'En la última tarjeta:', ecuacion: junto([`${conNum(t, o.falta)} = `, dF(`${val}`)]) }],
      respuesta: [dF(`${val}`)],
    };
    if (o.letra) {
      e.alternativas = alternativas(`${val}`, o.otras.map(x => x[0]), o.letra);
      e.solucion.push({ texto: o.otras.map(x => `${x[0]} ${x[1]}`).join('; ') + '.' });
      e.respuesta = [{ negrita: o.letra }, ', ', dF(`${val}`)];
    }
    return e;
  }

  // 11; 13; 15; 7; 14 | 13; 25; 4; 18; 18 | C 8; A 11; E 7; B no se puede decidir; D 23.
  const EJ3 = [
    distEj({ nivel: 1, titulo: 'Sumar las puntas', reglas: ['a + b + c', 'a · b + c'], cartas: [[1, 2, 3, 6], [2, 4, 1, 7], [3, 3, 2, 8]], falta: [4, 5, 2] }),
    distEj({ nivel: 1, titulo: 'Multiplicar y restar', reglas: ['a · b − c', 'a + b + c'], cartas: [[3, 4, 2, 10], [5, 2, 1, 9], [4, 4, 6, 10]], falta: [6, 3, 5] }),
    distEj({ nivel: 1, titulo: 'Con paréntesis', reglas: ['(a + b) · c', 'a · b · c'], cartas: [[1, 2, 2, 6], [2, 3, 1, 5], [1, 1, 4, 8]], falta: [3, 2, 3] }),
    distEj({ nivel: 1, titulo: 'Sumar y restar', reglas: ['a + b − c', 'a − b + c'], cartas: [[5, 3, 2, 6], [7, 4, 1, 10], [6, 6, 5, 7]], falta: [9, 2, 4] }),
    distEj({ nivel: 1, titulo: 'La primera engaña', reglas: ['2 · c', 'a + b'], cartas: [[3, 5, 4, 8], [2, 7, 3, 6], [4, 4, 5, 10]], falta: [6, 1, 7] }),
    distEj({ nivel: 2, titulo: 'Cuadrados con diagonales', forma: 'cua', reglas: ['a · c − b · d', '(a + c) − (b + d)'], cartas: [[5, 2, 3, 4, 7], [6, 1, 2, 5, 7], [4, 3, 5, 2, 14]], falta: [7, 4, 3, 2] }),
    distEj({ nivel: 2, titulo: 'Tres candidatas', reglas: ['a · b + c', 'a + b · c', '(a + b) · c'], cartas: [[2, 3, 4, 10], [1, 5, 2, 7], [3, 3, 3, 12]], falta: [4, 6, 1] }),
  ];
  EJ3.push({ nivel: 2, titulo: 'Falta una punta',
    figura: tarjetasFig('tri', [[3, 4, 5, 7], [2, 6, 2, 10]], [5, null, 3], 'Tres tarjetas: 3, 4 y 5 con 7 al centro; 2, 6 y 2 con 10; en la última, 5 a la izquierda, «?» a la derecha, 3 arriba y 17 al centro.', { centroFalta: 17 }),
    enunciado: 'En las tarjetas del dibujo, el número del centro sale de las puntas con una misma regla. En la última falta la punta derecha. ¿Qué número va ahí?',
    datos: [D_ABC, ...candidatas(['a · b − c', 'a + b + c'])],
    solucion: [{ texto: 'a + b + c falla en la 1.ª tarjeta: da 12, no 7. a · b − c cumple en las dos:', ecuacion: junto(['3 · 4 − 5 = 7', Y, '2 · 6 − 2 = 10']) },
      { texto: 'En la última, la punta que falta es b:', ecuacion: junto(['5 · b − 3 = 17', FL, '5 · b = 20', FL, 'b = ', dF('4')]) }],
    respuesta: [junto('b = '), dF('4')] });
  EJ3.push(distEj({ nivel: 2, titulo: 'El doble de la suma', reglas: ['2 · (a + b + c)', 'a · b · c'], cartas: [[1, 2, 3, 12], [2, 2, 2, 12], [1, 4, 5, 20]], falta: [3, 4, 2] }));
  EJ3.push(distEj({ nivel: 2, titulo: 'Cuatro esquinas', forma: 'cua', reglas: ['a + b + c + d', 'a · b − c · d'], cartas: [[1, 2, 3, 4, 10], [5, 5, 1, 1, 12], [2, 3, 4, 6, 15]], falta: [6, 7, 2, 3] }));
  // Nivel 3 (letras de la correcta: C, A, E, B, D).
  EJ3.push(distEj({ nivel: 3, titulo: 'Cuatro reglas', reglas: ['a · b − c', 'a + b + c', '(a − b) · c', 'a + b · c'], cartas: [[4, 2, 3, 5], [6, 3, 4, 14], [5, 5, 5, 20]], falta: [7, 2, 6],
    letra: 'C', otras: [['15', 'usa a + b + c, que falla en la 1.ª'], ['30', 'usa (a − b) · c'], ['19', 'usa a + b · c'], ['14', 'copia el centro de la 2.ª tarjeta']] }));
  EJ3.push(distEj({ nivel: 3, titulo: 'Las dos diagonales', forma: 'cua', reglas: ['a · c + b · d', '(a + c) · (b + d)'], cartas: [[1, 2, 3, 4, 11], [2, 2, 2, 2, 8], [3, 1, 2, 5, 11]], falta: [4, 3, 2, 1],
    letra: 'A', otras: [['24', 'usa (a + c) · (b + d), que falla en la 1.ª'], ['10', 'suma las cuatro esquinas'], ['12', 'multiplica solo las de arriba'], ['8', 'usa una sola diagonal, a · c']] }));
  EJ3.push({ nivel: 3, titulo: 'La punta que falta',
    figura: tarjetasFig('tri', [[2, 5, 3, 7], [4, 4, 6, 10]], [3, null, 2], 'Tres tarjetas: 2, 5 y 3 con 7 al centro; 4, 4 y 6 con 10; en la última, 3 a la izquierda, «?» a la derecha, 2 arriba y 19 al centro.', { centroFalta: 19 }),
    enunciado: 'En el dibujo, el centro de cada tarjeta sale de sus puntas con una misma regla. En la última se borró la punta derecha y el centro es 19. ¿Qué número estaba ahí?',
    alternativas: alternativas('7', ['14', '19', '17', '21'], 'E'),
    datos: [D_ABC, ...candidatas(['a + b + c', 'a · b − c'])],
    solucion: [{ texto: 'a + b + c falla en la 1.ª: da 10, no 7. a · b − c cumple en las dos:', ecuacion: junto(['2 · 5 − 3 = 7', Y, '4 · 4 − 6 = 10']) },
      { texto: 'En la última:', ecuacion: junto(['3 · b − 2 = 19', FL, '3 · b = 21', FL, 'b = ', dF('7')]) },
      { texto: '14 usa a + b + c; 19 copia el centro; 17 hace 19 − 2 y no divide; 21 suma bien el 2 pero olvida dividir entre 3.' }],
    respuesta: [{ negrita: 'E' }, ', ', dF('7')] });
  EJ3.push({ nivel: 3, titulo: 'Dos reglas que cumplen',
    figura: tarjetasFig('tri', [[1, 3, 2, 6], [2, 4, 3, 9], [5, 1, 3, 9]], [2, 6, 1], altCartas('tri', [[1, 3, 2, 6], [2, 4, 3, 9], [5, 1, 3, 9]], [2, 6, 1])),
    enunciado: 'En las tarjetas del dibujo, el número del centro sale de las puntas con una misma regla. ¿Qué número va al centro de la última?',
    alternativas: alternativas('No se puede saber: puede ser 9 o 3', ['9', '3', '12', '6'], 'B'),
    datos: [D_ABC, ...candidatas(['a + b + c', '3 · c'])],
    solucion: [{ texto: 'Las dos reglas cumplen en las tres tarjetas completas:', ecuacion: junto(['1 + 3 + 2 = 6 = 3 · 2', Y, '2 + 4 + 3 = 9 = 3 · 3', Y, '5 + 1 + 3 = 9 = 3 · 3']) },
      { texto: 'En la última dan cosas distintas: 2 + 6 + 1 = 9 y 3 · 1 = 3. Con estos datos no se puede elegir.' },
      { texto: '9 y 3 eligen una regla sin poder descartar la otra; 12 suma lo que dan las dos reglas; 6 copia el centro de la 1.ª.' }],
    respuesta: [{ negrita: 'B' }, ', ', dF('no se puede saber: puede ser 9 o 3')] });
  EJ3.push(distEj({ nivel: 3, titulo: 'Qué punta va con cuál', reglas: ['a · b + c', 'a · c + b', 'b · c + a', 'a + b + c'], cartas: [[2, 3, 4, 10], [3, 1, 5, 8], [4, 2, 2, 10]], falta: [5, 4, 3],
    letra: 'D', otras: [['19', 'usa a · c + b'], ['17', 'usa b · c + a'], ['12', 'suma las tres puntas'], ['20', 'multiplica a · b y olvida sumar c']] }));

  // ---------- Juego y Predice de la idea 3 ----------
  const CARTAS_J = [[2, 3, 4, 10], [5, 1, 3, 8], [4, 2, 6, 14]];
  const REGLAS_J = ['a + b + c', 'a · b + c', '(a + b) · 2', 'a · c − b'];
  const CARTAS_P = [[2, 4, 3, 5], [3, 5, 6, 9], [4, 2, 1, 7]], FALTA_P = [5, 3, 4];
  const PRED3 = 'Las tres primeras tarjetas siguen una misma regla para el número del centro. ¿Qué número va al centro de la cuarta?';
  const juegoDist = R => ({ escena: 'tarjetas', meta: `regla: ${R}`, alt: `Tres tarjetas con números en las puntas y al centro; debajo, si la regla ${R} cumple en cada una.`,
    figs: CARTAS_J.map(c => ({ forma: 'tri', esquinas: c.slice(0, 3).map(String), centro: String(c[3]),
      marca: cumple(R, c) ? { t: 'cumple', papel: 'factor' } : { t: `da ${REG[R](c)}`, papel: 'tenue' } })) });

  // «Así se resuelve» (tres tipos): el centro en triángulos, el centro en cuadrados y una punta que falta. Las tarjetas
  // salen al azar hasta que una sola regla candidata cumple en todas.
  const POOL_TRI = ['a + b + c', 'a · b − c', 'a · b + c', '(a + b) · c', 'a + b − c', 'a + b · c', 'a · c + b', '2 · (a + b + c)'];
  const POOL_CUA = ['a + b + c + d', 'a · c − b · d', 'a · b − c · d', 'a · c + b · d', '(a + c) · (b + d)'];
  function cartasAzar(r, pool, k, nPuntas) {
    for (let i = 0; i < 500; i++) {
      const reglas = [];
      while (reglas.length < k) { const t = r.de(pool); if (!reglas.includes(t)) reglas.push(t); }
      const t = reglas[0], cartas = [];
      for (let j = 0; j < 3; j++) { const q = Array.from({ length: nPuntas }, () => r.ent(1, 7)); const x = REG[t](q); if (x <= 0) break; cartas.push(q.concat([x])); }
      if (cartas.length < 3) continue;
      const falta = Array.from({ length: nPuntas }, () => r.ent(1, 8)), val = REG[t](falta);
      if (val <= 0 || reglas.slice(1).some(x => cartas.every(c => cumple(x, c)))) continue;
      const otros = reglas.slice(1).map(x => REG[x](falta));
      if (otros.some(v => v === val)) continue;
      return { reglas: reglas.slice().sort(), t, cartas, falta, val };
    }
    throw new Error('cartasAzar: no salió');
  }
  function resuelveDist(s) {
    const r = azar(s + 900), tipo = s % 3, forma = tipo === 1 ? 'cua' : 'tri';
    const C = cartasAzar(r, forma === 'cua' ? POOL_CUA : POOL_TRI, 3, forma === 'cua' ? 4 : 3);
    const malas = C.reglas.filter(x => x !== C.t).map(x => { const i = C.cartas.findIndex(c => !cumple(x, c)); return `${x} falla en la ${ORD(i + 1)}`; });
    const pruebas = junto(C.cartas.map(c => `${conNum(C.t, c)} = ${c[c.length - 1]}`).reduce((l, x, i) => (i ? l.concat([Y, x]) : [x]), []));
    if (tipo !== 2) {
      return {
        enunciado: `En un concurso, el número del centro de cada tarjeta sale de ${forma === 'cua' ? 'las cuatro esquinas' : 'las tres puntas'} con una misma regla. La última tiene ${listaReglas(C.falta.map(String)).replace(' o ', ' y ')}. ¿Qué número va a su centro?`,
        datos: [forma === 'cua' ? D_ABCD : D_ABC, ...candidatas(C.reglas)],
        dibujo: tarjetasFig(forma, C.cartas, C.falta, altCartas(forma, C.cartas, C.falta)),
        pasos: [
          { tipo: 'pide', texto: 'Piden el número del centro de la última tarjeta.' },
          { tipo: 'datos', texto: `Hay tres tarjetas completas y ${C.reglas.length} reglas candidatas.` },
          { tipo: 'regla', texto: 'La regla tiene que cumplir en todas las tarjetas completas, no solo en una.' },
          { tipo: 'cuentas', texto: `${malas.join('; ')}. ${C.t} cumple en todas:`, ecuacion: pruebas },
          { tipo: 'sentido', texto: 'Con la regla que cumple en todas, en la última:', ecuacion: junto([`${conNum(C.t, C.falta)} = `, dF(`${C.val}`)]) },
        ],
        respuesta: [dF(`${C.val}`)],
      };
    }
    // Una punta que falta: se despeja b en la regla, que la usa una sola vez y con coeficiente.
    const t = r.de(['a · b − c', 'a · b + c', 'a + b · c']), cand = [t, 'a + b + c'].sort();
    let cartas, falta, x;
    for (let i = 0; i < 400; i++) {
      cartas = [0, 1].map(() => { const q = [r.ent(2, 7), r.ent(2, 7), r.ent(1, 6)]; return q.concat([REG[t](q)]); });
      falta = [r.ent(2, 7), r.ent(2, 9), r.ent(1, 6)]; x = REG[t](falta);
      if (cartas.every(c => c[3] > 0) && x > 0 && !cartas.every(c => cumple('a + b + c', c))) break;
    }
    const b = falta[1], coef = t === 'a + b · c' ? falta[2] : falta[0], resto0 = t === 'a · b − c' ? -falta[2] : t === 'a · b + c' ? falta[2] : falta[0];
    const ecu = t.replace('a', `${falta[0]}`).replace('c', `${falta[2]}`);
    return {
      enunciado: 'En un concurso, el número del centro de cada tarjeta sale de las puntas con una misma regla. En la última se borró la punta derecha. ¿Qué número iba ahí?',
      datos: [D_ABC, ...candidatas(cand)],
      dibujo: tarjetasFig('tri', cartas, [falta[0], null, falta[2]], `Tres tarjetas; en la última falta la punta derecha y el centro es ${x}.`, { centroFalta: x }),
      pasos: [
        { tipo: 'pide', texto: 'Piden la punta derecha b de la última tarjeta.' },
        { tipo: 'datos', texto: `La última tiene a = ${falta[0]}, c = ${falta[2]} y ${x} al centro.` },
        { tipo: 'regla', texto: 'Primero se elige la regla que cumple en las tarjetas completas; después se despeja la punta.' },
        { tipo: 'cuentas', texto: `a + b + c no cumple en todas; ${t} sí. En la última:`, ecuacion: junto([`${ecu} = ${x}`, FL, `${coef} · b = ${x - resto0}`, FL, 'b = ', dF(`${b}`)]) },
        { tipo: 'sentido', texto: `Se comprueba: ${conNum(t, falta)} = ${x}.` },
      ],
      respuesta: [junto('b = '), dF(`${b}`)],
    };
  }
  // «Ahora tú» de la idea 3. Tipos: centro en triángulos, centro en cuadrados, cuál es la regla, la regla que solo cumple en
  // la 1.ª y una punta que falta (examen).
  function opsDist(C, extra = []) {
    return ops(C.val, C.reglas.filter(x => x !== C.t).map(x => ({ id: x, valor: REG[x](C.falta), error: 'GE-RCF7',
      siFuera: `Esa sale de ${x}, que no cumple en todas las tarjetas completas.` })).concat(extra), x => `${x}`);
  }
  function casoTri3(r) {
    const C = cartasAzar(r, POOL_TRI, 3, 3);
    return { pregunta: `Las tarjetas del dibujo siguen una misma regla para el centro. La última tiene ${C.falta.join(', ')} en las puntas. ¿Qué número va a su centro?`,
      datos: [D_ABC, ...candidatas(C.reglas)],
      dibujo: tarjetasFig('tri', C.cartas, C.falta, altCartas('tri', C.cartas, C.falta)),
      opciones: opsDist(C, [{ id: 'suma', valor: C.falta.reduce((a, b) => a + b, 0), error: 'GE-RCF7', siFuera: 'Esa suma las puntas sin probar la regla en las tarjetas completas.' }]),
      solucion: { texto: `${C.t} es la única que cumple en las tres completas.`, ecuacion: junto([`${conNum(C.t, C.falta)} = `, dF(`${C.val}`)]) } };
  }
  function casoCua3(r) {
    const C = cartasAzar(r, POOL_CUA, 3, 4);
    return { pregunta: `Las tarjetas cuadradas del dibujo siguen una misma regla para el centro. La última tiene ${C.falta.join(', ')} en las esquinas. ¿Qué número va a su centro?`,
      datos: [D_ABCD, ...candidatas(C.reglas)],
      dibujo: tarjetasFig('cua', C.cartas, C.falta, altCartas('cua', C.cartas, C.falta)),
      opciones: opsDist(C, [{ id: 'suma', valor: C.falta.reduce((a, b) => a + b, 0), error: 'GE-RCF7', siFuera: 'Esa suma las esquinas sin probar la regla en las tarjetas completas.' }]),
      solucion: { texto: `${C.t} es la única que cumple en las tres completas.`, ecuacion: junto([`${conNum(C.t, C.falta)} = `, dF(`${C.val}`)]) } };
  }
  function casoCual3(r) {
    const C = cartasAzar(r, POOL_TRI, 4, 3);
    return { pregunta: `Las tarjetas del dibujo siguen una misma regla para el centro: la 1.ª tiene ${C.cartas[0].slice(0, 3).join(', ')} y ${C.cartas[0][3]} al centro. ¿Qué regla da el número del centro?`,
      datos: [D_ABC],
      dibujo: tarjetasFig('tri', C.cartas, null, altCartas('tri', C.cartas, null)),
      opciones: [{ id: 'c', texto: C.t, correcta: true }].concat(C.reglas.filter(x => x !== C.t).map(x => { const i = C.cartas.findIndex(c => !cumple(x, c)); return { id: x, texto: x, error: 'GE-RCF7', siFuera: `${x} no cumple en la ${ORD(i + 1)} tarjeta.` }; })),
      solucion: { texto: `${C.t} cumple en las tres:`, ecuacion: junto(C.cartas.map(c => `${conNum(C.t, c)} = ${c[3]}`).reduce((l, x, i) => (i ? l.concat([Y, x]) : [x]), [])) } };
  }
  function casoPrimera3(r) {
    // La regla tentadora cumple en la 1.ª tarjeta y falla en las otras.
    for (let i = 0; i < 400; i++) {
      const C = cartasAzar(r, POOL_TRI, 4, 3), tienta = C.reglas.find(x => x !== C.t && cumple(x, C.cartas[0]));
      if (!tienta) continue;
      return { pregunta: `En las tarjetas del dibujo, el centro sale de las puntas con una misma regla. La última tiene ${C.falta.join(', ')} en las puntas. ¿Cuál es su centro?`,
        datos: [D_ABC, ...candidatas(C.reglas)],
        dibujo: tarjetasFig('tri', C.cartas, C.falta, altCartas('tri', C.cartas, C.falta)),
        opciones: opsDist(C).map(o => (o.id === tienta ? Object.assign({}, o, { siFuera: `Esa sale de ${tienta}, que cumple en la 1.ª tarjeta pero falla en otra. Una regla se prueba en todas.` }) : o)),
        solucion: { texto: `${tienta} cumple solo en la 1.ª; ${C.t}, en las tres.`, ecuacion: junto([`${conNum(C.t, C.falta)} = `, dF(`${C.val}`)]) } };
    }
    return null;
  }
  function casoPunta3(r) {
    const cartas = [0, 1].map(() => { const q = [r.ent(2, 6), r.ent(2, 6), r.ent(1, 5)]; return q.concat([REG['a · b − c'](q)]); });
    const falta = [r.ent(2, 6), r.ent(3, 9), r.ent(1, 5)], x = REG['a · b − c'](falta), b = falta[1];
    if (cartas.some(c => c[3] <= 0) || x <= 0 || cartas.every(c => cumple('a + b + c', c))) return null;
    return { pregunta: `En las tarjetas del dibujo, el centro sale de las puntas con una misma regla. En la última, a = ${falta[0]}, c = ${falta[2]} y el centro es ${x}. ¿Cuánto vale b?`,
      datos: [D_ABC, ...candidatas(['a + b + c', 'a · b − c'])],
      dibujo: tarjetasFig('tri', cartas, [falta[0], null, falta[2]], `Tres tarjetas; en la última falta la punta derecha y el centro es ${x}.`, { centroFalta: x }),
      opciones: ops(b, [
        { id: 'suma', valor: x - falta[0] - falta[2], error: 'GE-RCF7', siFuera: 'Esa sale de a + b + c, que no cumple en las completas.' },
        { id: 'resta', valor: (x - falta[2]) / falta[0], error: 'GE-RCF8', siFuera: 'Esa resta c en vez de sumarlo al despejar: a · b = centro + c.' },
        { id: 'sindiv', valor: x + falta[2], error: 'GE-RCF8', siFuera: `Esa olvida dividir entre a = ${falta[0]}.` },
        { id: 'centro', valor: x, error: 'GE-RCF8', siFuera: 'Esa copia el centro.' },
      ].filter(d => Number.isInteger(d.valor)), x2 => `${x2}`),
      solucion: { texto: 'a · b − c cumple en las completas; se despeja b:', ecuacion: junto([`${falta[0]} · b − ${falta[2]} = ${x}`, FL, `b = ${x + falta[2]} ÷ ${falta[0]} = `, dF(`${b}`)]) } };
  }

  // ======================= En el mundo: la regla de Titius y Neptuno (idea 3) =======================
  // Encyclopaedia Britannica, «Bode's law»: 0, 3, 6, 12, 24…, más 4, entre 10, en unidades astronómicas. Neptuno: 30,1
  // contra 38,8.
  const MUNDO_DIS = {
    hecho: 'Una regla de los planetas que falló con Neptuno',
    parrafos: [
      'En 1766, el astrónomo alemán Johann Titius propuso una regla para las distancias de los planetas al Sol: tomar 0, 3, 6, 12, 24, 48…, donde después del 3 cada número es el doble del anterior, sumarles 4 y dividir entre 10. La distancia se mide en unidades astronómicas, la que hay de la Tierra al Sol.',
      ['Desde el Sol, a cada planeta le toca un número: Mercurio 0, Venus 3, la Tierra 6, Marte 12, Júpiter 48 y Saturno 96, y la regla acertaba. En 1781, Urano apareció cerca de donde decía el 192. A Neptuno, hallado en 1846, le tocaba el 384:',
        { linea: junto('(384 + 4) ÷ 10 = 38,8') },
        'La regla pedía 38,8 unidades astronómicas, y Neptuno está a unas 30,1.'],
    ],
    pregunta: {
      texto: '¿Qué enseña el caso de Neptuno sobre esa regla?',
      opciones: [
        { id: 'c', texto: 'Que cumplir en muchos casos no prueba una regla', correcta: true },
        { id: 'medida', texto: 'Que Neptuno está mal medido', error: 'GE-RCF7', siFuera: 'La distancia de Neptuno se ha medido muchas veces. Cuando un caso no cumple, la que falla es la regla.' },
        { id: 'mayoria', texto: 'Que basta con que cumpla en la mayoría', error: 'GE-RCF7', siFuera: 'Una regla que falla en un caso no sirve para predecir el siguiente: no se sabe cuándo vuelve a fallar.' },
        { id: 'nunca', texto: 'Que las reglas con números nunca sirven', error: 'GE-RCF7', siFuera: 'Muchas reglas cumplen en todos los casos. Esta no, y un caso en contra bastó para saberlo.' },
      ],
      porque: 'Una regla se acepta si cumple en todos los casos; un solo contraejemplo basta para descartarla.',
    },
    fuente: 'Encyclopaedia Britannica, «Bode\'s law».',
  };

  const ideaDis = {
    id: 'distribucion',
    titulo: 'Una regla para todas',
    pregunta: '¿Cómo sé que encontré la regla y no una casualidad?',
    temas: ['Distribución de figuras'],
    pieza: GR,
    aprendizaje: 'En una distribución, la regla se prueba en todas las figuras completas; la que cumple en todas se usa en la que falta.',
    actividad: 'Probar reglas en tres tarjetas y ver en cuáles cumplen.',
    lee: {
      tarjetas: [
        { titulo: 'Tarjetas en un tablero', texto: 'En un concurso del colegio, cada tarjeta triangular lleva un número en cada punta y uno al centro. El del centro sale de las puntas con una regla, la misma en todas las tarjetas.',
          pieza: GR, dibujo: tarjetasFig('tri', CARTAS_J.slice(0, 2), null, 'Dos tarjetas triangulares: 2, 3 y 4 en las puntas y 10 al centro; 5, 1 y 3 en las puntas y 8 al centro.') },
        { titulo: 'Las puntas', texto: 'A la punta izquierda le decimos a; a la derecha, b, y a la de arriba, c. Una regla es una cuenta con a, b y c, como a + b + c.' },
        { titulo: 'Probar una regla', texto: 'Una regla cumple en una tarjeta si su cuenta da el número del centro. Hay reglas que cumplen en una tarjeta y fallan en otra.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la regla y mira debajo de cada tarjeta si cumple o qué número daría.' },
      ],
    },
    ejemplos: EJ3,
    juega: {
      pieza: GR,
      consigna: 'Tres tarjetas completas del concurso: prueba reglas candidatas en todas a la vez.',
      mision: { texto: 'Elige la regla que cumple en las tres tarjetas.', logrado: v => v.R === 'a · b + c',
        bien: 'Listo: esa regla da el centro de las tres; las otras fallan en alguna.' },
      voz: 'Cambia la regla y mira cada tarjeta.',
      leyenda: [
        { s: 'a, b, c', t: 'las puntas: izquierda, derecha y arriba' },
        { s: 'cumple', t: 'en turquesa: la regla da el centro' },
      ],
      controles: [{ id: 'R', etiqueta: 'regla', opciones: REGLAS_J.map(t => ({ valor: t, texto: t })) }],
      dibujo: v => ({ datos: juegoDist(v.R), estado: {} }),
      lectura: v => [`regla: ${v.R}`, SEP, dI(`cumple en ${CARTAS_J.filter(c => cumple(v.R, c)).length} de 3`)],
      minimo: 3,
    },
    predice: {
      pregunta: PRED3,
      datos: [D_ABC, ...candidatas(['a · b − c', 'a + b − 1', 'c + 2', 'a + b + c'])],
      voz: 'En el juego, una regla cumplía en la 1.ª y fallaba después.',
      opciones: [
        { id: 'c', texto: '11', correcta: true },
        { id: 'primera', texto: '7', error: 'GE-RCF7', siFuera: 'Esa sale de a + b − 1, que cumple en la 1.ª tarjeta pero falla en la 2.ª y en la 3.ª.' },
        { id: 'c2', texto: '6', error: 'GE-RCF7', siFuera: 'Esa sale de c + 2, que cumple en la 1.ª tarjeta pero falla en la 2.ª.' },
        { id: 'suma', texto: '12', error: 'GE-RCF7', siFuera: 'Esa sale de a + b + c, que no cumple ni en la 1.ª tarjeta.' },
      ],
      dibujo: tarjetasFig('tri', CARTAS_P, FALTA_P, altCartas('tri', CARTAS_P, FALTA_P)),
      revelar: tarjetasFig('tri', CARTAS_P, FALTA_P, 'Las mismas tarjetas; la cuarta lleva 11 al centro.', { centroFalta: 11 }),
      coincide: 'Coincide: a · b − c es la única que cumple en las tres, y en la cuarta da 11.',
      noCoincide: 'Revisemos: varias reglas cumplen en la 1.ª tarjeta, pero solo a · b − c cumple en las tres. En la cuarta da 11.',
    },
    mira: {
      haz: ['Prueba las reglas en la 2.ª', 'Prueba a · b − c en la 3.ª', 'Aplícala en la cuarta'],
      pieza: GR,
      datos: { escena: 'tarjetas', alt: 'Las cuatro tarjetas de la predicción; al centro de la cuarta aparece el resultado.',
        figs: CARTAS_P.map(c => ({ forma: 'tri', esquinas: c.slice(0, 3).map(String), centro: String(c[3]) })).concat([{ forma: 'tri', esquinas: FALTA_P.map(String), centro: { t: '11', papel: 'seguro', desde: 3 } }]),
        nota: [{ t: 'a + b − 1 y c + 2 fallan en la 2.ª', papel: 'tenue', desde: 1 }, { t: 'a · b − c cumple en las tres', papel: 'factor', desde: 2 }], notas: 2 },
      voz: 'Una regla se prueba en todas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En la 1.ª tarjeta cumplen tres reglas: a · b − c, a + b − 1 y c + 2.', ecuacion: junto(['2 · 4 − 3 = 5', Y, '2 + 4 − 1 = 5', Y, '3 + 2 = 5']) },
        { estado: { corte: 1 }, texto: 'En la 2.ª, a + b − 1 da 7 y c + 2 da 8, pero el centro es 9: las dos se descartan.', ecuacion: junto(['3 · 5 − 6 = 9']) },
        { estado: { corte: 2 }, texto: 'a · b − c cumple también en la 3.ª:', ecuacion: junto('4 · 2 − 1 = 7') },
        { estado: { corte: 3 }, texto: 'En la cuarta:', ecuacion: junto('5 · 3 − 4 = 11') },
      ],
    },
    regla: {
      texto: 'En una distribución, todas las figuras siguen la misma regla. Que una regla cumpla en una figura no basta: se prueba en todas las completas, y la que cumple en todas se usa en la que falta. Si dos reglas cumplen en todas y dan distinto, la respuesta no se puede decidir.',
      ecuacion: junto(['centro = regla(a, b, c)', '   en todas']),
      condicion: 'La regla usa cada número en el mismo lugar en todas las figuras.',
      voz: 'Se prueba en todas, no en una.',
    },
    mundo: MUNDO_DIS,
    resuelve: { pieza: GR, generar: resuelveDist },
    ahoraTu: {
      pieza: GR,
      voz: 'Prueba cada regla en todas las tarjetas.',
      generar(s) { return conCuatro([casoTri3, casoCua3, casoCual3, casoPrimera3, casoPunta3][s % 5], azar(s + 7), firmasDe(EJ3, [PRED3])); },
    },
  };

  // ======================= Idea 4: contar por parejas (segmentos y triángulos) =======================
  const par = k => k * (k - 1) / 2;   // parejas que se forman con k cosas
  const D_SEG = ['Segmentos entre p puntos de una recta: ', junto([dO('p'), ' · (', dO('p'), ' − 1) ÷ 2'])];
  const D_TRI = ['Triángulos de un abanico con transversales paralelas: ', junto([dI('t'), ' · ', dO('r'), ' · (', dO('r'), ' − 1) ÷ 2'])];
  const LETRAS_P = 'ABCDEFGHIJ'.split('');
  const parFig = (p, alt, o = {}) => fig(Object.assign({ escena: 'paraderos', p, nombres: LETRAS_P.slice(0, p), alt }, o));
  const abFig = (r, t, alt, o = {}) => fig(Object.assign({ escena: 'abanico', r, t, alt }, o));
  const suma1 = k => Array.from({ length: k }, (_, i) => k - i).join(' + ');

  // 6; 15; 3; 9; 45 | 30; 8; 6; 28; 12 | E 36; C 30; A 12; D 132; B 16.
  const EJ4 = [];
  EJ4.push({ nivel: 1, titulo: 'Cuatro paraderos',
    figura: parFig(4, 'Una avenida con 4 paraderos en fila: A, B, C y D.'),
    enunciado: 'Una avenida tiene 4 paraderos en fila: A, B, C y D. ¿Cuántos tramos distintos se pueden recorrer, de un paradero a otro?',
    datos: [D_SEG],
    solucion: [{ texto: 'Cada tramo es una pareja de paraderos. Desde A salen 3; desde B, 2 nuevos; desde C, 1:', ecuacion: junto('3 + 2 + 1 = 6') },
      { texto: 'Con la fórmula:', ecuacion: junto(['4 · 3 ÷ 2 = ', dF('6')]) }],
    respuesta: [dF('6 tramos')] });
  EJ4.push({ nivel: 1, titulo: 'Seis puntos en una recta',
    enunciado: 'En una recta se marcan 6 puntos. ¿Cuántos segmentos tienen sus extremos en dos de esos puntos?',
    datos: [D_SEG],
    solucion: [{ texto: 'Cada segmento es una pareja de puntos:', ecuacion: junto(['6 · 5 ÷ 2 = ', dF('15')]) }],
    respuesta: [dF('15 segmentos')] });
  EJ4.push({ nivel: 1, titulo: 'Un abanico de tres rayos',
    figura: abFig(3, 1, 'Un abanico de 3 rayos que salen de un vértice, cortados por una base.', { numeros: true }),
    enunciado: 'De un vértice salen 3 rayos, y una base los corta a los tres. ¿Cuántos triángulos hay?',
    datos: [D_TRI],
    solucion: [{ texto: 'Cada triángulo tiene la punta en el vértice y dos rayos por lados: es una pareja de rayos. Las parejas son 1 y 2, 1 y 3, 2 y 3:', ecuacion: junto(['1 · 3 · 2 ÷ 2 = ', dF('3')]) }],
    respuesta: [dF('3 triángulos')] });
  EJ4.push({ nivel: 1, titulo: 'Tres rayos y tres cortes',
    figura: abFig(3, 3, 'Un abanico de 3 rayos cortados por 3 transversales paralelas.'),
    enunciado: 'Un abanico de 3 rayos está cortado por 3 transversales paralelas, cada una de lado a lado. ¿Cuántos triángulos hay?',
    datos: [D_TRI],
    solucion: [{ texto: 'Con cada transversal, las 3 parejas de rayos forman 3 triángulos. Son 3 transversales:', ecuacion: junto(['3 · 3 · 2 ÷ 2 = ', dF('9')]) }],
    respuesta: [dF('9 triángulos')] });
  EJ4.push({ nivel: 1, titulo: 'Un campeonato',
    enunciado: 'En un campeonato de vóley juegan 10 colegios, y cada uno juega una vez contra cada otro. ¿Cuántos partidos hay?',
    datos: [D_SEG],
    solucion: [{ texto: 'Cada partido es una pareja de colegios, como un segmento entre dos puntos:', ecuacion: junto(['10 · 9 ÷ 2 = ', dF('45')]) }],
    respuesta: [dF('45 partidos')] });

  EJ4.push({ nivel: 2, titulo: 'Seis rayos y dos cortes',
    figura: abFig(6, 2, 'Un abanico de 6 rayos cortados por 2 transversales paralelas.'),
    enunciado: 'Un abanico de 6 rayos está cortado por 2 transversales paralelas. ¿Cuántos triángulos hay?',
    datos: [D_TRI],
    solucion: [{ texto: 'Con una transversal hay tantos triángulos como parejas de rayos:', ecuacion: junto('6 · 5 ÷ 2 = 15') },
      { texto: 'Con dos transversales, el doble:', ecuacion: junto(['2 · 15 = ', dF('30')]) }],
    respuesta: [dF('30 triángulos')] });
  EJ4.push({ nivel: 2, titulo: 'Los paraderos desde los tramos',
    enunciado: 'Entre los paraderos de una avenida, todos en fila, hay 28 tramos distintos de un paradero a otro. ¿Cuántos paraderos hay?',
    datos: [D_SEG],
    solucion: [{ texto: 'Se busca p con p · (p − 1) ÷ 2 = 28, es decir, p · (p − 1) = 56. Dos números seguidos que multiplicados dan 56:', ecuacion: junto(['8 · 7 = 56', FL, 'p = ', dF('8')]) }],
    respuesta: [dF('8 paraderos')] });
  EJ4.push({ nivel: 2, titulo: 'Un triángulo partido',
    figura: abFig(4, 1, 'Un triángulo con dos segmentos que salen de su vértice de arriba hasta la base: cuatro rayos desde el vértice.'),
    enunciado: 'Desde el vértice de arriba de un triángulo se trazan dos segmentos hasta la base. ¿Cuántos triángulos hay en la figura?',
    datos: [D_TRI],
    solucion: [{ texto: 'Del vértice salen 4 rayos: los dos lados y los dos segmentos. La base es la única transversal:', ecuacion: junto(['1 · 4 · 3 ÷ 2 = ', dF('6')]) }],
    respuesta: [dF('6 triángulos')] });
  EJ4.push({ nivel: 2, titulo: 'Saludos',
    enunciado: 'En una reunión, 8 amigos se saludan dándose la mano, cada uno una vez con cada otro. ¿Cuántos apretones de manos hay?',
    datos: [D_SEG],
    solucion: [{ texto: 'Cada apretón es una pareja de amigos:', ecuacion: junto(['8 · 7 ÷ 2 = ', dF('28')]) },
      { texto: 'Si se contara 8 · 7 = 56, cada apretón saldría dos veces: una por cada mano.' }],
    respuesta: [dF('28 apretones')] });
  EJ4.push({ nivel: 2, titulo: 'Un tijeral con dos vigas',
    figura: abFig(4, 2, 'El tijeral de un techo: 4 maderos salen del vértice de arriba y 2 vigas los cortan.', { objeto: 'tijeral' }),
    enunciado: 'El tijeral de un techo tiene 4 maderos que salen del mismo vértice y 2 vigas paralelas que los cortan a todos. ¿Cuántos triángulos se ven?',
    datos: [D_TRI],
    solucion: [{ texto: 'Con cada viga, cada pareja de maderos forma un triángulo:', ecuacion: junto(['2 · 4 · 3 ÷ 2 = ', dF('12')]) }],
    respuesta: [dF('12 triángulos')] });

  // Nivel 3 (letras de la correcta: E, C, A, D, B).
  EJ4.push({ nivel: 3, titulo: 'Nueve puntos',
    enunciado: 'En una recta se marcan 9 puntos. ¿Cuántos segmentos tienen sus extremos en dos de esos puntos?',
    alternativas: alternativas('36', ['72', '9', '8', '45'], 'E'),
    datos: [D_SEG],
    solucion: [{ texto: 'Cada segmento es una pareja de puntos:', ecuacion: junto(['9 · 8 ÷ 2 = ', dF('36')]) },
      { texto: '72 cuenta cada segmento dos veces; 9 cuenta los puntos; 8, solo los segmentos chicos; 45 usa 10 puntos.' }],
    respuesta: [{ negrita: 'E' }, ', ', dF('36')] });
  EJ4.push({ nivel: 3, titulo: 'Cinco rayos, tres cortes',
    figura: abFig(5, 3, 'Un abanico de 5 rayos cortados por 3 transversales paralelas.'),
    enunciado: 'Un abanico de 5 rayos está cortado por 3 transversales paralelas. ¿Cuántos triángulos hay?',
    alternativas: alternativas('30', ['10', '15', '60', '12'], 'C'),
    datos: [D_TRI],
    solucion: [{ texto: 'Cada transversal forma un triángulo con cada pareja de rayos:', ecuacion: junto(['3 · 5 · 4 ÷ 2 = ', dF('30')]) },
      { texto: '10 cuenta una sola transversal; 15 multiplica rayos por transversales; 60 cuenta cada pareja dos veces; 12 cuenta solo los chicos.' }],
    respuesta: [{ negrita: 'C' }, ', ', dF('30')] });
  EJ4.push({ nivel: 3, titulo: 'Un triángulo con una paralela',
    figura: abFig(4, 2, 'Un triángulo con dos segmentos desde su vértice de arriba hasta la base, y un segmento paralelo a la base que corta a los cuatro rayos.'),
    enunciado: 'Desde el vértice de arriba de un triángulo salen dos segmentos hasta la base, y una paralela a la base corta a los dos lados y a los dos segmentos. ¿Cuántos triángulos hay?',
    alternativas: alternativas('12', ['6', '24', '3', '18'], 'A'),
    datos: [D_TRI],
    solucion: [{ texto: 'Del vértice salen 4 rayos, y hay 2 transversales: la base y la paralela.', ecuacion: junto(['2 · 4 · 3 ÷ 2 = ', dF('12')]) },
      { texto: '6 olvida la paralela; 24 cuenta cada pareja dos veces; 3 cuenta solo los chicos de abajo; 18 cuenta una transversal de más.' }],
    respuesta: [{ negrita: 'A' }, ', ', dF('12')] });
  EJ4.push({ nivel: 3, titulo: 'Ida y vuelta',
    enunciado: 'En un torneo juegan 12 equipos, y cada uno juega dos veces contra cada otro: una de local y otra de visitante. ¿Cuántos partidos hay?',
    alternativas: alternativas('132', ['66', '144', '12', '24'], 'D'),
    datos: [D_SEG],
    solucion: [{ texto: 'Las parejas de equipos son 12 · 11 ÷ 2 = 66, y cada pareja juega dos partidos:', ecuacion: junto(['2 · 66 = ', dF('132')]) },
      { texto: 'Aquí el orden sí importa, local y visitante, y por eso no se divide entre 2. 66 cuenta solo la ida; 144 hace jugar a cada equipo contra sí mismo; 12 y 24 cuentan equipos, no partidos.' }],
    respuesta: [{ negrita: 'D' }, ', ', dF('132')] });
  EJ4.push({ nivel: 3, titulo: 'Dos avenidas',
    enunciado: 'Dos avenidas paralelas tienen paraderos en fila: una tiene 4 y la otra, 5. ¿Cuántos tramos hay entre dos paraderos de una misma avenida?',
    alternativas: alternativas('16', ['36', '9', '20', '10'], 'B'),
    datos: [D_SEG],
    solucion: [{ texto: 'Cada avenida, por separado:', ecuacion: junto(['4 · 3 ÷ 2 = 6', Y, '5 · 4 ÷ 2 = 10']) },
      { texto: 'Se suman:', ecuacion: junto(['6 + 10 = ', dF('16')]) },
      { texto: '36 junta los 9 paraderos como si fueran una sola avenida; 9 cuenta paraderos; 20 une paraderos de avenidas distintas; 10 mira una sola avenida.' }],
    respuesta: [{ negrita: 'B' }, ', ', dF('16')] });

  // ---------- Predice de la idea 4 ----------
  const PRED4 = 'El tijeral de un techo tiene 6 maderos que salen del mismo vértice y una sola viga que los corta a todos. ¿Cuántos triángulos se ven en total?';

  // «Así se resuelve» (tres tipos): segmentos entre puntos, triángulos de un abanico y los puntos desde los segmentos.
  function resuelvePar(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      // Un triángulo partido desde su vértice (con una paralela a la base, a veces): triángulos, no segmentos.
      const tt = 2, k = r.ent(3, 5), rr = k + 2, tot = tt * par(rr), kt = String(k);
      return {
        enunciado: `Desde el vértice de arriba de un triángulo se trazan ${kt} segmentos hasta la base${tt === 2 ? ', y una paralela a la base corta a los dos lados y a los segmentos' : ''}. ¿Cuántos triángulos hay en la figura?`,
        datos: [D_TRI],
        dibujo: abFig(rr, tt, `Un triángulo con ${kt} segmentos desde su vértice de arriba hasta la base${tt === 2 ? ' y una paralela a la base' : ''}.`),
        pasos: [
          { tipo: 'pide', texto: 'Piden todos los triángulos de la figura, los chicos y los que juntan varios.' },
          { tipo: 'datos', texto: `Del vértice salen ${rr} rayos: los 2 lados y los ${k} segmentos. ${tt === 1 ? 'La base es la única transversal.' : 'Hay 2 transversales paralelas: la base y la otra.'}` },
          { tipo: 'regla', texto: 'Cada triángulo tiene la punta en el vértice y dos rayos por lados: es una pareja de rayos con una transversal.', ecuacion: junto([dI('t'), ' · ', dO('r'), ' · (', dO('r'), ' − 1) ÷ 2']) },
          { tipo: 'cuentas', texto: 'Las parejas de rayos y, después, por las transversales:', ecuacion: junto([`${rr} · ${rr - 1} ÷ 2 = ${par(rr)}`, FL, `${tt} · ${par(rr)} = `, dF(`${tot}`)]) },
          { tipo: 'sentido', texto: `Los chicos, entre rayos vecinos, son ${tt * (rr - 1)}; los demás juntan varios: por eso salen más.` },
        ],
        respuesta: [dF(`${tot} triángulos`)],
      };
    }
    if (t === 1) {
      const rr = r.ent(3, 7), tt = r.ent(2, 4);
      return {
        enunciado: `Un abanico de papel tiene ${rr} varillas que salen del mismo clavo, y ${tt} cintas paralelas lo cruzan de lado a lado. ¿Cuántos triángulos forman las varillas con las cintas?`,
        datos: [D_TRI],
        dibujo: abFig(rr, tt, `Un abanico de ${rr} varillas con ${tt} cintas que lo cruzan.`),
        pasos: [
          { tipo: 'pide', texto: 'Piden cuántos triángulos hay.' },
          { tipo: 'datos', texto: `Hay ${rr} varillas, que son los rayos, y ${tt} cintas, que son las transversales.` },
          { tipo: 'regla', texto: 'Cada transversal forma un triángulo con cada pareja de rayos.', ecuacion: junto([dI('t'), ' · ', dO('r'), ' · (', dO('r'), ' − 1) ÷ 2']) },
          { tipo: 'cuentas', texto: 'Las parejas de varillas y, después, por las cintas:', ecuacion: junto([`${rr} · ${rr - 1} ÷ 2 = ${par(rr)}`, FL, `${tt} · ${par(rr)} = `, dF(`${tt * par(rr)}`)]) },
          { tipo: 'sentido', texto: `Con una sola cinta habría ${par(rr)}; cada cinta repite el abanico.` },
        ],
        respuesta: [dF(`${tt * par(rr)} triángulos`)],
      };
    }
    const p = r.ent(6, 15), S = par(p);
    return {
      enunciado: `En un campeonato, cada equipo juega una vez contra cada otro, y en total se juegan ${S} partidos. ¿Cuántos equipos participan?`,
      datos: [D_SEG],
      dibujo: null,
      pasos: [
        { tipo: 'pide', texto: 'Piden el número de equipos p.' },
        { tipo: 'datos', texto: `Se juegan ${S} partidos; cada uno es una pareja de equipos.` },
        { tipo: 'regla', texto: 'Las parejas que se forman con p equipos:', ecuacion: junto([dO('p'), ' · (', dO('p'), ' − 1) ÷ 2']) },
        { tipo: 'cuentas', texto: `p · (p − 1) tiene que dar ${2 * S}: dos números seguidos que multiplicados dan eso.`, ecuacion: junto([`${p} · ${p - 1} = ${2 * S}`, FL, 'p = ', dF(`${p}`)]) },
        { tipo: 'sentido', texto: `Se comprueba: ${p} · ${p - 1} ÷ 2 = ${S}.` },
      ],
      respuesta: [dF(`${p} equipos`)],
    };
  }
  // «Ahora tú» de la idea 4. Tipos: puntos en una recta, abanico, apretones de manos, puntos desde los segmentos y
  // tijeral con varias vigas (examen).
  const ERR_PAR = (k, mult = 1) => [
    { id: 'doble', valor: mult * k * (k - 1), error: 'GE-RCF10', siFuera: 'Esa cuenta cada pareja dos veces: A con B y B con A son la misma.' },
    { id: 'chicos', valor: mult * (k - 1), error: 'GE-RCF9', siFuera: 'Esa cuenta solo las figuras chicas, entre vecinos. También cuentan las que juntan varias.' },
    { id: 'cuadrado', valor: mult * k * k / 2, error: 'GE-RCF10', siFuera: `Esa usa ${k} · ${k} en vez de ${k} · ${k - 1}: nadie forma pareja consigo mismo.` },
  ];
  function casoSeg4(r) {
    const p = r.ent(5, 14);
    return { pregunta: `En una recta se marcan ${p} puntos. ¿Cuántos segmentos tienen sus extremos en dos de esos puntos?`,
      datos: [D_SEG],
      opciones: ops(par(p), ERR_PAR(p).concat([{ id: 'puntos', valor: p, error: 'GE-RCF9', siFuera: 'Esa cuenta los puntos, no los segmentos.' }]), x => `${x}`),
      solucion: { texto: 'Cada segmento es una pareja de puntos.', ecuacion: junto([`${p} · ${p - 1} ÷ 2 = `, dF(`${par(p)}`)]) } };
  }
  function casoAban4(r) {
    const rr = r.ent(3, 8), tt = r.ent(1, 4);
    return { pregunta: `Un abanico de ${rr} rayos está cortado por ${pl(tt, 'transversal', 'transversales paralelas')}. ¿Cuántos triángulos hay?`,
      datos: [D_TRI],
      dibujo: abFig(rr, tt, `Un abanico de ${rr} rayos cortados por ${pl(tt, 'transversal', 'transversales')}.`),
      opciones: ops(tt * par(rr), ERR_PAR(rr, tt).concat([{ id: 'una', valor: par(rr), error: 'GE-RCF9', siFuera: 'Esa cuenta los triángulos de una sola transversal.' }]), x => `${x}`),
      solucion: { texto: 'Cada transversal forma un triángulo con cada pareja de rayos.', ecuacion: junto([`${tt} · ${rr} · ${rr - 1} ÷ 2 = `, dF(`${tt * par(rr)}`)]) } };
  }
  function casoTri4(r) {
    const tt = 1, k = r.de([3, 5]), rr = k + 2, tot = tt * par(rr), kt = String(k);
    return { pregunta: `Desde el vértice de arriba de un triángulo se trazan ${kt} segmentos hasta la base${tt === 2 ? ', y una paralela a la base corta a los dos lados y a los segmentos' : ''}. ¿Cuántos triángulos hay en la figura?`,
      datos: [D_TRI],
      dibujo: abFig(rr, tt, `Un triángulo con ${kt} segmentos desde su vértice de arriba hasta la base${tt === 2 ? ' y una paralela a la base' : ''}.`),
      opciones: ops(tot, [
        { id: 'chicos', valor: tt * (rr - 1), error: 'GE-RCF9', siFuera: 'Esa cuenta solo los chicos, entre rayos vecinos. También cuentan los que juntan varios.' },
        { id: 'lados', valor: tt * par(k), error: 'GE-RCF9', siFuera: 'Esa olvida que los dos lados del triángulo también son rayos que salen del vértice.' },
        { id: 'una', valor: par(rr), error: 'GE-RCF9', siFuera: 'Esa cuenta los triángulos de una sola transversal; la paralela repite el abanico.' },
        { id: 'doble', valor: 2 * tot, error: 'GE-RCF10', siFuera: 'Esa cuenta cada pareja de rayos dos veces.' },
      ], x => `${x}`),
      solucion: { texto: `Del vértice salen ${rr} rayos, con los dos lados; ${tt === 1 ? 'la base es la transversal' : 'la base y la paralela son las transversales'}.`, ecuacion: junto([`${tt} · ${rr} · ${rr - 1} ÷ 2 = `, dF(`${tot}`)]) } };
  }
  function casoInv4(r) {
    const p = r.ent(5, 16), S = par(p);
    return { pregunta: `Entre los puntos marcados en una recta se pueden trazar ${S} segmentos distintos. ¿Cuántos puntos hay?`,
      datos: [D_SEG],
      opciones: ops(p, [
        { id: 'mas', valor: p + 1, error: 'GE-RCF10', siFuera: `Esa cuenta un punto de más: con ${p + 1} puntos habría ${par(p + 1)} segmentos.` },
        { id: 'raiz', valor: Math.round(Math.sqrt(S)), error: 'GE-RCF10', siFuera: `Esa busca un número que, multiplicado por sí mismo, dé unos ${S} segmentos. La cuenta es p · (p − 1) ÷ 2.` },
        { id: 'mitad', valor: S / 2, error: 'GE-RCF10', siFuera: 'Esa divide los segmentos entre 2, pero la fórmula no se deshace así.' },
        { id: 'doble', valor: 2 * S, error: 'GE-RCF10', siFuera: 'Esa multiplica por 2 y se detiene; falta buscar dos números seguidos con ese producto.' },
      ].filter(d => Number.isInteger(d.valor)), x => `${x}`),
      solucion: { texto: `p · (p − 1) = ${2 * S}, y dos números seguidos con ese producto son ${p} y ${p - 1}.`, ecuacion: junto([`${p} · ${p - 1} ÷ 2 = ${S}`, FL, 'p = ', dF(`${p}`)]) } };
  }
  function casoTij4(r) {
    const rr = r.ent(4, 7), tt = r.ent(2, 3);
    return { pregunta: `El tijeral de un techo tiene ${rr} maderos que salen del mismo vértice y ${tt} vigas paralelas que los cortan a todos. ¿Cuántos triángulos se ven?`,
      datos: [D_TRI],
      dibujo: abFig(rr, tt, `El tijeral de un techo: ${rr} maderos desde el vértice y ${tt} vigas.`, { objeto: 'tijeral' }),
      opciones: ops(tt * par(rr), [
        { id: 'una', valor: par(rr), error: 'GE-RCF9', siFuera: 'Esa cuenta los triángulos de una sola viga.' },
        { id: 'chicos', valor: tt * (rr - 1), error: 'GE-RCF9', siFuera: 'Esa cuenta solo los chicos. También cuentan los que juntan varios.' },
        { id: 'doble', valor: tt * rr * (rr - 1), error: 'GE-RCF10', siFuera: 'Esa cuenta cada pareja de maderos dos veces.' },
        { id: 'mult', valor: rr * tt, error: 'GE-RCF9', siFuera: 'Esa multiplica maderos por vigas: no cuenta parejas.' },
      ], x => `${x}`),
      solucion: { texto: 'Cada viga forma un triángulo con cada pareja de maderos.', ecuacion: junto([`${tt} · ${rr} · ${rr - 1} ÷ 2 = `, dF(`${tt * par(rr)}`)]) } };
  }

  // ======================= En el mundo: la primera central telefónica (idea 4) =======================
  // IEEE, hito «First Telephone Exchange, 1878» (New Haven, Connecticut): 21 abonados al abrir.
  const MUNDO_PAR = {
    hecho: 'La primera central telefónica tenía 21 abonados',
    parrafos: [
      'En enero de 1878 abrió en New Haven, Estados Unidos, la primera central telefónica comercial, con 21 abonados. Antes, para hablar por teléfono hacía falta un cable propio entre las dos casas.',
      ['Unir con cables propios a cada pareja de esos 21 abonados habría pedido muchísimo cable:',
        { linea: junto('21 · 20 ÷ 2 = 210') },
        'En la central, en cambio, cada abonado llegaba con un solo cable, y una operadora conectaba a cada pareja que quería hablar.'],
    ],
    pregunta: {
      texto: 'Si la central hubiera tenido 50 abonados, ¿cuántos cables propios harían falta para unir a cada pareja sin central?',
      opciones: [
        { id: 'c', texto: '1 225', correcta: true },
        { id: 'doble', texto: '2 450', error: 'GE-RCF10', siFuera: 'Esa cuenta cada pareja dos veces: el cable de Ana a Beto es el mismo que el de Beto a Ana.' },
        { id: 'uno', texto: '50', error: 'GE-RCF9', siFuera: 'Esos son los cables que llegan a la central, uno por abonado. Sin central, cada pareja necesita el suyo.' },
        { id: 'mas', texto: '1 275', error: 'GE-RCF10', siFuera: 'Esa usa 50 · 51; nadie necesita un cable consigo mismo.' },
      ],
      porque: 'Cada cable une una pareja de abonados: 50 · 49 ÷ 2 = 1 225.',
    },
    fuente: 'IEEE, hito «First Telephone Exchange, 1878» (New Haven, Connecticut).',
  };

  const ideaPar = {
    id: 'conteo-de-triangulos',
    titulo: 'Contar por parejas',
    pregunta: '¿Cómo cuento los segmentos o los triángulos sin que se me escape ninguno?',
    temas: ['Conteo de segmentos y triángulos'],
    pieza: GR,
    aprendizaje: 'Un segmento es una pareja de puntos y un triángulo de abanico, una pareja de rayos; con k cosas hay k · (k − 1) ÷ 2 parejas.',
    actividad: 'Poner paraderos en una avenida y contar los tramos entre dos de ellos.',
    lee: {
      tarjetas: [
        { titulo: 'Paraderos de una avenida', texto: 'Una avenida tiene paraderos de bus en fila. Un tramo es el recorrido de un paradero a otro, sean vecinos o no.',
          pieza: GR, dibujo: parFig(3, 'Una avenida con 3 paraderos en fila: A, B y C.') },
        { titulo: 'Un tramo es una pareja', texto: 'Cada tramo queda fijado por sus dos extremos: el de A a C es el mismo que el de C a A. Contar tramos es contar parejas de paraderos.' },
        { titulo: 'Los paraderos', texto: 'Al número de paraderos le decimos p. Con 3 paraderos, A, B y C, los tramos son AB, AC y BC.' },
        { titulo: 'Qué mirar al jugar', texto: 'Agrega paraderos. Mira cuántos tramos nuevos aparece cada vez que pones uno más.' },
      ],
    },
    ejemplos: EJ4,
    juega: {
      pieza: GR,
      consigna: 'Una avenida con paraderos en fila: cuenta los tramos de un paradero a otro.',
      mision: { texto: 'Pon los paraderos justos para que haya 6 tramos distintos.', logrado: v => v.p === 4,
        bien: 'Listo: con 4 paraderos, los tramos son 3 + 2 + 1.' },
      voz: 'Agrega paraderos y cuenta los tramos.',
      leyenda: [
        { s: 'p', t: 'los paraderos, en naranja' },
        { s: 'tramos', t: 'de un paradero a otro' },
      ],
      controles: [{ id: 'p', etiqueta: 'paraderos', min: 2, max: 5, paso: 1, inicio: 2, unidad: '', decimales: 0, color: 'c-o' }],
      dibujo: v => ({ datos: { escena: 'paraderos', p: v.p, nombres: LETRAS_P.slice(0, v.p), alt: `Una avenida con ${v.p} paraderos en fila.` }, estado: {} }),
      lectura: v => [dO(`p = ${v.p}`), SEP, `tramos = ${suma1(v.p - 1)} = ${par(v.p)}`],
      minimo: 3,
    },
    predice: {
      pregunta: PRED4,
      datos: ['Del vértice del techo salen 6 maderos hasta la viga.', 'Hay una sola viga, que corta a los 6 maderos.'],
      voz: 'En el juego contaste tramos. ¿Y triángulos en un tijeral?',
      opciones: [
        { id: 'c', texto: '15', correcta: true },
        { id: 'chicos', texto: '5', error: 'GE-RCF9', siFuera: '5 son los triángulos chicos, entre maderos vecinos. También cuentan los que juntan varios.' },
        { id: 'maderos', texto: '6', error: 'GE-RCF9', siFuera: '6 son los maderos. Cada triángulo necesita dos de ellos.' },
        { id: 'doble', texto: '30', error: 'GE-RCF10', siFuera: '30 cuenta cada pareja de maderos dos veces: el 1 con el 3 y el 3 con el 1 forman el mismo triángulo.' },
      ],
      dibujo: abFig(6, 1, 'El tijeral de un techo: 6 maderos salen del vértice de arriba y una viga los corta a todos.', { objeto: 'tijeral', numeros: true }),
      revelar: abFig(6, 1, 'El mismo tijeral con uno de sus triángulos grandes pintado: el de los maderos 1 y 4.', { objeto: 'tijeral', numeros: true, marcar: [{ i: 0, j: 3, k: 0, papel: 'dato' }] }),
      coincide: 'Coincide: cada triángulo es una pareja de maderos, y 6 maderos forman 15 parejas.',
      noCoincide: 'Revisemos: cada triángulo usa dos maderos y la viga. Con 6 maderos hay 5 + 4 + 3 + 2 + 1 = 15 parejas.',
    },
    mira: {
      haz: ['Fija el madero 1', 'Pasa a los otros maderos', 'Cuenta parejas de 6 maderos'],
      pieza: GR,
      datos: { escena: 'abanico', r: 6, t: 1, objeto: 'tijeral', numeros: true, alt: 'El tijeral de 6 maderos y una viga; se pintan los triángulos del madero 1 con cada uno de los otros.',
        marcar: [{ i: 0, j: 1, k: 0, papel: 'dato', desde: 1 }, { i: 0, j: 5, k: 0, papel: 'factor', desde: 2 }], nota: [{ t: '5 + 4 + 3 + 2 + 1 = 15', papel: 'seguro', desde: 3 }], notas: 1 },
      voz: 'Un triángulo, una pareja de maderos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Los maderos son rayos que salen del vértice (r) y la viga es una transversal (t). Cada triángulo tiene dos maderos por lados y la viga por base.', ecuacion: junto([dO('r'), ' = 6', Y, dI('t'), ' = 1']) },
        { estado: { corte: 1 }, texto: 'El madero 1 forma un triángulo con cada uno de los otros 5: con el 2 sale uno chico.', ecuacion: junto('1 con 2, 3, 4, 5 y 6: 5 triángulos') },
        { estado: { corte: 2 }, texto: 'Con el 6 sale el grande. El 2 forma 4 nuevos, el 3 forma 3, el 4 forma 2 y el 5, uno.', ecuacion: junto('5 + 4 + 3 + 2 + 1 = 15') },
        { estado: { corte: 3 }, texto: 'Es lo mismo que las parejas de 6 maderos:', ecuacion: junto('6 · 5 ÷ 2 = 15') },
      ],
    },
    regla: {
      texto: 'Para contar parejas, cada cosa se junta con todas las demás; así cada pareja sale dos veces, y por eso se divide entre 2. Un segmento entre puntos de una recta es una pareja de puntos. En un abanico cortado por una transversal, cada triángulo es una pareja de rayos; cada transversal más repite esos triángulos.',
      ecuacion: [junto(['segmentos = ', dO('p'), ' · (', dO('p'), ' − 1) ÷ 2']), RL, junto(['triángulos = ', dI('t'), ' · ', dO('r'), ' · (', dO('r'), ' − 1) ÷ 2'])],
      condicion: 'Los rayos salen todos del mismo vértice, cada transversal los corta a todos y las transversales son paralelas. Si el orden importa (en ida y vuelta, A contra B no es B contra A), no se divide entre 2.',
      voz: 'Contar figuras es contar parejas.',
      dibujo: abFig(4, 2, 'Un abanico de rayos r, en naranja, cortado por transversales t, en turquesa.'),
    },
    mundo: MUNDO_PAR,
    resuelve: { pieza: GR, generar: resuelvePar },
    ahoraTu: {
      pieza: GR,
      voz: 'Cada triángulo es una pareja de rayos con una transversal.',
      generar(s) { return conCuatro([casoAban4, casoTri4, casoSeg4, casoTij4, casoInv4][s % 5], azar(s + 7), firmasDe(EJ4, [PRED4])); },
    },
  };

  // ======================= Idea 5: contar rectángulos =======================
  // Una ventana de f filas y c columnas de vidrios tiene f + 1 listones horizontales y c + 1 verticales.
  const rects = (fi, co) => par(fi + 1) * par(co + 1);
  // Los rectángulos que contienen el vidrio de la columna i y la fila j (desde 0).
  const conVidrio = (fi, co, i, j) => (i + 1) * (co - i) * (j + 1) * (fi - j);
  const D_REC = ['Rectángulos con h líneas horizontales y v verticales: ', junto(['R = ', dO('h'), ' · (', dO('h'), ' − 1) ÷ 2 · ', dI('v'), ' · (', dI('v'), ' − 1) ÷ 2'])];
  const D_CUAD = 'Un cuadrado también cuenta como rectángulo.';
  const D_LIST = 'Una ventana tiene, con el marco, un listón horizontal más que filas de vidrios y uno vertical más que columnas.';
  const venFig = (fi, co, alt, o = {}) => fig(Object.assign({ escena: 'ventana', f: fi, c: co, alt }, o));
  const filasT = k => pl(k, 'fila', 'filas'), colsT = k => pl(k, 'columna', 'columnas');

  // 10; 9; 18; 21; 36 | 100; 5; 8; 12; 1 296 | B 45; D 16; A 90; E 4; C 19.
  const EJ5 = [];
  EJ5.push({ nivel: 1, titulo: 'Una fila de vidrios',
    figura: venFig(1, 4, 'Una ventana de una fila de 4 vidrios, con su marco y sus listones.'),
    enunciado: 'Una ventana tiene una sola fila de 4 vidrios, separados por listones. ¿Cuántos rectángulos hay, de uno o de varios vidrios?',
    datos: [D_REC, D_LIST],
    solucion: [{ texto: 'Hay 2 listones horizontales y 5 verticales. Arriba y abajo hay una sola pareja; a los lados, 5 · 4 ÷ 2 = 10.', ecuacion: junto(['1 · 10 = ', dF('10')]) }],
    respuesta: [dF('10 rectángulos')] });
  EJ5.push({ nivel: 1, titulo: 'Una ventana de cuatro vidrios',
    figura: venFig(2, 2, 'Una ventana de 2 filas y 2 columnas de vidrios.'),
    enunciado: 'Una ventana tiene 2 filas y 2 columnas de vidrios. ¿Cuántos rectángulos hay, de uno o de varios vidrios?',
    datos: [D_REC, D_LIST],
    solucion: [{ texto: 'Hay 3 listones horizontales y 3 verticales; cada grupo da 3 parejas:', ecuacion: junto(['3 · 2 ÷ 2 · 3 · 2 ÷ 2 = ', dF('9')]) }],
    respuesta: [dF('9 rectángulos')] });
  EJ5.push({ nivel: 1, titulo: 'Seis vidrios',
    figura: venFig(2, 3, 'Una ventana de 2 filas y 3 columnas de vidrios.'),
    enunciado: 'Una ventana tiene 2 filas y 3 columnas de vidrios. ¿Cuántos rectángulos hay, de uno o de varios vidrios?',
    datos: [D_REC, D_LIST],
    solucion: [{ texto: 'Hay 3 horizontales, que dan 3 parejas, y 4 verticales, que dan 6:', ecuacion: junto(['3 · 6 = ', dF('18')]) }],
    respuesta: [dF('18 rectángulos')] });
  EJ5.push({ nivel: 1, titulo: 'Una tira de casillas',
    enunciado: 'Una tira de papel está cuadriculada en una fila de 6 casillas. ¿Cuántos rectángulos se pueden recortar siguiendo las líneas?',
    datos: [D_REC, D_CUAD],
    solucion: [{ texto: 'Hay 2 líneas a lo largo y 7 de lado a lado. Una sola pareja arriba y abajo, y a los lados:', ecuacion: junto(['7 · 6 ÷ 2 = ', dF('21')]) }],
    respuesta: [dF('21 rectángulos')] });
  EJ5.push({ nivel: 1, titulo: 'El tablero del tres en raya',
    figura: venFig(3, 3, 'Un tablero de 3 por 3 casillas, como el del tres en raya, con su borde.'),
    enunciado: 'El tablero del tres en raya, con su borde, tiene 3 filas y 3 columnas de casillas. ¿Cuántos rectángulos hay?',
    datos: [D_REC, D_CUAD],
    solucion: [{ texto: 'Hay 4 líneas horizontales y 4 verticales; cada grupo da 4 · 3 ÷ 2 = 6 parejas:', ecuacion: junto(['6 · 6 = ', dF('36')]) }],
    respuesta: [dF('36 rectángulos')] });

  EJ5.push({ nivel: 2, titulo: 'Dieciséis vidrios',
    enunciado: 'Una mampara de vidrio tiene 4 filas y 4 columnas de paños, separados por perfiles. ¿Cuántos rectángulos hay, de uno o de varios paños?',
    datos: [D_REC, D_LIST],
    solucion: [{ texto: 'Hay 5 perfiles horizontales y 5 verticales; cada grupo da 5 · 4 ÷ 2 = 10 parejas:', ecuacion: junto(['10 · 10 = ', dF('100')]) }],
    respuesta: [dF('100 rectángulos')] });
  EJ5.push({ nivel: 2, titulo: 'Las columnas desde la cuenta',
    enunciado: 'Una ventana de 2 filas de vidrios tiene 45 rectángulos en total. ¿Cuántas columnas de vidrios tiene?',
    datos: [D_REC, D_LIST],
    solucion: [{ texto: 'Los 3 listones horizontales dan 3 parejas. Las de los verticales:', ecuacion: junto('45 ÷ 3 = 15') },
      { texto: '15 parejas salen de 6 listones verticales, porque 6 · 5 ÷ 2 = 15. Seis listones encierran:', ecuacion: junto(['6 − 1 = ', dF('5')]) }],
    respuesta: [dF('5 columnas')] });
  EJ5.push({ nivel: 2, titulo: 'Los que tienen la estrella',
    figura: venFig(2, 3, 'Una ventana de 2 filas y 3 columnas; el vidrio del medio de la fila de arriba tiene una estrella.', { estrella: [1, 0] }),
    enunciado: 'En una ventana de 2 filas y 3 columnas, el vidrio del medio de la fila de arriba tiene una estrella pegada. ¿Cuántos rectángulos contienen la estrella?',
    datos: [D_LIST],
    solucion: [{ texto: 'El lado izquierdo del rectángulo va en uno de los 2 listones de la izquierda de la estrella; el derecho, en uno de los 2 de su derecha.', ecuacion: junto('2 · 2 = 4') },
      { texto: 'Arriba solo puede ir el marco; abajo, uno de los 2 listones de más abajo:', ecuacion: junto(['4 · 1 · 2 = ', dF('8')]) }],
    respuesta: [dF('8 rectángulos')] });
  EJ5.push({ nivel: 2, titulo: 'Más de un vidrio',
    figura: venFig(3, 2, 'Una ventana de 3 filas y 2 columnas de vidrios.'),
    enunciado: 'Una ventana tiene 3 filas y 2 columnas de vidrios. ¿Cuántos rectángulos tienen más de un vidrio?',
    datos: [D_REC, D_LIST],
    solucion: [{ texto: 'En total hay 6 · 3 = 18 rectángulos. Los de un solo vidrio son los 6 vidrios:', ecuacion: junto(['18 − 6 = ', dF('12')]) }],
    respuesta: [dF('12 rectángulos')] });
  EJ5.push({ nivel: 2, titulo: 'El tablero de ajedrez',
    enunciado: 'Un tablero de ajedrez tiene 8 filas y 8 columnas de casillas. ¿Cuántos rectángulos hay, de una o de varias casillas?',
    datos: [D_REC, D_CUAD],
    solucion: [{ texto: 'Hay 9 líneas horizontales y 9 verticales; cada grupo da 9 · 8 ÷ 2 = 36 parejas:', ecuacion: junto(['36 · 36 = ', dF('1 296')]) }],
    respuesta: [dF('1 296 rectángulos')] });

  // Nivel 3 (letras de la correcta: B, D, A, E, C).
  EJ5.push({ nivel: 3, titulo: 'Dos filas de cinco',
    figura: venFig(2, 5, 'Una ventana de 2 filas y 5 columnas de vidrios.'),
    enunciado: 'Una ventana tiene 2 filas y 5 columnas de vidrios. ¿Cuántos rectángulos hay, de uno o de varios vidrios?',
    alternativas: alternativas('45', ['10', '90', '18', '30'], 'B'),
    datos: [D_REC, D_LIST],
    solucion: [{ texto: 'Hay 3 horizontales, con 3 parejas, y 6 verticales, con 6 · 5 ÷ 2 = 15:', ecuacion: junto(['3 · 15 = ', dF('45')]) },
      { texto: '10 cuenta solo los vidrios; 90 no divide entre 2 una de las parejas; 18 multiplica listones, 3 · 6; 30 usa 2 en vez de 3 parejas arriba y abajo.' }],
    respuesta: [{ negrita: 'B' }, ', ', dF('45')] });
  EJ5.push({ nivel: 3, titulo: 'La estrella al centro',
    figura: venFig(3, 3, 'Una ventana de 3 por 3 vidrios con una estrella en el vidrio del centro.', { estrella: [1, 1] }),
    enunciado: 'Una ventana tiene 3 filas y 3 columnas de vidrios, y el vidrio del centro tiene una estrella. ¿Cuántos rectángulos contienen la estrella?',
    alternativas: alternativas('16', ['36', '9', '4', '8'], 'D'),
    datos: [D_LIST],
    solucion: [{ texto: 'A cada lado de la estrella hay 2 listones donde puede ir cada borde del rectángulo: izquierda, derecha, arriba y abajo.', ecuacion: junto(['2 · 2 · 2 · 2 = ', dF('16')]) },
      { texto: '36 son todos los rectángulos; 9 son los vidrios; 4 mira solo dos lados; 8 suma las elecciones de los cuatro lados, 2 + 2 + 2 + 2, en vez de multiplicarlas.' }],
    respuesta: [{ negrita: 'D' }, ', ', dF('16')] });
  EJ5.push({ nivel: 3, titulo: 'Un tablero de quince casillas',
    enunciado: 'Un tablero tiene 3 filas y 5 columnas de casillas. ¿Cuántos rectángulos hay, de una o de varias casillas?',
    alternativas: alternativas('90', ['15', '24', '180', '45'], 'A'),
    datos: [D_REC, D_CUAD],
    solucion: [{ texto: 'Hay 4 líneas horizontales, con 6 parejas, y 6 verticales, con 15:', ecuacion: junto(['6 · 15 = ', dF('90')]) },
      { texto: '15 cuenta las casillas; 24 multiplica líneas, 4 · 6; 180 no divide entre 2 una de las parejas; 45 usa 3 parejas horizontales en vez de 6.' }],
    respuesta: [{ negrita: 'A' }, ', ', dF('90')] });
  EJ5.push({ nivel: 3, titulo: 'Las filas desde la cuenta',
    enunciado: 'Una ventana de 3 columnas de vidrios tiene 60 rectángulos en total. ¿Cuántas filas de vidrios tiene?',
    alternativas: alternativas('4', ['10', '5', '3', '20'], 'E'),
    datos: [D_REC, D_LIST],
    solucion: [{ texto: 'Los 4 listones verticales dan 6 parejas. Las de los horizontales:', ecuacion: junto('60 ÷ 6 = 10') },
      { texto: '10 parejas salen de 5 listones, porque 5 · 4 ÷ 2 = 10. Cinco listones encierran:', ecuacion: junto(['5 − 1 = ', dF('4')]) },
      { texto: '10 son las parejas, no las filas; 5 son los listones; 3 copia las columnas; 20 divide 60 entre 3.' }],
    respuesta: [{ negrita: 'E' }, ', ', dF('4 filas')] });
  EJ5.push({ nivel: 3, titulo: 'Rectángulos que no son cuadrados',
    figura: venFig(2, 4, 'Una cuadrícula de 2 filas y 4 columnas de casillas iguales.'),
    enunciado: 'Una cuadrícula tiene 2 filas y 4 columnas de casillas cuadradas iguales. ¿Cuántos de sus rectángulos no son cuadrados?',
    alternativas: alternativas('19', ['30', '11', '22', '8'], 'C'),
    datos: [D_REC],
    solucion: [{ texto: 'Todos los rectángulos: 3 parejas horizontales por 10 verticales.', ecuacion: junto('3 · 10 = 30') },
      { texto: 'Los cuadrados: 8 de una casilla y 3 de dos por dos, son 11.', ecuacion: junto(['30 − 11 = ', dF('19')]) },
      { texto: '30 incluye los cuadrados; 11 cuenta solo los cuadrados; 22 quita solo las casillas sueltas; 8 son las casillas.' }],
    respuesta: [{ negrita: 'C' }, ', ', dF('19')] });

  // ---------- Predice de la idea 5 ----------
  const PRED5 = 'Una ventana tiene 3 filas y 4 columnas de vidrios. ¿Cuántos rectángulos hay en total, de uno o de varios vidrios?';

  // «Así se resuelve» (tres tipos): todos los rectángulos, las columnas desde la cuenta y los que tienen la estrella.
  function resuelveRec(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const fi = r.ent(2, 5), co = r.ent(2, 6), h = fi + 1, v = co + 1;
      return {
        enunciado: `La puerta de un armario tiene una rejilla de ${filasT(fi)} y ${colsT(co)} de huecos, separados por varillas. ¿Cuántos rectángulos forman las varillas, de uno o de varios huecos?`,
        datos: [D_REC, 'La rejilla tiene, con su borde, una varilla horizontal más que filas de huecos y una vertical más que columnas.'],
        dibujo: venFig(fi, co, `Una rejilla de ${fi} filas y ${co} columnas de huecos.`, { colores: true }),
        pasos: [
          { tipo: 'pide', texto: 'Piden cuántos rectángulos hay.' },
          { tipo: 'datos', texto: `Hay ${h} varillas horizontales, contando el borde, y ${v} verticales.` },
          { tipo: 'regla', texto: 'Cada rectángulo es una pareja de horizontales con una pareja de verticales.', ecuacion: D_REC[1] },
          { tipo: 'cuentas', texto: 'Las parejas de cada grupo, y su producto:', ecuacion: junto([`${h} · ${h - 1} ÷ 2 = ${par(h)}`, Y, `${v} · ${v - 1} ÷ 2 = ${par(v)}`, FL, `${par(h)} · ${par(v)} = `, dF(`${rects(fi, co)}`)]) },
          { tipo: 'sentido', texto: `Son más que los ${fi * co} huecos: también cuentan los que juntan varios.` },
        ],
        respuesta: [dF(`${rects(fi, co)} rectángulos`)],
      };
    }
    if (t === 1) {
      const fi = r.ent(1, 3), co = r.ent(3, 7), R = rects(fi, co), ph = par(fi + 1);
      return {
        enunciado: `Una vitrina de ${filasT(fi)} de vidrios tiene ${R} rectángulos en total, de uno o de varios vidrios. ¿Cuántas columnas de vidrios tiene?`,
        datos: [D_REC, D_LIST],
        dibujo: null,
        pasos: [
          { tipo: 'pide', texto: 'Piden el número de columnas.' },
          { tipo: 'datos', texto: `Hay ${filasT(fi)}, es decir, ${fi + 1} listones horizontales, y ${R} rectángulos.` },
          { tipo: 'regla', texto: 'El total es el producto de las parejas de cada grupo.', ecuacion: D_REC[1] },
          { tipo: 'cuentas', texto: `Las horizontales dan ${ph} ${ph === 1 ? 'pareja' : 'parejas'}; las verticales, el resto. Después, cuántos listones dan esas parejas:`, ecuacion: junto([`${R} ÷ ${ph} = ${par(co + 1)}`, FL, `${co + 1} · ${co} ÷ 2 = ${par(co + 1)}`, FL, `${co + 1} − 1 = `, dF(`${co}`)]) },
          { tipo: 'sentido', texto: `Se comprueba: ${ph} · ${par(co + 1)} = ${R}.` },
        ],
        respuesta: [dF(colsT(co))],
      };
    }
    const fi = r.ent(2, 4), co = r.ent(3, 5), i = r.ent(0, co - 1), j = r.ent(0, fi - 1), k = conVidrio(fi, co, i, j);
    return {
      enunciado: `En una ventana de ${filasT(fi)} y ${colsT(co)} de vidrios, el vidrio de la ${ORD(j + 1)} fila y la ${ORD(i + 1)} columna tiene una estrella. ¿Cuántos rectángulos contienen la estrella?`,
      datos: [D_LIST],
      dibujo: venFig(fi, co, `Una ventana de ${fi} filas y ${co} columnas con una estrella en la fila ${j + 1} y la columna ${i + 1}.`, { estrella: [i, j] }),
      pasos: [
        { tipo: 'pide', texto: 'Piden los rectángulos que encierran el vidrio de la estrella.' },
        { tipo: 'datos', texto: `Listones verticales: ${i + 1} a la izquierda de la estrella y ${co - i} a la derecha. Horizontales: ${j + 1} arriba y ${fi - j} abajo.` },
        { tipo: 'regla', texto: 'Un rectángulo con la estrella tiene un borde de cada lado de ella: se elige uno en cada lado y se multiplica.' },
        { tipo: 'cuentas', texto: 'Las elecciones de cada lado:', ecuacion: junto([`${i + 1} · ${co - i} · ${j + 1} · ${fi - j} = `, dF(`${k}`)]) },
        { tipo: 'sentido', texto: `Son menos que los ${rects(fi, co)} rectángulos de la ventana: no todos pasan por la estrella.` },
      ],
      respuesta: [dF(`${k} rectángulos`)],
    };
  }
  // «Ahora tú» de la idea 5. Tipos: ventana, tablero, la cuenta al revés, los que tienen la estrella y los de más de un
  // vidrio (examen).
  const ERR_REC = (fi, co) => [
    { id: 'vidrios', valor: fi * co, error: 'GE-RCF9', siFuera: 'Esa cuenta solo los vidrios. También cuentan los rectángulos de varios vidrios.' },
    { id: 'lineas', valor: (fi + 1) * (co + 1), error: 'GE-RCF11', siFuera: 'Esa multiplica listones. Cada rectángulo necesita dos de cada lado: se cuentan parejas.' },
    { id: 'sindiv', valor: 2 * rects(fi, co), error: 'GE-RCF10', siFuera: 'Esa no divide entre 2 una de las parejas: cuenta cada una dos veces.' },
    { id: 'suma', valor: par(fi + 1) + par(co + 1), error: 'GE-RCF11', siFuera: 'Esa suma las parejas. Cada pareja de arriba y abajo va con cada pareja de los lados: se multiplican.' },
  ];
  function casoVen5(r) {
    const fi = r.ent(2, 4), co = r.ent(2, 6);
    return { pregunta: `Una ventana tiene ${filasT(fi)} y ${colsT(co)} de vidrios. ¿Cuántos rectángulos hay, de uno o de varios vidrios?`,
      datos: [D_REC, D_LIST],
      dibujo: venFig(fi, co, `Una ventana de ${fi} filas y ${co} columnas de vidrios.`),
      opciones: ops(rects(fi, co), ERR_REC(fi, co), x => `${x}`),
      solucion: { texto: `Hay ${fi + 1} listones horizontales y ${co + 1} verticales.`, ecuacion: junto([`${par(fi + 1)} · ${par(co + 1)} = `, dF(`${rects(fi, co)}`)]) } };
  }
  function casoTab5(r) {
    const fi = r.ent(2, 6), co = r.ent(fi, 9);
    return { pregunta: `Un tablero cuadriculado tiene ${filasT(fi)} y ${colsT(co)} de casillas. ¿Cuántos rectángulos se pueden marcar siguiendo las líneas?`,
      datos: [D_REC, D_CUAD],
      opciones: ops(rects(fi, co), ERR_REC(fi, co).map(e => Object.assign({}, e, { siFuera: e.siFuera.replace(/los vidrios/g, 'las casillas').replace(/varios vidrios/g, 'varias casillas').replace(/un vidrio/g, 'una casilla').replace(/listones/g, 'líneas') })), x => `${x}`),
      solucion: { texto: `Hay ${fi + 1} líneas horizontales y ${co + 1} verticales.`, ecuacion: junto([`${par(fi + 1)} · ${par(co + 1)} = `, dF(`${rects(fi, co)}`)]) } };
  }
  function casoInv5(r) {
    const fi = r.ent(1, 3), co = r.ent(3, 8), R = rects(fi, co), ph = par(fi + 1);
    return { pregunta: `Una ventana de ${filasT(fi)} de vidrios tiene ${R} rectángulos en total. ¿Cuántas columnas tiene?`,
      datos: [D_REC, D_LIST],
      opciones: ops(co, [
        { id: 'list', valor: co + 1, error: 'GE-RCF11', siFuera: 'Esa cuenta los listones verticales; las columnas son uno menos.' },
        { id: 'pares', valor: R / ph, error: 'GE-RCF11', siFuera: 'Esas son las parejas de listones verticales, no las columnas.' },
        { id: 'div', valor: R / fi, error: 'GE-RCF11', siFuera: 'Esa divide entre las filas; hay que dividir entre las parejas de listones horizontales.' },
      ].filter(d => Number.isInteger(d.valor)), colsT),
      solucion: { texto: `Las horizontales dan ${ph} ${ph === 1 ? 'pareja' : 'parejas'}; ${par(co + 1)} parejas verticales salen de ${co + 1} listones.`, ecuacion: junto([`${R} ÷ ${ph} = ${par(co + 1)}`, FL, dF(colsT(co))]) } };
  }
  function casoEst5(r) {
    const fi = r.ent(2, 4), co = r.ent(3, 5), i = r.ent(0, co - 1), j = r.ent(0, fi - 1), k = conVidrio(fi, co, i, j);
    return { pregunta: `En la ventana del dibujo, de ${filasT(fi)} y ${colsT(co)}, un vidrio tiene una estrella. ¿Cuántos rectángulos contienen la estrella?`,
      datos: [D_LIST],
      dibujo: venFig(fi, co, `Una ventana de ${fi} filas y ${co} columnas con una estrella en la fila ${j + 1} y la columna ${i + 1}.`, { estrella: [i, j] }),
      opciones: ops(k, [
        { id: 'todos', valor: rects(fi, co), error: 'GE-RCF9', siFuera: 'Esos son todos los rectángulos de la ventana; no todos pasan por la estrella.' },
        { id: 'suma', valor: (i + 1) + (co - i) + (j + 1) + (fi - j), error: 'GE-RCF11', siFuera: 'Esa suma las elecciones de cada lado; se multiplican.' },
        { id: 'dos', valor: (i + 1) * (co - i), error: 'GE-RCF11', siFuera: 'Esa elige solo los bordes de los lados; falta elegir arriba y abajo.' },
      ], x => `${x}`),
      solucion: { texto: 'Un borde a cada lado de la estrella: se cuentan los listones de cada lado y se multiplican.', ecuacion: junto([`${i + 1} · ${co - i} · ${j + 1} · ${fi - j} = `, dF(`${k}`)]) } };
  }
  function casoVarios5(r) {
    const fi = r.ent(2, 4), co = r.ent(2, 5), R = rects(fi, co), N = fi * co;
    return { pregunta: `Una ventana tiene ${filasT(fi)} y ${colsT(co)} de vidrios. ¿Cuántos de sus rectángulos tienen más de un vidrio?`,
      datos: [D_REC, D_LIST],
      opciones: ops(R - N, [
        { id: 'todos', valor: R, error: 'GE-RCF9', siFuera: 'Esos son todos; falta quitar los de un solo vidrio.' },
        { id: 'menos1', valor: R - 1, error: 'GE-RCF9', siFuera: 'Esa quita un solo rectángulo; los de un vidrio son tantos como vidrios.' },
        { id: 'lineas', valor: (fi + 1) * (co + 1) - N, error: 'GE-RCF11', siFuera: 'Esa parte de multiplicar listones, no parejas.' },
      ], x => `${x}`),
      solucion: { texto: `En total hay ${par(fi + 1)} · ${par(co + 1)} = ${R}; los de un solo vidrio son ${N}.`, ecuacion: junto([`${R} − ${N} = `, dF(`${R - N}`)]) } };
  }

  // ======================= En el mundo: rangos de una hoja de cálculo (idea 5) =======================
  // Microsoft, «Especificaciones y límites de Excel»: 1 048 576 filas y 16 384 columnas por hoja.
  const MUNDO_REC = {
    hecho: 'Una hoja de cálculo es una cuadrícula enorme',
    parrafos: [
      'Una hoja de Excel tiene 1 048 576 filas y 16 384 columnas, según la página de especificaciones de Microsoft. Cada celda está en una fila y una columna, como un vidrio en una ventana.',
      'Al arrastrar el ratón se selecciona un rango, que siempre es un rectángulo de celdas. Para fijarlo basta decir la fila de arriba, la de abajo, la columna de la izquierda y la de la derecha.',
    ],
    figura: venFig(5, 3, 'Una hoja de cálculo chica, de 5 filas y 3 columnas de celdas.'),
    pregunta: {
      texto: 'En una hoja de solo 5 filas y 3 columnas, ¿cuántos rangos rectangulares distintos se pueden seleccionar, de una o de varias celdas?',
      opciones: [
        { id: 'c', texto: '90', correcta: true },
        { id: 'celdas', texto: '15', error: 'GE-RCF9', siFuera: '15 son las celdas, los rangos de una sola celda. Un rango también puede juntar varias.' },
        { id: 'lineas', texto: '24', error: 'GE-RCF11', siFuera: '24 multiplica las 6 líneas horizontales por las 4 verticales; cada rango usa dos de cada grupo.' },
        { id: 'sindiv', texto: '180', error: 'GE-RCF10', siFuera: '180 cuenta cada pareja de líneas de un grupo dos veces.' },
      ],
      porque: 'Hay 6 líneas horizontales, con 15 parejas, y 4 verticales, con 6 parejas: 15 · 6 = 90.',
    },
    fuente: 'Microsoft, «Especificaciones y límites de Excel».',
  };

  const ideaRec = {
    id: 'conteo-de-cuadrilateros',
    titulo: 'Contar rectángulos',
    pregunta: '¿Cuántos rectángulos se esconden en una ventana con listones?',
    temas: ['Conteo de rectángulos'],
    pieza: GR,
    aprendizaje: 'Cada rectángulo queda fijado por dos líneas horizontales y dos verticales: se multiplican las parejas de cada grupo.',
    actividad: 'Cambiar las filas y columnas de una ventana y contar sus rectángulos.',
    lee: {
      tarjetas: [
        { titulo: 'Una ventana con listones', texto: 'Una ventana tiene vidrios separados por listones de madera, más el marco. Un rectángulo puede ser un vidrio solo o varios vidrios juntos. Un cuadrado también cuenta: es un rectángulo con sus cuatro lados iguales.',
          pieza: GR, dibujo: venFig(2, 2, 'Una ventana de 2 filas y 2 columnas de vidrios, con su marco y sus listones.') },
        { titulo: 'Cuatro bordes', texto: 'Todo rectángulo de la ventana tiene un borde arriba, otro abajo, otro a la izquierda y otro a la derecha, y cada uno va sobre un listón o sobre el marco.' },
        { titulo: 'Horizontales y verticales', texto: 'A los listones horizontales, con el marco de arriba y el de abajo, les decimos h; a los verticales, v.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia las filas y las columnas. Mira cuántos listones hay de cada tipo y cuántos rectángulos salen.' },
      ],
    },
    ejemplos: EJ5,
    juega: {
      pieza: GR,
      consigna: 'Una ventana de vidrios: cambia sus filas y columnas y cuenta sus rectángulos.',
      mision: { texto: 'Arma una ventana que tenga 30 rectángulos en total.', logrado: v => rects(v.f, v.c) === 30,
        bien: 'Listo: 2 filas y 4 columnas dan 3 · 10 = 30.' },
      voz: 'Cambia filas y columnas y mira la cuenta.',
      leyenda: [
        { s: 'h', t: 'los listones horizontales con el marco, en naranja' },
        { s: 'v', t: 'los listones verticales con el marco, en turquesa' },
      ],
      controles: [
        { id: 'f', etiqueta: 'filas de vidrios', min: 1, max: 2, paso: 1, inicio: 1, unidad: '', decimales: 0, color: 'c-o' },
        { id: 'c', etiqueta: 'columnas de vidrios', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0, color: 'c-i' },
      ],
      dibujo: v => ({ datos: { escena: 'ventana', f: v.f, c: v.c, colores: true, alt: `Una ventana de ${v.f} filas y ${v.c} columnas de vidrios; los listones horizontales en naranja y los verticales en turquesa.` }, estado: {} }),
      lectura: v => [dO(`h = ${v.f + 1}`), SEP, dI(`v = ${v.c + 1}`), SEP, pl(rects(v.f, v.c), 'rectángulo', 'rectángulos')],
      minimo: 3,
    },
    predice: {
      pregunta: PRED5,
      datos: ['La ventana tiene 3 filas y 4 columnas de vidrios.', 'Los listones y el marco separan los vidrios.'],
      voz: 'En el juego llegaste a 2 filas. ¿Y con 3 filas?',
      opciones: [
        { id: 'c', texto: '60', correcta: true },
        { id: 'vidrios', texto: '12', error: 'GE-RCF9', siFuera: '12 son los vidrios. También cuentan los rectángulos que juntan varios.' },
        { id: 'lineas', texto: '20', error: 'GE-RCF11', siFuera: '20 multiplica los 4 listones horizontales por los 5 verticales. Cada rectángulo usa dos de cada grupo.' },
        { id: 'sindiv', texto: '120', error: 'GE-RCF10', siFuera: '120 cuenta cada pareja de listones verticales dos veces.' },
      ],
      dibujo: venFig(3, 4, 'Una ventana de 3 filas y 4 columnas de vidrios.'),
      revelar: venFig(3, 4, 'La misma ventana con los listones horizontales en naranja, los verticales en turquesa y un rectángulo de varios vidrios marcado.', { colores: true, marcar: [{ c0: 1, c1: 2, f0: 0, f1: 1, papel: 'seguro' }] }),
      coincide: 'Coincide: 6 parejas de horizontales por 10 de verticales, 60 rectángulos.',
      noCoincide: 'Revisemos: hay 4 listones horizontales, con 6 parejas, y 5 verticales, con 10. Cada pareja va con cada pareja: 60.',
    },
    mira: {
      haz: ['Mira qué fija un vidrio solo', 'Mira ahora uno grande', 'Multiplica las parejas'],
      pieza: GR,
      datos: { escena: 'ventana', f: 3, c: 4, colores: true, alt: 'La ventana de 3 por 4 con los listones horizontales en naranja y los verticales en turquesa; se marcan dos rectángulos.',
        marcar: [{ c0: 0, c1: 0, f0: 0, f1: 0, papel: 'dato', desde: 1 }, { c0: 1, c1: 3, f0: 1, f1: 2, papel: 'factor', desde: 2 }], nota: [{ t: '6 · 10 = 60', papel: 'seguro', desde: 3 }], notas: 1 },
      voz: 'Dos horizontales y dos verticales.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La ventana tiene 4 listones horizontales, con el marco, y 5 verticales.', ecuacion: junto([dO('h'), ' = 4', Y, dI('v'), ' = 5']) },
        { estado: { corte: 1 }, texto: 'Un vidrio solo es un rectángulo: lo fijan dos horizontales vecinas y dos verticales vecinas.' },
        { estado: { corte: 2 }, texto: 'Uno grande también: lo fijan una pareja de horizontales y una de verticales, aunque no sean vecinas.', ecuacion: junto(['4 · 3 ÷ 2 = 6', Y, '5 · 4 ÷ 2 = 10']) },
        { estado: { corte: 3 }, texto: 'Cada pareja horizontal va con cada pareja vertical:', ecuacion: junto('6 · 10 = 60') },
      ],
    },
    regla: {
      texto: 'Un rectángulo queda fijado al elegir dos líneas horizontales, la de arriba y la de abajo, y dos verticales, la de la izquierda y la de la derecha. Con h horizontales hay h · (h − 1) ÷ 2 parejas, y con v verticales, v · (v − 1) ÷ 2. Se multiplican: cada pareja de arriba y abajo va con cada pareja de los lados.',
      ecuacion: D_REC[1],
      condicion: 'Las líneas cruzan la figura de lado a lado. Si falta un tramo de listón, algunas parejas ya no cierran un rectángulo.',
      voz: 'Una pareja de horizontales con una de verticales.',
      dibujo: venFig(2, 3, 'Una ventana con los listones horizontales h en naranja y los verticales v en turquesa.', { colores: true }),
    },
    mundo: MUNDO_REC,
    resuelve: { pieza: GR, generar: resuelveRec },
    ahoraTu: {
      pieza: GR,
      voz: 'Cuenta las líneas de cada lado.',
      generar(s) { return conCuatro([casoVen5, casoTab5, casoInv5, casoEst5, casoVarios5][s % 5], azar(s + 7), firmasDe(EJ5, [PRED5])); },
    },
  };

  // ======================= Idea 6: cubitos por pisos y por clases =======================
  // Un cubo de n por arista, pintado por fuera: cuántos cubitos tienen k caras pintadas (comprobado uno por uno en la prueba).
  const clase = (n, k) => (k === 3 ? 8 : k === 2 ? 12 * (n - 2) : k === 1 ? 6 * (n - 2) ** 2 : (n - 2) ** 3);
  const cuboDe = (n, papel) => { const l = []; for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) l.push([i, j, k, papel]); return l; };
  // Pila escalonada contra una esquina: el piso de abajo es de n por n; cada piso, uno menos por lado.
  const pilaDe = n => { const l = []; for (let k = 0; k < n; k++) for (let j = 0; j < n - k; j++) for (let i = 0; i < n - k; i++) l.push([i, j, k]); return l; };
  const sumaCuad = n => n * (n + 1) * (2 * n + 1) / 6;
  const cuadT = n => Array.from({ length: n }, (_, i) => `${(i + 1) * (i + 1)}`).join(' + ');
  const cuboFig = (n, alt, o = {}) => fig(Object.assign({ escena: 'cubos', cubos: cuboDe(n, 'dato'), alt }, o));
  const pilaFig = (n, alt, o = {}) => fig(Object.assign({ escena: 'cubos', cajas: true, cubos: pilaDe(n), alt }, o));
  // Los pisos de un cubo pintado, vistos desde arriba: el interior de los pisos del medio, en el papel dado.
  const pisosDe = (n, papel, titulo) => Array.from({ length: n }, (_, k) => ({ titulo: titulo ? titulo(k) : `piso ${k + 1}`,
    celdas: Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => (k > 0 && k < n - 1 && i > 0 && i < n - 1 && j > 0 && j < n - 1 ? papel : null))) }));
  const D_CUBO = ['Un cubo de n cubitos por arista tiene ', junto([dO('n'), ' · ', dO('n'), ' · ', dO('n'), ' cubitos'])];
  // Las cuatro clases, cada una sin partirse; entre clase y clase sí puede saltar el renglón (ecuaciones-ancho a 390 px).
  const CLASES_EC = [junto(['sin pintura (', dO('n'), ' − 2)³']), SEP, junto(['1 cara 6 · (', dO('n'), ' − 2)²']), SEP, junto(['2 caras 12 · (', dO('n'), ' − 2)']), SEP, junto('3 caras 8')];
  const D_CLASES = ['Pintado por fuera: ', CLASES_EC];
  const D_PILA = 'En una pila escalonada, cada piso tiene una caja menos por lado que el de abajo, y el de arriba tiene una.';

  // 24; 14; 1; 12; 10 | 36; 54; 125; 5; 24 | D 64; B 24; E 91; C 216; A 56.
  const EJ6 = [];
  EJ6.push({ nivel: 1, titulo: 'Cajas en un depósito',
    figura: fig({ escena: 'cubos', cajas: true, cubos: (() => { const l = []; for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) l.push([i, j, k]); return l; })(), alt: 'Cajas cúbicas apiladas en un bloque de 4 de largo, 2 de ancho y 3 pisos.' }),
    enunciado: 'En un depósito, unas cajas cúbicas iguales forman un bloque de 3 pisos; cada piso tiene 2 filas de 4 cajas. ¿Cuántas cajas hay?',
    datos: ['Un bloque se cuenta por pisos: cajas de un piso por número de pisos.'],
    solucion: [{ texto: 'Cada piso tiene 2 · 4 = 8 cajas, también las de atrás que no se ven. Son 3 pisos:', ecuacion: junto(['3 · 8 = ', dF('24')]) }],
    respuesta: [dF('24 cajas')] });
  EJ6.push({ nivel: 1, titulo: 'Una pila escalonada',
    figura: pilaFig(3, 'Una pila escalonada de cajas contra una esquina: 3 pisos, con 3 por 3 abajo, 2 por 2 en el medio y 1 arriba.'),
    enunciado: 'Contra una esquina hay una pila escalonada de cajas de 3 pisos: el de abajo es de 3 por 3, el del medio de 2 por 2 y arriba hay una. ¿Cuántas cajas hay?',
    datos: [D_PILA],
    solucion: [{ texto: 'Se cuenta piso por piso, también las cajas que quedan tapadas:', ecuacion: junto(['9 + 4 + 1 = ', dF('14')]) }],
    respuesta: [dF('14 cajas')] });
  EJ6.push({ nivel: 1, titulo: 'El cubito del centro',
    figura: cuboFig(3, 'Un cubo de madera de 3 por 3 por 3 cubitos, pintado por fuera.'),
    enunciado: 'Un cubo de madera de 3 cubitos por arista se pinta por fuera y se separa en sus 27 cubitos. ¿Cuántos quedan sin pintura?',
    datos: [D_CUBO, D_CLASES],
    solucion: [{ texto: 'Sin pintura quedan los que no tocan ninguna cara: forman un cubo de 3 − 2 = 1 por arista, en el centro.', ecuacion: junto(['1 · 1 · 1 = ', dF('1')]) }],
    respuesta: [dF('1 cubito')] });
  EJ6.push({ nivel: 1, titulo: 'En las aristas',
    figura: cuboFig(3, 'Un cubo de 3 por 3 por 3 cubitos, pintado por fuera.'),
    enunciado: 'Un cubo de 3 cubitos por arista se pinta por fuera y se separa. ¿Cuántos cubitos tienen exactamente dos caras pintadas?',
    datos: [D_CUBO, D_CLASES],
    solucion: [{ texto: 'Tienen dos caras pintadas los de las aristas, sin las esquinas: 1 en cada una de las 12 aristas.', ecuacion: junto(['12 · (3 − 2) = ', dF('12')]) }],
    respuesta: [dF('12 cubitos')] });
  EJ6.push({ nivel: 1, titulo: 'Un plano de alturas',
    figura: fig({ escena: 'baldosas', celdas: rect(2, 3), numeros: [{ c: 0, f: 0, t: '3' }, { c: 1, f: 0, t: '2' }, { c: 2, f: 0, t: '1' }, { c: 0, f: 1, t: '2' }, { c: 1, f: 1, t: '1' }, { c: 2, f: 1, t: '1' }],
      alt: 'Un plano visto desde arriba: 2 filas de 3 columnas de cajas; cada cuadro dice cuántas cajas hay apiladas: 3, 2, 1 arriba y 2, 1, 1 abajo.' }),
    enunciado: 'El plano muestra, visto desde arriba, cuántas cajas hay apiladas en cada lugar de un estante. ¿Cuántas cajas hay en total?',
    datos: ['Cada número dice cuántas cajas hay apiladas en ese lugar.'],
    solucion: [{ texto: 'Se suman las columnas de cajas, una por cuadro:', ecuacion: junto(['3 + 2 + 1 + 2 + 1 + 1 = ', dF('10')]) }],
    respuesta: [dF('10 cajas')] });

  EJ6.push({ nivel: 2, titulo: 'Dos caras pintadas',
    enunciado: 'Un cubo de 5 cubitos por arista se pinta por fuera y se separa en 125 cubitos. ¿Cuántos tienen exactamente dos caras pintadas?',
    datos: [D_CUBO, D_CLASES],
    solucion: [{ texto: 'En cada arista hay 5 cubitos; sin las dos esquinas quedan 3. Son 12 aristas:', ecuacion: junto(['12 · (5 − 2) = ', dF('36')]) }],
    respuesta: [dF('36 cubitos')] });
  EJ6.push({ nivel: 2, titulo: 'Una cara pintada',
    enunciado: 'Un cubo de 5 cubitos por arista se pinta por fuera y se separa. ¿Cuántos cubitos tienen exactamente una cara pintada?',
    datos: [D_CUBO, D_CLASES],
    solucion: [{ texto: 'En cada cara, sin el borde, queda un cuadrado de 3 por 3. Son 6 caras:', ecuacion: junto(['6 · (5 − 2)² = 6 · 9 = ', dF('54')]) }],
    respuesta: [dF('54 cubitos')] });
  EJ6.push({ nivel: 2, titulo: 'Desde los de adentro',
    enunciado: 'Un cubo de cubitos se pinta por fuera y se separa; 27 cubitos quedan sin pintura. ¿Cuántos cubitos tenía el cubo?',
    datos: [D_CUBO, D_CLASES],
    solucion: [{ texto: 'Los de adentro forman un cubo de n − 2 por arista: 27 = 3 · 3 · 3, así que n − 2 = 3 y n = 5.', ecuacion: junto(['5 · 5 · 5 = ', dF('125')]) }],
    respuesta: [dF('125 cubitos')] });
  EJ6.push({ nivel: 2, titulo: 'Las que no se ven',
    figura: pilaFig(3, 'La pila escalonada de 3 pisos contra la esquina.'),
    enunciado: 'En la pila escalonada de 3 pisos contra una esquina, de 3 por 3, 2 por 2 y 1, ¿cuántas cajas no se ven desde arriba?',
    datos: [D_PILA],
    solucion: [{ texto: 'Hay 9 + 4 + 1 = 14 cajas. Desde arriba se ve la de encima de cada columna, una por cada lugar del piso de abajo:', ecuacion: junto(['14 − 9 = ', dF('5')]) }],
    respuesta: [dF('5 cajas')] });
  EJ6.push({ nivel: 2, titulo: 'Una cara en el de cuatro',
    enunciado: 'Un cubo de 4 cubitos por arista se pinta por fuera y se separa. ¿Cuántos cubitos tienen exactamente una cara pintada?',
    datos: [D_CUBO, D_CLASES],
    solucion: [{ texto: 'En cada cara, sin el borde, queda un cuadrado de 2 por 2:', ecuacion: junto(['6 · (4 − 2)² = 6 · 4 = ', dF('24')]) }],
    respuesta: [dF('24 cubitos')] });

  // Nivel 3 (letras de la correcta: D, B, E, C, A).
  EJ6.push({ nivel: 3, titulo: 'El interior del de seis',
    enunciado: 'Un cubo de 6 cubitos por arista se pinta por fuera y se separa. ¿Cuántos cubitos quedan sin pintura?',
    alternativas: alternativas('64', ['0', '125', '216', '96'], 'D'),
    datos: [D_CUBO, D_CLASES],
    solucion: [{ texto: 'Los de adentro forman un cubo de 6 − 2 = 4 por arista:', ecuacion: junto(['4 · 4 · 4 = ', dF('64')]) },
      { texto: '0 olvida los que no se ven; 125 quita una sola capa, 5 · 5 · 5; 216 son todos; 96 son los de una cara.' }],
    respuesta: [{ negrita: 'D' }, ', ', dF('64')] });
  EJ6.push({ nivel: 3, titulo: 'Las aristas del de cuatro',
    enunciado: 'Un cubo de 4 cubitos por arista se pinta por fuera y se separa. ¿Cuántos cubitos tienen exactamente dos caras pintadas?',
    alternativas: alternativas('24', ['8', '48', '32', '16'], 'B'),
    datos: [D_CUBO, D_CLASES],
    solucion: [{ texto: 'En cada una de las 12 aristas, sin las esquinas, quedan 2:', ecuacion: junto(['12 · 2 = ', dF('24')]) },
      { texto: '8 son las esquinas, con tres caras; 48 cuenta los 4 cubitos de cada arista; 32 cuenta 8 aristas de 4; 16 cuenta una cara de 4 por 4.' }],
    respuesta: [{ negrita: 'B' }, ', ', dF('24')] });
  EJ6.push({ nivel: 3, titulo: 'Una pila de seis pisos',
    enunciado: 'Contra una esquina hay una pila escalonada de 6 pisos: abajo 6 por 6, después 5 por 5, y así hasta 1 caja arriba. ¿Cuántas cajas hay?',
    alternativas: alternativas('91', ['36', '21', '216', '55'], 'E'),
    datos: [D_PILA],
    solucion: [{ texto: 'Piso por piso, también las tapadas:', ecuacion: junto(['36 + 25 + 16 + 9 + 4 + 1 = ', dF('91')]) },
      { texto: '36 cuenta solo el piso de abajo; 21 cuenta 1 + 2 + … + 6, como si cada piso fuera una fila; 216 es el cubo de 6; 55 deja fuera el piso de abajo, el de 6 por 6.' }],
    respuesta: [{ negrita: 'E' }, ', ', dF('91')] });
  EJ6.push({ nivel: 3, titulo: 'Desde una cara',
    enunciado: 'Un cubo de cubitos se pinta por fuera y se separa; 96 cubitos tienen exactamente una cara pintada. ¿Cuántos cubitos tenía el cubo?',
    alternativas: alternativas('216', ['64', '125', '96', '343'], 'C'),
    datos: [D_CUBO, D_CLASES],
    solucion: [{ texto: 'Los de una cara son 6 · (n − 2)². Entonces (n − 2)² = 96 ÷ 6 = 16, n − 2 = 4 y n = 6:', ecuacion: junto(['6 · 6 · 6 = ', dF('216')]) },
      { texto: '64 es el interior; 125 usa n = 5; 96 copia el dato; 343 usa n = 7.' }],
    respuesta: [{ negrita: 'C' }, ', ', dF('216')] });
  EJ6.push({ nivel: 3, titulo: 'Con algo de pintura',
    enunciado: 'Un cubo de 4 cubitos por arista se pinta por fuera y se separa. ¿Cuántos cubitos tienen al menos una cara pintada?',
    alternativas: alternativas('56', ['8', '96', '64', '24'], 'A'),
    datos: [D_CUBO, D_CLASES],
    solucion: [{ texto: 'Son todos menos los de adentro, que forman un cubo de 2 por arista:', ecuacion: junto(['64 − 2 · 2 · 2 = ', dF('56')]) },
      { texto: '8 son los de adentro o las esquinas; 96 cuenta los cuadraditos pintados, 6 · 16, y no los cubitos; 64 son todos; 24 son solo los de una cara.' }],
    respuesta: [{ negrita: 'A' }, ', ', dF('56')] });

  // ---------- Predice de la idea 6 ----------
  const PRED6 = 'Un cubo de madera de 4 cubitos por arista se pinta por fuera y se separa en sus 64 cubitos. ¿Cuántos quedan sin nada de pintura?';

  // «Así se resuelve» (tres tipos): una clase en un cubo, un bloque de cajas con las que no se ven y el cubo desde el
  // interior.
  const NOM_CLASE = { 0: 'sin pintura', 1: 'exactamente una cara pintada', 2: 'exactamente dos caras pintadas', 3: 'tres caras pintadas' };
  const CUENTA_CLASE = (n, k) => (k === 3 ? '8' : k === 2 ? `12 · (${n} − 2)` : k === 1 ? `6 · (${n} − 2)²` : `(${n} − 2)³`);
  function resuelveCub(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const n = r.ent(5, 9), k = r.de([0, 1, 2]), v = clase(n, k);
      return {
        enunciado: `Un cubo de madera de ${n} cubitos por arista se sumerge en pintura y se separa en sus ${n ** 3} cubitos. ¿Cuántos ${k === 0 ? 'quedan' : 'tienen'} ${NOM_CLASE[k]}?`,
        datos: [D_CUBO, D_CLASES],
        dibujo: cuboFig(n, `Un cubo de ${n} por ${n} por ${n} cubitos, pintado por fuera.`),
        pasos: [
          { tipo: 'pide', texto: `Piden los cubitos con ${NOM_CLASE[k]}.` },
          { tipo: 'datos', texto: `El cubo tiene ${n} cubitos por arista.` },
          { tipo: 'regla', texto: k === 0 ? 'Los de adentro forman un cubo de n − 2 por arista.' : k === 1 ? 'En cada cara, sin el borde, queda un cuadrado de n − 2 por lado.' : 'En cada arista, sin las dos esquinas, quedan n − 2.', ecuacion: CLASES_EC },
          { tipo: 'cuentas', texto: 'Con la arista:', ecuacion: junto([`${CUENTA_CLASE(n, k)} = `, dF(`${v}`)]) },
          { tipo: 'sentido', texto: `Las cuatro clases suman todo el cubo: ${clase(n, 0)} + ${clase(n, 1)} + ${clase(n, 2)} + 8 = ${n ** 3}.` },
        ],
        respuesta: [dF(`${v} cubitos`)],
      };
    }
    if (t === 1) {
      const a = r.ent(3, 6), b = r.ent(3, 6), h = r.ent(2, 4), tot = a * b * h, vis = a * b + (a + b - 1) * (h - 1);
      return {
        enunciado: `En un almacén, unas cajas cúbicas forman un bloque de ${h} pisos; cada piso tiene ${a} filas de ${b} cajas. ¿Cuántas cajas hay en total?`,
        datos: ['Un bloque se cuenta por pisos: cajas de un piso por número de pisos.'],
        dibujo: fig({ escena: 'cubos', cajas: true, cubos: (() => { const l = []; for (let k = 0; k < h; k++) for (let j = 0; j < a; j++) for (let i = 0; i < b; i++) l.push([i, j, k]); return l; })(), alt: `Un bloque de cajas de ${b} de largo, ${a} de ancho y ${h} pisos.` }),
        pasos: [
          { tipo: 'pide', texto: 'Piden todas las cajas, también las que no se ven.' },
          { tipo: 'datos', texto: `Cada piso es de ${a} por ${b}, y hay ${h} pisos.` },
          { tipo: 'regla', texto: 'Se cuenta un piso y se multiplica por los pisos.' },
          { tipo: 'cuentas', texto: 'Un piso y, después, todos:', ecuacion: junto([`${a} · ${b} = ${a * b}`, FL, `${h} · ${a * b} = `, dF(`${tot}`)]) },
          { tipo: 'sentido', texto: `En el dibujo se ven solo ${vis}: las demás están detrás o debajo, pero también son cajas.` },
        ],
        respuesta: [dF(`${tot} cajas`)],
      };
    }
    const m = r.ent(2, 7), n = m + 2, v = m ** 3;
    return {
      enunciado: `Un cubo de cubitos se pinta por fuera y se separa; ${v} cubitos quedan sin pintura. ¿Cuántos cubitos tiene una arista del cubo?`,
      datos: [D_CUBO, D_CLASES],
      dibujo: null,
      pasos: [
        { tipo: 'pide', texto: 'Piden los cubitos de una arista, n.' },
        { tipo: 'datos', texto: `Quedan ${v} sin pintura.` },
        { tipo: 'regla', texto: 'Los de adentro forman un cubo de n − 2 por arista.', ecuacion: junto(['sin pintura: (', dO('n'), ' − 2)³']) },
        { tipo: 'cuentas', texto: `Un número que, al cubo, da ${v}, y después se suman las dos capas:`, ecuacion: junto([`${m} · ${m} · ${m} = ${v}`, FL, `n = ${m} + 2 = `, dF(`${n}`)]) },
        { tipo: 'sentido', texto: `Se comprueba: (${n} − 2)³ = ${v}.` },
      ],
      respuesta: [junto('n = '), dF(`${n}`)],
    };
  }
  // «Ahora tú» de la idea 6. Tipos: sin pintura, dos caras, una cara, la pila escalonada y al menos una cara (examen).
  function casoClase6(k) {
    return function (r) {
      const n = k === 0 ? r.ent(5, 10) : r.ent(4, 10), v = clase(n, k); // sin pintura con n = 4 es la Predice
      const malos = [
        { id: 'ocultos', valor: k === 0 ? 0 : 6 * n * n, texto: k === 0 ? '0' : undefined, error: 'GE13', siFuera: k === 0 ? 'Desde afuera no se ven, pero los cubitos de adentro existen.' : 'Esa cuenta las caras que se ven por fuera, no los cubitos.' },
        { id: 'n1', valor: k === 0 ? (n - 1) ** 3 : k === 1 ? 6 * (n - 1) ** 2 : 12 * (n - 1), error: 'GE-RCF12', siFuera: 'Esa quita una sola capa. Hay pintura en las dos caras opuestas: se quitan 2 por arista.' },
        { id: 'n0', valor: k === 0 ? n ** 3 : k === 1 ? 6 * n * n : 12 * n, error: 'GE-RCF12', siFuera: 'Esa no quita los del borde, que tienen más caras pintadas.' },
        { id: 'otra', valor: clase(n, k === 2 ? 1 : 2), error: 'GE-RCF12', siFuera: 'Esa es otra clase de cubitos.' },
      ];
      return { pregunta: `Un cubo de ${n} cubitos por arista se pinta por fuera y se separa. ¿Cuántos cubitos ${k === 0 ? 'quedan' : 'tienen'} ${NOM_CLASE[k]}?`,
        datos: [D_CUBO, D_CLASES],
        opciones: ops(v, malos, x => `${x}`),
        solucion: { texto: k === 0 ? 'Los de adentro forman un cubo de n − 2 por arista.' : k === 1 ? 'En cada cara queda un cuadrado de n − 2 por lado.' : 'En cada arista quedan n − 2, sin las esquinas.', ecuacion: junto([`${CUENTA_CLASE(n, k)} = `, dF(`${v}`)]) } };
    };
  }
  const casoSin6 = casoClase6(0), casoDos6 = casoClase6(2), casoUna6 = casoClase6(1);
  function casoPila6(r) {
    const n = r.ent(3, 7), tot = sumaCuad(n);
    return { pregunta: `Contra una esquina hay una pila escalonada de ${n} pisos: abajo ${n} por ${n}, después ${n - 1} por ${n - 1}, y así hasta 1 caja arriba. ¿Cuántas cajas hay?`,
      datos: [D_PILA],
      dibujo: pilaFig(n, `Una pila escalonada de ${n} pisos contra una esquina.`),
      opciones: ops(tot, [
        { id: 'abajo', valor: n * n, error: 'GE13', siFuera: 'Esa cuenta solo lo que se ve desde arriba; debajo hay más cajas.' },
        { id: 'fila', valor: n * (n + 1) / 2, error: 'GE-RCF12', siFuera: 'Esa suma 1 + 2 + … como si cada piso fuera una fila. Cada piso es un cuadrado.' },
        { id: 'cubo', valor: n ** 3, error: 'GE-RCF12', siFuera: 'Esa toma la pila como un cubo lleno.' },
      ], x => `${x}`),
      solucion: { texto: 'Piso por piso, también las tapadas:', ecuacion: junto([`${cuadT(n)} = `, dF(`${tot}`)]) } };
  }
  function casoAlgo6(r) {
    const n = r.ent(3, 9), v = n ** 3 - (n - 2) ** 3;
    return { pregunta: `Un cubo de ${n} cubitos por arista se pinta por fuera y se separa. ¿Cuántos cubitos tienen al menos una cara pintada?`,
      datos: [D_CUBO, D_CLASES],
      opciones: ops(v, [
        { id: 'caras', valor: 6 * n * n, error: 'GE13', siFuera: 'Esa cuenta las caras de afuera, no los cubitos: un cubito de esquina tiene 3.' },
        { id: 'todos', valor: n ** 3, error: 'GE13', siFuera: 'Esos son todos; los de adentro no tienen pintura.' },
        { id: 'n1', valor: n ** 3 - (n - 1) ** 3, error: 'GE-RCF12', siFuera: 'Esa quita un interior de n − 1 por arista; el interior es de n − 2.' },
        { id: 'adentro', valor: (n - 2) ** 3, error: 'GE-RCF12', siFuera: 'Esos son los de adentro, los que no tienen pintura.' },
      ], x => `${x}`),
      solucion: { texto: 'Todos menos los de adentro:', ecuacion: junto([`${n}³ − (${n} − 2)³ = `, dF(`${v}`)]) } };
  }

  // ======================= En el mundo: el cubo de Rubik no tiene centro (idea 6) =======================
  // Encyclopaedia Britannica, «Rubik's Cube»: inventado en 1974 por Ernő Rubik; 26 piezas a la vista y un mecanismo al
  // centro. La pregunta usa el cubo de 5 por arista.
  const MUNDO_CUB = {
    hecho: 'El cubo de Rubik no tiene cubito en el centro',
    parrafos: [
      'El cubo de Rubik, inventado en 1974 por el húngaro Ernő Rubik, parece hecho de 3 · 3 · 3 = 27 cubitos. Pero si se desarma, el cubito del centro no está: en su lugar hay un mecanismo en forma de cruz que sostiene a los demás y los deja girar.',
      'El cubito del centro no se vería nunca, así que no hace falta fabricarlo. Las piezas que se mueven son las 26 que tienen alguna cara a la vista.',
    ],
    figura: cuboFig(3, 'Un cubo de 3 por 3 por 3 cubitos, como el cubo de Rubik.'),
    pregunta: {
      texto: 'Hay cubos de este tipo con 5 cubitos por arista. Si solo se fabrican las piezas que tienen alguna cara a la vista, ¿cuántas piezas lleva?',
      opciones: [
        { id: 'c', texto: '98', correcta: true },
        { id: 'todos', texto: '125', error: 'GE13', siFuera: '125 cuenta también los de adentro, que no se ven y no hace falta fabricar.' },
        { id: 'uno', texto: '124', error: 'GE-RCF12', siFuera: '124 quita solo el del centro. En el de 5, el interior es un cubo de 3 por arista.' },
        { id: 'caras', texto: '150', error: 'GE13', siFuera: '150 cuenta los cuadraditos de color de las 6 caras, no las piezas: una esquina tiene 3.' },
      ],
      porque: 'El interior es un cubo de 3 por arista, con 27 cubitos: 125 − 27 = 98.',
    },
    fuente: 'Encyclopaedia Britannica, «Rubik\'s Cube».',
  };

  const ideaCub = {
    id: 'cubos-ocultos',
    titulo: 'Los cubitos que no se ven',
    pregunta: '¿Cómo cuento los cubitos que no se ven?',
    temas: ['Conteo de cubos'],
    pieza: GR,
    aprendizaje: 'Los cubitos se cuentan por pisos, también los tapados; en un cubo pintado, se separan en clases según cuántas caras tocan la pintura.',
    actividad: 'Armar pilas escalonadas de cajas y contar las que quedan tapadas.',
    lee: {
      tarjetas: [
        { titulo: 'Cajas contra una esquina', texto: 'En una tienda apilan cajas cúbicas contra una esquina, en pisos. Cada piso tiene una caja menos por lado que el de abajo, como una escalera.',
          pieza: GR, dibujo: pilaFig(2, 'Una pila escalonada de 2 pisos contra una esquina: 2 por 2 abajo y 1 arriba.') },
        { titulo: 'Lo que no se ve', texto: 'Desde afuera se ven algunas caras, pero debajo y detrás hay cajas tapadas. Si una caja de arriba no se cae, es porque tiene otra debajo.' },
        { titulo: 'Contar por pisos', texto: 'Al número de pisos le decimos n. Contar piso por piso no deja ninguna caja fuera, aunque esté tapada.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el número de pisos. Compara las cajas que hay con las que se ven desde arriba.' },
      ],
    },
    ejemplos: EJ6,
    juega: {
      pieza: GR,
      consigna: 'Una pila escalonada de cajas contra la esquina de una tienda: cambia los pisos.',
      mision: { texto: 'Arma la pila escalonada que tiene 30 cajas.', logrado: v => v.n === 4,
        bien: 'Listo: 16 + 9 + 4 + 1 = 30, también las tapadas.' },
      voz: 'Cambia los pisos y cuenta también las tapadas.',
      leyenda: [
        { s: 'n', t: 'los pisos de la pila, en naranja' },
        { s: 'ocultas', t: 'las que no se ven desde arriba' },
      ],
      controles: [{ id: 'n', etiqueta: 'pisos', min: 1, max: 5, paso: 1, inicio: 2, unidad: '', decimales: 0, color: 'c-o' }],
      dibujo: v => ({ datos: { escena: 'cubos', cajas: true, cubos: pilaDe(v.n), alt: `Una pila escalonada de ${v.n} pisos contra una esquina.` }, estado: {} }),
      lectura: v => [dO(`n = ${v.n}`), SEP, `cajas = ${sumaCuad(v.n)}`, SEP, `ocultas = ${sumaCuad(v.n) - v.n * v.n}`],
      minimo: 3,
    },
    predice: {
      pregunta: PRED6,
      datos: ['El cubo tiene 4 cubitos por arista.', 'Se pinta solo por fuera, en sus 6 caras.'],
      voz: 'En el juego contaste por pisos las cajas tapadas. Este cubo también va por pisos.',
      opciones: [
        { id: 'c', texto: '8', correcta: true },
        { id: 'cero', texto: '0', error: 'GE13', siFuera: 'Desde afuera todos parecen pintados, pero adentro hay cubitos que no tocan ninguna cara.' },
        { id: 'n1', texto: '27', error: 'GE-RCF12', siFuera: '27 quita una sola capa, 3 · 3 · 3. La pintura entra por las dos caras opuestas: se quitan 2 por arista.' },
        { id: 'aristas', texto: '24', error: 'GE-RCF12', siFuera: '24 son los de dos caras pintadas, en las aristas. Los sin pintura están adentro.' },
      ],
      dibujo: cuboFig(4, 'Un cubo de madera de 4 por 4 por 4 cubitos, pintado por fuera.'),
      revelar: fig({ escena: 'pisos', pisos: pisosDe(4, 'seguro'), alt: 'Los 4 pisos del cubo vistos desde arriba; en los dos del medio, el cuadrado de 2 por 2 del centro va marcado: 8 cubitos sin pintura.' }),
      coincide: 'Coincide: los de adentro forman un cubo de 2 por arista, 8 cubitos.',
      noCoincide: 'Revisemos: los pisos de arriba y de abajo tocan la pintura. En los dos del medio quedan 2 · 2 sin pintura: 8 en total.',
    },
    mira: {
      haz: ['Mira arriba y abajo', 'Mira los pisos del medio', 'Cuenta el cubo escondido', 'Reparte los demás cubitos'],
      pieza: GR,
      datos: { escena: 'pisos', pisos: pisosDe(4, 'dato', k => (k === 0 ? 'arriba' : k === 3 ? 'abajo' : { t: `piso ${k + 1}`, papel: 'dato', desde: 2 })),
        nota: [{ t: 'pisos 2 y 3: 2 · 2 · 2 = 8', papel: 'seguro', desde: 3 }], notas: 1, alt: 'Los 4 pisos del cubo vistos desde arriba; en los dos del medio, el cuadrado de 2 por 2 del centro en naranja.' },
      voz: 'Piso por piso, los de adentro.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El cubo tiene 4 pisos de 4 · 4 cubitos.', ecuacion: junto([dO('n'), ' = 4', FL, '4 · 4 · 4 = 64']) },
        { estado: { corte: 1 }, texto: 'El piso de arriba y el de abajo tocan la pintura en todos sus cubitos.' },
        { estado: { corte: 2 }, texto: 'En los dos pisos del medio, el borde toca las caras de los lados; queda sin pintura el cuadrado de 2 por 2 del centro.', ecuacion: junto('4 − 2 = 2') },
        { estado: { corte: 3 }, texto: 'Dos pisos de 2 · 2: un cubo de 2 por arista.', ecuacion: junto('2 · 2 · 2 = 8') },
        { estado: { corte: 4 }, texto: 'Los demás tocan pintura: las 8 esquinas, tres caras; en cada una de las 12 aristas, sin esquinas, 2 con dos caras; en cada una de las 6 caras, sin borde, 2 · 2 con una.',
          ecuacion: junto(['dos caras 12 · 2 = 24', SEP, 'una cara 6 · 4 = 24', SEP, '8 + 24 + 24 + 8 = 64']) },
      ],
    },
    regla: {
      texto: 'Un cubo se cuenta por pisos, y cada piso es un cuadrado. Pintado por fuera, los que no tocan ninguna cara forman un cubo con 2 cubitos menos por arista, uno por lado. Las 8 esquinas tienen tres caras pintadas; en cada arista, sin sus esquinas, los cubitos tienen dos; en cada cara, sin su borde, tienen una.',
      ecuacion: [junto(['sin pintura = (', dO('n'), ' − 2)³']), RL, junto(['1 cara = 6 · (', dO('n'), ' − 2)²']), RL, junto(['2 caras = 12 · (', dO('n'), ' − 2)']), RL, junto('3 caras = 8')],
      condicion: 'n es 2 o más y se pintan las seis caras. Si una cara queda sin pintar, se cuenta de nuevo.',
      voz: 'Quita una capa por cada lado.',
    },
    mundo: MUNDO_CUB,
    resuelve: { pieza: GR, generar: resuelveCub },
    ahoraTu: {
      pieza: GR,
      voz: 'Piensa también en los de adentro.',
      generar(s) { return conCuatro([casoSin6, casoDos6, casoUna6, casoPila6, casoAlgo6][s % 5], azar(s + 7), firmasDe(EJ6, [PRED6])); },
    },
  };

  // ======================= Laboratorio: juego libre, sin preguntas =======================
  // Mesa 3D (de la versión 0.2.0, sin cambios): sus cuatro colores nombran las cuatro clases de cubitos.
  const CLASE = { 3: { texto: 'esquinas', color: 'h' }, 2: { texto: 'aristas', color: 'o' }, 1: { texto: 'caras', color: 'i' }, 0: { texto: 'interior', color: 'd' } };
  // ---------- El cubo pintado que se abre (laboratorio 3D, ronda 4: exploración libre, sin predicciones) ----------
  // Clases y caras pintadas las calcula nucleo/solidos3d.js (cubitos, porClase) a través de la pieza geo-cubitos-3d:
  // los retos cuentan lo mismo que se dibuja (regla 1). Abrir es un control, no una animación.
  const S3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/solidos3d.js') : self.Solidos3D);
  const clases3 = n => S3().porClase(n);
  const mesaAbre3d = {
    id: 'cubo-abierto-3d', titulo: 'El cubo pintado que se abre', pieza: 'geo-cubitos-3d',
    consigna: 'Gira el cubo con el dedo y ábrelo para ver los cubitos de adentro. Deja una sola clase y cuéntala.',
    controles: [
      // Sin color: los cuatro colores ya nombran las cuatro clases de cubitos (regla 4).
      { id: 'n', etiqueta: 'lado del cubo', min: 2, max: 5, paso: 1, inicio: 3, decimales: 0 },
      { id: 'abrir', etiqueta: 'abrir', min: 0, max: 100, paso: 25, inicio: 0, unidad: '%', decimales: 0 },
      { id: 'ver', etiqueta: 'A la vista', opciones: [{ valor: 'todas', texto: 'todo' }, { valor: '3', texto: '3 caras' }, { valor: '2', texto: '2 caras' }, { valor: '1', texto: '1 cara' }, { valor: '0', texto: 'ninguna' }] },
    ],
    dibujo: v => ({ datos: { n: v.n, abrir: v.abrir / 100, ver: v.ver }, estado: {} }),
    lectura: v => {
      const c = clases3(v.n), col = k => `c-${CLASE[k].color}`;
      return v.ver === 'todas' ? [`${v.n ** 3} = `, ...[3, 2, 1, 0].flatMap((k, i) => [...(i ? [' + '] : []), { v: col(k), t: `${c[k]}` }])]
        : [{ v: col(+v.ver), t: `${CLASE[v.ver].texto}: ${c[+v.ver]}` }, SEP, `de ${v.n ** 3} cubitos`];
    },
    invitaciones: [
      { texto: 'Abre el cubo de lado 3 y encuentra el cubito que no tiene pintura.',
        logrado: v => v.n === 3 && v.abrir >= 50 && (v.ver === '0' || v.ver === 'todas'),
        bien: 'Uno solo, en el centro: cerrado no se ve. Se cuenta abriendo o razonando.',
        pista: 'Deja el lado en 3 y abre el cubo al menos a la mitad.' },
      { texto: 'En el cubo de lado 5, deja a la vista solo los de dos caras pintadas.',
        logrado: v => v.n === 5 && v.ver === '2',
        bien: '36: tres por cada una de las 12 aristas. ¿Vale 12(n − 2) para todo lado?' },
      { texto: 'Busca un lado con más cubitos sin pintar que esquinas.',
        logrado: v => clases3(v.n)[0] > clases3(v.n)[3],
        bien: 'Lado 5: 27 contra 8. El interior crece al cubo; las esquinas no cambian.',
        pista: 'Sube el lado y compara los números verde y rojo de la lectura.' },
      { texto: 'Guarda dos cubos abiertos de distinto lado mostrando solo las esquinas.',
        logrado: (v, guardados) => v.ver === '3' && v.abrir > 0 && guardados.some(g => g.ver === '3' && g.abrir > 0 && g.n !== v.n),
        bien: 'Siempre 8: un cubo tiene 8 vértices, sea cual sea su lado.' },
    ],
  };


  // Mesa de baldosas (idea 1), más rica que su idea: rectángulos de cualquier tamaño, con o sin hueco al centro.
  const celdasLibres = v => rect(v.f, v.c).filter(([c, r]) => !(v.hueco === 'si' && v.f >= 3 && v.c >= 3 && c === Math.floor((v.c - 1) / 2) && r === Math.floor((v.f - 1) / 2)));
  const mesaBaldosas = {
    id: 'baldosas-libres', titulo: 'Baldosas libres', pieza: GR,
    consigna: 'Cambia las filas y las columnas de baldosas, y quita o pon la del centro. Mira las uniones y el borde.',
    controles: [
      { id: 'f', etiqueta: 'filas', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0 },
      { id: 'c', etiqueta: 'columnas', min: 1, max: 6, paso: 1, inicio: 3, unidad: '', decimales: 0 },
      { id: 'hueco', etiqueta: 'baldosa del centro', opciones: [{ valor: 'no', texto: 'puesta' }, { valor: 'si', texto: 'quitada' }] },
    ],
    dibujo: v => ({ datos: { escena: 'baldosas', celdas: celdasLibres(v), uniones: true, alt: `Baldosas cuadradas en ${v.f} filas y ${v.c} columnas${v.hueco === 'si' && v.f >= 3 && v.c >= 3 ? ', sin la del centro' : ''}; las uniones en turquesa.` }, estado: {} }),
    lectura: v => { const cs = celdasLibres(v); return [dO(`N = ${cs.length}`), SEP, dI(`E = ${unionesDe(cs)}`), SEP, `borde: ${ladosDe(cs)} lados`]; },
    invitaciones: [
      { texto: 'Con 12 baldosas, arma el rectángulo de borde más corto.', logrado: v => v.f * v.c === 12 && v.hueco !== 'si' && 2 * (v.f + v.c) === 14,
        bien: '3 por 4: el más parecido a un cuadrado tiene más uniones.' },
      { texto: 'Quita la baldosa del centro y mira cuánto crece el borde.', logrado: v => v.hueco === 'si' && v.f >= 3 && v.c >= 3,
        bien: 'Crece 4 lados: el hueco tiene su propio borde.' },
      { texto: 'Guarda dos rectángulos con el mismo borde y distinto número de baldosas.',
        logrado: (v, guardados) => v.hueco !== 'si' && guardados.some(g => g.hueco !== 'si' && g.f + g.c === v.f + v.c && g.f * g.c !== v.f * v.c),
        bien: 'El borde depende de filas más columnas; lo que cubren, de filas por columnas.' },
    ],
  };
  // Mesa del abanico (idea 4): rayos y transversales libres.
  const mesaAbanico = {
    id: 'abanico-libre', titulo: 'Abanico libre', pieza: GR,
    consigna: 'Cambia los rayos y las transversales del abanico. Busca abanicos distintos con los mismos triángulos.',
    controles: [
      { id: 'r', etiqueta: 'rayos', min: 2, max: 8, paso: 1, inicio: 4, unidad: '', decimales: 0, color: 'c-o' },
      { id: 't', etiqueta: 'transversales', min: 1, max: 4, paso: 1, inicio: 1, unidad: '', decimales: 0, color: 'c-i' },
    ],
    dibujo: v => ({ datos: { escena: 'abanico', r: v.r, t: v.t, alt: `Un abanico de ${v.r} rayos cortados por ${v.t} transversales.` }, estado: {} }),
    lectura: v => [dO(`r = ${v.r}`), SEP, dI(`t = ${v.t}`), SEP, `triángulos = ${v.t * par(v.r)}`],
    invitaciones: [
      { texto: 'Consigue 42 triángulos.', logrado: v => v.t * par(v.r) === 42, bien: '7 rayos dan 21 parejas, y 2 transversales las repiten.' },
      { texto: 'Con una sola transversal, pasa de 20 triángulos con los menos rayos.', logrado: v => v.t === 1 && par(v.r) > 20 && par(v.r - 1) <= 20,
        bien: '7 rayos: 21 parejas; con 6 eran 15.' },
      { texto: 'Guarda dos abanicos distintos con los mismos triángulos.',
        logrado: (v, guardados) => guardados.some(g => g.t * par(g.r) === v.t * par(v.r) && g.r !== v.r),
        bien: 'Menos rayos con más transversales pueden dar lo mismo.' },
    ],
  };
  // Mesa de la ventana (idea 5): más filas que en su idea y un vidrio con estrella que se mueve.
  const mesaVentana = {
    id: 'ventana-libre', titulo: 'Ventana libre', pieza: GR,
    consigna: 'Cambia la ventana y mueve la estrella. Compara todos los rectángulos con los que tienen la estrella.',
    controles: [
      { id: 'f', etiqueta: 'filas', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0, color: 'c-o' },
      { id: 'c', etiqueta: 'columnas', min: 1, max: 6, paso: 1, inicio: 3, unidad: '', decimales: 0, color: 'c-i' },
      { id: 'e', etiqueta: 'estrella en la columna', min: 1, max: 6, paso: 1, inicio: 1, unidad: '', decimales: 0 },
    ],
    dibujo: v => ({ datos: { escena: 'ventana', f: v.f, c: v.c, colores: true, estrella: [Math.min(v.e, v.c) - 1, 0], alt: `Una ventana de ${v.f} filas y ${v.c} columnas, con una estrella en la fila de arriba.` }, estado: {} }),
    lectura: v => [pl(rects(v.f, v.c), 'rectángulo', 'rectángulos'), SEP, `${conVidrio(v.f, v.c, Math.min(v.e, v.c) - 1, 0)} con la estrella`],
    invitaciones: [
      { texto: 'Arma una ventana con 100 rectángulos.', logrado: v => rects(v.f, v.c) === 100, bien: '4 por 4: 10 parejas en cada sentido.' },
      { texto: 'Pon la estrella donde la tengan más rectángulos.', logrado: v => { const k = conVidrio(v.f, v.c, Math.min(v.e, v.c) - 1, 0); return v.c >= 3 && Array.from({ length: v.c }, (_, i) => conVidrio(v.f, v.c, i, 0)).every(x => x <= k); },
        bien: 'Al medio: tiene listones a los dos lados para elegir.' },
      { texto: 'Con 3 filas, pasa de 100 rectángulos.', logrado: v => v.f === 3 && rects(v.f, v.c) > 100, bien: '3 por 6: 6 parejas por 21, son 126.' },
    ],
  };

  return {
    unidad: 'geometria.razonamiento-con-figuras',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-razona.js', '/nucleo/solidos3d.js', '/nucleo/kit/piezas/geo-cubitos-3d.js', '/app/sala/holo-plano.js', '/contenido/escenas/geometria/razonamiento-con-figuras.js'],
    historia: {
      texto: 'George Pólya, un matemático húngaro, publicó en 1945 «Cómo plantear y resolver problemas». Su consejo central: antes de calcular, entender qué se pide y preguntarse si se conoce un problema parecido ya resuelto. Contar tramos, triángulos y rectángulos es el mismo problema disfrazado: contar parejas.',
      pregunta: '¿Qué tienen en común contar tramos, triángulos y rectángulos?',
      fuente: { titulo: 'MacTutor History of Mathematics, «George Pólya» (Universidad de St Andrews)', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Polya/' },
    },
    // Tabla de letras (propuesta §5): cada letra con un solo significado en la unidad.
    letras: { 'ℓ': 'el lado de cada baldosa', N: 'el número de baldosas', E: 'el número de uniones', P: 'el perímetro, el largo del borde',
      n: 'el lugar de una figura en una serie; en los cubos, los cubitos por arista', k: 'el ciclo de un rasgo: cada cuántas figuras se repite', q: 'el cociente de una división',
      a: 'la punta izquierda de una tarjeta (o la esquina de arriba a la izquierda)', b: 'la punta derecha de una tarjeta', c: 'la punta de arriba de una tarjeta', d: 'la cuarta esquina de una tarjeta cuadrada',
      p: 'el número de puntos o paraderos en una recta', r: 'el número de rayos de un abanico', t: 'el número de transversales',
      h: 'el número de líneas o listones horizontales', v: 'el número de líneas o listones verticales', R: 'el número de rectángulos' },
    // Glosario (docs/teoria.md, 4d): lo que este tema estrena. Perímetro, cubo, arista y cara vienen de unidades
    // anteriores. Ningún ejemplo trae la respuesta de una predicción (150 cm; flecha a la izquierda con 1 raya; 11; 10;
    // 60; 8).
    glosario: [
      // Idea 1.
      { termino: 'baldosa', formas: ['baldosa', 'baldosas'], def: 'Pieza plana, casi siempre cuadrada, de cerámica o de piedra, para cubrir pisos y paredes.',
        simple: 'Un cuadrado de cerámica para el piso.',
        ejemplos: ['El piso de la cocina tiene baldosas de 30 cm.', 'Cuatro baldosas en cuadrado tienen 4 uniones.', 'Una baldosa sola tiene 4 lados de borde.'] },
      { termino: 'unión', formas: ['unión', 'uniones'], def: 'En una figura de piezas cuadradas, lado que comparten dos piezas vecinas: queda adentro y no es parte del borde.',
        simple: 'El lado donde se tocan dos piezas.',
        ejemplos: ['Tres baldosas en fila tienen 2 uniones.', 'Cada unión esconde dos lados.', 'En una L de 4 baldosas hay 3 uniones.'] },
      { termino: 'mayólica', formas: ['mayólica', 'mayólicas'], def: 'Baldosa de cerámica vidriada y decorada, para paredes.',
        simple: 'Una baldosa brillante y pintada, para la pared.',
        ejemplos: ['El baño tiene mayólicas blancas.', 'Las mayólicas de la iglesia tienen dibujos azules.', 'Una mayólica rota se cambia por otra igual.'] },
      // Idea 2.
      { termino: 'cenefa', formas: ['cenefa', 'cenefas'], def: 'Franja decorativa que se repite a lo largo de una pared, un piso o una tela.',
        simple: 'Una franja de adorno que se repite.',
        ejemplos: ['La cenefa de la cocina va a la altura del lavadero.', 'Una cenefa de flores bordea el mantel.', 'En la cenefa, el dibujo se repite cada pocas mayólicas.'] },
      { termino: 'ciclo', formas: ['ciclo', 'ciclos'], def: 'Número de figuras de una serie después del cual un rasgo vuelve a repetirse igual.',
        simple: 'Cada cuántas figuras se repite algo.',
        ejemplos: ['Las rayas 1, 2, 3, 1, 2, 3 tienen ciclo 3.', 'Los días de la semana tienen ciclo 7.', 'Dos rasgos con ciclos 4 y 6 coinciden cada 12.'] },
      { termino: 'analogía', formas: ['analogía', 'analogías'], def: 'Comparación «A es a B como C es a…»: el cambio de A a B se repite desde C.',
        simple: 'Hacer con C lo mismo que se hizo de A a B.',
        ejemplos: ['Mano es a guante como pie es a zapato.', 'Si de A a B la flecha da media vuelta, de C a D también.', 'En una analogía no se copia B: se copia el cambio.'] },
      // Idea 3.
      { termino: 'distribución', formas: ['distribución', 'distribuciones'], def: 'Figuras con números en lugares fijos, unidos por una misma regla que se cumple en todas.',
        simple: 'Varias figuras con números que siguen la misma regla.',
        ejemplos: ['En una distribución de triángulos, el centro sale de las puntas.', 'Con la regla a + b + c, las puntas 1, 2 y 3 dan 6.', 'La regla de una distribución se prueba en todas las figuras.'] },
      { termino: 'candidata', formas: ['candidata', 'candidatas'], def: 'Cada una de las reglas posibles entre las que se elige la que cumple en todas las figuras.',
        simple: 'Una de las reglas que podría ser la buena.',
        ejemplos: ['Hay tres reglas candidatas para el centro.', 'Una candidata que falla en una tarjeta se descarta.', 'Si dos candidatas cumplen en todas, faltan datos.'] },
      { termino: 'contraejemplo', formas: ['contraejemplo', 'contraejemplos'], def: 'Caso en que una regla no se cumple, y que basta para descartarla.',
        simple: 'Un caso que muestra que una regla falla.',
        ejemplos: ['El 2 es un contraejemplo de «todos los primos son impares».', 'Una tarjeta donde la regla no da el centro es un contraejemplo.', 'Neptuno fue un contraejemplo para una regla de los planetas.'] },
      // Idea 4.
      { termino: 'tijeral', formas: ['tijeral', 'tijerales'], def: 'Armazón de maderos en forma de triángulo que sostiene un techo inclinado.',
        simple: 'Los palos en triángulo que sostienen el techo.',
        ejemplos: ['El carpintero arma el tijeral antes de poner las calaminas.', 'El tijeral se apoya en las dos paredes.', 'Un tijeral con una viga forma varios triángulos.'] },
      { termino: 'abanico', formas: ['abanico', 'abanicos'], def: 'Rayos que salen de un mismo punto; con una transversal que los corta, forman triángulos.',
        simple: 'Líneas que salen todas de un mismo punto.',
        ejemplos: ['Un abanico de 3 rayos con una base forma 3 triángulos.', 'Las varillas de un abanico de papel salen del mismo clavo.', 'Cada pareja de rayos del abanico es un triángulo.'], ver: ['transversal'] },
      { termino: 'transversal', formas: ['transversal', 'transversales'], def: 'Línea que corta a todos los rayos de un abanico y forma, con cada pareja de ellos, un triángulo.',
        simple: 'Una línea que cruza todos los rayos.',
        ejemplos: ['Con 2 transversales, cada pareja de rayos forma 2 triángulos.', 'La viga del tijeral es una transversal.', 'Una transversal debe cortar todos los rayos.'], ver: ['abanico'] },
      // Idea 5.
      { termino: 'listón', formas: ['listón', 'listones'], def: 'Tira larga y delgada de madera u otro material, como las que separan los vidrios de una ventana.',
        simple: 'Una tira delgada de madera.',
        ejemplos: ['La ventana tiene listones de madera entre los vidrios.', 'Con 3 listones horizontales hay 3 parejas.', 'El marco cuenta como listón al contar rectángulos.'] },
      { termino: 'rango', formas: ['rango', 'rangos'], def: 'En una hoja de cálculo, grupo rectangular de celdas que se selecciona de una vez.',
        simple: 'Un rectángulo de celdas en una hoja de cálculo.',
        ejemplos: ['El rango A1:B3 tiene 6 celdas.', 'Para sumar una columna se selecciona su rango.', 'Un rango puede ser de una sola celda.'] },
      // Idea 6.
      { termino: 'cubito', formas: ['cubito', 'cubitos'], def: 'Cada uno de los cubos pequeños e iguales que forman un cubo o un bloque mayor.',
        simple: 'Un cubo chico, pieza de uno grande.',
        ejemplos: ['Un cubo de 3 por arista tiene 27 cubitos.', 'Los cubitos de las esquinas tienen 3 caras a la vista.', 'Un cubito de adentro no se ve desde afuera.'] },
      { termino: 'pila escalonada', formas: ['pila escalonada', 'pilas escalonadas'], def: 'Pila de cajas en pisos donde cada piso tiene una caja menos por lado que el de abajo.',
        simple: 'Cajas apiladas en escalera.',
        ejemplos: ['Una pila escalonada de 2 pisos tiene 4 + 1 = 5 cajas.', 'En una pila escalonada, las cajas de abajo quedan tapadas.', 'Las latas del supermercado a veces forman pilas escalonadas.'] },
    ],
    laboratorio: [mesaAbre3d, mesaBaldosas, mesaAbanico, mesaVentana],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'cubo-abierto-3d': ['cubos-ocultos'],
      'baldosas-libres': ['perimetro'],
      'abanico-libre': ['conteo-de-triangulos'],
      'ventana-libre': ['conteo-de-cuadrilateros'],
    },
    ideas: [ideaPer, ideaSer, ideaDis, ideaPar, ideaRec, ideaCub],
  };
});
