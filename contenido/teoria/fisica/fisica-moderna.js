/*
 * Teoría de «Física moderna» (fisica.fisica-moderna), rehecha (tanda B2, 23 dic 2026; docs/tanda-b2/propuesta-fisica.md).
 * Seis ideas, cada una con Lee, 15 ejemplos, Juega, Predice, Mira, regla, «En el mundo», «Así se resuelve» y «Ahora tú».
 * Constantes, las mismas en toda la unidad: h = 6,63 × 10⁻³⁴ J·s (= 4,14 × 10⁻¹⁵ eV·s), hc = 1240 eV·nm,
 * ħ = 1,055 × 10⁻³⁴ J·s, c = 3 × 10⁸ m/s, e = 1,6 × 10⁻¹⁹ C, 1 eV = 1,6 × 10⁻¹⁹ J, mₑ = 9,11 × 10⁻³¹ kg,
 * b de Wien = 2,9 × 10⁻³ m·K. Con longitud de onda se usa hc; con frecuencia, h (no se mezclan: h·c da 1243 eV·nm).
 * Colores (regla 4): f carmín (c-h), Kmáx naranja (c-o), φ turquesa (c-i), N violeta (c-f); cuerpo negro: T carmín,
 * λmáx turquesa; rayos X: V turquesa, λmín violeta; relatividad: v carmín, Δt naranja, Δt₀ turquesa;
 * incertidumbre: Δx turquesa, Δv naranja.
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const H = 6.63e-34, EV = 1.6e-19, HC = 1240, HBAR = 1.055e-34, ME = 9.11e-31, MP = 1.67e-27, WIEN = 2.9e6; // WIEN en nm·K
  const fr = { v: 'c-h', t: 'f' }, K = { sub: [{ v: 'c-o', t: 'K' }, 'máx'] }, phi = { v: 'c-i', t: 'φ' }, N = { v: 'c-f', t: 'N' };
  const T = { v: 'c-h', t: 'T' }, lmax = { sub: [{ v: 'c-i', t: 'λ' }, 'máx'] }, V = { v: 'c-i', t: 'V' }, lmin = { sub: [{ v: 'c-f', t: 'λ' }, 'mín'] };
  const vv = { v: 'c-h', t: 'v' }, dt = ['Δ', { v: 'c-o', t: 't' }], dt0 = ['Δ', { sub: [{ v: 'c-i', t: 't' }, '0'] }];
  const dx = ['Δ', { v: 'c-i', t: 'x' }], dv = ['Δ', { v: 'c-o', t: 'v' }];
  const sub = (b, i) => ({ sub: [b, i] });
  const frac = (a, b) => ({ frac: [a, b] });
  const sup = (a, b) => ({ sup: [a, b] });
  const neg = t => ({ negrita: [t] });
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const exp10 = x => Math.floor(Math.log10(Math.abs(x)) + 1e-9);
  // Número en notación científica como texto («6,25 × 10¹⁵»); si el exponente es chico, el número solo.
  // Los números sin potencia llevan las mismas cifras que los otros (dec + 1): 316 y 0,0316, no 315,87 ni 0,03.
  function cient(x, dec = 2) {
    if (x === 0) return '0';
    let e = exp10(x), m = Number((x / Math.pow(10, e)).toFixed(dec));
    if (m >= 10) { m /= 10; e += 1; }
    if (e >= -2 && e <= 3) return f(x, Math.max(0, dec - e));
    const pot = '10' + String(e).split('').map(ch => SUP[ch]).join('');
    return m === 1 ? pot : `${f(m, dec)} × ${pot}`;
  }
  // En las ecuaciones el exponente va con { sup }.
  const diez = e => sup('10', String(e).replace('-', '−'));
  function cientP(x, dec = 2) {
    let e = exp10(x), m = Number((x / Math.pow(10, e)).toFixed(dec));
    if (m >= 10) { m /= 10; e += 1; }
    if (e >= -2 && e <= 3) return [f(x, Math.max(0, dec - e))];
    return m === 1 ? [diez(e)] : [`${f(m, dec)} × `, diez(e)];
  }
  const EJ = () => Kit.piezas.ejes;
  // Lector en frío (23 dic): un control animado pasa por valores con más cifras que las que muestra. La figura y la
  // lectura calculan con el valor que se ve (redondeado a los decimales del control): la cuenta del alumno sale igual.
  const visto = juega => {
    const ver = val => { const o = Object.assign({}, val); for (const c of juega.controles) if (typeof o[c.id] === 'number') o[c.id] = Number(o[c.id].toFixed(c.decimales || 0)); return o; };
    const { dibujo, lectura } = juega;
    return Object.assign({}, juega, { dibujo: val => dibujo(ver(val), val), lectura: val => lectura(ver(val)) });
  };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  // Casos de una lista, sin repetir seguidos: la semilla recorre la lista entera antes de volver.
  const caso = (lista, s) => lista[((s % lista.length) + lista.length) % lista.length];
  function opciones(correcta, distractores, fmt, ok = x => x > 0) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (ops.length === 4) break;
      if (!Number.isFinite(d.valor) || !ok(d.valor)) continue;
      const txt = fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      ops.push({ id: d.id, texto: txt, error: d.error, siFuera: typeof d.siFuera === 'function' ? d.siFuera(txt) : d.siFuera });
    }
    return ops;
  }
  const eV = f14 => H * f14 * 1e14 / EV;                 // energía de un fotón de f × 10¹⁴ Hz, en eV
  const ondaPx = lamNm => Math.max(6, Math.min(30, lamNm / 24)); // largo de onda del dibujo (más corta, más energía)

  // Datos (contrato, punto 13): constantes, valores y fórmulas; nunca el paso hecho.
  const D = {
    hc: 'hc = 1240 eV·nm',
    h: 'h = 6,63 × 10⁻³⁴ J·s',
    heV: 'h = 4,14 × 10⁻¹⁵ eV·s',
    ev: '1 eV = 1,6 × 10⁻¹⁹ J',
    e: 'Carga del electrón, en valor absoluto: e = 1,6 × 10⁻¹⁹ C',
    me: 'Masa del electrón: mₑ = 9,11 × 10⁻³¹ kg',
    c: 'c = 3 × 10⁸ m/s',
    foton: ['Fotón: E = h', fr, ' = hc/λ'],
    foto: ['Efecto fotoeléctrico: ', K, ' = h', fr, ' − ', phi],
    frena: ['Potencial de frenado: e·V₀ = ', K],
    pot: ['Haz de una sola frecuencia: P = ', N, '·E; intensidad I = P/A'],
    wien: ['Ley de Wien: ', lmax, '·', T, ' = b, con b = 2,9 × 10⁻³ m·K = 2,9 × 10⁶ nm·K'],
    kelvin: 'Temperatura en kelvin = temperatura en °C + 273',
    rx: ['Rayos X: ', lmin, ' = hc/(e·', V, ')'],
    laser: 'Láser: E₂ − E₁ = hc/λ',
    gamma: ['γ = 1/√(1 − ', vv, '²/c²)'],
    tiempo: [dt, ' = γ·', dt0],
    largo: 'L = L₀/γ',
    energia: 'Energía total: E = γmc²; en reposo, E₀ = mc²; cinética: K = E − E₀',
    inc: [dx, '·Δp ≥ ħ/2, con ħ = 1,055 × 10⁻³⁴ J·s'],
    mom: 'Cantidad de movimiento: p = m·v, así que Δp = m·Δv',
  };
  const FIG = (datos, pieza = 'ejes') => ({ pieza, datos, estado: {} });
  // Ejemplo resuelto: [texto, ecuación?] por línea.
  const E = (nivel, titulo, enunciado, datos, lineas, respuesta, extra = {}) => Object.assign({ nivel, titulo, enunciado: [].concat(enunciado), datos,
    solucion: lineas.map(([texto, ecuacion]) => (ecuacion ? { texto, ecuacion } : { texto })), respuesta: [].concat(respuesta) }, extra);
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion } : { tipo, texto });

  const igR = (x, d = 2) => { const p = 10 ** d; return Math.abs(x * p - Math.round(x * p)) < 1e-6 ? '=' : '≈'; };   // «=» solo si las cifras que se ven son exactas

  // ---------- Idea 1: el efecto fotoeléctrico ----------
  const PHI = 2.3;
  const foto = (f14, brillo, o = {}) => {
    const En = eV(f14), Km = Math.max(0, En - PHI), sale = En > PHI;
    return { datos: { fotones: 3 * brillo, onda: ondaPx(3e8 / (f14 * 1e14) * 1e9), electrones: sale ? brillo : 0, k: Km / 2.7, colores: { N: 'f' }, rotulos: { foton: `hf ${igR(En)} ${f(En, 2)} eV`, placa: 'sodio: φ = 2,3 eV', e: `Kmáx ${igR(Km)} ${f(Km, 2)} eV`, nota: 'no salen electrones' } }, estado: o.paso ? { paso: o.paso } : {} };
  };
  const EJ1 = [
    E(1, 'La energía de un fotón', ['Una luz violeta tiene λ = 400 nm. ¿Qué energía trae cada uno de sus fotones?'], [D.foton, D.hc],
      [['Con la longitud de onda se divide hc entre λ:', ['E = ', frac('1240', '400'), ' = ', neg('3,1 eV')]]], ['E = ', neg('3,1 eV')]),
    E(1, 'Lo que sobra es energía cinética', ['Un fotón de 3,1 eV da su energía a un electrón del sodio, de φ = 2,3 eV. ¿Cuál es su energía cinética máxima?'], [D.foto],
      [['El electrón gasta 2,3 eV en salir y le queda el resto:', [K, ' = 3,1 − 2,3 = ', neg('0,8 eV')]]], [K, ' = ', neg('0,8 eV')]),
    E(1, 'Luz sobre zinc', ['El zinc tiene φ = 4,3 eV. Lo ilumina luz de fotones de 5 eV. ¿Cuál es la energía cinética máxima de los electrones?'], [D.foto],
      [['El fotón supera a la función trabajo, así que salen electrones:', [K, ' = 5 − 4,3 = ', neg('0,7 eV')]]], [K, ' = ', neg('0,7 eV')]),
    E(1, '¿Sale o no sale?', ['Fotones de 2 eV llegan a potasio, de φ = 2,2 eV, en gran cantidad. ¿Salen electrones?'], [D.foto],
      [['Cada electrón recibe un solo fotón. Se comparan 2 eV y 2,2 eV: el fotón no alcanza, aunque lleguen muchísimos.']], ['No salen electrones']),
    E(1, 'Cuánto voltaje los frena', ['Los electrones más rápidos salen con 1,8 eV. ¿Qué potencial de frenado los detiene?'], [D.frena],
      [['Un electrón de 1,8 eV pierde todo al subir 1,8 V en contra:', ['e·', sub('V', '0'), ' = 1,8 eV, así que ', sub('V', '0'), ' = ', neg('1,8 V')]]], [sub('V', '0'), ' = ', neg('1,8 V')]),
    E(2, 'Ultravioleta sobre sodio', ['Luz de 248 nm cae sobre sodio, de φ = 2,3 eV. ¿Cuál es la energía cinética máxima?'], [D.foton, D.hc, D.foto],
      [['Primero, la energía del fotón:', ['E = ', frac('1240', '248'), ' = 5 eV']], ['Después, lo que sobra:', [K, ' = 5 − 2,3 = ', neg('2,7 eV')]]], [K, ' = ', neg('2,7 eV')]),
    E(2, 'La longitud de onda umbral', ['Un metal tiene φ = 2,48 eV. ¿Cuál es la mayor longitud de onda que le arranca electrones?'], [D.foton, D.hc],
      [['En el umbral el fotón trae justo φ:', [sub('λ', '0'), ' = ', frac('1240', '2,48'), ' = ', neg('500 nm')]], ['Con λ mayor, cada fotón trae menos que φ.']], [sub('λ', '0'), ' = ', neg('500 nm')]),
    E(2, 'La frecuencia umbral', ['Un metal tiene φ = 4,14 eV. ¿Cuál es su frecuencia umbral?'], [D.foto, D.heV],
      [['En el umbral no sobra nada, así que hf₀ = φ:', [sub(fr, '0'), ' = ', frac('4,14 eV', ['4,14 × ', diez(-15), ' eV·s']), ' ≈ ', neg('10¹⁵ Hz')]]], [sub(fr, '0'), ' ≈ ', neg('10¹⁵ Hz')]),
    E(2, 'De λ al voltaje de frenado', ['Luz de 310 nm ilumina potasio, de φ = 2,2 eV. ¿Cuál es el potencial de frenado?'], [D.foton, D.hc, D.foto, D.frena],
      [['La energía del fotón:', ['E = ', frac('1240', '310'), ' = 4 eV']], ['La energía cinética y el voltaje que la detiene:', [K, ' = 4 − 2,2 = 1,8 eV']], ['Cada eV se frena con un voltio:', [sub('V', '0'), ' = ', neg('1,8 V')]]], [sub('V', '0'), ' = ', neg('1,8 V')]),
    E(2, '¿Qué metal es?', ['Con luz de 200 nm, los electrones de una placa salen con 1,9 eV como máximo. ¿Cuál es su función trabajo?'], [D.foton, D.hc, D.foto],
      [['El fotón trae:', ['E = ', frac('1240', '200'), ' = 6,2 eV']], ['La función trabajo es lo que se quedó en el camino:', [phi, ' = 6,2 − 1,9 = ', neg('4,3 eV')]]], [phi, ' = ', neg('4,3 eV'), ', la del zinc']),
    E(3, 'Dos colores sobre la misma placa', ['Con luz de 400 nm, una placa suelta electrones de 1,1 eV como máximo. ¿Qué energía cinética máxima dará luz de 248 nm?'], [D.foton, D.hc, D.foto],
      [['Con el primer color se halla φ:', [phi, ' = ', frac('1240', '400'), ' − 1,1 = 2 eV']], ['Con el segundo se usa esa misma φ:', [K, ' = ', frac('1240', '248'), ' − 2 = ', neg('3 eV')]], ['A olvida restar φ (5 eV); B resta dos veces 1,1; C escala la energía cinética con la frecuencia (1,77 eV); E es la función trabajo (2 eV).']],
      ['La ', neg('D'), ': 3 eV'], { alternativas: ['5 eV', '2,8 eV', '1,77 eV', '3 eV', '2 eV'] }),
    E(3, 'La rapidez máxima', ['En una celda, un potencial de 4 V detiene a los electrones más rápidos. ¿Con qué rapidez máxima salen?'], [D.frena, D.e, D.me],
      [['La energía cinética es e·V₀, en joules:', [K, ' = 1,6 × ', diez(-19), ' · 4 = 6,4 × ', diez(-19), ' J']], ['Se despeja la rapidez de ½mv²:', [vv, ' = ', { raiz: [frac(['2 · 6,4 × ', diez(-19)], ['9,11 × ', diez(-31)])] }, ' ≈ ', neg('1,2 × 10⁶ m/s')]], ['A olvida la raíz; B olvida el 2 y obtiene menos; D usa 4 eV como si fueran joules; E confunde la rapidez con la de la luz.']],
      ['La ', neg('C'), ': 1,2 × 10⁶ m/s'], { alternativas: ['1,4 × 10¹² m/s', '8,4 × 10⁵ m/s', '1,2 × 10⁶ m/s', '3 × 10¹⁵ m/s', '3 × 10⁸ m/s'] }),
    E(3, 'La esfera que se carga', ['Una esfera metálica aislada, de 18 cm de radio y φ = 2,3 eV, se ilumina con luz de 248 nm. ¿Qué carga alcanza?'], [D.foton, D.hc, D.foto, D.frena, 'Esfera: V = kQ/R, con k = 9 × 10⁹ N·m²/C²'],
      [['La esfera pierde electrones hasta que su potencial frena a los siguientes:', [sub('V', '0'), ' = ', frac('1240', '248'), ' − 2,3 = 2,7 V']], ['Queda positiva, con la carga:', ['Q = ', frac('2,7 · 0,18', ['9 × ', diez(9)]), ' = ', neg('5,4 × 10⁻¹¹ C')]], ['A usa los 5 eV del fotón sin restar φ; C usa φ en vez de Kmáx; D deja el radio en centímetros; E divide al revés k y R.']],
      ['La ', neg('B'), ': 5,4 × 10⁻¹¹ C'], { alternativas: ['10⁻¹⁰ C', '5,4 × 10⁻¹¹ C', '4,6 × 10⁻¹¹ C', '5,4 × 10⁻⁹ C', '1,35 × 10¹¹ C'] }),
    E(3, 'Doblar la energía cinética', ['Un metal con f₀ = 5 × 10¹⁴ Hz recibe luz de 10¹⁵ Hz. ¿Con qué frecuencia la energía cinética máxima sería el doble?'], [D.foto, D.heV],
      [['La energía del fotón es hf y la salida cuesta hf₀. Lo que sobra es h por la resta f − f₀, y eso es Kmáx:', [K, ' = ','4,14 × ', diez(-15), ' · 5 × ', diez(14), ' = 2,07 eV']], ['Para que Kmáx sea el doble, la resta f − f₀ tiene que ser el doble:', [fr, ' = 5 × ', diez(14), ' + 2 · 5 × ', diez(14), ' = ', neg('1,5 × 10¹⁵ Hz')]], ['B dobla la frecuencia y olvida el umbral; C suma además el umbral a esa frecuencia doble; D dobla la frecuencia umbral, que es la que ya había; E la deja igual con más brillo, que no sirve.']],
      ['La ', neg('A'), ': 1,5 × 10¹⁵ Hz'], { alternativas: ['1,5 × 10¹⁵ Hz', '2 × 10¹⁵ Hz', '2,5 × 10¹⁵ Hz', '10¹⁵ Hz', '10¹⁵ Hz con más brillo'] }),
    E(3, '¿Cuál es verdad?', ['Un metal de φ = 2 eV recibe primero luz A, de 6 × 10¹⁴ Hz, y luego luz B, de 9 × 10¹⁴ Hz. ¿Qué afirmación es verdadera?'], [D.foto, D.heV],
      [['Se halla cada energía cinética:', ['A: ', K, ' ≈ 2,48 − 2 = 0,48 eV']], ['Y con la otra luz:', ['B: ', K, ' ≈ 3,73 − 2 = 1,73 eV']], ['La de B es unas 3,6 veces la de A, aunque la frecuencia solo creció 1,5 veces. A usa la razón de frecuencias; B olvida que 6 × 10¹⁴ Hz ya supera el umbral; C y D dan al brillo o al color lo que no hacen.']],
      [neg('E'), ': Con B, Kmáx es más de 1,5 veces la de A'], { alternativas: ['Con B, Kmáx es 1,5 veces la de A', 'Con A no salen electrones', 'Duplicar el brillo de A duplica Kmáx', 'Las dos luces dan la misma Kmáx', 'Con B, Kmáx es más de 1,5 veces la de A'] }),
  ];
  const RES1 = [
    { lam: 300, met: 'cesio', ph: 2.1 }, { lam: 350, met: 'calcio', ph: 2.9 }, { lam: 225, met: 'zinc', ph: 4.3 }, { lam: 450, met: 'potasio', ph: 2.2 },
  ];
  const AHORA1 = [['sodio', 2.3, 400], ['cesio', 2.1, 250], ['calcio', 2.9, 200], ['zinc', 4.3, 150], ['potasio', 2.2, 300], ['sodio', 2.3, 200],
    ['cesio', 2.1, 500], ['calcio', 2.9, 310], ['zinc', 4.3, 248], ['potasio', 2.2, 248], ['sodio', 2.3, 310], ['cesio', 2.1, 310], ['calcio', 2.9, 248], ['zinc', 4.3, 200]];
  const fotoelectrico = {
    id: 'fotoelectrico',
    titulo: 'El color arranca, el brillo cuenta',
    pregunta: '¿De qué depende la energía de los electrones que la luz arranca?',
    temas: ['Efecto fotoeléctrico'],
    pieza: 'fis-fotones',
    aprendizaje: 'El color fija la energía de cada electrón; el brillo, cuántos salen.',
    actividad: 'Cambiar el color y el brillo de una lámpara sobre una placa de sodio.',
    lee: { tarjetas: [
      { titulo: 'Luz en paquetes', texto: ['La luz llega en paquetes llamados fotones. La energía E de cada fotón es su frecuencia, ', fr, ', multiplicada por la constante de Planck, h.'], ecuacion: ['E = h', fr] },
      { titulo: 'La puerta de salida', texto: ['Los electrones de un metal están retenidos. La energía mínima para sacar uno es la función trabajo, ', phi, '. Se mide en electronvoltios (eV), una unidad muy chica.'], ecuacion: ['1 eV = 1,6 × ', diez(-19), ' J'], dibujo: FIG(foto(8, 2).datos, 'fis-fotones') },
      { titulo: 'Qué mirar al jugar', texto: ['Una lámpara ilumina una placa de sodio. Cambia el color (la frecuencia) y el brillo, por separado, y mira las flechas de los electrones: cuántas son y qué tan largas.'] },
    ] },
    ejemplos: EJ1,
    juega: visto({
      consigna: 'Una lámpara ilumina una placa de sodio. La frecuencia sube y baja sola: mira cómo cambian las flechas de los electrones. Cambia el brillo.',
      voz: 'Fíjate qué control alarga las flechas y cuál suma electrones.',
      mision: { texto: 'Con el brillo en 1, consigue electrones con más de 2 eV.', logrado: val => val.b === 1 && eV(val.f) - PHI > 2,
        bien: 'Con un solo nivel de brillo ya salen electrones rápidos.', pista: 'Baja el brillo y sube la frecuencia.' },
      leyenda: [{ s: fr, t: 'frecuencia: el color de la luz' }, { s: K, t: 'energía cinética máxima de un electrón' }, { s: phi, t: 'función trabajo del sodio' }],
      controles: [
        { id: 'f', etiqueta: 'f (× 10¹⁴ Hz)', color: 'c-h', min: 6, max: 12, paso: 1, inicio: 8, unidad: '', decimales: 1, auto: { velocidad: 1.5, modo: 'rebota' } },
        { id: 'b', etiqueta: 'Brillo', color: 'c-f', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0 },
      ],
      dibujo: val => foto(val.f, val.b),
      // Bajo el umbral (hf < φ) no sale ningún electrón: la lectura no muestra una K negativa.
      lectura: val => ['hf ≈ ', f(eV(val.f), 2), ' eV · ', ...(eV(val.f) > PHI ? [K, ` ≈ ${f(eV(val.f) - PHI, 2)}\u00a0eV`] : ['no salen electrones'])],
      minimo: 3,
    }),
    predice: {
      pregunta: 'Luz roja de 4,5 × 10¹⁴ Hz no saca electrones del sodio. Pones una lámpara roja diez veces más brillante. ¿Qué pasa?',
      datos: ['Cada fotón de esa luz roja trae 1,86 eV', 'El sodio tiene función trabajo de 2,3 eV'],
      opciones: [
        { id: 'c', texto: 'Siguen sin salir electrones', correcta: true },
        { id: 'salen', texto: 'Salen: llega más energía', error: 'FM2', siFuera: 'Llega más energía en total, es cierto. Pero cada paquete sigue con 1,86 eV, menos que φ, y cada electrón toma un solo paquete.' },
        { id: 'espera', texto: 'Salen si esperas un rato', error: 'FE-ESPERA', siFuera: 'Juntar energía de a pocos sería cierto con una onda continua. Cada electrón toma un solo paquete.' },
        { id: 'lentos', texto: 'Salen, pero muy lentos', error: 'FM3', siFuera: 'Saldrían lentos justo por encima del umbral. Por debajo, ninguno sale.' },
      ],
      dibujo: foto(4.5, 1, { paso: 2 }),
      revelar: foto(4.5, 4),
      coincide: 'Coincide: por debajo de la frecuencia umbral, ningún brillo arranca electrones.',
    },
    mira: {
      haz: ['Lee la pendiente', 'Baja hasta el umbral', 'Prolonga la recta', 'Frena los electrones'],
      pieza: 'ejes',
      datos: {
        x: { min: 0, max: 12, paso: 2, nombre: 'f', unidad: '×10¹⁴ Hz', decimales: 0, color: 'h' },
        y: { min: -2.5, max: 3, paso: 1, nombre: 'Kmáx', unidad: 'eV', decimales: 0, color: 'o' },
        curvas: [{ puntos: [[PHI / eV(1), 0], [12, eV(12) - PHI]], color: 'o', desde: 1 }, { puntos: [[0, -PHI], [PHI / eV(1), 0]], color: 'o', discontinua: true, desde: 4 },
          // Los rótulos van en curvas de un punto: así quedan lejos de la recta, que pasa por los dos cortes.
          { puntos: [[PHI / eV(1), 0], [PHI / eV(1), 0]], color: 'h', rotulo: `f₀ ≈ ${f(PHI / eV(1), 1)}`, en: [1.8, 0.1], desde: 3 },
          { puntos: [[0, -PHI], [0, -PHI]], color: 'i', rotulo: '−φ = −2,3 eV', en: [2.6, -2.35], desde: 4 }],
        puntos: [{ x: PHI / eV(1), y: 0, color: 'h', desde: 3 }, { x: 0, y: -PHI, color: 'i', desde: 4 }],
      },
      pasos: [
        { estado: { corte: 1 }, texto: 'Cada electrón toma un fotón: lo que trae, menos lo que gasta en salir, es su energía cinética máxima.', ecuacion: [K, ' = h', fr, ' − ', phi] },
        { estado: { corte: 2 }, texto: 'En la gráfica es una recta. Su pendiente es la constante de Planck, la misma para todo metal.', ecuacion: ['h = 6,63 × ', diez(-34), ' J·s ≈ 4,14 × ', diez(-15), ' eV·s'] },
        { estado: { corte: 3 }, texto: 'En el umbral, el fotón paga la salida y no sobra nada. Por debajo, no sale nadie.', ecuacion: [sub(fr, '0'), ' = ', frac(phi, 'h'), ' ≈ 5,6 × ', diez(14), ' Hz'] },
        { estado: { corte: 4 }, texto: 'Prolongada, la recta corta el eje vertical en −φ.', ecuacion: [phi, ' = 2,3 eV (sodio)'] },
        { estado: { corte: 4 }, texto: 'El voltaje al revés que detiene hasta al más rápido es el potencial de frenado, V₀. La letra e es la carga del electrón.', ecuacion: ['e·', sub('V', '0'), ' = ', K] },
      ],
    },
    regla: {
      texto: 'Cada electrón absorbe un fotón entero. Paga la función trabajo φ y le queda el resto como energía cinética máxima. Un voltaje en contra, V₀, frena a todos los electrones, de carga e.',
      ecuacion: [K, ' = ', { llave: ['h', fr], nota: 'lo que trae', color: 'c-h' }, ' − ', { llave: [phi], nota: 'lo que paga', color: 'c-i' }, '   ·   ', sub(fr, '0'), ' = ', frac(phi, 'h'), '   ·   ', 'e·', sub('V', '0'), ' = ', K],
      condicion: 'f es mayor que f₀. El brillo cambia cuántos fotones llegan y cuántos electrones salen, no Kmáx.',
    },
    mundo: {
      hecho: 'La luz del Sol carga el polvo lunar',
      parrafos: [
        'La Luna no tiene aire que filtre la luz del Sol. La luz ultravioleta llega a los granos de polvo del suelo y les arranca electrones, igual que a la placa de este tema.',
        'Un equipo de la NASA puso granos traídos de la Luna a flotar solos en un aparato, los iluminó con ultravioleta y midió cuántos electrones soltaban. Ese efecto es la causa principal de la carga del polvo del lado de día, un problema para los equipos que van allá.',
      ],
      pregunta: {
        texto: 'Un grano tiene función trabajo de 5 eV y recibe fotones de 8 eV. ¿Con cuánta energía cinética máxima sale un electrón?',
        opciones: [
          { id: 'c', texto: '3 eV', correcta: true },
          { id: 'suma', texto: '13 eV', error: 'FE-SUMA', siFuera: 'Sumaste 8 y 5 y eso da 13 eV; la función trabajo se gasta, no se suma.' },
          { id: 'todo', texto: '8 eV', error: 'FE-SIN-PHI', siFuera: 'Esa es toda la energía del fotón; falta lo que gasta el electrón en salir.' },
        ],
        porque: 'El electrón paga 5 eV para salir del grano y le quedan 8 menos 5: 3 eV.',
      },
      fuente: 'Abbas y otros (NASA), «Lunar Dust Charging by Photoelectric Emissions», 2007.',
    },
    resuelve: {
      pieza: 'fis-fotones',
      generar(s) {
        const q = caso(RES1, s), En = HC / q.lam, Km = En - q.ph;
        const enE = Math.round(En * 100) / 100, kT = f(Km, 2), eT = f(En, 2), signoE = Math.abs(En - enE) < 1e-9 ? '=' : '≈';
        return {
          enunciado: [`Luz de ${f(q.lam, 0)} nm ilumina ${q.met}, de φ = ${f(q.ph, 1)} eV. ¿Qué potencial de frenado detiene a los electrones?`],
          datos: [D.foton, D.hc, D.foto, D.frena],
          pasos: [
            paso('pide', 'Piden el voltaje que frena hasta a los electrones más rápidos.'),
            paso('datos', `Luz de ${f(q.lam, 0)} nm y un metal con φ = ${f(q.ph, 1)} eV.`),
            paso('regla', 'Se halla la energía del fotón, se resta φ y el voltaje es esa energía en voltios.', ['e·', sub('V', '0'), ' = hc/λ − ', phi]),
            paso('cuentas', 'La energía del fotón y lo que sobra:', ['E = ', frac('1240', f(q.lam, 0)), ` ${signoE} ${eT} eV`, '   ·   ', K, ` ≈ ${kT} eV`]),
            paso('sentido', `Sobra energía porque ${eT} eV supera a ${f(q.ph, 1)} eV; si fuera menor, no habría electrones que frenar.`),
          ],
          respuesta: [sub('V', '0'), ` ≈ ${kT} V`],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-fotones',
      generar(s) {
        const [met, ph, lam] = caso(AHORA1, s), En = HC / lam, Km = En - ph, v = s % 2 === 0;
        const dib = { datos: { fotones: 6, onda: ondaPx(lam), electrones: Km > 0 ? 3 : 0, k: Math.max(0, Math.min(1, Km / 7)), rotulos: { foton: `luz de ${f(lam, 0)} nm`, placa: `φ = ${f(ph, 1)} eV`, nota: 'no salen electrones' } }, estado: { paso: 2 } };
        return {
          pregunta: [`Luz de ${f(lam, 0)} nm ilumina ${met}, de φ = ${f(ph, 1)} eV. ${v ? '¿Cuánto vale la energía cinética máxima de los electrones?' : '¿Qué potencial de frenado los detiene?'}`],
          datos: [D.foton, D.hc, D.foto, D.frena],
          dibujo: dib,
          opciones: opciones(Km, [
            { id: 'suma', valor: En + ph, error: 'FE-SUMA', siFuera: t => v ? `Sumar φ da ${t}; el electrón la gasta para salir.` : `${t} sale de sumar φ; el electrón la gasta para salir.` },
            { id: 'sin', valor: En, error: 'FE-SIN-PHI', siFuera: t => v ? `${t} es toda la energía del fotón; falta pagar φ.` : `${t} frenaría a un electrón con toda la energía del fotón (${f(En, 2)} eV); falta pagar φ.` },
            { id: 'phi', valor: ph, error: 'FE-SOLO-PHI', siFuera: t => v ? `${t} es la función trabajo del metal, lo que se paga, no lo que sobra.` : `${t} corresponde a la función trabajo (${f(ph, 1)} eV): lo que se paga, no lo que sobra.` },
            { id: 'dif', valor: En - ph / 2, error: 'FE-MEDIO', siFuera: t => v ? `${t} resta solo parte de φ.` : `${t} sale de restar solo parte de φ.` },
          ], x => `${f(x, 2)} ${v ? 'eV' : 'V'}`),
          solucion: { texto: v ? 'Energía del fotón menos la función trabajo.' : ['Al fotón se le resta φ. Cada eV se frena con un voltio: ', sub('V', '0'), ` ≈ ${f(Km, 2)} V.`], ecuacion: [K, ` ≈ ${f(En, 2)} − ${f(ph, 1)} ≈ ${f(Km, 2)} eV`] },
        };
      },
    },
  };

  // ---------- Idea 2: potencia e intensidad, en fotones ----------
  const fotJ = lamNm => HC / lamNm * EV;
  const haz = (lamNm, n, rot) => ({ datos: { fotones: n, onda: ondaPx(lamNm), placa: false, fuente: 'láser', colores: { N: 'f', f: 'tinta' }, rotulos: { foton: rot } }, estado: {} });
  const EJ2 = [
    E(1, 'Un fotón en joules', ['Un fotón verde de 532 nm, ¿cuántos joules trae?'], [D.foton, D.hc, D.ev],
      [['Primero en electronvoltios:', ['E = ', frac('1240', '532'), ' ≈ 2,33 eV']], ['Después se pasa a joules:', ['E ≈ 2,33 · 1,6 × ', diez(-19), ' ≈ ', neg('3,73 × 10⁻¹⁹ J')]]], ['E ≈ ', neg('3,73 × 10⁻¹⁹ J')]),
    E(1, 'De eV a joules', ['Un fotón infrarrojo de 1240 nm, ¿qué energía tiene en joules?'], [D.foton, D.hc, D.ev],
      [['La energía es 1 eV, que es justo la equivalencia:', ['E = ', frac('1240', '1240'), ' = 1 eV = ', neg('1,6 × 10⁻¹⁹ J')]]], ['E = ', neg('1,6 × 10⁻¹⁹ J')]),
    E(1, 'La potencia de un haz', ['Un láser emite 10¹⁶ fotones por segundo, cada uno de 3,2 × 10⁻¹⁹ J. ¿Qué potencia tiene?'], [D.pot],
      [['Potencia: fotones por segundo por la energía de cada uno:', ['P = ', diez(16), ' · 3,2 × ', diez(-19), ' = ', neg('3,2 × 10⁻³ W')]]], ['P = ', neg('3,2 mW')]),
    E(1, 'Energía en cuatro segundos', ['Un puntero de 5 mW se enciende 4 s. ¿Cuánta energía de luz emite?'], ['Energía = potencia · tiempo'],
      [['5 mW son 5 × 10⁻³ J cada segundo:', ['Energía = 5 × ', diez(-3), ' · 4 = ', neg('0,02 J')]]], ['Energía = ', neg('0,02 J')]),
    E(1, 'Contar en dos segundos', ['Una fuente emite 3 × 10¹⁵ fotones por segundo. ¿Cuántos emite en 2 s?'], [D.pot],
      [['Se multiplica la tasa por el tiempo:', ['3 × ', diez(15), ' · 2 = ', neg('6 × 10¹⁵'), ' fotones']]], [neg('6 × 10¹⁵'), ' fotones']),
    E(2, 'Fotones por segundo', ['Un láser rojo de 620 nm emite 2 mW. ¿Cuántos fotones por segundo salen?'], [D.foton, D.hc, D.ev, D.pot],
      [['Cada fotón trae 2 eV, que son 3,2 × 10⁻¹⁹ J:', ['E = ', frac('1240', '620'), ' = 2 eV']], ['La potencia se reparte entre ellos:', [N, ' = ', frac(['2 × ', diez(-3)], ['3,2 × ', diez(-19)]), ' = ', neg('6,25 × 10¹⁵')]]], [N, ' = ', neg('6,25 × 10¹⁵'), ' por segundo']),
    E(2, 'La antena de un celular', ['Un celular emite 1 W de ondas de 900 MHz. ¿Cuántos fotones por segundo son?'], [D.h, D.foton, D.pot, '1 MHz = 10⁶ Hz'],
      [['La energía de cada fotón de 900 MHz:', ['E = 6,63 × ', diez(-34), ' · 9 × ', diez(8), ' ≈ 5,97 × ', diez(-25), ' J']], ['Con 1 J cada segundo:', [N, ' = ', frac('1', ['5,97 × ', diez(-25)]), ' ≈ ', neg('1,7 × 10²⁴')]]], [N, ' ≈ ', neg('1,7 × 10²⁴'), ' por segundo']),
    E(2, 'Cuánto tarda', ['Un láser de 620 nm y 1 mW, ¿cuánto tarda en emitir 10¹⁸ fotones?'], [D.foton, D.hc, D.ev, D.pot],
      [['Cada fotón trae 2 eV, que son 3,2 × 10⁻¹⁹ J:', ['E = ', frac('1240', '620'), ' = 2 eV']], ['Todos juntos suman:', ['Energía = ', diez(18), ' · 3,2 × ', diez(-19), ' = 0,32 J']], ['Con 10⁻³ J cada segundo:', ['t = ', frac('0,32', diez(-3)), ' = ', neg('320 s')]]], ['t = ', neg('320 s')]),
    E(2, 'La intensidad', ['Un haz de 3 mW cae en una mancha de 2 mm². ¿Qué intensidad tiene?'], [D.pot, '1 mm² = 10⁻⁶ m²'],
      [['La potencia se reparte en el área:', ['I = ', frac(['3 × ', diez(-3)], ['2 × ', diez(-6)]), ' = ', neg('1500 W/m²')]]], ['I = ', neg('1500 W/m²')]),
    E(2, 'Los que llegan al detector', ['Un detector de 1 cm² recibe 3,2 W/m² de luz de 620 nm. ¿Cuántos fotones le llegan cada segundo?'], [D.foton, D.hc, D.ev, D.pot, '1 cm² = 10⁻⁴ m²'],
      [['La potencia sobre el detector:', ['P = 3,2 · ', diez(-4), ' = 3,2 × ', diez(-4), ' W']], ['Cada fotón de 620 nm trae 2 eV, que son 3,2 × 10⁻¹⁹ J. Se divide entre esa energía:', [N, ' = ', frac(['3,2 × ', diez(-4)], ['3,2 × ', diez(-19)]), ' = ', neg('10¹⁵')]]], [N, ' = ', neg('10¹⁵'), ' por segundo']),
    E(3, 'Igual potencia, dos colores', ['Dos láseres emiten la misma potencia: uno de 400 nm y otro de 600 nm. ¿Cuántas veces más fotones emite el de 600 nm?'], [D.foton, D.pot],
      [['La energía de cada fotón es inversa a λ, así que el de 600 nm lleva menos:', [frac([sub(N, '600')], [sub(N, '400')]), ' = ', frac('600', '400'), ' = ', neg('1,5')]], ['B pone la razón al revés; C supone igual número; D eleva al cuadrado; E suma las longitudes y divide por 400.']],
      ['La ', neg('A'), ': 1,5 veces'], { alternativas: ['1,5', '0,67', '1', '2,25', '2,5'] }),
    E(3, 'Igual número, dos colores', ['Dos láseres emiten el mismo número de fotones por segundo: uno de 400 nm y otro de 800 nm. ¿Cuántas veces es la potencia del primero respecto del segundo?'], [D.foton, D.pot],
      [['Con el mismo N, la potencia sigue a la energía de cada fotón:', [frac([sub('P', '400')], [sub('P', '800')]), ' = ', frac('800', '400'), ' = ', neg('2')]], ['A supone igual potencia; B invierte la razón; D eleva al cuadrado; E promedia las dos longitudes (600) y divide entre 800.']],
      [neg('C'), ': 2 veces'], { alternativas: ['1', '0,5', '2', '4', '0,75'] }),
    E(3, 'De fotones a corriente', ['Un láser de 3,1 mW y 400 nm ilumina una placa. De cada 1000 fotones sale un electrón. ¿Qué corriente dan los electrones?'], [D.foton, D.hc, D.ev, D.pot, D.e, 'Corriente = carga de los electrones de cada segundo'],
      [['Cada fotón trae 3,1 eV:', [N, ' = ', frac(['3,1 × ', diez(-3)], ['3,1 · 1,6 × ', diez(-19)]), ' = 6,25 × ', diez(15)]], ['Sale un electrón de cada 1000: 6,25 × 10¹² por segundo.', ['I = 6,25 × ', diez(12), ' · 1,6 × ', diez(-19), ' = ', neg('10⁻⁶ A')]], ['A cuenta un electrón por fotón; B usa la energía en eV como si fueran joules; C olvida la carga; E divide por 1000 dos veces.']],
      ['La ', neg('D'), ': 10⁻⁶ A'], { alternativas: ['10⁻³ A', '1,6 × 10⁻²⁵ A', '6,25 × 10¹² A', '10⁻⁶ A', '10⁻⁹ A'] }),
    E(3, 'El foco y su luz', ['Un foco de 100 W convierte el 5 % en luz visible de unos 550 nm. ¿Cuántos fotones visibles emite por segundo?'], [D.foton, D.hc, D.ev, D.pot],
      [['Solo 5 W son luz visible. Cada fotón trae:', ['E = ', frac('1240', '550'), ' · 1,6 × ', diez(-19), ' ≈ 3,61 × ', diez(-19), ' J']], ['Entonces:', [N, ' = ', frac('5', ['3,61 × ', diez(-19)]), ' ≈ ', neg('1,39 × 10¹⁹')]], ['B usa los 100 W enteros; C usa la energía en eV sin pasarla a joules; D multiplica por la energía; E olvida el 5 % y la conversión a joules.']],
      ['La ', neg('A'), ': 1,39 × 10¹⁹'], { alternativas: ['1,39 × 10¹⁹', '2,77 × 10²⁰', '2,22', '1,8 × 10⁻¹⁸', '44,4'] }),
    E(3, 'Un pulso corto', ['Un láser de 1 mW y 496 nm se enciende 0,1 s. ¿Cuántos fotones emite?'], [D.foton, D.hc, D.ev, D.pot],
      [['Cada fotón trae 2,5 eV, es decir 4 × 10⁻¹⁹ J:', ['E = ', frac('1240', '496'), ' = 2,5 eV']], ['En 0,1 s la energía es 10⁻⁴ J:', [frac(diez(-4), ['4 × ', diez(-19)]), ' = ', neg('2,5 × 10¹⁴')]], ['A olvida el tiempo (2,5 × 10¹⁵); C usa la energía en eV; D divide entre el tiempo; E multiplica por la energía.']],
      ['La ', neg('B'), ': 2,5 × 10¹⁴'], { alternativas: ['2,5 × 10¹⁵', '2,5 × 10¹⁴', '4 × 10⁻⁵', '2,5 × 10¹⁶', '4 × 10⁻²³'] }),
  ];
  const RES2 = [[1, 405], [4, 620], [8, 496]], RES2I = [[3, 2], [6, 4], [9, 5]], RES2T = [[2, 496, 1], [4, 620, 5], [1, 496, 2]];
  const AHORA2 = [[5, 450], [2, 650], [10, 532], [1, 589], [50, 780], [5, 405], [2, 532], [10, 650], [1, 450], [50, 532], [5, 650], [2, 780]];
  const fotones = {
    id: 'fotones',
    titulo: 'La potencia es contar fotones',
    pregunta: '¿Qué cambia en un haz cuando sube su potencia?',
    temas: ['Fotones: potencia e intensidad'],
    pieza: 'fis-fotones',
    aprendizaje: 'La potencia es fotones por segundo por la energía de cada uno.',
    actividad: 'Subir la potencia de un láser verde y contar los paquetes que llegan.',
    lee: { tarjetas: [
      { titulo: 'La potencia', texto: ['La potencia de un haz, P, es la energía que entrega cada segundo. Se mide en watts (W): 1 W es 1 J por segundo. Un puntero láser anda por milivatios, mW.'] },
      { titulo: 'La intensidad', texto: ['La intensidad, I, es la potencia repartida en el área donde cae: W/m². La misma potencia en una mancha chica da más intensidad.'] },
      { titulo: 'Qué mirar al jugar', texto: ['El láser verde emite paquetes iguales. Sube su potencia y deja correr el tiempo: mira cuántos paquetes llegan al detector y si cambia la energía de cada uno.'], dibujo: FIG(haz(532, 4, 'láser verde').datos, 'fis-fotones') },
    ] },
    ejemplos: EJ2,
    juega: visto({
      consigna: 'Un láser verde de 532 nm apunta a un detector; los paquetes corren en cámara lenta. Sube su potencia y mira cuántos llegan.',
      voz: 'El tamaño de cada paquete no cambia; mira cuántos hay.',
      mision: { texto: 'Haz que en 1 s lleguen más de 10¹⁶ fotones.', logrado: val => val.P * 1e-3 / fotJ(532) * val.t > 1e16,
        bien: 'Más potencia o más tiempo: más fotones, cada uno igual.', pista: 'Sube la potencia y lleva el tiempo a 1 s.' },
      leyenda: [{ s: 'P', t: 'potencia del láser' }, { s: 't', t: 'tiempo que lleva encendido' }, { s: N, t: 'fotones que salen cada segundo' }],
      controles: [
        { id: 'P', etiqueta: 'P', min: 1, max: 5, paso: 1, inicio: 2, unidad: 'mW', decimales: 0 },
        { id: 't', etiqueta: 't', min: 0, max: 1, paso: 0.05, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.25 } },
      ],
      // Animación (15 nov): el haz corre (dato avance de fis-fotones) y la lectura cuenta los que llegaron: N·t.
      dibujo: (val, vivo) => { const d = haz(532, 2 * val.P, `verde: ${f(HC / 532, 2)} eV cada uno`); d.datos.avance = 512 * vivo.t; return d; },
      // N va con las tres cifras que se leen, para que N·t salga con la cuenta del alumno.
      lectura: val => { const n = Number((val.P * 1e-3 / fotJ(532)).toPrecision(3)); return [N, ` ≈ ${cient(n)} por segundo · en ${f(val.t, 2)}\u00a0s: ${cient(n * val.t)}`]; },
      minimo: 3,
    }),
    predice: {
      pregunta: 'Un láser rojo (650 nm) y uno azul (450 nm) tienen la misma potencia, 1 mW. ¿Cuál emite más fotones por segundo?',
      datos: ['1 mW son 10⁻³ J cada segundo', 'Un fotón rojo de 650 nm trae 1,91 eV y uno azul de 450 nm, 2,76 eV'],
      opciones: [
        { id: 'c', texto: 'El rojo', correcta: true },
        { id: 'azul', texto: 'El azul', error: 'FT-AZUL', siFuera: 'El azul lleva más energía por fotón, es cierto. Por eso necesita menos fotones para 1 mW.' },
        { id: 'igual', texto: 'Los dos igual', error: 'FT-IGUAL', siFuera: 'Igual número sería cierto con fotones de igual energía. Aquí difieren.' },
      ],
      dibujo: haz(450, 7, `azul, 1 mW: ${f(HC / 450, 2)} eV cada uno`),
      revelar: haz(650, 10, `rojo, 1 mW: ${f(HC / 650, 2)} eV cada uno`),
      coincide: `Coincide: el rojo manda unas ${f((HC / 450) / (HC / 650), 2)} veces más fotones por segundo.`,
    },
    mira: {
      haz: ['Cuenta los fotones', 'Cambia al láser azul'],
      datos: haz(650, 10, `rojo: ${f(HC / 650, 2)} eV`).datos,
      pasos: [
        { estado: {}, texto: 'Un fotón lleva h por c entre λ: la constante de Planck por la rapidez de la luz, entre su longitud de onda. En eV·nm, hc vale 1240.', ecuacion: ['E = ', frac('1240', '650'), ` ≈ ${f(HC / 650, 2)} eV ≈ `, ...cientP(fotJ(650)), ' J'] },
        { estado: {}, texto: '1 mW son 10⁻³ J cada segundo, repartidos en fotones.', ecuacion: [N, ' = ', frac('P', 'E'), ' ≈ ', ...cientP(1e-3 / fotJ(650)), ' por segundo'] },
        { estado: {}, texto: 'El azul lleva más por fotón: le bastan menos.', ecuacion: [N, ' azul ≈ ', ...cientP(1e-3 / fotJ(450)), ' por segundo'] },
      ],
    },
    regla: {
      texto: 'La potencia de la luz es el número de fotones por segundo por la energía de cada uno. La intensidad, I, reparte esa potencia en el área A donde cae.',
      ecuacion: ['P = ', { llave: [N], nota: 'cuántos', color: 'c-f' }, ' · ', { llave: ['h', fr], nota: 'cada fotón', color: 'c-h' }, '   ·   ', 'I = ', frac('P', 'A')],
      condicion: 'la luz es de una sola frecuencia y N cuenta fotones por segundo, con la energía de cada fotón en joules.',
    },
    mundo: {
      hecho: 'El ojo llega a notar un solo fotón',
      parrafos: [
        'En 2016, un equipo de Viena y Nueva York armó una fuente que entrega los fotones de uno en uno. Personas en una cámara a oscuras debían decir en cuál de dos momentos les había llegado la luz.',
        'Las personas acertaron más veces de lo que se esperaría solo por azar. No significa que siempre lo vean, pero sí que la retina responde a un paquete de luz.',
      ],
      pregunta: {
        texto: 'Un destello de 4 × 10⁻¹⁹ J está hecho de fotones de 2 × 10⁻¹⁹ J cada uno. ¿Cuántos fotones tiene?',
        opciones: [
          { id: 'c', texto: '2 fotones', correcta: true },
          { id: 'por', texto: '8 × 10⁻³⁸ fotones', error: 'FT-SIN-F', siFuera: 'Multiplicaste las dos energías; para contar fotones se divide la total entre la de uno.' },
          { id: 'uno', texto: '1 fotón', error: 'FT-IGUAL', siFuera: 'Un solo fotón tendría 2 × 10⁻¹⁹ J, la mitad del destello.' },
        ],
        porque: 'La energía total dividida entre la de cada fotón da el número: 4 entre 2 es 2.',
      },
      fuente: 'Tinsley y otros, «Direct detection of a single-photon by humans», Nature Communications, 2016.',
    },
    resuelve: {
      pieza: 'fis-fotones',
      generar(s) {
        const tipo = ((s % 3) + 3) % 3, v = Math.floor(s / 3);
        if (tipo === 0) {
          const [P, lam] = caso(RES2, v), En = fotJ(lam), n = P * 1e-3 / En;
          return { enunciado: [`Un láser de ${f(lam, 0)} nm emite ${f(P, 0)} mW. ¿Cuántos fotones salen cada segundo?`], datos: [D.foton, D.hc, D.ev, D.pot],
            pasos: [paso('pide', 'Piden el número de fotones por segundo, N.'), paso('datos', `${f(P, 0)} mW de luz de ${f(lam, 0)} nm.`),
              paso('regla', 'La potencia se reparte en fotones iguales:', [N, ' = ', frac('P', 'E')]),
              paso('cuentas', 'La energía de un fotón en joules y la división:', ['E ≈ ', ...cientP(En), ' J', '   ·   ', N, ' ≈ ', ...cientP(n)]),
              paso('sentido', 'Un número enorme: un haz débil ya trae más fotones que personas en la Tierra.')],
            respuesta: [N, ' ≈ ', neg(cient(n)), ' por segundo'] };
        }
        if (tipo === 1) {
          const [P, A] = caso(RES2I, v), I = P * 1e-3 / (A * 1e-6);
          return { enunciado: [`Un haz de ${f(P, 0)} mW cae sobre una mancha de ${f(A, 0)} mm². ¿Qué intensidad tiene?`], datos: [D.pot, '1 mm² = 10⁻⁶ m²'],
            pasos: [paso('pide', 'Piden la intensidad, en W/m².'), paso('datos', `${f(P, 0)} mW y un área de ${f(A, 0)} mm².`),
              paso('regla', 'La intensidad es la potencia entre el área:', ['I = ', frac('P', 'A')]),
              paso('cuentas', 'Se pasa todo a watts y metros cuadrados:', ['I = ', frac([`${f(P, 0)} × `, diez(-3)], [`${f(A, 0)} × `, diez(-6)]), ` = ${f(I, 0)} W/m²`]),
              paso('sentido', 'Es mucho más que la luz del mediodía en poco espacio: por eso el láser daña la vista.')],
            respuesta: ['I = ', neg(`${f(I, 0)} W/m²`)] };
        }
        const [n0, lam, P] = caso(RES2T, v), En = fotJ(lam), total = n0 * 1e18 * En, t = total / (P * 1e-3);
        return { enunciado: [`Un láser de ${f(lam, 0)} nm y ${f(P, 0)} mW, ¿cuánto tarda en emitir ${n0} × 10¹⁸ fotones?`], datos: [D.foton, D.hc, D.ev, D.pot],
          pasos: [paso('pide', 'Piden el tiempo, en segundos.'), paso('datos', `${n0} × 10¹⁸ fotones de ${f(lam, 0)} nm y ${f(P, 0)} mW.`),
            paso('regla', 'La energía de todos los fotones, entre la potencia:', ['t = ', frac([N, '·E'], 'P')]),
            paso('cuentas', 'La energía total y la división:', ['Energía ≈ ', ...cientP(total), ' J', '   ·   ', `t ≈ ${f(t, 0)} s`]),
            paso('sentido', 'Con más potencia, los mismos fotones saldrían antes.')],
          respuesta: ['t ≈ ', neg(`${f(t, 0)} s`)] };
      },
    },
    ahoraTu: {
      generar(s) {
        const [P, lam] = caso(AHORA2, s), En = fotJ(lam), n = P * 1e-3 / En;
        return {
          pregunta: [`Un láser de ${f(lam, 0)} nm emite ${f(P, 0)} mW. ¿Cuántos fotones por segundo emite?`],
          datos: [D.foton, D.hc, D.ev, D.pot],
          opciones: opciones(n, [
            { id: 'ev', valor: P * 1e-3 / (HC / lam), error: 'FT-EV', siFuera: t => `Salen ${t} si divides entre la energía en eV sin pasarla a joules.` },
            { id: 'por', valor: P * 1e-3 * En, error: 'FT-SIN-F', siFuera: t => `Salen ${t} si multiplicas la potencia por la energía; se divide.` },
            { id: 'w', valor: P / En, error: 'ES-UNIDAD', siFuera: t => `Salen ${t} si usas mW como si fueran W: mil veces de más.` },
          ], x => `${cient(x)} por segundo`),
          solucion: { texto: 'Potencia entre la energía de un fotón, en joules.', ecuacion: [N, ' ≈ ', frac(cientP(P * 1e-3), cientP(En)), ' ≈ ', ...cientP(n)] },
        };
      },
    },
  };

  // ---------- Idea 3: cuerpo negro y Planck ----------
  // Cambia: la temperatura · Permanece: la franja visible y la forma de campana asimétrica ·
  // Progresa: el pico que se corre hacia λ cortas al calentar · Se reserva: un horno a 1000 K (pico en infrarrojo) ·
  // Debe verse: λmáx · T es constante; y la curva cae a λ cortas porque la energía va en paquetes hf.
  const HCK = 1.4388e7; // hc/k en nm·K
  const planck = (l, Tk) => 1 / (Math.pow(l, 5) * (Math.exp(HCK / (l * Tk)) - 1));
  const curvaT = (Tk, desde) => {
    const lm = WIEN / Tk, pico = planck(lm, Tk), pts = [];
    for (let k = 1; k <= 90; k++) { const l = k * 3000 / 90; pts.push([l, planck(l, Tk) / pico]); }
    return { curva: { puntos: pts, color: 'h', desde }, punto: { x: lm, y: 1, color: 'i', rotulo: `λmáx ${igR(lm, 0)} ${f(lm, 0)} nm`, guias: true, desde } };
  };
  const negro = (Tks, extra = {}) => {
    const cs = Tks.map(t => curvaT(t));
    return Object.assign({
      x: { min: 0, max: 3000, paso: 500, nombre: 'λ', unidad: 'nm', decimales: 0 },
      y: { min: 0, max: 1.6, paso: 0.4, nombre: 'Luz, relativa al pico', decimales: 1 },
      curvas: [{ puntos: [[400, 0], [400, 1.6]], color: 'tinta', discontinua: true, rotulo: 'visible', en: [770, 1.27] }, { puntos: [[700, 0], [700, 1.6]], color: 'tinta', discontinua: true }].concat(cs.map(c => c.curva)),
      puntos: cs.map(c => c.punto),
    }, extra);
  };
  const EJ3 = [
    E(1, 'El pico del Sol', ['El Sol se comporta como un cuerpo negro a 5800 K. ¿En qué longitud de onda está su pico?'], [D.wien],
      [['Se divide b entre la temperatura:', [lmax, ' = ', frac(['2,9 × ', diez(-3), ' m·K'], '5800 K'), ' = ', neg('5 × 10⁻⁷ m')]]], [lmax, ' = ', neg('500 nm')]),
    E(1, 'Un filamento de foco', ['Un filamento está a 2900 K. ¿Dónde cae el pico de su radiación?'], [D.wien],
      [['Con b en nm·K queda directo:', [lmax, ' = ', frac(['2,9 × ', diez(6)], '2900'), ' = ', neg('1000 nm')]], ['Es infrarrojo: el foco gasta casi todo en calor.']], [lmax, ' = ', neg('1000 nm')]),
    E(1, 'La temperatura desde el pico', ['El pico de una estrella está en 580 nm. ¿A qué temperatura está?'], [D.wien],
      [['Se despeja la temperatura:', [T, ' = ', frac(['2,9 × ', diez(6)], '580'), ' = ', neg('5000 K')]]], [T, ' = ', neg('5000 K')]),
    E(1, 'Un paquete del horno', ['Un horno emite radiación de 2900 nm. ¿Qué energía lleva cada paquete, en eV?'], [D.foton, D.hc],
      [['Planck: cada paquete de esa luz lleva hc/λ:', ['E = ', frac('1240', '2900'), ' ≈ ', neg('0,43 eV')]]], ['E ≈ ', neg('0,43 eV')]),
    E(1, 'Más caliente', ['Un metal pasa de 1450 K a 2900 K. ¿Qué le pasa a la longitud de onda del pico?'], [D.wien],
      [['El producto λ máx por T no cambia. Si T se duplica, λ máx queda a la mitad:', [lmax, ': ', '2000 nm → ', neg('1000 nm')]]], ['Queda a la ', neg('mitad')]),
    E(2, 'Primero, a kelvin', ['La superficie de una plancha está a 27 °C. ¿Dónde está el pico de su radiación?'], [D.wien, D.kelvin],
      [['La ley pide kelvin:', [T, ' = 27 + 273 = 300 K']], ['Luego Wien:', [lmax, ' = ', frac(['2,9 × ', diez(6)], '300'), ' ≈ ', neg('9667 nm')]]], [lmax, ' ≈ ', neg('9667 nm')]),
    E(2, 'Una estrella azul', ['Una estrella tiene su pico en 290 nm. ¿A qué temperatura está?'], [D.wien],
      [['Se despeja la temperatura:', [T, ' = ', frac(['2,9 × ', diez(6)], '290'), ' = ', neg('10 000 K')]]], [T, ' = ', neg('10 000 K')]),
    E(2, 'Dos estrellas', ['La estrella A tiene su pico en 400 nm y la B en 800 nm. ¿Cuál está más caliente y cuántas veces?'], [D.wien],
      [['Como λ máx por T no cambia, la de pico corto es la caliente:', [frac(sub(T, 'A'), sub(T, 'B')), ' = ', frac('800', '400'), ' = ', neg('2')]]], ['A, el ', neg('doble')]),
    E(2, 'El carbón encendido', ['Un carbón está a 727 °C. ¿Dónde cae su pico?'], [D.wien, D.kelvin],
      [['Se pasa a kelvin:', [T, ' = 727 + 273 = 1000 K']], ['Con Wien:', [lmax, ' = ', frac(['2,9 × ', diez(6)], '1000'), ' = ', neg('2900 nm')]]], [lmax, ' = ', neg('2900 nm')]),
    E(2, 'Un paquete del pico', ['El Sol tiene su pico en 500 nm. ¿Qué energía lleva cada paquete de esa luz?'], [D.foton, D.hc],
      [['Planck: cada paquete lleva hc/λ:', ['E = ', frac('1240', '500'), ' = ', neg('2,48 eV')]]], ['E = ', neg('2,48 eV')]),
    E(3, 'Cuánto se corre el pico', ['Un cuerpo pasa de 1500 K a 3000 K. ¿Cuánto disminuye la longitud de onda de su pico?'], [D.wien],
      [['Antes y después:', [frac(['2,9 × ', diez(6)], '1500'), ' ≈ 1933 nm', '   ·   ', frac(['2,9 × ', diez(6)], '3000'), ' ≈ 967 nm']], ['Restando los dos picos sale unos 967 nm. A es el pico inicial; B resta las temperaturas; C divide otra vez entre 2; E suma los dos picos.']],
      ['La ', neg('D'), ': unos 967 nm'], { alternativas: ['1933 nm', '1500 nm', '483 nm', '967 nm', '2900 nm'], }),
    E(3, 'El factor entre picos', ['Un cuerpo pasa de 27 °C a 327 °C. ¿Qué le pasa a la longitud de onda de su pico?'], [D.wien, D.kelvin],
      [['En kelvin pasa de 300 K a 600 K:', ['27 + 273 = 300', '   ·   ', '327 + 273 = 600']], ['La temperatura se duplica, así que λ máx queda a la mitad. A usa °C y cree que se divide entre 12; C la duplica; D cree que no cambia; E la divide entre 4.']],
      ['La ', neg('B'), ': se reduce a la mitad'], { alternativas: ['Queda dividida entre 12', 'Se reduce a la mitad', 'Se duplica', 'No cambia', 'Queda dividida entre 4'] }),
    E(3, 'Ordenar estrellas', ['Tres estrellas tienen sus picos en 700 nm, 580 nm y 450 nm. ¿Cuál es la de 450 nm respecto de las otras?'], [D.wien],
      [['A pico más corto, mayor temperatura:', [frac(['2,9 × ', diez(6)], '450'), ' ≈ 6444 K']], ['Las otras dan unos 5000 K y 4143 K. A invierte el orden; B cree que el pico no depende de la temperatura; D y E confunden pico con brillo total.']],
      ['La ', neg('C'), ': es la más caliente'], { alternativas: ['Es la más fría', 'Están las tres a la misma temperatura', 'Es la más caliente', 'Es la que más brilla, sin duda', 'Es la de menor tamaño'] }),
    E(3, 'Energía del paquete en el pico', ['Una estrella está a 6000 K. ¿Qué energía lleva un paquete de la longitud de onda de su pico?'], [D.wien, D.foton, D.hc],
      [['Primero el pico:', [lmax, ' = ', frac(['2,9 × ', diez(6)], '6000'), ' ≈ 483 nm']], ['Después la energía del paquete:', ['E ≈ ', frac('1240', '483,3'), ' ≈ ', neg('2,57 eV')]], ['A usa 6000 K como longitud en nm; B usa 2,9 × 10⁻³, la constante en m·K, y toma el resultado como nm; C divide la temperatura entre hc; D multiplica por la temperatura.']],
      ['La ', neg('E'), ': 2,57 eV'], { alternativas: ['0,21 eV', '2,6 × 10⁹ eV', '4,84 eV', '7,44 × 10⁶ eV', '2,57 eV'] }),
    E(3, 'Cuánto se calentó', ['El pico de un filamento pasa de 1000 nm a 800 nm. ¿En cuántos kelvin subió su temperatura?'], [D.wien],
      [['Las temperaturas son:', [frac(['2,9 × ', diez(6)], '1000'), ' = 2900 K', '   ·   ', frac(['2,9 × ', diez(6)], '800'), ' = 3625 K']], ['La subida es 3625 − 2900 = 725 K. A da la temperatura final; C la inicial; D restó las longitudes; E multiplica de más la subida por 0,8.']],
      ['La ', neg('B'), ': 725 K'], { alternativas: ['3625 K', '725 K', '2900 K', '200 K', '580 K'] }),
  ];
  const RES3L = [['el metal de un herrero', 1450], ['una estrella como Sirio', 9700], ['un soplete', 3200]];
  const RES3T = [['una estrella', 290], ['una lámpara halógena', 870], ['una brasa apagada', 2000]];
  const deQue = que => /^el /.test(que) ? `del ${que.slice(3)}` : `de ${que}`;
  const AHORA3 = [['l', 'una estrella roja', 3000], ['T', 'una estrella azul', 10000], ['l', 'el filamento de un foco', 2900], ['T', 'el Sol', 5800], ['l', 'la piel humana', 310], ['T', 'una brasa', 1200],
    ['l', 'una estrella naranja', 4500], ['T', 'el hierro al rojo blanco', 1800], ['l', 'un horno de vidrio', 1600], ['T', 'una estrella amarilla', 5500]];
  const cuerpo = {
    id: 'cuerpo-negro',
    titulo: 'Más caliente, pico más corto',
    pregunta: '¿Qué le pasa a la luz de un cuerpo cuando se calienta más?',
    temas: ['Radiación del cuerpo negro y Planck'],
    pieza: 'ejes',
    aprendizaje: 'El pico de la radiación se corre a λ más corta al subir la temperatura.',
    actividad: 'Cambiar la temperatura y seguir el pico de la curva de radiación.',
    lee: { tarjetas: [
      { titulo: 'Todo brilla', texto: ['Todo cuerpo emite radiación por tener temperatura. Un cuerpo negro es un modelo ideal que absorbe toda la luz que le llega; su radiación depende solo de la temperatura ', T, ', en kelvin.'] },
      { titulo: 'La curva y su pico', texto: ['La curva muestra cuánta luz emite en cada longitud de onda. El punto más alto es el pico, en ', lmax, '. La franja entre 400 y 700 nm es la luz que vemos.'], dibujo: FIG(negro([4000])) },
      { titulo: 'Qué mirar al jugar', texto: ['Cambia la temperatura y sigue al punto del pico: hacia dónde se mueve respecto de la franja visible.'] },
    ] },
    ejemplos: EJ3,
    juega: visto({
      consigna: 'La curva muestra cómo reparte su luz un cuerpo negro, relativa a su propio pico. Su temperatura sube y baja sola: mira el pico.',
      voz: 'Sigue al punto del pico respecto de la franja visible.',
      mision: { texto: 'Pon el pico dentro del visible, por debajo de 500 nm.', logrado: val => WIEN / val.T < 500 && WIEN / val.T > 400,
        bien: 'El pico cae en la luz azul verdosa.', pista: 'Hace falta una temperatura alta.' },
      leyenda: [{ s: T, t: 'temperatura del cuerpo, en kelvin' }, { s: lmax, t: 'longitud de onda del pico' }, { s: 'λ', t: 'longitud de onda de la luz' }],
      controles: [{ id: 'T', etiqueta: 'T', color: 'c-h', min: 3000, max: 7000, paso: 1000, inicio: 5000, unidad: 'K', decimales: 0, auto: { velocidad: 1000, modo: 'rebota' } }],
      dibujo: val => ({ datos: negro([val.T]), estado: {} }),
      lectura: val => ['Con ', T, `\u00a0=\u00a0${f(val.T, 0)}\u00a0K, `, lmax, `\u00a0${igR(WIEN / val.T, 0)}\u00a0${f(WIEN / val.T, 0)}\u00a0nm`],
      minimo: 3,
      arrastres: [{ id: 'pico', etiqueta: 'pico de la curva', color: 'c-i',
        donde: val => { const g = EJ().geometria(negro([val.T])); return { x: g.X(WIEN / val.T), y: g.Y(1) }; },
        mover: (pt, val) => ({ T: WIEN / Math.max(1, EJ().geometria(negro([val.T])).Xi(pt.x)) }) }],
    }),
    predice: {
      pregunta: ['Un horno de cerámica está a ', T, ' = 1000 K. ¿En qué zona del espectro está el pico de su radiación?'],
      datos: ['Luz visible: entre 400 y 700 nm', 'Infrarrojo: más de 700 nm; ultravioleta: menos de 400 nm'],
      opciones: [
        { id: 'c', texto: 'En el infrarrojo', correcta: true },
        { id: 'rojo', texto: 'En el rojo visible: se ve rojizo', error: 'CN-ROJO', siFuera: 'El brillo rojizo que vemos es la cola visible. El pico está más allá, en λ larga.' },
        { id: 'uv', texto: 'En el ultravioleta', error: 'CN-UV', siFuera: 'El ultravioleta sería el pico de algo más caliente que el Sol, a más de 7250 K.' },
        { id: 'nada', texto: 'No emite: no está en llamas', error: 'CN-LLAMA', siFuera: 'Todo cuerpo con temperatura emite. A 1000 K, casi todo en infrarrojo.' },
      ],
      dibujo: { datos: negro([]), estado: {} },
      revelar: { datos: negro([1000]), estado: {} },
      coincide: 'Coincide: el pico está en 2900 nm, lejos de la franja visible.',
    },
    mira: {
      haz: ['Marca el pico', 'Explica la forma'],
      datos: negro([5800], { curvas: negro([5800]).curvas.map((c, i) => Object.assign({}, c, { desde: i < 2 ? 0 : 1 })), puntos: [Object.assign({}, curvaT(5800).punto, { desde: 2 })] }),
      pasos: [
        { estado: { corte: 1 }, texto: 'El Sol se parece a un cuerpo negro a unos 5800 K.', ecuacion: [T, ' = 5800 K'] },
        { estado: { corte: 2 }, texto: 'Ley de Wien: λ del pico por temperatura da siempre 2,9 × 10⁶ nm·K. El pico del Sol cae en el visible.', ecuacion: [lmax, ' = ', frac(['2,9 × ', diez(6), ' nm·K'], '5800 K'), ` = ${f(WIEN / 5800, 0)} nm`] },
        { estado: { corte: 2 }, texto: 'Planck explicó la forma de la curva: la energía sale en paquetes, y los de onda corta son escasos.', ecuacion: ['E = hf = hc/λ'] },
      ],
    },
    regla: {
      texto: 'Ley de Wien: un cuerpo negro más caliente emite con el pico a menor longitud de onda. La forma de la curva se explica con energía en paquetes: cada uno lleva h por su frecuencia f, como propuso Planck.',
      ecuacion: [lmax, ' · ', T, ' = 2,9 × ', diez(-3), ' m·K', '   ·   ', 'E = ', { llave: ['hf'], nota: 'un paquete' }],
      condicion: 'el cuerpo es ideal (absorbe toda la luz) y la temperatura va en kelvin. Los cuerpos reales se acercan a esta curva.',
    },
    mundo: {
      hecho: 'El cielo entero brilla en microondas',
      parrafos: [
        'En cualquier dirección del cielo llega una radiación muy débil que viene de cuando el universo era joven. El satélite COBE, de la NASA, midió la forma de su curva con mucha precisión.',
        'La curva coincide casi exactamente con la de un cuerpo negro de 2,725 K, unos 270 grados bajo cero. Su pico está en las microondas, como las de un horno de cocina, pero mucho más débiles.',
      ],
      pregunta: {
        texto: 'Si el universo se enfriara a la mitad de su temperatura actual, ¿qué haría la longitud de onda del pico?',
        opciones: [
          { id: 'c', texto: 'Se duplicaría', correcta: true },
          { id: 'mitad', texto: 'Quedaría a la mitad', error: 'CN-POR', siFuera: 'Al revés: temperatura y longitud de onda del pico son inversas.' },
          { id: 'igual', texto: 'No cambiaría', error: 'CN-FIJO', siFuera: 'El pico depende de la temperatura; si ella cambia, él también.' },
        ],
        porque: 'El producto del pico por la temperatura es fijo: con la mitad de temperatura, el pico tiene el doble de longitud.',
      },
      fuente: 'NASA, ARCADE, «CMB intensity» (medida FIRAS del satélite COBE).',
    },
    resuelve: {
      pieza: 'ejes',
      generar(s) {
        const tipo = ((s % 3) + 3) % 3, v = Math.floor(s / 3);
        if (tipo === 0) {
          const [que, Tk] = caso(RES3L, v), lm = WIEN / Tk;
          return { enunciado: [`¿Dónde cae el pico de la radiación ${deQue(que)}, a ${f(Tk, 0)} K?`], datos: [D.wien], dibujo: { datos: negro([]), estado: {} },
            pasos: [paso('pide', 'Piden la longitud de onda del pico.'), paso('datos', `La temperatura es ${f(Tk, 0)} K, ya en kelvin.`),
              paso('regla', 'La ley de Wien: el pico por la temperatura es la constante b.', [lmax, ' = ', frac('b', T)]),
              paso('cuentas', 'Con b en nm·K:', [lmax, ' = ', frac(['2,9 × ', diez(6)], f(Tk, 0)), ` ≈ ${f(lm, 0)} nm`]),
              paso('sentido', lm > 700 ? 'Cae más allá de 700 nm: en el infrarrojo.' : lm < 400 ? 'Cae por debajo de 400 nm: en el ultravioleta.' : 'Cae dentro de la franja visible.')],
            respuesta: [lmax, ' ≈ ', neg(`${f(lm, 0)} nm`)] };
        }
        if (tipo === 1) {
          const [que, lm] = caso(RES3T, v), Tk = WIEN / lm;
          return { enunciado: [`El pico ${deQue(que)} está en ${f(lm, 0)} nm. ¿A qué temperatura está?`], datos: [D.wien],
            pasos: [paso('pide', 'Piden la temperatura, en kelvin.'), paso('datos', `El pico está en ${f(lm, 0)} nm.`),
              paso('regla', 'Se despeja la temperatura de la ley de Wien.', [T, ' = ', frac('b', lmax)]),
              paso('cuentas', 'Con b en nm·K:', [T, ' = ', frac(['2,9 × ', diez(6)], f(lm, 0)), ` ≈ ${f(Tk, 0)} K`]),
              paso('sentido', 'Un pico más corto pide más temperatura.')],
            respuesta: [T, ' ≈ ', neg(`${f(Tk, 0)} K`)] };
        }
        const [a, b] = caso([[200, 600], [500, 1500], [300, 900]], v);
        return { enunciado: [`La estrella A tiene su pico en ${a} nm y la B en ${b} nm. ¿Cuántas veces más caliente está A?`], datos: [D.wien],
          pasos: [paso('pide', 'Piden el cociente de temperaturas, sin hallar cada una.'), paso('datos', `Picos en ${a} nm y ${b} nm.`),
            paso('regla', 'El producto del pico por la temperatura es igual para las dos.', [sub(lmax, 'A'), '·', sub(T, 'A'), ' = ', sub(lmax, 'B'), '·', sub(T, 'B')]),
            paso('cuentas', 'La temperatura va al revés que el pico:', [frac(sub(T, 'A'), sub(T, 'B')), ' = ', frac(f(b, 0), f(a, 0)), ` = ${f(b / a, 0)}`]),
            paso('sentido', 'El pico corto es el de la estrella más caliente: A.')],
          respuesta: ['A está ', neg(`${f(b / a, 0)} veces`), ' más caliente'] };
      },
    },
    ahoraTu: {
      generar(s) {
        const [pide, que, Tk] = caso(AHORA3, s), lm = WIEN / Tk;
        if (pide === 'l') return {
          pregunta: ['¿En qué longitud de onda tiene su pico ', que, ', a ', T, ` = ${f(Tk, 0)} K?`],
          datos: [D.wien],
          opciones: opciones(lm, [
            { id: 'celsius', valor: WIEN / (Tk - 273), error: 'CN-CELSIUS', siFuera: t => `Así sale ${t}: usaste la temperatura en °C, y Wien pide kelvin.` },
            { id: 'por', valor: Tk * 2.9, error: 'CN-POR', siFuera: t => `Así sale ${t}: multiplicaste; a más temperatura, el pico es más corto.` },
            { id: 'mil', valor: lm * 1000, error: 'ES-UNIDAD', siFuera: t => `${t} tiene mil veces de más: revisa las unidades de b.` },
          ], x => `${f(x, 0)} nm`),
          solucion: { texto: 'b entre la temperatura absoluta.', ecuacion: [lmax, ' = ', frac(['2,9 × ', diez(6)], f(Tk, 0)), ` ≈ ${f(lm, 0)} nm`] },
        };
        const lp = Math.round(lm), Tr = WIEN / lp;
        return {
          pregunta: [`El pico de la radiación ${deQue(que)} está en `, lmax, ` = ${f(lp, 0)} nm. ¿A qué temperatura está?`],
          datos: [D.wien],
          opciones: opciones(Tr, [
            { id: 'celsius', valor: Tr - 273, error: 'CN-CELSIUS', siFuera: t => `${t} está en °C; Wien da kelvin.` },
            { id: 'por', valor: lp * 2.9, error: 'CN-POR', siFuera: t => `Así sale ${t}: multiplicaste; temperatura y pico son inversos.` },
            { id: 'mil', valor: Tr * 1000, error: 'ES-UNIDAD', siFuera: t => `${t} tiene mil veces de más.` },
          ], x => `${f(x, 0)} K`),
          solucion: { texto: 'b entre λ máx.', ecuacion: [T, ' = ', frac(['2,9 × ', diez(6)], f(lp, 0)), ` ≈ ${f(Tr, 0)} K`] },
        };
      },
    },
  };

  // ---------- Idea 4: rayos X y láser, un fotón por salto ----------
  const espectroX = (kv, extra = {}) => {
    const lm = HC / kv, pts = [];
    let mx = 0;
    for (let k = 0; k <= 80; k++) { const l = k * 120 / 80; mx = Math.max(mx, l > lm ? (l / lm - 1) / (l * l) : 0); }
    for (let k = 0; k <= 80; k++) { const l = k * 120 / 80; pts.push([l, l > lm ? (l / lm - 1) / (l * l) / mx : 0]); }
    return Object.assign({
      x: { min: 0, max: 120, paso: 20, nombre: 'λ', unidad: 'pm', decimales: 0 },
      y: { min: 0, max: 1.2, paso: 0.4, nombre: 'Luz, relativa al pico', decimales: 1 },
      curvas: [{ puntos: pts, color: 'i' }],
      puntos: [{ x: lm, y: 0, color: 'f', rotulo: `λmín ${igR(lm, 1)} ${f(lm, 1)} pm`, desde: extra.desdeMin || 0 }],
    }, extra.datos || {});
  };
  // Los niveles sobre un eje de energía. El fotón va como un tramo del largo de su energía (sin flecha: no es el salto);
  // la flecha queda solo para el átomo que baja.
  const niveles = caso => ({
    datos: {
      min: 0, max: 2.5, paso: 0.5, cada: 1, variable: 'Energía del átomo (eV)', filas: 3, decimales: 1,
      elementos: [{ tipo: 'punto', x: 0, color: 'tinta', rotulo: 'E₁', fila: 0 }, { tipo: 'punto', x: 1.96, color: 'tinta', rotulo: caso === 'baja' ? 'E₂' : 'E₂: el átomo', fila: 0 }]
        .concat(caso === 'baja' ? [{ tipo: 'salto', a: 1.96, b: 0, color: 'f', rotulo: 'el átomo baja y sale un fotón', fila: 1 }]
          : [{ tipo: 'distancia', a: 0, b: 1.96, color: 'f', rotulo: 'fotón que pasa: 1,96 eV', fila: 1 }])
        .concat(caso === 'copia' ? [{ tipo: 'distancia', a: 0, b: 1.96, color: 'f', rotulo: 'fotón nuevo: 1,96 eV', fila: 2 }] : []),
    }, estado: {},
  });
  const E2E1 = [sub('E', '2'), ' − ', sub('E', '1')];
  const EJ4 = [
    E(1, 'La energía del electrón', ['En un tubo de rayos X hay 40 kV. ¿Con qué energía, en eV, llega cada electrón al metal?'], ['1 eV es la energía que gana un electrón al pasar por 1 V'],
      [['40 kV son 40 000 V, y cada electrón gana 1 eV por cada volt:', ['E = 40 000 eV = ', neg('40 keV')]]], ['E = ', neg('40 keV')]),
    E(1, 'El borde del espectro', ['Un tubo trabaja con 10 kV. ¿Cuál es la longitud de onda mínima de sus rayos X?'], [D.rx, D.hc],
      [['El electrón puede dar toda su energía a un solo fotón:', [lmin, ' = ', frac('1240 eV·nm', '10 000 eV'), ' = ', neg('0,124 nm')]]], [lmin, ' = ', neg('124 pm')]),
    E(1, 'Del salto a la luz', ['En un láser, un átomo baja de un nivel a otro y emite 2 eV. ¿Qué longitud de onda tiene la luz?'], [D.laser, D.hc],
      [['La energía del salto es la del fotón:', ['λ = ', frac('1240', '2'), ' = ', neg('620 nm')]]], ['λ = ', neg('620 nm'), ', roja']),
    E(1, 'De la luz al salto', ['Un láser emite luz de 310 nm. ¿Qué diferencia de energía hay entre sus niveles?'], [D.laser, D.hc],
      [['Se despeja la diferencia:', [...E2E1, ' = ', frac('1240', '310'), ' = ', neg('4 eV')]]], [...E2E1, ' = ', neg('4 eV')]),
    E(1, 'Un fotón copia', ['Un fotón de 532 nm pasa junto a un átomo excitado y lo hace emitir. ¿Cómo es el fotón nuevo?'], ['Emisión estimulada: el fotón nuevo copia al que pasa'],
      [['Copia la longitud de onda, la dirección y la fase: es la base del haz ordenado.']], ['De ', neg('532 nm'), ', igual al que pasó']),
    E(2, 'El voltaje desde el borde', ['El espectro de un tubo empieza en 62 pm. ¿Qué voltaje usa?'], [D.rx, D.hc],
      [['62 pm son 0,062 nm, y se despeja la energía:', ['e·', V, ' = ', frac('1240', '0,062'), ' = 20 000 eV']], ['Como cada electrón gana 1 eV por volt:', [V, ' = ', neg('20 kV')]]], [V, ' = ', neg('20 kV')]),
    E(2, 'Entre dos niveles', ['Un átomo baja de E₂ = −1,5 eV a E₁ = −3,4 eV. ¿Qué longitud de onda emite?'], [D.laser, D.hc],
      [['La diferencia de niveles:', [...E2E1, ' = −1,5 − (−3,4) = 1,9 eV']], ['Y la longitud de onda:', ['λ = ', frac('1240', '1,9'), ' ≈ ', neg('653 nm')]]], ['λ ≈ ', neg('653 nm')]),
    E(2, 'La frecuencia más alta', ['¿Cuál es la mayor frecuencia de los rayos X de un tubo de 41,4 kV?'], [D.heV, 'Energía del fotón: E = hf'],
      [['El fotón más energético lleva toda la energía del electrón:', [fr, ' = ', frac('41 400 eV', ['4,14 × ', diez(-15), ' eV·s']), ' ≈ ', neg('10¹⁹ Hz')]]], [fr, ' ≈ ', neg('10¹⁹ Hz')]),
    E(2, 'Rayos X de dentista', ['Un equipo dental usa 25 kV. ¿Cuál es la longitud de onda más corta que produce?'], [D.rx, D.hc],
      [['El borde es hc entre la energía:', [lmin, ' = ', frac('1240', '25 000'), ' nm ≈ ', neg('49,6 pm')]]], [lmin, ' ≈ ', neg('49,6 pm')]),
    E(2, 'El salto de un puntero verde', ['Un puntero verde emite a 532 nm. ¿Cuánta energía baja el átomo en cada fotón?'], [D.laser, D.hc],
      [['La energía del salto es la del fotón:', [...E2E1, ' = ', frac('1240', '532'), ' ≈ ', neg('2,33 eV')]]], [...E2E1, ' ≈ ', neg('2,33 eV')]),
    E(3, 'Subir el voltaje', ['Un tubo pasa de 20 kV a 50 kV. ¿Cuánto se corre el borde de su espectro?'], [D.rx, D.hc],
      [['El borde antes y después:', [frac('1240', '20 000'), ' nm = 62 pm', '   ·   ', frac('1240', '50 000'), ' nm = 24,8 pm']], ['Se corre 37,2 pm hacia λ más cortas. B suma los dos bordes; C da el borde final; D cree que no se mueve; E divide 62 entre 30 kV de diferencia.']],
      ['La ', neg('A'), ': 37,2 pm'], { alternativas: ['37,2 pm', '86,8 pm', '24,8 pm', '0 pm', '2,07 pm'] }),
    E(3, 'De keV a nanómetros', ['Un fotón de rayos X tiene 12,4 keV. ¿Cuál es su longitud de onda?'], [D.foton, D.hc],
      [['12,4 keV son 12 400 eV:', ['λ = ', frac('1240', '12 400'), ' nm = ', neg('0,1 nm')]], ['A olvida el factor kilo; B multiplica; C usa keV como MeV; E confunde nm con pm.']],
      ['La ', neg('D'), ': 0,1 nm'], { alternativas: ['100 nm', '15 376 nm', '0,0001 nm', '0,1 nm', '0,1 pm'] }),
    E(3, 'Fotones de un láser', ['Un láser de 620 nm emite 5 mW. ¿Cuántos fotones estimulados salen cada segundo, aproximadamente?'], [D.foton, D.hc, D.ev, D.pot],
      [['Cada fotón trae 2 eV = 3,2 × 10⁻¹⁹ J:', [N, ' = ', frac(['5 × ', diez(-3)], ['3,2 × ', diez(-19)]), ' ≈ ', neg('1,56 × 10¹⁶')]], ['A usa eV como J; B multiplica; D olvida el mW; E usa 620 como energía en eV.']],
      ['La ', neg('C'), ': 1,56 × 10¹⁶'], { alternativas: ['2,5 × 10⁻³', '1,6 × 10⁻²¹', '1,56 × 10¹⁶', '1,56 × 10¹⁹', '5 × 10¹³'] }),
    E(3, 'Láser y foco', ['¿Qué distingue a un láser de un foco común?'], ['El láser funciona por emisión estimulada', 'En un foco común, los átomos calientes emiten por su cuenta'],
      [['En el láser, los fotones salen copiados unos de otros: igual color, dirección y fase. En un foco cada átomo emite por su cuenta. A, C, D y E atribuyen al láser una velocidad, una carga, una energía por fotón o un origen que no tiene.']],
      [neg('B'), ': Sus fotones salen iguales y en fase'], { alternativas: ['Su luz viaja más rápido que la del foco', 'Sus fotones salen iguales y en fase', 'Sus fotones tienen carga eléctrica', 'Cada fotón suyo trae infinita energía', 'No usa átomos para emitir'] }),
    E(3, 'Acortar el borde', ['Con 25 kV un tubo tiene cierto borde. ¿Qué voltaje lo lleva a la tercera parte?'], [D.rx],
      [['El borde es inverso al voltaje, así que la tercera parte del borde pide el triple de voltaje:', [V, ' = 3 · 25 = ', neg('75 kV')]], ['A divide el voltaje; B suma 3 kV; C usa la diferencia; D sube solo el doble.']],
      ['La ', neg('E'), ': 75 kV'], { alternativas: ['8,3 kV', '28 kV', '22 kV', '50 kV', '75 kV'] }),
  ];
  const RES4 = [31, 62, 100], RES4L = [1.55, 2.5, 3.1], RES4V = [31, 24.8, 15.5];
  const AHORA4 = [['x', 25], ['l', 1.96], ['x', 40], ['l', 2.33], ['x', 50], ['l', 1.17], ['x', 80], ['l', 2.76], ['x', 20], ['l', 1.24], ['x', 8], ['l', 4.13], ['x', 30], ['l', 1.38]];
  const rayosX = {
    id: 'rayos-x-laser',
    titulo: 'Un fotón por cada salto',
    pregunta: '¿Qué fija la energía del fotón en un tubo de rayos X y en un láser?',
    temas: ['Rayos X', 'Láser'],
    pieza: 'ejes',
    aprendizaje: 'El fotón lleva la energía del salto: como máximo la que dio el voltaje, o justo E₂ − E₁.',
    actividad: 'Cambiar el voltaje de un tubo de rayos X y mirar dónde empieza el espectro.',
    lee: { tarjetas: [
      { titulo: 'El tubo de rayos X', texto: ['Un voltaje ', V, ' acelera electrones que frenan contra un metal. Al frenar, emiten fotones de rayos X. Un electrón que pasa por 1 V gana 1 eV.'], dibujo: FIG(espectroX(30)) },
      { titulo: 'El salto de un átomo', texto: ['Un átomo tiene niveles de energía. Al bajar de un nivel alto, E₂, a uno bajo, E₁, emite un fotón con la diferencia. En un láser, casi todos bajan el mismo salto.'], dibujo: Object.assign({ pieza: 'recta' }, niveles('baja')) },
      { titulo: 'Qué mirar al jugar', texto: ['El espectro muestra cuánta luz de cada longitud de onda sale del tubo. Cambia el voltaje y sigue el borde de la izquierda: la longitud de onda más corta.'] },
    ] },
    ejemplos: EJ4,
    juega: visto({
      consigna: 'En un tubo de rayos X, electrones acelerados por un voltaje frenan contra un metal. El voltaje cambia solo: mira dónde empieza el espectro.',
      voz: 'Mira el borde izquierdo de la curva.',
      mision: { texto: 'Haz que el borde del espectro quede por debajo de 30 pm.', logrado: val => HC / val.V < 30,
        bien: 'Con más voltaje, fotones de onda más corta.', pista: 'Sube el voltaje.' },
      leyenda: [{ s: V, t: 'voltaje que acelera los electrones' }, { s: lmin, t: 'longitud de onda más corta' }, { s: 'λ', t: 'longitud de onda de los rayos X' }],
      controles: [{ id: 'V', etiqueta: 'V', color: 'c-i', min: 20, max: 60, paso: 10, inicio: 30, unidad: 'kV', decimales: 0, auto: { velocidad: 10, modo: 'rebota' } }],
      dibujo: val => ({ datos: espectroX(val.V), estado: {} }),
      lectura: val => ['Con ', V, `\u00a0=\u00a0${f(val.V, 0)}\u00a0kV, `, lmin, `\u00a0${igR(HC / val.V, 1)}\u00a0${f(HC / val.V, 1)}\u00a0pm`],
      minimo: 3,
      arrastres: [{ id: 'borde', etiqueta: 'borde λ mínima del espectro', color: 'c-f',
        donde: val => { const g = EJ().geometria(espectroX(val.V)); return { x: g.X(HC / val.V), y: g.Y(0) }; },
        mover: (pt, val) => ({ V: HC / Math.max(1, EJ().geometria(espectroX(val.V)).Xi(pt.x)) }) }],
    }),
    predice: {
      pieza: 'recta',
      pregunta: 'En un láser de helio-neón, un fotón de 633 nm pasa junto a un átomo excitado y provoca que emita. ¿Cómo es el fotón nuevo?',
      datos: ['El átomo está en el nivel E₂, 1,96 eV por encima de E₁', 'Un fotón de 633 nm trae 1,96 eV'],
      opciones: [
        { id: 'c', texto: 'Idéntico: igual λ, dirección y fase', correcta: true },
        // Auditoría conceptual (30 nov, encargo-3, ficha F18): en la emisión espontánea el fotón también lleva E₂ − E₁; lo que queda al azar es la dirección y la fase.
        { id: 'azar', texto: 'De cualquier color y dirección', error: 'LS-AZAR', siFuera: 'En la emisión espontánea la dirección sale al azar, pero el color no: el salto sigue dando E₂ − E₁. La estimulada copia además la dirección y la fase.' },
        { id: 'doble', texto: 'Con el doble de energía', error: 'LS-DOBLE', siFuera: 'Se duplica la luz, no la energía de cada fotón: los dos llevan E₂ − E₁.' },
        { id: 'absorbe', texto: 'Ninguno: el átomo lo absorbe', error: 'LS-ABSORBE', siFuera: 'Lo absorbería un átomo en E₁. Este ya está arriba, en E₂.' },
      ],
      dibujo: niveles('pasa'),
      revelar: niveles('copia'),
      coincide: 'Coincide: así se suman fotones iguales y el haz del láser crece.',
    },
    mira: {
      haz: ['Calcula la λ mínima', 'Reparte la energía', 'Compáralo con un láser'],
      datos: espectroX(40, { desdeMin: 2 }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Con 40 kV, cada electrón llega con 40 000 eV.', ecuacion: ['E = e·', V, ' = 40 000 eV'] },
        { estado: { corte: 2 }, texto: 'Como máximo, da toda su energía a un solo fotón: ese tiene la longitud de onda mínima.', ecuacion: [lmin, ' = ', frac('1240 eV·nm', '40 000 eV'), ' = 31 pm'] },
        { estado: { corte: 2 }, texto: 'Si al frenar reparte su energía, salen fotones de menos energía y el espectro es continuo.', ecuacion: ['λ > ', lmin] },
        { estado: { corte: 2 }, texto: 'En el láser, en cambio, el salto entre dos niveles fija una sola longitud de onda.', ecuacion: ['λ = ', frac('hc', [...E2E1])] },
      ],
    },
    regla: {
      texto: 'Un fotón lleva la energía del salto que lo produce. En rayos X, como máximo la que el voltaje dio al electrón: e por V. En un láser, exactamente E₂ − E₁, copiada por emisión estimulada.',
      ecuacion: [lmin, ' = ', frac('hc', ['e·', V]), '   ·   ', 'λ láser = ', frac('hc', [...E2E1])],
      condicion: 'el láser mantiene más átomos arriba que abajo (inversión de población); si no, absorbe más de lo que emite.',
    },
    mundo: {
      hecho: 'Un video de gato llegó por láser',
      parrafos: [
        'En diciembre de 2023, la sonda Psyche de la NASA, a casi 31 millones de kilómetros, envió a la Tierra un video de 15 segundos de un gato llamado Taters.',
        'Los datos viajaron en un haz de láser en vez de ondas de radio. A la velocidad de la luz, el video tardó 101 segundos en llegar. Con un láser se pueden enviar muchos más datos por segundo que con radio.',
      ],
      pregunta: {
        texto: 'Si un láser emite luz de 1550 nm, ¿cuánta energía trae cada fotón, con hc = 1240 eV·nm?',
        opciones: [
          { id: 'c', texto: '0,8 eV', correcta: true },
          { id: 'por', texto: '1 922 000 eV', error: 'RX-POR', siFuera: 'Multiplicaste 1240 por 1550; la energía es el cociente.' },
          { id: 'inv', texto: '1,25 eV', error: 'ES-INVERSA', siFuera: 'Dividiste 1550 entre 1240; va 1240 entre 1550.' },
        ],
        porque: 'La energía del fotón es hc entre la longitud de onda: 1240 entre 1550 da 0,8 eV.',
      },
      fuente: 'NASA/JPL, «NASA Streams Historic Video from Deep Space», 2023.',
    },
    resuelve: {
      pieza: 'ejes',
      generar(s) {
        const tipo = ((s % 3) + 3) % 3, v = Math.floor(s / 3);
        if (tipo === 0) {
          const kv = caso(RES4, v), lm = HC / kv;
          return { enunciado: [`Un tubo de rayos X trabaja con ${kv} kV. ¿Cuál es su longitud de onda mínima?`], datos: [D.rx, D.hc],
            pasos: [paso('pide', 'Piden la longitud de onda más corta del espectro.'), paso('datos', `El voltaje es ${kv} kV, o sea ${f(kv * 1000, 0)} V.`),
              paso('regla', 'El fotón más corto se lleva toda la energía del electrón.', [lmin, ' = ', frac('hc', ['e·', V])]),
              paso('cuentas', 'Se divide y se pasa a picómetros:', [lmin, ' = ', frac('1240', f(kv * 1000, 0)), ` nm ≈ ${f(lm, 1)} pm`]),
              paso('sentido', 'Es una longitud parecida al tamaño de un átomo o menor: por eso atraviesan la piel.')],
            respuesta: [lmin, ' ≈ ', neg(`${f(lm, 1)} pm`)] };
        }
        if (tipo === 1) {
          const dE = caso(RES4L, v), lam = HC / dE;
          return { enunciado: [`En un láser, los átomos bajan un salto de ${f(dE, 2)} eV. ¿Qué longitud de onda emiten?`], datos: [D.laser, D.hc],
            pasos: [paso('pide', 'Piden la longitud de onda de la luz.'), paso('datos', `El salto entre niveles es ${f(dE, 2)} eV.`),
              paso('regla', 'La energía del salto se va entera en un fotón.', ['λ = ', frac('hc', [...E2E1])]),
              paso('cuentas', 'Se divide:', ['λ = ', frac('1240', f(dE, 2)), ` ≈ ${f(lam, 0)} nm`]),
              paso('sentido', lam > 700 ? 'Es infrarrojo: el ojo no lo ve.' : lam < 400 ? 'Es ultravioleta: el ojo no lo ve.' : 'Cae en el visible.')],
            respuesta: ['λ ≈ ', neg(`${f(lam, 0)} nm`)] };
        }
        const lm = caso(RES4V, v), kv = HC / lm;
        return { enunciado: [`El espectro de un tubo empieza en ${f(lm, 1)} pm. ¿Qué voltaje usa?`], datos: [D.rx, D.hc],
          pasos: [paso('pide', 'Piden el voltaje del tubo.'), paso('datos', `El borde está en ${f(lm, 1)} pm.`),
            paso('regla', 'Se despeja la energía del electrón.', ['e·', V, ' = ', frac('hc', lmin)]),
            paso('cuentas', 'Con la longitud en nm:', ['e·', V, ' = ', frac('1240', f(lm / 1000, 4)), ` eV ≈ ${f(kv * 1000, 0)} eV`]),
            paso('sentido', 'Un borde más corto pide más voltaje.')],
          respuesta: [V, ' ≈ ', neg(`${f(kv, 0)} kV`)] };
      },
    },
    ahoraTu: {
      generar(s) {
        const [tipo, x] = caso(AHORA4, s);
        if (tipo === 'x') {
          const kv = x, lm = HC / kv;
          return {
            pregunta: ['Un tubo de rayos X trabaja con ', V, ` = ${f(kv, 0)} kV. ¿Cuál es la longitud de onda mínima de sus rayos X?`],
            datos: [D.rx, D.hc],
            opciones: opciones(lm, [
              { id: 'nm', valor: lm * 1000, error: 'RX-UNIDAD', siFuera: t => `${t} olvida que son kilovoltios: mil veces de más.` },
              { id: 'por', valor: HC * kv / 1000, error: 'RX-POR', siFuera: t => `Así sale ${t}: multiplicaste; a más voltaje, λ más corta.` },
              { id: 'mitad', valor: lm / 2, error: 'LS-DOBLE', siFuera: t => `${t} supone que el fotón lleva el doble de energía; el máximo es la carga e por V.` },
            ], v => `${f(v, 1)} pm`),
            solucion: { texto: 'hc entre la energía del electrón.', ecuacion: [lmin, ' = ', frac('1240', f(kv * 1000, 0)), ` nm ≈ ${f(lm, 1)} pm`] },
          };
        }
        const dE = x, lam = HC / dE;
        return {
          pregunta: [`En un láser, el salto entre los niveles E₂ y E₁ es de ${f(dE, 2)} eV. ¿Qué longitud de onda emite?`],
          datos: [D.laser, D.hc],
          opciones: opciones(lam, [
            { id: 'doble', valor: lam / 2, error: 'LS-DOBLE', siFuera: t => `Así sale ${t}: usaste el doble de energía; cada fotón lleva E₂ − E₁.` },
            { id: 'por', valor: HC * dE, error: 'RX-POR', siFuera: t => `Así sale ${t}: multiplicaste; λ es hc entre la energía.` },
            { id: 'inv', valor: dE / HC * 1e6, error: 'ES-INVERSA', siFuera: t => `Así sale ${t}: dividiste al revés.` },
          ], v => `${f(v, 0)} nm`),
          solucion: { texto: 'hc entre el salto de energía.', ecuacion: ['λ = ', frac('1240', f(dE, 2)), ` ≈ ${f(lam, 0)} nm`] },
        };
      },
    },
  };

  // ---------- Idea 5: relatividad, el tiempo propio ----------
  // Cambia: la rapidez de la nave · Permanece: el reloj de la nave y la curva de γ ·
  // Progresa: el punto que sube por la curva al acercarse a c · Se reserva: el reloj de la astronauta (para ella, normal) ·
  // Debe verse: γ casi no cambia a rapideces comunes y se dispara cerca de c; cada uno mide su tiempo propio.
  const gam = b => 1 / Math.sqrt(1 - b * b);
  const curvaG = (pts, extra = {}) => {
    const c = [];
    for (let k = 0; k <= 60; k++) { const b = k * 0.95 / 60; c.push([b, gam(b)]); }
    return Object.assign({
      x: { min: 0, max: 1, paso: 0.2, nombre: 'v/c', decimales: 1, color: 'h' },
      y: { min: 1, max: 3.5, paso: 0.5, cada: 1, nombre: 'γ', decimales: 1 },
      curvas: [{ puntos: c, color: 'tinta' }, { puntos: [[1, 1], [1, 3.5]], color: 'tinta', discontinua: true, rotulo: 'c', en: [0.93, 3.2] }],
      puntos: pts,
    }, extra);
  };
  // Cada reloj, desde un observador con nombre: Nadia va en la nave y Beto está en la estación, en la Tierra.
  const EJ5 = [
    E(1, 'El factor γ', ['¿Cuánto vale γ para una nave que pasa a 0,6c?'], [D.gamma],
      [['Se reemplaza la rapidez:', ['γ = 1/√(1 − 0,36) = 1/0,8 = ', neg('1,25')]]], ['γ = ', neg('1,25')]),
    E(1, 'Lo que mide Beto', ['Nadia mide 8 s en su reloj entre dos parpadeos de su cabina. Para Beto, con γ = 1,25, ¿cuánto duran?'], [D.tiempo],
      [['El reloj de Nadia está junto a los dos parpadeos: mide el tiempo propio.', [dt, ' = 1,25 · 8 = ', neg('10 s')]]], [dt, ' = ', neg('10 s')]),
    E(1, 'La nave que se acorta', ['Una nave mide 20 m para quien va dentro. Pasa frente a Beto a 0,8c (γ = 5/3). ¿Cuánto le mide Beto?'], [D.largo],
      [['Los 20 m son el largo propio, medido donde la nave está quieta:', ['L = ', frac('20', '5/3'), ' = ', neg('12 m')]]], ['L = ', neg('12 m')]),
    E(1, '¿Quién mide el tiempo propio?', ['Un semáforo de la estación se prende y luego se apaga. ¿Quién mide el tiempo propio de ese intervalo, Nadia o Beto?'], ['Tiempo propio: el de un reloj que está en el mismo sitio en los dos sucesos'],
      [['Los dos sucesos pasan en el semáforo, que está quieto respecto de Beto.']], ['Lo mide ', neg('Beto')]),
    E(1, 'Alargar un intervalo', ['Nadia pasa a 0,8c (γ = 5/3) y su reloj marca 3 min. ¿Cuánto marca el de Beto para ese tramo?'], [D.tiempo],
      [['Se multiplica el tiempo propio por γ:', [dt, ' = ', frac('5', '3'), ' · 3 = ', neg('5 min')]]], [dt, ' = ', neg('5 min')]),
    E(2, 'El viaje visto desde la nave', ['Para Beto, Nadia tardó 10 h en un tramo a 0,8c. ¿Cuánto marcó el reloj de Nadia?'], [D.gamma, D.tiempo],
      [['Primero γ:', ['γ = 1/√(1 − 0,64) = 1/0,6 = 5/3']], ['Los 10 h son el tiempo mayor, así que se divide:', [dt0, ' = ', frac('10', '5/3'), ' = ', neg('6 h')]]], [dt0, ' = ', neg('6 h')]),
    E(2, 'El andén en movimiento', ['Un andén mide 50 m para quien está en él. Un tren pasa a 0,6c. ¿Cuánto le mide el andén un pasajero del tren?'], [D.gamma, D.largo],
      [['Para el pasajero, el andén es lo que se mueve, con γ = 1,25:', ['L = ', frac('50', '1,25'), ' = ', neg('40 m')]]], ['L = ', neg('40 m')]),
    E(2, 'El muón que dura más', ['Un muón en reposo vive 2,2 µs en promedio. Si pasa con γ = 2, ¿cuánto vive para el laboratorio?'], [D.tiempo],
      [['El reloj que acompaña al muón marca 2,2 µs; el del laboratorio, el doble:', [dt, ' = 2 · 2,2 = ', neg('4,4 µs')]]], [dt, ' = ', neg('4,4 µs')]),
    E(2, 'Cuánto recorre', ['Un muón va a 0,6c y en reposo vive 2,2 µs. ¿Qué distancia recorre en el laboratorio durante su vida?'], [D.gamma, D.tiempo, D.c],
      [['Con γ = 1,25 el laboratorio le mide:', [dt, ' = 1,25 · 2,2 = 2,75 µs']], ['Rapidez por tiempo:', ['d = 0,6 · 3 × ', diez(8), ' · 2,75 × ', diez(-6), ' = ', neg('495 m')]]], ['d = ', neg('495 m')]),
    E(2, 'La masa en reposo', ['¿Cuánta energía en reposo tiene una masa de 1 g?'], [D.energia, D.c],
      [['1 g son 10⁻³ kg:', [sub('E', '0'), ' = ', diez(-3), ' · (3 × ', diez(8), ')² = ', neg('9 × 10¹³ J')]]], [sub('E', '0'), ' = ', neg('9 × 10¹³ J')]),
    E(3, '¿A qué rapidez va?', ['Un muón vive en promedio 5/3 veces más que en reposo. ¿A qué rapidez se mueve?'], [D.gamma, D.tiempo],
      [['La razón de vidas es γ = 5/3:', [frac('1', 'γ'), ' = 0,6, así que ', vv, '²/c² = 1 − 0,36 = 0,64']], ['La raíz de 0,64 da la rapidez:', [vv, ' = ', neg('0,8c')]], ['A toma la razón 3/5 como rapidez; B pone γ − 1; D deja el cuadrado sin raíz; E supera a c, imposible.']],
      ['La ', neg('C'), ': 0,8c'], { alternativas: ['0,6c', '0,67c', '0,8c', '0,64c', '1,67c'] }),
    E(3, 'Energía cinética relativista', ['Una partícula de 2 × 10⁻²⁷ kg va a 0,6c. ¿Cuál es su energía cinética relativista?'], [D.gamma, D.energia, D.c],
      [['La energía en reposo y el factor γ = 1,25:', [sub('E', '0'), ' = 2 × ', diez(-27), ' · 9 × ', diez(16), ' = 1,8 × ', diez(-10), ' J']], ['La cinética es lo que sobra sobre E₀:', ['K = (1,25 − 1) · 1,8 × ', diez(-10), ' = ', neg('4,5 × 10⁻¹¹ J')]], ['A usa ½mv²; C da la energía total; D da la energía en reposo; E multiplica E₀ por 0,6.']],
      ['La ', neg('B'), ': 4,5 × 10⁻¹¹ J'], { alternativas: ['3,24 × 10⁻¹¹ J', '4,5 × 10⁻¹¹ J', '2,25 × 10⁻¹⁰ J', '1,8 × 10⁻¹⁰ J', '1,08 × 10⁻¹⁰ J'] }),
    E(3, 'El viaje de 25 años', ['Para Beto, el viaje de Nadia a 0,96c dura 25 años. ¿Cuánto envejece ella?'], [D.gamma, D.tiempo],
      [['Primero γ:', ['γ = 1/√0,0784 = 25/7']], ['El reloj de Nadia marca el tiempo propio:', [dt0, ' = ', frac('25', '25/7'), ' = ', neg('7 años')]], ['A multiplica por γ; B resta 25 − 24; C usa 0,96; E no usa γ.']],
      ['La ', neg('D'), ': 7 años'], { alternativas: ['89,3 años', '1 año', '24 años', '7 años', '25 años'] }),
    E(3, 'El reloj visto por Nadia', ['Nadia pasa a 0,6c. Beto mide que 1 h del reloj de Nadia dura 1,25 h. ¿Cuánto le mide Nadia a 1 h del reloj de Beto?'], [D.gamma, D.tiempo],
      [['Para Nadia, el que se mueve es Beto a 0,6c: también le mide 1,25 h.', ['γ = 1,25 para los dos']], ['B cree que un reloj gana y el otro pierde; C usa 1/γ²; D y E creen que uno de los dos tiene el tiempo verdadero.']],
      ['La ', neg('A'), ': 1,25 h'], { alternativas: ['1,25 h', '0,8 h', '0,64 h', '1 h, porque Nadia está quieta', 'Depende de quién tenga razón'] }),
    E(3, 'Cruzar la estación', ['Dos balizas de la estación están a 600 km según Beto. Nadia pasa a 0,8c. ¿Cuánto tarda en cruzarlas según su propio reloj? (c = 300 000 km/s)'], [D.gamma, D.largo],
      [['Para Nadia, la distancia se acorta:', ['L = ', frac('600', '5/3'), ' = 360 km']], ['A 0,8c (240 000 km/s):', ['t = ', frac('360', '240 000'), ' s = ', neg('1,5 ms')]], ['A usa los 600 km sin acortar (2,5 ms); B multiplica por γ; C usa c como rapidez; D usa los 600 km y además c.']],
      ['La ', neg('E'), ': 1,5 ms'], { alternativas: ['2,5 ms', '4,17 ms', '1,2 ms', '2 ms', '1,5 ms'] }),
  ];
  const RES5 = [['t', 0.6, '0,6', 40], ['l', 0.8, '0,8', 100], ['t0', 0.96, '0,96', 50]];
  const RES5B = [['t', 0.28, '0,28', 25], ['l', 0.6, '0,6', 200], ['t0', 0.8, '0,8', 100]];
  const AHORA5 = [['t', 0.6, '0,6', 2], ['l', 0.8, '0,8', 10], ['t', 0.8, '0,8', 6], ['l', 0.6, '0,6', 25], ['t', 0.28, '0,28', 12], ['l', 0.96, '0,96', 50],
    ['t', 0.96, '0,96', 14], ['l', 0.28, '0,28', 100], ['t', 0.6, '0,6', 48], ['l', 0.8, '0,8', 75], ['t', 0.8, '0,8', 24], ['l', 0.6, '0,6', 150]];
  const relatividad = {
    id: 'relatividad',
    titulo: 'Cada reloj mide su tiempo',
    pregunta: '¿Cómo cambian el tiempo y la longitud al medirlos desde otro lugar en movimiento?',
    temas: ['Relatividad especial (solo San Marcos)'],
    pieza: 'ejes',
    aprendizaje: 'El tiempo propio es el menor; para quien ve moverse el reloj, se alarga en γ.',
    actividad: 'Cambiar la rapidez de una nave y leer cuánto dura su segundo desde la Tierra.',
    lee: { tarjetas: [
      { titulo: 'Dos observadores', texto: ['Nadia viaja en una nave y Beto se queda en una estación en la Tierra. La luz viaja a la misma rapidez c para los dos, aunque se muevan entre sí.'] },
      { titulo: 'Un suceso y su reloj', texto: ['Un suceso es algo que pasa en un sitio y un instante. El tiempo propio, Δt₀, es el que mide un reloj que está junto a los dos sucesos, sin moverse de sitio.'] },
      { titulo: 'Qué mirar al jugar', texto: ['Cambia la rapidez v de la nave. La lectura dice cuánto dura, para Beto, un segundo del reloj de Nadia. El factor γ es esa razón.'] },
    ] },
    ejemplos: EJ5,
    juega: visto({
      consigna: 'Nadia pasa junto a la estación de Beto y su rapidez cambia sola. Lee cuánto dura, para Beto, un segundo de su reloj.',
      voz: 'Fíjate en lo poco que cambia γ hasta la mitad de c.',
      mision: { texto: 'Haz que 1 s de Nadia dure más de 2 s para Beto.', logrado: val => gam(val.b) > 2,
        bien: 'Solo muy cerca de c pasa del doble.', pista: 'Sube la rapidez casi hasta c.' },
      leyenda: [{ s: vv, t: 'rapidez de la nave, como parte de c' }, { s: 'γ', t: 'factor de Lorentz, sin unidad' }, { s: 'c', t: 'rapidez de la luz' }],
      controles: [{ id: 'b', etiqueta: 'v', color: 'c-h', min: 0, max: 0.9, paso: 0.1, inicio: 0.5, unidad: 'c', decimales: 2, auto: { velocidad: 0.2, modo: 'rebota' } }],
      dibujo: val => ({ datos: curvaG([{ x: val.b, y: gam(val.b), color: 'o', guias: true }],
        // El valor va fijo arriba a la izquierda: junto al punto cruzaría la curva.
        { curvas: curvaG([]).curvas.concat([{ puntos: [[val.b, gam(val.b)], [val.b, gam(val.b)]], color: 'o', rotulo: `γ ${igR(gam(val.b), 3)} ${f(gam(val.b), 3)}`, en: [0.04, 2.9] }]) }), estado: {} }),
      lectura: val => ['1\u00a0s de Nadia dura ', f(gam(val.b), 3), ' s para Beto'],
      minimo: 3,
      arrastres: [{ id: 'punto', etiqueta: 'punto sobre la curva de γ', color: 'c-h',
        donde: val => { const g = EJ().geometria(curvaG([])); return { x: g.X(val.b), y: g.Y(gam(val.b)) }; },
        mover: pt => ({ b: EJ().geometria(curvaG([])).Xi(pt.x) }) }],
    }),
    predice: {
      pregunta: 'Nadia pasa a 0,6c. Beto mide que el reloj de ella va 1,25 veces más lento. ¿Qué nota Nadia al mirar su propio reloj?',
      datos: ['Nadia lleva el reloj consigo, dentro de la nave', 'Beto compara ese reloj con los suyos, que están en la estación'],
      opciones: [
        { id: 'c', texto: 'Nada raro: para ella marcha normal', correcta: true },
        { id: 'lento', texto: 'Que va 1,25 veces más lento', error: 'RE-OBSERVADOR', siFuera: 'Ese es el resultado que mide Beto. Nadia está quieta respecto de su reloj.' },
        { id: 'rapido', texto: 'Que va 1,25 veces más rápido', error: 'RE-INVERSO', siFuera: 'Rápido o lento se compara entre observadores. Para ella, su reloj marca el tiempo propio.' },
        { id: 'opinion', texto: 'Depende de cómo quiera verlo', error: 'RE-OPINION', siFuera: 'Cada observador mide algo distinto, pero con reglas fijas: no es cuestión de gusto.' },
      ],
      dibujo: { datos: curvaG([{ x: 0.6, y: 1.25, color: 'o', rotulo: 'Beto: γ = 1,25', guias: true }]), estado: {} },
      revelar: { datos: curvaG([{ x: 0.6, y: 1.25, color: 'o', rotulo: 'Beto: γ = 1,25', guias: true }], { curvas: curvaG([]).curvas.concat([{ puntos: [[0, 1], [0.01, 1]], color: 'i', rotulo: 'Nadia: γ = 1', en: [0.03, 2.9] }]) }), estado: {} },
      coincide: 'Coincide: Nadia y su reloj viajan juntos, y él marca su tiempo propio.',
    },
    mira: {
      haz: ['Mira el reloj de Nadia', 'Mira el reloj de Beto', 'Mide la nave', 'Suma su energía'],
      datos: curvaG([{ x: 0.6, y: 1.25, color: 'o', rotulo: 'γ = 1,25', guias: true, desde: 1 }]),
      pasos: [
        { estado: { corte: 1 }, texto: 'A 0,6c, el factor de Lorentz vale 1,25.', ecuacion: ['γ = ', frac('1', { raiz: ['1 − ', sup('0,6', '2')] }), ' = ', frac('1', '0,8'), ' = 1,25'] },
        { estado: { corte: 1 }, texto: 'Entre dos parpadeos, el reloj de Nadia marca 4 s: es el tiempo propio.', ecuacion: [dt0, ' = 4 s'] },
        { estado: { corte: 1 }, texto: 'Beto, que ve pasar la nave, mide más tiempo entre los mismos parpadeos.', ecuacion: [dt, ' = γ·', dt0, ' = 5 s'] },
        { estado: { corte: 1 }, texto: 'La nave de 10 m en reposo, Beto la mide más corta en la dirección del viaje.', ecuacion: ['L = ', frac(sub('L', '0'), 'γ'), ' = 8 m'] },
        { estado: { corte: 1 }, texto: 'Un cuerpo de masa m tiene energía aun quieto: E₀. Moviéndose tiene más, E, y la diferencia es su energía cinética, K.', ecuacion: ['E = γmc²', '   ·   ', sub('E', '0'), ' = mc²', '   ·   ', 'K = E − ', sub('E', '0')] },
      ],
    },
    regla: {
      texto: 'Para quien ve moverse el reloj, el intervalo se alarga en el factor γ; una longitud en la dirección del viaje se acorta en γ. La energía cinética K de un cuerpo de masa m es su energía total menos la de reposo.',
      ecuacion: [dt, ' = γ·', { llave: [dt0], nota: 'tiempo propio', color: 'c-i' }, '   ·   ', 'L = ', frac(sub('L', '0'), 'γ'), '   ·   ', 'γ = 1/', { raiz: ['1 − ', sup(vv, '2'), '/', sup('c', '2')] }, '   ·   ', 'K = (γ − 1)mc²'],
      condicion: 'los dos observadores se mueven uno respecto del otro en línea recta y con rapidez constante. Δt₀ separa dos sucesos que pasan en el mismo sitio para el reloj, y L₀ es el largo medido donde la regla está quieta.',
    },
    mundo: {
      hecho: 'El anillo donde el muón vive más',
      parrafos: [
        'El muón es una partícula parecida al electrón, pero inestable: en reposo vive en promedio 2,2 millonésimas de segundo.',
        'En el laboratorio CERN, en Suiza, se construyó un anillo magnético donde los muones giraban muy rápido. Según el diseño, su vida media sería allí de 64 millonésimas de segundo, medida desde el laboratorio. Es unas 29 veces más: lo que predice la relatividad a esa rapidez.',
      ],
      pregunta: {
        texto: 'Una partícula vive 3 µs en reposo y pasa con γ = 10. ¿Cuánto vive para el laboratorio?',
        opciones: [
          { id: 'c', texto: '30 µs', correcta: true },
          { id: 'div', texto: '0,3 µs', error: 'RE-INVERSO', siFuera: 'Dividiste entre γ; el laboratorio mide más tiempo que el reloj de la partícula.' },
          { id: 'suma', texto: '13 µs', error: 'RE-SUMA', siFuera: 'Sumaste 3 y 10; γ multiplica al tiempo propio.' },
        ],
        porque: 'El tiempo propio es 3 µs y el laboratorio lo mide alargado en γ: 10 por 3 µs.',
      },
      fuente: 'CERN Courier: «Frank Krienen: a talent for ingenious invention» (64 µs, valor de diseño) y «Muon ring…» (2,2 µs).',
    },
    resuelve: {
      pieza: 'ejes',
      generar(s) {
        const k = ((s % 3) + 3) % 3, v = Math.floor(s / 3);
        const [tipo, b, bt, x] = (v % 2 === 0 ? RES5 : RES5B)[k], g = gam(b), gt = f(g, 3);
        const gamP = paso('regla', 'Primero el factor γ; la rapidez va como parte de c.', ['γ = 1/√(1 − ', `${bt}²) ≈ ${gt}`]);
        if (tipo === 't') return { enunciado: [`Nadia pasa a ${bt}c y su reloj marca ${x} min entre dos sucesos de su cabina. ¿Cuánto mide Beto?`], datos: [D.gamma, D.tiempo],
          dibujo: { datos: curvaG([]), estado: {} },
          pasos: [paso('pide', 'Piden el intervalo que mide Beto.'), paso('datos', `${x} min en el reloj de Nadia, el tiempo propio, y v = ${bt}c.`), gamP,
            paso('cuentas', 'Se multiplica el tiempo propio por γ:', [dt, ` ≈ ${gt} · ${x} ≈ ${f(g * x, 2)} min`]),
            paso('sentido', 'Beto mide más que Nadia: el reloj en movimiento se ve ir lento.')],
          respuesta: [dt, ' ≈ ', neg(`${f(g * x, 2)} min`)] };
        if (tipo === 'l') return { enunciado: [`Una nave mide ${x} m para Nadia, que va dentro. Pasa a ${bt}c. ¿Cuánto le mide Beto?`], datos: [D.gamma, D.largo],
          pasos: [paso('pide', 'Piden el largo que mide Beto.'), paso('datos', `${x} m en reposo para Nadia y v = ${bt}c.`), gamP,
            paso('cuentas', 'La longitud se divide entre γ:', ['L = ', frac(String(x), gt), ` ≈ ${f(x / g, 2)} m`]),
            paso('sentido', 'Para Beto la nave es más corta, pero solo en la dirección del viaje.')],
          respuesta: ['L ≈ ', neg(`${f(x / g, 2)} m`)] };
        return { enunciado: [`Para Beto, el viaje de Nadia a ${bt}c dura ${x} años. ¿Cuánto marca el reloj de ella?`], datos: [D.gamma, D.tiempo],
          pasos: [paso('pide', 'Piden el tiempo propio, el de Nadia.'), paso('datos', `${x} años para Beto y v = ${bt}c.`), gamP,
            paso('cuentas', 'Se divide el tiempo de Beto entre γ:', [dt0, ' ≈ ', frac(String(x), gt), ` ≈ ${f(x / g, 2)} años`]),
            paso('sentido', 'El reloj que viaja marca menos que el de la estación.')],
          respuesta: [dt0, ' ≈ ', neg(`${f(x / g, 2)} años`)] };
      },
    },
    ahoraTu: {
      generar(s) {
        const [tipo, b, bTxt, x] = caso(AHORA5, s), g = gam(b), gt = f(g, 3);
        if (tipo === 't') return {
          pregunta: ['Nadia viaja a ', vv, ` = ${bTxt}c. Su reloj marca `, dt0, ` = ${f(x, 0)} min. ¿Cuánto dura ese tramo para Beto, en la estación?`],
          datos: [D.gamma, D.tiempo],
          opciones: opciones(x * g, [
            { id: 'inv', valor: x / g, error: 'RE-INVERSO', siFuera: t => `Así sale ${t}: dividiste entre γ; así se acortan las longitudes, no los tiempos.` },
            { id: 'cuad', valor: x * g * g, error: 'RE-CUADRADO', siFuera: t => `Así sale ${t}: multiplicaste dos veces por γ.` },
            { id: 'igual', valor: x, error: 'RE-SIN-GAMMA', siFuera: t => `${t} es el tiempo propio, el que mide Nadia.` },
          ], v => `${f(v, 2)} min`),
          solucion: { texto: `Con γ ≈ ${gt}, el tiempo se alarga.`, ecuacion: [dt, ` ≈ ${gt} · ${f(x, 0)} ≈ ${f(x * g, 2)} min`] },
        };
        return {
          pregunta: [`Una nave mide ${f(x, 0)} m para Nadia, que va dentro, y pasa a `, vv, ` = ${bTxt}c. ¿Qué largo le mide Beto?`],
          datos: [D.gamma, D.largo],
          opciones: opciones(x / g, [
            { id: 'inv', valor: x * g, error: 'RE-INVERSO', siFuera: t => `Así sale ${t}: multiplicaste por γ; así se alargan los tiempos, no las longitudes.` },
            { id: 'cuad', valor: x / (g * g), error: 'RE-CUADRADO', siFuera: t => `Así sale ${t}: dividiste dos veces entre γ.` },
            { id: 'igual', valor: x, error: 'RE-SIN-GAMMA', siFuera: t => `${t} es el largo propio, el que mide Nadia.` },
          ], v => `${f(v, 2)} m`),
          solucion: { texto: `Con γ ≈ ${gt}, la longitud se acorta.`, ecuacion: ['L ≈ ', frac(f(x, 0), gt), ` ≈ ${f(x / g, 2)} m`] },
        };
      },
    },
  };

  // ---------- Idea 6: el principio de incertidumbre ----------
  // Cambia: cuán bien se ubica al electrón (Δx) · Permanece: ħ y la masa del electrón ·
  // Progresa: la curva que se dispara al apretar Δx · Se reserva: una pelota, para la que Δv es despreciable ·
  // Debe verse: precisar la posición dispersa la velocidad; no es un defecto del instrumento.
  const dvMin = (dxNm, m = ME) => HBAR / (2 * m * dxNm * 1e-9);
  const curvaI = (pts, extra = {}) => {
    const c = [];
    for (let k = 0; k <= 60; k++) { const x = 0.18 + k * (2 - 0.18) / 60; c.push([x, dvMin(x) / 1000]); }
    return Object.assign({
      x: { min: 0, max: 2, paso: 0.4, nombre: 'Δx', unidad: 'nm', decimales: 1, color: 'i' },
      y: { min: 0, max: 350, paso: 50, nombre: 'Δv mín', unidad: 'km/s', decimales: 0, color: 'o' },
      curvas: [{ puntos: c, color: 'o', rotulo: 'electrón', en: [0.5, 190] }],
      puntos: pts,
    }, extra);
  };
  const EJ6 = [
    E(1, 'El piso del producto', ['Un electrón se ubica con Δx = 1 nm. ¿Cuál es la menor Δp posible?'], [D.inc],
      [['Se divide ħ entre 2Δx:', ['Δp ≥ ', frac(['1,055 × ', diez(-34)], ['2 · ', diez(-9)]), ' ≈ ', neg('5,3 × 10⁻²⁶'), ' kg·m/s']]], ['Δp ≥ ', neg('5,3 × 10⁻²⁶'), ' kg·m/s']),
    E(1, 'Más encerrado', ['Si un electrón se ubica diez veces mejor, ¿qué pasa con la menor Δp posible?'], [D.inc],
      [['Δp mínima es ħ/2 entre Δx: con Δx diez veces menor, el cociente es diez veces mayor.']], ['Sube ', neg('10 veces')]),
    E(1, 'De Δp a Δv', ['Si un electrón tiene Δp = 9,11 × 10⁻²⁵ kg·m/s, ¿cuál es su Δv?'], [D.mom, D.me],
      [['Se divide entre la masa:', [dv, ' = ', frac(['9,11 × ', diez(-25)], ['9,11 × ', diez(-31)]), ' = ', neg('10⁶ m/s')]]], [dv, ' = ', neg('10⁶ m/s')]),
    E(1, 'Un tamaño de átomo', ['Un electrón está en una región del tamaño de un átomo, 0,1 nm. ¿Cuál es la menor Δp?'], [D.inc],
      [['Con Δx = 10⁻¹⁰ m:', ['Δp ≥ ', frac(['1,055 × ', diez(-34)], ['2 · ', diez(-10)]), ' ≈ ', neg('5,3 × 10⁻²⁵'), ' kg·m/s']]], ['Δp ≥ ', neg('5,3 × 10⁻²⁵'), ' kg·m/s']),
    E(1, 'Al revés', ['Se conoce Δp = 10⁻²⁴ kg·m/s de una partícula. ¿Cuál es la menor Δx posible?'], [D.inc],
      [['Se despeja Δx:', [dx, ' ≥ ', frac(['1,055 × ', diez(-34)], ['2 · ', diez(-24)]), ' ≈ ', neg('5,3 × 10⁻¹¹ m')]]], [dx, ' ≥ ', neg('5,3 × 10⁻¹¹ m')]),
    E(2, 'El electrón en 0,1 nm', ['Un electrón se ubica con Δx = 0,1 nm. ¿Cuál es la menor dispersión de su velocidad?'], [D.inc, D.mom, D.me],
      [['Se despeja Δp y se divide entre la masa:', [dv, ' ≥ ', frac(['1,055 × ', diez(-34)], ['2 · 9,11 × ', diez(-31), ' · ', diez(-10)]), ' ≈ ', neg('5,8 × 10⁵ m/s')]]], [dv, ' ≥ ', neg('5,8 × 10⁵ m/s')]),
    E(2, 'Un protón', ['Un protón (m = 1,67 × 10⁻²⁷ kg) se ubica con Δx = 1 nm. ¿Cuál es la menor Δv?'], [D.inc, D.mom],
      [['La masa mayor da una Δv mucho menor:', [dv, ' ≥ ', frac(['1,055 × ', diez(-34)], ['2 · 1,67 × ', diez(-27), ' · ', diez(-9)]), ' ≈ ', neg('31,6 m/s')]]], [dv, ' ≥ ', neg('31,6 m/s')]),
    E(2, 'La bala de examen', ['Una bala de 10 g tiene Δv = 0,001 m/s. ¿Cuál es la menor Δx posible?'], [D.inc, D.mom],
      [['Primero Δp:', ['Δp = 0,01 · 0,001 = 10⁻⁵ kg·m/s']], ['Luego Δx:', [dx, ' ≥ ', frac(['1,055 × ', diez(-34)], ['2 · ', diez(-5)]), ' ≈ ', neg('5,3 × 10⁻³⁰ m')]]], [dx, ' ≥ ', neg('5,3 × 10⁻³⁰ m')]),
    E(2, 'Ancho mínimo para Δv', ['Se quiere que un electrón tenga Δv no mayor que 1000 m/s. ¿Cuál es la menor Δx que lo permite?'], [D.inc, D.mom, D.me],
      [['Con Δv = 1000 m/s:', [dx, ' ≥ ', frac(['1,055 × ', diez(-34)], ['2 · 9,11 × ', diez(-31), ' · 1000']), ' ≈ ', neg('57,9 nm')]]], [dx, ' ≥ ', neg('57,9 nm')]),
    E(2, 'La pelota de tenis', ['Una pelota de 50 g tiene Δv = 0,01 m/s. ¿Cuál es la menor Δx?'], [D.inc, D.mom],
      [['Δp = 0,05 · 0,01 = 5 × 10⁻⁴ kg·m/s, y Δx:', [dx, ' ≥ ', frac(['1,055 × ', diez(-34)], ['2 · 5 × ', diez(-4)]), ' ≈ ', neg('1,06 × 10⁻³¹ m')]]], [dx, ' ≥ ', neg('1,06 × 10⁻³¹ m')]),
    E(3, 'Electrón contra protón', ['Un electrón y un protón se ubican con el mismo Δx. ¿Cuántas veces es la menor Δv del electrón respecto de la del protón?'], [D.inc, D.mom, D.me, 'Masa del protón: 1,67 × 10⁻²⁷ kg'],
      [['La menor Δp es la misma; Δv es inversa a la masa:', [frac(['1,67 × ', diez(-27)], ['9,11 × ', diez(-31)]), ' ≈ ', neg('1833')]], ['A invierte la razón; B cree que no depende de la masa; C confunde la razón con el 2 del principio; E eleva al cuadrado la razón.']],
      ['La ', neg('D'), ': unas 1833 veces'], { alternativas: ['1/1833', '1', '2', '1833', 'Unas 3,4 millones'] }),
    E(3, 'Un tercio de Δx', ['Se reduce Δx a la tercera parte. ¿Qué pasa con la menor Δp?'], [D.inc],
      [['Δp mínima es inversa a Δx: con Δx/3, se triplica. A la divide; C usa el cuadrado; D la deja igual; E suma 3.']],
      ['La ', neg('B'), ': se triplica'], { alternativas: ['Se reduce a la tercera parte', 'Se triplica', 'Se multiplica por 9', 'No cambia', 'Aumenta en 3 unidades'] }),
    E(3, 'El electrón rápido', ['Un electrón tiene Δv = 10⁵ m/s. ¿Cuál es la menor Δx compatible?'], [D.inc, D.mom, D.me],
      [['Δp y luego Δx:', ['Δp = 9,11 × ', diez(-31), ' · ', diez(5), ' = 9,11 × ', diez(-26), ' kg·m/s']], ['Con esa Δp se despeja la posición:', [dx, ' ≥ ', frac(['1,055 × ', diez(-34)], ['2 · 9,11 × ', diez(-26)]), ' ≈ ', neg('0,58 nm')]], ['A olvida el 2; C usa h; D olvida la masa; E olvida los prefijos.']],
      ['La ', neg('B'), ': 0,58 nm'], { alternativas: ['1,16 nm', '0,58 nm', '3,6 nm', '5,3 × 10⁻⁴⁰ m', '0,58 m'] }),
    E(3, 'Con 1 % de dispersión', ['Un electrón va a 2 × 10⁶ m/s y se conoce su velocidad con 1 % de dispersión. ¿Cuál es la menor Δx?'], [D.inc, D.mom, D.me],
      [['La dispersión es el 1 % de la velocidad:', [dv, ' = 0,01 · 2 × ', diez(6), ' = 2 × ', diez(4), ' m/s']], ['Δp = mΔv ≈ 1,82 × 10⁻²⁶ kg·m/s', [dx, ' ≥ ', frac(['1,055 × ', diez(-34)], ['2 · 1,822 × ', diez(-26)]), ' ≈ ', neg('2,9 nm')]], ['A usa la velocidad entera; B olvida el 2; D usa h; E multiplica por 100.']],
      ['La ', neg('C'), ': 2,9 nm'], { alternativas: ['29 pm', '5,8 nm', '2,9 nm', '18,2 nm', '290 nm'] }),
    E(3, '¿Qué dice el principio?', ['¿Qué afirmación describe bien el principio de incertidumbre?'], [D.inc],
      [['Es un límite de cómo se puede preparar la partícula, no un error de medir. A, B, C y D lo cambian por una falla del aparato o un azar sin reglas.']],
      [neg('E'), ': El producto Δx·Δp tiene un mínimo'], { alternativas: ['Falta un instrumento mejor para medir', 'La partícula se mueve al azar sin ley', 'Todo se puede medir con exactitud', 'Solo vale para las pelotas', 'El producto Δx·Δp tiene un mínimo'] }),
  ];
  const RES6 = [['x', 0.2, ME, 'un electrón'], ['p', 2, MP, 'un protón'], ['v', 2000, ME, 'un electrón']];
  const RES6B = [['x', 0.5, MP, 'un protón'], ['p', 0.5, ME, 'un electrón'], ['v', 5e4, ME, 'un electrón']];
  const AHORA6 = [['electrón', ME, 1], ['protón', MP, 0.1], ['electrón', ME, 2], ['protón', MP, 5], ['electrón', ME, 0.5], ['protón', MP, 1], ['electrón', ME, 5], ['protón', MP, 2], ['electrón', ME, 0.1], ['protón', MP, 0.5], ['electrón', ME, 10], ['protón', MP, 10]];
  const masaTxt = m => (m === ME ? '9,11 × 10⁻³¹ kg' : '1,67 × 10⁻²⁷ kg');
  const incertidumbre = {
    id: 'incertidumbre',
    titulo: 'Ubicar más es saber menos',
    pregunta: '¿Qué le cuesta a una partícula que se la ubique con más precisión?',
    temas: ['Principio de incertidumbre'],
    pieza: 'ejes',
    aprendizaje: 'El producto Δx·Δp tiene un mínimo, ħ/2, aunque el instrumento sea perfecto.',
    actividad: 'Apretar la región donde está un electrón y mirar su velocidad.',
    lee: { tarjetas: [
      { titulo: 'La dispersión', texto: ['Prepara muchos electrones iguales y mide dónde está cada uno: los resultados no salen idénticos. Δx es cuánto se dispersan; Δp, cuánto se dispersa su cantidad de movimiento.'] },
      { titulo: 'La constante reducida', texto: ['Aquí aparece ħ («hache barra»), que es la constante de Planck, h, dividida entre 2π. La cantidad de movimiento, p, es la masa por la velocidad.'], ecuacion: ['ħ = 1,055 × ', diez(-34), ' J·s', '   ·   ', 'p = m·v'] },
      { titulo: 'Qué mirar al jugar', texto: ['Achica y agranda el ancho Δx de la región donde está un electrón. La lectura da la menor dispersión posible de su velocidad.'] },
    ] },
    ejemplos: EJ6,
    juega: visto({
      consigna: 'Un electrón está encerrado en una región de ancho Δx, que se achica y se agranda sola. Lee la menor dispersión posible de su velocidad.',
      voz: 'Mira qué pasa con la curva cuando Δx se acerca a cero.',
      mision: { texto: 'Haz que Δv mínima pase de 200 km/s.', logrado: val => dvMin(val.x) / 1000 > 200,
        bien: 'Encerrarlo más dispersa más su velocidad.', pista: 'Achica Δx.' },
      leyenda: [{ s: dx, t: 'dispersión de la posición' }, { s: dv, t: 'dispersión de la velocidad' }],
      controles: [{ id: 'x', etiqueta: 'Δx', color: 'c-i', min: 0.2, max: 2, paso: 0.2, inicio: 1, unidad: 'nm', decimales: 2, auto: { velocidad: 0.4, modo: 'rebota' } }],
      dibujo: val => ({ datos: curvaI([{ x: val.x, y: dvMin(val.x) / 1000, color: 'o', rotulo: `${f(dvMin(val.x) / 1000, 0)} km/s`, guias: true }]), estado: {} }),
      lectura: val => [dv, ` mín ≈ ${f(dvMin(val.x) / 1000, 0)}\u00a0km/s`],
      minimo: 3,
      arrastres: [{ id: 'punto', etiqueta: 'punto sobre la curva (ancho Δx)', color: 'c-i',
        donde: val => { const g = EJ().geometria(curvaI([])); return { x: g.X(val.x), y: g.Y(dvMin(val.x) / 1000) }; },
        mover: pt => ({ x: EJ().geometria(curvaI([])).Xi(pt.x) }) }],
    }),
    predice: {
      pregunta: 'Ubicas un electrón y una pelota de 0,1 kg, los dos con Δx = 1 nm. ¿En cuál importa la dispersión mínima de su velocidad?',
      datos: ['Masa del electrón: 9,11 × 10⁻³¹ kg', 'Masa de la pelota: 0,1 kg'],
      opciones: [
        { id: 'c', texto: 'Solo en el electrón', correcta: true },
        { id: 'pelota', texto: 'En la pelota: es más grande', error: 'IN-DIRECTA', siFuera: 'Más masa da más cantidad de movimiento, pero Δv = Δp/m: la masa grande la hace diminuta.' },
        { id: 'igual', texto: 'En los dos por igual', error: 'IN-DIRECTA', siFuera: 'El mínimo de Δp es igual para los dos; Δv no, porque sus masas son muy distintas.' },
        { id: 'ninguno', texto: 'En ninguno, con un buen instrumento', error: 'IN-INSTRUMENTO', siFuera: 'Un mejor instrumento quita errores de medida. Este límite viene de la propia partícula.' },
      ],
      dibujo: { datos: curvaI([]), estado: {} },
      revelar: { datos: curvaI([{ x: 1, y: dvMin(1) / 1000, color: 'o', guias: true }, { x: 1, y: 0, color: 'tinta' }],
        // Los dos valores van arriba, en su color: junto a los puntos taparían la curva.
        { curvas: [Object.assign({}, curvaI([]).curvas[0], { rotulo: `electrón: ${f(dvMin(1) / 1000, 0)} km/s` }), { puntos: [[1, 0], [1, 0]], color: 'tinta', rotulo: `pelota: ${cient(dvMin(1, 0.1))} m/s`, en: [0.3, 262] }] }), estado: {} },
      coincide: 'Coincide: para la pelota la dispersión es tan chica que no se nota; para el electrón, enorme.',
    },
    mira: {
      haz: ['Encierra al electrón', 'Calcula su rapidez'],
      datos: curvaI([{ x: 1, y: dvMin(1) / 1000, color: 'o', rotulo: `${f(dvMin(1) / 1000, 0)} km/s`, guias: true, desde: 2 }]),
      pasos: [
        { estado: { corte: 1 }, texto: 'El producto de las dos dispersiones tiene un piso, ħ/2. La letra ħ («hache barra») es h entre 2π.', ecuacion: [dx, ' · Δp ≥ ', frac('ħ', '2'), ' ≈ ', ...cientP(HBAR / 2, 1), ' J·s'] },
        { estado: { corte: 2 }, texto: 'Con Δx = 1 nm, el menor Δp posible:', ecuacion: ['Δp ≥ ', frac(['1,055 × ', diez(-34)], ['2 · ', diez(-9)]), ' ≈ ', ...cientP(HBAR / 2e-9, 1), ' kg·m/s'] },
        { estado: { corte: 2 }, texto: 'Para el electrón, eso es una dispersión enorme de velocidad.', ecuacion: [dv, ' = ', frac('Δp', 'mₑ'), ` ≈ ${f(dvMin(1) / 1000, 0)} km/s`] },
      ],
    },
    regla: {
      texto: 'Principio de incertidumbre: no se puede preparar una partícula con posición y cantidad de movimiento tan definidas como uno quiera: el producto de sus dispersiones tiene un mínimo.',
      ecuacion: [dx, ' · Δp ≥ ', { llave: [frac('ħ', '2')], nota: 'el piso' }, '   ·   ', 'ħ = ', frac('h', '2π')],
      condicion: 'Δx y Δp son las dispersiones de muchas partículas preparadas igual, no errores del instrumento.',
    },
    mundo: {
      hecho: 'Los detectores de ondas gravitacionales aprietan la luz',
      parrafos: [
        'LIGO, en Estados Unidos, detecta ondas gravitacionales con láseres de brazos de 4 km. Su luz tiene un ruido que no se puede eliminar del todo, por el principio de incertidumbre.',
        'El truco es «apretar» la luz: se baja la incertidumbre de una propiedad a cambio de subir la de otra, que importa menos. Con esa mejora, se esperan cerca de 60 % más detecciones que antes.',
      ],
      pregunta: {
        texto: 'Si una partícula queda ubicada cuatro veces mejor, ¿qué le pasa a la menor Δp?',
        opciones: [
          { id: 'c', texto: 'Se multiplica por 4', correcta: true },
          { id: 'div', texto: 'Se divide entre 4', error: 'IN-DIRECTA', siFuera: 'El producto tiene un piso: si Δx baja, Δp sube.' },
          { id: 'igual', texto: 'No cambia', error: 'IN-INSTRUMENTO', siFuera: 'Ubicar mejor sí tiene un costo en la cantidad de movimiento.' },
        ],
        porque: 'Δp mínima es ħ/2 entre Δx: con Δx cuatro veces menor, el cociente es cuatro veces mayor.',
      },
      fuente: 'LIGO Laboratory (Caltech), «LIGO Surpasses the Quantum Limit», 23 de octubre de 2023.',
    },
    resuelve: {
      pieza: 'ejes',
      generar(s) {
        const k = ((s % 3) + 3) % 3, v = Math.floor(s / 3);
        const [tipo, x, m, que] = (v % 2 === 0 ? RES6 : RES6B)[k];
        if (tipo === 'x') {
          const d = dvMin(x, m);
          return { enunciado: [`Ubicas ${que} con Δx = ${f(x, 1)} nm. ¿Cuál es la menor Δv?`], datos: [D.inc, D.mom, `Masa de ${que}: ${masaTxt(m)}`],
            pasos: [paso('pide', 'Piden la menor dispersión de velocidad.'), paso('datos', `Δx = ${f(x, 1)} nm, o sea ${f(x, 1)} × 10⁻⁹ m.`),
              paso('regla', 'El piso del producto, y Δp = mΔv.', [dv, ' ≥ ', frac('ħ', ['2m', ...dx])]),
              paso('cuentas', 'Se reemplaza en el SI:', [dv, ' ≥ ', frac(['1,055 × ', diez(-34)], ['2 · ', masaTxt(m).replace(' kg', ''), ' · ', `${f(x, 1)} × `, diez(-9)]), ' ≈ ', ...cientP(d), ' m/s']),
              paso('sentido', 'Cuanto más liviana la partícula y más chica la región, más dispersa.')],
            respuesta: [dv, ' ≥ ', neg(`${cient(d)} m/s`)] };
        }
        if (tipo === 'p') {
          const dp = HBAR / (2 * x * 1e-9);
          return { enunciado: [`Una partícula se ubica con Δx = ${f(x, 1)} nm. ¿Cuál es la menor Δp?`], datos: [D.inc],
            pasos: [paso('pide', 'Piden la menor dispersión de cantidad de movimiento.'), paso('datos', `Δx = ${f(x, 1)} nm, que es ${f(x, 1)} × 10⁻⁹ m.`),
              paso('regla', 'Se despeja Δp del principio.', ['Δp ≥ ', frac('ħ', ['2', ...dx])]),
              paso('cuentas', 'Se reemplaza:', ['Δp ≥ ', frac(['1,055 × ', diez(-34)], ['2 · ', `${f(x, 1)} × `, diez(-9)]), ' ≈ ', ...cientP(dp), ' kg·m/s']),
              paso('sentido', 'La masa no entra: el piso de Δp es el mismo para todas.')],
            respuesta: ['Δp ≥ ', neg(`${cient(dp)} kg·m/s`)] };
        }
        const d = HBAR / (2 * m * x) * 1e9;
        return { enunciado: [`Se quiere que ${que} tenga Δv de ${cient(x)} m/s como máximo. ¿Cuál es la menor Δx?`], datos: [D.inc, D.mom, `Masa de ${que}: ${masaTxt(m)}`],
          pasos: [paso('pide', 'Piden la menor región en la que puede estar.'), paso('datos', `Δv = ${cient(x)} m/s.`),
            paso('regla', 'Se despeja Δx, con Δp = mΔv.', [dx, ' ≥ ', frac('ħ', ['2m', ...dv])]),
            paso('cuentas', 'Se reemplaza y se pasa a nm:', [dx, ' ≥ ', `${f(d, 2)} nm`]),
            paso('sentido', 'Si se quiere la velocidad más definida, la partícula ocupa una región mayor.')],
          respuesta: [dx, ' ≥ ', neg(`${f(d, 2)} nm`)] };
      },
    },
    ahoraTu: {
      generar(s) {
        const [que, m, xs] = caso(AHORA6, s), v = dvMin(xs, m);
        return {
          pregunta: [`Ubicas un ${que} con `, dx, ` = ${f(xs, 1)} nm. ¿Cuál es la menor dispersión posible de su velocidad?`],
          datos: [D.inc, D.mom, `Masa del ${que}: ${masaTxt(m)}`],
          opciones: opciones(v, [
            { id: 'sin2', valor: v * 2, error: 'IN-SIN-2', siFuera: t => `Así sale ${t}: olvidaste el 2 de ħ/2.` },
            { id: 'h', valor: v * 2 * Math.PI, error: 'IN-H', siFuera: t => `Así sale ${t}: usaste h en vez de ħ = h/2π.` },
            { id: 'p', valor: v * m, error: 'IN-SIN-MASA', siFuera: t => `${t} es la menor Δp; falta dividir entre la masa.` },
          ], x => `${cient(x)} m/s`),
          solucion: { texto: 'Δp mínima entre la masa.', ecuacion: [dv, ' = 1,055 × ', diez(-34), ' / (2 · ', ...cientP(m), ' · ', ...cientP(xs * 1e-9), ') ≈ ', ...cientP(v), ' m/s'] },
        };
      },
    },
  };

  // Mesas del laboratorio.
  const METALES = [['cesio', 2.1], ['potasio', 2.2], ['sodio', 2.3], ['calcio', 2.9], ['zinc', 4.3]];
  const phiDe = m => METALES.find(x => x[0] === m)[1];
  const dosRectas = val => {
    const f0 = m => phiDe(m) / eV(1), linea = (m, c, disc) => ({ puntos: [[f0(m), 0], [14, eV(14) - phiDe(m)]], color: c, discontinua: disc, rotulo: m, en: [Math.min(12.2, f0(m) + 0.6), Math.min(3.6, eV(Math.min(12.2, f0(m) + 0.6)) - phiDe(m)) + 0.5] });
    const ka = eV(val.f) - phiDe(val.a), kb = eV(val.f) - phiDe(val.b);
    return {
      x: { min: 0, max: 14, paso: 2, nombre: 'f', unidad: '×10¹⁴ Hz', decimales: 0, color: 'h' },
      y: { min: 0, max: 4, paso: 1, nombre: 'Kmáx', unidad: 'eV', decimales: 0, color: 'o' },
      curvas: [linea(val.a, 'o', false), linea(val.b, 'o', true), { puntos: [[val.f, 0], [val.f, 4]], color: 'h', discontinua: true }],
      puntos: [ka > 0 ? { x: val.f, y: ka, color: 'o' } : null, kb > 0 ? { x: val.f, y: kb, color: 'o' } : null].filter(Boolean),
    };
  };
  const lamparaLibre = val => {
    const E = eV(val.f), ph = phiDe(val.m), Km = Math.max(0, E - ph), sale = E > ph && val.b > 0;
    return { datos: { fotones: 3 * val.b, onda: ondaPx(3e8 / (val.f * 1e14) * 1e9), electrones: sale ? val.b : 0, k: Km / 4, rotulos: { foton: `hf ${igR(E)} ${f(E, 2)} eV`, placa: `${val.m}: φ = ${f(ph, 1)} eV`, e: `Kmáx ${igR(Km)} ${f(Km, 2)} eV`, nota: 'no salen electrones' } }, estado: {} };
  };
  const hornoSol = Tk => {
    const d = negro([Tk]), sol = curvaT(5800).curva;
    d.curvas = d.curvas.concat([Object.assign({}, sol, { color: 'tinta', discontinua: true, rotulo: 'Sol', en: [90, 0.55] })]);
    return d;
  };

  // Mesa «Luz que arranca electrones» (Mesa 7, 22 dic 2026; docs/3d.md): cinco montajes en un laboratorio a media luz. Todo
  // sale de nucleo/fotoelectrico3d.js con el motor de plantillas/fisica-moderna (pieza fis-foto-3d): la figura, la lectura
  // y los retos usan el mismo número. En cámara lenta y fuera de escala (la consigna lo dice).
  const F3 = typeof module === 'object' && module.exports ? require('../../../nucleo/fotoelectrico3d.js') : null;
  const foto3 = val => (F3 || self.Fotoelectrico3D).escena(val);
  const MONTAJES = [{ valor: 'tres', texto: 'Tres metales' }, { valor: 'reflector', texto: 'Reflector verde' }, { valor: 'zinc', texto: 'Electroscopio' },
    { valor: 'freno', texto: 'Pila que frena' }, { valor: 'sensor', texto: 'Sensor de faja' }];
  const igual3 = (p, q) => p.caso === q.caso && p.f === q.f && p.b === q.b;
  const mesaFoto3d = {
    id: 'foto-3d', titulo: 'Luz que arranca electrones', pieza: 'fis-foto-3d',
    consigna: 'Elige un montaje y cambia la frecuencia y el brillo. Va en cámara lenta y fuera de escala. Gira para ver salir los electrones.',
    controles: [
      { id: 'caso', etiqueta: 'Montaje', opciones: MONTAJES, inicio: 'tres' },
      { id: 'f', etiqueta: 'f (× 10¹⁴ Hz)', color: 'c-h', min: 4, max: 15, paso: 0.5, inicio: 7.5, unidad: '', decimales: 1 },
      { id: 'b', etiqueta: 'Brillo', color: 'c-f', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: 4, paso: 0.05, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.8, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: foto3(val).datos, estado: {} }),
    lectura: val => {
      const r = foto3(val), e = x => `${f(x, 2)}\u00a0eV`, hf = ['h', fr, ` ≈ ${e(r.E)}`];
      if (r.caso === 'tres') return [...hf, r.salen.length === 3 ? ': salen de los tres' : r.salen.length ? `: salen de ${r.salen.join(' y ')}` : ': no salen electrones'];
      if (r.caso === 'reflector') return ['Reflector: ', K, ` ≈ ${e(r.kReflector)} · lamparita: `, ...(r.k > 0 ? [K, ` ≈ ${e(r.k)}`] : ['no salen electrones'])];
      if (r.caso === 'zinc') return r.k > 0 ? [K, ` ≈ ${e(r.k)}: las laminillas se cierran`] : [...hf, ': no alcanza, siguen abiertas'];
      if (r.caso === 'freno') return r.k > 0 ? [K, ` ≈ ${e(r.k)}: ${r.llega ? 'algunos llegan al colector' : 'todos dan la vuelta'}`] : [...hf, ': no salen electrones'];
      return !r.sirve ? [...hf, ': no salen electrones'] : [K, ` ≈ ${e(r.k)}: ${r.tapado ? 'la caja corta la corriente' : 'hay corriente'}`];
    },
    invitaciones: [
      // Hasta el 22 dic este reto era el caso de la Predice de la idea 1 (reflector rojo bajo el umbral, a todo brillo).
      { texto: 'Con el reflector al brillo máximo, haz que la lamparita dé la misma Kmáx que él.',
        logrado: val => { const r = foto3(val); return val.caso === 'reflector' && val.b === 4 && r.k > 0 && Math.abs(r.k - r.kReflector) < 1e-9; },
        bien: 'Las dos luces tienen ahora 6 × 10¹⁴ Hz: cada fotón trae 2,49 eV.',
        pista: 'Mueve la frecuencia hasta que la lamparita marque el mismo hf que el reflector.' },
      { texto: 'Haz que salgan electrones del sodio y del zinc, pero no del platino.',
        logrado: val => val.caso === 'tres' && foto3(val).salen.length === 2,
        bien: 'La misma luz alcanza para dos funciones trabajo y no para la tercera.',
        pista: 'El aro rojo marca hf: tiene que pasar dos columnas turquesas y no la más alta.' },
      { texto: 'Busca la menor frecuencia que cierra las laminillas del electroscopio.',
        logrado: val => val.caso === 'zinc' && foto3(val).k > 0 && foto3(Object.assign({}, val, { f: val.f - 0.5 })).k === 0,
        bien: 'Es ultravioleta: con menos frecuencia, el zinc no pierde ni un electrón.',
        pista: 'La energía hf tiene que pasar los 4,3 eV del zinc por muy poco.' },
      { texto: 'Con la pila que frena, busca la menor frecuencia con la que algún electrón llega.',
        logrado: val => val.caso === 'freno' && foto3(val).llega && !foto3(Object.assign({}, val, { f: val.f - 0.5 })).llega,
        bien: 'Llegan solo si su potencial de frenado supera los 1,5 V de la pila.',
        pista: 'El brillo no ayuda. Sube la frecuencia hasta que Kmáx pase de 1,5 eV.' },
      { texto: 'Guarda dos casos del mismo montaje y la misma frecuencia, con distinto brillo. ¿Cambia Kmáx?',
        logrado: (val, gs) => foto3(val).k > 0 && gs.some(g => igual3(g, val)) && gs.some(g => g.caso === val.caso && g.f === val.f && g.b !== val.b),
        bien: 'Kmáx no cambia: el brillo solo suma fotones y electrones.',
        pista: 'Usa la pila que frena: guarda un caso, cambia solo el brillo y guarda otro.' },
      { texto: 'Haz que el sensor de la faja deje de funcionar aunque la luz le llegue.',
        logrado: val => val.caso === 'sensor' && !foto3(val).sirve,
        bien: 'La luz llega, pero cada fotón trae menos de los 2,1 eV del cesio.',
        pista: 'Baja la frecuencia por debajo de la frecuencia umbral del cesio.' },
    ],
  };


  return {
    unidad: 'fisica.fisica-moderna',
    version: '0.3.0',
    estado: 'completa',
    calidad: 2,
    letras: { h: 'constante de Planck', c: 'rapidez de la luz', e: 'carga del electrón, en valor absoluto', f: 'frecuencia', 'f₀': 'frecuencia umbral',
      K: 'energía cinética', 'K_máx': 'energía cinética máxima de los electrones', 'φ': 'función trabajo', 'λ': 'longitud de onda', 'λ₀': 'longitud de onda umbral',
      'λ_máx': 'longitud de onda del pico', 'λ_mín': 'longitud de onda mínima de los rayos X', 'V₀': 'potencial de frenado', V: 'voltaje', N: 'fotones por segundo',
      P: 'potencia', E: 'energía', I: 'intensidad', A: 'área', Q: 'carga', R: 'radio de la esfera', k: 'constante de Coulomb', d: 'distancia', t: 'tiempo', T: 'temperatura absoluta',
      'E₁': 'energía del nivel de abajo', 'E₂': 'energía del nivel de arriba', v: 'rapidez', 'γ': 'factor de Lorentz', 'Δt': 'intervalo medido desde fuera',
      'Δt₀': 'tiempo propio', L: 'longitud medida', 'L₀': 'longitud propia', m: 'masa', 'E₀': 'energía en reposo', 'Δx': 'dispersión de la posición',
      'Δp': 'dispersión de la cantidad de movimiento', 'Δv': 'dispersión de la velocidad', p: 'cantidad de movimiento', m_e: 'masa del electrón' },
    requiere: ['/nucleo/kit/piezas/fis-fotones.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/recta.js',
      '/plantillas/fisica-moderna/motor.js', '/nucleo/fotoelectrico3d.js', '/nucleo/kit/piezas/fis-foto-3d.js',
      '/app/sala/holo-lab.js', '/app/sala/holo-luz.js', '/contenido/escenas/fisica/fisica-moderna.js'],
    // Glosario del tema (docs/teoria.md, 4d). Rapidez de la luz y espectro vienen de ondas electromagnéticas; cantidad
    // de movimiento, de impulso y choques; diferencia de potencial, de electrostática.
    glosario: [
      { termino: 'fotón', formas: ['fotón', 'fotones'], def: 'Paquete mínimo de luz. Lleva una energía hf que depende solo de su frecuencia.',
        simple: 'Un paquete de luz.', ejemplos: ['Luz verde de 532 nm: cada uno lleva unos 2,33 eV.', 'Un puntero láser emite miles de billones cada segundo.', 'Los de rayos X llevan miles de eV.'], ver: ['constante de Planck', 'electronvoltio'] },
      { termino: 'constante de Planck', simbolo: 'h', medida: 'J·s', def: 'Número que convierte frecuencia en energía de un fotón: E = hf.',
        simple: 'El número que da la energía de cada paquete de luz.', ejemplos: ['h = 6,63 × 10⁻³⁴ J·s en unidades del SI.', 'h = 4,14 × 10⁻¹⁵ eV·s en electronvoltios.', 'Aparece en E = hf y en la ley de Wien.'], ver: ['fotón'] },
      { termino: 'efecto fotoeléctrico', formas: ['efecto fotoeléctrico', 'fotoeléctrico'], def: 'Salida de electrones de un metal cuando le llega luz de frecuencia suficientemente alta.',
        simple: 'La luz saca electrones de un metal.', ejemplos: ['Una celda de laboratorio que mide la corriente de la placa.', 'Luz ultravioleta que descarga un electroscopio de zinc.', 'La carga del polvo lunar bajo el Sol.'], ver: ['función trabajo', 'frecuencia umbral'] },
      { termino: 'función trabajo', simbolo: 'φ', medida: 'eV', def: 'Energía mínima que necesita un electrón para escapar de un metal. Cada metal tiene la suya.',
        simple: 'Lo que cuesta sacar un electrón.', ejemplos: ['El sodio pide 2,3 eV.', 'El zinc pide 4,3 eV.', 'El cesio pide 2,1 eV, de las más bajas.'], ver: ['efecto fotoeléctrico'] },
      { termino: 'frecuencia umbral', simbolo: 'f₀', medida: 'Hz', def: 'La menor frecuencia de luz que arranca electrones de un metal: f₀ = φ/h.',
        ejemplos: ['Sodio: unos 5,6 × 10¹⁴ Hz.', 'Debajo de ella no sale ningún electrón.', 'Cada metal tiene la suya.'], ver: ['función trabajo'] },
      { termino: 'electroscopio', formas: ['electroscopio', 'electroscopios'], def: 'Aparato con dos laminillas de metal que se abren cuando tiene carga eléctrica y se cierran cuando la pierde.',
        ejemplos: ['Con una placa de zinc cargada, la luz ultravioleta lo descarga.', 'Sirve para ver si un objeto tiene carga.', 'Sus laminillas abiertas indican carga.'], ver: ['efecto fotoeléctrico'] },
      { termino: 'potencial de frenado', simbolo: 'V₀', medida: 'V', def: 'Voltaje al revés que detiene hasta a los electrones más rápidos que salen de un metal con luz.',
        ejemplos: ['Si Kmáx es 1 eV, basta 1 V al revés para frenarlos.', 'Una pila conectada al revés en la celda lo aplica.', 'Con 1 eV más de Kmáx pide 1 V más.'], ver: ['efecto fotoeléctrico', 'electronvoltio'] },
      { termino: 'electronvoltio', simbolo: 'eV', formas: ['electronvoltio', 'electronvoltios'], def: 'Energía que gana un electrón al pasar por una diferencia de potencial de 1 V: 1,6 × 10⁻¹⁹ J.',
        ejemplos: ['La luz visible trae entre 1,8 y 3,1 eV por fotón.', 'Un tubo de 30 kV da 30 000 eV a cada electrón.', 'Un eV es muy poca energía en la vida diaria.'], ver: ['fotón'] },
      { termino: 'intensidad', simbolo: 'I', medida: 'W/m²', def: 'Potencia de la luz que cae en cada metro cuadrado.',
        simple: 'Cuánta potencia llega a cada metro cuadrado.', ejemplos: ['El Sol al mediodía: unos 1000 W/m².', 'Un láser en una mancha chica tiene mucha.', 'Alejar la lámpara la baja.'], ver: ['fotón'] },
      { termino: 'cuerpo negro', formas: ['cuerpo negro', 'cuerpos negros'], def: 'Objeto ideal que absorbe toda la luz que le llega. Al calentarse, brilla según su temperatura.',
        simple: 'Un objeto ideal que solo brilla por su calor.', ejemplos: ['Una brasa se le parece bastante.', 'El Sol, a 5800 K, también.', 'La radiación del cielo sigue su curva.'], ver: ['ley de Wien'] },
      { termino: 'ley de Wien', def: 'El pico de luz de un cuerpo caliente cae en λmáx = 2,9 × 10⁻³ m·K / T.',
        simple: 'Más caliente, pico de onda más corta.', ejemplos: ['El Sol, a 5800 K: pico en unos 500 nm.', 'Un filamento de foco: pico infrarrojo.', 'Una estrella azul está más caliente que una roja.'], ver: ['cuerpo negro'] },
      { termino: 'rayos X', formas: ['rayos X', 'rayo X'], def: 'Ondas de campos muy cortas, de picómetros. Atraviesan la piel, pero mucho menos el hueso.',
        simple: 'Luz de onda muy corta que atraviesa la piel.', ejemplos: ['Una placa de tórax.', 'El escáner de maletas del aeropuerto.', 'Un tubo de 30 kV da hasta 41 pm.'], ver: ['espectro electromagnético', 'fotón'] },
      { termino: 'láser', formas: ['láser', 'láseres'], def: 'Fuente de luz de un solo color, con sus fotones iguales y en fase, gracias a la emisión estimulada.',
        simple: 'Luz de un solo color y muy ordenada.', ejemplos: ['El puntero verde de 532 nm.', 'El lector de códigos de una tienda.', 'El que envía datos desde una sonda.'], ver: ['emisión estimulada'] },
      { termino: 'emisión estimulada', def: 'Un fotón que pasa junto a un átomo excitado provoca otro idéntico: igual color, dirección y fase.',
        simple: 'Un fotón hace salir otro igual a él.', ejemplos: ['Es la base del láser.', 'Dos fotones iguales salen donde había uno.', 'El átomo baja del nivel E₂ al E₁.'], ver: ['láser'] },
      { termino: 'inversión de población', def: 'Situación con más átomos en el nivel alto que en el bajo, que permite a un láser amplificar.',
        ejemplos: ['Un láser la mantiene con energía que le llega de fuera.', 'Sin ella, el haz se absorbe.', 'En equilibrio térmico no ocurre.'], ver: ['láser'] },
      { termino: 'relatividad especial', formas: ['relatividad especial', 'relatividad'], def: 'Teoría de Einstein (1905): las leyes y la rapidez de la luz son iguales para todo observador sin aceleración.',
        simple: 'Las reglas para quienes se mueven a ritmo constante.', ejemplos: ['Muones rápidos viven más.', 'Los satélites deben corregir sus relojes.', 'La energía en reposo, E₀ = mc².'], ver: ['tiempo propio', 'rapidez de la luz'] },
      { termino: 'tiempo propio', simbolo: 'Δt₀', medida: 's', def: 'Tiempo que marca un reloj que está junto a los dos sucesos. Ningún otro observador mide menos.',
        simple: 'El tiempo del reloj que viaja con la cosa.', ejemplos: ['Nave a 0,6c: 4 s propios son 5 s para la estación.', 'La vida del muón en reposo, 2,2 µs.', 'El pulso de Nadia medido por su propio reloj.'], ver: ['relatividad especial'] },
      { termino: 'longitud propia', simbolo: 'L₀', medida: 'm', def: 'Largo de un objeto medido por quien está quieto junto a él.',
        simple: 'El largo que mide quien va con el objeto.', ejemplos: ['El largo de una nave para su tripulación.', 'El andén para quien espera en él.', 'Es la mayor que se puede medir.'], ver: ['tiempo propio'] },
      { termino: 'principio de incertidumbre', def: 'No se puede preparar una partícula con posición y cantidad de movimiento tan definidas como se quiera: Δx·Δp ≥ ħ/2.',
        simple: 'Ubicar mejor cuesta conocer peor la velocidad.', ejemplos: ['Electrón encerrado en 1 nm: Δv de unos 58 km/s.', 'Para una pelota el efecto no se nota.', 'El ruido cuántico de la luz de un láser.'] },
      { termino: 'dispersión', def: 'Cuánto se reparten los resultados al medir muchas veces partículas preparadas igual.',
        simple: 'Qué tan repartidos salen los resultados.', ejemplos: ['Δx: dispersión de la posición.', 'Δp: dispersión de la cantidad de movimiento.', 'No es un error del aparato.'], ver: ['principio de incertidumbre'] },
    ],
    // Laboratorio: dos metales en la recta Kmáx–f (el umbral de cada uno y la misma pendiente h), la lámpara con el
    // metal a elección y el brillo en 0, y el horno que se vuelve estrella comparado con el Sol.
    laboratorio: [
      mesaFoto3d,
      visto({
        id: 'dos-metales', titulo: 'Dos metales, dos rectas', pieza: 'ejes',
        consigna: 'La frecuencia corre sola. Elige dos metales: ¿de cuál salen electrones primero? Compara las pendientes.',
        controles: [
          { id: 'a', etiqueta: 'Metal 1', inicio: 'cesio', opciones: METALES.map(([m]) => ({ valor: m, texto: m })) },
          { id: 'b', etiqueta: 'Metal 2', inicio: 'zinc', opciones: METALES.map(([m]) => ({ valor: m, texto: m })) },
          { id: 'f', etiqueta: 'f (× 10¹⁴ Hz)', color: 'c-h', min: 2, max: 14, paso: 0.5, inicio: 8, unidad: '', decimales: 1, auto: { velocidad: 2, modo: 'rebota' } },
        ],
        dibujo: val => ({ datos: dosRectas(val), estado: {} }),
        lectura: val => { const k = m => eV(val.f) - phiDe(m); return [`${val.a}: ${k(val.a) > 0 ? f(k(val.a), 2) + ' eV' : 'nada'} · ${val.b}: ${k(val.b) > 0 ? f(k(val.b), 2) + ' eV' : 'nada'}`]; },
        arrastres: [{ id: 'frecuencia', etiqueta: 'marca de la frecuencia', color: 'c-h',
          donde: val => { const g = EJ().geometria(dosRectas(val)); return { x: g.X(val.f), y: g.Y(0) }; },
          mover: (pt, val) => ({ f: EJ().geometria(dosRectas(val)).Xi(pt.x) }) }],
        invitaciones: [
          { texto: 'Con el cesio en la mesa, busca la menor frecuencia que ya saca electrones.',
            logrado: val => (val.a === 'cesio' || val.b === 'cesio') && eV(val.f) > phiDe('cesio') && eV(val.f - 0.5) <= phiDe('cesio'),
            bien: 'Debajo de la frecuencia umbral, ningún brillo saca electrones del cesio.' },
          { texto: 'Haz que salgan electrones de dos metales distintos a la vez.',
            logrado: val => val.a !== val.b && eV(val.f) > phiDe(val.a) && eV(val.f) > phiDe(val.b),
            bien: 'Las dos rectas son paralelas: su pendiente es la constante de Planck.' },
          { texto: 'Saca electrones del sodio con cerca de 1 electronvoltio de energía.',
            logrado: val => [val.a, val.b].some(m => m === 'sodio' && Math.abs(eV(val.f) - phiDe(m) - 1) < 0.05),
            bien: 'Un electronvoltio es poquísimo, 1,6 × 10⁻¹⁹ J, pero basta para un electrón.' },
          { texto: 'Elige dos metales distintos cuyas rectas casi se encimen.',
            logrado: val => val.a !== val.b && Math.abs(phiDe(val.a) - phiDe(val.b)) <= 0.1 + 1e-9,
            bien: 'Misma pendiente para todos: solo cambia dónde arranca cada recta.' },
        ],
      }),
      {
        id: 'lampara-libre', titulo: 'Lámpara, metal y brillo', pieza: 'fis-fotones',
        consigna: 'Elige el metal, la frecuencia y el brillo, también brillo 0. Busca el color más bajo que todavía arranca electrones.',
        controles: [
          { id: 'm', etiqueta: 'Metal', inicio: 'sodio', opciones: METALES.map(([m]) => ({ valor: m, texto: m })) },
          { id: 'f', etiqueta: 'f (× 10¹⁴ Hz)', color: 'c-h', min: 4, max: 15, paso: 0.5, inicio: 7, unidad: '', decimales: 1 },
          { id: 'b', etiqueta: 'Brillo', color: 'c-d', min: 0, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        ],
        dibujo: val => lamparaLibre(val),
        lectura: val => { const km = eV(val.f) - phiDe(val.m); return [`${val.m}: hf ≈ ${f(eV(val.f), 2)}\u00a0eV · `, K, km > 0 && val.b ? ` ≈ ${f(km, 2)}\u00a0eV` : ': no salen']; },
        invitaciones: [
          { texto: 'Con el brillo al máximo, logra que no salga ningún electrón.',
            logrado: val => val.b === 4 && lamparaLibre(val).datos.electrones === 0,
            bien: 'Mucho brillo y nada: cada fotón, solo, no paga la función trabajo.' },
          { texto: 'Con el zinc, busca la menor frecuencia que todavía arranca electrones.',
            logrado: val => val.m === 'zinc' && lamparaLibre(val).datos.electrones > 0 && eV(val.f - 0.5) <= phiDe('zinc'),
            bien: 'El zinc pide ultravioleta: la luz visible no le alcanza.' },
          { texto: 'Guarda dos casos con la misma luz y metales distintos. ¿Cambia Kmáx?',
            logrado: (val, guardados) => {
              const sale = x => lamparaLibre(x).datos.electrones > 0;
              return sale(val) && guardados.some(g => g.f === val.f && g.b === val.b && g.m !== val.m && sale(g))
                && guardados.some(g => g.f === val.f && g.b === val.b && g.m === val.m);
            },
            bien: 'Misma luz: Kmáx cambia justo lo que cambia la función trabajo.' },
        ],
      },
      {
        id: 'horno-estrella', titulo: 'Del horno a la estrella', pieza: 'ejes',
        consigna: 'Corre el pico de la curva desde 1000 K hasta 10 000 K. La curva gris es el Sol, para comparar.',
        controles: [{ id: 'T', etiqueta: 'T', color: 'c-h', min: 1000, max: 10000, paso: 500, inicio: 3000, unidad: 'K', decimales: 0 }],
        dibujo: val => ({ datos: hornoSol(val.T), estado: {} }),
        lectura: val => [T, ` = ${f(val.T, 0)}\u00a0K → `, lmax, ` ${igR(WIEN / val.T, 0)} ${f(WIEN / val.T, 0)}\u00a0nm`],
        arrastres: [{ id: 'pico', etiqueta: 'pico de la curva', color: 'c-h',
          donde: val => { const g = EJ().geometria(hornoSol(val.T)); return { x: g.X(WIEN / val.T), y: g.Y(1) }; },
          mover: (pt, val) => ({ T: WIEN / Math.max(1, EJ().geometria(hornoSol(val.T)).Xi(pt.x)) }) }],
        invitaciones: [
          { texto: 'Pon el pico justo en 580 nm, en la luz amarilla.',
            logrado: val => Math.abs(WIEN / val.T - 580) < 1e-6,
            bien: 'Casi como el Sol: su pico cae en medio del visible.' },
          { texto: 'Busca la temperatura más baja con el pico dentro del visible, bajo 700 nm.',
            logrado: val => WIEN / val.T <= 700 && WIEN / (val.T - 500) > 700,
            bien: 'Un poco más frío y el pico se va al infrarrojo, aunque brille rojo.' },
          { texto: 'Haz que el pico caiga en el ultravioleta, por debajo de 400 nm.',
            logrado: val => WIEN / val.T < 400,
            bien: 'Así son las estrellas azules: más calientes, pico más corto.' },
          { texto: 'Guarda dos temperaturas, una el doble de la otra, y compara sus picos.',
            logrado: (val, guardados) => guardados.some(g => g.T * 2 === val.T || val.T * 2 === g.T) && guardados.some(g => g.T === val.T),
            bien: 'Doble temperatura, pico a la mitad: en la ley de Wien, λ·T es fijo.' },
        ],
      },
    ],
    historia: {
      texto: 'A fines del siglo XIX, medir con precisión la luz de los cuerpos calientes mostró que los modelos fallaban. En 1900, Planck reprodujo las curvas suponiendo energía en paquetes. En 1905, Einstein llevó la idea a la luz misma para explicar el efecto fotoeléctrico, y ese mismo año publicó la relatividad especial.',
      pregunta: '¿Qué experimento mostrarías para convencer a alguien de que la luz llega en paquetes?',
      fuente: { titulo: 'Max Planck Society — What did Max Planck discover?', url: 'https://www.mpg.de/19252749/what-did-max-planck-discover' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'foto-3d': ['fotoelectrico'],
      'dos-metales': ['fotoelectrico'],
      'lampara-libre': ['fotoelectrico'],
      'horno-estrella': ['cuerpo-negro'],
    },
    ideas: [fotoelectrico, fotones, cuerpo, rayosX, relatividad, incertidumbre],
  };
});
