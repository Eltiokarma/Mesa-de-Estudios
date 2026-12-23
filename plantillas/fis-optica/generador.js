/* Práctica propia de «Óptica geométrica» (fisica.optica-geometrica), etapa 19: tres tipos por idea (TIPOS_POR_IDEA),
 * del nivel 1 al 3, con las letras, los colores y los datos de la teoría (docs/etapa19/propuesta-fisica.optica-geometrica.md
 * §6). Física local y determinista: la práctica no carga los motores de optica-lente-delgada ni optica-espejo-esferico
 * (la app solo baja este archivo); las mismas fórmulas, rehechas aparte, dan los casos de casos.json (generador.test.js
 * los compara).
 * Colores (los de la teoría): θ₁ y dₒ naranja (o), θ₂ y f turquesa (i), dᵢ y P violeta (f), θc carmín (h); lo demás
 * en tinta.
 * Errores con respaldo: R3 y R5 (la refracción al revés y sin desviarse) de
 * docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md; S7 (alejarse del espejo para verse entero) de
 * docs/investigacion/optica-espejos-esfericos.md; U2 (un prefijo sin pasar: cm por m) de
 * docs/investigacion/fisica-calculo-transversal-ideas-erroneas.md. Los demás son hipótesis de diseño de la propuesta.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fis-optica', UNIDAD = 'fisica.optica-geometrica';
  const PROPUESTA = 'docs/etapa19/propuesta-fisica.optica-geometrica.md';
  const FUENTES = { R3: 'docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md', R5: 'docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md',
    S7: 'docs/investigacion/optica-espejos-esfericos.md', U2: 'docs/investigacion/fisica-calculo-transversal-ideas-erroneas.md' };
  const TIPOS_POR_IDEA = {
    snell: ['rapidez', 'snell-indice', 'snell-sale'],
    'reflexion-total': ['critico-seno', 'critico-indice', 'circulo'],
    'espejo-plano': ['plano-distancia', 'plano-altura', 'plano-rapidez'],
    'espejo-concavo': ['espejo-imagen', 'espejo-convexo', 'espejo-altura'],
    'lente-delgada': ['lente-imagen', 'lente-divergente', 'lente-objeto'],
    fabricante: ['fab-foco', 'fab-potencia', 'fab-suma'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA), TIPOS = IDEAS.flatMap(i => TIPOS_POR_IDEA[i]);
  const IDEA = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, j) => [t, j + 1])));
  // Semillas del papel: una por idea y dos más de nivel 2 y 3.
  const PAPEL = { 'papel-1': 'snell-indice', 'papel-2': 'critico-seno', 'papel-3': 'plano-distancia', 'papel-4': 'espejo-imagen',
    'papel-5': 'lente-imagen', 'papel-6': 'fab-foco', 'papel-7': 'circulo', 'papel-8': 'lente-objeto' };
  const VARIABLES = { 'θ₁': { nombre: 'ángulo del rayo que llega', color: 'o' }, 'θ₂': { nombre: 'ángulo del rayo que pasa', color: 'i' },
    'θc': { nombre: 'ángulo crítico', color: 'h' }, 'dₒ': { nombre: 'distancia del objeto', color: 'o' }, 'dᵢ': { nombre: 'distancia de la imagen', color: 'f' },
    f: { nombre: 'distancia focal', color: 'i' }, P: { nombre: 'potencia', color: 'f' } };
  const SEN = { 16: 0.28, 30: 0.5, 37: 0.6, 45: Math.SQRT1_2, 53: 0.8, 60: Math.sqrt(3) / 2, 74: 0.96 };
  const SEN_TXT = { 16: 'sen 16° = 0,28', 30: 'sen 30° = 1/2', 37: 'sen 37° = 0,6', 45: 'sen 45° ≈ 0,71', 53: 'sen 53° = 0,8', 60: 'sen 60° ≈ 0,87', 74: 'sen 74° = 0,96' };
  const N_TXT = n => (Math.abs(n - 4 / 3) < 1e-9 ? '4/3' : Math.abs(n - 5 / 3) < 1e-9 ? '5/3' : f(n));

  const f = (x, d = 2) => P.formatear(Math.abs(x) < 1e-12 ? 0 : x, d);
  const exacto = (x, d = 2) => Math.abs(Math.round(x * 10 ** d) / 10 ** d - x) <= 1e-9 * Math.max(1, Math.abs(x));
  const igual = x => (exacto(x) ? ' = ' : ' ≈ ');
  const T1 = t => P.v('θ₁', t), T2 = t => P.v('θ₂', t), TC = t => P.v('θc', t), DO = t => P.v('dₒ', t), DI = t => P.v('dᵢ', t), FF = t => P.v('f', t), PP = t => P.v('P', t);
  const D = {
    n: 'Índice de refracción: n = c / v, con c = 300 000 km/s.',
    snell: 'Ley de Snell: n₁ · sen θ₁ = n₂ · sen θ₂, con los ángulos medidos desde la normal.',
    aire: 'Índice del aire: 1.',
    critico: 'Ángulo crítico, hacia un medio de índice menor: sen θc = n₂ / n₁.',
    tan: 'tan 37° = 3/4; tan 53° = 4/3.',
    plano: 'Espejo plano: distancia de la imagen al espejo = distancia del objeto al espejo.',
    mitad: 'Espejo mínimo para verse entero = H/2, con H la altura de la persona.',
    ecu: 'Espejo o lente delgada: 1/f = 1/dₒ + 1/dᵢ.',
    fR: 'Espejo esférico: f = R/2; f es negativa si el espejo es convexo.',
    signos: 'f es negativa en una lente divergente; dᵢ < 0 es una imagen virtual.',
    m: 'Aumento: m = −dᵢ/dₒ = hᵢ/hₒ.',
    fab: 'Fabricante, en el aire: 1/f = (n − 1)(1/R₁ + 1/R₂); R < 0 en una cara cóncava.',
    plana: 'Una cara plana no suma en la ecuación del fabricante.',
    P: 'Potencia: P = 1/f, con f en metros; se mide en dioptrías (D).',
    suma: 'Dos lentes delgadas juntas: sus potencias se suman.',
    cm: '1 cm = 0,01 m.',
  };

  function entradas(rng, tipo) {
    const el = a => rng.elegir(a);
    if (tipo === 'rapidez') return { n: el([1.25, 1.5, 1.6, 2, 2.4, 2.5]) };
    if (tipo === 'snell-indice') { const p = el([[37, 30], [53, 30], [74, 37], [53, 37], [74, 53], [60, 30], [45, 30]]); return { a: p[0], b: p[1] }; }
    if (tipo === 'snell-sale') { const p = el([[1.5, 30], [4 / 3, 37], [1.6, 30], [1.2, 30], [1.6, 37], [1.5, 37], [1.25, 37], [1.5, 16], [2, 16], [2.4, 16]]); return { n: p[0], a: p[1] }; }
    if (tipo === 'critico-seno') { const p = el([[1.25, 1], [2, 1], [2.5, 1], [1.6, 1.2], [2, 1.5], [1.5, 1.2], [2.4, 1.2], [1.5, 1], [1.6, 1], [2, 1.2], [2.5, 1.5]]); return { n1: p[0], n2: p[1] }; }
    if (tipo === 'critico-indice') { const p = el([[37, 1], [53, 1], [30, 1], [53, 4 / 3], [30, 1.2], [37, 1.2]]); return { c: p[0], n2: p[1] }; }
    if (tipo === 'circulo') return { n: el([1.25, 5 / 3]), h: el([1.2, 1.5, 2, 2.4, 3, 4.5, 6]) };
    if (tipo === 'plano-distancia') return { x: el([1.5, 2, 2.5, 3, 4, 5]), y: el([0.5, 0.8, 1, 1.2]), va: el([1, -1]) };
    if (tipo === 'plano-altura') return { H: el([1.5, 1.6, 1.64, 1.7, 1.76, 1.8]), lejos: el([1, 2, 3]) };
    if (tipo === 'plano-rapidez') return { v: el([0.2, 0.3, 0.5, 0.8, 1, 1.5]) };
    if (tipo === 'espejo-imagen' || tipo === 'lente-imagen') return { fv: el([6, 8, 10, 12, 15, 20]), d: el([5, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60]) };
    if (tipo === 'espejo-convexo') return { R: el([20, 30, 40, 60]), d: el([10, 15, 20, 30, 40, 60]) };
    if (tipo === 'espejo-altura') return { fv: el([8, 10, 12, 15, 20]), d: el([10, 12, 15, 18, 20, 24, 30, 36, 40, 60]), h: el([1.5, 2, 2.5, 3, 4, 5]) };
    if (tipo === 'lente-divergente') return { fv: -el([6, 10, 12, 15, 20, 30]), d: el([6, 10, 12, 15, 20, 30, 60]) };
    if (tipo === 'lente-objeto') return { fv: el([6, 8, 10, 12, 15]), m: el([2, 3, 4, 5]) };
    if (tipo === 'fab-foco') { const R1 = el([10, 15, 20, 30, 40]); return { n: el([1.4, 1.5, 1.6, 1.8]), R1, R2: el([R1, R1, 'plana', 20, 30]) }; }
    if (tipo === 'fab-potencia') return { n: el([1.5, 1.6, 1.8]), R: el([10, 20, 25, 40, 50, 60]) * el([1, 1, -1]) };
    return { f1: el([10, 20, 25, 40, 50]), f2: el([20, 25, 40, 50, 100]) * el([1, -1]) };
  }

  // Cada tipo: el enunciado, la pregunta, sus Datos, la solución (un renglón por paso) y los errores con su valor.
  function construir(tipo, c) {
    let correcta, unidad = '', enunciado, pregunta, dec = 2;
    const datos = [], solucion = [], errores = [];
    const paso = (...partes) => solucion.push(partes.flat());
    const error = (id, valor, texto) => { const k = id.split('-')[0]; errores.push({ id, valor, texto, respaldo: FUENTES[k] ? 'documentado' : 'hipotesis', fuente: FUENTES[k] || PROPUESTA }); };
    const inv = R => (R === 'plana' ? 0 : 1 / R);
    if (tipo === 'rapidez') {
      unidad = 'km/s'; dec = 0; datos.push(D.n);
      enunciado = [`Un vidrio especial tiene índice de refracción ${f(c.n)}.`]; pregunta = ['¿Con qué rapidez viaja la luz dentro de él?'];
      correcta = 300000 / c.n;
      paso(`v = 300 000 / ${f(c.n)}${igual(correcta)}${f(correcta, 0)} km/s`);
      error('OG-POR', 300000 * c.n, 'Bien usada la rapidez en el vacío, pero n = c / v: se divide entre el índice, no se multiplica.');
      error('OG-RESTA', 300000 / (c.n + 1), 'Bien dividida la rapidez en el vacío, pero entre n, no entre n + 1.');
      // Con n ≥ 2, «quitarle n» daba una rapidez negativa (auditoría, 23 dic): ahí el error es dividir entre n − 1.
      if (c.n < 1.8) error('OG-MENOS', 300000 * (2 - c.n), 'Bien pensado que la luz va más lenta, pero n no es lo que se le quita: v = c / n.');
      else error('OG-UNO', 300000 / (c.n - 1), 'Bien dividida la rapidez en el vacío, pero entre n, no entre n − 1.');
    } else if (tipo === 'snell-indice') {
      datos.push(D.snell, D.aire, `${SEN_TXT[c.a]}; ${SEN_TXT[c.b]}.`);
      enunciado = ['Un rayo pasa del aire a un plástico. Llega con ', T1(`θ₁ = ${c.a}°`), ' y dentro del plástico forma ', T2(`θ₂ = ${c.b}°`), ' con la normal.'];
      pregunta = ['¿Cuál es el índice de refracción del plástico?'];
      correcta = SEN[c.a] / SEN[c.b];
      paso('n = sen ', T1(`${c.a}°`), ' / sen ', T2(`${c.b}°`), `${igual(correcta)}${f(correcta)}`);
      error('OG-ANGULOS', c.a / c.b, 'Bien comparados los dos ángulos, pero Snell divide sus senos, no los ángulos.');
      error('R3-INVERSA', SEN[c.b] / SEN[c.a], 'Bien usados los dos senos, pero el del aire va arriba: el índice del plástico es mayor que 1.');
      error('OG-SUPERFICIE', Math.cos(c.a * Math.PI / 180) / Math.cos(c.b * Math.PI / 180), 'Bien usada la ley de Snell, pero con los ángulos medidos desde la superficie: van desde la normal.');
    } else if (tipo === 'snell-sale') {
      datos.push(D.snell, D.aire, `${SEN_TXT[c.a]}.`);
      enunciado = [`Un rayo sale de un material de índice ${N_TXT(c.n)} hacia el aire, y llega a la superficie con `, T1(`θ₁ = ${c.a}°`), '.'];
      pregunta = ['¿Cuánto vale el seno del ángulo con que sale al aire?'];
      correcta = c.n * SEN[c.a];
      paso('sen ', T2('θ₂'), ` = ${N_TXT(c.n)} · ${f(SEN[c.a])}${igual(correcta)}${f(correcta)}`);
      error('R3-DIVIDE', SEN[c.a] / c.n, 'Bien usada la ley de Snell, pero el índice del material multiplica: hacia el aire, el rayo se aleja de la normal.');
      error('R5-IGUAL', SEN[c.a], 'Bien leído el seno del ángulo de llegada, pero al cambiar de material el rayo se desvía.');
      error('OG-SUPERFICIE', c.n * Math.cos(c.a * Math.PI / 180), 'Bien multiplicado por el índice, pero el ángulo se mide desde la normal: lleva el seno, no el coseno.');
    } else if (tipo === 'critico-seno') {
      datos.push(D.critico);
      enunciado = [`La luz va de un material de índice ${f(c.n1)} hacia otro de índice ${f(c.n2)}.`];
      pregunta = ['¿Cuánto vale el seno del ángulo crítico?'];
      correcta = c.n2 / c.n1;
      paso('sen ', TC('θc'), ` = ${f(c.n2)} / ${f(c.n1)}${igual(correcta)}${f(correcta)}`);
      error('OG-CRIT-INVERSA', c.n1 / c.n2, 'Bien usados los dos índices, pero el menor va arriba: un seno no pasa de 1.');
      error('OG-CRIT-RESTA', c.n1 - c.n2, 'Bien comparados los dos índices, pero el ángulo crítico los divide, no los resta.');
      error('OG-CRIT-UNO', 1 / c.n1, 'Bien invertido el índice de donde viene la luz, pero el otro material no es aire: también cuenta su índice.');
    } else if (tipo === 'critico-indice') {
      const aire = c.n2 === 1;
      datos.push(D.critico, `${SEN_TXT[c.c]}; cos ${c.c}° = ${f(Math.sqrt(1 - SEN[c.c] ** 2))}.`);
      enunciado = [`La luz que va de un vidrio hacia ${aire ? 'el aire' : `un líquido de índice ${N_TXT(c.n2)}`} tiene un ángulo crítico de `, TC(`${c.c}°`), '.'];
      pregunta = ['¿Cuál es el índice del vidrio?'];
      correcta = c.n2 / SEN[c.c];
      paso('n = ', aire ? '1' : N_TXT(c.n2), ' / sen ', TC(`${c.c}°`), `${igual(correcta)}${f(correcta)}`);
      error('OG-SENO', c.n2 * SEN[c.c], 'Bien usado el seno del ángulo crítico, pero el índice del otro material se divide entre él, no se multiplica.');
      error('OG-COSENO', c.n2 / Math.sqrt(1 - SEN[c.c] ** 2), 'Bien despejado el índice, pero el ángulo crítico se mide desde la normal: lleva el seno, no el coseno.');
      if (!aire) error('OG-CRIT-UNO', 1 / SEN[c.c], 'Bien dividido entre el seno, pero la luz no sale al aire: arriba va el índice del líquido.');
      else error('OG-ANGULO', 90 / c.c, 'Bien comparado con el ángulo rasante, pero se dividen senos, no grados.');
    } else if (tipo === 'circulo') {
      unidad = 'm'; const s = 1 / c.n, tan = s / Math.sqrt(1 - s * s), ang = c.n === 1.25 ? 53 : 37;
      // El ángulo crítico se busca por su seno: sin sen 37° y sen 53° no se llega a la tangente (auditoría, 23 dic).
      datos.push(D.critico, D.aire, `${SEN_TXT[37]}; ${SEN_TXT[53]}.`, D.tan);
      enunciado = [`Una lámpara está a ${f(c.h)} m de profundidad en un estanque con un líquido de índice ${N_TXT(c.n)}.`];
      pregunta = ['¿Qué radio tiene el círculo de la superficie por donde sale su luz?'];
      correcta = c.h * tan;
      paso('sen ', TC('θc'), ` = 1 / ${N_TXT(c.n)} = ${f(s)}, así que `, TC(`θc = ${ang}°`));
      paso(`r = ${f(c.h)} · tan ${ang}°${igual(correcta)}${f(correcta)} m`);
      error('OG-TAN', c.h / tan, 'Bien hallado el ángulo crítico, pero el radio es la profundidad por su tangente, no entre ella.');
      error('OG-SENO', c.h * s, 'Bien hallado el ángulo crítico, pero el radio lleva la tangente, no el seno.');
      error('OG-DIAMETRO', 2 * correcta, 'Bien usada la tangente del ángulo crítico, pero así sale el diámetro: piden el radio.');
    } else if (tipo === 'plano-distancia') {
      unidad = 'm'; datos.push(D.plano);
      const x2 = c.x - c.va * c.y;
      enunciado = [`Estás a ${f(c.x)} m de un espejo plano y ${c.va > 0 ? 'avanzas' : 'retrocedes'} ${f(c.y)} m.`];
      pregunta = ['¿A qué distancia de tu imagen quedas?'];
      correcta = 2 * x2;
      paso(`2 · (${f(c.x)} ${c.va > 0 ? '−' : '+'} ${f(c.y)}) = ${f(correcta)} m`);
      error('OG-ESPEJO', x2, 'Bien hallada tu nueva distancia al espejo, pero la imagen está otro tanto detrás.');
      error('OG-SOLO', 2 * c.x - c.va * c.y, 'Bien doblada la distancia, pero tu imagen también se movió.');
      error('OG-ANTES', 2 * c.x, 'Bien doblada la distancia al espejo, pero la de después de moverte.');
    } else if (tipo === 'plano-altura') {
      unidad = 'm'; datos.push(D.mitad);
      enunciado = [`Una persona de ${f(c.H)} m se para a ${f(c.lejos)} m de un espejo de pared.`];
      pregunta = ['¿Qué altura mínima debe tener el espejo para que se vea entera?'];
      correcta = c.H / 2;
      paso(`${f(c.H)} / 2 = ${f(correcta)} m`);
      error('S7-ENTERO', c.H, 'Bien pensado que la imagen mide lo mismo que la persona, pero el espejo está a medio camino de la imagen y basta la mitad.');
      error('OG-CUARTO', c.H / 4, 'Bien partida la altura, pero en dos, no en cuatro.');
      error('OG-DOBLE', 2 * c.H, 'Bien pensado que la imagen está el doble de lejos, pero eso no dobla la altura del espejo.');
    } else if (tipo === 'plano-rapidez') {
      unidad = 'm/s'; datos.push(D.plano);
      enunciado = [`Una persona está quieta frente a un espejo plano, y el espejo se aleja de ella a ${f(c.v)} m/s.`];
      pregunta = ['¿Con qué rapidez se aleja la imagen de la persona?'];
      correcta = 2 * c.v;
      paso(`Cada segundo crece ${f(c.v)} m la distancia al espejo, y la imagen se va otro tanto: 2 · ${f(c.v)} = ${f(correcta)} m/s`);
      error('OG-IGUAL', c.v, 'Bien pensado que la imagen se mueve, pero se aleja el doble que el espejo.');
      error('OG-MITAD', c.v / 2, 'Bien comparadas las rapideces, pero la imagen va más rápido que el espejo, no más lento.');
      error('OG-CUATRO', 4 * c.v, 'Bien doblada la rapidez, pero una sola vez: la distancia a la imagen es el doble de la distancia al espejo.');
    } else if (['espejo-imagen', 'espejo-convexo', 'lente-imagen', 'lente-divergente'].includes(tipo)) {
      unidad = 'cm'; const fv = tipo === 'espejo-convexo' ? -c.R / 2 : c.fv, espejo = tipo.startsWith('espejo');
      if (Math.abs(c.d - fv) < 1e-9) return null;
      const di = 1 / (1 / fv - 1 / c.d);
      datos.push(D.ecu); if (tipo === 'espejo-convexo') datos.push(D.fR); else if (tipo === 'lente-divergente') datos.push(D.signos);
      enunciado = tipo === 'espejo-convexo' ? ['Un objeto está a ', DO(`${f(c.d)} cm`), ` de un espejo convexo de radio ${f(c.R)} cm.`]
        : ['Un objeto está a ', DO(`${f(c.d)} cm`), ` de ${espejo ? 'un espejo cóncavo' : tipo === 'lente-imagen' ? 'una lente convergente' : 'una lente divergente'} de `, FF(`f = ${f(fv)} cm`), '.'];
      pregunta = ['¿A qué distancia queda su imagen, con su signo?'];
      correcta = di;
      paso('1/', DI('dᵢ'), ` = ${fv < 0 ? `1/(${f(fv)})` : `1/${f(fv)}`} − 1/${f(c.d)}, así que `, DI(`dᵢ${igual(di)}${f(di)} cm`));
      error('OG-SUMA', 1 / (1 / fv + 1 / c.d), 'Bien usada la ecuación, pero al despejar 1/dᵢ se resta 1/dₒ.');
      error('OG-SIGNO', -di, 'Bien despejado 1/dᵢ, pero el signo dice de qué lado queda la imagen.');
      if (tipo === 'espejo-convexo') error('OG-RADIO', 1 / (-1 / c.R - 1 / c.d), 'Bien tomada f negativa, pero f es la mitad del radio.');
      else if (tipo === 'lente-divergente') error('OG-POSITIVA', 1 / (-1 / fv - 1 / c.d), 'Bien usada la ecuación, pero una lente divergente tiene f negativa.');
      else error('OG-RESTA', c.d - fv, 'Bien comparado el objeto con el foco, pero la ecuación usa inversas, no resta distancias.');
    } else if (tipo === 'espejo-altura') {
      unidad = 'cm'; if (Math.abs(c.d - c.fv) < 1e-9) return null;
      const di = 1 / (1 / c.fv - 1 / c.d), m = -di / c.d;
      datos.push(D.ecu, D.m);
      enunciado = [`Una vela de ${f(c.h)} cm está a `, DO(`${f(c.d)} cm`), ' de un espejo cóncavo de ', FF(`f = ${f(c.fv)} cm`), '.'];
      pregunta = ['¿Cuánto mide su imagen, con su signo?'];
      correcta = m * c.h;
      paso(DI(`dᵢ${igual(di)}${f(di)} cm`), `; m = −dᵢ/dₒ${igual(m)}${f(m)}`);
      paso(`hᵢ = ${f(m)} · ${f(c.h)}${igual(correcta)}${f(correcta)} cm`);
      error('OG-SIGNO', -correcta, 'Bien hallado el tamaño, pero el signo dice si la imagen está derecha o invertida.');
      error('OG-AUMENTO', c.h / m, 'Bien usado el aumento, pero multiplica la altura de la vela, no la divide.');
      error('OG-IGUAL', c.h, 'Bien pensado en la vela, pero un espejo curvo cambia el tamaño.');
    } else if (tipo === 'lente-objeto') {
      unidad = 'cm'; datos.push(D.ecu, D.m);
      enunciado = ['Una lente convergente de ', FF(`f = ${f(c.fv)} cm`), ` debe dar en una pantalla una imagen ${c.m} veces más alta que el objeto.`];
      pregunta = ['¿A qué distancia de la lente va el objeto?'];
      correcta = c.fv * (1 + 1 / c.m);
      paso(`En una pantalla, m = −${c.m}: `, DI('dᵢ'), ` = ${c.m} · `, DO('dₒ'), '.');
      paso('1/', FF(f(c.fv)), ` = ${c.m + 1}/(${c.m} · dₒ), así que `, DO(`dₒ${igual(correcta)}${f(correcta)} cm`));
      error('OG-VECES', c.m * c.fv, 'Bien usado el aumento, pero multiplica las distancias del objeto y de la imagen, no a f.');
      error('OG-IMAGEN', c.fv * (1 + c.m), 'Bien halladas las distancias, pero esa es la de la imagen.');
      error('OG-VIRTUAL', c.fv * (1 - 1 / c.m), 'Bien planteada la ecuación, pero en una pantalla la imagen es real: m es negativo.');
    } else if (tipo === 'fab-foco') {
      unidad = 'cm'; const pl = c.R2 === 'plana', s = inv(c.R1) + inv(c.R2);
      datos.push(D.fab); if (pl) datos.push(D.plana);
      enunciado = [`Una lente ${pl ? 'planoconvexa' : 'biconvexa'} de índice ${f(c.n)} tiene ${pl ? `su cara curva de radio ${f(c.R1)} cm` : c.R1 === c.R2 ? `sus dos caras de radio ${f(c.R1)} cm` : `caras de radios ${f(c.R1)} cm y ${f(c.R2)} cm`}.`];
      pregunta = ['¿Cuál es su distancia focal en el aire?'];
      correcta = 1 / ((c.n - 1) * s);
      paso(`1/f = ${f(c.n - 1)} · ${pl ? `1/${f(c.R1)}` : `(1/${f(c.R1)} + 1/${f(c.R2)})`}, así que `, FF(`f${igual(correcta)}${f(correcta)} cm`));
      error('OG-N', 1 / (c.n * s), 'Bien sumadas las inversas de los radios, pero se multiplica por n − 1, no por n.');
      if (pl) error('OG-PLANA', 1 / ((c.n - 1) * 2 / c.R1), 'Bien usado n − 1, pero la cara plana no suma.');
      else error('OG-UNA', 1 / ((c.n - 1) / c.R1), 'Bien usado n − 1, pero las dos caras curvas suman.');
      error('OG-RADIO', pl ? c.R1 : c.R1 / 2, 'Bien pensado en la curva, pero una lente no es un espejo: su foco sale de la ecuación del fabricante.');
    } else if (tipo === 'fab-potencia') {
      unidad = 'D'; const fv = 1 / ((c.n - 1) * 2 / c.R);
      datos.push(D.fab, D.P, D.cm);
      enunciado = [`Una lente ${c.R > 0 ? 'biconvexa' : 'bicóncava'} de índice ${f(c.n)} tiene sus dos caras de radio ${f(Math.abs(c.R))} cm.`];
      pregunta = ['¿Cuál es su potencia en el aire?'];
      correcta = 100 / fv;
      paso(FF(`f${igual(fv)}${f(fv)} cm`), ` = ${f(fv / 100, 4)} m`);
      paso(PP(`P${igual(correcta)}${f(correcta)} D`));
      error('U2-CM', 1 / fv, 'Bien hallado el foco, pero la potencia usa el foco en metros.');
      error('OG-SIGNO', -correcta, 'Bien hallado el tamaño, pero el signo dice si la lente junta o abre la luz.');
      error('OG-N', 100 * c.n * 2 / c.R, 'Bien usadas las dos caras, pero se multiplica por n − 1, no por n.');
    } else {
      unidad = 'cm'; const Pt = 100 / c.f1 + 100 / c.f2;
      if (Math.abs(Pt) < 1e-9) return null;
      datos.push(D.P, D.suma, D.cm);
      enunciado = ['Una lente de ', FF(`f = ${f(c.f1)} cm`), ' se pega a otra de ', FF(`f = ${f(c.f2)} cm`), '.'];
      pregunta = ['¿Cuál es la distancia focal del par?'];
      correcta = 100 / Pt;
      paso(PP(`P = ${f(100 / c.f1)} + (${f(100 / c.f2)})${igual(Pt)}${f(Pt)} D`));
      paso(FF(`f = 1 / ${f(Pt)} m${igual(correcta)}${f(correcta)} cm`));
      error('OG-FOCOS', c.f1 + c.f2, 'Bien juntadas las dos lentes, pero se suman sus potencias, no sus focos.');
      error('OG-MEDIA', (c.f1 + c.f2) / 2, 'Bien combinados los dos focos, pero no se promedian: se suman las potencias.');
      if (c.f2 < 0) error('OG-SIGNO', 100 / (100 / c.f1 - 100 / c.f2), 'Bien sumadas las potencias, pero la de una divergente es negativa.');
      else error('OG-INVERTIR', Pt, 'Bien sumadas las potencias, pero eso es la potencia en dioptrías: falta invertirla.');
    }
    return { correcta, unidad, enunciado, pregunta, datos, solucion, errores, dec };
  }

  function cerrar(rng, semilla, tipo, c) {
    const o = construir(tipo, c);
    if (!o || !Number.isFinite(o.correcta) || Math.abs(o.correcta) < 1e-12) return null;
    // Un seno no pasa de 1, y las imágenes del banco caben en una mesa: entre 2 y 200 cm.
    if (/^snell-sale|critico-seno$/.test(tipo) && o.correcta >= 1) return null;
    if (/^(espejo|lente)-/.test(tipo) && (Math.abs(o.correcta) > 200 || Math.abs(o.correcta) < 1)) return null;
    if (tipo === 'fab-foco' && (o.correcta > 100 || o.correcta < 5)) return null;
    if (tipo === 'fab-suma' && Math.abs(o.correcta) > 200) return null;
    const texto = x => `${exacto(x, o.dec) ? '' : '≈ '}${f(x, o.dec)}${o.unidad ? ` ${o.unidad}` : ''}`;
    const vistos = new Set([texto(o.correcta)]), errores = [];
    for (const e of o.errores) {
      if (!P.enEscala(e.valor, o.correcta, e.id) || Math.abs(e.valor - o.correcta) <= 0.02 * Math.abs(o.correcta)) continue;
      const t = texto(e.valor); if (vistos.has(t)) continue; vistos.add(t);
      errores.push({ id: e.id, valor: e.valor, explicacion: `${e.texto} Así sale ${t}.`, respaldo: e.respaldo, fuente: e.fuente });
    }
    if (errores.length < 3) return null;
    const alternativas = P.armar({ correcta: o.correcta, errores: rng.barajar(errores).slice(0, 4), rng, negativos: true, total: 5, texto });
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    const recorrer = x => { if (Array.isArray(x)) x.forEach(recorrer); else if (x && typeof x === 'object' && x.v) usadas.add(x.v); };
    recorrer([o.enunciado, o.pregunta, o.solucion]);
    return { id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, { ...VARIABLES[k] }])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion,
      respuesta: { valor: o.correcta, unidad: o.unidad }, _datos: { idea: IDEA[tipo], tipo, nivel: NIVEL[tipo], ...c } };
  }

  function generar(semilla, opciones = {}) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    if (o.unidad && o.unidad !== UNIDAD) throw new Error(`${ID}: unidad incompatible: ${o.unidad}`);
    if (o.idea && !TIPOS_POR_IDEA[o.idea]) throw new Error(`${ID}: idea desconocida: ${o.idea}`);
    if (o.tipo && !TIPOS.includes(o.tipo)) throw new Error(`${ID}: tipo desconocido: ${o.tipo}`);
    if (o.idea && o.tipo && IDEA[o.tipo] !== o.idea) throw new Error(`${ID}: tipo e idea incompatibles.`);
    const rng = Azar.crear(`${ID}|${semilla}`), papel = !o.tipo && !o.idea && PAPEL[String(semilla)] ? String(semilla) : null;
    const tipo = o.tipo || (papel ? PAPEL[papel] : rng.elegir(TIPOS_POR_IDEA[o.idea || rng.elegir(IDEAS)]));
    for (let intento = 0; intento < 300; intento++) { const c = entradas(rng, tipo), p = cerrar(rng, semilla, tipo, c); if (p) return p; }
    throw new Error(`${ID}: no se pudo construir ${tipo} con cuatro alternativas distintas.`);
  }
  return { id: ID, titulo: 'Óptica geométrica', generar, TIPOS_POR_IDEA, TIPOS, NIVEL, PAPEL };
});
