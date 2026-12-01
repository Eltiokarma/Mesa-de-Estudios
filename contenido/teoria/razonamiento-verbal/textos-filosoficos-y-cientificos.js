/*
 * Teoría de «Textos filosóficos y científicos» (razonamiento-verbal.textos-filosoficos-y-cientificos). Molde:
 * docs/teoria.md. Contenido: matriz de verbal (unidad 17), historia (Descartes, 1637; Philosophical Transactions,
 * 1665) y códigos RV47, RV52, RV53 y RV56. Textos propios (regla 5).
 * Ruta A · Argumentar: se marca cada parte y se ve qué función cumple y qué justifica de verdad.
 *
 * Ficha de tarea:
 *   Promesa: reconocer la función de cada parte (dato, método, explicación, límite; pregunta, término, tesis, objeción).
 *   Persona y condiciones: postulante de 3.º a 5.º, celular, sin audio; textos filosóficos y científicos (UNI 20).
 *   Resultado observable: distingue observación de explicación y dice qué evidencia faltaría para sostener la tesis.
 *   Orden de atención: 1.º la parte marcada · 2.º su función (sello) · 3.º qué sostiene y qué no · acción: marcar otra.
 *   Estados: dato · hipótesis · conclusión que excede el estudio; pregunta · definición · tesis · objeción.
 *   Duda que resuelve: ¿si dos cosas suben juntas, una causa la otra?
 *
 * Colores (regla 4): el dato o la razón i (turquesa, continuo), la conclusión o la tesis o (naranja, discontinuo), la
 * pregunta, el término o el límite d (verde, punteado), lo que excede o la objeción h (rojo).
 * Códigos: RV47 (junto no es causa), RV52 (hipótesis como hecho), RV53 (objeción como tesis), RV56 (ejemplo por
 * definición) y RV67 (procedimiento al que le falta un dato, 1 dic 2026, ficha BV17).
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  // Gesto directo (docs/teoria.md §4b): un marcador que se arrastra por la lista y se suelta en una oración; la manija
  // va sobre su número (rv-texto.ancla) y salta a la más cercana al dedo (rv-texto.cercana). Mueve el control «Marca»
  // (el número de la oración), que conserva sus botones como alternativa.
  const RV = () => Kit.piezas['rv-texto'];
  // Solo el rótulo (antes de «:») va de color: el resto se parte por palabras y cabe en la miniatura de un caso guardado.
  const rotulo = (fn, t) => { const k = t.indexOf(': '); return k > 0 ? [fn(t.slice(0, k)), t.slice(k)] : corto(fn, t); };
  const marcaOracion = datos => ({
    id: 'frase', etiqueta: 'marcador de la oración', color: 'c-o',
    donde: val => RV().ancla(datos, `o${val.k}`),
    mover: pt => ({ k: +RV().cercana(datos, pt, datos.secciones[0].fragmentos.map(f => f.id)).slice(1) }),
  });
  const corto = (fn, t) => {
    // El trozo de color no se parte: con 14 letras o menos cabe en la miniatura de un caso guardado del laboratorio.
    if (t.length <= 14) return fn(t);
    const k = [t.indexOf(': '), t.indexOf(', ')].filter(i => i > 0).sort((a, b) => a - b)[0];
    if (k && k <= 14) return [fn(t.slice(0, k)), t.slice(k)];
    const ps = t.split(' '); let n = 1;
    while (n < ps.length && ps.slice(0, n + 1).join(' ').length <= 14) n++;
    return [fn(ps.slice(0, n).join(' ')), ' ' + ps.slice(n).join(' ')];
  };
  const dato = t => ({ v: 'c-i', t }), concl = t => ({ v: 'c-o', t }), marco = t => ({ v: 'c-d', t }), excede = t => ({ v: 'c-h', t });
  const opciones = (c, malas) => [{ id: 'c', texto: c, correcta: true }, ...malas.map(([texto, error, siFuera], k) => ({ id: `e${k}`, texto, error, siFuera }))];
  const voltear = (arr, s) => (s % 2 ? arr.slice().reverse() : arr.slice());
  // Azar con semilla (el mismo de aritmetica/razones-y-proporciones.js): «Así se resuelve» elige con azar(s + 900).
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    return r;
  }
  // Se descarta la primera salida de azar: con semillas vecinas varía poco y repetiría casi siempre el mismo ítem.
  const elegir = (xs, s) => { const r = azar(s + 900); r(); return xs[Math.floor(r() * xs.length)]; };
  const minus = t => t.charAt(0).toLowerCase() + t.slice(1);
  const lista = (titulo, ors) => ({ esquinaLibre: true, secciones: [{ id: 'o', titulo, modo: 'lista', fragmentos: ors.map((t, k) => ({ id: `o${k + 1}`, t })) }] });

  // ---------- Idea 1: dato, método, explicación y límite ----------
  // Cambia: la parte marcada. Permanece: el texto del estudio de los huertos. Progresa: de lo observado a lo explicado
  // y al límite. Se reserva: una correlación tomada por causa (predicción). Debe verse: que la explicación es una
  // hipótesis y que el texto declara su límite.
  const EST = ['En diez colegios con huerto, los alumnos comían más verduras.', 'Se comparó con diez colegios sin huerto, de la misma zona.', 'Una explicación posible: cultivar despierta interés por probar lo cosechado.', 'El estudio no siguió a los alumnos fuera del colegio.'];
  const PARTE = { 1: ['Dato: lo que se observó', 'i'], 2: ['Método: cómo se comparó', 'd'], 3: ['Explicación propuesta: es una hipótesis', 'o'], 4: ['Límite: lo que el estudio no cubre', 'd'] };
  const cientifico = {
    id: 'texto-cientifico',
    titulo: 'Dato, método, explicación y límite',
    temas: ['Rasgos del texto científico'],
    pieza: 'rv-texto',
    // Lee (fase 2): las cuatro piezas de un informe; no dice nada de «van juntos» contra «causa» (eso es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Un informe por dentro', texto: 'Imagina que unos profesores de Puno estudian si sus alumnos llegan más cansados en invierno. Su informe contará qué observaron, cómo lo midieron, qué creen que lo explica y qué no alcanzaron a revisar.' },
        { titulo: 'Cuatro piezas', texto: ['Lo observado es el ', dato('dato'), '. Cómo se obtuvo es el ', marco('método'), '. Lo que se propone para explicarlo es una ', concl('hipótesis'), '. Y lo que el estudio no cubrió es su ', marco('límite'), '.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Pasa el círculo naranja por cada oración del informe de los huertos. Antes de leer el sello, adivina qué pieza es y fíjate en qué palabra te dio la pista.' },
      ],
    },
    juega: {
      consigna: 'Arrastra el círculo naranja por el informe y mira qué función cumple cada oración: dato, método, explicación o límite.',
      voz: 'Lo observado y lo que se propone para explicarlo no pesan igual.',
      controles: [{ id: 'k', etiqueta: 'Marca', opciones: [1, 2, 3, 4].map(k => ({ valor: k, texto: `${k}` })) }],
      dibujo: val => ({ datos: lista('Informe', EST), estado: { marcas: { [`o${val.k}`]: PARTE[val.k][1] }, sellos: { o: { t: PARTE[val.k][0].split(':')[0], c: PARTE[val.k][1] } } } }),
      lectura: val => [rotulo(PARTE[val.k][1] === 'o' ? concl : PARTE[val.k][1] === 'd' ? marco : dato, PARTE[val.k][0])],
      minimo: 3,
      arrastres: [marcaOracion(lista('Informe', EST))],
    },
    predice: {
      pregunta: 'Según este informe sobre leer y las notas, ¿qué conclusión está respaldada?',
      voz: 'Distingue «van juntos» (una correlación) de «uno causa el otro».',
      opciones: opciones('Leer más y tener mejores notas aparecen juntos', [
        ['Leer más causa mejores notas', 'RV47', 'Aparecen juntos, pero el informe no prueba que uno cause el otro.'],
        ['Está comprobado que leer sube las notas', 'RV52', 'El informe solo lo propone como posible explicación.'],
        ['Leer no tiene relación con las notas', 'RV34', 'El informe sí encontró que van juntos.'],
      ]),
      dibujo: { datos: lista('Informe', ['Los alumnos que leen más tienen, en promedio, mejores notas.', 'Quizá leer amplía el vocabulario.', 'También podría ser que los alumnos con buenas notas lean más.']), estado: {} },
      revelar: { datos: lista('Informe', ['Los alumnos que leen más tienen, en promedio, mejores notas.', 'Quizá leer amplía el vocabulario.', 'También podría ser que los alumnos con buenas notas lean más.']), estado: { marcas: { o1: 'i', o2: 'o', o3: 'd' }, sellos: { o: { t: 'Van juntos', c: 'i' } } } },
      coincide: 'Coincide: el dato es que van juntos; la causa queda abierta, y el propio informe lo dice.',
    },
    mira: {
      datos: lista('Informe', EST),
      pasos: [
        { estado: { marcas: { o1: 'i' } }, texto: 'El dato: en los colegios con huerto se comían más verduras.', ecuacion: [dato('dato observado')] },
        { estado: { marcas: { o1: 'i', o2: 'd' }, nuevo: ['o2'] }, texto: 'El método: se comparó con colegios parecidos sin huerto.', ecuacion: [marco('comparación')] },
        { estado: { marcas: { o1: 'i', o2: 'd', o3: 'o' }, nuevo: ['o3'] }, texto: '«Una explicación posible»: es una hipótesis, no un hecho comprobado.', ecuacion: [concl('hipótesis'), ' ≠ hecho'] },
        { estado: { marcas: { o1: 'i', o2: 'd', o3: 'o', o4: 'd' }, nuevo: ['o4'] }, texto: 'El límite: no se sabe qué comen fuera del colegio.', ecuacion: [marco('límite'), ' → no generalizar'] },
      ],
    },
    regla: {
      texto: 'Un texto científico separa datos, método, explicación y límites. La explicación propuesta es una hipótesis; que dos cosas aparezcan juntas no prueba que una cause la otra.',
      ecuacion: [dato('datos'), ' + ', marco('método'), ' → ', { llave: [concl('hipótesis')], nota: 'aún no probada', color: 'c-o' }, ' (con ', marco('límites'), ')'],
      condicion: 'la conclusión no va más allá de lo que el método observó; palabras como «quizá» o «posible» marcan hipótesis.',
    },
    ahoraTu: {
      generar(s) {
        const B = [
          { o: ['En los meses con más helados vendidos hubo más ahogados en la playa.'], ok: 'Ambos suben en verano: no se prueba que uno cause el otro', m: [['Comer helado causa ahogamientos', 'RV47', 'Aparecen juntos; el calor puede explicar los dos.'], ['Está comprobado que el helado es peligroso', 'RV52', 'El texto no prueba nada sobre el helado.'], ['No hay ninguna relación', 'RV34', 'Sí aparecen juntos: eso es lo que se observó.']] },
          // Errores reales (1 dic, mesa er-rehacer): RV67 · BV17 (Maturano, Mazzitelli y Macías, 2006). Reemplaza a «Se
          // contaron los peces cada mes» (RV7, hipótesis): el método da por medido un dato que el informe no obtiene.
          { o: ['Se midió la temperatura del lago cada mes durante un año.', 'Quizá el calentamiento explique que haya menos peces.'], ok: 'Que el calentamiento reduzca los peces es una hipótesis', m: [['Está probado que el calor mató a los peces', 'RV52', '«Quizá» marca una hipótesis.'], ['Se midieron la temperatura del lago y sus peces', 'RV67', 'Es cierto que se midió la temperatura cada mes, pero el informe no dice cómo se contaron los peces: falta ese dato para saber que hay menos.'], ['El lago se enfrió', 'RV7', 'El texto no lo dice.']] },
          { o: ['En el estudio participaron cuarenta alumnos de Juliaca.', 'Los que durmieron ocho horas rindieron mejor en la prueba.'], ok: 'El resultado vale para esos cuarenta alumnos', m: [['Vale para todos los estudiantes del mundo', 'RV7', 'El estudio declara su grupo: cuarenta alumnos de Juliaca.'], ['Dormir ocho horas garantiza aprobar', 'RV52', 'Rindieron mejor; no se dice que todos aprobaran.'], ['Dormir no influye en el rendimiento', 'RV34', 'El estudio encontró lo contrario.']] },
          { o: ['Las plantas regadas con agua de lluvia crecieron más que las regadas con agua de pozo.', 'Todas estaban en la misma huerta.'], ok: 'Con ese método, el agua de lluvia dio más crecimiento', m: [['El agua de pozo es venenosa', 'RV7', 'El texto no dice nada de veneno.'], ['Está comprobado para todas las plantas', 'RV7', 'Solo se probó en esa huerta.'], ['No hubo diferencia', 'RV34', 'Sí la hubo.']] },
          { o: ['Los pueblos con más antenas de celular tienen más casos de gripe.', 'Los pueblos con más antenas también tienen más habitantes.'], ok: 'Puede que la población explique ambos datos', m: [['Las antenas causan gripe', 'RV47', 'El texto mismo da otra explicación: hay más gente.'], ['Está probado que las antenas enferman', 'RV52', 'Nada se probó sobre las antenas.'], ['La gripe no tiene relación con nada', 'RV34', 'Los datos sí muestran una relación.']] },
        ];
        const b = B[s % B.length];
        return {
          pregunta: '¿Qué conclusión respalda de verdad el texto?',
          dibujo: { datos: lista('Informe', b.o), estado: {} },
          opciones: opciones(b.ok, voltear(b.m, s)),
          solucion: { texto: 'Se separa lo observado de lo que se propone para explicarlo.', ecuacion: [dato('dato'), ' ≠ ', concl('causa probada')] },
        };
      },
    },
  };
  // Así se resuelve (fase 2): informes propios; cada uno trae qué es cada oración (datos), cómo se razona (aplica)
  // y las marcas del paso «Lo aplico». La opción tentadora es la primera de m.
  const RES_CIEN = [
    { tema: 'del celular y el sueño', lleva: 'van juntos', o: ['En una encuesta a 60 alumnos de Juliaca, los que usaban más el celular de noche dormían menos.', 'No se registró a qué hora se acostaban.'],
      ok: 'Usar más el celular de noche y dormir menos aparecen juntos',
      datos: [dato('La 1'), ' es lo observado en una encuesta; ', marco('la 2'), ' es un límite: no se registró la hora de acostarse.'],
      aplica: 'La encuesta solo vio que las dos cosas van juntas. No probó qué causa qué, y deja fuera la hora de acostarse.',
      marcas: { o1: 'i', o2: 'd' }, sello: { t: 'Van juntos', c: 'i' },
      m: [['El celular causa que duerman menos', 'RV47', 'Van juntos, pero una encuesta no prueba qué causa qué.'], ['Está comprobado que el celular quita el sueño', 'RV52', 'Nada se comprobó; solo se observó.'], ['El celular no tiene relación con el sueño', 'RV34', 'La encuesta sí encontró que van juntos.']] },
    { tema: 'de la quinua y el granizo', lleva: 'vale en esa prueba', o: ['En la parcela con malla, el granizo dañó menos plantas de quinua que en la parcela sin malla.', 'Solo se probó en una campaña, en una comunidad de Puno.'],
      ok: 'En esa prueba, con malla hubo menos plantas dañadas',
      datos: [dato('La 1'), ' es un dato que compara una parcela con malla y otra sin malla; ', marco('la 2'), ' es el límite.'],
      aplica: 'La comparación respalda lo que pasó en esa prueba. El límite, una campaña y una comunidad, impide extenderlo a todo el país.',
      marcas: { o1: 'i', o2: 'd' }, sello: { t: 'En esa prueba', c: 'i' },
      m: [['La malla protege la quinua en todo el Perú', 'RV7', 'Solo se probó en una comunidad y en una campaña.'], ['El granizo no daña la quinua', 'RV34', 'Sí la dañó, aunque menos con malla.'], ['Está probado que la malla duplica la cosecha', 'RV52', 'El informe no midió la cosecha.']] },
    { tema: 'de las truchas de un río', lleva: 'hipótesis', o: ['Este año se contaron menos truchas que el año anterior en un tramo del río.', 'Una explicación posible es que el agua bajó más turbia.'],
      ok: 'Que el agua turbia explique la baja es una hipótesis',
      datos: [dato('La 1'), ' es lo que se contó; ', concl('la 2'), ' propone una causa con «una explicación posible».'],
      aplica: 'La baja de truchas se observó; su causa solo se propone. Lo respaldado es que el agua turbia queda como hipótesis.',
      marcas: { o1: 'i', o2: 'o' }, sello: { t: 'Hipótesis', c: 'o' },
      m: [['Está comprobado que el agua turbia mató a las truchas', 'RV52', '«Una explicación posible» marca una hipótesis, no un hecho.'], ['Se midió la turbidez cada día', 'RV7', 'El informe no dice que se midiera.'], ['Hubo más truchas que el año anterior', 'RV34', 'Se contaron menos.']] },
    { tema: 'del desayuno y la atención', lleva: 'van juntos', o: ['Los alumnos que desayunan en casa atienden más en la primera hora.', 'También son los que viven más cerca del colegio y duermen más.'],
      ok: 'Desayunar y atender más van juntos; la causa no está clara',
      datos: [dato('La 1'), ' es lo observado; ', marco('la 2'), ' muestra otras diferencias entre esos mismos alumnos.'],
      aplica: 'Desayunar y atender van juntos, pero dormir más o vivir cerca también podrían explicarlo. La causa queda abierta.',
      marcas: { o1: 'i', o2: 'd' }, sello: { t: 'Van juntos', c: 'i' },
      m: [['Desayunar causa que atiendan más', 'RV47', 'El informe da otras diferencias: viven cerca y duermen más.'], ['Está probado que el desayuno mejora la atención', 'RV52', 'Nada se probó; solo se observó.'], ['Desayunar no tiene relación con atender', 'RV34', 'Sí aparecen juntos.']] },
  ];
  cientifico.resuelve = {
    pieza: 'rv-texto',
    generar(s) {
      const b = elegir(RES_CIEN, s), [trampa, , porque] = b.m[0];
      return {
        enunciado: `Este informe trata ${b.tema}. ¿Qué conclusión respalda de verdad?`,
        dibujo: { datos: lista('Informe', b.o), estado: {} },
        pasos: [
          { tipo: 'pide', texto: 'Piden la conclusión que el informe respalda, sin ir más allá de lo que observó.' },
          { tipo: 'datos', texto: b.datos },
          { tipo: 'regla', texto: ['Separo lo que se observó de lo que se propone. Si dos cosas solo aparecen juntas, eso no prueba que una cause la otra.'] },
          { tipo: 'aplica', texto: b.aplica, ecuacion: [dato('lo observado'), ' → ', concl(b.lleva)],
            dibujo: { datos: lista('Informe', b.o), estado: { marcas: b.marcas, sellos: { o: b.sello }, nuevo: Object.keys(b.marcas).concat('o') } } },
          { tipo: 'sentido', texto: [`Descarto «${trampa}»: ${minus(porque)}`] },
        ],
        respuesta: [dato(b.ok)],
      };
    },
  };

  // ---------- Idea 2: pregunta, término, tesis y objeción ----------
  // Cambia: la parte marcada. Permanece: el texto sobre la amistad. Progresa: la pregunta, el término definido, la
  // tesis, la objeción y la respuesta. Se reserva: qué entiende el autor por un término (predicción).
  // Debe verse: la definición estipulada y la objeción que el autor responde.
  const FIL = ['¿Qué hace que alguien sea un amigo verdadero?', 'Llamaremos «amigo» a quien busca nuestro bien, no solo pasar el rato.', 'Por eso, un amigo puede decirnos lo que no queremos oír.', 'Se dirá que un amigo debe hacernos sentir bien.', 'Pero sentirse bien un momento no es lo mismo que estar bien.'];
  const PFIL = { 1: ['Pregunta: lo que se investiga', 'd'], 2: ['Término definido por el autor', 'd'], 3: ['Tesis: lo que sostiene', 'o'], 4: ['Objeción: lo que otros dirían', 'h'], 5: ['Respuesta a la objeción', 'i'] };
  const filosofico = {
    id: 'texto-filosofico',
    titulo: 'Pregunta, término, tesis y objeción',
    temas: ['Rasgos del texto filosófico'],
    pieza: 'rv-texto',
    // Lee (fase 2): pregunta, tesis y objeción; no dice cómo reconoce el autor su definición (eso es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Preguntas grandes', texto: '¿Qué es ser justo? ¿Vale más la verdad o la amistad? Un texto filosófico parte de preguntas así, que no se responden midiendo en un laboratorio, sino razonando con cuidado.' },
        { titulo: 'Tesis y objeción', texto: ['La ', concl('tesis'), ' es lo que el autor defiende. Una ', excede('objeción'), ' es lo que alguien podría decir en contra. Un buen texto filosófico no esconde las objeciones: las presenta y les responde.'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego hay un texto sobre la amistad con cinco oraciones. Pasa el círculo naranja por cada una y lee su sello. Fíjate con qué palabras empieza cada oración.' },
      ],
    },
    juega: {
      consigna: 'Arrastra el círculo naranja por el texto sobre la amistad: pregunta, término, tesis, objeción o respuesta.',
      voz: 'Un texto filosófico razona: no solo opina.',
      controles: [{ id: 'k', etiqueta: 'Marca', opciones: [1, 2, 3, 4, 5].map(k => ({ valor: k, texto: `${k}` })) }],
      dibujo: val => ({ datos: lista('Texto', FIL), estado: { marcas: { [`o${val.k}`]: PFIL[val.k][1] }, sellos: { o: { t: PFIL[val.k][0].split(':')[0], c: PFIL[val.k][1] } } } }),
      lectura: val => [rotulo(PFIL[val.k][1] === 'h' ? excede : PFIL[val.k][1] === 'o' ? concl : PFIL[val.k][1] === 'd' ? marco : dato, PFIL[val.k][0])],
      minimo: 3,
      arrastres: [marcaOracion(lista('Texto', FIL))],
    },
    predice: {
      pregunta: 'En este texto, ¿qué entiende el autor por «valiente»?',
      opciones: opciones('Quien actúa bien aunque tenga miedo', [
        ['Quien no siente miedo', 'RV53', 'Es la idea común que el autor discute, no la suya.'],
        ['Un bombero que entra a un incendio', 'RV56', 'Es un ejemplo posible, no lo que el autor define.'],
        ['Quien gana una pelea', 'RV7', 'El texto no habla de peleas.'],
      ]),
      dibujo: { datos: lista('Texto', ['Suele creerse que valiente es quien no siente miedo.', 'Aquí llamaremos «valiente» a quien actúa bien aunque tenga miedo.', 'Sin miedo, no habría nada que vencer.']), estado: {} },
      revelar: { datos: lista('Texto', ['Suele creerse que valiente es quien no siente miedo.', 'Aquí llamaremos «valiente» a quien actúa bien aunque tenga miedo.', 'Sin miedo, no habría nada que vencer.']), estado: { marcas: { o1: 'h', o2: 'd', o3: 'i' }, sellos: { o: { t: 'Definición: la 2', c: 'd' } } } },
      coincide: 'Coincide: «llamaremos» introduce la definición del autor; la 1 es la idea que discute.',
    },
    mira: {
      datos: lista('Texto', FIL),
      pasos: [
        { estado: { marcas: { o1: 'd' } }, texto: 'Empieza con una pregunta: qué es un amigo verdadero.', ecuacion: [marco('pregunta')] },
        { estado: { marcas: { o1: 'd', o2: 'd' }, nuevo: ['o2'] }, texto: '«Llamaremos» fija cómo usará el autor la palabra «amigo».', ecuacion: [marco('término'), ' = busca nuestro bien'] },
        { estado: { marcas: { o1: 'd', o2: 'd', o3: 'o' }, nuevo: ['o3'] }, texto: 'De esa definición saca su tesis: puede decirnos lo que no queremos oír.', ecuacion: [marco('término'), ' → ', concl('tesis')] },
        { estado: { marcas: { o2: 'd', o3: 'o', o4: 'h', o5: 'i' }, nuevo: ['o4', 'o5'] }, texto: '«Se dirá…» presenta una objeción; «pero…» la responde.', ecuacion: [excede('objeción'), ' ← ', dato('respuesta')] },
      ],
    },
    regla: {
      texto: 'Un texto filosófico plantea una pregunta, define o distingue sus términos y defiende una tesis con razones, respondiendo objeciones. Lo que entiende por un término se lee en su definición.',
      ecuacion: [marco('pregunta'), ' → ', { llave: [marco('términos')], nota: 'definidos por él', color: 'c-d' }, ' → ', concl('tesis'), ' ← ', { llave: [excede('objeción')], nota: 'lo de otros', color: 'c-h' }],
      condicion: 'se separa lo que el autor sostiene de lo que cita para discutir; un ejemplo no reemplaza la definición.',
    },
    ahoraTu: {
      generar(s) {
        const B = [
          { o: ['Muchos creen que ser libre es hacer lo que uno quiera.', 'Aquí entenderemos por libertad poder elegir lo que es bueno para uno.'], ok: 'Poder elegir lo que es bueno para uno', m: [['Hacer lo que uno quiera', 'RV53', 'Es lo que «muchos creen»; el autor propone otra cosa.'], ['Salir de la cárcel', 'RV56', 'Es un caso posible, no la definición del autor.'], ['No tener reglas', 'RV7', 'El texto no lo dice.']] },
          { o: ['¿Qué es aprender?', 'Llamaremos aprender a poder usar lo sabido en un caso nuevo.', 'Repetir de memoria, entonces, no basta.'], ok: 'Poder usar lo sabido en un caso nuevo', m: [['Repetir de memoria', 'RV53', 'El autor dice que eso no basta.'], ['Sacar buena nota en un examen', 'RV56', 'Es un caso posible, no la definición.'], ['Ir al colegio', 'RV7', 'El texto no lo dice.']] },
          { o: ['Se suele decir que justo es dar a todos lo mismo.', 'Pero aquí justo será dar a cada uno lo que necesita.'], ok: 'Dar a cada uno lo que necesita', m: [['Dar a todos lo mismo', 'RV53', 'Es lo que «se suele decir»; el autor lo cambia.'], ['Un juez que dicta sentencia', 'RV56', 'Es un ejemplo, no la definición.'], ['Que nadie tenga nada', 'RV7', 'El texto no lo dice.']] },
          { o: ['¿Qué es un buen ciudadano?', 'Entenderé por buen ciudadano a quien cuida lo que es de todos.', 'Por eso, no basta con no hacer daño.'], ok: 'Quien cuida lo que es de todos', m: [['Quien no hace daño', 'RV53', 'El autor dice que eso no basta.'], ['Quien vota en las elecciones', 'RV56', 'Es un caso posible, no su definición.'], ['Quien vive en la ciudad', 'RV7', 'El texto no lo dice.']] },
          { o: ['Algunos piensan que la felicidad es tener muchas cosas.', 'Aquí llamaremos felicidad a estar en paz con lo que uno hace.'], ok: 'Estar en paz con lo que uno hace', m: [['Tener muchas cosas', 'RV53', 'Es lo que «algunos piensan»; el autor propone otra cosa.'], ['Ganar la lotería', 'RV56', 'Es un caso, no la definición.'], ['No trabajar', 'RV7', 'El texto no lo dice.']] },
        ];
        const b = B[s % B.length];
        const termino = { 0: 'libertad', 1: 'aprender', 2: 'justo', 3: 'buen ciudadano', 4: 'felicidad' }[s % B.length];
        return {
          pregunta: `En este texto, ¿qué entiende el autor por «${termino}»?`,
          dibujo: { datos: lista('Texto', b.o), estado: {} },
          opciones: opciones(b.ok, voltear(b.m, s)),
          solucion: { texto: 'Se busca la frase con «llamaremos», «entenderé por» o «aquí será».', ecuacion: [marco('definición del autor'), ' ≠ ', excede('idea común')] },
        };
      },
    },
  };
  // Así se resuelve (fase 2): textos propios; comun y def son los números de la oración con la idea común y la de la
  // definición del autor; marca, las palabras que la anuncian. La opción tentadora es la primera de m.
  const RES_FIL = [
    { termino: 'respeto', o: ['Muchos creen que respetar es no contradecir a nadie.', 'Aquí llamaremos respeto a escuchar al otro aunque pensemos distinto.'], comun: 1, def: 2, marca: '«aquí llamaremos»',
      ok: 'Escuchar al otro aunque pensemos distinto',
      m: [['No contradecir a nadie', 'RV53', 'Es lo que «muchos creen»; el autor propone otra cosa.'], ['Saludar a los mayores', 'RV56', 'Es un caso posible, no su definición.'], ['Obedecer siempre', 'RV7', 'El texto no lo dice.']] },
    { termino: 'trabajo', o: ['Suele pensarse que trabajar es solo lo que se hace por un sueldo.', 'Aquí entenderé por trabajo toda actividad que cuida o transforma algo para otros.', 'Por eso, cocinar en casa también es trabajo.'], comun: 1, def: 2, marca: '«aquí entenderé por»',
      ok: 'Toda actividad que cuida o transforma algo para otros',
      m: [['Lo que se hace por un sueldo', 'RV53', 'Es lo que «suele pensarse»; el autor lo amplía.'], ['Cocinar en casa', 'RV56', 'Es un ejemplo que sale de su definición, no la definición.'], ['Cualquier cosa que canse', 'RV7', 'El texto no lo dice.']] },
    { termino: 'sabio', o: ['¿Quién es sabio?', 'Se dice que sabio es quien sabe muchas cosas.', 'Aquí llamaremos sabio a quien sabe qué no sabe y sigue preguntando.'], comun: 2, def: 3, marca: '«aquí llamaremos»',
      ok: 'Quien sabe qué no sabe y sigue preguntando',
      m: [['Quien sabe muchas cosas', 'RV53', 'Es lo que «se dice»; el autor lo discute.'], ['Un profesor universitario', 'RV56', 'Es un caso posible, no su definición.'], ['Quien nunca se equivoca', 'RV7', 'El texto no lo dice.']] },
    { termino: 'generoso', o: ['Para muchos, generoso es quien regala cosas caras.', 'En este texto, generoso será quien da de lo suyo sin esperar nada a cambio.'], comun: 1, def: 2, marca: '«en este texto… será»',
      ok: 'Quien da de lo suyo sin esperar nada a cambio',
      m: [['Quien regala cosas caras', 'RV53', 'Es lo que piensan «muchos»; el autor da otra definición.'], ['Quien invita en la fiesta patronal', 'RV56', 'Es un caso posible, no la definición.'], ['Quien tiene mucho dinero', 'RV7', 'El texto no lo dice.']] },
  ];
  filosofico.resuelve = {
    pieza: 'rv-texto',
    generar(s) {
      const b = elegir(RES_FIL, s), [trampa, , porque] = b.m[0];
      const fig = estado => ({ datos: lista('Texto', b.o), estado });
      return {
        enunciado: `En este texto, ¿qué entiende el autor por «${b.termino}»?`,
        dibujo: fig({}),
        pasos: [
          { tipo: 'pide', texto: [`Piden qué significa «${b.termino}» para el autor, no para la gente en general.`] },
          { tipo: 'datos', texto: [excede(`La ${b.comun}`), ' cuenta lo que otros piensan; ', marco(`la ${b.def}`), ` usa ${b.marca} para fijar el sentido.`],
            dibujo: fig({ marcas: { [`o${b.comun}`]: 'h' } }) },
          { tipo: 'regla', texto: ['Lo que el autor entiende por una palabra está en su propia definición, no en la idea común que cita ni en un ejemplo.'] },
          { tipo: 'aplica', texto: ['En la ', marco(`oración ${b.def}`), `, para el autor, «${b.termino}» es esto: ${minus(b.ok)}.`],
            ecuacion: [marco('definición del autor'), ' ≠ ', excede('idea común')],
            dibujo: fig({ marcas: { [`o${b.comun}`]: 'h', [`o${b.def}`]: 'd' }, sellos: { o: { t: `Definición: la ${b.def}`, c: 'd' } }, nuevo: [`o${b.def}`, 'o'] }) },
          { tipo: 'sentido', texto: [`Descarto «${trampa}»: ${minus(porque)}`] },
        ],
        respuesta: [marco(b.ok)],
      };
    },
  };

  // ---------- Laboratorio: ¿cuánto puede decir el informe? ----------
  // Lo que la idea 1 deja fijo: el método, la palabra de la conclusión y su alcance. El código revisa tres fallas:
  // sin comparación no hay «más» que afirmar; «causa» excede un estudio que solo observa (aunque compare); «todos los
  // colegios» excede los diez que se estudiaron. Sin fallas, la conclusión queda respaldada.
  // Sin arrastre: cada control cambia una parte del informe, no un lugar que se pueda agarrar.
  const METODO = { compara: 'Se comparó con diez colegios sin huerto, de la misma zona.', no: 'No se comparó con colegios sin huerto.' };
  const VERBO = { juntos: 'tener huerto y comer más verduras van juntos', quiza: 'quizá el huerto explique que coman más verduras', causa: 'el huerto causa que coman más verduras' };
  const ALCANCE = { diez: 'en esos diez colegios', todos: 'en todos los colegios del país' };
  const fallas = val => [
    val.metodo === 'no' && 'sin comparar',
    val.verbo === 'causa' && 'dice causa',
    val.alcance === 'todos' && 'generaliza',
  ].filter(Boolean);
  const figInf = val => lista('Informe', [
    'En diez colegios con huerto, los alumnos comían verduras cada día.',
    METODO[val.metodo],
    `Conclusión: ${VERBO[val.verbo]} ${ALCANCE[val.alcance]}.`,
  ]);
  const mesaInforme = {
    id: 'cuanto-dice', titulo: '¿Cuánto puede decir el informe?', pieza: 'rv-texto',
    consigna: 'Cambia el método, la palabra de la conclusión y su alcance. Mira cuándo la evidencia respalda la conclusión y cuándo esta excede.',
    voz: 'La conclusión no puede ir más allá del método.',
    controles: [
      { id: 'metodo', etiqueta: 'Método', opciones: [{ valor: 'compara', texto: 'compara' }, { valor: 'no', texto: 'no compara' }] },
      { id: 'verbo', etiqueta: 'Conclusión', opciones: [{ valor: 'juntos', texto: 'van juntos' }, { valor: 'quiza', texto: 'quizá' }, { valor: 'causa', texto: 'causa' }] },
      { id: 'alcance', etiqueta: 'Alcance', opciones: [{ valor: 'diez', texto: 'diez colegios' }, { valor: 'todos', texto: 'todo el país' }] },
    ],
    dibujo: val => {
      const f = fallas(val);
      return { datos: figInf(val), estado: { marcas: { o1: 'i', o2: val.metodo === 'no' ? 'h' : 'd', o3: f.length ? 'h' : 'o' }, sellos: { o: f.length ? { t: 'Excede', c: 'h' } : { t: 'Respaldada', c: 'i' } } } };
    },
    lectura: val => { const f = fallas(val); return f.length ? [excede('Excede'), `: ${f.join(', ')}`] : [dato('Respaldada'), val.verbo === 'quiza' ? ': como hipótesis' : ': lo observado']; },
    // Invitaciones: cada logrado cuenta con fallas(), la misma revisión que pone el sello «Excede» o «Respaldada».
    invitaciones: [
      { texto: 'Haz que la conclusión exceda por las tres razones a la vez.',
        logrado: val => fallas(val).length === 3,
        bien: 'Sin comparar, con «causa» y para todo el país: tres saltos sobre la evidencia.' },
      { texto: 'Compara los colegios y aun así haz que la conclusión exceda.',
        logrado: val => val.metodo === 'compara' && fallas(val).length > 0,
        bien: 'Comparar ayuda, pero el estudio solo observa: no alcanza para decir «causa».' },
      { texto: 'Consigue una conclusión respaldada que solo sea una hipótesis.',
        logrado: val => fallas(val).length === 0 && val.verbo === 'quiza',
        bien: '«Quizá» propone sin afirmar. El informe puede sostener eso.' },
      { texto: 'Guarda dos casos que difieran en una parte: uno respaldado y otro no.',
        logrado: (val, guardados) => guardados.some(g => ['metodo', 'verbo', 'alcance'].filter(c => g[c] !== val[c]).length === 1
          && (fallas(g).length === 0) !== (fallas(val).length === 0)),
        bien: 'Una sola parte cambió el respaldo. Señala cuál fue en el informe.' },
    ],
  };

  return {
    unidad: 'razonamiento-verbal.textos-filosoficos-y-cientificos',
    version: '0.2.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rv-texto.js'],
    historia: {
      texto: 'En 1637, Descartes publicó el Discurso del método para examinar cómo razonar y buscar conocimiento. En 1665, Henry Oldenburg inició Philosophical Transactions para hacer circular observaciones y resultados. Son necesidades parecidas pero distintas: justificar un modo de pensar y comunicar lo observado. Filosofía y ciencia se cruzaron muchas veces.',
      pregunta: '¿Qué diferencia hay entre observar algo y explicarlo?',
      fuente: { titulo: 'Matriz de teoría de razonamiento verbal (Descartes 1637; Philosophical Transactions 1665)', url: 'https://cvc.cervantes.es/ensenanza/biblioteca_ele/diccio_ele/diccionario/txtargumentativo.htm' },
    },
    glosario: [
      { termino: 'texto científico', def: 'Texto que comunica observaciones y su explicación, diciendo cómo se obtuvieron y hasta dónde valen.',
        formas: ['texto científico', 'textos científicos'], ver: ['método', 'hipótesis', 'límite'] },
      { termino: 'texto filosófico', def: 'Texto que plantea una pregunta general, precisa sus términos y razona para defender una respuesta.',
        formas: ['texto filosófico', 'textos filosóficos'], ver: ['tesis'] },
      { termino: 'método', def: 'El modo en que se obtuvieron los datos: qué se midió, a quiénes y con qué se comparó.',
        ejemplo: 'Comparar diez colegios con huerto y diez sin huerto de la misma zona.', ver: ['texto científico', 'evidencia'] },
      { termino: 'hipótesis', def: 'Explicación propuesta que todavía no está comprobada. Suele anunciarse con «quizá» o «posible».',
        ejemplo: '«Quizá cultivar despierta interés por probar lo cosechado.»', ver: ['evidencia', 'correlación'] },
      { termino: 'evidencia', def: 'Lo observado o medido que se ofrece para sostener una afirmación.',
        ejemplo: 'Más verduras comidas en los colegios con huerto respaldan «van juntos», no «causa».', ver: ['hipótesis', 'método'] },
      { termino: 'correlación', def: 'Relación en que dos cosas aparecen o cambian juntas. No prueba, por sí sola, que una cause la otra.',
        ejemplo: 'Helados vendidos y ahogados suben juntos en verano: el calor explica los dos.', ver: ['hipótesis'] },
      { termino: 'límite', def: 'Lo que un estudio no llegó a cubrir y, por eso, no puede afirmar.',
        ejemplo: 'El estudio no siguió a los alumnos fuera del colegio.', ver: ['generalizar', 'método'] },
    ],
    laboratorio: [
      mesaInforme,
      // Invitaciones de las mesas que reusan un juego: miran PARTE y PFIL, las tablas que ponen el sello de cada oración.
      Object.assign({ id: 'informe', titulo: 'El informe de los huertos', pieza: 'rv-texto', invitaciones: [
        { texto: 'Marca la oración que solo propone una explicación.',
          logrado: val => PARTE[val.k][0].includes('hipótesis'),
          bien: '«Una explicación posible» avisa que no está comprobada.' },
        { texto: 'Encuentra la oración que dice lo que el estudio no cubre.',
          logrado: val => PARTE[val.k][0].startsWith('Límite'),
          bien: 'El informe declara su límite: fuera del colegio, no sabemos qué comen.' },
        { texto: 'Marca la oración que cuenta cómo se comparó.',
          logrado: val => PARTE[val.k][0].startsWith('Método'),
          bien: 'Sin ese grupo de comparación, «más verduras» no tendría contra qué medirse.' },
        { texto: 'Guarda el dato y la explicación propuesta, y compáralos.',
          logrado: (val, guardados) => { const t = x => PARTE[x.k][1]; return (t(val) === 'o' && guardados.some(g => t(g) === 'i')) || (t(val) === 'i' && guardados.some(g => t(g) === 'o')); },
          bien: 'Uno se observó; el otro se propone. No pesan igual.' },
      ] }, cientifico.juega),
      Object.assign({ id: 'amistad', titulo: 'El texto de la amistad', pieza: 'rv-texto', invitaciones: [
        { texto: 'Marca la oración que el autor sostiene como tesis.',
          logrado: val => PFIL[val.k][1] === 'o',
          bien: 'Sale de su definición de amigo. Señala qué frase permite sostenerla.' },
        { texto: 'Encuentra lo que otros dirían contra el autor.',
          logrado: val => PFIL[val.k][1] === 'h',
          bien: '«Se dirá que…» presenta una idea ajena. No es la del autor.' },
        { texto: 'Marca dónde el autor fija el sentido de una palabra.',
          logrado: val => PFIL[val.k][0].startsWith('Término'),
          bien: '«Llamaremos» avisa que la palabra se usará así en todo el texto.' },
        { texto: 'Guarda la objeción y la oración que la responde.',
          logrado: (val, guardados) => { const t = x => PFIL[x.k][0]; return (t(val).startsWith('Respuesta') && guardados.some(g => PFIL[g.k][1] === 'h')) || (PFIL[val.k][1] === 'h' && guardados.some(g => t(g).startsWith('Respuesta'))); },
          bien: 'Objeción y respuesta van juntas: el autor discute, no solo opina.' },
      ] }, filosofico.juega),
    ],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'cuanto-dice': ['texto-cientifico'],
      'informe': ['texto-cientifico'],
      'amistad': ['texto-filosofico'],
    },
    ideas: [cientifico, filosofico],
  };
});
