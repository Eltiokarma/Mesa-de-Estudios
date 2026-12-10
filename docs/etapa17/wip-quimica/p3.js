
  // =====================================================================================================================
  // ---------- Idea 3: reacciones que ocurren solas (otra Predice: qué metal burbujea en un ácido) ----------
  // Objeto: un clavo de hierro en un vaso con sulfato de cobre (quim-electro). Juego: un metal en la disolución de un ion,
  // con la flecha sobre la escala (seis pares, sin el hidrógeno). Cambia: el metal y el ion · Permanece: la escala · Debe
  // verse: el metal reacciona cuando el par del ion está más arriba que el suyo, y el E° sale positivo. Se reserva: el par
  // H⁺/H₂ (la Predice: el ácido). Errores: QM-ACIDO-TODO (todo metal reacciona con un ácido), QM-ESCALA-REVES, EC8.
  const PARES3 = ['Mg', 'Zn', 'Fe', 'Ni', 'Cu', 'Ag'];
  const e3 = v => red(E0(v.ion) - E0(v.met));
  const lectura3 = v => (v.met === v.ion ? [`${simb(v.met)} en ${ion(v.ion)}: su propio ion, no cambia nada.`]
    : [`${simb(v.met)} en ${ion(v.ion)}: `, E_, ' = ', volt(e3(v)), e3(v) > 0 ? `; se cubre de ${nom(v.ion)}.` : '; no pasa nada.']);
  const escala3 = v => escala(PARES3, v.met === v.ion ? [] : [salto(E0(v.met), E0(v.ion), fV(e3(v)))], { llenos: [v.met, v.ion],
    alt: `Escala de potenciales con seis pares. Una lámina de ${nom(v.met)} en una disolución de ${ion(v.ion)}` + (v.met === v.ion ? ': es su propio ion.' : `: una flecha va del par ${parT(v.met)} al ${parT(v.ion)}, rotulada ${fV(e3(v))}.`) });
  const EZ = red(0 - E0('Zn')), ECU = red(0 - E0('Cu'));

  // Ejemplos de la idea 3. Los E° salen de la tabla del motor; revisados aparte (electroquimica.test.js). Letras de nivel 3: B, D, A, C, E.
  const EJEMPLOS_ESP = (() => {
    const E = [];
    const cuenta = (rd, ox) => { const v = red(E0(rd) - E0(ox)), b = E0(ox) < 0 ? Po(`(${sg(E0(ox))})`) : Po(sg(E0(ox))); return [Po(sg(E0(rd))), ' − ', b, ' = ', volt(v)]; };
    E.push({ nivel: 1, titulo: 'El signo manda', enunciado: 'Se mete una lámina de níquel en una disolución 1 mol/L de Cu²⁺. ¿Ocurre sola una reacción?', datos: dat(datoE('Ni'), datoE('Cu'), D.e),
      solucion: [{ texto: 'El Cu²⁺ se reduciría y el níquel se oxidaría.', ecuacion: cuenta('Cu', 'Ni') }, { texto: 'El E° es positivo: ocurre sola. El níquel se cubre de cobre.' }], respuesta: ['Sí: ', volt(0.59)] });
    E.push({ nivel: 1, titulo: 'Al revés no', enunciado: 'Se mete una lámina de cobre en una disolución 1 mol/L de Zn²⁺. ¿Ocurre sola una reacción?', datos: dat(datoE('Zn'), datoE('Cu'), D.e),
      solucion: [{ texto: 'El Zn²⁺ tendría que reducirse y el cobre oxidarse.', ecuacion: cuenta('Zn', 'Cu') }, { texto: 'El E° es negativo: no ocurre. La lámina queda igual.' }], respuesta: ['No: ', volt(-1.1)] });
    E.push({ nivel: 1, titulo: 'El agente oxidante', enunciado: 'En la reacción Zn + Cu²⁺ → Zn²⁺ + Cu, ¿cuál es el agente oxidante?', datos: dat(D.ag, D.ox),
      solucion: [{ texto: 'El ion Cu²⁺ gana dos electrones y queda como cobre: se reduce. La especie que se reduce es el agente oxidante.', ecuacion: conv(semiRed('Cu')) }], respuesta: ['El ion Cu²⁺'] });
    E.push({ nivel: 1, titulo: 'Plata en ácido', enunciado: 'Se echa un anillo de plata en ácido clorhídrico, que tiene iones H⁺ a 1 mol/L. ¿Ocurre sola una reacción?', datos: dat(datoE('Ag'), 'E°(H⁺/H₂) = 0,00 V', D.e),
      solucion: [{ texto: 'El H⁺ tendría que reducirse a hidrógeno y la plata oxidarse.', ecuacion: cuenta('H2', 'Ag') }, { texto: 'Negativo: la plata no reacciona con el ácido.' }], respuesta: ['No: ', volt(-0.8)] });
    E.push({ nivel: 1, titulo: 'Muy poco, pero positivo', enunciado: 'Se mete una lámina de estaño en una disolución 1 mol/L de Pb²⁺. ¿Ocurre sola una reacción?', datos: dat('E°(Sn²⁺/Sn) = −0,14 V', datoE('Pb'), D.e),
      solucion: [{ texto: 'El Pb²⁺ se reduciría y el estaño se oxidaría.', ecuacion: cuenta('Pb', 'Sn') }, { texto: 'Es muy poco, pero es positivo: ocurre sola. Lo que decide es el signo.' }], respuesta: ['Sí: ', volt(0.01)] });
    E.push({ nivel: 2, titulo: 'Un tanque de hierro', enunciado: '¿Se puede guardar una disolución de CuSO₄, con iones Cu²⁺, en un tanque de hierro sin que el tanque se gaste?', datos: dat(datoE('Fe'), datoE('Cu'), D.e),
      solucion: [{ texto: 'Si el hierro reaccionara, el Cu²⁺ se reduciría y el hierro se oxidaría.', ecuacion: cuenta('Cu', 'Fe') }, { texto: 'Es positivo: la reacción ocurre sola. El hierro se disuelve como Fe²⁺ y el tanque se gasta.' }],
      respuesta: ['No: el hierro reacciona'] });
    E.push({ nivel: 2, titulo: 'La que sí ocurre', enunciado: `¿Ocurre sola la reacción ${nb('Pb + Ni²⁺ → Pb²⁺ + Ni')}? Si no, ¿cuál ocurre?`, datos: dat(datoE('Ni'), datoE('Pb'), D.e),
      solucion: [{ texto: 'Así escrita, se reduce el Ni²⁺ y se oxida el plomo.', ecuacion: cuenta('Ni', 'Pb') }, { texto: 'Es negativo: no ocurre. Ocurre sola la inversa, con el mismo número y el signo cambiado.', ecuacion: ['Ni + Pb²⁺ → Ni²⁺ + Pb', SEP, E_, ' = ', volt(0.12)] }],
      respuesta: [`No; ocurre ${nb('Ni + Pb²⁺ → Ni²⁺ + Pb')}`] });
    E.push({ nivel: 2, titulo: 'Sacar el hierro', enunciado: 'Se quiere sacar el hierro de una disolución de FeSO₄, con iones Fe²⁺, metiendo otro metal. ¿Cuál sirve: cobre, plata, zinc o níquel?', datos: dat(datoE('Zn'), datoE('Fe'), datoE('Ni'), datoE('Cu'), datoE('Ag')),
      solucion: [{ texto: 'Para que el Fe²⁺ se reduzca, el otro metal debe oxidarse, y el E° tiene que salir positivo: su par debe estar más abajo que el del hierro.' }, { texto: 'Solo el zinc está más abajo.', ecuacion: cuenta('Fe', 'Zn') }],
      respuesta: ['El zinc'] });
    E.push({ nivel: 2, titulo: 'El mejor reductor', enunciado: 'Entre magnesio, hierro y cobre, ¿cuál es el agente reductor más fuerte?', datos: dat(datoE('Mg'), datoE('Fe'), datoE('Cu'), D.ag),
      solucion: [{ texto: 'El agente reductor se oxida. Se oxida con más facilidad el metal cuyo par está más abajo en la escala.' }, { texto: 'El más bajo es el magnesio, con −2,37 V: es el reductor más fuerte de los tres.' }], respuesta: ['El magnesio'] });
    E.push({ nivel: 2, titulo: 'Un metal, dos disoluciones', enunciado: 'Una lámina de níquel se mete en una disolución de Cu²⁺ y otra igual, en una de Zn²⁺. ¿En cuál ocurre una reacción?', datos: dat(datoE('Zn'), datoE('Ni'), datoE('Cu'), D.e),
      solucion: [{ texto: 'Con el Cu²⁺:', ecuacion: cuenta('Cu', 'Ni') }, { texto: 'Con el Zn²⁺:', ecuacion: cuenta('Zn', 'Ni') }, { texto: 'Solo la primera es positiva.' }], respuesta: ['Solo en la de Cu²⁺'] });
    // Nivel 3
    {
      const al = alternativas('Sí: E° = +1,24 V', [{ v: 'No: E° = −1,24 V', por: 'resta al revés, el hierro menos la plata' }, { v: 'Sí: E° = +0,36 V', por: 'suma: 0,80 + (−0,44) = 0,36 V' },
        { v: 'Sí: E° = +2,04 V', por: 'multiplica la plata por 2: 2 · 0,80 + 0,44 = 2,04 V' }, { v: 'No: E° = +1,24 V', por: 'calcula bien, pero cree que un E° positivo no ocurre' }], 'B');
      E.push({ nivel: 3, titulo: 'Hierro en plata', enunciado: 'Se mete un clavo de hierro en una disolución 1 mol/L de AgNO₃, que tiene iones Ag⁺. Ocurriría ' + nb('Fe + 2 Ag⁺ → Fe²⁺ + 2 Ag') + '. ¿Ocurre sola, y con qué E°?', datos: dat(datoE('Fe'), datoE('Ag'), D.e), alternativas: al.alternativas,
        solucion: [{ texto: 'Se reduce el Ag⁺ y se oxida el hierro; el 2 no toca el potencial.', ecuacion: cuenta('Ag', 'Fe') }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('De cobre', [{ v: 'De zinc', por: 'da −0,13 − (−0,76) = +0,63 V' }, { v: 'De hierro', por: 'da +0,31 V' },
        { v: 'De níquel', por: 'da +0,12 V' }, { v: 'De magnesio', por: 'da +2,24 V: los cuatro se gastan' }], 'D');
      E.push({ nivel: 3, titulo: 'El recipiente que aguanta', enunciado: 'Se quiere guardar una disolución 1 mol/L de Pb(NO₃)₂, con iones Pb²⁺. ¿De qué metal debe ser el recipiente para que no reaccione?', datos: dat(datoE('Mg'), datoE('Zn'), datoE('Fe'), datoE('Ni'), datoE('Pb'), datoE('Cu')), alternativas: al.alternativas,
        solucion: [{ texto: 'El recipiente no reacciona si su par está más arriba que el del plomo: así el E° sale negativo. De la lista, solo el cobre.', ecuacion: cuenta('Pb', 'Cu') }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('Ag⁺', [{ v: 'Zn²⁺', por: 'lee la escala al revés' }, { v: 'Ag', por: 'elige el metal y no su ion: la plata metálica no gana electrones' },
        { v: 'Zn', por: 'elige el reductor más fuerte' }, { v: 'Fe²⁺', por: 'se queda con el ion del medio de la escala' }], 'A');
      E.push({ nivel: 3, titulo: 'El oxidante más fuerte', enunciado: 'Se comparan los pares Zn²⁺/Zn, Fe²⁺/Fe y Ag⁺/Ag. ¿Cuál especie es el agente oxidante más fuerte?', datos: dat(datoE('Zn'), datoE('Fe'), datoE('Ag'), D.ag), alternativas: al.alternativas,
        solucion: [{ texto: 'El agente oxidante se reduce: es el ion de un par. El que más tiende a reducirse es el del par más alto, Ag⁺/Ag, con +0,80 V.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('VFV', [{ v: 'VVV', por: 'cree que todo metal desplaza al ion de otro' }, { v: 'FVF', por: 'lee la escala al revés' },
        { v: 'VFF', por: 'confunde el agente reductor con el oxidante' }, { v: 'FFV', por: 'resta al revés y obtiene −0,59 V' }], 'C');
      E.push({ nivel: 3, titulo: 'Dos vasos cruzados', enunciado: 'Níquel en CuSO₄ y cobre en NiSO₄, a 1 mol/L. I. En el primer vaso, E° = +0,59 V. II. En el segundo ocurre ' + nb('Cu + Ni²⁺ → Cu²⁺ + Ni') + '. III. El níquel es el reductor del primero. ¿Qué secuencia es correcta?',
        datos: dat(datoE('Ni'), datoE('Cu'), D.e, D.ag), alternativas: al.alternativas,
        solucion: [{ texto: 'I: Cu²⁺ con níquel da +0,59 V, verdadera. II: es la inversa, con −0,59 V, falsa. III: el níquel se oxida, así que es el reductor, verdadera.', ecuacion: cuenta('Cu', 'Ni') }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('3', [{ v: '6', por: 'cree que todo metal desplaza al ion de otro' }, { v: '0', por: 'cree que dos metales distintos no reaccionan' },
        { v: '1', por: 'cuenta solo la de mayor E°, zinc en Cu²⁺' }, { v: '2', por: 'cuenta solo las del zinc' }], 'E');
      E.push({ nivel: 3, titulo: 'Seis combinaciones', enunciado: 'Se tienen láminas de zinc, níquel y cobre, y disoluciones 1 mol/L de Zn²⁺, Ni²⁺ y Cu²⁺. Cada lámina se mete en las disoluciones de los otros dos metales. ¿En cuántos de los seis vasos ocurre una reacción?',
        datos: dat(datoE('Zn'), datoE('Ni'), datoE('Cu'), D.e), alternativas: al.alternativas,
        solucion: [{ texto: 'Reacciona cada metal con los iones de los pares más altos que el suyo: el zinc con Ni²⁺ y con Cu²⁺, y el níquel con Cu²⁺. El cobre, con ninguno.', ecuacion: ['Zn/Ni²⁺: +0,51 V', SEP, 'Zn/Cu²⁺: +1,10 V', SEP, 'Ni/Cu²⁺: +0,59 V'] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS3 = MP.TIPOS_POR_IDEA.espontaneidad;
  const ideaEsp = {
    id: 'espontaneidad',
    titulo: 'Reacciones que ocurren solas',
    pregunta: '¿Cómo saber si una reacción redox ocurre sola?',
    temas: ['Espontaneidad redox'],
    pieza: 'recta',
    aprendizaje: 'Una redox ocurre sola si su E° es positivo. Si sale negativo, la que ocurre sola es la reacción inversa.',
    actividad: 'Meter un metal en la disolución de otro y ver si reacciona.',
    lee: {
      tarjetas: [
        { titulo: 'Un clavo que cambia de color', texto: 'Un clavo de hierro metido en una disolución azul de sulfato de cobre se cubre, en minutos, de una capa rojiza de cobre. Nadie lo empuja: la reacción ocurre sola, es una reacción espontánea. En cambio, una lámina de cobre en una disolución de hierro queda igual.',
          pieza: 'quim-electro', dibujo: OBJ('clavo', 'Un clavo de hierro en sulfato de cobre', { capa: true }) },
        { titulo: 'Sin pila, la misma reacción', texto: 'Es la misma redox de una pila, con el metal y el ion juntos en un vaso: los electrones pasan directo del metal al ion. Su E° se calcula como la fem: el potencial de quien se reduce menos el de quien se oxida.' },
        { titulo: 'Prueba combinaciones', texto: 'Elige un metal y la disolución de un ion. La flecha va del par del metal al par del ion. Mira cuándo el metal se cubre y qué signo tiene el número.' },
      ],
    },
    ejemplos: EJEMPLOS_ESP,
    juega: {
      pieza: 'recta',
      consigna: 'Mete un metal en la disolución de un ion. La flecha va del par del metal al del ion, con el E° de la reacción.',
      mision: { texto: 'Encuentra un metal y una disolución que no reaccionen.', logrado: v => v.met !== v.ion && e3(v) < 0,
        bien: 'Ahí no pasa nada: el E° sale negativo.',
        pista: 'Fíjate hacia dónde apunta la flecha.' },
      voz: 'Compara el signo del número con lo que le pasa al metal.',
      leyenda: [{ s: E_, t: 'el potencial de la reacción, en voltios' }, { s: '→', t: 'del par del metal al del ion' }],
      controles: [
        { id: 'met', etiqueta: 'Metal', inicio: 'Zn', opciones: PARES3.map(x => ({ valor: x, texto: nom(x) })) },
        { id: 'ion', etiqueta: 'Disolución', inicio: 'Cu', opciones: PARES3.slice().reverse().map(x => ({ valor: x, texto: ion(x) })) },
      ],
      dibujo: v => REC(escala3(v)),
      lectura: lectura3,
      minimo: 3,
    },
    predice: {
      pregunta: 'Un trozo de zinc y uno de cobre se echan en ácido clorhídrico, que tiene iones H⁺ a 1 mol/L. Si un metal reacciona, el H⁺ se reduce a hidrógeno y salen burbujas. ¿Cuál burbujea?',
      datos: [datoE('Zn'), datoE('Cu'), 'E°(H⁺/H₂) = 0,00 V: 2 H⁺ + 2 e⁻ → H₂'].map(conv),
      voz: 'Ubica el par del hidrógeno en la escala.',
      opciones: [
        { id: 'los-dos', texto: 'Los dos: todo metal reacciona con un ácido', error: 'QM-ACIDO-TODO', siFuera: 'Bien que el zinc reacciona. Pero con el cobre, el E° sería 0,00 − 0,34 = −0,34 V: negativo, así que el cobre no reacciona con el ácido.' },
        { id: 'c', texto: 'Solo el zinc', correcta: true },
        { id: 'cobre', texto: 'Solo el cobre', error: 'QM-ESCALA-REVES', siFuera: 'Bien que solo uno reacciona. Pero es el de par más bajo: con el zinc, E° = 0,00 + 0,76 = +0,76 V; con el cobre, −0,34 V.' },
        { id: 'ninguno', texto: 'Ninguno: el H⁺ no es el ion de un metal', error: 'QM-SOLO-METALES', siFuera: 'Bien que el H⁺ no es el ion de un metal. Pero tiene su par en la escala, con 0,00 V, y el zinc está más abajo: con él, E° = +0,76 V y la reacción ocurre.' },
      ],
      dibujo: REC(escala(['Zn', 'Cu', 'H2'])),
      revelar: REC(escala(['Zn', 'Cu', 'H2'], [salto(E0('Zn'), 0, fV(EZ)), salto(E0('Cu'), 0, fV(ECU))])),
      coincide: 'Coincide: solo el zinc. Su par está más abajo que el del hidrógeno; el del cobre, más arriba.',
      noCoincide: 'Burbujea solo el zinc: su par está más abajo que el del hidrógeno, y el del cobre, más arriba.',
    },
    mira: {
      pieza: 'recta',
      datos: escala(['Zn', 'Cu', 'H2'], [salto(E0('Zn'), 0, fV(EZ), { desde: 1 }), salto(E0('Cu'), 0, fV(ECU), { desde: 2 })]),
      voz: 'Pongamos el hidrógeno en la escala.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El ion del ácido es H⁺. Su par, H⁺/H₂, vale 0,00 V: queda entre el zinc y el cobre.' },
        { estado: { corte: 1 }, texto: 'Con el zinc, el H⁺ se reduce y el zinc se oxida. El E° es positivo: ocurre sola y salen burbujas de hidrógeno.', ecuacion: [E_, ' = ', volt(0), ' − ', Po('(−0,76 V)'), ' = ', volt(EZ)] },
        { estado: { corte: 2 }, texto: 'Con el cobre, el E° sale negativo: el cobre no reacciona con el ácido.', ecuacion: [E_, ' = ', volt(0), ' − ', Po('0,34 V'), ' = ', volt(ECU)] },
        { estado: { corte: 2 }, texto: 'Si el E° de una reacción es negativo, la que ocurre sola es la inversa, con el signo cambiado.', ecuacion: ['H₂ + Cu²⁺ → 2 H⁺ + Cu', SEP, E_, ' = ', volt(-ECU)] },
        { estado: { corte: 2 }, texto: 'En la escala: un metal reacciona solo con los iones de los pares que están más arriba que el suyo, como viste en el juego.' },
      ],
    },
    regla: {
      texto: 'Una reacción redox ocurre sola si su E° es positivo. Ese E° es el potencial de reducción de quien se reduce menos el de quien se oxida. Si sale negativo, no ocurre sola: la que ocurre sola es la reacción inversa, con el signo cambiado.',
      ecuacion: [E_, ' = ', { llave: [E_], nota: 'del que se reduce' }, ' − ', { llave: [E_], nota: 'del que se oxida' }],
      condicion: 'las especies están a 1 mol/L y a 25 °C, y se tocan. El signo dice si la reacción ocurre, no qué tan rápido.',
      voz: 'Primero decide quién se reduce; después, el signo.',
      dibujo: REC(escala(['Zn', 'Cu', 'H2'], [salto(E0('Zn'), 0, fV(EZ)), salto(E0('Cu'), 0, fV(ECU))])),
    },
    mundo: {
      hecho: 'El zinc se gasta para cuidar al acero',
      parrafos: [
        'Muchos clavos, alambres y postes de acero se galvanizan: se cubren con una capa de zinc. Si la capa se raya y el acero queda al aire húmedo, el que se oxida primero es el zinc, no el hierro del acero.',
        'El zinc se va gastando de a poco, y mientras quede zinc alrededor de la raya, el acero casi no se oxida. Por eso se dice que el zinc se sacrifica por el acero.',
      ],
      figura: OBJ('clavo', 'Un clavo galvanizado'),
      pregunta: {
        texto: '¿Por qué se oxida el zinc y no el hierro del acero?',
        opciones: [
          { id: 'c', texto: 'Su par está más abajo que el del hierro', correcta: true },
          { id: 'reves', texto: 'Su par está más arriba que el del hierro', error: 'QM-ESCALA-REVES', siFuera: 'Bien que la escala lo decide. Pero el zinc tiene −0,76 V y el hierro −0,44 V: el zinc está más abajo, y el de más abajo es el que se oxida.' },
          { id: 'reduce', texto: 'El zinc se reduce y forma una capa', error: 'QM-PAPEL-REVES', siFuera: 'Bien que el zinc protege. Pero no se reduce: pierde electrones, se oxida, y así el hierro no tiene que oxidarse.' },
        ],
        porque: 'Entre zinc y hierro, se oxida el de menor potencial de reducción: el zinc, con −0,76 V contra −0,44 V.',
      },
      fuente: 'American Galvanizers Association, «What is cathodic protection?» (zinc que se sacrifica sobre el acero).',
    },
    resuelve: { pieza: 'recta', generar: s => resolverDesde(TIPOS3, s) },
    ahoraTu: { pieza: 'recta', voz: 'Decide primero quién se reduce.', generar: s => desdeGenerador(TIPOS3, s) },
  };
