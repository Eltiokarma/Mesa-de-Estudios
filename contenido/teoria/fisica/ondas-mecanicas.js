/*
 * Teoría de «Ondas mecánicas y sonido» (fisica.ondas-mecanicas), para 5.º de secundaria y preuniversitario. Rehecha el
 * 22 dic 2026 con el método delegado (docs/metodo/unidad/etapa-delegada.md; propuesta en
 * docs/etapa18/propuesta-fisica.ondas-mecanicas.md; Gerson delegó el criterio y revisa después). Va después de
 * Movimiento armónico simple: usa amplitud, período, frecuencia y ω de allá; todo lo que usa vuelve a ir en Datos.
 *
 * Las seis ideas (cinco ids publicados; tres con otra Predice y `lambda-y-frecuencia` nueva: Avance.migrar, en
 * nucleo/avance.js, REHECHAS_E6 con las marcas prediccionOM y estudiadaOM):
 *   1 `la-cresta-avanza` «Qué viaja en una onda» .............. una soga agitada por Ana, con un lazo amarrado.
 *   2 `lambda-y-frecuencia` «Longitud de onda y frecuencia» ... la misma soga, con una regla debajo.
 *   3 `funcion-de-onda` «Función de onda» ..................... un tramo de soga con su fórmula.
 *   4 `rapidez-cuerda` «Rapidez en una cuerda» ................ una soga que pasa por una polea y sostiene una pesa.
 *   5 `ondas-estacionarias` «Ondas estacionarias» ............. una cuerda de guitarra con un vibrador.
 *   6 `intensidad-decibeles` «Intensidad y decibeles» ......... un parlante y un alumno con un sonómetro.
 * Objetos: pieza fis-cuerda (nucleo/kit/piezas/fis-cuerda.js), dibujos de prueba (data-prueba); gráficas con la pieza ejes.
 * La física sale del motor de la unidad (plantillas/ondas/motor.js, con sus casos): las formas de la soga, f₁, los
 * niveles en dB. Las cuentas de los ejemplos van rehechas aparte (scratchpad e18/ondas/cuentas.js) y en ondas-mecanicas.test.js.
 *
 * Letras (propuesta §5; campo `letras`): x la posición a lo largo del medio; y la altura de un punto sobre su lugar
 * quieto; A la amplitud; t el tiempo; d la distancia que avanza la forma; v la rapidez de la onda; λ la longitud de onda;
 * f la frecuencia (fₙ la del modo n, f₁ la fundamental); T el período (aquí T NO es la tensión); k y ω; F la tensión de
 * la cuerda («algunos libros la llaman T»); μ la masa por metro; m y L la masa y el largo de la cuerda; n el número de
 * vientres; P la potencia; I la intensidad; I₀ = 10⁻¹² W/m²; r la distancia a la fuente; β el nivel; N fuentes iguales.
 * COLORES (un color por magnitud, molde §5b; prueba en ondas-mecanicas.test.js): v naranja (c-o); λ violeta (c-f), lo
 *   que más se pide; f carmín (c-h); y y A turquesa (c-i); L (largo) en tinta (auditoría, 23 dic); r (distancia) también turquesa, y
 *   nunca van con A; I naranja (nunca junto a v); β violeta (nunca junto a λ). Las demás en tinta (la respuesta en tinta
 *   va en negrita). No se usa el verde, tampoco en el laboratorio (λ violeta desde el 23 dic).
 * Errores: ON1 a ON10 con respaldo (docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md; Wittmann y otros);
 *   los OND-* y SO-* son hipótesis de diseño; los de cálculo del examen salen de la columna «trampa» de
 *   docs/datos/admision-unmsm.csv (hipótesis).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de ondas se pide al usarlo: en la app llega por `requiere` (window.MotorOndas).
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../plantillas/ondas/motor.js') : root.MotorOndas));
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, motorOndas) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const PI = Math.PI;
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = xs => xs[Math.floor(r() * xs.length)];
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
  const elegir = fn => { for (let i = 0; i < 800; i++) { const c = fn(); if (c) return c; } throw new Error('ondas-mecanicas: sin caso'); };
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const distintos = (fmt, ...vs) => vs.every(v => Number.isFinite(v) && v > 0) && new Set(vs.map(fmt)).size === vs.length;
  const M = () => motorOndas();

  // ---- Letras con su color (un color por magnitud) ----
  const c = (col, t) => ({ v: `c-${col}`, t });
  const V = c('o', 'v'), LAM = c('f', 'λ'), FR = c('h', 'f'), YY = c('i', 'y'), AA = c('i', 'A'), LL = 'L', RR = c('i', 'r'), II = c('o', 'I'), BB = c('f', 'β');
  const sub = (l, s) => ({ sub: [l, s] });
  const F1 = sub(FR, '1'), FN = sub(FR, 'n'), I0 = sub('I', '0');
  const neg = l => ({ negrita: [l] });
  const frac = (a, b) => ({ frac: [a, b] });
  const raiz = x => ({ raiz: x });
  const pinta = (col, t) => ({ v: `c-${col}`, t });          // un valor con el color de su magnitud
  const cv = t => pinta('o', t), cl = t => pinta('f', t), cf = t => pinta('h', t), cy = t => pinta('i', t), cI = t => pinta('o', t), cb = t => pinta('f', t);
  const m_ = x => `${f(x, 2)}\u00a0m`;   // espacio duro: el número no se separa de su unidad

  // ---- Datos de la unidad (contrato, punto 13): herramientas, no el paso hecho ----
  const D = {
    rapidez: ['En un medio parejo, la forma avanza parejo: ', V, ' = d / Δt'],
    vlf: ['Rapidez de la onda: ', V, ' = ', LAM, ' · ', FR],
    fT: [FR, ' = 1 / T, con T el período: el tiempo de una oscilación'],
    cm: '1 m = 100 cm',
    km: '1 km = 1000 m',
    min: '1 min = 60 s',
    gramo: '1 kg = 1000 g',
    funcion: [YY, ' = ', AA, ' · sen(k · x − ω · t): avanza hacia +x; con «+» en vez de «−», hacia −x'],
    k: ['Número de onda: k = 2π / ', LAM],
    w: ['Frecuencia angular: ω = 2π · ', FR],
    vwk: [V, ' = ω / k'],
    uMax: ['Rapidez máxima de un punto del medio: ', AA, ' · ω'],
    cuerda: ['En una cuerda tensa: ', V, ' = ', raiz(frac('F', 'μ')), ', con F la tensión'],
    mu: ['Masa por metro: μ = m / ', LL],
    g: 'g = 10 m/s²',
    estac: ['Cuerda fija en sus dos extremos: ', LL, ' = n · ', LAM, ' / 2 y ', FN, ' = n · ', V, ' / (2 · ', LL, ')'],
    nodos: 'Nodo: punto de la cuerda que no se mueve (los extremos fijos son nodos). Vientre: tramo que oscila entre dos nodos seguidos',
    super: 'Donde dos ondas se cruzan, las alturas se suman con su signo',
    I: ['Intensidad a la distancia ', RR, ' de una fuente que suena igual hacia todos lados: ', II, ' = P / (4π · ', RR, '²)'],
    beta: ['Nivel de intensidad: ', BB, ' = 10 · log(', II, ' / ', I0, '), con ', I0, ' = 10⁻¹² W/m²'],
    log: 'log 2 ≈ 0,3;   log 3 ≈ 0,48;   log 10 = 1',
    suma: 'Fuentes con sonidos distintos: sus intensidades se suman',
    ampl: ['La intensidad es proporcional al cuadrado de la amplitud: si ', AA, ' se multiplica por k, ', II, ' se multiplica por k²'],
    inv: 'Si log x = a, entonces x = 10ᵃ',
  };

  // ---- Figuras: pieza fis-cuerda; la forma de la soga la da el motor ----
  const perfil = (fn, L, n = 161) => Array.from({ length: n }, (_, i) => { const x = L * i / (n - 1); return [x, fn(x)]; });
  const sogaFig = (o, extra = {}) => ({ pieza: 'fis-cuerda', datos: Object.assign({ escena: 'soga', largo: o.largo || 4, escalaY: o.escalaY || 7, fin: o.fin || 'poste' }, o, extra), estado: {} });
  const ejesFig = datos => ({ pieza: 'ejes', datos, estado: {} });
  // Gráfica y–t de un punto (la película) y y–x de toda la soga (la foto).
  const graficaYT = (A, T, tmax, extra = {}) => Object.assign({
    x: { min: 0, max: tmax, paso: T / 2, nombre: 't', unidad: 's', decimales: 2 },
    y: { min: -A * 1.5, max: A * 1.5, paso: A, nombre: 'y', unidad: 'cm', decimales: 0, color: 'i' },
    curvas: [{ puntos: perfil(t => A * Math.sin(2 * PI * t / T), tmax, 161), color: 'i' }] }, extra);

  // =====================================================================================================================
  // Idea 1: qué viaja en una onda. La soga de 4 m que Ana agita una vez por segundo: λ = 2 m, v = 2 m/s, A = 2 cm.
  // y = 2 · sen(π · x − 2π · t) cm (motor: onda({ A: 2, f: 1, lambda: 2 })); la cresta marcada va por x = 0,5 + 2 · t.
  // Cambia: el instante · Permanece: la soga y el lazo en x = 1,5 m · Se reserva: el resorte empujado a lo largo (Predice).
  // =====================================================================================================================
  const XL = 1.5;
  const onda1 = () => M().onda({ A: 2, f: 1, lambda: 2 });
  const cresta1 = t => 0.5 + 2 * t;
  const soga1 = (t, extra = {}) => {
    const o = onda1(), xc = cresta1(t);
    return sogaFig({ perfil: perfil(x => o.y(x, t), 4), lazo: { x: XL, y: o.y(XL, t) }, regla: true,
      marcas: xc <= 4 + 1e-9 ? [Object.assign({ x: xc, y: 2, color: 'o' }, extra.llaves ? {} : { rotulo: 'cresta' })] : [] }, extra);
  };
  // Un resorte de 4 m con 40 espiras; un pulso de compresión centrado en xc corre cada espira hasta 8 cm hacia adelante.
  const espiras = (xc, a = 0.12) => Array.from({ length: 40 }, (_, k) => { const e = 0.1 * k + 0.05; return xc === null ? e : e + a * Math.exp(-(((e - xc) / 0.25) ** 2)); });
  const resorteFig = (xc, extra = {}) => ({ pieza: 'fis-cuerda', datos: Object.assign({ escena: 'resorte', largo: 4, espiras: espiras(xc), marcada: 10 }, extra), estado: {} });
  // Un pulso de forma de campana con centro en xc (motor: pulso).
  // Con extra.otro, el mismo pulso en otra posición va punteado (la segunda foto).
  const pulsoFig = (xc, extra = {}) => {
    const p = M().pulso({ A: 2.5, ancho: 0.35, v: 1, x0: xc }), L = extra.largo || 4, ps = [{ puntos: perfil(x => p.y(x, 0), L, 201) }];
    if (extra.otro !== undefined) { const q = M().pulso({ A: 2.5, ancho: 0.35, v: 1, x0: extra.otro }); ps.push({ puntos: perfil(x => q.y(x, 0), L, 201), discontinua: true }); }
    const e = Object.assign({}, extra); delete e.otro;
    return sogaFig({ perfiles: ps }, e);
  };

  // Ejemplos de la idea 1. Cuentas rehechas aparte (scratchpad e18/ondas/cuentas.js): (3,5 − 0,5)/1,5; 4,5/3; (2,8 − 0,4)/0,6;
  // 4 · 3; 1500/5000; 3/2 y 4,5/1,5; 2,4/0,8; nivel 3: 1,5 + (4,5 − 3)/3 … ver la lista en cuentas.js.
  const EJEMPLOS_CRESTA = [
    { nivel: 1, titulo: 'La cresta que avanza',
      figura: sogaFig({ perfil: perfil(x => onda1().y(x, 0), 4), regla: true, marcas: [{ x: 0.5, y: 2, color: 'o', rotulo: 't = 0' }],
        textos: [{ x: 230, y: 30, t: 't = 1,5 s: x = 3,5 m', ancla: 'middle', color: 'o' }] }),
      enunciado: ['Una cresta de la soga pasa por x = 0,5 m y, 1,5 s después, por x = 3,5 m. ¿Con qué rapidez ', V, ' avanza la onda?'],
      datos: [D.rapidez],
      solucion: [{ texto: 'La forma avanzó de 0,5 m a 3,5 m, es decir 3 m, en 1,5 s:', ecuacion: [V, ' = ', frac('3 m', '1,5 s'), ' = ', cv('2 m/s')] }],
      respuesta: [V, ' = ', cv('2 m/s')] },
    { nivel: 1, titulo: 'El pulso hasta el poste',
      figura: pulsoFig(0.4, { largo: 4.5, regla: true, avance: { texto: 'v = 3 m/s', color: 'o' } }),
      enunciado: ['Ana da un solo golpe a una soga de 4,5 m y sale un pulso que avanza a ', V, ' = 3 m/s. ¿Cuánto tarda en llegar al poste?'],
      datos: [D.rapidez],
      solucion: [{ texto: 'De la rapidez se despeja el tiempo: la distancia entre la rapidez.', ecuacion: ['Δt = ', frac('4,5 m', '3 m/s'), ' = ', neg('1,5 s')] }],
      respuesta: ['Δt = ', neg('1,5 s')] },
    { nivel: 1, titulo: 'Lo que hace el lazo',
      figura: soga1(0, { textos: [{ x: 230, y: 30, t: '¿cuánto avanza el lazo?', ancla: 'middle' }] }),
      enunciado: ['Mientras la onda de la soga avanza 4 m, ¿cuánto se corre el lazo amarrado en x = 1,5 m hacia el poste?'],
      datos: [D.rapidez],
      solucion: [{ texto: 'El lazo está amarrado a un pedazo de soga, y ese pedazo solo sube y baja cuando pasan las crestas y los valles. Lo que avanza 4 m es la forma, no la soga.' }],
      respuesta: [neg('Nada'), ': solo sube y baja en x = 1,5 m'] },
    { nivel: 1, titulo: 'De costado: transversal',
      figura: soga1(0.25, { avance: { texto: 'avanza', color: 'o' } }),
      enunciado: ['Ana mueve la mano de arriba abajo y la onda avanza a lo largo de la soga, hacia el poste. ¿Qué tipo de onda es?'],
      datos: ['Transversal: el medio oscila de costado a la dirección en que avanza la onda', 'Longitudinal: el medio oscila a lo largo de esa dirección'],
      solucion: [{ texto: 'Cada pedazo de soga sube y baja, de costado a la dirección en que avanza la onda, que es horizontal.' }],
      respuesta: ['Una onda ', neg('transversal')] },
    { nivel: 1, titulo: 'El sonido de un parlante',
      figura: { pieza: 'fis-cuerda', datos: { escena: 'parlante', rmax: 10, frentes: 4 }, estado: {} },
      enunciado: ['La membrana de un parlante empuja el aire hacia adelante y lo jala hacia atrás. Las capas de aire van y vienen en la dirección en que avanza el sonido. ¿Qué tipo de onda es?'],
      datos: ['Transversal: el medio oscila de costado a la dirección en que avanza la onda', 'Longitudinal: el medio oscila a lo largo de esa dirección'],
      solucion: [{ texto: 'El aire oscila a lo largo de la dirección en que viaja el sonido: se forman zonas apretadas y zonas sueltas que avanzan.' }],
      respuesta: ['Una onda ', neg('longitudinal')] },
    { nivel: 2, titulo: 'Dos fotos en centímetros',
      figura: pulsoFig(0.4, { otro: 2.8, regla: true, textos: [{ x: 200, y: 30, t: 'punteado: 0,6 s después', ancla: 'middle' }] }),
      enunciado: ['En una foto, el centro de un pulso está a 40 cm de la mano. En otra, 0,6 s después, está a 2,8 m. ¿Qué rapidez ', V, ' tiene el pulso?'],
      datos: [D.rapidez, D.cm],
      solucion: [
        { texto: 'Primero las dos posiciones en metros: 40 cm son 0,4 m. El pulso avanzó la diferencia:', ecuacion: ['d = 2,8 − 0,4 = 2,4 m'] },
        { texto: 'Esa distancia entre el tiempo entre las fotos:', ecuacion: [V, ' = ', frac('2,4 m', '0,6 s'), ' = ', cv('4 m/s')] },
      ],
      respuesta: [V, ' = ', cv('4 m/s')] },
    { nivel: 2, titulo: 'El camino del lazo',
      figura: soga1(0, { textos: [{ x: 230, y: 30, t: 'A = 3 cm', ancla: 'middle', color: 'i' }] }),
      enunciado: ['La onda de una soga tiene amplitud ', AA, '\u00a0=\u00a03 cm. ¿Qué distancia recorre el lazo, subiendo y bajando, mientras pasa una onda completa?'],
      datos: ['Amplitud: lo que sube un punto del medio desde su lugar quieto', 'Una onda completa es una cresta y un valle'],
      solucion: [
        { texto: 'Desde su lugar quieto, el lazo sube 3 cm hasta la cresta y baja 3 cm de vuelta; después baja 3 cm hasta el valle y sube 3 cm.' },
        { texto: 'Son cuatro tramos de una amplitud, todos sin salir de x = 1,5 m:', ecuacion: ['4 · ', AA, ' = 4 · 3 = ', cy('12 cm')] },
      ],
      respuesta: [cy('12 cm'), ', sin avanzar hacia el poste'] },
    { nivel: 2, titulo: 'Un golpe en el riel',
      figura: { pieza: 'fis-cuerda', datos: { escena: 'soga', largo: 1.5, fin: 'nada', perfil: [[0, 0], [1.5, 0]], textos: [{ x: 160, y: 40, t: 'riel de acero, 1,5 km', ancla: 'middle' }] }, estado: {} },
      enunciado: ['Un obrero golpea un riel de acero. El sonido viaja por el riel a ', V, ' = 5000 m/s. ¿Cuánto tarda en llegar a 1,5 km?'],
      datos: [D.rapidez, D.km],
      solucion: [
        { texto: 'La distancia en metros: 1,5 km son 1500 m.' },
        { texto: 'El tiempo es la distancia entre la rapidez:', ecuacion: ['Δt = ', frac('1500 m', '5000 m/s'), ' = ', neg('0,3 s')] },
      ],
      respuesta: ['Δt = ', neg('0,3 s')] },
    { nivel: 2, titulo: 'Dos corchos en el estanque',
      figura: { pieza: 'fis-cuerda', datos: { escena: 'soga', largo: 5, fin: 'nada', perfil: perfil(x => (x < 3.2 ? 1.5 * Math.sin(2 * PI * x / 1) : 0), 5), regla: true,
        marcas: [{ x: 3, y: 0, color: 'i', rotulo: 'corcho 1' }, { x: 4.5, y: 0, color: 'i', rotulo: 'corcho 2' }] }, estado: {} },
      enunciado: ['Cae una piedra al agua. La onda llega en 2 s a un corcho que está a 3 m. ¿En cuánto tiempo, desde que cae, llega a otro corcho a 4,5 m?'],
      datos: [D.rapidez],
      solucion: [
        { texto: 'Con el primer corcho se halla la rapidez de la onda en el agua:', ecuacion: [V, ' = ', frac('3 m', '2 s'), ' = 1,5 m/s'] },
        { texto: 'Con esa rapidez, el tiempo hasta el segundo corcho:', ecuacion: ['Δt = ', frac('4,5 m', '1,5 m/s'), ' = ', neg('3 s')] },
      ],
      respuesta: ['Δt = ', neg('3 s')] },
    { nivel: 2, titulo: 'La compresión del resorte',
      figura: resorteFig(1.2, { avance: { texto: 'avanza', color: 'o' } }),
      enunciado: ['En un resorte largo, una compresión avanza 2,4 m en 0,8 s, y cada espira va y viene apenas 1 cm. ¿Qué rapidez ', V, ' tiene la onda?'],
      datos: [D.rapidez],
      solucion: [
        { texto: 'Lo que avanza 2,4 m es la compresión, la forma. El centímetro que va y viene cada espira no entra en la cuenta:', ecuacion: [V, ' = ', frac('2,4 m', '0,8 s'), ' = ', cv('3 m/s')] },
      ],
      respuesta: [V, ' = ', cv('3 m/s')] },
    // Nivel 3: correctas en A, B, C, D y E (una en cada letra en esta idea).
    { nivel: 3, titulo: 'Verdadero o falso',
      enunciado: ['¿Verdadera (V) o falsa (F)? I. En una onda mecánica viaja energía, no el medio. II. En una onda transversal, el medio oscila de costado a su avance. III. El sonido en el aire es transversal.'],
      alternativas: ['VVF', 'VVV', 'VFF', 'FVF', 'FFV'],
      datos: ['Onda mecánica: perturbación que viaja por un medio material'],
      solucion: [
        { texto: 'I es verdadera: cada pedazo del medio oscila cerca de su lugar y lo que llega lejos es la energía. II es verdadera: así se define una onda transversal. III es falsa: el aire va y viene a lo largo, y el sonido es longitudinal.' },
        { texto: 'VVV toma el sonido por transversal; VFF y FVF cambian una de las dos primeras; FFV las invierte todas.' },
      ],
      respuesta: [neg('A'), ', VVF'] },
    { nivel: 3, titulo: 'Cuándo llega al poste',
      figura: pulsoFig(1.2, { otro: 3, largo: 4.5, regla: true, textos: [{ x: 8, y: 22, t: 't = 0,4 s' }, { x: 312, y: 22, t: 't = 1 s (punteado)', ancla: 'end' }] }),
      enunciado: ['El centro de un pulso pasa por x = 1,2 m a los 0,4 s y por x = 3 m a 1 s. El poste está en x = 4,5 m. ¿En qué instante llega al poste?'],
      alternativas: ['0,5 s', '1,5 s', '2,5 s', '0,6 s'],
      datos: [D.rapidez],
      solucion: [
        { texto: 'Entre las dos fotos el pulso avanzó 1,8 m en 0,6 s, así que va a 3 m/s. Desde x = 3 m le faltan 1,5 m, que recorre en 1,5/3 = 0,5 s, y a eso se suma el 1 s del reloj:', ecuacion: ['t = 1 + ', frac('1,5', '3'), ' = ', neg('1,5 s')] },
        { texto: '0,5 s es solo el último tramo; 2,5 s divide 4,5 entre 1,8, que es una distancia y no una rapidez; 0,6 s es el tiempo entre las fotos.' },
      ],
      respuesta: [neg('B'), ', ', neg('1,5 s')] },
    { nivel: 3, titulo: 'Cuáles son longitudinales',
      enunciado: ['¿Cuáles de estas ondas son longitudinales? I. El sonido en el aire. II. Una onda en una soga agitada de arriba abajo. III. Una compresión que corre por un resorte estirado.'],
      alternativas: ['Solo I', 'Solo II', 'I y III', 'II y III', 'I, II y III'],
      datos: ['Longitudinal: el medio oscila a lo largo de la dirección en que avanza la onda'],
      solucion: [
        { texto: 'En el aire y en el resorte, el medio va y viene a lo largo de la dirección de avance: I y III son longitudinales. La soga sube y baja de costado: II es transversal.' },
        { texto: '«Solo I» olvida el resorte; «Solo II» y «II y III» toman la soga por longitudinal; «I, II y III» las junta todas.' },
      ],
      respuesta: [neg('C'), ', I y III'] },
    { nivel: 3, titulo: 'Riel y aire',
      figura: { pieza: 'fis-cuerda', datos: { escena: 'soga', largo: 1.02, fin: 'nada', perfil: [[0, 0], [1.02, 0]], textos: [{ x: 160, y: 40, t: 'riel de 1020 m', ancla: 'middle' }] }, estado: {} },
      enunciado: ['Golpeas un riel y un amigo a 1020 m oye dos golpes: uno por el riel, a 5100 m/s, y otro por el aire, a 340 m/s. ¿Cuánto tiempo hay entre los dos?'],
      alternativas: ['3 s', '0,2 s', '3,2 s', '2,8 s', '0,21 s'],
      datos: [D.rapidez],
      solucion: [
        { texto: 'Cada sonido tarda la distancia entre su rapidez: por el aire, 1020/340 = 3 s; por el riel, 1020/5100 = 0,2 s. El del riel llega primero:', ecuacion: ['Δt = 3 − 0,2 = ', neg('2,8 s')] },
        { texto: '3 s y 0,2 s son cada tiempo por separado; 3,2 s los suma; 0,21 s divide 1020 entre la diferencia de las rapideces.' },
      ],
      respuesta: [neg('D'), ', ', neg('2,8 s')] },
    { nivel: 3, titulo: 'El corcho y las crestas',
      figura: { pieza: 'fis-cuerda', datos: { escena: 'soga', largo: 5, fin: 'nada', perfil: perfil(x => 1.5 * Math.sin(2 * PI * x / 1), 5), regla: true,
        marcas: [{ x: 2, y: 0, color: 'i', rotulo: 'corcho' }] }, estado: {} },
      enunciado: ['Una onda avanza 0,5 m/s en un estanque y en 10 s pasan cinco crestas por un corcho. ¿Cuánto se alejó el corcho de donde estaba?'],
      alternativas: ['5 m', '2,5 m', '10 m', '0,5 m', 'Casi nada'],
      datos: [D.rapidez],
      solucion: [
        { texto: 'En 10 s la forma avanzó 0,5 · 10 = 5 m, pero el corcho solo sube y baja con el agua de su lugar: no viaja con la onda.' },
        { texto: '5 m es lo que avanzó la forma; 2,5 m usa la mitad del tiempo; 10 m multiplica las cinco crestas por 2; 0,5 m toma la rapidez por distancia.' },
      ],
      respuesta: [neg('E'), ', casi nada'] },
  ];

  // Así se resuelve y Ahora tú: tres tipos (dos fotos, llegada, el lazo); Ahora tú va un tipo adelante con la misma semilla.
  const MEDIOS1 = ['una soga', 'un resorte largo', 'una cuerda tensa', 'una manguera estirada'];
  function casoCresta(tipo, r, resuelto) {
    if (tipo === 0) return Object.assign(elegir(() => {
      const x1 = r.de(resuelto ? [0.5, 1] : [0.2, 0.4, 0.8]), t1 = r.de(resuelto ? [0.5, 1] : [0.2, 0.4]), dt = r.de([0.2, 0.4, 0.5, 0.6, 0.8]);
      const v = r.de(resuelto ? [2.5, 3, 5] : [2, 4, 6]), x2 = x1 + v * dt, t2 = t1 + dt;
      return exacto(x2, 2) && x2 <= 6 && distintos(x => f(x), v, x2 / t2, (x2 - x1) * dt, dt / (x2 - x1)) && { x1, t1, x2, t2, v, dt, medio: r.de(MEDIOS1) };
    }), { tipo });
    if (tipo === 1) return Object.assign(elegir(() => {
      const d = r.de(resuelto ? [3, 4.5, 6] : [2, 2.4, 3.6, 4, 5]), v = r.de(resuelto ? [1.5, 2, 3] : [0.8, 1.2, 2.5, 4]), t = d / v;
      return exacto(t, 2) && t >= 0.5 && distintos(x => f(x), t, d * v, v / d, 2 * t) && { d, v, t, medio: r.de(MEDIOS1) };
    }), { tipo });
    return Object.assign(elegir(() => {
      const v = r.de(resuelto ? [1.5, 2, 3] : [0.5, 1, 2.5, 4]), dt = r.de(resuelto ? [2, 4] : [3, 5, 6]), A = r.de(resuelto ? [2, 5] : [3, 4, 6]);
      const d = v * dt;
      return exacto(d, 2) && d !== 4 * A && { v, dt, A, d, xl: r.de([1, 1.5, 2]) };
    }), { tipo });
  }
  const cresta = {
    id: 'la-cresta-avanza',
    titulo: 'Qué viaja en una onda',
    pregunta: 'Si la cresta avanza por la soga, ¿avanza también la soga?',
    temas: ['Ondas transversales y longitudinales'],
    pieza: 'fis-cuerda',
    aprendizaje: 'Una onda lleva energía y forma, no el medio: cada punto oscila en su lugar, de costado (transversal) o a lo largo (longitudinal).',
    actividad: 'Mover el reloj de una soga agitada y seguir una cresta y un lazo.',
    lee: {
      tarjetas: [
        { titulo: 'Una soga que se agita', texto: 'Ana ata una soga a un poste y sube y baja la mano, una vez por segundo. Por la soga corre una forma de crestas y valles: eso es una onda. A la soga, que la lleva, la llamamos el medio.',
          dibujo: soga1(0) },
        { titulo: 'Lo que se mide', texto: ['La altura ', YY, ' de un punto de la soga se mide desde su lugar quieto, en centímetros. La rapidez ', V, ' de la onda dice cuántos metros avanza la forma en cada segundo.'],
          ecuacion: [V, ' = 2 m/s: la forma avanza 2 m en cada segundo'] },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve el reloj poco a poco. Sigue con el dedo la cresta naranja y, a la vez, mira el lazo turquesa que está amarrado a la soga.' },
      ],
    },
    ejemplos: EJEMPLOS_CRESTA,
    juega: {
      pieza: 'fis-cuerda',
      consigna: 'Ana agita la soga una vez por segundo; la onda avanza a v = 2 m/s. Mueve el reloj: sigue la cresta y el lazo.',
      mision: {
        texto: 'Mueve el reloj hasta que la cresta naranja pase justo por el lazo.',
        // Una sola manera en la grilla de 0,05 s: t = 0,5 s (la cresta va por x = 0,5 + 2 · t y el lazo está en x = 1,5 m).
        logrado: val => Math.abs(val.t - 0.5) < 1e-9,
        bien: 'Listo: la cresta avanzó 1 m en 0,5 s. ¿Y el lazo, se movió?',
        pista: 'La cresta avanza 2 m cada segundo, y al lazo le falta 1 m.',
      },
      voz: 'Mueve el reloj. ¿El lazo se va con la cresta?',
      leyenda: [
        { s: 't', t: 'tiempo en el reloj, en segundos' },
        { s: V, t: 'rapidez con que avanza la forma' },
        { s: YY, t: 'altura del lazo sobre su lugar quieto' },
      ],
      controles: [{ id: 't', etiqueta: 'Reloj, t', min: 0, max: 1.75, paso: 0.05, inicio: 0, unidad: 's', decimales: 2 }],
      dibujo: val => soga1(val.t),
      // La lectura enuncia la relación: la cresta avanza v · t desde x = 0,5 m.
      lectura: val => ['cresta: 0,5 + 2 · t = ', `${m_(cresta1(val.t))};   lazo: `, YY, ` = ${f(onda1().y(XL, val.t), 1)}\u00a0cm`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un resorte largo está estirado sobre el piso. Una mano lo empuja a lo largo y regresa, y un apretón de espiras, la compresión, corre por el resorte. ¿Qué hace la espira pintada cuando pasa la compresión?',
      datos: ['El resorte está estirado sobre el piso', 'La mano empuja a lo largo del resorte y vuelve a su lugar, una sola vez', 'La espira pintada está entre la mano y el otro extremo del resorte'],
      opciones: [
        { id: 'c', texto: 'Se corre un poco a lo largo y vuelve a su lugar', correcta: true },
        { id: 'viaja', texto: 'Viaja con la compresión hasta el otro extremo', error: 'ON5',
          siFuera: 'Lo que viaja es la compresión: un apretón que pasa de espira en espira. Cada espira solo se corre un poco y vuelve.' },
        { id: 'sube', texto: 'Sube y baja, como el lazo de la soga', error: 'OND-COSTADO',
          siFuera: 'En la soga, la mano subía y bajaba. Aquí la mano empuja a lo largo, y las espiras se mueven en esa misma dirección.' },
        { id: 'quieta', texto: 'No se mueve nada: la compresión pasa sin mover las espiras', error: 'OND-QUIETA',
          siFuera: 'La forma pasa porque cada espira empuja a la siguiente. Para eso, la espira pintada tiene que moverse un poco.' },
      ],
      dibujo: resorteFig(0.35, { avance: { texto: 'la compresión avanza', color: 'o' }, textos: [{ x: 160, y: 188, t: '¿qué hace la espira pintada?', ancla: 'middle' }] }),
      revelar: resorteFig(1.05, { fantasmas: [1.05], textos: [{ x: 160, y: 188, t: 'se corre a lo largo y vuelve', ancla: 'middle', color: 'i' }] }),
      coincide: 'Coincide: la compresión pasa de espira en espira; cada espira se corre un poco a lo largo y vuelve a su lugar.',
    },
    mira: {
      haz: ['Espera un cuarto de segundo', 'Espera hasta los 0,5 s', 'Espera hasta 1 s', 'Prueba con el resorte'],
      pieza: 'fis-cuerda',
      datos: { pasos: [
        soga1(0, { textos: [{ x: 8, y: 22, t: 't = 0' }] }).datos,
        soga1(0.25, { fantasmasLazo: [-2], textos: [{ x: 8, y: 22, t: 't = 0,25 s' }] }).datos,
        soga1(0.5, { fantasmasLazo: [-2, 0], textos: [{ x: 8, y: 22, t: 't = 0,5 s' }] }).datos,
        soga1(1, { fantasmasLazo: [0, 2], textos: [{ x: 8, y: 22, t: 't = 1 s' }] }).datos,
        resorteFig(1.05, { fantasmas: [1.05], avance: { texto: 'avanza', color: 'o' } }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'En la primera foto, la cresta naranja está en x = 0,5 m. El lazo, amarrado en x = 1,5 m, está abajo, en un valle.' },
        { estado: { paso: 1 }, texto: 'Un cuarto de segundo después, la cresta avanzó 0,5 m. El lazo subió hasta la altura de la soga quieta, sin correrse hacia el poste.' },
        { estado: { paso: 2 }, texto: 'A los 0,5 s la cresta llega al lazo y lo levanta 2 cm. La forma recorrió 1 m; el lazo sigue en x = 1,5 m.', ecuacion: [V, ' = ', frac('1 m', '0,5 s'), ' = 2 m/s'] },
        { estado: { paso: 3 }, texto: 'Al segundo, la cresta ya pasó y el lazo volvió abajo. Lo que viajó fue la forma, y con ella la energía de la mano de Ana.' },
        { estado: { paso: 4 }, texto: 'En el resorte empujado a lo largo, cada espira va y viene en la dirección en que avanza la onda: es una onda longitudinal. La de la soga es transversal.' },
      ],
    },
    regla: {
      texto: 'Una onda mecánica es una perturbación: un movimiento que cada pedazo del medio pasa al siguiente. Lleva energía, pero no se lleva el medio: cada pedazo oscila cerca de su lugar. Si oscila de costado a la dirección de avance, la onda es transversal; si oscila a lo largo, longitudinal. En un medio parejo, la forma avanza con rapidez constante.',
      ecuacion: [V, ' = d / Δt: distancia entre tiempo'],
      condicion: 'el medio es parejo en todo el tramo: el mismo material, igual de tenso y del mismo grosor de punta a punta.',
      voz: 'Viaja la forma; cada pedazo del medio se queda cerca de su lugar.',
      dibujo: soga1(0.5, { fantasmasLazo: [-2], avance: { texto: 'v = 2 m/s', color: 'o' } }),
    },
    mundo: {
      hecho: 'La ola del estadio avanza unos 20 asientos por segundo',
      parrafos: [
        'En los estadios, la ola empieza cuando unas pocas personas se paran y levantan las manos. Sus vecinos las imitan un momento después, se paran y se vuelven a sentar, y así la ola recorre toda la tribuna.',
        'Un equipo de físicos midió olas en videos de partidos y encontró que avanzan unos 20 asientos por segundo, cerca de 12 m/s. Lo que da la vuelta al estadio es la forma: cada persona termina sentada en su mismo asiento.',
      ],
      pregunta: {
        texto: 'Una fila de la tribuna tiene 540 asientos y la ola avanza 20 asientos por segundo. ¿Cuánto tarda la ola en recorrer la fila?',
        opciones: [
          { id: 'c', texto: '27 s', correcta: true },
          { id: 'por', texto: '10 800 s', error: 'OND-MULTIPLICA',
            siFuera: 'El tiempo es la distancia entre la rapidez. Multiplicar 540 por 20 da 10 800, que no es un tiempo.' },
          { id: 'nadie', texto: 'Nunca la recorre: nadie deja su asiento', error: 'OND-QUIETA',
            siFuera: 'Es cierto que nadie deja su asiento, pero la forma sí recorre la fila: pasa de una persona a la siguiente.' },
          { id: 'vuelta', texto: '54 s', error: 'OND-IDA-VUELTA',
            siFuera: 'La ola avanza en un solo sentido, no va y vuelve. Contar la fila dos veces da 54 s.' },
        ],
        porque: 'El tiempo es la distancia entre la rapidez: 540 asientos entre 20 asientos por segundo son 27 s.',
      },
      fuente: 'Farkas, Helbing y Vicsek (2002), «Mexican waves in an excitable medium», Nature 419: 131-132.',
    },
    resuelve: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm + 900), q = casoCresta(sm % 3, r, true);
        if (q.tipo === 0) return {
          enunciado: [`Por ${q.medio} corre un pulso. En t = ${f(q.t1)} s su centro está en x = ${m_(q.x1)}, y en t = ${f(q.t2)} s, en x = ${m_(q.x2)}. ¿Qué rapidez `, V, ' tiene?'],
          datos: [D.rapidez],
          dibujo: pulsoFig(q.x1, { otro: q.x2, largo: 6, regla: true, textos: [{ x: 8, y: 22, t: `lleno: t = ${f(q.t1)} s` }, { x: 312, y: 22, t: `punteado: t = ${f(q.t2)} s`, ancla: 'end' }] }),
          pasos: [
            { tipo: 'pide', texto: ['Piden la rapidez ', V, ' del pulso: cuántos metros avanza su forma en cada segundo.'] },
            { tipo: 'datos', texto: `Dos fotos: x = ${m_(q.x1)} en t = ${f(q.t1)} s, y x = ${m_(q.x2)} en t = ${f(q.t2)} s.` },
            { tipo: 'regla', texto: 'En un medio parejo, la forma avanza parejo: la rapidez es lo que avanzó entre el tiempo que tardó.', ecuacion: [V, ' = d / Δt'] },
            { tipo: 'cuentas', texto: 'Lo que avanzó y el tiempo entre las fotos:', ecuacion: [`d = ${f(q.x2)} − ${f(q.x1)} = ${f(q.x2 - q.x1)} m`, '   ;   ', V, ` = ${f(q.x2 - q.x1)} / ${f(q.dt)} = `, cv(`${f(q.v)} m/s`)] },
            { tipo: 'sentido', texto: `Lo que avanza es la forma del pulso; cada pedazo de ${q.medio.replace(/^una? /, '')} solo se mueve un poco y vuelve.` },
          ],
          respuesta: [V, ' = ', cv(`${f(q.v)} m/s`)],
        };
        if (q.tipo === 1) return {
          enunciado: [`Por ${q.medio} de ${m_(q.d)} corre un pulso a `, V, ` = ${f(q.v)} m/s. ¿Cuánto tarda en ir de un extremo al otro?`],
          datos: [D.rapidez],
          dibujo: pulsoFig(0.4, { largo: Math.max(2, q.d), regla: true, avance: { texto: `v = ${f(q.v)} m/s`, color: 'o' } }),
          pasos: [
            { tipo: 'pide', texto: 'Piden el tiempo que tarda el pulso en recorrer todo el medio.' },
            { tipo: 'datos', texto: `El largo, ${m_(q.d)}, y la rapidez del pulso, ${f(q.v)} m/s.` },
            { tipo: 'regla', texto: 'En un medio parejo, la rapidez es la distancia entre el tiempo; se despeja el tiempo.', ecuacion: ['Δt = d / ', V] },
            { tipo: 'cuentas', texto: 'Se divide el largo entre la rapidez:', ecuacion: [`Δt = ${f(q.d)} / ${f(q.v)} = `, neg(`${f(q.t)} s`)] },
            { tipo: 'sentido', texto: `Comprobación: en ${f(q.t)} s, a ${f(q.v)} m/s, el pulso avanza ${f(q.v)} · ${f(q.t)} = ${f(q.d)} m, el largo entero.` },
          ],
          respuesta: ['Δt = ', neg(`${f(q.t)} s`)],
        };
        return {
          enunciado: [`La onda de una soga avanza a `, V, ` = ${f(q.v)} m/s y tiene `, AA, ` = ${q.A} cm. En ${q.dt} s, ¿cuánto se corre hacia el poste un lazo amarrado en x\u00a0=\u00a0${m_(q.xl)}?`],
          datos: [D.rapidez, 'Amplitud: lo que sube un punto del medio desde su lugar quieto'],
          dibujo: (() => { const o = M().onda({ A: q.A, f: 1, lambda: q.v }); return sogaFig({ perfil: perfil(x => o.y(x, 0), 4), lazo: { x: q.xl, y: o.y(q.xl, 0) }, regla: true, escalaY: 14 / q.A }); })(),
          pasos: [
            { tipo: 'pide', texto: 'Piden cuánto se corre el lazo a lo largo de la soga, no cuánto sube.' },
            { tipo: 'datos', texto: `La onda avanza ${f(q.v)} m/s durante ${q.dt} s; el lazo sube y baja ${q.A} cm alrededor de su lugar.` },
            { tipo: 'regla', texto: 'Una onda lleva la forma y la energía, no el medio: cada pedazo de soga oscila de costado, en su lugar.' },
            { tipo: 'cuentas', texto: 'La forma sí avanza:', ecuacion: [`d = ${f(q.v)} · ${q.dt} = ${f(q.d)} m`, '   ;   ', 'el lazo: ', neg('0 m')] },
            { tipo: 'sentido', texto: `Los ${f(q.d)} m son de la forma. El lazo sigue en x = ${m_(q.xl)}, subiendo y bajando ${q.A} cm.` },
          ],
          respuesta: [neg('Nada'), ': el lazo solo sube y baja'],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm), q = casoCresta((sm + 1) % 3, r, false);
        const ms = x => `${f(x)} m/s`, s_ = x => `${f(x)} s`;
        if (q.tipo === 0) return {
          pregunta: [`Por ${q.medio} corre un pulso. En t = ${f(q.t1)} s su centro está en x = ${m_(q.x1)}, y en t = ${f(q.t2)} s, en x = ${m_(q.x2)}. ¿Qué rapidez `, V, ' tiene?'],
          datos: [D.rapidez],
          dibujo: pulsoFig(q.x1, { otro: q.x2, largo: 6, regla: true, textos: [{ x: 8, y: 22, t: `lleno: t = ${f(q.t1)} s` }, { x: 312, y: 22, t: `punteado: t = ${f(q.t2)} s`, ancla: 'end' }] }),
          opciones: opciones(q.v, [
            { id: 'una', valor: q.x2 / q.t2, error: 'OND-UNA-FOTO', siFuera: t => `Usar distancia entre tiempo está bien, pero con lo que avanzó entre las fotos, no con la posición de una sola. Así sale ${t}.` },
            { id: 'por', valor: (q.x2 - q.x1) * q.dt, error: 'OND-MULTIPLICA', siFuera: t => `Restar las posiciones está bien, pero luego se divide entre el tiempo. Multiplicando sale ${t}.` },
            { id: 'inv', valor: q.dt / (q.x2 - q.x1), error: 'OND-INVIERTE', siFuera: t => `Usar lo que avanzó y el tiempo está bien, pero va la distancia arriba. Al revés sale ${t}.` },
          ], ms),
          solucion: { texto: 'Lo que avanzó entre el tiempo entre las fotos:', ecuacion: [V, ` = (${f(q.x2)} − ${f(q.x1)}) / ${f(q.dt)} = `, cv(ms(q.v))] },
        };
        if (q.tipo === 1) return {
          pregunta: [`Por ${q.medio} de ${m_(q.d)} corre un pulso a `, V, ` = ${f(q.v)} m/s. ¿Cuánto tarda en ir de un extremo al otro?`],
          datos: [D.rapidez],
          opciones: opciones(q.t, [
            { id: 'por', valor: q.d * q.v, error: 'OND-MULTIPLICA', siFuera: t => `Usar el largo y la rapidez está bien, pero el tiempo es su cociente. Multiplicando sale ${t}.` },
            { id: 'inv', valor: q.v / q.d, error: 'OND-INVIERTE', siFuera: t => `Dividir está bien, pero va el largo entre la rapidez. Al revés sale ${t}.` },
            { id: 'vuelta', valor: 2 * q.t, error: 'OND-IDA-VUELTA', siFuera: t => `El cociente está bien, pero el pulso solo va de un extremo al otro. Con ida y vuelta sale ${t}.` },
          ], s_),
          solucion: { texto: 'El largo entre la rapidez:', ecuacion: [`Δt = ${f(q.d)} / ${f(q.v)} = `, neg(s_(q.t))] },
        };
        return {
          pregunta: ['La onda de una soga avanza a ', V, ` = ${f(q.v)} m/s y tiene `, AA, ` = ${q.A} cm. En ${q.dt} s, ¿cuánto se corre hacia el poste un lazo amarrado a la soga?`],
          datos: [D.rapidez, 'Amplitud: lo que sube un punto del medio desde su lugar quieto'],
          opciones: opciones(0, [
            { id: 'forma', texto: `${f(q.d)} m`, error: 'OND-AVANZA', siFuera: t => `${t} es lo que avanza la forma. El lazo está amarrado a la soga, y la soga no viaja con la onda.` },
            { id: 'dos', texto: `${2 * q.A} cm`, error: 'OND-SUBE', siFuera: t => `${t} es lo que sube y baja el lazo, de valle a cresta. Eso es de costado, no hacia el poste.` },
            { id: 'amp', texto: `${q.A} cm`, error: 'OND-AMPLITUD', siFuera: t => `${t} es la amplitud: lo que sube el lazo desde su lugar. Hacia el poste no se corre.` },
          ], () => 'Nada: solo sube y baja'),
          solucion: { texto: 'Lo que viaja es la forma; el lazo oscila de costado en su lugar.', ecuacion: [`d = ${f(q.v)} · ${q.dt} = ${f(q.d)} m de la forma   ;   el lazo: `, neg('0 m')] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 2: longitud de onda y frecuencia. La misma soga, con las ondas a 2 m/s (motor: onda({ A: 2, f, v: 2 })); Ana
  // elige la frecuencia de la mano. Foto en t = 0: las crestas están en x = λ/4 + m · λ.
  // Cambia: la frecuencia · Permanece: la soga y su rapidez · Se reserva: una soga más gruesa atada a la delgada (Predice).
  // =====================================================================================================================
  const V2 = 2;
  const llaveL = (lam, x0, y, texto, color = 'f') => ({ de: x0, a: x0 + lam, y, color, texto });
  const soga2 = (fq, extra = {}) => {
    const o = M().onda({ A: 2, f: fq, v: V2 }), lam = o.lambda, x1 = lam / 4;
    return sogaFig({ perfil: perfil(x => o.y(x, 0), 4, 241), regla: true,
      llaves: x1 + lam <= 4 + 1e-9 ? [llaveL(lam, x1, 2, `λ = ${m_(lam)}`)] : [] }, extra);
  };
  // La soga delgada (v₁ = 2 m/s) atada en x = 2 m a una gruesa (v₂ = 1 m/s), con la mano a 2 Hz (motor: cambioMedio).
  const dosSogas = (llena = true, extra = {}) => {
    const cm = M().cambioMedio({ f: 2, v1: 2, v2: 1 }), k1 = 2 * PI / cm.lambda1, k2 = 2 * PI / cm.lambda2;
    const y = x => (x <= 2 ? 2 * Math.sin(k1 * x) : llena ? 2 * cm.t * Math.sin(k1 * 2 + k2 * (x - 2)) : 0);
    return sogaFig({ perfil: perfil(y, 4, 321), union: 2, regla: true,
      llaves: [llaveL(cm.lambda1, 0.25, 2, `λ₁ = ${m_(cm.lambda1)}`), ...(llena ? [llaveL(cm.lambda2, 2.125, 1.6, `λ₂ = ${m_(cm.lambda2)}`)] : [])] }, extra);
  };

  // Dos medios cualesquiera, de cada caso (auditoría, 23 dic): la razón λ₂/λ₁ del dibujo es la de los datos. Sin regla,
  // porque el dibujo está a escala propia; cada mitad muestra al menos una longitud de onda entera.
  const dosMedios = (l1, l2, extra = {}) => {
    const s = Math.min(1 / l1, 2 / l2, 2 / l1), a = l1 * s, b = l2 * s, k1 = 2 * PI / a, k2 = 2 * PI / b;
    const y = x => (x <= 2 ? 2 * Math.sin(k1 * x) : 1.6 * Math.sin(k1 * 2 + k2 * (x - 2)));
    return sogaFig({ perfil: perfil(y, 4, 401), union: 2, escala: { l1: a, l2: b } }, extra);
  };
  // Una soga con la longitud de onda del caso (auditoría, 23 dic): λ en metros, con su regla y su llave.
  const sogaLam = (lam, texto, extra = {}) => {
    const largo = Math.min(4, Math.max(1, Math.ceil(6 * lam * 2) / 2)), o = M().onda({ A: 2, f: 1, lambda: lam });
    return sogaFig({ largo, perfil: perfil(x => o.y(x, 0), largo, 321), regla: true, llaves: [llaveL(lam, lam / 4, 2, texto)] }, extra);
  };

  // Ejemplos de la idea 2. Cuentas rehechas aparte (scratchpad e18/ondas/cuentas.js): 1,5 · 2; 1/0,5; 5/2; 343/440;
  // 2/1 y 2/2; 12/4; 2 · 0,6 · 5; 8/4 · 1,5; 30/60 · 4; 1500/500; nivel 3: 340/1000 → 5000/1000; 340/680 y 350/680;
  // 343/220; 1/0,002 → 340/500; el doble de f.
  const EJEMPLOS_LAMBDA = [
    { nivel: 1, titulo: 'La rapidez de la soga',
      figura: soga2(2, { llaves: [llaveL(1.5, 0.375, 2, 'λ = 1,5 m')], perfil: perfil(x => 2 * Math.sin(2 * PI * x / 1.5), 4, 241) }),
      enunciado: ['Ana agita una soga con ', FR, ' = 2 Hz y las crestas quedan a ', LAM, ' = 1,5 m una de otra. ¿Con qué rapidez ', V, ' avanza la onda?'],
      datos: [D.vlf],
      solucion: [{ texto: 'La onda avanza una longitud de onda en cada período, así que su rapidez es λ por f:', ecuacion: [V, ' = 1,5 · 2 = ', cv('3 m/s')] }],
      respuesta: [V, ' = ', cv('3 m/s')] },
    { nivel: 1, titulo: 'Del período a la frecuencia',
      figura: soga2(2),
      enunciado: ['Ana sube y baja la mano, y cada oscilación completa le toma T = 0,5 s. ¿Qué frecuencia ', FR, ' tiene la onda?'],
      datos: [D.fT],
      solucion: [{ texto: 'La frecuencia es cuántas oscilaciones caben en un segundo: la inversa del período.', ecuacion: [FR, ' = ', frac('1', '0,5 s'), ' = ', cf('2 Hz')] }],
      respuesta: [FR, ' = ', cf('2 Hz'), ': dos oscilaciones por segundo'] },
    { nivel: 1, titulo: 'La longitud de onda',
      figura: sogaLam(2.5, 'λ = ?', { regla: false }),
      enunciado: ['En una soga la onda va a ', V, ' = 5 m/s, y la mano de Ana oscila con ', FR, ' = 2 Hz. ¿A qué distancia ', LAM, ' quedan las crestas?'],
      datos: [D.vlf],
      solucion: [{ texto: 'De v = λ · f se despeja λ:', ecuacion: [LAM, ' = ', frac('5 m/s', '2 Hz'), ' = ', cl('2,5 m')] }],
      respuesta: [LAM, ' = ', cl('2,5 m')] },
    { nivel: 1, titulo: 'La nota la',
      figura: { pieza: 'fis-cuerda', datos: { escena: 'parlante', rmax: 10, frentes: 5 }, estado: {} },
      enunciado: ['Un afinador da la nota la, de ', FR, ' = 440 Hz. El sonido viaja por el aire a ', V, ' = 343 m/s. ¿Qué longitud de onda ', LAM, ' tiene?'],
      datos: [D.vlf],
      solucion: [{ texto: 'Se despeja λ de v = λ · f y se redondea a centímetros:', ecuacion: [LAM, ' = ', frac('343', '440'), ' ≈ ', cl('0,78 m')] }],
      respuesta: [LAM, ' ≈ ', cl('0,78 m')] },
    { nivel: 1, titulo: 'Mano más rápida',
      figura: soga2(2),
      enunciado: ['En una soga las ondas van a ', V, ' = 2 m/s. Ana pasa de mover la mano a 1 Hz a moverla a 2 Hz. ¿Qué pasa con ', V, ' y con ', LAM, '?'],
      datos: [D.vlf, 'La rapidez de la onda depende de la soga, no de la mano'],
      solucion: [{ texto: 'La soga es la misma, así que v sigue en 2 m/s. Con el doble de frecuencia, λ queda a la mitad:', ecuacion: [LAM, ': ', frac('2', '1'), ' = 2 m  →  ', frac('2', '2'), ' = ', cl('1 m')] }],
      respuesta: [V, ' no cambia; ', LAM, ' baja de 2 m a ', cl('1 m')] },
    { nivel: 2, titulo: 'Olas en la playa',
      figura: { pieza: 'fis-cuerda', datos: { escena: 'soga', fin: 'nada', largo: 40, escalaY: 5, perfil: perfil(x => 3 * Math.sin(2 * PI * x / 12), 40, 241), regla: true,
        llaves: [{ de: 3, a: 15, y: 3, color: 'f', texto: '12 m' }] }, estado: {} },
      enunciado: ['Desde un muelle ves que las crestas de las olas están a 12 m una de otra, y que llega una cresta cada 4 s. ¿Con qué rapidez ', V, ' avanzan las olas?'],
      datos: [D.vlf, D.fT],
      solucion: [
        { texto: 'Entre dos crestas seguidas hay una longitud de onda, λ = 12 m, y el período es el tiempo entre crestas, T = 4 s.' },
        { texto: 'En cada período la ola avanza una longitud de onda:', ecuacion: [V, ' = ', frac(LAM, 'T'), ' = ', frac('12 m', '4 s'), ' = ', cv('3 m/s')] },
      ],
      respuesta: [V, ' = ', cv('3 m/s')] },
    { nivel: 2, titulo: 'De la cresta al valle',
      figura: soga2(2, { llaves: [{ de: 0.3, a: 0.9, y: 2, color: 'f', texto: '0,6 m' }], perfil: perfil(x => 2 * Math.sin(2 * PI * x / 1.2), 4, 241) }),
      enunciado: ['En una soga, de una cresta al valle siguiente hay 0,6 m. La mano oscila con ', FR, ' = 5 Hz. ¿Qué rapidez ', V, ' tiene la onda?'],
      datos: [D.vlf],
      solucion: [
        { texto: 'De cresta a valle hay media longitud de onda; la longitud de onda entera es el doble:', ecuacion: [LAM, ' = 2 · 0,6 = 1,2 m'] },
        { texto: 'Con λ y f:', ecuacion: [V, ' = 1,2 · 5 = ', cv('6 m/s')] },
      ],
      respuesta: [V, ' = ', cv('6 m/s')] },
    { nivel: 2, titulo: 'Contar crestas',
      figura: sogaFig({ largo: 10, regla: true, llaves: [{ de: 0.5, a: 8.5, y: 2, color: 'f', texto: 'cinco crestas: 8 m' }], perfil: perfil(x => 2 * Math.sin(2 * PI * x / 2), 10, 401) }),
      enunciado: ['Cinco crestas seguidas de una onda ocupan 8 m, de la primera a la quinta. La onda tiene ', FR, ' = 1,5 Hz. ¿Qué rapidez ', V, ' tiene?'],
      datos: [D.vlf],
      solucion: [
        { texto: 'De la primera cresta a la quinta hay cuatro separaciones, cuatro longitudes de onda:', ecuacion: [LAM, ' = ', frac('8 m', '4'), ' = 2 m'] },
        { texto: 'Con λ y f:', ecuacion: [V, ' = 2 · 1,5 = ', cv('3 m/s')] },
      ],
      respuesta: [V, ' = ', cv('3 m/s')] },
    { nivel: 2, titulo: 'Oscilaciones por minuto',
      figura: { pieza: 'fis-cuerda', datos: { escena: 'soga', fin: 'nada', largo: 12, escalaY: 6, perfil: perfil(x => 2 * Math.sin(2 * PI * x / 4), 12, 241), regla: true, marcas: [{ x: 5, y: 2, color: 'i', rotulo: 'boya' }] }, estado: {} },
      enunciado: ['Una boya hace 30 oscilaciones completas en 1 minuto, y las crestas de las olas están a 4 m. ¿Qué rapidez ', V, ' tienen las olas?'],
      datos: [D.vlf, D.min],
      solucion: [
        { texto: 'La frecuencia son las oscilaciones entre el tiempo, en segundos:', ecuacion: [FR, ' = ', frac('30', '60 s'), ' = 0,5 Hz'] },
        { texto: 'Con λ = 4 m:', ecuacion: [V, ' = 4 · 0,5 = ', cv('2 m/s')] },
      ],
      respuesta: [V, ' = ', cv('2 m/s')] },
    { nivel: 2, titulo: 'Del aire al agua',
      figura: { pieza: 'fis-cuerda', datos: { escena: 'parlante', rmax: 10, frentes: 4, textos: [{ x: 300, y: 30, t: 'aire  →  agua', ancla: 'end' }] }, estado: {} },
      enunciado: ['Un sonido de 500 Hz pasa del aire, donde va a 340 m/s, al agua, donde va a 1500 m/s. ¿Qué longitud de onda ', LAM, ' tiene en el agua?'],
      datos: [D.vlf, 'Al pasar de un medio a otro, la frecuencia no cambia'],
      solucion: [
        { texto: 'La frecuencia la pone la fuente y sigue en 500 Hz. Con la rapidez del agua:', ecuacion: [LAM, ' = ', frac('1500 m/s', '500 Hz'), ' = ', cl('3 m')] },
        { texto: 'En el aire medía 340/500 = 0,68 m: en el agua la onda es más rápida y sus crestas se separan.' },
      ],
      respuesta: [LAM, ' = ', cl('3 m')] },
    // Nivel 3: correctas en A, B, C, D y E (una en cada letra en esta idea).
    { nivel: 3, titulo: 'El sonido en el acero',
      enunciado: ['Un sonido de 1000 Hz tiene en el aire una longitud de onda de 0,34 m. Entra a una barra de acero, donde viaja a 5000 m/s. ¿Qué longitud de onda tiene en el acero?'],
      alternativas: ['5 m', '0,34 m', '0,023 m', '0,2 m', '5 000 000 m'],
      datos: [D.vlf],
      solucion: [
        { texto: 'Al cambiar de medio la frecuencia sigue en 1000 Hz. En el acero:', ecuacion: [LAM, ' = ', frac('5000', '1000'), ' = ', cl('5 m')] },
        { texto: '0,34 m supone que λ no cambia; 0,023 m aplica la razón de rapideces al revés; 0,2 m divide la frecuencia entre la rapidez; 5 000 000 m multiplica v por f.' },
      ],
      respuesta: [neg('A'), ', ', cl('5 m')] },
    { nivel: 3, titulo: 'Un silbato al calor',
      enunciado: ['Un silbato suena a 680 Hz. En la mañana el sonido viaja a 340 m/s; en la tarde, con más calor, a 350 m/s. ¿Qué pasa en la tarde con la frecuencia y la longitud de onda?'],
      alternativas: ['f sube a unos 700 Hz y λ sigue en 0,5 m', 'f sigue en 680 Hz y λ crece a unos 0,51 m', 'f y λ no cambian', 'f baja y λ crece', 'f sigue en 680 Hz y λ baja a unos 0,49 m'],
      datos: [D.vlf],
      solucion: [
        { texto: 'La frecuencia la pone el silbato: sigue en 680 Hz. El aire caliente cambia la rapidez, y con ella λ:', ecuacion: [LAM, ': ', frac('340', '680'), ' = 0,5 m  →  ', frac('350', '680'), ' ≈ ', cl('0,51 m')] },
        { texto: 'La A deja λ fija y cambia la fuente; la C olvida la rapidez nueva; la D también cambia la fuente; la E aplica la razón al revés.' },
      ],
      respuesta: [neg('B'), ', f sigue en 680 Hz y ', LAM, ' crece a unos 0,51 m'] },
    { nivel: 3, titulo: 'De la cuerda al aire',
      enunciado: ['Una cuerda de guitarra vibra a 220 Hz, y en la cuerda las crestas quedan a 1,3 m. El sonido que produce viaja por el aire a 343 m/s. ¿Qué longitud de onda tiene ese sonido en el aire?'],
      alternativas: ['1,3 m', '0,64 m', '1,56 m', '286 m', '75 460 m'],
      datos: [D.vlf, 'El sonido sale con la misma frecuencia con que vibra la cuerda'],
      solucion: [
        { texto: 'El aire oscila al ritmo de la cuerda, 220 Hz, pero con su propia rapidez:', ecuacion: [LAM, ' = ', frac('343', '220'), ' ≈ ', cl('1,56 m')] },
        { texto: '1,3 m es la λ de la cuerda; 0,64 m divide 220 entre 343; 286 m es la rapidez en la cuerda, 1,3 · 220; 75 460 m multiplica 343 por 220.' },
      ],
      respuesta: [neg('C'), ', ', cl('1,56 m')] },
    { nivel: 3, titulo: 'Período, no frecuencia',
      enunciado: ['Un sonido tiene un período de 0,002 s y viaja por el aire a 340 m/s. ¿Cuál es su longitud de onda?'],
      alternativas: ['170 000 m', '1,47 m', '500 m', '0,68 m'],
      datos: [D.vlf, D.fT],
      solucion: [
        { texto: 'Primero la frecuencia, la inversa del período: f = 1/0,002 = 500 Hz. Después λ:', ecuacion: [LAM, ' = ', frac('340', '500'), ' = ', cl('0,68 m')] },
        { texto: '170 000 m multiplica 340 por 500; 1,47 m es la inversa de 0,68; 500 m toma la frecuencia como si fuera λ.' },
      ],
      respuesta: [neg('D'), ', ', cl('0,68 m')] },
    // Auditoría (23 dic): este nivel 3 repetía el ejemplo 5 (mano más rápida); ahora cambian la fuente y el medio a la vez.
    { nivel: 3, titulo: 'Otra mano y otra soga',
      figura: sogaLam(1.2, 'λ = 1,2 m'),
      enunciado: ['En una soga, las crestas quedan a 1,2 m. Ana mueve la mano con el triple de frecuencia, y la onda pasa a otra soga donde va con el doble de rapidez. ¿Qué longitud de onda ', LAM, ' tiene allí?'],
      alternativas: ['0,4 m', '3,6 m', '2,4 m', '1,8 m', '0,8 m'],
      datos: [D.vlf, 'Al pasar de un medio a otro, la frecuencia no cambia'],
      solucion: [
        { texto: 'Con λ = v/f, la rapidez se multiplica por 2 y la frecuencia por 3: λ se multiplica por 2/3.', ecuacion: [LAM, ' = 1,2 · ', frac('2', '3'), ' = ', cl('0,8 m')] },
        { texto: '0,4 m solo divide entre 3 y olvida la soga más rápida; 3,6 m multiplica por la frecuencia; 2,4 m solo mira la rapidez; 1,8 m multiplica por 3/2, la razón al revés.' },
      ],
      respuesta: [neg('E'), ', ', LAM, ' = ', cl('0,8 m')] },
  ];

  // Así se resuelve y Ahora tú: tres tipos (v = λ · f con cm, olas desde cresta y valle, cambio de medio).
  // Rapideces creíbles (auditoría, 23 dic: el agua iba a 1360 m/s y el aire a 300 m/s).
  const MEDIOS2 = [['el aire', 340, 'el agua', 1500], ['el aire', 340, 'el acero', 5100], ['el aire', 340, 'un vidrio', 4080], ['el agua', 1500, 'el aire', 340],
    ['una cuerda delgada', 60, 'una cuerda gruesa', 20], ['el aire', 340, 'el agua de mar', 1530]];
  function casoLambda(tipo, r, resuelto) {
    if (tipo === 0) return Object.assign(elegir(() => {
      const fq = r.de(resuelto ? [3, 6, 12] : [2, 4, 5, 8, 10, 20]), cm = r.de(resuelto ? [15, 30, 60] : [10, 20, 25, 40, 50, 80]), v = fq * cm / 100;
      return exacto(v) && distintos(x => f(x), v, v * 100, cm / 100 / fq, fq / (cm / 100)) && !(fq === 4 && cm === 50) && { fq, cm, v };
    }), { tipo });
    if (tipo === 1) return Object.assign(elegir(() => {
      const h = r.de(resuelto ? [1.5, 2.5, 3] : [0.8, 1, 2, 4, 5]), T = r.de(resuelto ? [3, 5] : [2, 4, 8]), v = 2 * h / T;
      return exacto(v) && distintos(x => f(x), v, h / T, 2 * h * T, T / (2 * h)) && { h, T, v };
    }), { tipo });
    return Object.assign(elegir(() => {
      const [m1, v1, m2, v2] = r.de(resuelto ? MEDIOS2.slice(0, 3) : MEDIOS2.slice(3)), l1 = r.de(resuelto ? [0.2, 0.5, 1.7] : [0.1, 0.25, 0.4, 0.75, 0.85, 1]), l2 = l1 * v2 / v1;
      return exacto(l2, 3) && distintos(x => f(x, 3), l2, l1, l1 * v1 / v2, v2 / v1) && { m1, v1, m2, v2, l1, l2, fq: v1 / l1 };
    }), { tipo });
  }
  const lambdaF = {
    id: 'lambda-y-frecuencia',
    titulo: 'Longitud de onda y frecuencia',
    pregunta: 'Si Ana mueve la mano más rápido, ¿la onda corre más rápido?',
    temas: ['Función de onda'],
    pieza: 'fis-cuerda',
    aprendizaje: 'v = λ · f: la fuente decide la frecuencia, el medio decide la rapidez y λ se acomoda; al cambiar de medio, f no cambia.',
    actividad: 'Cambiar la frecuencia de la mano y medir la distancia entre crestas.',
    lee: {
      tarjetas: [
        { titulo: 'De cresta a cresta', texto: ['La distancia entre dos crestas seguidas se llama longitud de onda, ', LAM, '. Se mide en metros, de una cresta a la siguiente, o de un valle al siguiente.'],
          dibujo: soga2(1) },
        { titulo: 'Frecuencia y período', texto: ['La frecuencia ', FR, ' cuenta cuántas veces por segundo sube y baja la mano de Ana, en hertz (Hz). El período T es lo que dura una de esas oscilaciones.'],
          ecuacion: [FR, ' = 3 Hz: tres oscilaciones por segundo; T ≈ 0,33 s'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la frecuencia de la mano. Mira la llave violeta entre dos crestas y la rapidez de la onda, que va debajo del dibujo.' },
      ],
    },
    ejemplos: EJEMPLOS_LAMBDA,
    juega: {
      pieza: 'fis-cuerda',
      consigna: 'Las ondas corren por esta soga a 2 m/s. Cambia cuántas veces por segundo Ana sube y baja la mano, y mira las crestas.',
      mision: {
        texto: 'Haz que entre dos crestas seguidas haya justo 0,5 m.',
        // Una sola manera en la grilla de 0,5 Hz: f = 4 Hz (λ = 2/4 = 0,5 m).
        logrado: val => Math.abs(val.f - 4) < 1e-9,
        bien: 'Listo: a 4 Hz, la onda avanza 0,5 m entre una cresta y la siguiente.',
        pista: 'Con más oscilaciones por segundo, las crestas salen más juntas.',
      },
      voz: 'Mano más rápida: ¿la onda corre más, o las crestas se juntan?',
      leyenda: [
        { s: FR, t: 'frecuencia: oscilaciones de la mano por segundo' },
        { s: LAM, t: 'longitud de onda: de cresta a cresta' },
        { s: V, t: 'rapidez de la onda en la soga' },
      ],
      controles: [{ id: 'f', etiqueta: 'Frecuencia, f', color: 'c-h', min: 0.5, max: 4, paso: 0.5, inicio: 1, unidad: 'Hz', decimales: 1 }],
      dibujo: val => soga2(val.f),
      // La lectura enuncia la relación: λ es la rapidez entre la frecuencia.
      lectura: val => [LAM, ' = ', V, ' / ', FR, ` = 2 / ${f(val.f, 1)} = ${m_(V2 / val.f)}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'La soga delgada se ata a una más gruesa, donde la onda va a la mitad de rapidez. ¿Cómo es la onda en la soga gruesa?',
      datos: [['En la soga delgada: ', V, ' = 2 m/s, ', FR, ' = 2 Hz y ', LAM, ' = 1 m'], ['En la soga gruesa: ', V, ' = 1 m/s']],
      opciones: [
        { id: 'c', texto: 'f = 2 Hz y λ = 0,5 m', correcta: true },
        { id: 'fcambia', texto: 'f = 1 Hz y λ = 1 m', error: 'ON2',
          siFuera: 'La frecuencia la pone la mano: cada cresta que llega al nudo pasa a la gruesa al mismo ritmo. Lo que se acorta es λ.' },
        { id: 'igual', texto: 'f = 2 Hz y λ = 1 m', error: 'OND-IGUAL',
          siFuera: 'Con la misma f y la misma λ, la onda iría a 2 m/s, y en la gruesa va a 1 m/s. Algo tiene que cambiar.' },
        { id: 'alreves', texto: 'f = 1 Hz y λ = 2 m', error: 'ON4',
          siFuera: 'La mano pone la frecuencia, que sigue en 2 Hz. Y λ = 2 m sería de una soga más rápida: en la gruesa la onda avanza menos en cada período.' },
      ],
      dibujo: dosSogas(false, { textos: [{ x: 100, y: 34, t: 'v = 2 m/s', ancla: 'middle', color: 'o' }, { x: 230, y: 34, t: 'v = 1 m/s', ancla: 'middle', color: 'o' }, { x: 230, y: 130, t: '¿f y λ?', ancla: 'middle' }] }),
      revelar: dosSogas(true, { textos: [{ x: 100, y: 22, t: 'f = 2 Hz', ancla: 'middle', color: 'h' }, { x: 230, y: 22, t: 'f = 2 Hz', ancla: 'middle', color: 'h' }] }),
      coincide: 'Coincide: la mano sigue a 2 Hz y f no cambia en el nudo; en la gruesa la onda va a la mitad, y λ se acorta a 0,5 m.',
    },
    mira: {
      haz: ['Agítala a 2 Hz', 'Sigue una cresta', 'Pásala a la soga gruesa', 'Compara las dos sogas'],
      pieza: 'fis-cuerda',
      datos: { pasos: [
        soga2(1, { textos: [{ x: 8, y: 22, t: 'f = 1 Hz', color: 'h' }] }).datos,
        soga2(2, { textos: [{ x: 8, y: 22, t: 'f = 2 Hz', color: 'h' }] }).datos,
        soga2(2, { avance: { texto: 'v = 2 m/s', color: 'o' } }).datos,
        dosSogas(true).datos,
        dosSogas(true, { textos: [{ x: 100, y: 22, t: 'v = 2 m/s', ancla: 'middle', color: 'o' }, { x: 230, y: 22, t: 'v = 1 m/s', ancla: 'middle', color: 'o' }] }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'A 1 Hz sale una cresta cada segundo: el tiempo de una oscilación, el período T, es 1 s. En ese segundo la cresta anterior avanzó 2 m: las crestas quedan a 2 m.', ecuacion: [LAM, ' = ', V, ' · T = 2 · 1 = 2 m'] },
        { estado: { paso: 1 }, texto: 'Con 2 Hz sale una cresta cada 0,5 s. En medio segundo la onda avanza 1 m: las crestas se juntan, pero la onda sigue a 2 m/s.', ecuacion: [LAM, ' = 2 · 0,5 = 1 m'] },
        { estado: { paso: 2 }, texto: 'Una cresta avanza una longitud de onda en cada período. La rapidez es distancia entre tiempo: λ entre T, que es λ por f.', ecuacion: [V, ' = ', frac(LAM, 'T'), ' = ', LAM, ' · ', FR] },
        { estado: { paso: 3 }, texto: 'En la soga gruesa, las crestas cruzan el nudo al mismo ritmo de la mano: f no cambia. Pero ahí la onda va a 1 m/s, y λ se acorta.', ecuacion: [sub(LAM, '2'), ' = ', frac('1 m/s', '2 Hz'), ' = 0,5 m'] },
        { estado: { paso: 4 }, texto: 'La fuente decide la frecuencia; el medio decide la rapidez. La longitud de onda se acomoda a los dos.', ecuacion: [LAM, ' = ', frac(V, FR)] },
      ],
    },
    regla: {
      texto: 'La longitud de onda λ es la distancia entre dos crestas seguidas; de cresta a valle hay la mitad. La onda avanza λ en cada período: por eso v = λ · f. La fuente, aquí la mano, decide la frecuencia; el medio, la rapidez; y λ se acomoda. Al pasar a otro medio, f no cambia: cambian v y λ.',
      ecuacion: [V, ' = ', LAM, ' · ', FR, '   ;   ', FR, ' = 1 / T'],
      condicion: 'la fuente oscila con una frecuencia fija y, dentro de cada medio, la onda va con la misma rapidez en todos sus puntos.',
      voz: 'La mano pone f, la soga pone v, y λ se acomoda.',
      dibujo: soga2(2, { avance: { texto: 'v = 2 m/s', color: 'o' }, textos: [{ x: 8, y: 22, t: 'f = 2 Hz', color: 'h' }] }),
    },
    mundo: {
      hecho: 'Los murciélagos cazan con sonidos que no oímos',
      parrafos: [
        'Muchos murciélagos cazan de noche lanzando chillidos muy agudos, de decenas de miles de oscilaciones por segundo, que el oído humano no alcanza a oír. Escuchan el rebote de esos chillidos en los insectos y así los ubican: es la ecolocalización.',
        ['El sonido viaja por el aire, a unos 20 °C, a unos 343 m/s, así que esos chillidos tienen longitudes de onda de pocos milímetros:',
          { linea: [LAM, ' = ', frac(V, FR)] },
          'Un sonido rebota bien en objetos de su tamaño o más grandes, y por eso el murciélago alcanza a notar una polilla pequeña.'],
      ],
      pregunta: {
        texto: 'Un murciélago chilla a 68 600 Hz y su sonido viaja a 343 m/s. ¿Qué longitud de onda tiene el chillido?',
        opciones: [
          { id: 'c', texto: '5 mm', correcta: true },
          { id: 'inv', texto: '200 m', error: 'OND-INVIERTE',
            siFuera: 'Usar la rapidez y la frecuencia está bien, pero λ es v entre f. Dividiendo al revés, 68 600 entre 343, salen 200 m.' },
          { id: 'kilo', texto: '5 m', error: 'OND-MILES',
            siFuera: 'El cociente está bien planteado, pero con 68,6 en vez de 68 600 Hz: los miles se perdieron y salen 5 m.' },
          { id: 'por', texto: 'Unos 23 500 km', error: 'OND-MULTIPLICA',
            siFuera: 'λ es la rapidez entre la frecuencia. Multiplicar 343 por 68 600 da unos 23 500 km.' },
        ],
        porque: 'λ = v / f = 343 / 68 600 = 0,005 m, que son 5 mm: más o menos el tamaño de un insecto pequeño.',
      },
      fuente: 'Jones y Holderied (2007), «Bat echolocation calls: adaptation and convergent evolution», Proc. R. Soc. B 274: 905-912.',
    },
    resuelve: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm + 900), q = casoLambda(sm % 3, r, true);
        if (q.tipo === 0) return {
          enunciado: ['Una mano agita una cuerda con ', FR, ` = ${q.fq} Hz, y las crestas quedan a ${q.cm} cm una de otra. ¿Con qué rapidez `, V, ' avanza la onda?'],
          datos: [D.vlf, D.cm],
          dibujo: sogaLam(q.cm / 100, `λ = ${q.cm} cm`),
          pasos: [
            { tipo: 'pide', texto: ['Piden la rapidez ', V, ' de la onda en la cuerda.'] },
            { tipo: 'datos', texto: `La frecuencia, ${q.fq} Hz, y la distancia entre crestas, ${q.cm} cm, que en metros es ${f(q.cm / 100)} m.` },
            { tipo: 'regla', texto: 'La onda avanza una longitud de onda en cada período, así que su rapidez es λ por f.', ecuacion: [V, ' = ', LAM, ' · ', FR] },
            { tipo: 'cuentas', texto: 'Con λ en metros:', ecuacion: [V, ` = ${f(q.cm / 100)} · ${q.fq} = `, cv(`${f(q.v)} m/s`)] },
            { tipo: 'sentido', texto: `Comprobación: en un segundo salen ${q.fq} crestas, y cada una avanzó ${f(q.cm / 100)} m más que la siguiente: ${f(q.v)} m en total.` },
          ],
          respuesta: [V, ' = ', cv(`${f(q.v)} m/s`)],
        };
        if (q.tipo === 1) return {
          enunciado: [`En el mar, de una cresta al valle siguiente hay ${m_(q.h)}, y pasa una cresta por una boya cada ${q.T} s. ¿Con qué rapidez `, V, ' avanzan las olas?'],
          datos: [D.vlf, D.fT],
          dibujo: { pieza: 'fis-cuerda', datos: { escena: 'soga', fin: 'nada', largo: 4 * q.h, escalaY: 6, perfil: perfil(x => 2 * Math.sin(2 * PI * x / (2 * q.h)), 4 * q.h, 241),
            llaves: [{ de: q.h / 2, a: 1.5 * q.h, y: 2, color: 'f', texto: m_(q.h) }] }, estado: {} },
          pasos: [
            { tipo: 'pide', texto: ['Piden la rapidez ', V, ' de las olas.'] },
            { tipo: 'datos', texto: `De cresta a valle, ${m_(q.h)}; entre dos crestas que llegan a la boya pasan ${q.T} s, el período.` },
            { tipo: 'regla', texto: 'De cresta a valle hay media longitud de onda. En cada período la ola avanza una longitud de onda entera.', ecuacion: [V, ' = ', frac(LAM, 'T')] },
            { tipo: 'cuentas', texto: 'Primero λ, el doble; después la rapidez:', ecuacion: [LAM, ` = 2 · ${f(q.h)} = ${f(2 * q.h)} m`, '   ;   ', V, ` = ${f(2 * q.h)} / ${q.T} = `, cv(`${f(q.v)} m/s`)] },
            { tipo: 'sentido', texto: `Si se tomara ${m_(q.h)} como λ, la rapidez saldría a la mitad: la trampa es la media onda.` },
          ],
          respuesta: [V, ' = ', cv(`${f(q.v)} m/s`)],
        };
        return {
          enunciado: [`Una onda tiene ${f(q.l1)} m de longitud de onda en ${q.m1}, donde va a ${q.v1} m/s. Pasa ${q.m2.replace(/^el /, 'al ').replace(/^(una?|la) /, 'a $1 ')}, donde va a ${q.v2} m/s. ¿Qué longitud de onda `, LAM, ' tiene allí?'],
          datos: [D.vlf, 'Al pasar de un medio a otro, la frecuencia no cambia'],
          dibujo: dosMedios(q.l1, q.l2, { textos: [{ x: 100, y: 22, t: q.m1, ancla: 'middle' }, { x: 230, y: 22, t: q.m2, ancla: 'middle' }] }),
          pasos: [
            { tipo: 'pide', texto: ['Piden la longitud de onda ', LAM, ` en ${q.m2}.`] },
            { tipo: 'datos', texto: `En ${q.m1}: λ = ${f(q.l1)} m y v = ${q.v1} m/s. En ${q.m2}: v = ${q.v2} m/s.` },
            { tipo: 'regla', texto: 'La frecuencia la pone la fuente y no cambia al cruzar; con ella y la rapidez nueva sale λ.', ecuacion: [FR, ' = ', frac(V, LAM), '   ;   ', LAM, ' = ', frac(V, FR)] },
            { tipo: 'cuentas', texto: 'La frecuencia en el primer medio, y λ en el segundo:', ecuacion: [FR, ` = ${q.v1} / ${f(q.l1)} = ${f(q.fq, 1)} Hz`, '   ;   ', LAM, ` = ${q.v2} / ${f(q.fq, 1)} = `, cl(`${f(q.l2, 3)} m`)] },
            { tipo: 'sentido', texto: q.v2 > q.v1 ? 'El segundo medio es más rápido: con la misma f, las crestas quedan más separadas.' : 'El segundo medio es más lento: con la misma f, las crestas quedan más juntas.' },
          ],
          respuesta: [LAM, ' = ', cl(`${f(q.l2, 3)} m`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm), q = casoLambda((sm + 1) % 3, r, false);
        const ms = x => `${f(x)} m/s`;
        if (q.tipo === 0) return {
          pregunta: ['Una mano agita una cuerda con ', FR, ` = ${q.fq} Hz, y las crestas quedan a ${q.cm} cm una de otra. ¿Con qué rapidez `, V, ' avanza la onda?'],
          datos: [D.vlf, D.cm],
          opciones: opciones(q.v, [
            { id: 'cm', valor: q.v * 100, error: 'OND-CM', siFuera: t => `Multiplicar λ por f está bien, pero λ va en metros: ${q.cm} cm son ${f(q.cm / 100)} m. Sin pasar sale ${t}.` },
            { id: 'div', valor: q.cm / 100 / q.fq, error: 'OND-DIVIDE', siFuera: t => `Usar λ y f está bien, pero se multiplican. Dividiendo λ entre f sale ${t}.` },
            { id: 'inv', valor: q.fq / (q.cm / 100), error: 'OND-INVIERTE', siFuera: t => `Usar λ y f está bien, pero se multiplican. Dividiendo f entre λ sale ${t}.` },
          ], ms),
          solucion: { texto: 'λ en metros, por la frecuencia:', ecuacion: [V, ` = ${f(q.cm / 100)} · ${q.fq} = `, cv(ms(q.v))] },
        };
        if (q.tipo === 1) return {
          pregunta: [`En el mar, de una cresta al valle siguiente hay ${m_(q.h)}, y pasa una cresta por una boya cada ${q.T} s. ¿Con qué rapidez `, V, ' avanzan las olas?'],
          datos: [D.vlf, D.fT],
          opciones: opciones(q.v, [
            { id: 'media', valor: q.h / q.T, error: 'OND-MEDIA', siFuera: t => `Dividir entre el período está bien, pero de cresta a valle hay media λ. Con ${m_(q.h)} como λ sale ${t}.` },
            { id: 'portT', valor: 2 * q.h * q.T, error: 'OND-PERIODO', siFuera: t => `λ = ${m_(2 * q.h)} está bien, pero se divide entre el período: T no es la frecuencia. Multiplicando sale ${t}.` },
            { id: 'inv', valor: q.T / (2 * q.h), error: 'OND-INVIERTE', siFuera: t => `λ = ${m_(2 * q.h)} está bien, pero va arriba: v = λ/T. Al revés sale ${t}.` },
          ], ms),
          solucion: { texto: 'λ es el doble de la distancia de cresta a valle; luego, λ entre el período:', ecuacion: [V, ` = 2 · ${f(q.h)} / ${q.T} = `, cv(ms(q.v))] },
        };
        const mm = x => `${f(x, 3)} m`;
        return {
          pregunta: [`Una onda tiene ${f(q.l1)} m de longitud de onda en ${q.m1}, donde va a ${q.v1} m/s. Pasa ${q.m2.replace(/^el /, 'al ').replace(/^(una?|la) /, 'a $1 ')}, donde va a ${q.v2} m/s. ¿Qué longitud de onda `, LAM, ' tiene allí?'],
          datos: [D.vlf, 'Al pasar de un medio a otro, la frecuencia no cambia'],
          opciones: opciones(q.l2, [
            { id: 'igual', valor: q.l1, error: 'ON2', siFuera: t => `La frecuencia no cambia, pero λ sí: con otra rapidez, ${t} ya no cumple v = λ · f.` },
            { id: 'reves', valor: q.l1 * q.v1 / q.v2, error: 'ON4', siFuera: t => `Usar la razón de rapideces está bien, pero al revés: un medio más rápido separa las crestas. Así sale ${t}.` },
            { id: 'razon', valor: q.v2 / q.v1, error: 'OND-RAZON', siFuera: t => `La razón de rapideces está bien, pero falta multiplicarla por λ del primer medio. Sola da ${t}.` },
          ], mm),
          solucion: { texto: 'f no cambia; λ cambia en la misma razón que la rapidez:', ecuacion: [LAM, ` = ${f(q.l1)} · ${q.v2} / ${q.v1} = `, cl(mm(q.l2))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 3: función de onda. Un tramo de soga de 4 m, sin mano ni poste, con su fórmula y = 2 · sen(k · x ∓ ω · t) en cm
  // (motor: funcionOnda({ A: 2, kPi, wPi, signo })). Se sigue la cresta que en t = 0 está más cerca del centro.
  // Cambia: k, ω y el signo · Permanece: la amplitud · Se reserva: leer λ desde la película de un punto (Predice).
  // =====================================================================================================================
  const cpi = n => (n === 1 ? 'π' : `${f(n)}π`);
  const formula = (A, a, b, s = '−') => `y = ${f(A)} · sen(${cpi(a)} · x ${s} ${cpi(b)} · t)`;
  const onda3 = val => M().funcionOnda({ A: 2, kPi: val.k, wPi: val.w, signo: val.s === '+' ? '+' : '-' });
  // La cresta de partida: la de x = λ/4 + m · λ más cerca de 2 m; avanza con su signo.
  const cresta3 = val => { const o = onda3(val), m = Math.round((2 - o.lambda / 4) / o.lambda), x0 = o.lambda / 4 + m * o.lambda; return x0 + (val.s === '+' ? -1 : 1) * o.v * val.t; };
  const soga3 = (val, extra = {}) => {
    const o = onda3(val), xc = cresta3(val);
    return sogaFig({ fin: 'nada', perfil: perfil(x => o.y(x, val.t), 4, 321), regla: true,
      marcas: xc >= 0 && xc <= 4 ? [Object.assign({ x: xc, y: 2, color: 'o' }, extra.llaves ? {} : { rotulo: 'cresta' })] : [],
      textos: [{ x: 160, y: 26, t: `${formula(2, val.k, val.w, val.s === '+' ? '+' : '−')}`, ancla: 'middle' }] }, extra);
  };
  // Gráfica y–t (la película) de un punto, en la pieza ejes, con las crestas marcadas si se pide.
  const pelicula = (A, T, tmax, marcas = false, extra = {}) => graficaYT(A, T, tmax, Object.assign(marcas ? { puntos: [{ x: T / 4, y: A, rotulo: '' }, { x: 5 * T / 4, y: A, rotulo: `T = ${f(T)} s` }] } : {}, extra));

  // Ejemplos de la idea 3. Cuentas rehechas aparte (scratchpad e18/ondas/cuentas.js): 2π/2π; 6π/2π; 6π/2π; 8/4; 0,03 m;
  // 2π/0,5 y 2π · 10; 2/0,4; 4π/π · 2,5; 0,02 · 100 y 100/5; 2/0,5; nivel 3: 10π/π; 0,8/0,2; 2π · 2; π/2π · 6; 0,05 · 40.
  const EJEMPLOS_FUNCION = [
    { nivel: 1, titulo: 'Leer k',
      figura: soga3({ k: 2, w: 6, s: '−', t: 0 }, { textos: [{ x: 160, y: 26, t: 'y = 0,05 · sen(2π · x − 6π · t)', ancla: 'middle' }] }),
      enunciado: ['La onda de una cuerda es ', YY, ' = 0,05 · sen(2π · x − 6π · t), con x e ', YY, ' en metros y t en segundos. ¿Cuánto mide su longitud de onda ', LAM, '?'],
      datos: [D.funcion, D.k],
      solucion: [{ texto: 'El número que multiplica a x es k = 2π. Se despeja λ de k = 2π/λ:', ecuacion: [LAM, ' = ', frac('2π', 'k'), ' = ', frac('2π', '2π'), ' = ', cl('1 m')] }],
      respuesta: [LAM, ' = ', cl('1 m')] },
    { nivel: 1, titulo: 'Leer ω',
      figura: soga3({ k: 2, w: 6, s: '−', t: 0 }, { textos: [{ x: 160, y: 26, t: 'y = 0,05 · sen(2π · x − 6π · t)', ancla: 'middle' }] }),
      enunciado: ['Para la misma onda, ', YY, ' = 0,05 · sen(2π · x − 6π · t) en metros y segundos, ¿con qué frecuencia ', FR, ' sube y baja cada punto?'],
      datos: [D.funcion, D.w],
      solucion: [{ texto: 'El número que multiplica a t es ω = 6π. Se despeja f de ω = 2π · f:', ecuacion: [FR, ' = ', frac('ω', '2π'), ' = ', frac('6π', '2π'), ' = ', cf('3 Hz')] }],
      respuesta: [FR, ' = ', cf('3 Hz')] },
    { nivel: 1, titulo: 'La rapidez desde la fórmula',
      figura: soga3({ k: 2, w: 6, s: '−', t: 0 }, { textos: [{ x: 160, y: 26, t: 'y = 0,05 · sen(2π · x − 6π · t)', ancla: 'middle' }] }),
      enunciado: ['¿Con qué rapidez ', V, ' avanza la onda ', YY, ' = 0,05 · sen(2π · x − 6π · t), en metros y segundos?'],
      datos: [D.funcion, D.vwk],
      solucion: [{ texto: 'La rapidez es el número de t entre el número de x:', ecuacion: [V, ' = ', frac('ω', 'k'), ' = ', frac('6π', '2π'), ' = ', cv('3 m/s')] }],
      respuesta: [V, ' = ', cv('3 m/s')] },
    { nivel: 1, titulo: 'El sentido del signo',
      figura: soga3({ k: 4 / PI, w: 8 / PI, s: '+', t: 0 }, { textos: [{ x: 160, y: 26, t: 'y = 0,02 · sen(4 · x + 8 · t)', ancla: 'middle' }] }),
      enunciado: ['Una onda es ', YY, ' = 0,02 · sen(4 · x + 8 · t), en metros y segundos. ¿Hacia dónde avanza y con qué rapidez ', V, '?'],
      datos: [D.funcion, D.vwk],
      solucion: [{ texto: 'Los dos términos van con el mismo signo, así que avanza hacia −x. La rapidez es ω entre k:', ecuacion: [V, ' = ', frac('8', '4'), ' = ', cv('2 m/s')] }],
      respuesta: ['Hacia ', neg('−x'), ', a ', cv('2 m/s')] },
    { nivel: 1, titulo: 'La amplitud',
      figura: soga3({ k: 1, w: 2, s: '−', t: 0 }, { textos: [{ x: 160, y: 26, t: 'y = 0,03 · sen(π · x − 2π · t)', ancla: 'middle' }] }),
      enunciado: ['Una onda es ', YY, ' = 0,03 · sen(π · x − 2π · t), con ', YY, ' en metros. ¿Cuánto sube cada punto desde su lugar quieto?'],
      datos: [D.funcion, D.cm],
      solucion: [{ texto: 'El seno va de −1 a 1, así que la altura llega a lo más a 0,03 m: esa es la amplitud.', ecuacion: [AA, ' = 0,03 m = ', cy('3 cm')] }],
      respuesta: [AA, ' = ', cy('3 cm')] },
    { nivel: 2, titulo: 'Escribir la función',
      figura: soga2(2, { llaves: [], textos: [{ x: 160, y: 26, t: 'A = 4 cm;  λ = 0,5 m;  f = 10 Hz', ancla: 'middle' }] }),
      enunciado: ['Una onda tiene ', AA, ' = 4 cm, ', LAM, ' = 0,5 m y ', FR, ' = 10 Hz, y avanza hacia +x. ¿Cuál es su función de onda, en metros y segundos?'],
      datos: [D.funcion, D.k, D.w, D.cm],
      solucion: [
        { texto: 'Los dos números de la fórmula:', ecuacion: ['k = ', frac('2π', '0,5'), ' = 4π', '   ;   ', 'ω = 2π · 10 = 20π'] },
        { texto: 'Hacia +x van con signos opuestos, y la amplitud en metros es 0,04:', ecuacion: [YY, ' = ', neg('0,04 · sen(4π · x − 20π · t)')] },
      ],
      respuesta: [YY, ' = ', neg('0,04 · sen(4π · x − 20π · t)')] },
    { nivel: 2, titulo: 'Foto y película',
      figura: ejesFig(pelicula(2, 0.4, 1.2, true)),
      enunciado: ['Una foto de toda la soga muestra crestas a 2 m una de otra. La gráfica es la película de un punto de esa soga. ¿Qué rapidez ', V, ' tiene la onda?'],
      datos: [D.vlf, D.fT],
      solucion: [
        { texto: 'La foto da la longitud de onda, λ = 2 m. La película da el período: de cresta a cresta, T = 0,4 s.' },
        { texto: 'En cada período la onda avanza una longitud de onda:', ecuacion: [V, ' = ', frac('2 m', '0,4 s'), ' = ', cv('5 m/s')] },
      ],
      respuesta: [V, ' = ', cv('5 m/s')] },
    { nivel: 2, titulo: 'Lo que avanza en un tiempo',
      figura: soga3({ k: 1, w: 4, s: '−', t: 0 }, { textos: [{ x: 160, y: 26, t: 'y = 0,1 · sen(π · x − 4π · t)', ancla: 'middle' }] }),
      enunciado: ['La onda ', YY, ' = 0,1 · sen(π · x − 4π · t), en metros y segundos, ¿cuántos metros avanza en 2,5 s?'],
      datos: [D.funcion, D.vwk],
      solucion: [
        { texto: 'Primero la rapidez:', ecuacion: [V, ' = ', frac('4π', 'π'), ' = 4 m/s'] },
        { texto: 'A rapidez constante, lo que avanza es rapidez por tiempo:', ecuacion: ['d = 4 · 2,5 = ', neg('10 m')] },
      ],
      respuesta: ['d = ', neg('10 m'), ', hacia +x'] },
    { nivel: 2, titulo: 'El punto y la onda',
      figura: soga3({ k: 5 / PI, w: 100 / PI, s: '−', t: 0 }, { textos: [{ x: 160, y: 26, t: 'y = 0,02 · sen(5 · x − 100 · t)', ancla: 'middle' }] }),
      enunciado: ['En la onda ', YY, ' = 0,02 · sen(5 · x − 100 · t), en metros y segundos, ¿cuál es la mayor rapidez de un punto de la cuerda al subir y bajar?'],
      datos: [D.funcion, D.uMax],
      solucion: [
        { texto: 'Cada punto hace un MAS con amplitud 0,02 m y ω = 100 rad/s; su rapidez máxima es A · ω:', ecuacion: ['0,02 · 100 = ', neg('2 m/s')] },
        { texto: 'No es la rapidez de la onda, que es ω/k = 100/5 = 20 m/s: el punto no viaja con ella.' },
      ],
      respuesta: [neg('2 m/s'), ', diez veces menos que la onda'] },
    { nivel: 2, titulo: 'Números sin π',
      figura: soga3({ k: 0.5 / PI, w: 2 / PI, s: '−', t: 0 }, { textos: [{ x: 160, y: 26, t: 'y = 0,01 · sen(0,5 · x − 2 · t)', ancla: 'middle' }] }),
      enunciado: ['Una onda es ', YY, ' = 0,01 · sen(0,5 · x − 2 · t), en metros y segundos. ¿Con qué rapidez ', V, ' avanza?'],
      datos: [D.funcion, D.vwk],
      solucion: [{ texto: 'Aunque k y ω no traen π, la rapidez sale igual, como su cociente:', ecuacion: [V, ' = ', frac('2', '0,5'), ' = ', cv('4 m/s')] }],
      respuesta: [V, ' = ', cv('4 m/s'), ', hacia +x'] },
    // Nivel 3: correctas en A, B, C, D y E (una en cada letra en esta idea).
    { nivel: 3, titulo: 'Rapidez y sentido',
      enunciado: ['Una onda es ', YY, ' = 0,2 · sen(π · x + 10π · t), en metros y segundos. ¿Con qué rapidez y hacia dónde avanza?'],
      alternativas: ['10 m/s hacia −x', '10 m/s hacia +x', '0,1 m/s hacia −x', 'unos 31,4 m/s hacia −x', '5 m/s hacia −x'],
      datos: [D.funcion, D.vwk],
      solucion: [
        { texto: 'Con signos iguales avanza hacia −x. La rapidez es ω/k:', ecuacion: [V, ' = ', frac('10π', 'π'), ' = ', cv('10 m/s')] },
        { texto: '«hacia +x» lee el signo al revés; 0,1 m/s divide k entre ω; 31,4 m/s es ω solo, 10π; 5 m/s es la frecuencia, ω/2π.' },
      ],
      respuesta: [neg('A'), ', ', cv('10 m/s'), ' hacia −x'] },
    { nivel: 3, titulo: 'De la película a la rapidez',
      figura: ejesFig(pelicula(3, 0.2, 0.6, true)),
      enunciado: ['La gráfica es la película de un punto de una cuerda. La foto de toda la cuerda muestra crestas a 0,8 m. ¿Qué rapidez tiene la onda?'],
      alternativas: ['0,16 m/s', '4 m/s', '0,25 m/s', '0,8 m/s', '5 m/s'],
      datos: [D.vlf, D.fT],
      solucion: [
        { texto: 'La película da el período, T = 0,2 s; la foto, λ = 0,8 m. En cada período la onda avanza λ:', ecuacion: [V, ' = ', frac('0,8', '0,2'), ' = ', cv('4 m/s')] },
        { texto: '0,16 m/s multiplica λ por T; 0,25 m/s divide T entre λ; 0,8 m/s toma λ por la rapidez; 5 m/s es la frecuencia, 1/0,2.' },
      ],
      respuesta: [neg('B'), ', ', cv('4 m/s')] },
    { nivel: 3, titulo: 'De la foto a la fórmula',
      figura: soga3({ k: 2, w: 4, s: '−', t: 0 }, { textos: [{ x: 160, y: 26, t: 't = 0: y = 0,05 · sen(2π · x)', ancla: 'middle' }] }),
      enunciado: ['En t = 0, la foto de una cuerda es ', YY, ' = 0,05 · sen(2π · x), en metros. La onda avanza hacia +x a 2 m/s. ¿Cuál es su función de onda?'],
      alternativas: ['0,05 · sen(2π · x + 4π · t)', '0,05 · sen(2π · x − 2 · t)', '0,05 · sen(2π · x − 4π · t)', '0,05 · sen(2π · x − 2π · t)', '0,05 · sen(4π · x − 2π · t)'],
      datos: [D.funcion, D.vwk],
      solucion: [
        { texto: 'La foto da k = 2π. Como v = ω/k, ω = k · v = 2π · 2 = 4π. Hacia +x, los signos van opuestos:', ecuacion: [YY, ' = ', neg('0,05 · sen(2π · x − 4π · t)')] },
        { texto: 'Con «+» iría hacia −x; con 2 · t se toma ω = v; con 2π · t la onda iría a 1 m/s; con 4π · x − 2π · t se cambian k y ω de lugar.' },
      ],
      respuesta: [neg('C'), ', ', YY, ' = 0,05 · sen(2π · x − 4π · t)'] },
    { nivel: 3, titulo: 'Seis segundos de onda',
      enunciado: ['Una onda es ', YY, ' = 0,4 · sen(2π · x − π · t), en metros y segundos. ¿Cuántos metros avanza en 6 s?'],
      alternativas: ['unos 18,8 m', '2,4 m', '12 m', '3 m', 'unos 37,7 m'],
      datos: [D.funcion, D.vwk],
      solucion: [
        { texto: 'La rapidez es ω/k = π/2π = 0,5 m/s, y en 6 s avanza:', ecuacion: ['d = 0,5 · 6 = ', neg('3 m')] },
        { texto: '18,8 m multiplica ω, que es π, por 6; 2,4 m usa la amplitud como rapidez; 12 m usa k/ω = 2 como rapidez; 37,7 m multiplica k, que es 2π, por 6.' },
      ],
      respuesta: [neg('D'), ', ', neg('3 m')] },
    { nivel: 3, titulo: 'El punto más rápido',
      enunciado: ['En la onda ', YY, ' = 0,05 · sen(4 · x − 40 · t), en metros y segundos, ¿cuál es la mayor rapidez de un punto de la cuerda?'],
      alternativas: ['10 m/s', '0,2 m/s', '40 m/s', '0,5 m/s', '2 m/s'],
      datos: [D.funcion, D.uMax, D.vwk],
      solucion: [
        { texto: 'Cada punto sube y baja con amplitud 0,05 m y ω = 40 rad/s:', ecuacion: ['0,05 · 40 = ', neg('2 m/s')] },
        { texto: '10 m/s es la rapidez de la onda, 40/4; 0,2 m/s multiplica la amplitud por k; 40 m/s es ω solo; 0,5 m/s multiplica la amplitud por la rapidez de la onda.' },
      ],
      respuesta: [neg('E'), ', ', neg('2 m/s')] },
  ];

  // Así se resuelve y Ahora tú: tres tipos (la rapidez desde la fórmula, lo que avanza en un tiempo, λ desde la película).
  function casoFuncion(tipo, r, resuelto) {
    if (tipo === 0) return Object.assign(elegir(() => {
      const a = r.de(resuelto ? [1, 4, 5] : [2, 3, 6]), b = r.de(resuelto ? [10, 20, 40] : [6, 12, 18, 24]), A = r.de([0.02, 0.05, 0.1]), v = b / a;
      return exacto(v) && distintos(x => f(x), v, a / b, b / 2, 2 / a) && { a, b, A, v, s: r.de(['−', '+']) };
    }), { tipo });
    if (tipo === 1) return Object.assign(elegir(() => {
      const a = r.de(resuelto ? [2, 4] : [1, 3, 5]), b = r.de(resuelto ? [8, 16] : [6, 10, 15, 20]), dt = r.de(resuelto ? [1.5, 2] : [0.5, 3, 4]), A = r.de([0.02, 0.05, 0.1]);
      const v = b / a, d = v * dt;
      return exacto(d) && distintos(x => f(x), d, dt * a / b, dt * b / 2, A * dt) && { a, b, dt, A, v, d, s: r.de(['−', '+']) };
    }), { tipo });
    return Object.assign(elegir(() => {
      const T = r.de(resuelto ? [0.2, 0.5] : [0.25, 0.4, 0.8]), v = r.de(resuelto ? [3, 6] : [2, 4, 5, 10]), lam = v * T;
      return exacto(lam) && distintos(x => f(x), lam, T, v / T, T / v) && !(T === 0.5 && v === 4) && { T, v, lam, A: r.de([2, 3]) };
    }), { tipo });
  }
  const sentido = s => (s === '+' ? '−x' : '+x');
  const funcion = {
    id: 'funcion-de-onda',
    titulo: 'Función de onda',
    pregunta: '¿Cómo se leen λ, f, la rapidez y el sentido en una fórmula?',
    temas: ['Función de onda'],
    pieza: 'fis-cuerda',
    aprendizaje: 'En la función de onda se leen λ y f; v = ω/k, el signo da el sentido y la gráfica y–t es película.',
    actividad: 'Cambiar los números y el signo de una función de onda y seguir una cresta.',
    lee: {
      tarjetas: [
        { titulo: 'Una fórmula para toda la soga', texto: ['La función de onda da la altura ', YY, ' de cada punto de la soga, según su posición x y el instante t. Aquí la altura va en centímetros, x en metros y t en segundos.'],
          ecuacion: [YY, ' = ', AA, ' · sen(k · x − ω · t)'] },
        { titulo: 'Dos números que leer', texto: 'El número k, que multiplica a x, dice qué tan juntas están las crestas. El número ω, que multiplica a t, dice qué tan rápido sube y baja cada punto.',
          dibujo: soga3({ k: 2, w: 4, s: '−', t: 0 }, { alto: { x: 0, y: 2, color: 'i' }, textos: [{ x: 160, y: 26, t: formula(2, 2, 4), ancla: 'middle' }, { x: 4, y: 64, t: '2 cm', color: 'i' }] }) },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los números y el signo. Después mueve el reloj y sigue la cresta naranja: ¿hacia dónde va y cuánto avanza?' },
      ],
    },
    ejemplos: EJEMPLOS_FUNCION,
    juega: {
      pieza: 'fis-cuerda',
      consigna: 'La fórmula de arriba describe este tramo de soga, con y en centímetros. Cambia k, ω y el signo, y mueve el reloj.',
      mision: {
        texto: 'Haz que la onda avance hacia −x a 4 m/s.',
        // Dos maneras: signo «+» con k = π y ω = 4π, o con k = 2π y ω = 8π (v = ω/k = 4 m/s).
        logrado: val => val.s === '+' && Math.abs(val.w / val.k - 4) < 1e-9,
        bien: 'Listo: con signos iguales va hacia −x, y ω entre k da 4 m/s.',
        pista: 'Mueve el reloj y mira hacia dónde va la cresta con cada signo.',
      },
      voz: '¿Qué cambia el signo: lo rápido que va, o hacia dónde?',
      leyenda: [
        { s: 'k', t: 'número de onda: ángulo por metro (rad/m)' },
        { s: 'ω', t: 'frecuencia angular: ángulo por segundo (rad/s)' },
        { s: V, t: 'rapidez con que avanza la onda' },
        { s: YY, t: 'altura de cada punto de la soga' },
      ],
      controles: [
        { id: 'k', etiqueta: 'Número de onda, k', inicio: 2, opciones: [1, 2, 4].map(n => ({ valor: n, texto: `${cpi(n)} rad/m` })) },
        { id: 'w', etiqueta: 'Frecuencia angular, ω', inicio: 4, opciones: [2, 4, 8].map(n => ({ valor: n, texto: `${cpi(n)} rad/s` })) },
        { id: 's', etiqueta: 'Signo entre los términos', inicio: '−', opciones: [{ valor: '−', texto: '−' }, { valor: '+', texto: '+' }] },
        { id: 't', etiqueta: 'Reloj, t', min: 0, max: 0.25, paso: 0.025, inicio: 0, unidad: 's', decimales: 3 },
      ],
      dibujo: val => soga3(val, { alto: { x: 0, y: 2, color: 'i' }, textos: [{ x: 160, y: 26, t: formula(2, val.k, val.w, val.s === '+' ? '+' : '−'), ancla: 'middle' }, { x: 4, y: 64, t: '2 cm', color: 'i' }] }),
      // La lectura enuncia la relación: la rapidez es ω entre k.
      lectura: val => [V, ` = ω / k = ${cpi(val.w)} / ${cpi(val.k)} = ${f(val.w / val.k)}\u00a0m/s`],
      minimo: 3,
    },
    predice: {
      pregunta: 'La gráfica es la película de un solo punto de una soga. Si la onda avanza a 4 m/s, ¿cuánto mide λ?',
      datos: [['La onda avanza a ', V, ' = 4 m/s'], 'La gráfica muestra la altura de un solo punto de la soga en el tiempo'],
      opciones: [
        { id: 'c', texto: '2 m', correcta: true },
        { id: 'foto', texto: '0,5 m', error: 'OND-FOTO-PELICULA',
          siFuera: 'La gráfica es la película de un punto: de cresta a cresta pasan 0,5 s, que es el período, no la longitud de onda.' },
        { id: 'divide', texto: '8 m', error: 'OND-DESPEJE',
          siFuera: 'Leer T = 0,5 s está bien, pero λ es v por T. Dividiendo 4 entre 0,5 salen 8 m.' },
        { id: 'inv', texto: '0,125 m', error: 'OND-INVIERTE',
          siFuera: 'Leer T = 0,5 s está bien, pero λ es v por T. Dividiendo 0,5 entre 4 salen 0,125 m.' },
      ],
      dibujo: ejesFig(pelicula(3, 0.5, 1.5)),
      revelar: ejesFig(pelicula(3, 0.5, 1.5, true)),
      coincide: 'Coincide: de cresta a cresta pasan 0,5 s, el período; en ese tiempo la onda avanza 4 · 0,5 = 2 m.',
    },
    mira: {
      haz: ['Lee el número de t', 'Espera 0,125 s', 'Cambia el signo', 'Mira un solo punto'],
      pieza: 'fis-cuerda',
      datos: { pasos: [
        soga3({ k: 2, w: 4, s: '−', t: 0 }, { llaves: [{ de: 1.25, a: 2.25, y: 2, color: 'f', texto: 'λ = 1 m' }] }).datos,
        soga3({ k: 2, w: 4, s: '−', t: 0 }).datos,
        soga3({ k: 2, w: 4, s: '−', t: 0.125 }, { perfiles: [{ puntos: perfil(x => onda3({ k: 2, w: 4, s: '−' }).y(x, 0), 4, 321), discontinua: true }, { puntos: perfil(x => onda3({ k: 2, w: 4, s: '−' }).y(x, 0.125), 4, 321) }] }).datos,
        soga3({ k: 2, w: 4, s: '+', t: 0.125 }, { perfiles: [{ puntos: perfil(x => onda3({ k: 2, w: 4, s: '+' }).y(x, 0), 4, 321), discontinua: true }, { puntos: perfil(x => onda3({ k: 2, w: 4, s: '+' }).y(x, 0.125), 4, 321) }] }).datos,
        { escena: 'grafica', ejes: pelicula(2, 0.5, 1.5, true) },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'En y = 2 · sen(2π · x − 4π · t), el número que multiplica a x es k = 2π. Como k = 2π/λ, la longitud de onda es 1 m.', ecuacion: [LAM, ' = ', frac('2π', 'k'), ' = ', frac('2π', '2π'), ' = 1 m'] },
        { estado: { paso: 1 }, texto: 'El número que multiplica a t es ω = 4π. Como ω = 2π · f, cada punto sube y baja 2 veces por segundo.', ecuacion: [FR, ' = ', frac('ω', '2π'), ' = ', frac('4π', '2π'), ' = 2 Hz'] },
        { estado: { paso: 2 }, texto: 'La rapidez sale de dividir los dos números. En 0,125 s, la soga punteada pasa a la llena: la cresta avanzó 0,25 m hacia +x.', ecuacion: [V, ' = ', frac('ω', 'k'), ' = ', frac('4π', '2π'), ' = 2 m/s'] },
        { estado: { paso: 3 }, texto: 'Con «+» entre los dos términos, la misma onda avanza hacia −x. Signos opuestos: hacia +x; signos iguales: hacia −x.' },
        { estado: { paso: 4 }, texto: 'Si fijas un punto, la fórmula da su película: la gráfica y–t. De cresta a cresta pasa un período, 0,5 s. La gráfica y–x, en cambio, es una foto.', ecuacion: ['T = ', frac('1', FR), ' = ', frac('1', '2 Hz'), ' = 0,5 s'] },
      ],
    },
    regla: {
      texto: 'En y = A · sen(k · x − ω · t), el número de x es k = 2π/λ, y el de t es ω = 2π · f. La onda avanza con v = ω/k: hacia +x si los signos son opuestos, hacia −x si son iguales. La gráfica y–x es una foto; la y–t, la película de un punto.',
      ecuacion: ['k = ', frac('2π', LAM), '   ;   ω = 2π · ', FR, '   ;   ', V, ' = ', frac('ω', 'k')],
      condicion: 'x va en metros, t en segundos y el ángulo de adentro en radianes, donde una vuelta entera es 2π; la onda tiene la forma del seno (se llama armónica) y no pierde amplitud al avanzar.',
      voz: 'k da las crestas, ω da el ritmo, y su cociente da la rapidez.',
      dibujo: soga3({ k: 2, w: 4, s: '−', t: 0 }, { avance: { texto: 'v = ω/k = 2 m/s', color: 'o' }, textos: [] }),
    },
    mundo: {
      hecho: 'Boyas en alta mar graban la película de un tsunami',
      parrafos: [
        'En el fondo del océano Pacífico hay sensores, unidos a boyas, que miden la altura del mar sobre ellos. Cada uno graba la película de un solo punto del mar y la manda a los centros de alerta de tsunamis.',
        'En mar profundo, un tsunami avanza a unos 200 m/s, como un avión, y entre una cresta y la siguiente pasan decenas de minutos. En el registro del sensor, ese tiempo entre crestas es el período de la onda.',
      ],
      pregunta: {
        texto: 'Un sensor registra crestas cada 20 minutos y el tsunami avanza a 200 m/s. ¿Qué longitud de onda tiene?',
        opciones: [
          { id: 'c', texto: '240 km', correcta: true },
          { id: 'min', texto: '4 km', error: 'OND-MINUTOS',
            siFuera: 'λ = v · T está bien, pero T va en segundos: 20 minutos son 1200 s. Con 20 salen 4 km.' },
          { id: 'div', texto: '10 m', error: 'OND-DIVIDE',
            siFuera: 'λ es la rapidez por el período, no entre el período. Dividiendo 200 entre 20 salen 10 m.' },
          { id: 'inv', texto: '6 m', error: 'OND-INVIERTE',
            siFuera: 'Pasar a segundos está bien, pero λ es v por T. Dividiendo 1200 entre 200 salen 6 m.' },
        ],
        porque: 'El período en segundos es 20 · 60 = 1200 s, y λ = v · T = 200 · 1200 = 240 000 m: 240 km de una cresta a la siguiente.',
      },
      fuente: 'NOAA, «Tsunami Characteristics» (National Weather Service) y red DART de alerta de tsunamis.',
    },
    resuelve: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm + 900), q = casoFuncion(sm % 3, r, true);
        if (q.tipo === 0) return {
          enunciado: ['Una onda es ', YY, ` = ${formula(q.A, q.a, q.b, q.s).slice(4)}, en metros y segundos. ¿Con qué rapidez `, V, ' avanza?'],
          datos: [D.funcion, D.vwk],
          dibujo: soga3({ k: q.a, w: q.b, s: q.s, t: 0 }, { textos: [{ x: 160, y: 26, t: formula(q.A, q.a, q.b, q.s), ancla: 'middle' }] }),
          pasos: [
            { tipo: 'pide', texto: ['Piden la rapidez ', V, ' de la onda.'] },
            { tipo: 'datos', texto: `El número que multiplica a x es k = ${cpi(q.a)} rad/m; el que multiplica a t, ω = ${cpi(q.b)} rad/s.` },
            { tipo: 'regla', texto: 'La rapidez de la onda es el cociente de los dos números.', ecuacion: [V, ' = ', frac('ω', 'k')] },
            { tipo: 'cuentas', texto: 'Las π se cancelan:', ecuacion: [V, ' = ', frac(cpi(q.b), cpi(q.a)), ' = ', cv(`${f(q.v)} m/s`)] },
            { tipo: 'sentido', texto: `El signo es «${q.s}»: la onda va hacia ${sentido(q.s)}.` },
          ],
          respuesta: [V, ' = ', cv(`${f(q.v)} m/s`), `, hacia ${sentido(q.s)}`],
        };
        if (q.tipo === 1) return {
          enunciado: ['La onda ', YY, ` = ${formula(q.A, q.a, q.b, q.s).slice(4)}, en metros y segundos, ¿cuántos metros avanza en ${f(q.dt)} s, y hacia dónde?`],
          datos: [D.funcion, D.vwk],
          dibujo: soga3({ k: q.a, w: q.b, s: q.s, t: 0 }, { textos: [{ x: 160, y: 26, t: formula(q.A, q.a, q.b, q.s), ancla: 'middle' }] }),
          pasos: [
            { tipo: 'pide', texto: `Piden cuánto avanza la forma de la onda en ${f(q.dt)} s, y en qué sentido.` },
            { tipo: 'datos', texto: `k = ${cpi(q.a)} rad/m, ω = ${cpi(q.b)} rad/s, el signo «${q.s}» y el tiempo, ${f(q.dt)} s.` },
            { tipo: 'regla', texto: 'La forma avanza con rapidez constante v = ω/k, y la distancia es rapidez por tiempo.', ecuacion: [V, ' = ', frac('ω', 'k'), '   ;   d = ', V, ' · Δt'] },
            { tipo: 'cuentas', texto: 'Primero la rapidez y luego la distancia:', ecuacion: [V, ` = ${f(q.b)} / ${f(q.a)} = ${f(q.v)} m/s`, '   ;   ', `d = ${f(q.v)} · ${f(q.dt)} = `, neg(`${f(q.d)} m`)] },
            { tipo: 'sentido', texto: `Con el signo «${q.s}», la forma avanza hacia ${sentido(q.s)}; los puntos de la cuerda solo suben y bajan.` },
          ],
          respuesta: ['d = ', neg(`${f(q.d)} m`), `, hacia ${sentido(q.s)}`],
        };
        return {
          enunciado: ['La gráfica es la película de un punto de una cuerda, y la onda avanza a ', V, ` = ${f(q.v)} m/s. ¿Cuánto mide su longitud de onda `, LAM, '?'],
          datos: [D.vlf, D.fT],
          dibujo: ejesFig(pelicula(q.A, q.T, 3 * q.T, true)),
          pasos: [
            { tipo: 'pide', texto: ['Piden la longitud de onda ', LAM, ': la distancia entre crestas en la foto de la cuerda.'] },
            { tipo: 'datos', texto: `La gráfica es una película: de cresta a cresta pasan ${f(q.T)} s, que es el período. La rapidez es ${f(q.v)} m/s.` },
            { tipo: 'regla', texto: 'En cada período la onda avanza una longitud de onda.', ecuacion: [LAM, ' = ', V, ' · T'] },
            { tipo: 'cuentas', texto: 'Rapidez por período:', ecuacion: [LAM, ` = ${f(q.v)} · ${f(q.T)} = `, cl(`${f(q.lam)} m`)] },
            { tipo: 'sentido', texto: `${f(q.T)} es un tiempo, no una distancia: la película no muestra λ, hay que calcularla.` },
          ],
          respuesta: [LAM, ' = ', cl(`${f(q.lam)} m`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm), q = casoFuncion((sm + 1) % 3, r, false);
        const ms = x => `${f(x)} m/s`, mm = x => `${f(x)} m`;
        if (q.tipo === 0) return {
          pregunta: ['Una onda es ', YY, ` = ${formula(q.A, q.a, q.b, q.s).slice(4)}, en metros y segundos. ¿Con qué rapidez `, V, ' avanza?'],
          datos: [D.funcion, D.vwk],
          opciones: opciones(q.v, [
            { id: 'inv', valor: q.a / q.b, error: 'OND-K-OMEGA', siFuera: t => `Dividir los dos números está bien, pero va ω arriba y k abajo. Al revés sale ${t}.` },
            { id: 'frec', valor: q.b / 2, error: 'OND-FRECUENCIA', siFuera: t => `${t} es la frecuencia, ω entre 2π: cuántas veces sube y baja un punto por segundo.` },
            { id: 'lam', valor: 2 / q.a, error: 'OND-LAMBDA', siFuera: t => `${t.replace(' m/s', ' m')} es la longitud de onda, 2π entre k. La rapidez necesita también ω.` },
          ], ms),
          solucion: { texto: 'La rapidez es ω entre k:', ecuacion: [V, ' = ', frac(cpi(q.b), cpi(q.a)), ' = ', cv(ms(q.v))] },
        };
        if (q.tipo === 1) return {
          pregunta: ['La onda ', YY, ` = ${formula(q.A, q.a, q.b, q.s).slice(4)}, en metros y segundos, ¿cuántos metros avanza en ${f(q.dt)} s?`],
          datos: [D.funcion, D.vwk],
          opciones: opciones(q.d, [
            { id: 'inv', valor: q.dt * q.a / q.b, error: 'OND-K-OMEGA', siFuera: t => `Rapidez por tiempo está bien, pero la rapidez es ω/k, no k/ω. Al revés sale ${t}.` },
            { id: 'frec', valor: q.dt * q.b / 2, error: 'OND-FRECUENCIA', siFuera: t => `Multiplicar por el tiempo está bien, pero ${f(q.b / 2)} es la frecuencia, no la rapidez. Con ella sale ${t}.` },
            { id: 'amp', valor: q.A * q.dt, error: 'OND-AMPLITUD', siFuera: t => `Multiplicar por el tiempo está bien, pero ${f(q.A)} es la amplitud, no la rapidez. Con ella sale ${t}.` },
          ], mm),
          solucion: { texto: 'Rapidez ω/k por el tiempo:', ecuacion: [`d = ${f(q.v)} · ${f(q.dt)} = `, neg(mm(q.d))] },
        };
        return {
          pregunta: ['La gráfica es la película de un punto de una cuerda, y la onda avanza a ', V, ` = ${f(q.v)} m/s. ¿Cuánto mide su longitud de onda `, LAM, '?'],
          datos: [D.vlf, D.fT],
          dibujo: ejesFig(pelicula(q.A, q.T, 3 * q.T)),
          opciones: opciones(q.lam, [
            { id: 'foto', valor: q.T, error: 'OND-FOTO-PELICULA', siFuera: t => `${t.replace(' m', ' s')} es el tiempo de cresta a cresta en la película: el período, no la longitud de onda.` },
            { id: 'div', valor: q.v / q.T, error: 'OND-DESPEJE', siFuera: t => `Leer el período está bien, pero λ es v por T. Dividiendo v entre T sale ${t}.` },
            { id: 'inv', valor: q.T / q.v, error: 'OND-INVIERTE', siFuera: t => `Leer el período está bien, pero λ es v por T. Dividiendo T entre v sale ${t}.` },
          ], mm),
          solucion: { texto: 'De cresta a cresta en la película pasa un período; λ es rapidez por período:', ecuacion: [LAM, ` = ${f(q.v)} · ${f(q.T)} = `, cl(mm(q.lam))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 4: rapidez en una cuerda. Una soga de 6 m y 0,01 kg/m que pasa por una polea y sostiene una pesa (la tensión F);
  // la mano da un golpe y sale un pulso. v = √(F/μ) (motor: cuerda({ T: F, mu })); la foto es a los 0,05 s.
  // Cambia: la tensión y el golpe · Permanece: la soga · Se reserva: una cuerda cuatro veces más pesada (Predice, la de 0.2.0).
  // =====================================================================================================================
  const MU4 = 0.01, T4 = 0.05;
  const vCuerda = (F, mu) => M().cuerda({ T: F, mu }).v;
  const soga4 = (F, mu = MU4, A = 2, extra = {}) => {
    const v = vCuerda(F, mu), p = M().pulso({ A, ancho: 0.35, v, x0: 0 });
    return sogaFig({ largo: 6, fin: 'polea', union: mu > MU4 ? 0 : undefined, perfil: perfil(x => p.y(x, T4), 6, 241), regla: true }, extra);
  };
  const pulsoEn = (x, extra = {}) => { const p = M().pulso({ A: 2, ancho: 0.35, v: 1, x0: x }); return sogaFig({ largo: 6, fin: 'polea', perfil: perfil(xx => p.y(xx, 0), 6, 241), regla: true }, extra); };

  // Ejemplos de la idea 4. Cuentas rehechas aparte (scratchpad e18/ondas/cuentas.js): √(64/0,01); 0,04/2; 4 · 10 y √(40/0,1);
  // 10/50; 0,005/0,5 y √(100/0,01); 0,005 · 120²; 30 · √4; 3/60 + 3/30; √(80/0,05) y 40/20; nivel 3: 400π/10π y
  // 0,01 · 40²; 2 · 4; √(100/0,04) y √(25/0,01); 0,008/2 y √(25,6/0,004); 5/0,25 y 0,02 · 20².
  const EJEMPLOS_RAPIDEZ = [
    { nivel: 1, titulo: 'Rapidez en la cuerda',
      figura: pulsoEn(1.5, { textos: [{ x: 160, y: 30, t: 'F = 64 N;  μ = 0,01 kg/m', ancla: 'middle' }] }),
      enunciado: ['Una cuerda de 0,01 kg/m está tensa con F = 64 N. ¿Con qué rapidez ', V, ' corre un pulso por ella?'],
      datos: [D.cuerda],
      solucion: [{ texto: 'Se reemplaza en la fórmula de la cuerda:', ecuacion: [V, ' = ', raiz(frac('64', '0,01')), ' = √6400 = ', cv('80 m/s')] }],
      respuesta: [V, ' = ', cv('80 m/s')] },
    { nivel: 1, titulo: 'La masa por metro',
      figura: pulsoEn(1.5, { textos: [{ x: 160, y: 30, t: 'L = 2 m;  m = 40 g', ancla: 'middle' }] }),
      enunciado: ['Una cuerda de ', LL, ' = 2 m tiene una masa de 40 g. ¿Cuánto vale su masa por metro, μ?'],
      datos: [D.mu, D.gramo],
      solucion: [{ texto: 'La masa en kilogramos, 0,04 kg, entre el largo:', ecuacion: ['μ = ', frac('0,04 kg', '2 m'), ' = ', neg('0,02 kg/m')] }],
      respuesta: ['μ = ', neg('0,02 kg/m')] },
    { nivel: 1, titulo: 'La pesa da la tensión',
      figura: soga4(40, 0.1, 2, { textos: [{ x: 160, y: 30, t: 'pesa de 4 kg;  μ = 0,1 kg/m', ancla: 'middle' }] }),
      enunciado: ['Una soga de 0,1 kg/m pasa por una polea y sostiene quieta una pesa de 4 kg. ¿Con qué rapidez ', V, ' corre un pulso por ella?'],
      datos: [D.cuerda, D.g, 'Con la pesa quieta, la tensión de la soga es el peso de la pesa: m · g'],
      solucion: [
        { texto: 'La tensión es el peso de la pesa:', ecuacion: ['F = 4 · 10 = 40 N'] },
        { texto: 'Con esa tensión:', ecuacion: [V, ' = ', raiz(frac('40', '0,1')), ' = √400 = ', cv('20 m/s')] },
      ],
      respuesta: [V, ' = ', cv('20 m/s')] },
    { nivel: 1, titulo: 'Cuánto tarda',
      figura: pulsoEn(0.5, { avance: { texto: 'v = 50 m/s', color: 'o' } }),
      enunciado: ['Un pulso corre a ', V, ' = 50 m/s por un cable tenso de 10 m. ¿Cuánto tarda en ir de un extremo al otro?'],
      datos: [D.rapidez],
      solucion: [{ texto: 'El tiempo es la distancia entre la rapidez:', ecuacion: ['Δt = ', frac('10 m', '50 m/s'), ' = ', neg('0,2 s')] }],
      respuesta: ['Δt = ', neg('0,2 s')] },
    { nivel: 1, titulo: 'Un golpe más fuerte',
      figura: soga4(36, MU4, 3.5),
      enunciado: ['En la misma soga tensa, Ana da un golpe más fuerte, y el pulso sale el doble de alto. ¿Qué pasa con la rapidez ', V, ' del pulso?'],
      datos: [D.cuerda],
      solucion: [{ texto: 'En la fórmula solo están la tensión y la masa por metro, y ninguna de las dos cambió. El pulso sale más alto, pero no más rápido.' }],
      respuesta: [V, ' ', neg('no cambia')] },
    { nivel: 2, titulo: 'Gramos y centímetros',
      figura: pulsoEn(1.5, { textos: [{ x: 160, y: 30, t: 'L = 50 cm;  m = 5 g;  F = 100 N', ancla: 'middle' }] }),
      enunciado: ['Una cuerda de ', LL, ' = 50 cm y 5 g se tensa con F = 100 N. ¿Con qué rapidez ', V, ' corre una onda por ella?'],
      datos: [D.cuerda, D.mu, D.gramo, D.cm],
      solucion: [
        { texto: 'Masa y largo en kilogramos y metros, 0,005 kg y 0,5 m:', ecuacion: ['μ = ', frac('0,005', '0,5'), ' = 0,01 kg/m'] },
        { texto: 'Con la tensión:', ecuacion: [V, ' = ', raiz(frac('100', '0,01')), ' = ', cv('100 m/s')] },
      ],
      respuesta: [V, ' = ', cv('100 m/s')] },
    { nivel: 2, titulo: 'Hallar la tensión',
      figura: pulsoEn(1.5, { textos: [{ x: 160, y: 30, t: 'μ = 0,005 kg/m;  v = 120 m/s', ancla: 'middle' }] }),
      enunciado: ['¿Con qué tensión F hay que tensar una cuerda de 0,005 kg/m para que sus ondas corran a ', V, ' = 120 m/s?'],
      datos: [D.cuerda],
      solucion: [
        { texto: 'Se eleva al cuadrado la fórmula y se despeja F:', ecuacion: ['F = μ · ', V, '²'] },
        { texto: 'Con los números:', ecuacion: ['F = 0,005 · 14 400 = ', neg('72 N')] },
      ],
      respuesta: ['F = ', neg('72 N')] },
    { nivel: 2, titulo: 'Cuatro veces la tensión',
      figura: soga4(36),
      enunciado: ['En una cuerda, los pulsos corren a 30 m/s. Si la tensión se hace cuatro veces mayor, ¿a qué rapidez ', V, ' corren?'],
      datos: [D.cuerda],
      solucion: [
        { texto: 'La rapidez va con la raíz de la tensión: cuatro veces F la multiplica por √4 = 2.' },
        { texto: 'Con la misma cuerda:', ecuacion: [V, ' = 30 · √4 = ', cv('60 m/s')] },
      ],
      respuesta: [V, ' = ', cv('60 m/s')] },
    { nivel: 2, titulo: 'Dos cuerdas unidas',
      figura: sogaFig({ largo: 6, fin: 'polea', union: 3, perfil: [[0, 0], [6, 0]], regla: true, textos: [{ x: 100, y: 30, t: '0,01 kg/m', ancla: 'middle' }, { x: 230, y: 30, t: '0,04 kg/m', ancla: 'middle' }] }),
      enunciado: ['Una cuerda de 3 m y 0,01 kg/m está atada a otra de 3 m y 0,04 kg/m, las dos con F = 36 N. ¿Cuánto tarda un pulso en cruzar las dos?'],
      datos: [D.cuerda, D.rapidez],
      solucion: [
        { texto: 'Cada tramo con su rapidez:', ecuacion: [sub(V, '1'), ' = ', raiz(frac('36', '0,01')), ' = 60 m/s', '   ;   ', sub(V, '2'), ' = ', raiz(frac('36', '0,04')), ' = 30 m/s'] },
        { texto: 'Se suman los tiempos de los dos tramos:', ecuacion: ['Δt = ', frac('3', '60'), ' + ', frac('3', '30'), ' = 0,05 + 0,1 = ', neg('0,15 s')] },
      ],
      respuesta: ['Δt = ', neg('0,15 s')] },
    { nivel: 2, titulo: 'Con la frecuencia',
      figura: soga2(2, { largo: 4, llaves: [], textos: [{ x: 160, y: 30, t: 'F = 80 N;  μ = 0,05 kg/m;  f = 20 Hz', ancla: 'middle' }] }),
      enunciado: ['Una cuerda de 0,05 kg/m, tensa con 80 N, se agita con ', FR, ' = 20 Hz. ¿Qué longitud de onda ', LAM, ' tiene la onda?'],
      datos: [D.cuerda, D.vlf],
      solucion: [
        { texto: 'Primero la rapidez, que la pone la cuerda:', ecuacion: [V, ' = ', raiz(frac('80', '0,05')), ' = √1600 = 40 m/s'] },
        { texto: 'Después λ, con la frecuencia de la mano:', ecuacion: [LAM, ' = ', frac('40', '20'), ' = ', cl('2 m')] },
      ],
      respuesta: [LAM, ' = ', cl('2 m')] },
    // Nivel 3: correctas en A, B, C, D y E (una en cada letra en esta idea).
    { nivel: 3, titulo: 'La tensión desde la función',
      enunciado: ['La onda de una cuerda de 0,01 kg/m es ', YY, ' = 0,02 · sen(10π · x − 400π · t), en metros y segundos. ¿Con qué tensión está tensa la cuerda?'],
      alternativas: ['16 N', '0,4 N', '1600 N', '160 000 N'],
      datos: [D.funcion, D.vwk, D.cuerda],
      solucion: [
        { texto: 'La rapidez sale de la función: v = ω/k = 400π/10π = 40 m/s. Se despeja F de la cuerda:', ecuacion: ['F = μ · ', V, '² = 0,01 · 1600 = ', neg('16 N')] },
        { texto: '0,4 N multiplica μ por v sin elevar al cuadrado; 1600 N es v² sin μ; 160 000 N divide v² entre μ.' },
      ],
      respuesta: [neg('A'), ', ', neg('16 N')] },
    { nivel: 3, titulo: 'Qué pesa poner',
      figura: soga4(20, MU4, 2, { textos: [{ x: 160, y: 30, t: 'pesa de 2 kg: v = 40 m/s', ancla: 'middle' }] }),
      enunciado: ['Con una pesa de 2 kg colgada, los pulsos de una soga corren a 40 m/s. ¿Qué pesa hay que colgar para que corran a 80 m/s?'],
      alternativas: ['4 kg', '8 kg', '2,8 kg', '0,5 kg'],
      datos: [D.cuerda, 'Con la pesa quieta, la tensión de la soga es el peso de la pesa: m · g'],
      solucion: [
        { texto: 'Para el doble de rapidez hace falta el cuadrado de 2 veces la tensión, 4 veces. La tensión es el peso, así que la pesa también va 4 veces:', ecuacion: ['m = 4 · 2 = ', neg('8 kg')] },
        { texto: '4 kg duplica la pesa sin elevar al cuadrado; 2,8 kg multiplica por √2; 0,5 kg divide entre 4 en vez de multiplicar.' },
      ],
      respuesta: [neg('B'), ', ', neg('8 kg')] },
    { nivel: 3, titulo: 'Cuál llega primero',
      enunciado: ['Dos cuerdas del mismo largo: la 1 con 100 N y 0,04 kg/m; la 2 con 25 N y 0,01 kg/m. Se da un golpe en cada una a la vez. ¿Cuál pulso llega primero al otro extremo?'],
      alternativas: ['El de la 1, porque está más tensa', 'El de la 2, porque es más liviana', 'Llegan juntos', 'El de la 1, porque es más pesada', 'No se sabe sin conocer los golpes'],
      datos: [D.cuerda],
      solucion: [
        { texto: 'Cada rapidez con su cuerda: la 1, √(100/0,04) = √2500 = 50 m/s; la 2, √(25/0,01) = √2500 = 50 m/s. Van igual de rápido, y llegan juntos.' },
        { texto: 'La A y la B miran solo la tensión o solo la masa por metro; la D supone que la masa acelera la onda; la E le da al golpe de la mano un efecto que no tiene.' },
      ],
      respuesta: [neg('C'), ', llegan juntos'] },
    { nivel: 3, titulo: 'Masa y largo de la cuerda',
      enunciado: ['Una cuerda de 2 m y 8 g se tensa con 25,6 N. ¿Con qué rapidez corre una onda por ella?'],
      alternativas: ['2,53 m/s', '56,6 m/s', '6400 m/s', '80 m/s', '0,32 m/s'],
      datos: [D.cuerda, D.mu, D.gramo],
      solucion: [
        { texto: 'μ = 0,008 kg / 2 m = 0,004 kg/m. Con la tensión:', ecuacion: [V, ' = ', raiz(frac('25,6', '0,004')), ' = √6400 = ', cv('80 m/s')] },
        { texto: '2,53 m/s deja la masa en gramos; 56,6 m/s usa la masa como μ, sin dividir entre el largo; 6400 m/s olvida la raíz; 0,32 m/s divide el largo entre la masa.' },
      ],
      respuesta: [neg('D'), ', ', cv('80 m/s')] },
    { nivel: 3, titulo: 'La tensión desde el tiempo',
      enunciado: ['Un pulso tarda 0,25 s en recorrer 5 m de una cuerda de 0,02 kg/m. ¿Con qué tensión está tensa?'],
      alternativas: ['0,4 N', '400 N', '20 N', '20 000 N', '8 N'],
      datos: [D.cuerda, D.rapidez],
      solucion: [
        { texto: 'La rapidez es 5/0,25 = 20 m/s. De la cuerda:', ecuacion: ['F = μ · ', V, '² = 0,02 · 400 = ', neg('8 N')] },
        { texto: '0,4 N multiplica μ por v; 400 N es v² sin μ; 20 N toma la rapidez como tensión; 20 000 N divide v² entre μ.' },
      ],
      respuesta: [neg('E'), ', ', neg('8 N')] },
  ];

  // Así se resuelve y Ahora tú: tres tipos (la rapidez, la tensión, cambiar F y μ).
  function casoRapidez(tipo, r, resuelto) {
    if (tipo === 0) return Object.assign(elegir(() => {
      const mu = r.de(resuelto ? [0.002, 0.02, 0.2] : [0.001, 0.004, 0.01, 0.05]), F = r.de(resuelto ? [8, 18, 50, 72] : [4, 9, 16, 25, 36, 64, 100]), v = Math.sqrt(F / mu);
      return exacto(v, 1) && v >= 5 && v <= 400 && !(F === 36 && mu === 0.01) && distintos(x => f(x, 1), v, F / mu, Math.sqrt(F * mu), Math.sqrt(mu / F)) && { mu, F, v };
    }), { tipo });
    if (tipo === 1) return Object.assign(elegir(() => {
      const mu = r.de(resuelto ? [0.002, 0.02] : [0.001, 0.004, 0.01, 0.05]), v = r.de(resuelto ? [30, 50, 150] : [20, 40, 60, 80, 100]), F = mu * v * v;
      return exacto(F, 2) && distintos(x => f(x, 2), F, mu * v, v * v, v * v / mu) && { mu, v, F };
    }), { tipo });
    return Object.assign(elegir(() => {
      const v0 = r.de(resuelto ? [30, 50] : [20, 40, 60]), [a, b] = r.de(resuelto ? [[9, 1], [1, 4], [4, 9]] : [[4, 1], [1, 9], [9, 4], [16, 1], [1, 16]]), v = v0 * Math.sqrt(a / b);
      return exacto(v, 1) && distintos(x => f(x, 1), v, v0 * a / b, v0 * Math.sqrt(b / a), v0) && { v0, a, b, v };
    }), { tipo });
  }
  // Auditoría (23 dic): «se cambia la tensión por la misma de antes» no se entendía; se dice solo lo que cambia.
  const cambioCuerda = q => (q.a === 1 ? `Con la misma tensión, se cambia la cuerda por otra con ${veces(q.b)} masa por metro.`
    : q.b === 1 ? `Con la misma cuerda, la tensión pasa a ser ${veces(q.a)} de antes.`
    : `La tensión pasa a ser ${veces(q.a)} de antes, y la cuerda se cambia por otra con ${veces(q.b)} masa por metro.`);
  const veces = n => (n === 1 ? 'la misma' : n === 4 ? 'cuatro veces la' : n === 9 ? 'nueve veces la' : n === 16 ? 'dieciséis veces la' : `${n} veces la`);
  const rapidez = {
    id: 'rapidez-cuerda',
    titulo: 'Rapidez en una cuerda',
    pregunta: '¿Qué hace más rápido un pulso: el golpe de la mano o la cuerda?',
    temas: ['Rapidez de una onda en una cuerda'],
    pieza: 'fis-cuerda',
    aprendizaje: 'En una cuerda tensa, v = √(F/μ): sube con la tensión, baja con la masa por metro, y la mano no la cambia.',
    actividad: 'Cambiar la tensión y el golpe, y medir dónde llega el pulso.',
    lee: {
      tarjetas: [
        { titulo: 'La pesa tensa la soga', texto: 'La soga pasa por una polea y sostiene una pesa. El peso de la pesa la mantiene tensa: esa fuerza a lo largo de la soga es la tensión, F. Algunos libros la llaman T; aquí T es el período.',
          dibujo: sogaFig({ largo: 6, fin: 'polea', perfil: [[0, 0], [6, 0]], regla: true }) },
        { titulo: 'Masa por metro', texto: ['Una soga gruesa tiene más masa en cada metro que una delgada. La masa por metro es μ = m / ', LL, ': la masa de la soga entre su largo.'],
          ecuacion: ['6 m de soga con 0,06 kg: μ = 0,06 / 6 = 0,01 kg/m'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la tensión y también el golpe de la mano. Mira en qué punto de la soga va el pulso a los 0,05 s.' },
      ],
    },
    ejemplos: EJEMPLOS_RAPIDEZ,
    juega: {
      pieza: 'fis-cuerda',
      consigna: 'Una pesa tensa esta soga de 6 m. Cambia la tensión y el golpe, y mira dónde va el pulso a los 0,05 s.',
      mision: {
        texto: 'Haz que el pulso cruce los 6 m de soga en 0,1 s.',
        // Con cualquier golpe: F = 36 N (v = √(36/0,01) = 60 m/s; 6/60 = 0,1 s). En la grilla de 4 N es la única tensión.
        logrado: val => Math.abs(val.F - 36) < 1e-9,
        bien: 'Listo: con 36 N el pulso va a 60 m/s.',
        pista: 'Necesitas 60 m/s, y la rapidez va con la raíz de la tensión.',
      },
      voz: '¿Qué apura al pulso: el golpe de la mano o la pesa?',
      leyenda: [
        { s: 'F', t: 'tensión: lo que jala la pesa' },
        { s: 'μ', t: 'masa de cada metro de soga' },
        { s: V, t: 'rapidez con que corre el pulso' },
      ],
      controles: [
        { id: 'F', etiqueta: 'Tensión, F', min: 4, max: 100, paso: 4, inicio: 16, unidad: 'N', decimales: 0 },
        { id: 'g', etiqueta: 'Golpe de la mano', inicio: 'suave', opciones: [{ valor: 'suave', texto: 'Suave' }, { valor: 'fuerte', texto: 'Fuerte' }] },
      ],
      dibujo: val => soga4(val.F, MU4, val.g === 'fuerte' ? 3.5 : 1.5, { textos: [{ x: 8, y: 22, t: 't = 0,05 s' }] }),
      // La lectura enuncia la relación: la rapidez es la raíz de F entre μ.
      lectura: val => [V, ` = √(F / μ) = √(${f(val.F, 0)} / 0,01) = ${f(vCuerda(val.F, MU4))}\u00a0m/s`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una cuerda tensa lleva pulsos a 40 m/s y está atada a otra cuatro veces más pesada por metro, con la misma tensión. ¿A qué rapidez van los pulsos en la cuerda pesada?',
      datos: ['Cuerda delgada: los pulsos van a 40 m/s', 'La cuerda pesada tiene cuatro veces más masa por metro', 'La tensión es la misma en las dos'],
      opciones: [
        { id: 'c', texto: '20 m/s', correcta: true },
        { id: 'diez', texto: '10 m/s', error: 'OND-SIN-RAIZ', siFuera: 'Dividir entre 4 sería cierto si v fuera proporcional a 1/μ. Va con la raíz.' },
        { id: 'mas', texto: '80 m/s', error: 'ON4', siFuera: 'Más pesada no es más rápida: cuesta más ponerla en movimiento.' },
        { id: 'igual', texto: '40 m/s', error: 'ON1', siFuera: 'Con la misma tensión, la masa por metro también cuenta.' },
      ],
      dibujo: pulsoEn(2, { union: 3, textos: [{ x: 100, y: 30, t: 'v = 40 m/s', ancla: 'middle', color: 'o' }, { x: 230, y: 30, t: 'μ cuatro veces: ¿v?', ancla: 'middle' }] }),
      revelar: pulsoEn(4, { union: 3, textos: [{ x: 100, y: 30, t: 'v = 40 m/s', ancla: 'middle', color: 'o' }, { x: 230, y: 30, t: 'v = 20 m/s', ancla: 'middle', color: 'o' }] }),
      coincide: 'Coincide: con 4 veces μ, la raíz da la mitad: 40 → 20 m/s.',
    },
    mira: {
      haz: ['Ponle 64 N', 'Golpéala más fuerte', 'Cambia a la soga pesada', 'Saca la fórmula'],
      pieza: 'fis-cuerda',
      datos: { pasos: [
        soga4(16, MU4, 1.5, { textos: [{ x: 8, y: 22, t: 'F = 16 N;  t = 0,05 s' }] }).datos,
        soga4(64, MU4, 1.5, { textos: [{ x: 8, y: 22, t: 'F = 64 N;  t = 0,05 s' }] }).datos,
        soga4(64, MU4, 3.5, { textos: [{ x: 8, y: 22, t: 'F = 64 N;  golpe fuerte' }] }).datos,
        soga4(64, 0.04, 1.5, { textos: [{ x: 8, y: 22, t: 'F = 64 N;  μ = 0,04 kg/m' }] }).datos,
        soga4(36, MU4, 1.5, { avance: { texto: 'v = √(F/μ)', color: 'o' } }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Con 16 N y 0,01 kg/m, la rapidez es 40 m/s. A los 0,05 s el pulso va por x = 2 m.', ecuacion: [V, ' = ', raiz(frac('16', '0,01')), ' = √1600 = 40 m/s'] },
        { estado: { paso: 1 }, texto: 'Con cuatro veces la tensión, la rapidez no se cuadruplica: se duplica, porque va con la raíz. Ahora el pulso va por x = 4 m.', ecuacion: [V, ' = ', raiz(frac('64', '0,01')), ' = √6400 = 80 m/s'] },
        { estado: { paso: 2 }, texto: 'Un golpe más fuerte da un pulso más alto, pero el pulso sigue en x = 4 m: la mano no cambia la rapidez.' },
        { estado: { paso: 3 }, texto: 'Con una soga cuatro veces más pesada por metro, la rapidez baja a la mitad: cada metro cuesta más de mover.', ecuacion: [V, ' = ', raiz(frac('64', '0,04')), ' = √1600 = 40 m/s'] },
        { estado: { paso: 4 }, texto: 'La rapidez la pone la soga: crece con la raíz de la tensión y baja con la raíz de la masa por metro.', ecuacion: [V, ' = ', raiz(frac('F', 'μ'))] },
      ],
    },
    regla: {
      texto: 'En una cuerda tensa, la rapidez de la onda depende solo de la cuerda: crece con la raíz de la tensión F y baja con la raíz de la masa por metro μ. El golpe de la mano, alto o rápido, no la cambia. La masa por metro es la masa de la cuerda entre su largo.',
      ecuacion: [V, ' = ', raiz(frac('F', 'μ')), '   ;   μ = m / ', LL],
      condicion: 'la cuerda es pareja, flexible y está tensa; F va en newtons y μ en kilogramos por metro.',
      voz: 'La rapidez la pone la cuerda: su tensión y su masa por metro.',
      dibujo: soga4(36, MU4, 2, { avance: { texto: 'v = 60 m/s', color: 'o' }, textos: [{ x: 8, y: 22, t: 'F = 36 N' }, { x: 8, y: 42, t: 'μ = 0,01 kg/m' }] }),
    },
    mundo: {
      hecho: 'Una cuerda más pesada suena más grave',
      parrafos: [
        'En el siglo XVII, el fraile francés Marin Mersenne publicó las leyes de la cuerda que vibra. Con el mismo largo y la misma tensión, una cuerda más pesada vibra menos veces por segundo: su frecuencia es más baja y suena más grave. Mersenne halló cuánto: la frecuencia baja con la raíz cuadrada del peso de la cuerda.',
        'La rapidez de la onda lo explica: con más masa por metro, la onda corre más despacio, tarda más en ir y volver por la cuerda, y la cuerda vibra menos veces por segundo. Una cuerda entorchada lleva un alambre enrollado encima, que le da más masa por metro.',
      ],
      pregunta: {
        texto: 'Dos cuerdas tienen la misma tensión, y la entorchada tiene 9 veces más masa por metro que la otra. ¿Cómo es la rapidez de su onda?',
        opciones: [
          { id: 'c', texto: 'La tercera parte', correcta: true },
          { id: 'novena', texto: 'La novena parte', error: 'OND-SIN-RAIZ',
            siFuera: 'Que baje está bien, pero la rapidez va con la raíz de la masa por metro: nueve veces la masa la divide entre √9.' },
          { id: 'mayor', texto: 'Nueve veces mayor', error: 'ON4',
            siFuera: 'Más masa por metro no acelera la onda: cada metro cuesta más de mover, y la onda va más lenta.' },
          { id: 'igual', texto: 'La misma', error: 'ON1',
            siFuera: 'Con la misma tensión, la masa por metro también cuenta: la onda de la cuerda entorchada va más lenta.' },
        ],
        porque: 'Con la misma tensión, la rapidez va con 1/√μ: nueve veces μ la divide entre √9 = 3.',
      },
      fuente: 'MacTutor (Universidad de St Andrews), biografía de Marin Mersenne: las leyes de la cuerda que vibra.',
    },
    resuelve: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm + 900), q = casoRapidez(sm % 3, r, true);
        if (q.tipo === 0) return {
          enunciado: [`Una cuerda de ${f(q.mu, 3)} kg/m está tensa con F = ${q.F} N. ¿Con qué rapidez `, V, ' corre una onda por ella?'],
          datos: [D.cuerda],
          dibujo: pulsoEn(1.5, { textos: [{ x: 160, y: 30, t: `F = ${q.F} N;  μ = ${f(q.mu, 3)} kg/m`, ancla: 'middle' }] }),
          pasos: [
            { tipo: 'pide', texto: ['Piden la rapidez ', V, ' de la onda en la cuerda.'] },
            { tipo: 'datos', texto: `La tensión, ${q.F} N, y la masa por metro, ${f(q.mu, 3)} kg/m.` },
            { tipo: 'regla', texto: 'En una cuerda tensa, la rapidez es la raíz de la tensión entre la masa por metro.', ecuacion: [V, ' = ', raiz(frac('F', 'μ'))] },
            { tipo: 'cuentas', texto: 'Primero el cociente, después la raíz:', ecuacion: [V, ' = ', raiz(frac(String(q.F), f(q.mu, 3))), ` = √${f(q.F / q.mu, 0)} = `, cv(`${f(q.v, 1)} m/s`)] },
            { tipo: 'sentido', texto: 'El golpe que da la mano no entra en la cuenta: la rapidez la pone la cuerda.' },
          ],
          respuesta: [V, ' = ', cv(`${f(q.v, 1)} m/s`)],
        };
        if (q.tipo === 1) return {
          enunciado: [`¿Con qué tensión F hay que tensar una cuerda de ${f(q.mu, 3)} kg/m para que sus ondas corran a `, V, `\u00a0=\u00a0${q.v} m/s?`],
          datos: [D.cuerda],
          dibujo: pulsoEn(1.5, { textos: [{ x: 160, y: 30, t: `μ = ${f(q.mu, 3)} kg/m;  v = ${q.v} m/s`, ancla: 'middle' }] }),
          pasos: [
            { tipo: 'pide', texto: 'Piden la tensión F de la cuerda.' },
            { tipo: 'datos', texto: `La masa por metro, ${f(q.mu, 3)} kg/m, y la rapidez que se quiere, ${q.v} m/s.` },
            { tipo: 'regla', texto: 'Se eleva al cuadrado la fórmula de la cuerda y se despeja la tensión.', ecuacion: [V, '² = ', frac('F', 'μ'), '   ;   F = μ · ', V, '²'] },
            { tipo: 'cuentas', texto: 'Con los números:', ecuacion: [`F = ${f(q.mu, 3)} · ${q.v}² = ${f(q.mu, 3)} · ${f(q.v * q.v, 0)} = `, neg(`${f(q.F, 2)} N`)] },
            { tipo: 'sentido', texto: `Comprobación: √(${f(q.F, 2)} / ${f(q.mu, 3)}) = ${q.v} m/s.` },
          ],
          respuesta: ['F = ', neg(`${f(q.F, 2)} N`)],
        };
        return {
          enunciado: [`En una cuerda las ondas corren a ${q.v0} m/s. ${cambioCuerda(q)} ¿A qué rapidez `, V, ' corren ahora?'],
          datos: [D.cuerda],
          dibujo: pulsoEn(2, { textos: [{ x: 160, y: 30, t: `antes: v = ${q.v0} m/s`, ancla: 'middle', color: 'o' }] }),
          pasos: [
            { tipo: 'pide', texto: ['Piden la rapidez nueva ', V, '.'] },
            { tipo: 'datos', texto: `Antes, ${q.v0} m/s. La tensión se multiplica por ${q.a} y la masa por metro, por ${q.b}.` },
            { tipo: 'regla', texto: 'La rapidez va con la raíz de F entre μ: se multiplica por la raíz de la razón de los dos cambios.', ecuacion: [V, ' = ', raiz(frac('F', 'μ'))] },
            { tipo: 'cuentas', texto: 'Se aplica el factor:', ecuacion: [V, ` = ${q.v0} · `, raiz(frac(String(q.a), String(q.b))), ' = ', cv(`${f(q.v, 1)} m/s`)] },
            { tipo: 'sentido', texto: q.v > q.v0 ? 'Creció: pesó más el aumento de tensión.' : 'Bajó: pesó más el aumento de la masa por metro.' },
          ],
          respuesta: [V, ' = ', cv(`${f(q.v, 1)} m/s`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm), q = casoRapidez((sm + 1) % 3, r, false);
        const ms = x => `${f(x, x < 1 ? 3 : 1)} m/s`, nn = x => `${f(x, 2)} N`;  // auditoría: √(μ/F) salía «0 m/s»
        if (q.tipo === 0) return {
          pregunta: [`Una cuerda de ${f(q.mu, 3)} kg/m está tensa con F = ${q.F} N. ¿Con qué rapidez `, V, ' corre una onda por ella?'],
          datos: [D.cuerda],
          opciones: opciones(q.v, [
            { id: 'sinraiz', valor: q.F / q.mu, error: 'OND-SIN-RAIZ', siFuera: t => `El cociente F/μ está bien, pero falta la raíz. Sin ella sale ${t}.` },
            { id: 'por', valor: Math.sqrt(q.F * q.mu), error: 'OND-MULTIPLICA', siFuera: t => `La raíz está bien, pero va F entre μ, no F por μ. Multiplicando sale ${t}.` },
            { id: 'inv', valor: Math.sqrt(q.mu / q.F), error: 'OND-INVIERTE', siFuera: t => `La raíz está bien, pero la tensión va arriba. Al revés sale ${t}.` },
          ], ms),
          solucion: { texto: 'La raíz de la tensión entre la masa por metro:', ecuacion: [V, ' = ', raiz(frac(String(q.F), f(q.mu, 3))), ' = ', cv(ms(q.v))] },
        };
        if (q.tipo === 1) return {
          pregunta: [`¿Con qué tensión F hay que tensar una cuerda de ${f(q.mu, 3)} kg/m para que sus ondas corran a `, V, `\u00a0=\u00a0${q.v} m/s?`],
          datos: [D.cuerda, 'Para sacar F de la raíz, se elevan los dos lados al cuadrado'],
          opciones: opciones(q.F, [
            { id: 'mv', valor: q.mu * q.v, error: 'OND-SIN-CUADRADO', siFuera: t => `Multiplicar por μ está bien, pero la rapidez va al cuadrado. Sin elevarla sale ${t}.` },
            { id: 'v2', valor: q.v * q.v, error: 'OND-SIN-MU', siFuera: t => `Elevar la rapidez al cuadrado está bien, pero falta multiplicar por μ. Sin ella sale ${t}.` },
            { id: 'div', valor: q.v * q.v / q.mu, error: 'OND-INVIERTE', siFuera: t => `v² está bien, pero se multiplica por μ, no se divide. Dividiendo sale ${t}.` },
          ], nn),
          solucion: { texto: 'De v² = F/μ, la tensión es μ por v²:', ecuacion: [`F = ${f(q.mu, 3)} · ${q.v}² = `, neg(nn(q.F))] },
        };
        return {
          pregunta: [`En una cuerda las ondas corren a ${q.v0} m/s. ${cambioCuerda(q)} ¿A qué rapidez `, V, ' corren ahora?'],
          datos: [D.cuerda],
          opciones: opciones(q.v, [
            { id: 'sinraiz', valor: q.v0 * q.a / q.b, error: 'OND-SIN-RAIZ', siFuera: t => `Usar la razón de los cambios está bien, pero la rapidez va con su raíz. Sin ella sale ${t}.` },
            { id: 'reves', valor: q.v0 * Math.sqrt(q.b / q.a), error: 'ON4', siFuera: t => `La raíz está bien, pero al revés: más tensión acelera la onda y más masa la frena. Así sale ${t}.` },
            { id: 'igual', valor: q.v0, error: 'ON1', siFuera: t => `La rapidez sí cambia: la ponen la tensión y la masa por metro, y ${q.a === 1 || q.b === 1 ? 'una de las dos cambió' : 'las dos cambiaron'}. ${t} sería sin cambios.` },
          ], ms),
          solucion: { texto: 'La rapidez se multiplica por la raíz de la razón:', ecuacion: [V, ` = ${q.v0} · `, raiz(frac(String(q.a), String(q.b))), ' = ', cv(ms(q.v))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 5: ondas estacionarias. Una cuerda de guitarra de 0,6 m entre la cejuela y el puente, con ondas a 120 m/s
  // (f₁ = 100 Hz), movida por un vibrador (motor: estacionaria({ L: 0,6, v: 120, n, A })).
  // Cambia: la frecuencia del vibrador · Permanece: la cuerda y su tensión · Se reserva: tensarla al cuádruple (Predice).
  // =====================================================================================================================
  const L5 = 0.6, V5 = 120;
  const fija = (n, extra = {}, o = {}) => {
    const L = o.L || L5, v = o.v || V5;
    if (!n) return { pieza: 'fis-cuerda', datos: Object.assign({ escena: 'fija', largo: L, escalaY: 7, vibrador: true, regla: true, perfil: perfil(x => 0.25 * Math.sin(2 * PI * x / L * 2.3) * Math.sin(PI * x / L), L, 121), nodos: [0, L] }, extra), estado: {} };
    const e = M().estacionaria({ L, v, n, A: 1.5 });
    return { pieza: 'fis-cuerda', datos: Object.assign({ escena: 'fija', largo: L, escalaY: 7, vibrador: true, regla: true,
      perfil: perfil(x => 0.85 * e.amplitud(x) * Math.sign(Math.sin(e.k * x)), L, 241), envolvente: perfil(x => e.amplitud(x), L, 241), nodos: e.nodos }, extra), estado: {} };
  };
  const f1De = (L, v) => M().modos({ L, v }).f1;
  // Dos pulsos en una soga de 4 m (motor: dosPulsos): uno que va a la derecha y otro a la izquierda.
  const cruce = (A1, A2, x1, x2, t, extra = {}) => {
    const d = M().dosPulsos({ A1, A2, ancho: 0.3, v: 1, x1, x2 });
    return sogaFig({ fin: 'nada', perfiles: [{ puntos: perfil(x => d.y1(x, t), 4, 241), discontinua: true }, { puntos: perfil(x => d.y2(x, t), 4, 241), discontinua: true }, { puntos: perfil(x => d.y(x, t), 4, 241) }], regla: true }, extra);
  };
  // Un pulso que llega al poste (lleno) y el que vuelve invertido (punteado).
  const rebote = (extra = {}) => {
    const p = M().pulso({ A: 2.5, ancho: 0.3, v: 1, x0: 2.6 }), q = M().pulso({ A: -2.5, ancho: 0.3, v: 1, x0: 1.4 });
    return sogaFig({ perfiles: [{ puntos: perfil(x => p.y(x, 0), 4, 241) }, { puntos: perfil(x => q.y(x, 0), 4, 241), discontinua: true }], regla: true }, extra);
  };

  // Ejemplos de la idea 5. Cuentas rehechas aparte (scratchpad e18/ondas/cuentas.js): 200/(2 · 0,5); 2 · 1,2/3; 4 + 1; 3 · 110;
  // 400 − 300; 2 · 1,5/3 y 1 · 120; 2 · 0,5 · 100 y 0,004 · 100²; 3 − 1; invertido; 200 · 0,65/0,52; nivel 3: 2 · 2/4 y
  // 1 · 200; 300 − 240 y 2 · 0,75 · 60; 250/2 y 500/125 + 1; 2 · 0,8 · 50 y 64/80² · 0,8; pulsos que siguen igual.
  const EJEMPLOS_ESTACIONARIA = [
    { nivel: 1, titulo: 'La frecuencia fundamental',
      figura: fija(1, { textos: [{ x: 160, y: 22, t: 'L = 0,5 m', ancla: 'middle' }] }, { L: 0.5, v: 200 }),
      enunciado: ['Una cuerda fija de ', LL, ' = 0,5 m lleva ondas a ', V, ' = 200 m/s. ¿Cuál es su frecuencia fundamental, con un solo vientre?'],
      datos: [D.estac],
      solucion: [{ texto: 'Con un vientre, n = 1:', ecuacion: [F1, ' = ', frac('200', '2 · 0,5'), ' = ', cf('200 Hz')] }],
      respuesta: [F1, ' = ', cf('200 Hz')] },
    { nivel: 1, titulo: 'λ del modo 3',
      figura: fija(3, { regla: false, textos: [{ x: 160, y: 22, t: 'L = 1,2 m', ancla: 'middle' }] }, { L: 1.2, v: 120 }),
      enunciado: ['Una cuerda de ', LL, ' = 1,2 m vibra con tres vientres. ¿Cuánto mide la longitud de onda ', LAM, '?'],
      datos: [D.estac],
      solucion: [{ texto: 'Tres vientres son tres medias ondas en el largo de la cuerda:', ecuacion: [LAM, ' = ', frac('2 · 1,2', '3'), ' = ', cl('0,8 m')] }],
      respuesta: [LAM, ' = ', cl('0,8 m')] },
    { nivel: 1, titulo: 'Contar nodos',
      figura: fija(4),
      enunciado: ['Una cuerda fija vibra con cuatro vientres. ¿Cuántos nodos tiene, contando los dos extremos?'],
      datos: [D.nodos],
      solucion: [{ texto: 'Cada vientre queda entre dos nodos, y los extremos fijos también son nodos:', ecuacion: ['4 + 1 = ', neg('5 nodos')] }],
      respuesta: [neg('5 nodos')] },
    { nivel: 1, titulo: 'Otro modo',
      figura: fija(3),
      enunciado: ['La frecuencia fundamental de una cuerda es ', F1, ' = 110 Hz. ¿A qué frecuencia vibra con tres vientres?'],
      datos: [D.estac],
      solucion: [{ texto: 'Con n vientres, la frecuencia es n veces la fundamental:', ecuacion: [sub(FR, '3'), ' = 3 · 110 = ', cf('330 Hz')] }],
      respuesta: [sub(FR, '3'), ' = ', cf('330 Hz')] },
    { nivel: 1, titulo: 'Entre dos modos seguidos',
      figura: fija(3),
      enunciado: ['Una cuerda fija resuena a 300 Hz y a 400 Hz, y entre ellas no resuena a ninguna otra frecuencia. ¿Cuál es su frecuencia fundamental?'],
      datos: [D.estac],
      solucion: [{ texto: 'Dos modos seguidos son n · f₁ y (n + 1) · f₁: su diferencia es f₁.', ecuacion: [F1, ' = 400 − 300 = ', cf('100 Hz')] }],
      respuesta: [F1, ' = ', cf('100 Hz')] },
    { nivel: 2, titulo: 'Desde la figura',
      figura: fija(3, { textos: [{ x: 160, y: 22, t: 'L = 1,5 m;  120 Hz', ancla: 'middle' }] }, { L: 1.5, v: 120 }),
      enunciado: ['Una cuerda de ', LL, ' = 1,5 m vibra como en la figura, a 120 Hz. ¿Con qué rapidez ', V, ' corren las ondas por ella?'],
      datos: [D.estac, D.vlf],
      solucion: [
        { texto: 'En la figura hay tres vientres, tres medias ondas:', ecuacion: [LAM, ' = ', frac('2 · 1,5', '3'), ' = 1 m'] },
        { texto: 'Con la frecuencia:', ecuacion: [V, ' = 1 · 120 = ', cv('120 m/s')] },
      ],
      respuesta: [V, ' = ', cv('120 m/s')] },
    { nivel: 2, titulo: 'La tensión desde f₁',
      figura: fija(1, { textos: [{ x: 160, y: 22, t: 'L = 0,5 m;  μ = 0,004 kg/m', ancla: 'middle' }] }, { L: 0.5, v: 100 }),
      enunciado: ['Una cuerda de ', LL, ' = 0,5 m y 0,004 kg/m tiene una frecuencia fundamental de 100 Hz. ¿Con qué tensión F está tensa?'],
      datos: [D.estac, D.cuerda],
      solucion: [
        { texto: 'La rapidez sale de la fundamental:', ecuacion: [V, ' = 2 · ', LL, ' · ', F1, ' = 2 · 0,5 · 100 = 100 m/s'] },
        { texto: 'Y la tensión, de la cuerda:', ecuacion: ['F = μ · ', V, '² = 0,004 · 10 000 = ', neg('40 N')] },
      ],
      respuesta: ['F = ', neg('40 N')] },
    { nivel: 2, titulo: 'Dos pulsos que se cruzan',
      figura: cruce(3, -1, 1.2, 2.8, 0.8),
      enunciado: ['Por una soga van dos pulsos en sentidos opuestos: uno de 3 cm hacia arriba y otro de 1 cm hacia abajo. ¿Qué altura tiene la soga donde se juntan sus centros?'],
      datos: [D.super],
      solucion: [{ texto: 'Las alturas se suman con su signo, hacia arriba positivo:', ecuacion: ['3 + (−1) = ', neg('2 cm'), ', hacia arriba'] }],
      respuesta: [neg('2 cm'), ' hacia arriba'] },
    { nivel: 2, titulo: 'El rebote en el poste',
      figura: rebote({ perfiles: [{ puntos: perfil(x => M().pulso({ A: 2.5, ancho: 0.3, v: 1, x0: 2.6 }).y(x, 0), 4, 241) }], textos: [{ x: 160, y: 22, t: '¿cómo vuelve?', ancla: 'middle' }] }),
      enunciado: ['Un pulso hacia arriba corre por una soga atada a un poste. ¿Cómo vuelve después de llegar al poste?'],
      datos: ['El poste no se mueve: en ese extremo la soga queda siempre quieta'],
      solucion: [
        { texto: 'Al llegar, la soga jala el poste hacia arriba; el poste, que no se mueve, la jala hacia abajo.' },
        { texto: 'Por eso el pulso vuelve con la misma forma, pero invertido: hacia abajo.' },
      ],
      respuesta: [neg('Invertido'), ': vuelve hacia abajo'] },
    { nivel: 2, titulo: 'Acortar la cuerda',
      figura: fija(1, { textos: [{ x: 160, y: 22, t: '0,65 m → 0,52 m', ancla: 'middle', color: 'i' }] }, { L: 0.65, v: 260 }),
      enunciado: ['Una cuerda de ', LL, ' = 0,65 m tiene ', F1, ' = 200 Hz. Con la misma tensión, la pisas para que solo vibren 0,52 m. ¿Qué frecuencia fundamental tiene ahora?'],
      datos: [D.estac],
      solucion: [
        { texto: 'La rapidez no cambia, así que f₁ va con 1/L:', ecuacion: [F1, ' = 200 · ', frac('0,65', '0,52'), ' = ', cf('250 Hz')] },
      ],
      respuesta: [F1, ' = ', cf('250 Hz')] },
    // Nivel 3: correctas en A, B, C, D y E (una en cada letra en esta idea).
    { nivel: 3, titulo: 'Cuatro vientres en 2 m',
      figura: fija(4, { textos: [{ x: 160, y: 22, t: 'L = 2 m;  200 Hz', ancla: 'middle' }] }, { L: 2, v: 200 }),
      enunciado: ['Una cuerda de 2 m, fija en sus extremos, vibra con cuatro vientres a 200 Hz. ¿Con qué rapidez corren las ondas por ella?'],
      alternativas: ['200 m/s', '400 m/s', '100 m/s', '160 m/s', '50 m/s'],
      datos: [D.estac, D.vlf],
      solucion: [
        { texto: 'Cuatro vientres son cuatro medias ondas: λ = 2 · 2/4 = 1 m. Con la frecuencia:', ecuacion: [V, ' = 1 · 200 = ', cv('200 m/s')] },
        { texto: '400 m/s toma λ = L; 100 m/s toma λ = L/4; 160 m/s cuenta cinco nodos en vez de cuatro vientres; 50 m/s es f₁, no una rapidez.' },
      ],
      respuesta: [neg('A'), ', ', cv('200 m/s')] },
    { nivel: 3, titulo: 'Dos modos seguidos',
      enunciado: ['Una cuerda de 0,75 m, fija en sus extremos, resuena a 240 Hz y a 300 Hz, dos modos seguidos. ¿Con qué rapidez corren las ondas por ella?'],
      alternativas: ['360 m/s', '90 m/s', '45 m/s', '540 m/s', '180 m/s'],
      datos: [D.estac],
      solucion: [
        { texto: 'La diferencia entre modos seguidos es la fundamental: f₁ = 300 − 240 = 60 Hz. De f₁ = v/(2L):', ecuacion: [V, ' = 2 · 0,75 · 60 = ', cv('90 m/s')] },
        { texto: '360 m/s toma 240 Hz como fundamental; 45 m/s olvida el 2; 540 m/s suma las dos frecuencias; 180 m/s usa 4L, como en un tubo.' },
      ],
      respuesta: [neg('B'), ', ', cv('90 m/s')] },
    { nivel: 3, titulo: 'Nodos a 500 Hz',
      enunciado: ['Una cuerda de 1 m, fija en sus extremos, lleva ondas a 250 m/s. Si vibra a 500 Hz, ¿cuántos nodos tiene, contando los extremos?'],
      alternativas: ['4 nodos', '3 nodos', '5 nodos', '2 nodos', '6 nodos'],
      datos: [D.estac, D.nodos],
      solucion: [
        { texto: 'La fundamental es 250/(2 · 1) = 125 Hz, y 500 Hz es 4 veces eso: n = 4 vientres. Con los extremos:', ecuacion: ['4 + 1 = ', neg('5 nodos')] },
        { texto: '4 nodos cuenta los vientres; 3 nodos deja fuera los extremos; 2 nodos solo cuenta los extremos; 6 nodos suma dos extremos a los cuatro vientres.' },
      ],
      respuesta: [neg('C'), ', ', neg('5 nodos')] },
    { nivel: 3, titulo: 'La masa de la cuerda',
      enunciado: ['Una cuerda de 0,8 m está tensa con 64 N y su frecuencia fundamental es 50 Hz. ¿Cuál es la masa de la cuerda?'],
      alternativas: ['10 g', '2 g', '32 g', '8 g'],
      datos: [D.estac, D.cuerda, D.mu],
      solucion: [
        { texto: 'De f₁ = v/(2 · L) se despeja v = 2 · L · f₁ = 2 · 0,8 · 50 = 80 m/s. De v = √(F/μ) se despeja μ = F/v² = 64/6400 = 0,01 kg/m. La masa es μ por el largo:', ecuacion: ['m = 0,01 · 0,8 = 0,008 kg = ', neg('8 g')] },
        { texto: '10 g toma μ como si fuera la masa; 2 g usa 4L en vez de 2L; 32 g olvida el 2 de 2L.' },
      ],
      respuesta: [neg('D'), ', ', neg('8 g')] },
    { nivel: 3, titulo: 'Después del cruce',
      figura: cruce(2, -2, 1, 3, 0),
      enunciado: ['Por una soga van dos pulsos iguales en sentidos opuestos, uno hacia arriba y otro hacia abajo. Al cruzarse, la soga se ve plana un instante. ¿Qué pasa después?'],
      alternativas: ['Desaparecen: se anularon', 'Rebotan y regresan', 'Siguen dos pulsos de la mitad de alto', 'Queda un solo pulso del doble de alto', 'Cada pulso sigue igual que antes'],
      datos: [D.super],
      solucion: [
        { texto: 'La soga plana es solo la suma en ese instante: cada pulso sigue viajando con su energía y su forma, y al separarse aparecen otra vez los dos.' },
        { texto: 'La A y la B tratan a los pulsos como carritos que chocan; la C supone que perdieron energía; la D confunde el cruce con una suma que dura.' },
      ],
      respuesta: [neg('E'), ', cada pulso sigue igual'] },
  ];

  // Así se resuelve y Ahora tú: tres tipos (un modo, λ desde los vientres, la tensión desde f₁).
  function casoEstacionaria(tipo, r, resuelto) {
    if (tipo === 0) return Object.assign(elegir(() => {
      const L = r.de(resuelto ? [0.4, 0.8, 1.5] : [0.5, 0.6, 1, 1.2, 2]), v = r.de(resuelto ? [160, 240] : [100, 120, 200, 300]), n = r.ent(2, 4);
      const e = M().estacionaria({ L, v, n });
      return exacto(e.f, 1) && distintos(x => f(x, 1), e.f, e.errores.sinDos, e.errores.cuatroL, e.errores.cuentaNodos) && !(L === L5 && v === V5) && { L, v, n, fn: e.f, e };
    }), { tipo });
    if (tipo === 1) return Object.assign(elegir(() => {
      const L = r.de(resuelto ? [0.9, 1.8] : [0.6, 1.2, 1.5, 2.4]), n = r.ent(2, 5), lam = 2 * L / n;
      return exacto(lam, 2) && exacto(2 * L / (n + 1), 2) && distintos(x => f(x, 2), lam, L / n, 2 * L / (n + 1), 2 * L) && { L, n, lam };
    }), { tipo });
    return Object.assign(elegir(() => {
      const L = r.de(resuelto ? [0.4, 0.75] : [0.5, 0.6, 1]), f1 = r.de(resuelto ? [80, 150] : [50, 100, 200]), mu = r.de(resuelto ? [0.002, 0.005] : [0.001, 0.004, 0.01]);
      const v = 2 * L * f1, F = mu * v * v;
      return exacto(F, 2) && F >= 1 && distintos(x => f(x, 2), F, mu * (L * f1) ** 2, mu * v, v * v) && { L, f1, mu, v, F };
    }), { tipo });
  }
  const estacionarias = {
    id: 'ondas-estacionarias',
    titulo: 'Ondas estacionarias',
    pregunta: '¿Por qué una cuerda fija solo vibra fuerte con ciertas frecuencias?',
    temas: ['Reflexión y ondas estacionarias'],
    pieza: 'fis-cuerda',
    aprendizaje: 'La onda se refleja en los extremos y se superpone consigo misma; solo caben medias ondas enteras: L = n · λ/2 y fₙ = n · f₁.',
    actividad: 'Cambiar la frecuencia de un vibrador y contar vientres y nodos.',
    lee: {
      tarjetas: [
        { titulo: 'Ondas que van y vuelven', texto: 'Cuando una onda llega a un extremo fijo de la cuerda, rebota y vuelve invertida: es la reflexión. La onda que va y la que vuelve pasan por los mismos puntos al mismo tiempo.',
          dibujo: rebote({ textos: [{ x: 8, y: 22, t: 'llega (lleno);  vuelve (punteado)' }] }) },
        { titulo: 'Las alturas se suman', texto: 'Donde dos ondas se cruzan, sus alturas se suman con su signo: es la superposición. Con la frecuencia justa, la suma forma una onda que no avanza, con puntos que siempre están quietos.' },
        { titulo: 'Qué mirar al jugar', texto: 'Sube la frecuencia del vibrador poco a poco. Cuenta los vientres, las zonas que más se mueven, y los nodos, los puntos quietos.' },
      ],
    },
    ejemplos: EJEMPLOS_ESTACIONARIA,
    juega: {
      pieza: 'fis-cuerda',
      consigna: 'Un vibrador mueve una cuerda de guitarra fija en sus dos extremos. Cambia su frecuencia y mira cuándo la cuerda vibra fuerte.',
      mision: {
        texto: 'Haz que la cuerda vibre con tres vientres: tres zonas que se mueven mucho.',
        // Una sola manera en la grilla de 50 Hz: f = 300 Hz = 3 · f₁ (f₁ = 120/(2 · 0,6) = 100 Hz).
        logrado: val => Math.abs(val.f - 300) < 1e-9,
        bien: 'Listo: a 300 Hz caben tres medias ondas en la cuerda.',
        pista: 'Cada vientre más pide la misma subida de frecuencia.',
      },
      voz: '¿Vibra fuerte con cualquier frecuencia, o solo con algunas?',
      leyenda: [
        { s: FR, t: 'frecuencia del vibrador' },
        { s: LL, t: 'largo de la cuerda entre los soportes' },
        { s: 'n', t: 'número de vientres: zonas que más se mueven' },
      ],
      controles: [{ id: 'f', etiqueta: 'Frecuencia, f', color: 'c-h', min: 50, max: 400, paso: 50, inicio: 50, unidad: 'Hz', decimales: 0 }],
      dibujo: val => { const n = val.f / f1De(L5, V5); return fija(Number.isInteger(n) ? n : 0, { textos: [{ x: 8, y: 22, t: 'vibrador' }, { x: 312, y: 22, t: 'L = 0,6 m', ancla: 'end' }] }); },
      // La lectura enuncia la relación: fₙ = n · v/(2L), o dice que no cabe un número entero de vientres.
      lectura: val => { const n = val.f / f1De(L5, V5); return Number.isInteger(n) ? [`n = ${n}: `, FN, ` = ${n} · 120 / (2 · 0,6) = ${val.f}\u00a0Hz`] : [FR, ` = ${val.f}\u00a0Hz: no cabe un número entero de vientres`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'La cuerda vibra con un vientre a 100 Hz. Si se tensa con el cuádruple de fuerza, ¿a qué frecuencia vibra con un vientre?',
      datos: ['Con un vientre vibra a 100 Hz', 'La tensión pasa a ser cuatro veces la de antes', 'La cuerda y su largo no cambian'],
      opciones: [
        { id: 'c', texto: '200 Hz', correcta: true },
        { id: 'igual', texto: '100 Hz', error: 'OND-LAMBDA',
          siFuera: 'Con un vientre, λ sigue siendo 2L. Pero la onda corre más rápido, y con la misma λ la frecuencia sube.' },
        { id: 'cuatro', texto: '400 Hz', error: 'OND-SIN-RAIZ',
          siFuera: 'Que suba está bien, pero la rapidez va con la raíz de la tensión: cuatro veces F duplica v, no la cuadruplica.' },
        { id: 'baja', texto: '50 Hz', error: 'ON8',
          siFuera: 'Más tensión no frena la onda: la acelera, y con la misma λ la frecuencia sube.' },
      ],
      dibujo: fija(1, { textos: [{ x: 8, y: 22, t: 'antes: 100 Hz' }, { x: 312, y: 22, t: 'F cuatro veces: ¿f?', ancla: 'end' }] }),
      revelar: fija(1, { textos: [{ x: 8, y: 22, t: 'antes: 100 Hz' }, { x: 312, y: 22, t: 'ahora: 200 Hz', ancla: 'end', color: 'h' }] }),
      coincide: 'Coincide: cuatro veces F duplica v; con un vientre λ sigue en 1,2 m, y la frecuencia sube al doble.',
    },
    mira: {
      haz: ['Cruza dos pulsos', 'Fija los dos extremos', 'Sube a 300 Hz', 'Cuenta los nodos'],
      pieza: 'fis-cuerda',
      datos: { pasos: [
        rebote({ textos: [{ x: 8, y: 22, t: 'llega (lleno);  vuelve (punteado)' }] }).datos,
        cruce(3, -1, 1.2, 2.8, 0.8, { textos: [{ x: 8, y: 22, t: '3 cm + (−1 cm) = 2 cm' }] }).datos,
        fija(1, { textos: [{ x: 8, y: 22, t: '1 vientre, 100 Hz' }] }).datos,
        fija(3, { textos: [{ x: 8, y: 22, t: '3 vientres, 300 Hz' }] }).datos,
        fija(3, { textos: [{ x: 8, y: 22, t: '4 nodos y 3 vientres' }] }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Un pulso que llega a un extremo fijo vuelve invertido: la soga jala el poste hacia arriba, y el poste la jala de vuelta hacia abajo.' },
        { estado: { paso: 1 }, texto: 'Si dos pulsos pasan por el mismo punto, sus alturas se suman con su signo. Después de cruzarse, cada uno sigue igual que antes.' },
        { estado: { paso: 2 }, texto: 'En la cuerda fija, la onda que va y la que vuelve forman una onda estacionaria. Con un vientre cabe media onda: λ = 2L = 1,2 m.', ecuacion: [F1, ' = ', frac(V, LAM), ' = ', frac('120', '1,2'), ' = 100 Hz'] },
        { estado: { paso: 3 }, texto: 'Con tres vientres caben tres medias ondas: λ es la tercera parte, y la frecuencia, el triple.', ecuacion: [LAM, ' = ', frac('2 · 0,6', '3'), ' = 0,4 m', '   ;   ', sub(FR, '3'), ' = ', frac('120', '0,4'), ' = 300 Hz'] },
        { estado: { paso: 4 }, texto: 'Los extremos siempre son nodos. Con n vientres hay n + 1 nodos, y la cuerda solo resuena a n veces la fundamental.', ecuacion: [FN, ' = n · ', F1] },
      ],
    },
    regla: {
      texto: 'Una onda que llega a un extremo fijo vuelve invertida, y las dos se superponen: sus alturas se suman. La cuerda fija solo resuena, vibra fuerte, si en ella cabe un número entero de medias ondas. Los puntos quietos son nodos. Con n vientres, L = n · λ/2, y la frecuencia es n veces la fundamental, la de un vientre.',
      ecuacion: [LL, ' = n · ', frac(LAM, '2'), '   ;   ', FN, ' = n · ', V, ' / (2 · ', LL, ')'],
      condicion: 'los dos extremos de la cuerda están fijos y la cuerda es pareja, con la misma tensión y masa por metro en todo su largo.',
      voz: 'Solo cabe un número entero de medias ondas: por eso cada cuerda tiene sus notas.',
      dibujo: fija(3, { textos: [{ x: 8, y: 22, t: 'n = 3:  L = 3 · λ/2' }] }),
    },
    mundo: {
      hecho: 'A menos largo de cuerda, más frecuencia',
      parrafos: [
        'En el siglo XVII, Galileo y el fraile Marin Mersenne estudiaron cuerdas que vibran. Encontraron que, con la misma cuerda y la misma tensión, la frecuencia es inversamente proporcional al largo: a menos largo, más frecuencia.',
        'La regla de esta idea lo explica: si se pisa una cuerda para que vibre solo una parte, la onda corre igual de rápido, pero la media onda tiene que caber en un largo menor, y la cuerda vibra más veces por segundo.',
      ],
      pregunta: {
        texto: 'Una cuerda suena a 110 Hz. Si la pisas de modo que vibre solo la tercera parte de su largo, con la misma tensión, ¿a qué frecuencia suena?',
        opciones: [
          { id: 'c', texto: '330 Hz', correcta: true },
          { id: 'baja', texto: 'Unos 37 Hz', error: 'OND-LARGO-INV',
            siFuera: 'Más corta no suena más grave: con la tercera parte del largo, la media onda es más corta y la frecuencia sube, no baja a 110/3.' },
          { id: 'igual', texto: '110 Hz', error: 'OND-LAMBDA',
            siFuera: 'La rapidez es la misma, pero λ se acortó a la tercera parte. Con 110 Hz, la cuerda corta no tendría su media onda.' },
          { id: 'cuatro', texto: '990 Hz', error: 'OND-CUADRADO',
            siFuera: 'Que suba está bien, pero va con 1/L, no con 1/L²: la tercera parte del largo triplica la frecuencia, y 990 Hz la multiplica por 9.' },
        ],
        porque: 'f₁ = v/(2L): con la misma v y la tercera parte de L, la frecuencia se triplica: 3 · 110 = 330 Hz.',
      },
      fuente: 'MacTutor (Universidad de St Andrews): biografía de Marin Mersenne, y Archibald, «Mathematics and Music» (Galileo).',
    },
    resuelve: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm + 900), q = casoEstacionaria(sm % 3, r, true);
        if (q.tipo === 0) return {
          enunciado: ['Una cuerda fija de ', LL, ` = ${m_(q.L)} lleva ondas a `, V, ` = ${q.v} m/s. ¿A qué frecuencia vibra con ${q.n} vientres?`],
          datos: [D.estac],
          dibujo: fija(q.n, { textos: [{ x: 160, y: 22, t: `L = ${m_(q.L)}`, ancla: 'middle' }] }, { L: q.L, v: q.v }),
          pasos: [
            { tipo: 'pide', texto: `Piden la frecuencia con que la cuerda vibra con ${q.n} vientres.` },
            { tipo: 'datos', texto: `El largo, ${m_(q.L)}; la rapidez, ${q.v} m/s; y n = ${q.n}.` },
            { tipo: 'regla', texto: 'En la cuerda fija caben n medias ondas, y la frecuencia es n veces la fundamental.', ecuacion: [FN, ' = n · ', V, ' / (2 · ', LL, ')'] },
            { tipo: 'cuentas', texto: 'Primero la fundamental y después el modo:', ecuacion: [F1, ` = ${q.v} / (2 · ${f(q.L)}) = ${f(q.fn / q.n, 1)} Hz`, '   ;   ', FN, ` = ${q.n} · ${f(q.fn / q.n, 1)} = `, cf(`${f(q.fn, 1)} Hz`)] },
            { tipo: 'sentido', texto: `Con ${q.n} vientres, la cuerda tiene ${q.n + 1} nodos, contando los extremos.` },
          ],
          respuesta: [FN, ' = ', cf(`${f(q.fn, 1)} Hz`)],
        };
        if (q.tipo === 1) return {
          enunciado: ['Una cuerda de ', LL, ` = ${m_(q.L)} vibra con ${q.n} vientres. ¿Cuánto mide la longitud de onda `, LAM, '?'],
          datos: [D.estac],
          dibujo: fija(q.n, { textos: [{ x: 160, y: 22, t: `L = ${m_(q.L)}`, ancla: 'middle' }] }, { L: q.L, v: 100 }),
          pasos: [
            { tipo: 'pide', texto: ['Piden la longitud de onda ', LAM, ' de la onda estacionaria.'] },
            { tipo: 'datos', texto: `El largo, ${m_(q.L)}, y el número de vientres, ${q.n}.` },
            { tipo: 'regla', texto: 'Cada vientre es media onda, así que el largo es n medias ondas.', ecuacion: [LL, ' = n · ', frac(LAM, '2')] },
            { tipo: 'cuentas', texto: 'Se despeja λ:', ecuacion: [LAM, ` = 2 · ${f(q.L)} / ${q.n} = `, cl(`${f(q.lam)} m`)] },
            { tipo: 'sentido', texto: `Comprobación: ${q.n} medias ondas de ${f(q.lam / 2)} m llenan los ${m_(q.L)}.` },
          ],
          respuesta: [LAM, ' = ', cl(`${f(q.lam)} m`)],
        };
        return {
          enunciado: ['Una cuerda de ', LL, ` = ${m_(q.L)} y ${f(q.mu, 3)} kg/m tiene una frecuencia fundamental de ${q.f1} Hz. ¿Con qué tensión F está tensa?`],
          datos: [D.estac, D.cuerda],
          dibujo: fija(1, { textos: [{ x: 160, y: 22, t: `f₁ = ${q.f1} Hz`, ancla: 'middle', color: 'h' }] }, { L: q.L, v: q.v }),
          pasos: [
            { tipo: 'pide', texto: 'Piden la tensión F de la cuerda.' },
            { tipo: 'datos', texto: `El largo, ${m_(q.L)}; la masa por metro, ${f(q.mu, 3)} kg/m; y la fundamental, ${q.f1} Hz.` },
            { tipo: 'regla', texto: 'La fundamental da la rapidez, y la rapidez da la tensión.', ecuacion: [V, ' = 2 · ', LL, ' · ', F1, '   ;   F = μ · ', V, '²'] },
            { tipo: 'cuentas', texto: 'Con los números:', ecuacion: [V, ` = 2 · ${f(q.L)} · ${q.f1} = ${f(q.v)} m/s`, '   ;   ', `F = ${f(q.mu, 3)} · ${f(q.v)}² = `, neg(`${f(q.F, 2)} N`)] },
            { tipo: 'sentido', texto: 'Una cuerda más tensa tendría una fundamental más alta: así se afina una guitarra.' },
          ],
          respuesta: ['F = ', neg(`${f(q.F, 2)} N`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm), q = casoEstacionaria((sm + 1) % 3, r, false);
        const hz = x => `${f(x, 1)} Hz`, mm = x => `${f(x, 2)} m`, nn = x => `${f(x, 2)} N`;
        if (q.tipo === 0) return {
          pregunta: ['Una cuerda fija de ', LL, ` = ${m_(q.L)} lleva ondas a `, V, ` = ${q.v} m/s. ¿A qué frecuencia vibra con ${q.n} vientres?`],
          datos: [D.estac],
          opciones: opciones(q.fn, [
            { id: 'sindos', valor: q.e.errores.sinDos, error: 'OND-SIN-DOS', siFuera: t => `Multiplicar por n está bien, pero cada vientre es media onda: falta el 2 de 2L. Sin él sale ${t}.` },
            { id: 'tubo', valor: q.e.errores.cuatroL, error: 'OND-CUATRO-L', siFuera: t => `4L es de un tubo cerrado. La cuerda fija en los dos extremos va con 2L; con 4L sale ${t}.` },
            { id: 'nodos', valor: q.e.errores.cuentaNodos, error: 'OND-NODOS', siFuera: t => `La fórmula está bien, pero n cuenta vientres, no nodos. Con n + 1 sale ${t}.` },
          ], hz),
          solucion: { texto: 'n veces la fundamental:', ecuacion: [FN, ` = ${q.n} · ${q.v} / (2 · ${f(q.L)}) = `, cf(hz(q.fn))] },
        };
        if (q.tipo === 1) return {
          pregunta: ['Una cuerda de ', LL, ` = ${m_(q.L)} vibra con ${q.n} vientres. ¿Cuánto mide la longitud de onda `, LAM, '?'],
          datos: [D.estac],
          dibujo: fija(q.n, {}, { L: q.L, v: 100 }),
          opciones: opciones(q.lam, [
            { id: 'sindos', valor: q.L / q.n, error: 'OND-SIN-DOS', siFuera: t => `Repartir el largo entre los vientres está bien, pero cada vientre es media onda. Sin el 2 sale ${t}.` },
            { id: 'nodos', valor: 2 * q.L / (q.n + 1), error: 'OND-NODOS', siFuera: t => `La fórmula está bien, pero n cuenta vientres, no nodos. Con n + 1 sale ${t}.` },
            { id: 'fund', valor: 2 * q.L, error: 'OND-FUNDAMENTAL', siFuera: t => `${t} es la λ de la cuerda con un solo vientre. Con ${q.n} vientres caben más medias ondas.` },
          ], mm),
          solucion: { texto: 'El largo son n medias ondas:', ecuacion: [LAM, ` = 2 · ${f(q.L)} / ${q.n} = `, cl(mm(q.lam))] },
        };
        return {
          pregunta: ['Una cuerda de ', LL, ` = ${m_(q.L)} y ${f(q.mu, 3)} kg/m tiene una frecuencia fundamental de ${q.f1} Hz. ¿Con qué tensión F está tensa?`],
          datos: [D.estac, D.cuerda],
          opciones: opciones(q.F, [
            { id: 'sindos', valor: q.mu * (q.L * q.f1) ** 2, error: 'OND-SIN-DOS', siFuera: t => `F = μ · v² está bien, pero v = 2L · f₁: falta el 2. Sin él sale ${t}.` },
            { id: 'sincuad', valor: q.mu * q.v, error: 'OND-SIN-CUADRADO', siFuera: t => `La rapidez está bien, pero va al cuadrado en F = μ · v². Sin elevarla sale ${t}.` },
            { id: 'sinmu', valor: q.v * q.v, error: 'OND-SIN-MU', siFuera: t => `v² está bien, pero falta multiplicar por μ. Sin ella sale ${t}.` },
          ], nn),
          solucion: { texto: 'La rapidez desde la fundamental, y la tensión desde la rapidez:', ecuacion: [V, ` = 2 · ${f(q.L)} · ${q.f1} = ${f(q.v)} m/s`, '   ;   ', `F = ${f(q.mu, 3)} · ${f(q.v)}² = `, neg(nn(q.F))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 6: intensidad y decibeles. Un parlante pequeño que suena igual hacia todos lados y una persona con un sonómetro
  // a la distancia r; a 1 m mide 80 dB (I = 10⁻⁴ W/m²). Motor: nivel, intensidad, sumarNiveles y distancia.
  // Cambia: la distancia · Permanece: el parlante · Se reserva: encender otro parlante igual (Predice, la de 0.2.0).
  // =====================================================================================================================
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const diez = e => `10${String(e).split('').map(ch => SUP[ch]).join('')}`;
  const B1 = 80;
  const nivelEn = r => M().distancia({ beta: B1, r1: 1, r2: r }).beta2;
  const parl = (r, extra = {}, o = {}) => ({ pieza: 'fis-cuerda', estado: {}, datos: Object.assign({ escena: 'parlante', rmax: o.rmax || 10, r, frentes: 4,
    textoR: o.sinR ? undefined : `r = ${f(r)} m`, cota: !o.sinR, colorR: 'i', sonometro: o.sin ? undefined : `${f(o.beta !== undefined ? o.beta : nivelEn(r), 0)} dB`, colorS: 'f' }, extra) });

  // Ejemplos de la idea 6. Cuentas rehechas aparte (scratchpad e18/ondas/cuentas.js): 10 · log 10⁶; 10⁻¹² · 10⁹; +10 dB;
  // 0,4π/(4π · 4); 0,08 · (3/6)²; 70 + 3; 75 + 10; 10⁻⁴ · 4π · 25; 60 − 60 dB a 1000 m; 80 − 20; nivel 3: 70 + 10 log N = 80;
  // 10⁻¹² · 10⁴; 80 − 6; 10⁻² · 4π · 4; 60 + 6 (doble amplitud).
  const EJEMPLOS_SONIDO = [
    { nivel: 1, titulo: 'De intensidad a decibeles',
      figura: parl(3, {}, { sin: true, sinR: true }),
      enunciado: ['A una persona le llega un sonido con ', II, `\u00a0=\u00a0${diez(-6)} W/m². ¿Cuál es su nivel de intensidad `, BB, '?'],
      datos: [D.beta],
      solucion: [{ texto: 'Se compara con el umbral y se toma el logaritmo:', ecuacion: [BB, ' = 10 · log', frac(diez(-6), diez(-12)), ` = 10 · log ${diez(6)}\u00a0=\u00a0`, cb('60 dB')] }],
      respuesta: [BB, ' = ', cb('60 dB')] },
    { nivel: 1, titulo: 'De decibeles a intensidad',
      figura: parl(3, {}, { sin: true, sinR: true }),
      enunciado: ['Un taladro se oye con ', BB, ' = 90 dB. ¿Qué intensidad ', II, ' llega al oído?'],
      datos: [D.beta, D.inv],
      solucion: [{ texto: '90 = 10 · log(I/I₀) da log(I/I₀) = 9: el sonido tiene 10⁹ veces la intensidad del umbral.', ecuacion: [II, ' = ', I0, ` · ${diez(9)} = `, cI(`${diez(-3)} W/m²`)] }],
      respuesta: [II, ' = ', cI(`${diez(-3)} W/m²`)] },
    { nivel: 1, titulo: 'Diez veces más intenso',
      figura: parl(3, {}, { sin: true, sinR: true }),
      enunciado: ['Un sonido pasa a tener diez veces su intensidad. ¿Cuántos decibeles sube su nivel ', BB, '?'],
      datos: [D.beta, D.log],
      solucion: [{ texto: 'Multiplicar la intensidad por 10 suma 10 · log 10 al nivel:', ecuacion: ['10 · log 10 = ', cb('10 dB')] }],
      respuesta: ['Sube ', cb('10 dB')] },
    { nivel: 1, titulo: 'La esfera de energía',
      figura: parl(2, {}, { sin: true }),
      enunciado: ['Una fuente pequeña emite 0,4π W de sonido, igual hacia todos lados. ¿Qué intensidad ', II, ' llega a ', RR, ' = 2 m?'],
      datos: [D.I],
      solucion: [{ texto: 'La potencia se reparte en una esfera de radio 2 m:', ecuacion: [II, ' = ', frac('0,4π', '4π · 2²'), ' = ', frac('0,4', '16'), ' = ', cI('0,025 W/m²')] }],
      respuesta: [II, ' = ', cI('0,025 W/m²')] },
    { nivel: 1, titulo: 'El doble de lejos',
      figura: parl(6, {}, { sin: true }),
      enunciado: ['A 3 m de un parlante llegan 0,08 W/m². ¿Qué intensidad ', II, ' llega a 6 m?'],
      datos: [D.I],
      solucion: [{ texto: 'La intensidad va con 1/r²: al doble de distancia, la cuarta parte.', ecuacion: [II, ' = ', frac('0,08', '4'), ' = ', cI('0,02 W/m²')] }],
      respuesta: [II, ' = ', cI('0,02 W/m²')] },
    { nivel: 2, titulo: 'Dos máquinas iguales',
      figura: parl(5, {}, { beta: 70, sinR: true }),
      enunciado: ['Una máquina se oye con 70 dB. A su lado se enciende otra igual, con un ruido distinto. ¿Qué nivel ', BB, ' se oye con las dos?'],
      datos: [D.beta, D.suma, D.log],
      solucion: [
        { texto: 'Con dos, la intensidad se duplica; el nivel sube 10 · log 2:', ecuacion: [BB, ' = 70 + 10 · log 2 ≈ 70 + 3 = ', cb('73 dB')] },
      ],
      respuesta: [BB, ' ≈ ', cb('73 dB')] },
    { nivel: 2, titulo: 'Diez parlantes',
      figura: parl(5, {}, { beta: 75, sinR: true }),
      enunciado: ['Un parlante se oye con 75 dB. ¿Qué nivel ', BB, ' se oye con diez parlantes iguales, cada uno con un ruido distinto?'],
      datos: [D.beta, D.suma],
      solucion: [{ texto: 'Diez veces la intensidad suman 10 · log 10 = 10 dB:', ecuacion: [BB, ' = 75 + 10 = ', cb('85 dB')] }],
      respuesta: [BB, ' = ', cb('85 dB')] },
    { nivel: 2, titulo: 'La potencia del parlante',
      figura: parl(5, {}, { rmax: 10, beta: 80 }),
      enunciado: ['A ', RR, ' = 5 m de un parlante, que suena igual hacia todos lados, el sonómetro marca 80 dB. ¿Qué potencia P emite?'],
      datos: [D.beta, D.inv, D.I],
      solucion: [
        { texto: 'Primero la intensidad: 80 = 10 · log(I/I₀) da log(I/I₀) = 8, así que I es 10⁸ veces el umbral.', ecuacion: [II, ' = ', I0, ` · ${diez(8)} = ${diez(-4)} W/m²`] },
        { texto: 'La potencia es la intensidad por el área de la esfera:', ecuacion: [`P = ${diez(-4)} · 4π · 5² = `, neg('0,01π W'), ' ≈ 0,031 W'] },
      ],
      respuesta: ['P = ', neg('0,01π W'), ' ≈ 0,031 W'] },
    { nivel: 2, titulo: 'Hasta dónde se oye',
      figura: parl(1, {}, { beta: 60 }),
      enunciado: ['A 1 m de un parlante, el nivel es 60 dB. Si no hay obstáculos ni pérdidas, ¿a qué distancia baja hasta el umbral, 0 dB?'],
      datos: [D.beta, D.I],
      solucion: [
        { texto: 'Bajar 60 dB es dividir la intensidad entre 10⁶. Como I va con 1/r², la distancia crece √10⁶ = 1000 veces:', ecuacion: [RR, ' = 1 · 1000 = ', cy('1000 m')] },
      ],
      respuesta: [RR, ' = ', cy('1000 m'), ', un kilómetro'] },
    { nivel: 2, titulo: 'Diez veces más lejos',
      figura: parl(2, {}, { beta: 80 }),
      enunciado: ['A 2 m de un parlante, el nivel es 80 dB. ¿Qué nivel ', BB, ' llega a 20 m?'],
      datos: [D.beta, D.I],
      solucion: [{ texto: 'Diez veces la distancia es cien veces menos intensidad: el nivel baja 10 · log 100 = 20 dB.', ecuacion: [BB, ' = 80 − 20 = ', cb('60 dB')] }],
      respuesta: [BB, ' = ', cb('60 dB')] },
    // Nivel 3: correctas en A, B, C, D y E (una en cada letra en esta idea).
    { nivel: 3, titulo: 'El límite del taller',
      enunciado: ['En un taller, cada máquina se oye con 70 dB, y cada una suena con un ruido distinto. Si el nivel no debe pasar de 80 dB, ¿cuántas máquinas se pueden encender a la vez?'],
      alternativas: ['10', '2', '8', '100'],
      datos: [D.beta, D.suma],
      solucion: [
        { texto: 'Cada máquina da 10⁻⁵ W/m², y el límite de 80 dB es 10⁻⁴ W/m². Caben:', ecuacion: ['N = ', frac(diez(-4), diez(-5)), ' = ', neg('10 máquinas')] },
        { texto: 'La B cree que 10 dB más es el doble de intensidad, y es diez veces; la C divide 80 entre 10; la D toma 20 dB de diferencia, cien veces la intensidad.' },
      ],
      respuesta: [neg('A'), ', ', neg('10 máquinas')] },
    { nivel: 3, titulo: 'Una biblioteca',
      enunciado: ['En una biblioteca, el nivel es 40 dB. ¿Qué intensidad sonora llega al oído?'],
      alternativas: [`4 · ${diez(-11)} W/m²`, `${diez(-8)} W/m²`, `${diez(-4)} W/m²`, `${diez(-16)} W/m²`],
      datos: [D.beta, D.inv],
      solucion: [
        { texto: '40 = 10 · log(I/I₀) da log(I/I₀) = 4: la intensidad es 10⁴ veces el umbral.', ecuacion: [II, ' = ', I0, ` · ${diez(4)} = `, cI(`${diez(-8)} W/m²`)] },
        { texto: 'La A multiplica 40 por el umbral, sin la potencia de 10; la C usa 10⁻⁴, el exponente sin el umbral; la D divide en vez de multiplicar.' },
      ],
      respuesta: [neg('B'), ', ', cI(`${diez(-8)} W/m²`)] },
    { nivel: 3, titulo: 'Al doble de distancia',
      enunciado: ['A 10 m de una fuente pequeña, el nivel es 80 dB. ¿Qué nivel llega a 20 m?'],
      alternativas: ['40 dB', '77 dB', '74 dB', '80 dB', '60 dB'],
      datos: [D.beta, D.I, D.log],
      solucion: [
        { texto: 'Al doble de distancia llega la cuarta parte de la intensidad: el nivel baja 10 · log 4 = 20 · log 2 ≈ 6 dB.', ecuacion: [BB, ' ≈ 80 − 6 = ', cb('74 dB')] },
        { texto: 'La A divide los decibeles entre 2; la B usa 1/r en vez de 1/r²; la D cree que el nivel no cambia; la E toma 20 dB, como si la distancia fuera diez veces.' },
      ],
      respuesta: [neg('C'), ', ', cb('74 dB')] },
    { nivel: 3, titulo: 'La potencia de una bocina',
      enunciado: ['A 2 m de una bocina, que suena igual hacia todos lados, el nivel es 100 dB. ¿Qué potencia emite?'],
      alternativas: ['0,04π W', '0,08π W', '0,01 W', '0,16π W', '0,16π · 10¹² W'],
      datos: [D.beta, D.inv, D.I],
      solucion: [
        { texto: '100 = 10 · log(I/I₀) da log(I/I₀) = 10: I es 10¹⁰ veces el umbral, 10⁻² W/m². Por el área de la esfera:', ecuacion: [`P = ${diez(-2)} · 4π · 2² = `, neg('0,16π W'), ' ≈ 0,50 W'] },
        { texto: 'La A olvida el 4 de 4π; la B usa 4π · r, sin el cuadrado; la C es la intensidad, sin el área; la E deja I = 10¹⁰ W/m², sin multiplicar por el umbral.' },
      ],
      respuesta: [neg('D'), ', ', neg('0,16π W')] },
    { nivel: 3, titulo: 'El doble de amplitud',
      enunciado: ['Un parlante se oye con 60 dB. Se sube el volumen hasta que la onda tiene el doble de amplitud. ¿Qué nivel se oye ahora?'],
      alternativas: ['120 dB', '63 dB', '80 dB', '60 dB', '66 dB'],
      datos: [D.beta, D.ampl, D.log],
      solucion: [
        { texto: 'La intensidad va con el cuadrado de la amplitud: doble amplitud, cuatro veces la intensidad. El nivel sube 10 · log 4 ≈ 6 dB.', ecuacion: [BB, ' ≈ 60 + 6 = ', cb('66 dB')] },
        { texto: 'La A duplica los decibeles; la B duplica la intensidad, no la cuadruplica; la C suma 20 dB, como si la intensidad fuera cien veces; la D cree que el nivel no cambia.' },
      ],
      respuesta: [neg('E'), ', ', cb('66 dB')] },
  ];

  // Así se resuelve y Ahora tú: tres tipos (de intensidad a decibeles, el nivel a otra distancia, varias fuentes iguales).
  function casoSonido(tipo, r, resuelto) {
    if (tipo === 0) return Object.assign(elegir(() => {
      const e = r.de(resuelto ? [-9, -5, -2] : [-10, -8, -7, -6, -4, -3]), b = M().nivel({ I: Math.pow(10, e) }).beta;
      return distintos(x => f(x, 0), b, e + 12, -10 * e, 20 * (e + 12)) && { e, b };
    }), { tipo });
    if (tipo === 1) return Object.assign(elegir(() => {
      const b1 = r.de(resuelto ? [70, 90] : [60, 80, 100]), r1 = r.de(resuelto ? [3, 5] : [1, 2, 4]), k = r.de([2, 10, 100]);
      const dd = M().distancia({ beta: b1, r1, r2: r1 * k }), b2 = dd.beta2Academia;
      return b2 > 0 && distintos(x => f(x, 0), b2, dd.errores.unoSobreR, dd.errores.mitadDecibeles, b1) && { b1, r1, r2: r1 * k, k, b2, dd };
    }), { tipo });
    return Object.assign(elegir(() => {
      const b = r.de(resuelto ? [55, 85] : [50, 60, 65, 70, 80]), N = r.de(resuelto ? [2, 100] : [4, 10, 1000]);
      const s = M().sumarNiveles({ niveles: Array(N).fill(b) }), bT = s.betaAcademia;
      return distintos(x => f(x, 0), bT, N * b, b, b + 20 * Math.log10(N)) && { b, N, bT };
    }), { tipo });
  }
  const sonido = {
    id: 'intensidad-decibeles',
    titulo: 'Intensidad y decibeles',
    pregunta: '¿Cómo se mide lo fuerte que llega un sonido?',
    temas: ['Energía transportada por una onda', 'Intensidad y nivel de intensidad sonora'],
    pieza: 'fis-cuerda',
    aprendizaje: 'La onda lleva energía: I = P/(4πr²) baja con el cuadrado de la distancia, y β = 10 · log(I/I₀) se mide en decibeles.',
    actividad: 'Alejarse de un parlante y leer el sonómetro.',
    lee: {
      tarjetas: [
        { titulo: 'La onda lleva energía', texto: ['El parlante empuja el aire, y esa energía viaja con la onda. La intensidad ', II, ' es la energía que cruza cada metro cuadrado en un segundo, en watts por metro cuadrado (W/m²).'],
          dibujo: parl(4, {}, { sin: true }) },
        { titulo: 'Una esfera que crece', texto: ['La energía de cada segundo, la potencia P, se reparte en una esfera de radio ', RR, ', que tiene un área de 4π · ', RR, '². Lejos, la esfera es más grande y a cada metro cuadrado le toca menos.'],
          ecuacion: [II, ' = ', frac('P', ['4π · ', RR, '²'])] },
        { titulo: 'Los decibeles', texto: ['El sonido más débil que se oye, el umbral, tiene 10⁻¹² W/m²; otros son millones de veces más intensos. Para no usar números tan distintos, el nivel ', BB, ' cuenta cuántas veces se multiplica por 10 la intensidad del umbral, y da 10 dB por cada vez.'],
          ecuacion: [BB, ' = 10 · log', frac(II, I0)] },
      ],
    },
    ejemplos: EJEMPLOS_SONIDO,
    juega: {
      pieza: 'fis-cuerda',
      consigna: 'El sonómetro marca 80 dB a 1 m del parlante. Aléjate y mira cómo bajan la intensidad y el nivel.',
      mision: {
        texto: 'Llega al lugar donde el sonómetro marca 60 dB.',
        // Una sola manera: r = 10 m (cien veces menos intensidad, 20 dB menos).
        logrado: val => Math.abs(val.r - 10) < 1e-9,
        bien: 'Listo: a 10 m llega cien veces menos intensidad, y bajan 20 dB.',
        pista: 'Bajar 20 dB es dividir la intensidad entre 100.',
      },
      voz: 'Al doble de distancia, ¿llega la mitad de intensidad o menos?',
      leyenda: [
        { s: RR, t: 'distancia al parlante' },
        { s: II, t: 'intensidad: energía por metro cuadrado' },
        { s: BB, t: 'nivel de intensidad, en decibeles' },
      ],
      controles: [{ id: 'r', etiqueta: 'Distancia, r', color: 'c-i', min: 1, max: 10, paso: 1, inicio: 1, unidad: 'm', decimales: 0 }],
      dibujo: val => parl(val.r),
      // La lectura enuncia la relación: I baja con r², y β con el logaritmo de I.
      // I a 1 m es 10⁻⁴ W/m² (Mira, paso 1); a la distancia r se divide entre r² (auditoría, 23 dic: se ve r², sin µW).
      lectura: val => { const I = M().intensidad({ beta: nivelEn(val.r) }).I, e = Math.floor(Math.log10(I) + 1e-9), m = I / 10 ** e;
        return [II, ' = 10⁻⁴ / ', RR, `² ${Math.abs(m * 100 - Math.round(m * 100)) < 1e-9 ? '=' : '≈'} ${Math.abs(m - 1) < 1e-9 ? '' : `${f(m, 2)} × `}${diez(e)}\u00a0W/m²;   `, BB, ` = ${f(nivelEn(val.r), 1)}\u00a0dB`]; },
      minimo: 3,
    },
    predice: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F08): los +3 dB valen para fuentes con sonidos distintos (no la misma señal) e igual intensidad donde estás.
      pregunta: 'Donde estás, un parlante da 60 dB de ruido. A su lado se enciende otro parlante igual, que suena con un ruido distinto y también te llega con 60 dB. ¿Qué nivel oyes ahora?',
      datos: ['Cada parlante, solo, te llega con 60 dB', 'Los dos ruidos son distintos: no suenan al mismo compás'],
      opciones: [
        { id: 'c', texto: 'Unos 63 dB', correcta: true },
        { id: 'suma', texto: '120 dB', error: 'SO-SUMA', siFuera: 'Lo que se duplica es la intensidad, la energía por segundo. Los dB miden su logaritmo.' },
        { id: 'igual', texto: '60 dB', error: 'SO-IGUAL', siFuera: 'Algo más fuerte sí suena: llega el doble de energía por segundo.' },
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-fisica.md, ficha F08): con la misma señal en fase la intensidad se cuadruplica (+6 dB); con ruidos distintos, se duplica.
        { id: 'seis', texto: '66 dB', error: 'SO-DOBLE', siFuera: '66 dB saldría si te acercaras a la mitad de la distancia, o si los dos dieran la misma señal y al mismo compás. Con ruidos distintos, la intensidad solo se duplica.' },
      ],
      // Auditoría (23 dic): se ven los dos parlantes, y 60 dB a 10 m es lo que da el parlante de Juega (80 dB a 1 m).
      dibujo: parl(10, { dos: true, sonometro: '¿β?', textos: [{ x: 160, y: 22, t: 'cada uno solo: 60 dB', ancla: 'middle' }] }),
      revelar: parl(10, { dos: true, sonometro: '≈ 63 dB', textos: [{ x: 160, y: 22, t: 'dos parlantes: el doble de I', ancla: 'middle' }] }, { beta: 63 }),
      coincide: 'Coincide: el doble de intensidad suma 10 · log 2 ≈ 3 dB.',
    },
    mira: {
      haz: ['Compárala con el umbral', 'Aléjate a 2 m', 'Aléjate a 10 m', 'Prende otro parlante'],
      pieza: 'fis-cuerda',
      datos: { pasos: [parl(1).datos, parl(1).datos, parl(2).datos, parl(10).datos, parl(10, { dos: true, sonometro: '≈ 63 dB' }, { beta: 63 }).datos] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Este parlante emite 0,0004π W. A 1 m, esa potencia se reparte en una esfera de área 4π · 1² = 4π m².', ecuacion: [II, ' = ', frac('0,0004π', '4π · 1²'), ` = ${diez(-4)} W/m²`] },
        { estado: { paso: 1 }, texto: 'El nivel compara esa intensidad con el umbral de audición: es 10⁸ veces más.', ecuacion: [BB, ' = 10 · log', frac(diez(-4), diez(-12)), ' = 10 · 8 = 80 dB'] },
        { estado: { paso: 2 }, texto: 'Al doble de distancia, la esfera tiene cuatro veces más área: llega la cuarta parte de la intensidad, y el nivel baja unos 6 dB.', ecuacion: ['10 · log 4 ≈ 6 dB'] },
        { estado: { paso: 3 }, texto: 'A 10 m llega cien veces menos intensidad. Cien es 10 · 10: el nivel baja 10 dB dos veces, 20 dB.', ecuacion: [BB, ' = 80 − 20 = 60 dB'] },
        { estado: { paso: 4 }, texto: 'Dos parlantes con ruidos distintos suman sus intensidades, no sus decibeles: el doble de intensidad son unos 3 dB más.', ecuacion: ['10 · log 2 ≈ 3 dB'] },
      ],
    },
    regla: {
      texto: 'La onda lleva energía. Una fuente pequeña de potencia P la reparte en una esfera, y la intensidad baja con el cuadrado de la distancia. El nivel en decibeles es 10 veces el logaritmo de I entre el umbral de audición I₀. Fuentes con ruidos distintos suman sus intensidades, y la intensidad va con el cuadrado de la amplitud.',
      ecuacion: [II, ' = ', frac('P', ['4π · ', RR, '²']), '   ;   ', BB, ' = 10 · log', frac(II, I0), '   ;   ', I0, ' = 10⁻¹² W/m²'],
      condicion: 'la fuente es pequeña, suena igual hacia todos lados y el aire no absorbe energía en el camino.',
      voz: 'Por cada vez que la intensidad se multiplica por 10, suben 10 dB.',
      dibujo: parl(10, { textos: [{ x: 160, y: 22, t: 'a 1 m: 80 dB;  a 10 m: 60 dB', ancla: 'middle' }] }),
    },
    mundo: {
      hecho: 'Tres decibeles más, la mitad del tiempo',
      parrafos: [
        'En Estados Unidos, el instituto de salud laboral NIOSH recomienda que un trabajador no pase más de ocho horas al día expuesto a 85 dBA, que son decibeles medidos con un ajuste que imita al oído. Pasar más tiempo ahí, o estar con un nivel más alto, puede dañar el oído.',
        'Cada 3 dB más, el tiempo permitido se reduce a la mitad: a 88 dBA, cuatro horas; a 91 dBA, dos horas. La razón está en la energía: 3 dB más son casi el doble de intensidad que llega al oído.',
      ],
      pregunta: {
        texto: 'Según esa regla, ¿cuánto tiempo al día se puede estar expuesto a 94 dBA?',
        opciones: [
          { id: 'c', texto: 'Una hora', correcta: true },
          { id: 'dos', texto: 'Dos horas', error: 'SO-PASOS',
            siFuera: 'Bajar a la mitad cada 3 dB está bien, pero de 85 a 94 dBA hay tres pasos de 3 dB, no dos: 8 → 4 → 2 → 1.' },
          { id: 'lineal', texto: 'Cinco horas', error: 'SO-LINEAL',
            siFuera: 'El tiempo no baja una hora por cada 3 dB: cada paso es el doble de energía, y el tiempo se reduce a la mitad.' },
          { id: 'ocho', texto: 'Ocho horas', error: 'SO-IGUAL',
            siFuera: 'Ocho horas es el límite de 85 dBA. Con más nivel llega más energía cada segundo, y el tiempo seguro es menor.' },
        ],
        porque: 'De 85 a 94 dBA hay tres pasos de 3 dB, y cada uno reduce el tiempo a la mitad: 8 → 4 → 2 → 1 hora.',
      },
      fuente: 'NIOSH (1998), Criteria for a Recommended Standard: Occupational Noise Exposure, publicación 98-126.',
    },
    resuelve: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm + 900), q = casoSonido(sm % 3, r, true);
        if (q.tipo === 0) return {
          enunciado: ['A una persona le llega un sonido con ', II, `\u00a0=\u00a0${diez(q.e)} W/m². ¿Cuál es su nivel de intensidad `, BB, '?'],
          datos: [D.beta],
          dibujo: parl(4, {}, { sin: true, sinR: true }),
          pasos: [
            { tipo: 'pide', texto: ['Piden el nivel de intensidad ', BB, ', en decibeles.'] },
            { tipo: 'datos', texto: `La intensidad que llega, ${diez(q.e)} W/m², y el umbral de audición, ${diez(-12)} W/m².` },
            { tipo: 'regla', texto: 'El nivel es 10 veces el logaritmo de cuántas veces cabe el umbral en la intensidad.', ecuacion: [BB, ' = 10 · log', frac(II, I0)] },
            { tipo: 'cuentas', texto: 'Se dividen las potencias de 10 restando los exponentes:', ecuacion: [BB, ' = 10 · log', frac(diez(q.e), diez(-12)), ` = 10 · log ${diez(q.e + 12)}\u00a0=\u00a0`, cb(`${f(q.b, 0)} dB`)] },
            { tipo: 'sentido', texto: `La intensidad es ${diez(q.e + 12)} veces la del umbral: 10 dB por cada factor de 10.` },
          ],
          respuesta: [BB, ' = ', cb(`${f(q.b, 0)} dB`)],
        };
        if (q.tipo === 1) {
          const baja = 20 * Math.log10(q.k), aprox = q.k === 2;
          return {
            enunciado: [`A ${m_(q.r1)} de una fuente pequeña, el nivel es ${q.b1} dB. ¿Qué nivel `, BB, ` llega a ${m_(q.r2)}?`],
            datos: aprox ? [D.beta, D.I, D.log] : [D.beta, D.I],
            dibujo: parl(q.r1, {}, { rmax: q.r1 * 1.25, beta: q.b1 }),
            pasos: [
              { tipo: 'pide', texto: ['Piden el nivel ', BB, ` a ${m_(q.r2)} de la fuente.`] },
              { tipo: 'datos', texto: `A ${m_(q.r1)} el nivel es ${q.b1} dB; la distancia se multiplica por ${q.k}.` },
              { tipo: 'regla', texto: 'La intensidad va con 1/r²: la distancia por k divide la intensidad entre k², y el nivel baja 10 · log k².', ecuacion: [II, ' = ', frac('P', ['4π · ', RR, '²'])] },
              { tipo: 'cuentas', texto: `La intensidad baja ${f(q.k * q.k, 0)} veces:`, ecuacion: [`10 · log ${f(q.k * q.k, 0)} ${aprox ? '≈' : '='} ${f(baja, 0)} dB`, '   ;   ', BB, ` ${aprox ? '≈' : '='} ${q.b1} − ${f(baja, 0)}\u00a0=\u00a0`, cb(`${f(q.b2, 0)} dB`)] },
              { tipo: 'sentido', texto: 'El nivel no baja en proporción a la distancia: baja con el logaritmo de la intensidad.' },
            ],
            respuesta: [BB, aprox ? ' ≈ ' : ' = ', cb(`${f(q.b2, 0)} dB`)],
          };
        }
        const aprox = q.N === 2;
        return {
          enunciado: [`Una máquina se oye con ${q.b} dB. ¿Qué nivel `, BB, ` se oye con ${q.N} máquinas iguales, cada una con un ruido distinto?`],
          datos: aprox ? [D.beta, D.suma, D.log] : [D.beta, D.suma],
          dibujo: parl(5, {}, { beta: q.b, sinR: true }),
          pasos: [
            { tipo: 'pide', texto: ['Piden el nivel ', BB, ` de las ${q.N} máquinas juntas.`] },
            { tipo: 'datos', texto: `Cada máquina sola se oye con ${q.b} dB.` },
            { tipo: 'regla', texto: 'Con ruidos distintos se suman las intensidades, no los decibeles: N veces la intensidad sube el nivel 10 · log N.', ecuacion: [BB, ' = ', sub(BB, '1'), ' + 10 · log N'] },
            { tipo: 'cuentas', texto: 'Con los números:', ecuacion: [BB, ` = ${q.b} + 10 · log ${q.N} ${aprox ? '≈' : '='} ${q.b} + ${f(q.bT - q.b, 0)}\u00a0=\u00a0`, cb(`${f(q.bT, 0)} dB`)] },
            { tipo: 'sentido', texto: `Sumar ${q.N} veces ${q.b} dB daría ${f(q.N * q.b, 0)} dB: un ruido imposible para unas pocas máquinas.` },
          ],
          respuesta: [BB, aprox ? ' ≈ ' : ' = ', cb(`${f(q.bT, 0)} dB`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-cuerda',
      generar(sm) {
        const r = azar(sm), q = casoSonido((sm + 1) % 3, r, false);
        const db = x => `${f(x, 0)} dB`;
        if (q.tipo === 0) return {
          pregunta: ['A una persona le llega un sonido con ', II, `\u00a0=\u00a0${diez(q.e)} W/m². ¿Cuál es su nivel de intensidad `, BB, '?'],
          datos: [D.beta],
          opciones: opciones(q.b, [
            { id: 'sindiez', valor: q.e + 12, error: 'SO-SIN-DIEZ', siFuera: t => `El logaritmo está bien, pero falta multiplicar por 10. Sin el 10 sale ${t}.` },
            { id: 'exp', valor: -10 * q.e, error: 'SO-SIN-UMBRAL', siFuera: t => `Hay que dividir entre el umbral, ${diez(-12)} W/m², antes del logaritmo. Sin él, y sin el signo del exponente, sale ${t}.` },
            { id: 'veinte', valor: 20 * (q.e + 12), error: 'SO-VEINTE', siFuera: t => `El nivel de intensidad va con 10 · log, no con 20 · log. Con 20 sale ${t}.` },
          ], db),
          solucion: { texto: '10 veces el logaritmo de I entre el umbral:', ecuacion: [BB, ` = 10 · log ${diez(q.e + 12)}\u00a0=\u00a0`, cb(db(q.b))] },
        };
        if (q.tipo === 1) return {
          pregunta: [`A ${m_(q.r1)} de una fuente pequeña, el nivel es ${q.b1} dB. ¿Qué nivel `, BB, ` llega a ${m_(q.r2)}?`],
          datos: q.k === 2 ? [D.beta, D.I, D.log] : [D.beta, D.I],
          opciones: opciones(q.b2, [
            { id: 'unor', valor: q.dd.errores.unoSobreR, error: 'SO-UNO-SOBRE-R', siFuera: t => `La intensidad no va con 1/r sino con 1/r². Con 1/r sale ${t}.` },
            { id: 'mitad', valor: q.dd.errores.mitadDecibeles, texto: `${f(q.dd.errores.mitadDecibeles, 1)} dB`, error: 'SO-PROPORCION', siFuera: t => `Los decibeles no se dividen entre ${q.k}: es la intensidad la que baja ${f(q.k * q.k, 0)} veces. Dividiendo los dB sale ${t}.` },
            { id: 'igual', valor: q.b1, error: 'SO-IGUAL', siFuera: t => `Lejos llega menos energía por metro cuadrado: ${t} no cambia con la distancia, y el nivel sí cambia.` },
          ], db),
          solucion: { texto: `La intensidad baja ${f(q.k * q.k, 0)} veces, y el nivel baja 10 · log ${f(q.k * q.k, 0)}:`, ecuacion: [BB, ` ${q.k === 2 ? '≈' : '='} ${q.b1} − ${f(q.b1 - q.b2, 0)}\u00a0=\u00a0`, cb(db(q.b2))] },
        };
        // Con N = 2 o 4 hace falta log 2 ≈ 0,3 (va en Datos) y la respuesta es aproximada (segunda auditoría, 23 dic).
        const exactoN = q.N !== 2 && q.N !== 4;
        return {
          pregunta: [`Una máquina se oye con ${q.b} dB. ¿Qué nivel `, BB, ` se oye con ${q.N} máquinas iguales, cada una con un ruido distinto?`],
          datos: exactoN ? [D.beta, D.suma] : [D.beta, D.suma, D.log],
          opciones: opciones(q.bT, [
            { id: 'suma', valor: q.N * q.b, error: 'SO-SUMA', siFuera: t => `Se suman las intensidades, no los decibeles. Sumando los dB sale ${t}.` },
            { id: 'igual', valor: q.b, error: 'SO-IGUAL', siFuera: t => `Con más máquinas llega más energía cada segundo: el nivel sube, no se queda en ${t}.` },
            { id: 'veinte', valor: q.b + 20 * Math.log10(q.N), error: 'SO-VEINTE', siFuera: t => `Al sumar intensidades se usa 10 · log N, no 20 · log N. Con 20 sale ${t}.` },
          ], db),
          solucion: { texto: `${q.N} veces la intensidad suben el nivel 10 · log ${q.N}:`, ecuacion: [BB, ` ${exactoN ? '=' : '≈'} ${q.b} + ${f(q.bT - q.b, 0)}\u00a0=\u00a0`, cb(db(q.bT))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Laboratorio (sin tocar, Mesa 4; brief de la etapa 18): las cuatro mesas con sus ids y sus cuentas de antes. En sus
  // lecturas las magnitudes llevan el color de la teoría (regla 4; segunda auditoría, 23 dic): v naranja, λ violeta,
  // f carmín, y y A turquesa, β violeta; t sin color.
  // =====================================================================================================================
  const Lv = { v: 'c-o', t: 'v' }, Llam = { v: 'c-f', t: 'λ' }, Lfr = { v: 'c-h', t: 'f' }, Ly = { v: 'c-i', t: 'y' };
  const EJ = () => Kit.piezas.ejes;
  const enEjes = (datos, xx, yy) => { const g = EJ().geometria(datos); return { x: g.X(xx), y: g.Y(yy) }; };
  const muestras = (fn, x0, x1, n = 81) => Array.from({ length: n }, (_, i) => { const u = x0 + (x1 - x0) * i / (n - 1); return [u, fn(u)]; });
  const A1 = 2;
  // Crestas en x = λ(1/4 + f t − k): la primera dentro de la cuerda es la de k = ⌊1/4 + f t⌋.
  const kPrimera = (fq, tt) => Math.floor(0.25 + fq * tt + 1e-9);
  const primeraCresta = (vv, fq, tt) => (vv / fq) * (0.25 + fq * tt - kPrimera(fq, tt));
  // Arrastrar la primera cresta (con el reloj quieto) fija f: la misma cresta pasa por el dedo.
  const fDeCresta = (px, vv, fq, tt, fmin, fmax) => {
    const k = kPrimera(fq, tt), q = vv * (0.25 - k) / (px - vv * tt);
    return Number.isFinite(q) && q > 0 ? Math.min(fmax, Math.max(fmin, q)) : (k === 0 ? fmax : fmin);
  };
  const velC = (T, mu) => Math.sqrt(T / mu);
  const VC = 100;
  const P0 = 4 * PI * 1e-4;            // W: da 10⁻⁴ W/m² a 1 m
  const Ir = r => P0 / (4 * PI * r * r);
  const beta = I => 10 * Math.log10(I / 1e-12);
  const ejeB = (extra = {}) => Object.assign({
    x: { min: 0, max: 10, paso: 2, nombre: 'r', unidad: 'm', decimales: 0 },
    y: { min: 50, max: 90, paso: 10, nombre: 'β', unidad: 'dB', decimales: 0 },
    curvas: [{ puntos: muestras(r => beta(Ir(r)), 1, 10, 46) }],
  }, extra);

  // ---------- Laboratorio ----------
  // Cuerda de guitarra: la tensión y la cuerda fijan v (idea 3); la frecuencia, λ = v/f (idea 2). Juntas en una mesa.
  const MUS = [{ valor: 0.01, texto: 'delgada' }, { valor: 0.04, texto: 'gruesa' }];
  // Animación (15 nov): la onda corre en cámara lenta (200 veces), y = A sen(2π(x/λ − f t)), con t en milisegundos; 40 ms
  // es un número entero de períodos para f múltiplo de 25 Hz. P, en x = 1 m, sube y baja en su lugar.
  const XG = 1;
  const tG = val => (val.t || 0) / 1000;
  const yG = val => xx => A1 * Math.sin(2 * PI * (xx * val.f / velC(val.T, val.mu) - val.f * tG(val)));
  const crestaG = val => primeraCresta(velC(val.T, val.mu), val.f, tG(val));
  const guitarra = val => {
    const L = velC(val.T, val.mu) / val.f, xc = crestaG(val), cr = [xc, xc + L].filter(c => c <= 2 + 1e-9);
    return {
      x: { min: 0, max: 2, paso: 0.5, nombre: 'x', unidad: 'm', decimales: 1 },
      y: { min: -3, max: 3, paso: 1, nombre: 'y', unidad: 'cm', decimales: 0, color: 'i' },
      curvas: [{ puntos: muestras(yG(val), 0, 2, 481), color: 'i' }],
      // Dos crestas seguidas en violeta, el color de λ (están a λ); el rótulo va en la segunda, o en la única que cabe.
      puntos: [...cr.map((c, k) => ({ x: c, y: A1, color: 'f', rotulo: k === cr.length - 1 ? `λ = ${f(L, 2)} m` : '' })),
        { x: XG, y: yG(val)(XG), color: 'i', rotulo: 'P', guias: true }],
    };
  };
  // Cuerda fija en los dos extremos, de largo variable (el extremo derecho se arrastra), con v = 100 m/s.
  const modoLibre = val => {
    const fn = xx => (xx <= val.L ? 2 * Math.sin(val.n * PI * xx / val.L) : 0);
    return {
      x: { min: 0, max: 2, paso: 0.5, nombre: 'x', unidad: 'm', decimales: 1 },
      y: { min: -3, max: 3, paso: 1, nombre: 'y', unidad: 'cm', decimales: 0, color: 'i' },
      curvas: [{ puntos: muestras(fn, 0, val.L, 121), color: 'i' }, { puntos: muestras(xx => -fn(xx), 0, val.L, 121), color: 'i', discontinua: true }],
      puntos: Array.from({ length: val.n + 1 }, (_, k) => ({ x: k * val.L / val.n, y: 0, rotulo: k === val.n ? `L = ${f(val.L, 2)} m` : undefined })),
    };
  };
  // Varios parlantes iguales juntos: la intensidad se multiplica por N; el nivel sube 10 log N.
  const NP = [{ valor: 1, texto: '1 parlante' }, { valor: 2, texto: '2 parlantes' }, { valor: 10, texto: '10 parlantes' }];
  const parlantes = val => ejeB({
    y: { min: 50, max: 100, paso: 10, nombre: 'β', unidad: 'dB', decimales: 0 },
    curvas: [
      { puntos: muestras(r => beta(Ir(r)), 1, 10, 46), discontinua: val.N !== 1, rotulo: val.N !== 1 ? '1' : undefined, en: [8, beta(Ir(8)) - 4] },
      ...(val.N !== 1 ? [{ puntos: muestras(r => beta(val.N * Ir(r)), 1, 10, 46), rotulo: String(val.N), en: [8, beta(val.N * Ir(8)) + 4] }] : []),
    ],
    puntos: [{ x: val.r, y: beta(val.N * Ir(val.r)), rotulo: `${f(beta(val.N * Ir(val.r)), 1)} dB`, guias: true }],
  });

  // Para los retos: las mismas cuentas que dibujan y leen las mesas. `guardado` dice si el caso actual ya se guardó.
  const lamG = val => velC(val.T, val.mu) / val.f;
  const crestasG = val => Math.floor((2 - lamG(val) / 4) / lamG(val) + 1e-9) + 1;   // crestas en λ/4 + kλ ≤ 2 m
  const lamFija = val => 2 * val.L / val.n;
  const frecFija = val => val.n * VC / (2 * val.L);
  const nivelP = val => beta(val.N * Ir(val.r));
  const guardado = (val, gs, claves) => gs.some(g => claves.every(c => g[c] === val[c]));

  // Mesa 3D «Cinco ondas» (Mesa 4, 17 dic 2026; pieza fis-ondas-3d): una soga, un resorte, un estanque, una cuerda fija y
  // una soga que cambia de grosor, cada una con su rapidez. Todo sale de MotorOndas.mesa3d (plantillas/ondas/motor.js, con
  // sus casos): la forma en cada t, P, las crestas, los nodos y las marcas de λ. La fuente da f y A; el medio, v. t corre
  // en cámara lenta (velocidad 0,5) y a los 2 s todo se repite (f es múltiplo de 0,5 Hz), así el bucle no salta. Las
  // alturas van aumentadas (ALTO), para que unos centímetros se vean sobre metros; el alt lo dice.
  const ONDAS = [{ valor: 'soga', texto: 'Soga' }, { valor: 'resorte', texto: 'Resorte' }, { valor: 'estanque', texto: 'Estanque' },
    { valor: 'fija', texto: 'Cuerda fija' }, { valor: 'dos', texto: 'Soga que cambia' }];
  const ESCALA3D = { soga: 0.8, dos: 0.8, resorte: 1.15, estanque: 1.2, fija: 1.5 };
  const ALTO3D = { soga: 4, dos: 4, resorte: 1, estanque: 4, fija: 4 };
  const ondaDe = val => motorOndas().mesa3d({ caso: val.caso, f: val.f, A: val.A / 100, t: val.t });
  const cm_ = x => `${f(x * 100, 1)} cm`;
  const ONDAS_TESTIGO = { caso: 'soga', f: 1, A: 6, t: 0 };
  const mesaOndas = {
    id: 'cinco-ondas', titulo: 'Cinco ondas', pieza: 'fis-ondas-3d',
    consigna: 'Elige una onda: corre sola, en cámara lenta. Cambia f y A y mira λ (violeta). Gira la escena.',
    controles: [
      { id: 'caso', etiqueta: 'Onda', opciones: ONDAS, inicio: 'soga' },
      { id: 'f', etiqueta: 'Frecuencia, f', color: 'c-h', min: 0.5, max: 3, paso: 0.5, inicio: 1, unidad: 'Hz', decimales: 1 },
      { id: 'A', etiqueta: 'Amplitud, A', color: 'c-i', min: 2, max: 10, paso: 2, inicio: 6, unidad: 'cm', decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: 4, paso: 0.05, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.5, modo: 'repite' } },
    ],
    dibujo: val => {
      const r = ondaDe(val), c = val.caso, dos = c === 'dos';
      const marcas = r.marcas.map(m => Object.assign({}, m, {
        texto: m.media ? `λ/2 = ${m_(m.a - m.de)}` : dos ? (m.tramo === 2 ? `λ₂ = ${m_(r.lambda2)}` : `λ₁ = ${m_(r.lambda)}`) : `λ = ${m_(r.lambda)}` }));
      const rot = { f: c === 'fija' ? `f = ${f(val.f, 1)} Hz = ${r.n} · f₁` : `f = ${f(val.f, 1)} Hz`,
        v: dos ? `v₁ = ${f(r.v)} m/s` : `v = ${f(r.v)} m/s`, v2: dos ? `v₂ = ${f(r.v2)} m/s` : undefined,
        A: `A = ${f(val.A)} cm`, P: 'P', n: c === 'fija' ? `${r.n} ${r.n === 1 ? 'vientre' : 'vientres'}` : undefined };
      const que = { soga: 'Una soga agitada por un mango', resorte: 'Un resorte largo empujado por una paleta', estanque: 'Un estanque con una boya en el centro',
        fija: 'Una cuerda de acero fija en sus dos extremos', dos: 'Una soga delgada atada a una gruesa' }[c];
      const alt = `${que}: f = ${f(val.f, 1)} Hz, A = ${f(val.A)} cm, v = ${f(r.v)} m/s y λ = ${m_(r.lambda)}`
        + (dos ? `; en la gruesa, v = ${f(r.v2)} m/s y λ = ${m_(r.lambda2)}` : '')
        + (c === 'fija' ? `; vibra en el modo ${r.n}, con ${r.n + 1} nodos` : '')
        + (r.P && c !== 'resorte' ? `. El punto P está a ${cm_(r.P.y)} de su lugar` : '')
        + `. Alturas aumentadas ${ALTO3D[c]} veces, en cámara lenta.`;
      return { datos: {
        caso: c, A: val.A / 100, escala: ESCALA3D[c], alto: ALTO3D[c], largo: r.medio.largo, radio: r.medio.radio,
        perfil: r.perfil, espiras: r.espiras, compresiones: r.compresiones, envolvente: r.envolvente, nodos: r.nodos, union: r.union,
        fuente: r.fuente, P: r.P, marcas, rot, alt,
      } };
    },
    lectura: val => {
      const r = ondaDe(val);
      if (val.caso === 'dos') return ['Misma ', Lfr, ` = ${f(val.f, 1)}\u00a0Hz · `, Llam, `₁ = ${m_(r.lambda)} · `, Llam, `₂ = ${m_(r.lambda2)}`];
      if (val.caso === 'fija') return [`${r.n} ${r.n === 1 ? 'vientre' : 'vientres'} · `, Lfr, ` = ${r.n} · 0,5 = ${f(val.f, 1)}\u00a0Hz · `, Llam, ` = ${m_(r.lambda)}`];
      return [Lv, ` = `, Llam, ` · `, Lfr, `: ${f(r.v)}\u00a0m/s = ${m_(r.lambda)} · ${f(val.f, 1)}\u00a0Hz`];
    },
    invitaciones: [
      { texto: 'En la soga, haz que λ mida justo 2 m.',
        logrado: val => val.caso === 'soga' && Math.abs(ondaDe(val).lambda - 2) < 1e-9,
        bien: 'λ = v / f = 3 / 1,5 = 2 m: la soga pone v y tú pusiste f.',
        pista: 'La soga va a 3 m/s; busca la f que da λ = v / f = 2.',
        testigo: [Object.assign({}, ONDAS_TESTIGO, { f: 1.5 })] },
      { texto: 'Guarda la soga y el resorte con la misma f.',
        logrado: (val, gs) => (val.caso === 'soga' || val.caso === 'resorte') && guardado(val, gs, ['caso', 'f', 'A'])
          && gs.some(g => g.f === val.f && g.caso !== val.caso && (g.caso === 'soga' || g.caso === 'resorte')),
        bien: 'Misma f, distinta λ: la soga corre más rápido que el resorte.',
        testigo: [Object.assign({}, ONDAS_TESTIGO), Object.assign({}, ONDAS_TESTIGO, { caso: 'resorte' })] },
      { texto: 'En la cuerda fija, haz que vibre con 4 vientres.',
        logrado: val => val.caso === 'fija' && ondaDe(val).n === 4,
        bien: 'f = 4 · 0,5 Hz = 2 Hz: solo caben medias ondas enteras.',
        pista: 'Cada vientre es media onda; con uno, f₁ = 0,5 Hz.',
        testigo: [Object.assign({}, ONDAS_TESTIGO, { caso: 'fija', f: 2 })] },
      { texto: 'En el estanque, guarda la misma f con dos amplitudes distintas.',
        logrado: (val, gs) => val.caso === 'estanque' && guardado(val, gs, ['caso', 'f', 'A'])
          && gs.some(g => g.caso === 'estanque' && g.f === val.f && g.A !== val.A),
        bien: 'λ no cambió: la amplitud no decide ni v ni λ.',
        testigo: [Object.assign({}, ONDAS_TESTIGO, { caso: 'estanque', A: 2 }), Object.assign({}, ONDAS_TESTIGO, { caso: 'estanque', A: 10 })] },
      { texto: 'En la soga que cambia, haz que λ₂ mida 1 m.',
        logrado: val => val.caso === 'dos' && Math.abs(ondaDe(val).lambda2 - 1) < 1e-9,
        bien: 'f no cambia en el nudo; en la soga gruesa, v y λ son la mitad.',
        pista: 'En la gruesa, v₂ = 1,5 m/s: λ₂ = 1,5 / f.',
        testigo: [Object.assign({}, ONDAS_TESTIGO, { caso: 'dos', f: 1.5 })] },
      { texto: 'Pausa justo cuando el corcho P del estanque esté arriba.',
        logrado: val => { if (val.caso !== 'estanque') return false; const P = ondaDe(val).P; return P.y >= 0.95 * P.amplitud; },
        bien: 'P subió sin moverse de su lugar: la onda lleva energía, no agua.',
        pista: 'Mira subir el corcho y pausa en lo alto; ajusta t con − y +.',
        testigo: [Object.assign({}, ONDAS_TESTIGO, { caso: 'estanque', t: 0.75 })] },
    ] };
  // Las otras tres mesas, como estaban (guitarra, cuerda fija y parlantes).
  const MESAS = [
      {
        id: 'guitarra', titulo: 'Tensión, cuerda y frecuencia', pieza: 'ejes',
        consigna: 'La onda corre en cámara lenta (200 veces). Tensa la cuerda, elige su grosor y su frecuencia. ¿Qué cambia λ sin cambiar v?',
        controles: [
          { id: 'T', etiqueta: 'tensión', min: 10, max: 90, paso: 10, inicio: 40, unidad: 'N', decimales: 0 },
          { id: 'mu', etiqueta: 'Cuerda', opciones: MUS, inicio: 0.01 },
          { id: 'f', etiqueta: 'f', color: 'c-h', min: 25, max: 200, paso: 25, inicio: 50, unidad: 'Hz', decimales: 0 },
          { id: 't', etiqueta: 't', min: 0, max: 40, paso: 0.5, inicio: 0, unidad: 'ms', decimales: 1, auto: { velocidad: 5, modo: 'repite' } },
        ],
        dibujo: val => ({ datos: guitarra(val), estado: {} }),
        lectura: val => [Lv, ` = ${f(velC(val.T, val.mu), 1)} m/s; `, Llam, ` = ${f(lamG(val), 2)} m; P: `, Ly, ` = ${f(yG(val)(XG), 1)} cm`],
        arrastres: [
          { id: 'primera-cresta', etiqueta: 'primera cresta', color: 'c-h',
            donde: val => enEjes(guitarra(val), Math.min(2, crestaG(val)), A1),
            // Si la primera cresta todavía no entra en los 2 m, la manija espera en el borde: ahí no cambia nada.
            mover: (pt, val) => {
              const px = EJ().geometria(guitarra(val)).Xi(pt.x);
              if (crestaG(val) > 2 && px >= 2 - 1e-6) return { t: val.t };
              return { t: val.t, f: fDeCresta(px, velC(val.T, val.mu), val.f, tG(val), 25, 200) };
            } },
        ],
        invitaciones: [
          { texto: 'Guarda dos casos con la misma rapidez y distinta longitud de onda.',
            logrado: (val, guardados) => guardado(val, guardados, ['T', 'mu', 'f'])
              && guardados.some(g => Math.abs(velC(g.T, g.mu) - velC(val.T, val.mu)) < 1e-9 && Math.abs(lamG(g) - lamG(val)) > 1e-9),
            bien: 'Misma rapidez, otra frecuencia: la cuerda decide v, y la frecuencia reparte λ.' },
          { texto: 'Con la cuerda gruesa, iguala la rapidez de la delgada tensada a 20 N.',
            logrado: val => val.mu === 0.04 && Math.abs(velC(val.T, 0.04) - velC(20, 0.01)) < 1e-9,
            bien: 'Cuatro veces más pesada pidió cuatro veces la tensión.' },
          { texto: 'Busca la longitud de onda más larga posible.',
            logrado: val => lamG(val) >= lamG({ T: 90, mu: 0.01, f: 25 }) - 1e-9,
            bien: 'Cuerda tensa, liviana y frecuencia baja: las crestas se separan más.' },
          { texto: 'Haz que en los 2 m de cuerda quepan seis crestas o más.',
            logrado: val => crestasG(val) >= 6,
            bien: 'Crestas apretadas, λ chica. ¿Lo lograste con f o con la cuerda?' },
          { texto: 'Pausa la cuerda justo cuando P esté en lo más alto.',
            logrado: val => yG(val)(XG) >= 0.95 * A1,
            bien: 'P llegó arriba sin moverse de x = 1 m: sube y baja en su lugar.',
            pista: 'Mira subir a P y pausa en la cresta; ajusta t con − y +.' },
        ],
      },
      {
        id: 'cuerda-fija', titulo: 'Cuerda fija de largo libre', pieza: 'ejes',
        consigna: 'Arrastra el extremo derecho para cambiar el largo y elige el modo. Las ondas van a 100 m/s.',
        controles: [
          { id: 'L', etiqueta: 'L', min: 0.5, max: 2, paso: 0.25, inicio: 1, unidad: 'm', decimales: 2 },
          { id: 'n', etiqueta: 'modo n', min: 1, max: 6, paso: 1, inicio: 2, decimales: 0 },
        ],
        dibujo: val => ({ datos: modoLibre(val), estado: {} }),
        lectura: val => [`L = ${f(val.L, 2)} m, n = ${f(val.n)}: `, Llam, ` = ${f(lamFija(val), 2)} m, `, Lfr, ` = ${f(frecFija(val), 1)} Hz`],
        arrastres: [
          { id: 'extremo', etiqueta: 'extremo derecho de la cuerda',
            donde: val => enEjes(modoLibre(val), val.L, 0),
            mover: (pt, val) => ({ L: EJ().geometria(modoLibre(val)).Xi(pt.x) }) },
        ],
        invitaciones: [
          { texto: 'Haz que la cuerda vibre justo a 150 Hz.',
            logrado: val => Math.abs(frecFija(val) - 150) < 1e-9,
            bien: 'Más modo o menos largo: dos caminos a la misma frecuencia.' },
          { texto: 'Consigue una cuerda con cinco nodos, contando los extremos.',
            logrado: val => modoLibre(val).puntos.length === 5,
            bien: 'Cinco nodos y cuatro vientres: siempre hay un nodo más.' },
          { texto: 'Busca la frecuencia fundamental más grave posible.',
            logrado: val => val.n === 1 && frecFija(val) <= frecFija({ L: 2, n: 1 }) + 1e-9,
            bien: 'Cuerda larga y modo 1: la nota más grave. Por eso el contrabajo es grande.' },
          { texto: 'Guarda dos cuerdas de distinto largo con la misma longitud de onda.',
            logrado: (val, guardados) => guardado(val, guardados, ['L', 'n'])
              && guardados.some(g => g.L !== val.L && Math.abs(lamFija(g) - lamFija(val)) < 1e-9),
            bien: 'Misma λ y misma f: la cuerda larga solo tiene más vientres.' },
        ],
      },
      {
        id: 'parlantes', titulo: 'Más parlantes, más decibeles', pieza: 'ejes',
        consigna: 'Elige cuántos parlantes iguales suenan juntos y arrastra tu distancia. Compara con la curva de uno solo.',
        controles: [
          { id: 'r', etiqueta: 'distancia', min: 1, max: 10, paso: 1, inicio: 2, unidad: 'm', decimales: 0 },
          { id: 'N', etiqueta: 'Parlantes', opciones: NP, inicio: 2 },
        ],
        dibujo: val => ({ datos: parlantes(val), estado: {} }),
        lectura: val => [`${NP.find(q => q.valor === val.N).texto} a ${f(val.r)} m: `, { v: 'c-f', t: 'β' }, ` = ${f(nivelP(val), 1)} dB`],
        arrastres: [
          { id: 'distancia', etiqueta: 'distancia a los parlantes',
            donde: val => enEjes(parlantes(val), val.r, beta(val.N * Ir(val.r))),
            mover: (pt, val) => ({ r: EJ().geometria(parlantes(val)).Xi(pt.x) }) },
        ],
        invitaciones: [
          { texto: 'Guarda 1 parlante y 10 parlantes a la misma distancia.',
            logrado: (val, guardados) => guardado(val, guardados, ['r', 'N'])
              && guardados.some(g => g.r === val.r && g.N * val.N === 10),
            bien: 'Diez veces la intensidad suma solo 10 dB: el nivel es un logaritmo.' },
          { texto: 'Haz que el nivel sea justo 80 dB.',
            logrado: val => Math.abs(nivelP(val) - 80) < 1e-9,
            bien: 'Un parlante a 1 m. ¿Dónde tendrías lo mismo con diez?' },
          { texto: 'Busca el nivel más bajo que puedes conseguir.',
            logrado: val => nivelP(val) <= nivelP({ r: 10, N: 1 }) + 1e-9,
            bien: 'Diez veces más lejos, cien veces menos intensidad: 20 dB menos.' },
        ],
      },
  ];
  const HISTORIA = {
      texto: 'Una misma cuerda puede vibrar de varias formas y sonar distinto. En el siglo XVIII, d’Alembert, Euler y Daniel Bernoulli discutieron cómo describir con matemáticas una cuerda que cambia de forma en el tiempo. De esa discusión salen la función de onda y la idea de sumar modos.',
      pregunta: '¿Por qué una guitarra suena distinto si pisas la cuerda?',
      fuente: { titulo: 'MacTutor — Archibald: Mathematics and Music', url: 'https://mathshistory.st-andrews.ac.uk/Extras/Archibald_music/' },
  };

  // ---------- Glosario de la unidad (de 2 a 4 términos con `simple` por idea; cada uno en la primera idea que lo usa) ----------
  // «Medio» y «fase» a secas no se definen (tienen otro sentido en otras unidades); «tensión» ya está en Estática;
  // amplitud, frecuencia y período, en Oscilaciones y Movimiento circular.
  const GLOSARIO = [
    { termino: 'onda', formas: ['onda', 'ondas'],
      def: 'Perturbación que viaja por un medio y lleva energía de un lugar a otro, sin llevar el medio.',
      simple: 'Una forma que viaja y lleva energía, sin llevarse el material.',
      ejemplos: ['Las crestas que corren por una soga agitada.', 'Los círculos que se abren cuando cae una piedra al agua.', 'El sonido que sale de un parlante.'],
      ver: ['onda transversal', 'onda longitudinal'] },
    { termino: 'onda transversal', formas: ['onda transversal', 'ondas transversales', 'transversal', 'transversales'],
      def: 'Onda en la que cada punto del medio oscila de costado a la dirección en que avanza la onda.',
      simple: 'Una onda en la que el medio se mueve de costado a su avance.',
      ejemplos: ['Una soga agitada de arriba abajo: la onda avanza horizontal.', 'Una cuerda de guitarra que vibra.', 'Una ola pequeña vista de lado, con un corcho que sube y baja.'],
      ver: ['onda longitudinal'] },
    { termino: 'onda longitudinal', formas: ['onda longitudinal', 'ondas longitudinales', 'longitudinal', 'longitudinales'],
      def: 'Onda en la que cada punto del medio oscila a lo largo de la dirección en que avanza la onda.',
      simple: 'Una onda en la que el medio va y viene hacia donde avanza.',
      ejemplos: ['El sonido en el aire: las capas de aire van y vienen.', 'Un apretón que corre por un resorte largo.', 'Un golpe que viaja a lo largo de un riel.'],
      ver: ['onda transversal'] },
    { termino: 'pulso', formas: ['pulso', 'pulsos'],
      def: 'Perturbación corta, de una sola cresta o un solo apretón, que viaja por un medio.',
      ejemplos: ['Un solo golpe de la mano a una soga.', 'Un empujón que corre por un resorte.', 'Un pulso a 3 m/s cruza una soga de 6 m en 2 s.'],
      ver: ['onda'] },
    { termino: 'onda mecánica', formas: ['onda mecánica', 'ondas mecánicas'],
      def: 'Onda que necesita un medio material que oscile, como una cuerda, el agua o el aire.',
      ejemplos: ['El sonido: en el vacío no se oye nada.', 'Las olas del mar.', 'Las ondas de un sismo en la roca.'],
      ver: ['onda'] },
    { termino: 'cresta', formas: ['cresta', 'crestas'],
      def: 'Punto más alto de una perturbación que sube y baja; el más bajo se llama valle.',
      simple: 'La joroba de arriba de una soga agitada; la de abajo es el valle.',
      ejemplos: ['La joroba de arriba en una soga agitada.', 'Entre dos crestas seguidas hay un valle.', 'Una boya en la cresta está en su punto más alto.'],
      ver: ['longitud de onda'] },
    { termino: 'longitud de onda', formas: ['longitud de onda', 'longitudes de onda'], simbolo: 'λ', medida: 'm',
      def: 'Distancia entre dos crestas seguidas: lo que avanza la onda en un período.',
      simple: 'La distancia de una cresta a la siguiente.',
      ejemplos: ['Crestas separadas 3 m en el mar: λ = 3 m.', 'De una cresta al valle siguiente hay media longitud de onda.', 'Cinco crestas seguidas abarcan cuatro longitudes de onda.'],
      ver: ['cresta'] },
    { termino: 'ecolocalización', formas: ['ecolocalización'],
      def: 'Ubicar objetos emitiendo sonidos y escuchando el rebote, como hacen los murciélagos y los delfines.',
      simple: 'Ver con el oído: gritar y escuchar el rebote.',
      ejemplos: ['Un murciélago que caza polillas de noche.', 'Un delfín que encuentra peces en agua turbia.', 'El sonar de un barco imita esa idea.'],
      ver: ['longitud de onda'] },
    { termino: 'función de onda', formas: ['función de onda', 'funciones de onda'],
      def: 'Fórmula que da la altura de cada punto del medio en cada instante.',
      simple: 'Una fórmula que dice la altura de cada punto en cada instante.',
      ejemplos: ['y = 0,05 · sen(2π · x − 6π · t), con x en m y t en s.', 'Con t fijo da la foto de toda la soga.', 'Con x fijo da la película de un solo punto.'],
      ver: ['número de onda'] },
    { termino: 'número de onda', simbolo: 'k', medida: 'rad/m', formas: ['número de onda'],
      def: 'El número que multiplica a x en la función de onda: k = 2π/λ.',
      simple: 'Cuántos radianes de la onda caben en un metro.',
      ejemplos: ['λ = 1 m: k = 2π rad/m.', 'λ = 0,5 m: k = 4π rad/m.', 'Más grande k, crestas más juntas.'],
      ver: ['función de onda'] },
    { termino: 'masa por metro', simbolo: 'μ', medida: 'kg/m', formas: ['masa por metro', 'densidad lineal'],
      def: 'Kilogramos de cuerda en cada metro de largo: μ = m/L.',
      simple: 'Cuántos kilogramos tiene cada metro de cuerda.',
      ejemplos: ['Una cuerda de 2 m y 40 g: μ = 0,02 kg/m.', 'Una cuerda más gruesa del mismo material tiene más μ.', 'Con la misma tensión, más μ da una onda más lenta.'],
      ver: ['cuerda entorchada'] },
    { termino: 'cuerda entorchada', formas: ['cuerda entorchada', 'cuerdas entorchadas', 'entorchada', 'entorchadas'],
      def: 'Cuerda con un alambre enrollado alrededor de su alma, que le da más masa por metro.',
      simple: 'Una cuerda con un alambre enrollado encima, para que pese más.',
      ejemplos: ['Las cuerdas más graves de una guitarra.', 'Las cuerdas del bajo eléctrico.', 'Las cuerdas largas del piano, en la parte grave.'],
      ver: ['masa por metro'] },
    { termino: 'reflexión', formas: ['reflexión', 'reflexiones', 'se refleja', 'se reflejan'],
      def: 'Rebote de una onda al llegar al borde de su medio: vuelve hacia donde venía.',
      ejemplos: ['Un pulso que llega a un poste y vuelve hacia la mano.', 'En un extremo fijo, el pulso vuelve invertido.', 'El eco es sonido que se refleja en una pared.'],
      ver: ['onda estacionaria'] },
    { termino: 'superposición', local: true, formas: ['superposición', 'se superponen', 'se superpone'],
      def: 'Cuando dos ondas pasan por el mismo punto, sus alturas se suman con su signo.',
      ejemplos: ['Un pulso de 3 cm arriba y otro de 1 cm abajo dan 2 cm al cruzarse.', 'Después de cruzarse, cada pulso sigue igual que antes.', 'Dos ondas iguales que viajan al revés forman una estacionaria.'],
      ver: ['onda estacionaria'] },
    { termino: 'onda estacionaria', formas: ['onda estacionaria', 'ondas estacionarias'],
      def: 'Vibración que no avanza: la forman dos ondas iguales que viajan en sentidos opuestos y se superponen.',
      simple: 'Una vibración que se queda en su sitio, con puntos quietos.',
      ejemplos: ['Una cuerda de guitarra al sonar.', 'Una soga atada a un poste y agitada a la frecuencia justa.', 'Una cuerda de 1,2 m con tres vientres.'],
      ver: ['nodo', 'vientre'] },
    { termino: 'nodo', formas: ['nodo', 'nodos'],
      def: 'Punto de una onda estacionaria que siempre está quieto.',
      simple: 'Un punto de la cuerda que nunca se mueve.',
      ejemplos: ['Los dos extremos de una cuerda fija.', 'El punto del medio cuando la cuerda vibra con dos vientres.', 'Tres vientres tienen cuatro nodos.'],
      ver: ['vientre'] },
    { termino: 'vientre', formas: ['vientre', 'vientres', 'antinodo', 'antinodos'],
      def: 'Punto de una onda estacionaria que oscila con la mayor amplitud.',
      simple: 'Un punto de la cuerda que se mueve más que todos.',
      ejemplos: ['El centro de la cuerda en su modo más grave.', 'Entre dos nodos seguidos hay un vientre.', 'Cada vientre ocupa media longitud de onda.'],
      ver: ['nodo'] },
    { termino: 'frecuencia fundamental', formas: ['frecuencia fundamental'], simbolo: 'f₁', medida: 'Hz',
      def: 'La frecuencia más baja con que puede vibrar una cuerda fija: la del modo de un vientre.',
      simple: 'La nota más grave que puede dar una cuerda fija.',
      ejemplos: ['Cuerda de 0,5 m con ondas a 200 m/s: f₁ = 200 Hz.', 'Las demás frecuencias son 2, 3, 4… veces f₁.', 'Dos modos seguidos se diferencian en f₁.'],
      ver: ['onda estacionaria'] },
    { termino: 'intensidad de la onda', formas: ['intensidad de la onda', 'intensidad de una onda', 'intensidad del sonido'], simbolo: 'I', medida: 'W/m²',
      def: 'Energía que lleva la onda en cada segundo por cada metro cuadrado que atraviesa.',
      simple: 'Cuánta energía llega cada segundo a cada metro cuadrado.',
      ejemplos: ['Al doble de distancia de un parlante llega la cuarta parte.', 'Dos parlantes con ruidos distintos dan el doble de intensidad.', 'Con I = 10⁻⁶ W/m², el nivel es 60 dB.'],
      ver: ['nivel de intensidad sonora'] },
    { termino: 'nivel de intensidad sonora', formas: ['nivel de intensidad sonora', 'nivel de intensidad', 'nivel sonoro'], simbolo: 'β', medida: 'dB',
      def: 'Medida, en decibeles, de qué tan intenso es un sonido comparado con el más débil que se oye.',
      simple: 'Qué tan fuerte es un sonido, contado en decibeles.',
      ejemplos: ['I = 10⁻⁶ W/m²: β = 60 dB.', 'β = 30 dB: mil veces la intensidad del umbral.', 'Diez veces más intensidad suma 10 dB.'],
      ver: ['decibel'] },
    { termino: 'decibel', formas: ['decibel', 'decibeles'], simbolo: 'dB', medida: 'dB',
      def: 'Unidad del nivel sonoro: cada vez que la intensidad se multiplica por 10, el nivel sube 10 dB.',
      simple: 'La unidad con que se mide qué tan fuerte suena algo.',
      ejemplos: ['De 50 dB a 60 dB: diez veces más intensidad.', 'De 80 dB a 100 dB: cien veces más.', 'El umbral de audición está en 0 dB.'],
      ver: ['nivel de intensidad sonora'] },
    { termino: 'umbral de audición', formas: ['umbral de audición', 'umbral'],
      def: 'La intensidad más débil que el oído humano alcanza a oír: I₀ = 10⁻¹² W/m², que es 0 dB.',
      simple: 'El sonido más débil que alcanza a oír una persona.',
      ejemplos: ['I₀ = 10⁻¹² W/m².', 'En decibeles vale 0 dB.', 'Lejos de un parlante, el sonido baja hasta el umbral.'],
      ver: ['decibel'] },
  ];
  // Tabla de letras (propuesta §5): un solo significado en la unidad.
  const LETRAS = { x: 'posición a lo largo del medio, desde la fuente', y: 'altura de un punto del medio sobre su lugar quieto', A: 'amplitud', t: 'tiempo',
    'Δt': 'tiempo que tarda algo', d: 'distancia que avanza la forma', v: 'rapidez de la onda', 'λ': 'longitud de onda', f: 'frecuencia',
    'f_n': 'frecuencia del modo de n vientres', 'f₁': 'frecuencia fundamental', T: 'período (aquí T no es la tensión)', k: 'número de onda', 'ω': 'frecuencia angular',
    F: 'tensión de la cuerda (algunos libros la llaman T)', 'μ': 'masa por metro de la cuerda', m: 'masa', L: 'largo de la cuerda', n: 'número de vientres',
    P: 'potencia de la fuente', I: 'intensidad de la onda', 'I₀': 'intensidad del umbral de audición, 10⁻¹² W/m²', r: 'distancia a la fuente',
    'β': 'nivel de intensidad sonora', N: 'número de fuentes iguales', g: 'aceleración de la gravedad' };

  const IDEAS = [cresta, lambdaF, funcion, rapidez, estacionarias, sonido].filter(Boolean);
  const LAB = [mesaOndas, ...MESAS];
  const ids = new Set(IDEAS.map(i => i.id));
  const LAB_IDEAS = {
    'cinco-ondas': ['la-cresta-avanza', 'lambda-y-frecuencia', 'ondas-estacionarias'],
    'guitarra': ['rapidez-cuerda', 'lambda-y-frecuencia'],
    'cuerda-fija': ['ondas-estacionarias'],
    'parlantes': ['intensidad-decibeles'],
  };
  return {
    unidad: 'fisica.ondas-mecanicas',
    version: '1.0.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/fis-cuerda.js', '/plantillas/ondas/motor.js', '/nucleo/kit/piezas/fis-ondas-3d.js',
      '/app/sala/holo-tiro.js', '/app/sala/holo-lab.js', '/app/sala/holo-onda.js', '/contenido/escenas/fisica/ondas-mecanicas.js'],
    glosario: GLOSARIO,
    // Laboratorio: juego libre, sin preguntas. La mesa 3D «Cinco ondas» va primera (Mesa 4); las demás, como estaban.
    laboratorio: LAB,
    // A qué idea pertenece cada mesa (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: Object.fromEntries(Object.entries(LAB_IDEAS).map(([k, v]) => [k, v.filter(i => ids.has(i))])),
    historia: HISTORIA,
    ideas: IDEAS,
  };
});
