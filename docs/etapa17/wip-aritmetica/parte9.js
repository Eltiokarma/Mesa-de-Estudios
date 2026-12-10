  const IDEAS = [proposicion, conectivos];

  // ====================================================================================================================
  const GLOSARIO = [
    // Idea 1
    { termino: 'proposición', formas: ['proposiciones', 'proposición'], def: 'Enunciado que afirma algo y por eso es verdadero o es falso, nunca las dos cosas.',
      simple: 'Una frase que afirma algo que se puede revisar.',
      ejemplos: ['«La caja tiene etiqueta» lo es.', '«9 es par» lo es, y es falsa.', '«¿Qué hora es?» no lo es.'] },
    { termino: 'valor de verdad', formas: ['valores de verdad', 'valor de verdad'], def: 'Lo que le toca a una proposición según se cumpla o no lo que afirma: verdadero (V) o falso (F).',
      simple: 'Si lo que dice la frase se cumple o no.',
      ejemplos: ['«7 es primo» vale V.', '«Un año tiene 14 meses» vale F.', 'Una pregunta no tiene ninguno.'] },
    { termino: 'negación', simbolo: '~', formas: ['negaciones', 'negación'], def: 'La proposición ~p, «no p»: afirma lo contrario de p y tiene el valor de verdad contrario.',
      simple: 'Decir que no pasa lo que la frase decía.',
      ejemplos: ['De «llueve», «no llueve».', 'Si p es V, ~p es F.', 'Negar dos veces devuelve el valor del comienzo.'] },
    { termino: 'enunciado abierto', formas: ['enunciados abiertos', 'enunciado abierto'], def: 'Frase que no dice de quién o de qué número habla: sin ese dato no es V ni F.',
      simple: 'Una frase a la que le falta decir de qué habla.',
      ejemplos: ['«x + 2 = 5», sin saber x.', '«Él vive en Juliaca», sin saber quién.', 'Con x = 3, «x + 2 = 5» ya es una proposición.'] },
    // Idea 2
    { termino: 'conectivo', formas: ['conectivos', 'conectivo'], def: 'Palabra o signo que une proposiciones para formar otra: «y» (∧), «o» (∨), «o… o…» (Δ).',
      simple: 'La palabra que junta dos frases en una.',
      ejemplos: ['En «llueve y hace frío», es «y».', 'En «voy en bus o en combi», es «o».', 'El «no» (~) cambia una sola proposición.'] },
    { termino: 'conjunción', simbolo: '∧', formas: ['conjunciones', 'conjunción'], def: 'La proposición p ∧ q, «p y q»: es V solo cuando p y q son V.',
      simple: 'Dos frases unidas con «y»: tienen que cumplirse las dos.',
      ejemplos: ['«Tiene etiqueta y sello».', 'V ∧ F da F.', '«Pero» y «aunque» también afirman las dos partes.'] },
    { termino: 'disyunción', simbolo: '∨', formas: ['disyunciones', 'disyunción'], def: 'La proposición p ∨ q, «p o q»: es F solo cuando p y q son F.',
      simple: 'Dos frases unidas con «o»: tiene que cumplirse alguna.',
      ejemplos: ['«Tiene etiqueta o sello».', 'F ∨ V da V.', 'F ∨ F da F.'] },
    { termino: 'disyunción exclusiva', simbolo: 'Δ', formas: ['disyunciones exclusivas', 'disyunción exclusiva'], def: 'La proposición p Δ q, «o p o q»: es V solo cuando p y q tienen valores distintos.',
      simple: 'Un «o» que pide una sola de las dos.',
      ejemplos: ['«O viajas hoy o viajas mañana».', 'V Δ F da V.', 'F Δ F da F.'] },
    { termino: 'fórmula', formas: ['fórmulas', 'fórmula'], def: 'Una proposición escrita con letras, conectivos y paréntesis, como (p ∨ q) ∧ ~r.',
      ejemplos: ['p ∧ q es una.', '~p también.', 'Los paréntesis dicen qué se resuelve primero.'] },
  ];

  return {
    unidad: 'aritmetica.logica-proposicional',
    version: '0.3.0',
    estado: 'completa',
    requiere: ['/plantillas/logica-practica/motor.js', '/nucleo/kit/piezas/arit-encomienda.js'],
    letras: {
      p: 'una proposición', q: 'otra proposición', r: 'una tercera proposición', s: 'una cuarta proposición',
      V: 'verdadero', F: 'falso',
      n: 'el número de proposiciones distintas de una fórmula',
      x: 'un elemento cualquiera de un conjunto',
      A: 'un conjunto de números',
      P: 'una propiedad: P(x) dice que x la cumple',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'Los argumentos se estudiaban desde la Antigüedad, pero sin un cálculo de símbolos. En 1854, George Boole publicó Las leyes del pensamiento y trató las condiciones compuestas con reglas explícitas, parecidas a las del álgebra. La idea que retomamos es suya: revisar todas las posibilidades en vez de aceptar una conclusión porque suena bien. Las letras y tablas de hoy son una presentación moderna.',
      pregunta: '¿Cómo sabrías que una regla funciona en todos los casos?',
      fuente: { titulo: 'O’Connor y Robertson, George Boole — MacTutor, Universidad de St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Boole/' },
    },
    ideas: IDEAS,
  };
});
