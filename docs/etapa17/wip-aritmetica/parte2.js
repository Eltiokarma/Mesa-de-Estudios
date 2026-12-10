  // ====================================================================================================================
  // ---------- Idea 2: los conectivos «y» y «o» ----------
  // Objeto de la primera pantalla: las dos ventanillas de la agencia, cada una con su cartel. Cambia: la caja que se
  // presenta y la ventanilla. · Permanece: el cartel se revisa mirando la caja. · Progresa: la lectura (lo que tiene la
  // caja → pasa o no pasa). · Se reserva: la caja que tiene las dos cosas frente al «o» (Predice). · Debe verse: la misma
  // caja pasa por una ventanilla y no por la otra.
  const VENT = { y: { cartel: ['Ventanilla 1: pasa la caja que', 'tiene etiqueta y sello'], f: 'p ∧ q', corto: 'el «y»' }, o: { cartel: ['Ventanilla 2: pasa la caja que', 'tiene etiqueta o sello'], f: 'p ∨ q', corto: 'el «o»' } };
  const CAJAS_J = { e: { nombre: 'A', etiqueta: true, sello: false, que: ['Con ', O('etiqueta'), ' y sin ', I('sello')] }, s: { nombre: 'B', etiqueta: false, sello: true, que: ['Sin ', O('etiqueta'), ' y con ', I('sello')] },
    n: { nombre: 'C', etiqueta: false, sello: false, que: ['Sin ', O('etiqueta'), ' y sin ', I('sello')] } };
  const pasa = (c, w) => val(VENT[w].f, { p: c.etiqueta, q: c.sello }) === 'V';
  const conectivos = {
    id: 'conectivos',
    titulo: 'Los conectivos «y» y «o»',
    pregunta: '¿Cuándo se cumple una frase con «y», y cuándo una con «o»?',
    temas: ['Proposiciones simples y compuestas', 'Conectivos lógicos'],
    pieza: PZ,
    aprendizaje: 'p ∧ q pide las dos verdaderas; p ∨ q solo es falsa con las dos falsas: el «o» admite las dos a la vez.',
    actividad: 'Presentar cajas en dos ventanillas: una pide «etiqueta y sello» y la otra, «etiqueta o sello».',
    // Lee: los dos carteles, las dos proposiciones y qué mirar. No dice qué hace el «o» con la caja que tiene las dos cosas.
    lee: {
      tarjetas: [
        { titulo: 'Dos ventanillas', texto: 'En la agencia hay dos ventanillas, y cada una tiene su cartel. El primero dice «Pasa la caja que tiene etiqueta y sello». El segundo dice «Pasa la caja que tiene etiqueta o sello».',
          pieza: PZ, dibujo: fig({ escenas: [cartel(...VENT.y.cartel), cartel(...VENT.o.cartel)] }) },
        { titulo: 'Dos proposiciones en una frase', texto: 'Cada cartel junta dos proposiciones sobre la misma caja. La palabra que las une, «y» u «o», se llama conectivo: de ella depende cuándo se cumple el cartel entero.',
          ecuacion: [P, ': «la caja tiene etiqueta»', SEP, Q, ': «la caja tiene sello»'] },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una caja y la ventanilla donde la presentas. Mira si pasa o no pasa, y compara: la misma caja puede pasar por una ventanilla y quedarse en la otra.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Tres cajas esperan en la agencia. Elige una y preséntala en una de las dos ventanillas.',
      mision: {
        texto: 'Encuentra la caja que no pasa por la ventanilla del «o».',
        logrado: v => v.w === 'o' && !pasa(CAJAS_J[v.c], 'o'),
        bien: ['Esa es: la caja C no tiene etiqueta ni sello, y el «o» pide alguna.'],
        pista: 'Presenta cada caja en la ventanilla 2 y mira cuál se queda.',
      },
      voz: 'Prueba la misma caja en las dos ventanillas.',
      leyenda: [
        { s: O('etiqueta'), t: 'el rectángulo naranja de la caja' },
        { s: I('sello'), t: 'el círculo turquesa con un visto' },
      ],
      controles: [
        { id: 'c', etiqueta: 'Caja', opciones: [{ valor: 'e', texto: 'A: solo etiqueta' }, { valor: 's', texto: 'B: solo sello' }, { valor: 'n', texto: 'C: ninguna de las dos' }], inicio: 'e' },
        { id: 'w', etiqueta: 'Ventanilla', opciones: [{ valor: 'y', texto: '1: etiqueta y sello' }, { valor: 'o', texto: '2: etiqueta o sello' }], inicio: 'y' },
      ],
      dibujo: v => fig({ escenas: [cartel(...VENT[v.w].cartel), cajasE(Object.keys(CAJAS_J).map(k => Object.assign({ nombre: CAJAS_J[k].nombre, etiqueta: CAJAS_J[k].etiqueta, sello: CAJAS_J[k].sello }, k === v.c ? { marca: pasa(CAJAS_J[k], v.w) ? 'pasa' : 'no pasa' } : {})))] }),
      lectura: v => [...CAJAS_J[v.c].que, `: con ${VENT[v.w].corto} `, pasa(CAJAS_J[v.c], v.w) ? 'pasa' : 'no pasa'],
      minimo: 3,
    },
    predice: {
      pregunta: 'Llega una caja que tiene etiqueta y también tiene sello. ¿Pasa por la ventanilla 2, la del cartel «etiqueta o sello»?',
      datos: ['Cartel de la ventanilla 2: «Pasa la caja que tiene etiqueta o sello».'],
      voz: 'Esta caja no estaba entre las tres del juego.',
      opciones: [
        { id: 'c', texto: 'Sí pasa: al cartel le basta una, y trae dos', correcta: true },
        { id: 'excl', texto: 'No pasa: el «o» pide una sola de las dos', error: 'L-OR', siFuera: 'Al hablar, «o» muchas veces quiere decir «solo una». Pero el cartel no dice «solo»: pide etiqueta o sello, y esta caja trae lo que pide.' },
        { id: 'prag', texto: 'No pasa: para las dos, el cartel diría «y»', error: 'L-PRAG', siFuera: 'Para exigir las dos cosas sí se diría «y». Pero este cartel pide menos: con una ya se cumple, y tener además la otra no lo rompe.' },
        { id: 'falta', texto: 'No se sabe: falta ver si tiene cinta', error: 'L-SAL', siFuera: 'Revisar todo es buena costumbre. Pero el cartel solo habla de la etiqueta y del sello: la cinta no cambia si se cumple.' },
      ],
      dibujo: fig({ escenas: [cartel(...VENT.o.cartel), cajasE([{ nombre: 'la caja nueva', etiqueta: true, sello: true }])] }),
      revelar: fig({ escenas: [cartel(...VENT.o.cartel), cajasE([{ nombre: 'la caja nueva', etiqueta: true, sello: true, marca: { t: 'pasa', papel: 'seguro' } }])] }),
      coincide: 'Coincide: el «o» de la lógica se cumple con una y también con las dos.',
      noCoincide: 'Revisemos: ¿el cartel dice «solo una»?',
    },
    mira: {
      pieza: PZ,
      datos: { escenas: [tablaE(['p', 'q'], ['p ∧ q', 'p ∨ q', 'p Δ q'], { celda: (i, k, x) => ({ t: x, desde: k + 1, papel: i === 0 && k > 0 ? 'seguro' : undefined, marco: i === 0 && k > 0 }) })] },
      voz: 'El «o» de la lógica incluye el caso de las dos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada caja es un caso: lo que valen p («tiene etiqueta») y q («tiene sello»). Con dos proposiciones hay cuatro casos, uno por fila.' },
        { estado: { corte: 1 }, texto: 'El cartel 1 se escribe p ∧ q y se lee «p y q». Solo pasa la caja que tiene las dos cosas: es V en un solo caso.', ecuacion: [...fx('p ∧ q'), ' = V solo en el caso V, V'] },
        { estado: { corte: 2 }, texto: 'El cartel 2 se escribe p ∨ q y se lee «p o q». La caja nueva pasa: tiene lo que el cartel pide. Solo se queda la que no tiene ninguna.', ecuacion: [...fx('p ∨ q'), ' = F solo en el caso F, F'] },
        { estado: { corte: 3 }, texto: 'Para decir «solo una de las dos» hay otro conectivo: p Δ q, que se lee «o p o q». Es V cuando p y q tienen valores distintos.', ecuacion: ['V ∨ V = ', F(val('p ∨ q', 'VV')), SEP, 'V Δ V = ', F(val('p Δ q', 'VV'))] },
      ],
    },
    regla: {
      texto: 'La conjunción p ∧ q («p y q») es V solo cuando p y q son V. La disyunción p ∨ q («p o q») es F solo cuando las dos son F: con una basta, y con las dos también. La disyunción exclusiva p Δ q («o p o q») es V solo cuando tienen valores distintos.',
      ecuacion: [`V ∧ F = ${val('p ∧ q', 'VF')}`, SEP, `V ∨ V = ${val('p ∨ q', 'VV')}`, SEP, `F ∨ F = ${val('p ∨ q', 'FF')}`, SEP, `V Δ V = ${val('p Δ q', 'VV')}`],
      condicion: 'p y q son proposiciones y se toman en el mismo caso: la misma caja, en el mismo momento. El «o» sin más es el que admite las dos; el exclusivo se avisa con «o… o…».',
      voz: 'Con «o», pregunta: ¿hay al menos una?',
      dibujo: fig({ escenas: [tablaE(['p', 'q'], ['p ∧ q', 'p ∨ q', 'p Δ q'])] }),
    },
    // En el mundo (docs/teoria.md, 4k): los interruptores en serie y en paralelo. C. E. Shannon, «A Symbolic Analysis of
    // Relay and Switching Circuits», Transactions of the AIEE 57 (1938), mostró que los circuitos de interruptores se
    // calculan con el álgebra de la lógica: dos contactos en serie dejan pasar solo si los dos están cerrados y, en
    // paralelo, si alguno lo está. Sin la caja de la Predice.
    mundo: {
      hecho: 'Dos interruptores hacen un «y» o un «o»',
      parrafos: [
        'En 1938, el ingeniero Claude Shannon mostró que un circuito de interruptores se puede calcular con estas mismas reglas. Con dos interruptores puestos uno tras otro, en serie, el foco prende solo si los dos están cerrados: es una conjunción.',
        'Con los dos interruptores puestos lado a lado, en paralelo, la corriente tiene dos caminos para llegar al foco. Los circuitos de una calculadora o de un celular combinan millones de conexiones de estas dos clases.',
      ],
      pregunta: {
        texto: 'En el circuito en paralelo, ¿en qué caso el foco queda apagado?',
        opciones: [
          { id: 'c', texto: 'Solo cuando los dos interruptores están abiertos', correcta: true },
          { id: 'uno', texto: 'Cuando uno de los dos interruptores está abierto', error: 'L-YO', siFuera: 'Así pasa en serie, donde la corriente tiene que cruzar los dos. En paralelo queda el otro camino: con un interruptor cerrado, el foco prende.' },
          { id: 'dos', texto: 'Cuando los dos interruptores están cerrados', error: 'L-OR', siFuera: 'Es cierto que con uno cerrado ya prende. Pero con los dos cerrados hay dos caminos y el foco prende igual: esta disyunción admite las dos.' },
        ],
        porque: 'El paralelo es una disyunción: la corriente pasa por un camino o por el otro. Una disyunción solo es falsa cuando sus dos partes son falsas: los dos interruptores abiertos.',
      },
      fuente: 'C. E. Shannon (1938), «A Symbolic Analysis of Relay and Switching Circuits», Transactions of the AIEE, vol. 57.',
    },
    ejemplos: null,
    resuelve: resuelveDe('conectivos'),
    // Ahora tú, por tipos (semilla % 3): 0 tres fórmulas con ∧, ∨ y Δ en un caso · 1 de una fórmula que se sabe V o F a
    // los valores de p y q · 2 de la frase («pero», «ni… ni…», «o… o…») a la fórmula (nivel de examen).
    ahoraTu: ahoraDe('conectivos', 'Cada conectivo tiene su propia regla.'),
  };

  // ---------- Ejemplos resueltos de «Los conectivos “y” y “o”» ----------
  // Cada valor lo calcula val() al cargar; aparte, en scratchpad aritmetica/ejemplos.py.
  // 1 → F · 2 → V · 3 → V · 4 → F · 5 → no pasa · 6 → F · 7 → p ∧ ~q · 8 → ~p ∧ ~q · 9 → F · 10 → p = F, q = V ·
  // 11 → F, V, F (B) · 12 → (p ∨ q) ∧ ~r (D) · 13 → A, C y D (A) · 14 → V, F, V (E) · 15 → p Δ q, y vale F (C).
  comprobar('ejemplos de la idea 2', [[val('p ∧ q', 'VF'), 'F'], [val('p ∨ q', 'FV'), 'V'], [val('p ∨ q', 'VV'), 'V'], [val('p Δ q', 'VV'), 'F'], [val('~p ∨ q', 'VF'), 'F'],
    [[val('p ∧ q', 'VF'), val('p ∨ ~q', 'VF'), val('~p Δ q', 'VF')].join(', '), 'F, V, F'], [['VV', 'FV', 'VF', 'FF'].map(s => val('p ∨ ~q', s)).join(''), 'VFVV'],
    [M.filas(['p', 'q', 'r']).filter(v => val('(p ∧ ~q) ∧ r', v) === 'V').map(v => `${VF(v.p)}${VF(v.q)}${VF(v.r)}`).join(), 'VFV'],
    [M.filas(['p', 'q']).filter(v => val('p ∨ ~q', v) === 'F').map(v => `${VF(v.p)}${VF(v.q)}`).join(), 'FV'], [val('p ∨ q', 'VF'), 'V'], [val('p ∨ q', 'FF'), 'F']]);
  const EJEMPLOS_CON = [
    ejemplo({ nivel: 1, titulo: 'Una conjunción',
      enunciado: ['Si ', P, ' es V y ', Q, ' es F, ¿cuánto vale ', ...fx('p ∧ q'), '?'],
      datos: [D_Y],
      solucion: [{ texto: 'La conjunción pide que las dos partes sean V, y una es F.', ecuacion: [`${cuenta('p ∧ q', 'VF')} = `, F(val('p ∧ q', 'VF'))] }],
      respuesta: [...fx('p ∧ q'), ' = ', F(val('p ∧ q', 'VF'))] }),
    ejemplo({ nivel: 1, titulo: 'Una disyunción',
      enunciado: ['Si ', P, ' es F y ', Q, ' es V, ¿cuánto vale ', ...fx('p ∨ q'), '?'],
      datos: [D_O],
      solucion: [{ texto: 'A la disyunción le basta una parte V, y aquí q lo es.', ecuacion: [`${cuenta('p ∨ q', 'FV')} = `, F(val('p ∨ q', 'FV'))] }],
      respuesta: [...fx('p ∨ q'), ' = ', F(val('p ∨ q', 'FV'))] }),
    ejemplo({ nivel: 1, titulo: 'Las dos verdaderas',
      enunciado: ['Si ', P, ' es V y ', Q, ' es V, ¿cuánto vale ', ...fx('p ∨ q'), '?'],
      datos: [D_O],
      solucion: [{ texto: 'La disyunción solo es F cuando sus dos partes son F. Con las dos V también se cumple.', ecuacion: [`${cuenta('p ∨ q', 'VV')} = `, F(val('p ∨ q', 'VV'))] }],
      respuesta: [...fx('p ∨ q'), ' = ', F(val('p ∨ q', 'VV'))] }),
    ejemplo({ nivel: 1, titulo: 'Solo una de las dos',
      enunciado: ['Si ', P, ' es V y ', Q, ' es V, ¿cuánto vale ', ...fx('p Δ q'), '?'],
      datos: [D_X],
      solucion: [{ texto: 'La disyunción exclusiva pide valores distintos, y aquí los dos son iguales.', ecuacion: [`${cuenta('p Δ q', 'VV')} = `, F(val('p Δ q', 'VV'))] }],
      respuesta: [...fx('p Δ q'), ' = ', F(val('p Δ q', 'VV'))] }),
    ejemplo({ nivel: 1, titulo: 'Leer un cartel',
      enunciado: 'El cartel dice: «Pasa la caja que tiene etiqueta y sello». Esta caja tiene etiqueta y no tiene sello. ¿Pasa?',
      datos: [D_Y], figura: fig({ escenas: [cartel('Pasa la caja que tiene', 'etiqueta y sello'), cajasE([{ etiqueta: true, sello: false }])] }),
      solucion: [{ texto: ['El cartel es una conjunción: ', P, ' («tiene etiqueta») es V y ', Q, ' («tiene sello») es F.'], ecuacion: [`${cuenta('p ∧ q', 'VF')} = `, F(val('p ∧ q', 'VF'))] }],
      respuesta: [F('No pasa')] }),
    ejemplo({ nivel: 2, titulo: 'Con una negación',
      enunciado: ['Si ', P, ' es V y ', Q, ' es F, ¿cuánto vale ', ...fx('~p ∨ q'), '?'],
      datos: [D_O, D_NEG],
      solucion: [{ texto: ['Primero la negación: ', P, ' es V, así que ~', P, ' es F.'], ecuacion: ['~', P, ' = F'] },
        { texto: 'Después la disyunción, con sus dos partes F:', ecuacion: [`${cuenta('~p ∨ q', 'VF')} = `, F(val('~p ∨ q', 'VF'))] }],
      respuesta: [...fx('~p ∨ q'), ' = ', F(val('~p ∨ q', 'VF'))] }),
    ejemplo({ nivel: 2, titulo: 'De la frase a la fórmula',
      enunciado: ['Sean ', P, ': «Julia lleva lonchera» y ', Q, ': «Julia lleva termo». Escribe con símbolos: «Julia lleva lonchera, pero no lleva termo».'],
      datos: [D_Y, D_NEG],
      solucion: [{ texto: '«Pero» afirma las dos partes, igual que «y»: es una conjunción.' },
        { texto: ['La primera parte es ', P, '. La segunda dice «no lleva termo»: es ~', Q, '.'], ecuacion: [F('p ∧ ~q')] }],
      respuesta: [F('p ∧ ~q')] }),
    ejemplo({ nivel: 2, titulo: 'Ni lo uno ni lo otro',
      enunciado: ['Sean ', P, ': «el museo abre hoy» y ', Q, ': «el museo cobra entrada». Escribe con símbolos: «El museo ni abre hoy ni cobra entrada».'],
      datos: [D_Y, D_NEG],
      solucion: [{ texto: '«Ni… ni…» niega las dos partes y afirma las dos negaciones juntas: no abre hoy y no cobra entrada.', ecuacion: [F('~p ∧ ~q')] }],
      respuesta: [F('~p ∧ ~q')] }),
    ejemplo({ nivel: 2, titulo: 'De una fórmula a otra',
      enunciado: ['Se sabe que ', ...fx('p ∧ q'), ' es V. ¿Cuánto vale ', ...fx('p Δ q'), '?'],
      datos: [D_Y, D_X],
      solucion: [{ texto: 'Una conjunción V obliga a que sus dos partes sean V.', ecuacion: [P, ' = V', SEP, Q, ' = V'] },
        { texto: 'Con valores iguales, la disyunción exclusiva no se cumple.', ecuacion: [`${cuenta('p Δ q', 'VV')} = `, F(val('p Δ q', 'VV'))] }],
      respuesta: [...fx('p Δ q'), ' = ', F(val('p Δ q', 'VV'))] }),
    ejemplo({ nivel: 2, titulo: 'Una disyunción falsa',
      enunciado: ['Se sabe que ', ...fx('p ∨ ~q'), ' es F. ¿Cuánto valen ', P, ' y ', Q, '?'],
      datos: [D_O, D_NEG],
      solucion: [{ texto: 'Una disyunción solo es F cuando sus dos partes son F.', ecuacion: [P, ' = F', SEP, '~', Q, ' = F'] },
        { texto: ['Si ~', Q, ' es F, ', Q, ' tiene el valor contrario.'], ecuacion: [P, ' = ', F('F'), SEP, Q, ' = ', F('V')] }],
      respuesta: [P, ' = ', F('F'), ' y ', Q, ' = ', F('V')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: B, D, A, E, C.
    ejemplo({ nivel: 3, titulo: 'Tres fórmulas, un caso',
      enunciado: ['Si ', P, ' es V y ', Q, ' es F, halla los valores de ', ...fx('p ∧ q'), ', ', ...fx('p ∨ ~q'), ' y ', ...fx('~p Δ q'), ', en ese orden.'],
      datos: [D_Y, D_O, D_X, D_NEG],
      alternativas: ['V, V, F', 'F, V, F', 'F, V, V', 'F, F, F', 'V, V, V'], correcta: 'F, V, F',
      solucion: [{ texto: ['Primero las negaciones: ~', P, ' es F y ~', Q, ' es V.'] },
        { texto: 'Después, cada conectivo con su regla.', ecuacion: [`${cuenta('p ∧ q', 'VF')} = `, F(val('p ∧ q', 'VF')), SEP, `${cuenta('p ∨ ~q', 'VF')} = `, F(val('p ∨ ~q', 'VF')), SEP, `${cuenta('~p Δ q', 'VF')} = `, F(val('~p Δ q', 'VF'))] }],
      explica: '**A** da V a la conjunción con una sola parte V: V, V, F; **C** no niega p en la tercera: F, V, V; **D** toma el «o» como «solo una»: F, F, F; **E** junta los errores de **A** y de **C**: V, V, V.',
      respuesta: [{ negrita: 'B' }, ', ', F('F, V, F')] }),
    ejemplo({ nivel: 3, titulo: 'Un cartel con tres condiciones',
      enunciado: ['Un cartel dice: «Pasa la caja que tiene etiqueta o sello, pero no tiene cinta». Con ', P, ': «tiene etiqueta», ', Q, ': «tiene sello» y r: «tiene cinta», ¿cuál es su fórmula?'],
      datos: [D_Y, D_O, D_NEG],
      alternativas: ['p ∨ (q ∧ ~r)', '(p ∧ q) ∧ ~r', '(p Δ q) ∧ ~r', '(p ∨ q) ∧ ~r', '~(p ∨ q) ∧ r'], correcta: '(p ∨ q) ∧ ~r',
      solucion: [{ texto: 'La coma parte la frase en dos: «tiene etiqueta o sello» y «no tiene cinta». «Pero» las une como una conjunción.' },
        { texto: 'La primera parte es una disyunción y va entre paréntesis; la segunda es una negación.', ecuacion: [F('(p ∨ q) ∧ ~r')] }],
      explica: '**A** junta «no tiene cinta» solo con el sello: una caja con etiqueta y cinta pasaría; **B** exige etiqueta y sello a la vez; **C** rechaza la caja que tiene las dos, y el cartel no dice «solo una»; **E** niega la primera parte y pide cinta.',
      respuesta: [{ negrita: 'D' }, ', ', F('(p ∨ q) ∧ ~r')] }),
    ejemplo({ nivel: 3, titulo: 'Qué cajas pasan',
      enunciado: 'El cartel dice: «Pasa la caja que tiene etiqueta o no tiene sello». ¿Cuáles de las cuatro cajas pasan?',
      datos: [D_O, D_NEG],
      figura: fig({ escenas: [cartel('Pasa la caja que tiene', 'etiqueta o no tiene sello'), cajasE([{ nombre: 'A', etiqueta: true, sello: true }, { nombre: 'B', etiqueta: false, sello: true }, { nombre: 'C', etiqueta: true, sello: false }, { nombre: 'D', etiqueta: false, sello: false }])] }),
      alternativas: ['A, C y D', 'A y C', 'Solo C', 'B y D', 'C y D'], correcta: 'A, C y D',
      solucion: [{ texto: ['El cartel es ', ...fx('p ∨ ~q'), ', con ', P, ': «tiene etiqueta» y ', Q, ': «tiene sello». Solo es F si las dos partes son F: sin etiqueta y con sello.'] },
        { texto: 'Esa es la caja B. Las otras tres cumplen alguna de las dos partes.', ecuacion: [`A: ${cuenta('p ∨ ~q', 'VV')} = ${val('p ∨ ~q', 'VV')}`, SEP, `B: ${cuenta('p ∨ ~q', 'FV')} = ${val('p ∨ ~q', 'FV')}`, SEP, `C: ${cuenta('p ∨ ~q', 'VF')} = ${val('p ∨ ~q', 'VF')}`, SEP, `D: ${cuenta('p ∨ ~q', 'FF')} = ${val('p ∨ ~q', 'FF')}`] }],
      explica: '**B** olvida la caja D, que pasa por no tener sello; **C** lee «etiqueta y sin sello», una conjunción; **D** deja pasar a la caja B, la única que no cumple ninguna parte; **E** rechaza la caja A porque cumple una sola parte, pero con una basta.',
      respuesta: [{ negrita: 'A' }, ', ', F('A, C y D')] }),
    ejemplo({ nivel: 3, titulo: 'Tres valores de una conjunción',
      enunciado: ['Se sabe que ', ...fx('(p ∧ ~q) ∧ r'), ' es V. Halla los valores de ', P, ', ', Q, ' y r, en ese orden.'],
      datos: [D_Y, D_NEG],
      alternativas: ['V, V, V', 'F, V, F', 'V, F, F', 'F, F, V', 'V, F, V'], correcta: 'V, F, V',
      solucion: [{ texto: 'Una conjunción V obliga a que cada una de sus partes sea V: el paréntesis y r.', ecuacion: [...fx('p ∧ ~q'), ' = V', SEP, 'r = V'] },
        { texto: ['El paréntesis es otra conjunción V: ', P, ' es V y ~', Q, ' es V, así que ', Q, ' es F.'], ecuacion: [P, ' = ', F('V'), SEP, Q, ' = ', F('F'), SEP, 'r = ', F('V')] }],
      explica: '**A** no aplica el ~ a q: V, V, V; **B** da a cada letra el valor contrario: F, V, F; **C** deja r en F, como si bastara el paréntesis: V, F, F; **D** deja p en F, como si en el paréntesis bastara una parte: F, F, V.',
      respuesta: [{ negrita: 'E' }, ', ', F('V, F, V')] }),
    ejemplo({ nivel: 3, titulo: 'Simbolizar y evaluar',
      enunciado: ['En la piscina: «O muestras tu carné o pagas la entrada, pero no las dos cosas». Renzo mostró carné y también pagó. Con ', P, ': «muestra carné» y ', Q, ': «paga entrada», ¿cuál es la fórmula y cuánto vale?'],
      datos: [D_O, D_X],
      alternativas: ['p ∨ q, y vale V', 'p ∧ q, y vale V', 'p Δ q, y vale F', 'p Δ q, y vale V', 'p ∨ q, y vale F'], correcta: 'p Δ q, y vale F',
      solucion: [{ texto: '«O… o…, pero no las dos cosas» es la disyunción exclusiva.', ecuacion: [F('p Δ q')] },
        { texto: ['Renzo hizo las dos cosas: ', P, ' es V y ', Q, ' es V. Con valores iguales, la exclusiva es F.'], ecuacion: [`${cuenta('p Δ q', 'VV')} = `, F(val('p Δ q', 'VV'))] }],
      explica: '**A** usa el «o» que admite las dos; **B** lee la regla como «carné y entrada»; **D** escribe bien la fórmula, pero le da V con las dos partes V; **E** usa ∨ y además le da F con las dos partes V.',
      respuesta: [{ negrita: 'C' }, ', ', F('p Δ q, y vale F')] }),
  ];
  conectivos.ejemplos = EJEMPLOS_CON;

