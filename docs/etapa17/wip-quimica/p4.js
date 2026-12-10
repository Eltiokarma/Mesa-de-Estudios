
  // =====================================================================================================================
  // ---------- Idea 4: la electrólisis (nueva) ----------
  // Objeto: un vaso con agua, dos barras de grafito y una fuente, con burbujas en las dos barras (quim-electro). Juego: la
  // fuente conectada a una celda con NaCl fundido; se elige de qué lado queda su polo positivo y se enciende. Cambia: el
  // lado del polo positivo y el encendido · Permanece: la sal fundida, sin agua · Debe verse: el sodio sale siempre en el
  // electrodo unido al polo negativo, y el cloro en el otro. Se reserva: la misma sal disuelta en agua (la Predice).
  // Errores: EC7 (sale sodio desde el agua), QM-ELECTRODOS, QM-GASES-AGUA (el oxígeno en el cátodo, trampa de 2024-I).
  // Una celda electrolítica de grafito: `fu`, el lado del polo positivo; `on`, encendida; `sal`, qué hay en el vaso.
  function celdaE(fu, on, o = {}) {
    const sal = o.sal || 'NaCl fundido', cat = o.cat || { producto: 'Na' }, an = o.an || { producto: 'Cl₂', gas: true };
    const lado = k => (k === fu ? Object.assign({ electrodo: 'C', polo: '+' }, on ? Object.assign({ rol: 'ánodo', proceso: 'oxidación' }, an) : {})
      : Object.assign({ electrodo: 'C', polo: '−' }, on ? Object.assign({ rol: 'cátodo', proceso: 'reducción' }, cat) : {}));
    const ladoCat = fu === 'izq' ? 'der' : 'izq', dice = k => (k === 'izq' ? 'izquierda' : 'derecha');
    const d = { tipo: 'electrolitica', fuente: fu, disolucion: sal, cationes: o.cationes || 'Na⁺', aniones: o.aniones || 'Cl⁻', izq: lado('izq'), der: lado('der'),
      electrones: on ? ladoCat : null, iones: on, medidor: on ? '5 V' : null };
    if (on && o.flujo !== undefined) d.flujo = o.flujo;
    if (o.desde) d.desde = o.desde;
    d.alt = `Celda electrolítica con ${sal} y dos barras de grafito. El polo positivo de la fuente va a la barra de la ${dice(fu)}. `
      + (on ? `La fuente está encendida: la barra de la ${dice(ladoCat)} es el cátodo, donde sale ${cat.producto}; la otra es el ánodo, donde sale ${an.producto}. Los electrones van por el cable hacia el cátodo.` : 'La fuente está apagada.');
    return d;
  }
  const on4 = v => v.on === 'si';
  const lectura4 = v => (!on4(v) ? ['Fuente apagada: no pasa nada.'] : [`Sale sodio a la ${v.fu === 'izq' ? 'derecha' : 'izquierda'} y cloro a la ${v.fu === 'izq' ? 'izquierda' : 'derecha'}.`]);
  const ACUOSA = { sal: 'NaCl en agua', cat: { producto: 'H₂', gas: true }, an: { producto: 'Cl₂', gas: true } };

  // Ejemplos de la idea 4. Los productos salen de la regla y de la tabla del motor (MP.productosAcuosa); revisados aparte. Letras de nivel 3: E, C, D, A, B.
  const EJEMPLOS_ELEC = (() => {
    const E = [], acu = (sal, cat, an, extra = {}) => MP.productosAcuosa(Object.assign({ sal, cat, an }, extra));
    E.push({ nivel: 1, titulo: 'Lo que sale en el cátodo', enunciado: 'Se electroliza KCl fundido con barras de grafito. ¿Qué se obtiene en el cátodo?', datos: dat('KCl fundido: sin agua, solo tiene los iones K⁺ y Cl⁻', D.ac),
      solucion: [{ texto: 'Al cátodo van los cationes, K⁺, y ahí ganan electrones: se reducen a potasio metálico.', ecuacion: conv(`Cátodo: ${semiRed('K')}`) }], respuesta: ['Potasio, K'] });
    E.push({ nivel: 1, titulo: 'El polo del ánodo', enunciado: 'En una electrólisis, ¿a qué polo de la fuente va unido el ánodo?', datos: dat(D.ac, D.polosE),
      solucion: [{ texto: 'La fuente le quita electrones al ánodo, donde ocurre la oxidación: el ánodo va al polo positivo. Es al revés que en una pila; el nombre del electrodo sigue la reacción.' }], respuesta: ['Al polo positivo'] });
    E.push({ nivel: 1, titulo: 'Hacia dónde van los iones', enunciado: 'Se electroliza MgCl₂ fundido. ¿Hacia qué electrodo van los iones Mg²⁺?', datos: dat('MgCl₂ fundido: solo tiene los iones Mg²⁺ y Cl⁻', D.polosE, D.ion),
      solucion: [{ texto: 'El Mg²⁺ es un catión, con carga positiva: lo atrae el electrodo unido al polo negativo, que es el cátodo. Ahí se reduce a magnesio.' }], respuesta: ['Al cátodo'] });
    { const P = acu('CuSO₄', 'Cu', 'SO₄²⁻');
      E.push({ nivel: 1, titulo: 'Cobre desde el agua', enunciado: 'Se electroliza una disolución acuosa de CuSO₄. En el cátodo pueden reducirse el Cu²⁺ o el agua. ¿Qué sale?', datos: dat(datoE('Cu'), D.agua, D.cat),
        solucion: [{ texto: 'El par del cobre, +0,34 V, está más arriba que el del agua, −0,83 V: se reduce el Cu²⁺.', ecuacion: conv(`Cátodo: ${semiRed('Cu')}`) }], respuesta: [`${P.cat}, cobre metálico`] }); }
    { const P = acu('Na₂SO₄', 'Na', 'SO₄²⁻');
      E.push({ nivel: 1, titulo: 'El agua en el ánodo', enunciado: 'Se electroliza una disolución acuosa de Na₂SO₄. El ion SO₄²⁻ no se oxida en agua. ¿Qué sale en el ánodo?', datos: dat(D.aguaAn),
        solucion: [{ texto: 'Como el sulfato no se oxida, en el ánodo se oxida el agua: sale oxígeno.', ecuacion: conv(`Ánodo: ${D.aguaAn.split(': ')[1]}`) }], respuesta: [`${P.an}, oxígeno`] }); }
    E.push({ nivel: 2, titulo: 'Sal de mesa en agua', enunciado: 'Se electroliza agua con mucha sal, NaCl concentrado. ¿Qué sale en cada electrodo, y qué queda disuelto?', datos: dat(datoE('Na'), D.agua, D.cat, 'En una disolución concentrada, el ion Cl⁻ se oxida antes que el agua'),
      solucion: [{ texto: 'Cátodo: −2,71 V es menor que −0,83 V; se reduce el agua y sale H₂, con iones OH⁻. Ánodo: se oxida el Cl⁻ y sale Cl₂.', ecuacion: ['Cátodo (−): H₂', SEP, 'Ánodo (+): Cl₂'] },
        { texto: 'En el agua quedan los iones Na⁺ y OH⁻: una disolución de NaOH.', ecuacion: ['2 NaCl + 2 H₂O → 2 NaOH + H₂ + Cl₂'] }], respuesta: ['H₂ y Cl₂; queda NaOH'] });
    E.push({ nivel: 2, titulo: 'Los dos gases del agua', enunciado: 'Se electroliza agua con un poco de Na₂SO₄, que no se gasta. ¿Qué gas sale en cada electrodo y cuántas moléculas de H₂ salen por cada una de O₂?', datos: dat(D.agua, D.aguaAn),
      solucion: [{ texto: 'En el cátodo se reduce el agua y sale H₂; en el ánodo se oxida y sale O₂.' }, { texto: 'Para igualar electrones, la del cátodo va por 2: cuatro electrones dan dos H₂ y un O₂.', ecuacion: ['2 H₂O → 2 H₂ + O₂'] }],
      respuesta: ['H₂ en el cátodo y O₂ en el ánodo; 2 por cada 1'] });
    { const c = MC.electrolisis('Zn', 'Cu');
      E.push({ nivel: 2, titulo: 'La pila forzada', enunciado: 'Una fuente fuerza la reacción Cu + Zn²⁺ → Cu²⁺ + Zn, al revés que en la pila de zinc y cobre. ¿Qué electrodo es el ánodo, y a qué polo va?', datos: dat(D.an, D.polosE),
        solucion: [{ texto: 'Ahora el cobre pierde electrones: se oxida, y su electrodo es el ánodo.', ecuacion: conv(c.oxidacion.texto) }, { texto: 'En una electrólisis, el ánodo va al polo positivo de la fuente. En la pila era el zinc, y era negativo.' }],
        respuesta: ['El de cobre, unido al polo positivo'] }); }
    E.push({ nivel: 2, titulo: '¿Alcanza la fuente?', enunciado: 'Para forzar Cu + Zn²⁺ → Cu²⁺ + Zn se usa una fuente de 1,0 V. ¿Alcanza?', datos: dat(datoE('Zn'), datoE('Cu'), D.e),
      solucion: [{ texto: 'La reacción tiene E° negativo: no ocurre sola.', ecuacion: [E_, ' = ', volt(-0.76), ' − ', Po('0,34 V'), ' = ', volt(-1.1)] }, { texto: 'Para forzarla, la fuente debe dar más de 1,10 V. Con 1,0 V no alcanza.' }],
      respuesta: ['No: hacen falta más de 1,10 V'] });
    { const P = acu('AgNO₃', 'Ag', 'NO₃⁻');
      E.push({ nivel: 2, titulo: 'Plata en una cuchara', enunciado: 'Se electroliza una disolución acuosa de AgNO₃. El ion NO₃⁻ no se oxida en agua. ¿Qué sale en cada electrodo?', datos: dat(datoE('Ag'), D.agua, D.cat, D.aguaAn),
        solucion: [{ texto: 'Cátodo: +0,80 V es mayor que −0,83 V; se reduce el Ag⁺ y se deposita plata.' }, { texto: 'Ánodo: el nitrato no se oxida; lo hace el agua y sale O₂.', ecuacion: [`Cátodo (−): ${P.cat}${SEP}Ánodo (+): ${P.an}`] }], respuesta: ['Plata en el cátodo y O₂ en el ánodo'] }); }
    // Nivel 3
    {
      const al = alternativas('Ca en el cátodo y Br₂ en el ánodo', [{ v: 'Br₂ en el cátodo y Ca en el ánodo', por: 'cambia los electrodos' }, { v: 'H₂ en el cátodo y Br₂ en el ánodo', por: 'pone agua en una sal fundida' },
        { v: 'Ca en el cátodo y O₂ en el ánodo', por: 'también pone agua, ahora en el ánodo' }, { v: 'Nada: los iones solo se separan', por: 'cree que la corriente solo separa los iones' }], 'E');
      E.push({ nivel: 3, titulo: 'Bromuro de calcio fundido', enunciado: 'Se electroliza CaBr₂ fundido con barras de grafito. ¿Qué se obtiene?', datos: dat('CaBr₂ fundido: sin agua, solo tiene los iones Ca²⁺ y Br⁻', D.ac), alternativas: al.alternativas,
        solucion: [{ texto: 'Al cátodo va el Ca²⁺ y se reduce a calcio; al ánodo va el Br⁻ y se oxida a bromo.', ecuacion: conv(`Cátodo: ${semiRed('Ca')}${SEP}Ánodo: 2 Br⁻ → Br₂ + 2 e⁻`) }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('H₂ en el cátodo y O₂ en el ánodo', [{ v: 'K en el cátodo y O₂ en el ánodo', por: 'deposita potasio desde el agua' }, { v: 'H₂ en el cátodo y NO₂ en el ánodo', por: 'oxida el nitrato' },
        { v: 'K en el cátodo y NO₂ en el ánodo', por: 'la trata como si estuviera fundida' }, { v: 'O₂ en el cátodo y H₂ en el ánodo', por: 'cambia los gases de electrodo' }], 'C');
      E.push({ nivel: 3, titulo: 'Nitrato de potasio en agua', enunciado: 'Se electroliza una disolución acuosa de KNO₃. El ion NO₃⁻ no se oxida en agua. ¿Qué se obtiene?', datos: dat(datoE('K'), D.agua, D.cat, D.aguaAn), alternativas: al.alternativas,
        solucion: [{ texto: 'Cátodo: −2,93 V es menor que −0,83 V; se reduce el agua y sale H₂. Ánodo: el nitrato no se oxida; sale O₂.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('VFF', [{ v: 'VVF', por: 'cree que en el ánodo siempre se oxida el agua' }, { v: 'FFF', por: 'pone el cátodo en el polo positivo, como en una pila' },
        { v: 'VFV', por: 'manda los aniones al cátodo' }, { v: 'FVV', por: 'cambia todos los papeles' }], 'D');
      E.push({ nivel: 3, titulo: 'Cloruro de cobre en agua', enunciado: 'Se electroliza CuCl₂ concentrado en agua. I. El cobre se deposita en el electrodo unido al polo negativo. II. En el ánodo sale O₂. III. Los iones Cl⁻ van hacia el cátodo. ¿Qué secuencia es correcta?',
        datos: dat(datoE('Cu'), D.agua, 'En una disolución concentrada, el ion Cl⁻ se oxida antes que el agua', D.polosE), alternativas: al.alternativas,
        solucion: [{ texto: 'El Cu²⁺ se reduce en el cátodo, unido al polo negativo: I es verdadera. En el ánodo se oxida el Cl⁻ y sale Cl₂: II es falsa. El Cl⁻ es un anión y va al ánodo: III es falsa.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Los signos de los polos; los nombres no', [{ v: 'Los nombres; los signos no', por: 'cree que el ánodo cambia de reacción' }, { v: 'Los nombres y los signos', por: 'cree que todo se invierte' },
        { v: 'Nada: todo queda igual', por: 'lleva los signos de la pila a la electrólisis' }, { v: 'Que la reducción pasa al ánodo', por: 'cambia la reacción de cada electrodo' }], 'A');
      E.push({ nivel: 3, titulo: 'Pila y electrólisis', enunciado: 'Se compara una pila con una celda electrolítica. ¿Qué cambia de una a la otra?', datos: dat(D.an, D.ca, D.polo, D.polosE), alternativas: al.alternativas,
        solucion: [{ texto: 'En las dos, el ánodo es donde ocurre la oxidación y el cátodo, donde ocurre la reducción. Lo que se invierte es el signo: en la pila el ánodo es negativo; en la electrólisis, positivo.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Cobre', [{ v: 'Sodio', por: 'cree que todo metal se deposita desde su disolución' }, { v: 'Potasio', por: 'mira el ion y no el potencial' },
        { v: 'Magnesio', por: 'no compara con el agua' }, { v: 'Calcio', por: 'lee la escala al revés' }], 'B');
      E.push({ nivel: 3, titulo: 'Desde el agua', enunciado: 'Se electrolizan, por separado, disoluciones acuosas de sales de sodio, potasio, magnesio, cobre y calcio. ¿De cuál se deposita el metal en el cátodo?',
        datos: dat('E°: K⁺/K −2,93 V; Ca²⁺/Ca −2,87 V; Na⁺/Na −2,71 V', datoE('Mg'), datoE('Cu'), D.agua, D.cat), alternativas: al.alternativas,
        solucion: [{ texto: 'Se deposita el metal solo si su par está más arriba que el del agua, −0,83 V. De los cinco, solo el cobre, con +0,34 V. En los demás sale H₂.' }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS4 = MP.TIPOS_POR_IDEA['celda-electrolitica'];
  const ideaElec = {
    id: 'celda-electrolitica',
    titulo: 'La electrólisis',
    pregunta: '¿Qué pasa cuando una fuente empuja la reacción?',
    temas: ['Electrólisis'],
    pieza: 'quim-celda',
    aprendizaje: 'Una fuente fuerza una redox que no ocurre sola. El cátodo va al polo negativo; en agua, el agua puede reaccionar antes que la sal.',
    actividad: 'Conectar una fuente a una celda con sal fundida y ver dónde sale cada producto.',
    lee: {
      tarjetas: [
        { titulo: 'Una reacción a la fuerza', texto: 'En una pila, la reacción ocurre sola y da corriente. Al revés también se puede: una fuente de voltaje empuja electrones y obliga a ocurrir una redox que no ocurre sola. Eso es una electrólisis.',
          pieza: 'quim-electro', dibujo: OBJ('electrolisis', 'Un vaso con dos barras de grafito y una fuente') },
        { titulo: 'La celda electrolítica', texto: 'Un vaso con dos barras de grafito unidas a una fuente. Cada barra va a un polo: una al positivo y otra al negativo. El ánodo sigue siendo el electrodo donde ocurre la oxidación y el cátodo, donde ocurre la reducción.' },
        { titulo: 'Sal fundida', texto: 'El cloruro de sodio, NaCl, se funde a unos 800 °C. Fundido no tiene agua: solo iones Na⁺ y Cl⁻ que se mueven libres. Conecta la fuente y mira qué sale en cada barra.',
          pieza: 'quim-celda', dibujo: CEL(celdaE('der', false)) },
      ],
    },
    ejemplos: EJEMPLOS_ELEC,
    juega: {
      pieza: 'quim-celda',
      consigna: 'Una celda con NaCl fundido. Elige de qué lado va el polo positivo de la fuente y enciéndela.',
      mision: { texto: 'Haz que el sodio se deposite en la barra de la derecha.', logrado: v => on4(v) && v.fu === 'izq',
        bien: 'El sodio sale en la barra unida al polo negativo.',
        pista: 'Mira a qué polo va la barra donde sale el sodio.' },
      voz: 'Cambia el polo positivo de lado y mira el sodio.',
      leyenda: [{ s: e_, t: 'electrones: los puntos turquesa del cable' }, { s: '(+) y (−)', t: 'polos de la fuente' }],
      controles: [
        { id: 'fu', etiqueta: 'Polo positivo', inicio: 'der', opciones: [{ valor: 'izq', texto: 'a la izquierda' }, { valor: 'der', texto: 'a la derecha' }] },
        { id: 'on', etiqueta: 'Fuente', inicio: 'no', opciones: [{ valor: 'no', texto: 'apagada' }, { valor: 'si', texto: 'encendida' }] },
      ],
      dibujo: v => CEL(celdaE(v.fu, on4(v), { flujo: 0.3 })),
      lectura: lectura4,
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora la misma sal se disuelve en agua, bien concentrada, y se electroliza. En el cátodo pueden ganar electrones los iones Na⁺ o el agua. ¿Qué sale en el cátodo?',
      datos: [datoE('Na'), D.agua, 'La disolución tiene iones Na⁺ y Cl⁻, y mucha agua'].map(conv),
      voz: 'Compara los dos potenciales del cátodo.',
      opciones: [
        { id: 'sodio', texto: 'Sodio, como en la sal fundida', error: 'EC7', siFuera: 'Bien que al cátodo van los Na⁺. Pero ahí compiten con el agua, que tiene −0,83 V, más que −2,71 V: se reduce el agua, y el sodio se queda disuelto.' },
        { id: 'cloro', texto: 'Cloro', error: 'QM-ELECTRODOS', siFuera: 'Bien que sale cloro en esta celda. Pero sale en el ánodo, donde se oxida el Cl⁻; en el cátodo hay una reducción.' },
        { id: 'c', texto: 'Hidrógeno', correcta: true },
        { id: 'oxigeno', texto: 'Oxígeno', error: 'QM-GASES-AGUA', siFuera: 'Bien que el agua reacciona. Pero cuando el agua se reduce suelta hidrógeno; el oxígeno sale cuando el agua se oxida, en el ánodo.' },
      ],
      dibujo: CEL(celdaE('izq', false, ACUOSA)),
      revelar: CEL(celdaE('izq', true, ACUOSA)),
      coincide: 'Coincide: hidrógeno. El agua, con −0,83 V, se reduce antes que el Na⁺, con −2,71 V.',
      noCoincide: 'Sale hidrógeno: en el cátodo se reduce el agua, que tiene más potencial que el Na⁺.',
    },
    mira: {
      pieza: 'quim-celda',
      datos: celdaE('izq', true, Object.assign({ desde: { roles: 1, electrones: 1, iones: 1, productos: 2 } }, ACUOSA)),
      voz: 'Comparemos la sal fundida con la sal en agua.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En el juego, la sal fundida solo tenía Na⁺ y Cl⁻. En el cátodo se reducía el Na⁺ y salía sodio.', ecuacion: conv(`Cátodo: ${semiRed('Na')}`) },
        { estado: { corte: 1 }, texto: 'Con agua, al cátodo, unido al polo negativo, llegan los Na⁺, pero también está el agua. Puede reducirse cualquiera de los dos.' },
        { estado: { corte: 2 }, texto: 'Se reduce el de mayor potencial. El agua, con −0,83 V, gana al Na⁺, con −2,71 V: sale hidrógeno y quedan iones OH⁻.', ecuacion: conv(D.agua.split(': ')[1].replace(', a −0,83 V', '')) },
        { estado: { corte: 2 }, texto: 'En el ánodo, unido al polo positivo, se oxida el Cl⁻ de la sal concentrada y sale cloro.', ecuacion: ['2 Cl⁻ → Cl₂ + 2 ', e_] },
        { estado: { corte: 2 }, texto: 'Los nombres no cambian: ánodo, oxidación; cátodo, reducción. Los signos sí: aquí el cátodo es el negativo, al revés que en una pila.' },
        { estado: { corte: 2 }, texto: 'Por eso el sodio metálico no se saca del agua con sal: se saca de la sal fundida.' },
      ],
    },
    regla: {
      texto: 'En una electrólisis, una fuente obliga a ocurrir una redox que no ocurre sola. El cátodo va al polo negativo y recibe a los cationes, que se reducen; el ánodo va al positivo y recibe a los aniones, que se oxidan. Con agua, en el cátodo se reduce lo de mayor potencial: el catión o el agua.',
      ecuacion: [{ llave: ['Cátodo (−)'], nota: 'se reduce' }, SEP, { llave: ['Ánodo (+)'], nota: 'se oxida' }],
      condicion: 'hay una fuente conectada que da más voltios que los que la reacción pide. Con agua, se comparan los potenciales del catión y del agua, −0,83 V.',
      voz: 'Primero el polo de cada barra; después, quién se reduce.',
      dibujo: CEL(celdaE('izq', true, ACUOSA)),
    },
    mundo: {
      hecho: 'En Ilo, el cobre puro sale como cátodo',
      parrafos: [
        'En la refinería de cobre de Ilo, en Moquegua, el cobre se purifica por electrólisis. Las planchas de cobre impuro van al polo positivo, y unas láminas delgadas, al negativo, dentro de una disolución de sulfato de cobre.',
        'Durante días, el cobre de las planchas impuras pasa a la disolución y se deposita en las láminas. Las planchas que salen, de cobre casi puro, se venden con el nombre de cátodos.',
      ],
      pregunta: {
        texto: '¿Por qué las planchas de cobre puro se llaman cátodos?',
        opciones: [
          { id: 'c', texto: 'En ellas el Cu²⁺ se reduce y se deposita', correcta: true },
          { id: 'positivo', texto: 'Van unidas al polo positivo', error: 'EC3', siFuera: 'Bien que el polo decide. Pero en una electrólisis el cátodo va al polo negativo: el positivo es el de las planchas impuras, que se oxidan.' },
          { id: 'oxida', texto: 'En ellas el cobre se oxida', error: 'QM-PAPEL-REVES', siFuera: 'Bien que en las planchas hay una redox. Pero ahí el Cu²⁺ gana electrones: se reduce, y el electrodo donde ocurre la reducción es el cátodo.' },
        ],
        porque: 'El cátodo es donde ocurre la reducción: ahí el Cu²⁺ gana dos electrones y queda pegado como cobre.',
      },
      fuente: 'Southern Copper Corporation, Form 10-K 2024: refinería de Ilo, cátodos de cobre de 99,99 %.',
    },
    resuelve: { pieza: 'quim-celda', generar: s => resolverDesde(TIPOS4, s) },
    ahoraTu: { pieza: 'quim-celda', voz: 'Primero mira si hay agua.', generar: s => desdeGenerador(TIPOS4, s) },
  };
