  // ====================================================================================================================
  // ---------- Idea 3: el condicional ----------
  // Objeto de la primera pantalla: el cartel «Si la caja tiene etiqueta, entonces tiene sello» y las cajas del turno.
  // Cambia: el sello de cada caja. · Permanece: las tres tienen etiqueta. · Progresa: la lectura (qué cajas incumplen).
  // · Se reserva: la caja sin etiqueta (Predice). · Debe verse: el cartel solo se incumple con etiqueta y sin sello.
  const CARTEL_SI = ['Si la caja tiene etiqueta,', 'entonces tiene sello'];
  const turno = v => ['a', 'b', 'c'].map(k => ({ nombre: k.toUpperCase(), etiqueta: true, sello: v[k] === 'si' }));
  const cumpleSi = c => val('p → q', { p: c.etiqueta, q: c.sello }) === 'V';
  const selloCtl = (id, inicio) => ({ id, etiqueta: `Caja ${id.toUpperCase()}`, color: 'c-i', opciones: [{ valor: 'si', texto: 'con sello' }, { valor: 'no', texto: 'sin sello' }], inicio });
  const condicional = {
    id: 'condicional',
    titulo: 'El condicional',
    pregunta: '¿Cuándo no se cumple una frase del tipo «si…, entonces…»?',
    temas: ['Conectivos lógicos'],
    pieza: PZ,
    aprendizaje: 'p → q solo es falsa con p verdadera y q falsa; no dice lo mismo que q → p; p ↔ q pide el mismo valor.',
    actividad: 'Revisar qué cajas del turno incumplen el cartel «si tiene etiqueta, entonces tiene sello».',
    // Lee: el cartel, sus dos partes y la flecha. No dice qué pasa con una caja que no tiene etiqueta (eso es la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Un cartel con condición', texto: 'En la mesa de control de la agencia hay un cartel nuevo: «Si la caja tiene etiqueta, entonces tiene sello». La encargada revisa las cajas del turno, una por una, para ver si alguna incumple el cartel.',
          pieza: PZ, dibujo: fig({ escenas: [cartel(...CARTEL_SI), cajasE([{ etiqueta: true, sello: true }])] }) },
        { titulo: 'Dos partes y una flecha', texto: 'El cartel une dos proposiciones: p, «la caja tiene etiqueta», y q, «la caja tiene sello». Se escribe con una flecha, p → q, y se lee «si p, entonces q».',
          ecuacion: [...fx('p → q')] },
        { titulo: 'Qué mirar al jugar', texto: 'Las tres cajas de este turno llegaron con etiqueta. Ponle o quítale el sello a cada una y mira la lectura, que dice qué cajas incumplen el cartel.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Las tres cajas de este turno tienen etiqueta. Ponles o quítales el sello y mira cuáles incumplen el cartel.',
      mision: {
        texto: 'Haz que la caja B sea la única que incumple el cartel.',
        logrado: v => v.a === 'si' && v.b === 'no' && v.c === 'si',
        bien: ['Listo: B tiene etiqueta y le falta el sello. Las otras dos cumplen.'],
        pista: 'Deja sin sello solo a la caja B.',
      },
      voz: 'Todas tienen etiqueta: mira qué cambia con el sello.',
      leyenda: [
        { s: O('etiqueta'), t: 'el rectángulo naranja de la caja' },
        { s: I('sello'), t: 'el círculo turquesa con un visto' },
      ],
      controles: [selloCtl('a', 'no'), selloCtl('b', 'no'), selloCtl('c', 'si')],
      dibujo: v => fig({ escenas: [cartel(...CARTEL_SI), cajasE(turno(v).map(c => Object.assign({}, c, { marca: cumpleSi(c) ? 'cumple' : 'incumple' })))] }),
      lectura: v => { const mal = turno(v).filter(c => !cumpleSi(c)).map(c => c.nombre); return mal.length === 0 ? ['Ninguna caja incumple el cartel'] : [mal.length === 1 ? `Incumple ${mal[0]}: tiene ` : `Incumplen ${mal.slice(0, -1).join(', ')} y ${mal[mal.length - 1]}: tienen `, O('etiqueta'), ' y no ', I('sello')]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Llega una caja sin etiqueta, pero con sello. ¿Incumple el cartel «Si la caja tiene etiqueta, entonces tiene sello»?',
      datos: ['Cartel: «Si la caja tiene etiqueta, entonces tiene sello».', 'La caja nueva: sin etiqueta y con sello.'],
      voz: 'En el juego, todas las cajas tenían etiqueta. Esta no.',
      opciones: [
        { id: 'c', texto: 'No lo incumple: para esta caja, el cartel es verdadero', correcta: true },
        { id: 'conv', texto: 'Sí lo incumple: una caja con sello debe tener etiqueta', error: 'L-CONV', siFuera: 'Eso pediría otro cartel: «si tiene sello, entonces tiene etiqueta». El de la mesa va en un solo sentido, de la etiqueta al sello.' },
        { id: 'ant', texto: 'No se puede decir: sin etiqueta, el cartel no vale', error: 'L-ANT', siFuera: 'Es cierto que esta caja no cumple la condición del cartel. Pero el cartel sigue siendo una proposición: tiene valor de verdad en todos los casos, también en este.' },
        { id: 'caus', texto: 'Sí lo incumple: sin etiqueta no pudo ganarse el sello', error: 'L-CAUS', siFuera: 'El cartel no dice de dónde sale el sello ni que la etiqueta lo produzca. Solo descarta un caso: tener etiqueta y no tener sello.' },
      ],
      dibujo: fig({ escenas: [cartel(...CARTEL_SI), cajasE([{ nombre: 'la caja nueva', etiqueta: false, sello: true }])] }),
      revelar: fig({ escenas: [cartel(...CARTEL_SI), cajasE([{ nombre: 'la caja nueva', etiqueta: false, sello: true, marca: { t: 'no lo incumple', papel: 'seguro' } }])] }),
      coincide: 'Coincide: el cartel solo se incumple con etiqueta y sin sello.',
      noCoincide: 'Revisemos: ¿cuál es la única caja que el cartel descarta?',
    },
    mira: {
      pieza: PZ,
      datos: { escenas: [
        cajasE([{ nombre: 'A', etiqueta: true, sello: true, marca: { t: 'cumple', desde: 1 } }, { nombre: 'B', etiqueta: true, sello: false, marca: { t: 'incumple', desde: 1 } },
          { nombre: 'C', etiqueta: false, sello: true, marca: { t: 'cumple', papel: 'seguro', desde: 2 } }, { nombre: 'D', etiqueta: false, sello: false, marca: { t: 'cumple', papel: 'seguro', desde: 2 } }]),
        tablaE(['p', 'q'], ['p → q', 'q → p', 'p ↔ q'], { celda: (i, k, x) => ({ t: x, desde: k === 0 ? (i < 2 ? 1 : 2) : k + 2 }) })] },
      voz: 'Un condicional solo falla de una manera.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con etiqueta y con sello, la caja A cumple el cartel. Con etiqueta y sin sello, la caja B lo incumple: ahí p → q es F.', ecuacion: [`V → V = ${val('p → q', 'VV')}`, SEP, `V → F = ${val('p → q', 'VF')}`] },
        { estado: { corte: 2 }, texto: 'Sin etiqueta, la condición no se da: una caja así no puede incumplir el cartel, tenga sello o no. En esos dos casos p → q es V.', ecuacion: ['F → V = ', F(val('p → q', 'FV')), SEP, 'F → F = ', F(val('p → q', 'FF'))] },
        { estado: { corte: 3 }, texto: 'p es el antecedente y q, el consecuente. Si cambian de lugar sale otro cartel, q → p, la recíproca, que falla en otra fila: en la de la caja C.', ecuacion: [`F → V = ${val('p → q', 'FV')}`, SEP, `V → F = ${val('q → p', 'FV')}`] },
        { estado: { corte: 4 }, texto: '«p si y solo si q» se escribe p ↔ q: es el bicondicional, y pide los dos sentidos a la vez. Es V cuando p y q tienen el mismo valor.', ecuacion: [`V ↔ V = ${val('p ↔ q', 'VV')}`, SEP, `F ↔ F = ${val('p ↔ q', 'FF')}`] },
      ],
    },
    regla: {
      texto: 'El condicional p → q («si p, entonces q») solo es F cuando el antecedente p es V y el consecuente q es F. Su recíproca, q → p, es otra proposición. «q, si p» y «q, ya que p» también son p → q. El bicondicional p ↔ q («p si y solo si q») es V cuando p y q valen lo mismo.',
      ecuacion: [`V → F = ${val('p → q', 'VF')}`, SEP, `F → V = ${val('p → q', 'FV')}`, SEP, `F → F = ${val('p → q', 'FF')}`, SEP, `F ↔ F = ${val('p ↔ q', 'FF')}`],
      condicion: 'p y q son proposiciones. El condicional no dice que p cause q ni que pase antes: solo descarta el caso de p verdadera con q falsa.',
      voz: 'Busca el caso que el condicional descarta.',
      dibujo: fig({ escenas: [tablaE(['p', 'q'], ['p → q', 'q → p', 'p ↔ q'])] }),
    },
    // En el mundo (docs/teoria.md, 4k): la tarea de las cuatro cartas de Wason. Búsqueda web (10 dic): P. C. Wason la
    // presentó en 1966 («Reasoning», en New Horizons in Psychology) con vocales y números pares, y la estudió en
    // «Reasoning about a rule», Quarterly Journal of Experimental Psychology 20 (1968); los resúmenes de esos estudios y
    // de sus repeticiones dan menos del 10 % de respuestas correctas. Se dice con cautela («cerca de», «por ejemplo»).
    mundo: {
      hecho: 'Cuatro cartas que casi todos voltean mal',
      parrafos: [
        'En 1966, el psicólogo Peter Wason puso sobre una mesa cuatro cartas, cada una con una letra en una cara y un número en la otra. Se veían, por ejemplo, una E, una K, un 4 y un 7, y la regla era: «Si una carta tiene vocal, entonces tiene número par».',
        'Wason pidió voltear solo las cartas necesarias para saber si la regla se cumplía en esas cuatro. En sus estudios y en los que repitieron la prueba, menos de una de cada diez personas eligió bien.',
      ],
      pregunta: {
        texto: '¿Qué cartas hay que voltear para saber si la regla se cumple?',
        opciones: [
          { id: 'c', texto: 'La E y el 7', correcta: true },
          { id: 'conv', texto: 'La E y el 4', error: 'L-CONV', siFuera: 'Voltear la E está bien. Pero el 4 no puede romper la regla: si detrás hay una consonante, la regla no decía nada de las consonantes.' },
          { id: 'solo', texto: 'Solo la E', error: 'LP-COND-MITAD', siFuera: 'Voltear la E está bien: con un impar detrás, la regla falla. Pero falta el 7: si detrás tiene una vocal, también es una vocal con un número impar.' },
          { id: 'todas', texto: 'Las cuatro cartas', error: 'L-ANT', siFuera: 'Así se sabría, pero se pide voltear solo las necesarias. La K y el 4 no pueden esconder una vocal con un número impar.' },
        ],
        porque: 'La regla solo falla con el antecedente V y el consecuente F: una vocal con un número impar. Ese caso solo puede esconderse detrás de la E o detrás del 7.',
      },
      fuente: 'P. C. Wason (1966), «Reasoning», en New Horizons in Psychology; y (1968), Quarterly Journal of Experimental Psychology, 20.',
    },
    ejemplos: null,
    resuelve: resuelveDe('condicional'),
    // Ahora tú, por tipos (semilla % 3): 0 tres fórmulas con → y ↔ en un caso · 1 de la frase («q, si p», «ya que», «si y
    // solo si») a la fórmula · 2 un condicional que se sabe falso: los tres valores (San Marcos 2020-I y 2023-I).
    ahoraTu: ahoraDe('condicional', '¿Qué queda a cada lado de la flecha?'),
  };

  // ---------- Ejemplos resueltos de «El condicional» ----------
  // Cada valor lo calcula val() al cargar; aparte, en scratchpad aritmetica/ejemplos.py.
  // 1 → F · 2 → V · 3 → no se cumplió · 4 → antecedente «el agua hierve» · 5 → V · 6 → V y F · 7 → p → q · 8 → q → p ·
  // 9 → F · 10 → sí se cumple · 11 → V, V, F (E) · 12 → V, V, F (C) · 13 → p → q (B) · 14 → (p ∧ q) → r (D) · 15 → F, V, V (A).
  comprobar('ejemplos de la idea 3', [[val('p → q', 'VF'), 'F'], [val('p → q', 'FF'), 'V'], [val('p ↔ q', 'FF'), 'V'], [val('p → q', 'FV') + val('q → p', 'FV'), 'VF'], [val('p → ~q', 'VV'), 'F'],
    [M.filas(['p', 'q', 'r']).filter(v => val('(p ∧ q) → r', v) === 'F').map(v => `${VF(v.p)}${VF(v.q)}${VF(v.r)}`).join(), 'VVF'],
    [[val('~p → q', 'VV'), val('q → p', 'VV'), val('p ↔ ~q', 'VV')].join(', '), 'V, V, F'],
    [M.filas(['p', 'q', 'r']).filter(v => val('~p → (q ∨ r)', v) === 'F').map(v => `${VF(v.p)}${VF(v.q)}${VF(v.r)}`).join(), 'FFF'],
    [[val('p ∨ q', 'FF'), val('q → r', { q: false, r: false }), 'V'].join(', '), 'F, V, V'], [20 % 10 === 5, false], [20 % 5, 0]]);
  const EJEMPLOS_COND = [
    ejemplo({ nivel: 1, titulo: 'El caso que falla',
      enunciado: ['Si ', P, ' es V y ', Q, ' es F, ¿cuánto vale ', ...fx('p → q'), '?'],
      datos: [D_SI],
      solucion: [{ texto: 'Antecedente V y consecuente F: es justo el caso que el condicional descarta.', ecuacion: [`${cuenta('p → q', 'VF')} = `, F(val('p → q', 'VF'))] }],
      respuesta: [...fx('p → q'), ' = ', F(val('p → q', 'VF'))] }),
    ejemplo({ nivel: 1, titulo: 'Antecedente falso',
      enunciado: ['Si ', P, ' es F y ', Q, ' es F, ¿cuánto vale ', ...fx('p → q'), '?'],
      datos: [D_SI],
      solucion: [{ texto: 'El condicional solo es F con antecedente V y consecuente F. Aquí el antecedente es F: no es ese caso.', ecuacion: [`${cuenta('p → q', 'FF')} = `, F(val('p → q', 'FF'))] }],
      respuesta: [...fx('p → q'), ' = ', F(val('p → q', 'FF'))] }),
    ejemplo({ nivel: 1, titulo: 'Lo que dijo el profesor',
      enunciado: 'El profesor dijo: «Si todo el salón entrega la tarea, entonces hay salida al patio». Todos entregaron y no hubo salida. ¿Se cumplió lo que dijo?',
      datos: [D_SI],
      solucion: [{ texto: 'El antecedente, «todo el salón entrega la tarea», es V. El consecuente, «hay salida al patio», es F.', ecuacion: [`V → F = `, F(val('p → q', 'VF'))] }],
      respuesta: [F('No se cumplió')] }),
    ejemplo({ nivel: 1, titulo: 'Las dos partes',
      enunciado: 'En «Si el agua hierve, entonces sale vapor», ¿cuál es el antecedente y cuál es el consecuente?',
      datos: [D_ANT],
      solucion: [{ texto: 'El antecedente es la condición, lo que va después de «si». El consecuente es lo que va después de «entonces».' }],
      respuesta: ['Antecedente: ', F('«el agua hierve»'), '; consecuente: ', F('«sale vapor»')] }),
    ejemplo({ nivel: 1, titulo: 'Un bicondicional',
      enunciado: ['Si ', P, ' es F y ', Q, ' es F, ¿cuánto vale ', ...fx('p ↔ q'), '?'],
      datos: [D_SII],
      solucion: [{ texto: 'Las dos partes tienen el mismo valor, aunque ese valor sea F.', ecuacion: [`${cuenta('p ↔ q', 'FF')} = `, F(val('p ↔ q', 'FF'))] }],
      respuesta: [...fx('p ↔ q'), ' = ', F(val('p ↔ q', 'FF'))] }),
    ejemplo({ nivel: 2, titulo: 'Un condicional y su recíproca',
      enunciado: ['Si ', P, ' es F y ', Q, ' es V, halla los valores de ', ...fx('p → q'), ' y de su recíproca, ', ...fx('q → p'), '.'],
      datos: [D_SI],
      solucion: [{ texto: ['En ', ...fx('p → q'), ' el antecedente es F: el condicional es V.'], ecuacion: [`${cuenta('p → q', 'FV')} = `, F(val('p → q', 'FV'))] },
        { texto: ['En ', ...fx('q → p'), ' el antecedente es ', Q, ', que es V, y el consecuente es F.'], ecuacion: [`${cuenta('q → p', 'FV')} = `, F(val('q → p', 'FV'))] }],
      respuesta: [...fx('p → q'), ' = ', F('V'), ' y ', ...fx('q → p'), ' = ', F('F')] }),
    ejemplo({ nivel: 2, titulo: 'La condición al final',
      enunciado: ['Sean ', P, ': «Tomás estudia» y ', Q, ': «Tomás aprueba». Escribe con símbolos: «Tomás aprueba, si estudia».'],
      datos: [D_ANT, D_YAQUE],
      solucion: [{ texto: ['La condición es lo que va después de «si»: «estudia», que es ', P, '. Aunque esté al final de la frase, es el antecedente.'], ecuacion: [F('p → q')] }],
      respuesta: [F('p → q')] }),
    ejemplo({ nivel: 2, titulo: 'Con «ya que»',
      enunciado: ['Sean ', P, ': «el piso está mojado» y ', Q, ': «llovió». Escribe con símbolos: «El piso está mojado, ya que llovió».'],
      datos: [D_ANT, D_YAQUE],
      solucion: [{ texto: ['Lo que va después de «ya que» es el antecedente: «llovió», que es ', Q, '. La flecha sale de ', Q, ' y llega a ', P, '.'], ecuacion: [F('q → p')] }],
      respuesta: [F('q → p')] }),
    ejemplo({ nivel: 2, titulo: 'Con el consecuente negado',
      enunciado: ['Si ', P, ' es V y ', Q, ' es V, ¿cuánto vale ', ...fx('p → ~q'), '?'],
      datos: [D_SI, D_NEG],
      solucion: [{ texto: ['Primero la negación: ', Q, ' es V, así que ~', Q, ' es F.'] },
        { texto: 'Queda antecedente V y consecuente F.', ecuacion: [`${cuenta('p → ~q', 'VV')} = `, F(val('p → ~q', 'VV'))] }],
      respuesta: [...fx('p → ~q'), ' = ', F(val('p → ~q', 'VV'))] }),
    ejemplo({ nivel: 2, titulo: 'Un número que no termina en 5',
      enunciado: 'Regla: «Si un número termina en 5, entonces es múltiplo de 5». Para el número 20, ¿el condicional es V o F?',
      datos: [D_SI],
      solucion: [{ texto: '20 no termina en 5: el antecedente es F. El consecuente, «20 es múltiplo de 5», es V.' },
        { texto: 'Con el antecedente F, el condicional es V: el 20 no contradice la regla.', ecuacion: ['F → V = ', F(val('p → q', 'FV'))] }],
      respuesta: [F('V')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: E, C, B, D, A.
    ejemplo({ nivel: 3, titulo: 'Un condicional falso',
      enunciado: ['Se sabe que ', ...fx('(p ∧ q) → r'), ' es F. Halla los valores de ', P, ', ', Q, ' y r, en ese orden.'],
      datos: [D_SI, D_Y],
      alternativas: ['F, F, V', 'V, V, V', 'V, F, F', 'F, F, F', 'V, V, F'], correcta: 'V, V, F',
      solucion: [{ texto: 'Un condicional solo es F con el antecedente V y el consecuente F.', ecuacion: [...fx('p ∧ q'), ' = V', SEP, 'r = F'] },
        { texto: 'El antecedente es una conjunción V: sus dos partes son V.', ecuacion: [P, ' = ', F('V'), SEP, Q, ' = ', F('V'), SEP, 'r = ', F('F')] }],
      explica: '**A** da a cada letra el valor contrario: con esos valores el condicional es V; **B** deja r en V, y V → V es V; **C** deja q en F: el antecedente sería F y el condicional, V; **D** hace F las tres: el antecedente también sería F.',
      respuesta: [{ negrita: 'E' }, ', ', F('V, V, F')] }),
    ejemplo({ nivel: 3, titulo: 'Tres fórmulas con flecha',
      enunciado: ['Si ', P, ' es V y ', Q, ' es V, halla los valores de ', ...fx('~p → q'), ', ', ...fx('q → p'), ' y ', ...fx('p ↔ ~q'), ', en ese orden.'],
      datos: [D_SI, D_SII, D_NEG],
      alternativas: ['V, V, V', 'F, V, F', 'V, V, F', 'F, F, V', 'F, V, V'], correcta: 'V, V, F',
      solucion: [{ texto: ['Primero las negaciones: ~', P, ' es F y ~', Q, ' es F.'] },
        { texto: 'Después, cada flecha con su regla.', ecuacion: [`${cuenta('~p → q', 'VV')} = `, F(val('~p → q', 'VV')), SEP, `${cuenta('q → p', 'VV')} = `, F(val('q → p', 'VV')), SEP, `${cuenta('p ↔ ~q', 'VV')} = `, F(val('p ↔ ~q', 'VV'))] }],
      explica: '**A** no aplica las negaciones: V, V, V; **B** da F al condicional de antecedente F: F, V, F; **D** escribe el valor contrario en las tres: F, F, V; **E** junta los errores de **B** y de **A**: F, V, V.',
      respuesta: [{ negrita: 'C' }, ', ', F('V, V, F')] }),
    ejemplo({ nivel: 3, titulo: 'Con «solo si»',
      enunciado: ['Sean ', P, ': «Valeria viaja» y ', Q, ': «Valeria tiene pasaje». ¿Qué fórmula dice lo mismo que «Valeria viaja solo si tiene pasaje»?'],
      datos: [D_SI, '«p solo si q»: no puede darse p sin que se dé q.'],
      alternativas: ['q → p', 'p → q', 'p ↔ q', 'p ∧ q', '~p → q'], correcta: 'p → q',
      solucion: [{ texto: ['La frase descarta un solo caso: que Valeria viaje sin tener pasaje. Es decir, ', P, ' verdadera con ', Q, ' falsa.'] },
        { texto: 'El condicional que es F justo en ese caso tiene a p de antecedente.', ecuacion: [F('p → q')] }],
      explica: '**A** dice «si tiene pasaje, entonces viaja», y puede tener pasaje y quedarse; **C** exige además ese otro sentido; **D** afirma que viaja y que tiene pasaje; **E** dice «si no viaja, entonces tiene pasaje».',
      respuesta: [{ negrita: 'B' }, ', ', F('p → q')] }),
    ejemplo({ nivel: 3, titulo: 'Un «ya que» con tres partes',
      enunciado: ['Sean ', P, ': «hay feria», ', Q, ': «se cierran las calles» y r: «los buses cambian de ruta». ¿Cuál es la fórmula de «Los buses cambian de ruta, ya que hay feria y se cierran las calles»?'],
      datos: [D_ANT, D_YAQUE, D_Y],
      alternativas: ['r → (p ∧ q)', '(p ∨ q) → r', 'r ↔ (p ∧ q)', '(p ∧ q) → r', '(r ∧ p) → q'], correcta: '(p ∧ q) → r',
      solucion: [{ texto: 'Lo que va después de «ya que» es el antecedente: «hay feria y se cierran las calles», una conjunción.', ecuacion: [...fx('p ∧ q')] },
        { texto: 'El consecuente es lo que se dijo primero: r.', ecuacion: [F('(p ∧ q) → r')] }],
      explica: '**A** pone la flecha en el orden en que se lee la frase; **B** cambia el «y» por «o»; **C** exige los dos sentidos, y la frase solo da uno; **E** corta la frase en la «y» y deja q de consecuente.',
      respuesta: [{ negrita: 'D' }, ', ', F('(p ∧ q) → r')] }),
    ejemplo({ nivel: 3, titulo: 'De un condicional falso a otras fórmulas',
      enunciado: ['Se sabe que ', ...fx('~p → (q ∨ r)'), ' es F. Halla los valores de ', ...fx('p ∨ q'), ', ', ...fx('q → r'), ' y ~r, en ese orden.'],
      datos: [D_SI, D_O, D_NEG],
      alternativas: ['F, V, V', 'V, V, F', 'F, F, V', 'V, F, V', 'V, V, V'], correcta: 'F, V, V',
      solucion: [{ texto: ['El condicional es F: el antecedente ~', P, ' es V y el consecuente es F. Una disyunción F tiene sus dos partes F.'], ecuacion: [P, ' = F', SEP, Q, ' = F', SEP, 'r = F'] },
        { texto: 'Con esos valores se halla cada fórmula.', ecuacion: ['F ∨ F = ', F(val('p ∨ q', 'FF')), SEP, 'F → F = ', F(val('p → q', 'FF')), SEP, '~F = ', F('V')] }],
      explica: '**B** da a cada letra el valor contrario: V, V, F; **C** da F al condicional de antecedente F: F, F, V; **D** toma q como V, como si bastara para hacer F la disyunción: V, F, V; **E** no aplica el ~ del antecedente y toma p como V: V, V, V.',
      respuesta: [{ negrita: 'A' }, ', ', F('F, V, V')] }),
  ];
  condicional.ejemplos = EJEMPLOS_COND;

