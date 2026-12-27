/*
 * Teoría de «Temperatura y calor» (fisica.temperatura-y-calor), para 5.º de secundaria y preuniversitario. Rehecha el
 * 3 dic 2026 con el método delegado (docs/metodo/unidad/etapa-delegada.md y lecciones-e10-e11.md; propuesta en
 * docs/etapa13/propuesta-fisica.md; Gerson delegó el criterio y revisa después). Segunda unidad de la rama «Fluidos y
 * calor». Usa el joule y la potencia de Trabajo y energía y la presión del aire de Fluidos; todo lo que usa vuelve a ir
 * en Datos.
 *
 * Las seis ideas (los seis ids de antes, en otro orden y con otra Predice: REHECHAS_E6 en nucleo/avance.js, marca
 * prediccionTC):
 *   1 `escalas` «Temperatura y escalas» ............. una jarra con un termómetro de cocina de doble escala.
 *   2 `dilatacion` «Dilatación térmica» ............. un riel del tren y su junta, con una lupa.
 *   3 `calor-especifico` «Calor y calor específico» . una olla con agua sobre la hornilla.
 *   4 `cambio-de-fase` «Cambios de fase y calor latente» una olla con hielo y su curva temperatura–calor.
 *   5 `equilibrio-mezcla` «Calorimetría: el balance» un termo donde se echa agua fría sobre agua caliente.
 *   6 `transferencia` «Conducción, convección y radiación» la pared de adobe de una casa del altiplano.
 * Objetos: pieza fis-calor (nucleo/kit/piezas/fis-calor.js), dibujos de prueba (data-prueba); las curvas, pieza ejes.
 *
 * Letras (propuesta §5; campo `letras`): T la temperatura, con su unidad (T_C, T_F y T_K en cada escala; T_e la de
 * equilibrio); ΔT el cambio de temperatura; ℓ el largo (ℓ₀ el inicial, Δℓ lo que crece: no L, que es el calor latente;
 * aviso en «Lee» de la idea 2); A y V el área y el volumen; α, β y γ los coeficientes de dilatación (aviso: en Fluidos γ
 * era el peso específico); Q el calor; m la masa; c el calor específico; C la capacidad calorífica; L el calor latente
 * (L_f de fusión, L_v de vaporización); P la potencia y t el tiempo, como en Trabajo y energía; k la conductividad y e el
 * espesor de una pared.
 * COLORES (un color por magnitud, molde §5b; prueba en temperatura-y-calor.test.js): T y ΔT carmín (c-h), como en Gases;
 *   Q violeta (c-f), como en Química; c y k turquesa (c-i), C en tinta (va junto a c en C = m · c); ℓ, Δℓ, A y V turquesa (solo en la idea 2, sin c ni k);
 *   L naranja (c-o), siempre con su letra (naranja–carmín es el par más flojo, 0,062). m, α, β, γ, P, t, e y A de la pared
 *   en tinta (la respuesta en tinta va en negrita). Sin verde: va junto a T en casi toda fórmula.
 * Unidades: calorías como en la academia (agua 1 cal/(g·°C), hielo 0,5, fusión 80 cal/g, vaporización 540 cal/g),
 *   con 1 cal ≈ 4,18 J como en Química, y casos en joules. Juliaca a 0,62 atm, donde el agua hierve a unos 87 °C (Gases,
 *   Fluidos y Líquidos y sólidos).
 * Errores: Q1, Q4, Q5, Q6, Q7, Q9 y Q11 con respaldo (docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md:
 *   Rodríguez y Díaz-Higson 2012, Georgiou y Sharma 2010, Jara Guerrero 1991, Vidak y otros 2018); ESC-32, CE-FINAL y
 *   MZ-PROMEDIO salen de las trampas de San Marcos (docs/datos/admision-unmsm.csv: 2026-II, 2026-II y 2024-II); los
 *   demás ESC-*, DIL-*, CE-*, FA-*, MZ-* y TR-* son hipótesis de diseño, descritos en ese informe («Temperatura y calor,
 *   etapa 13»).
 * Auditoría conceptual (docs/investigacion/encargo-3/A-fisica.md): F36 (273,15 y «kelvin» sin grado) en la regla 1;
 *   F11 (sustancia pura, presión fija y dos fases juntas) en la regla 4; F12 (sólido libre que se dilata igual en todas
 *   direcciones; 2α y 3α aproximados) en la regla 2.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de la mesa 3D «El calor en marcha» (Mesa 4) se pide al usarlo: en la app llega por `requiere` (window.MotorCalor).
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../plantillas/calorimetria/motor.js') : root.MotorCalor));
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, motorCalor) {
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
      const t = d.texto === undefined && m && Math.abs(+m[0].replace(',', '.') - d.valor) > 1e-9 * Math.max(1, Math.abs(d.valor)) ? `unos ${t0}` : t0;
      if (vistos.has(t)) continue;
      vistos.add(t);
      ops.push({ id: d.id, texto: t, error: d.error, valor: d.valor, siFuera: typeof d.siFuera === 'function' ? d.siFuera(t) : d.siFuera });
    }
    return ops.slice(0, 4);
  }
  // Ningún distractor a menos del 2 % de la correcta, y todos distintos entre sí con el formato que se ve.
  const lejos = (bien, fmt, ...vs) => vs.every(v => Number.isFinite(v) && Math.abs(v - bien) > 0.02 * Math.abs(bien || 1))
    && new Set([bien, ...vs].map(fmt)).size === vs.length + 1;
  const elegir = fn => { for (let i = 0; i < 4000; i++) { const c = fn(); if (c) return c; } throw new Error('temperatura-y-calor: sin caso'); };
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const SEP = '   ·   ';

  // ---- Letras con su color (un color por magnitud) ----
  const c = (col, t) => ({ v: `c-${col}`, t });
  const sub = (b, i) => ({ sub: [b, i] });
  const TT = c('h', 'T'), DT = c('h', 'ΔT'), QQ = c('f', 'Q'), CE = c('i', 'c'), CAP = 'C', LL = c('o', 'L'), KK = c('i', 'k');
  const ELL = c('i', 'ℓ'), DL = c('i', 'Δℓ'), DA = c('i', 'ΔA'), DVV = c('i', 'ΔV'), L0 = sub(ELL, '0'), AA = c('i', 'A'), VV = c('i', 'V');
  const TC = sub(TT, 'C'), TF = sub(TT, 'F'), TK = sub(TT, 'K'), TE = sub(TT, 'e'), DTC = sub(DT, 'C'), DTF = sub(DT, 'F'), DTK = sub(DT, 'K');
  const LF = sub(LL, 'f'), LV = sub(LL, 'v');
  const neg = l => ({ negrita: [l] });
  const frac = (a, b) => ({ frac: [a, b] });
  const pT = t => c('h', t), pQ = t => c('f', t), pC = t => c('i', t), pL = t => c('o', t), pE = t => c('i', t);
  const FIG = (datos, estado = {}) => ({ pieza: 'fis-calor', datos, estado });
  const EJES = (datos, estado = {}) => ({ pieza: 'ejes', datos, estado });
  const aF = x => 1.8 * x + 32;

  // ---- Datos de la unidad (contrato, punto 13): herramientas, no el paso hecho ----
  const D = {
    fahr: ['Lectura: ', TF, ' = 1,8 · ', TC, ' + 32'],
    kelvin: ['Lectura: ', TK, ' = ', TC, ' + 273'],
    cambioF: ['Cambio: ', DTF, ' = 1,8 · ', DTC],
    cambioK: ['Cambio: ', DTK, ' = ', DTC],
    fijos: 'Puntos fijos: el hielo que se funde marca 0 °C; el agua que hierve a nivel del mar, 100 °C',
    equilibrio: 'Equilibrio térmico: cuerpos en contacto terminan con la misma temperatura',
    proporcion: 'En una escala lineal, la fracción recorrida entre los dos puntos fijos es la misma en todas',
    dil: [DL, ' = α · ', L0, ' · ', DT, ' (lo que crece un largo)'],
    largoFinal: [ELL, ' = ', L0, ' + ', DL],
    area: ['Área: ', DA, ' = 2α · ', sub('A', '0'), ' · ', DT],
    vol: ['Sólido: ', DVV, ' = 3α · ', sub('V', '0'), ' · ', DT],
    liq: ['Líquido: ', DVV, ' = γ · ', sub('V', '0'), ' · ', DT],
    acero: 'Acero: α = 12 · 10⁻⁶ por °C',
    aluminio: 'Aluminio: α = 24 · 10⁻⁶ por °C',
    cobre: 'Cobre: α = 17 · 10⁻⁶ por °C',
    vidrio: 'Vidrio común: α = 9 · 10⁻⁶ por °C',
    mm: '1 m = 1000 mm',
    cm: '1 m = 100 cm',
    calor: [QQ, ' = m · ', CE, ' · ', DT],
    capacidad: [CAP, ' = m · ', CE],
    agua: ['Agua: ', CE, ' = 1 cal/(g·°C)'],
    hielo: ['Hielo: ', CE, ' = 0,5 cal/(g·°C)'],
    vapor: ['Vapor de agua: ', CE, ' = 0,5 cal/(g·°C)'],
    aguaJ: ['Agua: ', CE, ' = 4180 J/(kg·°C)'],
    cal: '1 cal ≈ 4,18 J',
    kcal: '1 kcal = 1000 cal',
    kj: '1 kJ = 1000 J',
    unidJ: 'c en J/(kg·°C): el calor en joules, la masa en kilogramos y el cambio en °C',
    kg: '1 kg = 1000 g',
    latente: [QQ, ' = m · ', LL, ' (mientras cambia de fase)'],
    fusion: ['Fundir hielo: ', LF, ' = 80 cal/g'],
    vaporiza: ['Hervir agua: ', LV, ' = 540 cal/g'],
    balance: 'En un termo aislado: calor que ceden unos = calor que ganan otros',
    potencia: [QQ, ' = P · t, con P en watts (J/s) y t en segundos'],
    min: '1 min = 60 s',
    hora: '1 h = 3600 s',
    cond: ['Conducción por una pared: P = ', KK, ' · A · ', DT, ' / e'],
  };

  // =====================================================================================================================
  // Idea 1: temperatura y escalas. Una jarra con agua y un termómetro de cocina de doble escala: °C a la izquierda, °F a
  // la derecha, y la lectura en kelvin debajo. Se reserva: cuánto sube en °F un cambio de 10 °C (Predice; ESC-32, la
  // trampa de San Marcos 2026-II: sumar o restar 32 en una variación).
  // =====================================================================================================================
  const termo = (...ts) => FIG({ escena: 'termometro', termos: ts });
  const lecturaK = x => `${f(x + 273)} K`;

  // Ejemplos de la idea 1. Cuentas rehechas aparte, con fórmulas propias, en temperatura-y-calor.test.js: 1,8 · 25 + 32;
  // (104 − 32)/1,8; −23 + 273; 77 − 273; la lata de la refrigeradora; 1,8 · 20 y 20 K; 3,6/1,8; 27 + 273 y 127 + 273;
  // (50 − 32)/1,8 + 273; 300 K y 327 K; x = 1,8x + 32; x = 1,8(x − 273) + 32; 20 + 2 · 40; 2 · 15; (392 − 32)/1,8.
  // Letras de nivel 3: C, A, E, B, D. Las alternativas se nombran por su valor.
  const EJEMPLOS_ESCALAS = [
    { nivel: 1, titulo: 'De Celsius a Fahrenheit',
      figura: termo({ T: 25, leeC: '25 °C', leeF: '?' }),
      enunciado: ['El agua de una jarra está a 25 °C. ¿Cuánto marca el lado Fahrenheit del termómetro?'],
      datos: [D.fahr],
      solucion: [{ texto: 'Es una lectura: se multiplica por 1,8 y se suma 32, porque el cero Celsius ya marca 32 °F.', ecuacion: [TF, ' = 1,8 · 25 + 32 = 45 + 32 = ', pT('77 °F')] }],
      respuesta: [TF, ' = ', pT('77 °F')] },
    { nivel: 1, titulo: 'De Fahrenheit a Celsius',
      enunciado: ['Una receta de Estados Unidos pide un agua a 104 °F. ¿A cuántos grados Celsius está?'],
      datos: [D.fahr],
      solucion: [{ texto: 'Se despeja la lectura Celsius: primero se quita el 32 y después se divide entre 1,8.', ecuacion: [TC, ' = ', frac('104 − 32', '1,8'), ' = ', frac('72', '1,8'), ' = ', pT('40 °C')] }],
      respuesta: [TC, ' = ', pT('40 °C')] },
    { nivel: 1, titulo: 'De Celsius a kelvin',
      enunciado: ['El congelador de una refrigeradora está a −23 °C. ¿Cuál es esa temperatura en kelvin?'],
      datos: [D.kelvin],
      solucion: [{ texto: 'Se suman 273, porque el cero de la escala Kelvin está 273 grados por debajo del cero Celsius.', ecuacion: [TK, ' = −23 + 273 = ', pT('250 K')] }],
      respuesta: [TK, ' = ', pT('250 K')] },
    { nivel: 1, titulo: 'El nitrógeno líquido',
      enunciado: ['El nitrógeno líquido de un laboratorio hierve a unos 77 K. ¿A cuántos grados Celsius hierve?'],
      datos: [D.kelvin],
      solucion: [{ texto: 'Se despeja la lectura Celsius: se restan 273.', ecuacion: [TC, ' = 77 − 273 = ', pT('−196 °C')] }],
      respuesta: [TC, ' = ', pT('−196 °C')] },
    { nivel: 1, titulo: 'Toda la noche en la refrigeradora',
      enunciado: ['Una lata de gaseosa pasa toda la noche en una refrigeradora que está a 4 °C. ¿Qué temperatura tiene la gaseosa de adentro?'],
      datos: [D.equilibrio],
      solucion: [{ texto: 'La gaseosa, la lata y el aire de la refrigeradora estuvieron en contacto horas: llegaron al equilibrio térmico y tienen la misma temperatura. Que el metal se sienta más frío no cambia lo que marca un termómetro.' }],
      respuesta: ['La gaseosa está a ', pT('4 °C'), ', como la lata'] },
    { nivel: 2, titulo: 'Una mañana en Puno',
      enunciado: ['Una mañana en Puno, el aire pasa de −4 °C a las 6 a 16 °C a las 11. ¿Cuánto subió la temperatura en °F y en K?'],
      datos: [D.cambioF, D.cambioK],
      solucion: [
        { texto: 'Primero el cambio en Celsius: final menos inicial.', ecuacion: [DTC, ' = 16 − (−4) = 20 °C'] },
        { texto: 'Es un cambio: solo cuenta el tamaño del grado, sin sumar 32 ni 273.', ecuacion: [DTF, ' = 1,8 · 20 = ', pT('36 °F'), SEP, DTK, ' = ', pT('20 K')] },
      ],
      respuesta: [pT('36 °F'), ' y ', pT('20 K')] },
    { nivel: 2, titulo: 'La fiebre en Fahrenheit',
      enunciado: ['El termómetro de un niño, en grados Fahrenheit, pasa de 98,6 °F a 102,2 °F. ¿Cuántos grados Celsius subió su temperatura?'],
      datos: [D.cambioF],
      solucion: [
        { texto: 'El cambio en Fahrenheit es la resta de las dos lecturas.', ecuacion: [DTF, ' = 102,2 − 98,6 = 3,6 °F'] },
        { texto: 'Cada grado Celsius son 1,8 grados Fahrenheit, así que se divide. No se resta 32: es un cambio.', ecuacion: [DTC, ' = ', frac('3,6', '1,8'), ' = ', pT('2 °C')] },
      ],
      respuesta: [DTC, ' = ', pT('2 °C')] },
    { nivel: 2, titulo: 'Lecturas y cambio en kelvin',
      enunciado: ['Un gas en un tanque pasa de 27 °C a 127 °C. ¿Cuáles son sus dos lecturas en kelvin y cuánto cambió su temperatura?'],
      datos: [D.kelvin, D.cambioK],
      solucion: [
        { texto: 'Cada lectura se pasa sumando 273.', ecuacion: ['27 + 273 = 300 K', SEP, '127 + 273 = 400 K'] },
        { texto: 'El cambio es el mismo número en las dos escalas.', ecuacion: [DTK, ' = 400 − 300 = ', pT('100 K')] },
      ],
      respuesta: [pT('300 K'), ' y ', pT('400 K'), '; cambió ', pT('100 K')] },
    { nivel: 2, titulo: 'De Fahrenheit a kelvin',
      enunciado: ['Un pronóstico de Estados Unidos anuncia 50 °F. ¿Cuánto es en kelvin?'],
      datos: [D.fahr, D.kelvin],
      solucion: [
        { texto: 'No hay fórmula directa: primero se pasa a Celsius.', ecuacion: [TC, ' = ', frac('50 − 32', '1,8'), ' = 10 °C'] },
        { texto: 'Después se suman 273.', ecuacion: [TK, ' = 10 + 273 = ', pT('283 K')] },
      ],
      respuesta: [TK, ' = ', pT('283 K')] },
    { nivel: 2, titulo: '¿El doble de temperatura?',
      enunciado: ['Un gas pasa de 27 °C a 54 °C. Un compañero dice que su temperatura se duplicó. ¿Tiene razón si se mide desde el cero absoluto?'],
      datos: [D.kelvin],
      solucion: [
        { texto: 'Duplicar tiene sentido desde el cero de verdad, que es el de la escala Kelvin.', ecuacion: ['27 + 273 = 300 K', SEP, '54 + 273 = 327 K'] },
        { texto: 'De 300 K a 327 K no es el doble: el doble de 300 K son 600 K. El número Celsius se duplicó porque su cero está corrido.' },
      ],
      respuesta: ['No: pasa de ', pT('300 K'), ' a ', pT('327 K')] },
    { nivel: 3, titulo: 'El mismo número en dos escalas',
      enunciado: ['¿A qué temperatura un termómetro Celsius y uno Fahrenheit marcan el mismo número?'],
      alternativas: ['0°', '32°', '−40°', '40°', '−32°'],
      datos: [D.fahr],
      solucion: [
        { texto: 'Se pide un número x que sirva de lectura en las dos escalas:', ecuacion: ['x = 1,8x + 32', SEP, '−0,8x = 32', SEP, 'x = ', pT('−40°')] },
        { texto: 'Las otras no cumplen: 0° en Celsius es 32 °F; 32° en Celsius es 89,6 °F; 40° en Celsius es 104 °F; −32° en Celsius es −25,6 °F.' },
      ],
      respuesta: [neg('C'), ', ', pT('−40°')] },
    { nivel: 3, titulo: 'Kelvin y Fahrenheit coinciden',
      enunciado: ['¿Qué número marcan a la vez un termómetro en kelvin y uno en grados Fahrenheit?'],
      alternativas: ['574,25', '−40', '614,25', '−269,25', '459,4'],
      datos: [D.fahr, D.kelvin],
      solucion: [
        { texto: 'Con x en las dos, la lectura Celsius es x − 273:', ecuacion: ['x = 1,8 · (x − 273) + 32', SEP, '0,8x = 459,4', SEP, 'x = ', pT('574,25')] },
        { texto: '−40 es donde coinciden Celsius y Fahrenheit; 614,25 olvida el 32; −269,25 divide entre 1,8 en vez de multiplicar; 459,4 se queda en 0,8x sin dividir.' },
      ],
      respuesta: [neg('A'), ', ', pT('574,25')] },
    { nivel: 3, titulo: 'Un termómetro con su escala',
      enunciado: ['Un termómetro X marca 20 °X en el hielo que se funde y 220 °X en el agua que hierve a nivel del mar. ¿Cuánto marca en un agua a 40 °C?'],
      alternativas: ['80 °X', '60 °X', '40 °X', '120 °X', '100 °X'],
      datos: [D.fijos, D.proporcion],
      solucion: [
        { texto: 'Entre los dos puntos fijos hay 100 °C y 200 °X: cada grado Celsius vale 2 °X. 40 °C está a 40 % del camino:', ecuacion: [frac('40 − 0', '100'), ' = ', frac('X − 20', '200'), SEP, 'X = 20 + 80 = ', pT('100 °X')] },
        { texto: '80 °X olvida que el hielo marca 20; 60 °X corre el cero sin cambiar el tamaño del grado; 40 °X divide 40 entre 2 en vez de multiplicar; 120 °X suma 20 antes de multiplicar por 2.' },
      ],
      respuesta: [neg('E'), ', ', pT('100 °X')] },
    { nivel: 3, titulo: 'Un cambio en la escala X',
      enunciado: ['Un termómetro X marca 20 °X en el hielo que se funde y 220 °X en el agua que hierve a nivel del mar. Un agua se calienta 15 °C. ¿Cuántos °X sube su lectura?'],
      alternativas: ['50 °X', '30 °X', '15 °X', '7,5 °X', '35 °X'],
      datos: [D.fijos, D.proporcion],
      solucion: [
        { texto: 'Entre los dos puntos fijos hay 100 °C y 220 − 20 = 200 °X: cada grado Celsius vale 200 / 100 = 2 °X. En un cambio no entra el 20 del hielo:', ecuacion: [sub(DT, 'X'), ' = 2 · 15 = ', pT('30 °X')] },
        { texto: '50 °X usa la fórmula de la lectura, 2 · 15 + 20; 15 °X copia el número; 7,5 °X divide entre 2; 35 °X solo suma 20.' },
      ],
      respuesta: [neg('B'), ', ', pT('30 °X')] },
    { nivel: 3, titulo: 'El horno que se sube',
      enunciado: ['Un horno marca 356 °F y se sube 36 °F más. ¿Cuál es su nueva lectura en grados Celsius?'],
      alternativas: ['216 °C', 'unos 182,2 °C', 'unos 217,8 °C', '200 °C', '360 °C'],
      datos: [D.fahr],
      solucion: [
        { texto: 'La nueva lectura es 356 + 36 = 392 °F, y se pasa entera a Celsius:', ecuacion: [TC, ' = ', frac('392 − 32', '1,8'), ' = ', frac('360', '1,8'), ' = ', pT('200 °C')] },
        { texto: '216 °C suma los 36 °F a los 180 °C sin pasarlos; unos 182,2 °C resta 32 también al cambio; unos 217,8 °C no resta el 32; 360 °C no divide entre 1,8.' },
      ],
      respuesta: [neg('D'), ', ', pT('200 °C')] },
  ];

  // Así se resuelve y Ahora tú: una lectura de °C a °F, un cambio dado en °F y la escala propia de un termómetro (examen).
  // Listas distintas para «Así se resuelve» (resuelto) y «Ahora tú».
  const fm1 = u => v => `${f(v, 1)} ${u}`;
  const menos = a => (a < 0 ? `+ ${f(-a)}` : `− ${f(a)}`);
  function casoEscalas(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const tc = r.de(resuelto ? [15, 35, 45, 65] : [-15, 5, 12, 28, 37, 55, 85]);
      const bien = aF(tc), err = [1.8 * tc, (tc - 32) / 1.8, tc + 273];
      return lejos(bien, fm1('°F'), ...err) && { tipo, tc, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const dc = r.de(resuelto ? [3, 6, 8] : [2, 4, 5, 7, 12, 15]), df = 1.8 * dc;
      const err = [(df - 32) / 1.8, 1.8 * df, df];
      return lejos(dc, fm1('°C'), ...err) && { tipo, dc, df, err };
    });
    return elegir(() => {
      const [a, k] = r.de(resuelto ? [[10, 2], [-20, 3]] : [[20, 2], [-10, 1.5], [30, 2.5], [-40, 3], [50, 1.2]]);
      const tc = r.de(resuelto ? [30, 60] : [20, 40, 70, 80]);
      const bien = a + k * tc, err = [k * tc, tc + a, tc / k + a];
      return lejos(bien, fm1('°X'), ...err) && { tipo, a, b: a + 100 * k, k, tc, bien, err };
    });
  }

  const escalas = {
    id: 'escalas',
    titulo: 'Temperatura y escalas',
    pregunta: '¿Cómo se pasa una temperatura, o un cambio de temperatura, de una escala a otra?',
    temas: ['Temperatura, equilibrio térmico y ley cero', 'Escalas termométricas'],
    pieza: 'fis-calor',
    aprendizaje: 'Una lectura se pasa con la fórmula entera (1,8 por Celsius más 32; Celsius más 273); un cambio, solo con el tamaño del grado.',
    actividad: 'Calentar el agua de una jarra y leer su termómetro en tres escalas.',
    lee: {
      tarjetas: [
        { titulo: 'Lo que marca un termómetro', texto: ['La temperatura, ', TT, ', dice qué tan caliente o frío está algo. La mano engaña: un metal se siente más frío que una madera aunque estén igual. El termómetro no: metido en el agua, llega a la misma temperatura que ella y la marca.'],
          dibujo: termo({ T: 20, leeC: '20 °C' }) },
        { titulo: 'Tres escalas', texto: ['La escala Celsius pone 0 al hielo que se funde y 100 al agua que hierve a nivel del mar. La Fahrenheit, que se usa en Estados Unidos, pone 32 y 212 a esos mismos puntos. La Kelvin empieza en el cero absoluto, la temperatura más baja posible, y se escribe K, sin «grado».'] },
        { titulo: 'Qué mirar al jugar', texto: ['El termómetro de la jarra tiene dos lados: grados Celsius (°C) a la izquierda y grados Fahrenheit (°F) a la derecha. Debajo va la misma temperatura en kelvin. Calienta el agua y mira cuánto marca cada escala.'] },
      ],
    },
    ejemplos: EJEMPLOS_ESCALAS,
    juega: {
      pieza: 'fis-calor',
      consigna: 'Una jarra de agua sobre la mesa, con un termómetro de cocina que marca en dos escalas.',
      mision: {
        texto: 'Calienta el agua hasta que el termómetro marque 122 °F.',
        logrado: val => val.tc === 50,
        bien: 'Listo: 122 °F es 50 °C, y en kelvin, 323 K. Es la misma agua.',
        pista: 'Mira el lado derecho del termómetro mientras subes la temperatura.',
      },
      voz: '¿Por qué el lado Fahrenheit sube más rápido?',
      leyenda: [
        { s: TT, t: 'temperatura del agua' },
        { s: '°C', t: 'grado Celsius: el hielo marca 0' },
        { s: '°F', t: 'grado Fahrenheit: el hielo marca 32' },
        { s: 'K', t: 'kelvin: su 0 es lo más frío posible' },
      ],
      controles: [
        { id: 'tc', etiqueta: 'Temperatura del agua', color: 'c-h', min: 0, max: 100, paso: 5, inicio: 20, unidad: '°C', decimales: 0 },
      ],
      dibujo: val => termo({ T: val.tc, leeC: `${f(val.tc)} °C`, leeF: `${f(aF(val.tc), 0)} °F`, abajo: lecturaK(val.tc) }),
      lectura: val => [TT, ` = ${f(val.tc)} °C = ${f(aF(val.tc), 0)} °F = ${lecturaK(val.tc)}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'El agua de una jarra se calienta de 20 °C a 30 °C. ¿Cuántos grados Fahrenheit subió su temperatura?',
      datos: ['El hielo que se funde marca 0 °C y 32 °F', 'El agua que hierve a nivel del mar marca 100 °C y 212 °F'],
      opciones: [
        { id: 'c', texto: '18 °F', correcta: true },
        { id: 'treinta', texto: '50 °F', error: 'ESC-32',
          siFuera: 'Es cierto que la escala Fahrenheit lleva un 32. Pero ese 32 solo corre el cero: al restar la lectura final menos la inicial, se cancela. Sumarlo al cambio da 1,8 · 10 + 32 = 50 °F.' },
        { id: 'igual', texto: '10 °F', error: 'ESC-IGUAL',
          siFuera: 'Es cierto que el agua subió 10 °C. Pero los dos puntos fijos están 100 grados aparte en Celsius y 180 en Fahrenheit: un grado Fahrenheit es más chico, y caben más. Copiar el número da 10 °F.' },
        { id: 'inv', texto: 'unos 5,6 °F', error: 'ESC-INV',
          siFuera: 'Es cierto que hay que cambiar el tamaño del grado. Pero el grado Fahrenheit es más chico que el Celsius: el mismo cambio da un número mayor, no menor. Dividir entre 1,8 da 10 / 1,8, unos 5,6 °F.' },
      ],
      dibujo: termo({ T: 20, leeC: '20 °C', titulo: 'antes' }, { T: 30, leeC: '30 °C', leeF: '?', titulo: 'después' }),
      revelar: termo({ T: 20, leeC: '20 °C', leeF: '68 °F', titulo: 'antes' }, { T: 30, leeC: '30 °C', leeF: '86 °F', titulo: 'después' }),
      coincide: 'Coincide: de 68 °F a 86 °F hay 18 °F. Cada grado Celsius vale 1,8 Fahrenheit.',
    },
    mira: {
      haz: ['Hiérvela', 'Busca el 32', 'Pásalo a kelvin', 'Compáralo en kelvin', 'Mételo en el agua'],
      pieza: 'fis-calor',
      datos: { pasos: [
        { escena: 'termometro', termos: [{ T: 20, leeC: '20 °C', leeF: '68 °F', titulo: 'antes' }, { T: 30, leeC: '30 °C', leeF: '86 °F', titulo: 'después' }] },
        { escena: 'termometro', marcasF: true, termos: [{ T: 0, leeC: '0 °C', titulo: 'hielo' }, { T: 100, leeC: '100 °C', titulo: 'hierve' }] },
        { escena: 'termometro', termos: [{ T: 20, leeC: '20 °C', leeF: '68 °F', titulo: 'antes' }, { T: 30, leeC: '30 °C', leeF: '86 °F', titulo: 'después' }] },
        { escena: 'termometro', termos: [{ T: 20, leeC: '20 °C', leeF: '68 °F', abajo: '293 K' }] },
        { escena: 'termometro', termos: [{ T: 20, leeC: '20 °C', abajo: '293 K', titulo: 'antes' }, { T: 30, leeC: '30 °C', abajo: '303 K', titulo: 'después' }] },
        { escena: 'termometro', termos: [{ T: 20, leeC: '20 °C', abajo: 'agua y termómetro a 20 °C' }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'En el lado Fahrenheit, el agua pasó de 68 °F a 86 °F. Ese es el cambio: la lectura final menos la inicial.', ecuacion: [DTF, ' = 86 − 68 = 18 °F'] },
        { estado: { paso: 1 }, texto: 'Entre el hielo que se funde y el agua que hierve hay 100 grados Celsius y 180 Fahrenheit. Cada grado Celsius vale 1,8 grados Fahrenheit.', ecuacion: [frac('212 − 32', '100 − 0'), ' = ', frac('180', '100'), ' = 1,8'] },
        { estado: { paso: 2 }, texto: 'Por eso un cambio solo se multiplica por 1,8. El 32 no entra: estaba en las dos lecturas y se fue al restar.', ecuacion: [DTF, ' = 1,8 · ', DTC, ' = 1,8 · 10 = 18 °F'] },
        { estado: { paso: 3 }, texto: 'Una lectura sí lleva el 32, porque el cero Celsius ya marca 32 °F. Para la escala Kelvin se suma 273: su cero está 273 grados por debajo.', ecuacion: [TF, ' = 1,8 · 20 + 32 = 68 °F', SEP, TK, ' = 20 + 273 = 293 K'] },
        { estado: { paso: 4 }, texto: 'Un kelvin mide lo mismo que un grado Celsius. De 293 K a 303 K hay 10 K: el mismo número que en Celsius.', ecuacion: [DTK, ' = ', DTC, ' = 10'] },
        { estado: { paso: 5 }, texto: 'El termómetro marca la temperatura del agua porque, en contacto, los dos llegan a la misma: es el equilibrio térmico. Dos cuerpos en equilibrio con un tercero lo están entre sí: es la ley cero.', ecuacion: ['termómetro: 20 °C', SEP, 'agua: 20 °C'] },
      ],
    },
    regla: {
      texto: 'Dos cuerpos en contacto terminan con la misma temperatura: el equilibrio térmico, y por eso sirve un termómetro. Una lectura se pasa de escala con la fórmula entera. Un cambio de temperatura se pasa solo con el tamaño del grado: un grado Celsius vale 1,8 grados Fahrenheit y un kelvin.',
      ecuacion: [TF, ' = 1,8 · ', TC, ' + 32', SEP, TK, ' = ', TC, ' + 273', SEP, DTF, ' = 1,8 · ', DTC, SEP, DTK, ' = ', DTC],
      condicion: 'las escalas son las de los termómetros comunes, con sus puntos fijos medidos a nivel del mar, y se usa 273 en lugar del valor exacto, 273,15.',
      voz: 'Lectura: fórmula entera. Cambio: solo el tamaño del grado.',
      dibujo: termo({ T: 20, leeC: '20 °C', leeF: '68 °F', titulo: 'antes' }, { T: 30, leeC: '30 °C', leeF: '86 °F', titulo: 'después' }),
    },
    mundo: {
      hecho: 'La meta de 1,5 °C del clima es 2,7 °F',
      parrafos: [
        'En 2015, casi todos los países firmaron el Acuerdo de París, que busca que el planeta se caliente bastante menos de 2 °C sobre la época anterior a las fábricas y, si se puede, no más de 1,5 °C. La NASA, que escribe para lectores de Estados Unidos, da esa misma meta como 2,7 °F, y no como 34,7 °F.',
        ['La meta es un cambio de temperatura, no una lectura de termómetro, así que solo cuenta el tamaño del grado:',
          { linea: [DTF, ' = 1,8 · 1,5 = 2,7 °F'] },
          'Un medio grado Celsius más, que parece poco, son casi un grado Fahrenheit de diferencia.'],
      ],
      pregunta: {
        texto: 'Si el calentamiento llegara a 2 °C sobre esa época, ¿cuánto sería en grados Fahrenheit?',
        opciones: [
          { id: 'c', texto: '3,6 °F', correcta: true },
          { id: 'mas32', texto: '35,6 °F', error: 'ESC-32',
            siFuera: 'Es cierto que la escala Fahrenheit lleva un 32. Pero ese 32 sirve para lecturas: en un cambio se cancela, y 1,8 · 2 + 32 da 35,6 °F, que es una lectura.' },
          { id: 'igual', texto: '2 °F', error: 'ESC-IGUAL',
            siFuera: 'Es cierto que son 2 grados. Pero el grado Fahrenheit es más chico que el Celsius: en 2 °C caben 3,6 °F.' },
          { id: 'inv', texto: 'unos 1,1 °F', error: 'ESC-INV',
            siFuera: 'Es cierto que hay que usar el 1,8. Pero dividir entre 1,8 da unos 1,1: el grado Fahrenheit es más chico, así que el número debe crecer.' },
        ],
        porque: 'Un calentamiento es un cambio de temperatura: se multiplica por 1,8 y no se suma 32, como en la meta de 1,5 °C.',
      },
      fuente: 'NASA Science, «Why a Half-Degree Temperature Rise Is a Big Deal» (informe especial del IPCC sobre 1,5 °C, 2018).',
    },
    resuelve: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm + 900), q = casoEscalas(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`El agua de una jarra está a ${f(q.tc)} °C. ¿Cuánto marca el lado Fahrenheit del termómetro?`],
            dibujo: termo({ T: q.tc, leeC: `${f(q.tc)} °C`, leeF: '?' }),
            datos: [D.fahr],
            pasos: [
              { tipo: 'pide', texto: ['Piden una lectura en grados Fahrenheit, ', TF, '.'] },
              { tipo: 'datos', texto: `La lectura en Celsius: ${f(q.tc)} °C.` },
              { tipo: 'regla', texto: 'Es una lectura, no un cambio: va la fórmula entera, con el 32 que corre el cero.', ecuacion: [TF, ' = 1,8 · ', TC, ' + 32'] },
              { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [TF, ` = 1,8 · ${f(q.tc)} + 32 = ${f(1.8 * q.tc, 1)} + 32 = `, pT(`${f(q.bien, 1)} °F`)] },
              { tipo: 'sentido', texto: `Más que ${f(q.tc)}: el grado Fahrenheit es más chico y su cero está más abajo.` },
            ],
            respuesta: [TF, ' = ', pT(`${f(q.bien, 1)} °F`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`En una tarde, un termómetro en grados Fahrenheit sube ${f(q.df, 1)} °F. ¿Cuántos grados Celsius subió la temperatura?`],
            datos: [D.fahr, D.cambioF],
            pasos: [
              { tipo: 'pide', texto: ['Piden un cambio de temperatura en Celsius, ', DTC, '.'] },
              { tipo: 'datos', texto: `El cambio en Fahrenheit: ${f(q.df, 1)} °F.` },
              { tipo: 'regla', texto: 'Es un cambio: solo cuenta el tamaño del grado, sin el 32.', ecuacion: [DTF, ' = 1,8 · ', DTC] },
              { tipo: 'cuentas', texto: 'Se despeja dividiendo entre 1,8:', ecuacion: [DTC, ' = ', frac(f(q.df, 1), '1,8'), ' = ', pT(`${f(q.dc)} °C`)] },
              { tipo: 'sentido', texto: 'Menos grados Celsius que Fahrenheit: el grado Celsius es más grande.' },
            ],
            respuesta: [DTC, ' = ', pT(`${f(q.dc)} °C`)],
          };
        }
        return {
          enunciado: [`Un termómetro X marca ${f(q.a)} °X en el hielo que se funde y ${f(q.b)} °X en el agua que hierve a nivel del mar. ¿Cuánto marca a ${f(q.tc)} °C?`],
          datos: [D.fijos, D.proporcion],
          pasos: [
            { tipo: 'pide', texto: 'Piden la lectura del termómetro X.' },
            { tipo: 'datos', texto: `Puntos fijos: 0 °C es ${f(q.a)} °X y 100 °C es ${f(q.b)} °X. El agua está a ${f(q.tc)} °C.` },
            { tipo: 'regla', texto: 'La fracción del camino entre los puntos fijos es la misma en las dos escalas.', ecuacion: [frac(`${f(q.tc)} − 0`, '100 − 0'), ' = ', frac(`X ${menos(q.a)}`, `${f(q.b)} ${menos(q.a)}`)] },
            { tipo: 'cuentas', texto: `Entre los puntos fijos hay ${f(q.b - q.a)} °X: cada grado Celsius vale ${f(q.k)} °X.`, ecuacion: ['X = ', f(q.a), ` + ${f(q.k)} · ${f(q.tc)} = `, pT(`${f(q.bien, 1)} °X`)] },
            { tipo: 'sentido', texto: `Está entre ${f(q.a)} °X y ${f(q.b)} °X, como ${f(q.tc)} °C está entre 0 °C y 100 °C.` },
          ],
          respuesta: ['X = ', pT(`${f(q.bien, 1)} °X`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm), q = casoEscalas((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un termómetro marca ${f(q.tc)} °C. ¿Cuánto marcaría uno en grados Fahrenheit?`],
            datos: [D.fahr, D.kelvin],
            opciones: opciones(q.bien, [
              { id: 'sin32', valor: q.err[0], error: 'ESC-32', siFuera: t => `Multiplicar por 1,8 está bien, pero una lectura lleva el 32: el cero Celsius ya marca 32 °F. Sin el 32 sale ${t}.` },
              { id: 'inv', valor: q.err[1], error: 'ESC-INV', siFuera: t => `Usar el 1,8 y el 32 está bien, pero esa cuenta pasa de Fahrenheit a Celsius, al revés. Así sale ${t}.` },
              { id: 'k', valor: q.err[2], error: 'ESC-273', siFuera: t => `Pasar la lectura entera está bien, pero sumar 273 lleva a kelvin, no a Fahrenheit: sale ${t.replace(' °F', '')}, que serían kelvin.` },
            ], fm1('°F')),
            solucion: { texto: 'Es una lectura: se multiplica por 1,8 y se suma 32.', ecuacion: [TF, ` = 1,8 · ${f(q.tc)} + 32 = `, pT(`${f(q.bien, 1)} °F`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`En una mañana de sol, el aire de un patio se calienta y un termómetro en grados Fahrenheit sube ${f(q.df, 1)} °F. ¿Cuántos grados Celsius subió?`],
            datos: [D.fahr, D.cambioF],
            opciones: opciones(q.dc, [
              { id: 'resta32', valor: q.err[0], error: 'ESC-32', siFuera: t => `Dividir entre 1,8 está bien, pero en un cambio no se resta 32: el 32 solo corre el cero. Restándolo sale ${t}.` },
              { id: 'por', valor: q.err[1], error: 'ESC-INV', siFuera: t => `Usar el 1,8 está bien, pero se divide: el grado Celsius es más grande, así que el número debe bajar. Multiplicando sale ${t}.` },
              { id: 'igual', valor: q.err[2], error: 'ESC-IGUAL', siFuera: t => `Ver que es un cambio está bien, pero el mismo número solo vale entre Celsius y kelvin. Copiándolo sale ${t}.` },
            ], fm1('°C')),
            solucion: { texto: 'Es un cambio: solo se divide entre 1,8, sin el 32.', ecuacion: [DTC, ` = ${f(q.df, 1)} / 1,8 = `, pT(`${f(q.dc)} °C`)] },
          };
        }
        return {
          pregunta: [`Un termómetro X marca ${f(q.a)} °X en el hielo que se funde y ${f(q.b)} °X en el agua que hierve a nivel del mar. ¿Cuánto marca a ${f(q.tc)} °C?`],
          datos: [D.fijos, D.proporcion],
          opciones: opciones(q.bien, [
            { id: 'sin-a', valor: q.err[0], error: 'ESC-32', siFuera: t => `Cambiar el tamaño del grado está bien, pero falta empezar desde donde el hielo marca ${f(q.a)} °X. Sin eso sale ${t}.` },
            { id: 'corre', valor: q.err[1], error: 'ESC-IGUAL', siFuera: t => `Correr el cero está bien, pero cada grado Celsius vale ${f(q.k)} °X, no uno. Sin cambiar el tamaño sale ${t}.` },
            { id: 'divide', valor: q.err[2], error: 'ESC-INV', siFuera: t => `Usar los dos puntos fijos está bien, pero se multiplica por ${f(q.k)}, no se divide. Dividiendo sale ${t}.` },
          ], fm1('°X')),
          solucion: { texto: `Cada grado Celsius vale ${f(q.k)} °X, desde ${f(q.a)} °X:`, ecuacion: ['X = ', f(q.a), ` + ${f(q.k)} · ${f(q.tc)} = `, pT(`${f(q.bien, 1)} °X`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 2: dilatación térmica. Un riel del tren de 10 m, sujeto con un perno en su extremo izquierdo, y su junta de 6 mm
  // con el riel vecino (la lupa la agranda 6 px por mm). Acero: crece 0,12 mm por cada °C; aluminio, 0,24 mm.
  // Se reserva: qué le pasa al agujero de una placa que se calienta (Predice; Q11, Vidak y otros 2018).
  // =====================================================================================================================
  const ALFA = { 12: 'acero', 24: 'aluminio' };
  const crecerRiel = val => val.a * 10 * val.dT / 1000;   // mm: α · 10⁻⁶ · 10 000 mm · ΔT
  const riel = val => {
    const dl = crecerRiel(val), cerrada = dl >= 6 - 1e-9;
    return FIG({ escena: 'riel', junta: Math.max(0, 6 - dl), cerrada, material: `riel de ${ALFA[val.a]}`, dT: `ΔT = ${f(val.dT)} °C`, largo: 'ℓ₀ = 10 m' });
  };
  const placa = o => FIG(Object.assign({ escena: 'placa' }, o));
  const barras = (bs, nota) => FIG({ escena: 'barras', barras: bs, nota });

  // Ejemplos de la idea 2. Cuentas rehechas aparte en temperatura-y-calor.test.js: 12·12·30; 17·50·20; 24·2000·50;
  // 1,8/(12·5000); 12·10·20; 12·40·30; 2·24·0,5·100; 3·17·1000·100; 12·2/24; 15 + 3/0,12; 12·20·200; (180 − 27)·500·50;
  // 24·60/12; 10 + 5,4/0,144; 12·15·40 (todas con 10⁻⁶). Letras de nivel 3: D, B, A, E, C.
  const EJEMPLOS_DILATACION = [
    { nivel: 1, titulo: 'Un riel al sol',
      figura: barras([{ largo: 0.9, texto: 'ℓ₀ = 12 m', crece: 26, textoCrece: 'Δℓ = ?' }], 'lo que crece está exagerado'),
      enunciado: ['Un riel de acero mide 12 m en la madrugada. En la tarde, el sol lo calienta 30 °C. ¿Cuánto se alarga, en milímetros?'],
      datos: [D.dil, D.acero, D.mm],
      solucion: [{ texto: 'El largo inicial en milímetros es 12 000 mm. Se multiplica α por el largo inicial y por el cambio de temperatura:', ecuacion: [DL, ' = 12 · 10⁻⁶ · 12 000 · 30', SEP, DL, ' = ', pE('4,32 mm')] }],
      respuesta: [DL, ' = ', pE('4,32 mm')] },
    { nivel: 1, titulo: 'Un cable de cobre',
      enunciado: ['Un cable de cobre de 50 m entre dos postes se calienta 20 °C con el sol. ¿Cuánto se alarga, en milímetros?'],
      datos: [D.dil, D.cobre, D.mm],
      solucion: [{ texto: 'Con el largo inicial en milímetros, 50 000 mm:', ecuacion: [DL, ' = 17 · 10⁻⁶ · 50 000 · 20', SEP, DL, ' = ', pE('17 mm')] }],
      respuesta: [DL, ' = ', pE('17 mm')] },
    { nivel: 1, titulo: 'El largo final',
      enunciado: ['Una barra de aluminio mide 2000 mm y se calienta 50 °C. ¿Cuánto mide al final?'],
      datos: [D.dil, D.largoFinal, D.aluminio],
      solucion: [{ texto: 'Primero lo que crece; después se suma al largo inicial.', ecuacion: [DL, ' = 24 · 10⁻⁶ · 2000 · 50 = 2,4 mm', SEP, ELL, ' = 2000 + 2,4 = ', pE('2002,4 mm')] }],
      respuesta: [ELL, ' = ', pE('2002,4 mm')] },
    { nivel: 1, titulo: '¿Cuánto se calentó?',
      enunciado: ['Una varilla de acero de 5 m se alargó 1,8 mm. ¿Cuántos grados subió su temperatura?'],
      datos: [D.dil, D.acero, D.mm],
      solucion: [{ texto: 'Se despeja el cambio de temperatura, con el largo en milímetros (5000 mm):', ecuacion: [DT, ' = ', frac('1,8', '12 · 10⁻⁶ · 5000'), SEP, DT, ' = ', frac('1,8', '0,06'), ' = ', pT('30 °C')] }],
      respuesta: [DT, ' = ', pT('30 °C')] },
    { nivel: 1, titulo: 'Un riel que se enfría',
      enunciado: ['Un riel de acero de 10 m se enfría 20 °C en una noche de helada. ¿Qué le pasa a su largo?'],
      datos: [D.dil, D.acero, D.mm],
      solucion: [{ texto: 'Al enfriarse, el cambio de temperatura es negativo y el riel se acorta:', ecuacion: [DL, ' = 12 · 10⁻⁶ · 10 000 · (−20)', SEP, DL, ' = ', pE('−2,4 mm')] }],
      respuesta: ['Se acorta ', pE('2,4 mm')] },
    { nivel: 2, titulo: 'La junta de un puente',
      enunciado: ['El tablero de acero de un puente mide 40 m. En la madrugada está a 5 °C y en la tarde llega a 35 °C. ¿Qué junta, como mínimo, debe tener en la madrugada?'],
      datos: [D.dil, D.acero, D.mm],
      solucion: [
        { texto: 'La junta debe dejar crecer el tablero todo lo que se calienta en el día.', ecuacion: [DT, ' = 35 − 5 = 30 °C'] },
        { texto: 'Con el largo en milímetros, 40 000 mm:', ecuacion: [DL, ' = 12 · 10⁻⁶ · 40 000 · 30', SEP, DL, ' = ', pE('14,4 mm')] },
      ],
      respuesta: ['Unos ', pE('14,4 mm')] },
    { nivel: 2, titulo: 'Una plancha de aluminio',
      enunciado: ['Una plancha de aluminio tiene 0,5 m² y se calienta 100 °C. ¿Cuánto crece su área, en cm²?'],
      datos: [D.area, D.aluminio, '1 m² = 10 000 cm²'],
      solucion: [
        { texto: 'Un área crece en dos direcciones: se usa 2α.', ecuacion: [DA, ' = 2 · 24 · 10⁻⁶ · 0,5 · 100 = 0,0024 m²'] },
        { texto: 'Se pasa a centímetros cuadrados:', ecuacion: ['0,0024 · 10 000 = ', pE('24 cm²')] },
      ],
      respuesta: [DA, ' = ', pE('24 cm²')] },
    { nivel: 2, titulo: 'El volumen de un cubo',
      enunciado: ['Un cubo macizo de cobre ocupa 1000 cm³ y se calienta 100 °C. ¿Cuánto crece su volumen?'],
      datos: [D.vol, D.cobre],
      solucion: [
        { texto: 'Un volumen crece en tres direcciones: se usa 3α.', ecuacion: ['3α = 3 · 17 · 10⁻⁶ = 51 · 10⁻⁶ por °C'] },
        { texto: 'Se multiplica por el volumen inicial y el cambio:', ecuacion: [DVV, ' = 51 · 10⁻⁶ · 1000 · 100', SEP, DVV, ' = ', pE('5,1 cm³')] },
      ],
      respuesta: [DVV, ' = ', pE('5,1 cm³')] },
    { nivel: 2, titulo: 'Dos varillas que crecen igual',
      figura: barras([{ largo: 0.8, texto: 'acero: ℓ₀ = 2 m' }, { largo: 0.62, texto: 'aluminio: ℓ₀ = ?' }], 'el dibujo no está a escala'),
      enunciado: ['Una varilla de acero mide 2 m. ¿Qué largo debe tener una de aluminio para alargarse lo mismo con el mismo calentamiento?'],
      datos: [D.dil, D.acero, D.aluminio],
      solucion: [
        { texto: 'Mismo cambio de temperatura y mismo alargamiento: se igualan los productos α · ℓ₀.', ecuacion: ['12 · 10⁻⁶ · 2 = 24 · 10⁻⁶ · ', L0] },
        { texto: 'El aluminio crece el doble por metro, así que basta la mitad del largo:', ecuacion: [L0, ' = ', frac('12 · 2', '24'), ' = ', pE('1 m')] },
      ],
      respuesta: [L0, ' = ', pE('1 m')] },
    { nivel: 2, titulo: 'La temperatura que cierra la junta',
      figura: FIG({ escena: 'riel', junta: 3, material: 'riel de acero a 15 °C', largo: 'ℓ₀ = 10 m' }),
      enunciado: ['Un riel de acero de 10 m se coloca a 15 °C con una junta de 3 mm. ¿A qué temperatura se cierra la junta?'],
      datos: [D.dil, D.acero, D.mm],
      solucion: [
        { texto: 'La junta se cierra cuando el riel crece 3 mm. Cada grado lo alarga 12 · 10⁻⁶ · 10 000 = 0,12 mm:', ecuacion: [DT, ' = ', frac('3', '0,12'), ' = 25 °C'] },
        { texto: 'Piden la temperatura, no el cambio: se suma a la de la colocación.', ecuacion: [TT, ' = 15 + 25 = ', pT('40 °C')] },
      ],
      respuesta: [TT, ' = ', pT('40 °C')] },
    { nivel: 3, titulo: 'El agujero de la arandela',
      figura: placa({ agujero: '20 mm', placa: 'arandela de acero', nota: 'se calienta 200 °C toda por igual' }),
      enunciado: ['Una arandela de acero tiene un agujero de 20 mm de diámetro. Se calienta toda por igual 200 °C. ¿Qué le pasa al diámetro del agujero?'],
      alternativas: ['Se achica 0,048 mm', 'No cambia', 'Crece 0,144 mm', 'Crece 0,048 mm', 'Crece 0,096 mm'],
      datos: [D.dil, D.acero],
      solucion: [
        { texto: 'El agujero crece como crecería un disco de acero de 20 mm, con el mismo α:', ecuacion: [DL, ' = 12 · 10⁻⁶ · 20 · 200', SEP, DL, ' = ', pE('0,048 mm')] },
        { texto: '«Se achica 0,048 mm» cree que el acero crece hacia el hueco; «No cambia», que el hueco no se dilata; 0,144 mm usa 3α y 0,096 mm usa 2α, que son de volumen y de área.' },
      ],
      respuesta: [neg('D'), ', crece ', pE('0,048 mm')] },
    { nivel: 3, titulo: 'El mercurio que rebasa',
      enunciado: ['Un frasco de vidrio está lleno hasta el borde con 500 cm³ de mercurio. Se calientan juntos 50 °C. ¿Cuánto mercurio se derrama?'],
      alternativas: ['4,5 cm³', '3,825 cm³', '0,675 cm³', '4,275 cm³', '5,175 cm³'],
      datos: [D.liq, D.vol, D.vidrio, 'Mercurio: γ = 180 · 10⁻⁶ por °C'],
      solucion: [
        { texto: 'Los dos crecen: se derrama lo que crece el mercurio menos lo que crece el frasco, que usa 3α = 27 · 10⁻⁶.', ecuacion: ['derrame = (180 − 27) · 10⁻⁶ · 500 · 50', SEP, 'derrame = ', pE('3,825 cm³')] },
        { texto: '4,5 cm³ olvida que el frasco crece; 0,675 cm³ es solo lo que crece el frasco; 4,275 cm³ resta α sin triplicarlo; 5,175 cm³ suma en vez de restar.' },
      ],
      respuesta: [neg('B'), ', ', pE('3,825 cm³')] },
    { nivel: 3, titulo: 'Dos barras sin cambiar su diferencia',
      figura: barras([{ largo: 0.62, texto: 'acero: ℓ₀ = ?' }, { largo: 0.5, texto: 'aluminio: ℓ₀ = 60 cm' }], 'el dibujo no está a escala'),
      enunciado: ['Una barra de acero y una de aluminio salen del mismo punto. La de aluminio mide 60 cm. ¿Cuánto debe medir la de acero para que la diferencia de largos no cambie al calentarlas?'],
      alternativas: ['120 cm', '30 cm', '60 cm', '180 cm', '240 cm'],
      datos: [D.dil, D.acero, D.aluminio],
      solucion: [
        { texto: 'La diferencia no cambia si las dos crecen lo mismo:', ecuacion: ['12 · 10⁻⁶ · ', L0, ' = 24 · 10⁻⁶ · 60', SEP, L0, ' = ', pE('120 cm')] },
        { texto: '30 cm invierte los coeficientes; 60 cm iguala los largos; 180 cm suma los dos largos; 240 cm eleva al cuadrado la razón de los coeficientes.' },
      ],
      respuesta: [neg('A'), ', ', pE('120 cm')] },
    { nivel: 3, titulo: 'Hasta dónde aguanta el riel',
      enunciado: ['Unos rieles de acero de 12 m se colocan a 10 °C con juntas de 5,4 mm. ¿Cuál es la mayor temperatura que soportan sin que se cierren las juntas?'],
      alternativas: ['37,5 °C', '27,5 °C', '55 °C', '28,75 °C', '47,5 °C'],
      datos: [D.dil, D.acero, D.mm],
      solucion: [
        { texto: 'Cada grado alarga el riel 12 · 10⁻⁶ · 12 000 = 0,144 mm:', ecuacion: [DT, ' = ', frac('5,4', '0,144'), ' = 37,5 °C'] },
        { texto: 'Se suma a la temperatura de colocación:', ecuacion: [TT, ' = 10 + 37,5 = ', pT('47,5 °C')] },
        { texto: '37,5 °C es el cambio, no la temperatura; 27,5 °C lo resta; 55 °C usa rieles de 10 m; 28,75 °C reparte la junta entre dos rieles.' },
      ],
      respuesta: [neg('E'), ', ', pT('47,5 °C')] },
    { nivel: 3, titulo: 'Las temperaturas de todo el año',
      enunciado: ['En un lugar, la temperatura va de −5 °C a 35 °C en el año. Un riel de acero de 15 m se coloca a −5 °C. ¿Qué junta mínima necesita?'],
      alternativas: ['6,3 mm', '0,9 mm', '7,2 mm', '5,4 mm', '0,0072 mm'],
      datos: [D.dil, D.acero, D.mm],
      solucion: [
        { texto: 'Desde −5 °C hasta 35 °C el riel se calienta 40 °C:', ecuacion: [DL, ' = 12 · 10⁻⁶ · 15 000 · 40', SEP, DL, ' = ', pE('7,2 mm')] },
        { texto: '6,3 mm usa solo los 35 °C; 0,9 mm usa solo los 5 °C; 5,4 mm usa 30 °C, de restar 35 − 5; 0,0072 mm deja la respuesta en metros.' },
      ],
      respuesta: [neg('C'), ', ', pE('7,2 mm')] },
  ];

  // Así se resuelve y Ahora tú: lo que se alarga una barra, la temperatura que cierra una junta y el líquido que se
  // derrama de un frasco (examen, San Marcos 2026-I). Listas distintas para «Así se resuelve» (resuelto) y «Ahora tú».
  const MATS = { 12: 'acero', 17: 'cobre', 24: 'aluminio' };
  const LIQ = { 180: 'mercurio', 500: 'glicerina', 1100: 'alcohol' };
  const mmFmt = v => `${f(v, 3)} mm`;
  function casoDilatacion(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const a = r.de([12, 17, 24]), L = r.de(resuelto ? [3, 6, 8] : [2, 4, 5, 15, 25]), dT = r.de(resuelto ? [15, 35] : [20, 40, 50, 60]);
      const bien = a * L * dT / 1000, err = [a * dT / 1000, bien / 1000, 2 * bien];
      return lejos(bien, mmFmt, ...err) && { tipo, a, L, dT, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const L = r.de(resuelto ? [10, 20] : [5, 12, 15, 25]), T0 = r.de(resuelto ? [5, 12] : [0, 8, 10, 18]), dT = r.de(resuelto ? [25, 30] : [20, 35, 40]);
      const j = 12 * L * dT / 1000, bien = T0 + dT, err = [dT, T0 + dT / 3, T0 + dT / 2];
      return exacto(j, 3) && lejos(bien, fm1('°C'), ...err) && { tipo, L, T0, dT, j, bien, err };
    });
    return elegir(() => {
      const g = r.de(resuelto ? [180, 1100] : [180, 500, 1100]), V = r.de(resuelto ? [200, 400] : [250, 500, 1000]), dT = r.de(resuelto ? [30, 50] : [20, 40, 60]);
      const bien = (g - 27) * V * dT / 1e6, err = [g * V * dT / 1e6, (g - 9) * V * dT / 1e6, (g + 27) * V * dT / 1e6];
      return lejos(bien, v => `${f(v, 3)} cm³`, ...err) && { tipo, g, V, dT, bien, err };
    });
  }

  const dilatacion = {
    id: 'dilatacion',
    titulo: 'Dilatación térmica',
    pregunta: '¿Cuánto crece una pieza cuando se calienta, y qué pasa con sus huecos?',
    temas: ['Dilatación'],
    pieza: 'fis-calor',
    aprendizaje: 'Cada largo crece en proporción a su largo inicial y al cambio de temperatura, Δℓ = α · ℓ₀ · ΔT; los huecos también crecen.',
    actividad: 'Calentar un riel del tren y mirar cómo se cierra su junta.',
    lee: {
      tarjetas: [
        { titulo: 'Los rieles tienen juntas', texto: ['Los rieles del tren no van pegados: entre uno y otro queda una ranura de unos milímetros, la junta. Al calentarse con el sol, cada riel se alarga un poquito, y la junta le deja espacio para crecer sin empujar al vecino.'],
          dibujo: FIG({ escena: 'riel', junta: 6, material: 'riel de acero', largo: 'ℓ₀ = 10 m' }) },
        { titulo: 'Dos letras nuevas', texto: ['El largo se escribe ', ELL, ', una ele cursiva: ', L0, ' es el largo al empezar y ', DL, ', lo que crece. No usamos la L de imprenta: esa letra tendrá otro uso más adelante. ', DT, ' es cuánto sube la temperatura. Cada metal crece distinto: eso lo dice su coeficiente de dilatación, α (la letra griega «alfa»).'] },
        { titulo: 'Qué mirar al jugar', texto: ['El riel mide 10 m y está sujeto con un perno en su extremo izquierdo; en la mañana, su junta mide 6 mm. Calienta el riel, cambia el metal y mira la lupa: ahí se ve la junta.'] },
      ],
    },
    ejemplos: EJEMPLOS_DILATACION,
    juega: {
      pieza: 'fis-calor',
      consigna: 'Un riel del tren de 10 m, sujeto en un extremo. Al mediodía, el sol lo calienta.',
      mision: {
        texto: 'Con el riel de acero, deja la junta en 3 mm.',
        logrado: val => val.a === 12 && val.dT === 25,
        bien: 'Listo: con 25 °C más, el riel creció 3 mm; quedan 3 mm de junta.',
        pista: 'Sube el calentamiento poco a poco y mira la lupa.',
      },
      voz: '¿Qué metal cierra antes la junta?',
      leyenda: [
        { s: L0, t: 'largo del riel en la mañana' },
        { s: DT, t: 'cuánto se calienta el riel' },
        { s: DL, t: 'cuánto se alarga el riel' },
        { s: 'mm', t: 'milímetro: mil caben en un metro' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Metal del riel', opciones: [{ valor: 12, texto: 'acero' }, { valor: 24, texto: 'aluminio' }], inicio: 12 },
        { id: 'dT', etiqueta: 'Cuánto se calienta, ΔT', color: 'c-h', min: 0, max: 40, paso: 5, inicio: 10, unidad: '°C', decimales: 0 },
      ],
      dibujo: val => riel(val),
      lectura: val => {
        const dl = crecerRiel(val);
        return dl >= 6 - 1e-9 ? [DL, ` = ${f(dl, 2)} mm: se cerró la junta`] : [DL, ` = ${f(dl, 2)} mm; junta: ${f(6 - dl, 2)} mm`];
      },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una placa de acero tiene un agujero redondo de 20 mm en el centro. Se calienta toda la placa por igual. ¿Qué le pasa al agujero?',
      datos: ['Toda la placa sube la misma temperatura', 'Nada sujeta la placa'],
      opciones: [
        { id: 'c', texto: 'Se agranda, como si fuera de acero', correcta: true },
        { id: 'chico', texto: 'Se achica, porque el acero crece hacia el hueco', error: 'Q11',
          siFuera: 'Es cierto que el acero crece. Pero crece todo a la vez, como una foto que se amplía: el borde del agujero también es acero, y se alarga.' },
        { id: 'igual', texto: 'No cambia, porque el agujero no es de acero', error: 'DIL-HUECO',
          siFuera: 'Es cierto que en el agujero no hay acero. Pero el borde del agujero sí es acero, y ese borde se alarga al calentarse.' },
        { id: 'triple', texto: 'Se agranda el triple que un largo de acero', error: 'DIL-TRIPLE',
          siFuera: 'Es cierto que se agranda. Pero el diámetro es un largo, y crece como cualquier largo de acero; el triple de α es para un volumen.' },
      ],
      dibujo: placa({ agujero: '20 mm', placa: 'placa de acero', nota: 'se calienta toda por igual' }),
      revelar: placa({ caliente: true, agujero: 'crece', placa: 'placa de acero', nota: 'punteada: antes de calentar (exagerado)' }),
      coincide: 'Coincide: el agujero crece como crecería un disco de acero de su tamaño.',
    },
    mira: {
      haz: ['Pon un riel de 20 m', 'Calienta la placa', 'Mide el agujero', 'Estira área y volumen', 'Llena un frasco'],
      pieza: 'fis-calor',
      datos: { pasos: [
        { escena: 'riel', junta: 3, material: 'riel de acero', dT: 'ΔT = 25 °C', largo: 'ℓ₀ = 10 m' },
        { escena: 'barras', barras: [{ largo: 0.45, texto: 'ℓ₀ = 10 m', crece: 14, textoCrece: '3 mm' }, { largo: 0.9, texto: 'ℓ₀ = 20 m', crece: 28, textoCrece: '6 mm' }], nota: 'los dos se calientan 25 °C; lo que crece, exagerado' },
        { escena: 'placa', caliente: true, placa: 'placa de acero caliente', nota: 'punteada: antes de calentar (exagerado)' },
        { escena: 'placa', caliente: true, agujero: '20 mm', placa: 'el agujero, como un disco de acero', nota: 'punteada: antes de calentar (exagerado)' },
        { escena: 'barras', barras: [{ largo: 0.6, titulo: 'un largo: α', crece: 12 }, { largo: 0.6, titulo: 'un área: unos 2α', crece: 24 }, { largo: 0.6, titulo: 'un volumen: unos 3α', crece: 36 }], nota: 'crecimiento de cada medida, exagerado' },
        { escena: 'olla', recipientes: [{ tipo: 'vaso', nivel: 0.98, titulo: 'frasco lleno de mercurio', abajo: 'se calientan juntos' }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'α = 12 · 10⁻⁶ por °C quiere decir que cada metro de acero crece 0,012 mm por cada grado. El riel tiene 10 m, o sea 10 000 mm, y se calentó 25 °C.', ecuacion: [DL, ' = 12 · 10⁻⁶ · 10 000 · 25 = 3 mm'] },
        { estado: { paso: 1 }, texto: 'Un riel del doble de largo crece el doble con el mismo calentamiento: cada metro aporta lo suyo. Por eso lo que crece es proporcional al largo inicial.', ecuacion: [DL, ' = α · ', L0, ' · ', DT] },
        { estado: { paso: 2 }, texto: 'Calentar la placa es como ampliar una foto: todas sus distancias crecen en la misma proporción, también las que rodean al agujero.' },
        { estado: { paso: 3 }, texto: 'Si el agujero estuviera lleno con un disco de acero, ese disco crecería. El agujero crece igual: su diámetro de 20 mm, con 100 °C más, aumenta 0,024 mm.', ecuacion: ['12 · 10⁻⁶ · 20 · 100 = 0,024 mm'] },
        { estado: { paso: 4 }, texto: 'Un área crece en dos direcciones y un volumen en tres: para un área se usa unas dos veces α, y para un volumen, unas tres veces. Se les llama β y γ.', ecuacion: ['β ≈ 2α', SEP, 'γ ≈ 3α'] },
        { estado: { paso: 5 }, texto: 'Un líquido no tiene un largo fijo: se usa su propio γ. En un frasco lleno los dos crecen (el frasco, con 3α), y se derrama lo que el líquido crece de más.', ecuacion: ['derrame = (γ − 3α) · ', sub('V', '0'), ' · ', DT] },
      ],
    },
    regla: {
      texto: 'Al calentarse, cada largo de un sólido crece en proporción a su largo inicial y al cambio de temperatura; el coeficiente α dice cuánto crece cada metro por cada grado. Un área crece con unas dos veces α y un volumen con unas tres veces α. Los huecos crecen como si fueran del mismo material.',
      ecuacion: [DL, ' = α · ', L0, ' · ', DT, SEP, DA, ' = 2α · ', sub('A', '0'), ' · ', DT, SEP, DVV, ' = 3α · ', sub('V', '0'), ' · ', DT],
      condicion: 'el sólido se dilata igual en todas direcciones, nada lo sujeta, se calienta parejo, sigue sólido y el cambio de temperatura es moderado.',
      voz: 'Más largo y más caliente: más crece.',
      dibujo: FIG({ escena: 'riel', junta: 3, material: 'riel de acero', dT: 'ΔT = 25 °C', largo: 'ℓ₀ = 10 m' }),
    },
    mundo: {
      hecho: 'La torre Eiffel se inclina lejos del sol',
      parrafos: [
        'La torre Eiffel, en París, es una torre de hierro de unos 330 m. Su sitio oficial explica que, en un día despejado, su punta se mueve y dibuja una curva de unos 15 cm: la torre se inclina hacia el lado contrario al sol.',
        ['La cara que mira al sol se calienta más que la de sombra. Con el mismo largo de hierro y más calentamiento, ese lado crece más:',
          { linea: [DL, ' = α · ', L0, ' · ', DT] },
          'Un lado más largo que el otro curva la estructura, como una tira que se dobla hacia su lado más corto.'],
      ],
      pregunta: {
        texto: 'Un poste de fierro recibe el sol de la mañana solo en su cara del este. ¿Hacia dónde se inclina un poquito su punta?',
        opciones: [
          { id: 'c', texto: 'Hacia el oeste, lejos del sol', correcta: true },
          { id: 'sol', texto: 'Hacia el este, hacia el sol', error: 'DIL-HACIA',
            siFuera: 'Es cierto que el sol le pega desde el este. Pero esa cara, más caliente, es la que se alarga más, y un lado más largo empuja la punta hacia el otro lado.' },
          { id: 'nada', texto: 'No se inclina: el poste entero crece igual', error: 'DIL-PAREJO',
            siFuera: 'Es cierto que todo el poste es de fierro y tiene el mismo α. Pero la cara del sol se calienta más: con más ΔT, ese lado crece más que el de sombra.' },
        ],
        porque: 'La cara del este se calienta más y se alarga más que la del oeste; el lado más largo curva el poste hacia el lado más corto, el de sombra.',
      },
      fuente: 'Sitio oficial de la torre Eiffel, «Why does the Eiffel Tower change size?» (toureiffel.paris).',
    },
    resuelve: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm + 900), q = casoDilatacion(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Una barra de ${MATS[q.a]} de ${f(q.L)} m se calienta ${f(q.dT)} °C. ¿Cuánto se alarga, en milímetros?`],
            datos: [D.dil, `${MATS[q.a][0].toUpperCase() + MATS[q.a].slice(1)}: α = ${q.a} · 10⁻⁶ por °C`, D.mm],
            pasos: [
              { tipo: 'pide', texto: ['Piden lo que crece la barra, ', DL, ', en milímetros.'] },
              { tipo: 'datos', texto: `El largo inicial, ${f(q.L)} m, que son ${f(q.L * 1000)} mm; el calentamiento, ${f(q.dT)} °C; y α del ${MATS[q.a]}.` },
              { tipo: 'regla', texto: 'Lo que crece es α por el largo inicial por el cambio de temperatura.', ecuacion: [DL, ' = α · ', L0, ' · ', DT] },
              { tipo: 'cuentas', texto: 'Con el largo en milímetros, el resultado sale en milímetros:', ecuacion: [DL, ` = ${q.a} · 10⁻⁶ · ${f(q.L * 1000)} · ${f(q.dT)} = `, pE(mmFmt(q.bien))] },
              { tipo: 'sentido', texto: 'Unos milímetros en metros de barra: la dilatación se nota en las juntas, no a simple vista.' },
            ],
            respuesta: [DL, ' = ', pE(mmFmt(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un riel de acero de ${f(q.L)} m se coloca a ${f(q.T0)} °C con una junta de ${f(q.j, 3)} mm. ¿A qué temperatura se cierra la junta?`],
            datos: [D.dil, D.acero, D.mm],
            pasos: [
              { tipo: 'pide', texto: ['Piden una temperatura, ', TT, ', no el cambio.'] },
              { tipo: 'datos', texto: `El riel mide ${f(q.L * 1000)} mm; la junta, ${f(q.j, 3)} mm; se colocó a ${f(q.T0)} °C.` },
              { tipo: 'regla', texto: 'La junta se cierra cuando lo que crece el riel iguala a la junta.', ecuacion: [DL, ' = α · ', L0, ' · ', DT] },
              { tipo: 'cuentas', texto: `Cada grado alarga el riel 12 · 10⁻⁶ · ${f(q.L * 1000)} = ${f(12 * q.L / 1000, 3)} mm.`, ecuacion: [DT, ` = ${f(q.j, 3)} / ${f(12 * q.L / 1000, 3)} = ${f(q.dT)} °C`, SEP, TT, ` = ${f(q.T0)} + ${f(q.dT)} = `, pT(`${f(q.bien)} °C`)] },
              { tipo: 'sentido', texto: 'La temperatura es mayor que la de la colocación: el riel tuvo que calentarse para crecer.' },
            ],
            respuesta: [TT, ' = ', pT(`${f(q.bien)} °C`)],
          };
        }
        return {
          enunciado: [`Un frasco de vidrio está lleno hasta el borde con ${f(q.V)} cm³ de ${LIQ[q.g]}. Se calientan juntos ${f(q.dT)} °C. ¿Cuánto líquido se derrama?`],
          datos: [D.liq, D.vol, D.vidrio, `${LIQ[q.g][0].toUpperCase() + LIQ[q.g].slice(1)}: γ = ${q.g} · 10⁻⁶ por °C`],
          pasos: [
            { tipo: 'pide', texto: 'Piden el volumen que se derrama, en cm³.' },
            { tipo: 'datos', texto: `El volumen inicial, ${f(q.V)} cm³, el calentamiento, ${f(q.dT)} °C, y los coeficientes del líquido y del vidrio.` },
            { tipo: 'regla', texto: 'Crecen los dos: se derrama lo que crece el líquido menos lo que crece el frasco, que usa 3α.', ecuacion: ['derrame = (γ − 3α) · ', sub('V', '0'), ' · ', DT] },
            { tipo: 'cuentas', texto: 'El frasco usa 3 · 9 · 10⁻⁶ = 27 · 10⁻⁶ por °C:', ecuacion: [`(${q.g} − 27) · 10⁻⁶ · ${f(q.V)} · ${f(q.dT)} = `, pE(`${f(q.bien, 3)} cm³`)] },
            { tipo: 'sentido', texto: 'Se derrama menos que lo que crece el líquido solo, porque el frasco también se agranda.' },
          ],
          respuesta: ['Se derraman ', pE(`${f(q.bien, 3)} cm³`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm), q = casoDilatacion((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Una varilla de ${MATS[q.a]} mide ${f(q.L)} m. Si su temperatura sube ${f(q.dT)} °C, ¿cuánto se alarga?`],
            datos: [D.dil, `${MATS[q.a][0].toUpperCase() + MATS[q.a].slice(1)}: α = ${q.a} · 10⁻⁶ por °C`, D.mm],
            opciones: opciones(q.bien, [
              { id: 'sin-l', valor: q.err[0], error: 'DIL-SIN-L0', siFuera: t => `Multiplicar α por el calentamiento está bien, pero eso es lo que crece un solo metro. Sin el largo sale ${t}.` },
              { id: 'm', valor: q.err[1], texto: `${f(q.err[1], 6)} mm`, error: 'DIL-MM', siFuera: t => `La cuenta con el largo en metros está bien, pero así el resultado sale en metros, no en milímetros. Escribirlo como milímetros da ${t}.` },
              { id: 'doble', valor: q.err[2], error: 'DIL-TRIPLE', siFuera: t => `Usar α, el largo y el calentamiento está bien, pero un largo usa α una vez; 2α es para un área. Con 2α sale ${t}.` },
            ], mmFmt),
            solucion: { texto: 'α por el largo inicial en milímetros por el calentamiento:', ecuacion: [DL, ` = ${q.a} · 10⁻⁶ · ${f(q.L * 1000)} · ${f(q.dT)} = `, pE(mmFmt(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Unos rieles de acero de ${f(q.L)} m se colocan a ${f(q.T0)} °C con juntas de ${f(q.j, 3)} mm. ¿A qué temperatura se cierran las juntas?`],
            datos: [D.dil, D.acero, D.mm],
            opciones: opciones(q.bien, [
              { id: 'cambio', valor: q.err[0], error: 'DIL-FINAL', siFuera: t => `Despejar el calentamiento está bien: sale ${t}. Pero eso es el cambio; la temperatura es la de colocación más ese cambio.` },
              { id: 'tres', valor: q.err[1], error: 'DIL-TRIPLE', siFuera: t => `Sumar a la temperatura de colocación está bien, pero un largo usa α, no 3α. Con 3α sale ${t}.` },
              { id: 'mitad', valor: q.err[2], error: 'DIL-DOS', siFuera: t => `Sumar a la temperatura de colocación está bien, pero cada junta es para el crecimiento de un riel entero, no de medio. Repartiéndola sale ${t}.` },
            ], fm1('°C')),
            solucion: { texto: `Cada grado alarga el riel ${f(12 * q.L / 1000, 3)} mm; el calentamiento es ${f(q.dT)} °C:`, ecuacion: [TT, ` = ${f(q.T0)} + ${f(q.dT)} = `, pT(`${f(q.bien)} °C`)] },
          };
        }
        return {
          pregunta: [`Un frasco de vidrio está lleno con ${f(q.V)} cm³ de ${LIQ[q.g]}. Se calientan juntos ${f(q.dT)} °C. ¿Cuánto se derrama?`],
          datos: [D.liq, D.vol, D.vidrio, `${LIQ[q.g][0].toUpperCase() + LIQ[q.g].slice(1)}: γ = ${q.g} · 10⁻⁶ por °C`],
          opciones: opciones(q.bien, [
            { id: 'sin-frasco', valor: q.err[0], error: 'DIL-FRASCO', siFuera: t => `Usar el γ del líquido está bien, pero el frasco también crece y recibe parte del líquido. Sin el frasco sale ${t}.` },
            { id: 'sin-3', valor: q.err[1], error: 'DIL-TRIPLE', siFuera: t => `Restar lo que crece el frasco está bien, pero un volumen de vidrio usa 3α, no α. Con α sale ${t}.` },
            { id: 'suma', valor: q.err[2], error: 'DIL-FRASCO', siFuera: t => `Contar al frasco está bien, pero lo que crece el frasco se resta: deja más lugar. Sumándolo sale ${t}.` },
          ], v => `${f(v, 3)} cm³`),
          solucion: { texto: 'Lo que crece el líquido menos lo que crece el frasco (3α = 27 · 10⁻⁶):', ecuacion: [`(${q.g} − 27) · 10⁻⁶ · ${f(q.V)} · ${f(q.dT)} = `, pE(`${f(q.bien, 3)} cm³`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 3: calor y calor específico. Una olla con 200 g o 400 g de agua a 20 °C sobre una hornilla; el calor que recibe
  // se elige en kcal. Se reserva: con el mismo calor y la misma masa, cuánto sube la arena (Predice; Q6, Georgiou y
  // Sharma 2010, y la trampa de San Marcos 2026-II de dar la temperatura en vez del cambio).
  // =====================================================================================================================
  const olla = (...rs) => FIG({ escena: 'olla', recipientes: rs });
  const T_OLLA = val => 20 + 1000 * val.q / val.m;
  const ollaJuego = val => olla({ tipo: 'olla', nivel: val.m === 200 ? 0.45 : 0.8, lee: `${f(T_OLLA(val), 1)} °C`, titulo: `${f(val.m)} g de agua`, fuego: true, abajo: `Q = ${f(1000 * val.q)} cal`, colorAbajo: 'f' });
  const vasos = (tAgua, tArena) => olla({ tipo: 'vaso', lee: tAgua, titulo: 'agua: 2000 cal', abajo: '200 g' }, { tipo: 'vaso', contenido: 'arena', lee: tArena, titulo: 'arena: 2000 cal', abajo: '200 g' });

  // Ejemplos de la idea 3. Cuentas rehechas aparte en temperatura-y-calor.test.js: 250·70; 100·0,09·50; 10 000/500;
  // 900/(200·50); 1000·0,22; 0,5·4180·10; 300·(30 − 80); 18 000/(2·20); 600·40/15; 1·4180·60/2000; 3000/(200·0,5) − 3000/200;
  // 2·4180·60/(0,8·1500); 10·418/4180; 400·1/0,2; 150·10/(500·30). Letras de nivel 3: B, E, C, A, D.
  const EJEMPLOS_ESPECIFICO = [
    { nivel: 1, titulo: 'El agua del té',
      figura: olla({ tipo: 'olla', nivel: 0.5, lee: '20 °C', titulo: '250 g de agua', fuego: true, abajo: 'Q = ?', colorAbajo: 'f' }),
      enunciado: ['Se calientan 250 g de agua de 20 °C a 90 °C para un té. ¿Cuánto calor recibe el agua?'],
      datos: [D.calor, D.agua],
      solucion: [{ texto: 'El cambio de temperatura es 90 − 20 = 70 °C. Masa por calor específico por cambio:', ecuacion: [QQ, ' = 250 · 1 · 70 = ', pQ('17 500 cal')] }],
      respuesta: [QQ, ' = ', pQ('17 500 cal')] },
    { nivel: 1, titulo: 'Un trozo de cobre',
      enunciado: ['Un trozo de cobre de 100 g se calienta 50 °C. ¿Cuánto calor recibió?'],
      datos: [D.calor, ['Cobre: ', CE, ' = 0,09 cal/(g·°C)']],
      solucion: [{ texto: 'Con el calor específico del cobre:', ecuacion: [QQ, ' = 100 · 0,09 · 50 = ', pQ('450 cal')] }],
      respuesta: [QQ, ' = ', pQ('450 cal')] },
    { nivel: 1, titulo: '¿Cuánto subió?',
      enunciado: ['Una olla con 500 g de agua recibe 10 000 cal. ¿Cuánto sube su temperatura?'],
      datos: [D.calor, D.agua],
      solucion: [{ texto: 'Se despeja el cambio de temperatura:', ecuacion: [DT, ' = ', frac(QQ, ['m · ', CE]), ' = ', frac('10 000', '500 · 1'), ' = ', pT('20 °C')] }],
      respuesta: [DT, ' = ', pT('20 °C')] },
    { nivel: 1, titulo: 'El calor específico de un metal',
      enunciado: ['Una pieza de 200 g de un metal recibe 900 cal y su temperatura sube 50 °C. ¿Cuál es su calor específico?'],
      datos: [D.calor],
      solucion: [{ texto: 'Se despeja c:', ecuacion: [CE, ' = ', frac(QQ, ['m · ', DT]), ' = ', frac('900', '200 · 50'), ' = ', pC('0,09 cal/(g·°C)')] }],
      respuesta: [CE, ' = ', pC('0,09 cal/(g·°C)')] },
    { nivel: 1, titulo: 'La capacidad de una olla',
      enunciado: ['Una olla de aluminio vacía tiene una masa de 1 kg. ¿Cuál es su capacidad calorífica?'],
      datos: [D.capacidad, ['Aluminio: ', CE, ' = 0,22 cal/(g·°C)'], D.kg],
      solucion: [{ texto: 'La masa en gramos, 1000 g, por el calor específico:', ecuacion: [CAP, ' = 1000 · 0,22 = ', pC('220 cal/°C')] }],
      respuesta: [CAP, ' = ', pC('220 cal/°C')] },
    { nivel: 2, titulo: 'El mismo calor en joules',
      enunciado: ['Un vaso de tecnopor tiene 500 g de agua, que pasa de 20 °C a 30 °C. ¿Cuánto calor recibe, en joules?'],
      datos: [D.calor, D.aguaJ, D.kg],
      solucion: [
        { texto: 'Con c en J/(kg·°C), la masa va en kilogramos: 500 g = 0,5 kg.' },
        { texto: 'Se multiplica:', ecuacion: [QQ, ' = 0,5 · 4180 · 10 = ', pQ('20 900 J')] },
      ],
      respuesta: [QQ, ' = ', pQ('20 900 J')] },
    { nivel: 2, titulo: 'Un agua que se enfría',
      enunciado: ['Una taza con 300 g de agua pasa de 80 °C a 30 °C. ¿Cuánto calor gana o cede?'],
      datos: [D.calor, D.agua],
      solucion: [
        { texto: 'El cambio es final menos inicial, y sale negativo:', ecuacion: [DT, ' = 30 − 80 = −50 °C'] },
        { texto: 'El calor también sale negativo: el agua cede calor.', ecuacion: [QQ, ' = 300 · 1 · (−50) = ', pQ('−15 000 cal')] },
      ],
      respuesta: ['Cede ', pQ('15 000 cal')] },
    { nivel: 2, titulo: 'Kilojoules y kilogramos',
      enunciado: ['Una barra de 2 kg recibe 18 kJ de calor y su temperatura sube 20 °C. ¿Cuál es su calor específico, en J/(kg·°C)?'],
      datos: [D.calor, D.kj],
      solucion: [
        { texto: 'El calor en joules: 18 kJ = 18 000 J.' },
        { texto: 'Se despeja c:', ecuacion: [CE, ' = ', frac('18 000', '2 · 20'), ' = ', pC('450 J/(kg·°C)')] },
      ],
      respuesta: [CE, ' = ', pC('450 J/(kg·°C)')] },
    { nivel: 2, titulo: 'Otro cambio, el mismo cuerpo',
      enunciado: ['Un cuerpo pide 600 cal para pasar de 20 °C a 35 °C. ¿Cuánto calor pide para pasar de 35 °C a 75 °C?'],
      datos: [D.calor],
      solucion: [
        { texto: 'Masa y calor específico son los mismos: el calor es proporcional al cambio. Primero, 15 °C; después, 40 °C.', ecuacion: [frac(QQ, '40'), ' = ', frac('600', '15')] },
        { texto: 'Se despeja:', ecuacion: [QQ, ' = 40 · 40 = ', pQ('1600 cal')] },
      ],
      respuesta: [QQ, ' = ', pQ('1600 cal')] },
    { nivel: 2, titulo: 'El hervidor eléctrico',
      enunciado: ['Un hervidor de 2000 W calienta 1 kg de agua de 20 °C a 80 °C. Si todo su calor va al agua, ¿cuánto tarda?'],
      datos: [D.calor, D.aguaJ, D.potencia],
      solucion: [
        { texto: 'Primero el calor que pide el agua:', ecuacion: [QQ, ' = 1 · 4180 · 60 = 250 800 J'] },
        { texto: 'Cada segundo entran 2000 J:', ecuacion: ['t = ', frac('250 800', '2000'), ' = ', neg('125,4 s')] },
      ],
      respuesta: ['t = ', neg('125,4 s'), ', unos 2 minutos'] },
    { nivel: 3, titulo: 'Agua contra aceite',
      figura: olla({ tipo: 'vaso', lee: '?', titulo: 'agua: 3000 cal', abajo: '200 g' }, { tipo: 'vaso', lee: '?', titulo: 'aceite: 3000 cal', abajo: '200 g' }),
      enunciado: ['200 g de agua y 200 g de aceite reciben 3000 cal cada uno. ¿Cuánto más sube la temperatura del aceite que la del agua?'],
      alternativas: ['Nada más: suben igual', '15 °C más', 'Sube 7,5 °C menos', '30 °C más', '45 °C más'],
      datos: [D.calor, D.agua, ['Aceite: ', CE, ' = 0,5 cal/(g·°C)']],
      solucion: [
        { texto: 'Cada uno sube el calor entre su m · c:', ecuacion: ['agua: ', frac('3000', '200 · 1'), ' = 15 °C', SEP, 'aceite: ', frac('3000', '200 · 0,5'), ' = 30 °C'] },
        { texto: 'El aceite sube 30 − 15 = 15 °C más. «Nada más: suben igual» toma calor por temperatura; 7,5 °C menos multiplica por 0,5 en vez de dividir; 30 °C es la subida del aceite, no la diferencia; 45 °C suma las dos.' },
      ],
      respuesta: [neg('B'), ', ', pT('15 °C'), ' más'] },
    { nivel: 3, titulo: 'Un hervidor que pierde calor',
      enunciado: ['Un hervidor de 1500 W entrega al agua el 80 % de su energía. ¿Cuánto tarda en llevar 2 kg de agua de 15 °C a 75 °C?'],
      alternativas: ['334,4 s', 'unos 267,5 s', '418 000 s', '522,5 s', '418 s'],
      datos: [D.calor, D.aguaJ, D.potencia],
      solucion: [
        { texto: 'El agua pide 2 · 4180 · 60 = 501 600 J. Al agua llegan 0,8 · 1500 = 1200 W:', ecuacion: ['t = ', frac('501 600', '1200'), ' = ', neg('418 s')] },
        { texto: '334,4 s usa los 1500 W enteros; unos 267,5 s divide la potencia entre 0,8; 418 000 s pone la masa en gramos; 522,5 s aplica el 80 % dos veces.' },
      ],
      respuesta: [neg('E'), ', 418 s'] },
    { nivel: 3, titulo: 'La catarata que calienta',
      enunciado: ['El agua de una catarata cae 418 m. Si toda su energía de altura se volviera calor del agua, ¿cuánto subiría su temperatura?'],
      alternativas: ['0,1 °C', '1000 °C', '1 °C', 'unos 0,24 °C', '10 °C'],
      datos: ['Energía de altura: m · g · h', 'g = 10 m/s²', D.calor, D.aguaJ],
      solucion: [
        { texto: 'Cada kilogramo pierde g · h de energía de altura y la gana como calor; la masa se va:', ecuacion: ['m · 10 · 418 = m · 4180 · ', DT, SEP, DT, ' = ', pT('1 °C')] },
        { texto: '0,1 °C olvida g; 1000 °C usa c en J/(g·°C) con la masa en kilogramos; unos 0,24 °C divide además entre 4,18; 10 °C multiplica por g dos veces.' },
      ],
      respuesta: [neg('C'), ', ', pT('1 °C')] },
    { nivel: 3, titulo: 'La misma capacidad',
      enunciado: ['Se quiere un bloque de un metal que pida el mismo calor por grado que 400 g de agua. ¿Qué masa debe tener?'],
      alternativas: ['2 kg', '80 g', '400 g', '2000 kg', '200 g'],
      datos: [D.capacidad, D.agua, ['Metal: ', CE, ' = 0,2 cal/(g·°C)'], D.kg],
      solucion: [
        { texto: 'Se igualan las capacidades caloríficas:', ecuacion: ['m · 0,2 = 400 · 1', SEP, 'm = 2000 g = ', neg('2 kg')] },
        { texto: '80 g multiplica por 0,2 en vez de dividir; 400 g iguala las masas; 2000 kg confunde gramos con kilogramos; 200 g divide entre 2.' },
      ],
      respuesta: [neg('A'), ', 2 kg'] },
    { nivel: 3, titulo: 'Calor por minuto',
      enunciado: ['Una hornilla le entrega 150 cal por minuto a un trozo de 500 g. En 10 minutos, el trozo pasa de 20 °C a 50 °C. ¿Cuál es su calor específico?'],
      alternativas: ['0,01 cal/(g·°C)', '0,06 cal/(g·°C)', '0,15 cal/(g·°C)', '0,1 cal/(g·°C)', '10 cal/(g·°C)'],
      datos: [D.calor],
      solucion: [
        { texto: 'En 10 minutos recibe 1500 cal, y sube 30 °C:', ecuacion: [CE, ' = ', frac('1500', '500 · 30'), ' = ', pC('0,1 cal/(g·°C)')] },
        { texto: '0,01 usa solo un minuto de calor; 0,06 usa la temperatura final, 50 °C; 0,15 usa 20 °C como cambio; 10 invierte la fracción.' },
      ],
      respuesta: [neg('D'), ', ', pC('0,1 cal/(g·°C)')] },
  ];

  // Así se resuelve y Ahora tú: el calor con m, c y ΔT; el calor específico desde kJ y gramos (San Marcos 2026-I); el
  // tiempo de un hervidor (examen). Listas distintas para «Así se resuelve» (resuelto) y «Ahora tú».
  const MATC = { 1: 'agua', 0.5: 'aceite', 0.11: 'hierro', 0.22: 'aluminio' };
  function casoEspecifico(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const c0 = r.de([1, 0.5, 0.11, 0.22]), m = r.de(resuelto ? [150, 300] : [100, 200, 250, 400, 500]);
      const T1 = r.de(resuelto ? [15, 25] : [10, 20, 30]), T2 = r.de(resuelto ? [65, 75] : [50, 60, 80, 90]);
      const bien = m * c0 * (T2 - T1), err = [m * (T2 - T1), m * c0 * T2, m * (T2 - T1) / c0];
      return c0 !== 1 && exacto(bien, 1) && lejos(bien, v => `${f(v, 1)} cal`, ...err) && { tipo, c0, m, T1, T2, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const kJ = r.de(resuelto ? [9, 27] : [6, 12, 18, 36, 45]), g = r.de(resuelto ? [500, 1500] : [250, 400, 1000, 2000]), dT = r.de(resuelto ? [15, 30] : [10, 20, 25, 40]);
      const bien = kJ * 1000 / (g / 1000 * dT), err = [kJ * 1000 / (g * dT), kJ * 1000 / (g / 1000), kJ * 1000 / (g / 1000 * (dT + 20))];
      return exacto(bien, 1) && bien >= 100 && bien <= 5000 && lejos(bien, v => `${f(v, 3)} J/(kg·°C)`, ...err) && { tipo, kJ, g, dT, bien, err };
    });
    return elegir(() => {
      const P = r.de(resuelto ? [1000, 2500] : [1200, 1500, 2000]), kg = r.de(resuelto ? [0.5, 1.5] : [1, 2, 0.8]), T1 = 20, T2 = r.de(resuelto ? [60, 90] : [70, 80, 100]);
      const bien = kg * 4180 * (T2 - T1) / P, err = [1000 * bien, kg * 4180 * T2 / P, bien / 4.18];
      return lejos(bien, v => `${f(v, 1)} s`, ...err) && { tipo, P, kg, T1, T2, bien, err };
    });
  }

  const especifico = {
    id: 'calor-especifico',
    titulo: 'Calor y calor específico',
    pregunta: '¿De qué depende el calor que sube la temperatura de un cuerpo?',
    temas: ['Calor específico y capacidad calorífica'],
    pieza: 'fis-calor',
    aprendizaje: 'El calor que cambia la temperatura crece con la masa, con el calor específico del material y con el cambio: Q = m · c · ΔT.',
    actividad: 'Darle calor a una olla con agua y ver cuánto sube su temperatura.',
    lee: {
      tarjetas: [
        { titulo: 'Calor no es temperatura', texto: ['El calor, ', QQ, ', es energía que pasa de lo más caliente a lo más frío, como de la hornilla a la olla. La temperatura es lo que marca el termómetro. Una olla grande y una taza pueden estar a la misma temperatura y haber recibido calores muy distintos.'],
          dibujo: olla({ tipo: 'olla', nivel: 0.45, lee: '20 °C', titulo: '200 g de agua', fuego: true }) },
        { titulo: 'Calorías', texto: ['El calor se mide en calorías: una caloría (cal) sube 1 °C a 1 g de agua. Una kilocaloría (kcal) son 1000 cal. En joules, 1 cal ≈ 4,18 J. La masa, m, va en gramos cuando el calor va en calorías.'] },
        { titulo: 'Qué mirar al jugar', texto: ['La olla tiene agua a 20 °C. Dale calor con la hornilla y mira el termómetro. Después cambia la cantidad de agua y vuelve a probar con el mismo calor.'] },
      ],
    },
    ejemplos: EJEMPLOS_ESPECIFICO,
    juega: {
      pieza: 'fis-calor',
      consigna: 'Una olla con agua a 20 °C sobre la hornilla. Tú decides cuánto calor le da.',
      mision: {
        texto: 'Lleva el agua a 45 °C.',
        logrado: val => Math.abs(T_OLLA(val) - 45) < 1e-9,
        bien: 'Listo: 45 °C. Prueba con la otra cantidad de agua: ¿cuánto calor pide?',
        pista: 'Sube el calor de a poco y mira el termómetro.',
      },
      voz: '¿Más agua pide más calor para subir lo mismo?',
      leyenda: [
        { s: QQ, t: 'calor que da la hornilla' },
        { s: 'm', t: 'masa de agua en la olla' },
        { s: 'cal', t: 'caloría; 1 kcal son 1000 cal' },
      ],
      controles: [
        { id: 'm', etiqueta: 'Agua en la olla, m', opciones: [{ valor: 200, texto: '200 g' }, { valor: 400, texto: '400 g' }], inicio: 200 },
        { id: 'q', etiqueta: 'Calor que da la hornilla, Q', color: 'c-f', min: 0, max: 10, paso: 0.5, inicio: 1, unidad: 'kcal', decimales: 1 },
      ],
      dibujo: val => ollaJuego(val),
      lectura: val => [QQ, ` = ${f(1000 * val.q)} cal suben ${f(val.m)} g de agua ${f(1000 * val.q / val.m, 1)} °C`],
      minimo: 3,
    },
    predice: {
      pregunta: 'A 200 g de agua, 2000 cal la suben 10 °C. Las mismas 2000 cal se le dan a 200 g de arena seca que está a 20 °C. ¿Hasta qué temperatura llega la arena?',
      datos: ['Para subir 1 °C, cada gramo de agua pide 1 cal', 'Para subir 1 °C, cada gramo de arena seca pide 0,2 cal'],
      opciones: [
        { id: 'c', texto: '70 °C', correcta: true },
        { id: 'igual', texto: '30 °C', error: 'Q6',
          siFuera: 'Es cierto que reciben el mismo calor. Pero calor y temperatura no son lo mismo: la arena pide menos calor por grado y sube más que el agua. Subir 10 °C, como el agua, la dejaría en 30 °C.' },
        { id: 'por', texto: '22 °C', error: 'CE-INV',
          siFuera: 'Es cierto que la arena es distinta del agua y que el 0,2 importa. Pero pide menos calor por grado: con el mismo calor sube más, no menos. Multiplicar por 0,2 da solo 2 °C de subida.' },
        { id: 'cambio', texto: '50 °C', error: 'CE-FINAL',
          siFuera: 'Es cierto que la arena sube 50 °C. Pero eso es el cambio; la arena empezó a 20 °C, y la pregunta es a qué temperatura llega.' },
      ],
      dibujo: vasos('30 °C', '?'),
      revelar: vasos('30 °C', '70 °C'),
      coincide: 'Coincide: la arena pide cinco veces menos calor por grado y sube 50 °C: de 20 °C a 70 °C.',
    },
    mira: {
      haz: ['Calienta la arena', 'Súmale los 20 °C', 'Mira el cuerpo entero', 'Pásalo a joules', 'Enfría el agua'],
      pieza: 'fis-calor',
      datos: { pasos: [
        { escena: 'olla', recipientes: [{ tipo: 'vaso', lee: '30 °C', titulo: 'agua: 2000 cal', abajo: '200 g' }, { tipo: 'vaso', contenido: 'arena', lee: '?', titulo: 'arena: 2000 cal', abajo: '200 g' }] },
        { escena: 'olla', recipientes: [{ tipo: 'vaso', lee: '30 °C', titulo: 'agua: sube 10 °C', abajo: '200 g' }, { tipo: 'vaso', contenido: 'arena', lee: '?', titulo: 'arena: sube 50 °C', abajo: '200 g' }] },
        { escena: 'olla', recipientes: [{ tipo: 'vaso', lee: '30 °C', titulo: 'agua', abajo: '200 g' }, { tipo: 'vaso', contenido: 'arena', lee: '70 °C', titulo: 'arena', abajo: '200 g' }] },
        { escena: 'olla', recipientes: [{ tipo: 'vaso', contenido: 'arena', lee: '70 °C', titulo: 'arena', abajo: 'C = 40 cal/°C', colorAbajo: 'i' }] },
        { escena: 'olla', recipientes: [{ tipo: 'olla', nivel: 0.45, lee: '30 °C', titulo: '200 g de agua', fuego: true, abajo: 'Q = 2000 cal ≈ 8360 J', colorAbajo: 'f' }] },
        { escena: 'olla', recipientes: [{ tipo: 'vaso', lee: '20 °C', titulo: 'agua que se enfría', abajo: 'Q = −2000 cal', colorAbajo: 'f' }] },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El agua subió 10 °C con 2000 cal porque cada gramo pide 1 cal por cada grado: son 200 gramos y 10 grados. Ese calor por gramo y por grado es el calor específico, c.', ecuacion: [QQ, ' = m · ', CE, ' · ', DT, ' = 200 · 1 · 10 = 2000 cal'] },
        { estado: { paso: 1 }, texto: 'La arena pide cinco veces menos calor por gramo y por grado: con el mismo calor sube cinco veces más.', ecuacion: [DT, ' = ', frac(QQ, ['m · ', CE]), ' = ', frac('2000', '200 · 0,2'), ' = 50 °C'] },
        { estado: { paso: 2 }, texto: 'Las 2000 cal dan el cambio. La arena empezó a 20 °C, así que la temperatura a la que llega se suma.', ecuacion: [TT, ' = 20 + 50 = 70 °C'] },
        { estado: { paso: 3 }, texto: 'Lo que pide el cuerpo entero por cada grado es su capacidad calorífica, C: la masa por el calor específico.', ecuacion: [CAP, ' = m · ', CE, ' = 200 · 0,2 = 40 cal/°C'] },
        { estado: { paso: 4 }, texto: 'En joules, cada caloría vale unos 4,18 J. Por eso el agua tiene un calor específico de unos 4180 J por kilogramo y por grado.', ecuacion: ['2000 · 4,18 = 8360 J', SEP, 'agua: ', CE, ' ≈ 4180 J/(kg·°C)'] },
        { estado: { paso: 5 }, texto: 'Si el cuerpo se enfría, el cambio de temperatura es negativo y el calor también: el cuerpo cede calor en vez de recibirlo.', ecuacion: [QQ, ' = 200 · 1 · (20 − 30) = −2000 cal'] },
      ],
    },
    regla: {
      texto: 'El calor que cambia la temperatura de un cuerpo crece con su masa, su calor específico c y el cambio de temperatura. El agua pide 1 cal por gramo y por grado; casi todo, menos. La capacidad calorífica C (mayúscula) es m · c: lo que pide el cuerpo entero por grado. Si se enfría, Q sale negativo: lo cede.',
      ecuacion: [QQ, ' = m · ', CE, ' · ', DT, SEP, CAP, ' = m · ', CE],
      condicion: 'el cuerpo sigue sólido, líquido o gas mientras se calienta o se enfría, y su calor específico se toma constante en ese tramo.',
      voz: 'Más masa, más c o más ΔT: más calor.',
      dibujo: vasos('30 °C', '70 °C'),
    },
    mundo: {
      hecho: 'El océano recibió casi todo el calor de más',
      parrafos: [
        'Desde hace décadas, la Tierra recibe del Sol más energía de la que devuelve al espacio. Según la NASA, cerca del 90 % de ese calor de más terminó en el océano, y no en el aire. Aun así, la temperatura del mar subió mucho menos de lo que habría subido la del aire.',
        ['El agua pide mucho más calor por cada grado que el aire, y en el océano hay muchísima masa de agua:',
          { linea: [DT, ' = ', frac(QQ, ['m · ', CE])] },
          'Con una masa enorme y un calor específico grande, el mismo calor da un cambio de temperatura chico.'],
      ],
      pregunta: {
        texto: 'Cierta cantidad de calor sube 1 °C a 1 kg de agua. El aire pide unas 0,24 cal por gramo y por grado. Si esa misma cantidad de calor se le da a 1 kg de aire, ¿cuánto sube?',
        opciones: [
          { id: 'c', texto: 'Unos 4 °C', correcta: true },
          { id: 'igual', texto: '1 °C, porque recibe el mismo calor', error: 'Q6',
            siFuera: 'Es cierto que recibe el mismo calor. Pero el aire pide menos calor por cada grado que el agua, así que ese calor lo sube más.' },
          { id: 'por', texto: 'Unos 0,24 °C', error: 'CE-INV',
            siFuera: 'Es cierto que el 0,24 importa. Pero el aire pide menos calor por grado: con el mismo calor sube más, y se divide entre 0,24, no se multiplica.' },
        ],
        porque: 'El mismo calor con la misma masa: el cambio de temperatura es el calor entre m · c, y 1 entre 0,24 da unos 4 °C.',
      },
      fuente: 'NASA Earth Indicators, «Ocean Warming» (cerca del 90 % del calor de más está en el océano).',
    },
    resuelve: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm + 900), q = casoEspecifico(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`${q.c0 === 0.5 ? `Una olla tiene ${f(q.m)} g de aceite que` : `Un trozo de ${MATC[q.c0]} de ${f(q.m)} g`} pasa de ${f(q.T1)} °C a ${f(q.T2)} °C. ¿Cuánto calor recibe ${q.c0 === 0.5 ? 'el aceite' : ''}?`.replace(' ?', '?')],
            datos: [D.calor, [`${MATC[q.c0][0].toUpperCase() + MATC[q.c0].slice(1)}: `, CE, ` = ${f(q.c0)} cal/(g·°C)`]],
            pasos: [
              { tipo: 'pide', texto: ['Piden el calor ', QQ, ', en calorías.'] },
              { tipo: 'datos', texto: `La masa, ${f(q.m)} g; el calor específico, ${f(q.c0)} cal/(g·°C); y las temperaturas, ${f(q.T1)} °C y ${f(q.T2)} °C.` },
              { tipo: 'regla', texto: 'Masa por calor específico por cambio de temperatura; el cambio es final menos inicial.', ecuacion: [QQ, ' = m · ', CE, ' · ', DT] },
              { tipo: 'cuentas', texto: `El cambio: ${f(q.T2)} − ${f(q.T1)} = ${f(q.T2 - q.T1)} °C.`, ecuacion: [QQ, ` = ${f(q.m)} · ${f(q.c0)} · ${f(q.T2 - q.T1)} = `, pQ(`${f(q.bien, 1)} cal`)] },
              { tipo: 'sentido', texto: `Menos que si fuera agua (${f(q.m * (q.T2 - q.T1))} cal): su calor específico es menor que el del agua.` },
            ],
            respuesta: [QQ, ' = ', pQ(`${f(q.bien, 1)} cal`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un bloque de ${f(q.g)} g recibe ${f(q.kJ)} kJ de calor y su temperatura sube ${f(q.dT)} °C. ¿Cuál es su calor específico en J/(kg·°C)?`],
            datos: [D.calor, D.unidJ, D.kj, D.kg],
            pasos: [
              { tipo: 'pide', texto: ['Piden el calor específico ', CE, ', en J/(kg·°C).'] },
              { tipo: 'datos', texto: `El calor, ${f(q.kJ)} kJ = ${f(q.kJ * 1000)} J; la masa, ${f(q.g)} g = ${f(q.g / 1000, 3)} kg; el cambio, ${f(q.dT)} °C.` },
              { tipo: 'regla', texto: 'Se despeja c de la fórmula del calor, con todo en las unidades que pide la respuesta.', ecuacion: [CE, ' = ', frac(QQ, ['m · ', DT])] },
              { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [CE, ' = ', frac(f(q.kJ * 1000), `${f(q.g / 1000, 3)} · ${f(q.dT)}`), ' = ', pC(`${f(q.bien, 3)} J/(kg·°C)`)] },
              { tipo: 'sentido', texto: q.bien < 4180 ? 'Menos que el agua, 4180 J/(kg·°C): un sólido común pide menos calor por grado.' : 'Del orden del agua: un material que pide mucho calor por grado.' },
            ],
            respuesta: [CE, ' = ', pC(`${f(q.bien, 3)} J/(kg·°C)`)],
          };
        }
        return {
          enunciado: [`Un hervidor de ${f(q.P)} W calienta ${f(q.kg)} kg de agua de ${f(q.T1)} °C a ${f(q.T2)} °C. Si todo su calor va al agua, ¿cuánto tarda?`],
          datos: [D.calor, D.aguaJ, D.potencia],
          pasos: [
            { tipo: 'pide', texto: 'Piden el tiempo t, en segundos.' },
            { tipo: 'datos', texto: `La potencia, ${f(q.P)} W; la masa, ${f(q.kg)} kg; el cambio, ${f(q.T2 - q.T1)} °C.` },
            { tipo: 'regla', texto: 'El calor que pide el agua es el que entrega el hervidor en ese tiempo.', ecuacion: [QQ, ' = m · ', CE, ' · ', DT, SEP, QQ, ' = P · t'] },
            { tipo: 'cuentas', texto: `El agua pide ${f(q.kg)} · 4180 · ${f(q.T2 - q.T1)} = ${f(q.kg * 4180 * (q.T2 - q.T1))} J.`, ecuacion: ['t = ', frac(f(q.kg * 4180 * (q.T2 - q.T1)), f(q.P)), ' = ', neg(`${f(q.bien, 1)} s`)] },
            { tipo: 'sentido', texto: 'Unos minutos: lo que tarda de verdad un hervidor.' },
          ],
          respuesta: ['t = ', neg(`${f(q.bien, 1)} s`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm), q = casoEspecifico((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`¿Cuánto calor hay que darle a ${f(q.m)} g de ${MATC[q.c0]} para llevarlo de ${f(q.T1)} °C a ${f(q.T2)} °C?`],
            datos: [D.calor, [`${MATC[q.c0][0].toUpperCase() + MATC[q.c0].slice(1)}: `, CE, ` = ${f(q.c0)} cal/(g·°C)`]],
            opciones: opciones(q.bien, [
              { id: 'sin-c', valor: q.err[0], error: 'CE-SIN-C', siFuera: t => `Usar la masa y el cambio está bien, pero falta el calor específico: así sería para agua. Sin c sale ${t}.` },
              { id: 'final', valor: q.err[1], error: 'CE-FINAL', siFuera: t => `Multiplicar m por c está bien, pero va el cambio de temperatura, no la temperatura final. Con la final sale ${t}.` },
              { id: 'div', valor: q.err[2], error: 'CE-INV', siFuera: t => `Usar m, c y el cambio está bien, pero c se multiplica: un material de c chico pide menos calor. Dividiendo sale ${t}.` },
            ], v => `${f(v, 1)} cal`),
            solucion: { texto: `Masa por c por el cambio, ${f(q.T2 - q.T1)} °C:`, ecuacion: [QQ, ` = ${f(q.m)} · ${f(q.c0)} · ${f(q.T2 - q.T1)} = `, pQ(`${f(q.bien, 1)} cal`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Una pieza de ${f(q.g)} g recibe ${f(q.kJ)} kJ y su temperatura pasa de 20 °C a ${f(q.dT + 20)} °C. ¿Cuál es su calor específico, en J/(kg·°C)?`],
            datos: [D.calor, D.unidJ, D.kj, D.kg],
            opciones: opciones(q.bien, [
              { id: 'gramos', valor: q.err[0], error: 'CE-GRAMOS', siFuera: t => `Pasar los kJ a joules está bien, pero en J/(kg·°C) la masa va en kilogramos. Con gramos sale ${t}.` },
              { id: 'sin-dt', valor: q.err[1], error: 'CE-SIN-DT', siFuera: t => `Pasar a joules y a kilogramos está bien, pero c es el calor por kilogramo y por grado: falta dividir entre el cambio, ${f(q.dT)} °C. Sin él sale ${t}.` },
              { id: 'final', valor: q.err[2], error: 'CE-FINAL', siFuera: t => `Despejar c está bien, pero va el cambio, ${f(q.dT)} °C, no la temperatura final. Con ${f(q.dT + 20)} °C sale ${t}.` },
            ], v => `${f(v, 3)} J/(kg·°C)`),
            solucion: { texto: `Con ${f(q.kJ * 1000)} J, ${f(q.g / 1000, 3)} kg y un cambio de ${f(q.dT)} °C:`, ecuacion: [CE, ` = ${f(q.kJ * 1000)} / (${f(q.g / 1000, 3)} · ${f(q.dT)}) = `, pC(`${f(q.bien, 3)} J/(kg·°C)`)] },
          };
        }
        return {
          pregunta: [`Un hervidor de ${f(q.P)} W calienta ${f(q.kg)} kg de agua de ${f(q.T1)} °C a ${f(q.T2)} °C. Si todo el calor va al agua, ¿cuánto tarda?`],
          datos: [D.calor, D.aguaJ, D.potencia],
          opciones: opciones(q.bien, [
            { id: 'gramos', valor: q.err[0], error: 'CE-GRAMOS', siFuera: t => `Dividir el calor entre la potencia está bien, pero c está en J/(kg·°C): la masa va en kilogramos. Con gramos sale ${t}.` },
            { id: 'final', valor: q.err[1], error: 'CE-FINAL', siFuera: t => `Dividir entre la potencia está bien, pero el agua sube ${f(q.T2 - q.T1)} °C, no ${f(q.T2)} °C. Con la temperatura final sale ${t}.` },
            { id: 'cal', valor: q.err[2], error: 'CE-UNIDADES', siFuera: t => `Dividir entre la potencia está bien, pero el calor ya está en joules; dividir otra vez entre 4,18 da ${t}.` },
          ], v => `${f(v, 1)} s`),
          solucion: { texto: `El agua pide ${f(q.kg * 4180 * (q.T2 - q.T1))} J, y entran ${f(q.P)} J cada segundo:`, ecuacion: ['t = ', neg(`${f(q.bien, 1)} s`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 4: cambios de fase y calor latente. 100 g de hielo a −20 °C en una olla, a nivel del mar; la curva temperatura–
  // calor al lado. 1 kcal lo lleva a 0 °C (100 · 0,5 · 20), 8 kcal lo funden (100 · 80) y cada kcal más sube el agua
  // 10 °C. Se reserva: qué pasa con la temperatura del agua que ya hierve en Juliaca si se dobla el fuego (Predice; Q7 y
  // Q9, Georgiou y Sharma 2010).
  // =====================================================================================================================
  const fundidos = q => Math.min(100, Math.max(0, (q - 1) * 1000 / 80));
  const estadoFase = q => (q <= 1 ? { T: -20 + 20 * q, hielo: 100 } : q <= 9 ? { T: 0, hielo: 100 - fundidos(q) } : { T: 10 * (q - 9), hielo: 0 });
  const CURVA_HIELO = [[0, -20], [1, 0], [9, 0], [16, 70]];
  const faseJuego = val => {
    const e = estadoFase(val.q);
    return FIG({ escena: 'fase', hielo: e.hielo / 100, agua: 0.2 + 0.35 * (100 - e.hielo) / 100, lee: `${f(e.T, 0)} °C`, puntos: CURVA_HIELO, qmax: 16, tmin: -20, tmax: 100, q: val.q, T: e.T });
  };
  const hierve = (lee, abajo) => FIG({ escena: 'olla', recipientes: [{ tipo: 'olla', nivel: 0.6, lee, burbujas: true, fuego: true, titulo: 'en Juliaca, ya hierve', abajo }] });
  const CURVA_TODA = [[0, -20], [1, 0], [9, 0], [19, 100], [73, 100]];
  const ejeFase = (puntos = []) => EJES({
    x: { min: 0, max: 75, paso: 15, nombre: 'Q', unidad: 'kcal', decimales: 0, color: 'f' },
    y: { min: -20, max: 120, paso: 20, nombre: 'T', unidad: '°C', decimales: 0, color: 'h' },
    curvas: [{ puntos: CURVA_TODA, color: 'h' }], puntos,
  });

  // Ejemplos de la idea 4. Cuentas rehechas aparte en temperatura-y-calor.test.js: 50·80; 20·540; 1600/80; 200·0,5·15;
  // 10·540; 100·0,5·10 + 100·80; 40·80 + 40·30; 50·60 + 50·540; 400·5/25; 2·334; 10·0,5·20 + 10·80 + 10·100 + 10·540;
  // (4400 − 1000)/80; 5·540 + 5·60; 2000·8/200 con 2000 = 200·50/5; 500·80 + 100·540. Letras de nivel 3: E, C, D, B, A.
  const EJEMPLOS_FASE = [
    { nivel: 1, titulo: 'Fundir hielo a 0 °C',
      figura: FIG({ escena: 'olla', recipientes: [{ tipo: 'vaso', contenido: 'hielo-agua', hielo: 1, nivel: 0.2, lee: '0 °C', titulo: '50 g de hielo', abajo: 'Q = ?', colorAbajo: 'f' }] }),
      enunciado: ['¿Cuánto calor hace falta para fundir 50 g de hielo que ya está a 0 °C?'],
      datos: [D.latente, D.fusion],
      solucion: [{ texto: 'Ya está a 0 °C: todo el calor va a fundirlo, gramo por gramo.', ecuacion: [QQ, ' = 50 · 80 = ', pQ('4000 cal')] }],
      respuesta: [QQ, ' = ', pQ('4000 cal')] },
    { nivel: 1, titulo: 'Evaporar el agua que hierve',
      enunciado: ['En una olla quedan 20 g de agua hirviendo a 100 °C. ¿Cuánto calor hace falta para evaporarla toda?'],
      datos: [D.latente, D.vaporiza],
      solucion: [{ texto: 'Ya hierve: el calor solo la vuelve vapor.', ecuacion: [QQ, ' = 20 · 540 = ', pQ('10 800 cal')] }],
      respuesta: [QQ, ' = ', pQ('10 800 cal')] },
    { nivel: 1, titulo: '¿Cuánto hielo se funde?',
      enunciado: ['Un trozo grande de hielo a 0 °C recibe 1600 cal. ¿Cuántos gramos se funden?'],
      datos: [D.latente, D.fusion],
      solucion: [{ texto: 'Cada gramo pide 80 cal: se divide.', ecuacion: ['m = ', frac('1600', '80'), ' = ', neg('20 g')] }],
      respuesta: ['m = ', neg('20 g')] },
    { nivel: 1, titulo: 'El hielo del congelador',
      enunciado: ['200 g de hielo salen del congelador a −15 °C. ¿Cuánto calor necesitan para llegar a 0 °C, sin fundirse?'],
      datos: [D.calor, D.hielo, D.fusion],
      solucion: [{ texto: 'Solo se calienta el hielo, sin fundirlo: no entra el calor latente.', ecuacion: [QQ, ' = 200 · 0,5 · 15 = ', pQ('1500 cal')] }],
      respuesta: [QQ, ' = ', pQ('1500 cal')] },
    { nivel: 1, titulo: 'El vapor que se condensa',
      enunciado: ['10 g de vapor a 100 °C se vuelven agua a 100 °C sobre una tapa. ¿Cuánto calor ceden?'],
      datos: [D.latente, D.vaporiza],
      solucion: [{ texto: 'Al condensarse, el vapor devuelve lo mismo que pidió para evaporarse:', ecuacion: [QQ, ' = 10 · 540 = ', pQ('5400 cal')] }],
      respuesta: ['Ceden ', pQ('5400 cal')] },
    { nivel: 2, titulo: 'Del congelador a agua',
      figura: EJES({ x: { min: 0, max: 10, paso: 2, nombre: 'Q', unidad: 'kcal', decimales: 0, color: 'f' }, y: { min: -20, max: 20, paso: 10, nombre: 'T', unidad: '°C', decimales: 0, color: 'h' }, curvas: [{ puntos: [[0, -10], [0.5, 0], [8.5, 0]], color: 'h' }], puntos: [{ x: 8.5, y: 0, color: 'h', rotulo: '?' }] }),
      enunciado: ['100 g de hielo a −10 °C se vuelven agua a 0 °C. ¿Cuánto calor reciben?'],
      datos: [D.calor, D.hielo, D.latente, D.fusion],
      solucion: [
        { texto: 'Dos tramos: calentar el hielo hasta 0 °C y fundirlo.', ecuacion: ['100 · 0,5 · 10 = 500 cal', SEP, '100 · 80 = 8000 cal'] },
        { texto: 'Se suman:', ecuacion: [QQ, ' = 500 + 8000 = ', pQ('8500 cal')] },
      ],
      respuesta: [QQ, ' = ', pQ('8500 cal')] },
    { nivel: 2, titulo: 'Hielo hasta agua tibia',
      enunciado: ['40 g de hielo a 0 °C terminan como agua a 30 °C. ¿Cuánto calor reciben?'],
      datos: [D.calor, D.agua, D.latente, D.fusion],
      solucion: [
        { texto: 'Primero se funde, a 0 °C; después el agua sube 30 °C.', ecuacion: ['40 · 80 = 3200 cal', SEP, '40 · 1 · 30 = 1200 cal'] },
        { texto: 'Se suman:', ecuacion: [QQ, ' = 3200 + 1200 = ', pQ('4400 cal')] },
      ],
      respuesta: [QQ, ' = ', pQ('4400 cal')] },
    { nivel: 2, titulo: 'De agua tibia a vapor',
      enunciado: ['50 g de agua a 40 °C, a nivel del mar, terminan toda como vapor a 100 °C. ¿Cuánto calor reciben?'],
      datos: [D.calor, D.agua, D.latente, D.vaporiza],
      solucion: [
        { texto: 'El agua sube 60 °C y después se evapora.', ecuacion: ['50 · 1 · 60 = 3000 cal', SEP, '50 · 540 = 27 000 cal'] },
        { texto: 'Se suman:', ecuacion: [QQ, ' = 3000 + 27 000 = ', pQ('30 000 cal')] },
      ],
      respuesta: [QQ, ' = ', pQ('30 000 cal')] },
    { nivel: 2, titulo: 'Una meseta de cinco minutos',
      enunciado: ['Una hornilla da 400 cal por minuto a 25 g de hielo a 0 °C. El termómetro se queda en 0 °C durante 5 minutos. ¿Cuál es el calor latente de fusión?'],
      datos: [D.latente],
      solucion: [
        { texto: 'Mientras dura la meseta, todo el calor funde hielo: 400 · 5 = 2000 cal.' },
        { texto: 'Se reparte entre los gramos fundidos:', ecuacion: [LF, ' = ', frac('2000', '25'), ' = ', pL('80 cal/g')] },
      ],
      respuesta: [LF, ' = ', pL('80 cal/g')] },
    { nivel: 2, titulo: 'Fundir en joules',
      enunciado: ['¿Cuánto calor hace falta para fundir 2 kg de hielo que ya están a 0 °C, en kilojoules?'],
      datos: [D.latente, ['Fusión del hielo: ', LF, ' = 334 kJ/kg']],
      solucion: [
        { texto: 'El calor latente está por kilogramo: se multiplica por la masa en kilogramos.', ecuacion: [QQ, ' = 2 · 334 = ', pQ('668 kJ')] },
        { texto: 'Es lo mismo que 2000 g por 80 cal/g, dicho en kilojoules.' },
      ],
      respuesta: [QQ, ' = ', pQ('668 kJ')] },
    { nivel: 3, titulo: 'De hielo a vapor',
      enunciado: ['A nivel del mar, 10 g de hielo a −20 °C terminan todos como vapor a 100 °C. ¿Cuánto calor reciben?'],
      alternativas: ['6500 cal', '1900 cal', '1720 cal', '6200 cal', '7300 cal'],
      datos: [D.calor, D.hielo, D.agua, D.latente, D.fusion, D.vaporiza],
      solucion: [
        { texto: 'Cuatro tramos: calentar el hielo hasta 0 °C, fundirlo, calentar el agua hasta 100 °C y evaporarla.', ecuacion: ['10 · 0,5 · 20 = 100 cal', SEP, '10 · 80 = 800 cal', SEP, '10 · 1 · 100 = 1000 cal', SEP, '10 · 540 = 5400 cal'] },
        { texto: 'Se suman:', ecuacion: [QQ, ' = 100 + 800 + 1000 + 5400', SEP, QQ, ' = ', pQ('7300 cal')] },
        { texto: '6500 cal olvida fundir; 1900 cal olvida evaporar; 1720 cal suma los calores latentes sin multiplicarlos por la masa; 6200 cal cuenta solo los dos cambios de fase.' },
      ],
      respuesta: [neg('E'), ', ', pQ('7300 cal')] },
    { nivel: 3, titulo: 'Un calor que no alcanza',
      figura: EJES({ x: { min: 0, max: 10, paso: 2, nombre: 'Q', unidad: 'kcal', decimales: 0, color: 'f' }, y: { min: -20, max: 20, paso: 10, nombre: 'T', unidad: '°C', decimales: 0, color: 'h' }, curvas: [{ puntos: [[0, -20], [1, 0], [9, 0]], color: 'h' }], puntos: [{ x: 4.4, y: 0, color: 'h', rotulo: '4,4 kcal' }] }),
      enunciado: ['100 g de hielo a −20 °C reciben 4400 cal. ¿Cuántos gramos de hielo se funden?'],
      alternativas: ['55 g', '100 g', '42,5 g', '57,5 g', '30 g'],
      datos: [D.calor, D.hielo, D.latente, D.fusion],
      solucion: [
        { texto: 'Primero el hielo llega a 0 °C: 100 · 0,5 · 20 = 1000 cal. Quedan 3400 cal para fundir:', ecuacion: ['m = ', frac('3400', '80'), ' = ', neg('42,5 g')] },
        { texto: '55 g olvida calentar primero el hielo; 100 g supone que alcanza para todo; 57,5 g es lo que queda sin fundir; 30 g usa c = 1 para el hielo.' },
      ],
      respuesta: [neg('C'), ', 42,5 g'] },
    { nivel: 3, titulo: 'Vapor que termina tibio',
      enunciado: ['5 g de vapor a 100 °C se condensan y el agua que forman se enfría hasta 40 °C. ¿Cuánto calor ceden en total?'],
      alternativas: ['2700 cal', '300 cal', '3200 cal', '3000 cal', '2900 cal'],
      datos: [D.calor, D.agua, D.latente, D.vaporiza],
      solucion: [
        { texto: 'Condensarse cede 5 · 540 = 2700 cal; enfriarse 60 °C cede 5 · 1 · 60 = 300 cal.', ecuacion: [QQ, ' = 2700 + 300 = ', pQ('3000 cal')] },
        { texto: '2700 cal olvida el enfriamiento; 300 cal olvida la condensación; 3200 cal enfría hasta 0 °C; 2900 cal enfría 40 °C en vez de 60 °C.' },
      ],
      respuesta: [neg('D'), ', ', pQ('3000 cal')] },
    { nivel: 3, titulo: 'La meseta del termómetro',
      enunciado: ['Una hornilla pareja calienta 200 g de hielo a 0 °C. La meseta de 0 °C dura 8 min; después, el agua tarda 5 min en subir de 0 °C a 50 °C. ¿Cuál es el calor latente de fusión?'],
      alternativas: ['130 cal/g', '80 cal/g', '50 cal/g', '0,0125 cal/g', '16 000 cal/g'],
      datos: [D.calor, D.agua, D.latente],
      solucion: [
        { texto: 'En 5 min el agua recibe 200 · 1 · 50 = 10 000 cal: la hornilla da 10 000 / 5 = 2000 cal por minuto. En los 8 min de la meseta entran:', ecuacion: [QQ, ' = 2000 · 8 = 16 000 cal'] },
        { texto: 'Ese calor fundió los 200 g:', ecuacion: [LF, ' = ', frac('16 000', '200'), ' = ', pL('80 cal/g')] },
        { texto: '130 cal/g usa los 13 minutos; 50 cal/g usa 5 minutos de meseta; 0,0125 cal/g invierte la fracción; 16 000 cal/g no divide entre la masa.' },
      ],
      respuesta: [neg('B'), ', ', pL('80 cal/g')] },
    { nivel: 3, titulo: 'Hervir en Juliaca',
      enunciado: ['En Juliaca, 500 g de agua a 7 °C se calientan hasta que hierven y se evapora la quinta parte. ¿Cuánto calor recibió el agua?'],
      alternativas: ['94 000 cal', '100 500 cal', '310 000 cal', '54 000 cal', '40 000 cal'],
      datos: [D.calor, D.agua, D.latente, ['Vaporización: ', LV, ' ≈ 540 cal/g'], 'En Juliaca, a unos 0,62 atm, el agua hierve a unos 87 °C'],
      solucion: [
        { texto: 'El agua sube de 7 °C a 87 °C: 500 · 1 · 80 = 40 000 cal. Después se evaporan 100 g: 100 · 540 = 54 000 cal.', ecuacion: [QQ, ' = 40 000 + 54 000 = ', pQ('94 000 cal')] },
        { texto: '100 500 cal calienta hasta 100 °C; 310 000 cal evapora toda el agua; 54 000 cal olvida calentarla; 40 000 cal olvida evaporar.' },
      ],
      respuesta: [neg('A'), ', ', pQ('94 000 cal')] },
  ];

  // Así se resuelve y Ahora tú: el calor para fundir o evaporar una masa en kg, la suma de tres tramos (hielo bajo cero
  // hasta agua tibia) y la masa que se funde con un calor que no alcanza (examen). Listas distintas para cada uno.
  const calFmt = v => `${f(v)} cal`;
  function casoFase(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const kg = r.de(resuelto ? [0.5, 3] : [1, 2, 1.5, 4]), vap = r.de([false, true]), L = vap ? 540 : 80;
      const bien = kg * 1000 * L, err = [kg * 1000 * (vap ? 80 : 540), kg * L, 0];
      return lejos(bien, calFmt, ...err) && { tipo, kg, vap, L, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const m = r.de(resuelto ? [30, 60] : [20, 40, 50, 80]), Ti = r.de(resuelto ? [-8, -16] : [-10, -20, -30]), Tf = r.de(resuelto ? [15, 35] : [10, 20, 40]);
      const q1 = m * 0.5 * -Ti, q2 = m * 80, q3 = m * Tf, bien = q1 + q2 + q3, err = [q1 + q3, m * (Tf - Ti) + q2, q2];
      return lejos(bien, calFmt, ...err) && { tipo, m, Ti, Tf, q1, q2, q3, bien, err };
    });
    return elegir(() => {
      const m = r.de(resuelto ? [80, 150] : [100, 200, 120, 160]), Ti = r.de(resuelto ? [-10, -30] : [-20, -40, -15]), Q = r.de(resuelto ? [2400, 6000] : [3200, 4000, 5200, 8000]);
      const q1 = m * 0.5 * -Ti, bien = (Q - q1) / 80, err = [Q / 80, m, (Q - m * -Ti) / 80];
      return bien > 0 && bien < m && exacto(bien, 2) && err[2] > 0 && lejos(bien, v => `${f(v, 2)} g`, ...err) && { tipo, m, Ti, Q, q1, bien, err };
    });
  }

  const fase = {
    id: 'cambio-de-fase',
    titulo: 'Cambios de fase y calor latente',
    pregunta: '¿Adónde va el calor mientras el hielo se derrite o el agua hierve?',
    temas: ['Cambios de fase y calor latente'],
    pieza: 'fis-calor',
    aprendizaje: 'Mientras una sustancia pura cambia de fase, el calor cambia el estado y no la temperatura: Q = m · L, tramo por tramo.',
    actividad: 'Calentar hielo en una olla y seguir su temperatura en la curva.',
    lee: {
      tarjetas: [
        { titulo: 'Sólido, líquido y vapor', texto: ['El agua puede ser hielo, agua líquida o vapor: son sus tres fases. Pasar de una a otra es un cambio de fase: fundirse, hervir, congelarse o condensarse.'],
          dibujo: FIG({ escena: 'olla', recipientes: [{ tipo: 'olla', contenido: 'hielo-agua', hielo: 1, nivel: 0.25, lee: '−20 °C', titulo: '100 g de hielo', fuego: true }] }) },
        { titulo: 'El hielo del congelador', texto: ['El hielo no siempre está a 0 °C: el que sale del congelador puede estar a −20 °C. Como cualquier sólido, primero se calienta. Para el hielo, cada gramo pide 0,5 cal por cada grado, la mitad que el agua líquida.'] },
        { titulo: 'Qué mirar al jugar', texto: ['La olla tiene 100 g de hielo a −20 °C, a nivel del mar. A la derecha, la curva dice qué temperatura marca la olla según el calor recibido. Dale calor y mira el termómetro, el hielo y la curva.'] },
      ],
    },
    ejemplos: EJEMPLOS_FASE,
    juega: {
      pieza: 'fis-calor',
      consigna: 'Una olla con 100 g de hielo a −20 °C, sobre una hornilla pareja, a nivel del mar.',
      mision: {
        texto: 'Funde justo la mitad del hielo.',
        logrado: val => val.q === 5,
        bien: 'Listo: mitad hielo, mitad agua, y el termómetro sigue en 0 °C.',
        pista: 'Mira cuántos gramos de hielo quedan en la lectura.',
      },
      voz: '¿Por qué la curva se queda plana un buen rato?',
      leyenda: [
        { s: QQ, t: 'calor que dio la hornilla' },
        { s: TT, t: 'temperatura de lo que hay en la olla' },
        { s: 'kcal', t: 'kilocaloría: 1000 calorías' },
        { s: 'curva', t: 'temperatura según el calor recibido' },
      ],
      controles: [
        { id: 'q', etiqueta: 'Calor dado, Q', color: 'c-f', min: 0, max: 16, paso: 0.5, inicio: 0, unidad: 'kcal', decimales: 1 },
      ],
      dibujo: val => faseJuego(val),
      lectura: val => {
        const e = estadoFase(val.q);
        if (val.q <= 1) return [TT, ` = ${f(e.T, 0)} °C: 100 g de hielo que se calienta`];
        if (val.q <= 9) return [TT, ` = 0 °C: quedan ${f(e.hielo, 1)} g de hielo y ${f(100 - e.hielo, 1)} g de agua`];
        return [TT, ` = ${f(e.T, 0)} °C: 100 g de agua que se calienta`];
      },
      minimo: 3,
    },
    predice: {
      pregunta: 'En Juliaca, una olla con agua ya hierve. Se sube el fuego al doble. Mientras quede agua, ¿qué pasa con su temperatura?',
      datos: ['En Juliaca, a unos 0,62 atm, el agua hierve a unos 87 °C', 'A nivel del mar, a 1 atm, hierve a 100 °C'],
      opciones: [
        { id: 'c', texto: 'Sigue en 87 °C y el agua se evapora más rápido', correcta: true },
        { id: 'cien', texto: 'Sube hasta 100 °C, la temperatura de hervir', error: 'Q9',
          siFuera: 'Es cierto que a nivel del mar el agua hierve a 100 °C. Pero en Juliaca el aire aprieta menos y el agua hierve a unos 87 °C: ahí se queda, con poco o con mucho fuego.' },
        { id: 'sube', texto: 'Sube sin parar mientras le llegue más fuego', error: 'Q7',
          siFuera: 'Es cierto que más fuego da más calor por minuto. Pero mientras hierve, ese calor convierte agua en vapor y no sube la temperatura: se evapora más rápido.' },
        { id: 'baja', texto: 'Baja un poco, porque se evapora más agua', error: 'FA-BAJA',
          siFuera: 'Es cierto que evaporar se lleva calor. Pero la hornilla lo repone mientras quede agua: la temperatura se queda en la de hervir.' },
      ],
      dibujo: hierve('87 °C', 'fuego al doble: ?'),
      revelar: hierve('87 °C', 'fuego al doble: sigue en 87 °C'),
      coincide: 'Coincide: mientras hierve, el calor de más se va en volver vapor el agua. Se acaba antes.',
    },
    mira: {
      haz: ['Vuelve al hielo frío', 'Funde todo el hielo', 'Haz que hierva', 'Hiérvela en Juliaca', 'Suma los tramos'],
      pieza: 'fis-calor',
      datos: { pasos: [
        { escena: 'fase', hielo: 0.5, agua: 0.38, lee: '0 °C', puntos: CURVA_HIELO, qmax: 16, tmin: -20, tmax: 100, q: 5, T: 0 },
        { escena: 'fase', hielo: 1, agua: 0.2, lee: '0 °C', puntos: CURVA_HIELO, qmax: 16, tmin: -20, tmax: 100, q: 1, T: 0 },
        { escena: 'fase', hielo: 0, agua: 0.55, lee: '70 °C', puntos: CURVA_HIELO, qmax: 16, tmin: -20, tmax: 100, q: 16, T: 70 },
        { escena: 'olla', recipientes: [{ tipo: 'olla', nivel: 0.6, lee: '100 °C', burbujas: true, fuego: true, titulo: 'a nivel del mar', abajo: 'hierve: 540 cal por gramo' }] },
        { escena: 'olla', recipientes: [{ tipo: 'olla', nivel: 0.6, lee: '100 °C', burbujas: true, titulo: 'nivel del mar' }, { tipo: 'olla', nivel: 0.6, lee: '87 °C', burbujas: true, titulo: 'Juliaca' }] },
        { escena: 'fase', hielo: 0, agua: 0.55, lee: '70 °C', puntos: CURVA_HIELO, qmax: 16, tmin: -20, tmax: 100, q: 16, T: 70 },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Mientras queda hielo, todo el calor se usa en fundirlo y el termómetro no se mueve de 0 °C. Cada gramo pide 80 cal: es el calor latente de fusión, L.', ecuacion: [QQ, ' = m · ', LF, ' = 100 · 80 = 8000 cal'] },
        { estado: { paso: 1 }, texto: 'Antes de fundirse, el hielo subió de −20 °C a 0 °C como cualquier sólido, con su calor específico de 0,5.', ecuacion: [QQ, ' = 100 · 0,5 · 20 = 1000 cal'] },
        { estado: { paso: 2 }, texto: 'Cuando ya no queda hielo, el agua líquida vuelve a subir, con c = 1: cada kilocaloría la sube 10 °C.', ecuacion: [QQ, ' = 100 · 1 · 70 = 7000 cal'] },
        { estado: { paso: 3 }, texto: 'Si se sigue calentando, el agua hierve y aparece otra meseta, más larga: cada gramo pide 540 cal para volverse vapor.', ecuacion: [QQ, ' = m · ', LV, ' = 100 · 540 = 54 000 cal'] },
        { estado: { paso: 4 }, texto: 'El punto de ebullición, la temperatura de hervir, depende de la presión del aire. En Juliaca, a unos 0,62 atm, el agua hierve a unos 87 °C. Más fuego no la sube: evapora antes.', ecuacion: ['nivel del mar: 100 °C', SEP, 'Juliaca: unos 87 °C'] },
        { estado: { paso: 5 }, texto: 'Un proceso con varios tramos se calcula por partes: los que suben la temperatura con m · c · ΔT, los cambios de fase con m · L, y se suman.', ecuacion: [QQ, ' = 1000 + 8000 + 7000 = 16 000 cal'] },
      ],
    },
    regla: {
      texto: 'Mientras una sustancia pura cambia de fase, el calor que entra cambia el estado y no la temperatura: cada gramo pide su calor latente L. Al revés, al congelarse o condensarse, lo devuelve. Fuera de los cambios de fase, la temperatura cambia con m · c · ΔT. Un proceso con varios tramos se calcula tramo por tramo y se suma.',
      ecuacion: [QQ, ' = m · ', LL, SEP, 'agua: ', LF, ' = 80 cal/g', SEP, LV, ' = 540 cal/g'],
      condicion: 'la sustancia es pura, la presión del aire no cambia mientras dura el cambio y las dos fases están juntas, a la temperatura de cambio que corresponde a esa presión.',
      voz: 'En la meseta, el calor cambia la fase.',
      dibujo: ejeFase([{ x: 9, y: 0, color: 'h', rotulo: 'funde' }, { x: 73, y: 100, color: 'h', rotulo: 'hierve' }]),
    },
    mundo: {
      hecho: 'Se riegan los cultivos para salvarlos de la helada',
      parrafos: [
        'En las noches de helada, algunos agricultores rocían agua sobre sus plantas sin parar, hasta que en la mañana el hielo empieza a derretirse. Parece raro, porque el agua se congela encima de las hojas. Pero las guías agrarias de Florida y California explican que justo ese congelamiento protege a la planta del frío.',
        ['Cuando el agua se congela, devuelve el calor latente que pidió para fundirse, y lo entrega sin bajar de 0 °C:',
          { linea: [QQ, ' = m · ', LF] },
          'Mientras siga llegando agua que se congela, la hoja se queda cerca de 0 °C y no baja hasta la temperatura de la helada.'],
      ],
      pregunta: {
        texto: '¿Cuánto calor entrega 1 kg de agua a 0 °C al congelarse por completo?',
        opciones: [
          { id: 'c', texto: '80 kcal', correcta: true },
          { id: 'nada', texto: 'Nada, porque su temperatura no cambia', error: 'Q7',
            siFuera: 'Es cierto que se queda en 0 °C. Pero en un cambio de fase el calor no mueve el termómetro: cambia el estado. Al congelarse, cada gramo entrega 80 cal.' },
          { id: 'vapor', texto: '540 kcal', error: 'FA-OTRA-L',
            siFuera: 'Es cierto que se usa un calor latente. Pero 540 cal por gramo es el de hervir; el de congelarse es el de fusión, 80 cal por gramo.' },
          { id: 'kg', texto: '80 cal', error: 'FA-KG',
            siFuera: 'Es cierto que cada gramo entrega 80 cal. Pero 1 kg son 1000 g: el total es 80 000 cal, o sea 80 kcal.' },
        ],
        porque: 'Al congelarse, cada gramo devuelve su calor latente de fusión, 80 cal: 1000 g por 80 cal dan 80 000 cal, que son 80 kcal.',
      },
      fuente: 'UF/IFAS Extension, «Cold protection» (calor de fusión); UC Davis Biometeorology, protección contra heladas con aspersores (Snyder, FAO).',
    },
    resuelve: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm + 900), q = casoFase(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [q.vap ? `A nivel del mar, una olla tiene ${f(q.kg)} kg de agua que ya hierve a 100 °C. ¿Cuánto calor hace falta para evaporarla por completo?` : `${f(q.kg)} kg de hielo ya están a 0 °C. ¿Cuánto calor hace falta para fundirlos por completo?`],
            datos: [D.latente, D.fusion, D.vaporiza, D.kg],
            pasos: [
              { tipo: 'pide', texto: ['Piden el calor ', QQ, ' de un cambio de fase.'] },
              { tipo: 'datos', texto: `La masa, ${f(q.kg)} kg, que son ${f(q.kg * 1000)} g; ${q.vap ? 'el agua ya hierve' : 'el hielo ya está a 0 °C'}.` },
              { tipo: 'regla', texto: `No cambia la temperatura: todo el calor es latente, de ${q.vap ? 'vaporización' : 'fusión'}. La masa va en gramos porque L está en cal/g.`, ecuacion: [QQ, ' = m · ', q.vap ? LV : LF] },
              { tipo: 'cuentas', texto: 'Se multiplica:', ecuacion: [QQ, ` = ${f(q.kg * 1000)} · ${q.L} = `, pQ(calFmt(q.bien))] },
              { tipo: 'sentido', texto: q.vap ? 'Evaporar pide casi siete veces lo que pide fundir la misma masa.' : 'Fundir pide 80 veces lo que pide subir 1 °C la misma masa de agua.' },
            ],
            respuesta: [QQ, ' = ', pQ(calFmt(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`${f(q.m)} g de hielo a ${f(q.Ti)} °C terminan como agua a ${f(q.Tf)} °C. ¿Cuánto calor reciben?`],
            datos: [D.calor, D.hielo, D.agua, D.latente, D.fusion],
            pasos: [
              { tipo: 'pide', texto: ['Piden el calor total ', QQ, '.'] },
              { tipo: 'datos', texto: `${f(q.m)} g de hielo; empieza a ${f(q.Ti)} °C y termina como agua a ${f(q.Tf)} °C.` },
              { tipo: 'regla', texto: 'Tres tramos: calentar el hielo hasta 0 °C, fundirlo y calentar el agua. Cada tramo con su fórmula.', ecuacion: [QQ, ' = m · ', CE, ' · ', DT, SEP, QQ, ' = m · ', LF] },
              { tipo: 'cuentas', texto: `Hielo: ${f(q.m)} · 0,5 · ${f(-q.Ti)} = ${f(q.q1)} cal. Fusión: ${f(q.m)} · 80 = ${f(q.q2)} cal. Agua: ${f(q.m)} · 1 · ${f(q.Tf)} = ${f(q.q3)} cal.`, ecuacion: [QQ, ` = ${f(q.q1)} + ${f(q.q2)} + ${f(q.q3)} = `, pQ(calFmt(q.bien))] },
              { tipo: 'sentido', texto: 'El tramo de fundir es el más grande: el cambio de fase pide mucho más que unos grados.' },
            ],
            respuesta: [QQ, ' = ', pQ(calFmt(q.bien))],
          };
        }
        return {
          enunciado: [`${f(q.m)} g de hielo a ${f(q.Ti)} °C reciben ${f(q.Q)} cal. ¿Cuántos gramos de hielo se funden?`],
          datos: [D.calor, D.hielo, D.latente, D.fusion],
          pasos: [
            { tipo: 'pide', texto: 'Piden la masa de hielo que se funde.' },
            { tipo: 'datos', texto: `${f(q.m)} g de hielo a ${f(q.Ti)} °C y ${f(q.Q)} cal.` },
            { tipo: 'regla', texto: 'Primero el hielo tiene que llegar a 0 °C; solo lo que sobra funde hielo, a 80 cal por gramo.', ecuacion: [QQ, ' = m · ', CE, ' · ', DT, SEP, QQ, ' = m · ', LF] },
            { tipo: 'cuentas', texto: `Llegar a 0 °C pide ${f(q.m)} · 0,5 · ${f(-q.Ti)} = ${f(q.q1)} cal; quedan ${f(q.Q - q.q1)} cal.`, ecuacion: ['m = ', frac(f(q.Q - q.q1), '80'), ' = ', neg(`${f(q.bien, 2)} g`)] },
            { tipo: 'sentido', texto: `Menos que los ${f(q.m)} g: no alcanza para fundirlo todo, y la olla queda a 0 °C con hielo y agua.` },
          ],
          respuesta: ['Se funden ', neg(`${f(q.bien, 2)} g`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm), q = casoFase((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [q.vap ? `¿Cuánto calor hace falta para evaporar ${f(q.kg)} kg de agua que ya hierve a 100 °C?` : `¿Cuánto calor hace falta para fundir ${f(q.kg)} kg de hielo que ya están a 0 °C?`],
            datos: [D.latente, D.fusion, D.vaporiza, D.kg],
            opciones: opciones(q.bien, [
              { id: 'otra', valor: q.err[0], error: 'FA-OTRA-L', siFuera: t => `Usar m · L está bien, pero ${q.vap ? 'evaporar usa 540 cal/g, no 80' : 'fundir usa 80 cal/g, no 540'}. Con el otro calor latente sale ${t}.` },
              { id: 'kg', valor: q.err[1], error: 'FA-KG', siFuera: t => `Multiplicar la masa por L está bien, pero L está en cal por gramo: la masa va en gramos. Con kilogramos sale ${t}.` },
              { id: 'cero', valor: q.err[2], error: 'Q7', siFuera: t => `Ver que la temperatura no cambia está bien, pero en un cambio de fase sí entra calor: cambia el estado. Pensar que no entra nada da ${t}.` },
            ], calFmt),
            solucion: { texto: `Todo es calor latente, con la masa en gramos:`, ecuacion: [QQ, ` = ${f(q.kg * 1000)} · ${q.L} = `, pQ(calFmt(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`¿Cuánto calor hace falta para que ${f(q.m)} g de hielo a ${f(q.Ti)} °C terminen como agua a ${f(q.Tf)} °C?`],
            datos: [D.calor, D.hielo, D.agua, D.latente, D.fusion],
            opciones: opciones(q.bien, [
              { id: 'sin-l', valor: q.err[0], error: 'FA-SIN-L', siFuera: t => `Calentar el hielo y el agua está bien, pero falta fundirlo: la meseta de 0 °C también pide calor. Sin fundir sale ${t}.` },
              { id: 'un-c', valor: q.err[1], error: 'CE-SIN-C', siFuera: t => `Sumar la fusión está bien, pero el hielo tiene c = 0,5, no 1. Con el c del agua en todo sale ${t}.` },
              { id: 'solo-l', valor: q.err[2], error: 'FA-SOLO-L', siFuera: t => `Fundir el hielo está bien, pero antes hay que llevarlo a 0 °C y después calentar el agua. Solo la fusión da ${t}.` },
            ], calFmt),
            solucion: { texto: 'Tres tramos: calentar el hielo, fundirlo y calentar el agua.', ecuacion: [QQ, ` = ${f(q.q1)} + ${f(q.q2)} + ${f(q.q3)} = `, pQ(calFmt(q.bien))] },
          };
        }
        return {
          pregunta: [`${f(q.m)} g de hielo a ${f(q.Ti)} °C reciben ${f(q.Q)} cal. ¿Cuántos gramos de hielo se funden?`],
          datos: [D.calor, D.hielo, D.latente, D.fusion],
          opciones: opciones(q.bien, [
            { id: 'sin-calentar', valor: q.err[0], error: 'FA-SIN-SENSIBLE', siFuera: t => `Dividir entre 80 está bien, pero antes el hielo tiene que llegar a 0 °C, y eso gasta calor. Sin ese tramo sale ${t}.` },
            { id: 'todo', valor: q.err[1], error: 'FA-TODO', siFuera: t => `Calentar primero el hielo está bien, pero el calor no alcanza para fundirlo todo: sobran gramos de hielo. Suponer que se funde todo da ${t}.` },
            { id: 'c1', valor: q.err[2], error: 'CE-SIN-C', siFuera: t => `Calentar primero el hielo está bien, pero su c es 0,5, no 1. Con c = 1 se gasta de más y sale ${t}.` },
          ], v => `${f(v, 2)} g`),
          solucion: { texto: `Llegar a 0 °C gasta ${f(q.q1)} cal; con lo que queda se funde:`, ecuacion: [`m = ${f(q.Q - q.q1)} / 80 = `, neg(`${f(q.bien, 2)} g`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 5: calorimetría, el balance. Un termo con 200 g de agua a 80 °C; se le echa agua fría a 20 °C. La temperatura
  // final es T_e = (200 · 80 + m · 20) / (200 + m). Se reserva: dónde queda la final si lo caliente es fierro y no agua
  // (Predice; MZ-PROMEDIO, la trampa de San Marcos 2024-II de promediar sin pesar por m · c).
  // =====================================================================================================================
  const TE_JUEGO = m => (200 * 80 + m * 20) / (200 + m);
  const termoFig = o => FIG(Object.assign({ escena: 'termo' }, o));
  const mc = k => [sub('m', k), ' · ', sub(CE, k)];
  const FORMULA_TE = frac([...mc('1'), ' · ', sub(TT, '1'), ' + ', ...mc('2'), ' · ', sub(TT, '2')], [...mc('1'), ' + ', ...mc('2')]);

  // Ejemplos de la idea 5. Cuentas rehechas aparte en temperatura-y-calor.test.js: (300·70 + 300·30)/600;
  // (100·90 + 400·15)/500; (150·80 + 50·20)/200; 200·(60 − 40); entre 10 y 50; (9·200 + 300·20)/309; 200·16/(500·64);
  // (200·90 + 200·20)/400; 44 + 300·24/200; 500·30/30; (450·40 − 4000)/500; 0 °C con hielo; 2000/(100·100);
  // (640·10 + 310·0)/320; (400·50 − 9000)/500. Letras de nivel 3: A, D, B, C, E.
  const EJEMPLOS_MEZCLA = [
    { nivel: 1, titulo: 'Dos aguas iguales',
      figura: termoFig({ izq: { arriba: 'caliente', abajo: '300 g a 70 °C' }, der: { arriba: 'fría', abajo: '300 g a 30 °C' }, lee: 'T_{e} = ?' }),
      enunciado: ['En un termo se juntan 300 g de agua a 70 °C y 300 g de agua a 30 °C. ¿A qué temperatura queda la mezcla?'],
      datos: [D.balance, D.calor, D.agua],
      solucion: [{ texto: 'Con masas iguales del mismo material, lo que baja una lo sube la otra: queda a la mitad.', ecuacion: [TE, ' = ', frac('300 · 70 + 300 · 30', '600'), ' = ', pT('50 °C')] }],
      respuesta: [TE, ' = ', pT('50 °C')] },
    { nivel: 1, titulo: 'Más agua fría',
      enunciado: ['En un termo se juntan 100 g de agua a 90 °C y 400 g de agua a 15 °C. ¿A qué temperatura queda la mezcla?'],
      datos: [D.balance, D.calor, D.agua],
      solucion: [{ texto: 'Mismo material: cada temperatura pesa con su masa.', ecuacion: [TE, ' = ', frac('100 · 90 + 400 · 15', '500'), SEP, TE, ' = ', frac('15 000', '500'), ' = ', pT('30 °C')] }],
      respuesta: [TE, ' = ', pT('30 °C')] },
    { nivel: 1, titulo: 'Café con leche',
      enunciado: ['A 150 g de café a 80 °C se le echan 50 g de leche a 20 °C. Si los dos tienen el calor específico del agua y no se pierde calor, ¿a qué temperatura queda?'],
      datos: [D.balance, D.calor, D.agua],
      solucion: [{ texto: 'Mismo calor específico: pesan las masas.', ecuacion: [TE, ' = ', frac('150 · 80 + 50 · 20', '200'), SEP, TE, ' = ', frac('13 000', '200'), ' = ', pT('65 °C')] }],
      respuesta: [TE, ' = ', pT('65 °C')] },
    { nivel: 1, titulo: 'El calor que pasa',
      enunciado: ['En un termo, 200 g de agua a 60 °C y 200 g de agua a 20 °C terminan a 40 °C. ¿Cuánto calor pasó de una a otra?'],
      datos: [D.balance, D.calor, D.agua],
      solucion: [{ texto: 'La caliente bajó 20 °C; ese calor lo ganó la fría, que subió 20 °C:', ecuacion: [QQ, ' = 200 · 1 · 20 = ', pQ('4000 cal')] }],
      respuesta: [QQ, ' = ', pQ('4000 cal')] },
    { nivel: 1, titulo: '¿Puede quedar más caliente?',
      enunciado: ['Un compañero mezcla agua a 10 °C con agua a 50 °C en un termo y dice que obtuvo 60 °C. ¿Puede ser?'],
      datos: [D.balance],
      solucion: [{ texto: 'La fría solo gana lo que cede la caliente. La caliente no puede ceder calor y quedar más caliente que antes, así que la mezcla queda entre 10 °C y 50 °C.' }],
      respuesta: ['No: queda entre ', pT('10 °C'), ' y ', pT('50 °C')] },
    { nivel: 2, titulo: 'Un trozo de cobre en agua',
      enunciado: ['Un trozo de cobre de 100 g a 200 °C se echa en 300 g de agua a 20 °C, en un termo. ¿A qué temperatura quedan?'],
      datos: [D.balance, D.calor, D.agua, ['Cobre: ', CE, ' = 0,09 cal/(g·°C)']],
      solucion: [
        { texto: 'Cada temperatura pesa con su m · c: el cobre pesa 100 · 0,09 = 9 y el agua, 300 · 1 = 300.' },
        { texto: 'El promedio pesado:', ecuacion: [TE, ' = ', frac('9 · 200 + 300 · 20', '9 + 300'), ' = ', frac('7800', '309'), ' ≈ ', pT('25,2 °C')] },
      ],
      respuesta: [TE, ' ≈ ', pT('25,2 °C')] },
    { nivel: 2, titulo: 'El calor específico de un perno',
      figura: termoFig({ izq: { arriba: 'perno', abajo: '500 g a 100 °C' }, der: { arriba: 'agua', abajo: '200 g a 20 °C' }, lee: 'T_{e} = 36 °C', metal: 'izq' }),
      enunciado: ['Un perno de 500 g a 100 °C se echa en 200 g de agua a 20 °C. Todo queda a 36 °C. ¿Cuál es el calor específico del perno?'],
      datos: [D.balance, D.calor, D.agua],
      solucion: [
        { texto: 'El agua sube 16 °C y gana 200 · 1 · 16 = 3200 cal. El perno baja 64 °C y cede lo mismo.' },
        { texto: 'Se despeja c:', ecuacion: [CE, ' = ', frac('3200', '500 · 64'), ' = ', pC('0,1 cal/(g·°C)')] },
      ],
      respuesta: [CE, ' = ', pC('0,1 cal/(g·°C)')] },
    { nivel: 2, titulo: 'El termo también se calienta',
      enunciado: ['Un termo de capacidad calorífica 50 cal/°C tiene 150 g de agua, los dos a 20 °C. Se echan 200 g de agua a 90 °C. ¿A qué temperatura queda?'],
      datos: [D.balance, D.calor, D.capacidad, D.agua],
      solucion: [
        { texto: 'El termo gana calor como 50 g de agua más: del lado frío hay 150 + 50 = 200 cal por cada grado.' },
        { texto: 'El promedio pesado:', ecuacion: [TE, ' = ', frac('200 · 90 + 200 · 20', '400'), ' = ', pT('55 °C')] },
      ],
      respuesta: [TE, ' = ', pT('55 °C')] },
    { nivel: 2, titulo: 'La temperatura que faltaba',
      enunciado: ['Se juntan 300 g de agua a 20 °C con 200 g de agua más caliente. La mezcla queda a 44 °C. ¿A qué temperatura estaba el agua caliente?'],
      datos: [D.balance, D.calor, D.agua],
      solucion: [
        { texto: 'La fría subió 24 °C y ganó 300 · 24 = 7200 cal. La caliente cedió eso:', ecuacion: ['200 · (', TT, ' − 44) = 7200'] },
        { texto: 'Se despeja:', ecuacion: [TT, ' = 44 + 36 = ', pT('80 °C')] },
      ],
      respuesta: [TT, ' = ', pT('80 °C')] },
    { nivel: 2, titulo: 'Cuánta agua fría',
      enunciado: ['¿Cuántos gramos de agua a 10 °C hay que echarle a 500 g de agua a 70 °C para que la mezcla quede a 40 °C?'],
      datos: [D.balance, D.calor, D.agua],
      solucion: [
        { texto: 'La caliente baja 30 °C y cede 500 · 30 = 15 000 cal. La fría sube 30 °C:', ecuacion: ['m · 30 = 15 000'] },
        { texto: 'Se despeja:', ecuacion: ['m = ', neg('500 g')] },
      ],
      respuesta: ['m = ', neg('500 g')] },
    { nivel: 3, titulo: 'Hielo que se funde todo',
      figura: termoFig({ izq: { arriba: 'hielo a 0 °C', abajo: '50 g' }, der: { arriba: 'agua', abajo: '450 g a 40 °C' }, lee: 'T_{e} = ?' }),
      enunciado: ['En un termo se echan 50 g de hielo a 0 °C en 450 g de agua a 40 °C. ¿A qué temperatura queda todo?'],
      alternativas: ['28 °C', '36 °C', '20 °C', '0 °C', 'unos 31,1 °C'],
      datos: [D.balance, D.calor, D.agua, D.latente, D.fusion],
      solucion: [
        { texto: 'Fundir el hielo pide 4000 cal, y el agua puede ceder hasta 18 000 cal al llegar a 0 °C: alcanza. Después, el agua del hielo también se calienta:', ecuacion: ['450 · (40 − ', TE, ') = 4000 + 50 · ', TE, SEP, TE, ' = ', pT('28 °C')] },
        { texto: '36 °C olvida fundir el hielo; 20 °C promedia 0 y 40; 0 °C supone que queda hielo; unos 31,1 °C no calienta el agua que salió del hielo.' },
      ],
      respuesta: [neg('A'), ', ', pT('28 °C')] },
    { nivel: 3, titulo: 'Hielo que no alcanza',
      enunciado: ['En un termo se echan 200 g de hielo a 0 °C en 100 g de agua a 40 °C. ¿A qué temperatura queda todo?'],
      alternativas: ['−40 °C', 'unos 13,3 °C', '20 °C', '0 °C', 'unos 26,7 °C'],
      datos: [D.balance, D.calor, D.agua, D.latente, D.fusion],
      solucion: [
        { texto: 'Fundir todo el hielo pide 200 · 80 = 16 000 cal, pero el agua solo puede ceder 100 · 40 = 4000 cal hasta llegar a 0 °C. No alcanza: se funden 50 g y todo queda a 0 °C.', ecuacion: [TE, ' = ', pT('0 °C')] },
        { texto: '−40 °C sale de no revisar si alcanza; unos 13,3 °C olvida fundir; 20 °C promedia; unos 26,7 °C cruza las masas.' },
      ],
      respuesta: [neg('D'), ', ', pT('0 °C')] },
    { nivel: 3, titulo: 'Con el calorímetro',
      enunciado: ['Un calorímetro de capacidad calorífica 40 cal/°C tiene 160 g de agua a 15 °C. Se echa un metal de 100 g a 125 °C y todo queda a 25 °C. ¿Cuál es el calor específico del metal?'],
      alternativas: ['0,16 cal/(g·°C)', '0,2 cal/(g·°C)', '0,5 cal/(g·°C)', '5 cal/(g·°C)'],
      datos: [D.balance, D.calor, D.capacidad, D.agua],
      solucion: [
        { texto: 'Del lado frío ganan el agua y el calorímetro: (160 + 40) · 10 = 2000 cal. El metal baja 100 °C:', ecuacion: [CE, ' = ', frac('2000', '100 · 100'), ' = ', pC('0,2 cal/(g·°C)')] },
        { texto: '0,16 olvida el calorímetro; 0,5 usa 25 °C, la temperatura final, como cambio del agua; 5 invierte la fracción.' },
      ],
      respuesta: [neg('B'), ', ', pC('0,2 cal/(g·°C)')] },
    { nivel: 3, titulo: 'Vapor en agua helada',
      enunciado: ['En un termo, 10 g de vapor a 100 °C se echan en 310 g de agua a 0 °C. ¿A qué temperatura queda todo?'],
      alternativas: ['unos 17,4 °C', '50 °C', '20 °C', 'unos 3,1 °C'],
      datos: [D.balance, D.calor, D.agua, D.latente, D.vaporiza],
      solucion: [
        { texto: ['El vapor cede 5400 cal al condensarse y después su agua se enfría hasta ', TE, '; el agua fría gana todo eso:'], ecuacion: ['5400 + 10 · (100 − ', TE, ') = 310 · ', TE, SEP, '5400 + 1000 = 310 · ', TE, ' + 10 · ', TE, SEP, '6400 = 320 · ', TE, SEP, TE, ' = ', pT('20 °C')] },
        { texto: 'Unos 17,4 °C olvida que el agua del vapor también se enfría; 50 °C promedia; unos 3,1 °C olvida la condensación.' },
      ],
      respuesta: [neg('C'), ', ', pT('20 °C')] },
    { nivel: 3, titulo: 'Hielo bajo cero en agua tibia',
      enunciado: ['En un termo se echan 100 g de hielo a −20 °C en 400 g de agua a 50 °C. ¿A qué temperatura queda todo?'],
      alternativas: ['36 °C', '24 °C', '15 °C', '0 °C', '22 °C'],
      datos: [D.balance, D.calor, D.hielo, D.agua, D.latente, D.fusion],
      solucion: [
        { texto: 'El hielo pide 1000 cal para llegar a 0 °C y 8000 para fundirse; el agua puede ceder 20 000 cal: alcanza.', ecuacion: ['400 · (50 − ', TE, ') = 9000 + 100 · ', TE, SEP, TE, ' = ', pT('22 °C')] },
        { texto: '36 °C ignora los cambios de fase; 24 °C olvida calentar el hielo; 15 °C promedia −20 y 50; 0 °C supone que queda hielo.' },
      ],
      respuesta: [neg('E'), ', ', pT('22 °C')] },
  ];

  // Así se resuelve y Ahora tú: la mezcla de dos aguas, el calor específico de un metal (San Marcos 2024-I) y el hielo
  // que se funde todo en agua tibia (examen, San Marcos 2023-I y 2025-II). Listas distintas para cada uno.
  function casoMezcla(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const m1 = r.de(resuelto ? [150, 250] : [100, 200, 300, 400]), m2 = r.de(resuelto ? [350, 450] : [100, 200, 300, 500, 600]);
      const T1 = r.de(resuelto ? [75, 85] : [60, 70, 80, 90]), T2 = r.de(resuelto ? [15, 25] : [10, 20, 30]);
      const bien = (m1 * T1 + m2 * T2) / (m1 + m2), err = [(T1 + T2) / 2, (m2 * T1 + m1 * T2) / (m1 + m2), T1 - T2];
      return m1 !== m2 && exacto(bien, 1) && lejos(bien, fm1('°C'), ...err) && { tipo, m1, m2, T1, T2, bien, err };
    });
    // El calor específico se elige antes de buscar los demás números: si no, 0,2 salía en más de la mitad de los casos.
    if (tipo === 1) { const cm = r.de(resuelto ? [0.1, 0.12, 0.15] : [0.05, 0.1, 0.12, 0.2, 0.25]); return elegir(() => {
      const mp = r.de(resuelto ? [250, 400] : [200, 300, 500]), Tp = r.de(resuelto ? [120, 150] : [100, 200]);
      const ma = r.de(resuelto ? [250, 400] : [100, 200, 300]), Ta = r.de([10, 20]);
      const Te = (mp * cm * Tp + ma * Ta) / (mp * cm + ma);
      const bien = cm, err = [ma * (Te - Ta) / (mp * Tp), mp * (Tp - Te) / (ma * (Te - Ta)), ma * (Te - Ta) / (mp * (Tp - Ta))];
      return exacto(Te, 1) && lejos(bien, v => `${f(v, 3)} cal/(g·°C)`, ...err) && { tipo, cm, mp, Tp, ma, Ta, Te, bien, err };
    }); }
    return elegir(() => {
      const mh = r.de(resuelto ? [40, 60] : [20, 50, 80, 100]), ma = r.de(resuelto ? [360, 540] : [300, 400, 500, 600]), Ta = r.de(resuelto ? [45, 70] : [40, 50, 60, 80]);
      const bien = (ma * Ta - 80 * mh) / (ma + mh), err = [ma * Ta / (ma + mh), Ta / 2, (ma * Ta - 80 * mh) / ma];
      return bien > 0 && exacto(bien, 1) && lejos(bien, fm1('°C'), ...err) && { tipo, mh, ma, Ta, bien, err };
    });
  }

  const mezcla = {
    id: 'equilibrio-mezcla',
    titulo: 'Calorimetría: el balance',
    pregunta: '¿A qué temperatura quedan dos cuerpos que se juntan en un termo?',
    temas: ['Temperatura, equilibrio térmico y ley cero', 'Calorimetría'],
    pieza: 'fis-calor',
    aprendizaje: 'En un termo, el calor que ceden unos lo ganan otros; la temperatura final es un promedio pesado por m · c.',
    actividad: 'Echar agua fría sobre agua caliente en un termo y buscar una temperatura final.',
    lee: {
      tarjetas: [
        { titulo: 'Un termo cerrado', texto: ['Un termo es una botella de doble pared, casi sin aire entre ellas: casi no deja entrar ni salir calor (la idea 6 dice por qué). Si dentro se juntan algo caliente y algo frío, el calor pasa de uno a otro hasta que quedan a la misma temperatura, la de equilibrio, ', TE, '.'],
          dibujo: termoFig({ izq: { arriba: 'caliente', abajo: '200 g a 80 °C' }, der: { arriba: 'fría', abajo: '100 g a 20 °C' } }) },
        { titulo: 'Ceder y ganar', texto: ['El cuerpo que se enfría cede calor; el que se calienta lo gana. Para contarlos sin signos, cada cambio de temperatura se toma de la más alta a la más baja: el caliente baja de su temperatura hasta ', TE, ', y el frío sube de la suya hasta ', TE, '.'] },
        { titulo: 'Qué mirar al jugar', texto: ['En el termo hay 200 g de agua a 80 °C. Échale agua fría, a 20 °C, y mira a qué temperatura queda la mezcla.'] },
      ],
    },
    ejemplos: EJEMPLOS_MEZCLA,
    juega: {
      pieza: 'fis-calor',
      consigna: 'Un termo con 200 g de agua a 80 °C. Al lado, una jarra con agua fría a 20 °C.',
      mision: {
        texto: 'Echa agua fría hasta que la mezcla quede en 40 °C.',
        logrado: val => val.m === 400,
        bien: 'Listo: la caliente bajó 40 °C y la fría, el doble de masa, subió 20 °C.',
        pista: 'Echa de cien en cien gramos y mira la temperatura del termo.',
      },
      voz: '¿Por qué la mezcla no queda en la mitad?',
      leyenda: [
        { s: TE, t: 'temperatura común al final' },
        { s: 'g', t: 'gramos de cada porción de agua' },
        { s: 'cal', t: 'caloría, la unidad de calor' },
      ],
      controles: [
        { id: 'm', etiqueta: 'Agua fría que echas', min: 100, max: 600, paso: 100, inicio: 100, unidad: 'g', decimales: 0 },
      ],
      dibujo: val => termoFig({ izq: { arriba: 'caliente', abajo: '200 g a 80 °C', nivel: 200 / 600 }, der: { arriba: 'fría', abajo: `${f(val.m)} g a 20 °C`, nivel: val.m / 600 }, lee: `T_{e} = ${f(TE_JUEGO(val.m), 1)} °C` }),
      lectura: val => { const te = TE_JUEGO(val.m); return [TE, ` = ${f(te, 1)} °C: la caliente cede ${f(200 * (80 - te), 0)} cal`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En un termo se juntan 200 g de agua a 20 °C y un trozo de fierro de 200 g a 80 °C. ¿Dónde queda la temperatura final?',
      datos: ['Agua: cada gramo pide 1 cal por grado', 'Fierro: cada gramo pide unas 0,11 cal por grado'],
      opciones: [
        { id: 'c', texto: 'Más cerca de 20 °C que de 80 °C', correcta: true },
        { id: 'mitad', texto: 'Justo en 50 °C, a la mitad', error: 'MZ-PROMEDIO',
          siFuera: 'Es cierto que las masas son iguales. Pero no son el mismo material: el agua pide mucho más calor por grado, y el fierro se enfría mucho antes de que el agua suba un poco.' },
        { id: 'caliente', texto: 'Más cerca de 80 °C que de 20 °C', error: 'MZ-PESOS',
          siFuera: 'Es cierto que el fierro está muy caliente. Pero cede poco calor por cada grado que baja: lo que cede al enfriarse sube poco al agua.' },
        { id: 'ochenta', texto: 'En 80 °C, la temperatura del fierro', error: 'MZ-CALIENTE',
          siFuera: 'Es cierto que el fierro le pasa calor al agua. Pero al ceder calor, el fierro se enfría: los dos terminan en una temperatura intermedia.' },
      ],
      dibujo: termoFig({ izq: { arriba: 'fierro', abajo: '200 g a 80 °C' }, der: { arriba: 'agua', abajo: '200 g a 20 °C' }, lee: 'T_{e} = ?', metal: 'izq' }),
      revelar: termoFig({ izq: { arriba: 'fierro', abajo: '200 g a 80 °C' }, der: { arriba: 'agua', abajo: '200 g a 20 °C' }, lee: 'T_{e} ≈ 26 °C', metal: 'izq' }),
      coincide: 'Coincide: el agua pide unas nueve veces más calor por grado. La mezcla queda cerca de 26 °C.',
    },
    mira: {
      haz: ['Despeja la temperatura', 'Compara los pesos', 'Mezcla agua con agua', 'Cuenta también el termo', 'Échale hielo'],
      pieza: 'fis-calor',
      datos: { pasos: [
        { escena: 'termo', izq: { arriba: 'fierro', abajo: '200 g a 80 °C' }, der: { arriba: 'agua', abajo: '200 g a 20 °C' }, lee: 'T_{e} = ?', metal: 'izq' },
        { escena: 'termo', izq: { arriba: 'fierro', abajo: '200 g a 80 °C' }, der: { arriba: 'agua', abajo: '200 g a 20 °C' }, lee: 'T_{e} ≈ 26 °C', metal: 'izq' },
        { escena: 'termo', izq: { arriba: 'fierro: m · c = 22', abajo: '80 °C' }, der: { arriba: 'agua: m · c = 200', abajo: '20 °C' }, lee: 'T_{e} ≈ 26 °C', metal: 'izq' },
        { escena: 'termo', izq: { arriba: 'caliente', abajo: '200 g a 80 °C' }, der: { arriba: 'fría', abajo: '400 g a 20 °C' }, lee: 'T_{e} = 40 °C' },
        { escena: 'olla', recipientes: [{ tipo: 'termo', lee: 'T_{e}', titulo: 'el termo también se calienta', abajo: 'C del termo' }] },
        { escena: 'termo', izq: { arriba: 'hielo a 0 °C', abajo: '50 g' }, der: { arriba: 'agua', abajo: '450 g a 40 °C' }, lee: '¿alcanza?' },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: ['El calor que cede el fierro al bajar de 80 °C hasta ', TE, ' es el que gana el agua al subir de 20 °C hasta ', TE, '.'], ecuacion: ['cede: 200 · 0,11 · (80 − ', TE, ')', SEP, 'gana: 200 · 1 · (', TE, ' − 20)'] },
        { estado: { paso: 1 }, texto: 'Se reparte y se despeja: los términos con la temperatura de equilibrio van a un lado y los números al otro.', ecuacion: [TE, ' = ', frac('5760', '222'), ' ≈ 25,9 °C'] },
        { estado: { paso: 2 }, texto: 'Es un promedio pesado: cada temperatura pesa con su m · c. El agua pesa 200 y el fierro solo 22, así que la mezcla queda cerca del agua.', ecuacion: [TE, ' = ', FORMULA_TE] },
        { estado: { paso: 3 }, texto: 'Con dos porciones de agua, el calor específico es el mismo y se va: pesan solo las masas.', ecuacion: [TE, ' = ', frac('200 · 80 + 400 · 20', '600'), ' = 40 °C'] },
        { estado: { paso: 4 }, texto: 'Si el termo también se calienta, se cuenta como un cuerpo más, con su capacidad calorífica C: gana C por cada grado que sube.', ecuacion: ['calor que gana el termo = ', CAP, ' · ', DT] },
        { estado: { paso: 5 }, texto: 'Con hielo, primero se revisa si el calor alcanza para fundirlo todo. Si no alcanza, la mezcla queda a 0 °C, con hielo y agua.', ecuacion: ['¿calor que cede el agua hasta 0 °C ≥ calor para fundir el hielo?'] },
      ],
    },
    regla: {
      texto: 'En un recipiente aislado, el calor que ceden los cuerpos calientes lo ganan los fríos, hasta que todos quedan a una misma temperatura. Sin cambios de fase, es un promedio pesado por m · c. Un recipiente que se calienta cuenta como un cuerpo más; el hielo que se funde o el vapor que se condensa entran con su m · L.',
      ecuacion: ['calor cedido = calor ganado', SEP, TE, ' = ', FORMULA_TE],
      condicion: 'el recipiente no deja entrar ni salir calor y no hay más fuentes de calor que los cuerpos que se juntan.',
      voz: 'Lo que uno cede, el otro lo gana.',
      dibujo: termoFig({ izq: { arriba: 'fierro: m · c = 22', abajo: '80 °C' }, der: { arriba: 'agua: m · c = 200', abajo: '20 °C' }, lee: 'T_{e} ≈ 26 °C', metal: 'izq' }),
    },
    mundo: {
      hecho: 'Las kilocalorías de la comida se midieron quemándola',
      parrafos: [
        'Las kilocalorías que se leen en una etiqueta salen de los trabajos de Wilbur Atwater, a fines del siglo XIX. Él quemaba muestras de comida dentro de un recipiente cerrado, rodeado de agua y bien aislado, y medía cuánto subía la temperatura de esa agua.',
        ['Todo el calor que suelta la muestra al quemarse lo gana el agua que la rodea, porque nada sale del recipiente:',
          { linea: ['calor de la muestra = m · ', CE, ' · ', DT, ' del agua'] },
          'Después restó lo que el cuerpo no aprovecha, y así obtuvo valores que todavía se usan: unas 4 kcal por gramo de azúcar o de proteína, y unas 9 kcal por gramo de grasa.'],
      ],
      pregunta: {
        texto: 'Al quemar una muestra, los 2000 g de agua del calorímetro suben 5 °C. ¿Cuánta energía soltó la muestra?',
        opciones: [
          { id: 'c', texto: '10 kcal', correcta: true },
          { id: 'kg', texto: '10 cal', error: 'MZ-KG',
            siFuera: 'Es cierto que se multiplica la masa por el cambio. Pero el calor específico del agua está en cal por gramo: van 2000 g, no 2 kg, y salen 10 000 cal.' },
          { id: 'div', texto: 'Unas 0,4 kcal', error: 'MZ-INV',
            siFuera: 'Es cierto que se usan los 2000 g y los 5 °C. Pero el calor es masa por cambio, no masa entre cambio: dividir da 400 cal, unas 0,4 kcal.' },
        ],
        porque: 'Lo que suelta la muestra lo gana el agua: 2000 g por 1 cal por grado por 5 °C dan 10 000 cal, que son 10 kcal.',
      },
      fuente: 'McGill Office for Science and Society, «How is the caloric value of food determined?»; sistema de Atwater.',
    },
    resuelve: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm + 900), q = casoMezcla(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`En un termo se juntan ${f(q.m1)} g de agua a ${f(q.T1)} °C y ${f(q.m2)} g de agua a ${f(q.T2)} °C. ¿A qué temperatura queda la mezcla?`],
            dibujo: termoFig({ izq: { arriba: 'caliente', abajo: `${f(q.m1)} g a ${f(q.T1)} °C` }, der: { arriba: 'fría', abajo: `${f(q.m2)} g a ${f(q.T2)} °C` }, lee: 'T_{e} = ?' }),
            datos: [D.balance, D.calor, D.agua],
            pasos: [
              { tipo: 'pide', texto: ['Piden la temperatura de equilibrio, ', TE, '.'] },
              { tipo: 'datos', texto: `Agua caliente: ${f(q.m1)} g a ${f(q.T1)} °C. Agua fría: ${f(q.m2)} g a ${f(q.T2)} °C. Las dos con c = 1.` },
              { tipo: 'regla', texto: 'El calor que cede la caliente lo gana la fría.', ecuacion: [`${f(q.m1)} · (${f(q.T1)} − `, TE, `) = ${f(q.m2)} · (`, TE, ` − ${f(q.T2)})`] },
              { tipo: 'cuentas', texto: 'Se despeja: queda el promedio pesado por las masas.', ecuacion: [TE, ' = ', frac(`${f(q.m1)} · ${f(q.T1)} + ${f(q.m2)} · ${f(q.T2)}`, f(q.m1 + q.m2)), ' = ', pT(`${f(q.bien, 1)} °C`)] },
              { tipo: 'sentido', texto: `Queda entre ${f(q.T2)} °C y ${f(q.T1)} °C, más cerca de la porción con más masa.` },
            ],
            respuesta: [TE, ' = ', pT(`${f(q.bien, 1)} °C`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un trozo de metal de ${f(q.mp)} g a ${f(q.Tp)} °C se echa en ${f(q.ma)} g de agua a ${f(q.Ta)} °C. Todo queda a ${f(q.Te, 1)} °C. ¿Cuál es el calor específico del metal?`],
            datos: [D.balance, D.calor, D.agua],
            pasos: [
              { tipo: 'pide', texto: ['Piden el calor específico ', CE, ' del metal.'] },
              { tipo: 'datos', texto: `El agua sube de ${f(q.Ta)} °C a ${f(q.Te, 1)} °C; el metal baja de ${f(q.Tp)} °C a ${f(q.Te, 1)} °C.` },
              { tipo: 'regla', texto: 'El calor que cede el metal es el que gana el agua.', ecuacion: [`${f(q.mp)} · `, CE, ` · (${f(q.Tp)} − ${f(q.Te, 1)}) = ${f(q.ma)} · 1 · (${f(q.Te, 1)} − ${f(q.Ta)})`] },
              { tipo: 'cuentas', texto: `El agua gana ${f(q.ma * (q.Te - q.Ta), 1)} cal; el metal baja ${f(q.Tp - q.Te, 1)} °C.`, ecuacion: [CE, ' = ', frac(f(q.ma * (q.Te - q.Ta), 1), `${f(q.mp)} · ${f(q.Tp - q.Te, 1)}`), ' = ', pC(`${f(q.bien, 3)} cal/(g·°C)`)] },
              { tipo: 'sentido', texto: 'Menos que el agua: un metal pide poco calor por grado, por eso bajó mucho y el agua subió poco.' },
            ],
            respuesta: [CE, ' = ', pC(`${f(q.bien, 3)} cal/(g·°C)`)],
          };
        }
        return {
          enunciado: [`En un termo se echan ${f(q.mh)} g de hielo a 0 °C en ${f(q.ma)} g de agua a ${f(q.Ta)} °C. ¿A qué temperatura queda todo?`],
          datos: [D.balance, D.calor, D.agua, D.latente, D.fusion],
          pasos: [
            { tipo: 'pide', texto: ['Piden la temperatura final, ', TE, '.'] },
            { tipo: 'datos', texto: `${f(q.mh)} g de hielo a 0 °C y ${f(q.ma)} g de agua a ${f(q.Ta)} °C.` },
            { tipo: 'regla', texto: 'Primero se revisa si alcanza: fundir pide m · L; el agua puede ceder hasta llegar a 0 °C. Si alcanza, el agua del hielo también se calienta.', ecuacion: ['calor cedido = calor ganado'] },
            { tipo: 'cuentas', texto: `Fundir pide ${f(80 * q.mh)} cal y el agua puede ceder ${f(q.ma * q.Ta)} cal: alcanza.`, ecuacion: [`${f(q.ma)} · (${f(q.Ta)} − `, TE, `) = ${f(80 * q.mh)} + ${f(q.mh)} · `, TE, SEP, TE, ' = ', pT(`${f(q.bien, 1)} °C`)] },
            { tipo: 'sentido', texto: `Menos de lo que daría sin hielo que fundir, ${f(q.ma * q.Ta / (q.ma + q.mh), 1)} °C: fundir se lleva mucho calor.` },
          ],
          respuesta: [TE, ' = ', pT(`${f(q.bien, 1)} °C`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm), q = casoMezcla((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`En un termo se juntan ${f(q.m1)} g de agua a ${f(q.T1)} °C y ${f(q.m2)} g de agua a ${f(q.T2)} °C. ¿Cuál es la temperatura final?`],
            datos: [D.balance, D.calor, D.agua],
            opciones: opciones(q.bien, [
              { id: 'prom', valor: q.err[0], error: 'MZ-PROMEDIO', siFuera: t => `Buscar un valor entre las dos está bien, pero el promedio simple vale solo con masas iguales. Así sale ${t}.` },
              { id: 'cruza', valor: q.err[1], error: 'MZ-PESOS', siFuera: t => `Pesar con las masas está bien, pero cada temperatura pesa con su propia masa, no con la otra. Cruzadas sale ${t}.` },
              { id: 'dif', valor: q.err[2], error: 'MZ-DIF', siFuera: t => `Usar las dos temperaturas está bien, pero ${t} es su diferencia, no una temperatura final.` },
            ], fm1('°C')),
            solucion: { texto: 'Promedio pesado por las masas:', ecuacion: [TE, ` = (${f(q.m1)} · ${f(q.T1)} + ${f(q.m2)} · ${f(q.T2)}) / ${f(q.m1 + q.m2)} = `, pT(`${f(q.bien, 1)} °C`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Una pieza de ${f(q.mp)} g a ${f(q.Tp)} °C se echa en ${f(q.ma)} g de agua a ${f(q.Ta)} °C, en un termo. Todo queda a ${f(q.Te, 1)} °C. ¿Cuál es el calor específico de la pieza?`],
            datos: [D.balance, D.calor, D.agua],
            opciones: opciones(q.bien, [
              { id: 'final', valor: q.err[0], error: 'MZ-FINAL', siFuera: t => `Igualar el calor del agua con el de la pieza está bien, pero la pieza baja de ${f(q.Tp)} °C a ${f(q.Te, 1)} °C, no ${f(q.Tp)} °C enteros. Así sale ${t}.` },
              { id: 'inv', valor: q.err[1], error: 'CE-INV', siFuera: t => `Usar los dos cambios de temperatura está bien, pero c es el calor del agua entre m · ΔT de la pieza, no al revés. Al revés sale ${t}.` },
              { id: 'iniciales', valor: q.err[2], error: 'MZ-FINAL', siFuera: t => `Igualar los calores está bien, pero el cambio de la pieza es hasta la temperatura final, no hasta la del agua fría. Así sale ${t}.` },
            ], v => `${f(v, 3)} cal/(g·°C)`),
            solucion: { texto: `El agua gana ${f(q.ma * (q.Te - q.Ta), 1)} cal y la pieza baja ${f(q.Tp - q.Te, 1)} °C:`, ecuacion: [CE, ` = ${f(q.ma * (q.Te - q.Ta), 1)} / (${f(q.mp)} · ${f(q.Tp - q.Te, 1)}) = `, pC(`${f(q.bien, 3)} cal/(g·°C)`)] },
          };
        }
        return {
          pregunta: [`En un termo se echan ${f(q.mh)} g de hielo a 0 °C en ${f(q.ma)} g de agua a ${f(q.Ta)} °C. ¿A qué temperatura queda todo?`],
          datos: [D.balance, D.calor, D.agua, D.latente, D.fusion],
          opciones: opciones(q.bien, [
            { id: 'sin-l', valor: q.err[0], error: 'FA-SIN-L', siFuera: t => `Pesar las masas está bien, pero fundir el hielo se lleva ${f(80 * q.mh)} cal. Sin fundirlo sale ${t}.` },
            { id: 'prom', valor: q.err[1], error: 'MZ-PROMEDIO', siFuera: t => `Buscar un valor entre 0 °C y ${f(q.Ta)} °C está bien, pero las masas son distintas y además hay que fundir el hielo. El promedio simple da ${t}.` },
            { id: 'sin-calentar', valor: q.err[2], error: 'MZ-DESHIELO', siFuera: t => `Restar lo que pide fundir está bien, pero el agua que sale del hielo también se calienta hasta la final. Sin contarla sale ${t}.` },
          ], fm1('°C')),
          solucion: { texto: `Fundir pide ${f(80 * q.mh)} cal y alcanza; el agua del hielo también se calienta:`, ecuacion: [TE, ` = (${f(q.ma)} · ${f(q.Ta)} − ${f(80 * q.mh)}) / ${f(q.ma + q.mh)} = `, pT(`${f(q.bien, 1)} °C`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 6: conducción, convección y radiación. La pared de adobe de una casa del altiplano: 10 m², k = 0,6 W/(m·°C),
  // afuera 3 °C; se eligen el grosor e y la diferencia ΔT. P = 0,6 · 10 · ΔT / e. Se reserva: por qué una baranda de
  // fierro se siente más fría que una banca de madera a la misma temperatura (Predice; Q1, Rodríguez y Díaz-Higson 2012,
  // y Q5, Georgiou y Sharma 2010).
  // =====================================================================================================================
  const P_PARED = val => 0.6 * 10 * val.dT / val.e;
  const pared = (val, P) => FIG({ escena: 'pared', e: val.e, dentro: `${f(3 + val.dT)} °C`, fuera: '3 °C', P, textoE: `e = ${f(val.e)} m`, area: 'pared de adobe de 10 m²' });
  const tacto = (fierro, madera, nota) => FIG({ escena: 'tacto', fierro, madera, nota });
  const MECS = ['conducción', 'convección', 'radiación'];
  const SITU_R = [['El agua del fondo de una olla sube por el centro y baja por los bordes, y así se calienta toda.', 'convección'],
    ['La piel de la cara se calienta frente a una fogata, a dos metros, sin tocar nada.', 'radiación'],
    ['El mango de metal de una sartén se calienta aunque no esté sobre el fuego.', 'conducción']];
  const SITU_A = [['La luz del Sol calienta la Tierra cruzando el espacio, donde casi no hay materia.', 'radiación'],
    ['La mano se enfría al apoyarse un rato en una baranda de fierro.', 'conducción'],
    ['El aire tibio de una estufa sube y, al rato, calienta todo el cuarto.', 'convección'],
    ['Una cuchara de metal metida en la sopa se calienta hasta el mango.', 'conducción'],
    ['En la playa, de día, el aire sobre la arena caliente sube y llega brisa del mar.', 'convección'],
    ['Al lado de un foco encendido, la mano se calienta sin tocarlo.', 'radiación']];
  const POR_QUE = { conducción: 'Pasa a través de un material, de partícula en partícula, sin que el material se mueva.',
    convección: 'Un líquido o un gas caliente se mueve y se lleva el calor consigo.', radiación: 'Llega como luz o como infrarrojo, sin tocar ni mover materia.' };
  const SI_FUERA_MEC = { conducción: 'Conducción sería si el calor pasara a través de un material quieto, por contacto.',
    convección: 'Convección sería si un líquido o un gas caliente se moviera llevando el calor.', radiación: 'Radiación sería si llegara como luz, sin tocar ni mover materia.' };

  // Ejemplos de la idea 6. Cuentas rehechas aparte en temperatura-y-calor.test.js: 0,8·12·15/0,2; 0,15·2·10/0,04;
  // 50·3600; 0,6·8·20/0,4; 300/2; 120·36 000; 90·0,02/(0,5·30); 400·2/3; 3·0,6·10·15/0,5·43 200; 600·0,005/(1,5·2) con
  // 600 = 2 160 000/3600. Letras de nivel 3: C, E, A, D, B.
  const EJEMPLOS_TRANSFERENCIA = [
    { nivel: 1, titulo: 'Lo que cruza cada segundo',
      figura: FIG({ escena: 'pared', e: 0.2, dentro: '18 °C', fuera: '3 °C', P: 'P = ?', textoE: 'e = 0,2 m', area: 'pared de ladrillo de 12 m²' }),
      enunciado: ['Una pared de ladrillo de 12 m² y 0,2 m de grosor tiene 18 °C adentro y 3 °C afuera. ¿Cuánto calor la cruza cada segundo?'],
      datos: [D.cond, ['Ladrillo: ', KK, ' = 0,8 W/(m·°C)']],
      solucion: [{ texto: 'La diferencia es 15 °C. Se reemplaza en la fórmula de conducción:', ecuacion: ['P = ', frac('0,8 · 12 · 15', '0,2'), ' = ', neg('720 W')] }],
      respuesta: ['P = ', neg('720 W'), ': 720 J cada segundo'] },
    { nivel: 1, titulo: 'Una puerta de madera',
      enunciado: ['Una puerta de madera de 2 m² y 0,04 m de grosor separa dos lados con 10 °C de diferencia. ¿Cuánto calor la cruza cada segundo?'],
      datos: [D.cond, ['Madera: ', KK, ' = 0,15 W/(m·°C)']],
      solucion: [{ texto: 'Se reemplaza:', ecuacion: ['P = ', frac('0,15 · 2 · 10', '0,04'), ' = ', neg('75 W')] }],
      respuesta: ['P = ', neg('75 W')] },
    { nivel: 1, titulo: 'La estufa del cuarto',
      enunciado: ['El aire tibio que sale de una estufa sube, y al rato todo el cuarto está más tibio. ¿Por qué camino viaja el calor?'],
      datos: ['Conducción: a través de un material quieto', 'Convección: con un líquido o un gas que se mueve', 'Radiación: como luz, sin tocar ni mover materia'],
      solucion: [{ texto: 'El que lleva el calor es el aire, que se mueve: el aire caliente sube y el frío baja a ocupar su lugar.' }],
      respuesta: [neg('Convección')] },
    { nivel: 1, titulo: 'El calor del Sol',
      enunciado: ['Entre el Sol y la Tierra casi no hay materia. ¿Por qué camino llega su calor?'],
      datos: ['Conducción: a través de un material quieto', 'Convección: con un líquido o un gas que se mueve', 'Radiación: como luz, sin tocar ni mover materia'],
      solucion: [{ texto: 'Sin materia no hay nada que conduzca ni un gas que se mueva: solo queda la radiación, que cruza el vacío.' }],
      respuesta: [neg('Radiación')] },
    { nivel: 1, titulo: 'La energía en una hora',
      enunciado: ['Por una ventana cruzan 50 W de calor. ¿Cuánta energía cruza en una hora, en kilojoules?'],
      datos: [D.potencia, D.hora, D.kj],
      solucion: [{ texto: 'Una hora son 3600 s, y cada segundo cruzan 50 J:', ecuacion: [QQ, ' = 50 · 3600 = 180 000 J = ', pQ('180 kJ')] }],
      respuesta: [QQ, ' = ', pQ('180 kJ')] },
    { nivel: 2, titulo: 'Centímetros a metros',
      enunciado: ['Una pared de adobe de 8 m² tiene 40 cm de grosor y 20 °C de diferencia entre sus caras. ¿Cuánto calor la cruza cada segundo?'],
      datos: [D.cond, ['Adobe: ', KK, ' = 0,6 W/(m·°C)'], D.cm],
      solucion: [
        { texto: 'El grosor va en metros: 40 cm = 0,4 m.' },
        { texto: 'Se reemplaza:', ecuacion: ['P = ', frac('0,6 · 8 · 20', '0,4'), ' = ', neg('240 W')] },
      ],
      respuesta: ['P = ', neg('240 W')] },
    { nivel: 2, titulo: 'El doble de grosor',
      figura: FIG({ escena: 'pared', e: 0.5, dentro: '18 °C', fuera: '3 °C', P: 'P = ?', textoE: 'el doble de grosor' }),
      enunciado: ['Una pared deja pasar 300 W. Se construye otra del mismo material, área y diferencia de temperatura, pero con el doble de grosor. ¿Cuánto pasa por ella?'],
      datos: [D.cond],
      solucion: [
        { texto: 'El grosor está abajo en la fórmula: si se duplica, el cociente queda en la mitad.' },
        { texto: 'Se divide entre 2:', ecuacion: ['P = ', frac('300', '2'), ' = ', neg('150 W')] },
      ],
      respuesta: ['P = ', neg('150 W')] },
    { nivel: 2, titulo: 'Tres caminos en una olla',
      figura: FIG({ escena: 'caminos', rotulos: false }),
      enunciado: ['Una olla con agua hierve en la hornilla. Su mango de metal se calienta, el agua circula y la cara del cocinero siente calor sin tocar la llama. ¿Qué camino es cada uno?'],
      datos: ['Conducción: a través de un material quieto', 'Convección: con un líquido o un gas que se mueve', 'Radiación: como luz, sin tocar ni mover materia'],
      solucion: [
        { texto: 'El mango es metal quieto: conducción. El agua se mueve llevando calor: convección.' },
        { texto: 'Lo que llega a la cara sin tocar nada viaja como luz infrarroja: radiación.' },
      ],
      respuesta: ['Mango: ', neg('conducción'), '; agua: ', neg('convección'), '; cara: ', neg('radiación')] },
    { nivel: 2, titulo: 'Una noche entera',
      enunciado: ['Por las paredes de un cuarto se escapan 120 W durante una noche de 10 horas. ¿Cuánta energía se pierde, en kilojoules?'],
      datos: [D.potencia, D.hora, D.kj],
      solucion: [
        { texto: '10 horas son 36 000 s.' },
        { texto: 'Se multiplica:', ecuacion: [QQ, ' = 120 · 36 000 = 4 320 000 J', SEP, QQ, ' = ', pQ('4320 kJ')] },
      ],
      respuesta: [QQ, ' = ', pQ('4320 kJ')] },
    { nivel: 2, titulo: 'La conductividad de una plancha',
      enunciado: ['Por una plancha de 0,5 m² y 2 cm de grosor pasan 90 W cuando sus caras tienen 30 °C de diferencia. ¿Cuál es la conductividad del material?'],
      datos: [D.cond, D.cm],
      solucion: [
        { texto: 'Se despeja k, con el grosor en metros, 0,02 m:', ecuacion: [KK, ' = ', frac('P · e', ['A · ', DT]), ' = ', frac('90 · 0,02', '0,5 · 30'), ' = ', pC('0,12 W/(m·°C)')] },
        { texto: 'Un valor bajo, como el de una madera: casi no deja pasar el calor.' },
      ],
      respuesta: [KK, ' = ', pC('0,12 W/(m·°C)')] },
    { nivel: 3, titulo: 'Doble área, triple grosor',
      enunciado: ['Una pared deja pasar 400 W. Otra del mismo material y la misma diferencia de temperatura tiene el doble de área y el triple de grosor. ¿Cuánto pasa por ella?'],
      alternativas: ['2400 W', '600 W', 'unos 266,7 W', '400 W', 'unos 133,3 W'],
      datos: [D.cond],
      solucion: [
        { texto: 'El área multiplica por 2 y el grosor divide entre 3:', ecuacion: ['P = 400 · ', frac('2', '3'), ' ≈ ', neg('266,7 W')] },
        { texto: '2400 W multiplica también por el grosor; 600 W invierte la fracción; 400 W cree que se compensan; unos 133,3 W olvida el área.' },
      ],
      respuesta: [neg('C'), ', unos 266,7 W'] },
    { nivel: 3, titulo: 'Un día de una casa',
      enunciado: ['Tres paredes de adobe de 10 m² y 0,5 m de grosor pierden calor durante 12 horas, con 15 °C de diferencia. ¿Cuánta energía pierden en total?'],
      alternativas: ['7776 kJ', '388,8 kJ', '6,48 kJ', '233 280 kJ', '23 328 kJ'],
      datos: [D.cond, ['Adobe: ', KK, ' = 0,6 W/(m·°C)'], D.potencia, D.hora, D.kj],
      solucion: [
        { texto: 'Cada pared: 0,6 · 10 · 15 / 0,5 = 180 W; las tres, 540 W. 12 horas son 43 200 s:', ecuacion: [QQ, ' = 540 · 43 200 = 23 328 000 J', SEP, QQ, ' = ', pQ('23 328 kJ')] },
        { texto: '7776 kJ cuenta una sola pared; 388,8 kJ toma 12 horas como 720 s; 6,48 kJ multiplica por 12 sin pasar a segundos; 233 280 kJ usa un grosor de 0,05 m.' },
      ],
      respuesta: [neg('E'), ', ', pQ('23 328 kJ')] },
    { nivel: 3, titulo: 'El camino que cruza el vacío',
      enunciado: ['Un satélite en el espacio, donde casi no hay aire, se calienta con el Sol del lado que lo mira. ¿Por qué camino le llega ese calor?'],
      alternativas: ['Radiación', 'Conducción', 'Convección', 'Conducción y convección', 'Ninguno: llega luz, no calor'],
      datos: ['Conducción: a través de un material quieto', 'Convección: con un líquido o un gas que se mueve', 'Radiación: como luz, sin tocar ni mover materia'],
      solucion: [
        { texto: 'En el espacio no hay materia que conduzca ni un gas que se mueva: el calor llega como radiación.' },
        { texto: '«Conducción», «Convección» y «Conducción y convección» necesitan materia; «Ninguno: llega luz, no calor» olvida que la luz es radiación y lleva energía.' },
      ],
      respuesta: [neg('A'), ', radiación'] },
    { nivel: 3, titulo: 'Lo que más aísla',
      enunciado: ['Una pared deja pasar 600 W. ¿Cuál de estos cambios, hecho solo, deja pasar menos calor?'],
      alternativas: ['Duplicar el grosor', 'Usar la mitad del área', 'Bajar a la mitad la diferencia de temperatura', 'Usar un material con la tercera parte de k', 'Duplicar el área y el grosor'],
      datos: [D.cond],
      solucion: [
        { texto: 'Con la tercera parte de k, la potencia queda en la tercera parte:', ecuacion: ['P = ', frac('600', '3'), ' = 200 W'] },
        { texto: '«Duplicar el grosor», «Usar la mitad del área» y «Bajar a la mitad la diferencia de temperatura» dejan 300 W; «Duplicar el área y el grosor» deja los mismos 600 W.' },
      ],
      respuesta: [neg('D'), ': usar un material con la tercera parte de k'] },
    { nivel: 3, titulo: 'La ventana en una hora',
      enunciado: ['Por una ventana de vidrio de 1,5 m² y 5 mm de grosor pasan 2160 kJ en una hora, con 2 °C de diferencia entre sus caras. ¿Cuál es la conductividad del vidrio?'],
      alternativas: ['60 W/(m·°C)', '1 W/(m·°C)', '1000 W/(m·°C)', '1,5 W/(m·°C)', '3600 W/(m·°C)'],
      datos: [D.cond, D.potencia, D.hora, D.kj, D.mm],
      solucion: [
        { texto: 'Cada segundo pasan 2 160 000 / 3600 = 600 W. El grosor es 0,005 m:', ecuacion: [KK, ' = ', frac('600 · 0,005', '1,5 · 2'), ' = ', pC('1 W/(m·°C)')] },
        { texto: '60 divide la energía entre 60 y no entre 3600; 1000 usa 5 m de grosor; 1,5 olvida el área; 3600 no divide la energía entre el tiempo.' },
      ],
      respuesta: [neg('B'), ', ', pC('1 W/(m·°C)')] },
  ];

  // Así se resuelve y Ahora tú: reconocer el camino del calor, la potencia que cruza una pared con el grosor en cm y la
  // energía que se pierde en unas horas (examen). Listas distintas para «Así se resuelve» y «Ahora tú».
  function casoTransferencia(tipo, r, resuelto) {
    if (tipo === 0) { const [txt, mec] = r.de(resuelto ? SITU_R : SITU_A); return { tipo, txt, mec }; }
    if (tipo === 1) return elegir(() => {
      const k = r.de(resuelto ? [0.6, 1.2] : [0.6, 0.8, 1]), A = r.de(resuelto ? [6, 15] : [4, 5, 8, 12]), dT = r.de(resuelto ? [12, 18] : [10, 15, 20, 25]), cm = r.de(resuelto ? [30, 60] : [20, 25, 40, 50]);
      const bien = k * A * dT / (cm / 100), err = [k * A * dT / cm, k * A * dT * cm / 100, k * dT / (cm / 100)];
      return exacto(bien, 1) && lejos(bien, v => `${f(v, 2)} W`, ...err) && { tipo, k, A, dT, cm, bien, err };
    });
    return elegir(() => {
      const P = r.de(resuelto ? [90, 250] : [80, 120, 150, 200]), h = r.de(resuelto ? [3, 5] : [2, 4, 6, 8]);
      const bien = P * h * 3600 / 1000, err = [P * h / 1000, P * h * 60 / 1000, P * h * 3600];
      return lejos(bien, v => `${f(v, 2)} kJ`, ...err) && { tipo, P, h, bien, err };
    });
  }

  const transferencia = {
    id: 'transferencia',
    titulo: 'Conducción, convección y radiación',
    pregunta: '¿Por qué caminos viaja el calor y cuánto cruza una pared cada segundo?',
    temas: ['Conducción, convección y radiación'],
    pieza: 'fis-calor',
    aprendizaje: 'El calor viaja por conducción, convección o radiación; por una pared pasan P = k · A · ΔT / e joules cada segundo.',
    actividad: 'Cambiar el grosor de una pared de adobe y ver cuánto calor la cruza.',
    lee: {
      tarjetas: [
        { titulo: 'El calor se escapa', texto: ['En una noche de helada, una casa del altiplano pierde calor por sus paredes, de adentro hacia afuera. Cuánto calor cruza cada segundo es la potencia, P, en watts: un watt es un joule de energía cada segundo.'],
          dibujo: FIG({ escena: 'pared', e: 0.3, dentro: '18 °C', fuera: '3 °C', P: null, textoE: 'e = 0,3 m', area: 'pared de adobe de 10 m²' }) },
        { titulo: 'Unos materiales dejan pasar más', texto: ['Un metal deja pasar el calor con mucha facilidad; el adobe, la madera y el aire quieto, muy poco. Eso lo mide la conductividad térmica, ', KK, ', en W/(m·°C): para el adobe es de unos 0,6. El grosor de la pared se escribe e.'] },
        { titulo: 'Qué mirar al jugar', texto: ['La pared de adobe mide 10 m² y afuera hay 3 °C. Cambia su grosor y la diferencia de temperatura entre adentro y afuera, y mira cuántos watts la cruzan.'] },
      ],
    },
    ejemplos: EJEMPLOS_TRANSFERENCIA,
    juega: {
      pieza: 'fis-calor',
      consigna: 'Una casa de adobe en el altiplano, de noche. Afuera hace 3 °C; adentro, más. El adobe tiene una conductividad k = 0,6 W/(m·°C).',
      mision: {
        texto: 'Haz que por la pared pasen 200 W.',
        logrado: val => Math.abs(P_PARED(val) - 200) < 1e-9,
        bien: 'Listo: 200 W, o sea 200 J cada segundo. ¿Hay otra forma de lograrlo?',
        pista: 'Prueba con una pared más gruesa o con menos diferencia de temperatura.',
      },
      voz: '¿Qué pasa con los watts si la pared es más gruesa?',
      leyenda: [
        { s: 'P', t: 'potencia: joules que cruzan cada segundo' },
        { s: KK, t: 'conductividad: qué tan fácil pasa el calor' },
        { s: 'e', t: 'grosor de la pared' },
        { s: DT, t: 'diferencia entre adentro y afuera' },
        { s: 'W', t: 'watt: un joule cada segundo' },
      ],
      controles: [
        { id: 'e', etiqueta: 'Grosor de la pared, e', min: 0.15, max: 0.6, paso: 0.15, inicio: 0.15, unidad: 'm', decimales: 2 },
        { id: 'dT', etiqueta: 'Diferencia, ΔT', color: 'c-h', min: 10, max: 20, paso: 5, inicio: 20, unidad: '°C', decimales: 0 },
      ],
      dibujo: val => pared(val, `P = ${f(P_PARED(val), 1)} W`),
      lectura: val => [`P = ${f(P_PARED(val), 1)} W: cruzan ${f(P_PARED(val), 1)} J cada segundo`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una baranda de fierro y una banca de madera pasaron toda la noche afuera. En la mañana, al tocarlas, el fierro se siente más frío. ¿Por qué?',
      datos: ['Los dos pasaron la noche afuera, a 8 °C', 'La mano está a unos 34 °C'],
      opciones: [
        { id: 'c', texto: 'Saca el calor de la mano más rápido', correcta: true },
        { id: 'frio', texto: 'Está a menos temperatura que la madera', error: 'Q1',
          siFuera: 'Es cierto que se siente más frío. Pero los dos pasaron la noche en el mismo aire y llegaron a su temperatura, 8 °C: la mano no mide temperatura, mide cuánto calor pierde.' },
        { id: 'pasa-frio', texto: 'Le pasa su frío a la mano', error: 'Q5',
          siFuera: 'Es cierto que la mano se enfría. Pero lo que pasa es calor, y va de la mano, más caliente, al fierro: el frío no viaja.' },
        { id: 'produce', texto: 'La madera produce un poco de calor', error: 'Q6',
          siFuera: 'Es cierto que la madera se siente más tibia. Pero no produce calor: está a 8 °C, como el fierro, y le saca menos calor a la mano.' },
      ],
      dibujo: tacto('8 °C', '8 °C', 'toda la noche afuera'),
      revelar: tacto('saca calor rápido', 'lo saca lento', 'los dos a 8 °C; la mano, a 34 °C'),
      coincide: 'Coincide: el fierro conduce mucho mejor el calor que la madera, y lo aleja de la mano enseguida.',
    },
    mira: {
      haz: ['Tócalos con la mano', 'Mira lo que conduce', 'Mide la pared', 'Espera una hora', 'Busca los otros caminos'],
      pieza: 'fis-calor',
      datos: { pasos: [
        { escena: 'tacto', fierro: '8 °C', madera: '8 °C', nota: 'la mano, a 34 °C' },
        { escena: 'tacto', fierro: 'k ≈ 80', madera: 'k ≈ 0,15', nota: 'conductividad, en W/(m·°C)' },
        { escena: 'pared', e: 0.3, dentro: '18 °C', fuera: '3 °C', P: 'P = ?', textoE: 'e', area: 'pared de 10 m²' },
        { escena: 'pared', e: 0.45, dentro: '18 °C', fuera: '3 °C', P: 'P = 200 W', textoE: 'e = 0,45 m', area: 'pared de adobe de 10 m²' },
        { escena: 'pared', e: 0.45, dentro: '18 °C', fuera: '3 °C', P: '200 J cada segundo', textoE: 'e = 0,45 m', area: 'en una hora: 3600 s' },
        { escena: 'caminos' },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El fierro y la madera pasaron la noche en el mismo aire: los dos están a 8 °C. La mano, más caliente, les pasa calor a los dos.', ecuacion: [DT, ' = 34 − 8 = 26 °C'] },
        { estado: { paso: 1 }, texto: 'El fierro conduce el calor unas 500 veces mejor que la madera: lo aleja de la piel enseguida, y la piel se enfría rápido. Eso es lo que la mano siente como frío.', ecuacion: ['fierro: ', KK, ' ≈ 80', SEP, 'madera: ', KK, ' ≈ 0,15'] },
        { estado: { paso: 2 }, texto: 'Ese paso del calor a través de un material quieto es la conducción. Cada segundo cruza más calor con más área, más conductividad y más diferencia de temperatura, y menos con más grosor.', ecuacion: ['P = ', frac([KK, ' · A · ', DT], 'e')] },
        { estado: { paso: 3 }, texto: 'En la pared de adobe, con 15 °C de diferencia y 0,45 m de grosor, cruzan 200 W.', ecuacion: ['P = ', frac('0,6 · 10 · 15', '0,45'), ' = 200 W'] },
        { estado: { paso: 4 }, texto: 'La potencia es calor por segundo. En una hora, 3600 s, la pared deja escapar 720 000 J.', ecuacion: [QQ, ' = P · t = 200 · 3600 = 720 000 J'] },
        { estado: { paso: 5 }, texto: 'El calor viaja de otras dos maneras: por convección, con un líquido o un gas que se mueve, como el agua de la olla; y por radiación, como luz, que cruza hasta el vacío.' },
      ],
    },
    regla: {
      texto: 'El calor viaja por conducción, por un material quieto; por convección, con un líquido o un gas que se mueve; y por radiación, como luz, aun en el vacío. Por conducción, cada segundo cruza más calor con más área, conductividad y diferencia de temperatura, y con menos grosor. El calor en un tiempo es la potencia por el tiempo.',
      ecuacion: ['P = ', frac([KK, ' · A · ', DT], 'e'), SEP, QQ, ' = P · t'],
      condicion: 'la pared es pareja y de un solo material, sus dos caras están a temperaturas fijas y el calor ya pasa a un ritmo constante.',
      voz: 'Más grosor, menos watts.',
      dibujo: FIG({ escena: 'pared', e: 0.45, dentro: '18 °C', fuera: '3 °C', P: 'P = 200 W', textoE: 'e = 0,45 m', area: 'pared de adobe de 10 m²' }),
    },
    mundo: {
      hecho: 'El termo frena el calor con vacío y espejo',
      parrafos: [
        'En 1892, el químico escocés James Dewar presentó un recipiente de vidrio con doble pared para guardar gases que había vuelto líquidos, muy fríos. Entre las dos paredes sacó casi todo el aire; poco después, el vidrio se cubrió además con una capa plateada. Los termos de hoy, de vidrio o de acero, siguen esa misma idea.',
        'Sin aire entre las paredes no hay materia que conduzca el calor ni un gas que lo lleve al moverse. La capa plateada, como un espejo, devuelve la radiación hacia donde vino. Lo poco que se escapa pasa por el cuello, donde las dos paredes se juntan.',
      ],
      pregunta: {
        texto: 'Un termo se golpea y entra aire entre sus dos paredes. ¿Qué caminos del calor vuelven a abrirse?',
        opciones: [
          { id: 'c', texto: 'La conducción y la convección', correcta: true },
          { id: 'rad', texto: 'Solo la radiación', error: 'TR-RAD',
            siFuera: 'Es cierto que la radiación es un camino del calor. Pero la capa plateada la sigue devolviendo; lo que cambió es que ahora hay aire, que es materia.' },
          { id: 'nada', texto: 'Ninguno, porque las paredes siguen iguales', error: 'TR-NADA',
            siFuera: 'Es cierto que el vidrio no cambió. Pero el vacío era lo que cortaba el paso por la materia: con aire, el calor puede conducirse y moverse con el gas.' },
        ],
        porque: 'El aire es materia: conduce el calor y, al moverse, lo lleva por convección. El vacío era lo que cortaba esos dos caminos.',
      },
      fuente: 'Encyclopaedia Britannica, «Vacuum flask»; Royal Institution, «James Dewar’s vacuum flask» (1892).',
    },
    resuelve: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm + 900), q = casoTransferencia(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`${q.txt} ¿Por qué camino viaja el calor, sobre todo?`],
            datos: ['Conducción: a través de un material quieto', 'Convección: con un líquido o un gas que se mueve', 'Radiación: como luz, sin tocar ni mover materia'],
            pasos: [
              { tipo: 'pide', texto: 'Piden el camino del calor: conducción, convección o radiación.' },
              { tipo: 'datos', texto: 'Hay que mirar qué lleva el calor: un material quieto, algo que se mueve o nada.' },
              { tipo: 'regla', texto: 'Material quieto: conducción. Líquido o gas que se mueve: convección. Sin tocar ni mover materia: radiación.' },
              { tipo: 'aplica', texto: POR_QUE[q.mec] },
              { tipo: 'sentido', texto: 'Los tres caminos pueden ir juntos; la pregunta pide el que más pesa en esa situación.' },
            ],
            respuesta: [neg(q.mec[0].toUpperCase() + q.mec.slice(1))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Una pared de ${f(q.A)} m² y ${f(q.cm)} cm de grosor tiene ${f(q.dT)} °C de diferencia entre sus caras. Su material tiene k = ${f(q.k)} W/(m·°C). ¿Cuánto calor la cruza cada segundo?`],
            datos: [D.cond, D.cm],
            pasos: [
              { tipo: 'pide', texto: 'Piden la potencia P, en watts.' },
              { tipo: 'datos', texto: `k = ${f(q.k)} W/(m·°C), A = ${f(q.A)} m², ΔT = ${f(q.dT)} °C y un grosor de ${f(q.cm)} cm.` },
              { tipo: 'regla', texto: 'Conducción por una pared; el grosor va en metros.', ecuacion: ['P = ', frac([KK, ' · A · ', DT], 'e')] },
              { tipo: 'cuentas', texto: `${f(q.cm)} cm son ${f(q.cm / 100)} m:`, ecuacion: ['P = ', frac(`${f(q.k)} · ${f(q.A)} · ${f(q.dT)}`, f(q.cm / 100)), ' = ', neg(`${f(q.bien, 2)} W`)] },
              { tipo: 'sentido', texto: 'Unos cientos de watts por una pared: como varios focos encendidos todo el tiempo.' },
            ],
            respuesta: ['P = ', neg(`${f(q.bien, 2)} W`)],
          };
        }
        return {
          enunciado: [`Por las paredes de un cuarto se escapan ${f(q.P)} W. ¿Cuánta energía se pierde en ${f(q.h)} horas, en kilojoules?`],
          datos: [D.potencia, D.hora, D.kj],
          pasos: [
            { tipo: 'pide', texto: ['Piden la energía ', QQ, ', en kJ.'] },
            { tipo: 'datos', texto: `La potencia, ${f(q.P)} W, y el tiempo, ${f(q.h)} horas.` },
            { tipo: 'regla', texto: 'Con potencia constante, el calor es la potencia por el tiempo en segundos.', ecuacion: [QQ, ' = P · t'] },
            { tipo: 'cuentas', texto: `${f(q.h)} horas son ${f(q.h * 3600)} s:`, ecuacion: [QQ, ` = ${f(q.P)} · ${f(q.h * 3600)} = ${f(q.P * q.h * 3600)} J`, SEP, QQ, ' = ', pQ(`${f(q.bien, 2)} kJ`)] },
            { tipo: 'sentido', texto: 'Muchos kilojoules: unos pocos watts, sostenidos horas, suman mucha energía.' },
          ],
          respuesta: [QQ, ' = ', pQ(`${f(q.bien, 2)} kJ`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-calor',
      generar(sm) {
        const r = azar(sm), q = casoTransferencia((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`${q.txt} ¿Por qué camino viaja el calor, sobre todo?`],
            datos: ['Conducción: a través de un material quieto', 'Convección: con un líquido o un gas que se mueve', 'Radiación: como luz, sin tocar ni mover materia'],
            opciones: [{ id: 'c', texto: q.mec, correcta: true },
              ...MECS.filter(m => m !== q.mec).map(m => ({ id: m, texto: m, error: m === 'radiación' ? 'TR-RAD' : m === 'convección' ? 'TR-CONV' : 'TR-COND', siFuera: SI_FUERA_MEC[m] + ' Aquí no pasa eso.' }))],
            solucion: { texto: POR_QUE[q.mec], ecuacion: [q.mec] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Una pared de ${f(q.A)} m² y ${f(q.cm)} cm de grosor (k = ${f(q.k)} W/(m·°C)) tiene ${f(q.dT)} °C de diferencia entre sus caras. ¿Cuánto calor la cruza cada segundo?`],
            datos: [D.cond, D.cm],
            opciones: opciones(q.bien, [
              { id: 'cm', valor: q.err[0], error: 'TR-CM', siFuera: t => `Usar k · A · ΔT está bien, pero el grosor va en metros, no en centímetros. Con centímetros sale ${t}.` },
              { id: 'por', valor: q.err[1], error: 'TR-INV', siFuera: t => `Usar k, A y ΔT está bien, pero el grosor divide: una pared más gruesa deja pasar menos. Multiplicando sale ${t}.` },
              { id: 'sin-a', valor: q.err[2], error: 'TR-SIN-A', siFuera: t => `Dividir entre el grosor en metros está bien, pero falta el área: eso es lo que pasa por cada m². Sin el área sale ${t}.` },
            ], v => `${f(v, 2)} W`),
            solucion: { texto: `Con el grosor en metros, ${f(q.cm / 100)} m:`, ecuacion: [`P = ${f(q.k)} · ${f(q.A)} · ${f(q.dT)} / ${f(q.cm / 100)} = `, neg(`${f(q.bien, 2)} W`)] },
          };
        }
        return {
          pregunta: [`Por una ventana se escapan ${f(q.P)} W. ¿Cuánta energía se pierde en ${f(q.h)} horas?`],
          datos: [D.potencia, D.hora, D.kj],
          opciones: opciones(q.bien, [
            { id: 'horas', valor: q.err[0], error: 'TR-HORAS', siFuera: t => `Multiplicar la potencia por el tiempo está bien, pero el tiempo va en segundos, no en horas. Con horas sale ${t}.` },
            { id: 'min', valor: q.err[1], error: 'TR-HORAS', siFuera: t => `Multiplicar por el tiempo está bien, pero una hora tiene 3600 s, no 60. Con 60 sale ${t}.` },
            { id: 'j', valor: q.err[2], error: 'TR-KJ', siFuera: t => `La cuenta en joules está bien, pero falta pasar a kilojoules: se divide entre 1000. Sin pasar sale ${t}.` },
          ], v => `${f(v, 2)} kJ`),
          solucion: { texto: `${f(q.h)} horas son ${f(q.h * 3600)} s:`, ecuacion: [QQ, ` = ${f(q.P)} · ${f(q.h * 3600)} = `, pQ(`${f(q.bien, 2)} kJ`)] },
        };
      },
    },
  };

  // ---------- Laboratorio (juego libre, sin preguntas) ----------
  const guardado = (val, gs, claves) => gs.some(g => claves.every(cl => g[cl] === val[cl]));
  // Riel libre: material, largo y cuánto se calienta; la junta empieza en 6 mm.
  const crece = val => val.a * val.L * val.dT / 1000;   // mm: α · 10⁻⁶ · ℓ₀ (m → mm: · 1000) · ΔT
  const NOM_MAT = { 12: 'acero', 17: 'cobre', 24: 'aluminio' };
  const mesaRiel = {
    id: 'riel-libre', titulo: 'Rieles de tres metales', pieza: 'fis-calor',
    consigna: 'Elige el metal, el largo del riel y cuánto se calienta. La junta empieza en 6 mm.',
    controles: [
      { id: 'a', etiqueta: 'Metal', opciones: [{ valor: 12, texto: 'acero' }, { valor: 17, texto: 'cobre' }, { valor: 24, texto: 'aluminio' }], inicio: 12 },
      { id: 'L', etiqueta: 'Largo al empezar, ℓ₀', color: 'c-i', min: 5, max: 20, paso: 5, inicio: 10, unidad: 'm', decimales: 0 },
      { id: 'dT', etiqueta: 'Cuánto se calienta, ΔT', color: 'c-h', min: 0, max: 40, paso: 5, inicio: 10, unidad: '°C', decimales: 0 },
    ],
    dibujo: val => FIG({ escena: 'riel', junta: Math.max(0, 6 - crece(val)), cerrada: crece(val) >= 6, material: `riel de ${NOM_MAT[val.a]}`, dT: `ΔT = ${f(val.dT)} °C`, largo: `ℓ₀ = ${f(val.L)} m` }),
    lectura: val => [DL, ` = ${f(crece(val), 2)} mm de 6 mm de junta`],
    invitaciones: [
      { texto: 'Cierra la junta justo, ni un milímetro de más.',
        logrado: val => Math.abs(crece(val) - 6) < 1e-9,
        bien: 'Justo 6 mm: el largo, el metal y el calentamiento se compensan.' },
      { texto: 'Guarda dos rieles de distinto metal que crezcan lo mismo.',
        logrado: (val, gs) => guardado(val, gs, ['a', 'L', 'dT']) && gs.some(g => g.a !== val.a && Math.abs(crece(g) - crece(val)) < 1e-9),
        bien: 'El aluminio crece el doble por metro que el acero: con la mitad de largo, empatan.' },
    ],
  };
  // Mezcla libre: dos porciones de agua en un termo.
  const finMezcla = val => (val.m1 * val.T1 + val.m2 * val.T2) / (val.m1 + val.m2);
  const mesaMezcla = {
    id: 'mezcla-libre', titulo: 'Mezclas en el termo', pieza: 'fis-calor',
    consigna: 'Elige cuánta agua caliente y cuánta fría echas al termo, y a qué temperatura está cada una.',
    controles: [
      { id: 'm1', etiqueta: 'Agua caliente', min: 100, max: 500, paso: 100, inicio: 200, unidad: 'g', decimales: 0 },
      { id: 'T1', etiqueta: 'Temperatura de la caliente', color: 'c-h', min: 50, max: 90, paso: 10, inicio: 80, unidad: '°C', decimales: 0 },
      { id: 'm2', etiqueta: 'Agua fría', min: 100, max: 500, paso: 100, inicio: 300, unidad: 'g', decimales: 0 },
      { id: 'T2', etiqueta: 'Temperatura de la fría', color: 'c-h', min: 10, max: 30, paso: 5, inicio: 20, unidad: '°C', decimales: 0 },
    ],
    dibujo: val => FIG({ escena: 'termo', izq: { arriba: 'caliente', abajo: `${f(val.m1)} g a ${f(val.T1)} °C` }, der: { arriba: 'fría', abajo: `${f(val.m2)} g a ${f(val.T2)} °C` }, lee: `T_{e} = ${f(finMezcla(val), 1)} °C` }),
    lectura: val => [TE, ` = ${f(finMezcla(val), 1)} °C: más cerca de la porción con más masa`],
    invitaciones: [
      { texto: 'Haz que la mezcla termine justo a 50 °C.',
        logrado: val => Math.abs(finMezcla(val) - 50) < 1e-9,
        bien: '50 °C justos. ¿Lo logras también con masas distintas?' },
      { texto: 'Haz que la fría suba el triple de lo que baja la caliente.',
        logrado: val => Math.abs((finMezcla(val) - val.T2) - 3 * (val.T1 - finMezcla(val))) < 1e-9,
        bien: 'Lo que cede una lo gana la otra: la de menos masa cambia más.' },
    ],
  };
  // Mesa «El calor en marcha» (Mesa 4, 17 dic 2026; pieza fis-calor-3d): cinco casos donde el calor pasa mientras corre
  // el tiempo (una olla, hielo que se funde, un vaso caliente en una fuente fría, una varilla de fierro y un bloque de
  // aluminio en un calorímetro). Todo sale de MotorCalor.escenario (plantillas/calorimetria/motor.js, con sus casos):
  // las temperaturas, los gramos de cada fase, el calor y lo que crece la varilla. t corre rápido: un minuto por segundo.
  const CASOS_CALOR = [{ valor: 'olla', texto: 'Agua en la olla' }, { valor: 'hielo', texto: 'Hielo que se funde' },
    { valor: 'mezcla', texto: 'Vaso caliente en agua fría' }, { valor: 'varilla', texto: 'Varilla de fierro' }, { valor: 'metal', texto: 'Metal en el calorímetro' }];
  const cacheCalor = new Map();
  const calorDe = val => {
    const clave = [val.caso, val.m, val.t].join('|');
    let r = cacheCalor.get(clave);
    if (!r) { if (cacheCalor.size > 600) cacheCalor.clear(); r = motorCalor().escenario({ caso: val.caso, m: val.m, t: val.t * 60 }); cacheCalor.set(clave, r); }
    return r;
  };
  const gr = x => `${f(x, 0)} g`, grC = x => `${f(x, 1)} °C`, cal = x => `${f(x, 0)} cal`;
  const calorEnMarcha = val => {
    const r = calorDe(val), c = r.cuerpos, b = c[0];
    const T = c.map(x => `T = ${grC(x.T)}`);
    let L = '';
    if (r.fase === 'funde') L = 'L = 80 cal/g: se funde, T no sube';
    if (r.fase === 'hierve') L = 'L = 540 cal/g: hierve, T no sube';
    const r0 = val.caso === 'mezcla' || val.caso === 'metal' ? Math.abs(calorDe(Object.assign({}, val, { t: 0 })).ritmo) : 0;
    const nombre = CASOS_CALOR.find(x => x.valor === val.caso).texto.toLowerCase();
    let alt;
    if (val.caso === 'olla' || val.caso === 'hielo') alt = `${nombre}: ${gr(b.m)} sobre la hornilla, que da 100 cal/s. A los ${f(val.t, 1)} min entraron ${cal(r.Q)}; el agua está a ${grC(b.T)}, con ${gr(b.hielo)} de hielo, ${gr(b.liquido)} de agua líquida y ${gr(b.vapor)} que se fueron como vapor.`;
    else if (val.caso === 'varilla') alt = `Varilla de fierro de 1 m y ${gr(b.m)} sobre un mechero que da 5 cal/s. A los ${f(val.t, 1)} min entraron ${cal(r.Q)}; está a ${grC(b.T)} y creció ${f(r.dl, 2)} mm (en el dibujo, ${calorEnMarcha.EXAG} veces más).`;
    else alt = `${nombre}: ${c[0].nombre} a ${grC(c[0].T)} y ${c[1].nombre} a ${grC(c[1].T)} a los ${f(val.t, 1)} min; pasaron ${cal(r.Q)} y los dos van hacia ${grC(r.Te)}.`;
    return { datos: { caso: val.caso, m: val.m, t: val.t, cuerpos: c, ritmo: r.ritmo, ritmo0: r0, dl: r.dl, fase: r.fase,
      rotulos: { T, Q: `Q = ${cal(r.Q)}`, L, dl: r.dl !== undefined ? `Δℓ = ${f(r.dl, 2)} mm (×100 en el dibujo)` : '' },
      alt: `${alt} Las bolitas se agitan más mientras más caliente está su cuerpo (esquema).` } };
  };
  calorEnMarcha.EXAG = 100;   // el de la pieza fis-calor-3d (EXAG)
  const CALOR_TESTIGO = { caso: 'olla', m: 200, t: 0 };
  const mesaCalor = {
    id: 'calor-en-marcha', titulo: 'El calor en marcha', pieza: 'fis-calor-3d',
    consigna: 'Elige un caso. El tiempo corre rápido: un minuto por segundo. Mira el termómetro y cómo se agitan las bolitas; cambia la masa.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', opciones: CASOS_CALOR, inicio: 'olla' },
      { id: 'm', etiqueta: 'Masa, m', min: 100, max: 500, paso: 100, inicio: 200, unidad: 'g', decimales: 0 },
      { id: 't', etiqueta: 't', color: 'c-h', min: 0, max: 10, paso: 0.1, inicio: 0, unidad: 'min', decimales: 1, auto: { velocidad: 1, modo: 'repite' } },
    ],
    dibujo: calorEnMarcha,
    lectura: val => {
      const r = calorDe(val), c = r.cuerpos, b = c[0];
      if (val.caso === 'varilla') return [TT, ` = ${grC(b.T)}`, SEP, DL, ` = ${f(r.dl, 2)} mm`, SEP, QQ, ` = ${cal(r.Q)}`];
      if (val.caso === 'mezcla' || val.caso === 'metal') return [`${val.caso === 'mezcla' ? 'Vaso' : 'Aluminio'} `, TT, ` = ${grC(c[0].T)}`, SEP, 'agua ', TT, ` = ${grC(c[1].T)}`, SEP, QQ, ` = ${cal(r.Q)}`];
      const extra = r.fase === 'funde' ? `${gr(b.liquido)} ya fundidos` : r.fase === 'hierve' ? `${gr(b.vapor)} de vapor` : '';
      return [QQ, ` = ${cal(r.Q)}`, SEP, TT, ` = ${grC(b.T)}`].concat(extra ? [SEP, extra] : []);
    },
    invitaciones: [
      { texto: 'En el hielo, pausa cuando entra calor pero el termómetro sigue en 0 °C.',
        logrado: val => val.caso === 'hielo' && calorDe(val).fase === 'funde',
        bien: 'Mientras se funde, el calor deshace la red del hielo (Q = m · L): T no sube.',
        pista: 'Mira el hielo de 200 g entre el primer y el tercer minuto.',
        testigo: [Object.assign({}, CALOR_TESTIGO, { caso: 'hielo', t: 1 })] },
      { texto: 'En la olla, pausa cuando ya se fueron 20 g de agua o más como vapor.',
        logrado: val => val.caso === 'olla' && calorDe(val).cuerpos[0].vapor >= 20,
        bien: 'Cada gramo que se va pide 540 cal, y el agua sigue en 100 °C.',
        pista: 'Con menos agua, hierve antes: prueba 100 g.',
        testigo: [Object.assign({}, CALOR_TESTIGO, { m: 100, t: 5 })] },
      { texto: 'Guarda el vaso caliente con dos masas distintas de agua fría, ya en equilibrio.',
        logrado: (val, gs) => val.caso === 'mezcla' && calorDe(val).fase === 'equilibrio' && guardado(val, gs, ['caso', 'm', 't'])
          && gs.some(g => g.caso === 'mezcla' && g.m !== val.m && calorDe(g).fase === 'equilibrio'),
        bien: 'Con más agua fría, el equilibrio queda más abajo: el calor se reparte entre más gramos.',
        pista: 'Deja correr el tiempo hasta que los dos termómetros marquen casi lo mismo.',
        testigo: [Object.assign({}, CALOR_TESTIGO, { caso: 'mezcla', m: 100, t: 5 }), Object.assign({}, CALOR_TESTIGO, { caso: 'mezcla', m: 500, t: 10 })] },
      { texto: 'Guarda dos varillas de distinta masa al mismo minuto: ¿cuál creció más?',
        logrado: (val, gs) => val.caso === 'varilla' && val.t > 0 && guardado(val, gs, ['caso', 'm', 't'])
          && gs.some(g => g.caso === 'varilla' && g.t === val.t && g.m !== val.m),
        bien: 'Con el mismo calor, la liviana se calienta más y crece más: Δℓ = α · ℓ₀ · ΔT.',
        testigo: [Object.assign({}, CALOR_TESTIGO, { caso: 'varilla', m: 100, t: 5 }), Object.assign({}, CALOR_TESTIGO, { caso: 'varilla', m: 400, t: 5 })] },
      { texto: 'Pausa el calorímetro cuando el metal y el agua difieran en menos de 1 °C.',
        logrado: val => val.caso === 'metal' && Math.abs(calorDe(val).cuerpos[0].T - calorDe(val).cuerpos[1].T) < 1,
        bien: 'El aluminio bajó mucho y el agua poco: cada gramo de agua pide más calor.',
        pista: 'El bloque de 100 g se equilibra antes que el de 500 g.',
        testigo: [Object.assign({}, CALOR_TESTIGO, { caso: 'metal', m: 100, t: 5 })] },
    ],
  };
  const IDEAS = [escalas, dilatacion, especifico, fase, mezcla, transferencia]; const MESAS = [mesaCalor, mesaRiel, mesaMezcla]; const MESA_IDEAS = { 'calor-en-marcha': ['calor-especifico', 'cambio-de-fase', 'equilibrio-mezcla', 'dilatacion'], 'riel-libre': ['dilatacion'], 'mezcla-libre': ['equilibrio-mezcla'] };

  // ---------- Glosario de la unidad (de 2 a 4 términos por idea; cada uno en la primera idea que lo usa) ----------
  // Ningún `simple` ni ejemplo dice lo que responde una Predice (18 °F por 10 °C, el agujero que crece, la arena a 70 °C,
  // el agua que sigue en 87 °C con más fuego, la mezcla cerca del agua fría, el fierro que saca calor más rápido).
  // «Energía», «joule», «potencia», «watt» y «presión atmosférica» ya están en Trabajo y energía y en Fluidos.
  const GLOSARIO = [
    { termino: 'temperatura', simbolo: 'T', medida: '°C, °F o K', formas: ['temperatura', 'temperaturas'],
      def: 'Lo que marca un termómetro: qué tan caliente o frío está un cuerpo. Se lee en °C, °F o K.',
      simple: 'Qué tan caliente o frío está algo, según un termómetro.',
      ejemplos: ['El cuerpo humano sano, unos 37 °C.', 'Una mañana de helada en Puno, bajo 0 °C.', 'El agua que hierve a nivel del mar, 100 °C.'],
      ver: ['escala termométrica', 'equilibrio térmico'] },
    { termino: 'escala termométrica', formas: ['escala termométrica', 'escalas termométricas', 'escala', 'escalas'],
      def: 'Manera acordada de ponerle número a la temperatura: dónde está el cero y cuánto mide un grado.',
      simple: 'La regla con que un termómetro le pone número a la temperatura.',
      ejemplos: ['Celsius: el hielo que se funde marca 0.', 'Fahrenheit: ese mismo hielo marca 32.', 'Kelvin: empieza en el cero absoluto.'],
      ver: ['cero absoluto'] },
    { termino: 'equilibrio térmico', formas: ['equilibrio térmico'],
      def: 'Estado de dos cuerpos en contacto que ya tienen la misma temperatura y dejan de intercambiar calor.',
      simple: 'Cuando dos cosas juntas ya quedaron a la misma temperatura.',
      ejemplos: ['El termómetro y el agua de la jarra, después de un rato.', 'Todo lo que pasó la noche en la refrigeradora.', 'Una cuchara metida un buen rato en la sopa.'],
      ver: ['temperatura'] },
    { termino: 'cero absoluto', formas: ['cero absoluto'],
      def: 'La temperatura más baja posible: 0 K, unos −273 °C. Ahí empieza la escala Kelvin.',
      simple: 'La temperatura más baja que puede existir.',
      ejemplos: ['0 K.', 'Unos −273 °C, o −273,15 °C exactos.', 'Ningún laboratorio lo alcanza; solo se acerca.'],
      ver: ['escala termométrica'] },
    { termino: 'dilatación', formas: ['dilatación', 'dilatarse', 'dilata', 'dilatan'],
      def: 'Aumento de tamaño de un cuerpo cuando sube su temperatura: crecen sus largos, su área y su volumen.',
      simple: 'Lo que crece una cosa cuando se calienta.',
      ejemplos: ['Un riel de acero se alarga en un día de sol.', 'Los cables de luz cuelgan más en una tarde de sol.', 'El mercurio de un termómetro sube por el tubo.'],
      ver: ['coeficiente de dilatación'] },
    { termino: 'coeficiente de dilatación', simbolo: 'α', medida: 'por °C', formas: ['coeficiente de dilatación', 'coeficientes de dilatación'],
      def: 'Cuánto crece cada metro de un material por cada grado que sube su temperatura.',
      simple: 'Qué tanto crece un material por cada grado.',
      ejemplos: ['Acero: 12 · 10⁻⁶ por °C.', 'Aluminio: 24 · 10⁻⁶ por °C, el doble que el acero.', 'Vidrio común: unos 9 · 10⁻⁶ por °C.'],
      ver: ['dilatación'] },
    { termino: 'junta de dilatación', formas: ['junta de dilatación', 'juntas de dilatación', 'junta', 'juntas'],
      def: 'Espacio que se deja entre dos piezas para que puedan crecer con el calor sin empujarse.',
      simple: 'El espacio que se deja para que algo crezca sin chocar.',
      ejemplos: ['La ranura entre dos rieles del tren.', 'Las rendijas de un puente.', 'Las líneas entre paños de una vereda.'],
      ver: ['dilatación'] },
    { termino: 'calor', simbolo: 'Q', medida: 'cal o J', formas: ['calor', 'calores'],
      def: 'Energía que pasa de un cuerpo a otro porque están a distinta temperatura: del más caliente al más frío.',
      simple: 'Energía que pasa de lo caliente a lo frío.',
      ejemplos: ['Lo que la hornilla le pasa a la olla.', 'Lo que tu mano pierde al tocar un hielo.', 'Lo que el agua caliente le pasa a la fría en un termo.'],
      ver: ['caloría', 'calor específico'] },
    { termino: 'caloría', simbolo: 'cal', formas: ['caloría', 'calorías', 'kilocaloría', 'kilocalorías'],
      def: 'Unidad de calor: lo que sube 1 °C a 1 g de agua. Equivale a unos 4,18 J.',
      simple: 'El calor que sube un grado a un gramo de agua.',
      ejemplos: ['1 cal ≈ 4,18 J.', '1 kcal = 1000 cal.', 'Subir 1 °C un litro de agua pide 1 kcal.'],
      ver: ['calor'] },
    { termino: 'calor específico', simbolo: 'c', medida: 'cal/(g·°C)', formas: ['calor específico', 'calores específicos'],
      def: 'Calor que pide un gramo de un material para subir 1 °C. Es una propiedad del material.',
      simple: 'Cuánto calor pide un gramo de algo para subir un grado.',
      ejemplos: ['Agua: 1 cal/(g·°C).', 'Hielo: 0,5 cal/(g·°C).', 'Cobre: unos 0,09 cal/(g·°C).'],
      ver: ['capacidad calorífica'] },
    { termino: 'capacidad calorífica', simbolo: 'C', medida: 'cal/°C', formas: ['capacidad calorífica', 'capacidades caloríficas'],
      def: 'Calor que pide un cuerpo entero para subir 1 °C: su masa por su calor específico.',
      simple: 'Cuánto calor pide un objeto entero para subir un grado.',
      ejemplos: ['500 g de agua: 500 cal/°C.', 'Una olla de aluminio de 1 kg: unas 220 cal/°C.', 'Un termo que absorbe 30 cal por cada grado: 30 cal/°C.'],
      ver: ['calor específico'] },
    { termino: 'cambio de fase', formas: ['cambio de fase', 'cambios de fase', 'cambia de fase', 'cambian de fase'],
      def: 'Paso de una sustancia de un estado a otro: de sólido a líquido, de líquido a vapor o al revés.',
      simple: 'Cuando algo pasa de sólido a líquido, de líquido a gas o al revés.',
      ejemplos: ['El hielo que se derrite.', 'El agua que hierve y se va como vapor.', 'El vapor del baño que se vuelve gotas en el espejo.'],
      ver: ['calor latente'] },
    { termino: 'calor latente', simbolo: 'L', medida: 'cal/g', formas: ['calor latente', 'calores latentes'],
      def: 'Calor que pide cada gramo de una sustancia para cambiar de fase, sin cambiar su temperatura.',
      simple: 'El calor que se gasta en cambiar de estado, no en calentar.',
      ejemplos: ['Fundir hielo a 0 °C: 80 cal por gramo.', 'Hervir agua a 100 °C: 540 cal por gramo.', 'Al congelarse, el agua devuelve sus 80 cal por gramo.'],
      ver: ['cambio de fase'] },
    { termino: 'punto de ebullición', formas: ['punto de ebullición', 'puntos de ebullición', 'temperatura de ebullición'],
      def: 'Temperatura a la que un líquido hierve. Depende de la presión del aire: con menos presión, es menor.',
      simple: 'La temperatura a la que hierve un líquido.',
      ejemplos: ['Agua a nivel del mar: 100 °C.', 'Agua en una olla a presión: más de 100 °C.', 'Alcohol a nivel del mar: unos 78 °C.'],
      ver: ['cambio de fase'] },
    { termino: 'calorímetro', formas: ['calorímetro', 'calorímetros'],
      def: 'Recipiente aislado, como un termo, donde se juntan cuerpos para medir el calor que intercambian.',
      simple: 'Un termo para medir cuánto calor se pasan las cosas.',
      ejemplos: ['Un termo con agua y un termómetro.', 'El vaso de tecnopor de un laboratorio escolar.', 'El aparato donde se quema un alimento para medir su energía.'],
      ver: ['temperatura de equilibrio'] },
    { termino: 'temperatura de equilibrio', simbolo: 'T_e', medida: '°C', formas: ['temperatura de equilibrio', 'temperaturas de equilibrio'],
      def: 'La temperatura común a la que llegan los cuerpos que se juntan en un recipiente aislado.',
      simple: 'La temperatura en la que se quedan todos al final.',
      ejemplos: ['Café con leche fría: queda tibio.', 'Agua de la jarra con cubitos que ya se derritieron.', 'Una piedra caliente metida en un balde de agua.'],
      ver: ['calorímetro'] },
    { termino: 'conducción', formas: ['conducción'],
      def: 'Paso de calor a través de un material, de partícula en partícula, sin que el material se mueva.',
      simple: 'El calor que pasa por dentro de un material, sin que nada se mueva.',
      ejemplos: ['El mango de metal de una olla que se calienta.', 'El calor que cruza la pared de una casa.', 'La mano que se enfría al tocar un hielo.'],
      ver: ['convección', 'radiación', 'conductividad térmica'] },
    { termino: 'convección', formas: ['convección'],
      def: 'Paso de calor porque un líquido o un gas caliente se mueve y se lleva la energía consigo.',
      simple: 'El calor que viaja con un líquido o un aire que se mueve.',
      ejemplos: ['El agua de una olla que sube por el centro y baja por los bordes.', 'El aire tibio de una estufa que sube.', 'El viento que trae aire frío.'],
      ver: ['conducción', 'radiación'] },
    { termino: 'radiación', formas: ['radiación'],
      def: 'Paso de energía como ondas, por ejemplo la luz y el infrarrojo; no necesita materia y cruza el vacío.',
      simple: 'El calor que llega como luz, sin tocar ni mover nada.',
      ejemplos: ['El calor del Sol, que cruza el espacio.', 'El calor que sientes en la cara frente a una fogata.', 'Lo que sale de un foco encendido.'],
      ver: ['conducción', 'convección'] },
    { termino: 'conductividad térmica', simbolo: 'k', medida: 'W/(m·°C)', formas: ['conductividad térmica', 'conductividad'],
      def: 'Cuánto calor deja pasar un material por conducción: más alta en los metales, baja en la madera y el aire.',
      simple: 'Qué tan fácil deja pasar el calor un material.',
      ejemplos: ['Cobre: unos 400 W/(m·°C).', 'Adobe: unos 0,6 W/(m·°C).', 'Aire quieto: unos 0,025 W/(m·°C).'],
      ver: ['conducción'] },
  ];

  // Tabla de letras (propuesta §5): un solo significado en la unidad.
  const LETRAS = { T: 'temperatura, con su unidad', T_C: 'lectura en grados Celsius', T_F: 'lectura en grados Fahrenheit', T_K: 'lectura en kelvin',
    T_X: 'lectura de un termómetro de escala propia', T_e: 'temperatura de equilibrio', 'ΔT': 'cambio de temperatura: final menos inicial',
    'ΔT_C': 'cambio en grados Celsius', 'ΔT_F': 'cambio en grados Fahrenheit', 'ΔT_K': 'cambio en kelvin', 'ΔT_X': 'cambio en la escala X', X: 'lectura en la escala X',
    'ℓ': 'largo de una pieza', 'Δℓ': 'lo que crece un largo', 'α': 'coeficiente de dilatación lineal', 'β': 'coeficiente de dilatación de área',
    'γ': 'coeficiente de dilatación de volumen (en Fluidos era el peso específico)', A: 'área', A_0: 'área al empezar', 'ΔA': 'lo que crece un área',
    V: 'volumen', V_0: 'volumen al empezar', 'ΔV': 'lo que crece un volumen', Q: 'calor', m: 'masa', c: 'calor específico', C: 'capacidad calorífica',
    L: 'calor latente', L_f: 'calor latente de fusión', L_v: 'calor latente de vaporización', P: 'potencia (aquí no es la presión)', t: 'tiempo',
    k: 'conductividad térmica', e: 'espesor de una pared' };

  return {
    unidad: 'fisica.temperatura-y-calor',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/fis-calor.js', '/nucleo/kit/piezas/ejes.js', '/plantillas/calorimetria/motor.js', '/nucleo/kit/piezas/fis-calor-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/fisica/temperatura-y-calor.js'],
    glosario: GLOSARIO,
    laboratorio: MESAS,
    laboratorioIdeas: MESA_IDEAS,
    historia: {
      texto: 'Los termoscopios de inicios del siglo XVII mostraban que algo se calentaba, pero sin una escala común; algunos respondían también a la presión del aire. En el siglo XVIII, Fahrenheit y Celsius fijaron puntos que cualquiera podía reproducir, como el hielo que se funde. Medir temperatura se volvió comparable entre laboratorios.',
      pregunta: '¿Cómo acordarían dos personas lejanas qué es «20 grados»?',
      fuente: { titulo: 'NIST — Kelvin: History', url: 'https://www.nist.gov/si-redefinition/kelvin/kelvin-history' },
    },
    ideas: IDEAS,
  };
});
