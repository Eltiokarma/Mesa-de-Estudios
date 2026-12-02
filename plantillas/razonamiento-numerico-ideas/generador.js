/*
 * Generador: problemas de razonamiento numérico, una práctica por idea (unidad aritmetica.razonamiento-numerico, etapa 11;
 * propuesta: docs/etapa11/propuesta-aritmetica.md). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['razonamiento-numerico-ideas']) y en Node. La escena vieja sigue en
 * plantillas/razonamiento-numerico (en «Más mesas del tema»).
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   falsa-suposicion  caro { ctx, n, t } · barato { ctx, n, t } · exceso { ctx, e }
 *   puntaje           incorrectas { n, p, q, P } · correctas { n, p, q, P } · blancos { n, b, p, q, P }
 *   regresivo         monedero { ops, F } · piensa { ops, F } · doble { ops, F }   (ops: [['×', 2], ['−', 7], …])
 *   rondas            dos { perd, fin, pide } · tres { perd, fin, pide } · tres-largo { perd, fin, pide }
 *   criptoaritmetica  abba { S } · aaa { S } · aaabbb { S }
 *   suficiencia       maneras { T } · con-total { T, m } · cuenta { S }
 * Sin idea, el tipo sale de todos (las semillas de casos.json fijan el tipo y la idea).
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Razonamiento numérico (1 dic)»; hipótesis salvo
 * RN-CLAVE y RN-TODO, parciales por Minedu-UMC): RN-OTRO responder por el otro tipo o el otro jugador · RN-CANJE dividir
 * entre el valor de uno y no entre lo que cambia el canje · RN-UNTIPO suponer todos de un solo tipo · RN-MITAD mitad y
 * mitad · RN-RESTA restar lo que quita el error en vez de sumarlo · RN-BLANCO contar las en blanco como respondidas ·
 * RN-ORD deshacer en el orden de la historia · RN-SIGN repetir el paso en vez de deshacerlo · RN-INVOP multiplicar otra vez
 * para deshacer una multiplicación · RN-UNPASO deshacer solo el último paso · RN-DOBLE «el doble de lo que tenía» como × 2
 * · RN-CONS creer que nadie cambió porque el total no cambia · RN-LLEVADA olvidar la llevada · RN-IGUALES repartir como
 * si los sumandos fueran iguales · RN-TODO sumar los números a la vista · RN-UNICA quedarse con el primer caso · RN-CERO
 * contar (o no) el caso con 0 · RN-ORDEN contar AB y BA como uno · RN-DATO creer que falta un dato.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'razonamiento-numerico-ideas';
  const UNIDAD = 'aritmetica.razonamiento-numerico';
  const FUENTE = 'docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md';
  const h = (id, valor, explicacion, respaldo = 'hipotesis') => ({ id, valor, explicacion, respaldo, fuente: respaldo === 'hipotesis' ? null : FUENTE });
  const f = x => P.formatear(x, Number.isInteger(x) ? 0 : 2);
  const v = P.v;
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const limpios = es => es.filter(e => e && entero(e.valor) && e.valor > 0);

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    blanco: 'Una pregunta en blanco no suma ni quita puntos.',
    inv: 'Lo contrario de sumar es restar, y lo contrario de multiplicar es dividir.',
    tanto: '«Otro tanto» es lo mismo que ya tenía: lo que tenía pasa a ser el doble.',
    doble: 'Si le dan el doble de lo que tiene, a lo que tenía se suma el doble: queda el triple.',
    x3: 'x: lo que había (o el número que se pensó) al inicio.',
    regla4: 'En cada partida, el que pierde le da a cada uno de los otros tantas canicas como ese tiene.',
    regla2: 'En cada partida, el que pierde le da al otro tantas canicas como el otro tiene.',
    nadie: 'Ninguna canica entra al juego ni sale de él.',
    cif: 'Cada letra es una cifra de 0 a 9; letras distintas, cifras distintas; un número no empieza con 0.',
    pos: 'AB = 10 × A + B: A son las decenas y B, las unidades.',
    pos3: 'AAA = 100 × A + 10 × A + A = 111 × A.',
    mon: 'Las monedas valen S/ 2 y S/ 5; la cantidad de cada clase es un número entero, desde 0.',
    dos: 'Dos casos que cumplen todos los datos y dan respuestas distintas: los datos no alcanzan.',
    cif6: 'A y B son cifras de 1 a 9 (pueden ser iguales); AB + BA = 11 × (A + B).',
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' } };
  const SING = { canicas: 'canica', números: 'número', casos: 'caso' };
  function cerrar(rng, o) {
    const uni = x => (!o.unidad ? '' : ' ' + (x === 1 ? SING[o.unidad] || o.unidad : o.unidad));
    const alternativas = P.armar({ correcta: o.correcta, errores: limpios(o.errores), rng, decimales: 0, texto: x => (o.soles ? `S/ ${f(x)}` : f(x)) + uni(x) });
    const r = (o.soles ? `S/ ${f(o.correcta)}` : f(o.correcta)) + uni(o.correcta);
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos_.slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', r), '.']]),
      respuesta: { valor: o.correcta, unidad: o.soles ? 'soles' : o.unidad || '' }, _datos: o.datos,
    };
  }

  // ---------- Idea 1: suponer todos iguales y corregir ----------
  const CTX = {
    corral: { a: 2, b: 4, unos: 'gallinas', doses: 'cuyes', g2: 'Cuántos', g1: 'Cuántas', val: 'Una gallina tiene 2 patas y un cuy, 4.', enun: (n, t) => `En un corral hay ${n} animales, entre gallinas y cuyes, y entre todos tienen ${t} patas.` },
    cochera: { a: 2, b: 3, unos: 'motos', doses: 'mototaxis', g2: 'Cuántos', g1: 'Cuántas', val: 'Una moto tiene 2 ruedas y un mototaxi, 3.', enun: (n, t) => `En una cochera hay ${n} vehículos, entre motos y mototaxis, y entre todos tienen ${t} ruedas.` },
    m25: { a: 2, b: 5, unos: 'monedas de S/ 2', doses: 'monedas de S/ 5', g2: 'Cuántas', g1: 'Cuántas', val: 'Las monedas valen S/ 2 y S/ 5.', enun: (n, t) => `En una alcancía hay ${n} monedas, de S/ 2 y de S/ 5, y suman S/ ${t}.` },
    feria: { a: 3, b: 5, unos: 'entradas de niño', doses: 'entradas de adulto', g2: 'Cuántas', g1: 'Cuántas', val: 'Una entrada de niño cuesta S/ 3 y una de adulto, S/ 5.', enun: (n, t) => `En la feria del colegio se vendieron ${n} entradas, de niño y de adulto, y se juntaron S/ ${t}.` },
    museo: { a: 5, b: 10, unos: 'entradas escolares', doses: 'entradas generales', g2: 'Cuántas', g1: 'Cuántas', val: 'La entrada escolar cuesta S/ 5 y la general, S/ 10.', enun: (n, t) => `Un museo vendió ${n} entradas, escolares y generales, y juntó S/ ${t}.` },
  };
  function tCanje(rng, pide) {
    const ctx = rng.elegir(Object.keys(CTX)), c = CTX[ctx], n = rng.entero(12, 40), x = rng.entero(2, n - 2), t = (n - x) * c.a + x * c.b;
    if (x * 2 === n) return null;
    const falta = t - n * c.a, bien = pide === 'caro' ? x : n - x, estos = pide === 'caro' ? c.doses : c.unos;
    return cerrar(rng, { datos: { tipo: pide, ctx, n, t }, datos_: [c.val], correcta: bien, unidad: '',
      errores: [h('RN-OTRO', n - bien, `Suponer y corregir está bien, pero ${f(n - bien)} son los del otro tipo.`),
        h('RN-CANJE', pide === 'caro' ? falta / c.b : (n * c.b - t) / c.b, `Cada canje cambia el total en ${c.b} − ${c.a} = ${c.b - c.a}, no en ${c.b}.`),
        h('RN-UNTIPO', pide === 'caro' ? t / c.b : t / c.a, `Dividir ${f(t)} entre un solo valor supone que todos son del mismo tipo.`),
        h('RN-MITAD', n / 2, 'Mitad y mitad no da el total.')],
      enunciado: [c.enun(n, t)], pregunta: [`¿${pide === 'caro' ? c.g2 : c.g1} son ${estos}?`],
      solucion: [[`Si todos fueran ${c.unos}, sumarían ${f(n * c.a)}; faltan ${f(falta)}.`], [`Cada canje suma ${c.b} − ${c.a} = ${c.b - c.a}: x = ${f(falta)} ÷ ${c.b - c.a} = ${f(x)}.`]].concat(pide === 'caro' ? [] : [[`Los otros son ${n} − ${x} = ${f(n - x)}.`]]) });
  }
  function tExceso(rng) {
    const ctx = rng.elegir(['corral', 'cochera', 'm25']), c = CTX[ctx], x = rng.entero(4, 15), e = x * (c.b - 2);
    const enun = ctx === 'corral' ? `En un corral de gallinas y cuyes, las patas son ${e} más que el doble de las cabezas.` : ctx === 'cochera' ? `En una cochera de motos y mototaxis, las ruedas son ${e} más que el doble de los vehículos.` : `En una alcancía con monedas de S/ 2 y de S/ 5, los soles son ${e} más que el doble de las monedas.`;
    return cerrar(rng, { datos: { tipo: 'exceso', ctx, e }, datos_: [c.val], correcta: x, unidad: '',
      errores: [h('RN-CANJE', e, `Cada canje suma ${c.b} − 2 = ${c.b - 2}, no 1.`), h('RN-CANJE', e / c.b, `Se divide entre ${c.b} − 2, no entre ${c.b}.`),
        h('RN-TODO', 2 * e, 'El doble ya está usado: es lo que darían todos del primer tipo.', 'parcial'), h('RN-CLAVE', e + 2, '«Más» no pide sumar los números a la vista.', 'parcial')],
      enunciado: [enun], pregunta: [`¿${c.g2} son ${c.doses}?`],
      solucion: [['El doble es lo que darían todos del primer tipo; el exceso lo suman los canjes.'], [`x = ${e} ÷ (${c.b} − 2) = ${f(x)}.`]] });
  }

  // ---------- Idea 2: cuando el error resta puntos ----------
  const PQ = [[4, 1], [5, 2], [3, 1], [10, 2], [5, 1], [4, 2]];
  function tPuntaje(rng, tipo) {
    const [p, q] = rng.elegir(PQ), n = rng.entero(20, 60), b = tipo === 'blancos' ? rng.entero(3, 9) : 0, m = n - b, x = rng.entero(2, Math.floor(m / 2));
    const Pt = p * (m - x) - q * x, falta = p * m - Pt;
    if (Pt <= 0) return null;
    const pideMal = tipo !== 'correctas', bien = pideMal ? x : m - x;
    const conv = y => (pideMal ? y : m - y);
    return cerrar(rng, { datos: { tipo, n, b, p, q, P: Pt }, datos_: [`Cada correcta suma ${p} puntos y cada incorrecta quita ${q}.`].concat(b ? [D.blanco] : []), correcta: bien, unidad: '',
      errores: [h('RN-OTRO', conv(m - x), 'Ese número sale de la cuenta, pero responde por el otro grupo de preguntas.'),
        h('RN-CANJE', conv(falta / p), `Una incorrecta no solo deja de sumar ${p}: además quita ${q}.`),
        h('RN-RESTA', conv(falta / (p - q)), `De +${p} a −${q} hay ${p + q}, no ${p - q}.`),
        b ? h('RN-BLANCO', conv((p * n - Pt) / (p + q)), 'Las preguntas en blanco no cuentan entre las respondidas.') : null],
      enunciado: [`Un simulacro tiene ${n} preguntas; cada correcta suma ${p} puntos y cada incorrecta quita ${q}. ${b ? `Ana dejó ${b} en blanco, respondió las demás` : 'Ana respondió todas'} y sacó ${f(Pt)} puntos.`],
      pregunta: [`¿Cuántas respondió ${pideMal ? 'mal' : 'bien'}?`],
      solucion: [[`Respondió ${m}; todas bien darían ${f(p * m)} y faltan ${f(falta)}.`], [`Cada error cuesta ${p} + ${q} = ${p + q}: x = ${f(falta)} ÷ ${p + q} = ${f(x)}.`]].concat(pideMal ? [] : [[`Bien: ${m} − ${x} = ${f(m - x)}.`]]) });
  }

  // ---------- Idea 3: deshacer desde el final ----------
  const INV = { '×': '÷', '÷': '×', '+': '−', '−': '+' };
  const hacer = (x, [op, k]) => (op === '×' ? x * k : op === '÷' ? x / k : op === '+' ? x + k : x - k);
  const fraseD = ([op, k]) => (op === '×' ? (k === 2 ? 'le dieron otro tanto' : 'le dieron el doble de lo que tenía') : op === '+' ? `recibió S/ ${k}` : `gastó S/ ${k}`);
  const fraseP = ([op, k]) => (op === '×' ? `lo multiplico por ${k}` : op === '÷' ? `lo divido entre ${k}` : op === '+' ? `le sumo ${k}` : `le resto ${k}`);
  const unir = fs => (fs.length === 1 ? fs[0] : `${fs.slice(0, -1).join(', ')} y ${fs[fs.length - 1]}`);
  function tRegresivo(rng, tipo) {
    const nOps = tipo === 'doble' ? 3 : rng.entero(2, 4), ops = [];
    for (let j = 0; j < nOps; j++) ops.push(tipo === 'piensa' ? rng.elegir([['×', rng.entero(2, 5)], ['÷', rng.entero(2, 4)], ['+', rng.entero(2, 15)], ['−', rng.entero(2, 12)]]) : rng.elegir([['×', 2], ['+', rng.entero(2, 8) * 5], ['−', rng.entero(2, 15)]]));
    if (tipo === 'doble') ops[rng.entero(0, nOps - 1)] = ['×', 3];
    if (!ops.some(o => o[0] === '×' || o[0] === '÷') || !ops.some(o => o[0] === '+' || o[0] === '−')) return null;
    const x = rng.entero(4, 30), vs = ops.reduce((a, o) => a.concat([hacer(a[a.length - 1], o)]), [x]);
    if (vs.some(y => !entero(y) || y <= 0) || vs[vs.length - 1] > 400) return null;
    const F = vs[vs.length - 1], rev = ops.slice().reverse(), soles = tipo !== 'piensa';
    const desh = (orden, inv) => orden.reduce((y, [op, k]) => hacer(y, [inv(op), k]), F);
    const doble = ops.some(o => o[0] === '×' && o[1] === 3) ? rev.reduce((y, [op, k]) => hacer(y, [INV[op], op === '×' && k === 3 ? 2 : k]), F) : NaN;
    return cerrar(rng, { datos: { tipo, ops, F }, datos_: [D.x3, D.inv].concat(soles ? [D.tanto].concat(tipo === 'doble' ? [D.doble] : []) : []), correcta: x, soles,
      errores: [h('RN-DOBLE', doble, '«El doble de lo que tenía» deja el triple: se divide entre 3.'),
        h('RN-ORD', desh(ops, op => INV[op]), 'Hay que deshacer del último paso al primero, no en el orden de la historia.'),
        h('RN-SIGN', desh(rev, op => op), 'Cada paso se deshace con su contraria, no repitiéndolo.'),
        h('RN-INVOP', desh(rev, op => (op === '+' || op === '−' ? INV[op] : op)), 'Una multiplicación se deshace dividiendo.'),
        h('RN-UNPASO', hacer(F, [INV[ops[ops.length - 1][0]], ops[ops.length - 1][1]]), 'Eso deshace solo el último paso.')],
      enunciado: [soles ? `Rosa tenía algo de dinero: ${unir(ops.map(fraseD))}. Al final le quedaron S/ ${F}.` : `Pienso un número, ${unir(ops.map(fraseP))}, y obtengo ${F}.`],
      pregunta: [soles ? '¿Cuánto tenía al inicio?' : '¿Qué número pensé?'],
      solucion: [[`Del último paso al primero: ${rev.map(o => `${INV[o[0]]} ${o[1]}`).join(', ')}.`], [`Desde ${f(F)} se llega a ${f(x)}.`]] });
  }

  // ---------- Idea 4: rondas con el total fijo ----------
  const NOM = ['Ana', 'Beto', 'Caro'];
  function jugar(ini, perd) {
    let c = ini.slice(); const hist = [c.slice()];
    for (const L of perd) { const pago = c.reduce((s, y, j) => (j === L ? s : s + y), 0); if (c[L] < pago) return null; c = c.map((y, j) => (j === L ? y - pago : 2 * y)); hist.push(c.slice()); }
    return hist;
  }
  function atras(fin, perd, orden) {
    let c = fin.slice();
    for (const L of (orden === 'bien' ? perd.slice().reverse() : perd)) { const tot = c.reduce((s, y) => s + y, 0); c = c.map((y, j) => (j === L ? 0 : y / 2)); c[L] = tot - c.reduce((s, y) => s + y, 0); }
    return c;
  }
  function tRondas(rng, tipo) {
    const n = tipo === 'dos' ? 2 : 3, nr = tipo === 'tres' ? 2 : 3, perd = [];
    for (let j = 0; j < nr; j++) { let L; do { L = rng.entero(0, n - 1); } while (j > 0 && L === perd[j - 1]); perd.push(L); }
    const base = 2 ** nr, iguales = rng.entero(0, 1) === 0;
    const fin = iguales ? Array(n).fill(base * rng.entero(1, n === 2 ? 5 : 3) * (n === 2 ? 2 : 1)) : Array.from({ length: n }, () => base * rng.entero(1, n === 2 ? 6 : 4));
    const ini = atras(fin, perd, 'bien');
    if (ini.some(y => !entero(y) || y <= 0)) return null;
    const hist = jugar(ini, perd);
    if (!hist || hist.some(c => c.some(y => y <= 0))) return null;
    const pide = rng.entero(0, n - 1), otro = ini.find((y, j) => j !== pide && y !== ini[pide]);
    return cerrar(rng, { datos: { tipo, perd, fin, pide }, datos_: [fin.length === 2 ? D.regla2 : D.regla4, D.nadie], correcta: ini[pide], unidad: 'canicas',
      errores: [h('RN-CONS', fin[pide], 'El total no cambia, pero lo de cada jugador sí.'), h('RN-UNPASO', hist[hist.length - 2][pide], 'Eso deshace solo la última partida.'),
        h('RN-ORD', atras(fin, perd, 'orden')[pide], 'Se empieza por la última partida, no por la primera.'), h('RN-OTRO', otro, 'Ese es el inicio de otro jugador.')],
      enunciado: [`${n === 2 ? 'Ana y Beto' : 'Ana, Beto y Caro'} juegan ${perd.length} partidas de canicas. Pierden, en orden, ${unir(perd.map(L => NOM[L]))}. Al final ${fin.every(y => y === fin[0]) ? `cada uno tiene ${fin[0]}` : `tienen ${unir(fin.map((y, j) => `${NOM[j]} ${y}`))}`}.`],
      pregunta: [`¿Con cuántas empezó ${NOM[pide]}?`],
      solucion: [[`El total, ${fin.reduce((s, y) => s + y, 0)}, es el mismo en cada fila.`], [`De la última partida a la primera, ${NOM[pide]}: ${hist.map(c => c[pide]).reverse().join(' ← ')}.`]] });
  }

  // ---------- Idea 5: cada letra es una cifra ----------
  const sumaCifras = k => String(k).split('').reduce((s, c) => s + +c, 0);
  function tCripto(rng, tipo) {
    const s = tipo === 'aaa' ? rng.entero(1, 8) : rng.entero(3, 17), S = tipo === 'abba' ? 11 * s : tipo === 'aaa' ? 123 * s : 111 * s;
    const u = S % 10;
    return cerrar(rng, { datos: { tipo, S }, datos_: tipo === 'abba' ? [D.cif, D.pos] : tipo === 'aaa' ? [D.cif, D.pos, D.pos3] : [D.cif, D.pos3], correcta: s, unidad: '',
      errores: [h('RN-LLEVADA', u, 'La columna de las unidades puede llevar 1 o 2 a la siguiente.'), h('RN-IGUALES', tipo === 'aaa' ? S / 3 : S / 2, 'Los sumandos no son iguales: cada lugar vale distinto.'),
        h('RN-TODO', sumaCifras(S), 'Sumar las cifras del resultado no usa lo que vale cada lugar.', 'parcial'), tipo === 'aaabbb' ? h('RN-IGUALES', S / 11, 'Dividir entre 11 sirve con dos cifras; aquí son tres.') : null],
      enunciado: [tipo === 'abba' ? `En la pizarra dice AB + BA = ${S}, con A y B cifras.` : tipo === 'aaa' ? `En la pizarra dice A + AA + AAA = ${S}, donde A es una cifra.` : `En la pizarra dice AAA + BBB = ${f(S)}, con A y B cifras.`],
      pregunta: [tipo === 'aaa' ? '¿Cuánto vale A?' : '¿Cuánto vale A + B?'],
      solucion: [[tipo === 'abba' ? 'AB + BA es 11 veces A + B.' : tipo === 'aaa' ? 'A + AA + AAA es 123 veces A.' : 'AAA + BBB es 111 veces A + B.'], [`${f(S)} ÷ ${tipo === 'abba' ? 11 : tipo === 'aaa' ? 123 : 111} = ${s}.`]] });
  }

  // ---------- Idea 6: ¿alcanza para una sola respuesta? ----------
  const casos = T => { const out = []; for (let k = 0; 5 * k <= T; k++) if ((T - 5 * k) % 2 === 0) out.push([k, (T - 5 * k) / 2]); return out; };
  function tSuf(rng, tipo) {
    if (tipo === 'maneras') {
      const T = rng.entero(14, 60), cs = casos(T);
      if (cs.length < 2) return null;
      const sinCero = cs.filter(c => c[0] > 0 && c[1] > 0).length;
      return cerrar(rng, { datos: { tipo, T }, datos_: [D.mon, D.dos], correcta: cs.length, unidad: 'casos',
        errores: [h('RN-UNICA', 1, 'Un caso que cumple no es el único.'), sinCero !== cs.length ? h('RN-CERO', sinCero, 'El caso con 0 de una clase también cuenta.') : null,
          h('RN-TODO', Math.floor(T / 5) + 1, 'No toda cantidad de monedas de S/ 5 deja un resto par.', 'parcial'), h('RN-UNICA', cs.length - 1, 'Falta un caso: hay que probar hasta pasarse del total.')],
        enunciado: [`En una alcancía hay S/ ${T}, solo en monedas de S/ 2 y de S/ 5. Una clase de moneda puede faltar.`], pregunta: ['¿Cuántos casos distintos hay?'],
        solucion: [[`Sirven ${cs.map(c => c[0]).join(', ')} monedas de S/ 5: dejan un resto par.`], [`Son ${cs.length} casos.`]] });
    }
    if (tipo === 'con-total') {
      const T = rng.entero(25, 70), cs = casos(T);
      if (cs.length < 3) return null;
      const c = rng.elegir(cs.filter(d => d[0] > 0 && d[1] > 0)), m = c[0] + c[1];
      return cerrar(rng, { datos: { tipo, T, m }, datos_: [D.mon, D.dos], correcta: c[0], unidad: '',
        errores: [h('RN-OTRO', c[1], 'Esas son las monedas de S/ 2.'), h('RN-UNICA', cs.find(d => d[0] !== c[0])[0], 'Ese caso suma lo mismo en soles, pero no tiene esa cantidad de monedas.'),
          h('RN-CANJE', (T - 2 * m) / 5, 'Cada canje suma 5 − 2 = 3, no 5.'), h('RN-UNTIPO', T / 5, 'Eso supone que todas son de S/ 5.')],
        enunciado: [`En una alcancía hay S/ ${T}, solo en monedas de S/ 2 y de S/ 5, y en total hay ${m} monedas.`], pregunta: ['¿Cuántas monedas de S/ 5 hay?'],
        solucion: [[`Solo con S/ ${T} habría ${cs.length} casos; con ${m} monedas queda uno.`], [`Todas de S/ 2 darían ${2 * m}; faltan ${T - 2 * m} y cada canje suma 3: x = ${c[0]}.`]] });
    }
    const s = rng.entero(3, 17), S = 11 * s, pares = [];
    for (let a = 1; a <= 9; a++) if (s - a >= 1 && s - a <= 9) pares.push([a, s - a]);
    return cerrar(rng, { datos: { tipo, S }, datos_: [D.cif6, D.dos], correcta: pares.length, unidad: 'números',
      errores: [h('RN-UNICA', 1, 'Cada reparto de A + B da otro número AB.'), h('RN-ORDEN', Math.ceil(pares.length / 2), 'AB y BA son números distintos.'),
        h('RN-CERO', pares.length + (s <= 9 ? 1 : 0), 'Una cifra 0 haría que AB o BA no tenga dos cifras.'), h('RN-TODO', s, 'Se pregunta cuántos números, no cuánto suman sus cifras.', 'parcial')],
      enunciado: [`En la pizarra dice AB + BA = ${S}, con A y B cifras de 1 a 9.`], pregunta: ['¿Cuántos números AB distintos cumplen?'],
      solucion: [[`A + B = ${S} ÷ 11 = ${s}.`], [`Las parejas: ${pares.map(p => `${p[0]}${p[1]}`).join(', ')}.`]] });
  }

  const CONSTR = {
    caro: r => tCanje(r, 'caro'), barato: r => tCanje(r, 'barato'), exceso: tExceso,
    incorrectas: r => tPuntaje(r, 'incorrectas'), correctas: r => tPuntaje(r, 'correctas'), blancos: r => tPuntaje(r, 'blancos'),
    monedero: r => tRegresivo(r, 'monedero'), piensa: r => tRegresivo(r, 'piensa'), doble: r => tRegresivo(r, 'doble'),
    dos: r => tRondas(r, 'dos'), tres: r => tRondas(r, 'tres'), 'tres-largo': r => tRondas(r, 'tres-largo'),
    abba: r => tCripto(r, 'abba'), aaa: r => tCripto(r, 'aaa'), aaabbb: r => tCripto(r, 'aaabbb'),
    maneras: r => tSuf(r, 'maneras'), 'con-total': r => tSuf(r, 'con-total'), cuenta: r => tSuf(r, 'cuenta'),
  };
  const TIPOS_POR_IDEA = {
    'falsa-suposicion': ['caro', 'barato', 'exceso'],
    puntaje: ['incorrectas', 'correctas', 'blancos'],
    regresivo: ['monedero', 'piensa', 'doble'],
    rondas: ['dos', 'tres', 'tres-largo'],
    criptoaritmetica: ['abba', 'aaa', 'aaabbb'],
    suficiencia: ['maneras', 'con-total', 'cuenta'],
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
    switch (d.tipo) {
      case 'caro': case 'barato': { const c = CTX[d.ctx], x = (d.t - d.n * c.a) / (c.b - c.a); return d.tipo === 'caro' ? x : d.n - x; }
      case 'exceso': return d.e / (CTX[d.ctx].b - 2);
      case 'incorrectas': case 'correctas': case 'blancos': { const m = d.n - (d.b || 0), x = (d.p * m - d.P) / (d.p + d.q); return d.tipo === 'correctas' ? m - x : x; }
      case 'monedero': case 'piensa': case 'doble': return d.ops.slice().reverse().reduce((y, [op, k]) => hacer(y, [INV[op], k]), d.F);
      case 'dos': case 'tres': case 'tres-largo': return atras(d.fin, d.perd, 'bien')[d.pide];
      case 'abba': return d.S / 11;
      case 'aaa': return d.S / 123;
      case 'aaabbb': return d.S / 111;
      case 'maneras': return casos(d.T).length;
      case 'con-total': return (d.T - 2 * d.m) / 3;
      case 'cuenta': { const s = d.S / 11; let k = 0; for (let a = 1; a <= 9; a++) if (s - a >= 1 && s - a <= 9) k++; return k; }
    }
    return null;
  }

  const calc = { resolver };
  return { id: ID, titulo: 'Razonamiento numérico: suponer, deshacer, cifras con letras y datos que alcanzan', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
