/*
 * Teoría de «Corriente eléctrica y circuitos» (fisica.corriente-y-circuitos), para 5.º de secundaria y preuniversitario.
 * Rehecha el 10 dic 2026 con el método delegado (docs/metodo/unidad/etapa-delegada.md y lecciones-e10-e11.md; propuesta
 * en docs/etapa16/propuesta-fisica.md; Gerson delegó el criterio y revisa después). Segunda unidad de la rama
 * «Electricidad y magnetismo». Usa la carga y el voltaje (diferencia de potencial) de Electrostática y la potencia de
 * Trabajo y energía; todo lo que usa vuelve a ir en Datos.
 *
 * Las seis ideas (los seis ids de antes, en otro orden: serie y paralelo pasa antes de la pila real; REHECHAS_E6 en
 * nucleo/avance.js, marca prediccionCIR):
 *   1 `no-se-gasta` «Corriente antes y después del foco» una linterna abierta: pilas, interruptor, foco y un amperímetro.
 *   2 `ohm-resistividad` «Ley de Ohm y resistividad» ... un alambre de nicromo estirado sobre una regla, con sus medidores.
 *   3 `serie-paralelo` «Serie y paralelo» .............. los focos de una maqueta, uno tras otro o lado a lado.
 *   4 `fem-y-medidores` «La pila real y sus medidores» . un portapilas de cuatro pilas con voltímetro y amperímetro.
 *   5 `kirchhoff` «Las reglas de Kirchhoff» ............ un nudo de tres cables y una linterna con una pila al revés.
 *   6 `potencia-joule` «Potencia y efecto Joule» ....... dos focos con su placa y un hervidor.
 * Objetos y esquemas: pieza fis-electrico (nucleo/kit/piezas/fis-electrico.js), dibujos de prueba (data-prueba).
 * Laboratorio: la mesa 3D «El tablero de los focos» (fis-tablero-3d, nucleo/circuitos3d.js con el motor de
 *   plantillas/circuitos-cc; Mesa 6, 17 dic 2026) va primera; después, «Focos en serie o en paralelo».
 *
 * Letras (propuesta §5; campo `letras`): I la corriente; Q la carga que pasa (aviso en «Lee» 1: en Temperatura y calor,
 * Q era el calor); t el tiempo; V el voltaje entre dos puntos; ε la fem; R la resistencia (R_eq la equivalente, R_0 la
 * de referencia); r la resistencia interna; ρ la resistividad; L el largo y A el área del alambre (aviso: A es también el
 * símbolo del ampere); J la densidad de corriente (aviso: J es también el joule); n los electrones libres por metro
 * cúbico; e la carga de un electrón; v_d la rapidez de deriva; N un número de electrones; α el coeficiente de
 * temperatura; ΔT el cambio de temperatura; P la potencia (como en Trabajo y energía); E la energía.
 * COLORES (un color por magnitud, molde §5b; prueba en corriente-y-circuitos.test.js): I carmín (c-h), V y ε naranja
 *   (c-o), R, r y R_eq turquesa (c-i), P violeta (c-f). Q, t, E, ρ, L, A, J, n, e, v_d, N, α y ΔT en tinta (la respuesta
 *   en tinta va en negrita). Sin verde: P va junto a V y a I (P = V · I), y el verde no puede ir junto al naranja ni al
 *   carmín (antes P era verde).
 * Unidades con su nombre: ampere (A), voltio (V), ohmio (Ω), coulomb (C), watt (W) y kilowatt hora (kWh).
 * Modelo: cables sin resistencia, medidores ideales y resistencias que no cambian al calentarse, salvo que se diga.
 * Errores: C1, C2, C3, C7, C10 y C11 con respaldo (docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md:
 *   Engelhardt y Beichner 2004; Periago y Bohigas 2005) y PR4 (fisica-calculo-transversal-ideas-erroneas.md); los CI-*
 *   son hipótesis de diseño (propuesta §4).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // nucleo/circuitos3d.js arma las escenas de la mesa 3D «El tablero de los focos» (Mesa 6) con el motor de circuitos;
  // en la app llega por `requiere` (window.Circuitos3D, después de window.MotorCircuito).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/circuitos3d.js')) : fabrica(root.Kit, root.Circuitos3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, C3) {
  'use strict';
  // Cuatro cifras van juntas (2000 W, como en los ejemplos escritos a mano); desde cinco, con espacio (18 000 C).
  const f = (n, d = 2) => Kit.formatear(n, d).replace(/^([−-]?\d)[\s\u00a0\u202f](\d{3})(?=,|$)/, '$1$2');
  function azar(sm) {
    let q = (sm * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = arr => arr[Math.floor(r() * arr.length)];
    return r;
  }
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  // Potencias de diez con superíndices de verdad: 5 × 10²⁰, 1,6 × 10⁻¹⁹.
  const SUPER = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = e => String(e).split('').map(ch => SUPER[ch]).join('');
  // Un valor con su unidad, como lo lee el alumno: notación científica si es muy grande o muy chico, y «unos» si el
  // número que se escribe está redondeado (lecciones e10-e11, 15: la opción dice el valor exacto de su error).
  function valor(x, un, d = 2) {
    const ax = Math.abs(x), u = un ? ` ${un}` : '';
    if (ax !== 0 && (ax >= 1e5 || ax < 0.01)) {
      let e = Math.floor(Math.log10(ax) + 1e-9), m = x / 10 ** e;
      if (Math.abs(+m.toFixed(2)) >= 10) { m /= 10; e += 1; }
      return `${exacto(m, 2) ? '' : 'unos '}${f(m, 2)} × 10${sup(e)}${u}`;
    }
    return `${exacto(x, d) ? '' : 'unos '}${f(x, d)}${u}`;
  }
  // Opciones de «Ahora tú»: la correcta y tres errores con valor distinto (la app las baraja). Cada siFuera recibe el
  // texto de su alternativa: así la explicación dice exactamente el valor que ese error produce.
  function opciones(correcta, distractores, fmt) {
    const bien = fmt(correcta), vistos = new Set([bien]);
    const ops = [{ id: 'c', texto: bien, correcta: true }];
    for (const d of distractores) {
      if (!d || !Number.isFinite(d.valor)) continue;
      const t = fmt(d.valor);
      if (vistos.has(t)) continue;
      vistos.add(t);
      ops.push({ id: d.id, texto: t, error: d.error, valor: d.valor, siFuera: d.siFuera(t) });
    }
    return ops.slice(0, 4);
  }
  // Ningún distractor a menos del 2 % de la correcta, y todos distintos entre sí con el formato que se ve.
  const lejos = (bien, fmt, ...vs) => vs.every(v => Number.isFinite(v) && Math.abs(v - bien) > 0.02 * Math.abs(bien || 1))
    && new Set([bien, ...vs].map(fmt)).size === vs.length + 1;
  const elegir = fn => { for (let i = 0; i < 4000; i++) { const c = fn(); if (c) return c; } throw new Error('corriente-y-circuitos: sin caso'); };
  const SEP = '   ·   ';

  // ---- Letras con su color (un color por magnitud) ----
  const c = (col, t) => ({ v: `c-${col}`, t });
  const sub = (b, i) => ({ sub: [b, i] });
  const II = c('h', 'I'), VV = c('o', 'V'), EE = c('o', 'ε'), RR = c('i', 'R'), RI = c('i', 'r'), PP = c('f', 'P');
  const REQ = sub(RR, 'eq'), R1 = sub(RR, '1'), R2 = sub(RR, '2'), R3 = sub(RR, '3'), R0 = sub(RR, '0');
  const I1 = sub(II, '1'), I2 = sub(II, '2'), I3 = sub(II, '3'), V1 = sub(VV, '1'), V2 = sub(VV, '2'), E1 = sub(EE, '1'), E2 = sub(EE, '2');
  const VD = sub('v', 'd');
  const neg = l => ({ negrita: [l] });
  const frac = (a, b) => ({ frac: [a, b] });
  const cuad = x => ({ sup: [x, '2'] });
  const diez = e => ({ sup: ['10', e] });
  const pI = t => c('h', t), pV = t => c('o', t), pR = t => c('i', t), pP = t => c('f', t);
  const FIG = (datos, estado = {}) => ({ pieza: 'fis-electrico', datos, estado });
  const E_CARGA = 1.6e-19, N_CU = 8.5e28;

  // ---- Datos de la unidad (contrato, punto 13): herramientas, no el paso hecho ----
  const D = {
    corr: ['Corriente: ', II, ' = ', frac('Q', 't'), ', la carga que pasa entre el tiempo'],
    ampere: '1 A = 1 C/s',
    mA: '1 mA = 0,001 A',
    min: '1 min = 60 s',
    hora: '1 h = 3600 s',
    e: 'Carga de un electrón: e = 1,6 × 10⁻¹⁹ C',
    J: ['Densidad de corriente: J = ', frac(II, 'A'), ', con A el área del corte del cable'],
    mm2: '1 mm² = 10⁻⁶ m²',
    deriva: [II, ' = n · e · A · ', VD, ', con ', VD, ' la rapidez de deriva'],
    cobre: 'Cobre: n = 8,5 × 10²⁸ electrones libres por m³',
    serieI: 'En un camino sin desvíos, la corriente es la misma en todos sus puntos',
    area: 'En una gráfica de corriente contra tiempo, la carga es el área bajo la línea',
    micro: '1 μC = 10⁻⁶ C',
    ohm: ['Ley de Ohm: ', VV, ' = ', II, ' · ', RR],
    rho: [RR, ' = ρ · ', frac('L', 'A'), ', con L el largo y A el área del corte'],
    nicromo: 'Nicromo: ρ = 1,1 × 10⁻⁶ Ω·m',
    rhoCu: 'Cobre: ρ = 1,7 × 10⁻⁸ Ω·m',
    circulo: 'Área de un círculo de diámetro d: π · d² / 4',
    temp: [RR, ' = ', R0, ' · (1 + α · ΔT), con ', R0, ' la resistencia antes de calentar'],
    alfaCu: 'Cobre: α = 0,004 por °C',
    serie: ['En serie: ', REQ, ' = ', R1, ' + ', R2, '; la misma corriente en todas'],
    paralelo: ['En paralelo: ', frac('1', REQ), ' = ', frac('1', R1), ' + ', frac('1', R2), '; el mismo voltaje en todas'],
    fem: ['Pila real: ', VV, ' = ', EE, ' − ', II, ' · ', RI, ', con ', RI, ' la resistencia interna'],
    femI: [II, ' = ', frac(EE, [RR, ' + ', RI])],
    medidores: 'Medidores ideales: el amperímetro no tiene resistencia; por el voltímetro no pasa corriente',
    nudos: 'Regla de nudos: las corrientes que entran a un nudo suman lo mismo que las que salen',
    mallas: ['Regla de mallas: en un camino cerrado, la suma de las fem = la suma de los ', II, ' · ', RR],
    opuesta: 'Una fem que empuja en contra del recorrido se resta',
    pot: ['Potencia: ', PP, ' = ', VV, ' · ', II],
    potR: [PP, ' = ', cuad(II), ' · ', RR, ' = ', frac(cuad(VV), RR)],
    energia: ['Energía: E = ', PP, ' · t'],
    kwh: '1 kWh = 1000 W durante 1 h = 3,6 × 10⁶ J',
    kw: '1 kW = 1000 W',
    agua: 'Agua: unos 4180 J para subir 1 °C a cada kilogramo',
    calentar: 'Energía para calentar: E = m · c · ΔT, con c = 4180 J/(kg·°C) para el agua',
    placa: 'La placa de un aparato dice su potencia cuando recibe el voltaje de la placa',
  };

  // =====================================================================================================================
  // Idea 1: la corriente antes y después del foco. Una linterna abierta (pilas de 1,5 V, interruptor y foco) con un amperímetro antes
  // del foco. En el juego, cada pila hace pasar 0,3 A por el foco (modelo: foco de 5 Ω que no cambia). Se reserva: qué
  // marca un segundo amperímetro puesto después del foco (Predice; C2 y C3 de Engelhardt y Beichner 2004).
  // =====================================================================================================================
  const I_LINT = val => (val.int === 'cerrado' ? 0.3 * val.n : 0);
  const linterna = (n, o = {}) => FIG(Object.assign({ estilo: 'objeto', linterna: true, fuente: { n, rotulo: n === 1 ? '1 pila' : `${n} pilas` },
    serie: [{ tipo: 'A', lectura: o.antes }, { tipo: 'foco', brillo: o.brillo || 0 }].concat(o.despues ? [{ tipo: 'A', lectura: o.despues }] : []),
    interruptor: o.abierto ? 'abierto' : 'cerrado' }, o.mas));
  const cuenta = (t, Q) => ({ textos: [{ x: 184, y: 138, t: `t = ${f(t)} s`, ancla: 'middle' }, { x: 184, y: 157, t: `Q = ${f(Q)} C`, ancla: 'middle', peso: 600 }] });
  const GRAF_IT = { escena: 'grafica', x: { max: 6, paso: 1, nombre: 't (s)', color: null }, y: { max: 3, paso: 1, nombre: 'I (A)', color: 'h' },
    rectas: [{ puntos: [[0, 2], [4, 2], [6, 0]], color: 'h' }] };

  // Ejemplos de la idea 1. Cuentas rehechas aparte en corriente-y-circuitos.test.js: 0,5·40; 15/10; 60/2; 0,25; 6/2;
  // 0,2·300; 3,2/1,6e-19; 5·3600; 4/2,5e-6; 3/0,5; 0,8·100/1,6e-19; 2·4 + 2·2/2; 3,4/(8,5e28·1,6e-19·1e-6); 4e-6·50; 6,8
  // y cuatro veces la rapidez. Letras de nivel 3: C, A, E, B, D. Las alternativas se nombran por su valor.
  const EJEMPLOS_CORR = [
    { nivel: 1, titulo: 'La carga que pasa',
      enunciado: ['Por el foco de una linterna pasan 0,5 A durante 40 s. ¿Cuánta carga pasa por el foco en ese tiempo?'],
      datos: [D.corr, D.ampere],
      solucion: [{ texto: 'La corriente dice cuántos coulombs pasan cada segundo. Se despeja la carga y se multiplica por el tiempo:', ecuacion: ['Q = ', II, ' · t = 0,5 · 40 = ', neg('20 C')] }],
      respuesta: ['Q = ', neg('20 C')] },
    { nivel: 1, titulo: 'La corriente de un cable',
      enunciado: ['Por un punto de un cable pasan 15 C de carga en 10 s. ¿Cuál es la corriente?'],
      datos: [D.corr, D.ampere],
      solucion: [{ texto: 'Se divide la carga entre el tiempo que tarda en pasar:', ecuacion: [II, ' = ', frac('Q', 't'), ' = ', frac('15', '10'), ' = ', pI('1,5 A')] }],
      respuesta: [II, ' = ', pI('1,5 A')] },
    { nivel: 1, titulo: 'Cuánto tarda en pasar',
      enunciado: ['Por un motor pequeño pasan 2 A. ¿En cuánto tiempo pasan 60 C?'],
      datos: [D.corr, D.ampere],
      solucion: [{ texto: 'Pasan 2 C cada segundo. Se despeja el tiempo:', ecuacion: ['t = ', frac('Q', II), ' = ', frac('60', '2'), ' = ', neg('30 s')] }],
      respuesta: ['t = ', neg('30 s')] },
    { nivel: 1, titulo: 'Del otro lado del foco',
      figura: FIG({ estilo: 'esquema', fuente: { rotulo: 'pila' }, serie: [{ tipo: 'A', lectura: '0,25 A' }, { tipo: 'foco', brillo: 0.4 }, { tipo: 'A', lectura: '? A' }] }),
      enunciado: ['Un amperímetro, puesto antes de un foco encendido, marca 0,25 A. ¿Qué marca otro amperímetro puesto después del foco, en el mismo cable?'],
      datos: [D.serieI],
      solucion: [{ texto: 'El cable no tiene desvíos: toda la carga que entra al foco sale de él. El foco gasta energía, no carga.', ecuacion: [sub(II, 'después'), ' = ', sub(II, 'antes'), ' = ', pI('0,25 A')] }],
      respuesta: [II, ' = ', pI('0,25 A')] },
    { nivel: 1, titulo: 'Corriente por cada milímetro cuadrado',
      enunciado: ['Por un cable de 2 mm² de área de corte pasan 6 A. ¿Cuál es la densidad de corriente, en A/mm²?'],
      datos: [D.J],
      solucion: [{ texto: 'La densidad de corriente reparte la corriente en el área del corte:', ecuacion: ['J = ', frac(II, 'A'), ' = ', frac('6', '2'), ' = ', neg('3 A/mm²')] }],
      respuesta: ['J = ', neg('3 A/mm²')] },
    { nivel: 2, titulo: 'Miliamperes y minutos',
      enunciado: ['Un foquito led deja pasar 200 mA. Queda encendido 5 minutos. ¿Cuánta carga pasó por él?'],
      datos: [D.corr, D.mA, D.min],
      solucion: [
        { texto: 'Primero, todo a amperes y segundos: 200 mA son 0,2 A y 5 min son 300 s.' },
        { texto: 'Con esas unidades, la carga sale en coulombs:', ecuacion: ['Q = ', II, ' · t = 0,2 · 300 = ', neg('60 C')] },
      ],
      respuesta: ['Q = ', neg('60 C')] },
    { nivel: 2, titulo: 'Contar electrones',
      enunciado: ['Por un cable pasan 3,2 C de carga. ¿Cuántos electrones son?'],
      datos: [D.e],
      solucion: [
        { texto: 'Cada electrón lleva una carga muy chica, e. El número de electrones es la carga total entre la de uno:', ecuacion: ['N = ', frac('Q', 'e'), ' = ', frac('3,2', ['1,6 × ', diez('−19')])] },
        { texto: '3,2 entre 1,6 da 2, y dividir entre 10⁻¹⁹ es multiplicar por 10¹⁹:', ecuacion: ['N = ', neg('2 × 10¹⁹ electrones')] },
      ],
      respuesta: ['N = ', neg('2 × 10¹⁹ electrones')] },
    { nivel: 2, titulo: 'La batería del celular',
      figura: FIG({ escena: 'aparatos', aparatos: [{ tipo: 'pila', titulo: 'batería', placa: ['5000 mAh'] }] }),
      enunciado: ['La batería de un celular dice 5000 mAh: puede entregar 5000 mA durante 1 hora. ¿Cuánta carga es, en coulombs?'],
      datos: [D.corr, D.mA, D.hora],
      solucion: [
        { texto: 'El «mAh» es corriente por tiempo: una carga. Se pasa a amperes y segundos: 5000 mA son 5 A y 1 h son 3600 s.' },
        { texto: 'La carga es la corriente por el tiempo:', ecuacion: ['Q = ', II, ' · t = 5 · 3600 = ', neg('18 000 C')] },
      ],
      respuesta: ['Q = ', neg('18 000 C')] },
    { nivel: 2, titulo: 'Densidad en amperes por metro cuadrado',
      enunciado: ['Por un cable de 2,5 mm² pasan 4 A. ¿Cuál es la densidad de corriente, en A/m²?'],
      datos: [D.J, D.mm2],
      solucion: [
        { texto: 'El área va en metros cuadrados: 2,5 mm² son 2,5 × 10⁻⁶ m².' },
        { texto: 'Se divide la corriente entre esa área:', ecuacion: ['J = ', frac('4', ['2,5 × ', diez('−6')]), ' = ', neg('1,6 × 10⁶ A/m²')] },
      ],
      respuesta: ['J = ', neg('1,6 × 10⁶ A/m²')] },
    { nivel: 2, titulo: 'Un cable grueso y otro delgado',
      figura: FIG({ escena: 'alambres', alambres: [{ largo: 0.6, area: 2, titulo: 'tramo grueso: 2 mm²', abajo: 'pasan 3 A' }, { largo: 0.6, area: 0.5, titulo: 'tramo delgado: 0,5 mm²', abajo: 'pasan 3 A; J = ?' }] }),
      enunciado: ['Un cable de 2 mm² está unido, uno tras otro, a un cable de 0,5 mm². Por los dos pasan 3 A. ¿Cuál es la densidad de corriente en el tramo delgado, en A/mm²?'],
      datos: [D.J, D.serieI],
      solucion: [
        { texto: 'No hay desvíos: por el tramo delgado pasan los mismos 3 A que por el grueso.' },
        { texto: 'La misma corriente se aprieta en menos área:', ecuacion: ['J = ', frac(II, 'A'), ' = ', frac('3', '0,5'), ' = ', neg('6 A/mm²')] },
      ],
      respuesta: ['J = ', neg('6 A/mm²')] },
    { nivel: 3, titulo: 'Electrones por un foco',
      enunciado: ['Por un foco pasan 0,8 A. ¿Cuántos electrones lo atraviesan en 1 minuto y 40 segundos?'],
      alternativas: ['5 × 10¹⁸ electrones', '1,28 × 10⁻¹⁷ electrones', '5 × 10²⁰ electrones', '80 electrones', '7 × 10²⁰ electrones'],
      datos: [D.corr, D.e, D.min],
      solucion: [
        { texto: 'El tiempo, en segundos: 60 + 40 = 100 s. La carga que pasa es la corriente por el tiempo:', ecuacion: ['Q = ', II, ' · t = 0,8 · 100 = 80 C'] },
        { texto: 'Esa carga, entre la de un electrón, da cuántos son:', ecuacion: ['N = ', frac('80', ['1,6 × ', diez('−19')]), ' = ', neg('5 × 10²⁰ electrones')] },
        { texto: '5 × 10¹⁸ electrones olvida el tiempo; 1,28 × 10⁻¹⁷ electrones multiplica por e en vez de dividir; 80 electrones da los coulombs sin contar electrones; 7 × 10²⁰ electrones toma 1 minuto y 40 segundos como 140 s.' },
      ],
      respuesta: [neg('C'), ', 5 × 10²⁰ electrones'] },
    { nivel: 3, titulo: 'La carga en una gráfica',
      figura: FIG(GRAF_IT),
      enunciado: ['La gráfica muestra la corriente por un cable: 2 A durante 4 s y, después, baja parejo hasta cero en 2 s más. ¿Cuánta carga pasó en los 6 s?'],
      alternativas: ['10 C', '12 C', '8 C', '2 C', '5 C'],
      datos: [D.area, 'Área de un triángulo: base por altura entre 2'],
      solucion: [
        { texto: 'Con corriente fija, la carga es corriente por tiempo: el rectángulo de 4 s de base y 2 A de alto.', ecuacion: ['2 · 4 = 8 C'] },
        { texto: 'Mientras baja, la carga es el triángulo de 2 s de base y 2 A de alto. Se suman las dos áreas:', ecuacion: ['Q = 8 + ', frac('2 · 2', '2'), ' = 8 + 2 = ', neg('10 C')] },
        { texto: '12 C toma el rectángulo entero de 6 s; 8 C olvida la bajada; 2 C cuenta solo la bajada; 5 C divide toda el área entre 2.' },
      ],
      respuesta: [neg('A'), ', 10 C'] },
    { nivel: 3, titulo: 'Qué tan rápido avanzan',
      enunciado: ['Por un cable de cobre de 1 mm² de área de corte pasan 3,4 A. ¿A qué rapidez avanzan, en promedio, sus electrones libres?'],
      alternativas: ['3 × 10¹¹ mm/s', '2,5 × 10⁻⁷ mm/s', '2,5 × 10⁻⁴ mm/s', '250 mm/s', '0,25 mm/s'],
      datos: [D.deriva, D.cobre, D.e, D.mm2],
      solucion: [
        { texto: 'Se despeja la rapidez de deriva, con el área en metros cuadrados: 1 mm² es 10⁻⁶ m².', ecuacion: [VD, ' = ', frac('3,4', ['8,5 × ', diez('28'), ' · 1,6 × ', diez('−19'), ' · ', diez('−6')])] },
        { texto: 'El denominador vale 13 600. La rapidez sale en metros por segundo:', ecuacion: [VD, ' = ', frac('3,4', '13 600'), ' = 2,5 × ', diez('−4'), ' m/s'] },
        { texto: 'Se pasa a milímetros por segundo: cada metro son 1000 mm.', ecuacion: [VD, ' = ', neg('0,25 mm/s')] },
        { texto: '3 × 10¹¹ mm/s es la rapidez de la luz, la de la señal; 2,5 × 10⁻⁷ mm/s deja el área en 1 m²; 2,5 × 10⁻⁴ mm/s no pasa de m/s a mm/s; 250 mm/s toma 1 mm² como 10⁻⁹ m².' },
      ],
      respuesta: [neg('E'), ', 0,25 mm/s'] },
    { nivel: 3, titulo: 'Una carga que da vueltas',
      enunciado: ['Una bolita con 4 μC de carga gira en un círculo y da 50 vueltas cada segundo. ¿Qué corriente media representa su paso por un punto del círculo?'],
      alternativas: ['8 × 10⁻⁵ mA', '0,2 mA', 'unos 1,26 mA', '200 mA', '4 × 10⁻³ mA'],
      datos: [D.corr, D.micro, D.mA],
      solucion: [
        { texto: 'En 1 s, la bolita pasa 50 veces por el punto: por ahí pasan 50 veces sus 4 μC.', ecuacion: ['Q = 50 · 4 × ', diez('−6'), ' = 2 × ', diez('−4'), ' C'] },
        { texto: 'Esa carga pasa en 1 s, y se pasa a miliamperes:', ecuacion: [II, ' = ', frac('Q', 't'), ' = 2 × ', diez('−4'), ' A = ', pI('0,2 mA')] },
        { texto: '8 × 10⁻⁵ mA divide la carga entre las vueltas; unos 1,26 mA multiplica además por 2π; 200 mA toma el μC como milésima; 4 × 10⁻³ mA cuenta un solo paso por segundo.' },
      ],
      respuesta: [neg('B'), ', ', pI('0,2 mA')] },
    { nivel: 3, titulo: 'El cable que se angosta',
      figura: FIG({ escena: 'alambres', alambres: [{ largo: 0.6, area: 4, titulo: 'tramo de 4 mm²', abajo: 'pasan 6,8 A' }, { largo: 0.6, area: 1, titulo: 'tramo de 1 mm²' }] }),
      enunciado: ['Por un cable de cobre de 4 mm² pasan 6,8 A. El cable sigue, sin desvíos, por un tramo de 1 mm². ¿Qué pasa en el tramo delgado con la corriente y con la rapidez de deriva de los electrones?'],
      alternativas: ['La corriente baja a 1,7 A y la rapidez no cambia', 'Ni la corriente ni la rapidez cambian', 'La corriente sube a 27,2 A y la rapidez no cambia', 'La corriente sigue en 6,8 A y la rapidez se cuadruplica', 'La corriente sigue en 6,8 A y la rapidez baja a la cuarta parte'],
      datos: [D.deriva, D.serieI],
      solucion: [
        { texto: 'Sin desvíos, la carga que entra al tramo delgado es la que sale del grueso: la corriente sigue en 6,8 A.' },
        { texto: 'Con la misma corriente y los mismos electrones libres por metro cúbico, la rapidez por el área no cambia. Si el área baja a la cuarta parte, la rapidez se cuadruplica.', ecuacion: ['A · ', VD, ' = ', frac(II, 'n · e'), ' no cambia'] },
        { texto: 'Bajar a 1,7 A o subir a 27,2 A reparte o junta la corriente según el área, como si se gastara o se creara carga; «Ni la corriente ni la rapidez cambian» olvida el área; la cuarta parte invierte la proporción.' },
      ],
      respuesta: [neg('D'), ', la corriente sigue en 6,8 A y la rapidez se cuadruplica'] },
  ];

  // «Así se resuelve» y «Ahora tú» de la idea 1, tres tipos: 0 la carga con miliamperes y minutos; 1 cuántos electrones
  // pasan; 2 la densidad de corriente en A/m². «Así se resuelve» usa otros números y otro tipo en cada semilla.
  const fC = v => valor(v, 'C'), fN = v => valor(v, 'electrones'), fJ = v => valor(v, 'A/m²');
  function casoCorr(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const mA = r.de(resuelto ? [150, 400] : [200, 250, 300, 500, 800]), min = r.de(resuelto ? [2, 5] : [3, 4, 10, 15]);
      const I = mA / 1000, t = min * 60, bien = I * t, err = [mA * t, I * min, I / t];
      return lejos(bien, fC, ...err) && { tipo, mA, min, I, t, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const I = r.de(resuelto ? [0.4, 1.6] : [0.8, 2, 3.2, 4.8]), t = r.de(resuelto ? [20, 50] : [10, 30, 40, 60]);
      const Q = I * t, bien = Q / E_CARGA, err = [I / E_CARGA, Q, Q * E_CARGA];
      return exacto(bien / 10 ** Math.floor(Math.log10(bien) + 1e-9), 2) && lejos(bien, fN, ...err) && { tipo, I, t, Q, bien, err };
    });
    return elegir(() => {
      const I = r.de(resuelto ? [3, 12] : [2, 5, 6, 9, 15]), A = r.de(resuelto ? [1.5, 4] : [0.5, 2, 2.5, 6]);
      const bien = I / (A * 1e-6), err = [I / A, I * A * 1e-6, I / (A * 1e-3)];
      return exacto(bien / 10 ** Math.floor(Math.log10(bien) + 1e-9), 2) && exacto(I / A, 2) && lejos(bien, fJ, ...err) && { tipo, I, A, bien, err };
    });
  }

  const noSeGasta = {
    id: 'no-se-gasta',
    titulo: 'Corriente antes y después del foco',
    pregunta: '¿Qué le pasa a la corriente cuando atraviesa un foco?',
    temas: ['Intensidad y densidad de corriente'],
    pieza: 'fis-electrico',
    aprendizaje: 'La corriente es la carga que pasa cada segundo, I = Q / t; en un camino sin desvíos es la misma antes y después del foco.',
    actividad: 'Cerrar el circuito de una linterna y contar la carga que pasa por su foco.',
    lee: {
      tarjetas: [
        { titulo: 'Una linterna por dentro', texto: ['Una linterna tiene pilas, un foco y un interruptor, unidos por piezas de metal. Juntos forman un camino cerrado que sale de un extremo de las pilas, pasa por el foco y vuelve al otro extremo: un circuito. El interruptor abre o cierra ese camino.'],
          dibujo: linterna(2, { abierto: true, antes: '0 A' }) },
        { titulo: 'Carga y corriente', texto: ['Los metales tienen electrones libres, que llevan carga. Con el circuito cerrado, avanzan todos a la vez. La carga que pasa se llama Q y se mide en coulombs (C). La corriente, ', II, ', dice cuántos coulombs pasan cada segundo: se mide en amperes (A). Ojo: en el tema del calor, la letra Q era el calor.'] },
        { titulo: 'Qué mirar al jugar', texto: ['El amperímetro es el medidor de la corriente: se intercala en el cable, para que la carga pase por él. Cierra el interruptor, cambia el número de pilas y deja correr el tiempo, t. Mira lo que marca el amperímetro y la carga que ya pasó.'] },
      ],
    },
    ejemplos: EJEMPLOS_CORR,
    juega: {
      pieza: 'fis-electrico',
      consigna: 'Una linterna abierta sobre la mesa, con un amperímetro antes del foco. Tú cierras el interruptor y eliges las pilas y el tiempo.',
      mision: {
        texto: 'Haz que pasen 27 C por el foco con tres pilas.',
        logrado: val => val.int === 'cerrado' && val.n === 3 && val.t === 30,
        bien: 'Listo: 0,9 C cada segundo, durante 30 s, son 27 C.',
        pista: 'Cierra el interruptor, pon tres pilas y deja correr el tiempo de a poco.',
      },
      voz: '¿Qué marca el amperímetro cuando agregas una pila?',
      leyenda: [
        { s: II, t: 'corriente, en amperes: la marca el amperímetro' },
        { s: 'Q', t: 'carga que ya pasó, en coulombs' },
        { s: 't', t: 'tiempo con el interruptor cerrado, en segundos' },
      ],
      controles: [
        { id: 'int', etiqueta: 'Interruptor', opciones: [{ valor: 'abierto', texto: 'Abierto' }, { valor: 'cerrado', texto: 'Cerrado' }] },
        { id: 'n', etiqueta: 'Pilas', color: 'c-o', min: 1, max: 3, paso: 1, inicio: 1, unidad: '', decimales: 0 },
        { id: 't', etiqueta: 'Tiempo, t', min: 0, max: 60, paso: 5, inicio: 10, unidad: 's', decimales: 0 },
      ],
      dibujo: val => { const I = I_LINT(val); return linterna(val.n, { abierto: val.int !== 'cerrado', antes: `${f(I)} A`, brillo: I ? (val.n / 3) ** 2 : 0, mas: cuenta(val.t, I * val.t) }); },
      lectura: val => { const I = I_LINT(val); return I ? [II, ` = ${f(I)} A: en ${f(val.t)} s pasan ${f(I)} · ${f(val.t)} = ${f(I * val.t)} C`] : ['Abierto: ', II, ' = 0 A, no pasa carga']; },
      minimo: 3,
    },
    predice: {
      pregunta: 'La linterna está encendida con dos pilas. El amperímetro de antes del foco marca 0,6 A. Se pone otro amperímetro después del foco, en el cable que vuelve a las pilas. ¿Qué marca?',
      datos: ['1 A = 1 C por segundo', 'El foco convierte energía eléctrica en luz y calor'],
      opciones: [
        { id: 'c', texto: '0,6 A: lo mismo que el primero', correcta: true },
        { id: 'menos', texto: 'Menos de 0,6 A: el foco gastó una parte', error: 'C2',
          siFuera: 'Es cierto que el foco gasta algo: por eso alumbra y se calienta. Pero lo que gasta es energía. La carga que entra al foco sale toda por el otro contacto: no tiene dónde quedarse.' },
        { id: 'cero', texto: '0 A: la carga se volvió luz en el foco', error: 'C3',
          siFuera: 'Es cierto que la luz sale del foco. Pero la luz es energía, no carga: los electrones no se convierten en luz. Si no saliera carga del foco, el circuito estaría cortado y el foco se apagaría.' },
        { id: 'falta', texto: 'No se sabe sin conocer el foco', error: 'CI-FALTA',
          siFuera: 'Es cierto que otro foco dejaría pasar otra corriente. Pero aquí ya se midió: 0,6 A entran al foco. Sea como sea el foco, la carga que entra es la que sale.' },
      ],
      dibujo: linterna(2, { antes: '0,6 A', despues: '? A', brillo: 0.45 }),
      revelar: linterna(2, { antes: '0,6 A', despues: '0,6 A', brillo: 0.45 }),
      coincide: 'Coincide: el segundo amperímetro marca 0,6 A. El foco gasta energía, no carga.',
    },
    mira: {
      haz: ['Mira qué se queda en el foco', 'Dibújalo como en el examen', 'Déjalo prendido 30 s', 'Cuenta los electrones', 'Mira dentro del cable'],
      pieza: 'fis-electrico',
      datos: { pasos: [
        linterna(2, { antes: '0,6 A', despues: '0,6 A', brillo: 0.45 }).datos,
        linterna(2, { antes: '0,6 A', despues: '0,6 A', brillo: 0.45, mas: { textos: [{ x: 184, y: 148, t: 'energía → luz y calor', ancla: 'middle' }] } }).datos,
        { estilo: 'esquema', fuente: { rotulo: '3 V', corriente: '0,6 A' }, serie: [{ tipo: 'A', lectura: '0,6 A' }, { tipo: 'foco', brillo: 0.45 }, { tipo: 'A', lectura: '0,6 A' }], interruptor: 'cerrado' },
        linterna(2, { antes: '0,6 A', despues: '0,6 A', brillo: 0.45, mas: cuenta(30, 18) }).datos,
        linterna(2, { antes: '0,6 A', despues: '0,6 A', brillo: 0.45, mas: { textos: [{ x: 184, y: 138, t: 'Q = 18 C', ancla: 'middle', peso: 600 }, { x: 184, y: 157, t: 'N ≈ 1,1 × 10²⁰ electrones', ancla: 'middle' }] } }).datos,
        { escena: 'alambres', alambres: [{ largo: 0.8, area: 1, titulo: 'cable de cobre de 1 mm²', abajo: 'con 0,6 A, los electrones avanzan unos 0,044 mm/s' }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Los dos amperímetros marcan lo mismo. Por cada coulomb que entra al foco por un contacto, sale un coulomb por el otro: la carga no se queda en el foco.', ecuacion: [sub(II, 'antes'), ' = ', sub(II, 'después'), ' = 0,6 A'] },
        { estado: { paso: 1 }, texto: 'Lo que el foco gasta es energía. Cada coulomb sale de las pilas con energía, la deja en el foco como luz y calor, y vuelve a las pilas a buscar más.' },
        { estado: { paso: 2 }, texto: 'Así se dibuja en los exámenes: la pila son dos rayas; el foco, un círculo con una X, y el amperímetro, un círculo con A. La corriente se dibuja saliendo del polo positivo.' },
        { estado: { paso: 3 }, texto: 'Una corriente de 0,6 A son 0,6 C cada segundo. En 30 s, la carga que pasa es la corriente por el tiempo.', ecuacion: ['Q = ', II, ' · t = 0,6 · 30 = 18 C'] },
        { estado: { paso: 4 }, texto: 'Cada electrón lleva una carga muy chica, e, de 1,6 × 10⁻¹⁹ C. Para juntar 18 C hacen falta muchísimos.', ecuacion: ['N = ', frac('Q', 'e'), ' = ', frac('18', ['1,6 × ', diez('−19')]), ' ≈ 1,1 × ', diez('20'), ' electrones'] },
        { estado: { paso: 5 }, texto: 'La corriente entre el área del corte, A, es la densidad de corriente, J. El cobre tiene n electrones libres por metro cúbico: tantos que avanzan lentísimo, con su rapidez de deriva.', ecuacion: ['J = ', frac(II, 'A'), SEP, VD, ' = ', frac(II, 'n · e · A'), ' ≈ 0,044 mm/s'] },
      ],
    },
    regla: {
      texto: 'La corriente es la carga que cruza un punto cada segundo; es la misma en todo el camino: el foco gasta energía, no carga. J es la densidad de corriente; A, el área del corte (no el ampere); n, los electrones libres por m³; e, la carga de uno, y la v con subíndice d, su rapidez de deriva.',
      ecuacion: [II, ' = ', frac('Q', 't'), SEP, 'J = ', frac(II, 'A'), SEP, II, ' = n · e · A · ', VD],
      condicion: 'la corriente no cambia durante ese tiempo y el camino no tiene desvíos; si el cable se divide en dos caminos, la corriente se reparte entre ellos.',
      voz: 'El foco gasta energía, no corriente.',
      dibujo: linterna(2, { antes: '0,6 A', despues: '0,6 A', brillo: 0.45 }),
    },
    mundo: {
      hecho: 'Un rayo: muchísima corriente, poca carga',
      parrafos: [
        'Un rayo típico lleva unos 30 000 amperes, unas cien mil veces la corriente de una linterna. Pero cada descarga dura muy poco: menos de una milésima de segundo.',
        ['La carga que pasa es la corriente por el tiempo:',
          { linea: ['Q = ', II, ' · t'] },
          'con un tiempo tan corto, la carga de una descarga es parecida a la que pasa por una linterna en un minuto.'],
      ],
      pregunta: {
        texto: 'Si una descarga de 30 000 A durara 0,0005 s, ¿cuánta carga pasaría por el rayo?',
        opciones: [
          { id: 'c', texto: '15 C', correcta: true },
          { id: 'divide', texto: '60 000 000 C', error: 'CI-DIVIDE',
            siFuera: 'Es cierto que hay que juntar la corriente y el tiempo. Pero la carga es corriente por tiempo: dividir entre un tiempo tan chico la agranda en vez de achicarla.' },
          { id: 'sola', texto: '30 000 C', error: 'CI-CARGA-TOTAL',
            siFuera: 'Es cierto que 30 000 A son 30 000 C cada segundo. Pero la descarga no dura un segundo: dura una pequeña parte, y solo pasa esa parte de la carga.' },
        ],
        porque: 'La carga es la corriente por el tiempo: 30 000 · 0,0005 = 15 C. Es una carga parecida a la que pasa por una linterna en un minuto.',
      },
      fuente: 'NOAA National Weather Service, «How Powerful Is Lightning?»: un rayo típico lleva unos 30 000 amperes.',
    },
    resuelve: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm + 900), q = casoCorr(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Por un foquito pasan ${f(q.mA)} mA durante ${f(q.min)} minutos. ¿Cuánta carga pasa por él?`],
            datos: [D.corr, D.mA, D.min],
            pasos: [
              { tipo: 'pide', texto: 'Piden la carga Q que pasa por el foquito, en coulombs.' },
              { tipo: 'datos', texto: `${f(q.mA)} mA, que son ${f(q.I)} A, y ${f(q.min)} min, que son ${f(q.t)} s.` },
              { tipo: 'regla', texto: 'La corriente es la carga entre el tiempo. Se despeja la carga: es la corriente por el tiempo.', ecuacion: ['Q = ', II, ' · t'] },
              { tipo: 'cuentas', texto: 'Se reemplaza, con amperes y segundos, para que salga en coulombs:', ecuacion: [`Q = ${f(q.I)} · ${f(q.t)} = `, neg(fC(q.bien))] },
              { tipo: 'sentido', texto: `Pasan ${f(q.I)} C cada segundo durante ${f(q.t)} s. Sin pasar los minutos a segundos habría salido 60 veces menos.` },
            ],
            respuesta: ['Q = ', neg(fC(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Por un cable pasan ${f(q.I)} A. ¿Cuántos electrones cruzan un punto del cable en ${f(q.t)} s?`],
            datos: [D.corr, D.e],
            pasos: [
              { tipo: 'pide', texto: 'Piden el número de electrones, N, que cruzan un punto del cable.' },
              { tipo: 'datos', texto: `${f(q.I)} A durante ${f(q.t)} s; cada electrón lleva 1,6 × 10⁻¹⁹ C.` },
              { tipo: 'regla', texto: 'Primero la carga que pasa, que es la corriente por el tiempo; después, cuántos electrones juntan esa carga.', ecuacion: ['Q = ', II, ' · t', SEP, 'N = ', frac('Q', 'e')] },
              { tipo: 'cuentas', texto: `Pasan ${f(q.I)} · ${f(q.t)} = ${f(q.Q)} C. Se dividen entre la carga de un electrón:`, ecuacion: ['N = ', frac(f(q.Q), ['1,6 × ', diez('−19')]), ' = ', neg(fN(q.bien))] },
              { tipo: 'sentido', texto: 'Un número enorme: cada electrón lleva muy poca carga, y hacen falta muchísimos para juntar un coulomb.' },
            ],
            respuesta: ['N = ', neg(fN(q.bien))],
          };
        }
        return {
          enunciado: [`Por un cable de ${f(q.A)} mm² de área de corte pasan ${f(q.I)} A. ¿Cuál es la densidad de corriente, en A/m²?`],
          datos: [D.J, D.mm2],
          pasos: [
            { tipo: 'pide', texto: 'Piden la densidad de corriente, J, en amperes por metro cuadrado.' },
            { tipo: 'datos', texto: `${f(q.I)} A y un área de ${f(q.A)} mm², que son ${f(q.A)} × 10⁻⁶ m².` },
            { tipo: 'regla', texto: 'La densidad de corriente es la corriente repartida en el área del corte del cable.', ecuacion: ['J = ', frac(II, 'A')] },
            { tipo: 'cuentas', texto: 'Se divide, con el área en metros cuadrados:', ecuacion: ['J = ', frac(f(q.I), [`${f(q.A)} × `, diez('−6')]), ' = ', neg(fJ(q.bien))] },
            { tipo: 'sentido', texto: `Es lo mismo que ${f(q.I / q.A)} A por cada milímetro cuadrado: un metro cuadrado tiene un millón de milímetros cuadrados.` },
          ],
          respuesta: ['J = ', neg(fJ(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm), q = casoCorr((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Por un foquito pasan ${f(q.mA)} mA durante ${f(q.min)} minutos. ¿Cuánta carga pasa por él?`],
            datos: [D.corr, D.mA, D.min],
            opciones: opciones(q.bien, [
              { id: 'ma', valor: q.err[0], error: 'CI-UNID', siFuera: t => `Multiplicar la corriente por el tiempo en segundos está bien, pero la corriente va en amperes: ${f(q.mA)} mA son ${f(q.I)} A. Con miliamperes sale ${t}.` },
              { id: 'min', valor: q.err[1], error: 'CI-UNID', siFuera: t => `Pasar a amperes y multiplicar por el tiempo está bien, pero el tiempo va en segundos: ${f(q.min)} min son ${f(q.t)} s. Con minutos sale ${t}.` },
              { id: 'divide', valor: q.err[2], error: 'CI-DIVIDE', siFuera: t => `Pasar a amperes y a segundos está bien, pero la carga es la corriente por el tiempo, no entre el tiempo. Dividiendo sale ${t}.` },
            ], fC),
            solucion: { texto: `Son ${f(q.I)} A durante ${f(q.t)} s. La carga es la corriente por el tiempo:`, ecuacion: [`Q = ${f(q.I)} · ${f(q.t)} = `, neg(fC(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Por un cable pasan ${f(q.I)} A. ¿Cuántos electrones cruzan un punto del cable en ${f(q.t)} s?`],
            datos: [D.corr, D.e],
            opciones: opciones(q.bien, [
              { id: 'sin-t', valor: q.err[0], error: 'CI-SIN-TIEMPO', siFuera: t => `Dividir entre la carga de un electrón está bien, pero antes va la carga que pasa en ${f(q.t)} s: ${f(q.Q)} C. Con la corriente sola sale ${t}.` },
              { id: 'carga', valor: q.err[1], error: 'CI-CARGA-TOTAL', siFuera: t => `La carga que pasa está bien, pero son coulombs, no electrones: falta dividir entre la carga de cada uno. Sin dividir sale ${t}.` },
              { id: 'por-e', valor: q.err[2], error: 'CI-POR-E', siFuera: t => `Hallar primero la carga está bien, pero se divide entre la carga de un electrón, no se multiplica. Multiplicando sale ${t}.` },
            ], fN),
            solucion: { texto: `Pasan ${f(q.I)} · ${f(q.t)} = ${f(q.Q)} C. Entre la carga de un electrón:`, ecuacion: ['N = ', frac(f(q.Q), ['1,6 × ', diez('−19')]), ' = ', neg(fN(q.bien))] },
          };
        }
        return {
          pregunta: [`Por un cable de ${f(q.A)} mm² de área de corte pasan ${f(q.I)} A. ¿Cuál es la densidad de corriente, en A/m²?`],
          datos: [D.J, D.mm2],
          opciones: opciones(q.bien, [
            { id: 'mm2', valor: q.err[0], error: 'CI-UNID', siFuera: t => `Dividir la corriente entre el área está bien, pero piden A/m²: ${f(q.A)} mm² son ${f(q.A)} × 10⁻⁶ m². Con milímetros cuadrados sale ${t}.` },
            { id: 'por', valor: q.err[1], error: 'CI-POR-AREA', siFuera: t => `Pasar el área a metros cuadrados está bien, pero la densidad es la corriente entre el área, no por el área. Multiplicando sale ${t}.` },
            { id: 'mil', valor: q.err[2], error: 'CI-UNID', siFuera: t => `Dividir entre el área en metros cuadrados está bien, pero 1 mm² es 10⁻⁶ m², no 10⁻³ m²: el milímetro va al cuadrado. Con 10⁻³ sale ${t}.` },
          ], fJ),
          solucion: { texto: `El área es ${f(q.A)} × 10⁻⁶ m². La corriente entre el área:`, ecuacion: ['J = ', frac(f(q.I), [`${f(q.A)} × `, diez('−6')]), ' = ', neg(fJ(q.bien))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 2: ley de Ohm y resistividad. Un alambre de nicromo de 0,275 mm² (4 Ω por metro) estirado sobre una regla, con
  // pilas, amperímetro y voltímetro. En el juego cambian el voltaje y el largo; nunca el grosor. Se reserva: con el doble
  // de área y el mismo voltaje, pasa el doble de corriente (Predice; C1, PR4 y CI-DIAM).
  // =====================================================================================================================
  const R_ALAMBRE = L => 4 * L;
  const tablero = (V, L, o = {}) => FIG({ estilo: 'objeto', fuente: { n: V / 1.5, rotulo: `${f(V)} V` },
    serie: [{ tipo: 'A', lectura: o.I || `${f(V / R_ALAMBRE(L), 3)} A` }, { tipo: 'alambre', k: L / 1.5, grueso: o.grueso, rotulo: `L = ${f(L)} m`, voltimetro: `${f(V)} V` }] });
  const dosAlambres = (a, b) => FIG({ escena: 'alambres', alambres: [
    { largo: 0.6, area: 1, titulo: 'antes: 0,75 m; 0,275 mm²', abajo: a }, { largo: 0.6, area: 2, titulo: 'ahora: 0,75 m; 0,55 mm²', abajo: b }] });
  const grafVI = (rectas, puntos, y = 12) => ({ escena: 'grafica', x: { max: 4, paso: 1, nombre: 'I (A)', color: 'h' }, y: { max: y, paso: y / 4, nombre: 'V (V)', color: 'o' }, rectas, puntos });

  // Ejemplos de la idea 2. Cuentas rehechas aparte en la prueba: 12/4; 0,5·18; 9/0,3; 1,1e-6·2/1e-6; 6 Ω al doble de
  // largo; 4,5/0,015; 1,7e-8·100/2,5e-6; 20·(1 + 0,004·50); 8/2 de la recta; 10·3/2; 1,1e-6·5/0,55e-6 → 220/10;
  // 12·2/2²; 1,7e-8·L/1e-6 = 0,85; 50·(1+0,0045·(T−20)) = 59; 16·2². Letras de nivel 3: A, E, B, D, C.
  const EJEMPLOS_OHM = [
    { nivel: 1, titulo: 'La corriente por una resistencia',
      enunciado: ['Entre los extremos de una resistencia de 4 Ω hay un voltaje de 12 V. ¿Qué corriente pasa por ella?'],
      datos: [D.ohm],
      solucion: [{ texto: 'Se despeja la corriente de la ley de Ohm: el voltaje entre la resistencia.', ecuacion: [II, ' = ', frac(VV, RR), ' = ', frac('12', '4'), ' = ', pI('3 A')] }],
      respuesta: [II, ' = ', pI('3 A')] },
    { nivel: 1, titulo: 'El voltaje que hace falta',
      enunciado: ['Se quiere que pasen 0,5 A por una resistencia de 18 Ω. ¿Qué voltaje hay que ponerle entre sus extremos?'],
      datos: [D.ohm],
      solucion: [{ texto: 'El voltaje es la corriente por la resistencia:', ecuacion: [VV, ' = ', II, ' · ', RR, ' = 0,5 · 18 = ', pV('9 V')] }],
      respuesta: [VV, ' = ', pV('9 V')] },
    { nivel: 1, titulo: 'Medir una resistencia',
      enunciado: ['Con 9 V entre sus extremos, por un alambre pasan 0,3 A. ¿Cuál es su resistencia?'],
      datos: [D.ohm],
      solucion: [{ texto: 'La resistencia es el voltaje entre la corriente que deja pasar:', ecuacion: [RR, ' = ', frac(VV, II), ' = ', frac('9', '0,3'), ' = ', pR('30 Ω')] }],
      respuesta: [RR, ' = ', pR('30 Ω')] },
    { nivel: 1, titulo: 'Un alambre de nicromo',
      enunciado: ['Un alambre de nicromo mide 2 m de largo y tiene 1 × 10⁻⁶ m² de área de corte. ¿Cuál es su resistencia?'],
      datos: [D.rho, D.nicromo],
      solucion: [{ texto: 'Se reemplaza en la fórmula de la resistencia de un alambre:', ecuacion: [RR, ' = ', frac('ρ · L', 'A'), ' = ', frac(['1,1 × ', diez('−6'), ' · 2'], ['1 × ', diez('−6')]), ' = ', pR('2,2 Ω')] }],
      respuesta: [RR, ' = ', pR('2,2 Ω')] },
    { nivel: 1, titulo: 'El doble de largo',
      enunciado: ['Un alambre tiene 6 Ω. ¿Qué resistencia tiene otro alambre del mismo material y el mismo grosor, pero del doble de largo?'],
      datos: [D.rho],
      solucion: [{ texto: 'Con el mismo material y la misma área, la resistencia es proporcional al largo: la corriente tiene el doble de camino.', ecuacion: [RR, ' = 2 · 6 = ', pR('12 Ω')] }],
      respuesta: [RR, ' = ', pR('12 Ω')] },
    { nivel: 2, titulo: 'Con miliamperes',
      enunciado: ['Por una resistencia pasan 15 mA cuando se le ponen 4,5 V. ¿Cuánto vale la resistencia?'],
      datos: [D.ohm, D.mA],
      solucion: [
        { texto: 'La corriente va en amperes: 15 mA son 0,015 A.' },
        { texto: 'La resistencia es el voltaje entre la corriente:', ecuacion: [RR, ' = ', frac('4,5', '0,015'), ' = ', pR('300 Ω')] },
      ],
      respuesta: [RR, ' = ', pR('300 Ω')] },
    { nivel: 2, titulo: 'Un rollo de cable de cobre',
      enunciado: ['Un rollo tiene 100 m de cable de cobre de 2,5 mm² de área de corte. ¿Cuál es la resistencia del cable entero?'],
      datos: [D.rho, D.rhoCu, D.mm2],
      solucion: [
        { texto: 'El área va en metros cuadrados: 2,5 mm² son 2,5 × 10⁻⁶ m².' },
        { texto: 'Se reemplaza:', ecuacion: [RR, ' = ', frac(['1,7 × ', diez('−8'), ' · 100'], ['2,5 × ', diez('−6')]), ' = ', pR('0,68 Ω')] },
      ],
      respuesta: [RR, ' = ', pR('0,68 Ω')] },
    { nivel: 2, titulo: 'Un bobinado que se calienta',
      enunciado: ['El bobinado de cobre de un motor tiene 20 Ω a 20 °C. Al funcionar llega a 70 °C. ¿Qué resistencia tiene entonces?'],
      datos: [D.temp, D.alfaCu],
      solucion: [
        { texto: 'El cobre se calentó 70 − 20 = 50 °C. Al calentarse, sus electrones chocan más seguido y la resistencia sube.' },
        { texto: 'Se reemplaza:', ecuacion: [RR, ' = 20 · (1 + 0,004 · 50) = ', pR('24 Ω')] },
      ],
      respuesta: [RR, ' = ', pR('24 Ω')] },
    { nivel: 2, titulo: 'La resistencia en una gráfica',
      figura: FIG(grafVI([{ puntos: [[0, 0], [3, 12]], color: 'i' }], [{ x: 2, y: 8, guias: true }])),
      enunciado: ['La gráfica muestra el voltaje entre los extremos de un alambre contra la corriente que pasa por él. ¿Cuál es su resistencia?'],
      datos: [D.ohm],
      solucion: [
        { texto: 'Se lee un punto de la recta: con 2 A, el voltaje es 8 V.' },
        { texto: 'La resistencia es el voltaje entre la corriente; da lo mismo en cualquier punto de la recta:', ecuacion: [RR, ' = ', frac('8', '2'), ' = ', pR('4 Ω')] },
      ],
      respuesta: [RR, ' = ', pR('4 Ω')] },
    { nivel: 2, titulo: 'Más largo y más grueso',
      enunciado: ['Un alambre tiene 10 Ω. Se cambia por otro del mismo material, con el triple de largo y el doble de área de corte. ¿Qué resistencia tiene el nuevo?'],
      datos: [D.rho],
      solucion: [
        { texto: 'El triple de largo multiplica la resistencia por 3; el doble de área la divide entre 2.' },
        { texto: 'Se juntan los dos cambios:', ecuacion: [RR, ' = 10 · ', frac('3', '2'), ' = ', pR('15 Ω')] },
      ],
      respuesta: [RR, ' = ', pR('15 Ω')] },
    { nivel: 3, titulo: 'La hornilla de nicromo',
      enunciado: ['La resistencia de una hornilla es un alambre de nicromo de 5 m de largo y 0,55 mm² de área de corte. ¿Qué corriente pasa por ella cuando se conecta a 220 V?'],
      alternativas: ['22 A', '2200 A', '10 A', '22 000 A', '2,2 × 10⁷ A'],
      datos: [D.rho, D.nicromo, D.mm2, D.ohm],
      solucion: [
        { texto: 'Primero la resistencia, con el área en metros cuadrados: 0,55 × 10⁻⁶ m².', ecuacion: [RR, ' = 1,1 × ', diez('−6'), ' · ', frac('5', ['0,55 × ', diez('−6')]), ' = 10 Ω'] },
        { texto: 'Después, la ley de Ohm:', ecuacion: [II, ' = ', frac(VV, RR), ' = ', frac('220', '10'), ' = ', pI('22 A')] },
        { texto: '2200 A multiplica el voltaje por la resistencia; 10 A da los ohmios como si fueran amperes; 22 000 A toma 1 mm² como 10⁻³ m²; 2,2 × 10⁷ A deja el área en 0,55 m².' },
      ],
      respuesta: [neg('A'), ', ', pI('22 A')] },
    { nivel: 3, titulo: 'Doble de largo y de diámetro',
      enunciado: ['Un alambre tiene 12 Ω. Otro alambre del mismo material tiene el doble de largo y el doble de diámetro. ¿Cuál es su resistencia?'],
      alternativas: ['12 Ω', '24 Ω', '48 Ω', '3 Ω', '6 Ω'],
      datos: [D.rho, D.circulo],
      solucion: [
        { texto: 'El área depende del diámetro al cuadrado: con el doble de diámetro, el área es 2² = 4 veces mayor.' },
        { texto: 'El doble de largo multiplica por 2 y el cuádruple de área divide entre 4:', ecuacion: [RR, ' = 12 · ', frac('2', '4'), ' = ', pR('6 Ω')] },
        { texto: '12 Ω toma el doble de diámetro como el doble de área; 24 Ω mira solo el largo; 48 Ω multiplica también por el diámetro; 3 Ω mira solo el área.' },
      ],
      respuesta: [neg('E'), ', ', pR('6 Ω')] },
    { nivel: 3, titulo: 'Cuánto cable hay en el rollo',
      enunciado: ['Un rollo de cable de cobre de 1 mm² de área de corte tiene una resistencia de 0,85 Ω de punta a punta. ¿Cuántos metros de cable tiene?'],
      alternativas: ['5 × 10⁷ m', '50 m', '0,02 m', '5 × 10⁴ m', '1,445 × 10⁻¹⁴ m'],
      datos: [D.rho, D.rhoCu, D.mm2],
      solucion: [
        { texto: 'Se despeja el largo, con el área en metros cuadrados, 10⁻⁶ m²:', ecuacion: ['L = ', frac([RR, ' · A'], 'ρ'), ' = ', frac(['0,85 · ', diez('−6')], ['1,7 × ', diez('−8')])] },
        { texto: '0,85 entre 1,7 da 0,5, y 10⁻⁶ entre 10⁻⁸ da 100:', ecuacion: ['L = 0,5 · 100 = ', neg('50 m')] },
        { texto: '5 × 10⁷ m deja el área en 1 m²; 0,02 m invierte la división; 5 × 10⁴ m toma 1 mm² como 10⁻³ m²; 1,445 × 10⁻¹⁴ m multiplica la resistencia por la resistividad.' },
      ],
      respuesta: [neg('B'), ', 50 m'] },
    { nivel: 3, titulo: 'Un termómetro de alambre',
      enunciado: ['Un alambre de platino tiene 50 Ω a 20 °C. Metido en un horno, su resistencia sube a 59 Ω. ¿A qué temperatura está el horno, si para el platino α = 0,0045 por °C?'],
      alternativas: ['40 °C', 'unos 282 °C', '2000 °C', '60 °C', '−20 °C'],
      datos: [D.temp],
      solucion: [
        { texto: 'Se divide la resistencia entre la de antes, para despejar el paréntesis:', ecuacion: ['1 + α · ΔT = ', frac('59', '50'), ' = 1,18'] },
        { texto: 'Queda α · ΔT = 0,18. El cambio de temperatura se suma a los 20 °C del inicio:', ecuacion: ['ΔT = ', frac('0,18', '0,0045'), ' = 40 °C', SEP, '20 + 40 = ', neg('60 °C')] },
        { texto: '40 °C es solo lo que subió; unos 282 °C no resta el 1 del paréntesis; 2000 °C divide los 9 Ω de más entre α sin dividir entre 50; −20 °C resta lo que subió en vez de sumarlo.' },
      ],
      respuesta: [neg('D'), ', 60 °C'] },
    { nivel: 3, titulo: 'El alambre que se estira',
      enunciado: ['Un alambre de 16 Ω se estira hasta el doble de su largo. Su volumen no cambia: se vuelve más delgado. ¿Cuál es su resistencia ahora?'],
      alternativas: ['16 Ω', '32 Ω', '64 Ω', '8 Ω', '4 Ω'],
      datos: [D.rho, 'Volumen del alambre: A · L'],
      solucion: [
        { texto: 'El volumen, área por largo, no cambia: si el largo se duplica, el área baja a la mitad.' },
        { texto: 'El doble de largo multiplica por 2, y la mitad de área vuelve a multiplicar por 2:', ecuacion: [RR, ' = 16 · 2 · 2 = ', pR('64 Ω')] },
        { texto: '16 Ω cree que un mismo alambre no cambia; 32 Ω olvida que se adelgaza; 8 Ω y 4 Ω bajan la resistencia al estirar, al revés.' },
      ],
      respuesta: [neg('C'), ', ', pR('64 Ω')] },
  ];

  // «Así se resuelve» y «Ahora tú» de la idea 2: 0 la resistencia con miliamperes; 1 la resistencia de un alambre de
  // nicromo; 2 otro alambre con otro largo y otro diámetro.
  const fO = v => valor(v, 'Ω', Math.abs(v) < 0.1 ? 4 : 3);
  function casoOhm(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const mA = r.de(resuelto ? [20, 50] : [25, 40, 60, 75, 120]), V = r.de(resuelto ? [3, 12] : [1.5, 4.5, 6, 9]);
      const bien = V / (mA / 1000), err = [V / mA, V * mA / 1000, mA / 1000 / V];
      return exacto(bien, 1) && exacto(err[0], 3) && lejos(bien, fO, ...err) && { tipo, mA, V, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const L = r.de(resuelto ? [4, 20] : [2, 5, 10, 15, 25]), A = r.de(resuelto ? [0.5, 2.2] : [0.55, 1.1, 0.25, 2.5]);
      const bien = 1.1 * L / A, err = [1.1e-6 * L / A, 1.1e-12 * A / L, 1.1e-3 * L / A];
      return exacto(bien, 2) && lejos(bien, fO, ...err) && { tipo, L, A, bien, err };
    });
    return elegir(() => {
      const R = r.de(resuelto ? [9, 20] : [8, 12, 18, 36, 48]), a = r.de(resuelto ? [3, 2] : [2, 3, 4]), b = r.de([2, 3]);
      const bien = R * a / (b * b), err = [R * a / b, R * b * b / a, R * a * b * b];
      return a !== b * b && exacto(bien, 2) && exacto(err[1], 2) && lejos(bien, fO, ...err) && { tipo, R, a, b, bien, err };
    });
  }
  const VECES = { 2: 'el doble', 3: 'el triple', 4: 'el cuádruple' };

  const ohm = {
    id: 'ohm-resistividad',
    titulo: 'Ley de Ohm y resistividad',
    pregunta: '¿De qué depende la corriente que pasa por un alambre?',
    temas: ['Resistencia, resistividad y ley de Ohm', 'Modelo de Drude'],
    pieza: 'fis-electrico',
    aprendizaje: 'La resistencia es el voltaje entre la corriente; en un alambre crece con el largo y baja con el área.',
    actividad: 'Cambiar el voltaje y el largo de un alambre y leer su amperímetro.',
    lee: {
      tarjetas: [
        { titulo: 'El voltaje empuja', texto: ['Entre los dos extremos de una pila hay un voltaje, ', VV, ': la diferencia de potencial que viste con las cargas eléctricas, la energía que recibe cada coulomb que pasa. Se mide en voltios (V), con un voltímetro que toca los dos puntos. Cada pila común da 1,5 V, y varias pilas, una tras otra, suman sus voltajes.'],
          dibujo: tablero(3, 1, { I: 'A' }) },
        { titulo: 'El alambre frena', texto: ['El nicromo es el metal de las hornillas eléctricas y las tostadoras. Sus electrones libres chocan a cada rato con los átomos del metal: por eso no cualquier corriente pasa por un alambre. Este mide 1,5 m y está estirado sobre una regla; una pinza elige cuánto alambre recorre la corriente.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Cambia el voltaje sin tocar la pinza y mira el amperímetro. Después deja el voltaje quieto y cambia el largo, L. En cada caso, divide el voltaje entre la corriente; el resultado se mide en ohmios (Ω). ¿Cuándo cambia y cuándo no?'] },
      ],
    },
    ejemplos: EJEMPLOS_OHM,
    juega: {
      pieza: 'fis-electrico',
      consigna: 'Un alambre de nicromo sobre una regla, con pilas, un amperímetro y un voltímetro. Tú eliges el voltaje y el largo.',
      mision: {
        texto: 'Haz que el amperímetro marque 2 A con el alambre de 0,75 m.',
        logrado: val => val.L === 0.75 && val.V === 6,
        bien: 'Listo: 6 V entre 2 A dan 3 Ω. Cambia ahora solo el largo.',
        pista: 'Pon la pinza en 0,75 m y agrega pilas de a una.',
      },
      voz: '¿Qué pasa con la corriente si alargas el alambre?',
      leyenda: [
        { s: VV, t: 'voltaje entre los extremos del alambre, en voltios' },
        { s: II, t: 'corriente por el alambre, en amperes' },
        { s: 'L', t: 'largo de alambre que recorre la corriente' },
      ],
      controles: [
        { id: 'V', etiqueta: 'Voltaje de las pilas, V', color: 'c-o', min: 1.5, max: 6, paso: 1.5, inicio: 3, unidad: 'V', decimales: 1 },
        { id: 'L', etiqueta: 'Largo del alambre, L', color: 'c-i', min: 0.25, max: 1.5, paso: 0.25, inicio: 1.5, unidad: 'm', decimales: 2 },
      ],
      dibujo: val => tablero(val.V, val.L),
      lectura: val => [VV, ' entre ', II, `: ${f(val.V)} / ${f(val.V / R_ALAMBRE(val.L), 3)} = ${f(R_ALAMBRE(val.L))} Ω`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Con 6 V, por el alambre de 0,75 m pasan 2 A. Se cambia por otro de nicromo del mismo largo, pero más grueso: con el doble de área de corte. Con los mismos 6 V, ¿cuánta corriente pasa ahora?',
      datos: ['Área de corte: la del círculo que se ve al cortar el alambre', 'El alambre nuevo tiene 0,55 mm² de área; el de antes, 0,275 mm²'],
      opciones: [
        { id: 'c', texto: '4 A: el doble', correcta: true },
        { id: 'igual', texto: '2 A: las pilas dan siempre la misma corriente', error: 'C1',
          siFuera: 'Es cierto que las pilas son las mismas. Pero una pila fija el voltaje, no la corriente: cuánta carga pasa depende también de lo que se le conecta, y el alambre cambió.' },
        { id: 'mitad', texto: '1 A: la mitad', error: 'PR4',
          siFuera: 'Es cierto que el grosor cambia la corriente. Pero un alambre más grueso no frena más: deja más lugar para que avancen los electrones, como una calle más ancha.' },
        { id: 'cuatro', texto: '8 A: cuatro veces más', error: 'CI-DIAM',
          siFuera: 'Es cierto que pasa más corriente. Pero lo que se duplicó es el área. Sería cuatro veces más si se duplicara el diámetro, porque el área depende del diámetro al cuadrado.' },
      ],
      dibujo: dosAlambres('con 6 V pasan 2 A', 'con 6 V pasan ? A'),
      revelar: dosAlambres('con 6 V pasan 2 A', 'con 6 V pasan 4 A'),
      coincide: 'Coincide: con el doble de área pasa el doble de corriente, 4 A. El alambre grueso frena la mitad.',
    },
    mira: {
      haz: ['Dibuja la recta de V e I', 'Duplica el largo', 'Cámbialo por uno más grueso', 'Junta todo en una fórmula', 'Calienta el cable'],
      pieza: 'fis-electrico',
      datos: { pasos: [
        tablero(6, 0.75).datos,
        grafVI([{ puntos: [[0, 0], [4, 12]], color: 'i', rotulo: 'alambre de 0,75 m', en: [2.2, 4.6] }], [{ x: 1, y: 3 }, { x: 2, y: 6, guias: true }]),
        tablero(6, 1.5).datos,
        dosAlambres('3 Ω: con 6 V pasan 2 A', '1,5 Ω: con 6 V pasan 4 A').datos,
        { escena: 'alambres', alambres: [{ largo: 0.6, area: 1, titulo: 'nicromo: L = 0,75 m; A = 0,275 mm²', abajo: 'R = 3 Ω' }] },
        { escena: 'alambres', alambres: [{ largo: 0.6, area: 1, titulo: 'cobre a 20 °C', abajo: 'R = 10 Ω' }, { largo: 0.6, area: 1, titulo: 'el mismo, a 70 °C', abajo: 'R = 12 Ω' }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El voltaje entre la corriente dice cuánto frena el alambre: es su resistencia, R. Se mide en ohmios (Ω): un ohmio es un voltio por cada ampere.', ecuacion: [RR, ' = ', frac(VV, II), ' = ', frac('6', '2'), ' = 3 Ω'] },
        { estado: { paso: 1 }, texto: 'Con la mitad de voltaje pasa la mitad de corriente: la resistencia del alambre no cambia. En la gráfica sale una recta. Es la ley de Ohm.', ecuacion: [VV, ' = ', II, ' · ', RR] },
        { estado: { paso: 2 }, texto: 'Con el doble de largo, los electrones tienen el doble de camino con choques. La resistencia se duplica y pasa la mitad de corriente.', ecuacion: [RR, ' = ', frac('6', '1'), ' = 6 Ω'] },
        { estado: { paso: 3 }, texto: 'Con el doble de área, caben el doble de electrones avanzando a la vez. Pasa el doble de corriente: la resistencia baja a la mitad.', ecuacion: [RR, ' = ', frac('6', '4'), ' = 1,5 Ω'] },
        { estado: { paso: 4 }, texto: 'Las dos cosas van en una fórmula. La resistividad, ρ, es propia de cada material: la del nicromo es 1,1 × 10⁻⁶ Ω·m. El área va en metros cuadrados.', ecuacion: [RR, ' = ', frac('ρ · L', 'A'), ' = ', frac(['1,1 × ', diez('−6'), ' · 0,75'], ['2,75 × ', diez('−7')]), ' = 3 Ω'] },
        { estado: { paso: 5 }, texto: 'Al calentarse, el metal frena más: la resistencia sube. R₀ es la de antes de calentar; ΔT, lo que sube la temperatura, y α, el coeficiente de temperatura: 0,004 por grado en el cobre.', ecuacion: [RR, ' = ', R0, ' · (1 + α · ΔT) = 10 · (1 + 0,004 · 50) = 12 Ω'] },
      ],
    },
    regla: {
      texto: 'La resistencia es el voltaje entre la corriente; a temperatura fija no cambia con el voltaje: es la ley de Ohm. Crece con el largo L, baja con el área A y depende de la resistividad ρ del material. Al calentarse sube: R₀ es la de antes, α el coeficiente de temperatura y ΔT lo que sube la temperatura.',
      ecuacion: [VV, ' = ', II, ' · ', RR, SEP, RR, ' = ρ · ', frac('L', 'A'), SEP, RR, ' = ', R0, ' · (1 + α · ΔT)'],
      condicion: 'la temperatura del alambre no cambia mientras se mide; en el filamento de un foco, que se calienta al encender, la resistencia sube y la gráfica deja de ser una recta.',
      voz: 'Más largo frena más; más grueso frena menos.',
      dibujo: dosAlambres('3 Ω: con 6 V pasan 2 A', '1,5 Ω: con 6 V pasan 4 A'),
    },
    mundo: {
      hecho: 'Un termómetro que mide con una resistencia',
      parrafos: [
        'En laboratorios y fábricas, muchos termómetros no tienen mercurio ni alcohol: son un alambre fino de platino. Se llaman Pt100 porque su resistencia es de 100 Ω a 0 °C.',
        ['Al calentarse, la resistencia del platino sube de forma muy pareja, unos 0,385 Ω por cada grado:',
          { linea: [RR, ' = ', R0, ' · (1 + α · ΔT)'] },
          'El aparato mide la resistencia y con ella calcula la temperatura.'],
      ],
      pregunta: {
        texto: 'Un Pt100 tiene 100 Ω a 0 °C y α = 0,00385 por °C. Metido en un líquido, marca 119,25 Ω. ¿A qué temperatura está el líquido?',
        opciones: [
          { id: 'c', texto: '50 °C', correcta: true },
          { id: 'sin-restar', texto: 'unos 310 °C', error: 'CI-SIN-RESTAR',
            siFuera: 'Es cierto que cada grado suma 0,385 Ω. Pero solo cuentan los ohmios de más: a 0 °C ya tenía 100 Ω. Hay que restarlos antes de dividir.' },
          { id: 'ohmios', texto: '19,25 °C', error: 'CI-OTRA-MAGNITUD',
            siFuera: 'Es cierto que la resistencia subió 19,25 Ω. Pero esos son ohmios, no grados: cada grado sube solo 0,385 Ω, así que hacen falta más grados.' },
        ],
        porque: 'Subió 19,25 Ω, y cada grado sube 100 · 0,00385 = 0,385 Ω. Entonces 19,25 / 0,385 = 50 °C.',
      },
      fuente: 'Norma IEC 60751 (termómetros de resistencia de platino): 100 Ω a 0 °C y 138,51 Ω a 100 °C.',
    },
    resuelve: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm + 900), q = casoOhm(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Por una resistencia pasan ${f(q.mA)} mA cuando se le ponen ${f(q.V)} V. ¿Cuánto vale la resistencia?`],
            datos: [D.ohm, D.mA],
            pasos: [
              { tipo: 'pide', texto: ['Piden la resistencia ', RR, ', en ohmios.'] },
              { tipo: 'datos', texto: `${f(q.V)} V y ${f(q.mA)} mA, que son ${f(q.mA / 1000, 3)} A.` },
              { tipo: 'regla', texto: 'De la ley de Ohm se despeja la resistencia: el voltaje entre la corriente.', ecuacion: [RR, ' = ', frac(VV, II)] },
              { tipo: 'cuentas', texto: 'Se reemplaza, con la corriente en amperes:', ecuacion: [RR, ' = ', frac(f(q.V), f(q.mA / 1000, 3)), ' = ', pR(fO(q.bien))] },
              { tipo: 'sentido', texto: 'Una resistencia grande: con unos pocos voltios deja pasar solo milésimas de ampere.' },
            ],
            respuesta: [RR, ' = ', pR(fO(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un alambre de nicromo mide ${f(q.L)} m y tiene ${f(q.A)} mm² de área de corte. ¿Cuál es su resistencia?`],
            datos: [D.rho, D.nicromo, D.mm2],
            pasos: [
              { tipo: 'pide', texto: ['Piden la resistencia ', RR, ' del alambre.'] },
              { tipo: 'datos', texto: `${f(q.L)} m de largo y ${f(q.A)} mm² de área, que son ${f(q.A)} × 10⁻⁶ m².` },
              { tipo: 'regla', texto: 'La resistencia de un alambre es su resistividad por el largo entre el área.', ecuacion: [RR, ' = ρ · ', frac('L', 'A')] },
              { tipo: 'cuentas', texto: 'Se reemplaza, con el área en metros cuadrados. Los 10⁻⁶ de arriba y de abajo se van:', ecuacion: [RR, ' = 1,1 × ', diez('−6'), ' · ', frac(f(q.L), [`${f(q.A)} × `, diez('−6')]), ' = ', pR(fO(q.bien))] },
              { tipo: 'sentido', texto: 'Unos pocos ohmios: lo que tiene la resistencia de una hornilla o de un calentador.' },
            ],
            respuesta: [RR, ' = ', pR(fO(q.bien))],
          };
        }
        return {
          enunciado: [`Un alambre tiene ${f(q.R)} Ω. Otro, del mismo material, tiene ${VECES[q.a]} de largo y ${VECES[q.b]} de diámetro. ¿Cuál es su resistencia?`],
          datos: [D.rho, D.circulo],
          pasos: [
            { tipo: 'pide', texto: ['Piden la resistencia ', RR, ' del segundo alambre.'] },
            { tipo: 'datos', texto: `El primero tiene ${f(q.R)} Ω; el largo se multiplica por ${q.a} y el diámetro por ${q.b}.` },
            { tipo: 'regla', texto: `El área depende del diámetro al cuadrado: se multiplica por ${q.b}² = ${q.b * q.b}. La resistencia crece con el largo y baja con el área.`, ecuacion: [RR, ' = ρ · ', frac('L', 'A')] },
            { tipo: 'cuentas', texto: 'Se multiplica por el cambio del largo y se divide entre el del área:', ecuacion: [RR, ` = ${f(q.R)} · `, frac(String(q.a), String(q.b * q.b)), ' = ', pR(fO(q.bien))] },
            { tipo: 'sentido', texto: 'El diámetro pesa más que el largo, porque va al cuadrado.' },
          ],
          respuesta: [RR, ' = ', pR(fO(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm), q = casoOhm((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Por una resistencia pasan ${f(q.mA)} mA cuando se le ponen ${f(q.V)} V. ¿Cuánto vale la resistencia?`],
            datos: [D.ohm, D.mA],
            opciones: opciones(q.bien, [
              { id: 'ma', valor: q.err[0], error: 'CI-UNID', siFuera: t => `Dividir el voltaje entre la corriente está bien, pero la corriente va en amperes: ${f(q.mA)} mA son ${f(q.mA / 1000, 3)} A. Con miliamperes sale ${t}.` },
              { id: 'por', valor: q.err[1], error: 'CI-OHM-POR', siFuera: t => `Pasar a amperes está bien, pero la resistencia es el voltaje entre la corriente, no por la corriente. Multiplicando sale ${t}.` },
              { id: 'inv', valor: q.err[2], error: 'CI-OHM-INV', siFuera: t => `Pasar a amperes está bien, pero va el voltaje entre la corriente, no al revés. Con la división invertida sale ${t}.` },
            ], fO),
            solucion: { texto: `Son ${f(q.mA / 1000, 3)} A. El voltaje entre la corriente:`, ecuacion: [RR, ' = ', frac(f(q.V), f(q.mA / 1000, 3)), ' = ', pR(fO(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un alambre de nicromo mide ${f(q.L)} m y tiene ${f(q.A)} mm² de área de corte. ¿Cuál es su resistencia?`],
            datos: [D.rho, D.nicromo, D.mm2],
            opciones: opciones(q.bien, [
              { id: 'mm2', valor: q.err[0], error: 'CI-UNID', siFuera: t => `Usar la resistividad por el largo entre el área está bien, pero el área va en metros cuadrados: ${f(q.A)} × 10⁻⁶ m². Con ${f(q.A)} sin convertir sale ${t}.` },
              { id: 'inv', valor: q.err[1], error: 'PR4', siFuera: t => `Pasar el área a metros cuadrados está bien, pero el largo va arriba y el área abajo: más largo, más resistencia. Con el área arriba y el largo abajo sale ${t}.` },
              { id: 'mil', valor: q.err[2], error: 'CI-UNID', siFuera: t => `La fórmula está bien, pero 1 mm² es 10⁻⁶ m², no 10⁻³ m²: el milímetro va al cuadrado. Con 10⁻³ sale ${t}.` },
            ], fO),
            solucion: { texto: `Con el área en metros cuadrados, ${f(q.A)} × 10⁻⁶ m²:`, ecuacion: [RR, ' = 1,1 × ', diez('−6'), ' · ', frac(f(q.L), [`${f(q.A)} × `, diez('−6')]), ' = ', pR(fO(q.bien))] },
          };
        }
        return {
          pregunta: [`Un alambre tiene ${f(q.R)} Ω. Otro, del mismo material, tiene ${VECES[q.a]} de largo y ${VECES[q.b]} de diámetro. ¿Cuál es su resistencia?`],
          datos: [D.rho, D.circulo],
          opciones: opciones(q.bien, [
            { id: 'diam', valor: q.err[0], error: 'CI-DIAM', siFuera: t => `Multiplicar por el largo y dividir entre el grosor está bien, pero el área crece con el diámetro al cuadrado: ${q.b * q.b} veces. Con el diámetro sin elevar sale ${t}.` },
            { id: 'inv', valor: q.err[1], error: 'PR4', siFuera: t => `Elevar el diámetro al cuadrado está bien, pero el largo multiplica y el área divide. Al revés sale ${t}.` },
            { id: 'todo', valor: q.err[2], error: 'PR4', siFuera: t => `Elevar el diámetro al cuadrado está bien, pero más área deja pasar más corriente: divide la resistencia. Multiplicando todo sale ${t}.` },
          ], fO),
          solucion: { texto: `El área se multiplica por ${q.b}² = ${q.b * q.b}; el largo, por ${q.a}:`, ecuacion: [RR, ` = ${f(q.R)} · `, frac(String(q.a), String(q.b * q.b)), ' = ', pR(fO(q.bien))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 3: serie y paralelo. Los focos de 4 Ω de una maqueta, con una batería. En el juego los focos van solo en serie
  // (de uno a tres). Se reserva: al agregar un foco igual en paralelo, la batería entrega el doble (Predice; C1 y CI-REQ).
  // =====================================================================================================================
  const enSerie = (n, V, o = {}) => FIG({ estilo: o.esquema ? 'esquema' : 'objeto', fuente: { tipo: 'bateria', bloque: true, rotulo: `${f(V)} V` },
    serie: Array.from({ length: n }, () => ({ tipo: 'foco', brillo: Math.min(1, (V / n) ** 2 / 144), rotulo: `${f(V / n)} V`, color: 'o' })),
    abajo: { tipo: 'A', lectura: `${f(V / (4 * n), 3)} A` } });
  const enParalelo = (total, ramas, o = {}) => FIG({ estilo: o.esquema ? 'esquema' : 'objeto', fuente: { tipo: 'bateria', bloque: true, rotulo: '12 V', corriente: total },
    ramas: ramas.map(t => ({ tipo: 'foco', brillo: 0.8, corriente: t })) });
  const esq = (fuente, serie, ramas, mas) => FIG(Object.assign({ estilo: 'esquema', fuente: typeof fuente === 'string' ? { rotulo: fuente } : fuente, serie, ramas }, mas));
  const Rr = (rot, mas) => Object.assign({ tipo: 'R', rotulo: rot }, mas);

  // Ejemplos de la idea 3. Cuentas rehechas aparte en la prueba: 3+5; 6·3/9; 12/6; 12/4; 9/3; 24·9/12; 12/3+12/6;
  // 4+6·3/9; 12/(5−2)→4; 12/3; 18/5·2/6; √100; 12/6; 12/2+12/3+12/6; (30−12)/(12/10). Letras de nivel 3: E, B, D, C, A.
  const EJEMPLOS_SP = [
    { nivel: 1, titulo: 'Dos resistencias en serie',
      figura: esq('pila', [Rr('3 Ω'), Rr('5 Ω')]),
      enunciado: ['Una resistencia de 3 Ω y otra de 5 Ω se conectan en serie, una tras otra. ¿Cuál es la resistencia equivalente?'],
      datos: [D.serie],
      solucion: [{ texto: 'En serie, la corriente pasa por las dos, una después de la otra: las resistencias se suman.', ecuacion: [REQ, ' = 3 + 5 = ', pR('8 Ω')] }],
      respuesta: [REQ, ' = ', pR('8 Ω')] },
    { nivel: 1, titulo: 'Dos resistencias en paralelo',
      figura: esq('pila', [], [Rr('6 Ω'), Rr('3 Ω')]),
      enunciado: ['Una resistencia de 6 Ω y otra de 3 Ω se conectan en paralelo. ¿Cuál es la resistencia equivalente?'],
      datos: [D.paralelo],
      solucion: [{ texto: 'En paralelo se suman las inversas. Con un sexto más dos sextos:', ecuacion: [frac('1', REQ), ' = ', frac('1', '6'), ' + ', frac('1', '3'), ' = ', frac('3', '6'), SEP, REQ, ' = ', pR('2 Ω')] }],
      respuesta: [REQ, ' = ', pR('2 Ω')] },
    { nivel: 1, titulo: 'La corriente de una serie',
      enunciado: ['Una resistencia de 2 Ω y otra de 4 Ω, en serie, se conectan a una batería de 12 V. ¿Qué corriente pasa por ellas?'],
      datos: [D.serie, D.ohm],
      solucion: [{ texto: 'Las dos juntas equivalen a 2 + 4 = 6 Ω. La batería ve esa resistencia:', ecuacion: [II, ' = ', frac(VV, REQ), ' = ', frac('12', '6'), ' = ', pI('2 A')] }],
      respuesta: [II, ' = ', pI('2 A')] },
    { nivel: 1, titulo: 'Una rama del paralelo',
      figura: esq('12 V', [], [Rr('4 Ω', { corriente: '?' }), Rr('6 Ω')]),
      enunciado: ['Una resistencia de 4 Ω y otra de 6 Ω, en paralelo, se conectan a una batería de 12 V. ¿Qué corriente pasa por la de 4 Ω?'],
      datos: [D.paralelo, D.ohm],
      solucion: [{ texto: 'En paralelo, cada resistencia está conectada directo a la batería: recibe los 12 V enteros.', ecuacion: [II, ' = ', frac('12', '4'), ' = ', pI('3 A')] }],
      respuesta: [II, ' = ', pI('3 A')] },
    { nivel: 1, titulo: 'Tres iguales en paralelo',
      enunciado: ['Tres resistencias iguales, de 9 Ω cada una, se conectan en paralelo. ¿Cuál es la resistencia equivalente?'],
      datos: [D.paralelo],
      solucion: [{ texto: 'Se suman las tres inversas, que son iguales:', ecuacion: [frac('1', REQ), ' = ', frac('1', '9'), ' + ', frac('1', '9'), ' + ', frac('1', '9'), ' = ', frac('3', '9'), SEP, REQ, ' = ', pR('3 Ω')] }],
      respuesta: [REQ, ' = ', pR('3 Ω')] },
    { nivel: 2, titulo: 'Cómo se reparte el voltaje',
      figura: esq('24 V', [Rr('3 Ω'), Rr('9 Ω', { voltimetro: '?' })]),
      enunciado: ['Una resistencia de 3 Ω y otra de 9 Ω, en serie, se conectan a 24 V. ¿Qué voltaje hay entre los extremos de la de 9 Ω?'],
      datos: [D.serie, D.ohm],
      solucion: [
        { texto: 'Primero la corriente, que es la misma en las dos:', ecuacion: [II, ' = ', frac('24', '3 + 9'), ' = 2 A'] },
        { texto: 'Con esa corriente, la ley de Ohm en la de 9 Ω:', ecuacion: [VV, ' = 2 · 9 = ', pV('18 V')] },
      ],
      respuesta: [VV, ' = ', pV('18 V')] },
    { nivel: 2, titulo: 'Lo que entrega la batería',
      enunciado: ['Una resistencia de 3 Ω y otra de 6 Ω, en paralelo, se conectan a una batería de 12 V. ¿Qué corriente entrega la batería?'],
      datos: [D.paralelo, D.ohm],
      solucion: [
        { texto: 'Cada rama recibe 12 V: por una pasan 12 / 3 = 4 A y por la otra, 12 / 6 = 2 A.' },
        { texto: 'La batería entrega las dos corrientes:', ecuacion: [II, ' = 4 + 2 = ', pI('6 A')] },
      ],
      respuesta: [II, ' = ', pI('6 A')] },
    { nivel: 2, titulo: 'Un circuito mixto',
      figura: esq('pila', [Rr('4 Ω')], [Rr('6 Ω'), Rr('3 Ω')]),
      enunciado: ['Una resistencia de 4 Ω está en serie con un grupo de dos resistencias en paralelo, de 6 Ω y 3 Ω. ¿Cuál es la resistencia equivalente de todo?'],
      datos: [D.serie, D.paralelo],
      solucion: [
        { texto: 'Primero el paralelo: un sexto más un tercio es un medio.', ecuacion: [frac('1', '6'), ' + ', frac('1', '3'), ' = ', frac('1', '2'), SEP, 'el paralelo equivale a 2 Ω'] },
        { texto: 'Ese grupo queda en serie con la de 4 Ω:', ecuacion: [REQ, ' = 4 + 2 = ', pR('6 Ω')] },
      ],
      respuesta: [REQ, ' = ', pR('6 Ω')] },
    { nivel: 2, titulo: 'La rama desconocida',
      figura: esq({ rotulo: '12 V', corriente: '5 A' }, [], [Rr('6 Ω', { corriente: '2 A' }), Rr('?')]),
      enunciado: ['Una batería de 12 V entrega 5 A a dos resistencias en paralelo. Por una, de 6 Ω, pasan 2 A. ¿Cuánto vale la otra resistencia?'],
      datos: [D.paralelo, D.ohm],
      solucion: [
        { texto: 'Lo que entrega la batería se reparte entre las dos ramas: por la otra pasan 5 − 2 = 3 A.' },
        { texto: 'Esa rama también recibe los 12 V:', ecuacion: [RR, ' = ', frac('12', '3'), ' = ', pR('4 Ω')] },
      ],
      respuesta: [RR, ' = ', pR('4 Ω')] },
    { nivel: 2, titulo: 'Cuántos focos en paralelo',
      enunciado: ['Se tienen focos iguales de 12 Ω. ¿Cuántos hay que conectar en paralelo para que la resistencia equivalente sea de 3 Ω?'],
      datos: [D.paralelo],
      solucion: [
        { texto: 'Con n focos iguales en paralelo se suman n inversas iguales: la equivalente es la de uno entre n.' },
        { texto: 'Se busca el n que da 3 Ω:', ecuacion: [frac('12', 'n'), ' = 3', SEP, 'n = ', neg('4 focos')] },
      ],
      respuesta: ['n = ', neg('4 focos')] },
    { nivel: 3, titulo: 'La corriente de una rama',
      figura: esq('18 V', [Rr('3 Ω')], [Rr('6 Ω', { corriente: '?' }), Rr('3 Ω')]),
      enunciado: ['Una resistencia de 3 Ω está en serie con dos resistencias en paralelo, de 6 Ω y 3 Ω. Todo se conecta a 18 V. ¿Qué corriente pasa por la de 6 Ω?'],
      alternativas: ['3,6 A', '2,4 A', '1,8 A', '3 A', '1,2 A'],
      datos: [D.serie, D.paralelo, D.ohm],
      solucion: [
        { texto: 'El paralelo de 6 Ω y 3 Ω equivale a 2 Ω; con la de 3 Ω en serie, son 5 Ω. La batería entrega:', ecuacion: [II, ' = ', frac('18', '5'), ' = 3,6 A'] },
        { texto: 'Esa corriente pasa por el grupo de 2 Ω: su voltaje es 3,6 · 2 = 7,2 V. Es el voltaje de la de 6 Ω:', ecuacion: [II, ' = ', frac('7,2', '6'), ' = ', pI('1,2 A')] },
        { texto: '3,6 A es la corriente total; 2,4 A es la de la otra rama, de 3 Ω; 1,8 A reparte la total por mitades; 3 A conecta la de 6 Ω directo a los 18 V.' },
      ],
      respuesta: [neg('E'), ', ', pI('1,2 A')] },
    { nivel: 3, titulo: 'Las mismas, de dos maneras',
      enunciado: ['Con varias resistencias iguales se arman dos conexiones: todas en serie y todas en paralelo. La equivalente en serie resulta 100 veces la equivalente en paralelo. ¿Cuántas resistencias son?'],
      alternativas: ['100 resistencias', '10 resistencias', '50 resistencias', '1000 resistencias', '20 resistencias'],
      datos: [D.serie, D.paralelo],
      solucion: [
        { texto: 'Con n resistencias de valor R: en serie dan n · R y en paralelo, R entre n.' },
        { texto: 'Se divide una entre la otra y se iguala a 100:', ecuacion: [frac('n · R', 'R / n'), ' = n² = 100', SEP, 'n = ', neg('10 resistencias')] },
        { texto: '100 resistencias toma la razón como el número; 50 resistencias la divide entre 2; 1000 resistencias la multiplica por 10; 20 resistencias duplica el resultado.' },
      ],
      respuesta: [neg('B'), ', 10 resistencias'] },
    { nivel: 3, titulo: 'Un cable sobre un foco',
      figura: esq('12 V', [{ tipo: 'foco', brillo: 0.4, rotulo: '6 Ω' }, { tipo: 'foco', brillo: 0.4, rotulo: '6 Ω' }]),
      enunciado: ['Dos focos de 6 Ω están en serie con una batería de 12 V. Con un cable sin resistencia se unen los dos contactos del segundo foco. ¿Qué corriente pasa ahora por el primero?'],
      alternativas: ['1 A', '0 A', '0,5 A', '2 A', '4 A'],
      datos: [D.serie, D.ohm, 'Un cable sin resistencia tiene 0 V entre sus extremos'],
      solucion: [
        { texto: 'El cable une los contactos del segundo foco: entre ellos quedan 0 V y, sin voltaje, por ese foco no pasa corriente. Toda pasa por el cable, y en el circuito queda solo el primer foco.' },
        { texto: 'Toda la batería queda sobre ese foco:', ecuacion: [II, ' = ', frac('12', '6'), ' = ', pI('2 A')] },
        { texto: '1 A es la corriente de antes, con los dos focos; 0 A apaga los dos; 0,5 A suma otra resistencia en vez de quitarla; 4 A pone los dos focos en paralelo.' },
      ],
      respuesta: [neg('D'), ', ', pI('2 A')] },
    { nivel: 3, titulo: 'Tres ramas distintas',
      figura: esq({ rotulo: '12 V', corriente: '?' }, [], [Rr('2 Ω'), Rr('3 Ω'), Rr('6 Ω')]),
      enunciado: ['Tres resistencias, de 2 Ω, 3 Ω y 6 Ω, se conectan en paralelo a una batería de 12 V. ¿Qué corriente entrega la batería?'],
      alternativas: ['unos 1,09 A', '6 A', '12 A', '1 A', '4 A'],
      datos: [D.paralelo, D.ohm],
      solucion: [
        { texto: 'Cada rama recibe los 12 V: pasan 12 / 2 = 6 A, 12 / 3 = 4 A y 12 / 6 = 2 A.' },
        { texto: 'La batería entrega la suma de las tres:', ecuacion: [II, ' = 6 + 4 + 2 = ', pI('12 A')] },
        { texto: 'Unos 1,09 A las pone en serie, con 11 Ω; 6 A cuenta solo la rama de 2 Ω; 1 A da la resistencia equivalente, 1 Ω, como si fuera la corriente; 4 A cuenta solo la rama de 3 Ω.' },
      ],
      respuesta: [neg('C'), ', ', pI('12 A')] },
    { nivel: 3, titulo: 'La segunda resistencia',
      figura: esq('30 V', [Rr('10 Ω', { voltimetro: '12 V' }), Rr('?')]),
      enunciado: ['Dos resistencias en serie se conectan a 30 V. La primera es de 10 Ω y un voltímetro marca 12 V entre sus extremos. ¿Cuánto vale la segunda resistencia?'],
      alternativas: ['15 Ω', '25 Ω', 'unos 6,67 Ω', '21,6 Ω', '18 Ω'],
      datos: [D.serie, D.ohm],
      solucion: [
        { texto: 'La corriente sale de la primera resistencia, y es la misma en la segunda:', ecuacion: [II, ' = ', frac('12', '10'), ' = 1,2 A'] },
        { texto: 'A la segunda le queda el resto del voltaje, 30 − 12 = 18 V:', ecuacion: [RR, ' = ', frac('18', '1,2'), ' = ', pR('15 Ω')] },
        { texto: '25 Ω es la resistencia total, 30 entre 1,2; unos 6,67 Ω invierte la proporción de los voltajes; 21,6 Ω multiplica 18 por 1,2; 18 Ω da el voltaje como si fueran ohmios.' },
      ],
      respuesta: [neg('A'), ', ', pR('15 Ω')] },
  ];

  // «Así se resuelve» y «Ahora tú» de la idea 3: 0 el voltaje de una resistencia en serie; 1 la corriente que entrega la
  // batería a un paralelo; 2 la corriente total de un circuito mixto.
  const fA = v => valor(v, 'A'), fV = v => valor(v, 'V');
  function casoSP(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const a = r.de([2, 3, 4, 6]), b = r.de([4, 6, 8, 12]), V = r.de(resuelto ? [18, 30] : [12, 24, 36]);
      const bien = V * b / (a + b), err = [V / 2, V * a / (a + b), V];
      return a !== b && exacto(bien, 1) && exacto(V / (a + b), 2) && lejos(bien, fV, ...err) && { tipo, a, b, V, I: V / (a + b), bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const a = r.de([3, 4, 6]), b = r.de([6, 12]), V = r.de(resuelto ? [36, 6] : [12, 24]);
      const bien = V / a + V / b, err = [V / (a + b), V / a, V * a * b / (a + b)];
      return a !== b && exacto(bien, 2) && lejos(bien, fA, ...err) && { tipo, a, b, V, bien, err };
    });
    return elegir(() => {
      const a = r.de([2, 4, 6]), [b, cc] = r.de([[6, 3], [12, 4], [12, 6], [6, 6], [4, 4]]), V = r.de(resuelto ? [18, 30] : [12, 24, 36]);
      const p = b * cc / (b + cc), bien = V / (a + p), err = [V / (a + b + cc), V / p, V / (a + (b + cc) / 2)];
      return exacto(bien, 2) && lejos(bien, fA, ...err) && { tipo, a, b, c: cc, p, V, bien, err };
    });
  }

  const serieParalelo = {
    id: 'serie-paralelo',
    titulo: 'Serie y paralelo',
    pregunta: '¿Qué cambia si dos focos van uno tras otro o lado a lado?',
    temas: ['Resistencias en serie y en paralelo'],
    pieza: 'fis-electrico',
    aprendizaje: 'En serie se suman las resistencias y se reparte el voltaje; en paralelo, el voltaje es el mismo y se suman las corrientes.',
    actividad: 'Agregar focos en serie a una batería y leer la corriente y el voltaje.',
    lee: {
      tarjetas: [
        { titulo: 'Los focos de una maqueta', texto: ['Una maqueta lleva foquitos iguales y una batería. Cada foco tiene dos contactos. En serie, los focos van uno tras otro: el segundo contacto de un foco se une al primero del siguiente, y la carga pasa por todos.'],
          dibujo: enSerie(2, 12) },
        { titulo: 'Un foco como resistencia', texto: ['En esta idea, cada foco es una resistencia de 4 Ω que no cambia: es un modelo. El voltímetro dice qué voltaje hay entre los dos contactos de cada foco, y el amperímetro, la corriente que vuelve a la batería.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Agrega focos, uno tras otro, sin cambiar la batería. Mira el voltaje que recibe cada foco y la corriente. Después cambia la batería. Hay otra manera de conectar dos focos, lado a lado, que el juego no muestra.'] },
      ],
    },
    ejemplos: EJEMPLOS_SP,
    juega: {
      pieza: 'fis-electrico',
      consigna: 'Focos iguales de 4 Ω, uno tras otro, con una batería y un amperímetro. Tú eliges cuántos focos y qué batería.',
      mision: {
        texto: 'Haz que por tres focos en serie pasen 1,5 A.',
        logrado: val => val.n === 3 && val.V === 18,
        bien: 'Listo: 18 V repartidos entre tres focos, 6 V cada uno.',
        pista: 'Pon tres focos y sube el voltaje de la batería.',
      },
      voz: '¿Qué pasa con cada foco cuando agregas otro?',
      leyenda: [
        { s: VV, t: 'voltaje de la batería o de un foco' },
        { s: II, t: 'corriente, en amperes' },
      ],
      controles: [
        { id: 'n', etiqueta: 'Focos en serie', min: 1, max: 3, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'V', etiqueta: 'Voltaje de la batería, V', color: 'c-o', min: 6, max: 18, paso: 6, inicio: 12, unidad: 'V', decimales: 0 },
      ],
      dibujo: val => enSerie(val.n, val.V),
      lectura: val => [VV, ` de cada foco: ${f(val.V)} / ${val.n} = ${f(val.V / val.n)} V. `, II, ` = ${f(val.V / (4 * val.n), 3)} A`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un foco solo, conectado a la batería de 12 V, deja pasar 3 A. Se agrega otro foco igual en paralelo: cada foco, con sus dos contactos unidos a los bornes de la batería. ¿Cuánta corriente entrega ahora la batería?',
      datos: ['Los dos focos son iguales', 'Borne: cada uno de los dos extremos de la batería'],
      opciones: [
        { id: 'c', texto: '6 A: el doble', correcta: true },
        { id: 'igual', texto: '3 A, repartidos entre los dos focos', error: 'C1',
          siFuera: 'Es cierto que la batería es la misma. Pero una batería no entrega siempre la misma corriente: mantiene su voltaje. Cada foco está conectado directo a los 12 V y pide lo suyo.' },
        { id: 'mitad', texto: '1,5 A: con más focos pasa menos', error: 'CI-REQ',
          siFuera: 'Es cierto que en serie pasa menos corriente al agregar focos, como en el juego. Pero aquí el foco nuevo no se pone en el camino del primero: abre un camino más.' },
      ],
      dibujo: enParalelo('? A', ['', '']),
      revelar: enParalelo('6 A', ['3 A', '3 A']),
      coincide: 'Coincide: cada foco recibe los 12 V y deja pasar 3 A; la batería entrega 6 A.',
    },
    mira: {
      haz: ['Mira la batería', 'Pásalo al esquema', 'Ponlos en serie', 'Cambia una resistencia', 'Regrésalos a paralelo'],
      pieza: 'fis-electrico',
      datos: { pasos: [
        enParalelo('', ['3 A', '3 A']).datos,
        enParalelo('6 A', ['3 A', '3 A']).datos,
        esq({ rotulo: '12 V', corriente: '6 A' }, [], [Rr('4 Ω'), Rr('4 Ω')]).datos,
        esq({ rotulo: '12 V', corriente: '1,5 A' }, [Rr('4 Ω', { voltimetro: '6 V' }), Rr('4 Ω', { voltimetro: '6 V' })]).datos,
        esq({ rotulo: '12 V', corriente: '2 A' }, [Rr('2 Ω', { voltimetro: '4 V' }), Rr('4 Ω', { voltimetro: '8 V' })]).datos,
        esq({ rotulo: '12 V', corriente: '6 A' }, [], [Rr('3 Ω', { corriente: '4 A' }), Rr('6 Ω', { corriente: '2 A' })]).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'En paralelo, cada foco tiene sus dos contactos en los bornes de la batería: recibe los 12 V enteros y, con sus 4 Ω, deja pasar 3 A, como si estuviera solo.', ecuacion: [II, ' = ', frac('12', '4'), ' = 3 A en cada foco'] },
        { estado: { paso: 1 }, texto: 'La batería alimenta los dos caminos a la vez: entrega la suma de las dos corrientes. Mantiene su voltaje, no su corriente.', ecuacion: [II, ' = 3 + 3 = 6 A'] },
        { estado: { paso: 2 }, texto: 'Para la batería, los dos focos son como una sola resistencia, la equivalente, menor que cada una. En el esquema, la batería son dos rayas y cada foco, un zigzag.', ecuacion: [REQ, ' = ', frac('12', '6'), ' = 2 Ω', SEP, frac('1', REQ), ' = ', frac('1', '4'), ' + ', frac('1', '4')] },
        { estado: { paso: 3 }, texto: 'En serie hay un solo camino: la misma corriente pasa por los dos focos y las resistencias se suman. Cada foco recibe una parte del voltaje.', ecuacion: [REQ, ' = 4 + 4 = 8 Ω', SEP, II, ' = ', frac('12', '8'), ' = 1,5 A'] },
        { estado: { paso: 4 }, texto: 'Si las resistencias en serie son distintas, la corriente sigue siendo una sola, y la resistencia mayor se queda con más voltaje.', ecuacion: [V1, ' = 2 · 2 = 4 V', SEP, V2, ' = 2 · 4 = 8 V'] },
        { estado: { paso: 5 }, texto: 'Si las resistencias en paralelo son distintas, el voltaje sigue siendo uno solo, y por la resistencia menor pasa más corriente.', ecuacion: [I1, ' = ', frac('12', '3'), ' = 4 A', SEP, I2, ' = ', frac('12', '6'), ' = 2 A'] },
      ],
    },
    regla: {
      texto: 'En serie, la corriente pasa por una resistencia y después por la otra: es la misma en las dos, los voltajes se suman y la equivalente es la suma. En paralelo, las dos están conectadas a los mismos dos puntos: tienen el mismo voltaje, las corrientes se suman y la equivalente es menor que cada una.',
      ecuacion: ['Serie: ', REQ, ' = ', R1, ' + ', R2, SEP, 'Paralelo: ', frac('1', REQ), ' = ', frac('1', R1), ' + ', frac('1', R2)],
      condicion: 'los cables no tienen resistencia y cada resistencia mantiene su valor; para saber si es serie o paralelo se miran las conexiones, no la forma del dibujo.',
      voz: 'En serie, una sola corriente; en paralelo, un solo voltaje.',
      dibujo: esq({ rotulo: '12 V', corriente: '6 A' }, [], [Rr('3 Ω', { corriente: '4 A' }), Rr('6 Ω', { corriente: '2 A' })]),
    },
    mundo: {
      hecho: 'En tu casa, todo va en paralelo',
      parrafos: [
        'En el Perú, la electricidad llega a las casas a 220 V. Cada tomacorriente tiene dos contactos unidos a los mismos dos cables: todo lo que se enchufa queda en paralelo y recibe los 220 V, haya uno o diez aparatos encendidos.',
        'Por eso se puede apagar un foco sin apagar la refrigeradora. Pero las corrientes de todos los aparatos se suman en los cables de entrada. Si la suma pasa del límite, una llave del tablero corta la corriente para que los cables no se recalienten.',
      ],
      pregunta: {
        texto: 'En un mismo circuito de una casa funcionan a la vez una terma que pide 7 A, una plancha que pide 5 A y un hervidor que pide 8 A. ¿Qué corriente pasa por el cable que los alimenta?',
        opciones: [
          { id: 'c', texto: '20 A', correcta: true },
          { id: 'mayor', texto: '8 A', error: 'CI-MAYOR',
            siFuera: 'Es cierto que el hervidor es el que más pide. Pero los otros dos también están conectados: cada uno abre su propio camino, y el cable de entrada lleva la corriente de los tres.' },
          { id: 'promedio', texto: 'unos 6,67 A', error: 'C11',
            siFuera: 'Es cierto que la corriente se reparte entre los tres aparatos. Pero se reparte después del cable de entrada: por ese cable pasa la suma, no el promedio.' },
        ],
        porque: 'En paralelo, las corrientes se suman: 7 + 5 + 8 = 20 A. Una llave de 16 A cortaría.',
      },
      fuente: 'Ministerio de Energía y Minas del Perú, Código Nacional de Electricidad – Utilización: 220 V y 60 Hz.',
    },
    resuelve: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm + 900), q = casoSP(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Una resistencia de ${q.a} Ω y otra de ${q.b} Ω, en serie, se conectan a ${q.V} V. ¿Qué voltaje hay entre los extremos de la de ${q.b} Ω?`],
            dibujo: esq(`${q.V} V`, [Rr(`${q.a} Ω`), Rr(`${q.b} Ω`, { voltimetro: '?' })]),
            datos: [D.serie, D.ohm],
            pasos: [
              { tipo: 'pide', texto: ['Piden el voltaje ', VV, ` de la resistencia de ${q.b} Ω.`] },
              { tipo: 'datos', texto: `${q.a} Ω y ${q.b} Ω en serie, con ${q.V} V entre las dos juntas.` },
              { tipo: 'regla', texto: 'En serie pasa una sola corriente: sale del voltaje total entre la resistencia equivalente, que es la suma.', ecuacion: [II, ' = ', frac(VV, [R1, ' + ', R2])] },
              { tipo: 'cuentas', texto: 'Primero la corriente; después, la ley de Ohm en la resistencia pedida:', ecuacion: [II, ' = ', frac(String(q.V), `${q.a} + ${q.b}`), ` = ${f(q.I)} A`, SEP, VV, ` = ${f(q.I)} · ${q.b} = `, pV(fV(q.bien))] },
              { tipo: 'sentido', texto: `A la otra le quedan ${f(q.V - q.bien, 1)} V: entre las dos suman los ${q.V} V. La resistencia mayor se queda con más voltaje.` },
            ],
            respuesta: [VV, ' = ', pV(fV(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Una resistencia de ${q.a} Ω y otra de ${q.b} Ω, en paralelo, se conectan a una batería de ${q.V} V. ¿Qué corriente entrega la batería?`],
            dibujo: esq({ rotulo: `${q.V} V`, corriente: '?' }, [], [Rr(`${q.a} Ω`), Rr(`${q.b} Ω`)]),
            datos: [D.paralelo, D.ohm],
            pasos: [
              { tipo: 'pide', texto: ['Piden la corriente ', II, ' que entrega la batería.'] },
              { tipo: 'datos', texto: `${q.a} Ω y ${q.b} Ω en paralelo: cada una recibe los ${q.V} V.` },
              { tipo: 'regla', texto: 'En paralelo, cada rama tiene el voltaje de la batería, y la batería entrega la suma de las corrientes de las ramas.', ecuacion: [II, ' = ', frac(VV, R1), ' + ', frac(VV, R2)] },
              { tipo: 'cuentas', texto: 'Se halla la corriente de cada rama y se suman:', ecuacion: [II, ' = ', frac(String(q.V), String(q.a)), ' + ', frac(String(q.V), String(q.b)), ` = ${f(q.V / q.a)} + ${f(q.V / q.b)} = `, pI(fA(q.bien))] },
              { tipo: 'sentido', texto: `Más que con una sola de las dos resistencias: la segunda rama es un camino más, no un freno más.` },
            ],
            respuesta: [II, ' = ', pI(fA(q.bien))],
          };
        }
        return {
          enunciado: [`Una resistencia de ${q.a} Ω está en serie con dos en paralelo, de ${q.b} Ω y ${q.c} Ω. Todo se conecta a ${q.V} V. ¿Qué corriente entrega la batería?`],
          dibujo: esq({ rotulo: `${q.V} V`, corriente: '?' }, [Rr(`${q.a} Ω`)], [Rr(`${q.b} Ω`), Rr(`${q.c} Ω`)]),
          datos: [D.serie, D.paralelo, D.ohm],
          pasos: [
            { tipo: 'pide', texto: ['Piden la corriente ', II, ' que entrega la batería.'] },
            { tipo: 'datos', texto: `${q.a} Ω en serie con el paralelo de ${q.b} Ω y ${q.c} Ω; ${q.V} V.` },
            { tipo: 'regla', texto: 'Se reduce de adentro hacia afuera: primero el paralelo a una sola resistencia; después se suma la que está en serie.', ecuacion: [frac('1', sub(RR, 'p')), ' = ', frac('1', R2), ' + ', frac('1', R3), SEP, REQ, ' = ', R1, ' + ', sub(RR, 'p')] },
            { tipo: 'cuentas', texto: `El paralelo equivale a ${f(q.p)} Ω. Con la de ${q.a} Ω en serie:`, ecuacion: [REQ, ` = ${q.a} + ${f(q.p)} = ${f(q.a + q.p)} Ω`, SEP, II, ' = ', frac(String(q.V), f(q.a + q.p)), ' = ', pI(fA(q.bien))] },
            { tipo: 'sentido', texto: 'Toda esa corriente pasa por la resistencia en serie y después se reparte entre las dos ramas.' },
          ],
          respuesta: [II, ' = ', pI(fA(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm), q = casoSP((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Una resistencia de ${q.a} Ω y otra de ${q.b} Ω, en serie, se conectan a ${q.V} V. ¿Qué voltaje hay entre los extremos de la de ${q.b} Ω?`],
            dibujo: esq(`${q.V} V`, [Rr(`${q.a} Ω`), Rr(`${q.b} Ω`, { voltimetro: '?' })]),
            datos: [D.serie, D.ohm],
            opciones: opciones(q.bien, [
              { id: 'mitad', valor: q.err[0], error: 'CI-REPARTO', siFuera: t => `Repartir el voltaje entre las dos está bien, pero no por igual: las resistencias son distintas y la mayor se queda con más. Por mitades sale ${t}.` },
              { id: 'otra', valor: q.err[1], error: 'CI-OTRA-RESISTENCIA', siFuera: t => `La corriente de ${f(q.I)} A está bien, pero se multiplica por ${q.b} Ω, la resistencia que piden. Con la de ${q.a} Ω sale ${t}.` },
              { id: 'todo', valor: q.err[2], error: 'CI-REQ', siFuera: t => `Es cierto que la batería da ${t}, pero en serie ese voltaje se reparte entre las dos resistencias: ninguna lo recibe entero.` },
            ], fV),
            solucion: { texto: `La corriente es ${q.V} / (${q.a} + ${q.b}) = ${f(q.I)} A en las dos. En la de ${q.b} Ω:`, ecuacion: [VV, ` = ${f(q.I)} · ${q.b} = `, pV(fV(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Una resistencia de ${q.a} Ω y otra de ${q.b} Ω, en paralelo, se conectan a una batería de ${q.V} V. ¿Qué corriente entrega la batería?`],
            dibujo: esq({ rotulo: `${q.V} V`, corriente: '?' }, [], [Rr(`${q.a} Ω`), Rr(`${q.b} Ω`)]),
            datos: [D.paralelo, D.ohm],
            opciones: opciones(q.bien, [
              { id: 'serie', valor: q.err[0], error: 'CI-REQ', siFuera: t => `Dividir el voltaje entre la resistencia equivalente está bien, pero en paralelo las resistencias no se suman: se suman sus inversas. Sumándolas sale ${t}.` },
              { id: 'una', valor: q.err[1], error: 'CI-MAYOR', siFuera: t => `La corriente de la rama de ${q.a} Ω está bien, pero la batería alimenta también la otra rama. Con una sola rama sale ${t}.` },
              { id: 'por', valor: q.err[2], error: 'CI-OHM-POR', siFuera: t => `La resistencia equivalente está bien, pero la corriente es el voltaje entre ella, no por ella. Multiplicando sale ${t}.` },
            ], fA),
            solucion: { texto: `Cada rama recibe ${q.V} V. Se suman las dos corrientes:`, ecuacion: [II, ` = ${f(q.V / q.a)} + ${f(q.V / q.b)} = `, pI(fA(q.bien))] },
          };
        }
        return {
          pregunta: [`Una resistencia de ${q.a} Ω está en serie con dos en paralelo, de ${q.b} Ω y ${q.c} Ω. Todo se conecta a ${q.V} V. ¿Qué corriente entrega la batería?`],
          dibujo: esq({ rotulo: `${q.V} V`, corriente: '?' }, [Rr(`${q.a} Ω`)], [Rr(`${q.b} Ω`), Rr(`${q.c} Ω`)]),
          datos: [D.serie, D.paralelo, D.ohm],
          opciones: opciones(q.bien, [
            { id: 'serie', valor: q.err[0], error: 'CI-REQ', siFuera: t => `Dividir el voltaje entre la resistencia equivalente está bien, pero las de ${q.b} Ω y ${q.c} Ω están en paralelo: no se suman. Sumando las tres sale ${t}.` },
            { id: 'sin', valor: q.err[1], error: 'CI-SIN-SERIE', siFuera: t => `El paralelo de ${f(q.p)} Ω está bien, pero falta sumarle la resistencia de ${q.a} Ω que está en serie. Sin ella sale ${t}.` },
            { id: 'promedio', valor: q.err[2], error: 'CI-REQ', siFuera: t => `Sumar la resistencia en serie está bien, pero el paralelo no es el promedio de sus dos resistencias: equivale a ${f(q.p)} Ω. Con el promedio sale ${t}.` },
          ], fA),
          solucion: { texto: `El paralelo equivale a ${f(q.p)} Ω; con la de ${q.a} Ω en serie, ${f(q.a + q.p)} Ω:`, ecuacion: [II, ' = ', frac(String(q.V), f(q.a + q.p)), ' = ', pI(fA(q.bien))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 4: la pila real y sus medidores. Un portapilas de cuatro pilas de 1,5 V (ε = 6 V, r = 1 Ω en total), con un
  // voltímetro en sus bornes, un amperímetro y una resistencia que se cambia. En el juego siempre pasa corriente. Se
  // reserva: con el interruptor abierto, el voltímetro marca toda la fem, 6 V (Predice; C7 de Engelhardt y Beichner 2004).
  // =====================================================================================================================
  const I_PILA = R => 6 / (R + 1);
  const portapilas = (R, o = {}) => FIG({ estilo: o.esquema ? 'esquema' : 'objeto',
    fuente: { tipo: 'bateria', n: 4, rotulo: o.esquema ? 'ε = 6 V' : '4 pilas', r: o.esquema ? 'r = 1 Ω' : undefined, voltimetro: o.V === undefined ? `${f(6 - I_PILA(R))} V` : o.V },
    serie: [{ tipo: 'A', lectura: o.I === undefined ? `${f(I_PILA(R))} A` : o.I }, Rr(`${f(R)} Ω`)], interruptor: o.abierto ? 'abierto' : 'cerrado' });
  const real = (eps, r, serie, mas) => esq(Object.assign({ rotulo: eps, r }, mas), serie);

  // Ejemplos de la idea 4. Cuentas rehechas aparte en la prueba: 12/(5+1); 12−2·1; 9 (abierto); (1,5−1,4)/0,5;
  // 12/0,5 (corto); 24/(11+1)·11; (9−8,4)/1,5; 6/(2+0,5)·2; 12−(12/(1+2+3))·1 → 10; 12/(0+0,5+5,5)...; nivel 3:
  // r de dos lecturas: (11−10)/(2−1)→1 y ε=12; shunt 0,01·50/(5−0,01)≈0,1; ε de la gráfica 12 y r 2; voltímetro en serie
  // 9 V; 0,1·R en serie para 10 V: 10/0,001 − 50. Letras de nivel 3: B, D, C, A, E.
  const EJEMPLOS_FEM = [
    { nivel: 1, titulo: 'La corriente de una batería real',
      figura: real('ε = 12 V', 'r = 1 Ω', [Rr('5 Ω')]),
      enunciado: ['Una batería de 12 V de fem y 1 Ω de resistencia interna alimenta una resistencia de 5 Ω. ¿Qué corriente pasa?'],
      datos: [D.femI],
      solucion: [{ texto: 'La resistencia interna está en serie con la de afuera: se suman.', ecuacion: [II, ' = ', frac(EE, [RR, ' + ', RI]), ' = ', frac('12', '5 + 1'), ' = ', pI('2 A')] }],
      respuesta: [II, ' = ', pI('2 A')] },
    { nivel: 1, titulo: 'El voltaje en los bornes',
      enunciado: ['Una batería de 12 V de fem y 1 Ω de resistencia interna entrega 2 A. ¿Qué voltaje hay entre sus bornes?'],
      datos: [D.fem],
      solucion: [{ texto: 'Dentro de la batería se quedan 2 · 1 = 2 V. A los bornes llega el resto:', ecuacion: [VV, ' = ', EE, ' − ', II, ' · ', RI, ' = 12 − 2 · 1 = ', pV('10 V')] }],
      respuesta: [VV, ' = ', pV('10 V')] },
    { nivel: 1, titulo: 'La batería sin conectar',
      enunciado: ['Una batería tiene 9 V de fem y 2 Ω de resistencia interna. No está conectada a nada. ¿Qué marca un voltímetro ideal en sus bornes?'],
      datos: [D.fem, D.medidores],
      solucion: [{ texto: 'Sin circuito no pasa corriente, y sin corriente no se pierde nada adentro:', ecuacion: [VV, ' = 9 − 0 · 2 = ', pV('9 V')] }],
      respuesta: [VV, ' = ', pV('9 V')] },
    { nivel: 1, titulo: 'La resistencia interna de una pila',
      enunciado: ['Una pila de 1,5 V de fem tiene 1,4 V entre sus bornes cuando entrega 0,5 A. ¿Cuál es su resistencia interna?'],
      datos: [D.fem],
      solucion: [{ texto: 'Adentro se quedan 1,5 − 1,4 = 0,1 V, con 0,5 A:', ecuacion: [RI, ' = ', frac([EE, ' − ', VV], II), ' = ', frac('0,1', '0,5'), ' = ', pR('0,2 Ω')] }],
      respuesta: [RI, ' = ', pR('0,2 Ω')] },
    { nivel: 1, titulo: 'Los bornes unidos',
      enunciado: ['Los bornes de una batería de 12 V de fem y 0,5 Ω de resistencia interna se unen con un cable sin resistencia. ¿Qué corriente pasa?'],
      datos: [D.femI],
      solucion: [{ texto: 'Afuera no hay resistencia: solo frena la interna. Es un cortocircuito, y la corriente es la mayor que la batería puede dar.', ecuacion: [II, ' = ', frac('12', '0 + 0,5'), ' = ', pI('24 A')] }],
      respuesta: [II, ' = ', pI('24 A')] },
    { nivel: 2, titulo: 'Lo que marca el voltímetro',
      figura: real('ε = 24 V', 'r = 1 Ω', [Rr('11 Ω')], { voltimetro: '?' }),
      enunciado: ['Una batería de 24 V de fem y 1 Ω de resistencia interna alimenta una resistencia de 11 Ω. ¿Qué marca un voltímetro en los bornes de la batería?'],
      datos: [D.femI, D.fem],
      solucion: [
        { texto: 'Primero la corriente:', ecuacion: [II, ' = ', frac('24', '11 + 1'), ' = 2 A'] },
        { texto: 'Después, lo que queda en los bornes:', ecuacion: [VV, ' = 24 − 2 · 1 = ', pV('22 V')] },
      ],
      respuesta: [VV, ' = ', pV('22 V')] },
    { nivel: 2, titulo: 'Dos lecturas de un voltímetro',
      enunciado: ['Con el interruptor abierto, un voltímetro marca 9 V en los bornes de una batería. Al cerrarlo, pasan 1,5 A y el voltímetro marca 8,4 V. ¿Cuál es la resistencia interna?'],
      datos: [D.fem],
      solucion: [
        { texto: 'Sin corriente, el voltímetro marca la fem: 9 V. Con corriente, adentro se quedan 9 − 8,4 = 0,6 V.' },
        { texto: 'Esa caída, entre la corriente:', ecuacion: [RI, ' = ', frac('0,6', '1,5'), ' = ', pR('0,4 Ω')] },
      ],
      respuesta: [RI, ' = ', pR('0,4 Ω')] },
    { nivel: 2, titulo: 'El voltaje que recibe el foco',
      enunciado: ['Un foco de 2 Ω se conecta a una batería de 6 V de fem y 0,5 Ω de resistencia interna. ¿Qué voltaje recibe el foco?'],
      datos: [D.femI, D.ohm],
      solucion: [
        { texto: 'La corriente del circuito:', ecuacion: [II, ' = ', frac('6', '2 + 0,5'), ' = 2,4 A'] },
        { texto: 'El voltaje del foco es el de los bornes: la corriente por su resistencia.', ecuacion: [VV, ' = 2,4 · 2 = ', pV('4,8 V')] },
      ],
      respuesta: [VV, ' = ', pV('4,8 V')] },
    { nivel: 2, titulo: 'Dos resistencias y una batería real',
      figura: real('ε = 12 V', 'r = 1 Ω', [Rr('2 Ω'), Rr('3 Ω')], { voltimetro: '?' }),
      enunciado: ['Una batería de 12 V de fem y 1 Ω de resistencia interna alimenta dos resistencias en serie, de 2 Ω y 3 Ω. ¿Qué voltaje hay en sus bornes?'],
      datos: [D.femI, D.fem, D.serie],
      solucion: [
        { texto: 'Afuera hay 2 + 3 = 5 Ω. La corriente:', ecuacion: [II, ' = ', frac('12', '5 + 1'), ' = 2 A'] },
        { texto: 'En los bornes queda la fem menos lo que se pierde adentro:', ecuacion: [VV, ' = 12 − 2 · 1 = ', pV('10 V')] },
      ],
      respuesta: [VV, ' = ', pV('10 V')] },
    { nivel: 2, titulo: 'Dónde va cada medidor',
      figura: esq('pila', [{ tipo: 'A', lectura: '' }, { tipo: 'foco', brillo: 0.5, voltimetro: '' }]),
      enunciado: ['Se quiere medir la corriente que pasa por un foco y el voltaje entre sus contactos. ¿Cómo se conecta cada medidor?'],
      datos: [D.medidores],
      solucion: [
        { texto: 'El amperímetro mide la carga que pasa: va en serie con el foco, intercalado en su cable. Como casi no tiene resistencia, no cambia la corriente.' },
        { texto: 'El voltímetro compara dos puntos: va en paralelo, tocando los dos contactos del foco. Como su resistencia es enorme, casi no se lleva corriente.' },
      ],
      respuesta: [neg('El amperímetro, en serie; el voltímetro, en paralelo')] },
    { nivel: 3, titulo: 'Dos resistencias, dos lecturas',
      enunciado: ['Una batería alimenta una resistencia de 11 Ω y pasa 1 A. Se cambia la resistencia por una de 5 Ω y pasan 2 A. ¿Cuál es la fem de la batería?'],
      alternativas: ['11 V', '12 V', '10 V', '6 V', '21 V'],
      datos: [D.femI],
      solucion: [
        { texto: 'En los dos casos, la fem es la corriente por la suma de resistencias:', ecuacion: [EE, ' = 1 · (11 + ', RI, ')', SEP, EE, ' = 2 · (5 + ', RI, ')'] },
        { texto: 'Se igualan: 11 + r = 10 + 2 · r, y sale r = 1 Ω. Con ese valor:', ecuacion: [EE, ' = 1 · (11 + 1) = ', pV('12 V')] },
        { texto: '11 V y 10 V son los voltajes de los bornes en cada caso, sin la resistencia interna; 6 V es la diferencia entre las resistencias; 21 V suma esos dos voltajes.' },
      ],
      respuesta: [neg('B'), ', ', pV('12 V')] },
    { nivel: 3, titulo: 'Ampliar un amperímetro',
      enunciado: ['Un amperímetro tiene 9 Ω y soporta hasta 1 A. Para medir hasta 10 A se le conecta una resistencia en paralelo, que se lleva el resto de la corriente. ¿Cuánto debe valer?'],
      alternativas: ['9 Ω', '0,9 Ω', '81 Ω', '1 Ω', '90 Ω'],
      datos: [D.paralelo, D.ohm],
      solucion: [
        { texto: 'Con 10 A en total, por el amperímetro pasa 1 A y por la resistencia, los otros 9 A. El amperímetro tiene 1 · 9 = 9 V.' },
        { texto: 'En paralelo, la resistencia tiene ese mismo voltaje:', ecuacion: [RR, ' = ', frac('9', '9'), ' = ', pR('1 Ω')] },
        { texto: '9 Ω reparte la corriente por mitades; 0,9 Ω divide los 9 V entre los 10 A totales; 81 Ω multiplica en vez de dividir; 90 Ω multiplica la resistencia del medidor por 10.' },
      ],
      respuesta: [neg('D'), ', ', pR('1 Ω')] },
    { nivel: 3, titulo: 'La batería en una gráfica',
      figura: FIG({ escena: 'grafica', x: { max: 4, paso: 1, nombre: 'I (A)', color: 'h' }, y: { max: 12, paso: 3, nombre: 'V (V)', color: 'o' }, rectas: [{ puntos: [[0, 12], [4, 4]], color: 'o' }], puntos: [{ x: 1, y: 10, guias: true }, { x: 3, y: 6, guias: true }] }),
      enunciado: ['La gráfica muestra el voltaje en los bornes de una batería según la corriente que entrega: 10 V con 1 A y 6 V con 3 A. ¿Cuál es su resistencia interna?'],
      alternativas: ['10 Ω', '8 Ω', '2 Ω', '0,5 Ω', '4 Ω'],
      datos: [D.fem],
      solucion: [
        { texto: 'Entre un punto y otro, la corriente sube 2 A y el voltaje baja 4 V. Esa baja es lo que se pierde de más adentro:', ecuacion: [RI, ' = ', frac('10 − 6', '3 − 1'), ' = ', frac('4', '2'), ' = ', pR('2 Ω')] },
        { texto: 'Con ese valor, la fem es 10 + 1 · 2 = 12 V: donde la recta corta al eje del voltaje.' },
        { texto: '10 Ω divide el primer voltaje entre su corriente; 8 Ω es el promedio de los voltajes como ohmios; 0,5 Ω invierte la división; 4 Ω da la baja del voltaje sin dividir.' },
      ],
      respuesta: [neg('C'), ', ', pR('2 Ω')] },
    { nivel: 3, titulo: 'Un voltímetro en serie',
      figura: esq('9 V', [{ tipo: 'V', lectura: '' }, { tipo: 'foco', brillo: 0, rotulo: '6 Ω' }]),
      enunciado: ['Por error, un voltímetro ideal se conecta en serie con un foco de 6 Ω y una batería de 9 V sin resistencia interna, en el lugar del amperímetro. ¿Qué marca el voltímetro?'],
      alternativas: ['9 V', '0 V', '1,5 V', '4,5 V', '54 V'],
      datos: [D.medidores, D.ohm],
      solucion: [
        { texto: 'Por un voltímetro ideal no pasa corriente: puesto en serie, corta el circuito. El foco, sin corriente, tiene 0 · 6 = 0 V entre sus contactos.' },
        { texto: 'Todo el voltaje de la batería queda entre las puntas del voltímetro:', ecuacion: [VV, ' = 9 − 0 = ', pV('9 V')] },
        { texto: '0 V cree que sin corriente no hay voltaje; 1,5 V da los 9 V entre 6 Ω, que serían amperes; 4,5 V reparte por mitades; 54 V multiplica.' },
      ],
      respuesta: [neg('A'), ', ', pV('9 V')] },
    { nivel: 3, titulo: 'Tres pilas gastadas',
      enunciado: ['Una linterna lleva tres pilas en serie, cada una con 1,5 V de fem y 0,5 Ω de resistencia interna, y un foco de 7,5 Ω. ¿Qué voltaje recibe el foco?'],
      alternativas: ['4,5 V', 'unos 4,22 V', '0,75 V', '0,5 V', '3,75 V'],
      datos: [D.femI, D.serie, D.ohm, 'Pilas en serie: se suman sus fem y sus resistencias internas'],
      solucion: [
        { texto: 'Las tres pilas juntas dan 3 · 1,5 = 4,5 V de fem y 3 · 0,5 = 1,5 Ω de resistencia interna.', ecuacion: [II, ' = ', frac('4,5', '7,5 + 1,5'), ' = 0,5 A'] },
        { texto: 'El voltaje del foco es la corriente por su resistencia:', ecuacion: [VV, ' = 0,5 · 7,5 = ', pV('3,75 V')] },
        { texto: '4,5 V olvida las resistencias internas; unos 4,22 V cuenta la resistencia interna de una sola pila; 0,75 V es lo que se pierde dentro de las pilas; 0,5 V da la corriente como si fuera el voltaje.' },
      ],
      respuesta: [neg('E'), ', ', pV('3,75 V')] },
  ];

  // «Así se resuelve» y «Ahora tú» de la idea 4: 0 el voltaje en los bornes; 1 la resistencia interna con dos lecturas;
  // 2 lo que marca un voltímetro sobre una de dos resistencias en serie, con batería real.
  function casoFem(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const e = r.de(resuelto ? [9, 24] : [6, 12, 18]), ri = r.de([0.5, 1, 2]), R = r.de(resuelto ? [4, 7] : [2, 3, 5, 8, 10]);
      const I = e / (R + ri), bien = e - I * ri, err = [e, I * ri, e + I * ri];
      return exacto(I, 2) && exacto(bien, 2) && lejos(bien, fV, ...err) && { tipo, e, ri, R, I, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const e = r.de(resuelto ? [9, 24] : [6, 12, 18]), I = r.de(resuelto ? [2, 0.5] : [1.5, 2.5, 3, 4]), ri = r.de([0.2, 0.4, 0.5, 0.8]);
      const V = e - I * ri, err = [V / I, e / I, (e - V) * I];
      return V > e / 2 && exacto(V, 1) && exacto(err[0], 2) && exacto(err[1], 2) && lejos(ri, fO, ...err) && { tipo, e, I, V, bien: ri, err };
    });
    return elegir(() => {
      const e = r.de(resuelto ? [18, 30] : [12, 24, 36]), ri = r.de([1, 2]), a = r.de([2, 3, 4, 5]), b = r.de([5, 6, 7, 9]);
      const I = e / (a + b + ri), bien = I * b, err = [e * b / (a + b), I * a, e];
      return exacto(I, 2) && exacto(err[0], 2) && lejos(bien, fV, ...err) && { tipo, e, ri, a, b, I, bien, err };
    });
  }

  const fem = {
    id: 'fem-y-medidores',
    titulo: 'La pila real y sus medidores',
    pregunta: '¿Por qué baja el voltaje de una pila cuando entrega corriente?',
    temas: ['Fuerza electromotriz', 'Amperímetro y voltímetro'],
    pieza: 'fis-electrico',
    aprendizaje: 'Una pila real tiene fem y resistencia interna: el voltaje de sus bornes baja cuando entrega corriente, V = ε − I · r.',
    actividad: 'Cambiar la resistencia conectada a un portapilas y leer su voltímetro y su amperímetro.',
    lee: {
      tarjetas: [
        { titulo: 'Un portapilas con dos medidores', texto: ['Un portapilas junta cuatro pilas de 1,5 V, una tras otra. El voltímetro toca sus dos bornes, sin cortar ningún cable: está en paralelo con el portapilas. El amperímetro, en cambio, va intercalado en el cable, en serie, para que toda la corriente pase por él. La resistencia es la cápsula con franjas.'],
          dibujo: portapilas(2, { V: 'V', I: 'A' }) },
        { titulo: 'Medidores que no estorban', texto: ['Un buen amperímetro casi no tiene resistencia: deja pasar la corriente como si fuera un pedazo de cable. Un buen voltímetro tiene una resistencia enorme: casi no pasa corriente por él. Así, ninguno de los dos cambia lo que mide. En esta unidad los medidores son ideales.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Las pilas también son de materiales que frenan la corriente: tienen su propia resistencia, por dentro. Cambia la resistencia que está conectada al portapilas y mira los dos medidores: ¿marca siempre lo mismo el voltímetro?'] },
      ],
    },
    ejemplos: EJEMPLOS_FEM,
    juega: {
      pieza: 'fis-electrico',
      consigna: 'Un portapilas de cuatro pilas alimenta una resistencia. Un voltímetro toca sus bornes. Tú eliges la resistencia.',
      mision: {
        texto: 'Haz que el voltímetro marque 5 V.',
        logrado: val => val.R === 5,
        bien: 'Listo: con 5 Ω pasa 1 A y los bornes tienen 5 V.',
        pista: 'Prueba resistencias más grandes: pasa menos corriente.',
      },
      voz: '¿Qué le pasa al voltímetro cuando pasa más corriente?',
      leyenda: [
        { s: VV, t: 'voltaje en los bornes: lo marca el voltímetro' },
        { s: II, t: 'corriente: la marca el amperímetro' },
        { s: RR, t: 'resistencia conectada al portapilas' },
      ],
      controles: [
        { id: 'R', etiqueta: 'Resistencia conectada, R', color: 'c-i', inicio: 2, opciones: [1, 2, 3, 5, 11].map(x => ({ valor: x, texto: `${x} Ω` })) },
      ],
      dibujo: val => portapilas(val.R),
      lectura: val => [VV, ` = ${f(6 - I_PILA(val.R))} V con `, II, ` = ${f(I_PILA(val.R))} A y `, RR, ` = ${val.R} Ω`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Con la resistencia de 5 Ω pasa 1 A y el voltímetro marca 5 V. Ahora se abre el interruptor: deja de pasar corriente. El voltímetro sigue tocando los dos bornes del portapilas. ¿Qué marca?',
      datos: ['El portapilas tiene cuatro pilas de 1,5 V, una tras otra', 'Por el voltímetro no pasa corriente'],
      opciones: [
        { id: 'c', texto: '6 V', correcta: true },
        { id: 'cero', texto: '0 V: sin corriente no hay voltaje', error: 'C7',
          siFuera: 'Es cierto que en la resistencia, sin corriente, no hay voltaje. Pero las pilas no necesitan corriente para tener voltaje: lo tienen entre sus bornes aunque estén guardadas en un cajón.' },
        { id: 'antes', texto: '5 V: lo mismo que antes de abrir', error: 'CI-SIN-INTERNA',
          siFuera: 'Es cierto que las pilas son las mismas. Pero marcaban 5 V mientras entregaban 1 A, y con otras corrientes marcaban otros valores. Ahora la corriente es cero.' },
      ],
      dibujo: portapilas(5, { abierto: true, V: '? V', I: '0 A' }),
      revelar: portapilas(5, { abierto: true, V: '6 V', I: '0 A' }),
      coincide: 'Coincide: sin corriente, el voltímetro marca los 6 V de las cuatro pilas.',
    },
    mira: {
      haz: ['Cierra el interruptor', 'Mira dentro de la pila', 'Saca la cuenta del voltaje', 'Baja R a 1 Ω', 'Revisa los medidores'],
      pieza: 'fis-electrico',
      datos: { pasos: [
        portapilas(5, { abierto: true, V: '6 V', I: '0 A' }).datos,
        portapilas(5).datos,
        portapilas(5, { esquema: true }).datos,
        portapilas(5, { esquema: true }).datos,
        portapilas(1, { esquema: true }).datos,
        portapilas(5, { esquema: true }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Sin corriente, el voltímetro marca lo que las pilas dan de verdad: 4 · 1,5 = 6 V. Ese voltaje se llama fuerza electromotriz o fem, ε. No es una fuerza: se mide en voltios.', ecuacion: [EE, ' = 6 V'] },
        { estado: { paso: 1 }, texto: 'Con corriente, el voltímetro marca menos: 5 V. El voltio que falta se queda dentro de las pilas, que también frenan la corriente.' },
        { estado: { paso: 2 }, texto: 'En el esquema, la pila real se dibuja como una pila ideal con una resistencia pegada, r: su resistencia interna. Está en serie con la de afuera.', ecuacion: [II, ' = ', frac(EE, [RR, ' + ', RI]), ' = ', frac('6', '5 + 1'), ' = 1 A'] },
        { estado: { paso: 3 }, texto: 'Dentro de la pila se pierde un voltaje: la corriente por la resistencia interna. A los bornes llega el resto de la fem.', ecuacion: [VV, ' = ', EE, ' − ', II, ' · ', RI, ' = 6 − 1 · 1 = 5 V'] },
        { estado: { paso: 4 }, texto: 'Con una resistencia de 1 Ω pasa más corriente, 3 A, y adentro se pierde más: los bornes bajan a la mitad de la fem.', ecuacion: [VV, ' = 6 − 3 · 1 = 3 V'] },
        { estado: { paso: 5 }, texto: 'Los medidores no cambian la cuenta: el amperímetro ideal, en serie, no tiene resistencia, y por el voltímetro ideal, en paralelo, no pasa corriente.' },
      ],
    },
    regla: {
      texto: 'La fem de una pila es el voltaje que hay entre sus bornes cuando no entrega corriente. Cuando la entrega, una parte se queda en su resistencia interna y el voltaje de los bornes baja. El amperímetro va en serie y casi no tiene resistencia; el voltímetro va en paralelo y su resistencia es enorme.',
      ecuacion: [VV, ' = ', EE, ' − ', II, ' · ', RI, SEP, II, ' = ', frac(EE, [RR, ' + ', RI])],
      condicion: 'la pila entrega corriente y su resistencia interna no cambia; si la pila se está cargando, la corriente entra por su borne positivo y el voltaje de los bornes es mayor que la fem.',
      voz: 'Cuanta más corriente entrega, menos voltaje le queda.',
      dibujo: portapilas(5, { esquema: true }),
    },
    mundo: {
      hecho: 'Una pila nueva ya trae su resistencia',
      parrafos: [
        'La hoja de datos de una pila alcalina AA dice dos cosas: 1,5 V y una resistencia interna de unas décimas de ohmio cuando está nueva, alrededor de 0,15 Ω; con el uso, esa resistencia va subiendo.',
        ['Por eso una pila gastada todavía marca cerca de 1,5 V en un voltímetro, que casi no le pide corriente, pero no logra mover un juguete:',
          { linea: [VV, ' = ', EE, ' − ', II, ' · ', RI] },
          'cuando el motor le pide corriente, el voltaje de sus bornes se cae.'],
      ],
      pregunta: {
        texto: 'Una pila AA nueva, de 1,5 V y 0,2 Ω de resistencia interna, alimenta un juguete que le pide 0,5 A. ¿Qué voltaje hay entre sus bornes?',
        opciones: [
          { id: 'c', texto: '1,4 V', correcta: true },
          { id: 'fem', texto: '1,5 V', error: 'CI-SIN-INTERNA',
            siFuera: 'Es cierto que la pila dice 1,5 V. Pero ese es su voltaje sin entregar corriente. Con 0,5 A, una parte se queda en su resistencia interna.' },
          { id: 'suma', texto: '1,6 V', error: 'CI-SUMA-PERDIDA',
            siFuera: 'Es cierto que la resistencia interna cambia el voltaje en 0,1 V. Pero lo baja: es voltaje que se pierde dentro de la pila, no que se gana.' },
        ],
        porque: 'Adentro se pierden 0,5 · 0,2 = 0,1 V. En los bornes quedan 1,5 − 0,1 = 1,4 V.',
      },
      fuente: 'Hojas de datos de la pila alcalina AA E91 de Energizer y Eveready: 1,5 V y unos 150 miliohmios de resistencia interna, nueva (aproximado).',
    },
    resuelve: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm + 900), q = casoFem(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Una batería de ${f(q.e)} V de fem y ${f(q.ri)} Ω de resistencia interna alimenta una resistencia de ${f(q.R)} Ω. ¿Qué voltaje hay entre sus bornes?`],
            dibujo: real(`ε = ${f(q.e)} V`, `r = ${f(q.ri)} Ω`, [Rr(`${f(q.R)} Ω`)], { voltimetro: '?' }),
            datos: [D.femI, D.fem],
            pasos: [
              { tipo: 'pide', texto: ['Piden el voltaje ', VV, ' entre los bornes de la batería.'] },
              { tipo: 'datos', texto: `Fem de ${f(q.e)} V, resistencia interna de ${f(q.ri)} Ω y resistencia de afuera de ${f(q.R)} Ω.` },
              { tipo: 'regla', texto: 'La resistencia interna está en serie con la de afuera. Con la corriente se halla lo que se pierde adentro.', ecuacion: [II, ' = ', frac(EE, [RR, ' + ', RI]), SEP, VV, ' = ', EE, ' − ', II, ' · ', RI] },
              { tipo: 'cuentas', texto: 'Primero la corriente; después, el voltaje de los bornes:', ecuacion: [II, ' = ', frac(f(q.e), `${f(q.R)} + ${f(q.ri)}`), ` = ${f(q.I)} A`, SEP, VV, ` = ${f(q.e)} − ${f(q.I)} · ${f(q.ri)} = `, pV(fV(q.bien))] },
              { tipo: 'sentido', texto: `Menos que la fem: ${f(q.I * q.ri)} V se quedan dentro de la batería. Es también el voltaje de la resistencia de afuera.` },
            ],
            respuesta: [VV, ' = ', pV(fV(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Sin corriente, un voltímetro marca ${f(q.e)} V en los bornes de una batería. Cuando entrega ${f(q.I)} A, marca ${f(q.V)} V. ¿Cuál es su resistencia interna?`],
            datos: [D.fem],
            pasos: [
              { tipo: 'pide', texto: ['Piden la resistencia interna ', RI, ' de la batería.'] },
              { tipo: 'datos', texto: `${f(q.e)} V sin corriente, que es la fem; ${f(q.V)} V cuando entrega ${f(q.I)} A.` },
              { tipo: 'regla', texto: 'Lo que baja el voltaje de los bornes es lo que se pierde adentro: la corriente por la resistencia interna.', ecuacion: [RI, ' = ', frac([EE, ' − ', VV], II)] },
              { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [RI, ' = ', frac(`${f(q.e)} − ${f(q.V)}`, f(q.I)), ' = ', pR(fO(q.bien))] },
              { tipo: 'sentido', texto: 'Menos de un ohmio: lo normal en una batería en buen estado.' },
            ],
            respuesta: [RI, ' = ', pR(fO(q.bien))],
          };
        }
        return {
          enunciado: [`Una batería de ${f(q.e)} V de fem y ${f(q.ri)} Ω de resistencia interna alimenta dos resistencias en serie, de ${q.a} Ω y ${q.b} Ω. ¿Qué marca un voltímetro sobre la de ${q.b} Ω?`],
          dibujo: real(`ε = ${f(q.e)} V`, `r = ${f(q.ri)} Ω`, [Rr(`${q.a} Ω`), Rr(`${q.b} Ω`, { voltimetro: '?' })]),
          datos: [D.femI, D.serie, D.ohm],
          pasos: [
            { tipo: 'pide', texto: ['Piden el voltaje ', VV, ` de la resistencia de ${q.b} Ω.`] },
            { tipo: 'datos', texto: `Fem de ${f(q.e)} V; en serie, ${f(q.ri)} Ω de adentro, ${q.a} Ω y ${q.b} Ω.` },
            { tipo: 'regla', texto: 'Las tres resistencias están en serie, la interna también: pasa una sola corriente por todas.', ecuacion: [II, ' = ', frac(EE, [R1, ' + ', R2, ' + ', RI])] },
            { tipo: 'cuentas', texto: 'Con esa corriente, la ley de Ohm en la resistencia pedida:', ecuacion: [II, ' = ', frac(f(q.e), `${q.a} + ${q.b} + ${f(q.ri)}`), ` = ${f(q.I)} A`, SEP, VV, ` = ${f(q.I)} · ${q.b} = `, pV(fV(q.bien))] },
            { tipo: 'sentido', texto: 'El voltímetro ideal no cambia nada: por él no pasa corriente.' },
          ],
          respuesta: [VV, ' = ', pV(fV(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm), q = casoFem((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Una batería de ${f(q.e)} V de fem y ${f(q.ri)} Ω de resistencia interna alimenta una resistencia de ${f(q.R)} Ω. ¿Qué voltaje hay entre sus bornes?`],
            dibujo: real(`ε = ${f(q.e)} V`, `r = ${f(q.ri)} Ω`, [Rr(`${f(q.R)} Ω`)], { voltimetro: '?' }),
            datos: [D.femI, D.fem],
            opciones: opciones(q.bien, [
              { id: 'fem', valor: q.err[0], error: 'CI-SIN-INTERNA', siFuera: t => `Es cierto que la fem es ${t}, pero ese es el voltaje sin corriente. Con ${f(q.I)} A, una parte se queda en la resistencia interna.` },
              { id: 'caida', valor: q.err[1], error: 'CI-OTRA-MAGNITUD', siFuera: t => `La corriente de ${f(q.I)} A está bien, pero ${t} es lo que se pierde dentro de la batería. Piden lo que queda en los bornes: la fem menos eso.` },
              { id: 'suma', valor: q.err[2], error: 'CI-SUMA-PERDIDA', siFuera: t => `La corriente de ${f(q.I)} A está bien, pero lo que se pierde adentro se resta de la fem. Sumándolo sale ${t}.` },
            ], fV),
            solucion: { texto: `La corriente es ${f(q.e)} / (${f(q.R)} + ${f(q.ri)}) = ${f(q.I)} A. En los bornes:`, ecuacion: [VV, ` = ${f(q.e)} − ${f(q.I)} · ${f(q.ri)} = `, pV(fV(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Sin corriente, un voltímetro marca ${f(q.e)} V en los bornes de una batería. Cuando entrega ${f(q.I)} A, marca ${f(q.V)} V. ¿Cuál es su resistencia interna?`],
            datos: [D.fem],
            opciones: opciones(q.bien, [
              { id: 'afuera', valor: q.err[0], error: 'CI-OTRA-RESISTENCIA', siFuera: t => `Dividir un voltaje entre la corriente está bien, pero ${f(q.V)} V es el voltaje de afuera: así sale la resistencia conectada, ${t}. Adentro se ${q.e - q.V === 1 ? 'pierde' : 'pierden'} ${f(q.e - q.V)} V.` },
              { id: 'total', valor: q.err[1], error: 'CI-OTRA-RESISTENCIA', siFuera: t => `Dividir entre la corriente está bien, pero la fem entera da la resistencia total, de adentro y de afuera. Así sale ${t}.` },
              { id: 'por', valor: q.err[2], error: 'CI-OHM-POR', siFuera: t => `Restar los dos voltajes está bien, pero la resistencia es esa caída entre la corriente, no por la corriente. Multiplicando sale ${t}.` },
            ], fO),
            solucion: { texto: `Adentro se ${q.e - q.V === 1 ? 'pierde' : 'pierden'} ${f(q.e)} − ${f(q.V)} = ${f(q.e - q.V)} V. Entre la corriente:`, ecuacion: [RI, ' = ', frac(f(q.e - q.V), f(q.I)), ' = ', pR(fO(q.bien))] },
          };
        }
        return {
          pregunta: [`Una batería de ${f(q.e)} V de fem y ${f(q.ri)} Ω de resistencia interna alimenta dos resistencias en serie, de ${q.a} Ω y ${q.b} Ω. ¿Qué marca un voltímetro sobre la de ${q.b} Ω?`],
          dibujo: real(`ε = ${f(q.e)} V`, `r = ${f(q.ri)} Ω`, [Rr(`${q.a} Ω`), Rr(`${q.b} Ω`, { voltimetro: '?' })]),
          datos: [D.femI, D.serie, D.ohm],
          opciones: opciones(q.bien, [
            { id: 'sin-r', valor: q.err[0], error: 'CI-SIN-INTERNA', siFuera: t => `Repartir la fem entre las resistencias en serie está bien, pero la interna también cuenta: son tres en serie. Sin ella sale ${t}.` },
            { id: 'otra', valor: q.err[1], error: 'CI-OTRA-RESISTENCIA', siFuera: t => `La corriente de ${f(q.I)} A está bien, pero el voltímetro está sobre la de ${q.b} Ω. Con la de ${q.a} Ω sale ${t}.` },
            { id: 'fem', valor: q.err[2], error: 'CI-REQ', siFuera: t => `Es cierto que la fem es ${t}, pero se reparte entre las tres resistencias en serie: ninguna la recibe entera.` },
          ], fV),
          solucion: { texto: `La corriente es ${f(q.e)} / (${q.a} + ${q.b} + ${f(q.ri)}) = ${f(q.I)} A. En la de ${q.b} Ω:`, ecuacion: [VV, ` = ${f(q.I)} · ${q.b} = `, pV(fV(q.bien))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 5: las reglas de Kirchhoff. Un tablero con una batería de 12 V, una resistencia de 2 Ω y dos ramas que se
  // eligen (4 Ω o 12 Ω): en el juego se ve la regla de nudos. Se reserva: una linterna de tres pilas con una al revés
  // deja pasar 0,3 A, lo de una sola pila (Predice; C10 de Periago y Bohigas 2005).
  // =====================================================================================================================
  const nudoJuego = val => { const p = val.R2 * val.R3 / (val.R2 + val.R3), I = 12 / (2 + p), Vp = I * p; return { I, I2: Vp / val.R2, I3: Vp / val.R3 }; };
  const tableroNudo = (val, objeto) => { const q = nudoJuego(val); return FIG({ estilo: objeto ? 'objeto' : 'esquema', fuente: { tipo: 'bateria', bloque: true, rotulo: '12 V' },
    serie: [Rr('2 Ω', { corriente: `${f(q.I)} A` })], ramas: [Rr(`${val.R2} Ω`, { corriente: `${f(q.I2)} A` }), Rr(`${val.R3} Ω`, { corriente: `${f(q.I3)} A` })] }); };
  const alReves = lectura => FIG({ estilo: 'objeto', fuente: { n: 3, invertidas: [1], rotulo: '3 pilas' }, serie: [{ tipo: 'A', lectura }, { tipo: 'foco', brillo: lectura === '0,3 A' ? 0.12 : 0 }], interruptor: 'cerrado' });
  const PILA = (rot, inv) => ({ tipo: 'pila', rotulo: rot, invertida: !!inv });
  const dosMallas = (e1, r1, r3, e2, r2, mas = {}) => esq({ rotulo: e1 }, [Rr(r1, { corriente: mas.I1 })], [[Rr(r3, { corriente: mas.I3 })], [Object.assign(PILA(e2, true), { corriente: mas.I2 }), Rr(r2)]]);
  const NUDO = cables => FIG({ escena: 'nudo', cables });

  // Ejemplos de la idea 5. Cuentas rehechas aparte en la prueba: 5+3; 6−2,5; 3/6; (9−3)/4; 12−7; 4+1,5−2; (12−6)/(4+1+1);
  // (15−12)/1,5; 12+2·0,5; 0,4 al revés; dos mallas 16 V/2 Ω, 8 V/2 Ω y 3 Ω → 3 A; 12−3·2 = 6, 6/4 = 1,5, 6−1,5·2 = 3 V;
  // 1,5/(1,5+6); dos de 6 V y 1 Ω en paralelo con 2,5 Ω → 2 A; 18 V/3 Ω, 6 V/3 Ω y 6 Ω → −1,2 A. Letras: D, C, A, E, B.
  const EJEMPLOS_K = [
    { nivel: 1, titulo: 'Dos cables que se juntan',
      figura: NUDO([{ lado: 'izq', entra: true, texto: '5 A' }, { lado: 'arr', entra: true, texto: '3 A' }, { lado: 'der', entra: false, texto: '?' }]),
      enunciado: ['A un nudo llegan 5 A por un cable y 3 A por otro. ¿Cuánta corriente sale por el tercer cable?'],
      datos: [D.nudos],
      solucion: [{ texto: 'La carga no se acumula en el nudo: todo lo que entra, sale.', ecuacion: [II, ' = 5 + 3 = ', pI('8 A')] }],
      respuesta: [II, ' = ', pI('8 A')] },
    { nivel: 1, titulo: 'Un cable que se divide',
      figura: NUDO([{ lado: 'izq', entra: true, texto: '6 A' }, { lado: 'der', entra: false, texto: '2,5 A' }, { lado: 'aba', entra: false, texto: '?' }]),
      enunciado: ['A un nudo llegan 6 A. Por una de las dos salidas se van 2,5 A. ¿Cuánto se va por la otra?'],
      datos: [D.nudos],
      solucion: [{ texto: 'Lo que entra es igual a la suma de lo que sale: 6 = 2,5 + I.', ecuacion: [II, ' = 6 − 2,5 = ', pI('3,5 A')] }],
      respuesta: [II, ' = ', pI('3,5 A')] },
    { nivel: 1, titulo: 'Dos pilas al derecho',
      enunciado: ['Dos pilas de 1,5 V, puestas en serie y en el mismo sentido, alimentan una resistencia de 6 Ω. ¿Qué corriente pasa?'],
      datos: [D.mallas],
      solucion: [{ texto: 'Las dos pilas empujan en el mismo sentido: sus fem se suman.', ecuacion: ['1,5 + 1,5 = ', II, ' · 6', SEP, II, ' = ', pI('0,5 A')] }],
      respuesta: [II, ' = ', pI('0,5 A')] },
    { nivel: 1, titulo: 'Dos baterías enfrentadas',
      figura: esq('9 V', [PILA('3 V', true), Rr('4 Ω')]),
      enunciado: ['Una batería de 9 V y otra de 3 V se conectan enfrentadas, positivo con positivo, en una malla con una resistencia de 4 Ω. ¿Qué corriente pasa?'],
      datos: [D.mallas, D.opuesta],
      solucion: [{ texto: 'Recorriendo la malla en el sentido en que empuja la de 9 V, la de 3 V empuja en contra: se resta.', ecuacion: ['9 − 3 = ', II, ' · 4', SEP, II, ' = ', pI('1,5 A')] }],
      respuesta: [II, ' = ', pI('1,5 A')] },
    { nivel: 1, titulo: 'El voltaje que falta',
      enunciado: ['Una batería de 12 V alimenta dos resistencias en serie. Entre los extremos de la primera hay 7 V. ¿Qué voltaje hay en la segunda?'],
      datos: [D.mallas],
      solucion: [{ texto: 'Al dar la vuelta a la malla, lo que da la batería se reparte entre las dos resistencias: 12 = 7 + V.', ecuacion: [VV, ' = 12 − 7 = ', pV('5 V')] }],
      respuesta: [VV, ' = ', pV('5 V')] },
    { nivel: 2, titulo: 'Un nudo de cuatro cables',
      figura: NUDO([{ lado: 'izq', entra: true, texto: '4 A' }, { lado: 'arr', entra: true, texto: '1,5 A' }, { lado: 'der', entra: false, texto: '2 A' }, { lado: 'aba', entra: false, texto: '?' }]),
      enunciado: ['A un nudo llegan 4 A y 1,5 A por dos cables, y salen 2 A por un tercero. ¿Cuánta corriente sale por el cuarto cable?'],
      datos: [D.nudos],
      solucion: [
        { texto: 'Entran 4 + 1,5 = 5,5 A en total.' },
        { texto: 'Por las dos salidas tiene que irse lo mismo:', ecuacion: [II, ' = 5,5 − 2 = ', pI('3,5 A')] },
      ],
      respuesta: [II, ' = ', pI('3,5 A')] },
    { nivel: 2, titulo: 'Enfrentadas y con resistencia interna',
      enunciado: ['Una batería de 12 V y otra de 6 V, cada una con 1 Ω de resistencia interna, se conectan enfrentadas en una malla con una resistencia de 4 Ω. ¿Qué corriente pasa?'],
      datos: [D.mallas, D.opuesta],
      solucion: [
        { texto: 'La fem neta es 12 − 6 = 6 V. Todas las resistencias de la malla están en serie: 4 + 1 + 1 = 6 Ω.' },
        { texto: 'La regla de mallas:', ecuacion: ['12 − 6 = ', II, ' · (4 + 1 + 1)', SEP, II, ' = ', pI('1 A')] },
      ],
      respuesta: [II, ' = ', pI('1 A')] },
    { nivel: 2, titulo: 'Cargar una batería',
      enunciado: ['Un cargador de 15 V se conecta a una batería de 12 V para cargarla: positivo con positivo. Entre los dos suman 1,5 Ω de resistencia. ¿Qué corriente de carga pasa?'],
      datos: [D.mallas, D.opuesta],
      solucion: [
        { texto: 'El cargador empuja la corriente; la batería empuja en contra, y por eso se carga.' },
        { texto: 'La fem de la batería se resta:', ecuacion: ['15 − 12 = ', II, ' · 1,5', SEP, II, ' = ', pI('2 A')] },
      ],
      respuesta: [II, ' = ', pI('2 A')] },
    { nivel: 2, titulo: 'Los bornes mientras se carga',
      enunciado: ['Una batería de 12 V de fem y 0,5 Ω de resistencia interna se está cargando con 2 A, que entran por su borne positivo. ¿Qué voltaje hay entre sus bornes?'],
      datos: [D.fem, 'En esa fórmula, I es la corriente que sale por el borne positivo'],
      solucion: [
        { texto: 'Los 2 A entran por el borne positivo: en la fórmula de la pila, la corriente que sale es −2 A. El cargador vence la fem y, además, la caída en la resistencia interna, que vale 2 · 0,5 = 1 V.' },
        { texto: 'En los bornes hay más que la fem:', ecuacion: [VV, ' = 12 + 2 · 0,5 = ', pV('13 V')] },
      ],
      respuesta: [VV, ' = ', pV('13 V')] },
    { nivel: 2, titulo: 'Una corriente con signo menos',
      enunciado: ['Para resolver una malla se dibuja la flecha de la corriente hacia la derecha. Al terminar las cuentas, sale −0,4 A. ¿Qué corriente pasa, y hacia dónde?'],
      datos: ['Una corriente negativa va en sentido contrario al de su flecha'],
      solucion: [
        { texto: 'La flecha se dibuja antes de saber el sentido: es una apuesta. El signo menos dice que la apuesta salió al revés.' },
        { texto: 'El valor no cambia; cambia el sentido.', ecuacion: [II, ' = ', pI('0,4 A'), ' hacia la izquierda'] },
      ],
      respuesta: [pI('0,4 A'), ', hacia la izquierda'] },
    { nivel: 3, titulo: 'Dos mallas',
      figura: dosMallas('16 V', '2 Ω', '3 Ω', '8 V', '2 Ω', { I3: '?' }),
      enunciado: ['Una batería de 16 V con 2 Ω en serie y otra de 8 V con 2 Ω en serie alimentan, con los positivos hacia el mismo nudo, una resistencia de 3 Ω. ¿Qué corriente pasa por ella?'],
      alternativas: ['unos 3,43 A', '3,2 A', '8 A', '3 A', '3,5 A'],
      datos: [D.nudos, D.mallas],
      solucion: [
        { texto: 'Se dibujan las corrientes de las baterías hacia el nudo y la de la resistencia de 3 Ω saliendo de él. Un nudo y dos mallas:', ecuacion: [I1, ' + ', I2, ' = ', I3, SEP, '16 = 2 · ', I1, ' + 3 · ', I3, SEP, '8 = 2 · ', I2, ' + 3 · ', I3] },
        { texto: 'Se suman las dos mallas y se usa el nudo: 24 = 2 · I₃ + 6 · I₃.', ecuacion: [I3, ' = ', frac('24', '8'), ' = ', pI('3 A')] },
        { texto: 'Unos 3,43 A pone todo en una sola malla; 3,2 A olvida la batería de 8 V; 8 A divide la suma de las fem entre 3 Ω; 3,5 A es la corriente de la batería de 16 V.' },
      ],
      respuesta: [neg('D'), ', ', pI('3 A')] },
    { nivel: 3, titulo: 'La fem de la otra batería',
      figura: dosMallas('12 V', '2 Ω', '4 Ω', '?', '2 Ω', { I1: '3 A' }),
      enunciado: ['En el circuito, la batería de 12 V entrega 3 A. ¿Cuál es la fem de la otra batería, que tiene su positivo hacia el mismo nudo?'],
      alternativas: ['9 V', '6 V', '3 V', '12 V', '15 V'],
      datos: [D.nudos, D.mallas, D.ohm],
      solucion: [
        { texto: 'En la malla de la izquierda, la resistencia de 2 Ω se queda con 3 · 2 = 6 V: a la de 4 Ω le quedan 12 − 6 = 6 V, y por ella pasan 6 / 4 = 1,5 A.' },
        { texto: 'Al nudo llegan 3 A y por la de 4 Ω salen 1,5 A: los otros 1,5 A entran a la segunda batería. En su malla, esa corriente va contra la flecha:', ecuacion: [E2, ' = 2 · (−1,5) + 4 · 1,5 = ', pV('3 V')] },
        { texto: '9 V suma la caída de 3 V en vez de restarla; 6 V es el voltaje de la resistencia de 4 Ω; 12 V copia la primera batería; 15 V suma 12 V y 3 V.' },
      ],
      respuesta: [neg('C'), ', ', pV('3 V')] },
    { nivel: 3, titulo: 'Una pila al revés',
      enunciado: ['Una linterna lleva tres pilas en serie, cada una de 1,5 V y 0,5 Ω de resistencia interna, y un foco de 6 Ω. Una de las pilas quedó al revés. ¿Qué corriente pasa?'],
      alternativas: ['0,2 A', '0,6 A', '0 A', '0,25 A', '0,4 A'],
      datos: [D.mallas, D.opuesta],
      solucion: [
        { texto: 'Dos pilas empujan en un sentido y una en contra: la fem neta es 1,5 + 1,5 − 1,5 = 1,5 V. Las tres resistencias internas sí se suman, estén como estén.' },
        { texto: 'La regla de mallas:', ecuacion: ['1,5 = ', II, ' · (6 + 3 · 0,5)', SEP, II, ' = ', frac('1,5', '7,5'), ' = ', pI('0,2 A')] },
        { texto: '0,6 A suma las tres fem; 0 A cree que una pila al revés anula todo; 0,25 A olvida las resistencias internas; 0,4 A no cuenta la pila invertida, pero tampoco la resta.' },
      ],
      respuesta: [neg('A'), ', ', pI('0,2 A')] },
    { nivel: 3, titulo: 'Dos baterías iguales en paralelo',
      figura: esq({ rotulo: '6 V', r: '1 Ω' }, [], [[PILA('6 V', true), Rr('1 Ω')], [Rr('2,5 Ω', { corriente: '?' })]]),
      enunciado: ['Dos baterías iguales, de 6 V y 1 Ω de resistencia interna, se conectan en paralelo, positivo con positivo, y alimentan una resistencia de 2,5 Ω. ¿Qué corriente pasa por la resistencia?'],
      alternativas: ['4,8 A', '2,4 A', 'unos 1,71 A', '4 A', '2 A'],
      datos: [D.nudos, D.mallas],
      solucion: [
        { texto: 'Las dos baterías son iguales y están conectadas igual: cada una entrega lo mismo, la mitad de la corriente de la resistencia. En la malla de una batería con la resistencia:', ecuacion: ['6 = 1 · ', frac(II, '2'), ' + 2,5 · ', II] },
        { texto: ['Queda 6 = 3 · ', II, ':'], ecuacion: [II, ' = ', frac('6', '3'), ' = ', pI('2 A')] },
        { texto: '4,8 A suma las fem y olvida las resistencias internas; 2,4 A usa una batería sin resistencia interna; unos 1,71 A usa una sola batería; 4 A suma las fem.' },
      ],
      respuesta: [neg('E'), ', ', pI('2 A')] },
    { nivel: 3, titulo: 'La batería chica',
      figura: dosMallas('18 V', '3 Ω', '6 Ω', '6 V', '3 Ω'),
      enunciado: ['Una batería de 18 V con 3 Ω en serie y otra de 6 V con 3 Ω en serie alimentan, con los positivos al mismo nudo, una resistencia de 6 Ω. ¿Qué corriente pasa por la batería chica?'],
      alternativas: ['1,2 A, saliendo por su positivo', '1,2 A, entrando por su positivo', '2 A, saliendo por su positivo', 'No pasa corriente por ella', '2,8 A, entrando por su positivo'],
      datos: [D.nudos, D.mallas],
      solucion: [
        { texto: 'Con las corrientes de las baterías hacia el nudo:', ecuacion: [I1, ' + ', I2, ' = ', I3, SEP, '18 = 3 · ', I1, ' + 6 · ', I3, SEP, '6 = 3 · ', I2, ' + 6 · ', I3] },
        { texto: 'Sumando las mallas: 24 = 3 · I₃ + 12 · I₃, y sale I₃ = 1,6 A. En la malla de la batería de 6 V:', ecuacion: [I2, ' = ', frac('6 − 6 · 1,6', '3'), ' = −1,2 A'] },
        { texto: 'El signo menos dice que va contra la flecha: entra por el positivo. «Saliendo por su positivo» borra el signo; 2 A la conecta sola a su resistencia; «No pasa corriente por ella» supone que la grande la anula; 2,8 A es la corriente de la otra batería.' },
      ],
      respuesta: [neg('B'), ', 1,2 A, entrando por su positivo'] },
  ];

  // «Así se resuelve» y «Ahora tú» de la idea 5: 0 un nudo de cuatro cables; 1 una malla con dos baterías enfrentadas;
  // 2 dos mallas (la corriente de la resistencia del medio).
  const REDES = [[16, 2, 8, 2, 3], [10, 1, 4, 1, 3], [18, 3, 6, 3, 6], [20, 2, 10, 2, 4], [12, 3, 6, 3, 3], [24, 4, 12, 4, 2], [9, 1, 6, 1, 2], [14, 2, 7, 1, 2]];
  function casoK(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const a = r.de(resuelto ? [7, 4.5] : [2, 3, 5, 6]), b = r.de([1.5, 2.5, 4]), s = r.de([1, 2, 3.5]);
      const bien = a + b - s, err = [a + b + s, a + b, Math.abs(a - b) + s];
      return bien > 0 && lejos(bien, fA, ...err) && { tipo, a, b, s, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const e1 = r.de(resuelto ? [15, 20] : [9, 12, 18, 24]), e2 = r.de([3, 6]), a = r.de([1, 2, 4]), b = r.de([2, 3, 5]);
      const bien = (e1 - e2) / (a + b), err = [(e1 + e2) / (a + b), e1 / (a + b), 0];
      return exacto(bien, 2) && exacto(err[0], 2) && exacto(err[1], 2) && lejos(bien, fA, ...err) && { tipo, e1, e2, a, b, bien, err };
    });
    return elegir(() => {
      const [e1, r1, e2, r2, r3] = r.de(resuelto ? REDES.slice(0, 2) : REDES.slice(2));
      const bien = (e1 / r1 + e2 / r2) / (1 / r1 + 1 / r2 + 1 / r3) / r3, err = [(e1 + e2) / (r1 + r2 + r3), e1 / (r1 + r3), (e1 + e2) / r3];
      return lejos(bien, fA, ...err) && { tipo, e1, r1, e2, r2, r3, bien, i1: (e1 - r3 * bien) / r1, i2: (e2 - r3 * bien) / r2, err };
    });
  }
  const figNudo = q => NUDO([{ lado: 'izq', entra: true, texto: `${f(q.a)} A` }, { lado: 'arr', entra: true, texto: `${f(q.b)} A` }, { lado: 'der', entra: false, texto: `${f(q.s)} A` }, { lado: 'aba', entra: false, texto: '?' }]);
  const figOpuestas = q => esq(`${q.e1} V`, [Rr(`${q.a} Ω`), PILA(`${q.e2} V`, true), Rr(`${q.b} Ω`)]);
  const figRed = q => dosMallas(`${q.e1} V`, `${q.r1} Ω`, `${q.r3} Ω`, `${q.e2} V`, `${q.r2} Ω`, { I3: '?' });
  const txtRed = q => `Una batería de ${q.e1} V con ${q.r1} Ω en serie y otra de ${q.e2} V con ${q.r2} Ω en serie alimentan, con los positivos hacia el mismo nudo, una resistencia de ${q.r3} Ω. ¿Qué corriente pasa por ella?`;
  const ecRed = q => [I1, ' + ', I2, ' = ', I3, SEP, `${q.e1} = ${q.r1} · `, I1, ` + ${q.r3} · `, I3, SEP, `${q.e2} = ${q.r2} · `, I2, ` + ${q.r3} · `, I3];

  const kirchhoff = {
    id: 'kirchhoff',
    titulo: 'Las reglas de Kirchhoff',
    pregunta: '¿Cómo se halla la corriente cuando hay ramas y más de una pila?',
    temas: ['Leyes de Kirchhoff'],
    pieza: 'fis-electrico',
    aprendizaje: 'En un nudo, lo que entra es lo que sale; en una malla, las fem suman lo mismo que los productos I · R.',
    actividad: 'Cambiar las resistencias de dos ramas y comparar lo que entra y sale del nudo.',
    lee: {
      tarjetas: [
        { titulo: 'Nudos y mallas', texto: ['En un tablero, una batería alimenta una resistencia y, después, dos ramas. El punto donde el cable se divide en dos es un nudo. Cada camino cerrado que se puede recorrer con el dedo, saliendo de un punto y volviendo a él, es una malla.'],
          dibujo: tableroNudo({ R2: 4, R3: 4 }, true) },
        { titulo: 'Flechas para las corrientes', texto: ['En cada cable se dibuja una flecha con el sentido de su corriente. Si no se sabe hacia dónde va, se elige un sentido cualquiera y se mantiene en todas las cuentas: el resultado dirá si se acertó.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Cambia las resistencias de las dos ramas. Mira la corriente que llega al nudo por la resistencia de 2 Ω y las dos que salen de él. Compara lo que entra con lo que sale, y fíjate por cuál rama pasa más.'] },
      ],
    },
    ejemplos: EJEMPLOS_K,
    juega: {
      pieza: 'fis-electrico',
      consigna: 'Una batería de 12 V, una resistencia de 2 Ω y dos ramas. Tú eliges la resistencia de cada rama.',
      mision: {
        texto: 'Haz que por la rama derecha pase el triple de corriente que por la izquierda.',
        logrado: val => val.R2 === 12 && val.R3 === 4,
        bien: 'Listo: 0,6 A por la de 12 Ω y 1,8 A por la de 4 Ω.',
        pista: 'Pasa más corriente por la rama de menor resistencia.',
      },
      voz: '¿Cuánto entra al nudo y cuánto sale?',
      leyenda: [
        { s: II, t: 'corriente de cada cable, con su flecha' },
      ],
      controles: [
        { id: 'R2', etiqueta: 'Rama izquierda', color: 'c-i', inicio: 4, opciones: [4, 12].map(x => ({ valor: x, texto: `${x} Ω` })) },
        { id: 'R3', etiqueta: 'Rama derecha', color: 'c-i', inicio: 4, opciones: [4, 12].map(x => ({ valor: x, texto: `${x} Ω` })) },
      ],
      dibujo: val => tableroNudo(val, true),
      lectura: val => { const q = nudoJuego(val); return ['Entra ', II, ` = ${f(q.I)} A; salen ${f(q.I2)} + ${f(q.I3)} = ${f(q.I)} A`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una linterna usa tres pilas de 1,5 V, una tras otra. Al cambiarlas, la del medio quedó puesta al revés. Se cierra el interruptor. ¿Qué marca el amperímetro?',
      datos: ['Con las pilas al derecho, pasan 0,3 A con una pila, 0,6 A con dos y 0,9 A con tres', 'El foco es el mismo y no cambia'],
      opciones: [
        { id: 'c', texto: '0,3 A', correcta: true },
        { id: 'cero', texto: '0 A: una pila al revés anula todo', error: 'C10',
          siFuera: 'Es cierto que la pila al revés empuja en contra. Pero es una sola contra dos: anula a una de las otras, y todavía queda el empuje de una pila.' },
        { id: 'tres', texto: '0,9 A: siguen siendo tres pilas', error: 'CI-SUMA-FEM',
          siFuera: 'Es cierto que hay tres pilas en el camino. Pero la del medio empuja la carga hacia el otro lado: su voltaje se resta, no se suma.' },
        { id: 'dos', texto: '0,6 A: la pila al revés no cuenta', error: 'CI-MAYOR',
          siFuera: 'Es cierto que la pila al revés no ayuda. Pero tampoco se queda quieta: empuja en contra y le quita su parte a las otras dos.' },
      ],
      dibujo: alReves('? A'),
      revelar: alReves('0,3 A'),
      coincide: 'Coincide: dos pilas empujan y una en contra. Queda el empuje de una: 0,3 A.',
    },
    mira: {
      haz: ['Recorre la malla', 'Mira un nudo de cerca', 'Pon dos baterías', 'Resuelve las corrientes'],
      pieza: 'fis-electrico',
      datos: { pasos: [
        alReves('0,3 A').datos,
        esq('9 V', [Rr('2 Ω'), PILA('3 V', true), Rr('1 Ω')], undefined, { }).datos,
        NUDO([{ lado: 'izq', entra: true, texto: '2,4 A' }, { lado: 'der', entra: false, texto: '1,8 A' }, { lado: 'aba', entra: false, texto: '0,6 A' }]).datos,
        dosMallas('12 V', '2 Ω', '4 Ω', '6 V', '2 Ω').datos,
        dosMallas('12 V', '2 Ω', '4 Ω', '6 V', '2 Ω', { I1: 'I₁ = 2,4 A', I3: 'I₃ = 1,8 A', I2: '0,6 A' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Al recorrer la malla de la linterna, dos pilas empujan a favor y una en contra. Los voltajes se suman con su signo: queda el de una sola pila.', ecuacion: ['1,5 + 1,5 − 1,5 = 1,5 V', SEP, II, ' = 0,3 A'] },
        { estado: { paso: 1 }, texto: 'Es la regla de mallas: en un camino cerrado, las fem suman lo mismo que los productos de cada corriente por su resistencia. En otro circuito, 9 V empujan contra 3 V.', ecuacion: ['9 − 3 = ', II, ' · (2 + 1)', SEP, II, ' = 2 A'] },
        { estado: { paso: 2 }, texto: 'La regla de nudos es la del juego: la carga no se acumula en un nudo. Las corrientes que entran suman lo mismo que las que salen.', ecuacion: ['2,4 = 1,8 + 0,6'] },
        { estado: { paso: 3 }, texto: 'Con dos baterías en ramas distintas se usan las dos reglas. Se dibujan las corrientes de las baterías hacia el nudo de arriba, y la de la resistencia de 4 Ω saliendo.', ecuacion: [I1, ' + ', I2, ' = ', I3, SEP, '12 = 2 · ', I1, ' + 4 · ', I3, SEP, '6 = 2 · ', I2, ' + 4 · ', I3] },
        { estado: { paso: 4 }, texto: 'Al resolver, la corriente de la batería de 6 V sale negativa: va al revés de su flecha. Entra por su positivo: la batería grande la está cargando.', ecuacion: [I3, ' = 1,8 A', SEP, I1, ' = 2,4 A', SEP, I2, ' = −0,6 A'] },
      ],
    },
    regla: {
      texto: 'Regla de nudos: las corrientes que entran a un nudo suman lo mismo que las que salen, porque la carga no se acumula. Regla de mallas: en un camino cerrado, las fem suman lo mismo que los productos de cada corriente por su resistencia; una fem que empuja en contra se resta. Una corriente negativa va contra su flecha.',
      ecuacion: ['Nudo: ', I1, ' + ', I2, ' = ', I3, SEP, 'Malla: suma de ', EE, ' = suma de ', II, ' · ', RR],
      condicion: 'cada corriente tiene su flecha dibujada antes de escribir las ecuaciones y se respeta en todas; si un resultado sale negativo no se borra el signo: esa corriente va al revés.',
      voz: 'Lo que entra al nudo, sale del nudo.',
      dibujo: dosMallas('12 V', '2 Ω', '4 Ω', '6 V', '2 Ω', { I1: 'I₁ = 2,4 A', I3: 'I₃ = 1,8 A', I2: '0,6 A' }),
    },
    mundo: {
      hecho: 'Por qué no se mezclan pilas nuevas y gastadas',
      parrafos: [
        'Los fabricantes de pilas lo advierten en sus manuales: no mezclar pilas nuevas con usadas. Una pila gastada da menos voltaje y, sobre todo, tiene mucha más resistencia interna que una nueva.',
        'En la malla del aparato, las fem de todas las pilas se suman, pero también todas sus resistencias internas. La pila gastada aporta poco voltaje y mucho freno: la corriente baja y las pilas nuevas se desperdician calentando a la gastada.',
      ],
      pregunta: {
        texto: 'Una linterna lleva en serie una pila nueva (1,5 V y 0,2 Ω) y una gastada (1 V y 2,8 Ω), las dos al derecho, con un foco de 7 Ω. ¿Qué corriente pasa?',
        opciones: [
          { id: 'c', texto: '0,25 A', correcta: true },
          { id: 'sin-r', texto: 'unos 0,36 A', error: 'CI-SIN-INTERNA',
            siFuera: 'Es cierto que las fem suman 2,5 V. Pero en la malla también están las resistencias internas de las dos pilas, que suman 3 Ω más: no solo los 7 Ω del foco.' },
          { id: 'resta', texto: '0,05 A', error: 'C10',
            siFuera: 'Es cierto que las pilas son distintas. Pero las dos están al derecho y empujan en el mismo sentido: sus fem se suman. Se restarían si una estuviera al revés.' },
        ],
        porque: 'Las fem suman 1,5 + 1 = 2,5 V y las resistencias, 0,2 + 2,8 + 7 = 10 Ω. La corriente es 2,5 / 10 = 0,25 A.',
      },
      fuente: 'Energizer, «Alkaline Manganese Dioxide Handbook and Application Manual»: no mezclar pilas nuevas y usadas.',
    },
    resuelve: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm + 900), q = casoK(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`A un nudo llegan ${f(q.a)} A y ${f(q.b)} A por dos cables, y ${q.s === 1 ? 'sale' : 'salen'} ${f(q.s)} A por un tercero. ¿Cuánta corriente sale por el cuarto cable?`],
            dibujo: figNudo(q),
            datos: [D.nudos],
            pasos: [
              { tipo: 'pide', texto: ['Piden la corriente ', II, ' que sale por el cuarto cable.'] },
              { tipo: 'datos', texto: `Entran ${f(q.a)} A y ${f(q.b)} A; salen ${f(q.s)} A y la que se busca.` },
              { tipo: 'regla', texto: 'La carga no se acumula en el nudo: la suma de las corrientes que entran es igual a la suma de las que salen.' },
              { tipo: 'cuentas', texto: `Entran ${f(q.a)} + ${f(q.b)} = ${f(q.a + q.b)} A. A eso se le quita lo que ya sale por el tercer cable:`, ecuacion: [II, ` = ${f(q.a + q.b)} − ${f(q.s)} = `, pI(fA(q.bien))] },
              { tipo: 'sentido', texto: `Comprobación: salen ${f(q.s)} + ${f(q.bien)} = ${f(q.a + q.b)} A, lo mismo que entra.` },
            ],
            respuesta: [II, ' = ', pI(fA(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Una batería de ${q.e1} V y otra de ${q.e2} V se conectan enfrentadas, positivo con positivo, en una malla con resistencias de ${q.a} Ω y ${q.b} Ω. ¿Qué corriente pasa?`],
            dibujo: figOpuestas(q),
            datos: [D.mallas, D.opuesta],
            pasos: [
              { tipo: 'pide', texto: ['Piden la corriente ', II, ' de la malla.'] },
              { tipo: 'datos', texto: `Baterías de ${q.e1} V y ${q.e2} V, enfrentadas; resistencias de ${q.a} Ω y ${q.b} Ω, en serie.` },
              { tipo: 'regla', texto: 'Se recorre la malla en el sentido en que empuja la batería mayor. La otra empuja en contra: su fem se resta.', ecuacion: [E1, ' − ', E2, ' = ', II, ' · (', R1, ' + ', R2, ')'] },
              { tipo: 'cuentas', texto: 'Se reemplaza y se despeja la corriente:', ecuacion: [`${q.e1} − ${q.e2} = `, II, ` · (${q.a} + ${q.b})`, SEP, II, ' = ', frac(String(q.e1 - q.e2), String(q.a + q.b)), ' = ', pI(fA(q.bien))] },
              { tipo: 'sentido', texto: `Gana la batería de ${q.e1} V: la corriente entra por el positivo de la de ${q.e2} V, que se carga.` },
            ],
            respuesta: [II, ' = ', pI(fA(q.bien))],
          };
        }
        return {
          enunciado: [txtRed(q)],
          dibujo: figRed(q),
          datos: [D.nudos, D.mallas],
          pasos: [
            { tipo: 'pide', texto: ['Piden la corriente ', I3, ` de la resistencia de ${q.r3} Ω.`] },
            { tipo: 'datos', texto: `Dos ramas con batería (${q.e1} V con ${q.r1} Ω, y ${q.e2} V con ${q.r2} Ω) y una rama con ${q.r3} Ω.` },
            { tipo: 'regla', texto: 'Se dibujan las corrientes de las baterías hacia el nudo de arriba y la tercera saliendo. Un nudo y dos mallas dan tres ecuaciones.', ecuacion: ecRed(q) },
            { tipo: 'cuentas', texto: 'De cada malla se despeja la corriente de su batería y se reemplaza en el nudo. Queda una ecuación con una sola corriente:', ecuacion: [frac(`${q.e1} − ${q.r3} · I₃`, String(q.r1)), ' + ', frac(`${q.e2} − ${q.r3} · I₃`, String(q.r2)), ' = I₃', SEP, I3, ' = ', pI(fA(q.bien))] },
            { tipo: 'sentido', texto: `Con ese valor, las baterías llevan ${f(q.i1)} A y ${f(q.i2)} A, que suman ${f(q.bien)} A: el nudo se cumple.` },
          ],
          respuesta: [I3, ' = ', pI(fA(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm), q = casoK((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`A un nudo llegan ${f(q.a)} A y ${f(q.b)} A por dos cables, y ${q.s === 1 ? 'sale' : 'salen'} ${f(q.s)} A por un tercero. ¿Cuánta corriente sale por el cuarto cable?`],
            dibujo: figNudo(q),
            datos: [D.nudos],
            opciones: opciones(q.bien, [
              { id: 'todo', valor: q.err[0], error: 'CI-NUDO-SUMA', siFuera: t => `Sumar las corrientes que entran está bien, pero ${q.s === 1 ? 'el' : 'los'} ${f(q.s)} A ${q.s === 1 ? 'sale' : 'salen'}: no se suma${q.s === 1 ? '' : 'n'} a las que entran. Sumando las tres sale ${t}.` },
              { id: 'entra', valor: q.err[1], error: 'CI-NUDO-SUMA', siFuera: t => `Es cierto que entran ${t} en total, pero ya ${q.s === 1 ? 'sale' : 'salen'} ${f(q.s)} A por el tercer cable: al cuarto le toca solo el resto.` },
              { id: 'resta', valor: q.err[2], error: 'CI-NUDO-SUMA', siFuera: t => `Usar las tres corrientes está bien, pero las dos que entran se suman entre sí, y la que sale se resta. Restando las que entran sale ${t}.` },
            ], fA),
            solucion: { texto: `Entran ${f(q.a)} + ${f(q.b)} = ${f(q.a + q.b)} A y ya ${q.s === 1 ? 'sale' : 'salen'} ${f(q.s)} A. Por el cuarto cable sale el resto:`, ecuacion: [II, ` = ${f(q.a + q.b)} − ${f(q.s)} = `, pI(fA(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Una batería de ${q.e1} V y otra de ${q.e2} V se conectan enfrentadas, positivo con positivo, en una malla con resistencias de ${q.a} Ω y ${q.b} Ω. ¿Qué corriente pasa?`],
            dibujo: figOpuestas(q),
            datos: [D.mallas, D.opuesta],
            opciones: opciones(q.bien, [
              { id: 'suma', valor: q.err[0], error: 'CI-SUMA-FEM', siFuera: t => `Sumar las resistencias está bien, pero las baterías están enfrentadas: sus fem se restan. Sumándolas sale ${t}.` },
              { id: 'mayor', valor: q.err[1], error: 'CI-MAYOR', siFuera: t => `Sumar las resistencias está bien, pero la batería de ${q.e2} V no se queda quieta: empuja en contra y se resta. Con la de ${q.e1} V sola sale ${t}.` },
              { id: 'cero', valor: q.err[2], error: 'C10', siFuera: t => `Es cierto que las baterías empujan en contra, pero no son iguales: gana la de ${q.e1} V y sí pasa corriente. Se anularían, con ${t}, si tuvieran la misma fem.` },
            ], fA),
            solucion: { texto: `La fem neta es ${q.e1} − ${q.e2} = ${q.e1 - q.e2} V, y las resistencias suman ${q.a + q.b} Ω:`, ecuacion: [II, ' = ', frac(String(q.e1 - q.e2), String(q.a + q.b)), ' = ', pI(fA(q.bien))] },
          };
        }
        return {
          pregunta: [txtRed(q)],
          dibujo: figRed(q),
          datos: [D.nudos, D.mallas],
          opciones: opciones(q.bien, [
            { id: 'una-malla', valor: q.err[0], error: 'CI-UNA-MALLA', siFuera: t => `Usar las dos fem y las tres resistencias está bien, pero no forman una sola malla en serie: hay un nudo y tres ramas. Como una sola malla sale ${t}.` },
            { id: 'sin-2', valor: q.err[1], error: 'CI-MAYOR', siFuera: t => `La malla de la batería de ${q.e1} V está bien, pero la otra batería también manda corriente al nudo. Sin ella sale ${t}.` },
            { id: 'suma', valor: q.err[2], error: 'CI-SUMA-FEM', siFuera: t => `Es cierto que las dos baterías alimentan la resistencia, pero cada una pierde voltaje en su propia resistencia antes de llegar. Con las fem enteras sale ${t}.` },
          ], fA),
          solucion: { texto: `Un nudo y dos mallas. Al resolver, las baterías llevan ${f(q.i1)} A y ${f(q.i2)} A:`, ecuacion: [...ecRed(q), SEP, I3, ' = ', pI(fA(q.bien))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 6: potencia y efecto Joule. Dos focos en paralelo con una batería de 12 V; el B es de 6 Ω y el A se cambia. En
  // el juego los focos están siempre en paralelo. Se reserva: dos focos de 220 V, de 25 W y de 100 W, en serie: brilla
  // más el de 25 W (Predice; CI-NOMINAL y CI-IGUAL-I, hipótesis).
  // =====================================================================================================================
  const dosFocos = RA => FIG({ estilo: 'objeto', fuente: { tipo: 'bateria', bloque: true, rotulo: '12 V' },
    ramas: [{ tipo: 'foco', brillo: Math.min(1, 144 / RA / 72), rotulo: `${f(RA)} Ω`, color: 'i', corriente: `${f(12 / RA)} A` }, { tipo: 'foco', brillo: 24 / 72, rotulo: '6 Ω', color: 'i', corriente: '2 A' }],
    textos: [{ x: 184, y: 58, t: 'foco A', ancla: 'middle' }, { x: 262, y: 58, t: 'foco B', ancla: 'middle' }] });
  const placas = (a, b) => FIG({ escena: 'aparatos', aparatos: [Object.assign({ tipo: 'foco', titulo: 'foco A', placa: ['220 V', '25 W'] }, a), Object.assign({ tipo: 'foco', titulo: 'foco B', placa: ['220 V', '100 W'] }, b)] });
  const aparato = (tipo, titulo, placa, abajo) => FIG({ escena: 'aparatos', aparatos: [{ tipo, titulo, placa, abajo }] });

  // Ejemplos de la idea 6. Cuentas rehechas aparte en la prueba: 12·2; 3²·5; 220²/484; 60·10; 1100/220; 0,1·5; 1,5·2·0,8;
  // 220²/1000; 2²·10·60; (12/6)²·4; 500·2·2; 1000·(110/220)²; 4180·1·80/2000; √(7200/(8·100)); 2·100·(110/220)².
  // Letras de nivel 3: C, A, E, B, D.
  const EJEMPLOS_POT = [
    { nivel: 1, titulo: 'La potencia de un foco',
      enunciado: ['Un foco conectado a una batería de 12 V deja pasar 2 A. ¿Qué potencia consume?'],
      datos: [D.pot],
      solucion: [{ texto: 'Cada coulomb deja 12 J en el foco, y pasan 2 C cada segundo:', ecuacion: [PP, ' = ', VV, ' · ', II, ' = 12 · 2 = ', pP('24 W')] }],
      respuesta: [PP, ' = ', pP('24 W')] },
    { nivel: 1, titulo: 'Con la corriente y la resistencia',
      enunciado: ['Por una resistencia de 5 Ω pasan 3 A. ¿Qué potencia convierte en calor?'],
      datos: [D.potR],
      solucion: [{ texto: 'Se usa la forma con la corriente al cuadrado:', ecuacion: [PP, ' = ', cuad(II), ' · ', RR, ' = 3² · 5 = ', pP('45 W')] }],
      respuesta: [PP, ' = ', pP('45 W')] },
    { nivel: 1, titulo: 'Un foco de casa',
      enunciado: ['El filamento de un foco encendido tiene 484 Ω y está conectado a 220 V. ¿Qué potencia consume?'],
      datos: [D.potR],
      solucion: [{ texto: 'Se usa la forma con el voltaje al cuadrado; 220² es 48 400.', ecuacion: [PP, ' = ', frac(cuad(VV), RR), ' = ', frac('48 400', '484'), ' = ', pP('100 W')] }],
      respuesta: [PP, ' = ', pP('100 W')] },
    { nivel: 1, titulo: 'La energía de un foco',
      enunciado: ['Un foco de 60 W queda encendido 10 s. ¿Cuánta energía convierte en luz y calor?'],
      datos: [D.energia, '1 W = 1 J/s'],
      solucion: [{ texto: 'La potencia dice cuántos joules convierte cada segundo:', ecuacion: ['E = ', PP, ' · t = 60 · 10 = ', neg('600 J')] }],
      respuesta: ['E = ', neg('600 J')] },
    { nivel: 1, titulo: 'La corriente de un hervidor',
      figura: aparato('hervidor', 'hervidor', ['220 V', '1100 W']),
      enunciado: ['La placa de un hervidor dice 220 V y 1100 W. ¿Qué corriente pasa por él cuando funciona?'],
      datos: [D.pot, D.placa],
      solucion: [{ texto: 'Se despeja la corriente: la potencia entre el voltaje.', ecuacion: [II, ' = ', frac(PP, VV), ' = ', frac('1100', '220'), ' = ', pI('5 A')] }],
      respuesta: [II, ' = ', pI('5 A')] },
    { nivel: 2, titulo: 'Kilowatts hora',
      enunciado: ['Un foco de 100 W queda encendido 5 horas. ¿Cuánta energía consume, en kWh?'],
      datos: [D.energia, D.kw, D.kwh],
      solucion: [
        { texto: 'La potencia, en kilowatts: 100 W son 0,1 kW.' },
        { texto: 'Con kilowatts y horas, la energía sale en kWh:', ecuacion: ['E = ', PP, ' · t = 0,1 · 5 = ', neg('0,5 kWh')] },
      ],
      respuesta: ['E = ', neg('0,5 kWh')] },
    { nivel: 2, titulo: 'Lo que cuesta una ducha caliente',
      enunciado: ['Una terma de 1500 W funciona 2 horas. Si el kWh cuesta S/ 0,80, ¿cuánto cuesta esa energía?'],
      datos: [D.energia, D.kw, D.kwh],
      solucion: [
        { texto: 'La energía, en kWh: 1,5 kW durante 2 h.', ecuacion: ['E = 1,5 · 2 = 3 kWh'] },
        { texto: 'Cada kWh cuesta 80 céntimos:', ecuacion: ['3 · 0,80 = ', neg('S/ 2,40')] },
      ],
      respuesta: [neg('S/ 2,40')] },
    { nivel: 2, titulo: 'La resistencia de una plancha',
      enunciado: ['La placa de una plancha dice 220 V y 1000 W. ¿Cuál es su resistencia cuando funciona?'],
      datos: [D.potR, D.placa],
      solucion: [
        { texto: 'De la potencia con el voltaje al cuadrado se despeja la resistencia.', ecuacion: [RR, ' = ', frac(cuad(VV), PP)] },
        { texto: 'Con 220² = 48 400:', ecuacion: [RR, ' = ', frac('48 400', '1000'), ' = ', pR('48,4 Ω')] },
      ],
      respuesta: [RR, ' = ', pR('48,4 Ω')] },
    { nivel: 2, titulo: 'El calor de una resistencia',
      enunciado: ['Por una resistencia de 10 Ω pasan 2 A durante 1 minuto. ¿Cuánta energía convierte en calor?'],
      datos: [D.potR, D.energia, D.min],
      solucion: [
        { texto: 'Primero la potencia:', ecuacion: [PP, ' = 2² · 10 = 40 W'] },
        { texto: 'Después, la energía en 60 s. Toda se vuelve calor: es el efecto Joule.', ecuacion: ['E = 40 · 60 = ', neg('2400 J')] },
      ],
      respuesta: ['E = ', neg('2400 J')] },
    { nivel: 2, titulo: 'La potencia en una serie',
      figura: esq('12 V', [Rr('2 Ω'), Rr('4 Ω')]),
      enunciado: ['Una resistencia de 2 Ω y otra de 4 Ω, en serie, se conectan a 12 V. ¿Qué potencia convierte en calor la de 4 Ω?'],
      datos: [D.potR, D.serie, D.ohm],
      solucion: [
        { texto: 'La corriente de la serie:', ecuacion: [II, ' = ', frac('12', '2 + 4'), ' = 2 A'] },
        { texto: 'Con esa corriente, la potencia de la resistencia de 4 Ω:', ecuacion: [PP, ' = 2² · 4 = ', pP('16 W')] },
      ],
      respuesta: [PP, ' = ', pP('16 W')] },
    { nivel: 3, titulo: 'Doble resistencia, doble tiempo',
      enunciado: ['Un calentador convierte 500 J en calor. Con la misma corriente, ¿cuánto calor da otro calentador con el doble de resistencia que funciona el doble de tiempo?'],
      alternativas: ['500 J', '1000 J', '2000 J', '250 J', '125 J'],
      datos: [D.potR, D.energia],
      solucion: [
        { texto: 'La energía es la corriente al cuadrado por la resistencia y por el tiempo. La corriente no cambia.', ecuacion: ['E = ', cuad(II), ' · ', RR, ' · t'] },
        { texto: 'El doble de resistencia la duplica, y el doble de tiempo la vuelve a duplicar:', ecuacion: ['E = 500 · 2 · 2 = ', neg('2000 J')] },
        { texto: '500 J cree que los cambios se compensan; 1000 J cuenta uno solo de los dos cambios; 250 J y 125 J usan la forma con el voltaje, donde más resistencia da menos calor, pero aquí lo fijo es la corriente.' },
      ],
      respuesta: [neg('C'), ', 2000 J'] },
    { nivel: 3, titulo: 'Una plancha a medio voltaje',
      figura: aparato('foco', 'plancha (su resistencia)', ['220 V', '1000 W'], 'conectada a 110 V'),
      enunciado: ['La placa de una plancha dice 220 V y 1000 W. Se conecta a 110 V. Si su resistencia no cambia, ¿qué potencia da?'],
      alternativas: ['250 W', '500 W', '1000 W', '2000 W', '4000 W'],
      datos: [D.potR, D.placa],
      solucion: [
        { texto: 'La resistencia es la misma; lo que cambia es el voltaje. La potencia depende del voltaje al cuadrado.', ecuacion: [PP, ' = ', frac(cuad(VV), RR)] },
        { texto: 'Con la mitad del voltaje, la potencia baja a la cuarta parte:', ecuacion: [PP, ' = 1000 · ', cuad(frac('110', '220')), ' = ', pP('250 W')] },
        { texto: '500 W baja la potencia en proporción al voltaje, sin el cuadrado; 1000 W cree que la placa vale con cualquier voltaje; 2000 W y 4000 W suben la potencia al bajar el voltaje.' },
      ],
      respuesta: [neg('A'), ', ', pP('250 W')] },
    { nivel: 3, titulo: 'Hervir agua para el desayuno',
      figura: aparato('hervidor', 'hervidor', ['220 V', '2000 W'], '1 kg de agua a 20 °C'),
      enunciado: ['Un hervidor de 2000 W calienta 1 kg de agua desde 20 °C hasta 100 °C. Si todo el calor va al agua, ¿cuánto tarda?'],
      alternativas: ['209 s', '0,1672 s', '41,8 s', '334 400 s', '167,2 s'],
      datos: [D.calentar, D.energia],
      solucion: [
        { texto: 'La energía que pide el agua, con un cambio de 100 − 20 = 80 °C:', ecuacion: ['E = 1 · 4180 · 80 = 334 400 J'] },
        { texto: 'El hervidor da 2000 J cada segundo:', ecuacion: ['t = ', frac('E', PP), ' = ', frac('334 400', '2000'), ' = ', neg('167,2 s')] },
        { texto: '209 s usa los 100 °C en vez del cambio; 0,1672 s toma c como 4,18; 41,8 s usa 20 °C como cambio; 334 400 s da la energía sin dividir entre la potencia.' },
      ],
      respuesta: [neg('E'), ', 167,2 s'] },
    { nivel: 3, titulo: 'La corriente de un calentador',
      enunciado: ['Un calentador de 8 Ω convierte 7200 J en calor en 100 s. ¿Qué corriente pasa por él?'],
      alternativas: ['9 A', '3 A', '72 A', '900 A', 'unos 0,33 A'],
      datos: [D.potR, D.energia],
      solucion: [
        { texto: 'La potencia es la energía entre el tiempo: 7200 / 100 = 72 W. De la forma con la corriente al cuadrado:', ecuacion: [cuad(II), ' = ', frac(PP, RR), ' = ', frac('72', '8'), ' = 9'] },
        { texto: 'Falta la raíz cuadrada:', ecuacion: [II, ' = ', { raiz: '9' }, ' = ', pI('3 A')] },
        { texto: '9 A olvida la raíz; 72 A da la potencia como si fuera la corriente; 900 A divide la energía entre la resistencia; unos 0,33 A invierte la última división.' },
      ],
      respuesta: [neg('B'), ', ', pI('3 A')] },
    { nivel: 3, titulo: 'Dos focos iguales en serie',
      figura: placas({ titulo: 'foco 1', placa: ['220 V', '100 W'] }, { titulo: 'foco 2' }),
      enunciado: ['Dos focos iguales, de 220 V y 100 W, se conectan en serie a 220 V. Si su resistencia no cambia, ¿qué potencia dan entre los dos?'],
      alternativas: ['200 W', '100 W', '25 W', '50 W', '400 W'],
      datos: [D.potR, D.serie, D.placa],
      solucion: [
        { texto: 'En serie, los 220 V se reparten por igual: cada foco recibe 110 V, la mitad del voltaje de su placa.' },
        { texto: 'Con la mitad del voltaje, cada foco da la cuarta parte de su potencia, 25 W. Entre los dos:', ecuacion: [PP, ' = 2 · 100 · ', cuad(frac('110', '220')), ' = 2 · 25 = ', pP('50 W')] },
        { texto: '200 W suma las placas, como si cada foco recibiera 220 V; 100 W baja en proporción al voltaje; 25 W es lo de un solo foco; 400 W duplica en vez de bajar.' },
      ],
      respuesta: [neg('D'), ', ', pP('50 W')] },
  ];

  // «Así se resuelve» y «Ahora tú» de la idea 6: 0 la potencia con la corriente y la resistencia; 1 un aparato conectado
  // a otro voltaje que el de su placa; 2 el tiempo que tarda un hervidor en calentar agua.
  const fW = v => valor(v, 'W'), fS = v => valor(v, 's', Math.abs(v) < 1 ? 3 : 1);
  function casoPot(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const I = r.de(resuelto ? [1.5, 6] : [2, 3, 4, 5]), R = r.de(resuelto ? [12, 20] : [4, 6, 8, 10, 15]);
      const bien = I * I * R, err = [I * R, I * R * R, 2 * I * R];
      return lejos(bien, fW, ...err) && { tipo, I, R, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const P0 = r.de(resuelto ? [1600, 400] : [800, 1000, 1200, 2000]), V1 = r.de(resuelto ? [110] : [110, 55, 165]);
      const k = V1 / 220, bien = P0 * k * k, err = [P0 * k, P0, P0 / (k * k)];
      return exacto(bien, 1) && exacto(err[2], 1) && lejos(bien, fW, ...err) && { tipo, P0, V1, bien, err };
    });
    return elegir(() => {
      const P = r.de(resuelto ? [1100, 2200] : [1000, 2000]), m = r.de([0.5, 1.5, 2]), T1 = r.de([15, 20, 25]), T2 = r.de(resuelto ? [70, 90] : [65, 75, 85, 100]);
      const dT = T2 - T1, E = 4180 * m * dT, bien = E / P, err = [4180 * m * T2 / P, bien / 1000, 4180 * dT / P];
      return exacto(bien, 1) && exacto(err[0], 1) && exacto(err[2], 1) && lejos(bien, fS, ...err) && { tipo, P, m, T1, T2, dT, E, bien, err };
    });
  }

  const potencia = {
    id: 'potencia-joule',
    titulo: 'Potencia y efecto Joule',
    pregunta: '¿De qué depende cuánto brilla un foco y cuánto cuesta tenerlo encendido?',
    temas: ['Potencia y efecto Joule'],
    pieza: 'fis-electrico',
    aprendizaje: 'La potencia eléctrica es el voltaje por la corriente, P = V · I; la energía es la potencia por el tiempo.',
    actividad: 'Cambiar la resistencia de un foco y comparar su potencia con la de otro.',
    lee: {
      tarjetas: [
        { titulo: 'Brillar es gastar energía', texto: ['Un foco convierte energía eléctrica en luz y calor. Cuanta más energía convierte cada segundo, más brilla. La energía que un aparato convierte cada segundo es su potencia, ', PP, ', la misma que viste con el trabajo y la energía: se mide en watts (W), y un watt es un joule por segundo.'],
          dibujo: dosFocos(6) },
        { titulo: 'La placa de un aparato', texto: ['Cada aparato trae escritos dos números: el voltaje para el que fue hecho y la potencia que consume con ese voltaje. Un foco dice, por ejemplo, 220 V y 100 W; un hervidor, 220 V y 2000 W.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Dos focos están en paralelo con una batería de 12 V: los dos reciben el mismo voltaje. Cambia la resistencia del foco A y mira su corriente, su brillo y su potencia. ¿Brilla más el de más resistencia o el de menos?'] },
      ],
    },
    ejemplos: EJEMPLOS_POT,
    juega: {
      pieza: 'fis-electrico',
      consigna: 'Dos focos en paralelo con una batería de 12 V. El foco B tiene 6 Ω. Tú eliges la resistencia del foco A.',
      mision: {
        texto: 'Haz que el foco A dé el triple de potencia que el foco B.',
        logrado: val => val.RA === 2,
        bien: 'Listo: 72 W contra 24 W. El de menos resistencia brilla más.',
        pista: 'Baja la resistencia del foco A: pasa más corriente.',
      },
      voz: '¿Qué le pasa al brillo si bajas la resistencia?',
      leyenda: [
        { s: PP, t: 'potencia de cada foco, en watts' },
        { s: RR, t: 'resistencia del foco A' },
      ],
      controles: [
        { id: 'RA', etiqueta: 'Resistencia del foco A, R', color: 'c-i', min: 2, max: 12, paso: 2, inicio: 6, unidad: 'Ω', decimales: 0 },
      ],
      dibujo: val => dosFocos(val.RA),
      lectura: val => [PP, ` de A: 12 · ${f(12 / val.RA)} = ${f(144 / val.RA)} W; de B, 24 W`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Dos focos hechos para 220 V: uno dice 25 W y el otro, 100 W. Se conectan en serie, uno tras otro, a 220 V. ¿Cuál brilla más?',
      datos: ['Cada foco da la potencia de su placa solo cuando recibe 220 V', 'El filamento del foco de 25 W tiene cuatro veces la resistencia del de 100 W'],
      opciones: [
        { id: 'c', texto: 'El de 25 W', correcta: true },
        { id: 'cien', texto: 'El de 100 W, como siempre', error: 'CI-NOMINAL',
          siFuera: 'Es cierto que el de 100 W brilla más en una casa, donde cada foco recibe 220 V. Pero en serie se reparten el voltaje, y ninguno recibe el de su placa.' },
        { id: 'igual', texto: 'Los dos igual: llevan la misma corriente', error: 'CI-IGUAL-I',
          siFuera: 'Es cierto que en serie los recorre la misma corriente. Pero el brillo no depende solo de la corriente: también del voltaje que recibe cada foco, y no es el mismo.' },
      ],
      dibujo: placas({}, {}),
      revelar: placas({ brillo: 0.8, abajo: 'en serie: 16 W' }, { brillo: 0.2, abajo: 'en serie: 4 W' }),
      coincide: 'Coincide: en serie brilla más el de 25 W, que tiene más resistencia y se queda con más voltaje.',
    },
    mira: {
      haz: ['Escríbelo con la resistencia', 'Lee las placas de los focos', 'Ponlos en serie', 'Compara cuál brilla más', 'Prende el hervidor'],
      pieza: 'fis-electrico',
      datos: { pasos: [
        dosFocos(4).datos,
        dosFocos(4).datos,
        placas({ abajo: 'R = 1936 Ω' }, { abajo: 'R = 484 Ω' }).datos,
        esq({ rotulo: '220 V' }, [{ tipo: 'foco', brillo: 0.8, rotulo: '1936 Ω', color: 'i' }, { tipo: 'foco', brillo: 0.2, rotulo: '484 Ω', color: 'i' }]).datos,
        placas({ brillo: 0.8, abajo: 'en serie: 16 W' }, { brillo: 0.2, abajo: 'en serie: 4 W' }).datos,
        { escena: 'aparatos', aparatos: [{ tipo: 'hervidor', titulo: 'hervidor', placa: ['220 V', '2000 W'], abajo: '3 minutos encendido' }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'En el juego, con el foco A de 4 Ω, cada coulomb le deja 12 J y pasan 3 C cada segundo. La potencia es el voltaje por la corriente.', ecuacion: [PP, ' = ', VV, ' · ', II, ' = 12 · 3 = 36 W'] },
        { estado: { paso: 1 }, texto: 'Con la ley de Ohm, la misma potencia se escribe con la resistencia. Con el voltaje fijo, como en paralelo, a menos resistencia, más potencia.', ecuacion: [PP, ' = ', cuad(II), ' · ', RR, ' = 3² · 4 = 36 W', SEP, PP, ' = ', frac(cuad(VV), RR), ' = ', frac('144', '4'), ' = 36 W'] },
        { estado: { paso: 2 }, texto: 'De la placa de cada foco sale su resistencia: el voltaje al cuadrado entre la potencia. El de 25 W tiene cuatro veces la del de 100 W.', ecuacion: [frac('220²', '25'), ' = 1936 Ω', SEP, frac('220²', '100'), ' = 484 Ω'] },
        { estado: { paso: 3 }, texto: 'En serie, la corriente es una sola: los 220 V entre la suma de las dos resistencias, que da un onceavo de ampere.', ecuacion: [II, ' = ', frac('220', '1936 + 484'), ' = ', frac('220', '2420'), ' = ', frac('1', '11'), ' A'] },
        { estado: { paso: 4 }, texto: 'Con la misma corriente, da más potencia la resistencia mayor. En serie brilla más el foco de 25 W; ninguno llega a lo que dice su placa.', ecuacion: [cuad(frac('1', '11')), ' · 1936 = 16 W', SEP, cuad(frac('1', '11')), ' · 484 = 4 W'] },
        { estado: { paso: 5 }, texto: 'La energía es la potencia por el tiempo. En una resistencia, toda se vuelve calor: es el efecto Joule. Un hervidor de 2000 W, en 180 s:', ecuacion: ['E = ', PP, ' · t = 2000 · 180 = 360 000 J'] },
      ],
    },
    regla: {
      texto: 'La potencia eléctrica es la energía que un aparato convierte cada segundo: el voltaje por la corriente. En una resistencia, toda se vuelve calor: es el efecto Joule. La energía es la potencia por el tiempo, y el recibo de luz la cobra en kilowatts hora. En paralelo brilla más la resistencia menor; en serie, la mayor.',
      ecuacion: [PP, ' = ', VV, ' · ', II, ' = ', cuad(II), ' · ', RR, ' = ', frac(cuad(VV), RR), SEP, 'E = ', PP, ' · t'],
      condicion: 'el voltaje y la corriente son los de ese mismo aparato; la potencia de la placa solo vale cuando el aparato recibe el voltaje de su placa.',
      voz: 'Potencia es voltaje por corriente.',
      dibujo: placas({ brillo: 0.8, abajo: 'en serie: 16 W' }, { brillo: 0.2, abajo: 'en serie: 4 W' }),
    },
    mundo: {
      hecho: 'El recibo de luz cobra energía, no potencia',
      parrafos: [
        'El medidor de luz de una casa no cuenta watts: cuenta kilowatts hora. Un kilowatt hora es la energía que consume un aparato de 1000 W encendido durante una hora. En el Perú, para una casa, cuesta menos de un sol, unos 70 u 80 céntimos; el precio cambia según el mes y la zona.',
        ['Por eso importa cuánto tiempo queda encendido cada aparato, y no solo su potencia:',
          { linea: ['E = ', PP, ' · t'] },
          'una terma de mucha potencia que se usa poco puede gastar menos que un foco que nunca se apaga.'],
      ],
      pregunta: {
        texto: 'Una terma de 1500 W funciona 2 horas cada día. Si el kWh cuesta S/ 0,80, ¿cuánto cuesta en 30 días?',
        opciones: [
          { id: 'c', texto: 'S/ 72', correcta: true },
          { id: 'dia', texto: 'S/ 2,40', error: 'CI-SIN-TIEMPO',
            siFuera: 'Es cierto que cada día gasta 3 kWh. Pero eso es un solo día: el recibo junta los 30 días del mes.' },
          { id: 'horas', texto: 'S/ 36', error: 'CI-SIN-TIEMPO',
            siFuera: 'Es cierto que la terma tiene 1,5 kW y que son 30 días. Pero cada día funciona 2 horas, no una: faltó multiplicar por las horas.' },
        ],
        porque: 'En 30 días funciona 60 horas: 1,5 · 60 = 90 kWh. A S/ 0,80 cada uno, 90 · 0,80 = 72 soles.',
      },
      fuente: 'Osinergmin, pliegos tarifarios de la tarifa residencial BT5B, en soles por kWh (precio aproximado).',
    },
    resuelve: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm + 900), q = casoPot(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Por una resistencia de ${f(q.R)} Ω pasan ${f(q.I)} A. ¿Qué potencia convierte en calor?`],
            datos: [D.pot, D.potR],
            pasos: [
              { tipo: 'pide', texto: ['Piden la potencia ', PP, ' de la resistencia.'] },
              { tipo: 'datos', texto: `${f(q.I)} A por una resistencia de ${f(q.R)} Ω. No dan el voltaje.` },
              { tipo: 'regla', texto: 'Como se conocen la corriente y la resistencia, conviene la forma con la corriente al cuadrado.', ecuacion: [PP, ' = ', cuad(II), ' · ', RR] },
              { tipo: 'cuentas', texto: 'Se eleva la corriente al cuadrado y se multiplica:', ecuacion: [PP, ` = ${f(q.I)}² · ${f(q.R)} = ${f(q.I * q.I)} · ${f(q.R)} = `, pP(fW(q.bien))] },
              { tipo: 'sentido', texto: `Sale lo mismo con el voltaje, que es ${f(q.I)} · ${f(q.R)} = ${f(q.I * q.R)} V: ${f(q.I * q.R)} · ${f(q.I)} = ${f(q.bien)} W.` },
            ],
            respuesta: [PP, ' = ', pP(fW(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`La placa de un calentador dice 220 V y ${f(q.P0)} W. Se conecta a ${q.V1} V. Si su resistencia no cambia, ¿qué potencia da?`],
            datos: [D.potR, D.placa],
            pasos: [
              { tipo: 'pide', texto: ['Piden la potencia ', PP, ` con ${q.V1} V.`] },
              { tipo: 'datos', texto: `Con 220 V da ${f(q.P0)} W. La resistencia es la misma con los dos voltajes.` },
              { tipo: 'regla', texto: 'Con la resistencia fija, la potencia depende del voltaje al cuadrado: se comparan los dos casos.', ecuacion: [PP, ' = ', frac(cuad(VV), RR)] },
              { tipo: 'cuentas', texto: 'Se multiplica la potencia de la placa por la razón de voltajes al cuadrado:', ecuacion: [PP, ` = ${f(q.P0)} · `, cuad(frac(String(q.V1), '220')), ' = ', pP(fW(q.bien))] },
              { tipo: 'sentido', texto: 'Mucho menos que la placa: con menos voltaje pasa menos corriente, y las dos cosas bajan la potencia.' },
            ],
            respuesta: [PP, ' = ', pP(fW(q.bien))],
          };
        }
        return {
          enunciado: [`Un hervidor de ${f(q.P)} W calienta ${f(q.m)} kg de agua desde ${q.T1} °C hasta ${q.T2} °C. Si todo el calor va al agua, ¿cuánto tarda?`],
          datos: [D.calentar, D.energia],
          pasos: [
            { tipo: 'pide', texto: 'Piden el tiempo t que tarda el hervidor.' },
            { tipo: 'datos', texto: `${f(q.P)} W; ${f(q.m)} kg de agua que suben ${q.T2} − ${q.T1} = ${q.dT} °C.` },
            { tipo: 'regla', texto: 'La energía que da el hervidor, potencia por tiempo, es la que el agua necesita para calentarse.', ecuacion: [PP, ' · t = m · c · ΔT'] },
            { tipo: 'cuentas', texto: `El agua pide ${f(q.m)} · 4180 · ${q.dT} = ${f(q.E)} J. Entre la potencia:`, ecuacion: ['t = ', frac(f(q.E), f(q.P)), ' = ', neg(fS(q.bien))] },
            { tipo: 'sentido', texto: `Unos ${f(q.bien / 60, 1)} minutos. Un hervidor de verdad tarda algo más: parte del calor se va al aire y a la jarra.` },
          ],
          respuesta: ['t = ', neg(fS(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electrico',
      generar(sm) {
        const r = azar(sm), q = casoPot((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Por una resistencia de ${f(q.R)} Ω pasan ${f(q.I)} A. ¿Qué potencia convierte en calor?`],
            datos: [D.pot, D.potR],
            opciones: opciones(q.bien, [
              { id: 'voltaje', valor: q.err[0], error: 'CI-OTRA-MAGNITUD', siFuera: t => `Multiplicar la corriente por la resistencia está bien como primer paso, pero eso da el voltaje, ${f(q.I * q.R)} V. Falta multiplicarlo por la corriente. Sin ese paso sale ${t}.` },
              { id: 'r2', valor: q.err[1], error: 'CI-CUADRADO', siFuera: t => `Usar la corriente y la resistencia está bien, pero el cuadrado va en la corriente, no en la resistencia. Con la resistencia al cuadrado sale ${t}.` },
              { id: 'doble', valor: q.err[2], error: 'CI-CUADRADO', siFuera: t => `La forma con la corriente al cuadrado está bien, pero el cuadrado es ${f(q.I)} · ${f(q.I)}, no ${f(q.I)} · 2. Con el doble sale ${t}.` },
            ], fW),
            solucion: { texto: 'La corriente al cuadrado por la resistencia:', ecuacion: [PP, ` = ${f(q.I)}² · ${f(q.R)} = `, pP(fW(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`La placa de un calentador dice 220 V y ${f(q.P0)} W. Se conecta a ${q.V1} V. Si su resistencia no cambia, ¿qué potencia da?`],
            datos: [D.potR, D.placa],
            opciones: opciones(q.bien, [
              { id: 'lineal', valor: q.err[0], error: 'CI-CUADRADO', siFuera: t => `Bajar la potencia con el voltaje está bien, pero no en la misma proporción: depende del voltaje al cuadrado. En proporción simple sale ${t}.` },
              { id: 'placa', valor: q.err[1], error: 'CI-NOMINAL', siFuera: t => `Es cierto que la placa dice ${t}, pero esa potencia solo vale con 220 V. Con otro voltaje pasa otra corriente.` },
              { id: 'inv', valor: q.err[2], error: 'PR4', siFuera: t => `Usar la razón de voltajes al cuadrado está bien, pero con menos voltaje la potencia baja. Con la razón invertida sale ${t}.` },
            ], fW),
            solucion: { texto: 'La potencia de la placa por la razón de voltajes al cuadrado:', ecuacion: [PP, ` = ${f(q.P0)} · `, cuad(frac(String(q.V1), '220')), ' = ', pP(fW(q.bien))] },
          };
        }
        return {
          pregunta: [`Un hervidor de ${f(q.P)} W calienta ${f(q.m)} kg de agua desde ${q.T1} °C hasta ${q.T2} °C. Si todo el calor va al agua, ¿cuánto tarda?`],
          datos: [D.calentar, D.energia],
          opciones: opciones(q.bien, [
            { id: 'final', valor: q.err[0], error: 'CI-FINAL', siFuera: t => `Dividir la energía entre la potencia está bien, pero el agua sube ${q.dT} °C, no ${q.T2} °C: ya estaba a ${q.T1} °C. Con ${q.T2} °C sale ${t}.` },
            { id: 'calor', valor: q.err[1], error: 'CI-UNID', siFuera: t => `Usar el cambio de temperatura está bien, pero con la masa en kilogramos el agua pide 4180 J por grado, no 4,18. Con 4,18 sale ${t}.` },
            { id: 'masa', valor: q.err[2], error: 'CI-SIN-MASA', siFuera: t => `Usar el cambio de temperatura y la potencia está bien, pero falta la masa: son ${f(q.m)} kg, no 1 kg. Sin la masa sale ${t}.` },
          ], fS),
          solucion: { texto: `El agua pide ${f(q.m)} · 4180 · ${q.dT} = ${f(q.E)} J. Entre la potencia:`, ecuacion: ['t = ', frac(f(q.E), f(q.P)), ' = ', neg(fS(q.bien))] },
        };
      },
    },
  };

  const IDEAS = [noSeGasta, ohm, serieParalelo, fem, kirchhoff, potencia];
  const GLOSARIO = [
    { termino: 'corriente eléctrica', simbolo: 'I', medida: 'A (ampere)', formas: ['corriente eléctrica', 'corrientes eléctricas', 'corriente', 'corrientes'],
      def: 'Carga que pasa por un punto de un cable en cada segundo. Un ampere es un coulomb por segundo.',
      simple: 'Cuánta carga pasa por el cable cada segundo.',
      ejemplos: ['Por el foco de una linterna pasan unos 0,3 A.', 'Un cargador de celular entrega 1 A o 2 A.', 'Por una terma eléctrica pasan unos 7 A.'],
      ver: ['amperímetro', 'densidad de corriente'] },
    { termino: 'amperímetro', formas: ['amperímetro', 'amperímetros'],
      def: 'Medidor de la corriente. Se intercala en el cable, para que toda la carga pase por él.',
      simple: 'El medidor que dice cuánta corriente pasa por un cable.',
      ejemplos: ['El amperímetro de un laboratorio de colegio.', 'Un multímetro puesto para medir amperes.', 'El medidor de corriente del tablero de un taller.'],
      ver: ['corriente eléctrica'] },
    { termino: 'densidad de corriente', simbolo: 'J', medida: 'A/m²', formas: ['densidad de corriente', 'densidades de corriente'],
      def: 'Corriente que pasa por cada unidad de área del corte de un cable: la corriente entre el área.',
      simple: 'Qué tan apretada pasa la corriente por un cable.',
      ejemplos: ['6 A por un cable de 2 mm²: 3 A por cada milímetro cuadrado.', 'En un cable delgado es mayor que en uno grueso con la misma corriente.', 'Si es muy grande, el cable se calienta.'],
      ver: ['corriente eléctrica', 'rapidez de deriva'] },
    { termino: 'rapidez de deriva', simbolo: 'v_d', medida: 'm/s', formas: ['rapidez de deriva', 'velocidad de deriva'],
      def: 'Rapidez media con que avanzan los electrones libres de un cable cuando pasa corriente.',
      simple: 'Lo que avanzan, en promedio, los electrones por el cable.',
      ejemplos: ['En un cable de casa es de fracciones de milímetro por segundo.', 'Crece si pasa más corriente por el mismo cable.', 'Es mayor en un cable delgado que en uno grueso con la misma corriente.'],
      ver: ['densidad de corriente'] },
    { termino: 'voltaje', simbolo: 'V', medida: 'V (voltio)', formas: ['voltaje', 'voltajes'],
      def: 'Diferencia de potencial entre dos puntos: la energía que recibe o deja cada coulomb al pasar de uno al otro.',
      simple: 'El empuje que una pila le da a la carga.',
      ejemplos: ['Una pila común: 1,5 V.', 'La batería de una moto: 12 V.', 'El tomacorriente de una casa peruana: 220 V.'],
      ver: ['ley de Ohm'] },
    { termino: 'resistencia eléctrica', simbolo: 'R', medida: 'Ω (ohmio)', formas: ['resistencia eléctrica', 'resistencias eléctricas', 'resistencia', 'resistencias'],
      def: 'Cuánto frena un conductor el paso de la corriente: el voltaje entre sus extremos dividido entre la corriente.',
      simple: 'Lo que un alambre frena a la corriente.',
      ejemplos: ['El alambre de una hornilla eléctrica: unas decenas de ohmios.', 'Un cable grueso de cobre: menos de un ohmio.', 'El filamento de un foco encendido: cientos de ohmios.'],
      ver: ['ley de Ohm', 'resistividad'] },
    { termino: 'ley de Ohm', formas: ['ley de Ohm'],
      def: 'En un conductor a temperatura fija, el voltaje es proporcional a la corriente: V = I · R.',
      simple: 'Al doble de voltaje, doble de corriente.',
      ejemplos: ['Un alambre de nicromo que no se calienta mucho.', 'Las resistencias de los circuitos de un radio.', 'Una recta en la gráfica del voltaje contra la corriente.'],
      ver: ['resistencia eléctrica'] },
    { termino: 'resistividad', simbolo: 'ρ', medida: 'Ω·m', formas: ['resistividad', 'resistividades'],
      def: 'Cuánto frena un material el paso de la corriente, sin importar la forma del alambre.',
      simple: 'Lo que frena el material del alambre, sea largo o corto.',
      ejemplos: ['El cobre tiene muy poca: por eso los cables son de cobre.', 'El nicromo tiene unas 65 veces la del cobre.', 'El vidrio tiene muchísima: es un aislante.'],
      ver: ['resistencia eléctrica'] },
    { termino: 'conexión en serie', formas: ['conexión en serie', 'en serie'],
      def: 'Conexión de elementos uno tras otro, en un solo camino: por todos pasa la misma corriente.',
      simple: 'Uno detrás de otro, en fila.',
      ejemplos: ['Las pilas de una linterna.', 'Las luces de un adorno antiguo: si se suelta una, se apagan todas.', 'Un interruptor y el foco que apaga.'],
      ver: ['conexión en paralelo', 'resistencia equivalente'] },
    { termino: 'conexión en paralelo', formas: ['conexión en paralelo', 'en paralelo'],
      def: 'Conexión de elementos entre los mismos dos puntos: todos tienen el mismo voltaje y cada uno su camino.',
      simple: 'Lado a lado, cada uno con su propio camino.',
      ejemplos: ['Los focos de una casa.', 'Los aparatos enchufados a una misma extensión.', 'Los dos faros de un auto.'],
      ver: ['conexión en serie', 'resistencia equivalente'] },
    { termino: 'resistencia equivalente', simbolo: 'R_eq', medida: 'Ω', formas: ['resistencia equivalente', 'resistencias equivalentes', 'equivalente'],
      def: 'La resistencia única que, puesta en lugar de un grupo, deja pasar la misma corriente con el mismo voltaje.',
      simple: 'Una sola resistencia que hace lo mismo que varias juntas.',
      ejemplos: ['3 Ω y 5 Ω en serie: 8 Ω.', 'Dos de 10 Ω en paralelo: 5 Ω.', 'Diez focos iguales en serie: diez veces la de uno.'],
      ver: ['conexión en serie', 'conexión en paralelo'] },
    { termino: 'borne', formas: ['borne', 'bornes'],
      def: 'Cada uno de los dos extremos de una pila o batería donde se conectan los cables.',
      simple: 'Cada una de las dos puntas de una pila.',
      ejemplos: ['El botón de arriba de una pila: su borne positivo.', 'Los dos postes de la batería de un auto.', 'Los dos contactos de una batería de 9 V.'],
      ver: ['voltaje'] },
    { termino: 'fuerza electromotriz', simbolo: 'ε', medida: 'V', formas: ['fuerza electromotriz', 'fem'],
      def: 'Voltaje que una pila tiene entre sus bornes cuando no entrega corriente. No es una fuerza.',
      simple: 'El voltaje que la pila trae escrito.',
      ejemplos: ['Una pila común: 1,5 V.', 'Una batería cuadrada: 9 V.', 'La batería de un auto: 12 V.'],
      ver: ['resistencia interna', 'voltaje'] },
    { termino: 'resistencia interna', simbolo: 'r', medida: 'Ω', formas: ['resistencia interna', 'resistencias internas'],
      def: 'Resistencia de la propia pila: cuando pasa corriente, se queda con una parte del voltaje.',
      simple: 'Lo que la propia pila frena a la corriente.',
      ejemplos: ['Una pila AA nueva: unos 0,2 Ω.', 'Una pila gastada: varios ohmios.', 'La batería de un auto: centésimas de ohmio.'],
      ver: ['fuerza electromotriz'] },
    { termino: 'cortocircuito', formas: ['cortocircuito', 'cortocircuitos'],
      def: 'Unión de dos puntos con un cable casi sin resistencia: la corriente crece mucho y los cables se calientan.',
      simple: 'Un camino sin freno para la corriente.',
      ejemplos: ['Dos cables pelados que se tocan.', 'Una llave que une los dos bornes de una batería.', 'Un enchufe mojado.'],
      ver: ['resistencia interna'] },
    { termino: 'nudo', formas: ['nudo', 'nudos'],
      def: 'Punto de un circuito donde se unen tres cables o más, y la corriente se reparte o se junta.',
      simple: 'Donde un cable se divide en dos, o dos se juntan en uno.',
      ejemplos: ['El punto donde se separan las ramas de un paralelo.', 'El empalme de una extensión con dos salidas.', 'La unión de los cables de dos focos de una casa.'],
      ver: ['malla', 'reglas de Kirchhoff'] },
    { termino: 'malla', formas: ['malla', 'mallas'],
      def: 'Camino cerrado de un circuito: sale de un punto y vuelve a él sin repetir cables.',
      simple: 'Una vuelta completa por el circuito.',
      ejemplos: ['El único camino de una linterna.', 'La batería con una sola de las ramas de un paralelo.', 'Cada ventana de un circuito dibujado.'],
      ver: ['nudo', 'reglas de Kirchhoff'] },
    { termino: 'reglas de Kirchhoff', formas: ['reglas de Kirchhoff', 'regla de nudos', 'regla de mallas', 'leyes de Kirchhoff'],
      def: 'En un nudo, la corriente que entra es la que sale; en una malla, las fem igualan a las caídas.',
      simple: 'Las dos cuentas que cierran en todo circuito.',
      ejemplos: ['En un nudo: 5 A que entran, 2 A y 3 A que salen.', 'En una malla: 12 V de la batería, 7 V y 5 V en las resistencias.', 'Gustav Kirchhoff las escribió en 1845.'],
      ver: ['nudo', 'malla'] },
    { termino: 'potencia eléctrica', simbolo: 'P', medida: 'W (watt)', formas: ['potencia eléctrica', 'potencia'],
      def: 'Energía eléctrica que un aparato convierte en cada segundo: el voltaje por la corriente.',
      simple: 'Cuánta energía gasta un aparato cada segundo.',
      ejemplos: ['Un foco led: unos 9 W.', 'Un hervidor eléctrico: unos 2000 W.', 'El cargador de un celular: unos 10 W.'],
      ver: ['efecto Joule', 'kilowatt hora'] },
    { termino: 'efecto Joule', formas: ['efecto Joule'],
      def: 'Calentamiento de un conductor por el que pasa corriente: la energía eléctrica se vuelve calor.',
      simple: 'Todo cable con corriente se calienta.',
      ejemplos: ['La resistencia de una hornilla eléctrica, al rojo.', 'El cargador del celular, tibio después de un rato.', 'El alambre de una tostadora.'],
      ver: ['potencia eléctrica'] },
    { termino: 'kilowatt hora', simbolo: 'kWh', formas: ['kilowatt hora', 'kilowatts hora', 'kilovatio hora', 'kWh'],
      def: 'Unidad de energía del recibo de luz: la que consume un aparato de 1000 W en una hora.',
      simple: 'La medida de energía que cobra el recibo de luz.',
      ejemplos: ['Un hervidor de 2000 W, media hora.', 'Un foco de 100 W, diez horas.', 'Un televisor de 50 W, veinte horas.'],
      ver: ['potencia eléctrica'] },
  ];
  const LETRAS = { 'Ω': 'ohmio, la unidad de resistencia', I: 'corriente', Q: 'carga que pasa (en Temperatura y calor era el calor)', t: 'tiempo', V: 'voltaje entre dos puntos', 'ε': 'fem de una pila',
    R: 'resistencia', r: 'resistencia interna de una pila', R_eq: 'resistencia equivalente', R_0: 'resistencia antes de calentar', R_1: 'primera resistencia', R_2: 'segunda resistencia', R_3: 'tercera resistencia',
    I_1: 'corriente de la primera rama', I_2: 'corriente de la segunda rama', I_3: 'corriente de la tercera rama', V_1: 'voltaje de la primera resistencia', V_2: 'voltaje de la segunda resistencia',
    'ε_1': 'fem de la primera pila', 'ε_2': 'fem de la segunda pila', 'ρ': 'resistividad del material', L: 'largo del alambre', A: 'área del corte del cable (A es también el símbolo del ampere)',
    d: 'diámetro del alambre', J: 'densidad de corriente (J es también el símbolo del joule)', n: 'electrones libres por metro cúbico', e: 'carga de un electrón', v_d: 'rapidez de deriva',
    N: 'número de electrones', 'α': 'coeficiente de temperatura', 'ΔT': 'cambio de temperatura', P: 'potencia', E: 'energía', m: 'masa', c: 'calor específico' };

  // Laboratorio (10 dic, etapa 16): una mesa más rica que los juegos. Focos de 6 Ω, en serie o en paralelo, con 1 a 4 pilas de
  // 1,5 V (sin resistencia interna). Junta las ideas 3 y 6: corriente de las pilas y potencia de cada foco. Los retos usan
  // las mismas cuentas que el dibujo (labCuentas).
  const labCuentas = val => { const V = 1.5 * val.p, Vf = val.c === 1 ? V / val.n : V, I = val.c === 1 ? V / (6 * val.n) : val.n * V / 6;
    return { V, Vf, I, If: Vf / 6, Pf: Vf * Vf / 6 }; };
  const labDibujo = val => { const q = labCuentas(val), foco = () => ({ tipo: 'foco', brillo: Math.min(1, q.Pf / 6) });
    const fuente = { n: val.p, rotulo: `${f(q.V)} V` };
    return val.c === 1
      ? FIG({ estilo: 'objeto', fuente, serie: Array.from({ length: val.n }, () => Object.assign(foco(), { rotulo: `${f(q.Vf)} V`, color: 'o' })), abajo: { tipo: 'A', lectura: `${f(q.I)} A` } })
      : FIG({ estilo: 'objeto', fuente: Object.assign(fuente, { corriente: `${f(q.I)} A` }), ramas: Array.from({ length: val.n }, () => Object.assign(foco(), { corriente: `${f(q.If)} A` })) }); };
  const labMismos = (g, val) => g.c === val.c && g.n === val.n && g.p === val.p;
  // Mesa 3D «El tablero de los focos» (Mesa 6, 17 dic 2026; docs/3d.md §3, §6 y §7; pieza fis-tablero-3d): un tablero
  // de circuitos sobre el banco del taller, con su portapilas, focos de 6 Ω, un amperímetro en el cable de vuelta y un
  // voltímetro en el foco 1. Seis montajes: un foco, dos en serie, dos en paralelo, uno con dos en paralelo, las luces de
  // Navidad (seis en serie) y una casa (tres en paralelo); se puede quemar el foco 1 o el 2. Todo número sale de
  // nucleo/circuitos3d.js, que resuelve el circuito con MotorCircuito (plantillas/circuitos-cc/motor.js). t corre solo:
  // las cargas avanzan, más rápido donde pasa más corriente.
  const tab = val => C3.resolver(val);
  const P_ = (val, n) => (tab(val).focos.find(x => x.n === n) || { P: 0 }).P;
  const INI_T = { caso: 'serie', p: 4, q: 0, t: 0 };
  const guardadoT = (val, gs) => gs.some(g => g.caso === val.caso && g.p === val.p && g.q === val.q);
  const mesaTablero = {
    id: 'tablero-focos', titulo: 'El tablero de los focos', pieza: 'fis-tablero-3d',
    consigna: 'Elige un montaje, cuántas pilas y si se quema un foco. Las cargas corren más rápido donde pasa más corriente.',
    controles: [
      { id: 'caso', etiqueta: 'Montaje', opciones: C3.CASOS, inicio: 'serie' },
      { id: 'p', etiqueta: 'Pilas de 1,5 V', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 4, unidad: '', decimales: 0 },
      { id: 'q', etiqueta: 'Foco quemado', opciones: C3.QUEMADOS, inicio: 0 },
      { id: 't', etiqueta: 't', min: 0, max: C3.T_VUELTA, paso: 0.5, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: C3.escena(val).datos }),
    lectura: val => {
      const r = tab(val);
      if (r.abierto) return [II, ' = 0 A: circuito abierto, ningún foco brilla'];
      // Tres datos, separados con «;» (un «·» entre ellos se leía como un producto, como en V = I · R).
      return [II, ` = ${f(r.I)} A; `, REQ, ` = ${f(r.Req)} Ω; `, sub(PP, '1'), ` = ${f(P_(val, 1))} W`];
    },
    invitaciones: [
      { texto: 'Guarda dos en serie y dos en paralelo, con las mismas pilas. ¿Cuáles brillan más?',
        logrado: (val, gs) => (val.caso === 'serie' || val.caso === 'paralelo') && val.q === 0 && guardadoT(val, gs)
          && gs.some(g => g.caso !== val.caso && (g.caso === 'serie' || g.caso === 'paralelo') && g.p === val.p && g.q === 0),
        bien: 'En paralelo, cada foco recibe toda la pila: da cuatro veces más que en serie.',
        testigo: [INI_T, Object.assign({}, INI_T, { caso: 'paralelo' })] },
      { texto: 'Quema un foco de las luces de Navidad y mira las cargas.',
        logrado: val => val.caso === 'navidad' && val.q > 0,
        bien: 'Es un solo camino: si se corta en un foco, la corriente se para en todos.',
        pista: 'Elige «Luces de Navidad» y después un foco quemado.',
        testigo: [Object.assign({}, INI_T, { caso: 'navidad', q: 2 })] },
      { texto: 'En la casa, quema un foco y logra que salgan 2 A de la pila.',
        logrado: val => val.caso === 'casa' && val.q > 0 && Math.abs(tab(val).I - 2) < 1e-9,
        bien: 'Los otros dos cuartos siguen igual: cada uno tiene su propio camino.',
        pista: 'Con todas las pilas, cada foco de la casa lleva 1 A.',
        testigo: [Object.assign({}, INI_T, { caso: 'casa', q: 1 })] },
      { texto: 'En «Uno y dos en paralelo», quema el foco 2. ¿Cómo cambia el 3?',
        logrado: val => val.caso === 'mixto' && val.q === 2,
        bien: 'Brilla más: queda en serie con el 1 y recibe la mitad de la pila.',
        pista: 'Antes de quemarlo, mira cuánto vale P₃ en el rótulo.',
        testigo: [Object.assign({}, INI_T, { caso: 'mixto', q: 2 })] },
      { texto: 'Logra que salgan 3 A de la pila: las cargas más rápidas.',
        logrado: val => Math.abs(tab(val).I - 3) < 1e-9,
        bien: 'Tres caminos de 6 Ω con 6 V: 1 A por cada uno.',
        pista: 'Más caminos en paralelo, más corriente.',
        testigo: [Object.assign({}, INI_T, { caso: 'casa' })] },
    ],
  };
  const LABORATORIO = [
    mesaTablero,
    {
      id: 'focos-libres', titulo: 'Focos en serie o en paralelo', pieza: 'fis-electrico',
      consigna: 'Focos iguales de 6 Ω y pilas de 1,5 V. Elige cómo conectarlos, cuántos focos y cuántas pilas.',
      controles: [
        { id: 'c', etiqueta: 'Conexión', inicio: 1, opciones: [{ valor: 1, texto: 'En serie' }, { valor: 2, texto: 'En paralelo' }] },
        { id: 'n', etiqueta: 'Focos', min: 1, max: 3, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'p', etiqueta: 'Pilas', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0 },
      ],
      dibujo: labDibujo,
      lectura: val => { const q = labCuentas(val); return [II, ` = ${f(q.I)} A desde las pilas; en cada foco, `, PP, ` = ${f(q.Pf)} W`]; },
      invitaciones: [
        { texto: 'Haz que las pilas entreguen 3 A.',
          logrado: val => Math.abs(labCuentas(val).I - 3) < 1e-9,
          bien: 'Tres caminos a la vez y todo el voltaje en cada uno.' },
        { texto: 'Con tres focos, consigue que cada uno reciba 1,5 V.',
          logrado: val => val.n === 3 && Math.abs(labCuentas(val).Vf - 1.5) < 1e-9,
          bien: '¿Hay otra manera? Prueba con la otra conexión.' },
        { texto: 'Guarda dos casos iguales salvo la conexión, con nueve veces la potencia por foco.',
          logrado: (val, guardados) => guardados.some(g => g.n === val.n && g.p === val.p && g.c !== val.c
            && (Math.abs(labCuentas(g).Pf - 9 * labCuentas(val).Pf) < 1e-9 || Math.abs(labCuentas(val).Pf - 9 * labCuentas(g).Pf) < 1e-9))
            && guardados.some(g => labMismos(g, val)),
          bien: 'En paralelo, cada foco recibe todo el voltaje; en serie, un tercio.' },
      ],
    },
  ];

  return {
    unidad: 'fisica.corriente-y-circuitos',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/fis-electrico.js', '/plantillas/circuitos-cc/motor.js', '/nucleo/circuitos3d.js', '/nucleo/kit/piezas/fis-tablero-3d.js',
      '/app/sala/holo-tiro.js', '/app/sala/holo-lab.js', '/app/sala/holo-circuito.js', '/contenido/escenas/fisica/corriente-y-circuitos.js'],
    glosario: GLOSARIO,
    historia: {
      texto: 'En 1800, Alessandro Volta apiló discos de cobre y de zinc separados por cartón mojado en agua con sal: la primera pila. Por primera vez había una corriente que duraba, y no solo una chispa. Con ella, Georg Ohm midió en 1827 cómo cambia la corriente con el largo del alambre, y Gustav Kirchhoff, a los 21 años, escribió en 1845 las reglas de los circuitos.',
      pregunta: '¿Qué tiene una pila que no tiene una chispa?',
      fuente: { titulo: 'Museo Galileo — La pila de Volta', url: 'https://catalogo.museogalileo.it/approfondimento/Pila.html' },
    },
    ideas: IDEAS,
    laboratorio: LABORATORIO,
    laboratorioIdeas: { 'tablero-focos': ['serie-paralelo', 'potencia-joule'], 'focos-libres': ['serie-paralelo', 'potencia-joule'] },
  };
});
