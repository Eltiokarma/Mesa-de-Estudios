
  // =====================================================================================================================
  // ---------- Idea 5: la carga decide la masa (otra Predice: dos celdas en serie) ----------
  // Objeto: un baño de cobre con una cuchara, la fuente, el cronómetro y la balanza (quim-electro). Juego: la corriente y
  // el tiempo del baño de cobre. Cambia: I y t · Permanece: el cobre · Debe verse: la masa sigue a la carga, corriente por
  // tiempo, no a la corriente sola. Se reserva: otro metal con la misma carga (la Predice, celdas en serie: sin plata en el
  // juego). Errores: EQ-12 (igual carga, igual masa), QM-Z-IGUAL, QM-DOBLE-ATOMOS.
  const dep5 = v => MC.faraday({ especie: 'Cu', I: v.i, s: v.t });
  const bano5 = (v, nombre) => { const r = dep5(v); return { pieza: 'quim-electro', datos: { vista: 'objeto', objeto: 'bano', nombre, I: `${v.i} A`, t: `${fmt(v.t, 0)} s`, m: `${fmt(r.g, 3)} g`, capa: Math.min(1, r.g / 20),
    alt: `Baño de cobre: la fuente marca ${v.i} A, el cronómetro ${fmt(v.t, 0)} s y la balanza ${fmt(r.g, 3)} g de cobre sobre la cuchara.` }, estado: {} }; };
  const BANO = (I, t, m, nombre, capa) => OBJ('bano', nombre, { I, t, m, capa, alt: `Un baño electrolítico: la fuente marca ${I}, el cronómetro ${t} y la balanza ${m}.` });
  const S5 = MC.serie(9650, ['Cu', 'Ag']);

  // Ejemplos de la idea 5. Las masas salen de MC.faraday y MC.tiempoFaraday; revisadas aparte. Letras de nivel 3: A, B, C, D, E.
  const EJEMPLOS_FAR = (() => {
    const E = [], fa = (especie, o) => MC.faraday(Object.assign({ especie }, o));
    E.push({ nivel: 1, titulo: 'La carga', enunciado: 'Una corriente de 2 A pasa durante 10 min por una celda. ¿Qué carga pasó?', datos: dat(D.q, D.min),
      solucion: [{ texto: 'Primero el tiempo en segundos: 10 min son 600 s. Después, corriente por tiempo.', ecuacion: [Q_, ' = 2 A · 600 s = ', coul(1200)] }], respuesta: [coul(1200)] });
    E.push({ nivel: 1, titulo: 'Moles de electrones', enunciado: 'Por una celda pasan 19 300 C. ¿Cuántos moles de electrones son?', datos: dat(D.F, D.ne),
      solucion: [{ texto: 'Cada 96 500 C es un mol de electrones.', ecuacion: [ne_, ' = ', coul(19300), ' / 96 500 C/mol = ', molE(0.2)] }], respuesta: [molE(0.2)] });
    E.push({ nivel: 1, titulo: 'Cuántos pide el aluminio', enunciado: 'En el cátodo ocurre Al³⁺ + 3 e⁻ → Al. ¿Cuántos moles de electrones hacen falta para 0,5 mol de aluminio?', datos: dat(D.z),
      solucion: [{ texto: 'Cada ion Al³⁺ pide tres electrones: z = 3.', ecuacion: [ne_, ' = 3 · ', moles(0.5), ' = ', molE(1.5)] }], respuesta: [molE(1.5)] });
    E.push({ nivel: 1, titulo: 'Masa de plata', enunciado: 'En un baño de plata, Ag⁺ + e⁻ → Ag, pasan 0,05 mol de electrones. ¿Qué masa de plata se deposita?', datos: dat('Ag: 108 g/mol', D.nm),
      solucion: [{ texto: 'Un electrón por átomo: 0,05 mol de electrones dan 0,05 mol de plata.', ecuacion: [m_, ' = ', moles(0.05), ' · 108 g/mol = ', gram(5.4)] }], respuesta: [gram(5.4)] });
    { const r = fa('Zn', { Q: 19300 });
      E.push({ nivel: 1, titulo: 'Masa de zinc', enunciado: 'Por un baño de ZnSO₄ pasan 19 300 C, y en el cátodo ocurre Zn²⁺ + 2 e⁻ → Zn. ¿Qué masa de zinc se deposita?', datos: dat('Zn: 65 g/mol', D.F, D.m),
        solucion: [{ texto: 'Son 0,2 mol de electrones, y cada átomo de zinc pide dos: 0,1 mol de zinc.', ecuacion: [m_, ' = 65 g/mol · ', coul(19300), ' / (2 · 96 500 C/mol) = ', gram(r.g)] }], respuesta: [gram(r.g)] }); }
    { const r = fa('Ni', { I: 5, s: 3860 });
      E.push({ nivel: 2, titulo: 'Con corriente y tiempo', enunciado: 'Una corriente de 5 A pasa 3 860 s por un baño de NiSO₄; en el cátodo, Ni²⁺ + 2 e⁻ → Ni. ¿Qué masa de níquel se deposita?', datos: dat('Ni: 58,7 g/mol', D.q, D.F, D.m),
        solucion: [{ texto: 'La carga es corriente por tiempo.', ecuacion: [Q_, ' = 5 A · 3 860 s = ', coul(r.Q)] }, { texto: 'Con z = 2:', ecuacion: [m_, ' = 58,7 · ', coul(r.Q), ' / (2 · 96 500) = ', gram(r.g)] }], respuesta: [gram(r.g)] }); }
    { const r = MC.tiempoFaraday({ especie: 'Ag', g: 2.16, I: 2 });
      E.push({ nivel: 2, titulo: 'Cuánto tiempo', enunciado: 'Se quiere depositar 2,16 g de plata con una corriente de 2 A; en el cátodo, Ag⁺ + e⁻ → Ag. ¿Cuántos segundos debe pasar la corriente?', datos: dat('Ag: 108 g/mol', D.nm, D.F, D.q),
        solucion: [{ texto: 'Son 0,02 mol de plata, y cada uno pide un mol de electrones: la carga es 0,02 mol de electrones.', ecuacion: [Q_, ' = ', molE(0.02), ' · 96 500 C/mol = ', coul(r.Q)] }, { texto: 'El tiempo es carga entre corriente.', ecuacion: ['t = ', coul(r.Q), ' / 2 A = ', `${fmt(r.s, 0)} s`] }],
        respuesta: [`${fmt(r.s, 0)} s`] }); }
    { const r = fa('Ni', { I: 2, s: 4825 });
      E.push({ nivel: 2, titulo: 'Primero, los segundos', enunciado: 'Una corriente de 2 A pasa 80 min con 25 s por un baño de NiSO₄; en el cátodo, Ni²⁺ + 2 e⁻ → Ni. ¿Qué masa de níquel se deposita?', datos: dat('Ni: 58,7 g/mol', D.min, D.q, D.F, D.m),
        solucion: [{ texto: '80 min con 25 s son 4 825 s.', ecuacion: [Q_, ' = 2 A · 4 825 s = ', coul(r.Q)] }, { texto: 'Es 0,1 mol de electrones; con z = 2, 0,05 mol de níquel.', ecuacion: [m_, ' = ', moles(0.05), ' · 58,7 g/mol = ', gram(r.g)] }], respuesta: [gram(r.g)] }); }
    { const r = MC.tiempoFaraday({ especie: 'Al', g: 5.4, I: 1 }), I = r.Q / 9650;
      E.push({ nivel: 2, titulo: 'La corriente que hace falta', enunciado: 'Se quiere obtener 5,4 g de aluminio en 9 650 s; en el cátodo, Al³⁺ + 3 e⁻ → Al. ¿Qué corriente hace falta?', datos: dat('Al: 27 g/mol', D.nm, D.F, D.q),
        solucion: [{ texto: 'Son 0,2 mol de aluminio; con z = 3, 0,6 mol de electrones.', ecuacion: [Q_, ' = ', molE(0.6), ' · 96 500 C/mol = ', coul(r.Q)] }, { texto: 'La corriente es carga entre tiempo.', ecuacion: ['I = ', coul(r.Q), ' / 9 650 s = ', `${fmt(I, 2)} A`] }],
        respuesta: [`${fmt(I, 2)} A`] }); }
    E.push({ nivel: 2, titulo: 'Hidrógeno del agua', enunciado: 'Se electroliza agua y por la celda pasan 19 300 C. En el cátodo, 2 H₂O + 2 e⁻ → H₂ + 2 OH⁻. ¿Qué volumen de H₂ se recoge, a 0 °C y 1 atm?', datos: dat(D.F, D.ne, D.vm),
      solucion: [{ texto: 'Son 0,2 mol de electrones, y cada H₂ pide dos: 0,1 mol de H₂.', ecuacion: [n_, ' = ', molE(0.2), ' / 2 = ', moles(0.1)] }, { texto: 'Cada mol de gas ocupa 22,4 L.', ecuacion: ['V = ', moles(0.1), ' · 22,4 L/mol = 2,24 L'] }], respuesta: ['2,24 L'] });
    // Nivel 3
    {
      const r = fa('Cu', { I: 4, s: 4825 }), gL = x => `${fmt(x, 3)} g`;
      const al = alternativas(r.g, [{ v: r.errores.sinCarga, por: 'no divide entre z = 2: 0,2 · 63,5 = {v}' }, { v: r.errores.multiplicaCarga, por: 'multiplica por 2 en vez de dividir: 0,4 · 63,5 = {v}' },
        { v: red(r.mol), por: 'da los moles de cobre como si fueran gramos' }, { v: red(r.g / 2), por: 'divide entre 2 dos veces' }], 'A', gL, gram);
      E.push({ nivel: 3, titulo: 'Un baño de cobre', enunciado: 'Una corriente de 4 A pasa 4 825 s por un baño de CuSO₄; en el cátodo, Cu²⁺ + 2 e⁻ → Cu. ¿Qué masa de cobre se deposita?', datos: dat('Cu: 63,5 g/mol', D.q, D.F, D.m), alternativas: al.alternativas,
        solucion: [{ texto: 'La carga es 19 300 C: 0,2 mol de electrones, que dan 0,1 mol de cobre.', ecuacion: [m_, ' = ', moles(0.1), ' · 63,5 g/mol = ', gram(r.g)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const r = MC.tiempoFaraday({ especie: 'Al', g: 2.7, I: 10 }), sL = x => `${fmt(x, 2)} s`;
      const al = alternativas(r.s, [{ v: r.errores.sinCarga, por: 'olvida los tres electrones del Al³⁺: {v}' }, { v: red(2 * r.s / 3), por: 'usa dos electrones, como el cobre: {v}' },
        { v: r.Q, por: 'da la carga, sin dividir entre la corriente' }, { v: red(r.s / 60), por: 'divide entre 60 sin que haga falta' }], 'B', sL, x => x);
      E.push({ nivel: 3, titulo: 'Tiempo para el aluminio', enunciado: 'Se quiere obtener 2,7 g de aluminio con una corriente de 10 A; en el cátodo, Al³⁺ + 3 e⁻ → Al. ¿Cuántos segundos hacen falta?', datos: dat('Al: 27 g/mol', D.nm, D.F, D.q), alternativas: al.alternativas,
        solucion: [{ texto: 'Son 0,1 mol de aluminio y 0,3 mol de electrones: 28 950 C.', ecuacion: ['t = ', coul(r.Q), ' / 10 A = ', sL(r.s)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const [ag, cu] = MC.serie(19300, ['Ag', 'Cu']), gL = x => `${fmt(x, 3)} g`;
      const al = alternativas(cu.g, [{ v: ag.g, por: 'cree que igual carga deposita igual masa' }, { v: red(2 * cu.g), por: 'usa un electrón por átomo de cobre: 0,2 · 63,5 = {v}' },
        { v: red(cu.g / 2), por: 'divide entre 2 dos veces: 0,05 · 63,5 = {v}' }, { v: red(ag.g / 2), por: 'divide la masa de la plata entre 2' }], 'C', gL, gram);
      E.push({ nivel: 3, titulo: 'Plata y cobre en serie', enunciado: 'Dos celdas en serie: una con AgNO₃ y otra con CuSO₄. En la primera se depositan 21,6 g de plata. ¿Qué masa de cobre se deposita en la segunda?', datos: dat('Ag⁺ + e⁻ → Ag; Ag: 108 g/mol', 'Cu²⁺ + 2 e⁻ → Cu; Cu: 63,5 g/mol', D.serie, D.nm), alternativas: al.alternativas,
        solucion: [{ texto: '21,6 g de plata son 0,2 mol, y pidieron 0,2 mol de electrones. Los mismos pasan por la de cobre: 0,1 mol de cobre.', ecuacion: [m_, ' = ', moles(0.1), ' · 63,5 g/mol = ', gram(cu.g)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const lL = x => `${fmt(x, 2)} L`;
      const al = alternativas(2.24, [{ v: 4.48, por: 'usa dos electrones, como el H₂: 0,2 · 22,4 = {v}' }, { v: 8.96, por: 'toma los electrones como gas: 0,4 · 22,4 = {v}' },
        { v: 3.2, por: 'da los gramos: 0,1 · 32 = 3,2' }, { v: 6.72, por: 'suma los dos gases' }], 'D', lL, x => x);
      E.push({ nivel: 3, titulo: 'El oxígeno del ánodo', enunciado: 'Se electroliza agua y pasan 38 600 C. En el ánodo, 2 H₂O → O₂ + 4 H⁺ + 4 e⁻. ¿Qué volumen de O₂ se recoge, a 0 °C y 1 atm?', datos: dat(D.F, D.ne, D.vm, 'O₂: 32 g/mol'), alternativas: al.alternativas,
        solucion: [{ texto: 'Son 0,4 mol de electrones, y cada O₂ pide cuatro: 0,1 mol de O₂.', ecuacion: ['V = ', moles(0.1), ' · 22,4 L/mol = 2,24 L'] }, al.explica], respuesta: al.respuesta });
    }
    {
      const al = alternativas('VVF', [{ v: 'VVV', por: 'no divide entre z = 2: 0,04 · 63,5 = 2,54 g' }, { v: 'VFF', por: 'confunde los moles de electrones con los de cobre' },
        { v: 'FVF', por: 'descarta la I sin hacer la cuenta' }, { v: 'FFF', por: 'divide la corriente entre el tiempo' }], 'E');
      E.push({ nivel: 3, titulo: 'Tres afirmaciones', enunciado: 'Un baño de CuSO₄ recibe 2 A durante 1 930 s; Cu²⁺ + 2 e⁻ → Cu. I. La carga es 3 860 C. II. Pasan 0,04 mol de electrones. III. Se depositan 2,54 g de cobre. ¿Qué secuencia es correcta?',
        datos: dat('Cu: 63,5 g/mol', D.q, D.F, D.m), alternativas: al.alternativas,
        solucion: [{ texto: 'I y II son verdaderas:', ecuacion: [Q_, ' = 2 A · 1 930 s = ', coul(3860), SEP, ne_, ' = ', coul(3860), ' / 96 500 C/mol = ', molE(0.04)] }, { texto: 'III es falsa: con z = 2 son 0,02 mol de cobre.', ecuacion: [m_, ' = ', moles(0.02), ' · 63,5 g/mol = ', gram(1.27)] }, al.explica], respuesta: al.respuesta });
    }
    return E;
  })();

  const TIPOS5 = MP.TIPOS_POR_IDEA['electrolisis-faraday'];
  const ideaFar = {
    id: 'electrolisis-faraday',
    titulo: 'La carga decide la masa',
    pregunta: '¿Cuánto metal deposita una corriente?',
    temas: ['Leyes de Faraday'],
    pieza: 'quim-electro',
    aprendizaje: 'La carga es corriente por tiempo. Cada 96 500 C es un mol de electrones, y la semirreacción dice cuántos pide cada mol de producto.',
    actividad: 'Elegir la corriente y el tiempo de un baño de cobre y pesar lo depositado.',
    lee: {
      tarjetas: [
        { titulo: 'Cubrir una cuchara', texto: 'En un baño electrolítico, una cuchara colgada en el cátodo se cubre de metal: en un baño de cobre, los iones Cu²⁺ ganan electrones y quedan pegados a ella. Así se cubren de cobre, níquel o plata muchas piezas.',
          pieza: 'quim-electro', dibujo: BANO('2 A', '1 930 s', '1,27 g', 'Un baño de cobre', 0.2) },
        { titulo: 'Corriente, tiempo y carga', texto: 'La fuente marca la corriente, I, en amperios (A). La carga que pasa, Q, se mide en coulomb (C): una corriente de 1 A durante 1 s lleva 1 C. Mientras más corriente y más tiempo, más carga.' },
        { titulo: 'La balanza', texto: 'La balanza pesa el cobre que se pegó a la cuchara. Cambia la corriente y el tiempo, y mira qué hace la masa.' },
      ],
    },
    ejemplos: EJEMPLOS_FAR,
    juega: {
      pieza: 'quim-electro',
      consigna: 'Un baño de cobre. Elige la corriente de la fuente y el tiempo, y mira la balanza.',
      mision: { texto: 'Deposita exactamente 6,35 g de cobre.', logrado: v => Math.abs(dep5(v).g - 6.35) < 1e-9,
        bien: 'Justo 6,35 g: hay varias maneras de lograrlo.',
        pista: 'Mira también la carga que pasa.' },
      voz: 'Duplica el tiempo y mira la balanza.',
      leyenda: [{ s: m_, t: 'masa de cobre en la balanza' }, { s: Q_, t: 'carga que pasó' }],
      controles: [
        { id: 'i', etiqueta: 'I', min: 1, max: 10, paso: 1, inicio: 2, unidad: 'A', decimales: 0 },
        { id: 't', etiqueta: 't', min: 965, max: 9650, paso: 965, inicio: 1930, unidad: 's', decimales: 0 },
      ],
      dibujo: v => bano5(v, 'Un baño de cobre'),
      lectura: v => { const r = dep5(v); return [Q_, ' = ', coul(r.Q), '; ', m_, ' = ', gram(r.g)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Dos celdas en serie: una con CuSO₄ y otra con AgNO₃. Pasan 9 650 C, y en la de cobre se depositan 3,175 g. ¿Qué masa de plata se deposita en la otra?',
      datos: ['Cu²⁺ + 2 e⁻ → Cu; Cu: 63,5 g/mol', 'Ag⁺ + e⁻ → Ag; Ag: 108 g/mol', D.serie, D.F].map(conv),
      voz: 'Piensa cuántos electrones pide cada átomo.',
      opciones: [
        { id: 'igual', texto: '3,175 g, igual que el cobre', error: 'EQ-12', siFuera: 'Bien que pasa la misma carga por las dos. Pero la misma carga son los mismos moles de electrones, no la misma masa: cada átomo de plata pide uno y pesa 108 g/mol.' },
        { id: 'dos', texto: '5,4 g', error: 'QM-Z-IGUAL', siFuera: 'Bien los 0,1 mol de electrones. Pero la plata pide uno por átomo, no dos: con dos, 0,1 / 2 · 108 = 5,4 g.' },
        { id: 'doble', texto: '6,35 g', error: 'QM-DOBLE-ATOMOS', siFuera: 'Bien que se forman el doble de átomos que de cobre. Pero cada átomo de plata pesa 108 g/mol, no 63,5: duplicar la masa del cobre da 2 · 3,175 = 6,35 g.' },
        { id: 'c', texto: '10,8 g', correcta: true },
      ],
      dibujo: BANO('5 A', '1 930 s', '3,175 g', 'La celda de cobre', 0.3),
      revelar: BANO('5 A', '1 930 s', '10,8 g', 'La celda de plata, en serie', 0.6),
      coincide: 'Coincide: 10,8 g. Los mismos 0,1 mol de electrones dan 0,1 mol de plata.',
      noCoincide: 'Se depositan 10,8 g: los mismos 0,1 mol de electrones, y un electrón por átomo de plata.',
    },
    mira: {
      pieza: 'quim-electro',
      datos: { vista: 'objeto', objeto: 'bano', nombre: 'La celda de cobre', I: '5 A', t: '1 930 s', m: '3,175 g', capa: 0.3, alt: 'Baño de cobre: la fuente marca 5 A, el cronómetro 1 930 s y la balanza 3,175 g.' },
      voz: 'Sigamos la carga hasta la balanza.',
      pasos: [
        { estado: {}, texto: 'La carga es corriente por tiempo.', ecuacion: [Q_, ' = 5 A · 1 930 s = ', coul(9650)] },
        { estado: {}, texto: 'Cada 96 500 C es un mol de electrones.', ecuacion: [ne_, ' = ', coul(9650), ' / 96 500 C/mol = ', molE(0.1)] },
        { estado: {}, texto: 'En el cobre, cada ion Cu²⁺ pide dos electrones: z = 2. Se forma la mitad de moles de cobre.', ecuacion: [n_, ' = ', molE(0.1), ' / 2 = ', moles(0.05), SEP, m_, ' = ', moles(0.05), ' · 63,5 g/mol = ', gram(3.175)] },
        { estado: {}, texto: 'En serie, por la celda de plata pasan los mismos 0,1 mol de electrones. La plata pide uno por ion: z = 1.', ecuacion: [n_, ' = ', moles(0.1), SEP, m_, ' = ', moles(0.1), ' · 108 g/mol = ', gram(S5[1].g)] },
        { estado: {}, texto: 'Todo junto: la masa es la masa molar por la carga, dividida entre z y entre la constante de Faraday.', ecuacion: [m_, ' = ', { frac: [['M · ', Q_], ['z · F']] }] },
      ],
    },
    regla: {
      texto: 'La carga que pasa por una celda es la corriente por el tiempo. Cada 96 500 C es un mol de electrones, y la semirreacción dice cuántos moles de electrones, z, pide cada mol de producto. En celdas en serie pasa la misma carga: los mismos moles de electrones, no la misma masa.',
      ecuacion: [m_, ' = ', { frac: [['M · ', Q_], ['z · F']] }, SEP, Q_, ' = I · t'],
      condicion: 'toda la corriente se usa en la reacción del electrodo y el tiempo está en segundos.',
      voz: 'Primero la carga; después, cuántos electrones pide cada átomo.',
      dibujo: BANO('5 A', '1 930 s', '3,175 g', 'La celda de cobre', 0.3),
    },
    mundo: {
      hecho: 'El aluminio pide mucha carga por kilo',
      parrafos: [
        'El aluminio se obtiene por electrólisis de su óxido fundido, en celdas por las que pasan corrientes enormes durante todo el día. Por eso las plantas de aluminio se instalan donde la electricidad es barata.',
        'Con las leyes de Faraday se ve por qué: para depositar un kilo de aluminio hace falta más carga que para depositar tres kilos de cobre.',
      ],
      pregunta: {
        texto: '¿Por qué un kilo de aluminio pide tanta carga?',
        opciones: [
          { id: 'c', texto: 'Sus átomos son livianos y piden tres electrones', correcta: true },
          { id: 'voltaje', texto: 'Su potencial de reducción es muy bajo', error: 'QM-VOLTAJE-CARGA', siFuera: 'Bien que el aluminio pide una fuente de muchos voltios. Pero la carga no depende del potencial: depende de los moles de electrones, z = 3 por átomo, y de cuántos átomos hay en un kilo.' },
          { id: 'pesado', texto: 'Sus átomos pesan más que los del cobre', error: 'QM-MASA-MOLAR', siFuera: 'Bien que la masa molar cuenta. Pero el aluminio tiene 27 g/mol y el cobre 63,5 g/mol: en un kilo de aluminio hay más átomos, y cada uno pide tres electrones.' },
        ],
        porque: 'En un kilo de aluminio hay muchos átomos, porque cada uno pesa poco, y cada ion Al³⁺ pide tres electrones.',
      },
      fuente: 'International Aluminium Institute: producción de aluminio por electrólisis (proceso Hall-Héroult).',
    },
    resuelve: { pieza: 'quim-electro', generar: s => resolverDesde(TIPOS5, s) },
    ahoraTu: { pieza: 'quim-electro', voz: 'Primero la carga, en coulomb.', generar: s => desdeGenerador(TIPOS5, s) },
  };
