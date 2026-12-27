/*
 * Teoría de «Recursos naturales» (quimica.recursos-naturales). Molde: docs/teoria.md y
 * contenido/teoria/quimica/ambiente-y-quimica-aplicada.js. Compañera: Bruna (castora), voz resolutiva y cálida.
 * Fuente del contenido: docs/teoria/matriz/quimica.json (unidad 19), historia-ecuaciones-2.pdf y las precisiones de
 * Química del expediente: una fracción del petróleo es una mezcla con un intervalo de ebullición, no un punto;
 * destilar separa y craquear transforma; la ley mineral no es la pureza del metal; el octanaje no es un porcentaje de
 * octano ni la energía por litro.
 * Errores: docs/investigacion/quimica-ambiente-ideas-erroneas.md (QA); los QM- son hipótesis.
 *
 * Rehecha el 23 dic 2026 (tanda B3, docs/tanda-b3/propuesta-recursos-naturales.md): pregunta, misión, Datos, 15 ejemplos
 * y «En el mundo» por idea; «Así se resuelve» y «Ahora tú» salen del motor de plantillas/recursos-naturales-practica.
 * Los objetos (torre, motor, hornilla, ruta de la roca al metal) son de la pieza quim-recursos, dibujos de prueba.
 *
 * Ficha de tarea (diseno-y-animacion)
 *   Promesa: distinguir separar de transformar en el petróleo, leer el octanaje, llevar la cuenta del oxígeno de una
 *     combustión y calcular cuánto metal sale de una mena.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de 360 px, sin audio, a veces sin conexión.
 *   Resultado observable: dice si un proceso separa o transforma, qué mezcla patrón tiene un octanaje, qué sale de una
 *     combustión con poco oxígeno y la masa de metal de una mena con su ley y su recuperación.
 *   Orden de atención: 1.º la figura · 2.º la lectura en vivo · acción: probar casos · fondo: Bruna.
 *   Estados: juego sin tocar · casos probados · predicción abierta · revelado · paso a paso · caso nuevo · acierto · «No sé».
 *   Duda que resuelve: ¿la torre fabrica gasolina?, ¿95 octanos es 95 % de algo?, ¿ley 1 % da metal al 1 %?
 *
 * Colores (regla 4): temperatura T carmín c-h; masa de mena m turquesa c-i; ley w y metal dentro de la roca, naranja c-o;
 * recuperación r violeta c-f (antes verde, junto al naranja). Isooctano en tinta lleno y heptano hueco. En las cajas de la
 * combustión, cada bolita lleva el color de su elemento (nucleo/elementos.js), no uno de variable.
 * Intervalos de ebullición de las fracciones: aproximados (varían con el crudo y la refinería): gases hasta 30 °C,
 * gasolina 30–200, queroseno 150–275, diésel 250–350, residuo sobre 350 °C. Contrastados el 22 dic 2026 (detalle en
 * herramientas/auditoria-lab/informes/correccion-quimica-1.md): nafta 30–200 °C y queroseno 150–275 °C coinciden con
 * Wikipedia («Naphtha», «Kerosene»); el diésel figura como 200–350 °C («Diesel fuel») y el residuo como lo que hierve
 * sobre 370–380 °C («Vacuum distillation»): los 250 y 350 de aquí caen dentro de lo que varía entre fuentes.
 * En la torre, cada plato recoge lo que se condensa ahí; los gases salen por arriba sin condensarse y el residuo sale
 * líquido por el fondo, sin haber hervido. Por eso los textos dicen «se recoge» y no «hierve» para un plato.
 * Fuentes (no van al alumno; abiertas el 23 dic 2026, con su frase en la propuesta): Petroperú, NASA, informe técnico de
 * Cerro Verde (SEC) y Science History Institute. El «más de 99,9 %» del cobre refinado (Predice de la idea 4): Southern
 * Copper Corporation, Form 10-K de 2025: cátodos de «approximately 99.99% copper» y refinería de Ilo, «99.998% purity».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/recursos-naturales-practica/motor.js'))
    : fabrica(root.Kit, root.MotorRecursosPractica);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MP) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const Tt = { v: 'c-h', t: 'T' }, m = { v: 'c-i', t: 'm' }, w = { v: 'c-o', t: 'w' }, r = { v: 'c-f', t: 'r' };
  const PR = () => Kit.piezas['quim-recursos'];
  const rec = (datos, estado = {}) => ({ pieza: 'quim-recursos', datos, estado });

  // ---------- Los ejemplos ----------
  // En nivel 3, cada alternativa equivocada dice qué hizo el alumno; la prueba propia rehace los números desde su error.
  const LETRAS = ['A', 'B', 'C', 'D', 'E'], letra = L => ({ negrita: [L] });
  function alternativas(bien, malas, L) {
    const k = LETRAS.indexOf(L), lista = malas.map(([t, por]) => ({ t, por })); lista.splice(k, 0, { t: bien, bien: true });
    if (lista.length !== 5 || new Set(lista.map(x => x.t)).size !== 5) throw new Error(`alternativas: ${lista.map(x => x.t).join(' | ')}`);
    const malasI = [0, 1, 2, 3, 4].filter(i => i !== k), expl = [];
    malasI.forEach((i, j) => expl.push(j === 0 ? 'La ' : j === 3 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${lista[i].por}`));
    return { alternativas: lista.map(x => x.t), explica: { texto: [...expl, '.'] }, respuesta: [letra(L), ', ', bien], letra: L };
  }
  const ej = (nivel, titulo, enunciado, datos, pasos, respuesta, figura) => Object.assign({ nivel, titulo, enunciado, datos, solucion: pasos.map(p => (typeof p === 'string' ? { texto: p } : { texto: p[0], ecuacion: [p[1]] })), respuesta: [respuesta] }, figura ? { figura } : {});
  const ej3 = (titulo, enunciado, datos, pasos, bien, malas, L, figura) => { const a = alternativas(bien, malas, L), e = ej(3, titulo, enunciado, datos, pasos, bien, figura); return Object.assign(e, { alternativas: a.alternativas, solucion: [...e.solucion, a.explica], respuesta: a.respuesta }); };

  // ---------- De la práctica a «Ahora tú» y a «Así se resuelve» ----------
  const caso = (idea, s, banco) => { const tipos = MP.TIPOS_POR_IDEA[idea], tipo = tipos[((s % tipos.length) + tipos.length) % tipos.length]; return MP.construir(tipo, MP.crear(`recursos-teoria|${tipo}|${banco === 'resuelve' ? 'asi|' : ''}${s}`), banco); };
  const desdeGenerador = idea => s => {
    const o = caso(idea, s, 'ahoraTu');
    return { pregunta: [...o.enunciado, ' ', ...o.pregunta], datos: o.datos.slice(),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
      solucion: { texto: o.solucion.slice(0, -1).join(' '), ecuacion: [o.solucion[o.solucion.length - 1]] } };
  };
  // Con las listas propias del motor (banco «resuelve»): no repite ningún caso de «Ahora tú».
  const resolverDesde = idea => s => {
    const o = caso(idea, s, 'resuelve');
    return { enunciado: [...o.enunciado, ' ', ...o.pregunta], datos: o.datos.slice(), pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: p.texto }, p.ecuacion ? { ecuacion: [].concat(p.ecuacion[0]) } : {})), respuesta: o.respuesta };
  };
  // Líneas de Datos: las del motor de la práctica y unas pocas más (definiciones y valores, nunca el paso hecho).
  const D = Object.assign({}, MP.D, {
    vol: 'Volátil: que pasa a vapor con facilidad', ch: 'Masas atómicas: C, 12; H, 1', mCO: 'Masas molares: C, 12 g/mol; CO₂, 44 g/mol',
    o2: 'Cada molécula de O₂ trae dos átomos de O', pat: 'Octanaje: porcentaje en volumen de isooctano de la mezcla patrón',
    fe: 'Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂', mfe: 'Masas molares: Fe₂O₃, 160 g/mol; Fe, 56 g/mol; CO, 28 g/mol',
  });

  // ---------- Idea 1: la torre de la refinería ----------
  // Cambia: la temperatura de un plato · Permanece: los cinco tramos de ebullición · Progresa: de lo frío, arriba, a lo
  // caliente, abajo · Se reserva: si cambian las moléculas · Debe verse: que los tramos se traslapan.
  const FRAC = [
    { n: 'gases', a: null, b: 30, ca: false, cb: true }, { n: 'gasolina', a: 30, b: 200, ca: true, cb: true },
    { n: 'queroseno', a: 150, b: 275, ca: true, cb: true }, { n: 'diésel', a: 250, b: 350, ca: true, cb: true }, { n: 'residuo', a: 350, b: null, ca: true, cb: false },
  ];
  const torre = (extra = [], rot = true) => ({
    min: 0, max: 400, paso: 50, cada: 2, variable: 'T', color: 'h', sufijo: ' °C', decimales: 0, filas: 5,
    elementos: [...FRAC.map((x, i) => ({ tipo: 'intervalo', a: x.a, b: x.b, ca: x.ca, cb: x.cb, color: i % 2 ? 'i' : 'o', rotulo: rot ? x.n : undefined, fila: i + 1 })), ...extra],
    alt: 'Intervalos de ebullición aproximados de las fracciones del petróleo: gases hasta 30 °C, gasolina 30 a 200, queroseno 150 a 275, diésel 250 a 350 y residuo sobre 350 °C. Se traslapan: cada fracción es una mezcla.',
  });
  // Geometría de la recta de la torre (min 0, max 400): x(T) y su inversa, para el gesto directo.
  const GR = () => Kit.piezas.recta.geometria(torre());
  const tDeX = x => { const g = GR(); return 400 * (x - g.x(0)) / (g.x(400) - g.x(0)); };
  const hierven = t => FRAC.filter(x => (x.a === null || t >= x.a) && (x.b === null || t <= x.b)).map(x => x.n);
  const EJ1 = [
    ej(1, 'Un solo plato', 'El plato de una torre está a 100 °C. ¿Qué fracción se recoge ahí?', [D.frac], ['Los gases salen antes, porque a 100 °C siguen siendo vapor. El queroseno se condensa desde 150 °C. A 100 °C solo cae el tramo de la gasolina.'], 'Gasolina'),
    ej(1, 'Un olor que llega lejos', 'Se derraman gasolina y aceite de motor. ¿Cuál de los dos es más volátil, si el olor de la gasolina llega enseguida?', [D.vol], ['Para que algo huela, sus moléculas tienen que llegar por el aire a la nariz. La gasolina pasa a vapor antes que el aceite.'], 'La gasolina'),
    ej(1, 'Lo que sale por el tope', '¿Qué fracción llega hasta el tope de la torre sin volverse líquida?', [D.frac], ['Según los Datos, los gases hierven hasta 30 °C. Los demás tramos empiezan en 30 °C o más arriba, así que en ningún plato se recoge lo que hierve por debajo: sigue como vapor hasta el tope.'], 'Los gases'),
    ej(1, 'Café colado', 'Se cuela un café y los granos se quedan en el filtro. ¿El filtro separa o transforma?', [D.sep], ['Los granos y la bebida ya estaban en la jarra. El filtro solo los pone en lugares distintos.'], 'Separa'),
    ej(1, 'Cuenta los carbonos', 'Al craquear C₁₀H₂₂ salen C₈H₁₈ y otra molécula. ¿Cuántos carbonos tiene la otra?', [D.craq], [['Los carbonos no se pierden: los que faltan están en la otra molécula.', '10 − 8 = 2']], '2 carbonos'),
    ej(2, 'Un plato a 180 °C', 'Un plato de la torre está a 180 °C. ¿Qué se recoge en él?', [D.frac], ['Reviso los tramos: 180 está entre 30 y 200, el de la gasolina.', 'También está entre 150 y 275, el del queroseno. Se recogen las dos.'], 'Gasolina y queroseno'),
    ej(2, 'Donde se juntan dos tramos', '¿Entre qué temperaturas se recogen a la vez queroseno y diésel?', [D.frac], ['El diésel empieza a recogerse en 250 °C y el queroseno termina en 275 °C.', ['Las dos condiciones se cumplen juntas entre esos dos valores.', '250 °C ≤ T ≤ 275 °C']], 'Entre 250 y 275 °C'),
    ej(2, 'Un punto o un tramo', 'A presión fija, el agua pura hierve a una sola temperatura. La gasolina hierve entre 30 y 200 °C. ¿Es una sustancia pura?', ['Sustancia pura: tiene una sola temperatura de ebullición a cada presión'], ['Si fuera pura, herviría a una sola temperatura, como el agua.', 'Hierve a lo largo de 170 grados porque trae moléculas de muchos tamaños: es una mezcla.'], 'No: es una mezcla'),
    ej(2, 'La fórmula que falta', 'Una molécula de C₁₁H₂₄ se craquea y da C₅H₁₂ y otra molécula. ¿Cuál es la fórmula de la otra?', [D.craq], [['Resto los carbonos.', '11 − 5 = 6'], ['Resto los hidrógenos.', '24 − 12 = 12']], 'C₆H₁₂'),
    ej(2, 'Doscientos litros de crudo', 'De 200 L de crudo, el 40 % se recoge como diésel y el 25 % como gasolina. ¿Cuántos litros quedan para lo demás?', ['Los porcentajes se toman sobre el volumen del crudo'], [['Entre las dos fracciones suman 65 %.', '100 − 65 = 35 %'], ['Calculo ese porcentaje de los 200 L.', '200 · 0,35 = 70 L']], '70 L'),
    ej3('Craqueo por kilos', 'Se craquean 340 kg de C₁₂H₂₆. Cada molécula da una de C₇H₁₆ y una de C₅H₁₀. ¿Qué masa de C₅H₁₀ sale?', [D.ch, D.craq], [['Saco las masas molares: C₁₂H₂₆, 170 g/mol; C₅H₁₀, 70 g/mol.', '340 · 70/170 = 140 kg']], '140 kg',
      [['70 kg', 'lee la masa molar de C₅H₁₀ como si fueran kilos'], ['100 kg', 'lee la masa molar de C₇H₁₆ como si fueran kilos'], ['170 kg', 'reparte la masa por igual entre las dos moléculas'], ['200 kg', 'da la masa de C₇H₁₆']], 'C'),
    ej3('¿Cuándo hubo reacción?', 'Una planta destila crudo, junta dos fracciones y las calienta con un catalizador. Al final hay moléculas más cortas que las del crudo. ¿Dónde hubo reacción?', [D.sep], ['Evaporar, condensar y juntar no cambian ninguna molécula. Las moléculas más cortas aparecen en el último paso, y eso solo ocurre si se rompen enlaces.'], 'Al calentarlas con el catalizador',
      [['Al destilar el crudo, porque se evaporó', 'confunde cambiar de estado con reaccionar'], ['Al juntar las dos fracciones en un tanque', 'toma una mezcla por una reacción'], ['En los tres pasos, porque hubo calor', 'cree que todo calentamiento rompe moléculas'], ['En ninguno: siguen siendo hidrocarburos', 'olvida que otro hidrocarburo es otra sustancia']], 'A'),
    ej3('Una sola fracción', '¿A cuál de estas temperaturas un plato recoge una sola fracción?', [D.frac], ['Busco la que cae en un solo tramo. A 300 °C ya terminó el queroseno, que llega a 275, y todavía no empieza el residuo, que va desde 350. Solo queda el diésel.'], '300 °C',
      [['160 °C', 'cae en gasolina y también en queroseno'], ['190 °C', 'cae todavía en la gasolina, además del queroseno'], ['255 °C', 'cae en queroseno y también en diésel'], ['270 °C', 'cae todavía en el queroseno, además del diésel']], 'E'),
    ej3('Tres pedazos', 'Una molécula de C₂₀H₄₂ se rompe en C₈H₁₈, C₈H₁₆ y una tercera. ¿Cuál es la fórmula de la tercera?', [D.craq], [['Resto las dos que conozco, primero los carbonos.', '20 − 8 − 8 = 4'], ['Después, los hidrógenos.', '42 − 18 − 16 = 8']], 'C₄H₈',
      [['C₄H₆', 'pierde dos hidrógenos en la resta'], ['C₄H₁₀', 'supone que todo hidrocarburo es un alcano'], ['C₅H₁₀', 'cuenta un carbono de más'], ['C₁₂H₂₄', 'olvida restar la segunda molécula']], 'B'),
    ej3('Hidrógeno que se suelta', 'Una planta convierte hexano, C₆H₁₄, en benceno, C₆H₆, y libera H₂. ¿Cuántas moléculas de H₂ salen por cada hexano?', ['Los átomos se conservan', 'La molécula de hidrógeno es H₂'], [['Faltan hidrógenos en el benceno.', '14 − 6 = 8'], ['Salen de dos en dos.', '8 / 2 = 4']], '4',
      [['1', 'escribe un H₂ sin balancear'], ['2', 'reparte los 8 hidrógenos de cuatro en cuatro'], ['3', 'cuenta los dobles enlaces del benceno'], ['8', 'cuenta átomos sueltos y no moléculas']], 'D'),
  ];
  const destilar = {
    id: 'destilar-separa',
    titulo: 'La torre de la refinería',
    pregunta: '¿Cómo salen la gasolina y el diésel del mismo petróleo?',
    temas: ['Petróleo y refinación'],
    pieza: 'quim-recursos',
    aprendizaje: 'La torre reparte el crudo según la temperatura a la que hierve cada parte. Para fabricar moléculas nuevas hace falta otra operación, el craqueo.',
    actividad: 'Mover un plato de la torre y ver qué se recoge a cada temperatura.',
    ejemplos: EJ1,
    // Lee: el crudo, volátil y los platos. No dice si la torre cambia las moléculas.
    lee: {
      tarjetas: [
        { titulo: 'Un líquido, muchos usos', texto: 'El bus usa diésel; el auto, gasolina; el avión, un combustible parecido al queroseno. Los tres salen del petróleo crudo, un líquido oscuro que en el Perú se refina, por ejemplo, en Talara, Piura.' },
        { titulo: 'Más y menos volátil', texto: 'Una sustancia volátil pasa a vapor con facilidad. La gasolina es más volátil que el aceite de motor: por eso su olor llega lejos y el aceite casi no huele.' },
        { titulo: 'La torre y sus platos', texto: 'El crudo entra muy caliente por la parte baja de una torre. El vapor sube y se enfría, y a distintas alturas hay platos donde vuelve a ser líquido. Lo que se recoge en cada tramo se llama fracción.' },
        { titulo: 'La letra de la temperatura', texto: ['La letra ', Tt, ' es la temperatura de un plato, en grados Celsius. Abajo la torre está más caliente que arriba, así que cada plato tiene la suya.'] },
      ],
    },
    juega: {
      consigna: 'Arrastra el plato rojo: ¿qué fracciones se recogen en él?',
      mision: { texto: 'Recoge dos fracciones a la vez.', logrado: v => v.t % 25 === 0 && hierven(v.t).length === 2, bien: 'Ahí los tramos de dos fracciones se traslapan.', pista: 'Mira dónde dos barras de la derecha están a la misma altura.' },
      voz: 'Cada fracción ocupa un tramo, no un punto.',
      leyenda: [{ s: { v: 'c-h', t: '▬' }, t: 'el plato y lo que recoge' }],
      controles: [{ id: 't', etiqueta: 'T', color: 'c-h', min: 0, max: 400, paso: 25, inicio: 100, unidad: '°C', decimales: 0, auto: { velocidad: 50, modo: 'rebota' } }],
      // Animación: la temperatura recorre la torre de 0 a 400 °C y vuelve. Dibujo y lectura usan el valor en grados enteros.
      dibujo: v => rec({ modo: 'torre', fracciones: FRAC, T: Math.round(v.t) }),
      lectura: v => { const t = Math.round(v.t), h = hierven(t); return [Tt, ` = ${f(t, 0)} °C · `, h.join(h[0] === 'gases' || h.includes('residuo') ? ', ' : ' y '), h.length === 1 && h[0] === 'gases' ? ', por el tope' : h.length === 1 && h[0] === 'residuo' ? ', por el fondo' : '']; },
      minimo: 3,
      arrastres: [{ id: 'plato', etiqueta: 'plato de la torre', color: 'c-h', donde: v => ({ x: PR().torreX, y: PR().yDe(v.t) }), mover: pt => ({ t: PR().tDe(pt.y) }) }],
    },
    predice: {
      pregunta: 'En la torre de destilación, ¿cambian las moléculas del petróleo?',
      datos: ['Petróleo crudo: mezcla de muchos hidrocarburos', 'En la torre, el crudo se evapora y luego se condensa por partes'],
      voz: 'Piensa en qué hace el calor en una destilación.',
      opciones: [
        { id: 'c', texto: 'No: solo se reparten las que ya estaban', correcta: true },
        { id: 'fabrica', texto: 'Sí: el calor fabrica gasolina a partir del crudo', error: 'QA13', siFuera: 'Para fabricar gasolina hay que romper moléculas grandes, y eso se hace en otra planta. De la torre sale la gasolina que el crudo ya traía.' },
        { id: 'pura', texto: 'No, y cada fracción sale como una sustancia pura', error: 'QM-FRACCION-PURA', siFuera: 'Es cierto que no cambian. Pero una sustancia pura hierve a una sola temperatura, y cada fracción ocupa un tramo: sigue siendo una mezcla.' },
      ],
      dibujo: rec({ modo: 'moleculas', partes: ['separa'], duda: true }, { corte: 1 }),
      revelar: rec({ modo: 'moleculas', partes: ['separa'] }, { corte: 2 }),
      coincide: 'Coincide: en cada fracción están las mismas cadenas que había en el crudo.',
      noCoincide: 'Compara las cadenas: las de cada fracción ya estaban en el crudo.',
    },
    mira: {
      haz: ['Súbelas por la torre', 'Trae una cadena larga', 'Rómpela con calor', 'Cuenta lo que falta'],
      datos: { modo: 'moleculas', partes: ['separa', 'craquea'] },
      voz: 'Sigamos las cadenas de carbono.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Cada punto es un carbono. El crudo trae cadenas cortas, medianas y largas, todas revueltas. Al calentarlo, la mayoría pasa a vapor.' },
        { estado: { corte: 2 }, texto: 'Las cortas suben más y las largas se condensan abajo. Cambió el lugar de cada cadena, pero ninguna se rompió.' },
        { estado: { corte: 3 }, texto: 'Si falta gasolina y sobran cadenas largas, se usa el craqueo: calor y un catalizador, que acelera la reacción sin gastarse.' },
        { estado: { corte: 4 }, texto: 'El craqueo sí rompe enlaces. Donde había una molécula de diez carbonos hay ahora dos, de ocho y de dos.', ecuacion: ['C₁₀H₂₂ → C₈H₁₈ + C₂H₄'] },
        { estado: { corte: 4 }, texto: 'Los átomos se conservan. Así se halla la molécula que falta: se restan los carbonos y los hidrógenos.', ecuacion: ['C: 10 − 8 = 2; H: 22 − 18 = 4'] },
      ],
    },
    regla: {
      texto: 'Destilar separa: reparte el crudo en fracciones según su tramo de ebullición, sin cambiar moléculas. Craquear transforma: rompe una molécula grande en otras más chicas. Como los átomos se conservan, las masas de lo que sale suman la masa de lo que entró.',
      ecuacion: [{ llave: ['C₁₀H₂₂'], nota: '142 g' }, ' → ', { llave: ['C₈H₁₈'], nota: '114 g' }, ' + ', { llave: ['C₂H₄'], nota: '28 g' }],
      condicion: 'la torre trabaja sin llegar a romper moléculas. Los tramos de cada fracción son aproximados: cambian con el crudo y con la refinería.',
      voz: 'Pregunta siempre: ¿cambió alguna molécula?',
    },
    mundo: {
      hecho: 'En Talara, el residuo de la torre se vuelve nafta',
      parrafos: [
        'En la refinería de Talara, el crudo pasa por una torre. Lo que queda en el fondo va a otra torre, que trabaja con menos presión para que hierva antes, y aun así deja un residuo muy pesado.',
        'Ese último residuo entra a una unidad llamada flexicoking, prevista para 22 600 barriles por día. De ella salen gas, nafta, que sirve para hacer gasolina, y gasoil.',
      ],
      figura: rec({ modo: 'ruta', filas: [[{ icono: 'torre', a: 'las torres' }, { icono: 'barril', a: 'residuo' }, { icono: 'planta', a: 'flexicoking' }, { icono: 'barril', a: 'nafta', b: 'y gas' }]] }),
      pregunta: {
        texto: 'El residuo ya había pasado por dos torres. ¿Qué hizo la unidad con él?',
        opciones: [
          { id: 'c', texto: 'Rompió sus moléculas en otras más chicas', correcta: true },
          { id: 'saca', texto: 'Sacó la nafta que las torres dejaron escapar', error: 'QA13', siFuera: 'Dos torres ya se llevaron casi todo lo que hervía más fácil. Si la nafta aparece después, en su mayor parte se formó ahí.' },
          { id: 'enfria', texto: 'Lo enfrió hasta que se volvió nafta', error: 'QM-ENFRIAR', siFuera: 'Enfriar cambia el estado, no la molécula. El residuo frío es un residuo más espeso.' },
        ],
        porque: 'Las moléculas del residuo son enormes. Una nafta con moléculas cortas solo sale de ahí si se rompen enlaces.',
      },
      fuente: 'Petroperú, Ampliación de la Refinería Talara: tecnologías del nuevo esquema de refinación, 2019. petroperu.com.pe',
    },
    resuelve: { generar: resolverDesde('destilar-separa') },
    ahoraTu: { voz: 'Lee los Datos antes de elegir.', generar: desdeGenerador('destilar-separa') },
  };

  // ---------- Idea 2: el número de la gasolina ----------
  // Cambia: el octanaje y el motor · Permanece: los 20 círculos de la mezcla patrón · Progresa: más isooctano, menos golpe ·
  // Se reserva: la energía por litro, que el octanaje no mide · Debe verse: que el motor pide un mínimo.
  // Animación: el octanaje sube y baja solo de 80 a 100; el último círculo se llena en parte, así el dibujo vale siempre lo
  // que dice el surtidor.
  const PIDE = { a: 85, b: 90, c: 95 }, octDe = v => Math.round(v.o);
  const EJ2 = [
    ej(1, 'Una gasolina de 89', '¿Qué mezcla patrón detona igual que una gasolina de 89 octanos?', [D.oct], [['El octanaje dice el porcentaje de isooctano. Lo que falta para 100 % es heptano.', '100 − 89 = 11 %']], '89 % de isooctano y 11 % de heptano'),
    ej(1, 'El motor exigente', 'Un motor necesita 90 octanos y le ponen una gasolina de 84. ¿Qué puede pasarle?', [D.det], ['Tiene menos octanaje que el que pide el motor, así que resiste menos. La mezcla puede encenderse sola antes de tiempo y golpear el pistón.'], 'Puede golpear'),
    ej(1, 'Nada de isooctano', 'Una gasolina detona igual que el heptano solo. ¿Cuál es su octanaje?', [D.pat], ['Su mezcla patrón es puro heptano: no tiene nada de isooctano. El porcentaje de isooctano es cero.'], '0'),
    ej(1, 'De mililitros a octanos', 'Una mezcla patrón lleva 45 mL de isooctano y 5 mL de heptano. ¿A qué octanaje corresponde?', [D.pat], [['En total hay 50 mL.', '45 / 50 = 0,90 = 90 %']], '90 octanos'),
    ej(1, 'Lo que dice el manual', 'El manual de un auto pide 91 octanos o más. En el grifo hay gasolinas de 84, 91 y 96. ¿Cuáles sirven?', [D.det], ['«91 o más» incluye al 91. La de 84 queda debajo del mínimo y ese motor podría golpear.'], 'Las de 91 y 96'),
    ej(2, 'Heptano en la probeta', 'Se preparan 150 mL de la mezcla patrón de una gasolina de 94 octanos. ¿Cuánto heptano lleva?', [D.oct], [['Lo que no es isooctano es heptano.', '100 − 94 = 6 %'], ['Calculo ese porcentaje del volumen.', '150 · 0,06 = 9 mL']], '9 mL'),
    ej(2, 'Dos gasolinas de 90', 'Dos gasolinas de marcas distintas tienen 90 octanos. ¿Se puede asegurar que están hechas de lo mismo?', [D.pat], ['El número dice con qué mezcla patrón detona igual cada una. Las dos se comparan con la misma.', 'Pero muchas mezclas de hidrocarburos distintas pueden detonar igual que ella.'], 'No: solo que detonan igual'),
    ej(2, 'Mitad y mitad', 'Se mezclan 20 L de gasolina de 84 octanos con 20 L de una de 96. ¿Qué octanaje tiene la mezcla, según el modelo?', [D.mez], ['Hay los mismos litros de cada una, así que cuentan igual.', ['Saco el promedio.', '(84 + 96) / 2 = 90']], '90 octanos'),
    ej(2, 'Cuarenta círculos', 'Una mezcla patrón se dibuja con 40 círculos de igual volumen, y 34 son de isooctano. ¿Qué octanaje representa?', [D.pat], [['Cada círculo vale 100/40 = 2,5 %.', '34 · 2,5 = 85 %']], '85 octanos'),
    ej(2, 'Más isooctano', 'Una mezcla tiene 60 mL de isooctano y 40 mL de heptano. Se le agregan 100 mL de isooctano. ¿Qué octanaje tiene ahora?', [D.pat], [['El isooctano sube y el heptano no cambia.', '60 + 100 = 160 mL'], ['El total también creció, a 200 mL.', '160 / 200 = 80 %']], '80 octanos'),
    ej3('De 80 a 90', 'Hay 200 mL de una mezcla patrón de 80 octanos. ¿Cuánto isooctano se le agrega para que sea de 90?', [D.oct], [['El heptano no cambia: son 200 · 0,20 = 40 mL. Al final debe ser el 10 % del total.', '40 / 0,10 = 400 mL'], ['Resto lo que ya había.', '400 − 200 = 200 mL']], '200 mL',
      [['20 mL', 'toma el 10 % de los 200 mL'], ['40 mL', 'agrega tanto isooctano como heptano hay'], ['360 mL', 'da todo el isooctano que habrá al final'], ['400 mL', 'da el volumen final']], 'C'),
    ej3('Litros para llegar a 88', 'Se quieren 70 L de gasolina de 88 octanos mezclando una de 84 con otra de 98. ¿Cuántos litros de la de 98 se usan?', [D.mez], [['La mezcla sube 4 octanos desde 84. La de 98 está 14 arriba, así que su parte del volumen es 4/14.', '70 · 4/14 = 20 L']], '20 L',
      [['35 L', 'usa mitad y mitad'], ['40 L', 'divide 4 entre 7 en lugar de 14'], ['50 L', 'da los litros de la de 84'], ['62,9 L', 'divide 88 entre 98']], 'A'),
    ej3('Lo que sí se desprende', 'Una gasolina detona igual que una mezcla de 190 mL de isooctano y 10 mL de heptano. ¿Qué se puede afirmar?', [D.pat], [['En la mezcla patrón hay 200 mL, y 190 son de isooctano.', '190 / 200 = 95 %'], 'Ese porcentaje es el octanaje. De la composición o la energía de la gasolina no se sabe nada.'], 'Su octanaje es 95',
      [['Su octanaje es 190', 'lee los mililitros como octanos'], ['Tiene 5 % de heptano', 'le atribuye a la gasolina lo que tiene la mezcla patrón'], ['Es 95 % pura', 'confunde el octanaje con la pureza'], ['Da 95 % de la energía del isooctano', 'le pide al octanaje un dato que no mide']], 'E'),
    ej3('Tres gasolinas en un tanque', 'En un tanque se juntan 10 L de 84 octanos, 20 L de 90 y 20 L de 96. ¿Qué octanaje tiene la mezcla, según el modelo?', [D.mez], [['Multiplico cada octanaje por sus litros y sumo.', '840 + 1800 + 1920 = 4560'], ['Divido entre los 50 L.', '4560 / 50 = 91,2']], '91,2 octanos',
      [['90 octanos', 'promedia los tres números sin mirar los litros'], ['93 octanos', 'deja fuera la gasolina de 84'], ['96 octanos', 'se queda con la mejor'], ['114 octanos', 'divide entre 40 L y olvida los otros 10']], 'B'),
    ej3('La que haría golpear', 'Un motor pide 92 octanos. Cinco gasolinas detonan como estas mezclas de isooctano y heptano. ¿Cuál haría golpear al motor?', [D.pat], [['Paso cada mezcla a porcentaje de isooctano. La que baja de 92 es una sola.', '180 / 200 = 90 %']], '180 mL y 20 mL',
      [['46 mL y 4 mL', 'da justo 92, y el mínimo sí sirve'], ['95 mL y 5 mL', 'da 95, que pasa el mínimo'], ['28,5 mL y 1,5 mL', 'también da 95, aunque el volumen sea chico'], ['245 mL y 5 mL', 'da 98, la que más resiste']], 'D'),
  ];
  const patron = (oct, titulo, rotulo, desde = 0) => ({ oct, titulo, rotulo, desde });
  const octanaje = {
    id: 'octanaje',
    titulo: 'El número de la gasolina',
    pregunta: '¿Qué quiere decir el 91 o el 96 de un grifo?',
    temas: ['Gasolina y octanaje'],
    pieza: 'quim-recursos',
    aprendizaje: 'El octanaje compara una gasolina con una mezcla de isooctano y heptano. Dice cuánto resiste antes de encenderse sola, y nada más.',
    actividad: 'Poner gasolinas distintas en tres motores y ver cuándo golpean.',
    ejemplos: EJ2,
    // Lee: el grifo, el golpe y las dos sustancias patrón. No dice qué deja de medir el octanaje.
    lee: {
      tarjetas: [
        { titulo: 'En el grifo', texto: 'En los grifos del Perú se vende gasolina regular, de 91 octanos como mínimo, y premium, de 96. Ese número es el octanaje, y el manual de cada auto dice cuál necesita.' },
        { titulo: 'Cuando el motor golpea', texto: 'Dentro del motor, un pistón comprime la mezcla de gasolina y aire, y una chispa la enciende. Si se enciende sola antes de tiempo, golpea el pistón y suena como un cascabeleo. Eso se llama detonación.' },
        { titulo: 'Dos sustancias patrón', texto: 'Para tener una escala se eligieron dos hidrocarburos. El isooctano resiste mucho y vale 100; el heptano detona con facilidad y vale 0. Mezclándolos se consigue cualquier valor intermedio.' },
        { titulo: 'Veinte círculos', texto: 'En el dibujo, la mezcla patrón tiene 20 círculos y cada uno es el 5 % de su volumen, no una molécula. El lleno es isooctano y el vacío, heptano. Los motores A, B y C comprimen cada vez más.' },
      ],
    },
    juega: {
      consigna: 'Cambia el motor y el octanaje: ¿cuándo golpea?',
      mision: { texto: 'Halla el menor octanaje que no golpea en el motor C.', logrado: v => v.m === 'c' && v.o === 95, bien: 'El motor C comprime más y pide 95. Más octanaje no le hace falta.', pista: 'Elige el motor C, pausa y baja de cinco en cinco.' },
      voz: 'Mira el pistón: el C comprime más.',
      leyenda: [{ s: '●', t: 'cada uno es 5 % de isooctano' }, { s: '○', t: 'cada uno es 5 % de heptano' }],
      controles: [
        { id: 'm', etiqueta: 'Motor', opciones: [{ valor: 'a', texto: 'A' }, { valor: 'b', texto: 'B' }, { valor: 'c', texto: 'C' }] },
        { id: 'o', etiqueta: 'Octanaje', min: 80, max: 100, paso: 5, inicio: 85, decimales: 0, auto: { velocidad: 4, modo: 'rebota' } },
      ],
      dibujo: v => rec({ modo: 'motor', oct: octDe(v), pide: PIDE[v.m], nombre: `motor ${v.m.toUpperCase()}` }),
      lectura: v => [`${octDe(v)} octanos en el motor ${v.m.toUpperCase()}: ${octDe(v) < PIDE[v.m] ? 'golpea' : 'no golpea'}`],
      minimo: 3,
      // Sin arrastre: el octanaje no es una posición del dibujo; se elige en el grifo, con su control.
    },
    predice: {
      pregunta: 'Una gasolina de 95 octanos y otra de 90 octanos, en el mismo auto. ¿Cuál entrega más energía por litro al quemarse?',
      datos: [D.oct, D.det],
      voz: 'Piensa en cómo se obtiene ese número.',
      opciones: [
        { id: 'c', texto: 'Con esos números no se puede saber', correcta: true },
        { id: 'energia', texto: 'La de 95: más octanos, más energía', error: 'QM-OCTANO-ENERGIA', siFuera: 'Más octanos sí resisten más la detonación. Pero la energía de cada litro depende de qué hidrocarburos trae y de su densidad, y el número no lo dice.' },
        { id: 'porcentaje', texto: 'La de 95, porque tiene 95 % de octano', error: 'QM-OCTANO-PORCENTAJE', siFuera: 'El 95 describe a la mezcla patrón que detona igual. Una gasolina de 95 puede tener muy poco octano.' },
        { id: 'menos', texto: 'La de 90, porque se enciende con más facilidad', error: 'QM-OCTANO-ENCIENDE', siFuera: 'Encenderse sola antes de tiempo es un problema del motor, no una ganancia de energía. Son dos medidas distintas.' },
      ],
      dibujo: rec({ modo: 'patrones', cols: [patron(90, 'patrón de 90', '¿energía?'), patron(95, 'patrón de 95', '¿energía?')] }),
      revelar: rec({ modo: 'patrones', cols: [patron(90, 'patrón de 90', 'detona antes'), patron(95, 'patrón de 95', 'resiste más')] }),
      coincide: 'Coincide: el octanaje dice cuál resiste más, no cuál entrega más energía.',
      noCoincide: 'El octanaje solo compara cuándo detonan. La energía por litro es otra medida.',
    },
    mira: {
      haz: ['Mira el que vale 0', 'Mézclalos', 'Compárala con la gasolina', 'Mezcla dos gasolinas'],
      datos: { modo: 'patrones', cols: [patron(100, 'isooctano', 'vale 100', 1), patron(0, 'heptano', 'vale 0', 2), patron(90, 'patrón de 90', '90 % y 10 %', 3)] },
      voz: 'Primero las dos referencias; después, la mezcla.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El isooctano es una molécula ramificada, de fórmula C₈H₁₈. Se puede comprimir mucho sin que se encienda sola, y se le dio el valor 100.' },
        { estado: { corte: 2 }, texto: 'El heptano, C₇H₁₆, es una cadena recta que detona con facilidad. Se le dio el valor 0.' },
        { estado: { corte: 3 }, texto: 'Se prueba una gasolina en un motor de laboratorio y se busca la mezcla que detona igual. Si tiene 90 % de isooctano, el octanaje es 90.' },
        { estado: { corte: 3 }, texto: 'La gasolina no contiene esa mezcla: solo se comporta como ella al comprimirla. Puede estar hecha de otros hidrocarburos.' },
        { estado: { corte: 3 }, texto: 'Si se mezclan dos gasolinas, una buena aproximación es promediar según los litros. Con 30 L de 90 y 10 L de 98 resulta 92.', ecuacion: ['(30 · 90 + 10 · 98) / 40 = 92'] },
      ],
    },
    regla: {
      texto: 'El octanaje es el porcentaje en volumen de isooctano de la mezcla patrón que detona igual que la gasolina. El motor no golpea si el octanaje llega al mínimo que pide. Al mezclar gasolinas, se promedia según los litros.',
      ecuacion: ['octanaje = ', { frac: ['isooctano', 'volumen total'] }, ' · 100'],
      condicion: 'los dos volúmenes son de la mezcla patrón, no de la gasolina. El promedio por litros es un modelo: al mezclar gasolinas reales el resultado puede variar un poco.',
      voz: 'Es una comparación, no una receta.',
    },
    mundo: {
      hecho: 'La gasolina regular admite hasta 45 % de aromáticos',
      parrafos: [
        'El gasohol regular es gasolina regular con un poco de alcohol. La hoja técnica de Petroperú le pide 91 octanos como mínimo. También pone topes: hasta 45 % del volumen pueden ser aromáticos, como el tolueno, y hasta 25 %, olefinas, que son hidrocarburos con doble enlace.',
        'Un laboratorio analiza una muestra: tiene 40 % de aromáticos y marca 91 octanos.',
      ],
      figura: rec({ modo: 'ficha', titulo: 'Gasohol regular', lineas: [['octanaje', 'mínimo 91'], ['aromáticos', 'hasta 45 %'], ['olefinas', 'hasta 25 %']] }),
      pregunta: {
        texto: '¿Puede esa muestra tener 91 % de isooctano?',
        opciones: [
          { id: 'c', texto: 'No: con 40 % de aromáticos ya no cabe', correcta: true },
          { id: 'si', texto: 'Sí: eso es lo que quiere decir 91 octanos', error: 'QM-OCTANO-PORCENTAJE', siFuera: 'Suma los dos porcentajes: 91 % y 40 % pasan de 100 %. El 91 es de la mezcla patrón, no de la muestra.' },
          { id: 'mala', texto: 'No, y por eso la muestra no cumple', error: 'QM-FICHA', siFuera: 'Revisa la hoja: 40 % está por debajo del tope de 45 %, y 91 llega al mínimo. La muestra cumple las dos condiciones.' },
        ],
        porque: 'Le queda a lo más 60 % para todo lo demás. Detona como una mezcla con 91 % de isooctano sin contenerla.',
      },
      fuente: 'Petroperú, Especificación técnica del gasohol regular, vigente desde el 1 de enero de 2023. petroperu.com.pe',
    },
    resuelve: { generar: resolverDesde('octanaje') },
    ahoraTu: { voz: 'Piensa en la mezcla patrón.', generar: desdeGenerador('octanaje') },
  };

  // ---------- Idea 3: la combustión y su oxígeno ----------
  // Cambia: el combustible y el oxígeno disponible · Permanece: a la izquierda lo que no reaccionó, a la derecha los
  // productos · Progresa: del oxígeno justo al que sobra · Se reserva: el oxígeno escaso, que deja CO · Debe verse: dónde
  // termina cada C. Los átomos llevan el color de su elemento.
  const ATO = { O: { el: 'O', estilo: 'lleno', r: 6 }, C: { el: 'C', estilo: 'lleno', r: 5 }, Hh: { el: 'H', estilo: 'hueco', r: 4 } };
  const ESP = {
    CH4: [['C', 0, 0], ['Hh', -6, -5], ['Hh', 6, -5], ['Hh', -6, 5], ['Hh', 6, 5]], O2: [['O', -5, 0], ['O', 5, 0]],
    CO2: [['C', 0, 0], ['O', -9, 0], ['O', 9, 0]], CO: [['C', -4, 0], ['O', 5, 0]], H2O: [['O', 0, -1], ['Hh', -6, 4], ['Hh', 6, 4]], Cs: [['C', 0, 0]],
  };
  const NOM = { CH4: 'CH₄', Cs: 'C', O2: 'O₂', CO2: 'CO₂', CO: 'CO', H2O: 'H₂O' };
  const conRotulo = c => Object.assign({ cuenta: c.particulas.map(p => ({ e: p.e, texto: `${p.n} ${NOM[p.e]}`, desde: p.desde || 0 })) }, c);
  const lupa = (cajas, extra = {}) => ({ datos: Object.assign({ atomos: ATO, especies: ESP, alto: 104, separacion: 28, cuentaPorFila: 1, cajas: cajas.map(conRotulo) }, extra), estado: {} });
  const COMB = {
    metano: { texto: 'Metano (gas natural)', fuel: 'CH4', H: 4, C: 1 },
    carbon: { texto: 'Carbono (carbón)', fuel: 'Cs', H: 0, C: 1 },
  };
  // n moléculas de combustible con o O₂ cada una: lo que sale. Primero el H va a agua; el resto del O a CO₂ o CO.
  // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q12): ese orden es solo una forma de llenar el balance
  // global idealizado, no un mecanismo; el texto ya no dice que el hidrógeno «toma su oxígeno primero».
  function quemar(k, n, oPorUno) {
    const c = COMB[k], O = 2 * n * oPorUno, nC = n * c.C, nH2O = n * c.H / 2;
    let quedaO = O - nH2O, co2 = 0, co = 0, hollin = 0, sobraO2 = 0;
    if (quedaO >= 2 * nC) { co2 = nC; sobraO2 = (quedaO - 2 * nC) / 2; }
    else if (quedaO >= nC) { co2 = quedaO - nC; co = nC - co2; }
    else { co = quedaO; hollin = nC - co; }
    return { co2, co, hollin, h2o: nH2O, sobraO2, O2: O / 2 };
  }
  function combustion(k, oPorUno, desde = 0) {
    const n = 2, p = quemar(k, n, oPorUno);
    const despues = [{ e: 'CO2', n: p.co2, desde: desde ? desde + 1 : 0 }, { e: 'CO', n: p.co, desde: desde ? desde + 1 : 0 }, { e: 'Cs', n: p.hollin, desde: desde ? desde + 1 : 0 }, { e: 'H2O', n: p.h2o, desde: desde ? desde + 1 : 0 }, { e: 'O2', n: Math.round(p.sobraO2), desde: desde ? desde + 1 : 0 }].filter(x => x.n > 0);
    return lupa([{ titulo: 'Antes', forma: 'caja', particulas: [{ e: COMB[k].fuel, n, desde }, { e: 'O2', n: p.O2, desde }] }, { titulo: 'Después', forma: 'caja', particulas: despues }], { flechas: true,
      alt: `Antes: ${n} de ${COMB[k].fuel === 'Cs' ? 'C' : 'CH₄'} y ${f(p.O2, 0)} de O₂. Después: ${f(p.co2, 0)} CO₂, ${f(p.co, 0)} CO, ${f(p.hollin, 0)} C (hollín), ${f(p.h2o, 0)} H₂O y ${f(p.sobraO2, 0)} O₂ que sobra.` });
  }
  // Animación: en cámara lenta, la primera molécula de combustible se quema a 1 s y la segunda a 2 s (t de 0 a 4 s).
  // Cada una se lleva su parte de O₂ y deja sus productos; el O₂ que no se usa queda sin reaccionar. Los conteos salen
  // de quemar() con 1 y 2 moléculas; los tiempos son ilustrativos.
  const quemadas = t => (t === undefined ? 2 : t >= 2 ? 2 : t >= 1 ? 1 : 0);
  function combustionViva(k, oPorUno, t) {
    const j = quemadas(t), tot = quemar(k, 2, oPorUno), p = quemar(k, j, oPorUno), usado = p.O2 - p.sobraO2;
    const queda = [{ e: COMB[k].fuel, n: 2 - j }, { e: 'O2', n: Math.round(tot.O2 - usado) }].filter(x => x.n > 0);
    const sale = [{ e: 'CO2', n: p.co2 }, { e: 'CO', n: p.co }, { e: 'Cs', n: p.hollin }, { e: 'H2O', n: p.h2o }].filter(x => x.n > 0);
    return lupa([{ titulo: 'Sin reaccionar', forma: 'caja', particulas: queda }, { titulo: 'Productos', forma: 'caja', particulas: sale }], { flechas: true, agita: t, agitaAmp: 1.5,
      alt: `A los ${f(t, 1)} s se quemaron ${j} de 2 moléculas de ${COMB[k].fuel === 'Cs' ? 'C' : 'CH₄'}. Sin reaccionar: ${2 - j} de combustible y ${f(tot.O2 - usado, 0)} de O₂. Productos: ${f(p.co2, 0)} CO₂, ${f(p.co, 0)} CO y ${f(p.h2o, 0)} H₂O.` });
  }
  const leerCorto = (k, o) => { const p = quemar(k, 2, o); return p.co || p.hollin ? 'sale CO' : 'todo C a CO₂'; };
  const oDe = val => (val.k === 'metano' ? (val.o === 'justo' ? 2 : 3) : (val.o === 'justo' ? 1 : 1.5));
  const dec1 = x => Math.round(x * 10) / 10;
  // La llama encima y, debajo, las cajas con las moléculas: el objeto y lo que pasa dentro de él.
  const enLlama = (k, d) => rec({ modo: 'sobre', objeto: k === 'metano' ? 'hornilla' : 'brasa', base: { pieza: 'quim-particulas', datos: d.datos } }, d.estado);
  const O2sin = v => { const j = quemadas(dec1(v.t)), o = oDe(v), p = quemar(v.k, j, o); return Math.round(quemar(v.k, 2, o).O2 - p.O2 + p.sobraO2); };
  const EJ3 = [
    ej(1, 'El hidrógeno se quema', 'El hidrógeno, H₂, arde con oxígeno y no lleva carbono. ¿Qué producto sale?', [D.comp], ['Cada par de átomos de H se une con un átomo de O. Sin carbono no puede salir CO₂ ni CO.'], 'Solo agua, H₂O'),
    ej(1, 'Oxígenos en cinco moléculas', '¿Cuántos átomos de oxígeno hay en 5 moléculas de O₂?', [D.o2], [['Multiplico las moléculas por los átomos de cada una.', '5 · 2 = 10']], '10 átomos'),
    ej(1, 'CO₂ o CO', '¿Cuántos átomos de O necesita un carbono para terminar en CO₂? ¿Y para terminar en CO?', ['El número pequeño de la fórmula cuenta los átomos del elemento que tiene delante'], ['El 2 de CO₂ está junto al oxígeno: son dos. En CO no hay número, y eso quiere decir uno.'], 'Dos para CO₂ y uno para CO'),
    ej(1, 'Tres moléculas de metano', 'Se queman por completo 3 moléculas de CH₄. ¿Cuántas de CO₂ salen?', [D.comp], ['Cada CH₄ trae un solo carbono, y cada carbono termina en un CO₂. Salen tantas moléculas de CO₂ como carbonos entraron.'], '3 moléculas de CO₂'),
    ej(1, 'Un trozo de carbón', '¿Cuántas moléculas de O₂ hacen falta para que 8 átomos de C terminen en CO₂?', [D.o2], [['Cada CO₂ lleva dos átomos de O, los mismos que trae un O₂. Alcanza con un O₂ por carbono.', '8 · 1 = 8']], '8 moléculas de O₂'),
    ej(2, 'Un balón de propano', '¿Cuántos mol de O₂ hacen falta para quemar por completo 5 mol de propano, C₃H₈?', [D.comp, D.o2], [['Para un C₃H₈: 3 CO₂ y 4 H₂O piden 6 + 4 átomos de O.', '10 / 2 = 5 O₂'], ['Multiplico por los 5 mol.', '5 · 5 = 25 mol']], '25 mol'),
    ej(2, 'El alcohol ya trae oxígeno', '¿Cuántas moléculas de O₂ pide una de etanol, C₂H₆O, para quemarse por completo?', [D.comp, D.o2], [['Salen 2 CO₂ y 3 H₂O.', '4 + 3 = 7 átomos de O'], ['Uno ya venía en el alcohol. Faltan 6.', '6 / 2 = 3 O₂']], '3 moléculas de O₂'),
    ej(2, 'Agua en la llama', 'Se queman por completo 32 g de metano, CH₄. ¿Qué masa de agua se forma?', [D.comp, 'Masas molares: CH₄, 16 g/mol; H₂O, 18 g/mol'], [['Son 32/16 = 2 mol de CH₄, y cada uno da 2 mol de H₂O.', '2 · 2 = 4 mol'], ['Paso a gramos.', '4 · 18 = 72 g']], '72 g'),
    ej(2, '¿Cuánto oxígeno sobra?', 'Hay 4 moléculas de CH₄ y 9 de O₂. Si la combustión es completa, ¿cuántas de O₂ quedan sin usar?', [D.comp], [['Cada CH₄ usa 2 O₂.', '4 · 2 = 8'], ['Resto lo que se usó.', '9 − 8 = 1']], '1 molécula de O₂'),
    ej(2, 'Carbón con poco aire', 'Se queman 10 átomos de C con 7 moléculas de O₂. Salen CO₂ y CO, y no sobra nada. ¿Cuántas de CO?', [D.o2], [['Hay 7 · 2 = 14 átomos de O. Doy uno a cada carbono y quedan algunos.', '14 − 10 = 4'], ['Esos 4 convierten cuatro CO en CO₂.', '10 − 4 = 6']], '6 moléculas de CO'),
    ej3('Propano con poco oxígeno', 'Se queman 2 moléculas de C₃H₈ con 9 de O₂. No sobra O₂ ni queda carbono suelto. ¿Cuántas de CO salen?', [D.glob], [['Hay 18 átomos de O y el agua usa 8.', '18 − 8 = 10'], ['Con 6 carbonos, doy uno a cada uno y sobran 4: son los que llegan a CO₂.', '6 − 4 = 2']], '2',
      [['0', 'supone que todo el carbono llega a CO₂'], ['1', 'cuenta los O₂ que faltan, y cada uno trae dos átomos'], ['4', 'da las moléculas de CO₂'], ['6', 'supone que ningún carbono llega a CO₂']], 'C'),
    ej3('Aire para la hornilla', '¿Cuántos litros de aire hacen falta para quemar por completo 21 L de CH₄, a igual temperatura y presión?', ['Gases a igual T y P: los litros van en la misma razón que los mol', 'El aire tiene 21 % de O₂ en volumen', D.comp], [['Cada CH₄ pide 2 O₂.', '21 · 2 = 42 L de O₂'], ['Esos litros son el 21 % del aire.', '42 / 0,21 = 200 L']], '200 L',
      [['100 L', 'usa un O₂ por cada CH₄'], ['42 L', 'da el oxígeno y no el aire'], ['21 L', 'iguala el aire con el gas'], ['8,8 L', 'multiplica por 0,21 en lugar de dividir']], 'A'),
    ej3('¿Cuál es incompleta?', '¿Qué ecuación muestra una combustión incompleta y está balanceada?', [D.glob], ['Descarto la completa, que no da CO ni carbono. En las demás cuento átomos: solo la última tiene 2 C, 8 H y 6 O a cada lado.'], '2 CH₄ + 3 O₂ → 2 CO + 4 H₂O',
      [['CH₄ + 2 O₂ → CO₂ + 2 H₂O', 'está balanceada, pero es completa'], ['CH₄ + O₂ → CO + 2 H₂O', 'tiene 2 O antes y 3 después'], ['2 CH₄ + 3 O₂ → 2 CO₂ + 4 H₂O', 'tiene 6 O antes y 8 después'], ['CH₄ + O₂ → C + H₂O', 'pierde hidrógeno y oxígeno']], 'E'),
    ej3('Dos gases en un balón', 'Una mezcla tiene 3 mol de CH₄ y 2 mol de C₃H₈. ¿Cuántos mol de O₂ pide para quemarse por completo?', [D.comp, D.o2], ['Cada C pide un O₂ y cada cuatro H, otro. El CH₄ pide 1 + 1 = 2 O₂, y el C₃H₈, 3 + 2 = 5.', ['Multiplico por los mol de cada gas y sumo.', '3 · 2 + 2 · 5 = 16 mol']], '16 mol',
      [['9 mol', 'cuenta solo los carbonos y olvida el hidrógeno'], ['17,5 mol', 'promedia 2 y 5 sin mirar cuánto hay de cada gas'], ['25 mol', 'trata los 5 mol como propano'], ['32 mol', 'cuenta átomos de O y no moléculas']], 'B'),
    ej3('Carbono que quedó en CO', 'Se queman 64 g de CH₄ y salen 154 g de CO₂. El resto del carbono salió como CO. ¿Qué porcentaje del carbono fue?', ['Masas molares: CH₄, 16 g/mol; CO₂, 44 g/mol', 'Cada CH₄, cada CO₂ y cada CO tienen un C'], [['Entran 64/16 = 4 mol de C y llegan a CO₂ 154/44 = 3,5 mol.', '4 − 3,5 = 0,5 mol'], ['Lo comparo con los 4 mol.', '0,5 / 4 = 12,5 %']], '12,5 %',
      [['87,5 %', 'da la parte que llegó a CO₂'], ['50 %', 'lee 0,5 mol como si fuera un porcentaje'], ['41,6 %', 'divide las masas sin pasarlas a mol'], ['3,5 %', 'da los mol de CO₂']], 'D'),
  ];
  const combustionIdea = {
    id: 'combustion',
    titulo: 'La combustión y su oxígeno',
    pregunta: '¿A dónde va el carbono cuando algo se quema?',
    temas: ['Combustión completa e incompleta', 'Gas natural y carbón'],
    pieza: 'quim-recursos',
    aprendizaje: 'Lo que sale de una llama depende de cuánto oxígeno le toca a cada carbono. Contando átomos se sabe cuánto O₂ falta o sobra.',
    actividad: 'Quemar gas natural y carbón en cámara lenta y contar el oxígeno.',
    ejemplos: EJ3,
    // Lee: gas natural, carbón y cómo se reparte el oxígeno. No dice qué sale cuando el oxígeno falta.
    lee: {
      tarjetas: [
        { titulo: 'La llama de la cocina', texto: 'El gas natural que llega por tubería a una cocina es casi todo metano, CH₄: un carbono con cuatro hidrógenos. Al encender la hornilla, ese gas se junta con el oxígeno del aire.' },
        { titulo: 'El carbón de la parrilla', texto: 'El carbón de una parrilla es casi todo carbono. En esta unidad lo tratamos como si fuera carbono puro, C, igual que tratamos al gas natural como metano puro.' },
        { titulo: 'Quemar es unirse al oxígeno', texto: 'Cuando el metano se quema con oxígeno suficiente, sus átomos cambian de pareja: el carbono termina en CO₂ y el hidrógeno, en H₂O. Cada molécula de O₂ trae dos átomos de oxígeno.',
          ecuacion: ['CH₄ + 2 O₂ → CO₂ + 2 H₂O'] },
        { titulo: 'Con lupa y en cámara lenta', texto: 'El dibujo muestra solo dos moléculas de combustible, que se queman una tras otra. La letra t es el tiempo, en segundos. A la izquierda queda lo que no ha reaccionado; a la derecha aparecen los productos.' },
      ],
    },
    juega: {
      consigna: 'Cambia el combustible y el oxígeno: ¿qué sobra al final?',
      mision: { texto: 'Haz que sobre un solo O₂.', logrado: v => quemadas(dec1(v.t)) === 2 && O2sin(v) === 1, bien: 'El carbón usa 2 de las 3 moléculas: no lleva hidrógeno que quemar.', pista: 'Con oxígeno de sobra, compara los dos combustibles al final.' },
      voz: 'Sigue a los carbonos: ¿dónde terminan?',
      leyenda: [{ s: '→', t: 'lo que se quema pasa a la derecha' }],
      controles: [
        { id: 'k', etiqueta: 'Combustible', opciones: Object.keys(COMB).map(k => ({ valor: k, texto: COMB[k].texto })) },
        { id: 'o', etiqueta: 'O₂ por molécula', opciones: [{ valor: 'justo', texto: 'El justo' }, { valor: 'sobra', texto: 'De sobra' }] },
        { id: 't', etiqueta: 't', min: 0, max: 4, paso: 0.1, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1 } },
      ],
      dibujo: v => enLlama(v.k, combustionViva(v.k, oDe(v), dec1(v.t))),
      lectura: v => { const j = quemadas(dec1(v.t)); return [j < 2 ? `Se ${j === 1 ? 'quemó 1' : 'quemaron 0'} de 2 · quedan ${O2sin(v)} O₂` : `Se quemaron 2 de 2 · ${leerCorto(v.k, oDe(v))} · ${O2sin(v) === 1 ? 'sobra 1 O₂' : O2sin(v) ? `sobran ${O2sin(v)} O₂` : 'no sobra O₂'}`]; },
      minimo: 3,
      // Sin arrastre: el combustible y el oxígeno son elecciones, y el tiempo no es un objeto del dibujo.
    },
    predice: {
      pregunta: 'Una cocina de gas natural arde en un cuarto cerrado y el oxígeno empieza a faltar: 3 O₂ por cada 2 CH₄. ¿Qué gas nuevo aparece?',
      datos: [D.o2, 'Aquí todo el hidrógeno termina en H₂O y no sobra oxígeno'],
      voz: 'Cuenta los oxígenos que hay y los que pide el agua.',
      opciones: [
        { id: 'c', texto: 'Monóxido de carbono, CO', correcta: true },
        { id: 'co2', texto: 'Solo más CO₂, como siempre', error: 'QM-INCOMPLETA', siFuera: 'Con 4 O₂, sí. Con 3 hay seis átomos de O, y el agua se lleva cuatro: a cada carbono le queda uno, no dos.' },
        { id: 'nada', texto: 'Ninguno: si falta oxígeno, no arde', error: 'QM-SIN-O2', siFuera: 'Sin nada de oxígeno, no arde. Con poco sigue ardiendo, pero sus productos cambian.' },
        { id: 'h2', texto: 'Hidrógeno, H₂', error: 'QM-COMB-H2', siFuera: 'Los Datos dicen que todo el hidrógeno termina en agua. La falta de oxígeno se nota en el otro elemento, el carbono.' },
      ],
      dibujo: enLlama('metano', lupa([{ titulo: 'Antes', forma: 'caja', particulas: [{ e: 'CH4', n: 2 }, { e: 'O2', n: 3 }] }, { titulo: 'Después: ¿?', forma: 'caja', particulas: [] }], { flechas: true })),
      revelar: enLlama('metano', combustion('metano', 1.5)),
      coincide: 'Coincide: el agua usa cuatro oxígenos y a cada carbono le queda uno solo.',
      noCoincide: 'Haz la cuenta: hay 6 O, el agua usa 4 y quedan 2 para dos carbonos.',
    },
    mira: {
      haz: ['Cuenta los oxígenos', 'Reparte los que quedan', 'Cuenta cada lado', 'Pon un O₂ más'],
      pieza: 'quim-particulas',
      datos: combustion('metano', 1.5, 1).datos,
      voz: 'Llevemos la cuenta de los átomos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Hay 2 CH₄ y solo 3 O₂. Son 2 átomos de carbono, 8 de hidrógeno y 6 de oxígeno para repartir.' },
        { estado: { corte: 1 }, texto: 'Los 8 hidrógenos forman 4 H₂O, y cada agua lleva un oxígeno. De los 6 oxígenos quedan 2.', ecuacion: ['6 − 4 = 2'] },
        { estado: { corte: 2 }, texto: 'Quedan 2 oxígenos para 2 carbonos: uno para cada uno. No alcanza para CO₂, y sale CO, monóxido de carbono.', ecuacion: ['2 CH₄ + 3 O₂ → 2 CO + 4 H₂O'] },
        { estado: { corte: 2 }, texto: 'A cada lado hay 2 C, 8 H y 6 O. Es la cuenta del comienzo y del final; en una llama los pasos intermedios son muchos más.' },
        { estado: { corte: 2 }, texto: 'Con un O₂ más, cada carbono habría recibido dos oxígenos y todo sería CO₂. Con menos todavía, parte del carbono quedaría suelto, como hollín.', ecuacion: ['2 CH₄ + 4 O₂ → 2 CO₂ + 4 H₂O'] },
      ],
    },
    regla: {
      texto: 'Cuenta los oxígenos. En la combustión completa, cada C pide dos átomos de O y cada par de H pide uno. Esa suma se divide entre 2, porque cada O₂ trae dos átomos. Si faltan, el agua se lleva su parte y el carbono se queda con menos: aparecen CO y hollín.',
      ecuacion: [{ llave: ['CH₄ + 2 O₂ → CO₂ + 2 H₂O'], nota: '4 átomos de O a cada lado' }],
      // Dibujo propio: una molécula de CH₄ con sus 2 O₂, el caso de la ecuación (auditoría, 23 dic).
      dibujo: { pieza: 'quim-particulas', datos: lupa([{ titulo: 'Antes', forma: 'caja', particulas: [{ e: 'CH4', n: 1 }, { e: 'O2', n: 2 }] }, { titulo: 'Después', forma: 'caja', particulas: [{ e: 'CO2', n: 1 }, { e: 'H2O', n: 2 }] }], { flechas: true,
        alt: 'Antes: 1 CH₄ y 2 O₂. Después: 1 CO₂ y 2 H₂O. Hay 4 átomos de oxígeno a cada lado.' }).datos },
      condicion: 'el gas natural se toma como metano y el carbón como carbono. Las ecuaciones son balances globales: una llama real con poco oxígeno da a la vez CO₂, CO, hollín y agua.',
      voz: 'Reparte el oxígeno átomo por átomo.',
    },
    mundo: {
      hecho: 'Lo amarillo de una vela es hollín encendido',
      parrafos: [
        'En una vela, la cera se vuelve vapor y arde alrededor de la mecha. El aire caliente sube, estira la llama en forma de gota y arrastra hacia la punta partículas de hollín, según explica la NASA. Esas partículas están tan calientes que brillan y pintan la llama de amarillo.',
        'Alguien pone un momento una cuchara fría en la punta amarilla y, al retirarla, encuentra una mancha negra.',
      ],
      figura: rec({ modo: 'vela' }),
      pregunta: {
        texto: '¿Qué dice esa mancha sobre la combustión en esa parte de la llama?',
        opciones: [
          { id: 'c', texto: 'Que ahí es incompleta: queda carbono sin quemar', correcta: true },
          { id: 'completa', texto: 'Que es completa: todo el carbono se quemó', error: 'QM-HOLLIN', siFuera: 'Si todo el carbono hubiera llegado a CO₂, se iría como un gas sin color. La mancha es carbono que no llegó a unirse al oxígeno.' },
          { id: 'cuchara', texto: 'Que el metal de la cuchara se quemó', error: 'QM-CUCHARA', siFuera: 'La mancha sale con un papel y la cuchara sigue entera debajo. Lo negro llegó desde la llama.' },
        ],
        porque: 'El hollín es carbono. La cuchara lo enfría y lo detiene antes de que encuentre oxígeno para terminar de quemarse.',
      },
      fuente: 'NASA, Candle Flame: 1g vs Microgravity (la llama de una vela en la Tierra y en el espacio). nasa.gov',
    },
    resuelve: { generar: resolverDesde('combustion') },
    ahoraTu: { voz: 'Cuenta los oxígenos que piden el C y el H.', generar: desdeGenerador('combustion') },
  };

  // ---------- Idea 4: de la roca al metal ----------
  // Cambia: la ley y la recuperación · Permanece: 1000 kg de mena · Progresa: de la roca al metal recuperado ·
  // Se reserva: la pureza del metal refinado, que no es la ley · Debe verse: lo poco que queda de la roca.
  const METAL = { Cu: { nombre: 'cobre' }, Zn: { nombre: 'zinc' }, Pb: { nombre: 'plomo' } };
  // La mena como dos barras de 100 %: arriba, el metal dentro de la roca (ley); abajo, cuánto de ese metal se recupera.
  const PC = () => Kit.piezas['quim-composicion'];
  const menaBarras = v => { const kg = 10 * v.ley, sale = kg * v.rec / 100, n = METAL[v.met].nombre; return { filas: [
    { titulo: `en 1000 kg: ${f(kg, 1)} kg de ${n}`, tramos: [{ valor: v.ley, texto: `${f(v.ley, 1)} %`, color: 'o' }, { valor: 100 - v.ley, texto: 'roca' }] },
    { titulo: `de ese ${n} se recuperan ${f(sale, 1)} kg`, tramos: [{ valor: v.rec, texto: `${f(v.rec, 0)} %`, color: 'f' }, { valor: 100 - v.rec, texto: 'se pierde' }] },
  ], alt: `Mena de ${n} con ley ${f(v.ley, 1)} % y recuperación ${f(v.rec, 0)} %: de 1000 kg salen ${f(sale, 1)} kg.` }; };
  // Kilos de metal que salen de 1000 kg de mena: los usan la lectura y los retos.
  const kgSale = v => 10 * v.ley * v.rec / 100;
  // Los dos bordes se arrastran, en «Juega» (con la franja del objeto encima) y en la mesa.
  const arrastresMena = (dy = () => 0) => [
    { id: 'ley', etiqueta: 'borde del metal en la mena', color: 'c-o',
      donde: v => { const g = PC().geometria(menaBarras(v)); return { x: g.xDe(0, v.ley), y: dy() + g.y(0) + g.hb / 2 }; },
      mover: (pt, v) => ({ ley: PC().geometria(menaBarras(v)).valorEn(0, pt.x) }) },
    { id: 'rec', etiqueta: 'borde de lo recuperado', color: 'c-f',
      donde: v => { const g = PC().geometria(menaBarras(v)); return { x: g.xDe(1, v.rec), y: dy() + g.y(1) + g.hb / 2 }; },
      mover: (pt, v) => ({ rec: PC().geometria(menaBarras(v)).valorEn(1, pt.x) }) },
  ];
  // En «Juega» la ley se mueve sola: dibujo y lectura usan el valor con un decimal, el mismo que muestra el control.
  const conLey = v => Object.assign({}, v, { ley: dec1(v.ley) });
  const EJ4 = [
    ej(1, 'Metal en la roca', 'Una mena de zinc tiene ley de 3 %. ¿Cuántos kilos de zinc hay en 200 kg de esa mena?', [D.ley], [['La ley dice que 3 de cada 100 kg son zinc.', '200 · 0,03 = 6 kg']], '6 kg'),
    ej(1, 'Mineral y metal', 'Una roca trae granos de galena, PbS. ¿Cuál es el mineral y cuál el metal que se busca?', ['Mineral: compuesto natural con composición definida', 'Símbolos: Pb, plomo; S, azufre'], ['La galena es el compuesto que está en la roca. De sus dos elementos, el metal es el plomo; el azufre no lo es.'], 'Mineral: galena; metal: plomo'),
    ej(1, 'Nueve de diez', 'En la mena había 10 kg de cobre y la planta sacó 9 kg. ¿Cuál fue la recuperación?', [D.ley], [['Comparo lo que se sacó con el metal que había, no con toda la roca.', '9 / 10 = 90 %']], '90 %'),
    ej(1, '¿Quién se lleva el oxígeno?', 'En Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂, ¿qué sustancia se lleva el oxígeno del óxido de hierro?', ['Reducir un óxido: quitarle el oxígeno'], ['El hierro termina sin oxígeno. Cada CO entró con uno y sale con dos, como CO₂.'], 'El CO, que pasa a CO₂'),
    ej(1, 'De porcentaje a fracción', 'La ley de una mena es 0,5 %. ¿Cómo se escribe como fracción decimal para multiplicar?', ['Porcentaje: partes de cada 100'], [['Divido entre 100.', '0,5 / 100 = 0,005']], '0,005'),
    ej(2, '¿Cuánta roca se necesita?', 'Una planta quiere 36 kg de zinc. Su mena tiene ley de 2 % y recupera el 90 %. ¿Cuánta mena trata?', [D.ley], [['Antes de las pérdidas tiene que haber más zinc.', '36 / 0,90 = 40 kg'], ['Esos 40 kg son el 2 % de la mena.', '40 / 0,02 = 2000 kg']], '2000 kg'),
    ej(2, 'Metal en el relave', 'De 1500 kg de mena con ley de 4 % se obtienen 51 kg de plomo. ¿Cuánto plomo quedó en el relave?', [D.ley, 'Relave: lo que queda de la mena tras sacarle el mineral'], [['En la mena había más plomo.', '1500 · 0,04 = 60 kg'], ['Resto lo que se obtuvo.', '60 − 51 = 9 kg']], '9 kg'),
    ej(2, 'Cobre en la calcopirita', '¿Qué porcentaje de la masa de la calcopirita, CuFeS₂, es cobre?', ['Masas atómicas: Cu, 64; Fe, 56; S, 32'], [['Sumo la masa de la fórmula.', '64 + 56 + 2 · 32 = 184'], ['Comparo el cobre con el total.', '64 / 184 ≈ 34,8 %']], '≈ 34,8 %'),
    ej(2, 'Del montón al concentrado', 'De 1000 kg de mena con 1 % de cobre salen 40 kg de concentrado con 22,5 % de cobre. ¿Qué recuperación tuvo la planta?', [D.ley], [['En la mena había 10 kg de cobre. En el concentrado hay menos.', '40 · 0,225 = 9 kg'], ['Comparo los dos.', '9 / 10 = 90 %']], '90 %'),
    ej(2, 'Hierro del óxido puro', '¿Qué masa de hierro sale de 320 kg de Fe₂O₃ puro si todo se reduce?', [D.fe, D.mfe], [['Cada 160 kg de óxido traen dos átomos de Fe por fórmula.', '2 · 56 = 112 kg'], ['Entran dos veces 160 kg.', '2 · 112 = 224 kg']], '224 kg'),
    ej3('Dos menas en un montón', 'Se juntan 600 kg de mena con ley de 3 % y 400 kg con ley de 8 %. ¿Qué ley tiene el montón?', [D.ley], [['Sumo el metal de las dos.', '600 · 0,03 + 400 · 0,08 = 50 kg'], ['Lo comparo con los 1000 kg.', '50 / 1000 = 5 %']], '5 %',
      [['1,8 %', 'cuenta solo el metal de la primera'], ['3,2 %', 'cuenta solo el metal de la segunda'], ['5,5 %', 'promedia las dos leyes sin mirar las masas'], ['6 %', 'cruza las masas con las leyes']], 'C'),
    ej3('Dos pasos con pérdidas', 'De 2000 kg de mena con ley de 5 %, la flotación recupera el 80 % del cobre y la fundición, el 95 % de lo que recibe. ¿Cuánto cobre queda?', [D.ley], [['En la mena hay 2000 · 0,05 = 100 kg de cobre.', '100 · 0,80 = 80 kg'], ['La fundición trabaja con esos 80 kg.', '80 · 0,95 = 76 kg']], '76 kg',
      [['80 kg', 'olvida lo que se pierde en la fundición'], ['87,5 kg', 'promedia las dos recuperaciones'], ['95 kg', 'olvida lo que se pierde en la flotación'], ['100 kg', 'da todo el cobre de la mena']], 'A'),
    ej3('El dato que falta', 'Una planta informa que trató 500 t de mena con ley de 1,5 %. ¿Qué falta para saber cuánto cobre obtuvo?', ['Ley: parte de la mena que es metal'], ['Con la masa y la ley se sabe cuánto cobre había en la roca: 7,5 t. Para saber cuánto salió falta la parte que se logró sacar.'], 'La recuperación de la planta',
      [['La fórmula del mineral que trae la roca', 'pide algo que la ley ya incluye'], ['El tamaño de los granos de mineral', 'nombra algo que influye, pero que no da la cuenta'], ['La pureza que tiene el cobre refinado', 'confunde el metal limpio con el metal obtenido'], ['El número de horas que trabajó', 'busca la rapidez y no la masa']], 'E'),
    ej3('Hierro de la magnetita', 'La magnetita, Fe₃O₄, tiene 232 g/mol. De 464 kg se obtiene el 75 % del hierro que hay. ¿Cuánto hierro es?', ['Masa molar del Fe: 56 g/mol'], [['Cada 232 kg traen 3 · 56 = 168 kg de Fe. Hay dos veces eso.', '2 · 168 = 336 kg'], ['Se obtiene el 75 %.', '336 · 0,75 = 252 kg']], '252 kg',
      [['84 kg', 'cuenta un solo átomo de Fe por fórmula'], ['336 kg', 'olvida las pérdidas'], ['348 kg', 'aplica el 75 % a la magnetita entera'], ['448 kg', 'divide entre 0,75 en lugar de multiplicar']], 'B'),
    ej3('CO para un alto horno', '¿Qué masa de CO hace falta para obtener 560 kg de hierro a partir de Fe₂O₃?', [D.fe, D.mfe], [['Por cada 2 · 56 = 112 kg de Fe se gastan 3 · 28 = 84 kg de CO.', '560 · 84/112 = 420 kg']], '420 kg',
      [['140 kg', 'usa un CO por cada Fe₂O₃'], ['240 kg', 'da la masa de oxígeno que se retira'], ['280 kg', 'usa un CO por cada Fe'], ['840 kg', 'usa tres CO por cada Fe']], 'D'),
  ];
  const COBRE = (p, d = [0, 0, 0, 0]) => [{ icono: 'roca', a: 'mena', b: '1 % Cu', desde: d[0] }, { icono: 'concentrado', a: 'flotación', b: 'concentra', desde: d[1] }, { icono: 'horno', a: 'fundición', desde: d[2] }, { icono: 'celda', a: 'refinación', b: p, desde: d[3] }];
  const mena = {
    id: 'mena-ley-metal',
    titulo: 'De la roca al metal',
    pregunta: '¿Cuánto metal sale de una tonelada de roca?',
    temas: ['Recursos minerales del Perú (solo San Marcos)', 'Metalurgia del Fe, Cu, Pb, Zn, Au y Ag (solo San Marcos)'],
    pieza: 'quim-recursos',
    aprendizaje: 'La ley dice cuánto metal trae la roca y la recuperación, cuánto se logra sacar. La pureza del metal que sale es otra medida.',
    actividad: 'Cambiar la ley y la recuperación de una mena y seguir los kilos.',
    ejemplos: EJ4,
    // Lee: cable, mineral, mena y las tres letras. No dice qué pureza tiene el metal refinado (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Un cable que fue roca', texto: 'El cobre de un cable estuvo antes dentro de una roca. En el Perú se saca, por ejemplo, de la mina Cerro Verde, en Arequipa. En la roca casi nunca está suelto: forma compuestos.' },
        { titulo: 'Mineral y mena', texto: 'El mineral es el compuesto que trae el metal, como la calcopirita, CuFeS₂. La mena es la roca que conviene explotar: trae granos de ese mineral mezclados con mucha roca sin valor.' },
        { titulo: 'Tres letras', texto: ['La masa se escribe ', m, ' y va en kilogramos. La ley, ', w, ', es el porcentaje de la mena que es metal. La recuperación, ', r, ', es el porcentaje de ese metal que la planta logra sacar.'] },
        { titulo: 'Las dos barras', texto: 'La primera barra es toda la mena: 1000 kg. La segunda es solo el metal que había en ella, estirado para que se vea. Lo que no se recupera se va con el relave, la roca molida que se descarta.' },
      ],
    },
    juega: {
      consigna: 'Arrastra los bordes: ¿cuántos kilos de metal salen?',
      mision: { texto: 'Saca justo 56 kg de metal.', logrado: v => Number.isInteger(v.ley) && Math.abs(kgSale(v) - 56) < 1e-9, bien: 'Con otra ley y otra recuperación también se llega.', pista: 'Prueba primero una ley de 7 % y ajusta la recuperación.' },
      voz: 'La segunda barra es solo el metal.',
      leyenda: [{ s: { v: 'c-o', t: '▬' }, t: 'metal dentro de la roca' }, { s: { v: 'c-f', t: '▬' }, t: 'metal que se saca' }],
      controles: [
        { id: 'met', etiqueta: 'Metal', opciones: Object.keys(METAL).map(k => ({ valor: k, texto: METAL[k].nombre })) },
        { id: 'ley', etiqueta: 'w', color: 'c-o', min: 1, max: 8, paso: 1, inicio: 2, unidad: '%', decimales: 1, auto: { velocidad: 1.5, modo: 'rebota' } },
        { id: 'rec', etiqueta: 'r', color: 'c-f', min: 70, max: 95, paso: 5, inicio: 90, unidad: '%', decimales: 0 },
      ],
      dibujo: v => rec({ modo: 'sobre', objeto: 'mena', base: { pieza: 'quim-composicion', datos: menaBarras(conLey(v)) } }),
      lectura: v => [w, ` = ${f(dec1(v.ley), 1)} % · `, r, ` = ${f(v.rec, 0)} % → salen ${f(kgSale(conLey(v)), 1)} kg de ${METAL[v.met].nombre}`],
      // Los dos bordes se arrastran, como en la mesa: arrastrar la ley pausa la animación.
      arrastres: arrastresMena(() => PR().FRANJA),
      minimo: 3,
    },
    predice: {
      pregunta: 'Una mena de cobre tiene ley de 1 %. Después de concentrarla, fundirla y refinarla por electrólisis, ¿qué pureza tiene el cobre que sale?',
      datos: ['Pureza: parte del metal obtenido que es cobre', 'Refinar por electrólisis: pasar el cobre de una plancha impura a otra limpia'],
      voz: 'Piensa en qué queda de la roca al final.',
      opciones: [
        { id: 'c', texto: 'Más de 99,9 %: casi todo es cobre', correcta: true },
        { id: 'uno', texto: '1 %, como la ley de la mena', error: 'QM-LEY-PUREZA', siFuera: 'El 1 % compara el cobre con toda la roca. La roca se quedó en el camino y ya no cuenta.' },
        { id: 'noventa', texto: '99 %, porque se le quita el 1 % de la ley', error: 'QM-LEY-PUREZA', siFuera: 'La ley no es una impureza que se reste: es el metal que había. Y la electrólisis limpia más que eso.' },
      ],
      dibujo: rec({ modo: 'ruta', filas: [COBRE('¿pureza?')] }),
      revelar: rec({ modo: 'ruta', filas: [COBRE('> 99,9 %')] }),
      coincide: 'Coincide: la ley describe la roca, y el metal refinado ya no lleva roca.',
      noCoincide: 'La ley es de la roca. El metal refinado ya no lleva roca y sale casi puro.',
    },
    mira: {
      haz: ['Llévala a flotar', 'Fúndelo', 'Refínalo con corriente', 'Sigue la ruta del hierro', 'Tuesta los sulfuros', 'Piensa en el oro'],
      datos: { modo: 'ruta', filas: [COBRE('> 99,9 %', [1, 2, 3, 4]), [{ icono: 'roca', a: 'hematita', b: 'Fe₂O₃', desde: 5 }, { icono: 'coque', a: 'coque', b: 'da CO', desde: 5 }, { icono: 'altohorno', a: 'alto horno', b: 'reduce', desde: 5 }, { icono: 'hierro', a: 'hierro', b: 'Fe', desde: 5 }]] },
      voz: 'Sigamos dos rutas distintas.',
      pasos: [
        { estado: { corte: 1 }, texto: 'De 1000 kg de esta mena, solo 10 kg son cobre, dentro de granos de calcopirita, CuFeS₂.', ecuacion: ['1000 · 0,01 = 10 kg'] },
        { estado: { corte: 2 }, texto: 'En la flotación, burbujas de aire levantan los granos de mineral y la roca molida se hunde. Se concentra, pero todavía no hay metal libre.' },
        { estado: { corte: 3 }, texto: 'En la fundición, el calor y el oxígeno separan el azufre y el hierro. Queda cobre metálico, todavía impuro.' },
        { estado: { corte: 4 }, texto: 'En la refinación, la corriente disuelve la plancha impura y deposita el cobre limpio en otra. Cada ion recibe dos electrones, e⁻.', ecuacion: ['Cu²⁺ + 2 e⁻ → Cu'] },
        { estado: { corte: 5 }, texto: 'El hierro sigue otra ruta. En el alto horno, el coque, que es casi puro carbono, da CO, y el CO le quita el oxígeno al óxido.', ecuacion: ['Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂'] },
        { estado: { corte: 5 }, texto: 'Un sulfuro como el ZnS o el PbS primero se tuesta: se calienta con aire y pasa a óxido. Después se reduce, igual que el de hierro.', ecuacion: ['2 ZnS + 3 O₂ → 2 ZnO + 2 SO₂'] },
        { estado: { corte: 5 }, texto: 'El oro suele estar suelto en granos muy finos, y se disuelve con una solución que lo separa de la roca. La plata sale muchas veces junto con el plomo y el zinc.' },
      ],
    },
    regla: {
      texto: 'La ley, w, dice qué parte de la mena es metal, y la recuperación, r, qué parte de ese metal se saca. Para hallar los kilos se multiplica por las dos, en fracción. Ninguna de las dos dice qué tan puro sale el metal.',
      ecuacion: [{ sub: [m, 'metal'] }, ' = ', { sub: [m, 'mena'] }, ' · ', w, ' · ', r],
      // Dibujo propio: solo la ruta del cobre, que es de lo que habla el texto (lector en frío, 23 dic).
      dibujo: { datos: { modo: 'ruta', filas: [COBRE('> 99,9 %')] } },
      condicion: 'la ley se refiere a toda la mena y la recuperación, solo al metal que había en ella. Los dos porcentajes se pasan a fracción antes de multiplicar.',
      voz: 'La ley habla de la roca; la pureza, del metal.',
    },
    mundo: {
      hecho: 'En Cerro Verde, la mena trae 0,34 % de cobre',
      parrafos: [
        'Un informe técnico de los dueños de Cerro Verde, una mina de Arequipa, hizo una estimación a fines de 2024. La mena que irá a sus molinos tiene una ley media de 0,34 %, y se recuperará el 85,6 % del cobre.',
        'Para imaginar esas cifras, conviene mirar qué pasa con una sola tonelada de mena, es decir, 1000 kg.',
      ],
      figura: rec({ modo: 'tonelada', lado: 0.0945, metal: 'su cobre' }),
      pregunta: {
        texto: '¿Cuánto cobre se saca, más o menos, de 1000 kg de esa mena?',
        opciones: [
          { id: 'c', texto: '2,9 kg', correcta: true },
          { id: 'sin-r', texto: '3,4 kg', error: 'QM-SIN-RECUPERACION', siFuera: 'Ese es el cobre que hay en la roca. Falta contar que se recupera solo el 85,6 %.' },
          { id: 'coma', texto: '29 kg', error: 'QM-LEY-FRACCION', siFuera: 'Revisa la coma: 0,34 % es 0,0034, no 0,034.' },
          { id: 'sin-w', texto: '856 kg', error: 'QM-LEY-PUREZA', siFuera: 'Eso sería si toda la roca fuera cobre. La ley dice que solo lo es 0,34 de cada 100 partes.' },
        ],
        porque: 'En la roca hay 3,4 kg y se saca el 85,6 %: unos 2,9 kg. Los otros 997 kg quedan como roca, relave y un poco de cobre perdido.',
      },
      fuente: 'Freeport-McMoRan, Technical Report Summary for Cerro Verde Mine, al 31 de diciembre de 2024. Archivo de la SEC, sec.gov',
    },
    resuelve: { generar: resolverDesde('mena-ley-metal') },
    ahoraTu: { voz: 'Pregunta de qué total es cada porcentaje.', generar: desdeGenerador('mena-ley-metal') },
  };

  // ---------- Laboratorio ----------
  // Mesa 1: dos platos de la torre; entre ellos se recoge lo que hierve en ese tramo.
  const recoge = v => { const a = Math.min(v.a, v.b), b = Math.max(v.a, v.b); return FRAC.filter(x => (x.b === null || x.b >= a) && (x.a === null || x.a <= b)).map(x => x.n); };
  const dosPlatos = v => ({ datos: Object.assign(torre([
    { tipo: 'intervalo', a: Math.min(v.a, v.b), b: Math.max(v.a, v.b), ca: true, cb: true, color: 'h', fila: 0 },
    { tipo: 'punto', x: v.a, color: 'h', fila: 0 }, { tipo: 'punto', x: v.b, color: 'h', fila: 0 }]),
    { alt: `Tramo de la torre entre ${f(Math.min(v.a, v.b), 0)} y ${f(Math.max(v.a, v.b), 0)} °C: se recogen ${recoge(v).join(', ') || 'ninguna fracción'}.` }), estado: {} });
  // Mesa 3: la combustión con el oxígeno que el alumno quiera, de muy poco (hollín) a mucho (sobra O₂).
  const leerPocos = (k, o) => { const p = quemar(k, 2, o); return [`${f(2 * o, 0)} O₂ → `, [[p.co2, 'CO₂'], [p.co, 'CO'], [p.hollin, 'C (hollín)'], [p.h2o, 'H₂O'], [p.sobraO2, 'O₂']].filter(([x]) => x > 0).map(([x, t]) => `${f(x, 0)} ${t}`).join(' + ')]; };

  // Mesa «Cuatro instalaciones por dentro» (Mesa 7, 22 dic 2026; docs/3d.md): torre de destilación, celda de flotación,
  // celda de electrorrefinación y alto horno, abiertos por delante. Todo sale de nucleo/recursos3d.js.
  const recursos3d = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/recursos3d.js') : self.Recursos3d);
  const e3 = v => recursos3d().escena(v);
  const mesaPlantas3d = {
    id: 'plantas-3d', titulo: 'Cuatro instalaciones por dentro', pieza: 'quim-recursos-3d',
    consigna: 'Elige una instalación y gírala. T mueve el plato de la torre; w y r cambian el cobre. Átomos y planchas van fuera de escala.',
    controles: [
      { id: 'caso', etiqueta: 'Instalación', opciones: [{ valor: 'torre', texto: 'Torre' }, { valor: 'flotacion', texto: 'Flotación' }, { valor: 'refino', texto: 'Electrólisis' }, { valor: 'horno', texto: 'Alto horno' }], inicio: 'torre' },
      { id: 'T', etiqueta: 'T', color: 'c-h', min: 0, max: 400, paso: 25, inicio: 100, unidad: '°C', decimales: 0 },
      { id: 'w', etiqueta: 'w', color: 'c-o', min: 0.5, max: 3, paso: 0.5, inicio: 2, unidad: '%', decimales: 1 },
      { id: 'r', etiqueta: 'r', color: 'c-f', min: 50, max: 100, paso: 10, inicio: 90, unidad: '%', decimales: 0 },
      { id: 't', etiqueta: 'avance', min: 0, max: 1, paso: 0.05, inicio: 0, decimales: 2, auto: { velocidad: 0.12, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: e3(v).datos, estado: {} }),
    lectura: v => {
      const x = e3(v);
      // Torre: en el plato se recoge lo que se condensa ahí. Los gases no se condensan y el residuo no llega a hervir.
      if (v.caso === 'torre') return ['Plato a ', { v: 'c-h', t: `${f(v.T, 0)} °C` },
        x.arriba ? ': los gases no se condensan; salen por arriba' : x.fondo ? ': el residuo sigue líquido; sale por el fondo'
          : `: ${x.recogen.length > 1 ? 'se recogen' : 'se recoge'} ${x.recogen.map(n => `${n === 'gasolina' ? 'la' : 'el'} ${n}`).join(' y ')}`];
      if (v.caso === 'flotacion') return ['1000 kg · ', w, ' · ', r, ` = ${f(x.sale, 1)} kg de cobre en la espuma`];
      if (v.caso === 'refino') return [`Cu²⁺ + 2e⁻ → Cu: van ${f(x.dep, 1)} de ${f(x.sale, 1)} kg`];
      return ['Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂'];
    },
    invitaciones: [
      { texto: 'En la torre, busca un plato donde se recojan dos fracciones a la vez.',
        logrado: v => v.caso === 'torre' && e3(v).recogen.length === 2,
        bien: 'Sus intervalos se traslapan: en ese plato se juntan las dos.',
        pista: 'Mueve T hasta que se marquen dos tanques.' },
      { texto: 'En la flotación, logra que la espuma se lleve justo 15 kg de cobre.',
        logrado: v => v.caso === 'flotacion' && Math.abs(e3(v).sale - 15) < 1e-9,
        bien: 'La ley dice cuánto cobre hay; la recuperación, cuánto se saca. ¿Hay otra pareja?',
        pista: 'Multiplica 1000 kg por w y por r, los dos como fracción.' },
      { texto: 'Guarda dos flotaciones con leyes distintas que den los mismos kilos en la espuma.',
        logrado: (v, gs) => v.caso === 'flotacion' && gs.some(g => g.caso === 'flotacion' && g.w !== v.w && Math.abs(e3(g).sale - e3(v).sale) < 1e-9),
        bien: 'Una mejor recuperación compensa una mena más pobre.',
        pista: 'Si bajas w, sube r. Prueba con 2 % y 2,5 %.' },
      { texto: 'En la electrólisis, pausa cuando se haya depositado la mitad del cobre.',
        logrado: v => v.caso === 'refino' && Math.abs(v.t - 0.5) < 1e-9,
        bien: 'El cátodo ganó lo mismo que perdió el ánodo: el cobre solo cambió de plancha.',
        pista: 'Lleva el avance a la mitad y compara el grosor de las planchas.' },
      { texto: 'En el alto horno, pausa cuando los dos átomos de hierro ya estén abajo.',
        logrado: v => v.caso === 'horno' && e3(v).fe === 2,
        bien: 'Cada CO se llevó un oxígeno del óxido: por eso hacen falta tres.',
        pista: 'Mira el final del avance, cuando el CO₂ sale por arriba.' },
    ],
  };

  return {
    unidad: 'quimica.recursos-naturales',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/elementos.js', '/nucleo/kit/piezas/recta.js', '/nucleo/kit/piezas/quim-particulas.js', '/nucleo/kit/piezas/quim-composicion.js', '/nucleo/kit/piezas/quim-recursos.js', '/nucleo/recursos3d.js', '/nucleo/kit/piezas/quim-recursos-3d.js', '/plantillas/recursos-naturales-practica/motor.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/recursos-naturales.js'],
    letras: { T: 'temperatura de un plato, en grados Celsius', m: 'masa, en kilogramos', w: 'ley: parte de la mena que es metal', r: 'recuperación: parte de ese metal que se saca', t: 'tiempo, en segundos', e: 'electrón' },
    historia: {
      texto: 'Cuando creció el número de autos, la gasolina que el petróleo traía ya no alcanzaba. Había que decidir si bastaba separarla o si convenía transformar las moléculas más grandes. En 1937, la refinería de Marcus Hook, en Estados Unidos, abrió una unidad a gran escala con el proceso de Eugène Houdry, que rompía esas moléculas con un catalizador.',
      pregunta: '¿Alcanzaría la gasolina si solo se separara del crudo?',
      fuente: { titulo: 'Science History Institute, Eugene Houdry', url: 'https://www.sciencehistory.org/education/scientific-biographies/eugene-houdry/' },
    },
    // Laboratorio (docs/teoria.md §4b), sin preguntas. La torre con dos platos (un tramo, no un punto); la mena como
    // dos barras con los bordes arrastrables y rangos más amplios; y la combustión con el oxígeno libre, donde aparece
    // el hollín que la idea 3 no deja ver. Títulos y lecturas dicen las entradas, para que el caso guardado se lea solo.
    glosario: [
      { termino: 'petróleo', formas: ['petróleo', 'petróleo crudo', 'crudo'], simple: 'Un líquido oscuro del subsuelo del que salen los combustibles.', def: 'Mezcla líquida de muchos hidrocarburos, formada bajo tierra en millones de años a partir de restos de seres vivos.', ejemplos: ['El crudo que entra a una refinería.', 'Trae cadenas de pocos y de muchos carbonos.', 'De él salen la gasolina y el diésel.'], ver: ['destilación fraccionada'] },
      { termino: 'destilación fraccionada', formas: ['destilación fraccionada', 'destilación'], simple: 'Separar un líquido mezclado según lo que hierve primero.', def: 'Separación de una mezcla de líquidos en una torre, según el intervalo de temperatura en que hierve cada parte.', ejemplos: ['La gasolina se recoge entre 30 y 200 °C.', 'El diésel, entre 250 y 350 °C.', 'El residuo queda en el fondo de la torre.'], ver: ['petróleo', 'refinación'] },
      { termino: 'volátil', formas: ['volátil', 'volátiles', 'volatilidad'], simple: 'Que se evapora con facilidad.', def: 'Que pasa a vapor con facilidad, a menor temperatura que otras sustancias.', ejemplos: ['La gasolina, cuyo olor llega lejos.', 'El alcohol, que se seca pronto en la piel.', 'El aceite de motor es poco volátil.'], ver: ['destilación fraccionada'] },
      { termino: 'refinación', def: 'Operaciones que separan o limpian un material: sacan combustibles del petróleo o quitan las impurezas de un metal.', ejemplos: ['Destilar el crudo.', 'Romper el residuo con calor.', 'Limpiar el cobre con electricidad.'], ver: ['craqueo', 'destilación fraccionada'] },
      { termino: 'craqueo', formas: ['craqueo', 'craquear', 'craquea', 'craquean'], simple: 'Romper moléculas grandes para tener otras más chicas.', def: 'Ruptura de moléculas grandes del petróleo en otras más chicas, con calor o catalizador, para obtener más gasolina.', ejemplos: ['C₁₀H₂₂ → C₈H₁₈ + C₂H₄.', 'C₁₆H₃₄ → C₈H₁₈ + C₈H₁₆.', 'Una unidad que convierte residuo en nafta.'], ver: ['refinación'] },
      { termino: 'octanaje', formas: ['octanaje', 'octanos'], simple: 'El número del grifo: cuánto resiste la gasolina sin encenderse sola.', def: 'Número que mide cuánto resiste una gasolina a la detonación, comparada con isooctano (100) y heptano (0).', ejemplos: ['91: detona como 91 % de isooctano y 9 % de heptano.', '100: detona como el isooctano solo.', '0: detona como el heptano solo.'], ver: ['isooctano', 'detonación'] },
      { termino: 'isooctano', simple: 'El hidrocarburo que vale 100 en el octanaje.', def: '2,2,4-trimetilpentano, C₈H₁₈: hidrocarburo ramificado que resiste la detonación; vale 100 en la escala de octanaje.', ejemplos: ['El círculo lleno de la mezcla patrón.', 'Un C₈H₁₈ con ramas.', 'El 96 % de la mezcla patrón de una gasolina de 96.'], ver: ['octanaje'] },
      { termino: 'detonación', formas: ['detonación', 'detonaciones', 'detona', 'detonan'], simple: 'La gasolina se enciende sola antes de tiempo.', def: 'Encendido espontáneo de la mezcla en el motor antes de que llegue la llama; golpea el pistón.', ejemplos: ['El cascabeleo de un motor.', 'Una gasolina de 85 en un motor que pide 95.', 'El heptano, que detona con facilidad.'], ver: ['octanaje'] },
      { termino: 'combustión', def: 'Reacción rápida de una sustancia con oxígeno que libera calor y, casi siempre, luz.', ejemplos: ['CH₄ + 2 O₂ → CO₂ + 2 H₂O.', 'La llama de una hornilla.', 'El carbón de una parrilla.'], ver: ['combustión completa', 'combustión incompleta'] },
      { termino: 'combustión completa', simple: 'Arde con oxígeno suficiente.', def: 'La que tiene oxígeno suficiente: todo el carbono termina en CO₂ y el hidrógeno en agua.', ejemplos: ['2 CH₄ con 4 O₂: salen 2 CO₂ y 4 H₂O.', 'C + O₂ → CO₂.', 'La zona azul de una hornilla.'], ver: ['combustión incompleta'] },
      { termino: 'combustión incompleta', simple: 'Arde con poco oxígeno.', def: 'La que tiene poco oxígeno: parte del carbono queda como CO, un gas tóxico, o como hollín.', ejemplos: ['2 CH₄ con 3 O₂: salen 2 CO y 4 H₂O.', '2 C + O₂ → 2 CO.', 'La punta amarilla de una vela.'], ver: ['hollín', 'combustión completa'] },
      { termino: 'hollín', simple: 'El polvo negro que deja una llama.', def: 'Polvo negro de carbono sin quemar que deja una combustión con muy poco oxígeno.', ejemplos: ['La mancha en una cuchara puesta sobre una vela.', 'El tizne del fondo de una olla.', 'El humo negro de un motor.'], ver: ['combustión incompleta'] },
      { termino: 'gas natural', simple: 'El gas de tubería de algunas cocinas.', def: 'Mezcla de gases del subsuelo, sobre todo metano, CH₄, que se usa como combustible.', ejemplos: ['El gas de una hornilla con tubería.', 'El CH₄ de los balances de esta unidad.', 'El gas de algunos buses.'], ver: ['combustión'] },
      { termino: 'mena', formas: ['mena', 'menas'], simple: 'La roca de la que conviene sacar un metal.', def: 'Roca de la que conviene sacar un metal porque lo trae en cantidad suficiente.', ejemplos: ['Una roca con granos de calcopirita, CuFeS₂.', 'Una roca con hematita, Fe₂O₃.', '1000 kg de roca con 10 kg de cobre.'], ver: ['ley del mineral'] },
      { termino: 'ley del mineral', formas: ['ley del mineral', 'ley de la mena'], simple: 'Qué parte de la roca es metal.', def: 'Porcentaje de metal que trae la mena: cuántos kilos de metal hay en cada 100 kg de roca.', ejemplos: ['Ley 2 %: 1000 kg de mena traen 20 kg de cobre.', 'Ley 0,5 %: 1000 kg traen 5 kg.', '3 kg de zinc en 100 kg de roca: ley 3 %.'], ver: ['mena', 'recuperación'] },
      { termino: 'flotación', simple: 'Juntar el mineral con burbujas.', def: 'Forma de concentrar un mineral: sus granos suben pegados a burbujas de aire y la roca se hunde.', ejemplos: ['La espuma con calcopirita.', 'La espuma con galena, PbS.', 'De 1 % de cobre en la roca a más de 20 % en el concentrado.'], ver: ['mena', 'relave'] },
      { termino: 'relave', formas: ['relave', 'relaves'], def: 'Lo que queda de la mena después de concentrarla: roca molida, agua y el metal que no se recuperó.', ejemplos: ['El lodo que sale de la flotación.', 'De 60 kg de metal se sacan 51: 9 van al relave.', 'La roca que se hundió en el tanque.'], ver: ['flotación', 'recuperación'] },
      { termino: 'alto horno', def: 'Horno muy alto donde el CO que sale del coque le quita el oxígeno al óxido de hierro.', ejemplos: ['Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂.', 'Entran mena y coque por arriba.', 'Sale hierro líquido por abajo.'], ver: ['coque'] },
      { termino: 'coque', def: 'Carbón casi puro que se usa en el alto horno para producir el CO.', ejemplos: ['Los trozos que se cargan en el alto horno.', 'El C de 2 C + O₂ → 2 CO.', 'Carbón mineral calentado sin aire.'], ver: ['alto horno'] },
      { termino: 'recuperación', simple: 'Qué parte del metal se logra sacar.', def: 'Porcentaje del metal de la mena que el proceso logra sacar; el resto se pierde en los relaves.', ejemplos: ['De 20 kg con 90 %: salen 18 kg.', 'De 10 kg salen 9: 90 %.', 'Si se pierde la mitad: 50 %.'], ver: ['ley del mineral'] },
    ],
    laboratorio: [
      mesaPlantas3d,
      {
        id: 'dos-platos', titulo: 'Dos platos de la torre', pieza: 'recta',
        // Animación: el plato 2 recorre la torre solo (0 a 400 °C y vuelve); el tramo y lo que recoge cambian con él.
        consigna: 'El punto 2 recorre la recta solo. Los dos puntos son platos de la torre: entre ellos se recoge lo que hierve. Muévelos y prueba.',
        controles: [
          { id: 'a', etiqueta: 'plato 1', color: 'c-h', min: 0, max: 400, paso: 25, inicio: 150, unidad: '°C', decimales: 0 },
          { id: 'b', etiqueta: 'plato 2', color: 'c-h', min: 0, max: 400, paso: 25, inicio: 250, unidad: '°C', decimales: 0, auto: { velocidad: 40, modo: 'rebota' } },
        ],
        dibujo: v => dosPlatos(v),
        lectura: v => [`${f(Math.min(v.a, v.b), 0)} a ${f(Math.max(v.a, v.b), 0)} °C: ${recoge(v).join(', ') || 'nada'}`],
        arrastres: [
          { id: 'plato-1', etiqueta: 'primer plato', color: 'c-h', donde: v => ({ x: GR().x(v.a), y: GR().filaY(0) }), mover: pt => ({ a: tDeX(pt.x) }) },
          { id: 'plato-2', etiqueta: 'segundo plato', color: 'c-h', donde: v => ({ x: GR().x(v.b), y: GR().filaY(0) }), mover: pt => ({ b: tDeX(pt.x) }) },
        ],
        invitaciones: [
          { texto: 'Ajusta un tramo que recoja solo gasolina.',
            logrado: v => { const r = recoge(v); return r.length === 1 && r[0] === 'gasolina'; },
            bien: 'Una sola fracción, pero sigue siendo mezcla: hierve en un intervalo.' },
          { texto: 'Pon los dos platos en la misma temperatura y recoge dos fracciones.',
            logrado: v => v.a === v.b && recoge(v).length >= 2,
            bien: 'A esa temperatura se recogen las dos: sus intervalos se traslapan.' },
          { texto: 'Recoge todas las fracciones de la torre a la vez.',
            logrado: v => recoge(v).length === FRAC.length,
            bien: 'Un tramo tan ancho recoge todo el crudo: no separa nada.' },
          { texto: 'Guarda dos tramos del mismo ancho que recojan distinto número de fracciones.',
            logrado: (v, guardados) => guardados.some(g => Math.abs(g.a - g.b) === Math.abs(v.a - v.b) && recoge(g).length !== recoge(v).length),
            bien: 'El ancho no basta: importa en qué parte de la torre cae.' },
        ],
      },
      {
        id: 'mena-barras', titulo: 'La mena en dos barras', pieza: 'quim-composicion',
        consigna: 'Arrastra el borde de arriba para cambiar la ley y el de abajo para la recuperación. Mira cuántos kilos de metal salen.',
        controles: [
          { id: 'met', etiqueta: 'Metal', opciones: Object.keys(METAL).map(k => ({ valor: k, texto: METAL[k].nombre })) },
          { id: 'ley', etiqueta: 'w', color: 'c-o', min: 0.5, max: 20, paso: 0.5, inicio: 2, unidad: '%', decimales: 1 },
          { id: 'rec', etiqueta: 'r', color: 'c-f', min: 40, max: 100, paso: 5, inicio: 90, unidad: '%', decimales: 0 },
        ],
        dibujo: v => ({ datos: menaBarras(v), estado: {} }),
        lectura: v => [w, ` = ${f(v.ley, 1)} % · `, r, ` = ${f(v.rec, 0)} % → ${f(kgSale(v), 1)} kg de ${METAL[v.met].nombre}`],
        arrastres: arrastresMena(),
        invitaciones: [
          { texto: 'Con 90 % de recuperación, busca la menor ley del mineral que dé 10 kg o más.',
            logrado: v => v.rec === 90 && kgSale(v) >= 10 && kgSale(Object.assign({}, v, { ley: v.ley - 0.5 })) < 10,
            bien: 'Ya alcanza, y aun así casi toda la tonelada se queda como roca.' },
          { texto: 'Saca exactamente 50 kg de metal de la tonelada de mena.',
            logrado: v => Math.abs(kgSale(v) - 50) < 1e-9,
            bien: '¿Encontraste otra pareja de ley y recuperación que también dé 50 kg?' },
          { texto: 'Haz que se pierda más metal del que se recupera.',
            logrado: v => 10 * v.ley - kgSale(v) > kgSale(v),
            bien: 'Bajo 50 % de recuperación, el relave se lleva más que la planta.' },
          { texto: 'Guarda dos menas con leyes distintas que den los mismos kilos de metal.',
            logrado: (v, guardados) => guardados.some(g => g.ley !== v.ley && Math.abs(kgSale(g) - kgSale(v)) < 1e-9),
            bien: 'Una mejor recuperación compensa una ley más pobre.' },
        ],
      },
      {
        id: 'oxigeno-libre', titulo: 'Oxígeno a gusto', pieza: 'quim-particulas',
        consigna: 'Dos moléculas de combustible y el oxígeno que quieras. Baja el oxígeno hasta que aparezca hollín y súbelo hasta que sobre.',
        controles: [
          { id: 'k', etiqueta: 'Combustible', opciones: Object.keys(COMB).map(k => ({ valor: k, texto: COMB[k].texto })) },
          { id: 'o', etiqueta: 'O₂ por molécula', color: 'c-h', min: 0.5, max: 3, paso: 0.5, inicio: 2, decimales: 1 },
        ],
        dibujo: v => combustion(v.k, v.o),
        lectura: v => leerPocos(v.k, v.o),
        invitaciones: [
          { texto: 'Baja el oxígeno hasta que aparezca hollín.',
            logrado: v => quemar(v.k, 2, v.o).hollin > 0,
            bien: 'Sin O₂ para todos, parte del carbono queda solo: hollín.' },
          { texto: 'Consigue una combustión incompleta que deje CO y nada de hollín.',
            logrado: v => { const p = quemar(v.k, 2, v.o); return p.co > 0 && p.hollin === 0; },
            bien: 'A cada carbono le alcanzó un solo oxígeno: por eso sale CO.' },
          { texto: 'Con carbón, busca el oxígeno justo: todo a CO₂ y que no sobre O₂.',
            logrado: v => { const p = quemar(v.k, 2, v.o); return v.k === 'carbon' && p.co === 0 && p.hollin === 0 && p.sobraO2 === 0; },
            bien: 'El carbón pide menos O₂ que el metano: no tiene H que quemar.' },
          { texto: 'Guarda metano y carbón con el mismo oxígeno: solo uno suelta CO.',
            logrado: (v, guardados) => { const sucio = x => { const p = quemar(x.k, 2, x.o); return p.co + p.hollin > 0; };
              return guardados.some(g => g.k !== v.k && g.o === v.o && sucio(g) !== sucio(v)); },
            bien: 'El metano gasta parte del O₂ en agua y le falta para su carbono.' },
        ],
      },
    ],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'plantas-3d': ['mena-ley-metal', 'destilar-separa'],
      'dos-platos': ['destilar-separa'],
      'mena-barras': ['mena-ley-metal'],
      'oxigeno-libre': ['combustion'],
    },
    ideas: [destilar, octanaje, combustionIdea, mena],
  };
});
