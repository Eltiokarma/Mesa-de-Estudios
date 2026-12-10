
  // =====================================================================================================================
  // Idea 4: fuerza sobre una carga. El tubo de un televisor antiguo, visto de costado: el haz de electrones (2 × 10⁷ m/s)
  // cruza 3 cm de campo y sigue derecho hasta la pantalla, 7 cm más allá. El arco sale de trayectoria(); la fuerza y su
  // sentido, de fuerzaCarga(). En el juego el campo solo entra o sale de la pantalla. Se reserva: el campo a lo largo de
  // la velocidad (Predice; MG2 documentado, Scaife y Heckler 2011; MG-HAY y MG-MANO, hipótesis).
  // =====================================================================================================================
  const VT = { x0: -10, x1: 10, y0: -7, y1: 7 };
  const QE = M.E_CARGA, ME = M.M_ELECTRON, V_TV = 2e7;
  const fTV = BmT => M.fuerzaModulo(-QE, V_TV, BmT * 1e-3, 90).F;
  function hazTV(BmT, sale) {
    const Bz = (sale ? 1 : -1) * BmT * 1e-3, mc = M.movimientoCircular(-QE, ME, V_TV, BmT * 1e-3), tSal = Math.asin(0.03 / mc.r) / mc.omega;
    const v0 = { x: V_TV, y: 0 }, p0 = { x: -0.04, y: 0 };
    const pts = M.trayectoriaPuntos(-QE, ME, v0, Bz, tSal, 8, p0), fin = M.trayectoria(-QE, ME, v0, Bz, tSal, p0);
    const yPant = (fin.y + fin.vy / fin.vx * (0.06 - fin.x)) * 100;
    return { puntos: [[-8.1, 0], ...pts.map(p => [p.x * 100, p.y * 100]), [6, yPant]], yPant,
      sentido: M.fuerzaCarga(-QE, { x: V_TV, y: 0, z: 0 }, { x: 0, y: 0, z: Bz }).sentido };
  }
  const Y_MARCA = hazTV(0.6, true).yPant;
  const TUBO = [{ puntos: [[-9.5, -1], [-4.5, -1], [6, -5.5], [6.6, -5.5], [6.6, 5.5], [6, 5.5], [-4.5, 1], [-9.5, 1]], cerrar: true, relleno: 'tinta', op: 0.04, grosor: 1.8 },
    { puntos: [[6, -5.5], [6, 5.5]], grosor: 2.4 },
    { puntos: [[6.6, Y_MARCA], [7.3, Y_MARCA]], grosor: 2 }, { puntos: [[6.6, -Y_MARCA], [7.3, -Y_MARCA]], grosor: 2 }];
  const CANON = [{ x: -8.7, y: 0, w: 1.2, h: 1.2, relleno: 'tinta', op: 0.45 }];
  const ROT_TUBO = [{ x: -8.6, y: -2, t: 'cañón' }, { x: 3.3, y: 6.2, t: 'pantalla', ancla: 'start' }, { x: 7.6, y: Y_MARCA, t: 'marca', ancla: 'start' }, { x: 7.6, y: -Y_MARCA, t: 'marca', ancla: 'start' }];
  const ZONA_TV = sentido => [{ x0: -4, x1: -1, y0: -1.2, y1: 1.2, sentido, paso: 1 }];
  function teleFig(BmT, sale, o = {}) {
    const h = hazTV(BmT, sale), arriba = h.sentido === 'arriba';
    return FIG({ vista: VT, zonas: ZONA_TV(sale ? 'sale' : 'entra'), contornos: TUBO, rects: CANON,
      lineas: [{ puntos: h.puntos, grosor: 1.8 }],
      flechas: [{ de: [-7.4, 0], ang: 0, largo: 2.2, color: 'o', texto: 'v⃗', dx: -14, dy: -8, ancla: 'middle' },
        ...(o.sinF ? [] : [{ de: [-2.5, arriba ? 0.3 : -0.3], ang: arriba ? 90 : 270, largo: 3 * BmT, color: 'h', texto: 'F⃗', dx: 9, dy: arriba ? 8 : -2, ancla: 'start' }])],
      textos: [...ROT_TUBO, { x: -5.6, y: arriba ? -2.6 : 2.6, t: `campo B⃗: ${sale ? 'sale' : 'entra'}`, color: 'i', peso: 600 }],
      alt: `El tubo de un televisor visto de costado: el haz de electrones sale del cañón, cruza una zona donde el campo ${sale ? 'sale de' : 'entra en'} la pantalla, se tuerce hacia ${h.sentido} y llega a la pantalla.` });
  }
  const teleParalelo = revela => FIG({ vista: VT, zonas: ZONA_TV('derecha'), contornos: TUBO, rects: CANON,
    lineas: [{ puntos: revela ? [[-8.1, 0], [6, 0]] : [[-8.1, 0], [-4, 0]], grosor: 1.8 }],
    flechas: [{ de: [-7.4, 0], ang: 0, largo: 2.2, color: 'o', texto: 'v⃗', dx: -14, dy: -8, ancla: 'middle' }],
    textos: [...ROT_TUBO, { x: -5.6, y: 2.6, t: 'campo B⃗: hacia la pantalla del televisor', color: 'i', peso: 600, ancla: 'start' }, ...(revela ? [] : [{ x: 2, y: 0, t: '?', peso: 700, tam: 15 }])],
    alt: revela ? 'El tubo del televisor con el campo a lo largo del haz: el haz sigue derecho hasta el centro de la pantalla.' : 'El tubo del televisor con el campo a lo largo del haz, hacia la pantalla; un signo de pregunta después de la zona del campo.' });
  const teleSolo = conZona => FIG({ vista: VT, zonas: conZona ? ZONA_TV('entra') : [], contornos: TUBO.slice(0, 2), rects: CANON,
    lineas: [{ puntos: [[-8.1, 0], [conZona ? -4 : 6, 0]], grosor: 1.8 }],
    textos: [ROT_TUBO[0], ROT_TUBO[1], { x: conZona ? -6 : 0, y: 1.1, t: 'haz de electrones' }, ...(conZona ? [{ x: -2.5, y: -2.4, t: 'zona del campo', color: 'i', peso: 600 }] : [])],
    alt: conZona ? 'El tubo del televisor con una zona marcada con cruces en el camino del haz: ahí hay campo magnético.' : 'El tubo de un televisor antiguo visto de costado: el cañón, al fondo, lanza un haz de electrones que llega a la pantalla.' });
  // Una carga con su velocidad dentro de un campo; la fuerza sale de fuerzaCarga (regla 1). Sin F: va la pregunta.
  const sentidoF = (signo, v, B) => M.fuerzaCarga(signo, VEC3[v], VEC3[B]).sentido;
  function cargaFig(signo, v, B, o = {}) {
    const Fs = sentidoF(signo, v, B), plano = B === 'entra' || B === 'sale';
    const fl = [{ de: [0.7 * VEC3[v].x, 0.7 * VEC3[v].y], ang: ANG[v], largo: 2.8, color: 'o', texto: 'v⃗' }];
    if (o.F && ANG[Fs] !== undefined) fl.push({ de: [0.7 * VEC3[Fs].x, 0.7 * VEC3[Fs].y], ang: ANG[Fs], largo: 2.8, color: 'h', texto: 'F⃗' });
    return FIG({ vista: VT, zonas: [{ x0: -6, x1: 6, y0: -4.6, y1: 4.6, sentido: B, paso: 2.4 }],
      puntos: [{ x: 0, y: 0, r: 8, signo: signo > 0 ? '+' : '−' }], flechas: fl,
      textos: [{ x: 0, y: 5.7, t: `campo B⃗: ${plano ? (B === 'entra' ? 'entra en la pantalla' : 'sale de la pantalla') : HACIA[B]}`, color: 'i', peso: 600 }],
      alt: `Una carga ${signo > 0 ? 'positiva' : 'negativa'} con velocidad ${HACIA[v]} en un campo que ${plano ? (B === 'entra' ? 'entra en la pantalla' : 'sale de la pantalla') : `apunta ${HACIA[B]}`}${o.F ? `; la fuerza va ${HACIA[Fs]}` : ''}.` });
  }
  const PALMA = FIG({ vista: VT, zonas: [{ x0: -0.8, x1: 0.8, y0: -0.8, y1: 0.8, sentido: 'sale', borde: false, paso: 1.6 }],
    flechas: [{ de: [0.9, 0], ang: 0, largo: 3.6, color: 'o', texto: 'pulgar: v⃗', dy: -8, dx: -4, ancla: 'end' },
      { de: [0, ANG[sentidoF(1, 'derecha', 'sale')] === 270 ? -0.9 : 0.9], ang: ANG[sentidoF(1, 'derecha', 'sale')], largo: 3, color: 'h', texto: 'palma: F⃗ sobre carga positiva', dx: 0, dy: 16, ancla: 'middle' },
      { de: [0, ANG[sentidoF(-1, 'derecha', 'sale')] === 270 ? -0.9 : 0.9], ang: ANG[sentidoF(-1, 'derecha', 'sale')], largo: 3, color: 'h', punteada: true, texto: 'F⃗ sobre el electrón', dx: 0, dy: -8, ancla: 'middle' }],
    textos: [{ x: -1.2, y: 0, t: 'dedos: B⃗, sale hacia ti', color: 'i', peso: 600, ancla: 'end' }],
    alt: 'La regla de la palma: la velocidad hacia la derecha, el campo saliendo hacia el lector, la fuerza sobre una carga positiva hacia abajo y, punteada, la fuerza sobre el electrón hacia arriba.' });

  // Ejemplos de la idea 4. Cuentas rehechas aparte en magnetismo.test.js: 2e-6·3e4·0,5; sen 180°; 4e-6·5e4·0,2·0,5;
  // 4e-13/(1,6e-19·5e6); 3,2e-14/(1,6e-19·0,1); sen θ = 1/2; 4e5·0,02; 1,6e-19·8e6·0,25; 2e-6·5e3·(2e-7·10/0,04);
  // 2e-6·10/(4e-6·0,5). Los sentidos, con fuerzaCarga del motor. Letras de nivel 3: D, B, C, A, E.
  const EJEMPLOS_CARGA = [
    { nivel: 1, titulo: 'Fuerza a 90°',
      enunciado: ['Una carga de 2 μC entra a 3 × 10⁴ m/s en un campo de 0,5 T, perpendicular a él. ¿Cuánto mide la fuerza magnética?'],
      datos: [D.fuerzaQ, D.theta, D.uC, 'sen 90° = 1'],
      solucion: [{ texto: 'La carga va en culombios: 2 × 10⁻⁶ C.', ecuacion: [FF, ' = 2 × ', pot(-6), ' · 3 × ', pot(4), ' · 0,5 · sen 90° = ', pF('0,03 N')] }],
      respuesta: [FF, ' = ', pF('0,03 N')] },
    { nivel: 1, titulo: 'Una carga quieta junto a un imán',
      enunciado: ['Una carga de 5 μC está quieta a 2 cm del polo norte de un imán, donde el campo mide 0,1 T. ¿Qué fuerza magnética recibe?'],
      datos: [D.fuerzaQ, D.theta],
      solucion: [{ texto: 'La carga no se mueve: su rapidez es cero y todo el producto vale cero. Un imán no empuja a una carga quieta.', ecuacion: [FF, ' = |q| · 0 · ', BB, ' · sen θ = ', pF('0')] }],
      respuesta: [FF, ' = ', pF('0'), ': ninguna'] },
    { nivel: 1, titulo: 'En contra del campo',
      enunciado: ['Un protón se mueve a 10⁶ m/s en sentido contrario a un campo de 0,2 T. ¿Qué fuerza magnética recibe?'],
      datos: [D.fuerzaQ, D.theta, 'sen 180° = 0'],
      solucion: [{ texto: 'La velocidad y el campo están en la misma recta, en sentidos contrarios: el ángulo es 180° y su seno vale 0. No se frena.' }],
      respuesta: [FF, ' = ', pF('0'), ': sigue derecho, con la misma rapidez'] },
    { nivel: 1, titulo: 'Hacia dónde va la fuerza',
      figura: cargaFig(1, 'derecha', 'entra'),
      enunciado: ['Un protón se mueve hacia la derecha en un campo que entra en la pantalla. ¿Hacia dónde va la fuerza magnética?'],
      datos: [D.palma],
      solucion: [{ texto: 'Palma derecha: el pulgar hacia la derecha, con la velocidad, y los dedos hacia adentro de la pantalla, con el campo. La palma queda mirando hacia arriba.' }],
      respuesta: [FV, ' va ', pF(HACIA[sentidoF(1, 'derecha', 'entra')])] },
    { nivel: 1, titulo: 'Lo mismo, con un electrón',
      figura: cargaFig(-1, 'derecha', 'entra'),
      enunciado: ['Un electrón se mueve hacia la derecha en un campo que entra en la pantalla. ¿Hacia dónde va la fuerza magnética?'],
      datos: [D.palma, D.negativa],
      solucion: [{ texto: 'Para una carga positiva, la palma mira hacia arriba. El electrón es negativo: la fuerza va al revés.' }],
      respuesta: [FV, ' va ', pF(HACIA[sentidoF(-1, 'derecha', 'entra')])] },
    { nivel: 2, titulo: 'Con un ángulo de 30°',
      enunciado: ['Una carga de 4 μC se mueve a 5 × 10⁴ m/s y forma 30° con un campo de 0,2 T. ¿Cuánto mide la fuerza magnética?'],
      datos: [D.fuerzaQ, D.theta, D.uC, D.sen30],
      solucion: [
        { texto: 'No va de costado al campo: solo cuenta la parte de la velocidad que lo cruza, y eso lo pone el seno.' },
        { texto: 'Se reemplaza:', ecuacion: [FF, ' = 4 × ', pot(-6), ' · 5 × ', pot(4), ' · 0,2 · 0,5 = ', pF('0,02 N')] },
      ],
      respuesta: [FF, ' = ', pF('0,02 N')] },
    { nivel: 2, titulo: 'El campo que desvía al electrón',
      enunciado: ['Un electrón entra a 5 × 10⁶ m/s, perpendicular a un campo, y recibe una fuerza de 4 × 10⁻¹³ N. ¿Cuánto mide el campo?'],
      datos: [D.fuerzaQ, D.e],
      solucion: [
        { texto: 'A 90° el seno vale 1. Se despeja el campo:', ecuacion: [BB, ' = ', frac(FF, ['|q| · ', VV])] },
        { texto: 'Se reemplaza:', ecuacion: [BB, ' = ', frac(['4 × ', pot(-13)], ['1,6 × ', pot(-19), ' · 5 × ', pot(6)]), ' = ', pB('0,5 T')] },
      ],
      respuesta: [BB, ' = ', pB('0,5 T')] },
    { nivel: 2, titulo: 'La rapidez del protón',
      enunciado: ['Un protón cruza a 90° un campo de 0,1 T y recibe una fuerza de 3,2 × 10⁻¹⁴ N. ¿Con qué rapidez se mueve?'],
      datos: [D.fuerzaQ, D.e],
      solucion: [
        { texto: 'Se despeja la rapidez:', ecuacion: [VV, ' = ', frac(FF, ['|q| · ', BB])] },
        { texto: 'Se reemplaza:', ecuacion: [VV, ' = ', frac(['3,2 × ', pot(-14)], ['1,6 × ', pot(-19), ' · 0,1']), ' = ', pV('2 × 10⁶ m/s')] },
      ],
      respuesta: [VV, ' = ', pV('2 × 10⁶ m/s')] },
    { nivel: 2, titulo: 'La mitad de la fuerza máxima',
      enunciado: ['Una carga recibe la fuerza magnética más grande cuando cruza un campo a 90°. ¿Con qué ángulo entre la velocidad y el campo recibe justo la mitad?'],
      datos: [D.fuerzaQ, D.theta, D.sen30],
      solucion: [
        { texto: 'La carga, la rapidez y el campo no cambian: solo cambia el seno. La mitad de la fuerza pide un seno de 1/2.' },
        { texto: 'Ese es el seno de 30°, y también el de 150°.' },
      ],
      respuesta: ['θ = ', neg('30°'), ' (o 150°)'] },
    { nivel: 2, titulo: 'El campo en el plano',
      figura: cargaFig(1, 'arriba', 'derecha'),
      enunciado: ['Un protón se mueve hacia arriba de la pantalla en un campo que apunta hacia la derecha. ¿Hacia dónde va la fuerza magnética?'],
      datos: [D.palma],
      solucion: [
        { texto: 'Pulgar hacia arriba, con la velocidad; dedos hacia la derecha, con el campo.' },
        { texto: 'Con la mano así, la palma mira hacia adentro de la pantalla: la fuerza entra.' },
      ],
      respuesta: [FV, ' va ', pF(HACIA[sentidoF(1, 'arriba', 'derecha')])] },
    { nivel: 3, titulo: 'Cruzar sin desviarse',
      enunciado: ['Una carga cruza a 4 × 10⁵ m/s una zona con un campo magnético de 20 mT y un campo eléctrico, los dos perpendiculares a su velocidad. No se desvía. ¿Cuánto mide el campo eléctrico?'],
      alternativas: ['8 × 10⁶ N/C', '2 × 10⁷ N/C', '4 × 10⁵ N/C', '8 × 10³ N/C', '5 × 10⁻⁸ N/C'],
      datos: [D.fuerzaQ, D.electrica, D.mT],
      solucion: [
        { texto: 'Si no se desvía, la fuerza eléctrica y la magnética miden lo mismo y son contrarias. La carga se cancela.', ecuacion: ['|q| · E = |q| · ', VV, ' · ', BB, '  →  E = ', VV, ' · ', BB] },
        { texto: 'Con 20 mT escritos como 0,02 T:', ecuacion: ['E = 4 × ', pot(5), ' · 0,02 = ', neg('8 × 10³ N/C')] },
        { texto: '8 × 10⁶ N/C deja el campo en militeslas; 2 × 10⁷ N/C divide la rapidez entre el campo; 4 × 10⁵ N/C es la rapidez; 5 × 10⁻⁸ N/C divide el campo entre la rapidez.' },
      ],
      respuesta: [neg('D'), ', 8 × 10³ N/C'] },
    { nivel: 3, titulo: 'Con una parte a lo largo del campo',
      enunciado: ['Un electrón se mueve en un campo de 0,25 T. Su velocidad tiene una parte de 6 × 10⁶ m/s a lo largo del campo y otra de 8 × 10⁶ m/s perpendicular a él. ¿Cuánto mide la fuerza magnética?'],
      alternativas: ['4 × 10⁻¹³ N', '3,2 × 10⁻¹³ N', '2,4 × 10⁻¹³ N', '5,6 × 10⁻¹³ N', '0 N'],
      datos: [D.fuerzaQ, D.e, ['La parte de la velocidad perpendicular al campo es ', VV, ' · sen θ']],
      solucion: [
        { texto: 'Solo la parte perpendicular recibe fuerza:', ecuacion: [FF, ' = 1,6 × ', pot(-19), ' · 8 × ', pot(6), ' · 0,25 = ', pF('3,2 × 10⁻¹³ N')] },
        { texto: '4 × 10⁻¹³ N usa la rapidez total, 10⁷ m/s; 2,4 × 10⁻¹³ N usa la parte a lo largo; 5,6 × 10⁻¹³ N suma las dos partes; 0 N supone que una parte a lo largo anula toda la fuerza.' },
      ],
      respuesta: [neg('B'), ', ', pF('3,2 × 10⁻¹³ N')] },
    { nivel: 3, titulo: 'Una carga junto a un cable',
      enunciado: ['Un cable recto y largo lleva 10 A. Una carga de 2 μC está a 4 cm del cable y se aleja de él, en línea recta, a 5 × 10³ m/s. ¿Cuánto mide la fuerza magnética sobre la carga?'],
      alternativas: ['0 N', '5 × 10⁻⁵ N', '5 × 10⁻⁷ N', '5 × 10⁻⁹ N', '1,25 × 10⁻⁵ N'],
      datos: [D.fuerzaQ, D.cable, D.mu, D.uC, D.cm],
      solucion: [
        { texto: 'El campo del cable, a 0,04 m, mide 5 × 10⁻⁵ T y rodea al cable: es perpendicular a una velocidad que se aleja de él.', ecuacion: [FF, ' = 2 × ', pot(-6), ' · 5 × ', pot(3), ' · 5 × ', pot(-5), ' = ', pF('5 × 10⁻⁷ N')] },
        { texto: '0 N supone que alejarse no cruza el campo; 5 × 10⁻⁵ N es el campo en teslas, no la fuerza; 5 × 10⁻⁹ N deja los 4 cm sin pasar a metros; 1,25 × 10⁻⁵ N divide entre la distancia al cuadrado.' },
      ],
      respuesta: [neg('C'), ', ', pF('5 × 10⁻⁷ N')] },
    { nivel: 3, titulo: 'La gotita que no cae',
      enunciado: ['Una gotita de 2 × 10⁻⁶ kg, con carga de 4 μC, se mueve horizontal y a 90° de un campo de 0,5 T. La fuerza magnética apunta hacia arriba y sostiene justo su peso. ¿Con qué rapidez se mueve?'],
      alternativas: ['10 m/s', '1 m/s', '5 m/s', '0,1 m/s', '2,5 m/s'],
      datos: [D.fuerzaQ, D.peso, D.uC],
      solucion: [
        { texto: 'La fuerza magnética iguala al peso:', ecuacion: ['|q| · ', VV, ' · ', BB, ' = m · g  →  ', VV, ' = ', frac('m · g', ['|q| · ', BB])] },
        { texto: 'Se reemplaza:', ecuacion: [VV, ' = ', frac(['2 × ', pot(-6), ' · 10'], ['4 × ', pot(-6), ' · 0,5']), ' = ', pV('10 m/s')] },
        { texto: '1 m/s olvida la gravedad; 5 m/s olvida el campo; 0,1 m/s invierte la división; 2,5 m/s multiplica por el campo en vez de dividir.' },
      ],
      respuesta: [neg('A'), ', ', pV('10 m/s')] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre la fuerza',
      enunciado: ['I. Una carga quieta dentro de un campo magnético recibe fuerza. II. La fuerza es máxima si la velocidad va a lo largo del campo. III. Con la misma velocidad, la fuerza sobre un electrón es contraria a la fuerza sobre un protón. ¿Cuáles son verdaderas?'],
      alternativas: ['Solo I', 'I y III', 'Solo II', 'II y III', 'Solo III'],
      datos: [D.fuerzaQ, D.theta, D.negativa],
      solucion: [
        { texto: 'I es falsa: sin rapidez, el producto vale cero. II es falsa: a lo largo del campo el seno vale cero. III es verdadera: mismo tamaño de carga, signo contrario.' },
        { texto: '«Solo I» e «I y III» aceptan la fuerza sobre una carga quieta; «Solo II» y «II y III» ponen la fuerza máxima donde es cero.' },
      ],
      respuesta: [neg('E'), ', solo III'] },
  ];

  // Así se resuelve y Ahora tú: el tamaño de la fuerza con un ángulo; su sentido con la palma; la fuerza cuando la
  // velocidad tiene una parte a lo largo del campo. Con fuerzaModulo y fuerzaCarga del motor. Listas distintas.
  const CASOS_SENTIDO = [[1, 'arriba', 'entra'], [-1, 'arriba', 'sale'], [1, 'abajo', 'sale'], [-1, 'abajo', 'entra'],            // resuelto
    [1, 'derecha', 'sale'], [-1, 'derecha', 'sale'], [1, 'izquierda', 'entra'], [-1, 'izquierda', 'entra'], [1, 'izquierda', 'sale'], [-1, 'izquierda', 'sale'],
    [1, 'derecha', 'arriba'], [-1, 'derecha', 'arriba'], [1, 'derecha', 'abajo'], [-1, 'arriba', 'derecha'], [1, 'arriba', 'izquierda'], [-1, 'abajo', 'derecha']];
  const OPUESTO = { arriba: 'abajo', abajo: 'arriba', derecha: 'izquierda', izquierda: 'derecha', sale: 'entra', entra: 'sale' };
  const Hacia = s => HACIA[s][0].toUpperCase() + HACIA[s].slice(1);
  function casoCarga(tipo, r, resuelto) {
    const mN = v => `${f(v, 2)} mN`;
    if (tipo === 0) return elegir(() => {
      const q = r.de(resuelto ? [2, 5] : [3, 4, 6, 8]), v = r.de(resuelto ? [2e4, 5e4] : [1e4, 3e4, 4e4, 6e4]), B = r.de(resuelto ? [0.5] : [0.2, 0.4, 0.5]), th = r.de(resuelto ? [30, 53] : [30, 37, 53]);
      const m = M.fuerzaModulo(-q * 1e-6, v, B, th), bien = m.F * 1000, err = [m.errores.sinSeno * 1000, m.errores.conCoseno * 1000, -bien];
      return exacto(bien, 2) && lejos(bien, mN, ...err) && { tipo, q, v, B, th, sen: m.sen, bien, err };
    });
    if (tipo === 1) {
      const [signo, v, B] = r.de(resuelto ? CASOS_SENTIDO.slice(0, 4) : CASOS_SENTIDO.slice(4));
      return { tipo, signo, v, B, bien: sentidoF(signo, v, B), positiva: sentidoF(1, v, B) };
    }
    return elegir(() => {
      const [a, b] = r.de([[3, 4], [4, 3], [6, 8], [8, 6]]), e = r.de(resuelto ? [5] : [6, 7]), B = r.de(resuelto ? [0.5] : [0.1, 0.2, 0.4]);
      const vpar = a * 10 ** e, vperp = b * 10 ** e, m = M.fuerzaCarga(QE, { x: vpar, y: vperp, z: 0 }, { x: B, y: 0, z: 0 });
      const bien = m.modulo, err = [m.errores.sinSeno, QE * vpar * B, QE * (vpar + vperp) * B], nw = v => `${sci(v)} N`;
      if (b === 8 && B === 0.25) return null;
      return lejos(bien, nw, ...err) && { tipo, vpar, vperp, B, total: Math.hypot(vpar, vperp), bien, err };
    });
  }
  const QUIEN = s => (s > 0 ? 'Un protón' : 'Un electrón');
  const campoDice = B => (B === 'entra' ? 'entra en la pantalla' : B === 'sale' ? 'sale de la pantalla' : `apunta ${HACIA[B]}`);

  const fuerzaCarga = {
    id: 'fuerza-carga',
    titulo: 'Fuerza sobre una carga',
    pregunta: '¿Hacia dónde empuja un campo magnético a una carga que se mueve?',
    temas: ['Fuerza magnética sobre una carga'],
    pieza: 'fis-iman',
    aprendizaje: 'El campo empuja de costado a la carga que lo cruza: F = |q| · v · B · sen θ, perpendicular a la velocidad y al campo; a lo largo del campo no hay fuerza.',
    actividad: 'Cambiar el campo que cruza el haz de un televisor antiguo y ver dónde llega.',
    lee: {
      tarjetas: [
        { titulo: 'El televisor de tubo', texto: ['Los televisores antiguos tenían un tubo de vidrio sin aire. Al fondo, un cañón dispara electrones: partículas de carga negativa. Donde el haz de electrones toca la pantalla, se enciende un punto de luz.'], dibujo: teleSolo(false) },
        { titulo: 'El campo en el camino', texto: ['Unas bobinas, afuera del tubo, crean un campo magnético en una parte del camino. Las cruces dicen que el campo entra en la pantalla de tu celular; con puntos, que sale hacia ti. Es la misma señal que usaste para la corriente.'], dibujo: teleSolo(true) },
        { titulo: 'Qué mirar al jugar', texto: ['Cada electrón entra a la zona del campo con una velocidad, ', VVEC, '. Cambia el tamaño del campo y su sentido. Mira hacia dónde se tuerce el haz y en qué lugar llega a la pantalla.'] },
      ],
    },
    ejemplos: EJEMPLOS_CARGA,
    juega: {
      pieza: 'fis-iman',
      consigna: 'El tubo de un televisor antiguo, de costado. El haz de electrones cruza la zona del campo.',
      mision: {
        texto: 'Haz que el haz llegue a la marca de arriba de la pantalla.',
        logrado: val => val.s === 1 && Math.abs(val.B - 0.6) < 1e-9,
        bien: 'Listo. La fuerza fue hacia arriba, y el campo no apunta hacia arriba: sale hacia ti.',
        pista: 'Primero elige el sentido del campo que tuerce el haz hacia arriba.',
      },
      voz: '¿El haz se va hacia donde apunta el campo?',
      leyenda: [
        { s: VVEC, t: 'velocidad de los electrones del haz' },
        { s: BV, t: 'campo magnético: cruces si entra, puntos si sale' },
        { s: FV, t: 'fuerza magnética sobre cada electrón' },
      ],
      controles: [
        { id: 'B', etiqueta: 'Tamaño del campo, B', color: 'c-i', min: 0.2, max: 1, paso: 0.2, inicio: 0.4, unidad: 'mT', decimales: 1 },
        { id: 's', etiqueta: 'Sentido del campo', opciones: [{ valor: -1, texto: 'Entra en la pantalla' }, { valor: 1, texto: 'Sale hacia ti' }], inicio: -1 },
      ],
      dibujo: val => teleFig(val.B, val.s === 1),
      lectura: val => [FF, ` = ${sci(fTV(val.B))} N, hacia ${hazTV(val.B, val.s === 1).sentido}: crece con `, BB],
      minimo: 3,
    },
    predice: {
      pregunta: 'Se giran las bobinas hasta que el campo apunta hacia la pantalla del televisor: la misma dirección en que avanzan los electrones. ¿Qué le pasa al haz en la zona del campo?',
      datos: ['El campo mide lo mismo que antes', 'Los electrones entran con la misma velocidad'],
      opciones: [
        { id: 'c', texto: 'Sigue derecho: no recibe fuerza magnética', correcta: true },
        { id: 'campo', texto: 'Cambia su rapidez: el campo lo empuja a lo largo', error: 'MG2',
          siFuera: 'Es cierto que ahora el campo y la velocidad están en la misma recta. Pero la fuerza magnética nunca va a lo largo del campo: va de costado, y aquí no queda nada que cruzar.' },
        { id: 'igual', texto: 'Se tuerce hacia arriba o hacia abajo, como antes', error: 'MG-HAY',
          siFuera: 'Es cierto que el campo sigue ahí y mide lo mismo. Pero no basta con que haya campo: la carga tiene que cruzarlo, y ahora avanza a lo largo de él.' },
        { id: 'costado', texto: 'Se tuerce hacia ti o hacia el fondo', error: 'MG-MANO',
          siFuera: 'Es cierto que la fuerza magnética va de costado a la velocidad y al campo. Pero aquí los dos van por la misma recta: no hay un costado que elegir, y la fuerza es cero.' },
      ],
      dibujo: teleParalelo(false),
      revelar: teleParalelo(true),
      coincide: 'Coincide: si la velocidad va a lo largo del campo, no hay fuerza magnética y el haz sigue derecho.',
    },
    mira: {
      pieza: 'fis-iman',
      datos: { pasos: [teleFig(0.6, true).datos, PALMA.datos, teleFig(0.6, true).datos, teleFig(0.6, true).datos, teleParalelo(true).datos] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Cuando el haz cruza el campo de costado, la fuerza no va hacia donde apunta el campo ni hacia adelante: es perpendicular a los dos. Por eso el haz se tuerce.' },
        { estado: { paso: 1 }, texto: 'Mano derecha abierta: el pulgar con la velocidad y los otros dedos con el campo. La palma empuja a una carga positiva. El electrón es negativo: su fuerza va al revés.' },
        { estado: { paso: 2 }, texto: 'El tamaño de la fuerza: la carga sin su signo, por la rapidez, por el campo y por el seno del ángulo θ entre la velocidad y el campo.', ecuacion: [FF, ' = |q| · ', VV, ' · ', BB, ' · sen θ'] },
        { estado: { paso: 3 }, texto: 'De costado, el ángulo es 90° y el seno vale 1: la fuerza es la mayor posible. Con 0,6 mT:', ecuacion: [FF, ' = 1,6 × ', pot(-19), ' · 2 × ', pot(7), ' · 6 × ', pot(-4), ' = 1,92 × ', pot(-15), ' N'] },
        { estado: { paso: 4 }, texto: 'A lo largo del campo, el ángulo es 0° y el seno vale 0: no hay fuerza y el haz sigue derecho. Tampoco hay fuerza sobre una carga quieta.', ecuacion: [FF, ' = |q| · ', VV, ' · ', BB, ' · sen 0° = 0'] },
      ],
    },
    regla: {
      texto: 'Un campo magnético empuja a una carga solo si se mueve y lo cruza. La fuerza es perpendicular a la velocidad y al campo. Mano derecha abierta: pulgar con la velocidad, dedos con el campo, y la palma empuja a una carga positiva; a una negativa, al revés. Si la velocidad va a lo largo del campo, no hay fuerza.',
      ecuacion: [FF, ' = |q| · ', VV, ' · ', BB, ' · sen θ'],
      condicion: 'θ es el ángulo entre la velocidad y el campo; la carga va en culombios, la rapidez en m/s y el campo en teslas.',
      voz: 'La fuerza magnética siempre va de costado.',
      dibujo: PALMA,
    },
    mundo: {
      hecho: 'El campo de la Tierra desvía los rayos cósmicos',
      parrafos: [
        'Del espacio llegan sin parar partículas con carga eléctrica, casi todas positivas: los rayos cósmicos. En 1933, el físico Arthur Compton reunió medidas tomadas en decenas de lugares del planeta. Encontró que cerca del ecuador magnético llegan menos rayos cósmicos que en latitudes altas.',
        ['La razón es la fuerza magnética. Cerca del ecuador, el campo de la Tierra es horizontal y las partículas que bajan lo cruzan de costado.',
          { linea: [FF, ' = |q| · ', VV, ' · ', BB, ' · sen θ'] },
          'Con un ángulo cercano a 90°, la fuerza es grande y aparta a muchas antes de que lleguen al suelo. Hacia los polos, en cambio, bajan casi a lo largo del campo.'],
      ],
      pregunta: {
        texto: 'Una partícula positiva baja en vertical hacia el ecuador. Allí el campo de la Tierra es horizontal y apunta al norte. ¿Hacia dónde la empuja la fuerza magnética?',
        opciones: [
          // En un mapa con el norte arriba: el este es la derecha y «bajar» es entrar en la pantalla.
          { id: 'c', texto: `Hacia el ${({ derecha: 'este', izquierda: 'oeste', arriba: 'norte', abajo: 'sur' })[sentidoF(1, 'entra', 'arriba')]}`, correcta: true },
          { id: 'campo', texto: 'Hacia el norte, siguiendo el campo', error: 'MG2',
            siFuera: 'Es cierto que el campo apunta al norte. Pero la fuerza magnética nunca sigue al campo: es perpendicular a él y a la velocidad.' },
          { id: 'mano', texto: `Hacia el ${({ derecha: 'oeste', izquierda: 'este' })[sentidoF(1, 'entra', 'arriba')]}`, error: 'MG-MANO',
            siFuera: 'Es cierto que la fuerza es perpendicular al campo y a la velocidad. Pero ese es el sentido para una carga negativa, o el de la mano izquierda: con la derecha sale al otro lado.' },
        ],
        porque: 'Pulgar hacia abajo, con la velocidad; dedos hacia el norte, con el campo. La palma queda mirando al este: hacia allí va la fuerza sobre una carga positiva.',
      },
      fuente: 'A. H. Compton, «A Geographic Study of Cosmic Rays», Physical Review 43, 387 (1933).',
    },
    resuelve: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm + 900), q = casoCarga(sm % 3, r, true), mN = v => `${f(v, 2)} mN`;
        if (q.tipo === 0) {
          return {
            enunciado: [`Una partícula con carga de −${f(q.q)} μC se mueve a ${sci(q.v)} m/s y forma ${q.th}° con un campo de ${f(q.B)} T. ¿Cuánto mide la fuerza magnética?`],
            datos: [D.fuerzaQ, D.theta, D.uC, q.th === 30 ? D.sen30 : D.tri37, D.mN],
            pasos: [
              { tipo: 'pide', texto: ['Piden el tamaño de la fuerza magnética, ', FF, '.'] },
              { tipo: 'datos', texto: `La carga, sin su signo, es ${f(q.q)} × 10⁻⁶ C; la rapidez, ${sci(q.v)} m/s; el campo, ${f(q.B)} T; el ángulo entre la velocidad y el campo, ${q.th}°.` },
              { tipo: 'regla', texto: 'La fuerza es la carga sin signo, por la rapidez, por el campo y por el seno del ángulo entre la velocidad y el campo.', ecuacion: [FF, ' = |q| · ', VV, ' · ', BB, ' · sen θ'] },
              { tipo: 'cuentas', texto: `El seno de ${q.th}° es ${f(q.sen)}:`, ecuacion: [FF, ` = ${f(q.q)} × `, pot(-6), ` · ${sci(q.v)} · ${f(q.B)} · ${f(q.sen)} = `, pF(`${f(q.bien / 1000, 4)} N`)] },
              { tipo: 'sentido', texto: `Son ${mN(q.bien)}. El signo de la carga no cambia el tamaño de la fuerza: solo le da vuelta a su sentido.` },
            ],
            respuesta: [FF, ' = ', pF(mN(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`${QUIEN(q.signo)} se mueve ${HACIA[q.v]} en un campo magnético que ${campoDice(q.B)}. ¿Hacia dónde va la fuerza magnética?`],
            datos: [D.palma, D.negativa],
            dibujo: cargaFig(q.signo, q.v, q.B),
            pasos: [
              { tipo: 'pide', texto: 'Piden el sentido de la fuerza magnética.' },
              { tipo: 'datos', texto: `La velocidad va ${HACIA[q.v]} y el campo ${campoDice(q.B)}. La carga es ${q.signo > 0 ? 'positiva' : 'negativa'}.` },
              { tipo: 'regla', texto: 'Mano derecha abierta: el pulgar con la velocidad, los demás dedos con el campo. La palma empuja a una carga positiva; a una negativa, al revés.' },
              { tipo: 'aplica', texto: `Con el pulgar ${HACIA[q.v]} y los dedos ${HACIA[q.B]}, la palma mira ${HACIA[q.positiva]}. ${q.signo > 0 ? 'El protón es positivo: hacia allí va la fuerza.' : 'El electrón es negativo: la fuerza va al revés.'}`, dibujo: cargaFig(q.signo, q.v, q.B, { F: true }) },
              { tipo: 'sentido', texto: 'La fuerza quedó de costado a la velocidad y al campo, como tiene que ser.' },
            ],
            respuesta: [FV, ' va ', pF(HACIA[q.bien])],
          };
        }
        return {
          enunciado: [`Un protón se mueve en un campo de ${f(q.B)} T. Su velocidad tiene una parte de ${sci(q.vpar)} m/s a lo largo del campo y otra de ${sci(q.vperp)} m/s perpendicular a él. ¿Cuánto mide la fuerza magnética?`],
          datos: [D.fuerzaQ, D.e, ['La parte de la velocidad perpendicular al campo es ', VV, ' · sen θ']],
          pasos: [
            { tipo: 'pide', texto: ['Piden el tamaño de la fuerza magnética, ', FF, '.'] },
            { tipo: 'datos', texto: `La carga del protón, 1,6 × 10⁻¹⁹ C; el campo, ${f(q.B)} T; y la velocidad en dos partes: ${sci(q.vpar)} m/s a lo largo del campo y ${sci(q.vperp)} m/s perpendicular.` },
            { tipo: 'regla', texto: 'La rapidez por el seno del ángulo es justo la parte de la velocidad perpendicular al campo. La parte a lo largo no recibe fuerza.', ecuacion: [FF, ' = |q| · ', VV, ' · sen θ · ', BB] },
            { tipo: 'cuentas', texto: 'Se usa solo la parte perpendicular:', ecuacion: [FF, ' = 1,6 × ', pot(-19), ` · ${sci(q.vperp)} · ${f(q.B)} = `, pF(`${sci(q.bien)} N`)] },
            { tipo: 'sentido', texto: `Menos que con la rapidez total, ${sci(q.total)} m/s: una parte del movimiento va a lo largo del campo y no cuenta.` },
          ],
          respuesta: [FF, ' = ', pF(`${sci(q.bien)} N`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm), q = casoCarga((sm + 1) % 3, r, false), mN = v => `${f(v, 2)} mN`;
        if (q.tipo === 0) {
          return {
            pregunta: [`Una partícula con carga de −${f(q.q)} μC se mueve a ${sci(q.v)} m/s y forma ${q.th}° con un campo de ${f(q.B)} T. ¿Cuánto mide la fuerza magnética?`],
            datos: [D.fuerzaQ, D.theta, D.uC, q.th === 30 ? 'sen 30° = 1/2; cos 30° ≈ 0,87' : D.tri37, D.mN],
            opciones: opciones(q.bien, [
              { id: 'sin-seno', valor: q.err[0], error: 'MG-SENO', siFuera: t => `Multiplicar la carga, la rapidez y el campo está bien, pero falta el seno de ${q.th}°: la velocidad no cruza el campo de costado. Sin el seno sale ${t}.` },
              { id: 'coseno', valor: q.err[1], error: 'MG3', siFuera: t => `Usar el ángulo está bien, pero va su seno, no su coseno: cuenta la parte de la velocidad que cruza el campo. Con el coseno sale ${t}.` },
              { id: 'signo', valor: q.err[2], error: 'MG-SIGNO', siFuera: t => `La cuenta está bien hecha, pero piden el tamaño de la fuerza, que no lleva signo: va la carga sin su signo. Con el signo sale ${t}.` },
            ], mN),
            solucion: { texto: `Con la carga sin signo y sen ${q.th}° = ${f(q.sen)}:`, ecuacion: [FF, ` = ${f(q.q)} × `, pot(-6), ` · ${sci(q.v)} · ${f(q.B)} · ${f(q.sen)} = `, pF(`${f(q.bien / 1000, 4)} N`), ' = ', pF(mN(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`${QUIEN(q.signo)} se mueve ${HACIA[q.v]} en un campo magnético que ${campoDice(q.B)}. ¿Hacia dónde va la fuerza magnética?`],
            datos: [D.palma, D.negativa],
            dibujo: cargaFig(q.signo, q.v, q.B),
            opciones: opciones(Hacia(q.bien), [
              { id: 'opuesto', texto: Hacia(OPUESTO[q.bien]), error: q.signo < 0 ? 'MG-SIGNO' : 'MG-MANO',
                siFuera: q.signo < 0 ? 'La palma está bien puesta: ese es el sentido para una carga positiva. Pero el electrón es negativo y su fuerza va al revés.' : 'Es cierto que la fuerza va en esa recta. Pero ese es el sentido para una carga negativa, o el de la mano izquierda: con la derecha, la palma mira al otro lado.' },
              { id: 'campo', texto: Hacia(q.B), error: 'MG2', siFuera: 'Es cierto que hacia allí apunta el campo. Pero la fuerza magnética nunca va a lo largo del campo: es perpendicular a él y a la velocidad.' },
              { id: 'velocidad', texto: Hacia(q.v), error: 'MG-V', siFuera: 'Es cierto que hacia allí se mueve la carga. Pero la fuerza magnética no empuja hacia adelante: es perpendicular a la velocidad y al campo.' },
            ]),
            solucion: { texto: `Pulgar ${HACIA[q.v]}, dedos ${HACIA[q.B]}: la palma mira ${HACIA[q.positiva]}. ${q.signo > 0 ? 'La carga es positiva: ese es el sentido.' : 'La carga es negativa: va al revés.'}`, ecuacion: [FV, ' va ', pF(HACIA[q.bien])] },
          };
        }
        const nw = v => `${sci(v)} N`;
        return {
          pregunta: [`Un protón se mueve en un campo de ${f(q.B)} T. Su velocidad tiene una parte de ${sci(q.vpar)} m/s a lo largo del campo y otra de ${sci(q.vperp)} m/s perpendicular a él. ¿Cuánto mide la fuerza magnética?`],
          datos: [D.fuerzaQ, D.e, ['La parte de la velocidad perpendicular al campo es ', VV, ' · sen θ']],
          opciones: opciones(nw(q.bien), [
            { id: 'total', texto: nw(q.err[0]), valor: q.err[0], error: 'MG-TOTALV', siFuera: t => `Usar la carga y el campo está bien, pero la rapidez total, ${sci(q.total)} m/s, incluye la parte que va a lo largo del campo, que no recibe fuerza. Con ella sale ${t}.` },
            { id: 'paralela', texto: nw(q.err[1]), valor: q.err[1], error: 'MG2', siFuera: t => `Separar la velocidad en dos partes está bien, pero la que recibe fuerza es la perpendicular al campo, no la que va a lo largo. Con esa sale ${t}.` },
            { id: 'suma', texto: nw(q.err[2]), valor: q.err[2], error: 'MG-SUMA', siFuera: t => `Mirar las dos partes está bien, pero no se suman: solo cuenta la perpendicular al campo. Sumadas sale ${t}.` },
          ]),
          solucion: { texto: 'Solo cuenta la parte perpendicular al campo:', ecuacion: [FF, ' = 1,6 × ', pot(-19), ` · ${sci(q.vperp)} · ${f(q.B)} = `, pF(nw(q.bien))] },
        };
      },
    },
  };
