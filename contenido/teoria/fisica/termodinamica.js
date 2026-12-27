/*
 * Teoría de «Termodinámica» (fisica.termodinamica), para 5.º de secundaria y preuniversitario. Rehecha el 3 dic 2026 con
 * el método delegado (docs/metodo/unidad/etapa-delegada.md y lecciones-e10-e11.md; propuesta en
 * docs/etapa14/propuesta-fisica.md; Gerson delegó el criterio y revisa después). Tercera unidad de la rama «Fluidos y
 * calor». Usa el calor y el kelvin de Temperatura y calor, el trabajo y la eficiencia de Trabajo y energía y la presión
 * de Fluidos; todo lo que usa vuelve a ir en Datos.
 *
 * Las seis ideas (cinco ids de antes y `ciclo`, que reemplaza a `cp-cv`; REHECHAS_E6 en nucleo/avance.js, marca
 * prediccionTD):
 *   1 `gas-ideal` «Estado del gas ideal» ........ un cilindro de vidrio con helio, manómetro y termómetro.
 *   2 `trabajo-area` «El trabajo de un gas» ...... el cilindro con una pesa que el gas levanta; el área en el P–V.
 *   3 `primera-ley` «La primera ley» ............. el cilindro sobre una hornilla, con las barras Q, W y ΔU.
 *   4 `cuatro-procesos` «Cuatro procesos del gas»  el cilindro trabado, con pesa o con funda aislante.
 *   5 `ciclo` «Ciclos y eficiencia» .............. el cilindro de un motor con su ciclo en el P–V.
 *   6 `maquina-termica` «Carnot y la segunda ley»  un motor entre una caldera y el aire; una refrigeradora.
 * Objetos: pieza fis-termo (nucleo/kit/piezas/fis-termo.js), dibujos de prueba (data-prueba).
 *
 * Letras (propuesta §5; campo `letras`): P la presión absoluta (aviso en «Lee» 1: en Trabajo y energía y en Temperatura y
 * calor, P era la potencia); V el volumen; T la temperatura en kelvin (T_cal y T_frío las de los focos: T_C y T_F ya eran
 * las lecturas Celsius y Fahrenheit); Q el calor que recibe el gas (Q_cal y Q_frío, las cantidades de un motor); W el
 * trabajo que hace el gas; U y ΔU la energía interna y su cambio; n los moles; R = 8,31 J/(mol·K); c_v y c_p los calores
 * molares; η la eficiencia.
 * Convención de signos (una sola, dicha en cada pantalla donde importa): Q > 0 si el gas recibe calor; W > 0 si el gas se
 *   expande y empuja; ΔU = Q − W. La regla 3 avisa que otros libros usan el trabajo recibido (ΔU = Q + W).
 * COLORES (un color por magnitud, molde §5b; prueba en termodinamica.test.js): P naranja (c-o), V turquesa (c-i), T
 *   carmín (c-h), Q violeta (c-f), como en Gases, Fluidos y Temperatura y calor. W, U, ΔU, n, R, c_v, c_p y η en tinta
 *   (la respuesta en tinta va en negrita). Sin verde: W va junto a P y ΔU junto a T. Donde W y ΔU se dibujan como bloques
 *   (barras de fis-termo, columnas de la mesa 3D) se separan por la forma, sin color nuevo: W macizo y ΔU hueco con rayas
 *   (auditoría del laboratorio, 22 dic 2026).
 * Unidades: P en kPa y V en litros, porque 1 kPa · 1 L = 1 J (el área del diagrama sale en joules). Juliaca a 0,62 atm,
 *   unos 63 kPa, donde el agua hierve a unos 87 °C, como en Gases, Fluidos y Temperatura y calor.
 * Errores: T4, T5, T7, T8, T9, T10, T11 y T14 con respaldo (docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md:
 *   Wattanakasiwich y otros 2013, Meltzer 2001, Loverude 1999, Smith y otros 2015); los TD-* son hipótesis de diseño,
 *   descritos en ese informe («Termodinámica, etapa 14»).
 * Auditoría conceptual (docs/investigacion/encargo-3/A-fisica.md): F13 (U por la temperatura pide gas ideal con cantidad
 *   fija) en la regla 1; F37 (redondear al final, con «unos» o «≈») en los ejemplos; F38 (el «=» de Carnot solo para el
 *   motor ideal; η ≤ techo) en la regla 6.
 */
