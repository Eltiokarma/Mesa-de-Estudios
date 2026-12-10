
  // =====================================================================================================================
  // Idea 6: fuerza sobre un cable. Un alambre de 20 cm colgado de dos hilos de cobre que le llevan la corriente de una
  // pila, dentro del campo de un imán (0,5 T, entra en la pantalla). Pesa 0,12 N. La fuerza y su sentido salen de
  // fuerzaConductorVector(); los dos cables, de cablesParalelos() y campoHilos(). En el juego hay un solo cable. Se
  // reserva: dos cables paralelos con corrientes opuestas (Predice; MG4 y MG5 documentados, Singh 2008; MG2).
  // =====================================================================================================================
  const V6 = { x0: -10, x1: 10, y0: -6.2, y1: 7.8 };
  const L_AL = 0.2, B_AL = 0.5, PESO_AL = 0.12;
  const fAlambre = (I, s) => M.fuerzaConductorVector(I, { x: s * L_AL, y: 0, z: 0 }, { x: 0, y: 0, z: -B_AL });
  function alambreFig(I, s, o = {}) {
    const F = fAlambre(I, s), arriba = F.sentido === 'arriba', ESC = 20;           // 20 cm de flecha por newton
    return FIG({ vista: V6, zonas: [{ x0: -4, x1: 4, y0: -3, y1: 4.2, sentido: 'entra', paso: 2 }],
      contornos: [{ puntos: [[-1.3, 7], [-4, 7], [-4, 1]], grosor: 1.5 }, { puntos: [[1.1, 7], [4, 7], [4, 1]], grosor: 1.5 }, { puntos: [[-4, 1], [4, 1]], grosor: 4.2 }],
      pilas: [{ x: 0, y: 7 }],
      flechas: [{ de: [s > 0 ? -3.7 : -2.3, 0.35], ang: s > 0 ? 0 : 180, largo: 1.4, grosor: 2.2 },
        ...(o.sinFuerzas ? [] : [{ de: [-1.8, 0.85], ang: 270, largo: ESC * PESO_AL, texto: 'peso' },
          { de: [1.2, arriba ? 1.15 : 0.85], ang: arriba ? 90 : 270, largo: ESC * F.modulo, color: 'h', texto: 'F⃗' }])],
      cotas: [{ de: [-4, -3.6], a: [4, -3.6], texto: 'L = 20 cm', lado: -1 }],
      textos: [{ x: -1.7, y: 2.1, t: `I = ${f(I, 1)} A`, peso: 600 }, { x: -9.6, y: -5.5, t: 'campo B⃗: entra', color: 'i', peso: 600, ancla: 'start' }, { x: 4.6, y: 4, t: 'hilo', ancla: 'start' }, { x: 2.6, y: 7, t: 'pila', ancla: 'start' }],
      alt: `Un alambre horizontal cuelga de dos hilos conectados a una pila, dentro de un campo que entra en la pantalla. La corriente de ${f(I, 1)} A va hacia la ${s > 0 ? 'derecha' : 'izquierda'}${o.sinFuerzas ? '' : ` y la fuerza magnética apunta hacia ${F.sentido}`}.` });
  }
  // Dos cables de punta a 5 cm (aquí la vista sí está a escala). Campos y fuerzas, con el motor.
  function paralelosFig(sale2, o = {}) {
    const d = o.d || 5, x1 = -d / 2, x2 = d / 2, I1 = o.I1 || 10, I2 = o.I2 || 10;
    const B1en2 = M.campoHilos([{ I: 1, x: x1 / 100, y: 0 }], { x: x2 / 100, y: 0 }), B2en1 = M.campoHilos([{ I: sale2 ? 1 : -1, x: x2 / 100, y: 0 }], { x: x1 / 100, y: 0 });
    const F2 = M.fuerzaConductorVector(1, { x: 0, y: 0, z: sale2 ? 1 : -1 }, { x: B1en2.x, y: B1en2.y, z: 0 }).sentido;
    const F1 = M.fuerzaConductorVector(1, { x: 0, y: 0, z: 1 }, { x: B2en1.x, y: B2en1.y, z: 0 }).sentido;
    const fl = [];
    if (o.campo) fl.push({ de: [x2, B1en2.y > 0 ? 0.7 : -0.7], ang: B1en2.angulo, largo: 1.8, color: 'i', texto: 'B⃗ del cable 1', dx: 8, dy: B1en2.y > 0 ? 6 : 2, ancla: 'start' });
    if (o.f2) fl.push({ de: [x2 + (F2 === 'derecha' ? 0.7 : -0.7), 0], ang: ANG[F2], largo: 1.8, color: 'h', texto: 'F⃗', dy: 18, dx: F2 === 'derecha' ? -10 : 10, ancla: 'middle' });
    if (o.f1) fl.push({ de: [x1 + (F1 === 'derecha' ? 0.7 : -0.7), 0], ang: ANG[F1], largo: 1.8, color: 'h', texto: 'F⃗', dy: 18, dx: F1 === 'derecha' ? -10 : 10, ancla: 'middle' });
    return FIG({ vista: V2, cables: [{ x: x1, y: 0, sale: true }, { x: x2, y: 0, sale: sale2 }],
      circulos: o.campo ? [{ c: [x1, 0], r: d, color: 'i', punteada: true, grosor: 1.2, puntas: [{ ang: 180, giro: 1 }] }] : [],
      flechas: fl,
      cotas: o.sinCota ? [] : [{ de: [x1, -2.1], a: [x2, -2.1], texto: `d = ${f(d)} cm`, lado: -1 }],
      textos: [VISTA_ARRIBA, { x: x1, y: 1.5, t: o.t1 || 'cable 1', peso: 600 }, { x: x2, y: o.campo ? -1.3 : 1.5, t: o.t2 || 'cable 2', peso: 600 }, ...(o.pregunta ? [{ x: 0, y: 3.4, t: '¿qué hacen?' }] : [])],
      alt: o.alt || `Vista desde arriba: dos cables de punta a ${f(d)} cm; en uno la corriente sale y en el otro ${sale2 ? 'también sale' : 'entra'}${o.f1 || o.f2 ? `; las fuerzas los ${F2 === 'derecha' ? 'separan' : 'acercan'}` : ''}.` });
  }
  const PAR_PREDICE = M.cablesParalelos(10, -10, 0.05);

  // Ejemplos de la idea 6. Cuentas rehechas aparte en magnetismo.test.js: 4·0,5·0,3; sen 0°; 10·0,2·0,5·0,8;
  // 0,03·10/(3·0,5); 2e-7·20·20/0,04; 0,9/(0,6·0,5); 8·3/6; (12/4)·0,5·0,2; 0,05·10/(5·1); 2e-7·100/0,1 + 2e-7·100/0,2;
  // 5·2·0,4·0,6; 2e-7·5·20/0,02. Los sentidos, con fuerzaConductorVector y cablesParalelos. Letras de nivel 3: C, A, E, B, D.
  const EJEMPLOS_ALAMBRE = [
    { nivel: 1, titulo: 'Fuerza sobre un cable',
      enunciado: ['Un tramo de cable de 0,5 m lleva 4 A y cruza a 90° un campo de 0,3 T. ¿Cuánto mide la fuerza magnética sobre el tramo?'],
      datos: [D.fuerzaL, D.thetaL, 'sen 90° = 1'],
      solucion: [{ texto: 'Se multiplican la corriente, el largo y el campo; a 90° el seno vale 1.', ecuacion: [FF, ' = 4 · 0,5 · 0,3 · 1 = ', pF('0,6 N')] }],
      respuesta: [FF, ' = ', pF('0,6 N')] },
    { nivel: 1, titulo: 'Un cable a lo largo del campo',
      enunciado: ['Un cable de 2 m lleva 10 A y está tendido a lo largo de un campo de 0,4 T, en su misma dirección. ¿Qué fuerza magnética recibe?'],
      datos: [D.fuerzaL, D.thetaL, 'sen 0° = 0'],
      solucion: [{ texto: 'El cable no cruza el campo: el ángulo es 0° y su seno vale 0.', ecuacion: [FF, ' = 10 · 2 · 0,4 · 0 = ', pF('0')] }],
      respuesta: [FF, ' = ', pF('0'), ': ninguna'] },
    { nivel: 1, titulo: 'Hacia dónde lo empuja',
      figura: alambreFig(1, 1, { sinFuerzas: true }),
      enunciado: ['La corriente de un alambre va hacia la derecha, dentro de un campo que entra en la pantalla. ¿Hacia dónde va la fuerza magnética sobre el alambre?'],
      datos: [D.palmaL],
      solucion: [{ texto: 'Pulgar hacia la derecha, con la corriente; dedos hacia adentro de la pantalla, con el campo. La palma queda mirando hacia arriba.' }],
      respuesta: [FV, ' va ', pF(HACIA[fAlambre(1, 1).sentido])] },
    { nivel: 1, titulo: 'Se invierte la corriente',
      figura: alambreFig(1, -1, { sinFuerzas: true }),
      enunciado: ['En el mismo campo, que entra en la pantalla, la corriente del alambre ahora va hacia la izquierda. ¿Hacia dónde va la fuerza magnética?'],
      datos: [D.palmaL],
      solucion: [{ texto: 'Con el pulgar hacia la izquierda y los dedos hacia adentro, la palma mira hacia abajo. Al invertir la corriente, la fuerza se invierte.' }],
      respuesta: [FV, ' va ', pF(HACIA[fAlambre(1, -1).sentido])] },
    { nivel: 1, titulo: 'Atraerse o repelerse',
      figura: paralelosFig(true, { sinCota: true, pregunta: true }),
      enunciado: ['Dos cables rectos y paralelos llevan corriente en el mismo sentido. ¿Se atraen o se repelen?'],
      datos: [D.sentidos],
      solucion: [{ texto: 'Cada cable está dentro del campo del otro. Con las corrientes en el mismo sentido, la fuerza sobre cada uno apunta hacia el otro.' }],
      respuesta: [`Es una ${M.cablesParalelos(10, 10, 0.05).tipo === 'atraccion' ? 'atracción: se acercan' : 'repulsión'}`] },
    { nivel: 2, titulo: 'Con un ángulo de 53°',
      enunciado: ['Un tramo de cable de 0,2 m lleva 10 A y forma 53° con un campo de 0,5 T. ¿Cuánto mide la fuerza magnética?'],
      datos: [D.fuerzaL, D.thetaL, D.tri37],
      solucion: [
        { texto: 'El cable no cruza el campo a 90°: solo cuenta la parte del tramo perpendicular al campo, y eso lo pone el seno.' },
        { texto: 'Se reemplaza:', ecuacion: [FF, ' = 10 · 0,2 · 0,5 · 0,8 = ', pF('0,8 N')] },
      ],
      respuesta: [FF, ' = ', pF('0,8 N')] },
    { nivel: 2, titulo: 'El campo que sostiene al alambre',
      enunciado: ['Un alambre horizontal de 0,5 m y 30 g lleva 3 A y cruza a 90° un campo horizontal. La fuerza magnética apunta hacia arriba y sostiene justo su peso. ¿Cuánto mide el campo?'],
      datos: [D.fuerzaL, D.peso, D.g],
      solucion: [
        { texto: 'El peso: 0,03 kg por 10 m/s² son 0,3 N. La fuerza magnética mide lo mismo.', ecuacion: ['I · L · ', BB, ' = m · g'] },
        { texto: 'Se despeja el campo:', ecuacion: [BB, ' = ', frac('0,3', '3 · 0,5'), ' = ', pB('0,2 T')] },
      ],
      respuesta: [BB, ' = ', pB('0,2 T')] },
    { nivel: 2, titulo: 'La fuerza entre dos cables',
      enunciado: ['Dos cables rectos, largos y paralelos están separados 4 cm y llevan 20 A cada uno. ¿Qué fuerza recibe cada metro de cable?'],
      datos: [D.paralelos, D.mu, D.cm, D.mN],
      solucion: [
        { texto: 'La separación va en metros: 0,04 m.', ecuacion: [frac(FF, 'L'), ' = ', frac(['4π × ', pot(-7), ' · 20 · 20'], '2π · 0,04'), ' = 2 × ', pot(-3), ' N/m'] },
        { texto: 'Son 2 mN por cada metro, la misma sobre los dos cables.' },
      ],
      respuesta: [frac(FF, 'L'), ' = ', pF('2 mN por metro')] },
    { nivel: 2, titulo: 'La corriente desde la fuerza',
      enunciado: ['Un tramo de cable de 0,6 m cruza a 90° un campo de 0,5 T y recibe una fuerza de 0,9 N. ¿Qué corriente lleva?'],
      datos: [D.fuerzaL, 'sen 90° = 1'],
      solucion: [
        { texto: 'Se despeja la corriente:', ecuacion: ['I = ', frac(FF, ['L · ', BB])] },
        { texto: 'Se reemplaza:', ecuacion: ['I = ', frac('0,9', '0,6 · 0,5'), ' = ', neg('3 A')] },
      ],
      respuesta: ['I = ', neg('3 A')] },
    { nivel: 2, titulo: 'Al doble de separación',
      enunciado: ['Dos cables paralelos, a 3 cm uno del otro, se atraen con 8 mN. Si se separan hasta 6 cm sin cambiar sus corrientes, ¿con qué fuerza se atraen?'],
      datos: [D.paralelos],
      solucion: [
        { texto: 'La separación está abajo en la fórmula: si se duplica, la fuerza baja a la mitad.' },
        { texto: 'Se reemplaza:', ecuacion: [FF, ' = 8 · ', frac('3', '6'), ' = ', pF('4 mN')] },
      ],
      respuesta: [FF, ' = ', pF('4 mN')] },
    { nivel: 3, titulo: 'La barra sobre los rieles',
      enunciado: ['Una barra de 0,5 m cierra un circuito con una batería de 12 V; la resistencia total es de 4 Ω. La barra cruza a 90° un campo de 0,2 T. ¿Qué fuerza hay que hacerle para que no se mueva?'],
      alternativas: ['1,2 N', '0,4 N', '0,3 N', '4,8 N', 'unos 0,033 N'],
      datos: [D.fuerzaL, D.ohm],
      solucion: [
        { texto: 'Primero, la corriente: 12 V entre 4 Ω son 3 A. La fuerza que la sujeta es igual a la magnética.', ecuacion: [FF, ' = 3 · 0,5 · 0,2 = ', pF('0,3 N')] },
        { texto: '1,2 N usa los 12 V como si fueran la corriente; 0,4 N usa los 4 Ω; 4,8 N multiplica 12 por 4; unos 0,033 N divide 4 entre 12.' },
      ],
      respuesta: [neg('C'), ', ', pF('0,3 N')] },
    { nivel: 3, titulo: 'El campo mínimo que lo levanta',
      enunciado: ['Un alambre horizontal de 1 m y 50 g lleva 5 A. ¿Cuál es el campo magnético más pequeño que puede sostenerlo en el aire?'],
      alternativas: ['0,1 T', '0,01 T', '10 T', '100 T', '0,5 T'],
      datos: [D.fuerzaL, D.thetaL, D.peso, D.g],
      solucion: [
        { texto: 'Con el menor campo, la fuerza debe ser la mayor posible: el alambre cruza el campo a 90°. Esa fuerza iguala al peso, 0,5 N.', ecuacion: [BB, ' = ', frac('m · g', 'I · L'), ' = ', frac('0,05 · 10', '5 · 1'), ' = ', pB('0,1 T')] },
        { texto: '0,01 T olvida la gravedad; 10 T invierte la división; 100 T deja la masa en gramos; 0,5 T olvida la corriente.' },
      ],
      respuesta: [neg('A'), ', ', pB('0,1 T')] },
    { nivel: 3, titulo: 'Tres cables en fila',
      enunciado: ['Tres cables rectos, largos y paralelos están en fila, a 10 cm uno del siguiente. Cada uno lleva 10 A, los tres en el mismo sentido. ¿Qué fuerza recibe cada metro de uno de los cables de los extremos?'],
      alternativas: ['1 × 10⁻⁴ N/m', '2 × 10⁻⁴ N/m', '0 N/m', '4 × 10⁻⁴ N/m', '3 × 10⁻⁴ N/m'],
      datos: [D.paralelos, D.mu, D.sentidos, D.cm],
      solucion: [
        { texto: 'El cable vecino, a 0,1 m, lo atrae con 2 × 10⁻⁴ N/m; el otro, a 0,2 m, con 1 × 10⁻⁴ N/m. Las dos fuerzas apuntan al mismo lado: se suman.', ecuacion: [frac(FF, 'L'), ' = 2 × ', pot(-4), ' + 1 × ', pot(-4), ' = ', pF('3 × 10⁻⁴ N/m')] },
        { texto: '1 × 10⁻⁴ N/m las resta; 2 × 10⁻⁴ N/m cuenta solo al vecino; 0 N/m es lo que recibe el cable del medio; 4 × 10⁻⁴ N/m pone los dos cables a 10 cm.' },
      ],
      respuesta: [neg('E'), ', ', pF('3 × 10⁻⁴ N/m')] },
    { nivel: 3, titulo: 'Un cable inclinado en el campo',
      enunciado: ['Un cable recto de 2 m lleva 5 A y forma 37° con un campo de 0,4 T. ¿Cuánto mide la fuerza magnética sobre él?'],
      alternativas: ['4 N', '2,4 N', '3,2 N', 'unos 6,67 N', '0 N'],
      datos: [D.fuerzaL, D.thetaL, D.tri37],
      solucion: [
        { texto: 'El ángulo entre el cable y el campo es 37°, y su seno vale 0,6:', ecuacion: [FF, ' = 5 · 2 · 0,4 · 0,6 = ', pF('2,4 N')] },
        { texto: '4 N olvida el seno; 3,2 N usa el coseno; unos 6,67 N divide entre el seno; 0 N supone que solo hay fuerza a 90°.' },
      ],
      respuesta: [neg('B'), ', ', pF('2,4 N')] },
    { nivel: 3, titulo: 'Dos cables con corrientes distintas',
      enunciado: ['Dos cables rectos, largos y paralelos están separados 2 cm. Uno lleva 5 A y el otro, 20 A. ¿Qué fuerza recibe cada metro del cable de 5 A, y cada metro del cable de 20 A?'],
      alternativas: ['1 mN/m y 4 mN/m', '4 mN/m y 1 mN/m', '0,5 mN/m cada uno', '1 mN/m cada uno', '0,25 mN/m cada uno'],
      datos: [D.paralelos, D.mu, D.cm, D.mN],
      solucion: [
        { texto: 'En la fórmula entran las dos corrientes, multiplicadas: la fuerza por metro es la misma sobre los dos cables.', ecuacion: [frac(FF, 'L'), ' = ', frac(['4π × ', pot(-7), ' · 5 · 20'], '2π · 0,02'), ' = ', pot(-3), ' N/m'] },
        { texto: '«1 y 4» y «4 y 1» suponen que un cable empuja más que el otro; 0,5 mN/m reparte la fuerza entre los dos; 0,25 mN/m suma las corrientes en vez de multiplicarlas.' },
      ],
      respuesta: [neg('D'), ', ', pF('1 mN/m'), ' cada uno'] },
  ];

  // Así se resuelve y Ahora tú: la fuerza sobre un tramo con un ángulo; la corriente que sostiene el peso de un alambre;
  // la fuerza entre dos cables paralelos, con su sentido. Con fuerzaConductor y cablesParalelos del motor.
  function casoAlambre(tipo, r, resuelto) {
    const nw = v => `${f(v, 3)} N`, amp = v => `${f(v, 2)} A`;
    if (tipo === 0) return elegir(() => {
      const I = r.de(resuelto ? [4, 10] : [2, 5, 6, 8]), L = r.de(resuelto ? [50, 20] : [25, 40, 60, 80]), B = r.de(resuelto ? [0.5] : [0.2, 0.4, 0.5]), th = r.de(resuelto ? [53, 30] : [30, 37, 53]);
      const m = M.fuerzaConductor(I, L / 100, B, th), bien = m.F, err = [m.errores.sinSeno, m.errores.conCoseno, bien * 100];
      if ((I === 10 && L === 20 && th === 53) || (I === 5 && th === 37 && L === 200)) return null;      // los de los ejemplos 6 y 14
      return exacto(bien, 3) && lejos(bien, nw, ...err) && { tipo, I, L, B, th, sen: m.sen, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const mg = r.de(resuelto ? [20, 60] : [10, 40, 50, 80]), L = r.de(resuelto ? [50] : [20, 25, 40, 80]), B = r.de(resuelto ? [0.4, 0.8] : [0.2, 0.5, 1]);
      const peso = mg / 1000 * 10, bien = peso / M.fuerzaConductor(1, L / 100, B, 90).F, err = [bien / 10, bien * 1000, bien / 100];
      return exacto(bien, 2) && bien <= 20 && lejos(bien, amp, ...err) && { tipo, mg, L, B, peso, bien, err };
    });
    return elegir(() => {
      const I1 = r.de(resuelto ? [10, 20] : [5, 15, 25, 30, 40]), I2 = r.de(resuelto ? [10] : [10, 20, 30]), d = r.de(resuelto ? [2, 4] : [5, 10, 20, 25]), L = r.de(resuelto ? [1, 2] : [2, 3, 5]), mismo = r() < 0.5;
      const m = M.cablesParalelos(I1, mismo ? I2 : -I2, d / 100, L), bien = m.F * 1000, mN = v => `${f(v, 2)} mN`;
      const err = [m.errores.unoSobreD2 * 1000, M.KM * (I1 + I2) / (d / 100) * L * 1000];
      if (I1 === I2 && (d === 5 || d === 4)) return null;                          // ni la Predice ni el ejemplo 8
      return exacto(bien, 2) && lejos(bien, mN, ...err) && { tipo, I1, I2, d, L, mismo, bien, err, atrae: m.tipo === 'atraccion' };
    });
  }
  const HACEN = a => (a ? 'se atraen' : 'se repelen');

  const fuerzaCable = {
    id: 'fuerza-cable',
    titulo: 'Fuerza sobre un cable',
    pregunta: '¿Qué fuerza recibe un cable con corriente dentro de un campo?',
    temas: ['Fuerza sobre un conductor', 'Fuerza entre cables paralelos'],
    pieza: 'fis-iman',
    aprendizaje: 'Un tramo de cable con corriente en un campo recibe F = I · L · B · sen θ; dos cables paralelos se atraen si sus corrientes van en el mismo sentido.',
    actividad: 'Cambiar la corriente de un alambre colgado dentro del campo de un imán hasta sostenerlo.',
    lee: {
      tarjetas: [
        { titulo: 'El alambre colgado', texto: ['Un alambre de cobre cuelga de dos hilos, también de cobre, conectados a una pila. La corriente baja por un hilo, cruza el alambre y sube por el otro. Dentro del alambre, la corriente son muchísimas cargas que avanzan.'], dibujo: alambreFig(1.2, 1, { sinFuerzas: true }) },
        { titulo: 'El campo del imán', texto: ['El alambre está entre los polos de un imán grande. Allí el campo es parejo y, visto desde aquí, entra en la pantalla: por eso se dibuja con cruces. El tramo de alambre que queda dentro del campo mide L.'] },
        { titulo: 'Qué mirar al jugar', texto: ['El alambre pesa 0,12 N. Cambia la corriente y su sentido, y mira la flecha de la fuerza magnética, ', FV, ', sobre el alambre. Compárala con la flecha del peso: las dos están dibujadas con la misma escala.'] },
      ],
    },
    ejemplos: EJEMPLOS_ALAMBRE,
    juega: {
      pieza: 'fis-iman',
      consigna: 'Un alambre cuelga de dos hilos dentro del campo de un imán. La pila le da corriente.',
      mision: {
        texto: 'Haz que la fuerza magnética sostenga justo el peso del alambre.',
        logrado: val => val.s === 1 && Math.abs(fAlambre(val.I, val.s).modulo - PESO_AL) < 1e-9,
        bien: 'Listo: 0,12 N hacia arriba contra 0,12 N de peso. Los hilos ya no cargan nada.',
        pista: 'Primero elige el sentido de la corriente que empuja hacia arriba.',
      },
      voz: '¿Hacia dónde empuja el campo al alambre?',
      leyenda: [
        { s: 'I', t: 'corriente del alambre, en amperios' },
        { s: 'L', t: 'largo del alambre dentro del campo' },
        { s: BV, t: 'campo del imán: entra en la pantalla' },
        { s: FV, t: 'fuerza magnética sobre el alambre' },
      ],
      controles: [
        { id: 'I', etiqueta: 'Corriente del alambre, I', min: 0.4, max: 1.6, paso: 0.4, inicio: 0.4, unidad: 'A', decimales: 1 },
        { id: 's', etiqueta: 'Sentido de la corriente', opciones: [{ valor: -1, texto: 'Hacia la izquierda' }, { valor: 1, texto: 'Hacia la derecha' }], inicio: -1 },
      ],
      dibujo: val => alambreFig(val.I, val.s),
      lectura: val => [FF, ` = ${f(fAlambre(val.I, val.s).modulo, 2)} N hacia ${fAlambre(val.I, val.s).sentido}; el peso, ${f(PESO_AL, 2)} N`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Dos cables rectos y largos cuelgan paralelos, uno junto al otro. Llevan corrientes iguales, en sentidos opuestos. ¿Qué hacen los cables?',
      datos: ['Cada cable lleva 10 A', 'Están separados 5 cm'],
      opciones: [
        { id: 'c', texto: 'Se alejan uno del otro', correcta: true },
        { id: 'opuestos', texto: 'Se acercan: lo opuesto se atrae', error: 'MG4',
          siFuera: 'Es cierto que dos cargas opuestas se atraen, y dos polos distintos también. Pero las corrientes no son cargas ni polos: hay que mirar el campo de un cable y la fuerza sobre el otro.' },
        { id: 'cancelan', texto: 'Nada: corrientes iguales y opuestas se cancelan', error: 'MG5',
          siFuera: 'Es cierto que las corrientes son iguales y opuestas. Pero cada cable está en un lugar distinto: el campo de uno no se anula donde está el otro, y lo empuja.' },
        { id: 'largo', texto: 'Se deslizan a lo largo, sin acercarse ni alejarse', error: 'MG2',
          siFuera: 'Es cierto que la corriente corre a lo largo de cada cable. Pero la fuerza magnética es perpendicular a la corriente: empuja al cable de costado, no a lo largo.' },
      ],
      dibujo: paralelosFig(false, { pregunta: true, t1: '10 A, sale', t2: '10 A, entra' }),
      revelar: paralelosFig(false, { f1: true, f2: true, t1: '10 A, sale', t2: '10 A, entra' }),
      coincide: 'Coincide: con corrientes opuestas, cada cable empuja al otro hacia afuera y se alejan.',
    },
    mira: {
      pieza: 'fis-iman',
      datos: { pasos: [
        paralelosFig(false, { campo: true }).datos,
        paralelosFig(false, { campo: true, f2: true }).datos,
        paralelosFig(false, { f1: true, f2: true }).datos,
        paralelosFig(false, { f1: true, f2: true }).datos,
        paralelosFig(true, { f1: true, f2: true }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El cable 1 crea un campo que le da vueltas. Con la mano derecha: donde está el cable 2, ese campo apunta hacia arriba de la pantalla.' },
        { estado: { paso: 1 }, texto: 'El cable 2 está dentro de ese campo. Palma derecha: pulgar hacia adentro, con su corriente; dedos hacia arriba, con el campo. La palma empuja hacia la derecha: lejos del cable 1.' },
        { estado: { paso: 2 }, texto: 'Al cambiar los papeles pasa lo mismo: el campo del cable 2 empuja al cable 1 hacia la izquierda. Las dos fuerzas miden igual y son contrarias.' },
        { estado: { paso: 3 }, texto: 'La fuerza sobre cada metro de cable crece con las dos corrientes y baja con la separación.', ecuacion: [frac(FF, 'L'), ' = ', frac(['4π × ', pot(-7), ' · 10 · 10'], '2π · 0,05'), ' = 4 × ', pot(-4), ' N/m'] },
        { estado: { paso: 4 }, texto: 'Si las dos corrientes van en el mismo sentido, la fuerza sobre cada cable apunta hacia el otro: se atraen.' },
      ],
    },
    regla: {
      texto: 'Un tramo recto de cable con corriente, dentro de un campo, recibe una fuerza perpendicular al cable y al campo: palma derecha, con el pulgar en la corriente. Es máxima si el cable cruza el campo a 90° y nula si va a lo largo de él. Dos cables paralelos se atraen si sus corrientes van en el mismo sentido y se repelen si van opuestas.',
      ecuacion: [FF, ' = I · L · ', BB, ' · sen θ', SEP, frac(FF, 'L'), ' = ', frac('μ₀ · I₁ · I₂', '2π · d')],
      condicion: 'θ es el ángulo entre el cable y el campo, y L, el largo del tramo dentro del campo; para los dos cables, d es su separación y son mucho más largos que d.',
      voz: 'Mismo sentido, se atraen. Sentidos opuestos, se repelen.',
      dibujo: alambreFig(1.2, 1),
    },
    mundo: {
      hecho: 'Un parlante es un cable dentro de un imán',
      parrafos: [
        'Dentro de un parlante hay una bobina de alambre fino pegada a un cono de cartón. La bobina está metida en la ranura de un imán, de modo que su alambre cruza el campo. Cuando llega la corriente de la música, el campo empuja a la bobina.',
        ['La fuerza sobre el alambre de la bobina sigue la regla del cable dentro de un campo.',
          { linea: [FF, ' = I · L · ', BB, ' · sen θ'] },
          'La corriente de la música cambia de sentido cientos de veces por segundo, y la fuerza cambia con ella. La bobina va y viene, mueve el cono, y el cono empuja el aire: eso es el sonido.'],
      ],
      pregunta: {
        texto: 'La bobina de un parlante tiene 5 m de alambre dentro de un campo de 0,8 T, que cruza a 90°. ¿Qué fuerza recibe cuando pasan 0,5 A?',
        opciones: [
          { id: 'c', texto: `${f(M.fuerzaConductor(0.5, 5, 0.8, 90).F)} N`, correcta: true },
          { id: 'sin-i', texto: `${f(5 * 0.8)} N`, error: 'MG-SINI',
            siFuera: 'Multiplicar el largo por el campo está bien, pero falta la corriente: sin corriente, el alambre no recibe ninguna fuerza.' },
          { id: 'divide', texto: `${f(0.5 * 0.8 / 5, 2)} N`, error: 'MG-DIV',
            siFuera: 'Usar la corriente y el campo está bien, pero el largo multiplica: cada tramo de alambre dentro del campo aporta su fuerza.' },
        ],
        porque: 'El alambre cruza el campo a 90°: el seno vale 1. La fuerza es la corriente por el largo y por el campo: con 0,5 A, 5 m y 0,8 T, son 2 N.',
      },
      fuente: 'Encyclopaedia Britannica, «electromagnetic speaker» (una bobina móvil en el campo de un imán permanente).',
    },
    resuelve: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm + 900), q = casoAlambre(sm % 3, r, true), nw = v => `${f(v, 3)} N`, amp = v => `${f(v, 2)} A`, mN = v => `${f(v, 2)} mN`;
        if (q.tipo === 0) {
          return {
            enunciado: [`Un tramo de cable de ${f(q.L)} cm lleva ${f(q.I)} A y forma ${q.th}° con un campo de ${f(q.B)} T. ¿Cuánto mide la fuerza magnética sobre el tramo?`],
            datos: [D.fuerzaL, D.thetaL, q.th === 30 ? D.sen30 : D.tri37, D.cm],
            pasos: [
              { tipo: 'pide', texto: ['Piden el tamaño de la fuerza magnética, ', FF, '.'] },
              { tipo: 'datos', texto: `${f(q.I)} A, un tramo de ${f(q.L)} cm, que son ${f(q.L / 100, 2)} m, un campo de ${f(q.B)} T y ${q.th}° entre el cable y el campo.` },
              { tipo: 'regla', texto: 'La fuerza es la corriente, por el largo del tramo, por el campo y por el seno del ángulo entre el cable y el campo.', ecuacion: [FF, ' = I · L · ', BB, ' · sen θ'] },
              { tipo: 'cuentas', texto: `El seno de ${q.th}° es ${f(q.sen)}:`, ecuacion: [FF, ` = ${f(q.I)} · ${f(q.L / 100, 2)} · ${f(q.B)} · ${f(q.sen)} = `, pF(nw(q.bien))] },
              { tipo: 'sentido', texto: `Menos que los ${nw(q.err[0])} que recibiría cruzando el campo a 90°: inclinado, el cable cruza menos campo.` },
            ],
            respuesta: [FF, ' = ', pF(nw(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un alambre horizontal de ${f(q.L)} cm y ${f(q.mg)} g cruza a 90° un campo horizontal de ${f(q.B)} T. ¿Qué corriente debe llevar para que la fuerza magnética sostenga justo su peso?`],
            datos: [D.fuerzaL, D.peso, D.g, D.cm],
            pasos: [
              { tipo: 'pide', texto: 'Piden la corriente I con la que la fuerza magnética iguala al peso.' },
              { tipo: 'datos', texto: `La masa, ${f(q.mg)} g, que son ${f(q.mg / 1000, 3)} kg; el largo, ${f(q.L / 100, 2)} m; el campo, ${f(q.B)} T, a 90° del alambre.` },
              { tipo: 'regla', texto: 'Para sostenerlo, la fuerza magnética apunta hacia arriba y mide lo mismo que el peso. A 90°, el seno vale 1.', ecuacion: ['I · L · ', BB, ' = m · g  →  I = ', frac('m · g', ['L · ', BB])] },
              { tipo: 'cuentas', texto: `El peso es ${f(q.mg / 1000, 3)} · 10 = ${f(q.peso, 2)} N. Se divide entre el largo por el campo:`, ecuacion: ['I = ', frac(f(q.peso, 2), `${f(q.L / 100, 2)} · ${f(q.B)}`), ' = ', neg(amp(q.bien))] },
              { tipo: 'sentido', texto: 'Con menos corriente, el alambre cuelga de sus hilos; con más, la fuerza magnética lo levanta.' },
            ],
            respuesta: ['I = ', neg(amp(q.bien))],
          };
        }
        return {
          enunciado: [`Dos cables rectos y paralelos, de ${f(q.L)} m de largo, están separados ${f(q.d)} cm. Llevan ${f(q.I1)} A y ${f(q.I2)} A en ${q.mismo ? 'el mismo sentido' : 'sentidos opuestos'}. ¿Qué fuerza recibe cada uno, y qué hacen?`],
          datos: [D.paralelos, D.mu, D.sentidos, D.cm, D.mN],
          dibujo: paralelosFig(q.mismo, { d: 5, sinCota: true, t1: `${f(q.I1)} A`, t2: `${f(q.I2)} A`, pregunta: true }),
          pasos: [
            { tipo: 'pide', texto: 'Piden el tamaño de la fuerza sobre cada cable, y si se atraen o se repelen.' },
            { tipo: 'datos', texto: `${f(q.I1)} A y ${f(q.I2)} A, en ${q.mismo ? 'el mismo sentido' : 'sentidos opuestos'}; ${f(q.d)} cm de separación, que son ${f(q.d / 100, 2)} m; ${f(q.L)} m de largo.` },
            { tipo: 'regla', texto: 'La fuerza por metro es μ₀ por las dos corrientes, entre 2π por la separación. Mismo sentido, se atraen; sentidos opuestos, se repelen.', ecuacion: [frac(FF, 'L'), ' = ', frac('μ₀ · I₁ · I₂', '2π · d')] },
            { tipo: 'cuentas', texto: `Se halla la fuerza por metro y se multiplica por los ${f(q.L)} m:`, ecuacion: [FF, ' = ', frac(['4π × ', pot(-7), ` · ${f(q.I1)} · ${f(q.I2)}`], `2π · ${f(q.d / 100, 2)}`), ` · ${f(q.L)} = `, pF(`${sci(q.bien / 1000)} N`)] },
            { tipo: 'sentido', texto: `Son ${mN(q.bien)}: milésimas de newton. Por eso dos cables de la casa no se mueven a simple vista.` },
          ],
          respuesta: [FF, ' = ', pF(mN(q.bien)), `; ${HACEN(q.atrae)}`],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm), q = casoAlambre((sm + 1) % 3, r, false), nw = v => `${f(v, 3)} N`, amp = v => `${f(v, 2)} A`, mN = v => `${f(v, 2)} mN`;
        if (q.tipo === 0) {
          return {
            pregunta: [`Un tramo de cable de ${f(q.L)} cm lleva ${f(q.I)} A y forma ${q.th}° con un campo de ${f(q.B)} T. ¿Cuánto mide la fuerza magnética sobre el tramo?`],
            datos: [D.fuerzaL, D.thetaL, q.th === 30 ? 'sen 30° = 1/2; cos 30° ≈ 0,87' : D.tri37, D.cm],
            opciones: opciones(q.bien, [
              { id: 'sin-seno', valor: q.err[0], error: 'MG-SENO', siFuera: t => `Multiplicar la corriente, el largo y el campo está bien, pero falta el seno de ${q.th}°: el cable no cruza el campo a 90°. Sin el seno sale ${t}.` },
              { id: 'coseno', valor: q.err[1], error: 'MG3', siFuera: t => `Usar el ángulo está bien, pero va su seno, no su coseno: cuenta la parte del cable que cruza el campo. Con el coseno sale ${t}.` },
              { id: 'cm', valor: q.err[2], error: 'MG-UNID', siFuera: t => `La fórmula está bien, pero el largo va en metros: ${f(q.L)} cm son ${f(q.L / 100, 2)} m. Con centímetros sale ${t}.` },
            ], nw),
            solucion: { texto: `Con ${f(q.L / 100, 2)} m y sen ${q.th}° = ${f(q.sen)}:`, ecuacion: [FF, ` = ${f(q.I)} · ${f(q.L / 100, 2)} · ${f(q.B)} · ${f(q.sen)} = `, pF(nw(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un alambre horizontal de ${f(q.L)} cm y ${f(q.mg)} g cruza a 90° un campo horizontal de ${f(q.B)} T. ¿Qué corriente debe llevar para que la fuerza magnética sostenga justo su peso?`],
            datos: [D.fuerzaL, D.peso, D.g, D.cm],
            opciones: opciones(q.bien, [
              { id: 'sin-g', valor: q.err[0], error: 'MG-SING', siFuera: t => `Igualar la fuerza magnética con lo que la sostiene está bien, pero el peso es la masa por la gravedad, 10 m/s². Sin la gravedad sale ${t}.` },
              { id: 'gramos', valor: q.err[1], error: 'MG-UNID', siFuera: t => `Igualar la fuerza magnética al peso está bien, pero la masa va en kilogramos: ${f(q.mg)} g son ${f(q.mg / 1000, 3)} kg. Con gramos sale ${t}.` },
              { id: 'cm', valor: q.err[2], error: 'MG-UNID', siFuera: t => `Igualar la fuerza magnética al peso está bien, pero el largo va en metros: ${f(q.L)} cm son ${f(q.L / 100, 2)} m. Con centímetros sale ${t}.` },
            ], amp),
            solucion: { texto: `El peso es ${f(q.peso, 2)} N, y la fuerza magnética lo iguala:`, ecuacion: ['I = ', frac(f(q.peso, 2), `${f(q.L / 100, 2)} · ${f(q.B)}`), ' = ', neg(amp(q.bien))] },
          };
        }
        return {
          pregunta: [`Dos cables rectos y paralelos, de ${f(q.L)} m de largo, están separados ${f(q.d)} cm. Llevan ${f(q.I1)} A y ${f(q.I2)} A en ${q.mismo ? 'el mismo sentido' : 'sentidos opuestos'}. ¿Qué fuerza recibe cada uno, y qué hacen?`],
          datos: [D.paralelos, D.mu, D.cm, D.mN],
          opciones: opciones(`${mN(q.bien)}; ${HACEN(q.atrae)}`, [
            { id: 'alreves', texto: `${mN(q.bien)}; ${HACEN(!q.atrae)}`, error: 'MG4', siFuera: q.atrae
              ? 'El tamaño de la fuerza está bien. Pero las corrientes van en el mismo sentido, y así los cables se atraen: cada uno empuja al otro hacia sí.'
              : 'El tamaño de la fuerza está bien. Pero las corrientes van en sentidos opuestos, y así los cables se repelen: con corrientes no vale «lo opuesto se atrae».' },
            { id: 'r2', texto: `${f(q.err[0], 2)} mN; ${HACEN(q.atrae)}`, valor: q.err[0], error: 'MG-R2', siFuera: t => `El sentido está bien, pero la fuerza se divide entre la separación, no entre su cuadrado. Con el cuadrado sale ${t.split(';')[0]}.` },
            { id: 'suma', texto: `${f(q.err[1], 2)} mN; ${HACEN(q.atrae)}`, valor: q.err[1], error: 'MG-SUMAI', siFuera: t => `El sentido está bien, pero las dos corrientes se multiplican, no se suman. Sumadas sale ${t.split(';')[0]}.` },
          ]),
          solucion: { texto: `Con ${f(q.d / 100, 2)} m de separación y ${f(q.L)} m de largo; ${q.mismo ? 'mismo sentido' : 'sentidos opuestos'}, ${HACEN(q.atrae)}:`, ecuacion: [FF, ' = ', frac(['4π × ', pot(-7), ` · ${f(q.I1)} · ${f(q.I2)}`], `2π · ${f(q.d / 100, 2)}`), ` · ${f(q.L)} = `, pF(`${sci(q.bien / 1000)} N`)] },
        };
      },
    },
  };

  // ---------- Laboratorio (juego libre, sin preguntas) ----------
  // La mano derecha en 3D (15 nov): F = q v × B la calcula el motor a través de nucleo/fisica3d.js. Aquí solo se cambia el
  // color de la flecha de la fuerza al carmín de la unidad (allá va en verde, que no puede ir junto al naranja de v).
  const mismoN = (a, b) => Math.abs(a - b) < 1e-9;
  const lz = val => { const r = F3.lorentz(val); return Object.assign({}, r, { datos: Object.assign({}, r.datos, { flechas: r.datos.flechas.map(fl => (fl.color === 'c-d' ? Object.assign({}, fl, { color: 'c-h' }) : fl)) }) }); };
  const mesaMano = {
    id: 'mano-derecha-3d', titulo: 'La mano derecha en 3D', pieza: 'fis-espacio-3d',
    consigna: 'El ángulo entre la velocidad y el campo se abre y se cierra solo: mira la fuerza. Gira la escena con el dedo.',
    controles: [
      { id: 'th', etiqueta: 'Ángulo entre v y B', min: 0, max: 180, paso: 15, inicio: 60, unidad: '°', decimales: 0, auto: { velocidad: 30, modo: 'rebota' } },
      { id: 'fi', etiqueta: 'Giro de v alrededor de B', min: 0, max: 315, paso: 45, inicio: 90, unidad: '°', decimales: 0 },
      { id: 'q', etiqueta: 'Carga', opciones: [{ valor: 1, texto: 'Positiva' }, { valor: -1, texto: 'Negativa' }] },
    ],
    dibujo: val => ({ datos: lz(val).datos, estado: {} }),
    lectura: val => [`θ = ${f(val.th, 0)}°: `, FF, ` = ${f(lz(val).modulo)} · |q| · `, VV, ' · ', BB],
    invitaciones: [
      { texto: 'Haz que la carga se mueva y no reciba ninguna fuerza.',
        logrado: val => mismoN(lz(val).modulo, 0),
        bien: 'La velocidad va a lo largo del campo: no lo cruza.',
        pista: 'Lleva el ángulo entre v y B a un extremo.' },
      { texto: 'Logra la fuerza más grande que permite la mesa.',
        logrado: val => mismoN(lz(val).modulo, 1),
        bien: 'A 90°, toda la velocidad cruza el campo: la fuerza es |q| · v · B entera.' },
      { texto: 'Logra que la fuerza valga justo la mitad de la mayor.',
        logrado: val => mismoN(lz(val).modulo, 0.5),
        bien: 'El seno de 30° es 1/2: solo la mitad de la velocidad cruza el campo.',
        pista: 'La línea punteada es la parte de v que cruza B. Hazla la mitad de v.' },
    ],
  };
  // Dos cables a tu medida: las corrientes, su sentido y la separación (cablesParalelos y campoHilos del motor).
  const fPar = val => M.cablesParalelos(val.i1, val.m === 1 ? val.i2 : -val.i2, val.d / 100);
  const mesaCables = {
    id: 'dos-cables', titulo: 'Dos cables a tu medida', pieza: 'fis-iman',
    consigna: 'Cambia las dos corrientes, su sentido y la separación de los cables, y mira la fuerza sobre cada uno.',
    controles: [
      { id: 'i1', etiqueta: 'Corriente del cable 1', min: 5, max: 25, paso: 5, inicio: 10, unidad: 'A', decimales: 0 },
      { id: 'i2', etiqueta: 'Corriente del cable 2', min: 5, max: 25, paso: 5, inicio: 10, unidad: 'A', decimales: 0 },
      { id: 'm', etiqueta: 'Sentido del cable 2', opciones: [{ valor: 1, texto: 'Igual al cable 1' }, { valor: 0, texto: 'Opuesto' }], inicio: 1 },
      { id: 'd', etiqueta: 'Separación', min: 2, max: 5, paso: 1, inicio: 5, unidad: 'cm', decimales: 0 },
    ],
    dibujo: val => paralelosFig(val.m === 1, { d: val.d, f1: true, f2: true, t1: `${f(val.i1)} A`, t2: `${f(val.i2)} A` }),
    lectura: val => [FF, ` = ${f(fPar(val).porLargo * 1000, 2)} mN por metro, sobre cada cable`],
    invitaciones: [
      { texto: 'Logra que los cables se repelan con 1 mN por cada metro.',
        logrado: val => val.m === 0 && mismoN(fPar(val).porLargo * 1000, 1),
        bien: 'Hay varias maneras: lo que cuenta es el producto de las corrientes entre la separación.' },
      { texto: 'Pon en un cable cinco veces la corriente del otro.',
        logrado: val => val.i1 === 5 * val.i2 || val.i2 === 5 * val.i1,
        bien: 'Las dos flechas miden lo mismo: la fuerza es igual sobre los dos cables.' },
      { texto: 'Busca la fuerza más grande que permite la mesa.',
        logrado: val => val.i1 === 25 && val.i2 === 25 && val.d === 2,
        bien: 'Mucha corriente en los dos y poca separación.' },
    ],
  };
  const IDEAS = [imanBrujula, oersted, espiraSolenoide, fuerzaCarga, orbitaIdea, fuerzaCable];
  const MESAS = [mesaMano, mesaCables];
  const MESA_IDEAS = { 'mano-derecha-3d': ['fuerza-carga'], 'dos-cables': ['fuerza-cable'] };

  // ---------- Glosario de la unidad (de 2 a 4 términos por idea; cada uno en la primera idea que lo usa) ----------
  // Ningún `simple` ni ejemplo dice lo que responde una Predice (los dos polos de cada pedazo, el campo que se invierte con
  // la corriente, el campo que se duplica al apretar las vueltas, la fuerza nula a lo largo del campo, el doble de radio con
  // el mismo período, los cables opuestos que se alejan).
  const GLOSARIO = [
    { termino: 'polo magnético', formas: ['polo magnético', 'polos magnéticos', 'polo norte', 'polo sur', 'polos'],
      def: 'Cada una de las dos zonas de un imán donde su efecto es más intenso. Se llaman norte y sur.',
      simple: 'Cada extremo de un imán, donde más atrae.',
      ejemplos: ['Los dos extremos de un imán de barra.', 'Las dos puntas de un imán de herradura.', 'La punta marcada de una brújula es su polo norte.'],
      ver: ['campo magnético'] },
    { termino: 'campo magnético', simbolo: 'B', medida: 'T', formas: ['campo magnético', 'campos magnéticos'],
      def: 'Lo que un imán o una corriente crea a su alrededor. En cada punto tiene un tamaño, en teslas, y una dirección.',
      simple: 'Lo que hay alrededor de un imán y orienta una brújula.',
      ejemplos: ['Pegado a un imán de refrigeradora: unos 5 mT.', 'El de la Tierra: decenas de microteslas.', 'Dentro de un resonador de hospital: 1,5 T.'],
      ver: ['polo magnético', 'línea de campo'] },
    { termino: 'brújula', formas: ['brújula', 'brújulas'],
      def: 'Aguja imantada que gira libre. Su punta marcada, el polo norte de la aguja, apunta como el campo magnético del lugar.',
      simple: 'Una aguja imantada que gira sola y señala el campo.',
      ejemplos: ['La brújula de un explorador.', 'La brújula del celular, que usa un sensor.', 'Una aguja imantada que flota sobre un corcho.'],
      ver: ['campo magnético'] },
    { termino: 'línea de campo', formas: ['línea de campo', 'líneas de campo', 'líneas del campo'],
      def: 'Línea que se dibuja para mostrar un campo: en cada punto, el campo va a lo largo de ella.',
      simple: 'El camino que marcaría una fila de brújulas chiquitas.',
      ejemplos: ['Las curvas que van de un extremo a otro de un imán de barra.', 'Los círculos alrededor de un cable con corriente.', 'El dibujo que forman las limaduras de hierro sobre un imán.'],
      ver: ['campo magnético'] },
    { termino: 'regla de la mano derecha', formas: ['regla de la mano derecha', 'mano derecha', 'pulgar derecho'],
      def: 'Manera de hallar el sentido del campo de un cable: el pulgar derecho con la corriente y los demás dedos, al cerrarse, giran como el campo.',
      simple: 'El pulgar marca la corriente; los otros dedos, el giro del campo.',
      ejemplos: ['Corriente hacia arriba: visto desde arriba, el campo gira en sentido antihorario.', 'Corriente hacia ti: el campo gira en sentido antihorario.', 'Corriente que se aleja de ti: el campo gira en sentido horario.'],
      ver: ['campo magnético'] },
    { termino: 'permeabilidad del vacío', simbolo: 'μ₀', medida: 'T·m/A', formas: ['permeabilidad del vacío', 'μ₀'],
      def: 'Constante que dice cuánto campo magnético crea una corriente en el vacío o en el aire: unos 4π × 10⁻⁷ T·m/A.',
      simple: 'El número fijo de las fórmulas del campo de una corriente.',
      ejemplos: ['μ₀ ≈ 4π × 10⁻⁷ T·m/A.', 'μ₀ entre 2π es 2 × 10⁻⁷ T·m/A.', 'Vale casi lo mismo en el aire que en el vacío.'],
      ver: ['campo magnético'] },
    { termino: 'microtesla', simbolo: 'μT', formas: ['microtesla', 'microteslas', 'μT'],
      def: 'La millonésima parte de un tesla. Sirve para campos débiles, como el de un cable o el de la Tierra.',
      simple: 'Una unidad chiquita de campo: un tesla partido en un millón.',
      ejemplos: ['1 T = 1 000 000 μT.', '1 mT = 1000 μT.', 'Un cable con 5 A, a 2 cm: 50 μT.'],
      ver: ['campo magnético'] },
    { termino: 'espira', formas: ['espira', 'espiras'],
      def: 'Alambre doblado en una sola vuelta cerrada, como un aro, por donde pasa corriente.',
      simple: 'Una sola vuelta de alambre, como un aro.',
      ejemplos: ['Un aro de alambre conectado a una pila.', 'Cada vuelta de un carrete de alambre.', 'Una vuelta de la bobina de un parlante.'],
      ver: ['solenoide'] },
    { termino: 'solenoide', formas: ['solenoide', 'solenoides', 'carrete'],
      def: 'Alambre enrollado en muchas vueltas seguidas, a lo largo de un tubo. Por dentro, su campo es casi parejo.',
      simple: 'Un alambre enrollado como un resorte largo.',
      ejemplos: ['Un carrete de alambre de cobre.', 'La bobina de un timbre eléctrico.', 'El imán de un resonador de hospital.'],
      ver: ['espira', 'vueltas por metro'] },
    { termino: 'vueltas por metro', simbolo: 'n', formas: ['vueltas por metro'],
      def: 'Número de vueltas de un solenoide dividido entre su largo en metros.',
      simple: 'Cuán juntas están las vueltas de un alambre enrollado.',
      ejemplos: ['300 vueltas en 15 cm: 2000 vueltas por metro.', '100 vueltas en 1 m: 100 vueltas por metro.', '50 vueltas en 5 cm: 1000 vueltas por metro.'],
      ver: ['solenoide'] },
    { termino: 'fuerza magnética', simbolo: 'F', medida: 'N', formas: ['fuerza magnética', 'fuerzas magnéticas'],
      def: 'Fuerza que un campo magnético hace sobre una carga que se mueve o sobre un cable con corriente. Es perpendicular al campo.',
      simple: 'El empujón de costado que un campo da a una carga en movimiento.',
      ejemplos: ['La que tuerce el haz de un televisor antiguo.', 'La que mueve la bobina de un parlante.', 'La que desvía los rayos cósmicos que llegan a la Tierra.'],
      ver: ['regla de la palma'] },
    { termino: 'haz de electrones', formas: ['haz de electrones', 'haz'],
      def: 'Muchísimos electrones que avanzan juntos, uno tras otro, por el mismo camino.',
      simple: 'Un chorro fino de electrones que van por el mismo camino.',
      ejemplos: ['El que pinta la imagen en un televisor de tubo.', 'El de una ampolla de vidrio de laboratorio.', 'El de un microscopio electrónico.'],
      ver: ['fuerza magnética'] },
    { termino: 'regla de la palma', formas: ['regla de la palma', 'palma derecha', 'la palma'],
      def: 'Manera de hallar el sentido de la fuerza magnética: mano derecha abierta, pulgar con la velocidad de una carga positiva (o con la corriente), dedos con el campo; la palma empuja.',
      simple: 'Pulgar: lo que se mueve. Dedos: el campo. Palma: la fuerza.',
      ejemplos: ['Pulgar a la derecha y dedos hacia adentro: la palma mira hacia arriba.', 'Para un electrón, la fuerza va al revés de la palma.', 'En un cable, el pulgar va con la corriente.'],
      ver: ['fuerza magnética', 'regla de la mano derecha'] },
    { termino: 'campo uniforme', formas: ['campo uniforme', 'campos uniformes', 'campo magnético uniforme'],
      def: 'Campo que mide lo mismo y apunta igual en todos los puntos de una región.',
      simple: 'Un campo parejo: igual en todos lados de una zona.',
      ejemplos: ['El de adentro de un solenoide largo.', 'El de entre los polos de un imán grande.', 'El de entre las dos bobinas de una ampolla de laboratorio.'],
      ver: ['campo magnético'] },
    { termino: 'radio de giro', simbolo: 'r', medida: 'm', formas: ['radio de giro', 'radio del giro', 'radios de giro'],
      def: 'Radio del círculo que describe una carga dentro de un campo magnético uniforme.',
      simple: 'Qué tan abierta es la curva que hace una carga en el campo.',
      ejemplos: ['Un ion que gira con 20 cm de radio en un campo de 0,2 T.', 'Un ion más pesado, con la misma rapidez: un radio mayor.', 'Con más campo, un radio menor.'],
      ver: ['campo uniforme', 'hélice'] },
    { termino: 'hélice', formas: ['hélice', 'hélices'],
      def: 'Camino de una carga que gira alrededor de las líneas de un campo mientras avanza a lo largo de ellas.',
      simple: 'Un camino que da vueltas y avanza, como un resorte.',
      ejemplos: ['El camino de un electrón que entra inclinado a un campo.', 'La forma de un resorte estirado.', 'El borde de la rosca de un tornillo.'],
      ver: ['radio de giro'] },
    { termino: 'tramo de cable', simbolo: 'L', medida: 'm', formas: ['tramo de cable', 'tramo de alambre', 'tramo recto de cable'],
      def: 'La parte de un cable que queda dentro del campo magnético: solo esa parte recibe la fuerza.',
      simple: 'El pedazo de cable que está metido en el campo.',
      ejemplos: ['Los 20 cm de un alambre que cuelga entre los polos de un imán.', 'El lado de una bobina que pasa frente al imán de un motor.', 'El alambre de la bobina de un parlante, dentro de la ranura del imán.'],
      ver: ['fuerza magnética'] },
    { termino: 'cables paralelos', formas: ['cables paralelos', 'cables rectos y paralelos'],
      def: 'Dos cables rectos que van uno al lado del otro, siempre a la misma distancia. Cada uno está dentro del campo que crea el otro.',
      simple: 'Dos cables que van lado a lado sin juntarse.',
      ejemplos: ['Los dos conductores del cable de una lámpara.', 'Los cables de una línea de alta tensión.', 'Dos rieles de cobre por los que pasa corriente.'],
      ver: ['fuerza magnética', 'tramo de cable'] },
  ];

  // Tabla de letras (propuesta §5): un solo significado en la unidad.
  const LETRAS = { B: 'campo magnético, en teslas', B_total: 'campo total en un punto', B_1: 'campo de la primera fuente', B_2: 'campo de la segunda fuente',
    'B_imán': 'campo del imán', B_Tierra: 'campo de la Tierra', I: 'corriente, en amperios', 'I₁': 'corriente del primer cable', 'I₂': 'corriente del segundo cable',
    I_1: 'corriente del primer cable', I_2: 'corriente del segundo cable', d: 'distancia al cable recto, o entre dos cables paralelos',
    R: 'radio de una espira (aquí no es resistencia)', r: 'radio del giro de una carga', N: 'número de vueltas', n: 'vueltas por metro', 'ℓ': 'largo del solenoide',
    L: 'largo del tramo de cable dentro del campo', q: 'carga, con su signo', v: 'rapidez', F: 'fuerza magnética', m: 'masa', g: 'gravedad, 10 m/s²',
    T: 'período del giro (junto a un número, T es tesla)', f: 'frecuencia del giro', 'θ': 'ángulo entre la velocidad (o el cable) y el campo', E: 'campo eléctrico, en N/C',
    'μ₀': 'permeabilidad del vacío, unos 4π × 10⁻⁷ T·m/A', x: 'distancia que se busca' };

  return {
    unidad: 'fisica.magnetismo',
    version: '0.2.0',
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/fis-iman.js', '/plantillas/magnetismo/motor.js', '/nucleo/fisica3d.js', '/nucleo/kit/piezas/fis-espacio-3d.js'],
    glosario: GLOSARIO,
    laboratorio: MESAS,
    laboratorioIdeas: MESA_IDEAS,
    historia: {
      texto: 'La brújula se usaba desde hacía siglos, pero nadie la relacionaba con la electricidad. En 1820, Hans Christian Ørsted notó que una corriente desviaba una aguja imantada cercana, y que la aguja no apuntaba hacia el alambre: se ponía de costado. La noticia corrió por Europa y, en pocas semanas, Ampère medía fuerzas entre cables con corriente.',
      pregunta: '¿Por qué la aguja no apunta hacia el cable?',
      fuente: { titulo: 'NASA — Oersted and the discovery of electromagnetism', url: 'https://pwg.gsfc.nasa.gov/earthmag/oersted.htm' },
    },
    ideas: IDEAS,
  };
});
