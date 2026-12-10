
  // =====================================================================================================================
  // ---------- Idea 6: el diagrama de Pourbaix (otra Predice: qué significa una línea vertical) ----------
  // Objeto: una casa con techo de calamina bajo la lluvia (quim-electro). Juego: un punto que se mueve por el diagrama del
  // zinc con el pH y el potencial. Cambia: el pH y E · Permanece: las tres zonas y sus fronteras · Debe verse: cada zona
  // lleva una especie y el punto cambia de zona al cruzar una línea. Se reserva: qué significa la forma de cada línea (la
  // Predice). Errores: QM-PB-EJES (ejes cruzados), QM-PB-RAPIDEZ, QM-PB-TODO-PH.
  const zona6 = v => MP.zona(v.ph, v.e);
  const NOMZ = { ion: 'Zn²⁺ disuelto', hidroxido: 'Zn(OH)₂ sólido', metal: 'zinc metálico' };
  const lectura6 = v => [`pH ${fmt(v.ph, 1)}; `, Em_, ' = ', volt(v.e), `: ${NOMZ[zona6(v)]}.`];
  const DAT_PH = 'pH: el exponente de [H⁺] con el signo cambiado; con [H⁺] = 10⁻⁵ mol/L, el pH es 5';
  const zonaEn = (ph, e) => ({ ion: 'Zn²⁺', hidroxido: 'Zn(OH)₂', metal: 'Zn' })[MP.zona(ph, e)];

  // Ejemplos de la idea 6. Las zonas salen de MP.zona (el diagrama del motor); revisadas aparte. Letras de nivel 3: D, A, B, E, C.
  const EJEMPLOS_POU = (() => {
    const E = [], fig = (x, y) => MAPA(x === undefined ? null : { x, y });
    E.push({ nivel: 1, titulo: 'Leer una zona', enunciado: 'Según el diagrama del zinc, ¿qué especie es estable a pH 2 y a un potencial de 0,00 V?', datos: dat(D.mapa, D.zona), figura: fig(),
      solucion: [{ texto: 'El punto queda arriba de la línea de −0,76 V y a la izquierda de la vertical: es la zona del Zn²⁺. El zinc se disuelve.' }], respuesta: ['Zn²⁺, disuelto'] });
    E.push({ nivel: 1, titulo: 'Abajo, el metal', enunciado: 'Según el diagrama del zinc, ¿qué especie es estable a pH 6 y a −1,20 V?', datos: dat(D.mapa, D.zona), figura: fig(),
      solucion: [{ texto: 'A pH 6, la frontera de abajo está cerca de −0,78 V. El punto queda por debajo: es la zona del zinc metálico.' }], respuesta: ['Zn, el metal'] });
    E.push({ nivel: 1, titulo: 'Qué es el pH', enunciado: 'Un agua tiene [H⁺] = 10⁻³ mol/L. ¿Cuál es su pH?', datos: dat(DAT_PH),
      solucion: [{ texto: 'El exponente es −3; con el signo cambiado, 3.' }], respuesta: ['pH 3'] });
    E.push({ nivel: 1, titulo: 'Una línea horizontal', enunciado: 'En el diagrama del hierro, una línea separa el Fe²⁺ del Fe, y el cambio es Fe²⁺ + 2 e⁻ → Fe. ¿Cómo es esa línea?', datos: dat(D.lineas),
      solucion: [{ texto: 'Hay electrones y no hay H⁺ ni OH⁻: el cambio depende solo del potencial. La línea es horizontal.' }], respuesta: ['Horizontal'] });
    E.push({ nivel: 1, titulo: 'Más ácida', enunciado: '¿Qué agua es más ácida: una de pH 3 o una de pH 9?', datos: dat(DAT_PH, 'pH 7: agua neutra; menos de 7, ácida; más de 7, básica'),
      solucion: [{ texto: 'Mientras menor es el pH, más iones H⁺ tiene el agua: la de pH 3 es la más ácida.' }], respuesta: ['La de pH 3'] });
    E.push({ nivel: 2, titulo: 'Subir el pH', enunciado: 'Un trozo de zinc está a pH 3 y −0,30 V. Sin cambiar el potencial, el pH sube hasta 9. ¿Qué le pasa?', datos: dat(D.mapa, D.zona, 'Zn(OH)₂ es un sólido que queda sobre el metal'), figura: fig(3, -0.3),
      solucion: [{ texto: 'A pH 3 está en la zona del Zn²⁺: se disuelve. Al subir el pH, el punto avanza en horizontal y cruza la línea vertical.' }, { texto: 'A pH 9 está en la zona del Zn(OH)₂: el zinc se cubre de un sólido.' }],
      respuesta: ['Pasa de disolverse a cubrirse de Zn(OH)₂'] });
    E.push({ nivel: 2, titulo: 'Bajar el potencial', enunciado: 'Un trozo de zinc está a pH 2 y 0,00 V. Sin cambiar el pH, el potencial baja hasta −1,00 V. ¿Qué le pasa?', datos: dat(D.mapa, D.zona), figura: fig(2, 0),
      solucion: [{ texto: 'El punto baja en vertical y cruza la línea de −0,76 V.' }, { texto: 'Abajo es la zona del zinc metálico: el zinc deja de disolverse.' }], respuesta: ['Deja de disolverse: queda como metal'] });
    E.push({ nivel: 2, titulo: 'Del [H⁺] a la zona', enunciado: 'Una lámina de zinc está en un agua con [H⁺] = 10⁻¹² mol/L, a −0,40 V. ¿Qué le pasa?', datos: dat(D.mapa, DAT_PH, 'Zn(OH)₂ es un sólido que queda sobre el metal'), figura: fig(),
      solucion: [{ texto: 'El pH es 12.' }, { texto: 'A pH 12, el punto de −0,40 V queda a la derecha de la vertical y arriba de la inclinada: zona del Zn(OH)₂.' }], respuesta: ['pH 12; se cubre de Zn(OH)₂'] });
    E.push({ nivel: 2, titulo: 'Una línea inclinada', enunciado: 'La línea entre el Zn(OH)₂ y el Zn corresponde a Zn(OH)₂ + 2 H⁺ + 2 e⁻ → Zn + 2 H₂O. ¿Por qué es inclinada?', datos: dat(D.lineas),
      solucion: [{ texto: 'El cambio tiene electrones, así que depende del potencial, y tiene H⁺, así que depende del pH.' }, { texto: 'Depende de los dos: la línea es inclinada.' }], respuesta: ['Tiene electrones y H⁺'] });
    E.push({ nivel: 2, titulo: 'Lluvia sobre la calamina', enunciado: 'Una gota de lluvia de pH 5 queda sobre el zinc de una calamina, a +0,20 V. ¿Qué le pasa al zinc bajo la gota?', datos: dat(D.mapa, D.zona), figura: fig(),
      solucion: [{ texto: 'pH 5 está a la izquierda de la vertical, que está en 5,7, y +0,20 V queda arriba de −0,76 V: zona del Zn²⁺.' }, { texto: 'El zinc se disuelve de a poco.' }], respuesta: ['Se disuelve como Zn²⁺'] });
    // Nivel 3
    {
      const al = alternativas('Zn(OH)₂', [{ v: 'Zn', por: 'alarga la línea de −0,76 V hasta pH 14' }, { v: 'Zn²⁺', por: 'no mira la línea vertical' },
        { v: 'Zn y Zn(OH)₂ a la vez', por: 'cree que el punto está sobre la línea' }, { v: 'Ninguna: el zinc no existe a ese pH', por: 'cree que una zona vacía de metal no tiene especie' }], 'D');
      E.push({ nivel: 3, titulo: 'Debajo de −0,76 V', enunciado: `Según el diagrama del zinc, ¿qué especie es estable a pH 12 y a −1,00 V?`, datos: dat(D.mapa, D.zona), figura: fig(), alternativas: al.alternativas,
        solucion: [{ texto: `A pH 12, la línea inclinada está cerca de ${fV(PB.linea(12))}. El punto de −1,00 V queda arriba de ella y a la derecha de la vertical.` }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Vertical: depende solo del pH', [{ v: 'Horizontal: depende solo del potencial', por: 've OH⁻ y piensa en electrones' }, { v: 'Inclinada: depende de los dos', por: 'cree que todo cambio tiene electrones' },
        { v: 'Vertical: depende solo del potencial', por: 'cruza los ejes' }, { v: 'Horizontal: depende solo del pH', por: 'cruza los ejes y la forma' }], 'A');
      E.push({ nivel: 3, titulo: 'La frontera del plomo', enunciado: 'En el diagrama del plomo, una línea separa el Pb²⁺ del Pb(OH)₂, y el cambio es Pb²⁺ + 2 OH⁻ → Pb(OH)₂. ¿Cómo es esa línea y de qué depende?', datos: dat('Eje horizontal: el pH. Eje vertical: el potencial E', D.lineas), alternativas: al.alternativas,
        solucion: [{ texto: 'No hay electrones: el plomo sigue con estado +2. Hay OH⁻: depende solo del pH, y la línea es vertical.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('pH 7; Zn(OH)₂', [{ v: 'pH −7; Zn²⁺', por: 'no cambia el signo del exponente' }, { v: 'pH 7; Zn²⁺', por: 'pone la vertical en 7, el pH neutro' },
        { v: 'pH 7; Zn', por: 'alarga la línea de −0,76 V' }, { v: 'pH 10⁻⁷; Zn²⁺', por: 'copia la concentración como pH' }], 'B');
      E.push({ nivel: 3, titulo: 'Agua neutra', enunciado: 'Una lámina de zinc está en agua con [H⁺] = 10⁻⁷ mol/L, a −0,20 V. ¿Cuál es el pH y qué especie es estable?', datos: dat(D.mapa, DAT_PH, D.zona), figura: fig(), alternativas: al.alternativas,
        solucion: [{ texto: 'El pH es 7, a la derecha de la vertical, en 5,7. A −0,20 V el punto queda arriba de la inclinada: zona del Zn(OH)₂.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('VVF', [{ v: 'VVV', por: 'cree que el Zn²⁺ sigue estable a cualquier pH' }, { v: 'VFF', por: 'cree que la línea de abajo es horizontal en todo el diagrama' },
        { v: 'FVF', por: 'lee el diagrama al revés: el metal arriba' }, { v: 'FFV', por: 'cambia las tres respuestas' }], 'E');
      E.push({ nivel: 3, titulo: 'Tres afirmaciones', enunciado: 'Diagrama del zinc. I. A pH 3 y −1,00 V, metal. II. La línea Zn–Zn(OH)₂ baja al subir el pH. III. A pH 12 y 0,00 V, Zn²⁺. ¿Qué secuencia es correcta?',
        datos: dat(D.mapa, D.zona), figura: fig(), alternativas: al.alternativas,
        solucion: [{ texto: 'I: −1,00 V está debajo de −0,76 V, verdadera. II: la línea inclinada baja hacia la derecha, verdadera. III: a pH 12 y 0,00 V es la zona del Zn(OH)₂, falsa.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Por debajo de −0,76 V', [{ v: 'Por encima de −0,76 V', por: 'lee el diagrama al revés' }, { v: 'Por debajo de 0,00 V', por: 'toma el cero como frontera' },
        { v: 'Por debajo de −1,25 V', por: 'usa el valor de la línea a pH 14' }, { v: 'A cualquier potencial', por: 'cree que solo el pH decide' }], 'C');
      E.push({ nivel: 3, titulo: 'Proteger el zinc', enunciado: 'Un trozo de zinc está en agua de pH 4. ¿A qué potencial hay que mantenerlo para que no se disuelva?', datos: dat(D.mapa, D.zona), figura: fig(), alternativas: al.alternativas,
        solucion: [{ texto: 'A pH 4 la frontera entre Zn²⁺ y Zn es la línea horizontal de −0,76 V. Debajo de ella el zinc es estable como metal.' }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS6 = MP.TIPOS_POR_IDEA.pourbaix;
  const ideaPou = {
    id: 'pourbaix',
    titulo: 'El diagrama de Pourbaix',
    pregunta: '¿Qué le pasa a un metal según el pH y el potencial?',
    temas: ['Diagrama de Pourbaix (solo San Marcos)'],
    pieza: 'quim-electro',
    aprendizaje: 'Cada zona lleva la especie estable. Una línea vertical depende solo del pH; una horizontal, solo del potencial; una inclinada, de los dos.',
    actividad: 'Mover un punto por el diagrama del zinc y ver en qué zona cae.',
    lee: {
      tarjetas: [
        { titulo: 'Un techo bajo la lluvia', texto: 'Una calamina es una plancha de acero cubierta de zinc. Bajo la lluvia, el zinc a veces se disuelve, a veces se cubre de un polvo blanco y a veces queda igual. Depende del agua que la moja.',
          pieza: 'quim-electro', dibujo: OBJ('calamina', 'Un techo de calamina bajo la lluvia') },
        { titulo: 'El pH', texto: 'El pH dice qué tan ácida es el agua, de 0 a 14: 7 es neutra, menos de 7 es ácida y más de 7 es básica. Se lee en el exponente de los iones H⁺: con [H⁺] = 10⁻⁴ mol/L, el pH es 4.' },
        { titulo: 'El potencial del medio', texto: 'El agua también tiene un potencial, E, en voltios. Un medio de potencial alto tiende a quitarle electrones al metal; uno de potencial bajo, a dárselos.' },
        { titulo: 'El mapa del zinc', texto: 'El diagrama de Pourbaix pone el pH en el eje horizontal y E en el vertical. Cada zona lleva el nombre de la especie estable: Zn²⁺ disuelto, Zn(OH)₂ sólido o zinc metálico. Mueve el punto por el mapa.',
          pieza: 'quim-electro', dibujo: MAPA(null) },
      ],
    },
    ejemplos: EJEMPLOS_POU,
    juega: {
      pieza: 'quim-electro',
      consigna: 'El diagrama del zinc. Mueve el punto con el pH y el potencial, y mira en qué zona cae.',
      mision: { texto: 'Lleva el punto a la zona del Zn(OH)₂.', logrado: v => zona6(v) === 'hidroxido',
        bien: 'Ahí el zinc se cubre de Zn(OH)₂ sólido.',
        pista: 'El Zn(OH)₂ está a la derecha del mapa.' },
      voz: 'Cruza cada línea y mira qué cambia.',
      leyenda: [{ s: Em_, t: 'potencial del medio, en V' }, { s: 'pH', t: 'acidez del agua, de 0 a 14' }],
      controles: [
        { id: 'ph', etiqueta: 'pH', min: 0, max: 14, paso: 0.5, inicio: 2, decimales: 1 },
        { id: 'e', etiqueta: 'E', min: -1.4, max: 0.4, paso: 0.1, inicio: 0, unidad: 'V', decimales: 1 },
      ],
      dibujo: v => MAPA({ x: v.ph, y: v.e }),
      lectura: lectura6,
      minimo: 3,
    },
    predice: {
      pregunta: 'En el diagrama, la frontera entre la zona del Zn²⁺ y la del Zn(OH)₂ es una línea vertical. El cambio entre las dos es Zn²⁺ + 2 OH⁻ → Zn(OH)₂. ¿Qué dice la línea vertical de ese cambio?',
      datos: ['Eje horizontal: el pH. Eje vertical: el potencial E, en V', D.mapa].map(conv),
      voz: 'Mira qué eje cambia a lo largo de la línea.',
      opciones: [
        { id: 'potencial', texto: 'Depende solo del potencial', error: 'QM-PB-EJES', siFuera: 'Bien que la línea dice de qué depende el cambio. Pero a lo largo de una línea vertical cambia el potencial y el pH queda fijo: el cambio ocurre en un pH, sea cual sea el potencial.' },
        { id: 'rapida', texto: 'Es una redox muy rápida', error: 'QM-PB-RAPIDEZ', siFuera: 'Bien que la línea marca un cambio. Pero el diagrama no dice nada de rapidez, y este cambio no es una redox: no tiene electrones.' },
        { id: 'c', texto: 'Depende solo del pH: no tiene electrones', correcta: true },
        { id: 'todo', texto: 'Ocurre a cualquier pH', error: 'QM-PB-TODO-PH', siFuera: 'Bien que la línea cruza todo el eje vertical. Pero está en un solo pH, cerca de 5,7: a la izquierda hay Zn²⁺ y a la derecha Zn(OH)₂.' },
      ],
      dibujo: MAPA(null, { resalta: 'v' }),
      revelar: MAPA(null, { resalta: 'v', notas: { v: { rotulo: 'sin e⁻', en: [PH0 + 0.4, 0.1] } } }),
      coincide: 'Coincide: depende solo del pH. Ese cambio no tiene electrones, así que el potencial no lo mueve.',
      noCoincide: 'Una línea vertical marca un cambio que depende solo del pH: no tiene electrones.',
    },
    mira: {
      pieza: 'quim-electro',
      datos: (() => { const d = mapaDatos(null); d.lineas = d.lineas.map((l, k) => Object.assign({}, l, { desde: k + 1 })); return d; })(),
      voz: 'Leamos las tres líneas, una por una.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El diagrama tiene tres zonas: Zn²⁺ arriba a la izquierda, Zn(OH)₂ arriba a la derecha y zinc metálico abajo.' },
        { estado: { corte: 1 }, texto: 'La línea horizontal separa Zn²⁺ de Zn. El cambio tiene electrones y no tiene H⁺ ni OH⁻: depende solo del potencial.', ecuacion: ['Zn²⁺ + 2 ', e_, ' → Zn', SEP, Em_, ' = ', volt(PB.E0)] },
        { estado: { corte: 2 }, texto: 'La línea vertical separa Zn²⁺ de Zn(OH)₂. El cambio no tiene electrones: el zinc sigue con estado +2. Depende solo del pH.', ecuacion: ['Zn²⁺ + 2 OH⁻ → Zn(OH)₂', SEP, `pH ${fmt(PH0, 1)}`] },
        { estado: { corte: 3 }, texto: 'La línea inclinada separa Zn(OH)₂ de Zn. El cambio tiene electrones y H⁺: depende de los dos, y baja cuando sube el pH.', ecuacion: ['Zn(OH)₂ + 2 H⁺ + 2 ', e_, ' → Zn + 2 H₂O'] },
        { estado: { corte: 3 }, texto: 'Para leer un punto, se ve en qué zona cae. A pH 9 y −0,30 V queda arriba de la inclinada y a la derecha de la vertical: Zn(OH)₂.' },
      ],
    },
    regla: {
      texto: 'En un diagrama de Pourbaix, cada zona lleva la especie estable a ese pH y a ese potencial. Una línea vertical separa especies que cambian sin electrones: depende solo del pH. Una horizontal, un cambio con electrones y sin H⁺ ni OH⁻: solo del potencial. Una inclinada, uno con los dos.',
      ecuacion: [{ llave: ['vertical'], nota: 'solo pH' }, SEP, { llave: ['horizontal'], nota: 'solo E' }, SEP, { llave: ['inclinada'], nota: 'pH y E' }],
      condicion: 'el diagrama es del metal, la temperatura y la concentración de su título: aquí, zinc en agua a 25 °C, con sus iones a 1 mol/L. Dice qué especie es estable, no qué tan rápido se llega a ella.',
      voz: 'Primero ubica el punto; después, la zona.',
      dibujo: MAPA(null),
    },
    mundo: {
      hecho: 'Agua de mina que deja barro naranja',
      parrafos: [
        'En algunas minas, el agua que sale de los túneles es muy ácida y lleva hierro disuelto. Cuando esa agua llega a un río, se mezcla con agua menos ácida y su pH sube.',
        'Entonces el hierro disuelto pasa a un hidróxido sólido, de color naranja, que se asienta en el fondo y cubre las piedras del cauce. Es una señal de que el río recibe aguas ácidas de mina.',
      ],
      pregunta: {
        texto: 'En el diagrama del hierro, ¿qué mueve el punto del agua de mina cuando aparece el barro naranja?',
        opciones: [
          { id: 'c', texto: 'Sube el pH: el punto pasa a la zona del hidróxido', correcta: true },
          { id: 'baja', texto: 'Baja el potencial: el punto pasa a la zona del metal', error: 'QM-PB-ARRIBA', siFuera: 'Bien que el punto cambia de zona. Pero el barro es un hidróxido, no hierro metálico: lo que cambió al mezclarse fue la acidez del agua.' },
          { id: 'acido', texto: 'Baja el pH: el hierro se disuelve más', error: 'QM-PH-REVES', siFuera: 'Bien que la acidez decide. Pero al mezclarse con el río el agua queda menos ácida, con pH más alto, y el hierro deja de estar disuelto.' },
        ],
        porque: 'Al mezclarse con el río, el agua queda menos ácida: el pH sube y el punto cruza hacia la zona del hidróxido de hierro, que es sólido.',
      },
      fuente: 'USGS, Water Science School, «Mining and water quality» (drenaje ácido de mina y sedimento naranja).',
    },
    resuelve: { pieza: 'quim-electro', generar: s => resolverDesde(TIPOS6, s) },
    ahoraTu: { pieza: 'quim-electro', voz: 'Ubica primero el punto en el mapa.', generar: s => desdeGenerador(TIPOS6, s) },
  };
