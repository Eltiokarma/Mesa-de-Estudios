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
  // nucleo/fisica3d.js arma la mesa 3D «La mano derecha en 3D» con el mismo motor (regla 1), y nucleo/campo3d.js la mesa
  // «Imanes, cables y cargas» (Mesa 3.0).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/magnetismo/motor.js'), require('../../../nucleo/fisica3d.js'), require('../../../nucleo/campo3d.js'))
    : fabrica(root.Kit, root.MotorMagnetismo, root.Fisica3D, root.Campo3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, M, F3, C3) {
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
  const piSci = x => { const p = partesSci(x, 3); return `${p.m === 1 ? '' : f(p.m, 3)}π × 10${alta(p.e)}`; };
  const conPi = (k, un) => `${Math.abs(k - 1) < 1e-12 ? '' : f(k, 4)}π ${un}`;
  // Un valor escrito a mano en una opción: con «unos» si no sale exacto con esos decimales (lecciones, 15).
  const talCual = (x, d) => `${exacto(x, d) ? '' : 'unos '}${f(x, d)}`;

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
    cable: [BB, ' = ', frac('μ₀ · I', '2π · d'), ' para un cable recto y largo, con d en metros'],
    mu: ['μ₀ ≈ ', ...MU, ' T·m/A'],
    rodear: 'Mano derecha: pulgar con la corriente; los dedos, al cerrarse, giran como el campo',
    espira: [BB, ' = ', frac('μ₀ · I', '2R'), ' en el centro de una espira de radio R'],
    bobina: [BB, ' = ', frac('μ₀ · N · I', '2R'), ' en el centro de N vueltas juntas de radio R'],
    solenoide: [BB, ' = μ₀ · n · I, dentro de un solenoide largo'],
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
  const V_LEE = { x0: -8, x1: 8, y0: -3.5, y1: 6.5 };
  const V_PED = { x0: -6, x1: 6, y0: -4.5, y1: 3.5 };                              // «Mira»: los pedazos de cerca, con «norte» y «sur» dentro de cada mitad
  const IMAN = { x: 0, y: 0, largo: 0.06, ang: 0, B0: 5e-3, a: 0.02 };
  const campoIman1 = (x, y, im = IMAN) => M.campoIman(im, { x: x / 100, y: y / 100 });
  const angIman = (x, y) => { const b = campoIman1(x, y); return Math.atan2(b.y, b.x) * GR; };
  const aPolo = (x, y) => Math.min(Math.hypot(x - 3, y), Math.hypot(x + 3, y));
  const BARRA = { x: 0, y: 0, largo: 6, alto: 1.6, norte: 'der' };
  const LINEAS1 = M.lineasIman(IMAN, 12, { x0: -0.097, x1: 0.097, y0: -0.052, y1: 0.082 }, { desdeS: true })
    .map(l => ({ puntos: l.filter((_, k) => k % 8 === 0 || k === l.length - 1).map(p => [p.x * 100, p.y * 100]), color: 'i', grosor: 1.1, op: 0.75, puntas: [0.55] }));
  const imanFig = (o = {}) => FIG(Object.assign({ vista: V1, imanes: [BARRA] }, o));
  const juegoIman = val => imanFig({ brujulas: [{ x: val.x, y: val.y, ang: angIman(val.x, val.y), r: 17 }],
    textos: [{ x: val.x, y: val.y + 1.85, t: `B = ${f(campoIman1(val.x, val.y).modulo * 1000, 2)} mT`, color: 'i', peso: 600 }],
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
    { nivel: 1, titulo: 'La Tierra, en teslas',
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
        { texto: 'El lado opuesto al ángulo, entre el lado vecino, es la tangente:', ecuacion: [sub(BB, 'imán'), ' = 24 · tan 37° = ', pB('18 μT')] },
        { texto: '32 μT usa la tangente de 53°; 30 μT es el campo total; 24 μT haría girar 45°; 14,4 μT usa el seno.' },
      ],
      respuesta: [neg('C'), ', ', pB('18 μT')] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre imanes',
      enunciado: ['I. Al partir un imán se consigue un polo norte suelto. II. Por fuera, las líneas de campo van del polo norte al sur. III. Dos líneas de campo se cruzan donde el campo es intenso. ¿Cuáles son verdaderas?'],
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
        { texto: [neg('A'), ' la rechazaría: sería otro polo norte. ', neg('B'), ': un eje de giro no atrae imanes.'] },
        { texto: [neg('C'), ': una carga eléctrica no orienta una brújula quieta. ', neg('D'), ': los dos polos de un imán nunca están en el mismo sitio.'] },
      ],
      respuesta: [neg('E'), ', un polo sur magnético'] },
    { nivel: 3, titulo: 'Tres campos en un punto',
      enunciado: ['En un punto actúan tres imanes. Sus campos miden 5 mT hacia el este, 2 mT hacia el oeste y 4 mT hacia el norte. ¿Cuánto mide el campo total?'],
      alternativas: ['11 mT', '5 mT', '7 mT', '3 mT', '1 mT'],
      datos: [D.suma, D.colineal, D.recto],
      solucion: [
        { texto: 'Primero, los que van en la misma recta: los 5 mT al este y los 2 mT al oeste se restan, y queda el este.', ecuacion: ['5 − 2 = 3 mT'] },
        { texto: 'Queda un ángulo recto con los 4 mT al norte.', ecuacion: [sub(BB, 'total'), ' = ', { raiz: ['3² + 4²'] }, ' = ', pB('5 mT')] },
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
    aprendizaje: 'Un imán tiene dos polos que no se separan; la brújula señala su campo, y dos campos se suman como vectores.',
    actividad: 'Mover una brújula alrededor de un imán de barra y mirar hacia dónde apunta.',
    lee: {
      tarjetas: [
        { titulo: 'El imán de barra', texto: ['Un imán atrae el hierro sin tocarlo. Sus dos extremos se llaman polos: uno es el polo norte y el otro, el polo sur. Dos polos iguales se rechazan y dos polos distintos se atraen.'],
          dibujo: imanFig({ vista: V_LEE, alt: 'Un imán de barra: su mitad derecha dice norte y su mitad izquierda dice sur.' }) },
        { titulo: 'La brújula', texto: ['La aguja de una brújula es un imán pequeño que gira libre. Su punta marcada, aquí de color turquesa, es su polo norte. Cerca de un imán, la aguja se acomoda sola: algo la orienta en cada lugar.'],
          dibujo: imanFig({ vista: V_LEE, brujulas: [{ x: 6, y: 4, ang: angIman(6, 4), r: 17 }], alt: 'El imán de barra y una brújula arriba a la derecha, con su punta marcada inclinada.' }) },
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
      haz: ['Parte otra vez un pedazo', 'Dibuja las líneas del campo', 'Mide cerca y lejos', 'Pon dos imanes'],
      pieza: 'fis-iman',
      datos: { pasos: [
        { vista: V_PED, imanes: [PEDAZO(-3), PEDAZO(3)], brujulas: [{ x: 0, y: -1.5, ang: entrePedazos }], alt: 'Los dos pedazos del imán y una brújula entre ellos: su punta marcada apunta del pedazo izquierdo al derecho.' },
        { vista: V_PED, imanes: [PEDAZO(-3), { x: 1.6, y: -1.5, largo: 1.5, alto: 1.6, norte: 'der' }, { x: 4.6, y: -1.5, largo: 1.5, alto: 1.6, norte: 'der' }], alt: 'Un pedazo partido otra vez: ahora son tres pedazos, cada uno con su mitad norte y su mitad sur.' },
        { vista: V1, imanes: [BARRA], lineas: LINEAS1, brujulas: [{ x: 6, y: 4, ang: angIman(6, 4) }], alt: 'El imán entero con sus líneas de campo, que salen del polo norte y entran al polo sur, y una brújula sobre una de ellas.' },
        { vista: V1, imanes: [BARRA], lineas: LINEAS1, puntos: [{ x: 4, y: 2, r: 3.5, color: 'i' }, { x: 0, y: 6, r: 3.5, color: 'i' }],
          textos: [{ x: 6.2, y: 2.9, t: `B ≈ ${f(B_CERCA, 1)} mT`, color: 'i', peso: 600 }, { x: 0, y: 7.2, t: `B ≈ ${f(B_LEJOS, 1)} mT`, color: 'i', peso: 600 }], alt: 'Las líneas de campo del imán con dos puntos: uno cerca del polo norte, donde las líneas están juntas, y otro lejos, donde están separadas.' },
        Object.assign({}, dosImanesP().datos, { flechas: [{ de: [-1.5, 2.6], ang: 0, largo: 3, color: 'i', texto: 'B_{1} = 3 mT' }, { de: [-1.5, 4.2], ang: 0, largo: 2, color: 'i', texto: 'B_{2} = 2 mT' }, { de: [-2.5, 6.2], ang: 0, largo: 5, color: 'i', texto: 'B_{total} = 5 mT' }] }),
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Una brújula entre los dos pedazos apunta de un corte hacia el otro. En un corte nació un polo norte y en el otro, un polo sur: cada pedazo es un imán completo.' },
        { estado: { paso: 1 }, texto: 'Si un pedazo se parte otra vez, pasa lo mismo. Nunca se consigue un polo suelto: los polos van siempre de a dos.' },
        { estado: { paso: 2 }, texto: 'El campo se dibuja con líneas. Por fuera del imán salen del polo norte y entran al polo sur, y en cada punto la brújula queda a lo largo de su línea.' },
        { estado: { paso: 3 }, texto: 'Donde las líneas están más juntas, el campo es más intenso: cerca de los polos.', ecuacion: [BB, ` ≈ ${f(B_CERCA, 1)} mT cerca del polo`, SEP, BB, ` ≈ ${f(B_LEJOS, 1)} mT lejos`] },
        { estado: { paso: 4 }, texto: 'Si dos imanes actúan en un mismo punto, sus campos se suman como flechas. Aquí los dos apuntan a la derecha: se suman sus tamaños.', ecuacion: [sub(BB, 'total'), ' = 3 + 2 = 5 mT'] },
      ],
    },
    regla: {
      texto: 'Todo imán tiene un polo norte y un polo sur; si se parte, cada pedazo queda con los dos. A su alrededor hay un campo magnético: en cada punto apunta hacia donde mira el polo norte de una brújula. Por fuera, sus líneas salen del polo norte y entran al sur. Los campos de dos imanes se suman como vectores.',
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
        porque: 'La aguja se acomoda a lo largo de la línea de campo. Junto a los extremos de un imán, las líneas entran o salen de frente: cerca de un polo de la Tierra, eso es casi vertical.',
      },
      fuente: 'J. K. Ishitsuka (IGP), «93 years of geomagnetic data acquisition at the Huancayo Observatory», Sun and Geosphere 10 (2), 173–176, 2015.',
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
              { id: 'diagonal', valor: q.err[1], error: 'MG-DIAGONAL', siFuera: t => `Sumar como vectores está bien, pero la diagonal es para campos en ángulo recto, y estos van en la misma recta. Con la raíz sale ${t}.` },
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

  // =====================================================================================================================
  // Idea 2: campo de un cable recto. Un cable que atraviesa un cartón (objeto de «Lee») y la misma mesa vista desde
  // arriba: el cable de punta, con la corriente saliendo, y una brújula a d centímetros. Aquí solo se cuenta el campo del
  // cable (decisión 5). B = campoHilo(I, d): 20 · I / d μT con d en cm. Se reserva: invertir la corriente y pasar la brújula
  // al otro lado del cable (Predice; MG-LUGAR, MG-PULGAR y MG-HIST, hipótesis).
  // =====================================================================================================================
  const V2 = { x0: -7.5, x1: 7.5, y0: -5.3, y1: 5.3 };
  const VO = { x0: -10, x1: 10, y0: -7, y1: 7 };
  const bCable = (I, d) => M.campoHilo(I, d / 100).B * 1e6;                       // μT, con d en cm
  const angCable = (sale, x, y) => M.campoHilos([{ I: sale ? 1 : -1, x: 0, y: 0 }], { x: x / 100, y: y / 100 }).angulo;
  const uT = v => `${f(v, 1)} μT`;
  const VISTA_ARRIBA = { x: -5.2, y: 4.7, t: 'vista desde arriba' };
  // Más allá de 6 cm la brújula se dibuja a 6 cm (si no, sale de la tarjeta) y el dibujo avisa que no está a escala.
  // o.izq: la brújula va a la izquierda del cable (Predice y Mira, 23 dic 2026); los rótulos del cable pasan a su derecha.
  function cableFig(I, d, sale = true, o = {}) {
    const dd = Math.min(d, 6), lado = o.izq ? -1 : 1, rot = { x: -0.75 * lado, ancla: o.izq ? 'start' : 'end', peso: 600 };
    return FIG({ vista: V2,
      cables: [{ x: 0, y: 0, sale }],
      circulos: o.circulo ? [{ c: [0, 0], r: dd, color: 'i', punteada: true, grosor: 1.3, puntas: [{ ang: 135, giro: sale ? 1 : -1 }, { ang: 315, giro: sale ? 1 : -1 }] }] : [],
      brujulas: [{ x: lado * dd, y: 0, ang: angCable(sale, lado * d, 0) }],
      cotas: [{ de: [o.izq ? -dd : 0, -1.15], a: [o.izq ? 0 : dd, -1.15], texto: `d = ${f(d)} cm`, lado: -1 }],
      textos: [VISTA_ARRIBA, Object.assign({ y: 0.4, t: `I = ${f(I)} A` }, rot), Object.assign({ y: -0.4, t: sale ? 'sale' : 'entra' }, rot),
        ...(d > dd ? [{ x: 3.9, y: -4.7, t: 'el dibujo no está a escala' }] : []),
        { x: lado * dd, y: 1.3, t: o.sinB ? 'B = ?' : `B = ${f(bCable(I, d), 1)} μT`, color: o.sinB ? undefined : 'i', peso: 600 }],
      alt: `Vista desde arriba: un cable de punta con ${f(I)} A que ${sale ? 'salen hacia el lector' : 'entran en la pantalla'} y una brújula a ${f(d)} cm, a su ${o.izq ? 'izquierda' : 'derecha'}${o.circulo ? ', sobre un círculo de campo que rodea al cable' : ''}.` });
  }
  const CARTON = FIG({ vista: VO,
    contornos: [{ puntos: [[-7, -2], [4, -2], [8, 2], [-3, 2]], cerrar: true, relleno: 'tinta', op: 0.07, grosor: 1.6 },
      { puntos: [[0.5, -5.2], [0.5, 6.3]], grosor: 3.2 },
      { puntos: [[0.5, -5.2], [-4.9, -5.2]], grosor: 1.6 }, { puntos: [[0.5, 6.3], [-8.9, 6.3], [-8.9, -5.2], [-7.9, -5.2]], grosor: 1.6 }],
    brujulas: [{ x: 4.3, y: 0.2, ang: 45, r: 12 }], pilas: [{ x: -6.3, y: -5.2, mas: 'der' }],
    flechas: [{ de: [1.7, 3], ang: 90, largo: 2.2, texto: 'I', dx: 8, dy: 12 }],
    textos: [{ x: -4, y: -1.2, t: 'cartón' }, { x: 2.3, y: 5.6, t: 'cable', ancla: 'start' }, { x: 2.4, y: -1.15, t: 'brújula' }, { x: -6.3, y: -3.9, t: 'pila' }],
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
      solucion: [{ texto: 'Pulgar derecho hacia ti, con la corriente. Los dedos se cierran en sentido antihorario: a la derecha del cable pasan hacia el borde de arriba de la pantalla.' }],
      respuesta: ['Hacia el borde de arriba de la pantalla'] },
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
      enunciado: ['Dos cables paralelos llevan 6 A cada uno, en el mismo sentido. P está a 4 cm de uno y a 3 cm del otro; esas distancias forman un ángulo recto. ¿Cuánto mide el campo en P?'],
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
      alternativas: ['400 A', '4000 A', '0,4 A', 'unos 0,64 A', '4 A'],
      datos: [D.cable, D.mu, D.uT, D.cm],
      solucion: [
        { texto: 'Es un cable recto: se despeja la corriente de su fórmula, con 0,1 m y 8 × 10⁻⁶ T.', ecuacion: ['I = ', frac(['2π · 0,1 · 8 × ', pot(-6)], ['4π × ', pot(-7)]), ' = ', neg('4 A')] },
        { texto: '400 A deja la distancia en centímetros; 4000 A lee los 8 μT como 8 mT; 0,4 A pone la distancia al cuadrado; unos 0,64 A olvida el 2π.' },
      ],
      respuesta: [neg('E'), ', 4 A'] },
    { nivel: 3, titulo: 'La brújula bajo el cable',
      enunciado: ['Un cable horizontal va de sur a norte, 5 cm por encima de una brújula. Allí el campo de la Tierra mide 24 μT hacia el norte. Al conectar el cable, la aguja gira 45°. ¿Qué corriente pasa?'],
      alternativas: ['unos 0,95 A', '12 A', '6 A', '600 A', '0,3 A'],
      datos: [D.cable, D.mu, D.aguja, 'tan 45° = 1', D.uT],
      solucion: [
        { texto: 'Bajo el cable, su campo es horizontal y va de costado: en ángulo recto con el de la Tierra. Si la aguja gira 45°, los dos miden lo mismo: 24 μT.', ecuacion: ['I = ', frac(['2π · 0,05 · 2,4 × ', pot(-5)], ['4π × ', pot(-7)]), ' = ', neg('6 A')] },
        { texto: 'Unos 0,95 A olvida el 2π; 12 A duplica el campo; 600 A deja los 5 cm sin pasar a metros; 0,3 A pone la distancia al cuadrado.' },
      ],
      respuesta: [neg('C'), ', 6 A'] },
  ];

  // Así se resuelve y Ahora tú: el campo de un cable; la corriente a partir del campo; el campo en el punto medio entre dos
  // cables. Todo con el motor (campoHilo, puntoMedio). Listas distintas para «Así se resuelve» (resuelto) y «Ahora tú».
  function casoCable(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const I = r.de(resuelto ? [4, 8] : [3, 6, 9, 12, 15]), d = r.de(resuelto ? [5, 10] : [2, 3, 4, 6, 12]);
      const m = M.campoHilo(I, d / 100), bien = m.B * 1e6, err = [M.campoHilo(I, d).B * 1e6, m.errores.sinDosPi * 1e6, 2e-7 * I / (d / 100) ** 2 * 1e6];
      if (I === 5 && d === 2) return null;                                       // el del primer ejemplo
      return exacto(bien, 1) && lejos(bien, uT, ...err) && { tipo, I, d, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const I = r.de(resuelto ? [5, 8] : [2, 3, 6, 9, 15]), d = r.de(resuelto ? [4, 10] : [2, 3, 5, 6]);
      const B = bCable(I, d), amp = v => `${f(v, 2)} A`, err = [I * 100, I * d / 100, I / (2 * Math.PI)];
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
    aprendizaje: 'Una corriente crea un campo que rodea al cable: crece con la corriente, baja con la distancia y sigue la mano derecha.',
    actividad: 'Cambiar la corriente de un cable y alejar una brújula para leer el campo.',
    lee: {
      tarjetas: [
        { titulo: 'El cable y la brújula', texto: ['Un cable atraviesa un cartón y lleva corriente hacia arriba, hacia el techo. La corriente se escribe I y se mide en amperios (A). Sobre el cartón, cerca del cable, descansa una brújula.'], dibujo: CARTON },
        { titulo: 'Mirar desde arriba', texto: ['Vista desde arriba, esa corriente viene hacia ti. Se dibuja con un punto, como la punta de una flecha que se acerca. Si la corriente se alejara, verías las plumas de la flecha: una cruz. En esta vista, «arriba» es el borde de arriba de tu pantalla.'], dibujo: PUNTA_Y_COLA },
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
    // Predice (23 dic 2026, auditoría del laboratorio): antes solo se invertía la corriente, y la mesa 3D «Imanes, cables
    // y cargas» lo muestra con su control «Sentido de la corriente» (el mismo B, las líneas al revés). Ahora se hacen dos
    // cambios a la vez, y ninguna mesa ni el juego los muestra juntos: se invierte la corriente y la brújula pasa al otro
    // lado. Cuenta aparte: con la corriente hacia el lector el campo gira en sentido antihorario y, a la derecha del
    // cable, apunta al borde de arriba; con la corriente entrando gira en sentido horario y, a la izquierda, también
    // apunta al borde de arriba. B = 2 × 10⁻⁷ · 4 / 0,04 = 2 × 10⁻⁵ T = 20 μT en los dos casos. «lugar» es ahora quien
    // cuenta un solo cambio.
    predice: {
      pregunta: 'Se hacen dos cambios a la vez: se invierte la corriente, que ahora entra en la pantalla, y se pasa la brújula al otro lado del cable. ¿Qué pasa con el campo del cable donde queda la brújula?',
      datos: ['La corriente sigue siendo de 4 A', 'La brújula queda a 4 cm del cable, a su izquierda'],
      opciones: [
        { id: 'c', texto: 'Mide lo mismo y apunta como antes', correcta: true },
        { id: 'lugar', texto: 'Mide lo mismo y apunta al revés', error: 'MG-LUGAR',
          siFuera: 'Es cierto que cada cambio, por separado, voltea el campo: lo voltea invertir la corriente y lo voltea pasar al otro lado. Pero son dos vueltas, y la aguja queda como al principio.' },
        { id: 'pulgar', texto: 'Ahora apunta hacia adentro de la pantalla, como la corriente', error: 'MG-PULGAR',
          siFuera: 'Es cierto que la corriente ahora entra en la pantalla. Pero el campo de un cable no va a lo largo de la corriente: le da vueltas, antes y después de invertirla.' },
        { id: 'historia', texto: 'Se anula: el campo nuevo cancela al de antes', error: 'MG-HIST',
          siFuera: 'Es cierto que, al invertir la corriente, el campo nuevo gira al revés que el de antes. Pero el de antes ya no está: desapareció con la corriente que lo creaba. Solo queda el nuevo.' },
      ],
      dibujo: cableFig(4, 4, true),
      revelar: cableFig(4, 4, false, { circulo: true, izq: true }),
      coincide: 'Coincide: son dos vueltas. El campo mide los mismos 20 μT y apunta como al principio.',
    },
    mira: {
      haz: ['Invierte la corriente', 'Pasa la brújula al otro lado', 'Compara el tamaño del campo', 'Acerca la brújula', 'Mira los dos lados del cable'],
      pieza: 'fis-iman',
      datos: { pasos: [
        cableFig(4, 4, true, { circulo: true }).datos,
        cableFig(4, 4, false, { circulo: true }).datos,
        cableFig(4, 4, false, { circulo: true, izq: true }).datos,
        cableFig(4, 4, false, { circulo: true, izq: true }).datos,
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
        { estado: { paso: 1 }, texto: 'Con la corriente invertida, el pulgar apunta al otro lado y los dedos se cierran al revés. Si la brújula siguiera en su sitio, el campo apuntaría en sentido contrario.' },
        { estado: { paso: 2 }, texto: 'Pero la brújula pasó al otro lado del cable. Allí el mismo círculo pasa en sentido contrario: son dos vueltas, y el campo apunta como al principio.' },
        { estado: { paso: 3 }, texto: 'Su tamaño no cambió: depende de cuánta corriente pasa y de la distancia, no del sentido ni del lado. La distancia va en metros.', ecuacion: [BB, ' = ', frac('μ₀ · I', '2π · d'), ' = ', frac(['4π × ', pot(-7), ' · 4'], '2π · 0,04'), ' = 2 × ', pot(-5), ' T'] },
        { estado: { paso: 4 }, texto: 'A la mitad de distancia, el doble de campo. Y con el doble de corriente, también el doble.', ecuacion: [BB, ` = ${f(bCable(4, 2), 1)} μT a 2 cm`, SEP, BB, ` = ${f(bCable(4, 4), 1)} μT a 4 cm`] },
        { estado: { paso: 5 }, texto: 'Pasa en cualquier cable: a un lado y al otro, el campo apunta en sentidos contrarios. Si hay dos cables, en cada punto se suman los campos de los dos.' },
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
        'Las líneas de alta tensión llevan cientos de amperios a muchos metros sobre el suelo. Según la Organización Mundial de la Salud, justo debajo de ellas el campo magnético puede llegar a unos 20 μT. Es menos que el campo de la Tierra, que va de 25 μT a 65 μT según el lugar.',
        ['La razón está en la distancia: el campo de un cable baja a medida que uno se aleja de él.',
          { linea: [BB, ' = ', frac('μ₀ · I', '2π · d')] },
          'Con el cable tan alto, la distancia es grande y al suelo llega poco campo, aunque la corriente sea enorme.'],
      ],
      pregunta: {
        texto: 'Un cable recto lleva 500 A a 10 m sobre el suelo. Con μ₀ ≈ 4π × 10⁻⁷ T·m/A, ¿qué campo crea en el suelo, justo debajo?',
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
            datos: [D.cable, D.mu, D.cm, D.uT],
            opciones: opciones(q.bien, [
              { id: 'cm', valor: q.err[0], error: 'MG-UNID', siFuera: t => `Usar la fórmula del cable está bien, pero la distancia va en metros: ${f(q.d)} cm son ${f(q.d / 100, 2)} m. Con centímetros sale ${t}.` },
              { id: 'sin2pi', valor: q.err[1], error: 'MG-2PI', siFuera: t => `Multiplicar μ₀ por la corriente y dividir entre la distancia está bien, pero falta el 2π de abajo. Sin él sale ${t}.` },
              { id: 'cuadrado', valor: q.err[2], error: 'MG-D2', siFuera: t => `Pasar a metros está bien, pero el campo del cable se divide entre la distancia, no entre su cuadrado. Con el cuadrado sale ${t}.` },
            ], uT),
            solucion: { texto: `Con ${f(q.d / 100, 2)} m:`, ecuacion: [BB, ' = ', frac(['4π × ', pot(-7), ` · ${f(q.I)}`], `2π · ${f(q.d / 100, 2)}`), ' = ', pB(uT(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          const amp = v => `${f(v, 2)} A`;
          return {
            pregunta: [`A ${f(q.d)} cm de un cable recto y largo, su campo mide ${f(q.B)} μT. ¿Qué corriente lleva el cable?`],
            datos: [D.cable, D.mu, D.cm, D.uT],
            opciones: opciones(q.bien, [
              { id: 'cm', valor: q.err[0], error: 'MG-UNID', siFuera: t => `Despejar la corriente está bien, pero la distancia va en metros: ${f(q.d)} cm son ${f(q.d / 100, 2)} m. Con centímetros sale ${t}.` },
              { id: 'cuadrado', valor: q.err[1], error: 'MG-D2', siFuera: t => `Despejar la corriente está bien, pero la distancia va sola, no al cuadrado. Con el cuadrado sale ${t}.` },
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
      solucion: [{ texto: 'Se multiplican μ₀, las vueltas por metro y la corriente:', ecuacion: [BB, ' = 4π × ', pot(-7), ' · 1000 · 5'] },
        { texto: 'Queda:', ecuacion: [BB, ' = ', pB('2π × 10⁻³ T')] },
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
    { nivel: 2, titulo: 'De vueltas y largo al campo',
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
        { texto: 'Por la ley de Ohm, el voltaje es la corriente por la resistencia:', ecuacion: ['voltaje = 10 · 2 = 20 V'] },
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
      enunciado: ['Un cable recto lleva 6 A. Una espira de 3 cm de radio también lleva 6 A. ¿Cuántas veces mayor es el campo en el centro de la espira que el campo a 3 cm del cable recto?'],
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
        { texto: 'El primero da 0,8π mT y el segundo, 0,2π mT. Con corrientes contrarias, los campos se restan.', ecuacion: [BB, ' = 4π × ', pot(-7), ' · (1000 − 250) · 2'] },
        { texto: 'Queda:', ecuacion: [BB, ' = ', pB('6π × 10⁻⁴ T')] },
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
    aprendizaje: 'El campo en el centro de una espira baja con su radio; dentro de un solenoide largo, mandan las vueltas por metro y la corriente.',
    actividad: 'Cambiar la corriente y las vueltas de un carrete de alambre y leer su campo.',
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
        bien: 'Listo: unos 5 mT con 400 vueltas y 2 A. ¿Y con más corriente?',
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
      haz: ['Apriétalas en 10 cm', 'Calcula el campo', 'Quédate con una sola espira', 'Busca el sentido'],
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
      texto: 'En el centro de una espira, el campo es μ₀ por la corriente entre 2R; con N vueltas juntas, N veces más. Dentro de un solenoide largo, el campo es casi parejo: μ₀ por n y por la corriente; n son las vueltas por metro. El sentido lo da la mano derecha en un tramo de la vuelta.',
      ecuacion: [BB, ' = ', frac('μ₀ · N · I', '2R'), SEP, BB, ' = μ₀ · n · I', SEP, 'n = ', frac('N', 'ℓ')],
      condicion: 'la espira es circular y el campo se pide en su centro; el solenoide es mucho más largo que ancho y el campo se pide adentro, lejos de sus extremos.',
      voz: 'En el solenoide mandan las vueltas por metro, no el total.',
      dibujo: carreteFig(200, 2),
    },
    mundo: {
      hecho: 'El imán de un resonador es un solenoide',
      parrafos: [
        'En un resonador magnético de hospital, el paciente entra acostado a un túnel. Alrededor del túnel hay un solenoide: miles de vueltas de alambre con corriente. Muchos resonadores de hospital, también en el Perú, trabajan con 1,5 teslas: un campo decenas de miles de veces mayor que el de la Tierra.',
        ['Para llegar a tanto campo hacen falta muchísimas vueltas por metro y una corriente grande.',
          { linea: [BB, ' = μ₀ · n · I'] },
          'Por eso el alambre se enrolla en muchas capas, una encima de otra, hasta juntar miles de vueltas en cada metro.'],
      ],
      pregunta: {
        texto: 'Un solenoide largo tiene 10 000 vueltas por metro. Con μ₀ ≈ 4π × 10⁻⁷ T·m/A, ¿qué corriente necesita para dar 1,5 T en su interior?',
        opciones: [
          { id: 'c', texto: `unos ${f(1.5 / (M.solenoide(1, 10000).B), 0)} A`, correcta: true },
          { id: 'producto', texto: `unos ${f(1.5 * M.solenoide(1, 10000).B, 3)} A`, error: 'MG-DESPEJE',
            siFuera: 'Usar μ₀ y las vueltas por metro está bien, pero la corriente se despeja: el campo se divide entre μ₀ y entre n, no se multiplica por ellos.' },
          { id: 'sin-n', texto: `unos ${sci(1.5 / M.MU0)} A`, error: 'MG-SIN-N',
            siFuera: 'Dividir el campo entre μ₀ está bien, pero falta dividir también entre las 10 000 vueltas por metro: son ellas las que permiten usar menos corriente.' },
        ],
        porque: 'Se despeja la corriente: el campo entre μ₀ y entre n. Es 1,5 entre 4π × 10⁻⁷ y entre 10 000: unos 119 A, más de lo que aguanta un cable de casa.',
      },
      fuente: 'Andina, «Minsa empezó pruebas de resonadores adquiridos…» (resonadores de 1,5 teslas en hospitales de Lima).',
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
            solucion: { texto: `Con R = ${f(q.R / 100, 2)} m, y el π de μ₀ en el resultado:`, ecuacion: [BB, ' = ', frac(['4π × ', pot(-7), ` · ${f(q.N)} · ${f(q.I)}`], `2 · ${f(q.R / 100, 2)}`), ' = ', pB(conPi(q.k, 'μT')), ` ≈ ${f(q.k * Math.PI, 2)} μT`] },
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
            solucion: { texto: `Son ${f(q.n)} vueltas por metro:`, ecuacion: [BB, ' = 4π × ', pot(-7), ` · ${f(q.n)} · ${f(q.I)} = `, pB(`${sci(q.k * 1e-3)}π T`), ` ≈ ${f(q.k * Math.PI, 2)} mT`] },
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

  // =====================================================================================================================
  // Idea 4: fuerza sobre una carga. El tubo de un televisor antiguo, visto de costado: el haz de electrones (2 × 10⁷ m/s)
  // cruza 3 cm de campo y sigue derecho hasta la pantalla, 7 cm más allá. El arco sale de trayectoria(); la fuerza y su
  // sentido, de fuerzaCarga(). En el juego el campo solo entra o sale de la pantalla. Se reserva: el electrón quieto
  // dentro del campo (Predice; MG2 documentado, Scaife y Heckler 2011; MG-HAY y MG-MANO, hipótesis).
  // =====================================================================================================================
  const VT = { x0: -10, x1: 10, y0: -7, y1: 7 };
  const QE = M.E_CARGA, ME = M.M_ELECTRON, V_TV = 2e7;
  const fTV = BmT => M.fuerzaModulo(-QE, V_TV, BmT * 1e-3, 90).F;
  function hazTV(BmT, sale) {
    const Bz = (sale ? 1 : -1) * BmT * 1e-3, mc = M.movimientoCircular(-QE, ME, V_TV, BmT * 1e-3), tSal = Math.asin(0.03 / mc.r) / mc.omega;
    const v0 = { x: V_TV, y: 0 }, p0 = { x: -0.04, y: 0 };
    const pts = M.trayectoriaPuntos(-QE, ME, v0, Bz, tSal, 8, p0), fin = M.trayectoria(-QE, ME, v0, Bz, tSal, p0);
    const yPant = (fin.y + fin.vy / fin.vx * (0.06 - fin.x)) * 100;
    return { puntos: [[-8.1, 0], ...pts.map(p => [p.x * 100, p.y * 100]), [6, yPant]], yPant,
      sentido: M.fuerzaCarga(-QE, { x: V_TV, y: 0, z: 0 }, { x: 0, y: 0, z: Bz }).sentido };
  }
  const Y_MARCA = hazTV(0.6, true).yPant;
  const TUBO = [{ puntos: [[-9.5, -1], [-4.5, -1], [6, -5.5], [6.6, -5.5], [6.6, 5.5], [6, 5.5], [-4.5, 1], [-9.5, 1]], cerrar: true, relleno: 'tinta', op: 0.04, grosor: 1.8 },
    { puntos: [[6, -5.5], [6, 5.5]], grosor: 2.4 },
    { puntos: [[6.6, Y_MARCA], [7.3, Y_MARCA]], grosor: 2 }, { puntos: [[6.6, -Y_MARCA], [7.3, -Y_MARCA]], grosor: 2 }];
  const CANON = [{ x: -8.7, y: 0, w: 1.2, h: 1.2, relleno: 'tinta', op: 0.45 }];
  const ROT_TUBO = [{ x: -8.6, y: -2, t: 'cañón' }, { x: 3.3, y: 6.2, t: 'pantalla', ancla: 'start' }, { x: 7.6, y: Y_MARCA, t: 'marca', ancla: 'start' }, { x: 7.6, y: -Y_MARCA, t: 'marca', ancla: 'start' }];
  const ZONA_TV = sentido => [{ x0: -4, x1: -1, y0: -1.2, y1: 1.2, sentido, paso: 1 }];
  function teleFig(BmT, sale, o = {}) {
    const h = hazTV(BmT, sale), arriba = h.sentido === 'arriba';
    return FIG({ vista: VT, zonas: ZONA_TV(sale ? 'sale' : 'entra'), contornos: TUBO, rects: CANON,
      lineas: [{ puntos: h.puntos, grosor: 1.8 }],
      flechas: [{ de: [-7.4, 0], ang: 0, largo: 2.2, color: 'o', texto: 'v⃗', dx: -14, dy: -8, ancla: 'middle' },
        // La fuerza va junto al borde de salida de la zona, para no tapar sus marcas; su largo crece con el campo, con tope.
        ...(o.sinF ? [] : [{ de: [-0.55, arriba ? 0.3 : -0.3], ang: arriba ? 90 : 270, largo: Math.min(3 * BmT, 3.6), color: 'h', texto: 'F⃗', dx: 9, dy: arriba ? 8 : -2, ancla: 'start' }])],
      textos: [...ROT_TUBO, { x: -5.6, y: arriba ? -3.3 : 2.6, t: `campo B⃗: ${sale ? 'sale' : 'entra'}`, color: 'i', peso: 600 }],
      alt: `El tubo de un televisor visto de costado: el haz de electrones sale del cañón, cruza una zona donde el campo ${sale ? 'sale de' : 'entra en'} la pantalla, se tuerce hacia ${h.sentido} y llega a la pantalla.` });
  }
  // El cañón apagado y un electrón quieto en medio de la zona del campo, que sale de la pantalla (Predice y Mira, 23 dic
  // 2026). Las dos marcas del centro de la zona no se dibujan: ahí va el electrón. La fuerza sale del motor y es cero.
  const F_QUIETO = M.fuerzaModulo(-QE, 0, 0.6e-3, 90).F;
  const teleQuieto = revela => FIG({ vista: VT, zonas: [Object.assign({}, ZONA_TV('sale')[0], { huecos: [[-2.5, 0.6], [-2.5, -0.6]] })], contornos: TUBO, rects: CANON,
    puntos: [{ x: -2.5, y: 0, r: 6, signo: '−' }],
    textos: [...ROT_TUBO, { x: -9.6, y: 6.2, t: 'campo B⃗: sale', color: 'i', peso: 600, ancla: 'start' }, { x: -3.2, y: -4.2, t: 'electrón quieto' },
      revela ? { x: -5.4, y: 2.7, t: `F = ${f(F_QUIETO)} N`, color: 'h', peso: 600 } : { x: 1, y: 0, t: '?', peso: 700, tam: 15 }],
    alt: revela ? 'El tubo del televisor con el cañón apagado: un electrón quieto en la zona donde el campo sale de la pantalla no recibe fuerza y sigue quieto.' : 'El tubo del televisor con el cañón apagado: un electrón quieto en la zona donde el campo sale de la pantalla, y un signo de pregunta a su lado.' });
  const teleSolo = conZona => FIG({ vista: VT, zonas: conZona ? ZONA_TV('entra') : [], contornos: TUBO.slice(0, 2), rects: CANON,
    lineas: [{ puntos: [[-8.1, 0], [conZona ? -4 : 6, 0]], grosor: 1.8 }],
    textos: [ROT_TUBO[0], ROT_TUBO[1], { x: conZona ? -6.8 : 0, y: conZona ? 1.9 : 1.1, t: 'haz de electrones' }, ...(conZona ? [{ x: -2.5, y: -2.4, t: 'zona del campo', color: 'i', peso: 600 }] : [])],
    alt: conZona ? 'El tubo del televisor con una zona marcada con cruces en el camino del haz: ahí hay campo magnético.' : 'El tubo de un televisor antiguo visto de costado: el cañón, al fondo, lanza un haz de electrones que llega a la pantalla.' });
  // Una carga con su velocidad dentro de un campo; la fuerza sale de fuerzaCarga (regla 1). Sin F: va la pregunta.
  const sentidoF = (signo, v, B) => M.fuerzaCarga(signo, VEC3[v], VEC3[B]).sentido;
  function cargaFig(signo, v, B, o = {}) {
    const Fs = sentidoF(signo, v, B), plano = B === 'entra' || B === 'sale';
    // Una flecha vertical lleva su rótulo al costado de la punta: encima o debajo se montaba sobre el borde de la zona.
    const rot = a => (a === 90 ? { dx: 10, dy: 8, ancla: 'start' } : a === 270 ? { dx: 10, dy: -2, ancla: 'start' } : {});
    const fl = [Object.assign({ de: [0.7 * VEC3[v].x, 0.7 * VEC3[v].y], ang: ANG[v], largo: 2.8, color: 'o', texto: 'v⃗' }, rot(ANG[v]))];
    if (o.F && ANG[Fs] !== undefined) fl.push(Object.assign({ de: [0.7 * VEC3[Fs].x, 0.7 * VEC3[Fs].y], ang: ANG[Fs], largo: 2.8, color: 'h', texto: 'F⃗' }, rot(ANG[Fs])));
    // Marcas en x = ±1,5 y ±4,5, y = ±2: ninguna cae sobre la carga ni sobre sus flechas.
    return FIG({ vista: VT, zonas: [{ x0: -6, x1: 6, y0: -4, y1: 4, sentido: B, paso: 3 }],
      puntos: [{ x: 0, y: 0, r: 8, signo: signo > 0 ? '+' : '−' }], flechas: fl,
      textos: [{ x: 0, y: 5.7, t: `campo B⃗: ${plano ? (B === 'entra' ? 'entra en la pantalla' : 'sale de la pantalla') : HACIA[B]}`, color: 'i', peso: 600 }],
      alt: `Una carga ${signo > 0 ? 'positiva' : 'negativa'} con velocidad ${HACIA[v]} en un campo que ${plano ? (B === 'entra' ? 'entra en la pantalla' : 'sale de la pantalla') : `apunta ${HACIA[B]}`}${o.F ? `; la fuerza va ${HACIA[Fs]}` : ''}.` });
  }
  const PALMA = FIG({ vista: VT, zonas: [{ x0: -0.8, x1: 0.8, y0: -0.8, y1: 0.8, sentido: 'sale', borde: false, paso: 1.6 }],
    flechas: [{ de: [0.9, 0], ang: 0, largo: 3.6, color: 'o', texto: 'pulgar: v⃗', dy: -8, dx: -4, ancla: 'end' },
      { de: [0, ANG[sentidoF(1, 'derecha', 'sale')] === 270 ? -0.9 : 0.9], ang: ANG[sentidoF(1, 'derecha', 'sale')], largo: 3, color: 'h', texto: 'palma: F⃗ sobre carga positiva', dx: 0, dy: 16, ancla: 'middle' },
      { de: [0, ANG[sentidoF(-1, 'derecha', 'sale')] === 270 ? -0.9 : 0.9], ang: ANG[sentidoF(-1, 'derecha', 'sale')], largo: 3, color: 'h', punteada: true, texto: 'F⃗ sobre el electrón', dx: 0, dy: -8, ancla: 'middle' }],
    textos: [{ x: -1.2, y: 0, t: 'dedos: B⃗, sale hacia ti', color: 'i', peso: 600, ancla: 'end' }],
    alt: 'La regla de la palma: la velocidad hacia la derecha, el campo saliendo hacia el lector, la fuerza sobre una carga positiva hacia abajo y, punteada, la fuerza sobre el electrón hacia arriba.' });

  // Ejemplos de la idea 4. Cuentas rehechas aparte en magnetismo.test.js: 2e-6·3e4·0,5; sen 180°; 4e-6·5e4·0,2·0,5;
  // 4e-13/(1,6e-19·5e6); 3,2e-14/(1,6e-19·0,1); sen θ = 1/2; 4e5·0,02; 1,6e-19·8e6·0,25; 2e-6·5e3·(2e-7·10/0,04);
  // 2e-6·10/(4e-6·0,5). Los sentidos, con fuerzaCarga del motor. Letras de nivel 3: D, B, C, A, E.
  const EJEMPLOS_CARGA = [
    { nivel: 1, titulo: 'Fuerza a 90°',
      enunciado: ['Una carga de 2 μC entra a 3 × 10⁴ m/s en un campo de 0,5 T, perpendicular a él. ¿Cuánto mide la fuerza magnética?'],
      datos: [D.fuerzaQ, D.theta, D.uC, 'sen 90° = 1'],
      solucion: [{ texto: 'La carga va en culombios: 2 × 10⁻⁶ C.', ecuacion: [FF, ' = 2 × ', pot(-6), ' · 3 × ', pot(4), ' · 0,5 · sen 90°'] },
        { texto: 'Se multiplica:', ecuacion: [FF, ' = ', pF('0,03 N')] }],
      respuesta: [FF, ' = ', pF('0,03 N')] },
    { nivel: 1, titulo: 'Carga quieta junto a un imán',
      enunciado: ['Una carga de 5 μC está quieta a 2 cm del polo norte de un imán, donde el campo mide 0,1 T. ¿Qué fuerza magnética recibe?'],
      datos: [D.fuerzaQ, D.theta],
      solucion: [{ texto: 'La carga no se mueve: su rapidez es cero y todo el producto vale cero. Un imán no empuja a una carga quieta.', ecuacion: [FF, ' = |q| · 0 · ', BB, ' · sen θ = ', pF('0')] }],
      respuesta: [FF, ' = ', pF('0'), ': ninguna'] },
    { nivel: 1, titulo: 'En contra del campo',
      enunciado: ['Un protón se mueve a 10⁶ m/s en sentido contrario a un campo de 0,2 T. ¿Qué fuerza magnética recibe?'],
      datos: [D.fuerzaQ, D.theta, 'sen 0° = 0; sen 90° = 1; sen 180° = 0'],
      solucion: [{ texto: 'La velocidad y el campo están en la misma recta, en sentidos contrarios: el ángulo es 180° y su seno vale 0. No se frena.' }],
      respuesta: [FF, ' = ', pF('0'), ': sigue derecho, con la misma rapidez'] },
    { nivel: 1, titulo: 'Hacia dónde va la fuerza',
      figura: cargaFig(1, 'derecha', 'entra'),
      enunciado: ['Un protón se mueve hacia la derecha en un campo que entra en la pantalla. ¿Hacia dónde va la fuerza magnética?'],
      datos: [D.palma],
      solucion: [{ texto: 'Palma derecha: el pulgar hacia la derecha, con la velocidad, y los dedos hacia adentro de la pantalla, con el campo. La palma queda mirando hacia arriba.' }],
      respuesta: [FV, ' va ', pF(HACIA[sentidoF(1, 'derecha', 'entra')])] },
    { nivel: 1, titulo: 'Lo mismo, con un electrón',
      figura: cargaFig(-1, 'derecha', 'entra'),
      enunciado: ['Un electrón se mueve hacia la derecha en un campo que entra en la pantalla. ¿Hacia dónde va la fuerza magnética?'],
      datos: [D.palma, D.negativa],
      solucion: [{ texto: 'Para una carga positiva, la palma mira hacia arriba. El electrón es negativo: la fuerza va al revés.' }],
      respuesta: [FV, ' va ', pF(HACIA[sentidoF(-1, 'derecha', 'entra')])] },
    { nivel: 2, titulo: 'Con un ángulo de 30°',
      enunciado: ['Una carga de 4 μC se mueve a 5 × 10⁴ m/s y forma 30° con un campo de 0,2 T. ¿Cuánto mide la fuerza magnética?'],
      datos: [D.fuerzaQ, D.theta, D.uC, D.sen30],
      solucion: [
        { texto: 'No va de costado al campo: solo cuenta la parte de la velocidad que lo cruza, y eso lo pone el seno.' },
        { texto: 'Se reemplaza:', ecuacion: [FF, ' = 4 × ', pot(-6), ' · 5 × ', pot(4), ' · 0,2 · 0,5'] },
        { texto: 'Se multiplica:', ecuacion: [FF, ' = ', pF('0,02 N')] },
      ],
      respuesta: [FF, ' = ', pF('0,02 N')] },
    { nivel: 2, titulo: 'El campo que desvía al electrón',
      enunciado: ['Un electrón entra a 5 × 10⁶ m/s, perpendicular a un campo, y recibe una fuerza de 4 × 10⁻¹³ N. ¿Cuánto mide el campo?'],
      datos: [D.fuerzaQ, D.e],
      solucion: [
        { texto: 'A 90° el seno vale 1. Se despeja el campo:', ecuacion: [BB, ' = ', frac(FF, ['|q| · ', VV])] },
        { texto: 'Se reemplaza:', ecuacion: [BB, ' = ', frac(['4 × ', pot(-13)], ['1,6 × ', pot(-19), ' · 5 × ', pot(6)]), ' = ', pB('0,5 T')] },
      ],
      respuesta: [BB, ' = ', pB('0,5 T')] },
    { nivel: 2, titulo: 'La rapidez del protón',
      enunciado: ['Un protón cruza a 90° un campo de 0,1 T y recibe una fuerza de 3,2 × 10⁻¹⁴ N. ¿Con qué rapidez se mueve?'],
      datos: [D.fuerzaQ, D.e],
      solucion: [
        { texto: 'Se despeja la rapidez:', ecuacion: [VV, ' = ', frac(FF, ['|q| · ', BB])] },
        { texto: 'Se reemplaza:', ecuacion: [VV, ' = ', frac(['3,2 × ', pot(-14)], ['1,6 × ', pot(-19), ' · 0,1']), ' = ', pV('2 × 10⁶ m/s')] },
      ],
      respuesta: [VV, ' = ', pV('2 × 10⁶ m/s')] },
    { nivel: 2, titulo: 'La mitad de la fuerza máxima',
      enunciado: ['Una carga recibe la fuerza magnética más grande cuando cruza un campo a 90°. ¿Con qué ángulo entre la velocidad y el campo recibe justo la mitad?'],
      datos: [D.fuerzaQ, D.theta, D.sen30],
      solucion: [
        { texto: 'La carga, la rapidez y el campo no cambian: solo cambia el seno. La mitad de la fuerza pide un seno de 1/2.' },
        { texto: 'Ese es el seno de 30°, y también el de 150°.' },
      ],
      respuesta: ['θ = ', neg('30°'), ' (o 150°)'] },
    { nivel: 2, titulo: 'El campo en el plano',
      figura: cargaFig(1, 'arriba', 'derecha'),
      enunciado: ['Un protón se mueve hacia arriba de la pantalla en un campo que apunta hacia la derecha. ¿Hacia dónde va la fuerza magnética?'],
      datos: [D.palma],
      solucion: [
        { texto: 'Pulgar hacia arriba, con la velocidad; dedos hacia la derecha, con el campo.' },
        { texto: 'Con la mano así, la palma mira hacia adentro de la pantalla: la fuerza entra.' },
      ],
      respuesta: [FV, ' va ', pF(HACIA[sentidoF(1, 'arriba', 'derecha')])] },
    { nivel: 3, titulo: 'Cruzar sin desviarse',
      enunciado: ['Una carga cruza a 4 × 10⁵ m/s una zona con un campo magnético de 20 mT y un campo eléctrico, los dos perpendiculares a su velocidad. No se desvía. ¿Cuánto mide el campo eléctrico?'],
      alternativas: ['8 × 10⁶ N/C', '2 × 10⁷ N/C', '4 × 10⁵ N/C', '8 × 10³ N/C', '5 × 10⁻⁸ N/C'],
      datos: [D.fuerzaQ, D.electrica, D.mT],
      solucion: [
        { texto: 'Si no se desvía, la fuerza eléctrica y la magnética miden lo mismo y son contrarias. La carga se cancela.', ecuacion: ['|q| · E = |q| · ', VV, ' · ', BB, '  →  E = ', VV, ' · ', BB] },
        { texto: 'Con 20 mT escritos como 0,02 T:', ecuacion: ['E = 4 × ', pot(5), ' · 0,02 = ', neg('8 × 10³ N/C')] },
        { texto: '8 × 10⁶ N/C deja el campo en militeslas; 2 × 10⁷ N/C divide la rapidez entre el campo; 4 × 10⁵ N/C es la rapidez; 5 × 10⁻⁸ N/C divide el campo entre la rapidez.' },
      ],
      respuesta: [neg('D'), ', 8 × 10³ N/C'] },
    { nivel: 3, titulo: 'Velocidad en dos partes',
      enunciado: ['Un electrón se mueve en un campo de 0,25 T. Su velocidad tiene una parte de 6 × 10⁶ m/s a lo largo del campo y otra de 8 × 10⁶ m/s perpendicular a él. ¿Cuánto mide la fuerza magnética?'],
      alternativas: ['4 × 10⁻¹³ N', '3,2 × 10⁻¹³ N', '2,4 × 10⁻¹³ N', '5,6 × 10⁻¹³ N', '0 N'],
      datos: [D.fuerzaQ, D.e, ['La parte de la velocidad perpendicular al campo es ', VV, ' · sen θ']],
      solucion: [
        { texto: 'Solo la parte perpendicular recibe fuerza:', ecuacion: [FF, ' = 1,6 × ', pot(-19), ' · 8 × ', pot(6), ' · 0,25 = ', pF('3,2 × 10⁻¹³ N')] },
        { texto: '4 × 10⁻¹³ N usa la rapidez total, 10⁷ m/s; 2,4 × 10⁻¹³ N usa la parte a lo largo; 5,6 × 10⁻¹³ N suma las dos partes; 0 N supone que una parte a lo largo anula toda la fuerza.' },
      ],
      respuesta: [neg('B'), ', ', pF('3,2 × 10⁻¹³ N')] },
    { nivel: 3, titulo: 'Una carga junto a un cable',
      enunciado: ['Un cable recto y largo lleva 10 A. Una carga de 2 μC está a 4 cm del cable y se aleja de él, en línea recta, a 5 × 10³ m/s. ¿Cuánto mide la fuerza magnética sobre la carga?'],
      alternativas: ['0 N', '5 × 10⁻⁵ N', '5 × 10⁻⁷ N', '5 × 10⁻⁹ N', '1,25 × 10⁻⁵ N'],
      datos: [D.fuerzaQ, D.cable, D.mu, D.uC, D.cm],
      solucion: [
        { texto: 'El campo del cable, a 0,04 m, mide 5 × 10⁻⁵ T y rodea al cable: es perpendicular a una velocidad que se aleja de él.', ecuacion: [FF, ' = 2 × ', pot(-6), ' · 5 × ', pot(3), ' · 5 × ', pot(-5)] },
        { texto: 'Se multiplica:', ecuacion: [FF, ' = ', pF('5 × 10⁻⁷ N')] },
        { texto: '0 N supone que alejarse no cruza el campo; 5 × 10⁻⁵ N es el campo en teslas, no la fuerza; 5 × 10⁻⁹ N deja los 4 cm sin pasar a metros; 1,25 × 10⁻⁵ N divide entre la distancia al cuadrado.' },
      ],
      respuesta: [neg('C'), ', ', pF('5 × 10⁻⁷ N')] },
    { nivel: 3, titulo: 'La gotita que no cae',
      enunciado: ['Una gotita de 2 × 10⁻⁶ kg, con carga de 4 μC, se mueve horizontal y a 90° de un campo de 0,5 T. La fuerza magnética apunta hacia arriba y sostiene justo su peso. ¿Con qué rapidez se mueve?'],
      alternativas: ['10 m/s', '1 m/s', '5 m/s', '0,1 m/s', '2,5 m/s'],
      datos: [D.fuerzaQ, D.peso, D.uC],
      solucion: [
        { texto: 'La fuerza magnética iguala al peso:', ecuacion: ['|q| · ', VV, ' · ', BB, ' = m · g  →  ', VV, ' = ', frac('m · g', ['|q| · ', BB])] },
        { texto: 'Se reemplaza:', ecuacion: [VV, ' = ', frac(['2 × ', pot(-6), ' · 10'], ['4 × ', pot(-6), ' · 0,5']), ' = ', pV('10 m/s')] },
        { texto: '1 m/s olvida la gravedad; 5 m/s olvida el campo; 0,1 m/s invierte la división; 2,5 m/s multiplica por el campo en vez de dividir.' },
      ],
      respuesta: [neg('A'), ', ', pV('10 m/s')] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre la fuerza',
      enunciado: ['I. Una carga quieta en un campo magnético recibe fuerza. II. La fuerza es máxima si la velocidad va a lo largo del campo. III. A igual velocidad, un electrón y un protón reciben fuerzas contrarias. ¿Cuáles son verdaderas?'],
      alternativas: ['Solo I', 'I y III', 'Solo II', 'II y III', 'Solo III'],
      datos: [D.fuerzaQ, D.theta, D.negativa],
      solucion: [
        { texto: 'I es falsa: sin rapidez, el producto vale cero. II es falsa: a lo largo del campo el seno vale cero. III es verdadera: mismo tamaño de carga, signo contrario.' },
        { texto: '«Solo I» e «I y III» aceptan la fuerza sobre una carga quieta; «Solo II» y «II y III» ponen la fuerza máxima donde es cero.' },
      ],
      respuesta: [neg('E'), ', solo III'] },
  ];

  // Así se resuelve y Ahora tú: el tamaño de la fuerza con un ángulo; su sentido con la palma; la fuerza cuando la
  // velocidad tiene una parte a lo largo del campo. Con fuerzaModulo y fuerzaCarga del motor. Listas distintas.
  const CASOS_SENTIDO = [[1, 'arriba', 'entra'], [-1, 'arriba', 'sale'], [1, 'abajo', 'sale'], [-1, 'abajo', 'entra'],            // resuelto
    [1, 'derecha', 'sale'], [-1, 'derecha', 'sale'], [1, 'izquierda', 'entra'], [-1, 'izquierda', 'entra'], [1, 'izquierda', 'sale'], [-1, 'izquierda', 'sale'],
    [1, 'derecha', 'arriba'], [-1, 'derecha', 'arriba'], [1, 'derecha', 'abajo'], [-1, 'arriba', 'derecha'], [1, 'arriba', 'izquierda'], [-1, 'abajo', 'derecha']];
  const OPUESTO = { arriba: 'abajo', abajo: 'arriba', derecha: 'izquierda', izquierda: 'derecha', sale: 'entra', entra: 'sale' };
  const Hacia = s => HACIA[s][0].toUpperCase() + HACIA[s].slice(1);
  function casoCarga(tipo, r, resuelto) {
    const mN = v => `${f(v, 2)} mN`;
    if (tipo === 0) return elegir(() => {
      const q = r.de(resuelto ? [2, 5] : [3, 4, 6, 8]), v = r.de(resuelto ? [2e4, 5e4] : [1e4, 3e4, 4e4, 6e4]), B = r.de(resuelto ? [0.5] : [0.2, 0.4, 0.5]), th = r.de(resuelto ? [30, 53] : [30, 37, 53]);
      const m = M.fuerzaModulo(-q * 1e-6, v, B, th), bien = m.F * 1000, err = [m.errores.sinSeno * 1000, m.errores.conCoseno * 1000, -bien];
      return exacto(bien, 2) && lejos(bien, mN, ...err) && { tipo, q, v, B, th, sen: m.sen, bien, err };
    });
    if (tipo === 1) {
      const [signo, v, B] = r.de(resuelto ? CASOS_SENTIDO.slice(0, 4) : CASOS_SENTIDO.slice(4));
      return { tipo, signo, v, B, bien: sentidoF(signo, v, B), positiva: sentidoF(1, v, B) };
    }
    return elegir(() => {
      const [a, b] = r.de([[3, 4], [4, 3], [6, 8], [8, 6]]), e = r.de(resuelto ? [5] : [6, 7]), B = r.de(resuelto ? [0.5] : [0.1, 0.2, 0.4]);
      const vpar = a * 10 ** e, vperp = b * 10 ** e, m = M.fuerzaCarga(QE, { x: vpar, y: vperp, z: 0 }, { x: B, y: 0, z: 0 });
      const bien = m.modulo, err = [m.errores.sinSeno, QE * vpar * B, QE * (vpar + vperp) * B], nw = v => `${sci(v)} N`;
      if (b === 8 && B === 0.25) return null;
      return lejos(bien, nw, ...err) && { tipo, vpar, vperp, B, total: Math.hypot(vpar, vperp), bien, err };
    });
  }
  const QUIEN = s => (s > 0 ? 'Un protón' : 'Un electrón');
  const campoDice = B => (B === 'entra' ? 'entra en la pantalla' : B === 'sale' ? 'sale de la pantalla' : `apunta ${HACIA[B]}`);

  const fuerzaCarga = {
    id: 'fuerza-carga',
    titulo: 'Fuerza sobre una carga',
    pregunta: '¿Hacia dónde empuja un campo magnético a una carga que se mueve?',
    temas: ['Fuerza magnética sobre una carga'],
    pieza: 'fis-iman',
    aprendizaje: 'El campo empuja de costado a la carga que lo cruza; a lo largo del campo no hay fuerza, y de costado es máxima.',
    actividad: 'Cambiar el campo que cruza el haz de un televisor antiguo y ver dónde llega.',
    lee: {
      tarjetas: [
        { titulo: 'El televisor de tubo', texto: ['Los televisores antiguos tenían un tubo de vidrio sin aire. Al fondo, un cañón dispara electrones: partículas de carga negativa. Donde el haz de electrones toca la pantalla, se enciende un punto de luz.'], dibujo: teleSolo(false) },
        { titulo: 'El campo en el camino', texto: ['Unas bobinas, afuera del tubo, crean un campo magnético en una parte del camino. Las cruces dicen que el campo entra en la pantalla de tu celular; con puntos, que sale hacia ti. Es la misma señal que usaste para la corriente.'], dibujo: teleSolo(true) },
        { titulo: 'Qué mirar al jugar', texto: ['Cada electrón entra a la zona del campo con una velocidad, ', VVEC, ', de 2 × 10⁷ m/s. Cambia el tamaño del campo y su sentido. Mira hacia dónde se tuerce el haz y en qué lugar llega a la pantalla.'] },
      ],
    },
    ejemplos: EJEMPLOS_CARGA,
    juega: {
      pieza: 'fis-iman',
      consigna: 'El tubo de un televisor antiguo, de costado. El haz de electrones cruza la zona del campo.',
      mision: {
        texto: 'Haz que el haz llegue a la marca de arriba de la pantalla.',
        logrado: val => val.s === 1 && Math.abs(val.B - 0.6) < 1e-9,
        bien: 'Listo. La fuerza fue hacia arriba, y el campo no apunta hacia arriba: sale hacia ti.',
        pista: 'Primero elige el sentido del campo que tuerce el haz hacia arriba.',
      },
      voz: '¿El haz se va hacia donde apunta el campo?',
      leyenda: [
        { s: VVEC, t: 'velocidad de los electrones del haz' },
        { s: BV, t: 'campo magnético: cruces si entra, puntos si sale' },
        { s: FV, t: 'fuerza magnética sobre cada electrón' },
      ],
      controles: [
        { id: 'B', etiqueta: 'Tamaño del campo, B', color: 'c-i', min: 0.2, max: 1, paso: 0.2, inicio: 0.4, unidad: 'mT', decimales: 1 },
        { id: 's', etiqueta: 'Sentido del campo', opciones: [{ valor: -1, texto: 'Entra en la pantalla' }, { valor: 1, texto: 'Sale hacia ti' }], inicio: -1 },
      ],
      dibujo: val => teleFig(val.B, val.s === 1),
      lectura: val => [FF, ` = ${sci(fTV(val.B))} N, hacia ${hazTV(val.B, val.s === 1).sentido}: crece con `, BB],
      minimo: 3,
    },
    // Predice (23 dic 2026, auditoría del laboratorio): antes preguntaba por el campo a lo largo de la velocidad, y dos
    // mesas lo muestran y lo dicen («La mano derecha en 3D», reto 1; «Imanes, cables y cargas», θ = 0° y reto 4). Ahora
    // pregunta la misma regla (el campo empuja a una carga solo si se mueve y lo cruza) por el otro caso sin fuerza, que
    // ninguna mesa ni el juego tienen: en todos, la carga se mueve. Cuenta aparte: F = |q| · v · B · sen θ =
    // 1,6 × 10⁻¹⁹ · 0 · 6 × 10⁻⁴ · sen θ = 0 N, con cualquier ángulo.
    predice: {
      pregunta: 'Se apaga el cañón. Imagina que un electrón queda quieto en medio de la zona del campo, que sigue encendido y sale hacia ti. ¿Qué le hace el campo magnético a ese electrón?',
      datos: ['El campo mide 0,6 mT, como cuando el haz llegó a la marca de arriba', 'El electrón no se mueve: su rapidez es cero'],
      opciones: [
        { id: 'c', texto: 'Nada: sigue quieto, no recibe fuerza magnética', correcta: true },
        { id: 'campo', texto: 'Lo mueve hacia ti o hacia el fondo, a lo largo del campo', error: 'MG2',
          siFuera: 'Es cierto que el campo apunta hacia ti. Pero la fuerza magnética nunca va a lo largo del campo: va de costado. Y sobre una carga quieta ni siquiera hay fuerza.' },
        { id: 'igual', texto: 'Lo empuja hacia arriba, como al haz', error: 'MG-HAY',
          siFuera: 'Es cierto que el campo sigue ahí y mide lo mismo. Pero no basta con que haya campo: la carga tiene que moverse y cruzarlo, y este electrón está quieto.' },
        { id: 'costado', texto: 'Lo empuja hacia abajo: es una carga negativa', error: 'MG-MANO',
          siFuera: 'Es cierto que el signo de la carga voltea el sentido de la fuerza magnética. Pero primero tiene que haber fuerza, y para eso la carga debe moverse: este electrón está quieto.' },
      ],
      dibujo: teleQuieto(false),
      revelar: teleQuieto(true),
      coincide: 'Coincide: un campo magnético no empuja a una carga quieta. El electrón sigue donde estaba.',
    },
    mira: {
      haz: ['Usa la mano derecha', 'Mide la fuerza', 'Ponle 0,6 mT', 'Deja quieto al electrón'],
      pieza: 'fis-iman',
      datos: { pasos: [teleFig(0.6, true).datos, PALMA.datos, teleFig(0.6, true).datos, teleFig(0.6, true).datos, teleQuieto(true).datos] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Cuando el haz cruza el campo de costado, la fuerza no va hacia donde apunta el campo ni hacia adelante: es perpendicular a los dos. Por eso el haz se tuerce.' },
        { estado: { paso: 1 }, texto: 'Mano derecha abierta: el pulgar con la velocidad y los otros dedos con el campo. La palma empuja a una carga positiva. El electrón es negativo: su fuerza va al revés.' },
        { estado: { paso: 2 }, texto: 'El tamaño de la fuerza: la carga sin su signo, por la rapidez, por el campo y por el seno del ángulo θ entre la velocidad y el campo.', ecuacion: [FF, ' = |q| · ', VV, ' · ', BB, ' · sen θ'] },
        { estado: { paso: 3 }, texto: 'De costado, el ángulo es 90° y el seno vale 1: la fuerza es la mayor posible. Con 0,6 mT:', ecuacion: [FF, ' = 1,6 × ', pot(-19), ' · 2 × ', pot(7), ' · 6 × ', pot(-4), ' = 1,92 × ', pot(-15), ' N'] },
        { estado: { paso: 4 }, texto: 'El electrón quieto tiene rapidez cero: el producto da cero y no hay fuerza. Tampoco la hay si la carga avanza a lo largo del campo: el ángulo es 0° y su seno vale 0.', ecuacion: [FF, ' = |q| · 0 · ', BB, ' · sen θ = 0'] },
      ],
    },
    regla: {
      texto: 'Un campo magnético empuja a una carga solo si se mueve y lo cruza. La fuerza es perpendicular a la velocidad y al campo. Mano derecha abierta: pulgar con la velocidad, dedos con el campo, y la palma empuja a una carga positiva; a una negativa, al revés. Si la velocidad va a lo largo del campo, no hay fuerza.',
      ecuacion: [FF, ' = |q| · ', VV, ' · ', BB, ' · sen θ'],
      condicion: 'θ es el ángulo entre la velocidad y el campo; la carga va en culombios, la rapidez en m/s y el campo en teslas.',
      voz: 'La fuerza magnética siempre va de costado.',
      dibujo: PALMA,
    },
    mundo: {
      hecho: 'El campo de la Tierra desvía los rayos cósmicos',
      parrafos: [
        'Del espacio llegan sin parar partículas con carga eléctrica, casi todas positivas: los rayos cósmicos. En 1933, el físico Arthur Compton reunió medidas tomadas en decenas de lugares del planeta. Encontró que cerca del ecuador magnético llegan menos rayos cósmicos que en latitudes altas.',
        ['La razón es la fuerza magnética: cerca del ecuador, el campo de la Tierra es horizontal y las partículas que bajan lo cruzan de costado.',
          { linea: [FF, ' = |q| · ', VV, ' · ', BB, ' · sen θ'] },
          'Con un ángulo cercano a 90°, la fuerza es grande y aparta a muchas antes de que lleguen al suelo. Hacia los polos, en cambio, bajan casi a lo largo del campo.'],
      ],
      pregunta: {
        texto: 'Una partícula positiva baja en vertical hacia el ecuador. Allí el campo de la Tierra es horizontal y apunta al norte. ¿Hacia dónde la empuja la fuerza magnética?',
        opciones: [
          // En un mapa con el norte arriba: el este es la derecha y «bajar» es entrar en la pantalla.
          { id: 'c', texto: `Hacia el ${({ derecha: 'este', izquierda: 'oeste', arriba: 'norte', abajo: 'sur' })[sentidoF(1, 'entra', 'arriba')]}`, correcta: true },
          { id: 'campo', texto: 'Hacia el norte, siguiendo el campo', error: 'MG2',
            siFuera: 'Es cierto que el campo apunta al norte. Pero la fuerza magnética nunca sigue al campo: es perpendicular a él y a la velocidad.' },
          { id: 'mano', texto: `Hacia el ${({ derecha: 'oeste', izquierda: 'este' })[sentidoF(1, 'entra', 'arriba')]}`, error: 'MG-MANO',
            siFuera: 'Es cierto que la fuerza es perpendicular al campo y a la velocidad. Pero ese es el sentido para una carga negativa, o el de la mano izquierda: con la derecha sale al otro lado.' },
        ],
        porque: 'Pulgar hacia abajo, con la velocidad; dedos hacia el norte, con el campo. La palma queda mirando al este: hacia allí va la fuerza sobre una carga positiva.',
      },
      fuente: 'A. H. Compton, «A Geographic Study of Cosmic Rays», Physical Review 43, 387 (1933).',
    },
    resuelve: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm + 900), q = casoCarga(sm % 3, r, true), mN = v => `${f(v, 2)} mN`;
        if (q.tipo === 0) {
          return {
            enunciado: [`Una partícula con carga de −${f(q.q)} μC se mueve a ${sci(q.v)} m/s y forma ${q.th}° con un campo de ${f(q.B)} T. ¿Cuánto mide la fuerza magnética?`],
            datos: [D.fuerzaQ, D.theta, D.uC, q.th === 30 ? D.sen30 : D.tri37, D.mN],
            pasos: [
              { tipo: 'pide', texto: ['Piden el tamaño de la fuerza magnética, ', FF, '.'] },
              { tipo: 'datos', texto: `La carga, sin su signo, es ${f(q.q)} × 10⁻⁶ C; la rapidez, ${sci(q.v)} m/s; el campo, ${f(q.B)} T; el ángulo entre la velocidad y el campo, ${q.th}°.` },
              { tipo: 'regla', texto: 'La fuerza es la carga sin signo, por la rapidez, por el campo y por el seno del ángulo entre la velocidad y el campo.', ecuacion: [FF, ' = |q| · ', VV, ' · ', BB, ' · sen θ'] },
              { tipo: 'cuentas', texto: `El seno de ${q.th}° es ${f(q.sen)}. Se reemplaza:`, ecuacion: [FF, ` = ${f(q.q)} × `, pot(-6), ` · ${sci(q.v)} · ${f(q.B)} · ${f(q.sen)}`] },
              { tipo: 'cuentas', texto: 'Se multiplica y se pasa a milinewtons:', ecuacion: [FF, ' = ', pF(`${f(q.bien / 1000, 4)} N`), ' = ', pF(mN(q.bien))] },
              { tipo: 'sentido', texto: 'El signo de la carga no cambia el tamaño de la fuerza: solo le da vuelta a su sentido.' },
            ],
            respuesta: [FF, ' = ', pF(mN(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`${QUIEN(q.signo)} se mueve ${HACIA[q.v]} en un campo magnético que ${campoDice(q.B)}. ¿Hacia dónde va la fuerza magnética?`],
            datos: [D.palma, D.negativa],
            dibujo: cargaFig(q.signo, q.v, q.B),
            pasos: [
              { tipo: 'pide', texto: 'Piden el sentido de la fuerza magnética.' },
              { tipo: 'datos', texto: `La velocidad va ${HACIA[q.v]} y el campo ${campoDice(q.B)}. La carga es ${q.signo > 0 ? 'positiva' : 'negativa'}.` },
              { tipo: 'regla', texto: 'Mano derecha abierta: el pulgar con la velocidad, los demás dedos con el campo. La palma empuja a una carga positiva; a una negativa, al revés.' },
              { tipo: 'aplica', texto: `Con el pulgar ${HACIA[q.v]} y los dedos ${HACIA[q.B]}, la palma mira ${HACIA[q.positiva]}. ${q.signo > 0 ? 'El protón es positivo: hacia allí va la fuerza.' : 'El electrón es negativo: la fuerza va al revés.'}`, dibujo: cargaFig(q.signo, q.v, q.B, { F: true }) },
              { tipo: 'sentido', texto: 'La fuerza quedó de costado a la velocidad y al campo, como tiene que ser.' },
            ],
            respuesta: [FV, ' va ', pF(HACIA[q.bien])],
          };
        }
        return {
          enunciado: [`Un protón se mueve en un campo de ${f(q.B)} T. Su velocidad tiene una parte de ${sci(q.vpar)} m/s a lo largo del campo y otra de ${sci(q.vperp)} m/s perpendicular a él. ¿Cuánto mide la fuerza magnética?`],
          datos: [D.fuerzaQ, D.e, ['La parte de la velocidad perpendicular al campo es ', VV, ' · sen θ']],
          pasos: [
            { tipo: 'pide', texto: ['Piden el tamaño de la fuerza magnética, ', FF, '.'] },
            { tipo: 'datos', texto: `La carga del protón, 1,6 × 10⁻¹⁹ C; el campo, ${f(q.B)} T; y la velocidad en dos partes: ${sci(q.vpar)} m/s a lo largo del campo y ${sci(q.vperp)} m/s perpendicular.` },
            { tipo: 'regla', texto: 'La rapidez por el seno del ángulo es justo la parte de la velocidad perpendicular al campo. La parte a lo largo no recibe fuerza.', ecuacion: [FF, ' = |q| · ', VV, ' · sen θ · ', BB] },
            { tipo: 'cuentas', texto: 'Se usa solo la parte perpendicular:', ecuacion: [FF, ' = 1,6 × ', pot(-19), ` · ${sci(q.vperp)} · ${f(q.B)} = `, pF(`${sci(q.bien)} N`)] },
            { tipo: 'sentido', texto: `Menos que con la rapidez total, ${sci(q.total)} m/s: una parte del movimiento va a lo largo del campo y no cuenta.` },
          ],
          respuesta: [FF, ' = ', pF(`${sci(q.bien)} N`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm), q = casoCarga((sm + 1) % 3, r, false), mN = v => `${f(v, 2)} mN`;
        if (q.tipo === 0) {
          return {
            pregunta: [`Una partícula con carga de −${f(q.q)} μC se mueve a ${sci(q.v)} m/s y forma ${q.th}° con un campo de ${f(q.B)} T. ¿Cuánto mide la fuerza magnética?`],
            datos: [D.fuerzaQ, D.theta, D.uC, q.th === 30 ? 'sen 30° = 1/2; cos 30° ≈ 0,87' : D.tri37, D.mN],
            opciones: opciones(q.bien, [
              { id: 'sin-seno', valor: q.err[0], error: 'MG-SENO', siFuera: t => `Multiplicar la carga, la rapidez y el campo está bien, pero falta el seno de ${q.th}°: la velocidad no cruza el campo de costado. Sin el seno sale ${t}.` },
              { id: 'coseno', valor: q.err[1], error: 'MG3', siFuera: t => `Usar el ángulo está bien, pero va su seno, no su coseno: cuenta la parte de la velocidad que cruza el campo. Con el coseno sale ${t}.` },
              { id: 'signo', valor: q.err[2], error: 'MG-SIGNO', siFuera: t => `La cuenta está bien hecha, pero piden el tamaño de la fuerza, que no lleva signo: va la carga sin su signo. Con el signo sale ${t}.` },
            ], mN),
            solucion: { texto: `Con la carga sin signo y sen ${q.th}° = ${f(q.sen)}:`, ecuacion: [FF, ` = ${f(q.q)} × `, pot(-6), ` · ${sci(q.v)} · ${f(q.B)} · ${f(q.sen)} = `, pF(`${f(q.bien / 1000, 4)} N`), ' = ', pF(mN(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`${QUIEN(q.signo)} se mueve ${HACIA[q.v]} en un campo magnético que ${campoDice(q.B)}. ¿Hacia dónde va la fuerza magnética?`],
            datos: [D.palma, D.negativa],
            dibujo: cargaFig(q.signo, q.v, q.B),
            opciones: opciones(Hacia(q.bien), [
              { id: 'opuesto', texto: Hacia(OPUESTO[q.bien]), error: q.signo < 0 ? 'MG-SIGNO' : 'MG-MANO',
                siFuera: q.signo < 0 ? 'La palma está bien puesta: ese es el sentido para una carga positiva. Pero el electrón es negativo y su fuerza va al revés.' : 'Es cierto que la fuerza va en esa recta. Pero ese es el sentido para una carga negativa, o el de la mano izquierda: con la derecha, la palma mira al otro lado.' },
              { id: 'campo', texto: Hacia(q.B), error: 'MG2', siFuera: 'Es cierto que hacia allí apunta el campo. Pero la fuerza magnética nunca va a lo largo del campo: es perpendicular a él y a la velocidad.' },
              { id: 'velocidad', texto: Hacia(q.v), error: 'MG-V', siFuera: 'Es cierto que hacia allí se mueve la carga. Pero la fuerza magnética no empuja hacia adelante: es perpendicular a la velocidad y al campo.' },
            ]),
            solucion: { texto: `Pulgar ${HACIA[q.v]}, dedos ${HACIA[q.B]}: la palma mira ${HACIA[q.positiva]}. ${q.signo > 0 ? 'La carga es positiva: ese es el sentido.' : 'La carga es negativa: va al revés.'}`, ecuacion: [FV, ' va ', pF(HACIA[q.bien])] },
          };
        }
        const nw = v => `${sci(v)} N`;
        return {
          pregunta: [`Un protón se mueve en un campo de ${f(q.B)} T. Su velocidad tiene una parte de ${sci(q.vpar)} m/s a lo largo del campo y otra de ${sci(q.vperp)} m/s perpendicular a él. ¿Cuánto mide la fuerza magnética?`],
          datos: [D.fuerzaQ, D.e, ['La parte de la velocidad perpendicular al campo es ', VV, ' · sen θ']],
          opciones: opciones(nw(q.bien), [
            { id: 'total', texto: nw(q.err[0]), valor: q.err[0], error: 'MG-TOTALV', siFuera: t => `Usar la carga y el campo está bien, pero la rapidez total, ${sci(q.total)} m/s, incluye la parte que va a lo largo del campo, que no recibe fuerza. Con ella sale ${t}.` },
            { id: 'paralela', texto: nw(q.err[1]), valor: q.err[1], error: 'MG2', siFuera: t => `Separar la velocidad en dos partes está bien, pero la que recibe fuerza es la perpendicular al campo, no la que va a lo largo. Con esa sale ${t}.` },
            { id: 'suma', texto: nw(q.err[2]), valor: q.err[2], error: 'MG-SUMA', siFuera: t => `Mirar las dos partes está bien, pero no se suman: solo cuenta la perpendicular al campo. Sumadas sale ${t}.` },
          ]),
          solucion: { texto: 'Solo cuenta la parte perpendicular al campo:', ecuacion: [FF, ' = 1,6 × ', pot(-19), ` · ${sci(q.vperp)} · ${f(q.B)} = `, pF(nw(q.bien))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 5: carga que gira en el campo. Una ampolla de vidrio de laboratorio entre dos bobinas: los electrones salen del
  // cañón a 8,8 × 10⁶ m/s, siempre igual, y el campo de las bobinas cierra su camino en un círculo. Radio, período y
  // sentido de giro salen de movimientoCircular() y trayectoria(). Se reserva: duplicar la rapidez (Predice; MG-INV,
  // MG-CARRIL y MG-TPROP, hipótesis; el radio «inversamente proporcional» es el error que anota la clasificación de
  // San Marcos 2023-I).
  // =====================================================================================================================
  const VA = { x0: -16, x1: 16, y0: -11.3, y1: 11.3 };
  const V_AMP = 8.8e6;
  const giroAmp = (BmT, v = V_AMP) => M.movimientoCircular(-QE, ME, v, BmT * 1e-3);
  const rAmp = (BmT, v) => giroAmp(BmT, v).r * 100, tAmp = (BmT, v) => giroAmp(BmT, v).T * 1e9;     // cm y ns
  function orbita(BmT, sale, v = V_AMP) {
    const t = M.trayectoria(-QE, ME, { x: v, y: 0 }, (sale ? 1 : -1) * BmT * 1e-3, 0, { x: 0, y: 0 });
    return { c: [t.centro.x * 100, t.centro.y * 100], r: rAmp(BmT, v), giro: t.sentido === 'antihorario' ? 1 : -1 };
  }
  const AMPOLLA = [{ c: [0, 0], r: 10.9, grosor: 3.4 }, { c: [0, 0], r: 10.2, grosor: 1.5, relleno: 'tinta', op: 0.03 }];
  function ampollaFig(BmT, sale, o = {}) {
    const ob = orbita(BmT, sale), arriba = ob.c[1] > 0, otra = o.doble ? orbita(BmT, sale, 2 * V_AMP) : null;
    return FIG({ vista: VA, zonas: [{ x0: -7, x1: 7, y0: -7, y1: 7, sentido: sale ? 'sale' : 'entra', borde: false, paso: 3.5, huecos: [[1.75, 1.75], [-1.75, 1.75], [1.75, -1.75], [-1.75, -1.75]] }],
      circulos: [...AMPOLLA, { c: ob.c, r: ob.r, grosor: 1.9, punteada: !!otra, puntas: [{ ang: arriba ? 90 : 270, giro: ob.giro }] },
        ...(otra ? [{ c: otra.c, r: otra.r, grosor: 1.9, puntas: [{ ang: arriba ? 90 : 270, giro: otra.giro }] }] : [])],
      rects: [{ x: -0.7, y: 0, w: 1.2, h: 1, relleno: 'tinta', op: 0.5 }],
      contornos: o.sinRadio ? [] : [{ puntos: [ob.c, [ob.c[0] + ob.r, ob.c[1]]], grosor: 1.3, punteada: true }],
      flechas: [{ de: [0.3, 0], ang: 0, largo: 3, color: 'o', texto: 'v⃗', dy: arriba ? 15 : -7, dx: -6, ancla: 'middle' },
        ...(o.sinF ? [] : [{ de: [-1.4, arriba ? 0.5 : -0.5], ang: arriba ? 90 : 270, largo: 0.8 * BmT, color: 'h', texto: 'F⃗', dx: -8, dy: arriba ? 6 : 2, ancla: 'end' }])],
      textos: [{ x: -15.6, y: 10.2, t: 'bobina', ancla: 'start' }, { x: 15.6, y: 10.2, t: `campo B⃗: ${sale ? 'sale' : 'entra'}`, color: 'i', peso: 600, ancla: 'end' },
        ...(o.sinRadio || ob.r < 1.5 ? [] : [{ x: ob.c[0] + ob.r / 2, y: ob.c[1] + (arriba ? 0.9 : -0.9), t: 'r' }]),
        { x: -15.6, y: -10.3, t: o.abajoIzq || `r ≈ ${f(ob.r, 1)} cm`, ancla: 'start', peso: 600 }, { x: 15.6, y: -10.3, t: o.abajoDer || `T ≈ ${f(tAmp(BmT), 1)} ns`, ancla: 'end', peso: 600 }],
      alt: o.alt || `Una ampolla de vidrio entre dos bobinas: el haz de electrones sale del cañón hacia la derecha y cierra un círculo de ${f(ob.r, 1)} cm de radio, ${arriba ? 'por arriba' : 'por abajo'}; el campo ${sale ? 'sale de' : 'entra en'} la pantalla.` });
  }
  // Un ion que entra de costado a una zona de campo uniforme y describe media vuelta (los ejemplos).
  const mediaVuelta = (o = {}) => FIG({ vista: VT, zonas: [{ x0: -3, x1: 8, y0: -5.6, y1: 5.6, sentido: 'entra', paso: 2.2, huecos: [[-1.9, 2.24], [-1.9, 0], [-1.9, -2.24], [0.3, 0]] }],
    lineas: [{ puntos: [[-9, -3], [-3, -3]], grosor: 1.8 }, { puntos: Array.from({ length: 19 }, (_, k) => [-3 + 3 * Math.sin(k * Math.PI / 18), -3 * Math.cos(k * Math.PI / 18)]), grosor: 1.8, puntas: [0.5] }],
    puntos: [{ x: -7, y: -3, r: 7, signo: '+' }],
    flechas: [{ de: [-6.2, -3], ang: 0, largo: 2.4, color: 'o', texto: 'v⃗', dy: -8, dx: -8, ancla: 'middle' }],
    textos: [{ x: 2.5, y: 6.3, t: 'campo B⃗: entra', color: 'i', peso: 600 }, ...(o.textos || [])],
    alt: o.alt || 'Un ion positivo entra de costado a una zona donde el campo entra en la pantalla y describe media vuelta.' });

  // Ejemplos de la idea 5. Cuentas rehechas aparte en magnetismo.test.js: 3,2e-26·2e5/(1,6e-19·0,2); 12/2;
  // 2π·3,2e-26/(1,6e-19·0,1); 1/2e-6; 1,6e-19·0,5·0,1/3,2e-26; 2π·3,2e-26/(1,6e-19·π·1e-6); 10·2;
  // π·3,2e-26/(1,6e-19·0,2); 3,2e-26·5e5·0,8/(1,6e-19·0,5); 3,2e-19·0,5·1e-6; √(2·1,6e-19·400/3,2e-27) y su radio; 1/3.
  // El sentido de giro, con trayectoria() del motor. Letras de nivel 3: A, E, D, C, B.
  const EJEMPLOS_GIRO = [
    { nivel: 1, titulo: 'El radio del giro',
      figura: mediaVuelta({ textos: [{ x: -1.6, y: 0, t: 'r = ?', peso: 600 }] }),
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C entra a 2 × 10⁵ m/s, perpendicular a un campo uniforme de 0,2 T. ¿Con qué radio gira?'],
      datos: [D.radio],
      solucion: [{ texto: 'Todo está en unidades del SI: se reemplaza.', ecuacion: ['r = ', frac(['3,2 × ', pot(-26), ' · 2 × ', pot(5)], ['1,6 × ', pot(-19), ' · 0,2']), ' = ', neg('0,2 m')] }],
      respuesta: ['r = ', neg('0,2 m'), ', o 20 cm'] },
    { nivel: 1, titulo: 'Con el doble de campo',
      enunciado: ['Un ion gira con un radio de 12 cm en un campo uniforme. Si el campo se duplica y el ion conserva su rapidez, ¿con qué radio gira?'],
      datos: [D.radio],
      solucion: [{ texto: 'El campo está abajo en la fórmula: si se duplica, el radio baja a la mitad.', ecuacion: ['r = ', frac('12', '2'), ' = ', neg('6 cm')] }],
      respuesta: ['r = ', neg('6 cm')] },
    { nivel: 1, titulo: 'El tiempo de una vuelta',
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C gira en un campo uniforme de 0,1 T. ¿Cuánto tarda en dar una vuelta?'],
      datos: [D.periodo],
      solucion: [{ texto: 'No hace falta la rapidez: el período no depende de ella.', ecuacion: ['T = ', frac(['2π · 3,2 × ', pot(-26)], ['1,6 × ', pot(-19), ' · 0,1']), ' = ', neg('4π × 10⁻⁶ s')] },
        { texto: 'Con π ≈ 3,14, son unas 12,6 millonésimas de segundo.' }],
      respuesta: ['T = ', neg('4π × 10⁻⁶ s'), ' ≈ 12,6 μs'] },
    { nivel: 1, titulo: 'Vueltas por segundo',
      enunciado: ['Una partícula tarda 2 × 10⁻⁶ s en dar cada vuelta dentro de un campo. ¿Cuántas vueltas da en un segundo?'],
      datos: [D.frecuencia],
      solucion: [{ texto: 'La frecuencia es uno entre el período:', ecuacion: ['f = ', frac('1', ['2 × ', pot(-6)]), ' = ', neg('5 × 10⁵ Hz')] }],
      respuesta: ['f = ', neg('500 000 vueltas por segundo')] },
    { nivel: 1, titulo: 'La rapidez después de girar',
      enunciado: ['Un protón entra a 3 × 10⁵ m/s, perpendicular a un campo uniforme, y da media vuelta. ¿Con qué rapidez sale?'],
      datos: ['La fuerza magnética es siempre perpendicular a la velocidad', 'Una fuerza perpendicular a la velocidad cambia su dirección, no su tamaño'],
      solucion: [{ texto: 'La fuerza magnética nunca empuja hacia adelante ni hacia atrás: solo hace doblar. La rapidez no cambia.' }],
      respuesta: [VV, ' = ', pV('3 × 10⁵ m/s'), ', la misma'] },
    { nivel: 2, titulo: 'La rapidez desde el radio',
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C gira con un radio de 10 cm en un campo uniforme de 0,5 T. ¿Con qué rapidez se mueve?'],
      datos: [D.radio, D.cm],
      solucion: [
        { texto: 'Se despeja la rapidez; el radio va en metros: 0,1 m.', ecuacion: [VV, ' = ', frac(['|q| · ', BB, ' · r'], 'm')] },
        { texto: 'Se reemplaza:', ecuacion: [VV, ' = ', frac(['1,6 × ', pot(-19), ' · 0,5 · 0,1'], ['3,2 × ', pot(-26)]), ' = ', pV('2,5 × 10⁵ m/s')] },
      ],
      respuesta: [VV, ' = ', pV('2,5 × 10⁵ m/s')] },
    { nivel: 2, titulo: 'El campo desde el período',
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C da una vuelta cada π × 10⁻⁶ s. ¿Cuánto mide el campo uniforme en que gira?'],
      datos: [D.periodo],
      solucion: [
        { texto: 'Se despeja el campo:', ecuacion: [BB, ' = ', frac('2π · m', '|q| · T')] },
        { texto: 'Los π se cancelan:', ecuacion: [BB, ' = ', frac(['2π · 3,2 × ', pot(-26)], ['1,6 × ', pot(-19), ' · π × ', pot(-6)]), ' = ', pB('0,4 T')] },
      ],
      respuesta: [BB, ' = ', pB('0,4 T')] },
    { nivel: 2, titulo: 'Dos iones de distinta masa',
      enunciado: ['Dos iones con la misma carga entran con la misma rapidez a un campo uniforme. El primero gira con un radio de 10 cm. El segundo tiene el doble de masa. ¿Con qué radio gira el segundo?'],
      datos: [D.radio],
      solucion: [
        { texto: 'La carga, la rapidez y el campo son los mismos: solo cambia la masa, que está arriba en la fórmula.' },
        { texto: 'Con el doble de masa, el doble de radio:', ecuacion: ['r = 10 · 2 = ', neg('20 cm')] },
      ],
      respuesta: ['r = ', neg('20 cm'), ': el más pesado dobla menos'] },
    { nivel: 2, titulo: 'Media vuelta',
      figura: mediaVuelta(),
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C entra de costado a un campo uniforme de 0,2 T, da media vuelta y sale. ¿Cuánto tiempo pasa dentro del campo?'],
      datos: [D.periodo],
      solucion: [
        { texto: 'Una vuelta entera tarda un período:', ecuacion: ['T = ', frac(['2π · 3,2 × ', pot(-26)], ['1,6 × ', pot(-19), ' · 0,2']), ' = 2π × ', pot(-6), ' s'] },
        { texto: 'Media vuelta tarda la mitad.' },
      ],
      respuesta: ['t = ', neg('π × 10⁻⁶ s'), ' ≈ 3,14 μs'] },
    { nivel: 2, titulo: 'Hacia qué lado gira',
      figura: cargaFig(-1, 'derecha', 'entra'),
      enunciado: ['Un electrón entra hacia la derecha en un campo uniforme que entra en la pantalla. ¿Gira en sentido horario o antihorario?'],
      datos: [D.palma, D.negativa],
      solucion: [
        { texto: 'Para una carga positiva, la palma mira hacia arriba. El electrón es negativo: su fuerza va hacia abajo.' },
        { texto: 'Va hacia la derecha y dobla hacia abajo: gira como las agujas del reloj.' },
      ],
      respuesta: [`Gira en sentido ${M.trayectoria(-QE, ME, { x: 1, y: 0 }, -1, 0).sentido}`] },
    { nivel: 3, titulo: 'Entrada inclinada',
      enunciado: ['Un ion de 3,2 × 10⁻²⁶ kg y carga 1,6 × 10⁻¹⁹ C entra a 5 × 10⁵ m/s en un campo uniforme de 0,5 T, formando 53° con él. ¿Qué radio tiene la hélice que describe?'],
      alternativas: ['16 cm', '20 cm', '12 cm', '25 cm', '32 cm'],
      datos: [D.radio, D.perp, D.tri37, D.cm],
      solucion: [
        { texto: 'Gira con la parte de su velocidad perpendicular al campo: 5 × 10⁵ por sen 53°, que da 4 × 10⁵ m/s.', ecuacion: ['r = ', frac(['3,2 × ', pot(-26), ' · 4 × ', pot(5)], ['1,6 × ', pot(-19), ' · 0,5']), ' = 0,16 m'] },
        { texto: '20 cm usa la rapidez total; 12 cm usa el coseno; 25 cm divide entre el seno en vez de multiplicar; 32 cm es el diámetro.' },
      ],
      respuesta: [neg('A'), ', 16 cm'] },
    { nivel: 3, titulo: 'La masa desde las vueltas',
      enunciado: ['Una partícula de carga 3,2 × 10⁻¹⁹ C gira en un campo uniforme de 0,5 T y da 1000 vueltas en 2π × 10⁻³ s. ¿Cuál es su masa?'],
      alternativas: ['1,6 × 10⁻²² kg', '3,2 × 10⁻²⁵ kg', 'unos 10⁻²⁴ kg', '8 × 10⁻²⁶ kg', '1,6 × 10⁻²⁵ kg'],
      datos: [D.periodo],
      solucion: [
        { texto: 'Cada vuelta tarda la milésima parte: el período es 2π × 10⁻⁶ s. Se despeja la masa.', ecuacion: ['m = ', frac(['|q| · ', BB, ' · T'], '2π'), ' = ', frac(['3,2 × ', pot(-19), ' · 0,5 · 2π × ', pot(-6)], '2π'), ' = ', neg('1,6 × 10⁻²⁵ kg')] },
        { texto: '1,6 × 10⁻²² kg usa el tiempo de las 1000 vueltas como período; 3,2 × 10⁻²⁵ kg olvida el campo; unos 10⁻²⁴ kg no divide entre 2π; 8 × 10⁻²⁶ kg usa media vuelta.' },
      ],
      respuesta: [neg('E'), ', 1,6 × 10⁻²⁵ kg'] },
    { nivel: 3, titulo: 'Acelerada por un voltaje',
      enunciado: ['Una partícula de 3,2 × 10⁻²⁷ kg y carga 1,6 × 10⁻¹⁹ C parte del reposo, es acelerada por un voltaje de 400 V y entra perpendicular a un campo uniforme de 0,02 T. ¿Con qué radio gira?'],
      alternativas: ['unos 14,1 cm', '40 cm', '0,2 cm', '20 cm', 'unos 28,3 cm'],
      datos: [D.radio, ['Energía que gana al cruzar el voltaje: |q| · voltaje = ', frac('1', '2'), ' · m · ', { sup: [VV, '2'] }], D.cm],
      solucion: [
        { texto: 'Primero, la rapidez con que entra:', ecuacion: [VV, ' = ', { raiz: [frac(['2 · 1,6 × ', pot(-19), ' · 400'], ['3,2 × ', pot(-27)])] }, ' = 2 × ', pot(5), ' m/s'] },
        { texto: 'Después, el radio:', ecuacion: ['r = ', frac(['3,2 × ', pot(-27), ' · 2 × ', pot(5)], ['1,6 × ', pot(-19), ' · 0,02']), ' = 0,2 m'] },
        { texto: 'Unos 14,1 cm olvida el 2 de la energía; 40 cm es el diámetro; 0,2 cm deja los metros sin convertir; unos 28,3 cm pone un 4 en lugar del 2.' },
      ],
      respuesta: [neg('D'), ', 20 cm'] },
    { nivel: 3, titulo: 'Razón de radios',
      enunciado: ['Dos iones idénticos entran perpendiculares al mismo campo uniforme. El segundo entra con el triple de rapidez que el primero. ¿Cuánto vale la razón entre el radio del primero y el radio del segundo?'],
      alternativas: ['3', '1', '1/3', '9', '1/9'],
      datos: [D.radio],
      solucion: [
        { texto: 'Con la misma masa, carga y campo, el radio es proporcional a la rapidez: el segundo gira con el triple de radio.' },
        { texto: '3 supone que el más rápido gira más cerrado; 1 supone que el campo fija el radio; 9 y 1/9 elevan la rapidez al cuadrado.' },
      ],
      respuesta: [neg('C'), ', 1/3'] },
    { nivel: 3, titulo: 'Tres afirmaciones sobre el giro',
      enunciado: ['Una carga gira en un campo uniforme. I. La fuerza magnética no cambia su rapidez. II. Tras 100 vueltas tiene más energía cinética. III. Con el doble de rapidez, tardaría el doble en cada vuelta. ¿Cuáles son verdaderas?'],
      alternativas: ['I y II', 'Solo I', 'Solo III', 'I y III', 'Ninguna'],
      datos: [D.periodo, 'La fuerza magnética es siempre perpendicular a la velocidad'],
      solucion: [
        { texto: 'I es verdadera: la fuerza solo hace doblar. II es falsa: con la misma rapidez, la misma energía cinética. III es falsa: el período no depende de la rapidez.' },
        { texto: '«I y II» supone que el campo da energía; «Solo III» e «I y III» suponen que más rápido tarda más; «Ninguna» niega la primera.' },
      ],
      respuesta: [neg('B'), ', solo I'] },
  ];

  // Así se resuelve y Ahora tú: el radio de un ion igual que entra con otra rapidez; el período de un ion; el radio de la
  // hélice de una entrada inclinada. Con movimientoCircular del motor. Listas distintas para cada momento.
  function casoGiro(tipo, r, resuelto) {
    const cm = v => `${f(v, 2)} cm`;
    if (tipo === 0) return elegir(() => {
      const r1 = r.de(resuelto ? [6, 10] : [4, 8, 12, 16]), k = r.de(resuelto ? [2, 3] : [2, 4, 0.5, 1.5]), v1 = r.de(resuelto ? [2e5] : [1e5, 4e5, 6e5]);
      // Un ion cuya masa da justo ese primer radio en un campo de 0,5 T; el segundo radio lo calcula el motor.
      const m = QE * 0.5 * (r1 / 100) / v1, bien = M.movimientoCircular(QE, m, k * v1, 0.5).r * 100, err = [r1 / k, r1, r1 * k * k];
      return lejos(bien, cm, ...err) && { tipo, r1, k, v1, v2: k * v1, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const m = r.de(resuelto ? [3.2e-26, 6.4e-26] : [1.6e-26, 4.8e-26, 8e-27, 3.2e-26]), q = r.de(resuelto ? [1.6e-19] : [1.6e-19, 3.2e-19]), B = r.de(resuelto ? [0.4, 0.8] : [0.2, 0.5, 1]);
      const k = M.movimientoCircular(q, m, 1e5, B).Tpi * 1e6;                       // el período es k · π microsegundos
      if (m === 3.2e-26 && q === 1.6e-19 && (B === 0.1 || B === 0.2)) return null;  // los de los ejemplos 3 y 9
      return exacto(k, 3) && { tipo, m, q, B, k, err: [k / 2, k / 2, 2 * k] };
    });
    return elegir(() => {
      const m = r.de(resuelto ? [3.2e-26] : [1.6e-26, 6.4e-26, 3.2e-26]), v = r.de(resuelto ? [2e5, 1e6] : [5e5, 2.5e5, 1e5]), B = r.de(resuelto ? [0.2] : [0.5, 0.25, 0.1]), th = r.de(resuelto ? [37, 30] : [37, 53, 30]);
      const g = M.movimientoCircular(QE, m, v, B, th), recto = M.movimientoCircular(QE, m, v, B).r * 100, bien = g.r * 100;
      const err = [recto, recto * Math.abs(M.cosGrados(th)), recto * recto / bien];
      if (m === 3.2e-26 && v === 5e5 && B === 0.5 && th === 53) return null;       // el del ejemplo 11
      return exacto(bien, 2) && lejos(bien, cm, ...err) && { tipo, m, v, B, th, vperp: g.vPerp, bien, err };
    });
  }

  const orbitaIdea = {
    id: 'orbita',
    titulo: 'Carga que gira en el campo',
    pregunta: '¿Qué camino sigue una carga que entra de costado a un campo?',
    temas: ['Fuerza magnética sobre una carga'],
    pieza: 'fis-iman',
    aprendizaje: 'La fuerza magnética curva sin cambiar la rapidez: r = m · v / (|q| · B); el período, 2π · m / (|q| · B), no depende de la rapidez.',
    actividad: 'Cambiar el campo que curva un haz de electrones y medir el círculo que forma.',
    lee: {
      tarjetas: [
        { titulo: 'La ampolla de vidrio', texto: ['En un laboratorio, una ampolla de vidrio con muy poco gas deja ver el camino de un haz de electrones: el gas brilla por donde pasan. Dos bobinas, una delante y otra detrás, crean un campo magnético parejo en toda la ampolla: un campo uniforme.'],
          dibujo: ampollaFig(1, true, { sinF: true, sinRadio: true, abajoIzq: 'ampolla de vidrio', abajoDer: 'haz de electrones', alt: 'Una ampolla de vidrio redonda, rodeada por una bobina: adentro, el haz de electrones sale de un cañón y cierra un círculo.' }) },
        { titulo: 'Radio y período', texto: ['Si el haz se cierra en un círculo, su radio se escribe r. El tiempo de una vuelta completa es el período y se escribe T. Ojo: junto a un número, T es la unidad tesla; sola, aquí es el período.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Los electrones salen del cañón siempre con la misma rapidez: unos 8,8 × 10⁶ m/s. Cambia el campo de las bobinas y mira el radio del círculo y cuánto tarda cada vuelta. El tiempo va en nanosegundos (ns): milmillonésimas de segundo.'] },
      ],
    },
    ejemplos: EJEMPLOS_GIRO,
    juega: {
      pieza: 'fis-iman',
      consigna: 'Una ampolla de vidrio entre dos bobinas. El haz de electrones sale del cañón y el campo lo curva.',
      mision: {
        texto: 'Cierra el círculo hasta que su radio mida unos 2,5 cm.',
        logrado: val => val.B === 2,
        bien: 'Listo: unos 2,5 cm con 2 mT. La fuerza apunta siempre al centro del círculo.',
        pista: 'Sube el campo de a poco y mira el radio.',
      },
      voz: '¿Qué le pasa al círculo cuando el campo crece?',
      leyenda: [
        { s: 'r', t: 'radio del círculo que hace el haz' },
        { s: 'T', t: 'período: el tiempo de una vuelta' },
        { s: VVEC, t: 'velocidad de los electrones al salir' },
        { s: FV, t: 'fuerza magnética: apunta al centro' },
      ],
      controles: [
        { id: 'B', etiqueta: 'Tamaño del campo, B', color: 'c-i', min: 1, max: 5, paso: 0.5, inicio: 1, unidad: 'mT', decimales: 1 },
        { id: 's', etiqueta: 'Sentido del campo', opciones: [{ valor: 1, texto: 'Sale hacia ti' }, { valor: -1, texto: 'Entra en la pantalla' }], inicio: 1 },
      ],
      dibujo: val => ampollaFig(val.B, val.s === 1),
      lectura: val => [`r ≈ ${f(rAmp(val.B), 1)} cm, T ≈ ${f(tAmp(val.B), 1)} ns: bajan si `, BB, ' sube'],
      minimo: 3,
    },
    predice: {
      pregunta: 'Con el campo en 2 mT, el cañón se ajusta para que los electrones salgan con el doble de rapidez. ¿Cómo es la nueva vuelta?',
      datos: ['El campo sigue en 2 mT', 'La masa y la carga del electrón no cambian'],
      opciones: [
        { id: 'c', texto: 'El doble de radio y el mismo tiempo por vuelta', correcta: true },
        { id: 'inversa', texto: 'La mitad de radio: la fuerza magnética es el doble', error: 'MG-INV',
          siFuera: 'Es cierto que con el doble de rapidez la fuerza magnética se duplica. Pero doblar a un electrón más rápido pide cuatro veces más fuerza: no alcanza, y la curva se abre.' },
        { id: 'carril', texto: 'El mismo radio, en la mitad del tiempo', error: 'MG-CARRIL',
          siFuera: 'Es cierto que el electrón va más rápido. Pero el campo no fija un carril: un electrón más rápido es más difícil de doblar, y su círculo se agranda.' },
        { id: 'tiempo', texto: 'El doble de radio y el doble de tiempo por vuelta', error: 'MG-TPROP',
          siFuera: 'Es cierto que el círculo es el doble de grande. Pero el electrón también va al doble de rapidez: recorre el doble de camino en el mismo tiempo.' },
      ],
      dibujo: ampollaFig(2, true, { sinF: true }),
      revelar: ampollaFig(2, true, { sinF: true, sinRadio: true, doble: true, abajoIzq: `r: de ${f(rAmp(2), 1)} cm a ${f(rAmp(2, 2 * V_AMP), 1)} cm`, abajoDer: `T ≈ ${f(tAmp(2, 2 * V_AMP), 1)} ns, igual`,
        alt: 'La ampolla con dos círculos: punteado, el de antes; entero, el de los electrones con el doble de rapidez, que tiene el doble de radio.' }),
      coincide: 'Coincide: con el doble de rapidez, el círculo tiene el doble de radio y cada vuelta tarda lo mismo.',
    },
    mira: {
      haz: ['Busca qué lo hace girar', 'Duplica la rapidez', 'Mide el tiempo de una vuelta', 'Ponle 2 mT'],
      pieza: 'fis-iman',
      datos: { pasos: [ampollaFig(2, true).datos, ampollaFig(2, true).datos, ampollaFig(2, true, { sinF: true, sinRadio: true, doble: true, abajoIzq: `r: de ${f(rAmp(2), 1)} cm a ${f(rAmp(2, 2 * V_AMP), 1)} cm`, abajoDer: `T ≈ ${f(tAmp(2, 2 * V_AMP), 1)} ns, igual` }).datos,
        ampollaFig(2, true, { sinF: true, sinRadio: true, doble: true, abajoIzq: `r: de ${f(rAmp(2), 1)} cm a ${f(rAmp(2, 2 * V_AMP), 1)} cm`, abajoDer: `T ≈ ${f(tAmp(2, 2 * V_AMP), 1)} ns, igual` }).datos, ampollaFig(2, true).datos] },
      pasos: [
        { estado: { paso: 0 }, texto: 'La fuerza magnética va siempre de costado a la velocidad: no frena ni acelera al electrón, solo lo hace doblar. Por eso gira con rapidez constante.' },
        { estado: { paso: 1 }, texto: 'Esa fuerza es justo la que hace falta para girar en círculo: la masa por la rapidez al cuadrado, entre el radio.', ecuacion: ['|q| · ', VV, ' · ', BB, ' = ', frac(['m · ', { sup: [VV, '2'] }], 'r')] },
        { estado: { paso: 2 }, texto: 'Al despejar el radio queda una sola rapidez arriba: con el doble de rapidez, el doble de radio.', ecuacion: ['r = ', frac(['m · ', VV], ['|q| · ', BB])] },
        { estado: { paso: 3 }, texto: 'El período es el largo de la vuelta entre la rapidez. La rapidez se cancela: el doble de camino, al doble de rapidez, tarda lo mismo.', ecuacion: ['T = ', frac('2π · r', VV), ' = ', frac('2π · m', ['|q| · ', BB])] },
        { estado: { paso: 4 }, texto: 'Con 2 mT, el electrón da cada vuelta en unos 17,9 ns, salga con la rapidez que salga.', ecuacion: ['T = ', frac(['2π · 9,1 × ', pot(-31)], ['1,6 × ', pot(-19), ' · 2 × ', pot(-3)]), ' ≈ 1,79 × ', pot(-8), ' s'] },
      ],
    },
    regla: {
      texto: 'Una carga que entra perpendicular a un campo uniforme gira en círculo con rapidez constante: la fuerza magnética solo la hace doblar. El radio crece con la masa y la rapidez; baja con la carga y el campo. El período no depende de la rapidez. Si entra inclinada, gira con la parte perpendicular de su velocidad y avanza en hélice.',
      ecuacion: ['r = ', frac(['m · ', VV], ['|q| · ', BB]), SEP, 'T = ', frac('2π · m', ['|q| · ', BB])],
      condicion: 'el campo es uniforme, la velocidad entra perpendicular a él y no actúa otra fuerza; todo va en kilogramos, culombios, m/s y teslas.',
      voz: 'Más rápido, círculo más grande; el tiempo de la vuelta, igual.',
      dibujo: ampollaFig(2, true),
    },
    mundo: {
      hecho: 'Las auroras se encienden cerca de los polos',
      parrafos: [
        'Las auroras son cortinas de luz verde y roja en el cielo de la noche. Aparecen cuando electrones muy rápidos chocan con el aire, a más de 80 km de altura. Se ven en un anillo alrededor de cada polo magnético y casi nunca desde el Perú.',
        'La razón está en cómo se mueve una carga dentro del campo de la Tierra. La parte de su velocidad que cruza el campo la hace girar, y la parte que va a lo largo del campo no recibe fuerza. Así avanza enroscada en una línea de campo, y esas líneas bajan al suelo cerca de los polos.',
      ],
      pregunta: {
        texto: 'Un electrón entra al campo de la Tierra con casi toda su velocidad a lo largo de una línea de campo y una parte pequeña perpendicular a ella. ¿Qué camino sigue?',
        opciones: [
          { id: 'c', texto: 'Una hélice angosta alrededor de la línea', correcta: true },
          { id: 'circulo', texto: 'Un círculo cerrado, sin avanzar', error: 'MG-CIRCULO',
            siFuera: 'Es cierto que la parte perpendicular de la velocidad lo hace girar. Pero la parte que va a lo largo del campo no recibe fuerza y sigue igual: mientras gira, avanza.' },
          { id: 'recta', texto: 'Una recta que cruza las líneas de campo', error: 'MG-RECTA',
            siFuera: 'Es cierto que a lo largo del campo no hay fuerza. Pero su velocidad tiene una parte perpendicular, y esa parte sí recibe fuerza: lo hace girar alrededor de la línea.' },
        ],
        porque: 'El radio del giro sale de la parte perpendicular de la velocidad, que es pequeña: el círculo es chico. La parte a lo largo del campo lo hace avanzar. Juntas dan una hélice angosta.',
      },
      fuente: 'NOAA, Space Weather Prediction Center, «Aurora» (electrones guiados por las líneas del campo; óvalo auroral).',
    },
    resuelve: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm + 900), q = casoGiro(sm % 3, r, true), cm = v => `${f(v, 2)} cm`;
        if (q.tipo === 0) {
          return {
            enunciado: [`Dos iones iguales entran perpendiculares al mismo campo uniforme. El primero entra a ${sci(q.v1)} m/s y gira con un radio de ${f(q.r1)} cm. El segundo entra a ${sci(q.v2)} m/s. ¿Con qué radio gira el segundo?`],
            datos: [D.radio],
            pasos: [
              { tipo: 'pide', texto: 'Piden el radio con que gira el segundo ion.' },
              { tipo: 'datos', texto: `El primero: ${sci(q.v1)} m/s y ${f(q.r1)} cm. El segundo: ${sci(q.v2)} m/s. La masa, la carga y el campo son los mismos.` },
              { tipo: 'regla', texto: 'En la fórmula del radio, la rapidez está arriba: con la misma masa, carga y campo, el radio es proporcional a la rapidez.', ecuacion: ['r = ', frac(['m · ', VV], ['|q| · ', BB])] },
              { tipo: 'cuentas', texto: `La rapidez se multiplica por ${f(q.k)}; el radio, también:`, ecuacion: [`r = ${f(q.r1)} · ${f(q.k)} = `, neg(cm(q.bien))] },
              { tipo: 'sentido', texto: 'El más rápido es más difícil de doblar: su círculo es más abierto.' },
            ],
            respuesta: ['r = ', neg(cm(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un ion de ${sci(q.m)} kg y carga ${sci(q.q)} C gira en un campo uniforme de ${f(q.B)} T, perpendicular a su velocidad. ¿Cuánto tarda en dar una vuelta?`],
            datos: [D.periodo, '1 s = 1 000 000 μs'],
            pasos: [
              { tipo: 'pide', texto: 'Piden el período T: el tiempo de una vuelta.' },
              { tipo: 'datos', texto: `La masa, ${sci(q.m)} kg; la carga, ${sci(q.q)} C; el campo, ${f(q.B)} T. No dan la rapidez, y no hace falta.` },
              { tipo: 'regla', texto: 'El período depende de la masa, la carga y el campo, y no de la rapidez. Arriba lleva 2π.', ecuacion: ['T = ', frac('2π · m', ['|q| · ', BB])] },
              { tipo: 'cuentas', texto: 'Se reemplaza y se deja el π en el resultado:', ecuacion: ['T = ', frac(`2π · ${sci(q.m)}`, `${sci(q.q)} · ${f(q.B)}`), ' = ', neg(`${piSci(q.k * 1e-6)} s`)] },
              { tipo: 'sentido', texto: `Son ${conPi(q.k, 'μs')}, unos ${f(q.k * Math.PI, 2)} millonésimas de segundo: cientos de miles de vueltas cada segundo.` },
            ],
            respuesta: ['T = ', neg(conPi(q.k, 'μs'))],
          };
        }
        return {
          enunciado: [`Un ion de ${sci(q.m)} kg y carga 1,6 × 10⁻¹⁹ C entra a ${sci(q.v)} m/s en un campo uniforme de ${f(q.B)} T, formando ${q.th}° con él. ¿Qué radio tiene la hélice que describe?`],
          datos: [D.radio, D.perp, q.th === 30 ? D.sen30 : D.tri37, D.cm],
          pasos: [
            { tipo: 'pide', texto: 'Piden el radio de la hélice.' },
            { tipo: 'datos', texto: `La masa, ${sci(q.m)} kg; la carga, 1,6 × 10⁻¹⁹ C; la rapidez, ${sci(q.v)} m/s, a ${q.th}° del campo de ${f(q.B)} T.` },
            { tipo: 'regla', texto: 'La entrada es inclinada: gira solo con la parte de la velocidad perpendicular al campo, la rapidez por el seno del ángulo. La otra parte la hace avanzar.', ecuacion: ['r = ', frac(['m · ', VV, ' · sen θ'], ['|q| · ', BB])] },
            { tipo: 'cuentas', texto: `La parte perpendicular es ${sci(q.vperp)} m/s:`, ecuacion: ['r = ', frac(`${sci(q.m)} · ${sci(q.vperp)}`, `1,6 × 10⁻¹⁹ · ${f(q.B)}`), ` = ${f(q.bien / 100, 4)} m = `, neg(cm(q.bien))] },
            { tipo: 'sentido', texto: `Menos que los ${cm(q.err[0])} que daría la rapidez entera: solo una parte de la velocidad cruza el campo.` },
          ],
          respuesta: ['r = ', neg(cm(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm), q = casoGiro((sm + 1) % 3, r, false), cm = v => `${f(v, 2)} cm`;
        if (q.tipo === 0) {
          return {
            pregunta: [`Dos iones iguales entran perpendiculares al mismo campo uniforme. El primero entra a ${sci(q.v1)} m/s y gira con un radio de ${f(q.r1)} cm. El segundo entra a ${sci(q.v2)} m/s. ¿Con qué radio gira el segundo?`],
            datos: [D.radio],
            opciones: opciones(q.bien, [
              { id: 'inversa', valor: q.err[0], error: 'MG-INV', siFuera: t => `Comparar las dos rapideces está bien, pero el radio crece con la rapidez, no baja: el más rápido es más difícil de doblar. Al revés sale ${t}.` },
              { id: 'carril', valor: q.err[1], error: 'MG-CARRIL', siFuera: t => `Es cierto que el campo es el mismo. Pero el campo no fija el radio: también cuenta la rapidez. ${t} es el radio del primero.` },
              { id: 'cuadrado', valor: q.err[2], error: 'MG-CUAD', siFuera: t => `Es cierto que el radio crece con la rapidez. Pero crece en la misma proporción, no con su cuadrado: en la fórmula hay una sola rapidez. Con el cuadrado sale ${t}.` },
            ], cm),
            solucion: { texto: `La rapidez se multiplica por ${f(q.k)}; el radio, también:`, ecuacion: [`r = ${f(q.r1)} · ${f(q.k)} = `, neg(cm(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un ion de ${sci(q.m)} kg y carga ${sci(q.q)} C gira en un campo uniforme de ${f(q.B)} T, perpendicular a su velocidad. ¿Cuánto tarda en dar una vuelta?`],
            datos: [D.periodo, '1 s = 1 000 000 μs'],
            opciones: opciones(conPi(q.k, 'μs'), [
              { id: 'sin2pi', texto: `${f(q.k / 2, 3)} μs`, valor: q.k / 2, error: 'MG-OMEGA', siFuera: t => `Dividir la masa entre la carga y el campo está bien, pero falta el 2π de la vuelta completa. Sin él sale ${t}.` },
              { id: 'media', texto: conPi(q.k / 2, 'μs'), valor: q.k * Math.PI / 2, error: 'MG-MEDIA', siFuera: t => `Usar la masa, la carga y el campo está bien, pero arriba va 2π, no π. Con π sale ${t}, el tiempo de media vuelta.` },
              { id: 'doble', texto: conPi(2 * q.k, 'μs'), valor: 2 * q.k * Math.PI, error: 'MG-DIAM', siFuera: t => `Usar la masa, la carga y el campo está bien, pero arriba va 2π, no 4π. Con 4π sale ${t}, el tiempo de dos vueltas.` },
            ]),
            solucion: { texto: 'El período no depende de la rapidez:', ecuacion: ['T = ', frac(`2π · ${sci(q.m)}`, `${sci(q.q)} · ${f(q.B)}`), ' = ', neg(`${piSci(q.k * 1e-6)} s`), ' = ', neg(conPi(q.k, 'μs')), ` ≈ ${f(q.k * Math.PI, 2)} μs`] },
          };
        }
        return {
          pregunta: [`Un ion de ${sci(q.m)} kg y carga 1,6 × 10⁻¹⁹ C entra a ${sci(q.v)} m/s en un campo uniforme de ${f(q.B)} T, formando ${q.th}° con él. ¿Qué radio tiene la hélice que describe?`],
          datos: [D.radio, D.perp, q.th === 30 ? 'sen 30° = 1/2; cos 30° ≈ 0,87' : D.tri37, D.cm],
          opciones: opciones(q.bien, [
            { id: 'total', valor: q.err[0], error: 'MG-TOTALV', siFuera: t => `La fórmula del radio está bien, pero con la rapidez entera el ion giraría en un círculo plano. Entra inclinado: va solo la parte perpendicular al campo. Con la rapidez entera sale ${t}.` },
            { id: 'coseno', valor: q.err[1], error: 'MG3', siFuera: t => `Separar la velocidad en partes está bien, pero la que hace girar es la perpendicular al campo, con el seno. Con el coseno sale ${t}.` },
            { id: 'divide', valor: q.err[2], error: 'MG-DIVSEN', siFuera: t => `Usar el seno de ${q.th}° está bien, pero multiplica a la rapidez; no la divide. Dividiendo sale ${t}.` },
          ], cm),
          solucion: { texto: `Gira con la parte perpendicular, ${sci(q.vperp)} m/s:`, ecuacion: ['r = ', frac(`${sci(q.m)} · ${sci(q.vperp)}`, `1,6 × 10⁻¹⁹ · ${f(q.B)}`), ' = ', neg(cm(q.bien))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 6: fuerza sobre un cable. Un alambre de 20 cm colgado de dos hilos de cobre que le llevan la corriente de una
  // pila, dentro del campo de un imán (0,5 T, entra en la pantalla). Pesa 0,12 N. La fuerza y su sentido salen de
  // fuerzaConductorVector(); los dos cables, de cablesParalelos() y campoHilos(). En el juego hay un solo cable. Se
  // reserva: un alambre doblado en U, con la corriente de ida y la de vuelta (Predice; MG4 y MG5 documentados, Singh
  // 2008; MG2).
  // =====================================================================================================================
  const V6 = { x0: -10, x1: 10, y0: -6.2, y1: 7.8 };
  const L_AL = 0.2, B_AL = 0.5, PESO_AL = 0.12;
  const fAlambre = (I, s) => M.fuerzaConductorVector(I, { x: s * L_AL, y: 0, z: 0 }, { x: 0, y: 0, z: -B_AL });
  function alambreFig(I, s, o = {}) {
    const F = fAlambre(I, s), arriba = F.sentido === 'arriba', ESC = 20;           // 20 cm de flecha por newton
    return FIG({ vista: V6, // Sin la fila de marcas que pasa junto al alambre: ahí van la corriente, el peso y la fuerza.
      zonas: [{ x0: -4, x1: 4, y0: -3, y1: 4.2, sentido: 'entra', paso: 2, huecos: [[-8 / 3, 0.6], [0, 0.6], [8 / 3, 0.6]] }],
      contornos: [{ puntos: [[-1.3, 7], [-4, 7], [-4, 1]], grosor: 1.5 }, { puntos: [[1.1, 7], [4, 7], [4, 1]], grosor: 1.5 }, { puntos: [[-4, 1], [4, 1]], grosor: 4.2 }],
      pilas: [{ x: 0, y: 7, mas: s > 0 ? 'izq' : 'der' }],                     // la corriente sale por el «+»
      flechas: [{ de: [s > 0 ? -3.7 : -2.3, 0.35], ang: s > 0 ? 0 : 180, largo: 1.4, grosor: 2.2 },
        ...(o.sinFuerzas ? [] : [{ de: [-4 / 3, 0.85], ang: 270, largo: ESC * PESO_AL, texto: 'peso' },
          { de: [4 / 3, arriba ? 1.15 : 0.85], ang: arriba ? 90 : 270, largo: ESC * F.modulo, color: 'h', texto: 'F⃗' }])],
      cotas: [{ de: [-4, -3.6], a: [4, -3.6], texto: 'L = 20 cm', lado: -1 }],
      textos: [{ x: -1.7, y: 2.1, t: `I = ${f(I, 1)} A`, peso: 600 }, { x: -9.6, y: -5.5, t: 'campo B⃗ de 0,5 T: entra', color: 'i', peso: 600, ancla: 'start' }, { x: 4.6, y: 4, t: 'hilo', ancla: 'start' }, { x: -4.5, y: 6.75, t: 'pila', ancla: 'end' }],
      alt: `Un alambre horizontal cuelga de dos hilos conectados a una pila, dentro de un campo que entra en la pantalla. La corriente de ${f(I, 1)} A va hacia la ${s > 0 ? 'derecha' : 'izquierda'}${o.sinFuerzas ? '' : ` y la fuerza magnética apunta hacia ${F.sentido}`}.` });
  }
  // Dos cables de punta, a escala desde 5 cm; más cerca se dibujan a 5 cm (si no, sus flechas se pisan) y el dibujo
  // avisa que no está a escala. Campos y fuerzas, con el motor.
  function paralelosFig(sale2, o = {}) {
    const d = o.d || 5, dd = Math.max(d, 5), x1 = -dd / 2, x2 = dd / 2, I1 = o.I1 || 10, I2 = o.I2 || 10;
    const B1en2 = M.campoHilos([{ I: 1, x: x1 / 100, y: 0 }], { x: x2 / 100, y: 0 }), B2en1 = M.campoHilos([{ I: sale2 ? 1 : -1, x: x2 / 100, y: 0 }], { x: x1 / 100, y: 0 });
    const F2 = M.fuerzaConductorVector(1, { x: 0, y: 0, z: sale2 ? 1 : -1 }, { x: B1en2.x, y: B1en2.y, z: 0 }).sentido;
    const F1 = M.fuerzaConductorVector(1, { x: 0, y: 0, z: 1 }, { x: B2en1.x, y: B2en1.y, z: 0 }).sentido;
    const fl = [];
    if (o.campo) fl.push({ de: [x2, B1en2.y > 0 ? 0.7 : -0.7], ang: B1en2.angulo, largo: 1.8, color: 'i', texto: 'B⃗ del cable 1', dx: 8, dy: B1en2.y > 0 ? 6 : 2, ancla: 'start' });
    if (o.f2) fl.push({ de: [x2 + (F2 === 'derecha' ? 0.7 : -0.7), 0], ang: ANG[F2], largo: 1.8, color: 'h', texto: 'F⃗', dy: 18, dx: F2 === 'derecha' ? -10 : 10, ancla: 'middle' });
    if (o.f1) fl.push({ de: [x1 + (F1 === 'derecha' ? 0.7 : -0.7), 0], ang: ANG[F1], largo: 1.8, color: 'h', texto: 'F⃗', dy: 18, dx: F1 === 'derecha' ? -10 : 10, ancla: 'middle' });
    // Con el círculo del campo, la vista se abre (VO) para que el círculo quepa entero.
    return FIG({ vista: o.campo ? VO : V2, cables: [{ x: x1, y: 0, sale: true }, { x: x2, y: 0, sale: sale2 }],
      circulos: o.campo ? [{ c: [x1, 0], r: dd, color: 'i', punteada: true, grosor: 1.2, puntas: [{ ang: 180, giro: 1 }] }] : [],
      flechas: fl,
      cotas: o.sinCota ? [] : [{ de: [x1, o.campo ? -5.7 : -2.1], a: [x2, o.campo ? -5.7 : -2.1], texto: `d = ${f(d)} cm`, lado: -1 }],
      textos: [o.campo ? { x: -6.5, y: 6.3, t: VISTA_ARRIBA.t } : VISTA_ARRIBA, { x: x1, y: 1.5, t: o.t1 || 'cable 1', peso: 600 }, (o.campo ? { x: x2 + 1.6, y: 0.9, t: o.t2 || 'cable 2', peso: 600, ancla: 'start' } : { x: x2, y: 1.5, t: o.t2 || 'cable 2', peso: 600 }), ...(o.pregunta ? [{ x: 0, y: 3.4, t: '¿qué hacen?' }] : []),
        ...(dd > d ? [{ x: 3.9, y: -4.7, t: 'el dibujo no está a escala' }] : [])],
      alt: o.alt || `Vista desde arriba: dos cables de punta a ${f(d)} cm; en uno la corriente sale y en el otro ${sale2 ? 'también sale' : 'entra'}${o.f1 || o.f2 ? `; las fuerzas los ${F2 === 'derecha' ? 'separan' : 'acercan'}` : ''}.` });
  }
  const PAR_PREDICE = M.cablesParalelos(10, -10, 0.05);
  // Un alambre flexible doblado en U que cuelga de una pila, sin imán (Predice, 23 dic 2026): la corriente sube por el
  // lado izquierdo y baja por el derecho. Visto desde arriba es paralelosFig(false): a la izquierda sale, a la derecha
  // entra. El sentido de las fuerzas sale de cablesParalelos (regla 1).
  function lazoFig(revela) {
    const afuera = PAR_PREDICE.tipo !== 'atraccion';
    return FIG({ vista: V6,
      contornos: [{ puntos: [[-1.3, 7], [-2.5, 7], [-2.5, -3.4], [2.5, -3.4], [2.5, 7], [1.1, 7]], grosor: 2.4 }],
      pilas: [{ x: 0, y: 7, mas: 'der' }],                                     // la corriente sale por el «+»
      flechas: [{ de: [-1.7, -2.4], ang: 90, largo: 1.5, grosor: 2.2 }, { de: [1.7, -0.9], ang: 270, largo: 1.5, grosor: 2.2 },
        ...(revela ? [{ de: [afuera ? -2.9 : -2.1, 3.2], ang: afuera ? 180 : 0, largo: 1.8, color: 'h', texto: 'F⃗' },
          { de: [afuera ? 2.9 : 2.1, 3.2], ang: afuera ? 0 : 180, largo: 1.8, color: 'h', texto: 'F⃗' }] : [])],
      cotas: [{ de: [-2.5, -4.3], a: [2.5, -4.3], texto: 'd = 5 cm', lado: -1 }],
      textos: [{ x: -3.2, y: -1.6, t: '10 A, sube', peso: 600, ancla: 'end' }, { x: 3.2, y: -1.6, t: '10 A, baja', peso: 600, ancla: 'start' }, { x: 0, y: 5.6, t: 'pila' },
        ...(revela ? [] : [{ x: 0, y: 2.6, t: '?', peso: 700, tam: 15 }])],
      alt: `Un alambre doblado en U cuelga de una pila: la corriente de 10 A sube por el lado izquierdo y baja por el derecho; los lados están a 5 cm${revela ? `, y las fuerzas los ${afuera ? 'separan' : 'acercan'}` : ', y un signo de pregunta entre ellos'}.` });
  }

  // Ejemplos de la idea 6. Cuentas rehechas aparte en magnetismo.test.js: 4·0,5·0,3; sen 0°; 10·0,2·0,5·0,8;
  // 0,03·10/(3·0,5); 2e-7·20·20/0,04; 0,9/(0,6·0,5); 8·3/6; (12/4)·0,5·0,2; 0,05·10/(5·1); 2e-7·100/0,1 + 2e-7·100/0,2;
  // 5·2·0,4·0,6; 2e-7·5·20/0,02. Los sentidos, con fuerzaConductorVector y cablesParalelos. Letras de nivel 3: C, A, E, B, D.
  const EJEMPLOS_ALAMBRE = [
    { nivel: 1, titulo: 'Fuerza sobre un cable',
      enunciado: ['Un tramo de cable de 0,5 m lleva 4 A y cruza a 90° un campo de 0,3 T. ¿Cuánto mide la fuerza magnética sobre el tramo?'],
      datos: [D.fuerzaL, D.thetaL, 'sen 90° = 1'],
      solucion: [{ texto: 'Se multiplican la corriente, el largo y el campo; a 90° el seno vale 1.', ecuacion: [FF, ' = 4 · 0,5 · 0,3 · 1 = ', pF('0,6 N')] }],
      respuesta: [FF, ' = ', pF('0,6 N')] },
    { nivel: 1, titulo: 'Cable a lo largo del campo',
      enunciado: ['Un cable de 2 m lleva 10 A y está tendido a lo largo de un campo de 0,4 T, en su misma dirección. ¿Qué fuerza magnética recibe?'],
      datos: [D.fuerzaL, D.thetaL, 'sen 0° = 0'],
      solucion: [{ texto: 'El cable no cruza el campo: el ángulo es 0° y su seno vale 0.', ecuacion: [FF, ' = 10 · 2 · 0,4 · 0 = ', pF('0')] }],
      respuesta: [FF, ' = ', pF('0'), ': ninguna'] },
    { nivel: 1, titulo: 'Hacia dónde lo empuja',
      figura: alambreFig(1, 1, { sinFuerzas: true }),
      enunciado: ['La corriente de un alambre va hacia la derecha, dentro de un campo que entra en la pantalla. ¿Hacia dónde va la fuerza magnética sobre el alambre?'],
      datos: [D.palmaL],
      solucion: [{ texto: 'Pulgar hacia la derecha, con la corriente; dedos hacia adentro de la pantalla, con el campo. La palma queda mirando hacia arriba.' }],
      respuesta: [FV, ' va ', pF(HACIA[fAlambre(1, 1).sentido])] },
    { nivel: 1, titulo: 'Se invierte la corriente',
      figura: alambreFig(1, -1, { sinFuerzas: true }),
      enunciado: ['En el mismo campo, que entra en la pantalla, la corriente del alambre ahora va hacia la izquierda. ¿Hacia dónde va la fuerza magnética?'],
      datos: [D.palmaL],
      solucion: [{ texto: 'Con el pulgar hacia la izquierda y los dedos hacia adentro, la palma mira hacia abajo. Al invertir la corriente, la fuerza se invierte.' }],
      respuesta: [FV, ' va ', pF(HACIA[fAlambre(1, -1).sentido])] },
    { nivel: 1, titulo: 'Atraerse o repelerse',
      figura: paralelosFig(true, { sinCota: true, pregunta: true }),
      enunciado: ['Dos cables rectos y paralelos llevan corriente en el mismo sentido. ¿Se atraen o se repelen?'],
      datos: [D.sentidos],
      solucion: [{ texto: 'Cada cable está dentro del campo del otro. Con las corrientes en el mismo sentido, la fuerza sobre cada uno apunta hacia el otro.' }],
      respuesta: [`Es una ${M.cablesParalelos(10, 10, 0.05).tipo === 'atraccion' ? 'atracción: se acercan' : 'repulsión'}`] },
    { nivel: 2, titulo: 'Con un ángulo de 53°',
      enunciado: ['Un tramo de cable de 0,2 m lleva 10 A y forma 53° con un campo de 0,5 T. ¿Cuánto mide la fuerza magnética?'],
      datos: [D.fuerzaL, D.thetaL, D.tri37],
      solucion: [
        { texto: 'El cable no cruza el campo a 90°: solo cuenta la parte del tramo perpendicular al campo, y eso lo pone el seno.' },
        { texto: 'Se reemplaza:', ecuacion: [FF, ' = 10 · 0,2 · 0,5 · 0,8 = ', pF('0,8 N')] },
      ],
      respuesta: [FF, ' = ', pF('0,8 N')] },
    { nivel: 2, titulo: 'El campo que sostiene al alambre',
      enunciado: ['Un alambre horizontal de 0,5 m y 30 g lleva 3 A y cruza a 90° un campo horizontal. La fuerza magnética apunta hacia arriba y sostiene justo su peso. ¿Cuánto mide el campo?'],
      datos: [D.fuerzaL, D.peso, D.g],
      solucion: [
        { texto: 'El peso: 0,03 kg por 10 m/s² son 0,3 N. La fuerza magnética mide lo mismo.', ecuacion: ['I · L · ', BB, ' = m · g'] },
        { texto: 'Se despeja el campo:', ecuacion: [BB, ' = ', frac('0,3', '3 · 0,5'), ' = ', pB('0,2 T')] },
      ],
      respuesta: [BB, ' = ', pB('0,2 T')] },
    { nivel: 2, titulo: 'La fuerza entre dos cables',
      enunciado: ['Dos cables rectos, largos y paralelos están separados 4 cm y llevan 20 A cada uno. ¿Qué fuerza recibe cada metro de cable?'],
      datos: [D.paralelos, D.mu, D.cm, D.mN],
      solucion: [
        { texto: 'La separación va en metros: 0,04 m.', ecuacion: [frac(FF, 'L'), ' = ', frac(['4π × ', pot(-7), ' · 20 · 20'], '2π · 0,04'), ' = 2 × ', pot(-3), ' N/m'] },
        { texto: 'Son 2 mN por cada metro, la misma sobre los dos cables.' },
      ],
      respuesta: [frac(FF, 'L'), ' = ', pF('2 mN por metro')] },
    { nivel: 2, titulo: 'La corriente desde la fuerza',
      enunciado: ['Un tramo de cable de 0,6 m cruza a 90° un campo de 0,5 T y recibe una fuerza de 0,9 N. ¿Qué corriente lleva?'],
      datos: [D.fuerzaL, 'sen 90° = 1'],
      solucion: [
        { texto: 'Se despeja la corriente:', ecuacion: ['I = ', frac(FF, ['L · ', BB])] },
        { texto: 'Se reemplaza:', ecuacion: ['I = ', frac('0,9', '0,6 · 0,5'), ' = ', neg('3 A')] },
      ],
      respuesta: ['I = ', neg('3 A')] },
    { nivel: 2, titulo: 'Al doble de separación',
      enunciado: ['Dos cables paralelos, a 3 cm uno del otro, se atraen con 8 mN. Si se separan hasta 6 cm sin cambiar sus corrientes, ¿con qué fuerza se atraen?'],
      datos: [D.paralelos],
      solucion: [
        { texto: 'La separación está abajo en la fórmula: si se duplica, la fuerza baja a la mitad.' },
        { texto: 'Se reemplaza:', ecuacion: [FF, ' = 8 · ', frac('3', '6'), ' = ', pF('4 mN')] },
      ],
      respuesta: [FF, ' = ', pF('4 mN')] },
    { nivel: 3, titulo: 'La barra sobre los rieles',
      enunciado: ['Una barra de 0,5 m cierra un circuito con una batería de 12 V; la resistencia total es 4 Ω. La barra cruza a 90° un campo de 0,2 T. ¿Qué fuerza la mantiene quieta?'],
      alternativas: ['1,2 N', '0,4 N', '0,3 N', '4,8 N', 'unos 0,033 N'],
      datos: [D.fuerzaL, D.ohm],
      solucion: [
        { texto: 'Primero, la corriente: 12 V entre 4 Ω son 3 A. La fuerza que la sujeta es igual a la magnética.', ecuacion: [FF, ' = 3 · 0,5 · 0,2 = ', pF('0,3 N')] },
        { texto: '1,2 N usa los 12 V como si fueran la corriente; 0,4 N usa los 4 Ω; 4,8 N multiplica 12 por 4; unos 0,033 N divide 4 entre 12.' },
      ],
      respuesta: [neg('C'), ', ', pF('0,3 N')] },
    { nivel: 3, titulo: 'El campo mínimo que lo levanta',
      enunciado: ['Un alambre horizontal de 1 m y 50 g lleva 5 A. ¿Cuál es el campo magnético más pequeño que puede sostenerlo en el aire?'],
      alternativas: ['0,1 T', '0,01 T', '10 T', '100 T', '0,5 T'],
      datos: [D.fuerzaL, D.thetaL, D.peso, D.g],
      solucion: [
        { texto: 'Con el menor campo, la fuerza debe ser la mayor posible: el alambre cruza el campo a 90°. Esa fuerza iguala al peso, 0,5 N.', ecuacion: [BB, ' = ', frac('m · g', 'I · L'), ' = ', frac('0,05 · 10', '5 · 1'), ' = ', pB('0,1 T')] },
        { texto: '0,01 T olvida la gravedad; 10 T invierte la división; 100 T deja la masa en gramos; 0,5 T olvida la corriente.' },
      ],
      respuesta: [neg('A'), ', ', pB('0,1 T')] },
    { nivel: 3, titulo: 'Tres cables en fila',
      enunciado: ['Tres cables rectos, largos y paralelos están en fila, a 10 cm uno del siguiente. Cada uno lleva 10 A, los tres en el mismo sentido. ¿Qué fuerza recibe cada metro de uno de los cables de los extremos?'],
      alternativas: ['1 × 10⁻⁴ N/m', '2 × 10⁻⁴ N/m', '0 N/m', '4 × 10⁻⁴ N/m', '3 × 10⁻⁴ N/m'],
      datos: [D.paralelos, D.mu, D.sentidos, D.cm],
      solucion: [
        { texto: 'El cable vecino, a 0,1 m, lo atrae con 2 × 10⁻⁴ N/m; el otro, a 0,2 m, con 1 × 10⁻⁴ N/m. Las dos fuerzas apuntan al mismo lado: se suman.', ecuacion: [frac(FF, 'L'), ' = 2 × ', pot(-4), ' + 1 × ', pot(-4), ' = ', pF('3 × 10⁻⁴ N/m')] },
        { texto: '1 × 10⁻⁴ N/m las resta; 2 × 10⁻⁴ N/m cuenta solo al vecino; 0 N/m es lo que recibe el cable del medio; 4 × 10⁻⁴ N/m pone los dos cables a 10 cm.' },
      ],
      respuesta: [neg('E'), ', ', pF('3 × 10⁻⁴ N/m')] },
    { nivel: 3, titulo: 'Un cable inclinado en el campo',
      enunciado: ['Un cable recto de 2 m lleva 5 A y forma 37° con un campo de 0,4 T. ¿Cuánto mide la fuerza magnética sobre él?'],
      alternativas: ['4 N', '2,4 N', '3,2 N', 'unos 6,67 N', '0 N'],
      datos: [D.fuerzaL, D.thetaL, D.tri37],
      solucion: [
        { texto: 'El ángulo entre el cable y el campo es 37°, y su seno vale 0,6:', ecuacion: [FF, ' = 5 · 2 · 0,4 · 0,6 = ', pF('2,4 N')] },
        { texto: '4 N olvida el seno; 3,2 N usa el coseno; unos 6,67 N divide entre el seno; 0 N supone que solo hay fuerza a 90°.' },
      ],
      respuesta: [neg('B'), ', ', pF('2,4 N')] },
    { nivel: 3, titulo: 'Dos cables con corrientes distintas',
      enunciado: ['Dos cables rectos, largos y paralelos están separados 2 cm. Uno lleva 5 A y el otro, 20 A. ¿Qué fuerza recibe cada metro del cable de 5 A, y cada metro del cable de 20 A?'],
      alternativas: ['1 mN/m y 4 mN/m', '4 mN/m y 1 mN/m', '0,5 mN/m cada uno', '1 mN/m cada uno', '0,25 mN/m cada uno'],
      datos: [D.paralelos, D.mu, D.cm, D.mN],
      solucion: [
        { texto: 'En la fórmula entran las dos corrientes, multiplicadas: la fuerza por metro es la misma sobre los dos cables.', ecuacion: [frac(FF, 'L'), ' = ', frac(['4π × ', pot(-7), ' · 5 · 20'], '2π · 0,02'), ' = ', pot(-3), ' N/m'] },
        { texto: '«1 y 4» y «4 y 1» suponen que un cable empuja más que el otro; 0,5 mN/m reparte la fuerza entre los dos; 0,25 mN/m suma las corrientes en vez de multiplicarlas.' },
      ],
      respuesta: [neg('D'), ', ', pF('1 mN/m'), ' cada uno'] },
  ];

  // Así se resuelve y Ahora tú: la fuerza sobre un tramo con un ángulo; la corriente que sostiene el peso de un alambre;
  // la fuerza entre dos cables paralelos, con su sentido. Con fuerzaConductor y cablesParalelos del motor.
  function casoAlambre(tipo, r, resuelto) {
    const nw = v => `${f(v, 3)} N`, amp = v => `${f(v, 2)} A`;
    if (tipo === 0) return elegir(() => {
      const I = r.de(resuelto ? [4, 10] : [2, 5, 6, 8]), L = r.de(resuelto ? [50, 20] : [25, 40, 60, 80]), B = r.de(resuelto ? [0.5] : [0.2, 0.4, 0.5]), th = r.de(resuelto ? [53, 30] : [30, 37, 53]);
      const m = M.fuerzaConductor(I, L / 100, B, th), bien = m.F, err = [m.errores.sinSeno, m.errores.conCoseno, bien * 100];
      if ((I === 10 && L === 20 && th === 53) || (I === 5 && th === 37 && L === 200)) return null;      // los de los ejemplos 6 y 14
      return exacto(bien, 3) && lejos(bien, nw, ...err) && { tipo, I, L, B, th, sen: m.sen, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const mg = r.de(resuelto ? [20, 60] : [10, 40, 50, 80]), L = r.de(resuelto ? [50] : [20, 25, 40, 80]), B = r.de(resuelto ? [0.4, 0.8] : [0.2, 0.5, 1]);
      const peso = mg / 1000 * 10, bien = peso / M.fuerzaConductor(1, L / 100, B, 90).F, err = [bien / 10, bien * 1000, bien / 100];
      return exacto(bien, 2) && bien <= 20 && lejos(bien, amp, ...err) && { tipo, mg, L, B, peso, bien, err };
    });
    return elegir(() => {
      const I1 = r.de(resuelto ? [10, 20] : [5, 15, 25, 30, 40]), I2 = r.de(resuelto ? [10] : [10, 20, 30]), d = r.de(resuelto ? [2, 4] : [5, 10, 20, 25]), L = r.de(resuelto ? [1, 2] : [2, 3, 5]), mismo = r() < 0.5;
      const m = M.cablesParalelos(I1, mismo ? I2 : -I2, d / 100, L), bien = m.F * 1000, mN = v => `${f(v, 2)} mN`;
      const err = [m.errores.unoSobreD2 * 1000, M.KM * (I1 + I2) / (d / 100) * L * 1000];
      if (I1 === I2 && (d === 5 || d === 4)) return null;                          // ni la Predice ni el ejemplo 8
      return exacto(bien, 2) && lejos(bien, mN, ...err) && { tipo, I1, I2, d, L, mismo, bien, err, atrae: m.tipo === 'atraccion' };
    });
  }
  const HACEN = a => (a ? 'se atraen' : 'se repelen');

  const fuerzaCable = {
    id: 'fuerza-cable',
    titulo: 'Fuerza sobre un cable',
    pregunta: '¿Qué fuerza recibe un cable con corriente dentro de un campo?',
    temas: ['Fuerza sobre un conductor', 'Fuerza entre cables paralelos'],
    pieza: 'fis-iman',
    aprendizaje: 'Un cable con corriente dentro de un campo recibe una fuerza de costado; dos cables paralelos se atraen si sus corrientes van igual.',
    actividad: 'Cambiar la corriente de un alambre colgado dentro del campo de un imán hasta sostenerlo.',
    lee: {
      tarjetas: [
        { titulo: 'El alambre colgado', texto: ['Un alambre de cobre cuelga de dos hilos, también de cobre, conectados a una pila. La corriente baja por un hilo, cruza el alambre y sube por el otro. Dentro del alambre, la corriente son muchísimas cargas que avanzan.'], dibujo: alambreFig(0.8, 1, { sinFuerzas: true }) },
        { titulo: 'El campo del imán', texto: ['El alambre está entre los polos de un imán grande. Allí el campo es parejo y, visto desde aquí, entra en la pantalla: por eso se dibuja con cruces. El tramo de alambre que queda dentro del campo mide L.'] },
        { titulo: 'Qué mirar al jugar', texto: ['El alambre pesa 0,12 N. Cambia la corriente y su sentido, y mira la flecha de la fuerza magnética, ', FV, ', sobre el alambre. Compárala con la flecha del peso: las dos están dibujadas con la misma escala.'] },
      ],
    },
    ejemplos: EJEMPLOS_ALAMBRE,
    juega: {
      pieza: 'fis-iman',
      consigna: 'Un alambre cuelga de dos hilos dentro del campo de un imán. La pila le da corriente.',
      mision: {
        texto: 'Haz que la fuerza magnética sostenga justo el peso del alambre.',
        logrado: val => val.s === 1 && Math.abs(fAlambre(val.I, val.s).modulo - PESO_AL) < 1e-9,
        bien: 'Listo: 0,12 N hacia arriba contra 0,12 N de peso. Los hilos ya no cargan nada.',
        pista: 'Primero elige el sentido de la corriente que empuja hacia arriba.',
      },
      voz: '¿Hacia dónde empuja el campo al alambre?',
      leyenda: [
        { s: 'I', t: 'corriente del alambre, en amperios' },
        { s: 'L', t: 'largo del alambre dentro del campo' },
        { s: BV, t: 'campo del imán: entra en la pantalla' },
        { s: FV, t: 'fuerza magnética sobre el alambre' },
      ],
      controles: [
        { id: 'I', etiqueta: 'Corriente del alambre, I', min: 0.4, max: 1.6, paso: 0.4, inicio: 0.4, unidad: 'A', decimales: 1 },
        { id: 's', etiqueta: 'Sentido de la corriente', opciones: [{ valor: -1, texto: 'Hacia la izquierda' }, { valor: 1, texto: 'Hacia la derecha' }], inicio: -1 },
      ],
      dibujo: val => alambreFig(val.I, val.s),
      lectura: val => [FF, ` = ${f(fAlambre(val.I, val.s).modulo, 2)} N hacia ${fAlambre(val.I, val.s).sentido}; el peso, ${f(PESO_AL, 2)} N`],
      minimo: 3,
    },
    // Predice (23 dic 2026, auditoría del laboratorio): antes preguntaba por dos cables paralelos con corrientes
    // opuestas, y dos mesas lo muestran y lo dicen («Imanes, cables y cargas», caso «Dos cables, sentidos opuestos» y
    // reto 6; «Dos cables a tu medida», sentido «Opuesto»). Ahora pregunta la misma regla en un objeto que ninguna mesa
    // trae: un solo alambre doblado en U, donde el alumno tiene que reconocer que la ida y la vuelta son dos corrientes
    // opuestas, una al lado de la otra. Mismos errores: MG4, MG5 y MG2. Cuenta aparte: el campo del lado izquierdo
    // (corriente hacia arriba) entra en el papel donde está el lado derecho; allí la corriente baja, y la fuerza I·L × B
    // apunta a la derecha: lejos del otro lado. F/L = 2 × 10⁻⁷ · 10 · 10 / 0,05 = 4 × 10⁻⁴ N/m.
    predice: {
      pregunta: 'Lejos de todo imán, un alambre largo y flexible cuelga doblado en U. Una pila le da corriente: sube por un lado y baja por el otro. ¿Qué hacen los dos lados de la U?',
      datos: ['Por los dos lados pasa la misma corriente: 10 A', 'Los lados están separados 5 cm'],
      opciones: [
        { id: 'c', texto: 'Se alejan uno del otro: la U se abre', correcta: true },
        { id: 'opuestos', texto: 'Se acercan: lo opuesto se atrae', error: 'MG4',
          siFuera: 'Es cierto que dos cargas opuestas se atraen, y dos polos distintos también. Pero las corrientes no son cargas ni polos: hay que mirar el campo de un lado y la fuerza sobre el otro.' },
        { id: 'cancelan', texto: 'Nada: la corriente de ida y la de vuelta se cancelan', error: 'MG5',
          siFuera: 'Es cierto que por los dos lados pasa la misma corriente, en sentidos opuestos. Pero cada lado está en un lugar distinto: el campo de uno no se anula donde está el otro, y lo empuja.' },
        { id: 'largo', texto: 'Se deslizan a lo largo, sin acercarse ni alejarse', error: 'MG2',
          siFuera: 'Es cierto que la corriente corre a lo largo de cada lado. Pero la fuerza magnética es perpendicular a la corriente: empuja al alambre de costado, no a lo largo.' },
      ],
      dibujo: lazoFig(false),
      revelar: lazoFig(true),
      coincide: 'Coincide: la ida y la vuelta son corrientes opuestas. Cada lado empuja al otro hacia afuera y la U se abre.',
    },
    mira: {
      haz: ['Mira el campo del cable 1', 'Busca la fuerza en el cable 2', 'Mira la fuerza en el cable 1', 'Calcula la fuerza por metro', 'Pon las corrientes iguales'],
      pieza: 'fis-iman',
      datos: { pasos: [
        paralelosFig(false, { t1: '10 A, sale', t2: '10 A, entra' }).datos,
        paralelosFig(false, { campo: true }).datos,
        paralelosFig(false, { campo: true, f2: true }).datos,
        paralelosFig(false, { f1: true, f2: true }).datos,
        paralelosFig(false, { f1: true, f2: true }).datos,
        paralelosFig(true, { f1: true, f2: true }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Mira la U desde arriba: cada lado es un cable de punta. Son dos cables paralelos con corrientes opuestas: a la izquierda la corriente sale hacia ti y a la derecha entra.' },
        { estado: { paso: 1 }, texto: 'El cable 1 crea un campo que le da vueltas. Con la mano derecha: donde está el cable 2, ese campo apunta hacia el borde de arriba de la pantalla.' },
        { estado: { paso: 2 }, texto: 'El cable 2 está dentro de ese campo. Palma derecha: pulgar hacia adentro, con su corriente; dedos hacia el borde de arriba, con el campo. La palma empuja hacia la derecha: lejos del cable 1.' },
        { estado: { paso: 3 }, texto: 'Al cambiar los papeles pasa lo mismo: el campo del cable 2 empuja al cable 1 hacia la izquierda. Las dos fuerzas miden igual y son contrarias.' },
        { estado: { paso: 4 }, texto: 'La fuerza sobre cada metro de cable crece con las dos corrientes y baja con la separación.', ecuacion: [frac(FF, 'L'), ' = ', frac(['4π × ', pot(-7), ' · 10 · 10'], '2π · 0,05'), ' = 4 × ', pot(-4), ' N/m'] },
        { estado: { paso: 5 }, texto: 'Si las dos corrientes van en el mismo sentido, la fuerza sobre cada cable apunta hacia el otro: se atraen.' },
      ],
    },
    regla: {
      texto: 'Un tramo recto de cable con corriente, dentro de un campo, recibe una fuerza perpendicular al cable y al campo: palma derecha, con el pulgar en la corriente. Es máxima a 90° del campo y nula a lo largo de él. Dos cables paralelos se atraen si sus corrientes van en el mismo sentido; si van opuestas, se repelen.',
      ecuacion: [FF, ' = I · L · ', BB, ' · sen θ', SEP, frac(FF, 'L'), ' = ', frac('μ₀ · I₁ · I₂', '2π · d')],
      condicion: 'θ es el ángulo entre el cable y el campo, y L, el largo del tramo dentro del campo; para los dos cables, d es su separación y son mucho más largos que d.',
      voz: 'Mismo sentido, se atraen. Sentidos opuestos, se repelen.',
      dibujo: alambreFig(1.2, 1),
    },
    mundo: {
      hecho: 'Un parlante es un cable dentro de un imán',
      parrafos: [
        'Dentro de un parlante hay una bobina de alambre fino pegada a un cono de cartón. La bobina está metida en la ranura de un imán, de modo que su alambre cruza el campo. Cuando llega la corriente de la música, el campo empuja a la bobina.',
        ['La fuerza sobre el alambre de la bobina sigue la regla del cable dentro de un campo.',
          { linea: [FF, ' = I · L · ', BB, ' · sen θ'] },
          'La corriente de la música cambia de sentido cientos de veces por segundo, y la fuerza cambia con ella. La bobina va y viene, mueve el cono, y el cono empuja el aire: eso es el sonido.'],
      ],
      pregunta: {
        texto: 'La bobina de un parlante tiene 5 m de alambre dentro de un campo de 0,8 T, que cruza a 90°. ¿Qué fuerza recibe cuando pasan 0,5 A?',
        opciones: [
          { id: 'c', texto: `${f(M.fuerzaConductor(0.5, 5, 0.8, 90).F)} N`, correcta: true },
          { id: 'sin-i', texto: `${f(5 * 0.8)} N`, error: 'MG-SINI',
            siFuera: 'Multiplicar el largo por el campo está bien, pero falta la corriente: sin corriente, el alambre no recibe ninguna fuerza.' },
          { id: 'divide', texto: `${f(0.5 * 0.8 / 5, 2)} N`, error: 'MG-DIV',
            siFuera: 'Usar la corriente y el campo está bien, pero el largo multiplica: cada tramo de alambre dentro del campo aporta su fuerza.' },
        ],
        porque: 'El alambre cruza el campo a 90°: el seno vale 1. La fuerza es la corriente por el largo y por el campo: con 0,5 A, 5 m y 0,8 T, son 2 N.',
      },
      fuente: 'Encyclopaedia Britannica, «electromagnetic speaker» (una bobina móvil en el campo de un imán permanente).',
    },
    resuelve: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm + 900), q = casoAlambre(sm % 3, r, true), nw = v => `${f(v, 3)} N`, amp = v => `${f(v, 2)} A`, mN = v => `${f(v, 2)} mN`;
        if (q.tipo === 0) {
          return {
            enunciado: [`Un tramo de cable de ${f(q.L)} cm lleva ${f(q.I)} A y forma ${q.th}° con un campo de ${f(q.B)} T. ¿Cuánto mide la fuerza magnética sobre el tramo?`],
            datos: [D.fuerzaL, D.thetaL, q.th === 30 ? D.sen30 : D.tri37, D.cm],
            pasos: [
              { tipo: 'pide', texto: ['Piden el tamaño de la fuerza magnética, ', FF, '.'] },
              { tipo: 'datos', texto: `${f(q.I)} A, un tramo de ${f(q.L)} cm, que son ${f(q.L / 100, 2)} m, un campo de ${f(q.B)} T y ${q.th}° entre el cable y el campo.` },
              { tipo: 'regla', texto: 'La fuerza es la corriente, por el largo del tramo, por el campo y por el seno del ángulo entre el cable y el campo.', ecuacion: [FF, ' = I · L · ', BB, ' · sen θ'] },
              { tipo: 'cuentas', texto: `El seno de ${q.th}° es ${f(q.sen)}:`, ecuacion: [FF, ` = ${f(q.I)} · ${f(q.L / 100, 2)} · ${f(q.B)} · ${f(q.sen)} = `, pF(nw(q.bien))] },
              { tipo: 'sentido', texto: `Menos que los ${nw(q.err[0])} que recibiría cruzando el campo a 90°: inclinado, el cable cruza menos campo.` },
            ],
            respuesta: [FF, ' = ', pF(nw(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un alambre horizontal de ${f(q.L)} cm y ${f(q.mg)} g cruza a 90° un campo horizontal de ${f(q.B)} T. ¿Qué corriente debe llevar para que la fuerza magnética sostenga justo su peso?`],
            datos: [D.fuerzaL, D.peso, D.g, D.cm],
            pasos: [
              { tipo: 'pide', texto: 'Piden la corriente I con la que la fuerza magnética iguala al peso.' },
              { tipo: 'datos', texto: `La masa, ${f(q.mg)} g, que son ${f(q.mg / 1000, 3)} kg; el largo, ${f(q.L / 100, 2)} m; el campo, ${f(q.B)} T, a 90° del alambre.` },
              { tipo: 'regla', texto: 'Para sostenerlo, la fuerza magnética apunta hacia arriba y mide lo mismo que el peso. A 90°, el seno vale 1.', ecuacion: ['I · L · ', BB, ' = m · g  →  I = ', frac('m · g', ['L · ', BB])] },
              { tipo: 'cuentas', texto: 'El peso es la masa en kilogramos por g, y se divide entre el largo por el campo:', ecuacion: ['I = ', frac(`${f(q.mg / 1000, 3)} · 10`, `${f(q.L / 100, 2)} · ${f(q.B)}`), ' = ', neg(amp(q.bien))] },
              { tipo: 'sentido', texto: 'Con menos corriente, el alambre cuelga de sus hilos; con más, la fuerza magnética lo levanta.' },
            ],
            respuesta: ['I = ', neg(amp(q.bien))],
          };
        }
        return {
          enunciado: [`Dos cables rectos y paralelos, de ${f(q.L)} m de largo, están separados ${f(q.d)} cm. Llevan ${f(q.I1)} A y ${f(q.I2)} A en ${q.mismo ? 'el mismo sentido' : 'sentidos opuestos'}. ¿Qué fuerza recibe cada uno, y qué hacen?`],
          datos: [D.paralelos, D.mu, D.sentidos, D.cm, D.mN],
          dibujo: paralelosFig(q.mismo, { d: 5, sinCota: true, t1: `${f(q.I1)} A`, t2: `${f(q.I2)} A`, pregunta: true }),
          pasos: [
            { tipo: 'pide', texto: 'Piden el tamaño de la fuerza sobre cada cable, y si se atraen o se repelen.' },
            { tipo: 'datos', texto: `${f(q.I1)} A y ${f(q.I2)} A, en ${q.mismo ? 'el mismo sentido' : 'sentidos opuestos'}; ${f(q.d)} cm de separación, que son ${f(q.d / 100, 2)} m; ${f(q.L)} m de largo.` },
            { tipo: 'regla', texto: 'La fuerza por metro es μ₀ por las dos corrientes, entre 2π por la separación. Mismo sentido, se atraen; sentidos opuestos, se repelen.', ecuacion: [frac(FF, 'L'), ' = ', frac('μ₀ · I₁ · I₂', '2π · d')] },
            { tipo: 'cuentas', texto: `Se halla la fuerza por metro y se multiplica por los ${f(q.L)} m:`, ecuacion: [FF, ' = ', frac(['4π × ', pot(-7), ` · ${f(q.I1)} · ${f(q.I2)}`], `2π · ${f(q.d / 100, 2)}`), ` · ${f(q.L)} = `, pF(`${sci(q.bien / 1000)} N`)] },
            { tipo: 'sentido', texto: `Son ${mN(q.bien)}: milésimas de newton. Por eso dos cables de la casa no se mueven a simple vista.` },
          ],
          respuesta: [FF, ' = ', pF(mN(q.bien)), `; ${HACEN(q.atrae)}`],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-iman',
      generar(sm) {
        const r = azar(sm), q = casoAlambre((sm + 1) % 3, r, false), nw = v => `${f(v, 3)} N`, amp = v => `${f(v, 2)} A`, mN = v => `${f(v, 2)} mN`;
        if (q.tipo === 0) {
          return {
            pregunta: [`Un tramo de cable de ${f(q.L)} cm lleva ${f(q.I)} A y forma ${q.th}° con un campo de ${f(q.B)} T. ¿Cuánto mide la fuerza magnética sobre el tramo?`],
            datos: [D.fuerzaL, D.thetaL, q.th === 30 ? 'sen 30° = 1/2; cos 30° ≈ 0,87' : D.tri37, D.cm],
            opciones: opciones(q.bien, [
              { id: 'sin-seno', valor: q.err[0], error: 'MG-SENO', siFuera: t => `Multiplicar la corriente, el largo y el campo está bien, pero falta el seno de ${q.th}°: el cable no cruza el campo a 90°. Sin el seno sale ${t}.` },
              { id: 'coseno', valor: q.err[1], error: 'MG3', siFuera: t => `Usar el ángulo está bien, pero va su seno, no su coseno: cuenta la parte del cable que cruza el campo. Con el coseno sale ${t}.` },
              { id: 'cm', valor: q.err[2], error: 'MG-UNID', siFuera: t => `La fórmula está bien, pero el largo va en metros: ${f(q.L)} cm son ${f(q.L / 100, 2)} m. Con centímetros sale ${t}.` },
            ], nw),
            solucion: { texto: `Con ${f(q.L / 100, 2)} m y sen ${q.th}° = ${f(q.sen)}:`, ecuacion: [FF, ` = ${f(q.I)} · ${f(q.L / 100, 2)} · ${f(q.B)} · ${f(q.sen)} = `, pF(nw(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un alambre horizontal de ${f(q.L)} cm y ${f(q.mg)} g cruza a 90° un campo horizontal de ${f(q.B)} T. ¿Qué corriente debe llevar para que la fuerza magnética sostenga justo su peso?`],
            datos: [D.fuerzaL, D.peso, D.g, D.cm],
            opciones: opciones(q.bien, [
              { id: 'sin-g', valor: q.err[0], error: 'MG-SING', siFuera: t => `Igualar la fuerza magnética con lo que la sostiene está bien, pero el peso es la masa por la gravedad, 10 m/s². Sin la gravedad sale ${t}.` },
              { id: 'gramos', valor: q.err[1], error: 'MG-UNID', siFuera: t => `Igualar la fuerza magnética al peso está bien, pero la masa va en kilogramos: ${f(q.mg)} g son ${f(q.mg / 1000, 3)} kg. Con gramos sale ${t}.` },
              { id: 'cm', valor: q.err[2], error: 'MG-UNID', siFuera: t => `Igualar la fuerza magnética al peso está bien, pero el largo va en metros: ${f(q.L)} cm son ${f(q.L / 100, 2)} m. Con centímetros sale ${t}.` },
            ], amp),
            solucion: { texto: `El peso es ${f(q.peso, 2)} N, y la fuerza magnética lo iguala:`, ecuacion: ['I = ', frac(f(q.peso, 2), `${f(q.L / 100, 2)} · ${f(q.B)}`), ' = ', neg(amp(q.bien))] },
          };
        }
        return {
          pregunta: [`Dos cables rectos y paralelos, de ${f(q.L)} m de largo, están separados ${f(q.d)} cm. Llevan ${f(q.I1)} A y ${f(q.I2)} A en ${q.mismo ? 'el mismo sentido' : 'sentidos opuestos'}. ¿Qué fuerza recibe cada uno, y qué hacen?`],
          datos: [D.paralelos, D.mu, D.cm, D.mN],
          opciones: opciones(`${mN(q.bien)}; ${HACEN(q.atrae)}`, [
            { id: 'alreves', texto: `${mN(q.bien)}; ${HACEN(!q.atrae)}`, error: 'MG4', siFuera: q.atrae
              ? 'El tamaño de la fuerza está bien. Pero las corrientes van en el mismo sentido, y así los cables se atraen: cada uno empuja al otro hacia sí.'
              : 'El tamaño de la fuerza está bien. Pero las corrientes van en sentidos opuestos, y así los cables se repelen: con corrientes no vale «lo opuesto se atrae».' },
            { id: 'r2', texto: `${talCual(q.err[0], 2)} mN; ${HACEN(q.atrae)}`, valor: q.err[0], error: 'MG-R2', siFuera: t => `El sentido está bien, pero la fuerza se divide entre la separación, no entre su cuadrado. Con el cuadrado sale ${t.split(';')[0]}.` },
            { id: 'suma', texto: `${talCual(q.err[1], 2)} mN; ${HACEN(q.atrae)}`, valor: q.err[1], error: 'MG-SUMAI', siFuera: t => `El sentido está bien, pero las dos corrientes se multiplican, no se suman. Sumadas sale ${t.split(';')[0]}.` },
          ]),
          solucion: { texto: `Con ${f(q.d / 100, 2)} m de separación y ${f(q.L)} m de largo; ${q.mismo ? 'mismo sentido' : 'sentidos opuestos'}, ${HACEN(q.atrae)}:`, ecuacion: [FF, ' = ', frac(['4π × ', pot(-7), ` · ${f(q.I1)} · ${f(q.I2)}`], `2π · ${f(q.d / 100, 2)}`), ` · ${f(q.L)} = `, pF(`${sci(q.bien / 1000)} N`)] },
        };
      },
    },
  };

  // ---------- Laboratorio (juego libre, sin preguntas) ----------
  // La mano derecha en 3D (15 nov): F = q v × B la calcula el motor a través de nucleo/fisica3d.js. Aquí solo se cambia el
  // color de la flecha de la fuerza al carmín de la unidad (allá va en verde, que no puede ir junto al naranja de v).
  const mismoN = (a, b) => Math.abs(a - b) < 1e-9;
  const lz = val => { const r = F3.lorentz(val); return Object.assign({}, r, { datos: Object.assign({}, r.datos, { flechas: r.datos.flechas.map(fl => (fl.color === 'c-d' ? Object.assign({}, fl, { color: 'c-h' }) : fl)) }) }); };
  const mesaMano = {
    id: 'mano-derecha-3d', titulo: 'La mano derecha en 3D', pieza: 'fis-espacio-3d',
    consigna: 'El ángulo entre la velocidad y el campo se abre y se cierra solo: mira la fuerza. Gira la escena con el dedo.',
    controles: [
      { id: 'th', etiqueta: 'Ángulo entre v y B', min: 0, max: 180, paso: 15, inicio: 60, unidad: '°', decimales: 0, auto: { velocidad: 30, modo: 'rebota' } },
      { id: 'fi', etiqueta: 'Giro de v alrededor de B', min: 0, max: 315, paso: 45, inicio: 90, unidad: '°', decimales: 0 },
      { id: 'q', etiqueta: 'Carga', opciones: [{ valor: 1, texto: 'Positiva' }, { valor: -1, texto: 'Negativa' }] },
    ],
    dibujo: val => ({ datos: lz(val).datos, estado: {} }),
    lectura: val => [`θ = ${f(val.th, 0)}°: `, FF, ` = ${f(lz(val).modulo)} · |q| · `, VV, ' · ', BB],
    invitaciones: [
      { texto: 'Haz que la carga se mueva y no reciba ninguna fuerza.',
        logrado: val => mismoN(lz(val).modulo, 0),
        bien: 'La velocidad va a lo largo del campo: no lo cruza.',
        pista: 'Lleva el ángulo entre v y B a un extremo.' },
      { texto: 'Logra la fuerza más grande que permite la mesa.',
        logrado: val => mismoN(lz(val).modulo, 1),
        bien: 'A 90°, toda la velocidad cruza el campo: la fuerza es |q| · v · B entera.' },
      { texto: 'Logra que la fuerza valga justo la mitad de la mayor.',
        logrado: val => mismoN(lz(val).modulo, 0.5),
        bien: 'El seno de 30° es 1/2: solo la mitad de la velocidad cruza el campo.',
        pista: 'La línea punteada es la parte de v que cruza B. Hazla la mitad de v.' },
    ],
  };
  // Dos cables a tu medida: las corrientes, su sentido y la separación (cablesParalelos y campoHilos del motor).
  const fPar = val => M.cablesParalelos(val.i1, val.m === 1 ? val.i2 : -val.i2, val.d / 100);
  const mesaCables = {
    id: 'dos-cables', titulo: 'Dos cables a tu medida', pieza: 'fis-iman',
    consigna: 'Cambia las dos corrientes, su sentido y la separación de los cables, y mira la fuerza sobre cada uno.',
    controles: [
      { id: 'i1', etiqueta: 'Corriente del cable 1', min: 5, max: 25, paso: 5, inicio: 10, unidad: 'A', decimales: 0 },
      { id: 'i2', etiqueta: 'Corriente del cable 2', min: 5, max: 25, paso: 5, inicio: 10, unidad: 'A', decimales: 0 },
      { id: 'm', etiqueta: 'Sentido del cable 2', opciones: [{ valor: 1, texto: 'Igual al cable 1' }, { valor: 0, texto: 'Opuesto' }], inicio: 1 },
      { id: 'd', etiqueta: 'Separación', min: 2, max: 5, paso: 1, inicio: 5, unidad: 'cm', decimales: 0 },
    ],
    dibujo: val => paralelosFig(val.m === 1, { d: val.d, f1: true, f2: true, t1: `${f(val.i1)} A`, t2: `${f(val.i2)} A` }),
    lectura: val => [FF, ` = ${f(fPar(val).porLargo * 1000, 2)} mN por metro, sobre cada cable`],
    invitaciones: [
      { texto: 'Logra que los cables se repelan con 1 mN por cada metro.',
        logrado: val => val.m === 0 && mismoN(fPar(val).porLargo * 1000, 1),
        bien: 'Hay varias maneras: lo que cuenta es el producto de las corrientes entre la separación.' },
      { texto: 'Pon en un cable cinco veces la corriente del otro.',
        logrado: val => val.i1 === 5 * val.i2 || val.i2 === 5 * val.i1,
        bien: 'Las dos flechas miden lo mismo: la fuerza es igual sobre los dos cables.' },
      { texto: 'Busca la fuerza más grande que permite la mesa.',
        logrado: val => val.i1 === 25 && val.i2 === 25 && val.d === 2,
        bien: 'Mucha corriente en los dos y poca separación.' },
    ],
  };
  // Mesa 3.0 (17 dic 2026): «Imanes, cables y cargas». Siete situaciones sobre una mesa de laboratorio, en 3D: el campo de
  // un cable recto (con brújulas, como Ørsted), de una espira, de un solenoide y de un imán de barra; un electrón entre
  // dos bobinas (círculo, hélice o recta según el ángulo) y dos cables paralelos que se atraen o se repelen. Todo número y
  // toda forma salen de nucleo/campo3d.js, que usa plantillas/magnetismo/motor.js (regla 1). El control t enciende la
  // corriente y la deja correr (se mueve solo); los retos miran el estado final, que no depende de t.
  const c3 = val => C3.escena(val);
  const c3fin = val => C3.escena(Object.assign({}, val, { t: 100 })).medidas;
  const lecturaC3 = val => {
    const x = C3.lectura(c3(val), val.t);
    if (typeof x === 'string') return [x];
    return x.B ? [BB, ` = ${x.B}`] : [FF, ` = ${x.F}`];
  };
  const mesaCampo = {
    id: 'imanes-cables-cargas', titulo: 'Imanes, cables y cargas', pieza: 'fis-campo-3d',
    consigna: 'Elige una situación y mira cómo se enciende el campo. Cambia la corriente y su sentido; gira la mesa con el dedo.',
    controles: [
      { id: 'caso', etiqueta: 'Situación', opciones: C3.CASOS },
      { id: 'I', etiqueta: 'Corriente', min: 2, max: 10, paso: 2, inicio: 6, unidad: 'A', decimales: 0 },
      { id: 's', etiqueta: 'Sentido de la corriente', opciones: [{ valor: 1, texto: 'Así' }, { valor: -1, texto: 'Al revés' }] },
      { id: 'th', etiqueta: 'Ángulo del electrón con B', min: 0, max: 90, paso: 15, inicio: 60, unidad: '°', decimales: 0 },
      { id: 't', etiqueta: 'Avance', min: 0, max: 100, paso: 5, inicio: 100, unidad: '%', decimales: 0, auto: { velocidad: 8 } },
    ],
    dibujo: val => ({ datos: c3(val).datos, estado: {} }),
    lectura: lecturaC3,
    invitaciones: [
      { texto: 'Con el cable recto, logra que el campo a 2 cm llegue a 100 μT.',
        logrado: val => val.caso === 'cable' && c3fin(val).B >= 100e-6 - 1e-12,
        bien: 'Es cuatro veces el campo de la Tierra: las brújulas casi siguen el círculo.',
        pista: 'El campo del cable crece con la corriente.' },
      { texto: 'Guarda la espira y el solenoide con la misma corriente, y compara su campo.',
        logrado: (val, g) => g.some(a => a.caso === 'espira' && g.some(b => b.caso === 'solenoide' && b.I === a.I)),
        bien: 'Con 20 vueltas juntas, el solenoide tiene 15 veces el campo de la espira.',
        pista: 'Guarda un caso con la espira; cambia a solenoide sin tocar la corriente y guarda otro.' },
      { texto: 'Haz que el electrón avance dando vueltas, en hélice.',
        logrado: val => val.caso === 'carga' && c3fin(val).forma === 'hélice',
        bien: 'La parte de v a lo largo de B no se desvía: gira y avanza.',
        pista: 'Ni 0° ni 90°: un ángulo intermedio.' },
      { texto: 'Haz que el electrón cruce el campo sin desviarse.',
        logrado: val => val.caso === 'carga' && c3fin(val).F === 0,
        bien: 'A lo largo del campo no hay fuerza: sen 0° = 0.',
        pista: 'Lleva el ángulo entre v y B a un extremo.' },
      { texto: 'Logra que el electrón gire en un círculo de menos de 1 cm de radio.',
        logrado: val => val.caso === 'carga' && c3fin(val).forma === 'círculo' && c3fin(val).r < 0.01,
        bien: 'Más corriente en las bobinas, más campo: el círculo se cierra.',
        pista: 'Pon el electrón a 90° del campo y sube la corriente.' },
      { texto: 'Haz que dos cables se alejen uno del otro con la mayor fuerza.',
        logrado: val => val.caso === 'opuestos' && val.I === 10,
        bien: 'Corrientes opuestas se repelen: al revés que las cargas eléctricas.',
        pista: 'Mira el sentido de cada cable y la corriente.' },
    ],
  };
  const IDEAS = [imanBrujula, oersted, espiraSolenoide, fuerzaCarga, orbitaIdea, fuerzaCable];
  const MESAS = [mesaCampo, mesaMano, mesaCables];
  const MESA_IDEAS = { 'imanes-cables-cargas': ['iman-brujula', 'oersted', 'espira-solenoide', 'orbita', 'fuerza-cable'], 'mano-derecha-3d': ['fuerza-carga'], 'dos-cables': ['fuerza-cable'] };

  // ---------- Glosario de la unidad (de 2 a 4 términos por idea; cada uno en la primera idea que lo usa) ----------
  // Ningún `simple` ni ejemplo dice lo que responde una Predice (los dos polos de cada pedazo, el campo que se invierte con
  // la corriente y con el lado del cable, el campo que se duplica al apretar las vueltas, la fuerza nula sobre una carga
  // quieta, el doble de radio con el mismo período, los lados de la U que se alejan).
  const GLOSARIO = [
    { termino: 'polo magnético', formas: ['polo magnético', 'polos magnéticos', 'polo norte', 'polo sur', 'polos'],
      def: 'Cada una de las dos zonas de un imán donde su efecto es más intenso. Se llaman norte y sur.',
      simple: 'Cada extremo de un imán, donde más atrae.',
      ejemplos: ['Los dos extremos de un imán de barra.', 'Las dos puntas de un imán de herradura.', 'La punta marcada de una brújula es su polo norte.'],
      ver: ['campo magnético'] },
    { termino: 'campo magnético', simbolo: 'B', medida: 'T', formas: ['campo magnético', 'campos magnéticos'],
      def: 'Lo que un imán o una corriente crea a su alrededor. En cada punto tiene tamaño, en teslas, y dirección.',
      simple: 'Lo que hay alrededor de un imán y orienta una brújula.',
      ejemplos: ['Pegado a un imán de refrigeradora: unos 5 mT.', 'El de la Tierra: decenas de microteslas.', 'Dentro de un resonador de hospital: 1,5 T.'],
      ver: ['polo magnético'] },
    { termino: 'brújula', formas: ['brújula', 'brújulas'],
      def: 'Aguja imantada que gira libre. Su punta marcada, el polo norte de la aguja, apunta como el campo del lugar.',
      simple: 'Una aguja imantada que gira sola y señala el campo.',
      ejemplos: ['La brújula de un explorador.', 'La brújula del celular, que usa un sensor.', 'Una aguja imantada que flota sobre un corcho.'],
      ver: ['campo magnético'] },
    { termino: 'mano derecha', formas: ['regla de la mano derecha', 'mano derecha', 'pulgar derecho'],
      def: 'Da el sentido del campo de un cable: pulgar con la corriente; los demás dedos giran como el campo.',
      simple: 'El pulgar marca la corriente; los otros dedos, el giro del campo.',
      ejemplos: ['Corriente hacia el techo: vista desde arriba, el campo gira en sentido antihorario.', 'Corriente hacia ti: el campo gira en sentido antihorario.', 'Un cable vertical con corriente hacia el techo: al norte del cable, el campo apunta al oeste.'],
      ver: ['campo magnético'] },
    { termino: 'permeabilidad del vacío', simbolo: 'μ₀', medida: 'T·m/A', formas: ['permeabilidad del vacío', 'μ₀'],
      def: 'Constante que dice cuánto campo magnético crea una corriente en el vacío o el aire: unos 4π × 10⁻⁷ T·m/A.',
      simple: 'El número fijo de las fórmulas del campo de una corriente.',
      ejemplos: ['μ₀ ≈ 4π × 10⁻⁷ T·m/A.', 'μ₀ entre 2π es 2 × 10⁻⁷ T·m/A.', 'Vale casi lo mismo en el aire que en el vacío.'],
      ver: ['campo magnético'] },
    // «tesla» lleva también el militesla y el microtesla: Inducción electromagnética manda a ver «tesla» desde «weber».
    { termino: 'tesla', formas: ['tesla', 'teslas', 'militesla', 'militeslas', 'microtesla', 'microteslas'],
      def: 'Unidad del campo magnético, de símbolo T. Su milésima parte es el mT; su millonésima, el μT.',
      simple: 'La unidad con que se mide el campo magnético.',
      ejemplos: ['1 T = 1000 mT.', '1 T = 1 000 000 μT.', 'Un cable con 5 A, a 2 cm: 50 μT.'],
      ver: ['campo magnético'] },
    { termino: 'espira', formas: ['espira', 'espiras'],
      def: 'Alambre doblado en una sola vuelta cerrada, como un aro, por donde pasa corriente.',
      simple: 'Una sola vuelta de alambre, como un aro.',
      ejemplos: ['Un aro de alambre conectado a una pila.', 'Cada vuelta de un carrete de alambre.', 'Una vuelta de la bobina de un parlante.'],
      ver: ['solenoide'] },
    { termino: 'solenoide', formas: ['solenoide', 'solenoides', 'carrete'],
      def: 'Alambre enrollado en muchas vueltas seguidas, a lo largo de un tubo. Por dentro, su campo es casi parejo.',
      simple: 'Un alambre enrollado como un resorte largo.',
      ejemplos: ['Un carrete de alambre de cobre.', 'La bobina de un timbre eléctrico.', 'El imán de un resonador de hospital.'],
      ver: ['espira', 'vueltas por metro'] },
    { termino: 'vueltas por metro', simbolo: 'n', formas: ['vueltas por metro'],
      def: 'Número de vueltas de un solenoide dividido entre su largo en metros.',
      simple: 'Cuán juntas están las vueltas de un alambre enrollado.',
      ejemplos: ['300 vueltas en 15 cm: 2000 vueltas por metro.', '100 vueltas en 1 m: 100 vueltas por metro.', '50 vueltas en 5 cm: 1000 vueltas por metro.'],
      ver: ['solenoide'] },
    { termino: 'fuerza magnética', simbolo: 'F', medida: 'N', formas: ['fuerza magnética', 'fuerzas magnéticas'],
      // 23 dic 2026: ni la definición ni `simple` dicen que la carga tiene que moverse; eso pregunta la Predice de la idea 4.
      def: 'Fuerza que un campo magnético puede hacer sobre una carga o sobre un cable con corriente. Es perpendicular al campo.',
      simple: 'El empujón de costado que un campo magnético puede dar a una carga.',
      ejemplos: ['La que tuerce el haz de un televisor antiguo.', 'La que mueve la bobina de un parlante.', 'La que desvía los rayos cósmicos que llegan a la Tierra.'],
      ver: ['regla de la palma'] },
    { termino: 'haz de electrones', formas: ['haz de electrones', 'haz'],
      def: 'Muchísimos electrones que avanzan juntos, uno tras otro, por el mismo camino.',
      simple: 'Un chorro fino de electrones que van por el mismo camino.',
      ejemplos: ['El que pinta la imagen en un televisor de tubo.', 'El de una ampolla de vidrio de laboratorio.', 'El de un microscopio electrónico.'],
      ver: ['fuerza magnética'] },
    { termino: 'regla de la palma', formas: ['regla de la palma', 'palma derecha'],
      def: 'Da el sentido de la fuerza: pulgar con la velocidad o la corriente, dedos con el campo; la mano empuja.',
      simple: 'Pulgar: lo que se mueve. Dedos: el campo. Palma: la fuerza.',
      ejemplos: ['Pulgar a la derecha y dedos hacia adentro: la palma mira hacia arriba.', 'Para un electrón, la fuerza va al revés de la palma.', 'En un cable, el pulgar va con la corriente.'],
      ver: ['fuerza magnética', 'mano derecha'] },
    // «campo uniforme» ya lo define fisica.electrostatica (mismo curso): el lector lo marca solo (integración, 10 dic).
    { termino: 'radio de giro', simbolo: 'r', medida: 'm', formas: ['radio de giro', 'radio del giro', 'radios de giro'],
      def: 'Radio del círculo que describe una carga dentro de un campo magnético uniforme.',
      simple: 'Qué tan abierta es la curva que hace una carga en el campo.',
      ejemplos: ['Un ion que gira con 20 cm de radio en un campo de 0,2 T.', 'Un ion más pesado, con la misma rapidez: un radio mayor.', 'Con más campo, un radio menor.'],
      ver: ['campo uniforme', 'hélice'] },
    { termino: 'hélice', formas: ['hélice', 'hélices'],
      def: 'Camino de una carga que gira alrededor de las líneas de un campo mientras avanza a lo largo de ellas.',
      simple: 'Un camino que da vueltas y avanza, como un resorte.',
      ejemplos: ['El camino de un electrón que entra inclinado a un campo.', 'La forma de un resorte estirado.', 'El borde de la rosca de un tornillo.'],
      ver: ['radio de giro'] },
    { termino: 'tramo de cable', simbolo: 'L', medida: 'm', formas: ['tramo de cable', 'tramo de alambre', 'tramo recto de cable'],
      def: 'La parte de un cable que queda dentro del campo magnético: solo esa parte recibe la fuerza.',
      simple: 'El pedazo de cable que está metido en el campo.',
      ejemplos: ['Los 20 cm de un alambre que cuelga entre los polos de un imán.', 'El lado de una bobina que pasa frente al imán de un motor.', 'El alambre de la bobina de un parlante, dentro de la ranura del imán.'],
      ver: ['fuerza magnética'] },
    { termino: 'fuerza por metro', formas: ['fuerza por metro', 'cada metro de cable', 'por cada metro'],
      def: 'Fuerza que recibe cada metro de un cable largo: la fuerza total dividida entre el largo.',
      simple: 'Cuánta fuerza le toca a cada metro de un cable.',
      ejemplos: ['Dos cables con 10 A, a 5 cm: 0,4 mN en cada metro.', 'Un cable de 5 m que recibe 10 mN: 2 mN en cada metro.', 'Se mide en newtons por metro, N/m.'],
      ver: ['cables paralelos'] },
    { termino: 'cables paralelos', formas: ['cables paralelos', 'cables rectos y paralelos'],
      def: 'Dos cables rectos, uno al lado del otro y siempre a la misma distancia.',
      simple: 'Dos cables que van lado a lado sin juntarse.',
      ejemplos: ['Los dos conductores del cable de una lámpara.', 'Los cables de una línea de alta tensión.', 'Dos rieles de cobre por los que pasa corriente.'],
      ver: ['fuerza magnética', 'tramo de cable'] },
  ];

  // Tabla de letras (propuesta §5): un solo significado en la unidad.
  const LETRAS = { B: 'campo magnético, en teslas', B_total: 'campo total en un punto', B_1: 'campo de la primera fuente', B_2: 'campo de la segunda fuente',
    'B_imán': 'campo del imán', B_Tierra: 'campo de la Tierra', I: 'corriente, en amperios', 'I₁': 'corriente del primer cable', 'I₂': 'corriente del segundo cable',
    I_1: 'corriente del primer cable', I_2: 'corriente del segundo cable', d: 'distancia al cable recto, o entre dos cables paralelos',
    R: 'radio de una espira (aquí no es resistencia)', r: 'radio del giro de una carga', N: 'número de vueltas', n: 'vueltas por metro', 'ℓ': 'largo del solenoide',
    L: 'largo del tramo de cable dentro del campo', q: 'carga, con su signo', v: 'rapidez', F: 'fuerza magnética', m: 'masa', g: 'gravedad, 10 m/s²',
    T: 'período del giro (junto a un número, T es tesla)', f: 'frecuencia del giro', 'θ': 'ángulo entre la velocidad (o el cable) y el campo', E: 'campo eléctrico, en N/C',
    'μ₀': 'permeabilidad del vacío, unos 4π × 10⁻⁷ T·m/A', x: 'distancia que se busca' };

  return {
    unidad: 'fisica.magnetismo',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/fis-iman.js', '/plantillas/magnetismo/motor.js', '/nucleo/fisica3d.js', '/nucleo/kit/piezas/fis-espacio-3d.js',
      '/nucleo/campo3d.js', '/nucleo/kit/piezas/fis-campo-3d.js',
      '/app/sala/holo-tiro.js', '/app/sala/holo-iman.js', '/contenido/escenas/fisica/magnetismo.js'],
    glosario: GLOSARIO,
    laboratorio: MESAS,
    laboratorioIdeas: MESA_IDEAS,
    historia: {
      texto: 'La brújula se usaba desde hacía siglos, pero nadie la relacionaba con la electricidad. En 1820, Hans Christian Ørsted notó que una corriente desviaba una aguja imantada cercana, y que la aguja no apuntaba hacia el alambre: se ponía de costado. La noticia corrió por Europa y, en pocas semanas, Ampère medía fuerzas entre cables con corriente.',
      pregunta: '¿Por qué la aguja no apunta hacia el cable?',
      fuente: { titulo: 'NASA — Oersted and the discovery of electromagnetism', url: 'https://pwg.gsfc.nasa.gov/earthmag/oersted.htm' },
    },
    ideas: IDEAS,
  };
});
