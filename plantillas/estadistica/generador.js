/*
 * Generador: estadística descriptiva, una práctica por idea (unidad aritmetica.estadistica, tanda B1; propuesta:
 * docs/tanda-b1/propuesta-aritmetica.md). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['estadistica']) y en Node. La práctica vieja estadistica-datos queda en «Más mesas del tema».
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   tabla-frecuencias  acumulada { fs, k, cmp } · porcentaje { fs, k } · faltante { n, hs }
 *   graficos           angulo { n, f } · cuantos { n, a } · total { f, a }
 *   centrales          media { xs } · mediana { xs } · falta { n, m, xs }
 *   ponderada          grupos { n1, m1, n2, m2 } · viaje { a, b, d } · otro-grupo { n, m, n1, m1 }
 *   cuartiles          cuartil { xs, k } · entre-datos { xs, k } · percentil { N, p, mas }
 *   dispersion         varianza { xs, muestra } · cv { m, sg } · transforma { s, a, b }
 *
 * Convenios (los dicen los Datos): el cuartil k está en el lugar k(n + 1)/4, con interpolación lineal; la varianza divide
 * entre N, y entre n − 1 solo si el problema dice que los datos son una muestra.
 *
 * Errores: AR14 (promedio simple de rapideces, parcial) y AR15 (promedio sin ponderar, documentado) están en
 * docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md; los AT-* son hipótesis de la unidad. Cada explicación
 * dice el valor de su alternativa.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'estadistica';
  const UNIDAD = 'aritmetica.estadistica';
  const FUENTE = 'docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md';
  const RESPALDO = { AR14: 'parcial', AR15: 'documentado' };
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const entero = x => exacto(x, 0);
  const f = x => { const t = P.formatear(x, 2); return Math.abs(x) < 10000 ? t.replace(/\s/g, '') : t; };
  const e = (id, valor, explica) => ({ id, valor, explica, respaldo: RESPALDO[id] || 'hipotesis' });
  const v = P.v;
  const suma = xs => xs.reduce((a, b) => a + b, 0);
  const orden = xs => xs.slice().sort((a, b) => a - b);
  const centro = o => (o.length % 2 ? o[(o.length - 1) / 2] : (o[o.length / 2 - 1] + o[o.length / 2]) / 2);
  const enLugar = (o, l) => { const i = Math.floor(l + 1e-9); return l - i < 1e-9 ? o[i - 1] : o[i - 1] + (l - i) * (o[i] - o[i - 1]); };
  const ent = (rng, lo, hi) => rng.entero(lo, hi);
  const mezcla = (rng, xs) => { const a = xs.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rng.entero(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lista = xs => xs.map(f).join(', ');

  const D = {
    h: 'porcentaje = frecuencia ÷ total × 100.',
    ac: '«A lo más k» incluye k y los menores; «al menos k», k y los mayores.',
    uno: 'Los porcentajes de todas las respuestas suman 100 %.',
    ang: 'ángulo del sector = frecuencia ÷ total × 360°.',
    med: 'media = suma de los datos ÷ cuántos son.',
    me: 'mediana: el dato del centro, ya ordenados; con una cantidad par, la media de los dos del centro.',
    w: 'media ponderada = suma de (dato × peso) ÷ suma de los pesos.',
    rap: 'rapidez media = distancia total ÷ tiempo total.',
    q: 'El cuartil k está en el lugar k × (n + 1) ÷ 4 de los datos ordenados.',
    ent: 'Si el lugar cae entre dos datos, se avanza entre ellos la parte decimal.',
    p: 'El percentil k deja por debajo cerca del k % de los datos.',
    v: 'varianza = suma de los cuadrados de las distancias a la media ÷ cuántos datos hay.',
    s2: 'varianza muestral = suma de los cuadrados de las distancias a la media ÷ (n − 1).',
    cv: 'coeficiente de variación = desviación estándar ÷ media × 100.',
    sg: 'La desviación estándar mide qué tan lejos de la media están los datos.',
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' }, a: { nombre: 'los datos', color: 'o' }, b: { nombre: 'cuántas veces o cuánto pesa', color: 'i' } };
  function cerrar(rng, o) {
    const texto = o.texto;
    o.correcta = Math.round(o.correcta * 1e9) / 1e9;
    const errores = o.errores.filter(z => z && exacto(z.valor) && z.valor > 0 && z.valor !== 1 && (!o.enteros || entero(z.valor)) && Math.abs(z.valor - o.correcta) >= 0.02 * o.correcta)
      .map(z => ({ id: z.id, valor: Math.round(z.valor * 1e9) / 1e9, explicacion: z.explica(texto(z.valor)), respaldo: z.respaldo, fuente: z.respaldo === 'hipotesis' ? null : FUENTE }));
    const alternativas = P.armar({ correcta: o.correcta, errores, rng, texto });
    if (alternativas.length < 4) return null;
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: [o.enunciado], pregunta: [o.pregunta], datos: o.datos_.slice(),
      alternativas, solucion: o.solucion.map(l => (Array.isArray(l) ? l : [l])).concat([['Respuesta: ', v('x', texto(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: o.unidad || '' }, _datos: o.datos,
    };
  }
  const con = u => x => `${f(x)} ${u}`;
  const pct = x => `${f(x)} %`;
  const soles = x => `S/ ${entero(x) ? f(x) : x.toFixed(2).replace('.', ',')}`;

  // ---------- Idea 1 ----------
  const ENC = [
    ['En un puesto de salud se anotó cuántas vacunas le faltan a cada niño', 'niños'],
    ['En un edificio se anotó cuántas mascotas hay en cada departamento', 'departamentos'],
    ['En una empresa de transporte se anotó cuántas paradas de más hizo cada bus', 'buses'],
    ['En una biblioteca se anotó cuántos libros pidió cada lector', 'lectores'],
  ];
  const frases = (fs, u) => `Las frecuencias de 0, 1, 2, 3 y 4 son ${fs[0]}, ${fs[1]}, ${fs[2]}, ${fs[3]} y ${fs[4]} ${u}, en ese orden.`;
  const CUENTA = { 'a lo más': (fs, k) => suma(fs.slice(0, k + 1)), 'menos de': (fs, k) => suma(fs.slice(0, k)), 'al menos': (fs, k) => suma(fs.slice(k)), 'más de': (fs, k) => suma(fs.slice(k + 1)) };
  function frecs(rng) { return [ent(rng, 2, 9), ent(rng, 4, 12), ent(rng, 3, 12), ent(rng, 2, 9), ent(rng, 2, 7)]; }
  function tAcumulada(rng) {
    const [en, u] = rng.elegir(ENC), fs = frecs(rng), k = ent(rng, 1, 3), cmp = rng.elegir(['a lo más', 'al menos']);
    const borde = cmp === 'a lo más' ? 'menos de' : 'más de', otro = cmp === 'a lo más' ? 'al menos' : 'a lo más', r = CUENTA[cmp](fs, k);
    return cerrar(rng, { datos: { tipo: 'acumulada', fs, k, cmp }, datos_: [D.ac], correcta: r, texto: con(u), enteros: true,
      errores: [e('AT-ESTRICTO', CUENTA[borde](fs, k), t => `${t} son los de «${borde} ${k}»: falta contar los que tienen justo ${k}.`),
        e('AT-F-ACUMULADA', fs[k], t => `${t} son los que tienen exactamente ${k}: es una sola fila.`),
        e('AT-LADO', CUENTA[otro](fs, k), t => `${t} son los de «${otro} ${k}»: se contó hacia el otro lado.`),
        e('AT-TOTAL', suma(fs), t => `${t} es el total de la encuesta.`)],
      enunciado: `${en}. ${frases(fs, u)}`, pregunta: `¿En cuántos casos el número es ${cmp} ${k}?`,
      solucion: [`Se suman las filas de ${cmp === 'a lo más' ? `0 a ${k}` : `${k} a 4`}.`, `${(cmp === 'a lo más' ? fs.slice(0, k + 1) : fs.slice(k)).join(' + ')} = ${r}.`] });
  }
  function tPorcentaje(rng) {
    const [en, u] = rng.elegir(ENC), fs = frecs(rng), n = suma(fs), k = ent(rng, 0, 4), r = 100 * fs[k] / n;
    if (![20, 25, 40].includes(n) || fs[k] === r) return null;
    return cerrar(rng, { datos: { tipo: 'porcentaje', fs, k }, datos_: [D.h], correcta: r, texto: pct,
      errores: [e('AT-RELATIVA', fs[k], t => `${t} usa la frecuencia, ${fs[k]}, como si fuera el porcentaje. Falta compararla con ${n}.`),
        e('AT-F-ACUMULADA', 100 * CUENTA['a lo más'](fs, k) / n, t => `${t} cuenta también a los que tienen menos de ${k}.`),
        e('AT-COMPLEMENTO', 100 - r, t => `${t} es la parte de todos los demás.`),
        e('AT-BASE', 100 * fs[k] / (n - fs[k]), t => `${t} compara con los demás, ${n - fs[k]}, y no con el total, ${n}.`),
        e('AT-F-ACUMULADA', 100 * CUENTA['al menos'](fs, k) / n, t => `${t} cuenta también a los que tienen más de ${k}.`)],
      enunciado: `${en}. ${frases(fs, u)}`, pregunta: `¿Qué porcentaje de los casos tiene exactamente ${k}?`,
      solucion: [`En total hay ${fs.join(' + ')} = ${n} ${u}.`, `${fs[k]} ÷ ${n} × 100 = ${f(r)}.`] });
  }
  function tFaltante(rng) {
    const n = rng.elegir([40, 60, 80, 120, 160, 200, 240]), hs = [rng.elegir([10, 15, 20, 25]), rng.elegir([15, 20, 25, 30]), rng.elegir([10, 15, 20, 30])], q = 100 - suma(hs), r = q * n / 100;
    if (q < 10 || hs.includes(q) || !entero(r) || new Set(hs).size < 3 || r === q) return null;
    return cerrar(rng, { datos: { tipo: 'faltante', n, hs }, datos_: [D.uno, D.h], correcta: r, texto: con('turistas'), enteros: true,
      errores: [e('AT-RELATIVA', q, t => `${t} lee el ${q} % como si fuera la cantidad; así sería con 100 turistas.`),
        e('AT-COMPLEMENTO', n - r, t => `${t} son los que eligieron las otras tres ciudades.`),
        e('AT-CUAL', hs[0] * n / 100, t => `${t} son los que eligieron Puno.`), e('AT-CUAL', hs[1] * n / 100, t => `${t} son los que eligieron Arequipa.`), e('AT-CUAL', hs[2] * n / 100, t => `${t} son los que eligieron Trujillo.`)],
      enunciado: `Se preguntó a ${n} turistas qué ciudad visitarían de nuevo. El ${hs[0]} % dijo Puno; el ${hs[1]} %, Arequipa; el ${hs[2]} %, Trujillo, y el resto, Cusco.`, pregunta: '¿Cuántos turistas dijeron Cusco?',
      solucion: [`A Cusco le queda 100 − ${hs.join(' − ')} = ${q}: el ${q} %.`, `${f(q / 100)} × ${n} = ${r}.`] });
  }

  // ---------- Idea 2 ----------
  const SEC = [
    { en: n => `Una panadería vendió ${n} panes`, son: x => `${x} eran integrales`, de: 'A los integrales les', u: 'panes' },
    { en: n => `Un parque tiene ${n} árboles`, son: x => `${x} son molles`, de: 'A los molles les', u: 'árboles' },
    { en: n => `Un taller reparó ${n} celulares`, son: x => `${x} tenían la pantalla rota`, de: 'A los de pantalla rota les', u: 'celulares' },
    { en: n => `En una feria hay ${n} puestos`, son: x => `${x} venden comida`, de: 'A los de comida les', u: 'puestos' },
  ];
  const TOT = [24, 30, 36, 40, 45, 60, 72, 80, 90, 120, 180];
  function sector(rng) { const cx = rng.elegir(SEC), n = rng.elegir(TOT), k = ent(rng, 4, Math.floor(n * 0.7)), a = 360 * k / n; return entero(a) && a !== 180 && a !== 90 && k !== a ? { cx, n, k, a } : null; }
  function tAngulo(rng) {
    const q = sector(rng); if (!q) return null;
    return cerrar(rng, { datos: { tipo: 'angulo', n: q.n, f: q.k }, datos_: [D.ang], correcta: q.a, texto: x => `${f(x)}°`,
      errores: [e('AT-GRADOS-PORCENTAJE', 100 * q.k / q.n, t => `${t} sale de multiplicar por 100: es el porcentaje. El círculo mide 360°.`),
        e('AT-COMPLEMENTO', 360 - q.a, t => `${t} es lo que ocupan todos los demás.`),
        e('AT-RELATIVA', q.k, t => `${t} toma la cantidad como si cada uno ocupara 1°.`),
        e('AT-BASE', q.a / 2, t => `${t} reparte medio círculo, 180°, y no el círculo entero.`)],
      enunciado: `${q.cx.en(q.n)}, y ${q.cx.son(q.k)}.`, pregunta: '¿Qué ángulo les toca en un gráfico de sectores?',
      solucion: [['Son ', v('b', q.k), ` de ${q.n}.`], `${q.k} ÷ ${q.n} × 360 = ${f(q.a)}.`] });
  }
  function tCuantos(rng) {
    const q = sector(rng); if (!q) return null;
    return cerrar(rng, { datos: { tipo: 'cuantos', n: q.n, a: q.a }, datos_: [D.ang], correcta: q.k, texto: con(q.cx.u), enteros: true,
      errores: [e('AT-GRADOS-PORCENTAJE', q.n * q.a / 100, t => `${t} sale de dividir entre 100. El círculo entero mide 360°.`),
        e('AT-COMPLEMENTO', q.n - q.k, t => `${t} son los que están fuera de esa tajada.`),
        e('AT-RELATIVA', q.a, t => `${t} toma los grados como si fueran la cantidad.`),
        e('AT-BASE', q.k / 2, t => `${t} es la mitad de lo que corresponde.`), e('AT-BASE', 2 * q.k, t => `${t} compara con 180°, que es medio círculo.`)],
      enunciado: `${q.cx.en(q.n)}. ${q.cx.de} tocan ${f(q.a)}° en un gráfico de sectores.`, pregunta: '¿Cuántos son?',
      solucion: [`La tajada es ${f(q.a)} ÷ 360 del total.`, `${q.n} × ${f(q.a)} ÷ 360 = ${q.k}.`] });
  }
  function tTotal(rng) {
    const q = sector(rng); if (!q) return null;
    return cerrar(rng, { datos: { tipo: 'total', f: q.k, a: q.a }, datos_: [D.ang], correcta: q.n, texto: con('votantes'), enteros: true,
      errores: [e('AT-COMPLEMENTO', q.n - q.k, t => `${t} son los que no votaron por el equipo azul.`),
        e('AT-BASE', 180 * q.k / q.a, t => `${t} caben en medio círculo, 180°. El total está en 360°.`),
        e('AT-SUMA', q.n + q.k, t => `${t} cuenta dos veces a los del equipo azul.`),
        e('AT-RELATIVA', q.k + 360 - q.a, t => `${t} suma los grados que faltan como si fueran votantes.`),
        e('AT-GRADOS-PORCENTAJE', 100 * q.k / q.a, t => `${t} trata el círculo como si midiera 100°.`)],
      enunciado: `En un gráfico de sectores sobre una votación, los ${q.k} votos del equipo azul ocupan ${f(q.a)}°. Cada persona votó una vez.`, pregunta: '¿Cuántas personas votaron?',
      solucion: [`Cada votante ocupa ${f(q.a)} ÷ ${q.k} = ${f(q.a / q.k)}°.`, `360 ÷ ${f(q.a / q.k)} = ${q.n}.`] });
  }

  // ---------- Idea 3 ----------
  const LIS = [
    { en: 'Un taxista anotó cuántas carreras hizo cada día', u: 'carreras', lo: 6, hi: 20 },
    { en: 'Un vigilante anotó cuántas personas entraron en cada hora', u: 'personas', lo: 10, hi: 30 },
    { en: 'Una nadadora anotó cuántas vueltas dio en cada práctica', u: 'vueltas', lo: 12, hi: 36 },
    { en: 'Un agricultor anotó cuántos sacos llenó cada día', u: 'sacos', lo: 5, hi: 18 },
  ];
  function tMedia(rng) {
    const cx = rng.elegir(LIS), n = rng.elegir([5, 6, 8]), a = ent(rng, cx.lo, cx.hi), xs = [a, a, a]; while (xs.length < n) xs.push(ent(rng, cx.lo, cx.hi));
    const m = suma(xs) / n, dis = [...new Set(xs)]; if (!entero(m) || dis.length !== n - 2) return null;
    const ys = mezcla(rng, xs);
    return cerrar(rng, { datos: { tipo: 'media', xs: ys }, datos_: [D.med], correcta: m, texto: con(cx.u),
      errores: [e('AR15', suma(dis) / dis.length, t => `${t} cuenta el ${a} una sola vez. Aparece 3 veces y entra 3 veces en la suma.`),
        e('AT-MEDIANA-MEDIA', centro(orden(xs)), t => `${t} es la mediana, el dato del centro. La media junta todo y lo reparte.`),
        e('AT-MODA', a, t => `${t} es la moda, el dato que más se repite.`),
        e('AT-MEDIANA-RANGO', (Math.min(...xs) + Math.max(...xs)) / 2, t => `${t} promedia solo el menor y el mayor.`)],
      enunciado: `${cx.en}: ${lista(ys)}.`, pregunta: '¿Cuál es la media?',
      solucion: [`Los ${n} datos suman ${suma(xs)}.`, `${suma(xs)} ÷ ${n} = ${m}.`] });
  }
  function tMediana(rng) {
    const cx = rng.elegir(LIS), n = rng.elegir([5, 6, 7, 8]), xs = []; while (xs.length < n) { const x = ent(rng, cx.lo, cx.hi); if (!xs.includes(x)) xs.push(x); }
    const o = orden(xs), me = centro(o), sin = centro(xs), k = Math.floor(n / 2); if (sin === me) return null;
    return cerrar(rng, { datos: { tipo: 'mediana', xs }, datos_: [D.me], correcta: me, texto: con(cx.u),
      errores: [e('AT-MEDIANA-ORDEN', sin, t => `${t} es el centro de la lista sin ordenar. Primero se ordena.`),
        e('AT-MEDIANA-RANGO', (o[0] + o[n - 1]) / 2, t => `${t} está a mitad de camino entre el menor y el mayor. La mediana se busca por su lugar.`),
        e('AT-MEDIANA-MEDIA', suma(xs) / n, t => `${t} es la media. La mediana no suma, ordena.`),
        e('AT-POSICION', n % 2 ? o[k + 1] : o[k], t => `${t} no deja la misma cantidad de datos a cada lado.`), e('AT-POSICION', o[k - 1], t => `${t} no deja la misma cantidad de datos a cada lado.`)],
      enunciado: `${cx.en}: ${lista(xs)}.`, pregunta: '¿Cuál es la mediana?',
      solucion: [`Ordenados: ${lista(o)}.`, n % 2 ? `El dato del centro es el número ${k + 1}: ${me}.` : `Los del centro son ${o[k - 1]} y ${o[k]}, y su media es ${f(me)}.`] });
  }
  function tFalta(rng) {
    const cx = rng.elegir(LIS), n = rng.elegir([4, 5, 6]), xs = Array.from({ length: n - 1 }, () => ent(rng, cx.lo, cx.hi)), m = ent(rng, cx.lo + 2, cx.hi - 2), r = m * n - suma(xs);
    if (r < cx.lo || r > cx.hi + 6 || r === m) return null;
    return cerrar(rng, { datos: { tipo: 'falta', n, m, xs }, datos_: [D.med], correcta: r, texto: con(cx.u), enteros: true,
      errores: [e('AT-MEDIA-DATO', m, t => `${t} es la media. El dato que falta tiene que compensar a los otros.`),
        e('AT-CUANTOS', m * (n - 1) - suma(xs), t => `${t} sale de contar solo ${n - 1} datos. Con el que falta son ${n}.`),
        e('AT-COMPENSA', 2 * m - xs[n - 2], t => `${t} compensa solo al último dato, no a todos.`),
        e('AT-COMPENSA', 2 * m - xs[0], t => `${t} compensa solo al primer dato, no a todos.`),
        e('AT-CUANTOS', m * (n + 1) - suma(xs), t => `${t} cuenta un dato de más: son ${n}, no ${n + 1}.`)],
      enunciado: `${cx.en}. De ${n} datos, la media es ${m}. Se conocen ${n - 1}: ${lista(xs)}.`, pregunta: '¿Cuál es el dato que falta?',
      solucion: [`Los ${n} datos suman ${m} × ${n} = ${m * n}.`, `${m * n} − ${xs.join(' − ')} = ${r}.`] });
  }

  // ---------- Idea 4 ----------
  const GR = [
    { en: (a, m, b, k) => `En una granja, ${a} gallinas ponen en promedio ${m} huevos a la semana y otras ${b} ponen ${k}.`, pide: '¿Cuántos huevos pone, en promedio, cada gallina?', lo: 2, hi: 7, ns: [10, 20, 30, 40, 50, 60], t: con('huevos'), w: 'gallinas' },
    { en: (a, m, b, k) => `Un grifo vendió ${a} galones a S/ ${m} y ${b} galones a S/ ${k}.`, pide: '¿A cuánto vendió, en promedio, cada galón?', lo: 14, hi: 24, ns: [100, 200, 300, 400, 500], t: soles, w: 'galones' },
    { en: (a, m, b, k) => `Un club tiene ${a} socios con edad media de ${m} años y ${b} socias con edad media de ${k} años.`, pide: '¿Cuál es la edad media de todo el club?', lo: 20, hi: 48, ns: [20, 30, 40, 50, 60, 80], t: con('años'), w: 'personas' },
  ];
  function tGrupos(rng) {
    const cx = rng.elegir(GR), n1 = rng.elegir(cx.ns), n2 = rng.elegir(cx.ns), m1 = ent(rng, cx.lo, cx.hi), m2 = ent(rng, cx.lo, cx.hi), S = n1 * m1 + n2 * m2, r = S / (n1 + n2);
    if (n1 === n2 || Math.abs(m1 - m2) < Math.max(2, 0.12 * m1) || !exacto(r, 1)) return null;
    return cerrar(rng, { datos: { tipo: 'grupos', n1, m1, n2, m2 }, datos_: [D.w], correcta: r, texto: cx.t,
      errores: [e('AR15', (m1 + m2) / 2, t => `${t} promedia ${m1} y ${m2} como si hubiera la misma cantidad en cada grupo. Son ${n1} y ${n2} ${cx.w}.`),
        e('AT-INVIERTE', (n2 * m1 + n1 * m2) / (n1 + n2), t => `${t} cruza los pesos: a cada dato le corresponde su propio grupo.`),
        e('AT-SOLO-MAYOR', n1 > n2 ? m1 : m2, t => `${t} es el promedio del grupo más grande. El otro también cuenta.`),
        e('AT-SOLO-MAYOR', n1 > n2 ? m2 : m1, t => `${t} es el promedio del grupo más chico. El otro cuenta más.`)],
      enunciado: cx.en(n1, m1, n2, m2), pregunta: cx.pide,
      solucion: [`${n1} × ${m1} + ${n2} × ${m2} = ${f(S)}.`, `${f(S)} ÷ ${n1 + n2} = ${f(r)}.`] });
  }
  const PARES = [[20, 30], [30, 60], [60, 90], [15, 30], [30, 45], [40, 120], [60, 120], [20, 60], [45, 90], [36, 60], [24, 40], [30, 20], [60, 30], [90, 60], [120, 60], [90, 45], [60, 36]];
  function tViaje(rng) {
    const [a, b] = rng.elegir(PARES), d = rng.elegir([60, 90, 120, 180, 240, 360]), t1 = d / a, t2 = d / b, r = 2 * a * b / (a + b), q = rng.elegir(['Un camión', 'Una moto', 'Una camioneta', 'Un bus']);
    if (!entero(t1) || !entero(t2) || t1 + t2 > 15) return null;
    return cerrar(rng, { datos: { tipo: 'viaje', a, b, d }, datos_: [D.rap, 'tiempo = distancia ÷ rapidez.'], correcta: r, texto: con('km/h'),
      errores: [e('AR14', (a + b) / 2, t => `${t} es el promedio simple. Serviría si hubiera ido el mismo tiempo a cada rapidez, y tarda ${t1} h y ${t2} h.`),
        e('AT-INVIERTE', (a * t2 + b * t1) / (t1 + t2), t => `${t} cruza los tiempos: a la rapidez más lenta le toca el tiempo más largo.`),
        e('AT-TOTAL', d / (t1 + t2), t => `${t} divide un solo tramo entre todo el tiempo. En total recorre ${2 * d} km.`),
        e('AT-SOLO-MAYOR', Math.min(a, b), t => `${t} es la rapidez del tramo lento. El otro tramo la sube.`)],
      enunciado: `${q} recorre ${d} km a ${a} km/h y regresa por la misma carretera a ${b} km/h.`, pregunta: '¿Cuál es su rapidez media en todo el viaje?',
      solucion: [`Tarda ${d} ÷ ${a} = ${t1} h y ${d} ÷ ${b} = ${t2} h.`, `${2 * d} ÷ ${t1 + t2} = ${f(r)}.`] });
  }
  function tOtro(rng) {
    const n1 = rng.elegir([10, 15, 20, 25, 30]), n2 = rng.elegir([10, 15, 20, 25, 30]), m1 = ent(rng, 10, 17), r = ent(rng, 10, 18), n = n1 + n2, m = (n1 * m1 + n2 * r) / n;
    if (n1 === n2 || Math.abs(m1 - r) < 2 || !exacto(m, 1) || m === (m1 + r) / 2) return null;
    return cerrar(rng, { datos: { tipo: 'otro-grupo', n, m, n1, m1 }, datos_: [D.med], correcta: r, texto: con('puntos'),
      errores: [e('AR15', 2 * m - m1, t => `${t} sale de tratar a los dos grupos como si fueran iguales. Son ${n1} y ${n2} alumnos.`),
        e('AT-MEDIA-DATO', m, t => `${t} es el promedio de todos, no el del segundo grupo.`),
        e('AT-MEDIA-DATO', (m + m1) / 2, t => `${t} promedia los dos promedios que da el problema.`),
        e('AT-CUAL', m1, t => `${t} es el promedio del primer grupo.`)],
      enunciado: `El puntaje medio de ${n} alumnos es ${f(m)}. De ellos, ${n1} van en la mañana y su puntaje medio es ${m1}. Los demás van en la tarde.`, pregunta: '¿Cuál es el puntaje medio de los de la tarde?',
      solucion: [`Todos suman ${n} × ${f(m)} = ${f(n * m)} puntos, y los de la mañana, ${n1} × ${m1} = ${n1 * m1}.`, `(${f(n * m)} − ${n1 * m1}) ÷ ${n2} = ${r}.`] });
  }

  // ---------- Idea 5 ----------
  const FIL = [['Los minutos que duraron unas llamadas fueron', 'min', 3, 9], ['Las distancias de unas casas al colegio, en cuadras, son', 'cuadras', 2, 8], ['Los puntajes de unos equipos en una yincana fueron', 'puntos', 10, 20], ['Las masas de unos costales, en kilogramos, son', 'kg', 20, 30]];
  function fila(rng, ns, paso, max) { const [en, u, lo, hi] = rng.elegir(FIL), n = rng.elegir(ns), o = [ent(rng, lo, hi)]; while (o.length < n) o.push(o[o.length - 1] + paso * ent(rng, 1, max)); return { en, u, n, o }; }
  const NOM = { 1: 'primer', 3: 'tercer' };
  function tCuartil(rng) {
    const q = fila(rng, [7, 11], 1, 6), xs = mezcla(rng, q.o), k = rng.elegir([1, 3]), l = k * (q.n + 1) / 4, r = q.o[l - 1];
    return cerrar(rng, { datos: { tipo: 'cuartil', xs, k }, datos_: [D.q], correcta: r, texto: con(q.u), enteros: true,
      errores: [e('AT-MEDIANA-ORDEN', xs[l - 1], t => `${t} está en el ${l}.º lugar de la lista sin ordenar. Primero se ordena.`),
        e('AT-CUAL', q.o[(4 - k) * (q.n + 1) / 4 - 1], t => `${t} es el otro cuartil: se contó desde la otra punta.`),
        e('AT-CUAL', centro(q.o), t => `${t} es la mediana, el segundo cuartil.`),
        e('AT-POSICION', q.o[l], t => `${t} está un lugar más allá: se pide el ${l}.º.`), e('AT-POSICION', q.o[l - 2], t => `${t} está un lugar antes: se pide el ${l}.º.`)],
      enunciado: `${q.en} ${lista(xs)}.`, pregunta: `¿Cuál es el ${NOM[k]} cuartil?`,
      solucion: [`Ordenados: ${lista(q.o)}.`, `El lugar es ${k} × (${q.n} + 1) ÷ 4 = ${l}, y ahí está el ${r}.`] });
  }
  // Lo que daría el cuartil con otras maneras usuales de elegir el lugar (mediana de cada mitad, 1 + k(n − 1)/4, kn/4).
  const otrosConvenios = (o, k) => { const n = o.length, m = Math.floor(n / 2), l = k * n / 4; return [centro(k === 1 ? o.slice(0, m) : o.slice(n - m)), enLugar(o, 1 + k * (n - 1) / 4), entero(l) ? (o[l - 1] + o[l]) / 2 : o[Math.ceil(l) - 1]]; };
  const AVISO_Q = ' Con otra manera de elegir el lugar sí saldría ese valor; aquí se usa la de los Datos.';
  function tEntre(rng) {
    const q = fila(rng, [6, 8, 9, 10], 4, 2), k = rng.elegir([1, 3]), l = k * (q.n + 1) / 4, i = Math.floor(l), d = l - i, a = q.o[i - 1], b = q.o[i], r = a + d * (b - a);
    const otros = otrosConvenios(q.o, k), av = (x, t) => t + (otros.some(w => Math.abs(w - x) < 1e-9) ? AVISO_Q : '');
    return cerrar(rng, { datos: { tipo: 'entre-datos', xs: q.o, k }, datos_: [D.q, D.ent], correcta: r, texto: con(q.u),
      errores: [e('AT-REDONDEA-LUGAR', a, t => av(a, `${t} se queda en el ${i}.º dato, pero el lugar es ${f(l)}.`)),
        e('AT-REDONDEA-LUGAR', b, t => av(b, `${t} salta hasta el ${i + 1}.º dato, pero el lugar es ${f(l)}.`)),
        e('AT-PUNTO-MEDIO', (a + b) / 2, t => av((a + b) / 2, `${t} es el punto medio de los vecinos. Se avanza ${f(d)} del camino, no la mitad.`)),
        e('AT-CUAL', enLugar(q.o, (4 - k) * (q.n + 1) / 4), t => `${t} es el otro cuartil.`),
        e('AT-CUAL', centro(q.o), t => `${t} es la mediana, el segundo cuartil.`)],
      enunciado: `${q.en}, ya en orden, ${lista(q.o)}.`.replace(/(son|fueron), ya en orden, /, '$1, ya en orden, '), pregunta: `¿Cuál es el ${NOM[k]} cuartil?`,
      solucion: [`El lugar es ${k} × (${q.n} + 1) ÷ 4 = ${f(l)}: entre ${a} y ${b}.`, `${a} + ${f(d)} × ${b - a} = ${f(r)}.`] });
  }
  function tPercentil(rng) {
    const N = rng.elegir([200, 250, 300, 400, 600, 800, 1500]), p = rng.elegir([20, 30, 40, 60, 70, 80, 90, 95]), mas = rng.elegir([true, false]), q = mas ? 100 - p : p, r = q * N / 100, qn = rng.elegir(['una maratón escolar', 'un concurso de ajedrez', 'un examen de becas']);
    if (!entero(r)) return null;
    return cerrar(rng, { datos: { tipo: 'percentil', N, p, mas }, datos_: [D.p], correcta: r, texto: con('participantes'), enteros: true,
      errores: [e('AT-LADO', N - r, t => `${t} son los del otro lado: el percentil dice cuántos quedan por debajo.`),
        e('AT-RELATIVA', q, t => `${t} de cada 100, pero hubo ${N}. Falta llevar el porcentaje al total.`),
        e('AT-PERCENTIL-PUESTO', N - p, t => `${t} resta ${p} personas, como si el percentil fuera un puesto.`),
        e('AT-BASE', 4 * p, t => `${t} usa cuatro partes, como en los cuartiles. Los percentiles usan cien.`)],
      enunciado: `En ${qn} hubo ${N} participantes. Por su puntaje, Nora quedó en el percentil ${p}.`, pregunta: `Más o menos, ¿cuántos tuvieron ${mas ? 'más' : 'menos'} puntaje que ella?`,
      solucion: [mas ? `Por debajo queda el ${p} %; por encima, el ${q} %.` : `Por debajo queda el ${p} %.`, `${f(q / 100)} × ${N} = ${r}.`] });
  }

  // ---------- Idea 6 ----------
  const VR = [['Una familia anotó los litros de agua que gastó cada día', 'De los recibos de un distrito se eligió una muestra y se anotaron los metros cúbicos de agua'], ['Una dentista anotó cuántos pacientes atendió cada día de la semana', 'De todos los días del año se eligió una muestra y se anotó cuántos pacientes atendió una dentista'], ['Un entrenador midió los saltos de todo su equipo, en decímetros', 'De los alumnos de una región se eligió una muestra y se midió su salto, en decímetros']];
  function tVarianza(rng) {
    const n = rng.elegir([4, 5]), m = ent(rng, 12, 22), ds = Array.from({ length: n - 1 }, () => ent(rng, -4, 4)); ds.push(-suma(ds));
    const xs = ds.map(d => m + d), S = suma(ds.map(d => d * d)), muestra = rng.elegir([true, false]), k = n - (muestra ? 1 : 0), r = S / k;
    if (Math.abs(ds[n - 1]) > 5 || !entero(r) || r < 2 || new Set(xs).size < 3) return null;
    const c = rng.elegir(VR);
    return cerrar(rng, { datos: { tipo: 'varianza', xs, muestra }, datos_: [muestra ? D.s2 : D.v], correcta: r, texto: f,
      errores: [e('AT-DIVISOR', S / (muestra ? n : n - 1), t => (muestra ? `${t} divide entre ${n}. Los datos son una muestra: se divide entre ${n - 1}.` : `${t} divide entre ${n - 1}, como en una muestra. Aquí están todos los datos.`)),
        e('AT-TOTAL', S, t => `${t} es la suma de los cuadrados. Falta dividirla entre ${k}.`),
        e('AT-SIN-CUADRADO', suma(ds.map(Math.abs)) / k, t => `${t} promedia las distancias sin elevarlas al cuadrado.`),
        e('AT-SIGMA-VARIANZA', Math.sqrt(r), t => `${t} es la raíz de la varianza: la desviación estándar.`),
        e('AT-MEDIA-DISPERSION', m, t => `${t} es la media: dice dónde está el centro, no cuánto se separan.`)],
      enunciado: `${c[muestra ? 1 : 0]}: ${lista(xs)}.`, pregunta: muestra ? '¿Cuál es la varianza muestral?' : '¿Cuál es la varianza?',
      solucion: [`La media es ${m}. Los cuadrados de las distancias suman ${ds.map(d => d * d).join(' + ')} = ${S}.`, `${S} ÷ ${k} = ${r}.`] });
  }
  const CVS = [['El contenido de unas botellas', 'ml', [250, 300, 400, 500, 600]], ['El tiempo de espera en un banco', 'min', [20, 25, 40, 50]], ['El largo de unas truchas', 'cm', [20, 25, 40]], ['El sueldo diario de unos obreros', 'soles', [60, 80, 100, 120, 150]]];
  function tCV(rng) {
    const [en, u, ms] = rng.elegir(CVS), m = rng.elegir(ms), r = rng.elegir([4, 5, 8, 10, 12, 15, 20, 25, 30, 40]), sg = m * r / 100;
    if (!entero(sg) || sg < 2 || sg === r) return null;
    return cerrar(rng, { datos: { tipo: 'cv', m, sg }, datos_: [D.cv], correcta: r, texto: pct,
      errores: [e('AT-RELATIVA', sg, t => `${t} toma la desviación como si ya fuera el porcentaje. Falta compararla con ${m}.`),
        e('AT-COMPLEMENTO', 100 - r, t => `${t} es lo que falta para llegar a 100 %.`),
        e('AT-CIEN', r / 10, t => `${t} multiplica por 10. Para un porcentaje se multiplica por 100.`),
        e('AT-INVIERTE', m / sg, t => `${t} divide la media entre la desviación: va al revés.`)],
      enunciado: `${en} tiene media ${m} ${u} y desviación estándar ${sg} ${u}.`, pregunta: '¿Cuál es el coeficiente de variación?',
      solucion: ['Se compara la desviación con la media.', `${sg} ÷ ${m} × 100 = ${r}.`] });
  }
  const TR = [['unos boletos', 'soles', 'cada boleto cambia de precio: se multiplica por'], ['unas medidas', 'cm', 'cada medida se multiplica por'], ['unos puntajes', 'puntos', 'cada puntaje se multiplica por']];
  function tTransforma(rng) {
    const [en, u, por] = rng.elegir(TR), s = ent(rng, 3, 12), a = rng.elegir([1, 2, 3, 4, 5]), b = ent(rng, 2, 15), r = a * s;
    return cerrar(rng, { datos: { tipo: 'transforma', s, a, b }, datos_: [D.sg], correcta: r, texto: con(u),
      errores: [e('AT-DESPLAZA', a * s + b, t => `${t} le suma ${b} a la desviación. Sumar lo mismo a todos no los separa.`),
        e('AT-ESCALA', a > 1 ? s : NaN, t => `${t} deja la desviación igual, pero al multiplicar por ${a} los datos se separan.`),
        e('AT-DESPLAZA', a > 1 ? s + b : s * b, t => (a > 1 ? `${t} le suma ${b} a la desviación de antes, y falta multiplicar.` : `${t} multiplica por ${b}, y a los datos solo se les suma.`)),
        e('AT-SIGMA-VARIANZA', a * a * s, t => `${t} multiplica dos veces por ${a}: así cambia la varianza, no la desviación.`),
        e('AT-DESPLAZA', Math.abs(s - b), t => `${t} resta ${b} de la desviación, que no cambia al sumar lo mismo a todos.`)],
      enunciado: `La desviación estándar de ${en} es ${s} ${u}. ${a === 1 ? `A todos los datos se les suma ${b} ${u}.` : `Después, ${por} ${a} y se le suma ${b} ${u}.`}`, pregunta: '¿Cuál es la nueva desviación estándar?',
      solucion: [`Sumar ${b} mueve a todos los datos y a la media por igual: no cambia las distancias.`, a === 1 ? `La desviación sigue en ${s}.` : `Multiplicar por ${a} multiplica las distancias: ${a} × ${s} = ${r}.`] });
  }

  const CONSTR = {
    acumulada: tAcumulada, porcentaje: tPorcentaje, faltante: tFaltante, angulo: tAngulo, cuantos: tCuantos, total: tTotal, media: tMedia, mediana: tMediana, falta: tFalta,
    grupos: tGrupos, viaje: tViaje, 'otro-grupo': tOtro, cuartil: tCuartil, 'entre-datos': tEntre, percentil: tPercentil, varianza: tVarianza, cv: tCV, transforma: tTransforma,
  };
  const TIPOS_POR_IDEA = {
    'tabla-frecuencias': ['acumulada', 'porcentaje', 'faltante'], graficos: ['angulo', 'cuantos', 'total'], centrales: ['media', 'mediana', 'falta'],
    ponderada: ['grupos', 'viaje', 'otro-grupo'], cuartiles: ['cuartil', 'entre-datos', 'percentil'], dispersion: ['varianza', 'cv', 'transforma'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const tipo = idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : rng.elegir(TIPOS);
    for (let intento = 0; intento < 5000; intento++) {
      const p = CONSTR[tipo](rng);
      if (p) {
        p.id = `${ID}#${semilla}`;
        p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(k => TIPOS_POR_IDEA[k].includes(tipo)) }, p._datos);
        return p;
      }
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  // resolver(_datos): la respuesta desde los datos del problema, para casos.json y las pruebas.
  function resolver(d) {
    switch (d.tipo) {
      case 'acumulada': return CUENTA[d.cmp](d.fs, d.k);
      case 'porcentaje': return 100 * d.fs[d.k] / suma(d.fs);
      case 'faltante': return (100 - suma(d.hs)) * d.n / 100;
      case 'angulo': return 360 * d.f / d.n;
      case 'cuantos': return d.n * d.a / 360;
      case 'total': return 360 * d.f / d.a;
      case 'media': return suma(d.xs) / d.xs.length;
      case 'mediana': return centro(orden(d.xs));
      case 'falta': return d.n * d.m - suma(d.xs);
      case 'grupos': return (d.n1 * d.m1 + d.n2 * d.m2) / (d.n1 + d.n2);
      case 'viaje': return 2 * d.a * d.b / (d.a + d.b);
      case 'otro-grupo': return (d.n * d.m - d.n1 * d.m1) / (d.n - d.n1);
      case 'cuartil': case 'entre-datos': return enLugar(orden(d.xs), d.k * (d.xs.length + 1) / 4);
      case 'percentil': return (d.mas ? 100 - d.p : d.p) * d.N / 100;
      case 'varianza': { const m = suma(d.xs) / d.xs.length; return suma(d.xs.map(x => (x - m) ** 2)) / (d.xs.length - (d.muestra ? 1 : 0)); }
      case 'cv': return 100 * d.sg / d.m;
      case 'transforma': return d.a * d.s;
    }
    return null;
  }

  const calc = { resolver };
  return { id: ID, titulo: 'Estadística descriptiva: tablas, gráficos, promedios, cuartiles y dispersión', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
