/*
 * Teoría de «Corriente eléctrica y circuitos» (fisica.corriente-y-circuitos). Molde: docs/teoria.md y la unidad de
 * referencia contenido/teoria/fisica/movimiento-rectilineo.js.
 * Fuente del contenido: docs/teoria/matriz/fisica.json (unidad 15) y docs/teoria/fuentes/historia-ecuaciones.pdf.
 * Colores (regla 4): voltaje V y fem ε naranja (c-o), resistencia R turquesa (c-i), corriente I rojo (c-h) y
 * potencia P verde (c-d). La carga, el tiempo y la resistividad van en tinta.
 * Estado: completa (14 nov 2026): seis ideas que cubren los ocho temas del catálogo.
 * Códigos de error: C1, C2, C4, C5, C8, C11 y C14 de docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md.
 * Nuevos (hipótesis, sin dato propio): CI-LUZ (los electrones van casi a la velocidad de la luz), CI-RAPIDO
 * (confunde la rapidez de los electrones con la de la señal), CI-RHO (R crece con el área), CI-REQ (suma resistencias
 * en paralelo), CI-INV (reparte la corriente en proporción a R), CI-UNID (mm² sin pasar a m²).
 * Mesa (1 dic, delegado): las cuentas mal hechas que llevaban C1, C2, C7 o C14 pasan a PR3 y PR4
 * (docs/investigacion/fisica-calculo-transversal-ideas-erroneas.md) o a hipótesis nuevas: CI-CARGA-TOTAL (da Q como I),
 * CI-SIN-I (deja fuera la corriente), CI-SIN-INTERNA (ignora r con corriente), CI-SUMA-PERDIDA (suma I·r a la fem),
 * CI-OTRA-MAGNITUD (da I o V donde se pide P) y CI-OTRA-RESISTENCIA (da la potencia de la otra resistencia).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: seis relaciones de un circuito de una pila, cada una jugada antes de preguntarla.
 *   Persona y condiciones: postulante de 5.º, celular de gama baja a 360 px, a veces sin conexión.
 *   Resultado observable: halla corrientes y voltajes en serie y en paralelo, y predice qué foco brilla más.
 *   Orden de atención: 1.º el circuito con sus aparatos · 2.º la lectura en vivo · acción: el botón fijo · fondo: Tilo.
 *   Estados: juego sin tocar · predicción pendiente · coincide / no coincide · paso de mira · caso nuevo · «No sé».
 *   Duda que resuelve: ¿la corriente se gasta en el foco, o lo que se gasta es energía?
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const V = { v: 'c-o', t: 'V' }, EPS = { v: 'c-o', t: 'ε' }, R = { v: 'c-i', t: 'R' }, I = { v: 'c-h', t: 'I' }, P = { v: 'c-d', t: 'P' };
  function azar(s) {
    let a = (s * 2654435761 + 12345) >>> 0;
    const x = () => { a = (a + 0x6D2B79F5) >>> 0; let z = a; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    x.ent = (lo, hi) => lo + Math.floor(x() * (hi - lo + 1));
    x.de = xs => xs[Math.floor(x() * xs.length)];
    return x;
  }
  function opciones(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const o of distractores) {
      const txt = fmt(o.valor);
      if (vistos.has(txt) || !Number.isFinite(o.valor)) continue;
      vistos.add(txt);
      ops.push({ id: o.id, texto: txt, error: o.error, siFuera: o.siFuera });
    }
    return ops.slice(0, 4);
  }
  const A = (lectura, desde) => ({ tipo: 'A', lectura, desde });
  const resist = (rot, extra = {}) => Object.assign({ tipo: 'R', rotulo: rot, color: 'i' }, extra);
  const foco = (rot, brillo, extra = {}) => Object.assign({ tipo: 'foco', rotulo: rot, brillo, color: 'd' }, extra);
  const pila = (eps, extra = {}) => Object.assign({ rotulo: `${f(eps)} V`, color: 'o' }, extra);
  const diez = e => ({ sup: ['10', e] });
  // Reóstato (dato opcional de fis-circuito): alambre de RMAX ohmios con cursor; en el circuito queda k = R/RMAX.
  const reostato = (rot, rr, rmax, extra = {}) => resist(rot, Object.assign({ reostato: rr / rmax }, extra));
  // Gesto directo: la manija es el cursor del reóstato; geometria(datos) de la pieza da dónde cae y qué fracción marca.
  const CIR = () => Kit.piezas['fis-circuito'];
  const cursor = (datos, lugar, k, rmax) => {
    const el = CIR().geometria(datos)[lugar][k];
    return { donde: rr => el.cursor(rr / rmax), mover: pt => el.k(pt) * rmax };
  };

  // ---------- Idea 1: la corriente no se gasta ----------
  // Cambia: el voltaje de la pila y la resistencia del foco · Permanece: dos amperímetros, antes y después del foco ·
  // Progresa: la lectura de los dos, siempre igual · Se reserva: lo lento que avanzan los electrones ·
  // Debe verse: el foco gasta energía, no corriente.
  const N_CU = 8.5e28, QE = 1.6e-19;
  const vDeriva = (i, amm2) => i / (N_CU * QE * amm2 * 1e-6) * 1000;   // mm/s
  // Animación (15 nov): puntos de carga que avanzan por los cables (dato `flujo` de fis-circuito). Recorren 12 px por
  // segundo por cada ampere: con el doble de corriente pasan el doble de rápido. Es una escala, no la rapidez real de
  // los electrones (esa es de milímetros por segundo; la idea 1 lo pregunta). El reloj da vueltas de 20 s.
  const VQ = 12;
  const TQ = { id: 't', etiqueta: 't', color: 'c-d', min: 0, max: 20, paso: 0.5, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1 } };
  const conFlujo = (fig, tt, it, ramas) => Object.assign({}, fig, { datos: Object.assign({}, fig.datos, { flujo: { fase: it * tt * VQ, ramas: (ramas || []).map(i => i * tt * VQ), color: 'h' } }) });
  const conAmperimetros = (eps, r, o = {}) => {
    const i = eps / r;
    return { datos: { fuente: pila(eps), serie: [A(o.leer === false ? '' : `${f(i, 2)} A`, o.desde), foco(`R = ${f(r)} Ω`, Math.min(1, eps * i / 72), { corriente: o.corriente }), A(o.leer === false ? '' : `${f(i, 2)} A`, o.desde)] }, estado: {} };
  };
  const corriente = {
    id: 'no-se-gasta',
    titulo: 'La corriente no se gasta',
    temas: ['Intensidad y densidad de corriente', 'Modelo de Drude'],
    pieza: 'fis-circuito',
    // Lee (fase 2): contexto y vocabulario. No dice qué tan rápido avanzan los electrones («Predice» lo pregunta).
    lee: {
      tarjetas: [
        { titulo: 'La luz de la casa', texto: 'La electricidad llega a las casas de Juliaca por cables de cobre. Dentro del cobre hay electrones libres: no están amarrados a ningún átomo y pueden moverse por todo el metal.' },
        { titulo: 'Contar la carga', texto: ['La corriente eléctrica cuenta cuánta carga cruza un corte del cable en cada segundo. Se mide en amperes: 1 A es 1 coulomb por segundo.'],
          ecuacion: [I, ' = ', { frac: ['Δq', 'Δt'] }] },
        { titulo: 'Qué mirar', texto: 'Hay un amperímetro antes del foco y otro después. Cambia la pila y el foco, y compara lo que marcan los dos.' },
      ],
    },
    juega: {
      consigna: 'Un foco entre dos amperímetros. Los puntos marcan la carga que pasa, no su rapidez real. Cambia la pila y el foco: compara los amperímetros.',
      voz: 'Si el foco se comiera corriente, el segundo marcaría menos.',
      controles: [
        { id: 'e', etiqueta: 'ε', color: 'c-o', min: 3, max: 12, paso: 3, inicio: 6, unidad: 'V', decimales: 0 },
        { id: 'r', etiqueta: 'R', color: 'c-i', min: 2, max: 6, paso: 1, inicio: 3, unidad: 'Ω', decimales: 0 },
        TQ,
      ],
      dibujo: val => conFlujo(conAmperimetros(val.e, val.r), val.t, val.e / val.r),
      lectura: val => [I, ` = ${f(val.e / val.r, 2)}\u00a0A antes y después · en ${f(val.t, 1)}\u00a0s pasaron ${f(val.e / val.r * val.t, 1)}\u00a0C`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Por un cable de cobre de 1 mm² de sección pasan 2 A. ¿Más o menos a qué rapidez avanzan sus electrones libres?',
      opciones: [
        { id: 'c', texto: `Unos ${f(vDeriva(2, 1), 2)} mm/s, más lento que una hormiga`, correcta: true },
        { id: 'luz', texto: 'Casi a la rapidez de la luz', error: 'CI-LUZ', siFuera: 'La señal que enciende el foco sí viaja casi así. Cada electrón avanza mucho más lento.' },
        { id: 'auto', texto: 'Unos 2 m/s, como una persona caminando', error: 'CI-RAPIDO', siFuera: 'Sería cierto con muy pocos electrones libres. El cobre tiene muchísimos y basta que avancen despacio.' },
      ],
      dibujo: conAmperimetros(6, 3),
      revelar: conAmperimetros(6, 3, { corriente: { texto: `${f(vDeriva(2, 1), 2)} mm/s`, color: 'h' } }),
      coincide: 'Coincide: hay tantísimos electrones libres que, avanzando lento, igual pasan 2 C cada segundo.',
    },
    mira: {
      datos: conAmperimetros(6, 3, { desde: 1, corriente: { texto: '2 A', color: 'h' } }).datos,
      pasos: [
        { estado: { corte: 0 }, texto: 'Corriente es carga que cruza un corte del cable cada segundo.', ecuacion: [I, ' = ', { frac: ['Δq', 'Δt'] }, ' = 2 C/s = 2 A'] },
        { estado: { corte: 1 }, texto: 'Los dos amperímetros marcan 2 A: la carga no se queda en el foco.', ecuacion: [{ sub: [I, 'antes'] }, ' = ', { sub: [I, 'después'] }] },
        { estado: { corte: 1 }, texto: 'Densidad de corriente: la corriente repartida en el área del cable.', ecuacion: ['J = ', { frac: [I, 'A'] }, ' = 2 A/mm²'] },
        { estado: { corte: 1 }, texto: 'Modelo de Drude: electrones que chocan y avanzan lento en promedio.', ecuacion: [{ sub: ['v', 'd'] }, ' = ', { frac: [I, 'n e A'] }, ` = ${f(vDeriva(2, 1), 2)} mm/s`] },
      ],
    },
    regla: {
      texto: 'En un circuito de una sola malla, la misma corriente pasa por todos los puntos. El foco transforma energía; la carga sigue de largo.',
      ecuacion: [I, ' = ', { frac: ['Δq', 'Δt'] }, '   ·   ', 'J = ', { frac: [I, 'A'] }, '   ·   ', I, ' = ', { llave: ['n e'], nota: 'carga por m³' }, ' A ', { llave: [{ sub: ['v', 'd'] }], nota: 'rapidez media' }],
      condicion: 'corriente estable, sin ramas ni carga que se acumule. La corriente convencional va al revés que los electrones.',
    },
    // Así se resuelve (fase 2): los tres casos de «Ahora tú» con otras semillas, con las mismas cuentas (q/t, serie y vDeriva).
    resuelve: {
      generar(sm) {
        const x = azar(sm + 900), tipo = sm % 3, vd_ = { sub: ['v', 'd'] };
        if (tipo === 0) {
          const qq = x.de([12, 30, 60, 90, 120]), t = x.de([4, 5, 6, 10, 20]), i = qq / t;
          return {
            enunciado: `Por un cable pasan ${f(qq)} C de carga en ${f(t)} s. ¿Cuál es la intensidad de corriente?`,
            pasos: [
              { tipo: 'pide', texto: ['Piden la intensidad de corriente ', I, ': cuánta carga cruza el cable en cada segundo.'] },
              { tipo: 'datos', texto: `Pasan ${f(qq)} C en ${f(t)} s.`, ecuacion: [`Δq = ${f(qq)} C   ·   Δt = ${f(t)} s`] },
              { tipo: 'regla', texto: 'La corriente es la carga que pasa dividida entre el tiempo que tarda en pasar.', ecuacion: [I, ' = ', { frac: ['Δq', 'Δt'] }] },
              { tipo: 'cuentas', texto: 'Divido la carga entre el tiempo.', ecuacion: [I, ` = ${f(qq)} / ${f(t)} = ${f(i, 2)} A`] },
              { tipo: 'sentido', texto: `Coulombs entre segundos dan amperes. De vuelta: ${f(i, 2)} A durante ${f(t)} s son ${f(i * t)} C.` },
            ],
            respuesta: [I, ` = ${f(i, 2)} A`],
          };
        }
        if (tipo === 1) {
          const e = x.de([6, 9, 12]), r1 = x.de([2, 3]), r2 = x.de([1, 3, 6]), rt = r1 + r2, i = e / rt;
          const fig = lee => ({ datos: { fuente: pila(e), serie: [resist(`${f(r1)} Ω`), resist(`${f(r2)} Ω`), A(lee)] }, estado: {} });
          return {
            enunciado: `Una pila de ${f(e)} V alimenta dos resistencias en serie, de ${f(r1)} Ω y ${f(r2)} Ω. Un amperímetro va después de las dos. ¿Qué marca?`,
            dibujo: fig('?'),
            pasos: [
              { tipo: 'pide', texto: 'Piden lo que marca el amperímetro: la corriente que sale de las dos resistencias.' },
              { tipo: 'datos', texto: `Pila de ${f(e)} V. Resistencias de ${f(r1)} Ω y ${f(r2)} Ω, una detrás de otra, en un solo camino.` },
              { tipo: 'regla', texto: 'En un solo camino ninguna resistencia se queda con carga: la misma corriente las cruza a todas. La hallo con la resistencia total.',
                ecuacion: [I, ' = ', { frac: [EPS, [{ sub: [R, '1'] }, ' + ', { sub: [R, '2'] }]] }] },
              { tipo: 'cuentas', texto: 'Sumo las dos resistencias y divido el voltaje de la pila entre esa suma.', dibujo: fig(`${f(i, 2)} A`),
                ecuacion: [R, ` total = ${f(r1)} + ${f(r2)} = ${f(rt)} Ω   →   `, I, ` = ${f(e)} / ${f(rt)} = ${f(i, 2)} A`] },
              { tipo: 'sentido', texto: `De vuelta: ${f(i, 2)} A por ${f(rt)} Ω dan ${f(i * rt)} V, justo el voltaje de la pila.` },
            ],
            respuesta: [I, ` = ${f(i, 2)} A, igual antes y después`],
          };
        }
        const i = x.de([1, 2, 4, 5]), amm = x.de([1, 2, 4]), vd = vDeriva(i, amm);
        return {
          enunciado: [`Un cable de cobre de ${f(amm)} mm² lleva ${f(i)} A. Con n = 8,5 × `, diez('28'), ' electrones/m³ y e = 1,6 × ', diez('−19'), ' C, ¿qué rapidez media tienen los electrones?'],
          pasos: [
            { tipo: 'pide', texto: 'Piden la rapidez media de los electrones libres dentro del cable: la del modelo de Drude.' },
            { tipo: 'datos', texto: [I, ` = ${f(i)} A. El área es ${f(amm)} mm², que en metros cuadrados es ${f(amm)} × `, diez('−6'), ' m².'] },
            { tipo: 'regla', texto: 'La corriente sale de cuántos electrones libres hay por metro cúbico, su carga, el área del cable y su rapidez media.',
              ecuacion: [I, ' = n e A ', vd_] },
            { tipo: 'cuentas', texto: 'Despejo la rapidez, con el área en m². Sale en m/s y la paso a mm/s.',
              ecuacion: [vd_, ` = ${f(i)} / (8,5×`, diez('28'), ' · 1,6×', diez('−19'), ` · ${f(amm)}×`, diez('−6'), `) = ${f(vd, 3)} mm/s`] },
            { tipo: 'sentido', texto: 'Menos de un milímetro por segundo. La luz prende al instante porque la señal corre casi a la rapidez de la luz; cada electrón, no.' },
          ],
          respuesta: [vd_, ` = ${f(vd, 3)} mm/s`],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const x = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const qq = x.de([12, 30, 60, 90, 120]), t = x.de([4, 5, 6, 10, 20]);
          return {
            pregunta: `Por un cable pasan ${f(qq)} C de carga en ${f(t)} s. ¿Cuál es la intensidad de corriente?`,
            opciones: opciones(qq / t, [
              { id: 'por', valor: qq * t, error: 'PR4', siFuera: 'Esa cuenta multiplica; la corriente es carga por segundo.' }, // Mesa (1 dic, delegado): recodificado C2 → PR4 (cuenta mal hecha; no es «la corriente se gasta»).
              { id: 'inv', valor: t / qq, error: 'PR4', siFuera: 'Esa cuenta invierte el cociente.' }, // Mesa (1 dic, delegado): recodificado C2 → PR4 (cuenta mal hecha; no es «la corriente se gasta»).
              { id: 'q', valor: qq, error: 'CI-CARGA-TOTAL', siFuera: 'Esa es la carga total, no la que pasa cada segundo.' }, // Mesa (1 dic, delegado): recodificado C2 → CI-CARGA-TOTAL (hipótesis, cuenta mal hecha).
            ], n => `${f(n, 2)} A`),
            solucion: { texto: 'Carga entre tiempo.', ecuacion: [I, ` = ${f(qq)} / ${f(t)} = ${f(qq / t, 2)} A`] },
          };
        }
        if (tipo === 1) {
          const e = x.de([6, 9, 12]), r1 = x.de([2, 3]), r2 = x.de([1, 3, 6]), i = e / (r1 + r2);
          return {
            pregunta: ['Una pila de ', `${f(e)} V alimenta dos resistencias en serie, de ${f(r1)} Ω y ${f(r2)} Ω. Un amperímetro va después de las dos. ¿Qué marca?`],
            dibujo: { datos: { fuente: pila(e), serie: [resist(`${f(r1)} Ω`), resist(`${f(r2)} Ω`), A('?')] }, estado: {} },
            opciones: opciones(i, [
              { id: 'gasta', valor: e / r1 - e / (r1 + r2) > 0 ? i / 2 : i / 3, error: 'C2', siFuera: 'Esa cuenta supone que cada resistencia se queda con parte de la corriente.' },
              { id: 'primera', valor: e / r1, error: 'C4', siFuera: 'Esa es la corriente si solo existiera la primera resistencia.' },
              { id: 'segunda', valor: e / r2, error: 'C4', siFuera: 'Esa es la corriente si solo existiera la segunda.' },
            ], n => `${f(n, 2)} A`),
            solucion: { texto: 'En serie, la misma corriente pasa por todo: se usa la resistencia total.', ecuacion: [I, ` = ${f(e)} / (${f(r1)} + ${f(r2)}) = ${f(i, 2)} A`] },
          };
        }
        const i = x.de([1, 2, 4, 5]), amm = x.de([1, 2, 4]), vd = vDeriva(i, amm);
        return {
          pregunta: [`Un cable de cobre de ${f(amm)} mm² lleva ${f(i)} A. Con n = 8,5 × `, diez('28'), ' electrones/m³ y e = 1,6 × ', diez('−19'), ' C, ¿qué rapidez media tienen los electrones?'],
          opciones: opciones(vd, [
            { id: 'unid', valor: vd / 1e6, error: 'CI-UNID', siFuera: 'Esa cuenta deja el área en mm². Hay que pasarla a m².' },
            { id: 'sin-i', valor: vd / i, error: 'CI-SIN-I', siFuera: 'Esa sería con 1 A; aquí la corriente es otra.' }, // Mesa (1 dic, delegado): recodificado C2 → CI-SIN-I (hipótesis, cuenta mal hecha).
            { id: 'luz', valor: vd * 1000, error: 'CI-RAPIDO', siFuera: 'Esa cuenta da metros en lugar de milímetros por segundo.' },
          ], n => `${f(n, 3)} mm/s`),
          solucion: { texto: 'Se despeja v de I = n e A v, con el área en m².', ecuacion: [{ sub: ['v', 'd'] }, ` = ${f(i)} / (8,5×`, diez('28'), ' · 1,6×', diez('−19'), ` · ${f(amm)}×`, diez('−6'), `) = ${f(vd, 3)} mm/s`] },
        };
      },
    },
  };

  // ---------- Idea 2: Ohm y la resistividad ----------
  // Cambia: el material, el largo y el grosor del alambre · Permanece: la recta V–I pasa por el origen ·
  // Progresa: la pendiente, que es R · Se reserva: cambiar largo y área a la vez ·
  // Debe verse: R crece con el largo y baja con el área; para un óhmico, V/I no cambia.
  const RHO = { nicromo: 1.1e-6, constantan: 4.9e-7 };   // Ω·m
  const resistencia = (mat, L, amm) => RHO[mat] * L / (amm * 1e-6);
  const EJE_VI = () => ({
    x: { min: 0, max: 4, paso: 1, nombre: 'I', unidad: 'A', decimales: 0, color: 'h' },
    y: { min: 0, max: 20, paso: 5, nombre: 'V', unidad: 'V', decimales: 0, color: 'o' },
  });
  const rectaVI = (rr, rotulo, extra = {}) => {
    const imax = Math.min(4, 20 / rr);
    return Object.assign({ puntos: [[0, 0], [imax, rr * imax]], color: 'i', rotulo }, extra);
  };
  const ohm = {
    id: 'ohm-resistividad',
    titulo: 'La pendiente es la resistencia',
    temas: ['Resistencia, resistividad y ley de Ohm'],
    pieza: 'ejes',
    // Lee (fase 2): contexto y vocabulario. No dice cómo cambia R con el largo ni con el área («Predice» lo pregunta).
    lee: {
      tarjetas: [
        { titulo: 'Alambres que calientan', texto: 'La terma, la plancha y la ducha eléctrica llevan por dentro un alambre de nicromo que se calienta con la corriente. El cobre de las instalaciones de la casa, en cambio, casi no se calienta.' },
        { titulo: 'Ohmios', texto: 'La resistencia eléctrica dice cuántos voltios pide un objeto por cada ampere que lo cruza. Se mide en ohmios, Ω, por Georg Ohm.',
          ecuacion: [R, ' = ', { frac: [V, I] }] },
        { titulo: 'La sección', texto: 'La sección es el área del corte de un alambre, como la cara de una rodaja. En las ferreterías del Perú, los cables se piden por su sección: 1,5 mm², 2,5 mm² o 4 mm².' },
        { titulo: 'Qué mirar', texto: 'Aquí no se ve el alambre: se ve su gráfica. El punto sube y baja por la recta V contra I. Cambia el material y el largo, y mira qué tan empinada queda.' },
      ],
    },
    juega: {
      consigna: 'La recta V contra I de un alambre metálico: el punto sube y baja solo, como si la fuente cambiara. Cambia material y largo.',
      voz: 'Más empinada quiere decir más voltaje para la misma corriente.',
      controles: [
        { id: 'm', etiqueta: 'Material', opciones: [{ valor: 'nicromo', texto: 'Nicromo' }, { valor: 'constantan', texto: 'Constantán' }] },
        { id: 'L', etiqueta: 'Largo', min: 1, max: 4, paso: 1, inicio: 2, unidad: 'm', decimales: 0 },
        { id: 'i', etiqueta: 'corriente', color: 'c-h', min: 0, max: 1, paso: 0.25, inicio: 0.25, unidad: '× máx', decimales: 2, auto: { velocidad: 0.3, modo: 'rebota' } },
      ],
      // El punto: la fuente sube y la corriente crece hasta donde cabe en la gráfica; V = R·I (regla 1).
      dibujo: val => { const rr = resistencia(val.m, val.L, 1), ii = val.i * Math.min(4, 20 / rr); return { datos: Object.assign(EJE_VI(), { curvas: [rectaVI(rr, `R = ${f(rr, 2)} Ω`)], puntos: [{ x: ii, y: rr * ii, color: 'o', guias: true }] }), estado: {} }; },
      lectura: val => { const rr = resistencia(val.m, val.L, 1), ii = val.i * Math.min(4, 20 / rr); return [V, ` = ${f(rr * ii, 1)}\u00a0V, `, I, ` = ${f(ii, 2)}\u00a0A → `, R, ` = ${f(rr, 2)}\u00a0Ω`]; },
      minimo: 3,
      // Arrastra la punta de la recta hacia arriba o abajo: más largo, más empinada (la pendiente es R).
      arrastres: [{ id: 'pendiente', etiqueta: 'punta de la recta V–I (largo del alambre)', color: 'c-i',
        donde: val => { const g = Kit.piezas.ejes.geometria(EJE_VI()), rr = resistencia(val.m, val.L, 1); return { x: g.X(4), y: g.Y(4 * rr) }; },
        mover: (pt, val) => ({ L: Kit.piezas.ejes.geometria(EJE_VI()).Yi(pt.y) / 4 / resistencia(val.m, 1, 1) }) }],
    },
    predice: {
      pregunta: 'Un alambre de nicromo de 2 m y 1 mm² se cambia por otro de nicromo de 4 m y 2 mm². ¿Qué pasa con su resistencia?',
      opciones: [
        { id: 'c', texto: 'No cambia', correcta: true },
        { id: 'doble', texto: 'Se duplica: es más largo', error: 'CI-RHO', siFuera: 'Por el largo sí se duplicaría. Pero el área también se duplica, y eso la divide entre 2.' },
        { id: 'cuatro', texto: 'Se cuadruplica', error: 'CI-RHO', siFuera: 'Sería cierto si el área ayudara a frenar la corriente. Más área deja pasar más.' },
        { id: 'mitad', texto: 'Se reduce a la mitad', error: 'CI-RHO', siFuera: 'Sería cierto si solo cambiara el área. El largo también cambió.' },
      ],
      dibujo: { datos: Object.assign(EJE_VI(), { curvas: [rectaVI(resistencia('nicromo', 2, 1), '2 m; 1 mm²')] }), estado: {} },
      revelar: { datos: Object.assign(EJE_VI(), { curvas: [rectaVI(resistencia('nicromo', 2, 1), '2 m; 1 mm²'), rectaVI(resistencia('nicromo', 4, 2), '4 m; 2 mm²', { discontinua: true, en: [1.5, 6] })] }), estado: {} },
      coincide: `Coincide: el doble de largo y el doble de área dan la misma R = ${f(resistencia('nicromo', 2, 1), 2)} Ω.`,
    },
    mira: {
      datos: Object.assign(EJE_VI(), {
        curvas: [rectaVI(resistencia('nicromo', 2, 1), '', { desde: 1 })],
        puntos: [{ x: 3, y: 3 * resistencia('nicromo', 2, 1), color: 'o', rotulo: `${f(3 * resistencia('nicromo', 2, 1), 1)} V`, guias: true, desde: 2 }],
      }),
      pasos: [
        { estado: { corte: 0 }, texto: 'La resistencia depende del material (su resistividad ρ), del largo y del área.', ecuacion: [R, ' = ρ ', { frac: ['L', 'A'] }] },
        { estado: { corte: 1 }, texto: 'Nicromo, 2 m y 1 mm²: el área se pasa a m².', ecuacion: [R, ' = 1,1×', diez('−6'), ' · ', { frac: ['2', ['1×', diez('−6')]] }, ` = ${f(resistencia('nicromo', 2, 1), 2)} Ω`] },
        { estado: { corte: 2 }, texto: 'En este alambre, V es proporcional a I: la recta pasa por el origen.', ecuacion: [V, ' = ', I, R, ` = 3 · ${f(resistencia('nicromo', 2, 1), 1)} = ${f(3 * resistencia('nicromo', 2, 1), 1)} V`] },
        { estado: { corte: 2 }, texto: 'Doble de largo multiplica por 2; doble de área divide entre 2.', ecuacion: [{ frac: ['2L', '2A'] }, ' = ', { frac: ['L', 'A'] }] },
      ],
    },
    regla: {
      texto: 'La resistencia eléctrica crece con el largo y baja con el área. Ley de Ohm: en un conductor óhmico, el voltaje es proporcional a la corriente: R es la pendiente.',
      ecuacion: [R, ' = ', { llave: ['ρ'], nota: 'el material' }, ' ', { frac: ['L', 'A'] }, '   ·   ', V, ' = ', I, R],
      condicion: 'conductor óhmico a temperatura fija. Un foco caliente no es óhmico: su R sube al calentarse.',
    },
    // Así se resuelve (fase 2): los dos casos de «Ahora tú» (factores de largo y área, o ρL/A) con otras semillas.
    resuelve: {
      generar(sm) {
        const x = azar(sm + 900);
        if (sm % 2) {
          const kL = x.de([2, 3, 1 / 2]), kA = x.de([2, 3, 1 / 2]), r0 = x.de([4, 6, 12]), r1 = r0 * kL / kA;
          const dL = kL >= 1 ? `${f(kL)} veces más largo` : 'la mitad de largo', dA = kA >= 1 ? `${f(kA)} veces el área` : 'la mitad del área';
          const uno = rectaVI(r0, `${f(r0)} Ω`);
          // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F35): la comprobación usa los factores del caso; con L/2 y A×2, los dos bajan R a la mitad y ninguno «pesa más».
          const fac = kL / kA;
          const sentido = r1 === r0 ? `No cambió: el largo multiplica por ${f(kL, 2)} y el área divide entre lo mismo.`
            : `${r1 > r0 ? 'Creció' : 'Bajó'}: el largo multiplica por ${f(kL, 2)} y el área divide entre ${f(kA, 2)}, así que R queda multiplicada por ${f(fac, 2)}.`;
          return {
            enunciado: `Un alambre tiene ${f(r0)} Ω. Otro del mismo material es ${dL} y tiene ${dA}. ¿Qué resistencia tiene?`,
            dibujo: { datos: Object.assign(EJE_VI(), { curvas: [uno] }), estado: {} },
            pasos: [
              { tipo: 'pide', texto: 'Piden la resistencia del segundo alambre, comparada con la del primero.' },
              { tipo: 'datos', texto: `El primero tiene ${f(r0)} Ω. El segundo es del mismo material: su largo se multiplica por ${f(kL, 2)} y su área, por ${f(kA, 2)}.` },
              { tipo: 'regla', texto: 'Más largo es más camino que frena la corriente; más área es más espacio para pasar. El largo multiplica y el área divide.',
                ecuacion: [R, ' = ρ ', { frac: ['L', 'A'] }] },
              { tipo: 'cuentas', texto: 'Multiplico por el factor del largo y divido entre el del área. ρ no cambia.',
                dibujo: { datos: Object.assign(EJE_VI(), { curvas: [uno, rectaVI(r1, r1 === r0 ? '' : `${f(r1, 2)} Ω`, { discontinua: true })] }), estado: {} },
                ecuacion: [{ sub: [R, '2'] }, ` = ${f(r0)} · ${f(kL, 2)} / ${f(kA, 2)} = ${f(r1, 2)} Ω`] },
              { tipo: 'sentido', texto: `${sentido} En la gráfica, la recta nueva es la punteada.` },
            ],
            respuesta: [R, ` = ${f(r1, 2)} Ω`],
          };
        }
        const L = x.de([1, 2, 3, 5]), amm = x.de([0.5, 1, 2]), m = x.de(['nicromo', 'constantan']), rr = resistencia(m, L, amm);
        const rho = m === 'nicromo' ? ['1,1 × ', diez('−6')] : ['4,9 × ', diez('−7')];
        return {
          enunciado: ['¿Qué resistencia tiene un alambre de ', m === 'nicromo' ? 'nicromo' : 'constantán', ' (ρ = ', ...rho, ` Ω·m) de ${f(L)} m de largo y ${f(amm, 1)} mm² de sección?`],
          dibujo: { datos: EJE_VI(), estado: {} },
          pasos: [
            { tipo: 'pide', texto: 'Piden la resistencia eléctrica del alambre a partir de su material, su largo y su sección.' },
            { tipo: 'datos', texto: ['ρ = ', ...rho, ` Ω·m, L = ${f(L)} m y A = ${f(amm, 1)} mm², que son ${f(amm, 1)} × `, diez('−6'), ' m².'] },
            { tipo: 'regla', texto: 'La resistividad del material se multiplica por el largo y se divide entre el área del corte.', ecuacion: [R, ' = ρ ', { frac: ['L', 'A'] }] },
            { tipo: 'cuentas', texto: 'Reemplazo con el área ya en metros cuadrados.',
              dibujo: { datos: Object.assign(EJE_VI(), { curvas: [rectaVI(rr, `R = ${f(rr, 2)} Ω`)] }), estado: {} },
              ecuacion: [R, ' = ', ...rho, ` · ${f(L)} / (${f(amm, 1)} × `, diez('−6'), `) = ${f(rr, 2)} Ω`] },
            { tipo: 'sentido', texto: `Las unidades: Ω·m por m entre m² da Ω. Con 1 A, este alambre pediría ${f(rr, 2)} V: es la pendiente de la recta.` },
          ],
          respuesta: [R, ` = ${f(rr, 2)} Ω`],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const x = azar(s);
        if (s % 2) {
          const kL = x.de([2, 3, 1 / 2]), kA = x.de([2, 3, 1 / 2]), r0 = x.de([4, 6, 12]);
          if (kL === kA) return { pregunta: `Un alambre tiene ${f(r0)} Ω. Otro, del mismo material, es ${kL > 1 ? f(kL) + ' veces más largo' : 'la mitad de largo'} y tiene ${kL > 1 ? f(kA) + ' veces el área' : 'la mitad del área'}. ¿Qué resistencia tiene?`,
            opciones: opciones(r0, [{ id: 'l', valor: r0 * kL, error: 'CI-RHO', siFuera: 'Esa cuenta solo mira el largo.' }, { id: 'a', valor: r0 / kA, error: 'CI-RHO', siFuera: 'Esa cuenta solo mira el área.' }, { id: 'ra', valor: r0 * kL * kA, error: 'CI-RHO', siFuera: 'Esa cuenta multiplica por el área; el área divide.' }], n => `${f(n, 2)} Ω`),
            solucion: { texto: 'Los dos factores se cancelan.', ecuacion: [R, ` = ${f(r0)} · ${f(kL, 2)} / ${f(kA, 2)} = ${f(r0, 2)} Ω`] } };
          const r1 = r0 * kL / kA;
          const dL = kL >= 1 ? `${f(kL)} veces más largo` : 'la mitad de largo', dA = kA >= 1 ? `${f(kA)} veces el área` : 'la mitad del área';
          return {
            pregunta: `Un alambre tiene ${f(r0)} Ω. Otro del mismo material es ${dL} y tiene ${dA}. ¿Qué resistencia tiene?`,
            opciones: opciones(r1, [
              { id: 'ra', valor: r0 * kL * kA, error: 'CI-RHO', siFuera: 'Esa cuenta multiplica por el área; el área divide.' },
              { id: 'l', valor: r0 * kL, error: 'CI-RHO', siFuera: 'Esa cuenta solo mira el largo.' },
              { id: 'a', valor: r0 / kA, error: 'CI-RHO', siFuera: 'Esa cuenta solo mira el área.' },
            ], n => `${f(n, 2)} Ω`),
            solucion: { texto: 'R se multiplica por el factor del largo y se divide por el del área.', ecuacion: [R, ` = ${f(r0)} · ${f(kL, 2)} / ${f(kA, 2)} = ${f(r1, 2)} Ω`] },
          };
        }
        const L = x.de([1, 2, 3, 5]), amm = x.de([0.5, 1, 2]), m = x.de(['nicromo', 'constantan']), rr = resistencia(m, L, amm);
        return {
          pregunta: ['¿Qué resistencia tiene un alambre de ', m === 'nicromo' ? 'nicromo (ρ = 1,1 × ' : 'constantán (ρ = 4,9 × ', diez(m === 'nicromo' ? '−6' : '−7'), ` Ω·m) de ${f(L)} m de largo y ${f(amm, 1)} mm² de sección?`],
          opciones: opciones(rr, [
            { id: 'unid', valor: rr * 1e-6, error: 'CI-UNID', siFuera: 'Esa cuenta deja el área en mm². Hay que pasarla a m².' },
            { id: 'inv', valor: RHO[m] * amm * 1e-6 / L * 1e12, error: 'CI-RHO', siFuera: 'Esa cuenta pone el área arriba y el largo abajo.' },
            { id: 'sin-l', valor: rr / L, error: 'CI-RHO', siFuera: 'Esa sería la resistencia de un metro.' },
          ], n => `${f(n, 2)} Ω`),
          solucion: { texto: 'ρ por largo entre área, con el área en m².', ecuacion: [R, ` = ${m === 'nicromo' ? '1,1' : '4,9'}×`, diez(m === 'nicromo' ? '−6' : '−7'), ` · ${f(L)} / ${f(amm, 1)}×`, diez('−6'), ` = ${f(rr, 2)} Ω`] },
        };
      },
    },
  };

  // ---------- Idea 3: fem, resistencia interna y aparatos de medida ----------
  // Cambia: la resistencia que conecta la pila (el cursor de un reóstato) · Permanece: la pila (12 V y 1 Ω adentro) y un voltímetro en sus bornes ·
  // Progresa: la corriente y lo que marca el voltímetro · Se reserva: el circuito abierto, sin corriente ·
  // Debe verse: el voltímetro marca menos que ε solo cuando hay corriente, por lo que se pierde adentro.
  // La R de afuera es un reóstato de 12 Ω: el alumno corre su cursor (gesto directo) o usa − y +.
  const FEM = 12, RINT = 1, RMAX3 = 12;
  const pilaReal = (rx, o = {}) => {
    const abierto = rx === Infinity, i = abierto ? 0 : FEM / (rx + RINT), vt = FEM - i * RINT;
    return { datos: {
      fuente: { rotulo: `ε = ${FEM} V`, r: `r = ${RINT} Ω`, voltimetro: o.leer === false ? '?' : `${f(vt, 2)} V`, color: 'o' },
      serie: [A(o.leer === false ? '?' : `${f(i, 2)} A`), ...(abierto ? [] : [reostato(`R = ${f(rx)} Ω`, rx, RMAX3)])],
      abierto,
    }, estado: {} };
  };
  const fem = {
    id: 'fem-y-medidores',
    titulo: 'La pila también se resiste',
    temas: ['Fuerza electromotriz', 'Amperímetro y voltímetro'],
    pieza: 'fis-circuito',
    // Lee (fase 2): contexto y vocabulario. No dice qué marca el voltímetro sin corriente («Predice» lo pregunta).
    lee: {
      tarjetas: [
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F39): el rótulo es el voltaje nominal; la fem real depende de la química y del estado de carga.
        { titulo: 'Pilas y baterías', texto: 'Una pila de linterna dice 1,5 V; la batería de una moto o de un auto, 12 V. Ese número es su voltaje nominal, un valor redondo cercano a su fuerza electromotriz, o fem: la energía que da a cada coulomb. La fem real cambia un poco con la química y con la carga que le queda.' },
        { titulo: 'Los bornes', texto: 'Los bornes son los dos extremos de una pila o una batería, donde se conectan los cables: el positivo y el negativo.' },
        { titulo: 'Dos medidores', texto: 'El amperímetro mide corriente y va en serie, en el mismo camino. El voltímetro mide voltaje entre dos puntos y va en paralelo, por fuera.' },
        { titulo: 'Qué mirar', texto: 'El cursor del reóstato corre solo y cambia la resistencia de afuera. Mira lo que marcan el amperímetro y el voltímetro de la pila.' },
      ],
    },
    juega: {
      consigna: 'Pila real: 12 V de fem y 1 Ω adentro. El cursor del reóstato se mueve solo: mira el amperímetro y el voltímetro.',
      voz: 'Mira qué pasa con el voltímetro cuando la corriente crece.',
      controles: [{ id: 'r', etiqueta: 'R', color: 'c-i', min: 1, max: 11, paso: 1, inicio: 5, unidad: 'Ω', decimales: 0, auto: { velocidad: 2.5, modo: 'rebota' } }],
      // Mientras corre, R avanza de décima en décima de ohm (los rótulos no muestran más cifras).
      dibujo: val => pilaReal(Math.round(val.r * 10) / 10),
      lectura: val => [I, ` = ${f(FEM / (val.r + RINT), 2)}\u00a0A · `, V, ` en bornes = ${f(FEM - FEM / (val.r + RINT) * RINT, 2)}\u00a0V`],
      minimo: 3,
      // Corre el cursor del reóstato: más alambre en el circuito, más R, menos corriente.
      arrastres: [{ id: 'cursor', etiqueta: 'cursor del reóstato', color: 'c-i',
        donde: val => cursor(pilaReal(val.r).datos, 'serie', 1, RMAX3).donde(val.r),
        mover: (pt, val) => ({ r: cursor(pilaReal(val.r).datos, 'serie', 1, RMAX3).mover(pt) }) }],
    },
    predice: {
      pregunta: 'Si ahora abres el interruptor y no pasa corriente, ¿qué marca el voltímetro en los bornes de la pila?',
      opciones: [
        { id: 'c', texto: '12 V', correcta: true },
        { id: 'cero', texto: '0 V: no hay corriente', error: 'C8', siFuera: 'Sin corriente no hay caída en el resistor. Pero la pila sigue separando cargas: su fem está ahí.' },
        { id: 'once', texto: '11 V', error: 'C1', siFuera: 'Se pierde 1 V adentro solo si pasa 1 A. Sin corriente, adentro no se pierde nada.' },
      ],
      dibujo: pilaReal(Infinity, { leer: false }),
      revelar: pilaReal(Infinity),
      coincide: 'Coincide: con I = 0 no se pierde nada en r, y el voltímetro marca toda la fem.',
    },
    mira: {
      datos: pilaReal(5).datos,
      pasos: [
        { estado: {}, texto: 'La corriente depende de toda la resistencia del circuito, también la de adentro.', ecuacion: [I, ' = ', { frac: [EPS, [R, ' + r']] }, ' = ', { frac: ['12', '5 + 1'] }, ' = 2 A'] },
        { estado: {}, texto: 'Adentro de la pila se pierden 2 A · 1 Ω = 2 V.', ecuacion: [V, ' = ', EPS, ' − ', I, 'r = 12 − 2 = 10 V'] },
        { estado: {}, texto: 'El amperímetro va en serie: la corriente tiene que pasar por él.', ecuacion: ['ideal: resistencia ≈ 0'] },
        { estado: {}, texto: 'El voltímetro va en paralelo: compara dos puntos sin robar corriente.', ecuacion: ['ideal: resistencia muy grande'] },
      ],
    },
    regla: {
      texto: 'La fem es la energía que la pila da a cada coulomb. Con corriente, parte se pierde en su resistencia interna y el voltaje en bornes baja.',
      ecuacion: [{ llave: [V], nota: 'en bornes', color: 'c-o' }, ' = ', EPS, ' − ', { llave: [I, ' r'], nota: 'se pierde', color: 'c-o' }, '   ·   ', I, ' = ', { frac: [EPS, [R, ' + r']] }],
      condicion: 'pila con r constante. Amperímetro ideal en serie y voltímetro ideal en paralelo: así no cambian lo que miden.',
    },
    // Así se resuelve (fase 2): el caso de «Ahora tú» (amperímetro o voltímetro de una pila real) con otras semillas.
    resuelve: {
      pieza: 'fis-circuito',
      generar(sm) {
        const x = azar(sm + 900), e = x.de([6, 9, 12, 24]), r = x.de([0.5, 1, 2]), rx = x.de([2, 4, 5, 10]);
        const i = e / (rx + r), vt = e - i * r, pideI = sm % 2 === 1;
        const fig = (la, lv) => ({ datos: { fuente: { rotulo: `ε = ${f(e)} V`, r: `r = ${f(r, 1)} Ω`, voltimetro: pideI ? null : lv, color: 'o' }, serie: [A(la), resist(`R = ${f(rx)} Ω`)] }, estado: {} });
        const ec = [I, ` = ${f(e)} / (${f(rx)} + ${f(r, 1)}) = ${f(i, 2)} A`];
        return {
          enunciado: ['Una pila de ', EPS, ` = ${f(e)} V con r = ${f(r, 1)} Ω alimenta una resistencia de ${f(rx)} Ω. ¿Qué marca ${pideI ? 'el amperímetro en serie' : 'el voltímetro en sus bornes'}?`],
          dibujo: fig(pideI ? '?' : '', '?'),
          pasos: [
            { tipo: 'pide', texto: pideI ? 'Piden lo que marca el amperímetro: la corriente que da la pila.' : 'Piden lo que marca el voltímetro en los bornes de la pila mientras pasa corriente.' },
            { tipo: 'datos', texto: [EPS, ` = ${f(e)} V, resistencia interna r = ${f(r, 1)} Ω y resistencia de afuera `, R, ` = ${f(rx)} Ω.`] },
            { tipo: 'regla', texto: 'La fem empuja contra toda la resistencia del camino, la de afuera y la de adentro. Lo que se pierde adentro no llega a los bornes.',
              ecuacion: [I, ' = ', { frac: [EPS, [R, ' + r']] }, '   ·   ', V, ' = ', EPS, ' − ', I, ' r'] },
            pideI
              ? { tipo: 'cuentas', texto: 'Sumo las dos resistencias y divido la fem entre esa suma.', ecuacion: ec, dibujo: fig(`${f(i, 2)} A`) }
              : { tipo: 'cuentas', texto: 'Primero la corriente; después le resto a la fem lo que se pierde adentro.', dibujo: fig(`${f(i, 2)} A`, `${f(vt, 2)} V`),
                ecuacion: [...ec, '   →   ', V, ` = ${f(e)} − ${f(i, 2)} · ${f(r, 1)} = ${f(vt, 2)} V`] },
            { tipo: 'sentido', texto: pideI
              ? `De vuelta: ${f(i, 2)} A por ${f(rx + r, 1)} Ω dan ${f(i * (rx + r))} V. Sin la r de adentro saldrían ${f(e / rx, 2)} A, un poco más.`
              : `Marca menos que la fem, como pasa con corriente. De vuelta: ${f(vt, 2)} V son los ${f(i, 2)} A por los ${f(rx)} Ω de afuera.` },
          ],
          respuesta: pideI ? [I, ` = ${f(i, 2)} A`] : [V, ` = ${f(vt, 2)} V en bornes`],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-circuito',
      generar(s) {
        const x = azar(s), e = x.de([6, 9, 12, 24]), r = x.de([0.5, 1, 2]), rx = x.de([2, 4, 5, 10]);
        const i = e / (rx + r), vt = e - i * r;
        const pideI = s % 2 === 1;
        return {
          pregunta: [`Una pila de `, EPS, ` = ${f(e)} V con r = ${f(r, 1)} Ω alimenta una resistencia de ${f(rx)} Ω. ¿Qué marca ${pideI ? 'el amperímetro en serie' : 'el voltímetro en sus bornes'}?`],
          dibujo: { datos: { fuente: { rotulo: `ε = ${f(e)} V`, r: `r = ${f(r, 1)} Ω`, voltimetro: pideI ? null : '?', color: 'o' }, serie: [A(pideI ? '?' : ''), resist(`R = ${f(rx)} Ω`)] }, estado: {} },
          opciones: pideI ? opciones(i, [
            { id: 'sin-r', valor: e / rx, error: 'CI-SIN-INTERNA', siFuera: 'Esa cuenta olvida la resistencia de adentro de la pila.' }, // Mesa (1 dic, delegado): recodificado C1 → CI-SIN-INTERNA (hipótesis; no es «la pila da corriente constante»).
            { id: 'solo-r', valor: e / r, error: 'C12', siFuera: 'Esa sería la corriente en cortocircuito, sin R.' },
            { id: 'por', valor: e * (rx + r) / 10, error: 'PR4', siFuera: 'Esa cuenta multiplica; la corriente divide la fem entre la resistencia.' }, // Mesa (1 dic, delegado): recodificado C7 → PR4 (cuenta mal hecha; no es «el voltaje sale de la corriente»).
          ], n => `${f(n, 2)} A`) : opciones(vt, [
            { id: 'fem', valor: e, error: 'CI-SIN-INTERNA', siFuera: 'Sería cierto sin corriente. Con corriente, adentro se pierde I·r.' }, // Mesa (1 dic, delegado): recodificado C1 → CI-SIN-INTERNA (hipótesis; no es «la pila da corriente constante»).
            { id: 'caida', valor: i * r, error: 'C8', siFuera: 'Esa es la caída dentro de la pila, no lo que queda en bornes.' },
            { id: 'suma', valor: e + i * r, error: 'CI-SUMA-PERDIDA', siFuera: 'Esa cuenta suma la pérdida; se resta.' }, // Mesa (1 dic, delegado): recodificado C1 → CI-SUMA-PERDIDA (hipótesis, cuenta mal hecha).
          ], n => `${f(n, 2)} V`),
          solucion: { texto: pideI ? 'La fem empuja contra toda la resistencia, adentro y afuera.' : 'A la fem se le resta lo que se pierde adentro.', ecuacion: pideI ? [I, ` = ${f(e)} / (${f(rx)} + ${f(r, 1)}) = ${f(i, 2)} A`] : [V, ` = ${f(e)} − ${f(i, 2)} · ${f(r, 1)} = ${f(vt, 2)} V`] },
        };
      },
    },
  };

  // ---------- Idea 4: serie y paralelo ----------
  // Cambia: cuántos focos iguales hay en serie y la pila · Permanece: focos iguales (4 Ω) y pila ideal ·
  // Progresa: el brillo de cada foco, que baja al sumar focos en serie · Se reserva: el paralelo, al quitar un foco ·
  // Debe verse: en paralelo cada foco tiene toda la pila; quitar uno no cambia a los demás.
  const RF = 4, PMAX = 36;
  const enSerie = (n, e) => {
    const i = e / (n * RF), p = i * i * RF;
    return { datos: { fuente: pila(e), serie: Array.from({ length: n }, () => foco(`${RF}\u00a0Ω`, p / PMAX, { lectura: `${f(p, 2)}\u00a0W` })) }, estado: {} };
  };
  const enParalelo = (n, e, o = {}) => {
    const p = e * e / RF;
    return { datos: { fuente: pila(e), ramas: Array.from({ length: n }, () => foco(`${RF}\u00a0Ω`, o.apagado ? 0 : p / PMAX, { lectura: o.leer === false ? '' : `${f(p, 2)}\u00a0W` })) }, estado: {} };
  };
  const reqDe = (modo, rs) => (modo === 'serie' ? rs.reduce((a, b) => a + b, 0) : 1 / rs.reduce((a, b) => a + 1 / b, 0));
  const seriePar = {
    id: 'serie-paralelo',
    titulo: 'En paralelo, toda la pila',
    temas: ['Resistencias en serie y en paralelo'],
    pieza: 'fis-circuito',
    // Lee (fase 2): las dos maneras de conectar y la resistencia equivalente. No dice qué pasa al quitar un foco en
    // paralelo («Predice» lo pregunta).
    lee: {
      tarjetas: [
        { titulo: 'Dos maneras de conectar', texto: 'En serie, los aparatos van uno detrás de otro, en un solo camino. En paralelo, cada uno va en su propio camino, entre los mismos dos puntos.' },
        { titulo: 'Una sola que reemplaza', texto: 'La resistencia equivalente es una sola resistencia que, puesta en lugar de un grupo, haría que la pila entregue la misma corriente.' },
        { titulo: 'Qué mirar', texto: 'Aquí los focos están en serie. Agrega focos y cambia la pila: mira el brillo de cada uno y la corriente en la lectura.' },
      ],
    },
    juega: {
      consigna: 'Focos iguales de 4 Ω en serie, uno detrás de otro. Agrega focos y cambia la pila: mira el brillo y cuánta carga pasa.',
      voz: 'En serie, cada foco nuevo apaga un poco a los demás.',
      controles: [
        { id: 'n', etiqueta: 'Focos', min: 1, max: 3, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'e', etiqueta: 'ε', color: 'c-o', min: 6, max: 12, paso: 6, inicio: 12, unidad: 'V', decimales: 0 },
        TQ,
      ],
      dibujo: val => conFlujo(enSerie(val.n, val.e), val.t, val.e / (val.n * RF)),
      lectura: val => [R, ` total = ${f(val.n * RF)}\u00a0Ω · `, I, ` = ${f(val.e / (val.n * RF), 2)}\u00a0A · ${f(val.e / (val.n * RF) * val.t, 1)}\u00a0C en ${f(val.t, 1)}\u00a0s`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora tres focos iguales están en paralelo con una pila ideal de 12 V. Desenroscas uno. ¿Qué pasa con el brillo de los otros dos?',
      opciones: [
        { id: 'c', texto: 'Siguen igual', correcta: true },
        { id: 'mas', texto: 'Brillan más: la corriente se reparte entre menos', error: 'C1', siFuera: 'Sería cierto si la pila diera siempre la misma corriente. Da el mismo voltaje.' },
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F14): en serie, desenroscar uno apaga a los demás; «brillan menos» no es lo que pasa al quitarlo en serie.
        { id: 'menos', texto: 'Brillan menos', error: 'C4', siFuera: 'Sería cierto si los otros dos recibieran menos voltaje que antes. En paralelo, cada foco sigue conectado directo a los 12 V de la pila.' },
        { id: 'apaga', texto: 'Se apagan todos', error: 'C5', siFuera: 'Se apagarían en serie, con un solo camino. Aquí cada foco tiene su propio camino.' },
      ],
      dibujo: enParalelo(3, 12, { leer: false }),
      revelar: { datos: { fuente: pila(12), ramas: [foco('4\u00a0Ω', 1, { lectura: '36\u00a0W' }), foco('4\u00a0Ω', 1, { lectura: '36\u00a0W' }), foco('vacío', 0)] }, estado: {} },
      coincide: 'Coincide: cada foco recibe los 12 V de la pila, haya dos o tres.',
    },
    mira: {
      datos: enParalelo(3, 12).datos,
      pasos: [
        { estado: {}, texto: 'En paralelo, los extremos de cada foco van a los bornes de la pila.', ecuacion: [{ sub: [V, 'foco'] }, ' = 12 V'] },
        { estado: {}, texto: 'Cada foco lleva su propia corriente.', ecuacion: [{ sub: [I, 'foco'] }, ' = 12/4 = 3 A'] },
        { estado: {}, texto: 'La pila entrega la suma; si quitas uno, entrega menos.', ecuacion: [{ sub: [I, 'pila'] }, ' = 3 + 3 + 3 = 9 A  →  6 A'] },
        { estado: {}, texto: 'La resistencia equivalente baja al sumar ramas.', ecuacion: [{ frac: ['1', { sub: [R, 'eq'] }] }, ' = ', { frac: ['3', '4'] }, '  →  ', { sub: [R, 'eq'] }, ` = ${f(4 / 3, 2)} Ω`] },
      ],
    },
    regla: {
      texto: 'En serie, la corriente es la misma y los voltajes se suman. En paralelo, el voltaje es el mismo y las corrientes se suman.',
      ecuacion: ['serie: ', { sub: [R, 'eq'] }, ' = Σ', R, '   ·   ', 'paralelo: ', { frac: ['1', { sub: [R, 'eq'] }] }, ' = Σ', { frac: ['1', R] }],
      condicion: 'pila ideal (sin resistencia interna) y focos que se comportan como resistencias fijas.',
    },
    // Así se resuelve (fase 2): la resistencia equivalente de «Ahora tú» (reqDe) con otras semillas. En paralelo, la suma
    // de inversas se escribe como fracción: mínimo común múltiplo de las R y simplificación.
    resuelve: {
      generar(sm) {
        const x = azar(sm + 900), modo = sm % 2 ? 'paralelo' : 'serie', rs = [x.de([2, 3, 6]), x.de([3, 6, 12])];
        if (sm % 3 === 0) rs.push(x.de([4, 6, 12]));
        const req = reqDe(modo, rs), Rk = k => ({ sub: [R, String(k + 1)] }), Req = { sub: [R, 'eq'] };
        const mcd = (p, q) => (q ? mcd(q, p % q) : p), mcm = rs.reduce((a, b) => a * b / mcd(a, b), 1);
        const num = rs.reduce((a, b) => a + mcm / b, 0), g = mcd(mcm, num);
        const frac = (p, q) => (q === 1 ? `${f(p)}` : `${f(p)}/${f(q)}`);
        const lista = rs.map(r => `${f(r)} Ω`).join(', ');
        const serie = modo === 'serie';
        const fig = rr => ({ datos: serie ? { fuente: pila(12), serie: rr.map(v => resist(`${f(v)} Ω`)) } : { fuente: pila(12), ramas: rr.map(v => resist(`${f(v)} Ω`)) }, estado: {} });
        return {
          enunciado: `Resistencias de ${lista} se conectan en ${modo}. ¿Cuál es la resistencia equivalente?`,
          dibujo: fig(rs),
          pasos: [
            { tipo: 'pide', texto: 'Piden la resistencia equivalente: una sola resistencia que, en lugar del grupo, deje pasar la misma corriente.' },
            { tipo: 'datos', texto: `Son ${rs.length} resistencias, de ${lista}, ${serie ? 'una detrás de otra, en serie' : 'cada una en su rama, en paralelo'}.` },
            serie
              ? { tipo: 'regla', texto: 'En serie, la corriente cruza una resistencia tras otra: cada una suma freno. Se suman.', ecuacion: [Req, ' = ', ...rs.flatMap((_, k) => (k ? [' + ', Rk(k)] : [Rk(k)]))] }
              : { tipo: 'regla', texto: 'En paralelo, cada rama abre otro camino. Se suman las inversas y al final se invierte.', ecuacion: [{ frac: ['1', Req] }, ' = ', ...rs.flatMap((_, k) => (k ? [' + ', { frac: ['1', Rk(k)] }] : [{ frac: ['1', Rk(k)] }]))] },
            serie
              ? { tipo: 'cuentas', texto: 'Sumo los valores.', ecuacion: [Req, ` = ${rs.map(r => f(r)).join(' + ')} = ${f(req, 2)} Ω`],
                dibujo: { datos: { fuente: pila(12), serie: [resist(`Req = ${f(req, 2)} Ω`)] }, estado: {} } }
              : { tipo: 'cuentas', texto: `Paso las fracciones a denominador ${f(mcm)}, sumo e invierto el resultado.`,
                ecuacion: [{ frac: ['1', Req] }, ` = ${rs.map(r => `1/${f(r)}`).join(' + ')} = ${frac(num / g, mcm / g)}   →   `, Req, num / g === 1 ? ` = ${f(req, 2)} Ω` : ` = ${frac(mcm / g, num / g)} = ${f(req, 2)} Ω`],
                dibujo: { datos: { fuente: pila(12), serie: [resist(`Req = ${f(req, 2)} Ω`)] }, estado: {} } },
            { tipo: 'sentido', texto: serie
              ? `Sale más que la mayor, ${f(Math.max(...rs))} Ω: en serie, cada resistencia agrega freno.`
              : `Sale menos que la menor, ${f(Math.min(...rs))} Ω: cada rama nueva abre otro camino a la corriente.` },
          ],
          respuesta: [Req, ` = ${f(req, 2)} Ω`],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const x = azar(s), modo = s % 2 ? 'paralelo' : 'serie', rs = [x.de([2, 3, 6]), x.de([3, 6, 12])], tres = s % 3 === 0;
        if (tres) rs.push(x.de([4, 6, 12]));
        const req = reqDe(modo, rs);
        return {
          pregunta: `Resistencias de ${rs.map(v => f(v) + ' Ω').join(', ')} se conectan en ${modo}. ¿Cuál es la resistencia equivalente?`,
          dibujo: { datos: modo === 'serie' ? { fuente: pila(12), serie: rs.map(v => resist(`${f(v)} Ω`)) } : { fuente: pila(12), ramas: rs.map(v => resist(`${f(v)} Ω`)) }, estado: {} },
          opciones: opciones(req, [
            { id: 'otra', valor: reqDe(modo === 'serie' ? 'paralelo' : 'serie', rs), error: 'CI-REQ', siFuera: modo === 'serie' ? 'Esa es la regla del paralelo.' : 'Esa es la suma, que vale en serie.' },
            { id: 'inv', valor: rs.reduce((a, b) => a + 1 / b, 0), error: 'CI-REQ', siFuera: 'Esa es la suma de inversas; falta invertirla.' },
            { id: 'prom', valor: rs.reduce((a, b) => a + b, 0) / rs.length, error: 'CI-REQ', siFuera: 'El promedio no es ninguna de las dos reglas.' },
          ], n => `${f(n, 2)} Ω`),
          solucion: { texto: modo === 'serie' ? 'En serie se suman.' : 'En paralelo se suman las inversas y se invierte.', ecuacion: [{ sub: [R, 'eq'] }, ` = ${f(req, 2)} Ω`] },
        };
      },
    },
  };

  // ---------- Idea 5: Kirchhoff, nudos y mallas ----------
  // Cambia: la resistencia de una de las dos ramas (el cursor de su reóstato) · Permanece: la pila (12 V) y R₁ = 2 Ω en serie ·
  // Progresa: la corriente que entra al nudo y el voltaje de las ramas · Se reserva: cómo se reparte en el nudo ·
  // Debe verse: por la rama de menor resistencia pasa más corriente; lo que entra al nudo sale.
  // R₃ es un reóstato de 6 Ω (su cursor se arrastra); con r2 se pide también R₂ como reóstato (mesa del laboratorio).
  const R1 = 2, R2K = 3, RMAX5 = 6;
  // Reparto en el nudo: R₁ en serie con R₂ ∥ R₃ y la pila de 12 V. Lo usan la figura, la lectura y los retos.
  const reparto = (r2, r3) => {
    const rp = r2 * r3 / (r2 + r3), it = 12 / (R1 + rp), vp = it * rp;
    return { rp, it, vp, i2: vp / r2, i3: vp / r3 };
  };
  const kirchhoff = (r3, o = {}) => {
    const r2 = o.r2 || R2K, rmax = o.rmax || RMAX5;
    const { it, vp, i2, i3 } = reparto(r2, r3);
    const rama2 = o.r2 ? reostato : (rot, rr, m, ex) => resist(rot, ex), dc = o.r2 ? 1 : 2;   // la mesa usa 1 decimal en la figura
    return { datos: {
      fuente: pila(12),
      // En la mesa, la flecha sobre R₁ da la corriente que llega al nudo (sin amperímetro, para que no se encimen).
      serie: o.r2 ? [resist(`R₁ = ${R1} Ω`, { corriente: { texto: `${f(it, dc)} A`, color: 'h' } })] : [A(`${f(it, dc)} A`), resist(`R₁ = ${R1} Ω`)],
      ramas: [rama2(`R₂ = ${f(r2)} Ω`, r2, rmax, { voltimetro: o.v === false ? null : `${f(vp, 2)} V`, corriente: o.ramas ? { texto: `${f(i2, dc)} A`, color: 'h' } : null, desde: o.desde }),
        reostato(`R₃ = ${f(r3)} Ω`, r3, rmax, { corriente: o.ramas ? { texto: `${f(i3, dc)} A`, color: 'h' } : null, desde: o.desde })],
    }, estado: {} };
  };
  const nudos = {
    id: 'kirchhoff',
    titulo: 'Lo que entra al nudo sale',
    temas: ['Leyes de Kirchhoff'],
    pieza: 'fis-circuito',
    // Lee (fase 2): nudos, mallas y quién fue Kirchhoff. No dice cómo se reparte la corriente («Predice» lo pregunta).
    lee: {
      tarjetas: [
        { titulo: 'Nudos y mallas', texto: 'Un nudo es un punto donde se juntan tres o más cables. Una malla es un camino cerrado: sales de un punto y vuelves a él.' },
        { titulo: 'Gustav Kirchhoff', texto: 'En 1845, con 21 años y todavía estudiante, el alemán Gustav Kirchhoff escribió dos reglas para resolver circuitos. Se siguen usando para diseñar los circuitos de un celular.' },
        { titulo: 'Qué mirar', texto: 'Mira los puntos de carga al llegar al nudo: unos siguen por R₂ y otros por R₃. Corre el cursor de R₃ y compara las dos ramas.' },
      ],
    },
    juega: {
      consigna: 'R₁ en serie y después dos ramas en paralelo. Mira cómo la carga que llega al nudo se reparte. Cambia R₃.',
      voz: 'Las dos ramas comparten el mismo voltaje. Fíjate en eso.',
      controles: [{ id: 'r3', etiqueta: 'R₃', color: 'c-i', min: 2, max: 6, paso: 1, inicio: 6, unidad: 'Ω', decimales: 0 }, TQ],
      dibujo: val => { const q = reparto(R2K, val.r3); return conFlujo(kirchhoff(val.r3), val.t, q.it, [q.i2, q.i3]); },
      lectura: val => { const rp = R2K * val.r3 / (R2K + val.r3), it = 12 / (R1 + rp); return [I, ` = ${f(it, 2)}\u00a0A · `, V, ` ramas = ${f(it * rp, 2)}\u00a0V · ${f(it * val.t, 1)}\u00a0C en ${f(val.t, 1)}\u00a0s`]; },
      minimo: 3,
      arrastres: [{ id: 'cursor-r3', etiqueta: 'cursor del reóstato R₃', color: 'c-i',
        donde: val => cursor(kirchhoff(val.r3).datos, 'ramas', 1, RMAX5).donde(val.r3),
        mover: (pt, val) => ({ r3: cursor(kirchhoff(val.r3).datos, 'ramas', 1, RMAX5).mover(pt) }) }],
    },
    predice: {
      pregunta: 'En un nudo entran 6 A y se reparten entre dos ramas en paralelo: una de 2 Ω y otra de 4 Ω. ¿Cuánta corriente va por la de 2 Ω?',
      opciones: [
        { id: 'c', texto: '4 A', correcta: true },
        { id: 'mitad', texto: '3 A', error: 'C11', siFuera: 'Mitad y mitad sería cierto si las dos ramas tuvieran la misma resistencia.' },
        { id: 'inv', texto: '2 A', error: 'CI-INV', siFuera: 'Esa es la corriente de la rama de 4 Ω. La de menor resistencia deja pasar más.' },
        { id: 'todo', texto: '6 A', error: 'C11', siFuera: 'La corriente no va toda por el camino fácil: las dos ramas tienen el mismo voltaje.' },
      ],
      dibujo: { datos: { fuente: pila(12), serie: [A('6 A')], ramas: [resist('2 Ω'), resist('4 Ω')] }, estado: {} },
      revelar: { datos: { fuente: pila(12), serie: [A('6 A')], ramas: [resist('2 Ω', { corriente: { texto: '4 A', color: 'h' }, voltimetro: '8 V' }), resist('4 Ω', { corriente: { texto: '2 A', color: 'h' } })] }, estado: {} },
      coincide: 'Coincide: con el mismo voltaje, la rama de 2 Ω lleva el doble que la de 4 Ω.',
    },
    mira: {
      datos: kirchhoff(6, { ramas: true, desde: 2 }).datos,
      pasos: [
        { estado: { corte: 0 }, texto: 'Ramas de 3 Ω y 6 Ω en paralelo equivalen a 2 Ω.', ecuacion: [{ sub: [R, '23'] }, ' = ', { frac: ['3 · 6', '3 + 6'] }, ' = 2 Ω'] },
        { estado: { corte: 1 }, texto: 'Malla: la fem se reparte entre R₁ y las ramas.', ecuacion: ['12 = ', I, ' · 2 + ', I, ' · 2  →  ', I, ' = 3 A'] },
        { estado: { corte: 2 }, texto: 'Las dos ramas tienen 6 V. Cada una lleva V/R.', ecuacion: [{ sub: [I, '2'] }, ' = 6/3 = 2 A', '   ·   ', { sub: [I, '3'] }, ' = 6/6 = 1 A'] },
        { estado: { corte: 2 }, texto: 'Nudo: lo que entra es lo que sale.', ecuacion: ['3 A = 2 A + 1 A'] },
      ],
    },
    regla: {
      texto: 'Leyes de Kirchhoff: en un nudo, la suma de corrientes que entran es igual a la que sale. En una malla cerrada, las subidas y bajadas de voltaje suman cero.',
      ecuacion: ['Σ', { sub: [I, 'entran'] }, ' = Σ', { sub: [I, 'salen'] }, '   ·   ', { llave: ['Σ', EPS], nota: 'lo que sube', color: 'c-o' }, ' = ', { llave: ['Σ', I, R], nota: 'lo que baja', color: 'c-o' }],
      condicion: 'corrientes estables; los signos se fijan con un sentido de recorrido elegido antes de empezar.',
    },
    // Así se resuelve (fase 2): el reparto en el nudo de «Ahora tú» con otras semillas, con las mismas cuentas.
    resuelve: {
      pieza: 'fis-circuito',
      generar(sm) {
        const x = azar(sm + 900), ra = x.de([2, 3, 4, 6]), rb0 = x.de([3, 6, 12]), rb = rb0 === ra ? 2 * ra : rb0, it = x.de([3, 6, 9, 12]);
        const rp = ra * rb / (ra + rb), v = it * rp, ia = v / ra, ib = v / rb;
        const mcd = (p, q) => (q ? mcd(q, p % q) : p), g = mcd(ra * rb, ra + rb), pq = (p, q) => (q === 1 ? f(p) : `${f(p)}/${f(q)}`);
        const rpTxt = pq(ra * rb / g, (ra + rb) / g), exacto = (ra + rb) / g === 1;
        const fig = o => ({ datos: { fuente: pila(12), serie: [A(`${f(it)} A`)], ramas: [
          resist(`${f(ra)} Ω`, o ? { corriente: { texto: `${f(ia, 2)} A`, color: 'h' }, voltimetro: `${f(v, 2)} V` } : {}),
          resist(`${f(rb)} Ω`, o ? { corriente: { texto: `${f(ib, 2)} A`, color: 'h' } } : {})] }, estado: {} });
        return {
          enunciado: `En un nudo entran ${f(it)} A y se reparten entre dos ramas en paralelo, de ${f(ra)} Ω y ${f(rb)} Ω. ¿Cuánta corriente va por la de ${f(ra)} Ω?`,
          dibujo: fig(false),
          pasos: [
            { tipo: 'pide', texto: `Piden la corriente por la rama de ${f(ra)} Ω: una de las dos partes en que se divide la que llega al nudo.` },
            { tipo: 'datos', texto: `Llegan ${f(it)} A al nudo. Las ramas tienen ${f(ra)} Ω y ${f(rb)} Ω y unen los mismos dos puntos.` },
            { tipo: 'regla', texto: 'Las dos ramas unen los mismos dos puntos: tienen el mismo voltaje. Y lo que entra al nudo es lo que sale por las ramas.',
              ecuacion: [V, ' = ', I, ' · ', { sub: [R, 'eq'] }, '   ·   ', { sub: [I, 'rama'] }, ' = ', { frac: [V, { sub: [R, 'rama'] }] }] },
            { tipo: 'cuentas', texto: 'Primero la resistencia equivalente de las dos ramas; con ella, el voltaje común; con él, la corriente de la rama pedida.', dibujo: fig(true),
              ecuacion: [{ sub: [R, 'eq'] }, ` = ${f(ra)} · ${f(rb)} / ${f(ra + rb)} = ${rpTxt}${exacto ? '' : ` ≈ ${f(rp, 2)}`} Ω   →   `, V, ` = ${f(it)} · ${rpTxt} = ${f(v, 2)} V   →   `, I, ` = ${f(v, 2)} / ${f(ra)} = ${f(ia, 2)} A`] },
            { tipo: 'sentido', texto: `En el nudo: ${f(ia, 2)} A + ${f(ib, 2)} A = ${f(ia + ib, 2)} A, lo que entró. La rama de menos resistencia lleva más.` },
          ],
          respuesta: [I, ` = ${f(ia, 2)} A por la de ${f(ra)} Ω`],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-circuito',
      generar(s) {
        const x = azar(s), ra = x.de([2, 3, 4, 6]), rb0 = x.de([3, 6, 12]), rb = rb0 === ra ? 2 * ra : rb0, it = x.de([3, 6, 9, 12]);
        const rp = ra * rb / (ra + rb), v = it * rp, ia = v / ra;
        return {
          pregunta: `En un nudo entran ${f(it)} A y se reparten entre dos ramas en paralelo, de ${f(ra)} Ω y ${f(rb)} Ω. ¿Cuánta corriente va por la de ${f(ra)} Ω?`,
          dibujo: { datos: { fuente: pila(12), serie: [A(`${f(it)} A`)], ramas: [resist(`${f(ra)} Ω`), resist(`${f(rb)} Ω`)] }, estado: {} },
          opciones: opciones(ia, [
            { id: 'mitad', valor: it / 2, error: 'C11', siFuera: 'Mitad y mitad solo si las dos ramas fueran iguales.' },
            { id: 'inv', valor: it - ia, error: 'CI-INV', siFuera: 'Esa es la corriente de la otra rama.' },
            { id: 'todo', valor: it, error: 'C11', siFuera: 'La corriente no va toda por una rama: las dos tienen el mismo voltaje.' },
          ], n => `${f(n, 2)} A`),
          solucion: { texto: 'Las dos ramas tienen el mismo voltaje; se reparte al revés que R.', ecuacion: [V, ` = ${f(it)} · ${f(rp, 2)} = ${f(v, 2)} V`, '   ·   ', I, ` = ${f(v, 2)}/${f(ra)} = ${f(ia, 2)} A`] },
        };
      },
    },
  };

  // ---------- Idea 6: potencia y efecto Joule ----------
  // Cambia: la resistencia del primer foco, en paralelo con otro de 6 Ω · Permanece: la pila de 12 V ·
  // Progresa: el brillo de cada uno · Se reserva: los mismos focos en serie, donde el orden se invierte ·
  // Debe verse: «el de menos R brilla más» vale en paralelo; en serie, brilla más el de más R.
  // Hallazgo 9: el juego muestra los focos en paralelo y «Mira» los mismos dos focos en serie, a propósito: la
  // predicción pregunta por la serie y el paso 3 vuelve al paralelo que el alumno movió para contrastar V²/R con I²R.
  const RB = 6, PM6 = 72;
  const dosPar = (ra, o = {}) => ({ datos: { fuente: pila(12), ramas: [foco(`${f(ra)}\u00a0Ω`, (144 / ra) / PM6, { lectura: `${f(144 / ra, 1)}\u00a0W` }), foco(`${RB}\u00a0Ω`, (144 / RB) / PM6, { lectura: `${f(144 / RB, 1)}\u00a0W` })] }, estado: {} });
  const dosSerie = (ra, o = {}) => {
    const i = 12 / (ra + RB), pa = i * i * ra, pb = i * i * RB;
    return { datos: { fuente: pila(12), serie: [foco(`${f(ra)}\u00a0Ω`, o.apagado ? 0 : pa / PM6 * 4, { lectura: o.leer === false ? '' : `${f(pa, 1)}\u00a0W`, desde: o.desde }), foco(`${RB}\u00a0Ω`, o.apagado ? 0 : pb / PM6 * 4, { lectura: o.leer === false ? '' : `${f(pb, 1)}\u00a0W`, desde: o.desde })] }, estado: {} };
  };
  const potencia = {
    id: 'potencia-joule',
    titulo: 'Qué foco brilla más',
    temas: ['Potencia y efecto Joule'],
    pieza: 'fis-circuito',
    // Lee (fase 2): vatios y kilovatios hora de la casa. No dice qué foco brilla más en serie («Predice» lo pregunta).
    lee: {
      tarjetas: [
        { titulo: 'Vatios en casa', texto: 'Un foco LED de la casa usa unos 9 W; una terma eléctrica, unos 1500 W. La potencia dice cuánta energía convierte un aparato en cada segundo.' },
        { titulo: 'El recibo de luz', texto: 'El recibo cobra la energía en kilovatios hora, kWh: lo que gasta un aparato de 1000 W prendido una hora entera.',
          ecuacion: ['1 kWh = 1000 W · 3600 s = ', `${f(1000 * 3600 / 1e6, 1)} × `, diez('6'), ' J'] },
        { titulo: 'Qué mirar', texto: 'Los dos focos están en paralelo con la pila. Cambia la resistencia del primero y compara su brillo con el del segundo.' },
      ],
    },
    juega: {
      consigna: 'Dos focos en paralelo con una pila de 12 V; el segundo tiene 6 Ω. Cambia la resistencia del primero: compara brillo y corriente.',
      voz: 'En paralelo, ¿brilla más el de menos o el de más resistencia?',
      controles: [{ id: 'ra', etiqueta: 'R del primero', color: 'c-i', min: 2, max: 12, paso: 2, inicio: 2, unidad: 'Ω', decimales: 0 }, TQ],
      dibujo: val => conFlujo(dosPar(val.ra), val.t, 12 / val.ra + 12 / RB, [12 / val.ra, 12 / RB]),
      // P = V²/R en cada foco; la energía que convierte cada uno en t es P·t (regla 1).
      lectura: val => [P, ` = ${f(144 / val.ra, 1)}\u00a0W y ${f(144 / RB, 1)}\u00a0W · ${f(144 / val.ra * val.t, 0)}\u00a0J y ${f(144 / RB * val.t, 0)}\u00a0J`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Los mismos focos, de 2 Ω y 6 Ω, ahora se conectan en serie a la pila de 12 V. ¿Cuál brilla más?',
      opciones: [
        { id: 'c', texto: 'El de 6 Ω', correcta: true },
        { id: 'dos', texto: 'El de 2 Ω, como en paralelo', error: 'C14', siFuera: 'En paralelo es cierto: tienen el mismo voltaje. En serie comparten la corriente, y P = I²R.' },
        { id: 'igual', texto: 'Igual: los recorre la misma corriente', error: 'C4', siFuera: 'La corriente sí es la misma. Pero el de más R convierte más energía con esa corriente.' },
      ],
      dibujo: dosSerie(2, { apagado: true, leer: false }),
      revelar: dosSerie(2),
      coincide: 'Coincide: en serie la misma corriente, 1,5 A, da más potencia en la R mayor.',
    },
    mira: {
      datos: dosSerie(2, { desde: 1 }).datos,
      pasos: [
        { estado: { corte: 0 }, texto: 'En serie la corriente es una sola.', ecuacion: [I, ' = ', { frac: ['12', '2 + 6'] }, ' = 1,5 A'] },
        { estado: { corte: 1 }, texto: 'Con la misma corriente, la potencia crece con R.', ecuacion: [P, ' = ', { sup: [I, '2'] }, R, ` = 2,25 · 2 = 4,5 W`, '   ·   ', `2,25 · 6 = 13,5 W`] },
        { estado: { corte: 1 }, texto: 'En paralelo era al revés: mismo V, y P = V²/R.', ecuacion: [P, ' = ', { frac: [{ sup: [V, '2'] }, R] }] },
        { estado: { corte: 1 }, texto: 'Efecto Joule: esa energía sale como calor y luz cada segundo.', ecuacion: ['E = ', P, ' t'] },
      ],
    },
    regla: {
      texto: 'La potencia eléctrica es voltaje por corriente. Con la misma corriente (serie) rinde más la R mayor; con el mismo voltaje (paralelo), la menor.',
      ecuacion: [P, ' = ', V, I, ' = ', { llave: [{ sup: [I, '2'] }, R], nota: 'misma I', color: 'c-h' }, ' = ', { llave: [{ frac: [{ sup: [V, '2'] }, R] }], nota: 'mismo V', color: 'c-o' }, '   ·   ', 'E = ', P, ' t'],
      condicion: 'resistencias fijas. El brillo de un foco sigue a su potencia, no a su corriente sola.',
    },
    // Así se resuelve (fase 2): los tres casos de «Ahora tú» (V²/R, kWh y I²R en serie) con otras semillas.
    resuelve: {
      generar(sm) {
        const x = azar(sm + 900), tipo = sm % 3;
        if (tipo === 0) {
          const v = x.de([12, 24, 220]), rr = v === 220 ? x.de([44, 55, 110]) : x.de([4, 6, 12]), i = v / rr, p = v * v / rr;
          const fig = lee => ({ datos: { fuente: pila(v), serie: [resist(`R = ${f(rr)} Ω`, lee ? { lectura: lee } : {})] }, estado: {} });
          return {
            enunciado: ['¿Qué potencia disipa una resistencia de ', R, ` = ${f(rr)} Ω conectada a `, V, ` = ${f(v)} V?`],
            dibujo: fig(''),
            pasos: [
              { tipo: 'pide', texto: 'Piden la potencia: cuánta energía convierte la resistencia en calor en cada segundo.' },
              { tipo: 'datos', texto: [V, ` = ${f(v)} V y `, R, ` = ${f(rr)} Ω. El voltaje está fijo.`] },
              { tipo: 'regla', texto: 'Con el voltaje fijo, la corriente es V entre R, y la potencia es V por esa corriente: V al cuadrado entre R.',
                ecuacion: [P, ' = ', V, I, ' = ', { frac: [{ sup: [V, '2'] }, R] }] },
              { tipo: 'cuentas', texto: 'Elevo el voltaje al cuadrado y lo divido entre la resistencia.', dibujo: fig(`${f(p, 1)} W`),
                ecuacion: [P, ' = ', { sup: [f(v), '2'] }, ` / ${f(rr)} = ${f(v * v)} / ${f(rr)} = ${f(p, 1)} W`] },
              { tipo: 'sentido', texto: `De vuelta: pasan ${f(i, 2)} A, y ${f(v)} V por ${f(i, 2)} A dan ${f(v * i, 1)} W. V² entre Ω da vatios.` },
            ],
            respuesta: [P, ` = ${f(p, 1)} W`],
          };
        }
        if (tipo === 1) {
          const p = x.de([60, 100, 1000, 1500]), h = x.de([2, 3, 5, 8]), kw = p / 1000, kwh = kw * h;
          return {
            enunciado: `Un aparato de ${f(p)} W funciona ${f(h)} horas. ¿Cuánta energía consume, en kilovatios hora?`,
            pasos: [
              { tipo: 'pide', texto: 'Piden la energía que consume el aparato, en la unidad del recibo de luz: kilovatios hora.' },
              { tipo: 'datos', texto: [P, ` = ${f(p)} W, que son ${f(kw, 2)} kW. Está prendido ${f(h)} horas.`] },
              { tipo: 'regla', texto: 'La energía es la potencia por el tiempo que el aparato pasa prendido.', ecuacion: ['E = ', P, ' t'] },
              { tipo: 'cuentas', texto: 'Paso los vatios a kilovatios y multiplico por las horas.', ecuacion: [`E = ${f(kw, 2)} kW · ${f(h)} h = ${f(kwh, 2)} kWh`] },
              { tipo: 'sentido', texto: ['Kilovatios por horas dan kWh. En joules serían ', `${f(kwh * 3600 * 1000 / 1e6, 2)} × `, diez('6'), ' J: el kWh es una unidad grande.'] },
            ],
            respuesta: [`E = ${f(kwh, 2)} kWh`],
          };
        }
        const ra = x.de([2, 3, 4]), rb = x.de([6, 8, 12]), e = x.de([12, 24]), i = e / (ra + rb), pa = i * i * ra, pb = i * i * rb;
        const fig = o => ({ datos: { fuente: pila(e), serie: [resist(`${f(ra)} Ω`, o ? { lectura: `${f(pa, 2)} W` } : {}), resist(`${f(rb)} Ω`, o ? { lectura: `${f(pb, 2)} W` } : {})] }, estado: {} });
        return {
          enunciado: `Resistencias de ${f(ra)} Ω y ${f(rb)} Ω en serie con una pila de ${f(e)} V. ¿Qué potencia disipa la de ${f(rb)} Ω?`,
          dibujo: fig(false),
          pasos: [
            { tipo: 'pide', texto: `Piden la potencia de la resistencia de ${f(rb)} Ω, que está en serie con otra.` },
            { tipo: 'datos', texto: `Pila de ${f(e)} V; resistencias de ${f(ra)} Ω y ${f(rb)} Ω en un solo camino.` },
            { tipo: 'regla', texto: 'En serie las dos comparten la corriente. Con esa corriente común, la potencia de cada una es I al cuadrado por su R.',
              ecuacion: [I, ' = ', { frac: [EPS, [R, ' total']] }, '   ·   ', P, ' = ', { sup: [I, '2'] }, R] },
            { tipo: 'cuentas', texto: 'Primero la corriente con la resistencia total; después, la potencia de la que piden.', dibujo: fig(true),
              ecuacion: [I, ` = ${f(e)} / ${f(ra + rb)} = ${f(i, 2)} A   →   `, P, ' = ', { sup: [`(${f(e)}/${f(ra + rb)})`, '2'] }, ` · ${f(rb)} = ${f(pb, 2)} W`] },
            { tipo: 'sentido', texto: `La otra disipa ${f(pa, 2)} W, menos, porque tiene menos R con la misma corriente. Juntas suman ${f(pa + pb, 2)} W, lo que da la pila: ${f(e)} V · ${f(i, 2)} A.` },
          ],
          respuesta: [P, ` = ${f(pb, 2)} W`],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const x = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const v = x.de([12, 24, 220]), rr = v === 220 ? x.de([44, 55, 110]) : x.de([4, 6, 12]), p = v * v / rr;
          return {
            pregunta: ['¿Qué potencia disipa una resistencia de ', R, ` = ${f(rr)} Ω conectada a `, V, ` = ${f(v)} V?`],
            opciones: opciones(p, [
              { id: 'vr', valor: v / rr, error: 'CI-OTRA-MAGNITUD', siFuera: 'Esa es la corriente, en amperios.' }, // Mesa (1 dic, delegado): recodificado C7 → CI-OTRA-MAGNITUD (hipótesis: da la corriente donde se pide la potencia).
              { id: 'vxr', valor: v * rr, error: 'PR4', siFuera: 'Esa cuenta multiplica por R; con V fijo, R divide.' }, // Mesa (1 dic, delegado): recodificado C14 → PR4 (cuenta mal hecha; C14 es la potencia que no cambia en serie).
              { id: 'sin2', valor: v * v / rr / 2, error: 'PR3', siFuera: 'Esa cuenta divide entre 2 sin razón.' }, // Mesa (1 dic, delegado): recodificado C14 → PR3 (cuenta mal hecha; C14 es la potencia que no cambia en serie).
            ], n => `${f(n, 1)} W`),
            solucion: { texto: 'Con el voltaje fijo, P = V²/R.', ecuacion: [P, ' = ', { sup: [f(v), '2'] }, ` / ${f(rr)} = ${f(p, 1)} W`] },
          };
        }
        if (tipo === 1) {
          const p = x.de([60, 100, 1000, 1500]), h = x.de([2, 3, 5, 8]), kwh = p * h / 1000;
          return {
            pregunta: `Un aparato de ${f(p)} W funciona ${f(h)} horas. ¿Cuánta energía consume, en kilovatios hora?`,
            opciones: opciones(kwh, [
              { id: 'wh', valor: p * h, error: 'CI-UNID', siFuera: 'Ese número está en vatios hora, no en kilovatios hora.' },
              { id: 'div', valor: p / h / 1000, error: 'PR4', siFuera: 'Esa cuenta divide entre el tiempo; la energía es P por t.' }, // Mesa (1 dic, delegado): recodificado C14 → PR4 (cuenta mal hecha; C14 es la potencia que no cambia en serie).
              { id: 's', valor: p * h * 3600 / 1e6, error: 'CI-UNID', siFuera: 'Ese número son megajoules, no kilovatios hora.' },
            ], n => `${f(n, 2)} kWh`),
            solucion: { texto: 'Energía es potencia por tiempo.', ecuacion: [`E = ${f(p / 1000, 2)} kW · ${f(h)} h = ${f(kwh, 2)} kWh`] },
          };
        }
        const ra = x.de([2, 3, 4]), rb = x.de([6, 8, 12]), e = x.de([12, 24]), i = e / (ra + rb), pb = i * i * rb;
        return {
          pregunta: `Resistencias de ${f(ra)} Ω y ${f(rb)} Ω en serie con una pila de ${f(e)} V. ¿Qué potencia disipa la de ${f(rb)} Ω?`,
          dibujo: { datos: { fuente: pila(e), serie: [resist(`${f(ra)} Ω`), resist(`${f(rb)} Ω`)] }, estado: {} },
          opciones: opciones(pb, [
            { id: 'v2r', valor: e * e / rb, error: 'C14', siFuera: 'Esa usa los 12 V enteros; en serie el voltaje se reparte.' },
            { id: 'ir', valor: i * rb, error: 'CI-OTRA-MAGNITUD', siFuera: 'Ese es su voltaje, I·R, no su potencia.' }, // Mesa (1 dic, delegado): recodificado C7 → CI-OTRA-MAGNITUD (hipótesis: da el voltaje donde se pide la potencia).
            { id: 'otra', valor: i * i * ra, error: 'CI-OTRA-RESISTENCIA', siFuera: 'Esa es la potencia de la otra resistencia.' }, // Mesa (1 dic, delegado): recodificado C14 → CI-OTRA-RESISTENCIA (hipótesis, cuenta mal hecha).
          ], n => `${f(n, 2)} W`),
          solucion: { texto: 'Primero la corriente común; luego I²R.', ecuacion: [I, ` = ${f(e)}/${f(ra + rb)} = ${f(i, 2)} A`, '   ·   ', P, ' = ', { sup: [f(i, 2), '2'] }, ` · ${f(rb)} = ${f(pb, 2)} W`] },
        };
      },
    },
  };

  // Mesa «pila real con reóstato»: con R = 0 es un cortocircuito (toda la fem se pierde adentro).
  const cuentaPila = val => { const i = val.e / (val.r + val.ri); return { i, v: val.e - i * val.ri, p: i * i * val.r }; };
  const labPila = val => {
    const c = cuentaPila(val);
    return { datos: {
      fuente: { rotulo: `ε = ${f(val.e)} V`, r: `r = ${f(val.ri, 1)} Ω`, voltimetro: `${f(c.v, 2)} V`, color: 'o' },
      serie: [A(`${f(c.i, 2)}\u00a0A`), reostato(`R = ${f(val.r)}\u00a0Ω`, val.r, 20, { lectura: `${f(c.p, 1)}\u00a0W` })],
    }, estado: {} };
  };

  // Para los retos del laboratorio (docs/teoria.md, 4d): todos los casos de una mesa (para sus extremos, con las mismas
  // cuentas que dibujan) y «este caso es uno de los guardados».
  const casosDe = ctl => ctl.reduce((acc, c) => {
    const vs = c.opciones ? c.opciones.map(o => o.valor) : [];
    if (!c.opciones) for (let k = 0; c.min + k * c.paso <= c.max + 1e-9; k++) vs.push(Math.round((c.min + k * c.paso) * 1e6) / 1e6);
    return acc.flatMap(a => vs.map(v => Object.assign({}, a, { [c.id]: v })));
  }, [{}]);
  const mismo = (g, val) => Object.keys(val).every(k => g[k] === val[k]);
  const CTL_PILA = [
    { id: 'e', etiqueta: 'ε', color: 'c-o', min: 3, max: 24, paso: 3, inicio: 12, unidad: 'V', decimales: 0 },
    { id: 'ri', etiqueta: 'r interna', min: 0.5, max: 4, paso: 0.5, inicio: 2, unidad: 'Ω', decimales: 1 },
    { id: 'r', etiqueta: 'R', color: 'c-i', min: 0, max: 20, paso: 1, inicio: 6, unidad: 'Ω', decimales: 0 },
  ];
  const CTL_RAMAS = [
    { id: 'r2', etiqueta: 'R₂', color: 'c-i', min: 1, max: 12, paso: 1, inicio: 3, unidad: 'Ω', decimales: 0 },
    { id: 'r3', etiqueta: 'R₃', color: 'c-i', min: 1, max: 12, paso: 1, inicio: 6, unidad: 'Ω', decimales: 0 },
  ];
  const I_PILA_MAX = Math.max(...casosDe(CTL_PILA).map(v => cuentaPila(v).i));
  const I_NUDO_MAX = Math.max(...casosDe(CTL_RAMAS).map(v => reparto(v.r2, v.r3).it));
  const R_ALAMBRE_MAX = Math.max(...casosDe(ohm.juega.controles).map(v => resistencia(v.m, v.L, 1)));

  return {
    unidad: 'fisica.corriente-y-circuitos',
    version: '0.1.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/fis-circuito.js', '/nucleo/kit/piezas/ejes.js'],
    // Glosario del tema (docs/teoria.md, 4d). Carga, conductor, diferencia de potencial, en serie y en paralelo vienen
    // de «Electrostática»; potencia y energía, de «Trabajo y energía». «Resistencia» a secas no se marca (la
    // referencia dice «resistencia del aire»); «nudo» tampoco (en estática es el nudo de las cuerdas).
    glosario: [
      { termino: 'corriente eléctrica', simbolo: 'I', medida: 'A (ampere)', formas: ['corriente eléctrica', 'corrientes eléctricas', 'corriente', 'corrientes'],
        def: 'Cantidad de carga que cruza un corte del cable en cada segundo.',
        ejemplo: '30 C en 5 s: I = 30 / 5 = 6 A.', ver: ['densidad de corriente', 'voltaje'] },
      { termino: 'densidad de corriente', simbolo: 'J', medida: 'A/m²', def: 'Corriente que pasa por cada unidad de área del cable: la corriente entre la sección.',
        ejemplo: '2 A por un cable de 1 mm²: J = 2 A/mm².', ver: ['corriente eléctrica'] },
      { termino: 'resistencia eléctrica', simbolo: 'R', medida: 'Ω (ohmio)', formas: ['resistencia eléctrica', 'resistencias eléctricas'],
        def: 'Cuánto se opone un objeto al paso de la corriente: el voltaje que pide por cada ampere.',
        ejemplo: 'Con 12 V pasan 3 A: R = 12 / 3 = 4 Ω.', ver: ['ley de Ohm', 'resistividad'] },
      { termino: 'resistividad', simbolo: 'ρ', medida: 'Ω·m', def: 'Cuánto se opone un material al paso de la corriente, sin importar la forma del alambre.',
        ejemplo: 'Nicromo de 2 m y 1 mm²: R = 1,1 × 10⁻⁶ · 2 / 10⁻⁶ = 2,2 Ω.', ver: ['resistencia eléctrica'] },
      { termino: 'ley de Ohm', def: 'En muchos conductores a temperatura fija, el voltaje es proporcional a la corriente: V = IR.',
        ejemplo: '4 Ω con 3 A: V = 3 · 4 = 12 V.', ver: ['resistencia eléctrica'] },
      { termino: 'voltaje', simbolo: 'V', medida: 'V (voltio)', def: 'Otro nombre de la diferencia de potencial: la energía que gana o pierde cada coulomb entre dos puntos.',
        ver: ['diferencia de potencial', 'fuerza electromotriz'] },
      { termino: 'fuerza electromotriz', simbolo: 'ε', medida: 'V', formas: ['fuerza electromotriz', 'fem'],
        def: 'Energía que una pila o un generador da a cada coulomb que lo atraviesa.',
        ejemplo: 'Una pila de 12 V da 12 J a cada coulomb.', ver: ['resistencia interna', 'voltaje'] },
      { termino: 'resistencia interna', simbolo: 'r', medida: 'Ω', def: 'Resistencia de la propia pila: con corriente, se come parte de su energía y baja el voltaje de sus bornes.',
        ejemplo: '12 V, r = 1 Ω y 2 A: en bornes quedan 12 − 2 · 1 = 10 V.', ver: ['fuerza electromotriz', 'cortocircuito'] },
      { termino: 'amperímetro', def: 'Aparato que mide la corriente. Va en serie, para que la corriente pase por él.', ver: ['voltímetro'] },
      { termino: 'voltímetro', def: 'Aparato que mide el voltaje entre dos puntos. Va en paralelo y casi no roba corriente.', ver: ['amperímetro'] },
      { termino: 'cortocircuito', def: 'Unir los bornes sin resistencia: la corriente se dispara y todo el voltaje se pierde dentro de la pila.',
        ejemplo: 'Pila de 12 V con r = 2 Ω en corto: I = 12 / 2 = 6 A.', ver: ['resistencia interna'] },
      { termino: 'reóstato', def: 'Resistencia que se puede cambiar corriendo un cursor sobre un alambre largo.', ver: ['resistencia eléctrica'] },
      { termino: 'leyes de Kirchhoff', formas: ['leyes de Kirchhoff', 'ley de Kirchhoff'],
        def: 'Dos reglas de circuitos: lo que entra a un nudo sale, y en cada malla los voltajes suman cero.',
        ejemplo: 'Entran 3 A a un nudo y salen 2 A y 1 A.', ver: ['malla'] },
      { termino: 'malla', def: 'Camino cerrado de un circuito que sale de un punto y vuelve a él.', ver: ['leyes de Kirchhoff'] },
      { termino: 'electrón libre', formas: ['electrón libre', 'electrones libres'],
        def: 'Electrón de un metal que no está amarrado a ningún átomo y puede moverse por todo el material.', ver: ['corriente eléctrica'] },
      { termino: 'borne', formas: ['borne', 'bornes'], def: 'Cada uno de los dos extremos de una pila o batería donde se conectan los cables: positivo y negativo.',
        ver: ['fuerza electromotriz', 'voltímetro'] },
      { termino: 'resistencia equivalente', simbolo: 'Req', medida: 'Ω', formas: ['resistencia equivalente', 'resistencias equivalentes'],
        def: 'Una sola resistencia que, puesta en lugar de un grupo, hace que la pila entregue la misma corriente.',
        ejemplo: '3 Ω y 6 Ω en paralelo: 1/Req = 1/3 + 1/6 = 1/2, Req = 2 Ω.', ver: ['resistencia eléctrica'] },
      { termino: 'kilovatio hora', simbolo: 'kWh', formas: ['kilovatio hora', 'kilovatios hora'],
        def: 'Unidad de energía del recibo de luz: lo que consume un aparato de 1000 W prendido una hora.',
        ejemplo: 'Un foco de 100 W durante 5 h: 0,1 kW · 5 h = 0,5 kWh.', ver: ['potencia'] },
      { termino: 'efecto Joule', def: 'Calentamiento de un conductor por el que pasa corriente: la energía eléctrica se vuelve calor.',
        ejemplo: '6 Ω con 2 A: P = 2² · 6 = 24 W de calor.', ver: ['resistencia eléctrica'] },
    ],
    // Laboratorio: la pila real con todo suelto (incluido el cortocircuito y la potencia que llega a R), las dos
    // ramas con sus dos cursores y la recta V–I de la idea 2.
    laboratorio: [
      {
        id: 'pila-reostato', titulo: 'Pila real con reóstato', pieza: 'fis-circuito',
        consigna: 'El cursor corre solo. Elige la fem y la resistencia interna. ¿Con qué R recibe más potencia el reóstato? Prueba también R = 0.',
        controles: [CTL_PILA[0], CTL_PILA[1], Object.assign({}, CTL_PILA[2], { auto: { velocidad: 4, modo: 'rebota' } })],
        dibujo: val => labPila(val),
        lectura: val => { const c = cuentaPila(val); return [R, ` = ${f(val.r)}\u00a0Ω: `, I, ` = ${f(c.i, 2)}\u00a0A · `, V, ` = ${f(c.v, 2)}\u00a0V · `, P, ` = ${f(c.p, 1)}\u00a0W`]; },
        arrastres: [{ id: 'cursor', etiqueta: 'cursor del reóstato', color: 'c-i',
          donde: val => cursor(labPila(val).datos, 'serie', 1, 20).donde(val.r),
          mover: (pt, val) => ({ r: cursor(labPila(val).datos, 'serie', 1, 20).mover(pt) }) }],
        // Retos comprobados (docs/teoria.md, 4d): cuentaPila es la misma cuenta que escribe los rótulos del circuito.
        invitaciones: [
          { texto: 'Haz un cortocircuito: que el voltaje en los bornes de la pila sea cero.',
            logrado: val => Math.abs(cuentaPila(val).v) < 1e-9,
            bien: 'En corto, todo el voltaje se queda adentro de la pila. ¿Y la corriente?' },
          { texto: 'Con esa pila, busca la R que recibe más potencia.',
            logrado: val => {
              const p = cuentaPila(val).p;
              const al = d => (val.r + d < 0 || val.r + d > 20 ? -1 : cuentaPila(Object.assign({}, val, { r: val.r + d })).p);
              return p > 0 && p >= al(-1) && p >= al(1);
            },
            bien: 'La potencia máxima llega cuando R se parece a la resistencia interna.' },
          { texto: 'Consigue la mayor corriente que permite la mesa.',
            logrado: val => Math.abs(cuentaPila(val).i - I_PILA_MAX) < 1e-9,
            bien: 'Fem grande, poca r y en corto: por eso un corto calienta tanto.' },
          { texto: 'Guarda dos casos con la misma pila: que uno lleve el doble de corriente.',
            logrado: (val, guardados) => guardados.some(g => g.e === val.e && g.ri === val.ri
              && (Math.abs(cuentaPila(g).i - 2 * cuentaPila(val).i) < 1e-9 || Math.abs(cuentaPila(val).i - 2 * cuentaPila(g).i) < 1e-9))
              && guardados.some(g => mismo(g, val)),
            bien: 'Doble de corriente, más voltaje perdido adentro: en bornes queda ε − Ir.' },
        ],
      },
      {
        id: 'dos-ramas', titulo: 'Dos ramas, dos cursores', pieza: 'fis-circuito',
        consigna: 'R₁ = 2 Ω en serie y dos reóstatos en paralelo. Corre los dos cursores y mira cómo se reparte la corriente en el nudo.',
        controles: CTL_RAMAS,
        dibujo: val => kirchhoff(val.r3, { r2: val.r2, rmax: 12, ramas: true, v: false }),
        lectura: val => { const { it, vp } = reparto(val.r2, val.r3); return [I, ` = ${f(it, 2)}\u00a0A = ${f(vp / val.r2, 2)}\u00a0A + ${f(vp / val.r3, 2)}\u00a0A`]; },
        arrastres: ['r2', 'r3'].map((id, k) => ({ id: `cursor-${id}`, etiqueta: `cursor del reóstato ${id === 'r2' ? 'R₂' : 'R₃'}`, color: 'c-i',
          donde: val => cursor(kirchhoff(val.r3, { r2: val.r2, rmax: 12, ramas: true, v: false }).datos, 'ramas', k, 12).donde(val[id]),
          mover: (pt, val) => ({ [id]: cursor(kirchhoff(val.r3, { r2: val.r2, rmax: 12, ramas: true, v: false }).datos, 'ramas', k, 12).mover(pt) }) })),
        invitaciones: [
          { texto: 'Haz que las dos ramas lleven la misma corriente.',
            logrado: val => Math.abs(reparto(val.r2, val.r3).i2 - reparto(val.r2, val.r3).i3) < 1e-9,
            bien: 'Ramas iguales, mitad y mitad. ¿Qué pasa si una se hace el doble?' },
          { texto: 'Logra que por R₂ pase el triple de corriente que por R₃.',
            logrado: val => Math.abs(reparto(val.r2, val.r3).i2 - 3 * reparto(val.r2, val.r3).i3) < 1e-9,
            bien: 'La rama de menos resistencia lleva más, y lo que entra al nudo sale.' },
          { texto: 'Haz que entre al nudo la mayor corriente posible.',
            logrado: val => Math.abs(reparto(val.r2, val.r3).it - I_NUDO_MAX) < 1e-9,
            bien: 'Ramas al mínimo: menos resistencia equivalente, más corriente total.' },
          { texto: 'Guarda dos casos con distinta R₂ y la misma corriente total.',
            logrado: (val, guardados) => guardados.some(g => g.r2 !== val.r2 && Math.abs(reparto(g.r2, g.r3).it - reparto(val.r2, val.r3).it) < 1e-9)
              && guardados.some(g => mismo(g, val)),
            bien: 'Otras ramas, la misma resistencia equivalente: la pila no nota la diferencia.' },
        ],
      },
      Object.assign({ id: 'recta-vi', titulo: 'La recta V contra I', pieza: 'ejes',
        invitaciones: [
          { texto: 'Busca la recta más empinada.',
            logrado: val => Math.abs(resistencia(val.m, val.L, 1) - R_ALAMBRE_MAX) < 1e-12,
            bien: 'Nicromo y largo: más voltaje para la misma corriente. La pendiente es R.' },
          { texto: 'Haz que con 4 A el alambre pida menos de 5 V.',
            logrado: val => 4 * resistencia(val.m, val.L, 1) < 5,
            bien: 'Poca pendiente, poca resistencia: alambre corto o un material que conduce mejor.' },
          { texto: 'Guarda dos alambres del mismo material: uno con el triple de resistencia.',
            logrado: (val, guardados) => guardados.some(g => g.m === val.m
              && (Math.abs(resistencia(g.m, g.L, 1) - 3 * resistencia(val.m, val.L, 1)) < 1e-12
                || Math.abs(resistencia(val.m, val.L, 1) - 3 * resistencia(g.m, g.L, 1)) < 1e-12))
              && guardados.some(g => mismo(g, val)),
            bien: 'Triple de largo, triple de resistencia: R crece con el largo.' },
        ] }, ohm.juega),
    ],
    historia: {
      texto: 'Antes de 1800 la electricidad se veía en chispas y descargas breves. Ese año, Alessandro Volta apiló discos de dos metales separados por cartón húmedo y obtuvo, por primera vez, una corriente que duraba. Con fuentes así, Georg Ohm midió en 1827 cómo la corriente dependía del largo y del grosor del alambre.',
      pregunta: '¿Qué cambió cuando la electricidad pudo durar?',
      fuente: { titulo: 'Museo Galileo — La pila de Volta', url: 'https://catalogo.museogalileo.it/approfondimento/Pila.html' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'pila-reostato': ['fem-y-medidores'],
      'dos-ramas': ['kirchhoff'],
      'recta-vi': ['ohm-resistividad'],
    },
    ideas: [corriente, ohm, fem, seriePar, nudos, potencia],
  };
});
