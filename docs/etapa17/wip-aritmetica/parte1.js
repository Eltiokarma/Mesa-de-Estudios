  // ====================================================================================================================
  // ---------- Idea 1: qué es una proposición ----------
  // Objeto de la primera pantalla: una caja de la agencia de encomiendas y la nota que la acompaña (arit-encomienda).
  // Cambia: lo que la caja tiene y la nota. · Permanece: la nota se revisa mirando la caja. · Progresa: la lectura
  // (afirma o no afirma; se cumple o no). · Se reserva: la caja tapada, que no se puede mirar (Predice). · Debe verse:
  // una nota falsa sigue afirmando algo.
  const NOTAS = {
    e: { t: 'La caja tiene etiqueta.', vale: v => v.e === 'si' },
    s: { t: 'La caja tiene sello.', vale: v => v.s === 'si' },
    p: { t: '¿Tiene sello la caja?', que: 'Es una pregunta' },
    o: { t: 'Ponle etiqueta a la caja.', que: 'Es un pedido' },
  };
  const cajaJ = v => ({ etiqueta: v.e === 'si', sello: v.s === 'si' });
  const proposicion = {
    id: 'proposicion',
    titulo: 'Qué es una proposición',
    pregunta: '¿Qué frases se pueden revisar como verdaderas o falsas?',
    temas: ['Proposiciones simples y compuestas'],
    pieza: PZ,
    aprendizaje: 'Una proposición afirma algo y es verdadera o falsa, aunque no se sepa cuál; su negación tiene el valor contrario.',
    actividad: 'Cambiar lo que tiene una caja y revisar las notas que hablan de ella.',
    // Lee: la agencia, la nota que afirma y las que no. No dice qué pasa con una nota cuando la caja no se puede ver.
    lee: {
      tarjetas: [
        { titulo: 'La agencia de encomiendas', texto: 'En una agencia de encomiendas de Juliaca, cada caja que llega se revisa antes de viajar. Una trabajadora deja notas sobre la caja para su compañero. Una de esas notas dice: «La caja tiene etiqueta».',
          pieza: PZ, dibujo: fig({ escenas: [nota('La caja tiene etiqueta.'), cajasE([{ etiqueta: true, sello: false }])] }) },
        { titulo: 'Afirmar, preguntar, pedir', texto: 'Esa nota afirma algo de la caja: se puede mirar la caja y revisar si se cumple. Otras notas no afirman nada. «¿Tiene sello la caja?» pregunta por un dato, y «Ponle etiqueta a la caja» pide que alguien haga algo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Ponle o quítale la etiqueta y el sello a la caja, y elige una nota. La lectura dice si la nota afirma algo y, cuando afirma, si lo que dice se cumple en esa caja.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Esta caja acaba de llegar a la agencia. Cámbiale la etiqueta y el sello, y elige la nota que la acompaña.',
      mision: {
        texto: 'Deja una nota que afirme algo que no se cumpla en la caja.',
        logrado: v => !!NOTAS[v.n].vale && !NOTAS[v.n].vale(v),
        bien: ['Listo: la nota afirma algo, y en esta caja no se cumple.'],
        pista: 'Elige una nota que afirme algo y deja la caja sin eso.',
      },
      voz: 'Mira primero si la nota afirma algo.',
      leyenda: [
        { s: O('etiqueta'), t: 'el rectángulo naranja de la caja' },
        { s: I('sello'), t: 'el círculo turquesa con un visto' },
      ],
      controles: [
        { id: 'e', etiqueta: 'Etiqueta', color: 'c-o', opciones: [{ valor: 'si', texto: 'con etiqueta' }, { valor: 'no', texto: 'sin etiqueta' }], inicio: 'si' },
        { id: 's', etiqueta: 'Sello', color: 'c-i', opciones: [{ valor: 'si', texto: 'con sello' }, { valor: 'no', texto: 'sin sello' }], inicio: 'no' },
        { id: 'n', etiqueta: 'Nota', opciones: Object.keys(NOTAS).map(k => ({ valor: k, texto: NOTAS[k].t })), inicio: 'e' },
      ],
      dibujo: v => fig({ escenas: [nota(NOTAS[v.n].t), cajasE([cajaJ(v)])] }),
      lectura: v => { const z = NOTAS[v.n]; return z.vale ? ['La nota afirma algo, y en esta caja ', z.vale(v) ? 'se cumple' : 'no se cumple'] : [`${z.que}: no afirma nada de la caja`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Llega una caja dentro de una funda: no se ve si tiene etiqueta. Su nota dice: «Esta caja tiene etiqueta». ¿Qué pasa con esa nota?',
      datos: ['La nota habla de una sola caja: la que está dentro de la funda.'],
      voz: 'Ahora no puedes mirar la caja. ¿Cambia algo en la nota?',
      opciones: [
        { id: 'c', texto: 'Es verdadera o falsa, aunque no se sepa cuál', correcta: true },
        { id: 'ign', texto: 'Es falsa, porque la etiqueta no se puede ver', error: 'L-IGN', siFuera: 'Es cierto que la etiqueta no se ve. Pero no verla no la quita: la caja la tiene o no la tiene, y la nota dice una de esas dos cosas.' },
        { id: 'ni', texto: 'No es verdadera ni falsa mientras tenga la funda', error: 'L-IGN', siFuera: 'Es cierto que todavía no se puede revisar. Pero la funda tapa la caja, no la cambia: lo que la nota afirma ya se cumple o no se cumple.' },
        { id: 'fal', texto: 'Solo afirma algo si al abrirla resulta ser cierta', error: 'L-FAL', siFuera: 'Abrir la funda sí dirá cuál de las dos es. Pero si resulta falsa, la nota igual afirmó algo: una afirmación falsa sigue siendo una afirmación.' },
      ],
      dibujo: fig({ escenas: [nota('Esta caja tiene etiqueta.'), cajasE([{ funda: true, nombre: 'la caja, dentro de su funda' }])] }),
      revelar: fig({ escenas: [nota('Esta caja tiene etiqueta.'), cajasE([{ etiqueta: true, nombre: 'si la tiene', marca: { t: 'la nota es V', papel: 'seguro' } }, { etiqueta: false, nombre: 'si no la tiene', marca: { t: 'la nota es F', papel: 'seguro' } }])] }),
      coincide: 'Coincide: la caja tiene etiqueta o no la tiene. La nota es verdadera o es falsa.',
      noCoincide: 'Revisemos: ¿la funda cambia lo que la caja tiene?',
    },
    mira: {
      pieza: PZ,
      datos: { escenas: [nota('Esta caja tiene etiqueta.'), cajasE([{ funda: true, nombre: 'con su funda' },
        { etiqueta: true, nombre: 'si la tiene', desde: 1, marca: { t: 'p = V', papel: 'seguro', desde: 1 } }, { etiqueta: false, nombre: 'si no la tiene', desde: 2, marca: { t: 'p = F', papel: 'seguro', desde: 2 } }])] },
      voz: 'Destapar cambia lo que sabes, no lo que la caja tiene.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La funda tapa la caja, pero la caja de adentro es una sola: tiene etiqueta o no la tiene. No hay una tercera posibilidad.' },
        { estado: { corte: 1 }, texto: 'A la nota se le pone una letra: p. Si la caja tiene etiqueta, lo que p afirma se cumple: p es verdadera, y se escribe V.', ecuacion: [P, ': «Esta caja tiene etiqueta»', SEP, P, ' = V'] },
        { estado: { corte: 2 }, texto: 'Si no la tiene, lo que p afirma no se cumple: p es falsa, y se escribe F. Verdadera o falsa, p afirma algo: es una proposición.', ecuacion: [P, ' = F'] },
        { estado: { corte: 2 }, texto: 'La nota contraria, «Esta caja no tiene etiqueta», se escribe ~p y se lee «no p». En cada caja vale lo contrario que p.', ecuacion: ['si ', P, ' = V, ~', P, ' = F', SEP, 'si ', P, ' = F, ~', P, ' = V'] },
      ],
    },
    regla: {
      texto: 'Una proposición es un enunciado que afirma algo y es verdadero (V) o falso (F), aunque no se sepa cuál de los dos. Se nombra con una letra, como p. Su negación, ~p («no p»), tiene el valor de verdad contrario.',
      ecuacion: ['si ', P, ' = V, ~', P, ' = F', SEP, 'si ', P, ' = F, ~', P, ' = V'],
      condicion: 'el enunciado afirma algo y se sabe de qué habla. Una pregunta, una orden o un deseo no afirman nada, y «x + 2 = 5» no dice qué número es x.',
      voz: 'Primero: ¿afirma algo que se pueda revisar?',
      dibujo: fig({ escenas: [nota('p: La caja tiene etiqueta.'), cajasE([{ etiqueta: true, marca: 'p = V, ~p = F' }, { etiqueta: false, marca: 'p = F, ~p = V' }])] }),
    },
    // En el mundo (docs/teoria.md, 4k): la conjetura de Collatz. Búsqueda web (10 dic): D. Barina, «Improved verification
    // limit for the convergence of the Collatz conjecture», The Journal of Supercomputing (2025), lleva la comprobación a
    // todo número menor que 2⁷¹ (su trabajo de 2021 llegó a 2⁶⁸). 2⁷¹ = 2 361 183 241 434 822 606 848: 22 cifras.
    mundo: {
      hecho: 'Una afirmación que nadie ha podido decidir',
      parrafos: [
        'Toma un número entero positivo: si es par, divídelo entre 2, y si es impar, multiplícalo por 3 y súmale 1. Si repites eso con cada resultado, la conjetura de Collatz afirma que siempre llegarás al número 1.',
        'Las computadoras ya probaron todos los números menores que 2⁷¹, que tiene 22 cifras, y todos llegaron al 1. Aun así, nadie ha demostrado que pase con todos los números, ni ha encontrado uno que falle.',
      ],
      pregunta: {
        texto: 'Mañana alguien podría demostrar la conjetura, o hallar un número que nunca llegue al 1. ¿Qué es hoy la conjetura de Collatz?',
        opciones: [
          { id: 'c', texto: 'Una proposición: tiene valor de verdad, aún desconocido', correcta: true },
          { id: 'no', texto: 'Todavía no es una proposición: le falta la prueba', error: 'L-IGN', siFuera: 'Es cierto que falta la prueba. Pero la conjetura afirma algo de todos los números, y eso se cumple o no se cumple, lo sepamos o no.' },
          { id: 'v', texto: 'Una proposición verdadera: ningún número ha fallado', error: 'L-MUE', siFuera: 'Es cierto que ninguno ha fallado hasta ahora. Pero solo se probaron los menores que 2⁷¹, y la conjetura habla de todos: podría fallar uno más grande.' },
        ],
        porque: 'Afirma algo de todos los números, y eso se cumple o no se cumple: es una proposición. Que falte la prueba es algo que no sabemos; no le quita su valor de verdad.',
      },
      fuente: 'D. Barina, The Journal of Supercomputing (2025): la conjetura de Collatz, comprobada para todo número menor que 2⁷¹.',
    },
    ejemplos: null,
    resuelve: resuelveDe('proposicion'),
    // Ahora tú, por tipos (semilla % 3): 0 reconocer una proposición · 1 valores con negaciones · 2 contar proposiciones
    // en una lista (nivel de examen). Cada distractor dice lo que da su error.
    ahoraTu: ahoraDe('proposicion', 'Antes de decidir: ¿afirma algo?'),
  };

  // ---------- Ejemplos resueltos de «Qué es una proposición» ----------
  // Valores comprobados al cargar y aparte en scratchpad aritmetica/ejemplos.py (hechos: el Misti es un volcán; el
  // Titicaca está entre el Perú y Bolivia; 17 es primo; 9 = 3 × 3; 8 no es múltiplo de 3; Tacna queda al sur de Lima).
  // 1 → «El Misti es un volcán» · 2 → sí, falsa · 3 → F · 4 → no afirma nada · 5 → «no abre los sábados» · 6 → enunciado
  // abierto · 7 → «5 + 4 = 9» · 8 → V · 9 → sí · 10 → F, F, V · 11 → 2 (C) · 12 → F, V, V (A) · 13 → E · 14 → B · 15 → D.
  comprobar('ejemplos de la idea 1', [[5 + 4, 9], [17 % 2 && 17 % 3 && 17 % 5 ? 'primo' : 'no', 'primo'], [9 % 3, 0], [8 % 3 === 0, false], [100 % 25, 0], [40 < 25, false], [30 % 6, 0], [7 > 10, false]]);
  const EJEMPLOS_PROP = [
    ejemplo({ nivel: 1, titulo: '¿Afirma o pregunta?',
      enunciado: '¿Cuál de estos dos enunciados es una proposición: «El Misti es un volcán» o «¿Has subido al Misti?»?',
      datos: [D_PROP],
      solucion: [{ texto: 'El primero afirma algo que se puede revisar, y es verdadero. El segundo es una pregunta: pide un dato y no afirma nada.' }],
      respuesta: [F('«El Misti es un volcán»')] }),
    ejemplo({ nivel: 1, titulo: 'Una proposición falsa',
      enunciado: 'Alguien escribe: «Un día tiene 30 horas». ¿Es una proposición?',
      datos: [D_PROP],
      solucion: [{ texto: 'Afirma algo que se puede revisar: un día tiene 24 horas, así que lo que dice no se cumple. Es falsa, y una afirmación falsa también es una proposición.' }],
      respuesta: ['Sí: es una proposición ', F('falsa')] }),
    ejemplo({ nivel: 1, titulo: 'El valor de una negación',
      enunciado: ['Sea ', P, ': «El lago Titicaca está entre el Perú y Bolivia». ¿Cuál es el valor de verdad de ~', P, '?'],
      datos: [D_NEG],
      solucion: [{ texto: ['El lago está entre los dos países: ', P, ' es verdadera. La negación tiene el valor contrario.'], ecuacion: [P, ' = V', SEP, '~', P, ' = ', F('F')] }],
      respuesta: ['~', P, ' = ', F('F')] }),
    ejemplo({ nivel: 1, titulo: 'Una orden',
      enunciado: 'En la puerta del aula dice: «Apaga la luz al salir». ¿Es una proposición?',
      datos: [D_PROP],
      solucion: [{ texto: 'El letrero pide que alguien haga algo. No afirma un hecho que se pueda revisar: no tiene sentido decir que es verdadero ni que es falso.' }],
      respuesta: ['No: es una orden, ', F('no afirma nada')] }),
    ejemplo({ nivel: 1, titulo: 'Negar con palabras',
      enunciado: ['Sea ', P, ': «La biblioteca abre los sábados». Escribe con palabras ~', P, '.'],
      datos: [D_NEG],
      solucion: [{ texto: ['~', P, ' se lee «no ', P, '»: dice lo contrario, de la misma biblioteca y de los mismos días.'] }],
      respuesta: [F('«La biblioteca no abre los sábados»')] }),
    ejemplo({ nivel: 2, titulo: 'No se sabe de quién',
      enunciado: 'En un papel suelto dice: «Ella ganó el concurso de canto». ¿Es una proposición?',
      datos: [D_PROP, 'Enunciado abierto: no dice de quién o de qué número habla.'],
      solucion: [{ texto: 'Parece una afirmación, pero no dice quién es «ella»: sin ese dato no se puede revisar. Es un enunciado abierto.' },
        { texto: 'Si se dice de quién habla, por ejemplo «Julia ganó el concurso de canto», ya afirma algo que es verdadero o falso.' }],
      respuesta: ['No: es un ', F('enunciado abierto')] }),
    ejemplo({ nivel: 2, titulo: 'Con una letra sin valor',
      enunciado: '¿Cuál de estos dos enunciados es una proposición: «x + 4 = 9» o «5 + 4 = 9»?',
      datos: [D_PROP, 'Enunciado abierto: no dice de quién o de qué número habla.'],
      solucion: [{ texto: '«x + 4 = 9» no dice qué número es x: con x = 5 se cumple y con x = 2 no. Es un enunciado abierto.' },
        { texto: 'En «5 + 4 = 9» no falta ningún dato: afirma algo, y además es verdadero.', ecuacion: ['5 + 4 = 9'] }],
      respuesta: [F('«5 + 4 = 9»')] }),
    ejemplo({ nivel: 2, titulo: 'Dos negaciones seguidas',
      enunciado: ['Sea ', P, ': «17 es un número primo». ¿Cuál es el valor de verdad de ~(~', P, ')?'],
      datos: [D_NEG, 'Número primo: solo se divide exacto entre 1 y entre él mismo.'],
      solucion: [{ texto: ['17 solo se divide exacto entre 1 y entre 17: ', P, ' es verdadera.'], ecuacion: [P, ' = V'] },
        { texto: 'Cada ~ da el valor contrario: dos seguidos devuelven el valor del comienzo.', ecuacion: ['~', P, ' = F', SEP, '~(~', P, ') = ', F('V')] }],
      respuesta: ['~(~', P, ') = ', F('V')] }),
    ejemplo({ nivel: 2, titulo: 'Nadie lo ha contado',
      enunciado: 'Un pescador dice: «En esta jaula hay más de mil truchas». Nadie las ha contado. ¿Es una proposición?',
      datos: [D_PROP],
      solucion: [{ texto: 'Afirma algo de una jaula concreta: las truchas que hay son más de mil o no lo son. Que nadie las haya contado no cambia cuántas hay.' },
        { texto: 'Tiene valor de verdad, aunque por ahora no se conozca.' }],
      respuesta: ['Sí: ', F('es una proposición')] }),
    ejemplo({ nivel: 2, titulo: 'Tres valores',
      enunciado: ['Sean ', P, ': «8 es múltiplo de 3», ', Q, ': «un hexágono tiene 6 lados» y r: «40 es menor que 25». Halla los valores de ', P, ', ~', Q, ' y ~r, en ese orden.'],
      datos: [D_NEG],
      solucion: [{ texto: ['8 no es múltiplo de 3, un hexágono sí tiene 6 lados y 40 no es menor que 25.'], ecuacion: [P, ' = F', SEP, Q, ' = V', SEP, 'r = F'] },
        { texto: 'Se cambia el valor solo donde hay ~.', ecuacion: [P, ' = F', SEP, '~', Q, ' = F', SEP, '~r = V'] }],
      respuesta: [F('F, F, V')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, A, E, B, D.
    ejemplo({ nivel: 3, titulo: '¿Cuántas son proposiciones?',
      enunciado: 'I. Tacna está al sur de Lima. II. ¡Qué rico chocolate! III. 2 más 2 es igual a 5. IV. x − 3 = 7. V. ¿Jugamos mañana? ¿Cuántos de estos enunciados son proposiciones?',
      datos: [D_PROP],
      alternativas: ['1', '3', '2', '4', '5'], correcta: '2',
      solucion: [{ texto: 'I afirma algo y es verdadero. III afirma algo y es falso: también es una proposición.' },
        { texto: 'II es una exclamación, IV no dice qué número es x y V es una pregunta: ninguno de los tres es V ni F.', ecuacion: ['5 − 3 = ', F('2')] }],
      explica: '**A** cuenta solo I y deja fuera III, que es falso pero afirma algo: 1; **B** suma IV, que no dice qué número es x: 3; **D** suma además la exclamación: 4, y **E** cuenta los cinco.',
      respuesta: [{ negrita: 'C' }, ', ', F('2')] }),
    ejemplo({ nivel: 3, titulo: 'Valores con negaciones',
      enunciado: ['Sean ', P, ': «un cuadrado tiene 4 lados», ', Q, ': «9 es un número primo» y r: «100 es múltiplo de 25». Halla los valores de ~', P, ', ~', Q, ' y r, en ese orden.'],
      datos: [D_NEG, 'Número primo: solo se divide exacto entre 1 y entre él mismo.'],
      alternativas: ['F, V, V', 'V, F, V', 'F, F, V', 'V, V, F', 'F, V, F'], correcta: 'F, V, V',
      solucion: [{ texto: ['Un cuadrado tiene 4 lados; 9 no es primo, porque se divide entre 3; 100 es 4 veces 25.'], ecuacion: [P, ' = V', SEP, Q, ' = F', SEP, 'r = V'] },
        { texto: 'Se cambia el valor donde hay ~, y r conserva el suyo.', ecuacion: ['~', P, ' = F', SEP, '~', Q, ' = V', SEP, 'r = V'] }],
      explica: '**B** no aplica las negaciones: V, F, V; **C** toma 9 como primo: F, F, V; **D** cambia el valor de r, que no lleva ~, y no el de p: V, V, F, y **E** niega las tres: F, V, F.',
      respuesta: [{ negrita: 'A' }, ', ', F('F, V, V')] }),
    ejemplo({ nivel: 3, titulo: 'La que no es proposición',
      enunciado: '¿Cuál de estos enunciados no es una proposición?',
      datos: [D_PROP, 'Enunciado abierto: no dice de quién o de qué número habla.'],
      alternativas: ['El Huascarán es un nevado.', '7 es mayor que 10.', 'Un año tiene doce meses.', '30 es múltiplo de 6.', 'Ese río es muy largo.'], correcta: 'Ese río es muy largo.',
      solucion: [{ texto: '«Ese río es muy largo» no dice de qué río habla ni desde cuánto es «muy largo»: sin esos datos no se puede revisar.' }],
      explica: '**A**, **C** y **D** afirman algo que se puede revisar, y resultan verdaderas; **B** es falsa, porque 7 es menor que 10, pero afirma algo: también es una proposición.',
      respuesta: [{ negrita: 'E' }, ', ', F('«Ese río es muy largo»')] }),
    ejemplo({ nivel: 3, titulo: 'La negación exacta',
      enunciado: ['Sea ', P, ': «El pasaje cuesta más de 5 soles». ¿Cuál de estas frases es ~', P, '?'],
      datos: [D_NEG, 'La negación de una frase es verdadera justo cuando la frase es falsa.'],
      alternativas: ['El pasaje cuesta menos de 5 soles', 'El pasaje no cuesta más de 5 soles', 'El pasaje cuesta 5 soles', 'El pasaje es gratis', 'El pasaje cuesta más de 6 soles'], correcta: 'El pasaje no cuesta más de 5 soles',
      solucion: [{ texto: ['~', P, ' tiene que ser verdadera en todos los casos en que ', P, ' es falsa: cuando el pasaje cuesta 5 soles o menos. Eso dice «no cuesta más de 5 soles».'] }],
      explica: '**A** deja fuera el pasaje de 5 soles justos: ahí p es falsa y **A** también; **C** y **D** solo cubren un precio de los muchos en que p es falsa, y **E** es falsa cuando p lo es.',
      respuesta: [{ negrita: 'B' }, ', ', F('«El pasaje no cuesta más de 5 soles»')] }),
    ejemplo({ nivel: 3, titulo: 'Un valor que nadie conoce',
      enunciado: 'En un costal de quinua hay un papel: «El número de granos de este costal es par». Nadie los ha contado. ¿Qué se puede decir del papel?',
      datos: [D_PROP],
      alternativas: ['No es una proposición: nadie sabe si se cumple', 'Es una proposición falsa: no se puede comprobar', 'Es una proposición verdadera: nadie la ha negado', 'Es una proposición: su valor existe, sin conocerse', 'No es una proposición: le falta un dato'], correcta: 'Es una proposición: su valor existe, sin conocerse',
      solucion: [{ texto: 'El costal tiene una cantidad de granos, y esa cantidad es par o es impar. El papel afirma una de las dos cosas: es verdadero o es falso, aunque nadie haya contado.' }],
      explica: '**A** confunde no saber con no tener valor; **B** y **C** le ponen un valor sin haber contado; **E** lo trata como un enunciado abierto, pero aquí sí se sabe de qué costal se habla.',
      respuesta: [{ negrita: 'D' }, ', ', F('es una proposición')] }),
  ];
  proposicion.ejemplos = EJEMPLOS_PROP;

