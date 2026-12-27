/*
 * Teoría de «Sucesiones y series numéricas» (aritmetica.sucesiones-y-series), para 5.º de secundaria y
 * preuniversitario. Fuente del contenido: docs/teoria/matriz/aritmetica.json (unidad 18) y la investigación previa
 * docs/investigacion/etapa10/aritmetica.sucesiones-y-series.md (ChatGPT, por verificar: se tomaron cuatro de sus seis
 * ideas; su idea 1 es de Razonamiento inductivo y su idea 5, las telescópicas, de Álgebra).
 *
 * Etapa 10 del plan de calidad (1 dic), cerrada: la propuesta es docs/etapa10/propuesta-aritmetica.md (Gerson delegó
 * el criterio y la revisa después). Seis ideas, rehechas contra el contrato con sus 15 ejemplos: 1 `progresion-aritmetica`
 * (el término de lugar n y cuántos términos hay), 2 `suma-rectangulo` (la suma de una PA con la copia girada), 3
 * `sumas-notables` (nueva: Σ, impares, cuadrados y cubos), 4 `diferencias` (segundo orden, término y suma), 5
 * `progresion-geometrica` (término y suma de una PG) y 6 `suma-infinita` (sumas parciales y |r| < 1). Objetos: la
 * gradería del coliseo del colegio, la pirámide de cubitos de doña Juana (hilo de la rama), la alcancía de Rosa, la
 * cadena de avisos del colegio y la tira de chocolate (pieza arit-sucesion, dibujos de prueba; ari-cubitos-3d).
 * Práctica por idea: plantillas/sucesiones-series. Cierre (1 dic): auditor y lector en frío hechos; calidad: 2.
 *
 * Letras (propuesta §6; def.letras): aₙ el término de lugar n; n el lugar o cuántos términos; m otro lugar; k el lugar que
 * recorre Σ; d la diferencia común (en la idea 4, el primer aumento); δ la segunda diferencia; r la razón (aviso en Lee:
 * no es un residuo); Sₙ la suma de los n primeros y S∞ la de una suma sin fin. × para multiplicar con números y letras
 * pegadas en las fórmulas, nunca «·» (el «   ·   » solo separa dos relaciones en una ecuación).
 *
 * REGLA DE COLORES DE LA UNIDAD: un color fijo por magnitud (docs/molde-unidad.md §5b; propuesta §7), en COLORES
 * (def.colores): naranja (c-o) «término», los valores de los términos (asientos, monedas, personas, trozos); turquesa
 * (c-i) «paso», d, r, δ y los aumentos; carmín (c-h) «lugar», n, m y k; violeta (c-f) «suma», Sₙ y S∞. En tinta: la copia
 * girada (sin relleno), lo que falta (punteado) y los números que se operan. Nada en verde. Cada ficha de color dice su
 * magnitud (m); contenido/teoria/aritmetica/sucesiones-y-series.test.js falla si una cambia de color.
 * Errores: ver el bloque de cada idea (AL34, E-MUL, AGR, PROI e INF documentados; RM2 parcial; los AT-* y RMP193,
 * hipótesis de aula).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: ver una progresión como una gradería, una pila o una cadena que crece, y su suma como medio bloque, una
 *     pirámide o una copia que se resta.
 *   Persona y condiciones: postulante de 5.º o de academia, celular de 360 px de gama baja, sin audio, con lápiz al lado.
 *   Resultado observable: halla términos y cuántos hay en una PA, suma una PA, usa las sumas notables, sigue y suma una
 *     sucesión de segundo orden, halla el término y la suma de una PG, y decide si una suma sin fin vale un número.
 *   Orden de atención: 1.º el objeto · 2.º la lectura · acción: el botón fijo.
 *   Estados: juego sin tocar · casos probados · misión lograda · predicción · coincide / no coincide · paso a paso ·
 *     caso nuevo · «No sé».
 *   Duda que resuelve: «¿por qué n − 1 y no n?» y «¿cómo una suma sin fin puede dar un número?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js')) : fabrica(root.Kit);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (x, d = 2) => Kit.formatear(x, d);

  // ---------- Colores de la unidad: un color fijo por magnitud (cabecera; lo comprueba la prueba de la unidad) ----------
  const COLORES = { termino: 'o', paso: 'i', lugar: 'h', suma: 'f' };
  const ent = x => Kit.formatear(x, 0);
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: typeof t === 'number' ? ent(t) : String(t), m: mg });
  const te = ficha('termino'), pa = ficha('paso'), lu = ficha('lugar'), su = ficha('suma');
  // aₙ, a₁, a₁₂: la a del término en naranja y su lugar como subíndice.
  const A = i => ({ sub: [te('a'), String(i)] });
  const S_ = i => ({ sub: [su('S'), String(i)] });
  const letra = L => ({ negrita: [L] });
  const SEP = '   ·   ';
  function azarU(s) {
    let z0 = (s * 2654435761 + 12345) >>> 0;
    const g = () => { z0 = (z0 + 0x6D2B79F5) >>> 0; let z = z0; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    g.ent = (lo, hi) => lo + Math.floor(g() * (hi - lo + 1));
    g.de = xs => xs[Math.floor(g() * xs.length)];
    return g;
  }
  // Cuatro opciones distintas: la correcta y los primeros distractores que dan otro valor (ninguno negativo ni roto).
  function opc(correcta, distractores, fmt = x => (typeof x === 'number' ? ent(x) : String(x))) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const x of distractores) {
      if (!x || x.valor === null || x.valor === undefined || (typeof x.valor === 'number' && (!Number.isFinite(x.valor) || x.valor < 0))) continue;
      const txt = fmt(x.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      ops.push({ id: x.id, texto: txt, error: x.error, siFuera: x.siFuera });
    }
    return ops.slice(0, 4);
  }
  function conCuatro(caso, r) {
    for (let i = 0; i < 4000; i++) { const c = caso(r); if (c && c.opciones.length >= 4) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  const SU = 'arit-sucesion';
  // La gradería: filas de asientos (la fila 1 abajo). xs: asientos por fila; o.ultima: rótulo de la última; o.pide: la
  // última punteada; o.copia: la copia girada al lado.
  const grada = (xs, o = {}) => ({ pieza: SU, estado: {}, datos: Object.assign({ objeto: 'graderia',
    filas: xs.map((x, i) => (x === null ? { salto: true }
      : { n: o.pide && i === xs.length - 1 ? 0 : x, tono: o.pide && i === xs.length - 1 ? 'hueco' : 'o', etiqueta: (o.etiquetas || [])[i] || `fila ${i + 1}`,
        cuenta: o.pide && i === xs.length - 1 ? '?' : o.sinCuenta ? undefined : ent(x) })) },
  o.copia ? { copia: xs.map((x, i) => (x === null ? 0 : xs[0] + xs[xs.length - 1] - x)) } : {}, o.corte ? { corte: o.corte } : {}, o.pie ? { pie: o.pie } : {}) });

  // ---------- Idea 1 (rehecha, 1 dic): el término de lugar n de una progresión aritmética ----------
  // Propuesta: docs/etapa10/propuesta-aritmetica.md §1 a §7. Conserva el id `progresion-aritmetica`, con otra Predice.
  // Objeto: la gradería del coliseo del colegio (arit-sucesion, dibujo de prueba). Cambia: los asientos de la fila 1, el
  // aumento d y las filas. · Permanece: cada fila tiene d más que la de adelante. · Progresa: de la fila 1 a la última
  // se suma d tantas veces como filas nuevas hay. · Se reserva: el camino al revés (cuántas filas, la Predice) y un
  // término desde otro que no es el primero. · Debe verse: con n filas hay n − 1 aumentos.
  // Errores: AT-NMENOS1 (cuenta los términos como saltos o al revés; RMP1 «puntos contra intervalos», hipótesis de aula)
  // · AT-DIVIDE (divide el último entre d, como si se empezara en 0) · AL34 (subir un lugar es sumar 1 al término:
  // documentado, 20 de 42 ingresantes a pedagogía en Chile, Aguerrea y otros 2022; fichas BR22 = BA22. El estudio lo mide
  // al hallar un término, a₁ + (k − 1): así va en «Ahora tú» (término de lugar k). En «cuántos términos» (Predice, 46 filas;
  // «Ahora tú») y en la idea 4 es el mismo error al revés, (último − primero) + 1: por transferencia, revisado el 1 dic) · RM2 (el término crece en
  // proporción al lugar, «objeto entero»: parcial, Stacey 1989) · AT-PRIMERO (toma un término conocido como el primero:
  // trampa de San Marcos 2021, pregunta 32) · AT-ENTRE-TERMINOS (divide entre los términos y no entre los saltos: San
  // Marcos 2025-II, 33) · AT-CERO-GANA (toma el día de resultado 0 como el de ganancia: San Marcos 2023-I, 33) · el resto,
  // hipótesis de aula.
  const D1 = {
    pa: 'Progresión aritmética: aₙ = a₁ + (n − 1)d',
    dif: 'Diferencia común: d = a₂ − a₁, un término menos el anterior',
    cuantos: 'Cantidad de términos: n = (aₙ − a₁) ÷ d + 1',
    dos: 'Desde otro término: aₙ = aₘ + (n − m)d',
    tres: 'Tres cifras: desde 100 hasta 999',
    gana: 'Gana si el resultado es mayor que 0; con 0, ni gana ni pierde',
  };
  // Casos de la Predice y los ejemplos: «Ahora tú» y «Así se resuelve» no los repiten.
  const USADOS1 = new Set(['5|3', '40|-6', '9|2', '4|5', '7|4', '12|3']);
  function casoTermino(r) {
    const baja = r() < 0.25;
    const p = baja ? r.ent(150, 300) : r.ent(2, 20), q = baja ? -r.ent(3, 9) : r.ent(2, 9), k = r.ent(15, 60);
    if (USADOS1.has(`${p}|${q}`)) return null;
    const u = p + (k - 1) * q, lista = `${ent(p)}, ${ent(p + q)}, ${ent(p + 2 * q)}, …`;
    return {
      pregunta: ['En la progresión ', te(lista), ', ¿cuál es el término de lugar ', lu(k), '?'],
      datos: [D1.pa, D1.dif],
      opciones: opc(u, [
        { id: 'saltos', valor: p + k * q, error: 'AT-NMENOS1', siFuera: `Sumar d está bien, pero ${k} veces es de más: del lugar 1 al ${k} hay ${k - 1} saltos, porque el primero no tiene salto.` },
        { id: 'uno', valor: p + k - 1, error: 'AL34', siFuera: `Contar ${k - 1} saltos está bien, pero cada salto suma ${ent(q)}, no 1: subir un lugar no es sumarle 1 al término.` },
        { id: 'prop', valor: q > 0 ? k * p : null, error: 'RM2', siFuera: `Multiplicar el primero por ${k} supone que el término crece en proporción al lugar, pero lo que se repite es sumar ${q}.` },
        { id: 'sin-a1', valor: (k - 1) * q, error: 'AT-SIN-PRIMERO', siFuera: `Los ${k - 1} saltos de ${ent(q)} están bien, pero falta empezar desde el primer término, ${ent(p)}.` },
      ]),
      solucion: { texto: `Del lugar 1 al ${k} hay ${k - 1} saltos de ${ent(q)}.`, ecuacion: [A(k), ` = ${ent(p)} + (${k} − 1) × ${q < 0 ? `(${ent(q)})` : q} = `, te(u)] },
    };
  }
  function casoCuantos(r) {
    const p = r.ent(2, 25), q = r.ent(2, 9), k = r.ent(12, 45), u = p + (k - 1) * q;
    if (USADOS1.has(`${p}|${q}`)) return null;
    return {
      pregunta: ['¿Cuántos términos tiene la progresión ', te(`${p}, ${p + q}, ${p + 2 * q}, …, ${ent(u)}`), '?'],
      datos: [D1.cuantos, D1.dif],
      opciones: opc(k, [
        { id: 'saltos', valor: k - 1, error: 'AT-NMENOS1', siFuera: `Contar ${k - 1} saltos de ${q} está bien, pero los términos son uno más: el primero no tiene salto.` },
        { id: 'divide', valor: u % q === 0 ? u / q : null, error: 'AT-DIVIDE', siFuera: `Dividir entre ${q} está bien, pero ${ent(u)} ÷ ${q} cuenta desde 0; la progresión empieza en ${p}.` },
        { id: 'uno', valor: u - p + 1, error: 'AL34', siFuera: `Restar el primero del último está bien, pero contar ${ent(u - p + 1)} supone que cada término suma 1; aquí suma ${q}.` },
        { id: 'mas', valor: k + 1, error: 'AT-NMENOS1', siFuera: `Los saltos son ${k - 1}, y con el primero se llega a ${k}: sumar dos veces el primero da uno de más.` },
      ], z => `${ent(z)} términos`),
      solucion: { texto: `Hay (${ent(u)} − ${p}) ÷ ${q} = ${k - 1} saltos, y un término más que saltos.`, ecuacion: [lu('n'), ` = ${k - 1} + 1 = `, lu(k)] },
    };
  }
  // Tipo de San Marcos 2025-II y 2021: dos términos lejanos dan d (entre los saltos, no entre los términos) y otro término.
  function casoDos(r, bloque = 0) {
    const m = r.ent(2, 6), saltos = r.ent(4, 10), nn = m + saltos, q = r.ent(2, 8), am = r.ent(5, 40), an = am + saltos * q;
    const t = r.ent(nn + 5, 40 + bloque);
    const at = am + (t - m) * q;
    const dTerm = (an - am) % (saltos + 1) === 0 ? (an - am) / (saltos + 1) : null;
    return {
      pregunta: ['En una progresión aritmética, ', A(m), ` = ${am} y `, A(nn), ` = ${an}. ¿Cuánto vale `, A(t), '?'],
      datos: [D1.dos],
      opciones: opc(at, [
        { id: 'primero', valor: am + (t - 1) * q, error: 'AT-PRIMERO', siFuera: `Hallar d = ${q} está bien, pero ${am} es el término de lugar ${m}, no el primero: desde él hay ${t - m} saltos.` },
        { id: 'terminos', valor: dTerm ? am + (t - m) * dTerm : null, error: 'AT-ENTRE-TERMINOS', siFuera: `Del lugar ${m} al ${nn} hay ${saltos} saltos; dividir entre ${saltos + 1}, los términos, da una d que no es.` },
        { id: 'saltos', valor: am + (t - m + 1) * q, error: 'AT-NMENOS1', siFuera: `d = ${q} está bien, pero del lugar ${m} al ${t} hay ${t - m} saltos, no ${t - m + 1}.` },
        { id: 'prop', valor: Number.isInteger(am * t / m) ? am * t / m : null, error: 'RM2', siFuera: `Aumentar ${am} en proporción al lugar supone que el término es proporcional a n, pero se suma d.` },
        { id: 'menos', valor: am + (t - m - 1) * q, error: 'AT-NMENOS1', siFuera: `d = ${q} está bien, pero del lugar ${m} al ${t} hay ${t - m} saltos, no ${t - m - 1}.` },
      ]),
      solucion: { texto: `Del lugar ${m} al ${nn} hay ${saltos} saltos: d = ${an - am} ÷ ${saltos} = ${q}. Del ${m} al ${t}, ${t - m} saltos.`, ecuacion: [A(t), ` = ${am} + ${t - m} × ${q} = `, te(at)] },
    };
  }
  // Tipo de San Marcos 2023-I: el resultado mejora lo mismo cada día; el primer día con ganancia (el de 0 no gana).
  function casoGana(r) {
    const q = r.ent(3, 12), exacto = r() < 0.5, P = exacto ? q * r.ent(5, 14) : q * r.ent(5, 14) + r.ent(1, q - 1);
    let dia = 1; while (-P + (dia - 1) * q <= 0) dia++;
    const cero = P % q === 0 ? P / q + 1 : null;
    return {
      pregunta: [`Un puesto nuevo pierde S/ ${P} el día 1, y cada día su resultado mejora S/ ${q}: pierde ${P - q}, luego ${P - 2 * q}… ¿Qué día gana por primera vez?`],
      datos: [D1.pa, D1.gana],
      opciones: opc(dia, [
        { id: 'cero', valor: cero, error: 'AT-CERO-GANA', siFuera: `El día ${cero} el resultado es justo 0: ese día deja de perder, pero todavía no gana.` },
        { id: 'divide', valor: Math.floor(P / q), error: 'AT-DIVIDE', siFuera: `${P} ÷ ${q} cuenta cuántas mejoras borran la pérdida, pero el día 1 no tiene mejora y falta pasar de 0.` },
        { id: 'antes', valor: dia - 1, error: 'AT-NMENOS1', siFuera: `El día ${dia - 1} el resultado todavía no pasa de 0.` },
        { id: 'despues', valor: dia + 1, error: 'AT-NMENOS1', siFuera: `El día ${dia + 1} ya gana, pero el día ${dia} también: es el primero.` },
      ], z => `El día ${z}`),
      solucion: { texto: `El resultado del día n es −${P} + (n − 1) × ${q}; el primero que pasa de 0 es el día ${dia}.`, ecuacion: [`−${P} + ${dia - 1} × ${q} = ${-P + (dia - 1) * q} > 0`] },
    };
  }
  // Examen: cuántos términos de tres cifras tiene una progresión que empieza con una cifra.
  function casoTresCifras(r) {
    const p = r.ent(1, 9), q = r.ent(3, 13);
    if (USADOS1.has(`${p}|${q}`) || (p === 3 && q === 7)) return null;
    const ks = []; for (let x = p; x <= 999; x += q) if (x >= 100) ks.push(x);
    const c = ks.length, lo = ks[0], hi = ks[c - 1];
    return {
      pregunta: ['¿Cuántos términos de tres cifras tiene la progresión ', te(`${p}, ${p + q}, ${p + 2 * q}, …`), '?'],
      datos: [D1.pa, D1.cuantos, D1.tres],
      opciones: opc(c, [
        { id: 'saltos', valor: c - 1, error: 'AT-NMENOS1', siFuera: `De ${lo} a ${hi} hay ${c - 1} saltos de ${q}; los términos son uno más.` },
        { id: 'divide', valor: Math.floor(899 / q), error: 'AT-DIVIDE', siFuera: `Dividir el tramo de 100 a 999 entre ${q} no cuenta términos: hay que ver cuál es el primero y el último de la progresión.` },
        { id: 'ultimo', valor: (hi - p) / q + 1, error: 'AT-DESDE-UNO', siFuera: `${hi} es el término de lugar ${(hi - p) / q + 1}, pero los primeros ${(lo - p) / q} tienen una o dos cifras y no cuentan.` },
        { id: 'mas', valor: c + 1, error: 'AT-NMENOS1', siFuera: `El primero de tres cifras es ${lo} y el último ${hi}: de uno a otro, ${c} términos.` },
      ], z => `${z} términos`),
      solucion: { texto: `El primero de tres cifras es ${lo} y el último, ${hi}.`, ecuacion: [`(${hi} − ${lo}) ÷ ${q} + 1 = `, lu(c)] },
    };
  }
  // Así se resuelve (idea 1): d desde dos términos y otro término, con números de otro rango que «Ahora tú».
  function resuelvePA(s) {
    const r = azarU(s + 900);
    const m = r.ent(3, 7), saltos = r.ent(5, 9), nn = m + saltos, q = r.ent(3, 9), am = r.ent(41, 80), an = am + saltos * q;
    const t = r.ent(45, 70), at = am + (t - m) * q;
    return {
      enunciado: ['En una progresión aritmética, ', A(m), ` = ${am} y `, A(nn), ` = ${an}. ¿Cuánto vale `, A(t), '?'],
      datos: [D1.dos],
      pasos: [
        { tipo: 'pide', texto: ['Piden el término de lugar ', lu(t), '. No sé el primero, pero sé dos términos.'] },
        { tipo: 'datos', texto: `Del lugar ${m} al ${nn} el término pasa de ${am} a ${an}.`, ecuacion: [A(m), ` = ${am}`, SEP, A(nn), ` = ${an}`] },
        { tipo: 'regla', texto: 'Entre dos lugares hay tantos saltos como la resta de los lugares; cada salto suma d.', ecuacion: [{ sub: [te('a'), 'n'] }, ' = ', { sub: [te('a'), 'm'] }, ' + (', lu('n'), ' − ', lu('m'), ')', pa('d')] },
        { tipo: 'cuentas', texto: `Del lugar ${m} al ${nn} hay ${saltos} saltos, así que d = ${an - am} ÷ ${saltos} = ${q}. Del ${m} al ${t} hay ${t - m} saltos.`,
          ecuacion: [A(t), ` = ${am} + ${t - m} × ${q} = ${am} + ${(t - m) * q} = `, te(at)] },
        { tipo: 'sentido', texto: `Comprueba con el otro término: del lugar ${nn} al ${t} hay ${t - nn} saltos, y ${an} + ${t - nn} × ${q} = ${at}. Cuadra.` },
      ],
      respuesta: [A(t), ' = ', te(at)],
    };
  }

  // Ejemplos resueltos (idea 1). Cuentas rehechas aparte (scratch e10/aritmetica/cuentas1.js, sin el código de la
  // unidad): 5 + 9 × 3 = 32; 34 − 40 = −6; 9 + 6 × 2 = 21; (79 − 4) ÷ 5 + 1 = 16; (100 − 7) ÷ 4 = 23,25; (42 − 17) ÷ 5 = 5;
  // 30 − 4 × 4 = 14; múltiplos de 7 de 105 a 294: 28; 30 − 1,5 × 12 = 12; (50 − 8) ÷ 3 + 1 = 15. Nivel 3: a₂ = 11,
  // a₁₂ = 61 → d = 5, a₃₀ = 151 (156 desde a₂ como primero, 146 con 27 saltos, 165 = 15 × 11, 61 + 18 × 5 = 151 no se
  // usa); −84 + 8 × 12 = 12 > 0 el día 9 (día 8: 0; 84 ÷ 12 = 7); 3 + 7k de tres cifras: de 101 a 997, 129 (128 saltos,
  // 899 ÷ 7 ≈ 128,4, el lugar de 997 es 143); a₅ = 13, d = 2 → a₁₂ = 27 (35 desde el 5.º como primero, 29 con 8 saltos,
  // 26 = 13 × 2, 31 = 13 + 9 × 2); de 8 a 50 con 6 en medio, 7 saltos: d = 6 (7, 5,25, 8 y 42 no).
  const EJEMPLOS_PA = [
    { nivel: 1, titulo: 'El décimo término',
      enunciado: 'En la progresión 5, 8, 11, 14, …, ¿cuál es el término de lugar 10?',
      datos: [D1.pa, D1.dif],
      solucion: [{ texto: ['Cada término suma ', pa('d'), ' = 8 − 5 = 3. Del lugar 1 al 10 hay 9 saltos de 3.'], ecuacion: [A(10), ' = 5 + 9 × 3 = ', te(32)] }],
      respuesta: [A(10), ' = ', te(32)] },
    { nivel: 1, titulo: 'Una progresión que baja',
      enunciado: '¿Cuál es la diferencia común de la progresión 40, 34, 28, 22, …?',
      datos: [D1.dif],
      solucion: [{ texto: 'Se resta un término menos el anterior. Sale negativa: cada término es 6 menos que el anterior.', ecuacion: [pa('d'), ' = 34 − 40 = ', pa(-6)] }],
      respuesta: [pa('d'), ' = ', pa(-6), ': baja de 6 en 6'] },
    { nivel: 1, titulo: 'La fila 7 de la gradería',
      enunciado: 'La fila 1 de una gradería tiene 9 asientos y cada fila tiene 2 más que la de adelante. ¿Cuántos asientos tiene la fila 7?',
      datos: [D1.pa],
      figura: grada([9, 11, 13, null, 21], { etiquetas: ['fila 1', 'fila 2', 'fila 3', '', 'fila 7'], pide: true }),
      solucion: [{ texto: 'De la fila 1 a la 7 hay 6 aumentos de 2 asientos.', ecuacion: [A(7), ' = 9 + 6 × 2 = ', te(21)] }],
      respuesta: [te('21 asientos')] },
    { nivel: 1, titulo: '¿Cuántos términos hay?',
      enunciado: '¿Cuántos términos tiene la progresión 4, 9, 14, …, 79?',
      datos: [D1.cuantos, D1.dif],
      solucion: [{ texto: ['Con ', pa('d'), ' = 5, los saltos de 4 a 79 son lo que sube entre 5, y hay un término más que saltos.'], ecuacion: ['(79 − 4) ÷ 5 = 15', SEP, lu('n'), ' = 15 + 1 = ', lu(16)] }],
      respuesta: [lu('16 términos')] },
    { nivel: 1, titulo: '¿Está el 100?',
      enunciado: '¿Es 100 un término de la progresión 7, 11, 15, 19, …?',
      datos: [D1.cuantos, 'Un lugar es un número entero: 1, 2, 3…'],
      solucion: [{ texto: 'Si estuviera, de 7 a 100 habría un número entero de saltos de 4. Pero (100 − 7) ÷ 4 = 23,25 no es entero.', ecuacion: ['99 < 100 < 103'] },
        { texto: 'Los términos vecinos son 7 + 23 × 4 = 99 y 99 + 4 = 103: el 100 queda en medio.' }],
      respuesta: 'No: queda entre 99 y 103' },
    { nivel: 2, titulo: 'La diferencia desde dos términos',
      enunciado: 'En una progresión aritmética, a₃ = 17 y a₈ = 42. ¿Cuál es la diferencia común?',
      datos: [D1.dos],
      solucion: [{ texto: 'Del lugar 3 al 8 hay 8 − 3 = 5 saltos, y el término sube 42 − 17 = 25.', ecuacion: [A(8), ' − ', A(3), ' = 5', pa('d')] },
        { texto: 'Cada salto vale lo mismo: 25 entre 5.', ecuacion: [pa('d'), ' = 25 ÷ 5 = ', pa(5)] }],
      respuesta: [pa('d'), ' = ', pa(5)] },
    { nivel: 2, titulo: 'El primero, hacia atrás',
      enunciado: 'En una progresión aritmética, a₅ = 30 y d = 4. ¿Cuál es el primer término?',
      datos: [D1.pa],
      solucion: [{ texto: 'Del lugar 1 al 5 hay 4 saltos de 4. Para volver al primero se quitan esos 4 saltos.', ecuacion: [A(1), ' = 30 − 4 × 4 = ', te(14)] },
        { texto: 'Comprobación: 14, 18, 22, 26, 30.' }],
      respuesta: [A(1), ' = ', te(14)] },
    { nivel: 2, titulo: 'Múltiplos de 7 en un tramo',
      enunciado: '¿Cuántos múltiplos de 7 hay entre 100 y 300?',
      datos: [D1.cuantos, 'Los múltiplos de 7 son 7 × 1, 7 × 2, 7 × 3…'],
      solucion: [{ texto: ['Los múltiplos de 7 forman una progresión con ', pa('d'), ' = 7. 100 ÷ 7 da 14 y sobra 2, así que el primero que pasa de 100 es 7 × 15; 300 ÷ 7 da 42 y sobra 6, así que el último es 7 × 42.'], ecuacion: ['7 × 15 = 105', SEP, '7 × 42 = 294'] },
        { texto: 'De 105 a 294 hay (294 − 105) ÷ 7 = 27 saltos, y un término más.', ecuacion: [lu('n'), ' = 27 + 1 = ', lu(28)] }],
      respuesta: [lu('28 múltiplos')] },
    { nivel: 2, titulo: 'La vela que se acorta',
      enunciado: 'Una vela mide 30 cm y se acorta 1,5 cm cada hora. ¿Después de cuántas horas mide 12 cm?',
      datos: ['Lo que mide después de h horas: 30 − 1,5h centímetros'],
      solucion: [{ texto: 'Tiene que acortarse 30 − 12 = 18 cm, a razón de 1,5 cm por hora.', ecuacion: ['18 ÷ 1,5 = 12'] },
        { texto: 'Comprobación: después de 12 horas mide 30 − 1,5 × 12 = 12 cm.' }],
      respuesta: [lu('Después de 12 horas')] },
    { nivel: 2, titulo: 'La semana del ahorro',
      enunciado: 'Rosa ahorra S/ 8 la semana 1 y cada semana S/ 3 más que la anterior. ¿En qué semana ahorra S/ 50?',
      datos: [D1.cuantos],
      solucion: [{ texto: 'De 8 a 50 hay (50 − 8) ÷ 3 = 14 aumentos. La semana 1 no tiene aumento.', ecuacion: [lu('n'), ' = 14 + 1 = ', lu(15)] },
        { texto: 'Comprobación: 8 + 14 × 3 = 50.' }],
      respuesta: [lu('En la semana 15')] },
    { nivel: 3, titulo: 'Dos términos lejanos',
      enunciado: 'En una progresión aritmética, a₂ = 11 y a₁₂ = 61. ¿Cuánto vale a₃₀?',
      alternativas: ['146', '151', '156', '165', '211'],
      datos: [D1.dos],
      solucion: [
        { texto: 'Del lugar 2 al 12 hay 10 saltos y el término sube 50: d = 5. Del lugar 2 al 30 hay 28 saltos.', ecuacion: [A(30), ' = 11 + 28 × 5 = ', te(151)] },
        { texto: ['Las trampas: ', letra('A'), ' cuenta 27 saltos; ', letra('C'), ' toma 11 como el primero (29 saltos); ', letra('D'), ' multiplica 11 por 15, como si creciera en proporción al lugar; ', letra('E'), ' suma 30 saltos a 61.'] },
      ],
      respuesta: [letra('B'), ': ', te(151)] },
    { nivel: 3, titulo: 'El primer día con ganancia',
      enunciado: 'Una panadería nueva pierde S/ 84 el día 1 y cada día su resultado mejora S/ 12. ¿Qué día gana por primera vez?',
      alternativas: ['El día 7', 'El día 8', 'El día 10', 'El día 6', 'El día 9'],
      datos: [D1.pa, D1.gana],
      solucion: [
        { texto: 'El resultado del día n es −84 + (n − 1) × 12. El día 8 vale −84 + 7 × 12 = 0: ni gana ni pierde. El día 9 vale 12.', ecuacion: ['−84 + 8 × 12 = 12 > 0'] },
        { texto: ['Las trampas: ', letra('A'), ' divide 84 entre 12; ', letra('B'), ' toma el día de resultado 0; ', letra('C'), ' y ', letra('D'), ' cuentan mal las mejoras.'] },
      ],
      respuesta: [letra('E'), ': ', lu('el día 9')] },
    { nivel: 3, titulo: 'Términos de tres cifras',
      enunciado: '¿Cuántos términos de tres cifras tiene la progresión 3, 10, 17, 24, …?',
      alternativas: ['128', '143', '129', '130', '900'],
      datos: [D1.pa, D1.cuantos, D1.tres],
      solucion: [
        { texto: 'Los términos son 3 + 7k. El primero de tres cifras es 101 (k = 14) y el último es 997 (k = 142).', ecuacion: ['(997 − 101) ÷ 7 + 1 = ', lu(129)] },
        { texto: ['Las trampas: ', letra('A'), ' cuenta los saltos; ', letra('B'), ' es el lugar de 997 y cuenta también los de una y dos cifras; ', letra('D'), ' suma uno de más; ', letra('E'), ' cuenta todos los números de tres cifras, como si cada término sumara 1.'] },
      ],
      respuesta: [letra('C'), ': ', lu('129 términos')] },
    { nivel: 3, titulo: 'Preguntas que valen más',
      enunciado: 'En un concurso, cada pregunta vale S/ 2 más que la anterior y la quinta vale S/ 13. ¿Cuánto vale la duodécima?',
      alternativas: ['S/ 27', 'S/ 35', 'S/ 29', 'S/ 26', 'S/ 31'],
      datos: [D1.dos],
      solucion: [
        { texto: 'Se cuenta desde la quinta: de la 5.ª a la 12.ª hay 7 saltos de 2.', ecuacion: [A(12), ' = 13 + 7 × 2 = ', te(27)] },
        { texto: ['Las trampas: ', letra('B'), ' toma la quinta como la primera; ', letra('C'), ' cuenta 8 saltos; ', letra('D'), ' duplica 13; ', letra('E'), ' cuenta 9 saltos.'] },
      ],
      respuesta: [letra('A'), ': ', te('S/ 27')] },
    { nivel: 3, titulo: 'Seis números en medio',
      enunciado: 'Entre 8 y 50 se ponen seis números para que los ocho formen una progresión aritmética. ¿Cuál es la diferencia común?',
      alternativas: ['7', '5,25', '8', '6', '42'],
      datos: [D1.pa],
      solucion: [
        { texto: 'Con 8 al inicio y 50 al final hay 8 términos, así que hay 7 saltos.', ecuacion: [pa('d'), ' = (50 − 8) ÷ 7 = ', pa(6)] },
        { texto: ['Las trampas: ', letra('A'), ' divide entre los 6 de en medio; ', letra('B'), ' divide entre los 8 términos; ', letra('C'), ' es el primero; ', letra('E'), ' es toda la subida, sin dividir.'] },
      ],
      respuesta: [letra('D'), ': ', pa('d'), ' = ', pa(6)] },
  ];

  const pa1 = {
    id: 'progresion-aritmetica',
    titulo: 'El término de lugar n',
    pregunta: '¿Cómo hallar un término lejano sin escribir todos los anteriores?',
    temas: ['Progresión aritmética y cantidad de términos'],
    pieza: SU,
    aprendizaje: 'Del lugar 1 al n hay n − 1 saltos de d: aₙ = a₁ + (n − 1)d. Al revés, n = (aₙ − a₁) ÷ d + 1.',
    actividad: 'Armar la gradería del coliseo eligiendo la fila 1, el aumento y las filas.',
    // Lee: la gradería (6, 8, 10, 12), término y lugar, la diferencia común (también negativa) y qué mirar. No dice cuántas
    // veces se suma d hasta el lugar n (eso lo descubre el juego) ni cuenta filas al revés (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'La gradería del coliseo', texto: 'En el coliseo del colegio, la fila 1 de la gradería tiene 6 asientos y cada fila tiene 2 más que la de adelante: 6, 8, 10, 12… Esa lista de números en orden es una sucesión.',
          pieza: SU, dibujo: { datos: grada([6, 8, 10, 12]).datos, estado: {} } },
        { titulo: 'Término y lugar', texto: 'Cada número de la lista es un término, y su lugar se cuenta: primero, segundo, tercero… El término de lugar n se escribe aₙ. En la gradería, los tres primeros:',
          ecuacion: [A(1), ' = 6', SEP, A(2), ' = 8', SEP, A(3), ' = 10'] },
        { titulo: 'La diferencia común', texto: ['Si de un término al siguiente siempre se suma lo mismo, la sucesión es una progresión aritmética. Lo que se suma es la diferencia común, ', pa('d'), ', y se halla restando un término menos el anterior. Puede ser negativa: 20, 17, 14… baja de 3 en 3.'],
          ecuacion: [pa('d'), ' = 8 − 6 = 2', SEP, pa('d'), ' = 17 − 20 = −3'] },
        { titulo: 'Qué mirar al jugar', texto: ['Cambia los asientos de la fila 1, el aumento ', pa('d'), ' y las filas ', lu('n'), '. Fíjate cuántas veces se suma el aumento desde la fila 1 hasta la última.'] },
      ],
    },
    ejemplos: EJEMPLOS_PA,
    juega: {
      pieza: SU,
      consigna: 'En el coliseo del colegio, cada fila de la gradería tiene la misma cantidad de asientos más que la de adelante.',
      mision: {
        texto: 'Arma una gradería de 8 filas cuya última fila tenga 30 asientos.',
        // Una sola manera en la grilla: a₁ + 7d = 30 con a₁ de 2 a 8 y d de 1 a 4 solo da a₁ = 2 y d = 4.
        logrado: v => v.n === 8 && v.a + 7 * v.d === 30,
        bien: 'Listo: 2 asientos en la fila 1 y siete aumentos de 4 llegan a 30.',
      },
      voz: 'Cuenta los aumentos, no las filas.',
      leyenda: [
        { s: A(1), t: 'los asientos de la fila 1' },
        { s: pa('d'), t: 'los asientos que aumenta cada fila' },
        { s: lu('n'), t: 'cuántas filas tiene la gradería' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Fila 1 (a₁)', color: 'c-o', min: 2, max: 8, paso: 1, inicio: 4, unidad: '', decimales: 0 },
        { id: 'd', etiqueta: 'Aumento (d)', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'n', etiqueta: 'Filas (n)', color: 'c-h', min: 2, max: 8, paso: 1, inicio: 5, unidad: '', decimales: 0 },
      ],
      dibujo: v => grada(Array.from({ length: v.n }, (_, i) => v.a + i * v.d)),
      lectura: v => [`Fila ${v.n}: `, te(v.a), ` + (${v.n} − 1) × `, pa(v.d), ' = ', te(v.a + (v.n - 1) * v.d), ' asientos'],
      minimo: 3,
    },
    predice: {
      pieza: SU,
      pregunta: 'Otra gradería tiene 12 asientos en la fila 1, cada fila tiene 3 más que la de adelante y la última tiene 57. ¿Cuántas filas tiene?',
      datos: ['a₁ = 12 asientos; d = 3 asientos', 'Última fila: 57 asientos'],
      voz: 'Piensa qué tiene la fila 1 que no tienen las demás.',
      opciones: [
        { id: 'c', texto: '16 filas', correcta: true },
        { id: 'aumentos', texto: '15 filas', error: 'AT-NMENOS1', siFuera: 'De 12 a 57 hay 45 asientos más, y 45 ÷ 3 = 15 aumentos: eso está bien. Pero la fila 1 no tiene aumento, así que las filas son una más.' },
        { id: 'divide', texto: '19 filas', error: 'AT-DIVIDE', siFuera: 'Dividir entre 3 está bien, pero 57 ÷ 3 = 19 cuenta como si la fila 1 tuviera 0 asientos; esta empieza con 12.' },
        { id: 'uno', texto: '46 filas', error: 'AL34', siFuera: 'Restar 57 − 12 está bien, pero contar 46 supone que cada fila tiene 1 asiento más; aquí cada fila tiene 3 más.' },
      ],
      dibujo: grada([12, 15, null, 57], { etiquetas: ['fila 1', 'fila 2', '', 'última'], corte: 30 }),
      revelar: grada([12, 15, null, 57], { etiquetas: ['fila 1', 'fila 2', '', 'fila 16'], corte: 30 }),
      coincide: 'Coincide: 45 asientos más son 15 aumentos de 3, y con la fila 1 son 16 filas.',
      noCoincide: 'Revisemos cuántos aumentos hay y qué pasa con la fila 1.',
    },
    mira: {
      haz: ['Cuenta los aumentos', 'Suma la fila 1', 'Comprueba al revés'],
      pieza: SU,
      datos: grada([12, 15, null, 57], { etiquetas: ['fila 1', 'fila 2', '', 'fila 16'], corte: 30 }).datos,
      voz: 'Primero los aumentos; después, las filas.',
      pasos: [
        { estado: {}, texto: 'Se resta la fila 1 de la última: eso es lo que creció la gradería.', ecuacion: ['57 − 12 = 45'] },
        { estado: {}, texto: 'Cada fila aumenta 3: lo que creció, entre 3, da los aumentos.', ecuacion: ['45 ÷ 3 = 15'] },
        { estado: {}, texto: 'Cada aumento crea una fila nueva, y la fila 1 ya estaba: las filas son una más que los aumentos.', ecuacion: [lu('n'), ' = 15 + 1 = ', lu(16)] },
        { estado: {}, texto: 'Al revés se comprueba: la fila 16 tiene los 12 de la fila 1 y 15 aumentos de 3.', ecuacion: [A(16), ' = 12 + 15 × 3 = ', te(57)] },
      ],
    },
    regla: {
      texto: 'En una progresión aritmética cada término es el anterior más d. Del lugar 1 al lugar n hay n − 1 saltos de d: así sale el término de lugar n. Al revés, el último menos el primero, entre d, da los saltos, y los términos son uno más. Desde otro término conocido se cuentan los saltos hasta el pedido.',
      dibujo: grada([12, 15, 18, null, 57], { etiquetas: ['fila 1', 'fila 2', 'fila 3', '', 'fila 16'], corte: 30 }),
      ecuacion: [{ sub: [te('a'), 'n'] }, ' = ', A(1), ' + ', { llave: ['(', lu('n'), ' − 1)', pa('d')], nota: 'saltos', color: 'c-i' }, SEP, lu('n'), ' = ', { frac: [[{ sub: [te('a'), 'n'] }, ' − ', A(1)], pa('d')] }, ' + 1', SEP, { sub: [te('a'), 'n'] }, ' = ', { sub: [te('a'), 'm'] }, ' + (', lu('n'), ' − ', lu('m'), ')', pa('d')],
      condicion: 'la diferencia entre dos términos seguidos es siempre la misma, d. Si d es negativa, los términos bajan.',
      voz: 'Los saltos son uno menos que los términos.',
    },
    // En el mundo: las tallas europeas de zapatos, que suben de a un punto de París (2/3 cm). Números propios: tallas 38 y
    // 41 en el párrafo, 39 y 45 en la pregunta (la Predice es de filas de una gradería).
    mundo: {
      hecho: 'Cada talla europea de zapato alarga 2/3 de centímetro',
      parrafos: [
        'Las tallas de zapato europeas, que también se usan en las tiendas del Perú, se miden en puntos de París: un punto mide 2/3 de centímetro, unos 6,7 mm. Cada talla entera es un punto más larga que la anterior, así que los largos de las tallas forman una progresión aritmética.',
        ['Por eso entre la talla 38 y la 41 no hay 3 cm de diferencia, sino tres saltos de 2/3 de centímetro:',
          { linea: ['3 × ', { frac: ['2', '3'] }, ' cm = 2 cm'] },
          'Los saltos se cuentan restando las tallas: la talla de partida no es un salto.'],
      ],
      pregunta: {
        texto: '¿Cuánto más largo es el molde de una talla 45 que el de una talla 39?',
        opciones: [
          { id: 'c', texto: '4 cm, seis saltos de 2/3 cm', correcta: true },
          { id: 'cm', texto: '6 cm, un centímetro por talla', error: 'AT-UNIDAD-SALTO',
            siFuera: 'Es cierto que hay seis tallas de diferencia, pero cada salto mide 2/3 de centímetro, no 1 cm.' },
          { id: 'siete', texto: 'Unos 4,7 cm, siete saltos de 2/3 cm', error: 'AT-NMENOS1',
            siFuera: 'Es cierto que de la 39 a la 45 hay siete tallas, pero los saltos son seis: la talla 39 es la de partida.' },
          { id: 'prop', texto: '30 cm, porque la talla 45 son 45 puntos', error: 'RM2',
            siFuera: 'Es cierto que la talla cuenta puntos, pero lo que se pregunta es la diferencia, y esa sale de restar las tallas.' },
        ],
        porque: 'De la talla 39 a la 45 hay 45 − 39 = 6 saltos de 2/3 de centímetro, y 6 × 2/3 cm = 4 cm.',
      },
      fuente: 'Punto de París (2/3 cm por talla entera) del sistema europeo de tallas de calzado; Wikipedia, «Paris point» y «Shoe size».',
    },
    // Así se resuelve: d desde dos términos lejanos y otro término. «Ahora tú»: el término de lugar k, cuántos términos, el
    // mismo tipo de dos términos con otros rangos, el primer día con ganancia y los términos de tres cifras (examen).
    resuelve: { pieza: SU, generar: resuelvePA },
    ahoraTu: {
      voz: 'Cuenta los saltos: uno menos que los términos.',
      generar(sem) {
        const r = azarU(sem + 41), tipo = sem % 5;
        const casos = [casoTermino, casoCuantos, casoDos, casoGana, casoTresCifras];
        return conCuatro(casos[tipo], r);
      },
    },
  };

  // ---------- Idea 2 (rehecha, 1 dic): la suma de una progresión aritmética ----------
  // Conserva el id `suma-rectangulo` (vino de Las cuatro operaciones con las sumatorias, mudadoSum), con otra Predice.
  // Objeto: la gradería y su copia girada. Cambia: a₁, d, las filas y si va la copia. · Permanece: cada fila del bloque
  // junta un término con su pareja del otro extremo. · Progresa: la gradería sola → con la copia, un bloque de filas
  // iguales → la mitad. · Se reserva: contar las filas antes de sumar (la Predice) y un tramo que no empieza en el primero.
  // · Debe verse: todas las filas del bloque miden a₁ + aₙ.
  // Errores: RMP193 (olvida el «÷ 2»: hipótesis, docs/investigacion/codigos-rm-procesos.md) · AT-NMENOS1 (una fila de
  // menos) · AT-SUMA (toma todos los términos como el último o el primero) · AT-PRIMERO (el término conocido como primero:
  // San Marcos 2021, 32) · AT-DESDE-UNO (suma desde 1 cuando el tramo empieza en m) · AT-REPARTO-IGUAL (reparte como si
  // todos recibieran lo mismo) · el resto, hipótesis de aula.
  const D2 = {
    suma: 'Suma de una progresión aritmética: Sₙ = (a₁ + aₙ)n ÷ 2',
    an: 'Término de lugar n: aₙ = a₁ + (n − 1)d',
    cuantos: 'Cantidad de términos: n = (aₙ − a₁) ÷ d + 1',
    gauss: '1 + 2 + … + n = n(n + 1) ÷ 2',
    seguidos: 'De m hasta t, de 1 en 1, hay t − m + 1 números',
  };
  const sumaPA = (p, q, k) => k * (2 * p + (k - 1) * q) / 2;
  function casoSumaLista(r) {
    const p = r.ent(2, 15), q = r.ent(2, 7), k = r.ent(12, 30), u = p + (k - 1) * q, S = k * (p + u) / 2;
    if ((p === 3 && q === 4) || (p === 5 && q === 4) || (p === 3 && q === 7) || (p === 2 && q === 5)) return null;
    return {
      pregunta: ['¿Cuánto suma ', te(`${p} + ${p + q} + ${p + 2 * q} + … + ${u}`), '?'],
      datos: [D2.suma, D2.cuantos],
      opciones: opc(S, [
        { id: 'mitad', valor: k * (p + u), error: 'RMP193', siFuera: `${k} parejas de ${p + u} están bien, pero ese es el bloque con la copia girada: la suma es la mitad.` },
        { id: 'fila', valor: (k - 1) * (p + u) / 2, error: 'AT-NMENOS1', siFuera: `Hay ${k - 1} saltos de ${q}, pero los términos son ${k}: con uno menos falta un término.` },
        { id: 'ultimo', valor: k * u, error: 'AT-SUMA', siFuera: `${k} términos está bien, pero no todos valen ${u}: solo el último.` },
      ]),
      solucion: { texto: `De ${p} a ${u} hay (${u} − ${p}) ÷ ${q} + 1 = ${k} términos.`, ecuacion: [S_('n'), ` = (${p} + ${u}) × ${k} ÷ 2 = `, su(S)] },
    };
  }
  function casoPrimeros(r) {
    const p = r.ent(1, 20), q = r.ent(2, 9), k = r.ent(10, 40), u = p + (k - 1) * q, S = sumaPA(p, q, k);
    return {
      pregunta: ['¿Cuánto suman los ', lu(k), ' primeros términos de ', te(`${p}, ${p + q}, ${p + 2 * q}, …`), '?'],
      datos: [D2.suma, D2.an],
      opciones: opc(S, [
        { id: 'saltos', valor: k * (p + p + k * q) / 2, error: 'AT-NMENOS1', siFuera: `La fórmula de la suma está bien, pero el término ${k} es ${p} + ${k - 1} × ${q} = ${u}: tiene ${k - 1} saltos, no ${k}.` },
        { id: 'mitad', valor: k * (p + u), error: 'RMP193', siFuera: `Con el primero y el último, ${p} + ${u}, está bien, pero falta dividir entre 2: ese es el bloque con la copia.` },
        { id: 'ultimo', valor: k * u, error: 'AT-SUMA', siFuera: `El término ${k} es ${u}, pero los demás valen menos: no se multiplica el último por ${k}.` },
      ]),
      solucion: { texto: `El término ${k} es ${p} + ${k - 1} × ${q} = ${u}.`, ecuacion: [S_('n'), ` = (${p} + ${u}) × ${k} ÷ 2 = `, su(S)] },
    };
  }
  function casoGauss(r) {
    const N = r.ent(20, 200);
    if (N === 30 || N === 20) return null;
    const S = N * (N + 1) / 2;
    return {
      pregunta: ['¿Cuánto es 1 + 2 + 3 + … + ', lu(N), '?'],
      datos: [D2.gauss],
      opciones: opc(S, [
        { id: 'mitad', valor: N * (N + 1), error: 'RMP193', siFuera: `${N} parejas de ${N + 1} están bien, pero eso cuenta la lista dos veces: falta dividir entre 2.` },
        { id: 'menos', valor: N * (N - 1) / 2, error: 'AT-NMENOS1', siFuera: `Ese resultado suma solo hasta ${N - 1}: se dejó fuera el último número.` },
        { id: 'cuadrado', valor: N % 2 === 0 ? N * N / 2 : null, error: 'AT-CUADRADO-MITAD', siFuera: `Cada pareja suma ${N + 1}, no ${N}: con ${N} × ${N} ÷ 2 falta una columna del bloque.` },
        { id: 'ultimo', valor: N * N, error: 'AT-SUMA', siFuera: `No todos valen ${N}: solo el último. Los números van de 1 a ${N}.` },
      ]),
      solucion: { texto: `Son ${N} números; cada pareja del primero con el último suma ${N + 1}.`, ecuacion: [`${N} × ${N + 1} ÷ 2 = `, su(S)] },
    };
  }
  function casoTramo(r) {
    const m = r.ent(11, 60), t = m + r.ent(15, 60), c = t - m + 1, S = (m + t) * c / 2;
    if (m === 21 && t === 60) return null;
    return {
      pregunta: ['¿Cuánto suman todos los números enteros desde ', te(m), ' hasta ', te(t), '?'],
      datos: [D2.suma, D2.seguidos],
      opciones: opc(S, [
        { id: 'sin1', valor: (m + t) * (t - m) / 2, error: 'AT-NMENOS1', siFuera: `De ${m} a ${t} hay ${t - m} saltos, pero los números son ${c}: los dos extremos cuentan.` },
        { id: 'desde1', valor: t * (t + 1) / 2, error: 'AT-DESDE-UNO', siFuera: `Esa es la suma desde 1 hasta ${t}: también suma los números menores que ${m}.` },
        { id: 'mitad', valor: (m + t) * c, error: 'RMP193', siFuera: `${c} parejas de ${m + t} están bien, pero eso es el doble de la suma.` },
      ]),
      solucion: { texto: `Son ${t} − ${m} + 1 = ${c} números; el primero y el último suman ${m + t}.`, ecuacion: [`(${m} + ${t}) × ${c} ÷ 2 = `, su(S)] },
    };
  }
  // Examen (San Marcos 2019-II, 36): un reparto que crece en progresión aritmética y agota un total. Se prueba n.
  function casoReparto(r) {
    const k = r.ent(6, 16), p = r.de([10, 15, 20, 25, 40, 50]), q = r.de([2, 5, 10]);
    if (k === 12 && p === 30) return null;
    const u = p + (k - 1) * q, T = sumaPA(p, q, k);
    return {
      pregunta: [`Se reparten S/ ${ent(T)} entre varias personas: la primera recibe S/ ${p} y cada una S/ ${q} más que la anterior, hasta agotar todo. ¿Cuántas personas reciben?`],
      datos: [D2.suma, D2.an],
      opciones: opc(k, [
        { id: 'menos', valor: k - 1, error: 'AT-NMENOS1', siFuera: `Con ${k - 1} personas se reparten solo S/ ${ent(sumaPA(p, q, k - 1))}: falta repartir.` },
        { id: 'mas', valor: k + 1, error: 'AT-NMENOS1', siFuera: `Con ${k + 1} personas harían falta S/ ${ent(sumaPA(p, q, k + 1))}: no alcanza.` },
        { id: 'igual', valor: T % p === 0 ? T / p : null, error: 'AT-REPARTO-IGUAL', siFuera: `Dividir entre ${p} reparte como si todos recibieran S/ ${p}, pero cada uno recibe S/ ${q} más que el anterior.` },
        { id: 'dos', valor: 2 * k, error: 'RMP193', siFuera: `Si cada pareja del primero con el último suma S/ ${p + u}, hay ${k} personas, no el doble: la suma es la mitad del bloque.` },
      ], z => `${z} personas`),
      solucion: { texto: `Con ${k} personas, la última recibe ${p} + ${k - 1} × ${q} = ${u}.`, ecuacion: [`(${p} + ${u}) × ${k} ÷ 2 = ${ent(T)}`] },
    };
  }
  // Así se resuelve (idea 2): la suma de un tramo que no empieza en el primer término (San Marcos 2021, 32).
  function resuelveSuma(s) {
    const r = azarU(s + 900);
    const p = r.ent(2, 12), q = r.ent(2, 6), m = r.ent(4, 9), t = m + r.ent(8, 15);
    const am = p + (m - 1) * q, at = p + (t - 1) * q, c = t - m + 1, S = (am + at) * c / 2;
    return {
      enunciado: ['En la progresión ', te(`${p}, ${p + q}, ${p + 2 * q}, …`), ', ¿cuánto suman los términos desde el de lugar ', lu(m), ' hasta el de lugar ', lu(t), '?'],
      datos: [D2.suma, D2.an],
      pasos: [
        { tipo: 'pide', texto: ['Piden una suma que no empieza en el primer término: desde ', A(m), ' hasta ', A(t), '.'] },
        { tipo: 'datos', texto: `El primer término es ${p} y cada término suma ${q}.`, ecuacion: [A(1), ` = ${p}`, SEP, pa('d'), ` = ${q}`] },
        { tipo: 'regla', texto: 'El tramo también es una progresión aritmética: se suma con su primero, su último y cuántos términos tiene.', ecuacion: [su('S'), ' = (primero + último) × cantidad ÷ 2'] },
        { tipo: 'cuentas', texto: `El primero del tramo es ${A_txt(m)} = ${p} + ${m - 1} × ${q} = ${am}; el último, ${A_txt(t)} = ${p} + ${t - 1} × ${q} = ${at}. Del lugar ${m} al ${t} hay ${t} − ${m} + 1 = ${c} términos.`,
          ecuacion: [su('S'), ` = (${am} + ${at}) × ${c} ÷ 2 = `, su(S)] },
        { tipo: 'sentido', texto: `Comprueba restando: la suma de los ${t} primeros menos la de los ${m - 1} primeros da ${ent(sumaPA(p, q, t))} − ${ent(sumaPA(p, q, m - 1))} = ${ent(S)}. Cuadra.` },
      ],
      respuesta: [su('S'), ' = ', su(S)],
    };
  }
  // «a₁₂» en texto corrido (los pasos son texto, no ecuación).
  const SUBD = '₀₁₂₃₄₅₆₇₈₉', A_txt = i => 'a' + String(i).split('').map(c => SUBD[+c]).join('');

  // Ejemplos resueltos (idea 2). Cuentas rehechas aparte (cuentas2 en scratch e10/aritmetica): 4 + … + 12 = 40;
  // 1 + … + 30 = 465; S₁₀ de 2, 5, 8 = 155 (a₁₀ = 29); 9 filas de 10 a 26: 162; 50, 47, … a₁₂ = 17, S = 402; 5 + … + 81:
  // 20 términos, 860; 21 + … + 60: 40 números, 1 620; 15 semanas de 5 en +2: a₁₅ = 33, 285; lugares 6 a 15 de 4, 7, 10:
  // 19 y 46, 325; S₈ = 168 con a₁ = 7: d = 4. Nivel 3: reparto de 690 con 30 y +5: 12 (11 → 605, 13 → 780; 690 ÷ 30 = 23;
  // sin el ÷ 2: 690 ÷ 115 = 6); el mensajero: a₄ = 14, d = 3 → a₁ = 5, a₁₀ = 32, 185 (desde 14: 275; sin mitad: 370; 10 × 32 = 320;
  // con 9: 153); 6 + 10 + … hasta 336: 12 (a₁₂ = 50; 336 ÷ 6 = 56; 336 ÷ 4 = 84); múltiplos de 3 de dos cifras: 12 a 99,
  // 30 términos, 1 665 (3 330; 10 a 99: 4 905; 30 × 99 = 2 970; 29 términos: 1 566); 15 términos con central 34: 510
  // (255, 34 × 14 = 476, 1 020, 68).
  const EJEMPLOS_SUMA = [
    { nivel: 1, titulo: 'Los asientos de cinco filas',
      enunciado: 'Una gradería tiene 4, 6, 8, 10 y 12 asientos en sus cinco filas. ¿Cuántos asientos tiene en total?',
      datos: [D2.suma],
      figura: grada([4, 6, 8, 10, 12]),
      solucion: [{ texto: 'El primero y el último suman 4 + 12 = 16, y hay 5 filas.', ecuacion: [S_(5), ' = 16 × 5 ÷ 2 = ', su(40)] }],
      respuesta: [su('40 asientos')] },
    { nivel: 1, titulo: 'Del 1 al 30',
      enunciado: '¿Cuánto es 1 + 2 + 3 + … + 30?',
      datos: [D2.gauss],
      solucion: [{ texto: 'Son 30 números, y cada pareja del primero con el último suma 31.', ecuacion: ['30 × 31 ÷ 2 = ', su(465)] }],
      respuesta: [su(465)] },
    { nivel: 1, titulo: 'Los diez primeros',
      enunciado: '¿Cuánto suman los 10 primeros términos de 2, 5, 8, 11, …?',
      datos: [D2.suma, D2.an],
      solucion: [{ texto: 'El término 10 es 2 + 9 × 3 = 29.', ecuacion: [A(10), ' = ', te(29)] },
        { texto: 'Con el primero y el último:', ecuacion: [S_(10), ' = (2 + 29) × 10 ÷ 2 = ', su(155)] }],
      respuesta: [S_(10), ' = ', su(155)] },
    { nivel: 1, titulo: 'Gradería de nueve filas',
      enunciado: 'Una gradería de 9 filas tiene 10 asientos en la fila 1 y 26 en la última, y cada fila tiene 2 más que la de adelante. ¿Cuántos asientos tiene?',
      datos: [D2.suma],
      figura: grada([10, 12, null, 26], { etiquetas: ['fila 1', 'fila 2', '', 'fila 9'] }),
      solucion: [{ texto: 'Cada pareja del primero con el último suma 10 + 26 = 36, y hay 9 filas.', ecuacion: [S_(9), ' = 36 × 9 ÷ 2 = ', su(162)] }],
      respuesta: [su('162 asientos')] },
    { nivel: 1, titulo: 'Una progresión que baja',
      enunciado: '¿Cuánto suman los 12 primeros términos de 50, 47, 44, …?',
      datos: [D2.suma, D2.an],
      solucion: [{ texto: ['Aquí ', pa('d'), ' = −3. El término 12 es 50 + 11 × (−3) = 17.'], ecuacion: [S_(12), ' = (50 + 17) × 12 ÷ 2 = ', su(402)] }],
      respuesta: [S_(12), ' = ', su(402)] },
    { nivel: 2, titulo: 'Contar antes de sumar',
      enunciado: '¿Cuánto suma 5 + 9 + 13 + … + 81?',
      datos: [D2.suma, D2.cuantos],
      solucion: [{ texto: 'Primero, cuántos términos: de 5 a 81 hay (81 − 5) ÷ 4 = 19 saltos, así que son 20 términos.', ecuacion: [lu('n'), ' = 19 + 1 = 20'] },
        { texto: 'Después, la suma:', ecuacion: [S_(20), ' = (5 + 81) × 20 ÷ 2 = ', su(860)] }],
      respuesta: [su(860)] },
    { nivel: 2, titulo: 'Del 21 al 60',
      enunciado: '¿Cuánto suman todos los números enteros desde 21 hasta 60?',
      datos: [D2.suma, D2.seguidos],
      solucion: [{ texto: 'Son 60 − 21 + 1 = 40 números, y el primero con el último suman 81.', ecuacion: ['(21 + 60) × 40 ÷ 2 = ', su('1 620')] },
        { texto: 'Otra forma: de 1 a 60 suman 1 830, y de 1 a 20 suman 210. La resta da lo mismo.', ecuacion: ['1 830 − 210 = 1 620'] }],
      respuesta: [su('1 620')] },
    { nivel: 2, titulo: 'Quince semanas de ahorro',
      enunciado: 'Rosa ahorra S/ 5 la semana 1 y cada semana S/ 2 más que la anterior. ¿Cuánto ahorra en 15 semanas?',
      datos: [D2.suma, D2.an],
      solucion: [{ texto: 'La semana 15 ahorra 5 + 14 × 2 = 33 soles.', ecuacion: [A(15), ' = ', te(33)] },
        { texto: 'Lo ahorrado en las 15 semanas:', ecuacion: [S_(15), ' = (5 + 33) × 15 ÷ 2 = ', su(285)] }],
      respuesta: [su('S/ 285')] },
    { nivel: 2, titulo: 'Un tramo de la lista',
      enunciado: 'En la progresión 4, 7, 10, …, ¿cuánto suman los términos desde el de lugar 6 hasta el de lugar 15?',
      datos: [D2.suma, D2.an],
      solucion: [{ texto: 'El tramo va de a₆ = 4 + 5 × 3 = 19 hasta a₁₅ = 4 + 14 × 3 = 46, y tiene 15 − 6 + 1 = 10 términos.' },
        { texto: 'Se suma como cualquier progresión:', ecuacion: ['(19 + 46) × 10 ÷ 2 = ', su(325)] }],
      respuesta: [su(325)] },
    { nivel: 2, titulo: 'La diferencia desde la suma',
      enunciado: 'En una progresión aritmética, a₁ = 7 y la suma de los 8 primeros términos es 168. ¿Cuál es la diferencia común?',
      datos: [D2.suma, D2.an],
      solucion: [{ texto: 'El último es a₈ = 7 + 7d. La suma da 168:', ecuacion: ['(7 + 7 + 7', pa('d'), ') × 8 ÷ 2 = 168'] },
        { texto: 'Entonces (14 + 7d) × 4 = 168, así que 14 + 7d = 42 y 7d = 28.', ecuacion: [pa('d'), ' = 28 ÷ 7 = ', pa(4)] }],
      respuesta: [pa('d'), ' = ', pa(4)] },
    { nivel: 3, titulo: 'Un reparto que se agota',
      enunciado: 'Se reparten S/ 690 entre varios hermanos: el primero recibe S/ 30 y cada uno S/ 5 más que el anterior, hasta agotar todo. ¿Cuántos hermanos son?',
      alternativas: ['11', '13', '23', '12', '6'],
      datos: [D2.suma, D2.an],
      solucion: [
        { texto: 'Con n hermanos, el último recibe 30 + (n − 1) × 5. Se prueba n = 12: el último recibe 85, y la suma es (30 + 85) × 12 ÷ 2 = 690.', ecuacion: ['(30 + 85) × 12 ÷ 2 = 690'] },
        { texto: ['Las trampas: con ', letra('A'), ' se reparten 605 y falta dinero; con ', letra('B'), ' harían falta 780; ', letra('C'), ' reparte como si todos recibieran S/ 30, y ', letra('E'), ' olvida dividir entre 2: (30 + 85) × n = 690 da n = 6.'] },
      ],
      respuesta: [letra('D'), ': ', lu('12 hermanos')] },
    { nivel: 3, titulo: 'El mensajero de los pisos',
      enunciado: 'Por cada piso que sube, un mensajero cobra S/ 3 más que por el anterior; por el piso 4 cobra S/ 14. ¿Cuánto cobra en total por los pisos 1 al 10?',
      alternativas: ['S/ 185', 'S/ 275', 'S/ 370', 'S/ 320', 'S/ 153'],
      datos: [D2.suma, D1.dos],
      solucion: [
        { texto: 'El piso 4 no es el primero: a₁ = 14 − 3 × 3 = 5, y a₁₀ = 5 + 9 × 3 = 32.', ecuacion: [S_(10), ' = (5 + 32) × 10 ÷ 2 = ', su(185)] },
        { texto: ['Las trampas: ', letra('B'), ' toma S/ 14 como el primer cobro; ', letra('C'), ' no divide entre 2; ', letra('D'), ' cobra todos los pisos como el décimo; ', letra('E'), ' suma solo 9 pisos.'] },
      ],
      respuesta: [letra('A'), ': ', su('S/ 185')] },
    { nivel: 3, titulo: 'Cuántos sumar para llegar',
      enunciado: '¿Cuántos términos de 6 + 10 + 14 + … hay que sumar para que la suma dé 336?',
      alternativas: ['11', '13', '56', '84', '12'],
      datos: [D2.suma, D2.an],
      solucion: [
        { texto: 'Con n términos, el último es 6 + (n − 1) × 4. Se prueba n = 12: el último es 50 y la suma es (6 + 50) × 12 ÷ 2 = 336.', ecuacion: ['(6 + 50) × 12 ÷ 2 = 336'] },
        { texto: ['Las trampas: con ', letra('A'), ' la suma es 286 y con ', letra('B'), ', 390; ', letra('C'), ' divide 336 entre 6, como si todos valieran 6; ', letra('D'), ' divide entre la diferencia, 4.'] },
      ],
      respuesta: [letra('E'), ': ', lu('12 términos')] },
    { nivel: 3, titulo: 'Múltiplos de 3 de dos cifras',
      enunciado: '¿Cuánto suman todos los múltiplos de 3 que tienen dos cifras?',
      alternativas: ['3 330', '4 905', '1 665', '2 970', '1 566'],
      datos: [D2.suma, D2.cuantos],
      solucion: [
        { texto: 'El primero de dos cifras es 12, porque 9 tiene una sola, y el último es 99. Van de 12 a 99 de 3 en 3: (99 − 12) ÷ 3 + 1 = 30 términos.', ecuacion: ['(12 + 99) × 30 ÷ 2 = ', su('1 665')] },
        { texto: ['Las trampas: ', letra('A'), ' no divide entre 2; ', letra('B'), ' suma todos los números de dos cifras; ', letra('D'), ' toma todos como el 99; ', letra('E'), ' cuenta 29 términos y deja fuera el 99.'] },
      ],
      respuesta: [letra('C'), ': ', su('1 665')] },
    { nivel: 3, titulo: 'Con el término del medio',
      enunciado: 'Una progresión aritmética tiene 15 términos, y el del medio, el octavo, vale 34. ¿Cuánto suman los 15 términos?',
      alternativas: ['255', '510', '476', '1 020', '68'],
      datos: [D2.suma, 'En una progresión aritmética, a₁ + a₁₅ = a₂ + a₁₄ = … = 2a₈'],
      solucion: [
        { texto: 'Cada pareja que se aleja igual del medio suma lo mismo que el doble del central: a₁ + a₁₅ = 2 × 34 = 68.', ecuacion: [S_(15), ' = 68 × 15 ÷ 2 = 15 × 34 = ', su(510)] },
        { texto: ['Las trampas: ', letra('A'), ' divide otra vez entre 2; ', letra('C'), ' multiplica por 14; ', letra('D'), ' no divide entre 2; ', letra('E'), ' es solo una pareja.'] },
      ],
      respuesta: [letra('B'), ': ', su(510)] },
  ];

  const suma = {
    id: 'suma-rectangulo',
    titulo: 'Sumar una progresión aritmética',
    pregunta: '¿Cuántos asientos tiene toda la gradería?',
    temas: ['Progresión aritmética y cantidad de términos', 'Sumas notables'],
    pieza: SU,
    aprendizaje: 'La gradería y su copia girada forman n filas de a₁ + aₙ asientos: la suma es la mitad, Sₙ = (a₁ + aₙ)n ÷ 2.',
    actividad: 'Poner al lado una copia girada de la gradería y contar el bloque que se forma.',
    // Lee: qué es una serie, cómo se escribe Sₙ y qué mirar. No dice que la suma es la mitad del bloque (eso se juega) ni
    // cuenta las filas de una gradería dada por su última fila (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Sumar todas las filas', texto: 'Para saber cuántas personas caben sentadas en la gradería del coliseo, hay que sumar los asientos de todas sus filas. Sumar los términos de una sucesión da una serie.',
          pieza: SU, dibujo: { datos: grada([3, 5, 7, 9]).datos, estado: {} } },
        { titulo: 'La suma Sₙ', texto: ['La suma de los n primeros términos se escribe ', S_('n'), '. En la gradería de 3, 5, 7 y 9 asientos, ', S_(4), ' es la suma de las cuatro filas. Sumar fila por fila sirve con pocas filas; con cuarenta, cansa.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Pon al lado de la gradería una copia de ella misma, girada: la fila más corta junto a la más larga. Mira cuánto mide cada fila del bloque que se forma.' },
      ],
    },
    ejemplos: EJEMPLOS_SUMA,
    juega: {
      pieza: SU,
      consigna: 'Para contar todos los asientos de la gradería sin sumar fila por fila, se le pone al lado una copia de ella misma, girada.',
      mision: {
        texto: 'Pon la copia y arma un bloque de 6 filas de 20 asientos.',
        // Una sola manera: 2a₁ + 5d = 20 con a₁ de 2 a 8 y d de 1 a 4 solo da a₁ = 5 y d = 2 (con d = 4, a₁ sería 0).
        logrado: v => v.copia === 'si' && v.n === 6 && 2 * v.a + 5 * v.d === 20,
        bien: 'Cada fila del bloque junta la fila 1 con la última: 5 + 15 = 20.',
      },
      voz: 'Mira cuánto mide cada fila del bloque.',
      leyenda: [
        { s: A(1), t: 'los asientos de la fila 1' },
        { s: pa('d'), t: 'cuánto aumenta cada fila' },
        { s: lu('n'), t: 'cuántas filas hay' },
        { s: S_('n'), t: 'todos los asientos de la gradería' },
        { s: 'sin pintar', t: 'los asientos de la copia girada' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Fila 1 (a₁)', color: 'c-o', min: 2, max: 8, paso: 1, inicio: 3, unidad: '', decimales: 0 },
        { id: 'd', etiqueta: 'Aumento (d)', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'n', etiqueta: 'Filas (n)', color: 'c-h', min: 2, max: 7, paso: 1, inicio: 4, unidad: '', decimales: 0 },
        { id: 'copia', etiqueta: 'Copia girada', opciones: [{ valor: 'no', texto: 'Sin copia' }, { valor: 'si', texto: 'Con copia' }] },
      ],
      dibujo: v => {
        const xs = Array.from({ length: v.n }, (_, i) => v.a + i * v.d);
        return grada(xs, v.copia === 'si' ? { copia: true, pie: [[`${v.n} filas de ${xs[0] + xs[v.n - 1]}`]] } : {});
      },
      lectura: v => {
        const xs = Array.from({ length: v.n }, (_, i) => v.a + i * v.d), S = xs.reduce((x, y) => x + y, 0), L = xs[0] + xs[v.n - 1];
        return v.copia === 'si' ? ['Bloque: ', lu(v.n), ` × ${L} = ${v.n * L}; `, S_(v.n), ` = ${v.n * L} ÷ 2 = `, su(S)]
          : [S_(v.n), ` = ${xs.join(' + ')} = `, su(S)];
      },
      minimo: 3,
    },
    predice: {
      pieza: SU,
      pregunta: 'Otra gradería tiene 3 asientos en la fila 1, cada fila tiene 4 más que la de adelante y la última tiene 39. ¿Cuántos asientos tiene en total?',
      datos: ['a₁ = 3 asientos; d = 4 asientos', 'Última fila: 39 asientos'],
      voz: 'Primero, ¿cuántas filas hay?',
      opciones: [
        { id: 'c', texto: '210 asientos', correcta: true },
        { id: 'mitad', texto: '420 asientos', error: 'RMP193', siFuera: 'Las 10 filas de 3 + 39 = 42 están bien, pero 420 es el bloque con la copia girada: la gradería es la mitad.' },
        { id: 'fila', texto: '189 asientos', error: 'AT-NMENOS1', siFuera: 'De 3 a 39 hay 9 aumentos de 4, pero las filas son 10: con 9 se deja fuera una fila.' },
        { id: 'ultimo', texto: '390 asientos', error: 'AT-SUMA', siFuera: 'Las 10 filas están bien, pero no todas tienen 39 asientos: solo la última.' },
      ],
      dibujo: grada([3, 7, null, 39], { etiquetas: ['fila 1', 'fila 2', '', 'última'] }),
      revelar: grada([3, 7, null, 39], { etiquetas: ['fila 1', 'fila 2', '', 'fila 10'], copia: true, pie: [['cada fila del bloque: 3 + 39 = 42']] }),
      coincide: 'Coincide: 10 filas de 42 son 420 con la copia, y la gradería es la mitad: 210.',
      noCoincide: 'Revisemos cuántas filas hay y cuánto mide el bloque.',
    },
    mira: {
      haz: ['Junta la copia girada', 'Mide el bloque', 'Quédate con la mitad'],
      pieza: SU,
      datos: grada([3, 7, null, 39], { etiquetas: ['fila 1', 'fila 2', '', 'fila 10'], copia: true, pie: [['cada fila del bloque: 3 + 39 = 42']] }).datos,
      voz: 'Primero las filas; después el bloque, y al final la mitad.',
      pasos: [
        { estado: {}, texto: 'Primero las filas: los aumentos de 4 que llevan de 3 a 39, y una fila más.', ecuacion: [lu('n'), ' = (39 − 3) ÷ 4 + 1 = ', lu(10)] },
        { estado: {}, texto: 'Con la copia girada, la fila 1 se junta con la última, la 2 con la penúltima… Todas las filas del bloque miden lo mismo.', ecuacion: ['3 + 39 = 7 + 35 = … = 42'] },
        { estado: {}, texto: 'El bloque tiene 10 filas de 42 asientos.', ecuacion: ['10 × 42 = 420'] },
        { estado: {}, texto: 'El bloque son dos graderías iguales: la gradería es la mitad.', ecuacion: [S_(10), ' = 420 ÷ 2 = ', su(210)] },
      ],
    },
    regla: {
      texto: 'La suma de los n primeros términos de una progresión aritmética es la cantidad de términos por el promedio del primero y el último. Si no se conoce el último, se calcula antes con la regla de la idea 1. Para sumar los números del 1 al n, el primero es 1 y el último es n.',
      ecuacion: [S_('n'), ' = ', { frac: [['(', A(1), ' + ', { sub: [te('a'), 'n'] }, ')', lu('n')], '2'] }, SEP, '1 + 2 + … + ', lu('n'), ' = ', { frac: [[lu('n'), '(', lu('n'), ' + 1)'], '2'] }],
      condicion: 'los términos forman una progresión aritmética: solo así todas las parejas del primero con el último suman lo mismo.',
      voz: 'Bloque de parejas iguales, y la mitad.',
    },
    // En el mundo: el ordenamiento por selección compara 999 + 998 + … + 1 veces una lista de 1 000 datos. Números propios
    // (la Predice es de asientos, 210).
    mundo: {
      hecho: 'Ordenar por selección es sumar una progresión',
      parrafos: [
        'Un método sencillo con el que las computadoras ordenan una lista, el ordenamiento por selección, busca el menor de todos y lo pone primero; después busca el menor de los que quedan, y así. Con 1 000 datos, la primera búsqueda compara 999 veces, la segunda 998, y así hasta 1.',
        ['Las comparaciones forman una progresión aritmética que baja de 1 en 1, y su suma es:',
          { linea: ['999 × 1 000 ÷ 2 = 499 500'] },
          'Por eso los programadores no usan este método con listas grandes: el trabajo crece mucho más rápido que la lista.'],
      ],
      pregunta: {
        texto: 'Si la lista pasa de 1 000 a 2 000 datos, ¿cuántas comparaciones hace el método, más o menos?',
        opciones: [
          { id: 'c', texto: 'Unas cuatro veces más: casi 2 millones', correcta: true },
          { id: 'doble', texto: 'El doble: casi 1 millón', error: 'RM2',
            siFuera: 'Es cierto que la lista se duplica, pero también se duplica el largo de cada búsqueda: la suma no crece en proporción.' },
          { id: 'mil', texto: 'Solo 1 000 comparaciones más', error: 'AT-SUMA-FIJA',
            siFuera: 'Es cierto que hay 1 000 datos nuevos, pero cada búsqueda compara con todos los que quedan, no una vez cada dato.' },
          { id: 'ocho', texto: 'Unas ocho veces más: casi 4 millones', error: 'AT-CUBO',
            siFuera: 'Es cierto que el trabajo crece más rápido que la lista, pero la suma 1 + 2 + … + n crece como n × n: al duplicar n, se multiplica por unas 4, no por 8.' },
        ],
        porque: 'Con 2 000 datos son 1 999 + 1 998 + … + 1 = 1 999 × 2 000 ÷ 2 = 1 999 000 comparaciones: unas cuatro veces 499 500.',
      },
      fuente: 'Selección: n(n − 1)/2 comparaciones. Knuth, The Art of Computer Programming, vol. 3 (2.ª ed., 1998), §5.2.3, pp. 138–141.',
    },
    resuelve: { pieza: SU, generar: resuelveSuma },
    ahoraTu: {
      voz: 'Primero, cuántos términos; después, la mitad del bloque.',
      generar(sem) {
        const r = azarU(sem + 42), tipo = sem % 5;
        return conCuatro([casoSumaLista, casoPrimeros, casoGauss, casoTramo, casoReparto][tipo], r);
      },
    },
  };

  // ---------- Idea 3 (nueva, 1 dic): sumas notables y el signo Σ ----------
  // Objeto: la pirámide de cubitos de chocolate de doña Juana (ari-cubitos-3d; la mesa 3D de antes pasa a esta idea).
  // Cambia: los pisos. · Permanece: cada piso es un cuadrado, uno más por lado que el de arriba. · Progresa: piso a piso
  // la suma de cuadrados. · Se reserva: 10 pisos (la Predice; el juego llega a 7). · Debe verse: el piso nuevo pesa mucho;
  // con el doble de pisos no hay el doble de cubitos.
  // Errores: RM2 (el doble de pisos, el doble de cubitos: «objeto entero», parcial, Stacey 1989) · AT-CUBO (llena el cubo
  // entero) · AT-CUADRADO-SUMA (eleva la suma en vez de sumar los cuadrados) · AT-SIN-CUADRADO (suma los números sin
  // elevar) · AT-ULTIMO-CUADRADO (eleva el último impar en vez de contar los impares) · AT-CONSTANTE-UNA-VEZ (en
  // Σ(ak + b), suma b una sola vez) · AT-SUMA (todos como el último) · hipótesis de aula.
  const D3 = {
    nums: '1 + 2 + … + n = n(n + 1) ÷ 2',
    pares: '2 + 4 + … + 2n = n(n + 1)',
    impares: '1 + 3 + 5 + … + (2n − 1) = n²',
    cuad: '1² + 2² + … + n² = n(n + 1)(2n + 1) ÷ 6',
    cubos: '1³ + 2³ + … + n³ = [n(n + 1) ÷ 2]²',
    sigma: 'Σ con k de 1 a n: k toma los valores 1, 2, …, n y se suma',
    separa: 'Una suma de dos partes se separa en dos sumas; un número que multiplica a todo sale fuera',
  };
  const S1 = n => n * (n + 1) / 2, S2 = n => n * (n + 1) * (2 * n + 1) / 6, S3 = n => S1(n) ** 2;
  // Σ con sus límites: el índice abajo y el tope arriba.
  const SIG = (hasta, desde = 'k = 1') => ({ sup: [{ sub: ['Σ', desde] }, typeof hasta === 'number' ? String(hasta) : hasta] });
  // La pirámide escalonada de cubitos: el piso de abajo (n²) en naranja, los de arriba sin color.
  function pir(n) {
    const bloques = [];
    for (let k = n; k >= 1; k--) for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) bloques.push({ x: i, y: j, z: n - k, g: k === n ? 1 : 0 });
    return { pieza: 'ari-cubitos-3d', estado: {}, datos: {
      bloques,
      grupos: [
        { nombre: 'pisos de arriba', dice: `Los pisos de arriba: ${ent(S2(n - 1))} cubitos` },
        { nombre: `piso de ${n} × ${n}`, color: 'c-o', rotulo: `${n}²`, rotuloEn: [n / 2, -0.9 - 0.1 * n, 0], dice: `El piso de abajo: ${n} × ${n} = ${n * n} cubitos` },
      ],
      alt: `Pirámide escalonada de cubitos de ${n} pisos cuadrados, de 1 × 1 arriba a ${n} × ${n} abajo.`,
    } };
  }
  function casoImpares(r) {
    const n = r.ent(12, 60); if (n === 10 || n === 50) return null;
    const U = 2 * n - 1;
    return {
      pregunta: ['¿Cuánto es 1 + 3 + 5 + … + ', te(U), '?'],
      datos: [D3.impares, D1.cuantos],
      opciones: opc(n * n, [
        { id: 'ultimo', valor: U * U, error: 'AT-ULTIMO-CUADRADO', siFuera: `La suma de impares es un cuadrado, eso está bien; pero se eleva cuántos impares hay, ${n}, no el último, ${U}.` },
        { id: 'todos', valor: S1(U), error: 'AT-TODOS-NUMEROS', siFuera: `Esa es la suma de todos los números del 1 al ${U}, también los pares; aquí solo van los impares.` },
        { id: 'menos', valor: (n - 1) ** 2, error: 'AT-NMENOS1', siFuera: `De 1 a ${U} hay (${U} − 1) ÷ 2 = ${n - 1} saltos de 2, y los impares son uno más: ${n}.` },
      ]),
      solucion: { texto: `De 1 a ${U}, de 2 en 2, hay ${n} impares.`, ecuacion: [`${n}² = `, su(n * n)] },
    };
  }
  function casoCuadrados(r) {
    const n = r.ent(6, 25); if ([7, 8, 10, 12, 15, 5, 6].includes(n)) return null;
    return {
      pregunta: ['¿Cuánto es ', { sup: ['1', '2'] }, ' + ', { sup: ['2', '2'] }, ' + … + ', { sup: [lu(n), '2'] }, '?'],
      datos: [D3.cuad],
      opciones: opc(S2(n), [
        { id: 'cuadsuma', valor: S3(n), error: 'AT-CUADRADO-SUMA', siFuera: `Ese es el cuadrado de 1 + 2 + … + ${n} = ${S1(n)}; aquí se eleva cada número y después se suma, que da menos.` },
        { id: 'sincuad', valor: S1(n), error: 'AT-SIN-CUADRADO', siFuera: `Esa es la suma de los números sin elevarlos: falta el cuadrado de cada uno.` },
        { id: 'cubo', valor: n ** 3, error: 'AT-CUBO', siFuera: `${n} × ${n} × ${n} llenaría el cubo entero; la pirámide es poco más de un tercio.` },
        { id: 'doble', valor: n % 2 === 0 ? 2 * S2(n / 2) : null, error: 'RM2', siFuera: `Duplicar la suma hasta ${n / 2} supone que crece en proporción, pero los cuadrados grandes pesan mucho más.` },
      ]),
      solucion: { texto: 'Se usa la suma notable de los cuadrados.', ecuacion: [`${n} × ${n + 1} × ${2 * n + 1} ÷ 6 = `, su(S2(n))] },
    };
  }
  function casoCubos(r) {
    const n = r.ent(5, 20); if (n === 9 || n === 8) return null;
    return {
      pregunta: ['¿Cuánto es ', { sup: ['1', '3'] }, ' + ', { sup: ['2', '3'] }, ' + … + ', { sup: [lu(n), '3'] }, '?'],
      datos: [D3.cubos, D3.cuad],
      opciones: opc(S3(n), [
        { id: 'cuad', valor: S2(n), error: 'AT-OTRA-FORMULA', siFuera: 'Esa es la suma de los cuadrados: aquí cada número va al cubo, y su fórmula es otra.' },
        { id: 'sincuad', valor: S1(n), error: 'AT-SIN-CUADRADO', siFuera: `${S1(n)} = 1 + 2 + … + ${n} está bien, pero la fórmula de los cubos lo eleva al cuadrado.` },
        { id: 'ultimo', valor: n ** 3, error: 'AT-SUMA', siFuera: `Ese es solo el último cubo, ${n}³; faltan los demás.` },
      ]),
      solucion: { texto: `Primero 1 + 2 + … + ${n} = ${S1(n)}; la suma de los cubos es su cuadrado.`, ecuacion: [`${S1(n)}² = `, su(S3(n))] },
    };
  }
  function casoLineal(r) {
    const a = r.ent(2, 5), b = r.ent(1, 9), n = r.ent(10, 30);
    if (a === 3 && b === 2 && n === 20) return null;
    const S = a * S1(n) + b * n;
    return {
      pregunta: ['¿Cuánto vale ', SIG(lu(n)), ` (${a}k + ${b})?`],
      datos: [D3.sigma, D3.separa, D3.nums],
      opciones: opc(S, [
        { id: 'una', valor: a * S1(n) + b, error: 'AT-CONSTANTE-UNA-VEZ', siFuera: `${a} × ${S1(n)} está bien, pero el ${b} se suma una vez por cada k: ${n} veces, no una.` },
        { id: 'ultimo', valor: (a * n + b) * n, error: 'AT-SUMA', siFuera: `${a} × ${n} + ${b} es el último sumando; los demás valen menos.` },
        { id: 'mitad', valor: a * n * (n + 1) + b * n, error: 'RMP193', siFuera: `Separar está bien, pero 1 + 2 + … + ${n} es ${n} × ${n + 1} ÷ 2: falta dividir entre 2.` },
      ]),
      solucion: { texto: `Se separa: ${a} veces la suma de k, más ${b} sumado ${n} veces.`, ecuacion: [`${a} × ${S1(n)} + ${b} × ${n} = `, su(S)] },
    };
  }
  // Examen (San Marcos 2026-I, 32): Σ(ak² + bk) con las dos sumas notables.
  function casoCuadratica(r) {
    const a = r.ent(1, 3), b = r.ent(1, 5), n = r.ent(5, 15);
    if (a === 1 && b === 3 && n === 12) return null;
    const S = a * S2(n) + b * S1(n);
    const ak = a === 1 ? 'k²' : `${a}k²`, bk = b === 1 ? 'k' : `${b}k`;
    return {
      pregunta: ['¿Cuánto vale ', SIG(lu(n)), ` (${ak} + ${bk})?`],
      datos: [D3.sigma, D3.separa, D3.nums, D3.cuad],
      opciones: opc(S, [
        { id: 'cuadsuma', valor: a * S3(n) + b * S1(n), error: 'AT-CUADRADO-SUMA', siFuera: `Separar está bien, pero la suma de k² no es (${S1(n)})²: es ${S2(n)}.` },
        { id: 'constante', valor: a * S2(n) + b * n, error: 'AT-CONSTANTE-UNA-VEZ', siFuera: `Separar está bien, pero ${bk} no es ${b}: la suma de k da ${S1(n)}, no ${n}.` },
        { id: 'ultimo', valor: (a * n * n + b * n) * n, error: 'AT-SUMA', siFuera: `Ese es ${n} veces el último sumando; los demás valen menos.` },
        { id: 'sinb', valor: a * S2(n) + S1(n), error: 'AT-SIN-FACTOR', siFuera: `Separar está bien, pero el ${b} que multiplica a k sale fuera y se queda: ${b} × ${S1(n)}.` },
      ]),
      solucion: { texto: `Se separa: ${a === 1 ? '' : `${a} veces `}la suma de los cuadrados más ${b === 1 ? '' : `${b} veces `}la de los números.`, ecuacion: [`${a} × ${S2(n)} + ${b} × ${S1(n)} = `, su(S)] },
    };
  }
  // Así se resuelve (idea 3): una suma de cuadrados que no empieza en 1.
  function resuelveNotables(s) {
    const r = azarU(s + 900), m = r.ent(4, 12), t = m + r.ent(6, 14);
    const S = S2(t) - S2(m - 1);
    return {
      enunciado: ['¿Cuánto es ', { sup: [lu(m), '2'] }, ' + ', { sup: [String(m + 1), '2'] }, ' + … + ', { sup: [lu(t), '2'] }, '?'],
      datos: [D3.cuad],
      // Sin dibujo (lector en frío, 1 dic): la pirámide de 1 a 10 pisos no era la suma de m² a t² que se pide.
      pasos: [
        { tipo: 'pide', texto: `Piden la suma de los cuadrados desde ${m}² hasta ${t}²: no empieza en 1.` },
        { tipo: 'datos', texto: `La fórmula de los cuadrados suma desde 1². La suma hasta ${t}² trae de más los cuadrados de 1² a ${m - 1}².` },
        { tipo: 'regla', texto: 'Lo pedido es la suma hasta el último menos la suma de los que no van.', ecuacion: [`(1² + … + ${t}²) − (1² + … + ${m - 1}²)`] },
        { tipo: 'cuentas', texto: `Hasta ${t}: ${t} × ${t + 1} × ${2 * t + 1} ÷ 6 = ${ent(S2(t))}. Hasta ${m - 1}: ${m - 1} × ${m} × ${2 * m - 1} ÷ 6 = ${ent(S2(m - 1))}.`,
          ecuacion: [`${ent(S2(t))} − ${ent(S2(m - 1))} = `, su(S)] },
        { tipo: 'sentido', texto: `Son ${t - m + 1} cuadrados, el mayor ${t * t}: la suma tiene que quedar por debajo de ${t - m + 1} × ${t * t} = ${ent((t - m + 1) * t * t)}. Cuadra.` },
      ],
      respuesta: [su(S)],
    };
  }

  // Ejemplos resueltos (idea 3). Cuentas rehechas aparte: 1 + 3 + … + 19 = 10² = 100; 1² + … + 8² = 204; 1³ + … + 5³ =
  // 15² = 225; Σ(2k + 1), k de 1 a 4: 3 + 5 + 7 + 9 = 24; 2 + … + 40 = 20 × 21 = 420; Σ(3k + 2) hasta 20 = 3 × 210 + 40 =
  // 670; 6² + … + 15² = 1 240 − 55 = 1 185; impares hasta 400: n = 20, el último 39; pares menos impares hasta 60: 930 −
  // 900 = 30; cubos que suman 1 296: 36 = 8 × 9 ÷ 2, n = 8. Nivel 3: Σ(k² + 3k) hasta 12 = 650 + 234 = 884 (78² + 234 =
  // 6 318; 650 + 36 = 686; 12 × 180 = 2 160; 650 + 78 = 728); 1 + 3 + … + 99 = 2 500 (99² = 9 801; 4 950; 49² = 2 401;
  // 50 × 51 = 2 550); 1³ + … + 9³ = 45² = 2 025 (285; 729; 45; 9⁴ = 6 561); impares que suman 225: 15 (113; 225; 30; 14);
  // cuadrados de una cuadrícula de 7 × 7: 140 (49; 28; 784; 343).
  const EJEMPLOS_NOT = [
    { nivel: 1, titulo: 'Los diez primeros impares',
      enunciado: '¿Cuánto es 1 + 3 + 5 + … + 19?',
      datos: [D3.impares],
      solucion: [{ texto: 'De 1 a 19, de 2 en 2, hay 10 impares. La suma de los primeros n impares es n².', ecuacion: ['10² = ', su(100)] }],
      respuesta: [su(100)] },
    { nivel: 1, titulo: 'Cuadrados hasta el 8',
      enunciado: '¿Cuánto es 1² + 2² + … + 8²?',
      datos: [D3.cuad],
      solucion: [{ texto: 'Se reemplaza n por 8 en la suma notable de los cuadrados.', ecuacion: ['8 × 9 × 17 ÷ 6 = ', su(204)] }],
      respuesta: [su(204)] },
    { nivel: 1, titulo: 'Cubos hasta el 5',
      enunciado: '¿Cuánto es 1³ + 2³ + 3³ + 4³ + 5³?',
      datos: [D3.cubos],
      solucion: [{ texto: 'Primero 1 + 2 + 3 + 4 + 5 = 15; la suma de los cubos es su cuadrado.', ecuacion: ['15² = ', su(225)] }],
      respuesta: [su(225)] },
    { nivel: 1, titulo: 'Leer una sumatoria',
      enunciado: ['Escribe sin Σ y calcula ', SIG(4), ' (2k + 1).'],
      datos: [D3.sigma],
      solucion: [{ texto: 'k toma los valores 1, 2, 3 y 4, y con cada uno se calcula 2k + 1.', ecuacion: ['3 + 5 + 7 + 9 = ', su(24)] }],
      respuesta: [su(24)] },
    { nivel: 1, titulo: 'Los pares hasta 40',
      enunciado: '¿Cuánto es 2 + 4 + 6 + … + 40?',
      datos: [D3.pares],
      solucion: [{ texto: 'Son los pares hasta 2 × 20: n = 20.', ecuacion: ['20 × 21 = ', su(420)] }],
      respuesta: [su(420)] },
    { nivel: 2, titulo: 'Separar la sumatoria',
      enunciado: ['¿Cuánto vale ', SIG(20), ' (3k + 2)?'],
      datos: [D3.sigma, D3.separa, D3.nums],
      solucion: [{ texto: 'Se separa en 3 veces la suma de k, más el 2 sumado 20 veces.', ecuacion: ['3 × 210 + 2 × 20 = 630 + 40 = ', su(670)] }],
      respuesta: [su(670)] },
    { nivel: 2, titulo: 'Cuadrados desde el 6',
      enunciado: '¿Cuánto es 6² + 7² + … + 15²?',
      datos: [D3.cuad],
      solucion: [{ texto: 'La fórmula suma desde 1: se calcula hasta 15 y se quita lo que va hasta 5.', ecuacion: ['15 × 16 × 31 ÷ 6 = 1 240', SEP, '5 × 6 × 11 ÷ 6 = 55'] },
        { texto: 'Lo pedido es la diferencia:', ecuacion: ['1 240 − 55 = ', su('1 185')] }],
      respuesta: [su('1 185')] },
    { nivel: 2, titulo: 'Impares hasta 400',
      enunciado: 'Se suman los impares 1 + 3 + 5 + … hasta que la suma da 400. ¿Cuál es el último impar que se sumó?',
      datos: [D3.impares],
      solucion: [{ texto: 'Con n impares la suma es n²; n² = 400 da n = 20.', ecuacion: [lu('n'), ' = 20'] },
        { texto: 'El impar número 20 es 2 × 20 − 1.', ecuacion: ['2 × 20 − 1 = ', te(39)] }],
      respuesta: [te(39)] },
    { nivel: 2, titulo: 'Pares menos impares',
      enunciado: '¿Cuánto más suma 2 + 4 + … + 60 que 1 + 3 + … + 59?',
      datos: [D3.pares, D3.impares],
      solucion: [{ texto: 'Hay 30 pares y 30 impares.', ecuacion: ['30 × 31 = 930', SEP, '30² = 900'] },
        { texto: 'Cada par es 1 más que su impar: la diferencia son 30 unos.', ecuacion: ['930 − 900 = ', su(30)] }],
      respuesta: [su(30)] },
    { nivel: 2, titulo: 'Hasta dónde van los cubos',
      enunciado: 'La suma 1³ + 2³ + … + n³ vale 1 296. ¿Cuánto vale n?',
      datos: [D3.cubos],
      solucion: [{ texto: 'La suma de los cubos es el cuadrado de 1 + … + n, y el número que al cuadrado da 1 296 es 36:', ecuacion: ['36 × 36 = 1 296', SEP, '1 + … + ', lu('n'), ' = 36'] },
        { texto: 'n(n + 1) ÷ 2 = 36 da n(n + 1) = 72 = 8 × 9.', ecuacion: [lu('n'), ' = ', lu(8)] }],
      respuesta: [lu('n'), ' = ', lu(8)] },
    { nivel: 3, titulo: 'Una sumatoria de examen',
      enunciado: ['¿Cuánto vale ', SIG(12), ' (k² + 3k)?'],
      alternativas: ['884', '6 318', '686', '2 160', '728'],
      datos: [D3.sigma, D3.separa, D3.nums, D3.cuad],
      solucion: [
        { texto: 'Se separa: la suma de los cuadrados hasta 12 más 3 veces la de los números.', ecuacion: ['12 × 13 × 25 ÷ 6 = 650', SEP, '12 × 13 ÷ 2 = 78'] },
        { texto: ['Entonces 650 + 3 × 78 = 884. Las trampas: ', letra('B'), ' eleva 78 al cuadrado; ', letra('C'), ' suma el 3 doce veces, como si k valiera 1; ', letra('D'), ' toma todo como el último sumando; ', letra('E'), ' olvida el 3.'], ecuacion: ['650 + 234 = ', su(884)] },
      ],
      respuesta: [letra('A'), ': ', su(884)] },
    { nivel: 3, titulo: 'Impares hasta el 99',
      enunciado: '¿Cuánto es 1 + 3 + 5 + … + 99?',
      alternativas: ['9 801', '4 950', '2 500', '2 401', '2 550'],
      datos: [D3.impares, D1.cuantos],
      solucion: [
        { texto: 'De 1 a 99, de 2 en 2, hay (99 − 1) ÷ 2 + 1 = 50 impares.', ecuacion: ['50² = ', su('2 500')] },
        { texto: ['Las trampas: ', letra('A'), ' eleva el último impar; ', letra('B'), ' suma también los pares; ', letra('D'), ' cuenta 49 impares; ', letra('E'), ' usa la fórmula de los pares.'] },
      ],
      respuesta: [letra('C'), ': ', su('2 500')] },
    { nivel: 3, titulo: 'Cubos hasta el 9',
      enunciado: '¿Cuánto es 1³ + 2³ + … + 9³?',
      alternativas: ['285', '2 025', '729', '45', '6 561'],
      datos: [D3.cubos, D3.cuad],
      solucion: [
        { texto: '1 + 2 + … + 9 = 45, y la suma de los cubos es su cuadrado.', ecuacion: ['45² = ', su('2 025')] },
        { texto: ['Las trampas: ', letra('A'), ' usa la fórmula de los cuadrados; ', letra('C'), ' es solo el último cubo; ', letra('D'), ' no eleva al cuadrado; ', letra('E'), ' es 9 elevado a la cuarta.'] },
      ],
      respuesta: [letra('B'), ': ', su('2 025')] },
    { nivel: 3, titulo: 'Cuántos impares dan 225',
      enunciado: ['Si ', SIG('n'), ' (2k − 1) = 225, ¿cuánto vale n?'],
      alternativas: ['113', '225', '30', '14', '15'],
      datos: [D3.sigma, D3.impares],
      solucion: [
        { texto: 'Con k de 1 a n, 2k − 1 da los impares 1, 3, 5…, y su suma es n². Entonces n² = 225.', ecuacion: [lu('n'), ' = ', lu(15)] },
        { texto: ['Las trampas: ', letra('A'), ' toma 225 como el último impar; ', letra('B'), ' es la suma, no n; ', letra('C'), ' es el doble de n; ', letra('D'), ' cuenta un impar de menos.'] },
      ],
      respuesta: [letra('E'), ': ', lu('n'), ' = ', lu(15)] },
    { nivel: 3, titulo: 'Cuadrados de una cuadrícula',
      enunciado: '¿Cuántos cuadrados de todos los tamaños hay en una cuadrícula de 7 × 7 casillas?',
      alternativas: ['49', '28', '784', '140', '343'],
      datos: [D3.cuad, 'En una cuadrícula de 7 × 7 hay (7 − t + 1)² cuadrados de t × t casillas'],
      solucion: [
        { texto: 'De 1 × 1 hay 7² = 49; de 2 × 2, 6² = 36; y así hasta uno solo de 7 × 7. Es la suma de los cuadrados de 1 a 7.', ecuacion: ['7 × 8 × 15 ÷ 6 = ', su(140)] },
        { texto: ['Las trampas: ', letra('A'), ' cuenta solo las casillas; ', letra('B'), ' suma 1 + … + 7; ', letra('C'), ' eleva esa suma; ', letra('E'), ' es 7 × 7 × 7.'] },
      ],
      respuesta: [letra('D'), ': ', su('140 cuadrados')] },
  ];

  const notables = {
    id: 'sumas-notables',
    titulo: 'Sumas notables y el signo Σ',
    pregunta: '¿Cómo sumar muchos cuadrados sin sumarlos uno por uno?',
    temas: ['Sumas notables'],
    pieza: 'ari-cubitos-3d',
    aprendizaje: 'Σ dice qué se suma. Los números, pares, impares, cuadrados y cubos seguidos tienen fórmula, y una suma se separa en partes.',
    actividad: 'Apilar una pirámide de cubitos de chocolate, piso por piso, y contar cuántos lleva.',
    // Lee: la pirámide (1, 4, 9), el signo Σ con una suma de otro tipo y qué mirar. No dice ninguna fórmula ni cuántos
    // cubitos lleva una pirámide de más de 7 pisos (la predicción es de 10).
    lee: {
      tarjetas: [
        { titulo: 'La pirámide de doña Juana', texto: 'Doña Juana apila cubitos de chocolate en pisos cuadrados: arriba 1 cubito, debajo un cuadrado de 2 por lado, luego uno de 3 por lado. Cada piso es un cuadrado con un cubito más por lado que el de arriba.',
          pieza: 'ari-cubitos-3d', dibujo: { datos: pir(3).datos, estado: {} } },
        { titulo: 'El signo Σ', texto: 'Una suma larga se escribe corta con Σ, la letra griega sigma. Abajo dice desde qué valor empieza k; arriba, hasta cuál llega; a la derecha, qué se suma con cada k.',
          ecuacion: [SIG(4), ' (2k) = 2 + 4 + 6 + 8'] },
        { titulo: 'Sumas que ya conoces', texto: 'En la idea anterior sumaste los números del 1 al n con la gradería y su copia. Hay otras sumas que salen tanto que tienen su propia fórmula: la de los impares, la de los cuadrados y la de los cubos.' },
        { titulo: 'Qué mirar al jugar', texto: ['Agrega pisos a la pirámide. Fíjate cuántos cubitos trae cada piso nuevo y cuánto crece la suma ', S_('n'), '.'] },
      ],
    },
    ejemplos: EJEMPLOS_NOT,
    juega: {
      pieza: 'ari-cubitos-3d',
      consigna: 'Doña Juana apila cubitos de chocolate en pisos cuadrados, de 1 × 1 arriba hasta n × n abajo. Gira la pirámide con el dedo.',
      mision: {
        texto: 'Arma la pirámide más baja que tenga más de 50 cubitos.',
        // Una sola manera: con 4 pisos hay 30 y con 5, 55.
        logrado: v => v.n === 5,
        bien: 'Cinco pisos: 1 + 4 + 9 + 16 + 25 = 55. Con cuatro eran solo 30.',
      },
      voz: 'Mira cuánto trae cada piso nuevo.',
      leyenda: [
        { s: lu('n'), t: 'cuántos pisos tiene la pirámide' },
        { s: [te('n'), '²'], t: 'los cubitos del piso de abajo, en naranja' },
        { s: S_('n'), t: 'todos los cubitos de la pirámide' },
      ],
      controles: [{ id: 'n', etiqueta: 'Pisos (n)', color: 'c-h', min: 1, max: 7, paso: 1, inicio: 3, unidad: '', decimales: 0 }],
      dibujo: v => pir(v.n),
      lectura: v => [S_(v.n), ' = ', Array.from({ length: v.n }, (_, i) => (i + 1) ** 2).join(' + '), ' = ', su(S2(v.n)), S2(v.n) === 1 ? ' cubito' : ' cubitos'],
      minimo: 3,
    },
    predice: {
      pieza: 'ari-cubitos-3d',
      pregunta: 'Doña Juana quiere una pirámide igual, pero de 10 pisos. ¿Cuántos cubitos necesita?',
      datos: ['El piso de arriba tiene 1 cubito; el piso k tiene k × k cubitos', 'Con 5 pisos se usan 55 cubitos'],
      voz: 'Los pisos de abajo son los más grandes.',
      opciones: [
        { id: 'c', texto: '385 cubitos', correcta: true },
        { id: 'doble', texto: '110 cubitos', error: 'RM2', siFuera: 'Con 5 pisos son 55, eso está bien. Pero los pisos 6 a 10 no son copias de los de arriba: el piso 10 solo ya tiene 100.' },
        { id: 'cubo', texto: '1 000 cubitos', error: 'AT-CUBO', siFuera: '10 × 10 × 10 llenaría un cubo entero de 10 pisos de 100; la pirámide tiene pisos cada vez más chicos.' },
        { id: 'cuadsuma', texto: '3 025 cubitos', error: 'AT-CUADRADO-SUMA', siFuera: '1 + 2 + … + 10 = 55, y 55 al cuadrado da 3 025; pero aquí se eleva cada número y después se suma, que da mucho menos.' },
      ],
      dibujo: pir(5),
      revelar: pir(10),
      coincide: 'Coincide: 55 de los cinco pisos de arriba y 330 de los cinco de abajo.',
      noCoincide: 'Revisemos piso por piso.',
    },
    mira: {
      haz: ['Suma los diez pisos', 'Compara las dos mitades', 'Usa la fórmula'],
      pieza: 'ari-cubitos-3d',
      datos: pir(10).datos,
      voz: 'Primero piso por piso; después, la fórmula.',
      pasos: [
        { estado: {}, texto: 'Los cinco pisos de arriba suman 55. Faltan los pisos 6 a 10.', ecuacion: ['36 + 49 + 64 + 81 + 100 = 330'] },
        { estado: {}, texto: 'Con los diez pisos:', ecuacion: [S_(10), ' = 55 + 330 = ', su(385)] },
        { estado: {}, texto: 'No es el doble de 55: los cinco pisos de abajo pesan seis veces más que los de arriba.', ecuacion: ['330 ÷ 55 = 6'] },
        { estado: {}, texto: 'La suma notable de los cuadrados lo da sin sumar piso por piso, y sirve para cualquier n:', ecuacion: ['10 × 11 × 21 ÷ 6 = ', su(385)] },
      ],
    },
    regla: {
      texto: 'Σ manda sumar: k toma los valores 1, 2, …, n. Cinco sumas tienen fórmula, una por línea. La última línea dice cómo se suma algo de dos partes.',
      ecuacion: [SIG(lu('n')), ' k = ', { frac: [[lu('n'), '(', lu('n'), ' + 1)'], '2'] }, SEP,
        SIG(lu('n')), ' 2k = ', lu('n'), '(', lu('n'), ' + 1)', SEP,
        SIG(lu('n')), ' (2k − 1) = ', { sup: [lu('n'), '2'] }, SEP,
        SIG(lu('n')), ' ', { sup: ['k', '2'] }, ' = ', { frac: [[lu('n'), '(', lu('n'), ' + 1)(2', lu('n'), ' + 1)'], '6'] }, SEP,
        SIG(lu('n')), ' ', { sup: ['k', '3'] }, ' = ', { sup: [{ par: [{ frac: [[lu('n'), '(', lu('n'), ' + 1)'], '2'] }] }, '2'] }, SEP,
          SIG(lu('n')), ' (3k + 2) = 3', SIG(lu('n')), ' k + 2', lu('n')],
      condicion: 'k empieza en 1. Si empieza en otro número m, se calcula hasta n y se resta la suma hasta m − 1.',
      voz: 'Cada suma con su fórmula; las mezclas, por partes.',
    },
    // En el mundo: la pila de naranjas del mercado (Kepler 1611; Hales 1998 y la revisión formal de 2014). Números
    // propios: 4 pisos en el párrafo (30) y base de 6 × 6 en la pregunta (91); la Predice es de 10 pisos.
    mundo: {
      hecho: 'La pila de naranjas del mercado es la más apretada',
      parrafos: [
        'En 1611, Johannes Kepler afirmó que para apilar bolas iguales lo que más mete es poner cada una en el hueco de cuatro de abajo, como los fruteros apilan naranjas. Thomas Hales lo demostró en 1998, y en 2014 una computadora revisó cada paso: las naranjas ocupan cerca del 74 % del espacio.',
        ['En esa pila de base cuadrada, cada piso es un cuadrado de naranjas con una más por lado que el de arriba. Una pila de 4 pisos tiene:',
          { linea: ['1 + 4 + 9 + 16 = 30'] },
          'Con la suma notable de los cuadrados, el frutero sabe cuántas naranjas lleva una pila sin contarlas una por una.'],
      ],
      pregunta: {
        texto: 'Una pila de naranjas tiene una base de 6 × 6. ¿Cuántas naranjas tiene en total?',
        opciones: [
          { id: 'c', texto: '91 naranjas', correcta: true },
          { id: 'base', texto: '36 naranjas', error: 'AT-SUMA',
            siFuera: 'Es cierto que la base tiene 6 × 6 = 36, pero encima van los pisos de 5 × 5, 4 × 4 y así hasta 1.' },
          { id: 'cubo', texto: '216 naranjas', error: 'AT-CUBO',
            siFuera: 'Es cierto que hay 6 pisos, pero no todos son de 6 × 6: un cubo de 6 × 6 × 6 tendría muchas más.' },
          { id: 'cuadsuma', texto: '441 naranjas', error: 'AT-CUADRADO-SUMA',
            siFuera: 'Es cierto que 1 + 2 + … + 6 = 21, pero se suman los cuadrados de cada piso, no el cuadrado de 21.' },
        ],
        porque: 'Son 6 pisos, de 1 × 1 a 6 × 6, y la suma de esos cuadrados es 6 × 7 × 13 ÷ 6 = 91 naranjas.',
      },
      // Verificado (auditoría, 1 dic): densidad π/√18 ≈ 0,7405 (Hales, arXiv math/9811071, 1998); Flyspeck terminado el 10 ago 2014
      // (github.com/flyspeck); Forum of Mathematics, Pi 5 (2017) es su cuenta oficial.
      fuente: 'Kepler, Strena (1611); Hales, arXiv math/9811071 (1998); Hales y otros, Forum of Mathematics, Pi 5 (2017), proyecto Flyspeck.',
    },
    resuelve: { pieza: 'ari-cubitos-3d', generar: resuelveNotables },
    ahoraTu: {
      voz: 'Reconoce qué suma es; si tiene partes, sepáralas.',
      generar(sem) {
        const r = azarU(sem + 43), tipo = sem % 5;
        return conCuatro([casoImpares, casoCuadrados, casoCubos, casoLineal, casoCuadratica][tipo], r);
      },
    },
  };

  // ---------- Idea 5 (rehecha, 1 dic): progresión geométrica, su término y su suma ----------
  // Conserva el id `progresion-geometrica`, con otra Predice (la de antes pedía el término 6 de 2, 6, 18). Objeto: la cadena
  // de avisos del colegio (arit-sucesion, `cadena`). Cambia: quiénes empiezan, a cuántos avisa cada uno y los niveles.
  // · Permanece: cada nivel es el anterior por r. · Progresa: un nivel → la cadena entera → su total. · Se reserva: el
  // total de 5 niveles (la Predice; el juego llega a 4) y el truco de la copia por r. · Debe verse: el último nivel pesa
  // más que todos los anteriores juntos.
  // Errores: E-MUL (multiplica la base por el exponente, 3 × 5 en vez de 3⁵: documentado, BR21, etapa 9) ·
  // AT-SIN-DIVIDIR (3⁵ − 1 sin dividir entre r − 1) · AT-ULTIMO (responde el último nivel cuando se pide el total) ·
  // AT-NMENOS1 · AT-POTENCIA (eleva también a₁) · AT-ADITIVO (suma la primera diferencia en vez de multiplicar) ·
  // AT-PERIODO (un periodo de más o de menos: trampa del CSV, San Marcos 2020-I) · AT-OLVIDA-UNO (2ⁿ sin restar 1: San
  // Marcos 2022) · hipótesis de aula.
  const D5 = {
    termino: 'Progresión geométrica: aₙ = a₁rⁿ⁻¹',
    razon: 'Razón: r = a₂ ÷ a₁, un término entre el anterior',
    suma: 'Suma de una progresión geométrica: Sₙ = a₁(rⁿ − 1) ÷ (r − 1)',
    dos: 'Desde otro término: aₙ = aₘrⁿ⁻ᵐ',
    raiz: 'Cubos: 2³ = 8; 3³ = 27; 4³ = 64; 5³ = 125',
  };
  const supTxt = x => String(x).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
  const pot = (b, e) => ({ sup: [String(b), String(e)] });
  // La cadena de avisos: un renglón de personas por nivel; o.pideUltimo deja el último con «⋮» y «?».
  const cad = (xs, o = {}) => ({ pieza: SU, estado: {}, datos: Object.assign({ objeto: 'cadena',
    niveles: xs.map((x, i) => (x === null ? { salto: true, etiqueta: (o.etiquetas || [])[i] }
      : { n: x, tono: 'o', etiqueta: (o.etiquetas || [])[i] || `nivel ${i + 1}`, cuenta: ent(x) })) },
  o.r ? { factor: [[`× ${o.r}`, 'i']] } : {}, o.pie ? { pie: o.pie } : {}) });
  const USADOS5 = new Set(['3|2', '81|3', '5|4', '2|3', '64|2', '1|3', '1|2', '6|3']);
  function casoTerminoPG(r) {
    const p = r.ent(1, 6), q = r.de([2, 3, 4, 5]), k = r.ent(5, 8);
    if (USADOS5.has(`${p}|${q}`) || p * q ** (k - 1) > 200000) return null;
    const u = p * q ** (k - 1);
    return {
      pregunta: ['En la progresión ', te(`${p}, ${p * q}, ${ent(p * q * q)}, …`), ', ¿cuál es el término de lugar ', lu(k), '?'],
      datos: [D5.termino, D5.razon],
      opciones: opc(u, [
        { id: 'n', valor: u * q, error: 'AT-NMENOS1', siFuera: `Multiplicar por ${q} está bien, pero ${k} veces es de más: del lugar 1 al ${k} hay ${k - 1} factores.` },
        { id: 'pot', valor: p > 1 ? (p * q) ** (k - 1) : null, error: 'AT-POTENCIA', siFuera: `Solo la razón va elevada: a₁ = ${p} se multiplica una vez, no ${k - 1}.` },
        { id: 'aditivo', valor: p + (k - 1) * (p * q - p), error: 'AT-ADITIVO', siFuera: `Sumar ${p * q - p} cada vez sería una progresión aritmética; aquí se multiplica por ${q}.` },
        { id: 'mul', valor: p * q * (k - 1), error: 'E-MUL', siFuera: `${q}${supTxt(k - 1)} no es ${q} × ${k - 1}: es ${q} multiplicado por sí mismo ${k - 1} veces.` },
      ]),
      solucion: { texto: `Del lugar 1 al ${k} se multiplica ${k - 1} veces por ${q}.`, ecuacion: [A(k), ` = ${p} × `, pot(q, k - 1), ` = ${p} × ${ent(q ** (k - 1))} = `, te(u)] },
    };
  }
  function casoRazon(r) {
    const q = r.ent(2, 5), m = r.ent(2, 4), sal = r.de([2, 3]), nn = m + sal, base = r.ent(1, 5);
    const am = base * q ** (m - 1), an = am * q ** sal;
    if (an > 100000) return null;
    const dif = (an - am) % sal === 0 ? (an - am) / sal : null, coc = an / am;
    return {
      pregunta: ['En una progresión geométrica de términos positivos, ', A(m), ` = ${ent(am)} y `, A(nn), ` = ${ent(an)}. ¿Cuál es la razón?`],
      datos: [D5.dos, sal === 3 ? 'Cubos: 2³ = 8; 3³ = 27; 4³ = 64; 5³ = 125' : 'Cuadrados: 2² = 4; 3² = 9; 4² = 16; 5² = 25'],
      opciones: opc(q, [
        { id: 'cociente', valor: coc, error: 'AT-SIN-RAIZ', siFuera: `${ent(an)} ÷ ${ent(am)} = ${ent(coc)} junta ${sal} factores r: falta ver qué número, multiplicado ${sal} veces, da ${ent(coc)}.` },
        { id: 'divide', valor: Number.isInteger(coc / sal) ? coc / sal : null, error: 'AT-DIVIDE-EXP', siFuera: `Repartir ${ent(coc)} entre ${sal} sirve para sumas iguales; aquí son ${sal} factores iguales, y se busca el que multiplicado ${sal} veces da ${ent(coc)}.` },
        { id: 'resta', valor: dif, error: 'AT-ADITIVO', siFuera: 'Restar y dividir entre los saltos da la diferencia de una progresión aritmética; aquí se multiplica.' },
        { id: 'mas', valor: q + 1, error: 'AT-COMPROBAR', siFuera: `${q + 1} multiplicado ${sal} veces da ${ent((q + 1) ** sal)}, no ${ent(coc)}.` },
      ]),
      solucion: { texto: `Del lugar ${m} al ${nn} hay ${sal} factores r: r${supTxt(sal)} = ${ent(an)} ÷ ${ent(am)} = ${ent(coc)}.`, ecuacion: [pa('r'), ' = ', pa(q), `, porque ${Array(sal).fill(q).join(' × ')} = ${ent(coc)}`] },
    };
  }
  function casoSumaPG(r) {
    const p = r.ent(1, 5), q = r.de([2, 3, 4]), k = r.ent(4, 8);
    if (USADOS5.has(`${p}|${q}`)) return null;
    const S = p * (q ** k - 1) / (q - 1), u = p * q ** (k - 1);
    return {
      pregunta: ['¿Cuánto suman los ', lu(k), ' primeros términos de ', te(`${p}, ${p * q}, ${p * q * q}, …`), '?'],
      datos: [D5.suma],
      opciones: opc(S, [
        { id: 'sindiv', valor: q > 2 ? p * (q ** k - 1) : null, error: 'AT-SIN-DIVIDIR', siFuera: `${p} × (${q}${supTxt(k)} − 1) está bien, pero falta dividir entre r − 1 = ${q - 1}.` },
        { id: 'sinres', valor: Number.isInteger(p * q ** k / (q - 1)) && q > 2 ? p * q ** k / (q - 1) : null, error: 'AT-OLVIDA-UNO', siFuera: `En la fórmula se resta 1 a ${q}${supTxt(k)} antes de dividir.` },
        { id: 'menos', valor: S - u, error: 'AT-NMENOS1', siFuera: `Esa es la suma de ${k - 1} términos: falta el último, ${ent(u)}.` },
        { id: 'ultimo', valor: u, error: 'AT-ULTIMO', siFuera: `Ese es solo el término ${k}; se piden todos sumados.` },
        { id: 'mas', valor: S + u * q, error: 'AT-NMENOS1', siFuera: `Esa es la suma de ${k + 1} términos: uno de más.` },
      ]),
      solucion: { texto: `Con a₁ = ${p}, r = ${q} y n = ${k}:`, ecuacion: [S_(k), ` = ${p} × (`, pot(q, k), ` − 1) ÷ ${q - 1} = `, su(S)] },
    };
  }
  // San Marcos 2020-I, 38: una población que se duplica cada cierto tiempo (contar los periodos).
  function casoPeriodos(r) {
    const H = r.de([15, 20, 30, 40]), m = r.ent(3, 8), P = r.de([50, 100, 200, 300, 500]), T = H * m;
    if (H === 20 && m === 6 && P === 100) return null;
    const horas = T % 60 === 0 ? `${T / 60} ${T === 60 ? 'hora' : 'horas'}` : `${T} minutos`;
    return {
      pregunta: [`Una colonia de bacterias se duplica cada ${H} minutos. Si empieza con ${P}, ¿cuántas habrá después de ${horas}?`],
      datos: T % 60 === 0 ? [D5.termino, '1 hora = 60 minutos'] : [D5.termino],
      opciones: opc(P * 2 ** m, [
        { id: 'mas', valor: P * 2 ** (m + 1), error: 'AT-PERIODO', siFuera: `En ${T} minutos caben ${m} periodos de ${H}, no ${m + 1}: el inicio no es un periodo.` },
        { id: 'menos', valor: P * 2 ** (m - 1), error: 'AT-PERIODO', siFuera: `Caben ${m} periodos de ${H} minutos: con ${m - 1} se queda un periodo corto.` },
        { id: 'mul', valor: P * 2 * m, error: 'E-MUL', siFuera: `Duplicar ${m} veces es multiplicar por 2${supTxt(m)} = ${2 ** m}, no por 2 × ${m}.` },
        { id: 'aditivo', valor: P * (m + 1), error: 'AT-ADITIVO', siFuera: `Agregar ${P} en cada periodo sería sumar siempre lo mismo; al duplicarse, cada periodo agrega más.` },
      ]),
      solucion: { texto: `En ${T} minutos hay ${T} ÷ ${H} = ${m} periodos: se multiplica ${m} veces por 2.`, ecuacion: [`${P} × `, pot(2, m), ` = ${P} × ${2 ** m} = `, te(P * 2 ** m)] },
    };
  }
  // Examen (San Marcos 2022, 32, la forma 2ⁿ − 1): cuántos niveles para que el total pase de una cantidad.
  function casoNiveles(r) {
    const q = r.de([2, 3, 4]), T = r.de([100, 200, 500, 1000, 2000, 5000]);
    if (q === 3 && T === 1000) return null;
    let k = 1; while ((q ** k - 1) / (q - 1) <= T) k++;
    let solo = 1; while (q ** (solo - 1) <= T) solo++;
    return {
      pregunta: [`En una cadena de avisos empieza 1 persona y cada una avisa a ${q}. ¿Cuántos niveles hacen falta, como mínimo, para que en total pasen de ${ent(T)} personas?`],
      datos: [D5.suma],
      opciones: opc(k, [
        { id: 'menos', valor: k - 1, error: 'AT-NMENOS1', siFuera: `Con ${k - 1} niveles hay ${ent((q ** (k - 1) - 1) / (q - 1))} personas en total: todavía no pasa de ${ent(T)}.` },
        { id: 'mas', valor: k + 1, error: 'AT-NMENOS1', siFuera: `Con ${k + 1} niveles también pasa, pero con ${k} ya bastaba.` },
        { id: 'solo', valor: solo !== k ? solo : null, error: 'AT-ULTIMO', siFuera: 'Ese es el primer nivel que por sí solo pasa la cantidad; se pide el total de todos los niveles.' },
        { id: 'divide', valor: Math.floor(T / q), error: 'AT-REPARTO-IGUAL', siFuera: `Dividir ${ent(T)} entre ${q} supone que cada nivel tiene ${q} personas; cada nivel multiplica.` },
      ], x => `${x} niveles`),
      solucion: { texto: `Con ${k} niveles el total es (${q}${supTxt(k)} − 1) ÷ ${q - 1} = ${ent((q ** k - 1) / (q - 1))}, y con ${k - 1}, ${ent((q ** (k - 1) - 1) / (q - 1))}.`, ecuacion: [S_(k), ` = ${ent((q ** k - 1) / (q - 1))} > ${ent(T)}`] },
    };
  }
  // Así se resuelve (idea 5): la razón y otro término desde dos términos (a₂ y a₅).
  function resuelvePG(s) {
    const r = azarU(s + 900), q = r.de([2, 3]), base = r.ent(2, 7), t = r.ent(7, 9);
    const a2 = base * q, a5 = base * q ** 4, at = base * q ** (t - 1);
    return {
      enunciado: ['En una progresión geométrica de términos positivos, ', A(2), ` = ${a2} y `, A(5), ` = ${ent(a5)}. ¿Cuánto vale `, A(t), '?'],
      datos: [D5.dos, D5.raiz],
      pasos: [
        { tipo: 'pide', texto: ['Piden ', A(t), '. Falta la razón.'] },
        { tipo: 'datos', texto: `Del lugar 2 al 5 hay 3 factores r.`, ecuacion: [A(2), ` = ${a2}`, SEP, A(5), ` = ${ent(a5)}`] },
        { tipo: 'regla', texto: 'Entre dos términos hay tantos factores r como la resta de sus lugares.', ecuacion: [{ sub: [te('a'), 'n'] }, ' = ', { sub: [te('a'), 'm'] }, { sup: [pa('r'), [lu('n'), ' − ', lu('m')]] }] },
        { tipo: 'cuentas', texto: `r³ = ${ent(a5)} ÷ ${a2} = ${q ** 3}, así que r = ${q}. Del lugar 2 al ${t} hay ${t - 2} factores.`, ecuacion: [A(t), ` = ${a2} × `, pot(q, t - 2), ` = `, te(at)] },
        { tipo: 'sentido', texto: `Comprueba desde a₅, con ${t - 5} factores más: cuadra.`, ecuacion: [A(t), ` = ${ent(a5)} × `, pot(q, t - 5), ' = ', te(at)] },
      ],
      respuesta: [A(t), ' = ', te(at)],
    };
  }

  // Ejemplos resueltos (idea 5). Cuentas rehechas aparte: 3 × 2⁵ = 96; 27 ÷ 81 = 1/3; 1 + 2 + … + 64 = 2⁷ − 1 = 127;
  // 5 × 4³ = 320; nivel 7 con r = 2: 2⁶ = 64; a₂ = 6, a₅ = 162: r³ = 27, r = 3; S₆ de 2, 6, 18 = 2 × 728 ÷ 2 = 728;
  // 100 × 2⁶ = 6 400; 1 536 = 3 × 2⁹: lugar 10; 8 × (1/2)⁴ = 0,5 m. Nivel 3: 1 + … + 256 = 2⁹ − 1 = 511 (512, 256,
  // 1 023, 2 × 9 = 18); 3 000 × 2⁵ = 96 000 (2⁶: 192 000; 2⁴: 48 000; 3 000 × 2 × 5 = 30 000; 3 000 × 5 = 15 000);
  // 2, x, 18 geométrica: x = 6; 6, y, 20 aritmética: y = 13 (con x = 10, 15; x = 6; 20 − 6 = 14; (2 + 20) ÷ 2 = 11);
  // 64, 32, …: S₆ = 126 (128; 63; a₆ = 2; S₅ = 124); cadena de 3: S₆ = 364, S₇ = 1 093 → 7 (6, 8, 1 093, 333).
  const EJEMPLOS_PG = [
    { nivel: 1, titulo: 'El sexto término',
      enunciado: 'En la progresión 3, 6, 12, 24, …, ¿cuál es el término de lugar 6?',
      datos: [D5.termino, D5.razon],
      solucion: [{ texto: ['La razón es ', pa('r'), ' = 6 ÷ 3 = 2. Del lugar 1 al 6 se multiplica 5 veces por 2.'], ecuacion: [A(6), ' = 3 × ', pot(2, 5), ' = 3 × 32 = ', te(96)] }],
      respuesta: [A(6), ' = ', te(96)] },
    { nivel: 1, titulo: 'Una razón que achica',
      enunciado: '¿Cuál es la razón de la progresión 81, 27, 9, 3, …?',
      datos: [D5.razon],
      solucion: [{ texto: 'Se divide un término entre el anterior. Cada término es la tercera parte del anterior.', ecuacion: [pa('r'), ' = 27 ÷ 81 = ', pa('1/3')] }],
      respuesta: [pa('r'), ' = ', pa('1/3')] },
    { nivel: 1, titulo: 'Duplicar hasta 64',
      enunciado: '¿Cuánto es 1 + 2 + 4 + 8 + 16 + 32 + 64?',
      datos: [D5.suma],
      solucion: [{ texto: 'Son 7 términos con a₁ = 1 y r = 2.', ecuacion: [S_(7), ' = 1 × (', pot(2, 7), ' − 1) ÷ (2 − 1) = 128 − 1 = ', su(127)] }],
      respuesta: [su(127)] },
    { nivel: 1, titulo: 'El cuarto término',
      enunciado: 'En la progresión 5, 20, 80, …, ¿cuál es el término de lugar 4?',
      datos: [D5.termino, D5.razon],
      solucion: [{ texto: 'La razón es 20 ÷ 5 = 4, y hasta el lugar 4 se multiplica 3 veces.', ecuacion: [A(4), ' = 5 × ', pot(4, 3), ' = 5 × 64 = ', te(320)] }],
      respuesta: [A(4), ' = ', te(320)] },
    { nivel: 1, titulo: 'El séptimo nivel',
      enunciado: 'En una cadena de avisos empieza 1 persona y cada una avisa a 2. ¿Cuántas personas hay en el nivel 7?',
      datos: [D5.termino],
      figura: cad([1, 2, 4, null], { etiquetas: [undefined, undefined, undefined, 'nivel 7'], r: 2 }),
      solucion: [{ texto: 'Del nivel 1 al 7 se multiplica 6 veces por 2.', ecuacion: [A(7), ' = 1 × ', pot(2, 6), ' = ', te(64)] }],
      respuesta: [te('64 personas')] },
    { nivel: 2, titulo: 'La razón desde dos términos',
      enunciado: 'En una progresión geométrica de términos positivos, a₂ = 6 y a₅ = 162. ¿Cuál es la razón?',
      datos: [D5.dos, D5.raiz],
      solucion: [{ texto: 'Del lugar 2 al 5 hay 3 factores r.', ecuacion: [{ sup: [pa('r'), '3'] }, ' = 162 ÷ 6 = 27'] },
        { texto: 'El número que multiplicado 3 veces da 27 es 3.', ecuacion: [pa('r'), ' = ', pa(3)] }],
      respuesta: [pa('r'), ' = ', pa(3)] },
    { nivel: 2, titulo: 'Seis términos sumados',
      enunciado: '¿Cuánto suman los 6 primeros términos de 2, 6, 18, 54, …?',
      datos: [D5.suma],
      solucion: [{ texto: 'Aquí a₁ = 2, r = 3 y n = 6; 3⁶ = 729.', ecuacion: [S_(6), ' = 2 × (729 − 1) ÷ (3 − 1) = 2 × 728 ÷ 2 = ', su(728)] }],
      respuesta: [S_(6), ' = ', su(728)] },
    { nivel: 2, titulo: 'Bacterias en dos horas',
      enunciado: 'Una colonia de 100 bacterias se duplica cada 20 minutos. ¿Cuántas hay después de 2 horas?',
      datos: [D5.termino, '1 hora = 60 minutos'],
      solucion: [{ texto: 'En 2 horas caben 120 ÷ 20 = 6 periodos: se duplica 6 veces.' },
        { texto: 'El término 1 son las 100 del comienzo, antes de duplicarse. Después de 6 duplicaciones se llega al término 7, y del 1 al 7 hay 6 factores 2.', ecuacion: [A(7), ' = 100 × ', pot(2, 7 - 1), ' = 100 × 64 = ', te('6 400')] }],
      respuesta: [te('6 400 bacterias')] },
    { nivel: 2, titulo: 'Dónde está el 1 536',
      enunciado: '¿Qué lugar ocupa el 1 536 en la progresión 3, 6, 12, 24, …?',
      datos: [D5.termino, '2⁹ = 512'],
      solucion: [{ texto: '1 536 ÷ 3 = 512 = 2⁹: desde el primero se multiplicó 9 veces por 2.', ecuacion: ['1 536 = 3 × ', pot(2, 9)] },
        { texto: 'Nueve factores llevan del lugar 1 al lugar 10.', ecuacion: [lu('n'), ' = 9 + 1 = ', lu(10)] }],
      respuesta: [lu('El lugar 10')] },
    { nivel: 2, titulo: 'Rebotes a la mitad',
      enunciado: 'Una pelota se suelta desde 8 m y cada rebote sube la mitad de la altura anterior. ¿Qué altura alcanza en el cuarto rebote?',
      datos: [D5.termino],
      solucion: [{ texto: 'Cada rebote multiplica la altura por 1/2: el cuarto rebote multiplica 4 veces.', ecuacion: ['8 × ', { sup: [{ par: [{ frac: ['1', '2'] }] }, '4'] }, ' = 8 ÷ 16 = ', te('0,5 m')] }],
      respuesta: [te('0,5 m')] },
    { nivel: 3, titulo: 'Duplicar hasta 256',
      enunciado: '¿Cuánto es 1 + 2 + 4 + 8 + … + 256?',
      alternativas: ['512', '256', '511', '1 023', '18'],
      datos: [D5.suma, '256 = 2⁸'],
      solucion: [
        { texto: '256 = 2⁸ es el término de lugar 9: hay 9 términos con r = 2.', ecuacion: [S_(9), ' = (', pot(2, 9), ' − 1) ÷ 1 = ', su(511)] },
        { texto: ['Las trampas: ', letra('A'), ' olvida restar 1; ', letra('B'), ' es solo el último; ', letra('D'), ' suma un término de más; ', letra('E'), ' multiplica 2 por 9.'] },
      ],
      respuesta: [letra('C'), ': ', su(511)] },
    { nivel: 3, titulo: 'Población que se duplica',
      enunciado: 'Una población se duplica cada 8 años. Hoy tiene 3 000 habitantes. ¿Cuántos tendrá dentro de 40 años?',
      alternativas: ['192 000', '96 000', '48 000', '30 000', '15 000'],
      datos: [D5.termino],
      solucion: [
        { texto: 'En 40 años hay 40 ÷ 8 = 5 periodos: se multiplica 5 veces por 2.', ecuacion: ['3 000 × ', pot(2, 5), ' = 3 000 × 32 = ', te('96 000')] },
        { texto: ['Las trampas: ', letra('A'), ' cuenta 6 periodos; ', letra('C'), ', 4; ', letra('D'), ' multiplica por 2 × 5; ', letra('E'), ' multiplica por 5.'] },
      ],
      respuesta: [letra('B'), ': ', te('96 000')] },
    { nivel: 3, titulo: 'Geométrica y aritmética',
      enunciado: 'Los números 2, x y 18 forman una progresión geométrica de razón positiva, y x, y, 20 forman una progresión aritmética. ¿Cuánto vale y?',
      alternativas: ['15', '6', '14', '13', '11'],
      datos: [D5.razon, D1.dif, '6 × 6 = 36'],
      solucion: [
        { texto: 'En la geométrica, x ÷ 2 = 18 ÷ x, así que x × x = 36 y x = 6. En la aritmética, y − 6 = 20 − y, así que 2y = 26.', ecuacion: ['y = 26 ÷ 2 = ', te(13)] },
        { texto: ['Las trampas: ', letra('A'), ' toma x = 10, el promedio de 2 y 18; ', letra('B'), ' es x; ', letra('C'), ' resta 20 − 6; ', letra('E'), ' promedia 2 y 20.'] },
      ],
      respuesta: [letra('D'), ': ', te('y = 13')] },
    { nivel: 3, titulo: 'Una razón de un medio',
      enunciado: '¿Cuánto suman los 6 primeros términos de 64, 32, 16, 8, …?',
      alternativas: ['128', '−63', '2', '124', '126'],
      datos: [D5.suma],
      solucion: [
        { texto: 'Aquí a₁ = 64, r = 1/2 y n = 6. Se puede sumar directo: 64 + 32 + 16 + 8 + 4 + 2.', ecuacion: [S_(6), ' = 64 + 32 + 16 + 8 + 4 + 2 = ', su(126)] },
        { texto: 'Con la fórmula da lo mismo, porque (1/2)⁶ = 1/64:', ecuacion: ['64 × (1/64 − 1) ÷ (1/2 − 1) = −63 ÷ (−1/2) = ', su(126)] },
        { texto: ['Las trampas: ', letra('A'), ' es el doble de 64; ', letra('B'), ' se queda con 64 × (1/64 − 1) = −63 y no divide entre r − 1; ', letra('C'), ' es solo el sexto; ', letra('D'), ' suma cinco.'] },
      ],
      respuesta: [letra('E'), ': ', su(126)] },
    { nivel: 3, titulo: 'Más de mil avisados',
      enunciado: 'En una cadena de avisos empieza 1 persona y cada una avisa a 3. ¿Cuántos niveles hacen falta, como mínimo, para que en total pasen de 1 000 personas?',
      alternativas: ['7', '6', '8', '1 093', '333'],
      datos: [D5.suma, '3⁶ = 729; 3⁷ = 2 187'],
      solucion: [
        { texto: 'Con 6 niveles hay (729 − 1) ÷ 2 = 364; con 7, (2 187 − 1) ÷ 2 = 1 093.', ecuacion: [S_(7), ' = 1 093 > 1 000'] },
        { texto: ['Las trampas: con ', letra('B'), ' no se llega; con ', letra('C'), ' sobra un nivel; ', letra('D'), ' es el total, no los niveles; ', letra('E'), ' divide 1 000 entre 3.'] },
      ],
      respuesta: [letra('A'), ': ', lu('7 niveles')] },
  ];

  const pg = {
    id: 'progresion-geometrica',
    titulo: 'Cada término multiplica por r',
    pregunta: '¿Qué pasa cuando cada término multiplica al anterior por el mismo número?',
    temas: ['Progresión geométrica'],
    pieza: SU,
    aprendizaje: 'En una progresión geométrica el término de lugar n lleva n − 1 factores r; restando la copia multiplicada por r se halla la suma.',
    actividad: 'Armar la cadena de avisos eligiendo quiénes empiezan, a cuántos avisa cada uno y los niveles.',
    // Lee: la cadena (1, 2, 4, 8), la razón, por qué restar no sirve y qué mirar. No suma ningún total de 5 niveles (la
    // predicción) ni muestra el truco de la copia.
    lee: {
      tarjetas: [
        { titulo: 'La cadena de avisos', texto: 'Cuando se suspenden las clases, la directora avisa a 2 profesores; cada profesor avisa a 2 familias, y cada familia a otras 2. Cada nivel de la cadena tiene el doble de personas que el anterior: 1, 2, 4, 8…',
          pieza: SU, dibujo: { datos: cad([1, 2, 4, 8], { r: 2 }).datos, estado: {} } },
        { titulo: 'La razón', texto: ['Si de un término al siguiente siempre se multiplica por el mismo número, la sucesión es una progresión geométrica. Ese número es su razón, ', pa('r'), ', y se halla dividiendo un término entre el anterior. Ojo: aquí r no es un residuo.'],
          ecuacion: [pa('r'), ' = 8 ÷ 4 = 2'] },
        { titulo: 'Restar no sirve aquí', texto: 'En 1, 2, 4, 8 las restas dan 1, 2 y 4: cambian cada vez. Lo que se repite no es lo que se suma, sino por cuánto se multiplica.' },
        { titulo: 'Qué mirar al jugar', texto: ['Elige quiénes empiezan, la razón ', pa('r'), ' y los niveles. Compara el último nivel con todos los de arriba juntos.'] },
      ],
    },
    ejemplos: EJEMPLOS_PG,
    juega: {
      pieza: SU,
      consigna: 'En la cadena de avisos del colegio, cada persona que recibe el aviso se lo pasa a la misma cantidad de personas.',
      mision: {
        texto: 'Haz que el último nivel tenga 54 personas.',
        // Una sola manera: a₁ de 1 a 2, r de 2 a 3 y hasta 4 niveles: solo 2 × 3³ = 54.
        logrado: v => v.a * v.r ** (v.n - 1) === 54,
        bien: 'Listo: 2 × 3 × 3 × 3 = 54, tres factores 3 desde el nivel 1.',
      },
      voz: 'Compara el último nivel con todos los de arriba.',
      leyenda: [
        { s: A(1), t: 'las personas que empiezan la cadena' },
        { s: pa('r'), t: 'a cuántas avisa cada persona' },
        { s: lu('n'), t: 'cuántos niveles tiene la cadena' },
        { s: S_('n'), t: 'todas las personas de la cadena' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Empiezan (a₁)', color: 'c-o', min: 1, max: 2, paso: 1, inicio: 1, unidad: '', decimales: 0 },
        { id: 'r', etiqueta: 'Cada una avisa a (r)', color: 'c-i', min: 2, max: 3, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'n', etiqueta: 'Niveles (n)', color: 'c-h', min: 1, max: 4, paso: 1, inicio: 3, unidad: '', decimales: 0 },
      ],
      dibujo: v => cad(Array.from({ length: v.n }, (_, i) => v.a * v.r ** i), { r: v.r }),
      lectura: v => {
        const u = v.a * v.r ** (v.n - 1), S = v.a * (v.r ** v.n - 1) / (v.r - 1);
        return [`Nivel ${v.n}: `, te(v.a), ' × ', { sup: [pa(v.r), String(v.n - 1)] }, ' = ', te(u), '; en total, ', S_(v.n), ' = ', su(S)];
      },
      minimo: 3,
    },
    predice: {
      pieza: SU,
      pregunta: 'Otra cadena empieza con 1 persona, cada una avisa a 3, y tiene 5 niveles. ¿Cuántas personas hay en toda la cadena?',
      datos: ['3⁴ = 81; 3⁵ = 243'],
      voz: 'Suma todos los niveles, no solo el último.',
      opciones: [
        { id: 'c', texto: '121 personas', correcta: true },
        { id: 'sindiv', texto: '242 personas', error: 'AT-SIN-DIVIDIR', siFuera: '243 − 1 = 242 sale del truco de la copia por 3, pero esa resta deja el doble de la suma: falta dividir entre 2.' },
        { id: 'ultimo', texto: '81 personas', error: 'AT-ULTIMO', siFuera: 'El nivel 5 tiene 3⁴ = 81, eso está bien; pero se piden todas las personas, también las de los niveles de arriba.' },
        { id: 'mul', texto: '15 personas', error: 'E-MUL', siFuera: 'Multiplicar 3 por 5 trata la cadena como si sumara 3 cada nivel; cada nivel multiplica por 3.' },
      ],
      dibujo: cad([1, 3, 9, 27, null], { etiquetas: [undefined, undefined, undefined, undefined, 'nivel 5'], r: 3 }),
      revelar: cad([1, 3, 9, 27, 81], { r: 3, pie: [['en total: 1 + 3 + 9 + 27 + 81']] }),
      coincide: 'Coincide: 1 + 3 + 9 + 27 + 81 = 121.',
      noCoincide: 'Revisemos nivel por nivel.',
    },
    mira: {
      haz: ['Suma los cinco niveles', 'Multiplica todo por 3', 'Resta las dos sumas'],
      pieza: SU,
      datos: cad([1, 3, 9, 27, 81], { r: 3 }).datos,
      voz: 'Primero los niveles; después, el truco de la copia.',
      pasos: [
        { estado: {}, texto: 'Los niveles son 1, 3, 9, 27 y 81: del nivel 1 al 5 se multiplica cuatro veces por 3.', ecuacion: [A(5), ' = 1 × ', pot(3, 4), ' = ', te(81)] },
        { estado: {}, texto: 'Sumados uno por uno dan 121.', ecuacion: [S_(5), ' = 1 + 3 + 9 + 27 + 81 = ', su(121)] },
        { estado: {}, texto: 'Sin sumar uno por uno: si toda la suma se multiplica por 3, cada nivel pasa a ser el siguiente.', ecuacion: ['3', S_(5), ' = 3 + 9 + 27 + 81 + 243'] },
        { estado: {}, texto: 'Al restar las dos sumas, los niveles de en medio se van: queda el 243 de la copia menos el 1 del comienzo.', ecuacion: ['3', S_(5), ' − ', S_(5), ' = 243 − 1 = 242', SEP, S_(5), ' = 242 ÷ 2 = ', su(121)] },
      ],
    },
    regla: {
      texto: 'En una progresión geométrica cada término es el anterior multiplicado por r. Hasta el lugar n se multiplica n − 1 veces. Para sumar, se resta a la suma su copia multiplicada por r: solo quedan el último de la copia y el primero. Entre dos términos se cuentan tantos factores r como la resta de sus lugares.',
      ecuacion: [{ sub: [te('a'), 'n'] }, ' = ', A(1), { sup: [pa('r'), [lu('n'), ' − 1']] }, SEP,
        S_('n'), ' = ', { frac: [[A(1), '(', { sup: [pa('r'), lu('n')] }, ' − 1)'], [pa('r'), ' − 1']] }, SEP,
        { sub: [te('a'), 'n'] }, ' = ', { sub: [te('a'), 'm'] }, { sup: [pa('r'), [lu('n'), ' − ', lu('m')]] }],
      condicion: 'se multiplica siempre por el mismo r, distinto de 0. Si r = 1, todos los términos son iguales y la suma es n veces a₁.',
      voz: 'Factores para el término; la copia para la suma.',
      // La copia por r, dibujada (lector en frío, 1 dic: se anunciaba y no se veía): cada término de la copia queda
      // debajo del mismo número de la suma, y al restar solo sobreviven el último de la copia y el primero.
      dibujo: { pieza: 'arit-tabla', estado: {}, datos: {
        columnas: [{ t: '' }, { t: '1' }, { t: '2' }, { t: '3' }, { t: '4' }, { t: '' }],
        filas: [['suma', ...[1, 3, 9, 27].map(x => ({ t: ent(x), color: 'o' })), ''],
          ['copia × 3', '', ...[3, 9, 27, 81].map(x => ({ t: ent(x), color: 'o' }))],
          ['resta', '−1', '0', '0', '0', '81']],
        filasMax: 3, cabeza: true } },
    },
    // En el mundo: cada color de pantalla va de 0 a 255 porque 1 + 2 + … + 128 = 2⁸ − 1. Números propios (la Predice es
    // de una cadena de razón 3); la pregunta usa los 10 bits de HDR10.
    mundo: {
      hecho: 'Cada color de la pantalla va de 0 a 255',
      parrafos: [
        ['Cada punto de la pantalla del celular mezcla rojo, verde y azul. La intensidad de cada uno se guarda en 8 bits, y cada bit vale el doble que el anterior: 1, 2, 4, 8, 16, 32, 64 y 128. Con todos los bits encendidos se tiene el valor más alto:',
          { linea: ['1 + 2 + 4 + … + 128 = ', pot(2, 8), ' − 1 = 255'] }],
        'Por eso los programas de dibujo piden cada color con un número del 0 al 255: son 256 niveles por color, y con los tres colores juntos salen 256 × 256 × 256 = 16 777 216 colores distintos.',
      ],
      pregunta: {
        texto: 'Las pantallas con HDR10 guardan cada color en 10 bits. ¿Cuál es el número más alto que cabe en esos 10 bits?',
        opciones: [
          { id: 'c', texto: '1 023', correcta: true },
          { id: 'uno', texto: '1 024', error: 'AT-OLVIDA-UNO',
            siFuera: 'Es cierto que 2¹⁰ = 1 024, pero la suma de los diez bits es una menos: el primer bit vale 1, no 2.' },
          { id: 'ultimo', texto: '512', error: 'AT-ULTIMO',
            siFuera: 'Es cierto que el bit más alto vale 512, pero se encienden los diez bits y se suman todos.' },
          { id: 'mul', texto: '20', error: 'E-MUL',
            siFuera: 'Es cierto que son 10 bits que valen el doble cada uno, pero eso es multiplicar por 2 diez veces, no 2 × 10.' },
        ],
        porque: 'Los 10 bits valen 1, 2, 4, …, 512, y su suma es 2¹⁰ − 1 = 1 023.',
      },
      fuente: '8 bits por canal, 0 a 255: IEC 61966-2-1 (sRGB). HDR10, 10 bits: Consumer Technology Association, HDR10 Media Profile (2015).',
    },
    resuelve: { pieza: SU, generar: resuelvePG },
    ahoraTu: {
      voz: 'Cuenta los factores r: uno menos que los términos.',
      generar(sem) {
        const r = azarU(sem + 45), tipo = sem % 5;
        return conCuatro([casoTerminoPG, casoRazon, casoSumaPG, casoPeriodos, casoNiveles][tipo], r);
      },
    },
  };

  // ---------- Idea 4 (rehecha, 1 dic): diferencias que se vuelven constantes (segundo orden) ----------
  // Conserva el id `diferencias`, con otra Predice (la de antes, «1, 2, 4, 8: depende de la regla», era la idea 2 de
  // Razonamiento inductivo). Objeto: la alcancía de Rosa, una pila de monedas por día (arit-sucesion, `pilas`). Cambia:
  // el día 1, el primer aumento d y cuánto crece cada aumento, δ. · Permanece: los aumentos crecen siempre lo mismo.
  // · Progresa: términos → aumentos → crecimiento de los aumentos. · Se reserva: el día 10 (la Predice; el juego llega al
  // 6) y la suma. · Debe verse: con δ = 0 es una progresión aritmética; con δ > 0 los aumentos son una.
  // Sin coeficientes a, b, c (propuesta, decisión 3): aₙ = a₁ + (n − 1)d + δ(n − 1)(n − 2) ÷ 2.
  // Errores: AT-LINEAL (repite el último aumento: «suponer crecimiento lineal», trampa del CSV en San Marcos 2025-I y
  // 2026-I) · RM2 (el doble de días, el doble: parcial) · AT-PRIMER-AUMENTO (una PA con el primer aumento) · AT-FORMULA-PA
  // (suma con la fórmula de la PA) · AT-DELTA-TERMINO (suma δ al término) · AL34 · hipótesis de aula.
  const D4 = {
    dif: 'Primeras diferencias (los aumentos): cada término menos el anterior; segundas: cuánto crece cada aumento',
    termino: 'Segundas diferencias iguales a δ: aₙ = a₁ + (n − 1)d + δ(n − 1)(n − 2) ÷ 2, con d = a₂ − a₁',
    suma: 'Su suma: Sₙ = na₁ + dn(n − 1) ÷ 2 + δn(n − 1)(n − 2) ÷ 6',
  };
  const a2o = (p, q, e, k) => p + (k - 1) * q + e * (k - 1) * (k - 2) / 2;
  const s2o = (p, q, e, k) => k * p + q * k * (k - 1) / 2 + e * k * (k - 1) * (k - 2) / 6;
  const lista2o = (p, q, e, k) => Array.from({ length: k }, (_, i) => a2o(p, q, e, i + 1));
  const conSigno = x => (x < 0 ? `− ${-x}` : `+ ${x}`);
  // Las pilas de la alcancía: un día por pila, con los aumentos debajo (turquesa) y, si se pide, las segundas diferencias.
  function pilas(xs, o = {}) {
    const ds = xs.slice(1).map((x, i) => (x === null || xs[i] === null ? null : x - xs[i]));
    return { pieza: SU, estado: {}, datos: Object.assign({ objeto: 'pilas',
      pilas: xs.map((x, i) => (x === null ? { salto: true }
        : { n: o.pide && i === xs.length - 1 ? 0 : x, tono: o.pide && i === xs.length - 1 ? 'hueco' : 'o',
          etiqueta: o.cortas ? String(o.dias ? o.dias[i] : i + 1) : `día ${o.dias ? o.dias[i] : i + 1}`, cuenta: o.pide && i === xs.length - 1 ? '?' : ent(x) })),
      difs: o.sinDifs ? [] : ds.map(x => (x === null ? null : [[`+${x}`, 'i']])) },
    o.difs2 ? { difs2: ds.slice(1).map((x, i) => (x === null || ds[i] === null ? null : [[String(x - ds[i]), 'i']])) } : {},
    o.pie ? { pie: o.pie } : {}) };
  }
  const tablaD = (t, o = {}) => {
    const d1 = t.slice(1).map((x, i) => x - t[i]), d2 = d1.slice(1).map((x, i) => x - d1[i]);
    return { pieza: 'arit-tabla', estado: {}, datos: {
      columnas: [{ t: '' }, ...t.map((_, i) => ({ t: String(i + 1) }))],
      filas: [['término', ...t.map(x => ({ t: ent(x), color: 'o' }))], ['aumento', ...d1.map(x => ({ t: ent(x), color: 'i' })), ''], ...(o.sinCrece ? [] : [['crece', ...d2.map(x => ({ t: ent(x), color: 'i' })), '', '']])],
      filasMax: o.sinCrece ? 2 : 3, cabeza: true } };
  };
  function azar2o(r) {
    const p = r.ent(-5, 20), q = r.ent(-3, 9), e = r.ent(1, 4);
    return [p, q, e];
  }
  // Casos de la Predice y de los ejemplos (a₁|d|δ): no se repiten.
  const USADOS4 = new Set(['2|3|2', '1|3|2', '2|4|2', '5|1|2', '10|3|2', '1|2|1', '4|3|2', '3|3|2', '4|2|2', '5|3|2', '3|2|2', '2|5|2', '3|1|2']);
  function casoSiguiente(r) {
    const [p, q, e] = azar2o(r); if (USADOS4.has(`${p}|${q}|${e}`)) return null;
    const t = lista2o(p, q, e, 6), ult = t[4] - t[3];
    return {
      pregunta: ['Las segundas diferencias de ', te(t.slice(0, 5).map(ent).join(', ')), ' son siempre iguales. ¿Qué término sigue?'],
      datos: [D4.dif],
      opciones: opc(t[5], [
        { id: 'lineal', valor: t[4] + ult, error: 'AT-LINEAL', siFuera: `Sumar el último aumento, ${ult}, está bien para una progresión aritmética; aquí el aumento también crece, ${e} cada vez.` },
        { id: 'delta', valor: t[4] + ult + 2 * e, error: 'AT-DELTA-DOBLE', siFuera: `El aumento crece ${e} de una vez a otra, no ${2 * e}: el siguiente aumento es ${ult} + ${e}.` },
        { id: 'doble', valor: t[4] > 0 ? 2 * t[4] : null, error: 'RM2', siFuera: 'Duplicar el último no es la regla: lo que se repite es cuánto crece cada aumento.' },
        { id: 'solo-delta', valor: t[4] + e, error: 'AT-DELTA-TERMINO', siFuera: `${e} es lo que crece el aumento, no lo que se suma al término.` },
      ], x => ent(x)),
      solucion: { texto: `Los aumentos crecen ${e}: el que sigue es ${ult} + ${e} = ${ult + e}.`, ecuacion: [`${ent(t[4])} + ${ult + e} = `, te(t[5])] },
    };
  }
  function casoLugar(r) {
    const [p, q, e] = azar2o(r); if (USADOS4.has(`${p}|${q}|${e}`)) return null;
    const k = r.ent(12, 30), t = lista2o(p, q, e, 4), an = a2o(p, q, e, k);
    return {
      pregunta: ['En la sucesión ', te(t.map(ent).join(', ') + ', …'), ' las segundas diferencias son siempre iguales. ¿Cuál es el término de lugar ', lu(k), '?'],
      datos: [D4.termino],
      opciones: opc(an, [
        { id: 'pa', valor: p + (k - 1) * q, error: 'AT-PRIMER-AUMENTO', siFuera: `a₁ + (n − 1)d está bien como comienzo, pero falta lo que crecen los aumentos: δ(n − 1)(n − 2) ÷ 2.` },
        { id: 'n', valor: p + k * q + e * k * (k - 1) / 2, error: 'AT-NMENOS1', siFuera: `La fórmula está bien, pero con n = ${k} se usa n − 1 = ${k - 1} y n − 2 = ${k - 2}, no ${k} y ${k - 1}.` },
        { id: 'sin2', valor: p + (k - 1) * q + e * (k - 1) * (k - 2), error: 'AT-SIN-MITAD', siFuera: `Falta dividir entre 2 el último tramo: δ(n − 1)(n − 2) ÷ 2.` },
        { id: 'lineal', valor: t[3] + (k - 4) * (t[3] - t[2]), error: 'AT-LINEAL', siFuera: 'Repetir el último aumento supone que ya no crece; aquí crece siempre lo mismo.' },
      ], x => ent(x)),
      solucion: { texto: `d = ${ent(t[1])} − ${t[0] < 0 ? `(${ent(t[0])})` : ent(t[0])} = ${ent(q)} y los aumentos crecen δ = ${e}.`, ecuacion: [A(k), ` = ${ent(p)} ${conSigno((k - 1) * q)} + ${e} × ${k - 1} × ${k - 2} ÷ 2 = `, te(an)] },
    };
  }
  function casoSuma2o(r) {
    const p = r.ent(1, 12), q = r.ent(1, 8), e = r.ent(1, 4); if (USADOS4.has(`${p}|${q}|${e}`)) return null;
    const k = r.ent(8, 20), t = lista2o(p, q, e, 4), S = s2o(p, q, e, k), an = a2o(p, q, e, k);
    return {
      pregunta: ['Las segundas diferencias de ', te(t.join(', ') + ', …'), ' son siempre iguales. ¿Cuánto suman sus ', lu(k), ' primeros términos?'],
      datos: [D4.termino, D4.suma],
      opciones: opc(S, [
        { id: 'pa', valor: Number.isInteger((p + an) * k / 2) ? (p + an) * k / 2 : null, error: 'AT-FORMULA-PA', siFuera: `(primero + último) × n ÷ 2 solo vale si los aumentos son iguales; aquí crecen.` },
        { id: 'ultimo', valor: k * an, error: 'AT-SUMA', siFuera: `El término ${k} es ${ent(an)}, pero los demás valen menos.` },
        { id: 'seis', valor: k * p + q * k * (k - 1) / 2 + e * k * (k - 1) * (k - 2) / 2, error: 'AT-DIVIDE-MAL', siFuera: 'En la suma, el último tramo se divide entre 6, no entre 2.' },
      ], x => ent(x)),
      solucion: { texto: `Con a₁ = ${p}, d = ${q} y δ = ${e}:`, ecuacion: [S_(k), ` = ${k} × ${p} + ${q} × ${k} × ${k - 1} ÷ 2 + ${e} × ${k} × ${k - 1} × ${k - 2} ÷ 6 = `, su(S)] },
    };
  }
  function casoCual(r) {
    const p = r.ent(1, 15), q = r.ent(0, 6), e = r.ent(1, 4); if (USADOS4.has(`${p}|${q}|${e}`)) return null;
    const k = r.ent(9, 25), X = a2o(p, q, e, k), t = lista2o(p, q, e, 4);
    return {
      pregunta: ['Las segundas diferencias de ', te(t.join(', ') + ', …'), ' son siempre iguales. ¿Qué lugar ocupa el término ', te(X), '?'],
      datos: [D4.termino, 'Un lugar es un número entero: 1, 2, 3…'],
      opciones: opc(k, [
        { id: 'antes', valor: k - 1, error: 'AT-NMENOS1', siFuera: `El término de lugar ${k - 1} es ${ent(a2o(p, q, e, k - 1))}, todavía menor.` },
        { id: 'despues', valor: k + 1, error: 'AT-NMENOS1', siFuera: `El término de lugar ${k + 1} es ${ent(a2o(p, q, e, k + 1))}, ya mayor.` },
        { id: 'pa', valor: q > 0 && Number.isInteger((X - p) / q) ? (X - p) / q + 1 : null, error: 'AT-PRIMER-AUMENTO', siFuera: 'Contar saltos iguales al primer aumento sirve en una progresión aritmética; aquí los aumentos crecen.' },
        { id: 'uno', valor: X - p + 1, error: 'AL34', siFuera: 'Restar el primero está bien, pero cada lugar no suma 1 al término.' },
      ], x => `El lugar ${x}`),
      solucion: { texto: `Se prueba n en la fórmula: con n = ${k} da justo ${ent(X)}.`, ecuacion: [A(k), ` = ${p} + ${(k - 1) * q} + ${e} × ${k - 1} × ${k - 2} ÷ 2 = `, te(X)] },
    };
  }
  // Examen (San Marcos 2024-I, 33): cuántos días hasta juntar un total, con cantidades diarias de segundo orden.
  function casoDias(r) {
    const p = r.ent(1, 10), q = r.ent(1, 6), e = r.ent(1, 3); if (USADOS4.has(`${p}|${q}|${e}`)) return null;
    const k = r.ent(6, 14), T = s2o(p, q, e, k), t = lista2o(p, q, e, 4);
    return {
      pregunta: [`Rosa pone en su alcancía ${t.join(', ')}, … monedas en días seguidos, y las segundas diferencias son siempre iguales. ¿En cuántos días junta ${ent(T)} monedas en total?`],
      datos: [D4.termino, D4.suma],
      opciones: opc(k, [
        { id: 'menos', valor: k - 1, error: 'AT-NMENOS1', siFuera: `En ${k - 1} días junta solo ${ent(s2o(p, q, e, k - 1))}.` },
        { id: 'mas', valor: k + 1, error: 'AT-NMENOS1', siFuera: `En ${k + 1} días ya junta ${ent(s2o(p, q, e, k + 1))}, más de lo pedido.` },
        { id: 'igual', valor: T % p === 0 ? T / p : null, error: 'AT-REPARTO-IGUAL', siFuera: `Dividir entre ${p} supone que todos los días pone lo del primero; cada día pone más.` },
        { id: 'termino', valor: a2o(p, q, e, k), error: 'AT-SUMA', siFuera: 'Ese número es lo que pone el último día, no cuántos días pasan.' },
      ], x => `En ${x} días`),
      solucion: { texto: `Se prueba la suma de los n primeros: con n = ${k} da ${ent(T)}.`, ecuacion: [S_(k), ` = ${k} × ${p} + ${q} × ${k * (k - 1) / 2} + ${e} × ${k * (k - 1) * (k - 2) / 6} = ${ent(T)}`] },
    };
  }
  // Así se resuelve (idea 4): el término de lugar n, con una lista que empieza más arriba.
  function resuelveDif(s) {
    const r = azarU(s + 900), p = r.ent(21, 40), q = r.ent(2, 9), e = r.ent(1, 3), k = r.ent(15, 25);
    const t = lista2o(p, q, e, 4), an = a2o(p, q, e, k);
    return {
      enunciado: ['Las segundas diferencias de ', te(t.join(', ') + ', …'), ' son siempre iguales. ¿Cuál es el término de lugar ', lu(k), '?'],
      datos: [D4.termino],
      dibujo: tablaD(t),
      pasos: [
        { tipo: 'pide', texto: ['Piden ', A(k), '. Escribir la lista hasta ahí es largo: conviene la fórmula.'] },
        { tipo: 'datos', texto: `Los aumentos son ${t[1] - t[0]}, ${t[2] - t[1]} y ${t[3] - t[2]}: crecen ${e} cada vez.`, ecuacion: [A(1), ` = ${p}`, SEP, pa('d'), ` = ${t[1] - t[0]}`, SEP, pa('δ'), ` = ${e}`] },
        { tipo: 'regla', texto: 'El término es el primero, más n − 1 veces el primer aumento, más lo que crecieron los aumentos.', ecuacion: [{ sub: [te('a'), 'n'] }, ' = ', A(1), ' + (', lu('n'), ' − 1)', pa('d'), ' + ', pa('δ'), { frac: [['(', lu('n'), ' − 1)(', lu('n'), ' − 2)'], '2'] }] },
        { tipo: 'cuentas', texto: `Con n = ${k}: n − 1 = ${k - 1} y n − 2 = ${k - 2}.`, ecuacion: [A(k), ` = ${p} + ${k - 1} × ${q} + ${e} × ${(k - 1) * (k - 2) / 2} = `, te(an)] },
        { tipo: 'sentido', texto: `Comprueba con n = 4: ${p} + 3 × ${q} + ${e} × 3 = ${a2o(p, q, e, 4)}, el cuarto término de la lista. Cuadra.` },
      ],
      respuesta: [A(k), ' = ', te(an)],
    };
  }

  // Ejemplos resueltos (idea 4). Cuentas rehechas aparte: 1, 4, 9, 16, 25 → 36; 2, 6, 12, 20, 30 → δ = 2; 5, 6, 9, 14, 21 →
  // 30; 2, 4, 8, 16, 32: segundas 2, 4, 8 (no); 10, 13, 18, 25, 34 → 45; a₂₀ de 1, 3, 6, 10 = 1 + 38 + 171 = 210; a₁₅ de 4,
  // 7, 12, 19 = 4 + 42 + 182 = 228; S₁₀ de 3, 6, 11, 18 = 30 + 135 + 240 = 405; 146 en 3, 6, 11, 18: lugar 12; S₈ de 1, 3,
  // 6, 10 = 8 + 56 + 56 = 120. Nivel 3: 4, 6, 10, 16: S₈ = 32 + 56 + 112 = 200 (S₇ = 140, S₉ = 276; 200 ÷ 4 = 50; a₈ =
  // 60); a₂₀ de 5, 8, 13, 20 = 404 (5 + 19 × 3 = 62; a₂₁ = 445; 29 + 15 × 9 = 164; 4 × 29 = 116); S₁₀ de 3, 5, 9, 15 =
  // 30 + 90 + 240 = 360 (a₁₀ = 93; (3 + 93) × 5 = 480; 930; con ÷ 2: 840); a₁ = 2, a₂ = 7, a₃ = 14: a₁₀ = 2 + 45 + 72 =
  // 119 (2 + 45 = 47; 14 + 7 × 7 = 63; con n: 2 + 50 + 90 = 142; sin ÷ 2: 191); 230 en 5, 6, 9, 14, 21: lugar 16 (15 y
  // 17 dan 201 y 261; 230 − 5 + 1 = 226; 230 ÷ 5 = 46).
  const EJEMPLOS_DIF = [
    { nivel: 1, titulo: 'Después del 25',
      enunciado: 'Las segundas diferencias de 1, 4, 9, 16, 25 son siempre iguales. ¿Qué término sigue?',
      datos: [D4.dif],
      figura: tablaD([1, 4, 9, 16, 25]),
      solucion: [{ texto: 'Los aumentos son 3, 5, 7 y 9: crecen 2 cada vez. El que sigue es 9 + 2 = 11.', ecuacion: ['25 + 11 = ', te(36)] }],
      respuesta: [te(36)] },
    { nivel: 1, titulo: 'La segunda diferencia',
      enunciado: '¿Cuánto vale la segunda diferencia de 2, 6, 12, 20, 30?',
      datos: [D4.dif],
      solucion: [{ texto: 'Primeras diferencias: 4, 6, 8, 10. Segundas: 2, 2, 2.', ecuacion: [pa('δ'), ' = 6 − 4 = ', pa(2)] }],
      respuesta: [pa('δ'), ' = ', pa(2)] },
    { nivel: 1, titulo: 'Después del 21',
      enunciado: 'Las segundas diferencias de 5, 6, 9, 14, 21 son siempre iguales. ¿Qué término sigue?',
      datos: [D4.dif],
      figura: tablaD([5, 6, 9, 14, 21], { sinCrece: true }),
      solucion: [{ texto: 'Los aumentos son 1, 3, 5 y 7: crecen 2. El que sigue es 9.', ecuacion: ['21 + 9 = ', te(30)] }],
      respuesta: [te(30)] },
    { nivel: 1, titulo: '¿Es de segundo orden?',
      enunciado: '¿Es de segundo orden la sucesión 2, 4, 8, 16, 32?',
      datos: [D4.dif],
      solucion: [{ texto: 'Primeras diferencias: 2, 4, 8, 16. Segundas: 2, 4, 8. No son iguales.' }],
      respuesta: 'No: sus segundas diferencias cambian' },
    { nivel: 1, titulo: 'Después del 34',
      enunciado: 'Las segundas diferencias de 10, 13, 18, 25, 34 son siempre iguales. ¿Qué término sigue?',
      datos: [D4.dif],
      solucion: [{ texto: 'Los aumentos son 3, 5, 7 y 9: el que sigue es 11.', ecuacion: ['34 + 11 = ', te(45)] }],
      respuesta: [te(45)] },
    { nivel: 2, titulo: 'El vigésimo término',
      enunciado: 'Las segundas diferencias de 1, 3, 6, 10, 15, … son siempre iguales. ¿Cuál es el término de lugar 20?',
      datos: [D4.termino],
      solucion: [{ texto: ['Aquí ', A(1), ' = 1, ', pa('d'), ' = 2 y los aumentos crecen ', pa('δ'), ' = 1.'] },
        { texto: 'Con n = 20:', ecuacion: [A(20), ' = 1 + 19 × 2 + 1 × 19 × 18 ÷ 2 = 1 + 38 + 171 = ', te(210)] }],
      respuesta: [A(20), ' = ', te(210)] },
    { nivel: 2, titulo: 'El término de lugar 15',
      enunciado: 'Las segundas diferencias de 4, 7, 12, 19, 28, … son siempre iguales. ¿Cuál es el término de lugar 15?',
      datos: [D4.termino],
      solucion: [{ texto: ['Aumentos 3, 5, 7, 9: ', pa('d'), ' = 3 y ', pa('δ'), ' = 2.'] },
        { texto: 'Con n = 15:', ecuacion: [A(15), ' = 4 + 14 × 3 + 2 × 14 × 13 ÷ 2 = 4 + 42 + 182 = ', te(228)] }],
      respuesta: [A(15), ' = ', te(228)] },
    { nivel: 2, titulo: 'Los diez primeros, sumados',
      enunciado: 'Las segundas diferencias de 3, 6, 11, 18, … son siempre iguales. ¿Cuánto suman sus 10 primeros términos?',
      datos: [D4.termino, D4.suma],
      solucion: [{ texto: ['Aquí ', A(1), ' = 3, ', pa('d'), ' = 3 y ', pa('δ'), ' = 2.'] },
        { texto: 'Con n = 10, las dos fracciones de la fórmula valen:', ecuacion: ['10 × 9 ÷ 2 = 45', SEP, '10 × 9 × 8 ÷ 6 = 120'] },
        { texto: 'Se reemplaza:', ecuacion: [S_(10), ' = 10 × 3 + 3 × 45 + 2 × 120 = 30 + 135 + 240 = ', su(405)] }],
      respuesta: [S_(10), ' = ', su(405)] },
    { nivel: 2, titulo: 'Dónde está el 146',
      enunciado: 'Las segundas diferencias de 3, 6, 11, 18, … son siempre iguales. ¿Qué lugar ocupa el 146?',
      datos: [D4.termino],
      solucion: [{ texto: 'Con a₁ = 3, d = 3 y δ = 2, el término es 3 + 3(n − 1) + (n − 1)(n − 2). Se prueban lugares: con n = 12 da 3 + 33 + 110.', ecuacion: [A(12), ' = 3 + 33 + 110 = 146'] }],
      respuesta: [lu('El lugar 12')] },
    { nivel: 2, titulo: 'Ocho días de alcancía',
      enunciado: 'Rosa pone 1, 3, 6, 10, … monedas en días seguidos, con segundas diferencias iguales. ¿Cuántas monedas junta en 8 días?',
      datos: [D4.termino, D4.suma],
      figura: pilas([1, 3, 6, 10]),
      solucion: [{ texto: ['Aquí ', A(1), ' = 1, ', pa('d'), ' = 2 y ', pa('δ'), ' = 1.'] },
        { texto: 'Con n = 8:', ecuacion: [S_(8), ' = 8 × 1 + 2 × 28 + 1 × 56 = ', su(120)] }],
      respuesta: [su('120 monedas')] },
    { nivel: 3, titulo: 'Días para juntar 200',
      enunciado: 'Una tienda vende 4, 6, 10, 16, 24, … polos en días seguidos, con segundas diferencias iguales. ¿En cuántos días vende 200 polos en total?',
      alternativas: ['7', '9', '50', '60', '8'],
      datos: [D4.termino, D4.suma],
      solucion: [
        { texto: 'Con a₁ = 4, d = 2 y δ = 2, se prueba la suma: S₇ = 28 + 42 + 70 = 140 y S₈ = 32 + 56 + 112 = 200.', ecuacion: [S_(8), ' = 200'] },
        { texto: ['Las trampas: en ', letra('A'), ' solo van 140 y en ', letra('B'), ' ya son 276; ', letra('C'), ' divide 200 entre 4, como si cada día vendiera 4; ', letra('D'), ' es lo que vende el día 8.'] },
      ],
      respuesta: [letra('E'), ': ', lu('en 8 días')] },
    { nivel: 3, titulo: 'Lejos en la lista',
      enunciado: 'Las segundas diferencias de 5, 8, 13, 20, 29, … son siempre iguales. ¿Cuál es el término de lugar 20?',
      alternativas: ['62', '445', '164', '404', '116'],
      datos: [D4.termino],
      solucion: [
        { texto: 'Aumentos 3, 5, 7, 9: d = 3 y δ = 2.', ecuacion: [A(20), ' = 5 + 19 × 3 + 2 × 19 × 18 ÷ 2 = 5 + 57 + 342 = ', te(404)] },
        { texto: ['Las trampas: ', letra('A'), ' suma siempre 3; ', letra('B'), ' es el lugar 21; ', letra('C'), ' repite el último aumento, 9; ', letra('E'), ' multiplica por 4 el quinto término.'] },
      ],
      respuesta: [letra('D'), ': ', te(404)] },
    { nivel: 3, titulo: 'La suma de diez',
      enunciado: 'Las segundas diferencias de 3, 5, 9, 15, 23, … son siempre iguales. ¿Cuánto suman sus 10 primeros términos?',
      alternativas: ['360', '480', '930', '840', '93'],
      datos: [D4.termino, D4.suma],
      solucion: [
        { texto: 'Aquí a₁ = 3, d = 2 y δ = 2.', ecuacion: [S_(10), ' = 10 × 3 + 2 × 45 + 2 × 120 = 30 + 90 + 240 = ', su(360)] },
        { texto: ['Las trampas: ', letra('B'), ' usa la suma de una progresión aritmética, que aquí no vale; ', letra('C'), ' toma todos como el décimo, 93; ', letra('D'), ' divide entre 2 en vez de 6; ', letra('E'), ' es solo el décimo término.'] },
      ],
      respuesta: [letra('A'), ': ', su(360)] },
    { nivel: 3, titulo: 'Con tres términos',
      enunciado: 'Una sucesión de segundo orden (sus segundas diferencias son siempre iguales) empieza con 2, 7 y 14. ¿Cuál es su término de lugar 10?',
      alternativas: ['47', '119', '63', '142', '191'],
      datos: [D4.termino],
      solucion: [
        { texto: 'Aumentos 5 y 7: d = 5 y δ = 2.', ecuacion: [A(10), ' = 2 + 9 × 5 + 2 × 9 × 8 ÷ 2 = 2 + 45 + 72 = ', te(119)] },
        { texto: ['Las trampas: ', letra('A'), ' suma siempre 5; ', letra('C'), ' repite el último aumento, 7; ', letra('D'), ' cuenta un lugar de más en las dos partes: 2 + 10 × 5 + 2 × 10 × 9 ÷ 2 = 142; ', letra('E'), ' no divide entre 2.'] },
      ],
      respuesta: [letra('B'), ': ', te(119)] },
    { nivel: 3, titulo: 'Dónde está el 230',
      enunciado: 'Las segundas diferencias de 5, 6, 9, 14, 21, … son siempre iguales. ¿Qué lugar ocupa el término 230?',
      alternativas: ['15', '17', '16', '226', '46'],
      datos: [D4.termino],
      solucion: [
        { texto: 'Con a₁ = 5, d = 1 y δ = 2, el término es 5 + (n − 1) + (n − 1)(n − 2). Con n = 16 da 5 + 15 + 210.', ecuacion: [A(16), ' = 5 + 15 + 210 = 230'] },
        { texto: ['Las trampas: los lugares 15 y 17 dan 201 y 261 (', letra('A'), ' y ', letra('B'), '); ', letra('D'), ' supone que cada lugar suma 1; ', letra('E'), ' divide 230 entre 5.'] },
      ],
      respuesta: [letra('C'), ': ', lu('el lugar 16')] },
  ];

  const orden = {
    id: 'diferencias',
    titulo: 'Diferencias que se vuelven constantes',
    pregunta: '¿Cómo seguir una lista cuyos aumentos crecen siempre lo mismo?',
    temas: ['Sucesiones de orden superior'],
    pieza: SU,
    aprendizaje: 'Con segundas diferencias δ, el término es el primero más n − 1 veces d más lo que crecieron los aumentos; la suma tiene fórmula.',
    actividad: 'Llenar la alcancía de Rosa eligiendo el primer día, el primer aumento y cuánto crece.',
    // Lee: la alcancía (1, 2, 5, 10), primeras y segundas diferencias, δ y qué mirar. No da la fórmula ni ningún día lejano.
    lee: {
      tarjetas: [
        { titulo: 'La alcancía de Rosa', texto: 'Rosa pone monedas en su alcancía: 1 el día 1, 2 el día 2, 5 el día 3 y 10 el día 4. Cada día pone más, pero no siempre lo mismo de más.',
          pieza: SU, dibujo: { datos: pilas([1, 2, 5, 10], { sinDifs: true }).datos, estado: {} } },
        { titulo: 'Primeras diferencias', texto: 'Si restas cada día menos el anterior salen los aumentos: 1, 3 y 5. No son iguales, así que no es una progresión aritmética.',
          ecuacion: ['2 − 1 = 1', SEP, '5 − 2 = 3', SEP, '10 − 5 = 5'] },
        { titulo: 'Segundas diferencias', texto: ['Si restas otra vez, ahora los aumentos, salen las segundas diferencias: 2 y 2. Cuando son siempre iguales, la sucesión es de segundo orden; a ese valor lo llamamos ', pa('δ'), ' (delta).'],
          ecuacion: ['3 − 1 = 2', SEP, '5 − 3 = 2'] },
        { titulo: 'Qué mirar al jugar', texto: ['Elige el día 1, el primer aumento ', pa('d'), ' y cuánto crece cada aumento, ', pa('δ'), '. Mira los aumentos debajo de las pilas.'] },
      ],
    },
    ejemplos: EJEMPLOS_DIF,
    juega: {
      pieza: SU,
      consigna: 'Rosa pone en su alcancía, cada día, unas monedas más que el día anterior, y ese aumento también crece.',
      mision: {
        texto: 'Que los aumentos crezcan de 2 en 2 y que el día 6 ponga 28 monedas.',
        // Una sola manera: δ = 2 y a₁ + 5d + 20 = 28 con a₁ de 1 a 5 da a₁ = 3 y d = 1.
        logrado: v => v.e === 2 && a2o(v.a, v.d, v.e, 6) === 28,
        bien: 'Listo: 3, 4, 7, 12, 19 y 28 monedas.',
      },
      voz: 'Mira cómo cambian los aumentos.',
      leyenda: [
        { s: A(1), t: 'las monedas del día 1' },
        { s: pa('d'), t: 'el aumento del día 1 al 2' },
        { s: pa('δ'), t: 'cuánto crece cada aumento' },
        { s: pa('+3'), t: 'un aumento, debajo de dos pilas' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Día 1 (a₁)', color: 'c-o', min: 1, max: 5, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'd', etiqueta: 'Primer aumento (d)', color: 'c-i', min: 0, max: 4, paso: 1, inicio: 1, unidad: '', decimales: 0 },
        { id: 'e', etiqueta: 'Crece (δ)', color: 'c-i', min: 0, max: 3, paso: 1, inicio: 1, unidad: '', decimales: 0 },
      ],
      dibujo: v => pilas(lista2o(v.a, v.d, v.e, 6), { difs2: true }),
      lectura: v => {
        const t = lista2o(v.a, v.d, v.e, 6), ds = t.slice(1).map((x, i) => x - t[i]);
        return v.e ? ['Aumentos ', pa(ds.join(', ')), ': cada uno crece ', pa(v.e)] : ['Aumentos ', pa(ds.join(', ')), ': no crecen, es una progresión aritmética'];
      },
      minimo: 3,
    },
    predice: {
      pieza: SU,
      pregunta: 'Rosa puso 2, 5, 10, 17 y 26 monedas los días 1 a 5, y sigue igual. ¿Cuántas monedas pone el día 10?',
      datos: ['Días 1 a 5: 2, 5, 10, 17 y 26 monedas'],
      voz: 'Mira los aumentos y cómo cambian.',
      opciones: [
        { id: 'c', texto: '101 monedas', correcta: true },
        { id: 'lineal', texto: '71 monedas', error: 'AT-LINEAL', siFuera: 'Sumar aumentos está bien, pero no siempre 9: los aumentos 3, 5, 7, 9 crecen 2 cada día, y el día 10 el aumento ya es 19.' },
        { id: 'doble', texto: '52 monedas', error: 'RM2', siFuera: 'El día 10 es el doble de días que el 5, pero las monedas no crecen en proporción: los aumentos se hacen cada vez más grandes.' },
        { id: 'pa', texto: '29 monedas', error: 'AT-PRIMER-AUMENTO', siFuera: 'Sumar 3 cada día sirve solo del día 1 al 2: después los aumentos crecen.' },
      ],
      dibujo: pilas([2, 5, 10, 17, 26, null, 0], { dias: [1, 2, 3, 4, 5, '…', 10], pide: true }),
      revelar: pilas(lista2o(2, 3, 2, 10), { cortas: true, sinDifs: true, pie: [['días 1 a 10']] }),
      coincide: 'Coincide: los aumentos 11, 13, 15, 17 y 19 llevan de 26 a 101.',
      noCoincide: 'Revisemos cómo crecen los aumentos.',
    },
    mira: {
      haz: ['Resta los aumentos', 'Sigue hasta el día 10', 'Llega sin la lista'],
      pieza: 'arit-tabla',
      datos: tablaD(lista2o(2, 3, 2, 10)).datos,
      voz: 'Primero los aumentos; después, cuánto crecen.',
      pasos: [
        { estado: { fila: 1 }, texto: 'Los aumentos de los días 1 a 5 son 3, 5, 7 y 9.', ecuacion: ['5 − 2 = 3', SEP, '26 − 17 = 9'] },
        { estado: { fila: 2 }, texto: 'Cada aumento es 2 más que el anterior: la segunda diferencia es siempre 2.', ecuacion: [pa('δ'), ' = 2'] },
        { estado: { fila: 1 }, texto: 'Siguiendo igual, los aumentos de los días 6 a 10 son 11, 13, 15, 17 y 19.', ecuacion: ['26 + 11 + 13 + 15 + 17 + 19 = ', te(101)] },
        { estado: { fila: 0 }, texto: 'Sin escribir la lista: al primero se le suman 9 veces el primer aumento y lo que crecieron los aumentos.', ecuacion: [A(10), ' = 2 + 9 × 3 + 2 × 9 × 8 ÷ 2 = 2 + 27 + 72 = ', te(101)] },
      ],
    },
    regla: {
      texto: 'Si las segundas diferencias valen siempre δ, el término de lugar n es el primero, más n − 1 veces el primer aumento d, más lo que crecieron los aumentos. La suma de los n primeros, Sₙ, se arma con las mismas tres partes. Cada fórmula va en dos renglones: el que empieza con «+» sigue al de arriba.',
      ecuacion: [{ sub: [te('a'), 'n'] }, ' = ', A(1), ' + (', lu('n'), ' − 1)', pa('d'), SEP, '+ ', { frac: [[pa('δ'), '(', lu('n'), ' − 1)(', lu('n'), ' − 2)'], '2'] }, SEP,
        S_('n'), ' = ', lu('n'), A(1), ' + ', { frac: [[pa('d'), lu('n'), '(', lu('n'), ' − 1)'], '2'] }, SEP, '+ ', { frac: [[pa('δ'), lu('n'), '(', lu('n'), ' − 1)(', lu('n'), ' − 2)'], '6'] }],
      condicion: 'todas las segundas diferencias son iguales. Con δ = 0 la sucesión es una progresión aritmética y queda la regla de la idea 1.',
      voz: 'El primero, los aumentos y cuánto crecen.',
      dibujo: tablaD(lista2o(2, 3, 2, 6)),
    },
    // En el mundo: la Máquina Diferencial n.º 2 de Babbage (diseño de 1846 a 1849; Science Museum, 1991). Números propios:
    // la tabla de n² + n + 41 (43, 47, 53, 61, 71 → 83) y, en la pregunta, 131 y 151 → 173. La Predice da 101.
    mundo: {
      hecho: 'Una máquina diseñada en 1849 hacía tablas solo sumando',
      parrafos: [
        'Charles Babbage diseñó entre 1846 y 1849 su Máquina Diferencial n.º 2, para calcular tablas de números sin los errores de las personas que las copiaban. El Museo de Ciencias de Londres la construyó con sus planos y la terminó en 1991: funciona y calcula con números de 31 cifras.',
        ['Su secreto es el de esta idea: en la tabla de 43, 47, 53, 61, 71, …, los aumentos 4, 6, 8, 10 crecen siempre 2. Con el último valor y su aumento, la máquina saca el siguiente solo sumando:',
          { linea: ['10 + 2 = 12', SEP, '71 + 12 = 83'] },
          'Así llenaba páginas enteras, también con reglas que necesitan hasta siete filas de diferencias.'],
      ],
      pregunta: {
        texto: 'En una tabla de la máquina, los dos últimos valores son 131 y 151, y las segundas diferencias valen 2. ¿Cuál es el valor siguiente?',
        opciones: [
          { id: 'c', texto: '173', correcta: true },
          { id: 'lineal', texto: '171', error: 'AT-LINEAL',
            siFuera: 'Es cierto que el último aumento es 151 − 131 = 20, pero el aumento siguiente crece 2 y vale 22.' },
          { id: 'delta', texto: '153', error: 'AT-DELTA-TERMINO',
            siFuera: 'Es cierto que las segundas diferencias valen 2, pero ese 2 se suma al aumento, no al valor.' },
          { id: 'doble', texto: '302', error: 'RM2',
            siFuera: 'Es cierto que los valores crecen, pero no se duplican: la máquina solo suma el aumento.' },
        ],
        porque: 'El último aumento es 151 − 131 = 20; el siguiente crece 2 y vale 22, así que el valor que sigue es 151 + 22 = 173.',
      },
      fuente: 'Science Museum Group, «Difference Engine No. 2» (diseño de 1846 a 1849, construida en 1991; 31 cifras, hasta séptimo orden).',
    },
    resuelve: { pieza: 'arit-tabla', generar: resuelveDif },
    ahoraTu: {
      voz: 'Saca los aumentos y mira cuánto crecen.',
      generar(sem) {
        const r = azarU(sem + 44), tipo = sem % 5;
        return conCuatro([casoSiguiente, casoLugar, casoSuma2o, casoCual, casoDias][tipo], r);
      },
    },
  };

  // ---------- Idea 6 (rehecha, 1 dic): sumar sin fin sin pasarse ----------
  // Conserva el id `suma-infinita`, con otra Predice (la de antes, «¿a qué se acerca 1 + 1/2 + 1/4 + …?», la mostraba el
  // juego con su rótulo «límite 2»). Objeto: la tira de chocolate que Rosa parte en trozos cada vez más chicos
  // (arit-sucesion, `barra`). Cambia: la razón (1/2, 1/3, 2/3) y los trozos. · Permanece: lo que falta se achica sin
  // llegar a cero. · Progresa: sumas parciales cada vez más cerca de un número. · Se reserva: una razón negativa de
  // tamaño 1, 1 − 1 + 1 − … (la Predice). · Debe verse: lo comido nunca pasa la raya.
  // Errores: AGR (agrupa de a dos y dice 0) y PROI (promedia 1 y 0 y dice 1/2): documentados, Bagni (2005), estudiantes
  // italianos (docs/investigacion/etapa10/aritmetica.sucesiones-y-series.md §3) · INF (una suma sin fin no puede dar un
  // número: Martínez-Planell y otros, 2011, documentado) · AT-PRIMERO · AT-ENTRE-R (divide entre r en vez de 1 − r) ·
  // AT-SIN-A1 · AT-SIGNO (divide entre 1 + r) · AT-TERMINOS-BAJAN (términos que bajan bastan: la armónica, hipótesis) ·
  // AT-SOLO-BAJA y AT-DOBLE-PRIMERA (la pelota) · hipótesis de aula.
  const D6 = {
    suma: 'Suma geométrica sin fin: S = a₁ ÷ (1 − r), solo si |r| < 1',
    abs: '|r| < 1 quiere decir que r está entre −1 y 1',
    parcial: 'Suma parcial: la suma de los términos desde el primero hasta uno dado',
    decimal: '0,333… = 0,3 + 0,03 + 0,003 + …',
  };
  const S_inf = { sub: [su('S'), '∞'] };
  const RAZ6 = { '1/2': [1, 2], '1/3': [1, 3], '2/3': [2, 3] };
  const sumaHueco = (q, k) => (1 - q ** k) / (1 - q);
  const fr = (a, b) => { const g = (x, y) => (y ? g(y, x % y) : x), m = g(Math.abs(a), Math.abs(b)); return b / m === 1 ? String(a / m) : `${a / m}/${b / m}`; };
  // La tira de chocolate: trozos de 1, r, r², … dm; lo que falta, punteado; una raya en el valor al que se acerca.
  function tira(qn, qd, k, o = {}) {
    const q = qn / qd, lim = 1 / (1 - q), t = Array.from({ length: k }, (_, i) => q ** i), s = sumaHueco(q, k);
    return { pieza: SU, estado: {}, datos: { objeto: 'barra', max: o.max || 3.1, trozos: t, falta: Math.max(0, lim - s),
      rotulos: t.slice(0, 3).map((x, i) => (i === 0 ? '1' : i === 1 ? `${qn}/${qd}` : fr(qn * qn, qd * qd))).slice(0, o.rotulos === undefined ? 2 : o.rotulos),
      marca: o.sinMarca ? undefined : { valor: lim, texto: o.texto || '' }, regla: 0.5,
      alt: `Tira de chocolate en ${k} trozos, cada uno ${qn}/${qd} del anterior; lo que falta, punteado.` } };
  }
  const tablaParciales = (filas, cols) => ({ pieza: 'arit-tabla', estado: {}, datos: {
    columnas: [{ t: 'suma' }, ...Array.from({ length: cols }, (_, i) => ({ t: `S${'₀₁₂₃₄₅₆₇₈₉'[i + 1]}` }))],
    filas, filasMax: filas.length, cabeza: true } });
  const R6 = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]];
  function casoSumaInf(r, rango = [1, 3]) {
    const [qn, qd] = r.de(R6), j = r.ent(rango[0], rango[1]), p = qd * qd * j, q = qn / qd;
    const S = p * qd / (qd - qn);
    if (!Number.isInteger(S) || (p === 10 && qn === 1 && qd === 2)) return null;
    const t2 = p * q, t3 = p * q * q;
    return {
      pregunta: ['¿A qué valor se acerca la suma sin fin ', te(`${ent(p)} + ${ent(t2)} + ${ent(t3)} + …`), '?'],
      datos: [D6.suma, D5.razon],
      opciones: opc(S, [
        { id: 'entre-r', valor: Number.isInteger(p / q) ? p / q : null, error: 'AT-ENTRE-R', siFuera: `La razón ${qn}/${qd} está bien, pero se divide entre 1 − r, no entre r.` },
        { id: 'signo', valor: Number.isInteger(p / (1 + q)) ? p / (1 + q) : null, error: 'AT-SIGNO', siFuera: `Se divide entre 1 − r = ${qd - qn}/${qd}, no entre 1 + r.` },
        { id: 'sin-a1', valor: Number.isInteger(1 / (1 - q)) && 1 / (1 - q) !== S ? 1 / (1 - q) : null, error: 'AT-SIN-A1', siFuera: `1 ÷ (1 − r) sería la suma si empezara en 1; empieza en ${ent(p)}.` },
        { id: 'inf', valor: 'No se acerca a ningún número', error: 'INF', siFuera: `Es cierto que nunca termina, pero los términos se achican tan rápido que las sumas parciales se acercan a un número.` },
        { id: 'parcial', valor: p + t2 + t3, error: 'AT-PRIMERO', siFuera: 'Esa es la suma de los tres primeros; la suma sigue y se acerca a un número mayor.' },
      ]),
      solucion: { texto: `r = ${ent(t2)} ÷ ${ent(p)} = ${qn}/${qd}, entre −1 y 1.`, ecuacion: [S_inf, ` = ${ent(p)} ÷ (1 − ${qn}/${qd}) = ${ent(p)} ÷ ${qd - qn}/${qd} = `, su(S)] },
    };
  }
  // Cuál tiene suma: una geométrica con |r| < 1 (a veces con signos que alternan) contra cuatro que no la tienen.
  function casoCual6(r) {
    const a = r.de([2, 4, 6, 8, 9, 12]), alterna = r() < 0.5;
    const half = a % 2 === 0 ? a / 2 : null, third = a % 3 === 0 ? a / 3 : null;
    const usa = half !== null && (third === null || r() < 0.5) ? [2, half, half / 2] : [3, third, third / 3];
    const [d, b, c] = usa;
    const buena = alterna ? `${a} − ${ent(b)} + ${ent(c)} − …` : `${a} + ${ent(b)} + ${ent(c)} + …`;
    if (!Number.isInteger(b) || !Number.isInteger(c) || c < 1) return null;
    const m = r.ent(2, 5);
    return {
      pregunta: '¿Cuál de estas sumas sin fin se acerca a un número?',
      datos: [D6.suma, D6.abs],
      opciones: opc(buena, [
        { id: 'uno', valor: `${m} + ${m} + ${m} + …`, error: 'AT-R-UNO', siFuera: `Cada término vale ${m}: las sumas parciales crecen ${m} cada vez, sin tope. Aquí r = 1.` },
        { id: 'grandi', valor: `${m} − ${m} + ${m} − …`, error: 'AGR', siFuera: `Agrupar de a dos da 0, pero las sumas parciales saltan entre ${m} y 0: no se acercan a uno solo. Aquí r = −1.` },
        { id: 'armonica', valor: '1 + 1/2 + 1/3 + 1/4 + …', error: 'AT-TERMINOS-BAJAN', siFuera: 'Es cierto que los términos bajan, pero no es geométrica y sus sumas parciales crecen sin tope, aunque despacio.' },
        { id: 'crece', valor: `${m} + ${2 * m} + ${4 * m} + …`, error: 'INF', siFuera: 'Cada término es el doble del anterior: r = 2 y las sumas crecen sin tope.' },
      ]),
      solucion: { texto: `En ${buena} la razón es ${alterna ? '−' : ''}1/${d}: entre −1 y 1.`, ecuacion: [S_inf, ` = ${a} ÷ (1 ${alterna ? '+' : '−'} 1/${d}) = `, su(fr(a * d, d + (alterna ? 1 : -1)))] },
    };
  }
  function casoPrimero6(r) {
    const [qn, qd] = r.de(R6), S = qd * r.ent(2, 9), a1 = S * (qd - qn) / qd;
    if (!Number.isInteger(a1) || (S === 12 && qn === 1 && qd === 4)) return null;
    return {
      pregunta: ['Una suma geométrica sin fin tiene razón ', pa(`${qn}/${qd}`), ' y se acerca a ', su(S), '. ¿Cuál es su primer término?'],
      datos: [D6.suma],
      opciones: opc(a1, [
        { id: 'por-r', valor: Number.isInteger(S * qn / qd) ? S * qn / qd : null, error: 'AT-ENTRE-R', siFuera: `S × r da el segundo término si a₁ fuera S; se despeja a₁ = S × (1 − r).` },
        { id: 'divide', valor: Number.isInteger(S * qd / (qd - qn)) ? S * qd / (qd - qn) : null, error: 'AT-DESPEJE', siFuera: 'Para despejar a₁ se multiplica S por 1 − r, no se divide.' },
        { id: 'resta', valor: S - 1, error: 'AT-PRIMERO', siFuera: 'Restar 1 no sale de la fórmula: a₁ = S × (1 − r).' },
        { id: 'igual', valor: S, error: 'AT-SIN-A1', siFuera: 'La suma no es el primer término: los demás también suman.' },
      ]),
      solucion: { texto: 'De S = a₁ ÷ (1 − r) se despeja a₁ = S × (1 − r).', ecuacion: [A(1), ` = ${S} × (1 − ${qn}/${qd}) = ${S} × ${qd - qn}/${qd} = `, te(a1)] },
    };
  }
  function casoDecimal(r) {
    const dos = r() < 0.4, d = dos ? r.ent(10, 98) : r.ent(1, 8);
    if (!dos && d === 5) return null;
    if (dos && (d % 11 === 0 || d === 12 || d === 45)) return null;
    const den = dos ? 99 : 9, txt = dos ? `0,${d}${d}${d}…` : `0,${d}${d}${d}…`;
    return {
      pregunta: ['¿Qué fracción es ', te(txt), ', con ', te(dos ? String(d) : String(d)), ' que se repite sin fin?'],
      datos: [D6.suma, dos ? `0,${d}${d}… = 0,${d} + 0,00${d} + 0,0000${d} + …` : `0,${d}${d}${d}… = 0,${d} + 0,0${d} + 0,00${d} + …`],
      opciones: opc(fr(d, den), [
        { id: 'solo', valor: fr(d, dos ? 100 : 10), error: 'AT-PRIMERO', siFuera: `Esa fracción es 0,${d}, solo el primer término; los demás también suman.` },
        { id: 'otro', valor: fr(d, dos ? 9 : 99), error: 'AT-PERIODO-MAL', siFuera: dos ? 'Con dos cifras que se repiten, r = 1/100 y se divide entre 99.' : 'Con una cifra que se repite, r = 1/10 y se divide entre 9.' },
        { id: 'diez', valor: fr(d, dos ? 1000 : 100), error: 'AT-ENTRE-R', siFuera: 'Se divide el primer término entre 1 − r, no se multiplica por r.' },
        { id: 'inf', valor: 'No es una fracción', error: 'INF', siFuera: 'Es cierto que no termina, pero es una suma geométrica con |r| < 1: se acerca a una fracción.' },
      ]),
      solucion: { texto: `a₁ = 0,${d} y r = 1/${dos ? 100 : 10}.`, ecuacion: [S_inf, ` = ${d}/${dos ? 100 : 10} ÷ ${dos ? 99 : 9}/${dos ? 100 : 10} = ${d}/${den} = `, su(fr(d, den))] },
    };
  }
  // Examen: la pelota que rebota (sube r de la altura anterior); la distancia total hasta detenerse.
  function casoPelota(r) {
    const H = r.de([6, 8, 10, 12, 15, 18, 20]), [qn, qd] = r.de([[1, 2], [1, 3], [2, 3], [3, 4]]), q = qn / qd;
    const sube = H * q / (1 - q), D = H + 2 * sube;
    if (!Number.isInteger(D) || !Number.isInteger(sube) || !Number.isInteger(H * q) || (H === 9 && qn === 2)) return null;
    return {
      pregunta: [`Una pelota se suelta desde ${H} m y cada rebote sube ${qn}/${qd} de la altura anterior. ¿Qué distancia recorre, subiendo y bajando, hasta detenerse?`],
      datos: [D6.suma, 'Cada rebote sube y vuelve a bajar la misma altura'],
      opciones: opc(D, [
        { id: 'baja', valor: H + sube, error: 'AT-SOLO-BAJA', siFuera: 'Esa suma cuenta cada rebote una sola vez; cada rebote sube y baja.' },
        { id: 'doble', valor: 2 * H + 2 * sube, error: 'AT-DOBLE-PRIMERA', siFuera: `La primera caída, ${H} m, va una sola vez: la pelota no subió antes de soltarla.` },
        { id: 'sube', valor: 2 * sube, error: 'AT-SIN-CAIDA', siFuera: `Los rebotes están bien contados, pero falta la primera caída de ${H} m.` },
        { id: 'inf', valor: 'No tiene fin: rebota siempre', error: 'INF', siFuera: 'Es cierto que rebota sin fin en el modelo, pero las alturas son una suma geométrica con r < 1, que se acerca a un número.' },
      ], x => (typeof x === 'number' ? `${ent(x)} m` : x)),
      solucion: { texto: `Las subidas suman ${ent(H * q)} ÷ (1 − ${qn}/${qd}) = ${ent(sube)} m, y cada una vuelve a bajar.`, ecuacion: [`${H} + 2 × ${ent(sube)} = `, te(`${ent(D)} m`)] },
    };
  }
  // Así se resuelve (idea 6): la suma de una lista con razón fraccionaria, con números de otro rango.
  function resuelveInf(s) {
    const r = azarU(s + 900);
    let c; for (let i = 0; i < 200 && !c; i++) c = casoSumaInf(r, [4, 6]);
    const [p, t2] = c.pregunta[1].t.split(' + ').map(x => Number(x.replace(/\s/g, '').replace(',', '.')));
    const S = Number(c.opciones.find(o => o.correcta).texto.replace(/\s/g, ''));
    const qq = fr(t2, p);
    return {
      enunciado: c.pregunta,
      datos: [D6.suma, D5.razon],
      pasos: [
        { tipo: 'pide', texto: 'Piden el número al que se acercan las sumas parciales, si es que se acercan a uno.' },
        { tipo: 'datos', texto: `El primer término es ${ent(p)}; la razón, ${ent(t2)} ÷ ${ent(p)}.`, ecuacion: [A(1), ` = ${ent(p)}`, SEP, pa('r'), ` = ${qq}`] },
        { tipo: 'regla', texto: 'Si la razón está entre −1 y 1, las sumas parciales se acercan a un número: el primer término entre 1 − r.', ecuacion: [S_inf, ' = ', { frac: [A(1), ['1 − ', pa('r')]] }] },
        { tipo: 'cuentas', texto: `${qq} está entre −1 y 1. Se divide ${ent(p)} entre 1 − ${qq}.`, ecuacion: [S_inf, ` = ${ent(p)} ÷ (1 − ${qq}) = `, su(S)] },
        { tipo: 'sentido', texto: `Con tres términos ya van ${ent(p + t2 + Number(c.pregunta[1].t.split(' + ')[2].replace(/\s/g, '').replace(',', '.')))}, un poco menos que ${ent(S)}: cada término nuevo acerca la suma sin pasarla. Cuadra.` },
      ],
      respuesta: [S_inf, ' = ', su(S)],
    };
  }

  // Ejemplos resueltos (idea 6). Cuentas rehechas aparte: 1 ÷ (1 − 1/3) = 3/2; 2 + 4 + 8: r = 2, no; 6, 9, 10,5; 10 ÷ 1/2
  // = 20; 1 ÷ (1 + 1/2) = 2/3; 0,5 ÷ 0,9 = 5/9; 12 × 3/4 = 9; 4 ÷ 10 = 0,4 → r = 3/5; S₅ de 1 + 1/2 + … = 1,9375, falta
  // 0,0625; 0,12 ÷ 0,99 = 12/99 = 4/33. Nivel 3: pelota de 9 m con 2/3: subidas 6 ÷ 1/3 = 18, total 9 + 36 = 45 (27, 54,
  // 36); 8 − 4 + 2 − …: 8 ÷ 3/2 = 16/3; a₁ = 5 y S = 20: r = 3/4, a₂ = 3,75 (0,25; 15; 1,25; 4); 0,4545… = 45/99 = 5/11
  // (9/20, 4/9, 41/90, 1/2); S = 18 y a₂ = 4: 9r² − 9r + 2 = 0, r = 1/3 o 2/3, a₁ = 12 o 6, el mayor 12 (6; 18; 14; 22).
  const EJEMPLOS_INF = [
    { nivel: 1, titulo: 'Trozos de un tercio',
      enunciado: '¿A qué valor se acerca la suma sin fin 1 + 1/3 + 1/9 + 1/27 + …?',
      datos: [D6.suma],
      solucion: [{ texto: ['La razón es ', pa('r'), ' = 1/3, entre −1 y 1.'], ecuacion: [S_inf, ' = 1 ÷ (1 − 1/3) = 1 ÷ 2/3 = ', su('3/2')] }],
      respuesta: [S_inf, ' = ', su('3/2'), ' = 1,5'] },
    { nivel: 1, titulo: '¿Tiene suma?',
      enunciado: '¿Se acerca a algún número la suma sin fin 2 + 4 + 8 + 16 + …?',
      datos: [D6.suma, D6.abs],
      solucion: [{ texto: ['La razón es ', pa('r'), ' = 2, que no está entre −1 y 1: las sumas parciales 2, 6, 14, 30… crecen sin tope.'] }],
      respuesta: 'No: crece sin tope' },
    { nivel: 1, titulo: 'Tres sumas parciales',
      enunciado: '¿Cuáles son las tres primeras sumas parciales de 6 + 3 + 1,5 + 0,75 + …?',
      datos: [D6.parcial],
      solucion: [{ texto: 'Se va sumando término a término.', ecuacion: [S_(1), ' = 6', SEP, S_(2), ' = 6 + 3 = 9', SEP, S_(3), ' = 9 + 1,5 = 10,5'] }],
      respuesta: [su('6; 9; 10,5')] },
    { nivel: 1, titulo: 'Empezar en 10',
      enunciado: '¿A qué valor se acerca la suma sin fin 10 + 5 + 2,5 + …?',
      datos: [D6.suma],
      solucion: [{ texto: ['La razón es ', pa('r'), ' = 5 ÷ 10 = 1/2.'], ecuacion: [S_inf, ' = 10 ÷ (1 − 1/2) = 10 ÷ 1/2 = ', su(20)] }],
      respuesta: [S_inf, ' = ', su(20)] },
    { nivel: 1, titulo: 'Signos que alternan',
      enunciado: '¿A qué valor se acerca la suma sin fin 1 − 1/2 + 1/4 − 1/8 + …?',
      datos: [D6.suma, D6.abs],
      solucion: [{ texto: ['Cada término es el anterior por la razón ', pa('r'), ', que está entre −1 y 1:'], ecuacion: [pa('r'), ' = −1/2', SEP, S_inf, ' = 1 ÷ (1 + 1/2) = 1 ÷ 3/2 = ', su('2/3')] }],
      respuesta: [S_inf, ' = ', su('2/3')] },
    { nivel: 2, titulo: 'Un decimal que no termina',
      enunciado: '¿Qué fracción es 0,555…, con el 5 que se repite sin fin?',
      datos: [D6.suma, '0,555… = 0,5 + 0,05 + 0,005 + …'],
      solucion: [{ texto: 'Es una suma geométrica con a₁ = 0,5 y r = 1/10, así que 1 − r = 0,9.', ecuacion: [S_inf, ' = 0,5 ÷ 0,9 = ', su('5/9')] }],
      respuesta: [su('5/9')] },
    { nivel: 2, titulo: 'El primer término',
      enunciado: 'Una suma geométrica sin fin tiene razón 1/4 y se acerca a 12. ¿Cuál es su primer término?',
      datos: [D6.suma],
      solucion: [{ texto: 'De S = a₁ ÷ (1 − r) se despeja a₁ = S × (1 − r).', ecuacion: [A(1), ' = 12 × (1 − 1/4) = 12 × 3/4 = ', te(9)] }],
      respuesta: [A(1), ' = ', te(9)] },
    { nivel: 2, titulo: 'La razón',
      enunciado: 'Una suma geométrica sin fin empieza en 4 y se acerca a 10. ¿Cuál es su razón?',
      datos: [D6.suma],
      solucion: [{ texto: 'De 10 = 4 ÷ (1 − r) sale 1 − r = 4 ÷ 10 = 0,4.', ecuacion: [pa('r'), ' = 1 − 0,4 = ', pa('0,6'), ' = ', pa('3/5')] }],
      respuesta: [pa('r'), ' = ', pa('3/5')] },
    { nivel: 2, titulo: 'Lo que falta',
      enunciado: 'En 1 + 1/2 + 1/4 + …, ¿cuánto le falta a la suma de los 5 primeros términos para llegar al valor de toda la suma sin fin?',
      datos: [D6.suma, D5.suma],
      figura: tira(1, 2, 5, { texto: '?' }),
      solucion: [{ texto: 'Toda la suma sin fin vale 1 ÷ (1 − 1/2) = 2. Los 5 primeros suman 1 + 0,5 + 0,25 + 0,125 + 0,0625.', ecuacion: [S_(5), ' = 1,9375'] },
        { texto: 'Lo que falta:', ecuacion: ['2 − 1,9375 = ', su('0,0625')] }],
      respuesta: [su('0,0625'), ', que es 1/16'] },
    { nivel: 2, titulo: 'Dos cifras que se repiten',
      enunciado: '¿Qué fracción es 0,121212…, con el 12 que se repite sin fin?',
      datos: [D6.suma, '0,1212… = 0,12 + 0,0012 + 0,000012 + …'],
      solucion: [{ texto: 'Es geométrica con a₁ = 0,12 y r = 1/100.', ecuacion: [S_inf, ' = 0,12 ÷ (1 − 0,01) = 0,12 ÷ 0,99 = 12/99 = ', su('4/33')] }],
      respuesta: [su('4/33')] },
    { nivel: 3, titulo: 'La pelota que rebota',
      enunciado: 'Una pelota se suelta desde 9 m y cada rebote sube 2/3 de la altura anterior. ¿Qué distancia recorre, subiendo y bajando, hasta detenerse?',
      alternativas: ['27 m', '54 m', '36 m', '45 m', 'No tiene fin: rebota siempre'],
      datos: [D6.suma, 'Cada rebote sube y vuelve a bajar la misma altura'],
      solucion: [
        { texto: 'Las subidas son 6, 4, 8/3, …: suman 6 ÷ (1 − 2/3) = 18 m, y cada una vuelve a bajar. Con la caída del comienzo:', ecuacion: ['9 + 2 × 18 = ', te('45 m')] },
        { texto: ['Las trampas: ', letra('A'), ' cuenta cada rebote una sola vez; ', letra('B'), ' cuenta dos veces la primera caída; ', letra('C'), ' olvida la primera caída; ', letra('E'), ' cree que una suma sin fin no da un número.'] },
      ],
      respuesta: [letra('D'), ': ', te('45 m')] },
    { nivel: 3, titulo: 'Cuál tiene suma',
      enunciado: '¿Cuál de estas sumas sin fin se acerca a un número?',
      alternativas: ['1 + 1 + 1 + …', '1 − 1 + 1 − 1 + …', '1 + 1/2 + 1/3 + 1/4 + …', '3 + 6 + 12 + …', '8 − 4 + 2 − 1 + …'],
      datos: [D6.suma, D6.abs],
      solucion: [
        { texto: '8 − 4 + 2 − 1 + … es geométrica con r = −1/2, entre −1 y 1, así que 1 − r = 3/2.', ecuacion: [S_inf, ' = 8 ÷ 3/2 = ', su('16/3')] },
        { texto: ['Las trampas: ', letra('A'), ' crece sin tope; en ', letra('B'), ' las sumas parciales saltan entre 1 y 0; ', letra('C'), ' tiene términos que bajan pero crece sin tope; ', letra('D'), ' tiene r = 2.'] },
      ],
      respuesta: [letra('E'), ': ', su('8 − 4 + 2 − 1 + …')] },
    { nivel: 3, titulo: 'El segundo término',
      enunciado: 'Una suma geométrica sin fin empieza en 5 y se acerca a 20. ¿Cuál es su segundo término?',
      alternativas: ['0,25', '3,75', '15', '1,25', '4'],
      datos: [D6.suma],
      solucion: [
        { texto: 'De 20 = 5 ÷ (1 − r) sale 1 − r = 1/4, así que r = 3/4.', ecuacion: [A(2), ' = 5 × 3/4 = ', te('3,75')] },
        { texto: ['Las trampas: ', letra('A'), ' es 1 − r; ', letra('C'), ' resta 20 − 5; ', letra('D'), ' multiplica por 1 − r; ', letra('E'), ' divide 20 entre 5.'] },
      ],
      respuesta: [letra('B'), ': ', te('3,75')] },
    { nivel: 3, titulo: 'Un periodo de dos cifras',
      enunciado: '¿Qué fracción es 0,454545…, con el 45 que se repite sin fin?',
      alternativas: ['5/11', '9/20', '4/9', '41/90', '1/2'],
      datos: [D6.suma, '0,4545… = 0,45 + 0,0045 + 0,000045 + …'],
      solucion: [
        { texto: 'Es geométrica con a₁ = 0,45 y r = 1/100, así que 1 − r = 1 − 0,01 = 0,99.', ecuacion: [S_inf, ' = 0,45 ÷ 0,99 = 45/99 = ', su('5/11')] },
        { texto: ['Las trampas: ', letra('B'), ' es solo 0,45; ', letra('C'), ' repite solo el 4; ', letra('D'), ' es 0,4555…; ', letra('E'), ' redondea.'] },
      ],
      respuesta: [letra('A'), ': ', su('5/11')] },
    { nivel: 3, titulo: 'Dos razones posibles',
      enunciado: 'Una suma geométrica sin fin se acerca a 18 y su segundo término es 4. ¿Cuál es el mayor valor posible de su primer término?',
      alternativas: ['6', '18', '12', '14', '22'],
      datos: [D6.suma, 'El segundo término es a₁ × r'],
      solucion: [
        { texto: 'Se prueba cada valor: con el primer término, la razón sale de dividir 4 entre él, y la suma sin fin tiene que dar 18. Con 12, r = 4 ÷ 12 = 1/3; con 6, r = 4 ÷ 6 = 2/3. Los dos dan 18:', ecuacion: ['12 ÷ (1 − 1/3) = 12 ÷ 2/3 = 18', SEP, '6 ÷ (1 − 2/3) = 6 ÷ 1/3 = 18'] },
        { texto: 'Con 14, 22 o 18 la suma no da 18: con 14, r = 2/7 y la suma es 14 ÷ 5/7 = 19,6.' },
        { texto: ['El mayor es 12. Las trampas: ', letra('A'), ' es el otro valor, el menor; ', letra('B'), ' es la suma; ', letra('D'), ' resta 18 − 4; ', letra('E'), ' suma 18 + 4.'] },
      ],
      respuesta: [letra('C'), ': ', te(12)] },
  ];

  const infinita = {
    id: 'suma-infinita',
    titulo: 'Sumar sin fin sin pasarse',
    pregunta: '¿Puede una suma sin fin dar un número?',
    temas: ['Sumas infinitas'],
    pieza: SU,
    aprendizaje: 'Una suma sin fin vale si sus sumas parciales se acercan a un número; la geométrica con |r| < 1 se acerca a a₁ ÷ (1 − r).',
    actividad: 'Partir una tira de chocolate en trozos cada vez más chicos y ver cuánto falta.',
    // Lee: la tira que se parte, las sumas parciales, qué es acercarse a un número y qué mirar. No dice nada de una suma con
    // signos que alternan (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Trozos cada vez más chicos', texto: 'Rosa tiene una tira de chocolate. Come un trozo de 1 dm; después, uno de la mitad, 1/2 dm; después la mitad de ese, y así, sin parar nunca. Cada trozo es una parte fija del anterior: es una progresión geométrica. La tira entera mide 2 dm: lo punteado es lo que todavía no come.',
          pieza: SU, dibujo: { datos: tira(1, 2, 3, { sinMarca: true, rotulos: 2 }).datos, estado: {} } },
        { titulo: 'Sumas parciales', texto: ['Lo que lleva comido después de cada trozo es una suma parcial, ', S_('n'), '. Una suma sin fin no se puede hacer entera, pero sus sumas parciales sí:'],
          ecuacion: [S_(1), ' = 1', SEP, S_(2), ' = 1,5', SEP, S_(3), ' = 1,75'] },
        { titulo: 'Acercarse a un número', texto: 'Una suma sin fin vale algo si sus sumas parciales se quedan tan cerca como quieras de un solo número, sin alejarse después. Si no se acercan a ninguno, la suma no vale ningún número.' },
        { titulo: 'Qué mirar al jugar', texto: ['Elige la razón ', pa('r'), ' y agrega trozos. Mira lo punteado: lo que falta para la raya.'] },
      ],
    },
    ejemplos: EJEMPLOS_INF,
    juega: {
      pieza: SU,
      consigna: 'Rosa come trozos de chocolate: el primero mide 1 dm y cada uno es una parte fija del anterior. La raya cambia con la razón.',
      mision: {
        texto: 'Con razón 1/3, come la menor cantidad de trozos para que falte menos de 0,01.',
        // Una sola manera: con r = 1/3 faltan 1,5 ÷ 3ⁿ; con 4 trozos, 0,0185; con 5, 0,0062.
        logrado: v => v.r === '1/3' && v.k === 5,
        bien: 'Cinco trozos: ya falta menos de una centésima, y nunca llega a cero.',
      },
      voz: 'Lo comido se acerca a la raya, pero ¿la pasa?',
      leyenda: [
        { s: A(1), t: 'el primer trozo: 1 dm' },
        { s: pa('r'), t: 'la parte del trozo anterior' },
        { s: S_('n'), t: 'lo comido: una suma parcial' },
        { s: 'punteado', t: 'lo que falta para llegar a la raya' },
        { s: 'raya', t: 'a dónde se acerca lo comido' },
      ],
      controles: [
        { id: 'r', etiqueta: 'Razón (r)', opciones: Object.keys(RAZ6).map(k => ({ valor: k, texto: k })) },
        { id: 'k', etiqueta: 'Trozos (n)', color: 'c-h', min: 1, max: 8, paso: 1, inicio: 2, unidad: '', decimales: 0 },
      ],
      dibujo: v => tira(RAZ6[v.r][0], RAZ6[v.r][1], v.k),
      lectura: v => {
        const [qn, qd] = RAZ6[v.r], q = qn / qd, s = sumaHueco(q, v.k), lim = 1 / (1 - q);
        return ['Comido: ', S_(v.k), ' = ', su(f(s, 4)), `; faltan ${f(lim - s, 4)} para ${f(lim, 1)}`];
      },
      minimo: 3,
    },
    predice: {
      pieza: 'arit-tabla',
      pregunta: 'Ahora se suma 1 − 1 + 1 − 1 + 1 − … sin parar nunca. ¿A qué número se acercan sus sumas parciales?',
      datos: ['Sumas parciales: 1; 1 − 1 = 0; 1 − 1 + 1 = 1'],
      voz: 'Mira las sumas parciales, una tras otra.',
      opciones: [
        { id: 'c', texto: 'A ninguno: saltan entre 1 y 0', correcta: true },
        { id: 'cero', texto: 'A 0, porque cada 1 se cancela con su −1', error: 'AGR', siFuera: 'Juntar cada 1 con el −1 que sigue da 0 + 0 + …, pero esconde las sumas parciales que valen 1: estas no se quedan cerca de 0.' },
        { id: 'medio', texto: 'A 1/2, el promedio de 1 y 0', error: 'PROI', siFuera: 'Es cierto que salen tantos 1 como 0, pero ninguna suma parcial vale 1/2 ni se le acerca.' },
        { id: 'uno', texto: 'A 1, el primer término', error: 'AT-PRIMERO', siFuera: 'La primera suma parcial vale 1, pero la siguiente vuelve a 0: no se quedan cerca de 1.' },
      ],
      dibujo: tablaParciales([['1 − 1 + …', { t: '1', color: 'f' }, { t: '0', color: 'f' }, { t: '1', color: 'f' }, '?', '?', '?']], 6),
      revelar: tablaParciales([['1 − 1 + …', ...[1, 0, 1, 0, 1, 0].map(x => ({ t: String(x), color: 'f' }))]], 6),
      coincide: 'Coincide: las sumas parciales siguen 1, 0, 1, 0…: no se quedan cerca de un solo número.',
      noCoincide: 'Revisemos las sumas parciales una por una.',
    },
    mira: {
      haz: ['Agrupa de dos en dos', 'Mira la tira de chocolate', 'Compara las dos razones'],
      pieza: 'arit-tabla',
      datos: tablaParciales([
        ['r = −1', ...[1, 0, 1, 0, 1].map(x => ({ t: String(x), color: 'f' }))],
        ['r = 1/2', ...[1, 1.5, 1.75, 1.875, 1.9375].map(x => ({ t: f(x, 4), color: 'f' }))],
      ], 5).datos,
      voz: 'Compara las dos filas de sumas parciales.',
      pasos: [
        { estado: { fila: 0 }, texto: 'En 1 − 1 + 1 − …, cada término es el anterior multiplicado por −1: es geométrica de razón −1. Sus sumas parciales son 1, 0, 1, 0…: saltan sin parar.', ecuacion: [pa('r'), ' = −1 ÷ 1 = −1', SEP, S_(1), ' = 1', SEP, S_(2), ' = 0', SEP, S_(3), ' = 1'] },
        { estado: { fila: 0 }, texto: 'Agrupar de a dos da 0; agrupar desde el segundo da 1. Si el resultado depende de cómo se agrupa, la suma no vale un número.', ecuacion: ['(1 − 1) + (1 − 1) + … = 0', SEP, '1 + (−1 + 1) + … = 1'] },
        { estado: { fila: 1 }, texto: 'Con la tira de razón 1/2, las sumas parciales se quedan cada vez más cerca de 2, sin pasarlo.', ecuacion: [S_(5), ' = 1,9375'] },
        { estado: { fila: 1 }, texto: 'La diferencia está en la razón: 1/2 está entre −1 y 1, y los términos se achican; −1 no, y los términos no se achican.', ecuacion: [S_inf, ' = 1 ÷ (1 − 1/2) = ', su(2)] },
      ],
    },
    regla: {
      texto: 'Una suma geométrica sin fin vale un número solo si su razón está entre −1 y 1, es decir, si su valor absoluto |r| es menor que 1. Entonces sus sumas parciales se acercan al primer término dividido entre 1 − r. Si |r| ≥ 1, las sumas parciales no se acercan a ningún número.',
      ecuacion: [S_inf, ' = ', { frac: [A(1), ['1 − ', pa('r')]] }, SEP, '|', pa('r'), '| < 1'],
      condicion: 'la suma es geométrica. En otras sumas no basta con que los términos se achiquen: 1 + 1/2 + 1/3 + … crece sin tope.',
      voz: 'Razón entre −1 y 1, o no hay suma.',
      dibujo: tira(1, 2, 6, { texto: '2' }),
    },
    // En el mundo: el copo de Koch (la curva es de von Koch, 1904; el copo, tres curvas sobre un triángulo, es posterior): el borde crece por 4/3 en cada paso y no tiene tope; el área agregada
    // es geométrica de razón 4/9 y suma 3/5 del triángulo. Números propios; la pregunta usa 6 cm² y 2/3 (18 cm²).
    mundo: {
      hecho: 'El copo de Koch tiene borde infinito y área finita',
      parrafos: [
        'En 1904, Helge von Koch publicó esta curva: al tercio central de un segmento se le pega un triángulo equilátero más chico, y se repite sin fin en cada tramo nuevo. Hecha en los tres lados de un triángulo, da el copo de Koch. Su borde se multiplica por 4/3 en cada paso, más que 1: crece sin tope.',
        ['El área no: el primer paso agrega 1/3 del área del triángulo, y cada paso agrega 4/9 de lo que agregó el anterior. Como 4/9 está entre −1 y 1, el área agregada se acerca a un número:',
          { linea: ['(1/3) ÷ (1 − 4/9) = 3/5'] },
          'Por eso el copo cabe en una hoja aunque su borde no se pueda medir con ninguna cuerda.'],
      ],
      pregunta: {
        texto: 'Otro dibujo crece por pasos: el primero agrega 6 cm² y cada paso agrega 2/3 de lo que agregó el anterior. ¿Cuánta área agrega en total?',
        opciones: [
          { id: 'c', texto: '18 cm²', correcta: true },
          { id: 'inf', texto: 'No tiene tope, porque siempre agrega algo', error: 'INF',
            siFuera: 'Es cierto que cada paso agrega algo, pero cada vez menos, con razón 2/3: lo agregado se acerca a un número.' },
          { id: 'dos', texto: '10 cm², lo de los dos primeros pasos', error: 'AT-PRIMERO',
            siFuera: 'Es cierto que los dos primeros pasos agregan 6 + 4 = 10, pero los pasos siguen y agregan más.' },
          { id: 'entre-r', texto: '9 cm², 6 entre 2/3', error: 'AT-ENTRE-R',
            siFuera: 'Es cierto que la razón es 2/3, pero se divide entre 1 − 2/3, no entre 2/3.' },
        ],
        porque: 'Es geométrica con r = 2/3, entre −1 y 1: 6 ÷ (1 − 2/3) = 6 ÷ 1/3 = 18 cm².',
      },
      // Verificado (auditoría, 1 dic): el artículo de 1904 arma la curva sobre un segmento; el copo cerrado no aparece en los
      // artículos de von Koch (arXiv 2308.15093, «Who invented von Koch's snowflake curve?»).
      fuente: 'Von Koch (1904), Arkiv för Matematik, Astronomi och Fysik 1: la curva sobre un segmento. Área del copo: 8/5 del triángulo.',
    },
    resuelve: { pieza: SU, generar: resuelveInf },
    ahoraTu: {
      voz: 'Primero mira si la razón está entre −1 y 1.',
      generar(sem) {
        const r = azarU(sem + 46), tipo = sem % 5;
        return conCuatro([casoSumaInf, casoCual6, casoPrimero6, casoDecimal, casoPelota][tipo], r);
      },
    },
  };

  // ---------- Laboratorio (rehecho, 1 dic): una mesa por idea, más amplia que su juego ----------
  // Las mismas cuentas y los mismos colores de la unidad (def.colores). Los ids de las mesas no cambian (los casos
  // guardados siguen): `escalera-suma` pasa a la gradería; `escaleras-a-z` (vino de Las cuatro operaciones, mudadoSum) se
  // queda con sus fichas; `piramide-cuadrados` pasa a la idea 3; `tiras-geometricas` es la cadena de avisos; `suma-sin-fin`
  // compara razones con una sola regla. La idea 4 no tiene mesa propia: aporta su juego.
  const mismo = (g, v, ks) => g.some(x => ks.every(k => x[k] === v[k]));
  const filasDe = v => Array.from({ length: v.n }, (_, i) => v.a + i * v.d);
  const sumaPAv = v => filasDe(v).reduce((u, z) => u + z, 0);
  const ultimoPG = v => v.a * v.r ** (v.n - 1);
  const sumaPG = v => v.a * (v.r ** v.n - 1) / (v.r - 1);
  const MAXPG = sumaPG(Object.fromEntries(pg.juega.controles.map(c => [c.id, c.max])));
  // La pirámide de la idea 3, hasta 10 pisos, con el cubo n × n × n de alambre si se pide.
  function piramideLab(v) {
    const p = pir(v.n).datos;
    return Object.assign({}, p, v.cubo === 1 ? { marco: { x: 0, y: 0, z: 0, w: v.n, h: v.n, d: v.n, rotulo: `${v.n}³ = ${v.n ** 3}` },
      alt: `${p.alt} Dentro de un cubo de ${v.n ** 3} cubitos.` } : {});
  }
  // Mesa «Escaleras que no empiezan en 1» (18 nov): vino de Las cuatro operaciones con las sumatorias
  // (docs/etapa4/decisiones.md; el avance de la mesa pasa con la partición `mudadoSum` de nucleo/avance.js). La escalera
  // de a hasta z (naranja) y su copia girada (tinta) forman un rectángulo de z − a + 1 filas por a + z columnas. Ficha fija
  // de 11. Los ids de la mesa y de sus controles (a, z) no cambian: los casos guardados siguen.
  const FICHAS = () => Kit.piezas['arit-fichas'];
  function escalerasAZ(a0, z0) {
    const k = z0 - a0 + 1, c = a0 + z0;
    const filas = Array.from({ length: k }, (_, i) => a0 + i);
    const tramos = filas.map((x, i) => ({ de: i * c + x, a: i * c + c - 1, color: null }));
    return { bloques: [
      { filas, color: 'o', rotulo: `${a0} + … + ${z0}` },
      { n: k * c, columnas: c, color: 'o', tramos, rotulo: `${k} filas de ${c}` },
    ], altoMax: 150, ficha: 11, alt: `Escalera de ${a0} a ${z0}; al lado, dos escaleras iguales forman un rectángulo de ${k} filas de ${c}` };
  }
  const sumaAZ = v => (v.z - v.a + 1) * (v.a + v.z) / 2;
  let MIN_AZ = Infinity; for (let a0 = 1; a0 <= 4; a0++) for (let z0 = 5; z0 <= 10; z0++) MIN_AZ = Math.min(MIN_AZ, sumaAZ({ a: a0, z: z0 }));
  const bordeAZ = datos => { const g = FICHAS().geometria(datos), k = g.xs.length - 1, c = g.caja(k); return { x: c.x + c.ancho, y: g.piso - g.paso / 2 }; };
  const anchoAZ = (datos, x) => { const g = FICHAS().geometria(datos); return 2 * (x - (g.caja(0).x + (bordeAZ(datos).x - g.caja(0).x) / 2)); };
  // La tira de la idea 6 con más razones y una sola escala (hasta 5, el valor de r = 4/5).
  const RAZ_LAB = { '1/3': [1, 3], '1/2': [1, 2], '2/3': [2, 3], '3/4': [3, 4], '4/5': [4, 5] };
  const faltaLab = v => { const [qn, qd] = RAZ_LAB[v.r], q = qn / qd; return 1 / (1 - q) - sumaHueco(q, v.k); };
  const LEJOS = '4/5';

  const laboratorio = [
    {
      id: 'piramide-cuadrados', titulo: 'La pirámide de cuadrados', pieza: 'ari-cubitos-3d',
      consigna: 'Cada piso es un cuadrado: 1 × 1, 2 × 2, …, n × n. Gira la pirámide, sube los pisos y métela en su cubo.',
      controles: [
        { id: 'n', etiqueta: 'Pisos (n)', color: 'c-h', min: 1, max: 10, paso: 1, inicio: 6, decimales: 0 },
        { id: 'cubo', etiqueta: 'Cubo n³', opciones: [{ valor: 0, texto: 'Sin cubo' }, { valor: 1, texto: 'Con el cubo' }] },
      ],
      dibujo: v => ({ datos: piramideLab(v), estado: {} }),
      lectura: v => [S_(v.n), ' = ', su(S2(v.n)), S2(v.n) === 1 ? ' cubito' : ' cubitos', v.cubo === 1 ? ` de ${v.n ** 3} del cubo` : ''],
      invitaciones: [
        { texto: 'Arma una pirámide de 140 cubitos.',
          logrado: v => S2(v.n) === 140,
          bien: '1 + 4 + 9 + 16 + 25 + 36 + 49 = 140: siete pisos.',
          pista: 'Sube los pisos y mira la lectura.' },
        { texto: 'Logra que el piso de abajo tenga más cubitos que todos los de arriba juntos.',
          logrado: v => v.n > 1 && v.n * v.n > S2(v.n - 1),
          bien: 'Hasta n = 4 gana el de abajo: 16 contra 14. Desde 5, ganan los de arriba.',
          pista: 'Baja los pisos y compara el de abajo con el resto.' },
        { texto: 'Mete la pirámide en su cubo y haz que ocupe menos del 40 %.',
          logrado: v => v.cubo === 1 && S2(v.n) / v.n ** 3 < 0.4,
          bien: 'Se acerca a un tercio del cubo cuando n crece.',
          pista: 'Elige «Con el cubo» y sube n mirando la lectura.' },
        { texto: 'Guarda una pirámide de n pisos y otra del doble de pisos.',
          logrado: (v, g) => g.some(x => g.some(y => y.n === 2 * x.n)),
          bien: 'Con el doble de pisos hay casi ocho veces más: crece como un volumen.',
          pista: 'Guarda n = 3 y después n = 6.' },
      ],
    },
    {
      id: 'escaleras-a-z', titulo: 'Escaleras que no empiezan en 1', pieza: 'arit-fichas',
      consigna: 'La suma va de a hasta z, de 1 en 1. Dos escaleras iguales forman un rectángulo. Tira de su borde para cambiar z.',
      controles: [
        { id: 'a', etiqueta: 'primer término, a', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 3, decimales: 0 },
        { id: 'z', etiqueta: 'último término, z', color: 'c-o', min: 5, max: 10, paso: 1, inicio: 7, decimales: 0 },
      ],
      dibujo: v => ({ datos: escalerasAZ(v.a, v.z), estado: {} }),
      lectura: v => { const k = v.z - v.a + 1; return [`${v.a} + … + ${v.z} = ${k} × ${v.a + v.z} ÷ 2 = `, su(sumaAZ(v))]; },
      invitaciones: [
        { texto: 'Haz que la escalera sume justo 42.',
          logrado: v => sumaAZ(v) === 42,
          bien: '3 + … + 9: siete sumandos, (3 + 9) × 7 ÷ 2 = 42.' },
        { texto: 'Busca el rectángulo más parecido a un cuadrado.',
          logrado: v => (v.a + v.z) - (v.z - v.a + 1) === 1,
          bien: 'Desde 1, las columnas son una más que las filas: n por n + 1.' },
        { texto: 'Busca la escalera con la suma más chica.',
          logrado: v => sumaAZ(v) === MIN_AZ,
          bien: '4 + 5 = 9: dos sumandos, medio rectángulo de 2 por 9.' },
        { texto: 'Guarda dos escaleras distintas que sumen 15.',
          logrado: (v, guardados) => sumaAZ(v) === 15 && guardados.some(g => (g.a !== v.a || g.z !== v.z) && sumaAZ(g) === 15),
          bien: '5 × 6 y 3 × 10: dos rectángulos de 30, la misma mitad.' },
      ],
      arrastres: [{ id: 'borde', etiqueta: 'borde derecho del rectángulo (z)', color: 'c-o',
        donde: v => bordeAZ(escalerasAZ(v.a, v.z)),
        // Ancho total: (z + (a + z)) × 11 + 18, de ahí z.
        mover: (pt, v) => ({ z: ((anchoAZ(escalerasAZ(v.a, v.z), pt.x) - 18) / 11 - v.a) / 2 }) }],
    },
    {
      id: 'escalera-suma', titulo: 'La gradería y su copia', pieza: SU,
      consigna: 'Arma cualquier gradería, también con aumento 0. Pon la copia girada y cuenta el bloque.',
      controles: [
        { id: 'a', etiqueta: 'Fila 1 (a₁)', color: 'c-o', min: 1, max: 5, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'd', etiqueta: 'Aumento (d)', color: 'c-i', min: 0, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'n', etiqueta: 'Filas (n)', color: 'c-h', min: 2, max: 6, paso: 1, inicio: 4, unidad: '', decimales: 0 },
        { id: 'copia', etiqueta: 'Copia girada', opciones: [{ valor: 'no', texto: 'Sin copia' }, { valor: 'si', texto: 'Con copia' }] },
      ],
      dibujo: v => { const xs = filasDe(v); return grada(xs, v.copia === 'si' ? { copia: true } : {}); },
      lectura: v => {
        const xs = filasDe(v), S = sumaPAv(v);
        return [`${xs.join(', ')}: `, S_(v.n), v.copia === 'si' ? ` = ${v.n} × ${xs[0] + xs[v.n - 1]} ÷ 2 = ` : ' = ', su(S)];
      },
      invitaciones: [
        { texto: 'Pon la copia y arma un bloque de 30 asientos.',
          logrado: v => v.copia === 'si' && v.n * (2 * v.a + (v.n - 1) * v.d) === 30,
          bien: 'El bloque es el doble de la gradería: la gradería tiene 15.' },
        { texto: 'Arma una gradería de justo 50 asientos.',
          logrado: v => sumaPAv(v) === 50,
          bien: 'Comprueba: las filas por el promedio de la primera y la última.' },
        { texto: 'Haz que todas las filas tengan lo mismo.',
          logrado: v => v.d === 0,
          bien: 'Con aumento 0 la gradería ya es un bloque: la suma es n veces a₁.' },
        { texto: 'Guarda dos graderías distintas con la misma cantidad de asientos.',
          logrado: (v, g) => mismo(g, v, ['a', 'd', 'n']) && g.some(x => (x.a !== v.a || x.d !== v.d || x.n !== v.n) && sumaPAv(x) === sumaPAv(v)),
          bien: 'Otra gradería, los mismos asientos. ¿Qué tienen en común sus promedios?' },
      ],
    },
    {
      id: 'suma-sin-fin', titulo: 'Suma sin fin, misma regla', pieza: SU,
      consigna: 'Todas las razones se miden con la misma regla. Compara qué tan rápido se cierra lo que falta y dónde está la raya.',
      controles: [
        { id: 'r', etiqueta: 'Razón (r)', opciones: Object.keys(RAZ_LAB).map(k => ({ valor: k, texto: k })) },
        { id: 'k', etiqueta: 'Trozos (n)', color: 'c-h', min: 1, max: 12, paso: 1, inicio: 3, unidad: '', decimales: 0 },
      ],
      dibujo: v => tira(RAZ_LAB[v.r][0], RAZ_LAB[v.r][1], v.k, { max: 5.2, rotulos: 0 }),
      lectura: v => { const [qn, qd] = RAZ_LAB[v.r]; return [`r = ${v.r}, ${v.k} trozos: faltan ${f(faltaLab(v), 6)} para ${f(qd / (qd - qn))}`]; },
      invitaciones: [
        { texto: 'Haz que lo que falta sea menor que una centésima.',
          logrado: v => faltaLab(v) < 0.01,
          bien: 'Casi llega, pero nunca pasa la raya: siempre falta algo.' },
        { texto: 'Con r = 1/2, haz que falte justo 0,0625.',
          logrado: v => v.r === '1/2' && Math.abs(faltaLab(v) - 0.0625) < 1e-9,
          bien: '0,0625 = 1/16: cada trozo tapó la mitad de lo que faltaba.' },
        { texto: 'Con la razón de raya más lejana, haz que falte menos de 1.',
          logrado: v => v.r === LEJOS && faltaLab(v) < 1,
          bien: 'Con razón cerca de 1, lo que falta se cierra despacio y la raya está lejos.' },
        { texto: 'Guarda dos razones distintas con la misma cantidad de trozos.',
          logrado: (v, g) => mismo(g, v, ['r', 'k']) && g.some(x => x.k === v.k && x.r !== v.r),
          bien: 'Con los mismos trozos, la razón más chica deja menos por comer.' },
      ],
    },
    Object.assign({ id: 'tiras-geometricas', titulo: 'La cadena de avisos',
      invitaciones: [
        { texto: 'Haz que el último nivel tenga justo 16 personas.',
          logrado: v => ultimoPG(v) === 16,
          bien: '16 = 2 × 2³: empiezan 2 y se multiplica tres veces por 2.' },
        { texto: 'Haz que en toda la cadena haya justo 40 personas.',
          logrado: v => sumaPG(v) === 40,
          bien: '1 + 3 + 9 + 27 = 40: cuatro niveles de razón 3.' },
        { texto: 'Consigue la cadena más grande que permite la mesa.',
          logrado: v => sumaPG(v) === MAXPG,
          bien: '2 + 6 + 18 + 54 = 80: el último nivel tiene más que todos los otros juntos.' },
        { texto: 'Guarda dos cadenas de 4 niveles con distinta razón.',
          logrado: (v, g) => v.n === 4 && g.some(x => x.n === 4 && x.r !== v.r),
          bien: 'Con un factor más grande, el último nivel se dispara.' },
      ] }, (({ mision, leyenda, ...resto }) => resto)(pg.juega)),
  ];

  return {
    unidad: 'aritmetica.sucesiones-y-series',
    version: '0.3.1',
    calidad: 2,
    estado: 'completa',
    colores: COLORES,
    letras: {
      a: 'un término de la sucesión: aₙ es el de lugar n, a₁ el primero',
      n: 'el lugar de un término, o cuántos términos hay',
      a_n: 'el término de lugar n', a_m: 'el término de lugar m',
      m: 'el lugar de otro término conocido',
      k: 'el lugar que recorre una sumatoria, de 1 hasta n',
      d: 'la diferencia común: lo que se suma de un término al siguiente (en la idea 4, el primer aumento)',
      'δ': 'la segunda diferencia: cuánto crece cada aumento',
      r: 'la razón: el número por el que se multiplica de un término al siguiente',
      S: 'la suma: Sₙ suma los n primeros términos; S∞, una suma sin fin',
    },
    requiere: ['/nucleo/kit/piezas/arit-sucesion.js', '/nucleo/kit/piezas/arit-tabla.js', '/nucleo/kit/piezas/arit-fichas.js', '/nucleo/kit/piezas/ari-cubitos-3d.js', '/app/sala/holo-tienda.js', '/app/sala/holo-coliseo.js', '/contenido/escenas/aritmetica/sucesiones-y-series.js'],
    glosario: [
      // Idea 1.
      { termino: 'sucesión', formas: ['sucesión', 'sucesiones'],
        def: 'Lista de números en un orden fijo, donde cada uno ocupa un lugar: primero, segundo, tercero…',
        simple: 'Una lista de números en orden, cada uno en su lugar.', ver: ['progresión aritmética', 'serie'],
        ejemplos: ['6, 8, 10, 12, …: los asientos de cada fila.', '1, 4, 9, 25, …: cada término es un cuadrado.', 'En 7, 3, 7, 3, … el término de lugar 2 es 3.'] },
      { termino: 'progresión aritmética', formas: ['progresión aritmética', 'progresiones aritméticas'],
        def: 'Sucesión en que cada término se obtiene sumando al anterior siempre el mismo número, d.',
        simple: 'Una lista que avanza sumando siempre lo mismo.', ver: ['diferencia común', 'progresión geométrica'],
        ejemplos: ['3, 7, 11, 15: suma 4 cada vez.', '20, 17, 14, 11: suma −3 cada vez.', '1, 2, 4, 8 no lo es: lo que suma cambia.'] },
      { termino: 'diferencia común', simbolo: 'd', formas: ['diferencia común'],
        def: 'En una progresión aritmética, lo que se suma para pasar de un término al siguiente: d = a₂ − a₁.',
        simple: 'Lo que se suma para pasar de un número al siguiente.', ver: ['progresión aritmética'],
        ejemplos: ['En 3, 7, 11 es 7 − 3 = 4.', 'En 20, 17, 14 es 17 − 20 = −3.', 'En 5, 5, 5 es 0.'] },
      // Idea 2.
      { termino: 'serie', formas: ['serie', 'series'],
        def: 'La suma de los términos de una sucesión; Sₙ es la suma de los n primeros.',
        simple: 'Lo que da sumar los números de la lista.', ver: ['sucesión', 'suma parcial'],
        ejemplos: ['4 + 6 + 8 = 18: los asientos de tres filas.', '1 + 2 + 3 + 4 = 10.', 'De 5, 9, 13, …, la suma de los dos primeros es 5 + 9 = 14.'] },
      { termino: 'promedio', formas: ['promedio', 'promedios'],
        def: 'Lo que tocaría a cada uno si el total se repartiera en partes iguales: la suma entre la cantidad.',
        simple: 'Lo que le tocaría a cada uno si todos tuvieran igual.', ver: ['serie'],
        ejemplos: ['El de 3 y 9 es (3 + 9) ÷ 2 = 6.', 'El de 10, 20 y 30 es 20.', 'El de 4 y 5 es 4,5.'] },
      // Idea 3. «sumatoria» se mudó aquí desde Las cuatro operaciones con su idea (18 nov; nucleo/avance.js, mudadoSum).
      { termino: 'sumatoria', simbolo: 'Σ', formas: ['sumatoria', 'sumatorias'],
        def: 'Escritura corta de una suma larga: k toma los valores 1, 2, …, n y se suman los términos.',
        simple: 'Una forma corta de escribir una suma larga.', ver: ['sumas notables', 'serie'],
        ejemplos: ['Σ k, con k de 1 a 4: 1 + 2 + 3 + 4 = 10.', 'Σ 2k, con k de 1 a 3: 2 + 4 + 6 = 12.', 'Σ k², con k de 1 a 3: 1 + 4 + 9 = 14.'] },
      { termino: 'sumas notables', formas: ['sumas notables', 'suma notable'],
        def: 'Fórmulas conocidas para sumar listas que salen mucho: los primeros números, los pares, los impares, los cuadrados y los cubos.',
        simple: 'Sumas que salen tanto que ya tienen su fórmula.', ver: ['sumatoria'],
        ejemplos: ['1 + 3 + 5 + 7 = 4² = 16.', '1 + 2 + … + 20 = 20 × 21 ÷ 2 = 210.', '1³ + 2³ = 9 = (1 + 2)².'] },
      // Idea 4.
      { termino: 'diferencias sucesivas', formas: ['diferencias sucesivas', 'primeras diferencias', 'segundas diferencias'],
        def: 'Las restas de cada término menos el anterior, y luego las restas de esas restas, fila tras fila.',
        simple: 'Restar cada número menos el anterior, y repetirlo con lo que sale.', ver: ['segunda diferencia'],
        ejemplos: ['1, 4, 9, 16 → 3, 5, 7 → 2, 2.', '3, 5, 7 → 2, 2: una progresión aritmética.', '1, 3, 6, 10 → 2, 3, 4 → 1, 1.'] },
      { termino: 'segunda diferencia', simbolo: 'δ', formas: ['segunda diferencia'],
        def: 'Lo que crece cada aumento: la resta de dos primeras diferencias seguidas.',
        simple: 'Cuánto crece el aumento de un término al siguiente.', ver: ['diferencias sucesivas', 'sucesión de segundo orden'],
        ejemplos: ['Aumentos 3, 5, 7: δ = 2.', 'Aumentos 4, 4, 4: δ = 0, es una progresión aritmética.', 'Aumentos 1, 2, 3: δ = 1.'] },
      { termino: 'sucesión de segundo orden', formas: ['sucesión de segundo orden', 'sucesiones de segundo orden', 'segundo orden'],
        def: 'Sucesión cuyas segundas diferencias son todas iguales y distintas de 0.',
        simple: 'Una lista cuyos aumentos crecen siempre lo mismo.', ver: ['segunda diferencia'],
        ejemplos: ['1, 4, 9, 16, …: los cuadrados.', '1, 3, 6, 10, …: sus aumentos crecen de 1 en 1.', '2, 4, 8, 16, … no lo es: sus segundas diferencias son 2, 4, 8.'] },
      // Idea 5.
      { termino: 'progresión geométrica', formas: ['progresión geométrica', 'progresiones geométricas'],
        def: 'Sucesión en que cada término se obtiene multiplicando el anterior siempre por el mismo número, r.',
        simple: 'Una lista que avanza multiplicando siempre por lo mismo.', ver: ['razón de la progresión', 'progresión aritmética'],
        ejemplos: ['2, 6, 18, 54: por 3 cada vez.', '80, 40, 20, 10: por 1/2 cada vez.', '1, 2, 3, 4 no lo es: es aritmética.'] },
      { termino: 'razón de la progresión', simbolo: 'r', formas: ['razón de la progresión', 'razón de una progresión'],
        def: 'En una progresión geométrica, el número que multiplica a cada término para dar el siguiente: r = a₂ ÷ a₁.',
        simple: 'El número por el que se multiplica de un término al siguiente.', ver: ['progresión geométrica'],
        ejemplos: ['En 2, 6, 18 es 6 ÷ 2 = 3.', 'En 80, 40, 20 es 1/2.', 'En 5, −10, 20 es −2.'] },
      // Idea 6.
      { termino: 'suma parcial', formas: ['suma parcial', 'sumas parciales'],
        def: 'La suma de los términos desde el primero hasta uno dado: S₁, S₂, S₃…',
        simple: 'Lo que llevas sumado hasta un momento.', ver: ['suma infinita', 'serie'],
        ejemplos: ['En 1 + 0,5 + 0,25 + …: 1; 1,5; 1,75.', 'En 2 + 2 + 2 + …: 2; 4; 6.', 'En 3 + 1 + 1/3 + …, la tercera es 4 + 1/3.'] },
      { termino: 'suma infinita', formas: ['suma geométrica infinita', 'suma infinita', 'sumas infinitas', 'suma sin fin'],
        def: 'Suma que nunca termina. Tiene un valor si sus sumas parciales se acercan cada vez más a un solo número.',
        simple: 'Una suma que sigue sin terminar nunca.', ver: ['suma parcial', 'progresión geométrica'],
        ejemplos: ['1 + 1/2 + 1/4 + … se acerca a 2.', '1 + 1 + 1 + … crece sin tope.', '3 + 0,3 + 0,03 + … se acerca a 3,333…'] },
      { termino: 'valor absoluto', formas: ['valor absoluto'],
        def: 'El número sin su signo: |−3| = 3. Así, |r| < 1 dice que r está entre −1 y 1.',
        simple: 'El número sin su signo.', ver: ['suma infinita'],
        ejemplos: ['|−1/2| = 1/2.', '|2| = 2.', '|r| < 1 vale para r = −0,9 y no para r = −1.'] },
    ],
    laboratorio,
    historia: {
      texto: 'En el prefacio de la Cuadratura de la parábola, Arquímedes cuenta que el segmento de parábola mide cuatro tercios de un triángulo adecuado, y separa cómo lo exploró de cómo lo demostró. Esa idea de juntar aportes cada vez más chicos que se acercan a un valor es la de las sumas infinitas. La notación de términos y sumatorias es muy posterior.',
      pregunta: '¿Puede una suma sin fin dar un número?',
      fuente: { titulo: 'Arquímedes, prefacio a Quadrature of the parabola, traducción reproducida por MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Extras/Archimedes_parabola/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov). La idea 4 no tiene mesa propia: aporta su juego.
    laboratorioIdeas: {
      'piramide-cuadrados': ['sumas-notables'],
      'escaleras-a-z': ['suma-rectangulo'],
      'escalera-suma': ['progresion-aritmetica', 'suma-rectangulo'],
      'suma-sin-fin': ['suma-infinita'],
      'tiras-geometricas': ['progresion-geometrica'],
    },
    ideas: [pa1, suma, notables, orden, pg, infinita],
  };
});
