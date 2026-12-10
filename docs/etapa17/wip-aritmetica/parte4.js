  // ====================================================================================================================
  // ---------- Idea 4: tablas de verdad ----------
  // Objeto de la primera pantalla: las cuatro cajas posibles (con las dos cosas, solo etiqueta, solo sello, ninguna) y un
  // cartel que se prueba con todas. Cambia: el cartel. · Permanece: las cuatro cajas. · Progresa: la lectura (cuántas de
  // las cuatro pasan). · Se reserva: cuántas cajas hacen falta con tres cosas (Predice). · Debe verse: hay carteles que
  // dejan pasar a todas, a ninguna o a algunas.
  const POSIBLES = [{ nombre: 'A', etiqueta: true, sello: true }, { nombre: 'B', etiqueta: true, sello: false }, { nombre: 'C', etiqueta: false, sello: true }, { nombre: 'D', etiqueta: false, sello: false }];
  const CARTELES = {
    a: { t: ['Pasa la caja que tiene', 'etiqueta y sello'], f: 'p ∧ q', corto: 'etiqueta y sello' },
    b: { t: ['Pasa la caja que tiene', 'etiqueta o sello'], f: 'p ∨ q', corto: 'etiqueta o sello' },
    c: { t: ['Si la caja tiene etiqueta,', 'entonces tiene sello'], f: 'p → q', corto: 'si etiqueta, entonces sello' },
    d: { t: ['Pasa la caja que tiene etiqueta', 'o no tiene etiqueta'], f: 'p ∨ ~p', corto: 'etiqueta o no etiqueta' },
    e: { t: ['Pasa la caja que tiene sello', 'y no tiene sello'], f: 'q ∧ ~q', corto: 'sello y no sello' },
  };
  const pasan = k => POSIBLES.filter(c => val(CARTELES[k].f, { p: c.etiqueta, q: c.sello }) === 'V').length;
  const OCHO = [false, true].flatMap(cinta => POSIBLES.map((c, i) => ({ etiqueta: c.etiqueta, sello: c.sello, cinta, nombre: String(i + 1 + (cinta ? 4 : 0)) })));
  const tablas = {
    id: 'tautologia',
    titulo: 'Tablas de verdad',
    pregunta: '¿Cómo se sabe si una fórmula se cumple en todos los casos?',
    temas: ['Tablas de verdad', 'Tautología, contradicción y contingencia'],
    pieza: PZ,
    aprendizaje: 'Con n proposiciones hay 2ⁿ casos; una fórmula es tautología si es V en todos, contradicción si en ninguno y contingencia si depende.',
    actividad: 'Probar varios carteles con las cuatro cajas posibles y contar cuántas pasan.',
    // Lee: las cuatro cajas posibles y por qué se prueban todas. No dice cuántas hay con tres cosas (eso es la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Las cuatro cajas posibles', texto: 'Si solo se mira la etiqueta y el sello, una caja puede ser de cuatro maneras: con las dos cosas, solo con etiqueta, solo con sello o sin ninguna. La encargada pone sobre la mesa una caja de cada clase.',
          pieza: PZ, dibujo: fig(cajasE(POSIBLES)) },
        { titulo: 'Probar un cartel', texto: 'Para saber qué pide de verdad un cartel, lo prueba con las cuatro cajas y anota cuáles pasan. Así no decide por cómo suena el cartel, sino por lo que hace con cada caso.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un cartel y mira qué cajas pasan: la lectura las cuenta. Compara carteles muy distintos, porque alguno deja pasar a casi todas las cajas y otro, a casi ninguna.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Sobre la mesa están las cuatro cajas posibles. Elige un cartel y mira cuáles pasan.',
      mision: {
        texto: 'Encuentra un cartel que no deje pasar a ninguna de las cuatro cajas.',
        logrado: v => pasan(v.k) === 0,
        bien: ['Ese es: ninguna caja puede tener sello y, a la vez, no tenerlo.'],
        pista: 'Busca un cartel que pida dos cosas que no pueden darse juntas.',
      },
      voz: 'Cuenta cuántas de las cuatro pasan con cada cartel.',
      leyenda: [
        { s: O('etiqueta'), t: 'el rectángulo naranja de la caja' },
        { s: I('sello'), t: 'el círculo turquesa con un visto' },
      ],
      controles: [{ id: 'k', etiqueta: 'Cartel', opciones: Object.keys(CARTELES).map(k => ({ valor: k, texto: CARTELES[k].corto })), inicio: 'a' }],
      dibujo: v => fig({ escenas: [cartel(...CARTELES[v.k].t), cajasE(POSIBLES.map(c => Object.assign({}, c, { marca: val(CARTELES[v.k].f, { p: c.etiqueta, q: c.sello }) === 'V' ? 'pasa' : 'no pasa' })))] }),
      lectura: v => { const n = pasan(v.k); return [n === 0 ? 'No pasa ninguna de las 4 cajas posibles' : n === 4 ? 'Pasan las 4 cajas posibles' : n === 1 ? 'Pasa 1 de las 4 cajas posibles' : `Pasan ${n} de las 4 cajas posibles`, ', con o sin ', O('etiqueta'), ' y ', I('sello')]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Un cartel nuevo habla de tres cosas: etiqueta, sello y cinta. ¿Cuántas cajas distintas hay que poner sobre la mesa para probarlo en todos los casos?',
      datos: ['Cada caja tiene o no tiene etiqueta, tiene o no tiene sello, y tiene o no tiene cinta.', 'Con etiqueta y sello había 4 cajas posibles.'],
      voz: 'En el juego había dos cosas. Ahora son tres.',
      opciones: [
        { id: 'c', texto: '8 cajas', correcta: true },
        { id: 'doble', texto: '6 cajas', error: 'LP-FILAS-DOBLE', siFuera: 'Ver que son tres cosas con dos posibilidades cada una está bien, pero 2 × 3 da 6. Cada cosa nueva duplica las cajas: las 4 de antes, con cinta y sin cinta.' },
        { id: 'cuad', texto: '9 cajas', error: 'LP-FILAS-CUADRADO', siFuera: 'Usar el 3 y el 2 está bien, pero 3² da 9. Cada cosa tiene 2 posibilidades, no 3: el 2 es el número que se repite, una vez por cada cosa.' },
        { id: 'suma', texto: '5 cajas', error: 'LP-FILAS-SUMA', siFuera: 'Partir de las 4 cajas de antes está bien, pero la cinta no agrega una sola caja. Parte en dos a cada una de las 4: con cinta y sin cinta.' },
      ],
      dibujo: fig({ escenas: [cartel('Un cartel que habla de', 'etiqueta, sello y cinta'), cajasE([{ nombre: 'una de las cajas posibles', etiqueta: true, sello: true, cinta: true }])] }),
      revelar: fig({ escenas: [cajasE(OCHO, { porFila: 4 })], nota: [{ t: '4 sin cinta y 4 con cinta: 8 cajas', papel: 'seguro' }] }),
      coincide: 'Coincide: las 4 cajas de antes, sin cinta y con cinta, son 8.',
      noCoincide: 'Revisemos: ¿qué le pasa a cada caja de antes cuando aparece la cinta?',
    },
    mira: {
      pieza: PZ,
      datos: { escenas: [cajasE(OCHO.map((c, i) => Object.assign({}, c, i >= 4 ? { desde: 1 } : {})), { porFila: 4 })],
        nota: [{ t: 'p ∨ ~p: V en todas las filas', desde: 3 }, { t: 'q ∧ ~q: F en todas las filas', desde: 3 }, { t: 'p → q: V en unas y F en otras', desde: 3 }] },
      voz: 'Cada proposición nueva duplica los casos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con etiqueta y sello hay 4 cajas posibles: 2 posibilidades para la etiqueta, y por cada una, 2 para el sello.', ecuacion: ['2 × 2 = 4'] },
        { estado: { corte: 1 }, texto: 'Cada una de esas 4 puede venir sin cinta o con cinta: la cinta duplica los casos. Con tres proposiciones hay 8.', ecuacion: ['2 × 2 × 2 = ', F('8')] },
        { estado: { corte: 2 }, texto: 'Con n proposiciones distintas hay 2ⁿ casos. La lista ordenada de todos los casos, con el valor de la fórmula en cada uno, es su tabla de verdad: una fila por caso.', ecuacion: ['2³ = 8 filas'] },
        { estado: { corte: 3 }, texto: 'Una fórmula que es V en todas las filas es una tautología. Si es F en todas, es una contradicción. Si tiene V y F, es una contingencia. Son los tres carteles del juego.' },
      ],
    },
    regla: {
      texto: 'La tabla de verdad de una fórmula da su valor en todos los casos: con n proposiciones distintas tiene 2ⁿ filas. Si la fórmula es V en todas las filas, es una tautología; si es F en todas, una contradicción; si tiene V y F, una contingencia.',
      ecuacion: [P, ' y ', Q, ': 2² = 4 filas'],
      condicion: 'se revisan todas las filas, y una letra que se repite se cuenta una sola vez. Que salga V en algunas filas no alcanza para decir que es una tautología.',
      voz: 'Para decir «siempre», revisa todas las filas.',
      dibujo: fig({ escenas: [tablaE(['p', 'q'], ['p ∨ ~p', 'p → q', 'q ∧ ~q'])] }),
    },
    // En el mundo (docs/teoria.md, 4k): la celda braille. Búsqueda web (10 dic): seis puntos, cada uno en relieve o no,
    // dan 2⁶ = 64 combinaciones contando la celda en blanco, que hace de espacio (Duxbury Systems, «Louis Braille and the
    // Braille System»; Kentucky Department for Libraries and Archives, «Discovering Braille»). Louis Braille publicó su
    // sistema en 1829. Otros números que la Predice (tres cosas, 8 cajas).
    mundo: {
      hecho: 'El braille cabe en seis puntos',
      parrafos: [
        'El sistema braille, que Louis Braille publicó en 1829, permite leer con la yema de los dedos. Cada letra ocupa una celda de seis puntos, y cada punto puede estar en relieve o quedar liso.',
        'Cada punto funciona como una proposición: «este punto está en relieve» es verdadera o es falsa. La celda con sus seis puntos lisos sirve de espacio entre palabras, y las demás combinaciones alcanzan para las letras, los números y los signos.',
      ],
      pregunta: {
        texto: '¿Cuántas combinaciones distintas puede mostrar una celda de seis puntos, contando la que queda lisa?',
        opciones: [
          { id: 'c', texto: '64', correcta: true },
          { id: 'doble', texto: '12', error: 'LP-FILAS-DOBLE', siFuera: 'Contar 6 puntos con 2 posibilidades cada uno está bien, pero 2 × 6 da 12. Cada punto duplica las combinaciones: se multiplica 2 por sí mismo seis veces.' },
          { id: 'cuad', texto: '36', error: 'LP-FILAS-CUADRADO', siFuera: 'Usar el 6 y el 2 está bien, pero 6² da 36. La base es 2, las posibilidades de cada punto, y el exponente es 6, el número de puntos.' },
        ],
        porque: 'Cada punto tiene 2 posibilidades y son 6 puntos: 2⁶ = 64. Es la misma cuenta que las filas de una tabla de verdad con 6 proposiciones.',
      },
      fuente: 'Duxbury Systems, «Louis Braille and the Braille System»: celda de 6 puntos, 64 combinaciones con la celda en blanco.',
    },
    ejemplos: null,
    resuelve: resuelveDe('tautologia'),
    // Ahora tú, por tipos (semilla % 3): 0 cuántas filas tiene la tabla (letras repetidas) · 1 en cuántas filas es V una
    // fórmula y qué clase es · 2 cuáles de tres fórmulas son tautologías (San Marcos 2026-I: nivel de examen).
    ahoraTu: ahoraDe('tautologia', 'Cuenta las letras distintas, no las repetidas.'),
  };

  // ---------- Ejemplos resueltos de «Tablas de verdad» ----------
  // Cada columna la calcula colu() al cargar; aparte, en scratchpad aritmetica/ejemplos.py.
  // 1 → 4 · 2 → 8 · 3 → 4 · 4 → F, V, F, F · 5 → tautología · 6 → tautología · 7 → contradicción · 8 → contingencia ·
  // 9 → 4 · 10 → 1 fila · 11 → p → (p ∨ q) (A) · 12 → tautología (E) · 13 → 8 (D) · 14 → I y II (C) · 15 → 8 (B).
  const c3 = t => colu(t, ['p', 'q', 'r']);
  comprobar('ejemplos de la idea 4', [[colu('p ∧ ~q').join(', '), 'F, V, F, F'], [colu('(p ∧ q) → p').join(''), 'VVVV'], [colu('p ∧ q').join(', '), 'V, F, F, F'], [colu('(p ∨ q) ∧ (~p ∧ ~q)').join(''), 'FFFF'],
    [colu('p ∨ q').join(', '), 'V, V, V, F'], [colu('~p ∧ ~q').join(', '), 'F, F, F, V'], [colu('(p ∨ q) → p').join(', '), 'V, V, F, V'], [c3('(p ∧ q) → r').filter(x => x === 'F').length, 1],
    [colu('p → (p ∨ q)').join(''), 'VVVV'], [colu('(p ∨ q) → p').join(''), 'VVFV'], [colu('(p → q) → q').join(''), 'VVVF'], [colu('(p ∧ q) → (p ∨ q)').join(''), 'VVVV'],
    [colu('(p ∧ q) ↔ (p ∨ q)').filter(x => x === 'V').length, 2], [colu('(p ∧ q) ∧ (p ∨ q)').filter(x => x === 'V').length, 1],
    [colu('p → ~p', ['p']).join(''), 'FV'], [colu('(p ∧ q) ∨ ~q').join(''), 'VVFV'], [colu('p ∨ (q ∨ ~q)').join(''), 'VVVV'],
    [c3('(p ∧ q) → (q ∨ r)').filter(x => x === 'V').length, 8], [2 ** 3, 8], [2 ** 4, 16], [2 ** 6, 64], [2 * 6, 12], [3 ** 2, 9], [2 * 3, 6]]);
  const EJEMPLOS_TAB = [
    ejemplo({ nivel: 1, titulo: 'Filas con dos letras',
      enunciado: ['¿Cuántas filas tiene la tabla de verdad de ', ...fx('p → q'), '?'],
      datos: [D_FILAS],
      solucion: [{ texto: ['Hay 2 proposiciones distintas, ', P, ' y ', Q, ': n = 2.'], ecuacion: ['2² = ', F('4')] }],
      respuesta: [F('4 filas')] }),
    ejemplo({ nivel: 1, titulo: 'Filas con tres letras',
      enunciado: ['¿Cuántas filas tiene la tabla de verdad de ', ...fx('(p ∧ q) ∨ r'), '?'],
      datos: [D_FILAS],
      solucion: [{ texto: ['Hay 3 proposiciones distintas, ', P, ', ', Q, ' y r: n = 3.'], ecuacion: ['2³ = ', F('8')] }],
      respuesta: [F('8 filas')] }),
    ejemplo({ nivel: 1, titulo: 'Una letra repetida',
      enunciado: ['¿Cuántas filas tiene la tabla de verdad de ', ...fx('(p ∨ q) ∧ ~p'), '?'],
      datos: [D_FILAS],
      solucion: [{ texto: [P, ' aparece dos veces, pero es la misma proposición: se cuenta una vez. Las distintas son ', P, ' y ', Q, '.'], ecuacion: ['2² = ', F('4')] }],
      respuesta: [F('4 filas')] }),
    ejemplo({ nivel: 1, titulo: 'Completar una columna',
      enunciado: ['Completa la columna de ', ...fx('p ∧ ~q'), ' en su tabla de verdad.'],
      datos: [D_Y, D_NEG],
      figura: fig(tablaE(['p', 'q'], ['~q', 'p ∧ ~q'], { celda: (i, k, x) => (k === 1 ? '?' : x) })),
      solucion: [{ texto: ['La conjunción solo es V cuando ', P, ' es V y ~', Q, ' es V: en la segunda fila.'], ecuacion: [F(colu('p ∧ ~q').join(', '))] }],
      respuesta: [F(colu('p ∧ ~q').join(', '))] }),
    ejemplo({ nivel: 1, titulo: 'Leer una columna',
      enunciado: 'La columna de una fórmula con dos proposiciones es V, V, V, V. ¿Qué clase de fórmula es?',
      datos: [D_CLASES],
      solucion: [{ texto: 'Es V en sus cuatro filas: no hay ningún caso que la haga falsa.' }],
      respuesta: ['Una ', F('tautología')] }),
    ejemplo({ nivel: 2, titulo: 'Clasificar con una columna de apoyo',
      enunciado: ['¿Qué clase de fórmula es ', ...fx('(p ∧ q) → p'), '?'],
      datos: [D_SI, D_Y, D_CLASES],
      figura: fig(tablaE(['p', 'q'], ['p ∧ q', '(p ∧ q) → p'], { celda: (i, k, x) => (k === 1 ? '?' : x) })),
      solucion: [{ texto: 'Primero la columna del paréntesis, que es el antecedente.', ecuacion: [...fx('p ∧ q'), `: ${colu('p ∧ q').join(', ')}`] },
        { texto: ['Solo en la primera fila el antecedente es V, y ahí ', P, ' también es V. El condicional nunca queda V → F.'], ecuacion: [...fx('(p ∧ q) → p'), ': ', F(colu('(p ∧ q) → p').join(', '))] }],
      respuesta: ['Una ', F('tautología')] }),
    ejemplo({ nivel: 2, titulo: 'Dos paréntesis que no se juntan',
      enunciado: ['¿Qué clase de fórmula es ', ...fx('(p ∨ q) ∧ (~p ∧ ~q)'), '?'],
      datos: [D_Y, D_O, D_NEG, D_CLASES],
      solucion: [{ texto: 'Se halla la columna de cada paréntesis.', ecuacion: [...fx('p ∨ q'), `: ${colu('p ∨ q').join(', ')}`, SEP, ...fx('~p ∧ ~q'), `: ${colu('~p ∧ ~q').join(', ')}`] },
        { texto: 'En ninguna fila son V los dos a la vez: la conjunción es F en todas.', ecuacion: [F(colu('(p ∨ q) ∧ (~p ∧ ~q)').join(', '))] }],
      respuesta: ['Una ', F('contradicción')] }),
    ejemplo({ nivel: 2, titulo: 'Depende del caso',
      enunciado: ['¿Qué clase de fórmula es ', ...fx('(p ∨ q) → p'), '?'],
      datos: [D_SI, D_O, D_CLASES],
      solucion: [{ texto: 'La columna del antecedente:', ecuacion: [...fx('p ∨ q'), `: ${colu('p ∨ q').join(', ')}`] },
        { texto: ['En la tercera fila el antecedente es V y ', P, ' es F: ahí el condicional es F. En las otras tres es V.'], ecuacion: [...fx('(p ∨ q) → p'), ': ', F(colu('(p ∨ q) → p').join(', '))] }],
      respuesta: ['Una ', F('contingencia')] }),
    ejemplo({ nivel: 2, titulo: 'De las filas a las letras',
      enunciado: 'La tabla de verdad de una fórmula tiene 16 filas. ¿Cuántas proposiciones distintas tiene la fórmula?',
      datos: [D_FILAS],
      solucion: [{ texto: 'Se busca el exponente n que hace que 2ⁿ sea 16: se duplica desde 2 hasta llegar.', ecuacion: ['2 × 2 × 2 × 2 = 16', SEP, '2⁴ = 16'] }],
      respuesta: [F('4 proposiciones')] }),
    ejemplo({ nivel: 2, titulo: 'El único caso falso',
      enunciado: ['¿En cuántas de las 8 filas de su tabla es F la fórmula ', ...fx('(p ∧ q) → r'), '?'],
      datos: [D_SI, D_Y],
      solucion: [{ texto: 'Un condicional solo es F con el antecedente V y el consecuente F.', ecuacion: [...fx('p ∧ q'), ' = V', SEP, 'r = F'] },
        { texto: ['El antecedente es V solo si ', P, ' y ', Q, ' son V. Eso deja una sola fila: V, V, F.'] }],
      respuesta: ['En ', F('1 fila')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: A, E, D, C, B.
    ejemplo({ nivel: 3, titulo: 'Hallar la tautología',
      enunciado: '¿Cuál de estas fórmulas es una tautología?',
      datos: [D_SI, D_O, D_SII, D_CLASES],
      alternativas: ['p → (p ∨ q)', '(p ∨ q) → p', 'p ∧ ~p', '(p → q) → q', 'p ↔ ~p'], correcta: 'p → (p ∨ q)',
      solucion: [{ texto: ['En ', ...fx('p → (p ∨ q)'), ', cuando el antecedente ', P, ' es V, la disyunción también lo es: nunca queda V → F.'], ecuacion: [F(colu('p → (p ∨ q)').join(', '))] }],
      explica: `**B** falla en la fila F, V, donde da V → F; **C** y **E** son F en todas sus filas: son contradicciones; **D** falla en la fila F, F: su columna es ${colu('(p → q) → q').join(', ')}.`,
      respuesta: [{ negrita: 'A' }, ', ', F('p → (p ∨ q)')] }),
    ejemplo({ nivel: 3, titulo: 'Clasificar con dos paréntesis',
      enunciado: ['¿Qué clase de fórmula es ', ...fx('(p ∧ q) → (p ∨ q)'), '?'],
      datos: [D_SI, D_Y, D_O, D_CLASES],
      alternativas: ['Contradicción: F en las 4 filas', 'Contingencia: V en 3 filas', 'Contingencia: V en 2 filas', 'Contingencia: V en 1 fila', 'Tautología: V en las 4 filas'], correcta: 'Tautología: V en las 4 filas',
      solucion: [{ texto: 'Las columnas de los dos paréntesis:', ecuacion: [...fx('p ∧ q'), `: ${colu('p ∧ q').join(', ')}`, SEP, ...fx('p ∨ q'), `: ${colu('p ∨ q').join(', ')}`] },
        { texto: 'El antecedente solo es V en la primera fila, y ahí el consecuente también es V. En las otras tres el antecedente es F.', ecuacion: [F(colu('(p ∧ q) → (p ∨ q)').join(', '))] }],
      explica: '**A** escribe el valor contrario en cada fila; **B** da F a la fila F, F, donde F → F es V; **C** lee la flecha como «si y solo si»: V en 2 filas; **D** da F a las tres filas de antecedente F: V en 1 fila.',
      respuesta: [{ negrita: 'E' }, ', ', F('tautología')] }),
    ejemplo({ nivel: 3, titulo: 'Filas con letras repetidas',
      enunciado: ['¿Cuántas filas tiene la tabla de verdad de ', ...fx('[(p → q) ∧ (q → r)] → (p → r)'), '?'],
      datos: [D_FILAS],
      alternativas: ['6', '64', '9', '8', '12'], correcta: '8',
      solucion: [{ texto: ['Las letras aparecen 6 veces, pero las proposiciones distintas son 3: ', P, ', ', Q, ' y r.'], ecuacion: ['2³ = ', F('8')] }],
      explica: '**A** multiplica 2 × 3 = 6; **B** cuenta las 6 apariciones: 2⁶ = 64; **C** cambia la base por el exponente: 3² = 9; **E** duplica las 6 apariciones: 2 × 6 = 12.',
      respuesta: [{ negrita: 'D' }, ', ', F('8 filas')] }),
    ejemplo({ nivel: 3, titulo: 'Cuáles dependen del caso',
      enunciado: ['I. ', ...fx('p → ~p'), '   II. ', ...fx('(p ∧ q) ∨ ~q'), '   III. ', ...fx('p ∨ (q ∨ ~q)'), '   ¿Cuáles son contingencias?'],
      datos: [D_SI, D_Y, D_O, D_CLASES],
      alternativas: ['Solo I', 'Solo II', 'I y II', 'II y III', 'Las tres'], correcta: 'I y II',
      solucion: [{ texto: ['I es F cuando ', P, ' es V y V cuando ', P, ' es F: depende del caso. II también tiene V y F.'], ecuacion: [`I: ${colu('p → ~p', ['p']).join(', ')}`, SEP, `II: ${colu('(p ∧ q) ∨ ~q').join(', ')}`] },
        { texto: ['En III, el paréntesis ', ...fx('q ∨ ~q'), ' es V en todas las filas, y con una parte V la disyunción es V: es una tautología.'], ecuacion: [`III: ${colu('p ∨ (q ∨ ~q)').join(', ')}`] }],
      explica: '**A** toma II por tautología, pero es F en la fila F, V; **B** toma I por contradicción, pero es V cuando p es F; **D** y **E** cuentan III, que no tiene ninguna F.',
      respuesta: [{ negrita: 'C' }, ', ', F('I y II')] }),
    ejemplo({ nivel: 3, titulo: 'Sin hacer toda la tabla',
      enunciado: ['¿En cuántas de las 8 filas de su tabla es V la fórmula ', ...fx('(p ∧ q) → (q ∨ r)'), '?'],
      datos: [D_SI, D_Y, D_O],
      alternativas: ['7', '8', '6', '4', '1'], correcta: '8',
      solucion: [{ texto: 'Un condicional solo es F con el antecedente V y el consecuente F. Se busca si esa fila existe.' },
        { texto: ['El antecedente es V solo si ', P, ' y ', Q, ' son V. Pero con ', Q, ' verdadera, el consecuente ', ...fx('q ∨ r'), ' también es V: la fila V → F no existe.'], ecuacion: ['8 − 0 = ', F('8')] }],
      explica: '**A** cree que la fila V, V, F la hace falsa, pero ahí q ∨ r es V: 7; **C** descarta las dos filas en que p y q son V: 6; **D** da V solo a la mitad de las filas; **E** da V solo a la fila en que las tres letras son V.',
      respuesta: [{ negrita: 'B' }, ', ', F('8 filas')] }),
  ];
  tablas.ejemplos = EJEMPLOS_TAB;

