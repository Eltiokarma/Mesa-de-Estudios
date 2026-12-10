  // ====================================================================================================================
  // ---------- Idea 5: equivalencias y leyes lógicas ----------
  // Objeto de la primera pantalla: la nota «No es cierto que la caja tenga etiqueta y sello» y dos notas que intentan
  // decir lo mismo. Cambia: la caja y la nota. · Permanece: las tres notas hablan de la misma caja. · Progresa: la
  // lectura (la nota es verdadera o falsa). · Se reserva: la caja que tiene una cosa y no la otra (Predice). · Debe
  // verse: dos notas que coinciden en unos casos pueden separarse en otro.
  const NOTAS5 = {
    n: { t: ['No es cierto que la caja', 'tenga etiqueta y sello.'], f: '~(p ∧ q)', corto: 'No es cierto que tenga etiqueta y sello' },
    y: { t: ['La caja no tiene etiqueta', 'y no tiene sello.'], f: '~p ∧ ~q', corto: 'No tiene etiqueta y no tiene sello' },
    o: { t: ['La caja no tiene etiqueta', 'o no tiene sello.'], f: '~p ∨ ~q', corto: 'No tiene etiqueta o no tiene sello' },
  };
  const CAJAS5 = { d: { etiqueta: true, sello: true, que: ['Con ', O('etiqueta'), ' y con ', I('sello')] }, n: { etiqueta: false, sello: false, que: ['Sin ', O('etiqueta'), ' y sin ', I('sello')] } };
  const notaV = (k, c) => val(NOTAS5[k].f, { p: c.etiqueta, q: c.sello }) === 'V';
  const TRES = ['~(p ∧ q)', '~p ∧ ~q', '~p ∨ ~q'];
  const leyes = {
    id: 'de-morgan',
    titulo: 'Equivalencias y leyes lógicas',
    pregunta: '¿Cómo se niega una frase con «y» o con «o»?',
    temas: ['Leyes lógicas'],
    pieza: PZ,
    aprendizaje: 'Dos fórmulas son equivalentes si tienen la misma tabla; al negar un «y» sale un «o» con cada parte negada, y al revés.',
    actividad: 'Comparar tres notas que niegan «tiene etiqueta y sello» frente a la misma caja.',
    // Lee: la nota de la encargada y las dos propuestas. No dice cuál de las dos dice lo mismo (eso sale de la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Una nota que niega', texto: 'Una caja no pasó por la ventanilla 1, la que pide etiqueta y sello. La encargada escribe en su nota: «No es cierto que la caja tenga etiqueta y sello». Su compañero quiere decir lo mismo con otras palabras.',
          pieza: PZ, dibujo: fig({ escenas: [nota(...NOTAS5.n.t)] }) },
        { titulo: 'Dos propuestas', texto: 'Él propone dos notas. Una dice «La caja no tiene etiqueta y no tiene sello». La otra dice «La caja no tiene etiqueta o no tiene sello». Suenan parecido; falta ver si dicen lo mismo que la nota de la encargada.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige una caja y una de las tres notas: la lectura dice si la nota es verdadera o falsa para esa caja. Compara las tres notas frente a la misma caja.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Hay tres notas sobre la misma caja. Elige la caja y la nota, y mira si la nota es verdadera.',
      mision: {
        texto: 'Deja una caja para la que la nota de la encargada sea verdadera.',
        logrado: v => v.n === 'n' && notaV('n', CAJAS5[v.c]),
        bien: ['Listo: sin etiqueta y sin sello, la caja no tiene las dos cosas.'],
        pista: 'La nota de la encargada empieza con «No es cierto que».',
      },
      voz: 'Prueba las tres notas con la misma caja.',
      leyenda: [
        { s: O('etiqueta'), t: 'el rectángulo naranja de la caja' },
        { s: I('sello'), t: 'el círculo turquesa con un visto' },
      ],
      controles: [
        { id: 'c', etiqueta: 'Caja', opciones: [{ valor: 'd', texto: 'con etiqueta y con sello' }, { valor: 'n', texto: 'sin etiqueta y sin sello' }], inicio: 'd' },
        { id: 'n', etiqueta: 'Nota', opciones: Object.keys(NOTAS5).map(k => ({ valor: k, texto: NOTAS5[k].corto })), inicio: 'n' },
      ],
      dibujo: v => fig({ escenas: [nota(...NOTAS5[v.n].t), cajasE([{ etiqueta: CAJAS5[v.c].etiqueta, sello: CAJAS5[v.c].sello, marca: notaV(v.n, CAJAS5[v.c]) ? 'la nota es verdadera' : 'la nota es falsa' }])] }),
      lectura: v => [...CAJAS5[v.c].que, ': la nota es ', notaV(v.n, CAJAS5[v.c]) ? 'verdadera' : 'falsa'],
      minimo: 3,
    },
    predice: {
      pregunta: 'Llega una caja con etiqueta y sin sello. ¿Es verdadera la nota «No es cierto que la caja tenga etiqueta y sello»?',
      datos: ['La caja nueva: con etiqueta y sin sello.'],
      voz: 'En el juego, las cajas tenían las dos cosas o ninguna.',
      opciones: [
        { id: 'c', texto: 'Sí: la caja no tiene las dos cosas a la vez', correcta: true },
        { id: 'dem', texto: 'No: para eso tendrían que faltarle las dos cosas', error: 'L-DEM', siFuera: 'Así sería con la nota «no tiene etiqueta y no tiene sello». Esta niega la frase entera: basta que «etiqueta y sello» no se cumpla, y aquí falta el sello.' },
        { id: 'alc', texto: 'No: tiene etiqueta, y el «no» va con la etiqueta', error: 'L-ALC', siFuera: 'Leer con cuidado el «no» está bien. Pero «no es cierto que» va delante de toda la frase «tenga etiqueta y sello», no solo delante de la etiqueta.' },
        { id: 'yo', texto: 'No: con la etiqueta ya cumple «etiqueta y sello»', error: 'L-YO', siFuera: 'Tiene etiqueta, cierto. Pero una frase con «y» pide las dos cosas: sin sello, «etiqueta y sello» es falsa, y por eso su negación es verdadera.' },
      ],
      dibujo: fig({ escenas: [nota(...NOTAS5.n.t), cajasE([{ nombre: 'la caja nueva', etiqueta: true, sello: false }])] }),
      revelar: fig({ escenas: [nota(...NOTAS5.n.t), cajasE([{ nombre: 'la caja nueva', etiqueta: true, sello: false, marca: { t: 'la nota es verdadera', papel: 'seguro' } }])] }),
      coincide: 'Coincide: a la caja le falta el sello, así que no tiene las dos cosas.',
      noCoincide: 'Revisemos: ¿se cumple «etiqueta y sello» en esta caja?',
    },
    mira: {
      pieza: PZ,
      datos: { escenas: [tablaE(['p', 'q'], TRES, { fila: [1], celda: (i, k, x) => ({ t: x, desde: k + 1, papel: i === 1 && k === 0 ? 'seguro' : undefined, marco: i === 1 && k === 0 }) })] },
      voz: 'Una sola fila distinta ya separa a dos fórmulas.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La nota de la encargada es ~(p ∧ q): niega la conjunción entera. Para la caja con etiqueta y sin sello, la conjunción es F y su negación es V.', ecuacion: [`~(V ∧ F) = ~F = `, F(val('~(p ∧ q)', 'VF'))] },
        { estado: { corte: 2 }, texto: 'La nota «no tiene etiqueta y no tiene sello» es ~p ∧ ~q. Para esa misma caja es F, porque sí tiene etiqueta: no dice lo mismo que la primera.', ecuacion: [`${cuenta('~p ∧ ~q', 'VF')} = ${val('~p ∧ ~q', 'VF')}`] },
        { estado: { corte: 3 }, texto: 'La nota «no tiene etiqueta o no tiene sello» es ~p ∨ ~q. Coincide con la primera en las cuatro filas: son fórmulas equivalentes, y se escribe con ≡.', ecuacion: [...fx('~(p ∧ q) ≡ ~p ∨ ~q')] },
        { estado: { corte: 3 }, texto: 'Es una ley de De Morgan: al negar un «y», se niega cada parte y el «y» cambia a «o». Al negar un «o» pasa lo mismo, al revés.', ecuacion: [...fx('~(p ∨ q) ≡ ~p ∧ ~q')] },
      ],
    },
    regla: {
      texto: 'Dos fórmulas son equivalentes (≡) si tienen el mismo valor en todas las filas de su tabla. Leyes de De Morgan: al negar una conjunción o una disyunción, se niega cada parte y el conectivo cambia. El condicional equivale a «no p, o q». Para simplificar una fórmula, una parte se cambia por otra equivalente.',
      ecuacion: [...fx('~(p ∧ q) ≡ ~p ∨ ~q'), SEP, ...fx('~(p ∨ q) ≡ ~p ∧ ~q'), SEP, ...fx('p → q ≡ ~p ∨ q')],
      condicion: 'se comparan todas las filas: que dos fórmulas coincidan en algunas no las hace equivalentes. El ~ que va delante de un paréntesis niega todo lo que está adentro.',
      voz: 'Al negar, cambian las partes y también el conectivo.',
      dibujo: fig({ escenas: [tablaE(['p', 'q'], ['~(p ∧ q)', '~p ∨ ~q'])] }),
    },
    // En el mundo (docs/teoria.md, 4k): la memoria flash NAND. Búsqueda web (10 dic): Kioxia (antes Toshiba Memory), «The
    // History of Our Memory», dice que Fujio Masuoka creó en 1987 la primera memoria flash NAND; IEEE Spectrum («Chip
    // Hall of Fame: Toshiba NAND Flash Memory») cuenta lo mismo. NAND es «not and»: la compuerta que hace ~(p ∧ q).
    mundo: {
      hecho: 'La memoria de tu celular se llama NAND',
      parrafos: [
        'Las fotos y las aplicaciones de un celular se guardan en un chip de memoria flash de tipo NAND, que el ingeniero Fujio Masuoka presentó en 1987, cuando trabajaba en Toshiba. El nombre viene del inglés «not and», que quiere decir «no y».',
        'Una compuerta NAND es un circuito pequeño con dos entradas, p y q, que hace justo lo que dice la fórmula ~(p ∧ q). Da señal en su salida en todos los casos, salvo cuando sus dos entradas están encendidas.',
      ],
      pregunta: {
        texto: '¿Cuál de estas frases describe lo mismo que hace una compuerta NAND?',
        opciones: [
          { id: 'c', texto: 'Da señal si alguna de sus entradas está apagada', correcta: true },
          { id: 'dem', texto: 'Da señal solo si sus dos entradas están apagadas', error: 'L-DEM', siFuera: 'Eso sería ~p ∧ ~q, que pide las dos apagadas. La NAND es ~(p ∧ q): también da señal con una entrada encendida y la otra apagada.' },
          { id: 'alc', texto: 'Da señal si la primera está apagada y la segunda encendida', error: 'L-ALC', siFuera: 'Eso sería ~p ∧ q, que niega solo la primera entrada. En la NAND, el «no» va delante de toda la conjunción.' },
        ],
        porque: 'Por De Morgan, ~(p ∧ q) equivale a ~p ∨ ~q: «la primera está apagada o la segunda está apagada». Basta una entrada apagada para que haya señal.',
      },
      fuente: 'Kioxia (antes Toshiba Memory), «The History of Our Memory»: F. Masuoka y la primera memoria flash NAND, 1987.',
    },
    ejemplos: null,
    resuelve: resuelveDe('de-morgan'),
    // Ahora tú, por tipos (semilla % 3): 0 negar una frase con «y» o con «o» · 1 hallar la fórmula equivalente (condicional,
    // contrarrecíproca, De Morgan) · 2 simplificar con leyes lógicas (San Marcos 2026-I: nivel de examen).
    ahoraTu: ahoraDe('de-morgan', 'Compruébalo con un caso: ¿dan lo mismo?'),
  };

  // ---------- Ejemplos resueltos de «Equivalencias y leyes lógicas» ----------
  // Cada columna la calcula colu() al cargar; aparte, en scratchpad aritmetica/ejemplos.py.
  // 1 → no lápiz o no borrador · 2 → no amarillo y no blanco · 3 → ~p ∧ ~q · 4 → sí · 5 → no · 6 → V, F, V, V las dos ·
  // 7 → p ∧ ~q · 8 → V, F, V, V las dos · 9 → p ∨ ~q · 10 → «No llueve o llevo paraguas» · 11 → D · 12 → q (B) ·
  // 13 → q → p (C) · 14 → «Hay sol y no hace calor» (A) · 15 → p ∧ q (E).
  const igual = (a, b) => colu(a).join('') === colu(b).join('');
  comprobar('ejemplos de la idea 5', [[igual('~(p ∨ q)', '~p ∧ ~q'), true], [igual('p → q', '~p ∨ q'), true], [colu('p → q').join(', '), 'V, F, V, V'], [igual('~(p → q)', 'p ∧ ~q'), true],
    [igual('p → q', '~q → ~p'), true], [igual('~(~p ∧ q)', 'p ∨ ~q'), true], [igual('~(~p ∨ q)', 'p ∧ ~q'), true], [igual('(p → q) ∧ (~p → q)', 'q'), true], [igual('~p → q', 'p ∨ q'), true],
    [igual('p → q', 'q → p'), false], [igual('p → q', '~(p ∧ ~q)'), true], [igual('p → q', 'q ∨ ~p'), true], [igual('~[~p ∨ (p ∧ ~q)]', 'p ∧ q'), true], [igual('~p ∨ (p ∧ ~q)', '~p ∨ ~q'), true],
    [igual('~(p ∧ q)', '~p ∧ ~q'), false], [igual('~(p → q)', '~p → ~q'), false], [igual('~(p → q)', 'p → ~q'), false]]);
  const EJEMPLOS_LEY = [
    ejemplo({ nivel: 1, titulo: 'Negar un «y»',
      enunciado: 'Escribe la negación de «Sofía trajo lápiz y trajo borrador».',
      datos: [D_DM],
      solucion: [{ texto: 'Al negar un «y», se niega cada parte y el conectivo cambia a «o»: basta que le falte una de las dos cosas.', ecuacion: [...fx('~(p ∧ q) ≡ ~p ∨ ~q')] }],
      respuesta: [F('«Sofía no trajo lápiz o no trajo borrador»')] }),
    ejemplo({ nivel: 1, titulo: 'Negar un «o»',
      enunciado: 'Escribe la negación de «El taxi es amarillo o es blanco».',
      datos: [D_DM],
      solucion: [{ texto: 'Al negar un «o», se niega cada parte y el conectivo cambia a «y»: no puede cumplirse ninguna de las dos.', ecuacion: [...fx('~(p ∨ q) ≡ ~p ∧ ~q')] }],
      respuesta: [F('«El taxi no es amarillo y no es blanco»')] }),
    ejemplo({ nivel: 1, titulo: 'De Morgan con símbolos',
      enunciado: ['¿A qué fórmula sin paréntesis equivale ', ...fx('~(p ∨ q)'), '?'],
      datos: [D_DM],
      solucion: [{ texto: 'Se niega cada parte de la disyunción y el ∨ cambia a ∧.', ecuacion: [...fx('~(p ∨ q) ≡ '), F('~p ∧ ~q')] }],
      respuesta: [F('~p ∧ ~q')] }),
    ejemplo({ nivel: 1, titulo: 'Comparar dos columnas',
      enunciado: 'En la misma tabla, la columna de una fórmula es V, F, V, V y la de otra es V, F, V, V. ¿Son equivalentes?',
      datos: [D_EQ],
      solucion: [{ texto: 'Se comparan fila por fila: coinciden en las cuatro.' }],
      respuesta: [F('Sí'), ', son equivalentes'] }),
    ejemplo({ nivel: 1, titulo: 'Una fila basta',
      enunciado: 'En la misma tabla, la columna de una fórmula es V, F, F, V y la de otra es V, F, V, V. ¿Son equivalentes?',
      datos: [D_EQ],
      solucion: [{ texto: 'Coinciden en tres filas, pero en la tercera una vale F y la otra V. Una sola fila distinta ya las separa.' }],
      respuesta: [F('No'), ', difieren en la tercera fila'] }),
    ejemplo({ nivel: 2, titulo: 'El condicional sin flecha',
      enunciado: ['Comprueba con la tabla que ', ...fx('p → q'), ' y ', ...fx('~p ∨ q'), ' son equivalentes.'],
      datos: [D_EQ, D_SI, D_O],
      figura: fig(tablaE(['p', 'q'], ['p → q', '~p ∨ q'], { celda: () => '?' })),
      solucion: [{ texto: 'El condicional solo es F en la fila V, F.', ecuacion: [...fx('p → q'), `: ${colu('p → q').join(', ')}`] },
        { texto: ['La disyunción solo es F cuando ~', P, ' es F y ', Q, ' es F: en la misma fila V, F.'], ecuacion: [...fx('~p ∨ q'), ': ', F(colu('~p ∨ q').join(', '))] }],
      respuesta: ['Las dos columnas son ', F(colu('p → q').join(', '))] }),
    ejemplo({ nivel: 2, titulo: 'Negar un condicional',
      enunciado: ['¿A qué fórmula sin flecha y sin paréntesis equivale ', ...fx('~(p → q)'), '?'],
      datos: [D_CONDO, D_DM, '~(~p) ≡ p'],
      solucion: [{ texto: 'Primero se cambia el condicional por su disyunción.', ecuacion: [...fx('~(p → q) ≡ ~(~p ∨ q)')] },
        { texto: ['Después, De Morgan: se niega cada parte y el ∨ cambia a ∧. Negar ~', P, ' devuelve ', P, '.'], ecuacion: [...fx('~(~p ∨ q) ≡ '), F('p ∧ ~q')] }],
      respuesta: [F('p ∧ ~q')] }),
    ejemplo({ nivel: 2, titulo: 'La contrarrecíproca',
      enunciado: ['La contrarrecíproca de ', ...fx('p → q'), ' es ', ...fx('~q → ~p'), '. Comprueba con la tabla que son equivalentes.'],
      datos: [D_EQ, D_SI, D_NEG],
      solucion: [{ texto: 'El condicional solo es F en la fila V, F.', ecuacion: [...fx('p → q'), `: ${colu('p → q').join(', ')}`] },
        { texto: ['Su contrarrecíproca solo es F cuando ~', Q, ' es V y ~', P, ' es F: con ', Q, ' falsa y ', P, ' verdadera, la misma fila.'], ecuacion: [...fx('~q → ~p'), ': ', F(colu('~q → ~p').join(', '))] }],
      respuesta: ['Las dos columnas son ', F(colu('~q → ~p').join(', '))] }),
    ejemplo({ nivel: 2, titulo: 'Negar con una parte ya negada',
      enunciado: ['¿A qué fórmula sin paréntesis equivale ', ...fx('~(~p ∧ q)'), '?'],
      datos: [D_DM, '~(~p) ≡ p'],
      solucion: [{ texto: 'De Morgan: se niega cada parte y el ∧ cambia a ∨.', ecuacion: [...fx('~(~p ∧ q) ≡ ~(~p) ∨ ~q')] },
        { texto: 'Dos negaciones seguidas se anulan.', ecuacion: [...fx('~(~p) ∨ ~q ≡ '), F('p ∨ ~q')] }],
      respuesta: [F('p ∨ ~q')] }),
    ejemplo({ nivel: 2, titulo: 'Lo mismo, sin «si»',
      enunciado: 'Escribe una frase con «o» que diga lo mismo que «Si llueve, entonces llevo paraguas».',
      datos: [D_CONDO],
      solucion: [{ texto: ['Con ', P, ': «llueve» y ', Q, ': «llevo paraguas», la frase es ', ...fx('p → q'), ', que equivale a ', ...fx('~p ∨ q'), '.'] },
        { texto: ['Se lee ~', P, ' como «no llueve» y se une con «o».'] }],
      respuesta: [F('«No llueve o llevo paraguas»')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: D, B, C, A, E.
    ejemplo({ nivel: 3, titulo: 'Negar una frase con «no» adentro',
      enunciado: '¿Cuál es la negación de «Elías no fue al mercado o compró fruta»?',
      datos: [D_DM, '~(~p) ≡ p'],
      alternativas: ['Elías fue al mercado o no compró fruta', 'Elías no fue al mercado y no compró fruta', 'Elías fue al mercado y compró fruta', 'Elías fue al mercado y no compró fruta', 'Elías no fue al mercado y compró fruta'], correcta: 'Elías fue al mercado y no compró fruta',
      solucion: [{ texto: ['Con ', P, ': «fue al mercado» y ', Q, ': «compró fruta», la frase es ', ...fx('~p ∨ q'), '.'] },
        { texto: 'Al negarla, cada parte se niega y el «o» cambia a «y».', ecuacion: [...fx('~(~p ∨ q) ≡ '), F('p ∧ ~q')] }],
      explica: '**A** niega las partes y deja el «o»; **B** cambia el conectivo y niega solo la segunda parte; **C** cambia el conectivo y niega solo la primera; **E** cambia el conectivo y no niega ninguna parte.',
      respuesta: [{ negrita: 'D' }, ', ', F('«Elías fue al mercado y no compró fruta»')] }),
    ejemplo({ nivel: 3, titulo: 'Simplificar dos condicionales',
      enunciado: ['¿A cuál de estas fórmulas es equivalente ', ...fx('(p → q) ∧ (~p → q)'), '?'],
      datos: [D_CONDO, 'Distributiva: (p ∨ r) ∧ (q ∨ r) ≡ (p ∧ q) ∨ r', 'p ∧ ~p ≡ F   ·   F ∨ p ≡ p'],
      alternativas: ['p', 'q', 'p ∧ q', '~p ∨ q', 'p ∨ q'], correcta: 'q',
      solucion: [{ texto: 'Cada condicional se cambia por su disyunción.', ecuacion: [...fx('(~p ∨ q) ∧ (p ∨ q)')] },
        { texto: ['Las dos disyunciones comparten a ', Q, ': por la ley distributiva, queda ', Q, ' unida a una contradicción.'], ecuacion: [...fx('(~p ∧ p) ∨ q ≡ F ∨ q ≡ '), F('q')] },
        { texto: 'La tabla lo comprueba: las dos columnas son iguales.', ecuacion: [`${colu('(p → q) ∧ (~p → q)').join(', ')}`] }],
      explica: '**A** se queda con la letra que desaparece; **C** junta las dos letras con «y», pero la fórmula es V en la fila F, V; **D** se queda solo con el primer condicional; **E**, solo con el segundo.',
      respuesta: [{ negrita: 'B' }, ', ', F('q')] }),
    ejemplo({ nivel: 3, titulo: 'La que no es equivalente',
      enunciado: ['¿Cuál de estas fórmulas no es equivalente a ', ...fx('p → q'), '?'],
      datos: [D_EQ, D_SI, D_DM],
      alternativas: ['~p ∨ q', '~q → ~p', 'q → p', '~(p ∧ ~q)', 'q ∨ ~p'], correcta: 'q → p',
      solucion: [{ texto: ['La columna de ', ...fx('p → q'), ` es ${colu('p → q').join(', ')}. La recíproca falla en otra fila.`], ecuacion: [...fx('q → p'), ': ', F(colu('q → p').join(', '))] }],
      explica: '**A** es el condicional escrito como disyunción, y **E** es la misma disyunción con las partes en otro orden; **B** es la contrarrecíproca; **D** niega el único caso que el condicional descarta, p verdadera con q falsa.',
      respuesta: [{ negrita: 'C' }, ', ', F('q → p')] }),
    ejemplo({ nivel: 3, titulo: 'Negar un «si… entonces…»',
      enunciado: '¿Qué frase dice lo mismo que «No es cierto que, si hay sol, entonces hace calor»?',
      datos: [D_CONDO, D_DM, '~(~p) ≡ p'],
      alternativas: ['Hay sol y no hace calor', 'No hay sol y no hace calor', 'Si no hay sol, entonces no hace calor', 'No hay sol o hace calor', 'Si hay sol, entonces no hace calor'], correcta: 'Hay sol y no hace calor',
      solucion: [{ texto: ['Con ', P, ': «hay sol» y ', Q, ': «hace calor», la frase es ', ...fx('~(p → q)'), '.'] },
        { texto: 'El condicional solo es F con antecedente V y consecuente F: negarlo es afirmar ese caso.', ecuacion: [...fx('~(p → q) ≡ ~(~p ∨ q) ≡ '), F('p ∧ ~q')] }],
      explica: '**B** niega las dos partes y pone «y»; **C** niega las dos partes y deja la flecha; **D** es el mismo condicional sin negar, escrito con «o»; **E** niega solo el consecuente y deja la flecha.',
      respuesta: [{ negrita: 'A' }, ', ', F('«Hay sol y no hace calor»')] }),
    ejemplo({ nivel: 3, titulo: 'Un corchete negado',
      enunciado: ['¿A cuál de estas fórmulas es equivalente ', ...fx('~[~p ∨ (p ∧ ~q)]'), '?'],
      datos: [D_DM, 'Distributiva: p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)', 'p ∨ ~p ≡ V   ·   V ∧ p ≡ p   ·   ~(~p) ≡ p'],
      alternativas: ['p ∨ q', '~p ∧ q', 'p ∧ ~q', '~p ∨ ~q', 'p ∧ q'], correcta: 'p ∧ q',
      solucion: [{ texto: 'Primero el corchete, con la ley distributiva.', ecuacion: [...fx('~p ∨ (p ∧ ~q) ≡ (~p ∨ p) ∧ (~p ∨ ~q)')] },
        { texto: ['El primer paréntesis es una tautología, y unida con «y» no cambia nada: queda ', ...fx('~p ∨ ~q'), '.'], ecuacion: [...fx('V ∧ (~p ∨ ~q) ≡ ~p ∨ ~q')] },
        { texto: 'Falta la negación de afuera, con De Morgan.', ecuacion: [...fx('~(~p ∨ ~q) ≡ '), F('p ∧ q')] }],
      explica: '**A** niega las partes y deja el «o»; **B** y **C** niegan una sola de las dos partes; **D** olvida la negación de afuera y se queda con el corchete simplificado.',
      respuesta: [{ negrita: 'E' }, ', ', F('p ∧ q')] }),
  ];
  leyes.ejemplos = EJEMPLOS_LEY;

