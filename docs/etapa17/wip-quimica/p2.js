
  // =====================================================================================================================
  // ---------- Idea 2: la fem de una pila (nueva) ----------
  // Objeto: un multímetro con sus puntas sobre una pila (quim-electro). Juego: elegir dos pares de dos electrones sobre la
  // escala de potenciales y leer el voltímetro. Cambia: los dos metales · Permanece: la escala · Debe verse: lo que marca
  // el voltímetro es la distancia entre los dos pares, y se reduce el de arriba. Se reserva: qué pasa cuando una
  // semirreacción se multiplica para igualar electrones (la Predice): en el juego todos los pares son de dos electrones,
  // y no está la plata. Errores: EQ-09 (multiplica el potencial), fem-suma (suma), EC8 (resta al revés).
  const PARES2 = ['Mg', 'Zn', 'Fe', 'Ni', 'Pb', 'Cu'];
  const pila2 = v => (v.a === v.b ? null : MC.pila(v.a, v.b));
  // La escala del juego: los seis pares, los dos elegidos rellenos y una flecha del ánodo al cátodo con la lectura.
  function escala2(v) {
    const c = pila2(v);
    return escala(PARES2, c ? [salto(E0(c.anodo), E0(c.catodo), fFem(c.E))] : [], { llenos: [v.a, v.b],
      alt: `Escala de potenciales con seis pares: ${PARES2.map(x => `${parT(x)} ${fV(E0(x))}`).join('; ')}. Elegidos: ${nom(v.a)} y ${nom(v.b)}.`
        + (c ? ` Una flecha va del par ${parT(c.anodo)} al ${parT(c.catodo)}, rotulada ${fFem(c.E)}.` : ' Son el mismo par: no hay flecha.') });
  }
  const lectura2 = v => { const c = pila2(v); return c ? ['El voltímetro marca ', femV(c.E), `; cátodo: ${nom(c.catodo)}.`] : ['Dos electrodos iguales: marca ', femV(0), '.']; };
  const C2 = MC.celda({ anodo: 'Zn', catodo: 'Ag' });

  // Ejemplos de la idea 2. Las fem salen de MC.celda; revisadas aparte (electroquimica.test.js). Letras de nivel 3: D, E, B, C, A.
  const EJEMPLOS_FEM = (() => {
    const E = [], cel = (a, c) => MC.celda({ anodo: a, catodo: c });
    const cuenta = c => [Ecel, ' = ', volt(c.Ecatodo), ' − ', c.Eanodo < 0 ? Po(`(${fV(c.Eanodo)})`) : Po(`${f2(c.Eanodo)} V`), ' = ', femV(c.E)];
    E.push({ nivel: 1, titulo: 'Quién se reduce', enunciado: 'Una pila usa los pares Fe²⁺/Fe y Pb²⁺/Pb, con sus iones a 1 mol/L. ¿Qué electrodo es el cátodo?', datos: dat(datoE('Fe'), datoE('Pb'), D.ca),
      solucion: [{ texto: 'El par del plomo tiene el potencial más alto, −0,13 V contra −0,44 V: su ion es el que más tiende a ganar electrones. Se reduce el Pb²⁺, y el plomo es el cátodo.', ecuacion: conv(semiRed('Pb')) }],
      respuesta: ['El de plomo'] });
    { const c = cel('Ni', 'Cu');
      E.push({ nivel: 1, titulo: 'Una resta', enunciado: 'Una pila tiene un ánodo de níquel y un cátodo de cobre, en condiciones estándar. ¿Cuál es su fem?', datos: dat(datoE('Ni'), datoE('Cu'), D.fem),
        solucion: [{ texto: 'Al potencial del cátodo se le resta el del ánodo.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    { const c = cel('Zn', 'Fe');
      E.push({ nivel: 1, titulo: 'Dos potenciales negativos', enunciado: 'Una pila tiene un ánodo de zinc y un cátodo de hierro, en condiciones estándar. ¿Cuál es su fem?', datos: dat(datoE('Zn'), datoE('Fe'), D.fem),
        solucion: [{ texto: 'Los dos potenciales son negativos, pero el del hierro está más arriba en la escala. Restar un número negativo es sumar su valor.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    { const c = cel('Mg', 'Pb');
      E.push({ nivel: 1, titulo: 'De la notación a la fem', enunciado: `Una pila se anota ${c.notacion}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(D.nota, datoE('Mg'), datoE('Pb'), D.fem),
        solucion: [{ texto: 'El magnesio está a la izquierda: es el ánodo. El plomo es el cátodo.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    E.push({ nivel: 1, titulo: 'El voltímetro no dice cuál', enunciado: 'Un voltímetro conectado a una pila de níquel y plata marca 1,05 V. ¿Qué electrodo es el ánodo?', datos: dat(datoE('Ni'), datoE('Ag'), D.an),
      solucion: [{ texto: 'Se reduce el par de mayor potencial, el de la plata. El otro, el níquel, se oxida: es el ánodo.', ecuacion: conv(par('Ni').red + ' → ' + par('Ni').ox + ' + 2 e⁻') }], respuesta: ['El de níquel'] });
    { const c = cel('Al', 'Cu');
      E.push({ nivel: 2, titulo: 'Con coeficientes', enunciado: `En una pila ocurre ${c.reaccion.texto}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(datoE('Al'), datoE('Cu'), D.fem),
        solucion: [{ texto: 'El ion Cu²⁺ se reduce: el cobre es el cátodo y el aluminio, el ánodo. Los coeficientes 2 y 3 solo igualan los electrones.' },
          { texto: 'Los potenciales se usan tal como están en la tabla, sin multiplicarlos.', ecuacion: cuenta(c) }], respuesta: [femV(c.E)] }); }
    E.push({ nivel: 2, titulo: 'El potencial que falta', enunciado: 'Una pila con cátodo de cobre marca 1,10 V en condiciones estándar. ¿Cuál es el potencial de reducción del par de su ánodo, y de qué metal es?', datos: dat(datoE('Cu'), D.fem, datoE('Zn'), datoE('Fe')),
      solucion: [{ texto: 'De la fem se despeja el potencial del ánodo: es el del cátodo menos la fem.', ecuacion: [Ean, ' = ', volt(0.34), ' − ', femV(1.1), ' = ', volt(-0.76)] },
        { texto: 'Ese valor es el del par Zn²⁺/Zn: el ánodo es de zinc.' }], respuesta: [volt(-0.76), ': zinc'] });
    { const otros = ['Mg', 'Ni', 'Cu', 'Ag'].map(x => [x, MC.pila('Zn', x)]);
      E.push({ nivel: 2, titulo: 'La pareja que más da', enunciado: 'Se arma una pila con un electrodo de zinc y otro de magnesio, níquel, cobre o plata. ¿Con cuál de los cuatro marca más?', datos: dat(datoE('Zn'), datoE('Mg'), datoE('Ni'), datoE('Cu'), datoE('Ag')),
        solucion: [{ texto: 'Con magnesio, el zinc pasa a ser el cátodo, porque su par está más arriba. Las cuatro fem son:', ecuacion: [otros.map(([x, c]) => `${x}: ${fFem(c.E)}`).join(SEP)] },
          { texto: 'La mayor es la del magnesio: lo que cuenta es la distancia entre los dos pares, esté el zinc arriba o abajo.' }], respuesta: ['Con magnesio'] }); }
    { const c = MC.pila('Cu', 'Mg');
      E.push({ nivel: 2, titulo: 'La pila dibujada al revés', enunciado: 'En la pila del dibujo, el cobre está a la izquierda y el magnesio a la derecha, en condiciones estándar. ¿Cuál es su fem?', datos: dat(datoE('Cu'), datoE('Mg'), D.fem),
        figura: pilaFig('Cu', 'Mg', {}),
        solucion: [{ texto: 'El lado del dibujo no cuenta: se reduce el par de mayor potencial, el del cobre. El magnesio es el ánodo, aunque esté a la derecha.' }, { texto: 'Cátodo menos ánodo:', ecuacion: cuenta(c) }],
        respuesta: [femV(c.E)] }); }
    { const tres = [['Fe', 'Cu'], ['Ni', 'Ag'], ['Zn', 'Pb']].map(([a, k]) => [a, k, cel(a, k)]);
      E.push({ nivel: 2, titulo: 'Ordenar tres pilas', enunciado: 'Tres pilas en condiciones estándar: hierro y cobre, níquel y plata, zinc y plomo. ¿Cómo se ordenan de mayor a menor fem?', datos: dat(datoE('Zn'), datoE('Fe'), datoE('Ni'), datoE('Pb'), datoE('Cu'), datoE('Ag')),
        solucion: [{ texto: 'En cada una, el cátodo es el de mayor potencial. Las tres restas dan:', ecuacion: [tres.map(([a, k, c]) => `${a} y ${k}: ${fFem(c.E)}`).join(SEP)] },
          { texto: 'De mayor a menor: níquel y plata, hierro y cobre, zinc y plomo.' }], respuesta: ['Ni y Ag; Fe y Cu; Zn y Pb'] }); }
    // Nivel 3: cada error con su valor exacto.
    {
      const c = cel('Mg', 'Ag');
      const al = alternativas(c.E, [{ v: c.errores.multiplicaCoeficientes, por: 'multiplica la plata por 2: 2 · 0,80 + 2,37 = {v}' }, { v: c.errores.sumaSinCambiarSigno, por: 'suma: 0,80 + (−2,37) = {v}' },
        { v: c.errores.restaAlReves, por: 'resta al revés' }, { v: c.Ecatodo, por: 'no resta el ánodo' }], 'D', fFem, femV);
      E.push({ nivel: 3, titulo: 'Magnesio y plata', enunciado: `En una pila ocurre ${c.reaccion.texto}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(datoE('Mg'), datoE('Ag'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'Se reduce la plata, el par de mayor potencial. El coeficiente 2 no toca el potencial.', ecuacion: cuenta(c) }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas(-0.13, [{ v: 0.81, por: 'suma: 0,34 + 0,47 = {v}' }, { v: 0.13, por: 'resta al revés: 0,47 − 0,34 = {v}' },
        { v: -0.47, por: 'toma la fem, con signo menos, como potencial del ánodo' }, { v: 0.47, por: 'toma la fem como potencial del ánodo' }], 'E', fV, volt);
      E.push({ nivel: 3, titulo: 'El metal escondido', enunciado: 'La pila X │ X²⁺ ║ Cu²⁺ │ Cu marca 0,47 V en condiciones estándar. ¿Cuál es el potencial de reducción del par X²⁺/X?', datos: dat(D.nota, datoE('Cu'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'X está a la izquierda: es el ánodo. Se despeja su potencial: el del cátodo menos la fem.', ecuacion: [Ean, ' = ', volt(0.34), ' − ', femV(0.47), ' = ', volt(-0.13)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = cel('Al', 'Ni');
      const al = alternativas(c.E, [{ v: c.errores.multiplicaCoeficientes, por: 'multiplica por los coeficientes: 3 · (−0,25) − 2 · (−1,66) = {v}' }, { v: c.errores.sumaSinCambiarSigno, por: 'suma: −0,25 + (−1,66) = {v}' },
        { v: c.errores.restaAlReves, por: 'resta al revés' }, { v: c.errores.duplicada, por: 'duplica la fem: 2 · 1,41 = {v}' }], 'B', fFem, femV);
      E.push({ nivel: 3, titulo: 'Aluminio y níquel', enunciado: `En una pila ocurre ${c.reaccion.texto}, en condiciones estándar. ¿Cuál es su fem?`, datos: dat(datoE('Al'), datoE('Ni'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'Se reduce el ion Ni²⁺, el de mayor potencial; el aluminio es el ánodo. Los coeficientes 3 y 2 no cambian los potenciales.', ecuacion: cuenta(c) }, al.explica], respuesta: al.respuesta });
    }
    {
      const c = cel('Fe', 'Ag');
      const al = alternativas('VFF', [{ v: 'VVF', por: 'multiplica el potencial de la plata' }, { v: 'FFV', por: 'resta al revés y toma al hierro como cátodo' },
        { v: 'FFF', por: 'suma: 0,80 + (−0,44) = 0,36 V' }, { v: 'VVV', por: 'multiplica y además cambia el cátodo' }], 'C');
      E.push({ nivel: 3, titulo: 'Tres afirmaciones', enunciado: `Pila: ${c.notacion}, en condiciones estándar. I. Su fem es 1,24 V. II. Con 2 Ag⁺ + 2 e⁻ → 2 Ag, la fem pasa a 2,04 V. III. El hierro es el cátodo. ¿Qué secuencia es correcta?`,
        datos: dat(datoE('Fe'), datoE('Ag'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'Cátodo menos ánodo da 1,24 V: I es verdadera. El potencial no se multiplica: II es falsa. El hierro, de menor potencial, se oxida: es el ánodo, y III es falsa.', ecuacion: cuenta(c) }, al.explica], respuesta: al.respuesta });
    }
    {
      const cu = cel('Fe', 'Cu'), ag = cel('Fe', 'Ag'), dif = red(ag.E - cu.E);
      const al = alternativas(dif, [{ v: red(ag.errores.multiplicaCoeficientes - cu.E), por: 'multiplica la plata por 2: 2,04 − 0,78 = {v}' }, { v: -dif, por: 'resta al revés' },
        { v: red(E0('Ag') + E0('Cu')), por: 'suma los cátodos: 0,80 + 0,34 = {v}' }, { v: ag.E, por: 'da solo la fem de la plata' }], 'A', fFem, femV);
      E.push({ nivel: 3, titulo: 'Dos pilas con el mismo ánodo', enunciado: 'Dos pilas tienen un ánodo de hierro: una con cátodo de cobre y la otra con cátodo de plata, en condiciones estándar. ¿Cuántos voltios más marca la de plata?', datos: dat(datoE('Fe'), datoE('Cu'), datoE('Ag'), D.fem), alternativas: al.alternativas,
        solucion: [{ texto: 'Las dos fem son:', ecuacion: [`Cu: ${fFem(cu.E)}${SEP}Ag: ${fFem(ag.E)}`] }, { texto: 'La diferencia es la distancia entre los dos cátodos en la escala: el ánodo común se cancela.', ecuacion: [femV(ag.E), ' − ', femV(cu.E), ' = ', femV(dif)] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS2 = MP.TIPOS_POR_IDEA['potencial-fem'];
  const ideaFem = {
    id: 'potencial-fem',
    titulo: 'La fem de una pila',
    pregunta: '¿Cuántos voltios da una pila de dos metales?',
    temas: ['Semirreacciones y potenciales de reducción', 'Celdas galvánicas y fem'],
    pieza: 'recta',
    aprendizaje: 'La fem es el potencial del cátodo menos el del ánodo. Se reduce el par de mayor potencial, y el potencial no se multiplica.',
    actividad: 'Elegir dos metales sobre la escala de potenciales y leer el voltímetro.',
    // Lee: el multímetro, qué es un potencial de reducción y la escala. No dice qué pasa al multiplicar una semirreacción.
    lee: {
      tarjetas: [
        { titulo: 'Una pila marca voltios', texto: 'Con las puntas de un multímetro sobre una pila se leen sus voltios. Una pila alcalina marca cerca de 1,5 V. Una pila de dos metales marca otra cosa: depende de qué metales se usen.',
          pieza: 'quim-electro', dibujo: OBJ('multimetro', 'Un multímetro sobre una pila', { lectura: '1,5 V' }) },
        { titulo: 'El potencial de un par', texto: 'Cada par, como Cu²⁺/Cu, tiene un número llamado potencial estándar de reducción, E°. Dice cuánto tiende su ion a ganar electrones y quedar como metal. Se mide en voltios, con los iones a 1 mol/L y a 25 °C: eso quiere decir «estándar», y por eso lleva «°».' },
        { titulo: 'La escala de potenciales', texto: 'Los pares se ordenan en una escala: abajo el magnesio, con −2,37 V; arriba el cobre, con +0,34 V. Elige dos metales y mira lo que marca el voltímetro de su pila.',
          pieza: 'recta', dibujo: REC(escala(PARES2)) },
      ],
    },
    ejemplos: EJEMPLOS_FEM,
    juega: {
      pieza: 'recta',
      consigna: 'Elige los dos metales de una pila. La escala muestra sus pares, y la flecha va del que se oxida al que se reduce.',
      mision: { texto: 'Arma una pila que marque exactamente 0,78 V.', logrado: v => { const c = pila2(v); return !!c && Math.abs(c.E - 0.78) < 1e-9; },
        bien: 'Esa es: la distancia entre sus dos pares en la escala.',
        pista: 'Compara lo que marca el voltímetro con la escala.' },
      voz: 'Mira la flecha de la escala cuando cambias un metal.',
      leyenda: [{ s: E_, t: 'potencial estándar de reducción de cada par' }, { s: '→', t: 'del ánodo al cátodo' }],
      controles: [
        { id: 'a', etiqueta: 'Un metal', inicio: 'Zn', opciones: PARES2.map(x => ({ valor: x, texto: nom(x) })) },
        { id: 'b', etiqueta: 'El otro', inicio: 'Cu', opciones: PARES2.slice().reverse().map(x => ({ valor: x, texto: nom(x) })) },
      ],
      dibujo: v => REC(escala2(v)),
      lectura: lectura2,
      minimo: 3,
    },
    predice: {
      pregunta: 'En una pila de zinc y plata ocurre Zn + 2 Ag⁺ → Zn²⁺ + 2 Ag. Para igualar los electrones, la semirreacción de la plata se escribe por 2. ¿Cuánto marca el voltímetro?',
      datos: [datoE('Zn'), datoE('Ag'), 'Ag⁺ + e⁻ → Ag; por 2: 2 Ag⁺ + 2 e⁻ → 2 Ag'].map(conv),
      voz: 'Piensa si el 2 de la plata cambia su potencial.',
      opciones: [
        { id: 'c', texto: fFem(C2.E), correcta: true },
        { id: 'multiplica', texto: fFem(C2.errores.multiplicaCoeficientes), error: 'EQ-09', siFuera: 'Bien que el cátodo es la plata y que se resta el zinc. Pero el potencial no se multiplica por el coeficiente: con 2 · 0,80 + 0,76 = 2,36 V cuentas dos veces el empuje de cada electrón.' },
        { id: 'suma', texto: fFem(C2.errores.sumaSinCambiarSigno), error: 'fem-suma', siFuera: 'Bien que se usan los dos potenciales de la tabla. Pero la fem es una resta, cátodo menos ánodo: sumarlos da 0,80 + (−0,76) = 0,04 V.' },
        { id: 'reves', texto: fFem(C2.errores.restaAlReves), error: 'EC8', siFuera: 'Bien la resta de los dos valores. Pero el cátodo es el par de mayor potencial, la plata, y va primero: al revés da −1,56 V, y una pila marca un valor positivo.' },
      ],
      dibujo: REC(escala(['Zn', 'Ag'])),
      revelar: REC(escala(['Zn', 'Ag'], [salto(E0('Zn'), E0('Ag'), fFem(C2.E))])),
      coincide: 'Coincide: 1,56 V. El 2 iguala los electrones, pero el potencial de la plata sigue siendo +0,80 V.',
      noCoincide: 'Marca 1,56 V: cátodo menos ánodo, con el potencial de la plata sin multiplicar.',
    },
    mira: {
      pieza: 'recta',
      datos: escala(['Zn', 'Ag'], [salto(E0('Zn'), E0('Ag'), fFem(C2.E), { desde: 2 })]),
      voz: 'Sigamos los dos pares en la escala.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En la escala, el par Zn²⁺/Zn está en −0,76 V y el par Ag⁺/Ag en +0,80 V. La plata está más arriba.' },
        { estado: { corte: 1 }, texto: 'Se reduce el par de mayor potencial: el ion Ag⁺ gana electrones y la plata es el cátodo. El zinc se oxida: es el ánodo.', ecuacion: conv(`${C2.oxidacion.texto}${SEP}${C2.reduccion.texto}`) },
        { estado: { corte: 2 }, texto: 'La fem es la distancia entre los dos pares: el potencial del cátodo menos el del ánodo.', ecuacion: [Ecel, ' = ', volt(0.8), ' − ', Po('(−0,76 V)'), ' = ', femV(C2.E)] },
        { estado: { corte: 2 }, texto: 'Para igualar los electrones, la semirreacción de la plata se multiplica por 2. Su potencial no cambia: dice cuánto empuja cada electrón, no cuántos pasan.', ecuacion: ['2 Ag⁺ + 2 ', e_, ' → 2 Ag', SEP, E_, ' = ', volt(0.8)] },
        { estado: { corte: 2 }, texto: 'En el juego pasaba lo mismo: cada pila marcaba la distancia entre sus dos pares, sin importar el lado de cada metal.' },
      ],
    },
    regla: {
      texto: 'La fem estándar de una pila es el potencial de reducción del cátodo menos el del ánodo. Se reduce el par de mayor potencial, así que la fem sale positiva. Cuando una semirreacción se multiplica para igualar los electrones, su potencial no se multiplica.',
      ecuacion: [Ecel, ' = ', Ecat, ' − ', Ean],
      condicion: 'los iones están a 1 mol/L y la temperatura es 25 °C, que son las condiciones estándar. Con otras concentraciones la fem cambia un poco.',
      voz: 'Primero ubica los dos pares: el de arriba se reduce.',
      dibujo: REC(escala(['Zn', 'Ag'], [salto(E0('Zn'), E0('Ag'), fFem(C2.E))])),
    },
    mundo: {
      hecho: 'Una pila de botón de litio da 3 V',
      parrafos: [
        'Las pilas de botón de los relojes y de las balanzas de cocina suelen ser de litio y marcan unos 3 V, el doble que una pila alcalina. El par Li⁺/Li tiene el potencial de reducción más bajo de la tabla: −3,04 V.',
        'En esas pilas el litio se oxida en el ánodo. Con un ánodo tan abajo en la escala, la distancia hasta el par del cátodo es grande, y por eso la pila da más voltios con una sola celda.',
      ],
      pregunta: {
        texto: '¿Por qué una pila de litio da más voltios que una de zinc?',
        opciones: [
          { id: 'c', texto: 'Su ánodo está más abajo en la escala de potenciales', correcta: true },
          { id: 'cantidad', texto: 'Tiene más metal dentro que una de zinc', error: 'QM-FEM-CANTIDAD', siFuera: 'Bien que la pila depende de su metal. Pero los voltios no dependen de cuánto metal hay: una pila grande y una chica del mismo tipo marcan lo mismo. Lo que cuenta es la distancia entre los dos pares.' },
          { id: 'catodo', texto: 'El litio se reduce en el cátodo', error: 'QM-PAPEL-REVES', siFuera: 'Bien que el litio es la clave. Pero su par es el de menor potencial: el litio se oxida, así que es el ánodo, y la fem es la distancia hasta el par del cátodo.' },
        ],
        porque: 'La fem es el potencial del cátodo menos el del ánodo. El par del litio está más abajo que el del zinc, y la resta crece.',
      },
      fuente: 'Energizer, hoja de datos de la pila CR2032 (3,0 V nominales); CRC Handbook, par Li⁺/Li, −3,04 V.',
    },
    resuelve: { pieza: 'quim-celda', generar: s => resolverDesde(TIPOS2, s) },
    ahoraTu: { pieza: 'quim-celda', voz: 'Ubica primero cuál par se reduce.', generar: s => desdeGenerador(TIPOS2, s) },
  };
