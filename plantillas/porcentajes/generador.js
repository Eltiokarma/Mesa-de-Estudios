/*
 * Generador: tanto por ciento, una práctica por idea (unidad aritmetica.porcentajes, etapa 14; propuesta:
 * docs/etapa14/propuesta-aritmetica.md). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['porcentajes']) y en Node. Las mesas viejas porcentajes-sucesivos y porcentajes-planteo quedan en
 * «Más mesas del tema» de esta unidad.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   base         parte { B, p } · base { A, p } · resto { B, p1, p2 }
 *   variacion    variacion { P0, P1 } · antes { P1, c } · al-reves { a, b }
 *   sucesivos    final { P0, c1, c2 } · unico { d1, d2 } · area { ca, cb }
 *   costo-venta  ganancia { Pc, Pv, sobre } · lista { Pc, g, d } · unidad { n, c, e, k, g }
 *   grupos       global { n1, p1, n2, p2 } · tabla { m, f, c } · tamano { n1, p1, p2, pg }
 *   igv          total { V } · igv { T } · lista-igv { PL, d }
 * Sin idea, el tipo sale de todos (las semillas de casos.json fijan el tipo y la idea).
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas). En «area» la
 * respuesta es el área nueva en % de la de antes (104 = aumenta 4 %); la alternativa la escribe como cambio.
 *
 * Errores (docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Tanto por ciento y operaciones comerciales»):
 * AR1 (sumar porcentajes sucesivos) y AR2 (subir y bajar lo mismo se anula), documentados; AR3 (base equivocada) y
 * AR4 (factor por cambio), parciales; AR5, AT-CUAL y los PC-* de esta unidad, hipótesis (PC-PROM es AR15, promedio sin
 * ponderar, llevado a porcentajes). Cada explicación dice el valor de su alternativa.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'porcentajes';
  const UNIDAD = 'aritmetica.porcentajes';
  const FUENTE = 'docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md';
  const RESPALDO = { AR1: 'documentado', AR2: 'documentado', AR3: 'parcial', AR4: 'parcial' };
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const exacto2 = x => Number.isFinite(x) && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
  const f = x => { const t = P.formatear(x, 2); return Math.abs(x) < 10000 ? t.replace(/\s/g, '') : t; };
  // Soles con dos decimales si tienen céntimos (S/ 12,50); porcentajes con dos decimales si son exactos, si no con uno.
  const sol = x => { if (entero(x)) return 'S/ ' + f(Math.round(x)); const t = (Math.round(x * 100) / 100).toFixed(2).replace('.', ','); return 'S/ ' + (Math.abs(x) >= 10000 ? t.replace(/\B(?=(\d{3})+,)/g, ' ') : t); };
  const pc = x => (exacto2(x) ? f(x) : P.formatear(x, 1)) + ' %';
  const cuenta = (u, u1) => x => f(x) + ' ' + (x === 1 && u1 ? u1 : u);
  const area = x => (Math.abs(x - 100) < 1e-9 ? 'No cambia' : x > 100 ? `Aumenta ${pc(x - 100)}` : `Disminuye ${pc(100 - x)}`);
  const e = (id, valor, explica) => ({ id, valor, explica, respaldo: RESPALDO[id] || 'hipotesis' });
  const v = P.v;

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    pct: 'p % de B = p/100 × B.',
    base: 'Si A es el p % de B, entonces B = A ÷ (p/100).',
    resto: 'Lo que queda tras quitar el p % es el (100 − p) %.',
    var: 'variación = (ahora − antes) ÷ antes × 100.',
    fac: 'Subir p %: × (1 + p/100). Bajar p %: × (1 − p/100).',
    suc: 'Cambios sucesivos: los factores se multiplican.',
    area: 'Área del rectángulo = largo × ancho.',
    gan: 'ganancia = precio de venta − precio de costo.',
    reb: 'precio de venta = precio de lista × (1 − rebaja/100).',
    grupos: 'Porcentaje de dos grupos juntos = (parte 1 + parte 2) ÷ (base 1 + base 2) × 100.',
    tabla: 'En «qué porcentaje de los que…», la base son los que cumplen eso.',
    igv: 'IGV = 18 % del valor de venta.',
    tot: 'total con IGV = valor de venta × 1,18.',
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' }, a: { nombre: 'la base', color: 'o' }, b: { nombre: 'el factor', color: 'i' } };
  function cerrar(rng, o) {
    const texto = o.texto;
    o.correcta = Math.round(o.correcta * 1e9) / 1e9;   // 4290,000…01 → 4290
    const errores = o.errores.filter(z => z && Number.isFinite(z.valor) && z.valor > 0 && (!o.enteros || entero(z.valor)) && (o.max === undefined || z.valor <= o.max))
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

  // ---------- Idea 1: la base del porcentaje ----------
  const CTX_P = [
    { u: 'alumnos', u1: 'alumno', uno: (B, p) => `En una feria de ciencias participan ${B} alumnos, y el ${p} % presenta un proyecto de química.`, pideA: '¿Cuántos alumnos presentan un proyecto de química?',
      dos: (A, p) => `En una feria de ciencias, ${A} alumnos presentan un proyecto de química: el ${p} % de los que participan.`, pideB: '¿Cuántos alumnos participan en la feria?' },
    { u: 'plantones', u1: 'plantón', uno: (B, p) => `En un vivero hay ${B} plantones de queñua, y el ${p} % ya está listo para sembrar.`, pideA: '¿Cuántos plantones están listos?',
      dos: (A, p) => `En un vivero, ${A} plantones de queñua están listos para sembrar: el ${p} % de los que hay.`, pideB: '¿Cuántos plantones hay en el vivero?' },
    { u: 'pasajeros', u1: 'pasajero', uno: (B, p) => `Un tren lleva ${B} pasajeros, y el ${p} % baja en la primera estación.`, pideA: '¿Cuántos pasajeros bajan en la primera estación?',
      dos: (A, p) => `En la primera estación bajan ${A} pasajeros de un tren: el ${p} % de los que iban.`, pideB: '¿Cuántos pasajeros iban en el tren?' },
  ];
  function tParte(rng) {
    const cx = rng.elegir(CTX_P), B = rng.elegir([120, 150, 160, 200, 240, 250, 300, 360, 400, 450, 500, 600, 800]), p = rng.elegir([5, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80]), A = B * p / 100;
    if (!entero(A) || A === p) return null;
    return cerrar(rng, { datos: { tipo: 'parte', B, p }, datos_: [D.pct], correcta: A, texto: cuenta(cx.u, cx.u1), enteros: true,
      errores: [e('AT-CUAL', B - A, t => `${B} − ${A} da ${t}: es el resto, lo que no está en el ${p} %.`),
        e('PC-POR', B / p, t => `${B} ÷ ${p} da ${t}: el ${p} % no es «dividir entre ${p}». Son ${p} centésimos de ${B}.`),
        e('PC-CIEN', p, t => `${t} sería el ${p} % solo si la base fuera 100. Aquí la base es ${B}.`),
        e('PC-POR', B * p / 10, t => `${B} × ${p} ÷ 10 da ${t}: el porcentaje es por cada cien; se divide entre 100.`)],
      enunciado: [cx.uno(B, p)], pregunta: [cx.pideA],
      solucion: [['La base es ', v('a', B), '.'], [`${p}/100 × ${B} = ${A}.`]] });
  }
  function tBase(rng) {
    const cx = rng.elegir(CTX_P), A = rng.elegir([12, 18, 24, 27, 30, 36, 42, 45, 48, 54, 60, 72, 90]), p = rng.elegir([5, 15, 20, 25, 30, 36, 40, 45, 60, 75]), B = A * 100 / p;
    if (!entero(B) || B > 2000) return null;
    return cerrar(rng, { datos: { tipo: 'base', A, p }, datos_: [D.base], correcta: B, texto: cuenta(cx.u, cx.u1), enteros: true,
      errores: [e('PC-BASE', A * p / 100, t => `El ${p} % de ${A} da ${t}: así ${A} sería la base. ${A} es la parte.`),
        e('PC-POR', A * p, t => `${A} × ${p} da ${t}: falta dividir entre 100.`),
        e('PC-RESTO', A * 100 / (100 - p), t => `${A} ÷ ${f((100 - p) / 100)} da ${t}: ${A} es el ${p} %, no el ${100 - p} %.`),
        e('PC-SUMA', A + A * p / 100, t => `Sumarle a ${A} su ${p} % da ${t}: trata ${A} como la base.`)],
      enunciado: [cx.dos(A, p)], pregunta: [cx.pideB],
      solucion: [[`${A} es el ${p} % de la base: `, v('a', 'B'), ` × ${p}/100 = ${A}.`], [`B = ${A} ÷ ${f(p / 100)} = ${B}.`]] });
  }
  function tResto(rng) {
    const B = rng.elegir([400, 500, 600, 800, 1000, 1200, 1500, 2000]), p1 = rng.elegir([10, 20, 25, 30, 40]), p2 = rng.elegir([10, 20, 25, 40, 50]);
    const Q1 = B * (100 - p1) / 100, G2 = Q1 * p2 / 100, Q = Q1 - G2;
    if (p1 === p2 || !entero(Q1) || !entero(G2)) return null;
    return cerrar(rng, { datos: { tipo: 'resto', B, p1, p2 }, datos_: [D.pct, D.resto], correcta: Q, texto: sol,
      errores: [e('PC-BASE', B * (100 - p1 - p2) / 100, t => `Quitar ${p1} % + ${p2} % de ${sol(B)} da ${t}, pero el ${p2} % se toma de lo que quedó, no de ${sol(B)}.`),
        e('AT-CUAL', Q1, t => `Tras la matrícula quedan ${t}, bien hallado. Falta quitar los útiles.`),
        e('AT-CUAL', G2, t => `${t} es lo que se gasta en útiles. Piden lo que queda.`),
        e('AT-CUAL', B - Q, t => `${t} es lo que se gastó en total. Piden lo que queda.`)],
      enunciado: [`La familia de Carla ahorró ${sol(B)} para el colegio. Gasta el ${p1} % en la matrícula y el ${p2} % de lo que le queda en útiles.`], pregunta: ['¿Cuánto dinero le queda?'],
      solucion: [[`Tras la matrícula: ${f(B)} × ${f(1 - p1 / 100)} = ${f(Q1)}.`], [`Tras los útiles: ${f(Q1)} × ${f(1 - p2 / 100)} = ${f(Q)}.`]] });
  }

  // ---------- Idea 2: aumentos, descuentos y variación ----------
  // Cada cosa con precios creíbles (auditoría, 3 dic: un balón de vóley de S/ 8 o un kilo de quinua de S/ 200 no lo son).
  const COSAS_V = [['El pasaje de bus a Cusco', [40, 50, 60, 80, 100, 120]], ['El kilo de quinua', [8, 10, 12, 16, 20]],
    ['La entrada al museo', [10, 12, 16, 20, 25, 40]], ['El balón de vóley', [40, 50, 60, 80, 100, 120]], ['La caja de témperas', [8, 10, 12, 16, 20, 25]]];
  function tVariacion(rng) {
    const [cosa, vals] = rng.elegir(COSAS_V), P0 = rng.elegir(vals), c = rng.elegir([5, 10, 15, 20, 25, 30, 40, 50, -10, -20, -25, -30, -40, -50]), P1 = P0 * (1 + c / 100);
    if (!exacto2(P1) || Math.abs(P1 - P0) === Math.abs(c)) return null;
    const d = Math.abs(P1 - P0), sube = c > 0;
    return cerrar(rng, { datos: { tipo: 'variacion', P0, P1 }, datos_: [D.var], correcta: Math.abs(c), texto: pc,
      errores: [e('AR3', d / P1 * 100, t => `Dividir la diferencia entre ${sol(P1)}, el precio de ahora, da ${t}. La base es el precio de antes.`),
        e('PC-SOLES', d, t => `${sube ? 'Subió' : 'Bajó'} ${sol(d)}, pero eso son soles: ${t} sería si antes costara S/ 100.`),
        e('AR4', P1 / P0 * 100, t => `${f(P1)} ÷ ${f(P0)} × 100 da ${t}: es lo que cuesta ahora comparado con antes, no cuánto cambió.`)],
      enunciado: [`${cosa} costaba ${sol(P0)} y ahora cuesta ${sol(P1)}.`], pregunta: [`¿En qué porcentaje ${sube ? 'subió' : 'bajó'} su precio?`],
      solucion: [[`Cambió ${sol(d)} sobre `, v('a', sol(P0)), '.'], [`${f(d)} ÷ ${f(P0)} × 100 = ${f(Math.abs(c))}.`]] });
  }
  function tAntes(rng) {
    const [cosa, vals] = rng.elegir(COSAS_V), P0 = rng.elegir(vals), c = rng.elegir([10, 20, 25, 30, 40, 50, -10, -20, -25, -40, -50]), P1 = P0 * (1 + c / 100);
    if (!exacto2(P1)) return null;
    const sube = c > 0, low = cosa.charAt(0).toLowerCase() + cosa.slice(1);
    return cerrar(rng, { datos: { tipo: 'antes', P1, c }, datos_: [D.fac], correcta: P0, texto: sol,
      errores: [e('AR5', P1 * (1 - c / 100), t => `${sube ? 'Quitar' : 'Sumar'} el ${Math.abs(c)} % de ${sol(P1)} da ${t}: ese ${Math.abs(c)} % se tomó del precio de antes.`),
        e('AR5', P1 * (1 + c / 100), t => `${sube ? 'Subir' : 'Bajar'} otra vez ${sol(P1)} da ${t}: aplica el cambio dos veces.`),
        e('PC-SOLES', P1 - c, t => `${sube ? 'Restar' : 'Sumar'} ${Math.abs(c)} soles da ${t}: el ${Math.abs(c)} % no son ${Math.abs(c)} soles.`)],
      enunciado: [`Después de ${sube ? 'subir' : 'bajar'} ${Math.abs(c)} %, ${low} cuesta ${sol(P1)}.`], pregunta: ['¿Cuánto costaba antes?'],
      solucion: [[`Antes × `, v('b', f(1 + c / 100)), ` = ${f(P1)}.`], [`Antes = ${f(P1)} ÷ ${f(1 + c / 100)} = ${f(P0)}.`]] });
  }
  const PARES = [['Ana', 'Beto', 'gana', 'su sueldo es'], ['La casa de Rosa', 'la de Luis', 'mide', 'tiene un terreno de']];
  function tAlReves(rng) {
    const b = rng.elegir([1200, 1500, 1600, 2000, 2400, 2500]), c = rng.elegir([10, 20, 25, 40, 50, 60, 75]), a = b * (1 + c / 100);
    if (!entero(a)) return null;
    return cerrar(rng, { datos: { tipo: 'al-reves', a, b }, datos_: [D.var], correcta: c, texto: pc, max: 300,
      errores: [e('AR3', (a - b) / a * 100, t => `Dividir la diferencia entre ${sol(a)} da ${t}: eso es cuánto menos gana Beto. La base es el sueldo de Beto.`),
        e('AR4', a / b * 100, t => `${f(a)} ÷ ${f(b)} × 100 da ${t}: es el sueldo de Ana comparado con el de Beto, no cuánto más.`),
        e('PC-SOLES', a - b, t => `La diferencia es ${sol(a - b)}, pero en soles: ${t} sería si Beto ganara S/ 100.`)],
      enunciado: [`Ana gana ${sol(a)} al mes y Beto, ${sol(b)}.`], pregunta: ['¿Qué porcentaje más que Beto gana Ana?'],
      solucion: [[`La base es lo de Beto: `, v('a', sol(b)), '.'], [`(${f(a)} − ${f(b)}) ÷ ${f(b)} × 100 = ${f(c)}.`]] });
  }

  // ---------- Idea 3: cambios sucesivos ----------
  const cambio = c => (c > 0 ? `sube ${c} %` : `baja ${-c} %`);
  function tFinal(rng) {
    const P0 = rng.elegir([1200, 1500, 1600, 2000, 2400, 2500, 3000]), c1 = rng.elegir([10, 20, 25, 30, 40, 50, -10, -20, -25, -40]), c2 = rng.elegir([10, 20, 25, 30, 50, -10, -20, -25, -30, -50]);
    const P1 = P0 * (1 + c1 / 100), P2 = P1 * (1 + c2 / 100);
    if (c1 + c2 === 0 || !exacto2(P2) || c1 === c2) return null;
    return cerrar(rng, { datos: { tipo: 'final', P0, c1, c2 }, datos_: [D.fac, D.suc], correcta: P2, texto: sol,
      errores: [e('AR1', P0 * (1 + (c1 + c2) / 100), t => `Juntar los cambios en uno de ${c1 + c2 > 0 ? '+' : '−'}${Math.abs(c1 + c2)} % da ${t}: el segundo se toma del precio que dejó el primero.`),
        e('AT-CUAL', P1, t => `${t} es el precio tras el primer cambio. Falta el segundo.`),
        e('AT-CUAL', P0 * (1 + c2 / 100), t => `Aplicar solo el segundo cambio a ${sol(P0)} da ${t}. Falta el primero.`)],
      enunciado: [`Una laptop cuesta ${sol(P0)}. Primero su precio ${cambio(c1)} y después ${cambio(c2)}.`], pregunta: ['¿Cuánto cuesta al final?'],
      solucion: [['Los factores se multiplican: ', v('b', f(1 + c1 / 100)), ' × ', v('b', f(1 + c2 / 100)), '.'], [`${f(P0)} × ${f(1 + c1 / 100)} × ${f(1 + c2 / 100)} = ${f(P2)}.`]] });
  }
  function tUnico(rng) {
    const d1 = rng.elegir([10, 15, 20, 25, 30, 40, 50]), d2 = rng.elegir([10, 15, 20, 25, 30, 40, 50]), paga = (100 - d1) * (100 - d2) / 100, u = 100 - paga;
    if (!exacto2(u)) return null;
    return cerrar(rng, { datos: { tipo: 'unico', d1, d2 }, datos_: [D.suc], correcta: u, texto: pc, max: 100,
      errores: [e('AR1', d1 + d2, t => `${d1} + ${d2} da ${t}: el segundo descuento se toma de lo que quedó, que es menos.`),
        e('AR4', paga, t => `Multiplicar los factores está bien: se paga el ${t}. El descuento es lo que falta para el 100 %.`),
        e('PC-INCR', d1 * d2 / 100, t => `El ${d2} % del ${d1} % da ${t}: es solo lo que se cruza entre los dos descuentos.`)],
      enunciado: [`Una ferretería hace un descuento de ${d1} % y, sobre ese precio, otro de ${d2} %.`], pregunta: ['¿A qué descuento único equivalen?'],
      solucion: [['Se paga ', v('b', f(1 - d1 / 100)), ' × ', v('b', f(1 - d2 / 100)), ` = ${f(paga / 100)} del precio.`], [`Descuento único: 100 % − ${f(paga)} % = ${f(u)} %.`]] });
  }
  function tArea(rng) {
    const a = rng.elegir([10, 20, 25, 30, 40, 50]), b = rng.elegir([10, 20, 25, 30, 40, 50]), sube = rng.entero(0, 1) === 1;
    const ca = sube ? a : -a, cb = sube ? -b : b, ar = (100 + ca) * (100 + cb) / 100;
    if (a === b || Math.abs(ar - 100) < 1e-9 || !exacto2(ar)) return null;
    const cambioL = c => (c > 0 ? `aumenta ${c} %` : `disminuye ${-c} %`);
    return cerrar(rng, { datos: { tipo: 'area', ca, cb }, datos_: [D.area, D.fac], correcta: ar, texto: area,
      errores: [e('AR1', 100 + ca + cb, t => `Sumar los dos cambios da «${t}», pero los factores se multiplican.`),
        e('AR2', 100, t => `«${t}» supone que subir y bajar se compensan; el área es el producto de los factores, y no da 1.`),
        e('AR4', ar < 100 ? 100 - ar : 100 + ar, t => `«${t}»: el área nueva es el ${pc(ar)} de la de antes; ese número es ${ar < 100 ? 'lo que queda, no lo que disminuye' : 'el área entera, no lo que aumenta'}.`)],
      enunciado: [`El largo de una cancha rectangular ${cambioL(ca)} y su ancho ${cambioL(cb)}.`], pregunta: ['¿Qué pasa con su área?'],
      solucion: [['Área nueva: ', v('b', f(1 + ca / 100)), ' × ', v('b', f(1 + cb / 100)), ` = ${f(ar / 100)} del área de antes.`], [`${f(ar)} % − 100 % = ${ar > 100 ? '+' : '−'}${f(Math.abs(ar - 100))} %.`]] });
  }

  // ---------- Idea 4: costo, venta y ganancia ----------
  const COSAS_G = [['una chompa', 'la'], ['un par de zapatillas', 'lo'], ['una mochila', 'la'], ['un reloj', 'lo']];
  function tGanancia(rng) {
    const [cosa, pr] = rng.elegir(COSAS_G), Pc = rng.elegir([40, 60, 80, 100, 120, 150, 200, 250, 300, 400]), g = rng.elegir([10, 20, 25, 30, 40, 50, 60, 75]), Pv = Pc * (1 + g / 100);
    const sobre = rng.entero(0, 1) ? 'costo' : 'venta', G = Pv - Pc, r = G / (sobre === 'costo' ? Pc : Pv) * 100, otra = G / (sobre === 'costo' ? Pv : Pc) * 100;
    if (!entero(Pv) || !exacto2(r)) return null;
    return cerrar(rng, { datos: { tipo: 'ganancia', Pc, Pv, sobre }, datos_: [D.gan], correcta: r, texto: pc,
      errores: [e('AR3', otra, t => `Dividir la ganancia entre ${sol(sobre === 'costo' ? Pv : Pc)} da ${t}: piden el porcentaje del precio de ${sobre}.`),
        e('AR4', Pv / Pc * 100, t => `${f(Pv)} ÷ ${f(Pc)} × 100 da ${t}: compara los precios, no la ganancia.`),
        e('PC-SOLES', G, t => `La ganancia es ${sol(G)}, pero en soles: ${t} sería con una base de S/ 100.`)],
      enunciado: [`Una tienda compró ${cosa} a ${sol(Pc)} y ${pr} vendió a ${sol(Pv)}.`], pregunta: [`¿Qué porcentaje del precio de ${sobre} es la ganancia?`],
      solucion: [[`Ganancia: ${f(Pv)} − ${f(Pc)} = ${f(G)}.`], [`${f(G)} ÷ `, v('a', f(sobre === 'costo' ? Pc : Pv)), ` × 100 = ${f(r)}.`]] });
  }
  function tLista(rng) {
    const [cosa] = rng.elegir(COSAS_G), Pc = rng.elegir([60, 80, 100, 120, 150, 160, 200, 240, 300]), g = rng.elegir([10, 20, 25, 30, 40, 50]), d = rng.elegir([10, 20, 25, 40]);
    const Pv = Pc * (1 + g / 100), PL = Pv / (1 - d / 100);
    if (!exacto2(Pv) || !exacto2(PL)) return null;
    return cerrar(rng, { datos: { tipo: 'lista', Pc, g, d }, datos_: [D.gan, D.reb], correcta: PL, texto: sol,
      errores: [e('AR3', Pc / (1 - g / 100) / (1 - d / 100), t => `Tomar la ganancia sobre la venta da ${t}: el ${g} % es del costo, ${sol(Pc)}.`),
        e('AR5', Pv * (1 + d / 100), t => `Subirle ${d} % a ${sol(Pv)} da ${t}: la rebaja se toma del precio de lista, que es mayor. Se divide entre ${f(1 - d / 100)}.`),
        e('AR1', Pc * (1 + (g + d) / 100), t => `Sumar ${g} % + ${d} % al costo da ${t}: los dos porcentajes tienen bases distintas.`),
        e('AT-CUAL', Pv, t => `${t} es el precio de venta, bien hallado. Falta el precio de lista.`)],
      enunciado: [`Una tienda compra ${cosa} a ${sol(Pc)}. Quiere ganar el ${g} % del costo aunque haga una rebaja del ${d} % sobre el precio de lista.`], pregunta: ['¿Qué precio de lista debe poner?'],
      solucion: [[`Venta: ${f(Pc)} × ${f(1 + g / 100)} = ${f(Pv)}.`], ['Lista: ', `${f(Pv)} ÷ `, v('b', f(1 - d / 100)), ` = ${f(PL)}.`]] });
  }
  const CTX_U = [['mangos', 'cada uno', 'malogrados', 'cada mango bueno'], ['macetas', 'cada una', 'rotas', 'cada maceta buena'], ['libros', 'cada uno', 'mojados', 'cada libro bueno']];
  function tUnidad(rng) {
    const [cosa, cada, malos, cadaBueno] = rng.elegir(CTX_U), n = rng.elegir([40, 50, 60, 80, 100]), c = rng.elegir([2, 3, 4, 5, 6, 8, 10]), ee = rng.elegir([20, 30, 40, 50, 60, 80]);
    const k = rng.elegir([4, 5, 8, 10, 20]), g = rng.elegir([10, 20, 25, 30, 50]), total = n * c + ee, precio = total * (1 + g / 100) / (n - k);
    if (k >= n / 2 || !exacto2(precio)) return null;
    return cerrar(rng, { datos: { tipo: 'unidad', n, c, e: ee, k, g }, datos_: [D.gan], correcta: precio, texto: sol,
      errores: [e('PC-TOTAL', total * (1 + g / 100) / n, t => `Repartir entre los ${n} da ${t}: los ${malos} no se venden.`),
        e('AT-CUAL', n * c * (1 + g / 100) / (n - k), t => `Sin el transporte da ${t}: también es parte del costo.`),
        e('AT-CUAL', c * (1 + g / 100), t => `Ganar el ${g} % sobre ${sol(c)} da ${t}, pero no cubre el transporte ni los ${malos}.`),
        e('AR3', total / (1 - g / 100) / (n - k), t => `Tomar la ganancia sobre la venta da ${t}: el ${g} % es del costo total, ${sol(total)}.`)],
      enunciado: [`Un comerciante compra ${n} ${cosa} a ${sol(c)} ${cada} y paga ${sol(ee)} de transporte. Llegan ${k} ${malos}.`], pregunta: [`¿A cuánto debe vender ${cadaBueno} para ganar el ${g} % del costo total?`],
      solucion: [[`Costo total: ${n} × ${f(c)} + ${f(ee)} = `, v('a', f(total)), '.'], [`Con ganancia: ${f(total)} × ${f(1 + g / 100)} = ${f(total * (1 + g / 100))}.`], [`Entre los ${n - k} buenos: ${f(precio)}.`]] });
  }

  // ---------- Idea 5: porcentaje de grupos ----------
  function tGlobal(rng) {
    const n1 = rng.elegir([20, 40, 50, 60, 80, 100, 150, 200]), n2 = rng.elegir([20, 40, 50, 60, 80, 100, 150, 200, 300]), p1 = rng.elegir([10, 20, 25, 30, 40, 50, 60, 80]), p2 = rng.elegir([10, 20, 25, 30, 40, 50, 60, 80]);
    const a1 = n1 * p1 / 100, a2 = n2 * p2 / 100, p = (a1 + a2) / (n1 + n2) * 100;
    if (n1 === n2 || p1 === p2 || !entero(a1) || !entero(a2) || !exacto2(p)) return null;
    return cerrar(rng, { datos: { tipo: 'global', n1, p1, n2, p2 }, datos_: [D.grupos], correcta: p, texto: pc, max: 100,
      errores: [e('PC-PROM', (p1 + p2) / 2, t => `Promediar ${p1} % y ${p2} % da ${t}: vale solo si los dos turnos tienen el mismo tamaño.`),
        e('PC-SUMG', p1 + p2, t => `${p1} % + ${p2} % da ${t}: cada porcentaje tiene su base; no se suman.`),
        e('PC-SOLES', a1 + a2, t => `${a1} + ${a2} alumnos, bien contados, pero no son ${t}: falta dividir entre ${n1 + n2}.`),
        e('PC-UNO', n1 > n2 ? p1 : p2, t => `${t} es solo el del turno más grande.`)],
      enunciado: [`Un colegio tiene ${n1} alumnos en el turno mañana y ${n2} en el turno tarde. Participa en el coro el ${p1} % de la mañana y el ${p2} % de la tarde.`], pregunta: ['¿Qué porcentaje de todo el colegio participa en el coro?'],
      solucion: [[`En el coro: ${a1} + ${a2} = ${a1 + a2}.`], [`${a1 + a2} ÷ `, v('a', n1 + n2), ` × 100 = ${f(p)}.`]] });
  }
  const FILAS = ['varones', 'mujeres'], COLS = ['aprobaron', 'desaprobaron'];
  function tTabla(rng) {
    const m = [[rng.entero(3, 30), rng.entero(3, 30)], [rng.entero(3, 30), rng.entero(3, 30)]], f0 = rng.entero(0, 1), c = rng.entero(0, 1);
    const col = m[0][c] + m[1][c], fila = m[f0][0] + m[f0][1], tot = m[0][0] + m[0][1] + m[1][0] + m[1][1], vv = m[f0][c], r = vv / col * 100;
    if (!exacto2(r) || col === fila) return null;
    return cerrar(rng, { datos: { tipo: 'tabla', m, f: f0, c }, datos_: [D.tabla], correcta: r, texto: pc, max: 100,
      errores: [e('PC-BASE', vv / fila * 100, t => `${vv} ÷ ${fila} × 100 da ${t}: esa base son los ${FILAS[f0]}. La base son los que ${COLS[c]}: ${col}.`),
        e('PC-BASE', vv / tot * 100, t => `${vv} ÷ ${tot} × 100 da ${t}: esa base es todo el taller.`),
        e('AT-CUAL', col / tot * 100, t => `${col} ÷ ${tot} × 100 da ${t}: es cuánto pesan los que ${COLS[c]} en todo el taller.`)],
      enunciado: [`En un taller de robótica, ${m[0][0]} varones aprobaron y ${m[0][1]} desaprobaron; ${m[1][0]} mujeres aprobaron y ${m[1][1]} desaprobaron.`],
      pregunta: [`¿Qué porcentaje de los que ${COLS[c]} son ${FILAS[f0]}?`],
      solucion: [[`Los que ${COLS[c]}: ${m[0][c]} + ${m[1][c]} = `, v('a', col), '.'], [`${vv} ÷ ${col} × 100 = ${f(r)}.`]] });
  }
  function tTamano(rng) {
    const n1 = rng.elegir([20, 30, 40, 60, 80, 100, 120]), p1 = rng.elegir([10, 20, 25, 30, 40]), p2 = rng.elegir([40, 50, 60, 70, 75, 80]), pg = rng.elegir([15, 20, 25, 30, 35, 40, 45, 50, 60, 70]);
    if (!(p1 < pg && pg < p2)) return null;
    const n2 = n1 * (pg - p1) / (p2 - pg);
    if (!entero(n2) || n2 < 5 || n2 === n1 || !entero(n2 * p2 / 100) || !entero(n1 * p1 / 100)) return null;
    return cerrar(rng, { datos: { tipo: 'tamano', n1, p1, p2, pg }, datos_: [D.grupos], correcta: n2, texto: cuenta('alumnos', 'alumno'), enteros: true,
      errores: [e('PC-PROM', n1, t => `Con ${t}, los dos grupos serían iguales y el ${pg} % sería el promedio de ${p1} % y ${p2} %; no lo es.`),
        e('PC-BASE', n1 * (p2 - pg) / (pg - p1), t => `Comparar las distancias al ${pg} % está bien, pero invertidas dan ${t}: el grupo más lejos del ${pg} % es el más chico.`),
        e('AT-CUAL', n1 + n2, t => `${t} son los dos grupos juntos; piden solo el de la tarde.`),
        e('AT-CUAL', n2 * p2 / 100, t => `${t} son los de la tarde que van; piden cuántos alumnos hay.`)],
      enunciado: [`En el turno mañana de una academia hay ${n1} alumnos, y el ${p1} % va a un simulacro. En el turno tarde va el ${p2} %. De los dos turnos juntos va el ${pg} %.`], pregunta: ['¿Cuántos alumnos hay en el turno tarde?'],
      solucion: [[`Con T alumnos en la tarde: ${f(p1 / 100)} × ${n1} + ${f(p2 / 100)} × T = ${f(pg / 100)} × (${n1} + T).`], [`${f(n1 * p1 / 100)} + ${f(p2 / 100)}T = ${f(n1 * pg / 100)} + ${f(pg / 100)}T, y T = ${n2}.`]] });
  }

  // ---------- Idea 6: el IGV ----------
  const COSAS_I = [['una impresora', [300, 350, 400, 450, 500, 600, 800]], ['unos audífonos', [50, 100, 150, 200, 250]],
    ['una bicicleta', [400, 450, 500, 600, 800]], ['un horno', [200, 250, 300, 350, 400, 500, 600]]];
  function tTotal(rng) {
    const [cosa, vals] = rng.elegir(COSAS_I), V = rng.elegir(vals), T = V * 1.18;
    return cerrar(rng, { datos: { tipo: 'total', V }, datos_: [D.igv], correcta: T, texto: sol,
      errores: [e('PC-IGVT', V / 0.82, t => `${f(V)} ÷ 0,82 da ${t}: así el 18 % saldría del total. Se multiplica por 1,18.`),
        e('PC-CIEN', V + 18, t => `Sumar 18 soles da ${t}: el 18 % es 18 de cada 100 del valor.`),
        e('AT-CUAL', 0.18 * V, t => `${t} es el IGV, bien hallado. Falta sumarlo al valor.`),
        e('AR5', 0.82 * V, t => `Restar el 18 % da ${t}: el IGV se suma.`)].filter((z, i) => i > 0 || vals.indexOf(V) % 2 === 0),
      enunciado: [`El valor de venta de ${cosa} es ${sol(V)}.`], pregunta: ['¿Cuánto es el total de la boleta, con el IGV del 18 %?'],
      solucion: [['Total: ', v('a', f(V)), ' × ', v('b', '1,18'), ` = ${f(T)}.`]] });
  }
  function tIgv(rng) {
    const V = rng.elegir([50, 100, 150, 200, 250, 300, 400, 500, 600, 750, 1000]), T = V * 1.18, I = T - V;
    return cerrar(rng, { datos: { tipo: 'igv', T: Math.round(T * 100) / 100 }, datos_: [D.igv, D.tot], correcta: Math.round(I * 100) / 100, texto: sol,
      errores: [e('AR5', 0.18 * 0.82 * T, t => `Quitar el 18 % a ${sol(T)} y tomar el 18 % de eso da ${t}: el valor se halla dividiendo entre 1,18.`),
        e('PC-IGVT', 0.18 * T, t => `El 18 % de ${sol(T)} da ${t}: el 18 % se toma del valor sin IGV.`),
        e('AT-CUAL', V, t => `${t} es el valor de venta. El IGV es lo que falta para el total.`),
        e('PC-CIEN', T - 18, t => `Restar 18 soles da ${t}: el 18 % no son 18 soles.`)].filter((z, i) => i > 0 || (V / 50) % 2 < 1),
      enunciado: [`La boleta de una compra tiene un total de ${sol(T)}, con el IGV del 18 % incluido.`], pregunta: ['¿Cuánto es el IGV?'],
      solucion: [['Valor: ', `${f(T)} ÷ `, v('b', '1,18'), ' = ', v('a', f(V)), '.'], [`IGV: ${f(T)} − ${f(V)} = ${f(I)}.`]] });
  }
  function tListaIgv(rng) {
    const V = rng.elegir([100, 150, 200, 250, 300, 400, 500, 600]), d = rng.elegir([10, 20, 25, 40, 50]), T = V * 1.18, PL = T / (1 - d / 100);
    if (!exacto2(PL)) return null;
    const PLr = Math.round(PL * 100) / 100, I = T - V;
    return cerrar(rng, { datos: { tipo: 'lista-igv', PL: PLr, d }, datos_: [D.igv, D.reb], correcta: Math.round(I * 100) / 100, texto: sol,
      errores: [e('AR5', 0.18 * 0.82 * T, t => `Quitar el 18 % a ${sol(T)} y tomar el 18 % de eso da ${t}: el valor se halla dividiendo entre 1,18.`),
        e('PC-IGVT', 0.18 * T, t => `Rebajar a ${sol(T)} está bien, pero el 18 % de ese total da ${t}: el 18 % se toma del valor.`),
        e('AT-CUAL', PL - PL / 1.18, t => `${t} es el IGV del precio de lista, sin la rebaja.`),
        e('AT-CUAL', V, t => `${t} es el valor de venta con la rebaja. El IGV es lo que falta para el total.`)],
      enunciado: [`Un horno tiene un precio de lista de ${sol(PLr)}, con el IGV del 18 % incluido, y una rebaja del ${d} %.`], pregunta: ['¿Cuánto IGV se paga?'],
      solucion: [[`Con la rebaja: ${f(PLr)} × ${f(1 - d / 100)} = ${f(T)}.`], ['Valor: ', `${f(T)} ÷ `, v('b', '1,18'), ' = ', v('a', f(V)), '.'], [`IGV: ${f(T)} − ${f(V)} = ${f(I)}.`]] });
  }

  const CONSTR = {
    parte: tParte, base: tBase, resto: tResto,
    variacion: tVariacion, antes: tAntes, 'al-reves': tAlReves,
    final: tFinal, unico: tUnico, area: tArea,
    ganancia: tGanancia, lista: tLista, unidad: tUnidad,
    global: tGlobal, tabla: tTabla, tamano: tTamano,
    total: tTotal, igv: tIgv, 'lista-igv': tListaIgv,
  };
  const TIPOS_POR_IDEA = {
    base: ['parte', 'base', 'resto'],
    variacion: ['variacion', 'antes', 'al-reves'],
    sucesivos: ['final', 'unico', 'area'],
    'costo-venta': ['ganancia', 'lista', 'unidad'],
    grupos: ['global', 'tabla', 'tamano'],
    igv: ['total', 'igv', 'lista-igv'],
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
    const r2 = x => Math.round(x * 100) / 100;
    switch (d.tipo) {
      case 'parte': return d.B * d.p / 100;
      case 'base': return d.A * 100 / d.p;
      case 'resto': return d.B * (1 - d.p1 / 100) * (1 - d.p2 / 100);
      case 'variacion': return Math.abs(d.P1 - d.P0) / d.P0 * 100;
      case 'antes': return d.P1 / (1 + d.c / 100);
      case 'al-reves': return (d.a - d.b) / d.b * 100;
      case 'final': return d.P0 * (1 + d.c1 / 100) * (1 + d.c2 / 100);
      case 'unico': return 100 - (100 - d.d1) * (100 - d.d2) / 100;
      case 'area': return (100 + d.ca) * (100 + d.cb) / 100;
      case 'ganancia': return (d.Pv - d.Pc) / (d.sobre === 'costo' ? d.Pc : d.Pv) * 100;
      case 'lista': return d.Pc * (1 + d.g / 100) / (1 - d.d / 100);
      case 'unidad': return (d.n * d.c + d.e) * (1 + d.g / 100) / (d.n - d.k);
      case 'global': return (d.n1 * d.p1 + d.n2 * d.p2) / (d.n1 + d.n2);
      case 'tabla': return d.m[d.f][d.c] / (d.m[0][d.c] + d.m[1][d.c]) * 100;
      case 'tamano': return d.n1 * (d.pg - d.p1) / (d.p2 - d.pg);
      case 'total': return d.V * 1.18;
      case 'igv': return r2(d.T - d.T / 1.18);
      case 'lista-igv': { const T = d.PL * (1 - d.d / 100); return r2(T - T / 1.18); }
    }
    return null;
  }

  const calc = { resolver };
  return { id: ID, titulo: 'Tanto por ciento: base, variación, cambios sucesivos, comercio, grupos e IGV', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
