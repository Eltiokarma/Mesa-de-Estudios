/*
 * Teoría de «Magnitudes y unidades» (fisica.magnitudes-y-vectores; el id es el de antes del 16 nov, cuando la unidad
 * se partió en dos y los vectores pasaron a fisica/vectores.js). Molde de docs/teoria.md y contrato «se entiende sin
 * profesor» (docs/plan-calidad.md). Ideas: cambiar de unidad, áreas y volúmenes (aprobada por Gerson el 16 nov) y
 * dimensiones; las tres con 15 ejemplos resueltos (pestaña «Ejemplos»).
 * REGLA DE COLORES DE LA UNIDAD: un color fijo por magnitud (docs/molde-unidad.md §5b; Gerson, mesa de revisión, 17 nov,
 * que reemplaza «un color por papel en cada ejercicio»). Cada magnitud tiene un solo color en el juego, la figura, la
 * fórmula, los datos, los ejemplos, «Ahora tú» y la práctica (plantillas/conversion-unidades y areas-volumenes), elegido
 * por su papel más común, y la respuesta va en el color de su magnitud:
 *   Ideas 1 y 2 (cambiar de unidad, áreas y volúmenes). Una conversión tiene tres magnitudes:
 *     - lo que te dan, naranja (c-o): la cantidad dada en cualquier unidad (54 km/h y, reescrita, 15 m/s; 1 min y 60 s),
 *       el alto h del poste, el lado del piso, los largos de una caja y lo que sale a mitad de camino para usarse
 *       como dato (el área de una loseta, el volumen de un adobe). Si hay dos datos (densidad y volumen), los dos.
 *     - el factor que vale 1, turquesa (c-i): 1000 m / 1 km, (100 cm)² = 10 000 cm². Nunca otra cosa: un tiempo que
 *       multiplica (d = v · t) es un dato, naranja.
 *     - lo que se pide, violeta (c-f): la cantidad convertida y la respuesta; también esa misma magnitud escrita en otra
 *       unidad antes del último factor (los 10 m/s del corredor, los 108 m³ de la piscina, los 24 mg/mL del jarabe),
 *       el área A del piso y el volumen de la caja en el juego y la figura (fis-area).
 *   Idea 3 (dimensiones):
 *     - la dimensión de cada magnitud con nombre (d, t, v, a, m, F, P, ρ, g, h, E, V), naranja, también cuando es la
 *       que se pide (ejemplos 1, 3, 4 y 5) y en la figura (F y P de fis-objeto, la balanza fis-balanza-dim);
 *     - el área A, violeta, como en la idea 2 (donde es lo que se pide): su dimensión L² y su rótulo en la figura;
 *     - la incógnita, violeta: k, una constante (k₁, k₂, G) o un exponente (x, y), con su dimensión o su valor; el «?»
 *       de la balanza; y el veredicto de «¿cuadra?» (Sí / No). Las constantes de una suma se llaman k₁ y k₂ (antes
 *       A y B: la A ya es el área; una letra, un significado).
 *   El carmín (c-h) queda para ángulos y en esta unidad no hay; el verde (c-d) tampoco se usa (junto al naranja no se
 *   distingue con protanopía, 0,010): el veredicto de la balanza va en tinta. La letra o el rótulo dicen cuál es cada
 *   variable; el color guía. Lo comprueba contenido/teoria/fisica/magnitudes-y-vectores.test.js («un color por
 *   magnitud»): cada ficha de color lleva su magnitud (m: 'dada', 'factor', 'pedida', 'magnitud', 'área',
 *   'incógnita', 'veredicto') y la prueba falla si una cambia de color o si aparece una ficha sin magnitud.
 * Letras (una letra, un significado en la unidad; 17 nov): P es la presión; la potencia se escribe Pot, como en las
 * academias; T es el período del péndulo (choca con la dimensión T: se avisa); q es la cantidad de movimiento (práctica).
 * Todo ejercicio da sus datos en el campo `datos`, una línea por dato (contrato, punto 13; Gerson, 16 nov: «todos los
 * datos deben darse, incluso las fórmulas… criterio, no memoria»): las equivalencias (1 km = 1000 m), la fórmula que se
 * usa (A = largo × ancho, ρ = m / V) y, en dimensiones, las unidades o dimensiones de lo que no se pide, qué quieren
 * decir los corchetes y el punto, y la regla de los exponentes. En áreas y volúmenes se da la equivalencia de largo
 * (1 m = 100 cm): elevarla al cuadrado o al cubo es lo que se aprende. Los datos no hacen un paso ni descartan una
 * opción: nada de «½ no tiene dimensión» donde eso es lo que se juzga, ni la dimensión ya escrita de lo que se pide.
 * La figura de un ejemplo muestra el planteamiento, nunca la respuesta (17 nov): la balanza va sin veredicto y la
 * combi, sin los tramos que dan la rapidez pedida.
 * Notación de los libros (contrato, punto 13): el péndulo es T = 2π·√(L/g), con T el período y L el largo; donde la
 * letra choca con la dimensión (T, L), los datos lo avisan sin escribir la dimensión.
 * Códigos de error (hipótesis, sin dato empírico propio; matriz: «confundir dimensiones con unidades»):
 *   DIM-UNIDAD toma la unidad por la dimensión · DIM-INVERSA invierte el despeje · DIM-TERMINO copia la del otro lado
 *   DIM-EXPONENTE olvida que una potencia repite las fichas
 *   CONV-UNO un solo factor · CONV-INVERSO factor al revés · CONV-CUADRADO olvida elevar el factor
 *   CONV-CUBO eleva al cubo un factor de área (o al cuadrado uno de volumen) · CONV-PREFIJO confunde el valor de un prefijo
 *   DIM-UNO cree que basta un término · DIM-SUMA suma las dimensiones · DIM-NUMERO cree que un número suelto cambia la dimensión
 *   CONV-SIN-FACTOR cambia la unidad sin el factor · DIM-INTUICION mete en la fórmula una magnitud porque «influye» («En el mundo»)
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de la mesa 3D se pide al usarlo: en la app llega por `requiere` (window.Unidades3d).
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../nucleo/unidades3d.js') : root.Unidades3d));
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, unidades3d) {
  'use strict';
  // Números de 4 cifras sin espacio (RAE y SI: 3400, pero 12 000), igual que los escritos a mano.
  const f = (n, d = 2) => Kit.formatear(n, d).replace(/^(−?\d) (\d{3})(?=,|$)/, '$1$2');
  // Para los distractores muy chicos (2,5 ÷ 10 000): las cifras que hagan falta, no un redondeo a 4 decimales.
  const fc = n => f(n, Math.abs(n) >= 1 || n === 0 ? 3 : Math.min(8, 2 - Math.floor(Math.log10(Math.abs(n)))));
  const k = { v: 'c-f', t: 'k', m: 'incógnita' };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  // La correcta primero; los distractores que repiten un texto o no son finitos se descartan.
  function opciones(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (typeof d.valor === 'number' && !Number.isFinite(d.valor)) continue;
      const txt = fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      ops.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera });
    }
    return ops.slice(0, 4);
  }

  // ---------- Idea 1: cambiar de unidad cambia el número, no la magnitud ----------
  // Rehecha el 16 nov contra el contrato «se entiende sin profesor» (docs/plan-calidad.md): Gerson pidió un poste de
  // luz medido con reglas de distintas escalas, en SVG (pieza fis-medida). Antes era una barra sobre una recta que
  // cambiaba de regla al cambiar de unidad, y así no se podía comparar.
  // Cambia: el alto del poste · Permanece: el poste es uno solo y las tres reglas lo miden juntas ·
  // Progresa: los tres números a la vez (6,5 m, 65 dm, 650 cm) · Se reserva: la conversión de km/h a m/s ·
  // Debe verse: el mismo alto con tres números; la regla más fina da el número más grande.
  const POSTE = 8;   // m: los postes de alumbrado de baja tensión suelen medir unos 8 m
  // Largos creíbles para los ejercicios de la idea 1 (contrato, punto 10: nada de lápices de 2,5 m).
  const LARGOS = [{ que: 'Una puerta', m: 2.1 }, { que: 'Una pizarra', m: 2.4 }, { que: 'Un poste de luz', m: 8.5 },
    { que: 'Una cancha de vóley', m: 18 }, { que: 'Un estudiante', m: 1.65 }];
  // Valores de los ejercicios: rapideces de carretera (sin 72 km/h, el de «Predice»; sin 108: un bus no va tan
  // rápido), clases de 40 a 90 minutos y pastillas en mg.
  const RAPIDECES = [36, 54, 90], RAPIDECES_MS = [5, 10, 15, 25], PASTILLAS = [250, 400, 500, 750];
  const CLASES = [40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90];
  const MILI = '1 g = 1000 mg (m, mili: una milésima)';
  // Un valor de la lista distinto del que «Ahora tú» saca con la misma semilla (su primer azar es r.de(xs)).
  const otro = (xs, s) => xs[(Math.floor(azar(s)() * xs.length) + 1 + Math.floor(azar(s + 900)() * (xs.length - 1))) % xs.length];
  const MISION = 6.5;
  const Lp = { v: 'c-o', t: 'h', m: 'dada' };
  const medida = L => ({ datos: { objeto: 'poste', alto: L, max: 10, color: 'o', variable: 'h' }, estado: {} });
  // Lo que avanza en cada segundo a 72 km/h: tramos de 20 m (se calcula: 72 · 1000 / 3600).
  const V_KMH = 72, V_MS = V_KMH * 1000 / 3600;
  // La combi en su pista (pieza fis-combi): dónde está en cada segundo. segundos: 0 la deja en la partida.
  const pista = (segundos, v = V_MS) => ({ v, segundos, max: Math.max(100, Math.ceil(5 * v / 20) * 20), paso: 10, numero: 20, color: 'o' });
  // Ejemplos resueltos de «Cambiar de unidad» (pestaña «Ejemplos», Gerson 16 nov): 3 niveles × 5, resueltos enteros.
  // Colores: la regla de la cabecera (lo que te dan naranja, el factor turquesa, lo que se pide violeta). Cada
  // ejemplo trae sus equivalencias y su fórmula en `datos` (contrato, punto 13), también la regla de las potencias de
  // 10 donde se usa. El ÷ 3,6 no se da por sabido: se hace con 1000 y 3600 o se dice de dónde sale. Niveles (17 nov,
  // auditoría): N1, un factor; N2, dos factores o dos pasos; N3, tres pasos o más, o el error típico del examen.
  // Las figuras muestran el planteamiento, no el resultado: la combi sin sus tramos y las rapideces sin barras medidas.
  // Cuentas recalculadas con un script aparte, fuera del repo (17 nov): 105/1000, 3,4·1000, 45/60, 12·1000, 72·60;
  // 90·1000/3600, 10·3600/1000, 24·60·60, 3·3600/1000, 70·10⁻⁶; 3·10⁸·60/10³; 100 000/3600 ≈ 27,8 y 900/60 = 15;
  // 120/5 = 24, 24/1000·1000; 54 000/3600 = 15, 20·60 = 1200, 15·1200; 1800/2 = 900, 900 000/3600 = 250.
  const dO = t => ({ v: 'c-o', t, m: 'dada' }), dF = t => ({ v: 'c-i', t, m: 'factor' }), dR = t => ({ v: 'c-f', t, m: 'pedida' });
  const fo = datos => ({ pieza: 'fis-objeto', datos, estado: {} });
  const tc = t => ({ tacha: t });
  // km/h a m/s con los dos factores a la vista (para no dar el ÷ 3,6 por sabido).
  const aMs = (n, res) => [{ frac: [[dO(`${n} `), tc('km')], ['1 ', tc('h')]] }, ' × ', { frac: [dF('1000 m'), ['1 ', tc('km')]] }, ' × ', { frac: [['1 ', tc('h')], dF('3600 s')] }, ' = ', res];
  const POT10 = 'Potencias de 10: al multiplicar, los exponentes se suman; al dividir, se restan (10⁵ ÷ 10² = 10³)';
  const EJEMPLOS_UNIDADES = [
    { nivel: 1, titulo: 'El largo de una cancha', figura: fo({ objeto: 'cancha', largo: '105 m' }),
      enunciado: ['Una cancha de fútbol mide ', dO('105 m'), ' de largo. ¿Cuántos kilómetros son?'],
      datos: ['1 km = 1000 m'],
      solucion: [
        { texto: ['El kilómetro es más grande que el metro: el número tiene que ', dR('bajar'), '.'] },
        { texto: ['Se multiplica por el factor que tiene km arriba y m abajo; los metros se tachan.'], ecuacion: [dO('105'), ' ', { tacha: 'm' }, ' × ', { frac: [dF('1 km'), ['1000 ', { tacha: 'm' }]] }, ' = ', dR('0,105 km')] },
      ],
      respuesta: [dR('0,105 km')] },
    { nivel: 1, titulo: 'Un bebé en la balanza', figura: fo({ objeto: 'bebe', pantalla: '3,4 kg' }),
      enunciado: ['Un bebé recién nacido tiene una masa de ', dO('3,4 kg'), '. ¿Cuántos gramos son?'],
      datos: ['1 kg = 1000 g'],
      solucion: [
        { texto: ['El gramo es más chico que el kilogramo, porque en un kilogramo caben mil gramos; por eso el número tiene que ', dR('subir'), '.'] },
        { texto: ['Se multiplica por el factor que tiene g arriba y kg abajo, y los kilogramos se tachan.'], ecuacion: [dO('3,4'), ' ', { tacha: 'kg' }, ' × ', { frac: [dF('1000 g'), ['1 ', { tacha: 'kg' }]] }, ' = ', dR('3400 g')] },
      ],
      respuesta: [dR('3400 g')] },
    { nivel: 1, titulo: 'Un viaje en fracción de hora', figura: fo({ objeto: 'reloj', minutos: 45, texto: '45 min' }),
      enunciado: ['El viaje en combi de Juliaca a Puno dura unos ', dO('45 min'), '. ¿Cuántas horas son?'],
      datos: ['1 h = 60 min'],
      solucion: [
        { texto: ['En el reloj, 45 minutos son tres cuartos de la vuelta: menos de una hora.'] },
        { texto: ['Se multiplica por el factor que tiene h arriba y min abajo, y los minutos se tachan.'], ecuacion: [dO('45'), ' ', { tacha: 'min' }, ' × ', { frac: [dF('1 h'), ['60 ', { tacha: 'min' }]] }, ' = ', dR('0,75 h')] },
      ],
      respuesta: [dR('0,75 h'), ', tres cuartos de hora'] },
    { nivel: 1, titulo: 'La carga de un camión', figura: fo({ objeto: 'camion', carga: '12 t' }),
      enunciado: ['Un camión lleva ', dO('12 t'), ' de papa a la feria. ¿Cuántos kilogramos son?'],
      datos: ['1 t (tonelada) = 1000 kg'],
      solucion: [
        { texto: ['La tonelada, t, es una unidad grande de masa: mil kilogramos.'] },
        { texto: ['Se multiplica por el factor que tiene kg arriba y t abajo, y las toneladas se tachan.'], ecuacion: [dO('12'), ' ', { tacha: 't' }, ' × ', { frac: [dF('1000 kg'), ['1 ', { tacha: 't' }]] }, ' = ', dR('12 000 kg')] },
      ],
      respuesta: [dR('12 000 kg')] },
    { nivel: 1, titulo: 'Latidos en una hora', figura: fo({ objeto: 'corazon', texto: '72 latidos en un minuto' }),
      enunciado: ['Un corazón late ', dO('72 veces por minuto'), '. ¿Cuántas veces late en una hora?'],
      datos: ['1 h = 60 min'],
      solucion: [
        { texto: ['Una hora tiene 60 minutos, y en cada uno late 72 veces.'] },
        { texto: ['Se multiplica por el factor de 60 minutos en una hora; los minutos se tachan y quedan latidos por hora.'], ecuacion: [{ frac: [dO('72 latidos'), ['1 ', { tacha: 'min' }]] }, ' × ', { frac: [['60 ', { tacha: 'min' }], dF('1 h')] }, ' = ', dR('4320 latidos/h')] },
      ],
      respuesta: [dR('4320'), ' latidos'] },
    { nivel: 2, titulo: 'Una combi en m/s', figura: { pieza: 'fis-combi', datos: pista(0, 25), estado: {} },
      enunciado: ['Una combi va a ', dO('90 km/h'), '. ¿Cuántos metros avanza en cada segundo?'],
      datos: ['1 km = 1000 m', '1 h = 3600 s'],
      solucion: [
        { texto: ['Hay que cambiar dos unidades, los kilómetros a metros y las horas a segundos, así que se usan dos factores.'] },
        { texto: ['El km de arriba se tacha con el km de abajo del primer factor, y la hora de abajo, con la hora de arriba del segundo.'], ecuacion: [{ frac: [[dO('90 '), { tacha: 'km' }], ['1 ', { tacha: 'h' }]] }, ' × ', { frac: [dF('1000 m'), ['1 ', { tacha: 'km' }]] }, ' × ', { frac: [['1 ', { tacha: 'h' }], dF('3600 s')] }, ' = ', dR('25 m/s')] },
        { texto: ['Hay un atajo: multiplicar por 1000 y dividir entre 3600 es lo mismo que dividir entre 3,6, porque 3600 ÷ 1000 = 3,6.'], ecuacion: ['90 ÷ 3,6 = ', dR('25')] },
      ],
      respuesta: [dR('25 m/s')] },
    { nivel: 2, titulo: 'Un corredor en km/h', figura: fo({ objeto: 'atleta', distancia: '100 m', tiempo: '10 s' }),
      enunciado: ['Un corredor hace los ', dO('100 m'), ' en ', dO('10 s'), '. ¿A cuántos km/h corre?'],
      datos: ['Rapidez: v = d / t (distancia entre tiempo)', '1 km = 1000 m', '1 h = 3600 s'],
      solucion: [
        { texto: ['Primero se calcula su rapidez en m/s, dividiendo los metros entre los segundos.'], ecuacion: ['100 m ÷ 10 s = ', dR('10 m/s')] },
        { texto: ['Luego se pasa a km/h con dos factores: uno cambia los metros a kilómetros y el otro, los segundos a horas.'], ecuacion: [{ frac: [dR('10 m'), '1 s'] }, ' × ', { frac: [dF('1 km'), '1000 m'] }, ' × ', { frac: [dF('3600 s'), '1 h'] }, ' = ', dR('36 km/h')] },
      ],
      respuesta: [dR('36 km/h')] },
    { nivel: 2, titulo: 'Los segundos de un día', figura: fo({ objeto: 'reloj', minutos: 60, texto: '1 h: una vuelta del minutero' }),
      enunciado: ['¿Cuántos segundos tiene ', dO('1 día'), '?'],
      datos: ['1 día = 24 h', '1 h = 60 min', '1 min = 60 s'],
      solucion: [
        { texto: ['Se encadenan tres factores: de días a horas, de horas a minutos y de minutos a segundos.'] },
        { texto: ['Cada unidad de arriba se tacha con la misma de abajo: día con día, h con h y min con min.'], ecuacion: [dO('1 '), tc('día'), ' × ', { frac: [[dF('24 '), tc('h')], ['1 ', tc('día')]] }, ' × ', { frac: [[dF('60 '), tc('min')], ['1 ', tc('h')]] }, ' × ', { frac: [dF('60 s'), ['1 ', tc('min')]] }, ' = ', dR('86 400 s')] },
      ],
      respuesta: [dR('86 400 s')] },
    { nivel: 2, titulo: 'Un caracol lento', figura: fo({ objeto: 'caracol', texto: '3 mm en cada segundo' }),
      enunciado: ['Un caracol avanza ', dO('3 mm/s'), '. ¿Cuántos metros avanza en ', dO('una hora'), '?'],
      datos: ['Distancia: d = v · t (rapidez por tiempo)', '1 m = 1000 mm', '1 h = 3600 s'],
      solucion: [
        { texto: ['En una hora hay 3600 segundos y en cada uno avanza 3 mm, así que se multiplica.'], ecuacion: [dO('3 mm/s'), ' × ', dO('3600 s'), ' = 10 800 mm'] },
        { texto: ['Después se pasan los milímetros a metros: en un metro caben 1000 mm, así que se divide entre 1000.'], ecuacion: ['10 800 mm × ', { frac: [dF('1 m'), '1000 mm'] }, ' = ', dR('10,8 m')] },
      ],
      respuesta: [dR('10,8 m'), ' en una hora: ', dR('10,8 m/h')] },
    { nivel: 2, titulo: 'El grosor de un cabello', figura: fo({ objeto: 'cabello', texto: '70 μm' }),
      enunciado: ['Un cabello tiene unos ', dO('70 μm'), ' de grosor. ¿Cuántos metros son? Escríbelo en notación científica.'],
      datos: ['1 μm = 10⁻⁶ m (μ se lee «micro»: una millonésima)', 'Notación científica: un número de 1 a 10 por una potencia de 10', POT10],
      solucion: [
        { texto: ['Se multiplica por el factor que tiene m arriba y μm abajo, y los μm se tachan.'], ecuacion: [dO('70'), ' ', tc('μm'), ' × ', { frac: [dF('10⁻⁶ m'), ['1 ', tc('μm')]] }, ' = 70 × 10⁻⁶ m'] },
        { texto: ['Como 70 no está entre 1 y 10, se escribe 70 = 7 × 10¹; al multiplicar las potencias de 10, los exponentes se suman: 1 + (−6) = −5.'], ecuacion: ['7 × 10¹ × 10⁻⁶ m = ', dR('7 × 10⁻⁵ m')] },
      ],
      respuesta: [dR('7 × 10⁻⁵ m'), ', o 0,00007 m'] },
    { nivel: 3, titulo: 'La luz en un minuto', figura: fo({ objeto: 'sol', texto: '300 000 000 m en cada segundo' }),
      enunciado: ['La luz viaja a ', dO('3 × 10⁸ m/s'), '. ¿Cuántos kilómetros recorre en ', dO('1 min'), '?'],
      datos: ['Distancia: d = v · t (rapidez por tiempo)', '1 min = 60 s', '1 km = 10³ m', POT10],
      fuente: 'BIPM, El Sistema Internacional de Unidades, 9.ª ed. (2019): c = 299 792 458 m/s; aquí, redondeada a 3 × 10⁸ m/s',
      solucion: [
        { texto: ['La distancia es la rapidez por el tiempo, y en un minuto hay 60 segundos.'], ecuacion: [dO('3 × 10⁸ m/s'), ' × ', dO('60 s'), ' = 180 × 10⁸ m = 1,8 × 10¹⁰ m'] },
        { texto: ['De metros a kilómetros se divide entre 10³: los exponentes se restan.'], ecuacion: ['1,8 × 10¹⁰ m × ', { frac: [dF('1 km'), '10³ m'] }, ' = ', dR('1,8 × 10⁷ km')] },
      ],
      respuesta: [dR('1,8 × 10⁷ km'), ': dieciocho millones de kilómetros'] },
    { nivel: 3, titulo: '¿Guepardo, auto o caballo?', figura: fo({ objeto: 'comparar', titulo: 'Tres rapideces en tres unidades', barras: [{ nombre: 'Guepardo', texto: '30 m/s' }, { nombre: 'Auto', texto: '100 km/h' }, { nombre: 'Caballo', texto: '900 m/min' }] }),
      enunciado: ['Ordena de más lento a más rápido: un guepardo a unos ', dO('30 m/s'), ', un auto a ', dO('100 km/h'), ' y un caballo de carrera a ', dO('900 m/min'), '.'],
      datos: ['1 km = 1000 m', '1 h = 3600 s', '1 min = 60 s'],
      solucion: [
        { texto: ['Para comparar, las tres rapideces se escriben en la misma unidad, m/s; la del guepardo ya está en m/s.'] },
        { texto: ['Para el auto, se pasan los km a metros y las horas a segundos.'], ecuacion: aMs(100, dO('27,8 m/s')) },
        { texto: ['Para el caballo, basta con pasar los minutos a segundos.'], ecuacion: [{ frac: [dO('900 m'), ['1 ', tc('min')]] }, ' × ', { frac: [['1 ', tc('min')], dF('60 s')] }, ' = ', dO('15 m/s')] },
        { texto: ['Ya en la misma unidad se ordenan: 15 es menos que 27,8, y 27,8 es menos que 30.'] },
      ],
      respuesta: [dR('Caballo, auto y guepardo'), ': 15, 27,8 y 30 m/s'] },
    { nivel: 3, titulo: 'Un jarabe en g/L', figura: fo({ objeto: 'botella', texto: '120 mg', nombre: 'en cada 5 mL' }),
      enunciado: ['La etiqueta de un jarabe dice ', dO('120 mg'), ' de medicina en cada ', dO('5 mL'), '. ¿Cuántos gramos de medicina hay en 1 L de jarabe?'],
      datos: ['1 g = 1000 mg (m se lee «mili»: una milésima)', '1 L = 1000 mL'],
      solucion: [
        { texto: ['Primero se calcula cuánta medicina hay en 1 mL: los miligramos se reparten entre los 5 mL.'], ecuacion: [dO('120 mg'), ' ÷ ', dO('5 mL'), ' = ', dR('24 mg/mL')] },
        { texto: ['Luego van dos factores, uno de mg a g y otro de mL a L; los mL de abajo se tachan con un factor que los lleva arriba.'], ecuacion: [{ frac: [[dR('24 '), tc('mg')], ['1 ', tc('mL')]] }, ' × ', { frac: [dF('1 g'), ['1000 ', tc('mg')]] }, ' × ', { frac: [['1000 ', tc('mL')], dF('1 L')] }, ' = ', dR('24 g/L')] },
        { texto: ['Los dos 1000 se cancelan entre sí, y por eso 24 mg/mL y 24 g/L son la misma concentración: no hay que dividir entre 1000.'] },
      ],
      respuesta: [dR('24 g'), ' de medicina en 1 L'] },
    { nivel: 3, titulo: 'Cuánto avanza en 20 minutos', figura: { pieza: 'fis-combi', datos: pista(0, 15), estado: {} },
      enunciado: ['Una combi va a ', dO('54 km/h'), ' durante ', dO('20 min'), '. ¿Cuántos metros recorre?'],
      datos: ['Distancia: d = v · t (rapidez por tiempo)', '1 km = 1000 m', '1 h = 3600 s', '1 min = 60 s'],
      solucion: [
        { texto: ['Antes de multiplicar, todo se pasa al SI. Primero, la rapidez se pasa a m/s:'], ecuacion: aMs(54, dO('15 m/s')) },
        { texto: ['Después, el tiempo se pasa a segundos:'], ecuacion: [dO('20'), ' ', tc('min'), ' × ', { frac: [dF('60 s'), ['1 ', tc('min')]] }, ' = ', dO('1200 s')] },
        { texto: ['La distancia es la rapidez por el tiempo, y los segundos se tachan.'], ecuacion: [{ frac: [dO('15 m'), ['1 ', tc('s')]] }, ' × ', dO('1200 '), tc('s'), ' = ', dR('18 000 m')] },
        { texto: ['Un error frecuente es multiplicar 54 × 20 = 1080 sin cambiar las unidades: las horas y los minutos no se tachan entre sí.'] },
      ],
      respuesta: [dR('18 000 m'), ', o 18 km'] },
    { nivel: 3, titulo: '¿Un avión supera al sonido?', figura: fo({ objeto: 'comparar', titulo: 'Dos rapideces en distinta unidad', barras: [{ nombre: 'Avión', texto: '1800 km en 2 h' }, { nombre: 'Sonido', texto: '340 m/s' }] }),
      enunciado: ['Un avión de pasajeros recorre ', dO('1800 km'), ' en ', dO('2 h'), '. El sonido viaja en el aire a unos ', dO('340 m/s'), '. ¿El avión va más rápido que el sonido?'],
      datos: ['Rapidez: v = d / t (distancia entre tiempo)', '1 km = 1000 m', '1 h = 3600 s'],
      solucion: [
        { texto: ['La rapidez del avión en km/h es la distancia entre el tiempo.'], ecuacion: [dO('1800 km'), ' ÷ ', dO('2 h'), ' = ', dO('900 km/h')] },
        { texto: ['Para compararla con la del sonido, se pasa a m/s: los km a metros y las horas a segundos.'], ecuacion: aMs(900, dO('250 m/s')) },
        { texto: ['250 m/s es menos que 340 m/s: el sonido le gana por 90 m/s.'] },
      ],
      respuesta: [dR('No'), ': va a 250 m/s; el sonido, a unos 340 m/s'] },
  ];

  // ---- En el mundo (Gerson, 28 nov; docs/teoria.md, 4k): un hecho real por idea, que explica la regla de esa idea ----
  // Contextos distintos entre sí y de la apertura (el metro cúbico de 1000 L y el tanque de 1100 L): una sonda que se
  // perdió en Marte por no aplicar un factor (1), el bloqueador que se mide por centímetro cuadrado de piel (2) y la
  // rapidez a la que se pasa de caminar a correr, que sale del análisis dimensional (3). Colores de la tabla de la
  // cabecera: lo dado naranja, el factor turquesa y lo pedido violeta (ideas 1 y 2); en la idea 3, las magnitudes con
  // nombre (g, L) en naranja y la incógnita (k, v) en violeta. Las cuentas las hace el código; los datos, con su fuente.
  const MUNDO = (() => {
    const mO = t => ({ v: 'c-o', t, m: 'dada' }), mF = t => ({ v: 'c-i', t, m: 'factor' }), mR = t => ({ v: 'c-f', t, m: 'pedida' });
    const mM = t => ({ v: 'c-o', t, m: 'magnitud' }), mX = t => ({ v: 'c-f', t, m: 'incógnita' });
    // 1. Mars Climate Orbiter (NASA, 1999): 1 lbf·s = 4,448 N·s; periapsis prevista 226 km, real unos 57 km.
    // Revisión del Escribidor Escribano (28 nov): cifras confirmadas en el comunicado de JPL del 24 sep 1999 (57 km) y
    // en la junta investigadora (unos 170 km más abajo de lo previsto: 226 − 57 = 169). La fuente suma el comunicado.
    const LBF = 4.4482216, LB = 0.45359237, maleta = 50;
    const kgMaleta = maleta * LB, kgInv = maleta / 0.45;
    // 2. Bloqueador: 2 mg/cm² en la prueba del FPS (FDA); piel de un adulto, unos 1,7 m² (valor de referencia 1,73 m²).
    // Revisión del Escribidor Escribano (28 nov): la cita de Ou-Yang estaba mal (decía 66, 1001); es J. Am. Acad.
    // Dermatol. 67 (2012) 1220-1227, y su resumen confirma FPS 70 → 19 con 0,5 mg/cm². El estudio lo pagó un fabricante.
    const piel = 1.7, cm2 = piel * 100 * 100, gCuerpo = 2 * cm2 / 1000, cm2Mal = piel * 100, mgMal = 2 * cm2Mal;
    const cara = 5, cmCara = cara * 10 * 10, mgCara = 2 * cmCara;
    // 3. Paso de caminar a correr con número de Froude 0,5 (Alexander; Kram y otros, 1997): v = √(0,5 · g · L).
    // Revisión del Escribidor Escribano (28 nov): «solo una raíz las junta en m/s» pasa a decir qué hace la raíz («las combina para dar m/s»).
    const kFr = Math.sqrt(0.5), gT = 9.8, pierna = 0.9, vCambio = kFr * Math.sqrt(gT * pierna);
    return {
      unidades: {
        hecho: 'Una sonda de la NASA se perdió por una unidad',
        parrafos: [
          'En septiembre de 1999, la sonda Mars Climate Orbiter llegó a Marte y se perdió al entrar en su órbita. Dos programas se pasaban los datos del empujón de cada encendido de sus motores: uno los entregaba en libras-fuerza segundo (lbf·s), una unidad inglesa, y el otro los leía como si fueran newtons segundo (N·s).',
          ['Las dos unidades miden el empujón de un motor, pero no tienen el mismo tamaño:',
            { linea: [mF('1 lbf·s'), ' = ', mF(`${f(LBF, 2)} N·s`)] },
            `Como nadie multiplicó por ese factor, el número quedó igual y el empujón se tomó ${f(LBF, 2)} veces más chico. La sonda pasó a unos 57 km de Marte, en vez de los 226 km previstos, y se cree que su atmósfera la destruyó.`],
        ],
        pregunta: {
          texto: `Una balanza de viaje que mide en libras marca ${maleta} para una maleta, y una libra equivale a 0,45 kg. Si alguien anota ${maleta} kg sin convertir, ¿qué tan cierta es su anotación?`,
          opciones: [
            { id: 'c', texto: `Exagera: la maleta tiene unos ${f(kgMaleta, 0)} kg, menos de la mitad`, correcta: true },
            { id: 'igual', texto: `Es cierta: el número sigue siendo ${maleta} y solo cambió la unidad`, error: 'CONV-SIN-FACTOR',
              siFuera: `Tienes razón en que la maleta no cambió al anotarla. Pero si cambias la unidad sin el factor, el número ya no mide la misma masa: ${maleta} kg es más del doble de ${maleta} lb.` },
            { id: 'inv', texto: `Se queda corta: la maleta tiene unos ${f(kgInv, 0)} kg`, error: 'CONV-INVERSO',
              siFuera: `Usaste bien el factor 0,45, pero dividiste en vez de multiplicar. Una libra es menos que un kilogramo, así que ${maleta} libras son menos de ${maleta} kg, no más.` },
          ],
          porque: `Una libra es menos que un kilogramo, así que ${maleta} lb son menos de ${maleta} kg: por 0,45 dan unos ${f(kgMaleta, 0)} kg. Anotar ${maleta} kg sin el factor cambia lo medido, como le pasó a la sonda.`,
        },
        fuente: 'NASA, junta investigadora de la Mars Climate Orbiter (fase I, 10 nov 1999) y comunicado de JPL (sep 1999); 1 lb = 0,453 592 37 kg.',
      },
      areas: {
        hecho: 'El bloqueador protege si cubre cada centímetro cuadrado',
        parrafos: [
          ['El número FPS del envase de un bloqueador se mide con una capa de 2 mg en cada centímetro cuadrado de piel. La piel de un adulto mediano mide unos 1,7 m², y al pasarla a centímetros cuadrados el factor de largo entra dos veces:',
            // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/fisica.md): el factor se escribe entero, (100 cm / 1 m)²,
            // para que el m² se tache; y 34 g no se pasan a cucharadas sin la densidad de la crema.
            { linea: [mO(`${f(piel, 1)} m²`), ' × ', mF('(100 cm / 1 m)²'), ' = ', mR(`${f(cm2, 0)} cm²`)] },
            `Así, un cuerpo de ese tamaño pide unos ${f(gCuerpo, 0)} g de crema en cada aplicación.`],
          `Si haces la cuenta como con un largo, multiplicas una sola vez por 100 y te salen ${f(cm2Mal, 0)} cm², que piden apenas ${f(mgMal, 0)} mg, menos de medio gramo. Ponerse menos crema de la que pide el área baja la protección: en un estudio, con 0,5 mg en cada centímetro cuadrado, un bloqueador FPS 70 protegió como uno FPS 19.`,
        ],
        pregunta: {
          texto: 'La cara y el cuello de una persona suman unos 5 dm² de piel, y 1 dm = 10 cm. ¿Cuánto bloqueador piden, con 2 mg en cada centímetro cuadrado?',
          opciones: [
            { id: 'c', texto: `${f(mgCara / 1000, 0)} g, porque ${cara} dm² son ${f(cmCara, 0)} cm²`, correcta: true },
            { id: 'diez', texto: `${f(2 * cara * 10, 0)} mg, porque ${cara} dm² son ${f(cara * 10, 0)} cm²`, error: 'CONV-CUADRADO',
              siFuera: 'Pasaste bien el decímetro a 10 cm, pero en un área el factor entra dos veces: cada dm² es un cuadro de 10 cm por 10 cm, y en él caben 100 cm².' },
            { id: 'cubo', texto: `${f(2 * cara * 1000 / 1000, 0)} g, porque ${cara} dm² son ${f(cara * 1000, 0)} cm²`, error: 'CONV-CUBO',
              siFuera: 'Elevaste el factor al cubo, como en un volumen, pero la piel es una superficie: tiene largo y ancho, no alto, así que el 10 entra solo dos veces.' },
            { id: 'div', texto: `${f(2 * cara / 100, 1)} mg, porque ${cara} dm² son ${f(cara / 100, 2)} cm²`, error: 'CONV-INVERSO',
              siFuera: 'Elevaste bien el factor al cuadrado, pero dividiste: de una unidad grande a una chica se multiplica, porque en cada dm² caben muchos cm².' },
          ],
          porque: `Cada dm² es un cuadro de 10 cm por 10 cm, así que guarda 100 cm². Los ${cara} dm² son ${f(cmCara, 0)} cm², y con 2 mg en cada uno dan ${f(mgCara, 0)} mg, que es ${f(mgCara / 1000, 0)} g.`,
        },
        fuente: 'FDA, 21 CFR 201.327 (FPS medido con 2 mg/cm²); Ou-Yang y otros, J. Am. Acad. Dermatol. 67 (2012) 1220 (FPS 70 a 0,5 mg/cm²).',
      },
      homogeneidad: {
        hecho: 'El largo de tus piernas decide cuándo empiezas a correr',
        parrafos: [
          'Cuando apuras el paso para alcanzar una combi, llega un momento en que caminar ya no te basta y empiezas a trotar sin pensarlo. Los adultos hacen ese cambio a unos 2 m/s, y un niño, que tiene las piernas más cortas, lo hace antes: por eso trota al lado de su papá mientras él todavía camina.',
          ['Si esa rapidez depende únicamente de la gravedad g y del largo L de la pierna, solo una raíz las combina para dar m/s:',
            { linea: [mX('v'), ' = ', mX('k'), ' · √(', mM('g'), ' · ', mM('L'), ')'] },
            { linea: ['√(m/s² · m) = √(m²/s²) = m/s'] },
            'Las personas cambian de paso con ', mX('k'), ` cerca de ${f(kFr, 1)}, así que una pierna de ${f(pierna, 1)} m da unos ${f(vCambio, 1)} m/s. En experimentos que simulan menos gravedad, el cambio llegó a menor rapidez.`],
        ],
        pregunta: {
          texto: ['¿Por qué la masa de la persona no puede aparecer en esa fórmula, junto a ', mM('g'), ' y ', mM('L'), '?'],
          opciones: [
            { id: 'c', texto: 'Ningún otro dato trae kilogramos para cancelar los suyos', correcta: true },
            { id: 'pesado', texto: 'Sí aparece: una persona más pesada se cansa y corre antes', error: 'DIM-INTUICION',
              siFuera: 'Es razonable pensar que el peso cansa. Pero si la masa entrara, la fórmula tendría kilogramos que nada cancela, y una rapidez solo tiene metros y segundos.' },
            { id: 'numero', texto: 'Porque la masa es un número sin dimensión, como el ½', error: 'DIM-NUMERO',
              siFuera: 'Es cierto que los números sueltos como el ½ no tienen dimensión. Pero la masa sí la tiene, M, y se mide en kilogramos: justo por eso no puede entrar sola.' },
            { id: 'g', texto: 'Sí aparece, y se cancela con la g, que trae masa', error: 'DIM-UNIDAD',
              siFuera: 'La gravedad es la que hace pesar a las cosas, pero g se mide en m/s²: no trae kilogramos, así que no puede cancelar los de la masa.' },
          ],
          porque: 'Una rapidez se mide en m/s, sin kilogramos. Si la masa entrara, sus kilogramos tendrían que cancelarse con los de otro dato, y ni g ni L los traen: la masa no puede estar en la fórmula.',
        },
        fuente: 'Kram, Domingo y Ferris, J. Exp. Biol. 200 (1997) 821-826; cambio de paso a unos 2 m/s, número de Froude 0,5 (Alexander; Hreljac).',
      },
    };
  })();

  const unidades = {
    id: 'unidades',
    titulo: 'Cambiar de unidad',
    pregunta: '¿Qué cambia cuando mides lo mismo en otra unidad?',
    temas: ['Magnitudes fundamentales y derivadas', 'Sistema Internacional', 'Conversión de unidades'],
    pieza: 'fis-medida',
    lee: {
      tarjetas: [
        { titulo: 'Medir es contar', texto: 'Medir algo es contar cuántas veces cabe en él una unidad, como el metro, el decímetro o el centímetro. Lo que se mide, como el largo, se llama magnitud, y el número que sale depende de la unidad que elijas.' },
        { titulo: 'Las unidades de la ciencia', texto: 'La ciencia usa el Sistema Internacional (SI): el metro, el kilogramo y el segundo. Un prefijo agranda o achica la unidad: kilo (k) es mil veces; centi (c), una centésima; mili (m), una milésima; y micro (μ), una millonésima.' },
        { titulo: 'Unidades que se juntan', texto: 'Una rapidez junta dos unidades, una de largo y otra de tiempo. Así, 60 km/h dice cuántos kilómetros se avanzan en una hora, y una rapidez en metros por segundo, m/s, dice cuántos metros se avanzan en un segundo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a medir un poste de luz con tres reglas a la vez. Cambia su alto y mira las tres reglas juntas: ¿marcan la misma altura?' },
      ],
    },
    actividad: 'Medir un poste de luz con tres reglas a la vez: en metros, decímetros y centímetros.',
    ejemplos: EJEMPLOS_UNIDADES,
    aprendizaje: 'El poste mide lo mismo en cualquier unidad y solo cambia el número: en decímetros es 10 veces más y en centímetros, 100 veces más.',
    juega: {
      pieza: 'fis-medida',
      consigna: 'Los postes de luz de Juliaca miden unos 8 m. Aquí medimos uno con tres reglas a la vez.',
      mision: {
        texto: `Cambia el alto del poste hasta que la regla de centímetros marque ${f(MISION * 100, 0)}.`,
        logrado: val => Math.abs(val.L - MISION) < 1e-9,
        bien: `Listo: ${f(MISION * 100, 0)} cm. Las otras reglas marcan ${f(MISION, 1)} m y ${f(MISION * 10, 0)} dm: es el mismo poste.`,
      },
      voz: 'Mira las tres reglas: ¿marcan alturas distintas o la misma altura con otro número?',
      leyenda: [
        { s: Lp, t: 'el alto del poste' },
        { s: 'm', t: 'metro' },
        { s: 'dm', t: 'decímetro: 10 caben en un metro' },
        { s: 'cm', t: 'centímetro: 100 caben en un metro' },
      ],
      controles: [
        { id: 'L', etiqueta: 'Alto del poste, h', color: 'c-o', min: 4, max: 10, paso: 0.1, inicio: POSTE, unidad: 'm', decimales: 1 },
      ],
      dibujo: val => medida(val.L),
      lectura: val => [Lp, ` = ${f(val.L, 1)} m = ${f(val.L * 10, 0)} dm = ${f(val.L * 100, 0)} cm`],
      minimo: 3,
    },
    predice: {
      pregunta: `Una combi va a ${f(V_KMH, 0)} km/h. ¿Cuántos metros avanza en cada segundo?`,
      datos: ['1 km = 1000 m', '1 h = 3600 s'],
      opciones: [
        { id: 'c', texto: `${f(V_MS, 0)} m`, correcta: true },
        { id: 'solo-km', texto: `${f(V_KMH * 1000, 0)} m`, error: 'CONV-UNO', siFuera: 'Pasaste bien los km a metros, pero esos 72 000 m son los de una hora entera; falta repartirlos entre los 3600 segundos que tiene una hora.' },
        { id: 'por', texto: `${f(V_KMH * 3.6, 1)} m`, error: 'CONV-INVERSO', siFuera: 'Multiplicaste por 3,6 en vez de dividir: serían 259,2 m en un segundo, más que dos canchas de fútbol, y una combi no corre tanto. En un segundo se avanza menos que en una hora.' },
        { id: 'minuto', texto: `${f(V_KMH * 1000 / 60, 0)} m`, error: 'CONV-UNO', siFuera: 'Dividiste entre 60, como si una hora tuviera 60 segundos, y esos son los metros de un minuto. Una hora tiene 60 minutos de 60 segundos: 3600 s.' },
      ],
      pieza: 'fis-combi',
      dibujo: { datos: pista(0), estado: {} },
      revelar: { datos: pista(5), estado: {} },
      coincide: `Coincide: 72 000 m repartidos en 3600 s dan ${f(V_MS, 0)} m cada segundo.`,
    },
    // «Predice», «Mira» y «Así se resuelve» muestran la combi en su pista (pieza fis-combi, 16 nov): antes eran saltos
    // sobre una recta que hablaban de una combi que no se dibujaba.
    mira: {
      haz: ['Escribe 1000 m entre 1 km', 'Tacha el km', 'Cambia la hora', 'Reparte los metros', 'Divide entre 3,6', 'Hazla avanzar 5 s'],
      pieza: 'fis-combi',
      datos: pista(5),
      // Las unidades se tachan arriba con abajo (lector en frío, 16 nov: no se veía por qué el factor de la hora va al revés).
      pasos: [
        { estado: { corte: 0 }, texto: '72 km/h quiere decir 72 km en una hora.', ecuacion: ['72 km/h = ', { frac: ['72 km', '1 h'] }] },
        { estado: { corte: 0 }, texto: 'Una cantidad dividida entre otra igual a ella da 1, y 1000 m es lo mismo que 1 km.', ecuacion: [{ frac: ['1000 m', '1 km'] }, ' = 1'] },
        { estado: { corte: 0 }, texto: 'Multiplicar por 1 no cambia la rapidez, y el km de arriba se tacha con el km de abajo.',
          ecuacion: [{ frac: [['72 ', { tacha: 'km' }], '1 h'] }, ' × ', { frac: ['1000 m', ['1 ', { tacha: 'km' }]] }, ' = ', { frac: ['72 000 m', '1 h'] }] },
        { estado: { corte: 0 }, texto: 'La hora está abajo, así que el segundo factor lleva la hora arriba, 1 h sobre 3600 s: así se tacha y quedan segundos abajo.',
          ecuacion: [{ frac: ['72 000 m', ['1 ', { tacha: 'h' }]] }, ' × ', { frac: [['1 ', { tacha: 'h' }], '3600 s'] }, ' = ', { frac: ['72 000 m', '3600 s'] }] },
        { estado: { corte: 1 }, texto: 'Se reparten los metros entre los segundos: 20 m en cada uno.', ecuacion: [{ frac: ['72 000 m', '3600 s'] }, ' = 20 m/s'] },
        { estado: { corte: 3 }, texto: 'Multiplicar por 1000 y dividir entre 3600 es lo mismo que dividir entre 3,6, porque 3600 ÷ 1000 = 3,6.', ecuacion: ['72 ÷ 3,6 = 20'] },
        { estado: { corte: 5 }, texto: 'En cinco segundos, la combi avanza cinco tramos iguales: es la misma rapidez escrita con otro número.', ecuacion: ['72 km/h = 20 m/s'] },
      ],
    },
    regla: {
      texto: 'Cambiar de unidad no cambia lo medido: el poste es el mismo y la combi va igual de rápido; solo cambia el número. Un factor de conversión es una fracción con la misma cantidad arriba y abajo, como 1000 m sobre 1 km, así que vale 1. Multiplicar por 1 no cambia lo medido, y la unidad vieja se tacha.',
      ecuacion: [{ frac: [['72 ', { tacha: 'km' }], ['1 ', { tacha: 'h' }]] }, ' × ', { llave: [{ frac: ['1000 m', ['1 ', { tacha: 'km' }]] }], nota: 'vale 1', color: 'c-i' }, ' × ', { llave: [{ frac: [['1 ', { tacha: 'h' }], '3600 s'] }], nota: 'vale 1', color: 'c-i' }, ' = 20 ', { frac: ['m', 's'] }],
      condicion: 'cada factor vale 1 y está puesto para que la unidad vieja se tache: va arriba si estaba abajo, y abajo si estaba arriba. Si lo pones al revés, la unidad vieja no se tacha y el número que sale no mide lo que pedían.',
    },
    mundo: MUNDO.unidades,
    // «Así se resuelve» y «Ahora tú» son del mismo tipo con la misma semilla (docs/teoria.md 4e), pero con otro valor:
    // `otro` nunca elige el que toca en «Ahora tú» (auditoría, 17 nov: con la semilla 2 salían los dos iguales).
    resuelve: {
      pieza: 'fis-combi',
      generar(s) {
        const tipo = s % 5;
        if (tipo === 0) {
          // Sin 72 km/h: ese es el caso de «Predice» y «Mira».
          const n = otro(RAPIDECES, s), ms = n * 1000 / 3600;
          return {
            enunciado: `Una combi va a ${f(n, 0)} km/h. ¿Cuántos metros avanza en cada segundo?`,
            datos: ['1 km = 1000 m', '1 h = 3600 s'],
            dibujo: { datos: pista(0, ms), estado: {} },
            pasos: [
              { tipo: 'pide', texto: 'Piden la rapidez en metros por segundo: cuántos metros avanza en un segundo.' },
              { tipo: 'datos', texto: `Va a ${f(n, 0)} km/h: avanza ${f(n, 0)} km en cada hora.` },
              { tipo: 'regla', texto: 'Cada unidad se cambia con un factor que vale 1, porque arriba y abajo dice la misma cantidad: uno pasa los km a metros y otro, la hora a segundos.', ecuacion: ['1 km = 1000 m', '  y  ', '1 h = 3600 s'] },
              { tipo: 'cuentas', texto: 'Los km y las horas se tachan y queda m/s; multiplicar por 1000 y dividir entre 3600 es lo mismo que dividir entre 3,6.', ecuacion: [`${f(n, 0)} `, { frac: [{ tacha: 'km' }, { tacha: 'h' }] }, ' × ', { frac: ['1000 m', ['1 ', { tacha: 'km' }]] }, ' × ', { frac: [['1 ', { tacha: 'h' }], '3600 s'] }, ` = ${f(ms, 2)} m/s`], dibujo: { datos: pista(1, ms), estado: {} } },
              { tipo: 'sentido', texto: `Avanzar ${f(ms, 2)} m en un segundo es menos que el largo de una cancha de fútbol, y es creíble para un vehículo.` },
            ],
            respuesta: `${f(ms, 2)} m/s`,
          };
        }
        if (tipo === 1) {
          const o = otro(LARGOS, s);
          return {
            enunciado: `${o.que} mide ${f(o.m, 2)} m. ¿Cuántos centímetros son?`,
            datos: ['1 m = 100 cm'],
            pasos: [
              { tipo: 'pide', texto: 'Piden el mismo largo en centímetros.' },
              { tipo: 'datos', texto: `El largo que dan es de ${f(o.m, 2)} m.` },
              { tipo: 'regla', texto: 'En un metro caben 100 centímetros: ese es el factor que vale 1.', ecuacion: [{ frac: ['100 cm', '1 m'] }, ' = 1'] },
              { tipo: 'cuentas', texto: 'Se multiplica por ese factor, y los metros se tachan: es multiplicar por 100.', ecuacion: [`${f(o.m, 2)} m × `, { frac: ['100 cm', '1 m'] }, ` = ${f(o.m * 100, 0)} cm`] },
              { tipo: 'sentido', texto: 'El centímetro es más chico que el metro: el número tenía que subir, y subió.' },
            ],
            respuesta: `${f(o.m * 100, 0)} cm`,
          };
        }
        if (tipo === 2) {
          const mn = otro(CLASES, s), sg = mn * 60;
          return {
            enunciado: `Una clase dura ${f(mn, 0)} minutos. ¿Cuántos segundos son?`,
            datos: ['1 min = 60 s'],
            pasos: [
              { tipo: 'pide', texto: 'Piden el mismo tiempo en segundos, la unidad del Sistema Internacional.' },
              { tipo: 'datos', texto: `La clase dura ${f(mn, 0)} min.` },
              { tipo: 'regla', texto: 'Un minuto son 60 segundos: ese es el factor que vale 1.', ecuacion: [{ frac: ['60 s', '1 min'] }, ' = 1'] },
              { tipo: 'cuentas', texto: 'Se multiplica por ese factor, y los minutos se tachan: es multiplicar por 60.', ecuacion: [`${f(mn, 0)} min × `, { frac: ['60 s', '1 min'] }, ` = ${f(sg, 0)} s`] },
              { tipo: 'sentido', texto: 'El segundo es más chico que el minuto: el número tenía que subir, y subió.' },
            ],
            respuesta: `${f(sg, 0)} s`,
          };
        }
        if (tipo === 3) {
          // La figura es una combi: el texto también (auditoría, 17 nov: decía «ciclista» y se dibujaba una combi).
          const v = otro(RAPIDECES_MS, s), kmh = v * 3.6;
          return {
            enunciado: `Una combi va a ${f(v, 0)} m/s. ¿Cuántos km/h son?`,
            datos: ['1 km = 1000 m', '1 h = 3600 s'],
            dibujo: { datos: pista(0, v), estado: {} },
            pasos: [
              { tipo: 'pide', texto: 'Piden la misma rapidez en kilómetros por hora.' },
              { tipo: 'datos', texto: `Avanza ${f(v, 0)} m en cada segundo.`, dibujo: { datos: pista(1, v), estado: {} } },
              { tipo: 'regla', texto: 'Ahora se va de m/s a km/h: los metros pasan a km y los segundos a horas, y los dos factores juntos dan 3,6.', ecuacion: [{ frac: ['1 km', '1000 m'] }, ' × ', { frac: ['3600 s', '1 h'] }, ' = 3,6'] },
              { tipo: 'cuentas', texto: 'Multiplicar por los dos factores es lo mismo que multiplicar por 3,6.', ecuacion: [`${f(v, 0)} × 3,6 = ${f(kmh, 0)} km/h`] },
              { tipo: 'sentido', texto: 'En una hora se avanza mucho más que en un segundo: el número tenía que subir.' },
            ],
            respuesta: `${f(kmh, 0)} km/h`,
          };
        }
        const mg = otro(PASTILLAS, s);
        return {
          enunciado: `Una pastilla tiene ${f(mg, 0)} mg de medicina. ¿Cuántos gramos son?`,
          datos: [MILI],
          pasos: [
            { tipo: 'pide', texto: 'Piden la misma masa en gramos.' },
            { tipo: 'datos', texto: `La pastilla tiene ${f(mg, 0)} mg, es decir, ${f(mg, 0)} miligramos.` },
            { tipo: 'regla', texto: 'El prefijo mili quiere decir una milésima: en un gramo caben 1000 mg.', ecuacion: [{ frac: ['1 g', '1000 mg'] }, ' = 1'] },
            { tipo: 'cuentas', texto: 'Al multiplicar por el factor, los mg se tachan y el número queda dividido entre 1000.', ecuacion: [`${f(mg, 0)} `, { tacha: 'mg' }, ' × ', { frac: ['1 g', ['1000 ', { tacha: 'mg' }]] }, ` = ${f(mg / 1000, 3)} g`] },
            { tipo: 'sentido', texto: 'El gramo es más grande que el miligramo, así que el número tenía que bajar; es creíble que una pastilla tenga menos de un gramo de medicina.' },
          ],
          respuesta: `${f(mg / 1000, 3)} g`,
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s), tipo = s % 5;
        if (tipo === 0) {
          const n = r.de(RAPIDECES), ms = n * 1000 / 3600;
          return {
            pregunta: `Un bus va a ${f(n, 0)} km/h. ¿Cuánto es eso en m/s?`,
            datos: ['1 km = 1000 m', '1 h = 3600 s'],
            opciones: opciones(ms, [
              { id: 'por', valor: n * 3.6, error: 'CONV-INVERSO', siFuera: 'Multiplicar por 3,6 agranda el número, como si en un segundo se avanzara más que en una hora; al pasar de km/h a m/s, el número tiene que bajar.' },
              { id: 'km', valor: n * 1000, error: 'CONV-UNO', siFuera: 'Pasaste los km a metros, pero esos son los metros de toda una hora; falta repartirlos entre los 3600 segundos de la hora.' },
              { id: 'min', valor: n * 1000 / 60, error: 'CONV-UNO', siFuera: 'Dividiste entre 60, como si la hora tuviera 60 segundos, y te salieron metros por minuto; una hora tiene 3600 segundos.' },
            ], x => `${f(x, 2)} m/s`),
            solucion: { texto: 'Multiplicar por 1000 y dividir entre 3600 es lo mismo que dividir entre 3,6, porque 3600 ÷ 1000 = 3,6. El resultado dice cuántos metros avanza el bus en cada segundo.', ecuacion: [`${f(n, 0)} ÷ 3,6 = ${f(ms, 2)} m/s`] },
          };
        }
        if (tipo === 1) {
          const o = r.de(LARGOS);
          return {
            pregunta: `${o.que} mide ${f(o.m, 2)} m. ¿Cuántos centímetros son?`,
            datos: ['1 m = 100 cm'],
            opciones: opciones(o.m * 100, [
              { id: 'dm', valor: o.m * 10, error: 'CONV-UNO', siFuera: 'Multiplicar por 10 da decímetros, porque en un metro caben 10 dm; centímetros caben 100, así que se multiplica por 100.' },
              { id: 'inverso', valor: o.m / 100, error: 'CONV-INVERSO', siFuera: 'Dividir achica el número, como si el centímetro fuera más grande que el metro; es más chico, así que en el largo caben muchos y el número sube.' },
              { id: 'mm', valor: o.m * 1000, error: 'CONV-UNO', siFuera: 'Multiplicar por 1000 da milímetros, que son más chicos que los centímetros; en un metro caben 100 cm, así que se multiplica por 100.' },
            ], x => `${fc(x)} cm`),
            solucion: { texto: 'En un metro caben 100 cm, así que se multiplica por 100; el número sube porque el centímetro es más chico que el metro.', ecuacion: [`${f(o.m, 2)} m × `, { frac: ['100 cm', '1 m'] }, ` = ${f(o.m * 100, 0)} cm`] },
          };
        }
        if (tipo === 2) {
          const mn = r.de(CLASES), sg = mn * 60;
          return {
            pregunta: `Una clase dura ${f(mn, 0)} minutos. ¿Cuántos segundos son?`,
            datos: ['1 min = 60 s'],
            opciones: opciones(sg, [
              { id: 'div', valor: mn / 60, error: 'CONV-INVERSO', siFuera: 'Dividir entre 60 da horas, como si pasaras a una unidad más grande; el segundo es más chico que el minuto, así que el número sube.' },
              { id: 'cien', valor: mn * 100, error: 'CONV-UNO', siFuera: 'Un minuto tiene 60 segundos, no 100: el reloj no cuenta de 100 en 100, como el metro con los centímetros.' },
              { id: 'hora', valor: mn * 3600, error: 'CONV-UNO', siFuera: 'Por 3600 se pasa de horas a segundos, porque una hora tiene 60 × 60 segundos; un minuto tiene solo 60.' },
            ], x => `${f(x, 2)} s`),
            solucion: { texto: 'Cada minuto tiene 60 segundos, así que se multiplica por 60; el número sube porque el segundo es más chico que el minuto.', ecuacion: [`${f(mn, 0)} min × `, { frac: ['60 s', '1 min'] }, ` = ${f(sg, 0)} s`] },
          };
        }
        if (tipo === 3) {
          const v = r.de(RAPIDECES_MS);
          return {
            pregunta: `${v <= 10 ? 'Un ciclista' : 'Un carro'} va a ${f(v, 0)} m/s. ¿Cuántos km/h son?`,
            datos: ['1 km = 1000 m', '1 h = 3600 s'],
            opciones: opciones(v * 3.6, [
              { id: 'entre', valor: v / 3.6, error: 'CONV-INVERSO', siFuera: 'Dividir entre 3,6 sirve para ir de km/h a m/s; aquí se va al revés, y en una hora se avanza mucho más que en un segundo, así que el número sube.' },
              { id: 'sesenta', valor: v * 60, error: 'CONV-UNO', siFuera: 'Multiplicar por 60 da los metros de un minuto; todavía falta pasar los metros a km y los minutos a horas.' },
              { id: 'tres-mil', valor: v * 3600, error: 'CONV-UNO', siFuera: 'Multiplicar por 3600 da los metros que se avanzan en una hora; falta pasar esos metros a km, dividiendo entre 1000.' },
            ], x => `${f(x, 2)} km/h`),
            solucion: { texto: 'Multiplicar por 3600 y dividir entre 1000 es lo mismo que multiplicar por 3,6. El número sube porque en una hora se avanza mucho más que en un segundo.', ecuacion: [`${f(v, 0)} × 3,6 = ${f(v * 3.6, 0)} km/h`] },
          };
        }
        const mg = r.de(PASTILLAS);
        return {
          pregunta: `Una pastilla tiene ${f(mg, 0)} mg de medicina. ¿Cuántos gramos son?`,
          datos: [MILI],
          opciones: opciones(mg / 1000, [
            { id: 'por', valor: mg * 1000, error: 'CONV-INVERSO', siFuera: 'Multiplicar agranda el número, como si el gramo fuera más chico que el miligramo; es mil veces más grande, así que el número baja.' },
            { id: 'centi', valor: mg / 100, error: 'CONV-PREFIJO', siFuera: 'Dividir entre 100 valdría si mili fuera una centésima, como centi en centímetro; mili es una milésima, como en milímetro, así que se divide entre 1000.' },
            { id: 'deci', valor: mg / 10, error: 'CONV-PREFIJO', siFuera: 'Dividir entre 10 valdría si mili fuera un décimo, como deci en decímetro; mili es una milésima, así que se divide entre 1000.' },
          ], x => `${f(x, 3)} g`),
          solucion: { texto: 'En un gramo caben 1000 mg, así que se divide entre 1000; el número baja porque el gramo es más grande que el miligramo.', ecuacion: [`${f(mg, 0)} mg × `, { frac: ['1 g', '1000 mg'] }, ` = ${f(mg / 1000, 3)} g`] },
        };
      },
    },
  };

  // ---------- Idea 2: en un área el factor va al cuadrado; en un volumen, al cubo ----------
  // Nueva el 16 nov (Gerson aprobó sacar estas conversiones de la idea 1, donde llegaban sin preparación). Pieza
  // fis-area: el mismo piso cubierto con cuadros de 1 m y de 1 dm, lado a lado, y un cubo con cuadrícula para el volumen.
  // Cambia: el lado del piso · Permanece: el piso es uno solo · Progresa: los cuadros que caben (× 100 al pasar a dm²) ·
  // Se reserva: m² a cm² (10 000), que se predice · Debe verse: el factor 10 entra una vez por cada lado.
  // El área y el volumen son lo que se pide al cambiar de unidad: violeta; el lado que se cambia, naranja (cabecera).
  const Ar = { v: 'c-f', t: 'A', m: 'pedida' };
  const pisoDoble = L => ({ datos: { color: 'f', cuadros: [
    { lado: L, max: 3, celdas: 1, arriba: `${f(L, 1)} m`, abajo: `${f(L * L, 2)} m²`, nombre: 'cuadros de 1 m' },
    { lado: L * 10, max: 30, celdas: 1, arriba: `${f(L * 10, 0)} dm`, abajo: `${f(L * L * 100, 0)} dm²`, nombre: 'cuadros de 1 dm' },
  ] }, estado: {} });
  const VISTAS_AREA = [
    { cuadros: [{ lado: 1, celdas: 10, fila: true, arriba: '1 m = 10 dm', abajo: '100 dm²', nombre: 'cuadros de 1 dm' }] },
    { cuadros: [{ lado: 1, celdas: 10, arriba: '1 m = 10 dm', abajo: '1 m² = 100 dm²', nombre: 'cuadros de 1 dm' },
      { lado: 1, celdas: 10, arriba: '1 dm = 10 cm', abajo: '1 dm² = 100 cm²', nombre: 'un dm², en cm' }] },
    { cubo: { n: 10, arriba: '1 dm = 10 cm', abajo: '1 dm³ = 1000 cm³ = 1 L', nombre: 'cubitos de 1 cm' } },
  ];
  // Datos creíbles: chacras de la sierra en hectáreas, tanques de agua de los techos, botellas.
  const CHACRAS = [0.5, 1.5, 2, 2.5, 3];
  const TANQUES = [600, 1100, 2500];
  const BOTELLAS = [250, 500, 625, 750];
  const PIZARRAS = [1.5, 2, 2.4, 3], BALDES = [0.008, 0.01, 0.012, 0.02];
  const HA = '1 ha (hectárea): un cuadrado de 100 m de lado';
  // Ejemplos resueltos de «Áreas y volúmenes» (pestaña «Ejemplos», 16 nov): 3 niveles × 5, con el molde de
  // EJEMPLOS_UNIDADES (dato naranja, factor que vale 1 turquesa, resultado violeta) y objetos de fis-objeto. En áreas y
  // volúmenes los datos dan la equivalencia de largo cuando el ejemplo enseña a elevarla (1 m = 100 cm), y la fórmula
  // del área o del volumen que se usa.
  // Cuentas recalculadas con un script aparte, fuera del repo: 2,5·10 000 = 250·100, 2,5·1000,
  // 1,1·1000, 2,5 mL = 2,5 cm³, 893·10⁹ = 8,93·10¹¹; 624/10 000; 8·6 = 48, 0,4² = 0,16, 48/0,16 = 300 = 20·15;
  // 12·6·1,5 = 108, 108·1000; 0,92·10⁶/1000 = 920; 12·60/1000 = 0,72; √10 000 = 100, 4·100·4 = 1600; 2³ = 8;
  // 40·20·10 = 8000, 8000·1,7 = 13 600, /1000 = 13,6; 8·50 = 400, 6·50 = 300, 4·3 = 12, 48·2500 = 120 000 = 12·10⁴;
  // 120/1000 = 0,12, 10·8·0,12 = 9,6, 9,6·1000 = 9600, 9600/1100 ≈ 8,7 (16 nov, con los datos reales).
  // Datos reales, con su `fuente`: el Titicaca guarda unos 893 km³ (ILEC; 8372 km² por 107 m de hondo medio dan
  // ≈ 896 km³, cuadra) y la lluvia normal de febrero en Juliaca, 120,3 mm (SENAMHI). Creíbles, sin fuente: hielo a
  // 0,92 g/cm³; tanques de techo de 1100 L; el adobe, a 1,7 g/cm³ (valor aproximado, abajo se dice por qué).
  // Ejemplos resueltos de «Áreas y volúmenes» (pestaña «Ejemplos», 16 nov): 3 niveles × 5, con el molde de
  // EJEMPLOS_UNIDADES (dato naranja, factor que vale 1 turquesa, resultado violeta) y objetos de fis-objeto. En áreas y
  // volúmenes los datos dan la equivalencia de largo cuando el ejemplo enseña a elevarla (1 m = 100 cm), y la fórmula
  // del área o del volumen que se usa. Niveles (17 nov, auditoría): la caja de 2 dm baja a N2 y el hielo sube a N3, con
  // un paso más (la masa del bloque) y el error típico de elevar al cuadrado.
  // Cuentas recalculadas con un script aparte, fuera del repo (17 nov): 2,5·10 000 = 250·100, 2,5·1000,
  // 1,1·1000, 2,5 mL = 2,5 cm³, 893·10⁹ = 8,93·10¹¹; 624/10 000; 8·6 = 48, 0,4² = 0,16, 48/0,16 = 300 = 20·15;
  // 12·6·1,5 = 108, 108·1000; 2³ = 8; 12·60/1000 = 0,72; √10 000 = 100, 4·100·4 = 1600;
  // 0,92·10⁶/1000 = 920, 920·0,5 = 460 (con el error de elevar al cuadrado: 0,92·10⁴/1000 = 9,2 y 9,2·0,5 = 4,6);
  // 40·20·10 = 8000, 8000·1,7 = 13 600, /1000 = 13,6; 8·50 = 400, 6·50 = 300, 4·3 = 12, 48·2500 = 120 000 = 12·10⁴;
  // 120/1000 = 0,12, 10·8·0,12 = 9,6, 9,6·1000 = 9600, 9600/1100 ≈ 8,7.
  // Datos reales, con su `fuente`: el Titicaca guarda unos 893 km³ (ILEC; 8372 km² por 107 m de hondo medio dan
  // ≈ 896 km³, cuadra) y la lluvia normal de febrero en Juliaca, 120,3 mm (SENAMHI). De todos los días, con «unos» y
  // sin fuente (Gerson, 17 nov): hielo a 0,92 g/cm³; tanques de techo de 1100 L.
  // El adobe no lleva `fuente` (decisión de Gerson, 17 nov): la que tenía (una revisión de la Revista Pakamuros, UNJ,
  // 2026) salió del índice de un buscador y su página no se pudo abrir para comprobarla, y la densidad de un adobe
  // cambia con la tierra y la paja de cada lugar. Por eso el enunciado la da como lo que es: unos 1,7 g/cm³, un valor
  // aproximado que se asume para el problema (contrato, punto 10: datos de libro con «unos»).
  const EJEMPLOS_AREAS = [
    { nivel: 1, titulo: 'Una chacra en metros cuadrados', figura: fo({ objeto: 'terreno', largo: '250 m', ancho: '100 m', texto: '2,5 ha' }),
      enunciado: ['Una chacra de quinua en Cabana mide ', dO('2,5 ha'), '. ¿Cuántos metros cuadrados son?'],
      datos: ['1 ha = 10 000 m²', 'Área de un rectángulo: A = largo × ancho'],
      solucion: [
        { texto: ['Una hectárea es un cuadrado de 100 m de lado: en ella caben 10 000 cuadros de 1 m².'] },
        { texto: ['Se multiplica por el factor que tiene m² arriba y ha abajo, y las hectáreas se tachan.'], ecuacion: [dO('2,5'), ' ', { tacha: 'ha' }, ' × ', { frac: [dF('10 000 m²'), ['1 ', { tacha: 'ha' }]] }, ' = ', dR('25 000 m²')] },
        { texto: ['Se comprueba con el dibujo: la chacra mide 250 m por 100 m.'], ecuacion: ['250 m × 100 m = ', dR('25 000 m²')] },
      ],
      respuesta: [dR('25 000 m²')] },
    { nivel: 1, titulo: 'Una botella en mililitros', figura: fo({ objeto: 'botella', texto: '2,5 L' }),
      enunciado: ['Una botella de agua dice ', dO('2,5 L'), '. ¿Cuántos mililitros son?'],
      datos: ['1 L = 1000 mL'],
      solucion: [
        { texto: ['El mililitro es mil veces más chico que el litro: el número tiene que ', dR('subir'), '.'] },
        { texto: ['Se multiplica por el factor que tiene mL arriba y L abajo, y los litros se tachan.'], ecuacion: [dO('2,5'), ' ', { tacha: 'L' }, ' × ', { frac: [dF('1000 mL'), ['1 ', { tacha: 'L' }]] }, ' = ', dR('2500 mL')] },
      ],
      respuesta: [dR('2500 mL')] },
    { nivel: 1, titulo: 'El tanque del techo', figura: fo({ objeto: 'tanque', texto: '1,1 m³' }),
      enunciado: ['El tanque de agua de una casa en Juliaca guarda ', dO('1,1 m³'), '. ¿Cuántos litros son?'],
      datos: ['1 m³ = 1000 L'],
      solucion: [
        { texto: ['Un metro cúbico es un cubo de 1 m de lado: dentro caben 1000 botellas de un litro.'] },
        { texto: ['Se multiplica por el factor que tiene L arriba y m³ abajo, y los m³ se tachan.'], ecuacion: [dO('1,1'), ' ', { tacha: 'm³' }, ' × ', { frac: [dF('1000 L'), ['1 ', { tacha: 'm³' }]] }, ' = ', dR('1100 L')] },
      ],
      respuesta: [dR('1100 L')] },
    { nivel: 1, titulo: 'Una vacuna en la jeringa', figura: fo({ objeto: 'jeringa', ml: 2.5, max: 5, texto: '2,5 mL' }),
      enunciado: ['En la posta, una enfermera pone ', dO('2,5 mL'), ' de vacuna en una jeringa. ¿Cuántos centímetros cúbicos son?'],
      datos: ['1 mL = 1 cm³'],
      solucion: [
        { texto: ['Un mililitro es lo que cabe en un cubito de 1 cm de lado: es la misma medida con dos nombres.'] },
        { texto: ['El factor vale 1 y el número no cambia.'], ecuacion: [dO('2,5'), ' ', { tacha: 'mL' }, ' × ', { frac: [dF('1 cm³'), ['1 ', { tacha: 'mL' }]] }, ' = ', dR('2,5 cm³')] },
      ],
      respuesta: [dR('2,5 cm³')] },
    { nivel: 1, titulo: 'El agua del lago Titicaca', figura: fo({ objeto: 'lago', nombre: 'Lago Titicaca', texto: '893 km³' }),
      enunciado: ['El lago Titicaca guarda unos ', dO('893 km³'), ' de agua. ¿Cuántos metros cúbicos son?'],
      datos: ['1 km³ = 10⁹ m³'],
      fuente: 'ILEC, World Lake Database, ficha del lago Titicaca (SAM-04)',
      solucion: [
        { texto: ['Un km³ es un cubo de 1 km de lado, y dentro caben mil millones de cubos de 1 m de lado; por eso el número sube mucho.'] },
        { texto: ['Se multiplica por el factor y el resultado se escribe en notación científica.'], ecuacion: [dO('893'), ' ', { tacha: 'km³' }, ' × ', { frac: [dF('10⁹ m³'), ['1 ', { tacha: 'km³' }]] }, ' = 893 × 10⁹ m³ = ', dR('8,93 × 10¹¹ m³')] },
      ],
      respuesta: [dR('8,93 × 10¹¹ m³')] },
    { nivel: 2, titulo: 'Una hoja en metros cuadrados', figura: fo({ objeto: 'hoja', ancho: '21 cm', alto: '29,7 cm', texto: '624 cm²' }),
      enunciado: ['Una hoja A4 cubre unos ', dO('624 cm²'), ' de la carpeta. ¿Cuántos metros cuadrados son?'],
      datos: ['1 m = 100 cm'],
      solucion: [
        { texto: ['La equivalencia que dan es de largo, pero aquí se cambia un área, así que el factor se eleva al cuadrado.'], ecuacion: [dF('1 m²'), ' = (100 cm)² = ', dF('10 000 cm²')] },
        { texto: ['Con ese factor, que tiene m² arriba y cm² abajo, los cm² se tachan.'], ecuacion: [dO('624'), ' ', { tacha: 'cm²' }, ' × ', { frac: [dF('1 m²'), ['10 000 ', { tacha: 'cm²' }]] }, ' = ', dR('0,0624 m²')] },
        { texto: ['Dividir solo entre 100 daría 6,24 m², más que una pizarra, y una hoja no puede ser tan grande.'] },
      ],
      respuesta: [dR('0,0624 m²'), ', no 6,24 m²'] },
    { nivel: 2, titulo: 'Losetas para el aula', figura: fo({ objeto: 'piso', largo: '8 m', ancho: '6 m', loseta: '40 cm', nx: 20, ny: 15 }),
      enunciado: ['El aula mide ', dO('8 m'), ' por ', dO('6 m'), '. Se cubre con losetas cuadradas de ', dO('40 cm'), ' de lado. ¿Cuántas losetas hacen falta?'],
      datos: ['1 m = 100 cm', 'Área de un rectángulo: A = largo × ancho', 'Área de un cuadrado: A = lado × lado'],
      solucion: [
        { texto: ['Primero se pasa todo a metros, 40 cm = 0,4 m, y se calcula el área de una loseta:'], ecuacion: ['0,4 m × 0,4 m = ', dO('0,16 m²')] },
        { texto: ['Luego se calcula el área del aula y se divide entre el área de una loseta:'], ecuacion: ['8 m × 6 m = 48 m²,   48 m² ÷ ', dO('0,16 m²'), ' = ', dR('300')] },
        { texto: ['Se comprueba por lados: caben 20 losetas a lo largo y 15 a lo ancho.'], ecuacion: ['20 × 15 = ', dR('300')] },
      ],
      respuesta: [dR('300 losetas')] },
    { nivel: 2, titulo: 'La piscina en litros', figura: fo({ objeto: 'piscina', largo: '12 m', ancho: '6 m', hondo: '1,5 m' }),
      enunciado: ['La piscina del colegio mide ', dO('12 m'), ' de largo, ', dO('6 m'), ' de ancho y ', dO('1,5 m'), ' de hondo. ¿Cuántos litros de agua le caben?'],
      datos: ['Volumen de una caja: V = largo × ancho × alto', '1 m³ = 1000 L'],
      solucion: [
        { texto: ['El agua llena una caja: su volumen es largo por ancho por hondo.'], ecuacion: [dO('12 m'), ' × ', dO('6 m'), ' × ', dO('1,5 m'), ' = ', dR('108 m³')] },
        { texto: ['Para pasar de m³ a litros, se usa el factor que tiene L arriba y m³ abajo.'], ecuacion: [dR('108'), ' ', { tacha: 'm³' }, ' × ', { frac: [dF('1000 L'), ['1 ', { tacha: 'm³' }]] }, ' = ', dR('108 000 L')] },
      ],
      respuesta: [dR('108 000 L')] },
    { nivel: 2, titulo: 'Una caja de 2 dm', figura: { pieza: 'fis-area', datos: { color: 'f', cubo: { n: 2, arriba: '2 dm', nombre: 'cada cubito: 1 dm de lado' } }, estado: {} },
      enunciado: ['Una caja cúbica de cartón mide ', dO('2 dm'), ' de lado. ¿Cuántos litros de agua le caben?'],
      datos: ['1 L = 1 dm³', 'Volumen de un cubo: V = lado × lado × lado'],
      solucion: [
        { texto: ['Un error frecuente es responder 2 L, pero un volumen lleva el lado tres veces: en el largo, en el ancho y en el alto.'] },
        { texto: ['En el dibujo caben 2 × 2 × 2 cubos de 1 dm, y cada uno es un litro.'], ecuacion: ['(', dO('2 dm'), ')³ = 2 × 2 × 2 dm³ = ', dR('8 dm³'), ' = ', dR('8 L')] },
      ],
      respuesta: [dR('8 L'), ', no 2 L'] },
    { nivel: 2, titulo: 'Un caño en m³ por hora', figura: fo({ objeto: 'cano', texto: '12 L/min' }),
      enunciado: ['De un caño salen ', dO('12 L/min'), ' de agua. ¿Cuántos metros cúbicos echa en una hora?'],
      datos: ['1 m³ = 1000 L', '1 h = 60 min'],
      solucion: [
        { texto: ['Hay dos unidades que cambiar, los litros a m³ y los minutos a horas, así que se usan dos factores.'] },
        { texto: ['Con los dos factores, los litros y los minutos se tachan.'], ecuacion: [{ frac: [[dO('12 '), { tacha: 'L' }], ['1 ', { tacha: 'min' }]] }, ' × ', { frac: [dF('1 m³'), ['1000 ', { tacha: 'L' }]] }, ' × ', { frac: [['60 ', { tacha: 'min' }], dF('1 h')] }, ' = ', dR('0,72 m³/h')] },
      ],
      respuesta: [dR('0,72 m³'), ' en una hora, o 720 L'] },
    { nivel: 3, titulo: 'La cerca de una hectárea', figura: fo({ objeto: 'terreno', cuadrado: true, largo: 'lado: ?', texto: '1 ha' }),
      enunciado: ['Don Teófilo cerca un terreno cuadrado de ', dO('1 ha'), ' con 4 vueltas de alambre. ¿Cuántos metros de alambre necesita?'],
      datos: ['1 ha = 10 000 m²', 'Área de un cuadrado: A = lado × lado', 'Perímetro de un cuadrado: 4 × lado'],
      solucion: [
        { texto: ['El área de un cuadrado es lado por lado, así que se busca el número que, multiplicado por sí mismo, da 10 000.'], ecuacion: ['lado = ', { raiz: '10 000 m²' }, ' = ', dO('100 m')] },
        { texto: ['Una vuelta de alambre rodea los 4 lados, y don Teófilo da 4 vueltas.'], ecuacion: ['4 × ', dO('100 m'), ' = 400 m,   4 × 400 m = ', dR('1600 m')] },
        { texto: ['El lado no es 10 000 ÷ 4: esa cuenta confunde el área con el perímetro.'] },
      ],
      respuesta: [dR('1600 m'), ' de alambre'] },
    { nivel: 3, titulo: 'Un bloque de hielo', figura: fo({ objeto: 'bloque', material: 'hielo', texto: '0,92 g/cm³', nombre: 'V = 0,5 m³' }),
      enunciado: ['El hielo tiene una densidad de unos ', dO('0,92 g/cm³'), '. ¿Cuál es la masa, en kilogramos, de un bloque de hielo de ', dO('0,5 m³'), '?'],
      datos: ['Densidad: ρ = m / V (masa entre volumen)', '1 kg = 1000 g', '1 m = 100 cm'],
      solucion: [
        { texto: ['Primero se pasa la densidad a kg/m³. La equivalencia que dan es de largo, y para un volumen el factor va al cubo.'], ecuacion: [dF('1 m³'), ' = (100 cm)³ = ', dF('1 000 000 cm³')] },
        { texto: ['Se usan dos factores: los g se tachan con los g, y los cm³ con los cm³.'], ecuacion: [{ frac: [[dO('0,92 '), tc('g')], ['1 ', tc('cm³')]] }, ' × ', { frac: [dF('1 kg'), ['1000 ', tc('g')]] }, ' × ', { frac: [['1 000 000 ', tc('cm³')], dF('1 m³')] }, ' = ', dO('920 kg/m³')] },
        { texto: ['Cada m³ de hielo tiene 920 kg, y el bloque tiene medio m³. De ρ = m / V se despeja la masa: m = ρ × V.'], ecuacion: [dO('920 kg/m³'), ' × ', dO('0,5 m³'), ' = ', dR('460 kg')] },
        { texto: ['Un error frecuente es elevar el 100 solo al cuadrado: daría 9,2 kg/m³ y un bloque de 4,6 kg, más liviano que una mochila.'] },
      ],
      respuesta: [dR('460 kg')] },
    { nivel: 3, titulo: 'La masa de un adobe', figura: fo({ objeto: 'bloque', material: 'adobe', largo: '40 cm', ancho: '20 cm', alto: '10 cm', texto: '1,7 g/cm³' }),
      enunciado: ['Un adobe mide ', dO('40 cm'), ' × ', dO('20 cm'), ' × ', dO('10 cm'), '. Asume que su densidad es de unos ', dO('1,7 g/cm³'), ', un valor aproximado. ¿Cuál es su masa en kilogramos?'],
      datos: ['Volumen de una caja: V = largo × ancho × alto', 'Densidad: ρ = m / V (masa entre volumen)', '1 kg = 1000 g'],
      solucion: [
        { texto: ['Primero se calcula su volumen, que es largo por ancho por alto.'], ecuacion: [dO('40 cm'), ' × ', dO('20 cm'), ' × ', dO('10 cm'), ' = ', dO('8000 cm³')] },
        { texto: ['La densidad dice cuántos gramos hay en cada cm³, así que se multiplica por el volumen.'], ecuacion: [dO('8000 '), { tacha: 'cm³' }, ' × ', { frac: [dO('1,7 g'), ['1 ', { tacha: 'cm³' }]] }, ' = 13 600 g'] },
        { texto: ['Al final se pasa a kilogramos con el factor que tiene kg arriba y g abajo.'], ecuacion: ['13 600 ', { tacha: 'g' }, ' × ', { frac: [dF('1 kg'), ['1000 ', { tacha: 'g' }]] }, ' = ', dR('13,6 kg')] },
      ],
      respuesta: [dR('13,6 kg')] },
    { nivel: 3, titulo: 'El plano de un dormitorio', figura: fo({ objeto: 'plano', ancho: '8 cm', alto: '6 cm', escala: '1 : 50' }),
      enunciado: ['En un plano a escala ', dO('1 : 50'), ', un dormitorio mide ', dO('8 cm'), ' por ', dO('6 cm'), '. ¿Cuál es su área real en m²?'],
      datos: ['Escala 1 : 50: cada largo real es 50 veces el del plano', 'Área de un rectángulo: A = largo × ancho', '1 m = 100 cm'],
      solucion: [
        { texto: ['Con la escala, cada largo del plano se multiplica por 50.'], ecuacion: [dO('8 cm'), ' × 50 = 400 cm = 4 m,   ', dO('6 cm'), ' × 50 = 300 cm = 3 m'] },
        { texto: ['El área real es largo por ancho.'], ecuacion: ['4 m × 3 m = ', dR('12 m²')] },
        { texto: ['El área no creció 50 veces sino 50 × 50 = 2500 veces: en el plano eran 48 cm².'], ecuacion: ['48 cm² × 2500 = 120 000 cm² = ', dR('12 m²')] },
      ],
      respuesta: [dR('12 m²')] },
    { nivel: 3, titulo: 'La lluvia sobre un techo', figura: fo({ objeto: 'techo', largo: '10 m', ancho: '8 m', lluvia: '120 mm' }),
      enunciado: ['En Juliaca, en todo el mes de febrero, llueven unos ', dO('120 mm'), '. ¿Cuántos litros de agua caen ese mes sobre un techo plano de ', dO('10 m'), ' por ', dO('8 m'), '?'],
      datos: ['120 mm de lluvia: una capa de agua de 120 mm de alto', 'Volumen de una caja: V = largo × ancho × alto', '1 m = 1000 mm', '1 m³ = 1000 L'],
      fuente: 'SENAMHI, boletín regional de Puno, febrero de 2021: normal de febrero en Juliaca, 120,3 mm',
      solucion: [
        { texto: ['La lluvia del mes es una capa de agua de 120 mm de alto sobre todo el techo, y esa altura se pasa a metros:'], ecuacion: [dO('120 mm'), ' ÷ 1000 = ', dO('0,12 m')] },
        { texto: ['El volumen de esa capa es largo por ancho por alto.'], ecuacion: [dO('10 m'), ' × ', dO('8 m'), ' × ', dO('0,12 m'), ' = ', dR('9,6 m³')] },
        { texto: ['Para pasar a litros, se multiplica por el factor que tiene L arriba y m³ abajo.'], ecuacion: [dR('9,6 '), { tacha: 'm³' }, ' × ', { frac: [dF('1000 L'), ['1 ', { tacha: 'm³' }]] }, ' = ', dR('9600 L')] },
        { texto: ['Para darse una idea, un tanque de techo guarda 1100 L, así que esa lluvia llenaría casi 9 tanques.'], ecuacion: ['9600 L ÷ 1100 L ≈ 8,7'] },
      ],
      respuesta: [dR('9600 L'), ' en el mes: casi 9 tanques de techo'] },
  ];

  const areas = {
    id: 'areas-volumenes',
    titulo: 'Áreas y volúmenes',
    pregunta: '¿Por qué un metro cuadrado no son 10 decímetros cuadrados?',
    temas: ['Conversión de unidades'],
    pieza: 'fis-area',
    lee: {
      tarjetas: [
        { titulo: 'Área: cuántos cuadros caben', texto: 'El área de un piso dice cuántos cuadros de una misma medida caben en él; un metro cuadrado, m², es un cuadro de 1 m de lado.' },
        { titulo: 'Volumen: cuántos cubos caben', texto: 'El volumen dice cuántos cubos de una medida caben dentro, por ejemplo cubitos de 1 cm de lado. Un litro es lo que cabe en un cubo de 10 cm de lado.' },
        { titulo: 'Medidas de terrenos', texto: 'En el campo, las chacras se miden en hectáreas, y una hectárea es un cuadrado de 100 m de lado.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a cubrir el mismo piso con cuadros de 1 m y con cuadros de 1 dm, que miden 10 cm de lado. Compara los dos números.' },
      ],
    },
    actividad: 'Cubrir el mismo piso con cuadros de 1 m y de 1 dm, y contarlos.',
    ejemplos: EJEMPLOS_AREAS,
    aprendizaje: 'De m² a dm², el número se multiplica por 100 y no por 10: el factor 10 entra una vez por cada lado.',
    juega: {
      consigna: 'Aquí hay un piso cuadrado cubierto dos veces: una con cuadros de 1 m y otra con cuadros de 1 dm.',
      mision: {
        texto: 'Cambia el lado hasta que el piso tenga 625 cuadros de 1 dm.',
        logrado: val => Math.abs(val.L - 2.5) < 1e-9,
        bien: 'Listo: 625 dm², que son 6,25 m², porque cada metro cuadrado guarda 100 decímetros cuadrados.',
      },
      voz: '¿Cuántos cuadros de 1 dm caben en uno de 1 m?',
      leyenda: [
        { s: Ar, t: 'el área del piso' },
        { s: 'm²', t: 'metro cuadrado: cuadro de 1 m de lado' },
        { s: 'dm²', t: 'decímetro cuadrado: cuadro de 10 cm de lado' },
      ],
      controles: [
        { id: 'L', etiqueta: 'Lado del piso', color: 'c-o', min: 1, max: 3, paso: 0.5, inicio: 2, unidad: 'm', decimales: 1 },
      ],
      dibujo: val => pisoDoble(val.L),
      lectura: val => [Ar, ` = ${f(val.L * val.L, 2)} m² = ${f(val.L * val.L * 100, 0)} dm²`],
      minimo: 3,
    },
    predice: {
      pregunta: '¿Cuántos cuadraditos de 1 cm de lado caben en un cuadrado de 1 m²?',
      datos: ['1 m = 100 cm', '1 m²: un cuadrado de 1 m de lado'],
      opciones: [
        { id: 'c', texto: '10 000', correcta: true },
        { id: 'fila', texto: '100', error: 'CONV-CUADRADO', siFuera: 'Esos son los que caben en una sola fila, porque 1 m tiene 100 cm; pero el cuadrado tiene 100 filas, así que hay que multiplicar por 100 otra vez.' },
        { id: 'mil', texto: '1000', error: 'CONV-CUADRADO', siFuera: 'Mil serían solo 10 filas de 100, como si el cuadrado tuviera 10 cm de alto; en 1 m caben 100 filas.' },
        { id: 'millon', texto: '1 000 000', error: 'CONV-CUBO', siFuera: 'Un millón es lo que cabe en un metro cúbico, donde el factor 100 entra tres veces: largo, ancho y alto. Un cuadrado no tiene alto.' },
      ],
      dibujo: { datos: { color: 'f', cuadros: [{ lado: 1, celdas: 1, arriba: '1 m', abajo: '1 m²', nombre: 'un cuadro de 1 m de lado' }] }, estado: {} },
      revelar: { datos: Object.assign({ color: 'f' }, VISTAS_AREA[1]), estado: {} },
      coincide: 'Coincide: 100 filas de 100 cuadraditos son 10 000 cm².',
    },
    mira: {
      haz: ['Cuenta las 10 filas', 'Parte un dm² en cm²', 'Pasa al volumen', 'Compáralo con un litro', 'Llena un metro cúbico'],
      datos: { color: 'f', vistas: VISTAS_AREA },
      pasos: [
        { estado: { vista: 0 }, texto: 'Un metro tiene 10 dm: en una fila caben 10 cuadros de 1 dm.', ecuacion: ['1 m = 10 dm'] },
        { estado: { vista: 0 }, texto: 'Son 10 filas de 10: el factor 10 entra dos veces.', ecuacion: ['1 m² = 10 dm × 10 dm = 100 dm²'] },
        { estado: { vista: 1 }, texto: 'Cada dm² tiene 100 cm², así que en un m² caben 100 veces 100 cm².', ecuacion: ['1 m² = 100 × 100 cm² = 10 000 cm²'] },
        { estado: { vista: 2 }, texto: 'En un volumen el factor entra tres veces: largo, ancho y alto.', ecuacion: ['1 dm³ = 10 × 10 × 10 cm³ = 1000 cm³'] },
        { estado: { vista: 2 }, texto: 'Un cubo de 10 cm de lado guarda justo un litro.', ecuacion: ['1 dm³ = 1 L = 1000 cm³'] },
        { estado: { vista: 2 }, texto: 'En un metro cúbico caben 10 por 10 por 10 de esos cubos, es decir, 1000 litros.', ecuacion: ['1 m³ = (10 dm)³ = 1000 dm³ = 1000 L'] },
      ],
    },
    regla: {
      texto: 'Un área es largo por ancho, así que el factor de largo entra dos veces: va al cuadrado. Un volumen es largo por ancho por alto, así que va al cubo. Por eso 1 m² son 100 × 100 cm², no 100. De una unidad grande a una chica se multiplica, porque caben muchas; al revés, se divide.',
      ecuacion: ['1 m² = (100 cm)² = 10 000 cm²', '   ·   ', '1 m³ = (10 dm)³ = 1000 dm³ = 1000 L'],
      condicion: 'se cambia de unidad dentro de una misma magnitud, un área a otra área o un volumen a otro volumen. Un largo no se pasa a área: 2 m no son 4 m², porque falta saber el ancho.',
    },
    mundo: MUNDO.areas,
    // Datos de largo, no la equivalencia ya elevada (auditoría, 17 nov): elevar al cuadrado o al cubo es lo que se
    // practica. Cinco tipos: hectáreas, m² a cm², litros a m³, cm³ a litros y m³ a cm³.
    resuelve: {
      pieza: 'fis-area',
      generar(s) {
        const r = azar(s + 900), tipo = s % 5;
        if (tipo === 0) {
          const ha = r.de(CHACRAS);
          return {
            enunciado: `Una chacra en Puno mide ${f(ha, 1)} hectáreas. ¿Cuántos m² son?`,
            datos: [HA],
            dibujo: { datos: { color: 'f', cuadros: [{ lado: 100, celdas: 0.1, arriba: '100 m', abajo: '1 ha', nombre: 'cada cuadro: 10 m × 10 m' }] }, estado: {} },
            pasos: [
              { tipo: 'pide', texto: 'Piden la misma área en metros cuadrados.' },
              { tipo: 'datos', texto: `La chacra mide ${f(ha, 1)} ha, y una hectárea es un cuadrado de 100 m de lado.` },
              { tipo: 'regla', texto: 'Un área es lado por lado: en una hectárea caben 100 por 100 metros cuadrados.', ecuacion: ['1 ha = 100 m × 100 m = 10 000 m²'] },
              { tipo: 'cuentas', texto: 'Como cada hectárea tiene 10 000 m², se multiplica por 10 000.', ecuacion: [`${f(ha, 1)} × 10 000 = ${f(ha * 10000, 0)} m²`] },
              { tipo: 'sentido', texto: 'El m² es mucho más chico que la hectárea: el número tenía que subir, y subió mucho.' },
            ],
            respuesta: `${f(ha * 10000, 0)} m²`,
          };
        }
        if (tipo === 1) {
          const m2 = r.de(PIZARRAS);
          return {
            enunciado: `Una pizarra tiene ${f(m2, 1)} m² de área. ¿Cuántos cm² son?`,
            datos: ['1 m = 100 cm'],
            pasos: [
              { tipo: 'pide', texto: 'Piden la misma área en centímetros cuadrados.' },
              { tipo: 'datos', texto: `La pizarra tiene ${f(m2, 1)} m².` },
              { tipo: 'regla', texto: 'En un área, el factor va al cuadrado: un m² es un cuadro de 100 cm por 100 cm.', ecuacion: ['1 m² = (100 cm)² = 10 000 cm²'] },
              { tipo: 'cuentas', texto: 'Se multiplica por 10 000, no por 100.', ecuacion: [`${f(m2, 1)} × 10 000 = ${f(m2 * 10000, 0)} cm²`] },
              { tipo: 'sentido', texto: 'Un cm² es más o menos del tamaño de una uña, así que en una pizarra caben muchísimos.' },
            ],
            respuesta: `${f(m2 * 10000, 0)} cm²`,
          };
        }
        if (tipo === 2) {
          const L = r.de(TANQUES);
          return {
            enunciado: `Un tanque de agua del techo guarda ${f(L, 0)} L. ¿Cuántos m³ son?`,
            datos: ['1 m = 10 dm', '1 L = 1 dm³'],
            dibujo: { datos: { color: 'f', cubo: { n: 10, arriba: '1 m = 10 dm', nombre: 'cada cubito: 1 dm³ = 1 L' } }, estado: {} },
            pasos: [
              { tipo: 'pide', texto: 'Piden el mismo volumen en metros cúbicos.' },
              { tipo: 'datos', texto: `El tanque guarda ${f(L, 0)} litros, y cada litro es un dm³.` },
              { tipo: 'regla', texto: 'En un volumen el factor va al cubo: un m³ es un cubo de 10 dm de lado.', ecuacion: ['1 m³ = (10 dm)³ = 1000 dm³ = 1000 L'] },
              { tipo: 'cuentas', texto: 'Como un m³ tiene 1000 L, se divide entre 1000.', ecuacion: [`${f(L, 0)} ÷ 1000 = ${f(L / 1000, 2)} m³`] },
              { tipo: 'sentido', texto: 'Un m³ es un cubo de 1 m de lado, y el agua de un tanque de techo cabe en uno o en pocos de esos cubos.' },
            ],
            respuesta: `${f(L / 1000, 2)} m³`,
          };
        }
        if (tipo === 3) {
          const cm3 = r.de(BOTELLAS);
          return {
            enunciado: `Una botella tiene ${f(cm3, 0)} cm³ de gaseosa. ¿Cuántos litros son?`,
            datos: ['1 dm = 10 cm', '1 L = 1 dm³'],
            pasos: [
              { tipo: 'pide', texto: 'Piden el mismo volumen en litros.' },
              { tipo: 'datos', texto: `La botella tiene ${f(cm3, 0)} cm³, y un litro es un dm³.` },
              { tipo: 'regla', texto: 'En un volumen el factor va al cubo: un litro es un cubo de 10 cm de lado.', ecuacion: ['1 L = 1 dm³ = (10 cm)³ = 1000 cm³'] },
              { tipo: 'cuentas', texto: 'Como un litro tiene 1000 cm³, se divide entre 1000.', ecuacion: [`${f(cm3, 0)} ÷ 1000 = ${f(cm3 / 1000, 3)} L`] },
              { tipo: 'sentido', texto: 'Una botella personal tiene menos de un litro, así que el resultado tiene sentido.' },
            ],
            respuesta: `${f(cm3 / 1000, 3)} L`,
          };
        }
        const m3 = r.de(BALDES);
        return {
          enunciado: `Un balde guarda ${f(m3, 3)} m³ de agua. ¿Cuántos cm³ son?`,
          datos: ['1 m = 100 cm'],
          pasos: [
            { tipo: 'pide', texto: 'Piden el mismo volumen en centímetros cúbicos.' },
            { tipo: 'datos', texto: `El balde guarda ${f(m3, 3)} m³.` },
            { tipo: 'regla', texto: 'En un volumen, el factor va al cubo: 100 cm en el largo, en el ancho y en el alto.', ecuacion: ['1 m³ = (100 cm)³ = 1 000 000 cm³'] },
            { tipo: 'cuentas', texto: 'Como un m³ tiene un millón de cm³, se multiplica por 1 000 000.', ecuacion: [`${f(m3, 3)} × 1 000 000 = ${f(m3 * 1e6, 0)} cm³`] },
            { tipo: 'sentido', texto: `${f(m3 * 1e6, 0)} cm³ son ${f(m3 * 1000, 0)} L, lo que guarda un balde de los de casa.` },
          ],
          respuesta: `${f(m3 * 1e6, 0)} cm³`,
        };
      },
    },
    ahoraTu: {
      generar(s) {
        // Otro tipo que el del ejemplo resuelto con la misma semilla (lector en frío, 16 nov: «es casi el mismo problema»).
        const r = azar(s), tipo = (s + 2) % 5;
        if (tipo === 0) {
          const ha = r.de(CHACRAS);
          return {
            pregunta: `Una chacra mide ${f(ha, 1)} hectáreas. ¿Cuántos m² son?`,
            datos: [HA],
            opciones: opciones(ha * 10000, [
              { id: 'cien', valor: ha * 100, error: 'CONV-CUADRADO', siFuera: 'Multiplicar por 100 cuenta solo un lado, como si la hectárea fuera una fila de 100 m; es un cuadrado de 100 m por 100 m, así que tiene 10 000 m².' },
              { id: 'mil', valor: ha * 1000, error: 'CONV-CUADRADO', siFuera: 'Mil no sale de los lados de la hectárea, que dan 100 × 100 = 10 000 m²; mil es el factor de kilómetros a metros, otra equivalencia.' },
              { id: 'inverso', valor: ha / 10000, error: 'CONV-INVERSO', siFuera: 'Dividir achica el número, como si el m² fuera más grande que la hectárea; es mucho más chico, así que caben muchos y el número sube.' },
            ], x => `${fc(x)} m²`),
            solucion: { texto: 'Una hectárea es un cuadrado de 100 m × 100 m, es decir, 10 000 m².', ecuacion: [`${f(ha, 1)} × 10 000 = ${f(ha * 10000, 0)} m²`] },
          };
        }
        if (tipo === 1) {
          const m2 = r.de(PIZARRAS);
          return {
            pregunta: `Una pizarra tiene ${f(m2, 1)} m². ¿Cuántos cm² son?`,
            datos: ['1 m = 100 cm'],
            opciones: opciones(m2 * 10000, [
              { id: 'cien', valor: m2 * 100, error: 'CONV-CUADRADO', siFuera: 'Multiplicar por 100 pasa un largo a cm, pero un área es largo por ancho: el 100 entra dos veces, 100 × 100 = 10 000.' },
              { id: 'millon', valor: m2 * 1e6, error: 'CONV-CUBO', siFuera: 'Un millón sirve para pasar de m³ a cm³, porque un volumen tiene largo, ancho y alto; un área no tiene alto, así que el factor va solo dos veces.' },
              { id: 'inverso', valor: m2 / 10000, error: 'CONV-INVERSO', siFuera: 'Dividir achica el número, como si el cm² fuera más grande que el m²; es mucho más chico, así que el número sube.' },
            ], x => `${fc(x)} cm²`),
            solucion: { texto: 'En un área, el factor va al cuadrado, 100 × 100 = 10 000, porque cada m² es un cuadro de 100 cm por 100 cm.', ecuacion: [`${f(m2, 1)} × 10 000 = ${f(m2 * 10000, 0)} cm²`] },
          };
        }
        if (tipo === 2) {
          const L = r.de(TANQUES);
          return {
            pregunta: `Un tanque de agua guarda ${f(L, 0)} L. ¿Cuántos m³ son?`,
            datos: ['1 m = 10 dm', '1 L = 1 dm³'],
            opciones: opciones(L / 1000, [
              { id: 'por', valor: L * 1000, error: 'CONV-INVERSO', siFuera: 'Multiplicar agranda el número, como si el m³ fuera más chico que el litro; en un m³ caben 1000 litros, así que el número baja.' },
              { id: 'cien', valor: L / 100, error: 'CONV-CUADRADO', siFuera: 'Dividir entre 100 usa el factor al cuadrado, como en un área; un volumen tiene largo, ancho y alto, así que va al cubo: 10 × 10 × 10 = 1000.' },
              { id: 'diez', valor: L / 10, error: 'CONV-UNO', siFuera: 'Dividir entre 10 cambia solo un largo; un m³ es un cubo de 10 dm por lado, así que tiene 10 × 10 × 10 = 1000 dm³, es decir, 1000 L.' },
            ], x => `${fc(x)} m³`),
            solucion: { texto: 'Un m³ es un cubo de 10 dm de lado, así que tiene 1000 dm³, que son 1000 L; por eso se divide entre 1000.', ecuacion: [`${f(L, 0)} ÷ 1000 = ${f(L / 1000, 2)} m³`] },
          };
        }
        if (tipo === 3) {
          const cm3 = r.de(BOTELLAS);
          return {
            pregunta: `Una botella tiene ${f(cm3, 0)} cm³. ¿Cuántos litros son?`,
            datos: ['1 dm = 10 cm', '1 L = 1 dm³'],
            opciones: opciones(cm3 / 1000, [
              { id: 'cien', valor: cm3 / 100, error: 'CONV-CUADRADO', siFuera: 'Dividir entre 100 usa el factor al cuadrado, como en un área; un litro es un cubo de 10 cm por lado, (10 cm)³ = 1000 cm³.' },
              { id: 'por', valor: cm3 * 1000, error: 'CONV-INVERSO', siFuera: 'Multiplicar agranda el número, como si el litro fuera más chico que el cm³; en un litro caben 1000 cm³, así que el número baja.' },
              { id: 'diez', valor: cm3 / 10, error: 'CONV-UNO', siFuera: 'Dividir entre 10 cambia solo un largo; un litro es un cubo de 10 cm por lado, así que tiene 10 × 10 × 10 = 1000 cm³.' },
            ], x => `${fc(x)} L`),
            solucion: { texto: 'Un litro es un dm³, un cubo de 10 cm de lado, así que tiene 1000 cm³; por eso se divide entre 1000.', ecuacion: [`${f(cm3, 0)} ÷ 1000 = ${f(cm3 / 1000, 3)} L`] },
          };
        }
        const m3 = r.de(BALDES);
        return {
          pregunta: `Un balde guarda ${f(m3, 3)} m³ de agua. ¿Cuántos cm³ son?`,
          datos: ['1 m = 100 cm'],
          opciones: opciones(m3 * 1e6, [
            { id: 'cien', valor: m3 * 100, error: 'CONV-UNO', siFuera: 'Multiplicar por 100 pasa solo un largo; un m³ tiene 100 cm de largo, 100 de ancho y 100 de alto, así que tiene 1 000 000 cm³.' },
            { id: 'diezmil', valor: m3 * 10000, error: 'CONV-CUADRADO', siFuera: 'Multiplicar por 10 000 usa el factor al cuadrado, que sirve para un área; un volumen también tiene alto, así que el factor va al cubo.' },
            { id: 'inverso', valor: m3 / 1e6, error: 'CONV-INVERSO', siFuera: 'Dividir achica el número, como si el cm³ fuera más grande que el m³; es mucho más chico, así que el número sube.' },
          ], x => `${fc(x)} cm³`),
          solucion: { texto: 'En un volumen, el factor va al cubo, (100 cm)³ = 1 000 000 cm³: cada m³ guarda un millón de cubitos de 1 cm.', ecuacion: [`${f(m3, 3)} × 1 000 000 = ${f(m3 * 1e6, 0)} cm³`] },
        };
      },
    },
  };

  // ---------- Idea 3: los dos lados de una fórmula tienen la misma dimensión ----------
  // Rehecha el 16 nov contra el contrato «se entiende sin profesor» (docs/plan-calidad.md): Gerson no entendió las
  // «fichas huecas que dividen» ni la lectura «L⁻² T⁻¹: sin nombre en el SI». Ahora es una balanza (pieza
  // fis-balanza-dim): a cada lado, de qué está hecho ese lado de una fórmula real, escrito en letras.
  // Cambia: la fórmula que se prueba · Permanece: la distancia d a la izquierda (L) ·
  // Progresa: cuáles cuadran · Se reserva: despejar la dimensión de una constante k · Debe verse: se opera como con letras.
  // Letras (17 nov): P es la presión y Pot, la potencia (una letra, un significado en la unidad).
  const DIM = { L: [0, 1, 0], T: [0, 0, 1], M: [1, 0, 0], v: [0, 1, -1], a: [0, 1, -2], F: [1, 1, -2], E: [1, 2, -2], Pot: [1, 2, -3], P: [1, -1, -2], area: [0, 2, 0] };
  const SUPS = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const dimTxt = e => {
    const ps = ['M', 'L', 'T'].map((x, i) => (e[i] ? (e[i] === 1 ? x : x + String(e[i]).split('').map(c => SUPS[c]).join('')) : '')).filter(Boolean);
    return ps.length ? ps.join(' ') : '1';
  };
  const suma = (a, b, n = 1) => a.map((x, i) => x + n * b[i]);
  // Fórmulas que alguien propone para la distancia d de una combi: la balanza dice cuáles pueden estar bien.
  const FORMULAS = {
    'v/t': { der: 'v / t', exps: [0, 1, -2], cuenta: 'L T⁻¹ ÷ T = L T⁻²' },
    'vt': { der: 'v · t', exps: [0, 1, 0], cuenta: 'L T⁻¹ × T = L' },
    'vt2': { der: 'v · t²', exps: [0, 1, 1], cuenta: 'L T⁻¹ × T² = L T' },
    'at': { der: 'a · t', exps: [0, 1, -1], cuenta: 'L T⁻² × T = L T⁻¹' },
    'at2': { der: '½ a · t²', exps: [0, 1, 0], cuenta: 'L T⁻² × T² = L' },
  };
  const balanzaD = f => ({ datos: { izq: { nombre: 'd', exps: DIM.L }, der: { nombre: FORMULAS[f].der, exps: FORMULAS[f].exps } }, estado: {} });
  const VISTAS_K = [
    { izq: { nombre: 'x', exps: DIM.L }, der: { nombre: 'k · t²', oculta: true } },
    { izq: { nombre: 'x', exps: DIM.L }, der: { nombre: 'k · t²', oculta: true } },
    { izq: { nombre: 'x', exps: DIM.L }, der: { nombre: 'k · t²', exps: DIM.L } },
  ];
  // Fórmulas con sumas: d, v, x distancias o rapideces; a aceleración; t tiempo (v₀, rapidez del inicio).
  const L1 = [0, 1, 0], V1 = [0, 1, -1], A1 = [0, 1, -2], V2 = [0, 2, -2];
  // `datos` dice qué es cada letra (va en el enunciado); `dat`, las unidades y las dimensiones de base que el alumno
  // necesita para deducir (contrato, punto 13: van en el recuadro «Datos», no en el enunciado).
  const BASE_DIM = 'Dimensiones de base: masa, M; longitud, L; tiempo, T';
  // Lo que el resuelto usa y hay que decir (lector en frío, 17 nov): los corchetes, el punto y la regla de los exponentes.
  const LEE_DIM = '[x] se lee «la dimensión de x»; a · b se lee «a por b»';
  const EXP_DIM = 'Exponentes: al multiplicar se suman (L × L² = L³); al dividir se restan (L³ ÷ L = L²)';
  const UN_VA = 'v se mide en m/s y a, en m/s²', UN_VV = 'v y v₀ se miden en m/s; a, en m/s²';
  // En los datos no va «un número como ½ no tiene dimensión»: descartaba la opción «el número suelto la rompe»
  // (auditoría, 17 nov). Es una regla de la idea (Lee, tarjeta 3), no un dato.
  const SUMAS = [
    { f: 'd = v·t + ½·a·t²', izq: ['d', L1], terminos: [['v·t', L1], ['½·a·t²', L1]], datos: 'd es una distancia, v una rapidez, a una aceleración y t un tiempo.', dat: [UN_VA, BASE_DIM, LEE_DIM] },
    { f: 'd = v·t + a·t', izq: ['d', L1], terminos: [['v·t', L1], ['a·t', V1]], datos: 'd es una distancia, v una rapidez, a una aceleración y t un tiempo.', dat: [UN_VA, BASE_DIM, LEE_DIM] },
    { f: 'v = v₀ + a·t', izq: ['v', V1], terminos: [['v₀', V1], ['a·t', V1]], datos: 'v y v₀ son rapideces, a una aceleración y t un tiempo.', dat: [UN_VV, BASE_DIM, LEE_DIM] },
    { f: 'v = v₀ + a·t²', izq: ['v', V1], terminos: [['v₀', V1], ['a·t²', L1]], datos: 'v y v₀ son rapideces, a una aceleración y t un tiempo.', dat: [UN_VV, BASE_DIM, LEE_DIM] },
    { f: 'v² = v₀² + 2·a·d', izq: ['v²', V2], terminos: [['v₀²', V2], ['2·a·d', V2]], datos: 'v y v₀ son rapideces, a una aceleración y d una distancia.', dat: [UN_VV, BASE_DIM, LEE_DIM] },
    { f: 'x = v·t + d/t', izq: ['x', L1], terminos: [['v·t', L1], ['d/t', V1]], datos: 'x y d son distancias, v una rapidez y t un tiempo.', dat: ['v se mide en m/s', BASE_DIM, LEE_DIM] },
  ];
  // Despejar k en Q = k · F o Q = k · F²: Q es la magnitud del lado izquierdo y F, la que multiplica a k.
  const MAGS = [['F', 'una fuerza', 'masa por aceleración'], ['E', 'una energía', 'fuerza por distancia'], ['Pot', 'una potencia', 'energía entre tiempo'], ['P', 'una presión', 'fuerza entre área']];
  const FACTORES = [['v', 'una rapidez', 'v'], ['a', 'una aceleración', 'a'], ['area', 'un área', 'S'], ['L', 'una longitud', 'x'], ['T', 'un tiempo', 't']];
  // Una pareja (Q, F) distinta de la que «Ahora tú» saca con la misma semilla (sus dos primeros azares: r.de(MAGS) y
  // r.de(FACTORES)).
  const PAREJAS = MAGS.flatMap(q => FACTORES.map(fa => [q, fa]));
  const otroPar = s => {
    const ra = azar(s), qi = Math.floor(ra() * MAGS.length), fi = Math.floor(ra() * FACTORES.length);
    const ia = qi * FACTORES.length + fi, ib = Math.floor(azar(s + 900)() * (PAREJAS.length - 1));
    return PAREJAS[(ia + 1 + ib) % PAREJAS.length];
  };
  // Ejemplos resueltos de «Análisis dimensional» (pestaña «Ejemplos», 16 nov): 3 niveles × 5, con el molde de
  // EJEMPLOS_UNIDADES. Colores: la regla de la cabecera (la dimensión de una magnitud, naranja aunque se pida; la
  // incógnita y el veredicto, violeta). Notación de la app: [v] = L T⁻¹.
  // Datos (contrato, punto 13): la fórmula, las unidades de lo que no se pide (g en m/s²) o su dimensión ([F] si no es
  // lo que se pide), las dimensiones de base, qué es [ ] y «·» y la regla de los exponentes. Nunca la dimensión que se
  // pide ni un paso hecho: el péndulo avisa que T es el período y L el largo, pero el alumno escribe [T] y [L].
  // Las figuras no dan el veredicto (17 nov): la balanza de «¿cuadra?» lleva los lados por calcular con «?».
  // El nivel 1 usa letras, no números que después no se usan (lector en frío, 17 nov: el adobe con sus medidas).
  // Exponentes recalculados con un script aparte, fuera del repo, como vectores (M, L, T), 17 nov:
  // v = (0,1,−1), A = (0,2,0), ρ = (1,−3,0), F = (1,1,−2), P = (1,−1,−2); v·t y ½·a·t² = (0,1,0); m·g·h = (1,2,−2);
  // m·v²/t = (1,2,−3) ≠ F = (1,1,−2), m·v/t = (1,1,−2); v², v₀² y 2·a·d = (0,2,−2); ρ·g = (1,−2,−2) ≠ P;
  // péndulo (T, L y g): x + y = 0, −2y = 1 → x = ½, y = −½; [k₁] = E/v² = M, [k₂] = E/P = L³;
  // [k₁/k₂] = (0,1,−2) − (0,1,−1) = T⁻¹; [G] = F·L²/M² = (−1,3,−2); aire: (1,−3+2x+y,−y) = (1,1,−2) → y = 2, x = 1.
  // Un color por magnitud (molde §5b): la dimensión de cada magnitud con nombre, naranja (dM), también cuando es lo
  // que se pide; el área A, violeta (dA2), como en la idea 2; la incógnita (k, k₁, k₂, G, un exponente) con su
  // dimensión o su valor, violeta (dX); el veredicto de «¿cuadra?», violeta (dV).
  const dA2 = t => ({ v: 'c-f', t, m: 'área' }), dM = t => ({ v: 'c-o', t, m: 'magnitud' }), dX = t => ({ v: 'c-f', t, m: 'incógnita' }), dV = t => ({ v: 'c-f', t, m: 'veredicto' });
  // La balanza de un ejemplo: un lado sin exps se muestra con «?»; sin veredicto ni inclinación (planteamiento).
  const lado = (nombre, exps) => (exps ? { nombre, exps } : { nombre, oculta: true });
  const bal = (iz, ie, de, ee) => ({ pieza: 'fis-balanza-dim', datos: { izq: lado(iz, ie), der: lado(de, ee), sinVeredicto: true }, estado: {} });
  const EJEMPLOS_DIM = [
    { nivel: 1, titulo: 'La dimensión de una rapidez', figura: fo({ objeto: 'atleta', distancia: 'd', tiempo: 't' }),
      enunciado: ['Un corredor recorre una distancia d en un tiempo t. ¿Cuál es la dimensión de su rapidez v?'],
      datos: ['Rapidez: v = d / t (distancia entre tiempo)', BASE_DIM, LEE_DIM],
      solucion: [
        { texto: ['Una distancia es una longitud, de dimensión L, y un tiempo tiene dimensión T.'], ecuacion: ['[d] = ', dM('L'), ',   [t] = ', dM('T')] },
        { texto: ['Se dividen las letras: L entre T se escribe L T⁻¹.'], ecuacion: ['[v] = ', { frac: [dM('L'), dM('T')] }, ' = ', dM('L T⁻¹')] },
      ],
      respuesta: ['[v] = ', dM('L T⁻¹'), ', en m/s o en km/h'] },
    { nivel: 1, titulo: 'La dimensión de un área', figura: fo({ objeto: 'terreno', largo: 'largo', ancho: 'ancho', texto: 'A', colorTexto: 'f' }),
      enunciado: ['Una chacra es un rectángulo. ¿Cuál es la dimensión de su área A?'],
      datos: ['Área de un rectángulo: A = largo × ancho', BASE_DIM, LEE_DIM],
      solucion: [
        { texto: ['Cada lado del rectángulo es una longitud, de dimensión L.'] },
        { texto: ['Se multiplican las letras: L por L es L².'], ecuacion: ['[A] = ', dM('L'), ' × ', dM('L'), ' = ', dA2('L²')] },
        { texto: ['Por eso un área va en m² o en hectáreas: siempre es una longitud al cuadrado.'] },
      ],
      respuesta: ['[A] = ', dA2('L²')] },
    { nivel: 1, titulo: 'La dimensión de una densidad', figura: fo({ objeto: 'bloque', material: 'adobe', texto: 'masa m, volumen V' }),
      enunciado: ['Un adobe tiene una masa m y ocupa un volumen V. ¿Cuál es la dimensión de su densidad ρ?'],
      datos: ['Densidad: ρ = m / V (masa entre volumen)', 'Un volumen es largo × ancho × alto', BASE_DIM, LEE_DIM],
      solucion: [
        { texto: ['La masa tiene dimensión M, y el volumen es largo por ancho por alto: L tres veces.'], ecuacion: ['[m] = ', dM('M'), ',   [V] = L × L × L = ', dM('L³')] },
        { texto: ['Dividir entre L³ se escribe con exponente negativo: L⁻³.'], ecuacion: ['[ρ] = ', { frac: [dM('M'), dM('L³')] }, ' = ', dM('M L⁻³')] },
      ],
      respuesta: ['[ρ] = ', dM('M L⁻³'), ', en kg/m³ o en g/cm³'] },
    { nivel: 1, titulo: 'La dimensión de una fuerza', figura: fo({ objeto: 'caja', masa: 'm', fuerza: 'F', aceleracion: 'a', color2: 'o' }),
      enunciado: ['Un estudiante empuja una caja de masa m y le da una aceleración a. ¿Cuál es la dimensión de la fuerza F?'],
      datos: ['Fuerza: F = m · a (masa por aceleración)', 'La aceleración a se mide en m/s²', BASE_DIM, LEE_DIM],
      solucion: [
        { texto: ['La aceleración va en m/s², metros entre segundos al cuadrado, así que es una longitud entre T².'], ecuacion: ['[a] = L ÷ T² = ', dM('L T⁻²')] },
        { texto: ['La masa tiene dimensión M, y se multiplican las letras de la masa y de la aceleración.'], ecuacion: ['[F] = ', dM('M'), ' × ', dM('L T⁻²'), ' = ', dM('M L T⁻²')] },
      ],
      respuesta: ['[F] = ', dM('M L T⁻²'), '; en el SI, el newton'] },
    { nivel: 1, titulo: 'La dimensión de una presión', figura: fo({ objeto: 'presion', fuerza: 'F', area: 'A', texto: 'la presión P', colorP: 'o', colorArea: 'f' }),
      enunciado: ['Una caja apoyada aprieta el piso con su peso, repartido en su base. ¿Cuál es la dimensión de la presión P que hace?'],
      datos: ['Presión: P = F / A (fuerza entre área)', '[F] = M L T⁻² (una fuerza)', '[A] = L² (un área)', EXP_DIM, LEE_DIM],
      solucion: [
        { texto: ['Se dividen las letras, como en una fracción.'], ecuacion: ['[P] = ', { frac: [dM('M L T⁻²'), dA2('L²')] }] },
        { texto: ['Como L² está dividiendo, los exponentes de L se restan, 1 − 2 = −1, y las demás letras quedan igual.'], ecuacion: ['[P] = M L¹⁻² T⁻² = ', dM('M L⁻¹ T⁻²')] },
      ],
      respuesta: ['[P] = ', dM('M L⁻¹ T⁻²')] },
    { nivel: 2, titulo: '¿Cuadra la fórmula del MRUV?', figura: bal('v · t', null, '½ a t²', null),
      enunciado: ['¿Puede estar bien escrita d = v·t + ½·a·t²? Aquí d es una distancia, v una rapidez, a una aceleración y t un tiempo.'],
      datos: [UN_VA, BASE_DIM, LEE_DIM, EXP_DIM],
      solucion: [
        { texto: ['En una suma, cada término debe tener la dimensión del otro lado: [d] = L.'] },
        { texto: ['En el primer término, T⁻¹ por T da T⁰, que vale 1 y no se escribe.'], ecuacion: ['[v·t] = ', dM('L T⁻¹'), ' × ', dM('T'), ' = ', dM('L')] },
        { texto: ['En el segundo término, el ½ es un número y no tiene dimensión, y T⁻² por T² también da T⁰.'], ecuacion: ['[½·a·t²] = ', dM('L T⁻²'), ' × ', dM('T²'), ' = ', dM('L')] },
      ],
      respuesta: [dV('Sí'), ': los dos términos son ', dM('L'), ', como d'] },
    { nivel: 2, titulo: 'La energía para subir agua', figura: fo({ objeto: 'tanque', texto: 'masa m', altura: 'h' }),
      enunciado: ['Para subir agua de masa m al tanque, a una altura h, hace falta la energía E = m·g·h, con g la aceleración de la gravedad. ¿Cuadran sus dos lados?'],
      datos: ['[E] = M L² T⁻² (una energía)', 'g se mide en m/s²', BASE_DIM, LEE_DIM, EXP_DIM],
      solucion: [
        { texto: ['Primero se escribe cada letra con su dimensión: m es una masa, g una aceleración y h una longitud.'], ecuacion: ['[m] = ', dM('M'), ',   [g] = ', dM('L T⁻²'), ',   [h] = ', dM('L')] },
        { texto: ['Al multiplicarlas, las dos L se juntan: L × L = L².'], ecuacion: ['[m·g·h] = M × L T⁻² × L = ', dM('M L² T⁻²')] },
      ],
      respuesta: [dV('Sí'), ': los dos lados son ', dM('M L² T⁻²')] },
    { nivel: 2, titulo: 'Una fuerza mal escrita', figura: bal('F', [1, 1, -2], 'm · v² / t', null),
      enunciado: ['Para la fuerza que frena una pelota, un compañero escribe F = m·v²/t, con m una masa, v una rapidez y t un tiempo. ¿Puede estar bien?'],
      datos: ['[F] = M L T⁻² (una fuerza)', 'v se mide en m/s', BASE_DIM, LEE_DIM, EXP_DIM],
      solucion: [
        { texto: ['La rapidez al cuadrado lleva su dimensión dos veces: los exponentes se duplican.'], ecuacion: ['[v²] = (L T⁻¹)² = ', dM('L² T⁻²')] },
        { texto: ['Luego se multiplica por la masa y se divide entre el tiempo: T⁻² entre T da T⁻³.'], ecuacion: ['[m·v²/t] = ', { frac: [['M × ', dM('L² T⁻²')], 'T'] }, ' = ', dM('M L² T⁻³')] },
        { texto: ['Comparado con la fuerza, M L T⁻², a este lado le sobran una L y un T⁻¹, así que los lados no cuadran.'] },
        { texto: ['Sin el cuadrado, la fórmula sí cuadra: m·v/t es masa por aceleración, M L T⁻².'] },
      ],
      respuesta: [dV('No'), ': da M L² T⁻³, no M L T⁻²'] },
    { nivel: 2, titulo: 'La rapidez al frenar', figura: bal('v²', null, '2 a d', null),
      enunciado: ['Una combi frena. ¿Puede estar bien escrita v² = v₀² + 2·a·d? Aquí v y v₀ son rapideces, a una aceleración y d una distancia.'],
      datos: [UN_VV, BASE_DIM, LEE_DIM, EXP_DIM],
      solucion: [
        { texto: ['A la izquierda hay una rapidez al cuadrado, que lleva L T⁻¹ dos veces, y v₀² tiene la misma dimensión.'], ecuacion: ['[v²] = [v₀²] = (L T⁻¹)² = ', dM('L² T⁻²')] },
        { texto: ['En el último término, el 2 es un número y no cambia la dimensión.'], ecuacion: ['[2·a·d] = ', dM('L T⁻²'), ' × ', dM('L'), ' = ', dM('L² T⁻²')] },
      ],
      respuesta: [dV('Sí'), ': los tres términos son ', dM('L² T⁻²')] },
    { nivel: 2, titulo: 'La presión en el fondo', figura: fo({ objeto: 'deposito', altura: 'h', texto: 'P', superficie: 'P₀' }),
      enunciado: ['Para la presión en el fondo de un tanque, alguien escribe P = P₀ + ρ·g. P y P₀ son presiones, ρ una densidad y g una aceleración. ¿Cuadra?'],
      datos: ['[P] = [P₀] = M L⁻¹ T⁻² (presiones)', 'ρ se mide en kg/m³', 'g se mide en m/s²', BASE_DIM, LEE_DIM],
      solucion: [
        { texto: ['Las presiones tienen dimensión M L⁻¹ T⁻², y el otro término es densidad por aceleración:'], ecuacion: ['[ρ·g] = ', dM('M L⁻³'), ' × ', dM('L T⁻²'), ' = ', dM('M L⁻² T⁻²')] },
        { texto: ['L⁻² no es L⁻¹: ese término no es una presión y no se puede sumar.'] },
        { texto: ['Falta multiplicar por una longitud, la profundidad ', dM('h'), ' del dibujo, y con ella P = P₀ + ρ·g·', dM('h'), ' sí cuadra.'] },
      ],
      respuesta: [dV('No'), ': ρ·g no es una presión; falta la ', dM('h')] },
    { nivel: 3, titulo: 'Los exponentes del péndulo', figura: fo({ objeto: 'pendulo', largo: 'L', g: 'g', texto: 'T: el período, una ida y vuelta' }),
      enunciado: ['El período T de un péndulo, una ida y vuelta, depende de su largo L y de la gravedad g: T = k·', { sup: ['L', dX('x')] }, '·', { sup: ['g', dX('y')] }, ', con k un número. Halla ', dX('x'), ' e ', dX('y'), '.'],
      datos: ['Ojo: aquí T es el período y L, el largo del hilo; no los confundas con las dimensiones T y L', 'g se mide en m/s²', 'k es un número: no tiene dimensión', BASE_DIM, LEE_DIM, EXP_DIM],
      solucion: [
        { texto: ['Primero se escribe cada magnitud con M, L y T: el período es un tiempo y el largo, una longitud. El número k no tiene dimensión y no cuenta.'], ecuacion: ['[T] = T,   [L] = L,   [g] = L T⁻²'] },
        { texto: ['Se reemplaza y se juntan los exponentes de cada letra: al multiplicar, se suman.'], ecuacion: ['T = ', { sup: ['L', dX('x')] }, ' · ', { sup: [{ par: 'L T⁻²' }, dX('y')] }, ' = ', { sup: ['L', [dX('x'), ' + ', dX('y')]] }, ' ', { sup: ['T', ['−2', dX('y')]] }] },
        { texto: ['A la izquierda no hay L, así que su exponente es 0, y la T tiene exponente 1; se igualan los exponentes de cada letra.'], ecuacion: [dX('x'), ' + ', dX('y'), ' = 0,   −2', dX('y'), ' = 1   →   ', dX('y'), ' = ', dX('−½'), ',   ', dX('x'), ' = ', dX('½')] },
        { texto: ['El exponente ½ es una raíz cuadrada; los libros escriben T = 2π·√(L/g), y ahí k = 2π.'], ecuacion: ['T = k·', { raiz: 'L / g' }] },
      ],
      respuesta: [dX('x'), ' = ', dX('½'), ' e ', dX('y'), ' = ', dX('−½'), ': T = k·√(L/g)'] },
    { nivel: 3, titulo: 'Dos constantes en una suma', figura: bal('E', [1, 2, -2], 'k₁·v² + k₂·P', null),
      enunciado: ['En E = ', dX('k₁'), '·v² + ', dX('k₂'), '·P, E es una energía, v una rapidez y P una presión. ¿Qué dimensiones tienen ', dX('k₁'), ' y ', dX('k₂'), '?'],
      datos: ['[E] = M L² T⁻² (una energía)', '[P] = M L⁻¹ T⁻² (una presión)', 'v se mide en m/s', BASE_DIM, LEE_DIM, EXP_DIM],
      solucion: [
        { texto: ['Cada término de la suma debe ser una energía, y para despejar cada constante se divide entre lo que la multiplica.'] },
        { texto: ['La rapidez va en m/s, así que [v] = L T⁻¹; se divide entre [v²] = L² T⁻²:'], ecuacion: ['[', dX('k₁'), '] = ', { frac: ['M L² T⁻²', 'L² T⁻²'] }, ' = ', dX('M')] },
        { texto: ['Se divide entre [P] = M L⁻¹ T⁻²; las L se restan: 2 − (−1) = 3.'], ecuacion: ['[', dX('k₂'), '] = ', { frac: ['M L² T⁻²', 'M L⁻¹ T⁻²'] }, ' = ', dX('L³')] },
        { texto: [dX('k₁'), ' es una masa y ', dX('k₂'), ', un volumen.'] },
      ],
      respuesta: ['[', dX('k₁'), '] = ', dX('M'), ' y [', dX('k₂'), '] = ', dX('L³')] },
    { nivel: 3, titulo: 'El cociente de dos constantes', figura: bal('x', [0, 1, 0], 'k₁·t² + k₂·t', null),
      enunciado: ['La posición de una combi que arranca es x = ', dX('k₁'), '·t² + ', dX('k₂'), '·t, con x una distancia y t un tiempo. ¿Qué dimensión tiene ', dX('k₁'), ' / ', dX('k₂'), '?'],
      datos: [BASE_DIM, LEE_DIM, EXP_DIM],
      solucion: [
        { texto: ['Cada término debe ser una longitud, L, como x, así que se despeja cada constante.'], ecuacion: ['[', dX('k₁'), '] = L ÷ T² = ', dX('L T⁻²'), ',   [', dX('k₂'), '] = L ÷ T = ', dX('L T⁻¹')] },
        { texto: ['Al dividir las dos constantes, las L se van y los exponentes de T se restan: −2 − (−1) = −1.'], ecuacion: ['[', dX('k₁'), ' / ', dX('k₂'), '] = ', { frac: [dX('L T⁻²'), dX('L T⁻¹')] }, ' = ', dX('T⁻¹')] },
      ],
      respuesta: ['[', dX('k₁'), ' / ', dX('k₂'), '] = ', dX('T⁻¹'), ': algo «por segundo»'] },
    { nivel: 3, titulo: 'La constante de la gravitación', figura: fo({ objeto: 'planetas', m1: 'm₁', m2: 'm₂', d: 'd', fuerza: 'F', color2: 'o' }),
      enunciado: ['Dos masas, m₁ y m₂, se atraen con la fuerza F = ', dX('G'), '·m₁·m₂ / d², donde d es la distancia entre ellas. ¿Qué dimensión tiene la constante ', dX('G'), '?'],
      datos: ['[F] = M L T⁻² (una fuerza)', BASE_DIM, LEE_DIM, EXP_DIM],
      solucion: [
        { texto: ['Se despeja ', dX('G'), ': pasa multiplicando lo que dividía y dividiendo lo que multiplicaba.'], ecuacion: [dX('G'), ' = ', { frac: ['F · d²', 'm₁ · m₂'] }] },
        { texto: ['Luego se escribe cada parte con M, L y T.'], ecuacion: ['[F] = ', dM('M L T⁻²'), ',   [d²] = ', dM('L²'), ',   [m₁ · m₂] = ', dM('M²')] },
        { texto: ['Como M² está dividiendo, los exponentes de M se restan, 1 − 2 = −1; como L² multiplica, los de L se suman, 1 + 2 = 3.'], ecuacion: ['[', dX('G'), '] = ', { frac: ['M L T⁻² · L²', 'M²'] }, ' = ', dX('M⁻¹ L³ T⁻²')] },
      ],
      respuesta: ['[', dX('G'), '] = ', dX('M⁻¹ L³ T⁻²')] },
    { nivel: 3, titulo: 'El aire que frena una combi', figura: fo({ objeto: 'viento', v: 'v', fuerza: 'F', area: 'A: el frente', aire: 'aire, ρ', color2: 'o', colorArea: 'f' }),
      enunciado: ['El aire frena a una combi con F = k·ρ·', { sup: ['A', dX('x')] }, '·', { sup: ['v', dX('y')] }, ': ρ es la densidad del aire, A el área del frente, v la rapidez y k un número. Halla ', dX('x'), ' e ', dX('y'), '.'],
      datos: ['[F] = M L T⁻² (una fuerza)', 'ρ se mide en kg/m³', 'A se mide en m² y v, en m/s', BASE_DIM, LEE_DIM, EXP_DIM],
      solucion: [
        { texto: ['Primero se escribe cada letra con M, L y T, leyendo sus unidades.'], ecuacion: ['[F] = M L T⁻²,   [ρ] = M L⁻³,   [A] = L²,   [v] = L T⁻¹'] },
        { texto: ['Se juntan los exponentes de cada letra del lado derecho: al multiplicar, se suman.'], ecuacion: ['M L T⁻² = M · ', { sup: ['L', ['−3 + 2', dX('x'), ' + ', dX('y')]] }, ' · ', { sup: ['T', ['−', dX('y')]] }] },
        { texto: ['Al igualar con el lado izquierdo, la T da ', dX('y'), ' = 2, y la L da −3 + 2', dX('x'), ' + 2 = 1, así que ', dX('x'), ' = 1.'], ecuacion: [dX('x'), ' = ', dX('1'), ',   ', dX('y'), ' = ', dX('2'), '   →   F = k·ρ·A·v²'] },
      ],
      respuesta: [dX('x'), ' = ', dX('1'), ' e ', dX('y'), ' = ', dX('2')] },
  ];

  const dimensiones = {
    id: 'homogeneidad',
    titulo: 'Análisis dimensional',
    pregunta: '¿Cómo sabes si una fórmula de física puede estar bien escrita?',
    temas: ['Análisis dimensional', 'Magnitudes fundamentales y derivadas'],
    pieza: 'fis-balanza-dim',
    lee: {
      tarjetas: [
        { titulo: 'Las letras de base', texto: 'Las magnitudes fundamentales, como la masa (M), la longitud (L) y el tiempo (T), son las letras con que se arman las demás. El SI tiene siete, pero en mecánica bastan esas tres.' }, // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F20): no todo se reduce a M, L y T.
        { titulo: 'De qué está hecha una magnitud', texto: 'La rapidez es una magnitud derivada, porque se arma con una longitud entre un tiempo; su dimensión es L T⁻¹, tanto en m/s como en km/h.' },
        { titulo: 'Letras que se operan', texto: 'Las dimensiones se multiplican y se dividen como letras: L entre T es L T⁻¹, y T por T es T². En cambio, un número como ½ no tiene dimensión.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a hacer análisis dimensional: poner fórmulas de una distancia en una balanza y mirar cuándo queda derecha.' },
      ],
    },
    actividad: 'Poner fórmulas en una balanza, un lado en cada platillo, y ver cuáles la dejan derecha.',
    ejemplos: EJEMPLOS_DIM,
    aprendizaje: 'Una fórmula solo puede estar bien si sus dos lados tienen la misma dimensión; las dimensiones se multiplican y se dividen como letras.',
    juega: {
      consigna: 'Alguien anota fórmulas para la distancia d que recorre una combi, y la balanza compara de qué está hecho cada lado.',
      mision: {
        texto: 'Encuentra la fórmula con aceleración que deja la balanza derecha.',
        logrado: val => val.f === 'at2',
        bien: 'Esa es: ½ a t² es una longitud, como d, y el ½ no tiene dimensión.',
      },
      voz: '¿Qué fórmulas dejan la balanza derecha?',
      // En el Resumen, la balanza con d = v · t, la fórmula que trae el glosario (el inicio del juego, v / t, no cuadra y
      // ahí no se explica por qué: lector en frío, 16 nov).
      resumen: { f: 'vt' },
      leyenda: [
        { s: 'd', t: 'distancia: L' }, { s: 'v', t: 'rapidez: L T⁻¹' }, { s: 'a', t: 'aceleración: L T⁻²' }, { s: 't', t: 'tiempo: T' },
        { s: 'L', t: 'una longitud (metros)' }, { s: 'T', t: 'un tiempo (segundos)' }, { s: 'T⁻¹', t: '«entre un tiempo»: por segundo' },
        { s: '[ ]', t: '«la dimensión de»: [d] = L' }, { s: '·', t: '«por»: v · t es v por t' },
      ],
      controles: [
        { id: 'f', etiqueta: 'Fórmula', opciones: [
          { valor: 'v/t', texto: 'd = v / t' }, { valor: 'vt', texto: 'd = v · t' }, { valor: 'vt2', texto: 'd = v · t²' },
          { valor: 'at', texto: 'd = a · t' }, { valor: 'at2', texto: 'd = ½ a · t²' },
        ] },
      ],
      dibujo: val => balanzaD(val.f),
      lectura: val => [`[${FORMULAS[val.f].der}] = ${FORMULAS[val.f].cuenta}`],
      minimo: 3,
    },
    predice: {
      pregunta: ['En la fórmula x = ', k, ' · t², x es una distancia, t un tiempo y ', k, ' una constante. ¿Qué dimensión debe tener ', k, '?'],
      opciones: [
        { id: 'c', texto: 'L T⁻²', correcta: true },
        { id: 'igual', texto: 'L, igual que x', error: 'DIM-TERMINO', siFuera: 'Le diste a k la dimensión de x, pero L es lo que debe tener todo el lado k · t²; como t² trae T², k tiene que quitarlo.' },
        { id: 'inv', texto: 'L T², por el t²', error: 'DIM-INVERSA', siFuera: 'Eso sería cierto si fuera x = k / t², pero aquí k multiplica a t², así que debe quitar el T².' },
        { id: 'unidad', texto: 'Ninguna: k es solo un número', error: 'DIM-UNIDAD', siFuera: 'Si k fuera solo un número, el lado derecho sería T², un tiempo al cuadrado, y no una distancia.' },
      ],
      dibujo: { datos: VISTAS_K[0], estado: {} },
      revelar: { datos: VISTAS_K[2], estado: {} },
      coincide: 'Coincide: una k de dimensión L T⁻² quita las dos T de t², y el lado derecho queda L.',
    },
    mira: {
      haz: ['Mira el lado derecho', 'Busca qué trae k', 'Pon la balanza derecha', 'Reconoce la dimensión', 'Revisa cada término'],
      datos: { vistas: VISTAS_K },
      pasos: [
        { estado: { vista: 0 }, texto: 'A la izquierda, x es una distancia: su dimensión es L.', ecuacion: ['[x] = L'] },
        { estado: { vista: 0 }, texto: 'A la derecha, t² es un tiempo por otro tiempo.', ecuacion: ['[t²] = T × T = T²'] },
        { estado: { vista: 1 }, texto: 'Para que quede L, k debe traer la L y quitar el T², es decir, dividir entre T².', ecuacion: ['[', k, '] = L ÷ T² = L T⁻²'] },
        { estado: { vista: 2 }, texto: 'Con eso, la balanza queda derecha.', ecuacion: ['[', k, ' · t²] = L T⁻² × T² = L = [x]'] },
        { estado: { vista: 2 }, texto: 'L T⁻² es la dimensión de una aceleración, así que k puede ser algo como ½ a.', ecuacion: ['x = ½ a t²'] },
        { estado: { vista: 2 }, texto: 'Si hay una suma, cada término debe cuadrar por separado.', ecuacion: ['d = v t + ½ a t²:   [v t] = L,   [½ a t²] = L'] },
      ],
    },
    // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F20): M, L y T bastan en mecánica;
    // el SI tiene siete magnitudes de base, y con corriente o temperatura entran otras letras, como I y Θ.
    regla: {
      texto: 'La dimensión dice de qué está hecha una magnitud; en mecánica bastan longitud L, masa M y tiempo T. Los dos lados de una fórmula tienen la misma dimensión, y en una suma, cada término también. En el recuadro, [d] se lee «la dimensión de d»: d, v · t y ½ a · t² son longitudes.',
      ecuacion: ['[d] = [v · t] = [½ a · t²] = L'],
      condicion: 'cada término se escribe con sus dimensiones de base, que en mecánica son M, L y T; con corriente o temperatura entran otras, como I y Θ. Los números sueltos como ½ no tienen dimensión, así que una fórmula sin su ½ también cuadra.',
    },
    mundo: MUNDO.homogeneidad,
    // Mismo tipo que «Ahora tú» con la misma semilla, pero otro caso (docs/teoria.md 4e; auditoría, 17 nov: había
    // enunciados iguales): `otro` evita la fórmula o la pareja de letras que «Ahora tú» saca con esa semilla.
    resuelve: {
      generar(s) {
        if (s % 3 === 2) {
          const S = otro(SUMAS, s);
          const malo = S.terminos.find(t => dimTxt(t[1]) !== dimTxt(S.izq[1]));
          return {
            enunciado: `¿Puede estar bien escrita la fórmula ${S.f}? ${S.datos}`,
            datos: S.dat,
            pasos: [
              { tipo: 'pide', texto: 'Piden revisar si la fórmula es homogénea, es decir, si todos sus términos tienen la misma dimensión.' },
              { tipo: 'datos', texto: `A la izquierda está ${S.izq[0]}, de dimensión ${dimTxt(S.izq[1])}, y a la derecha hay una suma de ${S.terminos.length} términos.` },
              { tipo: 'regla', texto: 'Solo se suman cosas de la misma dimensión, así que cada término debe tener la dimensión del otro lado.' },
              { tipo: 'cuentas', texto: 'Se escribe la dimensión de cada término, uno por uno.', ecuacion: [S.terminos.map(t => `[${t[0]}] = ${dimTxt(t[1])}`).join(',   ')] },
              { tipo: 'sentido', texto: malo ? `${malo[0]} tiene dimensión ${dimTxt(malo[1])} y no ${dimTxt(S.izq[1])}, así que no se puede sumar con los demás: la fórmula está mal.` : `Todos los términos son ${dimTxt(S.izq[1])}, como ${S.izq[0]}, así que la fórmula puede estar bien; los números como ½ no cuentan.` },
            ],
            respuesta: malo ? `No: ${malo[0]} no cuadra` : 'Sí: cada término cuadra',
          };
        }
        const [Q, F] = otroPar(s);
        const n = (s % 2) + 1, kd = suma(DIM[Q[0]], DIM[F[0]], -n), letra = Q[0];
        const pot = n === 2 ? `${F[2]}²` : F[2], dp = DIM[F[0]].map(x => x * n);
        const bal = conK => ({ datos: { izq: { nombre: letra, exps: DIM[Q[0]] }, der: conK ? { nombre: `k · ${pot}`, exps: DIM[Q[0]] } : { nombre: `k · ${pot}`, oculta: true } }, estado: {} });
        return {
          enunciado: ['En ', `${letra} = `, k, ` · ${pot}`, `, ${letra} es ${Q[1]} y ${F[2]} es ${F[1]}. ¿Qué dimensión tiene `, k, '?'],
          datos: [`[${letra}] = ${dimTxt(DIM[Q[0]])} (${Q[1]})`, `[${F[2]}] = ${dimTxt(DIM[F[0]])} (${F[1]})`, LEE_DIM],
          dibujo: bal(false),
          pasos: [
            { tipo: 'pide', texto: ['Piden la dimensión de ', k, ', es decir, de qué está hecha.'] },
            { tipo: 'datos', texto: `${letra} es ${Q[1]}, que es ${Q[2]}, y ${pot} trae su dimensión ${n === 2 ? 'dos veces' : 'una vez'}.`, ecuacion: [`[${letra}] = ${dimTxt(DIM[Q[0]])}`, '  y  ', `[${pot}] = ${dimTxt(dp)}`] },
            { tipo: 'regla', texto: 'Los dos lados deben tener la misma dimensión, así que, para despejar la constante, se divide.', ecuacion: ['[', k, `] = [${letra}] ÷ [${pot}]`] },
            { tipo: 'cuentas', texto: 'Se dividen las letras: se restan los exponentes, y lo que queda con 0 desaparece.', ecuacion: ['[', k, `] = ${dimTxt(DIM[Q[0]])} ÷ ${dimTxt(dp)} = ${dimTxt(kd)}`], dibujo: bal(true) },
            { tipo: 'sentido', texto: ['Para comprobar, ', k, ` por ${pot} debe dar ${dimTxt(DIM[Q[0]])}, y así es.`], ecuacion: [`${dimTxt(kd)} × ${dimTxt(dp)} = ${dimTxt(DIM[Q[0]])}`] },
          ],
          respuesta: ['[', k, `] = ${dimTxt(kd)}`],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s);
        if (s % 3 === 2) {
          const S = r.de(SUMAS), malo = S.terminos.find(t => dimTxt(t[1]) !== dimTxt(S.izq[1])), izq = dimTxt(S.izq[1]);
          return {
            pregunta: `${S.datos} ¿La fórmula ${S.f} puede estar bien escrita?`,
            datos: S.dat,
            opciones: malo ? [
              { id: 'c', texto: `No: ${malo[0]} no es ${izq}`, correcta: true },
              { id: 'uno', texto: 'Sí: el primer término ya cuadra', error: 'DIM-UNO', siFuera: 'Que el primer término cuadre no basta: en una suma deben cuadrar todos, porque no se pueden sumar metros con segundos, como 3 m más 2 s.' },
              { id: 'suma', texto: 'Sí: en una suma, las dimensiones se suman', error: 'DIM-SUMA', siFuera: 'Las dimensiones no se suman: 3 m más 2 m dan 5 m, que sigue siendo una longitud, L, y L + T ni siquiera se puede.' },
            ] : [
              { id: 'c', texto: `Sí: cada término es ${izq}`, correcta: true },
              { id: 'suma', texto: `No: ${izq} + ${izq} da 2 ${izq}`, error: 'DIM-SUMA', siFuera: `Sumar dos ${izq} da otra ${izq}, igual que 3 m más 2 m dan 5 m, que sigue siendo una distancia.` },
              { id: 'num', texto: 'No: el número suelto la rompe', error: 'DIM-NUMERO', siFuera: 'Los números como ½ o 2 no tienen dimensión: la mitad de una distancia sigue siendo una distancia, así que no cambian la dimensión de un término.' },
            ],
            solucion: { texto: 'Se escribe la dimensión de cada término y se compara con la del otro lado: si uno solo no cuadra, la fórmula está mal.', ecuacion: [S.terminos.map(t => `[${t[0]}] = ${dimTxt(t[1])}`).join(',   ')] },
          };
        }
        // Mismo orden de azar que antes (Q y después F): la pareja es la que `otro` evita en «Así se resuelve».
        const Q = r.de(MAGS), F = r.de(FACTORES);
        const n = (s % 2) + 1, kd = suma(DIM[Q[0]], DIM[F[0]], -n);
        const letra = Q[0];
        const pot = n === 2 ? `${F[2]}²` : F[2];
        const dp = DIM[F[0]].map(x => x * n);
        return {
          pregunta: ['En ', `${letra} = `, k, ` · ${pot}`, `, ${letra} es ${Q[1]} y ${F[2]} es ${F[1]}. ¿Qué dimensión tiene `, k, '?'],
          datos: [`[${letra}] = ${dimTxt(DIM[Q[0]])} (${Q[1]})`, `[${F[2]}] = ${dimTxt(DIM[F[0]])} (${F[1]})`, LEE_DIM],
          dibujo: { datos: { izq: { nombre: letra, exps: DIM[Q[0]] }, der: { nombre: `k · ${pot}`, oculta: true } }, estado: {} },
          opciones: opciones(dimTxt(kd), [
            { id: 'inv', valor: dimTxt(suma(DIM[Q[0]], DIM[F[0]], n)), error: 'DIM-INVERSA', siFuera: `Eso multiplica por la dimensión de ${pot}; pero k · ${pot} debe dar ${letra}, así que para despejar k se divide entre ${pot}.` },
            { id: 'igual', valor: dimTxt(DIM[Q[0]]), error: 'DIM-TERMINO', siFuera: `Esa es la dimensión de ${letra}, pero ${letra} es todo el lado k · ${pot}; k es solo una parte y le falta quitar lo que trae ${pot}.` },
            { id: 'solo', valor: dimTxt(DIM[F[0]].map(x => -x * n)), error: 'DIM-INVERSA', siFuera: `Eso quita la dimensión de ${pot}, pero olvida que el lado derecho debe dar ${letra}: k también tiene que traer la dimensión de ${letra}.` },
            { id: 'pot1', valor: dimTxt(suma(DIM[Q[0]], DIM[F[0]], -(3 - n))), error: 'DIM-EXPONENTE', siFuera: `Revisa el exponente: ${pot} trae su dimensión ${n === 2 ? 'dos veces' : 'una vez'}.` },
          ], x => x),
          solucion: {
            texto: `Se divide la dimensión de ${letra} entre la de ${pot}, porque k por ${pot} debe dar ${letra}.`,
            ecuacion: ['[', k, `] = ${dimTxt(DIM[Q[0]])} ÷ ${dimTxt(dp)} = ${dimTxt(kd)}`],
            dibujo: { datos: { izq: { nombre: letra, exps: DIM[Q[0]] }, der: { nombre: `k · ${pot}`, exps: DIM[Q[0]] } }, estado: {} },
          },
        };
      },
    },
  };

  // ---------- Laboratorio ----------
  // Mesa «Contar con cubos» (Mesa 8, 22 dic 2026; docs/3d.md): cinco cuerpos con forma de caja que se llenan de cubos por
  // filas, por capas o enteros, con la unidad grande o con la chica (10 veces menor). Todo sale de nucleo/unidades3d.js
  // (pieza fis-unidades-3d): la figura, la lectura y los retos usan el mismo número. Regla 3: ningún caso va de m a cm ni
  // cuenta 10 000, que es lo que pregunta la Predice de «Áreas y volúmenes». Colores de la cabecera: las medidas dadas,
  // naranja; lo que se cuenta, violeta.
  const e3 = val => unidades3d().escena(val);
  const mismo3 = (p, q) => ['caso', 'a', 'u', 'dir'].every(c => p[c] === q[c]);
  const guardado3 = (val, gs, otro) => gs.some(q => mismo3(q, val)) && gs.some(otro);
  const mesaCubos3d = {
    id: 'cubos-3d', titulo: 'Contar con cubos', pieza: 'fis-unidades-3d',
    consigna: 'Llena el cuerpo de cubos: una fila, una capa o todo. Prueba con cubos chicos y gíralo.',
    controles: [
      { id: 'caso', etiqueta: 'Cuerpo', opciones: [{ valor: 'cajon', texto: 'Cajón' }, { valor: 'acuario', texto: 'Acuario' }, { valor: 'zanja', texto: 'Zanja' }, { valor: 'adobe', texto: 'Adobe' }, { valor: 'hielo', texto: 'Hielo' }], inicio: 'cajon' },
      { id: 'dir', etiqueta: 'Contar', opciones: [{ valor: 'fila', texto: 'Una fila' }, { valor: 'capa', texto: 'Una capa' }, { valor: 'todo', texto: 'Todo' }], inicio: 'fila' },
      { id: 'u', etiqueta: 'Cubos', opciones: [{ valor: 'grande', texto: 'Grandes' }, { valor: 'chica', texto: 'Chicos' }], inicio: 'chica' },
      { id: 'a', etiqueta: 'Largo, en cubos grandes', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
    ],
    dibujo: val => ({ datos: e3(val).datos, estado: {} }),
    lectura: val => {
      const r = e3(val), M = unidades3d().miles, dado = t => ({ v: 'c-o', t: String(t), m: 'dada' }), pide = t => ({ v: 'c-f', t, m: 'pedida' });
      const cuenta = r.cuenta.flatMap((x, i) => (i ? [' × ', dado(x)] : [dado(x)]));
      if (r.dir !== 'todo') return [r.dir === 'fila' ? 'Fila: ' : 'Capa: ', ...(r.dir === 'fila' ? [] : [...cuenta, ' = ']), pide(M(r.total)), ` ${r.total === 1 ? 'cubo' : 'cubos'} de 1 ${r.u}³`];
      return [...cuenta, ' = ', pide(`${M(r.total)} ${r.u}³`), ...(r.litros !== null ? [` = ${r.litros} L`] : r.chica ? [` = ${r.volumen} ${r.grande}³`] : [])];
    },
    invitaciones: [
      { texto: 'Arma un acuario lleno en el que quepan 24 litros de agua.',
        logrado: val => val.caso === 'acuario' && val.dir === 'todo' && e3(val).litros === 24,
        bien: 'Son 24 dm³, y cada dm³ guarda un litro.',
        pista: 'Un cubo de 1 dm de lado guarda un litro. Cambia el largo y cuenta todo.' },
      { texto: 'Guarda el mismo cuerpo completo dos veces: con cubos grandes y con chicos.',
        logrado: (val, gs) => val.dir === 'todo' && guardado3(val, gs, q => q.dir === 'todo' && q.caso === val.caso && q.a === val.a && q.u !== val.u),
        bien: 'El cuerpo es el mismo: en cada cubo grande entran 10 capas de cubos chicos.',
        pista: 'Cuenta todo, guarda el caso, cambia solo los cubos y vuelve a guardar.' },
      { texto: 'En el cajón, logra una capa de 300 cubos de 1 dm de lado.',
        logrado: val => val.caso === 'cajon' && val.dir === 'capa' && e3(val).total === 300,
        bien: 'La capa tiene 30 cubos a lo largo y 10 a lo ancho.',
        pista: 'A lo ancho siempre caben 10 cubos de 1 dm. Busca cuántos van a lo largo.' },
      { texto: 'Cava una zanja de la que salgan 6 m³ de tierra y mídela en dm³.',
        logrado: val => val.caso === 'zanja' && val.dir === 'todo' && val.u === 'chica' && e3(val).volumen === 6,
        bien: 'La zanja mide 30 dm de largo, 10 dm de ancho y 20 dm de hondo.',
        pista: 'Con cubos grandes, busca el largo que da 6. Después cambia a cubos chicos.' },
      // Con la misma unidad, dos cuerpos con el mismo número tienen el mismo volumen: por eso se pide que la unidad cambie.
      { texto: 'Guarda dos cuerpos completos con el mismo número de cubos chicos, pero de distinta unidad.',
        logrado: (val, gs) => val.dir === 'todo' && val.u === 'chica' && guardado3(val, gs, q => q.dir === 'todo' && q.u === 'chica' && q.caso !== val.caso && e3(q).u !== e3(val).u && e3(q).total === e3(val).total),
        bien: 'El número es el mismo, pero el cubo no: sin la unidad, no dice el tamaño.',
        pista: 'Prueba con la zanja y con el hielo. Cambia el largo hasta igualar los números.' },
    ],
  };

  return {
    unidad: 'fisica.magnitudes-y-vectores',
    // Desde el 16 nov es «Magnitudes y unidades» (Gerson eligió partir la unidad); los vectores van en fisica/vectores.js.
    // El id no cambia: el avance de los alumnos se guarda con él.
    version: '0.4.0',
    estado: 'completa',
    // Pasó por el contrato «se entiende sin profesor» (16 nov): el validador exige misión, leyenda, aprendizaje, pregunta
    // y 3 ejemplos por término del glosario.
    calidad: 2,
    requiere: ['/nucleo/kit/piezas/fis-objeto.js', '/nucleo/kit/piezas/fis-medida.js', '/nucleo/kit/piezas/fis-combi.js', '/nucleo/kit/piezas/fis-area.js', '/nucleo/kit/piezas/fis-balanza-dim.js',
      '/nucleo/unidades3d.js', '/nucleo/kit/piezas/fis-unidades-3d.js',
      '/app/sala/holo-tiro.js', '/app/sala/holo-lab.js', '/app/sala/holo-avenida.js', '/app/sala/holo-medida.js', '/contenido/escenas/fisica/magnitudes-y-vectores.js'],
    laboratorio: [mesaCubos3d],
    laboratorioIdeas: { 'cubos-3d': ['areas-volumenes'] },
    // Glosario del tema (docs/teoria.md, 4d): las palabras que esta unidad estrena en el curso (es la primera).
    glosario: [
      { termino: 'medir', formas: ['medir', 'mide', 'mides', 'medimos', 'medido'], simple: 'Contar cuántas veces cabe algo chico, que tomas de patrón, en algo grande.',
        def: 'Comparar algo con un patrón fijo y contar cuántas veces cabe en él.',
        ejemplos: ['El largo de una puerta con una wincha: cabe 2,1 veces el metro.', 'El patio a pasos: 30 pasos de largo.', 'Una clase con el reloj: 45 veces un minuto.'], ver: ['unidad', 'magnitud'] },
      { termino: 'unidad', formas: ['unidad', 'unidades'], simple: 'El pedazo con el que mides: un metro, un segundo, una cuchara.',
        def: 'Cantidad fija que se toma como patrón para medir, como el metro o el segundo.',
        ejemplos: ['El metro es la unidad de largo del SI.', 'El segundo es la unidad de tiempo.', 'La vara y el paso fueron unidades antiguas para medir largos.'], ver: ['medir', 'Sistema Internacional'] },
      { termino: 'factor de conversión', simple: 'La equivalencia que usas para cambiar de unidad, como 1 m = 100 cm.', formas: ['factor de conversión', 'factores de conversión', 'factor', 'factores'],
        def: 'Fracción que vale 1 y cambia la unidad: arriba y abajo dicen lo mismo, como 100 cm sobre 1 m.',
        ejemplos: ['De m a cm: 100 cm sobre 1 m.', 'De horas a segundos: 3600 s sobre 1 h.', 'De m² a cm²: el factor de m a cm elevado al cuadrado, 10 000 cm² sobre 1 m².'], ver: ['magnitud'] },
      { termino: 'área', simple: 'Cuántos cuadraditos caben en una superficie, como las losetas de un piso.', formas: ['área', 'áreas'], def: 'Cuánta superficie ocupa algo: cuántos cuadros de una medida caben en él.',
        ejemplos: ['El piso de un aula de 7 m por 8 m: 56 m².', 'Una cancha de fútbol: unos 7000 m².', 'Una hoja A4: unos 620 cm².'], ver: ['volumen', 'hectárea'] },
      { termino: 'volumen', simple: 'Cuántos cubitos caben dentro de algo, como el agua en un tanque.', formas: ['volumen', 'volúmenes'], def: 'Cuánto espacio ocupa algo: cuántos cubos de una medida caben dentro.',
        ejemplos: ['Un tanque de agua del techo: 1100 L, que es 1,1 m³.', 'Una botella personal: 500 cm³, medio litro.', 'Un cubo de 1 m de lado: 1 m³, que son 1000 L.'], ver: ['área', 'litro'] },
      { termino: 'hectárea', simple: 'Un terreno cuadrado de 100 m por lado: así se miden las chacras.', simbolo: 'ha', formas: ['hectárea', 'hectáreas'], def: 'Medida de terrenos: un cuadrado de 100 m de lado, o sea 10 000 m².',
        ejemplos: ['Una chacra de 2 ha mide 20 000 m².', 'Una cancha de fútbol ocupa unas tres cuartas partes de una hectárea.', 'Media hectárea son 5000 m².'], ver: ['área'] },
      { termino: 'litro', simple: 'Lo que cabe en una caja de 10 cm por lado.', simbolo: 'L', formas: ['litro', 'litros'], def: 'Medida de volumen: lo que cabe en un cubo de 10 cm de lado, 1 dm³.',
        ejemplos: ['Una botella grande de gaseosa: 3 L.', 'Un balde: unos 10 L.', '1000 L llenan un cubo de 1 m de lado.'], ver: ['volumen'] },
      { termino: 'magnitud', simple: 'Lo que se puede medir: el largo, el tiempo, la masa. La alegría, no.', def: 'Propiedad de algo que se puede medir y decir con un número y una unidad.',
        ejemplos: ['El largo de una mesa: 2,5 m, que también son 250 cm.', 'La temperatura de Juliaca una mañana de julio: unos −8 °C.', 'La masa de una pelota de fútbol: unos 0,43 kg.'], ver: ['magnitud fundamental', 'magnitud derivada'] },
      { termino: 'magnitud fundamental', simple: 'Las medidas de base, como largo, masa y tiempo; las demás salen de ellas.', formas: ['magnitud fundamental', 'magnitudes fundamentales'],
        def: 'Una de las siete que el SI toma como base, como la masa, la longitud y el tiempo.',
        ejemplos: ['La longitud se mide en metros y el tiempo, en segundos.', 'La masa de un saco de quinua se mide en kilogramos.', 'La corriente de un foco se mide en amperios, otra de las siete.'], ver: ['magnitud derivada', 'Sistema Internacional'] },
      { termino: 'magnitud derivada', formas: ['magnitud derivada', 'magnitudes derivadas'],
        def: 'La que se arma combinando las fundamentales, como la velocidad: longitud entre tiempo.',
        ejemplos: ['[F] = M L T⁻²: la fuerza sale de masa, longitud y tiempo.', 'La rapidez de una combi: metros entre segundos, m/s.', 'El área de un terreno: metro por metro, m².'], ver: ['magnitud fundamental', 'dimensión'] },
      { termino: 'Sistema Internacional', simbolo: 'SI', def: 'Acuerdo mundial de unidades: metro, kilogramo, segundo y otras cuatro de base.',
        ejemplos: ['72 km/h, en unidades del SI, son 20 m/s.', 'La masa va en kilogramos, no en libras ni en arrobas.', 'Un viaje de 2 h, en segundos del SI, son 7200 s.'], ver: ['magnitud fundamental'] },
      { termino: 'dimensión', simple: 'De qué está hecha una medida: de largo (L), tiempo (T) o masa (M).', simbolo: '[ ]', formas: ['dimensión', 'dimensiones'],
        def: 'Cómo se arma una magnitud con masa (M), longitud (L) y tiempo (T); no depende de la unidad elegida.',
        ejemplos: ['[v] = L T⁻¹, tanto en m/s como en km/h.', 'Un área tiene dimensión L², tanto en m² como en hectáreas.', 'La aceleración es L T⁻², tanto en m/s² como en km/h².'], ver: ['análisis dimensional'] },
      { termino: 'fórmula', formas: ['fórmula', 'fórmulas'], simple: 'Una receta con letras: d = v · t dice cómo sacar la distancia.',
        def: 'Igualdad con letras que dice cómo calcular una magnitud a partir de otras.',
        ejemplos: ['d = v · t: la distancia es rapidez por tiempo.', 'A = a · a: el área de un cuadrado de lado a.', 'F = m · a: la segunda ley de Newton.'], ver: ['dimensión', 'constante'] },
      { termino: 'constante', formas: ['constante', 'constantes'], simple: 'Un valor fijo de una fórmula; puede ser solo un número o traer unidades.',
        def: 'Valor fijo dentro de una fórmula; puede ser solo un número o traer dimensión.',
        ejemplos: ['En d = ½ a t², el ½ es solo un número: no tiene dimensión.', 'En x = k t², k tiene dimensión L T⁻².', 'La gravedad, g = 9,8 m/s², es una constante con unidades.'], ver: ['fórmula', 'dimensión'] },
      { termino: 'análisis dimensional', def: 'Comprobar con M, L y T que cada término de una ecuación tenga la misma dimensión, o despejar una.',
        ejemplos: ['Si x = k t², entonces [k] = L T⁻².', 'En d = v t los dos lados son L: la fórmula puede estar bien.', 'En v = d + t se suma longitud con tiempo: la fórmula está mal.'], ver: ['dimensión'] },
      { termino: 'masa', simbolo: 'm', medida: 'kg', def: 'Cuánta materia tiene un cuerpo. Es fundamental en el SI y no cambia de un lugar a otro.',
        ejemplos: ['Un saco de 5 kg tiene 5 kg en Lima y en la Luna.', 'Un estudiante de 60 kg sigue teniendo 60 kg en la cima del Misti.', 'Un litro de agua tiene una masa de 1 kg.'], ver: ['magnitud fundamental'] },
    ],
    historia: {
      texto: 'Durante siglos, cada pueblo midió con sus propios patrones: la vara, el paso, la arroba. En 1795, Francia creó el sistema métrico, con unidades que crecen de 10 en 10, y en 1960 nació el Sistema Internacional. Desde 2019, sus unidades se definen con constantes de la naturaleza, como la rapidez de la luz: cualquiera, en cualquier país, puede reproducir el mismo metro.',
      pregunta: '¿Qué cambia cuando mides lo mismo en otra unidad?',
      fuente: { titulo: 'NIST — A Turning Point for Humanity: Redefining the World’s Measurement System', url: 'https://www.nist.gov/si-redefinition/turning-point-humanity-redefining-worlds-measurement-system' },
    },
    ideas: [unidades, areas, dimensiones],
  };
});
