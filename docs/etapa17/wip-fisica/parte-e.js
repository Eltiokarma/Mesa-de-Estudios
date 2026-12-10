
  // =====================================================================================================================
  // Idea 5: carga que gira en el campo. Una ampolla de vidrio de laboratorio entre dos bobinas: los electrones salen del
  // cañón a 8,8 × 10⁶ m/s, siempre igual, y el campo de las bobinas cierra su camino en un círculo. Radio, período y
  // sentido de giro salen de movimientoCircular() y trayectoria(). Se reserva: duplicar la rapidez (Predice; MG-INV,
  // MG-CARRIL y MG-TPROP, hipótesis; el radio «inversamente proporcional» es el error que anota la clasificación de
  // San Marcos 2023-I).
  // =====================================================================================================================
  const VA = { x0: -16, x1: 16, y0: -11.3, y1: 11.3 };
  const V_AMP = 8.8e6;
  const giroAmp = (BmT, v = V_AMP) => M.movimientoCircular(-QE, ME, v, BmT * 1e-3);
  const rAmp = (BmT, v) => giroAmp(BmT, v).r * 100, tAmp = (BmT, v) => giroAmp(BmT, v).T * 1e9;     // cm y ns
  function orbita(BmT, sale, v = V_AMP) {
    const t = M.trayectoria(-QE, ME, { x: v, y: 0 }, (sale ? 1 : -1) * BmT * 1e-3, 0, { x: 0, y: 0 });
    return { c: [t.centro.x * 100, t.centro.y * 100], r: rAmp(BmT, v), giro: t.sentido === 'antihorario' ? 1 : -1 };
  }
  const AMPOLLA = [{ c: [0, 0], r: 10.9, grosor: 3.4 }, { c: [0, 0], r: 10.2, grosor: 1.5, relleno: 'tinta', op: 0.03 }];
  function ampollaFig(BmT, sale, o = {}) {
    const ob = orbita(BmT, sale), arriba = ob.c[1] > 0, otra = o.doble ? orbita(BmT, sale, 2 * V_AMP) : null;
    return FIG({ vista: VA, zonas: [{ x0: -7, x1: 7, y0: -7, y1: 7, sentido: sale ? 'sale' : 'entra', borde: false, paso: 3.5 }],
      circulos: [...AMPOLLA, { c: ob.c, r: ob.r, grosor: 1.9, punteada: !!otra, puntas: [{ ang: arriba ? 90 : 270, giro: ob.giro }] },
        ...(otra ? [{ c: otra.c, r: otra.r, grosor: 1.9, puntas: [{ ang: arriba ? 90 : 270, giro: otra.giro }] }] : [])],
      rects: [{ x: -0.7, y: 0, w: 1.2, h: 1, relleno: 'tinta', op: 0.5 }],
      contornos: o.sinRadio ? [] : [{ puntos: [ob.c, [ob.c[0] + ob.r, ob.c[1]]], grosor: 1.3, punteada: true }],
      flechas: [{ de: [0.3, 0], ang: 0, largo: 3, color: 'o', texto: 'v⃗', dy: arriba ? 15 : -7, dx: -6, ancla: 'middle' },
        ...(o.sinF ? [] : [{ de: [-1.4, arriba ? 0.5 : -0.5], ang: arriba ? 90 : 270, largo: 0.8 * BmT, color: 'h', texto: 'F⃗', dx: -8, dy: arriba ? 6 : 2, ancla: 'end' }])],
      textos: [{ x: -15.6, y: 10.2, t: 'bobina', ancla: 'start' }, { x: 15.6, y: 10.2, t: `campo B⃗: ${sale ? 'sale' : 'entra'}`, color: 'i', peso: 600, ancla: 'end' },
        ...(o.sinRadio ? [] : [{ x: ob.c[0] + ob.r / 2, y: ob.c[1] + (arriba ? 0.9 : -0.9), t: 'r' }]),
        { x: -15.6, y: -10.3, t: o.abajoIzq || `r ≈ ${f(ob.r, 1)} cm`, ancla: 'start', peso: 600 }, { x: 15.6, y: -10.3, t: o.abajoDer || `T ≈ ${f(tAmp(BmT), 1)} ns`, ancla: 'end', peso: 600 }],
      alt: o.alt || `Una ampolla de vidrio entre dos bobinas: el haz de electrones sale del cañón hacia la derecha y cierra un círculo de ${f(ob.r, 1)} cm de radio, ${arriba ? 'por arriba' : 'por abajo'}; el campo ${sale ? 'sale de' : 'entra en'} la pantalla.` });
  }
  // Un ion que entra de costado a una zona de campo uniforme y describe media vuelta (los ejemplos).
  const mediaVuelta = (o = {}) => FIG({ vista: VT, zonas: [{ x0: -3, x1: 8, y0: -5.6, y1: 5.6, sentido: 'entra', paso: 2.2 }],
    lineas: [{ puntos: [[-9, -3], [-3, -3]], grosor: 1.8 }, { puntos: Array.from({ length: 19 }, (_, k) => [-3 + 3 * Math.sin(k * Math.PI / 18), -3 * Math.cos(k * Math.PI / 18)]), grosor: 1.8, puntas: [0.5] }],
    puntos: [{ x: -7, y: -3, r: 7, signo: '+' }],
    flechas: [{ de: [-6.2, -3], ang: 0, largo: 2.4, color: 'o', texto: 'v⃗', dy: -8, dx: -8, ancla: 'middle' }],
    textos: [{ x: 2.5, y: 6.3, t: 'campo B⃗: entra', color: 'i', peso: 600 }, ...(o.textos || [])],
    alt: o.alt || 'Un ion positivo entra de costado a una zona donde el campo entra en la pantalla y describe media vuelta.' });

  // Ejemplos de la idea 5. Cuentas rehechas aparte en magnetismo.test.js: 3,2e-26·2e5/(1,6e-19·0,2); 12/2;
  // 2π·3,2e-26/(1,6e-19·0,1); 1/2e-6; 1,6e-19·0,5·0,1/3,2e-26; 2π·3,2e-26/(1,6e-19·π·1e-6); 10·2;
  // π·3,2e-26/(1,6e-19·0,2); 3,2e-26·5e5·0,8/(1,6e-19·0,5); 3,2e-19·0,5·1e-6; √(2·1,6e-19·400/3,2e-27) y su radio; 1/3.
  // El sentido de giro, con trayectoria() del motor. Letras de nivel 3: A, E, D, C, B.
  const EJEMPLOS_GIRO = [
    { nivel: 1, titulo: 'El radio del giro',
      figura: mediaVuelta({ textos: [{ x: 1.6, y: 0, t: 'r = ?', peso: 600 }] }),
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C entra a 2 × 10⁵ m/s, perpendicular a un campo uniforme de 0,2 T. ¿Con qué radio gira?'],
      datos: [D.radio],
      solucion: [{ texto: 'Todo está en unidades del SI: se reemplaza.', ecuacion: ['r = ', frac(['3,2 × ', pot(-26), ' · 2 × ', pot(5)], ['1,6 × ', pot(-19), ' · 0,2']), ' = ', neg('0,2 m')] }],
      respuesta: ['r = ', neg('0,2 m'), ', o 20 cm'] },
    { nivel: 1, titulo: 'Con el doble de campo',
      enunciado: ['Un ion gira con un radio de 12 cm en un campo uniforme. Si el campo se duplica y el ion conserva su rapidez, ¿con qué radio gira?'],
      datos: [D.radio],
      solucion: [{ texto: 'El campo está abajo en la fórmula: si se duplica, el radio baja a la mitad.', ecuacion: ['r = ', frac('12', '2'), ' = ', neg('6 cm')] }],
      respuesta: ['r = ', neg('6 cm')] },
    { nivel: 1, titulo: 'El tiempo de una vuelta',
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C gira en un campo uniforme de 0,1 T. ¿Cuánto tarda en dar una vuelta?'],
      datos: [D.periodo],
      solucion: [{ texto: 'No hace falta la rapidez: el período no depende de ella.', ecuacion: ['T = ', frac(['2π · 3,2 × ', pot(-26)], ['1,6 × ', pot(-19), ' · 0,1']), ' = ', neg('4π × 10⁻⁶ s')] },
        { texto: 'Con π ≈ 3,14, son unos 12,6 millonésimas de segundo.' }],
      respuesta: ['T = ', neg('4π × 10⁻⁶ s'), ' ≈ 12,6 μs'] },
    { nivel: 1, titulo: 'Vueltas por segundo',
      enunciado: ['Una partícula tarda 2 × 10⁻⁶ s en dar cada vuelta dentro de un campo. ¿Cuántas vueltas da en un segundo?'],
      datos: [D.frecuencia],
      solucion: [{ texto: 'La frecuencia es uno entre el período:', ecuacion: ['f = ', frac('1', ['2 × ', pot(-6)]), ' = ', neg('5 × 10⁵ Hz')] }],
      respuesta: ['f = ', neg('500 000 vueltas por segundo')] },
    { nivel: 1, titulo: 'La rapidez después de girar',
      enunciado: ['Un protón entra a 3 × 10⁵ m/s, perpendicular a un campo uniforme, y da media vuelta. ¿Con qué rapidez sale?'],
      datos: ['La fuerza magnética es siempre perpendicular a la velocidad', 'Una fuerza perpendicular a la velocidad cambia su dirección, no su tamaño'],
      solucion: [{ texto: 'La fuerza magnética nunca empuja hacia adelante ni hacia atrás: solo hace doblar. La rapidez no cambia.' }],
      respuesta: [VV, ' = ', pV('3 × 10⁵ m/s'), ', la misma'] },
    { nivel: 2, titulo: 'La rapidez desde el radio',
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C gira con un radio de 10 cm en un campo uniforme de 0,5 T. ¿Con qué rapidez se mueve?'],
      datos: [D.radio, D.cm],
      solucion: [
        { texto: 'Se despeja la rapidez; el radio va en metros: 0,1 m.', ecuacion: [VV, ' = ', frac(['|q| · ', BB, ' · r'], 'm')] },
        { texto: 'Se reemplaza:', ecuacion: [VV, ' = ', frac(['1,6 × ', pot(-19), ' · 0,5 · 0,1'], ['3,2 × ', pot(-26)]), ' = ', pV('2,5 × 10⁵ m/s')] },
      ],
      respuesta: [VV, ' = ', pV('2,5 × 10⁵ m/s')] },
    { nivel: 2, titulo: 'El campo desde el período',
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C da una vuelta cada π × 10⁻⁶ s. ¿Cuánto mide el campo uniforme en que gira?'],
      datos: [D.periodo],
      solucion: [
        { texto: 'Se despeja el campo:', ecuacion: [BB, ' = ', frac('2π · m', '|q| · T')] },
        { texto: 'Los π se cancelan:', ecuacion: [BB, ' = ', frac(['2π · 3,2 × ', pot(-26)], ['1,6 × ', pot(-19), ' · π × ', pot(-6)]), ' = ', pB('0,4 T')] },
      ],
      respuesta: [BB, ' = ', pB('0,4 T')] },
    { nivel: 2, titulo: 'Dos iones de distinta masa',
      enunciado: ['Dos iones con la misma carga entran con la misma rapidez a un campo uniforme. El primero gira con un radio de 10 cm. El segundo tiene el doble de masa. ¿Con qué radio gira el segundo?'],
      datos: [D.radio],
      solucion: [
        { texto: 'La carga, la rapidez y el campo son los mismos: solo cambia la masa, que está arriba en la fórmula.' },
        { texto: 'Con el doble de masa, el doble de radio:', ecuacion: ['r = 10 · 2 = ', neg('20 cm')] },
      ],
      respuesta: ['r = ', neg('20 cm'), ': el más pesado dobla menos'] },
    { nivel: 2, titulo: 'Media vuelta',
      figura: mediaVuelta(),
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C entra de costado a un campo uniforme de 0,2 T, da media vuelta y sale. ¿Cuánto tiempo pasa dentro del campo?'],
      datos: [D.periodo],
      solucion: [
        { texto: 'Una vuelta entera tarda un período:', ecuacion: ['T = ', frac(['2π · 3,2 × ', pot(-26)], ['1,6 × ', pot(-19), ' · 0,2']), ' = 2π × ', pot(-6), ' s'] },
        { texto: 'Media vuelta tarda la mitad.' },
      ],
      respuesta: ['t = ', neg('π × 10⁻⁶ s'), ' ≈ 3,14 μs'] },
    { nivel: 2, titulo: 'Hacia qué lado gira',
      figura: cargaFig(-1, 'derecha', 'entra'),
      enunciado: ['Un electrón entra hacia la derecha en un campo uniforme que entra en la pantalla. ¿Gira en sentido horario o antihorario?'],
      datos: [D.palma, D.negativa],
      solucion: [
        { texto: 'Para una carga positiva, la palma mira hacia arriba. El electrón es negativo: su fuerza va hacia abajo.' },
        { texto: 'Va hacia la derecha y dobla hacia abajo: gira como las agujas del reloj.' },
      ],
      respuesta: [`Gira en sentido ${M.trayectoria(-QE, ME, { x: 1, y: 0 }, -1, 0).sentido}`] },
    { nivel: 3, titulo: 'Entrada inclinada',
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C entra a 5 × 10⁵ m/s en un campo uniforme de 0,5 T, formando 53° con él. ¿Qué radio tiene la hélice que describe?'],
      alternativas: ['16 cm', '20 cm', '12 cm', '25 cm', '32 cm'],
      datos: [D.radio, D.perp, D.tri37, D.cm],
      solucion: [
        { texto: 'Gira con la parte de su velocidad perpendicular al campo: 5 × 10⁵ por sen 53°, que da 4 × 10⁵ m/s.', ecuacion: ['r = ', frac(['3,2 × ', pot(-26), ' · 4 × ', pot(5)], ['1,6 × ', pot(-19), ' · 0,5']), ' = 0,16 m'] },
        { texto: '20 cm usa la rapidez total; 12 cm usa el coseno; 25 cm divide entre el seno en vez de multiplicar; 32 cm es el diámetro.' },
      ],
      respuesta: [neg('A'), ', 16 cm'] },
    { nivel: 3, titulo: 'La masa desde las vueltas',
      enunciado: ['Una partícula de carga 3,2 × 10⁻¹⁹ C gira en un campo uniforme de 0,5 T y da 1000 vueltas en 2π × 10⁻³ s. ¿Cuál es su masa?'],
      alternativas: ['1,6 × 10⁻²² kg', '3,2 × 10⁻²⁵ kg', 'unos 10⁻²⁴ kg', '8 × 10⁻²⁶ kg', '1,6 × 10⁻²⁵ kg'],
      datos: [D.periodo],
      solucion: [
        { texto: 'Cada vuelta tarda la milésima parte: el período es 2π × 10⁻⁶ s. Se despeja la masa.', ecuacion: ['m = ', frac(['|q| · ', BB, ' · T'], '2π'), ' = ', frac(['3,2 × ', pot(-19), ' · 0,5 · 2π × ', pot(-6)], '2π'), ' = ', neg('1,6 × 10⁻²⁵ kg')] },
        { texto: '1,6 × 10⁻²² kg usa el tiempo de las 1000 vueltas como período; 3,2 × 10⁻²⁵ kg olvida el campo; unos 10⁻²⁴ kg no divide entre 2π; 8 × 10⁻²⁶ kg usa media vuelta.' },
      ],
      respuesta: [neg('E'), ', 1,6 × 10⁻²⁵ kg'] },
    { nivel: 3, titulo: 'Acelerada por un voltaje',
      enunciado: ['Una partícula de 3,2 × 10⁻²⁷ kg y carga 1,6 × 10⁻¹⁹ C parte del reposo, es acelerada por un voltaje de 400 V y entra perpendicular a un campo uniforme de 0,02 T. ¿Con qué radio gira?'],
      alternativas: ['unos 14,1 cm', '40 cm', '0,2 cm', '20 cm', 'unos 28,3 cm'],
      datos: [D.radio, ['Energía que gana al cruzar el voltaje: |q| · voltaje = ', frac('1', '2'), ' · m · ', { sup: [VV, '2'] }], D.cm],
      solucion: [
        { texto: 'Primero, la rapidez con que entra:', ecuacion: [VV, ' = ', { raiz: [frac(['2 · 1,6 × ', pot(-19), ' · 400'], ['3,2 × ', pot(-27)])] }, ' = 2 × ', pot(5), ' m/s'] },
        { texto: 'Después, el radio:', ecuacion: ['r = ', frac(['3,2 × ', pot(-27), ' · 2 × ', pot(5)], ['1,6 × ', pot(-19), ' · 0,02']), ' = 0,2 m'] },
        { texto: 'Unos 14,1 cm olvida el 2 de la energía; 40 cm es el diámetro; 0,2 cm deja los metros sin convertir; unos 28,3 cm pone un 4 en lugar del 2.' },
      ],
      respuesta: [neg('D'), ', 20 cm'] },
    { nivel: 3, titulo: 'Razón de radios',
      enunciado: ['Dos iones idénticos entran perpendiculares al mismo campo uniforme. El segundo entra con el triple de rapidez que el primero. ¿Cuánto vale la razón entre el radio del primero y el radio del segundo?'],
      alternativas: ['3', '1', '1/3', '9', '1/9'],
      datos: [D.radio],
      solucion: [
        { texto: 'Con la misma masa, carga y campo, el radio es proporcional a la rapidez: el segundo gira con el triple de radio.' },
        { texto: '3 supone que el más rápido gira más cerrado; 1 supone que el campo fija el radio; 9 y 1/9 elevan la rapidez al cuadrado.' },
      ],
      respuesta: [neg('C'), ', 1/3'] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre el giro',
      enunciado: ['Una carga gira en un campo uniforme. I. La fuerza magnética no cambia su rapidez. II. Después de 100 vueltas tiene más energía cinética. III. Si entrara con el doble de rapidez, tardaría el doble en cada vuelta. ¿Cuáles son verdaderas?'],
      alternativas: ['I y II', 'Solo I', 'Solo III', 'I y III', 'Ninguna'],
      datos: [D.periodo, 'La fuerza magnética es siempre perpendicular a la velocidad'],
      solucion: [
        { texto: 'I es verdadera: la fuerza solo hace doblar. II es falsa: con la misma rapidez, la misma energía cinética. III es falsa: el período no depende de la rapidez.' },
        { texto: '«I y II» supone que el campo da energía; «Solo III» e «I y III» suponen que más rápido tarda más; «Ninguna» niega la primera.' },
      ],
      respuesta: [neg('B'), ', solo I'] },
  ];

  // Así se resuelve y Ahora tú: el radio de un ion igual que entra con otra rapidez; el período de un ion; el radio de la
  // hélice de una entrada inclinada. Con movimientoCircular del motor. Listas distintas para cada momento.
  function casoGiro(tipo, r, resuelto) {
    const cm = v => `${f(v, 2)} cm`;
    if (tipo === 0) return elegir(() => {
      const r1 = r.de(resuelto ? [6, 10] : [4, 8, 12, 16]), k = r.de(resuelto ? [2, 3] : [2, 4, 0.5, 1.5]), v1 = r.de(resuelto ? [2e5] : [1e5, 4e5, 6e5]);
      // Un ion cuya masa da justo ese primer radio en un campo de 0,5 T; el segundo radio lo calcula el motor.
      const m = QE * 0.5 * (r1 / 100) / v1, bien = M.movimientoCircular(QE, m, k * v1, 0.5).r * 100, err = [r1 / k, r1, r1 * k * k];
      return lejos(bien, cm, ...err) && { tipo, r1, k, v1, v2: k * v1, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const m = r.de(resuelto ? [3.2e-26, 6.4e-26] : [1.6e-26, 4.8e-26, 8e-27, 3.2e-26]), q = r.de(resuelto ? [1.6e-19] : [1.6e-19, 3.2e-19]), B = r.de(resuelto ? [0.4, 0.8] : [0.2, 0.5, 1]);
      const k = M.movimientoCircular(q, m, 1e5, B).Tpi * 1e6;                       // el período es k · π microsegundos
      if (m === 3.2e-26 && q === 1.6e-19 && (B === 0.1 || B === 0.2)) return null;  // los de los ejemplos 3 y 9
      return exacto(k, 3) && { tipo, m, q, B, k, err: [k / 2, k / 2, 2 * k] };
    });
    return elegir(() => {
      const m = r.de(resuelto ? [3.2e-26] : [1.6e-26, 6.4e-26, 3.2e-26]), v = r.de(resuelto ? [2e5, 1e6] : [5e5, 2.5e5, 1e5]), B = r.de(resuelto ? [0.2] : [0.5, 0.25, 0.1]), th = r.de(resuelto ? [37, 30] : [37, 53, 30]);
      const g = M.movimientoCircular(QE, m, v, B, th), recto = M.movimientoCircular(QE, m, v, B).r * 100, bien = g.r * 100;
      const err = [recto, recto * Math.abs(M.cosGrados(th)), recto * recto / bien];
      if (m === 3.2e-26 && v === 5e5 && B === 0.5 && th === 53) return null;       // el del ejemplo 11
      return exacto(bien, 2) && lejos(bien, cm, ...err) && { tipo, m, v, B, th, vperp: g.vPerp, bien, err };
    });
  }

  const orbitaIdea = {
    id: 'orbita',
    titulo: 'Carga que gira en el campo',
    pregunta: '¿Qué camino sigue una carga que entra de costado a un campo?',
    temas: ['Fuerza magnética sobre una carga'],
    pieza: 'fis-iman',
    aprendizaje: 'La fuerza magnética curva sin cambiar la rapidez: r = m · v / (|q| · B); el período, 2π · m / (|q| · B), no depende de la rapidez.',
    actividad: 'Cambiar el campo que curva un haz de electrones y medir el círculo que forma.',
    lee: {
      tarjetas: [
        { titulo: 'La ampolla de vidrio', texto: ['En un laboratorio, una ampolla de vidrio con muy poco gas deja ver el camino de un haz de electrones: el gas brilla por donde pasan. Dos bobinas, una delante y otra detrás, crean un campo magnético parejo en toda la ampolla: un campo uniforme.'],
          dibujo: ampollaFig(1, true, { sinF: true, sinRadio: true, abajoIzq: 'ampolla de vidrio', abajoDer: 'haz de electrones', alt: 'Una ampolla de vidrio redonda, rodeada por una bobina: adentro, el haz de electrones sale de un cañón y cierra un círculo.' }) },
        { titulo: 'Radio y período', texto: ['Si el haz se cierra en un círculo, su radio se escribe r. El tiempo de una vuelta completa es el período y se escribe T. Ojo: junto a un número, T es la unidad tesla; sola, aquí es el período.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Los electrones salen del cañón siempre con la misma rapidez. Cambia el campo de las bobinas y mira el radio del círculo y cuánto tarda cada vuelta. El tiempo va en nanosegundos (ns): milmillonésimas de segundo.'] },
      ],
    },
    ejemplos: EJEMPLOS_GIRO,
    juega: {
      pieza: 'fis-iman',
      consigna: 'Una ampolla de vidrio entre dos bobinas. El haz de electrones sale del cañón y el campo lo curva.',
      mision: {
        texto: 'Cierra el círculo hasta que su radio mida unos 2,5 cm.',
        logrado: val => val.B === 2,
        bien: 'Listo: unos 2,5 cm con 2 mT. La fuerza apunta siempre al centro del círculo.',
        pista: 'Sube el campo de a poco y mira el radio.',
      },
      voz: '¿Qué le pasa al círculo cuando el campo crece?',
      leyenda: [
        { s: 'r', t: 'radio del círculo que hace el haz' },
        { s: 'T', t: 'período: el tiempo de una vuelta' },
        { s: VVEC, t: 'velocidad de los electrones al salir' },
        { s: FV, t: 'fuerza magnética: apunta al centro' },
      ],
      controles: [
        { id: 'B', etiqueta: 'Tamaño del campo, B', color: 'c-i', min: 1, max: 5, paso: 0.5, inicio: 1, unidad: 'mT', decimales: 1 },
        { id: 's', etiqueta: 'Sentido del campo', opciones: [{ valor: 1, texto: 'Sale hacia ti' }, { valor: -1, texto: 'Entra en la pantalla' }], inicio: 1 },
      ],
      dibujo: val => ampollaFig(val.B, val.s === 1),
      lectura: val => [`r ≈ ${f(rAmp(val.B), 1)} cm, T ≈ ${f(tAmp(val.B), 1)} ns: bajan si `, BB, ' sube'],
      minimo: 3,
    },
    predice: {
      pregunta: 'Con el campo en 2 mT, el cañón se ajusta para que los electrones salgan con el doble de rapidez. ¿Cómo es la nueva vuelta?',
      datos: ['El campo sigue en 2 mT', 'La masa y la carga del electrón no cambian'],
      opciones: [
        { id: 'c', texto: 'El doble de radio y el mismo tiempo por vuelta', correcta: true },
        { id: 'inversa', texto: 'La mitad de radio: la fuerza magnética es el doble', error: 'MG-INV',
          siFuera: 'Es cierto que con el doble de rapidez la fuerza magnética se duplica. Pero doblar a un electrón más rápido pide cuatro veces más fuerza: no alcanza, y la curva se abre.' },
        { id: 'carril', texto: 'El mismo radio, en la mitad del tiempo', error: 'MG-CARRIL',
          siFuera: 'Es cierto que el electrón va más rápido. Pero el campo no fija un carril: un electrón más rápido es más difícil de doblar, y su círculo se agranda.' },
        { id: 'tiempo', texto: 'El doble de radio y el doble de tiempo por vuelta', error: 'MG-TPROP',
          siFuera: 'Es cierto que el círculo es el doble de grande. Pero el electrón también va al doble de rapidez: recorre el doble de camino en el mismo tiempo.' },
      ],
      dibujo: ampollaFig(2, true, { sinF: true }),
      revelar: ampollaFig(2, true, { sinF: true, sinRadio: true, doble: true, abajoIzq: `r: de ${f(rAmp(2), 1)} cm a ${f(rAmp(2, 2 * V_AMP), 1)} cm`, abajoDer: `T ≈ ${f(tAmp(2, 2 * V_AMP), 1)} ns, igual`,
        alt: 'La ampolla con dos círculos: punteado, el de antes; entero, el de los electrones con el doble de rapidez, que tiene el doble de radio.' }),
      coincide: 'Coincide: con el doble de rapidez, el círculo tiene el doble de radio y cada vuelta tarda lo mismo.',
    },
    mira: {
      pieza: 'fis-iman',
      datos: { pasos: [ampollaFig(2, true).datos, ampollaFig(2, true).datos, ampollaFig(2, true, { sinF: true, sinRadio: true, doble: true, abajoIzq: `r: de ${f(rAmp(2), 1)} cm a ${f(rAmp(2, 2 * V_AMP), 1)} cm`, abajoDer: `T ≈ ${f(tAmp(2, 2 * V_AMP), 1)} ns, igual` }).datos,
        ampollaFig(2, true, { sinF: true, sinRadio: true, doble: true, abajoIzq: `r: de ${f(rAmp(2), 1)} cm a ${f(rAmp(2, 2 * V_AMP), 1)} cm`, abajoDer: `T ≈ ${f(tAmp(2, 2 * V_AMP), 1)} ns, igual` }).datos, ampollaFig(2, true).datos] },
      pasos: [
        { estado: { paso: 0 }, texto: 'La fuerza magnética va siempre de costado a la velocidad: no frena ni acelera al electrón, solo lo hace doblar. Por eso gira con rapidez constante.' },
        { estado: { paso: 1 }, texto: 'Esa fuerza es justo la que hace falta para girar en círculo: la masa por la rapidez al cuadrado, entre el radio.', ecuacion: ['|q| · ', VV, ' · ', BB, ' = ', frac(['m · ', { sup: [VV, '2'] }], 'r')] },
        { estado: { paso: 2 }, texto: 'Al despejar el radio queda una sola rapidez arriba: con el doble de rapidez, el doble de radio.', ecuacion: ['r = ', frac(['m · ', VV], ['|q| · ', BB])] },
        { estado: { paso: 3 }, texto: 'El período es el largo de la vuelta entre la rapidez. La rapidez se cancela: el doble de camino, al doble de rapidez, tarda lo mismo.', ecuacion: ['T = ', frac('2π · r', VV), ' = ', frac('2π · m', ['|q| · ', BB])] },
        { estado: { paso: 4 }, texto: 'Con 2 mT, el electrón da cada vuelta en unos 17,9 ns, salga con la rapidez que salga.', ecuacion: ['T = ', frac(['2π · 9,1 × ', pot(-31)], ['1,6 × ', pot(-19), ' · 2 × ', pot(-3)]), ' ≈ 1,79 × ', pot(-8), ' s'] },
      ],
    },
    regla: {
      texto: 'Una carga que entra perpendicular a un campo uniforme gira en círculo con rapidez constante: la fuerza magnética solo la hace doblar. El radio crece con la masa y la rapidez, y baja con la carga y el campo. El período no depende de la rapidez. Si entra inclinada, gira con la parte perpendicular de su velocidad y avanza en hélice.',
      ecuacion: ['r = ', frac(['m · ', VV], ['|q| · ', BB]), SEP, 'T = ', frac('2π · m', ['|q| · ', BB])],
      condicion: 'el campo es uniforme, la velocidad entra perpendicular a él y no actúa otra fuerza; todo va en kilogramos, culombios, m/s y teslas.',
      voz: 'Más rápido, círculo más grande; el tiempo de la vuelta, igual.',
      dibujo: ampollaFig(2, true),
    },
    mundo: {
      hecho: 'Las auroras se encienden cerca de los polos',
      parrafos: [
        'Las auroras son cortinas de luz verde y roja en el cielo de la noche. Aparecen cuando electrones muy rápidos chocan con el aire, a más de 80 km de altura. Se ven en un anillo alrededor de cada polo magnético y casi nunca desde el Perú.',
        'La razón está en cómo se mueve una carga dentro del campo de la Tierra. La parte de su velocidad que cruza el campo la hace girar, y la parte que va a lo largo del campo no recibe fuerza. Así avanza enroscada en una línea de campo, y esas líneas bajan al suelo cerca de los polos.',
      ],
      pregunta: {
        texto: 'Un electrón entra al campo de la Tierra con casi toda su velocidad a lo largo de una línea de campo y una parte pequeña perpendicular a ella. ¿Qué camino sigue?',
        opciones: [
          { id: 'c', texto: 'Una hélice angosta alrededor de la línea', correcta: true },
          { id: 'circulo', texto: 'Un círculo cerrado, sin avanzar', error: 'MG-CIRCULO',
            siFuera: 'Es cierto que la parte perpendicular de la velocidad lo hace girar. Pero la parte que va a lo largo del campo no recibe fuerza y sigue igual: mientras gira, avanza.' },
          { id: 'recta', texto: 'Una recta que cruza las líneas de campo', error: 'MG-RECTA',
            siFuera: 'Es cierto que a lo largo del campo no hay fuerza. Pero su velocidad tiene una parte perpendicular, y esa parte sí recibe fuerza: lo hace girar alrededor de la línea.' },
        ],
        porque: 'El radio del giro sale de la parte perpendicular de la velocidad, que es pequeña: el círculo es chico. La parte a lo largo del campo lo hace avanzar. Juntas dan una hélice angosta.',
      },
      fuente: 'NOAA, Space Weather Prediction Center, «Aurora» (electrones guiados por las líneas del campo; óvalo auroral).',
    },
    resuelve: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm + 900), q = casoGiro(sm % 3, r, true), cm = v => `${f(v, 2)} cm`;
        if (q.tipo === 0) {
          return {
            enunciado: [`Dos iones iguales entran perpendiculares al mismo campo uniforme. El primero entra a ${sci(q.v1)} m/s y gira con un radio de ${f(q.r1)} cm. El segundo entra a ${sci(q.v2)} m/s. ¿Con qué radio gira el segundo?`],
            datos: [D.radio],
            pasos: [
              { tipo: 'pide', texto: 'Piden el radio con que gira el segundo ion.' },
              { tipo: 'datos', texto: `El primero: ${sci(q.v1)} m/s y ${f(q.r1)} cm. El segundo: ${sci(q.v2)} m/s. La masa, la carga y el campo son los mismos.` },
              { tipo: 'regla', texto: 'En la fórmula del radio, la rapidez está arriba: con la misma masa, carga y campo, el radio es proporcional a la rapidez.', ecuacion: ['r = ', frac(['m · ', VV], ['|q| · ', BB])] },
              { tipo: 'cuentas', texto: `La rapidez se multiplica por ${f(q.k)}; el radio, también:`, ecuacion: [`r = ${f(q.r1)} · ${f(q.k)} = `, neg(cm(q.bien))] },
              { tipo: 'sentido', texto: 'El más rápido es más difícil de doblar: su círculo es más abierto.' },
            ],
            respuesta: ['r = ', neg(cm(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un ion de ${sci(q.m)} kg y carga ${sci(q.q)} C gira en un campo uniforme de ${f(q.B)} T, perpendicular a su velocidad. ¿Cuánto tarda en dar una vuelta?`],
            datos: [D.periodo, '1 s = 1 000 000 μs'],
            pasos: [
              { tipo: 'pide', texto: 'Piden el período T: el tiempo de una vuelta.' },
              { tipo: 'datos', texto: `La masa, ${sci(q.m)} kg; la carga, ${sci(q.q)} C; el campo, ${f(q.B)} T. No dan la rapidez, y no hace falta.` },
              { tipo: 'regla', texto: 'El período depende de la masa, la carga y el campo, y no de la rapidez. Arriba lleva 2π.', ecuacion: ['T = ', frac('2π · m', ['|q| · ', BB])] },
              { tipo: 'cuentas', texto: 'Se reemplaza y se deja el π en el resultado:', ecuacion: ['T = ', frac(`2π · ${sci(q.m)}`, `${sci(q.q)} · ${f(q.B)}`), ' = ', neg(`${piSci(q.k * 1e-6)} s`)] },
              { tipo: 'sentido', texto: `Son ${conPi(q.k, 'μs')}, unos ${f(q.k * Math.PI, 2)} millonésimas de segundo: cientos de miles de vueltas cada segundo.` },
            ],
            respuesta: ['T = ', neg(conPi(q.k, 'μs'))],
          };
        }
        return {
          enunciado: [`Un ion de ${sci(q.m)} kg y carga 1,6 × 10⁻¹⁹ C entra a ${sci(q.v)} m/s en un campo uniforme de ${f(q.B)} T, formando ${q.th}° con él. ¿Qué radio tiene la hélice que describe?`],
          datos: [D.radio, D.perp, q.th === 30 ? D.sen30 : D.tri37, D.cm],
          pasos: [
            { tipo: 'pide', texto: 'Piden el radio de la hélice.' },
            { tipo: 'datos', texto: `La masa, ${sci(q.m)} kg; la carga, 1,6 × 10⁻¹⁹ C; la rapidez, ${sci(q.v)} m/s, a ${q.th}° del campo de ${f(q.B)} T.` },
            { tipo: 'regla', texto: 'La entrada es inclinada: gira solo con la parte de la velocidad perpendicular al campo, la rapidez por el seno del ángulo. La otra parte la hace avanzar.', ecuacion: ['r = ', frac(['m · ', VV, ' · sen θ'], ['|q| · ', BB])] },
            { tipo: 'cuentas', texto: `La parte perpendicular es ${sci(q.vperp)} m/s:`, ecuacion: ['r = ', frac(`${sci(q.m)} · ${sci(q.vperp)}`, `1,6 × 10⁻¹⁹ · ${f(q.B)}`), ` = ${f(q.bien / 100, 4)} m = `, neg(cm(q.bien))] },
            { tipo: 'sentido', texto: `Menos que los ${cm(q.err[0])} que daría la rapidez entera: solo una parte de la velocidad cruza el campo.` },
          ],
          respuesta: ['r = ', neg(cm(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm), q = casoGiro((sm + 1) % 3, r, false), cm = v => `${f(v, 2)} cm`;
        if (q.tipo === 0) {
          return {
            pregunta: [`Dos iones iguales entran perpendiculares al mismo campo uniforme. El primero entra a ${sci(q.v1)} m/s y gira con un radio de ${f(q.r1)} cm. El segundo entra a ${sci(q.v2)} m/s. ¿Con qué radio gira el segundo?`],
            datos: [D.radio],
            opciones: opciones(q.bien, [
              { id: 'inversa', valor: q.err[0], error: 'MG-INV', siFuera: t => `Comparar las dos rapideces está bien, pero el radio crece con la rapidez, no baja: el más rápido es más difícil de doblar. Al revés sale ${t}.` },
              { id: 'carril', valor: q.err[1], error: 'MG-CARRIL', siFuera: t => `Es cierto que el campo es el mismo. Pero el campo no fija el radio: también cuenta la rapidez. ${t} es el radio del primero.` },
              { id: 'cuadrado', valor: q.err[2], error: 'MG-CUAD', siFuera: t => `Es cierto que el radio crece con la rapidez. Pero crece en la misma proporción, no con su cuadrado: en la fórmula hay una sola rapidez. Con el cuadrado sale ${t}.` },
            ], cm),
            solucion: { texto: `La rapidez se multiplica por ${f(q.k)}; el radio, también:`, ecuacion: [`r = ${f(q.r1)} · ${f(q.k)} = `, neg(cm(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un ion de ${sci(q.m)} kg y carga ${sci(q.q)} C gira en un campo uniforme de ${f(q.B)} T, perpendicular a su velocidad. ¿Cuánto tarda en dar una vuelta?`],
            datos: [D.periodo, '1 s = 1 000 000 μs'],
            opciones: opciones(conPi(q.k, 'μs'), [
              { id: 'sin2pi', texto: `${f(q.k / 2, 3)} μs`, valor: q.k / 2, error: 'MG-OMEGA', siFuera: t => `Dividir la masa entre la carga y el campo está bien, pero falta el 2π de la vuelta completa. Sin él sale ${t}.` },
              { id: 'media', texto: conPi(q.k / 2, 'μs'), valor: q.k * Math.PI / 2, error: 'MG-MEDIA', siFuera: t => `Usar la masa, la carga y el campo está bien, pero arriba va 2π, no π. Con π sale ${t}, el tiempo de media vuelta.` },
              { id: 'doble', texto: conPi(2 * q.k, 'μs'), valor: 2 * q.k * Math.PI, error: 'MG-DIAM', siFuera: t => `Usar la masa, la carga y el campo está bien, pero arriba va 2π, no 4π. Con 4π sale ${t}, el tiempo de dos vueltas.` },
            ]),
            solucion: { texto: 'El período no depende de la rapidez:', ecuacion: ['T = ', frac(`2π · ${sci(q.m)}`, `${sci(q.q)} · ${f(q.B)}`), ' = ', neg(`${piSci(q.k * 1e-6)} s`), ' = ', neg(conPi(q.k, 'μs'))] },
          };
        }
        return {
          pregunta: [`Un ion de ${sci(q.m)} kg y carga 1,6 × 10⁻¹⁹ C entra a ${sci(q.v)} m/s en un campo uniforme de ${f(q.B)} T, formando ${q.th}° con él. ¿Qué radio tiene la hélice que describe?`],
          datos: [D.radio, D.perp, q.th === 30 ? 'sen 30° = 1/2; cos 30° ≈ 0,87' : D.tri37, D.cm],
          opciones: opciones(q.bien, [
            { id: 'total', valor: q.err[0], error: 'MG-TOTALV', siFuera: t => `La fórmula del radio está bien, pero con la rapidez entera el ion giraría en un círculo plano. Entra inclinado: va solo la parte perpendicular al campo. Con la rapidez entera sale ${t}.` },
            { id: 'coseno', valor: q.err[1], error: 'MG3', siFuera: t => `Separar la velocidad en partes está bien, pero la que hace girar es la perpendicular al campo, con el seno. Con el coseno sale ${t}.` },
            { id: 'divide', valor: q.err[2], error: 'MG-DIVSEN', siFuera: t => `Usar el seno de ${q.th}° está bien, pero multiplica a la rapidez; no la divide. Dividiendo sale ${t}.` },
          ], cm),
          solucion: { texto: `Gira con la parte perpendicular, ${sci(q.vperp)} m/s:`, ecuacion: ['r = ', frac(`${sci(q.m)} · ${sci(q.vperp)}`, `1,6 × 10⁻¹⁹ · ${f(q.B)}`), ' = ', neg(cm(q.bien))] },
        };
      },
    },
  };
