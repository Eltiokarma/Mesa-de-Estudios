/* Práctica propia de «Inducción electromagnética» (fisica.induccion-electromagnetica), etapa 19: tres tipos por idea
 * (TIPOS_POR_IDEA), del nivel 1 al 3, con las letras, los colores y los datos de la teoría
 * (docs/etapa19/propuesta-fisica.induccion-electromagnetica.md §5 y §6).
 * Física local y determinista: la práctica no carga el motor de plantillas/induccion (la app solo baja este archivo);
 * las mismas fórmulas, rehechas aparte, dan los casos de casos.json (generador.test.js los compara).
 * Colores: la fem y los voltajes naranja (o), el flujo violeta (f), el campo B turquesa (i), el ángulo θ carmín (h);
 * lo demás en tinta.
 * Errores: U2 (un prefijo sin pasar: cm, cm², ms) de docs/investigacion/fisica-calculo-transversal-ideas-erroneas.md;
 * MG7 a MG10 de docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md; IM-* de
 * docs/investigacion/etapas-17-20/fisica.induccion-electromagnetica.md (de segunda mano: hipótesis); los demás son
 * hipótesis de diseño de la propuesta.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fis-induccion', UNIDAD = 'fisica.induccion-electromagnetica';
  const PROPUESTA = 'docs/etapa19/propuesta-fisica.induccion-electromagnetica.md';
  const UNIDADES = 'docs/investigacion/fisica-calculo-transversal-ideas-erroneas.md';
  const MG = 'docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md';
  const TIPOS_POR_IDEA = {
    flujo: ['flujo', 'flujo-plano', 'flujo-cambio'],
    faraday: ['fem-media', 'fem-campo', 'fem-corriente'],
    lenz: ['sentido-campo', 'iman', 'region'],
    'barra-movil': ['barra-fem', 'barra-corriente', 'barra-fuerza'],
    generador: ['eficaz', 'pico', 'corriente-eficaz'],
    transformador: ['trafo-voltaje', 'trafo-corriente', 'trafo-vueltas'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA), TIPOS = IDEAS.flatMap(i => TIPOS_POR_IDEA[i]);
  const IDEA = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, j) => [t, j + 1])));
  const TEXTO = new Set(['sentido-campo', 'iman', 'region']);
  // Semillas del papel: una por idea y dos más.
  const PAPEL = { 'papel-1': 'flujo-plano', 'papel-2': 'fem-media', 'papel-3': 'sentido-campo', 'papel-4': 'barra-corriente',
    'papel-5': 'eficaz', 'papel-6': 'trafo-corriente', 'papel-7': 'fem-campo', 'papel-8': 'pico' };
  const VARIABLES = { e: { nombre: 'fem o voltaje', color: 'o' }, Phi: { nombre: 'flujo magnético', color: 'f' }, B: { nombre: 'campo magnético', color: 'i' }, th: { nombre: 'ángulo con la normal', color: 'h' } };
  const COS = { 0: 1, 37: 0.8, 53: 0.6, 60: 0.5, 90: 0, 120: -0.5, 127: -0.6, 143: -0.8, 180: -1 }, R2 = Math.SQRT2, PI = 3.14;

  const f = (x, d) => P.formatear(Math.abs(x) < 1e-12 ? 0 : x, d === undefined ? decs(x) : d);
  const decs = x => { const a = Math.abs(x); return a >= 100 ? 1 : a >= 10 ? 2 : a >= 1 || !a ? 3 : Math.min(6, 3 - Math.ceil(Math.log10(a))); };
  const exacto = x => !x || Math.abs(Math.round(x * 10 ** decs(x)) / 10 ** decs(x) - x) <= 1e-9 * Math.abs(x);
  const conU = (x, u) => `${f(x)}${u ? ` ${u}` : ''}`;
  const E = (x, u = 'V') => P.v('e', conU(x, u)), Fi = (x, u = 'Wb') => P.v('Phi', conU(x, u)), Bc = (x, u = 'T') => P.v('B', conU(x, u)), Th = x => P.v('th', `${x}°`);
  const D = {
    flujo: 'Flujo: Φ = B·A·cos θ, con θ el ángulo entre el campo y la normal de la espira.',
    cos: 'cos 37° = 0,8; cos 53° = 0,6; cos 60° = 0,5.',
    obtuso: 'cos 120° = −0,5; cos 127° = −0,6; cos 143° = −0,8; cos 180° = −1.',
    cm2: '1 m² = 10 000 cm².',
    plano: 'El ángulo con la normal y el ángulo con el plano suman 90°.',
    delta: 'Cambio del flujo: ΔΦ = Φ final − Φ inicial.',
    faraday: 'Ley de Faraday: |ε| = N·|ΔΦ|/Δt.',
    ohm: 'Corriente: I = |ε|/R.',
    ms: '1 s = 1000 ms.',
    lenz: 'Ley de Lenz: la corriente inducida hace un campo contra el cambio del flujo.',
    mano: 'Mano derecha: pulgar con el campo de la espira; los dedos giran como su corriente.',
    polos: 'Dos polos iguales se rechazan; dos distintos se atraen.',
    barra: 'Barra que corre en un campo perpendicular: ε = B·ℓ·v.',
    cm: '1 m = 100 cm.',
    fuerzaL: 'Fuerza del campo sobre la barra con corriente: F = B·I·ℓ.',
    eficaz: 'Valor eficaz de una senoide: el pico entre √2.',
    pico: 'Pico de la fem de un generador: ε_máx = N·B·A·ω, con ω = 2π·f.',
    pi: 'π ≈ 3,14.',
    trafo: 'Transformador ideal: V_s/V_p = N_s/N_p.',
    pot: 'Transformador ideal: V_p·I_p = V_s·I_s.',
  };

  function entradas(rng, tipo) {
    const el = xs => rng.elegir(xs);
    switch (tipo) {
      case 'flujo': return { B: el([0.2, 0.4, 0.5, 0.6, 0.8, 1.2]), cm: el([100, 200, 400, 500, 600, 800, 1500, 2500]), th: el([0, 37, 53, 60]) };
      case 'flujo-plano': return { B: el([0.2, 0.4, 0.5, 0.6, 0.8, 1]), A: el([0.1, 0.2, 0.25, 0.4, 0.5, 2]), al: el([37, 53]) };
      case 'flujo-cambio': { const [t0, t1] = el([[0, 120], [0, 127], [0, 143], [37, 127], [53, 143], [60, 180]]); return { B: el([0.2, 0.4, 0.5, 0.6, 0.8, 1]), A: el([0.1, 0.2, 0.25, 0.4, 0.5]), t0, t1 }; }
      case 'fem-media': { const F0 = el([0, 0.1, 0.2, 0.3, 0.4, 0.6]), dF = el([0.1, 0.2, 0.3, 0.5]) * el([1, -1]); return { N: el([10, 20, 50, 100, 200, 400]), F0, F1: +(F0 + dF).toFixed(2), dt: el([0.1, 0.2, 0.25, 0.4, 0.5, 2]) }; }
      case 'fem-campo': return { N: el([100, 200, 250, 400, 500]), cm: el([50, 100, 200, 400, 500]), B0: el([0.1, 0.2, 0.4]), B1: el([0.6, 0.8, 1]), ms: el([20, 40, 50, 100, 200]) };
      case 'fem-corriente': return { N: el([50, 100, 200, 300, 400]), F0: el([0.1, 0.2]), dF: el([0.02, 0.05, 0.1, 0.2]), dt: el([0.05, 0.1, 0.2, 0.5]), R: el([2, 4, 5, 10, 20]) };
      case 'sentido-campo': return { campo: el(['entra', 'sale']), cambio: el(['sube', 'baja']) };
      case 'iman': return { polo: el(['norte', 'sur']), mueve: el(['acerca', 'aleja']) };
      case 'region': return { campo: el(['entra', 'sale']), lugar: el(['entra', 'sale']) };
      case 'barra-fem': return { B: el([0.2, 0.4, 0.5, 0.6, 0.8, 1]), cm: el([10, 20, 25, 30, 40, 50, 80]), v: el([2, 3, 4, 5, 6, 8, 10]) };
      case 'barra-corriente': return { B: el([0.2, 0.4, 0.5, 0.6, 0.8]), cm: el([20, 25, 40, 50]), v: el([2, 4, 5, 8, 10]), R: el([0.5, 1, 2, 4, 5]) };
      case 'barra-fuerza': return { B: el([0.2, 0.4, 0.5, 0.6, 0.8]), cm: el([20, 25, 40, 50]), v: el([2, 4, 5, 8, 10]), R: el([0.5, 1, 2, 4, 5]) };
      case 'eficaz': return { X: el([10, 20, 50, 60, 100, 110, 120, 220, 240, 380]), V: el([1, 0]) };
      case 'pico': return { N: el([50, 100, 200, 250, 500]), B: el([0.1, 0.2, 0.5]), A: el([0.01, 0.02, 0.05, 0.1]), fr: el([5, 10, 20, 50, 60]) };
      case 'corriente-eficaz': return { X: el([50, 100, 110, 120, 200, 220, 240]), R: el([10, 20, 25, 40, 50, 100]) };
      case 'trafo-voltaje': { const np = el([100, 200, 400, 500, 1000, 2000]); return { np, ns: np * el([0.05, 0.1, 0.25, 0.5, 2, 3, 5]), Vp: el([110, 120, 220, 440]) }; }
      case 'trafo-corriente': { const np = el([100, 200, 400, 500, 1000]); return { np, ns: np * el([0.1, 0.25, 0.5, 2, 4, 5]), Vp: el([110, 220, 440]), Ip: el([0.5, 1, 2, 3, 4, 10]) }; }
      default: { const np = el([100, 200, 400, 500, 1000, 1200, 2000]); return { np, ns: np * el([0.05, 0.1, 0.25, 0.5, 2, 4, 5]), Vp: el([110, 220, 440]) }; }
    }
  }

  // Lenz con la normal hacia quien mira: el campo que entra «se aleja» de él (flujo +). Devuelve el sentido de la
  // corriente vista desde la pantalla y hacia dónde va el campo de la espira.
  function lenz(campo, cambio) {
    const sube = cambio === 'sube', propio = sube ? (campo === 'entra' ? 'sale' : 'entra') : campo;
    return { sentido: propio === 'entra' ? 'horario' : 'antihorario', propio };
  }

  function construir(tipo, c) {
    let correcta, unidad = '', enunciado, pregunta, texto = null;
    const datos = [], solucion = [], errores = [];
    const paso = (...partes) => solucion.push(partes.flat());
    const igual = x => (exacto(x) ? ' = ' : ' ≈ ');
    const error = (id, valor, txt, extra = {}) => errores.push(Object.assign({ id, valor, texto: txt,
      respaldo: /^(U2|MG(7|8|9|10))$/.test(id) ? 'documentado' : 'hipotesis', fuente: id === 'U2' ? UNIDADES : /^MG/.test(id) ? MG : PROPUESTA }, extra));
    if (tipo === 'flujo') {
      const A = c.cm / 10000; unidad = 'Wb'; datos.push(D.flujo, D.cos, D.cm2);
      enunciado = [`Una espira de ${f(c.cm, 0)} cm² tiene su normal a `, Th(c.th), ' de un campo de ', Bc(c.B), '.'];
      pregunta = ['¿Cuánto vale el flujo que la atraviesa?'];
      correcta = c.B * A * COS[c.th];
      paso(`A = ${f(c.cm, 0)} cm² = ${f(A)} m²`);
      paso(P.v('Phi', 'Φ'), ` = ${f(c.B)}·${f(A)}·${f(COS[c.th])}${igual(correcta)}`, Fi(correcta));
      error('FL-SIN-COS', c.B * A, 'Bien pasada el área, pero la espira no está de frente: falta el coseno.');
      error('U2', c.B * c.cm / 100 * COS[c.th], 'Bien usado el coseno, pero el área se pasó a metros cuadrados dividiendo entre 100, no entre 10 000.');
      error('IM-07', c.B * A * COS[90 - c.th], 'Bien multiplicado el campo por el área, pero con la normal va el coseno, no el seno.');
      error('FL-DIV', c.B / A * COS[c.th], 'Bien usado el coseno, pero el flujo multiplica el campo por el área, no lo divide.');
    } else if (tipo === 'flujo-plano') {
      const th = 90 - c.al; unidad = 'Wb'; datos.push(D.flujo, D.plano, D.cos);
      enunciado = [`El plano de una espira de ${f(c.A)} m² forma ${c.al}° con las líneas de un campo de `, Bc(c.B), '.'];
      pregunta = ['¿Cuánto vale el flujo que la atraviesa?'];
      correcta = c.B * c.A * COS[th];
      paso(P.v('th', 'θ'), ` = 90° − ${c.al}° = `, Th(th));
      paso(P.v('Phi', 'Φ'), ` = ${f(c.B)}·${f(c.A)}·${f(COS[th])}${igual(correcta)}`, Fi(correcta));
      error('IM-07', c.B * c.A * COS[c.al], `Bien usado el coseno, pero ${c.al}° es el ángulo con el plano; con la normal son ${th}°.`);
      error('FL-SIN-COS', c.B * c.A, 'Bien multiplicado el campo por el área, pero la espira está inclinada: falta el coseno.');
      error('FL-DIV', c.B / c.A * COS[th], 'Bien hallado el ángulo, pero el flujo multiplica el campo por el área, no lo divide.');
      error('FL-MITAD', c.B * c.A / 2, 'Bien multiplicado el campo por el área, pero el factor es el coseno del ángulo con la normal, no un medio.');
    } else if (tipo === 'flujo-cambio') {
      unidad = 'Wb'; datos.push(D.flujo, D.cos, D.obtuso, D.delta);
      const p0 = c.B * c.A * COS[c.t0], p1 = c.B * c.A * COS[c.t1];
      enunciado = [`Una espira de ${f(c.A)} m² está en un campo de `, Bc(c.B), ', con su normal a ', Th(c.t0), ' del campo. Gira hasta que su normal forma ', Th(c.t1), '.'];
      pregunta = ['¿Cuánto cambia el flujo, en valor absoluto?'];
      correcta = Math.abs(p1 - p0);
      paso(P.v('Phi', 'Φ'), ` inicial = ${f(p0)} Wb; `, P.v('Phi', 'Φ'), ` final = ${f(p1)} Wb`);
      paso(P.v('Phi', '|ΔΦ|'), ` = |${f(p1)} − ${f(p0)}|${igual(correcta)}`, Fi(correcta));
      error('FL-UNO', Math.max(p0, p1), 'Bien calculado un flujo, pero se pide su cambio: final menos inicial.');
      error('FL-SUMA', p0 + p1, 'Bien calculados los dos flujos, pero el cambio sale de restarlos, no de sumarlos.');
      error('IM-07', c.B * c.A * Math.abs(COS[Math.abs(90 - c.t1)] - COS[Math.abs(90 - c.t0)]), 'Bien restados los dos flujos, pero con el ángulo de la normal va el coseno, no el seno.');
      error('FL-SIGNO', c.B * c.A * Math.abs(Math.abs(COS[c.t1]) - Math.abs(COS[c.t0])), 'Bien restados los flujos, pero pasada la normal de 90° el flujo cambia de signo: el final es negativo.');
      error('FL-DOBLE', 2 * c.B * c.A, 'Bien visto que el flujo cambia de signo, pero solo se duplica si la espira da media vuelta: de 0° a 180°.');
      error('FL-ANGULO', c.B * c.A * Math.abs(COS[Math.abs(c.t1 - c.t0)]), 'Bien usado el coseno, pero de la diferencia de ángulos no sale el cambio: hay que restar los dos flujos.');
    } else if (tipo === 'fem-media') {
      unidad = 'V'; datos.push(D.faraday, D.delta);
      const dF = Math.abs(c.F1 - c.F0);
      enunciado = [`En una bobina de ${f(c.N, 0)} vueltas, el flujo de cada vuelta pasa de `, Fi(c.F0), ' a ', Fi(c.F1), ` en ${f(c.dt)} s.`];
      pregunta = ['¿Qué fem media se induce?'];
      correcta = c.N * dF / c.dt;
      paso(P.v('Phi', '|ΔΦ|'), ` = ${f(dF)} Wb`);
      paso(P.v('e', '|ε|'), ` = ${f(c.N, 0)}·${f(dF)}/${f(c.dt)}${igual(correcta)}`, E(correcta));
      error('FA-SIN-N', dF / c.dt, 'Bien dividido el cambio entre el tiempo, pero falta multiplicar por las vueltas.');
      error('MG10', c.N * Math.abs(c.F1) / c.dt, 'Bien multiplicado por las vueltas, pero va el cambio del flujo, no el flujo final.');
      error('FA-SIN-T', c.N * dF, 'Bien usado el cambio del flujo, pero falta dividir entre el tiempo.');
      error('FA-SUMA', c.N * (c.F0 + c.F1) / c.dt, 'Bien multiplicado por las vueltas, pero los flujos se restan, no se suman.');
    } else if (tipo === 'fem-campo') {
      unidad = 'V'; datos.push(D.faraday, D.flujo, D.cm2, D.ms);
      const A = c.cm / 10000, dt = c.ms / 1000, dF = (c.B1 - c.B0) * A;
      enunciado = [`Una bobina de ${f(c.N, 0)} vueltas, de ${f(c.cm, 0)} cm² cada una, está de frente a un campo que pasa de `, Bc(c.B0), ' a ', Bc(c.B1), ` en ${f(c.ms, 0)} ms.`];
      pregunta = ['¿Qué fem media se induce?'];
      correcta = c.N * dF / dt;
      paso(P.v('Phi', '|ΔΦ|'), ` = (${f(c.B1)} − ${f(c.B0)})·${f(A)} = ${f(dF)} Wb`);
      paso(P.v('e', '|ε|'), ` = ${f(c.N, 0)}·${f(dF)}/${f(dt)}${igual(correcta)}`, E(correcta));
      error('MG10', c.N * c.B1 * A / dt, 'Bien usado B·A, pero va el cambio del campo, no el campo final.');
      error('U2', c.N * dF / c.ms, 'Bien hallado el cambio del flujo, pero los milisegundos se pasan a segundos.');
      error('FA-SUMA', c.N * (c.B0 + c.B1) * A / dt, 'Bien multiplicado por las vueltas y el área, pero los campos se restan, no se suman.');
    } else if (tipo === 'fem-corriente') {
      unidad = 'A'; datos.push(D.faraday, D.ohm);
      const e = c.N * c.dF / c.dt;
      enunciado = [`En una bobina de ${f(c.N, 0)} vueltas y ${f(c.R, 0)} Ω, el flujo de cada vuelta sube de `, Fi(c.F0), ' a ', Fi(c.F0 + c.dF), ` en ${f(c.dt)} s.`];
      pregunta = ['¿Qué corriente circula?'];
      correcta = e / c.R;
      paso(P.v('e', '|ε|'), ` = ${f(c.N, 0)}·${f(c.dF)}/${f(c.dt)} = `, E(e));
      paso(`I = ${f(e)}/${f(c.R, 0)}${igual(correcta)}${f(correcta)} A`);
      error('FA-SIN-N', c.dF / c.dt / c.R, 'Bien dividido entre la resistencia, pero la fem lleva las vueltas.');
      error('IM-OHM', e * c.R / 100, 'Bien hallada la fem, pero la corriente es la fem entre la resistencia.');
      error('MG10', c.N * (c.F0 + c.dF) / c.dt / c.R, 'Bien dividido entre la resistencia, pero va el cambio del flujo, no el flujo final.');
      error('FA-SIN-T', c.N * c.dF / c.R, 'Bien usado el cambio del flujo, pero falta dividir entre el tiempo.');
    } else if (tipo === 'sentido-campo' || tipo === 'region') {
      datos.push(D.lenz, D.mano);
      const cambio = tipo === 'region' ? (c.lugar === 'entra' ? 'sube' : 'baja') : c.cambio, L = lenz(c.campo, cambio);
      enunciado = tipo === 'region'
        ? [`Una espira cuadrada avanza hacia la derecha y empieza a ${c.lugar === 'entra' ? 'entrar en' : 'salir de'} una región donde el campo `, Bc(c.campo === 'entra' ? 'entra en' : 'sale de', ''), ' la pantalla.']
        : ['El campo de un electroimán ', Bc(`${c.campo === 'entra' ? 'entra en' : 'sale de'}`, ''), ` la pantalla y ${cambio}.`];
      pregunta = ['¿En qué sentido circula la corriente de la espira, mirando la pantalla?'];
      texto = { clave: L.sentido, texto: L.sentido };
      paso(`El flujo que ${c.campo} ${cambio}${tipo === 'region' ? (cambio === 'sube' ? ': cada vez más campo cruza la espira' : ': cada vez menos campo cruza la espira') : ''}.`);
      paso(`La espira hace un campo que ${L.propio}; con el pulgar ${L.propio === 'entra' ? 'entrando' : 'saliendo'}, los dedos giran en sentido ${L.sentido}.`);
      const otro = L.sentido === 'horario' ? 'antihorario' : 'horario';
      error(L.propio === c.campo ? 'IM-06' : 'IM-04', 0, L.propio === c.campo ? 'Bien usada la mano derecha, pero la espira no va contra el campo sino contra su cambio: si el flujo baja, lo acompaña.' : 'Bien pensado el cambio, pero la espira va contra el aumento: su campo va al revés del de afuera.', { clave: otro, opcion: otro });
      error('IM-05', 0, 'El campo no cambia de sentido, pero el flujo cambia, y eso basta para inducir corriente en una espira cerrada.', { clave: 'ninguno', opcion: 'no circula corriente' });
      error('LZ-OSCILA', 0, 'Mientras el flujo cambia hacia el mismo lado, la corriente circula siempre en el mismo sentido.', { clave: 'oscila', opcion: 'cambia de sentido a cada rato' });
    } else if (tipo === 'iman') {
      datos.push(D.lenz, D.polos);
      const acerca = c.mueve === 'acerca', fuerza = acerca ? 'lo repele' : 'lo atrae';
      enunciado = [`El polo ${c.polo} de un imán se ${c.mueve} ${acerca ? 'a' : 'de'} una espira de cobre que cuelga de un hilo.`];
      pregunta = ['¿Qué hace la espira con el imán?'];
      texto = { clave: acerca ? 'repele' : 'atrae', texto: fuerza };
      paso(`Al ${acerca ? 'acercarse' : 'alejarse'} el imán, su flujo en la espira ${acerca ? 'sube' : 'baja'}.`);
      paso(`La espira se opone: le muestra un polo ${acerca ? c.polo : (c.polo === 'norte' ? 'sur' : 'norte')} y ${fuerza}.`);
      error(acerca ? 'LZ-ALREVES' : 'IM-06', 0, acerca ? 'Atraerlo haría subir aún más el flujo: la espira se opone a que se acerque.' : 'La espira no siempre rechaza: se opone al movimiento, y si el imán se va, lo retiene.', { clave: acerca ? 'atrae' : 'repele', opcion: acerca ? 'lo atrae' : 'lo repele' });
      error('IM-05', 0, 'No se tocan, pero el flujo cambia, y en una espira de cobre cerrada eso basta para que haya corriente y fuerza.', { clave: 'nada', opcion: 'ni lo atrae ni lo repele' });
      error('LZ-TOCA', 0, 'Solo cuenta si el flujo cambia, y aquí cambia todo el tiempo que el imán se mueve; la espira actúa mientras dura el movimiento.', { clave: 'cerca', opcion: 'solo actúa cuando el imán la toca' });
    } else if (tipo === 'barra-fem') {
      const L = c.cm / 100; unidad = 'V'; datos.push(D.barra, D.cm);
      enunciado = [`Una barra de ${f(c.cm, 0)} cm corre a ${f(c.v, 0)} m/s sobre dos rieles, en un campo perpendicular de `, Bc(c.B), '.'];
      pregunta = ['¿Qué fem se induce?'];
      correcta = c.B * L * c.v;
      paso(P.v('e', 'ε'), ` = ${f(c.B)}·${f(L)}·${f(c.v, 0)}${igual(correcta)}`, E(correcta));
      error('BA-SIN-L', c.B * c.v, 'Bien multiplicado el campo por la rapidez, pero falta el largo de la barra.');
      error('U2', c.B * c.cm * c.v, 'Bien usada la fórmula, pero el largo va en metros.');
      error('FA-POR', c.B * L / c.v, 'Bien usados el campo y el largo, pero la rapidez multiplica: más rápido barre más área.');
    } else if (tipo === 'barra-corriente' || tipo === 'barra-fuerza') {
      const L = c.cm / 100, e = c.B * L * c.v, I = e / c.R, F = c.B * I * L;
      unidad = tipo === 'barra-corriente' ? 'A' : 'N'; datos.push(D.barra, D.ohm, D.cm); if (unidad === 'N') datos.push(D.fuerzaL);
      enunciado = [`Una barra de ${f(c.cm, 0)} cm corre a ${f(c.v, 0)} m/s sobre dos rieles unidos por ${f(c.R)} Ω, en un campo perpendicular de `, Bc(c.B), '.'];
      pregunta = [unidad === 'A' ? '¿Qué corriente circula?' : '¿Con qué fuerza hay que empujarla para que siga igual de rápido?'];
      paso(P.v('e', 'ε'), ` = ${f(c.B)}·${f(L)}·${f(c.v, 0)} = `, E(e), `; I = ${f(e)}/${f(c.R)} = ${f(I)} A`);
      if (unidad === 'A') {
        correcta = I;
        error('IM-OHM', e * c.R, 'Bien hallada la fem, pero la corriente es la fem entre la resistencia.');
        error('U2', c.B * c.cm * c.v / c.R, 'Bien usado el camino, pero el largo va en metros.');
        error('BA-SIN-L', c.B * c.v / c.R, 'Bien dividido entre la resistencia, pero la fem lleva el largo de la barra.');
        error('BA-FEM', e, 'Bien hallada la fem, pero falta dividirla entre la resistencia.');
        error('U2', e / 10 / c.R, 'Bien usado el camino, pero 1 m = 100 cm: el largo se dividió entre 1000.');
      } else {
        correcta = F;
        paso(`F = ${f(c.B)}·${f(I)}·${f(L)}${igual(F)}${f(F)} N`);
        error('BA-FV', c.B * c.v * L, 'Bien usada F = B·I·ℓ, pero va la corriente, no la rapidez.');
        error('BA-SIN-L', c.B * I, 'Bien hallada la corriente, pero falta el largo de la barra.');
        error('IM-12', F * c.v, 'Bien hallada la fuerza, pero piden la fuerza, no la potencia.');
        error('BA-SIN-R', F * c.R, 'Bien usada F = B·I·ℓ, pero la corriente es la fem entre la resistencia.');
        error('U2', F / 100, 'Bien usado el camino, pero 1 m = 100 cm: el largo se dividió entre 1000.');
      }
    } else if (tipo === 'eficaz') {
      unidad = c.V ? 'V' : 'A'; datos.push(D.eficaz);
      enunciado = [c.V ? 'Una fem alterna senoidal tiene un pico de ' : 'Una corriente alterna senoidal tiene un pico de ', c.V ? E(`${f(c.X, 0)}√2`, 'V') : `${f(c.X, 0)}√2 A`, '.'];
      pregunta = ['¿Cuál es su valor eficaz?'];
      correcta = c.X;
      paso(c.V ? P.v('e', 'ε_ef') : 'I_ef', ` = ${f(c.X, 0)}√2/√2 = ${f(c.X, 0)} ${unidad}`);
      error('AC-PICO', 2 * c.X, 'Bien usado √2, pero el eficaz es menor que el pico: se divide, no se multiplica.');
      error('AC-MITAD', c.X * R2 / 2, 'Bien bajado desde el pico, pero se divide entre √2, no entre 2.');
      error('AC-RAIZ', c.X * R2, 'Bien leído el pico, pero el eficaz es el pico entre √2, no el pico mismo.');
    } else if (tipo === 'pico') {
      unidad = 'V'; datos.push(D.pico, D.pi);
      const w = 2 * PI * c.fr;
      enunciado = [`Una bobina de ${f(c.N, 0)} vueltas, de ${f(c.A)} m², da ${f(c.fr, 0)} vueltas por segundo en un campo de `, Bc(c.B), '.'];
      pregunta = ['¿Cuál es el pico de su fem?'];
      correcta = c.N * c.B * c.A * w;
      paso(`ω = 2·3,14·${f(c.fr, 0)} = ${f(w)} rad/s`);
      paso(P.v('e', 'ε_máx'), ` = ${f(c.N, 0)}·${f(c.B)}·${f(c.A)}·${f(w)}${igual(correcta)}`, E(correcta));
      error('GE-F', c.N * c.B * c.A * c.fr, 'Bien multiplicados N, B y A, pero va ω = 2π·f, no f.');
      error('GE-SIN-N', c.B * c.A * w, 'Bien hallada la rapidez angular, pero falta multiplicar por las vueltas.');
      error('AC-EF', correcta / R2, 'Bien hallado el pico, pero después se dividió entre √2: eso es el eficaz.');
      error('GE-PI', c.N * c.B * c.A * PI * c.fr, 'Bien usada la fórmula, pero ω = 2π·f: falta el 2.');
      error('AC-POR', correcta * R2, 'Bien hallado el pico, pero después se multiplicó por √2: el pico ya es el valor más alto.');
    } else if (tipo === 'corriente-eficaz') {
      unidad = 'A'; datos.push(D.eficaz, 'Con valores eficaces: I_ef = ε_ef/R.');
      enunciado = ['Un generador de fem con pico ', E(`${f(c.X, 0)}√2`, 'V'), ` alimenta una resistencia de ${f(c.R, 0)} Ω.`];
      pregunta = ['¿Cuál es la corriente eficaz?'];
      correcta = c.X / c.R;
      paso(P.v('e', 'ε_ef'), ` = ${f(c.X, 0)} V; I_ef = ${f(c.X, 0)}/${f(c.R, 0)}${igual(correcta)}${f(correcta)} A`);
      error('AC-PICO', c.X * R2 / c.R, 'Bien dividido entre la resistencia, pero va el eficaz, no el pico.');
      error('AC-MITAD', c.X / 2 / c.R, 'Bien dividido entre la resistencia, pero el eficaz es el pico entre √2, no la mitad del eficaz.');
      error('IM-OHM', c.X * c.R / 100, 'Bien hallado el eficaz, pero la corriente es el voltaje entre la resistencia.');
    } else {
      const k = c.ns / c.np, Vs = c.Vp * k; datos.push(D.trafo);
      if (tipo === 'trafo-voltaje') {
        unidad = 'V';
        enunciado = [`Un transformador ideal tiene ${f(c.np, 0)} vueltas en el primario y ${f(c.ns, 0)} en el secundario. Entran `, E(c.Vp), ' alternos.'];
        pregunta = ['¿Qué voltaje sale?'];
        correcta = Vs;
        paso(P.v('e', 'V_s'), ` = ${f(c.Vp, 0)}·${f(c.ns, 0)}/${f(c.np, 0)}${igual(Vs)}`, E(Vs));
        error('TR-INVERSA', c.Vp / k, 'Bien usada la razón de vueltas, pero al revés.');
        error('TR-IGUAL', c.Vp, 'Ese es el voltaje que entra: el de salida cambia con las vueltas.');
        error('TR-MITAD', 0.5 * c.Vp, 'Bien pensado que baja o sube, pero no a la mitad: sigue la razón de vueltas.');
        error('TR-DOBLE', c.Vp * k * k, 'Bien usada la razón de vueltas, pero se aplicó dos veces: una sola vez basta.');
      } else if (tipo === 'trafo-corriente') {
        unidad = 'A'; datos.push(D.pot);
        enunciado = [`Un transformador ideal tiene ${f(c.np, 0)} vueltas en el primario y ${f(c.ns, 0)} en el secundario. El primario recibe `, E(c.Vp), ` y ${f(c.Ip)} A.`];
        pregunta = ['¿Qué corriente sale del secundario?'];
        correcta = c.Ip / k;
        paso(P.v('e', 'V_s'), ` = ${f(c.Vp, 0)}·${f(c.ns, 0)}/${f(c.np, 0)} = `, E(Vs));
        paso(`I_s = ${f(c.Vp, 0)}·${f(c.Ip)}/${f(Vs)}${igual(correcta)}${f(correcta)} A`);
        error('IM-16', c.Ip * k, 'Bien usada la razón de vueltas, pero la corriente va al revés que el voltaje.');
        error('TR-IGUAL', c.Ip, 'Esa es la corriente que entra: lo que se conserva es la potencia.');
        error('TR-MITAD', c.Ip / 2, 'La corriente no siempre queda a la mitad: cambia al revés que la razón de vueltas.');
        error('TR-DOBLE', c.Ip / (k * k), 'Bien usada la razón de vueltas, pero se aplicó dos veces: una sola vez basta.');
      } else {
        unidad = 'vueltas';
        enunciado = [`El primario de un transformador ideal tiene ${f(c.np, 0)} vueltas y recibe `, E(c.Vp), '.'];
        pregunta = ['¿Cuántas vueltas necesita el secundario para dar ', E(Vs), '?'];
        correcta = c.ns;
        paso(`N_s = ${f(c.np, 0)}·${f(Vs)}/${f(c.Vp, 0)} = ${f(c.ns, 0)}`);
        error('TR-INVERSA', c.np * c.Vp / Vs, 'Bien usada la razón de voltajes, pero al revés.');
        error('TR-IGUAL', c.np, 'Con las mismas vueltas saldría el mismo voltaje.');
        error('TR-VOLT', Vs, 'Ese número es el voltaje de salida, no las vueltas: falta multiplicar por la razón Np/Vp.');
      }
    }
    return { correcta, unidad, enunciado, pregunta, datos, solucion, errores, texto };
  }

  function cerrar(rng, semilla, tipo, c) {
    const o = construir(tipo, c);
    let alternativas, respuesta;
    if (o.texto) {
      alternativas = P.armarTexto({ correcta: o.texto, errores: o.errores.map(e => ({ id: e.id, clave: e.clave, texto: e.opcion, explicacion: e.texto, respaldo: e.respaldo, fuente: e.fuente })), rng, total: 4 });
      respuesta = { valor: o.texto.clave, texto: o.texto.texto, unidad: '' };
    } else {
      if (!Number.isFinite(o.correcta) || o.correcta <= 0 || !exacto(o.correcta)) return null;
      if (o.unidad === 'vueltas' && !Number.isInteger(o.correcta)) return null;
      const texto = x => `${exacto(x) ? '' : '≈ '}${f(x)} ${o.unidad}`;
      const vistos = new Set([texto(o.correcta)]), errores = [];
      for (const e of o.errores) {
        if (!P.enEscala(e.valor, o.correcta, e.id) || Math.abs(e.valor - o.correcta) <= 0.02 * Math.abs(o.correcta)) continue;
        const t = texto(e.valor); if (vistos.has(t)) continue; vistos.add(t);
        errores.push({ id: e.id, valor: e.valor, explicacion: `${e.texto} Así sale ${t}.`, respaldo: e.respaldo, fuente: e.fuente });
      }
      if (errores.length < 3) return null;
      alternativas = P.armar({ correcta: o.correcta, errores: rng.barajar(errores).slice(0, 4), rng, total: 5, texto });
      if (alternativas.length < 4) return null;
      respuesta = { valor: o.correcta, unidad: o.unidad };
    }
    const usadas = new Set();
    const recorrer = x => { if (Array.isArray(x)) x.forEach(recorrer); else if (x && typeof x === 'object' && x.v) usadas.add(x.v); };
    recorrer([o.enunciado, o.pregunta, o.solucion]);
    return { id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, { ...VARIABLES[k] }])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion,
      respuesta, _datos: { idea: IDEA[tipo], tipo, nivel: NIVEL[tipo], ...c } };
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
  return { id: ID, titulo: 'Inducción electromagnética', generar, TIPOS_POR_IDEA, TIPOS, NIVEL, PAPEL, TEXTO: [...TEXTO] };
});
