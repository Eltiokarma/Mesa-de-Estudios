/*
 * Teoría de «Fluidos» (fisica.fluidos), para 5.º de secundaria y preuniversitario. Rehecha el 3 dic 2026 con el método
 * delegado (docs/metodo/unidad/etapa-delegada.md; propuesta en docs/etapa12/propuesta-fisica.md; Gerson delegó el
 * criterio y revisa después). Primera unidad de la rama «Fluidos y calor». Usa el peso y el equilibrio de Estática, la
 * segunda ley de Dinámica y E_C = ½ · m · v² de Trabajo y energía; todo lo que usa vuelve a ir en Datos.
 *
 * Las seis ideas (cinco ids publicados con otra Predice, `presion` nueva y `tension-superficial` fuera: REHECHAS_E6 en
 * nucleo/avance.js, con las marcas prediccionFL y estudiadaFL):
 *   1 `presion` «Presión y densidad» ...................... ladrillos de 2 kg sobre la arena.
 *   2 `presion-profundidad` «Presión hidrostática» ......... un buzo que baja en una piscina de Lima o en el Titicaca.
 *   3 `vasos-comunicantes` «Vasos comunicantes y manómetro» la manguera de nivel del albañil, con aceite en una rama.
 *   4 `prensa-hidraulica` «Principio de Pascal» ............ el elevador hidráulico de un taller, con un auto.
 *   5 `empuje` «Principio de Arquímedes» ................... una piedra colgada de un dinamómetro, dentro de un balde.
 *   6 `bernoulli` «Caudal y Bernoulli» ..................... una manguera de jardín con el dedo en la salida.
 * Objetos: pieza fis-fluidos (nucleo/kit/piezas/fis-fluidos.js), dibujos de prueba (data-prueba).
 *
 * Letras (propuesta §5; campo `letras`): P la presión (aviso en «Lee» de la idea 1: en Estática P era el peso; aquí el
 * peso se escribe m · g), P₀ la del aire, P_man la manométrica; F una fuerza; A el área; m la masa; V el volumen y V_s el
 * sumergido; ρ la densidad (ρ_L del líquido, ρ_c del cuerpo); g la gravedad; h la profundidad o la altura de una
 * columna; γ el peso específico; x el recorrido de un émbolo (no d: chocaba con D, el diámetro; lector en frío, 3 dic); E el empuje; T lo que marca el dinamómetro; Q el caudal;
 * v la rapidez; t el tiempo; D el diámetro y r el radio.
 * COLORES (un color por magnitud, molde §5b; prueba en fluidos.test.js): P naranja (c-o), como en Gases y
 *   Termodinámica; V turquesa (c-i), como en Gases; h y x violeta (c-f), nunca en el mismo problema; F y el peso
 *   carmín (c-h), como el peso de la rama Mecánica; E violeta (el apoyo que sostiene, como la normal de Estática;
 *   nunca junto a h). T en tinta (cierre del 3 dic: en naranja chocaba con P). ρ, m, g, A, Q, v, γ, t, T en tinta, como
 *   m y v en Dinámica (la respuesta en tinta va en negrita): con P naranja, h violeta y F carmín no queda un color
 *   seguro para v ni para Q (el verde no va junto al naranja ni al carmín). Decidido por la sesión; Gerson revisa.
 *   Los líquidos se distinguen por tono (agua clara, aceite rayado, mercurio oscuro) y por su nombre en la figura.
 * Errores: F1, F2, F3, F7, F10, F12, F13 con respaldo (docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md,
 *   Loverude 1999 y Goszewski 2012); BE-APRIETA sale de la trampa de San Marcos (docs/datos/admision-unmsm.csv, 2025-II y
 *   2027-I); los FL-*, PA-*, AR-* y BE-* restantes son hipótesis de diseño.
 * Auditoría conceptual (docs/investigacion/encargo-3/A-fisica.md): F09 en «Mira» de la idea 3 (el agua sube 4 cm y la
 *   base del aceite baja 4 cm); F10 en la condición de la regla 6 (misma altura y sin bomba) y en el ejemplo 6.15.
 */