(function (root, fabrica) {
  // Las escenas de la mesa 3D (Mesa 7) se piden al usarlas: en la app llegan por `requiere` (window.Termo3D).
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../nucleo/termo3d.js') : root.Termo3D));
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, termo3d) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  function azar(sm) {
    let q = (sm * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = arr => arr[Math.floor(r() * arr.length)];
    return r;
  }
  // Opciones de «Ahora tú»: la correcta y tres errores con valor distinto (la app las baraja). Cada siFuera recibe el
  // texto de su alternativa: así la explicación dice exactamente el valor que ese error produce.
  function opciones(correcta, distractores, fmt) {
    const bien = fmt(correcta), vistos = new Set([bien]);
    const ops = [{ id: 'c', texto: bien, correcta: true }];
    for (const d of distractores) {
      if (!d || (d.texto === undefined && !Number.isFinite(d.valor))) continue;
      // Un valor que no se escribe exacto con esos decimales va con «unos»: la opción dice el valor del error (lecciones, 15).
      const t0 = d.texto !== undefined ? d.texto : fmt(d.valor), m = String(t0).replace(/\s/g, '').replace('−', '-').match(/-?\d+(?:,\d+)?/);
      const v = /%$/.test(String(t0)) ? 100 * d.valor : d.valor; // la eficiencia se guarda como fracción y se lee en %
      const t = d.texto === undefined && m && Math.abs(+m[0].replace(',', '.') - v) > 1e-9 * Math.max(1, Math.abs(v)) ? `unos ${t0}` : t0;
      if (vistos.has(t)) continue;
      vistos.add(t);
      ops.push({ id: d.id, texto: t, error: d.error, valor: d.valor, siFuera: typeof d.siFuera === 'function' ? d.siFuera(t) : d.siFuera });
    }
    return ops.slice(0, 4);
  }
  // Ningún distractor a menos del 2 % de la correcta, y todos distintos entre sí con el formato que se ve.
  const lejos = (bien, fmt, ...vs) => vs.every(v => Number.isFinite(v) && Math.abs(v - bien) > 0.02 * Math.abs(bien || 1))
    && new Set([bien, ...vs].map(fmt)).size === vs.length + 1;
  const elegir = fn => { for (let i = 0; i < 4000; i++) { const c = fn(); if (c) return c; } throw new Error('termodinamica: sin caso'); };
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const SEP = '   ·   ';
  const pl = (n, uno, varios) => (n === 1 ? uno : varios); // «1 mol se calienta», «2 mol se calientan»
  const R_ = 8.31;

  // ---- Letras con su color (un color por magnitud) ----
  const c = (col, t) => ({ v: `c-${col}`, t });
  const sub = (b, i) => ({ sub: [b, i] });
  const PP = c('o', 'P'), VV = c('i', 'V'), TT = c('h', 'T'), QQ = c('f', 'Q'), DV = c('i', 'ΔV'), DT = c('h', 'ΔT');
  const TCAL = sub(TT, 'cal'), TFRIO = sub(TT, 'frío'), QCAL = sub(QQ, 'cal'), QFRIO = sub(QQ, 'frío');
  const CV = sub('c', 'v'), CP = sub('c', 'p');
  const neg = l => ({ negrita: [l] });
  const frac = (a, b) => ({ frac: [a, b] });
  const pP = t => c('o', t), pV = t => c('i', t), pT = t => c('h', t), pQ = t => c('f', t);
  const FIG = (datos, estado = {}) => ({ pieza: 'fis-termo', datos, estado });
  const MEDIO = frac('3', '2');

  // ---- Datos de la unidad (contrato, punto 13): herramientas, no el paso hecho ----
  const D = {
    estado: ['Gas ideal: ', PP, ' · ', VV, ' = n · R · ', TT, ', con ', TT, ' en kelvin'],
    R: 'R = 8,31 J/(mol·K)',
    kelvin: 'Temperatura en kelvin = temperatura en °C + 273',
    kpaL: '1 kPa · 1 L = 1 J',
    kpa: '1 kPa = 1000 Pa',
    m3: '1 m³ = 1000 L',
    ml: '1 L = 1000 mL',
    interna: ['Gas monoatómico (helio, neón, argón): U = ', MEDIO, ' · n · R · ', TT],
    juliaca: 'En Juliaca, el aire está a unos 0,62 atm; en Lima, a 1 atm',
    trabajo: ['A presión fija: W = ', PP, ' · ', DV],
    area: 'El trabajo del gas es el área bajo su camino en el diagrama P–V',
    signos: 'Convención: Q > 0 si el gas recibe calor; W > 0 si el gas se expande',
    signosW: 'Convención: W > 0 si el gas se expande; W < 0 si lo comprimen',
    primera: ['Primera ley: ', QQ, ' = ΔU + W'],
    cal: '1 cal ≈ 4,18 J',
    kj: '1 kJ = 1000 J',
    du: ['ΔU = n · ', CV, ' · ', DT, ' en todo proceso'],
    mono: ['Monoatómico: ', CV, ' = 1,5 · R y ', CP, ' = 2,5 · R'],
    diato: ['Diatómico (aire, oxígeno): ', CV, ' = 2,5 · R y ', CP, ' = 3,5 · R'],
    cpcv: [CP, ' − ', CV, ' = R'],
    ciclo: 'En un ciclo, el gas vuelve a su estado: ΔU = 0',
    eta: ['Eficiencia: η = ', frac('W', QCAL)],
    motor: ['Motor: ', QCAL, ' = W + ', QFRIO],
    carnot: ['η = 1 − ', frac(TFRIO, TCAL), ' en el motor ideal (Carnot), con las temperaturas en kelvin'],
    refri: [QCAL, ' = ', QFRIO, ' + W: lo que echa una refrigeradora'],
  };

  // =====================================================================================================================
  // Idea 1: estado del gas ideal. Un cilindro de vidrio con helio, pistón, manómetro (kPa) y termómetro (K); al lado, el
  // punto del gas en el diagrama P–V con su isoterma. En el juego n · R = 1 J/K, así que P · V = T (kPa · L = J). Se
  // reserva: dos cilindros con el mismo helio a 27 °C, de 2 L y de 6 L, tienen la misma energía interna (Predice;
  // TD-TAMANO, T7 de Meltzer 2001 y TD-FALTA).
  // =====================================================================================================================
  const PV_CHICO = { tipo: 'pv', x: { max: 7, paso: 1, cada: 2 }, y: { max: 600, paso: 100, cada: 2 } };
  const P_GAS = val => val.T / val.V;
  const isoterma = T => { const pts = []; for (let v = Math.max(1, T / 600); v <= 7.001; v += 0.25) pts.push([v, T / v]); return pts; };
  const gasJuego = val => FIG({ escena: 'cilindro',
    cil: { V: val.V, P: `P = ${f(P_GAS(val), 1)} kPa`, T: `T = ${f(val.T)} K` },
    panel: Object.assign({}, PV_CHICO, { curvas: [{ puntos: isoterma(val.T) }], puntos: [{ V: val.V, P: P_GAS(val), guias: true }] }) });
  const dosCil = (abajoA, abajoB) => FIG({ escena: 'dos', cils: [
    { V: 2, titulo: 'cilindro A', P: 'P = 150 kPa', T: 'T = 300 K', abajo: abajoA },
    { V: 6, titulo: 'cilindro B', P: 'P = 50 kPa', T: 'T = 300 K', abajo: abajoB }] });

  // Ejemplos de la idea 1. Cuentas rehechas aparte en termodinamica.test.js: 1·8,31·300/10; 27 + 273; 831/(8,31·200);
  // 1,5·100·6; 1,5·2·8,31·100; 200·330/300; 100·30/10; 4·450/300; 2·8,31·300/0,05; 3/0,62; 300·2·3; 300·8,31/(8,31·300);
  // 1,5·0,5·8,31·400; 300·8/6 − 273; 300·270/300. Letras de nivel 3: C, A, E, B, D. Las alternativas se nombran por su valor.
  const EJEMPLOS_GAS = [
    { nivel: 1, titulo: 'La presión de un tanque',
      figura: FIG({ escena: 'cilindro', cil: { V: 5, traba: true, P: 'P = ?', T: 'T = 300 K', abajo: '1 mol en 10 L' } }),
      enunciado: ['Un tanque de 10 L tiene 1 mol de gas a 300 K. ¿Qué presión tiene el gas, en kPa?'],
      datos: [D.estado, D.R, D.kpaL],
      solucion: [{ texto: 'Se despeja la presión:', ecuacion: [PP, ' = ', frac(['n · R · ', TT], VV)] },
        { texto: 'Con el volumen en litros, sale en kPa:', ecuacion: [PP, ' = ', frac('1 · 8,31 · 300', '10'), ' = ', pP('249,3 kPa')] }],
      respuesta: [PP, ' = ', pP('249,3 kPa')] },
    { nivel: 1, titulo: 'Primero, a kelvin',
      enunciado: ['Un gas está a 27 °C. ¿Qué temperatura se pone en P · V = n · R · T?'],
      datos: [D.kelvin],
      solucion: [{ texto: 'La ecuación pide kelvin: se suma 273.', ecuacion: [TT, ' = 27 + 273 = ', pT('300 K')] }],
      respuesta: [TT, ' = ', pT('300 K')] },
    { nivel: 1, titulo: 'Cuánto gas hay',
      enunciado: ['Un gas ocupa 10 L a 83,1 kPa y 200 K. ¿Cuántos moles hay?'],
      datos: [D.estado, D.R, D.kpaL],
      solucion: [{ texto: 'P · V = 83,1 · 10 = 831 J. Se despeja n:', ecuacion: ['n = ', frac([PP, ' · ', VV], ['R · ', TT]), ' = ', frac('831', '8,31 · 200'), ' = ', neg('0,5 mol')] }],
      respuesta: ['n = ', neg('0,5 mol')] },
    { nivel: 1, titulo: 'La energía del helio',
      enunciado: ['Un globo tiene 6 L de helio a 100 kPa. ¿Cuál es la energía interna del helio?'],
      datos: [D.interna, D.estado, D.kpaL],
      solucion: [{ texto: 'n · R · T es lo mismo que P · V, que es 100 · 6 = 600 J:', ecuacion: ['U = ', MEDIO, ' · ', PP, ' · ', VV, ' = 1,5 · 600 = ', neg('900 J')] }],
      respuesta: ['U = ', neg('900 J')] },
    { nivel: 1, titulo: 'Calentar helio',
      enunciado: ['2 mol de helio se calientan de 300 K a 400 K. ¿Cuánto sube su energía interna?'],
      datos: [D.interna, D.R],
      solucion: [{ texto: 'La energía interna sube con la temperatura; el cambio es de 100 K:', ecuacion: ['ΔU = 1,5 · 2 · 8,31 · 100 = ', neg('2493 J')] }],
      respuesta: ['ΔU = ', neg('2493 J')] },
    { nivel: 2, titulo: 'Un tanque rígido al sol',
      enunciado: ['Un tanque rígido tiene gas a 200 kPa y 27 °C. Al sol, el gas llega a 57 °C. ¿Qué presión tiene ahora?'],
      datos: [D.estado, D.kelvin],
      solucion: [
        { texto: 'El volumen y la cantidad no cambian: la presión es proporcional a la temperatura en kelvin, de 300 K a 330 K.' },
        { texto: 'Se multiplica por la razón de temperaturas:', ecuacion: [PP, ' = 200 · ', frac('330', '300'), ' = ', pP('220 kPa')] },
      ],
      respuesta: [PP, ' = ', pP('220 kPa')] },
    { nivel: 2, titulo: 'La jeringa tapada',
      figura: FIG({ escena: 'dos', cils: [{ V: 3, titulo: 'antes', P: 'P = 100 kPa', abajo: '30 mL' }, { V: 1, titulo: 'después', P: 'P = ?', abajo: '10 mL' }] }),
      enunciado: ['Una jeringa tapada tiene 30 mL de aire a 100 kPa. Se empuja el émbolo despacio, sin que cambie la temperatura, hasta 10 mL. ¿Qué presión tiene el aire?'],
      datos: [D.estado],
      solucion: [
        { texto: 'n, R y T no cambian: P · V tampoco. El volumen baja a la tercera parte.' },
        { texto: 'La presión se triplica:', ecuacion: [PP, ' = 100 · ', frac('30', '10'), ' = ', pP('300 kPa')] },
      ],
      respuesta: [PP, ' = ', pP('300 kPa')] },
    { nivel: 2, titulo: 'El pistón libre',
      enunciado: ['Un gas bajo un pistón libre ocupa 4 L a 300 K. Se calienta hasta 450 K y la presión no cambia. ¿Qué volumen ocupa?'],
      datos: [D.estado],
      solucion: [
        { texto: 'Con la presión y la cantidad fijas, el volumen es proporcional a la temperatura en kelvin.' },
        { texto: 'Se multiplica por la razón de temperaturas:', ecuacion: [VV, ' = 4 · ', frac('450', '300'), ' = ', pV('6 L')] },
      ],
      respuesta: [VV, ' = ', pV('6 L')] },
    { nivel: 2, titulo: 'En pascales y metros cúbicos',
      enunciado: ['2 mol de un gas ocupan 0,05 m³ a 300 K. ¿Qué presión tienen, en pascales?'],
      datos: [D.estado, D.R],
      solucion: [
        { texto: 'Con el volumen en m³, la presión sale en pascales (Pa).' },
        { texto: 'Se despeja la presión:', ecuacion: [PP, ' = ', frac('2 · 8,31 · 300', '0,05'), ' = ', pP('99 720 Pa')] },
      ],
      respuesta: [PP, ' = ', pP('99 720 Pa'), ', casi 100 kPa'] },
    { nivel: 2, titulo: 'Un globo que viaja a Juliaca',
      figura: FIG({ escena: 'dos', cils: [{ V: 2, titulo: 'en Lima', P: 'P = 1 atm', abajo: '3 L' }, { V: 3.2, titulo: 'en Juliaca', P: 'P = 0,62 atm', abajo: 'V = ?' }] }),
      enunciado: ['Un globo de 3 L se infla en Lima. Se lleva a Juliaca, a la misma temperatura, y su presión baja hasta igualar la del aire. ¿Qué volumen tiene?'],
      datos: [D.estado, D.juliaca],
      solucion: [
        { texto: 'Con la cantidad y la temperatura fijas, P · V no cambia.' },
        { texto: 'El volumen crece lo que baja la presión:', ecuacion: [VV, ' = 3 · ', frac('1', '0,62'), ' ≈ ', pV('4,84 L')] },
      ],
      respuesta: [VV, ' ≈ ', pV('4,84 L')] },
    { nivel: 3, titulo: 'Doble presión, triple volumen',
      enunciado: ['Un gas ideal está a 300 K. Sin que cambie la cantidad de gas, su presión se duplica y su volumen se triplica. ¿A qué temperatura llega?'],
      alternativas: ['450 K', '600 K', '1800 K', '900 K', '200 K'],
      datos: [D.estado],
      solucion: [
        { texto: 'n · R no cambia: la temperatura es proporcional a P · V, que se multiplica por 2 · 3 = 6.', ecuacion: [TT, ' = 300 · 6 = ', pT('1800 K')] },
        { texto: '450 K multiplica por 3/2 en vez de 2 · 3; 600 K mira solo la presión; 900 K, solo el volumen; 200 K multiplica por 2/3.' },
      ],
      respuesta: [neg('C'), ', ', pT('1800 K')] },
    { nivel: 3, titulo: 'Moles en un balón',
      enunciado: ['Un balón de 8,31 L tiene oxígeno a 300 kPa y 27 °C. ¿Cuántos moles de oxígeno tiene?'],
      alternativas: ['1 mol', 'unos 11,1 mol', '1000 mol', '0,001 mol', 'unos 101 mol'],
      datos: [D.estado, D.R, D.kelvin, D.kpaL],
      solucion: [
        { texto: 'P · V = 300 · 8,31 J, y la temperatura es 300 K:', ecuacion: ['n = ', frac('300 · 8,31', '8,31 · 300'), ' = ', neg('1 mol')] },
        { texto: 'Unos 11,1 mol usan 27 °C sin pasar a kelvin; 1000 mol ponen la presión en Pa con el volumen en L; 0,001 mol ponen el volumen en m³ con la presión en kPa; unos 101 mol usan R = 0,082, que es para atm y litros.' },
      ],
      respuesta: [neg('A'), ', 1 mol'] },
    { nivel: 3, titulo: 'La energía interna del neón',
      enunciado: ['Un tanque tiene 0,5 mol de neón, un gas monoatómico, a 400 K. ¿Cuál es su energía interna?'],
      alternativas: ['1662 J', '4155 J', 'unos 792 J', '3324 J', '2493 J'],
      datos: [D.interna, D.R],
      solucion: [
        { texto: 'Tres medios de n · R · T:', ecuacion: ['U = 1,5 · 0,5 · 8,31 · 400 = ', neg('2493 J')] },
        { texto: '1662 J olvida el 3/2; 4155 J usa 5/2; unos 792 J usa 127 °C en vez de 400 K; 3324 J multiplica por 2.' },
      ],
      respuesta: [neg('E'), ', 2493 J'] },
    { nivel: 3, titulo: 'Calentar con el pistón libre',
      enunciado: ['Un gas ocupa 6 L a 27 °C bajo un pistón libre. ¿A qué temperatura, en °C, ocupará 8 L con la misma presión?'],
      alternativas: ['36 °C', '127 °C', '400 °C', '−48 °C', '20,25 °C'],
      datos: [D.estado, D.kelvin],
      solucion: [
        { texto: 'El volumen es proporcional a la temperatura en kelvin: 27 °C son 300 K.', ecuacion: [TT, ' = 300 · ', frac('8', '6'), ' = 400 K = ', pT('127 °C')] },
        { texto: '36 °C hace la proporción en °C; 400 °C no vuelve a °C; −48 °C invierte la razón; 20,25 °C invierte la razón y usa °C.' },
      ],
      respuesta: [neg('B'), ', ', pT('127 °C')] },
    { nivel: 3, titulo: 'Un neumático en la madrugada',
      enunciado: ['Un neumático tiene aire a 300 kPa de presión absoluta a 27 °C. En una madrugada de Juliaca, el aire de adentro baja a −3 °C sin que cambie su volumen. ¿Qué presión tiene?'],
      alternativas: ['unos −33,3 kPa', 'unos 333,3 kPa', '297 kPa', '270 kPa', '30 kPa'],
      datos: [D.estado, D.kelvin],
      solucion: [
        { texto: 'De 300 K a 270 K, con el volumen fijo:', ecuacion: [PP, ' = 300 · ', frac('270', '300'), ' = ', pP('270 kPa')] },
        { texto: 'Unos −33,3 kPa hacen la proporción en °C; unos 333,3 kPa invierten la razón; 297 kPa restan los 3 grados; 30 kPa es solo lo que baja.' },
      ],
      respuesta: [neg('D'), ', ', pP('270 kPa')] },
  ];

  // Así se resuelve y Ahora tú: la presión con n, R y T en °C; un tanque rígido que se calienta; lo que sube la energía
  // interna del helio. Listas distintas para «Así se resuelve» (resuelto) y «Ahora tú».
  function casoGas(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const n = r.de(resuelto ? [0.5, 2] : [1, 2, 3]), tC = r.de([27, 127, 227]), V = r.de(resuelto ? [10, 20] : [10, 20, 25, 30]);
      const T = tC + 273, bien = n * R_ * T / V, err = [n * R_ * tC / V, R_ * T / V, n * 0.082 * T / V];
      return exacto(bien, 1) && lejos(bien, v => `${f(v, 1)} kPa`, ...err) && { tipo, n, tC, T, V, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const P1 = r.de(resuelto ? [100, 300] : [120, 150, 200, 240]);
      const [tC1, tC2] = r.de(resuelto ? [[27, 87], [127, 327]] : [[27, 177], [27, 327], [127, 227], [27, 117]]);
      const T1 = tC1 + 273, T2 = tC2 + 273, bien = P1 * T2 / T1, err = [P1 * tC2 / tC1, P1 * T1 / T2, P1 * (T2 - T1) / T1];
      return exacto(bien, 1) && lejos(bien, v => `${f(v, 1)} kPa`, ...err) && { tipo, P1, tC1, tC2, T1, T2, bien, err };
    });
    return elegir(() => {
      const n = r.de(resuelto ? [2, 4] : [1, 3, 0.5]), tC1 = r.de([7, 17, 27]), dT = r.de(resuelto ? [40, 80] : [20, 50, 60, 100]);
      const bien = 1.5 * n * R_ * dT, err = [n * R_ * dT, 1.5 * n * R_ * (tC1 + dT + 273), 2.5 * n * R_ * dT];
      return lejos(bien, v => `${f(v, 2)} J`, ...err) && { tipo, n, tC1, tC2: tC1 + dT, dT, bien, err };
    });
  }

  const gasIdeal = {
    id: 'gas-ideal',
    titulo: 'Estado del gas ideal',
    pregunta: '¿Qué relación guardan la presión, el volumen y la temperatura de un gas encerrado?',
    temas: ['Leyes de los gases y ecuación de estado', 'Modelo cinético y energía interna'],
    pieza: 'fis-termo',
    aprendizaje: 'En un gas ideal, P · V = n · R · T con T en kelvin; su energía interna depende solo de la temperatura.',
    actividad: 'Cambiar la temperatura y el volumen de un gas encerrado y leer su manómetro.',
    lee: {
      tarjetas: [
        { titulo: 'Un gas encerrado', texto: ['Un gas encerrado se describe con tres medidas: su presión, ', PP, ', que marca el manómetro; su volumen, ', VV, ', el espacio bajo el pistón; y su temperatura, ', TT, '. Ojo: en esta unidad, P es la presión; en Trabajo y energía era la potencia.'],
          dibujo: FIG({ escena: 'cilindro', cil: { V: 3, P: 'P = 100 kPa', T: 'T = 300 K' } }) },
        { titulo: 'Kelvin, kilopascales y litros', texto: ['La temperatura va en kelvin: se suman 273 a los grados Celsius, así que 27 °C son 300 K. La presión va en kilopascales (kPa) y el volumen en litros (L). Un kPa por un litro es justo un joule.'] },
        { titulo: 'Qué mirar al jugar', texto: ['El cilindro tiene helio. Cambia la temperatura sin tocar el volumen y mira el manómetro. Después deja la temperatura quieta y cambia el volumen. El punto del diagrama de al lado marca la presión y el volumen.'] },
      ],
    },
    ejemplos: EJEMPLOS_GAS,
    juega: {
      pieza: 'fis-termo',
      consigna: 'Un cilindro de vidrio con helio bajo un pistón. Tú eliges su temperatura y su volumen.',
      mision: {
        texto: 'Haz que el manómetro marque 100 kPa con el gas a 400 K.',
        logrado: val => val.T === 400 && Math.abs(P_GAS(val) - 100) < 1e-9,
        bien: 'Listo: 100 kPa a 400 K. Ahora cambia solo el volumen: ¿qué hace la presión?',
        pista: 'Pon la temperatura en 400 K y cambia el volumen de a poco.',
      },
      voz: '¿Qué le pasa a la presión si calientas el gas sin dejarlo crecer?',
      leyenda: [
        { s: PP, t: 'presión del gas en kPa, la del manómetro' },
        { s: VV, t: 'volumen del gas, en litros' },
        { s: TT, t: 'temperatura del gas, en kelvin' },
      ],
      controles: [
        { id: 'T', etiqueta: 'Temperatura del gas, T', color: 'c-h', min: 200, max: 600, paso: 50, inicio: 300, unidad: 'K', decimales: 0 },
        { id: 'V', etiqueta: 'Volumen del gas, V', color: 'c-i', min: 1, max: 6, paso: 0.5, inicio: 3, unidad: 'L', decimales: 1 },
      ],
      dibujo: val => gasJuego(val),
      lectura: val => [PP, ` = ${f(P_GAS(val), 1)} kPa: sube con `, TT, ' y baja con ', VV],
      minimo: 3,
    },
    predice: {
      pregunta: 'Dos cilindros tienen la misma cantidad de helio, los dos a 27 °C. El A mide 2 L y el B, 6 L; por eso sus presiones son distintas. ¿Cuál tiene más energía interna?',
      datos: ['La energía interna del helio es la energía de movimiento de todos sus átomos', 'La temperatura mide la energía de movimiento promedio de cada átomo'],
      opciones: [
        { id: 'c', texto: 'Los dos tienen la misma', correcta: true },
        { id: 'grande', texto: 'El B, porque tiene más espacio', error: 'TD-TAMANO',
          siFuera: 'Es cierto que en el B los átomos tienen más espacio. Pero la energía interna no mide el espacio: mide cuánto se mueven los átomos, y a la misma temperatura se mueven igual.' },
        { id: 'presion', texto: 'El A, porque tiene más presión', error: 'T7',
          siFuera: 'Es cierto que el A tiene el triple de presión: sus átomos chocan más seguido con las paredes. Pero chocan más seguido porque están más juntos, no porque se muevan más rápido.' },
        { id: 'falta', texto: 'No se sabe sin las presiones', error: 'TD-FALTA',
          siFuera: 'Es cierto que las presiones son distintas. Pero no hacen falta: la misma cantidad de helio a la misma temperatura tiene la misma energía de movimiento.' },
      ],
      dibujo: dosCil('2 L', '6 L'),
      revelar: dosCil('U = 450 J', 'U = 450 J'),
      coincide: 'Coincide: la misma cantidad de helio a 300 K tiene la misma energía interna, 450 J, en 2 L o en 6 L.',
    },
    mira: {
      haz: ['Halla cuánto helio hay', 'Halla su energía', 'Caliéntalo a 600 K', 'Míralo en el diagrama'],
      pieza: 'fis-termo',
      datos: { pasos: [
        { escena: 'dos', cils: [{ V: 2, titulo: 'cilindro A', P: 'P = 150 kPa', T: 'T = 300 K', abajo: 'P · V = 300 J' }, { V: 6, titulo: 'cilindro B', P: 'P = 50 kPa', T: 'T = 300 K', abajo: 'P · V = 300 J' }] },
        { escena: 'dos', cils: [{ V: 2, titulo: 'cilindro A', P: 'P = 150 kPa', T: 'T = 300 K', abajo: 'n ≈ 0,12 mol' }, { V: 6, titulo: 'cilindro B', P: 'P = 50 kPa', T: 'T = 300 K', abajo: 'n ≈ 0,12 mol' }] },
        { escena: 'dos', cils: [{ V: 2, titulo: 'cilindro A', P: 'P = 150 kPa', T: 'T = 300 K', abajo: 'U = 450 J' }, { V: 6, titulo: 'cilindro B', P: 'P = 50 kPa', T: 'T = 300 K', abajo: 'U = 450 J' }] },
        { escena: 'dos', cils: [{ V: 6, titulo: 'a 300 K', P: 'P = 50 kPa', T: 'T = 300 K', abajo: 'U = 450 J' }, { V: 6, traba: true, titulo: 'a 600 K', P: 'P = 100 kPa', T: 'T = 600 K', abajo: 'U = 900 J' }] },
        { escena: 'cilindro', cil: { V: 6, P: 'P = 50 kPa', T: 'T = 300 K' }, panel: Object.assign({}, PV_CHICO, { curvas: [{ puntos: isoterma(300) }], puntos: [{ V: 2, P: 150, guias: true }, { V: 6, P: 50, guias: true }] }) },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'En los dos cilindros, la presión por el volumen da lo mismo. Con kPa y litros, ese producto sale en joules.', ecuacion: [PP, ' · ', VV, ' = 150 · 2 = 50 · 6 = 300 J'] },
        { estado: { paso: 1 }, texto: 'Para un gas ideal, P · V es n · R · T, con la temperatura en kelvin: 27 °C son 300 K. Así se halla cuánto helio hay.', ecuacion: ['n = ', frac([PP, ' · ', VV], ['R · ', TT]), ' = ', frac('300', '8,31 · 300'), ' ≈ 0,12 mol'] },
        { estado: { paso: 2 }, texto: 'La energía interna del helio es la energía de movimiento de sus átomos: tres medios de n · R · T. Solo mira la cantidad y la temperatura.', ecuacion: ['U = ', MEDIO, ' · n · R · ', TT, ' = 1,5 · 300 = 450 J'] },
        { estado: { paso: 3 }, texto: 'Si el mismo gas se calienta a 600 K sin cambiar de volumen, la presión se duplica y la energía interna también.', ecuacion: [PP, ' = 50 · ', frac('600', '300'), ' = 100 kPa', SEP, 'U = 900 J'] },
        { estado: { paso: 4 }, texto: 'En el diagrama de al lado, todos los estados a 300 K están en una misma curva: si el volumen crece, la presión baja.', ecuacion: [PP, ' · ', VV, ' = 300 J en toda la curva'] },
      ],
    },
    regla: {
      texto: 'En un gas ideal, la presión por el volumen es igual a los moles por R y por la temperatura en kelvin; R vale 8,31 J/(mol·K); con kPa y litros, todo sale en joules. La energía interna de un gas monoatómico, como el helio, es tres medios de ese producto: depende solo de la temperatura.',
      ecuacion: [PP, ' · ', VV, ' = n · R · ', TT, SEP, 'U = ', MEDIO, ' · n · R · ', TT],
      condicion: 'el gas está en equilibrio y su cantidad no cambia; para U, además, el gas es monoatómico.',
      voz: 'Misma temperatura, misma energía interna.',
      dibujo: dosCil('U = 450 J', 'U = 450 J'),
    },
    mundo: {
      hecho: 'El globo meteorológico se hincha hasta reventar',
      parrafos: [
        'Cada día, en muchas ciudades del mundo, se suelta un globo de látex con helio o hidrógeno. Lleva colgada una radiosonda, un aparato que mide la temperatura, la humedad y la presión del aire. El globo sale con metro y medio de ancho y revienta a más de 30 km de altura, cuando ya mide de 6 a 8 metros.',
        ['Arriba, la presión del aire es mucho menor que junto al suelo. El gas del globo crece hasta igualarla, y como su cantidad no cambia:',
          { linea: [PP, ' · ', VV, ' = n · R · ', TT] },
          'con mucha menos presión, el volumen crece varias veces, aunque allá arriba haga más frío.'],
      ],
      pregunta: {
        texto: 'Un globo tiene 4 m³ de helio a 100 kPa y 300 K. Sube hasta donde su gas queda a 25 kPa y 225 K. ¿Qué volumen tiene allí?',
        opciones: [
          { id: 'c', texto: '12 m³', correcta: true },
          { id: 'sin-t', texto: '16 m³', error: 'TD-UNA-VAR',
            siFuera: 'Es cierto que la presión baja a la cuarta parte y eso cuadruplica el volumen. Pero el helio también se enfría, de 300 K a 225 K, y eso lo achica un poco.' },
          { id: 'inversa', texto: '0,75 m³', error: 'TD-INVERSA',
            siFuera: 'Es cierto que hay que usar la razón de presiones y la de temperaturas. Pero si la presión baja, el volumen crece: la razón de presiones va al revés.' },
        ],
        porque: 'La presión baja a la cuarta parte: el volumen se multiplica por 4. La temperatura baja a 3/4: se multiplica por 0,75. Queda 4 · 4 · 0,75 = 12 m³.',
      },
      fuente: 'NOAA National Weather Service, «Radiosonde Observations» (globo de 1,5 m al salir; revienta con 6 a 8 m, sobre los 30 km).',
    },
    resuelve: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm + 900), q = casoGas(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un tanque de ${f(q.V)} L tiene ${f(q.n)} mol de gas a ${f(q.tC)} °C. ¿Qué presión tiene el gas, en kPa?`],
            datos: [D.estado, D.R, D.kelvin, D.kpaL],
            pasos: [
              { tipo: 'pide', texto: ['Piden la presión ', PP, ', en kPa.'] },
              { tipo: 'datos', texto: `${f(q.n)} mol, ${f(q.V)} L y ${f(q.tC)} °C, que son ${f(q.T)} K.` },
              { tipo: 'regla', texto: 'Se despeja la presión de la ecuación del gas ideal; con litros, sale en kPa.', ecuacion: [PP, ' = ', frac(['n · R · ', TT], VV)] },
              { tipo: 'cuentas', texto: 'Se reemplaza, con la temperatura en kelvin:', ecuacion: [PP, ' = ', frac(`${f(q.n)} · 8,31 · ${f(q.T)}`, f(q.V)), ' = ', pP(`${f(q.bien, 1)} kPa`)] },
              { tipo: 'sentido', texto: `Del orden de la presión del aire, unos 100 kPa: un tanque común. Con ${f(q.tC)} °C en vez de kelvin habría salido mucho menos.` },
            ],
            respuesta: [PP, ' = ', pP(`${f(q.bien, 1)} kPa`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un tanque rígido tiene gas a ${f(q.P1)} kPa y ${f(q.tC1)} °C. Se calienta hasta ${f(q.tC2)} °C. ¿Qué presión tiene ahora?`],
            datos: [D.estado, D.kelvin],
            pasos: [
              { tipo: 'pide', texto: ['Piden la presión ', PP, ' después de calentar.'] },
              { tipo: 'datos', texto: `${f(q.P1)} kPa a ${f(q.T1)} K; después, ${f(q.T2)} K. El volumen y la cantidad no cambian.` },
              { tipo: 'regla', texto: 'Con V y n fijos, la presión es proporcional a la temperatura en kelvin.', ecuacion: [frac(sub(PP, '2'), sub(PP, '1')), ' = ', frac(sub(TT, '2'), sub(TT, '1'))] },
              { tipo: 'cuentas', texto: 'Se multiplica por la razón de temperaturas:', ecuacion: [PP, ` = ${f(q.P1)} · `, frac(f(q.T2), f(q.T1)), ' = ', pP(`${f(q.bien, 1)} kPa`)] },
              { tipo: 'sentido', texto: 'Más que antes: el gas se calentó en un tanque que no crece.' },
            ],
            respuesta: [PP, ' = ', pP(`${f(q.bien, 1)} kPa`)],
          };
        }
        return {
          enunciado: [`${f(q.n)} mol de helio ${pl(q.n, 'se calienta', 'se calientan')} de ${f(q.tC1)} °C a ${f(q.tC2)} °C. ¿Cuánto sube su energía interna?`],
          datos: [D.interna, D.R],
          pasos: [
            { tipo: 'pide', texto: 'Piden cuánto sube la energía interna, ΔU.' },
            { tipo: 'datos', texto: `${f(q.n)} mol de helio, que es monoatómico; sube ${f(q.dT)} °C, que son ${f(q.dT)} K de cambio.` },
            { tipo: 'regla', texto: 'U depende solo de la temperatura: su cambio es tres medios de n · R por el cambio de temperatura.', ecuacion: ['ΔU = ', MEDIO, ' · n · R · ', DT] },
            { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [`ΔU = 1,5 · ${f(q.n)} · 8,31 · ${f(q.dT)} = `, neg(`${f(q.bien, 2)} J`)] },
            { tipo: 'sentido', texto: 'Un cambio de grados Celsius es el mismo en kelvin: no hace falta sumar 273.' },
          ],
          respuesta: ['ΔU = ', neg(`${f(q.bien, 2)} J`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm), q = casoGas((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un tanque de ${f(q.V)} L tiene ${f(q.n)} mol de gas a ${f(q.tC)} °C. ¿Qué presión tiene, en kPa?`],
            datos: [D.estado, D.R, D.kelvin, D.kpaL],
            opciones: opciones(q.bien, [
              { id: 'celsius', valor: q.err[0], error: 'TD-CELSIUS', siFuera: t => `Despejar la presión está bien, pero la ecuación pide kelvin: ${f(q.tC)} °C son ${f(q.T)} K. Con °C sale ${t}.` },
              { id: 'sin-n', valor: q.err[1], error: 'TD-MOLES', siFuera: t => `Usar R y la temperatura en kelvin está bien, pero falta multiplicar por los ${f(q.n)} mol. Sin n sale ${t}.` },
              { id: 'atm', valor: q.err[2], error: 'TD-R', siFuera: t => `Despejar la presión está bien, pero R = 0,082 da atmósferas, no kPa. Con 0,082 sale ${t}.` },
            ], v => `${f(v, 1)} kPa`),
            solucion: { texto: `Con ${f(q.T)} K:`, ecuacion: [PP, ` = ${f(q.n)} · 8,31 · ${f(q.T)} / ${f(q.V)} = `, pP(`${f(q.bien, 1)} kPa`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un tanque rígido tiene gas a ${f(q.P1)} kPa y ${f(q.tC1)} °C. Se calienta hasta ${f(q.tC2)} °C. ¿Qué presión tiene ahora?`],
            datos: [D.estado, D.kelvin],
            opciones: opciones(q.bien, [
              { id: 'celsius', valor: q.err[0], error: 'TD-CELSIUS', siFuera: t => `Usar la razón de temperaturas está bien, pero en kelvin: ${f(q.T2)} K entre ${f(q.T1)} K. Con °C sale ${t}.` },
              { id: 'inversa', valor: q.err[1], error: 'TD-INVERSA', siFuera: t => `Usar la razón de temperaturas está bien, pero al revés: si el gas se calienta, la presión sube. Invertida sale ${t}.` },
              { id: 'cambio', valor: q.err[2], error: 'TD-CAMBIO', siFuera: t => `La proporción está bien, pero ${t} es solo lo que sube la presión, no la presión que queda.` },
            ], v => `${f(v, 1)} kPa`),
            solucion: { texto: `De ${f(q.T1)} K a ${f(q.T2)} K, con el volumen fijo:`, ecuacion: [PP, ` = ${f(q.P1)} · ${f(q.T2)} / ${f(q.T1)} = `, pP(`${f(q.bien, 1)} kPa`)] },
          };
        }
        return {
          pregunta: [`${f(q.n)} mol de helio ${pl(q.n, 'se calienta', 'se calientan')} de ${f(q.tC1)} °C a ${f(q.tC2)} °C. ¿Cuánto sube su energía interna?`],
          datos: [D.interna, D.R],
          opciones: opciones(q.bien, [
            { id: 'sin-32', valor: q.err[0], error: 'TD-SIN-32', siFuera: t => `Usar n, R y el cambio de temperatura está bien, pero falta el 3/2 del gas monoatómico. Sin él sale ${t}.` },
            { id: 'final', valor: q.err[1], error: 'TD-FINAL', siFuera: t => `El 3/2 está bien, pero va el cambio, ${f(q.dT)} K, no la temperatura final. Con ${f(q.tC2 + 273)} K sale ${t}.` },
            { id: 'cp', valor: q.err[2], error: 'TD-CP', siFuera: t => `Usar el cambio de temperatura está bien, pero la energía interna lleva 3/2, no 5/2. Con 5/2 sale ${t}.` },
          ], v => `${f(v, 2)} J`),
          solucion: { texto: `Tres medios de n · R por el cambio, ${f(q.dT)} K:`, ecuacion: [`ΔU = 1,5 · ${f(q.n)} · 8,31 · ${f(q.dT)} = `, neg(`${f(q.bien, 2)} J`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 2: el trabajo de un gas. El cilindro con una pesa que fija la presión; el gas empieza en 3 L y se expande (o se
  // comprime) hasta el volumen que se elige; al lado, el área bajo el camino en el diagrama P–V. Se reserva: dos caminos
  // entre los mismos estados hacen trabajos distintos (Predice; T5 de Meltzer 2001, TD-ORDEN y TD-T). El juego solo tiene
  // caminos a presión fija.
  // =====================================================================================================================
  const PV_TRAB = { tipo: 'pv', x: { max: 7, paso: 1, cada: 2 }, y: { max: 400, paso: 100, cada: 2 } };
  const W_JUEGO = val => val.P * (val.V - 3);
  function trabajoJuego(val) {
    const W = W_JUEGO(val), mueve = Math.abs(val.V - 3) > 1e-9;
    const tramo = [[3, val.P], [val.V, val.P]];
    return FIG({ escena: 'cilindro',
      cil: { V: val.V, pesa: true, P: `P = ${f(val.P)} kPa`, W: mueve ? { texto: `W = ${f(W)} J`, baja: W < 0 } : undefined },
      panel: Object.assign({}, PV_TRAB, { areas: mueve ? [{ puntos: tramo, negativa: W < 0 }] : [], caminos: mueve ? [{ puntos: tramo }] : [],
        puntos: [{ V: 3, P: val.P, abierto: true }, { V: val.V, P: val.P }] }) });
  }
  const EJE_PV = { x: { max: 8, paso: 1 }, y: { max: 400, paso: 100 } };
  const PV = datos => FIG(Object.assign({ escena: 'pv' }, EJE_PV, datos));
  const P12 = [{ V: 2, P: 100, rotulo: '1', lado: 'izq' }, { V: 6, P: 300, rotulo: '2' }];
  const CAM_A = { puntos: [[2, 100], [2, 300], [6, 300]], rotulo: 'A', en: [4, 300] };
  const CAM_B = { puntos: [[2, 100], [6, 100], [6, 300]], punteado: true, rotulo: 'B', en: [4, 100] };
  const dosCaminos = conAreas => PV({ caminos: [CAM_A, CAM_B], puntos: P12,
    areas: conAreas ? [{ puntos: [[2, 300], [6, 300]], rotulo: 'W_{A} = 1200 J', en: [4, 210] }, { puntos: [[2, 100], [6, 100]], rotulo: 'W_{B} = 400 J', en: [4, 38] }] : [] });

  // Ejemplos de la idea 2. Cuentas rehechas aparte en termodinamica.test.js: 200·3; 150·(2 − 6); 0; 2·10⁵·0,003; 300·3;
  // (100 + 300)/2·2; 200·2 + 100·1; 300·3 − 100·3; 3 + 500/250; 120·(0,01·0,2·1000); 400·2; −(100 + 300)/2·4; 900/0,003;
  // 200·4 − 200·4; 60·0,02. Letras de nivel 3: B, D, A, E, C.
  const EJEMPLOS_TRABAJO = [
    { nivel: 1, titulo: 'A presión fija',
      enunciado: ['Un gas a 200 kPa se expande de 2 L a 5 L. ¿Cuánto trabajo hace?'],
      datos: [D.trabajo, D.kpaL],
      solucion: [{ texto: 'El volumen crece 3 L con la presión fija:', ecuacion: ['W = ', PP, ' · ', DV, ' = 200 · 3 = ', neg('600 J')] }],
      respuesta: ['W = ', neg('600 J')] },
    { nivel: 1, titulo: 'Un gas que se comprime',
      enunciado: ['Un gas a 150 kPa se comprime de 6 L a 2 L. ¿Cuánto trabajo hace el gas?'],
      datos: [D.trabajo, D.kpaL, D.signosW],
      solucion: [{ texto: 'El cambio de volumen es final menos inicial, y sale negativo:', ecuacion: ['W = 150 · (2 − 6) = ', neg('−600 J')] }],
      respuesta: ['W = ', neg('−600 J'), ': el gas recibe trabajo'] },
    { nivel: 1, titulo: 'Sin moverse',
      enunciado: ['Un gas en un tanque rígido se calienta y pasa de 100 kPa a 300 kPa. ¿Cuánto trabajo hace?'],
      datos: [D.area],
      solucion: [{ texto: 'El volumen no cambia: el camino es vertical en el diagrama y no deja área debajo.', ecuacion: ['W = ', neg('0 J')] }],
      respuesta: ['W = ', neg('0 J')] },
    { nivel: 1, titulo: 'Pascales y metros cúbicos',
      enunciado: ['Un gas a 200 000 Pa se expande 0,003 m³ con la presión fija. ¿Cuánto trabajo hace?'],
      datos: [D.trabajo],
      solucion: [{ texto: 'Pa por m³ también da joules:', ecuacion: ['W = 200 000 · 0,003 = ', neg('600 J')] }],
      respuesta: ['W = ', neg('600 J')] },
    { nivel: 1, titulo: 'El área de un rectángulo',
      figura: PV({ caminos: [{ puntos: [[1, 300], [4, 300]] }], areas: [{ puntos: [[1, 300], [4, 300]], rotulo: 'W = ?', en: [2.5, 150] }], puntos: [{ V: 1, P: 300, abierto: true }, { V: 4, P: 300 }] }),
      enunciado: ['En el diagrama, el gas va de 1 L a 4 L a 300 kPa. ¿Cuánto trabajo hace?'],
      datos: [D.area, D.kpaL],
      solucion: [{ texto: 'El área bajo el camino es un rectángulo de 3 L de base y 300 kPa de alto:', ecuacion: ['W = 300 · 3 = ', neg('900 J')] }],
      respuesta: ['W = ', neg('900 J')] },
    { nivel: 2, titulo: 'Un trapecio',
      figura: PV({ caminos: [{ puntos: [[2, 100], [4, 300]] }], areas: [{ puntos: [[2, 100], [4, 300]], rotulo: 'W = ?', en: [3, 70] }], puntos: [{ V: 2, P: 100, abierto: true }, { V: 4, P: 300 }] }),
      enunciado: ['Un gas pasa de 2 L y 100 kPa a 4 L y 300 kPa por una recta del diagrama P–V. ¿Cuánto trabajo hace?'],
      datos: [D.area, D.kpaL],
      solucion: [
        { texto: 'El área bajo la recta es un trapecio: la base es el cambio de volumen, 2 L, y los lados son las dos presiones.' },
        { texto: 'Base por la presión media:', ecuacion: ['W = ', frac('100 + 300', '2'), ' · 2 = ', neg('400 J')] },
      ],
      respuesta: ['W = ', neg('400 J')] },
    { nivel: 2, titulo: 'Dos tramos',
      enunciado: ['Un gas se expande de 1 L a 3 L a 200 kPa y después de 3 L a 4 L a 100 kPa. ¿Cuánto trabajo hace en total?'],
      datos: [D.trabajo, D.kpaL],
      solucion: [
        { texto: 'Cada tramo a presión fija aporta su rectángulo:', ecuacion: ['200 · 2 = 400 J', SEP, '100 · 1 = 100 J'] },
        { texto: 'Se suman:', ecuacion: ['W = 400 + 100 = ', neg('500 J')] },
      ],
      respuesta: ['W = ', neg('500 J')] },
    { nivel: 2, titulo: 'Ida y vuelta',
      enunciado: ['Un gas se expande de 2 L a 5 L a 300 kPa. Después se enfría con el volumen fijo hasta 100 kPa y, a esa presión, se comprime de 5 L a 2 L. ¿Cuánto trabajo hace en total?'],
      datos: [D.trabajo, D.kpaL, D.signosW],
      solucion: [
        { texto: 'La ida hace trabajo positivo; la vuelta, negativo:', ecuacion: ['300 · 3 = 900 J', SEP, '100 · (−3) = −300 J'] },
        { texto: 'Se suman con su signo:', ecuacion: ['W = 900 − 300 = ', neg('600 J')] },
      ],
      respuesta: ['W = ', neg('600 J')] },
    { nivel: 2, titulo: 'Qué volumen final',
      enunciado: ['Un gas a 250 kPa empieza en 3 L y hace 500 J de trabajo al expandirse con la presión fija. ¿Qué volumen final tiene?'],
      datos: [D.trabajo, D.kpaL],
      solucion: [
        { texto: 'Se despeja cuánto crece el volumen:', ecuacion: [DV, ' = ', frac('500', '250'), ' = 2 L'] },
        { texto: 'Se suma al volumen inicial:', ecuacion: [VV, ' = 3 + 2 = ', pV('5 L')] },
      ],
      respuesta: [VV, ' = ', pV('5 L')] },
    { nivel: 2, titulo: 'El pistón que sube',
      enunciado: ['El pistón de un cilindro tiene 0,01 m² de área y sube 20 cm mientras el gas está a 120 kPa. ¿Cuánto trabajo hace el gas?'],
      datos: [D.trabajo, D.m3, D.kpaL],
      solucion: [
        { texto: 'El volumen crece el área por la subida: 0,01 · 0,2 = 0,002 m³, que son 2 L.' },
        { texto: 'Con kPa y litros:', ecuacion: ['W = 120 · 2 = ', neg('240 J')] },
      ],
      respuesta: ['W = ', neg('240 J')] },
    { nivel: 3, titulo: 'Primero sube la presión',
      enunciado: ['Un gas va de 1 L y 100 kPa a 3 L y 400 kPa: primero sube la presión con el volumen fijo y después se expande. ¿Cuánto trabajo hace?'],
      alternativas: ['200 J', '800 J', '500 J', '1200 J', '600 J'],
      datos: [D.area, D.kpaL],
      solucion: [
        { texto: 'Subir la presión sin cambiar el volumen no hace trabajo. Después se expande 2 L a 400 kPa:', ecuacion: ['W = 400 · 2 = ', neg('800 J')] },
        { texto: '200 J usa 100 kPa, que es el otro orden; 500 J es el trapecio de la recta; 1200 J usa el volumen final, 3 L; 600 J multiplica el cambio de presión por el de volumen.' },
      ],
      respuesta: [neg('B'), ', 800 J'] },
    { nivel: 3, titulo: 'Una compresión en recta',
      enunciado: ['Un gas se comprime por una recta del diagrama P–V, de 6 L y 100 kPa a 2 L y 300 kPa. ¿Cuánto trabajo hace el gas?'],
      alternativas: ['800 J', '−1200 J', '−400 J', '−800 J', '−1600 J'],
      datos: [D.area, D.kpaL, D.signosW],
      solucion: [
        { texto: 'El área bajo la recta es un trapecio, y el gas se comprime: el trabajo es negativo.', ecuacion: ['W = −', frac('100 + 300', '2'), ' · 4 = ', neg('−800 J')] },
        { texto: '800 J olvida el signo; −1200 J usa solo 300 kPa; −400 J usa solo 100 kPa; −1600 J suma las presiones sin dividir entre 2.' },
      ],
      respuesta: [neg('D'), ', −800 J'] },
    { nivel: 3, titulo: 'Hallar la presión',
      enunciado: ['Un gas se expande con la presión fija de 0,002 m³ a 0,005 m³ y hace 900 J de trabajo. ¿A qué presión estaba?'],
      alternativas: ['300 kPa', '180 kPa', 'unos 128,6 kPa', '450 kPa', '900 kPa'],
      datos: [D.trabajo, D.m3, D.kpaL],
      solucion: [
        { texto: 'El volumen crece 0,003 m³, que son 3 L:', ecuacion: [PP, ' = ', frac('900', '3'), ' = ', pP('300 kPa')] },
        { texto: '180 kPa divide entre el volumen final, 5 L; unos 128,6 kPa divide entre la suma, 7 L; 450 kPa divide entre el volumen inicial; 900 kPa no divide entre el cambio de volumen.' },
      ],
      respuesta: [neg('A'), ', ', pP('300 kPa')] },
    { nivel: 3, titulo: 'Por el mismo camino',
      enunciado: ['Un gas se expande de 2 L a 6 L a 200 kPa y vuelve de 6 L a 2 L por el mismo camino, a 200 kPa. ¿Cuánto trabajo hace en la ida y la vuelta?'],
      alternativas: ['1600 J', '800 J', '−800 J', '400 J', '0 J'],
      datos: [D.trabajo, D.kpaL, D.signosW],
      solucion: [
        { texto: 'La ida hace 200 · 4 = 800 J y la vuelta, por el mismo camino, 200 · (−4) = −800 J:', ecuacion: ['W = 800 − 800 = ', neg('0 J')] },
        { texto: '1600 J suma las dos áreas como positivas; 800 J es solo la ida; −800 J es solo la vuelta; 400 J divide entre 2.' },
      ],
      respuesta: [neg('E'), ', 0 J'] },
    { nivel: 3, titulo: 'Una jeringa',
      enunciado: ['Se tira del émbolo de una jeringa tapada y el aire de adentro pasa de 10 mL a 30 mL, con una presión media de 60 kPa. ¿Cuánto trabajo hace el aire?'],
      alternativas: ['1200 J', '1,8 J', '1,2 J', '0,6 J', '−1,2 J'],
      datos: [D.trabajo, D.ml, D.kpaL],
      solucion: [
        { texto: 'El volumen crece 20 mL, que son 0,02 L:', ecuacion: ['W = 60 · 0,02 = ', neg('1,2 J')] },
        { texto: '1200 J usa los mL como si fueran litros; 1,8 J usa el volumen final; 0,6 J usa el inicial; −1,2 J cambia el signo, pero el aire se expande.' },
      ],
      respuesta: [neg('C'), ', 1,2 J'] },
  ];

  // Así se resuelve y Ahora tú: el trabajo a presión fija (expansión o compresión); un camino en dos tramos; un camino en
  // recta (trapecio).
  function casoTrabajo(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const P = r.de(resuelto ? [120, 250] : [100, 150, 200, 300]), Vi = r.ent(1, 7), Vf = r.ent(1, 7);
      const bien = P * (Vf - Vi), err = [P * Vf, -bien, P * (Vf + Vi)];
      return Vi !== Vf && lejos(bien, v => `${f(v)} J`, ...err) && { tipo, P, Vi, Vf, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const P1 = r.de([100, 150, 200]), P2 = P1 + r.de([100, 150, 200]), V1 = r.ent(1, 3), V2 = V1 + r.ent(2, 4), primero = r.de(['presion', 'volumen']);
      const dV = V2 - V1, bien = (primero === 'presion' ? P2 : P1) * dV, otro = (primero === 'presion' ? P1 : P2) * dV;
      const err = [otro, (P1 + P2) / 2 * dV, (P2 - P1) * dV];
      return (resuelto ? primero === 'presion' : true) && lejos(bien, v => `${f(v)} J`, ...err) && { tipo, P1, P2, V1, V2, dV, primero, bien, err };
    });
    return elegir(() => {
      const P1 = r.de(resuelto ? [100, 200] : [100, 150, 300]), P2 = r.de(resuelto ? [300, 400] : [200, 250, 400]), V1 = r.ent(1, 3), V2 = V1 + r.ent(2, 4);
      const dV = V2 - V1, bien = (P1 + P2) / 2 * dV, err = [Math.max(P1, P2) * dV, Math.min(P1, P2) * dV, Math.abs(P2 - P1) / 2 * dV];
      return P1 !== P2 && lejos(bien, v => `${f(v)} J`, ...err) && { tipo, P1, P2, V1, V2, dV, bien, err };
    });
  }
  const figTrabajo = q => q.tipo === 0
    ? PV({ caminos: [{ puntos: [[q.Vi, q.P], [q.Vf, q.P]] }], puntos: [{ V: q.Vi, P: q.P, abierto: true }, { V: q.Vf, P: q.P }] })
    : q.tipo === 1
      ? PV({ caminos: [{ puntos: q.primero === 'presion' ? [[q.V1, q.P1], [q.V1, q.P2], [q.V2, q.P2]] : [[q.V1, q.P1], [q.V2, q.P1], [q.V2, q.P2]] }], puntos: [{ V: q.V1, P: q.P1, abierto: true }, { V: q.V2, P: q.P2 }] })
      : PV({ caminos: [{ puntos: [[q.V1, q.P1], [q.V2, q.P2]] }], puntos: [{ V: q.V1, P: q.P1, abierto: true }, { V: q.V2, P: q.P2 }] });
  const ordenTexto = q => q.primero === 'presion' ? `primero sube la presión hasta ${f(q.P2)} kPa con el volumen fijo y después se expande` : `primero se expande a ${f(q.P1)} kPa y después sube la presión con el volumen fijo`;

  const trabajo = {
    id: 'trabajo-area',
    titulo: 'El trabajo de un gas',
    pregunta: '¿Cuánto trabajo hace un gas cuando se expande?',
    temas: ['Procesos y diagrama P-V'],
    pieza: 'fis-termo',
    aprendizaje: 'El gas que se expande hace trabajo: es el área bajo su camino en el diagrama P–V, y a presión fija vale P · ΔV.',
    actividad: 'Dejar que un gas levante una pesa y mirar el área que barre en el diagrama.',
    lee: {
      tarjetas: [
        { titulo: 'El gas empuja', texto: ['Cuando un gas se expande, empuja el pistón y puede levantar una pesa: hace trabajo, W, como una fuerza que mueve algo. W es positivo si el gas se expande y negativo si el pistón lo comprime.'],
          dibujo: FIG({ escena: 'cilindro', cil: { V: 4, pesa: true, P: 'P = 200 kPa', W: { texto: 'W > 0' } } }) },
        { titulo: 'El diagrama P–V', texto: ['En el diagrama P–V, cada punto es un estado del gas: su volumen en el eje horizontal y su presión en el vertical. Cuando el gas cambia, el punto recorre un camino, y bajo ese camino queda una zona.'] },
        { titulo: 'Qué mirar al jugar', texto: ['El gas empieza en 3 L. La pesa fija la presión. Cambia la pesa y el volumen final, y mira la zona sombreada bajo el camino y el trabajo que hace el gas.'] },
      ],
    },
    ejemplos: EJEMPLOS_TRABAJO,
    juega: {
      pieza: 'fis-termo',
      consigna: 'El gas empieza en 3 L bajo un pistón con una pesa. Tú eliges la pesa y hasta dónde llega el volumen.',
      mision: {
        texto: 'Haz que el gas haga 600 J de trabajo al subir la pesa.',
        logrado: val => Math.abs(W_JUEGO(val) - 600) < 1e-9,
        bien: 'Listo: 600 J. ¿Hay otra pesa y otro volumen que den lo mismo?',
        pista: 'Más pesa o más recorrido dan más trabajo. Prueba con 200 kPa.',
      },
      voz: '¿Qué da más trabajo: más pesa o más recorrido?',
      leyenda: [
        { s: PP, t: 'presión del gas; la fija la pesa' },
        { s: VV, t: 'volumen del gas, en litros' },
        { s: 'W', t: 'trabajo que hace el gas al empujar' },
      ],
      controles: [
        { id: 'P', etiqueta: 'Presión que fija la pesa, P', color: 'c-o', min: 100, max: 300, paso: 50, inicio: 100, unidad: 'kPa', decimales: 0 },
        { id: 'V', etiqueta: 'Volumen final, V', color: 'c-i', min: 1, max: 6, paso: 0.5, inicio: 4, unidad: 'L', decimales: 1 },
      ],
      dibujo: val => trabajoJuego(val),
      lectura: val => ['W = ', PP, ' · ', DV, ` = ${f(W_JUEGO(val))} J`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un gas pasa de 2 L y 100 kPa a 6 L y 300 kPa. Camino A: primero sube la presión y después se expande. Camino B: primero se expande y después sube la presión. ¿En cuál hace más trabajo?',
      datos: ['Mientras el volumen no cambia, el gas no mueve el pistón', 'Al expandirse con la presión fija, el trabajo es la presión por lo que crece el volumen', D.kpaL],
      opciones: [
        { id: 'c', texto: 'En el camino A', correcta: true },
        { id: 'igual', texto: 'En los dos igual: empiezan y terminan en el mismo estado', error: 'T5',
          siFuera: 'Es cierto que los dos caminos unen los mismos estados. Pero el trabajo depende de con qué presión se expande el gas: en A empuja con 300 kPa y en B, con 100 kPa.' },
        { id: 'b', texto: 'En el camino B', error: 'TD-ORDEN',
          siFuera: 'Es cierto que en B el gas se expande primero. Pero lo hace con la presión baja, 100 kPa: empuja menos fuerte en el mismo tramo de volumen.' },
        { id: 'ninguno', texto: 'En ninguno: cambia la temperatura', error: 'TD-T',
          siFuera: 'Es cierto que la temperatura cambia en los dos. Pero el trabajo es el empuje del gas mientras crece su volumen, y en los dos crece 4 L.' },
      ],
      dibujo: dosCaminos(false),
      revelar: dosCaminos(true),
      coincide: 'Coincide: en A el gas se expande con 300 kPa y hace 300 · 4 = 1200 J; en B, con 100 kPa, solo 400 J.',
    },
    mira: {
      haz: ['Expándelo a 300 kPa', 'Prueba el camino B', 'Comprime el gas', 'Cambia la presión'],
      pieza: 'fis-termo',
      datos: { pasos: [
        { escena: 'pv', x: EJE_PV.x, y: EJE_PV.y, caminos: [{ puntos: [[2, 100], [2, 300]] }], puntos: P12 },
        { escena: 'pv', x: EJE_PV.x, y: EJE_PV.y, caminos: [CAM_A], puntos: P12, areas: [{ puntos: [[2, 300], [6, 300]], rotulo: 'W_{A} = 1200 J', en: [4, 150] }] },
        { escena: 'pv', x: EJE_PV.x, y: EJE_PV.y, caminos: [CAM_B], puntos: P12, areas: [{ puntos: [[2, 100], [6, 100]], rotulo: 'W_{B} = 400 J', en: [4, 50] }] },
        { escena: 'pv', x: EJE_PV.x, y: EJE_PV.y, caminos: [{ puntos: [[6, 100], [2, 100]] }], puntos: [{ V: 6, P: 100, abierto: true }, { V: 2, P: 100 }], areas: [{ puntos: [[6, 100], [2, 100]], negativa: true, rotulo: 'W = −400 J', en: [4, 50] }] },
        { escena: 'pv', x: EJE_PV.x, y: EJE_PV.y, caminos: [{ puntos: [[2, 100], [6, 300]] }], puntos: P12, areas: [{ puntos: [[2, 100], [6, 300]], rotulo: 'W = 800 J', en: [4, 90] }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'En A, el primer tramo es vertical: sube la presión pero el volumen no cambia. El gas no mueve el pistón y no hace trabajo.', ecuacion: ['W = ', PP, ' · 0 = 0 J'] },
        { estado: { paso: 1 }, texto: 'Después se expande de 2 L a 6 L con 300 kPa. El trabajo es el área del rectángulo bajo ese tramo.', ecuacion: [sub('W', 'A'), ' = 300 · (6 − 2) = 1200 J'] },
        { estado: { paso: 2 }, texto: 'En B se expande primero, con solo 100 kPa, y después sube la presión sin moverse. Su área es menor.', ecuacion: [sub('W', 'B'), ' = 100 · 4 + 0 = 400 J'] },
        { estado: { paso: 3 }, texto: 'Si el gas se comprime, el área se cuenta igual, pero el trabajo es negativo: el pistón empuja al gas.', ecuacion: ['W = 100 · (2 − 6) = −400 J'] },
        { estado: { paso: 4 }, texto: 'Si la presión cambia mientras el gas se expande, el trabajo sigue siendo el área: aquí, un trapecio.', ecuacion: ['W = ', frac('100 + 300', '2'), ' · 4 = 800 J'] },
      ],
    },
    regla: {
      texto: 'Cuando un gas se expande, empuja y hace trabajo: es el área bajo su camino en el diagrama P–V. A presión fija (isobárico), es la presión por el cambio de volumen. Si el gas se comprime, el trabajo es negativo; si el volumen no cambia, es cero. Dos caminos entre los mismos estados pueden dar trabajos distintos.',
      ecuacion: ['W = ', PP, ' · ', DV, ' (presión fija)', SEP, 'W = área bajo el camino'],
      condicion: 'el gas cambia despacio, con la misma presión en todo el cilindro; W es el trabajo que hace el gas.',
      voz: 'El trabajo es el área: depende del camino.',
      dibujo: dosCaminos(true),
    },
    mundo: {
      hecho: 'El vapor de la olla empuja el aire',
      parrafos: [
        'Un gramo de agua líquida ocupa apenas un mililitro dentro de la olla. Cuando hierve a 100 °C, a nivel del mar, el vapor de ese gramo ocupa unos 1,7 litros. Para hacerse ese lugar, el vapor tiene que empujar el aire de la cocina, que está a unos 101 kPa.',
        ['Ese empuje es trabajo, aunque no haya un pistón que se mueva. Con la presión del aire fija:',
          { linea: ['W = ', PP, ' · ', DV, ' ≈ 101 · 1,7 ≈ 170 J'] },
          'Hervir ese gramo pide unos 2260 J, y solo unos 170 J se van en empujar el aire.'],
      ],
      pregunta: {
        texto: 'En Juliaca, el aire está a unos 63 kPa y el agua hierve a unos 87 °C. Allí el vapor de un gramo ocupa unos 2,6 L. ¿Cuánto trabajo hace al empujar el aire?',
        opciones: [
          { id: 'c', texto: 'Unos 164 J', correcta: true },
          { id: 'mar', texto: 'Unos 263 J', error: 'TD-PRESION',
            siFuera: 'Es cierto que el trabajo es la presión por el volumen que gana el vapor. Pero en Juliaca el aire está a unos 63 kPa, no a los 101 kPa del nivel del mar.' },
          { id: 'cero', texto: '0 J: nada se mueve', error: 'TD-SIN-PISTON',
            siFuera: 'Es cierto que no hay un pistón. Pero el vapor empuja el aire de afuera para hacerse lugar, y ese empuje es trabajo.' },
        ],
        porque: 'El vapor empuja el aire de afuera, que está a unos 63 kPa: W = 63 · 2,6 ≈ 164 J.',
      },
      fuente: 'NIST Chemistry WebBook, propiedades del agua saturada a 100 °C (unos 1,67 L de vapor por gramo).',
    },
    resuelve: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm + 900), q = casoTrabajo(sm % 3, r, true);
        if (q.tipo === 0) {
          const exp = q.Vf > q.Vi;
          return {
            enunciado: [`Un gas a ${f(q.P)} kPa ${exp ? 'se expande' : 'se comprime'} de ${f(q.Vi)} L a ${f(q.Vf)} L con la presión fija. ¿Cuánto trabajo hace el gas?`],
            dibujo: figTrabajo(q),
            datos: [D.trabajo, D.kpaL, D.signosW],
            pasos: [
              { tipo: 'pide', texto: 'Piden el trabajo W que hace el gas, con su signo.' },
              { tipo: 'datos', texto: `La presión, ${f(q.P)} kPa, fija; el volumen pasa de ${f(q.Vi)} L a ${f(q.Vf)} L.` },
              { tipo: 'regla', texto: 'A presión fija, el trabajo es la presión por el cambio de volumen, final menos inicial.', ecuacion: ['W = ', PP, ' · ', DV] },
              { tipo: 'cuentas', texto: `El cambio de volumen es ${f(q.Vf)} − ${f(q.Vi)} = ${f(q.Vf - q.Vi)} L.`, ecuacion: [`W = ${f(q.P)} · (${f(q.Vf - q.Vi)}) = `, neg(`${f(q.bien)} J`)] },
              { tipo: 'sentido', texto: exp ? 'Positivo: el gas se expande y empuja el pistón.' : 'Negativo: el pistón comprime al gas, que recibe trabajo.' },
            ],
            respuesta: ['W = ', neg(`${f(q.bien)} J`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un gas va de ${f(q.V1)} L y ${f(q.P1)} kPa a ${f(q.V2)} L y ${f(q.P2)} kPa: ${ordenTexto(q)}. ¿Cuánto trabajo hace?`],
            dibujo: figTrabajo(q),
            datos: [D.area, D.kpaL],
            pasos: [
              { tipo: 'pide', texto: 'Piden el trabajo W del camino entero.' },
              { tipo: 'datos', texto: `Un tramo vertical, sin cambio de volumen, y uno horizontal de ${f(q.dV)} L a ${f(q.P2)} kPa.` },
              { tipo: 'regla', texto: 'El trabajo es el área bajo el camino; el tramo vertical no deja área.', ecuacion: ['W = ', PP, ' · ', DV, ' en el tramo horizontal'] },
              { tipo: 'cuentas', texto: 'Solo cuenta el tramo en que el volumen crece:', ecuacion: [`W = ${f(q.P2)} · ${f(q.dV)} = `, neg(`${f(q.bien)} J`)] },
              { tipo: 'sentido', texto: `Por el otro orden, expandiéndose con ${f(q.P1)} kPa, habría hecho menos: ${f(q.err[0])} J.` },
            ],
            respuesta: ['W = ', neg(`${f(q.bien)} J`)],
          };
        }
        return {
          enunciado: [`Un gas va de ${f(q.V1)} L y ${f(q.P1)} kPa a ${f(q.V2)} L y ${f(q.P2)} kPa por una recta del diagrama P–V. ¿Cuánto trabajo hace?`],
          dibujo: figTrabajo(q),
          datos: [D.area, D.kpaL],
          pasos: [
            { tipo: 'pide', texto: 'Piden el trabajo W por la recta.' },
            { tipo: 'datos', texto: `El volumen crece ${f(q.dV)} L; la presión pasa de ${f(q.P1)} kPa a ${f(q.P2)} kPa.` },
            { tipo: 'regla', texto: 'El área bajo una recta es un trapecio: la presión media por el cambio de volumen.', ecuacion: ['W = ', frac([sub(PP, '1'), ' + ', sub(PP, '2')], '2'), ' · ', DV] },
            { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: ['W = ', frac(`${f(q.P1)} + ${f(q.P2)}`, '2'), ` · ${f(q.dV)} = `, neg(`${f(q.bien)} J`)] },
            { tipo: 'sentido', texto: `Entre lo que daría a ${f(Math.min(q.P1, q.P2))} kPa y a ${f(Math.max(q.P1, q.P2))} kPa: la presión pasó por todos los valores intermedios.` },
          ],
          respuesta: ['W = ', neg(`${f(q.bien)} J`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm), q = casoTrabajo((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          const exp = q.Vf > q.Vi;
          return {
            pregunta: [`Un gas a ${f(q.P)} kPa ${exp ? 'se expande' : 'se comprime'} de ${f(q.Vi)} L a ${f(q.Vf)} L con la presión fija. ¿Cuánto trabajo hace el gas?`],
            dibujo: figTrabajo(q),
            datos: [D.trabajo, D.kpaL, D.signosW],
            opciones: opciones(q.bien, [
              { id: 'final', valor: q.err[0], error: 'TD-FINAL', siFuera: t => `Multiplicar por la presión está bien, pero va el cambio de volumen, no el volumen final. Con ${f(q.Vf)} L sale ${t}.` },
              { id: 'signo', valor: q.err[1], error: 'T9', siFuera: t => `El tamaño está bien, pero el signo no: W es positivo si el gas se expande y negativo si se comprime. Aquí el gas ${exp ? 'se expande' : 'se comprime'}, y ${t} tiene el signo al revés.` },
              { id: 'suma', valor: q.err[2], error: 'TD-SUMA', siFuera: t => `Usar la presión está bien, pero el volumen va restado: final menos inicial. Sumando sale ${t}.` },
            ], v => `${f(v)} J`),
            solucion: { texto: `La presión por el cambio, ${f(q.Vf - q.Vi)} L:`, ecuacion: [`W = ${f(q.P)} · (${f(q.Vf - q.Vi)}) = `, neg(`${f(q.bien)} J`)] },
          };
        }
        if (q.tipo === 1) {
          const pAlta = q.primero === 'presion' ? q.P2 : q.P1;
          return {
            pregunta: [`Un gas va de ${f(q.V1)} L y ${f(q.P1)} kPa a ${f(q.V2)} L y ${f(q.P2)} kPa: ${ordenTexto(q)}. ¿Cuánto trabajo hace?`],
            dibujo: figTrabajo(q),
            datos: [D.area, D.kpaL],
            opciones: opciones(q.bien, [
              { id: 'orden', valor: q.err[0], error: 'TD-ORDEN', siFuera: t => `Contar solo el tramo horizontal está bien, pero en este camino se expande a ${f(pAlta)} kPa. Con la otra presión sale ${t}.` },
              { id: 'recta', valor: q.err[1], error: 'T5', siFuera: t => `${t} es el área bajo la recta que une los dos estados. Pero este camino va por dos tramos, y el trabajo depende del camino.` },
              { id: 'dif', valor: q.err[2], error: 'TD-DIF', siFuera: t => `Usar el cambio de volumen está bien, pero va por la presión del tramo horizontal, no por el cambio de presión. Así sale ${t}.` },
            ], v => `${f(v)} J`),
            solucion: { texto: `Solo el tramo horizontal deja área: ${f(q.dV)} L a ${f(pAlta)} kPa.`, ecuacion: [`W = ${f(pAlta)} · ${f(q.dV)} = `, neg(`${f(q.bien)} J`)] },
          };
        }
        return {
          pregunta: [`Un gas va de ${f(q.V1)} L y ${f(q.P1)} kPa a ${f(q.V2)} L y ${f(q.P2)} kPa por una recta del diagrama P–V. ¿Cuánto trabajo hace?`],
          dibujo: figTrabajo(q),
          datos: [D.area, D.kpaL],
          opciones: opciones(q.bien, [
            { id: 'alta', valor: q.err[0], error: 'TD-UNA-P', siFuera: t => `Usar el cambio de volumen está bien, pero la presión no se quedó en ${f(Math.max(q.P1, q.P2))} kPa todo el camino. Con ella sola sale ${t}.` },
            { id: 'baja', valor: q.err[1], error: 'TD-UNA-P', siFuera: t => `Usar el cambio de volumen está bien, pero la presión no se quedó en ${f(Math.min(q.P1, q.P2))} kPa todo el camino. Con ella sola sale ${t}.` },
            { id: 'triangulo', valor: q.err[2], error: 'TD-TRIANGULO', siFuera: t => `El triángulo de arriba está bien contado, pero falta el rectángulo de abajo: el área llega hasta el eje del volumen. Solo el triángulo da ${t}.` },
          ], v => `${f(v)} J`),
          solucion: { texto: 'La presión media por el cambio de volumen:', ecuacion: [`W = (${f(q.P1)} + ${f(q.P2)}) / 2 · ${f(q.dV)} = `, neg(`${f(q.bien)} J`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 3: la primera ley. El cilindro sobre una hornilla, con una pesa a 200 kPa; al lado, las barras Q, W y ΔU en la
  // misma escala. En el juego el calor va de 300 J a 600 J y el trabajo de 0 J a 300 J: ΔU nunca es negativo. Se reserva:
  // 200 J de calor y 500 J de trabajo dan ΔU = −300 J (Predice de antes, mismos ids; T9 y T8 de Wattanakasiwich y otros
  // 2013, TD-SIGNO).
  // =====================================================================================================================
  // Cada barra dice si su energía entra al gas o sale de él (lector en frío, 3 dic: «hacia arriba» era «entra» para Q y
  // «sale» para W, con el mismo dibujo).
  const subQ = q => (q > 0 ? 'entra' : q < 0 ? 'sale' : undefined), subW = w => (w > 0 ? 'sale' : w < 0 ? 'entra' : undefined);
  const BARRAS = (q, w, du, max = 600, duTexto) => ({ tipo: 'barras', max, nota: 'Q > 0 entra; W > 0 sale', barras: [
    { rotulo: 'Q', sub: subQ(q), valor: q, texto: `${f(q)} J`, color: 'f' }, { rotulo: 'W', sub: subW(w), valor: w, texto: `${f(w)} J` },
    { rotulo: 'ΔU', valor: duTexto ? 0 : du, texto: duTexto || `${f(du)} J`, tenue: true }] });
  const cilLey = (q, w, extra = {}) => Object.assign({ V: 3 + Math.max(0, w) / 200, fuego: q > 0, pesa: true, P: 'P = 200 kPa',
    Q: q ? { texto: `Q = ${f(q)} J`, sale: q < 0 } : undefined, W: w ? { texto: `W = ${f(w)} J`, baja: w < 0 } : undefined }, extra);
  const leyJuego = val => FIG({ escena: 'cilindro', cil: cilLey(val.Q, val.W), panel: BARRAS(val.Q, val.W, val.Q - val.W) });
  const leyPredice = duTexto => FIG({ escena: 'cilindro', cil: cilLey(200, 500), panel: BARRAS(200, 500, -300, 600, duTexto) });

  // Ejemplos de la idea 3. Cuentas rehechas aparte en termodinamica.test.js: 500 − 200; 100 − 250; 0 − (−300); −400 − 0;
  // 120 + 80; 100·4,18 − 218; −200 − (−500); 600 − 450; 1000 − 200·2; 2500 − (−500); 0 − 350; −300 − (−500);
  // 900 + 150·4; 50·4,18 − 109; (400 − 0) + (0 − 300). Letras de nivel 3: D, A, C, E, B.
  const EJEMPLOS_LEY = [
    { nivel: 1, titulo: 'Calor y trabajo',
      figura: FIG({ escena: 'cilindro', cil: cilLey(500, 200), panel: BARRAS(500, 200, 0, 600, '?') }),
      enunciado: ['Un gas recibe 500 J de calor y hace 200 J de trabajo al expandirse. ¿Cuánto cambia su energía interna?'],
      datos: [D.primera, D.signos],
      solucion: [{ texto: 'Lo que entra como calor menos lo que sale como trabajo:', ecuacion: ['ΔU = ', QQ, ' − W = 500 − 200 = ', neg('300 J')] }],
      respuesta: ['ΔU = ', neg('300 J')] },
    { nivel: 1, titulo: 'Más trabajo que calor',
      enunciado: ['Un gas recibe 100 J de calor y hace 250 J de trabajo al expandirse. ¿Cuánto cambia su energía interna?'],
      datos: [D.primera, D.signos],
      solucion: [{ texto: 'Sale más energía de la que entra:', ecuacion: ['ΔU = 100 − 250 = ', neg('−150 J')] }],
      respuesta: ['ΔU = ', neg('−150 J'), ': el gas se enfría'] },
    { nivel: 1, titulo: 'Lo comprimen',
      enunciado: ['Un pistón comprime un gas con 300 J de trabajo, y el gas no intercambia calor. ¿Cuánto cambia su energía interna?'],
      datos: [D.primera, D.signos],
      solucion: [{ texto: 'El gas recibe trabajo: W = −300 J, y Q = 0.', ecuacion: ['ΔU = 0 − (−300) = ', neg('300 J')] }],
      respuesta: ['ΔU = ', neg('300 J')] },
    { nivel: 1, titulo: 'Un tanque que se enfría',
      enunciado: ['Un gas en un tanque rígido cede 400 J de calor al aire. ¿Cuánto cambia su energía interna?'],
      datos: [D.primera, D.signos],
      solucion: [{ texto: 'El calor sale: Q = −400 J. El tanque no cambia de volumen: W = 0.', ecuacion: ['ΔU = −400 − 0 = ', neg('−400 J')] }],
      respuesta: ['ΔU = ', neg('−400 J')] },
    { nivel: 1, titulo: 'Cuánto calor entró',
      enunciado: ['La energía interna de un gas sube 120 J mientras el gas hace 80 J de trabajo. ¿Cuánto calor recibió?'],
      datos: [D.primera],
      solucion: [{ texto: 'El calor paga las dos cosas:', ecuacion: [QQ, ' = ΔU + W = 120 + 80 = ', pQ('200 J')] }],
      respuesta: [QQ, ' = ', pQ('200 J')] },
    { nivel: 2, titulo: 'Calor en calorías',
      enunciado: ['Un gas recibe 100 cal de calor y hace 218 J de trabajo. ¿Cuánto cambia su energía interna, en joules?'],
      datos: [D.primera, D.cal],
      solucion: [
        { texto: 'Primero, el calor en joules:', ecuacion: [QQ, ' = 100 · 4,18 = 418 J'] },
        { texto: 'Se resta el trabajo:', ecuacion: ['ΔU = 418 − 218 = ', neg('200 J')] },
      ],
      respuesta: ['ΔU = ', neg('200 J')] },
    { nivel: 2, titulo: 'Comprimido y caliente',
      enunciado: ['Un pistón comprime un gas con 500 J de trabajo, y el gas cede 200 J de calor por las paredes. ¿Cuánto cambia su energía interna?'],
      datos: [D.primera, D.signos],
      solucion: [
        { texto: 'Con los signos: el calor sale, Q = −200 J; el trabajo entra, W = −500 J.' },
        { texto: 'Se reemplaza:', ecuacion: ['ΔU = −200 − (−500) = ', neg('300 J')] },
      ],
      respuesta: ['ΔU = ', neg('300 J')] },
    { nivel: 2, titulo: 'Cuánto trabajo hizo',
      enunciado: ['Un gas recibe 600 J de calor y su energía interna sube 450 J. ¿Cuánto trabajo hace?'],
      datos: [D.primera],
      solucion: [
        { texto: 'Lo que no se quedó dentro salió como trabajo:', ecuacion: ['W = ', QQ, ' − ΔU = 600 − 450 = ', neg('150 J')] },
      ],
      respuesta: ['W = ', neg('150 J')] },
    { nivel: 2, titulo: 'Calentar a presión fija',
      enunciado: ['Un gas a 200 kPa recibe 1000 J de calor y se expande de 2 L a 4 L con la presión fija. ¿Cuánto cambia su energía interna?'],
      datos: [D.primera, D.trabajo, D.kpaL],
      solucion: [
        { texto: 'Primero el trabajo:', ecuacion: ['W = 200 · 2 = 400 J'] },
        { texto: 'Después, la primera ley:', ecuacion: ['ΔU = 1000 − 400 = ', neg('600 J')] },
      ],
      respuesta: ['ΔU = ', neg('600 J')] },
    { nivel: 2, titulo: 'Kilojoules',
      enunciado: ['Un gas recibe 2,5 kJ de calor y aun así su energía interna baja 500 J. ¿Cuánto trabajo hace?'],
      datos: [D.primera, D.kj],
      solucion: [
        { texto: 'El calor en joules es 2500 J, y la energía interna baja: ΔU = −500 J.' },
        { texto: 'Se despeja el trabajo:', ecuacion: ['W = 2500 − (−500) = ', neg('3000 J')] },
      ],
      respuesta: ['W = ', neg('3000 J')] },
    { nivel: 3, titulo: 'Un gas aislado',
      enunciado: ['Un gas dentro de una funda aislante se expande y hace 350 J de trabajo. ¿Cuánto cambia su energía interna?'],
      alternativas: ['0 J', '+350 J', '−700 J', '−350 J', '+700 J'],
      datos: [D.primera, D.signos],
      solucion: [
        { texto: 'Aislado quiere decir sin calor: Q = 0. El trabajo sale de la energía interna.', ecuacion: ['ΔU = 0 − 350 = ', neg('−350 J')] },
        { texto: '0 J cree que aislado deja la energía igual; +350 J cambia el signo; −700 J resta el trabajo dos veces; +700 J suma en vez de restar y lo cuenta dos veces.' },
      ],
      respuesta: [neg('D'), ', −350 J'] },
    { nivel: 3, titulo: 'Calor que se escapa',
      enunciado: ['Un gas cede 300 J de calor mientras un pistón lo comprime con 500 J de trabajo. ¿Cuánto cambia su energía interna?'],
      alternativas: ['+200 J', '−800 J', '+800 J', '−200 J', '−300 J'],
      datos: [D.primera, D.signos],
      solucion: [
        { texto: 'El calor sale, Q = −300 J; el trabajo entra al gas, W = −500 J.', ecuacion: ['ΔU = −300 − (−500) = ', neg('+200 J')] },
        { texto: '−800 J toma el trabajo como si lo hiciera el gas; +800 J suma los dos como si entraran; −200 J cambia el signo; −300 J olvida el trabajo.' },
      ],
      respuesta: [neg('A'), ', +200 J'] },
    { nivel: 3, titulo: 'El calor de un isobárico',
      enunciado: ['Un gas a 150 kPa se expande de 2 L a 6 L con la presión fija, y su energía interna sube 900 J. ¿Cuánto calor recibe?'],
      alternativas: ['900 J', '300 J', '1500 J', '1800 J', '2100 J'],
      datos: [D.primera, D.trabajo, D.kpaL],
      solucion: [
        { texto: 'El trabajo es 150 · 4 = 600 J. El calor paga la energía interna y el trabajo:', ecuacion: [QQ, ' = 900 + 600 = ', pQ('1500 J')] },
        { texto: '900 J olvida el trabajo; 300 J resta el trabajo; 1800 J usa el volumen final, 6 L; 2100 J suma los volúmenes.' },
      ],
      respuesta: [neg('C'), ', ', pQ('1500 J')] },
    { nivel: 3, titulo: 'Calorías y joules',
      enunciado: ['Un gas recibe 50 cal de calor y hace 109 J de trabajo. ¿Cuánto cambia su energía interna?'],
      alternativas: ['−59 J', '318 J', '−100 J', '209 J', '100 J'],
      datos: [D.primera, D.cal],
      solucion: [
        { texto: 'El calor en joules es 50 · 4,18 = 209 J.', ecuacion: ['ΔU = 209 − 109 = ', neg('100 J')] },
        { texto: '−59 J resta sin pasar las calorías a joules; 318 J suma el trabajo; −100 J cambia el signo; 209 J olvida el trabajo.' },
      ],
      respuesta: [neg('E'), ', 100 J'] },
    { nivel: 3, titulo: 'Dos tramos',
      enunciado: ['Un gas recibe 400 J de calor con el volumen fijo. Después, aislado, se expande y hace 300 J de trabajo. ¿Cuánto cambia su energía interna en total?'],
      alternativas: ['+700 J', '+100 J', '+400 J', '−300 J', '−100 J'],
      datos: [D.primera, D.signos],
      solucion: [
        { texto: 'Primer tramo: W = 0, ΔU = +400 J. Segundo tramo: Q = 0, ΔU = −300 J.', ecuacion: ['ΔU = 400 − 300 = ', neg('+100 J')] },
        { texto: '+700 J suma el trabajo; +400 J es solo el primer tramo; −300 J es solo el segundo; −100 J cambia el signo.' },
      ],
      respuesta: [neg('B'), ', +100 J'] },
  ];

  // Así se resuelve y Ahora tú: ΔU con calor y trabajo de cualquier signo; el calor desde ΔU y W; el trabajo con el calor
  // en calorías (como en Temperatura y calor).
  const textoQ = q => q > 0 ? `recibe ${f(q)} J de calor` : `cede ${f(-q)} J de calor`;
  const textoW = w => w > 0 ? `hace ${f(w)} J de trabajo al expandirse` : `recibe ${f(-w)} J de trabajo de un pistón que lo comprime`;
  const textoDU = du => du > 0 ? `su energía interna sube ${f(du)} J` : `su energía interna baja ${f(-du)} J`;
  function casoLey(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const q = r.de([-1, 1]) * 50 * r.ent(2, 12), w = r.de([-1, 1]) * 50 * r.ent(2, 10);
      const bien = q - w, err = [q + w, q, -bien];
      return (resuelto ? q > 0 : true) && lejos(bien, v => `${f(v)} J`, ...err) && { tipo, q, w, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const du = r.de([-1, 1]) * 50 * r.ent(1, 8), w = r.de([-1, 1]) * 50 * r.ent(2, 8);
      const bien = du + w, err = [du - w, du, -bien];
      return (resuelto ? w > 0 : true) && bien !== 0 && lejos(bien, v => `${f(v)} J`, ...err) && { tipo, du, w, bien, err };
    });
    return elegir(() => {
      const cal = r.de(resuelto ? [50, 150] : [100, 200, 250]), du = 10 * r.ent(3, 30), Q = Math.round(cal * 4.18 * 100) / 100;
      const bien = Q - du, err = [cal - du, Q + du, du - Q];
      return bien > 0 && lejos(bien, v => `${f(v, 1)} J`, ...err) && { tipo, cal, Q, du, bien, err };
    });
  }

  const primeraLey = {
    id: 'primera-ley',
    titulo: 'La primera ley',
    pregunta: '¿A dónde va el calor que recibe un gas?',
    temas: ['Primera ley'],
    pieza: 'fis-termo',
    aprendizaje: 'El calor que recibe un gas se reparte: una parte sube su energía interna y el resto sale como trabajo; Q = ΔU + W.',
    actividad: 'Calentar un gas que sube una pesa y repartir el calor entre trabajo y energía interna.',
    lee: {
      tarjetas: [
        { titulo: 'Dos maneras de dar energía', texto: ['A un gas se le puede dar energía de dos maneras: con calor, ', QQ, ', como el de una hornilla, o con trabajo, empujando su pistón. Y el gas puede perder energía de las mismas dos maneras: cediendo calor o empujando él.'],
          dibujo: FIG({ escena: 'cilindro', cil: cilLey(400, 100) }) },
        { titulo: 'Una sola convención de signos', texto: ['En esta unidad, ', QQ, ' es positivo si el calor entra al gas y negativo si sale. W es positivo si el gas se expande y empuja, y negativo si un pistón lo comprime. Esta convención de signos vale en todas las pantallas.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Elige cuánto calor da la hornilla y cuánto trabajo hace el gas al subir la pesa. Mira la tercera barra, ΔU: cuánto cambia la energía interna del gas.'] },
      ],
    },
    ejemplos: EJEMPLOS_LEY,
    juega: {
      pieza: 'fis-termo',
      consigna: 'Una hornilla calienta el gas y el gas sube una pesa. Tú eliges el calor que entra y el trabajo que hace.',
      mision: {
        texto: 'Haz que la energía interna del gas suba 200 J.',
        logrado: val => val.Q - val.W === 200,
        bien: 'Listo: ΔU = 200 J. ¿Qué otro reparto del calor da lo mismo?',
        pista: 'La energía interna sube lo que entra menos lo que sale como trabajo.',
      },
      voz: 'Lo que entra menos lo que sale: ¿cuánto se queda?',
      leyenda: [
        { s: QQ, t: 'calor que entra al gas (Q > 0)' },
        { s: 'W', t: 'trabajo que hace el gas (W > 0)' },
        { s: 'ΔU', t: 'cambio de la energía interna' },
      ],
      controles: [
        { id: 'Q', etiqueta: 'Calor que entra, Q', color: 'c-f', min: 300, max: 600, paso: 50, inicio: 400, unidad: 'J', decimales: 0 },
        { id: 'W', etiqueta: 'Trabajo que hace el gas, W', min: 0, max: 300, paso: 50, inicio: 100, unidad: 'J', decimales: 0 },
      ],
      dibujo: val => leyJuego(val),
      lectura: val => ['ΔU = ', QQ, ` − W = ${f(val.Q - val.W)} J`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un gas ideal encerrado recibe 200 J de calor y, al expandirse, hace 500 J de trabajo sobre el pistón. ¿Cuánto cambia su energía interna?',
      datos: [D.signos, 'La energía no se crea ni se pierde: la que entra y la que sale cambian la energía interna'],
      opciones: [
        { id: 'c', texto: '−300 J: se enfría', correcta: true },
        { id: 'suma', texto: '+700 J', error: 'T9',
          siFuera: 'Es cierto que hay que juntar el calor y el trabajo. Pero el trabajo lo hace el gas: esa energía sale de él, no entra. Sumaste los dos: 200 + 500 = +700 J.' },
        { id: 'todo', texto: '+200 J: todo el calor se queda', error: 'T8',
          siFuera: 'Es cierto que entran 200 J de calor. Pero el gas se expande y gasta energía al empujar: no todo se queda dentro.' },
        { id: 'signo', texto: '+300 J', error: 'TD-SIGNO',
          siFuera: 'Es cierto que la diferencia es de 300 J. Pero sale más energía, 500 J, de la que entra, 200 J: la energía interna baja, y el cambio es negativo.' },
      ],
      dibujo: leyPredice('?'),
      revelar: leyPredice(),
      coincide: 'Coincide: entran 200 J y salen 500 J; la energía interna baja 300 J y el gas se enfría.',
    },
    mira: {
      haz: ['Mira la temperatura', 'Comprímelo', 'Traba el pistón', 'Vuelve a la cuenta', 'Lee el aviso'],
      pieza: 'fis-termo',
      datos: { pasos: [
        { escena: 'cilindro', cil: cilLey(200, 500), panel: BARRAS(200, 500, -300) },
        { escena: 'cilindro', cil: cilLey(200, 500, { P: undefined, T: 'T baja' }), panel: BARRAS(200, 500, -300) },
        { escena: 'cilindro', cil: { V: 2, funda: true, abajo: 'se comprime', W: { texto: 'W = −100 J', baja: true } }, panel: BARRAS(0, -100, 100, 200) },
        { escena: 'cilindro', cil: { V: 3, traba: true, Q: { texto: 'Q = −150 J', sale: true } }, panel: BARRAS(-150, 0, -150, 200) },
        { escena: 'cilindro', cil: cilLey(200, 500), panel: BARRAS(200, 500, -300) },
        { escena: 'cilindro', cil: cilLey(200, 500), panel: BARRAS(200, 500, -300) },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Entran 200 J como calor y salen 500 J como trabajo. Los 300 J que faltan salen de la energía interna del gas.', ecuacion: ['ΔU = ', QQ, ' − W = 200 − 500 = −300 J'] },
        { estado: { paso: 1 }, texto: 'Si la energía interna de un gas ideal baja, su temperatura baja: el gas se enfría mientras se expande.', ecuacion: ['ΔU < 0', SEP, TT, ' baja'] },
        { estado: { paso: 2 }, texto: 'Si un pistón comprime al gas, W es negativo: el gas recibe energía como trabajo y su energía interna sube.', ecuacion: ['ΔU = 0 − (−100) = +100 J'] },
        { estado: { paso: 3 }, texto: 'Si el gas cede calor, Q es negativo. Con el pistón trabado no hay trabajo: todo sale de la energía interna.', ecuacion: ['ΔU = −150 − 0 = −150 J'] },
        { estado: { paso: 4 }, texto: 'Dicha de otra manera, la primera ley cuenta a dónde va el calor que entra: a cambiar la energía interna y a hacer trabajo.', ecuacion: [QQ, ' = ΔU + W'] },
        { estado: { paso: 5 }, texto: 'Aviso: algunos libros cuentan el trabajo que recibe el gas y escriben la ley con un «+». El resultado físico es el mismo; en esta unidad W es siempre el trabajo que hace el gas.', ecuacion: ['ΔU = ', QQ, ' − W', SEP, 'W: el que hace el gas'] },
      ],
    },
    regla: {
      texto: 'El calor que recibe un gas se reparte: una parte cambia su energía interna y el resto sale como el trabajo que hace. Q es positivo si el calor entra y W es positivo si el gas se expande. Si sale más energía de la que entra, ΔU es negativo, y un gas ideal se enfría.',
      ecuacion: [QQ, ' = ΔU + W', SEP, 'ΔU = ', QQ, ' − W'],
      condicion: 'Q es el calor que recibe el gas y W, el trabajo que hace el gas.',
      voz: 'Lo que entra menos lo que sale: eso cambia U.',
      dibujo: leyPredice(),
    },
    mundo: {
      hecho: 'El motor diésel se enciende sin chispa',
      parrafos: [
        'Un motor diésel no tiene bujía que lance una chispa. Su pistón comprime el aire del cilindro muy rápido, en una fracción de segundo, hasta que ese aire pasa de 500 °C. Cuando se inyecta el combustible en ese aire tan caliente, se enciende solo.',
        ['En una compresión tan rápida casi no alcanza a salir calor por las paredes. El pistón hace trabajo sobre el aire, W es negativo, y con Q casi cero:',
          { linea: ['ΔU = ', QQ, ' − W > 0'] },
          'la energía interna del aire sube mucho, y con ella su temperatura.'],
      ],
      pregunta: {
        texto: 'Al comprimir el aire de un cilindro, el pistón le hace 600 J de trabajo y por las paredes se escapan 50 J de calor. ¿Cuánto cambia la energía interna del aire?',
        opciones: [
          { id: 'c', texto: '+550 J', correcta: true },
          { id: 'entra', texto: '+650 J', error: 'TD-SIGNO',
            siFuera: 'Es cierto que el trabajo del pistón entra al aire. Pero el calor que se escapa sale: se resta, no se suma.' },
          { id: 'sale', texto: '−650 J', error: 'T9',
            siFuera: 'Es cierto que se escapan 50 J de calor. Pero el trabajo no lo hace el aire: lo hace el pistón sobre el aire, y esa energía entra.' },
        ],
        porque: 'El trabajo entra al aire, W = −600 J, y el calor sale, Q = −50 J: ΔU = −50 − (−600) = +550 J.',
      },
      fuente: 'Encyclopaedia Britannica, «Diesel engine» (encendido por compresión, sin bujía).',
    },
    resuelve: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm + 900), q = casoLey(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un gas ${textoQ(q.q)} y ${textoW(q.w)}. ¿Cuánto cambia su energía interna?`],
            dibujo: FIG({ escena: 'cilindro', cil: cilLey(q.q, q.w), panel: BARRAS(q.q, q.w, 0, Math.max(Math.abs(q.q), Math.abs(q.w), Math.abs(q.bien)), '?') }),
            datos: [D.primera, D.signos],
            pasos: [
              { tipo: 'pide', texto: 'Piden el cambio de la energía interna, ΔU, con su signo.' },
              { tipo: 'datos', texto: `Con la convención: Q = ${f(q.q)} J y W = ${f(q.w)} J.` },
              { tipo: 'regla', texto: 'Lo que entra como calor menos lo que sale como trabajo.', ecuacion: ['ΔU = ', QQ, ' − W'] },
              { tipo: 'cuentas', texto: 'Se reemplaza con los signos:', ecuacion: [`ΔU = ${f(q.q)} − ${q.w < 0 ? `(${f(q.w)})` : f(q.w)} = `, neg(`${f(q.bien)} J`)] },
              { tipo: 'sentido', texto: q.bien > 0 ? 'Positivo: entra más energía de la que sale, y el gas se calienta.' : 'Negativo: sale más energía de la que entra, y el gas se enfría.' },
            ],
            respuesta: ['ΔU = ', neg(`${f(q.bien)} J`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un gas ${textoW(q.w)} y ${textoDU(q.du)}. ¿Cuánto vale Q, el calor que recibe (negativo si lo cede)?`],
            datos: [D.primera, D.signos],
            pasos: [
              { tipo: 'pide', texto: ['Piden el calor ', QQ, ', con su signo.'] },
              { tipo: 'datos', texto: `ΔU = ${f(q.du)} J y W = ${f(q.w)} J.` },
              { tipo: 'regla', texto: 'El calor paga el cambio de energía interna y el trabajo que hace el gas.', ecuacion: [QQ, ' = ΔU + W'] },
              { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [QQ, ` = ${f(q.du)} + ${f(q.w)} = `, pQ(`${f(q.bien)} J`)] },
              { tipo: 'sentido', texto: q.bien > 0 ? 'Positivo: el gas recibe calor.' : 'Negativo: el gas cede calor.' },
            ],
            respuesta: [QQ, ' = ', pQ(`${f(q.bien)} J`)],
          };
        }
        return {
          enunciado: [`Un gas recibe ${f(q.cal)} cal de calor y su energía interna sube ${f(q.du)} J. ¿Cuánto trabajo hace?`],
          datos: [D.primera, D.cal],
          pasos: [
            { tipo: 'pide', texto: 'Piden el trabajo W, en joules.' },
            { tipo: 'datos', texto: `El calor, ${f(q.cal)} cal, que son ${f(q.cal)} · 4,18 = ${f(q.Q, 1)} J; ΔU = ${f(q.du)} J.` },
            { tipo: 'regla', texto: 'Lo que no se quedó como energía interna salió como trabajo.', ecuacion: ['W = ', QQ, ' − ΔU'] },
            { tipo: 'cuentas', texto: 'Con todo en joules:', ecuacion: [`W = ${f(q.Q, 1)} − ${f(q.du)} = `, neg(`${f(q.bien, 1)} J`)] },
            { tipo: 'sentido', texto: 'Positivo y menor que el calor: el gas se expandió con parte de la energía que recibió.' },
          ],
          respuesta: ['W = ', neg(`${f(q.bien, 1)} J`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm), q = casoLey((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un gas ${textoQ(q.q)} y ${textoW(q.w)}. ¿Cuánto cambia su energía interna?`],
            datos: [D.primera, D.signos],
            opciones: opciones(q.bien, [
              { id: 'suma', valor: q.err[0], error: 'T9', siFuera: t => `Juntar calor y trabajo está bien, pero el trabajo que hace el gas se resta: ΔU = Q − W. Sumando sale ${t}.` },
              { id: 'todo', valor: q.err[1], error: 'T8', siFuera: t => `Contar el calor está bien, pero el gas también ${q.w > 0 ? 'gasta' : 'recibe'} energía como trabajo. Sin el trabajo sale ${t}.` },
              { id: 'signo', valor: q.err[2], error: 'TD-SIGNO', siFuera: t => `El tamaño está bien, pero el signo no: ${q.bien > 0 ? 'entra más energía de la que sale' : 'sale más energía de la que entra'}. Con el signo al revés sale ${t}.` },
            ], v => `${f(v)} J`),
            solucion: { texto: `Con Q = ${f(q.q)} J y W = ${f(q.w)} J:`, ecuacion: [`ΔU = ${f(q.q)} − ${q.w < 0 ? `(${f(q.w)})` : f(q.w)} = `, neg(`${f(q.bien)} J`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un gas ${textoW(q.w)} y ${textoDU(q.du)}. ¿Cuánto vale Q, el calor que recibe (negativo si lo cede)?`],
            datos: [D.primera, D.signos],
            opciones: opciones(q.bien, [
              { id: 'resta', valor: q.err[0], error: 'T9', siFuera: t => `Usar ΔU y W está bien, pero el calor es ΔU + W: el trabajo que hace el gas también lo paga el calor. Restando sale ${t}.` },
              { id: 'du', valor: q.err[1], error: 'T8', siFuera: t => `${t} es el cambio de energía interna. Pero el calor también paga el trabajo, que aquí no es cero.` },
              { id: 'signo', valor: q.err[2], error: 'TD-SIGNO', siFuera: t => `El tamaño está bien, pero el signo no. Con el signo al revés sale ${t}.` },
            ], v => `${f(v)} J`),
            solucion: { texto: `Con ΔU = ${f(q.du)} J y W = ${f(q.w)} J:`, ecuacion: [QQ, ` = ${f(q.du)} + ${q.w < 0 ? `(${f(q.w)})` : f(q.w)} = `, pQ(`${f(q.bien)} J`)] },
          };
        }
        return {
          pregunta: [`Un gas recibe ${f(q.cal)} cal de calor y su energía interna sube ${f(q.du)} J. ¿Cuánto trabajo hace?`],
          datos: [D.primera, D.cal],
          opciones: opciones(q.bien, [
            { id: 'cal', valor: q.err[0], error: 'TD-CAL', siFuera: t => `Restar ΔU al calor está bien, pero el calor está en calorías: primero se pasa a joules. Sin pasar sale ${t}.` },
            { id: 'suma', valor: q.err[1], error: 'T9', siFuera: t => `Pasar a joules está bien, pero la energía que se quedó dentro no sale como trabajo: se resta. Sumando sale ${t}.` },
            { id: 'signo', valor: q.err[2], error: 'TD-SIGNO', siFuera: t => `Pasar a joules está bien, pero es el calor menos ΔU, no al revés. Restando al revés sale ${t}.` },
          ], v => `${f(v, 1)} J`),
          solucion: { texto: `El calor es ${f(q.Q, 1)} J:`, ecuacion: [`W = ${f(q.Q, 1)} − ${f(q.du)} = `, neg(`${f(q.bien, 1)} J`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 4: cuatro procesos. El mismo helio (n · R = 2 J/K, 3 L, 200 kPa, 300 K) cambia 100 K de tres maneras: con el
  // pistón trabado (isocórico), con la pesa libre (isobárico) o con una funda aislante (adiabático, se expande y se enfría).
  // Al lado, las barras Q, W y ΔU. Se reserva: el isotérmico, que no está en el juego (Predice de antes, mismos ids; T11 de
  // Wattanakasiwich y otros 2013, TD-SIGNO y TD-FALTA).
  // =====================================================================================================================
  const NR = 2;
  function proceso(val) {
    const s = val.s / 100;
    if (val.p === 'isocorico') { const T = 300 + 100 * s; return { T, V: 3, P: NR * T / 3, Q: 300 * s, W: 0, du: 300 * s }; }
    if (val.p === 'isobarico') { const T = 300 + 100 * s; return { T, V: 3 * T / 300, P: 200, Q: 500 * s, W: 200 * s, du: 300 * s }; }
    const T = 300 - 100 * s, V = 3 * Math.pow(300 / T, 1.5);
    return { T, V, P: NR * T / V, Q: 0, W: 300 * s, du: -300 * s };
  }
  const barras3 = (q, w, du, max, textos = {}) => ({ tipo: 'barras', max, nota: 'Q > 0 entra; W > 0 sale', barras: [
    { rotulo: 'Q', sub: textos.Q ? undefined : subQ(q), valor: textos.Q ? 0 : q, texto: textos.Q || `${f(q)} J`, color: 'f' }, { rotulo: 'W', sub: textos.W ? undefined : subW(w), valor: textos.W ? 0 : w, texto: textos.W || `${f(w)} J` },
    { rotulo: 'ΔU', valor: textos.du ? 0 : du, texto: textos.du || `${f(du)} J`, tenue: true }] });
  function procesoJuego(val) {
    const e = proceso(val), adi = val.p === 'adiabatico';
    return FIG({ escena: 'cilindro',
      cil: { V: e.V, traba: val.p === 'isocorico', pesa: val.p === 'isobarico', funda: adi, fuego: !adi && val.s > 0,
        abajo: e.Q ? undefined : { isocorico: 'pistón trabado', isobarico: 'pesa libre', adiabatico: 'funda aislante' }[val.p],
        P: `P = ${f(e.P, 1)} kPa`, T: `T = ${f(e.T, 1)} K`, Q: e.Q ? { texto: `Q = ${f(e.Q)} J` } : undefined, W: e.W ? { texto: `W = ${f(e.W)} J` } : undefined },
      panel: barras3(e.Q, e.W, e.du, 500) });
  }
  // En la Predice no hay hornilla ni flecha de Q: dirían que el calor entra (lector en frío, 3 dic).
  const isoterma4 = textos => FIG({ escena: 'cilindro', cil: { V: 4.5, fuego: !!textos, T: 'T = 300 K fija', Q: textos ? { texto: 'Q = 400 J' } : undefined, W: { texto: 'W = 400 J' } },
    panel: barras3(400, 400, 0, 500, textos ? {} : { Q: '?', du: '?' }) });

  // Ejemplos de la idea 4. Cuentas rehechas aparte en termodinamica.test.js: 2·1,5·8,31·50; 2·2,5·8,31·50; −300; 250;
  // 20 + 8,31; 3·8,31·40; 1·8,31·100 (y 1,5 y 2,5 veces); 2·2,5·8,31·20; 249,3/(1,5·8,31); 500; 4·2,5·8,31·25;
  // −2·1,5·8,31·40; 600; 831/(0,5·2,5·8,31); 300·5/3. Letras de nivel 3: E, C, A, D, B.
  const EJEMPLOS_PROCESOS = [
    { nivel: 1, titulo: 'A volumen fijo',
      figura: FIG({ escena: 'cilindro', cil: { V: 3, traba: true, fuego: true, T: 'ΔT = 50 K', Q: { texto: 'Q = ?' } } }),
      enunciado: ['En un tanque rígido, 2 mol de helio se calientan 50 K. ¿Cuánto calor reciben?'],
      datos: [D.du, D.mono, D.R],
      solucion: [{ texto: 'Sin cambio de volumen no hay trabajo: todo el calor es energía interna.', ecuacion: [QQ, ' = ΔU = n · ', CV, ' · ', DT] },
        { texto: 'Con el calor molar del helio, 1,5 · R:', ecuacion: [QQ, ' = 2 · 1,5 · 8,31 · 50 = ', pQ('1246,5 J')] }],
      respuesta: [QQ, ' = ', pQ('1246,5 J')] },
    { nivel: 1, titulo: 'A presión fija',
      enunciado: ['2 mol de helio se calientan 50 K con la presión fija. ¿Cuánto calor reciben?'],
      datos: [D.mono, D.R, ['Presión fija: ', QQ, ' = n · ', CP, ' · ', DT]],
      solucion: [{ texto: 'A presión fija va el calor molar a presión fija:', ecuacion: [QQ, ' = 2 · 2,5 · 8,31 · 50 = ', pQ('2077,5 J')] }],
      respuesta: [QQ, ' = ', pQ('2077,5 J')] },
    { nivel: 1, titulo: 'A temperatura fija',
      enunciado: ['Un gas ideal se comprime a temperatura fija y recibe 300 J de trabajo. ¿Cuánto calor intercambia?'],
      datos: [D.primera, D.signos, 'La energía interna de un gas ideal depende solo de su temperatura'],
      solucion: [{ texto: 'La temperatura no cambia: ΔU = 0. El trabajo entra, W = −300 J:', ecuacion: [QQ, ' = 0 + (−300) = ', pQ('−300 J')] }],
      respuesta: ['Cede ', pQ('300 J'), ' de calor'] },
    { nivel: 1, titulo: 'Sin calor',
      enunciado: ['Un gas en una funda aislante recibe 250 J de trabajo al ser comprimido. ¿Cuánto cambia su energía interna?'],
      datos: [D.primera, D.signos],
      solucion: [{ texto: 'Aislado: Q = 0. El trabajo entra, W = −250 J:', ecuacion: ['ΔU = 0 − (−250) = ', neg('250 J')] }],
      respuesta: ['ΔU = ', neg('250 J'), ': el gas se calienta'] },
    { nivel: 1, titulo: 'De cv a cp',
      enunciado: ['Un gas tiene un calor molar a volumen fijo de 20 J/(mol·K). ¿Cuánto vale su calor molar a presión fija?'],
      datos: [D.cpcv, D.R],
      solucion: [{ texto: 'A presión fija se suma R:', ecuacion: [CP, ' = 20 + 8,31 = ', neg('28,31 J/(mol·K)')] }],
      respuesta: [CP, ' = ', neg('28,31 J/(mol·K)')] },
    { nivel: 2, titulo: 'El trabajo de un isobárico',
      enunciado: ['3 mol de un gas ideal se calientan 40 K con la presión fija. ¿Cuánto trabajo hacen al expandirse?'],
      datos: [D.trabajo, D.estado, D.R],
      solucion: [
        { texto: 'Con la presión fija, P · ΔV es lo mismo que n · R · ΔT.' },
        { texto: 'Se reemplaza:', ecuacion: ['W = 3 · 8,31 · 40 = ', neg('997,2 J')] },
      ],
      respuesta: ['W = ', neg('997,2 J')] },
    { nivel: 2, titulo: 'Las tres cuentas de un isobárico',
      enunciado: ['1 mol de helio se calienta de 300 K a 400 K con la presión fija. ¿Cuánto calor recibe y cuánto de ese calor sale como trabajo?'],
      datos: [D.du, D.mono, D.R, D.primera],
      solucion: [
        { texto: ['La energía interna sube n · ', CV, ' · ΔT; el trabajo es n · R · ΔT:'], ecuacion: ['ΔU = 1 · 1,5 · 8,31 · 100 = 1246,5 J', SEP, 'W = 831 J'] },
        { texto: 'El calor paga las dos cosas:', ecuacion: [QQ, ' = 1246,5 + 831 = ', pQ('2077,5 J')] },
      ],
      respuesta: [QQ, ' = ', pQ('2077,5 J'), ', y W = 831 J'] },
    { nivel: 2, titulo: 'Oxígeno a volumen fijo',
      enunciado: ['2 mol de oxígeno, un gas diatómico, se calientan 20 K en un tanque rígido. ¿Cuánto calor reciben?'],
      datos: [D.du, D.diato, D.R],
      solucion: [
        { texto: ['Diatómico: ', CV, ' = 2,5 · R. Sin trabajo, el calor es la energía interna:'], ecuacion: [QQ, ' = 2 · 2,5 · 8,31 · 20 = ', pQ('831 J')] },
      ],
      respuesta: [QQ, ' = ', pQ('831 J')] },
    { nivel: 2, titulo: 'Cuánto se enfría',
      enunciado: ['1 mol de helio, sin intercambiar calor, se expande y hace 249,3 J de trabajo. ¿Cuánto baja su temperatura?'],
      datos: [D.du, D.mono, D.R, D.primera],
      solucion: [
        { texto: 'Sin calor, ΔU = −W = −249,3 J. Se despeja el cambio de temperatura:', ecuacion: [DT, ' = ', frac('−249,3', '1 · 1,5 · 8,31'), ' = ', pT('−20 K')] },
      ],
      respuesta: ['Baja ', pT('20 K')] },
    { nivel: 2, titulo: 'Calor en kilojoules',
      enunciado: ['Un gas ideal se expande a temperatura fija y recibe 0,5 kJ de calor. ¿Cuánto trabajo hace?'],
      datos: [D.primera, D.kj, 'La energía interna de un gas ideal depende solo de su temperatura'],
      solucion: [
        { texto: 'Temperatura fija: ΔU = 0, así que todo el calor sale como trabajo.', ecuacion: ['W = ', QQ, ' = ', neg('500 J')] },
      ],
      respuesta: ['W = ', neg('500 J')] },
    { nivel: 3, titulo: 'Helio a presión fija',
      enunciado: ['4 mol de helio se calientan 25 K con la presión fija. ¿Cuánto calor reciben?'],
      alternativas: ['1246,5 J', '831 J', '2908,5 J', '3324 J', '2077,5 J'],
      datos: [D.mono, D.R, ['Presión fija: ', QQ, ' = n · ', CP, ' · ', DT]],
      solucion: [
        { texto: ['Monoatómico a presión fija: ', CP, ' = 2,5 · R.'], ecuacion: [QQ, ' = 4 · 2,5 · 8,31 · 25 = ', pQ('2077,5 J')] },
        { texto: ['1246,5 J usa ', CV, ' y olvida el trabajo; 831 J es solo el trabajo; 2908,5 J usa 3,5 · R, que es de un diatómico; 3324 J suma ', CV, ' y ', CP, '.'] },
      ],
      respuesta: [neg('E'), ', ', pQ('2077,5 J')] },
    { nivel: 3, titulo: 'Una compresión sin calor',
      enunciado: ['2 mol de helio, sin intercambiar calor, se comprimen y su temperatura sube 40 K. ¿Cuánto trabajo hace el gas?'],
      alternativas: ['0 J', '997,2 J', '−997,2 J', '−1662 J', '−664,8 J'],
      datos: [D.du, D.mono, D.R, D.primera, D.signos],
      solucion: [
        { texto: 'La energía interna sube 2 · 1,5 · 8,31 · 40 = 997,2 J. Sin calor, W = −ΔU:', ecuacion: ['W = ', neg('−997,2 J')] },
        { texto: '0 J cree que sin calor no hay trabajo; 997,2 J olvida que el gas recibe el trabajo; −1662 J usa el calor molar a presión fija; −664,8 J usa solo R.' },
      ],
      respuesta: [neg('C'), ', −997,2 J'] },
    { nivel: 3, titulo: 'Una expansión a temperatura fija',
      enunciado: ['Un gas ideal se expande a temperatura fija y hace 600 J de trabajo. ¿Cuánto cambia su energía interna y cuánto calor recibe?'],
      alternativas: ['ΔU = 0 y Q = 600 J', 'ΔU = 0 y Q = 0', 'ΔU = −600 J y Q = 0', 'ΔU = 600 J y Q = 1200 J', 'ΔU = 0 y Q = −600 J'],
      datos: [D.primera, D.signos, 'La energía interna de un gas ideal depende solo de su temperatura'],
      solucion: [
        { texto: 'Temperatura fija: ΔU = 0. El calor paga todo el trabajo:', ecuacion: [QQ, ' = 0 + 600 = ', pQ('600 J')] },
        { texto: '«ΔU = 0 y Q = 0» cree que sin cambio de temperatura no hay calor; «ΔU = −600 J y Q = 0» es un proceso adiabático; «ΔU = 600 J y Q = 1200 J» suma el trabajo a U; «ΔU = 0 y Q = −600 J» cambia el signo del calor.' },
      ],
      respuesta: [neg('A'), ', ΔU = 0 y ', pQ('Q = 600 J')] },
    { nivel: 3, titulo: 'Aire en un tanque',
      enunciado: ['0,5 mol de aire, un gas diatómico, reciben 831 J de calor en un tanque rígido. ¿Cuánto sube su temperatura?'],
      alternativas: ['unos 133,3 K', 'unos 57,1 K', '200 K', '80 K', '40 K'],
      datos: [D.du, D.diato, D.R],
      solucion: [
        { texto: ['Sin trabajo, el calor es n · ', CV, ' · ΔT, con ', CV, ' = 2,5 · R:'], ecuacion: [DT, ' = ', frac('831', '0,5 · 2,5 · 8,31'), ' = ', pT('80 K')] },
        { texto: 'Unos 133,3 K usan el calor molar del helio; unos 57,1 K usan el de presión fija; 200 K olvidan el 2,5; 40 K olvidan los 0,5 mol.' },
      ],
      respuesta: [neg('D'), ', ', pT('80 K')] },
    { nivel: 3, titulo: 'De volumen fijo a presión fija',
      enunciado: ['Calentar cierta cantidad de helio 10 K pide 300 J con el volumen fijo. ¿Cuánto pide calentarla 10 K con la presión fija?'],
      alternativas: ['300 J', '500 J', '180 J', '420 J', '800 J'],
      datos: [D.mono, ['Volumen fijo: ', QQ, ' = n · ', CV, ' · ', DT], ['Presión fija: ', QQ, ' = n · ', CP, ' · ', DT]],
      solucion: [
        { texto: ['Mismo n y mismo ΔT: los calores van como ', CP, ' a ', CV, ', 2,5 a 1,5.'], ecuacion: [QQ, ' = 300 · ', frac('2,5', '1,5'), ' = ', pQ('500 J')] },
        { texto: '300 J cree que pide lo mismo; 180 J invierte la razón; 420 J usa la razón de un diatómico; 800 J suma los dos calores.' },
      ],
      respuesta: [neg('B'), ', ', pQ('500 J')] },
  ];

  // Así se resuelve y Ahora tú: el calor a volumen fijo (helio u oxígeno); el calor a presión fija (helio); el trabajo de
  // una expansión adiabática (helio).
  const GAS = { 1.5: 'helio', 2.5: 'oxígeno' };
  function casoProceso(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const cv = r.de([1.5, 2.5]), n = r.de(resuelto ? [2, 4] : [1, 3, 0.5]), dT = r.de(resuelto ? [30, 60] : [10, 20, 40, 50]);
      const bien = n * cv * R_ * dT, err = [n * (cv + 1) * R_ * dT, n * R_ * dT, 0];
      return lejos(bien, v => `${f(v, 2)} J`, ...err) && { tipo, cv, n, dT, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const n = r.de(resuelto ? [2, 4] : [1, 3, 0.5]), dT = r.de(resuelto ? [30, 60] : [10, 20, 40, 50]);
      const bien = n * 2.5 * R_ * dT, err = [n * 1.5 * R_ * dT, n * R_ * dT, n * 3.5 * R_ * dT];
      return lejos(bien, v => `${f(v, 2)} J`, ...err) && { tipo, n, dT, bien, err };
    });
    return elegir(() => {
      const n = r.de(resuelto ? [2, 4] : [1, 3, 0.5]), dT = r.de(resuelto ? [30, 60] : [10, 20, 40, 50]);
      const bien = n * 1.5 * R_ * dT, err = [-bien, 0, n * 2.5 * R_ * dT];
      return lejos(bien, v => `${f(v, 2)} J`, ...err) && { tipo, n, dT, bien, err };
    });
  }
  const datoGas = cv => cv === 1.5 ? D.mono : D.diato;

  const procesos = {
    id: 'cuatro-procesos',
    titulo: 'Cuatro procesos del gas',
    pregunta: '¿Qué cambia en un gas si se fija su volumen, presión, temperatura o calor?',
    temas: ['Procesos y diagrama P-V', 'cp y cv'],
    pieza: 'fis-termo',
    aprendizaje: 'Cada proceso fija algo: V (W = 0), P (W = P · ΔV), T (ΔU = 0) o el calor (Q = 0); y ΔU solo depende de ΔT.',
    actividad: 'Cambiar el mismo gas de tres maneras y comparar su calor, su trabajo y su energía.',
    lee: {
      tarjetas: [
        { titulo: 'Tres maneras de cambiar un gas', texto: ['En el juego, el mismo helio cambia de tres maneras: con el pistón trabado, el volumen queda fijo; con una pesa libre encima, la presión queda fija; con una funda aislante alrededor, no entra ni sale calor. La cuarta manera llega después del juego.'],
          dibujo: FIG({ escena: 'cilindro', cil: { V: 3, funda: true, P: 'P = 200 kPa', T: 'T = 300 K' } }) },
        { titulo: 'El calor molar', texto: ['Cuánto calor pide un mol de gas para subir 1 K se llama calor molar. A volumen fijo se escribe ', CV, ' y a presión fija, ', CP, '. Para el helio, el calor molar a volumen fijo es 1,5 veces R. Los signos de ', QQ, ' y W son los de siempre.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Elige una manera y mueve el avance. Mira la temperatura y las tres barras: el calor que entra, el trabajo que hace el gas y el cambio de su energía interna.'] },
      ],
    },
    ejemplos: EJEMPLOS_PROCESOS,
    juega: {
      pieza: 'fis-termo',
      consigna: 'El mismo helio empieza en 3 L, 200 kPa y 300 K. Elige cómo cambia y mueve el avance.',
      mision: {
        texto: 'Busca el proceso en que el gas se enfría sin perder calor.',
        logrado: val => val.p === 'adiabatico' && val.s === 100,
        bien: 'Eso es: Q = 0, y el gas paga su trabajo enfriándose.',
        pista: 'Prueba las tres maneras hasta el final y mira el termómetro y la barra de Q.',
      },
      voz: '¿Se puede enfriar un gas sin sacarle calor?',
      leyenda: [
        { s: QQ, t: 'calor que recibe el gas' },
        { s: 'W', t: 'trabajo que hace el gas' },
        { s: TT, t: 'temperatura del gas, en kelvin' },
        { s: 'ΔU', t: 'cambio de la energía interna del gas' },
      ],
      controles: [
        { id: 'p', etiqueta: 'Cómo cambia', opciones: [{ valor: 'isocorico', texto: 'pistón trabado' }, { valor: 'isobarico', texto: 'pesa libre' }, { valor: 'adiabatico', texto: 'funda aislante' }], inicio: 'isocorico' },
        { id: 's', etiqueta: 'Avance del proceso', min: 0, max: 100, paso: 25, inicio: 0, unidad: '%', decimales: 0 },
      ],
      dibujo: val => procesoJuego(val),
      lectura: val => { const e = proceso(val); return [QQ, ` = ${f(e.Q)} J, W = ${f(e.W)} J y ΔU = ${f(e.du)} J`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Un gas ideal se expande lentamente con su temperatura fija y hace 400 J de trabajo. ¿Cuánto calor recibe?',
      datos: ['La energía interna de un gas ideal depende solo de su temperatura', D.signos],
      opciones: [
        { id: 'c', texto: '400 J', correcta: true },
        { id: 'cero', texto: '0 J: la temperatura no cambia', error: 'T11',
          siFuera: 'Es cierto que la temperatura no cambia, y por eso su energía interna tampoco. Pero el gas hace 400 J de trabajo, y esa energía tiene que entrar como calor.' },
        { id: 'menos', texto: '−400 J', error: 'TD-SIGNO',
          siFuera: 'Es cierto que el calor mide 400 J. Pero entra al gas para pagar el trabajo que hace: es positivo.' },
        { id: 'nose', texto: 'Falta saber la temperatura', error: 'TD-FALTA',
          siFuera: 'Es cierto que no se sabe cuánto vale la temperatura. Pero no hace falta: basta que no cambie para que la energía interna tampoco cambie.' },
      ],
      dibujo: isoterma4(false),
      revelar: isoterma4(true),
      coincide: 'Coincide: a temperatura fija, ΔU = 0; los 400 J de calor que entran salen enteros como trabajo.',
    },
    mira: {
      haz: ['Suelta el pistón', 'Busca la diferencia', 'Deja fija la temperatura', 'Ponle la funda', 'Compara los ΔU'],
      pieza: 'fis-termo',
      datos: { pasos: [
        { escena: 'cilindro', cil: { V: 3, traba: true, fuego: true, T: 'T = 400 K', Q: { texto: 'Q = 300 J' } }, panel: barras3(300, 0, 300, 500) },
        { escena: 'cilindro', cil: { V: 4, pesa: true, fuego: true, T: 'T = 400 K', Q: { texto: 'Q = 500 J' }, W: { texto: 'W = 200 J' } }, panel: barras3(500, 200, 300, 500) },
        { escena: 'cilindro', cil: { V: 4, pesa: true, fuego: true, T: 'T = 400 K', Q: { texto: 'Q = 500 J' }, W: { texto: 'W = 200 J' } }, panel: barras3(500, 200, 300, 500) },
        { escena: 'cilindro', cil: { V: 4.5, fuego: true, T: 'T = 300 K fija', Q: { texto: 'Q = 400 J' }, W: { texto: 'W = 400 J' } }, panel: barras3(400, 400, 0, 500) },
        { escena: 'cilindro', cil: { V: 5.5, funda: true, T: 'T = 200 K', W: { texto: 'W = 300 J' } }, panel: barras3(0, 300, -300, 500) },
        { escena: 'cilindro', cil: { V: 3, traba: true, fuego: true, T: 'T = 400 K', Q: { texto: 'Q = 300 J' } }, panel: barras3(300, 0, 300, 500) },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Con el pistón trabado, el volumen no cambia: W = 0. Todo el calor se queda como energía interna, y se calcula con el calor molar a volumen fijo. Es un proceso isocórico.', ecuacion: [QQ, ' = ΔU = n · ', CV, ' · ', DT, ' = 300 J'] },
        { estado: { paso: 1 }, texto: 'Con la pesa libre, la presión no cambia: el gas se expande y hace trabajo. Para subir los mismos 100 K pide más calor.', ecuacion: [QQ, ' = ΔU + W = 300 + 200 = 500 J'] },
        { estado: { paso: 2 }, texto: 'La diferencia es el trabajo, n · R · ΔT. Por eso el calor molar a presión fija supera al de volumen fijo justo en R.', ecuacion: [CP, ' − ', CV, ' = R', SEP, 'helio: ', CV, ' = 1,5 R, ', CP, ' = 2,5 R'] },
        { estado: { paso: 3 }, texto: 'A temperatura fija, en un proceso isotérmico, la energía interna no cambia: todo el calor que entra sale como trabajo.', ecuacion: ['ΔU = 0', SEP, QQ, ' = W = 400 J'] },
        { estado: { paso: 4 }, texto: 'Con la funda aislante no entra calor: es un proceso adiabático. El gas paga el trabajo con su energía interna y se enfría.', ecuacion: [QQ, ' = 0', SEP, 'ΔU = −W = −300 J'] },
        { estado: { paso: 5 }, texto: 'En todos los procesos, el cambio de energía interna solo mira cuánto cambia la temperatura, con el calor molar a volumen fijo.', ecuacion: ['ΔU = n · ', CV, ' · ', DT] },
      ],
    },
    regla: {
      texto: 'Cada proceso fija algo: el volumen (isocórico), la presión (isobárico), la temperatura (isotérmico) o el calor, que no entra ni sale (adiabático). En el adiabático, el trabajo sale de la energía interna: el gas se enfría al expandirse. ΔU depende solo del cambio de temperatura, y el calor molar a presión fija supera en R al de volumen fijo.',
      ecuacion: ['isocórico: W = 0', SEP, 'isobárico: W = ', PP, ' · ', DV, SEP, 'isotérmico: ΔU = 0 y ', QQ, ' = W', SEP, 'adiabático: ', QQ, ' = 0 y ΔU = −W', SEP, 'ΔU = n · ', CV, ' · ', DT, SEP, CP, ' − ', CV, ' = R'],
      condicion: 'el gas es ideal y cambia despacio; a volumen fijo, el calor molar es 1,5 · R si es monoatómico y 2,5 · R si es diatómico.',
      voz: 'Fija algo, y la primera ley dice el resto.',
      dibujo: isoterma4(true),
    },
    mundo: {
      hecho: 'El aire que sube por un cerro se enfría solo',
      parrafos: [
        'Cuando el viento empuja el aire cerro arriba, ese aire llega a donde la presión es menor y se expande. El aire seco que sube así se enfría unos 10 °C por cada kilómetro, sin entregarle calor a nadie. Si se enfría lo bastante, su vapor de agua se vuelve gotitas y aparece una nube.',
        ['El aire casi no intercambia calor con el aire que lo rodea: es un proceso adiabático. Al expandirse hace trabajo, y con Q = 0:',
          { linea: ['ΔU = −W'] },
          'su energía interna baja, y su temperatura también, aunque nadie le saque calor.'],
      ],
      pregunta: {
        texto: 'Una masa de aire seco está a 20 °C al pie de un cerro. Sube 1,5 km por la ladera sin recibir ni ceder calor. ¿A qué temperatura llega, más o menos?',
        opciones: [
          { id: 'c', texto: 'Unos 5 °C', correcta: true },
          { id: 'igual', texto: '20 °C: no perdió calor', error: 'T4',
            siFuera: 'Es cierto que no perdió calor. Pero al expandirse hizo trabajo, y esa energía salió de su energía interna: se enfrió.' },
          { id: 'sube', texto: 'Unos 35 °C', error: 'TD-SIGNO',
            siFuera: 'Es cierto que su temperatura cambia unos 15 °C. Pero el aire que se expande gasta energía al empujar: se enfría, no se calienta.' },
        ],
        porque: 'Sin calor, el trabajo que hace al expandirse sale de su energía interna: baja unos 10 °C por kilómetro, unos 15 °C en 1,5 km.',
      },
      fuente: 'NOAA National Weather Service, glosario: «dry adiabatic lapse rate» (unos 9,8 °C por kilómetro).',
    },
    resuelve: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm + 900), q = casoProceso(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`En un tanque rígido, ${f(q.n)} mol de ${GAS[q.cv]} ${pl(q.n, 'se calienta', 'se calientan')} ${f(q.dT)} K. ${pl(q.n, '¿Cuánto calor recibe?', '¿Cuánto calor reciben?')}`],
            dibujo: FIG({ escena: 'cilindro', cil: { V: 3, traba: true, fuego: true, T: `ΔT = ${f(q.dT)} K`, Q: { texto: 'Q = ?' } } }),
            datos: [D.du, datoGas(q.cv), D.R],
            pasos: [
              { tipo: 'pide', texto: ['Piden el calor ', QQ, '.'] },
              { tipo: 'datos', texto: [`${f(q.n)} mol de ${GAS[q.cv]}, con `, CV, ` = ${f(q.cv)} · R; sube ${f(q.dT)} K; el volumen no cambia.`] },
              { tipo: 'regla', texto: 'A volumen fijo no hay trabajo: el calor es todo energía interna.', ecuacion: [QQ, ' = ΔU = n · ', CV, ' · ', DT] },
              { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [QQ, ` = ${f(q.n)} · ${f(q.cv)} · 8,31 · ${f(q.dT)} = `, pQ(`${f(q.bien, 2)} J`)] },
              { tipo: 'sentido', texto: 'A presión fija habría pedido más: parte del calor se iría como trabajo.' },
            ],
            respuesta: [QQ, ' = ', pQ(`${f(q.bien, 2)} J`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`${f(q.n)} mol de helio ${pl(q.n, 'se calienta', 'se calientan')} ${f(q.dT)} K con la presión fija. ${pl(q.n, '¿Cuánto calor recibe?', '¿Cuánto calor reciben?')}`],
            dibujo: FIG({ escena: 'cilindro', cil: { V: 4, pesa: true, fuego: true, T: `ΔT = ${f(q.dT)} K`, Q: { texto: 'Q = ?' } } }),
            datos: [D.mono, D.R, ['Presión fija: ', QQ, ' = n · ', CP, ' · ', DT]],
            pasos: [
              { tipo: 'pide', texto: ['Piden el calor ', QQ, ' a presión fija.'] },
              { tipo: 'datos', texto: [`${f(q.n)} mol de helio, monoatómico: `, CP, ` = 2,5 · R; sube ${f(q.dT)} K.`] },
              { tipo: 'regla', texto: ['A presión fija, el calor paga la energía interna y el trabajo: va ', CP, '.'], ecuacion: [QQ, ' = n · ', CP, ' · ', DT] },
              { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [QQ, ` = ${f(q.n)} · 2,5 · 8,31 · ${f(q.dT)} = `, pQ(`${f(q.bien, 2)} J`)] },
              { tipo: 'sentido', texto: `De eso, ${f(q.n * R_ * q.dT, 2)} J salen como trabajo y el resto sube la energía interna.` },
            ],
            respuesta: [QQ, ' = ', pQ(`${f(q.bien, 2)} J`)],
          };
        }
        return {
          enunciado: [`${f(q.n)} mol de helio, en una funda aislante, ${pl(q.n, 'se expande', 'se expanden')} y su temperatura baja ${f(q.dT)} K. ${pl(q.n, '¿Cuánto trabajo hace?', '¿Cuánto trabajo hacen?')}`],
          dibujo: FIG({ escena: 'cilindro', cil: { V: 5, funda: true, T: `baja ${f(q.dT)} K`, W: { texto: 'W = ?' } } }),
          datos: [D.du, D.mono, D.R, D.primera],
          pasos: [
            { tipo: 'pide', texto: 'Piden el trabajo W que hace el gas.' },
            { tipo: 'datos', texto: `${f(q.n)} mol de helio; Q = 0 por la funda; la temperatura baja ${f(q.dT)} K.` },
            { tipo: 'regla', texto: 'Sin calor, el trabajo sale de la energía interna: W = −ΔU.', ecuacion: ['W = −ΔU = −n · ', CV, ' · ', DT] },
            { tipo: 'cuentas', texto: `ΔU = ${f(q.n)} · 1,5 · 8,31 · (−${f(q.dT)}) = −${f(q.bien, 2)} J.`, ecuacion: ['W = ', neg(`${f(q.bien, 2)} J`)] },
            { tipo: 'sentido', texto: 'Positivo: el gas se expande. Lo paga con su energía interna, y por eso se enfría.' },
          ],
          respuesta: ['W = ', neg(`${f(q.bien, 2)} J`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm), q = casoProceso((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`En un tanque rígido, ${f(q.n)} mol de ${GAS[q.cv]} ${pl(q.n, 'se calienta', 'se calientan')} ${f(q.dT)} K. ${pl(q.n, '¿Cuánto calor recibe?', '¿Cuánto calor reciben?')}`],
            datos: [D.du, datoGas(q.cv), D.R],
            opciones: opciones(q.bien, [
              { id: 'cp', valor: q.err[0], error: 'TD-CP', siFuera: t => `Usar n y ΔT está bien, pero a volumen fijo va el calor molar a volumen fijo: no hay trabajo que pagar. Con el de presión fija sale ${t}.` },
              { id: 'sin-cv', valor: q.err[1], error: 'TD-SIN-CV', siFuera: t => `Usar n, R y ΔT está bien, pero falta el ${f(q.cv)} del calor molar. Sin él sale ${t}.` },
              { id: 'cero', valor: q.err[2], error: 'TD-CERO', siFuera: t => `Es cierto que a volumen fijo no hay trabajo. Pero el gas sí recibe calor, y no ${t}: es justo lo que sube su energía interna.` },
            ], v => `${f(v, 2)} J`),
            solucion: { texto: ['Sin trabajo, Q = ΔU, con ', CV, ` = ${f(q.cv)} · R:`], ecuacion: [QQ, ` = ${f(q.n)} · ${f(q.cv)} · 8,31 · ${f(q.dT)} = `, pQ(`${f(q.bien, 2)} J`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`${f(q.n)} mol de helio ${pl(q.n, 'se calienta', 'se calientan')} ${f(q.dT)} K con la presión fija. ${pl(q.n, '¿Cuánto calor recibe?', '¿Cuánto calor reciben?')}`],
            datos: [D.mono, D.R, ['Presión fija: ', QQ, ' = n · ', CP, ' · ', DT]],
            opciones: opciones(q.bien, [
              { id: 'cv', valor: q.err[0], error: 'T8', siFuera: t => `${t} es lo que sube la energía interna. Pero a presión fija el gas también se expande y hace trabajo, y eso también lo paga el calor.` },
              { id: 'solo-w', valor: q.err[1], error: 'TD-SOLO-W', siFuera: t => `${t} es solo el trabajo, n · R · ΔT. Falta lo que sube la energía interna.` },
              { id: 'diato', valor: q.err[2], error: 'TD-GAS', siFuera: t => `Usar el calor molar a presión fija está bien, pero 3,5 · R es el de un gas diatómico; el helio tiene 2,5 · R. Con 3,5 sale ${t}.` },
            ], v => `${f(v, 2)} J`),
            solucion: { texto: ['Con ', CP, ' = 2,5 · R:'], ecuacion: [QQ, ` = ${f(q.n)} · 2,5 · 8,31 · ${f(q.dT)} = `, pQ(`${f(q.bien, 2)} J`)] },
          };
        }
        return {
          pregunta: [`${f(q.n)} mol de helio, en una funda aislante, ${pl(q.n, 'se expande', 'se expanden')} y su temperatura baja ${f(q.dT)} K. ${pl(q.n, '¿Cuánto trabajo hace?', '¿Cuánto trabajo hacen?')}`],
          datos: [D.du, D.mono, D.R, D.primera],
          opciones: opciones(q.bien, [
            { id: 'signo', valor: q.err[0], error: 'T9', siFuera: t => `El tamaño está bien, pero el gas se expande: el trabajo que hace es positivo. Con el signo al revés sale ${t}.` },
            { id: 'cero', valor: q.err[1], error: 'T4', siFuera: t => `Es cierto que no entra ni sale calor. Pero el gas se expande y empuja: hace trabajo, no ${t}, y lo paga con su energía interna.` },
            { id: 'cp', valor: q.err[2], error: 'TD-CP', siFuera: t => `Usar W = −ΔU está bien, pero la energía interna lleva el calor molar a volumen fijo, 1,5 · R. Con 2,5 · R sale ${t}.` },
          ], v => `${f(v, 2)} J`),
          solucion: { texto: 'Sin calor, W = −ΔU:', ecuacion: [`W = ${f(q.n)} · 1,5 · 8,31 · ${f(q.dT)} = `, neg(`${f(q.bien, 2)} J`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 5: ciclos y eficiencia. El cilindro de un motor con su ciclo rectangular en el diagrama P–V: abajo 100 kPa, a la
  // izquierda 2 L; se eligen la presión alta y el volumen máximo. El juego no muestra el calor. Se reserva: en un ciclo de
  // 300 J de trabajo neto, el calor neto es 300 J (Predice; T10 de Wattanakasiwich y otros 2013, T9 y TD-FALTA).
  // =====================================================================================================================
  const PV_CICLO = { tipo: 'pv', x: { max: 7, paso: 1, cada: 2 }, y: { max: 500, paso: 100, cada: 2 } };
  const W_CICLO = val => (val.Pa - 100) * (val.Vb - 2);
  const rect4 = (V1, V2, P1, P2) => [[V1, P1], [V1, P2], [V2, P2], [V2, P1], [V1, P1]];
  const cicloJuego = val => FIG({ escena: 'cilindro',
    cil: { V: val.Vb, P: `P: 100 a ${f(val.Pa)} kPa`, abajo: `V: 2 a ${f(val.Vb)} L` },
    panel: Object.assign({}, PV_CICLO, { caminos: [{ puntos: rect4(2, val.Vb, 100, val.Pa) }], areas: [{ puntos: rect4(2, val.Vb, 100, val.Pa).slice(0, 4), cerrada: true }] }) });
  const cicloPredice = conQ => PV({ caminos: [{ puntos: rect4(2, 4, 100, 250) }], areas: [{ puntos: rect4(2, 4, 100, 250).slice(0, 4), cerrada: true, rotulo: 'W neto = 300 J', en: [3, 335] }],
    textos: conQ ? [{ x: 296, y: 20, t: 'Q neto = 300 J', ancla: 'end', color: 'f', peso: 700 }] : [] });
  const motorFig = (qcal, w, qfrio, extra = {}) => FIG(Object.assign({ escena: 'motor', qcal, w, qfrio,
    textoQcal: `Q_{cal} = ${f(qcal)} J`, textoW: `W = ${f(w)} J`, textoQfrio: `Q_{frío} = ${f(qfrio)} J` }, extra));

  // Ejemplos de la idea 5. Cuentas rehechas aparte en termodinamica.test.js: 200·3; 500/2000; 1500 − 450; 0; 800 − 500;
  // 0,3·2000; 500/0,2; 200·2/2; −600; 200·30; 200·3/2400; 800/0,4 − 800; 1000 + 500 − 1200; 200 000·0,004;
  // 300/1000 y 300/1500. Letras de nivel 3: A, E, B, D, C.
  const EJEMPLOS_CICLO = [
    { nivel: 1, titulo: 'Un ciclo rectangular',
      figura: PV({ caminos: [{ puntos: rect4(1, 4, 100, 300) }], areas: [{ puntos: rect4(1, 4, 100, 300).slice(0, 4), cerrada: true, rotulo: 'W neto = ?', en: [2.5, 200] }] }),
      enunciado: ['Un gas recorre el rectángulo del diagrama: de 1 L a 4 L, entre 100 kPa y 300 kPa, en el sentido del reloj. ¿Cuánto trabajo neto da por vuelta?'],
      datos: ['El trabajo neto de un ciclo es el área encerrada', D.kpaL],
      solucion: [{ texto: 'El área del rectángulo: 3 L de ancho por 200 kPa de alto.', ecuacion: ['W = 200 · 3 = ', neg('600 J')] }],
      respuesta: ['W = ', neg('600 J')] },
    { nivel: 1, titulo: 'La eficiencia de un motor',
      enunciado: ['Un motor recibe 2000 J de calor por vuelta y da 500 J de trabajo. ¿Cuál es su eficiencia?'],
      datos: [D.eta],
      solucion: [{ texto: 'Lo que da entre lo que recibe:', ecuacion: ['η = ', frac('500', '2000'), ' = 0,25 = ', neg('25 %')] }],
      respuesta: ['η = ', neg('25 %')] },
    { nivel: 1, titulo: 'El calor que echa',
      figura: motorFig(1500, 450, 0, { textoQfrio: 'Q_{frío} = ?' }),
      enunciado: ['Un motor recibe 1500 J de calor por vuelta y da 450 J de trabajo. ¿Cuánto calor echa al aire?'],
      datos: [D.motor],
      solucion: [{ texto: 'Lo que entra y no sale como trabajo sale como calor:', ecuacion: [QFRIO, ' = 1500 − 450 = ', pQ('1050 J')] }],
      respuesta: [QFRIO, ' = ', pQ('1050 J')] },
    { nivel: 1, titulo: 'Tres vueltas',
      enunciado: ['Un gas da tres vueltas completas a un ciclo. ¿Cuánto cambia su energía interna al final?'],
      datos: [D.ciclo],
      solucion: [{ texto: 'Cada vuelta termina en el mismo estado, con la misma temperatura:', ecuacion: ['ΔU = ', neg('0 J')] }],
      respuesta: ['ΔU = ', neg('0 J')] },
    { nivel: 1, titulo: 'Calor que entra y que sale',
      enunciado: ['En una vuelta, un gas recibe 800 J de calor y cede 500 J. ¿Cuánto trabajo neto da?'],
      datos: [D.ciclo, D.primera],
      solucion: [{ texto: 'El calor neto es 800 − 500 = 300 J, y en un ciclo es igual al trabajo neto.', ecuacion: ['W = ', neg('300 J')] }],
      respuesta: ['W = ', neg('300 J')] },
    { nivel: 2, titulo: 'Con la eficiencia',
      enunciado: ['Un motor tiene una eficiencia del 30 % y recibe 2000 J de calor por vuelta. ¿Cuánto trabajo da?'],
      datos: [D.eta],
      solucion: [
        { texto: 'Se despeja el trabajo:', ecuacion: ['W = η · ', QCAL, ' = 0,3 · 2000 = ', neg('600 J')] },
      ],
      respuesta: ['W = ', neg('600 J')] },
    { nivel: 2, titulo: 'Cuánto calor pide',
      enunciado: ['Un motor del 20 % de eficiencia da 500 J de trabajo por vuelta. ¿Cuánto calor recibe?'],
      datos: [D.eta],
      solucion: [
        { texto: 'Se despeja el calor que entra:', ecuacion: [QCAL, ' = ', frac('W', 'η'), ' = ', frac('500', '0,2'), ' = ', pQ('2500 J')] },
      ],
      respuesta: [QCAL, ' = ', pQ('2500 J')] },
    { nivel: 2, titulo: 'Un ciclo triangular',
      figura: PV({ caminos: [{ puntos: [[1, 100], [1, 300], [3, 100], [1, 100]] }], areas: [{ puntos: [[1, 100], [1, 300], [3, 100]], cerrada: true, rotulo: 'W = ?', en: [1.95, 120] }] }),
      enunciado: ['Un gas recorre el triángulo del diagrama: de 1 L y 100 kPa sube a 300 kPa, baja en recta hasta 3 L y 100 kPa, y vuelve. ¿Cuánto trabajo neto da?'],
      datos: ['El trabajo neto de un ciclo es el área encerrada', D.kpaL],
      solucion: [
        { texto: 'El área encerrada es un triángulo de 2 L de base y 200 kPa de alto; se recorre en el sentido del reloj.' },
        { texto: 'Base por altura entre dos:', ecuacion: ['W = ', frac('2 · 200', '2'), ' = ', neg('200 J')] },
      ],
      respuesta: ['W = ', neg('200 J')] },
    { nivel: 2, titulo: 'El ciclo al revés',
      enunciado: ['El ciclo rectangular de 600 J de trabajo neto se recorre ahora al revés, contra el sentido del reloj. ¿Cuánto trabajo neto da el gas?'],
      datos: ['El trabajo neto de un ciclo es el área encerrada', D.signos],
      solucion: [
        { texto: 'Al revés, el gas se expande con la presión baja y se comprime con la alta: recibe más trabajo del que hace.', ecuacion: ['W = ', neg('−600 J')] },
      ],
      respuesta: ['W = ', neg('−600 J'), ': el gas recibe trabajo'] },
    { nivel: 2, titulo: 'La potencia de un motor',
      enunciado: ['Un motor da 200 J de trabajo por vuelta y da 30 vueltas cada segundo. ¿Cuánta potencia entrega?'],
      datos: ['Potencia = trabajo / tiempo; 1 W = 1 J/s'],
      solucion: [
        { texto: 'En un segundo da 30 · 200 = 6000 J:', ecuacion: ['potencia = ', neg('6000 W')] },
      ],
      respuesta: ['Potencia: ', neg('6000 W')] },
    { nivel: 3, titulo: 'La eficiencia de un ciclo',
      enunciado: ['Un gas recorre un rectángulo de 2 L a 5 L, entre 100 kPa y 300 kPa, en el sentido del reloj. En cada vuelta recibe 2400 J de calor. ¿Cuál es la eficiencia?'],
      alternativas: ['25 %', '37,5 %', '12,5 %', '75 %', '20 %'],
      datos: ['El trabajo neto de un ciclo es el área encerrada', D.eta, D.kpaL],
      solucion: [
        { texto: 'El trabajo neto es el área: 200 · 3 = 600 J.', ecuacion: ['η = ', frac('600', '2400'), ' = ', neg('25 %')] },
        { texto: '37,5 % usa el área bajo el tramo de arriba, 900 J; 12,5 % usa la de abajo, 300 J; 75 % es la parte que se pierde; 20 % divide entre 2400 + 600.' },
      ],
      respuesta: [neg('A'), ', 25 %'] },
    { nivel: 3, titulo: 'Lo que se echa al aire',
      enunciado: ['Un motor del 40 % de eficiencia da 800 J de trabajo por vuelta. ¿Cuánto calor echa al aire en cada vuelta?'],
      alternativas: ['2000 J', '320 J', '480 J', '2800 J', '1200 J'],
      datos: [D.eta, D.motor],
      solucion: [
        { texto: 'Recibe 800 / 0,4 = 2000 J; lo que no sale como trabajo sale como calor:', ecuacion: [QFRIO, ' = 2000 − 800 = ', pQ('1200 J')] },
        { texto: '2000 J es el calor que recibe; 320 J multiplica 800 por 0,4; 480 J multiplica 800 por 0,6; 2800 J suma el trabajo al calor que recibe.' },
      ],
      respuesta: [neg('E'), ', ', pQ('1200 J')] },
    { nivel: 3, titulo: 'Tres tramos de calor',
      enunciado: ['En cada vuelta de un ciclo, un gas recibe 1000 J de calor en un tramo y 500 J en otro, y cede 1200 J en un tercero. ¿Cuánto trabajo neto da?'],
      alternativas: ['2700 J', '300 J', '0 J', '−300 J', '1500 J'],
      datos: [D.ciclo, D.primera],
      solucion: [
        { texto: 'El calor neto es 1000 + 500 − 1200 = 300 J, y en un ciclo ΔU = 0:', ecuacion: ['W = ', neg('300 J')] },
        { texto: '2700 J suma también el calor que sale; 0 J cree que en un ciclo no hay trabajo neto; −300 J cambia el signo; 1500 J es solo el calor que entra.' },
      ],
      respuesta: [neg('B'), ', 300 J'] },
    { nivel: 3, titulo: 'Un ciclo en pascales',
      enunciado: ['Un ciclo rectangular, recorrido en el sentido del reloj, va entre dos presiones que difieren en 200 000 Pa y entre dos volúmenes que difieren en 0,004 m³. ¿Cuánto trabajo neto da?'],
      alternativas: ['0,8 J', '800 000 J', '1600 J', '800 J', '0 J'],
      datos: ['El trabajo neto de un ciclo es el área encerrada', D.m3, D.kpa],
      solucion: [
        { texto: 'Pa por m³ da joules:', ecuacion: ['W = 200 000 · 0,004 = ', neg('800 J')] },
        { texto: '0,8 J usa kPa con m³; 800 000 J usa Pa con litros; 1600 J cuenta el área dos veces; 0 J cree que en un ciclo no hay trabajo neto.' },
      ],
      respuesta: [neg('D'), ', 800 J'] },
    { nivel: 3, titulo: 'Dos motores',
      enunciado: ['El motor A recibe 1000 J por vuelta y echa 700 J. El motor B recibe 1500 J y echa 1200 J. ¿Cuál es más eficiente?'],
      alternativas: ['Los dos: dan el mismo trabajo', 'El B: recibe más calor', 'El A: 30 % contra 20 %', 'El B: 80 % contra 70 %', 'Ninguno: los dos echan calor'],
      datos: [D.eta, D.motor],
      solucion: [
        { texto: 'Los dos dan 300 J, pero A los saca de 1000 J y B de 1500 J:', ecuacion: ['A: ', frac('300', '1000'), ' = 30 %', SEP, 'B: ', frac('300', '1500'), ' = 20 %'] },
        { texto: '«Los dos: dan el mismo trabajo» olvida dividir entre el calor que entra; «El B: recibe más calor» mira solo lo que paga; «El B: 80 % contra 70 %» divide el calor que echa; «Ninguno: los dos echan calor» es cierto, pero no dice cuál aprovecha más.' },
      ],
      respuesta: [neg('C'), ', el motor A'] },
  ];

  // Así se resuelve y Ahora tú: el trabajo neto de un rectángulo; la eficiencia con Q_cal y Q_frío; el calor que se echa
  // con η y W.
  function casoCiclo(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const Pb = r.de([100, 150]), Pa = Pb + r.de(resuelto ? [100, 200] : [150, 250, 300]), V1 = r.de([1, 2]), V2 = V1 + r.de(resuelto ? [2, 3] : [2, 3, 4]);
      const bien = (Pa - Pb) * (V2 - V1), err = [Pa * (V2 - V1), (Pa + Pb) * (V2 - V1), 0];
      return lejos(bien, v => `${f(v)} J`, ...err) && { tipo, Pa, Pb, V1, V2, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const Qc = r.de(resuelto ? [800, 2400] : [1000, 1200, 1500, 2000]), eta = r.de(resuelto ? [0.25, 0.35] : [0.2, 0.3, 0.4, 0.45]);
      const W = Math.round(Qc * eta), Qf = Qc - W, bien = W / Qc, err = [Qf / Qc, W / Qf, W / (Qc + Qf)];
      return exacto(bien * 100, 1) && lejos(bien, v => `${f(100 * v, 1)} %`, ...err) && { tipo, Qc, Qf, W, bien, err };
    });
    return elegir(() => {
      const eta = r.de(resuelto ? [0.25, 0.4] : [0.2, 0.3, 0.5]), W = r.de(resuelto ? [300, 600] : [200, 400, 900]);
      const Qc = W / eta, bien = Qc - W, err = [Qc, W * (1 - eta), W / (1 - eta)];
      return exacto(Qc, 1) && lejos(bien, v => `${f(v, 1)} J`, ...err) && { tipo, eta, W, Qc, bien, err };
    });
  }

  const ciclo = {
    id: 'ciclo',
    titulo: 'Ciclos y eficiencia',
    pregunta: '¿Cuánto trabajo da un gas que vuelve una y otra vez al mismo estado?',
    temas: ['Procesos y diagrama P-V', 'Máquinas térmicas y ciclo de Carnot'],
    pieza: 'fis-termo',
    aprendizaje: 'En un ciclo, ΔU = 0: el trabajo neto es el área encerrada, y la eficiencia es el trabajo entre el calor recibido.',
    actividad: 'Agrandar el ciclo del pistón de un motor y ver cuánto trabajo da por vuelta.',
    lee: {
      tarjetas: [
        { titulo: 'Un motor repite', texto: ['Un motor que funciona con calor, una máquina térmica, no puede expandir su gas para siempre: el pistón va y vuelve. El gas recorre un ciclo: pasa por varios estados y vuelve al mismo del que partió, una vuelta tras otra.'],
          dibujo: PV({ caminos: [{ puntos: rect4(2, 5, 100, 300) }] }) },
        { titulo: 'El calor de un motor', texto: ['Un motor recibe calor de algo caliente, como la llama de una caldera, y echa calor a algo más frío, como el aire. Esas dos cantidades se escriben ', QCAL, ' y ', QFRIO, '. Ojo: en un motor, estos dos calores se cuentan sin signo, como cantidades: cuánto entra y cuánto sale.'] },
        { titulo: 'Qué mirar al jugar', texto: ['El ciclo es un rectángulo: su lado de abajo está en 100 kPa y el de la izquierda, en 2 L. Mueve la presión alta y el volumen máximo, y mira el área encerrada por el ciclo.'] },
      ],
    },
    ejemplos: EJEMPLOS_CICLO,
    juega: {
      pieza: 'fis-termo',
      consigna: 'El pistón de un motor va y vuelve: el gas recorre un rectángulo en el diagrama. Tú eliges su tamaño.',
      mision: {
        texto: 'Haz que el ciclo dé 400 J de trabajo neto en cada vuelta.',
        logrado: val => Math.abs(W_CICLO(val) - 400) < 1e-9,
        bien: 'Listo: 400 J por vuelta. ¿Hay otro rectángulo con la misma área?',
        pista: 'El trabajo neto es el área encerrada: ancho por alto.',
      },
      voz: '¿Qué da más trabajo por vuelta: un ciclo alto o uno ancho?',
      leyenda: [
        { s: PP, t: 'presión del gas en cada tramo' },
        { s: VV, t: 'volumen del gas, en litros' },
        { s: 'W', t: 'trabajo neto de una vuelta' },
      ],
      controles: [
        { id: 'Pa', etiqueta: 'Presión alta del ciclo', color: 'c-o', min: 150, max: 400, paso: 50, inicio: 200, unidad: 'kPa', decimales: 0 },
        { id: 'Vb', etiqueta: 'Volumen máximo del ciclo', color: 'c-i', min: 2.5, max: 6, paso: 0.5, inicio: 4, unidad: 'L', decimales: 1 },
      ],
      dibujo: val => cicloJuego(val),
      lectura: val => [`W neto = área encerrada = ${f(W_CICLO(val))} J`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un gas recorre un ciclo: al final de cada vuelta vuelve al mismo estado del que partió. En cada vuelta da 300 J de trabajo neto. ¿Cuánto calor neto recibe en cada vuelta?',
      datos: ['Al volver al mismo estado, el gas vuelve a la misma temperatura', D.signos],
      opciones: [
        { id: 'c', texto: '300 J', correcta: true },
        { id: 'cero', texto: '0 J: volvió al inicio', error: 'T10',
          siFuera: 'Es cierto que el gas vuelve a su estado, y su energía interna también: ΔU = 0. Pero en la vuelta dio 300 J de trabajo, y esa energía tuvo que entrar como calor.' },
        { id: 'menos', texto: '−300 J', error: 'T9',
          siFuera: 'Es cierto que el calor neto mide 300 J. Pero entra al gas: es lo que paga el trabajo que da en cada vuelta.' },
        { id: 'falta', texto: 'Falta saber las temperaturas', error: 'TD-FALTA',
          siFuera: 'Es cierto que no se dan las temperaturas. Pero no hacen falta: al volver al mismo estado, ΔU = 0, y la primera ley da el calor.' },
      ],
      dibujo: cicloPredice(false),
      revelar: cicloPredice(true),
      coincide: 'Coincide: en un ciclo ΔU = 0, así que el calor neto que entra es igual al trabajo neto, 300 J.',
    },
    mira: {
      haz: ['Comprímelo abajo', 'Cierra la vuelta', 'Halla el calor neto', 'Míralo en un motor', 'Saca la eficiencia'],
      pieza: 'fis-termo',
      datos: { pasos: [
        { escena: 'pv', x: EJE_PV.x, y: EJE_PV.y, caminos: [{ puntos: [[2, 250], [4, 250]] }], areas: [{ puntos: [[2, 250], [4, 250]], rotulo: 'W = 500 J', en: [3, 120] }] },
        { escena: 'pv', x: EJE_PV.x, y: EJE_PV.y, caminos: [{ puntos: [[4, 100], [2, 100]] }], areas: [{ puntos: [[4, 100], [2, 100]], negativa: true, rotulo: 'W = −200 J', en: [3, 40] }] },
        { escena: 'pv', x: EJE_PV.x, y: EJE_PV.y, caminos: [{ puntos: rect4(2, 4, 100, 250) }], areas: [{ puntos: rect4(2, 4, 100, 250).slice(0, 4), cerrada: true, rotulo: 'W neto = 300 J', en: [3, 335] }] },
        { escena: 'pv', x: EJE_PV.x, y: EJE_PV.y, caminos: [{ puntos: rect4(2, 4, 100, 250) }], areas: [{ puntos: rect4(2, 4, 100, 250).slice(0, 4), cerrada: true, rotulo: 'W neto = 300 J', en: [3, 335] }], textos: [{ x: 296, y: 20, t: 'Q neto = 300 J', ancla: 'end', color: 'f', peso: 700 }] },
        { escena: 'motor', qcal: 1200, w: 300, qfrio: 900, textoQcal: 'Q_{cal} = 1200 J', textoW: 'W = 300 J', textoQfrio: 'Q_{frío} = 900 J' },
        { escena: 'motor', qcal: 1200, w: 300, qfrio: 900, textoQcal: 'Q_{cal} = 1200 J', textoW: 'W = 300 J', textoQfrio: 'Q_{frío} = 900 J', textos: [{ x: 314, y: 160, t: 'η = 25 %', ancla: 'end', peso: 700, tam: 14 }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'En el tramo de arriba, el gas se expande con 250 kPa: hace trabajo, el área bajo ese tramo.', ecuacion: ['W = 250 · 2 = 500 J'] },
        { estado: { paso: 1 }, texto: 'En el tramo de abajo se comprime con 100 kPa: recibe trabajo, y ese trabajo es negativo.', ecuacion: ['W = 100 · (−2) = −200 J'] },
        { estado: { paso: 2 }, texto: 'Los tramos verticales no hacen trabajo. El trabajo neto de la vuelta es el área encerrada por el ciclo.', ecuacion: ['W neto = 500 − 200 = 300 J'] },
        { estado: { paso: 3 }, texto: 'Al volver a su estado, el gas vuelve a su temperatura: ΔU = 0. Por la primera ley, el calor neto es igual al trabajo neto.', ecuacion: [QQ, ' neto = W neto = 300 J'] },
        { estado: { paso: 4 }, texto: 'En un motor, los calores van sin signo: cuánto entra del foco caliente y cuánto sale al frío. Con ΔU = 0, la primera ley dice que su diferencia es el trabajo:', ecuacion: [QCAL, ' = W + ', QFRIO, ' = 300 + 900 = 1200 J'] },
        { estado: { paso: 5 }, texto: 'La eficiencia es lo que se aprovecha entre lo que se paga: el trabajo entre el calor que entra.', ecuacion: ['η = ', frac('W', QCAL), ' = ', frac('300', '1200'), ' = 25 %'] },
      ],
    },
    regla: {
      texto: 'En un ciclo, el gas vuelve a su estado y su energía interna no cambia: el trabajo neto, el área encerrada, es igual al calor neto. En un motor, ese calor neto es lo que entra del foco caliente menos lo que sale al frío, los dos contados sin signo. La eficiencia es el trabajo entre el calor que entra.',
      ecuacion: [QCAL, ' = W + ', QFRIO, SEP, 'η = ', frac('W', QCAL)],
      condicion: 'el gas vuelve justo a su estado inicial; los calores del motor van sin signo: cuánto entra y cuánto sale.',
      voz: 'Vuelta completa: el calor neto es el trabajo neto.',
      dibujo: cicloPredice(true),
    },
    mundo: {
      hecho: 'Un auto a gasolina aprovecha poco de su combustible',
      parrafos: [
        'En un auto a gasolina, el combustible se quema dentro de los cilindros y empuja los pistones, vuelta tras vuelta. Según el Departamento de Energía de Estados Unidos, solo una parte chica de la energía del combustible, menos de un tercio, termina moviendo el auto. La mayor parte sale como calor por el escape y el radiador.',
        ['El motor repite un ciclo: recibe calor al quemar el combustible, da trabajo y echa calor afuera. Su eficiencia es:',
          { linea: ['η = ', frac('W', QCAL)] },
          'y el calor que echa afuera es la parte que no se aprovecha para mover el auto.'],
      ],
      pregunta: {
        texto: 'El motor de un auto recibe 100 kJ del combustible en un tramo y echa 75 kJ de calor por el escape y el radiador. ¿Cuál es su eficiencia?',
        opciones: [
          { id: 'c', texto: '25 %', correcta: true },
          { id: 'frio', texto: '75 %', error: 'TD-ETA-FRIO',
            siFuera: 'Es cierto que 75 kJ es la mayor parte. Pero ese es el calor que se pierde; la eficiencia mide el trabajo que se aprovecha.' },
          { id: 'w', texto: 'Unos 33 %', error: 'TD-ETA-W',
            siFuera: 'Es cierto que el trabajo es 25 kJ. Pero la eficiencia lo compara con el calor que entra, 100 kJ, no con el que sale.' },
        ],
        porque: 'El trabajo es lo que entra menos lo que sale: 100 − 75 = 25 kJ. La eficiencia es 25 de cada 100: 25 %.',
      },
      fuente: 'U.S. Department of Energy, fueleconomy.gov, «Where the Energy Goes: Gasoline Vehicles».',
    },
    resuelve: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm + 900), q = casoCiclo(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un gas recorre un rectángulo del diagrama P–V, de ${f(q.V1)} L a ${f(q.V2)} L y entre ${f(q.Pb)} kPa y ${f(q.Pa)} kPa, en el sentido del reloj. ¿Cuánto trabajo neto da por vuelta?`],
            dibujo: PV({ caminos: [{ puntos: rect4(q.V1, q.V2, q.Pb, q.Pa) }] }),
            datos: ['El trabajo neto de un ciclo es el área encerrada', D.kpaL],
            pasos: [
              { tipo: 'pide', texto: 'Piden el trabajo neto de una vuelta.' },
              { tipo: 'datos', texto: `Ancho: ${f(q.V2 - q.V1)} L; alto: ${f(q.Pa)} − ${f(q.Pb)} = ${f(q.Pa - q.Pb)} kPa.` },
              { tipo: 'regla', texto: 'El trabajo neto es el área encerrada: lo que hace el gas arriba menos lo que recibe abajo.', ecuacion: ['W neto = (', sub(PP, 'alta'), ' − ', sub(PP, 'baja'), ') · ', DV] },
              { tipo: 'cuentas', texto: 'Se multiplica:', ecuacion: [`W neto = ${f(q.Pa - q.Pb)} · ${f(q.V2 - q.V1)} = `, neg(`${f(q.bien)} J`)] },
              { tipo: 'sentido', texto: 'Positivo: el ciclo va en el sentido del reloj, como un motor.' },
            ],
            respuesta: ['W neto = ', neg(`${f(q.bien)} J`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un motor recibe ${f(q.Qc)} J de calor por vuelta y echa ${f(q.Qf)} J al aire. ¿Cuál es su eficiencia?`],
            dibujo: motorFig(q.Qc, q.W, q.Qf, { textoW: 'W = ?' }),
            datos: [D.eta, D.motor],
            pasos: [
              { tipo: 'pide', texto: 'Piden la eficiencia η.' },
              { tipo: 'datos', texto: [QCAL, ` = ${f(q.Qc)} J y `, QFRIO, ` = ${f(q.Qf)} J.`] },
              { tipo: 'regla', texto: 'El trabajo es lo que entra menos lo que se echa; la eficiencia, el trabajo entre lo que entra.', ecuacion: ['W = ', QCAL, ' − ', QFRIO, SEP, 'η = ', frac('W', QCAL)] },
              { tipo: 'cuentas', texto: `W = ${f(q.Qc)} − ${f(q.Qf)} = ${f(q.W)} J.`, ecuacion: ['η = ', frac(f(q.W), f(q.Qc)), ' = ', neg(`${f(100 * q.bien, 1)} %`)] },
              { tipo: 'sentido', texto: 'Menos de la mitad: el motor echa al aire la mayor parte del calor.' },
            ],
            respuesta: ['η = ', neg(`${f(100 * q.bien, 1)} %`)],
          };
        }
        return {
          enunciado: [`Un motor del ${f(100 * q.eta)} % de eficiencia da ${f(q.W)} J de trabajo por vuelta. ¿Cuánto calor echa al aire en cada vuelta?`],
          datos: [D.eta, D.motor],
          pasos: [
            { tipo: 'pide', texto: ['Piden el calor que echa, ', QFRIO, '.'] },
            { tipo: 'datos', texto: `η = ${f(q.eta)} y W = ${f(q.W)} J.` },
            { tipo: 'regla', texto: 'Primero el calor que recibe, con la eficiencia; después, lo que no sale como trabajo.', ecuacion: [QCAL, ' = ', frac('W', 'η'), SEP, QFRIO, ' = ', QCAL, ' − W'] },
            { tipo: 'cuentas', texto: [QCAL, ` = ${f(q.W)} / ${f(q.eta)} = ${f(q.Qc, 1)} J.`], ecuacion: [QFRIO, ` = ${f(q.Qc, 1)} − ${f(q.W)} = `, pQ(`${f(q.bien, 1)} J`)] },
            { tipo: 'sentido', texto: q.eta < 0.5 ? 'Más que el trabajo: con menos del 50 %, el motor echa más de lo que aprovecha.' : 'Igual o menos que el trabajo: el motor aprovecha la mitad o más.' },
          ],
          respuesta: [QFRIO, ' = ', pQ(`${f(q.bien, 1)} J`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm), q = casoCiclo((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un gas recorre un rectángulo del diagrama P–V, de ${f(q.V1)} L a ${f(q.V2)} L y entre ${f(q.Pb)} kPa y ${f(q.Pa)} kPa, en el sentido del reloj. ¿Cuánto trabajo neto da por vuelta?`],
            dibujo: PV({ caminos: [{ puntos: rect4(q.V1, q.V2, q.Pb, q.Pa) }] }),
            datos: ['El trabajo neto de un ciclo es el área encerrada', D.kpaL],
            opciones: opciones(q.bien, [
              { id: 'arriba', valor: q.err[0], error: 'TD-SOLO-IDA', siFuera: t => `${t} es el área bajo el tramo de arriba. Pero en el tramo de abajo el gas recibe trabajo, y esa área se resta.` },
              { id: 'suma', valor: q.err[1], error: 'TD-SUMA-AREAS', siFuera: t => `Contar los dos tramos horizontales está bien, pero el de abajo se resta: ahí el gas se comprime. Sumando sale ${t}.` },
              { id: 'cero', valor: q.err[2], error: 'T10', siFuera: t => `Es cierto que el gas vuelve a su estado y ΔU = 0. Pero el trabajo neto es el área encerrada, y aquí no es ${t}.` },
            ], v => `${f(v)} J`),
            solucion: { texto: 'Ancho por alto del rectángulo:', ecuacion: [`W neto = ${f(q.Pa - q.Pb)} · ${f(q.V2 - q.V1)} = `, neg(`${f(q.bien)} J`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un motor recibe ${f(q.Qc)} J de calor por vuelta y echa ${f(q.Qf)} J al aire. ¿Cuál es su eficiencia?`],
            datos: [D.eta, D.motor],
            opciones: opciones(q.bien, [
              { id: 'frio', valor: q.err[0], error: 'TD-ETA-FRIO', siFuera: t => `Dividir entre ${f(q.Qc)} J está bien, pero arriba va el trabajo, no el calor que se echa. Con el calor que se echa sale ${t}.` },
              { id: 'w', valor: q.err[1], error: 'TD-ETA-W', siFuera: t => `El trabajo, ${f(q.W)} J, está bien, pero se compara con el calor que entra, no con el que sale. Dividiendo entre ${f(q.Qf)} J sale ${t}.` },
              { id: 'suma', valor: q.err[2], error: 'TD-ETA-SUMA', siFuera: t => `El trabajo está bien, pero se divide solo entre el calor que entra. Dividiendo entre la suma de los calores sale ${t}.` },
            ], v => `${f(100 * v, 1)} %`),
            solucion: { texto: `W = ${f(q.Qc)} − ${f(q.Qf)} = ${f(q.W)} J:`, ecuacion: [`η = ${f(q.W)} / ${f(q.Qc)} = `, neg(`${f(100 * q.bien, 1)} %`)] },
          };
        }
        return {
          pregunta: [`Un motor del ${f(100 * q.eta)} % de eficiencia da ${f(q.W)} J de trabajo por vuelta. ¿Cuánto calor echa al aire en cada vuelta?`],
          datos: [D.eta, D.motor],
          opciones: opciones(q.bien, [
            { id: 'qcal', valor: q.err[0], error: 'TD-QCAL', siFuera: t => `${t} es el calor que recibe el motor. Falta restarle el trabajo que da.` },
            { id: 'por', valor: q.err[1], error: 'TD-ETA-POR', siFuera: t => `Usar la parte que no se aprovecha está bien, pero es una parte del calor que entra, no del trabajo. Multiplicando el trabajo sale ${t}.` },
            { id: 'div', valor: q.err[2], error: 'TD-ETA-INV', siFuera: t => `Dividir está bien, pero el trabajo va entre η para hallar el calor que entra. Dividiendo entre ${f(1 - q.eta)} sale ${t}.` },
          ], v => `${f(v, 1)} J`),
          solucion: { texto: `Recibe ${f(q.W)} / ${f(q.eta)} = ${f(q.Qc, 1)} J:`, ecuacion: [QFRIO, ` = ${f(q.Qc, 1)} − ${f(q.W)} = `, pQ(`${f(q.bien, 1)} J`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 6: Carnot y la segunda ley. Un motor ideal entre una caldera (foco caliente) y el aire a 300 K; recibe 1000 J por
  // vuelta, y las flechas de Q_cal, W y Q_frío tienen ancho proporcional a su energía. En el juego solo se mueve la caldera.
  // Se reserva: entre 600 K y 300 K, enfriar el aire 100 K sube más la eficiencia que calentar la caldera 100 K (Predice;
  // TD-DIFERENCIA, TD-CALIENTE y TD-TOPE, cercano a T14 de Smith y otros 2015).
  // =====================================================================================================================
  const ETA_C = (tc, tf) => 1 - tf / tc;
  const motorJuego = val => { const w = 1000 * ETA_C(val.Tc, 300); return motorFig(1000, w, 1000 - w, { max: 1000, tcal: `T_{cal} = ${f(val.Tc)} K`, tfrio: 'T_{frío} = 300 K', textoW: `W = ${f(w, 1)} J`, textoQfrio: `Q_{frío} = ${f(1000 - w, 1)} J` }); };
  const motorPredice = conTextos => motorFig(1000, 500, 500, { tcal: 'T_{cal} = 600 K', tfrio: 'T_{frío} = 300 K', textoW: 'W = 500 J',
    // La eficiencia va aparte, no sobre la flecha del trabajo (lector en frío, 3 dic).
    textos: [{ x: 214, y: 80, t: 'η = 50 %', ancla: 'middle', tam: 13, peso: 700 }].concat(conTextos ? [{ x: 314, y: 150, t: 'caldera a 700 K: 57 %', ancla: 'end', tam: 12 }, { x: 314, y: 168, t: 'aire a 200 K: 67 %', ancla: 'end', tam: 12, peso: 700 }] : []) });
  const refri = (qcal, w, qfrio, extra = {}) => FIG(Object.assign({ escena: 'motor', modo: 'refri', qcal, w, qfrio,
    textoQcal: `Q_{cal} = ${f(qcal)} J`, textoW: `W = ${f(w)} J`, textoQfrio: `Q_{frío} = ${f(qfrio)} J` }, extra));

  // Ejemplos de la idea 6. Cuentas rehechas aparte en termodinamica.test.js: 1 − 300/500; 1 − 300/600; 2000·(1 − 300/400);
  // 600 + 200; 1 − 300/400; 300/0,4; 900·(1 − 400/600); 800·0,75; 1000 − 750; 1000·0,4/2; 1 − 300/500;
  // 1200·(1 − 400/600); 600 − 150; 300/0,5; 1 − 250/600 y 1 − 200/500. Letras de nivel 3: B, D, E, A, C.
  const EJEMPLOS_CARNOT = [
    { nivel: 1, titulo: 'El techo de un motor',
      figura: motorFig(1000, 400, 600, { tcal: 'T_{cal} = 500 K', tfrio: 'T_{frío} = 300 K', textoW: 'W = ?', textoQcal: 'Q_{cal}', textoQfrio: 'Q_{frío}' }),
      enunciado: ['Un motor trabaja entre una caldera a 500 K y el aire a 300 K. ¿Cuál es la eficiencia más alta que puede tener?'],
      datos: [D.carnot],
      solucion: [{ texto: 'El techo es la eficiencia del motor ideal:', ecuacion: ['η = 1 − ', frac('300', '500'), ' = 0,4 = ', neg('40 %')] }],
      respuesta: ['η máxima = ', neg('40 %')] },
    { nivel: 1, titulo: 'En grados Celsius',
      enunciado: ['Un motor ideal trabaja entre 327 °C y 27 °C. ¿Cuál es su eficiencia?'],
      datos: [D.carnot, D.kelvin],
      solucion: [{ texto: 'Primero a kelvin: 600 K y 300 K.', ecuacion: ['η = 1 − ', frac('300', '600'), ' = ', neg('50 %')] }],
      respuesta: ['η = ', neg('50 %')] },
    { nivel: 1, titulo: 'El trabajo de un motor ideal',
      enunciado: ['Un motor ideal trabaja entre 400 K y 300 K y recibe 2000 J de calor por vuelta. ¿Cuánto trabajo da?'],
      datos: [D.carnot, D.eta],
      solucion: [{ texto: 'Su eficiencia es 1 − 300/400 = 25 %:', ecuacion: ['W = 0,25 · 2000 = ', neg('500 J')] }],
      respuesta: ['W = ', neg('500 J')] },
    { nivel: 1, titulo: 'Lo que echa una refrigeradora',
      figura: refri(800, 200, 600, { textoQcal: 'Q_{cal} = ?' }),
      enunciado: ['Una refrigeradora saca 600 J de calor de su interior usando 200 J de energía eléctrica. ¿Cuánto calor echa a la cocina?'],
      datos: [D.refri],
      solucion: [{ texto: 'Echa lo que saca más lo que usa:', ecuacion: [QCAL, ' = 600 + 200 = ', pQ('800 J')] }],
      respuesta: [QCAL, ' = ', pQ('800 J')] },
    { nivel: 1, titulo: '¿Es posible?',
      enunciado: ['Alguien dice que su motor, entre 400 K y 300 K, tiene una eficiencia del 40 %. ¿Es posible?'],
      datos: [D.carnot, 'Ningún motor supera al motor ideal entre los mismos focos'],
      solucion: [{ texto: 'El techo es 1 − 300/400 = 25 %, y 40 % lo pasa.', ecuacion: ['40 % > 25 %'] }],
      respuesta: [neg('No es posible'), ': pasa el 25 % del motor ideal'] },
    { nivel: 2, titulo: 'Qué tan caliente',
      enunciado: ['Un motor ideal echa calor al aire a 300 K y tiene una eficiencia del 60 %. ¿A qué temperatura está su caldera?'],
      datos: [D.carnot],
      solucion: [
        { texto: ['La fracción ', TFRIO, ' / ', TCAL, ' es 1 − 0,6 = 0,4.'] },
        { texto: 'Se despeja:', ecuacion: [TCAL, ' = ', frac('300', '0,4'), ' = ', pT('750 K')] },
      ],
      respuesta: [TCAL, ' = ', pT('750 K')] },
    { nivel: 2, titulo: 'Lo que echa un motor ideal',
      enunciado: ['Un motor ideal trabaja entre 600 K y 400 K y recibe 900 J por vuelta. ¿Cuánto calor echa al foco frío?'],
      datos: [D.carnot, D.motor],
      solucion: [
        { texto: 'Su eficiencia es 1 − 400/600, un tercio: da 300 J de trabajo.' },
        { texto: 'Lo demás sale al foco frío:', ecuacion: [QFRIO, ' = 900 − 300 = ', pQ('600 J')] },
      ],
      respuesta: [QFRIO, ' = ', pQ('600 J')] },
    { nivel: 2, titulo: 'Qué tan frío',
      enunciado: ['Un motor ideal tiene su caldera a 800 K y una eficiencia del 25 %. ¿A qué temperatura está su foco frío?'],
      datos: [D.carnot],
      solucion: [
        { texto: ['La fracción ', TFRIO, ' / ', TCAL, ' es 0,75:'], ecuacion: [TFRIO, ' = 0,75 · 800 = ', pT('600 K')] },
      ],
      respuesta: [TFRIO, ' = ', pT('600 K')] },
    { nivel: 2, titulo: 'La energía de una refrigeradora',
      enunciado: ['Una refrigeradora echa 1000 J de calor a la cocina por cada 750 J que saca de su interior. ¿Cuánta energía eléctrica usa?'],
      datos: [D.refri],
      solucion: [
        { texto: 'Lo que echa es lo que saca más lo que usa:', ecuacion: ['W = 1000 − 750 = ', neg('250 J')] },
      ],
      respuesta: ['W = ', neg('250 J')] },
    { nivel: 2, titulo: 'Un motor real',
      enunciado: ['Un motor real trabaja entre 500 K y 300 K y tiene la mitad de la eficiencia del motor ideal. Si recibe 1000 J, ¿cuánto trabajo da?'],
      datos: [D.carnot, D.eta],
      solucion: [
        { texto: 'El ideal tendría 1 − 300/500 = 40 %; este tiene la mitad, 20 %.' },
        { texto: 'Se multiplica:', ecuacion: ['W = 0,2 · 1000 = ', neg('200 J')] },
      ],
      respuesta: ['W = ', neg('200 J')] },
    { nivel: 3, titulo: 'Eficiencia en grados Celsius',
      enunciado: ['Un motor ideal trabaja entre 227 °C y 27 °C. ¿Cuál es su eficiencia?'],
      alternativas: ['unos 88,1 %', '40 %', '60 %', 'unos 11,9 %', 'unos 66,7 %'],
      datos: [D.carnot, D.kelvin],
      solucion: [
        { texto: 'En kelvin: 500 K y 300 K.', ecuacion: ['η = 1 − ', frac('300', '500'), ' = ', neg('40 %')] },
        { texto: ['Unos 88,1 % usa los grados Celsius; 60 % es la fracción ', TFRIO, ' / ', TCAL, '; unos 11,9 % es esa fracción en grados Celsius; unos 66,7 % divide la diferencia entre la temperatura fría.'] },
      ],
      respuesta: [neg('B'), ', 40 %'] },
    { nivel: 3, titulo: 'Juzgar un invento',
      enunciado: ['Un motor trabaja entre 600 K y 400 K y recibe 1200 J de calor por vuelta. ¿Cuál de estos trabajos por vuelta es posible?'],
      alternativas: ['600 J', '500 J', '450 J', '300 J', '1200 J'],
      datos: [D.carnot, D.eta, 'Ningún motor supera al motor ideal entre los mismos focos'],
      solucion: [
        { texto: 'El techo es 1 − 400/600, un tercio: como mucho 400 J por vuelta. Solo 300 J no lo pasa.' },
        { texto: '600 J, 500 J y 450 J pasan el techo de 400 J; 1200 J convertiría todo el calor en trabajo, y ningún motor lo logra.' },
      ],
      respuesta: [neg('D'), ', 300 J'] },
    { nivel: 3, titulo: 'Lo que saca una refrigeradora',
      enunciado: ['Una refrigeradora usa 150 J de energía eléctrica y echa 600 J de calor a la cocina. ¿Cuánto calor saca de su interior?'],
      alternativas: ['750 J', '600 J', '150 J', '−450 J', '450 J'],
      datos: [D.refri],
      solucion: [
        { texto: 'Echa lo que saca más lo que usa:', ecuacion: [QFRIO, ' = 600 − 150 = ', pQ('450 J')] },
        { texto: '750 J suma la energía eléctrica; 600 J es lo que echa; 150 J es la energía eléctrica; −450 J pone un signo, pero las cantidades del motor se cuentan positivas.' },
      ],
      respuesta: [neg('E'), ', ', pQ('450 J')] },
    { nivel: 3, titulo: 'Calentar la caldera',
      enunciado: ['Un motor ideal tiene su foco frío a 300 K y una eficiencia del 25 %. ¿A qué temperatura debe llegar su caldera para que la eficiencia sea del 50 %?'],
      alternativas: ['600 K', '800 K', '450 K', '500 K', '150 K'],
      datos: [D.carnot],
      solucion: [
        { texto: ['Con 50 %, la fracción ', TFRIO, ' / ', TCAL, ' es 0,5:'], ecuacion: [TCAL, ' = ', frac('300', '0,5'), ' = ', pT('600 K')] },
        { texto: '800 K duplica los 400 K de ahora; 450 K multiplica 300 por 1,5; 500 K suma 100 K por cada 25 %; 150 K multiplica 300 por 0,5.' },
      ],
      respuesta: [neg('A'), ', ', pT('600 K')] },
    { nivel: 3, titulo: 'Dos cambios',
      enunciado: ['Un motor ideal trabaja entre 500 K y 250 K. ¿Qué lo deja con más eficiencia: llevar la caldera a 600 K o llevar el foco frío a 200 K?'],
      alternativas: ['La caldera: unos 58,3 %', 'Los dos igual', 'El foco frío: 60 %', 'La caldera: unos 66,7 %', 'Ninguno cambia la eficiencia'],
      datos: [D.carnot],
      solucion: [
        { texto: 'Se calcula cada caso:', ecuacion: ['1 − ', frac('250', '600'), ' ≈ 58,3 %', SEP, '1 − ', frac('200', '500'), ' = 60 %'] },
        { texto: 'Gana el foco frío. «La caldera: unos 58,3 %» es el otro cambio; «los dos igual» mira solo la diferencia de temperaturas; unos 66,7 % usa los dos cambios a la vez; «Ninguno cambia la eficiencia» olvida que depende de las temperaturas.' },
      ],
      respuesta: [neg('C'), ', el foco frío'] },
  ];

  // Así se resuelve y Ahora tú: la eficiencia ideal con temperaturas en °C; el trabajo máximo con Q_cal; el calor que
  // echa una refrigeradora.
  function casoCarnot(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const tc = r.de(resuelto ? [227, 527] : [127, 327, 427, 727]), tf = r.de(resuelto ? [27, 127] : [7, 27, 77]);
      const Tc = tc + 273, Tf = tf + 273, bien = ETA_C(Tc, Tf), err = [1 - tf / tc, Tf / Tc, (Tc - Tf) / Tf];
      return tc > tf && exacto(100 * bien, 1) && lejos(bien, v => `${f(100 * v, 1)} %`, ...err) && { tipo, tc, tf, Tc, Tf, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const Q = r.de(resuelto ? [800, 1600] : [600, 1000, 1200, 1500, 2000]), [Tc, Tf] = r.de(resuelto ? [[500, 300], [800, 200]] : [[400, 300], [600, 300], [600, 400], [1000, 300]]);
      const bien = Q * ETA_C(Tc, Tf), err = [Q * Tf / Tc, Q, Q * (Tc - Tf) / Tf];
      return exacto(bien, 1) && lejos(bien, v => `${f(v, 1)} J`, ...err) && { tipo, Q, Tc, Tf, bien, err };
    });
    return elegir(() => {
      const Qf = r.de(resuelto ? [300, 900] : [400, 500, 600, 800]), W = r.de(resuelto ? [100, 300] : [100, 150, 200, 250]);
      const bien = Qf + W, err = [Qf, Qf - W, W];
      return lejos(bien, v => `${f(v)} J`, ...err) && { tipo, Qf, W, bien, err };
    });
  }

  const carnot = {
    id: 'maquina-termica',
    titulo: 'Carnot y la segunda ley',
    pregunta: '¿Hasta dónde puede llegar la eficiencia de un motor?',
    temas: ['Máquinas térmicas y ciclo de Carnot', 'Segunda ley'],
    pieza: 'fis-termo',
    aprendizaje: 'Ningún motor entre dos focos supera la eficiencia de Carnot, que depende de sus temperaturas; el calor no pasa solo del frío al caliente.',
    actividad: 'Calentar la caldera de un motor ideal y ver cuánto del calor se vuelve trabajo.',
    lee: {
      tarjetas: [
        { titulo: 'Siempre se echa calor', texto: ['Todo motor que trabaja con calor necesita dos focos: uno caliente, como una caldera, y uno frío, como el aire. Recibe ', QCAL, ' del caliente, da trabajo y siempre echa algo, ', QFRIO, ', al frío. Las temperaturas de los focos son ', TCAL, ' y ', TFRIO, ', en kelvin.'],
          dibujo: motorFig(1000, 400, 600, { tcal: 'T_{cal} = 500 K', tfrio: 'T_{frío} = 300 K' }) },
        { titulo: 'El motor ideal', texto: ['El motor ideal, o de Carnot, no tiene rozamiento ni pérdidas: es el mejor que se puede hacer entre dos focos. Su eficiencia solo depende de las temperaturas de esos focos.'] },
        { titulo: 'Qué mirar al jugar', texto: ['El aire está a 300 K y el motor recibe 1000 J por vuelta. Calienta la caldera y mira el ancho de cada flecha: el trabajo que da y el calor que echa al aire.'] },
      ],
    },
    ejemplos: EJEMPLOS_CARNOT,
    juega: {
      pieza: 'fis-termo',
      consigna: 'Un motor ideal recibe 1000 J por vuelta de una caldera y echa calor al aire, a 300 K. Tú eliges la caldera.',
      mision: {
        texto: 'Haz que el motor ideal dé 400 J de trabajo por cada 1000 J.',
        logrado: val => val.Tc === 500,
        bien: 'Listo: con la caldera a 500 K aprovecha el 40 %. ¿Llega alguna vez al 100 %?',
        pista: 'Sube la caldera de a poco y mira la flecha del trabajo.',
      },
      voz: '¿Se puede aprovechar todo el calor si la caldera está muy caliente?',
      leyenda: [
        { s: TCAL, t: 'temperatura de la caldera, en kelvin' },
        { s: TFRIO, t: 'temperatura del aire, en kelvin' },
        { s: 'W', t: 'trabajo que da el motor por vuelta' },
      ],
      controles: [
        { id: 'Tc', etiqueta: 'Temperatura de la caldera', color: 'c-h', min: 400, max: 900, paso: 50, inicio: 600, unidad: 'K', decimales: 0 },
      ],
      dibujo: val => motorJuego(val),
      lectura: val => [`η = 1 − 300/${f(val.Tc)} = ${f(100 * ETA_C(val.Tc, 300), 1)} %`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un motor ideal trabaja entre una caldera a 600 K y el aire a 300 K. Para subir su eficiencia, se puede calentar la caldera 100 K o enfriar el aire 100 K. ¿Qué la sube más?',
      datos: ['Ahora el motor aprovecha el 50 % del calor que recibe', 'Las temperaturas de los focos van en kelvin'],
      opciones: [
        { id: 'c', texto: 'Enfriar el aire 100 K', correcta: true },
        { id: 'igual', texto: 'Lo mismo: los dos cambian 100 K', error: 'TD-DIFERENCIA',
          siFuera: 'Es cierto que en los dos casos la diferencia de temperaturas crece 100 K. Pero la eficiencia depende de la fracción entre la temperatura fría y la caliente: calentando queda 300/700, y enfriando, 200/600, que es menor.' },
        { id: 'caliente', texto: 'Calentar la caldera 100 K', error: 'TD-CALIENTE',
          siFuera: 'Es cierto que calentar la caldera sube la eficiencia, hasta unos 57 %. Pero enfriar el aire baja más la fracción entre la temperatura fría y la caliente, y la lleva a unos 67 %.' },
        { id: 'tope', texto: 'Ninguno: el motor ideal ya está en su máximo', error: 'TD-TOPE',
          siFuera: 'Es cierto que el motor ideal da lo máximo para esas dos temperaturas. Pero si cambian las temperaturas, cambia ese máximo.' },
      ],
      dibujo: motorPredice(false),
      revelar: motorPredice(true),
      coincide: 'Coincide: calentando, η = 1 − 300/700, unos 57 %; enfriando, η = 1 − 200/600, unos 67 %.',
    },
    mira: {
      haz: ['Sube la caldera a 700 K', 'Enfría el aire a 200 K', 'Prueba un motor real', 'Dale la vuelta'],
      pieza: 'fis-termo',
      datos: { pasos: [
        { escena: 'motor', qcal: 1000, w: 500, qfrio: 500, tcal: 'T_{cal} = 600 K', tfrio: 'T_{frío} = 300 K', textoQcal: 'Q_{cal} = 1000 J', textoW: 'W = 500 J', textoQfrio: 'Q_{frío} = 500 J' },
        { escena: 'motor', qcal: 1000, w: 571.4, qfrio: 428.6, tcal: 'T_{cal} = 700 K', tfrio: 'T_{frío} = 300 K', textoQcal: 'Q_{cal} = 1000 J', textoW: 'W ≈ 571 J', textoQfrio: 'Q_{frío} ≈ 429 J' },
        { escena: 'motor', qcal: 1000, w: 666.7, qfrio: 333.3, tcal: 'T_{cal} = 600 K', tfrio: 'T_{frío} = 200 K', textoQcal: 'Q_{cal} = 1000 J', textoW: 'W ≈ 667 J', textoQfrio: 'Q_{frío} ≈ 333 J' },
        { escena: 'motor', qcal: 1000, w: 300, qfrio: 700, tcal: 'T_{cal} = 600 K', tfrio: 'T_{frío} = 300 K', textoQcal: 'Q_{cal} = 1000 J', textoW: 'W = 300 J (real)', textoQfrio: 'Q_{frío} = 700 J' },
        { escena: 'motor', modo: 'refri', qcal: 500, w: 100, qfrio: 400, textoQcal: 'Q_{cal} = 500 J', textoW: 'W = 100 J', textoQfrio: 'Q_{frío} = 400 J' },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El motor ideal entre 600 K y 300 K aprovecha la mitad del calor: la eficiencia de Carnot depende de la fracción de las temperaturas.', ecuacion: ['η = 1 − ', frac(TFRIO, TCAL), ' = 1 − ', frac('300', '600'), ' = 50 %'] },
        { estado: { paso: 1 }, texto: 'Si la caldera sube a 700 K, la fracción baja a 300/700 y la eficiencia sube a unos 57 %.', ecuacion: ['η = 1 − ', frac('300', '700'), ' ≈ 57 %'] },
        { estado: { paso: 2 }, texto: 'Si en cambio el aire baja a 200 K, la fracción baja a 200/600, un tercio, y la eficiencia llega a unos 67 %.', ecuacion: ['η = 1 − ', frac('200', '600'), ' ≈ 67 %'] },
        { estado: { paso: 3 }, texto: 'Un motor real, con rozamiento y pérdidas, siempre queda por debajo del ideal entre los mismos focos. Ninguno llega al 100 %: siempre echa calor al foco frío.', ecuacion: ['η ≤ 1 − ', frac(TFRIO, TCAL)] },
        { estado: { paso: 4 }, texto: 'Es la segunda ley: el calor no pasa solo de lo frío a lo caliente. Una refrigeradora lo saca de su interior usando trabajo, y echa a la cocina las dos cosas.', ecuacion: [QCAL, ' = ', QFRIO, ' + W = 400 + 100 = 500 J'] },
      ],
    },
    regla: {
      texto: 'Un motor entre dos focos no puede convertir todo el calor en trabajo: siempre echa una parte al foco frío. Su eficiencia no pasa de la del motor ideal de Carnot, con las temperaturas en kelvin. Es la segunda ley: el calor no pasa solo de lo frío a lo caliente; una refrigeradora necesita trabajo para eso.',
      ecuacion: ['η ≤ 1 − ', frac(TFRIO, TCAL), SEP, QCAL, ' = ', QFRIO, ' + W (refrigeradora)'],
      condicion: 'las temperaturas van en kelvin; el «=» vale solo para el motor ideal de Carnot, sin rozamiento ni pérdidas.',
      voz: 'Siempre se echa calor al frío.',
      dibujo: motorPredice(true),
    },
    mundo: {
      hecho: 'Abrir la refrigeradora no enfría la cocina',
      parrafos: [
        'En un día de calor, dejar abierta la puerta de la refrigeradora parece buena idea, pero la cocina termina un poco más caliente. La refrigeradora saca calor de su interior y lo echa a la cocina por la rejilla de atrás, junto con la energía eléctrica que usa su motor.',
        ['Con la puerta abierta, su interior es la misma cocina. En cada momento sale de la cocina ', QFRIO, ', y a la cocina vuelve:',
          { linea: [QCAL, ' = ', QFRIO, ' + W'] },
          'que es más de lo que salió: la diferencia es la energía eléctrica, que termina como calor.'],
      ],
      pregunta: {
        texto: 'Una refrigeradora saca 300 J de su interior por cada 100 J de energía eléctrica que usa. ¿Cuánto calor echa a la cocina por la rejilla?',
        opciones: [
          { id: 'c', texto: '400 J', correcta: true },
          { id: 'sin-w', texto: '300 J', error: 'TD-SIN-W',
            siFuera: 'Es cierto que saca 300 J del interior. Pero la energía eléctrica que usa también termina en la cocina como calor.' },
          { id: 'resta', texto: '200 J', error: 'TD-RESTA',
            siFuera: 'Es cierto que la energía eléctrica cuenta. Pero se suma: la refrigeradora echa lo que saca más lo que usa.' },
        ],
        porque: 'La refrigeradora echa a la cocina lo que saca de adentro más la energía que usa: 300 + 100 = 400 J.',
      },
      fuente: 'OpenStax, University Physics Volume 2, §4.3 y preguntas del capítulo 4 (la puerta abierta calienta la cocina).',
    },
    resuelve: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm + 900), q = casoCarnot(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un motor ideal trabaja entre ${f(q.tc)} °C y ${f(q.tf)} °C. ¿Cuál es su eficiencia?`],
            datos: [D.carnot, D.kelvin],
            pasos: [
              { tipo: 'pide', texto: 'Piden la eficiencia η del motor ideal.' },
              { tipo: 'datos', texto: `En kelvin: ${f(q.Tc)} K y ${f(q.Tf)} K.` },
              { tipo: 'regla', texto: 'La eficiencia del motor ideal depende solo de las dos temperaturas, en kelvin.', ecuacion: ['η = 1 − ', frac(TFRIO, TCAL)] },
              { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: ['η = 1 − ', frac(f(q.Tf), f(q.Tc)), ' = ', neg(`${f(100 * q.bien, 1)} %`)] },
              { tipo: 'sentido', texto: 'Menos del 100 %: siempre se echa calor al foco frío.' },
            ],
            respuesta: ['η = ', neg(`${f(100 * q.bien, 1)} %`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un motor trabaja entre ${f(q.Tc)} K y ${f(q.Tf)} K y recibe ${f(q.Q)} J de calor por vuelta. ¿Cuánto trabajo da como máximo?`],
            dibujo: motorFig(q.Q, q.bien, q.Q - q.bien, { tcal: `T_{cal} = ${f(q.Tc)} K`, tfrio: `T_{frío} = ${f(q.Tf)} K`, textoW: 'W máx = ?', textoQfrio: 'Q_{frío}' }),
            datos: [D.carnot, D.eta],
            pasos: [
              { tipo: 'pide', texto: 'Piden el trabajo máximo por vuelta.' },
              { tipo: 'datos', texto: [QCAL, ` = ${f(q.Q)} J, con focos a ${f(q.Tc)} K y ${f(q.Tf)} K.`] },
              { tipo: 'regla', texto: 'El máximo lo da el motor ideal: su eficiencia por el calor que entra.', ecuacion: ['W = ', QCAL, ' · (1 − ', frac(TFRIO, TCAL), ')'] },
              { tipo: 'cuentas', texto: `η = 1 − ${f(q.Tf)}/${f(q.Tc)} = ${f(100 * ETA_C(q.Tc, q.Tf), 1)} %.`, ecuacion: [`W = ${f(q.Q)} · ${f(ETA_C(q.Tc, q.Tf), 3)} = `, neg(`${f(q.bien, 1)} J`)] },
              { tipo: 'sentido', texto: 'Un motor real daría menos: tiene rozamiento y pérdidas.' },
            ],
            respuesta: ['W máximo = ', neg(`${f(q.bien, 1)} J`)],
          };
        }
        return {
          enunciado: [`Una refrigeradora saca ${f(q.Qf)} J de calor de su interior usando ${f(q.W)} J de energía eléctrica. ¿Cuánto calor echa a la cocina?`],
          dibujo: refri(q.bien, q.W, q.Qf, { textoQcal: 'Q_{cal} = ?' }),
          datos: [D.refri],
          pasos: [
            { tipo: 'pide', texto: ['Piden el calor que echa a la cocina, ', QCAL, '.'] },
            { tipo: 'datos', texto: `Saca ${f(q.Qf)} J y usa ${f(q.W)} J.` },
            { tipo: 'regla', texto: 'La energía no se pierde: lo que echa es lo que saca más lo que usa.', ecuacion: [QCAL, ' = ', QFRIO, ' + W'] },
            { tipo: 'cuentas', texto: 'Se suma:', ecuacion: [QCAL, ` = ${f(q.Qf)} + ${f(q.W)} = `, pQ(`${f(q.bien)} J`)] },
            { tipo: 'sentido', texto: 'Más de lo que saca: por eso la rejilla de atrás está tibia.' },
          ],
          respuesta: [QCAL, ' = ', pQ(`${f(q.bien)} J`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-termo',
      generar(sm) {
        const r = azar(sm), q = casoCarnot((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un motor ideal trabaja entre ${f(q.tc)} °C y ${f(q.tf)} °C. ¿Cuál es su eficiencia?`],
            datos: [D.carnot, D.kelvin],
            opciones: opciones(q.bien, [
              { id: 'celsius', valor: q.err[0], error: 'TD-CELSIUS', siFuera: t => `La fórmula está bien, pero las temperaturas van en kelvin: ${f(q.Tc)} K y ${f(q.Tf)} K. Con °C sale ${t}.` },
              { id: 'fraccion', valor: q.err[1], error: 'TD-ETA-FRIO', siFuera: t => `${t} es la fracción entre la temperatura fría y la caliente: la parte del calor que se echa. La eficiencia es lo que falta para llegar a 1.` },
              { id: 'frio', valor: q.err[2], error: 'TD-DIV-FRIO', siFuera: t => `Usar la diferencia de temperaturas está bien, pero se divide entre la caliente, no entre la fría. Dividiendo entre ${f(q.Tf)} K sale ${t}.` },
            ], v => `${f(100 * v, 1)} %`),
            solucion: { texto: `Con ${f(q.Tc)} K y ${f(q.Tf)} K:`, ecuacion: [`η = 1 − ${f(q.Tf)}/${f(q.Tc)} = `, neg(`${f(100 * q.bien, 1)} %`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un motor trabaja entre ${f(q.Tc)} K y ${f(q.Tf)} K y recibe ${f(q.Q)} J de calor por vuelta. ¿Cuánto trabajo da como máximo?`],
            datos: [D.carnot, D.eta],
            opciones: opciones(q.bien, [
              { id: 'frio', valor: q.err[0], error: 'TD-ETA-FRIO', siFuera: t => `Multiplicar el calor por una fracción está bien, pero ${t} es el calor que se echa al foco frío, no el trabajo.` },
              { id: 'todo', valor: q.err[1], error: 'T14', siFuera: t => `Es cierto que el motor ideal no tiene pérdidas. Pero igual echa calor al foco frío: no da ${t}, porque ningún motor convierte todo el calor en trabajo.` },
              { id: 'div', valor: q.err[2], error: 'TD-DIV-FRIO', siFuera: t => `Usar la diferencia de temperaturas está bien, pero se divide entre la caliente. Dividiendo entre la fría sale ${t}.` },
            ], v => `${f(v, 1)} J`),
            solucion: { texto: `El motor ideal aprovecha el ${f(100 * ETA_C(q.Tc, q.Tf), 1)} %:`, ecuacion: [`W = ${f(q.Q)} · (1 − ${f(q.Tf)}/${f(q.Tc)}) = `, neg(`${f(q.bien, 1)} J`)] },
          };
        }
        return {
          pregunta: [`Una refrigeradora saca ${f(q.Qf)} J de calor de su interior usando ${f(q.W)} J de energía eléctrica. ¿Cuánto calor echa a la cocina?`],
          datos: [D.refri],
          opciones: opciones(q.bien, [
            { id: 'sin-w', valor: q.err[0], error: 'TD-SIN-W', siFuera: t => `${t} es lo que saca del interior. Pero la energía eléctrica también termina en la cocina como calor.` },
            { id: 'resta', valor: q.err[1], error: 'TD-RESTA', siFuera: t => `Usar la energía eléctrica está bien, pero se suma, no se resta. Restando sale ${t}.` },
            { id: 'solo-w', valor: q.err[2], error: 'TD-SOLO-W', siFuera: t => `${t} es la energía eléctrica. Falta el calor que saca de su interior.` },
          ], v => `${f(v)} J`),
          solucion: { texto: 'Lo que saca más lo que usa:', ecuacion: [QCAL, ` = ${f(q.Qf)} + ${f(q.W)} = `, pQ(`${f(q.bien)} J`)] },
        };
      },
    },
  };

  // ---------- Laboratorio (juego libre, sin preguntas) ----------
  const guardado = (val, gs, claves) => gs.some(g => claves.every(cl => g[cl] === val[cl]));
  // Gas libre: el helio del juego de la idea 1 (n · R = 1 J/K, así que P · V = T en kPa · L).
  const mesaGas = {
    id: 'gas-libre', titulo: 'Un gas para probar', pieza: 'fis-termo',
    consigna: 'Cambia la temperatura y el volumen del helio, y mira su presión y su punto en el diagrama.',
    controles: [
      { id: 'T', etiqueta: 'Temperatura del gas, T', color: 'c-h', min: 200, max: 600, paso: 50, inicio: 300, unidad: 'K', decimales: 0 },
      { id: 'V', etiqueta: 'Volumen del gas, V', color: 'c-i', min: 1, max: 6, paso: 0.5, inicio: 3, unidad: 'L', decimales: 1 },
    ],
    dibujo: val => gasJuego(val),
    lectura: val => [PP, ` = ${f(P_GAS(val), 1)} kPa y U = ${f(1.5 * val.T)} J`],
    invitaciones: [
      { texto: 'Lleva el gas a 200 kPa con el volumen más grande que puedas.',
        logrado: val => Math.abs(P_GAS(val) - 200) < 1e-9 && val.V === 3,
        bien: '3 L a 600 K: para más volumen con la misma presión haría falta más temperatura.' },
      { texto: 'Guarda dos estados con la misma presión y distinta temperatura.',
        logrado: (val, gs) => guardado(val, gs, ['T', 'V']) && gs.some(g => g.T !== val.T && Math.abs(P_GAS(g) - P_GAS(val)) < 1e-9),
        bien: 'A presión fija, el volumen crece en proporción a la temperatura en kelvin.' },
    ],
  };
  // Ciclo libre: un rectángulo con sus cuatro lados a elección.
  const W_LIBRE = val => (val.Pa - val.Pb) * (val.Vb - val.Va);
  const mesaCiclo = {
    id: 'ciclo-libre', titulo: 'Ciclos a tu medida', pieza: 'fis-termo',
    consigna: 'Elige las dos presiones y los dos volúmenes del ciclo rectangular, y mira su área.',
    controles: [
      { id: 'Pb', etiqueta: 'Presión baja', color: 'c-o', min: 100, max: 200, paso: 50, inicio: 100, unidad: 'kPa', decimales: 0 },
      { id: 'Pa', etiqueta: 'Presión alta', color: 'c-o', min: 250, max: 450, paso: 50, inicio: 250, unidad: 'kPa', decimales: 0 },
      { id: 'Va', etiqueta: 'Volumen mínimo', color: 'c-i', min: 1, max: 3, paso: 1, inicio: 2, unidad: 'L', decimales: 0 },
      { id: 'Vb', etiqueta: 'Volumen máximo', color: 'c-i', min: 4, max: 7, paso: 1, inicio: 5, unidad: 'L', decimales: 0 },
    ],
    dibujo: val => PV({ caminos: [{ puntos: rect4(val.Va, val.Vb, val.Pb, val.Pa) }], areas: [{ puntos: rect4(val.Va, val.Vb, val.Pb, val.Pa).slice(0, 4), cerrada: true, rotulo: `W = ${f(W_LIBRE(val))} J`, en: [(val.Va + val.Vb) / 2, (val.Pa + val.Pb) / 2] }], y: { max: 500, paso: 100 } }),
    lectura: val => [`W neto = ${f(W_LIBRE(val))} J por vuelta`],
    invitaciones: [
      { texto: 'Arma un ciclo que dé 600 J por vuelta.',
        logrado: val => W_LIBRE(val) === 600,
        bien: '600 J: el área encerrada, alto por ancho.' },
      { texto: 'Guarda dos ciclos de distinta forma que den el mismo trabajo.',
        logrado: (val, gs) => guardado(val, gs, ['Pa', 'Pb', 'Va', 'Vb']) && gs.some(g => W_LIBRE(g) === W_LIBRE(val) && (g.Pa - g.Pb) !== (val.Pa - val.Pb)),
        bien: 'Uno alto y angosto, otro bajo y ancho: la misma área, el mismo trabajo.' },
    ],
  };
  // Mesa «La misma energía, cuatro destinos» (Mesa 7, 22 dic 2026; docs/3d.md): entra la misma energía, E, en cuatro
  // máquinas de un taller y dos columnas muestran a dónde fue. Nació con cinco: la quinta era el «Baño de agua» (el
  // isotérmico), que mostraba ΔU = 0 y Q = W, justo lo que pregunta la Predice de «Cuatro procesos del gas» (regla 3;
  // auditoría del laboratorio, 22 dic). El juego de esa idea guarda el isotérmico para su Predice, así que salió de la
  // mesa y no de la idea. El caso 'bano' sigue en nucleo/termo3d.js y en la pieza, por si vuelve; la mesa no lo ofrece,
  // y un estado guardado con él se lee sin repartir la energía. El id de la mesa no cambia (guarda los retos logrados). Todo sale de nucleo/termo3d.js con el motor de
  // plantillas/termodinamica (pieza fis-termo-3d): la figura, la lectura y los retos usan el mismo número. Los retos miran
  // el final del proceso (t = 1), salvo el que pide pausar. W y ΔU van en tinta, como en toda la unidad: W en bloque
  // macizo y ΔU en bloque hueco con rayas.
  const t3 = val => termo3d().escena(val), fin3 = val => termo3d().final(val);
  const cerca3 = (x, y) => Math.abs(x - y) < 1e-6;
  const mesaEnergia3d = {
    id: 'energia-3d', titulo: 'La misma energía, cuatro destinos', pieza: 'fis-termo-3d',
    consigna: 'Elige una máquina. Las dos columnas muestran cuánta energía entra y a dónde va. El tiempo no es el real. Gira la mesa.',
    controles: [
      { id: 'caso', etiqueta: 'Máquina', opciones: [{ valor: 'libre', texto: 'Pistón libre' }, { valor: 'trabado', texto: 'Pistón trabado' },
        { valor: 'inflador', texto: 'Inflador' }, { valor: 'motor', texto: 'Motor' }], inicio: 'libre' },
      { id: 'gas', etiqueta: 'Gas', opciones: [{ valor: 'diatomico', texto: 'Aire' }, { valor: 'monoatomico', texto: 'Helio' }], inicio: 'diatomico' },
      { id: 'E', etiqueta: 'Energía que entra', min: 20, max: 60, paso: 10, inicio: 50, unidad: 'J', decimales: 0 },
      { id: 't', etiqueta: 'Avance', min: 0, max: 1, paso: 0.1, inicio: 0, decimales: 1, auto: { velocidad: 0.2, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: t3(val).datos, estado: {} }),
    lectura: val => {
      const r = t3(val), J = x => `${f(x, 1)} J`;
      // Motor: las mismas letras que los rótulos de la figura; las mitades, con dos decimales para que cuadren.
      if (r.caso === 'motor') return [QCAL, ' = ', pQ(J(r.Q)), `: W = ${f(r.W, 2)}\u00a0J y `, QFRIO, ' = ', pQ(`${f(r.Qf, 2)} J`)];
      // El baño de agua ya no está en la mesa (regla 3): si llega por un estado guardado, no reparte la energía.
      if (r.caso === 'bano') return ['Entran ', pQ(J(r.Q)), ' de calor y la temperatura sigue en ', pT('300 K')];
      if (r.caso === 'inflador') return [QQ, ' = ', pQ('0 J'), `: ΔU = −W = ${J(r.dU)}`];
      return [QQ, ' = ΔU + W: ', pQ(J(r.Q)), ` = ${J(r.dU)} + ${J(r.W)}`];
    },
    invitaciones: [
      // Reto 1 (22 dic): antes pedía el baño de agua y su «bien» decía «ΔU = 0 y Q = W», la respuesta de la Predice de la
      // idea 4. Ahora pide el caso contrario; W = 0 a volumen fijo ya lo muestra el juego de esa idea.
      { texto: 'Encuentra el cilindro donde nada del calor que entra termina como trabajo.',
        logrado: val => val.caso === 'trabado',
        bien: 'Con el pistón trabado, el gas no se expande: todo el calor sube su energía interna.',
        pista: 'Busca el caso en que el pistón no se mueve.' },
      { texto: 'Guarda el pistón libre y el trabado, con el mismo gas y la misma energía.',
        logrado: (val, gs) => ['libre', 'trabado'].every(cs => gs.some(g => g.caso === cs && g.gas === val.gas && g.E === val.E)),
        bien: 'El trabado termina más caliente: no gasta nada de calor en levantar las pesas.',
        pista: 'Guarda uno, cambia solo la máquina y guarda el otro.' },
      { texto: 'Con el pistón libre, haz que el gas termine con 20 J de trabajo hecho.',
        logrado: val => val.caso === 'libre' && cerca3(fin3(val).W, 20),
        bien: 'El helio guarda 30 J y usa los otros 20 J en levantar las pesas.',
        pista: 'Prueba con el helio: usa en trabajo una parte mayor del calor que el aire.' },
      { texto: 'Con el pistón trabado, haz que la presión termine en 240 kPa.',
        logrado: val => val.caso === 'trabado' && cerca3(fin3(val).P, 240),
        bien: 'El gas llegó a 360 K. Hay otra manera: cambia el gas y la energía.',
        pista: 'A volumen fijo, la presión crece en proporción a la temperatura en kelvin.' },
      { texto: 'Pausa el inflador cuando el gas pase de 350 K, sin que haya entrado calor.',
        logrado: val => val.caso === 'inflador' && t3(val).T > 350,
        bien: 'El brazo hizo trabajo sobre el gas, y ese trabajo subió su energía interna.',
        pista: 'Sube la energía que entra y pausa cerca del final.' },
      { texto: 'Guarda el motor con aire y con helio, con la misma energía.',
        logrado: (val, gs) => val.caso === 'motor' && ['diatomico', 'monoatomico'].every(q => gs.some(g => g.caso === 'motor' && g.gas === q && g.E === val.E)),
        bien: 'Hacen el mismo trabajo: la eficiencia del motor ideal depende solo de los dos focos.',
        pista: 'Guarda el motor, cambia solo el gas y guarda otra vez.' },
    ],
  };
  const IDEAS = [gasIdeal, trabajo, primeraLey, procesos, ciclo, carnot]; const MESAS = [mesaEnergia3d, mesaGas, mesaCiclo];
  const MESA_IDEAS = { 'energia-3d': ['primera-ley', 'cuatro-procesos', 'maquina-termica'], 'gas-libre': ['gas-ideal'], 'ciclo-libre': ['ciclo'] };

  // ---------- Glosario de la unidad (de 2 a 4 términos por idea; cada uno en la primera idea que lo usa) ----------
  // Ningún `simple` ni ejemplo dice lo que responde una Predice (la misma U en 2 L y en 6 L a la misma temperatura, el
  // camino que sube la presión primero, los −300 J, el calor del isotérmico, el calor neto del ciclo, enfriar el foco frío).
  const GLOSARIO = [
    { termino: 'gas ideal', formas: ['gas ideal', 'gases ideales'],
      def: 'Gas cuyas partículas casi no ocupan lugar ni se atraen; cumple P · V = n · R · T.',
      simple: 'Un gas tan ralo que cumple la ecuación de los gases.',
      ejemplos: ['El helio de un globo, a presión normal.', 'El aire de una llanta, con buena aproximación.', 'El oxígeno de un balón, si no está muy comprimido.'],
      ver: ['energía interna', 'constante de los gases'] },
    { termino: 'energía interna', simbolo: 'U', medida: 'J', formas: ['energía interna', 'energías internas'],
      def: 'La energía de movimiento de todas las partículas de un gas ideal. Cambia cuando cambia su temperatura.',
      simple: 'La energía que guardan las partículas de un gas al moverse.',
      ejemplos: ['El helio de un globo guarda unos cientos de joules.', 'Al calentar un gas, su energía interna sube.', 'Al enfriar un gas, su energía interna baja.'],
      ver: ['gas ideal'] },
    { termino: 'constante de los gases', simbolo: 'R', medida: 'J/(mol·K)', formas: ['constante de los gases', 'constante universal de los gases'],
      def: 'El número R de la ecuación del gas ideal: 8,31 J/(mol·K), o 0,082 atm·L/(mol·K).',
      simple: 'El número fijo de la ecuación de los gases.',
      ejemplos: ['R = 8,31 J/(mol·K), con kPa y litros.', 'R = 0,082 atm·L/(mol·K), como en Química.', 'Es la misma para todo gas ideal.'],
      ver: ['gas ideal'] },
    { termino: 'diagrama P–V', formas: ['diagrama P–V', 'diagramas P–V', 'diagrama P-V'],
      def: 'Gráfico con el volumen de un gas en el eje horizontal y su presión en el vertical.',
      simple: 'El gráfico donde cada punto es una presión y un volumen.',
      ejemplos: ['Un punto: el gas en 2 L y a 100 kPa.', 'Una línea horizontal: el gas cambia con la presión fija.', 'Una curva que baja: el gas se expande y su presión baja.'],
      ver: ['proceso isobárico'] },
    { termino: 'proceso isobárico', formas: ['proceso isobárico', 'procesos isobáricos', 'isobárico', 'isobárica'],
      def: 'Cambio de un gas en que su presión no cambia, como bajo un pistón libre con una pesa.',
      simple: 'Un cambio del gas con la presión fija.',
      ejemplos: ['El aire bajo un pistón libre que se calienta.', 'Un globo que se calienta al sol sin cambiar su presión.', 'Una línea horizontal en el diagrama P–V.'],
      ver: ['diagrama P–V'] },
    { termino: 'expansión', formas: ['expansión', 'expansiones', 'se expande', 'se expanden', 'expandirse'],
      def: 'Aumento del volumen de un gas, que empuja lo que lo rodea para hacerse lugar.',
      simple: 'Cuando un gas pasa a ocupar más lugar.',
      ejemplos: ['El aire de un globo que sube.', 'El gas que empuja el pistón de un motor.', 'El vapor que levanta la tapa de una olla.'],
      ver: ['diagrama P–V'] },
    { termino: 'primera ley', local: true, formas: ['primera ley', 'primera ley de la termodinámica'],
      def: 'El calor que recibe un sistema se reparte entre el cambio de su energía interna y el trabajo que hace.',
      simple: 'La cuenta de a dónde va el calor que entra a un gas.',
      ejemplos: ['Entran 500 J de calor y el gas hace 200 J de trabajo: su energía interna sube 300 J.', 'Un gas en un tanque rígido: todo su calor cambia su energía interna.', 'Q = ΔU + W, con W el trabajo que hace el gas.'],
      ver: ['convención de signos', 'energía interna'] },
    { termino: 'convención de signos', formas: ['convención de signos'],
      def: 'Acuerdo de cuándo Q y W son positivos: Q, si entra calor; W, si el gas se expande.',
      simple: 'El acuerdo de qué cuenta con más y qué con menos.',
      ejemplos: ['El calor de la hornilla que entra al gas: Q positivo.', 'El gas que cede calor al aire: Q negativo.', 'Un pistón que comprime al gas: W negativo.'],
      ver: ['primera ley'] },
    { termino: 'proceso isocórico', formas: ['proceso isocórico', 'procesos isocóricos', 'isocórico', 'isocórica'],
      def: 'Cambio de un gas en que su volumen no cambia, como en un tanque rígido o con el pistón trabado.',
      simple: 'Un cambio del gas con el volumen fijo.',
      ejemplos: ['El gas de un balón de acero que se calienta al sol.', 'El aire de una olla a presión bien cerrada.', 'Una línea vertical en el diagrama P–V.'],
      ver: ['proceso isobárico'] },
    { termino: 'proceso isotérmico', formas: ['proceso isotérmico', 'procesos isotérmicos', 'isotérmico', 'isotérmica'],
      def: 'Cambio de un gas en que su temperatura no cambia; suele ser lento, en contacto con algo a temperatura fija.',
      simple: 'Un cambio del gas con la temperatura fija.',
      ejemplos: ['Una jeringa tapada que se aprieta muy despacio.', 'Un gas en un cilindro metido en agua a temperatura fija.', 'Una curva de una sola temperatura en el diagrama P–V.'],
      ver: ['proceso adiabático'] },
    { termino: 'proceso adiabático', formas: ['proceso adiabático', 'procesos adiabáticos', 'adiabático', 'adiabática'],
      def: 'Cambio de un gas en que no entra ni sale calor: está aislado o cambia muy rápido.',
      simple: 'Un cambio del gas sin calor que entre ni salga.',
      ejemplos: ['Un gas dentro de una funda aislante.', 'El aire que un pistón comprime en un instante.', 'El aire que sube por un cerro y se expande.'],
      ver: ['proceso isotérmico'] },
    { termino: 'calor molar', simbolo: 'c_v, c_p', medida: 'J/(mol·K)', formas: ['calor molar', 'calores molares'],
      def: 'Calor que pide un mol de gas para subir 1 K, a volumen fijo o a presión fija.',
      simple: 'Cuánto calor pide un mol de gas para subir un grado.',
      ejemplos: ['Helio a volumen fijo: unos 12,5 J/(mol·K).', 'Helio a presión fija: unos 20,8 J/(mol·K).', 'Aire a volumen fijo: unos 20,8 J/(mol·K).'],
      ver: ['proceso isocórico'] },
    { termino: 'ciclo termodinámico', formas: ['ciclo termodinámico', 'ciclos termodinámicos', 'ciclo', 'ciclos'],
      def: 'Serie de cambios de un gas que termina en el mismo estado en que empezó, para repetirse.',
      simple: 'Un recorrido del gas que vuelve al punto de partida.',
      ejemplos: ['El ir y venir del pistón de un motor.', 'Un rectángulo recorrido en el diagrama P–V.', 'El gas de una refrigeradora, que circula sin parar.'],
      ver: ['máquina térmica'] },
    { termino: 'máquina térmica', formas: ['máquina térmica', 'máquinas térmicas', 'motor térmico', 'motores térmicos'],
      def: 'Aparato que recibe calor de algo caliente, convierte una parte en trabajo y echa el resto a algo frío.',
      simple: 'Un aparato que saca trabajo del calor.',
      ejemplos: ['El motor de un auto a gasolina.', 'La turbina de vapor de una central térmica.', 'La locomotora a vapor de los trenes antiguos.'],
      ver: ['foco térmico', 'ciclo termodinámico'] },
    { termino: 'foco térmico', formas: ['foco térmico', 'focos térmicos', 'foco caliente', 'foco frío'],
      def: 'Cuerpo tan grande que da o recibe calor sin que cambie su temperatura, como una caldera o el aire.',
      simple: 'Algo tan grande que su temperatura casi no cambia.',
      ejemplos: ['La caldera de una central: el foco caliente.', 'El aire o el agua de un río: el foco frío.', 'La cocina, para el motor de una refrigeradora.'],
      ver: ['máquina térmica'] },
    { termino: 'ciclo de Carnot', formas: ['ciclo de Carnot', 'motor de Carnot', 'de Carnot'],
      def: 'El ciclo de un motor ideal, sin rozamiento ni pérdidas: da la eficiencia más alta entre dos focos.',
      simple: 'El ciclo del motor ideal, el mejor posible entre dos temperaturas.',
      ejemplos: ['Entre 400 K y 300 K, su eficiencia es 25 %.', 'Ningún motor real lo alcanza.', 'Sadi Carnot lo describió en 1824.'],
      ver: ['segunda ley'] },
    { termino: 'segunda ley', local: true, formas: ['segunda ley', 'segunda ley de la termodinámica'],
      def: 'El calor no pasa solo de lo frío a lo caliente; ningún motor convierte todo el calor en trabajo.',
      simple: 'El calor va solo de lo caliente a lo frío; nunca se aprovecha entero.',
      ejemplos: ['Un café caliente se enfría solo; uno frío no se calienta solo.', 'Todo motor echa calor al aire.', 'La refrigeradora necesita electricidad para sacar calor.'],
      ver: ['ciclo de Carnot', 'refrigeradora'] },
    { termino: 'refrigeradora', formas: ['refrigeradora', 'refrigeradoras', 'refrigerador', 'refrigeradores'],
      def: 'Máquina que saca calor de un lugar frío y lo echa a uno más caliente, usando trabajo.',
      simple: 'Un aparato que saca calor de adentro usando electricidad.',
      ejemplos: ['La refrigeradora de la cocina.', 'Un aire acondicionado, que saca calor de un cuarto.', 'Una congeladora de helados.'],
      ver: ['segunda ley'] },
  ];

  // Tabla de letras (propuesta §5): un solo significado en la unidad.
  const LETRAS = { P: 'presión absoluta del gas (en Trabajo y energía era la potencia)', V: 'volumen del gas', T: 'temperatura en kelvin',
    T_1: 'temperatura del estado 1', T_2: 'temperatura del estado 2', P_1: 'presión del estado 1', P_2: 'presión del estado 2',
    'ΔT': 'cambio de temperatura', 'ΔV': 'cambio de volumen', n: 'cantidad de gas, en moles', R: 'constante de los gases, 8,31 J/(mol·K)',
    U: 'energía interna', 'ΔU': 'cambio de energía interna', Q: 'calor que recibe el gas (negativo si lo cede)', W: 'trabajo que hace el gas (negativo si lo recibe)',
    W_A: 'trabajo por el camino A', W_B: 'trabajo por el camino B', c_v: 'calor molar a volumen fijo', c_p: 'calor molar a presión fija',
    'η': 'eficiencia de un motor', T_cal: 'temperatura del foco caliente', 'T_frío': 'temperatura del foco frío',
    Q_cal: 'calor que recibe el motor del foco caliente', 'Q_frío': 'calor que el motor echa al foco frío' };

  return {
    unidad: 'fisica.termodinamica',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/fis-termo.js', '/plantillas/termodinamica/motor.js', '/nucleo/termo3d.js', '/nucleo/kit/piezas/fis-termo-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/fisica/termodinamica.js'],
    glosario: GLOSARIO,
    glosarioSin: ['primera ley de Newton', 'segunda ley de Newton'],
    laboratorio: MESAS,
    laboratorioIdeas: MESA_IDEAS,
    historia: {
      texto: 'A inicios del siglo XIX, las máquinas de vapor ya movían minas y fábricas, pero nadie sabía cuánto trabajo se podía sacar del calor. En 1824, Sadi Carnot razonó que un motor trabaja porque el calor pasa de un foco caliente a uno frío, y que hay un límite que ningún motor supera. Décadas después, Joule, Clausius y Kelvin convirtieron esa idea en las leyes de la termodinámica.',
      pregunta: '¿Por qué un motor necesita también algo frío, y no solo el fuego?',
      fuente: { titulo: 'Encyclopaedia Britannica — Sadi Carnot', url: 'https://www.britannica.com/biography/Sadi-Carnot' },
    },
    ideas: IDEAS,
  };
});
