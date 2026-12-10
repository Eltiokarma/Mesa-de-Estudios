/*
 * Teoría de «Campo y fuerza magnética» (fisica.magnetismo), para 5.º de secundaria y preuniversitario. Rehecha el 10 dic
 * 2026 con el método delegado (docs/metodo/unidad/etapa-delegada.md y lecciones-e10-e11.md; propuesta en
 * docs/etapa17/propuesta-fisica.md; Gerson delegó el criterio y revisa después). Primera unidad de la rama de
 * electromagnetismo que pasa por el contrato: lo que usa de Electrostática (carga con signo, F = |q| · E), de Corriente y
 * circuitos (la corriente en amperios) y de Movimiento circular (el período, la aceleración centrípeta) vuelve a ir en
 * «Lee» y en Datos.
 *
 * Las seis ideas (cuatro ids de antes; `iman-brujula` y `orbita` son nuevas y `cables-paralelos` pasó a `fuerza-cable`;
 * REHECHAS_E6 en nucleo/avance.js, marcas prediccionMG y estudiadaMG):
 *   1 `iman-brujula` «El imán y su campo» .......... un imán de barra y una brújula que se mueve a su alrededor.
 *   2 `oersted` «Campo de un cable recto» .......... un cable que atraviesa un cartón, visto desde arriba, y una brújula.
 *   3 `espira-solenoide` «Espira y solenoide» ...... un carrete de alambre con un sensor en el centro.
 *   4 `fuerza-carga` «Fuerza sobre una carga» ...... el tubo de un televisor antiguo: el haz cruza la zona del campo.
 *   5 `orbita` «Carga que gira en el campo» ........ una ampolla de vidrio entre dos bobinas: el haz cierra un círculo.
 *   6 `fuerza-cable` «Fuerza sobre un cable» ....... un alambre colgado de dos hilos dentro del campo de un imán.
 * Objetos: pieza fis-iman (nucleo/kit/piezas/fis-iman.js), dibujos de prueba (data-prueba).
 *
 * REGLA 1 (la física vive en el motor): todo campo, fuerza, radio, período y sentido de las figuras, de los juegos, de
 * «Así se resuelve» y de «Ahora tú» sale de plantillas/magnetismo/motor.js (campoIman, campoHilo, puntoMedio, espira,
 * solenoideNL, fuerzaCarga, movimientoCircular, trayectoria, fuerzaConductor, fuerzaConductorVector, cablesParalelos).
 * Los ejemplos van escritos a mano y magnetismo.test.js los rehace con el motor y, aparte, con cuentas sueltas.
 *
 * Letras (propuesta §5; campo `letras`): B el campo magnético (T); I la corriente; d la distancia al cable o entre dos
 * cables; R el radio de una espira (aquí no es resistencia) y r el radio del giro de una carga; N las vueltas (los polos
 * se escriben «norte» y «sur»), n las vueltas por metro y ℓ el largo del solenoide; L el tramo de cable dentro del campo;
 * q la carga y |q| su valor sin signo; v la rapidez; F la fuerza magnética; T el período (aviso en «Lee» 5: junto a un
 * número, T es tesla); θ el ángulo entre la velocidad (o el cable) y el campo; μ₀ ≈ 4π × 10⁻⁷ T·m/A.
 * Convenciones (una sola en toda la unidad): ⊙ sale de la pantalla hacia el lector y ⊗ entra. Mano derecha, con el pulgar
 *   siempre en la corriente: «rodear» (pulgar con la corriente; los dedos, al cerrarse, dan el giro del campo) y «palma»
 *   (pulgar con la velocidad de una carga positiva o con la corriente, dedos estirados con el campo, la palma empuja).
 * COLORES (un color por magnitud, molde §5b; prueba en magnetismo.test.js): B turquesa (c-i), como en Inducción; v naranja
 *   (c-o); F carmín (c-h), como en Gravitación. I, q, m, d, R, r, L, N, n, T, θ y E en tinta (la respuesta en tinta va en
 *   negrita). Sin verde (F va junto a v) y sin violeta.
 * Errores: MG1 a MG6 y EL9 con respaldo (docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md: Singh 2008,
 *   Scaife y Heckler 2011, Maloney y otros 2001); los MG-* son hipótesis de diseño (propuesta §4).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // nucleo/fisica3d.js arma la mesa 3D «La mano derecha en 3D» con el mismo motor (regla 1).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/magnetismo/motor.js'), require('../../../nucleo/fisica3d.js'))
    : fabrica(root.Kit, root.MotorMagnetismo, root.Fisica3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, M, F3) {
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
    const bien = typeof correcta === 'string' ? correcta : fmt(correcta), vistos = new Set([bien]);
    const ops = [{ id: 'c', texto: bien, correcta: true }];
    for (const d of distractores) {
      if (!d || (d.texto === undefined && !Number.isFinite(d.valor))) continue;
      // Un valor que no se escribe exacto con esos decimales va con «unos»: la opción dice el valor del error (lecciones, 15).
      const t0 = d.texto !== undefined ? d.texto : fmt(d.valor), m = String(t0).replace(/\s/g, '').replace('−', '-').match(/-?\d+(?:,\d+)?/);
      const t = d.texto === undefined && d.visto !== undefined && m && Math.abs(+m[0].replace(',', '.') - d.visto) > 1e-9 * Math.max(1, Math.abs(d.visto)) ? `unos ${t0}` : t0;
      if (vistos.has(t)) continue;
      vistos.add(t);
      ops.push({ id: d.id, texto: t, error: d.error, valor: d.valor, siFuera: typeof d.siFuera === 'function' ? d.siFuera(t) : d.siFuera });
    }
    return ops.slice(0, 4);
  }
  // Ningún distractor a menos del 2 % de la correcta, y todos distintos entre sí con el formato que se ve.
  const lejos = (bien, fmt, ...vs) => vs.every(v => Number.isFinite(v) && Math.abs(v - bien) > 0.02 * Math.abs(bien || 1))
    && new Set([bien, ...vs].map(fmt)).size === vs.length + 1;
  const elegir = fn => { for (let i = 0; i < 4000; i++) { const c = fn(); if (c) return c; } throw new Error('magnetismo: sin caso'); };
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const SEP = '   ·   ';
  const GR = 180 / Math.PI;

  // Notación científica que se lee: 3,2 × 10⁻¹⁵ (texto) y sus partes para una ecuación.
  const SUPS = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const alta = e => String(e).split('').map(ch => SUPS[ch]).join('');
  function partesSci(x, d = 2) {
    let e = Math.floor(Math.log10(Math.abs(x))), m = Math.round(x / 10 ** e * 10 ** d) / 10 ** d;
    if (Math.abs(m) >= 10) { m /= 10; e += 1; }
    return { m, e };
  }
  const sci = (x, d = 2) => { if (x === 0) return '0'; const p = partesSci(x, d); return p.m === 1 ? `10${alta(p.e)}` : `${f(p.m, d)} × 10${alta(p.e)}`; };
  // El número que acompaña a π va exacto: «π», «2π», «0,4π» (nunca «1π»).
  const conPi = (k, un) => `${Math.abs(k - 1) < 1e-12 ? '' : f(k, 3)}π ${un}`;

  // ---- Letras con su color (un color por magnitud) ----
  const c = (col, t) => ({ v: `c-${col}`, t });
  const sub = (b, i) => ({ sub: [b, i] });
  const BB = c('i', 'B'), VV = c('o', 'v'), FF = c('h', 'F');
  const BV = { vec: [BB] }, VVEC = { vec: [VV] }, FV = { vec: [FF] };
  const pB = t => c('i', t), pV = t => c('o', t), pF = t => c('h', t);
  const neg = l => ({ negrita: [l] });
  const frac = (a, b) => ({ frac: [a, b] });
  const pot = e => ({ sup: ['10', String(e).replace('-', '−')] });
  const MU = ['4π × ', pot(-7)];
  const FIG = (datos, estado = {}) => ({ pieza: 'fis-iman', datos, estado });
  const HACIA = { arriba: 'hacia arriba', abajo: 'hacia abajo', derecha: 'hacia la derecha', izquierda: 'hacia la izquierda', sale: 'hacia ti, saliendo de la pantalla', entra: 'hacia adentro de la pantalla' };
  const ANG = { derecha: 0, arriba: 90, izquierda: 180, abajo: 270 };
  const VEC3 = { derecha: { x: 1, y: 0, z: 0 }, izquierda: { x: -1, y: 0, z: 0 }, arriba: { x: 0, y: 1, z: 0 }, abajo: { x: 0, y: -1, z: 0 }, sale: { x: 0, y: 0, z: 1 }, entra: { x: 0, y: 0, z: -1 } };
  const por = (v, k) => ({ x: v.x * k, y: v.y * k, z: v.z * k });

  // ---- Datos de la unidad (contrato, punto 13): herramientas, no el paso hecho ----
  const D = {
    mT: '1 T = 1000 mT',
    uT: '1 T = 1 000 000 μT',
    mTuT: '1 mT = 1000 μT',
    cm: '1 m = 100 cm',
    sale: 'Por fuera del imán, el campo sale del polo norte y entra al polo sur',
    aguja: 'La punta marcada de la brújula apunta como el campo total del lugar',
    suma: ['En un punto: ', sub(BV, 'total'), ' = ', sub(BV, '1'), ' + ', sub(BV, '2'), ' (suma de vectores)'],
    colineal: 'Campos en la misma recta: se suman si van al mismo lado y se restan si van a lados contrarios',
    recto: ['Campos en ángulo recto: ', sub(BB, 'total'), '² = ', sub(BB, '1'), '² + ', sub(BB, '2'), '²'],
    tan37: 'tan 37° = 3/4; tan 53° = 4/3',
    tri37: 'sen 37° = cos 53° = 3/5; cos 37° = sen 53° = 4/5',
    sen30: 'sen 30° = 1/2',
    cable: ['Cable recto y largo: ', BB, ' = ', frac('μ₀ · I', '2π · d'), ', con d en metros'],
    mu: ['μ₀ ≈ ', ...MU, ' T·m/A'],
    rodear: 'Mano derecha: pulgar con la corriente; los dedos, al cerrarse, giran como el campo',
    espira: ['Centro de una espira de radio R: ', BB, ' = ', frac('μ₀ · I', '2R')],
    bobina: ['Centro de N vueltas juntas de radio R: ', BB, ' = ', frac('μ₀ · N · I', '2R')],
    solenoide: ['Dentro de un solenoide largo: ', BB, ' = μ₀ · n · I'],
    n: ['Vueltas por metro: n = ', frac('N', 'ℓ'), ', con el largo ℓ en metros'],
    fuerzaQ: ['Fuerza magnética: ', FF, ' = |q| · ', VV, ' · ', BB, ' · sen θ'],
    theta: 'θ: ángulo entre la velocidad y el campo',
    palma: 'Palma derecha: pulgar con la velocidad, dedos con el campo; la palma empuja a una carga positiva',
    negativa: 'Sobre una carga negativa, la fuerza va al revés que sobre una positiva',
    e: 'Carga del electrón y del protón, sin signo: 1,6 × 10⁻¹⁹ C',
    uC: '1 μC = 10⁻⁶ C',
    electrica: 'Fuerza eléctrica: F = |q| · E, con el campo eléctrico E en N/C',
    radio: ['Radio del giro: r = ', frac(['m · ', VV], ['|q| · ', BB])],
    periodo: ['Período del giro: T = ', frac('2π · m', ['|q| · ', BB])],
    centripeta: ['Para girar en círculo hace falta una fuerza m · ', { sup: [VV, '2'] }, ' / r hacia el centro'],
    frecuencia: 'Frecuencia: f = 1 / T, en vueltas por segundo (Hz)',
    perp: ['Si entra inclinada, gira con la parte perpendicular al campo: ', VV, ' · sen θ'],
    fuerzaL: ['Fuerza sobre un tramo de cable: ', FF, ' = I · L · ', BB, ' · sen θ'],
    thetaL: 'θ: ángulo entre el cable y el campo; L: largo del tramo dentro del campo',
    palmaL: 'Palma derecha: pulgar con la corriente, dedos con el campo; la palma empuja al cable',
    peso: 'Peso = m · g, con g = 10 m/s² y la masa en kilogramos',
    g: '1 kg = 1000 g',
    paralelos: ['Dos cables paralelos y largos, separados d: ', frac(FF, 'L'), ' = ', frac('μ₀ · I₁ · I₂', '2π · d')],
    sentidos: 'Corrientes en el mismo sentido: los cables se atraen; en sentidos opuestos: se repelen',
    mN: '1 N = 1000 mN',
    ohm: 'Ley de Ohm: corriente = voltaje / resistencia',
  };

  // =====================================================================================================================
  // Idea 1: el imán y su campo. Un imán de barra de 6 cm (el polo norte, a la derecha) y una brújula que se pone en 27
  // lugares. El campo sale de campoIman (modelo de dos polos; 5 mT a 2 cm del polo norte, sobre el eje). Se reserva:
  // partir el imán (Predice; EL9, los polos como cargas, Singh 2008; MG-ROTO y MG-DUENO, hipótesis).
  // =====================================================================================================================
  const V1 = { x0: -10, x1: 10, y0: -5.5, y1: 8.5 };
  const IMAN = { x: 0, y: 0, largo: 0.06, ang: 0, B0: 5e-3, a: 0.02 };
  const campoIman1 = (x, y, im = IMAN) => M.campoIman(im, { x: x / 100, y: y / 100 });
  const angIman = (x, y) => { const b = campoIman1(x, y); return Math.atan2(b.y, b.x) * GR; };
  const aPolo = (x, y) => Math.min(Math.hypot(x - 3, y), Math.hypot(x + 3, y));
  const BARRA = { x: 0, y: 0, largo: 6, alto: 1.6, norte: 'der' };
  const LINEAS1 = M.lineasIman(IMAN, 12, { x0: -0.097, x1: 0.097, y0: -0.052, y1: 0.082 }, { desdeS: true })
    .map(l => ({ puntos: l.filter((_, k) => k % 8 === 0 || k === l.length - 1).map(p => [p.x * 100, p.y * 100]), color: 'i', grosor: 1.1, op: 0.75, puntas: [0.55] }));
  const imanFig = (o = {}) => FIG(Object.assign({ vista: V1, imanes: [BARRA] }, o));
  const juegoIman = val => imanFig({ brujulas: [{ x: val.x, y: val.y, ang: angIman(val.x, val.y) }],
    textos: [{ x: val.x, y: val.y + 1.45, t: `B = ${f(campoIman1(val.x, val.y).modulo * 1000, 2)} mT`, color: 'i', peso: 600 }],
    alt: `Un imán de barra con su polo norte a la derecha y una brújula ${f(val.y)} cm más arriba, ${val.x === 0 ? 'sobre su centro' : `${f(Math.abs(val.x))} cm a la ${val.x > 0 ? 'derecha' : 'izquierda'} de su centro`}.` });
  // El imán partido: dos pedazos de 3 cm, cada uno con su polo norte a la derecha, como el imán entero.
  const PEDAZO = x => ({ x, y: -1.5, largo: 3, alto: 1.6, norte: 'der' });
  const MEDIO_IMAN = x => ({ x: x / 100, y: -0.015, largo: 0.03, ang: 0 });
  const entrePedazos = (() => { const a = M.campoIman(MEDIO_IMAN(-3), { x: 0, y: -0.015 }), b = M.campoIman(MEDIO_IMAN(3), { x: 0, y: -0.015 }); return Math.atan2(a.y + b.y, a.x + b.x) * GR; })();
  const ENTERO_ARRIBA = { imanes: [{ x: 0, y: 5, largo: 6, alto: 1.6, norte: 'der' }], contornos: [{ puntos: [[0, 3.6], [0, 6.4]], punteada: true, grosor: 1.6 }],
    textos: [{ x: 0, y: 7.2, t: 'se parte por aquí' }] };
  const partidoFig = revela => FIG(Object.assign({ vista: V1 }, ENTERO_ARRIBA, revela
    ? { imanes: [ENTERO_ARRIBA.imanes[0], PEDAZO(-3), PEDAZO(3)], alt: 'El imán entero arriba y, abajo, sus dos pedazos: cada uno con su mitad norte y su mitad sur.' }
    : { rects: [{ x: -3, y: -1.5, w: 3, h: 1.6, relleno: 'card' }, { x: 3, y: -1.5, w: 3, h: 1.6, relleno: 'card' }],
      textos: [ENTERO_ARRIBA.textos[0], { x: -3, y: -1.5, t: '?', peso: 700, tam: 14 }, { x: 3, y: -1.5, t: '?', peso: 700, tam: 14 }],
      alt: 'El imán entero arriba, con la marca del corte, y abajo sus dos pedazos con un signo de pregunta cada uno.' }));
  const dosImanesP = (extra = {}) => FIG(Object.assign({ vista: V1,
    imanes: [{ x: -6.5, y: 0, largo: 6, alto: 1.6, norte: 'der' }, { x: 6.5, y: 0, largo: 6, alto: 1.6, norte: 'der' }],
    puntos: [{ x: 0, y: 0, r: 4, hueco: true }], textos: [{ x: 0, y: -1.3, t: 'P', peso: 700 }],
    alt: 'Dos imanes de barra en fila, con un punto P entre el polo norte de uno y el polo sur del otro.' }, extra));
  const B_CERCA = campoIman1(4, 2).modulo * 1000, B_LEJOS = campoIman1(0, 6).modulo * 1000;

  // Ejemplos de la idea 1. Cuentas rehechas aparte en magnetismo.test.js: 5/1000; 3 + 2; 6 − 2,5; 25/10⁶; 0,5/0,005;
  // √(3² + 4²); 3 · 2 polos; 5 − 2; 24 · 3/4; (5 − 2, 4) → 5; 30/0,6. Letras de nivel 3: C, A, E, B, D.
  const EJEMPLOS_IMAN = [
    { nivel: 1, titulo: 'De militeslas a teslas',
      enunciado: ['Pegado a su cara, un imán de refrigeradora da unos 5 mT. ¿Cuántos teslas son?'],
      datos: [D.mT],
      solucion: [{ texto: 'Mil militeslas hacen un tesla: se divide entre 1000.', ecuacion: [BB, ' = ', frac('5', '1000'), ' T = ', pB('0,005 T')] }],
      respuesta: [BB, ' = ', pB('0,005 T')] },
    { nivel: 1, titulo: 'Frente al polo norte',
      figura: imanFig({ puntos: [{ x: 6, y: 0, r: 4, hueco: true }], textos: [{ x: 6, y: 1.2, t: 'P', peso: 700 }], alt: 'Un imán de barra con el polo norte a la derecha y un punto P frente a ese polo, en la recta del imán.' }),
      enunciado: ['Una brújula se pone en el punto P, frente al polo norte del imán y en su misma recta. ¿Hacia dónde apunta su punta marcada?'],
      datos: [D.sale, D.aguja],
      solucion: [{ texto: 'Frente al polo norte, el campo sale del imán: se aleja de él. La punta marcada apunta igual que el campo.' }],
      respuesta: ['Hacia la derecha: se aleja del polo norte'] },
    { nivel: 1, titulo: 'Dos campos hacia el mismo lado',
      enunciado: ['En un punto, el campo de un imán mide 3 mT y apunta al este. El de otro imán mide 2 mT y también apunta al este. ¿Cuánto mide el campo total?'],
      datos: [D.suma, D.colineal],
      solucion: [{ texto: 'Van al mismo lado: se suman.', ecuacion: [sub(BB, 'total'), ' = 3 + 2 = ', pB('5 mT')] }],
      respuesta: [sub(BB, 'total'), ' = ', pB('5 mT'), ', hacia el este'] },
    { nivel: 1, titulo: 'Dos campos enfrentados',
      enunciado: ['En un punto, el campo de un imán mide 6 mT hacia el este. El de otro imán mide 2,5 mT hacia el oeste. ¿Cuánto mide el campo total y hacia dónde apunta?'],
      datos: [D.suma, D.colineal],
      solucion: [{ texto: 'Van a lados contrarios: se restan, y gana el mayor.', ecuacion: [sub(BB, 'total'), ' = 6 − 2,5 = ', pB('3,5 mT')] }],
      respuesta: [sub(BB, 'total'), ' = ', pB('3,5 mT'), ', hacia el este'] },
    { nivel: 1, titulo: 'El campo de la Tierra, en teslas',
      enunciado: ['Cerca del ecuador magnético, el campo de la Tierra mide unos 25 μT. ¿Cuántos teslas son?'],
      datos: [D.uT],
      solucion: [{ texto: 'Un millón de microteslas hacen un tesla: se divide entre un millón.', ecuacion: [BB, ' = ', frac('25', '1 000 000'), ' T = ', pB('0,000025 T')] }],
      respuesta: [BB, ' = ', pB('0,000025 T'), ', o 2,5 × 10⁻⁵ T'],
      fuente: 'NOAA NCEI, preguntas frecuentes de geomagnetismo: el campo va de unos 25 μT a unos 65 μT según el lugar.' },
    { nivel: 2, titulo: 'Cuántas veces más intenso',
      enunciado: ['Un imán de neodimio da unos 0,5 T pegado a su cara; uno de refrigeradora, unos 5 mT. ¿Cuántas veces más intenso es el campo del primero?'],
      datos: [D.mT],
      solucion: [
        { texto: 'Primero, los dos en la misma unidad: 5 mT son 0,005 T.' },
        { texto: 'Después se divide uno entre otro:', ecuacion: [frac('0,5', '0,005'), ' = ', neg('100')] },
      ],
      respuesta: [neg('100 veces')] },
    { nivel: 2, titulo: 'Campos en ángulo recto',
      enunciado: ['En un punto, el campo de un imán mide 3 mT hacia el norte y el de otro imán mide 4 mT hacia el este. ¿Cuánto mide el campo total?'],
      datos: [D.suma, D.recto],
      solucion: [
        { texto: 'No van en la misma recta: no se suman ni se restan sus tamaños. Forman un ángulo recto.' },
        { texto: 'El total es la diagonal:', ecuacion: [sub(BB, 'total'), ' = ', { raiz: ['3² + 4²'] }, ' = ', { raiz: ['25'] }, ' = ', pB('5 mT')] },
      ],
      respuesta: [sub(BB, 'total'), ' = ', pB('5 mT')] },
    { nivel: 2, titulo: 'Entre dos polos norte',
      figura: FIG({ vista: V1, imanes: [{ x: -6.5, y: 0, largo: 6, alto: 1.6, norte: 'der' }, { x: 6.5, y: 0, largo: 6, alto: 1.6, norte: 'izq' }],
        puntos: [{ x: 0, y: 0, r: 4, hueco: true }], textos: [{ x: 0, y: -1.3, t: 'P', peso: 700 }], alt: 'Dos imanes de barra iguales, en fila, con sus polos norte enfrentados y un punto P justo en el medio.' }),
      enunciado: ['Dos imanes iguales están en fila, con sus polos norte enfrentados. El punto P queda justo en el medio. ¿Cuánto mide allí el campo total de los dos imanes?'],
      datos: [D.suma, D.sale],
      solucion: [
        { texto: 'En P, el campo de cada imán se aleja de su polo norte: uno apunta a la derecha y el otro, a la izquierda.' },
        { texto: 'Los imanes son iguales y P está a la misma distancia de los dos: los campos miden lo mismo y se restan.' },
      ],
      respuesta: [sub(BB, 'total'), ' = ', pB('0'), ': en P no hay campo de los imanes'] },
    { nivel: 2, titulo: 'Un imán en tres pedazos',
      enunciado: ['Un imán de barra se parte en tres pedazos. ¿Cuántos polos hay en total, entre los tres?'],
      datos: ['Al partir un imán, cada pedazo queda con sus dos polos'],
      solucion: [
        { texto: 'Cada pedazo es un imán completo: tiene un polo norte y un polo sur.' },
        { texto: 'Son tres pedazos con dos polos cada uno:', ecuacion: ['3 · 2 = ', neg('6 polos')] },
      ],
      respuesta: [neg('6 polos'), ': tres norte y tres sur'] },
    { nivel: 2, titulo: 'El campo que falta',
      enunciado: ['En un punto actúan dos imanes. El campo total mide 2 mT hacia el este, y el del primer imán, 5 mT hacia el este. ¿Cuánto mide el campo del segundo y hacia dónde apunta?'],
      datos: [D.suma, D.colineal],
      solucion: [
        { texto: 'El total es menor que el del primer imán: el segundo campo va al lado contrario, al oeste, y resta.' },
        { texto: 'Lo que resta es la diferencia:', ecuacion: [sub(BB, '2'), ' = 5 − 2 = ', pB('3 mT')] },
      ],
      respuesta: [sub(BB, '2'), ' = ', pB('3 mT'), ', hacia el oeste'] },
    { nivel: 3, titulo: 'La brújula gira 37°',
      enunciado: ['En un lugar, el campo de la Tierra es horizontal y mide 24 μT hacia el norte. Al acercar un imán, cuyo campo allí apunta al este, la brújula gira 37° hacia el este. ¿Cuánto mide el campo del imán?'],
      alternativas: ['32 μT', '30 μT', '18 μT', '24 μT', '14,4 μT'],
      datos: [D.aguja, D.tan37, D.tri37],
      solucion: [
        { texto: 'La aguja sigue al campo total, que es la diagonal de un rectángulo: 24 μT al norte y el campo del imán al este.' },
        { texto: 'El lado opuesto al ángulo, entre el lado vecino, es la tangente:', ecuacion: [sub(BB, 'imán'), ' = 24 · tan 37° = 24 · ', frac('3', '4'), ' = ', pB('18 μT')] },
        { texto: '32 μT usa la tangente de 53°; 30 μT es el campo total; 24 μT haría girar 45°; 14,4 μT usa el seno.' },
      ],
      respuesta: [neg('C'), ', ', pB('18 μT')] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre imanes',
      enunciado: ['I. Al partir un imán se consigue un polo norte suelto. II. Por fuera del imán, las líneas de campo van del polo norte al polo sur. III. Dos líneas de campo se cruzan donde el campo es más intenso. ¿Cuáles son verdaderas?'],
      alternativas: ['Solo II', 'I y II', 'Solo III', 'II y III', 'Las tres'],
      datos: [D.sale, 'En cada punto, el campo tiene una sola dirección'],
      solucion: [
        { texto: 'I es falsa: cada pedazo queda con dos polos. II es verdadera. III es falsa: en un cruce, el campo tendría dos direcciones a la vez.' },
        { texto: '«I y II» y «Las tres» aceptan el polo suelto; «Solo III» y «II y III» aceptan que las líneas se crucen.' },
      ],
      respuesta: [neg('A'), ', solo II'] },
    { nivel: 3, titulo: 'Qué hay junto al norte geográfico',
      enunciado: ['La punta marcada de una brújula es su polo norte, y en casi toda la Tierra apunta hacia el norte geográfico. Si la Tierra se piensa como un gran imán, ¿qué tiene cerca de su norte geográfico?'],
      alternativas: ['Un polo norte magnético', 'Ningún polo: solo su eje de giro', 'Una gran carga eléctrica negativa', 'Los dos polos magnéticos, juntos', 'Un polo sur magnético'],
      datos: ['Dos polos iguales se rechazan; dos distintos se atraen'],
      solucion: [
        { texto: 'El polo norte de la aguja es atraído hacia allá, y a un polo norte lo atrae un polo sur.' },
        { texto: 'Un polo norte magnético la rechazaría; el eje de giro no atrae imanes; una carga eléctrica no orienta una brújula quieta; los dos polos nunca están juntos.' },
      ],
      respuesta: [neg('E'), ', un polo sur magnético'] },
    { nivel: 3, titulo: 'Tres campos en un punto',
      enunciado: ['En un punto actúan tres imanes. Sus campos miden 5 mT hacia el este, 2 mT hacia el oeste y 4 mT hacia el norte. ¿Cuánto mide el campo total?'],
      alternativas: ['11 mT', '5 mT', '7 mT', '3 mT', '1 mT'],
      datos: [D.suma, D.colineal, D.recto],
      solucion: [
        { texto: 'Primero, los que van en la misma recta: 5 − 2 = 3 mT hacia el este. Queda un ángulo recto con los 4 mT al norte.', ecuacion: [sub(BB, 'total'), ' = ', { raiz: ['3² + 4²'] }, ' = ', pB('5 mT')] },
        { texto: '11 mT suma los tres tamaños; 7 mT suma 3 y 4 sin la raíz; 3 mT olvida el del norte; 1 mT resta todo: 5 − 2 − 4, sin signo.' },
      ],
      respuesta: [neg('B'), ', ', pB('5 mT')] },
    { nivel: 3, titulo: 'La brújula gira 53°',
      enunciado: ['El campo de la Tierra mide 30 μT hacia el norte. Un imán agrega un campo hacia el este y la brújula gira 53° desde el norte. ¿Cuánto mide el campo total en la brújula?'],
      alternativas: ['40 μT', '70 μT', '24 μT', '50 μT', '18 μT'],
      datos: [D.aguja, D.tri37, D.tan37],
      solucion: [
        { texto: 'El campo total es la diagonal; los 30 μT de la Tierra son el lado vecino al ángulo de 53°.', ecuacion: [sub(BB, 'total'), ' = ', frac('30', 'cos 53°'), ' = ', frac('30', '0,6'), ' = ', pB('50 μT')] },
        { texto: '40 μT es el campo del imán; 70 μT suma 30 y 40; 24 μT multiplica 30 por el seno; 18 μT multiplica 30 por el coseno.' },
      ],
      respuesta: [neg('D'), ', ', pB('50 μT')] },
  ];

  // Así se resuelve y Ahora tú: dos campos en la misma recta; dos campos en ángulo recto; cuánto gira la brújula entre el
  // campo de la Tierra y el de un imán. Listas distintas para «Así se resuelve» (resuelto) y «Ahora tú».
  const TRIOS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [1.5, 2, 2.5], [9, 12, 15], [8, 15, 17], [0.6, 0.8, 1], [1.2, 1.6, 2]];
  function casoIman(tipo, r, resuelto) {
    const mt = v => `${f(v, 2)} mT`;
    if (tipo === 0) return elegir(() => {
      const b1 = r.de(resuelto ? [4.5, 7] : [3, 5, 6, 8, 9]), b2 = r.de(resuelto ? [2, 3] : [1.5, 2, 2.5, 4]), mismo = r() < 0.5;
      if (b2 >= b1) return null;
      const bien = mismo ? b1 + b2 : b1 - b2, err = [mismo ? b1 - b2 : b1 + b2, Math.hypot(b1, b2), b1];
      return lejos(bien, mt, ...err) && { tipo, b1, b2, mismo, bien, err, hip: Math.hypot(b1, b2) };
    });
    if (tipo === 1) return elegir(() => {
      const t = r.de(resuelto ? TRIOS.slice(0, 2) : TRIOS.slice(2)), gira = r() < 0.5, b1 = gira ? t[1] : t[0], b2 = gira ? t[0] : t[1];
      const bien = t[2], err = [b1 + b2, Math.abs(b1 - b2), Math.max(b1, b2)];
      return lejos(bien, mt, ...err) && { tipo, b1, b2, bien, err };
    });
    return elegir(() => {
      // tan θ = B del imán / B de la Tierra, con los ángulos de 37° y 53° (3-4-5).
      const k = r.de(resuelto ? [8, 10] : [6, 7, 9, 12]), g37 = r() < 0.5, bt = (g37 ? 4 : 3) * k, bi = (g37 ? 3 : 4) * k;
      const bien = g37 ? 37 : 53, err = [g37 ? 53 : 37, 45, 90];
      return { tipo, bt, bi, bien, err, total: 5 * k };
    });
  }

  const imanBrujula = {
    id: 'iman-brujula',
    titulo: 'El imán y su campo',
    pregunta: '¿Qué le dice una brújula a quien la acerca a un imán?',
    temas: ['Imanes y experimento de Oersted'],
    pieza: 'fis-iman',
    aprendizaje: 'Un imán tiene dos polos que no se separan; a su alrededor hay un campo que la brújula señala, y dos campos se suman como vectores.',
    actividad: 'Mover una brújula alrededor de un imán de barra y mirar hacia dónde apunta.',
    lee: {
      tarjetas: [
        { titulo: 'El imán de barra', texto: ['Un imán atrae el hierro sin tocarlo. Sus dos extremos se llaman polos: uno es el polo norte y el otro, el polo sur. Dos polos iguales se rechazan y dos polos distintos se atraen.'],
          dibujo: imanFig({ alt: 'Un imán de barra: su mitad derecha dice norte y su mitad izquierda dice sur.' }) },
        { titulo: 'La brújula', texto: ['La aguja de una brújula es un imán pequeño que gira libre. Su punta marcada, aquí de color turquesa, es su polo norte. Cerca de un imán, la aguja se acomoda sola: algo la orienta en cada lugar.'],
          dibujo: imanFig({ brujulas: [{ x: 6, y: 4, ang: angIman(6, 4) }], alt: 'El imán de barra y una brújula arriba a la derecha, con su punta marcada inclinada.' }) },
        { titulo: 'El campo magnético', texto: ['Ese algo se llama campo magnético y se escribe ', BV, '. Su tamaño, ', BB, ', se mide en teslas (T). Un imán de mesa da milésimas de tesla: militeslas (mT). Al jugar, mira hacia dónde apunta la punta marcada en cada lugar.'] },
      ],
    },
    ejemplos: EJEMPLOS_IMAN,
    juega: {
      pieza: 'fis-iman',
      consigna: 'Un imán de barra sobre la mesa, con su polo norte a la derecha. Tú mueves la brújula.',
      mision: {
        texto: 'Pon la brújula donde su punta marcada apunte justo hacia la izquierda.',
        logrado: val => val.x === 0,
        bien: 'Listo: encima del centro, la aguja queda paralela al imán. ¿Y junto a cada extremo?',
        pista: 'Prueba encima del centro del imán.',
      },
      voz: '¿La punta marcada mira hacia el imán, o hace otra cosa?',
      leyenda: [
        { s: BB, t: 'campo magnético donde está la brújula' },
        { s: 'mT', t: 'militesla: la milésima parte de un tesla' },
      ],
      controles: [
        { id: 'x', etiqueta: 'Brújula: a la izquierda o a la derecha', min: -8, max: 8, paso: 2, inicio: 6, unidad: 'cm', decimales: 0 },
        { id: 'y', etiqueta: 'Brújula: altura sobre el imán', min: 2, max: 6, paso: 2, inicio: 2, unidad: 'cm', decimales: 0 },
      ],
      dibujo: val => juegoIman(val),
      lectura: val => [BB, ` = ${f(campoIman1(val.x, val.y).modulo * 1000, 2)} mT, a ${f(aPolo(val.x, val.y), 1)} cm del polo más cercano`],
      minimo: 4,
    },
    predice: {
      pregunta: 'El imán de barra se parte justo por la mitad, entre su parte norte y su parte sur. ¿Qué polos tiene cada pedazo?',
      datos: ['El imán mide 6 cm; cada pedazo queda de 3 cm'],
      opciones: [
        { id: 'c', texto: 'Cada pedazo tiene un polo norte y un polo sur', correcta: true },
        { id: 'solo', texto: 'Un pedazo queda solo con polo norte y el otro, solo con polo sur', error: 'EL9',
          siFuera: 'Es cierto que en el imán entero cada mitad mostraba un solo polo. Pero los polos no son cargas que se puedan apartar: en cada cara del corte aparece un polo nuevo.' },
        { id: 'roto', texto: 'Ninguno: al partirse dejan de ser imanes', error: 'MG-ROTO',
          siFuera: 'Es cierto que un golpe fuerte puede debilitar un imán. Pero partirlo no le quita el magnetismo: cada pedazo sigue atrayendo el hierro y moviendo la brújula.' },
        { id: 'dueno', texto: 'Un pedazo queda con los dos polos y el otro, sin ninguno', error: 'MG-DUENO',
          siFuera: 'Es cierto que los polos van siempre de a dos. Pero el magnetismo está repartido por todo el imán, no guardado en una mitad: los dos pedazos quedan imanes.' },
      ],
      dibujo: partidoFig(false),
      revelar: partidoFig(true),
      coincide: 'Coincide: cada pedazo es un imán completo, con su polo norte y su polo sur.',
    },
    mira: {
      pieza: 'fis-iman',
      datos: { pasos: [
        { vista: V1, imanes: [PEDAZO(-3), PEDAZO(3)], brujulas: [{ x: 0, y: -1.5, ang: entrePedazos }], alt: 'Los dos pedazos del imán y una brújula entre ellos: su punta marcada apunta del pedazo izquierdo al derecho.' },
        { vista: V1, imanes: [PEDAZO(-3), { x: 1.6, y: -1.5, largo: 1.5, alto: 1.6, norte: 'der' }, { x: 4.6, y: -1.5, largo: 1.5, alto: 1.6, norte: 'der' }], alt: 'Un pedazo partido otra vez: ahora son tres pedazos, cada uno con su mitad norte y su mitad sur.' },
        { vista: V1, imanes: [BARRA], lineas: LINEAS1, brujulas: [{ x: 6, y: 4, ang: angIman(6, 4) }], alt: 'El imán entero con sus líneas de campo, que salen del polo norte y entran al polo sur, y una brújula sobre una de ellas.' },
        { vista: V1, imanes: [BARRA], lineas: LINEAS1, puntos: [{ x: 4, y: 2, r: 3.5, color: 'i' }, { x: 0, y: 6, r: 3.5, color: 'i' }],
          textos: [{ x: 6.2, y: 2.9, t: `B ≈ ${f(B_CERCA, 1)} mT`, color: 'i', peso: 600 }, { x: 0, y: 7.2, t: `B ≈ ${f(B_LEJOS, 1)} mT`, color: 'i', peso: 600 }], alt: 'Las líneas de campo del imán con dos puntos: uno cerca del polo norte, donde las líneas están juntas, y otro lejos, donde están separadas.' },
        Object.assign({}, dosImanesP().datos, { flechas: [{ de: [-1.5, 2.6], ang: 0, largo: 3, color: 'i', texto: 'B_{1} = 3 mT' }, { de: [-1.5, 4.2], ang: 0, largo: 2, color: 'i', texto: 'B_{2} = 2 mT' }, { de: [-2.5, 6.2], ang: 0, largo: 5, color: 'i', texto: 'B_{total} = 5 mT' }] }),
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Una brújula entre los dos pedazos apunta de un corte hacia el otro. En un corte nació un polo norte y en el otro, un polo sur: cada pedazo es un imán completo.' },
        { estado: { paso: 1 }, texto: 'Si un pedazo se parte otra vez, pasa lo mismo. Nunca se consigue un polo suelto: los polos van siempre de a dos.' },
        { estado: { paso: 2 }, texto: 'El campo se dibuja con líneas. Por fuera del imán salen del polo norte y entran al polo sur, y en cada punto la brújula queda a lo largo de la línea que pasa por ahí.' },
        { estado: { paso: 3 }, texto: 'Donde las líneas están más juntas, el campo es más intenso: cerca de los polos.', ecuacion: [BB, ` ≈ ${f(B_CERCA, 1)} mT cerca del polo`, SEP, BB, ` ≈ ${f(B_LEJOS, 1)} mT lejos`] },
        { estado: { paso: 4 }, texto: 'Si dos imanes actúan en un mismo punto, sus campos se suman como flechas. Aquí los dos apuntan a la derecha: se suman sus tamaños.', ecuacion: [sub(BB, 'total'), ' = 3 + 2 = 5 mT'] },
      ],
    },
    regla: {
      texto: 'Todo imán tiene un polo norte y un polo sur; si se parte, cada pedazo queda con los dos. A su alrededor hay un campo magnético: en cada punto apunta hacia donde mira el polo norte de una brújula. Por fuera del imán, sus líneas salen del polo norte y entran al sur. Los campos de dos imanes se suman como vectores.',
      ecuacion: [sub(BV, 'total'), ' = ', sub(BV, '1'), ' + ', sub(BV, '2')],
      condicion: 'la brújula es pequeña y está quieta, y los dos campos se miden en el mismo punto.',
      voz: 'Dos polos, siempre. Y la brújula dice hacia dónde va el campo.',
      dibujo: FIG({ vista: V1, imanes: [BARRA], lineas: LINEAS1, brujulas: [{ x: 6, y: 4, ang: angIman(6, 4) }], alt: 'El imán de barra con sus líneas de campo, del polo norte al polo sur, y una brújula que apunta a lo largo de una línea.' }),
    },
    mundo: {
      hecho: 'En Huancayo se mide el campo de la Tierra',
      parrafos: [
        'La Tierra entera se comporta como un imán enorme: por eso las brújulas se orientan en cualquier lugar. Cerca de Huancayo funciona, desde 1922, un observatorio que registra ese campo día y noche. Se eligió ese sitio porque queda casi sobre el ecuador magnético de la Tierra.',
        'En el ecuador magnético, las líneas del campo pasan paralelas al suelo, como encima del centro de un imán de barra. Cerca de los polos magnéticos, en cambio, las líneas entran o salen casi en vertical, igual que junto a los extremos del imán.',
      ],
      figura: FIG({ vista: V1, imanes: [BARRA], lineas: LINEAS1, textos: [{ x: 0, y: 7.6, t: 'aquí pasan paralelas al imán' }, { x: -7, y: -3.2, t: 'aquí entran' }, { x: 7, y: -3.2, t: 'aquí salen' }],
        alt: 'Las líneas de campo de un imán de barra: paralelas al imán encima de su centro, y de frente junto a sus extremos.' }),
      pregunta: {
        texto: 'Una aguja imantada que puede inclinarse libremente se lleva cerca de un polo magnético de la Tierra. ¿Cómo queda?',
        opciones: [
          { id: 'c', texto: 'Casi vertical: apunta al suelo o al cielo', correcta: true },
          { id: 'plano', texto: 'Horizontal, igual que en Huancayo', error: 'MG-PLANO',
            siFuera: 'Es cierto que en Huancayo queda horizontal, porque allí las líneas pasan paralelas al suelo. Pero junto a un polo las líneas entran o salen casi en vertical, y la aguja las sigue.' },
          { id: 'gira', texto: 'Gira sin detenerse', error: 'MG-GIRA',
            siFuera: 'Es cierto que cerca del polo una brújula común, que solo gira en horizontal, no sabe a dónde apuntar. Pero esta aguja puede inclinarse: se acomoda a lo largo de las líneas.' },
        ],
        porque: 'La aguja se acomoda a lo largo de la línea de campo que pasa por ella. Junto a los extremos de un imán, las líneas entran o salen de frente: cerca de un polo de la Tierra, eso es casi vertical.',
      },
      fuente: 'Rosales y otros, «93 years of geomagnetic data acquisition at the Huancayo Observatory», repositorio del IGP.',
    },
    resuelve: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm + 900), q = casoIman(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`En un punto, el campo de un imán mide ${f(q.b1)} mT hacia el este. El de otro imán mide ${f(q.b2)} mT hacia el ${q.mismo ? 'este' : 'oeste'}. ¿Cuánto mide el campo total?`],
            datos: [D.suma, D.colineal],
            pasos: [
              { tipo: 'pide', texto: ['Piden el tamaño del campo total en el punto, ', sub(BB, 'total'), '.'] },
              { tipo: 'datos', texto: `${f(q.b1)} mT hacia el este y ${f(q.b2)} mT hacia el ${q.mismo ? 'este: van al mismo lado' : 'oeste: van a lados contrarios'}.` },
              { tipo: 'regla', texto: 'Los campos se suman como vectores. En la misma recta, eso es sumar sus tamaños si van al mismo lado y restarlos si van a lados contrarios.', ecuacion: [sub(BV, 'total'), ' = ', sub(BV, '1'), ' + ', sub(BV, '2')] },
              { tipo: 'cuentas', texto: q.mismo ? 'Van al mismo lado: se suman.' : 'Van a lados contrarios: se restan.', ecuacion: [sub(BB, 'total'), ` = ${f(q.b1)} ${q.mismo ? '+' : '−'} ${f(q.b2)} = `, pB(`${f(q.bien)} mT`)] },
              { tipo: 'sentido', texto: q.mismo ? 'Mayor que cada campo por separado: los dos empujan la aguja hacia el este.' : `Menor que el campo más grande: el otro lo debilita. Gana el de ${f(q.b1)} mT, y el total apunta al este.` },
            ],
            respuesta: [sub(BB, 'total'), ' = ', pB(`${f(q.bien)} mT`), ', hacia el este'],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`En un punto, el campo de un imán mide ${f(q.b1)} mT hacia el norte y el de otro imán mide ${f(q.b2)} mT hacia el este. ¿Cuánto mide el campo total?`],
            datos: [D.suma, D.recto],
            pasos: [
              { tipo: 'pide', texto: ['Piden el tamaño del campo total, ', sub(BB, 'total'), '.'] },
              { tipo: 'datos', texto: `${f(q.b1)} mT hacia el norte y ${f(q.b2)} mT hacia el este: forman un ángulo recto.` },
              { tipo: 'regla', texto: 'Dos campos en ángulo recto son los lados de un rectángulo, y el total es su diagonal.', ecuacion: [sub(BB, 'total'), '² = ', sub(BB, '1'), '² + ', sub(BB, '2'), '²'] },
              { tipo: 'cuentas', texto: 'Se elevan al cuadrado, se suman y se saca la raíz:', ecuacion: [sub(BB, 'total'), ' = ', { raiz: [`${f(q.b1)}² + ${f(q.b2)}²`] }, ' = ', pB(`${f(q.bien)} mT`)] },
              { tipo: 'sentido', texto: `Más que el mayor de los dos y menos que su suma, ${f(q.b1 + q.b2)} mT: así es siempre una diagonal.` },
            ],
            respuesta: [sub(BB, 'total'), ' = ', pB(`${f(q.bien)} mT`)],
          };
        }
        return {
          enunciado: [`El campo de la Tierra es horizontal y mide ${f(q.bt)} μT hacia el norte. Un imán agrega, en la brújula, un campo de ${f(q.bi)} μT hacia el este. ¿Cuántos grados gira la aguja desde el norte?`],
          datos: [D.aguja, D.tan37],
          pasos: [
            { tipo: 'pide', texto: 'Piden el ángulo entre la aguja y el norte.' },
            { tipo: 'datos', texto: `${f(q.bt)} μT hacia el norte, de la Tierra, y ${f(q.bi)} μT hacia el este, del imán: en ángulo recto.` },
            { tipo: 'regla', texto: 'La aguja apunta como el campo total, la diagonal del rectángulo. Su ángulo con el norte tiene por tangente el campo del imán entre el de la Tierra.', ecuacion: ['tan θ = ', frac(sub(BB, 'imán'), sub(BB, 'Tierra'))] },
            { tipo: 'cuentas', texto: 'Se divide y se busca el ángulo en los datos:', ecuacion: ['tan θ = ', frac(f(q.bi), f(q.bt)), ' = ', frac(q.bien === 37 ? '3' : '4', q.bien === 37 ? '4' : '3'), '  →  θ = ', neg(`${q.bien}°`)] },
            { tipo: 'sentido', texto: q.bien === 37 ? 'Menos de 45°: el campo de la Tierra es mayor que el del imán y la aguja queda más cerca del norte.' : 'Más de 45°: el campo del imán es mayor que el de la Tierra y la aguja queda más cerca del este.' },
          ],
          respuesta: ['θ = ', neg(`${q.bien}°`), ' hacia el este'],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm), q = casoIman((sm + 1) % 3, r, false), mt = v => `${f(v, 2)} mT`;
        if (q.tipo === 0) {
          return {
            pregunta: [`En un punto, el campo de un imán mide ${f(q.b1)} mT hacia el este. El de otro imán mide ${f(q.b2)} mT hacia el ${q.mismo ? 'este' : 'oeste'}. ¿Cuánto mide el campo total?`],
            datos: [D.suma, D.colineal],
            opciones: opciones(q.bien, [
              { id: 'alreves', valor: q.err[0], error: 'MG5', siFuera: t => (q.mismo
                ? `Mirar los dos campos está bien, pero los dos van al este: se suman. Restados sale ${t}.`
                : `Mirar los dos campos está bien, pero van a lados contrarios: se restan. Sumados sale ${t}.`) },
              { id: 'diagonal', valor: q.err[1], visto: q.err[1], error: 'MG-DIAGONAL', siFuera: t => `Sumar como vectores está bien, pero la diagonal es para campos en ángulo recto, y estos van en la misma recta. Con la raíz sale ${t}.` },
              { id: 'mayor', valor: q.err[2], error: 'MG-MAYOR', siFuera: t => `Es cierto que el campo mayor manda en el sentido. Pero el otro también cuenta: ${t} es solo el primero.` },
            ], mt),
            solucion: { texto: q.mismo ? 'Van al mismo lado: se suman.' : 'Van a lados contrarios: se restan.', ecuacion: [sub(BB, 'total'), ` = ${f(q.b1)} ${q.mismo ? '+' : '−'} ${f(q.b2)} = `, pB(mt(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`En un punto, el campo de un imán mide ${f(q.b1)} mT hacia el norte y el de otro imán mide ${f(q.b2)} mT hacia el este. ¿Cuánto mide el campo total?`],
            datos: [D.suma, D.recto],
            opciones: opciones(q.bien, [
              { id: 'suma', valor: q.err[0], error: 'MG-SUMA', siFuera: t => `Juntar los dos campos está bien, pero no van al mismo lado: forman un ángulo recto y el total es la diagonal. Sumados sale ${t}.` },
              { id: 'resta', valor: q.err[1], error: 'MG5', siFuera: t => `Juntar los dos campos está bien, pero no van a lados contrarios: uno va al norte y otro al este. Restados sale ${t}.` },
              { id: 'mayor', valor: q.err[2], error: 'MG-MAYOR', siFuera: t => `Es cierto que el campo mayor pesa más. Pero el otro también cuenta: ${t} es solo el mayor.` },
            ], mt),
            solucion: { texto: 'En ángulo recto, el total es la diagonal:', ecuacion: [sub(BB, 'total'), ' = ', { raiz: [`${f(q.b1)}² + ${f(q.b2)}²`] }, ' = ', pB(mt(q.bien))] },
          };
        }
        return {
          pregunta: [`El campo de la Tierra es horizontal y mide ${f(q.bt)} μT hacia el norte. Un imán agrega, en la brújula, un campo de ${f(q.bi)} μT hacia el este. ¿Cuántos grados gira la aguja desde el norte?`],
          datos: [D.aguja, D.tan37],
          opciones: opciones(`${q.bien}°`, [
            { id: 'invertida', texto: `${q.err[0]}°`, error: 'MG-TAN', siFuera: t => `Usar la tangente está bien, pero arriba va el campo del imán, ${f(q.bi)} μT, y abajo el de la Tierra. Invertida sale ${t}.` },
            { id: 'mitad', texto: '45°', error: 'MG-MITAD', siFuera: 'Es cierto que la aguja queda entre el norte y el este. Pero solo queda justo al medio, a 45°, si los dos campos miden lo mismo.' },
            { id: 'iman', texto: '90°', error: 'MG-MANDA', siFuera: 'Es cierto que el imán tira de la aguja hacia el este. Pero el campo de la Tierra sigue ahí: la aguja apunta como el total, no como el imán solo.' },
          ]),
          solucion: { texto: 'La tangente del ángulo es el campo del imán entre el de la Tierra:', ecuacion: ['tan θ = ', frac(f(q.bi), f(q.bt)), '  →  θ = ', neg(`${q.bien}°`)] },
        };
      },
    },
  };
