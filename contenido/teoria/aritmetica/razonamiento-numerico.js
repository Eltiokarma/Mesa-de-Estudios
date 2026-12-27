/*
 * Teoría de «Problemas de razonamiento numérico» (aritmetica.razonamiento-numerico). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 11 del plan de calidad (docs/plan-calidad.md §7), última unidad de la rama «Números y
 * operaciones» de aritmética. Propuesta: docs/etapa11/propuesta-aritmetica.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: un método de razonamiento numérico es una relación que se puede comprobar, no un truco.
 *   1. falsa-suposicion «Suponer todos iguales y corregir» (el corral de gallinas y cuyes) · 2. puntaje «Cuando el error
 *   resta puntos» (la hoja de respuestas de un simulacro) · 3. regresivo «Deshacer desde el final» (el monedero de Rosa) ·
 *   4. rondas «Rondas con el total fijo» (las partidas de canicas) · 5. criptoaritmetica «Cada letra es una cifra» (la
 *   suma en la pizarra) · 6. suficiencia «¿Alcanza para una sola respuesta?» (la alcancía).
 * falsa-suposicion, regresivo, criptoaritmetica y suficiencia conservan su id con otra Predice; edades y moviles se fueron
 * (son de razonamiento-matematico.planteo-de-ecuaciones, Etapa 10); entran puntaje y rondas. Avance: REHECHAS_E6 en
 * nucleo/avance.js (prediccionRN, estudiadaRN).
 * No repite Planteo de ecuaciones (fracción del resto, repartos, edades, trabajo, móviles, compra imaginada) ni Las cuatro
 * operaciones (cifras ocultas con números y el reverso en la resta).
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza arit-razona fija sus papeles y razonamiento-numerico.test.js
 * lo comprueba):
 *   o naranja ... el primer tipo y su valor a (gallinas, la moneda menor, la pregunta correcta y sus p puntos, la letra A,
 *                 Ana) y lo que se sabe al final en el método regresivo (F)
 *   i turquesa .. el segundo tipo y su valor b (cuyes, la moneda mayor, la incorrecta y lo que quita q, la letra B, Beto) y
 *                 las operaciones del monedero
 *   f violeta ... x, lo que se busca, y su resultado (en las figuras, solo al resolver)
 *   tinta ....... N, T, el total de las canicas, la tercera letra y los números de todos los días. Sin verde ni carmín.
 * Letras (letras): x, N, T, a, b, p, q, P, F; las letras A, B, C de la criptoaritmética son cifras. «×» y «÷», nunca «·».
 * Errores: RN-* de docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md («Razonamiento numérico», 1 dic): RN-CLAVE
 * y RN-TODO parciales (Minedu-UMC, por transferencia), los demás hipótesis.
 * Historia: el Sunzi Suanjing (faisanes y conejos). Sin laboratorio propio: cada idea aporta su juego.
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: hallar cuántos hay de cada tipo sabiendo cuántos son y cuánto suman, sin probar a ciegas.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla los cuyes de un corral con cabezas y patas, y lo traslada a monedas, entradas o ruedas.
 *   Orden de atención: 1.º los animales y sus patas · 2.º cuántas patas suman · acción: cambiar cuántos son cuyes.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿por qué se divide entre la diferencia y no entre las patas del cuy?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'arit-razona';
  const f0 = v => Kit.formatear(v, 0);
  const f2 = v => Kit.formatear(v, 2);
  const SEP = '   ·   ';
  const NB = ' ';
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const X = { v: 'c-f', t: 'x' }, A = { v: 'c-o', t: 'a' }, B = { v: 'c-i', t: 'b' }, N = 'N', T = 'T';
  const Pp = { v: 'c-o', t: 'p' }, Q = { v: 'c-i', t: 'q' }, Fv = { v: 'c-o', t: 'F' }, PT = 'P';
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se busca, ya hallado: violeta
  const O = t => ({ v: 'c-o', t: String(t) });   // el primer tipo: naranja
  const I = t => ({ v: 'c-i', t: String(t) });   // el segundo tipo o la operación: turquesa
  const H = t => String(t);   // el total que suman (T, P): en tinta, porque ningún objeto del dibujo lo lleva (lector en frío, 1 dic)
  const fr = (a, b) => ({ frac: [a, b] });
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten
  // (regla 15 de la Etapa 6). Cada ejemplo guarda su clave en _caso.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(e => e._caso).filter(Boolean))); };
  // Un ejemplo: con alternativas (nivel 3), las últimas líneas del resuelto nombran cada incorrecta por su letra.
  function ejemplo(o) {
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta, _caso: o.caso || null };
    if (o.figura) e.figura = o.figura;
    if (o.fuente) e.fuente = o.fuente;
    if (o.alternativas) {
      if (o.alternativas.filter(a => a === o.correcta).length !== 1) throw new Error(`ejemplo «${o.titulo}»: la correcta debe estar una sola vez`);
      if (new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      e.alternativas = o.alternativas;
      // «**A** …»: la letra de cada alternativa va en negrita (molde §3).
      const negritas = s => s.split(/\*\*(.+?)\*\*/).map((x, i) => (i % 2 ? { negrita: x } : x)).filter(x => x !== '');
      e.solucion = o.solucion.concat((Array.isArray(o.explica) ? o.explica : [o.explica]).map(texto => ({ texto: negritas(texto) })));
    }
    return e;
  }
  const LETRAS = 'ABCDE';
  const letraDe = (alts, c) => LETRAS[alts.indexOf(c)];
  // Opciones: la correcta y los errores que dan un valor distinto y posible (entero y positivo, o el texto que se pida).
  function opciones(correcta, distractores, fmt, max = 4) {
    const vistos = new Set([fmt(correcta)]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (!d || !Number.isFinite(d.valor) || d.valor <= 0 || !entero(d.valor) || vistos.has(fmt(d.valor)) || ops.length >= max) continue;
      vistos.add(fmt(d.valor)); ops.push({ id: d.id, texto: fmt(d.valor), error: d.error, siFuera: d.siFuera });
    }
    return ops;
  }
  function conOpciones(caso, ops, min = 4) {
    let c, o;
    for (let k = 0; k < 120; k++) { c = caso(); o = ops(c); if (o.length >= min) return { c, ops: o }; }
    return { c, ops: o };
  }
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });

  // ====================================================================================================================
  // ---------- Idea 1: suponer todos iguales y corregir ----------
  // Objeto de la primera pantalla: el corral de la abuela con gallinas y cuyes (arit-razona, escena «corral»). Cambia:
  // cuántos de los 12 animales son cuyes. · Permanece: las 12 cabezas. · Progresa: las patas que suman. · Se reserva:
  // hallar los cuyes sin probar, desde las cabezas y las patas (Predice). · Debe verse: cada cuy en lugar de una gallina
  // suma las mismas patas.
  const J1_N = 12, J1_META = 34;
  const patas1 = k => 2 * (J1_N - k) + 4 * k;
  // Contextos de dos tipos: valor de uno de cada tipo, con su ícono. a < b.
  const CTX1 = {
    corral: { a: 2, b: 4, unos: 'gallinas', doses: 'cuyes', g1: 'las', g2: 'los', m: ['gallina: 2 patas', 'cuy: 4 patas'], cabeza: 'animales', uni: 'patas', iconos: ['gallina', 'cuy'], valor: 'Una gallina tiene 2 patas y un cuy, 4.',
      enun: (n, t) => `En un corral hay ${n} animales, entre gallinas y cuyes, y entre todos tienen ${t} patas.` },
    cochera: { a: 2, b: 3, unos: 'motos', doses: 'mototaxis', g1: 'las', g2: 'los', m: ['moto: 2 ruedas', 'mototaxi: 3 ruedas'], cabeza: 'vehículos', uni: 'ruedas', iconos: ['moto', 'mototaxi'], valor: 'Una moto tiene 2 ruedas y un mototaxi, 3.',
      enun: (n, t) => `En una cochera hay ${n} vehículos, entre motos y mototaxis, y entre todos tienen ${t} ruedas.` },
    m25: { a: 2, b: 5, unos: 'monedas de S/ 2', doses: 'monedas de S/ 5', g1: 'las', g2: 'las', cabeza: 'monedas', uni: 'soles', soles: true, iconos: ['moneda', 'moneda'], vals: ['2', '5'], valor: 'Las monedas valen S/ 2 y S/ 5.',
      enun: (n, t) => `En una alcancía hay ${n} monedas, de S/ 2 y de S/ 5, y suman S/ ${t}.` },
    m12: { a: 1, b: 2, unos: 'monedas de S/ 1', doses: 'monedas de S/ 2', g1: 'las', g2: 'las', cabeza: 'monedas', uni: 'soles', soles: true, iconos: ['moneda', 'moneda'], vals: ['1', '2'], valor: 'Las monedas valen S/ 1 y S/ 2.',
      enun: (n, t) => `En un monedero hay ${n} monedas, de S/ 1 y de S/ 2, y suman S/ ${t}.` },
    feria: { a: 3, b: 5, unos: 'entradas de niño', doses: 'entradas de adulto', g1: 'las', g2: 'las', m: ['niño: S/ 3', 'adulto: S/ 5'], cabeza: 'entradas', uni: 'soles', soles: true, iconos: ['boleto', 'boleto'], valor: 'Una entrada de niño cuesta S/ 3 y una de adulto, S/ 5.',
      enun: (n, t) => `En la feria del colegio se vendieron ${n} entradas, de niño y de adulto, y se juntaron S/ ${t}.` },
    museo: { a: 5, b: 10, unos: 'entradas escolares', doses: 'entradas generales', g1: 'las', g2: 'las', m: ['escolar: S/ 5', 'general: S/ 10'], cabeza: 'entradas', uni: 'soles', soles: true, iconos: ['boleto', 'boleto'], valor: 'La entrada escolar cuesta S/ 5 y la general, S/ 10.',
      enun: (n, t) => `Un museo vendió ${n} entradas, escolares y generales, y juntó S/ ${t}.` },
  };
  const totalTxt = (c, t) => (c.soles ? `S/ ${f0(t)}` : `${f0(t)} ${c.uni}`);
  const D_CAB = 'Cada animal tiene una sola cabeza.';
  const FEM = c => c.cabeza === 'entradas' || c.cabeza === 'monedas';
  const datos1 = c => [c.valor].concat(c.iconos[0] === 'gallina' ? [D_CAB] : []);
  // La figura del planteamiento: una muestra de cada tipo con lo que vale, y lo que se sabe arriba.
  function muestras1(c, meta, nota) {
    const m = c.iconos[0] === 'moneda'
      ? [{ icono: 'moneda', valor: c.vals[0], t: `S/ ${c.a}`, papel: 'dato' }, { icono: 'moneda', valor: c.vals[1], t: `S/ ${c.b}`, papel: 'factor' }]
      : [{ icono: c.iconos[0], t: c.m[0], papel: 'dato' }, { icono: c.iconos[1], t: c.m[1], papel: 'factor' }];
    return fig({ escena: 'corral', meta, muestras: m, nota });
  }
  // Un caso: N objetos, x del tipo b, T el total. Todo entero.
  function caso1(r, ctxs, rangoN, idea = 'falsa-suposicion') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ctxs), c = CTX1[id], n = r.ent(rangoN[0], rangoN[1]), x = r.ent(Math.ceil(n / 4), Math.floor(3 * n / 4)), t = (n - x) * c.a + x * c.b;
      if (x === n - x || usado(idea, `${id}|${n}|${t}`)) continue;
      return { id, c, n, x, t, falta: t - n * c.a, canje: c.b - c.a };
    }
    throw new Error('caso1');
  }
  const ec1 = k => [X, ' = ', fr([H(f0(k.t)), ' − ', f0(k.n), ' × ', O(k.c.a)], [I(k.c.b), ' − ', O(k.c.a)]), ' = ', F(k.x)];
  function opciones1(k, pide) {
    const { c, n, x, t, falta } = k, otros = pide === 'dos' ? c.unos : c.doses, estos = pide === 'dos' ? c.doses : c.unos;
    const bien = pide === 'dos' ? x : n - x;
    return opciones(bien, [
      { id: 'otro', valor: n - bien, error: 'RN-OTRO', siFuera: `Suponer y corregir está bien hecho, y ${f0(n - bien)} sale de la cuenta. Pero esos son ${pide === 'dos' ? c.g1 : c.g2} ${otros}; la pregunta es por ${pide === 'dos' ? c.g2 : c.g1} ${estos}.` },
      { id: 'canje', valor: pide === 'dos' ? falta / c.b : (n * c.b - t) / c.b, error: 'RN-CANJE', siFuera: `Suponer que todos son de un tipo está bien. Pero cada canje cambia el total en ${c.b} − ${c.a} = ${c.b - c.a}, no en ${c.b}: en el canje uno se va y otro llega.` },
      { id: 'untipo', valor: pide === 'dos' ? t / c.b : t / c.a, error: 'RN-UNTIPO', siFuera: `Dividir ${f0(t)} entre ${pide === 'dos' ? c.b : c.a} es pensar que todos son del mismo tipo. Así no se usa que son ${f0(n)} en total.` },
      { id: 'mitad', valor: n / 2, error: 'RN-MITAD', siFuera: `Repartir mitad y mitad es un buen primer intento, pero daría ${f0(n / 2 * (c.a + c.b))}${c.soles ? ' soles' : ` ${c.uni}`}, no ${f0(t)}.` },
    ], v => `${f0(v)} ${estos}`);
  }
  // «Las patas son E más que el doble de las cabezas»: con a = 2, el exceso sobre «todos del primer tipo» es E.
  const CTX1_EXC = ['corral', 'cochera', 'm25'];
  const enunExc = (c, e) => (c.uni === 'patas' ? `En un corral de gallinas y cuyes, las patas son ${e} más que el doble de las cabezas. ¿Cuántos cuyes hay?`
    : c.uni === 'ruedas' ? `En una cochera de motos y mototaxis, las ruedas son ${e} más que el doble de los vehículos. ¿Cuántos mototaxis hay?`
      : `En una alcancía con monedas de S/ 2 y de S/ 5, los soles son ${e} más que el doble de las monedas. ¿Cuántas monedas de S/ 5 hay?`);
  function casoExc(r, rango, idea = 'falsa-suposicion') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(CTX1_EXC), c = CTX1[id], x = r.ent(rango[0], rango[1]), e = x * (c.b - c.a);
      if (usado(idea, `exc|${id}|${e}`)) continue;
      return { id, c, x, e };
    }
    throw new Error('casoExc');
  }
  function opcionesExc(k) {
    const { c, x, e } = k;
    return opciones(x, [
      { id: 'exceso', valor: e, error: 'RN-CANJE', siFuera: `Ver que el exceso es lo que suman los canjes está bien. Pero cada canje suma ${c.b} − 2 = ${c.b - 2}, así que ${e} no son ${e} canjes.` },
      { id: 'divB', valor: e / c.b, error: 'RN-CANJE', siFuera: `Dividir el exceso es la idea, pero entre lo que suma cada canje (${c.b} − 2 = ${c.b - 2}), no entre ${c.b}.` },
      { id: 'doble', valor: 2 * e, error: 'RN-TODO', siFuera: `El doble aparece en el enunciado, pero ya está usado: es lo que darían todos del primer tipo. Lo que sobra, ${e}, es lo que suman los canjes.` },
      { id: 'mas', valor: e + 2, error: 'RN-CLAVE', siFuera: `«Más» no pide sumar los números del enunciado: ${e} es lo que sobra sobre el doble, y eso lo aportan los canjes.` },
    ], v => f0(v));
  }
  const falsa = {
    id: 'falsa-suposicion',
    titulo: 'Suponer todos iguales y corregir',
    pregunta: '¿Cuántos hay de cada tipo si sé cuántos son y cuánto suman?',
    temas: ['Falsa suposición'],
    pieza: PZ,
    aprendizaje: 'Supongo todos del primer tipo; lo que falta para el total, dividido entre lo que suma cada canje, da cuántos son del segundo tipo.',
    actividad: 'Cambiar cuántos animales del corral son cuyes y contar las patas.',
    // Lee: el corral, cabezas y patas, qué es un canje. No dice cuántas patas suma cada canje (eso es Juega y Mira).
    lee: {
      tarjetas: [
        { titulo: 'El corral de la abuela', texto: 'En el corral de la abuela hay gallinas y cuyes. Cada gallina tiene 2 patas y cada cuy, 4. Desde la puerta se ven las cabezas; para contar las patas hay que agacharse.',
          pieza: PZ, dibujo: muestras1(CTX1.corral, 'Gallinas y cuyes') },
        { titulo: 'Cabezas y patas', texto: 'Cada animal tiene una sola cabeza, así que contar cabezas es contar animales. Las patas no: dependen de cuántos animales son de cada tipo.' },
        { titulo: 'Qué es un canje', texto: 'Un canje es cambiar un animal de un tipo por uno del otro tipo. Después del canje hay las mismas cabezas. Las patas, en cambio, sí cambian.' },
        { titulo: 'Qué mirar al jugar', texto: 'En el corral hay 12 animales. Cambia cuántos de ellos son cuyes y mira cuántas patas suman entre todos.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'En el corral hay 12 animales, entre gallinas y cuyes. Elige cuántos son cuyes y cuenta las patas de todos.',
      mision: {
        texto: 'Haz que los 12 animales tengan 34 patas en total.',
        logrado: v => patas1(v.k) === J1_META,
        bien: ['Listo: 34 patas. Quita un cuy y pon una gallina: ¿cuántas patas se pierden?'],
      },
      voz: 'Las cabezas no cambian. Mira qué hacen las patas.',
      leyenda: [
        { s: 'gallina', t: 'en naranja, con 2 patas' },
        { s: 'cuy', t: 'en turquesa, con 4 patas' },
      ],
      controles: [{ id: 'k', etiqueta: 'Cuyes', color: 'c-i', min: 0, max: J1_N, paso: 1, inicio: 0, unidad: '', decimales: 0 }],
      dibujo: v => ({ datos: { escena: 'corral', meta: `${J1_N} animales en el corral`, animales: { n: J1_N, k: v.k } }, estado: {} }),
      lectura: v => [O(`${J1_N - v.k} ${J1_N - v.k === 1 ? 'gallina' : 'gallinas'}`), ' y ', I(`${v.k} ${v.k === 1 ? 'cuy' : 'cuyes'}`), `: ${2 * (J1_N - v.k)} + ${4 * v.k} = ${patas1(v.k)}\u00a0patas`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En un corral hay 20 animales, entre gallinas y cuyes, y entre todos tienen 56 patas. ¿Cuántos cuyes hay?',
      datos: ['Una gallina tiene 2 patas y un cuy, 4.', 'Cada animal tiene una sola cabeza.'],
      voz: 'Piensa qué pasaría si todos fueran gallinas.',
      opciones: [
        { id: 'c', texto: '8 cuyes', correcta: true },
        { id: 'otro', texto: '12 cuyes', error: 'RN-OTRO', siFuera: 'Es cierto que con 12 gallinas y 8 cuyes todo cuadra, pero 12 son las gallinas. La pregunta es por los cuyes.' },
        { id: 'canje', texto: '4 cuyes', error: 'RN-CANJE', siFuera: 'Suponer 20 gallinas, con 40 patas, y ver que faltan 16 está bien. Pero un cuy en vez de una gallina suma 2 patas, no 4: la gallina se va con sus 2.' },
        { id: 'untipo', texto: '14 cuyes', error: 'RN-UNTIPO', siFuera: '56 ÷ 4 = 14 supone que todos son cuyes y olvida las cabezas: 14 cuyes serían 14 animales, no 20.' },
      ],
      dibujo: muestras1(CTX1.corral, '20 cabezas y 56 patas', '¿Cuántos cuyes hay?'),
      revelar: fig({ escena: 'corral', meta: '20 cabezas y 56 patas', animales: { n: 20, k: 8 }, nota: [{ t: '12 gallinas y 8 cuyes', papel: 'seguro' }] }),
      coincide: 'Coincide: 12 gallinas y 8 cuyes son 20 cabezas, y sus patas suman 24 + 32 = 56.',
      noCoincide: 'Revisemos: si las 20 fueran gallinas habría 40 patas, y cada cuy en vez de una gallina suma 2.',
    },
    mira: {
      haz: ['Mira cuántas patas faltan', 'Cambia una gallina por un cuy', 'Haz los canjes', 'Comprueba las patas'],
      pieza: PZ,
      datos: { escena: 'corral', meta: 'Supón que los 20 son gallinas', animales: { n: 20, k: 0 }, nota: [
        { t: '20 × 2 = 40 patas' }, { t: 'Faltan 56 − 40 = 16 patas', desde: 1 }, { t: 'Un cuy por una gallina: 4 − 2 = 2', papel: 'factor', desde: 2 }, { t: '16 ÷ 2 = 8 cuyes', papel: 'seguro', desde: 3 }] },
      voz: 'Primero supón; después corrige canje por canje.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Supón que los 20 animales son gallinas. Tendrían 20 × 2 = 40 patas, menos que las 56 de verdad.', ecuacion: ['20 × ', O('2'), ' = 40'] },
        { estado: { corte: 1 }, texto: 'Faltan 16 patas. La suposición falló porque algunos animales son cuyes.', ecuacion: [H('56'), ' − 40 = 16'] },
        { estado: { corte: 2 }, texto: 'Cambiar una gallina por un cuy deja 20 cabezas: se van 2 patas y llegan 4. Cada canje suma 2 patas.', ecuacion: [I('4'), ' − ', O('2'), ' = 2'] },
        { estado: { corte: 3 }, texto: 'Para juntar las 16 patas que faltan hacen falta 8 canjes: hay 8 cuyes y 12 gallinas.', ecuacion: [X, ' = ', fr([H('56'), ' − 20 × ', O('2')], [I('4'), ' − ', O('2')]), ' = ', F('8')] },
        { estado: { corte: 3 }, texto: 'Comprueba: 12 gallinas y 8 cuyes son 20 cabezas, y sus patas suman 56.', ecuacion: ['12 × ', O('2'), ' + 8 × ', I('4'), ' = 24 + 32 = ', H('56')] },
      ],
    },
    regla: {
      texto: 'Falsa suposición. Hay N objetos que entre todos suman T; uno del primer tipo vale a y uno del segundo, b. Supón que todos son del primer tipo: sumarían N × a. Lo que falta, T − N × a, se divide entre lo que suma cada canje, b − a. Eso da x, cuántos son del segundo tipo.',
      ecuacion: [X, ' = ', { frac: [[{ llave: [T, ' − ', N, ' × ', A], nota: 'lo que falta' }], [{ llave: [B, ' − ', A], nota: 'cada canje' }]] }, SEP,
        X, ' = ', fr([H('56'), ' − 20 × ', O('2')], [I('4'), ' − ', O('2')]), ' = ', F('8')],
      condicion: 'cada objeto es de uno de los dos tipos, los dos valores son distintos y se sabe cuántos objetos hay y cuánto suman. Si x sale con decimales, negativo o mayor que N, los datos no cuadran.',
      voz: 'El canje no cambia cuántos hay, solo cuánto suman.',
      dibujo: fig({ escena: 'corral', meta: '20 cabezas y 56 patas', animales: { n: 20, k: 8 }, nota: [{ t: '12 gallinas y 8 cuyes', papel: 'seguro' }] }),
    },
    // En el mundo (docs/teoria.md, 4k): los factores de Atwater (FAO 2003): unas 4 kcal por gramo de azúcar o almidón y
    // unas 9 por gramo de grasa. Usa la regla de la idea (cada gramo que pasa de azúcar a grasa suma 9 − 4 = 5 kcal). Sin
    // los números de la Predice (20, 56, 8) ni de las Predice que siguen.
    mundo: {
      hecho: 'Un gramo de grasa da más del doble de energía',
      parrafos: [
        'Las tablas de nutrición calculan la energía de un alimento con valores fijos por gramo: unas 4 kilocalorías por cada gramo de azúcar o almidón y unas 9 por cada gramo de grasa. Son los factores que propuso el químico Wilbur Atwater hace más de un siglo.',
        ['Por eso, si en una galleta un gramo de azúcar se cambia por un gramo de grasa, la galleta pesa lo mismo pero da más energía:',
          { linea: ['9 − 4 = 5 kcal más por cada gramo cambiado'] },
          'Dos galletas del mismo peso pueden dar energías muy distintas según cuánta grasa llevan.'],
      ],
      pregunta: {
        texto: 'Un dulce de 10 g lleva solo azúcar y grasa, y da 60 kcal. Con la regla de esta idea, ¿cuántos gramos de grasa lleva?',
        opciones: [
          { id: 'c', texto: '4 g de grasa', correcta: true },
          { id: 'otro', texto: '6 g de grasa', error: 'RN-OTRO', siFuera: 'Suponer todo azúcar y corregir está bien, y 6 g sale del dulce. Pero esos 6 g son el azúcar; la grasa es lo que queda.' },
          { id: 'canje', texto: 'Unos 2,2 g de grasa', error: 'RN-CANJE', siFuera: 'Ver que faltan 20 kcal sobre las 40 de todo azúcar está bien. Pero cada gramo cambiado suma 9 − 4 = 5 kcal, no 9: el gramo de azúcar se va.' },
          { id: 'untipo', texto: 'Unos 6,7 g de grasa', error: 'RN-UNTIPO', siFuera: 'Dividir 60 entre 9 supone que todo el dulce es grasa, y así no se usan sus 10 gramos.' },
        ],
        porque: 'Todo azúcar daría 10 × 4 = 40 kcal; faltan 20, y cada gramo de grasa en vez de azúcar suma 5. Son 20 ÷ 5 = 4 g de grasa.',
      },
      fuente: 'FAO (2003), Food energy: methods of analysis and conversion factors; factores de Atwater, 4 kcal/g y 9 kcal/g.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 2) {
          const k = casoExc(r, [4, 9]);
          return {
            enunciado: enunExc(k.c, k.e),
            datos: [k.c.valor],
            dibujo: muestras1(k.c, `Exceso sobre el doble: ${k.e}`, '¿Cuántos del segundo tipo?'),
            pasos: [
              { tipo: 'pide', texto: `Piden cuántas son ${k.c.doses}: los de valor ${k.c.b}.` },
              { tipo: 'datos', texto: `No dicen cuántos hay, pero el total es ${k.e} más que el doble de N, y el doble de N es N × a, con a = 2.` },
              { tipo: 'regla', texto: 'Si todos fueran del primer tipo, el total sería N × 2. Lo que sobra sobre eso lo aportan los canjes.' },
              { tipo: 'cuentas', texto: `Lo que falta para el total es ${k.e}, y cada canje suma ${k.c.b} − 2 = ${k.c.b - 2}.`, ecuacion: [X, ` = ${k.e} ÷ (`, I(k.c.b), ' − ', O('2'), ') = ', F(k.x)] },
              { tipo: 'sentido', texto: `Con ${k.x} del segundo tipo y cualquier número del primero, el total pasa al doble de los objetos en ${k.x} × ${k.c.b - 2} = ${k.e}. Cuadra.` },
            ],
            respuesta: [X, ' = ', F(k.x)],
          };
        }
        const k = caso1(r, tipo === 0 ? ['corral', 'cochera', 'm12', 'museo'] : ['m25', 'feria', 'corral', 'museo'], [10, 18]);
        const pide = tipo === 0 ? 'dos' : 'uno', estos = pide === 'dos' ? k.c.doses : k.c.unos, bien = pide === 'dos' ? k.x : k.n - k.x;
        return {
          enunciado: `${k.c.enun(k.n, k.t)} ¿${(pide === 'dos' ? k.c.g2 : k.c.g1) === 'los' ? 'Cuántos' : 'Cuántas'} son ${estos}?`,
          datos: datos1(k.c),
          dibujo: muestras1(k.c, `${k.n} ${k.c.cabeza} y ${totalTxt(k.c, k.t)}`, '¿Cuántos de cada tipo?'),
          pasos: [
            { tipo: 'pide', texto: `Piden ${FEM(k.c) ? 'cuántas de las' : 'cuántos de los'} ${k.n} ${k.c.cabeza} son ${estos}.` },
            { tipo: 'datos', texto: `Hay N = ${k.n}, el total es T = ${f0(k.t)}, y cada uno vale a = ${k.c.a} o b = ${k.c.b}.` },
            { tipo: 'regla', texto: `Supongo que ${FEM(k.c) ? 'todas' : 'todos'} son ${k.c.unos}: sumarían ${k.n} × ${k.c.a} = ${f0(k.n * k.c.a)}. Cada canje por uno del otro tipo suma ${k.c.b} − ${k.c.a} = ${k.canje}.` },
            { tipo: 'cuentas', texto: `Faltan ${f0(k.t)} − ${f0(k.n * k.c.a)} = ${f0(k.falta)}, y lo divido entre lo que suma cada canje.`, ecuacion: pide === 'dos' ? ec1(k) : ec1(k).concat([SEP, `${k.n} − ${k.x} = `, F(bien)]) },
            { tipo: 'sentido', texto: `Compruebo: ${k.n - k.x} × ${k.c.a} + ${k.x} × ${k.c.b} = ${f0((k.n - k.x) * k.c.a)} + ${f0(k.x * k.c.b)} = ${f0(k.t)}. Cuadra.` },
          ],
          respuesta: [F(`${bien} ${estos}`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 piden los del valor mayor · 1 piden los del valor menor · 2 el total excede al
    // doble de los objetos (nivel examen). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Supón todos de un tipo y mira cuánto suma cada canje.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 2) {
          const { c: k, ops } = conOpciones(() => casoExc(r, [5, 14]), opcionesExc);
          return {
            pregunta: enunExc(k.c, k.e), datos: [k.c.valor],
            dibujo: muestras1(k.c, `Exceso sobre el doble: ${k.e}`, '¿Cuántos del segundo tipo?'),
            opciones: ops,
            solucion: { texto: `Todos del primer tipo darían el doble de los objetos; el exceso, ${k.e}, lo suman los canjes de ${k.c.b} − 2 cada uno.`, ecuacion: [X, ` = ${k.e} ÷ ${k.c.b - 2} = `, F(k.x)] },
          };
        }
        const pide = tipo === 0 ? 'dos' : 'uno';
        const { c: k, ops } = conOpciones(() => caso1(r, ['corral', 'cochera', 'm25', 'm12', 'feria', 'museo'], [20, 40]), q => opciones1(q, pide));
        const estos = pide === 'dos' ? k.c.doses : k.c.unos, bien = pide === 'dos' ? k.x : k.n - k.x;
        return {
          pregunta: `${k.c.enun(k.n, k.t)} ¿${(pide === 'dos' ? k.c.g2 : k.c.g1) === 'los' ? 'Cuántos' : 'Cuántas'} son ${estos}?`,
          datos: datos1(k.c),
          dibujo: muestras1(k.c, `${k.n} ${k.c.cabeza} y ${totalTxt(k.c, k.t)}`, '¿Cuántos de cada tipo?'),
          opciones: ops,
          solucion: { texto: `Si ${FEM(k.c) ? 'todas' : 'todos'} fueran ${k.c.unos}, darían ${f0(k.n * k.c.a)}; faltan ${f0(k.falta)} y cada canje suma ${k.canje}.`, ecuacion: pide === 'dos' ? ec1(k) : ec1(k).concat([SEP, `${k.n} − ${k.x} = `, F(bien)]) },
        };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Suponer todos iguales y corregir» ----------
  // Comprobados al cargar (fs1) y aparte en scratchpad e11/aritmetica/cuentas.py, con enteros:
  // 1 → 4 · 2 → 6 · 3 → 4 · 4 → 5 · 5 → 6 · 6 → 10 · 7 → 13 · 8 → S/ 45 · 9 → no cuadra (5,5) · 10 → S/ 24 ·
  // 11 → 9 (B) · 12 → 24 (C) · 13 → 65 (D) · 14 → 12 (E) · 15 → 22 (A).
  const fs1 = (n, t, a, b) => (t - n * a) / (b - a);
  if (fs1(10, 28, 2, 4) !== 4 || fs1(15, 21, 1, 2) !== 6 || fs1(9, 22, 2, 3) !== 4 || fs1(12, 85, 5, 10) !== 5 || (40 - 28) / 2 !== 6
    || 18 - fs1(18, 52, 2, 4) !== 10 || 30 - fs1(30, 47, 1, 2) !== 13 || fs1(16, 59, 2, 5) * 5 !== 45 || fs1(12, 35, 2, 4) !== 5.5
    || (20 - fs1(20, 84, 3, 5)) * 3 !== 24 || 18 / 2 !== 9 || 40 - fs1(40, 128, 2, 5) !== 24
    || (26 - fs1(26, 104, 3, 5)) * 2 + fs1(26, 104, 3, 5) * 3 !== 65 || 25 - fs1(25, 89, 2, 5) !== 12 || fs1(40, 82, 1.5, 2.5) !== 22) throw new Error('ejemplos de la idea 1');
  const c1 = CTX1;
  const EJEMPLOS_FS = [
    ejemplo({ nivel: 1, titulo: 'Diez animales', caso: 'corral|10|28',
      enunciado: 'En un corral hay 10 animales, entre gallinas y cuyes, y entre todos tienen 28 patas. ¿Cuántos cuyes hay?',
      datos: datos1(c1.corral), figura: muestras1(c1.corral, '10 cabezas y 28 patas', '¿Cuántos cuyes hay?'),
      solucion: [{ texto: '10 gallinas tendrían 20 patas; faltan 8, y cada cuy en vez de una gallina suma 2.', ecuacion: [X, ' = ', fr(['28 − 10 × ', O('2')], [I('4'), ' − ', O('2')]), ' = ', F('4')] }],
      respuesta: [F('4 cuyes')] }),
    ejemplo({ nivel: 1, titulo: 'Monedas de uno y de dos', caso: 'm12|15|21',
      enunciado: 'En un monedero hay 15 monedas, de S/ 1 y de S/ 2, y suman S/ 21. ¿Cuántas son de S/ 2?',
      datos: datos1(c1.m12), figura: muestras1(c1.m12, '15 monedas y S/ 21', '¿Cuántas de S/ 2?'),
      solucion: [{ texto: '15 monedas de S/ 1 sumarían S/ 15; faltan S/ 6, y cada canje suma S/ 1.', ecuacion: [X, ' = ', fr(['21 − 15 × ', O('1')], [I('2'), ' − ', O('1')]), ' = ', F('6')] }],
      respuesta: [F('6 monedas de S/ 2')] }),
    ejemplo({ nivel: 1, titulo: 'Motos y mototaxis', caso: 'cochera|9|22',
      enunciado: 'En una cochera hay 9 vehículos, entre motos y mototaxis, y entre todos tienen 22 ruedas. ¿Cuántos mototaxis hay?',
      datos: datos1(c1.cochera), figura: muestras1(c1.cochera, '9 vehículos y 22 ruedas', '¿Cuántos mototaxis?'),
      solucion: [{ texto: '9 motos tendrían 18 ruedas; faltan 4, y cada mototaxi en vez de una moto suma 1.', ecuacion: [X, ' = ', fr(['22 − 9 × ', O('2')], [I('3'), ' − ', O('2')]), ' = ', F('4')] }],
      respuesta: [F('4 mototaxis')] }),
    ejemplo({ nivel: 1, titulo: 'Entradas al museo', caso: 'museo|12|85',
      enunciado: 'Un museo vendió 12 entradas, escolares y generales, y juntó S/ 85. ¿Cuántas entradas generales vendió?',
      datos: datos1(c1.museo), figura: muestras1(c1.museo, '12 entradas y S/ 85', '¿Cuántas generales?'),
      solucion: [{ texto: '12 escolares darían S/ 60; faltan S/ 25, y cada general en vez de una escolar suma S/ 5.', ecuacion: [X, ' = ', fr(['85 − 12 × ', O('5')], [I('10'), ' − ', O('5')]), ' = ', F('5')] }],
      respuesta: [F('5 entradas generales')] }),
    ejemplo({ nivel: 1, titulo: 'Si todos fueran gallinas', caso: 'corral|14|40',
      enunciado: 'En un corral de gallinas y cuyes, si todos los animales fueran gallinas habría 28 patas. Hay 40. ¿Cuántos cuyes hay?',
      datos: [c1.corral.valor], figura: muestras1(c1.corral, 'Todos gallinas: 28 patas', 'Hay 40 patas. ¿Cuántos cuyes?'),
      solucion: [{ texto: 'Faltan 40 − 28 = 12 patas, y cada cuy en lugar de una gallina suma 2.', ecuacion: [X, ' = 12 ÷ (', I('4'), ' − ', O('2'), ') = ', F('6')] }],
      respuesta: [F('6 cuyes')] }),
    ejemplo({ nivel: 2, titulo: 'Las gallinas', caso: 'corral|18|52',
      enunciado: 'En un corral hay 18 animales, entre gallinas y cuyes, y entre todos tienen 52 patas. ¿Cuántas gallinas hay?',
      datos: datos1(c1.corral), figura: muestras1(c1.corral, '18 cabezas y 52 patas', '¿Cuántas gallinas hay?'),
      solucion: [{ texto: 'Primero los cuyes: 18 gallinas tendrían 36 patas y faltan 16.', ecuacion: [X, ' = ', fr(['52 − 18 × ', O('2')], [I('4'), ' − ', O('2')]), ' = 8'] },
        { texto: 'Las gallinas son los animales que no son cuyes.', ecuacion: ['18 − 8 = ', F('10')] }],
      respuesta: [F('10 gallinas')] }),
    ejemplo({ nivel: 2, titulo: 'Medio pasaje', caso: 'combi|30|47',
      enunciado: 'En un viaje de combi, 30 pasajeros pagaron S/ 2 o medio pasaje de S/ 1, y se juntaron S/ 47. ¿Cuántos pagaron medio pasaje?',
      datos: ['El pasaje entero cuesta S/ 2 y el medio pasaje, S/ 1.'], figura: fig({ escena: 'corral', meta: '30 pasajes y S/ 47', muestras: [{ icono: 'boleto', t: 'medio: S/ 1', papel: 'dato' }, { icono: 'boleto', t: 'entero: S/ 2', papel: 'factor' }], nota: '¿Cuántos medios pasajes?' }),
      solucion: [{ texto: 'Si todos pagaran S/ 1 se juntarían S/ 30; faltan S/ 17, y cada entero en vez de un medio suma S/ 1.', ecuacion: [X, ' = ', fr(['47 − 30 × ', O('1')], [I('2'), ' − ', O('1')]), ' = 17'] },
        { texto: 'Pagaron S/ 2 los 17; medio pasaje, el resto.', ecuacion: ['30 − 17 = ', F('13')] }],
      respuesta: [F('13 medios pasajes')] }),
    ejemplo({ nivel: 2, titulo: 'El dinero en monedas de cinco', caso: 'm25|16|59',
      enunciado: 'En una alcancía hay 16 monedas, de S/ 2 y de S/ 5, y suman S/ 59. ¿Cuánto dinero hay en monedas de S/ 5?',
      datos: datos1(c1.m25), figura: muestras1(c1.m25, '16 monedas y S/ 59', '¿Cuánto en monedas de S/ 5?'),
      solucion: [{ texto: '16 monedas de S/ 2 sumarían S/ 32; faltan S/ 27, y cada canje suma S/ 3.', ecuacion: [X, ' = ', fr(['59 − 16 × ', O('2')], [I('5'), ' − ', O('2')]), ' = 9'] },
        { texto: 'Son 9 monedas de S/ 5; se pregunta por el dinero, no por las monedas.', ecuacion: ['9 × ', I('5'), ' = ', F('45')] }],
      respuesta: [F('S/ 45')] }),
    ejemplo({ nivel: 2, titulo: 'Un dato que no cuadra', caso: 'corral|12|35',
      enunciado: 'Alguien cuenta 12 animales, entre gallinas y cuyes, y 35 patas. ¿Cuántos cuyes hay?',
      datos: datos1(c1.corral), figura: muestras1(c1.corral, '12 cabezas y 35 patas', '¿Cuántos cuyes hay?'),
      solucion: [{ texto: '12 gallinas tendrían 24 patas; faltan 11, y cada canje suma 2.', ecuacion: [X, ' = ', fr(['35 − 12 × ', O('2')], [I('4'), ' − ', O('2')]), ' = 5,5'] },
        { texto: 'No hay medio cuy: con patas de 2 y de 4, el total siempre es par. Alguien contó mal.' }],
      respuesta: [F('No cuadra: 35 patas es imposible')] }),
    ejemplo({ nivel: 2, titulo: 'Lo que pagaron los niños', caso: 'feria|20|84',
      enunciado: 'En la feria del colegio se vendieron 20 entradas, de niño y de adulto, y se juntaron S/ 84. ¿Cuánto pagaron los niños en total?',
      datos: datos1(c1.feria), figura: muestras1(c1.feria, '20 entradas y S/ 84', '¿Cuánto pagaron los niños?'),
      solucion: [{ texto: '20 entradas de niño darían S/ 60; faltan S/ 24, y cada canje suma S/ 2.', ecuacion: [X, ' = ', fr(['84 − 20 × ', O('3')], [I('5'), ' − ', O('3')]), ' = 12'] },
        { texto: 'Son 12 de adulto y 8 de niño; los niños pagaron 8 × S/ 3.', ecuacion: ['8 × ', O('3'), ' = ', F('24')] }],
      respuesta: [F('S/ 24')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: B, C, D, E, A.
    ejemplo({ nivel: 3, titulo: 'Patas que sobran', caso: 'exc|corral|18',
      enunciado: 'En un corral de gallinas y cuyes, las patas son 18 más que el doble de las cabezas. ¿Cuántos cuyes hay?',
      datos: [c1.corral.valor], figura: muestras1(c1.corral, 'Patas: 18 más que el doble', '¿Cuántos cuyes hay?'),
      alternativas: ['18', '9', '36', '20', 'No se puede saber'], correcta: '9',
      solucion: [{ texto: 'El doble de las cabezas son las patas que habría si todos fueran gallinas. Las 18 que sobran las suman los cuyes, 2 cada uno.', ecuacion: [X, ' = 18 ÷ (', I('4'), ' − ', O('2'), ') = ', F('9')] }],
      explica: '**A** toma cada pata de más como un cuy; **C** dobla el 18; **D** suma 2 por la palabra «más»; **E** cree que hacen falta las cabezas, pero lo que sobra ya alcanza.',
      respuesta: [{ negrita: 'B' }, ', ', F('9 cuyes')] }),
    ejemplo({ nivel: 3, titulo: 'La rifa del aniversario', caso: 'rifa|40|128',
      enunciado: 'Para el aniversario se vendieron 40 boletos de rifa, unos de S/ 2 y otros de S/ 5, y se juntaron S/ 128. ¿Cuántos boletos de S/ 2 se vendieron?',
      datos: ['Los boletos cuestan S/ 2 y S/ 5.'], figura: fig({ escena: 'corral', meta: '40 boletos y S/ 128', muestras: [{ icono: 'boleto', t: 'boleto: S/ 2', papel: 'dato' }, { icono: 'boleto', t: 'boleto: S/ 5', papel: 'factor' }], nota: '¿Cuántos de S/ 2?' }),
      alternativas: ['16', '64', '24', '20', '48'], correcta: '24',
      solucion: [{ texto: '40 boletos de S/ 2 darían S/ 80; faltan S/ 48, y cada boleto de S/ 5 en lugar de uno de S/ 2 suma S/ 3.', ecuacion: [X, ' = ', fr(['128 − 40 × ', O('2')], [I('5'), ' − ', O('2')]), ' = 16'] },
        { texto: 'Esos 16 son de S/ 5; los de S/ 2 son los demás.', ecuacion: ['40 − 16 = ', F('24')] }],
      explica: '**A** da los boletos de S/ 5; **B** divide 128 entre 2, como si todos fueran de S/ 2; **D** reparte mitad y mitad, y **E** da lo que falta en soles, no en boletos.',
      respuesta: [{ negrita: 'C' }, ', ', F('24 boletos de S/ 2')] }),
    ejemplo({ nivel: 3, titulo: 'Las ruedas de la cochera', caso: 'cochera-cobro|26|104',
      enunciado: 'Una cochera cobra S/ 3 por moto y S/ 5 por mototaxi. Una noche guardó 26 vehículos y cobró S/ 104. ¿Cuántas ruedas había en total?',
      datos: ['Una moto tiene 2 ruedas y un mototaxi, 3.'], figura: fig({ escena: 'corral', meta: '26 vehículos y S/ 104', muestras: [{ icono: 'moto', t: 'moto: S/ 3', papel: 'dato' }, { icono: 'mototaxi', t: 'mototaxi: S/ 5', papel: 'factor' }], nota: '¿Cuántas ruedas en total?' }),
      alternativas: ['52', '78', '13', '65', '39'], correcta: '65',
      solucion: [{ texto: 'Con el cobro: 26 motos pagarían S/ 78; faltan S/ 26, y cada mototaxi en vez de una moto suma S/ 2.', ecuacion: [X, ' = ', fr(['104 − 26 × ', O('3')], [I('5'), ' − ', O('3')]), ' = 13'] },
        { texto: 'Son 13 mototaxis y 13 motos. Ahora las ruedas: 2 por moto y 3 por mototaxi.', ecuacion: ['13 × ', O('2'), ' + 13 × ', I('3'), ' = 26 + 39 = ', F('65')] }],
      explica: '**A** cuenta todo como motos; **B**, todo como mototaxis; **C** da cuántos mototaxis hay, y **E** suma solo sus ruedas.',
      respuesta: [{ negrita: 'D' }, ', ', F('65 ruedas')] }),
    ejemplo({ nivel: 3, titulo: 'Suponer todas de cinco', caso: 'm25|25|89',
      enunciado: 'En una alcancía hay 25 monedas, de S/ 2 y de S/ 5, y suman S/ 89. ¿Cuántas monedas de S/ 2 hay?',
      datos: datos1(c1.m25), figura: muestras1(c1.m25, '25 monedas y S/ 89', '¿Cuántas de S/ 2?'),
      alternativas: ['13', '39', '18', '36', '12'], correcta: '12',
      solucion: [{ texto: 'También se puede suponer al revés: 25 monedas de S/ 5 sumarían S/ 125, y sobran S/ 36.', ecuacion: ['25 × ', I('5'), ' − 89 = 36'] },
        { texto: 'Cada moneda de S/ 2 en vez de una de S/ 5 resta S/ 3.', ecuacion: ['36 ÷ (', I('5'), ' − ', O('2'), ') = ', F('12')] }],
      explica: '**A** da las monedas de S/ 5; **B** da lo que falta si se supone todo de S/ 2; **C** divide lo que sobra entre 2, y **D** da lo que sobra, en soles.',
      respuesta: [{ negrita: 'E' }, ', ', F('12 monedas de S/ 2')] }),
    ejemplo({ nivel: 3, titulo: 'Pasajes con céntimos', caso: 'pasajes|40|82',
      enunciado: 'Una combi cobra S/ 1,50 dentro de la ciudad y S/ 2,50 hasta las afueras. En un día vendió 40 pasajes y juntó S/ 82. ¿Cuántos pasajes fueron hasta las afueras?',
      datos: ['Los pasajes cuestan S/ 1,50 y S/ 2,50.'], figura: fig({ escena: 'corral', meta: '40 pasajes y S/ 82', muestras: [{ icono: 'boleto', t: 'ciudad: S/ 1,50', papel: 'dato' }, { icono: 'boleto', t: 'afueras: S/ 2,50', papel: 'factor' }], nota: '¿Cuántos hasta las afueras?' }),
      alternativas: ['22', '18', '41', '20'], correcta: '22',
      solucion: [{ texto: '40 pasajes de S/ 1,50 darían S/ 60; faltan S/ 22, y cada pasaje largo en vez de uno corto suma S/ 1.', ecuacion: [X, ' = ', fr(['82 − 40 × ', O('1,50')], [I('2,50'), ' − ', O('1,50')]), ' = ', F('22')] }],
      explica: '**B** da los pasajes de la ciudad; **C** divide 82 entre 2, como si todos costaran S/ 2, y **D** reparte mitad y mitad.',
      respuesta: [{ negrita: 'A' }, ', ', F('22 pasajes')] }),
  ];
  falsa.ejemplos = EJEMPLOS_FS;
  juntar('falsa-suposicion', EJEMPLOS_FS, ['corral|12|34', 'corral|20|56']);

  // ====================================================================================================================
  // ---------- Idea 2: cuando el error resta puntos ----------
  // Objeto de la primera pantalla: la hoja de respuestas del simulacro (arit-razona, escena «cartilla»). Cambia: cuántas
  // de las 20 preguntas salieron mal. · Permanece: 20 respondidas, +4 y −1. · Progresa: el puntaje. · Se reserva: hallar
  // las incorrectas desde el puntaje (Predice). · Debe verse: cada error baja el puntaje lo mismo, y es más que 4.
  const J2_N = 20, J2_P = 4, J2_Q = 1, J2_META = 55;
  const punt2 = k => J2_P * (J2_N - k) - J2_Q * k;
  // Las marcas de una hoja: x incorrectas repartidas entre n, el resto correctas (y b en blanco al final).
  const marcas = (n, x, b = 0) => { let s = ''; const m = n - b; for (let i = 0; i < m; i++) s += Math.floor((i + 1) * x / m) > Math.floor(i * x / m) ? 'x' : 'c'; return s + 'b'.repeat(b); };
  const hoja = (meta, m, nota) => fig({ escena: 'cartilla', meta, marcas: m, columnas: 10, nota });
  const D_BL = 'Una pregunta en blanco no suma ni quita puntos.';
  const valor2 = (p, q) => `Cada correcta suma ${p} puntos y cada incorrecta quita ${q}.`;
  const notaPQ = (p, q) => [{ t: `✓ correcta: +${p} puntos`, papel: 'dato' }, { t: `✗ incorrecta: −${q} ${q === 1 ? 'punto' : 'puntos'}`, papel: 'factor' }];
  const PQ = [[4, 1], [5, 2], [3, 1], [10, 2], [5, 1], [4, 2]];
  // Un caso: n preguntas, b en blanco, x incorrectas; P el puntaje. Todo entero.
  function caso2(r, rangoN, conBlanco, idea = 'puntaje') {
    for (let i = 0; i < 400; i++) {
      const [p, q] = r.elegir(PQ), n = r.ent(rangoN[0], rangoN[1]), b = conBlanco ? r.ent(3, 9) : 0, m = n - b, x = r.ent(2, Math.floor(m / 2));
      const P = p * (m - x) - q * x;
      if (P <= 0 || usado(idea, `${n}|${b}|${p}|${q}|${P}`)) continue;
      return { p, q, n, b, m, x, P, falta: p * m - P };
    }
    throw new Error('caso2');
  }
  const enun2 = k => `Un simulacro tiene ${k.n} preguntas; cada correcta suma ${k.p} puntos y cada incorrecta quita ${k.q}. ${k.b ? `Ana dejó ${k.b} en blanco, respondió las demás` : 'Ana respondió todas'} y sacó ${f0(k.P)} puntos.`;
  const ec2 = k => [X, ' = ', fr([`${k.m} × `, O(k.p), ' − ', H(f0(k.P))], [O(k.p), ' + ', I(k.q)]), ' = ', F(k.x)];
  function opciones2(k, pide) {
    const { p, q, m, x, falta, b, n } = k, bien = pide === 'mal' ? x : m - x;
    const sin = pide === 'mal' ? (p * n - k.P) / (p + q) : n - (p * n - k.P) / (p + q);
    return opciones(bien, [
      { id: 'otro', valor: pide === 'mal' ? m - x : x, error: 'RN-OTRO', siFuera: `Suponer todas bien y corregir está bien hecho, y ${pide === 'mal' ? m - x : x} sale de la cuenta. Pero esas son las ${pide === 'mal' ? 'correctas' : 'incorrectas'}; se preguntó por las ${pide === 'mal' ? 'incorrectas' : 'correctas'}.` },
      { id: 'canje', valor: pide === 'mal' ? falta / p : m - falta / p, error: 'RN-CANJE', siFuera: `Ver que faltan ${f0(falta)} puntos sobre ${m} correctas está bien. Pero una incorrecta no solo deja de sumar ${p}: además quita ${q}. Cada error cuesta ${p} + ${q} = ${p + q}.` },
      { id: 'resta', valor: pide === 'mal' ? falta / (p - q) : m - falta / (p - q), error: 'RN-RESTA', siFuera: `Fijarse en la diferencia entre correcta e incorrecta está bien, pero lo que quita se suma a lo que se deja de ganar: de +${p} a −${q} hay ${p + q}, no ${p - q}.` },
      b ? { id: 'blanco', valor: sin, error: 'RN-BLANCO', siFuera: `El método está bien, pero las ${b} en blanco no suman ni quitan: N son las ${m} respondidas, no las ${n} del simulacro.` } : null,
    ], v => f0(v));
  }
  const puntaje = {
    id: 'puntaje',
    titulo: 'Cuando el error resta puntos',
    pregunta: '¿Cuánto cambia el puntaje si una correcta pasa a incorrecta?',
    temas: ['Puntaje con respuestas que restan'],
    pieza: PZ,
    aprendizaje: 'Si una incorrecta resta, pasar de correcta a incorrecta cuesta lo que daba más lo que quita; lo que falta entre eso da las incorrectas.',
    actividad: 'Cambiar cuántas preguntas del simulacro salieron mal y mirar el puntaje.',
    // Lee: la hoja, el puntaje con un caso que no es el de Predice. No dice cuánto cuesta un error (Juega y Mira).
    lee: {
      tarjetas: [
        { titulo: 'La hoja del simulacro', texto: 'En el simulacro del sábado, cada respuesta correcta suma 4 puntos y cada incorrecta quita 1. Una pregunta en blanco no suma ni quita nada.',
          pieza: PZ, dibujo: hoja('Hoja de respuestas', marcas(20, 3, 2), notaPQ(4, 1)) },
        { titulo: 'El puntaje', texto: 'El puntaje es lo que suman las correctas menos lo que quitan las incorrectas. Quien tiene 10 correctas y 2 incorrectas saca 40 − 2 = 38 puntos.' },
        { titulo: 'Qué mirar al jugar', texto: 'Las 20 preguntas están respondidas. Cambia cuántas salieron mal y mira cuánto baja el puntaje con cada una.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Las 20 preguntas del simulacro están respondidas. Elige cuántas salieron mal y mira el puntaje.',
      mision: {
        texto: 'Haz que el puntaje sea justo 55 puntos.',
        logrado: v => punt2(v.k) === J2_META,
        bien: ['Listo: 55 puntos. Pon una incorrecta más: ¿cuántos puntos se pierden de golpe?'],
      },
      voz: 'Un error no da sus 4 puntos y además quita 1.',
      leyenda: [
        { s: '✓', t: 'correcta, en naranja: suma 4 puntos' },
        { s: '✗', t: 'incorrecta, en turquesa: quita 1 punto' },
      ],
      controles: [{ id: 'k', etiqueta: 'Incorrectas', color: 'c-i', min: 0, max: J2_N, paso: 1, inicio: 0, unidad: '', decimales: 0 }],
      dibujo: v => ({ datos: { escena: 'cartilla', meta: `Simulacro de ${J2_N} preguntas`, marcas: marcas(J2_N, v.k), columnas: 10, nota: notaPQ(J2_P, J2_Q) }, estado: {} }),
      lectura: v => [O(`${J2_N - v.k} ${J2_N - v.k === 1 ? 'correcta' : 'correctas'}`), ' y ', I(`${v.k} ${v.k === 1 ? 'incorrecta' : 'incorrectas'}`), `: ${J2_P * (J2_N - v.k)} − ${v.k} = ${punt2(v.k)}\u00a0puntos`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En un simulacro de 30 preguntas, Ana respondió todas y sacó 60 puntos. Cada correcta suma 4 y cada incorrecta quita 1. ¿Cuántas respondió mal?',
      datos: ['Cada correcta suma 4 puntos.', 'Cada incorrecta quita 1 punto.'],
      voz: 'Piensa qué pasaría si todas estuvieran bien.',
      opciones: [
        { id: 'c', texto: '12 incorrectas', correcta: true },
        { id: 'canje', texto: '15 incorrectas', error: 'RN-CANJE', siFuera: 'Suponer las 30 bien, con 120 puntos, y ver que faltan 60 está bien. Pero una incorrecta no solo deja de dar 4: además quita 1. Cada error cuesta 5.' },
        { id: 'resta', texto: '20 incorrectas', error: 'RN-RESTA', siFuera: 'Fijarse en la diferencia entre correcta e incorrecta está bien, pero de +4 a −1 hay 5 puntos, no 4 − 1 = 3: lo que quita se suma.' },
        { id: 'otro', texto: '18 incorrectas', error: 'RN-OTRO', siFuera: 'El 18 sale de la cuenta, pero son las que respondió bien. La pregunta es por las incorrectas.' },
      ],
      dibujo: hoja('30 preguntas y 60 puntos', '?'.repeat(30), notaPQ(4, 1)),
      revelar: hoja('30 preguntas y 60 puntos', marcas(30, 12), [{ t: '18 correctas y 12 incorrectas', papel: 'seguro' }, { t: '72 − 12 = 60 puntos' }]),
      coincide: 'Coincide: 18 correctas dan 72 puntos y 12 incorrectas quitan 12, así que quedan 60.',
      noCoincide: 'Revisemos: con las 30 bien habría 120 puntos, y cada correcta que sale mal pierde 4 y además quita 1.',
    },
    mira: {
      haz: ['Mira cuántos puntos faltan', 'Cambia una por incorrecta', 'Cuenta los errores', 'Comprueba el puntaje'],
      pieza: PZ,
      datos: { escena: 'cartilla', meta: 'Supón que las 30 están bien', marcas: 'c'.repeat(30), columnas: 10, nota: [
        { t: '30 × 4 = 120 puntos' }, { t: 'Faltan 120 − 60 = 60 puntos', desde: 1 }, { t: 'Cada error: 4 + 1 = 5 puntos menos', papel: 'factor', desde: 2 }, { t: '60 ÷ 5 = 12 incorrectas', papel: 'seguro', desde: 3 }] },
      voz: 'Supón todas bien y cuenta lo que cuesta cada error.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Supón que Ana respondió bien las 30. Tendría 30 × 4 = 120 puntos, y sacó 60.', ecuacion: ['30 × ', O('4'), ' = 120'] },
        { estado: { corte: 1 }, texto: 'Le faltan 60 puntos. Los perdió en las preguntas que salieron mal.', ecuacion: ['120 − ', H('60'), ' = 60'] },
        { estado: { corte: 2 }, texto: 'Una correcta que pasa a incorrecta deja de sumar 4 y además quita 1: el puntaje baja 5.', ecuacion: [O('4'), ' + ', I('1'), ' = 5'] },
        { estado: { corte: 3 }, texto: 'Si cada error cuesta 5 puntos, los 60 que faltan son 12 errores.', ecuacion: [X, ' = ', fr(['30 × ', O('4'), ' − ', H('60')], [O('4'), ' + ', I('1')]), ' = ', F('12')] },
        { estado: { corte: 3 }, texto: 'Comprueba: 18 correctas dan 72 puntos, y 12 incorrectas quitan 12.', ecuacion: ['18 × ', O('4'), ' − 12 × ', I('1'), ' = 72 − 12 = ', H('60')] },
      ],
    },
    regla: {
      texto: 'Hay N preguntas respondidas; una correcta suma p y una incorrecta quita q, y el puntaje es P. Supón que todas salieron bien: N × p. Cada correcta que pasa a incorrecta pierde p y además quita q, así que cuesta p + q. Lo que falta, N × p − P, entre p + q, da x, las incorrectas.',
      ecuacion: [X, ' = ', { frac: [[{ llave: [N, ' × ', Pp, ' − ', PT], nota: 'lo que falta' }], [{ llave: [Pp, ' + ', Q], nota: 'cada error' }]] }, SEP,
        X, ' = ', fr(['30 × ', O('4'), ' − ', H('60')], [O('4'), ' + ', I('1')]), ' = ', F('12')],
      condicion: 'N cuenta solo las preguntas respondidas. Las que quedan en blanco no suman ni quitan: se restan de las preguntas del examen antes de suponer.',
      voz: 'Un error pierde lo que daba y además resta.',
      dibujo: hoja('30 preguntas y 60 puntos', marcas(30, 12), [{ t: '18 correctas y 12 incorrectas', papel: 'seguro' }, { t: '72 − 12 = 60 puntos' }]),
    },
    // En el mundo: el puntaje del examen de admisión de San Marcos (+20 por correcta, −1,125 por incorrecta, 0 en
    // blanco), que publican cada proceso Andina y La República a partir de la guía de la OCA-UNMSM. Usa la regla de la idea
    // (pasar de correcta a incorrecta cuesta p + q). Sin los números de la Predice (30, 60, 12).
    mundo: {
      hecho: 'En San Marcos, un acierto cambiado por error cuesta caro',
      parrafos: [
        'En el examen de admisión de San Marcos, en las preguntas de habilidades y conocimientos, cada respuesta correcta suma 20 puntos, cada incorrecta quita 1,125 y una pregunta en blanco no suma ni quita nada. Así lo fija su reglamento de admisión; las pocas preguntas actitudinales se califican aparte y no restan.',
        ['Por eso, una pregunta que estaba bien y se cambia por una respuesta mala no cuesta solo 20 puntos, sino:',
          { linea: ['20 + 1,125 = 21,125 puntos'] },
          'En cambio, dejarla en blanco en vez de fallarla solo ahorra los 1,125 puntos que quita el error.'],
      ],
      pregunta: {
        texto: 'Dos postulantes contestaron las mismas 70 preguntas de conocimientos, sin dejar ninguna en blanco, y uno tuvo 4 correctas más que el otro. Con la regla de esta idea, ¿cuántos puntos más sacó?',
        opciones: [
          { id: 'c', texto: '84,5 puntos más', correcta: true },
          { id: 'canje', texto: '80 puntos más', error: 'RN-CANJE', siFuera: 'Contar los 20 puntos de cada acierto está bien. Pero contestaron las mismas 70: cada acierto de más es un error de menos, que además no le quitó 1,125.' },
          { id: 'resta', texto: '75,5 puntos más', error: 'RN-RESTA', siFuera: 'Ver que lo que quita el error importa está bien, pero se suma a los 20 que se dejan de ganar: cada cambio vale 21,125, no 20 − 1,125.' },
          { id: 'solo', texto: '4,5 puntos más', error: 'RN-CANJE', siFuera: 'Los 1,125 puntos que quita el error sí cuentan, pero es solo una parte: cada acierto de más suma también sus 20 puntos.' },
        ],
        porque: 'Con las mismas 70 contestadas, cada correcta de más es una incorrecta de menos, y vale 20 + 1,125 = 21,125. Cuatro dan 4 × 21,125 = 84,5 puntos.',
      },
      fuente: 'UNMSM, Reglamento de admisión 2026-I, art. 28: +20 por correcta, −1,125 por incorrecta, 0 en blanco; las actitudinales no restan.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        const k = caso2(r, [16, 30], tipo === 2), pide = tipo === 1 ? 'bien' : 'mal', bien = pide === 'mal' ? k.x : k.m - k.x;
        return {
          enunciado: `${enun2(k)} ¿Cuántas respondió ${pide === 'mal' ? 'mal' : 'bien'}?`,
          datos: [valor2(k.p, k.q)].concat(k.b ? [D_BL] : []),
          dibujo: hoja(`${k.n} preguntas y ${f0(k.P)} puntos`, '?'.repeat(k.m) + 'b'.repeat(k.b), notaPQ(k.p, k.q)),
          pasos: [
            { tipo: 'pide', texto: `Piden cuántas preguntas respondió ${pide === 'mal' ? 'mal' : 'bien'}.` },
            { tipo: 'datos', texto: k.b ? `Respondió ${k.n} − ${k.b} = ${k.m}, porque las ${k.b} en blanco no cuentan. Sacó ${f0(k.P)} puntos.` : `Respondió las ${k.n} y sacó ${f0(k.P)} puntos.` },
            { tipo: 'regla', texto: `Supongo las ${k.m} bien: ${k.m} × ${k.p} = ${f0(k.p * k.m)} puntos. Cada correcta que pasa a incorrecta pierde ${k.p} y además quita ${k.q}: ${k.p + k.q} menos.` },
            { tipo: 'cuentas', texto: `Faltan ${f0(k.p * k.m)} − ${f0(k.P)} = ${f0(k.falta)} puntos; los divido entre lo que cuesta cada error.`, ecuacion: pide === 'mal' ? ec2(k) : ec2(k).concat([SEP, `${k.m} − ${k.x} = `, F(bien)]) },
            { tipo: 'sentido', texto: `Compruebo: ${k.m - k.x} × ${k.p} − ${k.x} × ${k.q} = ${f0(k.p * (k.m - k.x))} − ${f0(k.q * k.x)} = ${f0(k.P)} puntos. Cuadra.` },
          ],
          respuesta: [F(`${bien} ${pide === 'mal' ? 'incorrectas' : 'correctas'}`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 las incorrectas · 1 las correctas · 2 con preguntas en blanco (nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: 'Supón todas bien y cuenta lo que cuesta cada error.',
      generar(s) {
        const r = azar(s), tipo = s % 3, pide = tipo === 1 ? 'bien' : 'mal';
        const { c: k, ops } = conOpciones(() => caso2(r, [32, 60], tipo === 2), q => opciones2(q, pide));
        const bien = pide === 'mal' ? k.x : k.m - k.x;
        return {
          pregunta: `${enun2(k)} ¿Cuántas respondió ${pide}?`,
          datos: [valor2(k.p, k.q)].concat(k.b ? [D_BL] : []),
          dibujo: hoja(`${k.n} preguntas y ${f0(k.P)} puntos`, '?'.repeat(k.m) + 'b'.repeat(k.b), notaPQ(k.p, k.q)),
          opciones: ops,
          solucion: { texto: `Con las ${k.m} respondidas bien serían ${f0(k.p * k.m)}; faltan ${f0(k.falta)} y cada error cuesta ${k.p} + ${k.q}.`, ecuacion: pide === 'mal' ? ec2(k) : ec2(k).concat([SEP, `${k.m} − ${k.x} = `, F(bien)]) },
        };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Cuando el error resta puntos» ----------
  // Comprobados al cargar (in2) y aparte en scratchpad e11/aritmetica/cuentas.py, por fuerza bruta:
  // 1 → 2 · 2 → 60 · 3 → 7 · 4 → 3 · 5 → 8 · 6 → 40 · 7 → 8 · 8 → 5 · 9 → no cuadra (4,6) · 10 → 7 ·
  // 11 → 10 (C) · 12 → 20 (A) · 13 → 22 (E) · 14 → 10 (B) · 15 → 12 (D).
  const in2 = (m, P, p, q) => (p * m - P) / (p + q);
  if (in2(10, 30, 4, 1) !== 2 || 16 * 4 - 4 !== 60 || 5 + 2 !== 7 || in2(25, 85, 4, 1) !== 3 || in2(40, 88, 3, 1) !== 8
    || 50 - in2(50, 150, 4, 1) !== 40 || in2(35, 100, 4, 1) !== 8 || in2(30, 1425, 60, 15) !== 5 || in2(20, 57, 4, 1) !== 4.6
    || in2(30, 101, 5, 2) !== 7 || in2(50, 150, 4, 1) !== 10 || in2(80, 280, 5, 1) !== 20 || 26 - in2(26, 1060, 50, 10) !== 22
    || 50 - 32 - (32 * 4 - 120) !== 10 || 60 / 5 !== 12) throw new Error('ejemplos de la idea 2');
  const EJEMPLOS_PU = [
    ejemplo({ nivel: 1, titulo: 'Diez preguntas', caso: '10|0|4|1|30',
      enunciado: 'En una práctica de 10 preguntas, cada correcta suma 4 puntos y cada incorrecta quita 1. Luis respondió todas y sacó 30 puntos. ¿Cuántas respondió mal?',
      datos: [valor2(4, 1)], figura: hoja('10 preguntas y 30 puntos', '?'.repeat(10), notaPQ(4, 1)),
      solucion: [{ texto: 'Las 10 bien darían 40 puntos; faltan 10, y cada error cuesta 4 + 1 = 5.', ecuacion: [X, ' = ', fr(['10 × ', O('4'), ' − 30'], [O('4'), ' + ', I('1')]), ' = ', F('2')] }],
      respuesta: [F('2 incorrectas')] }),
    ejemplo({ nivel: 1, titulo: 'Calcular el puntaje', caso: 'adelante|20|16',
      enunciado: 'En un simulacro de 20 preguntas, cada correcta suma 4 puntos y cada incorrecta quita 1. Rosa tuvo 16 correctas y 4 incorrectas. ¿Cuántos puntos sacó?',
      datos: [valor2(4, 1)], figura: hoja('Simulacro de 20 preguntas', marcas(20, 4), notaPQ(4, 1)),
      solucion: [{ texto: 'Las correctas suman y las incorrectas restan.', ecuacion: ['16 × ', O('4'), ' − 4 × ', I('1'), ' = 64 − 4 = ', F('60')] }],
      respuesta: [F('60 puntos')] }),
    ejemplo({ nivel: 1, titulo: 'Lo que cuesta un error', caso: 'cuesta|5|2',
      enunciado: 'En un concurso, cada correcta suma 5 puntos y cada incorrecta quita 2. Si una respuesta que estaba bien se cambia por una mala, ¿cuánto baja el puntaje?',
      datos: [valor2(5, 2)], figura: hoja('Una respuesta cambia', 'cx', notaPQ(5, 2)),
      solucion: [{ texto: 'Deja de sumar los 5 de la correcta y además quita 2.', ecuacion: [O('5'), ' + ', I('2'), ' = ', F('7')] }],
      respuesta: [F('7 puntos')] }),
    ejemplo({ nivel: 1, titulo: 'Veinticinco preguntas', caso: '25|0|4|1|85',
      enunciado: 'En un simulacro de 25 preguntas, cada correcta suma 4 puntos y cada incorrecta quita 1. Pedro respondió todas y sacó 85 puntos. ¿Cuántas respondió mal?',
      datos: [valor2(4, 1)], figura: hoja('25 preguntas y 85 puntos', '?'.repeat(25), notaPQ(4, 1)),
      solucion: [{ texto: 'Las 25 bien darían 100; faltan 15, y cada error cuesta 5.', ecuacion: [X, ' = ', fr(['25 × ', O('4'), ' − 85'], [O('4'), ' + ', I('1')]), ' = ', F('3')] }],
      respuesta: [F('3 incorrectas')] }),
    ejemplo({ nivel: 1, titulo: 'Tres puntos por acierto', caso: '40|0|3|1|88',
      enunciado: 'En un examen de 40 preguntas, cada correcta suma 3 puntos y cada incorrecta quita 1. Carla respondió todas y sacó 88. ¿Cuántas respondió mal?',
      datos: [valor2(3, 1)], figura: hoja('40 preguntas y 88 puntos', '?'.repeat(40), notaPQ(3, 1)),
      solucion: [{ texto: 'Las 40 bien darían 120; faltan 32, y cada error cuesta 3 + 1 = 4.', ecuacion: [X, ' = ', fr(['40 × ', O('3'), ' − 88'], [O('3'), ' + ', I('1')]), ' = ', F('8')] }],
      respuesta: [F('8 incorrectas')] }),
    ejemplo({ nivel: 2, titulo: 'Las correctas', caso: 'bien|50|0|4|1|150',
      enunciado: 'En un examen de 50 preguntas, cada correcta suma 4 puntos y cada incorrecta quita 1. Jorge respondió todas y sacó 150 puntos. ¿Cuántas respondió bien?',
      datos: [valor2(4, 1)], figura: hoja('50 preguntas y 150 puntos', '?'.repeat(50), notaPQ(4, 1)),
      solucion: [{ texto: 'Primero las incorrectas: las 50 bien darían 200 y faltan 50.', ecuacion: [X, ' = ', fr(['50 × ', O('4'), ' − 150'], [O('4'), ' + ', I('1')]), ' = 10'] },
        { texto: 'Las correctas son las demás.', ecuacion: ['50 − 10 = ', F('40')] }],
      respuesta: [F('40 correctas')] }),
    ejemplo({ nivel: 2, titulo: 'Con preguntas en blanco', caso: '40|5|4|1|100',
      enunciado: 'Un simulacro tiene 40 preguntas; cada correcta suma 4 puntos y cada incorrecta quita 1. Mía dejó 5 en blanco, respondió las demás y sacó 100 puntos. ¿Cuántas respondió mal?',
      datos: [valor2(4, 1), D_BL], figura: hoja('40 preguntas y 100 puntos', '?'.repeat(35) + 'b'.repeat(5), notaPQ(4, 1)),
      solucion: [{ texto: 'Las en blanco no cuentan: respondió 40 − 5 = 35.', ecuacion: [N, ' = 35'] },
        { texto: 'Las 35 bien darían 140; faltan 40, y cada error cuesta 5.', ecuacion: [X, ' = ', fr(['35 × ', O('4'), ' − 100'], [O('4'), ' + ', I('1')]), ' = ', F('8')] }],
      respuesta: [F('8 incorrectas')] }),
    ejemplo({ nivel: 2, titulo: 'El jornal con multa', caso: 'jornal|30|60|15|1425',
      enunciado: 'En un mes de 30 días, un obrero gana S/ 60 por cada día que trabaja y le quitan S/ 15 por cada día que falta. Recibió S/ 1425. ¿Cuántos días faltó?',
      datos: ['Gana S/ 60 por día trabajado; le quitan S/ 15 por día que falta.'],
      figura: fig({ escena: 'corral', meta: '30 días y S/ 1425', muestras: [{ icono: 'boleto', t: 'trabaja: +S/ 60', papel: 'dato' }, { icono: 'boleto', t: 'falta: −S/ 15', papel: 'factor' }], nota: '¿Cuántos días faltó?' }),
      solucion: [{ texto: 'Si trabajara los 30 días recibiría S/ 1800; faltan S/ 375.', ecuacion: ['30 × ', O('60'), ' − 1425 = 375'] },
        { texto: 'Cada día que falta pierde los 60 y además le quitan 15: 75 menos.', ecuacion: [X, ' = 375 ÷ (', O('60'), ' + ', I('15'), ') = ', F('5')] }],
      respuesta: [F('5 días')] }),
    ejemplo({ nivel: 2, titulo: 'Un puntaje que no cuadra', caso: '20|0|4|1|57',
      enunciado: 'En un simulacro de 20 preguntas, cada correcta suma 4 puntos y cada incorrecta quita 1. Dicen que Teo respondió todas y sacó 57. ¿Puede ser?',
      datos: [valor2(4, 1)], figura: hoja('20 preguntas y 57 puntos', '?'.repeat(20), notaPQ(4, 1)),
      solucion: [{ texto: 'Las 20 bien darían 80; faltarían 23, y cada error cuesta 5.', ecuacion: [X, ' = ', fr(['20 × ', O('4'), ' − 57'], [O('4'), ' + ', I('1')]), ' = 4,6'] },
        { texto: 'No hay 4,6 preguntas: con 20 respondidas, el puntaje es 80 menos un múltiplo de 5.' }],
      respuesta: [F('No: 57 puntos es imposible')] }),
    ejemplo({ nivel: 2, titulo: 'El concurso de matemática', caso: '30|0|5|2|101',
      enunciado: 'En un concurso de 30 preguntas, cada correcta suma 5 puntos y cada incorrecta quita 2. Eva respondió todas y sacó 101 puntos. ¿Cuántas respondió mal?',
      datos: [valor2(5, 2)], figura: hoja('30 preguntas y 101 puntos', '?'.repeat(30), notaPQ(5, 2)),
      solucion: [{ texto: 'Las 30 bien darían 150; faltan 49, y cada error cuesta 5 + 2 = 7.', ecuacion: [X, ' = ', fr(['30 × ', O('5'), ' − 101'], [O('5'), ' + ', I('2')]), ' = ', F('7')] }],
      respuesta: [F('7 incorrectas')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, A, E, B, D.
    ejemplo({ nivel: 3, titulo: 'Diez en blanco', caso: '60|10|4|1|150',
      enunciado: 'Un simulacro tiene 60 preguntas; cada correcta suma 4 puntos y cada incorrecta quita 1. Ana dejó 10 en blanco, respondió las demás y sacó 150 puntos. ¿Cuántas respondió mal?',
      datos: [valor2(4, 1), D_BL], figura: hoja('60 preguntas y 150 puntos', '?'.repeat(50) + 'b'.repeat(10), notaPQ(4, 1)),
      alternativas: ['18', '40', '10', '20', '50'], correcta: '10',
      solucion: [{ texto: 'Respondió 60 − 10 = 50. Las 50 bien darían 200; faltan 50.', ecuacion: ['50 × ', O('4'), ' − 150 = 50'] },
        { texto: 'Cada error cuesta 4 + 1 = 5 puntos.', ecuacion: [X, ' = 50 ÷ (', O('4'), ' + ', I('1'), ') = ', F('10')] }],
      explica: '**A** toma N = 60 y cuenta las en blanco como respondidas; **B** da las correctas; **D** suma las 10 en blanco a las incorrectas, y **E** da los puntos que faltan.',
      respuesta: [{ negrita: 'C' }, ', ', F('10 incorrectas')] }),
    ejemplo({ nivel: 3, titulo: 'Ochenta preguntas', caso: '80|0|5|1|280',
      enunciado: 'Un examen tiene 80 preguntas; cada correcta suma 5 puntos y cada incorrecta quita 1. Raúl respondió todas y sacó 280 puntos. ¿Cuántas respondió mal?',
      datos: [valor2(5, 1)], figura: hoja('80 preguntas y 280 puntos', '?'.repeat(80), notaPQ(5, 1)),
      alternativas: ['20', '24', '30', '60', '120'], correcta: '20',
      solucion: [{ texto: 'Las 80 bien darían 400; faltan 120.', ecuacion: ['80 × ', O('5'), ' − 280 = 120'] },
        { texto: 'Cada error pierde 5 y quita 1: cuesta 6.', ecuacion: [X, ' = 120 ÷ (', O('5'), ' + ', I('1'), ') = ', F('20')] }],
      explica: '**B** divide entre 5, sin lo que quita el error; **C** divide entre 5 − 1 = 4; **D** da las correctas, y **E** da los puntos que faltan.',
      respuesta: [{ negrita: 'A' }, ', ', F('20 incorrectas')] }),
    ejemplo({ nivel: 3, titulo: 'Los días trabajados', caso: 'jornal|26|50|10|1060',
      enunciado: 'En 26 días, una ayudante gana S/ 50 por cada día que trabaja y le quitan S/ 10 por cada día que falta. Recibió S/ 1060. ¿Cuántos días trabajó?',
      datos: ['Gana S/ 50 por día trabajado; le quitan S/ 10 por día que falta.'],
      figura: fig({ escena: 'corral', meta: '26 días y S/ 1060', muestras: [{ icono: 'boleto', t: 'trabaja: +S/ 50', papel: 'dato' }, { icono: 'boleto', t: 'falta: −S/ 10', papel: 'factor' }], nota: '¿Cuántos días trabajó?' }),
      alternativas: ['4', '24', '6', '26', '22'], correcta: '22',
      solucion: [{ texto: 'Los 26 días trabajados darían S/ 1300; faltan S/ 240, y cada falta cuesta 50 + 10 = 60.', ecuacion: [X, ' = ', fr(['26 × ', O('50'), ' − 1060'], [O('50'), ' + ', I('10')]), ' = 4'] },
        { texto: 'Faltó 4 días; trabajó los demás.', ecuacion: ['26 − 4 = ', F('22')] }],
      explica: '**A** da los días que faltó; **B** divide 240 solo entre lo que le quitan; **C** divide entre 50 − 10, y **D** supone que trabajó todo el mes.',
      respuesta: [{ negrita: 'E' }, ', ', F('22 días')] }),
    ejemplo({ nivel: 3, titulo: 'Las que dejó en blanco', caso: 'blancos|50|32|120',
      enunciado: 'Un examen tiene 50 preguntas; cada correcta suma 4 puntos y cada incorrecta quita 1. Lucía tuvo 32 correctas y sacó 120 puntos. ¿Cuántas dejó en blanco?',
      datos: [valor2(4, 1), D_BL], figura: hoja('50 preguntas y 120 puntos', '?'.repeat(50), notaPQ(4, 1)),
      alternativas: ['8', '10', '18', '30', '40'], correcta: '10',
      solucion: [{ texto: 'Las 32 correctas suman 128; si sacó 120, las incorrectas le quitaron 8, una por punto.', ecuacion: ['32 × ', O('4'), ' − 120 = 8'] },
        { texto: 'Respondió 32 + 8 = 40; las demás quedaron en blanco.', ecuacion: ['50 − 40 = ', F('10')] }],
      explica: '**A** da las incorrectas; **C** resta solo las correctas; **D** divide 120 entre 4, y **E** da las que respondió.',
      respuesta: [{ negrita: 'B' }, ', ', F('10 en blanco')] }),
    ejemplo({ nivel: 3, titulo: 'Sesenta puntos de diferencia', caso: 'dif|25|60',
      enunciado: 'Dos amigos respondieron las 25 preguntas de un simulacro, donde cada correcta suma 4 puntos y cada incorrecta quita 1. Uno sacó 60 puntos más que el otro. ¿Cuántas correctas más tuvo?',
      datos: [valor2(4, 1)], figura: hoja('Dos hojas de 25 preguntas', '?'.repeat(25), notaPQ(4, 1)),
      alternativas: ['60', '15', '20', '12'], correcta: '12',
      solucion: [{ texto: 'Los dos respondieron las mismas 25: cada correcta de más es una incorrecta de menos, y eso vale 4 + 1 = 5 puntos.', ecuacion: ['60 ÷ (', O('4'), ' + ', I('1'), ') = ', F('12')] }],
      explica: '**A** toma cada punto como una pregunta; **B** divide entre 4, sin lo que quita el error, y **C** divide entre 4 − 1 = 3.',
      respuesta: [{ negrita: 'D' }, ', ', F('12 correctas más')] }),
  ];
  puntaje.ejemplos = EJEMPLOS_PU;
  juntar('puntaje', EJEMPLOS_PU, ['30|0|4|1|60', '20|0|4|1|55']);

  // ====================================================================================================================
  // ---------- Idea 3: deshacer desde el final ----------
  // Objeto de la primera pantalla: el monedero de Rosa, momento por momento (arit-razona, escena «cadena»). Cambia: con
  // cuánto empieza. · Permanece: lo que pasa en el día (× 2, − 7, × 2, − 10). · Progresa: lo que tiene después de cada
  // paso. · Se reserva: ir del final al inicio (Predice). · Debe verse: cada paso trabaja sobre lo que dejó el anterior.
  const J3_OPS = [['×', 2], ['−', 7], ['×', 2], ['−', 10]], J3_META = 20;
  const INV = { '×': '÷', '÷': '×', '+': '−', '−': '+' };
  const hacer = (v, [op, k]) => (op === '×' ? v * k : op === '÷' ? v / k : op === '+' ? v + k : v - k);
  const correr = (x, ops) => ops.reduce((v, o) => hacer(v, o), x);
  const deshacer = (F_, ops) => ops.slice().reverse().reduce((v, [op, k]) => hacer(v, [INV[op], k]), F_);
  const pasos3 = (x, ops) => ops.reduce((vs, o) => vs.concat([hacer(vs[vs.length - 1], o)]), [x]);
  const opTxt = ([op, k]) => `${op} ${k}`;
  const sol = v => `S/ ${f0(v)}`;
  const monedero = (meta, valores, ops, o = {}) => fig(Object.assign({ escena: 'cadena', meta, valores, ops }, o));
  const D_INV = 'Lo contrario de sumar es restar, y lo contrario de multiplicar es dividir.';
  const D_TANTO = '«Otro tanto» es lo mismo que ya tenía: lo que tenía pasa a ser el doble.';
  const D_DOBLE = 'Si le dan el doble de lo que tiene, a lo que tenía se suma el doble: queda el triple.';
  const D_X3 = 'x: lo que había (o el número que se pensó) al inicio.';
  // Frases de cada paso, en dinero y en «piensa un número».
  const fraseDinero = ([op, k]) => (op === '×' ? (k === 2 ? 'le dieron otro tanto' : 'le dieron el doble de lo que tenía') : op === '+' ? `recibió S/ ${k}` : `gastó S/ ${k}`);
  const frasePiensa = ([op, k]) => (op === '×' ? `lo multiplico por ${k}` : op === '÷' ? `lo divido entre ${k}` : op === '+' ? `le sumo ${k}` : `le resto ${k}`);
  const juntarFrases = fs => (fs.length === 1 ? fs[0] : `${fs.slice(0, -1).join(', ')} y ${fs[fs.length - 1]}`);
  const enun3 = k => (k.tipo === 'piensa'
    ? `Pienso un número, ${juntarFrases(k.ops.map(frasePiensa))}, y obtengo ${k.F}. ¿Qué número pensé?`
    : `Rosa tenía algo de dinero: ${juntarFrases(k.ops.map(fraseDinero))}. Al final le quedaron S/ ${k.F}. ¿Cuánto tenía al inicio?`);
  const datos3 = k => [D_X3, D_INV].concat(k.tipo === 'piensa' ? [] : k.ops.some(o => o[0] === '×' && o[1] === 3) ? [D_TANTO, D_DOBLE] : [D_TANTO]);
  // Un caso: x al inicio, ops, F al final; todo entero y positivo en cada paso.
  function caso3(r, tipo, nOps, idea = 'regresivo') {
    for (let i = 0; i < 800; i++) {
      const ops = [];
      for (let j = 0; j < nOps; j++) {
        if (tipo === 'piensa') ops.push(r.elegir([['×', r.ent(2, 5)], ['÷', r.ent(2, 4)], ['+', r.ent(2, 15)], ['−', r.ent(2, 12)]]));
        else ops.push(r.elegir([['×', 2], ['+', r.ent(2, 8) * 5], ['−', r.ent(2, 15)], ...(tipo === 'doble' ? [['×', 3]] : [])]));
      }
      if (tipo === 'doble' && !ops.some(o => o[0] === '×' && o[1] === 3)) ops[r.ent(0, nOps - 1)] = ['×', 3];
      if (!ops.some(o => o[0] === '×' || o[0] === '÷') || !ops.some(o => o[0] === '+' || o[0] === '−')) continue;
      const x = r.ent(4, 30), vs = pasos3(x, ops);
      if (vs.some(v => !entero(v) || v <= 0) || vs[vs.length - 1] > 400) continue;
      const F_ = vs[vs.length - 1];
      if (usado(idea, `${tipo}|${ops.map(opTxt).join(',')}|${F_}`)) continue;
      return { tipo, ops, x, F: F_, vs };
    }
    throw new Error('caso3');
  }
  function opciones3(k) {
    const { ops, F: F_, x } = k, rev = ops.slice().reverse();
    const ord = ops.reduce((v, [op, n]) => hacer(v, [INV[op], n]), F_);
    const sign = rev.reduce((v, o) => hacer(v, o), F_);
    const invop = rev.reduce((v, [op, n]) => hacer(v, [op === '+' || op === '−' ? INV[op] : op, n]), F_);
    const uno = hacer(F_, [INV[ops[ops.length - 1][0]], ops[ops.length - 1][1]]);
    const doble = ops.some(o => o[0] === '×' && o[1] === 3) ? deshacer(F_, ops.map(o => (o[0] === '×' && o[1] === 3 ? ['×', 2] : o))) : NaN;
    const fmt = v => (k.tipo === 'piensa' ? f0(v) : sol(v));
    return opciones(x, [
      { id: 'doble', valor: doble, error: 'RN-DOBLE', siFuera: 'Deshacer de atrás hacia adelante está bien. Pero «el doble de lo que tenía» se suma a lo que tenía: queda el triple, y se deshace dividiendo entre 3.' },
      { id: 'ord', valor: ord, error: 'RN-ORD', siFuera: 'Usar las operaciones contrarias está bien, pero en el orden de la historia. Hay que empezar por el último paso, porque ese actuó sobre lo que dejaron los demás.' },
      { id: 'sign', valor: sign, error: 'RN-SIGN', siFuera: 'Ir del último paso al primero está bien, pero cada paso se deshace con su contraria: lo que se restó se suma y lo que se multiplicó se divide.' },
      { id: 'invop', valor: invop, error: 'RN-INVOP', siFuera: 'Sumar lo que se restó está bien, pero una multiplicación se deshace dividiendo, no multiplicando otra vez.' },
      { id: 'uno', valor: uno, error: 'RN-UNPASO', siFuera: `Deshacer el último paso está bien: antes de él había ${fmt(uno)}. Falta deshacer los pasos anteriores, hasta el inicio.` },
    ], fmt);
  }
  // La cadena del planteamiento: el inicio con «?», los pasos del medio en blanco y el final como dato.
  const cadena3 = k => monedero(k.tipo === 'piensa' ? 'El número pensado' : 'El monedero de Rosa', ['?'].concat(k.ops.slice(0, -1).map(() => ' '), [{ t: k.tipo === 'piensa' ? f0(k.F) : sol(k.F), papel: 'dato' }]), k.ops.map(opTxt));
  const cadena3sol = k => { const vs = deshacerPasos(k); return monedero(k.tipo === 'piensa' ? 'Del final al inicio' : 'El monedero, de abajo arriba', vs.map((v, i) => (i === 0 ? { t: k.tipo === 'piensa' ? f0(v) : sol(v), papel: 'seguro' } : i === vs.length - 1 ? { t: k.tipo === 'piensa' ? f0(v) : sol(v), papel: 'dato' } : (k.tipo === 'piensa' ? f0(v) : sol(v)))), k.ops.map(opTxt), { vuelta: k.ops.map(o => `${INV[o[0]]} ${o[1]}`) }); };
  const deshacerPasos = k => pasos3(k.x, k.ops);
  const ec3 = k => { const rev = k.ops.slice().reverse(); let e = [O(f0(k.F))]; for (const [op, n] of rev) e = (op === '×' || op === '÷') && e.length > 1 ? ['('].concat(e, [') ', INV[op], ' ', I(n)]) : e.concat([` ${INV[op]} `, I(n)]); return [X, ' = '].concat(e, [' = ', F(k.tipo === 'piensa' ? f0(k.x) : sol(k.x))]); };
  const regresivo = {
    id: 'regresivo',
    titulo: 'Deshacer desde el final',
    pregunta: '¿Cómo vuelvo al inicio si conozco el final?',
    temas: ['Método regresivo'],
    pieza: PZ,
    aprendizaje: 'Para volver al inicio se empieza por el final y se deshace cada paso con su operación contraria, del último al primero.',
    actividad: 'Elegir con cuánto empieza Rosa y seguir su monedero durante el día.',
    // Lee: el monedero, «otro tanto», qué mirar. No dice cómo se vuelve (Predice y Mira).
    lee: {
      tarjetas: [
        { titulo: 'El monedero de Rosa', texto: 'Rosa anota lo que pasa con su monedero durante el día: su mamá le da otro tanto de lo que tiene, compra un cuaderno de S/ 7, su abuela le da otro tanto y paga S/ 10 de pasajes.',
          pieza: PZ, dibujo: monedero('El monedero de Rosa', ['?', ' ', ' ', ' ', '?'], J3_OPS.map(opTxt)) },
        { titulo: 'Otro tanto', texto: '«Le dan otro tanto» quiere decir que le dan lo mismo que ya tiene. Si tenía S/ 9, le dan S/ 9 y ahora tiene S/ 18: lo que tenía se multiplica por 2.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige con cuánto empieza Rosa y sigue el monedero de arriba abajo. Mira cuánto tiene después de cada paso y con cuánto termina.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Rosa recibe otro tanto, compra un cuaderno, recibe otro tanto y paga pasajes. Elige con cuánto empieza.',
      mision: {
        texto: 'Haz que al final del día le queden S/\u00a020.',
        logrado: v => correr(v.x, J3_OPS) === J3_META,
        bien: ['Listo: termina con S/ 20. ¿Qué harías para volver desde el final al inicio?'],
      },
      voz: 'Cada paso trabaja con lo que dejó el anterior.',
      leyenda: [
        { s: '× 2', t: 'le dan otro tanto de lo que tiene' },
        { s: '− 7', t: 'paga un cuaderno' },
        { s: '− 10', t: 'paga sus pasajes' },
      ],
      controles: [{ id: 'x', etiqueta: 'Empieza con S/', color: 'c-o', min: 8, max: 16, paso: 1, inicio: 9, unidad: '', decimales: 0 }],
      dibujo: v => ({ datos: { escena: 'cadena', meta: 'El monedero de Rosa', valores: pasos3(v.x, J3_OPS).map((y, i, vs) => (i === vs.length - 1 ? { t: sol(y), papel: 'dato' } : sol(y))), ops: J3_OPS.map(opTxt) }, estado: {} }),
      lectura: v => [`Empieza con S/ ${v.x} y termina con `, O(sol(correr(v.x, J3_OPS)))],
      minimo: 3,
    },
    predice: {
      pregunta: 'Otro día, a lo que tenía Rosa su papá le dio otro tanto. Después pagó S/ 6 y le quedaron S/ 20. ¿Cuánto tenía al inicio?',
      datos: ['«Otro tanto» es lo mismo que ya tenía.'],
      voz: 'Piensa por dónde conviene empezar.',
      opciones: [
        { id: 'c', texto: 'S/ 13', correcta: true },
        { id: 'sign', texto: 'S/ 7', error: 'RN-SIGN', siFuera: 'Empezar por el final y dividir entre 2 está bien. Pero los S/ 6 que pagó hay que devolverlos, no quitarlos otra vez: antes de pagar tenía 20 + 6.' },
        { id: 'ord', texto: 'S/ 16', error: 'RN-ORD', siFuera: 'Usar lo contrario de cada paso está bien, pero en orden inverso: primero se devuelven los S/ 6, porque pagar fue lo último que pasó.' },
        { id: 'invop', texto: 'S/ 52', error: 'RN-INVOP', siFuera: 'Devolver los S/ 6 está bien: antes de pagar tenía S/ 26. Pero ese era el doble de lo inicial, así que se divide entre 2, no se multiplica.' },
      ],
      dibujo: monedero('Otro día', ['?', ' ', { t: 'S/ 20', papel: 'dato' }], ['× 2', '− 6']),
      revelar: monedero('Otro día', [{ t: 'S/ 13', papel: 'seguro' }, 'S/ 26', { t: 'S/ 20', papel: 'dato' }], ['× 2', '− 6'], { vuelta: ['÷ 2', '+ 6'] }),
      coincide: 'Coincide: con S/ 13, le dan otros S/ 13 y tiene S/ 26; paga S/ 6 y le quedan S/ 20.',
      noCoincide: 'Revisemos: lo último que pasó fue pagar S/ 6, así que eso se deshace primero.',
    },
    mira: {
      haz: ['Devuelve lo que pagó', 'Quita lo que le dieron', 'Comprueba hacia adelante'],
      pieza: PZ,
      datos: { escena: 'cadena', meta: 'Del final al inicio', valores: [{ t: 'S/ 13', papel: 'seguro', desde: 3 }, { t: 'S/ 26', desde: 2 }, { t: 'S/ 20', papel: 'dato' }], ops: ['× 2', '− 6'], vuelta: ['÷ 2', '+ 6'], desdeVuelta: 1 },
      voz: 'Del final al inicio, un paso a la vez.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Lo único que se sabe es cómo terminó. Llamamos F a lo que tiene al final: S/ 20. Por ahí se empieza.', ecuacion: [Fv, ' = ', O('20')] },
        { estado: { corte: 1 }, texto: 'Lo último fue pagar S/ 6. Para deshacerlo se devuelven: lo que se restó, se suma.', ecuacion: [O('20'), ' + ', I('6'), ' = 26'] },
        { estado: { corte: 2 }, texto: 'Antes de pagar tenía S/ 26, el doble de lo inicial, porque le dieron otro tanto. Lo que se multiplicó, se divide.', ecuacion: ['26 ÷ ', I('2'), ' = ', F('13')] },
        { estado: { corte: 3 }, texto: 'Comprueba hacia adelante: con S/ 13 recibe otros 13 y tiene 26; paga 6 y le quedan 20.', ecuacion: ['13 × ', I('2'), ' − ', I('6'), ' = ', O('20')] },
      ],
    },
    regla: {
      texto: 'Método regresivo: se empieza por lo que se sabe al final, F, y se deshace cada paso con su operación contraria, del último al primero. Lo que se sumó se resta y lo que se restó se suma; lo que se multiplicó se divide y lo que se dividió se multiplica.',
      ecuacion: [X, ' = (', Fv, ' + ', I('6'), ') ÷ ', I('2'), SEP, X, ' = (', O('20'), ' + ', I('6'), ') ÷ ', I('2'), ' = ', F('13')],
      condicion: 'cada paso se puede deshacer de una sola manera: sumar, restar, multiplicar o dividir por un número conocido distinto de 0. «Le dan el doble de lo que tiene» deja el triple: se deshace dividiendo entre 3.',
      voz: 'El último paso es el primero que se deshace.',
      dibujo: monedero('Del final al inicio', [{ t: 'S/ 13', papel: 'seguro' }, 'S/ 26', { t: 'S/ 20', papel: 'dato' }], ['× 2', '− 6'], { vuelta: ['÷ 2', '+ 6'] }),
    },
    // En el mundo: «Deshacer» (Ctrl + Z) en los programas deshace primero la última acción; repetido, va más atrás (ayuda
    // de Microsoft Word, «Deshacer, rehacer o repetir una acción»). Usa la regla de la idea (del último al primero).
    mundo: {
      hecho: 'Deshacer en la computadora borra primero lo último',
      parrafos: [
        'Los programas para escribir guardan una lista de lo que vas haciendo. Cuando aprietas Ctrl + Z, el programa deshace la última acción de esa lista; si lo aprietas otra vez, deshace la anterior, y así sigue hacia atrás.',
        ['Es el método regresivo hecho por una máquina: no basta con quitar las acciones, hay que quitarlas en el orden contrario al que se hicieron. Si escribiste una palabra, la pusiste en negrita y después la pintaste de rojo, se deshace así:',
          { linea: ['rojo  →  negrita  →  palabra'] },
          'Cada vez que aprietas Ctrl + Z, el programa da un paso más atrás en esa lista.'],
      ],
      pregunta: {
        texto: 'Escribiste un título, lo subrayaste y después lo centraste. Aprietas Ctrl + Z dos veces. Con la regla de esta idea, ¿cómo queda el título?',
        opciones: [
          { id: 'c', texto: 'Escrito, sin subrayar y sin centrar', correcta: true },
          { id: 'uno', texto: 'Subrayado, pero sin centrar', error: 'RN-UNPASO', siFuera: 'Quitar primero el centrado está bien: es lo último que hiciste. Pero apretaste dos veces, y la segunda quita el subrayado.' },
          { id: 'ord', texto: 'El título desaparece', error: 'RN-ORD', siFuera: 'Deshacer dos veces está bien, pero Ctrl + Z empieza por lo último, no por lo primero: escribir fue lo primero y es lo último que se deshace.' },
        ],
        porque: 'Ctrl + Z empieza por lo último: el primero quita el centrado y el segundo, el subrayado. Queda el título escrito, sin ningún formato.',
      },
      fuente: 'Microsoft, ayuda de Word: «Deshacer, rehacer o repetir una acción» (Ctrl + Z deshace la última acción; se repite para ir atrás).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['dinero', 'piensa', 'doble'][s % 3];
        const k = caso3(r, tipo, tipo === 'doble' ? 3 : 2 + (s % 2));
        const fmt = v => (tipo === 'piensa' ? f0(v) : sol(v));
        const ult = k.ops[k.ops.length - 1];
        return {
          enunciado: enun3(k),
          datos: datos3(k),
          dibujo: cadena3(k),
          pasos: [
            { tipo: 'pide', texto: tipo === 'piensa' ? 'Piden el número del inicio, el que se pensó.' : 'Piden cuánto tenía Rosa al inicio.' },
            { tipo: 'datos', texto: `Se sabe el final, ${fmt(k.F)}, y los pasos en orden: ${k.ops.map(opTxt).join(', luego ')}.` },
            { tipo: 'regla', texto: `Empiezo por el final y deshago del último paso al primero: el último fue ${opTxt(ult)}, así que lo primero es ${INV[ult[0]]} ${ult[1]}.` },
            { tipo: 'cuentas', texto: `Deshago los pasos uno por uno: ${k.ops.slice().reverse().map(o => `${INV[o[0]]} ${o[1]}`).join(', luego ')}.`, ecuacion: ec3(k), dibujo: cadena3sol(k) },
            { tipo: 'sentido', texto: `Compruebo hacia adelante: con ${fmt(k.x)}, los pasos dan ${k.vs.slice(1).map(fmt).join(', ')}. Termina en ${fmt(k.F)}.` },
          ],
          respuesta: [X, ' = ', F(fmt(k.x))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el monedero (× 2, + y −) · 1 piensa un número (× ÷ + −) · 2 «el doble de lo que
    // tenía» (× 3, nivel examen). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Empieza por el final y deshaz el último paso primero.',
      generar(s) {
        const r = azar(s), tipo = ['dinero', 'piensa', 'doble'][s % 3];
        const { c: k, ops } = conOpciones(() => caso3(r, tipo, tipo === 'doble' ? 3 : 3 + (s % 2)), opciones3);
        const fmt = v => (tipo === 'piensa' ? f0(v) : sol(v));
        return {
          pregunta: enun3(k), datos: datos3(k), dibujo: cadena3(k), opciones: ops,
          solucion: { texto: `Del final al inicio: ${k.ops.slice().reverse().map(o => `${INV[o[0]]} ${o[1]}`).join(', ')}. Queda ${fmt(k.x)}.`, ecuacion: ec3(k), dibujo: cadena3sol(k) },
        };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Deshacer desde el final» ----------
  // Comprobados al cargar (deshacer) y aparte en scratchpad e11/aritmetica/cuentas.py (yendo hacia adelante):
  // 1 → 23 · 2 → 17 · 3 → 9 · 4 → 17 · 5 → 21 · 6 → 17 · 7 → 22 · 8 → 14 · 9 → 15 · 10 → 37 ·
  // 11 → 18 (D) · 12 → 4 (B) · 13 → 16 (E) · 14 → 6 (A) · 15 → 20 (C).
  const E3 = [[[['−', 8]], 15, 23], [[['×', 2]], 34, 17], [[['×', 4]], 36, 9], [[['+', 5], ['−', 12]], 10, 17], [[['÷', 3]], 7, 21],
    [[['×', 2], ['−', 9]], 25, 17], [[['−', 9], ['×', 2]], 26, 22], [[['×', 3], ['−', 6], ['÷', 4]], 9, 14], [[['×', 3]], 45, 15],
    [[['−', 12], ['×', 2], ['−', 20]], 30, 37], [[['×', 2], ['−', 15], ['×', 2], ['−', 30]], 12, 18], [[['×', 5], ['+', 10], ['÷', 3], ['−', 4]], 6, 4],
    [[['×', 3], ['−', 18], ['×', 2]], 60, 16], [[['×', 2], ['−', 8], ['×', 2], ['−', 8]], 0, 6], [[['×', 2], ['−', 20], ['×', 2], ['−', 20], ['×', 2], ['−', 20]], 20, 20]];
  for (const [ops, F_, x] of E3) if (deshacer(F_, ops) !== x || correr(x, ops) !== F_) throw new Error(`ejemplos de la idea 3: ${JSON.stringify(ops)}`);
  const mo = (meta, ops, fin, ini = '?') => monedero(meta, [ini].concat(ops.slice(0, -1).map(() => ' '), [{ t: fin, papel: 'dato' }]), ops);
  const EJEMPLOS_RE = [
    ejemplo({ nivel: 1, titulo: 'Gastó y le quedó', caso: 'dinero|−8|15',
      enunciado: 'Rosa gastó S/ 8 en un almuerzo y le quedaron S/ 15. ¿Cuánto tenía antes?',
      datos: [D_X3, D_INV], figura: mo('El monedero de Rosa', ['− 8'], 'S/ 15'),
      solucion: [{ texto: 'Lo último fue gastar S/ 8: para deshacerlo, se suman.', ecuacion: [X, ' = ', O('15'), ' + ', I('8'), ' = ', F('23')] }],
      respuesta: [X, ' = ', F('S/ 23')] }),
    ejemplo({ nivel: 1, titulo: 'Otro tanto', caso: 'dinero|×2|34',
      enunciado: 'A lo que tenía Rosa, su mamá le dio otro tanto, y ahora tiene S/ 34. ¿Cuánto tenía antes?',
      datos: [D_X3, D_INV, D_TANTO], figura: mo('El monedero de Rosa', ['× 2'], 'S/ 34'),
      solucion: [{ texto: 'Otro tanto duplicó lo que tenía: para deshacerlo, se divide entre 2.', ecuacion: [X, ' = ', O('34'), ' ÷ ', I('2'), ' = ', F('17')] }],
      respuesta: [X, ' = ', F('S/ 17')] }),
    ejemplo({ nivel: 1, titulo: 'Piensa un número', caso: 'piensa|×4|36',
      enunciado: 'Pienso un número, lo multiplico por 4 y obtengo 36. ¿Qué número pensé?',
      datos: [D_X3, D_INV], figura: mo('El número pensado', ['× 4'], '36'),
      solucion: [{ texto: 'Lo contrario de multiplicar por 4 es dividir entre 4.', ecuacion: [X, ' = ', O('36'), ' ÷ ', I('4'), ' = ', F('9')] }],
      respuesta: [X, ' = ', F('9')] }),
    ejemplo({ nivel: 1, titulo: 'Recibió y gastó', caso: 'dinero|+5,−12|10',
      enunciado: 'A Rosa le pagaron S/ 5 por un encargo y después gastó S/ 12. Le quedaron S/ 10. ¿Cuánto tenía al inicio?',
      datos: [D_X3, D_INV], figura: mo('El monedero de Rosa', ['+ 5', '− 12'], 'S/ 10'),
      solucion: [{ texto: 'Del último al primero: se devuelven los S/ 12 y se quitan los S/ 5 que recibió.', ecuacion: [X, ' = ', O('10'), ' + ', I('12'), ' − ', I('5'), ' = ', F('17')] }],
      respuesta: [X, ' = ', F('S/ 17')] }),
    ejemplo({ nivel: 1, titulo: 'Dividir y obtener', caso: 'piensa|÷3|7',
      enunciado: 'Pienso un número, lo divido entre 3 y obtengo 7. ¿Qué número pensé?',
      datos: [D_X3, D_INV], figura: mo('El número pensado', ['÷ 3'], '7'),
      solucion: [{ texto: 'Lo contrario de dividir entre 3 es multiplicar por 3.', ecuacion: [X, ' = ', O('7'), ' × ', I('3'), ' = ', F('21')] }],
      respuesta: [X, ' = ', F('21')] }),
    ejemplo({ nivel: 2, titulo: 'Otro tanto y un pago', caso: 'dinero|×2,−9|25',
      enunciado: 'A lo que tenía Rosa, su mamá le dio otro tanto. Después pagó S/ 9 y le quedaron S/ 25. ¿Cuánto tenía al inicio?',
      datos: [D_X3, D_INV, D_TANTO], figura: mo('El monedero de Rosa', ['× 2', '− 9'], 'S/ 25'),
      solucion: [{ texto: 'Lo último fue pagar: se devuelven los S/ 9.', ecuacion: [O('25'), ' + ', I('9'), ' = 34'] },
        { texto: 'Los S/ 34 eran el doble de lo inicial: se divide entre 2.', ecuacion: [X, ' = 34 ÷ ', I('2'), ' = ', F('17')] }],
      respuesta: [X, ' = ', F('S/ 17')] }),
    ejemplo({ nivel: 2, titulo: 'Primero pagó', caso: 'dinero|−9,×2|26',
      enunciado: 'Rosa pagó S/ 9 y, a lo que le quedó, su mamá le dio otro tanto. Ahora tiene S/ 26. ¿Cuánto tenía al inicio?',
      datos: [D_X3, D_INV, D_TANTO], figura: mo('El monedero de Rosa', ['− 9', '× 2'], 'S/ 26'),
      solucion: [{ texto: 'Ahora lo último fue el otro tanto: primero se divide entre 2.', ecuacion: [O('26'), ' ÷ ', I('2'), ' = 13'] },
        { texto: 'Después se devuelven los S/ 9 que pagó.', ecuacion: [X, ' = 13 + ', I('9'), ' = ', F('22')] }],
      respuesta: [X, ' = ', F('S/ 22')] }),
    ejemplo({ nivel: 2, titulo: 'Tres pasos', caso: 'piensa|×3,−6,÷4|9',
      enunciado: 'Pienso un número, lo multiplico por 3, le resto 6 y lo divido entre 4. Obtengo 9. ¿Qué número pensé?',
      datos: [D_X3, D_INV], figura: mo('El número pensado', ['× 3', '− 6', '÷ 4'], '9'),
      solucion: [{ texto: 'Del último al primero: × 4, luego + 6, luego ÷ 3.', ecuacion: [O('9'), ' × ', I('4'), ' = 36', SEP, '36 + ', I('6'), ' = 42'] },
        { texto: 'Falta deshacer la multiplicación por 3.', ecuacion: [X, ' = 42 ÷ ', I('3'), ' = ', F('14')] }],
      respuesta: [X, ' = ', F('14')] }),
    ejemplo({ nivel: 2, titulo: 'El doble de lo que tenía', caso: 'dinero|×3|45',
      enunciado: 'A Rosa su tío le dio el doble de lo que tenía, y ahora tiene S/ 45. ¿Cuánto tenía antes?',
      datos: [D_X3, D_INV, D_DOBLE], figura: mo('El monedero de Rosa', ['× 3'], 'S/ 45'),
      solucion: [{ texto: 'Tenía x y le dieron 2x: ahora tiene el triple de lo que tenía.', ecuacion: [X, ' + 2', X, ' = 3', X] },
        { texto: 'Lo contrario de multiplicar por 3 es dividir entre 3.', ecuacion: [X, ' = ', O('45'), ' ÷ ', I('3'), ' = ', F('15')] }],
      respuesta: [X, ' = ', F('S/ 15')] }),
    ejemplo({ nivel: 2, titulo: 'Gastar, recibir, gastar', caso: 'dinero|−12,×2,−20|30',
      enunciado: 'Rosa gastó S/ 12; a lo que le quedó, su mamá le dio otro tanto, y después gastó S/ 20. Le quedaron S/ 30. ¿Cuánto tenía al inicio?',
      datos: [D_X3, D_INV, D_TANTO], figura: mo('El monedero de Rosa', ['− 12', '× 2', '− 20'], 'S/ 30'),
      solucion: [{ texto: 'Del último al primero: + 20, luego ÷ 2.', ecuacion: ['(', O('30'), ' + ', I('20'), ') ÷ ', I('2'), ' = 25'] },
        { texto: 'Falta devolver los S/ 12 del primer gasto.', ecuacion: [X, ' = 25 + ', I('12'), ' = ', F('37')] }],
      respuesta: [X, ' = ', F('S/ 37')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: D, B, E, A, C.
    ejemplo({ nivel: 3, titulo: 'Una tarde de compras', caso: 'dinero|×2,−15,×2,−30|12',
      enunciado: 'A lo que tenía Rosa, su mamá le dio otro tanto y ella gastó S/ 15. Luego su abuela le dio otro tanto y gastó S/ 30. Le quedaron S/ 12. ¿Cuánto tenía al inicio?',
      datos: [D_X3, D_INV, D_TANTO], figura: mo('El monedero de Rosa', ['× 2', '− 15', '× 2', '− 30'], 'S/ 12'),
      alternativas: ['S/ 42', 'S/ 198', 'S/ 36', 'S/ 18', 'S/ 21'], correcta: 'S/ 18',
      solucion: [{ texto: 'Del último al primero: + 30 y ÷ 2.', ecuacion: ['(', O('12'), ' + ', I('30'), ') ÷ ', I('2'), ' = 21'] },
        { texto: 'Después + 15 y ÷ 2.', ecuacion: [X, ' = (21 + ', I('15'), ') ÷ ', I('2'), ' = ', F('18')] }],
      explica: '**A** deshace solo el último gasto; **B** devuelve los gastos pero multiplica por 2 en vez de dividir; **C** olvida deshacer el primer «otro tanto», y **E** se detiene a la mitad.',
      respuesta: [{ negrita: 'D' }, ', ', F('S/ 18')] }),
    ejemplo({ nivel: 3, titulo: 'Cuatro pasos con un número', caso: 'piensa|×5,+10,÷3,−4|6',
      enunciado: 'Pienso un número, lo multiplico por 5, le sumo 10, lo divido entre 3 y le resto 4. Obtengo 6. ¿Qué número pensé?',
      datos: [D_X3, D_INV], figura: mo('El número pensado', ['× 5', '+ 10', '÷ 3', '− 4'], '6'),
      alternativas: ['10', '4', '30', '20', '2'], correcta: '4',
      solucion: [{ texto: 'Del último al primero: + 4, luego × 3.', ecuacion: ['(', O('6'), ' + ', I('4'), ') × ', I('3'), ' = 30'] },
        { texto: 'Después − 10, luego ÷ 5.', ecuacion: [X, ' = (30 − ', I('10'), ') ÷ ', I('5'), ' = ', F('4')] }],
      explica: '**A** deshace solo el último paso; **C** se detiene después de deshacer la división; **D** olvida dividir entre 5, y **E** resta 4 en vez de sumarlo y se detiene ahí.',
      respuesta: [{ negrita: 'B' }, ', ', F('4')] }),
    ejemplo({ nivel: 3, titulo: 'El doble y otro tanto', caso: 'dinero|×3,−18,×2|60',
      enunciado: 'A Rosa su tío le dio el doble de lo que tenía. Gastó S/ 18 y, a lo que le quedó, su mamá le dio otro tanto. Ahora tiene S/ 60. ¿Cuánto tenía al inicio?',
      datos: [D_X3, D_INV, D_TANTO, D_DOBLE], figura: mo('El monedero de Rosa', ['× 3', '− 18', '× 2'], 'S/ 60'),
      alternativas: ['S/ 24', 'S/ 30', 'S/ 48', 'S/ 4', 'S/ 16'], correcta: 'S/ 16',
      solucion: [{ texto: 'Del último al primero: ÷ 2, luego + 18.', ecuacion: [O('60'), ' ÷ ', I('2'), ' + ', I('18'), ' = 48'] },
        { texto: '«El doble de lo que tenía» dejó el triple: se divide entre 3.', ecuacion: [X, ' = 48 ÷ ', I('3'), ' = ', F('16')] }],
      explica: '**A** toma «el doble de lo que tenía» como × 2; **B** deshace solo el último paso; **C** no deshace el primero, y **D** resta los S/ 18 otra vez en vez de devolverlos.',
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 16')] }),
    ejemplo({ nivel: 3, titulo: 'Se quedó sin nada', caso: 'dinero|×2,−8,×2,−8|0',
      enunciado: 'Dos veces seguidas, a lo que tenía Rosa le dieron otro tanto y ella pagó S/ 8. Al final se quedó sin nada. ¿Cuánto tenía al inicio?',
      datos: [D_X3, D_INV, D_TANTO], figura: mo('El monedero de Rosa', ['× 2', '− 8', '× 2', '− 8'], 'S/ 0'),
      alternativas: ['S/ 6', 'S/ 4', 'S/ 8', 'S/ 0', 'S/ 12'], correcta: 'S/ 6',
      solucion: [{ texto: 'Del último al primero: + 8 y ÷ 2.', ecuacion: ['(', O('0'), ' + ', I('8'), ') ÷ ', I('2'), ' = 4'] },
        { texto: 'Otra vez + 8 y ÷ 2.', ecuacion: [X, ' = (4 + ', I('8'), ') ÷ ', I('2'), ' = ', F('6')] }],
      explica: '**B** deshace solo la segunda vuelta; **C** toma lo que pagó como lo que tenía; **D** cree que sin nada al final no había nada al inicio, y **E** olvida la última división entre 2.',
      respuesta: [{ negrita: 'A' }, ', ', F('S/ 6')] }),
    ejemplo({ nivel: 3, titulo: 'Tres días iguales', caso: 'dinero|tres|20',
      enunciado: 'Tres días seguidos, a lo que tenía Rosa le dieron otro tanto y ella gastó S/ 20. Al final le quedaron S/ 20. ¿Cuánto tenía al inicio?',
      datos: [D_X3, D_INV, D_TANTO], figura: mo('El monedero de Rosa', ['× 2', '− 20', '× 2', '− 20', '× 2', '− 20'], 'S/ 20'),
      alternativas: ['S/ 60', 'S/ 80', 'S/ 20', 'S/ 10', 'S/ 40'], correcta: 'S/ 20',
      solucion: [{ texto: 'Se deshace un día: + 20 y ÷ 2.', ecuacion: ['(', O('20'), ' + ', I('20'), ') ÷ ', I('2'), ' = 20'] },
        { texto: 'Cada día deshecho vuelve a dar 20: el monto nunca cambió.', ecuacion: [X, ' = ', F('20')] }],
      explica: '**A** suma los tres gastos; **B** deshace solo el último día y multiplica por 2 en vez de dividir; **D** deshace solo el último día y divide entre 2 sin devolver el gasto, y **E** devuelve un gasto y no divide.',
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 20')] }),
  ];
  regresivo.ejemplos = EJEMPLOS_RE;
  juntar('regresivo', EJEMPLOS_RE, ['dinero|×2,−6|20']);

  // ====================================================================================================================
  // ---------- Idea 4: rondas con el total fijo ----------
  // Objeto de la primera pantalla: la tabla de las partidas de canicas de Ana y Beto (arit-razona, escena «rondas»).
  // Cambia: con cuántas empieza Ana (Beto tiene las demás de 24). · Permanece: el orden de las partidas (pierde Ana,
  // después Beto) y el total. · Progresa: lo que tiene cada uno después de cada partida. · Se reserva: ir de la última
  // fila a la primera (Predice). · Debe verse: la columna del total no cambia.
  const NOMBRES = ['Ana', 'Beto', 'Caro'], PAPEL_J = ['dato', 'factor', undefined];
  const J4_TOT = 24;
  // Una partida: el que pierde le da a cada uno de los otros tantas como tiene (los duplica). null si no le alcanza.
  function jugar4(ini, perd) {
    const hist = [ini.slice()];
    let c = ini.slice();
    for (const L of perd) {
      const pago = c.reduce((s, v, j) => (j === L ? s : s + v), 0);
      if (c[L] < pago) return null;
      c = c.map((v, j) => (j === L ? v - pago : 2 * v));
      hist.push(c.slice());
    }
    return hist;
  }
  // Hacia atrás: el que ganó vuelve a la mitad; el que perdió recupera lo pagado (el total menos los demás).
  function atras4(fin, perd, orden = 'bien') {
    let c = fin.slice();
    const lista = orden === 'bien' ? perd.slice().reverse() : perd.slice();
    for (const L of lista) { const tot = c.reduce((s, v) => s + v, 0); c = c.map((v, j) => (j === L ? 0 : v / 2)); c[L] = tot - c.reduce((s, v) => s + v, 0); }
    return c;
  }
  const jug = (n) => NOMBRES.slice(0, n).map((nombre, k) => ({ nombre, papel: PAPEL_J[k] }));
  const celda = (v, k, o = {}) => Object.assign({ t: v === '?' ? '?' : f0(v), papel: PAPEL_J[k] }, o);
  const filaR = (rotulo, vals, total, o = {}) => Object.assign({ rotulo, valores: vals.map((v, k) => celda(v, k)), total: total === undefined ? undefined : String(total) }, o);
  const tabla = (meta, n, filas, nota) => fig({ escena: 'rondas', meta, jugadores: jug(n), filas, nota });
  const rotPierde = L => `Pierde ${NOMBRES[L]}`;
  // La tabla del planteamiento: al inicio «?», las filas intermedias vacías y la última con lo que se sabe.
  const tabla4 = (k, meta = 'Partidas de canicas') => tabla(meta, k.n, [filaR('Al inicio', Array(k.n).fill('?'))].concat(k.perd.map((L, i) => (i === k.perd.length - 1 ? filaR(rotPierde(L), k.fin, undefined) : filaR(rotPierde(L), Array(k.n).fill(' '))))));
  const tabla4sol = k => tabla('De la última fila a la primera', k.n, k.hist.map((c, i) => filaR(i === 0 ? 'Al inicio' : rotPierde(k.perd[i - 1]), c, k.tot)).map((f, i) => (i === 0 ? Object.assign(f, { valores: f.valores.map((v, j) => (j === k.pide ? Object.assign(v, { papel: 'seguro' }) : v)) }) : f)));
  const ec4 = k => [`${NOMBRES[k.pide]}: `].concat(k.hist.map(c => c[k.pide]).reverse().flatMap((v, i, a) => (i === a.length - 1 ? [F(f0(v))] : [f0(v), '  ←  '])));
  const D_REGLA4 = 'En cada partida, el que pierde le da a cada uno de los otros tantas canicas como ese tiene.';
  const D_REGLA2 = 'En cada partida, el que pierde le da al otro tantas canicas como el otro tiene.';
  const regla4 = n => (n === 2 ? D_REGLA2 : D_REGLA4);
  const D_NADIE = 'Ninguna canica entra al juego ni sale de él.';
  const enun4 = k => `${k.n === 2 ? 'Ana y Beto' : 'Ana, Beto y Caro'} juegan ${k.perd.length === 1 ? 'una partida' : `${k.perd.length} partidas`} de canicas. ${k.perd.length === 1 ? 'Pierde' : 'Pierden, en orden,'} ${juntarFrases(k.perd.map(L => NOMBRES[L]))}. Al final ${k.fin.every(v => v === k.fin[0]) ? `cada uno tiene ${k.fin[0]}` : `tienen ${juntarFrases(k.fin.map((v, j) => `${NOMBRES[j]} ${v}`))}`}. ¿Con cuántas empezó ${NOMBRES[k.pide]}?`;
  function caso4(r, n, nRondas, idea = 'rondas') {
    for (let i = 0; i < 2000; i++) {
      const perd = [];
      for (let j = 0; j < nRondas; j++) { let L; do { L = r.ent(0, n - 1); } while (j > 0 && L === perd[j - 1]); perd.push(L); }
      const iguales = r.ent(0, 1) === 0, base = 2 ** nRondas;
      const fin = Array.from({ length: n }, () => (iguales ? 0 : base * r.ent(1, n === 2 ? 6 : 4)));
      if (iguales) fin.fill(base * r.ent(1, n === 2 ? 5 : 3) * (n === 2 ? 2 : 1));
      const ini = atras4(fin, perd);
      if (ini.some(v => !entero(v) || v <= 0)) continue;
      const hist = jugar4(ini, perd);
      if (!hist || hist.some(c => c.some(v => v <= 0))) continue;
      const pide = r.ent(0, n - 1), tot = fin.reduce((s, v) => s + v, 0);
      if (usado(idea, `${n}|${perd.join('')}|${fin.join(',')}`)) continue;
      return { n, perd, fin, ini, hist, pide, tot };
    }
    throw new Error('caso4');
  }
  function opciones4(k) {
    const { pide, ini, fin, hist, perd } = k;
    const otro = ini.find((v, j) => j !== pide && v !== ini[pide]);
    const ord = atras4(fin, perd, 'orden')[pide];
    return opciones(ini[pide], [
      { id: 'cons', valor: fin[pide], error: 'RN-CONS', siFuera: `Es cierto que el total no cambia. Pero lo de cada jugador sí: el que gana duplica y el que pierde paga. ${NOMBRES[pide]} no empezó con lo mismo que terminó.` },
      { id: 'uno', valor: hist[hist.length - 2][pide], error: 'RN-UNPASO', siFuera: `Deshacer la última partida está bien: antes de ella, ${NOMBRES[pide]} tenía ${f0(hist[hist.length - 2][pide])}. Faltan las partidas anteriores, hasta el inicio.` },
      { id: 'ord', valor: ord, error: 'RN-ORD', siFuera: 'Duplicar y pagar se deshacen bien, pero en el orden de la historia. Se empieza por la última partida, porque los números del final salen de ella.' },
      { id: 'otro', valor: otro, error: 'RN-OTRO', siFuera: `La cuenta hacia atrás está bien, y ${f0(otro)} sale de ella. Pero ese es el inicio de otro jugador; la pregunta es por ${NOMBRES[pide]}.` },
    ], v => `${f0(v)} ${v === 1 ? 'canica' : 'canicas'}`);
  }
  // El juego: Ana empieza con a (de 13 a 18) y Beto con el resto de 24; pierde Ana y después Beto.
  const hist4 = a => jugar4([a, J4_TOT - a], [0, 1]);
  const rondas = {
    id: 'rondas',
    titulo: 'Rondas con el total fijo',
    pregunta: '¿Qué tenía cada uno antes de las rondas?',
    temas: ['Juegos con el total fijo'],
    pieza: PZ,
    aprendizaje: 'Si nadie trae ni se lleva nada, el total no cambia; hacia atrás, quien ganó vuelve a la mitad y quien perdió recupera lo pagado.',
    actividad: 'Elegir con cuántas canicas empieza Ana y seguir dos partidas en la tabla.',
    // Lee: la regla del juego, la tabla. No dice que el total no cambia ni cómo se vuelve (Juega, Predice y Mira).
    lee: {
      tarjetas: [
        { titulo: 'Partidas de canicas', texto: 'Ana y Beto juegan canicas con una regla: en cada partida, el que pierde le da al otro tantas canicas como el otro tiene en ese momento. Así, el que gana duplica las suyas.',
          pieza: PZ, dibujo: tabla('Partidas de canicas', 2, [filaR('Al inicio', ['?', '?']), filaR('Pierde Ana', [' ', ' ']), filaR('Pierde Beto', [' ', ' '])]) },
        { titulo: 'La tabla', texto: 'Cada fila de la tabla es un momento del juego: al inicio y después de cada partida. Cada columna es un jugador, y la última columna suma las canicas de los dos.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige con cuántas canicas empieza Ana; Beto tiene las demás de las 24. Primero pierde Ana y después Beto. Mira cada fila y la columna de la suma.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Ana y Beto tienen 24 canicas entre los dos. Pierde Ana y después pierde Beto. Elige con cuántas empieza Ana.',
      mision: {
        texto: 'Haz que al final los dos tengan 12 canicas.',
        logrado: v => { const h = hist4(v.a); return !!h && h[2][0] === 12 && h[2][1] === 12; },
        bien: ['Listo: 12 y 12. Mira la columna de la suma: ¿cambió en alguna fila?'],
      },
      voz: 'Mira la última columna en cada fila.',
      leyenda: [
        { s: 'Ana', t: 'sus canicas, en naranja' },
        { s: 'Beto', t: 'sus canicas, en turquesa' },
        { s: 'Total', t: 'las canicas de los dos juntos' },
      ],
      controles: [{ id: 'a', etiqueta: 'Ana empieza con', color: 'c-o', min: 13, max: 18, paso: 1, inicio: 14, unidad: '', decimales: 0 }],
      dibujo: v => { const h = hist4(v.a); return { datos: { escena: 'rondas', meta: 'Partidas de canicas', jugadores: jug(2), filas: h.map((c, i) => filaR(i === 0 ? 'Al inicio' : rotPierde(i - 1), c, J4_TOT)) }, estado: {} }; },
      lectura: v => { const h = hist4(v.a); return ['Al final: ', O(`Ana ${h[2][0]}`), ' y ', I(`Beto ${h[2][1]}`), `; juntos, ${J4_TOT}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Otro día, Ana y Beto juegan dos partidas con la misma regla: pierde Ana y después pierde Beto. Al final cada uno tiene 20 canicas. ¿Con cuántas empezó Ana?',
      datos: ['En cada partida, el que pierde le da al otro tantas canicas como el otro tiene.'],
      voz: 'Piensa en la tabla, de la última fila hacia arriba.',
      opciones: [
        { id: 'c', texto: '25 canicas', correcta: true },
        { id: 'otro', texto: '15 canicas', error: 'RN-OTRO', siFuera: 'La cuenta hacia atrás está bien hecha, y 15 sale de ella. Pero 15 son las de Beto al inicio; la pregunta es por Ana.' },
        { id: 'uno', texto: '10 canicas', error: 'RN-UNPASO', siFuera: 'Deshacer la última partida está bien: antes de ella Ana tenía 10. Falta deshacer la primera, en la que Ana perdió y pagó.' },
        { id: 'cons', texto: '20 canicas', error: 'RN-CONS', siFuera: 'Es cierto que entre los dos siempre hay 40. Pero lo de cada uno cambia en cada partida: el que gana duplica y el que pierde paga.' },
      ],
      dibujo: tabla('Otro día', 2, [filaR('Al inicio', ['?', '?']), filaR('Pierde Ana', [' ', ' ']), filaR('Pierde Beto', [20, 20])]),
      revelar: tabla('Otro día', 2, [filaR('Al inicio', [25, 15], 40), filaR('Pierde Ana', [10, 30], 40), filaR('Pierde Beto', [20, 20], 40)]),
      coincide: 'Coincide: con 25 y 15, Ana paga 15 y quedan 10 y 30; Beto paga 10 y quedan 20 y 20.',
      noCoincide: 'Revisemos: al final hay 40 canicas, y antes de la última partida Ana tenía la mitad de lo suyo, porque ganó.',
    },
    mira: {
      haz: ['Completa los totales', 'Deshaz la segunda partida', 'Deshaz la primera partida', 'Comprueba hacia adelante'],
      pieza: PZ,
      datos: { escena: 'rondas', meta: 'De la última fila a la primera', jugadores: jug(2), filas: [
        { rotulo: 'Al inicio', valores: [celda(25, 0, { papel: 'seguro', desde: 3 }), celda(15, 1, { desde: 3 })], total: { t: '40', desde: 1 } },
        { rotulo: 'Pierde Ana', valores: [celda(10, 0, { desde: 2 }), celda(30, 1, { desde: 2 })], total: { t: '40', desde: 1 } },
        { rotulo: 'Pierde Beto', valores: [celda(20, 0), celda(20, 1)], total: { t: '40', desde: 1 } }] },
      voz: 'El total es el mismo en todas las filas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Al final cada uno tiene 20. Se empieza por esa fila, la última de la tabla.', ecuacion: ['20 + 20 = 40'] },
        { estado: { corte: 1 }, texto: 'Las canicas solo cambian de mano: ninguna entra ni sale. Por eso en todas las filas hay 40.', ecuacion: ['Total = 40'] },
        { estado: { corte: 2 }, texto: 'La 2.ª partida la perdió Beto, así que Ana duplicó: antes tenía la mitad. Beto tenía el resto del total.', ecuacion: ['20 ÷ 2 = 10', SEP, '40 − 10 = 30'] },
        { estado: { corte: 3 }, texto: 'La 1.ª la perdió Ana, así que Beto duplicó: antes tenía 15. Ana tenía el resto.', ecuacion: ['30 ÷ 2 = 15', SEP, '40 − 15 = ', F('25')] },
        { estado: { corte: 3 }, texto: 'Comprueba hacia adelante: Ana paga 15 y quedan 10 y 30; Beto paga 10 y quedan 20 y 20.' },
      ],
    },
    regla: {
      texto: 'Si en cada ronda las cantidades solo pasan de un jugador a otro, el total es el mismo en todas las filas de la tabla. Se va de la última fila a la primera: el que ganó una partida duplicó, así que antes tenía la mitad, y el que perdió tenía lo que falta para el total.',
      ecuacion: ['ganó: antes = después ÷ 2', SEP, 'perdió: antes = total − los demás'],
      condicion: 'nadie trae ni se lleva nada: solo cambia de mano lo que se paga en cada partida. Si alguien agrega o saca, el total cambia y eso se suma o se resta aparte.',
      voz: 'Primero el total; después, fila por fila hacia arriba.',
      dibujo: tabla('De la última fila a la primera', 2, [filaR('Al inicio', [25, 15], 40), filaR('Pierde Ana', [10, 30], 40), filaR('Pierde Beto', [20, 20], 40)]),
    },
    // En el mundo: la partida doble (Pacioli, Summa, 1494; MacTutor): cada movimiento sale de una cuenta y entra en otra,
    // y el total del debe es igual al del haber. Usa la regla de la idea (lo que pasa de mano no cambia el total).
    mundo: {
      hecho: 'En contabilidad, cada movimiento se anota dos veces',
      parrafos: [
        'Desde hace más de cinco siglos, los contadores anotan cada movimiento de dinero dos veces: una en la cuenta de donde sale y otra en la cuenta adonde entra. Se llama partida doble (en contabilidad, cada anotación es una partida, no un juego), y Luca Pacioli la describió en un libro impreso en 1494.',
        ['Como cada sol que sale de un lado entra en otro, la suma de lo anotado como salida tiene que ser igual a la suma de lo anotado como entrada:',
          { linea: ['total del debe = total del haber'] },
          'Si al final del mes esas dos sumas no coinciden, el contador sabe que alguna anotación está mal.'],
      ],
      pregunta: {
        texto: 'Al cerrar el mes, una bodega suma S/ 8350 en el debe y S/ 8410 en el haber. Con la regla de esta idea, ¿qué se puede asegurar?',
        opciones: [
          { id: 'c', texto: 'Hay al menos una anotación equivocada', correcta: true },
          { id: 'gano', texto: 'La bodega ganó S/ 60 en el mes', error: 'RN-GANANCIA', siFuera: 'Fijarse en la diferencia está bien, pero en la partida doble no mide lo que se ganó: cada monto va igual a los dos lados, así que no debería haber diferencia.' },
          { id: 'normal', texto: 'Nada: el debe y el haber casi nunca coinciden', error: 'RN-NOFIJO', siFuera: 'Es cierto que cada lado cambia con cada movimiento. Pero cada movimiento suma lo mismo a los dos lados, así que las dos sumas siempre deberían coincidir.' },
        ],
        porque: 'Cada movimiento se anota con el mismo monto en el debe y en el haber, como las canicas que solo cambian de mano: el total de los dos lados no puede diferir. Si difiere, algo se anotó mal.',
      },
      fuente: 'O’Connor y Robertson, «Luca Pacioli», MacTutor: la Summa (1494) describe la contabilidad por partida doble.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        const k = caso4(r, tipo === 0 ? 2 : 3, tipo === 0 ? 2 : tipo === 1 ? 2 : 3);
        const ult = k.perd[k.perd.length - 1];
        return {
          enunciado: enun4(k),
          datos: [regla4(k.fin.length), D_NADIE],
          dibujo: tabla4(k),
          pasos: [
            { tipo: 'pide', texto: `Piden con cuántas canicas empezó ${NOMBRES[k.pide]}.` },
            { tipo: 'datos', texto: `Al final tienen ${k.fin.join(', ')}: entre todos, ${k.tot}. Las partidas, en orden: pierde ${k.perd.map(L => NOMBRES[L]).join(', luego ')}.` },
            { tipo: 'regla', texto: `El total es ${k.tot} en cada fila. Voy de la última partida a la primera: los que ganaron vuelven a la mitad y el que perdió tiene lo que falta para ${k.tot}.` },
            { tipo: 'cuentas', texto: `La última la perdió ${NOMBRES[ult]}: antes, los demás tenían la mitad. Así, partida por partida, hasta el inicio.`, ecuacion: ec4(k), dibujo: tabla4sol(k) },
            { tipo: 'sentido', texto: `Compruebo: cada fila suma ${k.tot}, y jugando hacia adelante desde ${k.ini.join(', ')} se llega a ${k.fin.join(', ')}.` },
          ],
          respuesta: [F(`${f0(k.ini[k.pide])} ${k.ini[k.pide] === 1 ? 'canica' : 'canicas'}`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 dos jugadores, dos o tres partidas · 1 tres jugadores, dos partidas · 2 tres
    // jugadores, tres partidas (nivel examen). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Total fijo: de la última fila a la primera.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        const { c: k, ops } = conOpciones(() => caso4(r, tipo === 0 ? 2 : 3, tipo === 0 ? 3 : tipo === 1 ? 2 : 3), opciones4);
        return {
          pregunta: enun4(k), datos: [regla4(k.fin.length), D_NADIE], dibujo: tabla4(k), opciones: ops,
          solucion: { texto: `El total es ${k.tot} en cada fila. De abajo arriba: los que ganaron vuelven a la mitad y el que perdió completa el total.`, ecuacion: ec4(k), dibujo: tabla4sol(k) },
        };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Rondas con el total fijo» ----------
  // Comprobados al cargar (jugar4 hacia adelante) y aparte en scratchpad e11/aritmetica/rondas.py (fracciones exactas):
  // 1 → 15 · 2 → 14 · 3 → 24 · 4 → 4 · 5 → 8 · 6 → 20 · 7 → 28 · 8 → 19 · 9 → no se puede · 10 → 14 ·
  // 11 → 26 (E) · 12 → 33 (C) · 13 → 48 (A) · 14 → 28 (D) · 15 → 42 (B).
  const fin4 = (ini, perd) => { const h = jugar4(ini, perd); return h ? h[h.length - 1].join(',') : 'no'; };
  if (fin4([15, 9], [0]) !== '6,18' || fin4([10, 14], [1]) !== '20,4' || fin4([15, 9], [0, 1]) !== '12,12' || fin4([10, 6], [0]) !== '4,12'
    || fin4([8, 24], [1]) !== '16,16' || fin4([12, 20], [1, 0]) !== '16,16' || fin4([28, 12], [0, 1, 0]) !== '24,16' || fin4([6, 5, 19], [2]) !== '12,10,8'
    || fin4([20, 12], [0, 0]) !== 'no' || fin4([28, 14, 6], [0, 1]) !== '16,8,24' || fin4([26, 14, 8], [0, 1, 2]) !== '16,16,16'
    || fin4([15, 33], [1, 0, 1]) !== '24,24' || fin4([16, 4, 28], [2, 0]) !== '16,16,16' || fin4([42, 22], [0, 1, 0, 1]) !== '32,32') throw new Error('ejemplos de la idea 4');
  const fl = filaR;
  const EJEMPLOS_RO = [
    ejemplo({ nivel: 1, titulo: 'Una partida', caso: '2|0|6,18',
      enunciado: 'Ana y Beto juegan una partida de canicas y pierde Ana. Al final Ana tiene 6 y Beto 18. ¿Con cuántas empezó Ana?',
      datos: [D_REGLA2, D_NADIE], figura: tabla('Una partida', 2, [fl('Al inicio', ['?', '?']), fl('Pierde Ana', [6, 18])]),
      solucion: [{ texto: 'Ganó Beto: duplicó, así que antes tenía 18 ÷ 2 = 9. Hay 24 en total, y Ana tenía el resto.', ecuacion: ['24 − 9 = ', F('15')] }],
      respuesta: [F('15 canicas')] }),
    ejemplo({ nivel: 1, titulo: 'Pierde Beto', caso: '2|1|20,4',
      enunciado: 'Ana y Beto juegan una partida de canicas y pierde Beto. Al final Ana tiene 20 y Beto 4. ¿Con cuántas empezó Beto?',
      datos: [D_REGLA2, D_NADIE], figura: tabla('Una partida', 2, [fl('Al inicio', ['?', '?']), fl('Pierde Beto', [20, 4])]),
      solucion: [{ texto: 'Ganó Ana: antes tenía 20 ÷ 2 = 10. Hay 24 en total, y Beto tenía el resto.', ecuacion: ['24 − 10 = ', F('14')] }],
      respuesta: [F('14 canicas')] }),
    ejemplo({ nivel: 1, titulo: 'El total del inicio', caso: 'total|15,9',
      enunciado: 'Ana empieza con 15 canicas y Beto con 9. Juegan dos partidas con la regla de las canicas. ¿Cuántas canicas tienen entre los dos al final?',
      datos: [D_REGLA2, D_NADIE], figura: tabla('Dos partidas', 2, [fl('Al inicio', [15, 9]), fl('Partida 1', [' ', ' ']), fl('Partida 2', ['?', '?'])]),
      solucion: [{ texto: 'Las canicas solo cambian de mano: el total del final es el del inicio.', ecuacion: ['15 + 9 = ', F('24')] }],
      respuesta: [F('24 canicas')] }),
    ejemplo({ nivel: 1, titulo: 'Hacia adelante', caso: 'adelante|10,6|0',
      enunciado: 'Ana tiene 10 canicas y Beto 6. Juegan una partida y pierde Ana. ¿Cuántas le quedan a Ana?',
      datos: [D_REGLA2], figura: tabla('Una partida', 2, [fl('Al inicio', [10, 6]), fl('Pierde Ana', ['?', '?'])]),
      solucion: [{ texto: 'Ana le da a Beto tantas como Beto tiene: 6.', ecuacion: ['10 − 6 = ', F('4')] }],
      respuesta: [F('4 canicas')] }),
    ejemplo({ nivel: 1, titulo: 'Lo que pagó', caso: 'pago|8,24|1',
      enunciado: 'Ana y Beto juegan una partida y pierde Beto. Al final cada uno tiene 16 canicas. ¿Cuántas le pagó Beto a Ana?',
      datos: [D_REGLA2], figura: tabla('Una partida', 2, [fl('Al inicio', ['?', '?']), fl('Pierde Beto', [16, 16])]),
      solucion: [{ texto: 'Ana ganó y duplicó: antes tenía 16 ÷ 2 = 8, y Beto le pagó esas 8.', ecuacion: ['16 − 8 = ', F('8')] }],
      respuesta: [F('8 canicas')] }),
    ejemplo({ nivel: 2, titulo: 'Dos partidas', caso: '2|10|16,16',
      enunciado: 'Ana y Beto juegan dos partidas: pierde Beto y después pierde Ana. Al final cada uno tiene 16. ¿Con cuántas empezó Beto?',
      datos: [D_REGLA2, D_NADIE], figura: tabla('Dos partidas', 2, [fl('Al inicio', ['?', '?']), fl('Pierde Beto', [' ', ' ']), fl('Pierde Ana', [16, 16])]),
      solucion: [{ texto: 'Total: 32. La última la perdió Ana: Beto tenía 16 ÷ 2 = 8 y Ana, 24.', ecuacion: ['32 − 8 = 24'] },
        { texto: 'La primera la perdió Beto: Ana tenía 24 ÷ 2 = 12 y Beto, el resto.', ecuacion: ['32 − 12 = ', F('20')] }],
      respuesta: [F('20 canicas')] }),
    ejemplo({ nivel: 2, titulo: 'Tres partidas', caso: '2|010|24,16',
      enunciado: 'Ana y Beto juegan tres partidas: pierden, en orden, Ana, Beto y Ana. Al final Ana tiene 24 y Beto 16. ¿Con cuántas empezó Ana?',
      datos: [D_REGLA2, D_NADIE], figura: tabla('Tres partidas', 2, [fl('Al inicio', ['?', '?']), fl('Pierde Ana', [' ', ' ']), fl('Pierde Beto', [' ', ' ']), fl('Pierde Ana', [24, 16])]),
      solucion: [{ texto: 'Total: 40. Hacia atrás, fila por fila: Beto 8 y Ana 32; Ana 16 y Beto 24.', ecuacion: ['16 ÷ 2 = 8', SEP, '32 ÷ 2 = 16'] },
        { texto: 'La primera la perdió Ana: Beto tenía 24 ÷ 2 = 12 y Ana, el resto.', ecuacion: ['40 − 12 = ', F('28')] }],
      respuesta: [F('28 canicas')] }),
    ejemplo({ nivel: 2, titulo: 'Tres amigos', caso: '3|2|12,10,8',
      enunciado: 'Ana, Beto y Caro juegan una partida y pierde Caro. Al final Ana tiene 12, Beto 10 y Caro 8. ¿Con cuántas empezó Caro?',
      datos: [D_REGLA4, D_NADIE], figura: tabla('Una partida', 3, [fl('Al inicio', ['?', '?', '?']), fl('Pierde Caro', [12, 10, 8])]),
      solucion: [{ texto: 'Ganaron Ana y Beto: antes tenían 6 y 5. El total es 30.', ecuacion: ['12 ÷ 2 = 6', SEP, '10 ÷ 2 = 5'] },
        { texto: 'Caro tenía lo que falta para 30.', ecuacion: ['30 − 6 − 5 = ', F('19')] }],
      respuesta: [F('19 canicas')] }),
    ejemplo({ nivel: 2, titulo: 'Una partida imposible', caso: 'imposible|20,12',
      enunciado: 'Ana empieza con 20 canicas y Beto con 12. Pierde Ana dos veces seguidas. ¿Se puede jugar la segunda partida?',
      datos: [D_REGLA2], figura: tabla('Dos partidas', 2, [fl('Al inicio', [20, 12]), fl('Pierde Ana', ['?', '?']), fl('Pierde Ana', ['?', '?'])]),
      solucion: [{ texto: 'En la primera, Ana paga 12: quedan 8 y 24.', ecuacion: ['20 − 12 = 8', SEP, '12 × 2 = 24'] },
        { texto: 'En la segunda tendría que pagar 24, y solo tiene 8.' }],
      respuesta: [F('No: a Ana no le alcanza')] }),
    ejemplo({ nivel: 2, titulo: 'Las de Beto', caso: '3|01|16,8,24',
      enunciado: 'Ana, Beto y Caro juegan dos partidas: pierde Ana y después Beto. Al final Ana tiene 16, Beto 8 y Caro 24. ¿Con cuántas empezó Beto?',
      datos: [D_REGLA4, D_NADIE], figura: tabla('Dos partidas', 3, [fl('Al inicio', ['?', '?', '?']), fl('Pierde Ana', [' ', ' ', ' ']), fl('Pierde Beto', [16, 8, 24])]),
      solucion: [{ texto: 'Total: 48. La última la perdió Beto: Ana tenía 8, Caro 12 y Beto, el resto.', ecuacion: ['48 − 8 − 12 = 28'] },
        { texto: 'La primera la perdió Ana: Beto tenía la mitad de 28.', ecuacion: ['28 ÷ 2 = ', F('14')] }],
      respuesta: [F('14 canicas')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: E, C, A, D, B.
    ejemplo({ nivel: 3, titulo: 'Tres partidas, tres amigos', caso: '3|012|16,16,16',
      enunciado: 'Ana, Beto y Caro juegan tres partidas; pierden, en orden, Ana, Beto y Caro. Al final cada uno tiene 16 canicas. ¿Con cuántas empezó Ana?',
      datos: [D_REGLA4, D_NADIE], figura: tabla('Tres partidas', 3, [fl('Al inicio', ['?', '?', '?']), fl('Pierde Ana', [' ', ' ', ' ']), fl('Pierde Beto', [' ', ' ', ' ']), fl('Pierde Caro', [16, 16, 16])]),
      alternativas: ['16', '14', '48', '8', '26'], correcta: '26',
      solucion: [{ texto: 'Total: 48. Hacia atrás: antes de que perdiera Caro, 8, 8 y 32; antes de que perdiera Beto, 4, 28 y 16.', ecuacion: ['48 − 8 − 8 = 32', SEP, '48 − 4 − 16 = 28'] },
        { texto: 'La primera la perdió Ana: Beto tenía 14, Caro 8, y Ana el resto.', ecuacion: ['48 − 14 − 8 = ', F('26')] }],
      explica: '**A** cree que nadie cambió; **B** da las de Beto al inicio; **C** da el total, y **D** deshace solo la última partida.',
      respuesta: [{ negrita: 'E' }, ', ', F('26 canicas')] }),
    ejemplo({ nivel: 3, titulo: 'El que perdió dos veces', caso: '2|101|24,24',
      enunciado: 'Ana y Beto juegan tres partidas; pierden, en orden, Beto, Ana y Beto. Al final cada uno tiene 24. ¿Con cuántas empezó Beto?',
      datos: [D_REGLA2, D_NADIE], figura: tabla('Tres partidas', 2, [fl('Al inicio', ['?', '?']), fl('Pierde Beto', [' ', ' ']), fl('Pierde Ana', [' ', ' ']), fl('Pierde Beto', [24, 24])]),
      alternativas: ['24', '15', '33', '36', '48'], correcta: '33',
      solucion: [{ texto: 'Total: 48. Hacia atrás: Ana 12 y Beto 36; luego Beto 18 y Ana 30.', ecuacion: ['24 ÷ 2 = 12', SEP, '36 ÷ 2 = 18'] },
        { texto: 'La primera la perdió Beto: Ana tenía 30 ÷ 2 = 15 y Beto, el resto.', ecuacion: ['48 − 15 = ', F('33')] }],
      explica: '**A** cree que nadie cambió; **B** da las de Ana al inicio; **D** deshace solo la última partida, y **E** da el total.',
      respuesta: [{ negrita: 'C' }, ', ', F('33 canicas')] }),
    ejemplo({ nivel: 3, titulo: 'El total del inicio', caso: 'total3|20,16,12',
      enunciado: 'Ana, Beto y Caro juegan dos partidas de canicas con la misma regla. Al final Ana tiene 20, Beto 16 y Caro 12. ¿Cuántas canicas había entre los tres al inicio?',
      datos: [D_REGLA4, D_NADIE], figura: tabla('Dos partidas', 3, [fl('Al inicio', ['?', '?', '?']), fl('Partida 1', [' ', ' ', ' ']), fl('Partida 2', [20, 16, 12])]),
      alternativas: ['48', '24', '96', '12', '36'], correcta: '48',
      solucion: [{ texto: 'No hace falta saber quién perdió: las canicas solo cambian de mano, y el total no cambia.', ecuacion: ['20 + 16 + 12 = ', F('48')] }],
      explica: '**B** reparte el total a la mitad, como si cada partida lo partiera; **C** lo duplica; **D** da las de Caro, y **E** suma solo las de Ana y Beto.',
      respuesta: [{ negrita: 'A' }, ', ', F('48 canicas')] }),
    ejemplo({ nivel: 3, titulo: 'Las de Caro', caso: '3|20|16,16,16',
      enunciado: 'Ana, Beto y Caro juegan dos partidas; pierde Caro y después Ana. Al final cada uno tiene 16 canicas. ¿Con cuántas empezó Caro?',
      datos: [D_REGLA4, D_NADIE], figura: tabla('Dos partidas', 3, [fl('Al inicio', ['?', '?', '?']), fl('Pierde Caro', [' ', ' ', ' ']), fl('Pierde Ana', [16, 16, 16])]),
      alternativas: ['16', '8', '4', '28', '48'], correcta: '28',
      solucion: [{ texto: 'Total: 48. La última la perdió Ana: Beto y Caro tenían 8 cada uno, y Ana 32.', ecuacion: ['48 − 8 − 8 = 32'] },
        { texto: 'La primera la perdió Caro: Ana y Beto ganaron, así que antes tenían la mitad.', ecuacion: ['32 ÷ 2 = 16', SEP, '8 ÷ 2 = 4'] },
        { texto: 'Caro tenía el resto del total.', ecuacion: ['48 − 16 − 4 = ', F('28')] }],
      explica: '**A** cree que nadie cambió; **B** deshace solo la última partida; **C** da las de Beto al inicio, y **E** da el total.',
      respuesta: [{ negrita: 'D' }, ', ', F('28 canicas')] }),
    ejemplo({ nivel: 3, titulo: 'Cuatro partidas', caso: '2|0101|32,32',
      enunciado: 'Ana y Beto juegan cuatro partidas; pierden, en orden, Ana, Beto, Ana y Beto. Al final cada uno tiene 32. ¿Con cuántas empezó Ana?',
      datos: [D_REGLA2, D_NADIE], figura: tabla('Cuatro partidas', 2, [fl('Al inicio', ['?', '?']), fl('Pierde Ana', [' ', ' ']), fl('Pierde Beto', [' ', ' ']), fl('Pierde Ana', [' ', ' ']), fl('Pierde Beto', [32, 32])]),
      alternativas: ['22', '42', '32', '16', '20'], correcta: '42',
      solucion: [{ texto: 'Total: 64. Hacia atrás: 16 y 48; luego 40 y 24; luego 20 y 44.', ecuacion: ['32 ÷ 2 = 16', SEP, '48 ÷ 2 = 24', SEP, '40 ÷ 2 = 20'] },
        { texto: 'La primera la perdió Ana: Beto tenía 44 ÷ 2 = 22 y Ana, el resto.', ecuacion: ['64 − 22 = ', F('42')] }],
      explica: '**A** da las de Beto al inicio; **C** cree que nadie cambió; **D** deshace solo la última partida, y **E** se detiene antes de deshacer la primera.',
      respuesta: [{ negrita: 'B' }, ', ', F('42 canicas')] }),
  ];
  rondas.ejemplos = EJEMPLOS_RO;
  juntar('rondas', EJEMPLOS_RO, ['2|01|20,20', '2|01|12,12']);

  // ====================================================================================================================
  // ---------- Idea 5: cada letra es una cifra ----------
  // Objeto de la primera pantalla: la pizarra con la suma AB + BA (arit-razona, escena «pizarra»). Cambia: la cifra de A
  // y la de B. · Permanece: la forma AB + BA. · Progresa: el resultado. · Se reserva: hallar A + B desde el resultado
  // (Predice). · Debe verse: el resultado siempre es once veces A + B (lo descubre Mira).
  const CA = { v: 'c-o', t: 'A' }, CB = { v: 'c-i', t: 'B' }, CC = 'C';
  const COL5 = { A: 'dato', B: 'factor' };
  const piz = (renglones, resultado, o = {}) => fig(Object.assign({ escena: 'pizarra', renglones, resultado, colores: COL5 }, o));
  const D_POS = 'AB = 10 × A + B: A son las decenas y B, las unidades.';
  const D_POS3 = 'AAA = 100 × A + 10 × A + A = 111 × A.';
  const D_CIF = 'Cada letra es una cifra de 0 a 9; letras distintas, cifras distintas; un número no empieza con 0.';
  const D_LLEV = 'Si una columna suma 10 o más, a la columna de la izquierda pasa una llevada.';
  const sumaCifras = n => String(n).split('').reduce((s, c) => s + +c, 0);
  // Tipos: 'abba' AB + BA = 11 (A + B) · 'aaa' A + AA + AAA = 123 A · 'aaabbb' AAA + BBB = 111 (A + B).
  // «Así se resuelve» usa la parte baja de cada rango y «Ahora tú» la alta: no se repiten (resuelve-repite).
  function caso5(r, tipo, alto, idea = 'criptoaritmetica') {
    for (let i = 0; i < 400; i++) {
      if (tipo === 'abba') { const s = alto ? r.ent(10, 17) : r.ent(3, 9), S_ = 11 * s; if (usado(idea, `abba|${S_}`)) continue; return { tipo, S: S_, res: s }; }
      if (tipo === 'aaa') { const a = alto ? r.ent(5, 8) : r.ent(1, 4), S_ = 123 * a; if (usado(idea, `aaa|${S_}`)) continue; return { tipo, S: S_, res: a }; }
      const s = alto ? r.ent(10, 17) : r.ent(3, 9), S_ = 111 * s; if (usado(idea, `aaabbb|${S_}`)) continue; return { tipo, S: S_, res: s };
    }
    throw new Error('caso5');
  }
  const renglones5 = k => (k.tipo === 'abba' ? ['AB', '+BA'] : k.tipo === 'aaa' ? ['A', 'AA', '+AAA'] : ['AAA', '+BBB']);
  const enun5 = k => (k.tipo === 'abba' ? `En la pizarra dice AB + BA = ${k.S}, con A y B cifras. ¿Cuánto vale A + B?`
    : k.tipo === 'aaa' ? `En la pizarra dice A + AA + AAA = ${k.S}, donde A es una cifra. ¿Cuánto vale A?`
      : `En la pizarra dice AAA + BBB = ${f0(k.S)}, con A y B cifras. ¿Cuánto vale A + B?`);
  const datos5 = k => (k.tipo === 'abba' ? [D_CIF, D_POS] : k.tipo === 'aaa' ? [D_CIF, D_POS, D_POS3] : [D_CIF, D_POS3]);
  const ec5 = k => (k.tipo === 'abba' ? ['11 × (', CA, ' + ', CB, `) = ${k.S}  ⇒  `, CA, ' + ', CB, ' = ', F(k.res)]
    : k.tipo === 'aaa' ? [`(1 + 11 + 111) × `, CA, ` = ${k.S}  ⇒  `, CA, ' = ', F(k.res)]
      : ['111 × (', CA, ' + ', CB, `) = ${f0(k.S)}  ⇒  `, CA, ' + ', CB, ' = ', F(k.res)]);
  function opciones5(k) {
    const u = k.S % 10, sc = sumaCifras(k.S);
    return opciones(k.res, [
      { id: 'llevada', valor: k.tipo === 'aaa' ? u : u, error: 'RN-LLEVADA', siFuera: `Mirar la columna de las unidades está bien: termina en ${u}. Pero esa columna puede llevar 1 o 2 a la siguiente, así que su suma puede ser ${u}, ${u + 10} o más.` },
      { id: 'iguales', valor: k.tipo === 'abba' ? k.S / 2 : k.tipo === 'aaa' ? k.S / 3 : k.S / 2, error: 'RN-IGUALES', siFuera: `Repartir ${f0(k.S)} es una idea, pero los sumandos no son iguales: cada uno tiene sus cifras en otros lugares, y cada lugar vale distinto.` },
      { id: 'todo', valor: sc, error: 'RN-TODO', siFuera: `Sumar las cifras de ${f0(k.S)} usa los números a la vista, pero no la relación: cada letra vale según su lugar, por 1, por 10 o por 100.` },
      { id: 'once', valor: k.tipo === 'aaabbb' ? k.S / 11 : NaN, error: 'RN-IGUALES', siFuera: 'Dividir entre 11 sirve cuando hay dos cifras (AB + BA). Aquí cada número tiene tres cifras iguales: AAA es 111 veces A.' },
    ], v => f0(v));
  }
  const cripto = {
    id: 'criptoaritmetica',
    titulo: 'Cada letra es una cifra',
    pregunta: '¿Qué cifra esconde cada letra de una suma?',
    temas: ['Criptoaritmética'],
    pieza: PZ,
    aprendizaje: 'Cada letra es una cifra que vale según su lugar (AB = 10 × A + B); se escribe así y se resuelve por columnas, con sus llevadas.',
    actividad: 'Elegir la cifra de A y la de B y mirar el resultado de AB + BA.',
    // Lee: la pizarra, qué es una letra-cifra, el valor de lugar con un caso que no es el de la Predice.
    lee: {
      tarjetas: [
        { titulo: 'La suma de la pizarra', texto: 'En la pizarra alguien escribió una suma con letras. Cada letra esconde una cifra de 0 a 9, y la misma letra es siempre la misma cifra. Hay que descubrir cuál.',
          pieza: PZ, dibujo: piz(['AB', '+BA'], '???') },
        { titulo: 'Lo que vale cada lugar', texto: 'En un número de dos cifras, la de la izquierda cuenta decenas. Así, AB no es A por B. Si A = 3 y B = 5, AB es 35:', ecuacion: ['35 = 3 × 10 + 5'] },
        { titulo: 'Qué mirar al jugar', texto: 'Elige la cifra de A y la de B, y mira el resultado de AB + BA. Prueba varias parejas y compara los resultados.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'En la pizarra dice AB + BA. Elige qué cifra es A y qué cifra es B, y mira el resultado.',
      mision: {
        texto: 'Haz que AB + BA dé 121.',
        logrado: v => (10 * v.a + v.b) + (10 * v.b + v.a) === 121,
        bien: ['Listo: 121. Busca otra pareja que también dé 121: ¿qué tienen en común?'],
      },
      voz: 'La misma letra vale distinto según su columna.',
      leyenda: [
        { s: CA, t: 'una cifra, en naranja' },
        { s: CB, t: 'otra cifra, en turquesa' },
      ],
      controles: [
        { id: 'a', etiqueta: 'A', color: 'c-o', min: 1, max: 9, paso: 1, inicio: 1, unidad: '', decimales: 0 },
        { id: 'b', etiqueta: 'B', color: 'c-i', min: 1, max: 9, paso: 1, inicio: 2, unidad: '', decimales: 0 },
      ],
      dibujo: v => ({ datos: { escena: 'pizarra', renglones: ['AB', '+BA'], resultado: String(11 * (v.a + v.b)), colores: COL5, nota: [{ t: `A = ${v.a}`, papel: 'dato' }, { t: `B = ${v.b}`, papel: 'factor' }] }, estado: {} }),
      lectura: v => [O(`${v.a}`), I(`${v.b}`), ' + ', I(`${v.b}`), O(`${v.a}`), ` = ${11 * (v.a + v.b)}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En la pizarra de otra aula dice AB + BA = 132, con A y B cifras. ¿Cuánto vale A + B?',
      datos: ['AB es un número de dos cifras: A son las decenas y B, las unidades.'],
      voz: 'Piensa en lo que vale cada lugar.',
      opciones: [
        { id: 'c', texto: 'A + B = 12', correcta: true },
        { id: 'llevada', texto: 'A + B = 2', error: 'RN-LLEVADA', siFuera: 'Mirar la columna de las unidades está bien: B + A termina en 2. Pero puede ser 12 y llevar 1; si fuera 2, las decenas darían 2 y no 13.' },
        { id: 'iguales', texto: 'A + B = 66', error: 'RN-IGUALES', siFuera: 'Partir 132 en dos es una idea, pero AB y BA no son iguales. Además, dos cifras no pueden sumar 66: como mucho suman 18.' },
        { id: 'todo', texto: 'A + B = 6', error: 'RN-TODO', siFuera: 'Sumar las cifras de 132 usa los números a la vista, pero no lo que vale cada lugar: A vale 10 veces en AB y una vez en BA.' },
      ],
      dibujo: piz(['AB', '+BA'], '132', { meta: 'Otra aula' }),
      revelar: piz(['AB', '+BA'], '132', { meta: 'Otra aula', llevadas: '1 ', nota: [{ t: 'A + B = 12', papel: 'seguro' }, { t: 'por ejemplo, 39 + 93 = 132' }] }),
      coincide: 'Coincide: B + A = 12 deja 2 y lleva 1; en las decenas, A + B + 1 = 13.',
      noCoincide: 'Revisemos: en la columna de las unidades, B + A puede pasar de 9 y llevar 1 a las decenas.',
    },
    mira: {
      haz: ['Pasa a las decenas', 'Usa el valor de cada lugar', 'Divide entre once'],
      pieza: PZ,
      datos: { escena: 'pizarra', renglones: ['AB', '+BA'], resultado: '132', colores: COL5, llevadas: '1 ', llevadasDesde: 1, nota: [
        { t: 'Unidades: B + A termina en 2' }, { t: 'Con 12 se lleva 1: 12 + 1 = 13', desde: 1 }, { t: 'AB + BA = 11 × (A + B)', desde: 2 }, { t: 'A + B = 132 ÷ 11 = 12', papel: 'seguro', desde: 3 }] },
      voz: 'Columna por columna, desde las unidades.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Primero la columna de las unidades: B + A. Su resultado termina en 2, así que B + A es 2 o 12.' },
        { estado: { corte: 1 }, texto: 'Si fuera 2, las decenas darían A + B = 2, no 13. Si es 12, deja 2 y lleva 1: las decenas dan 12 + 1 = 13.', ecuacion: [CA, ' + ', CB, ' + 1 = 13'] },
        { estado: { corte: 2 }, texto: 'Con el valor de cada lugar se ve todo junto: A cuenta 10 veces en AB y una vez en BA, y lo mismo B.', ecuacion: ['AB + BA = 11 × ', CA, ' + 11 × ', CB] },
        { estado: { corte: 3 }, texto: 'Entonces once veces A + B es 132, y A + B es 12. Sirven 39, 48, 57, 66 y más.', ecuacion: [CA, ' + ', CB, ' = 132 ÷ 11 = ', F('12')] },
      ],
    },
    regla: {
      texto: 'Criptoaritmética: cada letra es una cifra de 0 a 9; la misma letra, la misma cifra; letras distintas, cifras distintas, si no dicen otra cosa. Se escribe cada número con lo que vale cada lugar y se resuelve columna por columna desde las unidades, con sus llevadas.',
      ecuacion: ['AB = 10 × ', CA, ' + ', CB, SEP, 'AB + BA = 11 × (', CA, ' + ', CB, ')'],
      condicion: 'un número no empieza con 0, y una columna que suma 10 o más deja sus unidades y pasa una llevada a la columna de la izquierda.',
      voz: 'Cada lugar multiplica: por 1, por 10, por 100.',
      dibujo: piz(['AB', '+BA'], '132', { llevadas: '1 ', nota: [{ t: 'A + B = 12', papel: 'seguro' }] }),
    },
    // En el mundo: números de Lychrel. Sumar un número con su reverso casi siempre lleva pronto a un capicúa; con 196 se
    // hicieron cientos de millones de sumas sin llegar (Wikipedia, «Lychrel number»; VanLandingham). La regla de la idea
    // (AB + BA = 11 × (A + B)) explica por qué con dos cifras de suma 9 o menos sale capicúa a la primera.
    mundo: {
      hecho: 'El 196 da vueltas sin volverse capicúa',
      parrafos: [
        'Toma un número, súmale el que resulta de leerlo al revés y repite. Casi siempre aparece pronto un capicúa, un número que se lee igual de ida y de vuelta. Con 196, en cambio, las computadoras han repetido la suma más de mil millones de veces sin encontrar ninguno.',
        ['Con dos cifras se ve por qué casi siempre se llega rápido: AB más su reverso es once veces la suma de sus cifras.',
          { linea: ['AB + BA = 11 × (', CA, ' + ', CB, ')'] },
          'Si A + B no pasa de 9, el resultado es un capicúa de dos cifras iguales, como 44 o 88.'],
      ],
      pregunta: {
        texto: '¿Cuál de estos números se vuelve capicúa con una sola suma, al sumarle su reverso?',
        opciones: [
          { id: 'c', texto: '34', correcta: true },
          { id: 'a', texto: '58', error: 'RN-LLEVADA', siFuera: 'Usar AB + BA = 11 × (A + B) está bien: da 11 × 13 = 143. Pero 13 pasa de 9, hay llevada, y 143 no se lee igual al revés.' },
          { id: 'b', texto: '67', error: 'RN-LLEVADA', siFuera: 'La regla da 11 × 13 = 143, y eso está bien. Pero como 6 + 7 pasa de 9, la llevada rompe el capicúa.' },
          { id: 'd', texto: '79', error: 'RN-LLEVADA', siFuera: 'La regla da 11 × 16 = 176, que no es capicúa: 7 + 9 pasa de 9 y la columna de las unidades lleva 1.' },
        ],
        porque: 'Con 34, la suma de cifras es 3 + 4 = 7, que no pasa de 9: 34 + 43 = 11 × 7 = 77. En los otros, la suma de cifras pasa de 9 y hay llevada.',
      },
      fuente: 'Wikipedia, «Lychrel number»: en 2011, R. Dolbeau hizo mil millones de sumas con 196 sin llegar a un capicúa.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['abba', 'aaa', 'aaabbb'][s % 3];
        const k = caso5(r, tipo, false);
        return {
          enunciado: enun5(k),
          datos: datos5(k),
          dibujo: piz(renglones5(k), String(k.S)),
          pasos: [
            { tipo: 'pide', texto: tipo === 'aaa' ? 'Piden la cifra A.' : 'Piden la suma de las cifras A y B.' },
            { tipo: 'datos', texto: `Cada letra es una cifra, y el resultado es ${f0(k.S)}.` },
            { tipo: 'regla', texto: tipo === 'abba' ? 'Escribo cada número con lo que vale cada lugar: A cuenta 10 veces en AB y una vez en BA, y lo mismo B. Juntos dan 11 veces A + B.'
              : tipo === 'aaa' ? 'Escribo cada número con su valor de lugar: A vale 1, AA vale 11 veces A y AAA, 111 veces A. Juntos, 123 veces A.'
                : 'AAA es 111 veces A y BBB es 111 veces B. Juntos, 111 veces A + B.' },
            { tipo: 'cuentas', texto: 'Divido el resultado entre ese número de veces.', ecuacion: ec5(k) },
            { tipo: 'sentido', texto: tipo === 'aaa' ? `Compruebo: ${k.res} + ${11 * k.res} + ${111 * k.res} = ${f0(k.S)}.` : `Compruebo: una cifra suma como mucho 9, y ${k.res} es la suma de dos cifras, que no pasa de 18.` },
          ],
          respuesta: tipo === 'aaa' ? [CA, ' = ', F(k.res)] : [CA, ' + ', CB, ' = ', F(k.res)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 AB + BA · 1 A + AA + AAA · 2 AAA + BBB (nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: 'Escribe cada número con lo que vale cada lugar.',
      generar(s) {
        const r = azar(s), tipo = ['abba', 'aaa', 'aaabbb'][s % 3];
        const { c: k, ops } = conOpciones(() => caso5(r, tipo, true), opciones5);
        return {
          pregunta: enun5(k), datos: datos5(k), dibujo: piz(renglones5(k), String(k.S)), opciones: ops,
          solucion: { texto: tipo === 'abba' ? 'AB + BA es 11 veces A + B.' : tipo === 'aaa' ? 'A + AA + AAA es (1 + 11 + 111) veces A, o sea, 123 veces A.' : 'AAA + BBB es 111 veces A + B.', ecuacion: ec5(k) },
        };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Cada letra es una cifra» ----------
  // Comprobados al cargar (sol5, por fuerza bruta con todas las cifras) y aparte en scratchpad e11/aritmetica/cuentas.py:
  // 1 → 4 · 2 → 99 · 3 → 7 · 4 → 3 · 5 → 4 · 6 → 14 · 7 → 13 · 8 → 72 · 9 → 5 · 10 → 101 ·
  // 11 → 198 (B) · 12 → 150 (D) · 13 → 6 (A) · 14 → 8 (E) · 15 → 89 (C).
  const val5 = (p, d) => +p.split('').map(c => (c in d ? d[c] : c)).join('');
  // Todas las asignaciones de cifras (distintas, sin 0 al inicio de cada número) que cumplen cond.
  function sol5(letras, cond, primeras) {
    const out = [], ls = letras.split('');
    const rec = (i, d, usadas) => {
      if (i === ls.length) { if (cond(d)) out.push(Object.assign({}, d)); return; }
      for (let c = 0; c <= 9; c++) { if (usadas.has(c) || (c === 0 && primeras.includes(ls[i]))) continue; d[ls[i]] = c; usadas.add(c); rec(i + 1, d, usadas); usadas.delete(c); }
    };
    rec(0, {}, new Set());
    return out;
  }
  const unico = (letras, cond, primeras, esperado) => { const s = sol5(letras, cond, primeras); return s.length === 1 && esperado(s[0]); };
  if (!unico('A', d => val5('AA', d) + d.A === 48, 'A', d => d.A === 4) || 63 + 36 !== 99
    || !sol5('AB', d => val5('AB', d) + val5('BA', d) === 77, 'AB').every(d => d.A + d.B === 7)
    || !unico('A', d => d.A + val5('AA', d) + val5('AAA', d) === 369, 'A', d => d.A === 3) || !unico('A', d => val5('5A', d) + val5('A5', d) === 99, 'A', d => d.A === 4)
    || !sol5('AB', d => val5('AB', d) + val5('BA', d) === 154, 'AB').every(d => d.A + d.B === 14)
    || !sol5('AB', d => val5('AAA', d) + val5('BBB', d) === 1443, 'AB').every(d => d.A + d.B === 13)
    || !unico('AB', d => val5('AB', d) + val5('BA', d) === 99 && d.A - d.B === 5, 'AB', d => val5('AB', d) === 72)
    || !unico('AB', d => 3 * d.A === val5('BA', d), 'AB', d => d.A === 5) || 3737 / 37 !== 101
    || !unico('ABC', d => val5('AA', d) + val5('BB', d) + val5('CC', d) === val5('ABC', d), 'ABC', d => val5('ABC', d) === 198)
    || !unico('ABC', d => 3 * val5('AB', d) === val5('CAB', d), 'AC', d => val5('CAB', d) === 150)
    || !unico('A', d => d.A + val5('AA', d) + val5('AAA', d) === 738, 'A', d => d.A === 6)
    || !unico('AB', d => val5('AAA', d) + val5('BBB', d) === 1554 && d.A - d.B === 2, 'AB', d => d.A === 8)
    || !unico('AB', d => val5('AB', d) + d.B === val5('BA', d), 'AB', d => val5('AB', d) === 89)) throw new Error('ejemplos de la idea 5');
  const EJEMPLOS_CR = [
    ejemplo({ nivel: 1, titulo: 'Una letra que se repite', caso: 'aa+a|48',
      enunciado: 'En la pizarra dice AA + A = 48, donde A es una cifra. ¿Qué cifra es A?',
      datos: [D_CIF, D_POS], figura: piz(['AA', '+A'], '48'),
      solucion: [{ texto: 'AA es 10 veces A más A: 11 veces A. Con la otra A, son 12 veces A.', ecuacion: ['12 × ', CA, ' = 48  ⇒  ', CA, ' = ', F('4')] }],
      respuesta: [CA, ' = ', F('4')] }),
    ejemplo({ nivel: 1, titulo: 'Reemplazar las letras', caso: 'valor|6|3',
      enunciado: 'Si A = 6 y B = 3, ¿cuánto vale AB + BA?',
      datos: [D_POS], figura: piz(['AB', '+BA'], '?', { nota: [{ t: 'A = 6', papel: 'dato' }, { t: 'B = 3', papel: 'factor' }] }),
      solucion: [{ texto: 'AB es 63 y BA es 36.', ecuacion: ['63 + 36 = ', F('99')] }],
      respuesta: [F('99')] }),
    ejemplo({ nivel: 1, titulo: 'Once veces la suma', caso: 'abba|77',
      enunciado: 'En la pizarra dice AB + BA = 77, con A y B cifras. ¿Cuánto vale A + B?',
      datos: [D_CIF, D_POS], figura: piz(['AB', '+BA'], '77'),
      solucion: [{ texto: 'AB + BA es 11 veces A + B.', ecuacion: ['11 × (', CA, ' + ', CB, ') = 77  ⇒  ', CA, ' + ', CB, ' = ', F('7')] }],
      respuesta: [CA, ' + ', CB, ' = ', F('7')] }),
    ejemplo({ nivel: 1, titulo: 'Tres sumandos', caso: 'aaa|369',
      enunciado: 'En la pizarra dice A + AA + AAA = 369, donde A es una cifra. ¿Cuánto vale A?',
      datos: [D_CIF, D_POS, D_POS3], figura: piz(['A', 'AA', '+AAA'], '369'),
      solucion: [{ texto: 'A, AA y AAA son 1, 11 y 111 veces A: juntos, 123 veces A.', ecuacion: ['123 × ', CA, ' = 369  ⇒  ', CA, ' = ', F('3')] }],
      respuesta: [CA, ' = ', F('3')] }),
    ejemplo({ nivel: 1, titulo: 'Una cifra a la vista', caso: '5a|99',
      enunciado: 'En la pizarra dice 5A + A5 = 99, donde A es una cifra. ¿Qué cifra es A?',
      datos: [D_CIF, D_POS], figura: piz(['5A', '+A5'], '99'),
      solucion: [{ texto: '5A es 50 + A y A5 es 10 veces A más 5: juntos, 55 más 11 veces A.', ecuacion: ['55 + 11 × ', CA, ' = 99  ⇒  ', CA, ' = ', F('4')] }],
      respuesta: [CA, ' = ', F('4')] }),
    ejemplo({ nivel: 2, titulo: 'Con llevada', caso: 'abba|154',
      enunciado: 'En la pizarra dice AB + BA = 154, con A y B cifras. ¿Cuánto vale A + B?',
      datos: [D_CIF, D_POS, D_LLEV], figura: piz(['AB', '+BA'], '154'),
      solucion: [{ texto: 'Las unidades, B + A, terminan en 4: pueden ser 4 o 14. Con 4, las decenas darían 4 y no 15.', ecuacion: [CA, ' + ', CB, ' + 1 = 15'] },
        { texto: 'Con el valor de lugar se confirma: 11 veces A + B es 154.', ecuacion: [CA, ' + ', CB, ' = 154 ÷ 11 = ', F('14')] }],
      respuesta: [CA, ' + ', CB, ' = ', F('14')] }),
    ejemplo({ nivel: 2, titulo: 'Tres cifras iguales', caso: 'aaabbb|1443',
      enunciado: 'En la pizarra dice AAA + BBB = 1443, con A y B cifras. ¿Cuánto vale A + B?',
      datos: [D_CIF, D_POS3], figura: piz(['AAA', '+BBB'], '1443'),
      solucion: [{ texto: 'AAA es 111 veces A y BBB, 111 veces B.', ecuacion: ['111 × (', CA, ' + ', CB, ') = 1443'] },
        { texto: 'Se divide entre 111.', ecuacion: [CA, ' + ', CB, ' = 1443 ÷ 111 = ', F('13')] }],
      respuesta: [CA, ' + ', CB, ' = ', F('13')] }),
    ejemplo({ nivel: 2, titulo: 'Dos condiciones', caso: 'abba|99|5',
      enunciado: 'AB + BA = 99, y A es 5 más que B. ¿Qué número es AB?',
      datos: [D_CIF, D_POS], figura: piz(['AB', '+BA'], '99'),
      solucion: [{ texto: 'AB + BA es 11 veces A + B, así que A + B = 9.', ecuacion: [CA, ' + ', CB, ' = 99 ÷ 11 = 9'] },
        { texto: 'Dos cifras que suman 9, y una es 5 más que la otra: 7 y 2.', ecuacion: [CA, ' = 7', SEP, CB, ' = 2', SEP, 'AB = ', F('72')] }],
      respuesta: ['AB = ', F('72')] }),
    ejemplo({ nivel: 2, titulo: 'Tres veces una cifra', caso: 'a+a+a|ba',
      enunciado: 'En la pizarra dice A + A + A = BA, con A y B cifras distintas. ¿Qué cifra es A?',
      datos: [D_CIF, D_POS], figura: piz(['A', 'A', '+A'], 'BA'),
      solucion: [{ texto: 'BA es 10 veces B más A. Quitando una A de cada lado, quedan 2 veces A iguales a 10 veces B.', ecuacion: ['2 × ', CA, ' = 10 × ', CB] },
        { texto: 'B no puede ser 0 porque BA empieza con B; con B = 1, A = 5: 5 + 5 + 5 = 15.', ecuacion: [CA, ' = ', F('5')] }],
      respuesta: [CA, ' = ', F('5')] }),
    ejemplo({ nivel: 2, titulo: 'Un número que se repite', caso: 'abab|3737',
      enunciado: 'Si ABAB = 3737, ¿cuánto es ABAB ÷ AB?',
      datos: [D_POS, 'ABAB = 1000 × A + 100 × B + 10 × A + B.'], figura: piz(['ABAB'], '3737'),
      solucion: [{ texto: 'Se agrupan los lugares: AB vale 100 veces en las primeras dos cifras y una vez en las últimas.', ecuacion: ['ABAB = 100 × AB + AB = 101 × AB'] },
        { texto: 'Así, ABAB ÷ AB es 101 con cualquier pareja de cifras: 3737 ÷ 37 = 101.', ecuacion: ['ABAB ÷ AB = ', F('101')] }],
      respuesta: [F('101')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: B, D, A, E, C.
    ejemplo({ nivel: 3, titulo: 'Tres letras', caso: 'aa+bb+cc',
      enunciado: 'En la pizarra dice AA + BB + CC = ABC, con A, B y C cifras distintas. ¿Qué número es ABC?',
      datos: [D_CIF, D_POS, 'ABC = 100 × A + 10 × B + C.'], figura: piz(['AA', 'BB', '+CC'], 'ABC'),
      alternativas: ['189', '198', '99', '297', '891'], correcta: '198',
      solucion: [{ texto: 'AA + BB + CC es 11 veces A + B + C, que es como mucho 11 × 24 = 264. Así, ABC es múltiplo de 11 y A es 1 o 2.', ecuacion: ['ABC = 11 × (', CA, ' + ', CB, ' + C)'] },
        { texto: 'Probando los múltiplos de 11 entre 100 y 264, solo uno cumple: 198 = 11 × 18 y 1 + 9 + 8 = 18.', ecuacion: ['11 + 99 + 88 = ', F('198')] }],
      explica: '**A** cambia de lugar la B y la C; **C** no tiene tres cifras; **D** es 11 × 27, pero 2 + 9 + 7 = 18, no 27, y **E** es el reverso de la respuesta.',
      respuesta: [{ negrita: 'B' }, ', ', F('198')] }),
    ejemplo({ nivel: 3, titulo: 'Tres veces el mismo', caso: 'ab+ab+ab',
      enunciado: 'En la pizarra dice AB + AB + AB = CAB, con A, B y C cifras distintas. ¿Qué número es CAB?',
      datos: [D_CIF, D_POS, 'CAB = 100 × C + AB.'], figura: piz(['AB', 'AB', '+AB'], 'CAB'),
      alternativas: ['100', '120', '105', '150', '300'], correcta: '150',
      solucion: [{ texto: 'CAB es 100 veces C más AB. Si 3 veces AB es 100 veces C más AB, quitando AB queda que 2 veces AB es 100 veces C.', ecuacion: ['2 × AB = 100 × C'] },
        { texto: 'AB tiene dos cifras, así que C = 1 y AB = 50: 50 + 50 + 50 = 150.', ecuacion: ['CAB = ', F('150')] }],
      explica: '**A** toma CAB como 100 veces C, sin sumarle AB; **B** usa AB = 40, que da 120 y no termina en 40; **C** usa AB = 35, y **E** pone C = 3, que deja AB = 150, de tres cifras.',
      respuesta: [{ negrita: 'D' }, ', ', F('150')] }),
    ejemplo({ nivel: 3, titulo: 'Una suma de tres pisos', caso: 'aaa|738',
      enunciado: 'En la pizarra dice A + AA + AAA = 738, donde A es una cifra. ¿Cuánto vale A?',
      datos: [D_CIF, D_POS, D_POS3], figura: piz(['A', 'AA', '+AAA'], '738'),
      alternativas: ['6', '246', '8', '18', '123'], correcta: '6',
      solucion: [{ texto: 'A, AA y AAA valen 1, 11 y 111 veces A: juntos, 123 veces A.', ecuacion: ['123 × ', CA, ' = 738  ⇒  ', CA, ' = ', F('6')] }],
      explica: '**B** reparte 738 en tres partes iguales; **C** toma la cifra de las unidades, sin ver la llevada; **D** suma las cifras de 738, y **E** toma AA como 2 veces A y AAA como 3 veces A.',
      respuesta: [{ negrita: 'A' }, ', ', F('6')] }),
    ejemplo({ nivel: 3, titulo: 'Dos datos de las cifras', caso: 'aaabbb|1554|2',
      enunciado: 'En la pizarra dice AAA + BBB = 1554, y A es 2 más que B. ¿Cuánto vale A?',
      datos: [D_CIF, D_POS3], figura: piz(['AAA', '+BBB'], '1554'),
      alternativas: ['14', '7', '6', '12', '8'], correcta: '8',
      solucion: [{ texto: 'AAA + BBB es 111 veces A + B.', ecuacion: [CA, ' + ', CB, ' = 1554 ÷ 111 = 14'] },
        { texto: 'Dos cifras que suman 14, y una es 2 más que la otra: 8 y 6.', ecuacion: [CA, ' = ', F('8'), SEP, CB, ' = 6'] }],
      explica: '**A** da A + B; **B** reparte 14 en partes iguales y olvida que A es 2 más que B; **C** da B, y **D** resta 2 a 14.',
      respuesta: [{ negrita: 'E' }, ', ', F('8')] }),
    ejemplo({ nivel: 3, titulo: 'La mochila y el cuaderno', caso: 'ab+b|ba',
      enunciado: 'Una mochila cuesta S/ AB y un cuaderno, S/ B. Juntos cuestan S/ BA, con A y B cifras distintas. ¿Cuánto cuesta la mochila?',
      datos: [D_CIF, D_POS], figura: piz(['AB', '+B'], 'BA', { meta: 'Precios en soles' }),
      alternativas: ['S/ 98', 'S/ 9', 'S/ 89', 'S/ 78', 'S/ 45'], correcta: 'S/ 89',
      solucion: [{ texto: 'Con el valor de lugar: 10 veces A más 2 veces B es 10 veces B más A.', ecuacion: ['10 × ', CA, ' + 2 × ', CB, ' = 10 × ', CB, ' + ', CA, '  ⇒  9 × ', CA, ' = 8 × ', CB] },
        { texto: 'Con cifras, eso solo pasa con A = 8 y B = 9: 89 + 9 = 98.', ecuacion: ['AB = ', F('89')] }],
      explica: '**A** da lo que cuestan juntos; **B** da el cuaderno; **D** prueba A = 7 y B = 8, que da 78 + 8 = 86, no 87, y **E** reparte 90 entre dos.',
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 89')] }),
  ];
  cripto.ejemplos = EJEMPLOS_CR;
  juntar('criptoaritmetica', EJEMPLOS_CR, ['abba|132', 'abba|121']);

  // ====================================================================================================================
  // ---------- Idea 6: ¿alcanza para una sola respuesta? ----------
  // Objeto de la primera pantalla: la alcancía de Lucía con monedas de S/ 2 y S/ 5 (arit-razona, escena «alcancia»).
  // Cambia: cuántas monedas de S/ 5 hay. · Permanece: los S/ 31. · Progresa: si el resto sale con monedas de S/ 2 y cuántas
  // monedas son. · Se reserva: que un total solo puede dejar varios casos (Predice). · Debe verse: hay varios casos.
  const J6_T = 31, J6_META = 11;
  // Los casos: [monedas de b, monedas de a] con a·m + b·k = T, todos.
  const casos6 = (T_, a, b) => { const out = []; for (let k = 0; k * b <= T_; k++) if ((T_ - b * k) % a === 0) out.push([k, (T_ - b * k) / a]); return out; };
  const caja = (cartel, f2_, f5_, nota, o = {}) => fig(Object.assign({ escena: 'alcancia', cartel, filas: [
    { valor: '2', n: f2_, papel: 'dato', rotulo: f2_ === '?' ? 'de S/ 2' : `${f2_} de S/ 2` },
    { valor: '5', n: f5_, papel: 'factor', rotulo: f5_ === '?' ? 'de S/ 5' : `${f5_} de S/ 5` }], nota }, o));
  const D_DOS = 'Dos casos que cumplen todos los datos y dan respuestas distintas: los datos no alcanzan.';
  const D_MON = 'Las monedas valen S/ 2 y S/ 5; la cantidad de cada clase es un número entero, desde 0.';
  const D_CIF6 = 'A y B son cifras de 1 a 9 (pueden ser iguales); AB + BA = 11 × (A + B).';
  const PAR6 = [[2, 5, 'monedas de S/ 2 y de S/ 5', 'de S/ 5', 'S/'], [3, 5, 'entradas de S/ 3 y de S/ 5', 'de S/ 5', 'S/']];
  function caso6(r, tipo, alto, idea = 'suficiencia') {
    for (let i = 0; i < 600; i++) {
      if (tipo === 'maneras') {
        const T_ = alto ? r.ent(30, 60) : r.ent(14, 29), cs = casos6(T_, 2, 5);
        if (cs.length < 2 || usado(idea, `maneras|${T_}`)) continue;
        return { tipo, T: T_, cs, res: cs.length };
      }
      if (tipo === 'dato') {
        const T_ = alto ? r.ent(30, 60) : r.ent(20, 29), cs = casos6(T_, 2, 5);
        if (cs.length < 3 || usado(idea, `dato|${T_}`)) continue;
        const elegido = r.elegir(cs.filter(c => c[0] > 0 && c[1] > 0)), total = elegido[0] + elegido[1];
        return { tipo, T: T_, cs, elegido, total, res: elegido[0] };
      }
      const s = alto ? r.ent(10, 17) : r.ent(3, 9), pares = [];
      for (let a = 1; a <= 9; a++) if (s - a >= 1 && s - a <= 9) pares.push([a, s - a]);
      if (usado(idea, `cuenta|${11 * s}`)) continue;
      return { tipo: 'cuenta', S: 11 * s, s, pares, res: pares.length };
    }
    throw new Error('caso6');
  }
  const enun6 = k => (k.tipo === 'maneras' ? `En una alcancía hay S/ ${k.T}, solo en monedas de S/ 2 y de S/ 5. ¿Cuántos casos distintos hay? Una clase de moneda puede faltar.`
    : k.tipo === 'dato' ? `En una alcancía hay S/ ${k.T}, solo en monedas de S/ 2 y de S/ 5. ¿Cuál de estos datos alcanza para saber cuántas monedas de S/ 5 hay?`
      : `En la pizarra dice AB + BA = ${k.S}. ¿Cuántos números AB distintos cumplen, con A y B cifras de 1 a 9?`);
  const datos6 = k => (k.tipo === 'cuenta' ? [D_CIF6, D_DOS] : [D_MON, D_DOS]);
  const fig6 = k => (k.tipo === 'cuenta' ? piz(['AB', '+BA'], String(k.S)) : caja(`S/ ${k.T}`, '?', '?', '¿Cuántos casos?'));
  function opciones6(k) {
    if (k.tipo === 'maneras') {
      const sinCero = k.cs.filter(c => c[0] > 0 && c[1] > 0).length;
      return opciones(k.res, [
        { id: 'unica', valor: 1, error: 'RN-UNICA', siFuera: 'Encontrar un caso que cumple está bien, pero hay que seguir buscando: con más o menos monedas de S/ 5 puede salir otro.' },
        { id: 'cero', valor: sinCero !== k.res ? sinCero : NaN, error: 'RN-CERO', siFuera: 'Los casos con las dos clases están bien contados, pero el enunciado deja que una clase falte: el caso con 0 de una clase también cuenta.' },
        { id: 'todos', valor: Math.floor(k.T / 5) + 1, error: 'RN-TODO', siFuera: `Probar 0, 1, 2… monedas de S/ 5 está bien, pero no todas dejan un resto que se pague con monedas de S/ 2: el resto tiene que ser par.` },
        { id: 'menos', valor: k.res - 1, error: 'RN-UNICA', siFuera: 'La búsqueda va bien, pero se quedó corta: hay que probar hasta que las monedas de S/ 5 pasen del total.' },
      ], v => `${f0(v)} ${v === 1 ? 'caso' : 'casos'}`);
    }
    if (k.tipo === 'cuenta') {
      return opciones(k.res, [
        { id: 'unica', valor: 1, error: 'RN-UNICA', siFuera: 'Encontrar un número que cumple está bien, pero A + B puede repartirse de varias maneras: cada reparto da otro AB.' },
        { id: 'orden', valor: Math.ceil(k.res / 2), error: 'RN-ORDEN', siFuera: 'Buscar las parejas que suman lo pedido está bien, pero AB y BA son números distintos: cada pareja cuenta en los dos órdenes.' },
        { id: 'cero', valor: k.res + (k.s <= 9 ? 1 : 0), error: 'RN-CERO', siFuera: 'Contar las parejas está bien, pero una cifra 0 no sirve: AB o BA empezaría con 0 y no tendría dos cifras.' },
        { id: 'todo', valor: k.s, error: 'RN-TODO', siFuera: `Ver que A + B = ${k.s} está bien, pero se pregunta cuántos números AB cumplen, no cuánto suman sus cifras.` },
      ], v => `${f0(v)} ${v === 1 ? 'número' : 'números'}`);
    }
    // 'dato': la correcta es el total de monedas del caso elegido (si deja uno solo); las demás dejan dos o más casos.
    const otros = [
      { id: 'mas', txt: 'Hay más monedas de S/ 2 que de S/ 5', ok: c => c[1] > c[0] },
      { id: 'cada', txt: 'Hay monedas de las dos clases', ok: c => c[0] > 0 && c[1] > 0 },
      { id: 'par', txt: `Las monedas de S/ 5 son un número ${k.cs[0][0] % 2 === 0 ? 'par' : 'impar'}`, ok: c => c[0] % 2 === k.cs[0][0] % 2 },
      { id: 'menos', txt: `Hay menos de ${k.cs[0][0] + k.cs[0][1] + 1} monedas`, ok: c => c[0] + c[1] < k.cs[0][0] + k.cs[0][1] + 1 },
    ];
    const ops = [{ id: 'c', texto: `Hay ${k.total} monedas en total`, correcta: true }];
    for (const o of otros) {
      if (ops.length >= 4) break;
      const n_ = k.cs.filter(o.ok).length;
      if (n_ >= 2) ops.push({ id: o.id, texto: o.txt, error: 'RN-UNICA', siFuera: `Es un dato cierto en algunos casos, pero no deja uno solo: con él siguen ${n_} casos posibles, y dan cantidades distintas de monedas de S/ 5.` });
    }
    return ops;
  }
  const suf = {
    id: 'suficiencia',
    titulo: '¿Alcanza para una sola respuesta?',
    pregunta: '¿Cómo sé si los datos alcanzan para una sola respuesta?',
    temas: ['Suficiencia de datos'],
    pieza: PZ,
    aprendizaje: 'Si dos casos cumplen todos los datos y responden distinto, los datos no alcanzan; para que alcancen, solo un caso debe cumplir.',
    actividad: 'Probar cuántas monedas de S/ 5 hay en la alcancía y ver qué casos sirven.',
    // Lee: la alcancía, qué es un caso (con otro total). No dice que el total solo deja varios casos (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La alcancía de Lucía', texto: 'En la alcancía de Lucía solo hay monedas de S/ 2 y de S/ 5. Al romperla, cuenta S/ 31. Quiere saber cuántas monedas de cada clase tenía.',
          pieza: PZ, dibujo: caja('S/ 31', '?', '?') },
        { titulo: 'Un caso', texto: 'Un caso es una manera de cumplir todos los datos a la vez. Con S/ 9 en monedas de S/ 2 y de S/ 5, un caso es: dos de S/ 2 y una de S/ 5.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige cuántas monedas de S/ 5 hay y mira si lo que falta se paga con monedas de S/ 2. Cuenta las monedas de cada caso.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La alcancía tiene S/ 31 en monedas de S/ 2 y de S/ 5. Elige cuántas son de S/ 5.',
      mision: {
        texto: 'Junta los S/ 31 con 11 monedas en total.',
        logrado: v => (J6_T - 5 * v.k) % 2 === 0 && v.k + (J6_T - 5 * v.k) / 2 === J6_META,
        bien: ['Listo: 11 monedas. ¿Hay otros casos que también suman S/ 31?'],
      },
      voz: 'Prueba varias cantidades: puede servir más de una.',
      leyenda: [
        { s: 'S/ 2', t: 'moneda de dos soles, en naranja' },
        { s: 'S/ 5', t: 'moneda de cinco soles, en turquesa' },
      ],
      controles: [{ id: 'k', etiqueta: 'Monedas de S/ 5', color: 'c-i', min: 0, max: 6, paso: 1, inicio: 0, unidad: '', decimales: 0 }],
      dibujo: v => { const resto = J6_T - 5 * v.k, ok = resto % 2 === 0; return { datos: ok ? { escena: 'alcancia', cartel: `S/ ${J6_T}`, filas: [{ valor: '2', n: resto / 2, papel: 'dato', rotulo: `${resto / 2} de S/ 2` }, { valor: '5', n: v.k, papel: 'factor', rotulo: `${v.k} de S/ 5` }], nota: `${v.k + resto / 2} monedas en total` }
        : { escena: 'alcancia', cartel: `S/ ${J6_T}`, filas: [{ valor: '2', n: '?', papel: 'dato', rotulo: 'de S/ 2' }, { valor: '5', n: v.k, papel: 'factor', rotulo: `${v.k} de S/ 5` }], nota: 'Este caso no sirve' }, estado: {} }; },
      lectura: v => { const resto = J6_T - 5 * v.k; return resto % 2 === 0 ? [I(`${v.k} de S/ 5`), ' y ', O(`${resto / 2} de S/ 2`), `: ${5 * v.k} + ${resto} = 31`] : [I(`${v.k} de S/ 5`), `: faltan ${resto}, que es impar`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Otra alcancía tiene S/ 23, solo en monedas de S/ 2 y de S/ 5. ¿Cuántas monedas de S/ 5 tiene?',
      datos: ['Las monedas valen S/ 2 y S/ 5.', 'No se sabe cuántas monedas hay en total.'],
      voz: 'Antes de responder, busca si hay otro caso.',
      opciones: [
        { id: 'c', texto: 'No se puede saber: pueden ser 1 o 3', correcta: true },
        { id: 'uno', texto: 'Una moneda de S/ 5', error: 'RN-UNICA', siFuera: 'Una de S/ 5 y nueve de S/ 2 suman 23, y eso está bien comprobado. Pero tres de S/ 5 y cuatro de S/ 2 también: un caso no prueba que sea el único.' },
        { id: 'tres', texto: 'Tres monedas de S/ 5', error: 'RN-UNICA', siFuera: 'Tres de S/ 5 y cuatro de S/ 2 suman 23, bien. Pero una de S/ 5 y nueve de S/ 2 también cumplen: con los datos no se sabe cuál es.' },
        { id: 'par', texto: 'Ninguna: 23 es impar', error: 'RN-PAR', siFuera: 'Es cierto que solo con monedas de S/ 2 no se llega a un impar. Pero una moneda de S/ 5 lo vuelve impar: 5 + 18 = 23.' },
      ],
      dibujo: caja('S/ 23', '?', '?', '¿Cuántas de S/ 5?'),
      revelar: caja('S/ 23', '?', '?', [{ t: '1 de S/ 5 y 9 de S/ 2', papel: 'seguro' }, { t: '3 de S/ 5 y 4 de S/ 2', papel: 'seguro' }]),
      coincide: 'Coincide: 5 + 18 = 23 y 15 + 8 = 23. Los dos casos cumplen todo y dan respuestas distintas.',
      noCoincide: 'Revisemos: prueba 0, 1, 2, 3 y 4 monedas de S/ 5, y mira cuándo lo que falta es par.',
    },
    mira: {
      haz: ['Prueba con una de S/ 5', 'Prueba con dos y con tres', 'Prueba con cuatro y cinco', 'Cuenta los casos'],
      pieza: PZ,
      datos: { escena: 'alcancia', cartel: 'S/ 23', filas: [], nota: [
        { t: '0 de S/ 5: faltan 23, impar' }, { t: '1 de S/ 5: faltan 18 → 9 de S/ 2', papel: 'factor', desde: 1 }, { t: '2 de S/ 5: faltan 13, impar', desde: 2 },
        { t: '3 de S/ 5: faltan 8 → 4 de S/ 2', papel: 'factor', desde: 2 }, { t: '4 de S/ 5: faltan 3, impar', desde: 3 }, { t: 'Dos casos: no alcanza', papel: 'seguro', desde: 4 }] },
      voz: 'Primero todos los casos; después, la respuesta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Se prueban todas las cantidades de monedas de S/ 5. Con ninguna, faltan S/ 23, que es impar: no se paga con monedas de S/ 2.' },
        { estado: { corte: 1 }, texto: 'Con una de S/ 5 faltan 18, que son 9 monedas de S/ 2. Es un caso.', ecuacion: ['23 − 5 = 18', SEP, '18 ÷ 2 = 9'] },
        { estado: { corte: 2 }, texto: 'Con dos faltan 13, impar. Con tres faltan 8, que son 4 monedas de S/ 2: otro caso.', ecuacion: ['23 − 15 = 8', SEP, '8 ÷ 2 = 4'] },
        { estado: { corte: 3 }, texto: 'Con cuatro faltan 3, impar, y con cinco ya se pasa de 23. No hay más casos.' },
        { estado: { corte: 4 }, texto: 'Dos casos cumplen todos los datos y dan respuestas distintas, 1 y 3: los datos no alcanzan para una sola.' },
      ],
    },
    regla: {
      texto: 'Para decir que los datos no alcanzan, basta mostrar dos casos que cumplen todos los datos y dan respuestas distintas. Para decir que alcanzan, hay que asegurarse de que un solo caso los cumple: probando todos o con una regla. Encontrar un caso que cumple no prueba que sea el único.',
      ecuacion: ['1 × ', I('5'), ' + 9 × ', O('2'), ' = 23', SEP, '3 × ', I('5'), ' + 4 × ', O('2'), ' = 23'],
      condicion: 'se buscan todos los casos posibles: cantidades enteras y desde 0, y en las sumas con letras, cifras de 0 a 9. Un dato más, como el total de monedas, puede dejar un solo caso.',
      voz: 'Un caso que cumple no basta: busca el segundo.',
      dibujo: caja('S/ 23', '?', '?', [{ t: '1 de S/ 5 y 9 de S/ 2', papel: 'seguro' }, { t: '3 de S/ 5 y 4 de S/ 2', papel: 'seguro' }]),
    },
    // En el mundo: el FBI compara 20 lugares (loci) del ADN desde el 1 de enero de 2017; antes, 13 (FBI, preguntas
    // frecuentes sobre CODIS y NDIS). Usa la regla de la idea (dos casos compatibles: los datos no alcanzan).
    mundo: {
      hecho: 'El ADN se compara en 20 lugares, no en uno',
      parrafos: [
        'Para saber si una muestra de ADN es de una persona, o si dos personas son parientes, los laboratorios no leen todo el ADN: comparan unos pocos lugares donde las personas suelen ser distintas. El banco nacional de ADN de Estados Unidos usa 20 de esos lugares desde 2017; antes usaba 13.',
        ['Si se miraran pocos lugares, dos personas distintas podrían coincidir en todos, y la muestra sería compatible con las dos:',
          { linea: ['dos personas compatibles  →  no se sabe de quién es'] },
          'Por eso se usan muchos lugares: con 20, es muy difícil que dos personas sin parentesco coincidan en todos.'],
      ],
      pregunta: {
        texto: 'Un laboratorio revisa 3 lugares del ADN de una muestra, y la muestra coincide con dos personas en los 3. Con la regla de esta idea, ¿qué se puede asegurar?',
        opciones: [
          { id: 'c', texto: 'Todavía no se sabe de cuál de las dos es', correcta: true },
          { id: 'primera', texto: 'Es de la primera persona que se revisó', error: 'RN-UNICA', siFuera: 'Que la primera coincida es cierto, pero la segunda también: un caso que cumple no prueba que sea el único.' },
          { id: 'ninguna', texto: 'No es de ninguna de las dos', error: 'RN-NINGUNO', siFuera: 'Dudar es buena idea, pero las dos cumplen todos los datos revisados: ninguna queda descartada. Falta revisar más lugares.' },
        ],
        porque: 'Hay dos casos compatibles con todos los datos, y dan respuestas distintas: los datos no alcanzan. Hay que revisar más lugares hasta que solo una persona coincida.',
      },
      fuente: 'FBI, «FAQ on CODIS and NDIS» (banco nacional de ADN de EE. UU.): desde el 1 ene 2017 se usan 20 lugares (loci); antes, 13.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['maneras', 'dato', 'cuenta'][s % 3];
        const k = caso6(r, tipo, false);
        if (tipo === 'cuenta') {
          return {
            enunciado: enun6(k), datos: datos6(k), dibujo: fig6(k),
            pasos: [
              { tipo: 'pide', texto: 'Piden cuántos números AB distintos cumplen la suma.' },
              { tipo: 'datos', texto: `AB + BA = ${k.S}, y A y B van de 1 a 9.` },
              { tipo: 'regla', texto: 'AB + BA es 11 veces A + B. Hay que contar todos los casos, no quedarse con el primero.' },
              { tipo: 'cuentas', texto: `A + B = ${k.S} ÷ 11 = ${k.s}. Las parejas que suman eso: ${k.pares.map(p => `${p[0]}${p[1]}`).join(', ')}.`, ecuacion: [CA, ' + ', CB, ` = ${k.s}`] },
              { tipo: 'sentido', texto: `Cada pareja da otro número AB, y cada uno cumple: por ejemplo, ${k.pares[0][0]}${k.pares[0][1]} + ${k.pares[0][1]}${k.pares[0][0]} = ${k.S}.` },
            ],
            respuesta: [F(`${k.res} ${k.res === 1 ? 'número' : 'números'}`)],
          };
        }
        if (tipo === 'dato') {
          return {
            enunciado: `En una alcancía hay S/ ${k.T}, solo en monedas de S/ 2 y de S/ 5, y en total hay ${k.total} monedas. ¿Cuántas monedas de S/ 5 hay?`,
            datos: [D_MON, D_DOS],
            dibujo: caja(`S/ ${k.T}`, '?', '?', `${k.total} monedas en total`),
            pasos: [
              { tipo: 'pide', texto: 'Piden cuántas monedas de S/ 5 hay.' },
              { tipo: 'datos', texto: `Hay S/ ${k.T} y ${k.total} monedas. Solo con el total en soles habría ${k.cs.length} casos.` },
              { tipo: 'regla', texto: 'Busco todos los casos que cumplen los dos datos: si queda uno solo, los datos alcanzan.' },
              { tipo: 'cuentas', texto: `Los casos de S/ ${k.T} tienen ${k.cs.map(c => c[0] + c[1]).join(', ')} monedas; solo uno tiene ${k.total}.`, ecuacion: [`${k.elegido[0]} × `, I('5'), ` + ${k.elegido[1]} × `, O('2'), ` = ${k.T}`] },
              { tipo: 'sentido', texto: `Con ${k.total} monedas queda un solo caso, así que la respuesta es única.` },
            ],
            respuesta: [F(`${k.elegido[0]} de S/ 5`)],
          };
        }
        return {
          enunciado: enun6(k), datos: datos6(k), dibujo: fig6(k),
          pasos: [
            { tipo: 'pide', texto: `Piden cuántos casos distintos suman S/ ${k.T}.` },
            { tipo: 'datos', texto: 'Monedas de S/ 2 y de S/ 5, y una clase puede faltar.' },
            { tipo: 'regla', texto: 'Pruebo todas las cantidades de monedas de S/ 5: sirve cada una que deja un resto par.' },
            { tipo: 'cuentas', texto: `Sirven ${k.cs.map(c => c[0]).join(', ')} monedas de S/ 5.`, ecuacion: [k.cs.map(c => `${c[0]} × 5 + ${c[1]} × 2`).join(SEP), ` = ${k.T}`] },
            { tipo: 'sentido', texto: `Con más monedas de S/ 5 que ${Math.floor(k.T / 5)} se pasa del total: no hay más casos.` },
          ],
          respuesta: [F(`${k.res} casos`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 cuántos casos · 1 qué dato alcanza · 2 cuántos números AB (nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: 'Busca todos los casos antes de responder.',
      generar(s) {
        const r = azar(s), tipo = ['maneras', 'dato', 'cuenta'][s % 3];
        const { c: k, ops } = conOpciones(() => caso6(r, tipo, true), opciones6, tipo === 'dato' ? 3 : 4);
        return {
          pregunta: enun6(k), datos: datos6(k), dibujo: fig6(k), opciones: ops,
          solucion: tipo === 'dato' ? { texto: `Solo con S/ ${k.T} hay ${k.cs.length} casos, con ${k.cs.map(c => c[0] + c[1]).join(', ')} monedas. El total de monedas deja uno solo.`, ecuacion: [`${k.elegido[0]} × `, I('5'), ` + ${k.elegido[1]} × `, O('2'), ` = ${k.T}`] }
            : tipo === 'cuenta' ? { texto: `A + B = ${k.s}; cada pareja de cifras da otro número: ${k.pares.map(p => `${p[0]}${p[1]}`).join(', ')}.`, ecuacion: [CA, ' + ', CB, ` = ${k.S} ÷ 11 = ${k.s}`] }
              : { texto: `Sirven ${k.cs.map(c => c[0]).join(', ')} monedas de S/ 5: las que dejan un resto par.`, ecuacion: [`${k.res} casos`] },
        };
      },
    },
  };

  // ---------- Ejemplos resueltos de «¿Alcanza para una sola respuesta?» ----------
  // Comprobados al cargar (casos6, todos los casos) y aparte en scratchpad e11/aritmetica/cuentas.py (fuerza bruta):
  // 1 → no (0 o 2) · 2 → sí, 1 · 3 → 3 · 4 → no (0, 2 o 4) · 5 → 3 · 6 → 3 · 7 → no (1 o 3) · 8 → 8 · 9 → 3 · 10 → 5 ·
  // 11 → 11 monedas (A) · 12 → 8 (C) · 13 → 7 (E) · 14 → no, 3 números (B) · 15 → 4 (D).
  const cs6 = (T_, a, b) => casos6(T_, a, b).map(c => c.join('-')).join(',');
  if (cs6(12, 2, 5) !== '0-6,2-1' || cs6(9, 2, 5) !== '1-2' || casos6(20, 2, 5).length !== 3 || cs6(26, 2, 5) !== '0-13,2-8,4-3'
    || casos6(23, 2, 5).filter(c => c[0] + c[1] === 7).map(c => c[0]).join() !== '3' || casos6(23, 2, 5).filter(c => c[1] > c[0]).length !== 2
    || casos6(30, 3, 5).filter(c => c[0] > 0 && c[1] > 0).map(c => c[0]).join() !== '3' || casos6(40, 2, 5).length !== 5
    || casos6(31, 2, 5).filter(c => c[0] + c[1] === 11).map(c => c[0]).join() !== '3' || casos6(47, 2, 5).filter(c => c[0] + c[1] === 13).map(c => c[0]).join() !== '7'
    || casos6(50, 2, 5).filter(c => c[0] + c[1] === 19).map(c => c[0]).join() !== '4') throw new Error('ejemplos de la idea 6');
  const EJEMPLOS_SU = [
    ejemplo({ nivel: 1, titulo: 'Dos casos', caso: 'mon|12',
      enunciado: 'En una alcancía hay S/ 12, solo en monedas de S/ 2 y de S/ 5. ¿Alcanza ese dato para saber cuántas monedas de S/ 5 hay?',
      datos: [D_MON, D_DOS], figura: caja('S/ 12', '?', '?'),
      solucion: [{ texto: 'Dos casos cumplen: ninguna de S/ 5 y seis de S/ 2, o dos de S/ 5 y una de S/ 2.', ecuacion: ['6 × ', O('2'), ' = 12', SEP, '2 × ', I('5'), ' + 1 × ', O('2'), ' = 12'] }],
      respuesta: [F('No: pueden ser 0 o 2')] }),
    ejemplo({ nivel: 1, titulo: 'Un solo caso', caso: 'mon|9',
      enunciado: 'En una alcancía hay S/ 9, solo en monedas de S/ 2 y de S/ 5. ¿Cuántas monedas de S/ 5 hay?',
      datos: [D_MON, D_DOS], figura: caja('S/ 9', '?', '?'),
      solucion: [{ texto: 'Con ninguna de S/ 5 faltan 9, impar; con una faltan 4, que son dos de S/ 2; con dos ya se pasa. Hay un solo caso.', ecuacion: ['1 × ', I('5'), ' + 2 × ', O('2'), ' = 9'] }],
      respuesta: [F('1 moneda de S/ 5')] }),
    ejemplo({ nivel: 1, titulo: 'Contar los casos', caso: 'maneras|20',
      enunciado: 'En una alcancía hay S/ 20, solo en monedas de S/ 2 y de S/ 5. ¿Cuántos casos distintos hay? Una clase de moneda puede faltar.',
      datos: [D_MON, D_DOS], figura: caja('S/ 20', '?', '?'),
      solucion: [{ texto: 'Sirven 0, 2 o 4 monedas de S/ 5: dejan 20, 10 y 0 soles, que son pares.', ecuacion: ['0 + 10 × ', O('2'), SEP, '2 × ', I('5'), ' + 5 × ', O('2'), SEP, '4 × ', I('5')] }],
      respuesta: [F('3 casos')] }),
    ejemplo({ nivel: 1, titulo: 'Un caso no basta', caso: 'mon|26',
      enunciado: 'Juan ve que 4 monedas de S/ 5 y 3 de S/ 2 suman S/ 26, lo que hay en su alcancía. ¿Prueba eso que tiene 4 monedas de S/ 5?',
      datos: [D_MON, D_DOS], figura: caja('S/ 26', 3, 4),
      solucion: [{ texto: 'Su caso cumple, pero hay otros: 2 de S/ 5 y 8 de S/ 2, o 13 de S/ 2 y ninguna de S/ 5.', ecuacion: ['2 × ', I('5'), ' + 8 × ', O('2'), ' = 26'] }],
      respuesta: [F('No: también 0 o 2 de S/ 5')] }),
    ejemplo({ nivel: 1, titulo: 'Cifras que suman tres', caso: 'ab|3',
      enunciado: '¿Cuántos números de dos cifras tienen cifras que suman 3?',
      datos: ['Un número de dos cifras no empieza con 0.'], figura: piz(['AB'], '?', { nota: 'A + B = 3' }),
      solucion: [{ texto: 'Se prueban todas las primeras cifras posibles: 1, 2 y 3. La segunda es lo que falta para 3.', ecuacion: ['12', SEP, '21', SEP, '30'] }],
      respuesta: [F('3 números')] }),
    ejemplo({ nivel: 2, titulo: 'Con el total de monedas', caso: 'dato|23|7',
      enunciado: 'En una alcancía hay S/ 23, solo en monedas de S/ 2 y de S/ 5, y en total hay 7 monedas. ¿Cuántas monedas de S/ 5 hay?',
      datos: [D_MON, D_DOS], figura: caja('S/ 23', '?', '?', '7 monedas en total'),
      solucion: [{ texto: 'Solo con S/ 23 hay dos casos: 1 de S/ 5 y 9 de S/ 2 (10 monedas), o 3 de S/ 5 y 4 de S/ 2.', ecuacion: ['3 + 4 = 7', SEP, '1 + 9 = 10'] },
        { texto: 'Con 7 monedas queda uno solo.', ecuacion: ['3 × ', I('5'), ' + 4 × ', O('2'), ' = 23'] }],
      respuesta: [F('3 monedas de S/ 5')] }),
    ejemplo({ nivel: 2, titulo: 'Un dato que no ayuda', caso: 'dato|23|mas',
      enunciado: 'En una alcancía hay S/ 23 en monedas de S/ 2 y de S/ 5, y hay más monedas de S/ 2 que de S/ 5. ¿Alcanza para saber cuántas hay de S/ 5?',
      datos: [D_MON, D_DOS], figura: caja('S/ 23', '?', '?'),
      solucion: [{ texto: 'Los casos de S/ 23 son 1 de S/ 5 con 9 de S/ 2, y 3 de S/ 5 con 4 de S/ 2.', ecuacion: ['9 > 1', SEP, '4 > 3'] },
        { texto: 'Los dos cumplen el dato nuevo: siguen quedando dos casos.' }],
      respuesta: [F('No: pueden ser 1 o 3')] }),
    ejemplo({ nivel: 2, titulo: 'Cuántos números', caso: 'cuenta|121',
      enunciado: 'En la pizarra dice AB + BA = 121. ¿Cuántos números AB distintos cumplen, con A y B cifras de 1 a 9?',
      datos: [D_CIF6, D_DOS], figura: piz(['AB', '+BA'], '121'),
      solucion: [{ texto: 'A + B = 121 ÷ 11 = 11.', ecuacion: [CA, ' + ', CB, ' = 11'] },
        { texto: 'A puede ser de 2 a 9, y B es lo que falta: 29, 38, 47, 56, 65, 74, 83 y 92.' }],
      respuesta: [F('8 números')] }),
    ejemplo({ nivel: 2, titulo: 'Entradas de dos precios', caso: 'entradas|30',
      enunciado: 'En una función se juntaron S/ 30 con entradas de S/ 3 y de S/ 5, y se vendieron de las dos clases. ¿Cuántas entradas de S/ 5 se vendieron?',
      datos: ['Las entradas cuestan S/ 3 y S/ 5; se vendió al menos una de cada clase.', D_DOS], figura: fig({ escena: 'corral', meta: 'S/ 30 en entradas', muestras: [{ icono: 'boleto', t: 'entrada: S/ 3', papel: 'dato' }, { icono: 'boleto', t: 'entrada: S/ 5', papel: 'factor' }], nota: '¿Cuántas de S/ 5?' }),
      solucion: [{ texto: 'Con S/ 30 sirven 0, 3 o 6 de S/ 5: dejan 30, 15 y 0 soles, múltiplos de 3.', ecuacion: ['0', SEP, '3', SEP, '6'] },
        { texto: 'Con al menos una de cada clase solo queda el del medio.', ecuacion: ['3 × ', I('5'), ' + 5 × ', O('3'), ' = 30'] }],
      respuesta: [F('3 entradas de S/ 5')] }),
    ejemplo({ nivel: 2, titulo: 'Cinco casos', caso: 'maneras|40',
      enunciado: 'En una alcancía hay S/ 40, solo en monedas de S/ 2 y de S/ 5. ¿Cuántos casos distintos hay? Una clase de moneda puede faltar.',
      datos: [D_MON, D_DOS], figura: caja('S/ 40', '?', '?'),
      solucion: [{ texto: 'Las monedas de S/ 5 tienen que dejar un resto par: sirven 0, 2, 4, 6 y 8.', ecuacion: ['8 × ', I('5'), ' = 40'] },
        { texto: 'Con 1, 3, 5 o 7 el resto es impar, y con más de 8 se pasa.' }],
      respuesta: [F('5 casos')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: A, C, E, B, D.
    ejemplo({ nivel: 3, titulo: 'Qué dato alcanza', caso: 'dato|31',
      enunciado: 'Una alcancía tiene S/ 31 en monedas de S/ 2 y de S/ 5. ¿Cuál de estos datos alcanza para saber cuántas monedas de S/ 5 hay?',
      datos: [D_MON, D_DOS], figura: caja('S/ 31', '?', '?'),
      alternativas: ['Hay 11 monedas en total', 'Hay más de S/ 2 que de S/ 5', 'Hay de las dos clases', 'Las de S/ 5 son impares', 'Hay menos de 15 monedas'], correcta: 'Hay 11 monedas en total',
      solucion: [{ texto: 'Solo con S/ 31 hay tres casos: 1, 3 o 5 monedas de S/ 5, con 14, 11 y 8 monedas en total.', ecuacion: ['5 + 26', SEP, '15 + 16', SEP, '25 + 6'] },
        { texto: 'Con 11 monedas queda un solo caso: 3 de S/ 5 y 8 de S/ 2.' }],
      explica: '**B** deja dos casos (1 y 3); **C**, **D** y **E** dejan los tres.',
      respuesta: [{ negrita: 'A' }, ', ', F('11 monedas en total')] }),
    ejemplo({ nivel: 3, titulo: 'Contar sin repetir', caso: 'cuenta|99',
      enunciado: 'En la pizarra dice AB + BA = 99. ¿Cuántos números AB distintos cumplen, con A y B cifras de 1 a 9?',
      datos: [D_CIF6, D_DOS], figura: piz(['AB', '+BA'], '99'),
      alternativas: ['1', '9', '8', '4'], correcta: '8',
      solucion: [{ texto: 'A + B = 99 ÷ 11 = 9. A va de 1 a 8, y B es lo que falta.', ecuacion: [CA, ' + ', CB, ' = 9'] },
        { texto: 'Son 18, 27, 36, 45, 54, 63, 72 y 81: AB y BA cuentan por separado.' }],
      explica: '**A** se queda con el primero que encuentra; **B** cuenta 90, pero BA = 09 no tiene dos cifras, y **D** cuenta 18 y 81 como uno solo.',
      respuesta: [{ negrita: 'C' }, ', ', F('8 números')] }),
    ejemplo({ nivel: 3, titulo: 'Total y monedas', caso: 'dato|47|13',
      enunciado: 'Una alcancía tiene S/ 47 en monedas de S/ 2 y de S/ 5, y hay 13 monedas en total. ¿Cuántas monedas de S/ 5 hay?',
      datos: [D_MON, D_DOS], figura: caja('S/ 47', '?', '?', '13 monedas en total'),
      alternativas: ['No se puede saber', '6', '21', '13', '7'], correcta: '7',
      solucion: [{ texto: 'Con los dos datos alcanza. Por falsa suposición: 13 monedas de S/ 2 darían 26; faltan 21, y cada canje suma 3.', ecuacion: [X, ' = ', fr(['47 − 13 × ', O('2')], [I('5'), ' − ', O('2')]), ' = ', F('7')] }],
      explica: '**A** cree que falta un dato, pero el total de monedas deja un solo caso; **B** da las monedas de S/ 2; **C** da lo que falta, en soles, y **D** da el total de monedas.',
      respuesta: [{ negrita: 'E' }, ', ', F('7 monedas de S/ 5')] }),
    ejemplo({ nivel: 3, titulo: 'Una condición más', caso: 'cuenta|143|mayor',
      enunciado: 'En la pizarra dice AB + BA = 143, y A es mayor que B. ¿Alcanzan esos datos para saber qué número es AB?',
      datos: [D_CIF6, D_DOS], figura: piz(['AB', '+BA'], '143'),
      alternativas: ['Sí: es 94', 'No: hay 3 números posibles', 'Sí: es 13', 'No: no hay ninguno', 'Sí: es 76'], correcta: 'No: hay 3 números posibles',
      solucion: [{ texto: 'A + B = 143 ÷ 11 = 13. Con A mayor que B quedan tres parejas.', ecuacion: ['94', SEP, '85', SEP, '76'] },
        { texto: 'Tres casos cumplen todo y dan números distintos: los datos no alcanzan.' }],
      explica: '**A** y **E** se quedan con un caso que cumple; **C** da A + B, no AB, y **D** busca solo números con cifras iguales.',
      respuesta: [{ negrita: 'B' }, ', ', F('no alcanzan')] }),
    ejemplo({ nivel: 3, titulo: 'La rifa del salón', caso: 'rifa|50|19',
      enunciado: 'En una rifa se vendieron boletos de S/ 2 y de S/ 5, y se juntaron S/ 50 con 19 boletos. ¿Cuántos boletos de S/ 5 se vendieron?',
      datos: ['Los boletos cuestan S/ 2 y S/ 5.', D_DOS], figura: fig({ escena: 'corral', meta: 'S/ 50 con 19 boletos', muestras: [{ icono: 'boleto', t: 'boleto: S/ 2', papel: 'dato' }, { icono: 'boleto', t: 'boleto: S/ 5', papel: 'factor' }], nota: '¿Cuántos de S/ 5?' }),
      alternativas: ['6', '10', '15', '4', 'No se puede saber'], correcta: '4',
      solucion: [{ texto: 'Solo con S/ 50 habría seis casos; con 19 boletos queda uno. Por falsa suposición: 19 de S/ 2 darían 38, faltan 12 y cada canje suma 3.', ecuacion: [X, ' = ', fr(['50 − 19 × ', O('2')], [I('5'), ' − ', O('2')]), ' = ', F('4')] }],
      explica: '**A** es el caso de 16 boletos, no de 19; **B** supone todos de S/ 5; **C** da los boletos de S/ 2, y **E** olvida que el total de boletos deja un solo caso.',
      respuesta: [{ negrita: 'D' }, ', ', F('4 boletos de S/ 5')] }),
  ];
  suf.ejemplos = EJEMPLOS_SU;
  juntar('suficiencia', EJEMPLOS_SU, ['maneras|23', 'maneras|31', 'dato|31', 'cuenta|132']);

  // ====================================================================================================================
  const GLOSARIO = [
    { termino: 'falsa suposición', formas: ['falsa suposición'], def: 'Método que supone que todos los objetos son del mismo tipo y corrige con lo que cambia cada canje.',
      simple: 'Suponer que todos son iguales y después corregir la cuenta.',
      ejemplos: ['10 motos tendrían 20 ruedas; si hay 23, faltan 3 y hay 3 mototaxis.', 'Todo azúcar daría 40 kcal; lo que falta lo pone la grasa.', 'Si 6 monedas fueran de S/ 1 sumarían S/ 6; con S/ 9, tres son de S/ 2.'] },
    { termino: 'canje', formas: ['canjes', 'canje'], def: 'Cambiar un objeto de un tipo por uno del otro tipo sin cambiar cuántos objetos hay.',
      simple: 'Cambiar uno por otro de distinta clase: cuántos hay sigue igual.',
      ejemplos: ['Cambiar una moto por un mototaxi suma una rueda.', 'Cambiar una moneda de S/ 1 por una de S/ 5 suma S/ 4.', 'Cambiar una entrada escolar por una general suma lo que cuesta de más.'] },
    { termino: 'método regresivo', formas: ['método regresivo'], def: 'Parte de lo que se sabe al final y deshace cada paso con su contraria, del último al primero.',
      simple: 'Ir del final al inicio deshaciendo cada paso.',
      ejemplos: ['Si sumaste 4 y te salió 10, antes tenías 10 − 4 = 6.', 'Si duplicaste y te salió 18, antes tenías 18 ÷ 2 = 9.', 'Con varios pasos, primero se deshace el último.'] },
    { termino: 'otro tanto', formas: ['otro tanto'], def: 'Una cantidad igual a la que ya se tiene: recibirla duplica lo que había.',
      simple: 'Lo mismo que ya tienes, una vez más.',
      ejemplos: ['Con S/ 5, recibir otro tanto deja S/ 10.', 'Con 30 figuritas, otro tanto son 30 más.', 'Recibir otro tanto dos veces deja el cuádruple.'] },
    { termino: 'total fijo', formas: ['total fijo'], def: 'Suma que no cambia porque las cantidades solo pasan de unos a otros: nada entra ni sale.',
      simple: 'Lo que hay entre todos sigue igual aunque cambie de mano.',
      ejemplos: ['Si Ana le da 5 figuritas a Beto, entre los dos siguen teniendo las mismas.', 'En un juego entre amigos, las fichas pasan de mano y la suma queda.', 'Con 30 canicas entre tres, cada fila de la tabla suma 30.'] },
    { termino: 'duplicar', formas: ['duplica', 'duplicó', 'duplicar', 'duplican'], def: 'Hacer que una cantidad pase a ser el doble: se multiplica por 2.',
      simple: 'Volver doble: lo que tenías, dos veces.',
      ejemplos: ['Duplicar 7 canicas deja 14.', 'Si alguien duplicó y quedó con 18, antes tenía 9.', 'Duplicar dos veces multiplica por 4.'] },
    { termino: 'partida', formas: ['partidas', 'partida'], def: 'Una vuelta completa de un juego, al final de la cual hay quien gana y quien pierde.',
      simple: 'Una vuelta del juego, con ganador y perdedor.',
      ejemplos: ['En tres partidas puede perder cada amigo una vez.', 'Después de cada partida se anota cuánto tiene cada uno.', 'Una partida de canicas termina cuando alguien paga.'] },
    { termino: 'criptoaritmética', formas: ['criptoaritmética'], def: 'Operación escrita con letras en lugar de cifras, donde hay que averiguar qué cifra es cada letra.',
      simple: 'Una cuenta en clave: cada letra esconde una cifra.',
      ejemplos: ['En AA + A = 36, la A es 3.', 'En AB + BA, la A y la B cambian de lugar.', 'Si la misma letra aparece dos veces, es la misma cifra.'] },
    { termino: 'valor posicional', formas: ['valor posicional', 'valor de lugar'], def: 'Lo que vale una cifra según el lugar que ocupa en el número: unidades, decenas, centenas.',
      simple: 'Lo que vale una cifra según dónde está.',
      ejemplos: ['En 47, el 4 vale 40 y el 7 vale 7.', 'En 305, el 3 vale 300.', 'AB vale 10 veces A más B.'] },
    { termino: 'capicúa', formas: ['capicúas', 'capicúa'], def: 'Número que se lee igual de izquierda a derecha que de derecha a izquierda.',
      simple: 'Un número que se lee igual al derecho y al revés.',
      ejemplos: ['55, 121 y 4004 son capicúas.', '123 no es capicúa: al revés es 321.', 'Toda cifra sola es capicúa.'] },
    { termino: 'caso', formas: ['casos', 'caso'], def: 'Una manera de cumplir todos los datos de un problema a la vez.',
      simple: 'Una posible respuesta que cumple todo lo que dicen.',
      ejemplos: ['Con S/ 7 en monedas de S/ 2 y S/ 5, un caso es una de cada clase.', 'Si A + B = 4, un caso es A = 1 y B = 3.', 'Dos casos distintos que cumplen todo dejan la respuesta sin decidir.'] },
    { termino: 'suficiencia de datos', formas: ['suficiencia de datos', 'los datos no alcanzan', 'los datos alcanzan'], def: 'Pregunta que no pide el valor, sino decidir si lo que se sabe deja una sola respuesta.',
      simple: 'Decidir si lo que te dan alcanza para responder.',
      ejemplos: ['Solo x + y = 10 no alcanza para hallar x.', 'Con x + y = 10 y x − y = 2, sí alcanza: x = 6.', 'Un dato que repite lo que ya se sabía no ayuda.'] },
    { termino: 'compatible', formas: ['compatibles', 'compatible'], def: 'Que cumple todos los datos que se tienen, sin contradecir ninguno.',
      simple: 'Que encaja con todo lo que se sabe.',
      ejemplos: ['1 de S/ 5 y 9 de S/ 2 es compatible con tener S/ 23.', 'Un caso con 30 monedas no es compatible con «hay 11 monedas».', 'Si dos respuestas son compatibles, falta un dato.'] },
    { termino: 'puntaje', formas: ['puntajes', 'puntaje'], def: 'Lo que suma un examen: los puntos de las correctas menos lo que quitan las incorrectas.',
      simple: 'Los puntos que sacas en un examen al final.',
      ejemplos: ['Con 10 correctas de 3 puntos y ninguna mala, el puntaje es 30.', 'Una incorrecta que quita 2 baja el puntaje en 2.', 'Dos postulantes con el mismo puntaje pueden tener aciertos distintos.'] },
    { termino: 'en blanco', formas: ['en blanco'], def: 'Pregunta que no se responde: no suma ni quita puntos y no cuenta entre las respondidas.',
      simple: 'Sin marcar: la pregunta que dejas sin responder.',
      ejemplos: ['De 40 preguntas con 6 en blanco, se respondieron 34.', 'Una pregunta en blanco vale 0 puntos.', 'Dejar en blanco no es lo mismo que fallar cuando el error quita puntos.'] },
  ];

  return {
    unidad: 'aritmetica.razonamiento-numerico',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/arit-razona.js', '/app/sala/holo-tienda.js', '/app/sala/holo-bazar.js', '/contenido/escenas/aritmetica/razonamiento-numerico.js'],
    letras: {
      x: 'la cantidad que se busca; cada ejercicio dice cuál es',
      N: 'cuántos objetos hay en total',
      T: 'cuánto suman entre todos (patas, ruedas, soles)',
      a: 'lo que vale uno del primer tipo',
      b: 'lo que vale uno del segundo tipo',
      p: 'lo que suma una respuesta correcta',
      q: 'lo que quita una respuesta incorrecta',
      P: 'el puntaje: lo que se obtiene en total',
      F: 'lo que se tiene al final, después de todos los pasos',
      A: 'una cifra escondida en una suma con letras (criptoaritmética)',
      B: 'otra cifra escondida en una suma con letras',
      C: 'una tercera cifra escondida en una suma con letras',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'Hace unos 1600 años, el libro chino Sunzi Suanjing planteó un problema que todavía se enseña: en una jaula hay faisanes y conejos, se cuentan 35 cabezas y 94 patas, y hay que decir cuántos animales son de cada tipo. Se resuelve igual que el corral de esta unidad: suponiendo y corrigiendo.',
      pregunta: '¿Cuántas patas habría si todos fueran faisanes?',
      fuente: { titulo: 'Sunzi Suanjing · Wikipedia', url: 'https://en.wikipedia.org/wiki/Sunzi_Suanjing' },
    },
    ideas: [falsa, puntaje, regresivo, rondas, cripto, suf],
  };
});
