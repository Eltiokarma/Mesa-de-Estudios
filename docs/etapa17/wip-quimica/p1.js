
  // =====================================================================================================================
  // ---------- Idea 1: cómo funciona una pila (otra Predice: lo que se mueve dentro del puente) ----------
  // Objeto: la linterna y su pila (quim-electro). Juego: la pila de zinc y cobre del laboratorio, con el alambre y el
  // puente por conectar y el zinc a un lado o al otro. Cambia: las dos conexiones y el lado del zinc · Permanece: los dos
  // vasos · Debe verse: sin alambre o sin puente no hay corriente, y el ánodo sigue al zinc. Se reserva: lo que se
  // mueve dentro del puente, que en el juego se ve opaco (la Predice). Errores: EC1, EC2, EC3, EC4, EC5.
  const C1 = MC.pila('Zn', 'Cu');
  const anda1 = v => v.al === 'si' && v.pu === 'si';
  const lados1 = v => (v.zn === 'izq' ? ['Zn', 'Cu'] : ['Cu', 'Zn']);
  function juego1(v) {
    const [x, y] = lados1(v), d = pilaDatos(x, y, { roles: anda1(v), electrones: anda1(v), medidor: false, alambre: v.al === 'si' ? undefined : false, puente: v.pu === 'si' ? undefined : false, flujo: anda1(v) ? 0.35 : undefined });
    const marca = v.al !== 'si' ? null : fFem(MC.voltimetro(C1, { puente: v.pu === 'si' ? 'sal' : 'ninguno' }));
    d.medidor = marca;
    d.alt = `Pila de zinc y cobre con el zinc a la ${v.zn === 'izq' ? 'izquierda' : 'derecha'}. ${v.al === 'si' ? 'El alambre está conectado' : 'Falta conectar el alambre'} y ${v.pu === 'si' ? 'el puente salino está puesto' : 'falta el puente salino'}.`
      + (anda1(v) ? ` El voltímetro marca ${marca} y los electrones van por el alambre del zinc al cobre; el zinc es el ánodo, polo negativo.` : v.al === 'si' ? ` El voltímetro marca ${marca}.` : ' El voltímetro no marca.');
    return CEL(d);
  }
  const lectura1 = v => (v.al !== 'si' ? ['Sin alambre, el voltímetro no marca nada.'] : v.pu !== 'si' ? ['Sin puente salino marca ', femV(0), ': no hay corriente.']
    : ['Marca ', femV(C1.E), ': los ', e_, ` van del zinc al cobre, hacia la ${v.zn === 'izq' ? 'derecha' : 'izquierda'}.`]);

  // Ejemplos de la idea 1. Los papeles salen de MC.pila; revisados aparte (verif/ejemplos.py). Letras correctas de nivel 3: C, A, E, B, D.
  const EJEMPLOS_PG = (() => {
    const E = [];
    const semis = (a, c) => { const p = MC.celda({ anodo: a, catodo: c }); return [nb(p.oxidacion.texto), nb(p.reduccion.texto), p]; };
    { const [ox, rd] = semis('Mg', 'Cu');
      E.push({ nivel: 1, titulo: 'Ánodo y cátodo', enunciado: `En una pila ocurren estas semirreacciones: ${ox} y ${rd}. ¿Cuál electrodo es el ánodo?`, datos: dat(D.an, D.ca),
        solucion: [{ texto: 'El magnesio pierde electrones: se oxida. El electrodo donde ocurre la oxidación es el ánodo.', ecuacion: conv(ox) }], respuesta: ['El de magnesio'] }); }
    { const [ox, rd] = semis('Mg', 'Cu');
      E.push({ nivel: 1, titulo: 'El polo negativo', enunciado: `En una pila ocurren ${ox} y ${rd}. ¿Qué electrodo es el polo negativo?`, datos: dat(D.an, D.polo),
        solucion: [{ texto: 'Los electrones salen del electrodo donde ocurre la oxidación, que es el de magnesio. Ese es el ánodo, y en una pila el ánodo es el polo negativo.' }], respuesta: ['El de magnesio, que es el ánodo'] }); }
    { const [ox, rd] = semis('Fe', 'Ag');
      E.push({ nivel: 1, titulo: 'El camino de los electrones', enunciado: `En una pila de hierro y plata ocurren ${ox} y ${rd}. ¿Por dónde llegan los electrones del hierro a la plata?`, datos: dat(D.an, D.ca),
        figura: pilaFig('Fe', 'Ag', {}),
        solucion: [{ texto: 'Los electrones solo viajan por los metales: salen del hierro, recorren el alambre y llegan a la plata. Por el puente salino no pasan.' }], respuesta: ['Por el alambre, nunca por el puente'] }); }
    { const [ox, rd] = semis('Zn', 'Ag');
      E.push({ nivel: 1, titulo: 'El electrodo que engorda', enunciado: `En una pila de zinc y plata ocurren ${ox} y ${rd}. ¿Qué electrodo gana masa?`, datos: dat(D.an, D.ca),
        solucion: [{ texto: 'En el cátodo, cada ion Ag⁺ que gana un electrón queda pegado a la lámina como plata metálica.', ecuacion: conv(rd) }], respuesta: ['El de plata, que es el cátodo'] }); }
    { const p = MC.celda({ anodo: 'Ni', catodo: 'Ag' });
      E.push({ nivel: 1, titulo: 'Leer la notación', enunciado: `Una pila se anota ${p.notacion}. ¿Qué metal es el ánodo?`, datos: dat(D.nota, D.barras),
        solucion: [{ texto: 'En la notación, el ánodo va a la izquierda, con su ion al lado. Aquí es el níquel.', ecuacion: conv(p.oxidacion.texto) }], respuesta: ['El níquel'] }); }
    { const [ox, rd] = semis('Al', 'Cu');
      E.push({ nivel: 2, titulo: 'Hacia dónde van los aniones', enunciado: `En una pila ocurren ${ox} y ${rd}. Su puente salino tiene KCl. ¿Hacia qué vaso van los iones Cl⁻?`, datos: dat(D.an, D.ion),
        solucion: [{ texto: 'El aluminio se oxida: su electrodo es el ánodo, y en su vaso aparecen iones Al³⁺ nuevos.' }, { texto: 'Para compensar esa carga positiva, los aniones del puente, los Cl⁻, van hacia el vaso del aluminio. Los K⁺ van al otro.' }],
        respuesta: ['Hacia el vaso del aluminio, el ánodo'] }); }
    { const p = MC.celda({ anodo: 'Fe', catodo: 'Ag' });
      E.push({ nivel: 2, titulo: 'Escribir la notación', enunciado: `En una pila ocurre la reacción ${p.reaccion.texto}. ¿Cuál es su notación?`, datos: dat(D.an, D.nota, D.barras),
        solucion: [{ texto: 'El hierro pasa de Fe a Fe²⁺: se oxida y es el ánodo, que va a la izquierda con su ion.' }, { texto: 'El ion Ag⁺ se reduce a plata: su par va a la derecha, con el ion junto al puente.', ecuacion: [p.notacion] }],
        respuesta: [p.notacion] }); }
    { const p = MC.celda({ anodo: 'Mg', catodo: 'Pb' });
      E.push({ nivel: 2, titulo: 'De la notación a la reacción', enunciado: `Una pila se anota ${p.notacion}. ¿Cuál es la reacción de la pila?`, datos: dat(D.nota, D.an),
        solucion: [{ texto: 'A la izquierda está el ánodo: el magnesio se oxida. A la derecha, el ion Pb²⁺ se reduce.', ecuacion: conv(p.oxidacion.texto) }, { texto: 'Y en el cátodo:', ecuacion: conv(p.reduccion.texto) },
          { texto: 'Los dos intercambian dos electrones: se suman las semirreacciones y los electrones se cancelan.', ecuacion: [p.reaccion.texto] }], respuesta: [p.reaccion.texto] }); }
    { const [ox, rd] = semis('Ni', 'Ag');
      E.push({ nivel: 2, titulo: 'La pila dibujada al revés', enunciado: `En la pila del dibujo, la plata está a la izquierda y el níquel a la derecha. Ocurren ${ox} y ${rd}. ¿Hacia qué lado van los electrones por el alambre?`, datos: dat(D.an, D.ca),
        figura: pilaFig('Ag', 'Ni', {}),
        solucion: [{ texto: 'El níquel se oxida: es el ánodo, aunque esté a la derecha.' }, { texto: 'Los electrones salen del ánodo y van al cátodo: del níquel a la plata, que aquí es hacia la izquierda.' }],
        respuesta: ['Hacia la izquierda: del níquel a la plata'] }); }
    { const [ox, rd] = semis('Zn', 'Pb');
      E.push({ nivel: 2, titulo: 'Una pila sin puente', enunciado: `En una pila ocurren ${ox} y ${rd}. Alguien retira el puente salino. ¿Sigue pasando corriente por el alambre?`, datos: dat(D.an, D.ion),
        solucion: [{ texto: 'Sin puente, en el vaso del zinc se acumulan iones Zn²⁺ y en el del plomo quedan aniones de sobra.' }, { texto: 'Esas cargas acumuladas frenan a los electrones: la corriente se corta casi al instante.' }],
        respuesta: ['No: sin puente, la corriente se corta'] }); }
    {
      const p = MC.celda({ anodo: 'Al', catodo: 'Ni' });
      const al = alternativas('FVV', [{ v: 'VFF', por: 'lee la notación al revés y cambia las tres' }, { v: 'FFV', por: 'manda los electrones del cátodo al ánodo' },
        { v: 'FVF', por: 'pone el polo positivo en el ánodo' }, { v: 'VVV', por: 'toma el primer metal de la notación como cátodo' }], 'C');
      E.push({ nivel: 3, titulo: 'Tres afirmaciones', enunciado: `Pila: ${p.notacion}. I. El aluminio es el cátodo. II. Los electrones van del aluminio al níquel. III. El níquel es el polo positivo. ¿Cuál es la secuencia correcta?`,
        datos: dat(D.nota, D.an, D.polo), alternativas: al.alternativas,
        solucion: [{ texto: 'El aluminio va a la izquierda: es el ánodo y I es falsa. Del ánodo salen los electrones hacia el níquel, y II es verdadera. El cátodo de una pila es el polo positivo: III es verdadera.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const [ox, rd] = semis('Mg', 'Ag');
      const al = alternativas('Baja la del magnesio y sube la de la plata', [{ v: 'Sube la del magnesio y baja la de la plata', por: 'cambia el ánodo por el cátodo' }, { v: 'Bajan las dos', por: 'cree que los dos metales se gastan' },
        { v: 'Suben las dos', por: 'cree que en los dos se deposita metal' }, { v: 'No cambia ninguna', por: 'cree que solo se mueven electrones, sin átomos' }], 'A');
      E.push({ nivel: 3, titulo: 'La masa de cada electrodo', enunciado: `En una pila ocurren ${ox} y ${rd}. Mientras funciona, ¿qué pasa con la masa de cada electrodo?`, datos: dat(D.an, D.ca), alternativas: al.alternativas,
        solucion: [{ texto: 'El magnesio se oxida: sus átomos pasan a la disolución como Mg²⁺ y la lámina pierde masa. En la plata, los iones Ag⁺ se depositan como metal y la lámina gana masa.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const p = MC.celda({ anodo: 'Al', catodo: 'Sn' }), a = par('Al'), k = par('Sn');
      const al = alternativas(p.notacion, [{ v: `${k.red} │ ${k.ox} ║ ${a.ox} │ ${a.red}`, por: 'pone el cátodo a la izquierda' }, { v: `${a.ox} │ ${a.red} ║ ${k.red} │ ${k.ox}`, por: 'deja los iones en los extremos' },
        { v: `${a.red} │ ${k.ox} ║ ${a.ox} │ ${k.red}`, por: 'copia la ecuación: reactivos a un lado y productos al otro' }, { v: `${k.ox} │ ${k.red} ║ ${a.red} │ ${a.ox}`, por: 'pone el cátodo a la izquierda y los iones en los extremos' }], 'E');
      E.push({ nivel: 3, titulo: 'Elegir la notación', enunciado: `En una pila ocurren ${p.reduccion.texto} y ${p.oxidacion.texto}. ¿Cuál es su notación?`, datos: dat(D.an, D.nota, D.barras), alternativas: al.alternativas,
        solucion: [{ texto: 'El aluminio pierde electrones: es el ánodo y va a la izquierda. Los metales van en los extremos y los iones, junto a la doble barra.', ecuacion: [p.notacion] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Electrones por el alambre; iones por el puente', [{ v: 'Electrones por el alambre y por el puente', por: 'hace cruzar el puente a los electrones' }, { v: 'Iones por el alambre; electrones por el puente', por: 'cambia los dos caminos' },
        { v: 'Electrones por el alambre; nada por el puente', por: 'cree que el puente solo separa los vasos' }, { v: 'Iones por el alambre y por el puente', por: 'olvida que por un metal viajan electrones' }], 'B');
      E.push({ nivel: 3, titulo: 'El circuito completo', enunciado: 'Una pila de hierro y cobre enciende un foco. ¿Qué lleva la carga en cada parte del circuito?', datos: dat(D.an, D.ion), alternativas: al.alternativas,
        figura: pilaFig('Fe', 'Cu', {}),
        solucion: [{ texto: 'Por el alambre, que es un metal, viajan los electrones, del hierro al cobre. En las disoluciones y en el puente no hay electrones sueltos: ahí la carga la llevan iones.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const p = MC.celda({ anodo: 'Zn', catodo: 'Ag' });
      const al = alternativas('VFV', [{ v: 'FVF', por: 'lee la notación al revés y cambia las tres' }, { v: 'VVV', por: 'manda los aniones al vaso del cátodo' },
        { v: 'VFF', por: 'cree que el cátodo también se gasta' }, { v: 'FFV', por: 'pone el polo negativo en el cátodo' }], 'D');
      E.push({ nivel: 3, titulo: 'Polos, puente y masa', enunciado: `Pila: ${p.notacion}. I. El zinc es el polo negativo. II. Los aniones del puente van al vaso de la plata. III. El electrodo de plata gana masa. ¿Cuál es la secuencia correcta?`,
        datos: dat(D.nota, D.polo, D.ion), alternativas: al.alternativas,
        solucion: [{ texto: 'El zinc es el ánodo: polo negativo, y I es verdadera. Los aniones van al vaso del ánodo, el del zinc: II es falsa. En la plata se deposita metal: III es verdadera.' }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS1 = MP.TIPOS_POR_IDEA['pila-galvanica'];
  const ideaPila = {
    id: 'pila-galvanica',
    titulo: 'Cómo funciona una pila',
    pregunta: '¿Por dónde viaja la carga dentro de una pila?',
    temas: ['Celdas galvánicas y fem'],
    pieza: 'quim-celda',
    aprendizaje: 'La oxidación ocurre en el ánodo y la reducción en el cátodo. Los electrones van por el alambre; por el puente, iones.',
    actividad: 'Armar la pila de zinc y cobre con su alambre y su puente salino.',
    // Lee: la linterna, los dos vasos, el alambre y el puente, y los nombres de los electrodos. No dice qué se mueve
    // dentro del puente (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'Una reacción que da corriente', texto: 'La pila de una linterna saca corriente eléctrica de una reacción redox. Dentro, una sustancia se oxida y otra se reduce, pero en lugares separados: los electrones pasan de una a otra por fuera, y en el camino encienden el foco.',
          pieza: 'quim-electro', dibujo: OBJ('linterna', 'Una linterna y su pila') },
        { titulo: 'La pila del laboratorio', texto: 'Para ver cómo funciona se arma una pila con dos vasos. En uno hay una lámina de zinc en una disolución con iones Zn²⁺; en el otro, una de cobre con iones Cu²⁺. Cada lámina es un electrodo.',
          dibujo: CEL(Object.assign(pilaDatos('Zn', 'Cu', { alambre: false, puente: false }), { alt: 'Dos vasos: zinc en una disolución de Zn²⁺ a la izquierda y cobre en una de Cu²⁺ a la derecha. El alambre con su voltímetro y el puente salino están dibujados con puntos: todavía no se conectan.' })) },
        { titulo: 'El alambre y el puente salino', texto: 'Un alambre une los dos electrodos y pasa por un voltímetro, que mide los voltios de la pila. El puente salino es un tubo con una sal disuelta, que tiene iones K⁺ y NO₃⁻; une las dos disoluciones.' },
        { titulo: 'Ánodo y cátodo', texto: 'El electrodo donde ocurre la oxidación se llama ánodo, y aquel donde ocurre la reducción, cátodo. Arma la pila y mira hacia dónde corren los electrones, y si eso cambia cuando el zinc pasa al otro lado.' },
      ],
    },
    ejemplos: EJEMPLOS_PG,
    juega: {
      consigna: 'Una pila de laboratorio: zinc en un vaso y cobre en el otro. Conecta el alambre y el puente salino, y mira el voltímetro.',
      mision: { texto: 'Haz que la pila funcione con el zinc a la derecha.', logrado: v => anda1(v) && v.zn === 'der',
        bien: 'Listo: el zinc sigue siendo el ánodo aunque cambie de lado.',
        pista: 'La pila necesita las dos conexiones: el alambre y el puente.' },
      voz: 'Prueba quitar el puente con el alambre puesto.',
      leyenda: [{ s: e_, t: 'electrones: los puntos turquesa del alambre' }, { s: Po('V'), t: 'voltímetro: mide los voltios de la pila' }, { s: '(−) y (+)', t: 'polo negativo y polo positivo' }],
      controles: [
        { id: 'zn', etiqueta: 'Zinc', opciones: [{ valor: 'izq', texto: 'a la izquierda' }, { valor: 'der', texto: 'a la derecha' }] },
        { id: 'al', etiqueta: 'Alambre', opciones: [{ valor: 'no', texto: 'sin conectar' }, { valor: 'si', texto: 'conectado' }] },
        { id: 'pu', etiqueta: 'Puente', opciones: [{ valor: 'no', texto: 'sin poner' }, { valor: 'si', texto: 'puesto' }] },
      ],
      dibujo: juego1,
      lectura: lectura1,
      resumen: { al: 'si', pu: 'si' },
      minimo: 3,
    },
    predice: {
      pregunta: 'La pila ya funciona: el voltímetro marca y los electrones corren por el alambre. ¿Qué se mueve dentro del puente salino?',
      datos: ['El puente salino tiene iones K⁺ y NO₃⁻ disueltos en agua', 'En el vaso del zinc aparecen iones Zn²⁺ nuevos; en el del cobre se gastan iones Cu²⁺'],
      voz: 'Piensa qué partículas pueden moverse dentro de un líquido.',
      opciones: [
        { id: 'c', texto: 'Iones: los NO₃⁻ hacia el vaso del zinc y los K⁺ hacia el cobre', correcta: true },
        { id: 'electrones', texto: 'Los mismos electrones, que regresan al zinc por el puente', error: 'EC1', siFuera: 'Bien que la carga tiene que dar la vuelta completa. Pero los electrones no viajan por un líquido: llegan al cobre y ahí los toman los iones Cu²⁺. En el puente se mueven iones.' },
        { id: 'aniones-e', texto: 'Iones NO₃⁻ que cargan los electrones hasta el cobre', error: 'EC2', siFuera: 'Bien que en el puente se mueven iones. Pero ningún ion lleva electrones de un vaso al otro: los NO₃⁻ van hacia el zinc, y los electrones solo viajan por el alambre.' },
        { id: 'negativos', texto: 'Solo los iones NO₃⁻; los K⁺ se quedan quietos', error: 'EC5', siFuera: 'Bien que los NO₃⁻ se mueven, hacia el vaso del zinc. Pero los K⁺ también, en sentido contrario: van al vaso del cobre, donde se gastan iones positivos.' },
      ],
      dibujo: pilaFig('Zn', 'Cu', { roles: true, electrones: true, medidor: true }),
      revelar: pilaFig('Zn', 'Cu', { roles: true, electrones: true, medidor: true, iones: true }),
      coincide: 'Coincide: por el puente van iones. Los NO₃⁻ van hacia el zinc y los K⁺ hacia el cobre.',
      noCoincide: 'Por el puente van iones, no electrones: los NO₃⁻ hacia el vaso del zinc y los K⁺ hacia el del cobre.',
    },
    mira: {
      datos: pilaDatos('Zn', 'Cu', { roles: true, electrones: true, medidor: true, iones: true, desde: { roles: 1, electrones: 2, iones: 4 } }),
      voz: 'Sigamos la carga por todo el circuito.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el vaso del zinc, cada átomo deja dos electrones en la lámina y pasa a la disolución como Zn²⁺. Es una oxidación: el zinc es el ánodo.', ecuacion: conv(C1.oxidacion.texto) },
        { estado: { corte: 2 }, texto: 'Esos electrones salen por el alambre hacia el cobre. Por eso el ánodo es el polo negativo de la pila, y el cobre, el positivo.' },
        { estado: { corte: 3 }, texto: 'En el cobre, los iones Cu²⁺ de la disolución toman los electrones y se depositan como metal. Es una reducción: el cobre es el cátodo.', ecuacion: conv(C1.reduccion.texto) },
        { estado: { corte: 4 }, texto: 'En el vaso del zinc sobran cargas positivas y en el del cobre faltan. Los iones del puente lo compensan: los NO₃⁻ van hacia el zinc y los K⁺ hacia el cobre.' },
        { estado: { corte: 4 }, texto: 'Ningún electrón cruza el puente: por un líquido solo viajan iones. Sin puente, las cargas se acumulan y la corriente se corta, como viste en el juego.' },
        { estado: { corte: 4 }, texto: 'La pila se anota en una línea, con el ánodo a la izquierda. La barra separa cada metal de su disolución; la doble barra es el puente salino.', ecuacion: [C1.notacion] },
      ],
    },
    regla: {
      texto: 'En toda celda, el ánodo es el electrodo donde ocurre la oxidación y el cátodo, donde ocurre la reducción. En una pila, el ánodo es el polo negativo y el cátodo, el positivo: los electrones van del ánodo al cátodo por el alambre. Por el puente salino van iones: los aniones al ánodo y los cationes al cátodo.',
      ecuacion: [{ llave: ['Zn │ Zn²⁺'], nota: 'ánodo (−): se oxida' }, ' ║ ', { llave: ['Cu²⁺ │ Cu'], nota: 'cátodo (+): se reduce' }],
      condicion: 'la reacción ocurre sola, que es lo que pasa en una pila, también llamada celda galvánica. Cuando una fuente obliga a ocurrir la reacción, en la idea 4, los signos de los polos se invierten; los nombres de los electrodos, no.',
      voz: 'Primero busca dónde ocurre la oxidación: ese es el ánodo.',
      dibujo: pilaFig('Zn', 'Cu', { roles: true, electrones: true, medidor: true, iones: true }),
    },
    mundo: {
      hecho: 'La pila alcalina se gasta por su polo negativo',
      parrafos: [
        'Una pila alcalina, como las de un control remoto, guarda dos sustancias separadas: zinc en polvo en el centro y dióxido de manganeso alrededor. Mientras la pila trabaja, el zinc se oxida y el dióxido de manganeso se reduce.',
        'Los electrones que suelta el zinc salen por el extremo plano de la pila, recorren el aparato y vuelven por el extremo que tiene el botón. Cuando casi todo el zinc se ha oxidado, la pila ya no puede dar corriente: está gastada.',
      ],
      figura: OBJ('linterna', 'El zinc va unido al extremo plano de la pila'),
      pregunta: {
        texto: '¿Qué polo de la pila alcalina va unido al zinc, y cómo se llama ese electrodo?',
        opciones: [
          { id: 'c', texto: 'El negativo: el zinc se oxida y es el ánodo', correcta: true },
          { id: 'positivo', texto: 'El positivo: el zinc se oxida y es el ánodo', error: 'EC3', siFuera: 'Bien el nombre: donde ocurre la oxidación está el ánodo. Pero en una pila los electrones salen del ánodo hacia el aparato, y por eso el ánodo es el polo negativo.' },
          { id: 'catodo', texto: 'El negativo: el zinc se reduce y es el cátodo', error: 'QM-PAPEL-REVES', siFuera: 'Bien el polo. Pero el zinc suelta electrones, así que se oxida, y el electrodo donde ocurre la oxidación es el ánodo; el cátodo es el dióxido de manganeso.' },
        ],
        porque: 'El zinc se oxida: es el ánodo. En una pila, del ánodo salen los electrones hacia el circuito, así que es el polo negativo: el extremo plano.',
      },
      fuente: 'OpenStax, Chemistry 2e, sección 17.5: pila alcalina, con ánodo de zinc y cátodo de dióxido de manganeso.',
    },
    resuelve: { pieza: 'quim-celda', generar: s => resolverDesde(TIPOS1, s) },
    ahoraTu: { pieza: 'quim-celda', voz: 'Busca primero cuál de los dos se oxida.', generar: s => desdeGenerador(TIPOS1, s) },
  };