(function (root, fabrica) {
  // nucleo/flotacion3d.js calcula dónde queda el cubo de la mesa 3D «El cubo en el tanque» (Mesa 3.0, 17 dic).
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/flotacion3d.js')) : fabrica(root.Kit, root.Flotacion3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, FL) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const G = 10, PI = Math.PI;
  function azar(sm) {
    let q = (sm * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = arr => arr[Math.floor(r() * arr.length)];
    return r;
  }
  // Opciones de «Ahora tú»: la correcta y tres errores con valor distinto (la app las baraja).
  function opciones(correcta, distractores, fmt) {
    const bien = fmt(correcta), vistos = new Set([bien]);
    const ops = [{ id: 'c', texto: bien, correcta: true }];
    for (const d of distractores) {
      if (!d || (d.texto === undefined && !Number.isFinite(d.valor))) continue;
      const t = d.texto !== undefined ? d.texto : fmt(d.valor);
      if (vistos.has(t)) continue;
      vistos.add(t);
      ops.push({ id: d.id, texto: t, error: d.error, siFuera: typeof d.siFuera === 'function' ? d.siFuera(t) : d.siFuera });
    }
    return ops.slice(0, 4);
  }
  const distintos = (fmt, ...vs) => vs.every(v => Number.isFinite(v) && v > 0) && new Set(vs.map(fmt)).size === vs.length;
  const elegir = fn => { for (let i = 0; i < 2000; i++) { const c = fn(); if (c) return c; } throw new Error('fluidos: sin caso'); };
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const SEP = '   ·   ';

  // ---- Letras con su color (un color por magnitud) ----
  const c = (col, t) => ({ v: `c-${col}`, t });
  const PP = c('o', 'P'), VV = c('i', 'V'), HH = c('f', 'h'), DD = c('f', 'x'), FF = c('h', 'F'), EE = c('f', 'E'), TT = 'T';
  const P0 = { sub: [PP, '0'] }, PMAN = { sub: [PP, 'man'] }, VS = { sub: [VV, 's'] };
  const sub = (b, i) => ({ sub: [b, i] });
  const F1 = sub(FF, '1'), F2 = sub(FF, '2'), A1 = sub('A', '1'), A2 = sub('A', '2'), D1 = sub(DD, '1'), D2 = sub(DD, '2');
  const RL = sub('ρ', 'L'), RC = sub('ρ', 'c'), V1 = sub('v', '1'), V2 = sub('v', '2'), P1 = sub(PP, '1'), P2 = sub(PP, '2');
  const neg = l => ({ negrita: [l] });
  const frac = (a, b) => ({ frac: [a, b] });
  const raiz = x => ({ raiz: x });
  const pinta = (col, t) => ({ v: `c-${col}`, t });
  const cP = t => pinta('o', t), cV = t => pinta('i', t), cH = t => pinta('f', t), cF = t => pinta('h', t), cE = t => pinta('f', t), cT = t => neg(t), cD = t => pinta('f', t);
  const FIG = (datos, estado = {}) => ({ pieza: 'fis-fluidos', datos, estado });

  // ---- Datos de la unidad (contrato, punto 13): herramientas, no el paso hecho ----
  const D = {
    presion: ['Presión: ', PP, ' = ', FF, ' / A'],
    pa: '1 Pa = 1 N/m²',
    kpa: '1 kPa = 1000 Pa',
    cm2: '1 m² = 10 000 cm²',
    cm: '1 m = 100 cm',
    densidad: ['Densidad: ρ = m / ', VV],
    litro: '1 L = 1000 cm³ = 0,001 m³',
    cm3: '1 m³ = 1 000 000 cm³',
    gcm3: '1 g/cm³ = 1000 kg/m³',
    gramo: '1 kg = 1000 g',
    g: 'g = 10 m/s²',
    peso: 'Peso: m · g',
    especifico: 'Peso específico: γ = ρ · g, el peso de cada m³',
    hidro: [PP, ' = ', P0, ' + ρ · g · ', HH, ', con ', HH, ' en vertical desde la superficie'],
    man: ['Manométrica: ', PMAN, ' = ρ · g · ', HH],
    lima: [P0, ' = 100 kPa en Lima (1 atm ≈ 100 kPa)'],
    juliaca: [P0, ' ≈ 63 kPa en Juliaca y en el lago Titicaca (0,62 atm)'],
    agua: 'Agua: ρ = 1000 kg/m³',
    aceite: 'Aceite: ρ = 800 kg/m³',
    hg: 'Mercurio: ρ = 13 600 kg/m³',
    nivel: 'En un mismo líquido quieto y unido, puntos al mismo nivel tienen igual presión',
    atmHg: '1 atm = 76 cm de mercurio',
    prensa: ['Prensa: ', F1, ' / ', A1, ' = ', F2, ' / ', A2],
    volPrensa: ['Volumen que baja = volumen que sube: ', A1, ' · ', D1, ' = ', A2, ' · ', D2],
    circulo: 'Área de un círculo: A = π · r²',
    radio: 'Radio: r = D / 2, con D el diámetro',
    pi: 'π ≈ 3,14',
    empuje: ['Empuje: ', EE, ' = ', RL, ' · g · ', VS],
    dinamo: ['Dinamómetro: ', TT, ' = m · g − ', EE],
    flota: ['Flotando en reposo: ', EE, ' = m · g'],
    newton: 'Segunda ley: fuerza neta = m · a',
    caudal: 'Caudal: Q = A · v (área por rapidez)',
    continuidad: ['En un tubo lleno: ', sub('A', '1'), ' · ', V1, ' = ', sub('A', '2'), ' · ', V2],
    bernoulli: [PP, ' + ½ · ρ · v² + ρ · g · ', HH, ' es igual en todo el flujo'],
    torricelli: ['Chorro por un agujero a ', HH, ' bajo la superficie: v = √(2 · g · ', HH, ')'],
    min: '1 min = 60 s',
    caida: ['Caída desde una altura y: t = √(2 · y / g)'],
  };

  // =====================================================================================================================
  // Idea 1: presión y densidad. Ladrillos de 2 kg (20 × 10 × 5 cm, 20 N) sobre arena. Echado apoya 200 cm² (1000 Pa por
  // ladrillo), de canto 100 cm² y parado 50 cm². La arena se hunde 3 px por cada 1000 Pa.
  // Se reserva: qué pasa con la presión si el mismo ladrillo se pone de canto (Predice; F7).
  // =====================================================================================================================
  const AREA_CARA = { echado: 200, canto: 100, parado: 50 };     // cm²
  const hundeDe = P => Math.min(24, 8 * P / 1000);
  const montonLad = (nn, cara, o = {}) => Object.assign({ n: nn, cara, hunde: hundeDe(20 * nn / (AREA_CARA[cara] / 10000)) }, o);
  const ladrillos = (...ms) => FIG({ escena: 'ladrillos', montones: ms });
  const s = nn => (nn === 1 ? '' : 's');

  // Ejemplos de la idea 1. Cuentas rehechas aparte, con fórmulas propias, en fluidos.test.js: 80/0,02; 200/0,004; 9/0,01;
  // 800 · 0,5; 1500 · 0,2; 50/0,05; 540/200; 1000 · 1,2 · 10; 0,6/0,0005 y · 10; 300/0,0004; 60/0,01; 2500 · 0,008 · 10 / 0,04;
  // 30/0,02; 20/0,008; 125/0,0001 contra 40 000/0,4. Las alternativas se nombran por su valor.
  const EJEMPLOS_PRESION = [
    { nivel: 1, titulo: 'Cuatro ladrillos echados',
      figura: ladrillos(montonLad(4, 'echado', { arriba: 'P = ?', texto: 'cara de 0,02 m²' })),
      enunciado: ['Cuatro ladrillos echados, uno sobre otro, pesan en total 80 N y apoyan en la arena una cara de 0,02 m². ¿Qué presión hacen sobre la arena?'],
      datos: [D.presion, D.pa],
      solucion: [{ texto: 'La fuerza es todo el peso del montón, y se reparte en el área de la cara de abajo:', ecuacion: [PP, ' = ', frac('80 N', '0,02 m²'), ' = ', cP('4000 Pa')] }],
      respuesta: [PP, ' = ', cP('4000 Pa')] },
    { nivel: 1, titulo: 'Las patas de una mesa',
      enunciado: ['Una mesa de 200 N se apoya en el piso con sus cuatro patas, que entre todas tocan 0,004 m². ¿Qué presión hacen las patas sobre el piso?'],
      datos: [D.presion, D.pa, D.kpa],
      solucion: [{ texto: 'Las cuatro patas reparten los 200 N en su área total:', ecuacion: [PP, ' = ', frac('200 N', '0,004 m²'), ' = 50 000 Pa', SEP, '50 000 Pa = ', cP('50 kPa')] }],
      respuesta: [PP, ' = ', cP('50 kPa')] },
    { nivel: 1, titulo: 'La densidad del hielo',
      enunciado: ['Un bloque de hielo de 9 kg ocupa 0,01 m³. ¿Cuál es la densidad del hielo?'],
      datos: [D.densidad],
      solucion: [{ texto: 'La densidad es la masa entre el volumen:', ecuacion: ['ρ = ', frac('9 kg', '0,01 m³'), ' = ', neg('900 kg/m³')] }],
      respuesta: ['ρ = ', neg('900 kg/m³')] },
    { nivel: 1, titulo: 'La masa del aceite',
      enunciado: ['Un cilindro de una fábrica guarda 0,5 m³ de aceite. ¿Cuál es la masa del aceite?'],
      datos: [D.densidad, D.aceite],
      solucion: [{ texto: 'Se despeja la masa: densidad por volumen.', ecuacion: ['m = ρ · ', VV, ' = 800 · 0,5 = ', neg('400 kg')] }],
      respuesta: ['m = ', neg('400 kg')] },
    { nivel: 1, titulo: 'La fuerza desde la presión',
      enunciado: ['Una caja aprieta el piso con una presión de 1500 Pa sobre una base de 0,2 m². ¿Con qué fuerza empuja el piso?'],
      datos: [D.presion, D.pa],
      solucion: [{ texto: 'Si la presión es la fuerza entre el área, la fuerza es la presión por el área:', ecuacion: [FF, ' = ', PP, ' · A = 1500 · 0,2 = ', cF('300 N')] }],
      respuesta: [FF, ' = ', cF('300 N')] },
    { nivel: 2, titulo: 'Una losa en centímetros',
      enunciado: ['Una losa de 5 kg descansa sobre una base de 25 cm por 20 cm. ¿Qué presión hace sobre el piso?'],
      datos: [D.presion, D.peso, D.g, D.cm2],
      solucion: [
        { texto: 'La fuerza es su peso, y el área se pasa a metros cuadrados:', ecuacion: [FF, ' = 5 · 10 = 50 N', SEP, 'A = 25 · 20 = 500 cm² = 0,05 m²'] },
        { texto: 'Se divide:', ecuacion: [PP, ' = ', frac('50 N', '0,05 m²'), ' = ', cP('1000 Pa')] },
      ],
      respuesta: [PP, ' = ', cP('1000 Pa')] },
    { nivel: 2, titulo: 'Densidad en dos unidades',
      enunciado: ['Una piedra de 540 g ocupa 200 cm³. ¿Cuál es su densidad en g/cm³ y en kg/m³?'],
      datos: [D.densidad, D.gcm3],
      solucion: [
        { texto: 'Con gramos y centímetros cúbicos sale en g/cm³:', ecuacion: ['ρ = ', frac('540 g', '200 cm³'), ' = 2,7 g/cm³'] },
        { texto: 'Cada g/cm³ son 1000 kg/m³:', ecuacion: ['ρ = 2,7 · 1000 = ', neg('2700 kg/m³')] },
      ],
      respuesta: ['ρ = 2,7 g/cm³ = ', neg('2700 kg/m³')] },
    { nivel: 2, titulo: 'El agua de un tanque',
      enunciado: ['Un tanque de una casa tiene 1,2 m³ de agua. ¿Cuánto pesa esa agua?'],
      datos: [D.densidad, D.agua, D.peso, D.g],
      solucion: [
        { texto: 'Primero la masa: densidad por volumen.', ecuacion: ['m = 1000 · 1,2 = 1200 kg'] },
        { texto: 'Después el peso:', ecuacion: ['peso = m · g = 1200 · 10 = ', cF('12 000 N')] },
      ],
      respuesta: ['El agua pesa ', cF('12 000 N')] },
    { nivel: 2, titulo: 'El peso específico',
      enunciado: ['Medio litro de un jarabe tiene una masa de 0,6 kg. ¿Cuál es su peso específico?'],
      datos: [D.densidad, D.litro, D.especifico, D.g],
      solucion: [
        { texto: 'Medio litro son 0,0005 m³. La densidad:', ecuacion: ['ρ = ', frac('0,6 kg', '0,0005 m³'), ' = 1200 kg/m³'] },
        { texto: 'El peso de cada m³ es la densidad por g:', ecuacion: ['γ = 1200 · 10 = ', neg('12 000 N/m³')] },
      ],
      respuesta: ['γ = ', neg('12 000 N/m³')] },
    { nivel: 2, titulo: 'El taco de un zapato',
      enunciado: ['Al caminar, una persona carga 300 N sobre un taco de 4 cm². ¿Qué presión hace el taco sobre el piso, en kPa?'],
      datos: [D.presion, D.cm2, D.kpa],
      solucion: [
        { texto: 'El área en m²: 4 cm² son 0,0004 m².' },
        { texto: 'Se divide y se pasa a kPa:', ecuacion: [PP, ' = ', frac('300 N', '0,0004 m²'), ' = 750 000 Pa', SEP, '750 000 Pa = ', cP('750 kPa')] },
      ],
      respuesta: [PP, ' = ', cP('750 kPa')] },
    // Nivel 3: correctas en C, A, E, B y D (se nombran por su valor).
    { nivel: 3, titulo: 'Tres ladrillos de canto',
      figura: ladrillos(montonLad(3, 'canto', { texto: 'cara de 20 × 5 cm' })),
      enunciado: ['Se apilan tres ladrillos de 2 kg cada uno, todos de canto, sobre una cara de 20 cm por 5 cm. ¿Qué presión hacen sobre la arena?'],
      alternativas: ['2000 Pa', '3000 Pa', '6000 Pa', '0,6 Pa', '600 Pa'],
      datos: [D.presion, D.peso, D.g, D.cm2],
      solucion: [
        { texto: 'Pesan 3 · 2 · 10 = 60 N, y la cara mide 100 cm², o sea 0,01 m²:', ecuacion: [PP, ' = ', frac('60 N', '0,01 m²'), ' = ', cP('6000 Pa')] },
        { texto: '2000 Pa cuenta un solo ladrillo; 3000 Pa usa la cara de 200 cm²; 0,6 Pa divide entre 100 sin pasar a m²; 600 Pa toma 100 cm² como 0,1 m².' },
      ],
      respuesta: [PP, ' = ', cP('6000 Pa')] },
    { nivel: 3, titulo: 'Un cubo de concreto',
      enunciado: ['Un cubo macizo de concreto, de 20 cm de arista y densidad 2500 kg/m³, descansa sobre el piso. ¿Qué presión hace sobre él?'],
      alternativas: ['5000 Pa', '500 Pa', '1000 Pa', '25 000 Pa', '50 000 Pa'],
      datos: [D.densidad, D.peso, D.g, D.presion],
      solucion: [
        { texto: 'Volumen 0,2³ = 0,008 m³; masa 2500 · 0,008 = 20 kg; peso 200 N.' },
        { texto: 'La base mide 0,2 · 0,2 = 0,04 m²:', ecuacion: [PP, ' = ', frac('200 N', '0,04 m²'), ' = ', cP('5000 Pa')] },
        { texto: '500 Pa olvida g; 1000 Pa divide entre 0,2 m²; 25 000 Pa divide entre el volumen; 50 000 Pa toma la base como 0,004 m².' },
      ],
      respuesta: [PP, ' = ', cP('5000 Pa')] },
    { nivel: 3, titulo: 'La cara que más aprieta',
      enunciado: ['Un bloque de 30 N tiene caras de 0,06 m², 0,03 m² y 0,02 m². ¿Cuál es la mayor presión que puede hacer sobre una mesa?'],
      alternativas: ['500 Pa', '1000 Pa', '0,6 Pa', '30 Pa', '1500 Pa'],
      datos: [D.presion, D.pa],
      solucion: [
        { texto: 'La misma fuerza aprieta más sobre la cara más chica:', ecuacion: [PP, ' = ', frac('30 N', '0,02 m²'), ' = ', cP('1500 Pa')] },
        { texto: '500 Pa y 1000 Pa usan las caras más grandes; 0,6 Pa multiplica en vez de dividir; 30 Pa toma la fuerza como presión.' },
      ],
      respuesta: [PP, ' = ', cP('1500 Pa')] },
    { nivel: 3, titulo: 'Un bloque con un hueco',
      enunciado: ['Un bloque de 20 kg ocupa por fuera 0,01 m³, pero tiene adentro un hueco cerrado de 0,002 m³. ¿Cuál es la densidad del material?'],
      alternativas: ['2000 kg/m³', '2500 kg/m³', '10 000 kg/m³', 'unos 1667 kg/m³', '250 kg/m³'],
      datos: [D.densidad],
      solucion: [
        { texto: 'El material ocupa lo de afuera menos el hueco: 0,01 − 0,002 = 0,008 m³.', ecuacion: ['ρ = ', frac('20 kg', '0,008 m³'), ' = ', neg('2500 kg/m³')] },
        { texto: '2000 kg/m³ usa el volumen de afuera; 10 000 kg/m³, solo el hueco; unos 1667 kg/m³ suma el hueco; 250 kg/m³ pierde un cero.' },
      ],
      respuesta: ['ρ = ', neg('2500 kg/m³')] },
    { nivel: 3, titulo: 'Un taco contra un elefante',
      enunciado: ['Una persona de 50 kg carga la cuarta parte de su peso en un taco de 1 cm². Un elefante de 4000 kg reparte su peso en cuatro patas de 0,1 m² cada una. ¿Quién hace más presión?'],
      alternativas: ['El elefante, 80 veces más', 'El elefante, 8 veces más', 'La persona, 50 veces más', 'La persona, 12,5 veces más', 'La persona, unas 3,1 veces más'],
      datos: [D.presion, D.peso, D.g, D.cm2],
      solucion: [
        { texto: 'Taco: 125 N sobre 0,0001 m². Elefante: 40 000 N sobre 0,4 m².', ecuacion: [frac('125', '0,0001'), ' = 1 250 000 Pa', SEP, frac('40 000', '0,4'), ' = 100 000 Pa'] },
        { texto: 'La persona hace 1 250 000 / 100 000 = 12,5 veces más.' },
        { texto: '«80 veces» compara solo los pesos; «8 veces» toma 1 cm² como 0,01 m²; «50 veces» carga todo el peso en el taco; «3,1 veces» pone el elefante en una sola pata.' },
      ],
      respuesta: [neg('La persona, 12,5 veces más')] },
  ];

  // Así se resuelve y Ahora tú: presión de un objeto con su base en cm, densidad desde masa y volumen, y la presión de
  // un bloque macizo desde su densidad (examen). Listas distintas para «Así se resuelve» y «Ahora tú».
  function casoPresion(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const m = r.de(resuelto ? [6, 8, 12, 18] : [10, 15, 20, 24, 30, 40]);
      const [a, b] = r.de(resuelto ? [[20, 30], [30, 40], [15, 20]] : [[20, 25], [40, 50], [30, 40], [50, 20], [25, 40]]);
      const A = a * b, P = 10 * m * 10000 / A;
      return exacto(P, 0) && P >= 100 && { tipo, m, a, b, A, P };
    });
    if (tipo === 1) return elegir(() => {
      const L = r.de(resuelto ? [0.25, 2, 4] : [0.5, 1.5, 2.5, 3]), rho = r.de(resuelto ? [900, 1260] : [800, 1030, 1200, 1400]);
      const m = rho * L / 1000;
      return exacto(m, 2) && { tipo, L, rho, m };
    });
    return elegir(() => {
      const rho = r.de(resuelto ? [2000, 2400] : [2500, 2700, 3000, 7800]), Hc = r.de(resuelto ? [40, 60] : [10, 20, 30, 50]);
      const P = rho * G * Hc / 100;
      return exacto(P, 0) && { tipo, rho, Hc, P };
    });
  }

  const presion = {
    id: 'presion',
    titulo: 'Presión y densidad',
    pregunta: '¿Por qué el mismo ladrillo hunde más la arena de una forma que de otra?',
    temas: ['Densidad y presión'],
    pieza: 'fis-fluidos',
    aprendizaje: 'P = F/A es la fuerza repartida en cada m²: con la mitad del área, el doble de presión. La densidad es masa entre volumen.',
    actividad: 'Apilar ladrillos sobre la arena y medir cuánto la aprietan.',
    lee: {
      tarjetas: [
        { titulo: 'Empujar no es apretar', texto: ['Un ladrillo empuja la arena con su peso, una fuerza ', FF, ' en newtons. Pero la arena siente cuánta de esa fuerza le toca a cada pedazo de su superficie: eso es la presión, ', PP, '. Ojo: en Estática la letra P era el peso; aquí P es la presión, y el peso se escribe m · g.'],
          dibujo: ladrillos(montonLad(1, 'echado', { texto: 'un ladrillo de 2 kg' })) },
        { titulo: 'El área, en metros cuadrados', texto: ['El área A es cuánta superficie toca el ladrillo. Echado, apoya una cara de 20 cm por 10 cm: 200 cm². Para las cuentas se pasa a metros cuadrados, porque un metro cuadrado tiene 10 000 cm². La presión se mide en pascales: 1 Pa es 1 N sobre cada m².'],
          ecuacion: ['200 cm² = 0,02 m²'] },
        { titulo: 'Qué mirar al jugar', texto: ['Apila ladrillos echados, uno sobre otro. Cada uno pesa 20 N. Mira cuánto se hunde la arena y qué presión da la lectura.'] },
      ],
    },
    ejemplos: EJEMPLOS_PRESION,
    juega: {
      pieza: 'fis-fluidos',
      consigna: 'En una obra dejan ladrillos de 2 kg sobre la arena. Echado, cada uno apoya una cara de 0,02 m².',
      mision: {
        texto: 'Apila ladrillos hasta que la arena reciba 3000 Pa.',
        logrado: val => val.n === 3,
        bien: 'Listo: 60 N en 0,02 m² dan 3000 Pa: triple fuerza, triple presión.',
        pista: 'Cada ladrillo echado suma 20 N sobre la misma cara.',
      },
      voz: '¿Cuánto más se hunde la arena con cada ladrillo?',
      leyenda: [
        { s: FF, t: 'el peso de todo el montón' },
        { s: 'A', t: 'el área que toca la arena' },
        { s: PP, t: 'presión: fuerza en cada m²' },
        { s: 'Pa', t: 'pascal: un newton en cada m²' },
      ],
      controles: [
        { id: 'n', etiqueta: 'Ladrillos echados', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: val => ladrillos(montonLad(val.n, 'echado', { texto: `${val.n} ladrillo${s(val.n)} echado${s(val.n)}`, flecha: { largo: 24, texto: `F = ${f(20 * val.n)} N` } })),
      lectura: val => [FF, ` = ${f(20 * val.n)} N sobre A = 0,02 m²: `, PP, ` = ${f(1000 * val.n)} Pa`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Echado, un ladrillo apoya 200 cm² y aprieta la arena con 1000 Pa. Lo pones de canto: ahora apoya 100 cm². ¿Qué presión recibe la arena?',
      datos: ['El ladrillo pesa 20 N', 'Echado apoya 200 cm²; de canto, 100 cm²', '1 m² = 10 000 cm²'],
      opciones: [
        { id: 'c', texto: '2000 Pa', correcta: true },
        { id: 'igual', texto: '1000 Pa: pesa lo mismo', error: 'F7',
          siFuera: 'Es cierto que el ladrillo pesa lo mismo, 20 N. Pero ahora esos 20 N se reparten en la mitad del área, y a cada cm² le toca el doble de fuerza.' },
        { id: 'mitad', texto: '500 Pa: menos área, menos presión', error: 'FL-AREA-DIRECTA',
          siFuera: 'Es cierto que cambió el área. Pero la presión es fuerza repartida: con menos área para repartir, a cada pedazo le toca más, no menos.' },
        { id: 'cuatro', texto: '4000 Pa', error: 'FL-CUADRADO',
          siFuera: 'Es cierto que la presión sube. Pero el área solo se partió en dos y la fuerza es la misma: la presión crece dos veces, no cuatro.' },
      ],
      dibujo: ladrillos(montonLad(1, 'echado', { texto: 'echado: 1000 Pa' }), { n: 1, cara: 'canto', hunde: 0, texto: 'de canto: ?' }),
      revelar: ladrillos(montonLad(1, 'echado', { texto: 'echado: 1000 Pa' }), montonLad(1, 'canto', { texto: 'de canto: 2000 Pa' })),
      coincide: 'Coincide: los mismos 20 N en la mitad del área. A cada cm² le toca el doble: 2000 Pa.',
    },
    mira: {
      haz: ['Mide el área que apoya', 'Divide la fuerza entre el área', 'Para el ladrillo', 'Mide el ladrillo', 'Pasa a kilos por metro cúbico'],
      pieza: 'fis-fluidos',
      datos: { pasos: [
        { escena: 'ladrillos', montones: [montonLad(1, 'echado', { texto: 'echado: 200 cm²' }), montonLad(1, 'canto', { texto: 'de canto: 100 cm²' })] },
        { escena: 'ladrillos', montones: [montonLad(1, 'echado', { texto: 'echado: 0,02 m²' }), montonLad(1, 'canto', { texto: 'de canto: 0,01 m²' })] },
        { escena: 'ladrillos', montones: [montonLad(1, 'echado', { texto: 'echado: 1000 Pa' }), montonLad(1, 'canto', { texto: 'de canto: 2000 Pa' })] },
        { escena: 'ladrillos', montones: [montonLad(1, 'canto', { texto: 'de canto: 2000 Pa' }), montonLad(1, 'parado', { texto: 'parado: 4000 Pa' })] },
        { escena: 'ladrillos', montones: [montonLad(1, 'echado', { texto: '20 × 10 × 5 cm', arriba: '2 kg' })] },
        { escena: 'ladrillos', montones: [montonLad(1, 'echado', { texto: '2000 kg/m³', arriba: '1000 cm³' })] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El peso del ladrillo no cambió al ponerlo de canto: sigue siendo 20 N. Lo que cambió es el área donde se reparte.', ecuacion: [FF, ' = m · g = 2 · 10 = 20 N'] },
        { estado: { paso: 1 }, texto: 'De canto apoya 100 cm², que son 0,01 m²: la mitad del área de antes.', ecuacion: ['A = 100 cm² = 0,01 m²'] },
        { estado: { paso: 2 }, texto: 'La presión es la fuerza entre el área. Con la mitad del área, el cociente es el doble.', ecuacion: [PP, ' = ', frac(FF, 'A'), ' = ', frac('20 N', '0,01 m²'), ' = 2000 Pa'] },
        { estado: { paso: 3 }, texto: 'Parado, apoya 50 cm²: la cuarta parte del área de echado, y aprieta cuatro veces más.', ecuacion: [PP, ' = ', frac('20 N', '0,005 m²'), ' = 4000 Pa'] },
        { estado: { paso: 4 }, texto: 'El ladrillo mide 20 × 10 × 5 cm: ocupa 1000 cm³. Su masa entre su volumen es su densidad, ρ (la letra griega «ro»): cuánta masa hay en cada cm³.', ecuacion: ['ρ = ', frac('m', VV), ' = ', frac('2000 g', '1000 cm³'), ' = 2 g/cm³'] },
        { estado: { paso: 5 }, texto: 'En kg/m³, el ladrillo tiene 2000 kg en cada m³, que pesan 20 000 N. El peso de cada m³ es el peso específico, γ (la letra griega «gamma»): la densidad por g.', ecuacion: ['γ = ρ · g = 2000 · 10 = 20 000 N/m³'] },
      ],
    },
    regla: {
      texto: 'La presión es la fuerza repartida en cada metro cuadrado de una superficie. Con la misma fuerza, menos área da más presión: con la mitad del área, el doble. Se mide en pascales: 1 Pa es 1 N sobre cada m². La densidad dice cuánta masa hay en cada unidad de volumen, y el peso específico, cuánto pesa cada m³.',
      ecuacion: [PP, ' = ', frac(FF, 'A'), SEP, 'ρ = ', frac('m', VV), SEP, 'γ = ρ · g'],
      condicion: 'la fuerza aprieta derecho contra la superficie y se reparte pareja en toda el área, medida en m² para que la presión salga en Pa.',
      voz: 'Misma fuerza, menos área: más presión.',
      dibujo: ladrillos(montonLad(1, 'echado', { texto: 'echado: 1000 Pa' }), montonLad(1, 'canto', { texto: 'de canto: 2000 Pa' })),
    },
    mundo: {
      hecho: 'La alpaca pisa con almohadillas, no con pezuñas',
      parrafos: [
        'Las alpacas y las llamas no tienen pezuñas duras como las ovejas o las vacas. Pisan con dos dedos que terminan en almohadillas blandas, que se aplastan contra el suelo y lo tocan en una superficie más ancha. La FAO cuenta que, con esas patas blandas, no dañan los pastos que comen.',
        ['El peso del animal no cambia por eso; lo que cambia es el área que lo recibe:',
          { linea: [PP, ' = ', frac(FF, 'A')] },
          'Con más área de apoyo, cada pedazo de suelo recibe menos presión y queda menos apretado.'],
      ],
      pregunta: {
        texto: 'Una oveja y una alpaca pesan lo mismo, pero la alpaca apoya el doble de área en el suelo. ¿Cómo es la presión que hace la alpaca?',
        opciones: [
          { id: 'c', texto: 'La mitad que la de la oveja', correcta: true },
          { id: 'igual', texto: 'Igual: pesan lo mismo', error: 'F7',
            siFuera: 'Es cierto que pesan lo mismo. Pero la presión es el peso repartido en el área, y la alpaca lo reparte en el doble de suelo.' },
          { id: 'doble', texto: 'El doble: toca más suelo', error: 'FL-AREA-DIRECTA',
            siFuera: 'Es cierto que toca más suelo. Pero más área no suma presión: reparte la misma fuerza en más pedazos, y a cada uno le toca menos.' },
          { id: 'cuarta', texto: 'La cuarta parte', error: 'FL-CUADRADO',
            siFuera: 'Es cierto que la presión baja. Pero el área solo se duplicó y la fuerza es la misma: la presión queda en la mitad, no en la cuarta parte.' },
        ],
        porque: 'La presión es la fuerza entre el área. Con la misma fuerza y el doble de área, el cociente queda en la mitad.',
      },
      fuente: 'FAO, «¡Somos camélidos! ¿Nos conocemos?» (2024); Manual Merck de Veterinaria, «Herd Health of Llamas and Alpacas» (planta con almohadilla).',
    },
    resuelve: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm + 900), q = casoPresion(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Una caja de herramientas de ${f(q.m)} kg descansa sobre una base de ${q.a} cm por ${q.b} cm. ¿Qué presión hace sobre el piso?`],
            datos: [D.presion, D.peso, D.g, D.cm2],
            pasos: [
              { tipo: 'pide', texto: ['Piden la presión ', PP, ' sobre el piso, en pascales.'] },
              { tipo: 'datos', texto: `La masa, ${f(q.m)} kg, y la base, de ${q.a} cm por ${q.b} cm.` },
              { tipo: 'regla', texto: 'La presión es la fuerza entre el área. La fuerza es el peso, m · g, y el área va en m².', ecuacion: [PP, ' = ', frac(FF, 'A')] },
              { tipo: 'cuentas', texto: `El peso es ${f(q.m * G)} N; el área, ${f(q.A)} cm², que son ${f(q.A / 10000, 4)} m².`, ecuacion: [PP, ' = ', frac(`${f(q.m * G)} N`, `${f(q.A / 10000, 4)} m²`), ' = ', cP(`${f(q.P)} Pa`)] },
              { tipo: 'sentido', texto: 'Cientos o miles de pascales para una caja sobre el piso: tiene sentido. Con una base más chica apretaría más.' },
            ],
            respuesta: [PP, ' = ', cP(`${f(q.P)} Pa`)],
          };
        }
        if (q.tipo === 1) {
          const Vm = q.L / 1000;
          return {
            enunciado: [`Una botella con ${f(q.L)} L de un líquido tiene, sin contar el envase, una masa de ${f(q.m)} kg. ¿Cuál es la densidad del líquido?`],
            datos: [D.densidad, D.litro],
            pasos: [
              { tipo: 'pide', texto: 'Piden la densidad del líquido, en kg/m³.' },
              { tipo: 'datos', texto: `La masa, ${f(q.m)} kg, y el volumen, ${f(q.L)} L.` },
              { tipo: 'regla', texto: 'La densidad es la masa entre el volumen; el volumen va en m³.', ecuacion: ['ρ = ', frac('m', VV)] },
              { tipo: 'cuentas', texto: `${f(q.L)} L son ${f(Vm, 4)} m³:`, ecuacion: ['ρ = ', frac(`${f(q.m)} kg`, `${f(Vm, 4)} m³`), ' = ', neg(`${f(q.rho)} kg/m³`)] },
              { tipo: 'sentido', texto: q.rho > 1000 ? 'Más que el agua, 1000 kg/m³: un líquido más pesado que el agua, como un jarabe.' : 'Menos que el agua, 1000 kg/m³: un líquido que flotaría sobre ella, como un aceite.' },
            ],
            respuesta: ['ρ = ', neg(`${f(q.rho)} kg/m³`)],
          };
        }
        return {
          enunciado: [`Una columna maciza de concreto, de densidad ${f(q.rho)} kg/m³, mide ${q.Hc} cm de alto y está parada sobre su base. ¿Qué presión hace sobre el piso?`],
          datos: [D.densidad, D.peso, D.g, D.presion],
          pasos: [
            { tipo: 'pide', texto: ['Piden la presión ', PP, ' de la columna sobre el piso.'] },
            { tipo: 'datos', texto: `La densidad, ${f(q.rho)} kg/m³, y el alto, ${q.Hc} cm. No dan la base: se llama A.` },
            { tipo: 'regla', texto: 'El peso es ρ · volumen · g, y el volumen es la base por el alto. Al dividir el peso entre la base, la base se va.', ecuacion: [PP, ' = ', frac(['ρ · A · alto · g'], 'A'), ' = ρ · g · alto'] },
            { tipo: 'cuentas', texto: `El alto en metros: ${f(q.Hc / 100)} m.`, ecuacion: [PP, ` = ${f(q.rho)} · 10 · ${f(q.Hc / 100)} = `, cP(`${f(q.P)} Pa`)] },
            { tipo: 'sentido', texto: 'No hizo falta la base: una columna el doble de ancha pesa el doble, pero reparte en el doble de área.' },
          ],
          respuesta: [PP, ' = ', cP(`${f(q.P)} Pa`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm), q = casoPresion((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un cajón de ${f(q.m)} kg se apoya sobre una base de ${q.a} cm por ${q.b} cm. ¿Qué presión hace sobre el piso?`],
            datos: [D.presion, D.peso, D.g, D.cm2],
            opciones: opciones(q.P, [
              { id: 'sin-g', valor: q.P / 10, error: 'FL-SIN-G', siFuera: t => `El área en m² está bien, pero la fuerza es el peso, m · g, no la masa. Con la masa sola sale ${t}.` },
              { id: 'cm2', valor: 10 * q.m / q.A, error: 'FL-CM2', siFuera: t => `Dividir el peso entre el área está bien, pero el área va en m², no en cm². Sin pasarla sale ${t}.` },
              { id: 'cien', valor: q.P / 100, error: 'FL-CM2', siFuera: t => `Pasar el área a m² está bien, pero 1 m² tiene 10 000 cm², no 100. Con 100 sale ${t}.` },
            ], v => `${f(v)} Pa`),
            solucion: { texto: `El peso es ${f(10 * q.m)} N y el área, ${f(q.A / 10000, 4)} m²:`, ecuacion: [PP, ` = ${f(10 * q.m)} / ${f(q.A / 10000, 4)} = `, cP(`${f(q.P)} Pa`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un bidón con ${f(q.L)} L de un líquido tiene, sin el envase, una masa de ${f(q.m)} kg. ¿Cuál es la densidad del líquido?`],
            datos: [D.densidad, D.litro],
            opciones: opciones(q.rho, [
              { id: 'litros', valor: q.m / q.L, error: 'FL-LITRO', siFuera: t => `Dividir la masa entre el volumen está bien, pero en kg/m³ el volumen va en m³, no en litros. Con litros sale ${t}.` },
              { id: 'inv', valor: q.L / 1000 / q.m, error: 'FL-DENS-INV', siFuera: t => `Usar la masa y el volumen está bien, pero la densidad es masa entre volumen, no al revés. Al revés sale ${t}.` },
              { id: 'peso', valor: q.rho * G, error: 'FL-PESO-DENS', siFuera: t => `El volumen en m³ está bien, pero la densidad usa la masa, no el peso. Con el peso sale ${t}, que es el peso específico.` },
            ], v => `${f(v, 4)} kg/m³`),
            solucion: { texto: `${f(q.L)} L son ${f(q.L / 1000, 4)} m³:`, ecuacion: [`ρ = ${f(q.m)} / ${f(q.L / 1000, 4)} = `, neg(`${f(q.rho)} kg/m³`)] },
          };
        }
        return {
          pregunta: [`Un bloque macizo de ${f(q.rho)} kg/m³ tiene ${q.Hc} cm de alto y está parado sobre su base. ¿Qué presión hace sobre el piso?`],
          datos: [D.densidad, D.peso, D.g, D.presion],
          opciones: opciones(q.P, [
            { id: 'sin-g', valor: q.rho * q.Hc / 100, error: 'FL-SIN-G', siFuera: t => `Llegar a ρ por el alto está bien, pero falta g: la fuerza es el peso. Sin g sale ${t}.` },
            { id: 'cm', valor: q.rho * G * q.Hc, error: 'FL-CM2', siFuera: t => `ρ · g · alto está bien, pero el alto va en metros. Con centímetros sale ${t}.` },
            { id: 'vol', valor: q.rho * G, error: 'FL-VOLUMEN', siFuera: t => `Usar el peso está bien, pero se divide entre el área de la base, no entre el volumen. Entre el volumen sale ${t}.` },
          ], v => `${f(v)} Pa`),
          solucion: { texto: 'El peso es ρ · A · alto · g; entre la base A queda ρ · g · alto:', ecuacion: [PP, ` = ${f(q.rho)} · 10 · ${f(q.Hc / 100)} = `, cP(`${f(q.P)} Pa`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 2: presión hidrostática. Un buzo baja en una piscina de Lima (P₀ = 100 kPa) o en el Titicaca (P₀ ≈ 63 kPa,
  // 0,62 atm, como en Gases); cada metro de agua suma 10 kPa. Se reserva: si la forma del recipiente cambia la presión
  // en el fondo (Predice; F2 y F3, Loverude 1999 y Goszewski 2012).
  // =====================================================================================================================
  const LUGAR = { 100: { n: 'Piscina en Lima', aire: 'P₀ = 100 kPa' }, 63: { n: 'Lago Titicaca', aire: 'P₀ ≈ 63 kPa' } };
  const buzo = (p0, buzos, o = {}) => FIG(Object.assign({ escena: 'buzo', max: o.max || 10, lugar: LUGAR[p0] ? LUGAR[p0].n : o.lugar, aire: LUGAR[p0] ? LUGAR[p0].aire : o.aire, buzos }, o.extra || {}));
  const tresVasos = (rot, o = {}) => FIG({ escena: 'vasos', alto: 1, recipientes: ['ancho', 'botella', 'embudo'].map(fo => ({ forma: fo, nivel: 0.8, rotulo: fo })),
    puntos: [0, 1, 2].map(k => ({ k, prof: 0.8, rotulo: rot, color: 'o' })), textos: o.cota ? [{ x: 160, y: 30, t: 'agua quieta hasta 0,8 m en los tres', ancla: 'middle' }] : [] });

  // Ejemplos de la idea 2. Cuentas rehechas aparte, con fórmulas propias, en fluidos.test.js: 1000 · 10 · 3; 100 + 20; 63 + 100; 800 · 10 · 2;
  // 45 000 / 10 000; 13 600 · 10 · 0,05; 1600 + 3000; (300 − 100)/10; 1000 · 10 · 2,5; 160 − 123; (113 − 83)/3 = 10 kPa/m
  // y 83 − 20; 100 + 3,2 + 6; 13 600 · 0,3 / 1000; 1000 · 10 · 0,7; 63 / 10. Las alternativas se nombran por su valor.
  const EJEMPLOS_HIDRO = [
    { nivel: 1, titulo: 'Tres metros bajo el agua',
      figura: buzo(100, [{ prof: 3, texto: 'P_{man} = ?', textoH: '3 m' }]),
      enunciado: ['Un buzo está 3 m bajo la superficie de una piscina. ¿Cuánta presión le suma el agua?'],
      datos: [D.man, D.agua, D.g, D.kpa],
      solucion: [{ texto: 'Lo que suma el agua es la presión manométrica:', ecuacion: [PMAN, ' = 1000 · 10 · 3 = 30 000 Pa', SEP, '30 000 Pa = ', cP('30 kPa')] }],
      respuesta: [PMAN, ' = ', cP('30 kPa')] },
    { nivel: 1, titulo: 'La presión total en Lima',
      figura: buzo(100, [{ prof: 2, texto: 'P = ?', textoH: '2 m' }]),
      enunciado: ['En una piscina de Lima, un buzo está a 2 m de profundidad, y el agua le suma 20 kPa. ¿Cuál es la presión absoluta sobre él?'],
      datos: [D.hidro, D.lima],
      solucion: [{ texto: 'La absoluta suma la del aire y la del agua:', ecuacion: [PP, ' = 100 + 20 = ', cP('120 kPa')] }],
      respuesta: [PP, ' = ', cP('120 kPa')] },
    { nivel: 1, titulo: 'Diez metros en el Titicaca',
      figura: buzo(63, [{ prof: 10, texto: 'P = ?', textoH: '10 m' }]),
      enunciado: ['Un buzo baja 10 m en el lago Titicaca, donde el agua le suma 100 kPa. ¿Cuál es la presión absoluta sobre él?'],
      datos: [D.hidro, D.juliaca],
      solucion: [{ texto: 'Arriba del lago hay menos aire que en Lima:', ecuacion: [PP, ' = 63 + 100 = ', cP('163 kPa')] }],
      respuesta: [PP, ' ≈ ', cP('163 kPa')] },
    { nivel: 1, titulo: 'Un tanque de aceite',
      figura: FIG({ escena: 'vasos', alto: 2.5, recipientes: [{ forma: 'tanque', nivel: 2, tono: 2 }], puntos: [{ k: 0, prof: 2, rotulo: 'P_{man} = ?' }], cotas: [{ k: 0, de: 0, a: 2, texto: '2 m' }] }),
      enunciado: ['Un tanque tiene aceite hasta 2 m de alto. ¿Qué presión manométrica hay en su fondo?'],
      datos: [D.man, D.aceite, D.g],
      solucion: [{ texto: 'Con la densidad del aceite y la profundidad del fondo:', ecuacion: [PMAN, ' = 800 · 10 · 2 = ', cP('16 000 Pa')] }],
      respuesta: [PMAN, ' = ', cP('16 000 Pa')] },
    { nivel: 1, titulo: 'La profundidad desde la presión',
      enunciado: ['Un sensor sumergido en agua marca una presión manométrica de 45 000 Pa. ¿A qué profundidad está?'],
      datos: [D.man, D.agua, D.g],
      solucion: [{ texto: 'Se despeja h: la presión entre ρ · g.', ecuacion: [HH, ' = ', frac('45 000', '1000 · 10'), ' = ', cH('4,5 m')] }],
      respuesta: [HH, ' = ', cH('4,5 m')] },
    { nivel: 2, titulo: 'Cinco centímetros de mercurio',
      enunciado: ['Un frasco tiene 5 cm de mercurio. ¿Qué presión manométrica hay en su fondo?'],
      datos: [D.man, D.hg, D.g, D.cm],
      solucion: [
        { texto: 'La altura en metros: 5 cm son 0,05 m.' },
        { texto: 'Con la densidad del mercurio:', ecuacion: [PMAN, ' = 13 600 · 10 · 0,05 = ', cP('6800 Pa')] },
      ],
      respuesta: [PMAN, ' = ', cP('6800 Pa')] },
    { nivel: 2, titulo: 'Aceite sobre agua',
      figura: FIG({ escena: 'vasos', alto: 0.6, recipientes: [{ forma: 'tanque', nivel: 0.5, capas: [{ espesor: 0.2, tono: 2, nombre: 'aceite' }, { espesor: 0.3, tono: 1, nombre: 'agua' }] }], puntos: [{ k: 0, prof: 0.5, rotulo: 'P_{man} = ?' }], cotas: [{ k: 0, de: 0, a: 0.2, texto: '20 cm' }, { k: 0, de: 0.2, a: 0.5, texto: '30 cm', lado: 'der' }] }),
      enunciado: ['Un recipiente tiene 30 cm de agua y, flotando encima, 20 cm de aceite. ¿Qué presión manométrica hay en el fondo?'],
      datos: [D.man, D.agua, D.aceite, D.g],
      solucion: [
        { texto: 'Cada capa suma su parte:', ecuacion: ['800 · 10 · 0,2 = 1600 Pa', SEP, '1000 · 10 · 0,3 = 3000 Pa'] },
        { texto: 'Se suman:', ecuacion: [PMAN, ' = 1600 + 3000 = ', cP('4600 Pa')] },
      ],
      respuesta: [PMAN, ' = ', cP('4600 Pa')] },
    { nivel: 2, titulo: 'Hasta dónde bajar',
      figura: buzo(100, [{ prof: 8, x: 140, texto: 'hasta 300 kPa', textoH: 'h = ?' }], { max: 25 }),
      enunciado: ['Un buzo en Lima soporta como máximo una presión absoluta de 300 kPa. ¿Hasta qué profundidad de agua puede bajar?'],
      datos: [D.hidro, D.lima, D.agua, D.g, D.kpa],
      solucion: [
        { texto: 'Al agua le toca lo que pasa de la presión del aire. Para dividir entre ρ · g, se pasa a pascales:', ecuacion: ['ρ · g · ', HH, ' = 300 − 100 = 200 kPa', SEP, '200 kPa = 200 000 Pa'] },
        { texto: 'Se despeja la profundidad:', ecuacion: [HH, ' = ', frac('200 000', '1000 · 10'), ' = ', cH('20 m')] },
      ],
      respuesta: [HH, ' = ', cH('20 m')] },
    { nivel: 2, titulo: 'Entre dos puntos',
      enunciado: ['En una represa, un punto está a 1,5 m y otro a 4 m bajo la superficie. ¿Cuánto mayor es la presión en el punto más hondo?'],
      datos: [D.hidro, D.agua, D.g, D.kpa],
      solucion: [
        { texto: 'P₀ se suma en los dos y se cancela; solo cuenta la diferencia de profundidad, 2,5 m.' },
        { texto: 'Esa columna de agua aprieta:', ecuacion: ['1000 · 10 · 2,5 = 25 000 Pa', SEP, '25 000 Pa = ', cP('25 kPa')] },
      ],
      respuesta: [cP('25 kPa'), ' más'] },
    { nivel: 2, titulo: 'Lima contra el Titicaca',
      enunciado: ['Un buzo baja 6 m en una piscina de Lima y otro, 6 m en el lago Titicaca. ¿Cuánto más presión absoluta soporta el de Lima?'],
      datos: [D.hidro, D.lima, D.juliaca, D.agua, D.g],
      solucion: [
        { texto: 'El agua suma lo mismo a los dos: 60 kPa. La diferencia está en el aire.', ecuacion: ['100 + 60 = 160 kPa', SEP, '63 + 60 = 123 kPa'] },
        { texto: 'Se restan:', ecuacion: ['160 − 123 = ', cP('37 kPa')] },
      ],
      respuesta: [cP('37 kPa'), ' más el de Lima'] },
    // Nivel 3: correctas en B, C, D, E y A (por su valor).
    { nivel: 3, titulo: 'La gráfica de un sensor',
      enunciado: ['Un sensor que baja en un lago de agua dulce marca 83 kPa a 2 m y 113 kPa a 5 m de profundidad. ¿Cuánto vale la presión del aire sobre el lago?'],
      alternativas: ['83 kPa', '63 kPa', '100 kPa', '30 kPa', '73 kPa'],
      datos: [D.hidro, D.agua, D.g],
      solucion: [
        { texto: 'En 3 m la presión subió 113 − 83 = 30 kPa: 10 kPa por metro. Volviendo 2 m hasta la superficie:', ecuacion: [P0, ' = 83 − 2 · 10 = ', cP('63 kPa')] },
        { texto: '83 kPa es la del sensor a 2 m; 100 kPa supone que el lago está en Lima; 30 kPa es la resta; 73 kPa vuelve solo 1 m.' },
      ],
      respuesta: [P0, ' = ', cP('63 kPa')] },
    { nivel: 3, titulo: 'Dos capas, presión absoluta',
      figura: FIG({ escena: 'vasos', alto: 1.1, recipientes: [{ forma: 'tanque', nivel: 1, capas: [{ espesor: 0.4, tono: 2, nombre: 'aceite' }, { espesor: 0.6, tono: 1, nombre: 'agua' }] }], puntos: [{ k: 0, prof: 1, rotulo: 'P = ?' }], cotas: [{ k: 0, de: 0, a: 0.4, texto: '40 cm' }, { k: 0, de: 0.4, a: 1, texto: '60 cm', lado: 'der' }] }),
      enunciado: ['Un tanque abierto en Lima tiene 60 cm de agua y, encima, 40 cm de aceite. ¿Cuál es la presión absoluta en el fondo?'],
      alternativas: ['9,2 kPa', '1020 kPa', '109,2 kPa', '103,2 kPa', '106 kPa'],
      datos: [D.hidro, D.lima, D.agua, D.aceite, D.g],
      solucion: [
        { texto: 'Cada capa suma su ρ · g · h, con su espesor en metros:', ecuacion: ['aceite: 800 · 10 · 0,4 = 3200 Pa', SEP, 'agua: 1000 · 10 · 0,6 = 6000 Pa'] },
        { texto: 'Con el aire, en kPa:', ecuacion: [PP, ' = 100 + 3,2 + 6 = ', cP('109,2 kPa')] },
        { texto: '9,2 kPa olvida el aire; 1020 kPa deja los espesores en centímetros; 103,2 kPa olvida el agua; 106 kPa olvida el aceite.' },
      ],
      respuesta: [PP, ' = ', cP('109,2 kPa')] },
    { nivel: 3, titulo: 'Mercurio contado en agua',
      enunciado: ['¿Qué altura de agua aprieta lo mismo que una columna de 30 cm de mercurio?'],
      alternativas: ['30 cm', '2,2 cm', '0,41 m', '4,08 m', '40,8 m'],
      datos: [D.man, D.agua, D.hg],
      solucion: [
        { texto: 'Las dos columnas aprietan igual si ρ · g · h es igual; g se cancela:', ecuacion: ['1000 · ', HH, ' = 13 600 · 0,3', SEP, HH, ' = ', cH('4,08 m')] },
        { texto: '30 cm cree que la altura no depende del líquido; 2,2 cm divide al revés; 0,41 m y 40,8 m corren la coma.' },
      ],
      respuesta: [HH, ' = ', cH('4,08 m')] },
    { nivel: 3, titulo: 'Un punto en una botella',
      figura: FIG({ escena: 'vasos', alto: 1, recipientes: [{ forma: 'botella', nivel: 0.9 }], puntos: [{ k: 0, prof: 0.7, rotulo: 'B' }], cotas: [{ k: 0, de: 0, a: 0.9, texto: '0,9 m' }, { k: 0, de: 0.7, a: 0.9, texto: '0,2 m', lado: 'der' }] }),
      enunciado: ['Una botella tiene agua hasta 0,9 m de alto. El punto B está a 0,2 m del fondo. ¿Qué presión manométrica hay en B?'],
      alternativas: ['2000 Pa', '9000 Pa', '700 Pa', '70 Pa', '7000 Pa'],
      datos: [D.man, D.agua, D.g],
      solucion: [
        { texto: 'La profundidad se mide desde la superficie: 0,9 − 0,2 = 0,7 m. El cuello angosto no cambia nada.', ecuacion: [PMAN, ' = 1000 · 10 · 0,7 = ', cP('7000 Pa')] },
        { texto: '2000 Pa mide desde el fondo; 9000 Pa es la del fondo; 700 Pa olvida g; 70 Pa además corre la coma.' },
      ],
      respuesta: [PMAN, ' = ', cP('7000 Pa')] },
    { nivel: 3, titulo: 'El doble que arriba',
      figura: buzo(63, [{ prof: 4, texto: 'P = 2 · P₀', textoH: 'h = ?' }], { max: 12 }),
      enunciado: ['En el lago Titicaca, ¿a qué profundidad la presión absoluta es el doble de la que hay en la superficie?'],
      alternativas: ['6,3 m', '10 m', '12,6 m', '3,15 m', '63 m'],
      datos: [D.hidro, D.juliaca, D.agua, D.g],
      solucion: [
        { texto: 'Para llegar al doble, el agua tiene que sumar otro tanto como el aire: 63 kPa.', ecuacion: ['1000 · 10 · ', HH, ' = 63 000', SEP, HH, ' = ', cH('6,3 m')] },
        { texto: '10 m vale en Lima; 12,6 m busca el doble del agua; 3,15 m busca la mitad; 63 m olvida g.' },
      ],
      respuesta: [HH, ' ≈ ', cH('6,3 m')] },
  ];

  // Así se resuelve y Ahora tú: la presión absoluta a una profundidad, la profundidad máxima con una presión dada
  // (San Marcos 2021) y dos líquidos en capas (San Marcos 2022).
  const LIQ = { 1000: 'agua', 1030: 'agua de mar', 800: 'aceite', 1200: 'salmuera' };
  function casoHidro(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const p0 = r.de([100, 63]), rho = p0 === 63 ? 1000 : r.de(resuelto ? [1000] : [1000, 1030]), h = r.de(resuelto ? [3, 7, 12] : [2, 5, 6, 8, 15]);
      const pm = rho * G * h / 1000, P = p0 + pm;
      return exacto(P, 1) && { tipo, p0, rho, h, pm, P };
    });
    if (tipo === 1) return elegir(() => {
      const p0 = r.de([100, 63]), P = p0 === 100 ? r.de(resuelto ? [180, 240] : [200, 250, 300, 350]) : r.de(resuelto ? [143, 193] : [163, 213, 263]);
      const h = (P - p0) / 10;
      return { tipo, p0, P, h };
    });
    return elegir(() => {
      const e1 = r.de(resuelto ? [10, 25] : [20, 30, 40, 50]), e2 = r.de(resuelto ? [40, 70] : [30, 50, 60, 80]), r1 = r.de(resuelto ? [800] : [800, 900]);
      const pm = r1 * G * e1 / 100 + 1000 * G * e2 / 100;
      return e1 !== e2 && distintos(v => f(v), pm, 1000 * G * (e1 + e2) / 100, r1 * G * (e1 + e2) / 100, 1000 * G * e2 / 100) && { tipo, e1, e2, r1, pm };
    });
  }

  const hidrostatica = {
    id: 'presion-profundidad',
    titulo: 'Presión hidrostática',
    pregunta: '¿De qué depende la presión que siente un buzo?',
    temas: ['Presión hidrostática y atmosférica'],
    pieza: 'fis-fluidos',
    aprendizaje: 'Bajo un líquido quieto P = P₀ + ρ·g·h: la presión crece con la profundidad y no depende de la forma del recipiente.',
    actividad: 'Bajar a un buzo en Lima o en el Titicaca y leer la presión.',
    lee: {
      tarjetas: [
        { titulo: 'El agua que hay encima', texto: ['Un buzo que baja siente que el agua le aprieta los oídos. Sobre él hay agua, y el peso de esa agua se reparte en cada metro cuadrado: es una presión. Cuanto más baja, más agua hay encima.'],
          dibujo: buzo(100, [{ prof: 3, textoH: null }]) },
        { titulo: 'El aire también aprieta', texto: ['Sobre el agua está el aire, que también pesa. Su presión sobre la superficie se llama presión atmosférica, ', P0, '. En Lima es de unos 100 kPa; en el Titicaca, a 3812 m, hay menos aire encima: unos 63 kPa, 0,62 atm. Un kilopascal, kPa, son 1000 Pa.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Baja al buzo y cambia de lugar. La profundidad ', HH, ' se mide en vertical desde la superficie. Mira cuánto suma el agua y cuánto el aire.'] },
      ],
    },
    ejemplos: EJEMPLOS_HIDRO,
    juega: {
      pieza: 'fis-fluidos',
      consigna: 'Un buzo baja con un medidor de presión, en una piscina de Lima o en el lago Titicaca.',
      mision: {
        texto: 'Baja al buzo hasta que el agua sola le apriete 50 kPa.',
        logrado: val => val.h === 5,
        bien: 'Listo: 5 m de agua aprietan 50 kPa, en Lima y en el lago.',
        pista: 'La lectura separa lo que pone el agua de lo que pone el aire.',
      },
      voz: '¿Qué cambia al bajar y qué cambia al cambiar de lugar?',
      leyenda: [
        { s: HH, t: 'profundidad: desde la superficie, en vertical' },
        { s: P0, t: 'la presión del aire sobre el agua' },
        { s: PP, t: 'la presión total sobre el buzo' },
      ],
      controles: [
        { id: 'h', etiqueta: 'Profundidad, h', color: 'c-f', min: 0, max: 10, paso: 1, inicio: 2, unidad: 'm', decimales: 0 },
        { id: 'p0', etiqueta: 'Lugar', opciones: [{ valor: 100, texto: 'Lima' }, { valor: 63, texto: 'Titicaca' }], inicio: 100 },
      ],
      dibujo: val => buzo(val.p0, [{ prof: val.h, texto: `P = ${f(val.p0 + 10 * val.h)} kPa`, textoH: `h = ${f(val.h)} m` }]),
      lectura: val => [`El agua suma ${f(10 * val.h)} kPa; con el aire, `, PP, ` = ${f(val.p0 + 10 * val.h)} kPa`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Tres recipientes de formas distintas, uno ancho, una botella y un embudo, tienen agua quieta hasta 0,8 m de alto. ¿En el fondo de cuál es mayor la presión del agua?',
      datos: ['Los tres tienen agua quieta hasta 0,8 m', 'El ancho tiene mucha más agua que los otros dos'],
      opciones: [
        { id: 'c', texto: 'Es la misma en los tres', correcta: true },
        { id: 'ancho', texto: 'En el ancho: tiene más agua', error: 'F2',
          siFuera: 'Es cierto que el ancho tiene más agua. Pero la presión en un punto depende de cuánto hay que bajar desde la superficie, y en los tres son 0,8 m.' },
        { id: 'botella', texto: 'En la botella: el agua va apretada', error: 'F3',
          siFuera: 'Es cierto que la botella se angosta arriba. Pero sus paredes inclinadas también empujan el agua hacia abajo: al final solo cuenta la profundidad.' },
        { id: 'embudo', texto: 'En el embudo: el agua de arriba pesa más', error: 'F2',
          siFuera: 'Es cierto que el embudo es ancho arriba. Pero sus paredes inclinadas sostienen parte de ese peso, y en el fondo solo cuentan los 0,8 m.' },
      ],
      dibujo: tresVasos('?', { cota: true }),
      revelar: tresVasos('8 kPa', { cota: true }),
      coincide: 'Coincide: los tres fondos están 0,8 m bajo la superficie. El agua aprieta 8 kPa en los tres.',
    },
    mira: {
      haz: ['Pesa el agua de encima', 'Reparte ese peso en el fondo', 'Cambia la forma del vaso', 'Suma la presión del aire', 'Echa aceite sobre el agua'],
      pieza: 'fis-fluidos',
      datos: { pasos: [
        { escena: 'vasos', alto: 1, recipientes: [{ forma: 'recto', nivel: 0.8 }], puntos: [{ k: 0, prof: 0.8, rotulo: 'fondo' }], cotas: [{ k: 0, de: 0, a: 0.8, texto: '0,8 m' }] },
        { escena: 'vasos', alto: 1, recipientes: [{ forma: 'recto', nivel: 0.8 }], puntos: [{ k: 0, prof: 0.8, rotulo: '800 kg por m²' }], cotas: [{ k: 0, de: 0, a: 0.8, texto: '0,8 m' }] },
        { escena: 'vasos', alto: 1, recipientes: [{ forma: 'recto', nivel: 0.8 }], puntos: [{ k: 0, prof: 0.8, rotulo: '8000 Pa' }], cotas: [{ k: 0, de: 0, a: 0.8, texto: '0,8 m' }] },
        { escena: 'vasos', alto: 1, recipientes: ['ancho', 'botella', 'embudo'].map(fo => ({ forma: fo, nivel: 0.8, rotulo: fo })), puntos: [0, 1, 2].map(k => ({ k, prof: 0.8, rotulo: '8 kPa' })) },
        { escena: 'buzo', max: 2, lugar: 'Piscina en Lima', aire: 'P₀ = 100 kPa', buzos: [{ prof: 0.8, texto: '108 kPa', textoH: '0,8 m' }] },
        { escena: 'vasos', alto: 1, recipientes: [{ forma: 'tanque', nivel: 0.8, capas: [{ espesor: 0.5, tono: 2, nombre: 'aceite' }, { espesor: 0.3, tono: 1, nombre: 'agua' }] }], puntos: [{ k: 0, prof: 0.8 }], textos: [{ x: 160, y: 222, t: 'en el fondo: 7000 Pa', ancla: 'middle', color: 'o', peso: 700 }], cotas: [{ k: 0, de: 0, a: 0.5, texto: '0,5 m' }, { k: 0, de: 0.5, a: 0.8, texto: '0,3 m', lado: 'der' }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'En un vaso recto, sobre el fondo hay una columna de agua de 0,8 m de alto. Su peso se reparte en el área del fondo.', ecuacion: [HH, ' = 0,8 m'] },
        { estado: { paso: 1 }, texto: 'Encima de cada metro cuadrado del fondo hay 0,8 m³ de agua: 800 kg, que pesan 8000 N.', ecuacion: ['m = ρ · ', VV, ' = 1000 · 0,8 = 800 kg'] },
        { estado: { paso: 2 }, texto: 'Fuerza entre área: 8000 N sobre 1 m² son 8000 Pa. Es lo mismo que multiplicar ρ · g · h.', ecuacion: [PP, ' = ', frac('8000 N', '1 m²'), ' = 8000 Pa', SEP, '1000 · 10 · 0,8 = 8000 Pa'] },
        { estado: { paso: 3 }, texto: 'En la botella y en el embudo, las paredes inclinadas también empujan el agua. Al final, en el fondo solo cuenta la profundidad: 8 kPa en los tres.' },
        { estado: { paso: 4 }, texto: 'Afuera, el aire aprieta la superficie con P₀, y esa presión se suma en todo el líquido.', ecuacion: [PP, ' = ', P0, ' + ρ · g · ', HH, ' = 100 + 8 = 108 kPa'] },
        { estado: { paso: 5 }, texto: 'Con dos líquidos en capas, como aceite sobre agua, cada capa suma su propio ρ · g · h, con su densidad y su espesor.', ecuacion: ['aceite: 800 · 10 · 0,5 = 4000 Pa', SEP, 'agua: 1000 · 10 · 0,3 = 3000 Pa', SEP, PMAN, ' = 4000 + 3000 = 7000 Pa'] },
      ],
    },
    regla: {
      texto: 'En un líquido quieto, la presión crece con la profundidad h, en vertical desde la superficie. El líquido suma ρ · g · h, la presión manométrica; la absoluta suma además la del aire, P₀. A la misma profundidad del mismo líquido, la presión es la misma, sea cual sea la forma. Con capas, se suma ρ · g · h de cada una.',
      ecuacion: [PP, ' = ', P0, ' + ρ · g · ', HH, SEP, PMAN, ' = ρ · g · ', HH],
      condicion: 'el líquido está quieto y no se comprime, con la misma densidad en cada capa, y h se mide en vertical desde la superficie libre.',
      voz: 'Más hondo, más presión; la forma del recipiente no importa.',
      dibujo: tresVasos('8 kPa', { cota: true }),
    },
    mundo: {
      hecho: 'La presa Hoover es mucho más gruesa abajo',
      parrafos: [
        'La presa Hoover, en el río Colorado de Estados Unidos, mide 221 m de alto y detiene un lago entero. Su muro de concreto mide unos 14 m de grosor arriba y unos 201 m en la base: abajo es unas catorce veces más grueso.',
        ['La razón está en la presión del agua, que crece con la profundidad:',
          { linea: [PMAN, ' = ρ · g · ', HH] },
          'Abajo el agua empuja el muro mucho más fuerte que arriba, y el concreto tiene que ser más grueso para aguantar.'],
      ],
      pregunta: {
        texto: 'En el muro de una presa, ¿cómo es la presión del agua a 40 m de profundidad comparada con la de 20 m?',
        opciones: [
          { id: 'c', texto: 'El doble', correcta: true },
          { id: 'igual', texto: 'Igual: es la misma agua quieta', error: 'F7',
            siFuera: 'Es cierto que es la misma agua, quieta. Pero la presión crece con la profundidad: a 40 m hay el doble de agua encima que a 20 m.' },
          { id: 'cuatro', texto: 'Cuatro veces', error: 'FL-CUADRADO',
            siFuera: 'Es cierto que la presión crece al bajar. Pero crece en proporción a h, sin cuadrado: el doble de profundidad da el doble de presión del agua.' },
          { id: 'largo', texto: 'Depende de lo largo que sea el lago', error: 'F2',
            siFuera: 'Es cierto que un lago más largo tiene más agua. Pero la presión en un punto solo depende de su profundidad, no de cuánta agua hay atrás.' },
        ],
        porque: 'La presión del agua es ρ · g · h: con el doble de profundidad, el doble de presión. Por eso el muro engrosa hacia abajo.',
      },
      fuente: 'U.S. Bureau of Reclamation, ficha del proyecto Hoover Dam: 660 pies de grosor en la base y 45 en la cresta.',
    },
    resuelve: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm + 900), q = casoHidro(sm % 3, r, true);
        if (q.tipo === 0) {
          const dl = q.p0 === 100 ? D.lima : D.juliaca;
          return {
            enunciado: [`Un buzo baja ${f(q.h)} m en ${q.p0 === 100 ? 'una piscina de Lima' : 'el lago Titicaca'}. ¿Cuál es la presión absoluta sobre él?`],
            datos: [D.hidro, dl, D.agua, D.g],
            dibujo: buzo(q.p0, [{ prof: q.h, texto: 'P = ?', textoH: `${f(q.h)} m` }], { max: q.h > 10 ? 15 : 10 }),
            pasos: [
              { tipo: 'pide', texto: ['Piden la presión absoluta ', PP, ': la del aire más la del agua.'] },
              { tipo: 'datos', texto: `La profundidad, ${f(q.h)} m, y el lugar: ${q.p0 === 100 ? 'en Lima el aire aprieta 100 kPa' : 'en el Titicaca el aire aprieta unos 63 kPa'}.` },
              { tipo: 'regla', texto: 'La presión absoluta suma la del aire y la que pone el agua de encima:', ecuacion: [PP, ' = ', P0, ' + ρ · g · ', HH] },
              { tipo: 'cuentas', texto: `El agua suma 1000 · 10 · ${f(q.h)} = ${f(q.pm * 1000)} Pa, que son ${f(q.pm)} kPa:`, ecuacion: [PP, ` = ${f(q.p0)} + ${f(q.pm)} = `, cP(`${f(q.P)} kPa`)] },
              { tipo: 'sentido', texto: 'Cada metro de agua suma 10 kPa: el agua pesa mucho más que el aire.' },
            ],
            respuesta: [PP, ` ${q.p0 === 63 ? '≈' : '='} `, cP(`${f(q.P)} kPa`)],
          };
        }
        if (q.tipo === 1) {
          const dl = q.p0 === 100 ? D.lima : D.juliaca;
          return {
            enunciado: [`Un medidor resiste una presión absoluta de ${f(q.P)} kPa. ¿Hasta qué profundidad puede bajar en ${q.p0 === 100 ? 'una piscina de Lima' : 'el lago Titicaca'}?`],
            datos: [D.hidro, dl, D.agua, D.g],
            pasos: [
              { tipo: 'pide', texto: ['Piden la profundidad ', HH, ' donde la presión absoluta llega a su máximo.'] },
              { tipo: 'datos', texto: `La presión máxima, ${f(q.P)} kPa, y la del aire del lugar, ${f(q.p0)} kPa.` },
              { tipo: 'regla', texto: 'El agua solo pone lo que pasa de la presión del aire:', ecuacion: ['ρ · g · ', HH, ' = ', PP, ' − ', P0] },
              { tipo: 'cuentas', texto: `Al agua le tocan ${f(q.P)} − ${f(q.p0)} = ${f(q.P - q.p0)} kPa:`, ecuacion: [HH, ' = ', frac(`${f((q.P - q.p0) * 1000)}`, '1000 · 10'), ' = ', cH(`${f(q.h)} m`)] },
              { tipo: 'sentido', texto: 'Sin restar el aire saldría más hondo de lo que de verdad aguanta.' },
            ],
            respuesta: [HH, ' = ', cH(`${f(q.h)} m`)],
          };
        }
        return {
          enunciado: [`Un tanque tiene ${f(q.e2)} cm de agua y, encima, ${f(q.e1)} cm de aceite. ¿Qué presión manométrica hay en el fondo?`],
          datos: [D.man, D.agua, D.aceite, D.g],
          dibujo: FIG({ escena: 'vasos', alto: (q.e1 + q.e2) / 100 * 1.15, recipientes: [{ forma: 'tanque', nivel: (q.e1 + q.e2) / 100, capas: [{ espesor: q.e1 / 100, tono: 2, nombre: 'aceite' }, { espesor: q.e2 / 100, tono: 1, nombre: 'agua' }] }], puntos: [{ k: 0, prof: (q.e1 + q.e2) / 100, rotulo: 'fondo' }], cotas: [{ k: 0, de: 0, a: q.e1 / 100, texto: `${f(q.e1)} cm` }, { k: 0, de: q.e1 / 100, a: (q.e1 + q.e2) / 100, texto: `${f(q.e2)} cm`, lado: 'der' }] }),
          pasos: [
            { tipo: 'pide', texto: ['Piden la presión manométrica ', PMAN, ' en el fondo: lo que suman los dos líquidos.'] },
            { tipo: 'datos', texto: `${f(q.e1)} cm de aceite y ${f(q.e2)} cm de agua.` },
            { tipo: 'regla', texto: 'Cada capa suma ρ · g · h con su propia densidad y su propio espesor.', ecuacion: [PMAN, ' = ', sub('ρ', '1'), ' · g · ', sub(HH, '1'), ' + ', sub('ρ', '2'), ' · g · ', sub(HH, '2')] },
            { tipo: 'cuentas', texto: `Con los espesores en metros, el aceite suma 800 · 10 · ${f(q.e1 / 100)} = ${f(800 * G * q.e1 / 100)} Pa y el agua, 1000 · 10 · ${f(q.e2 / 100)} = ${f(1000 * G * q.e2 / 100)} Pa:`, ecuacion: [PMAN, ` = ${f(800 * G * q.e1 / 100)} + ${f(1000 * G * q.e2 / 100)} = `, cP(`${f(q.pm)} Pa`)] },
            { tipo: 'sentido', texto: 'Menos que si todo fuera agua: el aceite, más liviano, aprieta menos por cada centímetro.' },
          ],
          respuesta: [PMAN, ' = ', cP(`${f(q.pm)} Pa`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm), q = casoHidro((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          const lugar = q.p0 === 100 ? `el mar frente a Lima` : 'el lago Titicaca';
          const otro = q.p0 === 100 ? 63 : 100;
          return {
            pregunta: [`Un buzo baja ${f(q.h)} m en ${q.p0 === 100 && q.rho === 1000 ? 'una piscina de Lima' : lugar}. ¿Cuál es la presión absoluta sobre él?`],
            datos: [D.hidro, q.p0 === 100 ? D.lima : D.juliaca, q.rho === 1030 ? 'Agua de mar: ρ = 1030 kg/m³' : D.agua, D.g],
            opciones: opciones(q.P, [
              { id: 'sin-aire', valor: q.pm, error: 'FL-SIN-P0', siFuera: t => `Lo que suma el agua está bien, pero la absoluta suma también el aire de encima. Sin el aire queda ${t}.` },
              { id: 'otro-aire', valor: otro + q.pm, error: 'FL-P0-LIMA', siFuera: t => `Sumar el aire está bien, pero el de este lugar. Con el aire ${q.p0 === 100 ? 'del Titicaca' : 'de Lima'} sale ${t}.` },
              { id: 'sin-g', valor: q.p0 + q.rho * q.h / 1000, error: 'FL-SIN-G', siFuera: t => `Sumar el aire está bien, pero el agua pone ρ · g · h: faltó g. Sin g sale ${t}.` },
            ], v => `${f(v, 1)} kPa`),
            solucion: { texto: `El agua suma ${f(q.pm, 1)} kPa:`, ecuacion: [PP, ` = ${f(q.p0)} + ${f(q.pm, 1)} = `, cP(`${f(q.P, 1)} kPa`)] },
          };
        }
        if (q.tipo === 1) {
          const otro = q.p0 === 100 ? 63 : 100;
          return {
            pregunta: [`Un reloj de buceo resiste una presión absoluta de ${f(q.P)} kPa. ¿Hasta qué profundidad puede bajar en ${q.p0 === 100 ? 'una piscina de Lima' : 'el lago Titicaca'}?`],
            datos: [D.hidro, q.p0 === 100 ? D.lima : D.juliaca, D.agua, D.g],
            opciones: opciones(q.h, [
              { id: 'sin-aire', valor: q.P / 10, error: 'FL-SIN-P0', siFuera: t => `Dividir entre ρ · g está bien, pero antes hay que restar la presión del aire. Sin restarla sale ${t}.` },
              { id: 'otro-aire', valor: (q.P - otro) / 10, error: 'FL-P0-LIMA', siFuera: t => `Restar el aire está bien, pero el de este lugar. Con el ${q.p0 === 100 ? 'del Titicaca' : 'de Lima'} sale ${t}.` },
              { id: 'suma', valor: (q.P + q.p0) / 10, error: 'FL-SUMA-P0', siFuera: t => `Usar el aire está bien, pero se resta: al agua solo le toca lo que pasa de él. Sumándolo sale ${t}.` },
            ], v => `${f(v, 1)} m`),
            solucion: { texto: `Al agua le tocan ${f(q.P)} − ${f(q.p0)} = ${f(q.P - q.p0)} kPa:`, ecuacion: [HH, ` = ${f((q.P - q.p0) * 1000)} / (1000 · 10) = `, cH(`${f(q.h, 1)} m`)] },
          };
        }
        return {
          pregunta: [`Un recipiente tiene ${f(q.e2)} cm de agua y, encima, ${f(q.e1)} cm de un aceite de ${f(q.r1)} kg/m³. ¿Qué presión manométrica hay en el fondo?`],
          datos: [D.man, D.agua, D.g],
          opciones: opciones(q.pm, [
            { id: 'todo-agua', valor: 1000 * G * (q.e1 + q.e2) / 100, error: 'FL-UNA-CAPA', siFuera: t => `Contar los dos espesores está bien, pero cada capa con su densidad. Todo como agua sale ${t}.` },
            { id: 'todo-aceite', valor: q.r1 * G * (q.e1 + q.e2) / 100, error: 'FL-UNA-CAPA', siFuera: t => `Contar los dos espesores está bien, pero el agua es más densa que el aceite. Todo como aceite sale ${t}.` },
            { id: 'solo-agua', valor: 1000 * G * q.e2 / 100, error: 'F4', siFuera: t => `La capa de agua está bien, pero el aceite de encima también aprieta. Sin él sale ${t}.` },
          ], v => `${f(v)} Pa`),
          solucion: { texto: 'Cada capa con su densidad, y se suman:', ecuacion: [PMAN, ` = ${f(q.r1)} · 10 · ${f(q.e1 / 100)} + 1000 · 10 · ${f(q.e2 / 100)} = `, cP(`${f(q.pm)} Pa`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 3: vasos comunicantes, manómetro y barómetro. La manguera de nivel del albañil, doblada en U, con agua y aceite
  // (800 kg/m³) en una rama. Ramas iguales: el agua de enfrente sube la mitad del desnivel y la base del aceite baja la
  // otra mitad (auditoría F09). Se reserva: si una rama mucho más ancha cambia el nivel (Predice; F1, Loverude 1999).
  // =====================================================================================================================
  const H0U = 0.25;
  const manguera = (aCm, o = {}) => {
    const dif = 0.8 * aCm / 100, hl = H0U - dif / 2, hr = H0U + dif / 2;
    return FIG(Object.assign({ escena: 'manguera', alto: 0.5, izq: { agua: hl, aceite: hl + aCm / 100 }, der: { agua: hr }, nivel: hl,
      puntos: [{ rama: 'izq', y: hl, rotulo: 'A' }, { rama: 'der', y: hl, rotulo: 'B' }],
      cotas: [{ rama: 'izq', y1: hl, y2: hl + aCm / 100, texto: o.textoAceite || `${f(aCm)} cm` }, { rama: 'der', y1: hl, y2: hr, texto: o.textoAgua || `${f(0.8 * aCm)} cm` }] }, o.extra || {}));
  };
  const manometro = (dCm, o = {}) => FIG({ escena: 'manguera', alto: 0.5, tanque: o.tanque || 'gas', liquido: o.liquido || 3,
    izq: { agua: 0.2 - dCm / 200 }, der: { agua: 0.2 + dCm / 200 }, cotas: [{ rama: 'der', y1: 0.2 - dCm / 200, y2: 0.2 + dCm / 200, texto: o.texto || `${f(dCm)} cm` }] });
  const barometro = (colM, texto, rotulo) => FIG({ escena: 'barometro', alto: 1, columna: colM, texto, rotulo });

  // Ejemplos de la idea 3. Cuentas rehechas aparte, con fórmulas propias, en fluidos.test.js: 1,2 = 1,2; 800 · 20 / 1000; 68 000 / 136 000;
  // 1000 · 10 · 0,3; 1000 · 12 / 10; 13 600 · 10 · 0,2 + 100 000; 0,8 · 15 / 2; 0,62 · 76; 1000 · 27,2 / 13 600;
  // 100 − 4; 13 600 · 10 · 0,15; 25 − 0,8 · 25; 100 000 / 10 000; 1000 · 12 / 16; 1,2 · 10 · 100 / 136 000.
  const EJEMPLOS_COMUNICANTES = [
    { nivel: 1, titulo: 'La manguera del albañil',
      enunciado: ['Un albañil llena de agua una manguera transparente. Una punta queda con el agua a 1,2 m del piso. ¿A qué altura queda el agua en la otra punta?'],
      datos: [D.nivel],
      solucion: [{ texto: 'Las dos superficies están en la misma agua quieta y abiertas al mismo aire: quedan al mismo nivel.', ecuacion: [HH, ' = ', cH('1,2 m')] }],
      respuesta: [HH, ' = ', cH('1,2 m'), ' del piso'] },
    { nivel: 1, titulo: 'Aceite contra agua',
      figura: manguera(20, { textoAgua: '?' }),
      enunciado: ['En una rama de una manguera en U con agua se echan 20 cm de aceite. ¿Cuántos centímetros de agua, medidos desde la base del aceite, lo equilibran en la otra rama?'],
      datos: [['Al mismo nivel en el agua: ', sub('ρ', '1'), ' · ', sub(HH, '1'), ' = ', sub('ρ', '2'), ' · ', sub(HH, '2')], D.agua, D.aceite],
      solucion: [{ texto: 'Las dos columnas sobre ese nivel aprietan igual:', ecuacion: ['800 · 20 = 1000 · ', HH, SEP, HH, ' = ', cH('16 cm')] }],
      respuesta: [HH, ' = ', cH('16 cm')] },
    { nivel: 1, titulo: 'Un barómetro en la sierra',
      figura: barometro(0.5, 'h = ?'),
      enunciado: ['En una ciudad de la sierra, el aire aprieta con 68 kPa. ¿Qué altura alcanza la columna de un barómetro de mercurio?'],
      datos: [[P0, ' = ρ · g · ', HH, ' en el barómetro'], D.hg, D.g],
      solucion: [{ texto: 'El aire sostiene la columna:', ecuacion: [HH, ' = ', frac('68 000', '13 600 · 10'), ' = ', cH('0,5 m')] }],
      respuesta: [HH, ' = ', cH('0,5 m')] },
    { nivel: 1, titulo: 'Un manómetro de agua',
      figura: manometro(30, { liquido: 1 }),
      enunciado: ['Un balón de gas está unido a un tubo en U con agua. El agua de la rama abierta queda 30 cm más alta que la del lado del gas. ¿Qué presión manométrica tiene el gas?'],
      datos: [D.man, D.agua, D.g],
      solucion: [{ texto: 'El gas sostiene esos 30 cm de agua por encima de la presión del aire:', ecuacion: [PMAN, ' = 1000 · 10 · 0,3 = ', cP('3000 Pa')] }],
      respuesta: [PMAN, ' = ', cP('3000 Pa')] },
    { nivel: 1, titulo: 'Un líquido desconocido',
      figura: FIG({ escena: 'manguera', alto: 0.5, izq: { agua: 0.18, aceite: 0.28 }, der: { agua: 0.30 }, nivel: 0.18, cotas: [{ rama: 'izq', y1: 0.18, y2: 0.28, texto: '10 cm' }, { rama: 'der', y1: 0.18, y2: 0.30, texto: '12 cm' }] }),
      enunciado: ['En un tubo en U con agua, 10 cm de un líquido que no se mezcla equilibran 12 cm de agua medidos desde su base. ¿Cuál es la densidad del líquido?'],
      datos: [['Al mismo nivel en el agua: ', sub('ρ', '1'), ' · ', sub(HH, '1'), ' = ', sub('ρ', '2'), ' · ', sub(HH, '2')], D.agua],
      solucion: [{ texto: 'Se despeja la densidad:', ecuacion: ['ρ · 10 = 1000 · 12', SEP, 'ρ = ', neg('1200 kg/m³')] }],
      respuesta: ['ρ = ', neg('1200 kg/m³')] },
    { nivel: 2, titulo: 'Un manómetro de mercurio',
      figura: manometro(20),
      enunciado: ['En Lima, el mercurio de un manómetro queda 20 cm más alto en la rama abierta que en la del gas. ¿Cuál es la presión absoluta del gas?'],
      datos: [D.hidro, D.lima, D.hg, D.g],
      solucion: [
        { texto: 'El mercurio suma:', ecuacion: ['13 600 · 10 · 0,2 = 27 200 Pa', SEP, '27 200 Pa = 27,2 kPa'] },
        { texto: 'Con el aire de Lima:', ecuacion: [PP, ' = 100 + 27,2 = ', cP('127,2 kPa')] },
      ],
      respuesta: [PP, ' = ', cP('127,2 kPa')] },
    { nivel: 2, titulo: 'Cuánto sube el agua',
      figura: manguera(15, { textoAgua: '12 cm' }),
      enunciado: ['En una manguera en U de ramas iguales, con agua al mismo nivel, se echan 15 cm de aceite en una rama. ¿Cuánto sube el agua de la otra rama desde donde estaba?'],
      datos: [['Al mismo nivel en el agua: ', sub('ρ', '1'), ' · ', sub(HH, '1'), ' = ', sub('ρ', '2'), ' · ', sub(HH, '2')], D.agua, D.aceite],
      solucion: [
        { texto: 'El aceite equilibra 0,8 · 15 = 12 cm de agua: es la diferencia entre la superficie del agua y la base del aceite.' },
        { texto: 'Con ramas iguales, el agua que baja de un lado sube del otro: la diferencia se reparte en dos.', ecuacion: [frac('12 cm', '2'), ' = ', cH('6 cm')] },
      ],
      respuesta: ['Sube ', cH('6 cm')] },
    { nivel: 2, titulo: 'El barómetro en Juliaca',
      figura: barometro(0.47, 'h = ?', 'Juliaca'),
      enunciado: ['En Juliaca la presión del aire es de unos 0,62 atm. ¿Qué altura tiene ahí la columna de un barómetro de mercurio?'],
      datos: [D.atmHg],
      solucion: [
        { texto: 'La columna es proporcional a la presión del aire.', ecuacion: [HH, ' = 0,62 · 76 ≈ ', cH('47 cm')] },
      ],
      respuesta: [HH, ' ≈ ', cH('47 cm')] },
    { nivel: 2, titulo: 'Agua sobre mercurio',
      enunciado: ['Un tubo en U tiene mercurio. En una rama se echan 27,2 cm de agua. ¿Cuánto más alto queda el mercurio de la otra rama que la base del agua?'],
      datos: [['Al mismo nivel en el mercurio: ', sub('ρ', '1'), ' · ', sub(HH, '1'), ' = ', sub('ρ', '2'), ' · ', sub(HH, '2')], D.agua, D.hg],
      solucion: [
        { texto: 'Al nivel de la base del agua, las dos columnas aprietan igual:', ecuacion: ['1000 · 27,2 = 13 600 · ', HH] },
        { texto: 'Se despeja:', ecuacion: [HH, ' = ', frac('27 200', '13 600'), ' = ', cH('2 cm')] },
      ],
      respuesta: [HH, ' = ', cH('2 cm')] },
    { nivel: 2, titulo: 'Un gas que aprieta menos',
      enunciado: ['En Lima, el agua de un manómetro sube 40 cm más del lado del gas que del lado abierto. ¿Cuál es la presión absoluta del gas?'],
      datos: [D.hidro, D.lima, D.agua, D.g],
      solucion: [
        { texto: 'El agua está más alta del lado del gas: el gas aprieta menos que el aire. La columna de 40 cm de agua vale 4000 Pa, o 4 kPa.' },
        { texto: 'Se resta:', ecuacion: [PP, ' = 100 − 4 = ', cP('96 kPa')] },
      ],
      respuesta: [PP, ' = ', cP('96 kPa')] },
    // Nivel 3: correctas en E, A, B, C y D (por su valor: las figuras tienen puntos A y B).
    { nivel: 3, titulo: 'El manómetro de una tubería',
      figura: manometro(15),
      enunciado: ['Un manómetro de mercurio está unido a una tubería de gas. El mercurio queda 15 cm más alto en la rama abierta. ¿Qué presión manométrica tiene el gas?'],
      alternativas: ['120,4 kPa', '1,5 kPa', '2,04 kPa', '13,6 kPa', '20,4 kPa'],
      datos: [D.man, D.hg, D.g],
      solucion: [
        { texto: 'La manométrica es solo lo que sostiene la columna:', ecuacion: [PMAN, ' = 13 600 · 10 · 0,15 = 20 400 Pa', SEP, '20 400 Pa = ', cP('20,4 kPa')] },
        { texto: '120,4 kPa es la absoluta en Lima; 1,5 kPa usa agua; 2,04 kPa corre la coma; 13,6 kPa toma 10 cm.' },
      ],
      respuesta: [PMAN, ' = ', cP('20,4 kPa')] },
    { nivel: 3, titulo: 'Cuánto sobresale el aceite',
      figura: manguera(25, { textoAgua: '?' }),
      enunciado: ['En una manguera en U con agua se echan 25 cm de aceite en una rama. ¿Cuánto más alta queda la superficie del aceite que la del agua de la otra rama?'],
      alternativas: ['5 cm', '20 cm', '25 cm', '0 cm', '10 cm'],
      datos: [['Al mismo nivel en el agua: ', sub('ρ', '1'), ' · ', sub(HH, '1'), ' = ', sub('ρ', '2'), ' · ', sub(HH, '2')], D.agua, D.aceite],
      solucion: [
        { texto: 'Desde la base del aceite, el agua de enfrente sube 0,8 · 25 = 20 cm. El aceite llega a 25 cm:', ecuacion: ['25 − 20 = ', cH('5 cm')] },
        { texto: '20 cm es la columna de agua; 25 cm, la de aceite; 0 cm cree que los dos quedan al mismo nivel; 10 cm reparte la diferencia sin motivo.' },
      ],
      respuesta: [cH('5 cm'), ' más alta'] },
    { nivel: 3, titulo: 'Un barómetro de agua',
      enunciado: ['Si un barómetro usara agua en vez de mercurio, ¿qué altura tendría su columna en Lima?'],
      alternativas: ['0,74 m', '10 m', '1 m', '100 m', '0,1 m'],
      datos: [[P0, ' = ρ · g · ', HH, ' en el barómetro'], D.lima, D.agua, D.g],
      solucion: [
        { texto: 'El aire sostiene la columna de agua:', ecuacion: [HH, ' = ', frac('100 000', '1000 · 10'), ' = ', cH('10 m')] },
        { texto: '0,74 m es la de mercurio; 1 m, 100 m y 0,1 m corren la coma.' },
      ],
      respuesta: [HH, ' = ', cH('10 m')] },
    { nivel: 3, titulo: 'Densidad desde un tubo en U',
      figura: FIG({ escena: 'manguera', alto: 0.5, izq: { agua: 0.16, aceite: 0.32 }, der: { agua: 0.28 }, nivel: 0.16, nombres: { aceite: 'líquido' }, cotas: [{ rama: 'izq', y1: 0.16, y2: 0.32, texto: '16 cm' }, { rama: 'der', y1: 0.16, y2: 0.28, texto: '12 cm' }] }),
      enunciado: ['En un tubo en U con agua, 16 cm de un líquido equilibran 12 cm de agua medidos desde su base. ¿Cuál es la densidad del líquido?'],
      alternativas: ['1333 kg/m³', '1000 kg/m³', '750 kg/m³', 'unos 429 kg/m³', '250 kg/m³'],
      datos: [['Al mismo nivel en el agua: ', sub('ρ', '1'), ' · ', sub(HH, '1'), ' = ', sub('ρ', '2'), ' · ', sub(HH, '2')], D.agua],
      solucion: [
        { texto: 'Se igualan las dos columnas:', ecuacion: ['ρ · 16 = 1000 · 12', SEP, 'ρ = ', neg('750 kg/m³')] },
        { texto: '1333 kg/m³ invierte la razón; 1000 kg/m³ cree que es agua; unos 429 kg/m³ divide entre las dos columnas sumadas, 28 cm; 250 kg/m³ usa la diferencia de alturas.' },
      ],
      respuesta: ['ρ = ', neg('750 kg/m³')] },
    { nivel: 3, titulo: 'Abajo y arriba de una torre',
      enunciado: ['Al subir 100 m por una torre, el aire de encima disminuye. Con el aire de 1,2 kg/m³, ¿cuánto baja la columna de un barómetro de mercurio?'],
      alternativas: ['1200 mm', '120 mm', '0,88 mm', '8,8 mm', '88 mm'],
      datos: [[PMAN, ' = ρ · g · ', HH, ' también vale para el aire'], 'Aire: ρ = 1,2 kg/m³', D.hg, D.g],
      solucion: [
        { texto: 'El aire que quedó abajo apretaba 1,2 · 10 · 100 = 1200 Pa.' },
        { texto: 'Esa presión la sostenía una columna de mercurio de:', ecuacion: [HH, ' = ', frac('1200', '13 600 · 10'), ' ≈ 0,0088 m ≈ ', cH('8,8 mm')] },
        { texto: '1200 mm, 120 mm y 88 mm corren la coma; 0,88 mm divide otra vez entre 10.' },
      ],
      respuesta: [HH, ' ≈ ', cH('8,8 mm')] },
  ];

  // Así se resuelve y Ahora tú: dos líquidos en un tubo en U, el barómetro en una ciudad (San Marcos 2023-I) y el
  // manómetro de mercurio (San Marcos 2022).
  const D_U = ['Al mismo nivel en el agua: ', sub('ρ', '1'), ' · ', sub(HH, '1'), ' = ', sub('ρ', '2'), ' · ', sub(HH, '2')];
  const D_BARO = [P0, ' = ρ · g · ', HH, ' en el barómetro'];
  function casoU(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      if (resuelto) { const rho = r.de([800, 900]), a = r.de([10, 20, 30]); return { tipo, rho, a, h: rho * a / 1000 }; }
      const a = r.de([10, 16, 20, 25]), b = r.de([8, 12, 15, 18]), rho = 1000 * b / a;
      return a !== b && exacto(rho, 0) && distintos(v => f(v), rho, 1000 * a / b, 1000 * (a - b) / a > 0 ? 1000 * (a - b) / a : 1000 * (b - a) / a) && { tipo, a, b, rho };
    });
    if (tipo === 1) { const P = r.de(resuelto ? [68, 81.6] : [54.4, 61.2, 74.8, 95.2]); return { tipo, P, h: P * 1000 / 136000 }; }
    return elegir(() => {
      const d = r.de(resuelto ? [10, 25] : [5, 15, 20, 30, 40]), pm = 13600 * G * d / 100 / 1000;
      return { tipo, d, pm, P: 100 + pm };
    });
  }

  const comunicantes = {
    id: 'vasos-comunicantes',
    titulo: 'Vasos comunicantes y manómetro',
    pregunta: '¿Cómo sabe un albañil que dos marcas están a la misma altura?',
    temas: ['Manómetro, barómetro y vasos comunicantes'],
    pieza: 'fis-fluidos',
    aprendizaje: 'En un mismo líquido quieto, puntos al mismo nivel tienen igual presión: con eso nivela el albañil y miden el manómetro y el barómetro.',
    actividad: 'Echar aceite en una rama de la manguera de nivel y medir cuánto sube el agua.',
    lee: {
      tarjetas: [
        { titulo: 'La manguera del albañil', texto: ['Para marcar dos puntos a la misma altura en paredes distintas, el albañil usa una manguera transparente llena de agua. Pone una punta junto a cada pared y marca dónde queda el agua. Recipientes unidos por abajo, como las dos puntas de esa manguera, se llaman vasos comunicantes.'],
          dibujo: FIG({ escena: 'manguera', alto: 0.5, izq: { agua: 0.3 }, der: { agua: 0.3 }, nivel: 0.3, textos: [{ x: 160, y: 30, t: 'manguera transparente con agua', ancla: 'middle' }] }) },
        { titulo: 'Dos líquidos', texto: ['Si en una rama echas aceite, que no se mezcla con el agua y es menos denso, el agua se acomoda debajo y empuja hacia la otra rama. Ahora el aceite y el agua ya no terminan a la misma altura.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Echa más o menos aceite. A es la base del aceite, donde toca el agua, y B está a la misma altura en la otra rama. Mira cuánto queda el agua de enfrente sobre ese nivel.'] },
      ],
    },
    ejemplos: EJEMPLOS_COMUNICANTES,
    juega: {
      pieza: 'fis-fluidos',
      consigna: 'Una manguera de nivel doblada en U tiene agua. En la rama izquierda echas aceite, que no se mezcla con ella.',
      mision: {
        texto: 'Logra que el agua de enfrente quede 12 cm sobre la base del aceite.',
        logrado: val => val.a === 15,
        bien: 'Listo: 15 cm de aceite aprietan como 12 cm de agua. A y B, igual presión.',
        pista: 'El aceite es menos denso: necesita más altura que el agua para apretar lo mismo.',
      },
      voz: '¿Por qué el aceite termina más alto que el agua?',
      leyenda: [
        { s: 'A', t: 'base del aceite, donde toca el agua' },
        { s: 'B', t: 'punto del agua al nivel de A' },
        { s: HH, t: 'altura de cada columna sobre ese nivel' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Aceite', min: 5, max: 20, paso: 5, inicio: 5, unidad: 'cm', decimales: 0 },
      ],
      dibujo: val => manguera(val.a, { textoAceite: `h = ${f(val.a)} cm`, textoAgua: `h = ${f(0.8 * val.a)} cm` }),
      lectura: val => [`${f(val.a)} cm de aceite equilibran ${f(0.8 * val.a)} cm de agua`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una manguera de nivel tiene una punta normal y la otra unida a un tubo mucho más ancho. Se llena de agua y se deja quieta. ¿Dónde queda más alta la superficie del agua?',
      datos: ['Solo hay agua, quieta', 'Las dos puntas están abiertas al aire'],
      opciones: [
        { id: 'c', texto: 'A la misma altura en las dos', correcta: true },
        { id: 'angosta', texto: 'En la angosta: la ancha pesa más', error: 'F1',
          siFuera: 'Es cierto que en la rama ancha hay más agua, que pesa más. Pero ese peso se reparte en más área: al mismo nivel, la presión es la misma en las dos ramas.' },
        { id: 'ancha', texto: 'En la ancha: tiene más agua', error: 'FL-ANCHA-SUBE',
          siFuera: 'Es cierto que la rama ancha guarda más agua. Pero más agua no la hace subir: el nivel lo fija la presión, que es la misma a la misma altura.' },
        { id: 'donde', texto: 'Donde se echó el agua al último', error: 'FL-DONDE',
          siFuera: 'Es cierto que el agua se mueve un rato al echarla. Pero quieta se acomoda hasta que la presión es igual al mismo nivel, y eso pasa con las superficies parejas.' },
      ],
      dibujo: FIG({ escena: 'manguera', alto: 0.5, anchos: [16, 64], izq: { agua: 0 }, der: { agua: 0 }, textos: [{ x: 92, y: 36, t: '?', peso: 700 }, { x: 236, y: 36, t: '?', peso: 700, ancla: 'middle' }] }),
      revelar: FIG({ escena: 'manguera', alto: 0.5, anchos: [16, 64], izq: { agua: 0.3 }, der: { agua: 0.3 }, nivel: 0.3 }),
      coincide: 'Coincide: con un solo líquido quieto, las dos superficies quedan a la misma altura, sea cual sea el ancho.',
    },
    mira: {
      haz: ['Mide el aceite sobre A', 'Mide el agua sobre B', 'Compara con el nivel de antes', 'Cambia el aire por mercurio'],
      pieza: 'fis-fluidos',
      datos: { pasos: [
        { escena: 'manguera', alto: 0.5, izq: { agua: 0.21, aceite: 0.31 }, der: { agua: 0.29 }, nivel: 0.21, puntos: [{ rama: 'izq', y: 0.21, rotulo: 'A' }, { rama: 'der', y: 0.21, rotulo: 'B' }] },
        { escena: 'manguera', alto: 0.5, izq: { agua: 0.21, aceite: 0.31 }, der: { agua: 0.29 }, nivel: 0.21, puntos: [{ rama: 'izq', y: 0.21, rotulo: 'A' }, { rama: 'der', y: 0.21, rotulo: 'B' }], cotas: [{ rama: 'izq', y1: 0.21, y2: 0.31, texto: '10 cm' }] },
        { escena: 'manguera', alto: 0.5, izq: { agua: 0.21, aceite: 0.31 }, der: { agua: 0.29 }, nivel: 0.21, puntos: [{ rama: 'izq', y: 0.21, rotulo: 'A' }, { rama: 'der', y: 0.21, rotulo: 'B' }], cotas: [{ rama: 'izq', y1: 0.21, y2: 0.31, texto: '10 cm' }, { rama: 'der', y1: 0.21, y2: 0.29, texto: '8 cm' }] },
        { escena: 'manguera', alto: 0.5, izq: { agua: 0.21, aceite: 0.31 }, der: { agua: 0.29 }, nivel: 0.25, cotas: [{ rama: 'izq', y1: 0.21, y2: 0.25, texto: '4 cm' }, { rama: 'der', y1: 0.25, y2: 0.29, texto: '4 cm' }], textos: [{ x: 128, y: 30, t: 'antes', tam: 14 }] },
        { escena: 'barometro', alto: 1, columna: 0.76, texto: '76 cm', rotulo: 'Lima' },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'A y B están a la misma altura, en el agua, y el agua los une por abajo. Por eso tienen la misma presión.', ecuacion: [sub(PP, 'A'), ' = ', sub(PP, 'B')] },
        { estado: { paso: 1 }, texto: 'Sobre A aprietan 10 cm de aceite, además del aire.', ecuacion: [sub(PP, 'A'), ' = ', P0, ' + 800 · 10 · 0,1'] },
        { estado: { paso: 2 }, texto: 'Sobre B aprieta agua hasta su superficie. Para igualar a A, el agua necesita menos altura, porque es más densa: 8 cm.', ecuacion: ['800 · 10 = 1000 · ', HH, SEP, HH, ' = 8 cm'] },
        { estado: { paso: 3 }, texto: 'Con ramas iguales, el agua de la derecha subió 4 cm y la base del aceite bajó 4 cm desde donde estaba el agua. Los 8 cm son la diferencia entre las dos.' },
        { estado: { paso: 4 }, texto: 'El barómetro usa la misma idea: el aire aprieta la cubeta y sostiene una columna de mercurio. En Lima mide unos 76 cm; en Juliaca, unos 47 cm.', ecuacion: [P0, ' = ', sub('ρ', 'Hg'), ' · g · ', HH] },
      ],
    },
    regla: {
      texto: 'En un mismo líquido quieto y unido, los puntos al mismo nivel tienen la misma presión. Con un solo líquido, las superficies quedan a la misma altura, sin importar el ancho. Con dos líquidos, se igualan las presiones al nivel de la base del menos denso, que necesita una columna más alta. Así miden el manómetro y el barómetro.',
      ecuacion: [sub('ρ', '1'), ' · ', sub(HH, '1'), ' = ', sub('ρ', '2'), ' · ', sub(HH, '2'), SEP, P0, ' = ', sub('ρ', 'Hg'), ' · g · ', HH],
      condicion: 'los dos puntos están en el mismo líquido, unidos por él sin otro líquido en medio, y las ramas abiertas al mismo aire. Cada h se mide desde ese nivel común.',
      voz: 'Mismo líquido, mismo nivel: misma presión.',
      dibujo: manguera(10, { textoAceite: 'h_{1} = 10 cm', textoAgua: 'h_{2} = 8 cm', extra: { nombres: { aceite: '1: aceite', abajo: '2: agua' } } }),
    },
    mundo: {
      hecho: 'La presión de la sangre se mide en mercurio',
      parrafos: [
        'En 1896, el médico italiano Scipione Riva-Rocci midió la presión de la sangre con un brazalete inflable unido a un tubo con mercurio. Al inflar el brazalete, el aire de adentro apretaba el brazo y subía una columna de mercurio en el tubo.',
        ['Por eso la presión arterial todavía se dice en milímetros de mercurio, aunque hoy casi todos los aparatos son digitales. La columna equilibra la presión que se mide:',
          { linea: [PMAN, ' = ', sub('ρ', 'Hg'), ' · g · ', HH] },
          'Una presión de 120 mmHg es la que sostiene 120 mm de mercurio, por encima de la del aire.'],
      ],
      pregunta: {
        texto: 'Si el tensiómetro usara agua, unas 13,6 veces menos densa que el mercurio, ¿hasta qué altura subiría el agua con 120 mmHg?',
        opciones: [
          { id: 'c', texto: 'Hasta unos 1,6 m', correcta: true },
          { id: 'igual', texto: 'Hasta 120 mm, lo mismo', error: 'FL-MISMA-ALTURA',
            siFuera: 'Es cierto que la presión sería la misma. Pero cada centímetro de agua aprieta mucho menos que uno de mercurio, y hace falta más altura para igualarla.' },
          { id: 'menos', texto: 'Hasta unos 9 mm', error: 'FL-DENS-INV',
            siFuera: 'Es cierto que la densidad cambia la altura. Pero al revés: el líquido menos denso necesita la columna más alta, no la más baja.' },
          { id: 'cuadrado', texto: 'Hasta unos 22 m', error: 'FL-CUADRADO',
            siFuera: 'Es cierto que la columna crece. Pero crece tantas veces como baja la densidad, 13,6 veces, sin elevar al cuadrado.' },
        ],
        porque: 'Al mismo nivel la presión es la misma: ρ · h no cambia. Con 13,6 veces menos densidad, la columna es 13,6 veces más alta: unos 1632 mm, 1,6 m.',
      },
      fuente: 'PubMed Central PMC11520479, «From Concept to Cure: The Life and Legacy of Scipione Riva-Rocci» (2024).',
    },
    resuelve: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm + 900), q = casoU(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`En una rama de una manguera en U con agua se echan ${f(q.a)} cm de un aceite de ${f(q.rho)} kg/m³. ¿Cuántos centímetros de agua, desde la base del aceite, lo equilibran en la otra rama?`],
            datos: [D_U, D.agua],
            dibujo: FIG({ escena: 'manguera', alto: 0.6, izq: { agua: 0.25 - q.h / 200, aceite: 0.25 - q.h / 200 + q.a / 100 }, der: { agua: 0.25 + q.h / 200 }, nivel: 0.25 - q.h / 200,
              puntos: [{ rama: 'izq', y: 0.25 - q.h / 200, rotulo: 'A' }, { rama: 'der', y: 0.25 - q.h / 200, rotulo: 'B' }],
              cotas: [{ rama: 'izq', y1: 0.25 - q.h / 200, y2: 0.25 - q.h / 200 + q.a / 100, texto: `${f(q.a)} cm` }, { rama: 'der', y1: 0.25 - q.h / 200, y2: 0.25 + q.h / 200, texto: '?' }] }),
            pasos: [
              { tipo: 'pide', texto: ['Piden la altura ', HH, ' del agua sobre el nivel de la base del aceite.'] },
              { tipo: 'datos', texto: `${f(q.a)} cm de aceite de ${f(q.rho)} kg/m³; el agua tiene 1000 kg/m³.` },
              { tipo: 'regla', texto: 'A y B están en el agua y al mismo nivel: tienen igual presión. Las dos columnas sobre ese nivel aprietan igual.', ecuacion: D_U.slice(1) },
              { tipo: 'cuentas', texto: 'g se cancela a los dos lados:', ecuacion: [`${f(q.rho)} · ${f(q.a)} = 1000 · `, HH, SEP, HH, ' = ', cH(`${f(q.h)} cm`)] },
              { tipo: 'sentido', texto: 'Menos que el aceite: el agua es más densa y le basta menos altura para apretar lo mismo.' },
            ],
            respuesta: [HH, ' = ', cH(`${f(q.h)} cm`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`En una ciudad, el aire aprieta con ${f(q.P)} kPa. ¿Qué altura alcanza la columna de un barómetro de mercurio?`],
            datos: [D_BARO, D.hg, D.g],
            dibujo: barometro(q.h, 'h = ?'),
            pasos: [
              { tipo: 'pide', texto: ['Piden la altura ', HH, ' de la columna de mercurio.'] },
              { tipo: 'datos', texto: `La presión del aire, ${f(q.P)} kPa, y la densidad del mercurio.` },
              { tipo: 'regla', texto: 'La cubeta está abierta al aire, y arriba de la columna hay vacío: el aire sostiene la columna.', ecuacion: D_BARO.slice(0, 4) },
              { tipo: 'cuentas', texto: 'Con la presión en pascales:', ecuacion: [HH, ' = ', frac(`${f(q.P * 1000)}`, '13 600 · 10'), ' = ', cH(`${f(q.h)} m`)] },
              { tipo: 'sentido', texto: 'Menos de los 76 cm de Lima: en la altura hay menos aire encima.' },
            ],
            respuesta: [HH, ' = ', cH(`${f(q.h)} m`)],
          };
        }
        return {
          enunciado: [`En Lima, el mercurio de un manómetro unido a un balón de gas queda ${f(q.d)} cm más alto en la rama abierta. ¿Cuál es la presión absoluta del gas?`],
          datos: [D.hidro, D.lima, D.hg, D.g],
          dibujo: manometro(q.d),
          pasos: [
            { tipo: 'pide', texto: ['Piden la presión absoluta ', PP, ' del gas.'] },
            { tipo: 'datos', texto: `El desnivel del mercurio, ${f(q.d)} cm, y el aire de Lima, 100 kPa.` },
            { tipo: 'regla', texto: 'Al nivel del mercurio del lado del gas, la presión es la del gas; en la rama abierta, al mismo nivel, es la del aire más la columna.', ecuacion: [PP, ' = ', P0, ' + ρ · g · ', HH] },
            { tipo: 'cuentas', texto: `La columna suma 13 600 · 10 · ${f(q.d / 100)} = ${f(q.pm * 1000)} Pa:`, ecuacion: [PP, ` = 100 + ${f(q.pm)} = `, cP(`${f(q.P)} kPa`)] },
            { tipo: 'sentido', texto: 'Más que el aire: el gas empujó el mercurio hacia la rama abierta.' },
          ],
          respuesta: [PP, ' = ', cP(`${f(q.P)} kPa`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm), q = casoU((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`En un tubo en U con agua, ${f(q.a)} cm de un líquido que no se mezcla equilibran ${f(q.b)} cm de agua, medidos desde su base. ¿Cuál es la densidad del líquido?`],
            datos: [D_U, D.agua],
            opciones: opciones(q.rho, [
              { id: 'inv', valor: 1000 * q.a / q.b, error: 'FL-DENS-INV', siFuera: t => `Igualar las dos columnas está bien, pero la columna más alta es la del líquido menos denso. Al revés sale ${t}.` },
              { id: 'agua', valor: 1000, error: 'FL-MISMO-NIVEL', siFuera: t => `Comparar con el agua está bien, pero si fuera agua las dos columnas medirían lo mismo. ${t} es la del agua.` },
              { id: 'resta', valor: 1000 * Math.abs(q.a - q.b) / q.a, error: 'FL-RESTA', siFuera: t => `Usar las dos alturas está bien, pero se igualan los productos ρ · h, no la diferencia de alturas. Con la diferencia sale ${t}.` },
            ], v => `${f(v)} kg/m³`),
            solucion: { texto: 'Al nivel de la base del líquido, las dos columnas aprietan igual:', ecuacion: [`ρ · ${f(q.a)} = 1000 · ${f(q.b)}`, SEP, 'ρ = ', neg(`${f(q.rho)} kg/m³`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`En un pueblo de la sierra, el aire aprieta con ${f(q.P)} kPa. ¿Qué altura alcanza la columna de un barómetro de mercurio?`],
            datos: [D_BARO, D.hg, D.g],
            opciones: opciones(q.h, [
              { id: 'sin-g', valor: q.h * 10, error: 'FL-SIN-G', siFuera: t => `Dividir entre la densidad del mercurio está bien, pero también entre g. Sin g sale ${t}.` },
              { id: 'agua', valor: q.P / 10, error: 'FL-OTRO-LIQUIDO', siFuera: t => `La fórmula está bien, pero el barómetro es de mercurio, no de agua. Con agua sale ${t}.` },
              { id: 'lima', valor: 0.76, error: 'FL-BARO-IGUAL', siFuera: t => `${t} es la columna en Lima. Aquí hay menos aire encima, y el aire sostiene menos mercurio.` },
            ], v => `${f(v)} m`),
            solucion: { texto: 'El aire sostiene la columna:', ecuacion: [HH, ` = ${f(q.P * 1000)} / (13 600 · 10) = `, cH(`${f(q.h)} m`)] },
          };
        }
        return {
          pregunta: [`En Lima, el mercurio de un manómetro unido a un tanque de gas queda ${f(q.d)} cm más alto en la rama abierta. ¿Cuál es la presión absoluta del gas?`],
          datos: [D.hidro, D.lima, D.hg, D.g],
          opciones: opciones(q.P, [
            { id: 'man', valor: q.pm, error: 'FL-SIN-P0', siFuera: t => `La columna de mercurio está bien calculada, pero eso es la manométrica. La absoluta suma el aire: sin él queda ${t}.` },
            { id: 'agua', valor: 100 + 1000 * G * q.d / 100 / 1000, error: 'FL-OTRO-LIQUIDO', siFuera: t => `Sumar el aire está bien, pero la columna es de mercurio, no de agua. Con agua sale ${t}.` },
            { id: 'resta', valor: 100 - q.pm, error: 'FL-RESTA', siFuera: t => `Usar la columna está bien, pero aquí se suma: el mercurio subió del lado abierto, así que el gas aprieta más que el aire. Restando sale ${t}.` },
          ], v => `${f(v, 1)} kPa`),
          solucion: { texto: `La columna suma ${f(q.pm, 1)} kPa:`, ecuacion: [PP, ` = 100 + ${f(q.pm, 1)} = `, cP(`${f(q.P, 1)} kPa`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 4: principio de Pascal. El elevador hidráulico de un taller con un auto de 8000 N. Las flechas no comparten
  // escala (F₂ es de 10 a 40 veces F₁): la figura dice sus valores con rótulo. Se reserva: cuánto baja el émbolo chico
  // para que el auto suba 1 cm (Predice; PA-*, hipótesis de diseño).
  // =====================================================================================================================
  const prensaFig = (k, o = {}) => FIG(Object.assign({ escena: 'prensa', k, auto: o.auto !== false,
    F1: o.F1 ? { largo: o.F1.largo || 28, texto: o.F1.texto } : undefined, F2: o.F2 ? { largo: o.F2.largo || 46, texto: o.F2.texto } : undefined }, o.extra || {}));
  const largoF1 = F => 12 + F / 25, largoF2 = F => Math.min(64, 22 + F / 400);

  // Ejemplos de la idea 4. Cuentas rehechas aparte, con fórmulas propias, en fluidos.test.js: 50 · 20; 5000/25; 30/10; 60/0,002; 100 · 2000/100;
  // 40 · 25; 6280/(3,14 · 0,01); 5 · 2/0,1 = 100 → 20 bombeos; 150 · 40/10; 200 · 15/3000; 10 000/25; 6 · 30/4;
  // 120 · 400/8; 250 · 100/10; 12 000/0,06.
  const EJEMPLOS_PASCAL = [
    { nivel: 1, titulo: 'La fuerza del émbolo grande',
      figura: prensaFig(20, { auto: false, F1: { texto: '50 N' }, F2: { texto: 'F_{2} = ?' }, extra: { texto1: 'A_{1} = 10 cm²', texto2: 'A_{2} = 200 cm²' } }),
      enunciado: ['Una prensa tiene un émbolo chico de 10 cm² y uno grande de 200 cm². Si empujas el chico con 50 N, ¿con qué fuerza sube el grande?'],
      datos: [D.prensa],
      solucion: [{ texto: 'La presión es la misma en los dos émbolos; el grande tiene 20 veces el área:', ecuacion: [F2, ' = 50 · ', frac('200', '10'), ' = ', cF('1000 N')] }],
      respuesta: [F2, ' = ', cF('1000 N')] },
    { nivel: 1, titulo: 'La fuerza para levantar',
      figura: prensaFig(25, { F1: { texto: 'F_{1} = ?' }, F2: { texto: '5000 N' }, extra: { texto2: 'A_{2} = 25 · A_{1}' } }),
      enunciado: ['El émbolo grande de un elevador tiene 25 veces el área del chico. ¿Qué fuerza hay que hacer en el chico para sostener 5000 N en el grande?'],
      datos: [D.prensa],
      solucion: [{ texto: 'El chico necesita 25 veces menos fuerza:', ecuacion: [F1, ' = ', frac('5000', '25'), ' = ', cF('200 N')] }],
      respuesta: [F1, ' = ', cF('200 N')] },
    { nivel: 1, titulo: 'El recorrido del grande',
      enunciado: ['En una prensa con A₂ = 10 · A₁, el émbolo chico baja 30 cm. ¿Cuánto sube el grande?'],
      datos: [D.volPrensa],
      solucion: [{ texto: 'El aceite que baja en el chico sube en el grande, repartido en 10 veces el área:', ecuacion: [D2, ' = ', frac('30 cm', '10'), ' = ', cD('3 cm')] }],
      respuesta: [D2, ' = ', cD('3 cm')] },
    { nivel: 1, titulo: 'La presión del aceite',
      enunciado: ['La mano empuja el émbolo chico de una gata, de 0,002 m², con 60 N. ¿Qué presión gana el aceite?'],
      datos: [D.presion, D.pa],
      solucion: [{ texto: 'Fuerza entre área:', ecuacion: [PP, ' = ', frac('60 N', '0,002 m²'), ' = ', cP('30 000 Pa')] }],
      respuesta: [PP, ' = ', cP('30 000 Pa')] },
    { nivel: 1, titulo: 'El área que hace falta',
      enunciado: ['Con 100 N sobre un émbolo de 5 cm², ¿qué área debe tener el émbolo grande para sostener 2000 N?'],
      datos: [D.prensa],
      solucion: [{ texto: 'La fuerza crece tantas veces como el área: 2000 N es 20 veces 100 N.', ecuacion: [A2, ' = 5 · 20 = ', neg('100 cm²')] }],
      respuesta: [A2, ' = ', neg('100 cm²')] },
    { nivel: 2, titulo: 'Con diámetros',
      figura: prensaFig(25, { auto: false, F1: { texto: '40 N' }, F2: { texto: 'F_{2} = ?' }, extra: { texto1: '2 cm', texto2: '10 cm' } }),
      enunciado: ['Los émbolos de una prensa tienen 2 cm y 10 cm de diámetro. Si el chico se empuja con 40 N, ¿qué fuerza hace el grande?'],
      datos: [D.prensa, D.circulo, D.radio],
      solucion: [
        { texto: 'El área va con el radio al cuadrado: con 5 veces el diámetro, el área es 5² = 25 veces mayor.' },
        { texto: 'La fuerza crece igual:', ecuacion: [F2, ' = 40 · 25 = ', cF('1000 N')] },
      ],
      respuesta: [F2, ' = ', cF('1000 N')] },
    { nivel: 2, titulo: 'Un émbolo redondo',
      enunciado: ['El émbolo grande de un elevador es un círculo de 0,1 m de radio y sostiene 6280 N. ¿Qué presión tiene el aceite?'],
      datos: [D.presion, D.circulo, D.radio, D.pi],
      solucion: [
        { texto: 'El área del émbolo:', ecuacion: ['A = 3,14 · 0,1² = 0,0314 m²'] },
        { texto: 'Fuerza entre área:', ecuacion: [PP, ' = ', frac('6280 N', '0,0314 m²'), ' = ', cP('200 000 Pa')] },
      ],
      respuesta: [PP, ' = ', cP('200 000 Pa')] },
    { nivel: 2, titulo: 'Bombear la gata',
      figura: prensaFig(50, { auto: false, extra: { d1: '5 cm', d2: '?', baja1: 24, sube2: 6 } }),
      enunciado: ['En una gata hidráulica, A₂ = 50 · A₁. Cada bombeo baja el émbolo chico 5 cm. ¿Cuántos bombeos hacen falta para subir el grande 2 cm?'],
      datos: [D.volPrensa],
      solucion: [
        { texto: 'Cada bombeo sube el grande 50 veces menos:', ecuacion: [frac('5 cm', '50'), ' = 0,1 cm'] },
        { texto: 'Para 2 cm:', ecuacion: [frac('2 cm', '0,1 cm'), ' = ', neg('20 bombeos')] },
      ],
      respuesta: [neg('20 bombeos')] },
    { nivel: 2, titulo: 'La masa que se levanta',
      enunciado: ['En un elevador con A₂ = 40 · A₁, un mecánico empuja el chico con 150 N. ¿Qué masa puede sostener el grande?'],
      datos: [D.prensa, D.peso, D.g],
      solucion: [
        { texto: 'La fuerza del grande:', ecuacion: [F2, ' = 150 · 40 = 6000 N'] },
        { texto: 'Ese peso es m · g:', ecuacion: ['m = ', frac('6000', '10'), ' = ', neg('600 kg')] },
      ],
      respuesta: ['m = ', neg('600 kg')] },
    { nivel: 2, titulo: 'Lo que hace la mano',
      enunciado: ['En una prensa, la mano empuja con 200 N y baja el émbolo chico 15 cm. El grande sostiene 3000 N. ¿Cuánto sube?'],
      datos: [D.prensa, D.volPrensa],
      solucion: [
        { texto: 'La razón de áreas es la de las fuerzas: 3000 / 200 = 15.' },
        { texto: 'El grande sube 15 veces menos de lo que baja el chico:', ecuacion: [D2, ' = ', frac('15 cm', '15'), ' = ', cD('1 cm')] },
      ],
      respuesta: [D2, ' = ', cD('1 cm')] },
    // Nivel 3: correctas en D, E, A, B y C (por su valor).
    { nivel: 3, titulo: 'Un auto con diámetros',
      figura: prensaFig(25, { F1: { texto: 'F_{1} = ?' }, F2: { texto: '10 000 N' }, extra: { texto1: '4 cm', texto2: '20 cm' } }),
      enunciado: ['Los émbolos de un elevador miden 4 cm y 20 cm de diámetro. ¿Qué fuerza hay que hacer en el chico para sostener un auto de 1000 kg?'],
      alternativas: ['2000 N', '10 000 N', '16 N', '400 N', '80 N'],
      datos: [D.prensa, D.circulo, D.radio, D.peso, D.g],
      solucion: [
        { texto: 'El auto pesa 10 000 N. Con 5 veces el diámetro, el área es 25 veces mayor:', ecuacion: [F1, ' = ', frac('10 000', '25'), ' = ', cF('400 N')] },
        { texto: '2000 N divide entre 5; 10 000 N no usa la prensa; 16 N divide dos veces entre 25; 80 N divide entre 125.' },
      ],
      respuesta: [F1, ' = ', cF('400 N')] },
    { nivel: 3, titulo: 'Cuántas veces bombear',
      enunciado: ['En un elevador con A₂ = 30 · A₁, cada bombeo baja el chico 4 cm. ¿Cuántos bombeos suben el auto 6 cm?'],
      alternativas: ['1,5', '180', '0,05', '20', '45'],
      datos: [D.volPrensa],
      solucion: [
        { texto: 'Para subir 6 cm, el chico tiene que recorrer en total:', ecuacion: [D1, ' = 6 · 30 = 180 cm'] },
        { texto: 'En bombeos de 4 cm:', ecuacion: [frac('180', '4'), ' = ', neg('45 bombeos')] },
        { texto: '1,5 olvida la razón de áreas; 180 son centímetros, no bombeos; 0,05 invierte todo; 20 divide 180 entre 9.' },
      ],
      respuesta: [neg('45 bombeos')] },
    { nivel: 3, titulo: 'Áreas en distintas unidades',
      enunciado: ['El émbolo chico mide 8 cm² y el grande, 0,04 m². Si la mano empuja con 120 N, ¿qué fuerza hace el grande?'],
      alternativas: ['6000 N', '0,6 N', '600 N', '60 000 N', '120 N'],
      datos: [D.prensa, D.cm2],
      solucion: [
        { texto: 'Las dos áreas en cm²: 0,04 m² son 400 cm², 50 veces 8 cm².', ecuacion: [F2, ' = 120 · 50 = ', cF('6000 N')] },
        { texto: '0,6 N divide 0,04 entre 8 sin pasar unidades; 600 N toma 0,04 m² como 40 cm²; 60 000 N, como 4000 cm²; 120 N no usa la prensa.' },
      ],
      respuesta: [F2, ' = ', cF('6000 N')] },
    { nivel: 3, titulo: 'La mayor carga',
      enunciado: ['La mano puede empujar a lo más con 250 N un émbolo de 5 cm². El grande mide 500 cm². ¿Cuál es la mayor masa que puede sostener?'],
      alternativas: ['25 kg', '2500 kg', '250 kg', '25 000 kg', '2,5 kg'],
      datos: [D.prensa, D.peso, D.g],
      solucion: [
        { texto: 'El grande tiene 100 veces el área:', ecuacion: [F2, ' = 250 · 100 = 25 000 N'] },
        { texto: 'Ese es el peso máximo:', ecuacion: ['m = ', frac('25 000', '10'), ' = ', neg('2500 kg')] },
        { texto: '25 kg no usa la prensa; 250 kg usa 10 veces el área; 25 000 kg toma el peso como masa; 2,5 kg divide en vez de multiplicar.' },
      ],
      respuesta: ['m = ', neg('2500 kg')] },
    { nivel: 3, titulo: 'La presión dentro del elevador',
      enunciado: ['Un elevador sostiene un auto de 12 000 N sobre un émbolo de 0,06 m². El chico mide 0,0015 m². ¿Qué presión tiene el aceite?'],
      alternativas: ['8 000 000 Pa', '720 Pa', '200 000 Pa', '300 N', '12 000 Pa'],
      datos: [D.presion, D.prensa],
      solucion: [
        { texto: 'La presión es la misma en todo el aceite; se calcula con el émbolo grande:', ecuacion: [PP, ' = ', frac('12 000 N', '0,06 m²'), ' = ', cP('200 000 Pa')] },
        { texto: '8 000 000 Pa divide entre el área chica; 720 Pa multiplica; 300 N es la fuerza del chico, no una presión; 12 000 Pa toma el peso como presión.' },
      ],
      respuesta: [PP, ' = ', cP('200 000 Pa')] },
  ];

  // Así se resuelve y Ahora tú: la fuerza en el chico con áreas en cm², la fuerza del grande con diámetros
  // (el error del radio de San Marcos) y los bombeos para subir una carga.
  function casoPascal(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const a1 = r.de(resuelto ? [4, 6] : [5, 8, 10, 12]), k = r.de(resuelto ? [15, 30] : [20, 25, 40, 50]), m = r.de(resuelto ? [600, 900] : [500, 800, 1000, 1200]);
      const F1v = m * G / k;
      return exacto(F1v, 1) && distintos(v => f(v, 1), F1v, m * G / Math.sqrt(k), m * G, m / k) && { tipo, a1, a2: a1 * k, k, m, F1v };
    });
    if (tipo === 1) return elegir(() => {
      const [d1, d2] = r.de(resuelto ? [[2, 6], [3, 12]] : [[2, 8], [4, 12], [2, 10], [5, 15], [3, 15]]), F = r.de(resuelto ? [30, 50] : [20, 40, 60, 80]);
      const q = d2 / d1, F2v = F * q * q;
      return { tipo, d1, d2, F, q, F2v };
    });
    return elegir(() => {
      const k = r.de(resuelto ? [20, 60] : [25, 40, 50, 80]), b = r.de(resuelto ? [3, 6] : [4, 5, 8, 10]), sube = r.de(resuelto ? [3, 9] : [2, 4, 5, 6]);
      const nb = sube * k / b;
      return Number.isInteger(nb) && distintos(v => f(v, 2), nb, sube / b, sube * k, b * k / sube) && { tipo, k, b, sube, nb };
    });
  }

  const pascal = {
    id: 'prensa-hidraulica',
    titulo: 'Principio de Pascal',
    pregunta: '¿Cómo levanta una mano un auto en el taller?',
    temas: ['Principio de Pascal'],
    pieza: 'fis-fluidos',
    aprendizaje: 'Un líquido encerrado lleva el aumento de presión a todas partes: la prensa multiplica la fuerza y divide el recorrido.',
    actividad: 'Empujar el émbolo chico de un elevador hasta sostener un auto.',
    lee: {
      tarjetas: [
        { titulo: 'Aceite encerrado', texto: ['En el taller, un elevador sube un auto con poca fuerza. Debajo hay aceite encerrado en dos cilindros unidos, cada uno tapado con un émbolo: una tapa que se desliza sin dejar escapar el aceite. El aceite casi no se deja comprimir.'],
          dibujo: prensaFig(10, {}) },
        { titulo: 'Qué mirar al jugar', texto: ['La mano empuja el émbolo chico con una fuerza ', F1, '. El émbolo grande, de más área, empuja al auto con una fuerza ', F2, '. Cambia la fuerza de la mano y cuántas veces más área tiene el grande, y mira si alcanza para sostener el auto.'] },
      ],
    },
    ejemplos: EJEMPLOS_PASCAL,
    juega: {
      pieza: 'fis-fluidos',
      consigna: 'Un elevador de taller tiene aceite encerrado bajo dos émbolos. Sobre el grande espera un auto de 8000 N.',
      mision: {
        texto: 'Sostén el auto de 8000 N con el émbolo grande.',
        logrado: val => val.F1 * val.k === 8000,
        bien: 'Listo: la misma presión, en un área mayor, empuja con más fuerza.',
        pista: 'Prueba con más fuerza o con un émbolo grande más ancho.',
      },
      voz: '¿Por qué una mano basta para un auto?',
      leyenda: [
        { s: F1, t: 'fuerza de la mano en el émbolo chico' },
        { s: F2, t: 'fuerza del aceite en el émbolo grande' },
        { s: 'A₂ / A₁', t: 'cuántas veces más área tiene el grande' },
      ],
      controles: [
        { id: 'F1', etiqueta: 'Mano, F₁', color: 'c-h', min: 100, max: 800, paso: 100, inicio: 300, unidad: 'N', decimales: 0 },
        { id: 'k', etiqueta: 'A₂ / A₁', opciones: [{ valor: 10, texto: '10 veces' }, { valor: 20, texto: '20 veces' }, { valor: 40, texto: '40 veces' }], inicio: 10 },
      ],
      dibujo: val => prensaFig(val.k, { F1: { largo: largoF1(val.F1), texto: `F_{1} = ${f(val.F1)} N` }, F2: { largo: largoF2(val.F1 * val.k), texto: `F_{2} = ${f(val.F1 * val.k)} N` } }),
      lectura: val => [F2, ` = ${f(val.F1)} · ${f(val.k)} = ${f(val.F1 * val.k)} N; el auto pesa 8000 N`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En un elevador, el émbolo grande tiene 20 veces el área del chico. Para que el auto suba 1 cm, ¿cuánto tiene que bajar el émbolo chico?',
      datos: ['A₂ = 20 · A₁', 'El aceite no se comprime ni se escapa'],
      opciones: [
        { id: 'c', texto: '20 cm', correcta: true },
        { id: 'igual', texto: '1 cm, lo mismo', error: 'PA-IGUAL',
          siFuera: 'Es cierto que los dos émbolos mueven el mismo aceite. Pero en el grande ese aceite se reparte en 20 veces el área, y sube 20 veces menos.' },
        { id: 'inv', texto: '0,05 cm', error: 'PA-INV',
          siFuera: 'Es cierto que la razón de áreas es 20. Pero el que recorre más es el chico: baja mucho para que el grande suba poco.' },
        { id: 'cuad', texto: '400 cm', error: 'PA-CUADRADO',
          siFuera: 'Es cierto que cuenta la razón de áreas. Pero se usa una sola vez: el volumen que baja en el chico es el que sube en el grande.' },
      ],
      dibujo: prensaFig(20, { extra: { d2: '1 cm', sube2: 8 } }),
      revelar: prensaFig(20, { extra: { d2: '1 cm', sube2: 8, d1: '20 cm', baja1: 40 } }),
      coincide: 'Coincide: el aceite que baja en el chico, A₁ · 20 cm, es el que sube en el grande, 20 · A₁ · 1 cm.',
    },
    mira: {
      haz: ['Lleva la presión al otro lado', 'Empuja con el émbolo grande', 'Mide cuánto se mueve cada uno', 'Multiplica fuerza por recorrido'],
      pieza: 'fis-fluidos',
      datos: { pasos: [
        { escena: 'prensa', k: 20, auto: true, F1: { largo: largoF1(400), texto: 'F_{1} = 400 N' } },
        { escena: 'prensa', k: 20, auto: true, F1: { largo: largoF1(400), texto: 'F_{1} = 400 N' }, textos: [{ x: 137, y: 219, t: 'misma presión', ancla: 'middle', tam: 14 }] },
        { escena: 'prensa', k: 20, auto: true, F1: { largo: largoF1(400), texto: 'F_{1} = 400 N' }, F2: { largo: largoF2(8000), texto: 'F_{2} = 8000 N' } },
        { escena: 'prensa', k: 20, auto: true, d1: '20 cm', d2: '1 cm', baja1: 40, sube2: 8 },
        { escena: 'prensa', k: 20, auto: true, d1: '20 cm', d2: '1 cm', baja1: 40, sube2: 8, textos: [{ x: 160, y: 30, t: '400 N · 20 cm = 8000 N · 1 cm', ancla: 'middle' }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'La mano empuja el émbolo chico con 400 N. Ese empujón, repartido en su área, es la presión que gana el aceite.', ecuacion: [PP, ' = ', frac(F1, A1)] },
        { estado: { paso: 1 }, texto: 'El aceite encerrado lleva ese aumento de presión igual a todos sus puntos, también bajo el émbolo grande.', ecuacion: [frac(F1, A1), ' = ', frac(F2, A2)] },
        { estado: { paso: 2 }, texto: 'El grande tiene 20 veces el área: la misma presión, en 20 veces más área, empuja 20 veces más fuerte.', ecuacion: [F2, ' = 400 · 20 = 8000 N'] },
        { estado: { paso: 3 }, texto: 'El precio: el aceite que sale del chico entra bajo el grande, repartido en 20 veces el área. El chico baja 20 cm para que el auto suba 1 cm.', ecuacion: [A1, ' · ', D1, ' = ', A2, ' · ', D2] },
        { estado: { paso: 4 }, texto: 'Lo que la mano gana en fuerza lo paga en recorrido: fuerza por recorrido es lo mismo en los dos émbolos.', ecuacion: ['400 · 20 = 8000 · 1'] },
      ],
    },
    regla: {
      texto: 'Principio de Pascal: un aumento de presión en un líquido encerrado llega igual a todos sus puntos. En la prensa, la fuerza crece tantas veces como el área. A cambio, el volumen que baja en un émbolo sube en el otro: el grande recorre menos. Con diámetros, la razón de áreas es la de los diámetros al cuadrado.',
      ecuacion: [frac(F1, A1), ' = ', frac(F2, A2), SEP, A1, ' · ', D1, ' = ', A2, ' · ', D2],
      condicion: 'el líquido está encerrado, no se comprime ni se escapa, los émbolos están a la misma altura y se deslizan sin rozamiento.',
      voz: 'Misma presión: más área, más fuerza y menos recorrido.',
      dibujo: FIG({ escena: 'prensa', k: 20, auto: true, F1: { largo: largoF1(400), texto: 'F_{1} = 400 N' }, F2: { largo: largoF2(8000), texto: 'F_{2} = 8000 N' } }),
    },
    mundo: {
      hecho: 'Los frenos del auto son una prensa hidráulica',
      parrafos: [
        'Cuando el conductor pisa el freno, empuja un pistón angosto dentro de un cilindro lleno de líquido de frenos. Unos tubos llevan ese líquido hasta cada rueda, donde aprieta pistones mucho más anchos contra los discos que giran con ella.',
        ['El aumento de presión llega igual a todos los pistones, y cada uno empuja según su área:',
          { linea: [frac(F1, A1), ' = ', frac(F2, A2)] },
          'Así un pie que empuja con poca fuerza logra que las pastillas aprieten los discos con mucha más.'],
      ],
      pregunta: {
        texto: 'El pistón de una rueda tiene 6 veces el área del pistón que mueve el pedal. Si ese pistón recibe 300 N, ¿con qué fuerza empuja el de la rueda?',
        opciones: [
          { id: 'c', texto: '1800 N', correcta: true },
          { id: 'igual', texto: '300 N: la fuerza se transmite igual', error: 'PA-IGUAL',
            siFuera: 'Es cierto que algo se transmite igual. Pero es la presión, no la fuerza: en un área 6 veces mayor, la misma presión empuja 6 veces más.' },
          { id: 'inv', texto: '50 N', error: 'PA-INV',
            siFuera: 'Es cierto que la razón de áreas es 6. Pero el pistón ancho es el que empuja más, no menos: la fuerza se multiplica.' },
          { id: 'cuad', texto: '10 800 N', error: 'PA-CUADRADO',
            siFuera: 'Es cierto que la fuerza crece. Pero el 6 ya es la razón de áreas: se usa una vez, sin elevarlo al cuadrado.' },
        ],
        porque: 'La presión es la misma en los dos pistones; la fuerza crece como el área: seis veces 300 N son 1800 N.',
      },
      fuente: 'OpenStax, University Physics, vol. 1, §14.3 «Pascal’s Principle and Hydraulics» (frenos hidráulicos).',
    },
    resuelve: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm + 900), q = casoPascal(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un elevador tiene un émbolo chico de ${f(q.a1)} cm² y uno grande de ${f(q.a2)} cm². ¿Qué fuerza hay que hacer en el chico para sostener ${f(q.m)} kg?`],
            datos: [D.prensa, D.peso, D.g],
            dibujo: prensaFig(q.k, { F1: { texto: 'F_{1} = ?' }, F2: { texto: `${f(q.m * G)} N` }, extra: { texto1: `${f(q.a1)} cm²`, texto2: `${f(q.a2)} cm²` } }),
            pasos: [
              { tipo: 'pide', texto: ['Piden la fuerza ', F1, ' en el émbolo chico.'] },
              { tipo: 'datos', texto: `Las áreas, ${f(q.a1)} cm² y ${f(q.a2)} cm², y la carga, ${f(q.m)} kg, que pesa ${f(q.m * G)} N.` },
              { tipo: 'regla', texto: 'La presión es la misma en los dos émbolos:', ecuacion: [frac(F1, A1), ' = ', frac(F2, A2)] },
              { tipo: 'cuentas', texto: `El grande tiene ${f(q.k)} veces el área; el chico necesita ${f(q.k)} veces menos fuerza:`, ecuacion: [F1, ` = ${f(q.m * G)} · `, frac(f(q.a1), f(q.a2)), ' = ', cF(`${f(q.F1v, 1)} N`)] },
              { tipo: 'sentido', texto: 'Mucho menos que el peso de la carga: para eso sirve la prensa. A cambio, el chico recorre más.' },
            ],
            respuesta: [F1, ' = ', cF(`${f(q.F1v, 1)} N`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Los émbolos de una prensa miden ${f(q.d1)} cm y ${f(q.d2)} cm de diámetro. Si el chico se empuja con ${f(q.F)} N, ¿qué fuerza hace el grande?`],
            datos: [D.prensa, D.circulo, D.radio],
            dibujo: prensaFig(q.q * q.q, { auto: false, F1: { texto: `${f(q.F)} N` }, F2: { texto: 'F_{2} = ?' }, extra: { texto1: `${f(q.d1)} cm`, texto2: `${f(q.d2)} cm` } }),
            pasos: [
              { tipo: 'pide', texto: ['Piden la fuerza ', F2, ' del émbolo grande.'] },
              { tipo: 'datos', texto: `Los diámetros, ${f(q.d1)} cm y ${f(q.d2)} cm, y la fuerza en el chico, ${f(q.F)} N.` },
              { tipo: 'regla', texto: 'La fuerza crece como el área, y el área de un círculo va con el radio al cuadrado: la razón de áreas es la de diámetros al cuadrado.', ecuacion: [frac(A2, A1), ' = (', frac(f(q.d2), f(q.d1)), ')²'] },
              { tipo: 'cuentas', texto: `El diámetro crece ${f(q.q)} veces; el área, ${f(q.q * q.q)} veces:`, ecuacion: [F2, ` = ${f(q.F)} · ${f(q.q * q.q)} = `, cF(`${f(q.F2v)} N`)] },
              { tipo: 'sentido', texto: `Con solo ${f(q.q)} veces el diámetro, la fuerza crece ${f(q.q * q.q)} veces: el área manda.` },
            ],
            respuesta: [F2, ' = ', cF(`${f(q.F2v)} N`)],
          };
        }
        return {
          enunciado: [`En una gata hidráulica, A₂ = ${f(q.k)} · A₁. Cada bombeo baja el émbolo chico ${f(q.b)} cm. ¿Cuántos bombeos suben la carga ${f(q.sube)} cm?`],
          datos: [D.volPrensa],
          pasos: [
            { tipo: 'pide', texto: 'Piden cuántos bombeos hacen falta.' },
            { tipo: 'datos', texto: `La razón de áreas, ${f(q.k)}; ${f(q.b)} cm por bombeo; la carga sube ${f(q.sube)} cm.` },
            { tipo: 'regla', texto: 'El volumen que baja en el chico sube en el grande:', ecuacion: [A1, ' · ', D1, ' = ', A2, ' · ', D2] },
            { tipo: 'cuentas', texto: `El chico tiene que recorrer en total ${f(q.sube)} · ${f(q.k)} = ${f(q.sube * q.k)} cm, en bombeos de ${f(q.b)} cm:`, ecuacion: [frac(f(q.sube * q.k), f(q.b)), ' = ', neg(`${f(q.nb)} bombeos`)] },
            { tipo: 'sentido', texto: 'Muchos bombeos para subir poco: la fuerza chica se paga con recorrido.' },
          ],
          respuesta: [neg(`${f(q.nb)} bombeos`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm), q = casoPascal((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un elevador tiene émbolos de ${f(q.a1)} cm² y ${f(q.a2)} cm². ¿Qué fuerza hay que hacer en el chico para sostener ${f(q.m)} kg?`],
            datos: [D.prensa, D.peso, D.g],
            opciones: opciones(q.F1v, [
              { id: 'raiz', valor: q.m * G / Math.sqrt(q.k), error: 'PA-RAIZ', siFuera: t => `Usar la razón de áreas está bien, pero ya es de áreas: se divide entre ${f(q.k)}, sin sacar raíz. Con la raíz sale ${t}.` },
              { id: 'igual', valor: q.m * G, error: 'PA-IGUAL', siFuera: t => `El peso de la carga está bien calculado, pero la prensa no pasa la fuerza igual: pasa la presión. ${t} es el peso.` },
              { id: 'masa', valor: q.m / q.k, error: 'FL-SIN-G', siFuera: t => `Dividir entre la razón de áreas está bien, pero la carga empuja con su peso, m · g, no con su masa. Sin g sale ${t}.` },
            ], v => `${f(v, 1)} N`),
            solucion: { texto: `El grande tiene ${f(q.k)} veces el área; la fuerza en el chico es ${f(q.k)} veces menor:`, ecuacion: [F1, ` = ${f(q.m * G)} / ${f(q.k)} = `, cF(`${f(q.F1v, 1)} N`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Los émbolos de una prensa miden ${f(q.d1)} cm y ${f(q.d2)} cm de diámetro. Con ${f(q.F)} N en el chico, ¿qué fuerza hace el grande?`],
            datos: [D.prensa, D.circulo, D.radio],
            opciones: opciones(q.F2v, [
              { id: 'diam', valor: q.F * q.q, error: 'PA-DIAMETRO', siFuera: t => `Multiplicar por cuántas veces crece está bien, pero lo que cuenta es el área, que va con el diámetro al cuadrado. Con el diámetro sale ${t}.` },
              { id: 'igual', valor: q.F, error: 'PA-IGUAL', siFuera: t => `Que algo se transmita igual está bien, pero es la presión, no la fuerza. ${t} es la fuerza del chico.` },
              { id: 'inv', valor: q.F / (q.q * q.q), error: 'PA-INV', siFuera: t => `Elevar la razón al cuadrado está bien, pero el émbolo grande empuja más, no menos. Dividiendo sale ${t}.` },
            ], v => `${f(v, 2)} N`),
            solucion: { texto: `La razón de áreas es (${f(q.d2)}/${f(q.d1)})² = ${f(q.q * q.q)}:`, ecuacion: [F2, ` = ${f(q.F)} · ${f(q.q * q.q)} = `, cF(`${f(q.F2v)} N`)] },
          };
        }
        return {
          pregunta: [`En una gata con A₂ = ${f(q.k)} · A₁, cada bombeo baja el chico ${f(q.b)} cm. ¿Cuántos bombeos suben la carga ${f(q.sube)} cm?`],
          datos: [D.volPrensa],
          opciones: opciones(q.nb, [
            { id: 'igual', valor: q.sube / q.b, error: 'PA-IGUAL', siFuera: t => `Dividir entre lo que baja cada bombeo está bien, pero el grande sube ${f(q.k)} veces menos que el chico. Sin la razón de áreas salen ${t}.` },
            { id: 'cm', valor: q.sube * q.k, error: 'PA-BOMBEO', siFuera: t => `Multiplicar por la razón de áreas está bien: así sale lo que recorre el chico, ${t} cm. Faltó repartirlo en bombeos de ${f(q.b)} cm.` },
            { id: 'inv', valor: q.b * q.k / q.sube, error: 'PA-INV', siFuera: t => `Usar los tres datos está bien, pero se divide el recorrido total del chico entre lo de cada bombeo. Al revés salen ${t}.` },
          ], v => f(v, 2)),
          solucion: { texto: `El chico recorre ${f(q.sube)} · ${f(q.k)} = ${f(q.sube * q.k)} cm en total:`, ecuacion: [`${f(q.sube * q.k)} / ${f(q.b)} = `, neg(`${f(q.nb)} bombeos`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 5: principio de Arquímedes. Una piedra de 1,2 kg (12 N) y 0,5 L colgada de un dinamómetro, que se hunde en un
  // balde. Las flechas E y m · g van a 4 px por newton. Se reserva: si un bloque de aluminio y uno de madera del mismo
  // tamaño, sostenidos bajo el agua, reciben distinto empuje (Predice; F10, Loverude 1999, tabla 6-3).
  // =====================================================================================================================
  const PX_N = 4, PESO_P = 12, VOL_P = 0.0005;
  const empujeP = (rho, sum) => rho * G * VOL_P * sum;
  const piedra = (rho, sum, o = {}) => {
    const E = empujeP(rho, sum), T = PESO_P - E;
    return FIG({ escena: 'balde', liquido: rho > 1000 ? 2 : 1, colgado: { sum, lectura: o.lectura || `T = ${f(T)} N`,
      E: E > 0 && o.flechas !== false ? { largo: E * PX_N, texto: o.textoE || `E = ${f(E)} N` } : undefined,
      P: o.flechas !== false ? { largo: PESO_P * PX_N, texto: '12 N' } : undefined } });
  };
  const dosBloques = rotE => FIG({ escena: 'balde', bloques: [
    { sum: 1, sujeto: true, rotulo: 'aluminio', E: rotE ? { largo: 32, texto: rotE } : undefined },
    { sum: 1, sujeto: true, rotulo: 'madera', E: rotE ? { largo: 32, texto: rotE } : undefined }] });

  // Ejemplos de la idea 5. Cuentas rehechas aparte, con fórmulas propias, en fluidos.test.js: 1000 · 10 · 0,002; 30 − 8; 15 − 9; 900/1000;
  // 800 · 10 · 0,0005; 6/10 000; 26 − 16 = 10 → 0,001 m³ → 2,6/0,001; 1000 · 0,003; 0,6 · 20; 440/1000; 1000 · 10 · 0,02
  // − 600 · 10 · 0,02 = 80 N; 10 · (1000/500 − 1); 500 · 0,1 · A + 60 = 1000 · 0,1 · A → A = 1,2; 20 − 4 = 16; 10 · 3400/13 600.
  const EJEMPLOS_EMPUJE = [
    { nivel: 1, titulo: 'El empuje sobre una piedra',
      figura: FIG({ escena: 'balde', colgado: { sum: 1, lectura: 'T = ?' } }),
      enunciado: ['Una piedra de 2 L cuelga de un hilo, sumergida por completo en agua. ¿Cuánto empuje recibe?'],
      datos: [D.empuje, D.agua, D.g, D.litro],
      solucion: [{ texto: 'Desaloja 2 L de agua, que son 0,002 m³:', ecuacion: [EE, ' = 1000 · 10 · 0,002 = ', cE('20 N')] }],
      respuesta: [EE, ' = ', cE('20 N')] },
    { nivel: 1, titulo: 'Lo que marca el dinamómetro',
      figura: FIG({ escena: 'balde', colgado: { sum: 1, lectura: 'T = ?', E: { largo: 32, texto: 'E = 8 N' }, P: { largo: 60, texto: '30 N' } } }),
      enunciado: ['Una piedra de 30 N cuelga de un dinamómetro, sumergida en agua, y recibe un empuje de 8 N. ¿Cuánto marca el dinamómetro?'],
      datos: [D.dinamo],
      solucion: [{ texto: 'El agua sostiene una parte del peso; el dinamómetro, el resto:', ecuacion: [TT, ' = 30 − 8 = ', cT('22 N')] }],
      respuesta: [TT, ' = ', cT('22 N')] },
    { nivel: 1, titulo: 'El empuje desde dos pesadas',
      enunciado: ['Un dinamómetro marca 15 N con una pieza de metal en el aire y 9 N con la pieza sumergida en agua. ¿Cuánto empuje recibe la pieza?'],
      datos: [D.dinamo],
      solucion: [{ texto: 'Lo que dejó de marcar el dinamómetro lo sostiene el agua:', ecuacion: [EE, ' = 15 − 9 = ', cE('6 N')] }],
      respuesta: [EE, ' = ', cE('6 N')] },
    { nivel: 1, titulo: 'El hielo que flota',
      enunciado: ['Un cubo de hielo, de 900 kg/m³, flota en agua. ¿Qué parte de su volumen queda bajo el agua?'],
      datos: [D.flota, D.empuje, D.agua],
      solucion: [{ texto: 'Flotando, el empuje iguala al peso; eso deja la razón de densidades:', ecuacion: [frac(VS, VV), ' = ', frac(RC, RL), ' = ', frac('900', '1000'), ' = ', neg('0,9: el 90 %')] }],
      respuesta: [neg('El 90 %'), ' de su volumen'] },
    { nivel: 1, titulo: 'Empuje en aceite',
      enunciado: ['Un cuerpo de 0,5 L está sumergido por completo en aceite. ¿Cuánto empuje recibe?'],
      datos: [D.empuje, D.aceite, D.g, D.litro],
      solucion: [{ texto: 'Desaloja 0,0005 m³ de aceite:', ecuacion: [EE, ' = 800 · 10 · 0,0005 = ', cE('4 N')] }],
      respuesta: [EE, ' = ', cE('4 N')] },
    { nivel: 2, titulo: 'El volumen desde el empuje',
      enunciado: ['Una piedra sumergida por completo en agua recibe un empuje de 6 N. ¿Cuál es su volumen, en cm³?'],
      datos: [D.empuje, D.agua, D.g, D.cm3],
      solucion: [
        { texto: 'Se despeja el volumen desalojado:', ecuacion: [VS, ' = ', frac('6', '1000 · 10'), ' = 0,0006 m³'] },
        { texto: 'En cm³:', ecuacion: [VV, ' = 0,0006 · 1 000 000 = ', cV('600 cm³')] },
      ],
      respuesta: [VV, ' = ', cV('600 cm³')] },
    { nivel: 2, titulo: 'La densidad de una roca',
      enunciado: ['Un dinamómetro marca 26 N con una roca en el aire y 16 N con la roca sumergida en agua. ¿Cuál es la densidad de la roca?'],
      datos: [D.dinamo, D.empuje, D.densidad, D.agua, D.g],
      solucion: [
        { texto: 'El empuje es 26 − 16 = 10 N; el volumen de la roca:', ecuacion: [VV, ' = ', frac('10', '1000 · 10'), ' = 0,001 m³'] },
        { texto: 'Su masa es 26 / 10 = 2,6 kg:', ecuacion: ['ρ = ', frac('2,6 kg', '0,001 m³'), ' = ', neg('2600 kg/m³')] },
      ],
      respuesta: ['ρ = ', neg('2600 kg/m³')] },
    { nivel: 2, titulo: 'La masa de un tronco',
      figura: FIG({ escena: 'balde', rio: true, nombreLiquido: 'agua del río', bloques: [{ sum: 0.6, tronco: true, rotulo: 'tronco' }] }),
      enunciado: ['Un tronco flota quieto en un río con 0,003 m³ bajo el agua. ¿Cuál es su masa?'],
      datos: [D.flota, D.empuje, D.agua, D.g],
      solucion: [
        { texto: 'El empuje es el peso del agua desalojada:', ecuacion: [EE, ' = 1000 · 10 · 0,003 = 30 N'] },
        { texto: 'Flotando, iguala su peso:', ecuacion: ['m = ', frac('30', '10'), ' = ', neg('3 kg')] },
      ],
      respuesta: ['m = ', neg('3 kg')] },
    { nivel: 2, titulo: 'Cuánto sobresale un cubo',
      figura: FIG({ escena: 'balde', bloques: [{ sum: 0.6, alto: 50, rotulo: 'arista: 20 cm' }] }),
      enunciado: ['Un cubo de 20 cm de arista, con una densidad de 600 kg/m³, flota en agua. ¿Cuántos centímetros sobresalen del agua?'],
      datos: [D.flota, D.empuje, D.agua],
      solucion: [
        { texto: 'Queda hundida la fracción 600/1000 = 0,6 de su alto:', ecuacion: ['0,6 · 20 = 12 cm bajo el agua'] },
        { texto: 'Lo que queda afuera:', ecuacion: ['20 − 12 = ', neg('8 cm')] },
      ],
      respuesta: ['Sobresalen ', neg('8 cm')] },
    { nivel: 2, titulo: 'Una balsa de totora',
      enunciado: ['Una balsa de totora de 300 kg lleva a dos personas que suman 140 kg y flota en el Titicaca. ¿Qué volumen de la balsa queda bajo el agua?'],
      datos: [D.flota, D.empuje, D.agua, D.g],
      solucion: [
        { texto: 'Flotando, el empuje iguala todo el peso: 440 kg, que pesan 4400 N.' },
        { texto: 'Se despeja el volumen sumergido:', ecuacion: [VS, ' = ', frac('4400', '1000 · 10'), ' = ', cV('0,44 m³')] },
      ],
      respuesta: [VS, ' = ', cV('0,44 m³')] },
    // Nivel 3: correctas en A, B, C, D y E (por su valor).
    { nivel: 3, titulo: 'Al ras del agua',
      figura: FIG({ escena: 'balde', bloques: [{ sum: 0.6, carga: 'carga = ?' }] }),
      enunciado: ['Un bloque de madera de 0,02 m³ y 600 kg/m³ flota en agua. ¿Qué masa hay que ponerle encima para que quede justo al ras del agua?'],
      alternativas: ['8 kg', '20 kg', '12 kg', '4 kg', '32 kg'],
      datos: [D.flota, D.empuje, D.densidad, D.agua, D.g],
      solucion: [
        { texto: 'Al ras, desaloja todo su volumen: 1000 · 10 · 0,02 = 200 N. El bloque pesa 600 · 0,02 · 10 = 120 N.' },
        { texto: 'El resto lo pone la carga: 200 − 120 = 80 N.', ecuacion: ['m = ', frac('80', '10'), ' = ', neg('8 kg')] },
        { texto: '20 kg iguala la carga a todo el empuje; 12 kg es la masa del bloque; 4 kg y 32 kg reparten mal el empuje.' },
      ],
      respuesta: ['m = ', neg('8 kg')] },
    { nivel: 3, titulo: 'Una esfera que sube',
      enunciado: ['Una esfera de 500 kg/m³ se suelta en el fondo de una piscina. ¿Con qué aceleración empieza a subir? (Sin rozamiento del agua.)'],
      alternativas: ['20 m/s²', '10 m/s²', '5 m/s²', '0 m/s²', '15 m/s²'],
      datos: [D.empuje, D.densidad, D.newton, D.agua, D.g],
      solucion: [
        { texto: 'Con su volumen V, el empuje es 1000 · 10 · V y el peso, 500 · 10 · V. La fuerza neta, 5000 · V, hacia arriba.' },
        { texto: 'Se divide entre su masa, 500 · V:', ecuacion: ['a = ', frac('5000 · V', '500 · V'), ' = ', neg('10 m/s²')] },
        { texto: '20 m/s² usa el empuje sin restar el peso; 5 m/s² divide entre la masa del agua; 0 m/s² cree que en el fondo no hay empuje; 15 m/s² suma g.' },
      ],
      respuesta: ['a = ', neg('10 m/s²')] },
    { nivel: 3, titulo: 'Una tabla con una persona',
      enunciado: ['Una tabla de 10 cm de grosor y 500 kg/m³ flota en un lago. ¿Qué área debe tener para quedar justo al ras con una persona de 60 kg encima?'],
      alternativas: ['0,6 m²', '0,12 m²', '1,2 m²', '2,4 m²', '12 m²'],
      datos: [D.flota, D.empuje, D.densidad, D.agua, D.g],
      solucion: [
        { texto: 'Con área A, la tabla tiene volumen 0,1 · A. Al ras, el empuje es 1000 · 10 · 0,1 · A y sostiene tabla y persona:', ecuacion: ['1000 · A = 500 · A + 600'] },
        { texto: 'Se despeja:', ecuacion: ['500 · A = 600', SEP, 'A = ', neg('1,2 m²')] },
        { texto: '0,6 m² olvida el peso de la tabla; 2,4 m² toma la tabla sin peso y la mitad del empuje; 0,12 m² y 12 m² corren la coma.' },
      ],
      respuesta: ['A = ', neg('1,2 m²')] },
    { nivel: 3, titulo: 'Del agua al aceite',
      figura: FIG({ escena: 'balde', colgado: { sum: 1, lectura: '15 N en agua' } }),
      enunciado: ['Una piedra marca 20 N en el aire y 15 N sumergida en agua. ¿Cuánto marcará sumergida en aceite?'],
      alternativas: ['15 N', '20 N', '11 N', '16 N', '12 N'],
      datos: [D.dinamo, D.empuje, D.agua, D.aceite],
      solucion: [
        { texto: 'En agua, el empuje es lo que deja de marcar el dinamómetro. En aceite desaloja el mismo volumen, pero el aceite tiene 0,8 veces la densidad del agua, y el empuje también es 0,8 veces:', ecuacion: ['en agua: ', EE, ' = 20 − 15 = 5 N', SEP, 'en aceite: ', EE, ' = 0,8 · 5 = 4 N'] },
        { texto: 'Se resta del peso:', ecuacion: [TT, ' = 20 − 4 = ', cT('16 N')] },
        { texto: '15 N cree que el líquido no importa; 20 N olvida el empuje; 11 N resta los dos empujes, 5 N y 4 N; 12 N multiplica 15 por 0,8.' },
      ],
      respuesta: [TT, ' = ', cT('16 N')] },
    { nivel: 3, titulo: 'Metal que flota en mercurio',
      figura: FIG({ escena: 'balde', liquido: 3, bloques: [{ sum: 0.25, alto: 50, rotulo: 'arista: 10 cm' }] }),
      enunciado: ['Un cubo de metal de 10 cm de arista y 3400 kg/m³ flota en mercurio. ¿Cuántos centímetros de su alto quedan sumergidos?'],
      alternativas: ['7,5 cm', '4 cm', '10 cm', '0,25 cm', '2,5 cm'],
      datos: [D.flota, D.empuje, D.hg],
      solucion: [
        { texto: 'Flota porque es menos denso que el mercurio. La fracción hundida es la razón de densidades:', ecuacion: [frac('3400', '13 600'), ' = 0,25', SEP, '0,25 · 10 = ', neg('2,5 cm')] },
        { texto: '7,5 cm es lo que sobresale; 4 cm invierte la razón; 10 cm lo cree hundido; 0,25 cm deja la fracción como si fueran centímetros.' },
      ],
      respuesta: [neg('2,5 cm'), ' sumergidos'] },
  ];

  // Así se resuelve y Ahora tú: el dinamómetro con una piedra sumergida, cuánto sobresale un cubo que flota (San Marcos
  // 2027-I) y la densidad desde dos pesadas (San Marcos 2020-I).
  function casoEmpuje(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const m = r.de(resuelto ? [1.5, 4] : [2, 3, 5, 6]), Lt = r.de(resuelto ? [0.6, 1.5] : [0.5, 1, 2, 2.5]), rho = r.de(resuelto ? [1000] : [1000, 800]);
      const E = rho * G * Lt / 1000, T = m * G - E;
      return T > 0 && exacto(T, 1) && distintos(v => f(v, 1), T, m * G, E, m * G + E) && { tipo, m, Lt, rho, E, T };
    });
    if (tipo === 1) return elegir(() => {
      const a = r.de(resuelto ? [10, 30] : [20, 40, 50]), rc = r.de(resuelto ? [700, 900] : [250, 400, 600, 750, 800]), rl = r.de(resuelto ? [1000] : [1000, 1200]);
      const hs = a * rc / rl, fuera = a - hs;
      const otro = a * (1 - rc / (rl === 1000 ? 1200 : 1000)), resta = a * (rl - rc) / 1000;
      const pct = 100 * (1 - rc / rl);
      return exacto(hs, 1) && (resuelto || distintos(v => f(v, 1), fuera, hs, otro, pct)) && { tipo, a, rc, rl, hs, fuera, otro, pct };
    });
    return elegir(() => {
      const Wa = r.de(resuelto ? [24, 36] : [27, 30, 40, 54]), E = r.de(resuelto ? [8, 12] : [10, 15, 20]);
      const rho = 1000 * Wa / E;
      return E < Wa && exacto(rho, 0) && distintos(v => f(v), rho, 1000 * Wa / (Wa - E), 1000 * (Wa - E) / E, 100 * Wa) && { tipo, Wa, Ww: Wa - E, E, rho };
    });
  }

  const arquimedes = {
    id: 'empuje',
    titulo: 'Principio de Arquímedes',
    pregunta: '¿Por qué una piedra parece más liviana dentro del agua?',
    temas: ['Principio de Arquímedes'],
    pieza: 'fis-fluidos',
    aprendizaje: 'El empuje es el peso del líquido desalojado: depende del volumen sumergido y del líquido, no de la masa del cuerpo.',
    actividad: 'Hundir de a poco una piedra colgada de un dinamómetro y leer cuánto marca.',
    lee: {
      tarjetas: [
        { titulo: 'Más liviana bajo el agua', texto: ['Una piedra parece más liviana dentro del agua. Para medirlo se cuelga de un dinamómetro: un resorte con una escala que marca, en newtons, con cuánta fuerza ', TT, ' lo jala lo que cuelga. En el aire marca el peso de la piedra.'],
          dibujo: FIG({ escena: 'balde', colgado: { sum: 0, lectura: 'T = 12 N' } }) },
        { titulo: 'El empuje', texto: ['El agua aprieta a la piedra por todos lados, y abajo, más hondo, aprieta más que arriba. Esos empujones juntos dan una fuerza hacia arriba: el empuje, ', EE, '. La parte de la piedra que entra en el agua desaloja agua: le quita su lugar.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Hunde la piedra de a poco y cambia el líquido. Mira cuánto marca el dinamómetro y cuánto vale el empuje.'] },
      ],
    },
    ejemplos: EJEMPLOS_EMPUJE,
    juega: {
      pieza: 'fis-fluidos',
      consigna: 'Una piedra de 1,2 kg, de medio litro, cuelga de un dinamómetro sobre un balde. La vas hundiendo de a poco.',
      mision: {
        texto: 'Baja la piedra hasta que el dinamómetro marque 9,5 N.',
        logrado: val => val.rho === 1000 && val.s === 50,
        bien: 'Listo: con media piedra en el agua, el agua la sostiene con 2,5 N.',
        pista: 'Lo que deja de marcar el dinamómetro lo está sosteniendo el agua.',
      },
      voz: '¿Por qué el dinamómetro marca menos al hundir la piedra?',
      leyenda: [
        { s: TT, t: 'lo que marca el dinamómetro' },
        { s: EE, t: 'empuje: el líquido sostiene hacia arriba' },
        { s: 'm · g', t: 'el peso de la piedra' },
      ],
      controles: [
        { id: 's', etiqueta: 'Sumergida', min: 0, max: 100, paso: 10, inicio: 20, unidad: '%', decimales: 0 },
        { id: 'rho', etiqueta: 'Líquido', opciones: [{ valor: 1000, texto: 'agua' }, { valor: 1200, texto: 'salmuera' }], inicio: 1000 },
      ],
      dibujo: val => piedra(val.rho, val.s / 100),
      lectura: val => [EE, ` = ${f(empujeP(val.rho, val.s / 100))} N; el dinamómetro marca 12 − ${f(empujeP(val.rho, val.s / 100))} = ${f(PESO_P - empujeP(val.rho, val.s / 100))} N`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un bloque de aluminio y uno de madera, del mismo tamaño, se sostienen enteros bajo el agua con una varilla. ¿Cuál recibe más empuje?',
      datos: ['Los dos miden 1 L', 'El de aluminio tiene 2,7 kg y el de madera, 0,6 kg'],
      opciones: [
        { id: 'c', texto: 'Los dos, el mismo empuje', correcta: true },
        { id: 'aluminio', texto: 'El de aluminio: pesa más', error: 'F10',
          siFuera: 'Es cierto que el aluminio pesa más. Pero el agua no empuja según el peso del bloque, sino según el agua que le quitó su lugar, y los dos quitan 1 L.' },
        { id: 'madera', texto: 'El de madera: él sí flota', error: 'F13',
          siFuera: 'Es cierto que, suelta, la madera sube. Pero sube porque pesa menos que su empuje, no porque reciba más empuje que el aluminio.' },
        { id: 'hondo', texto: 'El que esté más hondo', error: 'F12',
          siFuera: 'Es cierto que más abajo la presión es mayor. Pero crece igual arriba y abajo del bloque, y la diferencia, que es el empuje, no cambia.' },
      ],
      dibujo: dosBloques(null),
      revelar: dosBloques('10 N'),
      coincide: 'Coincide: los dos desalojan 1 L de agua, que pesa 10 N. Lo que cambia entre ellos es su peso, no su empuje.',
    },
    mira: {
      haz: ['Pesa el agua que desaloja', 'Reparte el peso de la piedra', 'Compara aluminio y madera', 'Suelta la madera'],
      pieza: 'fis-fluidos',
      datos: { pasos: [
        { escena: 'balde', colgado: { sum: 1, lectura: 'T = ?' } },
        { escena: 'balde', colgado: { sum: 1, lectura: 'T = ?', E: { largo: 20, texto: 'E = 5 N' } } },
        { escena: 'balde', colgado: { sum: 1, lectura: 'T = 7 N', E: { largo: 20, texto: 'E = 5 N' }, P: { largo: 48, texto: '12 N' } } },
        { escena: 'balde', bloques: [{ sum: 1, sujeto: true, rotulo: 'aluminio', E: { largo: 32, texto: '10 N' } }, { sum: 1, sujeto: true, rotulo: 'madera', E: { largo: 32, texto: '10 N' } }] },
        { escena: 'balde', bloques: [{ sum: 0.6, alto: 46, rotulo: 'madera: 6 N' }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Entera bajo el agua, la piedra le quita su lugar a medio litro de agua: ese es el volumen desalojado.', ecuacion: [VS, ' = 0,5 L = 0,0005 m³'] },
        { estado: { paso: 1 }, texto: 'El empuje es el peso de ese líquido desalojado. Es el principio de Arquímedes.', ecuacion: [EE, ' = ', RL, ' · g · ', VS, SEP, EE, ' = 1000 · 10 · 0,0005 = 5 N'] },
        { estado: { paso: 2 }, texto: 'El agua sostiene 5 N; el dinamómetro, el resto del peso.', ecuacion: [TT, ' = m · g − ', EE, ' = 12 − 5 = 7 N'] },
        { estado: { paso: 3 }, texto: 'Por eso el aluminio y la madera de 1 L reciben el mismo empuje: los dos desalojan 1 L de agua, que pesa 10 N. Lo que cambia es su peso.' },
        { estado: { paso: 4 }, texto: 'Suelta, la madera de 6 N sube. Se queda quieta flotando cuando el empuje iguala su peso: con 0,6 L hundidos, el 60 %.', ecuacion: [frac(VS, VV), ' = ', frac(RC, RL), ' = ', frac('600', '1000'), ' = 0,6'] },
      ],
    },
    regla: {
      texto: 'Principio de Arquímedes: un cuerpo dentro de un líquido recibe un empuje hacia arriba igual al peso del líquido que desaloja. Depende del volumen sumergido y del líquido, no de cuánto pesa el cuerpo. Si flota quieto, el empuje iguala su peso; colgado de un dinamómetro, este marca el peso menos el empuje.',
      ecuacion: [EE, ' = ', RL, ' · g · ', VS, SEP, 'flota: ', EE, ' = m · g', SEP, TT, ' = m · g − ', EE],
      condicion: 'el líquido está quieto y el cuerpo está quieto, entero bajo el líquido o flotando en él; el volumen sumergido es solo la parte que queda bajo la superficie.',
      voz: 'El empuje es el peso del líquido que el cuerpo desaloja.',
      dibujo: FIG({ escena: 'balde', colgado: { sum: 1, lectura: 'T = 7 N', E: { largo: 20, texto: 'E = 5 N' }, P: { largo: 48, texto: '12 N' } } }),
    },
    mundo: {
      hecho: 'En agua dulce, un barco se hunde más',
      parrafos: [
        'Los barcos grandes llevan pintadas en el casco unas marcas que dicen hasta dónde se pueden hundir con su carga. El convenio internacional de líneas de carga permite que, en agua dulce, esas marcas queden un poco bajo el agua.',
        ['El agua de mar es más densa, de unos 1025 kg/m³, y la de un río, de unos 1000 kg/m³. Para sostener el mismo barco, el empuje tiene que ser el mismo:',
          { linea: [EE, ' = ', RL, ' · g · ', VS] },
          'Con un líquido menos denso, el barco necesita desalojar más volumen, y por eso se hunde un poco más.'],
      ],
      pregunta: {
        texto: 'Una balsa flota en el mar con 0,41 m³ bajo el agua. Entra a un río de agua dulce. ¿Qué volumen queda ahora bajo el agua?',
        opciones: [
          { id: 'c', texto: 'Unos 0,42 m³: un poco más', correcta: true },
          { id: 'igual', texto: 'Los mismos 0,41 m³: pesa igual', error: 'AR-MISMO-VOLUMEN',
            siFuera: 'Es cierto que la balsa pesa lo mismo y que el empuje debe ser igual. Pero el agua dulce es menos densa: para el mismo empuje hace falta desalojar más volumen.' },
          { id: 'menos', texto: 'Unos 0,40 m³: un poco menos', error: 'FL-DENS-INV',
            siFuera: 'Es cierto que el cambio es pequeño, porque las densidades se parecen. Pero va al revés: en el líquido menos denso se hunde más.' },
          { id: 'todo', texto: 'Se hunde entera: el río no la sostiene', error: 'AR-AGUA-DULCE',
            siFuera: 'Es cierto que el agua dulce sostiene un poco menos por cada litro. Pero la balsa solo necesita hundir un poco más para que el empuje vuelva a igualar su peso.' },
        ],
        porque: 'El empuje debe igualar el mismo peso. Con menos densidad hace falta más volumen, en la razón de las densidades, 1025 a 1000: unos 0,42 m³.',
      },
      fuente: 'Convenio Internacional sobre Líneas de Carga, 1966 (OMI), art. 12: hundimiento permitido en agua dulce.',
    },
    resuelve: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm + 900), q = casoEmpuje(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Una piedra de ${f(q.m)} kg y ${f(q.Lt)} L cuelga de un dinamómetro, sumergida por completo en agua. ¿Cuánto marca el dinamómetro?`],
            datos: [D.dinamo, D.empuje, D.agua, D.g, D.litro],
            dibujo: FIG({ escena: 'balde', colgado: { sum: 1, lectura: 'T = ?' } }),
            pasos: [
              { tipo: 'pide', texto: ['Piden lo que marca el dinamómetro, ', TT, '.'] },
              { tipo: 'datos', texto: `La masa, ${f(q.m)} kg; el volumen, ${f(q.Lt)} L, todo bajo el agua.` },
              { tipo: 'regla', texto: 'El empuje es el peso del agua desalojada; el dinamómetro sostiene el resto del peso.', ecuacion: [EE, ' = ', RL, ' · g · ', VS, SEP, TT, ' = m · g − ', EE] },
              { tipo: 'cuentas', texto: `${f(q.Lt)} L son ${f(q.Lt / 1000, 4)} m³. El peso es ${f(q.m * G)} N:`, ecuacion: [EE, ` = 1000 · 10 · ${f(q.Lt / 1000, 4)} = ${f(q.E)} N`, SEP, TT, ` = ${f(q.m * G)} − ${f(q.E)} = `, cT(`${f(q.T)} N`)] },
              { tipo: 'sentido', texto: 'Marca menos que el peso, pero no cero: la piedra es más densa que el agua y no flota.' },
            ],
            respuesta: [TT, ' = ', cT(`${f(q.T)} N`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un cubo de ${f(q.a)} cm de arista y ${f(q.rc)} kg/m³ flota en agua. ¿Cuántos centímetros de su alto quedan bajo el agua?`],
            datos: [D.flota, D.empuje, D.agua],
            dibujo: FIG({ escena: 'balde', bloques: [{ sum: q.rc / q.rl, alto: 46, rotulo: `arista: ${f(q.a)} cm` }] }),
            pasos: [
              { tipo: 'pide', texto: 'Piden cuánto de su alto queda sumergido.' },
              { tipo: 'datos', texto: `La arista, ${f(q.a)} cm; la densidad del cubo, ${f(q.rc)} kg/m³, y la del agua, 1000 kg/m³.` },
              { tipo: 'regla', texto: 'Flotando, el empuje iguala al peso. Como el volumen y el alto hundidos van juntos en un cubo, queda hundida la razón de densidades.', ecuacion: [frac(VS, VV), ' = ', frac(RC, RL)] },
              { tipo: 'cuentas', texto: 'La fracción por la arista:', ecuacion: [frac(f(q.rc), '1000'), ` · ${f(q.a)} = `, neg(`${f(q.hs, 1)} cm`)] },
              { tipo: 'sentido', texto: 'Menos que la arista: es menos denso que el agua y una parte queda afuera.' },
            ],
            respuesta: [neg(`${f(q.hs, 1)} cm`), ' bajo el agua'],
          };
        }
        return {
          enunciado: [`Un dinamómetro marca ${f(q.Wa)} N con una pieza en el aire y ${f(q.Ww)} N con la pieza sumergida en agua. ¿Cuál es la densidad de la pieza?`],
          datos: [D.dinamo, D.empuje, D.densidad, D.agua, D.g],
          pasos: [
            { tipo: 'pide', texto: 'Piden la densidad de la pieza.' },
            { tipo: 'datos', texto: `En el aire, ${f(q.Wa)} N, su peso; en el agua, ${f(q.Ww)} N.` },
            { tipo: 'regla', texto: 'Lo que dejó de marcar es el empuje; con él sale el volumen, y con el peso, la masa.', ecuacion: [EE, ' = ', RL, ' · g · ', VS, SEP, 'ρ = ', frac('m', VV)] },
            { tipo: 'cuentas', texto: `El empuje es ${f(q.E)} N; el volumen, ${f(q.E / 10000, 4)} m³; la masa, ${f(q.Wa / G, 2)} kg:`, ecuacion: ['ρ = ', frac(f(q.Wa / G, 2), f(q.E / 10000, 4)), ' = ', neg(`${f(q.rho)} kg/m³`)] },
            { tipo: 'sentido', texto: 'Más denso que el agua, como debe ser: se hundió colgada del dinamómetro.' },
          ],
          respuesta: ['ρ = ', neg(`${f(q.rho)} kg/m³`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm), q = casoEmpuje((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          const liq = q.rho === 1000 ? 'agua' : 'aceite';
          return {
            pregunta: [`Una pesa de ${f(q.m)} kg y ${f(q.Lt)} L cuelga de un dinamómetro, sumergida por completo en ${liq}. ¿Cuánto marca el dinamómetro?`],
            datos: [D.dinamo, D.empuje, q.rho === 1000 ? D.agua : D.aceite, D.g, D.litro],
            opciones: opciones(q.T, [
              { id: 'peso', valor: q.m * G, error: 'AR-PESO', siFuera: t => `El peso, ${t}, está bien calculado, pero dentro del ${liq} el empuje sostiene una parte. Hay que restarlo.` },
              { id: 'empuje', valor: q.E, error: 'AR-SOLO-E', siFuera: t => `El empuje está bien calculado: ${t}. Pero el dinamómetro marca el peso menos el empuje, no el empuje.` },
              { id: 'suma', valor: q.m * G + q.E, error: 'AR-SUMA', siFuera: t => `Peso y empuje están bien, pero el empuje va hacia arriba: se resta del peso. Sumando sale ${t}.` },
            ], v => `${f(v, 1)} N`),
            solucion: { texto: `El empuje es ${f(q.rho)} · 10 · ${f(q.Lt / 1000, 4)} = ${f(q.E)} N:`, ecuacion: [TT, ` = ${f(q.m * G)} − ${f(q.E)} = `, cT(`${f(q.T, 1)} N`)] },
          };
        }
        if (q.tipo === 1) {
          const liq = q.rl === 1000 ? 'agua' : 'salmuera';
          return {
            pregunta: [`Un cubo de ${f(q.a)} cm de arista y ${f(q.rc)} kg/m³ flota en ${liq}${q.rl === 1200 ? ' de 1200 kg/m³' : ''}. ¿Cuántos centímetros sobresalen?`],
            datos: [D.flota, D.empuje, q.rl === 1000 ? D.agua : 'Salmuera: ρ = 1200 kg/m³'],
            opciones: opciones(q.fuera, [
              { id: 'hundido', valor: q.hs, error: 'AR-SOBRESALE', siFuera: t => `La fracción hundida está bien, pero ${t} es lo que queda bajo el ${liq}. Piden lo que sobresale.` },
              { id: 'agua', valor: q.otro, error: 'AR-OTRO-LIQUIDO', siFuera: t => `Restar la parte hundida está bien, pero con la densidad de este líquido, ${f(q.rl)} kg/m³. Con otra sale ${t}.` },
              { id: 'pct', valor: q.pct, error: 'AR-PORCENTAJE', siFuera: t => `La fracción que sobresale está bien, pero es una parte de la arista: hay que multiplicarla por ${f(q.a)} cm. Como porcentaje, sin multiplicar, sale ${t}.` },
            ], v => `${f(v, 1)} cm`),
            solucion: { texto: `Queda hundida la fracción ${f(q.rc)}/${f(q.rl)}: ${f(q.hs, 1)} cm.`, ecuacion: [`${f(q.a)} − ${f(q.hs, 1)} = `, neg(`${f(q.fuera, 1)} cm`)] },
          };
        }
        return {
          pregunta: [`Un dinamómetro marca ${f(q.Wa)} N con una pieza en el aire y ${f(q.Ww)} N con la pieza sumergida en agua. ¿Cuál es la densidad de la pieza?`],
          datos: [D.dinamo, D.empuje, D.densidad, D.agua, D.g],
          opciones: opciones(q.rho, [
            { id: 'razon', valor: 1000 * q.Wa / q.Ww, error: 'AR-RAZON-PESOS', siFuera: t => `Comparar las dos pesadas está bien, pero el volumen sale del empuje, ${f(q.E)} N, no de la pesada en el agua. Con ella sale ${t}.` },
            { id: 'inv', valor: 1000 * q.Ww / q.E, error: 'AR-PESO', siFuera: t => `Usar el empuje para el volumen está bien, pero la masa sale del peso en el aire, ${f(q.Wa)} N, no del de adentro. Así sale ${t}.` },
            { id: 'sin-vol', valor: 100 * q.Wa, error: 'FL-DENS-INV', siFuera: t => `Usar el peso para la masa está bien, pero hay que dividir entre el volumen, que da el empuje. Sin dividir bien sale ${t}.` },
          ], v => `${f(v)} kg/m³`),
          solucion: { texto: `El empuje es ${f(q.Wa)} − ${f(q.Ww)} = ${f(q.E)} N: el volumen es ${f(q.E / 10000, 4)} m³.`, ecuacion: ['ρ = ', frac(f(q.Wa / G, 2), f(q.E / 10000, 4)), ' = ', neg(`${f(q.rho)} kg/m³`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 6: caudal, continuidad y Bernoulli. Una manguera de jardín con el dedo en la salida: el caño da 0,2 o 0,4 L/s y
  // la salida mide 2, 1, 0,5 o 0,25 cm²; v = Q / A. Se reserva: si la presión en el tramo angosto de un tubo horizontal
  // es mayor, igual o menor (Predice; BE-APRIETA, la trampa de San Marcos 2025-II y 2027-I; auditoría F10).
  // =====================================================================================================================
  const vChorro = val => 10 * val.Q / val.A;            // (Q · 10⁻³ m³/s) / (A · 10⁻⁴ m²)
  const chorro = (Q, A, o = {}) => { const v = 10 * Q / A; return FIG({ escena: 'chorro', tapa: 1 - A / 2, caño: o.caño || `del caño: ${f(Q)} L/s`, v: o.sinV ? undefined : { largo: Math.min(110, 10 + 6 * v), texto: o.textoV || `v = ${f(v)} m/s` } }); };
  const tubo = (o = {}) => FIG({ escena: 'tubo', a1: o.a1 || 2, a2: o.a2 || 1, v1: o.v1 === null ? undefined : { largo: o.l1 || 20, texto: o.v1 || '1 m/s' }, v2: o.v2 ? { largo: o.l2 || 40, texto: o.v2 } : undefined, tubitos: o.tubitos, rotulos: o.rotulos });

  // Ejemplos de la idea 6. Cuentas rehechas aparte, con fórmulas propias, en fluidos.test.js: 0,0002 · 3; 6 · 1/2; 10/0,5; √(2 · 10 · 0,8); 500 · (16 − 4);
  // 1,5 · (4/2)²; 0,000628/(3,14 · 0,01²); 60/600 = 0,1 → 0,1/0,25; 150 000 − 500 · (36 − 4); 6²/(2 · 10); 120 000 − 500 · (16 − 1);
  // 3 · v₁² = 12; √(2 · 10 · 1,25) · √(2 · 0,8/10); 0,628/(3,14 · 0,01² · 2); 100 000 + 10 000 − 500 · (4 − 1).
  const EJEMPLOS_BERNOULLI = [
    { nivel: 1, titulo: 'El caudal de un caño',
      enunciado: ['El agua sale de un caño de 2 cm² de sección a 3 m/s. ¿Cuál es el caudal, en litros por segundo?'],
      datos: [D.caudal, D.cm2, D.litro],
      solucion: [{ texto: 'El área en m², 0,0002 m², por la rapidez:', ecuacion: ['Q = 0,0002 · 3 = 0,0006 m³/s = ', neg('0,6 L/s')] }],
      respuesta: ['Q = ', neg('0,6 L/s')] },
    { nivel: 1, titulo: 'Más rápido en lo angosto',
      figura: tubo({ a1: 3, a2: 1, v1: '1 m/s', v2: 'v = ?', l2: 30 }),
      enunciado: ['El agua pasa a 1 m/s por un tramo de 6 cm² y entra a un tramo de 2 cm². ¿Con qué rapidez va en el tramo angosto?'],
      datos: [D.continuidad],
      solucion: [{ texto: 'El caudal no cambia; con la tercera parte del área, el triple de rapidez:', ecuacion: [V2, ' = ', frac('6 · 1', '2'), ' = ', neg('3 m/s')] }],
      respuesta: [V2, ' = ', neg('3 m/s')] },
    { nivel: 1, titulo: 'Llenar un balde',
      enunciado: ['Un caño da 0,5 L/s. ¿Cuánto tarda en llenar un balde de 10 L?'],
      datos: ['Caudal: Q = volumen / tiempo'],
      solucion: [{ texto: 'Se despeja el tiempo: volumen entre caudal.', ecuacion: ['t = ', frac('10 L', '0,5 L/s'), ' = ', neg('20 s')] }],
      respuesta: ['t = ', neg('20 s')] },
    { nivel: 1, titulo: 'Un chorro de un tanque',
      figura: FIG({ escena: 'tanque', alto: 2, h: 0.8, texto: 'h = 0,8 m', textoV: 'v = ?' }),
      enunciado: ['Un tanque abierto tiene un agujero chico 0,8 m bajo la superficie del agua. ¿Con qué rapidez sale el chorro?'],
      datos: [D.torricelli, D.g],
      solucion: [{ texto: 'Se reemplaza la profundidad del agujero:', ecuacion: ['v = ', raiz('2 · 10 · 0,8'), ' = ', raiz('16'), ' = ', neg('4 m/s')] }],
      respuesta: ['v = ', neg('4 m/s')] },
    { nivel: 1, titulo: 'Cuánto baja la presión',
      figura: tubo({ v1: '2 m/s', v2: '4 m/s', l1: 22, l2: 44 }),
      enunciado: ['En un tubo horizontal, el agua pasa de 2 m/s en el tramo ancho a 4 m/s en el angosto. ¿Cuánto menor es la presión en el angosto?'],
      datos: [D.bernoulli, D.agua],
      solucion: [{ texto: 'A la misma altura, lo que gana en ½ · ρ · v² lo pierde en presión; ½ · 1000 = 500:', ecuacion: [P1, ' − ', P2, ' = 500 · (16 − 4) = ', cP('6000 Pa')] }],
      respuesta: [cP('6000 Pa'), ' menos'] },
    { nivel: 2, titulo: 'Rapidez con diámetros',
      figura: tubo({ a1: 4, a2: 1, v1: '1,5 m/s', v2: 'v = ?', l1: 18, l2: 30 }),
      enunciado: ['Un tubo de 4 cm de diámetro se angosta a 2 cm. Si el agua entra a 1,5 m/s, ¿con qué rapidez sale por el tramo angosto?'],
      datos: [D.continuidad, D.circulo, D.radio],
      solucion: [
        { texto: 'El área va con el diámetro al cuadrado: con la mitad del diámetro, la cuarta parte del área.' },
        { texto: 'Con la cuarta parte del área, cuatro veces la rapidez:', ecuacion: [V2, ' = 1,5 · 4 = ', neg('6 m/s')] },
      ],
      respuesta: [V2, ' = ', neg('6 m/s')] },
    { nivel: 2, titulo: 'La rapidez desde el caudal',
      enunciado: ['Por un tubo de 2 cm de diámetro pasan 0,628 L/s. ¿Con qué rapidez va el agua?'],
      datos: [D.caudal, D.circulo, D.radio, D.pi, D.litro],
      solucion: [
        { texto: 'El radio es 0,01 m; el área, 3,14 · 0,01² = 0,000314 m². El caudal, 0,000628 m³/s.' },
        { texto: 'Se despeja la rapidez:', ecuacion: ['v = ', frac('0,000628', '0,000314'), ' = ', neg('2 m/s')] },
      ],
      respuesta: ['v = ', neg('2 m/s')] },
    { nivel: 2, titulo: 'El ducto de un aula',
      enunciado: ['Un ducto de 0,25 m² de sección renueva los 60 m³ de aire de un aula en 10 minutos. ¿Con qué rapidez corre el aire en el ducto?'],
      datos: [D.caudal, 'Caudal: Q = volumen / tiempo', D.min],
      solucion: [
        { texto: 'El caudal: 60 m³ en 600 s.', ecuacion: ['Q = ', frac('60', '600'), ' = 0,1 m³/s'] },
        { texto: 'Se divide entre el área:', ecuacion: ['v = ', frac('0,1', '0,25'), ' = ', neg('0,4 m/s')] },
      ],
      respuesta: ['v = ', neg('0,4 m/s')] },
    { nivel: 2, titulo: 'La presión en el estrechamiento',
      figura: tubo({ a1: 3, a2: 1, v1: '2 m/s', v2: '6 m/s', l1: 18, l2: 50, }),
      enunciado: ['En un tubo horizontal, el agua va a 2 m/s con 150 kPa y en un tramo angosto va a 6 m/s. ¿Qué presión tiene el agua en el tramo angosto?'],
      datos: [D.bernoulli, D.agua, D.kpa],
      solucion: [
        { texto: 'La presión baja lo que sube ½ · ρ · v², con ½ · 1000 = 500:', ecuacion: ['500 · (36 − 4) = 16 000 Pa', SEP, '16 000 Pa = 16 kPa'] },
        { texto: 'Se resta:', ecuacion: [P2, ' = 150 − 16 = ', cP('134 kPa')] },
      ],
      respuesta: [P2, ' = ', cP('134 kPa')] },
    { nivel: 2, titulo: 'La altura desde el chorro',
      figura: FIG({ escena: 'tanque', alto: 2.5, h: 1.8, texto: 'h = ?', textoV: 'v = 6 m/s' }),
      enunciado: ['El chorro de un agujero de un tanque abierto sale a 6 m/s. ¿A qué profundidad bajo la superficie está el agujero?'],
      datos: [D.torricelli, D.g],
      solucion: [
        { texto: 'Se eleva al cuadrado para quitar la raíz:', ecuacion: ['36 = 2 · 10 · ', HH] },
        { texto: 'Se despeja:', ecuacion: [HH, ' = ', frac('36', '20'), ' = ', cH('1,8 m')] },
      ],
      respuesta: [HH, ' = ', cH('1,8 m')] },
    // Nivel 3: correctas en D, E, A, B y C (por su valor).
    { nivel: 3, titulo: 'Diámetros y presión',
      figura: tubo({ a1: 4, a2: 1, v1: '1 m/s', v2: 'v = ?', l1: 16, l2: 40, }),
      enunciado: ['Un tubo horizontal de riego pasa de 6 cm a 3 cm de diámetro. En el ancho, el agua va a 1 m/s con 120 kPa. ¿Qué presión hay en el angosto?'],
      alternativas: ['127,5 kPa', '118,5 kPa', '120 kPa', '112,5 kPa', '105 kPa'],
      datos: [D.continuidad, D.circulo, D.radio, D.bernoulli, D.agua, D.kpa],
      solucion: [
        { texto: 'Con la mitad del diámetro, la cuarta parte del área: el agua va a 4 m/s. La presión baja, con ½ · 1000 = 500:', ecuacion: ['500 · (16 − 1) = 7500 Pa', SEP, '7500 Pa = 7,5 kPa'] },
        { texto: 'Se resta:', ecuacion: [P2, ' = 120 − 7,5 = ', cP('112,5 kPa')] },
        { texto: '127,5 kPa suma en vez de restar; 118,5 kPa usa la razón de diámetros, sin el cuadrado; 120 kPa cree que no cambia; 105 kPa olvida el ½.' },
      ],
      respuesta: [P2, ' = ', cP('112,5 kPa')] },
    { nivel: 3, titulo: 'La rapidez desde las presiones',
      figura: tubo({ a1: 2, a2: 1, v1: 'v₁ = ?', v2: 'v₂ = ?' }),
      enunciado: ['Un tubo horizontal se angosta a la mitad del área, y la presión baja 6000 Pa de un tramo al otro. ¿Con qué rapidez va el agua en el tramo angosto?'],
      alternativas: ['2 m/s', '3,5 m/s', '6 m/s', '2,8 m/s', '4 m/s'],
      datos: [D.continuidad, D.bernoulli, D.agua],
      solucion: [
        { texto: 'Por continuidad, en lo angosto va al doble: v₂ = 2 · v₁. Bernoulli a la misma altura, con ½ · 1000 = 500:', ecuacion: ['6000 = 500 · (4 · v₁² − v₁²)', SEP, 'v₁² = 4'] },
        { texto: 'Así v₁ = 2 m/s, y en lo angosto:', ecuacion: [V2, ' = 2 · 2 = ', neg('4 m/s')] },
        { texto: '2 m/s es la del tramo ancho; 3,5 m/s olvida la continuidad (√12); 6 m/s olvida el ½; 2,8 m/s usa √8.' },
      ],
      respuesta: [V2, ' = ', neg('4 m/s')] },
    { nivel: 3, titulo: 'Hasta dónde llega el chorro',
      figura: FIG({ escena: 'tanque', alto: 2.5, h: 1.25, texto: 'h = 1,25 m', textoV: 'v' }),
      enunciado: ['Un tanque abierto tiene un agujero 1,25 m bajo la superficie del agua y 0,8 m sobre el piso. ¿A qué distancia del tanque cae el chorro?'],
      alternativas: ['2 m', '2,56 m', '4 m', '1 m', '0,4 m'],
      datos: [D.torricelli, D.caida, D.g, 'Lo de lado: distancia = rapidez · tiempo'],
      solucion: [
        { texto: 'Sale de lado con v = √(2 · 10 · 1,25) = 5 m/s. Cae 0,8 m en:', ecuacion: ['t = ', raiz('2 · 0,8 / 10'), ' = 0,4 s'] },
        { texto: 'En ese tiempo avanza:', ecuacion: ['5 · 0,4 = ', neg('2 m')] },
        { texto: '2,56 m mide la rapidez con 2,05 m; 4 m multiplica por 0,8; 1 m usa 0,2 s; 0,4 m es el tiempo.' },
      ],
      respuesta: [neg('2 m'), ' del tanque'] },
    { nivel: 3, titulo: 'El tiempo para llenar un tanque',
      enunciado: ['Un tubo de 2 cm de diámetro lleva agua a 2 m/s. ¿Cuánto tarda en llenar un tanque de 0,628 m³?'],
      alternativas: ['3140 s', '1000 s', '250 s', '2000 s', '0,001 s'],
      datos: [D.caudal, D.circulo, D.radio, D.pi, 'Caudal: Q = volumen / tiempo'],
      solucion: [
        { texto: 'El área es 3,14 · 0,01² = 0,000314 m²; el caudal, 0,000314 · 2 = 0,000628 m³/s.' },
        { texto: 'Volumen entre caudal:', ecuacion: ['t = ', frac('0,628', '0,000628'), ' = ', neg('1000 s')] },
        { texto: '3140 s olvida π; 250 s usa el diámetro como radio; 2000 s olvida la rapidez; 0,001 s divide al revés.' },
      ],
      respuesta: ['t = ', neg('1000 s')] },
    { nivel: 3, titulo: 'Un tubo que baja',
      enunciado: ['Un tubo baja 1 m mientras se angosta: el agua pasa de 1 m/s a 2 m/s. Arriba la presión es 100 kPa. ¿Cuánto vale abajo, en el tramo angosto?'],
      alternativas: ['98,5 kPa', '111,5 kPa', '108,5 kPa', '88,5 kPa', '101,5 kPa'],
      datos: [D.bernoulli, D.agua, D.g, D.kpa],
      solucion: [
        { texto: 'Al bajar 1 m, el agua gana presión por la altura; al acelerar, la pierde por la rapidez:', ecuacion: ['ρ · g · ', HH, ' = 1000 · 10 · 1 = 10 000 Pa', SEP, '½ · 1000 · (4 − 1) = 1500 Pa'] },
        { texto: 'En kPa:', ecuacion: [P2, ' = 100 + 10 − 1,5 = ', cP('108,5 kPa')] },
        { texto: '98,5 kPa olvida la altura; 111,5 kPa suma la rapidez; 88,5 kPa resta la altura; 101,5 kPa olvida la altura y además suma la rapidez. «Más rápido, menos presión» solo vale a la misma altura.' },
      ],
      respuesta: [P2, ' = ', cP('108,5 kPa')] },
  ];

  // Así se resuelve y Ahora tú: continuidad con diámetros (San Marcos 2025-II), la caída de presión a la misma altura
  // (San Marcos 2027-I) y el chorro de un tanque (San Marcos 2026-I).
  function casoBernoulli(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const [d1, d2] = r.de(resuelto ? [[4, 2], [6, 3]] : [[8, 4], [6, 2], [9, 3], [10, 5]]), v1 = r.de(resuelto ? [0.5, 1.5] : [0.5, 1.5, 2]);
      const q = d1 / d2, v2 = v1 * q * q;
      return { tipo, d1, d2, v1, q, v2 };
    });
    if (tipo === 1) return elegir(() => {
      const v1 = r.de(resuelto ? [1, 3] : [1, 2, 3]), v2 = r.de(resuelto ? [4, 5] : [4, 6, 8]);
      const dp = 500 * (v2 * v2 - v1 * v1);
      // El que no resta el tramo ancho (500 · v₂²) queda a más del 2 % de la correcta (lecciones e10-e11, 15).
      return v2 > v1 && v1 * v1 >= 0.03 * (v2 * v2 - v1 * v1) && distintos(v => f(v), dp, 500 * (v2 - v1), 1000 * (v2 * v2 - v1 * v1), 500 * v2 * v2) && { tipo, v1, v2, dp };
    });
    const [h, v] = r.de(resuelto ? [[0.2, 2], [1.8, 6]] : [[0.45, 3], [0.8, 4], [1.25, 5], [2.45, 7], [3.2, 8]]);
    return { tipo, h, v };
  }

  const bernoulli = {
    id: 'bernoulli',
    titulo: 'Caudal y Bernoulli',
    pregunta: '¿Por qué el chorro sale más rápido si tapas la manguera con el dedo?',
    temas: ['Caudal, continuidad y Bernoulli (solo San Marcos)'],
    pieza: 'fis-fluidos',
    aprendizaje: 'En un tubo lleno el caudal no cambia: A·v constante. A la misma altura, donde el agua va más rápido la presión es menor.',
    actividad: 'Tapar la salida de una manguera con el dedo y medir la rapidez del chorro.',
    lee: {
      tarjetas: [
        { titulo: 'Lo que pasa por segundo', texto: ['Por una manguera corre agua. El caudal, Q, dice cuánto volumen pasa por un punto en cada segundo: en litros por segundo o en m³ por segundo. Si la manguera está llena y no se escapa nada, el agua que entra en un segundo es la que sale.'],
          dibujo: chorro(0.2, 2, { sinV: true }) },
        { titulo: 'Área y rapidez', texto: ['En un segundo, el agua avanza un tramo tan largo como su rapidez, v. Ese tramo, por el área A del tubo, es el volumen que pasó en ese segundo.'],
          ecuacion: ['Q = A · v'] },
        { titulo: 'Qué mirar al jugar', texto: ['Tapa parte de la salida con el dedo y abre más o menos el caño. Mira con qué rapidez sale el chorro.'] },
      ],
    },
    ejemplos: EJEMPLOS_BERNOULLI,
    juega: {
      pieza: 'fis-fluidos',
      consigna: 'Riegas el jardín con una manguera. El caño da cierto caudal, y con el dedo achicas la salida.',
      mision: {
        texto: 'Haz que el chorro salga a 8 m/s.',
        logrado: val => Math.abs(vChorro(val) - 8) < 1e-9,
        bien: 'Listo: la misma agua por segundo, por una salida más chica, tiene que ir más rápido.',
        pista: 'Achica la salida o abre más el caño.',
      },
      voz: '¿Qué pasa con la rapidez si la salida se achica?',
      leyenda: [
        { s: 'Q', t: 'caudal: volumen que pasa cada segundo' },
        { s: 'A', t: 'área de la salida que deja el dedo' },
        { s: 'v', t: 'rapidez del chorro' },
      ],
      controles: [
        { id: 'Q', etiqueta: 'Caño, Q', opciones: [{ valor: 0.2, texto: '0,2 L/s' }, { valor: 0.4, texto: '0,4 L/s' }], inicio: 0.2 },
        { id: 'A', etiqueta: 'Salida, A', opciones: [{ valor: 2, texto: '2 cm²' }, { valor: 1, texto: '1 cm²' }, { valor: 0.5, texto: '0,5 cm²' }, { valor: 0.25, texto: '0,25 cm²' }], inicio: 2 },
      ],
      dibujo: val => chorro(val.Q, val.A),
      lectura: val => [`${f(val.Q)} L/s por ${f(val.A)} cm²: sale a ${f(vChorro(val))} m/s`],
      minimo: 3,
    },
    predice: {
      pregunta: 'El agua corre por un tubo horizontal que pasa a un tramo con la mitad del área. En el tramo angosto, ¿la presión del agua es mayor, igual o menor que en el ancho?',
      datos: ['El tubo está lleno y no se escapa agua', 'Los dos tramos están a la misma altura', 'No hay bombas ni rozamiento'],
      opciones: [
        { id: 'c', texto: 'Menor', correcta: true },
        { id: 'mayor', texto: 'Mayor: el agua va más apretada', error: 'BE-APRIETA',
          siFuera: 'Es cierto que el tubo se angosta. Pero el agua no se amontona: se acelera, y para empujarla hacia adelante la presión de atrás tiene que ser mayor que la de adelante.' },
        { id: 'igual', texto: 'Igual: pasa el mismo caudal', error: 'BE-IGUAL',
          siFuera: 'Es cierto que el caudal es el mismo en los dos tramos. Pero en el angosto el agua va más rápido, y esa rapidez la ganó porque atrás la empujaba una presión mayor.' },
      ],
      dibujo: tubo({ v1: '1 m/s' }),
      revelar: tubo({ v1: '1 m/s', v2: '2 m/s', tubitos: [90, 75], rotulos: ['P₁', 'P₂'] }),
      coincide: 'Coincide: en lo angosto el agua va al doble de rápido, y su presión es menor. El tubito de ese tramo queda más bajo.',
    },
    mira: {
      haz: ['Pasa al tramo angosto', 'Pon un tubito en cada tramo', 'Calcula cuánta presión se pierde', 'Mide la diferencia de altura', 'Abre un agujero en un tanque'],
      pieza: 'fis-fluidos',
      datos: { pasos: [
        { escena: 'tubo', a1: 2, a2: 1, v1: { largo: 20, texto: '1 m/s' } },
        { escena: 'tubo', a1: 2, a2: 1, v1: { largo: 20, texto: '1 m/s' }, v2: { largo: 40, texto: '2 m/s' } },
        { escena: 'tubo', a1: 2, a2: 1, v1: { largo: 20, texto: '1 m/s' }, v2: { largo: 40, texto: '2 m/s' }, tubitos: [90, 75], rotulos: ['P₁', 'P₂'] },
        { escena: 'tubo', a1: 2, a2: 1, v1: { largo: 20, texto: '1 m/s' }, v2: { largo: 40, texto: '2 m/s' }, tubitos: [90, 75], rotulos: ['P₁', 'P₂'] },
        { escena: 'tubo', a1: 2, a2: 1, v1: { largo: 20, texto: '1 m/s' }, v2: { largo: 40, texto: '2 m/s' }, tubitos: [90, 75], rotulos: ['', '15 cm más bajo'] },
        { escena: 'tanque', alto: 2, h: 1.25, texto: 'h = 1,25 m', textoV: 'v = 5 m/s' },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El tubo está lleno: en cada segundo, el volumen que pasa por el tramo ancho es el que pasa por el angosto.', ecuacion: ['Q = ', sub('A', '1'), ' · ', V1, ' = ', sub('A', '2'), ' · ', V2] },
        { estado: { paso: 1 }, texto: 'Con la mitad del área, el agua tiene que ir al doble de rapidez: de 1 m/s a 2 m/s.', ecuacion: [V2, ' = 2 · 1 = 2 m/s'] },
        { estado: { paso: 2 }, texto: 'Para acelerar, el agua necesita que la empujen desde atrás: la presión en el tramo ancho tiene que ser mayor que en el angosto. Lo cuenta la ecuación de Bernoulli.', ecuacion: [PP, ' + ½ · ρ · v² + ρ · g · ', HH, ' = constante'] },
        { estado: { paso: 3 }, texto: 'A la misma altura, lo que el agua gana en ½ · ρ · v² lo pierde en presión. La mitad de 1000 es 500:', ecuacion: [P1, ' − ', P2, ' = 500 · (4 − 1) = 1500 Pa'] },
        { estado: { paso: 4 }, texto: 'Los tubitos lo muestran: el del tramo angosto queda 15 cm más bajo, lo que sostienen 1500 Pa de agua.', ecuacion: [frac('1500', '1000 · 10'), ' = 0,15 m'] },
        { estado: { paso: 5 }, texto: 'Un tanque abierto tiene un agujero 1,25 m bajo la superficie; el aire aprieta igual arriba y en el agujero. Lo que el agua baja en ρ · g · h lo gana en ½ · ρ · v².', ecuacion: ['½ · v² = g · ', HH, SEP, 'v = √(2 · g · ', HH, ')', SEP, 'v = √(2 · 10 · 1,25) = 5 m/s'] },
      ],
    },
    regla: {
      texto: 'Continuidad: en un tubo lleno, el caudal no cambia, y en lo angosto el líquido va más rápido. Bernoulli: la presión más ½ · ρ · v² más ρ · g · h no cambia a lo largo del flujo; a la misma altura, donde va más rápido, la presión es menor. Un chorro por un agujero sale como si cayera desde esa altura.',
      ecuacion: [sub('A', '1'), ' · ', V1, ' = ', sub('A', '2'), ' · ', V2, SEP, PP, ' + ½ · ρ · v² + ρ · g · ', HH, ' ', '= constante', SEP, 'v = √(2 · g · ', HH, ')'],
      condicion: 'el flujo es estacionario (en cada punto, la rapidez no cambia con el tiempo), el tubo va lleno, el líquido no se comprime y no hay rozamiento ni bombas entre los puntos; para comparar solo presión y rapidez, están a la misma altura.',
      voz: 'Lo angosto acelera el agua; a la misma altura, más rápido es menos presión.',
      dibujo: FIG({ escena: 'tubo', a1: 2, a2: 1, v1: { largo: 20, texto: '1 m/s' }, v2: { largo: 40, texto: '2 m/s' }, tubitos: [90, 75], rotulos: ['P₁', 'P₂'] }),
    },
    mundo: {
      hecho: 'El carburador jala la gasolina con aire que corre rápido',
      parrafos: [
        'En un motor a gasolina con carburador, el aire que entra al motor pasa por un tubo que se angosta en un tramo, llamado venturi. En la parte más angosta hay un agujerito por donde sale la gasolina.',
        ['Por el tramo angosto tiene que pasar el mismo aire en cada segundo:',
          { linea: [sub('A', '1'), ' · ', V1, ' = ', sub('A', '2'), ' · ', V2] },
          'Por eso el aire corre más rápido en el angostamiento. Ahí su presión baja, y la gasolina sale por el agujerito y se mezcla con el aire.'],
      ],
      pregunta: {
        texto: 'En el venturi de un carburador, el aire pasa de un tubo de 12 cm² a un angostamiento de 3 cm². Si entra a 10 m/s, ¿con qué rapidez pasa por el angostamiento?',
        opciones: [
          { id: 'c', texto: '40 m/s', correcta: true },
          { id: 'igual', texto: '10 m/s: es el mismo aire', error: 'BE-IGUAL',
            siFuera: 'Es cierto que pasa el mismo aire en cada segundo. Pero por un área cuatro veces menor solo cabe si va cuatro veces más rápido.' },
          { id: 'cuarto', texto: '2,5 m/s', error: 'BE-INV',
            siFuera: 'Es cierto que la rapidez cambia tantas veces como el área. Pero al revés: menos área, más rapidez.' },
          { id: 'dieciseis', texto: '160 m/s', error: 'BE-DIAMETRO',
            siFuera: 'Es cierto que la rapidez crece. Pero los datos ya son áreas, no diámetros: la razón 4 se usa sin elevarla al cuadrado.' },
        ],
        porque: 'El caudal A · v es el mismo en todo el tubo: con la cuarta parte del área, la rapidez es cuatro veces mayor: 40 m/s.',
      },
      fuente: 'Encyclopaedia Britannica, «Venturi tube» (el carburador de automóvil como ejemplo) y «Venturi effect».',
    },
    resuelve: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm + 900), q = casoBernoulli(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un tubo de ${f(q.d1)} cm de diámetro se angosta a ${f(q.d2)} cm. Si el agua entra a ${f(q.v1)} m/s, ¿con qué rapidez va en el tramo angosto?`],
            datos: [D.continuidad, D.circulo, D.radio],
            dibujo: tubo({ a1: q.q * q.q, a2: 1, v1: `${f(q.v1)} m/s`, l1: 16, v2: 'v = ?', l2: 40 }),
            pasos: [
              { tipo: 'pide', texto: ['Piden la rapidez ', V2, ' en el tramo angosto.'] },
              { tipo: 'datos', texto: `Los diámetros, ${f(q.d1)} cm y ${f(q.d2)} cm, y la rapidez de entrada, ${f(q.v1)} m/s.` },
              { tipo: 'regla', texto: 'El caudal no cambia, y el área va con el diámetro al cuadrado.', ecuacion: D.continuidad.slice(1) },
              { tipo: 'cuentas', texto: `El diámetro baja ${f(q.q)} veces; el área, ${f(q.q * q.q)} veces; la rapidez sube ${f(q.q * q.q)} veces:`, ecuacion: [V2, ` = ${f(q.v1)} · ${f(q.q * q.q)} = `, neg(`${f(q.v2)} m/s`)] },
              { tipo: 'sentido', texto: 'Más rápido en lo angosto, y no solo el doble: el área manda.' },
            ],
            respuesta: [V2, ' = ', neg(`${f(q.v2)} m/s`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`En un tubo horizontal, el agua pasa de ${f(q.v1)} m/s en un tramo ancho a ${f(q.v2)} m/s en uno angosto. ¿Cuánto menor es la presión en el angosto?`],
            datos: [D.bernoulli, D.agua],
            dibujo: tubo({ v1: `${f(q.v1)} m/s`, l1: 18, v2: `${f(q.v2)} m/s`, l2: 44 }),
            pasos: [
              { tipo: 'pide', texto: ['Piden la diferencia de presión ', P1, ' − ', P2, '.'] },
              { tipo: 'datos', texto: `Las rapideces, ${f(q.v1)} m/s y ${f(q.v2)} m/s, a la misma altura.` },
              { tipo: 'regla', texto: 'A la misma altura, el término ρ · g · h es igual en los dos tramos y se va:', ecuacion: [P1, ' + ½ · ρ · ', sub('v', '1'), '² = ', P2, ' + ½ · ρ · ', sub('v', '2'), '²'] },
              { tipo: 'cuentas', texto: 'Se despeja la diferencia, con ½ · 1000 = 500:', ecuacion: [P1, ' − ', P2, ` = 500 · (${f(q.v2 * q.v2)} − ${f(q.v1 * q.v1)}) = `, cP(`${f(q.dp)} Pa`)] },
              { tipo: 'sentido', texto: 'Positiva: atrás, en lo ancho, la presión es mayor, y por eso el agua se acelera.' },
            ],
            respuesta: [cP(`${f(q.dp)} Pa`), ' menos'],
          };
        }
        return {
          enunciado: [`Un tanque abierto tiene un agujero chico ${f(q.h)} m bajo la superficie del agua. ¿Con qué rapidez sale el chorro?`],
          datos: [D.torricelli, D.g],
          dibujo: FIG({ escena: 'tanque', alto: q.h > 1.5 ? 2.5 : 2, h: q.h, texto: `h = ${f(q.h)} m`, textoV: 'v = ?' }),
          pasos: [
            { tipo: 'pide', texto: 'Piden la rapidez del chorro, v.' },
            { tipo: 'datos', texto: `La profundidad del agujero, ${f(q.h)} m, medida desde la superficie.` },
            { tipo: 'regla', texto: 'Bernoulli entre la superficie, casi quieta, y el chorro, los dos al aire, da:', ecuacion: ['v = ', raiz(['2 · g · ', HH])] },
            { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: ['v = ', raiz(`2 · 10 · ${f(q.h)}`), ' = ', raiz(f(20 * q.h)), ' = ', neg(`${f(q.v)} m/s`)] },
            { tipo: 'sentido', texto: 'Es la rapidez de algo que cae libre desde esa altura: el agua de arriba baja y empuja.' },
          ],
          respuesta: ['v = ', neg(`${f(q.v)} m/s`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-fluidos',
      generar(sm) {
        const r = azar(sm), q = casoBernoulli((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Una tubería de ${f(q.d1)} cm de diámetro se angosta a ${f(q.d2)} cm. Si el agua entra a ${f(q.v1)} m/s, ¿con qué rapidez sale por el tramo angosto?`],
            datos: [D.continuidad, D.circulo, D.radio],
            opciones: opciones(q.v2, [
              { id: 'diam', valor: q.v1 * q.q, error: 'BE-DIAMETRO', siFuera: t => `Que la rapidez crezca está bien, pero con el área, que va con el diámetro al cuadrado. Con el diámetro sale ${t}.` },
              { id: 'inv', valor: q.v1 / (q.q * q.q), error: 'BE-INV', siFuera: t => `Elevar al cuadrado está bien, pero en lo angosto el agua va más rápido, no más lento. Al revés sale ${t}.` },
              { id: 'igual', valor: q.v1, error: 'BE-IGUAL', siFuera: t => `Que el caudal no cambie está bien, pero lo que se conserva es A · v, no la rapidez. ${t} es la de entrada.` },
            ], v => `${f(v, 2)} m/s`),
            solucion: { texto: `El área baja (${f(q.d1)}/${f(q.d2)})² = ${f(q.q * q.q)} veces:`, ecuacion: [V2, ` = ${f(q.v1)} · ${f(q.q * q.q)} = `, neg(`${f(q.v2)} m/s`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`En una tubería horizontal, el agua va a ${f(q.v1)} m/s en un tramo y a ${f(q.v2)} m/s en otro más angosto. ¿Cuánto menor es la presión en el angosto?`],
            datos: [D.bernoulli, D.agua],
            opciones: opciones(q.dp, [
              { id: 'sin-cuad', valor: 500 * (q.v2 - q.v1), error: 'BE-SIN-CUADRADO', siFuera: t => `Usar ½ · ρ está bien, pero con las rapideces al cuadrado. Sin elevarlas sale ${t}.` },
              { id: 'sin-medio', valor: 1000 * (q.v2 * q.v2 - q.v1 * q.v1), error: 'BE-SIN-MEDIO', siFuera: t => `Restar los cuadrados está bien, pero el término es ½ · ρ · v². Sin el ½ sale ${t}.` },
              { id: 'solo2', valor: 500 * q.v2 * q.v2, error: 'BE-SOLO-V2', siFuera: t => `El término del tramo angosto está bien, pero en el ancho el agua ya se movía: hay que restar el suyo. Sin restarlo sale ${t}.` },
            ], v => `${f(v)} Pa`),
            solucion: { texto: 'A la misma altura, lo que sube ½ · ρ · v² baja la presión:', ecuacion: [P1, ' − ', P2, ` = 500 · (${f(q.v2 * q.v2)} − ${f(q.v1 * q.v1)}) = `, cP(`${f(q.dp)} Pa`)] },
          };
        }
        return {
          pregunta: [`Un bidón abierto tiene un agujero chico ${f(q.h)} m bajo la superficie del agua. ¿Con qué rapidez sale el chorro?`],
          datos: [D.torricelli, D.g],
          opciones: opciones(q.v, [
            { id: 'sin-2', valor: Math.sqrt(10 * q.h), error: 'BE-SIN-2', siFuera: t => `Sacar la raíz de g · h está bien encaminado, pero la fórmula lleva un 2 adentro. Sin él sale ${t}.` },
            { id: 'sin-raiz', valor: 20 * q.h, error: 'BE-SIN-RAIZ', siFuera: t => `Calcular 2 · g · h está bien, pero falta sacar la raíz. Sin ella sale ${t}.` },
            { id: 'sin-g', valor: Math.sqrt(2 * q.h), error: 'FL-SIN-G', siFuera: t => `La raíz y el 2 están bien, pero falta g. Sin g sale ${t}.` },
          ], v => `${f(v, 2)} m/s`),
          solucion: { texto: 'Con la profundidad del agujero:', ecuacion: ['v = ', raiz(`2 · 10 · ${f(q.h)}`), ' = ', neg(`${f(q.v)} m/s`)] },
        };
      },
    },
  };

  // ---------- Glosario de la unidad (de 2 a 4 términos por idea; cada uno en la primera idea que lo usa) ----------
  // Ningún `simple` ni ejemplo dice lo que responde una Predice (la arena con el ladrillo de canto, la forma del
  // recipiente, el ancho de las ramas, el recorrido del émbolo, el empuje de dos bloques iguales, la presión en lo
  // angosto). «Dinamómetro» ya está en Dinámica y «área» y «volumen» en Magnitudes.
  const GLOSARIO = [
    { termino: 'presión', simbolo: 'P', medida: 'Pa', formas: ['presión', 'presiones'],
      def: 'Fuerza que aprieta una superficie, repartida en cada unidad de área: P = F / A.',
      simple: 'Cuánta fuerza le toca a cada pedazo de una superficie.',
      ejemplos: ['Una caja de 300 N sobre 0,5 m²: P = 600 Pa.', 'La del aire que inflas en una llanta de bicicleta.', 'La que sientes en los oídos al bucear.'],
      ver: ['pascal', 'densidad'] },
    { termino: 'pascal', simbolo: 'Pa', formas: ['pascal', 'pascales'],
      def: 'Unidad de presión: un newton repartido sobre un metro cuadrado. 1 kPa son 1000 Pa.',
      simple: 'La unidad de presión: un newton en cada metro cuadrado.',
      ejemplos: ['1 Pa = 1 N/m².', '1 kPa = 1000 Pa.', 'El aire de Lima aprieta unos 100 kPa.'],
      ver: ['presión'] },
    { termino: 'densidad', simbolo: 'ρ', medida: 'kg/m³', formas: ['densidad', 'densidades'],
      def: 'Masa que hay en cada unidad de volumen de una sustancia: ρ = m / V.',
      simple: 'Cuánta masa hay en cada litro o en cada m³ de una sustancia.',
      ejemplos: ['Agua: 1000 kg/m³, o 1 g/cm³.', 'Aceite: unos 800 kg/m³.', 'Mercurio: 13 600 kg/m³.'],
      ver: ['peso específico'] },
    { termino: 'peso específico', simbolo: 'γ', medida: 'N/m³', formas: ['peso específico', 'pesos específicos'],
      def: 'Peso de cada unidad de volumen de una sustancia: γ = ρ · g.',
      simple: 'Cuánto pesa cada metro cúbico de una sustancia.',
      ejemplos: ['Agua: 10 000 N/m³, con g = 10 m/s².', 'Aceite: unos 8000 N/m³.', 'Se confunde con la densidad, que usa la masa.'],
      ver: ['densidad'] },
    { termino: 'presión hidrostática', formas: ['presión hidrostática', 'presiones hidrostáticas'],
      def: 'La que hace un líquido quieto por el peso del líquido que hay encima: ρ · g · h.',
      simple: 'La que pone un líquido quieto con el peso del que tiene encima.',
      ejemplos: ['A 3 m bajo el agua: 1000 · 10 · 3 = 30 000 Pa.', 'La que aprieta los oídos al bucear.', 'La que empuja la pared de un tanque.'],
      ver: ['presión manométrica'] },
    { termino: 'presión atmosférica', simbolo: 'P₀', medida: 'kPa', formas: ['presión atmosférica', 'presiones atmosféricas'],
      def: 'La que hace el aire sobre todo lo que toca, por el peso del aire de encima.',
      simple: 'Lo que aprieta el aire de encima sobre todo lo que toca.',
      ejemplos: ['Unos 100 kPa en Lima.', 'Unos 63 kPa en Juliaca, 0,62 atm.', 'Más arriba hay menos aire encima, y es menor.'],
      ver: ['barómetro'] },
    { termino: 'presión manométrica', simbolo: 'P_man', formas: ['presión manométrica', 'presiones manométricas'],
      def: 'Lo que una presión pasa de la del aire: P − P₀. En un líquido, ρ · g · h.',
      simple: 'Lo que una presión tiene de más sobre la del aire.',
      ejemplos: ['Una llanta inflada a 200 kPa en Lima: 100 kPa de manométrica.', 'Lo que marca el reloj de un balón de gas.', 'Bajo 2 m de agua: 20 kPa.'],
      ver: ['presión absoluta'] },
    { termino: 'presión absoluta', formas: ['presión absoluta', 'presiones absolutas'],
      def: 'Toda la presión, contada desde el vacío: la del aire más la manométrica.',
      simple: 'Toda la presión, contando también la del aire.',
      ejemplos: ['En Lima, bajo 2 m de agua: 100 + 20 = 120 kPa.', 'En el vacío vale 0.', 'Al aire libre, es la atmosférica.'],
      ver: ['presión manométrica'] },
    { termino: 'vasos comunicantes', formas: ['vasos comunicantes'],
      def: 'Recipientes unidos por abajo, por donde un mismo líquido pasa de uno a otro.',
      simple: 'Recipientes unidos por abajo, por donde el líquido pasa.',
      ejemplos: ['La manguera de nivel del albañil.', 'Un tubo en U.', 'El tanque de la casa y el caño, unidos por la tubería.'],
      ver: ['manómetro'] },
    { termino: 'manómetro', formas: ['manómetro', 'manómetros'],
      def: 'Aparato que mide la presión de un gas; el de tubo en U la compara con una columna de líquido.',
      simple: 'Aparato que mide la presión de un gas.',
      ejemplos: ['Un tubo en U con mercurio unido a un balón de gas.', 'El reloj de una bomba de inflar llantas.', 'El del balón de gas de la cocina.'],
      ver: ['barómetro', 'presión manométrica'] },
    { termino: 'barómetro', formas: ['barómetro', 'barómetros'],
      def: 'Aparato que mide la presión del aire; el de Torricelli usa la altura de una columna de mercurio.',
      simple: 'Aparato que mide cuánto aprieta el aire.',
      ejemplos: ['El tubo de Torricelli, con mercurio.', 'En Lima, su columna mide unos 76 cm.', 'Muchos celulares traen uno chiquito.'],
      ver: ['presión atmosférica'] },
    { termino: 'émbolo', formas: ['émbolo', 'émbolos'],
      def: 'Pieza que se desliza dentro de un cilindro, ajustada, sin dejar escapar el líquido.',
      simple: 'Una tapa que se desliza dentro de un tubo sin dejar escapar nada.',
      ejemplos: ['El de una jeringa.', 'Los dos del elevador de un taller.', 'El que empuja el líquido de frenos.'],
      ver: ['prensa hidráulica'] },
    { termino: 'principio de Pascal', formas: ['principio de Pascal'],
      def: 'Un aumento de presión en un líquido encerrado llega igual a todos sus puntos.',
      simple: 'Lo que aprietas en un líquido encerrado se siente igual en todo él.',
      ejemplos: ['Aprietas una bolsa de agua cerrada y sale igual por todos sus huecos.', 'Los frenos de un auto.', 'Una jeringa que empuja a otra por una manguera.'],
      ver: ['prensa hidráulica'] },
    { termino: 'prensa hidráulica', formas: ['prensa hidráulica', 'prensas hidráulicas', 'prensa', 'prensas'],
      def: 'Máquina con dos émbolos de distinta área y un líquido encerrado, que multiplica la fuerza.',
      simple: 'Máquina con un líquido encerrado que deja levantar mucho con poco.',
      ejemplos: ['La gata hidráulica para cambiar una llanta.', 'El elevador de autos de un taller.', 'Las máquinas que aplastan chatarra.'],
      ver: ['émbolo'] },
    { termino: 'empuje', simbolo: 'E', medida: 'N', formas: ['empuje', 'empujes'],
      def: 'Fuerza hacia arriba que hace un líquido o un gas sobre lo que está dentro de él.',
      simple: 'La fuerza hacia arriba que hace el agua sobre lo que metes en ella.',
      ejemplos: ['Una piedra parece más liviana dentro del agua.', 'Una balsa de totora se sostiene en el Titicaca.', 'Un globo de helio sube porque el aire lo empuja.'],
      ver: ['principio de Arquímedes'] },
    { termino: 'principio de Arquímedes', formas: ['principio de Arquímedes'],
      def: 'Un cuerpo dentro de un fluido recibe un empuje hacia arriba igual al peso del fluido que desaloja.',
      simple: 'La regla que dice cuánto empuje recibe lo que se mete en un líquido.',
      ejemplos: ['Explica por qué flota un barco de hierro.', 'Sirve para medir el volumen de una piedra.', 'Lo usan los submarinos al llenar o vaciar sus tanques.'],
      ver: ['empuje'] },
    { termino: 'desalojar', formas: ['desalojar', 'desaloja', 'desalojan', 'desalojado', 'desalojada', 'desalojó'],
      def: 'Quitarle su lugar a un fluido: lo que entra en un líquido ocupa el volumen que era suyo.',
      simple: 'Quitarle su lugar al agua al meter algo en ella.',
      ejemplos: ['Al entrar a la tina, el agua sube.', 'Una piedra de 2 L desaloja 2 L de agua.', 'Un barco desaloja agua con la parte hundida del casco.'],
      ver: ['empuje'] },
    { termino: 'caudal', simbolo: 'Q', medida: 'm³/s', formas: ['caudal', 'caudales'],
      def: 'Volumen de fluido que pasa por una sección de un tubo en cada segundo: Q = A · v.',
      simple: 'Cuánto líquido pasa por un tubo en cada segundo.',
      ejemplos: ['Un caño que llena un balde de 10 L en 20 s da 0,5 L/s.', 'Se mide en L/s o en m³/s.', 'El caudal de un río crece en época de lluvias.'],
      ver: ['ecuación de continuidad'] },
    { termino: 'ecuación de continuidad', formas: ['ecuación de continuidad', 'continuidad'],
      def: 'En un tubo lleno, el caudal es el mismo en todas sus secciones: A₁ · v₁ = A₂ · v₂.',
      simple: 'En un tubo lleno, lo que entra cada segundo es lo que sale.',
      ejemplos: ['Con un tercio del área, el triple de rapidez.', 'Explica el chorro de la manguera tapada con el dedo.', 'Un río corre más rápido donde se angosta.'],
      ver: ['caudal', 'ecuación de Bernoulli'] },
    { termino: 'ecuación de Bernoulli', formas: ['ecuación de Bernoulli', 'principio de Bernoulli', 'Bernoulli'],
      def: 'Sin rozamiento, la suma P + ½ρv² + ρgh no cambia a lo largo de un flujo.',
      simple: 'Suma de presión, rapidez y altura de un líquido que corre.',
      ejemplos: ['Explica con qué rapidez sale el agua de un tanque con un agujero.', 'Vale para líquidos que corren sin rozamiento.', 'Si el líquido está quieto, se vuelve P = P₀ + ρ · g · h.'],
      ver: ['ecuación de continuidad'] },
  ];

  // Tabla de letras (propuesta §5): un solo significado en la unidad.
  const LETRAS = { P: 'presión (aquí no es el peso, que se escribe m · g)', P_0: 'presión del aire sobre la superficie', P_man: 'presión manométrica',
    P_1: 'presión en el primer punto', P_2: 'presión en el segundo punto', P_A: 'presión en el punto A', P_B: 'presión en el punto B',
    F: 'fuerza', F_1: 'fuerza en el émbolo chico', F_2: 'fuerza en el émbolo grande', A: 'área', A_1: 'área del émbolo o del tramo 1', A_2: 'área del émbolo o del tramo 2',
    m: 'masa', V: 'volumen', V_s: 'volumen sumergido', 'ρ': 'densidad', 'ρ_L': 'densidad del líquido', 'ρ_c': 'densidad del cuerpo', 'ρ_1': 'densidad del primer líquido',
    'ρ_2': 'densidad del segundo líquido', 'ρ_Hg': 'densidad del mercurio', g: 'aceleración de la gravedad, 10 m/s²', h: 'profundidad o altura de una columna, en vertical',
    h_1: 'altura de la primera columna', h_2: 'altura de la segunda columna', 'γ': 'peso específico', x: 'recorrido de un émbolo', x_1: 'recorrido del émbolo chico',
    x_2: 'recorrido del émbolo grande', E: 'empuje', T: 'lo que marca el dinamómetro (aquí no es tensión de una cuerda ni temperatura)', Q: 'caudal', v: 'rapidez',
    v_1: 'rapidez en el tramo 1', v_2: 'rapidez en el tramo 2', t: 'tiempo', D: 'diámetro', r: 'radio', y: 'altura de caída' };

  // ---------- Laboratorio (juego libre, sin preguntas) ----------
  const P_BUZO = val => val.p0 + val.rho * G * val.h / 1000;
  const guardado = (val, gs, claves) => gs.some(g => claves.every(cl => g[cl] === val[cl]));
  const mesaBuzo = {
    id: 'buzo-libre', titulo: 'El buzo en dos lugares', pieza: 'fis-fluidos',
    consigna: 'Baja al buzo hasta 20 m, en Lima o en el Titicaca, en agua dulce o de mar. Compara la presión.',
    controles: [
      { id: 'h', etiqueta: 'Profundidad, h', color: 'c-f', min: 0, max: 20, paso: 1, inicio: 4, unidad: 'm', decimales: 0 },
      { id: 'p0', etiqueta: 'Lugar', opciones: [{ valor: 100, texto: 'Lima' }, { valor: 63, texto: 'Titicaca' }], inicio: 100 },
      { id: 'rho', etiqueta: 'Agua', opciones: [{ valor: 1000, texto: 'dulce' }, { valor: 1030, texto: 'de mar' }], inicio: 1000 },
    ],
    dibujo: val => buzo(val.p0, [{ prof: val.h, texto: `P = ${f(P_BUZO(val), 1)} kPa`, textoH: `${f(val.h)} m` }], { max: 20 }),
    lectura: val => [PP, ` = ${f(val.p0)} + ${f(val.rho * G * val.h / 1000, 1)} = ${f(P_BUZO(val), 1)} kPa`],
    invitaciones: [
      { texto: 'En Lima, con agua dulce, consigue justo 200 kPa.',
        logrado: val => val.p0 === 100 && val.rho === 1000 && Math.abs(P_BUZO(val) - 200) < 1e-9,
        bien: 'El agua puso otros 100 kPa: tantos como todo el aire de encima.' },
      { texto: 'Guarda el mismo buzo, a la misma profundidad, en Lima y en el Titicaca.',
        logrado: (val, guardados) => guardado(val, guardados, ['h', 'p0', 'rho'])
          && guardados.some(g => g.h === val.h && g.rho === val.rho && g.p0 !== val.p0),
        bien: 'El agua aprieta igual en los dos; la diferencia la pone el aire.' },
    ],
  };
  const flotaLibre = (rb, rl) => FIG({ escena: 'balde', liquido: rl > 1000 ? 2 : 1, bloques: [rb >= rl ? { sum: 1, fondo: true, rotulo: `${f(rb)} kg/m³` } : { sum: rb / rl, rotulo: `${f(rb)} kg/m³` }] });
  const mesaBloque = {
    id: 'bloque-libre', titulo: 'Un bloque de densidad libre', pieza: 'fis-fluidos',
    consigna: 'Cambia la densidad del bloque y el líquido. Mira cuánto se hunde, o si se va al fondo.',
    controles: [
      { id: 'rb', etiqueta: 'Densidad del bloque', min: 100, max: 1400, paso: 100, inicio: 300, unidad: 'kg/m³', decimales: 0 },
      { id: 'rl', etiqueta: 'Líquido', opciones: [{ valor: 1000, texto: 'agua' }, { valor: 1200, texto: 'salmuera' }], inicio: 1000 },
    ],
    dibujo: val => flotaLibre(val.rb, val.rl),
    lectura: val => (val.rb < val.rl ? [`Flota con ${f(100 * val.rb / val.rl, 1)} % hundido: ${f(val.rb)} / ${f(val.rl)}`] : val.rb === val.rl ? ['Queda entero bajo el líquido, sin subir ni bajar'] : ['Se va al fondo: es más denso que el líquido']),
    invitaciones: [
      { texto: 'Haz que el bloque flote con justo la mitad hundida.',
        logrado: val => Math.abs(val.rb / val.rl - 0.5) < 1e-9,
        bien: 'Mitad hundida: el bloque tiene la mitad de la densidad del líquido.' },
      { texto: 'Busca un bloque que se hunda en agua pero flote en salmuera.',
        logrado: (val, guardados) => val.rb > 1000 && val.rb < 1200,
        bien: 'La salmuera, más densa, da más empuje por cada litro desalojado.' },
    ],
  };

  // Mesa 3.0 (17 dic 2026): «El cubo en el tanque», en 3D. Exploración libre, sin predicciones. Un cubo de corcho,
  // madera, hielo, aluminio, hierro u oro baja despacio en un tanque de aceite, agua, agua de mar, mercurio o aceite sobre
  // agua, hasta flotar, quedar entre los dos líquidos o irse al fondo. Dónde queda, cuánto se hunde y cuánto valen E, m · g
  // y la fuerza del fondo los calcula nucleo/flotacion3d.js (regla 1). El control t es la bajada (se mueve sola); los retos
  // miran el lugar final, que no depende de t.
  const TANQUE = c => ({ cuerpo: c.cuerpo, liquido: c.liquido, lado: c.lado });
  const finalDe = v => FL.equilibrio(TANQUE(v));
  const kgm3 = x => `${f(x, 0)} kg/m³`;
  const may = n => n.charAt(0).toUpperCase() + n.slice(1);
  const FINAL = { flota: n => `${may(n)}: flota, E = m · g`, entre: n => `${may(n)}: entre los dos, E = m · g`, 'media agua': n => `${may(n)}: a media agua, E = m · g`,
    fondo: n => `${may(n)}: al fondo, E < m · g` };
  function flotaFig(v) {
    const st = FL.estado(Object.assign(TANQUE(v), { t: v.t })), e = st.final;
    const pct = f(100 * st.fraccion, 0);
    const datos = {
      tanque: { base: FL.TANQUE.base, alto: FL.TANQUE.alto }, capas: st.capas, cuerpo: st.cuerpo, lado: st.lado, z: st.z,
      E: st.E, W: st.W, N: st.N, t: st.t, toque: st.toque, quieto: st.quieto,
      textos: {
        E: `E = ${f(st.E, 1)} N`, W: `m · g = ${f(st.W, 1)} N`, N: `fondo: ${f(st.N, 1)} N`, V: `Vₛ = ${f(1000 * st.Vs, 2)} L (${pct} %)`,
        cuerpo: `Cubo de ${st.nombreCuerpo} · ${kgm3(st.rhoC)}`, capas: st.capas.map(k => `${k.nombre} · ${kgm3(k.rho)}`), final: FINAL[e.destino](st.nombreCuerpo),
      },
      alt: `Un cubo de ${st.nombreCuerpo} de ${f(100 * st.lado, 0)} cm de lado (${kgm3(st.rhoC)}) en un tanque de ${e.nombreLiquido}. `
        + `${st.quieto ? FINAL[e.destino](st.nombreCuerpo).replace(/, E [=<] m · g/, '') : 'Va bajando'}; ${pct} % hundido, empuje ${f(st.E, 1)} N y peso ${f(st.W, 1)} N`
        + `${st.N > 0 ? `; el fondo lo sostiene con ${f(st.N, 1)} N` : ''}.`,
    };
    return { datos, estado: {} };
  }
  const esCaso = (cu, li) => v => v.cuerpo === cu && v.liquido === li;
  const mesaTanque = {
    id: 'cubo-tanque', titulo: 'El cubo en el tanque', pieza: 'fis-flota-3d',
    consigna: 'Elige el cubo y el líquido: el cubo baja despacio hasta quedar quieto. Mira cuánto se hunde y gira el tanque.',
    controles: [
      { id: 'cuerpo', etiqueta: 'Cubo', opciones: FL.CUERPOS.map(c => ({ valor: c.id, texto: c.nombre })), inicio: 'madera' },
      { id: 'liquido', etiqueta: 'Líquido', opciones: FL.LIQUIDOS.map(l => ({ valor: l.id, texto: l.nombre })), inicio: 'agua' },
      { id: 'lado', etiqueta: 'Lado del cubo', min: 10, max: 20, paso: 2, inicio: 16, unidad: 'cm', decimales: 0 },
      { id: 't', etiqueta: 'Bajada', min: 0, max: 100, paso: 5, inicio: 0, unidad: '%', decimales: 0, auto: { velocidad: 25 } },
    ],
    dibujo: v => flotaFig(v),
    lectura: v => { const st = FL.estado(Object.assign(TANQUE(v), { t: v.t })); return [`${may(st.nombreCuerpo)}: `, EE, ` = ${f(st.E, 1)}\u00a0N; m · g = ${f(st.W, 1)}\u00a0N`]; },
    invitaciones: [
      { texto: 'Haz que un cubo flote con más de la mitad fuera del líquido.',
        logrado: v => { const e = finalDe(v); return e.destino === 'flota' && e.fraccion < 0.5; },
        bien: 'Flota alto: su densidad es menos de la mitad de la del líquido.', pista: 'Busca un cubo mucho menos denso que el líquido.' },
      { texto: 'Haz que el hierro flote.', logrado: v => v.cuerpo === 'hierro' && finalDe(v).destino === 'flota',
        bien: 'En mercurio el hierro flota, con 7800 / 13 600 de su volumen hundido.', pista: 'Prueba con un líquido más denso que el hierro.' },
      { texto: 'Deja un cubo quieto entre el aceite y el agua.', logrado: v => finalDe(v).destino === 'entre',
        bien: 'El hielo queda mitad en aceite y mitad en agua: 900 está justo al medio.', pista: 'Elige aceite sobre agua y un cubo que se hunda en aceite, no en agua.' },
      { texto: 'Haz que el hielo se vaya al fondo.', logrado: v => v.cuerpo === 'hielo' && finalDe(v).destino === 'fondo',
        bien: 'En aceite el hielo se hunde: 900 kg/m³ es más que 800 kg/m³.', pista: 'Busca un líquido menos denso que el hielo.' },
      { texto: 'Guarda el hielo en agua y en agua de mar. Compara cuánto se hunde.',
        logrado: (v, g) => [v, ...g].some(esCaso('hielo', 'agua')) && [v, ...g].some(esCaso('hielo', 'mar')) && g.length > 0,
        bien: 'En agua de mar se hunde menos: es más densa y empuja más por cada litro.', pista: 'Guarda el hielo en agua; después cambia a agua de mar.' },
      { texto: 'Con un cubo en el fondo, consigue un empuje de 80 N o más.',
        logrado: v => { const e = finalDe(v); return e.destino === 'fondo' && e.E >= 80 - 1e-9; },
        bien: 'El empuje depende del volumen hundido y del líquido, no del peso del cubo.', pista: 'Un cubo más grande desaloja más líquido.' },
    ],
  };

  const IDEAS = [presion, hidrostatica, comunicantes, pascal, arquimedes, bernoulli];
  const MESAS = [mesaTanque, mesaBuzo, mesaBloque];
  const MESA_IDEAS = { 'cubo-tanque': ['empuje'], 'buzo-libre': ['presion-profundidad'], 'bloque-libre': ['empuje'] };

  return {
    unidad: 'fisica.fluidos',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/fis-fluidos.js', '/plantillas/fluidos/motor.js', '/nucleo/flotacion3d.js', '/nucleo/kit/piezas/fis-flota-3d.js', '/contenido/escenas/fisica/fluidos.js'],
    glosario: GLOSARIO,
    laboratorio: MESAS,
    laboratorioIdeas: MESA_IDEAS,
    historia: {
      texto: 'En 1644, Torricelli describió una columna de mercurio sostenida en un tubo invertido y la explicó por el peso del aire de afuera. En 1648, Pascal hizo comparar un barómetro al pie y en la cima de una montaña: arriba, la columna era más baja. La presión del aire se volvió algo que se mide.',
      pregunta: '¿Por qué la columna es más baja en la cima de una montaña?',
      fuente: { titulo: 'Museo Galileo — Barometer', url: 'https://catalogue.museogalileo.it/indepth/Barometer.html' },
    },
    ideas: IDEAS,
  };
});
