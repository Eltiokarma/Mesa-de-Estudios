
  // =====================================================================================================================
  // Idea 2: campo de un cable recto. Un cable que atraviesa un cartón (objeto de «Lee») y la misma mesa vista desde
  // arriba: el cable de punta, con la corriente saliendo, y una brújula a d centímetros. Aquí solo se cuenta el campo del
  // cable (decisión 5). B = campoHilo(I, d): 20 · I / d μT con d en cm. Se reserva: invertir la corriente (Predice;
  // MG-LUGAR, MG-PULGAR y MG-HIST, hipótesis).
  // =====================================================================================================================
  const V2 = { x0: -7.5, x1: 7.5, y0: -5.3, y1: 5.3 };
  const VO = { x0: -10, x1: 10, y0: -7, y1: 7 };
  const bCable = (I, d) => M.campoHilo(I, d / 100).B * 1e6;                       // μT, con d en cm
  const angCable = (sale, x, y) => M.campoHilos([{ I: sale ? 1 : -1, x: 0, y: 0 }], { x: x / 100, y: y / 100 }).angulo;
  const uT = v => `${f(v, 1)} μT`;
  const VISTA_ARRIBA = { x: -5.2, y: 4.7, t: 'vista desde arriba' };
  function cableFig(I, d, sale = true, o = {}) {
    return FIG({ vista: V2,
      cables: [{ x: 0, y: 0, sale }],
      circulos: o.circulo ? [{ c: [0, 0], r: d, color: 'i', punteada: true, grosor: 1.3, puntas: [{ ang: 135, giro: sale ? 1 : -1 }, { ang: 315, giro: sale ? 1 : -1 }] }] : [],
      brujulas: [{ x: d, y: 0, ang: angCable(sale, d, 0) }],
      cotas: [{ de: [0, -1.15], a: [d, -1.15], texto: `d = ${f(d)} cm`, lado: -1 }],
      textos: [VISTA_ARRIBA, { x: -0.75, y: 0, t: `I = ${f(I)} A, ${sale ? 'sale' : 'entra'}`, ancla: 'end', peso: 600 },
        { x: d, y: 1.3, t: o.sinB ? 'B = ?' : `B = ${f(bCable(I, d), 1)} μT`, color: o.sinB ? undefined : 'i', peso: 600 }],
      alt: `Vista desde arriba: un cable de punta con ${f(I)} A que ${sale ? 'salen hacia el lector' : 'entran en la pantalla'} y una brújula a ${f(d)} cm, a su derecha${o.circulo ? ', sobre un círculo de campo que rodea al cable' : ''}.` });
  }
  const CARTON = FIG({ vista: VO,
    contornos: [{ puntos: [[-7, -2], [4, -2], [8, 2], [-3, 2]], cerrar: true, relleno: 'tinta', op: 0.07, grosor: 1.6 },
      { puntos: [[0.5, -5.2], [0.5, 6.3]], grosor: 3.2 },
      { puntos: [[0.5, -5.2], [-4.9, -5.2]], grosor: 1.6 }, { puntos: [[0.5, 6.3], [-8.9, 6.3], [-8.9, -5.2], [-7.9, -5.2]], grosor: 1.6 }],
    brujulas: [{ x: 4.3, y: 0.2, ang: 115, r: 12 }], pilas: [{ x: -6.3, y: -5.2 }],
    flechas: [{ de: [1.7, 3], ang: 90, largo: 2.2, texto: 'I', dx: 8, dy: 12 }],
    textos: [{ x: -4, y: -1.2, t: 'cartón' }, { x: 2.3, y: 5.6, t: 'cable', ancla: 'start' }, { x: 5.6, y: -3, t: 'brújula' }, { x: -6.3, y: -3.9, t: 'pila' }],
    alt: 'Un cable vertical atraviesa un cartón horizontal y está conectado a una pila; sobre el cartón, junto al cable, hay una brújula.' });
  const PUNTA_Y_COLA = FIG({ vista: V2, cables: [{ x: -3.5, y: 1, sale: true, r: 13 }, { x: 3.5, y: 1, sale: false, r: 13 }],
    textos: [{ x: -3.5, y: -1.1, t: 'sale: viene hacia ti', peso: 600 }, { x: 3.5, y: -1.1, t: 'entra: se aleja de ti', peso: 600 }, { x: -3.5, y: -2.2, t: 'ves la punta de la flecha' }, { x: 3.5, y: -2.2, t: 'ves sus plumas en cruz' }],
    alt: 'Dos cables vistos de punta: uno con un punto en el centro, la corriente sale hacia el lector; otro con una cruz, la corriente entra.' });
  // Dos cables de punta en la misma recta y un punto P. Las posiciones del dibujo no están a escala.
  const dosCables = (o) => FIG({ vista: V2,
    cables: [{ x: o.x1, y: 0, sale: o.sale1 }, { x: o.x2, y: 0, sale: o.sale2 }],
    puntos: o.P === undefined ? [] : [{ x: o.P, y: 0, r: 3.5, hueco: true }],
    cotas: o.cotas || [],
    textos: [VISTA_ARRIBA, { x: o.x1, y: 1.3, t: o.t1, peso: 600 }, { x: o.x2, y: 1.3, t: o.t2, peso: 600 }, ...(o.P === undefined ? [] : [{ x: o.P, y: 1.1, t: 'P', peso: 700 }]),
      { x: 3.9, y: -4.7, t: 'el dibujo no está a escala' }],
    alt: o.alt });

  // Ejemplos de la idea 2. Cuentas rehechas aparte en magnetismo.test.js: 2e-7·5/0,02; 60·3/6; 15·3; 2e-7·I/0,05 = 4e-5;
  // 2e-7·12/3e-5; 2e-7·9/0,06 − 2e-7·3/0,06; 2·2e-7·5/0,05; 2e-7·5/2,5e-5; 12·2/(2 + 6); √(30² + 40²); 50 − 25;
  // 8e-6·0,1/2e-7; 24e-6·0,05/2e-7. Los sentidos, con campoHilos del motor. Letras de nivel 3: B, D, A, E, C.
  const EJEMPLOS_CABLE = [
    { nivel: 1, titulo: 'El campo de un cable',
      figura: cableFig(5, 2, true, { sinB: true }),
      enunciado: ['Un cable recto y largo lleva 5 A. ¿Cuánto mide su campo magnético a 2 cm de él?'],
      datos: [D.cable, D.mu, D.cm, D.uT],
      solucion: [{ texto: 'La distancia va en metros: 2 cm son 0,02 m.', ecuacion: [BB, ' = ', frac(['4π × ', pot(-7), ' · 5'], '2π · 0,02'), ' = ', pB('5 × 10⁻⁵ T')] },
        { texto: 'En microteslas, se multiplica por un millón.' }],
      respuesta: [BB, ' = ', pB('5 × 10⁻⁵ T'), ', que son ', pB('50 μT')] },
    { nivel: 1, titulo: 'Al doble de distancia',
      enunciado: ['A 3 cm de un cable recto y largo, su campo mide 60 μT. ¿Cuánto mide a 6 cm del mismo cable?'],
      datos: [D.cable],
      solucion: [{ texto: 'La corriente no cambia y la distancia se duplica: el campo baja a la mitad.', ecuacion: [BB, ' = 60 · ', frac('3', '6'), ' = ', pB('30 μT')] }],
      respuesta: [BB, ' = ', pB('30 μT')] },
    { nivel: 1, titulo: 'Hacia dónde apunta el campo',
      figura: FIG({ vista: V2, cables: [{ x: 0, y: 0, sale: true }], puntos: [{ x: 4, y: 0, r: 3.5, hueco: true }],
        textos: [VISTA_ARRIBA, { x: -0.75, y: 0, t: 'la corriente sale', ancla: 'end', peso: 600 }, { x: 4, y: 1.1, t: 'P', peso: 700 }],
        alt: 'Vista desde arriba: un cable de punta con la corriente saliendo hacia el lector y un punto P a su derecha.' }),
      enunciado: ['La corriente de un cable sale de la pantalla hacia ti. ¿Hacia dónde apunta su campo en el punto P, a la derecha del cable?'],
      datos: [D.rodear],
      solucion: [{ texto: 'Pulgar derecho hacia ti, con la corriente. Los dedos se cierran en sentido antihorario: a la derecha del cable pasan hacia arriba.' }],
      respuesta: ['Hacia arriba de la pantalla'] },
    { nivel: 1, titulo: 'Con el triple de corriente',
      enunciado: ['En un punto cercano a un cable recto, el campo mide 15 μT cuando pasan 2 A. ¿Cuánto mide en el mismo punto si pasan 6 A?'],
      datos: [D.cable],
      solucion: [{ texto: 'La distancia no cambia y la corriente se triplica: el campo también.', ecuacion: [BB, ' = 15 · ', frac('6', '2'), ' = ', pB('45 μT')] }],
      respuesta: [BB, ' = ', pB('45 μT')] },
    { nivel: 1, titulo: 'La corriente entra',
      figura: FIG({ vista: V2, cables: [{ x: 0, y: 0, sale: false }], puntos: [{ x: 0, y: 3.5, r: 3.5, hueco: true }],
        textos: [VISTA_ARRIBA, { x: -0.75, y: 0, t: 'la corriente entra', ancla: 'end', peso: 600 }, { x: 1, y: 3.5, t: 'P', peso: 700 }],
        alt: 'Vista desde arriba: un cable de punta con la corriente entrando en la pantalla y un punto P encima de él.' }),
      enunciado: ['La corriente de un cable entra en la pantalla. ¿Hacia dónde apunta su campo en el punto P, que está encima del cable?'],
      datos: [D.rodear],
      solucion: [{ texto: 'Pulgar derecho hacia adentro de la pantalla. Los dedos se cierran en sentido horario: por encima del cable pasan hacia la derecha.' }],
      respuesta: ['Hacia la derecha'] },
    { nivel: 2, titulo: 'La corriente que hace falta',
      enunciado: ['Se quiere que un cable recto y largo dé un campo de 40 μT a 5 cm de él. ¿Qué corriente debe llevar?'],
      datos: [D.cable, D.mu, D.cm, D.uT],
      solucion: [
        { texto: 'En unidades del SI: 40 μT son 4 × 10⁻⁵ T y 5 cm son 0,05 m. Se despeja la corriente.', ecuacion: ['I = ', frac(['2π · d · ', BB], 'μ₀')] },
        { texto: 'Se reemplaza:', ecuacion: ['I = ', frac(['2π · 0,05 · 4 × ', pot(-5)], ['4π × ', pot(-7)]), ' = ', neg('10 A')] },
      ],
      respuesta: ['I = ', neg('10 A')] },
    { nivel: 2, titulo: 'A qué distancia',
      enunciado: ['Un cable recto y largo lleva 12 A. ¿A qué distancia de él su campo mide 30 μT?'],
      datos: [D.cable, D.mu, D.uT, D.cm],
      solucion: [
        { texto: 'Se despeja la distancia; 30 μT son 3 × 10⁻⁵ T.', ecuacion: ['d = ', frac('μ₀ · I', ['2π · ', BB]), ' = ', frac(['4π × ', pot(-7), ' · 12'], ['2π · 3 × ', pot(-5)]), ' = 0,08 m'] },
        { texto: 'En centímetros, se multiplica por 100.' },
      ],
      respuesta: ['d = ', neg('8 cm')] },
    { nivel: 2, titulo: 'Entre dos cables, mismo sentido',
      figura: dosCables({ x1: -4, x2: 4, sale1: true, sale2: true, P: 0, t1: '9 A', t2: '3 A', cotas: [{ de: [-4, -1.3], a: [4, -1.3], texto: '12 cm', lado: -1 }],
        alt: 'Vista desde arriba: dos cables de punta, con 9 A y 3 A que salen hacia el lector, separados 12 cm, y un punto P en el medio.' }),
      enunciado: ['Dos cables rectos, largos y paralelos están separados 12 cm. Llevan 9 A y 3 A en el mismo sentido. ¿Cuánto mide el campo en el punto medio P?'],
      datos: [D.cable, D.mu, D.rodear, D.colineal],
      solucion: [
        { texto: 'P está a 6 cm de cada cable. Cada campo, por separado: 30 μT el del cable de 9 A y 10 μT el del otro.', ecuacion: [frac(['4π × ', pot(-7), ' · 9'], '2π · 0,06'), ' = 3 × ', pot(-5), ' T'] },
        { texto: 'Con las corrientes en el mismo sentido, en el medio los dos campos apuntan a lados contrarios: se restan.', ecuacion: [BB, ' = 30 − 10 = ', pB('20 μT')] },
      ],
      respuesta: [BB, ' = ', pB('20 μT')] },
    { nivel: 2, titulo: 'Entre dos cables, sentidos opuestos',
      figura: dosCables({ x1: -4, x2: 4, sale1: true, sale2: false, P: 0, t1: '5 A', t2: '5 A', cotas: [{ de: [-4, -1.3], a: [4, -1.3], texto: '10 cm', lado: -1 }],
        alt: 'Vista desde arriba: dos cables de punta separados 10 cm, uno con 5 A que salen y otro con 5 A que entran, y un punto P en el medio.' }),
      enunciado: ['Dos cables rectos, largos y paralelos están separados 10 cm. Cada uno lleva 5 A, en sentidos opuestos. ¿Cuánto mide el campo en el punto medio P?'],
      datos: [D.cable, D.mu, D.rodear, D.colineal],
      solucion: [
        { texto: 'P está a 5 cm de cada cable: cada uno da 20 μT.', ecuacion: [frac(['4π × ', pot(-7), ' · 5'], '2π · 0,05'), ' = 2 × ', pot(-5), ' T'] },
        { texto: 'Con las corrientes opuestas, en el medio los dos campos apuntan al mismo lado: se suman.', ecuacion: [BB, ' = 20 + 20 = ', pB('40 μT')] },
      ],
      respuesta: [BB, ' = ', pB('40 μT')] },
    { nivel: 2, titulo: 'Tanto como la Tierra',
      enunciado: ['Un cable recto y largo lleva 5 A. ¿A qué distancia de él su campo mide lo mismo que el campo de la Tierra en ese lugar, unos 25 μT?'],
      datos: [D.cable, D.mu, D.uT, D.cm],
      solucion: [
        { texto: 'Se despeja la distancia, con 25 μT escritos como 2,5 × 10⁻⁵ T.', ecuacion: ['d = ', frac(['4π × ', pot(-7), ' · 5'], ['2π · 2,5 × ', pot(-5)]), ' = 0,04 m'] },
        { texto: 'A menos de esa distancia, manda el cable; más lejos, manda la Tierra.' },
      ],
      respuesta: ['d = ', neg('4 cm')] },
    { nivel: 3, titulo: 'El punto sin campo',
      figura: dosCables({ x1: -4.5, x2: 4.5, sale1: true, sale2: true, t1: '2 A', t2: '6 A', cotas: [{ de: [-4.5, -1.3], a: [4.5, -1.3], texto: '12 cm', lado: -1 }],
        alt: 'Vista desde arriba: dos cables de punta separados 12 cm, con 2 A y 6 A que salen hacia el lector.' }),
      enunciado: ['Dos cables rectos, largos y paralelos están separados 12 cm. Llevan 2 A y 6 A en el mismo sentido. ¿A qué distancia del cable de 2 A, entre los dos, el campo total es cero?'],
      alternativas: ['9 cm', '3 cm', '6 cm', '4 cm', '18 cm'],
      datos: [D.cable, D.rodear],
      solucion: [
        { texto: 'Entre los cables, los dos campos apuntan a lados contrarios. Se anulan donde miden lo mismo: a x del cable de 2 A y a 12 − x del otro.', ecuacion: [frac('2', 'x'), ' = ', frac('6', '12 − x'), '  →  x = ', neg('3 cm')] },
        { texto: '9 cm es la distancia al otro cable; 6 cm es el punto medio; 4 cm es la tercera parte de 12; 18 cm sale de corrientes opuestas, medido desde el cable de 6 A.' },
      ],
      respuesta: [neg('B'), ', 3 cm'] },
    { nivel: 3, titulo: 'Campos en ángulo recto',
      figura: FIG({ vista: V2, cables: [{ x: -4, y: -2, sale: true }, { x: 2, y: 2.5, sale: true }], puntos: [{ x: 2, y: -2, r: 3.5, hueco: true }],
        cotas: [{ de: [-4, -3.2], a: [2, -3.2], texto: '4 cm', lado: -1 }, { de: [3.3, -2], a: [3.3, 2.5], texto: '3 cm', lado: 1 }],
        textos: [VISTA_ARRIBA, { x: -4, y: -0.7, t: '6 A', peso: 600 }, { x: 0.4, y: 2.5, t: '6 A', peso: 600 }, { x: 2, y: -0.9, t: 'P', peso: 700 }, { x: -3.9, y: -4.7, t: 'el dibujo no está a escala' }],
        alt: 'Vista desde arriba: dos cables de punta con 6 A que salen; el punto P está a 4 cm de uno, en horizontal, y a 3 cm del otro, en vertical.' }),
      enunciado: ['Dos cables paralelos llevan 6 A cada uno, en el mismo sentido. El punto P está a 4 cm de uno y a 3 cm del otro, y las dos distancias forman un ángulo recto. ¿Cuánto mide el campo total en P?'],
      alternativas: ['70 μT', '10 μT', '35 μT', '50 μT', '24 μT'],
      datos: [D.cable, D.mu, D.recto],
      solucion: [
        { texto: 'Cada campo es perpendicular a la distancia a su cable: los dos campos también forman un ángulo recto. Miden 30 μT y 40 μT.', ecuacion: [BB, ' = ', { raiz: ['30² + 40²'] }, ' = ', pB('50 μT')] },
        { texto: '70 μT suma los tamaños; 10 μT los resta; 35 μT es su promedio; 24 μT usa una sola distancia, la de 5 cm entre los cables.' },
      ],
      respuesta: [neg('D'), ', ', pB('50 μT')] },
    { nivel: 3, titulo: 'Afuera de dos cables opuestos',
      figura: dosCables({ x1: -4, x2: 0, sale1: true, sale2: false, P: 4, t1: '10 A', t2: '10 A', cotas: [{ de: [-4, -1.3], a: [0, -1.3], texto: '4 cm', lado: -1 }, { de: [0, -2.6], a: [4, -2.6], texto: '4 cm', lado: -1 }],
        alt: 'Vista desde arriba: dos cables de punta separados 4 cm, con 10 A que salen y 10 A que entran, y un punto P 4 cm más allá del segundo.' }),
      enunciado: ['Dos cables paralelos, separados 4 cm, llevan 10 A cada uno en sentidos opuestos. El punto P está en la misma recta, 4 cm más allá de uno de ellos. ¿Cuánto mide el campo total en P?'],
      alternativas: ['25 μT', '75 μT', '50 μT', '37,5 μT', '0 μT'],
      datos: [D.cable, D.mu, D.rodear, D.colineal],
      solucion: [
        { texto: 'El cable cercano, a 4 cm, da 50 μT; el lejano, a 8 cm, da 25 μT. Afuera de dos corrientes opuestas, los campos van a lados contrarios.', ecuacion: [BB, ' = 50 − 25 = ', pB('25 μT')] },
        { texto: '75 μT los suma, como entre los cables; 50 μT cuenta solo el cercano; 37,5 μT es el promedio; 0 μT supone que corrientes iguales y opuestas se cancelan.' },
      ],
      respuesta: [neg('A'), ', ', pB('25 μT')] },
    { nivel: 3, titulo: 'La corriente desconocida',
      enunciado: ['A 10 cm de un cable recto y largo, un sensor mide un campo de 8 μT. Sin contar el campo de la Tierra, ¿qué corriente lleva el cable?'],
      alternativas: ['400 A', '0,04 A', 'unos 1,27 A', 'unos 0,64 A', '4 A'],
      datos: [D.cable, D.espira, D.mu, D.uT, D.cm],
      solucion: [
        { texto: 'Es un cable recto: se despeja la corriente de su fórmula, con 0,1 m y 8 × 10⁻⁶ T.', ecuacion: ['I = ', frac(['2π · 0,1 · 8 × ', pot(-6)], ['4π × ', pot(-7)]), ' = ', neg('4 A')] },
        { texto: '400 A deja la distancia en centímetros; 0,04 A la toma como 0,001 m; unos 1,27 A usa la fórmula de la espira; unos 0,64 A olvida el 2π.' },
      ],
      respuesta: [neg('E'), ', 4 A'] },
    { nivel: 3, titulo: 'La brújula bajo el cable',
      enunciado: ['Un cable horizontal va de sur a norte, 5 cm por encima de una brújula. Allí el campo de la Tierra mide 24 μT hacia el norte. Al conectar el cable, la aguja gira 45°. ¿Qué corriente pasa?'],
      alternativas: ['unos 0,95 A', '12 A', '6 A', '600 A', 'unos 1,91 A'],
      datos: [D.cable, D.mu, D.aguja, 'tan 45° = 1', D.uT],
      solucion: [
        { texto: 'Bajo el cable, su campo es horizontal y va de costado: en ángulo recto con el de la Tierra. Si la aguja gira 45°, los dos miden lo mismo: 24 μT.', ecuacion: ['I = ', frac(['2π · 0,05 · 2,4 × ', pot(-5)], ['4π × ', pot(-7)]), ' = ', neg('6 A')] },
        { texto: 'Unos 0,95 A olvida el 2π; 12 A duplica el campo; 600 A deja los 5 cm sin pasar a metros; unos 1,91 A usa la fórmula de la espira.' },
      ],
      respuesta: [neg('C'), ', 6 A'] },
  ];

  // Así se resuelve y Ahora tú: el campo de un cable; la corriente a partir del campo; el campo en el punto medio entre dos
  // cables. Todo con el motor (campoHilo, puntoMedio). Listas distintas para «Así se resuelve» (resuelto) y «Ahora tú».
  function casoCable(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const I = r.de(resuelto ? [4, 8] : [3, 6, 9, 12, 15]), d = r.de(resuelto ? [5, 10] : [2, 3, 4, 6, 12]);
      const m = M.campoHilo(I, d / 100), bien = m.B * 1e6, err = [M.campoHilo(I, d).B * 1e6, m.errores.sinDosPi * 1e6, m.errores.comoEspira * 1e6];
      if (I === 5 && d === 2) return null;                                       // el del primer ejemplo
      return exacto(bien, 1) && lejos(bien, uT, ...err) && { tipo, I, d, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const I = r.de(resuelto ? [5, 8] : [2, 3, 6, 9, 15]), d = r.de(resuelto ? [4, 10] : [2, 3, 5, 6]);
      const B = bCable(I, d), amp = v => `${f(v, 2)} A`, err = [I * 100, I / Math.PI, I / (2 * Math.PI)];
      return exacto(B, 0) && lejos(I, amp, ...err) && { tipo, I, d, B, bien: I, err };
    });
    return elegir(() => {
      const D_ = r.de(resuelto ? [8, 20] : [4, 10, 16, 40]), I1 = r.de(resuelto ? [6, 10] : [8, 12, 16, 20]), I2 = r.de(resuelto ? [2, 4] : [3, 4, 5, 6]), mismo = r() < 0.5;
      if (D_ === 12 || I1 === 3 * I2) return null;
      const m = M.puntoMedio(I1, mismo ? I2 : -I2, D_ / 100), bien = m.B * 1e6, err = [m.errores.alReves * 1e6, m.errores.distanciaEntreCables * 1e6, m.B1 * 1e6];
      return exacto(bien, 1) && lejos(bien, uT, ...err) && { tipo, D: D_, I1, I2, mismo, bien, err, b1: m.B1 * 1e6, b2: m.B2 * 1e6 };
    });
  }
  const dosCablesCaso = q => dosCables({ x1: -4, x2: 4, sale1: true, sale2: q.mismo, P: 0, t1: `${f(q.I1)} A`, t2: `${f(q.I2)} A`, cotas: [{ de: [-4, -1.3], a: [4, -1.3], texto: `${f(q.D)} cm`, lado: -1 }],
    alt: `Vista desde arriba: dos cables de punta separados ${f(q.D)} cm, con ${f(q.I1)} A que salen y ${f(q.I2)} A que ${q.mismo ? 'salen' : 'entran'}, y un punto P en el medio.` });

  const oersted = {
    id: 'oersted',
    titulo: 'Campo de un cable recto',
    pregunta: '¿Qué campo magnético crea un cable recto con corriente?',
    temas: ['Imanes y experimento de Oersted', 'Campo de un conductor recto, una espira y un solenoide'],
    pieza: 'fis-iman',
    aprendizaje: 'Una corriente crea un campo que da vueltas alrededor del cable: crece con la corriente, baja con la distancia y su sentido lo da la mano derecha.',
    actividad: 'Cambiar la corriente de un cable y alejar una brújula para leer el campo.',
    lee: {
      tarjetas: [
        { titulo: 'El cable y la brújula', texto: ['Un cable atraviesa un cartón y lleva corriente hacia arriba. La corriente se escribe I y se mide en amperios (A). Sobre el cartón, cerca del cable, descansa una brújula.'], dibujo: CARTON },
        { titulo: 'Mirar desde arriba', texto: ['Vista desde arriba, esa corriente viene hacia ti. Se dibuja con un punto, como la punta de una flecha que se acerca. Si la corriente se alejara, verías las plumas de la flecha: una cruz.'], dibujo: PUNTA_Y_COLA },
        { titulo: 'Qué mirar al jugar', texto: ['Aquí solo contamos el campo del cable; el de la Tierra queda fuera. La distancia d va del centro del cable a la brújula. El campo se lee en microteslas (μT): millonésimas de tesla. Cambia la corriente y aleja la brújula.'] },
      ],
    },
    ejemplos: EJEMPLOS_CABLE,
    juega: {
      pieza: 'fis-iman',
      consigna: 'La mesa vista desde arriba: la corriente del cable sale hacia ti. La brújula marca el campo del cable.',
      mision: {
        texto: 'Logra que el campo del cable valga 20 μT con una corriente de 4 A.',
        logrado: val => val.I === 4 && val.d === 4,
        bien: 'Listo: 20 μT. Mira la aguja: no apunta al cable ni se aleja de él.',
        pista: 'Deja la corriente en 4 A y cambia solo la distancia.',
      },
      voz: '¿Hacia dónde apunta la aguja: al cable, o de costado?',
      leyenda: [
        { s: 'I', t: 'corriente del cable, en amperios' },
        { s: 'd', t: 'distancia del cable a la brújula' },
        { s: BB, t: 'campo del cable donde está la brújula' },
        { s: 'μT', t: 'microtesla: la millonésima parte de un tesla' },
      ],
      controles: [
        { id: 'I', etiqueta: 'Corriente del cable, I', min: 2, max: 10, paso: 2, inicio: 6, unidad: 'A', decimales: 0 },
        { id: 'd', etiqueta: 'Distancia a la brújula, d', min: 2, max: 5, paso: 1, inicio: 3, unidad: 'cm', decimales: 0 },
      ],
      dibujo: val => cableFig(val.I, val.d),
      lectura: val => [BB, ` = ${f(bCable(val.I, val.d), 1)} μT: crece con I y baja con d`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Sin mover la brújula ni cambiar los 4 A, se invierte la corriente: ahora entra en la pantalla. ¿Qué pasa con el campo del cable donde está la brújula?',
      datos: ['La corriente sigue siendo de 4 A', 'La brújula sigue a 4 cm del cable'],
      opciones: [
        { id: 'c', texto: 'Mide lo mismo y apunta al revés', correcta: true },
        { id: 'lugar', texto: 'No cambia: la brújula sigue en el mismo sitio', error: 'MG-LUGAR',
          siFuera: 'Es cierto que la brújula no se movió y que el campo mide lo mismo. Pero el sentido del campo depende del sentido de la corriente: al invertirla, el campo gira al revés.' },
        { id: 'pulgar', texto: 'Ahora apunta hacia adentro de la pantalla, como la corriente', error: 'MG-PULGAR',
          siFuera: 'Es cierto que la corriente ahora entra en la pantalla. Pero el campo de un cable no va a lo largo de la corriente: le da vueltas, antes y después de invertirla.' },
        { id: 'historia', texto: 'Se anula: el campo nuevo cancela al de antes', error: 'MG-HIST',
          siFuera: 'Es cierto que el campo nuevo es contrario al de antes. Pero el de antes ya no está: desapareció con la corriente que lo creaba. Solo queda el nuevo.' },
      ],
      dibujo: cableFig(4, 4, true),
      revelar: cableFig(4, 4, false, { circulo: true }),
      coincide: 'Coincide: con la corriente invertida, el campo mide los mismos 20 μT y apunta al revés.',
    },
    mira: {
      pieza: 'fis-iman',
      datos: { pasos: [
        cableFig(4, 4, true, { circulo: true }).datos,
        cableFig(4, 4, false, { circulo: true }).datos,
        cableFig(4, 4, false, { circulo: true }).datos,
        { vista: V2, cables: [{ x: 0, y: 0, sale: true }], brujulas: [{ x: 2, y: 0, ang: angCable(true, 2, 0) }, { x: 4, y: 0, ang: angCable(true, 4, 0) }],
          textos: [VISTA_ARRIBA, { x: -0.75, y: 0, t: 'I = 4 A, sale', ancla: 'end', peso: 600 }, { x: 2, y: 1.3, t: `B = ${f(bCable(4, 2), 1)} μT`, color: 'i', peso: 600 }, { x: 4, y: -1.3, t: `B = ${f(bCable(4, 4), 1)} μT`, color: 'i', peso: 600 }],
          alt: 'Vista desde arriba: el cable de punta y dos brújulas a su derecha, una a 2 cm y otra a 4 cm, las dos con la punta hacia arriba.' },
        { vista: V2, cables: [{ x: 0, y: 0, sale: true }], circulos: [{ c: [0, 0], r: 4, color: 'i', punteada: true, grosor: 1.3, puntas: [{ ang: 90, giro: 1 }, { ang: 270, giro: 1 }] }],
          brujulas: [{ x: 4, y: 0, ang: angCable(true, 4, 0) }, { x: -4, y: 0, ang: angCable(true, -4, 0) }],
          textos: [VISTA_ARRIBA, { x: 0, y: 1.3, t: 'I = 4 A, sale', peso: 600 }],
          alt: 'Vista desde arriba: el cable de punta, un círculo de campo a su alrededor y dos brújulas, una a cada lado: apuntan en sentidos contrarios.' },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El campo de un cable recto da vueltas a su alrededor. Pon el pulgar derecho en el sentido de la corriente: los otros dedos se cierran como gira el campo.' },
        { estado: { paso: 1 }, texto: 'Con la corriente invertida, el pulgar apunta al otro lado y los dedos se cierran al revés. En la brújula, el campo apunta en sentido contrario.' },
        { estado: { paso: 2 }, texto: 'Su tamaño no cambió: depende de cuánta corriente pasa y de la distancia, no del sentido. La distancia va en metros.', ecuacion: [BB, ' = ', frac('μ₀ · I', '2π · d'), ' = ', frac(['4π × ', pot(-7), ' · 4'], '2π · 0,04'), ' = 2 × ', pot(-5), ' T'] },
        { estado: { paso: 3 }, texto: 'A la mitad de distancia, el doble de campo. Y con el doble de corriente, también el doble.', ecuacion: [BB, ` = ${f(bCable(4, 2), 1)} μT a 2 cm`, SEP, BB, ` = ${f(bCable(4, 4), 1)} μT a 4 cm`] },
        { estado: { paso: 4 }, texto: 'Al otro lado del cable, el mismo círculo pasa en sentido contrario: allí el campo apunta al revés. Si hay dos cables, en cada punto se suman los campos de los dos.' },
      ],
    },
    regla: {
      texto: 'Un cable recto y largo con corriente crea un campo magnético que da vueltas a su alrededor. Su sentido: pulgar derecho con la corriente; los demás dedos, al cerrarse, giran como el campo. Su tamaño crece con la corriente y baja con la distancia al cable. Con varios cables, los campos se suman como vectores.',
      ecuacion: [BB, ' = ', frac('μ₀ · I', '2π · d'), SEP, 'μ₀ ≈ ', ...MU, ' T·m/A'],
      condicion: 'el cable es recto y mucho más largo que la distancia d, que va en metros desde su centro; alrededor hay aire o vacío.',
      voz: 'El campo rodea al cable; nunca apunta hacia él.',
      dibujo: cableFig(4, 4, true, { circulo: true }),
    },
    mundo: {
      hecho: 'Bajo un cable de alta tensión',
      parrafos: [
        'Las líneas de alta tensión llevan cientos de amperios a muchos metros sobre el suelo. Según la Organización Mundial de la Salud, justo debajo de ellas el campo magnético es de unos 20 μT. Es menos que el campo de la Tierra, que va de 25 μT a 65 μT según el lugar.',
        ['La razón está en la distancia: el campo de un cable baja a medida que uno se aleja de él.',
          { linea: [BB, ' = ', frac('μ₀ · I', '2π · d')] },
          'Con el cable tan alto, la distancia es grande y al suelo llega poco campo, aunque la corriente sea enorme.'],
      ],
      pregunta: {
        texto: 'Un cable recto lleva 500 A a 10 m sobre el suelo. ¿Qué campo crea en el suelo, justo debajo? Usa μ₀ ≈ 4π × 10⁻⁷ T·m/A.',
        opciones: [
          { id: 'c', texto: `${f(M.campoHilo(500, 10).B * 1e6)} μT`, correcta: true },
          { id: 'r2', texto: `${f(M.campoHilo(500, 10).errores.unoSobreD2 * 1e6)} μT`, error: 'MG-R2',
            siFuera: 'Multiplicar por la corriente está bien, pero se divide entre la distancia, no entre su cuadrado: son 10 m, no 100.' },
          { id: 'sin2pi', texto: `unos ${f(M.campoHilo(500, 10).errores.sinDosPi * 1e6, 0)} μT`, error: 'MG-2PI',
            siFuera: 'Usar μ₀, la corriente y la distancia está bien, pero falta dividir entre 2π, que viene de la vuelta completa alrededor del cable.' },
        ],
        porque: 'μ₀ entre 2π es 2 × 10⁻⁷. Por los 500 A y entre los 10 m da 10⁻⁵ T, que son 10 μT: menos que el campo de la Tierra.',
      },
      fuente: 'OMS, «Radiation and health: exposure» (unos 20 μT bajo las líneas); NOAA NCEI, campo de la Tierra de 25 a 65 μT.',
    },
    resuelve: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm + 900), q = casoCable(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un cable recto y largo lleva ${f(q.I)} A. ¿Cuánto mide su campo magnético a ${f(q.d)} cm de él?`],
            datos: [D.cable, D.mu, D.cm, D.uT],
            dibujo: cableFig(q.I, q.d, true, { sinB: true }),
            pasos: [
              { tipo: 'pide', texto: ['Piden el campo ', BB, ' del cable en ese punto.'] },
              { tipo: 'datos', texto: `${f(q.I)} A de corriente y ${f(q.d)} cm de distancia, que son ${f(q.d / 100, 2)} m.` },
              { tipo: 'regla', texto: 'El campo de un cable recto y largo es μ₀ por la corriente entre 2π por la distancia, con la distancia en metros.', ecuacion: [BB, ' = ', frac('μ₀ · I', '2π · d')] },
              { tipo: 'cuentas', texto: 'Los π se cancelan, y 4 entre 2 da 2:', ecuacion: [BB, ' = ', frac(['4π × ', pot(-7), ` · ${f(q.I)}`], `2π · ${f(q.d / 100, 2)}`), ` = ${sci(q.bien * 1e-6)} T = `, pB(uT(q.bien))] },
              { tipo: 'sentido', texto: 'Del orden del campo de la Tierra, que mide decenas de microteslas: un cable común mueve una brújula solo si está cerca.' },
            ],
            respuesta: [BB, ' = ', pB(uT(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`A ${f(q.d)} cm de un cable recto y largo, su campo mide ${f(q.B)} μT. ¿Qué corriente lleva el cable?`],
            datos: [D.cable, D.mu, D.cm, D.uT],
            pasos: [
              { tipo: 'pide', texto: 'Piden la corriente I del cable.' },
              { tipo: 'datos', texto: `${f(q.B)} μT, que son ${sci(q.B * 1e-6)} T, a ${f(q.d)} cm, que son ${f(q.d / 100, 2)} m.` },
              { tipo: 'regla', texto: 'De la fórmula del cable recto se despeja la corriente: pasa 2π por la distancia a multiplicar y μ₀ a dividir.', ecuacion: ['I = ', frac(['2π · d · ', BB], 'μ₀')] },
              { tipo: 'cuentas', texto: 'Se reemplaza, con todo en unidades del SI:', ecuacion: ['I = ', frac(`2π · ${f(q.d / 100, 2)} · ${sci(q.B * 1e-6)}`, ['4π × ', pot(-7)]), ' = ', neg(`${f(q.bien)} A`)] },
              { tipo: 'sentido', texto: 'Unos pocos amperios: lo que lleva el cable de un artefacto de la casa.' },
            ],
            respuesta: ['I = ', neg(`${f(q.bien)} A`)],
          };
        }
        return {
          enunciado: [`Dos cables rectos, largos y paralelos están separados ${f(q.D)} cm. Llevan ${f(q.I1)} A y ${f(q.I2)} A en ${q.mismo ? 'el mismo sentido' : 'sentidos opuestos'}. ¿Cuánto mide el campo en el punto medio P?`],
          datos: [D.cable, D.mu, D.rodear, D.colineal],
          dibujo: dosCablesCaso(q),
          pasos: [
            { tipo: 'pide', texto: 'Piden el campo total en P, el punto medio entre los dos cables.' },
            { tipo: 'datos', texto: `P está a ${f(q.D / 2)} cm de cada cable, que son ${f(q.D / 200, 3)} m. Las corrientes van en ${q.mismo ? 'el mismo sentido' : 'sentidos opuestos'}.` },
            { tipo: 'regla', texto: 'Se halla el campo de cada cable en P y se mira su sentido con la mano derecha. En P, los dos campos quedan en la misma recta.', ecuacion: [BB, ' = ', frac('μ₀ · I', '2π · d')] },
            { tipo: 'cuentas', texto: `El primer cable da ${uT(q.b1)} y el segundo, ${uT(q.b2)}. ${q.mismo ? 'Con el mismo sentido, en el medio apuntan a lados contrarios: se restan.' : 'Con sentidos opuestos, en el medio apuntan al mismo lado: se suman.'}`, ecuacion: [BB, ` = ${f(q.b1, 1)} ${q.mismo ? '−' : '+'} ${f(q.b2, 1)} = `, pB(uT(q.bien))] },
            { tipo: 'sentido', texto: q.mismo ? 'Entre dos corrientes del mismo sentido, los campos se estorban: el total es menor que el del cable más fuerte.' : 'Entre dos corrientes opuestas, los campos se ayudan: el total es mayor que el de cada cable.' },
          ],
          respuesta: [BB, ' = ', pB(uT(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm), q = casoCable((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un cable recto y largo lleva ${f(q.I)} A. ¿Cuánto mide su campo magnético a ${f(q.d)} cm de él?`],
            datos: [D.cable, D.espira, D.mu, D.cm, D.uT],
            opciones: opciones(q.bien, [
              { id: 'cm', valor: q.err[0], error: 'MG-UNID', siFuera: t => `Usar la fórmula del cable está bien, pero la distancia va en metros: ${f(q.d)} cm son ${f(q.d / 100, 2)} m. Con centímetros sale ${t}.` },
              { id: 'sin2pi', valor: q.err[1], error: 'MG-2PI', siFuera: t => `Multiplicar μ₀ por la corriente y dividir entre la distancia está bien, pero falta el 2π de abajo. Sin él sale ${t}.` },
              { id: 'espira', valor: q.err[2], error: 'MG-ESPIRA', siFuera: t => `Pasar a metros está bien, pero μ₀ · I entre 2 por la distancia es la fórmula de la espira, no la del cable recto. Con ella sale ${t}.` },
            ], uT),
            solucion: { texto: `Con ${f(q.d / 100, 2)} m:`, ecuacion: [BB, ' = ', frac(['4π × ', pot(-7), ` · ${f(q.I)}`], `2π · ${f(q.d / 100, 2)}`), ' = ', pB(uT(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          const amp = v => `${f(v, 2)} A`;
          return {
            pregunta: [`A ${f(q.d)} cm de un cable recto y largo, su campo mide ${f(q.B)} μT. ¿Qué corriente lleva el cable?`],
            datos: [D.cable, D.espira, D.mu, D.cm, D.uT],
            opciones: opciones(q.bien, [
              { id: 'cm', valor: q.err[0], error: 'MG-UNID', siFuera: t => `Despejar la corriente está bien, pero la distancia va en metros: ${f(q.d)} cm son ${f(q.d / 100, 2)} m. Con centímetros sale ${t}.` },
              { id: 'espira', valor: q.err[1], error: 'MG-ESPIRA', siFuera: t => `Despejar la corriente está bien, pero de la fórmula del cable recto, que lleva 2π abajo. Con la de la espira sale ${t}.` },
              { id: 'sin2pi', valor: q.err[2], error: 'MG-2PI', siFuera: t => `Pasar todo al SI está bien, pero al despejar, el 2π pasa multiplicando. Sin él sale ${t}.` },
            ], amp),
            solucion: { texto: `Con ${f(q.d / 100, 2)} m y ${sci(q.B * 1e-6)} T:`, ecuacion: ['I = ', frac(`2π · ${f(q.d / 100, 2)} · ${sci(q.B * 1e-6)}`, ['4π × ', pot(-7)]), ' = ', neg(amp(q.bien))] },
          };
        }
        return {
          pregunta: [`Dos cables rectos, largos y paralelos están separados ${f(q.D)} cm. Llevan ${f(q.I1)} A y ${f(q.I2)} A en ${q.mismo ? 'el mismo sentido' : 'sentidos opuestos'}. ¿Cuánto mide el campo en el punto medio P?`],
          datos: [D.cable, D.mu, D.rodear, D.colineal],
          dibujo: dosCablesCaso(q),
          opciones: opciones(q.bien, [
            { id: 'alreves', valor: q.err[0], error: 'MG5', siFuera: t => (q.mismo
              ? `Hallar el campo de cada cable está bien, pero con corrientes del mismo sentido, en el medio apuntan a lados contrarios: se restan. Sumados sale ${t}.`
              : `Hallar el campo de cada cable está bien, pero con corrientes opuestas, en el medio apuntan al mismo lado: se suman. Restados sale ${t}.`) },
            { id: 'distancia', valor: q.err[1], error: 'MG-DIST', siFuera: t => `Juntar los dos campos con su sentido está bien, pero P está a ${f(q.D / 2)} cm de cada cable, no a ${f(q.D)} cm. Con la separación entera sale ${t}.` },
            { id: 'uno', valor: q.err[2], error: 'MG-UNO', siFuera: t => `El campo del cable de ${f(q.I1)} A está bien hallado: ${t}. Pero el otro cable también crea campo en P, y hay que juntarlo.` },
          ], uT),
          solucion: { texto: `Cada cable está a ${f(q.D / 2)} cm de P: dan ${uT(q.b1)} y ${uT(q.b2)}, y ${q.mismo ? 'se restan' : 'se suman'}.`, ecuacion: [BB, ` = ${f(q.b1, 1)} ${q.mismo ? '−' : '+'} ${f(q.b2, 1)} = `, pB(uT(q.bien))] },
        };
      },
    },
  };
