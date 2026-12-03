/*
 * Generador: razones y proporciones, una práctica por idea (unidad aritmetica.razones-y-proporciones, etapa 12;
 * propuesta: docs/etapa12/propuesta-aritmetica.md). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['razones-proporciones']) y en Node. La escena vieja regla-de-tres queda en «Más mesas
 * del tema» de esta unidad.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   restar-dividir  unidades { G, ug, C, uc } · dos-razones { r, k } · razon-dada { p, q, a }
 *   proporcion      cuarta { t: [a, b, c, d], pos } · receta { P, Q, B } · aritmetica { A, B, C }
 *   partes          total { p, q, T, pide } · diferencia { p, q, D, pide } · producto { p, q, M }
 *   serie           suma { ps, S, j } · producto-serie { ps, M, j } · cadena { p, q, s, t, N, j }
 *   medias          elegir { med, x, y } · continua { A, B, pide } · ma-mh { MA, MH }
 *   cambios         llegan { p, q, h, rr, ss, j } · un-grupo { p, q, h, rr, ss } · se-van { p, q, h, rr, ss, j }
 * Sin idea, el tipo sale de todos (las semillas de casos.json fijan el tipo y la idea).
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Razones y proporciones (3 dic)»): AR6 (conservar
 * la resta en vez de la razón; documentado, CSMS y Van Dooren y otros 2010), AR14 (rapidez media como promedio; parcial),
 * RP-TOT y RP-ENTER (documentados en I, Martinez y Dougherty 2018 y en Fernández y Llinares 2012, por transferencia:
 * parciales aquí); el resto, hipótesis: RP-UNI unidades distintas · RP-ORD la razón al revés · RP-CAD juntar razones sin
 * igualar el término común · RP-SER sumar las razones · RP-MED la media equivocada · RP-RAIZ olvidar la raíz · RP-EST
 * mezclar antes y después · RP-UNGRUPO aplicar el cambio a un solo grupo · AT-CUAL responder por la otra cantidad ·
 * AT-CONSTANTE responder k · AT-INVIERTE cruzar al revés · AT-PRODUCTO no dividir · AT-REPARTE-IGUAL repartir igual ·
 * AT-SUMA sumar los datos · AT-JUNTA juntar dos datos con una operación que no tiene sentido.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'razones-proporciones';
  const UNIDAD = 'aritmetica.razones-y-proporciones';
  const FUENTE = 'docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md';
  const h = (id, valor, explicacion, respaldo = 'hipotesis') => ({ id, valor, explicacion, respaldo, fuente: respaldo === 'hipotesis' ? null : FUENTE });
  const f = x => { const t = P.formatear(x, Number.isInteger(x) ? 0 : 2); return Math.abs(x) < 10000 ? t.replace(/\s/g, '') : t; };
  const v = P.v;
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const plural = (n, uno, varios) => (n === 1 ? uno : varios);
  const limpios = (es, enteros = true) => es.filter(e => e && Number.isFinite(e.valor) && e.valor > 0 && (!enteros || entero(e.valor)));

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    ra: 'Razón aritmética de a a b: a − b.',
    rg: 'Razón geométrica de a a b: a ÷ b.',
    prop: 'Proporción: a/b = c/d. Extremos: a y d. Medios: b y c.',
    cruz: 'En una proporción, el producto de los extremos es igual al de los medios.',
    parit: 'Proporción aritmética: a − b = c − d.',
    partes: 'Si a y b están en razón p a q: a/p = b/q = k.',
    serie: 'En una serie de razones iguales, la suma de antecedentes entre la de consecuentes vale k.',
    prod: 'Con tres razones iguales a k, el producto de antecedentes entre el de consecuentes vale k³.',
    k3: 'k³ = k × k × k',
    cadena: 'Si a : b : c = m : n : p, entonces a/m = b/n = c/p = k.',
    ma: 'Media aritmética de a y b: (a + b) ÷ 2.',
    mg: 'Media geométrica de a y b: √(a × b).',
    mh: 'Media armónica de a y b: 2 × a × b ÷ (a + b).',
    mamh: 'Para dos números, media aritmética × media armónica = (media geométrica)².',
    cont: 'Proporción continua: a/x = x/c; x es la media proporcional y c, la tercera proporcional.',
    cambio: 'Si a : b = p : q, entonces a = p × k y b = q × k.',
    pareja: 'Cada pareja que llega o se va es de un varón y una mujer.',
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' }, a: { nombre: 'la primera cantidad', color: 'o' }, b: { nombre: 'la segunda cantidad', color: 'i' } };
  function cerrar(rng, o) {
    const uni = x => (!o.unidad ? '' : ' ' + (x === 1 && o.unidad1 ? o.unidad1 : o.unidad));
    const alternativas = P.armar({ correcta: o.correcta, errores: limpios(o.errores, o.enteros !== false), rng, decimales: 2, texto: x => (entero(x) ? '' : 'unos ') + f(x) + uni(x) });
    if (alternativas.some(a => !a.correcta && Math.abs(a.valor - o.correcta) < 0.02 * Math.abs(o.correcta))) return null;
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos_.slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', f(o.correcta) + uni(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: o.unidad || '' }, _datos: o.datos,
    };
  }

  // ---------- Idea 1: comparar restando o dividiendo ----------
  const U1 = [['kg', 'g', 1000, 'Un saco de arroz pesa', 'una bolsa,', 'del saco a la bolsa', [2, 3, 5, 10], [100, 200, 250, 500]],
    ['m', 'cm', 100, 'Una soga mide', 'un trozo,', 'de la soga al trozo', [2, 3, 4, 6], [20, 25, 40, 50]],
    ['L', 'mL', 1000, 'Un bidón tiene', 'una botella,', 'del bidón a la botella', [2, 3, 5, 20], [200, 250, 400, 500]],
    ['h', 'min', 60, 'Un viaje en bus dura', 'una parada,', 'del viaje a la parada', [2, 3, 4, 5], [10, 12, 15, 20, 30]],
    ['km', 'm', 1000, 'Un camino mide', 'una cuadra,', 'del camino a la cuadra', [2, 3, 4, 5], [100, 125, 200, 250]]];
  function tUnidades(rng) {
    const [ug, uc, fc, g1, c1, nom, Gs, Cs] = rng.elegir(U1), G = rng.elegir(Gs), C = rng.elegir(Cs), gm = G * fc, k = gm / C;
    if (!entero(k) || k < 2) return null;
    return cerrar(rng, { datos: { tipo: 'unidades', G, ug, C, uc }, datos_: [`1 ${ug} = ${f(fc)} ${uc}`, D.rg], correcta: k,
      errores: [h('RP-UNI', G / C, `Dividir está bien, pero ${G} está en ${ug} y ${C} en ${uc}: primero los dos en ${uc}.`),
        h('AR6', gm - C, `${f(gm)} − ${C} es la razón aritmética; la geométrica divide.`, 'documentado'),
        h('RP-ORD', C / gm, 'La división quedó al revés: lo grande se nombra primero y va arriba.'),
        h('RP-UNI', G * C, 'Multiplicar no compara; y antes hay que pasar a la misma unidad.')],
      enteros: false,
      enunciado: [`${g1} ${G} ${ug} y ${c1} ${C} ${uc}.`], pregunta: [`¿Cuál es la razón geométrica ${nom}?`],
      solucion: [[`En ${uc}: ${G} ${ug} = ${f(gm)} ${uc}.`], [`${f(gm)} ÷ ${C} = ${f(k)}.`]] });
  }
  function tDosRazones(rng) {
    const k = rng.entero(2, 7), b = rng.entero(3, 20), r = (k - 1) * b, a = k * b;
    return cerrar(rng, { datos: { tipo: 'dos-razones', r, k }, datos_: [D.ra, D.rg], correcta: a,
      errores: [h('AT-CUAL', b, `${b} es b, el que se nombra segundo.`), h('AT-JUNTA', r * k, 'Multiplicar los dos datos no tiene sentido.'),
        h('AT-JUNTA', r + k, 'Sumar una resta con una división no tiene sentido.'), h('AT-JUNTA', r / k, `a le lleva ${k} − 1 veces b, no ${k} veces.`)],
      enunciado: [`Dos números a y b cumplen: la razón aritmética de a a b es ${r} y la geométrica es ${k}.`], pregunta: ['¿Cuánto vale a?'],
      solucion: [[`a es ${k} veces b, así que le lleva ${k - 1} veces b: b = ${r} ÷ ${k - 1} = ${b}.`], [`a = ${k} × ${b} = ${a}.`]] });
  }
  function tRazonDada(rng) {
    const p = rng.entero(2, 7), q = rng.entero(2, 9), m = rng.entero(2, 15);
    if (p === q || mcd(p, q) !== 1) return null;
    const a = p * m, b = q * m;
    return cerrar(rng, { datos: { tipo: 'razon-dada', p, q, a }, datos_: [D.rg], correcta: b,
      errores: [h('RP-ORD', a * p / q, 'La razón se usó al revés: b va abajo.'), h('AR6', a + (q - p), 'Sumar o restar la diferencia de las partes conserva la resta, no la razón.', 'documentado'),
        h('AT-CONSTANTE', m, `${m} es lo que se repite; b lo tiene ${q} veces.`)],
      enunciado: [`La razón geométrica de a a b es ${p}/${q} y a = ${a}.`], pregunta: ['¿Cuánto vale b?'],
      solucion: [[`a es ${p} veces ${m}, porque ${a} ÷ ${p} = ${m}.`], [`b es ${q} veces ${m}: b = ${b}.`]] });
  }

  // ---------- Idea 2: proporción ----------
  const DIAG = [3, 2, 1, 0];
  function tCuarta(rng) {
    const p = rng.entero(2, 9), q = rng.entero(2, 9), m1 = rng.entero(2, 9), m2 = rng.entero(2, 9), pos = rng.entero(0, 3);
    if (p === q || mcd(p, q) !== 1 || m1 === m2) return null;
    const t = [p * m1, q * m1, p * m2, q * m2];
    if (t[1] === t[2]) return null;
    const x = t[pos], Pd = t[DIAG[pos]], otros = [0, 1, 2, 3].filter(i => i !== pos && i !== DIAG[pos]).map(i => t[i]);
    const comp = t[pos < 2 ? 1 - pos : 5 - pos], otro = otros.find(y => y !== comp) ?? otros[1];
    const adi = pos === 0 ? t[1] + t[2] - t[3] : pos === 3 ? t[1] + t[2] - t[0] : pos === 1 ? t[0] + t[3] - t[2] : t[0] + t[3] - t[1];
    const vis = i => (i === pos ? 'x' : String(t[i]));
    return cerrar(rng, { datos: { tipo: 'cuarta', t, pos }, datos_: [D.prop, D.cruz], correcta: x,
      errores: [h('AR6', adi, 'Eso iguala restas; la proporción geométrica iguala cocientes.', 'documentado'), h('AT-INVIERTE', Pd * comp / otro, 'La cruz quedó cambiada: extremos con extremos, medios con medios.'),
        h('AT-PRODUCTO', otros[0] * otros[1], 'Falta dividir entre el término que acompaña a x.')],
      enunciado: [`En la proporción ${vis(0)}/${vis(1)} = ${vis(2)}/${vis(3)}, x es un término desconocido.`], pregunta: ['¿Cuánto vale x?'],
      solucion: [[`x × ${Pd} = ${otros.join(' × ')} = ${f(otros[0] * otros[1])}.`], [`x = ${f(otros[0] * otros[1])} ÷ ${Pd} = ${f(x)}.`]] });
  }
  const R2 = [['tazas de arroz', 'taza de arroz', 'tazas de agua', (P_, Q, B) => `Para cocinar arroz se usan ${P_} tazas de arroz por cada ${Q} de agua. Con ${B} tazas de agua y la misma receta,`, '¿cuántas tazas de arroz van?'],
    ['L de blanca', 'L de blanca', 'L de azul', (P_, Q, B) => `Un celeste se prepara con ${P_} L de pintura blanca por cada ${Q} L de azul. Con ${B} L de azul y el mismo color,`, '¿cuántos litros de blanca van?'],
    ['vasos de jugo', 'vaso de jugo', 'vasos de agua', (P_, Q, B) => `Un refresco lleva ${P_} vasos de jugo por cada ${Q} de agua. Con ${B} vasos de agua y el mismo sabor,`, '¿cuántos vasos de jugo van?']];
  function tReceta(rng) {
    const [u, u1, , enun, preg] = rng.elegir(R2), p = rng.entero(1, 4), q = rng.entero(1, 4), sp = rng.entero(2, 3), t = rng.entero(3, 8);
    if (p === q || mcd(p, q) !== 1 || t % sp === 0) return null;
    const P_ = p * sp, Q = q * sp, B = q * t, A = p * t;
    return cerrar(rng, { datos: { tipo: 'receta', P: P_, Q, B }, datos_: [D.cruz], correcta: A, unidad: u, unidad1: u1, enteros: false,
      errores: [h('AR6', P_ + (B - Q), 'Sumar lo mismo que subió lo segundo conserva la resta, no la razón.', 'documentado'), h('AT-INVIERTE', B * Q / P_, 'La razón quedó al revés.'),
        h('RP-ENTER', P_ * Math.round(B / Q), 'Redondear el factor cambia la receta: una proporción vale con factores con coma.', 'parcial')],
      enunciado: [enun(P_, Q, B)], pregunta: [preg],
      solucion: [[`${P_}/${Q} = x/${B}.`], [`x = ${P_} × ${B} ÷ ${Q} = ${f(A)}.`]] });
  }
  function tAritmetica(rng) {
    const A = rng.entero(10, 60), B = rng.entero(10, 60), C = rng.entero(10, 60), x = B + C - A;
    if (A === B || x <= 0 || x === C) return null;
    return cerrar(rng, { datos: { tipo: 'aritmetica', A, B, C }, datos_: [D.parit], correcta: x,
      errores: [h('AT-GEOMETRICA', B * C / A, 'Eso es de la proporción geométrica; aquí se igualan restas.'), h('AT-SIGNO', A + C - B, 'Al despejar se cambió un signo.'), h('AT-CUAL', Math.abs(A - B), 'Ese es el valor de cada razón aritmética.')],
      enunciado: [`Los números ${A}, ${B}, ${C} y x, en ese orden, forman una proporción aritmética.`], pregunta: ['¿Cuánto vale x?'],
      solucion: [[`Los extremos suman lo mismo que los medios: ${A} + x = ${B} + ${C}.`], [`x = ${B + C} − ${A} = ${f(x)}.`]] });
  }

  // ---------- Idea 3: la razón en partes iguales ----------
  const C3 = [['chicas', 'chicos', 'f', 'm', 'alumnos', (p, q) => `En un salón hay ${p} chicas por cada ${q} chicos`],
    ['lápices', 'lapiceros', 'm', 'm', 'útiles', (p, q) => `Una caja trae ${p} lápices por cada ${q} lapiceros`],
    ['llamas', 'alpacas', 'f', 'f', 'animales', (p, q) => `En un rebaño hay ${p} llamas por cada ${q} alpacas`]];
  const cuantas = g => (g === 'f' ? 'Cuántas' : 'Cuántos');
  function tTotal(rng) {
    const [u0, u1, g0, g1, todo, ini] = rng.elegir(C3), p = rng.entero(2, 7), q = rng.entero(2, 7), k = rng.entero(2, 9), pide = rng.entero(0, 1);
    if (p === q || mcd(p, q) !== 1) return null;
    const T = (p + q) * k, bien = pide ? q * k : p * k, mio = pide ? q : p, otro = pide ? p : q;
    return cerrar(rng, { datos: { tipo: 'total', p, q, T, pide }, datos_: [D.partes], correcta: bien,
      errores: [h('RP-TOT', T / otro * mio, `El total tiene ${p} + ${q} partes, no ${otro}.`, 'parcial'), h('RP-ORD', pide ? p * k : q * k, 'Esa es la otra clase.'),
        h('AT-CONSTANTE', k, `${k} es lo que vale cada parte.`), h('AT-REPARTE-IGUAL', T / 2, 'Mitad y mitad no usa la razón.')],
      enunciado: [`${ini(p, q)}, y son ${T} ${todo} en total.`], pregunta: [`¿${cuantas(pide ? g1 : g0)} ${pide ? u1 : u0} hay?`],
      solucion: [[`El total tiene ${p + q} partes: k = ${T} ÷ ${p + q} = ${k}.`], [`${mio} × ${k} = ${bien}.`]] });
  }
  function tDiferencia(rng) {
    const [u0, u1, g0, g1, , ini] = rng.elegir(C3), p = rng.entero(2, 7), q = rng.entero(2, 7), k = rng.entero(2, 9), pide = rng.entero(0, 1);
    if (p === q || mcd(p, q) !== 1) return null;
    const D_ = Math.abs(p - q) * k, may = p > q ? 0 : 1, j = pide ? may : 1 - may, mio = j ? q : p, bien = mio * k;
    return cerrar(rng, { datos: { tipo: 'diferencia', p, q, D: D_, pide: j }, datos_: [D.partes], correcta: bien,
      errores: [h('RP-TOT', D_ / (p + q) * mio, `La diferencia tiene ${Math.abs(p - q)} ${plural(Math.abs(p - q), 'parte', 'partes')}, no ${p + q}.`, 'parcial'), h('AT-CUAL', (j ? p : q) * k, 'Esa es la otra clase.'),
        h('AT-CONSTANTE', k, `${k} es lo que vale cada parte.`), h('AT-PARTES', D_ * mio, 'Primero hay que dividir la diferencia entre sus partes.')],
      enunciado: [`${ini(p, q)}, y hay ${D_} ${may ? u1 : u0} más que ${may ? u0 : u1}.`], pregunta: [`¿${cuantas(j ? g1 : g0)} ${j ? u1 : u0} hay?`],
      solucion: [[`La diferencia tiene ${Math.abs(p - q)} ${plural(Math.abs(p - q), 'parte', 'partes')}: k = ${D_} ÷ ${Math.abs(p - q)} = ${k}.`], [`${mio} × ${k} = ${bien}.`]] });
  }
  function tProducto(rng) {
    const p = rng.entero(1, 5), q = rng.entero(2, 6), k = rng.entero(2, 8);
    if (p >= q || mcd(p, q) !== 1) return null;
    const M = p * q * k * k;
    return cerrar(rng, { datos: { tipo: 'producto', p, q, M }, datos_: [D.partes], correcta: (p + q) * k,
      errores: [h('AT-CONSTANTE', k * k, 'Eso es k × k; falta sacar k.'), h('RP-RAIZ', k * k * (p + q), 'Cada parte vale k, no k × k.'),
        h('AT-CUAL', q * k, 'Ese es solo el mayor.'), h('RP-TOT', M / (p + q), 'El producto no se reparte como un total.', 'parcial')],
      enunciado: [`Dos números están en razón ${p} a ${q}, y su producto es ${M}.`], pregunta: ['¿Cuánto suman?'],
      solucion: [[`El producto es ${p * q} veces k × k: k × k = ${M} ÷ ${p * q} = ${k * k}, k = ${k}.`], [`La suma tiene ${p + q} partes: ${(p + q) * k}.`]] });
  }

  // ---------- Idea 4: serie de razones iguales ----------
  const L3 = ['a', 'b', 'c'];
  function tSuma(rng) {
    const ps = [rng.entero(2, 4), rng.entero(2, 6), rng.entero(3, 9)], k = rng.entero(2, 9), j = rng.entero(0, 2);
    if (new Set(ps).size < 3) return null;
    const Ps = ps[0] + ps[1] + ps[2], S = Ps * k, x = ps[j] * k;
    return cerrar(rng, { datos: { tipo: 'suma', ps, S, j }, datos_: [D.serie], correcta: x,
      errores: [h('RP-TOT', S / ps[j], `Se divide entre la suma de los consecuentes, ${Ps}.`, 'parcial'), h('AT-REPARTE-IGUAL', S / 3, 'Repartir en tres partes iguales no usa las razones.'),
        h('AT-CONSTANTE', k, `${k} es k.`), h('RP-SER', k * 3, 'Las razones no se suman.')],
      enunciado: [`Se cumple a/${ps[0]} = b/${ps[1]} = c/${ps[2]} y a + b + c = ${S}.`], pregunta: [`¿Cuánto vale ${L3[j]}?`],
      solucion: [[`k = ${S} ÷ ${Ps} = ${k}.`], [`${L3[j]} = ${ps[j]} × ${k} = ${x}.`]] });
  }
  function tProdSerie(rng) {
    const ps = [rng.entero(2, 3), rng.entero(2, 5), rng.entero(3, 7)], k = rng.entero(2, 4), j = rng.entero(0, 2);
    if (new Set(ps).size < 3) return null;
    const Pp = ps[0] * ps[1] * ps[2], M = Pp * k ** 3, x = ps[j] * k;
    return cerrar(rng, { datos: { tipo: 'producto-serie', ps, M, j }, datos_: [D.prod, D.k3], correcta: x,
      errores: [h('RP-RAIZ', ps[j] * k ** 3, 'Eso usa k³ como si fuera k.'), h('RP-TOT', M / (ps[0] + ps[1] + ps[2]), 'Un producto no se reparte como una suma.', 'parcial'),
        h('AT-CONSTANTE', k, `${k} es k.`), h('RP-RAIZ', k ** 3, `${k ** 3} es k³; falta sacar k.`)],
      enunciado: [`Se cumple a/${ps[0]} = b/${ps[1]} = c/${ps[2]} y a × b × c = ${M}.`], pregunta: [`¿Cuánto vale ${L3[j]}?`],
      solucion: [[`k³ = ${M} ÷ ${Pp} = ${k ** 3}, así que k = ${k}.`], [`${L3[j]} = ${ps[j]} × ${k} = ${x}.`]] });
  }
  function tCadena(rng) {
    const p = rng.entero(1, 5), q = rng.entero(2, 6), s = rng.entero(2, 6), t = rng.entero(1, 7), k = rng.entero(2, 9), j = rng.entero(0, 2);
    if (p === q || s === t || q === s || mcd(p, q) !== 1 || mcd(s, t) !== 1) return null;
    const m = q * s / mcd(q, s), A = p * m / q, B = m, C = t * m / s, N = (A + B + C) * k;
    if (N > 200) return null;
    const x = [A, B, C][j] * k, sin = [p, q, t];
    return cerrar(rng, { datos: { tipo: 'cadena', p, q, s, t, N, j }, datos_: [D.cadena], correcta: x,
      errores: [h('RP-CAD', N / (p + q + t) * sin[j], `Hay que igualar b antes de juntar: tiene ${q} en una razón y ${s} en la otra.`), h('AT-CONSTANTE', k, `${k} es k.`),
        h('AT-CUAL', [A, B, C][(j + 1) % 3] * k, 'Ese es otro de los tres números.'), h('AT-REPARTE-IGUAL', N / 3, 'Repartir en tres partes iguales no usa las razones.')],
      enunciado: [`Tres números cumplen que a es a b como ${p} es a ${q}, y b es a c como ${s} es a ${t}. Además, a + b + c = ${N}.`], pregunta: [`¿Cuánto vale ${L3[j]}?`],
      solucion: [[`Se iguala b en ${B}: a : b : c = ${A} : ${B} : ${C}.`], [`k = ${N} ÷ ${A + B + C} = ${k}; ${L3[j]} = ${x}.`]] });
  }

  // ---------- Idea 5: proporción continua y medias ----------
  const M5 = {
    H: { pares: [[30, 20], [90, 60], [60, 30], [80, 120], [40, 10], [45, 90], [50, 75], [36, 45], [12, 24], [15, 10]], u: 'km/h',
      enun: (x, y) => `Un ciclista va al colegio a ${x} km/h y vuelve por el mismo camino a ${y} km/h.`, preg: '¿Cuál es su rapidez media en todo el recorrido?' },
    G: { pares: [[2, 8], [3, 12], [4, 16], [9, 16], [5, 20], [8, 18], [6, 24], [1, 9], [12, 27], [2, 32]], u: 'dm',
      enun: (x, y) => `Un cartel rectangular mide ${x} dm por ${y} dm. Se quiere uno cuadrado que ocupe la misma superficie.`, preg: '¿Cuánto mide su lado?' },
    A: { pares: [[12, 30], [18, 34], [25, 41], [16, 48], [23, 37], [10, 44], [31, 45], [14, 62], [27, 33], [20, 56]], u: 'L',
      enun: (x, y) => `Dos tanques tienen ${x} L y ${y} L de agua. Se pasa agua del más lleno al otro, sin perder nada, hasta que tengan lo mismo.`, preg: '¿Cuántos litros quedan en cada uno?' },
  };
  const medias = (x, y) => ({ A: (x + y) / 2, G: Math.sqrt(x * y), H: 2 * x * y / (x + y) });
  function tElegir(rng) {
    const med = rng.elegir(['A', 'G', 'H']), c = M5[med], [x, y] = rng.elegir(c.pares), m = medias(x, y);
    const nombre = { A: 'aritmética', G: 'geométrica', H: 'armónica' };
    return cerrar(rng, { datos: { tipo: 'elegir', med, x, y }, datos_: [D.ma, D.mg, D.mh], correcta: m[med], unidad: c.u, enteros: false,
      errores: ['A', 'G', 'H'].filter(z => z !== med).map(z => h(z === 'A' && med === 'H' ? 'AR14' : z === 'A' ? 'RP-MED' : 'AT-MEDIA', m[z], `Esa es la media ${nombre[z]}; aquí se conserva otra cosa.`, z === 'A' && med === 'H' ? 'parcial' : 'hipotesis'))
        .concat([h('AT-SUMA', x + y, 'La media queda entre los dos números; sumarlos da más que los dos.')]),
      enunciado: [c.enun(x, y)], pregunta: [c.preg],
      solucion: [[{ A: 'Se conserva la suma: media aritmética.', G: 'Se conserva el producto: media geométrica.', H: 'Ida y vuelta de igual distancia: media armónica.' }[med]], [`Resultado: ${f(m[med])} ${c.u}.`]] });
  }
  function tContinua(rng) {
    const p = rng.entero(1, 4), q = rng.entero(p + 1, 6), m = rng.entero(1, 6), pide = rng.entero(0, 1);
    if (mcd(p, q) !== 1) return null;
    const A = p * p * m, B = p * q * m, C = q * q * m;
    if (pide) return cerrar(rng, { datos: { tipo: 'continua', A, B, pide: 1 }, datos_: [D.cont, D.cruz], correcta: C,
      errores: [h('AT-MEDIA', 2 * B - A, 'Eso iguala restas; aquí se igualan cocientes.'), h('AT-PRODUCTO', B * B, `Falta dividir entre ${A}.`), h('AT-SUMA', A + B, 'Sumar no iguala ninguna razón.')],
      enunciado: [`En una proporción continua, los dos primeros términos son ${A} y ${B}.`], pregunta: ['¿Cuál es la tercera proporcional?'],
      solucion: [[`${A}/${B} = ${B}/x, así que ${A} × x = ${B} × ${B}.`], [`x = ${f(B * B)} ÷ ${A} = ${C}.`]] });
    return cerrar(rng, { datos: { tipo: 'continua', A, C, pide: 0 }, datos_: [D.cont, D.cruz], correcta: B,
      errores: [h('AT-MEDIA', (A + C) / 2, 'Ese es el promedio; la media proporcional es la geométrica.'), h('RP-RAIZ', A * C, 'Falta sacar la raíz.'), h('AT-SUMA', A + C, 'La media queda entre los dos números.')],
      enunciado: [`En una proporción continua, los extremos son ${A} y ${C}.`], pregunta: ['¿Cuál es la media proporcional?'],
      solucion: [[`x × x = ${A} × ${C} = ${f(A * C)}.`], [`x = ${B}.`]] });
  }
  const PARES5 = [[5, 45], [10, 90], [15, 135], [20, 80], [20, 180], [25, 225], [30, 120], [30, 270], [40, 160], [50, 200], [60, 240], [90, 360]];
  function tMaMh(rng) {
    const [x, y] = rng.elegir(PARES5), m = medias(x, y);
    return cerrar(rng, { datos: { tipo: 'ma-mh', MA: m.A, MH: m.H }, datos_: [D.mamh], correcta: m.G,
      errores: [h('AT-MEDIA', (m.A + m.H) / 2, 'La geométrica no es el promedio de las otras dos.'), h('RP-RAIZ', m.A * m.H, 'Falta sacar la raíz.'), h('AT-JUNTA', m.A - m.H, 'Restar las medias no da otra media.')],
      enunciado: [`De dos números, la media aritmética es ${m.A} y la armónica es ${m.H}.`], pregunta: ['¿Cuál es su media geométrica?'],
      solucion: [[`(media geométrica)² = ${m.A} × ${m.H} = ${f(m.A * m.H)}.`], [`Media geométrica: ${m.G}.`]] });
  }

  // ---------- Idea 6: cuando las cantidades cambian ----------
  const lindo = (x, y) => { const g = mcd(x, y); return x > 0 && y > 0 && x / g <= 9 && y / g <= 9 && x !== y; };
  const C6 = [['varones', 'mujeres', 'varón', 'mujer', 'm', 'f', 'En una reunión', 'parejas', true], ['canicas rojas', 'canicas azules', 'roja', 'azul', 'f', 'f', 'En una bolsa', 'canicas de cada color', false]];
  function tCambio(rng, tipo) {
    const [u0, u1, s0, s1, g0, g1, donde, que, pareja] = rng.elegir(C6), p = rng.entero(1, 6), q = rng.entero(1, 6), k = rng.entero(2, 7), h_ = rng.entero(2, 12), j = rng.entero(0, 1);
    if (p === q || mcd(p, q) !== 1) return null;
    const sg = tipo === 'se-van' ? -1 : 1, A = p * k, B = q * k, A2 = A + sg * h_, B2 = B + sg * h_;
    if (A2 <= 0 || B2 <= 0 || !lindo(A2, B2)) return null;
    const g = mcd(A2, B2), rr = A2 / g, ss = B2 / g, x = j ? B : A;
    const uno = (rr * sg * h_) / (ss * p - rr * q);
    const corto = n => (n === 1 ? [s0, s1] : [u0.replace('canicas ', ''), u1.replace('canicas ', '')]);
    return cerrar(rng, { datos: { tipo, p, q, h: h_, rr, ss, j, pareja }, datos_: pareja ? [D.cambio, D.pareja] : [D.cambio], correcta: x,
      errores: [h('RP-EST', j ? B2 : A2, 'Esa es la cantidad de después; se pregunta por el inicio.'), h('AT-CUAL', j ? A : B, 'Esa es la otra clase.'),
        h('RP-UNGRUPO', entero(uno) && uno > 0 ? (j ? q : p) * uno : NaN, 'El cambio va a los dos grupos, no a uno solo.'), h('AT-CONSTANTE', k, `${k} es k.`)],
      enunciado: [`${donde} había ${p} ${plural(p, s0 === 'roja' ? 'canica roja' : s0, u0)} ${q === 1 ? `por cada ${s1}` : `por cada ${q} ${u1.replace('canicas ', '')}`}. Luego ${sg > 0 ? (pareja ? 'llegan' : 'se agregan') : (pareja ? 'se van' : 'se sacan')} ${h_} ${que}, y quedan ${rr} ${corto(rr)[0]} ${ss === 1 ? `por cada ${corto(ss)[1]}` : `por cada ${ss} ${corto(ss)[1]}`}.`],
      pregunta: [`¿${cuantas(j ? g1 : g0)} ${j ? u1 : u0} había al inicio?`],
      solucion: [[`Antes: ${p}k y ${q}k. Después: ${p}k ${sg > 0 ? '+' : '−'} ${h_} y ${q}k ${sg > 0 ? '+' : '−'} ${h_}, en razón ${rr} a ${ss}.`], [`En cruz sale k = ${k}: ${j ? q : p} × ${k} = ${x}.`]] });
  }
  function tUnGrupo(rng) {
    const p = rng.entero(1, 6), q = rng.entero(2, 7), k = rng.entero(2, 6), h_ = rng.entero(2, 12), sg = rng.entero(0, 1) ? 1 : -1;
    if (p === q || mcd(p, q) !== 1) return null;
    const A = p * k, B = q * k, B2 = B + sg * h_;
    if (B2 <= 0 || !lindo(A, B2)) return null;
    const g = mcd(A, B2), rr = A / g, ss = B2 / g;
    const dos = sg * h_ * (rr - ss) / (ss * p - rr * q);
    return cerrar(rng, { datos: { tipo: 'un-grupo', p, q, h: sg * h_, rr, ss }, datos_: [D.cambio], correcta: A,
      errores: [h('RP-EST', B2, 'Esas son las azules de después.'), h('AT-CUAL', B, 'Esas son las azules del inicio.'), h('AT-CONSTANTE', k, `${k} es k.`),
        h('RP-UNGRUPO', entero(dos) && dos > 0 ? p * dos : NaN, 'El cambio es solo de las azules; las rojas no cambian.')],
      enunciado: [`En una bolsa había ${p} ${plural(p, 'canica roja', 'canicas rojas')} por cada ${q} azules. Luego se ${sg > 0 ? 'agregan' : 'sacan'} ${h_} canicas azules, y quedan ${rr} ${plural(rr, 'roja', 'rojas')} por cada ${ss} ${plural(ss, 'azul', 'azules')}.`],
      pregunta: ['¿Cuántas canicas rojas hay?'],
      solucion: [[`Rojas: ${p}k. Azules: ${q}k ${sg > 0 ? '+' : '−'} ${h_}. Se iguala a ${rr}/${ss}.`], [`k = ${k}: hay ${A} rojas.`]] });
  }

  const CONSTR = {
    unidades: tUnidades, 'dos-razones': tDosRazones, 'razon-dada': tRazonDada,
    cuarta: tCuarta, receta: tReceta, aritmetica: tAritmetica,
    total: tTotal, diferencia: tDiferencia, producto: tProducto,
    suma: tSuma, 'producto-serie': tProdSerie, cadena: tCadena,
    elegir: tElegir, continua: tContinua, 'ma-mh': tMaMh,
    llegan: r => tCambio(r, 'llegan'), 'un-grupo': tUnGrupo, 'se-van': r => tCambio(r, 'se-van'),
  };
  const TIPOS_POR_IDEA = {
    'restar-dividir': ['unidades', 'dos-razones', 'razon-dada'],
    proporcion: ['cuarta', 'receta', 'aritmetica'],
    partes: ['total', 'diferencia', 'producto'],
    serie: ['suma', 'producto-serie', 'cadena'],
    medias: ['elegir', 'continua', 'ma-mh'],
    cambios: ['llegan', 'un-grupo', 'se-van'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const tipo = idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : rng.elegir(TIPOS);
    for (let intento = 0; intento < 3000; intento++) {
      const p = CONSTR[tipo](rng);
      if (p && p.alternativas.length >= 4) {
        p.id = `${ID}#${semilla}`;
        p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(k => TIPOS_POR_IDEA[k].includes(tipo)) }, p._datos);
        return p;
      }
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  // resolver(_datos): la respuesta desde los datos del problema, para casos.json y las pruebas.
  function resolver(d) {
    const F6 = (p, q, hh, rr, ss, dos, j) => { for (let k = 1; k < 500; k++) { const A2 = p * k + (dos ? hh : 0), B2 = q * k + hh; if (A2 > 0 && B2 > 0 && A2 * ss === B2 * rr) return (j ? q : p) * k; } return null; };
    switch (d.tipo) {
      case 'unidades': return d.G * { kg: 1000, m: 100, L: 1000, h: 60, km: 1000 }[d.ug] / d.C;
      case 'dos-razones': return d.k * d.r / (d.k - 1);
      case 'razon-dada': return d.a * d.q / d.p;
      case 'cuarta': { const t = d.t, P_ = t[DIAG[d.pos]], o = [0, 1, 2, 3].filter(i => i !== d.pos && i !== DIAG[d.pos]).map(i => t[i]); return o[0] * o[1] / P_; }
      case 'receta': return d.P * d.B / d.Q;
      case 'aritmetica': return d.B + d.C - d.A;
      case 'total': return d.T / (d.p + d.q) * (d.pide ? d.q : d.p);
      case 'diferencia': return d.D / Math.abs(d.p - d.q) * (d.pide ? d.q : d.p);
      case 'producto': return (d.p + d.q) * Math.sqrt(d.M / (d.p * d.q));
      case 'suma': return d.S / (d.ps[0] + d.ps[1] + d.ps[2]) * d.ps[d.j];
      case 'producto-serie': return Math.round(Math.cbrt(d.M / (d.ps[0] * d.ps[1] * d.ps[2]))) * d.ps[d.j];
      case 'cadena': { const m = d.q * d.s / mcd(d.q, d.s), T = [d.p * m / d.q, m, d.t * m / d.s]; return d.N / (T[0] + T[1] + T[2]) * T[d.j]; }
      case 'elegir': return medias(d.x, d.y)[d.med];
      case 'continua': return d.pide ? d.B * d.B / d.A : Math.sqrt(d.A * d.C);
      case 'ma-mh': return Math.sqrt(d.MA * d.MH);
      case 'llegan': return F6(d.p, d.q, d.h, d.rr, d.ss, true, d.j);
      case 'se-van': return F6(d.p, d.q, -d.h, d.rr, d.ss, true, d.j);
      case 'un-grupo': return F6(d.p, d.q, d.h, d.rr, d.ss, false, 0);
    }
    return null;
  }

  const calc = { resolver };
  return { id: ID, titulo: 'Razones y proporciones: comparar, proporciones, partes, series, medias y cambios', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
