
  // =====================================================================================================================
  // Idea 3: espira y solenoide. Un carrete de 20 cm con N vueltas de alambre, un sensor en su centro y una pila. El campo
  // sale de solenoideNL(I, N, 0,2): μ₀ · (N / ℓ) · I. En el juego el largo no cambia. Se reserva: apretar las mismas
  // vueltas en la mitad del largo (Predice; MG-TOTAL, MG-DENS y MG-CUAD, hipótesis).
  // =====================================================================================================================
  const V3 = { x0: -15, x1: 15, y0: -9, y1: 12.2 };
  const V3E = { x0: -7.5, x1: 7.5, y0: -3.8, y1: 6.8 };
  const bSol = (I, N, lcm) => M.solenoideNL(I, N, lcm / 100).B * 1000;             // mT
  const mTap = v => `≈ ${f(v, 2)} mT`;
  function carreteFig(N, I, o = {}) {
    const L = 20, texto = o.sinB ? 'B = ?' : `B ${mTap(bSol(I, N, L))}`;
    return FIG({ vista: V3,
      bobinas: [{ x: 0, y: 2, largo: L, alto: 4, vueltas: N / 10 }],
      contornos: [{ puntos: [[-L / 2 - 0.2, 0], [-L / 2 - 0.2, -6.5], [-2.3, -6.5]], grosor: 1.6 }, { puntos: [[L / 2 + 0.2, 0], [L / 2 + 0.2, -6.5], [1.7, -6.5]], grosor: 1.6 }],
      puntos: [{ x: 0, y: 2, r: 4, color: 'i' }], pilas: [{ x: 0, y: -6.5 }],
      cotas: [{ de: [-L / 2, -1.6], a: [L / 2, -1.6], texto: `ℓ = ${L} cm`, lado: -1 }],
      textos: [{ x: 0, y: 6.3, t: `N = ${f(N)} vueltas`, peso: 600 }, { x: 0, y: 8.4, t: texto, color: o.sinB ? undefined : 'i', peso: 600 }, { x: 0, y: -4.7, t: `I = ${f(I)} A`, peso: 600 }],
      alt: `Un carrete de 20 cm con ${f(N)} vueltas de alambre, conectado a una pila que le da ${f(I)} A, y un sensor de campo en su centro.` });
  }
  const dosCarretes = abajo => FIG({ vista: V3,
    bobinas: [{ x: 0, y: 7.5, largo: 20, alto: 3, vueltas: 20 }, { x: 0, y: -2.5, largo: 10, alto: 3, vueltas: 20 }],
    cotas: [{ de: [-10, 5.2], a: [10, 5.2], texto: '200 vueltas en 20 cm', lado: -1 }, { de: [-5, -4.8], a: [5, -4.8], texto: '200 vueltas en 10 cm', lado: -1 }],
    textos: [{ x: 0, y: 10.7, t: `B ${mTap(bSol(2, 200, 20))}`, color: 'i', peso: 600 }, { x: 0, y: 0.5, t: abajo, color: abajo.includes('?') ? undefined : 'i', peso: 600 }],
    alt: 'Dos carretes con las mismas 200 vueltas y 2 A: uno de 20 cm y, debajo, otro de 10 cm con las vueltas más apretadas.' });
  // Una espira vista de frente. La corriente antihoraria da un campo que sale en el centro (motor: espira(I > 0).sentido).
  function espiraFig(o = {}) {
    const anti = o.anti !== false, sentido = M.espira(anti ? 1 : -1, 0.04).sentido, R = o.R === undefined ? 4 : o.R;
    return FIG({ vista: V3E,
      circulos: [{ c: [0, 1.5], r: R, grosor: 3, puntas: [{ ang: 60, giro: anti ? 1 : -1 }, { ang: 240, giro: anti ? 1 : -1 }] }, ...(o.otra ? [{ c: [0, 1.5], r: o.otra.R, grosor: 3, puntas: [{ ang: 120, giro: o.otra.anti ? 1 : -1 }, { ang: 300, giro: o.otra.anti ? 1 : -1 }] }] : [])],
      zonas: o.centro === false ? [] : [{ x0: -0.8, x1: 0.8, y0: 0.7, y1: 2.3, sentido, borde: false, paso: 1.6 }],
      cotas: o.cota ? [{ de: [0, 1.5 - 0.9], a: [R, 1.5 - 0.9], texto: o.cota, lado: -1 }] : [],
      puntos: o.centro === false ? [{ x: 0, y: 1.5, r: 3, hueco: true }] : [],
      textos: [{ x: -6.2, y: 6.2, t: 'vista de frente', ancla: 'start' }, ...(o.textos || [])],
      alt: o.alt || `Una espira vista de frente, con la corriente en sentido ${anti ? 'antihorario' : 'horario'}${o.centro === false ? ' y su centro marcado' : ` y el campo que ${sentido} en su centro`}.` });
  }

  // Ejemplos de la idea 3. Cuentas rehechas aparte en magnetismo.test.js: 300/0,15; 4π·1e-7·1000·5; 4π·1e-7·2/(2·0,04);
  // 3·2; 20·10; 4π·1e-7·(600/0,3)·3; π·1e-4/(4π·1e-7·500); 4π·1e-7·5/(2·2π·1e-5); (400/0,1)/(400/0,4);
  // 2·0,1·2π·1e-5/(4π·1e-7)·2; 4π·1e-7·3/(2·0,05) − 4π·1e-7·2/(2·0,1); 4π·1e-3/(4π·1e-7·1500/0,3); π; 4π·1e-7·(1000 − 250)·2.
  // Letras de nivel 3: E, C, B, D, A.
  const EJEMPLOS_BOBINA = [
    { nivel: 1, titulo: 'Vueltas por metro',
      enunciado: ['Un solenoide tiene 300 vueltas repartidas en 15 cm de largo. ¿Cuántas vueltas por metro tiene?'],
      datos: [D.n, D.cm],
      solucion: [{ texto: 'El largo va en metros: 15 cm son 0,15 m.', ecuacion: ['n = ', frac('300', '0,15'), ' = ', neg('2000')] }],
      respuesta: ['n = ', neg('2000 vueltas por metro')] },
    { nivel: 1, titulo: 'El campo dentro del solenoide',
      enunciado: ['Un solenoide largo tiene 1000 vueltas por metro y lleva 5 A. ¿Cuánto mide el campo en su interior?'],
      datos: [D.solenoide, D.mu, D.mT],
      solucion: [{ texto: 'Se multiplican μ₀, las vueltas por metro y la corriente:', ecuacion: [BB, ' = 4π × ', pot(-7), ' · 1000 · 5 = ', pB('2π × 10⁻³ T')] },
        { texto: 'Con π ≈ 3,14, son unos 6,28 mT.' }],
      respuesta: [BB, ' = ', pB('2π × 10⁻³ T'), ' ≈ ', pB('6,28 mT')] },
    { nivel: 1, titulo: 'En el centro de una espira',
      figura: espiraFig({ centro: false, cota: 'R = 4 cm', textos: [{ x: 4.9, y: 4.4, t: 'I = 2 A', ancla: 'start', peso: 600 }] }),
      enunciado: ['Una espira circular de 4 cm de radio lleva 2 A. ¿Cuánto mide el campo en su centro?'],
      datos: [D.espira, D.mu, D.cm],
      solucion: [{ texto: 'El radio va en metros: 0,04 m.', ecuacion: [BB, ' = ', frac(['4π × ', pot(-7), ' · 2'], '2 · 0,04'), ' = ', pB('π × 10⁻⁵ T')] },
        { texto: 'Con π ≈ 3,14, son unos 31,4 μT.' }],
      respuesta: [BB, ' = ', pB('π × 10⁻⁵ T'), ' ≈ ', pB('31,4 μT')] },
    { nivel: 1, titulo: 'Con el doble de corriente',
      enunciado: ['Un solenoide da 3 mT en su interior cuando lleva 1,5 A. ¿Cuánto da si la corriente sube a 3 A?'],
      datos: [D.solenoide],
      solucion: [{ texto: 'Las vueltas por metro no cambian y la corriente se duplica: el campo también.', ecuacion: [BB, ' = 3 · 2 = ', pB('6 mT')] }],
      respuesta: [BB, ' = ', pB('6 mT')] },
    { nivel: 1, titulo: 'Diez vueltas juntas',
      enunciado: ['Una espira da 20 μT en su centro. Se enrollan 10 vueltas juntas del mismo radio, con la misma corriente. ¿Cuánto mide el campo en el centro?'],
      datos: [D.espira, D.bobina],
      solucion: [{ texto: 'Cada vuelta aporta lo mismo que la espira sola, y todas apuntan igual: se suman.', ecuacion: [BB, ' = 10 · 20 = ', pB('200 μT')] }],
      respuesta: [BB, ' = ', pB('200 μT')] },
    { nivel: 2, titulo: 'De las vueltas y el largo al campo',
      enunciado: ['Un solenoide de 30 cm de largo tiene 600 vueltas y lleva 3 A. ¿Cuánto mide el campo en su interior?'],
      datos: [D.solenoide, D.n, D.mu, D.cm],
      solucion: [
        { texto: 'Primero, las vueltas por metro, con el largo en metros:', ecuacion: ['n = ', frac('600', '0,3'), ' = 2000'] },
        { texto: 'Después, el campo:', ecuacion: [BB, ' = 4π × ', pot(-7), ' · 2000 · 3 = ', pB('2,4π × 10⁻³ T')] },
      ],
      respuesta: [BB, ' = ', pB('2,4π × 10⁻³ T'), ' ≈ ', pB('7,54 mT')] },
    { nivel: 2, titulo: 'La corriente del solenoide',
      enunciado: ['Un solenoide largo de 500 vueltas por metro debe dar un campo de π × 10⁻⁴ T. ¿Qué corriente necesita?'],
      datos: [D.solenoide, D.mu],
      solucion: [
        { texto: 'Se despeja la corriente:', ecuacion: ['I = ', frac(BB, 'μ₀ · n')] },
        { texto: 'Los π se cancelan:', ecuacion: ['I = ', frac(['π × ', pot(-4)], ['4π × ', pot(-7), ' · 500']), ' = ', neg('0,5 A')] },
      ],
      respuesta: ['I = ', neg('0,5 A')] },
    { nivel: 2, titulo: 'El radio de la espira',
      enunciado: ['Una espira circular lleva 5 A y da 2π × 10⁻⁵ T en su centro. ¿Cuánto mide su radio?'],
      datos: [D.espira, D.mu, D.cm],
      solucion: [
        { texto: 'Se despeja el radio:', ecuacion: ['R = ', frac('μ₀ · I', ['2 · ', BB])] },
        { texto: 'Se reemplaza:', ecuacion: ['R = ', frac(['4π × ', pot(-7), ' · 5'], ['2 · 2π × ', pot(-5)]), ' = 0,05 m'] },
      ],
      respuesta: ['R = ', neg('5 cm')] },
    { nivel: 2, titulo: 'El sentido en la espira',
      figura: espiraFig({ centro: false, textos: [{ x: 0, y: 0.4, t: '¿sale o entra?' }] }),
      enunciado: ['Vista de frente, la corriente de una espira circula en sentido antihorario. En su centro, ¿el campo sale de la pantalla o entra en ella?'],
      datos: [D.rodear],
      solucion: [
        { texto: 'Se toma un tramo de la espira, por ejemplo el de la derecha, donde la corriente sube. Pulgar derecho hacia arriba.' },
        { texto: 'Los dedos, al cerrarse, pasan por dentro del aro viniendo hacia ti: el campo sale de la pantalla.' },
      ],
      respuesta: ['El campo sale de la pantalla, hacia ti'] },
    { nivel: 2, titulo: 'El mismo alambre, más apretado',
      enunciado: ['Un solenoide de 400 vueltas y 40 cm lleva 1 A. Otro, de 400 vueltas y 10 cm, también lleva 1 A. ¿Cuántas veces mayor es el campo dentro del segundo?'],
      datos: [D.solenoide, D.n],
      solucion: [
        { texto: 'El primero tiene 1000 vueltas por metro y el segundo, 4000: cuatro veces más.' },
        { texto: 'Con la misma corriente, el campo crece en la misma proporción:', ecuacion: [frac('4000', '1000'), ' = ', neg('4')] },
      ],
      respuesta: [neg('4 veces')] },
    { nivel: 3, titulo: 'El voltaje de una espira',
      enunciado: ['Una espira circular de 10 cm de radio debe dar 2π × 10⁻⁵ T en su centro. Su alambre tiene una resistencia de 2 Ω. ¿Qué voltaje hay que aplicarle?'],
      alternativas: ['5 V', '10 V', 'unos 62,8 V', '40 V', '20 V'],
      datos: [D.espira, D.cable, D.mu, D.ohm],
      solucion: [
        { texto: 'Primero, la corriente que hace falta, con R = 0,1 m:', ecuacion: ['I = ', frac(['2R · ', BB], 'μ₀'), ' = ', frac(['2 · 0,1 · 2π × ', pot(-5)], ['4π × ', pot(-7)]), ' = 10 A'] },
        { texto: 'Por la ley de Ohm, el voltaje es la corriente por la resistencia: 10 · 2 = 20 V.' },
        { texto: '5 V divide la corriente entre la resistencia; 10 V da la corriente y no el voltaje; unos 62,8 V usa la fórmula del cable recto; 40 V usa el diámetro.' },
      ],
      respuesta: [neg('E'), ', 20 V'] },
    { nivel: 3, titulo: 'Dos espiras con el mismo centro',
      figura: espiraFig({ R: 2.2, anti: true, otra: { R: 4.4, anti: false }, centro: false, textos: [{ x: 3, y: 1.2, t: '3 A', ancla: 'start', peso: 600 }, { x: 5.2, y: 3.6, t: '2 A', ancla: 'start', peso: 600 }, { x: 3.9, y: -3.2, t: 'el dibujo no está a escala' }],
        alt: 'Dos espiras con el mismo centro, vistas de frente: la de adentro con 3 A en sentido antihorario y la de afuera con 2 A en sentido horario.' }),
      enunciado: ['Dos espiras circulares tienen el mismo centro. La de 5 cm de radio lleva 3 A; la de 10 cm de radio lleva 2 A, en sentido contrario. ¿Cuánto mide el campo total en el centro?'],
      alternativas: ['16π μT', '12π μT', '8π μT', '0 μT', '4π μT'],
      datos: [D.espira, D.mu, D.colineal],
      solucion: [
        { texto: 'La de adentro da 12π μT y la de afuera, 4π μT. Con corrientes contrarias, sus campos van a lados contrarios: se restan.', ecuacion: [BB, ' = 12π − 4π = ', pB('8π μT')] },
        { texto: '16π μT los suma; 12π μT cuenta solo la espira de adentro; 0 μT supone que corrientes contrarias se cancelan; 4π μT cuenta solo la de afuera.' },
      ],
      respuesta: [neg('C'), ', ', pB('8π μT')] },
    { nivel: 3, titulo: 'La corriente de un solenoide',
      enunciado: ['Un solenoide de 30 cm de largo y 1500 vueltas da un campo de 4π × 10⁻³ T en su interior. ¿Qué corriente lleva?'],
      alternativas: ['unos 22,2 A', '2 A', 'unos 6,67 A', '200 A', '0,5 A'],
      datos: [D.solenoide, D.n, D.mu, D.cm],
      solucion: [
        { texto: 'Las vueltas por metro: 1500 entre 0,3 m son 5000. Se despeja la corriente:', ecuacion: ['I = ', frac(BB, 'μ₀ · n'), ' = ', frac(['4π × ', pot(-3)], ['4π × ', pot(-7), ' · 5000']), ' = ', neg('2 A')] },
        { texto: 'Unos 22,2 A multiplica las vueltas por el largo; unos 6,67 A usa las 1500 vueltas como si fueran por metro; 200 A deja el largo en centímetros; 0,5 A invierte la división.' },
      ],
      respuesta: [neg('B'), ', 2 A'] },
    { nivel: 3, titulo: 'Espira contra cable recto',
      enunciado: ['Un cable recto lleva 6 A. Con otro cable igual se hace una espira de 3 cm de radio, también con 6 A. ¿Cuántas veces mayor es el campo en el centro de la espira que el campo a 3 cm del cable recto?'],
      alternativas: ['2 veces', 'Son iguales', '2π veces', 'π veces', '1/π veces'],
      datos: [D.espira, D.cable],
      solucion: [
        { texto: 'Se divide una fórmula entre la otra, con R = d: se cancelan μ₀, la corriente y la distancia.', ecuacion: [frac(frac('μ₀ · I', '2R'), frac('μ₀ · I', '2π · R')), ' = ', neg('π')] },
        { texto: '«2 veces» y «2π veces» dejan un 2 sin cancelar; «Son iguales» usa la misma fórmula para los dos; «1/π veces» divide al revés.' },
      ],
      respuesta: [neg('D'), ', π veces: unas 3,14'] },
    { nivel: 3, titulo: 'Un solenoide dentro de otro',
      enunciado: ['Dos solenoides largos comparten el mismo eje, uno dentro del otro. El primero tiene 1000 vueltas por metro y el segundo, 250; los dos llevan 2 A, en sentidos contrarios. ¿Cuánto mide el campo en el centro?'],
      alternativas: ['0,6π mT', 'π mT', '0,8π mT', '0 mT', '0,2π mT'],
      datos: [D.solenoide, D.mu, D.colineal, D.mT],
      solucion: [
        { texto: 'El primero da 0,8π mT y el segundo, 0,2π mT. Con corrientes contrarias, los campos se restan.', ecuacion: [BB, ' = 4π × ', pot(-7), ' · (1000 − 250) · 2 = ', pB('6π × 10⁻⁴ T')] },
        { texto: 'π mT los suma; 0,8π mT cuenta solo el primero; 0 mT supone que se cancelan; 0,2π mT cuenta solo el segundo.' },
      ],
      respuesta: [neg('A'), ', ', pB('0,6π mT')] },
  ];

  // Así se resuelve y Ahora tú: el campo en el centro de una espira o de N vueltas juntas; el campo dentro de un solenoide;
  // la corriente que necesita un solenoide. Con el motor (espira, solenoideNL). Listas distintas para cada momento.
  function casoBobina(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const I = r.de(resuelto ? [2, 5] : [3, 4, 6, 8, 10]), R = r.de(resuelto ? [4, 10] : [2, 5, 6, 8, 12]), N = r.de(resuelto ? [1, 10] : [1, 1, 20, 50]);
      const m = M.espira(I, R / 100, N), k = m.Bpi * 1e6, bien = m.B * 1e6, err = [m.errores.comoHilo * 1e6, m.errores.sinMedio * 1e6, bien / 100];
      if (I === 2 && R === 4 && N === 1) return null;                              // el del ejemplo 3
      return exacto(k, 2) && lejos(bien, v => f(v, 4), ...err) && { tipo, I, R, N, k, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const N = r.de(resuelto ? [200, 400] : [300, 500, 600, 800, 1000]), l = r.de(resuelto ? [20, 40] : [10, 25, 50]), I = r.de(resuelto ? [3, 5] : [0.5, 1, 3, 4]);
      const m = M.solenoideNL(I, N, l / 100), k = m.Bpi * 1e3, n = N / (l / 100);
      const err = [4e-4 * N * I, k / 100, 4e-4 * N * (l / 100) * I];                 // coeficientes de π, en mT
      if (n * I === 2000 || n * I === 4000 || (N === 600 && l === 30)) return null;  // ni el juego, ni la Predice, ni el ejemplo 6
      return exacto(k, 3) && exacto(n, 0) && lejos(k, v => f(v, 5), ...err) && { tipo, N, l, I, n, k, err };
    });
    return elegir(() => {
      const N = r.de(resuelto ? [200, 500] : [400, 800, 1000, 1600]), l = r.de(resuelto ? [20, 50] : [10, 25, 40]), I = r.de(resuelto ? [2, 4] : [0.5, 1.5, 2.5, 5]);
      const k = M.solenoideNL(I, N, l / 100).Bpi * 1e3, amp = v => `${f(v, 2)} A`, err = [I / (l / 100), I * 100, 1 / I];
      if (N === 1500) return null;
      return exacto(k, 3) && lejos(I, amp, ...err) && { tipo, N, l, I, k, bien: I, err, n: N / (l / 100) };
    });
  }

  const espiraSolenoide = {
    id: 'espira-solenoide',
    titulo: 'Espira y solenoide',
    pregunta: '¿Qué cambia cuando el cable se enrolla en muchas vueltas?',
    temas: ['Campo de un conductor recto, una espira y un solenoide'],
    pieza: 'fis-iman',
    aprendizaje: 'En el centro de una espira el campo es μ₀ · I / (2R); dentro de un solenoide largo es μ₀ · n · I: mandan las vueltas por metro.',
    actividad: 'Cambiar la corriente y el número de vueltas de un carrete de alambre y leer su campo.',
    lee: {
      tarjetas: [
        { titulo: 'Enrollar el cable', texto: ['Un cable doblado en un aro cerrado es una espira. Muchas vueltas seguidas sobre un carrete forman un solenoide. Cada vuelta crea su campo, como cualquier cable con corriente, y por dentro del carrete todos apuntan igual.'], dibujo: carreteFig(200, 2, { sinB: true }) },
        { titulo: 'Una espira, de frente', texto: ['Esta es una espira vista de frente; R es su radio. En su centro, el campo atraviesa el aro: sale de la pantalla o entra en ella, según hacia dónde circule la corriente.'],
          dibujo: espiraFig({ cota: 'R' }) },
        { titulo: 'Qué mirar al jugar', texto: ['El carrete mide 20 cm de largo y tiene un sensor en su centro. Cambia la corriente y el número de vueltas, N, y lee el campo. Aquí tampoco se cuenta el campo de la Tierra.'] },
      ],
    },
    ejemplos: EJEMPLOS_BOBINA,
    juega: {
      pieza: 'fis-iman',
      consigna: 'Un carrete de 20 cm con alambre enrollado y una pila. El sensor del centro lee el campo.',
      mision: {
        texto: 'Logra un campo de unos 5 mT con una corriente de 2 A o menos.',
        logrado: val => val.I <= 2 && val.N * val.I === 800,
        bien: 'Listo: unos 5 mT con 400 vueltas y 2 A. ¿Hay otra forma de llegar con más corriente?',
        pista: 'Con poca corriente hacen falta muchas vueltas.',
      },
      voz: '¿Qué sube más el campo: más vueltas o más corriente?',
      leyenda: [
        { s: 'N', t: 'número de vueltas del alambre' },
        { s: 'I', t: 'corriente del alambre, en amperios' },
        { s: 'ℓ', t: 'largo del carrete' },
        { s: BB, t: 'campo en el centro del carrete' },
      ],
      controles: [
        { id: 'I', etiqueta: 'Corriente, I', min: 1, max: 5, paso: 1, inicio: 2, unidad: 'A', decimales: 0 },
        { id: 'N', etiqueta: 'Número de vueltas, N', min: 100, max: 500, paso: 100, inicio: 200, unidad: 'vueltas', decimales: 0 },
      ],
      dibujo: val => carreteFig(val.N, val.I),
      lectura: val => [BB, ` ${mTap(bSol(val.I, val.N, 20))}: crece con las vueltas y con la corriente`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un solenoide de 20 cm tiene 200 vueltas y lleva 2 A. Se aprietan sus mismas 200 vueltas hasta que ocupan 10 cm, sin cambiar la corriente. ¿Qué pasa con el campo en su centro?',
      datos: ['Los dos solenoides son mucho más largos que anchos', 'El sensor sigue en el centro'],
      opciones: [
        { id: 'c', texto: 'Se duplica', correcta: true },
        { id: 'total', texto: 'No cambia: son las mismas vueltas y la misma corriente', error: 'MG-TOTAL',
          siFuera: 'Es cierto que las vueltas y la corriente son las mismas. Pero ahora están más juntas: cerca del sensor hay más vueltas que antes, y cada una aporta su campo.' },
        { id: 'densidad', texto: 'Baja a la mitad: el solenoide es más corto', error: 'MG-DENS',
          siFuera: 'Es cierto que el solenoide mide la mitad. Pero no perdió vueltas: las mismas 200 quedaron más apretadas, y eso sube el campo en vez de bajarlo.' },
        { id: 'cuadrado', texto: 'Se cuadruplica', error: 'MG-CUAD',
          siFuera: 'Es cierto que el campo sube al apretar las vueltas. Pero sube en la misma proporción en que se juntan: el doble de juntas, el doble de campo, no cuatro veces.' },
      ],
      dibujo: dosCarretes('B = ?'),
      revelar: dosCarretes(`B ${mTap(bSol(2, 200, 10))}`),
      coincide: 'Coincide: las mismas vueltas en la mitad del largo son el doble de vueltas por metro, y el campo se duplica.',
    },
    mira: {
      pieza: 'fis-iman',
      datos: { pasos: [
        dosCarretes('B = ?').datos,
        dosCarretes('B = ?').datos,
        dosCarretes(`B ${mTap(bSol(2, 200, 10))}`).datos,
        espiraFig({ cota: 'R' }).datos,
        espiraFig({ cota: 'R' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Lo que cuenta es cuántas vueltas hay en cada metro de carrete. Ese número se llama n: las vueltas, N, entre el largo, ℓ, en metros.', ecuacion: ['n = ', frac('N', 'ℓ'), ' = ', frac('200', '0,2'), ' = 1000 vueltas por metro'] },
        { estado: { paso: 1 }, texto: 'Apretadas en 10 cm, las mismas 200 vueltas dan el doble de vueltas por metro.', ecuacion: ['n = ', frac('200', '0,1'), ' = 2000 vueltas por metro'] },
        { estado: { paso: 2 }, texto: 'Dentro de un solenoide largo, el campo es μ₀ por las vueltas por metro y por la corriente. El ancho del carrete no entra en la cuenta.', ecuacion: [BB, ' = μ₀ · n · I = 4π × ', pot(-7), ' · 2000 · 2 ≈ 5,03 × ', pot(-3), ' T'] },
        { estado: { paso: 3 }, texto: 'Una sola espira de radio R da, en su centro, un campo que crece con la corriente y baja con el radio. Con N vueltas juntas, N veces más.', ecuacion: [BB, ' = ', frac('μ₀ · I', '2R')] },
        { estado: { paso: 4 }, texto: 'El sentido sale de un tramo de la vuelta: pulgar derecho con la corriente, y los dedos cruzan por dentro del aro hacia donde apunta el campo.' },
      ],
    },
    regla: {
      texto: 'En el centro de una espira de radio R, el campo es μ₀ por la corriente entre 2R; con N vueltas juntas, N veces más. Dentro de un solenoide largo, el campo es casi parejo y vale μ₀ por n y por la corriente; n son las vueltas por metro. El sentido lo da la mano derecha en un tramo de la vuelta.',
      ecuacion: [BB, ' = ', frac('μ₀ · N · I', '2R'), SEP, BB, ' = μ₀ · n · I', SEP, 'n = ', frac('N', 'ℓ')],
      condicion: 'la espira es circular y el campo se pide en su centro; el solenoide es mucho más largo que ancho y el campo se pide adentro, lejos de sus extremos.',
      voz: 'En el solenoide mandan las vueltas por metro, no el total.',
      dibujo: carreteFig(200, 2),
    },
    mundo: {
      hecho: 'El imán de un resonador es un solenoide',
      parrafos: [
        'En un resonador magnético de hospital, el paciente entra acostado a un túnel. Alrededor del túnel hay un solenoide: miles de vueltas de alambre con corriente. Los resonadores de 1,5 teslas que usan hospitales de Lima, como el Cayetano Heredia, dan un campo decenas de miles de veces mayor que el de la Tierra.',
        ['Para llegar a tanto campo hacen falta muchísimas vueltas por metro y una corriente grande.',
          { linea: [BB, ' = μ₀ · n · I'] },
          'Por eso el alambre se enrolla en muchas capas, una encima de otra, y lleva más de cien amperios.'],
      ],
      pregunta: {
        texto: 'Un solenoide largo tiene 10 000 vueltas por metro. ¿Qué corriente necesita para dar 1,5 T en su interior? Usa μ₀ ≈ 4π × 10⁻⁷ T·m/A.',
        opciones: [
          { id: 'c', texto: `unos ${f(1.5 / (M.solenoide(1, 10000).B), 0)} A`, correcta: true },
          { id: 'producto', texto: `unos ${f(1.5 * M.solenoide(1, 10000).B, 3)} A`, error: 'MG-DESPEJE',
            siFuera: 'Usar μ₀ y las vueltas por metro está bien, pero la corriente se despeja: el campo se divide entre μ₀ y entre n, no se multiplica por ellos.' },
          { id: 'sin-n', texto: `unos ${sci(1.5 / M.MU0)} A`, error: 'MG-SIN-N',
            siFuera: 'Dividir el campo entre μ₀ está bien, pero falta dividir también entre las 10 000 vueltas por metro: son ellas las que permiten usar menos corriente.' },
        ],
        porque: 'Se despeja la corriente: el campo entre μ₀ y entre n. Es 1,5 entre 4π × 10⁻⁷ y entre 10 000: unos 119 A, más de lo que aguanta un cable de casa.',
      },
      fuente: 'Andina y Ministerio de Salud del Perú: resonadores de 1,5 teslas en los hospitales Cayetano Heredia y María Auxiliadora.',
    },
    resuelve: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm + 900), q = casoBobina(sm % 3, r, true);
        if (q.tipo === 0) {
          const que = q.N === 1 ? 'Una espira circular' : `Una bobina de ${f(q.N)} vueltas juntas`;
          return {
            enunciado: [`${que} de ${f(q.R)} cm de radio lleva ${f(q.I)} A. ¿Cuánto mide el campo en su centro?`],
            datos: [D.bobina, D.cable, D.mu, D.cm, D.uT],
            pasos: [
              { tipo: 'pide', texto: ['Piden el campo ', BB, ' en el centro.'] },
              { tipo: 'datos', texto: `${q.N === 1 ? 'Una vuelta' : `${f(q.N)} vueltas`}, ${f(q.I)} A y un radio de ${f(q.R)} cm, que son ${f(q.R / 100, 2)} m.` },
              { tipo: 'regla', texto: 'El alambre forma un aro y el punto es su centro: va la fórmula de la espira, no la del cable recto. Abajo lleva 2R, sin π.', ecuacion: [BB, ' = ', frac('μ₀ · N · I', '2R')] },
              { tipo: 'cuentas', texto: 'Se reemplaza; el π de μ₀ queda en el resultado:', ecuacion: [BB, ' = ', frac(['4π × ', pot(-7), ` · ${f(q.N)} · ${f(q.I)}`], `2 · ${f(q.R / 100, 2)}`), ' = ', pB(`${sci(q.k * 1e-6)}π T`)] },
              { tipo: 'sentido', texto: `Son ${conPi(q.k, 'μT')}, unos ${f(q.bien, 1)} μT. ${q.N === 1 ? 'Una sola vuelta con pocos amperios da un campo parecido al de la Tierra.' : 'Las vueltas juntas multiplican el campo de una sola.'}` },
            ],
            respuesta: [BB, ' = ', pB(conPi(q.k, 'μT'))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un solenoide de ${f(q.l)} cm de largo tiene ${f(q.N)} vueltas y lleva ${f(q.I)} A. ¿Cuánto mide el campo en su interior?`],
            datos: [D.solenoide, D.n, D.mu, D.cm, D.mT],
            pasos: [
              { tipo: 'pide', texto: ['Piden el campo ', BB, ' dentro del solenoide.'] },
              { tipo: 'datos', texto: `${f(q.N)} vueltas en ${f(q.l)} cm, que son ${f(q.l / 100, 2)} m, y ${f(q.I)} A.` },
              { tipo: 'regla', texto: 'En un solenoide largo, el campo depende de las vueltas por metro, no del total. Primero se halla n.', ecuacion: [BB, ' = μ₀ · n · I', SEP, 'n = ', frac('N', 'ℓ')] },
              { tipo: 'cuentas', texto: `Las vueltas por metro son ${f(q.N)} entre ${f(q.l / 100, 2)}: ${f(q.n)}. Después:`, ecuacion: [BB, ' = 4π × ', pot(-7), ` · ${f(q.n)} · ${f(q.I)} = `, pB(`${sci(q.k * 1e-3)}π T`)] },
              { tipo: 'sentido', texto: `Son ${conPi(q.k, 'mT')}, unos ${f(q.k * Math.PI, 2)} mT: decenas de veces el campo de la Tierra, con un carrete de mesa.` },
            ],
            respuesta: [BB, ' = ', pB(conPi(q.k, 'mT'))],
          };
        }
        return {
          enunciado: [`Un solenoide de ${f(q.N)} vueltas y ${f(q.l)} cm de largo debe dar ${conPi(q.k, 'mT')} en su interior. ¿Qué corriente necesita?`],
          datos: [D.solenoide, D.n, D.mu, D.cm, D.mT],
          pasos: [
            { tipo: 'pide', texto: 'Piden la corriente I del solenoide.' },
            { tipo: 'datos', texto: `${f(q.N)} vueltas en ${f(q.l / 100, 2)} m: ${f(q.n)} vueltas por metro. El campo: ${conPi(q.k, 'mT')}, que son ${sci(q.k * 1e-3)}π T.` },
            { tipo: 'regla', texto: 'De la fórmula del solenoide se despeja la corriente: el campo entre μ₀ y entre las vueltas por metro.', ecuacion: ['I = ', frac(BB, 'μ₀ · n')] },
            { tipo: 'cuentas', texto: 'Los π se cancelan:', ecuacion: ['I = ', frac(`${sci(q.k * 1e-3)}π`, ['4π × ', pot(-7), ` · ${f(q.n)}`]), ' = ', neg(`${f(q.bien)} A`)] },
            { tipo: 'sentido', texto: 'Unos pocos amperios: la corriente de una fuente de laboratorio.' },
          ],
          respuesta: ['I = ', neg(`${f(q.bien)} A`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm), q = casoBobina((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          const que = q.N === 1 ? 'Una espira circular' : `Una bobina de ${f(q.N)} vueltas juntas`;
          return {
            pregunta: [`${que} de ${f(q.R)} cm de radio lleva ${f(q.I)} A. ¿Cuánto mide el campo en su centro?`],
            datos: [D.bobina, D.cable, D.mu, D.cm, D.uT],
            opciones: opciones(conPi(q.k, 'μT'), [
              { id: 'hilo', texto: `${f(q.k, 3)} μT`, valor: q.err[0], error: 'MG-HILO', siFuera: t => `Pasar el radio a metros está bien, pero μ₀ · I entre 2π por la distancia es la fórmula del cable recto. Con ella sale ${t}.` },
              { id: 'sin2', texto: conPi(2 * q.k, 'μT'), valor: q.err[1], error: 'MG-SIN-2', siFuera: t => `Usar la fórmula de la espira está bien, pero abajo va 2R, no R. Sin el 2 sale ${t}.` },
              { id: 'cm', texto: conPi(q.k / 100, 'μT'), valor: q.err[2], error: 'MG-UNID', siFuera: t => `Usar la fórmula de la espira está bien, pero el radio va en metros: ${f(q.R)} cm son ${f(q.R / 100, 2)} m. Con centímetros sale ${t}.` },
            ]),
            solucion: { texto: `Con R = ${f(q.R / 100, 2)} m, y el π de μ₀ en el resultado:`, ecuacion: [BB, ' = ', frac(['4π × ', pot(-7), ` · ${f(q.N)} · ${f(q.I)}`], `2 · ${f(q.R / 100, 2)}`), ' = ', pB(conPi(q.k, 'μT'))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un solenoide de ${f(q.l)} cm de largo tiene ${f(q.N)} vueltas y lleva ${f(q.I)} A. ¿Cuánto mide el campo en su interior?`],
            datos: [D.solenoide, D.n, D.mu, D.cm, D.mT],
            opciones: opciones(conPi(q.k, 'mT'), [
              { id: 'total', texto: conPi(q.err[0], 'mT'), valor: q.err[0], error: 'MG-TOTAL', siFuera: t => `Multiplicar μ₀ por las vueltas y por la corriente está bien, pero van las vueltas por metro: ${f(q.N)} entre ${f(q.l / 100, 2)} m. Con el total sale ${t}.` },
              { id: 'cm', texto: conPi(q.err[1], 'mT'), valor: q.err[1], error: 'MG-UNID', siFuera: t => `Dividir las vueltas entre el largo está bien, pero el largo va en metros: ${f(q.l)} cm son ${f(q.l / 100, 2)} m. Con centímetros sale ${t}.` },
              { id: 'producto', texto: conPi(q.err[2], 'mT'), valor: q.err[2], error: 'MG-INV', siFuera: t => `Pasar el largo a metros está bien, pero las vueltas por metro salen de dividir las vueltas entre el largo, no de multiplicarlos. Así sale ${t}.` },
            ]),
            solucion: { texto: `Son ${f(q.n)} vueltas por metro:`, ecuacion: [BB, ' = 4π × ', pot(-7), ` · ${f(q.n)} · ${f(q.I)} = `, pB(`${sci(q.k * 1e-3)}π T`)] },
          };
        }
        const amp = v => `${f(v, 2)} A`;
        return {
          pregunta: [`Un solenoide de ${f(q.N)} vueltas y ${f(q.l)} cm de largo debe dar ${conPi(q.k, 'mT')} en su interior. ¿Qué corriente necesita?`],
          datos: [D.solenoide, D.n, D.mu, D.cm, D.mT],
          opciones: opciones(q.bien, [
            { id: 'total', valor: q.err[0], error: 'MG-TOTAL', siFuera: t => `Despejar la corriente está bien, pero se divide entre las vueltas por metro, ${f(q.n)}, no entre las ${f(q.N)} vueltas. Con el total sale ${t}.` },
            { id: 'cm', valor: q.err[1], error: 'MG-UNID', siFuera: t => `Despejar la corriente está bien, pero el largo va en metros: ${f(q.l)} cm son ${f(q.l / 100, 2)} m. Con centímetros sale ${t}.` },
            { id: 'invertida', valor: q.err[2], error: 'MG-DESPEJE', siFuera: t => `Usar μ₀ y las vueltas por metro está bien, pero arriba va el campo y abajo, μ₀ por n. Con la división invertida sale ${t}.` },
          ], amp),
          solucion: { texto: `Con ${f(q.n)} vueltas por metro y ${sci(q.k * 1e-3)}π T:`, ecuacion: ['I = ', frac(`${sci(q.k * 1e-3)}π`, ['4π × ', pot(-7), ` · ${f(q.n)}`]), ' = ', neg(amp(q.bien))] },
        };
      },
    },
  };
