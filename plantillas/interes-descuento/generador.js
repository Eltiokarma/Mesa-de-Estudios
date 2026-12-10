/*
 * Generador: interés y descuento, una práctica por idea (unidad aritmetica.interes-y-descuento, etapa 15; propuesta:
 * docs/etapa15/propuesta-aritmetica.md). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['interes-descuento']) y en Node. La escena vieja «interes» queda en «Más mesas del tema».
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   interes-simple      interes { C, r, per, m } · capital { M, r, t } · tiempo { C, M, r }
 *   simple-compuesto    monto { C, r, n } · capital-c { M, r, n } · diferencia { D, r }
 *   tasas               periodos { C, j, per, n } · tea { j, per } · nominal { C, M }
 *   descuento           actual { V, r, per, m } · tasa { V, A, m, pq } · letras { S, r3, t1, t2 }
 *   descuento-racional  actual-r { V, r, per, m } · comercial { Dr, r, per, m } · nominal-r { Dc, Dr }
 *   vencimiento-comun   dos { ls } · tres { ls } · cambio { V, rm, t1, t2 }
 * Sin idea, el tipo sale de todos (las semillas de casos.json fijan el tipo y la idea).
 *
 * Tasas creíbles del Perú (nota de la sesión, 10 dic): un ahorro o un depósito a plazo gana de 3 % a 8 % al año; las
 * tasas más altas (12 % a 36 % al año) son de préstamos, créditos o descuento de letras, y el texto lo dice así.
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Interés y descuento (10 dic)»): ID-LIN e
 * ID-INV, documentados (Pournara 2013); AR16, parcial; los demás ID-*, hipótesis. Cada explicación dice el valor de su
 * alternativa y empieza por lo que el alumno hizo bien. Los distractores se barajan y se eligen 3 o 4, para que la
 * correcta no quede siempre en medio (ni la mayor ni la menor de las alternativas, auditoría del 10 dic).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'interes-descuento';
  const UNIDAD = 'aritmetica.interes-y-descuento';
  const FUENTE = 'docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md';
  const RESPALDO = { 'ID-LIN': 'documentado', 'ID-INV': 'documentado', AR16: 'parcial' };
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const exacto2 = x => Number.isFinite(x) && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
  const r2 = x => Math.round(x * 100 + 1e-9) / 100;
  // Números con coma; hasta 9999 sin espacio, desde 10 000 con espacio de miles.
  const f = x => { const t = P.formatear(x, 2); return Math.abs(x) < 10000 ? t.replace(/\s/g, '') : t; };
  // Un factor con todos sus decimales (1,157625; 1,08243216), hasta ocho: los casos no piden más.
  const fx = x => String(+(+x).toFixed(8)).replace('.', ',');
  // Soles: entero sin decimales (S/ 2400); con céntimos, siempre dos (S/ 1102,50).
  const sol = x => { if (entero(x)) return 'S/ ' + f(Math.round(x)); const t = r2(x).toFixed(2).replace('.', ','); return 'S/ ' + (Math.abs(x) >= 10000 ? t.replace(/\B(?=(\d{3})+,)/g, ' ') : t); };
  // Porcentajes: con dos decimales si no son exactos (8,24 %), y así en todas las alternativas del problema.
  const pc = x => f(r2(x)) + ' %';
  const mesesT = k => (k === 1 ? '1 mes' : `${f(k)} meses`);
  const aniosT = k => (k === 1 ? '1 año' : `${f(k)} años`);
  const aniosMeses = t => { const a = Math.floor(t + 1e-9), m = Math.round((t - a) * 12); return m ? (a ? `${aniosT(a)} y ${mesesT(m)}` : mesesT(m)) : aniosT(a); };
  const e = (id, valor, explica) => ({ id, valor, explica, respaldo: RESPALDO[id] || 'hipotesis' });
  const v = P.v;
  const PER = {
    anual: { meses: 12, uno: 'año', un: 'un año', pl: 'años', cada: 'cada año' },
    semestral: { meses: 6, uno: 'semestre', un: 'un semestre', pl: 'semestres', cada: 'cada semestre' },
    cuatrimestral: { meses: 4, uno: 'cuatrimestre', un: 'un cuatrimestre', pl: 'cuatrimestres', cada: 'cada cuatrimestre' },
    trimestral: { meses: 3, uno: 'trimestre', un: 'un trimestre', pl: 'trimestres', cada: 'cada trimestre' },
    bimestral: { meses: 2, uno: 'bimestre', un: 'un bimestre', pl: 'bimestres', cada: 'cada bimestre' },
    mensual: { meses: 1, uno: 'mes', un: 'un mes', pl: 'meses', cada: 'cada mes' },
  };
  // Potencias que se dan en Datos: las del factor del caso (n = 2 y 3), no la que se usa sola.
  const potencias = (fa, ns) => 'Potencias: ' + ns.map(n => `${fx(fa)}${'⁰¹²³⁴⁵⁶'[n]} = ${fx(Math.pow(fa, n))}`).join('; ') + '.';

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    simple: 'Interés simple: I = C × r/100 × t, con t en la unidad de la tasa.',
    monto: 'Monto: M = C + I.',
    per: '1 año = 12 meses = 6 bimestres = 4 trimestres = 2 semestres.',
    factorS: 'Con interés simple: M = C × (1 + r/100 × t).',
    comp: 'Interés compuesto: M = C × (1 + r/100)ⁿ, con n periodos.',
    nom: 'Tasa de cada periodo = tasa nominal anual ÷ m, con m periodos en el año.',
    tea: 'Tasa efectiva anual: lo que crece en porcentaje un saldo en un año.',
    dc: 'Descuento comercial: D_c = V_n × r/100 × t, con t lo que falta para vencer.',
    va: 'Valor actual: V_a = V_n − D.',
    eq: 'Dos letras son equivalentes si hoy tienen el mismo valor actual.',
    var: 'Descuento racional: V_a = V_n ÷ (1 + r/100 × t); D_r = V_n − V_a.',
    rel: 'Con la misma tasa y el mismo plazo: D_c = D_r × (1 + r/100 × t).',
    dc0: 'Descuento comercial: D_c = V_n × r/100 × t.',
    vc: 'Vencimiento común: t = (V₁ × t₁ + V₂ × t₂ + …) ÷ (V₁ + V₂ + …).',
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' }, a: { nombre: 'el capital o el valor nominal', color: 'o' }, b: { nombre: 'la tasa y su factor', color: 'i' } };

  // Elige 3 o 4 distractores al azar entre los posibles (distintos de la correcta y entre sí, a 2 % o más de ella), para
  // que la correcta quede a veces arriba, a veces abajo y a veces en medio.
  function cerrar(rng, o) {
    const texto = o.texto;
    o.correcta = Math.round(o.correcta * 1e9) / 1e9;
    const ok = z => z && Number.isFinite(z.valor) && z.valor > 0 && (!o.max || z.valor <= o.max) && Math.abs(z.valor - o.correcta) >= 0.02 * Math.abs(o.correcta) && texto(z.valor) !== texto(o.correcta);
    const vistos = new Set(), unicos = [];
    for (const z of rng.barajar(o.errores.filter(ok))) { const t = texto(z.valor); if (!vistos.has(t)) { vistos.add(t); unicos.push(z); } }
    if (unicos.length < 3) return null;
    // Cuántos van debajo de la correcta: al azar entre los posibles, así la correcta cae en cualquier lugar.
    const abajo = unicos.filter(z => z.valor < o.correcta), arriba = unicos.filter(z => z.valor > o.correcta);
    const n = Math.min(unicos.length, rng.elegir([3, 3, 4])), posibles = [];
    for (let k = Math.max(0, n - arriba.length); k <= Math.min(n, abajo.length); k++) posibles.push(k);
    const kb = rng.elegir(posibles);
    const errores = abajo.slice(0, kb).concat(arriba.slice(0, n - kb)).map(z => ({ id: z.id, valor: z.valor, explicacion: z.explica(texto(z.valor)), respaldo: z.respaldo, fuente: z.respaldo === 'hipotesis' ? null : FUENTE }));
    const alternativas = P.armar({ correcta: o.correcta, errores, rng, texto });
    if (alternativas.length < 4) return null;
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos_.slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', texto(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: o.unidad || '' }, _datos: o.datos,
    };
  }

  // ---------- Idea 1: interés simple ----------
  // Ahorros de 3 % a 8 % al año; préstamos de 12 % a 30 % al año (o su parte del semestre, trimestre o mes).
  const TASAS_AH = { anual: [3, 4, 5, 6, 8], semestral: [2, 2.5, 3, 4], trimestral: [1, 1.5, 2] };
  const TASAS_PR = { anual: [12, 15, 18, 24], semestral: [6, 8, 9, 12], trimestral: [3, 4, 4.5, 6], mensual: [1, 1.5, 2, 2.5] };
  const CTX_I = [
    { ahorro: true, en: q => `Milagros deposita ${sol(q.C)} en una caja municipal de Puno, al ${f(q.r)} % ${q.per} de interés simple, y retira todo a los ${q.m} meses.`, pide: '¿Cuánto interés gana?' },
    { ahorro: true, en: q => `Una junta vecinal guarda ${sol(q.C)} en una cooperativa que paga el ${f(q.r)} % ${q.per} de interés simple. Los retira a los ${q.m} meses.`, pide: '¿Cuánto interés gana la junta?' },
    { ahorro: false, en: q => `Un agricultor de Ilave recibe un préstamo de ${sol(q.C)} al ${f(q.r)} % ${q.per} de interés simple y lo paga a los ${q.m} meses.`, pide: '¿Cuánto interés paga?' },
    { ahorro: false, en: q => `Una asociación de tejedoras presta ${sol(q.C)} a una socia al ${f(q.r)} % ${q.per} de interés simple, por ${q.m} meses.`, pide: '¿Cuánto interés cobra la asociación?' },
  ];
  function tInteres(rng) {
    const cx = rng.elegir(CTX_I), tabla = cx.ahorro ? TASAS_AH : TASAS_PR, per = rng.elegir(Object.keys(tabla)), P_ = PER[per].meses;
    const C = rng.elegir([1200, 1500, 2000, 2400, 3000, 3600, 4000, 5000, 6000, 8000]), r = rng.elegir(tabla[per]);
    const m = rng.elegir([2, 3, 4, 5, 8, 9, 10, 15, 18, 20].filter(x => x !== P_));
    const I = C * r / 100 * m / P_;
    if (m === P_ || !exacto2(I)) return null;
    const p = PER[per], tF = m % P_ === 0 ? `${m / P_} ${p.pl}` : `${m}/${P_} de ${p.uno}`;
    return cerrar(rng, { datos: { tipo: 'interes', C, r, per, m }, datos_: [D.simple, D.per], correcta: I, texto: sol,
      errores: [
        e('ID-CAP', C + I, t => `La cuenta del interés está bien, pero sumarle el capital da ${t}: eso es el monto. Piden solo el interés.`),
        P_ > 1 && e('ID-PER', C * r / 100 * m, t => `Multiplicar capital, tasa y tiempo está bien, pero con ${m} da ${t}: así serían ${m} ${p.pl}. La tasa es ${per}, y ${m} meses son ${tF}.`),
        e('ID-PER', C * r / 100, t => `El ${f(r)} % de ${f(C)} da ${t}: es el interés de ${p.un} entero. El dinero estuvo ${m} meses, que son ${tF}.`),
        P_ > 1 && e('ID-PER', C * r / 100 / P_, t => `Hallar el interés de un mes está bien: ${t}. Pero el dinero estuvo ${m} meses, no uno.`),
        P_ === 1 && e('ID-PER', C * r * 12 / 100 * m, t => `Pasar la tasa a anual, ${f(r * 12)} %, puede servir, pero usarla con ${m} meses da ${t}: con tasa anual, el tiempo va en años.`),
        P_ < 12 && e('ID-PER', C * r / 100 * m / 12, t => `Pasar ${m} meses a años está bien si la tasa es anual, y da ${t}. Pero aquí la tasa es ${per}: ${m} meses son ${tF}.`),
      ],
      enunciado: [cx.en({ C, r, per, m })], pregunta: [cx.pide],
      solucion: [['La tasa es ', v('b', `${f(r)} %`), ` ${per}: ${m} meses son ${tF}.`], [v('a', f(C)), ` × ${f(r)}/100 × ${m % P_ === 0 ? m / P_ : `${m}/${P_}`} = ${f(I)}.`]] });
  }
  const CTX_K = [
    { ahorro: true, en: q => `Después de ${aniosMeses(q.t)}, un depósito al ${f(q.r)} % anual de interés simple llegó a ${sol(q.M)}.`, pide: '¿Cuánto se depositó?' },
    { ahorro: true, en: q => `Una promoción ahorra con interés simple al ${f(q.r)} % anual, y a los ${aniosMeses(q.t)} tiene ${sol(q.M)}.`, pide: '¿Cuánto ahorró al inicio?' },
    { ahorro: false, en: q => `Un comerciante de Juliaca pagó ${sol(q.M)} por un préstamo al ${f(q.r)} % anual de interés simple, ${aniosMeses(q.t)} después de recibirlo.`, pide: '¿Cuánto le prestaron?' },
  ];
  function tCapital(rng) {
    const cx = rng.elegir(CTX_K), r = rng.elegir(cx.ahorro ? [4, 5, 6, 8] : [12, 15, 18, 20, 24]), t = rng.elegir([1.5, 2, 2.5, 3, 4, 5]);
    const C = rng.elegir([1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000]), x = r * t / 100, M = C * (1 + x);
    if (!entero(M) || !entero(x * 100)) return null;
    return cerrar(rng, { datos: { tipo: 'capital', M, r, t }, datos_: [D.factorS], correcta: C, texto: sol,
      errores: [
        e('ID-INV', M * (1 - x), t2 => `Hallar que el interés es el ${f(x * 100)} % está bien, pero quitarle el ${f(x * 100)} % a ${f(M)} da ${t2}: ese porcentaje se toma del capital, no del monto.`),
        e('ID-CAP', M - C, t2 => `Las cuentas están bien, pero ${t2} es el interés: lo que el monto pasa del capital. Piden el capital.`),
        e('ID-CAP', M, t2 => `${t2} es el monto: el capital ya junto con su interés. Piden el capital, lo que había al inicio.`),
        e('ID-PER', M / (1 + r / 100), t2 => `Dividir está bien, pero ${f(M)} ÷ ${f(1 + r / 100)} da ${t2}: así el dinero habría estado un solo año. Estuvo ${aniosMeses(t)}.`),
        e('ID-INV', M * (1 - r / 100), t2 => `Quitarle al monto el ${f(r)} % da ${t2}: ese es el interés de un solo año, y además se toma del capital, no del monto.`),
        !entero(t) && e('ID-PER', M / (1 + r / 100 * Math.floor(t)), t2 => `Dividir entre 1 más la tasa por el tiempo está bien, pero contar solo ${aniosT(Math.floor(t))} da ${t2}: faltan los 6 meses, medio año más.`),
        e('ID-PER', M / (1 + r / 100 * t * 12), t2 => `Dividir el monto está bien, pero contar ${f(t * 12)} periodos de ${f(r)} % da ${t2}: la tasa es anual, y ${f(t * 12)} meses son ${f(t)} años.`),
      ],
      enunciado: [cx.en({ M, r, t })], pregunta: [cx.pide],
      solucion: [[`En ${aniosMeses(t)} el interés es el `, v('b', `${f(r)} % × ${f(t)} = ${f(x * 100)} %`), ' del capital.'], [`${f(M)} ÷ ${f(1 + x)} = ${f(C)}.`]] });
  }
  const CTX_T = [
    { ahorro: true, en: q => `Un capital de ${sol(q.C)}, depositado al ${f(q.r)} % anual de interés simple, se convirtió en ${sol(q.M)}.`, pide: '¿Cuántos meses estuvo depositado?' },
    { ahorro: false, en: q => `Una bodega pidió ${sol(q.C)} al ${f(q.r)} % anual de interés simple y devolvió ${sol(q.M)} en total.`, pide: '¿Cuántos meses duró el préstamo?' },
  ];
  function tTiempo(rng) {
    const cx = rng.elegir(CTX_T), r = rng.elegir(cx.ahorro ? [4, 5, 6, 8] : [12, 15, 18, 24]), m = rng.elegir([3, 4, 5, 6, 8, 9, 10, 15, 18, 20, 30]);
    const C = rng.elegir([1200, 1500, 2000, 2400, 3000, 3600, 4000, 6000]), I = C * r / 100 * m / 12, M = C + I;
    if (!entero(I)) return null;
    return cerrar(rng, { datos: { tipo: 'tiempo', C, M, r }, datos_: [D.simple, D.monto, D.per], correcta: m, texto: mesesT,
      errores: [
        e('ID-PER', m / 12, t => `Despejar el tiempo está bien, pero sale en años, porque la tasa es anual: ${f(m / 12)} años no son ${t}.`),
        e('ID-CAP', M / (C * r / 100) * 12, t => `Despejar el tiempo está bien, pero usar ${f(M)} como interés da ${t}: ese es el monto. El interés es ${f(M)} − ${f(C)} = ${f(I)}.`),
        e('ID-BAS', I / (M * r / 100) * 12, t => `Usar el interés, ${f(I)}, está bien, pero tomar la tasa de ${f(M)} da ${t}: el interés simple se toma del capital, ${f(C)}.`),
        e('ID-PER', m * 30, t => `Hallar ${m} meses está bien, pero multiplicar por 30 da ${t}: eso son días, no meses.`),
        e('ID-DESP', 12 * C * r / 100 / I, t => `Comparar el interés con lo que gana en un año está bien, pero dividir al revés, ${f(C * r / 100)} ÷ ${f(I)}, y por 12 da ${t}. Se divide el interés entre lo de un año.`),
      ],
      enunciado: [cx.en({ C, M, r })], pregunta: [cx.pide],
      solucion: [[`Interés: ${f(M)} − ${f(C)} = ${f(I)}. En un año gana `, v('a', f(C)), ' × ', v('b', `${f(r)}/100`), ` = ${f(C * r / 100)}.`], [`Tiempo: ${f(I)} ÷ ${f(C * r / 100)} = ${m}/12 de año, es decir, ${m} meses.`]] });
  }

  // ---------- Idea 2: interés compuesto ----------
  const CTX_M = [
    { ahorro: true, en: q => `Una profesora deja ${sol(q.C)} a plazo fijo en una caja municipal, al ${f(q.r)} % anual de interés compuesto, durante ${aniosT(q.n)}.`, pide: '¿Cuál es el monto al final?' },
    { ahorro: false, en: q => `Una pequeña empresa recibe un crédito de ${sol(q.C)} al ${f(q.r)} % anual de interés compuesto y no paga nada durante ${aniosT(q.n)}.`, pide: '¿Cuánto debe al final?' },
  ];
  const TASAS_C = { ahorro: [4, 5, 6, 8], credito: [10, 12, 15, 20] };
  function tMonto(rng) {
    const cx = rng.elegir(CTX_M), r = rng.elegir(cx.ahorro ? TASAS_C.ahorro : TASAS_C.credito), n = rng.elegir([2, 3]), fa = 1 + r / 100;
    const C = rng.elegir([1000, 2000, 4000, 5000, 8000, 10000, 20000]), M = C * Math.pow(fa, n);
    if (!exacto2(M)) return null;
    return cerrar(rng, { datos: { tipo: 'monto', C, r, n }, datos_: [D.comp, potencias(fa, [2, 3])], correcta: r2(M), texto: sol,
      errores: [
        e('AR16', C * (1 + n * r / 100), t => `Sumar ${f(r)} % por cada año está bien para el interés simple, y da ${t}. En el compuesto, cada año gana también sobre el interés ya sumado.`),
        e('ID-CAP', M - C, t => `Las cuentas están bien, pero ${t} es solo el interés. El monto es todo lo que hay al final.`),
        e('ID-PER', C * fa, t => `Multiplicar por ${f(fa)} está bien, pero una sola vez da ${t}: es el saldo del primer año. Son ${n} años.`),
        e('ID-PER', C * Math.pow(fa, n + 1), t => `Multiplicar por ${f(fa)} cada año está bien, pero hacerlo ${n + 1} veces da ${t}: son ${n} años.`),
        e('ID-LIN', C * fa * n, t => `Usar el factor ${f(fa)} está bien, pero multiplicarlo por ${n} años da ${t}: el factor se aplica una vez por año, es una potencia.`),
        e('ID-CAP', C + M, t => `El monto, ${sol(M)}, está bien hallado, pero sumarle otra vez el capital da ${t}: el monto ya lo trae.`),
      ],
      enunciado: [cx.en({ C, r, n })], pregunta: [cx.pide],
      solucion: [['Cada año el saldo se multiplica por ', v('b', f(fa)), '.'], [v('a', f(C)), ` × ${f(fa)}${'⁰¹²³'[n]} = ${f(C)} × ${fx(Math.pow(fa, n))} = ${f(r2(M))}.`]] });
  }
  const CTX_KC = [
    { ahorro: true, en: q => `Una familia quiere tener ${sol(q.M)} dentro de ${aniosT(q.n)} para los estudios de su hija.`, pide: q => `¿Cuánto debe depositar hoy al ${f(q.r)} % anual de interés compuesto?` },
    { ahorro: false, en: q => `Una deuda al ${f(q.r)} % anual de interés compuesto llegó a ${sol(q.M)} en ${aniosT(q.n)}, sin pagos.`, pide: () => '¿Cuánto se pidió prestado?' },
  ];
  function tCapitalC(rng) {
    const cx = rng.elegir(CTX_KC), r = rng.elegir(cx.ahorro ? TASAS_C.ahorro : TASAS_C.credito), n = rng.elegir([2, 3]), fa = 1 + r / 100;
    const C = rng.elegir([1000, 2000, 4000, 5000, 8000, 10000, 20000]), M = r2(C * Math.pow(fa, n));
    if (!exacto2(C * Math.pow(fa, n))) return null;
    return cerrar(rng, { datos: { tipo: 'capital-c', M, r, n }, datos_: [D.comp, potencias(fa, [2, 3])], correcta: C, texto: sol,
      errores: [
        e('ID-INV', M * Math.pow(1 - r / 100, n), t => `Deshacer año por año está bien, pero bajar ${f(r)} % cada vez da ${t}: bajar ${f(r)} % no deshace una subida de ${f(r)} %. Se divide entre ${f(fa)}.`),
        e('ID-INV', M * (1 - n * r / 100), t => `Quitarle ${f(n * r)} % al monto da ${t}: ese porcentaje no se tomó del monto, sino año por año de saldos menores.`),
        e('AR16', M / (1 + n * r / 100), t => `Dividir está bien, pero entre ${f(1 + n * r / 100)} da ${t}: ese es el factor del interés simple.`),
        e('ID-PER', M / fa, t => `Dividir entre ${f(fa)} está bien, pero una sola vez da ${t}: deshace un año, y son ${n}.`),
        e('ID-CAP', M - C, t => `Las cuentas están bien, pero ${t} es el interés que se juntó. Piden el capital, lo del inicio.`),
        e('ID-PER', M / Math.pow(fa, n + 1), t => `Dividir entre ${f(fa)} una vez por año está bien, pero ${n + 1} veces da ${t}: son ${n} años.`),
      ],
      enunciado: [cx.en({ M, r, n })], pregunta: [cx.pide({ r })],
      solucion: [[`En ${aniosT(n)} el capital se multiplica por `, v('b', `${f(fa)}${'⁰¹²³'[n]} = ${fx(Math.pow(fa, n))}`), '.'], [`${f(M)} ÷ ${fx(Math.pow(fa, n))} = ${f(C)}.`]] });
  }
  const CTX_DF = [
    { ahorro: true, en: q => `Dos primos depositan la misma cantidad durante 2 años al ${f(q.r)} % anual: uno con interés compuesto y el otro con interés simple. El primero gana ${sol(q.D)} más.`, pide: '¿Cuánto depositó cada uno?' },
    { ahorro: false, en: q => `Un mismo préstamo a 2 años y al ${f(q.r)} % anual costaría ${sol(q.D)} más con interés compuesto que con interés simple.`, pide: '¿De cuánto es el préstamo?' },
  ];
  function tDiferencia(rng) {
    const cx = rng.elegir(CTX_DF), r = rng.elegir(cx.ahorro ? [4, 5, 6, 8] : [10, 12, 15, 20]), C = rng.elegir([5000, 8000, 10000, 12000, 15000, 20000, 25000]);
    const D_ = C * r * r / 10000;
    if (!exacto2(D_) || D_ < 10) return null;
    const x = r / 100;
    return cerrar(rng, { datos: { tipo: 'diferencia', D: D_, r }, datos_: [D.comp, D.factorS], correcta: C, texto: sol,
      errores: [
        e('ID-BAS', D_ / x, t => `Ver que la diferencia es un ${f(r)} % está bien, pero ${f(D_)} ÷ ${f(x)} da ${t}: es el interés del primer año. La diferencia es el ${f(r)} % de ese interés.`),
        e('ID-LIN', 2 * D_ / (x * x), t => `Dividir dos veces entre ${f(x)} está bien, pero duplicar además da ${t}: la diferencia aparece una sola vez, en el segundo año.`),
        e('ID-LIN', D_ / (2 * x), t => `Dividir entre ${f(2 * x)} da ${t}: ese ${f(2 * r)} % es todo el interés simple, no la diferencia.`),
        e('ID-BAS', D_ / (x * x) / 2, t => `Dividir dos veces entre ${f(x)} está bien, pero partirlo en 2 da ${t}: la diferencia nace una sola vez.`),
        e('ID-CAP', C * (1 + x) * (1 + x), t => `Las cuentas del capital están bien, pero multiplicarlo por ${fx((1 + x) * (1 + x))} da ${t}: ese es el monto compuesto, no lo que se depositó.`),
      ],
      enunciado: [cx.en({ D: D_, r })], pregunta: [cx.pide],
      solucion: [['Compuesto: ', v('b', fx((1 + x) * (1 + x))), `; simple: ${f(1 + 2 * x)}. La diferencia es ${fx(x * x)} del capital.`], [`${f(D_)} ÷ ${fx(x * x)} = ${f(C)}.`]] });
  }

  // ---------- Idea 3: tasa nominal y tasa efectiva ----------
  // Depósitos: 6 % a 10 % nominal; créditos: 18 % a 36 % nominal.
  const CAPS = [
    { ahorro: true, j: 6, per: 'semestral' }, { ahorro: true, j: 8, per: 'semestral' }, { ahorro: true, j: 8, per: 'trimestral' }, { ahorro: true, j: 10, per: 'semestral' },
    { ahorro: false, j: 20, per: 'semestral' }, { ahorro: false, j: 24, per: 'trimestral' }, { ahorro: false, j: 24, per: 'semestral' }, { ahorro: false, j: 36, per: 'cuatrimestral' },
  ];
  const CTX_PE = [
    { ahorro: true, en: q => `Un club de madres deposita ${sol(q.C)} al ${f(q.j)} % anual capitalizable ${PER[q.per].cada}, durante ${aniosMeses(q.meses / 12)}.`, pide: '¿Cuánto tendrá al final?' },
    { ahorro: false, en: q => `Un taller de carpintería debe ${sol(q.C)} al ${f(q.j)} % anual capitalizable ${PER[q.per].cada}, y no paga nada durante ${aniosMeses(q.meses / 12)}.`, pide: '¿Cuánto debe al final?' },
  ];
  function tPeriodos(rng) {
    const cx = rng.elegir(CTX_PE), k = rng.elegir(CAPS.filter(c => c.ahorro === cx.ahorro)), Pm = PER[k.per].meses, m = 12 / Pm, i = k.j / m, fa = 1 + i / 100;
    const n = rng.elegir([2, 3]), C = rng.elegir([1000, 2000, 5000, 10000, 20000, 50000]), M = C * Math.pow(fa, n);
    if (!exacto2(M)) return null;
    const meses = n * Pm, t = meses / 12;
    return cerrar(rng, { datos: { tipo: 'periodos', C, j: k.j, per: k.per, n }, datos_: [D.nom, D.comp, potencias(fa, [2, 3])], correcta: r2(M), texto: sol,
      errores: [
        e('AR16', C * (1 + k.j / 100 * t), t2 => `Usar el ${f(k.j)} % anual por ${aniosMeses(t)} está bien para el interés simple, y da ${t2}. Aquí el interés se capitaliza ${PER[k.per].cada}.`),
        e('ID-PER', C * fa, t2 => `Sacar la tasa de cada ${PER[k.per].uno}, ${f(i)} %, está bien, pero aplicarla una sola vez da ${t2}. En ${aniosMeses(t)} hay ${n} ${PER[k.per].pl}.`),
        e('ID-NOM', C * Math.pow(1 + k.j / 100, n), t2 => `Contar ${n} periodos está bien, pero aplicar ${f(k.j)} % en cada uno da ${t2}: el ${f(k.j)} % es de todo el año.`),
        e('ID-CAP', M - C, t2 => `Las cuentas están bien, pero ${t2} es solo el interés. Piden todo lo que hay al final.`),
        e('ID-CAP', C + M, t2 => `El saldo final, ${sol(M)}, está bien hallado, pero sumarle otra vez el capital da ${t2}: el saldo ya lo trae.`),
        e('ID-PER', C * Math.pow(fa, n * m), t2 => `Usar ${f(i)} % por periodo está bien, pero contar ${n * m} periodos da ${t2}: en ${aniosMeses(t)} hay ${n} ${PER[k.per].pl}.`),
      ],
      enunciado: [cx.en({ C, j: k.j, per: k.per, meses })], pregunta: [cx.pide],
      solucion: [['Tasa de cada periodo: ', v('b', `${f(k.j)} % ÷ ${m} = ${f(i)} %`), `; en ${aniosMeses(t)} hay ${n} ${PER[k.per].pl}.`], [v('a', f(C)), ` × ${fx(fa)}${'⁰¹²³'[n]} = ${f(r2(M))}.`]] });
  }
  const CTX_TE = [
    { ahorro: true, en: q => `Una cooperativa anuncia sus depósitos a plazo al ${f(q.j)} % anual capitalizable ${PER[q.per].cada}.`, pide: '¿Cuál es su tasa efectiva anual?' },
    { ahorro: false, en: q => `Una financiera cobra ${f(q.j)} % anual capitalizable ${PER[q.per].cada} por sus créditos.`, pide: '¿Qué tasa efectiva anual cobra en realidad?' },
  ];
  function tTea(rng) {
    const cx = rng.elegir(CTX_TE), k = rng.elegir(CAPS.filter(c => c.ahorro === cx.ahorro)), m = 12 / PER[k.per].meses, i = k.j / m, fa = 1 + i / 100;
    const tea = (Math.pow(fa, m) - 1) * 100, p = PER[k.per];
    return cerrar(rng, { datos: { tipo: 'tea', j: k.j, per: k.per }, datos_: [D.nom, D.tea, potencias(fa, m === 2 ? [2, 3] : [m - 1, m])], correcta: r2(tea), texto: pc,
      errores: [
        e('ID-NOM', k.j, t => `${t} es la tasa nominal, la que se anuncia. Como el interés se capitaliza ${p.cada}, cada ${p.uno} gana sobre un saldo mayor.`),
        e('ID-NOM', i, t => `Dividir ${f(k.j)} entre ${m} está bien, y da ${t}: es la tasa de un ${p.uno}. Piden lo que crece en todo el año.`),
        e('ID-NOM', k.j * m, t => `Multiplicar ${f(k.j)} por ${m} da ${t}, pero el ${f(k.j)} % ya es de todo el año. A cada ${p.uno} le toca ${f(i)} %.`),
        e('ID-NOM', k.j + i * i / 100 * m, t => `Sumarle a la nominal el interés que gana el interés está bien encaminado, pero contarlo ${m} veces da ${t}. Se multiplica el factor ${fx(fa)} por sí mismo.`),
        e('ID-PER', (Math.pow(fa, m + 1) - 1) * 100, t => `Multiplicar el factor ${fx(fa)} por sí mismo está bien, pero ${m + 1} veces da ${t}: en un año hay ${m} ${p.pl}.`),
        e('ID-PER', (Math.pow(fa, m - 1) - 1) * 100, t => `Multiplicar el factor ${fx(fa)} por sí mismo está bien, pero ${m - 1} ${m - 1 === 1 ? 'vez' : 'veces'} da ${t}: en un año hay ${m} ${p.pl}.`),
        e('ID-NOM', (Math.pow(1 + k.j / 100, m) - 1) * 100, t => `Capitalizar ${m} veces está bien, pero con ${f(k.j)} % cada vez da ${t}: el ${f(k.j)} % es de todo el año; a cada ${p.uno} le toca ${f(i)} %.`),
      ],
      enunciado: [cx.en(k)], pregunta: [cx.pide],
      solucion: [['Tasa de cada ', p.uno, ': ', v('b', `${f(k.j)} % ÷ ${m} = ${f(i)} %`), `. En un año hay ${m} ${p.pl}.`], [`${fx(fa)}${'⁰¹²³⁴'[m]} = ${fx(Math.pow(fa, m))}: crece ${f(r2(tea))} %.`]] });
  }
  // La nominal desde el monto de un año (capitalización semestral). Datos: una tabla de cuadrados que trae el del caso.
  const CTX_NO = [
    { ahorro: true, en: q => `En una cuenta que capitaliza cada semestre, ${sol(q.C)} se convirtieron en ${sol(q.M)} en un año.`, pide: '¿Cuál es la tasa nominal anual de la cuenta?' },
    { ahorro: false, en: q => `Una deuda de ${sol(q.C)}, que capitaliza cada semestre, subió a ${sol(q.M)} en un año sin pagos.`, pide: '¿Qué tasa nominal anual se cobra?' },
  ];
  const CUAD = { ahorro: [3, 4, 5], credito: [8, 10, 12] };
  function tNominal(rng) {
    const cx = rng.elegir(CTX_NO), lista = cx.ahorro ? CUAD.ahorro : CUAD.credito, i = rng.elegir(lista), fa = 1 + i / 100, C = rng.elegir([2000, 4000, 5000, 8000, 10000, 20000]);
    const M = C * fa * fa;
    if (!exacto2(M)) return null;
    const tea = (fa * fa - 1) * 100, j = 2 * i;
    return cerrar(rng, { datos: { tipo: 'nominal', C, M: r2(M) }, datos_: [D.nom, 'Cuadrados: ' + lista.map(z => `${fx(1 + z / 100)}² = ${fx((1 + z / 100) * (1 + z / 100))}`).join('; ') + '.'], correcta: j, texto: pc,
      errores: [
        e('ID-NOM', tea, t => `Ver cuánto creció en el año está bien: ${t} es la tasa efectiva. La nominal es la de un semestre por los 2 semestres del año.`),
        e('ID-NOM', i, t => `Hallar el factor de un semestre está bien, pero ${t} es la tasa de un solo semestre. La nominal anual junta los 2.`),
        e('ID-NOM', tea / 2, t => `Repartir lo que creció en el año entre 2 da ${t}, pero los semestres no ganan lo mismo: el segundo gana sobre un saldo mayor.`),
        e('ID-NOM', i / 2, t => `Hallar la tasa de un semestre, ${f(i)} %, está bien, pero dividirla entre 2 da ${t}: la nominal anual junta los 2 semestres, se multiplica.`),
        e('ID-NOM', 2 * tea, t => `Hallar que el año creció ${f(r2(tea))} % está bien, pero duplicarlo da ${t}: ese crecimiento ya es de todo el año.`),
      ],
      enunciado: [cx.en({ C, M: r2(M) })], pregunta: [cx.pide],
      solucion: [[`En un año el saldo se multiplicó por ${f(r2(M))} ÷ `, v('a', f(C)), ` = ${fx(fa * fa)} = `, v('b', `${fx(fa)}²`), '.'], [`Cada semestre, ${f(i)} %; la nominal anual, ${f(i)} % × 2 = ${f(j)} %.`]] });
  }

  // ---------- Idea 4: descuento comercial ----------
  // Descuento de letras: 12 % a 24 % anual, o su parte del trimestre o del mes.
  const TASAS_D = { anual: [12, 15, 18, 24], trimestral: [3, 4, 4.5, 6], mensual: [1, 1.5, 2] };
  const CTX_A = [
    { en: q => `Una distribuidora de Arequipa firmó hace ${mesesT(q.k)} una letra de ${sol(q.V)}, que vence dentro de ${q.m} meses. Hoy el banco se la descuenta, con descuento comercial al ${f(q.r)} % ${q.per}.`, pide: '¿Cuánto recibe la distribuidora?' },
    { en: q => `Un molino de quinua tiene una letra de ${sol(q.V)} que se firmó hace ${mesesT(q.k)}. Hoy le faltan ${q.m} meses para vencer y la cobra en el banco, con descuento comercial del ${f(q.r)} % ${q.per}.`, pide: '¿Cuánto recibe el molino?' },
  ];
  function tActual(rng) {
    const cx = rng.elegir(CTX_A), per = rng.elegir(['anual', 'anual', 'trimestral', 'mensual']), P_ = PER[per].meses, r = rng.elegir(TASAS_D[per]);
    const V = rng.elegir([2000, 2400, 3000, 3600, 4500, 5000, 6000, 8000, 9000]), m = rng.elegir([2, 3, 4, 5, 6, 8, 9].filter(x => x !== P_));
    const Dc = V * r / 100 * m / P_, A = V - Dc, k = rng.elegir([1, 2, 3, 4, 6]);
    if (!exacto2(Dc) || k === m) return null;
    const p = PER[per], tF = m % P_ === 0 ? `${m / P_} ${p.pl}` : `${m}/${P_} de ${p.uno}`;
    return cerrar(rng, { datos: { tipo: 'actual', V, r, per, m, k }, datos_: [D.dc, D.va, D.per], correcta: A, texto: sol,
      errores: [
        e('ID-ANT', V * (1 - r / 100 * (k + m) / P_), t => `Restar el descuento está bien, pero contar desde la firma, ${k + m} meses, da ${t}: el banco solo adelanta los ${m} meses que faltan.`),
        e('ID-ANT', V * (1 - r / 100 * k / P_), t => `Restar el descuento está bien, pero contar los ${mesesT(k)} que ya pasaron da ${t}: el descuento es por lo que falta, ${m} meses.`),
        e('ID-CAP', Dc, t => `La cuenta del descuento está bien, pero ${t} es lo que se queda el banco. Se recibe el valor nominal menos eso.`),
        e('ID-PER', V * (1 - r / 100), t => `Descontar el ${f(r)} % entero da ${t}: así faltaría ${p.un} completo. Faltan ${m} meses, que son ${tF}.`),
        e('ID-CAP', V + Dc, t => `La cuenta del descuento está bien, pero sumarlo da ${t}: por cobrar antes se recibe menos que el valor nominal.`),
        P_ > 1 && e('ID-PER', V * (1 - r / 100 * m), t => `Restar el descuento está bien, pero tomar ${f(r)} % por cada mes da ${t}: la tasa es ${per}, y ${m} meses son ${tF}.`),
      ],
      enunciado: [cx.en({ V, r, per, m, k })], pregunta: [cx.pide],
      solucion: [['Descuento: ', v('a', f(V)), ' × ', v('b', `${f(r)}/100`), ` × ${m % P_ === 0 ? m / P_ : `${m}/${P_}`} = ${f(Dc)}.`], [`Recibe ${f(V)} − ${f(Dc)} = ${f(A)}.`]] });
  }
  const CTX_R = [
    { en: q => `Por una letra de ${sol(q.V)} que vencía dentro de ${q.m} meses, el banco pagó hoy ${sol(q.A)}, con descuento comercial.`, pide: q => `¿Cuál fue la tasa ${q.pq} de descuento?` },
    { en: q => `Al descontar una letra de ${sol(q.V)} a la que le faltaban ${q.m} meses, el banco entregó ${sol(q.A)}, con descuento comercial.`, pide: q => `¿Qué tasa ${q.pq} de descuento aplicó?` },
  ];
  function tTasa(rng) {
    const cx = rng.elegir(CTX_R), V = rng.elegir([2000, 3000, 4000, 5000, 6000, 8000]), rm = rng.elegir([1, 1.25, 1.5, 2]), m = rng.elegir([2, 3, 4, 5, 6]);
    const pq = rng.elegir(['anual', 'semestral', 'trimestral', 'bimestral']), Pq = PER[pq].meses, Dc = V * rm / 100 * m, A = V - Dc, resp = rm * Pq;
    if (!exacto2(Dc) || Pq === m) return null;
    return cerrar(rng, { datos: { tipo: 'tasa', V, A, m, pq }, datos_: [D.dc, D.va, D.per], correcta: resp, texto: pc,
      errores: [
        e('ID-PER', rm, t => `Repartir el descuento entre los ${m} meses está bien: ${t} es la tasa de un mes. Piden la tasa ${pq}: ${PER[pq].un} tiene ${mesesT(Pq)}.`),
        e('ID-PER', Dc / V * 100, t => `Comparar el descuento con el valor nominal está bien, y da ${t}: es el descuento de los ${m} meses juntos. Falta llevarlo a ${PER[pq].un}.`),
        e('ID-BAS', Dc / A * 100 / m * Pq, t => `Llevar el descuento a ${PER[pq].un} está bien, pero compararlo con lo recibido da ${t}: el descuento comercial se toma del valor nominal.`),
        e('ID-PER', Dc / V * 100 / Pq, t => `Comparar el descuento con el valor nominal está bien, pero dividir entre ${Pq} da ${t}: los meses que faltaban son ${m}.`),
        pq !== 'anual' && e('ID-PER', rm * 12, t => `Hallar la tasa de un mes, ${f(rm)} %, está bien, pero por 12 da ${t}: esa es la anual. Piden la ${pq}.`),
      ],
      enunciado: [cx.en({ V, A, m })], pregunta: [cx.pide({ pq })],
      solucion: [[`Descuento: ${f(V)} − ${f(A)} = ${f(Dc)}; por mes, ${f(Dc)} ÷ ${m} = ${f(Dc / m)}.`], ['Tasa de un mes: ', `${f(Dc / m)} ÷ `, v('a', f(V)), ` × 100 = ${f(rm)} %; ${PER[pq].un} tiene ${Pq} meses: `, v('b', `${f(rm)} % × ${Pq} = ${f(resp)} %`), '.']] });
  }
  const CTX_L = [
    { en: q => `Una cocina industrial cuesta ${sol(q.S)} al contado. Un restaurante la paga con dos letras de igual valor nominal, a ${q.t1} y a ${q.t2} meses, que el banco descuenta al ${f(q.r3)} % trimestral.`, pide: '¿Cuál es el valor nominal de cada letra?' },
    { en: q => `Una deuda de ${sol(q.S)} se cambia hoy por dos letras iguales que vencen a los ${q.t1} y a los ${q.t2} meses, con descuento comercial del ${f(q.r3)} % trimestral.`, pide: '¿Cuánto vale cada letra?' },
  ];
  function tLetras(rng) {
    const cx = rng.elegir(CTX_L), V = rng.elegir([1000, 1500, 2000, 2500, 3000, 4000, 5000]), r3 = rng.elegir([3, 4.5, 6]), rm = r3 / 3;
    const [t1, t2] = rng.elegir([[2, 4], [3, 6], [2, 5], [3, 5], [2, 6], [4, 6]]), k = 2 - rm * (t1 + t2) / 100, S = V * k;
    if (!exacto2(S)) return null;
    return cerrar(rng, { datos: { tipo: 'letras', S: r2(S), r3, t1, t2 }, datos_: [D.dc, D.va, D.eq], correcta: V, texto: sol,
      errores: [
        e('ID-FEC', S / 2, t => `Partir la deuda en dos da ${t}, pero eso es dinero de hoy. Cada letra se cobra después y hoy vale menos que su nominal.`),
        e('ID-PER', S / (2 - r3 * (t1 + t2) / 100), t => `Plantear que los dos valores actuales suman la deuda está bien, pero usar ${f(r3)} % por mes da ${t}: esa tasa es trimestral.`),
        e('ID-FEC', S / (2 - 2 * rm * t2 / 100), t => `Plantear los valores actuales está bien, pero descontar las dos letras por ${t2} meses da ${t}: la primera vence a los ${t1}.`),
        e('ID-FEC', S / (2 - 2 * rm * (t1 + t2) / 100), t => `Plantear los valores actuales está bien, pero descontar cada letra por ${t1 + t2} meses, la suma de los plazos, da ${t}: cada una se descuenta por su propio plazo.`),
        e('ID-CAP', S / 2 * (1 - rm * (t1 + t2) / 200), t => `Usar el descuento está bien, pero restárselo a la mitad de la deuda da ${t}: la mitad es dinero de hoy. El descuento se toma del nominal de cada letra.`),
        e('ID-FEC', S / (2 - 2 * rm * t1 / 100), t => `Plantear los valores actuales está bien, pero descontar las dos letras por ${t1} meses da ${t}: la segunda vence a los ${t2}.`),
      ],
      enunciado: [cx.en({ S: r2(S), r3, t1, t2 })], pregunta: [cx.pide],
      solucion: [['Por mes: ', v('b', `${f(r3)} % ÷ 3 = ${f(rm)} %`), `. Cada letra de valor V vale hoy V × ${fx(1 - rm * t1 / 100)} y V × ${fx(1 - rm * t2 / 100)}.`], [`V × ${fx(k)} = ${f(r2(S))}; V = ${f(V)}.`]] });
  }

  // ---------- Idea 5: descuento racional ----------
  const RAC = [
    { r: 12, per: 'anual', m: 5 }, { r: 15, per: 'anual', m: 8 }, { r: 18, per: 'anual', m: 4 }, { r: 18, per: 'anual', m: 10 }, { r: 24, per: 'anual', m: 5 }, { r: 24, per: 'anual', m: 6 },
    { r: 1.5, per: 'mensual', m: 4 }, { r: 2, per: 'mensual', m: 5 }, { r: 1, per: 'mensual', m: 8 }, { r: 4, per: 'trimestral', m: 6 }, { r: 5, per: 'trimestral', m: 3 }, { r: 3, per: 'trimestral', m: 9 },
  ];
  const caso5 = rng => { const k = rng.elegir(RAC); return Object.assign({ x: k.r * k.m / PER[k.per].meses / 100 }, k); };
  const CTX_AR = [
    { en: q => `Una letra de ${sol(q.V)} vence dentro de ${q.m} meses. Un prestamista la compra hoy con descuento racional al ${f(q.r)} % ${q.per}.`, pide: '¿Cuánto paga por ella?' },
    { en: q => `A una letra de ${sol(q.V)} le faltan ${q.m} meses para vencer. Se negocia hoy con descuento racional del ${f(q.r)} % ${q.per}.`, pide: '¿Cuál es su valor actual?' },
  ];
  function tActualR(rng) {
    const cx = rng.elegir(CTX_AR), k = caso5(rng), A = rng.elegir([1000, 2000, 2500, 3000, 4000, 5000, 6000, 8000]), V = A * (1 + k.x);
    if (!exacto2(V) || !exacto2(V * k.x)) return null;
    const P_ = PER[k.per].meses;
    return cerrar(rng, { datos: { tipo: 'actual-r', V: r2(V), r: k.r, per: k.per, m: k.m }, datos_: [D.var, D.per], correcta: A, texto: sol,
      errores: [
        e('ID-DES', V * (1 - k.x), t => `Hallar que la tasa por el tiempo es ${f(k.x * 100)} % está bien, pero quitarle ese porcentaje al nominal da ${t}: eso es el descuento comercial. El racional divide.`),
        e('ID-INV', V * (1 + k.x), t => `Usar el número ${fx(1 + k.x)} está bien, pero multiplicar da ${t}: eso lleva el dinero hacia adelante. Para traer la letra a hoy se divide.`),
        e('ID-CAP', V - A, t => `La división está bien hecha, pero ${t} es el descuento racional, lo que se rebaja. Piden lo que se recibe.`),
        P_ < 12 && e('ID-PER', V / (1 + k.r / 100 * k.m / 12), t => `Dividir está bien, pero pasar ${k.m} meses a años da ${t}: la tasa es ${k.per}, no anual.`),
        P_ > 1 && e('ID-PER', V / (1 + k.r / 100 * k.m), t => `Dividir está bien, pero tomar ${f(k.r)} % por cada uno de los ${k.m} meses da ${t}: la tasa es ${k.per}.`),
        P_ !== k.m && e('ID-PER', V / (1 + k.r / 100), t => `Dividir está bien, pero entre ${fx(1 + k.r / 100)} da ${t}: así faltaría ${PER[k.per].un} justo. Faltan ${k.m} meses.`),
      ],
      enunciado: [cx.en({ V: r2(V), r: k.r, per: k.per, m: k.m })], pregunta: [cx.pide],
      solucion: [['Tasa por tiempo: ', v('b', `${f(k.r)} % × ${k.m % P_ === 0 ? k.m / P_ : `${k.m}/${P_}`} = ${f(k.x * 100)} %`), '.'], [v('a', f(r2(V))), ` ÷ ${fx(1 + k.x)} = ${f(A)}.`]] });
  }
  const CTX_CO = [
    { en: q => `Con descuento racional al ${f(q.r)} % ${q.per}, a una letra que vence dentro de ${q.m} meses le descuentan ${sol(q.Dr)}.`, pide: '¿Cuánto le descontarían con descuento comercial, a la misma tasa?' },
    { en: q => `Una caja calcula ${sol(q.Dr)} de descuento racional para una letra a ${q.m} meses, al ${f(q.r)} % ${q.per}.`, pide: '¿Cuánto sería el descuento comercial de esa letra, con la misma tasa?' },
  ];
  function tComercial(rng) {
    const cx = rng.elegir(CTX_CO), k = caso5(rng), A = rng.elegir([1000, 2000, 2500, 3000, 4000, 5000, 6000, 8000]), V = A * (1 + k.x), Dr = V - A, Dc = V * k.x;
    if (!exacto2(V) || !exacto2(Dr) || !exacto2(Dc)) return null;
    const P_ = PER[k.per].meses;
    return cerrar(rng, { datos: { tipo: 'comercial', Dr: r2(Dr), r: k.r, per: k.per, m: k.m }, datos_: [D.rel, D.per], correcta: r2(Dc), texto: sol,
      errores: [
        e('ID-DES', Dr, t => `Con la misma tasa parece que los dos descuentos coinciden en ${t}. Pero el comercial toma el porcentaje del valor nominal, que es mayor que el valor actual.`),
        e('ID-CAP', A, t => `Hallar que la tasa por el tiempo es ${f(k.x * 100)} % está bien, pero ${f(r2(Dr))} ÷ ${fx(k.x)} da ${t}: es el valor actual racional, no un descuento.`),
        e('ID-INV', Dr / (1 + k.x), t => `Usar el número ${fx(1 + k.x)} está bien, pero dividir entre él da ${t}: el comercial es el mayor de los dos descuentos.`),
        e('ID-BAS', Dr * k.x, t => `Tomar el ${f(k.x * 100)} % está bien, pero tomarlo de ${f(r2(Dr))} da ${t}: el descuento comercial es ese porcentaje del valor nominal.`),
        e('ID-CAP', V, t => `Llegar al valor nominal, ${t}, está bien encaminado. Falta tomar de él el ${f(k.x * 100)} %: ese es el descuento comercial.`),
      ],
      enunciado: [cx.en({ Dr: r2(Dr), r: k.r, per: k.per, m: k.m })], pregunta: [cx.pide],
      solucion: [['Tasa por tiempo: ', v('b', `${f(k.r)} % × ${k.m % P_ === 0 ? k.m / P_ : `${k.m}/${P_}`} = ${f(k.x * 100)} %`), '.'], [`${f(r2(Dr))} × ${fx(1 + k.x)} = ${f(r2(Dc))}.`]] });
  }
  const CTX_NR = [
    { en: q => `Con la misma tasa y el mismo plazo, una letra tendría ${sol(q.Dc)} de descuento comercial o ${sol(q.Dr)} de descuento racional.`, pide: '¿Cuál es su valor nominal?' },
    { en: q => `Para una misma letra, tasa y plazo, un banco calcula ${sol(q.Dc)} de descuento comercial y otro, ${sol(q.Dr)} de descuento racional.`, pide: '¿Cuánto vale la letra?' },
  ];
  function tNominalR(rng) {
    const cx = rng.elegir(CTX_NR), x = rng.elegir([0.05, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25]), A = rng.elegir([1000, 2000, 2500, 3000, 4000, 5000, 6000, 8000, 12000]);
    const V = A * (1 + x), Dr = V - A, Dc = V * x;
    if (!entero(V) || !exacto2(Dc) || !exacto2(Dr)) return null;
    return cerrar(rng, { datos: { tipo: 'nominal-r', Dc: r2(Dc), Dr: r2(Dr) }, datos_: [D.dc0, D.var, D.rel], correcta: r2(V), texto: sol,
      errores: [
        e('ID-CAP', A, t => `Hallar que la tasa por el tiempo es ${f(x * 100)} % está bien, pero ${f(r2(Dr))} ÷ ${fx(x)} da ${t}: es el valor actual racional. El nominal sale del comercial.`),
        e('ID-INV', V * (1 + x), t => `Hallar el nominal con ${f(r2(Dc))} ÷ ${fx(x)} está bien, pero multiplicar además por ${fx(1 + x)} da ${t}: eso lo lleva más allá de su fecha.`),
        e('ID-CAP', Dc + Dr, t => `Sumar los dos descuentos da ${t}, pero son dos maneras de rebajar la misma letra, no dos partes de ella.`),
        e('ID-CAP', (Dc + Dr) / x, t => `Hallar que la tasa por el tiempo es ${f(x * 100)} % está bien, pero dividir la suma de los descuentos entre ${fx(x)} da ${t}: se divide solo el comercial.`),
        e('ID-BAS', Dc * Dr / (Dc + Dr), t => `Multiplicar los dos descuentos tiene sentido, pero dividir entre su suma da ${t}. Se divide entre su diferencia.`),
        e('ID-CAP', (Dc - Dr) / x, t => `Hallar la tasa por el tiempo, ${f(x * 100)} %, está bien, pero dividir la diferencia ${f(r2(Dc - Dr))} entre ${fx(x)} da ${t}: es el descuento racional, no el nominal.`),
      ],
      enunciado: [cx.en({ Dc: r2(Dc), Dr: r2(Dr) })], pregunta: [cx.pide],
      solucion: [[`${f(r2(Dc))} ÷ ${f(r2(Dr))} = `, v('b', fx(1 + x)), `: la tasa por el tiempo es ${f(x * 100)} %.`], ['Valor nominal: ', `${f(r2(Dc))} ÷ ${fx(x)} = `, v('a', f(r2(V))), '.']] });
  }

  // ---------- Idea 6: vencimiento común ----------
  const comun = ls => ls.reduce((a, l) => a + l.V * l.t, 0) / ls.reduce((a, l) => a + l.V, 0);
  const lista = ls => ls.map(l => `${sol(l.V)} a ${mesesT(l.t)}`).join(ls.length > 2 ? ', ' : ' y ').replace(/, ([^,]*)$/, ' y $1');
  const plazo = x => (exacto2(x) ? '' : '≈ ') + (Math.abs(x - 1) < 1e-9 ? '1 mes' : `${f(r2(x))} meses`);
  function erroresVC(ls, tc) {
    const ts = ls.map(l => l.t), n = ts.length, mayor = ls.reduce((a, l) => (l.V > a.V ? l : a)), S = ls.reduce((a, l) => a + l.V, 0);
    const cruz = n === 2 ? (ls[1].V * ls[0].t + ls[0].V * ls[1].t) / S : null;
    return [
      e('ID-PROM', ts.reduce((a, b) => a + b, 0) / n, t => `Promediar los plazos da ${t}, pero así todas las letras pesarían igual. La de ${sol(mayor.V)} pesa más.`),
      e('ID-PROM', mayor.t, t => `La letra que vale más vence a los ${t}, y sí jala la fecha hacia allá. Pero las otras también pesan.`),
      e('ID-FEC', ts.reduce((a, b) => a + b, 0), t => `Sumar los plazos da ${t}: más tarde que la última letra. La fecha común queda entre el primer plazo y el último.`),
      n === 2 ? e('ID-PROM', cruz, t => `Pesar cada plazo está bien, pero con el valor de la otra letra da ${t}: cada plazo va con su propio valor nominal.`)
        : e('ID-PROM', (ts[0] + ts[n - 1]) / 2, t => `El punto medio entre el primer plazo y el último da ${t}, pero no mira cuánto vale cada letra.`),
      e('ID-FEC', Math.min(...ts),
        t => `La primera letra vence a los ${t}, pero las demás se pagan después: la fecha común queda entre el primer plazo y el último.`),
    ];
  }
  const CTX_V = [
    { en: q => `Un ferretero debe pagar dos letras: ${lista(q.ls)}. Las cambia por una sola de ${sol(q.S)}.`, pide: '¿A los cuántos meses vence la letra única?' },
    { en: q => `Una tienda de abarrotes junta dos letras, de ${lista(q.ls)}, en una sola de ${sol(q.S)}.`, pide: '¿A cuántos meses de hoy vence?' },
  ];
  function tDos(rng) {
    const cx = rng.elegir(CTX_V), a = rng.elegir([1000, 1500, 2000, 3000, 4000, 5000]), b = rng.elegir([1000, 1500, 2000, 3000, 4000, 5000]), t1 = rng.entero(1, 5), t2 = t1 + rng.entero(2, 8);
    const ls = [{ V: a, t: t1 }, { V: b, t: t2 }], tc = comun(ls), S = a + b;
    if (a === b || !exacto2(tc)) return null;
    return cerrar(rng, { datos: { tipo: 'dos', ls }, datos_: [D.vc], correcta: tc, texto: plazo,
      errores: erroresVC(ls, tc),
      enunciado: [cx.en({ ls, S })], pregunta: [cx.pide],
      solucion: [['Cada plazo pesa según su letra: ', `${f(a)} × ${t1} + ${f(b)} × ${t2} = ${f(a * t1 + b * t2)}.`], [`Entre `, v('a', f(S)), `: ${f(a * t1 + b * t2)} ÷ ${f(S)} = ${f(tc)}.`]] });
  }
  const CTX_W = [
    { en: q => `Una panadería tiene tres letras por pagar: ${lista(q.ls)}. Las reemplaza por una sola de ${sol(q.S)}.`, pide: '¿A los cuántos meses vence la letra única?' },
    { en: q => `Se juntan tres letras, de ${lista(q.ls)}, en una sola que vale la suma.`, pide: '¿Cuál es el vencimiento común?' },
  ];
  function tTres(rng) {
    const cx = rng.elegir(CTX_W), vs = [0, 0, 0].map(() => rng.elegir([1000, 1500, 2000, 3000, 4000])), t1 = rng.entero(1, 3), t2 = t1 + rng.entero(1, 4), t3 = t2 + rng.entero(1, 5);
    const ls = vs.map((V, k) => ({ V, t: [t1, t2, t3][k] })), tc = comun(ls), S = vs[0] + vs[1] + vs[2];
    if (new Set(vs).size < 2 || !exacto2(tc)) return null;
    const pesos = ls.map(l => `${f(l.V)} × ${l.t}`).join(' + '), suma = ls.reduce((a, l) => a + l.V * l.t, 0);
    return cerrar(rng, { datos: { tipo: 'tres', ls }, datos_: [D.vc], correcta: tc, texto: plazo,
      errores: erroresVC(ls, tc),
      enunciado: [cx.en({ ls, S })], pregunta: [cx.pide],
      solucion: [[`${pesos} = ${f(suma)}.`], ['Entre ', v('a', f(S)), `: ${f(suma)} ÷ ${f(S)} = ${f(tc)}.`]] });
  }
  const CTX_E = [
    { en: q => `Una letra de ${sol(q.V)} vence dentro de ${q.t1} meses. El deudor la cambia por otra que vence dentro de ${q.t2} meses, con descuento comercial del ${f(q.rm)} % mensual.`, pide: '¿Cuál debe ser el valor nominal de la nueva letra?' },
    { en: q => `Para pagar más tarde, una tienda cambia su letra de ${sol(q.V)} a ${q.t1} meses por una equivalente a ${q.t2} meses. El banco usa descuento comercial al ${f(q.rm)} % mensual.`, pide: '¿Cuánto vale la nueva letra?' },
  ];
  function tCambio(rng) {
    const cx = rng.elegir(CTX_E), [rm, t1, t2] = rng.elegir([[1, 2, 8], [1, 3, 9], [1.5, 2, 6], [1.5, 4, 8], [2, 2, 7], [2, 3, 8], [2, 1, 6], [1, 4, 10]]);
    const V = rng.elegir([1600, 2000, 2400, 3000, 3200, 4000, 5000, 6000, 8000]), f1 = 1 - rm * t1 / 100, f2 = 1 - rm * t2 / 100, A = V * f1, W = A / f2;
    if (!exacto2(W)) return null;
    return cerrar(rng, { datos: { tipo: 'cambio', V, rm, t1, t2 }, datos_: [D.dc0, D.va, D.eq], correcta: r2(W), texto: sol,
      errores: [
        e('ID-FEC', V, t => `Dejar el mismo valor, ${t}, no es justo para quien cobra: recibiría lo mismo ${t2 - t1} meses más tarde.`),
        e('ID-FEC', V / f2, t => `Dividir entre ${fx(f2)} está bien para la letra nueva, pero hacerlo con ${f(V)} da ${t}: antes hay que traer la primera letra a hoy.`),
        e('ID-INV', V * (1 + rm * (t2 - t1) / 100), t => `Cobrar por los ${t2 - t1} meses de más tiene sentido, pero sumar ese porcentaje al nominal da ${t}. Se igualan los valores actuales.`),
        e('ID-CAP', A, t => `Traer la primera letra a hoy está bien: vale ${t}. Falta hallar el nominal de la nueva, que hoy debe valer eso mismo.`),
        e('ID-INV', V * (1 + rm * t2 / 100), t => `Cobrar por el tiempo tiene sentido, pero sumar ${f(rm * t2)} %, el de los ${t2} meses, da ${t}. Se igualan los valores actuales de las dos letras.`),
        e('ID-INV', V * f2 / f1, t => `Usar los dos factores está bien, pero al revés da ${t}: una letra que se paga más tarde tiene que valer más.`),
      ],
      enunciado: [cx.en({ V, rm, t1, t2 })], pregunta: [cx.pide],
      solucion: [['Hoy, la primera vale ', v('a', f(V)), ` × ${fx(f1)} = ${f(A)}.`], ['La nueva, por ', v('b', fx(f2)), `, debe dar lo mismo: ${f(A)} ÷ ${fx(f2)} = ${f(r2(W))}.`]] });
  }

  const CONSTR = {
    interes: tInteres, capital: tCapital, tiempo: tTiempo,
    monto: tMonto, 'capital-c': tCapitalC, diferencia: tDiferencia,
    periodos: tPeriodos, tea: tTea, nominal: tNominal,
    actual: tActual, tasa: tTasa, letras: tLetras,
    'actual-r': tActualR, comercial: tComercial, 'nominal-r': tNominalR,
    dos: tDos, tres: tTres, cambio: tCambio,
  };
  const TIPOS_POR_IDEA = {
    'interes-simple': ['interes', 'capital', 'tiempo'],
    'simple-compuesto': ['monto', 'capital-c', 'diferencia'],
    tasas: ['periodos', 'tea', 'nominal'],
    descuento: ['actual', 'tasa', 'letras'],
    'descuento-racional': ['actual-r', 'comercial', 'nominal-r'],
    'vencimiento-comun': ['dos', 'tres', 'cambio'],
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
    const Pm = p => PER[p].meses;
    switch (d.tipo) {
      case 'interes': return d.C * d.r / 100 * d.m / Pm(d.per);
      case 'capital': return d.M / (1 + d.r * d.t / 100);
      case 'tiempo': return (d.M - d.C) / (d.C * d.r / 100) * 12;
      case 'monto': return r2(d.C * Math.pow(1 + d.r / 100, d.n));
      case 'capital-c': return d.M / Math.pow(1 + d.r / 100, d.n);
      case 'diferencia': return d.D / Math.pow(d.r / 100, 2);
      case 'periodos': { const m = 12 / Pm(d.per); return r2(d.C * Math.pow(1 + d.j / m / 100, d.n)); }
      case 'tea': { const m = 12 / Pm(d.per); return r2((Math.pow(1 + d.j / m / 100, m) - 1) * 100); }
      case 'nominal': return 2 * (Math.sqrt(d.M / d.C) - 1) * 100;
      case 'actual': return d.V * (1 - d.r / 100 * d.m / Pm(d.per));   // el tiempo que ya pasó (k) no cuenta
      case 'tasa': return (d.V - d.A) / d.V / d.m * Pm(d.pq) * 100;
      case 'letras': return d.S / (2 - d.r3 / 3 * (d.t1 + d.t2) / 100);
      case 'actual-r': return d.V / (1 + d.r / 100 * d.m / Pm(d.per));
      case 'comercial': return r2(d.Dr * (1 + d.r / 100 * d.m / Pm(d.per)));
      case 'nominal-r': return d.Dc * d.Dr / (d.Dc - d.Dr);
      case 'dos': case 'tres': return comun(d.ls);
      case 'cambio': return r2(d.V * (1 - d.rm * d.t1 / 100) / (1 - d.rm * d.t2 / 100));
    }
    return null;
  }

  const calc = { resolver };
  return { id: ID, titulo: 'Interés y descuento: simple, compuesto, tasas, descuento comercial y racional, vencimiento común', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
