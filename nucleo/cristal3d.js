/*
 * Cristales de verdad en su celda cúbica (Mesa 4, 17 dic 2026): el cálculo de la mesa 3D «Cristales de verdad» de
 * quimica.liquidos-y-solidos (pieza quim-cristal-3d). Sin DOM ni three.js (regla 1): la pieza solo dibuja lo que este
 * módulo calcula. Funciona en el navegador (window.Cristal3D) y en Node.
 *
 * Cinco sólidos de celda cúbica, cada uno con su base (dónde van sus átomos o iones en la celda, en aristas: a = 1), su
 * arista medida a (pm), la masa molar de cada especie (g/mol) y la densidad medida, solo para comparar:
 *   fe       hierro α        cúbica centrada en el cuerpo         a = 286,65 pm   7,874 g/cm³   (CRC Handbook)
 *   cu       cobre           cúbica centrada en las caras         a = 361,49 pm   8,96 g/cm³    (CRC Handbook)
 *   nacl     sal (NaCl)      Cl⁻ en vértices y caras; Na⁺ en aristas y centro       a = 564,02 pm   2,165 g/cm³ (CRC)
 *   diamante carbono        la de las caras más 4 átomos adentro                    a = 356,71 pm   3,515 g/cm³ (CRC)
 *   hielo    hielo cúbico Ic los oxígenos del agua, como el diamante                 a = 635,8 pm    0,93 g/cm³
 *            (M. Chaplin, «Cubic ice», London South Bank University: celda de 6,358 Å con 8 moléculas, densidad 0,93).
 *            Es primo del hielo de la congeladora (hexagonal, 0,917 g/cm³): en los dos, cada molécula se une a 4
 *            vecinas por puentes de hidrógeno y deja huecos; los dos flotan.
 * Lo que sale de aquí, por cuenta (de las tablas solo vienen a, M y los radios iónicos):
 *   - la fracción de cada sitio: la mitad por cada coordenada que cae sobre una cara del cubo (⅛ vértice, ¼ arista,
 *     ½ cara, 1 adentro);
 *   - las partículas por celda de cada especie (suma de fracciones);
 *   - el número de coordinación: los vecinos a la menor distancia, contados por fuerza bruta en 3 × 3 × 3 celdas;
 *   - la densidad: ρ = Σ (Z · M) / (N_A · a³), en g/cm³; si es menor que la del agua líquida (1,00), flota, y la parte
 *     hundida es ρ / 1,00 (principio de Arquímedes);
 *   - el radio con que se dibujan las esferas que se tocan: la mitad de la distancia al vecino; en la sal, los radios
 *     iónicos de Shannon (Na⁺ 102 pm, Cl⁻ 181 pm), que suman casi a/2.
 * Las pruebas (cristal3d.test.js) rehacen las cuentas aparte y comparan la densidad con la medida.
 *
 * El recorrido (la animación de la mesa, t de 0 a 100): primero el objeto de todos los días (0 a 18), después el
 * acercamiento que lo cambia por su celda (18 a 32), después el conteo de los trozos o de los vecinos, uno por uno (32 a
 * 82), y al final la cuenta completa, quieta (82 a 100). recorrido(t, total) dice cuánto se ve de cada cosa.
 *
 * Funciones:
 *   cristal(k)       → { k, nombre, corto, red, a, M, especies, sitios: [{ p, especie, tipo, fraccion, dentro }],
 *                        porCelda: { especie: Z }, particulasPorCelda, coordinacion, distancia (pm), densidad,
 *                        densidadMedida, radios: { especie: r/a }, flota, hundido }
 *   bloque(k)        → { puntos, especies, centro, vecinos, distancia, n }: un bloque de n × n × n celdas y un sitio
 *                        con todos sus vecinos más cercanos adentro (el más cercano al centro del bloque)
 *   ordenCelda(k)    → índices de los sitios en el orden en que se cuentan (vértices, aristas, caras, adentro)
 *   recorrido(t, N)  → { objeto, red, contados, fase }: opacidad del objeto (0 a 1), avance del acercamiento a la red
 *                        (0 a 1) y cuántos de los N ya se contaron
 *   conteo(k, vista, t) → { contados, total, parcial, completo }: lo contado hasta t (en la celda, la suma de las
 *                        fracciones; en los vecinos, cuántos)
 *   vecinos(k, p), puntos(k, desde, hasta), densidad(k), porCelda(k)
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica();
  if (nodo) module.exports = api;
  else root.Cristal3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const NA = 6.02214076e23;
  const AGUA = 1.00;                                          // g/cm³, agua líquida cerca de 4 °C
  const FCC = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]];
  const mas = (l, d) => l.map(p => p.map((x, i) => x + d[i]));
  const CRISTALES = {
    fe: { nombre: 'hierro', corto: 'Hierro', red: 'cúbica centrada en el cuerpo', a: 286.65, M: { Fe: 55.845 }, medida: 7.874,
      base: [[[0, 0, 0], 'Fe'], [[0.5, 0.5, 0.5], 'Fe']], n: 1 },
    cu: { nombre: 'cobre', corto: 'Cobre', red: 'cúbica centrada en las caras', a: 361.49, M: { Cu: 63.546 }, medida: 8.96,
      base: FCC.map(p => [p, 'Cu']), n: 2 },
    nacl: { nombre: 'sal de mesa', corto: 'Sal (NaCl)', red: 'la de la sal', a: 564.02, M: { Na: 22.990, Cl: 35.453 }, medida: 2.165,
      base: [...FCC.map(p => [p, 'Cl']), ...mas(FCC, [0.5, 0, 0]).map(p => [p.map(x => x % 1), 'Na'])], n: 1,
      radiosPm: { Na: 102, Cl: 181 } },
    diamante: { nombre: 'diamante', corto: 'Diamante', red: 'la del diamante', a: 356.71, M: { C: 12.011 }, medida: 3.515,
      base: [...FCC.map(p => [p, 'C']), ...mas(FCC, [0.25, 0.25, 0.25]).map(p => [p, 'C'])], n: 1 },
    hielo: { nombre: 'hielo', corto: 'Hielo', red: 'la del diamante', a: 635.8, M: { H2O: 18.015 }, medida: 0.93,
      base: [...FCC.map(p => [p, 'H2O']), ...mas(FCC, [0.25, 0.25, 0.25]).map(p => [p, 'H2O'])], n: 1 },
  };
  const ORDEN = ['nacl', 'fe', 'cu', 'diamante', 'hielo'];
  const casi = (a, b) => Math.abs(a - b) < 1e-9;
  const dato = k => { if (!CRISTALES[k]) throw new Error(`cristal: no conozco «${k}» (hay ${ORDEN.join(', ')})`); return CRISTALES[k]; };

  // Todos los sitios con coordenadas dentro de [desde, hasta]³ (en aristas), sin repetir.
  function puntos(k, desde, hasta) {
    const C = dato(k), out = [], visto = new Set();
    for (let i = Math.floor(desde) - 1; i <= Math.ceil(hasta); i++) for (let j = Math.floor(desde) - 1; j <= Math.ceil(hasta); j++) for (let l = Math.floor(desde) - 1; l <= Math.ceil(hasta); l++) {
      for (const [p, e] of C.base) {
        const q = [i + p[0], j + p[1], l + p[2]];
        if (!q.every(x => x >= desde - 1e-9 && x <= hasta + 1e-9)) continue;
        const clave = q.map(x => Math.round(x * 1e6)).join(',');
        if (visto.has(clave)) continue;
        visto.add(clave); out.push({ p: q, especie: e });
      }
    }
    return out;
  }
  // Vecinos más cercanos de un sitio p (fuerza bruta en un cubo de ±1,5 aristas).
  function vecinos(k, p) {
    const ds = puntos(k, Math.min(...p) - 1.5, Math.max(...p) + 1.5)
      .filter(s => s.p.every((x, i) => Math.abs(x - p[i]) <= 1.5 + 1e-9))
      .map(s => ({ s, d: Math.hypot(s.p[0] - p[0], s.p[1] - p[1], s.p[2] - p[2]) })).filter(x => x.d > 1e-9);
    const min = Math.min(...ds.map(x => x.d));
    const cerca = ds.filter(x => casi(x.d, min)).map(x => x.s);
    return { distancia: min, puntos: cerca.map(s => s.p), especies: cerca.map(s => s.especie) };
  }
  const TIPO = { 3: 'vértice', 2: 'arista', 1: 'cara', 0: 'adentro' };
  function sitiosCelda(k) {
    return puntos(k, 0, 1).map(s => {
      const borde = s.p.filter(x => casi(x, 0) || casi(x, 1)).length;
      return { p: s.p, especie: s.especie, tipo: TIPO[borde], fraccion: 1 / Math.pow(2, borde), dentro: s.p.map(x => (casi(x, 0) ? 1 : casi(x, 1) ? -1 : 0)) };
    });
  }
  function porCelda(k) {
    const z = {};
    for (const s of sitiosCelda(k)) z[s.especie] = (z[s.especie] || 0) + s.fraccion;
    return z;
  }
  function densidad(k) {
    const C = dato(k), z = porCelda(k);
    const masa = Object.keys(z).reduce((t, e) => t + z[e] * C.M[e], 0);
    return masa / (NA * Math.pow(C.a * 1e-10, 3));
  }
  function cristal(k) {
    const C = dato(k), sitios = sitiosCelda(k), z = porCelda(k);
    const v = vecinos(k, C.base[C.base.length - 1][0]);        // en la sal, los vecinos de un Na⁺
    const radios = {};
    for (const e of Object.keys(C.M)) radios[e] = C.radiosPm ? C.radiosPm[e] / C.a : v.distancia / 2;
    const rho = densidad(k);
    return {
      k, nombre: C.nombre, corto: C.corto, red: C.red, a: C.a, M: Object.assign({}, C.M), especies: Object.keys(C.M), sitios,
      porCelda: z, particulasPorCelda: Object.values(z).reduce((a, b) => a + b, 0), coordinacion: v.puntos.length,
      especiesVecinas: [...new Set(v.especies)], distancia: v.distancia * C.a, densidad: rho, densidadMedida: C.medida, radios,
      flota: rho < AGUA, hundido: rho < AGUA ? rho / AGUA : 1,
      errores: { 'cuenta-enteros': sitios.length },            // contar cada esfera como entera
    };
  }
  function bloque(k) {
    const C = dato(k), n = C.n, lista = puntos(k, 0, n), c = [n / 2, n / 2, n / 2];
    const idx = q => lista.findIndex(s => s.p.every((x, i) => casi(x, q[i])));
    const orden = lista.map((s, i) => ({ i, d: Math.hypot(...s.p.map((x, j) => x - c[j])) })).sort((a, b) => a.d - b.d || a.i - b.i);
    for (const { i } of orden) {
      const v = vecinos(k, lista[i].p), ids = v.puntos.map(idx);
      if (ids.every(j => j >= 0)) {
        // Los vecinos, en el orden en que se cuentan: de arriba hacia abajo y, en cada altura, alrededor.
        const p0 = lista[i].p, ang = q => Math.atan2(q[2] - p0[2], q[0] - p0[0]);
        ids.sort((a, b) => (lista[b].p[1] - lista[a].p[1]) || (ang(lista[a].p) - ang(lista[b].p)));
        return { puntos: lista.map(s => s.p), especies: lista.map(s => s.especie), centro: i, vecinos: ids, distancia: v.distancia, n };
      }
    }
    throw new Error(`bloque: ningún sitio de ${k} tiene sus vecinos dentro`);
  }
  const RANGO_TIPO = { 'vértice': 0, arista: 1, cara: 2, adentro: 3 };
  function ordenCelda(k) {
    const s = sitiosCelda(k);
    return s.map((x, i) => i).sort((a, b) => (RANGO_TIPO[s[a].tipo] - RANGO_TIPO[s[b].tipo]) || (s[b].p[1] - s[a].p[1]) || (a - b));
  }

  // ---------- El recorrido (t de 0 a 100) ----------
  const T_OBJETO = 18, T_RED = 32, T_CUENTA = 82;
  const suave = x => { const y = Math.max(0, Math.min(1, x)); return y * y * (3 - 2 * y); };
  function recorrido(t, total) {
    t = Math.max(0, Math.min(100, Number(t) || 0));
    const red = suave((t - T_OBJETO) / (T_RED - T_OBJETO));
    const contados = t < T_RED ? 0 : t >= T_CUENTA ? total : Math.min(total, 1 + Math.floor((t - T_RED) / (T_CUENTA - T_RED) * total));
    const fase = t < T_OBJETO ? 'objeto' : t < T_RED ? 'acercar' : t < T_CUENTA ? 'contar' : 'completo';
    return { objeto: 1 - red, red, contados, fase };
  }
  function conteo(k, vista, t) {
    if (vista === 'vecinos') {
      const b = bloque(k), r = recorrido(t, b.vecinos.length);
      return { contados: r.contados, total: b.vecinos.length, parcial: r.contados, completo: r.contados === b.vecinos.length, fase: r.fase };
    }
    const c = cristal(k), o = ordenCelda(k), r = recorrido(t, o.length);
    const parcial = o.slice(0, r.contados).reduce((s, i) => s + c.sitios[i].fraccion, 0);
    return { contados: r.contados, total: o.length, parcial, completo: r.contados === o.length, fase: r.fase };
  }

  return { NA, AGUA, CRISTALES, ORDEN, T_OBJETO, T_RED, T_CUENTA, cristal, bloque, vecinos, puntos, densidad, porCelda, ordenCelda, recorrido, conteo };
});
