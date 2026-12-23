/*
 * Generador «Ondas electromagnéticas» (ondas-electromagneticas-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de fisica.ondas-electromagneticas (docs/tanda-b3/propuesta-ondas-electromagneticas.md). Funciona en el
 * navegador (window.Generadores['ondas-electromagneticas-practica']) y en Node. Constante: c = 3 × 10⁸ m/s.
 *
 * Tipos por idea (nivel): campos-cruzados: campo-b (1), campo-e (2), en-un-punto (3) · todas-a-c: viaje (1), eco (2),
 * dos-ecos (3) · espectro: lambda-de-f (1), antena (2), cuantas-ondas (3) · cambio-de-medio: lambda-medio (1),
 * tiempo-medio (2), entre-medios (3).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'ondas-electromagneticas-practica', UNIDAD = 'fisica.ondas-electromagneticas', C = 3e8;
  const FUENTE = 'docs/investigacion/ondas-electromagneticas-ideas-erroneas.md';
  const DOC = { OE1: 'parcial', OE3: 'parcial' };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', NB = '\u00a0';
  const num = (x, d = 2) => Number(x.toFixed(d)).toString().replace(/^(-?\d+)/, m => (Math.abs(m) >= 10000 ? m.replace(/\B(?=(\d{3})+$)/g, NB) : m)).replace('.', ',').replace(/^-/, '−');
  function cient(x, d = 2) {
    let e = Math.floor(Math.log10(Math.abs(x)) + 1e-9), m = Number((x / 10 ** e).toFixed(d));
    if (m >= 10) { m /= 10; e += 1; }
    if (e >= -1 && e <= 3) return num(x, d + 1);
    const pot = `10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map(k => SUP[k]).join('')}`;
    return m === 1 ? pot : `${num(m, d)}${NB}×${NB}${pot}`;
  }
  const D = {
    c: 'Rapidez de la luz: c = 3 × 10⁸ m/s', eb: 'En el vacío: E = c·B, en cada punto y en cada instante', nt: '1 nT = 10⁻⁹ T',
    viaje: 'Distancia recorrida: d = c·t', eco: 'Un eco recorre dos veces la distancia al objeto', vel: 'Rapidez del avión: distancia que se acerca entre el tiempo',
    onda: 'c = λ·f', mhz: '1 MHz = 10⁶ Hz', khz: '1 kHz = 10³ Hz', ghz: '1 GHz = 10⁹ Hz', nm: '1 nm = 10⁻⁹ m', mm: '1 mm = 10⁻³ m',
    n: 'Índice de refracción: n = c/v', ln: 'λ = λ₀/n, con λ₀ la longitud de onda en el aire', dv: 'Distancia recorrida en el medio: d = v·t',
  };
  // Cada error es [código, valor, explicación]. Los que se escriben igual que la correcta o que otro, quedan a menos de
  // 3 % de ella o no son positivos se descartan. Si faltan para completar cinco, se agregan de `extra` (de cuenta).
  function armar(correcto, errores, f) {
    const vistos = new Set([f(correcto)]), out = [];
    const extra = [['OE-CUENTA', correcto * 10, 'Te salió diez veces más: revisa las potencias de 10.'], ['OE-CUENTA', correcto / 10, 'Te salió diez veces menos: revisa las potencias de 10.'],
      ['OE-CUENTA', correcto * 2, 'Te salió el doble: revisa si multiplicaste por 2 de más.'], ['OE-CUENTA', correcto / 2, 'Te salió la mitad: revisa si dividiste entre 2 de más.']];
    for (const [id, v, ex] of errores.concat(extra)) {
      if (out.length >= 4) break;
      if (!Number.isFinite(v) || v <= 0 || Math.abs(v / correcto - 1) < 0.03) continue;
      const t = f(v);
      if (vistos.has(t)) continue;
      vistos.add(t);
      out.push({ id, clave: t, texto: t, explicacion: ex, respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? FUENTE : null });
    }
    return { correcta: f(correcto), errores: out, valor: correcto };
  }
  const caso = (correcto, errores, f, o) => Object.assign(armar(correcto, errores, f), o);
  const con = u => x => `${cient(x)}${NB}${u}`;
  const PARTE = { 2: 'la mitad', 3: 'la tercera parte', 4: 'la cuarta parte' };
  const CONSTRUIR = {
    'campo-b'(r) {
      const Em = r.elegir([15, 45, 75, 120, 180, 270, 450, 660]), B = Em / C;
      return caso(B, [['OE-POR-C', Em * C, 'Multiplicaste por c. El campo que es c veces mayor es el eléctrico, así que se divide.'], ['OE-POR-C', Em, 'Repetiste el número del campo eléctrico. Van en fase, pero no valen lo mismo.'], ['OE-C2', B / C, 'Dividiste dos veces entre c.']], con('T'), {
        enunciado: [`En el vacío, el campo eléctrico de una onda llega a ${Em}${NB}V/m.`], pregunta: ['¿Cuál es el mayor valor de su campo magnético?'], datos: [D.eb, D.c],
        solucion: ['El campo eléctrico es c veces el magnético: se divide entre c.', `B = ${Em}/(3 × 10⁸) = ${con('T')(B)}`], _datos: { Em } });
    },
    'campo-e'(r) {
      const Bn = r.elegir([5, 20, 40, 60, 90, 150, 200, 300]), E = Bn * 1e-9 * C;
      return caso(E, [['OE-POR-C', Bn * 1e-9 / C, 'Dividiste entre c. Para volver al campo eléctrico se multiplica.'], ['ES-UNIDAD', Bn * C, 'Dejaste los nanoteslas como si fueran teslas.'], ['ES-UNIDAD', E * 1000, 'Tomaste el nano como 10⁻⁶; es 10⁻⁹.']], con('V/m'), {
        enunciado: [`En el vacío, el campo magnético de una señal llega a ${Bn}${NB}nT.`], pregunta: ['¿Cuál es el mayor valor de su campo eléctrico?'], datos: [D.eb, D.c, D.nt],
        solucion: [`En teslas: ${Bn} × 10⁻⁹ T.`, `E = 3 × 10⁸ · ${Bn} × 10⁻⁹ = ${con('V/m')(E)}`], _datos: { Bn } });
    },
    'en-un-punto'(r) {
      const k = r.elegir([2, 3, 4]), Em = k * r.elegir([30, 60, 90, 150, 240]), B = Em / k / C;
      return caso(B, [['OE14', Em / C, 'Ese es el mayor valor del campo magnético. En ese punto ninguno de los dos está en su máximo.'], ['OE14', Em / C * (k + 1) / k, 'Hiciste crecer un campo mientras el otro baja. Van en fase: bajan juntos.'], ['OE-POR-C', Em / k * C, 'Multiplicaste por c en vez de dividir.'], ['OE-CUENTA', B / k, 'Tomaste la parte dos veces.']], con('T'), {
        enunciado: [`En el vacío, el campo eléctrico de una onda llega a ${Em}${NB}V/m. En cierto punto vale ${PARTE[k]} de ese máximo.`], pregunta: ['¿Cuánto vale el campo magnético en ese punto?'], datos: [D.eb, D.c],
        solucion: [`En ese punto E = ${Em}/${k} = ${num(Em / k)}${NB}V/m.`, `B = ${num(Em / k)}/(3 × 10⁸) ≈ ${con('T')(B)}`], _datos: { Em, k } });
    },
    viaje(r) {
      const [que, d] = r.elegir([['La luz del Sol va hacia Venus', 1.08e11], ['Una señal de radio sale hacia un satélite', 3.6e7], ['La luz del Sol va hacia Marte', 2.28e11], ['Una señal de radio va hacia una sonda', 9e9], ['Un pulso de luz va hacia un globo', 3e4], ['Una señal baja desde una estación espacial', 4.2e5]]), t = d / C;
      return caso(t, [['OE1', d / 340, 'Usaste la rapidez del sonido. La luz y la radio van a c.'], ['OE-IDA', 2 * t, 'Contaste la ida y la vuelta; es un solo viaje.'], ['OE-POR-C', C / d, 'Dividiste al revés: el tiempo es distancia entre rapidez.']], con('s'), {
        enunciado: [`${que}, a ${cient(d)}${NB}m de distancia.`], pregunta: ['¿Cuánto tarda en recorrer esa distancia?'], datos: [D.viaje, D.c],
        solucion: ['El tiempo es la distancia entre la rapidez.', `t = ${cient(d)}/(3 × 10⁸) = ${con('s')(t)}`], _datos: { d } });
    },
    eco(r) {
      const t = r.elegir([4e-5, 8e-5, 1.2e-4, 2e-4, 3.6e-4, 6e-4]), que = r.elegir(['un avión', 'un barco', 'una nube de lluvia', 'un cerro']), d = C * t / 2;
      return caso(d, [['OE-IDA', 2 * d, 'Ese es todo el recorrido, de ida y de vuelta. El objeto está a la mitad.'], ['OE-IDA', d / 2, 'Dividiste dos veces entre 2.'], ['OE1', 340 * t / 2, 'Usaste la rapidez del sonido.'], ['OE-POR-C', C / t, 'Dividiste la rapidez entre el tiempo; se multiplican.']], con('m'), {
        enunciado: [`Un radar apunta a ${que}. El eco vuelve ${cient(t)}${NB}s después de salir el pulso.`], pregunta: ['¿A qué distancia está?'], datos: [D.viaje, D.c, D.eco],
        solucion: [`Ida y vuelta: 3 × 10⁸ · ${cient(t)} = ${cient(2 * d)}${NB}m.`, `La distancia es la mitad: ${con('m')(d)}`], _datos: { t } });
    },
    'dos-ecos'(r) {
      const v = r.elegir([150, 180, 240, 300, 360]), D1 = r.elegir([45, 60, 75]) * 1000, dt = r.elegir([2, 5, 10]), t1 = 2 * D1 / C, t2 = 2 * (D1 - v * dt) / C, us = x => num(x * 1e6, 2);
      return caso(v, [['OE-IDA', 2 * v, 'Olvidaste que el eco va y vuelve: la distancia es la mitad.'], ['OE-IDA', v / 2, 'Dividiste dos veces entre 2.'], ['OE-CUENTA', v * dt, 'Esos son los metros que se acercó. Falta dividir entre el tiempo.'], ['OE1', 340, 'Esa es la rapidez del sonido, no la del avión.']], con('m/s'), {
        enunciado: [`Un avión vuela directo hacia un radar. Un eco tarda ${us(t1)}${NB}µs y otro, enviado ${dt}${NB}s después, tarda ${us(t2)}${NB}µs.`], pregunta: ['¿Con qué rapidez vuela el avión?'], datos: [D.viaje, D.c, D.eco, D.vel, '1 µs = 10⁻⁶ s'],
        solucion: [`Distancias: ${cient(D1)}${NB}m y ${cient(D1 - v * dt)}${NB}m, la mitad de cada recorrido.`, `Se acercó ${num(v * dt)}${NB}m en ${dt}${NB}s: ${con('m/s')(v)}`], _datos: { t1: Number((t1 * 1e6).toFixed(2)), t2: Number((t2 * 1e6).toFixed(2)), dt } });
    },
    'lambda-de-f'(r) {
      const [t, f, d, k] = r.elegir([['500 kHz', 5e5, D.khz, 1e3], ['1500 kHz', 1.5e6, D.khz, 1e3], ['120 MHz', 1.2e8, D.mhz, 1e6], ['400 MHz', 4e8, D.mhz, 1e6], ['6 GHz', 6e9, D.ghz, 1e9], ['10 GHz', 1e10, D.ghz, 1e9], ['25 MHz', 2.5e7, D.mhz, 1e6]]), L = C / f;
      return caso(L, [['ES-INVERSA', f / C, 'Dividiste la frecuencia entre c. Es c entre la frecuencia.'], ['ES-UNIDAD', C / (f / k), 'Dejaste el prefijo sin pasar a hertz.'], ['ES-UNIDAD', L * 1000, 'El prefijo te quedó mil veces corto.'], ['ES-POR', C * f, 'Multiplicaste c por la frecuencia.']], con('m'), {
        enunciado: [`Una señal tiene una frecuencia de ${t.replace(' ', NB)}.`], pregunta: ['¿Cuál es su longitud de onda en el aire?'], datos: [D.onda, D.c, d],
        solucion: [`En hertz: ${cient(f)}${NB}Hz.`, `λ = 3 × 10⁸/(${cient(f)}) = ${con('m')(L)}`], _datos: { f } });
    },
    antena(r) {
      const M = r.elegir([15, 30, 40, 60, 125, 250, 300]), L = C / (M * 1e6);
      return caso(L / 2, [['OE-CUENTA', L, 'Esa es la onda completa; la antena mide la mitad.'], ['OE-CUENTA', L / 4, 'Dividiste entre 2 una vez de más.'], ['ES-INVERSA', M * 1e6 / C / 2, 'Dividiste la frecuencia entre c. Es al revés.'], ['ES-UNIDAD', L / 2 * 1000, 'Pasaste los megahertz como si fueran kilohertz.']], con('m'), {
        enunciado: [`Una antena mide la mitad de la longitud de onda que recibe. Se diseña para una señal de ${M}${NB}MHz.`], pregunta: ['¿Cuánto debe medir?'], datos: [D.onda, D.c, D.mhz],
        solucion: [`λ = 3 × 10⁸/(${cient(M * 1e6)}) = ${con('m')(L)}`, `La mitad: ${con('m')(L / 2)}`], _datos: { M } });
    },
    'cuantas-ondas'(r) {
      const nm = r.elegir([400, 500, 600]), mm = r.elegir([3, 6, 9, 12]), N = mm * 1e6 / nm, s = x => `${num(x, 0)} ondas`;
      return caso(N, [['ES-UNIDAD', N * 10, 'Te quedó una potencia de 10 de más al pasar los nanómetros.'], ['ES-UNIDAD', N / 10, 'Te quedó una potencia de 10 de menos al pasar los nanómetros.'], ['ES-UNIDAD', N / 1000, 'Pasaste los milímetros como si fueran micrómetros.'], ['OE-CUENTA', N / mm, 'Ese es el número de ondas en un solo milímetro.']], s, {
        enunciado: [`Una luz tiene una frecuencia de ${cient(C / (nm * 1e-9), 3)}${NB}Hz y viaja en el aire.`], pregunta: [`¿Cuántas ondas completas caben en ${mm}${NB}mm?`], datos: [D.onda, D.c, D.mm],
        solucion: [`λ = c/f = ${cient(nm * 1e-9, 3)}${NB}m.`, `${mm} × 10⁻³ entre ${cient(nm * 1e-9, 3)} son ${s(N)}`], _datos: { f: Number((C / (nm * 1e-9)).toPrecision(4)), mm } });
    },
    'lambda-medio'(r) {
      const L0 = r.elegir([420, 480, 540, 600, 660]), n = r.elegir([1.2, 1.5, 1.6, 2]), L = L0 / n, s = x => `${num(x, 1)}${NB}nm`;
      return caso(L, [['ME-FREC', L0, 'Eso mide en el aire. Lo que se conserva es la frecuencia; la onda se acorta.'], ['ME-POR-N', L0 * n, 'Multiplicaste por el índice; la onda se acorta, así que se divide.'], ['ME-POR-N', L0 / n / n, 'Dividiste dos veces entre el índice.'], ['ME-POR-N', L0 * (n - 1), 'Usaste n − 1 en vez de n.']], s, {
        enunciado: [`Una luz de ${L0}${NB}nm en el aire entra a un material de índice ${num(n)}.`], pregunta: ['¿Cuánto mide su onda dentro del material?'], datos: [D.ln],
        solucion: ['La onda se acorta tantas veces como dice el índice.', `λ = ${L0}/${num(n)} = ${s(L)}`], _datos: { L0, n } });
    },
    'tiempo-medio'(r) {
      const n = r.elegir([1.2, 1.25, 1.5]), d = r.elegir([12, 60, 150, 900, 3000, 12000]), t = d * n / C;
      return caso(t, [['ME-RAPIDEZ', d / C, 'Usaste la rapidez del vacío; dentro del material la luz va más lento.'], ['ME-POR-N', d / C / n, 'Hiciste que el material acelere la luz. La frena.'], ['ME-POR-N', d * n * n / C, 'Aplicaste el índice dos veces.'], ['OE-IDA', 2 * t, 'Contaste la ida y la vuelta.']], con('s'), {
        enunciado: [`La luz recorre ${num(d)}${NB}m dentro de un material de índice ${num(n)}.`], pregunta: ['¿Cuánto tarda?'], datos: [D.n, D.dv, D.c],
        solucion: [`v = 3 × 10⁸/${num(n)} = ${cient(C / n)}${NB}m/s.`, `t = ${num(d)}/(${cient(C / n)}) = ${con('s')(t)}`], _datos: { d, n } });
    },
    'entre-medios'(r) {
      const [a, b] = r.elegir([[1.2, 1.5], [1.25, 1.5], [1.2, 1.6], [1.5, 1.25], [1.6, 1.2], [1.5, 2]]), L1 = r.elegir([300, 360, 420, 480]), L = L1 * a / b, s = x => `${num(x, 1)}${NB}nm`;
      return caso(L, [['ME-POR-N', L1 * b / a, 'Invertiste los índices: a mayor índice, onda más corta.'], ['ME-FREC', L1, 'Creíste que la onda no cambia. Lo que se conserva es la frecuencia.'], ['ME-POR-N', L1 / b, 'Dividiste como si la luz viniera del aire.'], ['ME-POR-N', L1 * a, 'Te quedaste en lo que mide en el aire.']], s, {
        enunciado: [`Dentro de un material de índice ${num(a)}, una luz mide ${L1}${NB}nm. Pasa a otro de índice ${num(b)}.`], pregunta: ['¿Cuánto mide su onda en el segundo material?'], datos: [D.ln],
        solucion: [`En el aire mediría ${num(a)} · ${L1} = ${s(L1 * a)}.`, `En el segundo: ${num(L1 * a, 1)}/${num(b)} = ${s(L)}`], _datos: { a, b, L1 } });
    },
  };
  const TIPOS_POR_IDEA = {
    'campos-cruzados': ['campo-b', 'campo-e', 'en-un-punto'],
    'todas-a-c': ['viaje', 'eco', 'dos-ecos'],
    espectro: ['lambda-de-f', 'antena', 'cuantas-ondas'],
    'cambio-de-medio': ['lambda-medio', 'tiempo-medio', 'entre-medios'],
  };
  const IDEA_DE = {}, NIVEL = {};
  for (const [i, l] of Object.entries(TIPOS_POR_IDEA)) l.forEach((t, k) => { IDEA_DE[t] = i; NIVEL[t] = k + 1; });
  const VARS = {};
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const construir = (tipo, rng) => CONSTRUIR[tipo](rng);
  // Papel (regla 6): las cuatro ideas, de básico a examen.
  const PAPEL = { 'papel-1': 'campo-b', 'papel-2': 'viaje', 'papel-3': 'lambda-de-f', 'papel-4': 'lambda-medio', 'papel-5': 'eco', 'papel-6': 'tiempo-medio', 'papel-7': 'cuantas-ondas', 'papel-8': 'entre-medios' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS);
    const tipo = fijo || (opciones.tipo && IDEA_DE[opciones.tipo] === idea ? opciones.tipo : rng.elegir(TIPOS_POR_IDEA[idea]));
    const o = construir(tipo, rng);
    const alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores: o.errores, rng });
    return { id: `${ID}#${semilla}`, unidadCatalogo: UNIDAD, variables: VARS, enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos,
      alternativas, solucion: o.solucion, respuesta: { valor: o.correcta, unidad: '' }, _datos: Object.assign({ idea, tipo, nivel: NIVEL[tipo] }, o._datos) };
  }
  return { id: ID, titulo: 'Ondas electromagnéticas', generar, construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
