/*
 * Generador: mezclas y aleaciones, una práctica por idea (unidad aritmetica.mezclas-y-aleaciones, etapa 16; propuesta:
 * docs/etapa16/propuesta-aritmetica.md). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['mezclas-y-aleaciones']) y en Node. Las mesas viejas mezclas y porcentajes-planteo quedan en «Más
 * mesas del tema» de esta unidad.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   precio-medio     pm2 { c1, p1, c2, p2 } · falta { c1, p1, c2, pm }
 *   concentracion    agua { T, p, w } · juntar { T1, p1, T2, p2 }
 *   aspa             otro { c1, p1, p2, m } · total { T, p1, p2, m }
 *   retirar-reponer  una { T, p, x } · dos { T, p, x }
 *   venta            gan { c1, p1, c2, p2, g } · gratis { T, p, w, g }
 *   quilates         gramos { W, K } · fundir { W1, K1, W2, K2 }
 * Sin idea, el tipo sale de todos (las semillas de casos.json fijan el tipo y la idea).
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Mezclas y aleaciones (10 dic)»): AR15 (promedio
 * sin ponderar), parcial en mezclas por transferencia; AT-CUAL y los MZ-* de esta unidad, hipótesis. Cada explicación dice
 * el valor de su alternativa.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'mezclas-y-aleaciones';
  const UNIDAD = 'aritmetica.mezclas-y-aleaciones';
  const FUENTE = 'docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md';
  const RESPALDO = { AR15: 'parcial' };
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const f = x => { const t = P.formatear(Math.round(x * 100) / 100, 2); return Math.abs(x) < 10000 ? t.replace(/\s/g, '') : t; };
  const sol = x => { if (entero(x)) return 'S/ ' + f(Math.round(x)); return 'S/ ' + (Math.round(x * 100) / 100).toFixed(2).replace('.', ','); };
  const pc = x => f(x) + ' %';
  const un = u => x => f(x) + ' ' + u;
  const qt = x => f(x) + (Math.abs(x - 1) < 1e-9 ? ' quilate' : ' quilates');
  const e = (id, valor, explica) => ({ id, valor, explica, respaldo: RESPALDO[id] || 'hipotesis' });
  const v = P.v;

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    costo: 'Costo de un ingrediente = su cantidad × su precio por unidad.',
    pm: 'Precio medio = costo total ÷ cantidad total.',
    puro: 'Parte pura = concentración ÷ 100 × total de la mezcla.',
    conc: 'Concentración (%) = parte pura ÷ total de la mezcla × 100.',
    agua: 'El agua no trae parte pura: está al 0 %.',
    aspa: 'Aspa: las cantidades van en razón inversa a las distancias de cada valor a la meta.',
    bal: 'Balance: lo que le falta a un ingrediente para la meta lo compensa lo que le sobra al otro.',
    homo: 'En una mezcla bien removida, al sacar una fracción de ella sale esa misma fracción de la parte pura.',
    costou: 'Costo por unidad = todo lo que se pagó ÷ unidades que se venden.',
    gan: 'Con ganancia del p % del costo: precio de venta = costo × (1 + p/100).',
    ley: 'Ley = peso del metal fino ÷ peso total de la aleación.',
    k: 'Quilates = 24 × ley del oro. El oro puro es de 24 quilates.',
    fund: 'Al fundir se suman los pesos de metal fino y se suman los pesos totales.',
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' }, a: { nombre: 'la cantidad', color: 'o' }, b: { nombre: 'lo que vale cada unidad', color: 'i' } };
  function cerrar(rng, o) {
    const texto = o.texto;
    o.correcta = Math.round(o.correcta * 1e9) / 1e9;
    const errores = o.errores.filter(z => z && Number.isFinite(z.valor) && z.valor > 0 && exacto(z.valor) && (o.max === undefined || z.valor <= o.max))
      .map(z => ({ id: z.id, valor: z.valor, explicacion: z.explica(texto(z.valor)), respaldo: z.respaldo, fuente: z.respaldo === 'hipotesis' ? null : FUENTE }));
    const alternativas = P.armar({ correcta: o.correcta, errores, rng, texto });
    if (alternativas.length < 4 || alternativas.some(a => !a.correcta && Math.abs(a.valor - o.correcta) < 0.02 * Math.abs(o.correcta))) return null;
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos_.slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', texto(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: o.unidad || '' }, _datos: o.datos,
    };
  }
  const CANT = [3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40];

  // ---------- Idea 1: el precio medio ----------
  const CTX_PM = [
    { quien: 'Una bodega de Puno', a: 'lentejas corrientes', b: 'lentejas de primera', pares: [[5, 8], [6, 9], [5, 9]] },
    { quien: 'Un molino', a: 'cebada', b: 'cañihua', pares: [[4, 12], [3, 11], [5, 13]] },
    { quien: 'Una tostaduría de Sandia', a: 'café de segunda', b: 'café de exportación', pares: [[22, 38], [26, 42], [25, 45]] },
  ];
  function casoPM(rng) {
    const cx = rng.elegir(CTX_PM), [p1, p2] = rng.elegir(cx.pares), c1 = rng.elegir(CANT), c2 = rng.elegir(CANT), T = c1 + c2, costo = c1 * p1 + c2 * p2, pm = costo / T;
    if (c1 === c2 || !exacto(pm, 1)) return null;
    return { cx, p1, p2, c1, c2, T, costo, pm };
  }
  const textoPM = q => `${q.cx.quien} mezcla ${q.c1} kg de ${q.cx.a} de ${sol(q.p1)} el kilo con ${q.c2} kg de ${q.cx.b} de ${sol(q.p2)} el kilo.`;
  function tPm2(rng) {
    const q = casoPM(rng); if (!q) return null;
    return cerrar(rng, { datos: { tipo: 'pm2', c1: q.c1, p1: q.p1, c2: q.c2, p2: q.p2 }, datos_: [D.costo, D.pm], correcta: q.pm, texto: sol,
      errores: [e('AR15', (q.p1 + q.p2) / 2, t => `Sumar los dos precios y dividir entre 2 da ${t}: eso vale solo con los mismos kilos de cada uno.`),
        e('MZ-CRUZ', (q.c1 * q.p2 + q.c2 * q.p1) / q.T, t => `Con los precios cruzados da ${t}: cada precio va con los kilos de su propio saco.`),
        e('MZ-SUMA', q.p1 + q.p2, t => `Sumar los precios por kilo da ${t}: más que el ingrediente más caro.`),
        e('MZ-UNO', q.c1 > q.c2 ? q.p1 : q.p2, t => `${t} es el precio del ingrediente con más kilos, solo: el otro también entra.`)],
      enunciado: [textoPM(q)], pregunta: ['¿A cuánto le sale el kilo de la mezcla?'],
      solucion: [['Costo total: ', v('a', q.c1), ' × ', v('b', q.p1), ' + ', v('a', q.c2), ' × ', v('b', q.p2), ` = ${f(q.costo)}.`], [`Entre los ${q.T} kg: ${f(q.costo)} ÷ ${q.T} = ${f(q.pm)}.`]] });
  }
  function tFalta(rng) {
    const q = casoPM(rng); if (!q) return null;
    return cerrar(rng, { datos: { tipo: 'falta', c1: q.c1, p1: q.p1, c2: q.c2, pm: q.pm }, datos_: [D.costo, D.pm], correcta: q.p2, texto: sol,
      errores: [e('AR15', 2 * q.pm - q.p1, t => `Con los mismos kilos de cada uno, el otro precio sería ${t}. Pero hay ${q.c1} kg y ${q.c2} kg.`),
        e('MZ-DIV', (q.pm * q.T - q.c1 * q.p1) / q.T, t => `Repartir lo que queda entre los ${q.T} kg da ${t}: esos soles son solo de los ${q.c2} kg.`),
        e('AT-CUAL', q.pm * q.T / q.c2, t => `Dividir el costo total entre ${q.c2} kg da ${t}: falta restar antes el primer saco.`),
        e('AT-CUAL', q.pm * q.T - q.c1 * q.p1, t => `${t} es lo que costaron los ${q.c2} kg juntos: falta dividir entre ${q.c2}.`)],
      enunciado: [`${q.cx.quien} mezcla ${q.c1} kg de ${q.cx.a} de ${sol(q.p1)} el kilo con ${q.c2} kg de ${q.cx.b}. La mezcla le sale a ${sol(q.pm)} el kilo.`], pregunta: [`¿Cuánto cuesta el kilo de ${q.cx.b}?`],
      solucion: [[`Costo total: ${f(q.pm)} × ${q.T} = ${f(q.pm * q.T)}.`], [`Menos el primer saco: ${f(q.pm * q.T)} − ${q.c1} × ${q.p1} = ${f(q.c2 * q.p2)}.`], [`Entre ${q.c2} kg: ${f(q.c2 * q.p2)} ÷ ${q.c2} = ${f(q.p2)}.`]] });
  }

  // ---------- Idea 2: concentración ----------
  const CTX_C = [{ que: 'emoliente', puro: 'extracto', u: 'L' }, { que: 'refresco de camu camu', puro: 'zumo', u: 'L' }, { que: 'jarabe', puro: 'azúcar', u: 'kg' }];
  const TOT = [6, 8, 10, 12, 15, 16, 20, 24, 30, 40, 50];
  function tAgua(rng) {
    const cx = rng.elegir(CTX_C), T = rng.elegir(TOT), p = rng.elegir([20, 25, 30, 40, 50, 60, 75, 80]), w = rng.elegir([2, 4, 5, 6, 8, 10, 12, 15, 20]), puro = T * p / 100, p1 = puro / (T + w) * 100;
    if (!entero(p1) || !exacto(puro, 1) || w === T) return null;
    return cerrar(rng, { datos: { tipo: 'agua', T, p, w }, datos_: [D.puro, D.conc, D.agua], correcta: p1, texto: pc, max: 100,
      errores: [e('MZ-PROP', p * (1 - w / T), t => `Quitarle al ${pc(p)} la fracción ${w}/${T} da ${t}: la parte pura se reparte en el total nuevo, ${T + w} ${cx.u}.`),
        e('AR15', p / 2, t => `Promediar ${pc(p)} con 0 % da ${t}: eso vale solo con tanta agua como mezcla.`),
        e('MZ-IGUAL', p, t => `La parte pura no cambia, pero el total sí: ya no es ${t}.`),
        e('MZ-RESTA', p - w, t => `Restar los ${w} ${cx.u} al porcentaje da ${t}: cantidades y porcentajes no se restan.`)],
      enunciado: [`A ${T} ${cx.u} de ${cx.que} al ${pc(p)} de ${cx.puro} se le agregan ${w} ${cx.u} de agua.`], pregunta: [`¿Qué concentración de ${cx.puro} tiene ahora?`],
      solucion: [['Parte pura: ', v('b', f(p / 100)), ' × ', v('a', T), ` = ${f(puro)}.`], [`En el total nuevo: ${f(puro)} ÷ ${T + w} × 100 = ${f(p1)}.`]] });
  }
  function tJuntar(rng) {
    const cx = rng.elegir(CTX_C), T1 = rng.elegir(TOT), T2 = rng.elegir(TOT), p1 = rng.elegir([10, 15, 20, 25, 30, 40]), p2 = rng.elegir([30, 40, 50, 60, 70, 80]);
    const a1 = T1 * p1 / 100, a2 = T2 * p2 / 100, T = T1 + T2, pm = (a1 + a2) / T * 100;
    if (T1 === T2 || p2 <= p1 || !entero(pm) || !exacto(a1, 1) || !exacto(a2, 1)) return null;
    return cerrar(rng, { datos: { tipo: 'juntar', T1, p1, T2, p2 }, datos_: [D.puro, D.conc], correcta: pm, texto: pc, max: 100,
      errores: [e('AR15', (p1 + p2) / 2, t => `Sumar los porcentajes y dividir entre 2 da ${t}: eso vale solo con la misma cantidad de cada mezcla.`),
        e('MZ-CRUZ', (T1 * p2 + T2 * p1) / T, t => `Con los porcentajes cruzados da ${t}: cada porcentaje va con su propia cantidad.`),
        e('MZ-SUMA', p1 + p2, t => `Sumar los porcentajes da ${t}: juntar dos mezclas no concentra.`),
        e('MZ-UNO', T1 > T2 ? p1 : p2, t => `${t} es la concentración de la mezcla más grande, sola: la otra también entra.`)],
      enunciado: [`Se juntan ${T1} ${cx.u} de ${cx.que} al ${pc(p1)} de ${cx.puro} con ${T2} ${cx.u} de ${cx.que} al ${pc(p2)}.`], pregunta: [`¿Qué concentración de ${cx.puro} tiene la mezcla?`],
      solucion: [[`Partes puras: ${f(a1)} + ${f(a2)} = ${f(a1 + a2)}.`], [`Entre el total: ${f(a1 + a2)} ÷ ${T} × 100 = ${f(pm)}.`]] });
  }

  // ---------- Idea 3: el aspa ----------
  function tOtro(rng) {
    const cx = rng.elegir(CTX_PM), [p1, p2] = rng.elegir(cx.pares), c1 = rng.elegir(CANT), m = rng.entero(p1 + 1, p2 - 1), c2 = c1 * (m - p1) / (p2 - m), d1 = m - p1, d2 = p2 - m;
    if (!entero(c2) || c2 === c1 || c2 > 80) return null;
    return cerrar(rng, { datos: { tipo: 'otro', c1, p1, p2, m }, datos_: [D.bal, D.aspa], correcta: c2, texto: un('kg'),
      errores: [e('MZ-ASPA', c1 * d2 / d1, t => `Con la razón al revés da ${t}: se pone más del que está más cerca de la meta.`),
        e('AR15', c1, t => `Con ${t} de cada uno la mezcla saldría al medio de los dos precios, a ${sol((p1 + p2) / 2)}.`),
        e('MZ-DIST', d1, t => `La distancia de ${sol(p1)} a la meta es ${d1}, pero son soles, no kilos: ${t} no sale de ahí.`),
        e('MZ-DIST', d2, t => `La distancia de la meta a ${sol(p2)} es ${d2}, pero son soles, no kilos: ${t} no sale de ahí.`)],
      enunciado: [`${cx.quien} tiene ${c1} kg de ${cx.a} de ${sol(p1)} el kilo y los mezcla con ${cx.b} de ${sol(p2)}, para que salga a ${sol(m)} el kilo.`], pregunta: [`¿Cuántos kilos de ${cx.b} necesita?`],
      solucion: [[`Distancias a la meta: ${m} − ${p1} = ${d1} y ${p2} − ${m} = ${d2}.`], [`Razón inversa: ${c1} × ${d1} ÷ ${d2} = ${f(c2)}.`]] });
  }
  function tTotal(rng) {
    const cx = rng.elegir(CTX_C), p1 = rng.elegir([10, 15, 20, 25, 30]), p2 = rng.elegir([40, 45, 50, 60, 70, 80]), m = rng.elegir([20, 25, 30, 35, 40, 45, 50, 55, 60]), T = rng.elegir([20, 30, 40, 50, 60, 80, 90]);
    const c1 = T * (p2 - m) / (p2 - p1), c2 = T - c1, d1 = m - p1, d2 = p2 - m;
    if (m <= p1 || m >= p2 || !entero(c1) || c1 === c2) return null;
    return cerrar(rng, { datos: { tipo: 'total', T, p1, p2, m }, datos_: [D.bal, D.aspa], correcta: c1, texto: un(cx.u),
      errores: [e('MZ-ASPA', c2, t => `${t} es lo que va de la otra, la del ${pc(p2)}: cada diferencia da las partes del otro lado del aspa.`),
        e('AR15', T / 2, t => `Con ${t} de cada una saldría al ${pc((p1 + p2) / 2)}, justo al medio.`),
        e('MZ-DIST', d2, t => `La distancia de la meta a ${pc(p2)} es ${d2}, pero son partes: ${t} no es la cantidad.`),
        e('AT-CUAL', T * p1 / 100, t => `El ${pc(p1)} de ${T} ${cx.u} da ${t}: eso sería una parte pura, no cuánto va de cada mezcla.`)],
      enunciado: [`Se quiere preparar ${T} ${cx.u} de ${cx.que} al ${pc(m)} de ${cx.puro} mezclando uno al ${pc(p1)} con otro al ${pc(p2)}.`], pregunta: [`¿Cuánto se necesita del que está al ${pc(p1)}?`],
      solucion: [[`Distancias a la meta: ${d1} y ${d2}. Del primero van ${d2} partes de cada ${d1 + d2}.`], [`${d2} ÷ ${d1 + d2} × ${T} = ${f(c1)}.`]] });
  }

  // ---------- Idea 4: retirar y reponer ----------
  const FRS = [[1, 2], [1, 4], [1, 5], [1, 10], [2, 5], [3, 10], [3, 4]];
  function tRR(veces) {
    return rng => {
      const cx = rng.elegir(CTX_C.filter(z => z.u === 'L')), T = rng.elegir([10, 20, 30, 40, 50, 60, 80, 100]), p = rng.elegir([20, 30, 40, 50, 60, 80]), [a, b] = rng.elegir(FRS), x = T * a / b, k = 1 - a / b;
      const p1 = p * k, pf = veces === 1 ? p1 : p1 * k;
      if (!entero(x) || !exacto(pf, 1) || !exacto(p1, 1)) return null;
      return cerrar(rng, { datos: { tipo: veces === 1 ? 'una' : 'dos', T, p, x }, datos_: [D.homo, D.agua, D.conc], correcta: pf, texto: pc, max: 100,
        errores: veces === 1 ? [e('MZ-IGUAL', p, t => `El total vuelve a ser ${T} L, pero no queda al ${t}: con lo que salió se fue parte del ${cx.puro}.`),
          e('AT-CUAL', p * a / b, t => `La fracción ${x}/${T} de ${pc(p)} da ${t}: eso es lo que se fue. Queda lo demás.`),
          e('MZ-RESTA', p - x, t => `Restar los ${x} L al porcentaje da ${t}: litros y porcentajes no se restan.`),
          e('MZ-PROP', p - a / b * 100, t => `Restar como puntos el ${pc(a / b * 100)} que salió da ${t}: salió esa fracción de la parte pura.`)]
          : [e('MZ-RESTA', p * (1 - 2 * a / b), t => `Restar lo mismo las dos veces da ${t}: la segunda vez sale menos ${cx.puro}.`),
            e('AT-CUAL', p1, t => `Tras la primera vez queda al ${t}. Falta la segunda.`),
            e('MZ-IGUAL', p, t => `El total vuelve a ser ${T} L cada vez, pero no queda al ${t}: el agua no repone el ${cx.puro}.`),
            e('MZ-PROP', p1 / 2, t => `Dividir entre 2 por ser la segunda vez da ${t}: se multiplica otra vez por la fracción que queda.`)],
        enunciado: [`De un depósito con ${T} L de ${cx.que} al ${pc(p)} de ${cx.puro} se sacan ${x} L y se completa con agua.${veces === 2 ? ' Se remueve y se hace lo mismo otra vez.' : ''}`], pregunta: ['¿Qué concentración queda?'],
        solucion: veces === 1 ? [[`Queda la fracción (${T} − ${x})/${T} de la parte pura.`], [`${f(p)} × ${T - x} ÷ ${T} = ${f(pf)}.`]]
          : [[`Cada vez queda la fracción (${T} − ${x})/${T} de la parte pura.`], [`Primera vez: ${f(p)} × ${T - x} ÷ ${T} = ${f(p1)}.`], [`Segunda vez: ${f(p1)} × ${T - x} ÷ ${T} = ${f(pf)}.`]] });
    };
  }

  // ---------- Idea 5: vender la mezcla ----------
  const GS = [10, 20, 25, 30, 40, 50];
  function tGan(rng) {
    const q = casoPM(rng); if (!q) return null;
    const g = rng.elegir(GS), pv = q.pm * (1 + g / 100);
    if (!entero(q.pm) || !exacto(pv, 1)) return null;
    return cerrar(rng, { datos: { tipo: 'gan', c1: q.c1, p1: q.p1, c2: q.c2, p2: q.p2, g }, datos_: [D.costo, D.pm, D.gan], correcta: pv, texto: sol,
      errores: [e('AT-CUAL', q.pm, t => `${t} es el costo de cada kilo: falta sumarle la ganancia.`),
        e('AR15', (q.p1 + q.p2) / 2 * (1 + g / 100), t => `Con el promedio simple de los dos precios da ${t}: el costo es ${sol(q.pm)}, porque los kilos no son iguales.`),
        e('PC-SOLES', q.pm + g, t => `Sumarle ${g} soles al costo da ${t}: el ${pc(g)} es un porcentaje, no ${g} soles.`),
        e('MZ-BASE', q.pm / (1 - g / 100), t => `Dividir el costo entre ${f(1 - g / 100)} da ${t}: eso es ganar el ${pc(g)} de la venta.`)],
      enunciado: [`${textoPM(q)} Quiere ganar el ${pc(g)} del costo.`], pregunta: ['¿A cuánto debe vender el kilo?'],
      solucion: [[`Costo de cada kilo: ${f(q.costo)} ÷ ${q.T} = ${f(q.pm)}.`], [`Con la ganancia: ${f(q.pm)} × ${f(1 + g / 100)} = ${f(pv)}.`]] });
  }
  function tGratis(rng) {
    const T = rng.elegir([10, 12, 15, 20, 24, 30, 40, 50, 60]), p = rng.elegir([4, 5, 6, 8, 9, 10, 12]), w = rng.elegir([2, 3, 4, 5, 6, 8, 10, 12]), g = rng.elegir(GS), cu = T * p / (T + w), pv = cu * (1 + g / 100);
    if (w >= T / 2 || !exacto(cu, 1) || !exacto(pv, 1)) return null;
    return cerrar(rng, { datos: { tipo: 'gratis', T, p, w, g }, datos_: [D.costou, D.gan], correcta: pv, texto: sol,
      errores: [e('MZ-GRATIS', p * (1 + g / 100), t => `Sumar la ganancia a ${sol(p)} da ${t}: ese es el costo del zumo solo; los litros de agua también se venden.`),
        e('AT-CUAL', cu, t => `${t} es el costo de cada litro: falta sumarle la ganancia.`),
        e('MZ-PROP', p * (1 - w / T) * (1 + g / 100), t => `Bajar el costo en la fracción ${w}/${T} da ${t}: lo pagado se reparte entre los ${T + w} L.`),
        e('PC-SOLES', cu + g, t => `Sumarle ${g} soles al costo da ${t}: el ${pc(g)} es un porcentaje, no ${g} soles.`)],
      enunciado: [`Una juguería de Tacna compra ${T} L de zumo de granadilla a ${sol(p)} el litro y le agrega ${w} L de agua, que no le cuesta. Quiere ganar el ${pc(g)} del costo.`], pregunta: ['¿A cuánto debe vender el litro?'],
      solucion: [[`Costo de cada litro: ${T} × ${p} ÷ ${T + w} = ${f(cu)}.`], [`Con la ganancia: ${f(cu)} × ${f(1 + g / 100)} = ${f(pv)}.`]] });
  }

  // ---------- Idea 6: aleaciones ----------
  const KS = [10, 12, 14, 15, 16, 18, 20, 21, 22], WS = [4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 30, 36, 40, 48];
  function tGramos(rng) {
    const K = rng.elegir(KS), W = rng.elegir(WS), fino = W * K / 24;
    if (!exacto(fino, 1)) return null;
    return cerrar(rng, { datos: { tipo: 'gramos', W, K }, datos_: [D.ley, D.k], correcta: fino, texto: un('g'),
      errores: [e('MZ-K100', W * K / 100, t => `El ${K} % del peso da ${t}: los quilates van sobre 24, no sobre 100.`),
        e('AT-CUAL', W - fino, t => `${t} es lo que pesa el otro metal: piden el oro.`),
        e('MZ-TODO', W, t => `${t} es el peso de toda la pieza: solo el oro de 24 quilates es puro.`),
        e('MZ-K100', K, t => `Los quilates no pesan: ${t} sale de leerlos como gramos.`)],
      enunciado: [`Un dije de oro de ${K} quilates pesa ${W} g.`], pregunta: ['¿Cuántos gramos de oro puro tiene?'],
      solucion: [['De cada 24 partes, ', v('b', K), ' son oro.'], [`${K} ÷ 24 × ${W} = ${f(fino)}.`]] });
  }
  function tFundir(rng) {
    const K1 = rng.elegir(KS), K2 = rng.elegir(KS.concat([24])), W1 = rng.elegir(WS), W2 = rng.elegir(WS), T = W1 + W2, Km = (W1 * K1 + W2 * K2) / T;
    if (K1 >= K2 || W1 === W2 || !exacto(Km, 1) || Math.abs(Km - (K1 + K2) / 2) < 0.03 * Km) return null;
    return cerrar(rng, { datos: { tipo: 'fundir', W1, K1, W2, K2 }, datos_: [D.k, D.fund], correcta: Km, texto: qt, max: 24,
      errores: [e('AR15', (K1 + K2) / 2, t => `Sumar los quilates y dividir entre 2 da ${t}: eso vale solo con el mismo peso de cada pieza.`),
        e('MZ-CRUZ', (W1 * K2 + W2 * K1) / T, t => `Con los quilates cruzados da ${t}: cada peso va con sus propios quilates.`),
        e('MZ-UNO', W1 > W2 ? K1 : K2, t => `${t} es lo de la pieza más pesada, sola: la otra también entra.`),
        e('MZ-UNO', W1 > W2 ? K2 : K1, t => `${t} es lo de una sola de las piezas.`)],
      enunciado: [`En un taller se funden ${W1} g de oro de ${K1} quilates con ${W2} g de oro de ${K2} quilates.`], pregunta: ['¿De cuántos quilates es la aleación que sale?'],
      solucion: [[`Cada peso por sus quilates: ${W1} × ${K1} + ${W2} × ${K2} = ${W1 * K1 + W2 * K2}.`], [`Entre los ${T} g: ${W1 * K1 + W2 * K2} ÷ ${T} = ${f(Km)}.`]] });
  }

  const CONSTR = { pm2: tPm2, falta: tFalta, agua: tAgua, juntar: tJuntar, otro: tOtro, total: tTotal, una: tRR(1), dos: tRR(2), gan: tGan, gratis: tGratis, gramos: tGramos, fundir: tFundir };
  const TIPOS_POR_IDEA = {
    'precio-medio': ['pm2', 'falta'],
    concentracion: ['agua', 'juntar'],
    aspa: ['otro', 'total'],
    'retirar-reponer': ['una', 'dos'],
    venta: ['gan', 'gratis'],
    quilates: ['gramos', 'fundir'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const tipo = idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : rng.elegir(TIPOS);
    for (let intento = 0; intento < 5000; intento++) {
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
    switch (d.tipo) {
      case 'pm2': return (d.c1 * d.p1 + d.c2 * d.p2) / (d.c1 + d.c2);
      case 'falta': return (d.pm * (d.c1 + d.c2) - d.c1 * d.p1) / d.c2;
      case 'agua': return d.T * d.p / (d.T + d.w);
      case 'juntar': return (d.T1 * d.p1 + d.T2 * d.p2) / (d.T1 + d.T2);
      case 'otro': return d.c1 * (d.m - d.p1) / (d.p2 - d.m);
      case 'total': return d.T * (d.p2 - d.m) / (d.p2 - d.p1);
      case 'una': return d.p * (d.T - d.x) / d.T;
      case 'dos': return d.p * (d.T - d.x) / d.T * (d.T - d.x) / d.T;
      case 'gan': return (d.c1 * d.p1 + d.c2 * d.p2) / (d.c1 + d.c2) * (1 + d.g / 100);
      case 'gratis': return d.T * d.p / (d.T + d.w) * (1 + d.g / 100);
      case 'gramos': return d.W * d.K / 24;
      case 'fundir': return (d.W1 * d.K1 + d.W2 * d.K2) / (d.W1 + d.W2);
    }
    return null;
  }

  const calc = { resolver };
  return { id: ID, titulo: 'Mezclas y aleaciones: precio medio, concentración, aspa, retirar y reponer, venta y quilates', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
