/*
 * Teoría de «Elementos recreativos» (razonamiento-matematico.juegos-recreativos). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 13 del plan de calidad (docs/plan-calidad.md §7), sexta y última unidad de la rama «Números
 * y patrones». Propuesta: docs/etapa13/propuesta-razonamiento-matematico.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: antes de contar, fijar qué es una ficha, una cara o una cerilla y qué se ve; después, contar
 * con una regla y no a ojo.
 *   1. domino «Una ficha por cada pareja» (la caja de dominó de Rosa) · 2. puntos «Los puntos de todo el juego» (cada
 *   número sale n + 2 veces; la ficha escondida) · 3. dados «Caras opuestas suman siete» (el dado del ludo y la pila de
 *   dados) · 4. a-la-vista «Lo que se ve y lo que no» (el dado contra la pared, la fila de dados) · 5. dado-que-rueda «El
 *   dado que rueda» (el tablero y sus vuelcos) · 6. cerillas «Cerillas y cuadrados de todo tamaño» (contar y quitar).
 * domino, dados y cerillas conservan su id con otra Predice; puntos, a-la-vista y dado-que-rueda son nuevas. Avance:
 * REHECHAS_E6 en nucleo/avance.js (prediccionJR, estudiadaJR).
 * No repite Cortes y pesadas (cortes y balanzas), Traslados (canoas, torres y saltos de fichas, que siguen en
 * rm-movimientos y rm-trasvases) ni Rutas y visualización espacial (vistas de pilas de cubos).
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza rm-juegos fija sus papeles y juegos-recreativos.test.js lo
 * comprueba):
 *   f violeta ... lo pedido y su resultado: F (fichas), P (puntos), T (tapadas), V (lo que se ve), Q (cuadrados) y la
 *                 cara que se busca. En las figuras, solo al resolver. T y V nunca van en una misma igualdad.
 *   o naranja ... el primer dato: n (el número más alto del dominó), a (la cara de arriba), m (el lado de la cuadrícula)
 *   i turquesa .. el segundo dato o el factor: k (los dados), x (el número marcado), r (los vuelcos), c (las cerillas)
 *   tinta ....... los números de todos los días. Sin verde ni carmín (no hay ángulos; el verde no va junto al naranja).
 * Letras (letras): n, F, P, x, a, k, T, V, r, m, c, Q (T y no O, que se confunde con el cero; c minúscula, para no
 * confundirla con la alternativa C). «×» y «÷» en el texto.
 * Errores: RME10, RME11 y RME12 (docs/investigacion/razonamiento-espacial-ideas-erroneas.md) y RMP250 a RMP279
 * (docs/investigacion/codigos-rm-procesos.md, hipótesis).
 * Historia: Henry Dudeney y sus acertijos (MacTutor). Compañero: Faro (zorro).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: contar las fichas de un dominó sin repetir ninguna, por filas.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: cuenta las fichas de un dominó doble n, las que llevan un número y las que suman algo.
 *   Orden de atención: 1.º las fichas en filas · 2.º la lectura · acción: cambiar el número más alto.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿la ficha 2–5 y la 5–2 son dos fichas?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'rm-juegos';
  const f0 = v => Kit.formatear(v, 0);
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const NN = { v: 'c-o', t: 'n' }, FF = { v: 'c-f', t: 'F' }, PP = { v: 'c-f', t: 'P' };
  const AA = { v: 'c-o', t: 'a' }, KK = { v: 'c-i', t: 'k' }, TT = { v: 'c-f', t: 'T' }, VV = { v: 'c-f', t: 'V' };
  const RR = { v: 'c-i', t: 'r' }, MM = { v: 'c-o', t: 'm' }, CC = { v: 'c-i', t: 'c' }, XX = { v: 'c-i', t: 'x' }, QQ = { v: 'c-f', t: 'Q' };
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se busca, ya hallado: violeta
  const O = t => ({ v: 'c-o', t: String(t) });   // el primer dato: naranja
  const I = t => ({ v: 'c-i', t: String(t) });   // el segundo dato o el factor: turquesa
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const num = v => f0(v);
  const pl = (x, uno, varios) => `${num(x)} ${x === 1 ? uno : varios}`;
  const unoA = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten
  // (regla 15 de la Etapa 6). Cada ejemplo guarda su clave en _caso.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(e => e._caso).filter(Boolean))); };
  // Un ejemplo: con alternativas (nivel 3), las últimas líneas del resuelto nombran cada incorrecta por su valor.
  function ejemplo(o) {
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta, _caso: o.caso || null };
    if (o.figura) e.figura = o.figura;
    if (o.fuente) e.fuente = o.fuente;
    if (o.alternativas) {
      if (o.alternativas.filter(a => a === o.correcta).length !== 1) throw new Error(`ejemplo «${o.titulo}»: la correcta debe estar una sola vez`);
      if (new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      if (o.letra && 'ABCDE'[o.alternativas.indexOf(o.correcta)] !== o.letra) throw new Error(`ejemplo «${o.titulo}»: la correcta no está en ${o.letra}`);
      e.alternativas = o.alternativas;
      e.solucion = o.solucion.concat((Array.isArray(o.explica) ? o.explica : [o.explica]).map(texto => ({ texto })));
    }
    return e;
  }
  // Comprueba al cargar una cuenta de un ejemplo (si no cuadra, la unidad no carga y la prueba lo dice).
  const exige = (cond, que) => { if (!cond) throw new Error(`juegos-recreativos: ${que}`); };
  // Opciones numéricas: la correcta y los errores que dan un valor distinto, entero y no negativo.
  function opcionesNum(correcta, distractores, fmt = v => num(v), max = 4) {
    const vistos = new Set([fmt(correcta)]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (!d || !Number.isInteger(d.valor) || d.valor < 0 || vistos.has(fmt(d.valor)) || ops.length >= max) continue;
      vistos.add(fmt(d.valor)); ops.push({ id: d.id, texto: fmt(d.valor), error: d.error, siFuera: d.siFuera });
    }
    return ops;
  }
  // Busca un caso cuyas opciones lleguen a cuatro (la correcta y tres errores distintos con su valor).
  function conOpciones(caso, opciones, min = 4) {
    let c, ops;
    for (let k = 0; k < 200; k++) { c = caso(); if (!c) continue; ops = opciones(c); if (ops.length >= min) return { c, ops }; }
    if (!ops) throw new Error('conOpciones: sin caso');
    return { c, ops };
  }
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  const frac = (num, den) => ({ frac: [num, den] });
  const ESCALA = 'El dibujo no está a escala.';

  // ====================================================================================================================
  // ---------- Idea 1: una ficha por cada pareja ----------
  // Objeto de la primera pantalla: la caja de dominó de Rosa (rm-juegos, escena «domino»). Cambia: el número más alto.
  // · Permanece: cada pareja sale una sola vez. · Progresa: las filas de fichas. · Se reserva: el doble seis (Predice).
  // · Debe verse: cada fila empieza con un doble y tiene una ficha menos que la de arriba.
  const fichasDe = n => (n + 1) * (n + 2) / 2;
  const sumaHasta = n => n * (n + 1) / 2;
  const puntosDe = n => (n + 2) * sumaHasta(n);
  // Cuántas fichas del doble n suman S (sin orden) y cuántas parejas con orden.
  const sumanS = (n, S) => unoA(0, n).reduce((c, a) => c + unoA(a, n).filter(b => a + b === S).length, 0);
  const sumanOrden = (n, S) => unoA(0, n).reduce((c, a) => c + unoA(0, n).filter(b => a + b === S).length, 0);
  // Las fichas del doble n, por filas: la fila de a va de a–a a a–n. marca(a, b) da lo que se agrega a cada ficha.
  function filasDom(n, marca = () => ({}), desde = () => 0) {
    return unoA(0, n).map(a => unoA(a, n).map(b => Object.assign({ v: [a, b], desde: desde(a) }, marca(a, b))));
  }
  const figDom = (n, extra = {}) => fig(Object.assign({ escena: 'domino', filas: filasDom(n, extra.marca, extra.desde), columnas: Math.max(5, n + 1), nFilas: Math.max(5, n + 1) }, extra.datos || {}));
  // Unas fichas de muestra (no todas: el dibujo no deja contar la respuesta) y una escondida.
  const muestraDom = (n, extra = {}) => fig(Object.assign({ escena: 'domino', meta: `Doble ${n}`, filas: [[{ v: [0, 0] }, { v: [1, n] }, { v: [n, n] }, { v: [0, 0], oculta: true }]], columnas: 4 }, extra));
  const D1_DEF = 'Dominó doble n: una ficha por cada pareja de números del 0 al n, dobles incluidos.';
  const D1_GIRO = 'Una ficha girada es la misma: 2–5 y 5–2 son una sola ficha.';
  const D1_DOBLE = 'Ficha doble: el mismo número en sus dos partes, como 3–3.';
  const D1 = [D1_DEF, D1_GIRO, D1_DOBLE];
  const lecturaJ1 = n => [NN, ` = ${n}: `, FF, ` = ${unoA(1, n + 1).reverse().join(' + ')} = ${fichasDe(n)}`];
  const J1 = { meta: 10 };
  const SOL_J1 = unoA(1, 4).filter(n => fichasDe(n) === J1.meta);
  exige(SOL_J1.length === 1 && SOL_J1[0] === 3, 'juego de la idea 1: un solo juego con 10 fichas');

  // Los tres tipos de «Ahora tú» y «Así se resuelve»: fichas de un doble n, fichas que llevan un número, fichas que suman.
  const N1 = { ahora: { fichas: [4, 5, 7, 9, 10, 12], con: [5, 7, 8, 9], suma: [5, 7, 8, 9] },
    resuelve: { fichas: [8, 10, 11], con: [4, 10, 11, 12], suma: [4, 10, 11] } };
  function casoDom(r, tipo, cual) {
    for (let i = 0; i < 300; i++) {
      const n = r.elegir(N1[cual][tipo]);
      if (tipo === 'fichas') { if (!usado('domino', `fichas|${n}`)) return { tipo, n, bien: fichasDe(n) }; continue; }
      if (tipo === 'con') { const q = r.ent(0, n); if (!usado('domino', `con|${n}|${q}`)) return { tipo, n, q, bien: n + 1 }; continue; }
      const S = r.ent(n + 1, 2 * n - 3), bien = sumanS(n, S);
      if (bien >= 2 && !usado('domino', `suma|${n}|${S}`)) return { tipo, n, S, bien };
    }
    throw new Error('casoDom');
  }
  function enunDom(c, cual) {
    const quien = cual === 'ahora' ? 'Un juego de dominó' : 'El dominó de la feria del colegio';
    if (c.tipo === 'fichas') return `${quien} es doble ${c.n}: sus números van del 0 al ${c.n}. ¿Cuántas fichas tiene?`;
    if (c.tipo === 'con') return `${quien} es doble ${c.n}. ¿Cuántas fichas llevan el ${c.q}, en una de sus partes o en las dos?`;
    return `${quien} es doble ${c.n}. ¿Cuántas fichas suman ${c.S} puntos entre sus dos partes?`;
  }
  function opcionesDom(c) {
    const n = c.n;
    if (c.tipo === 'fichas') return opcionesNum(c.bien, [
      { id: 'orden', valor: (n + 1) * (n + 1), error: 'RME12', siFuera: `Contar ${n + 1} números por cada parte está bien, pero contaste ${n + 1} × ${n + 1} = ${(n + 1) * (n + 1)} parejas con orden: así 2–5 y 5–2 salen como dos fichas.` },
      { id: 'sindob', valor: sumaHasta(n), error: 'RMP250', siFuera: `Las ${sumaHasta(n)} fichas de números distintos están bien contadas, pero faltan los ${n + 1} dobles, del 0–0 al ${n}–${n}.` },
      { id: 'dobdos', valor: fichasDe(n) + n + 1, error: 'RMP251', siFuera: `Separar los dobles de las demás fichas está bien, pero contaste los ${n + 1} dobles dos veces: el ${n}–${n} es una sola ficha.` },
    ]);
    if (c.tipo === 'con') return opcionesNum(c.bien, [
      { id: 'sindob', valor: n, error: 'RMP252', siFuera: `Las ${n} fichas del ${c.q} con otro número están bien, pero falta su doble, el ${c.q}–${c.q}.` },
      { id: 'dobdos', valor: n + 2, error: 'RMP253', siFuera: `Bien las ${n} fichas con otro número y el doble, pero el ${c.q}–${c.q} es una sola ficha aunque lleve dos veces el ${c.q}.` },
      { id: 'orden', valor: 2 * n + 1, error: 'RME12', siFuera: `Pensar en las parejas del ${c.q} con cada número está bien, pero contaste ${c.q}–${c.q === n ? 0 : n} y ${c.q === n ? 0 : n}–${c.q} como dos fichas: son la misma girada.` },
    ]);
    const S = c.S, dob = S % 2 === 0 && S / 2 <= n;
    return opcionesNum(c.bien, [
      { id: 'orden', valor: sumanOrden(n, S), error: 'RME12', siFuera: `Buscar las parejas que suman ${S} está bien, pero contaste cada ficha de números distintos dos veces, una por cada orden.` },
      dob ? { id: 'sindob', valor: c.bien - 1, error: 'RMP252', siFuera: `Las fichas de números distintos están bien, pero falta el doble ${S / 2}–${S / 2}, que también suma ${S}.` } : null,
      { id: 'tope', valor: Math.floor(S / 2) + 1, error: 'RMP254', siFuera: `Empezar en 0–${S} y subir de uno en uno está bien, pero ningún número pasa del ${n}: esas fichas no están en el juego.` },
      !dob ? { id: 'masdob', valor: c.bien + 1, error: 'RMP253', siFuera: `Las fichas de números distintos están bien, pero ${S} es impar: ningún doble suma ${S}.` } : null,
    ]);
  }
  function figDomCaso(c) {
    if (c.tipo === 'fichas') return muestraDom(c.n);
    if (c.tipo === 'con') return fig({ escena: 'domino', meta: `Doble ${c.n}`, filas: [[{ v: [c.q, c.q], papel: 'dato' }, { v: [0, 0], oculta: true }, { v: [0, 0], oculta: true }]], columnas: 4 });
    return null;
  }
  function cuentaDom(c) {
    if (c.tipo === 'fichas') return { texto: `Por filas: la del 0 tiene ${c.n + 1} fichas y cada fila tiene una menos, hasta el ${c.n}–${c.n}.`, ecuacion: [`${c.n + 1} + ${c.n} + … + 1 = `, frac([`${c.n + 1} × ${c.n + 2}`], '2'), ' = ', F(c.bien)] };
    if (c.tipo === 'con') return { texto: `El ${c.q} va con cada número del 0 al ${c.n} una sola vez; con él mismo es su doble.`, ecuacion: [`${c.n} + 1 = `, F(c.bien)] };
    const lista = unoA(0, Math.floor(c.S / 2)).filter(a => c.S - a <= c.n).map(a => `${a}–${c.S - a}`);
    return { texto: `Desde la parte menor: ${lista.join(', ')}.`, ecuacion: [`${lista.length} fichas: `, F(c.bien)] };
  }

  const domino = {
    id: 'domino',
    titulo: 'Una ficha por cada pareja',
    pregunta: '¿Cuántas fichas tiene un dominó?',
    temas: ['Dominó: fichas'],
    pieza: PZ,
    aprendizaje: 'En un dominó cada pareja de números sale en una sola ficha, sin orden, y cada número tiene su doble.',
    actividad: 'Agrandar el dominó de Rosa y contar sus fichas fila por fila.',
    // Lee: el dominó, las letras y qué mirar. No dice cuántas fichas tiene el doble seis (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La caja de dominó', texto: 'Los domingos, en la casa de Rosa juegan dominó. Cada ficha tiene dos partes con puntos, de 0 a 6, y en la caja no hay dos fichas iguales.',
          pieza: PZ, dibujo: fig({ escena: 'domino', filas: [[{ v: [2, 5] }, { v: [4, 4] }, { v: [0, 3] }, { v: [1, 6] }]], columnas: 4 }) },
        { titulo: 'Las letras', texto: ['En esta idea, ', NN, ' es el número más alto del juego: un dominó «doble ', NN, '» va del 0 al ', NN, '. Y ', FF, ' es cuántas fichas tiene.'] },
        { titulo: 'Girar no cambia la ficha', texto: 'La ficha 2–5, girada, se lee 5–2: es la misma ficha, un par sin orden. Una ficha con el mismo número en sus dos partes, como 4–4, se llama doble.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el número más alto. Las fichas van en filas, y cada fila empieza con un doble. Cuenta cuántas hay en cada fila.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Rosa arma dominós chicos, del 0 hasta un número. Cada fila empieza con un doble.',
      mision: {
        texto: 'Agranda el juego hasta que tenga 10 fichas.',
        logrado: v => v.n === SOL_J1[0],
        bien: ['Listo: doble tres. Cada fila tiene una ficha menos que la de arriba.'],
      },
      voz: 'Mira cómo empieza cada fila.',
      leyenda: [
        { s: NN, t: 'el número más alto del juego' },
        { s: FF, t: 'cuántas fichas tiene el juego' },
      ],
      controles: [{ id: 'n', etiqueta: 'Número más alto n', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0, color: 'c-o' }],
      dibujo: v => figDom(v.n, { datos: { meta: `Doble ${v.n}`, huecos: 4 } }),
      lectura: v => lecturaJ1(v.n),
      minimo: 3,
    },
    predice: {
      pregunta: 'El dominó de Rosa es doble seis: sus números van del 0 al 6. ¿Cuántas fichas tiene?',
      datos: ['Doble seis: números del 0 al 6, con dobles como el 4–4.', 'No hay dos fichas iguales: 2–5 girada es 5–2.'],
      voz: 'Piensa en las filas del juego.',
      opciones: [
        { id: 'sindob', texto: '21 fichas', error: 'RMP250', siFuera: 'Las fichas de números distintos están bien contadas: 6 + 5 + 4 + 3 + 2 + 1. Pero faltan los siete dobles, del 0–0 al 6–6.' },
        { id: 'c', texto: '28 fichas', correcta: true },
        { id: 'dobdos', texto: '35 fichas', error: 'RMP251', siFuera: 'Separar los dobles de las demás fichas está bien. Pero contaste los siete dobles dos veces: 21 + 7 + 7 = 35.' },
        { id: 'orden', texto: '49 fichas', error: 'RME12', siFuera: 'Contaste 7 × 7 = 49 parejas con orden. Pero 2–5 y 5–2 son la misma ficha girada, y así cada una sale dos veces.' },
      ],
      dibujo: muestraDom(6, { nota: [{ t: 'F = ?' }] }),
      revelar: figDom(6, { datos: { meta: 'Doble seis', nota: [{ t: '7 + 6 + 5 + 4 + 3 + 2 + 1 = 28', papel: 'seguro' }] } }),
      coincide: 'Coincide: siete filas, de 7 fichas a 1, y cada fila empieza con un doble.',
      noCoincide: 'Revisemos fila por fila, empezando por las fichas que tienen el 0.',
    },
    mira: {
      haz: ['Pon las seis del 1', 'Completa las demás filas'],
      pieza: PZ,
      datos: Object.assign(figDom(6, { desde: a => Math.min(a, 2) }).datos, { meta: 'Doble seis' }),
      voz: 'Primero la fila del 0.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Las fichas que tienen el 0 son siete: del 0–0 al 0–6, una por cada número.', ecuacion: ['fila del 0: 7 fichas'] },
        { estado: { corte: 1 }, texto: 'Las del 1 empiezan en el 1–1, porque la 1–0 ya está: es la 0–1 girada. Son seis.', ecuacion: ['fila del 1: 6 fichas'] },
        { estado: { corte: 2 }, texto: 'Cada fila tiene una ficha menos, hasta el 6–6. Para sumar rápido: 7 + 1, 6 + 2, 5 + 3… cada pareja da 8, y 7 × 8 cuenta la lista dos veces.', ecuacion: [FF, ' = 7 + 6 + … + 1 = ', frac(['7 × 8'], '2'), ' = ', F('28')] },
      ],
    },
    regla: {
      texto: 'En un dominó doble n, cada par sin orden de números del 0 al n sale en una sola ficha, dobles incluidos. Por filas: la del 0 tiene n + 1 fichas, cada fila una menos, y la del n solo su doble. Cada número está en n + 1 fichas.',
      ecuacion: [FF, ' = ', frac(['(', NN, ' + 1)(', NN, ' + 2)'], '2'), ' = ', frac(['7 × 8'], '2'), ' = ', F('28')],
      condicion: 'el juego está completo y no repite fichas: 2–5 y 5–2 son la misma.',
      voz: 'Primero el doble; después, una ficha menos por fila.',
    },
    // En el mundo (docs/teoria.md, 4k). Britannica («Dominoes»): los dominós chinos representan las tiradas de dos dados
    // y no tienen caras en blanco; Wikipedia («Chinese dominoes»): 21 combinaciones, 11 repetidas, 32 fichas. Usa la regla
    // de la idea con números del 1 al 6 (sin el 0), sin los números de la Predice.
    mundo: {
      hecho: 'Los dominós chinos muestran las tiradas de dos dados',
      parrafos: [
        'En China se juega con fichas que muestran lo que sale al lanzar dos dados. Por eso sus números van del 1 al 6 y no tienen partes en blanco.',
        ['Tirar 2 y 5 o tirar 5 y 2 da la misma ficha, y cada número tiene su doble. Por filas, las fichas distintas son estas:',
          { linea: ['6 + 5 + 4 + 3 + 2 + 1 = 21'] },
          'El juego completo repite 11 de esas fichas y llega a 32.'],
      ],
      pregunta: {
        texto: 'Un juego de mesa usa dos dados de 4 caras, con números del 1 al 4. Si se hiciera una ficha por cada tirada posible, sin repetir, ¿cuántas fichas habría?',
        opciones: [
          { id: 'c', texto: '10 fichas', correcta: true },
          { id: 'orden', texto: '16 fichas', error: 'RME12', siFuera: 'Contar las tiradas de dos dados distintos está bien, pero tirar 1 y 3 o tirar 3 y 1 da la misma ficha: así cada una sale dos veces.' },
          { id: 'sindob', texto: '6 fichas', error: 'RMP250', siFuera: 'Las fichas de números distintos están bien contadas, pero faltan los dobles: 1–1, 2–2, 3–3 y 4–4.' },
        ],
        porque: 'Con números del 1 al 4, la fila del 1 tiene 4 fichas, la del 2 tiene 3, y así: 4 + 3 + 2 + 1 = 10.',
      },
      fuente: 'Britannica, «Dominoes»: los dominós chinos representan las tiradas de dos dados; Wikipedia, «Chinese dominoes»: 21 distintas, 32 en total.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['fichas', 'con', 'suma'][s % 3], c = casoDom(r, tipo, 'resuelve');
        const out = {
          enunciado: enunDom(c, 'resuelve'), datos: D1.slice(),
          pasos: [
            { tipo: 'pide', texto: tipo === 'fichas' ? 'Piden cuántas fichas tiene el juego completo.' : tipo === 'con' ? `Piden cuántas fichas llevan el ${c.q}.` : `Piden cuántas fichas suman ${c.S} puntos.` },
            { tipo: 'datos', texto: `Doble ${c.n}: números del 0 al ${c.n}; cada pareja sale una sola vez, con su doble.` },
            { tipo: 'regla', texto: tipo === 'fichas' ? 'Se cuentan por filas: cada fila empieza con un doble y tiene una ficha menos que la anterior.' : tipo === 'con' ? 'Un número va una sola vez con cada número del 0 al n; con él mismo forma su doble.' : 'Se buscan las parejas sin orden: la parte menor primero, sin pasar del número más alto.' },
            Object.assign({ tipo: 'cuentas' }, cuentaDom(c)),
            { tipo: 'sentido', texto: tipo === 'fichas' ? 'Comprobación chica: el doble uno tiene 0–0, 0–1 y 1–1, que son 2 + 1 = 3 fichas.' : tipo === 'con' ? 'Comprobación: no se cuenta el doble dos veces ni la misma ficha girada.' : 'Comprobación: ninguna ficha de la lista se repite girada ni pasa del número más alto.' },
          ],
          respuesta: [F(pl(c.bien, 'ficha', 'fichas'))],
        };
        const d = figDomCaso(c);
        if (d) out.dibujo = d;
        return out;
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 fichas de un doble n · 1 fichas que llevan un número · 2 fichas que suman S.
    ahoraTu: {
      pieza: PZ,
      voz: 'Cuenta por filas, sin repetir fichas giradas.',
      generar(s) {
        const r = azar(s), tipo = ['fichas', 'con', 'suma'][s % 3];
        const { c, ops } = conOpciones(() => casoDom(r, tipo, 'ahora'), opcionesDom, 3);
        const out = { pregunta: enunDom(c, 'ahora'), datos: D1.slice(), opciones: ops, solucion: cuentaDom(c) };
        const d = figDomCaso(c);
        if (d) out.dibujo = d;
        return out;
      },
    },
  };

  // ---------- Ejemplos resueltos de «Una ficha por cada pareja» ----------
  // Comprobados al cargar (exige) y aparte en scratchpad e13/rm/ejemplos.js: 1 → 6 · 2 → 15 · 3 → 7 · 4 → 5 ·
  // 5 → la misma · 6 → 15 · 7 → 55 · 8 → 4 · 9 → 21 · 10 → 9 · 11 → 91 (A) · 12 → 11 (B) · 13 → 15 (C) · 14 → 8 (D) ·
  // 15 → 5 (E).
  const primo = x => x > 1 && unoA(2, x - 1).every(d => x % d);
  const sumanPrimo = n => unoA(0, n).reduce((c, a) => c + unoA(a, n).filter(b => primo(a + b)).length, 0);
  const sumanPrimoOrden = n => unoA(0, n).reduce((c, a) => c + unoA(0, n).filter(b => primo(a + b)).length, 0);
  const pares = n => unoA(0, n).reduce((c, a) => c + unoA(a, n).filter(b => (a + b) % 2 === 0).length, 0);
  exige(fichasDe(2) === 6 && fichasDe(4) === 15 && sumaHasta(5) === 15 && fichasDe(9) === 55 && sumanS(6, 6) === 4 && fichasDe(6) - 7 === 21
    && pares(4) === 9 && fichasDe(12) === 91 && sumanPrimo(6) === 11 && sumanPrimoOrden(6) === 21 && 28 - 13 === 15 && sumaHasta(4) === 10 && fichasDe(10) === 66 && fichasDe(8) === 45 && sumanS(9, 9) === 5, 'ejemplos de la idea 1');
  const EJEMPLOS_DOM = [
    ejemplo({ nivel: 1, titulo: 'El doble dos', caso: 'fichas|2',
      enunciado: 'Un dominó chico es doble dos: sus números van del 0 al 2. ¿Cuántas fichas tiene?',
      datos: D1, figura: muestraDom(2),
      solucion: [{ texto: 'Fila del 0: 0–0, 0–1 y 0–2. Fila del 1: 1–1 y 1–2. Fila del 2: 2–2.', ecuacion: [FF, ' = 3 + 2 + 1 = ', F('6')] }],
      respuesta: [FF, ' = ', F('6 fichas')] }),
    ejemplo({ nivel: 1, titulo: 'El doble cuatro', caso: 'fichas|4',
      enunciado: 'Un dominó es doble cuatro: sus números van del 0 al 4. ¿Cuántas fichas tiene?',
      datos: D1, figura: muestraDom(4),
      solucion: [{ texto: 'La fila del 0 tiene 5 fichas, y cada fila siguiente tiene una menos.', ecuacion: [FF, ' = 5 + 4 + 3 + 2 + 1 = ', F('15')] }],
      respuesta: [FF, ' = ', F('15 fichas')] }),
    ejemplo({ nivel: 1, titulo: 'Los dobles del doble seis', caso: 'dobles|6',
      enunciado: 'En un dominó doble seis, ¿cuántas fichas son dobles?',
      datos: [D1_DEF, D1_DOBLE],
      solucion: [{ texto: 'Hay un doble por cada número del 0 al 6: del 0–0 al 6–6.', ecuacion: ['6 + 1 = ', F('7')] }],
      respuesta: [F('7 fichas dobles')] }),
    ejemplo({ nivel: 1, titulo: 'Las fichas con el 2', caso: 'con|4|2',
      enunciado: 'En un dominó doble cuatro, ¿cuántas fichas llevan el 2, en una de sus partes o en las dos?',
      datos: D1, figura: fig({ escena: 'domino', meta: 'Doble 4', filas: [[{ v: [2, 2], papel: 'dato' }, { v: [0, 0], oculta: true }, { v: [0, 0], oculta: true }]], columnas: 4 }),
      solucion: [{ texto: 'El 2 va con el 0, el 1, el 3 y el 4, y con él mismo en el 2–2.', ecuacion: ['4 + 1 = ', F('5')] }],
      respuesta: [F('5 fichas')] }),
    ejemplo({ nivel: 1, titulo: '¿Son dos fichas?', caso: 'giro|3|6',
      enunciado: 'Luis encuentra en la caja la ficha 6–3 y dice que le falta la 3–6. ¿Cuántas fichas distintas son la 6–3 y la 3–6?',
      datos: [D1_GIRO], figura: fig({ escena: 'domino', filas: [[{ v: [6, 3] }, { v: [3, 6] }]], columnas: 4 }),
      solucion: [{ texto: 'Girada, la 6–3 se lee 3–6: es la misma ficha. A Luis no le falta nada.', ecuacion: [F('1'), ' ficha'] }],
      respuesta: [F('una sola ficha')] }),
    ejemplo({ nivel: 2, titulo: 'Sin los dobles', caso: 'sindob|5',
      enunciado: 'De un dominó doble cinco se sacan todos los dobles. ¿Cuántas fichas quedan?',
      datos: D1, figura: muestraDom(5),
      solucion: [{ texto: 'El juego completo tiene 6 + 5 + 4 + 3 + 2 + 1 = 21 fichas.', ecuacion: ['6 + 5 + 4 + 3 + 2 + 1 = 21'] },
        { texto: 'Hay un doble por cada número del 0 al 5: seis dobles.', ecuacion: ['21 − 6 = ', F('15')] }],
      respuesta: [F('15 fichas')] }),
    ejemplo({ nivel: 2, titulo: 'El doble nueve', caso: 'fichas|9',
      enunciado: 'En algunos países se juega con dominó doble nueve, con números del 0 al 9. ¿Cuántas fichas tiene?',
      datos: D1,
      solucion: [{ texto: 'Por filas: la del 0 tiene 10 fichas y la del 9 solo el 9–9.', ecuacion: ['10 + 9 + 8 + … + 2 + 1'] },
        { texto: 'Esa suma es 10 × 11 entre 2.', ecuacion: [FF, ' = ', frac(['10 × 11'], '2'), ' = ', F('55')] }],
      respuesta: [FF, ' = ', F('55 fichas')] }),
    ejemplo({ nivel: 2, titulo: 'Fichas que suman seis', caso: 'suma|6|6',
      enunciado: 'En un dominó doble seis, ¿cuántas fichas suman 6 puntos entre sus dos partes?',
      datos: D1,
      solucion: [{ texto: 'Desde la parte menor: 0–6, 1–5, 2–4 y 3–3.', ecuacion: ['0 + 6 = 1 + 5 = 2 + 4 = 3 + 3'] },
        { texto: 'La 4–2 es la 2–4 girada: no se cuenta otra vez.', ecuacion: [F('4'), ' fichas'] }],
      respuesta: [F('4 fichas')] }),
    ejemplo({ nivel: 2, titulo: 'Sin el seis', caso: 'sin6|6',
      enunciado: 'De un dominó doble seis se sacan todas las fichas que llevan un 6. ¿Cuántas quedan?',
      datos: D1,
      solucion: [{ texto: 'El 6 va con cada número del 0 al 6: está en 7 fichas.', ecuacion: ['6 + 1 = 7'] },
        { texto: 'El juego completo tiene 7 + 6 + 5 + 4 + 3 + 2 + 1 fichas.', ecuacion: ['28 − 7 = ', F('21')] }],
      respuesta: [F('21 fichas')] }),
    ejemplo({ nivel: 2, titulo: 'Suma par', caso: 'par|4',
      enunciado: 'En un dominó doble cuatro, ¿cuántas fichas tienen una suma par de puntos?',
      datos: D1.concat(['Suma par: dos pares o dos impares; el 0 es par.']),
      solucion: [{ texto: 'Dos partes pares, de 0, 2 y 4: 0–0, 0–2, 0–4, 2–2, 2–4 y 4–4.', ecuacion: ['6 fichas'] },
        { texto: 'Dos partes impares, de 1 y 3: 1–1, 1–3 y 3–3.', ecuacion: ['6 + 3 = ', F('9')] }],
      respuesta: [F('9 fichas')] }),
    ejemplo({ nivel: 3, titulo: 'El doble doce', caso: 'fichas|12', letra: 'A',
      enunciado: 'Un juego de dominó grande es doble doce: sus números van del 0 al 12. ¿Cuántas fichas tiene?',
      alternativas: ['91', '169', '78', '104', '90'], correcta: '91',
      datos: D1,
      solucion: [{ texto: 'Por filas: 13 fichas en la del 0, una menos en cada fila, hasta el 12–12.', ecuacion: ['13 + 12 + … + 1 = ', frac(['13 × 14'], '2'), ' = ', F('91')] }],
      explica: ['169 cuenta parejas con orden (13 × 13); 78 olvida los 13 dobles.', '104 cuenta los dobles dos veces; 90 cree que la última fila no tiene fichas.'],
      respuesta: [{ negrita: 'A' }, ', ', FF, ' = ', F('91 fichas')] }),
    ejemplo({ nivel: 3, titulo: 'Sumas que son primos', caso: 'primo|6', letra: 'B',
      enunciado: 'En un dominó doble seis, ¿cuántas fichas tienen como suma de puntos un número primo?',
      alternativas: ['21', '11', '10', '5', '12'], correcta: '11',
      datos: D1.concat(['Número primo: mayor que 1 y solo divisible entre 1 y él mismo: 2, 3, 5, 7, 11.']),
      solucion: [{ texto: 'Suma 2: 0–2 y 1–1. Suma 3: 0–3 y 1–2. Suma 5: 0–5, 1–4 y 2–3.', ecuacion: ['2 + 2 + 3 = 7'] },
        { texto: 'Suma 7: 1–6, 2–5 y 3–4. Suma 11: 5–6. La suma más alta es 12.', ecuacion: ['7 + 3 + 1 = ', F('11')] }],
      explica: ['21 cuenta cada ficha de números distintos dos veces, una por orden; 10 olvida el doble 1–1.', '5 cuenta las sumas primas, no las fichas; 12 suma el doble 6–6, que da 12 y no es primo.'],
      respuesta: [{ negrita: 'B' }, ', ', F('11 fichas')] }),
    ejemplo({ nivel: 3, titulo: 'Sin el cinco ni el seis', caso: 'sin56|6', letra: 'C',
      enunciado: 'De un dominó doble seis se sacan todas las fichas que llevan un 5 o un 6. ¿Cuántas fichas quedan en la caja?',
      alternativas: ['14', '21', '15', '10', '16'], correcta: '15',
      datos: D1,
      solucion: [{ texto: 'Las que quedan solo tienen números del 0 al 4: son un dominó doble cuatro.', ecuacion: ['5 + 4 + 3 + 2 + 1 = ', F('15')] },
        { texto: 'Comprobación: salen 7 con el 6 y 7 con el 5, pero la 5–6 está en las dos cuentas.', ecuacion: ['28 − (7 + 7 − 1) = 15'] }],
      explica: ['14 saca la 5–6 dos veces (28 − 14); 21 saca solo las del 6.', '10 cuenta las que quedan sin sus dobles; 16 olvida sacar el 5–5.'],
      respuesta: [{ negrita: 'C' }, ', ', F('15 fichas')] }),
    ejemplo({ nivel: 3, titulo: 'Hasta qué doble llega', caso: 'inverso|45', letra: 'D',
      enunciado: 'Un dominó completo tiene 45 fichas. ¿Cuál es su número más alto?',
      alternativas: ['9', '10', '7', '8', '6'], correcta: '8',
      datos: D1.concat(['Con números del 0 al n, la fila del 0 tiene n + 1 fichas.']),
      solucion: [{ texto: 'Por filas, las fichas son 1 + 2 + 3 + …; se suma hasta llegar a 45.', ecuacion: ['1 + 2 + … + 9 = 45'] },
        { texto: 'La fila más larga, la del 0, tiene 9 fichas: del 0–0 al 0–8.', ecuacion: [NN, ' = 9 − 1 = ', O('8')] }],
      explica: ['9 toma el largo de la fila del 0 y olvida que empieza en 0–0; 10 llega a 66 fichas.', '7 da 36 fichas y 6 da 28: no llegan a 45.'],
      respuesta: [{ negrita: 'D' }, ', ', NN, ' = ', O('8'), ': doble ocho'] }),
    ejemplo({ nivel: 3, titulo: 'Dos números que suman nueve', caso: 'suma|9|9', letra: 'E',
      enunciado: 'En un dominó doble nueve, ¿cuántas fichas suman 9 puntos entre sus dos partes?',
      alternativas: ['10', '6', '4', '9', '5'], correcta: '5',
      datos: D1,
      solucion: [{ texto: 'Desde la parte menor: 0–9, 1–8, 2–7, 3–6 y 4–5.', ecuacion: ['0 + 9 = 1 + 8 = … = 4 + 5'] },
        { texto: '9 es impar: ningún doble suma 9.', ecuacion: [F('5'), ' fichas'] }],
      explica: ['10 cuenta cada ficha en sus dos órdenes; 6 suma un doble que no existe.', '4 olvida la 0–9, y 9 cuenta las sumas de 1 en 1 hasta 9.'],
      respuesta: [{ negrita: 'E' }, ', ', F('5 fichas')] }),
  ];
  domino.ejemplos = EJEMPLOS_DOM;
  juntar('domino', EJEMPLOS_DOM, ['fichas|3', 'fichas|6', 'fichas|1', 'fichas|2', 'fichas|4']);

  // ====================================================================================================================
  // ---------- Idea 2: los puntos de todo el juego ----------
  // Objeto: el mismo dominó, ahora con un número resaltado. Cambia: el número más alto y el número que se sigue (k).
  // · Permanece: cada número sale n + 2 veces (una en cada ficha con otro número y dos en su doble).
  // · Progresa: la cuenta de mitades. · Se reserva: los puntos del doble seis (Predice). · Debe verse: las mitades
  // marcadas de un número, dos en su doble.
  const vecesDe = n => n + 2;
  const D2_DEF = 'Dominó doble n: una ficha por cada pareja de números del 0 al n, dobles incluidos.';
  const D2_MITAD = 'Cada ficha tiene dos mitades; los puntos de la ficha son la suma de sus dos mitades.';
  const D2_SUMA = 'Suma del 0 al n: 0 + 1 + 2 + … + n.';
  const D2 = [D2_DEF, D2_MITAD];
  const D2_VECES = 'Doble n: cada número sale n + 2 veces, una en cada ficha con otro número y dos en su doble.';
  const D2T = D2.concat([D2_SUMA, D2_VECES]);
  // Una ficha con las mitades del número k resaltadas.
  const marcaK = k => (a, b) => (a === k || b === k ? { mitades: [a === k ? 'factor' : null, b === k ? 'factor' : null] } : { tenue: true });
  const lecturaJ2 = v => [XX, ` = ${v.k}: sale ${vecesDe(v.n)} veces = `, NN, ' + 2'];
  const J2 = { meta: 6 };
  const SOL_J2 = unoA(2, 5).filter(n => vecesDe(n) === J2.meta);
  exige(SOL_J2.length === 1 && SOL_J2[0] === 4, 'juego de la idea 2: un solo juego en que cada número sale 6 veces');
  // Veces que sale el número k en el doble n, contado mitad por mitad (independiente de la fórmula).
  const vecesContadas = (n, k) => unoA(0, n).reduce((c, a) => c + unoA(a, n).reduce((d, b) => d + (a === k) + (b === k), 0), 0);
  const puntosContados = n => unoA(0, n).reduce((c, a) => c + unoA(a, n).reduce((d, b) => d + a + b, 0), 0);
  exige(unoA(1, 12).every(n => puntosContados(n) === puntosDe(n) && unoA(0, n).every(k => vecesContadas(n, k) === vecesDe(n))), 'la regla de la idea 2');

  // Tipos de «Ahora tú» y «Así se resuelve»: total de puntos · veces que sale un número · la ficha escondida.
  const N2 = { ahora: { total: [4, 7, 8, 11], veces: [3, 6, 7, 8, 10], falta: [5, 7, 8] }, resuelve: { total: [10, 13, 15], veces: [11, 12, 15], falta: [9, 10, 11] } };
  function casoPun(r, tipo, cual) {
    for (let i = 0; i < 300; i++) {
      const n = r.elegir(N2[cual][tipo]);
      if (tipo === 'total') { if (!usado('puntos', `total|${n}`)) return { tipo, n, bien: puntosDe(n) }; continue; }
      if (tipo === 'veces') { const k = r.ent(1, n); if (!usado('puntos', `veces|${n}|${k}`)) return { tipo, n, k, bien: vecesDe(n) }; continue; }
      const a = r.ent(0, n), b = r.ent(0, n);
      if (a === b || a + b < 2) continue;
      const [x, y] = [Math.min(a, b), Math.max(a, b)];
      if (!usado('puntos', `falta|${n}|${x}|${y}`)) return { tipo, n, x, y, P: puntosDe(n), bien: x + y, vistos: puntosDe(n) - x - y };
    }
    throw new Error('casoPun');
  }
  function enunPun(c, cual) {
    const quien = cual === 'ahora' ? 'Un dominó' : 'El dominó del club de la cuadra';
    if (c.tipo === 'total') return `${quien} es doble ${c.n}: sus números van del 0 al ${c.n}. ¿Cuántos puntos hay entre todas sus fichas?`;
    if (c.tipo === 'veces') return `${quien} es doble ${c.n}. Contando mitad por mitad, ¿cuántas veces sale el ${c.k} en todo el juego?`;
    return `${quien} es doble ${c.n} y tiene ${c.P} puntos en total. Falta una ficha, y las que quedan suman ${c.vistos} puntos. ¿Cuántos puntos tiene la ficha que falta?`;
  }
  function opcionesPun(c) {
    const n = c.n, S = sumaHasta(n);
    if (c.tipo === 'total') return opcionesNum(c.bien, [
      { id: 'unavez', valor: (n + 1) * S, error: 'RMP255', siFuera: `Sumar del 0 al ${n} está bien, pero cada número sale ${n + 2} veces y no ${n + 1}: en su doble sale dos veces.` },
      { id: 'mitad', valor: 2 * c.bien, error: 'RME12', siFuera: `Contar las veces de cada número está bien, pero contaste cada ficha dos veces, una por cada orden de sus mitades.` },
      { id: 'suma', valor: S, error: 'RMP256', siFuera: `Sumar del 0 al ${n} da los puntos de una sola vez cada número, pero cada número sale en varias fichas.` },
    ]);
    if (c.tipo === 'veces') return opcionesNum(c.bien, [
      { id: 'fichas', valor: n + 1, error: 'RMP255', siFuera: `Bien las ${n + 1} fichas que llevan el ${c.k}, pero en su doble el ${c.k} sale dos veces.` },
      { id: 'sindob', valor: n, error: 'RMP252', siFuera: `Bien las ${n} fichas del ${c.k} con otro número, pero falta su doble, donde sale dos veces.` },
      { id: 'orden', valor: 2 * (n + 1), error: 'RME12', siFuera: `Pensar en el ${c.k} junto a cada número está bien, pero contaste la misma ficha girada como otra.` },
    ]);
    return opcionesNum(c.bien, [
      { id: 'resta', valor: c.P - c.vistos + 1, error: 'RMP257', siFuera: `Restar está bien, pero no hay que sumar 1: la resta ${c.P} − ${c.vistos} ya da los puntos de la ficha.` },
      { id: 'total', valor: c.P, error: 'RMP258', siFuera: `Saber que el juego tiene ${c.P} puntos está bien, pero eso es todo el juego, no la ficha que falta.` },
      { id: 'mitadv', valor: Math.floor(c.bien / 2), error: 'RMP259', siFuera: `La resta está bien hecha, pero ya da los puntos de toda la ficha: no hay que partirla en dos.` },
      { id: 'otrot', valor: (n + 1) * S - c.vistos, error: 'RMP255', siFuera: `Restar está bien, pero el total del juego no es ${(n + 1) * S}: cada número sale ${n + 2} veces, no ${n + 1}.` },
    ]);
  }
  function figPunCaso(c) {
    if (c.tipo === 'falta') return fig({ escena: 'domino', meta: `Doble ${c.n}: ${c.P} puntos`, filas: [[{ v: [0, 1] }, { v: [2, 2] }, { v: [1, c.n] }, { v: [0, 0], oculta: true }]], columnas: 4 });
    if (c.tipo === 'veces') return fig({ escena: 'domino', meta: `Doble ${c.n}`, filas: [[{ v: [c.k, c.k], mitades: ['dato', 'dato'] }, { v: [c.k, c.k === 0 ? 1 : 0], mitades: ['dato', null] }, { v: [0, 0], oculta: true }]], columnas: 4 });
    return null;
  }
  function cuentaPun(c) {
    if (c.tipo === 'total') return { texto: `Cada número del 0 al ${c.n} sale ${c.n} + 2 veces; los números suman ${sumaHasta(c.n)}.`, ecuacion: [PP, ` = ${c.n + 2} × ${sumaHasta(c.n)} = `, F(c.bien)] };
    if (c.tipo === 'veces') return { texto: `Una vez en cada una de las ${c.n} fichas con otro número y dos veces en el ${c.k}–${c.k}.`, ecuacion: [`${c.n} + 2 = `, F(c.bien)] };
    return { texto: 'Lo que falta para llegar al total es la ficha escondida.', ecuacion: [`${c.P} − ${c.vistos} = `, F(c.bien)] };
  }

  const puntos = {
    id: 'puntos',
    titulo: 'Los puntos de todo el juego',
    pregunta: '¿Cuántos puntos hay en un dominó?',
    temas: ['Dominó: puntos'],
    pieza: PZ,
    aprendizaje: 'En un dominó doble n cada número sale n + 2 veces: así se suman los puntos de todo el juego.',
    actividad: 'Seguir un número por todo el dominó y contar en cuántas mitades sale.',
    lee: {
      tarjetas: [
        { titulo: 'Mitad por mitad', texto: 'Cada ficha tiene dos mitades. Los puntos de una ficha son la suma de sus dos mitades: la 2–5 tiene 7 puntos.',
          pieza: PZ, dibujo: fig({ escena: 'domino', filas: [[{ v: [2, 5] }, { v: [3, 3] }, { v: [0, 4] }]], columnas: 4 }) },
        { titulo: 'Las letras', texto: ['Sigue con ', NN, ', el número más alto. ', XX, ' es el número que marcas en las fichas, y ', PP, ' es cuántos puntos hay entre todas las fichas del juego.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un número y mira en qué mitades sale. Cuenta con cuidado su doble: ahí sale en las dos mitades.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Rosa marca, en todo el juego, las mitades que tienen un número. Cambia el juego y el número.',
      mision: {
        texto: 'Arma el juego en el que cada número sale 6 veces.',
        logrado: v => v.n === SOL_J2[0],
        bien: ['Listo: doble cuatro. Cinco fichas llevan el número, y en su doble sale dos veces.'],
      },
      voz: 'Mira las dos mitades del doble.',
      leyenda: [
        { s: NN, t: 'el número más alto del juego' },
        { s: XX, t: 'el número marcado en las fichas' },
      ],
      controles: [
        { id: 'n', etiqueta: 'Número más alto n', min: 2, max: 5, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
        { id: 'k', etiqueta: 'Número marcado x', min: 0, max: 5, paso: 1, inicio: 1, decimales: 0, color: 'c-i' },
      ],
      dibujo: v => { const k = Math.min(v.k, v.n); return figDom(v.n, { marca: marcaK(k), datos: { meta: `Doble ${v.n}: el ${k} marcado`, columnas: 6, nFilas: 6, huecos: 5 } }); },
      lectura: v => lecturaJ2({ n: v.n, k: Math.min(v.k, v.n) }),
      minimo: 3,
    },
    predice: {
      pregunta: 'En el dominó doble seis de Rosa, ¿cuántos puntos hay entre todas las fichas?',
      datos: ['Doble seis: 28 fichas, con números del 0 al 6.', '0 + 1 + 2 + 3 + 4 + 5 + 6 = 21'],
      voz: 'Sigue un número por todo el juego.',
      opciones: [
        { id: 'unavez', texto: '147 puntos', error: 'RMP255', siFuera: 'Sumar 21 por cada vez que sale un número está bien. Pero cada número sale 8 veces y no 7: en su doble sale en las dos mitades.' },
        { id: 'c', texto: '168 puntos', correcta: true },
        { id: 'suma', texto: '21 puntos', error: 'RMP256', siFuera: 'Sumar del 0 al 6 está bien. Pero eso cuenta cada número una sola vez, y cada uno sale en siete fichas.' },
        { id: 'orden', texto: '336 puntos', error: 'RME12', siFuera: 'Contar las veces de cada número está bien. Pero contaste cada ficha dos veces, una por cada orden de sus mitades.' },
      ],
      dibujo: fig({ escena: 'domino', meta: 'Doble seis', filas: [[{ v: [0, 6] }, { v: [3, 3] }, { v: [2, 5] }, { v: [0, 0], oculta: true }]], columnas: 4, nota: [{ t: 'P (todos los puntos) = ?' }] }),
      revelar: figDom(6, { marca: marcaK(3), datos: { meta: 'Doble seis: el 3 marcado', nota: [{ t: 'el 3 sale 8 veces; 8 × 21 = 168', papel: 'seguro' }] } }),
      coincide: 'Coincide: cada número sale 8 veces, siete fichas y una más por su doble.',
      noCoincide: 'Revisemos con un solo número: el 3, mitad por mitad.',
    },
    mira: {
      haz: ['Compáralo con otro número', 'Suma del 0 al 6'],
      pieza: PZ,
      datos: Object.assign(figDom(6, { marca: marcaK(3), desde: () => 0 }).datos, { meta: 'Doble seis: el 3 marcado', nota: [{ t: '0 + 1 + 2 + 3 + 4 + 5 + 6 = 21', desde: 1 }], notas: 1 }),
      voz: 'Primero, un número.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Sigue el 3: está en siete fichas, una con cada número del 0 al 6. En el 3–3 sale dos veces: una mitad más.', ecuacion: ['el 3 sale 7 + 1 = 8 veces'] },
        { estado: { corte: 1 }, texto: 'Con cualquier número pasa lo mismo: cada uno del 0 al 6 sale 8 veces.', ecuacion: ['0 + 1 + 2 + 3 + 4 + 5 + 6 = 21'] },
        { estado: { corte: 1 }, texto: 'Así, todo el juego tiene 8 veces la suma del 0 al 6.', ecuacion: [PP, ' = 8 × 21 = ', F('168')] },
      ],
    },
    regla: {
      texto: 'En un dominó doble n, cada número sale una vez en cada ficha con otro número y dos veces en su doble: n + 2 veces. Los puntos de todo el juego son n + 2 veces la suma del 0 al n.',
      ecuacion: [PP, ' = (', NN, ' + 2) × (0 + 1 + … + ', NN, ')'],
      condicion: 'el juego está completo, dobles incluidos, y no repite fichas.',
      voz: 'Cada número sale n + 2 veces.',
    },
    // En el mundo. Wikipedia («Mexican Train»): se juega con un dominó doble doce, de 91 fichas. La cuenta de los puntos
    // usa la regla con n = 12 (la Predice usa n = 6).
    mundo: {
      hecho: 'El tren mexicano se juega con un dominó doble doce',
      parrafos: [
        'En un juego llamado tren mexicano, cada jugador arma una fila de fichas que sale de una estación central. Se usa un dominó doble doce, que tiene 91 fichas.',
        ['En ese juego, cada número del 0 al 12 sale en 13 fichas y dos veces en su doble: 14 veces.',
          { linea: ['0 + 1 + … + 12 = 78'] },
          'Los puntos de todo el juego son 14 veces esa suma.'],
      ],
      pregunta: {
        texto: 'En el doble doce, ¿cuántos puntos hay entre todas las fichas?',
        opciones: [
          { id: 'c', texto: '1092 puntos', correcta: true },
          { id: 'unavez', texto: '1014 puntos', error: 'RMP255', siFuera: 'Sumar 78 por cada vez que sale un número está bien, pero cada número sale 14 veces y no 13: en su doble sale dos veces.' },
          { id: 'suma', texto: '78 puntos', error: 'RMP256', siFuera: 'Sumar del 0 al 12 está bien, pero cada número sale en trece fichas, no en una sola.' },
        ],
        porque: 'Cada número del 0 al 12 sale 14 veces: 14 × 78 = 1092 puntos.',
      },
      fuente: 'Wikipedia, «Mexican Train»: se juega con un dominó doble doce, de 91 fichas.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['total', 'veces', 'falta'][s % 3], c = casoPun(r, tipo, 'resuelve');
        const out = {
          enunciado: enunPun(c, 'resuelve'), datos: tipo === 'total' ? D2T.slice() : D2.slice(),
          pasos: [
            { tipo: 'pide', texto: tipo === 'total' ? 'Piden los puntos de todas las fichas.' : tipo === 'veces' ? `Piden en cuántas mitades sale el ${c.k}.` : 'Piden los puntos de la ficha que falta.' },
            { tipo: 'datos', texto: tipo === 'falta' ? `Doble ${c.n}: ${c.P} puntos en total; sin la ficha, ${c.vistos}.` : `Doble ${c.n}: números del 0 al ${c.n}, dobles incluidos.` },
            { tipo: 'regla', texto: tipo === 'falta' ? 'El total menos lo que se ve es lo que no se ve.' : 'Cada número sale una vez en cada ficha con otro número y dos veces en su doble.' },
            Object.assign({ tipo: 'cuentas' }, cuentaPun(c)),
            { tipo: 'sentido', texto: tipo === 'falta' ? `Comprobación: una ficha del doble ${c.n} tiene a lo más ${2 * c.n} puntos, y ${c.bien} no pasa de ahí.` : tipo === 'veces' ? 'Comprobación chica: en el doble uno, el 1 sale en 0–1 y dos veces en 1–1: 3 veces.' : 'Comprobación chica: el doble uno tiene 0–0, 0–1 y 1–1, con 0 + 1 + 2 = 3 puntos, y 3 × 1 = 3.' },
          ],
          respuesta: tipo === 'veces' ? [F(`${c.bien} veces`)] : [F(pl(c.bien, 'punto', 'puntos'))],
        };
        const d = figPunCaso(c);
        if (d) out.dibujo = d;
        return out;
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 total de puntos · 1 veces que sale un número · 2 la ficha que falta.
    ahoraTu: {
      pieza: PZ,
      voz: 'Sigue un número, mitad por mitad.',
      generar(s) {
        const r = azar(s), tipo = ['total', 'veces', 'falta'][s % 3];
        const { c, ops } = conOpciones(() => casoPun(r, tipo, 'ahora'), opcionesPun);
        const out = { pregunta: enunPun(c, 'ahora'), datos: tipo === 'total' ? D2T.slice() : D2.slice(), opciones: ops, solucion: cuentaPun(c) };
        const d = figPunCaso(c);
        if (d) out.dibujo = d;
        return out;
      },
    },
  };

  // ---------- Ejemplos resueltos de «Los puntos de todo el juego» ----------
  // Comprobados al cargar (exige, contando mitad por mitad): 1 → 12 · 2 → 30 · 3 → 42 · 4 → 11 · 5 → 6 · 6 → 105 ·
  // 7 → 7 · 8 → 495 · 9 → 98 · 10 → 63 · 11 → 9 (C) · 12 → 10 (A) · 13 → 96 (E) · 14 → 7 (B) · 15 → 108 (D).
  const dobles = n => unoA(0, n).reduce((c, a) => c + 2 * a, 0);
  const con6 = n => unoA(0, n).reduce((c, b) => c + n + b, 0);
  const paresPuntos = n => unoA(0, n).reduce((c, a) => c + unoA(a, n).filter(b => (a + b) % 2 === 0).reduce((d, b) => d + a + b, 0), 0);
  const conK = (n, k) => unoA(0, n).reduce((c, b) => c + k + b, 0);
  exige(puntosContados(2) === 12 && puntosContados(3) === 30 && dobles(6) === 42 && vecesContadas(9, 5) === 11 && vecesContadas(4, 1) === 6
    && puntosContados(5) === 105 && puntosContados(4) - 53 === 7 && puntosContados(9) === 495 && puntosContados(5) - 7 === 98 && con6(6) === 63
    && puntosContados(6) - 159 === 9 && paresPuntos(6) === 96 && puntosContados(6) - 96 === 72 && puntosContados(7) === 252 && puntosContados(8) === 360 && conK(8, 8) === 108
    && unoA(0, 5).filter(a => 2 * a + 2 * (a + 1) === puntosContados(6) - 150).join() === '4', 'ejemplos de la idea 2');
  const EJEMPLOS_PUN = [
    ejemplo({ nivel: 1, titulo: 'Los puntos del doble dos', caso: 'total|2',
      enunciado: 'Un dominó chico es doble dos: sus números van del 0 al 2. ¿Cuántos puntos hay entre todas sus fichas?',
      datos: D2T, figura: fig({ escena: 'domino', meta: 'Doble 2', filas: [[{ v: [0, 0] }, { v: [0, 1] }, { v: [0, 2] }], [{ v: [1, 1] }, { v: [1, 2] }], [{ v: [2, 2] }]], columnas: 4 }),
      solucion: [{ texto: 'Ficha por ficha: 0, 1, 2, 2, 3 y 4 puntos.', ecuacion: ['0 + 1 + 2 + 2 + 3 + 4 = 12'] },
        { texto: 'Con la regla: cada número sale 2 + 2 = 4 veces, y 0 + 1 + 2 = 3.', ecuacion: [PP, ' = 4 × 3 = ', F('12')] }],
      respuesta: [PP, ' = ', F('12 puntos')] }),
    ejemplo({ nivel: 1, titulo: 'Los puntos del doble tres', caso: 'total|3',
      enunciado: 'Un dominó es doble tres: sus números van del 0 al 3. ¿Cuántos puntos hay entre todas sus fichas?',
      datos: D2T,
      solucion: [{ texto: 'Cada número sale 3 + 2 = 5 veces, y del 0 al 3 suman 6.', ecuacion: [PP, ' = 5 × 6 = ', F('30')] }],
      respuesta: [PP, ' = ', F('30 puntos')] }),
    ejemplo({ nivel: 1, titulo: 'Solo los dobles', caso: 'dobles|6',
      enunciado: 'Del dominó doble seis se separan los siete dobles. ¿Cuántos puntos suman entre todos?',
      datos: [D2_MITAD, 'Dobles del doble seis: del 0–0 al 6–6.'],
      solucion: [{ texto: 'Cada doble tiene dos veces su número: 0, 2, 4, 6, 8, 10 y 12.', ecuacion: ['2 × (0 + 1 + … + 6) = 2 × 21 = ', F('42')] }],
      respuesta: [F('42 puntos')] }),
    ejemplo({ nivel: 1, titulo: 'El cinco en el doble nueve', caso: 'veces|9|5',
      enunciado: 'En un dominó doble nueve, contando mitad por mitad, ¿cuántas veces sale el 5?',
      datos: D2,
      solucion: [{ texto: 'Una vez en cada una de las 9 fichas del 5 con otro número, y dos veces en el 5–5.', ecuacion: ['9 + 2 = ', F('11')] }],
      respuesta: [F('11 veces')] }),
    ejemplo({ nivel: 1, titulo: 'El uno en el doble cuatro', caso: 'veces|4|1',
      enunciado: 'En un dominó doble cuatro, contando mitad por mitad, ¿cuántas veces sale el 1?',
      datos: D2, figura: fig({ escena: 'domino', meta: 'Doble 4', filas: [[{ v: [0, 1], mitades: [null, 'dato'] }, { v: [1, 1], mitades: ['dato', 'dato'] }, { v: [1, 2], mitades: ['dato', null] }, { v: [1, 3], mitades: ['dato', null] }, { v: [1, 4], mitades: ['dato', null] }]], columnas: 5 }),
      solucion: [{ texto: 'Cuatro fichas con otro número y el doble 1–1, que lo tiene dos veces.', ecuacion: ['4 + 2 = ', F('6')] }],
      respuesta: [F('6 veces')] }),
    ejemplo({ nivel: 2, titulo: 'Los puntos del doble cinco', caso: 'total|5',
      enunciado: 'Un dominó es doble cinco. ¿Cuántos puntos hay entre todas sus fichas?',
      datos: D2T,
      solucion: [{ texto: 'Cada número sale 5 + 2 = 7 veces.', ecuacion: ['0 + 1 + 2 + 3 + 4 + 5 = 15'] },
        { texto: 'Los puntos son 7 veces esa suma.', ecuacion: [PP, ' = 7 × 15 = ', F('105')] }],
      respuesta: [PP, ' = ', F('105 puntos')] }),
    ejemplo({ nivel: 2, titulo: 'La ficha escondida', caso: 'falta|4|53',
      enunciado: 'Un dominó doble cuatro está completo, menos una ficha. Las que quedan suman 53 puntos. ¿Cuántos puntos tiene la ficha que falta?',
      datos: D2T, figura: fig({ escena: 'domino', meta: 'Doble 4: 53 puntos a la vista', filas: [[{ v: [0, 4] }, { v: [2, 2] }, { v: [1, 3] }, { v: [0, 0], oculta: true }]], columnas: 4 }),
      solucion: [{ texto: 'El juego completo: cada número sale 6 veces, y del 0 al 4 suman 10.', ecuacion: [PP, ' = 6 × 10 = 60'] },
        { texto: 'Lo que falta para llegar a 60 es la ficha escondida.', ecuacion: ['60 − 53 = ', F('7')] }],
      respuesta: [F('7 puntos')] }),
    ejemplo({ nivel: 2, titulo: 'Los puntos del doble nueve', caso: 'total|9',
      enunciado: 'Un dominó es doble nueve: sus números van del 0 al 9. ¿Cuántos puntos hay entre todas sus fichas?',
      datos: D2T,
      solucion: [{ texto: 'Cada número sale 9 + 2 = 11 veces.', ecuacion: ['0 + 1 + … + 9 = 45'] },
        { texto: 'Los puntos son 11 veces esa suma.', ecuacion: [PP, ' = 11 × 45 = ', F('495')] }],
      respuesta: [PP, ' = ', F('495 puntos')] }),
    ejemplo({ nivel: 2, titulo: 'Se perdió la 2–5', caso: 'pierde|5|2|5',
      enunciado: 'De un dominó doble cinco se perdió la ficha 2–5. ¿Cuántos puntos suman las fichas que quedan?',
      datos: D2T,
      solucion: [{ texto: 'El juego completo: 7 veces la suma del 0 al 5.', ecuacion: ['7 × 15 = 105'] },
        { texto: 'Se resta la ficha perdida, de 2 + 5 = 7 puntos.', ecuacion: ['105 − 7 = ', F('98')] }],
      respuesta: [F('98 puntos')] }),
    ejemplo({ nivel: 2, titulo: 'Las fichas del seis', caso: 'con6|6',
      enunciado: 'En un dominó doble seis, ¿cuántos puntos suman, entre todas, las siete fichas que llevan un 6?',
      datos: D2,
      solucion: [{ texto: 'Las siete tienen un 6 cada una; la otra mitad va del 0 al 6.', ecuacion: ['7 × 6 = 42'] },
        { texto: 'Se suman las otras mitades: 0 + 1 + … + 6 = 21.', ecuacion: ['42 + 21 = ', F('63')] }],
      respuesta: [F('63 puntos')] }),
    ejemplo({ nivel: 3, titulo: 'La ficha que no está', caso: 'falta|6|159', letra: 'C',
      enunciado: 'Un dominó doble seis está completo, menos una ficha. Las que quedan suman 159 puntos. ¿Cuántos puntos tiene la ficha que falta?',
      alternativas: ['168', '10', '9', '18', '159'], correcta: '9',
      datos: D2T,
      solucion: [{ texto: 'El juego completo tiene 8 × 21 = 168 puntos.', ecuacion: ['8 × 21 = 168'] },
        { texto: 'La ficha que falta es lo que no se ve.', ecuacion: ['168 − 159 = ', F('9')] }],
      explica: ['168 es todo el juego, no la ficha; 10 suma 1 de más a la resta.', '18 da la resta dos veces, como si cada mitad fuera una ficha; 159 es lo que se ve, no lo que falta.'],
      respuesta: [{ negrita: 'C' }, ', ', F('9 puntos')] }),
    ejemplo({ nivel: 3, titulo: 'Dos dobles seguidos', caso: 'dosdob|6|150', letra: 'A',
      enunciado: 'De un dominó doble seis se esconden dos dobles seguidos, como el 2–2 y el 3–3. Las fichas que quedan suman 150 puntos. ¿Cuántos puntos tiene el más alto de los dos dobles escondidos?',
      alternativas: ['10', '9', '18', '8', '12'], correcta: '10',
      datos: D2T,
      solucion: [{ texto: 'Escondido: lo que falta para el total. Todo el juego tiene 8 × 21 = 168 puntos.', ecuacion: ['168 − 150 = 18'] },
        { texto: 'Dos dobles seguidos valen 0 + 2, 2 + 4, 4 + 6, 6 + 8, 8 + 10 o 10 + 12. Solo 8 + 10 da 18: son el 4–4 y el 5–5.', ecuacion: ['8 + 10 = 18  →  ', F('10')] }],
      explica: ['9 parte 18 en dos partes iguales, pero dos dobles seguidos no valen lo mismo; 18 es lo que valen los dos juntos.', '8 es el doble más bajo, el 4–4; 12 es el 6–6, que con su vecino 5–5 daría 22.'],
      respuesta: [{ negrita: 'A' }, ', ', F('10 puntos'), ': el 5–5'] }),
    ejemplo({ nivel: 3, titulo: 'Solo las sumas pares', caso: 'parespun|6', letra: 'E',
      enunciado: 'En un dominó doble seis, ¿cuántos puntos suman, entre todas, las fichas cuya suma de puntos es par?',
      alternativas: ['168', '84', '16', '72', '96'], correcta: '96',
      datos: D2.concat(['Suma par: dos mitades pares o dos impares; el 0 es par.']),
      solucion: [{ texto: 'Mitades pares (0, 2, 4, 6): 10 fichas. Cada número par sale en 5 de ellas: 4 en otras fichas y 2 en su doble.', ecuacion: ['5 × (0 + 2 + 4 + 6) = 60'] },
        { texto: 'Mitades impares (1, 3, 5): 6 fichas. Cada impar sale 3 + 1 = 4 veces.', ecuacion: ['60 + 4 × (1 + 3 + 5) = ', F('96')] }],
      explica: ['168 son los puntos de todo el juego; 84 cree que justo la mitad de los puntos cae en las sumas pares.', '16 cuenta las fichas de suma par, no sus puntos; 72 suma las de suma impar (168 − 96).'],
      respuesta: [{ negrita: 'E' }, ', ', F('96 puntos')] }),
    ejemplo({ nivel: 3, titulo: '¿Qué juego es?', caso: 'inverso|252', letra: 'B',
      enunciado: 'Un dominó completo tiene 252 puntos entre todas sus fichas. ¿Cuál es su número más alto?',
      alternativas: ['6', '7', '8', '9', '5'], correcta: '7',
      datos: D2T,
      solucion: [{ texto: 'Se prueba la regla: con n = 6 salen 8 × 21 = 168, poco. Con n = 7, cada número sale 9 veces.', ecuacion: ['0 + 1 + … + 7 = 28'] },
        { texto: 'Los puntos son 9 veces esa suma.', ecuacion: ['9 × 28 = 252  →  ', NN, ' = ', O('7')] }],
      explica: ['6 da 168 puntos; 8 da 10 × 36 = 360, y 9 da 11 × 45 = 495.', '5 da 7 × 15 = 105: muy lejos de 252.'],
      respuesta: [{ negrita: 'B' }, ', ', NN, ' = ', O('7'), ': doble siete'] }),
    ejemplo({ nivel: 3, titulo: 'Las fichas del ocho', caso: 'con8|8', letra: 'D',
      enunciado: 'En un dominó doble ocho, ¿cuántos puntos suman, entre todas, las fichas que llevan un 8?',
      alternativas: ['72', '36', '124', '108', '92'], correcta: '108',
      datos: D2,
      solucion: [{ texto: 'Son 9 fichas, del 0–8 al 8–8: cada una tiene un 8.', ecuacion: ['9 × 8 = 72'] },
        { texto: 'Las otras mitades van del 0 al 8.', ecuacion: ['72 + (0 + 1 + … + 8) = 72 + 36 = ', F('108')] }],
      explica: ['72 suma solo los ochos; 36 suma solo las otras mitades.', '124 cuenta dos veces el 8–8, de 16 puntos; 92 lo olvida.'],
      respuesta: [{ negrita: 'D' }, ', ', F('108 puntos')] }),
  ];
  puntos.ejemplos = EJEMPLOS_PUN;
  juntar('puntos', EJEMPLOS_PUN, ['total|6', 'veces|4|1', 'veces|4|0', 'veces|4|2', 'veces|4|3', 'veces|4|4', 'total|12']);

  // ====================================================================================================================
  // ---------- Los dados: las 24 posiciones de un dado común ----------
  // Un dado es [arriba, abajo, frente, atrás, izquierda, derecha]. Se parte del 1 arriba, 2 al frente y 4 a la derecha
  // (el dado común de hoy) y se generan sus 24 posiciones girando: así los dibujos nunca muestran un dado imposible.
  const giros = [d => [d[0], d[1], d[5], d[4], d[2], d[3]], d => [d[4], d[5], d[2], d[3], d[1], d[0]], d => [d[2], d[3], d[1], d[0], d[4], d[5]]];
  const POSICIONES = (() => {
    const vistos = new Map(), cola = [[1, 6, 2, 5, 3, 4]];
    while (cola.length) { const d = cola.pop(), k = d.join(''); if (vistos.has(k)) continue; vistos.set(k, d); giros.forEach(gi => cola.push(gi(d))); }
    return [...vistos.values()];
  })();
  exige(POSICIONES.length === 24 && POSICIONES.every(d => d[0] + d[1] === 7 && d[2] + d[3] === 7 && d[4] + d[5] === 7), 'las 24 posiciones del dado');
  const ARR = 0, ABA = 1, FRE = 2, ATR = 3, IZQ = 4, DER = 5;
  // La posición con estas caras: { 0: arriba, 2: frente, … } (la primera que cumpla).
  const posicion = caras => POSICIONES.find(d => Object.keys(caras).every(i => d[i] === caras[i])) || null;
  const dadoFig = (d, papeles) => Object.assign({ arriba: d[ARR], frente: d[FRE], derecha: d[DER] }, papeles ? { papeles } : {});
  // La menor (o mayor) suma de las caras de estos lugares, en todas las posiciones.
  const extremo = (lugares, mayor) => (mayor ? Math.max : Math.min)(...POSICIONES.map(d => lugares.reduce((s, i) => s + d[i], 0)));
  const vecinas = (x, y) => x !== y && x + y !== 7;

  // ====================================================================================================================
  // ---------- Idea 3: caras opuestas suman siete ----------
  // Objeto: el dado del ludo de Leo. Cambia: la cara de arriba. · Permanece: la de abajo y la de arriba suman 7.
  // · Progresa: el panel «Abajo». · Se reserva: la pila de tres dados (Predice). · Debe verse: arriba y abajo a la vez.
  const D3_DADO = 'Dado común: caras opuestas suman 7 (el 1 y el 6, el 2 y el 5, el 3 y el 4).';
  const D3_TAPA = 'Cara tapada: la que toca la mesa u otro dado.';
  const D3_PILA = 'Pila: los dados van uno encima de otro, sobre la mesa.';
  const D3 = [D3_DADO, D3_TAPA];
  const tapadasPila = (k, a) => 7 * k - a;
  // Pila de dados con la cara a arriba del todo; los de abajo, en posiciones que varían con i (dibujo creíble).
  function pilaFig(k, a, extra = {}) {
    const dados = unoA(0, k - 1).map(i => dadoFig(i === 0 ? posicion({ [ARR]: a }) : POSICIONES[(5 * i + 3) % 24], i === 0 ? { arriba: 'dato' } : null));
    return fig(Object.assign({ escena: 'dados', disp: 'pila', dados, nMax: Math.max(3, k) }, extra));
  }
  const unDado = (d, extra = {}, papeles) => fig(Object.assign({ escena: 'dados', disp: 'fila', dados: [dadoFig(d, papeles)] }, extra));
  const lecturaJ3 = a => [AA, ` = ${a}; abajo: 7 − ${a} = ${7 - a}`];
  const J3 = { abajo: 3 };
  const SOL_J3 = unoA(1, 6).filter(a => 7 - a === J3.abajo);
  exige(SOL_J3.length === 1 && SOL_J3[0] === 4, 'juego de la idea 3');

  const N3 = { ahora: { k: [2, 4, 5, 6] }, resuelve: { k: [7, 8, 9] } };
  function casoDad(r, tipo, cual) {
    for (let i = 0; i < 300; i++) {
      if (tipo === 'pila') { const k = r.elegir(N3[cual].k), a = r.ent(1, 6); if (!usado('dados', `pila|${k}|${a}`)) return { tipo, k, a, bien: tapadasPila(k, a) }; continue; }
      if (tipo === 'tres') { const d = r.elegir(POSICIONES); if (!usado('dados', `tres|${d.join('')}`)) return { tipo, d, bien: 21 - d[ARR] - d[FRE] - d[DER] }; continue; }
      const k = r.elegir(N3[cual].k), a = r.ent(1, 6), O = tapadasPila(k, a);
      if (!usado('dados', `inv|${k}|${a}`)) return { tipo, k, a, O, bien: a };
    }
    throw new Error('casoDad');
  }
  function enunDad(c, cual) {
    const quien = cual === 'ahora' ? 'Leo' : 'Una profesora';
    if (c.tipo === 'pila') return `${quien} apila ${c.k} dados comunes sobre la mesa. Arriba del todo se ve un ${c.a}. ¿Cuánto suman las caras tapadas?`;
    if (c.tipo === 'tres') return `${quien} pone un dado común sobre la mesa. Se ven el ${c.d[ARR]} arriba, el ${c.d[FRE]} al frente y el ${c.d[DER]} a la derecha. ¿Cuánto suman las otras tres caras?`;
    return `${quien} apila ${c.k} dados comunes sobre la mesa. Las caras tapadas suman ${c.O}. ¿Qué número se ve arriba del todo?`;
  }
  function opcionesDad(c) {
    if (c.tipo === 'pila') return opcionesNum(c.bien, [
      { id: 'todo', valor: 7 * c.k, error: 'RMP260', siFuera: `Sumar 7 por cada dado está bien, pero el ${c.a} de arriba se ve: no está tapado.` },
      { id: 'sinarr', valor: 7 * (c.k - 1), error: 'RMP261', siFuera: `Bien los 7 de cada dado de abajo, pero falta la cara de abajo del dado de arriba, que también está tapada.` },
      { id: 'vista', valor: 21 * c.k - c.a, error: 'RME11', siFuera: `Restar lo que se ve está bien pensado, pero los costados también se ven: no están tapados.` },
      { id: 'arr', valor: 7 * (c.k - 1) + c.a, error: 'RMP262', siFuera: `Bien los dados de abajo, pero la cara que toca al dado de arriba es la opuesta del ${c.a}, no el ${c.a}.` },
    ]);
    if (c.tipo === 'tres') {
      const v = c.d[ARR] + c.d[FRE] + c.d[DER];
      return opcionesNum(c.bien, [
        { id: 'vistos', valor: v, error: 'RME10', siFuera: `Sumaste las caras que se ven, ${c.d[ARR]} + ${c.d[FRE]} + ${c.d[DER]} = ${v}: pero las otras son sus opuestas, que suman ${c.bien}.` },
        { id: 'todo', valor: 21, error: 'RMP263', siFuera: 'Saber que un dado tiene 21 puntos está bien, pero hay que restar las tres caras que se ven.' },
        { id: 'doble', valor: 42 - v, error: 'RMP264', siFuera: 'Usar las opuestas está bien, pero cada opuesta se cuenta una vez: 7 menos lo que se ve, tres veces.' },
      ]);
    }
    return opcionesNum(c.bien, [
      { id: 'opuesta', valor: 7 - c.a, error: 'RMP262', siFuera: `Bien los 7 por dado, pero lo que falta para ${7 * c.k} es la cara de arriba, no la de abajo del dado de arriba.` },
      { id: 'resto', valor: c.O % 7, error: 'RMP265', siFuera: `Repartir de 7 en 7 está bien pensado, pero ${c.O} no es lo que tapan ${c.k} dados completos: falta lo que se ve.` },
      { id: 'abajo', valor: c.a === 1 ? 2 : c.a - 1, error: 'RMP261', siFuera: `Restar de ${7 * c.k} está bien, pero la diferencia ya es la cara de arriba, sin quitarle uno.` },
    ].filter(x => x.valor >= 1 && x.valor <= 6));
  }
  function figDadCaso(c) {
    if (c.tipo === 'pila') return pilaFig(c.k, c.a);
    if (c.tipo === 'tres') return unDado(c.d, {}, { arriba: 'dato', frente: 'dato', derecha: 'dato' });
    return fig({ escena: 'dados', disp: 'pila', dados: unoA(0, c.k - 1).map(i => dadoFig(POSICIONES[(5 * i + 3) % 24])).map((d, i) => (i === 0 ? Object.assign(d, { arriba: '?' }) : d)), nMax: Math.max(3, c.k), nota: [{ t: `tapadas: ${c.O}` }] });
  }
  function cuentaDad(c) {
    if (c.tipo === 'pila') return { texto: `${c.k - 1 === 1 ? 'El dado de abajo tapa' : `Cada uno de los ${c.k - 1} dados de abajo tapa`} un par de opuestas: 7. El de arriba tapa la opuesta del ${c.a}.`, ecuacion: [TT, ` = 7 × ${c.k} − ${c.a} = `, F(c.bien)] };
    if (c.tipo === 'tres') return { texto: 'Las tres caras que no se ven son las opuestas de las que se ven.', ecuacion: [`${7 - c.d[ARR]} + ${7 - c.d[FRE]} + ${7 - c.d[DER]} = `, F(c.bien)] };
    return { texto: `Con ${c.k} dados, la cuenta es 7 × ${c.k} − arriba; lo que falta para ${7 * c.k} es la cara de arriba.`, ecuacion: [`${7 * c.k} − ${c.O} = `, F(c.bien)] };
  }

  const dados = {
    id: 'dados',
    titulo: 'Caras opuestas suman siete',
    pregunta: '¿Cuánto suman las caras tapadas de una pila de dados?',
    temas: ['Dados: caras opuestas'],
    pieza: PZ,
    aprendizaje: 'En un dado común, cada cara y su opuesta suman 7; con eso se saben las caras que no se ven.',
    actividad: 'Girar el dado del ludo y mirar qué cara toca la mesa.',
    lee: {
      tarjetas: [
        { titulo: 'El dado del ludo', texto: 'Leo, el hermano de Rosa, juega ludo. Su dado es un dado común: un cubo con puntos del 1 al 6, y en él cada cara y la de enfrente suman 7.',
          pieza: PZ, dibujo: unDado(posicion({ [ARR]: 1, [FRE]: 2 })) },
        { titulo: 'Las letras', texto: ['En esta idea, ', AA, ' es la cara de arriba, ', KK, ' es cuántos dados hay y ', TT, ' es cuánto suman las caras tapadas (la T de «tapadas»).'] },
        { titulo: 'Qué mirar al jugar', texto: 'Gira el dado: cambia la cara de arriba. El cuadro «Abajo» muestra la cara que toca la mesa, que no se ve.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Leo gira su dado sobre la mesa. El cuadro de la derecha muestra la cara que queda abajo.',
      mision: {
        texto: 'Pon el dado de modo que toque la mesa con el 3.',
        logrado: v => v.a === SOL_J3[0],
        bien: ['Listo: el 4 arriba deja el 3 abajo. Juntos suman 7.'],
      },
      voz: 'Mira arriba y abajo a la vez.',
      leyenda: [{ s: AA, t: 'la cara de arriba' }],
      controles: [{ id: 'a', etiqueta: 'Cara de arriba a', min: 1, max: 6, paso: 1, inicio: 1, decimales: 0, color: 'c-o' }],
      dibujo: v => unDado(posicion({ [ARR]: v.a }), { abajo: { valor: 7 - v.a } }, { arriba: 'dato' }),
      lectura: v => lecturaJ3(v.a),
      minimo: 3,
    },
    predice: {
      pregunta: 'Leo apila tres dados comunes sobre la mesa. Arriba del todo se ve un 2. ¿Cuánto suman las caras tapadas, las que tocan la mesa u otro dado?',
      datos: [D3_DADO, 'Tres dados en pila; arriba del todo, un 2.'],
      voz: 'Piensa dado por dado.',
      opciones: [
        { id: 'c', texto: '19', correcta: true },
        { id: 'todo', texto: '21', error: 'RMP260', siFuera: 'Sumar 7 por cada dado está bien: 7 × 3 = 21. Pero el 2 de arriba se ve, y no está tapado.' },
        { id: 'sinarr', texto: '14', error: 'RMP261', siFuera: 'Los dos dados de abajo están bien: 7 + 7 = 14. Pero falta la cara de abajo del dado de arriba, que toca al de en medio.' },
        { id: 'vista', texto: '61', error: 'RME11', siFuera: 'Restar lo que se ve de los 63 puntos está bien pensado. Pero los costados de los dados también se ven: 63 − 2 = 61 cuenta caras que no están tapadas.' },
      ],
      dibujo: pilaFig(3, 2, { nota: [{ t: 'T (las tapadas) = ?' }] }),
      revelar: pilaFig(3, 2, { nota: [{ t: '5 + 7 + 7 = 19', papel: 'seguro' }] }),
      coincide: 'Coincide: cada dado de abajo tapa un par de opuestas, y el de arriba solo el 5.',
      noCoincide: 'Revisemos dado por dado, de arriba hacia abajo.',
    },
    mira: {
      haz: ['Mira el dado del medio', 'Mira el dado de abajo'],
      pieza: PZ,
      datos: Object.assign(pilaFig(3, 2).datos, { nota: [{ t: 'dado de arriba: abajo 7 − 2 = 5', desde: 0 }, { t: 'dado del medio: 7', desde: 1 }, { t: 'dado de abajo: 7', desde: 2 }] }),
      voz: 'Empieza por el dado de arriba.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El dado de arriba muestra el 2; su cara de abajo, tapada, es la opuesta: 5.', ecuacion: ['7 − 2 = 5'] },
        { estado: { corte: 1 }, texto: 'El del medio tapa arriba y abajo: un par de caras opuestas, que suman 7.', ecuacion: ['5 + 7 = 12'] },
        { estado: { corte: 2 }, texto: 'El de abajo también tapa un par de opuestas: arriba y la que toca la mesa.', ecuacion: [TT, ' = 5 + 7 + 7 = 7 × 3 − 2 = ', F('19')] },
      ],
    },
    regla: {
      texto: 'En un dado común, cada cara y su opuesta suman 7. En una pila de k dados, cada dado de abajo tapa un par de opuestas, 7 puntos, y el de arriba tapa solo la opuesta de la cara a, que se ve. Las tapadas suman 7 por cada dado, menos a.',
      ecuacion: [TT, ' = 7 × ', KK, ' − ', AA],
      condicion: 'son dados comunes, apilados en una sola columna sobre la mesa.',
      voz: 'Arriba y abajo siempre suman 7.',
    },
    // En el mundo. Eerkens y de Voogt (2017), Acta Archaeologica 88: en 110 dados fechados de los Países Bajos, el orden
    // «sietes» (opuestas suman 7) domina en tiempos romanos, el orden «primos» (1-2, 3-4, 5-6) en la Edad Media, y desde
    // cerca de 1450 vuelven los «sietes». Nota de prensa de UC Davis (enero de 2018).
    mundo: {
      hecho: 'Los dados no siempre tuvieron el mismo orden',
      parrafos: [
        'Dos arqueólogos estudiaron 110 dados antiguos hallados en los Países Bajos. Los de la época romana ya tenían el orden de hoy: caras opuestas que suman 7.',
        'En la Edad Media, en cambio, muchos dados tenían el 1 frente al 2, el 3 frente al 4 y el 5 frente al 6. Desde cerca del año 1450 volvió el orden de los sietes.',
      ],
      pregunta: {
        texto: 'Un dado medieval tiene el 1 frente al 2, el 3 frente al 4 y el 5 frente al 6. Si arriba se ve un 5, ¿qué número toca la mesa?',
        opciones: [
          { id: 'c', texto: '6', correcta: true },
          { id: 'siete', texto: '2', error: 'RME10', siFuera: 'Buscar la cara opuesta está bien, pero en este dado las opuestas no suman 7: el 5 está frente al 6.' },
          { id: 'suma', texto: '11', error: 'RMP262', siFuera: 'El 6 es la cara opuesta, pero se pregunta qué número toca la mesa, no cuánto suman las dos.' },
        ],
        porque: 'En ese dado, el 5 y el 6 son caras opuestas: si el 5 está arriba, el 6 toca la mesa.',
      },
      fuente: 'Eerkens y de Voogt (2017), «The Evolution of Cubic Dice…», Acta Archaeologica 88: 110 dados de los Países Bajos.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['pila', 'tres', 'inv'][s % 3], c = casoDad(r, tipo, 'resuelve');
        return {
          enunciado: enunDad(c, 'resuelve'), datos: tipo === 'tres' ? [D3_DADO] : D3.concat([D3_PILA]), dibujo: figDadCaso(c),
          pasos: [
            { tipo: 'pide', texto: tipo === 'pila' ? 'Piden cuánto suman las caras tapadas de la pila.' : tipo === 'tres' ? 'Piden cuánto suman las tres caras que no se ven.' : 'Piden la cara de arriba de la pila.' },
            { tipo: 'datos', texto: tipo === 'tres' ? `Se ven el ${c.d[ARR]}, el ${c.d[FRE]} y el ${c.d[DER]}.` : tipo === 'pila' ? `${c.k} dados en pila; arriba, un ${c.a}.` : `${c.k} dados en pila; tapadas: ${c.O}.` },
            { tipo: 'regla', texto: tipo === 'tres' ? 'Cada cara que no se ve es la opuesta de una que se ve: suman 7.' : 'Cada dado de abajo tapa un par de opuestas; el de arriba tapa la opuesta de la que se ve.' },
            Object.assign({ tipo: 'cuentas' }, cuentaDad(c)),
            { tipo: 'sentido', texto: tipo === 'inv' ? 'Comprobación: la cara de arriba es un número del 1 al 6.' : tipo === 'pila' ? `Comprobación: es menos que 7 × ${c.k}, porque la cara de arriba no está tapada.` : 'Comprobación: las seis caras juntas suman 21.' },
          ],
          respuesta: tipo === 'inv' ? [AA, ' = ', O(c.bien)] : [F(c.bien)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 tapadas de una pila · 1 las tres caras que no se ven · 2 la cara de arriba.
    ahoraTu: {
      pieza: PZ,
      voz: 'Cada cara tiene su opuesta.',
      generar(s) {
        const r = azar(s), tipo = ['pila', 'tres', 'inv'][s % 3];
        const { c, ops } = conOpciones(() => casoDad(r, tipo, 'ahora'), opcionesDad, tipo === 'tres' ? 4 : 3);
        return { pregunta: enunDad(c, 'ahora'), datos: tipo === 'tres' ? [D3_DADO] : D3.concat([D3_PILA]), dibujo: figDadCaso(c), opciones: ops, solucion: cuentaDad(c) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Caras opuestas suman siete» ----------
  // Comprobados al cargar: 1 → 2 · 2 → 4 · 3 → 8 · 4 → 21 · 5 → 9 · 6 → 25 · 7 → 14 · 8 → 5 · 9 → 29 · 10 → 5 dados ·
  // 11 → 10 (D) · 12 → 66 (B) · 13 → 61 (A) · 14 → 13 (E) · 15 → 2 (C).
  const D11 = [posicion({ [ARR]: 6, [FRE]: 2 }), posicion({ [ARR]: 1, [FRE]: 3 }), posicion({ [ARR]: 4, [FRE]: 6 })];
  const invPila = O => unoA(1, 20).flatMap(k => unoA(1, 6).filter(a => 7 * k - a === O).map(a => ({ k, a })));
  exige(7 - 5 === 2 && 7 - 3 === 4 && tapadasPila(2, 6) === 8 && 1 + 2 + 3 + 4 + 5 + 6 === 21 && (7 - 2) + (7 - 4) + (7 - 6) === 9
    && tapadasPila(4, 3) === 25 && (() => { const d = posicion({ [ARR]: 1, [FRE]: 2 }); return d[DER] === 4 && d[ABA] + d[ATR] + d[IZQ] === 14; })()
    && invPila(16).length === 1 && invPila(16)[0].a === 5 && tapadasPila(5, 6) === 29 && invPila(33).length === 1 && invPila(33)[0].k === 5
    && D11.every(Boolean) && D11.reduce((s, d) => s + d[ATR], 0) === 10 && tapadasPila(10, 4) === 66 && 84 - tapadasPila(4, 5) === 61
    && (7 - 2) + 7 + (7 - 6) === 13 && invPila(40).length === 1 && invPila(40)[0].a === 2, 'ejemplos de la idea 3');
  const EJEMPLOS_DAD = [
    ejemplo({ nivel: 1, titulo: 'La cara de abajo', caso: 'abajo|5',
      enunciado: 'Un dado común está sobre la mesa y arriba se ve un 5. ¿Qué número toca la mesa?',
      datos: [D3_DADO], figura: unDado(posicion({ [ARR]: 5 }), {}, { arriba: 'dato' }),
      solucion: [{ texto: 'La cara que toca la mesa es la opuesta de la de arriba.', ecuacion: ['7 − 5 = ', F('2')] }],
      respuesta: [F('2')] }),
    ejemplo({ nivel: 1, titulo: 'La cara de atrás', caso: 'atras|3',
      enunciado: 'Un dado común muestra un 3 en la cara del frente. ¿Qué número tiene la cara de atrás?',
      datos: [D3_DADO],
      solucion: [{ texto: 'Frente y atrás son caras opuestas.', ecuacion: ['7 − 3 = ', F('4')] }],
      respuesta: [F('4')] }),
    ejemplo({ nivel: 1, titulo: 'Dos dados en pila', caso: 'pila|2|6',
      enunciado: 'Se apilan 2 dados comunes sobre la mesa y arriba del todo se ve un 6. ¿Cuánto suman las caras tapadas?',
      datos: D3, figura: pilaFig(2, 6),
      solucion: [{ texto: 'El de abajo tapa un par de opuestas: 7. El de arriba tapa la opuesta del 6: 1.', ecuacion: [TT, ' = 7 + 1 = ', F('8')] }],
      respuesta: [TT, ' = ', F('8')] }),
    ejemplo({ nivel: 1, titulo: 'Todo un dado', caso: 'total',
      enunciado: '¿Cuántos puntos tiene un dado común entre sus seis caras?',
      datos: [D3_DADO],
      solucion: [{ texto: 'Tres pares de caras opuestas, de 7 puntos cada uno.', ecuacion: ['3 × 7 = 1 + 2 + 3 + 4 + 5 + 6 = ', F('21')] }],
      respuesta: [F('21 puntos')] }),
    ejemplo({ nivel: 1, titulo: 'Tres dados sueltos', caso: 'sueltos|2|4|6',
      enunciado: 'Tres dados comunes están sueltos sobre la mesa; arriba muestran 2, 4 y 6. ¿Cuánto suman las tres caras que tocan la mesa?',
      datos: [D3_DADO],
      solucion: [{ texto: 'Cada cara de abajo es la opuesta de la de arriba: 5, 3 y 1.', ecuacion: ['5 + 3 + 1 = ', F('9')] }],
      respuesta: [F('9')] }),
    ejemplo({ nivel: 2, titulo: 'Cuatro dados en pila', caso: 'pila|4|3',
      enunciado: 'Se apilan 4 dados comunes sobre la mesa; arriba del todo se ve un 3. ¿Cuánto suman las caras tapadas?',
      datos: D3.concat([D3_PILA]), figura: pilaFig(4, 3),
      solucion: [{ texto: 'Los tres dados de abajo tapan cada uno un par de opuestas.', ecuacion: ['3 × 7 = 21'] },
        { texto: 'El de arriba tapa la opuesta del 3, que es 4.', ecuacion: [TT, ' = 21 + 4 = 7 × 4 − 3 = ', F('25')] }],
      respuesta: [TT, ' = ', F('25')] }),
    ejemplo({ nivel: 2, titulo: 'Lo que no se ve', caso: 'tres|162534',
      enunciado: 'Un dado común sobre la mesa muestra el 1 arriba, el 2 al frente y el 4 a la derecha. ¿Cuánto suman las tres caras que no se ven?',
      datos: [D3_DADO], figura: unDado(posicion({ [ARR]: 1, [FRE]: 2 }), {}, { arriba: 'dato', frente: 'dato', derecha: 'dato' }),
      solucion: [{ texto: 'Las que no se ven son las opuestas: abajo 6, atrás 5 e izquierda 3.', ecuacion: ['6 + 5 + 3 = 14'] },
        { texto: 'También: todo el dado menos lo que se ve.', ecuacion: ['21 − (1 + 2 + 4) = ', F('14')] }],
      respuesta: [F('14')] }),
    ejemplo({ nivel: 2, titulo: 'Arriba de la pila', caso: 'inv|3|5',
      enunciado: 'En una pila de 3 dados comunes, las caras tapadas suman 16. ¿Qué número se ve arriba del todo?',
      datos: D3.concat([D3_PILA]),
      solucion: [{ texto: 'La regla: 7 por dado, menos la cara de arriba.', ecuacion: ['7 × 3 − ', AA, ' = 16'] },
        { texto: 'Lo que falta para 21 es la cara de arriba.', ecuacion: [AA, ' = 21 − 16 = ', O('5')] }],
      respuesta: [AA, ' = ', O('5')] }),
    ejemplo({ nivel: 2, titulo: 'Cinco dados en pila', caso: 'pila|5|6',
      enunciado: 'Se apilan 5 dados comunes sobre la mesa; arriba del todo se ve un 6. ¿Cuánto suman las caras tapadas?',
      datos: D3.concat([D3_PILA]), figura: pilaFig(5, 6),
      solucion: [{ texto: 'Cuatro dados tapan un par de opuestas cada uno; el de arriba tapa el 1.', ecuacion: [TT, ' = 7 × 5 − 6 = ', F('29')] }],
      respuesta: [TT, ' = ', F('29')] }),
    ejemplo({ nivel: 2, titulo: '¿Cuántos dados?', caso: 'cuantos|33|2',
      enunciado: 'En una pila de dados comunes, arriba del todo se ve un 2 y las caras tapadas suman 33. ¿Cuántos dados hay?',
      datos: D3.concat([D3_PILA]),
      solucion: [{ texto: 'Se suma lo que se ve arriba a lo tapado: así se completan los pares.', ecuacion: ['33 + 2 = 35'] },
        { texto: 'Cada dado aporta un par de 7.', ecuacion: [KK, ' = 35 ÷ 7 = ', I('5')] }],
      respuesta: [KK, ' = ', I('5'), ' dados'] }),
    ejemplo({ nivel: 3, titulo: 'Las caras de atrás', caso: 'atras3', letra: 'D',
      enunciado: 'En una pila de 3 dados comunes, las caras del frente muestran, de arriba hacia abajo, 2, 3 y 6. ¿Cuánto suman las caras de atrás de los tres dados?',
      alternativas: ['11', '21', '9', '10', '12'], correcta: '10',
      datos: [D3_DADO, D3_PILA], figura: fig({ escena: 'dados', disp: 'pila', dados: D11.map(d => dadoFig(d, { frente: 'dato' })), nMax: 3 }),
      solucion: [{ texto: 'Cada cara de atrás es la opuesta de la del frente: 5, 4 y 1.', ecuacion: ['5 + 4 + 1 = ', F('10')] }],
      explica: ['11 suma las del frente (2 + 3 + 6); 21 suma 7 por dado sin restar el frente.', '9 y 12 se equivocan en una opuesta: el 3 va con el 4 y el 6 con el 1.'],
      respuesta: [{ negrita: 'D' }, ', ', F('10')] }),
    ejemplo({ nivel: 3, titulo: 'Una torre de diez', caso: 'pila|10|4', letra: 'B',
      enunciado: 'Una torre de 10 dados comunes está sobre la mesa; arriba del todo se ve un 4. ¿Cuánto suman las caras tapadas?',
      alternativas: ['70', '66', '67', '206', '63'], correcta: '66',
      datos: D3.concat([D3_PILA]),
      solucion: [{ texto: 'Nueve dados tapan un par de opuestas; el de arriba tapa el 3.', ecuacion: [TT, ' = 7 × 10 − 4 = ', F('66')] }],
      explica: ['70 no resta el 4 que se ve; 67 suma 63 + 4: pone el 4 en lugar de su opuesta, el 3.', '206 resta el 4 de los 210 puntos de todos los dados, pero los costados se ven; 63 olvida la cara tapada del dado de arriba.'],
      respuesta: [{ negrita: 'B' }, ', ', TT, ' = ', F('66')] }),
    ejemplo({ nivel: 3, titulo: 'Lo que no está tapado', caso: 'vista|4|5', letra: 'A',
      enunciado: 'Se apilan 4 dados comunes sobre la mesa y arriba del todo se ve un 5. ¿Cuánto suman todas las caras que no están tapadas?',
      alternativas: ['61', '23', '79', '56', '84'], correcta: '61',
      datos: D3.concat([D3_PILA]),
      solucion: [{ texto: 'Los cuatro dados juntos tienen 4 × 21 = 84 puntos. Las tapadas suman 7 × 4 − 5.', ecuacion: [TT, ' = 28 − 5 = 23'] },
        { texto: 'Lo que no está tapado es todo lo demás.', ecuacion: ['84 − 23 = ', F('61')] }],
      explica: ['23 es lo tapado, no lo que queda; 79 solo resta el 5.', '56 resta 28, como si el 5 de arriba estuviera tapado; 84 son todos los puntos.'],
      respuesta: [{ negrita: 'A' }, ', ', F('61')] }),
    ejemplo({ nivel: 3, titulo: 'Dado contra dado', caso: 'contacto|2|6', letra: 'E',
      enunciado: 'En una pila de 3 dados comunes, arriba del todo se ve un 2, y la cara del dado de abajo que toca la mesa es un 6. ¿Cuánto suman las caras que tocan a otro dado?',
      alternativas: ['19', '18', '12', '15', '13'], correcta: '13',
      datos: [D3_DADO, D3_PILA],
      solucion: [{ texto: 'Se tocan: abajo del de arriba (5), arriba y abajo del medio (7) y arriba del de abajo (1).', ecuacion: ['5 + 7 + 1 = ', F('13')] }],
      explica: ['19 cuenta también la cara de la mesa; 18 pone el 6 en lugar de su opuesta.', '12 olvida la cara de arriba del dado de abajo; 15 suma también el 2 de arriba, que no toca nada.'],
      respuesta: [{ negrita: 'E' }, ', ', F('13')] }),
    ejemplo({ nivel: 3, titulo: 'Sin saber cuántos', caso: 'inv40', letra: 'C',
      enunciado: 'En una pila de dados comunes, las caras tapadas suman 40. ¿Qué número se ve arriba del todo?',
      alternativas: ['5', '9', '2', '6', '40'], correcta: '2',
      datos: D3.concat([D3_PILA, 'La cara de arriba es un número del 1 al 6.']),
      solucion: [{ texto: 'Tapadas = 7 × dados − arriba. Se busca un múltiplo de 7 que pase a 40 por 1 a 6.', ecuacion: ['7 × 6 = 42'] },
        { texto: 'Con 7 dados serían 49, y 49 − 40 = 9 no es una cara.', ecuacion: [AA, ' = 42 − 40 = ', O('2')] }],
      explica: ['5 toma la opuesta de la respuesta; 9 sale con 7 dados, pero no es una cara.', '6 es cuántos dados hay, no la cara de arriba; 40 es lo que suman las tapadas.'],
      respuesta: [{ negrita: 'C' }, ', ', AA, ' = ', O('2')] }),
  ];
  dados.ejemplos = EJEMPLOS_DAD;
  juntar('dados', EJEMPLOS_DAD, ['pila|3|2']);

  // ====================================================================================================================
  // ---------- Idea 4: lo que se ve y lo que no ----------
  // Objeto: el dado de Leo contra la pared de la caja del ludo. Cambia: la cara de abajo y la que toca la pared.
  // · Permanece: lo que se ve es 21 menos lo tapado. · Progresa: la cuenta de lo tapado. · Se reserva: la fila de tres
  // dados (Predice). · Debe verse: qué caras tocan algo.
  const D4_TOTAL = 'Un dado común tiene 1 + 2 + 3 + 4 + 5 + 6 = 21 puntos.';
  const D4_VISTA = 'A la vista: toda cara que no toca la mesa, una pared ni otro dado.';
  const D4_VEC = 'Caras vecinas: comparten una arista; dos caras vecinas nunca son opuestas.';
  const D4 = [D3_DADO, D4_TOTAL, D4_VISTA];
  // Las cuatro caras vecinas de b, de menor a mayor (el control «pared» elige una).
  const lateralesDe = b => unoA(1, 6).filter(x => vecinas(x, b));
  const paredDe = v => lateralesDe(v.b)[Math.min(3, v.w)];
  const lecturaJ4 = (b, w) => [VV, ` = 21 − ${b} − ${w} = ${21 - b - w}`];
  const J4 = { meta: 18 };
  const SOL_J4 = unoA(1, 6).flatMap(b => unoA(0, 3).map(w => ({ b, w }))).filter(v => 21 - v.b - paredDe(v) === J4.meta);
  exige(SOL_J4.length === 2 && SOL_J4.every(v => v.b + paredDe(v) === 3), 'juego de la idea 4: 18 a la vista solo con el 1 y el 2 tapados');
  // Lo más que se ve en una fila de k dados: cada punta tapa abajo y un costado (vecinas: al menos 1 + 2); cada dado
  // del medio tapa abajo y dos costados opuestos (al menos 1 + 7). Se calcula con las 24 posiciones.
  const minPunta = extremo([ABA, DER]), minMedio = extremo([ABA, IZQ, DER]), minRincon = extremo([ABA, ATR, DER]);
  const maxPunta = extremo([ABA, DER], true), maxMedio = extremo([ABA, IZQ, DER], true), maxRincon = extremo([ABA, ATR, DER], true);
  const maxFila = k => (k === 1 ? 21 - 1 : 21 * k - 2 * minPunta - (k - 2) * minMedio);
  exige(minPunta === 3 && minMedio === 8 && minRincon === 6 && maxPunta === 11 && maxMedio === 13 && maxRincon === 15 && maxFila(3) === 49, 'extremos de la idea 4');
  function filaFig(k, extra = {}, caras) {
    const ds = unoA(0, k - 1).map(i => dadoFig(caras ? caras[i] : POSICIONES[(7 * i + 2) % 24]));
    return fig(Object.assign({ escena: 'dados', disp: 'fila', dados: ds }, extra));
  }
  // La fila que da lo más a la vista: abajo el 1; las puntas tocan con el 2; el del medio, con el 3 y el 4.
  const FILA3 = [posicion({ [ABA]: 1, [DER]: 2 }), posicion({ [ABA]: 1, [IZQ]: 3 }), posicion({ [ABA]: 1, [IZQ]: 2 })];
  exige(FILA3.every(Boolean) && 63 - (FILA3[0][ABA] + FILA3[0][DER]) - (FILA3[1][ABA] + 7) - (FILA3[2][ABA] + FILA3[2][IZQ]) === 49, 'la fila de la Predice 4');

  const N4 = { ahora: { k: [5, 6, 10] }, resuelve: { k: [7, 8, 9] } };
  const TRIOS = [1, 6].flatMap(x => [2, 5].flatMap(y => [3, 4].map(z => [x, y, z])));
  function casoVis(r, tipo, cual) {
    for (let i = 0; i < 300; i++) {
      if (tipo === 'fila') { const k = r.elegir(N4[cual].k); if (!usado('a-la-vista', `fila|${k}`)) return { tipo, k, bien: maxFila(k) }; continue; }
      if (tipo === 'pared') { const b = r.ent(1, 6), w = r.elegir(lateralesDe(b)); if (!usado('a-la-vista', `pared|${b}|${w}`)) return { tipo, b, w, bien: 21 - b - w }; continue; }
      const t = r.elegir(TRIOS), ord = r.elegir([[0, 1, 2], [1, 2, 0], [2, 0, 1]]), [b, w1, w2] = ord.map(j => t[j]);
      if (!usado('a-la-vista', `rincon|${b}|${w1}|${w2}`)) return { tipo, b, w1, w2, bien: 21 - b - w1 - w2 };
    }
    throw new Error('casoVis');
  }
  function enunVis(c, cual) {
    const quien = cual === 'ahora' ? 'Leo' : 'Rosa';
    if (c.tipo === 'fila') return `${quien} pone ${c.k} dados comunes en fila sobre la mesa, cada uno pegado al siguiente. Puede girarlos como quiera. ¿Cuál es la mayor suma de puntos a la vista?`;
    if (c.tipo === 'pared') return `Un dado común está sobre la mesa, pegado a una pared. Toca la mesa con el ${c.b} y la pared con el ${c.w}. ¿Cuánto suman los puntos a la vista?`;
    return `Un dado común está en un rincón: toca la mesa con el ${c.b} y las dos paredes con el ${c.w1} y el ${c.w2}. ¿Cuánto suman los puntos a la vista?`;
  }
  function opcionesVis(c) {
    if (c.tipo === 'fila') return opcionesNum(c.bien, [
      { id: 'mesa', valor: 21 * c.k - c.k, error: 'RMP266', siFuera: `Poner el 1 abajo está bien, pero entre dado y dado también hay caras tapadas.` },
      { id: 'tres', valor: 21 * c.k - 3 * c.k, error: 'RMP267', siFuera: `Bien las puntas, que tapan 1 + 2, pero los dados del medio tapan dos costados opuestos: 7 más el de abajo.` },
      { id: 'siete', valor: 21 * c.k - 7 * c.k, error: 'RMP268', siFuera: `Tapar caras opuestas suma 7, pero las puntas tapan caras vecinas, que pueden sumar solo 1 + 2.` },
    ]);
    const tap = c.tipo === 'pared' ? [c.b, c.w] : [c.b, c.w1, c.w2], suma = tap.reduce((s, x) => s + x, 0);
    return opcionesNum(c.bien, [
      { id: 'tapadas', valor: suma, error: 'RMP269', siFuera: `Sumaste las caras tapadas, ${tap.join(' + ')} = ${suma}: eso es lo que no se ve.` },
      { id: 'mesa', valor: 21 - c.b, error: 'RMP266', siFuera: `Restar el ${c.b} de la mesa está bien, pero ${tap.length === 2 ? 'la pared también tapa una cara' : 'las paredes también tapan caras'}.` },
      { id: 'opuestas', valor: tap.reduce((s, x) => s + 7 - x, 0), error: 'RME10', siFuera: `Usar las opuestas está bien, pero hay más caras a la vista que solo las opuestas de las tapadas.` },
      { id: 'arriba', valor: 7 - c.b, error: 'RMP270', siFuera: `La cara de arriba sí se ve, pero los costados libres también están a la vista.` },
    ]);
  }
  function figVisCaso(c) {
    if (c.tipo === 'fila') return filaFig(c.k);
    if (c.tipo === 'pared') return unDado(posicion({ [ABA]: c.b, [ATR]: c.w }), { pared: true, abajo: { valor: c.b, papel: 'dato' }, nota: [{ t: `contra la pared: ${c.w}` }] });
    return unDado(posicion({ [ABA]: c.b, [ATR]: c.w1, [IZQ]: c.w2 }) || posicion({ [ABA]: c.b, [ATR]: c.w1, [DER]: c.w2 }), { pared: true, abajo: { valor: c.b, papel: 'dato' }, nota: [{ t: `paredes: ${c.w1} y ${c.w2}` }] });
  }
  function cuentaVis(c) {
    if (c.tipo === 'fila') return { texto: `Las dos puntas tapan abajo y un costado (1 + 2); los ${c.k - 2} del medio, abajo y dos costados opuestos (1 + 7).`, ecuacion: [VV, ` = 21 × ${c.k} − ${2 * minPunta + (c.k - 2) * minMedio} = `, F(c.bien)] };
    const tap = c.tipo === 'pared' ? [c.b, c.w] : [c.b, c.w1, c.w2];
    return { texto: 'Lo que se ve es todo el dado menos las caras tapadas.', ecuacion: [VV, ` = 21 − ${tap.join(' − ')} = `, F(c.bien)] };
  }

  const aLaVista = {
    id: 'a-la-vista',
    titulo: 'Lo que queda a la vista',
    pregunta: '¿Cuántos puntos quedan a la vista?',
    temas: ['Dados: lo que se ve'],
    pieza: PZ,
    aprendizaje: 'Los puntos a la vista son el total menos lo tapado; para ver lo más, se tapan los números más chicos.',
    actividad: 'Arrimar el dado a la pared y contar lo que queda a la vista.',
    lee: {
      tarjetas: [
        { titulo: 'El dado en la caja', texto: 'Leo guarda su dado en la caja del ludo, pegado a una pared. Una cara toca el piso de la caja y otra, la pared: esas dos no se ven.',
          pieza: PZ, dibujo: unDado(posicion({ [ABA]: 6, [ATR]: 4 }), { pared: true }) },
        { titulo: 'Las letras', texto: ['Aquí ', VV, ' es cuánto suman los puntos a la vista. Un dado común tiene 21 puntos: lo que se ve más lo tapado da 21.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la cara de abajo y la que toca la pared. Las que se tocan entre sí son caras vecinas: nunca son opuestas.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Leo arrima el dado a la pared. Elige la cara de abajo y gíralo para cambiar la que toca la pared.',
      mision: {
        texto: 'Deja a la vista 18 puntos.',
        logrado: v => 21 - v.b - paredDe(v) === J4.meta,
        bien: ['Listo: el 1 y el 2 tapados. Es lo más que se puede ver.'],
      },
      voz: 'Lo tapado se resta de 21.',
      leyenda: [{ s: VV, t: 'los puntos a la vista' }],
      controles: [
        { id: 'b', etiqueta: 'Cara de abajo', min: 1, max: 6, paso: 1, inicio: 6, decimales: 0, color: 'c-o' },
        { id: 'w', etiqueta: 'Giros sobre la cara de abajo (cuartos de vuelta)', min: 0, max: 3, paso: 1, inicio: 3, decimales: 0, color: 'c-o' },
      ],
      dibujo: v => unDado(posicion({ [ABA]: v.b, [ATR]: paredDe(v) }), { pared: true, abajo: { valor: v.b, papel: 'dato' }, nota: [{ t: `contra la pared: ${paredDe(v)}` }] }),
      lectura: v => lecturaJ4(v.b, paredDe(v)),
      minimo: 3,
    },
    predice: {
      pregunta: 'Leo pone tres dados comunes en fila sobre la mesa, cada uno pegado al siguiente. Puede girarlos como quiera. ¿Cuál es la mayor suma de puntos a la vista?',
      datos: [D3_DADO, D4_TOTAL, 'Tres dados juntos tienen 3 × 21 = 63 puntos.'],
      voz: 'Piensa qué tapa cada dado.',
      opciones: [
        { id: 'mesa', texto: '60', error: 'RMP266', siFuera: 'Poner el 1 abajo en los tres está bien: 63 − 3 = 60. Pero entre dado y dado también hay caras tapadas.' },
        { id: 'tres', texto: '54', error: 'RMP267', siFuera: 'Las puntas están bien: tapan 1 + 2. Pero el dado del medio tapa dos costados opuestos, que suman 7: 63 − 9 = 54 no alcanza a contarlo.' },
        { id: 'c', texto: '49', correcta: true },
        { id: 'siete', texto: '42', error: 'RMP268', siFuera: 'Tapar caras opuestas suma 7, y así es en el medio. Pero las puntas tapan caras vecinas, que pueden sumar solo 1 + 2: 63 − 21 = 42 tapa de más.' },
      ],
      dibujo: filaFig(3, { nota: [{ t: 'V = ?' }] }),
      revelar: filaFig(3, { nota: [{ t: 'tapadas: 3 + 8 + 3 = 14; 63 − 14 = 49', papel: 'seguro' }] }, FILA3),
      coincide: 'Coincide: las puntas tapan 1 + 2 y el del medio 1 + 7.',
      noCoincide: 'Revisemos qué caras tapa cada dado, de izquierda a derecha.',
    },
    mira: {
      haz: ['Mira lo que tapa el del medio', 'Resta lo tapado'],
      pieza: PZ,
      datos: Object.assign(filaFig(3, {}, FILA3).datos, { nota: [{ t: 'dados de las puntas: tapan 1 + 2 = 3', desde: 0 }, { t: 'dado del medio: tapa 1 + 7 = 8', desde: 1 }, { t: '63 − 14 = 49', desde: 2, papel: 'seguro' }] }),
      voz: 'Primero las puntas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada punta tapa abajo y el costado que toca al vecino: dos caras vecinas. Lo menos es 1 + 2.', ecuacion: ['3 + 3 = 6'] },
        { estado: { corte: 1 }, texto: 'El del medio tapa abajo y dos costados opuestos, que suman 7. Lo menos es 1 + 7.', ecuacion: ['6 + 8 = 14'] },
        { estado: { corte: 2 }, texto: 'Lo que se ve es todo menos lo tapado.', ecuacion: [VV, ' = 63 − 14 = ', F('49')] },
      ],
    },
    regla: {
      texto: 'Lo que se ve es todo menos lo tapado: k dados tienen 21 × k puntos, y se restan las caras que tocan algo. Para ver lo más, cada dado tapa los números más chicos que puede: dos caras vecinas, al menos 1 + 2; dos opuestas, siempre 7.',
      ecuacion: [VV, ' = 21 × ', KK, ' − tapadas'],
      condicion: 'son dados comunes; se ve toda cara que no toca la mesa, una pared u otro dado.',
      voz: 'Tapa los números más chicos.',
    },
    // En el mundo. Wikipedia («Rubik's Cube»): cada una de las seis caras tiene nueve cuadritos de color, 54 en total;
    // («Pocket Cube»): la versión de 2 × 2 × 2 tiene 8 piezas. La pregunta usa la idea: cada cubito de una esquina
    // muestra 3 caras y tapa las otras 3.
    mundo: {
      hecho: 'El cubo de Rubik muestra solo parte de sus cubitos',
      parrafos: [
        'El cubo de Rubik clásico tiene seis caras, y cada una tiene nueve cuadritos de color: 54 a la vista. Sus cubitos tienen caras que nunca se ven, porque tocan a otros.',
        'Hay una versión de bolsillo, de 2 × 2 × 2, con solo 8 cubitos. Cada uno está en una esquina: muestra tres caras y las otras tres tocan a sus vecinos.',
      ],
      pregunta: {
        texto: 'En el cubo de bolsillo de 2 × 2 × 2, ¿cuántos cuadritos de color se ven en total?',
        opciones: [
          { id: 'c', texto: '24', correcta: true },
          { id: 'todas', texto: '48', error: 'RMP266', siFuera: 'Contar los 8 cubitos está bien, pero cada uno tapa tres caras: no se ven las seis.' },
          { id: 'clasico', texto: '54', error: 'RMP269', siFuera: 'El clásico tiene 54, pero el de bolsillo tiene caras de 2 × 2, no de 3 × 3.' },
        ],
        porque: 'Cada uno de los 8 cubitos muestra 3 caras: 8 × 3 = 24. También: 6 caras de 2 × 2 = 4 cuadritos.',
      },
      fuente: 'Wikipedia, «Rubik\'s Cube» (seis caras de nueve cuadritos) y «Pocket Cube» (la versión de 2 × 2 × 2, de 8 piezas).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['fila', 'pared', 'rincon'][s % 3], c = casoVis(r, tipo, 'resuelve');
        return {
          enunciado: enunVis(c, 'resuelve'), datos: tipo === 'fila' ? D4.concat([D4_VEC]) : D4.slice(), dibujo: figVisCaso(c),
          pasos: [
            { tipo: 'pide', texto: tipo === 'fila' ? 'Piden lo más que se puede ver de la fila.' : 'Piden los puntos a la vista del dado.' },
            { tipo: 'datos', texto: tipo === 'fila' ? `${c.k} dados en fila, pegados; se pueden girar.` : tipo === 'pared' ? `Tapados: el ${c.b} (mesa) y el ${c.w} (pared).` : `Tapados: el ${c.b} (mesa), el ${c.w1} y el ${c.w2} (paredes).` },
            { tipo: 'regla', texto: tipo === 'fila' ? 'A la vista es 21 por dado menos lo tapado; se tapan los números más chicos.' : 'A la vista es 21 menos las caras tapadas.' },
            Object.assign({ tipo: 'cuentas' }, cuentaVis(c)),
            { tipo: 'sentido', texto: tipo === 'fila' ? `Comprobación: es menos que 21 × ${c.k}, porque toda la fila toca la mesa.` : 'Comprobación: lo tapado más lo que se ve da 21.' },
          ],
          respuesta: [VV, ' = ', F(c.bien)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 lo más a la vista en una fila · 1 un dado contra la pared · 2 en un rincón.
    ahoraTu: {
      pieza: PZ,
      voz: 'Resta lo tapado de 21 por dado.',
      generar(s) {
        const r = azar(s), tipo = ['fila', 'pared', 'rincon'][s % 3];
        const { c, ops } = conOpciones(() => casoVis(r, tipo, 'ahora'), opcionesVis);
        return { pregunta: enunVis(c, 'ahora'), datos: tipo === 'fila' ? D4.concat([D4_VEC]) : D4.slice(), dibujo: figVisCaso(c), opciones: ops, solucion: cuentaVis(c) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Lo que se ve y lo que no» ----------
  // Comprobados al cargar con las 24 posiciones: 1 → 18 · 2 → 13 · 3 → 15 · 4 → 15 · 5 → 15 · 6 → 36 · 7 → 34 · 8 → 6 ·
  // 9 → 28 · 10 → 16 · 11 → 62 (E) · 12 → 51 (C) · 13 → 41 (B) · 14 → 48 (A) · 15 → 60 (D).
  const minPilaArriba = extremo([ABA]);
  exige(21 - 3 === 18 && 21 - 2 - 6 === 13 && 21 - 1 - 5 === 15 && 21 - 1 - 2 - 3 === 15 && 21 - extremo([ABA], true) === 15
    && 42 - 2 * minPunta === 36 && 42 - minPilaArriba - 7 === 34 && 21 - maxRincon === 6 && 63 - 2 * maxPunta - maxMedio === 28
    && (() => { const d = posicion({ [ARR]: 5, [FRE]: 4 }); return d && 21 - d[ABA] - d[ATR] === 16; })()
    && maxFila(4) === 62 && 63 - minRincon - 2 * minPunta === 51 && 63 - 2 * minRincon - extremo([ABA, ATR, IZQ, DER]) === 41
    && 63 - minPilaArriba - 14 === 48 && 84 - 4 * minRincon === 60, 'ejemplos de la idea 4');
  const EJEMPLOS_VIS = [
    ejemplo({ nivel: 1, titulo: 'Un dado solo', caso: 'solo|4',
      enunciado: 'Un dado común está suelto sobre la mesa y arriba se ve un 4. ¿Cuánto suman los puntos a la vista?',
      datos: D4, figura: unDado(posicion({ [ARR]: 4 })),
      solucion: [{ texto: 'Solo está tapada la cara de abajo, la opuesta del 4: el 3.', ecuacion: [VV, ' = 21 − 3 = ', F('18')] }],
      respuesta: [VV, ' = ', F('18')] }),
    ejemplo({ nivel: 1, titulo: 'Contra la pared', caso: 'pared|2|6',
      enunciado: 'Un dado común está pegado a una pared. Toca la mesa con el 2 y la pared con el 6. ¿Cuánto suman los puntos a la vista?',
      datos: D4, figura: unDado(posicion({ [ABA]: 2, [ATR]: 6 }), { pared: true, abajo: { valor: 2, papel: 'dato' }, nota: [{ t: 'contra la pared: 6' }] }),
      solucion: [{ texto: 'Están tapados el 2 y el 6.', ecuacion: [VV, ' = 21 − 2 − 6 = ', F('13')] }],
      respuesta: [VV, ' = ', F('13')] }),
    ejemplo({ nivel: 1, titulo: 'La punta de una fila', caso: 'punta|1|5',
      enunciado: 'Dos dados comunes están en fila. El de la izquierda toca la mesa con el 1 y al otro dado con el 5. ¿Cuánto suman los puntos a la vista de ese dado?',
      datos: D4,
      solucion: [{ texto: 'Ese dado tiene tapados el 1 y el 5.', ecuacion: ['21 − 1 − 5 = ', F('15')] }],
      respuesta: [F('15')] }),
    ejemplo({ nivel: 1, titulo: 'En el rincón', caso: 'rincon|1|2|3',
      enunciado: 'Un dado común está en un rincón: toca la mesa con el 1 y las dos paredes con el 2 y el 3. ¿Cuánto suman los puntos a la vista?',
      datos: D4,
      solucion: [{ texto: 'Tapadas: 1, 2 y 3. Se ven sus opuestas: 6, 5 y 4.', ecuacion: [VV, ' = 21 − 6 = 6 + 5 + 4 = ', F('15')] }],
      respuesta: [VV, ' = ', F('15')] }),
    ejemplo({ nivel: 1, titulo: 'Lo menos de un dado solo', caso: 'minsolo',
      enunciado: 'Un dado común está suelto sobre la mesa. ¿Cuál es la menor suma de puntos a la vista que puede tener?',
      datos: D4,
      solucion: [{ texto: 'Solo se tapa la cara de abajo; para ver lo menos, abajo va el 6.', ecuacion: [VV, ' = 21 − 6 = ', F('15')] }],
      respuesta: [VV, ' = ', F('15')] }),
    ejemplo({ nivel: 2, titulo: 'Dos en fila', caso: 'fila|2',
      enunciado: 'Dos dados comunes están en fila sobre la mesa, pegados. Se pueden girar. ¿Cuál es la mayor suma de puntos a la vista?',
      datos: D4.concat([D4_VEC]), figura: filaFig(2),
      solucion: [{ texto: 'Cada uno tapa abajo y el costado que toca al otro: caras vecinas, al menos 1 + 2.', ecuacion: ['3 + 3 = 6'] },
        { texto: 'Lo que se ve es todo menos lo tapado.', ecuacion: [VV, ' = 42 − 6 = ', F('36')] }],
      respuesta: [VV, ' = ', F('36')] }),
    ejemplo({ nivel: 2, titulo: 'Dos en pila', caso: 'pila2',
      enunciado: 'Dos dados comunes están en pila sobre la mesa. Se pueden girar. ¿Cuál es la mayor suma de puntos a la vista?',
      datos: D4.concat([D3_PILA]), figura: pilaFig(2, 6),
      solucion: [{ texto: 'El de abajo tapa arriba y abajo, opuestas: 7. El de arriba tapa solo su cara de abajo: lo menos es 1.', ecuacion: ['7 + 1 = 8'] },
        { texto: 'Lo que se ve es todo menos lo tapado.', ecuacion: [VV, ' = 42 − 8 = ', F('34')] }],
      respuesta: [VV, ' = ', F('34')] }),
    ejemplo({ nivel: 2, titulo: 'Lo menos en el rincón', caso: 'minrincon',
      enunciado: 'Un dado común está en un rincón: toca la mesa y dos paredes. Se puede girar. ¿Cuál es la menor suma de puntos a la vista?',
      datos: D4.concat([D4_VEC]),
      solucion: [{ texto: 'Las tres caras tapadas son vecinas entre sí: una de cada par de opuestas. Lo más que tapan es 6 + 5 + 4.', ecuacion: ['6 + 5 + 4 = 15'] },
        { texto: 'Lo que se ve es todo lo demás.', ecuacion: [VV, ' = 21 − 15 = ', F('6')] }],
      respuesta: [VV, ' = ', F('6')] }),
    ejemplo({ nivel: 2, titulo: 'Lo menos en una fila', caso: 'minfila|3',
      enunciado: 'Tres dados comunes están en fila sobre la mesa, pegados. Se pueden girar. ¿Cuál es la menor suma de puntos a la vista?',
      datos: D4.concat([D4_VEC]),
      solucion: [{ texto: 'Las puntas tapan caras vecinas: lo más, 6 + 5. El del medio tapa abajo y dos opuestas: lo más, 6 + 7.', ecuacion: ['11 + 11 + 13 = 35'] },
        { texto: 'Lo que se ve es todo lo demás.', ecuacion: [VV, ' = 63 − 35 = ', F('28')] }],
      respuesta: [VV, ' = ', F('28')] }),
    ejemplo({ nivel: 2, titulo: 'Arriba y al frente', caso: 'parfre|5|4',
      enunciado: 'Un dado común está pegado a una pared, detrás. Arriba se ve un 5 y al frente un 4. ¿Cuánto suman los puntos a la vista?',
      datos: D4, figura: unDado(posicion({ [ARR]: 5, [FRE]: 4 }), { pared: true }, { arriba: 'dato', frente: 'dato' }),
      solucion: [{ texto: 'Tapadas: abajo, la opuesta del 5, que es 2; detrás, la opuesta del 4, que es 3.', ecuacion: ['2 + 3 = 5'] },
        { texto: 'Lo que se ve es todo lo demás.', ecuacion: [VV, ' = 21 − 5 = ', F('16')] }],
      respuesta: [VV, ' = ', F('16')] }),
    ejemplo({ nivel: 3, titulo: 'Cuatro en fila', caso: 'fila|4', letra: 'E',
      enunciado: 'Cuatro dados comunes están en fila sobre la mesa, pegados. Se pueden girar. ¿Cuál es la mayor suma de puntos a la vista?',
      alternativas: ['80', '72', '56', '60', '62'], correcta: '62',
      datos: D4.concat([D4_VEC]), figura: filaFig(4),
      solucion: [{ texto: 'Dos puntas tapan al menos 1 + 2; dos dados del medio, al menos 1 + 7.', ecuacion: ['3 + 3 + 8 + 8 = 22'] },
        { texto: 'Lo que se ve es todo menos lo tapado.', ecuacion: [VV, ' = 84 − 22 = ', F('62')] }],
      explica: ['80 solo resta el 1 de abajo de cada dado; 72 resta 3 por dado, como si todos fueran puntas.', '56 resta 7 por dado; 60 tapa 6 en cada dado, como si todos estuvieran en un rincón.'],
      respuesta: [{ negrita: 'E' }, ', ', VV, ' = ', F('62')] }),
    ejemplo({ nivel: 3, titulo: 'Tres en forma de L', caso: 'ele', letra: 'C',
      enunciado: 'Tres dados comunes forman una L sobre la mesa: el de la esquina toca a los otros dos por dos costados vecinos. Se pueden girar. ¿Cuál es la mayor suma de puntos a la vista?',
      alternativas: ['49', '60', '51', '54', '57'], correcta: '51',
      datos: D4.concat([D4_VEC]),
      solucion: [{ texto: 'La esquina tapa abajo y dos costados vecinos: tres caras vecinas entre sí, al menos 1 + 2 + 3.', ecuacion: ['1 + 2 + 3 = 6'] },
        { texto: 'Las otras dos tapan abajo y un costado: al menos 1 + 2 cada una.', ecuacion: [VV, ' = 63 − (6 + 3 + 3) = ', F('51')] }],
      explica: ['49 trata la L como una fila recta, con dos costados opuestos en la esquina; 60 solo resta las caras de abajo.', '54 resta 3 por dado; 57 olvida lo tapado de la esquina.'],
      respuesta: [{ negrita: 'C' }, ', ', VV, ' = ', F('51')] }),
    ejemplo({ nivel: 3, titulo: 'Una fila contra la pared', caso: 'filapared|3', letra: 'B',
      enunciado: 'Tres dados comunes están en fila, pegados entre sí y contra una pared. Se pueden girar. ¿Cuál es la mayor suma de puntos a la vista?',
      alternativas: ['49', '41', '43', '47', '39'], correcta: '41',
      datos: D4.concat([D4_VEC]),
      solucion: [{ texto: 'Cada punta tapa abajo, la pared y un costado: tres vecinas, al menos 1 + 2 + 3 = 6.', ecuacion: ['6 + 6 = 12'] },
        { texto: 'El del medio tapa abajo, la pared y dos opuestas: al menos 1 + 2 + 7 = 10.', ecuacion: [VV, ' = 63 − 22 = ', F('41')] }],
      explica: ['49 olvida la pared; 43 cuenta solo 1 + 7 en el dado del medio, sin la pared.', '47 olvida la pared en las puntas; 39 tapa 7 en cada punta.'],
      respuesta: [{ negrita: 'B' }, ', ', VV, ' = ', F('41')] }),
    ejemplo({ nivel: 3, titulo: 'Tres en pila', caso: 'pila3max', letra: 'A',
      enunciado: 'Tres dados comunes están en pila sobre la mesa. Se pueden girar. ¿Cuál es la mayor suma de puntos a la vista?',
      alternativas: ['48', '42', '60', '49', '43'], correcta: '48',
      datos: D4.concat([D3_PILA]),
      solucion: [{ texto: 'Los dos de abajo tapan cada uno arriba y abajo, opuestas: 7 + 7. El de arriba, solo su cara de abajo: lo menos, 1.', ecuacion: ['7 + 7 + 1 = 15'] },
        { texto: 'Lo que se ve es todo menos lo tapado.', ecuacion: [VV, ' = 63 − 15 = ', F('48')] }],
      explica: ['42 tapa 7 también en el dado de arriba; 60 solo resta un 1 por dado.', '49 es lo de una fila de tres, no de una pila; 43 tapa el 6 en el dado de arriba, lo contrario de lo que conviene.'],
      respuesta: [{ negrita: 'A' }, ', ', VV, ' = ', F('48')] }),
    ejemplo({ nivel: 3, titulo: 'Un cuadrado de cuatro', caso: 'cuadro4', letra: 'D',
      enunciado: 'Cuatro dados comunes forman un cuadrado de 2 por 2 sobre la mesa: cada uno toca a dos vecinos. Se pueden girar. ¿Cuál es la mayor suma de puntos a la vista?',
      alternativas: ['72', '62', '80', '60', '84'], correcta: '60',
      datos: D4.concat([D4_VEC]),
      solucion: [{ texto: 'Cada dado tapa abajo y dos costados vecinos entre sí: tres caras vecinas, al menos 1 + 2 + 3.', ecuacion: ['4 × 6 = 24'] },
        { texto: 'Lo que se ve es todo menos lo tapado.', ecuacion: [VV, ' = 84 − 24 = ', F('60')] }],
      explica: ['72 resta 3 por dado, como si cada uno tocara a un solo vecino; 62 es lo de una fila de cuatro.', '80 solo resta las caras de abajo; 84 no resta nada: son todos los puntos.'],
      respuesta: [{ negrita: 'D' }, ', ', VV, ' = ', F('60')] }),
  ];
  aLaVista.ejemplos = EJEMPLOS_VIS;
  juntar('a-la-vista', EJEMPLOS_VIS, ['fila|3', 'pared|1|2', 'pared|2|1', 'rincon|1|2|3']);

  // ====================================================================================================================
  // ---------- Idea 5: el dado que rueda ----------
  // Objeto: el tablero de la feria, por donde el dado avanza volcando. Cambia: cuántos vuelcos da.
  // · Permanece: las caras del frente y de atrás no cambian al volcar a la derecha. · Progresa: las caras de arriba en
  // cada casilla. · Se reserva: 9 vuelcos (Predice). · Debe verse: el ciclo de 4 en las marcas del tablero.
  const rodDer = d => [d[4], d[5], d[2], d[3], d[1], d[0]];     // vuelca a la derecha: sube la cara de la izquierda
  const rodFondo = d => [d[2], d[3], d[1], d[0], d[4], d[5]];   // vuelca hacia el fondo: sube la cara del frente
  const rodar = (d, movs) => movs.reduce((x, m) => (m === 'der' ? rodDer(x) : rodFondo(x)), d);
  const veces = (m, r) => Array(r).fill(m);
  exige(POSICIONES.every(d => [rodDer, rodFondo].every(f => posicion(Object.assign({}, f(d))) && rodar(d, veces('der', 4)).join() === d.join() && rodar(d, veces('fondo', 4)).join() === d.join())), 'los vuelcos del dado');
  const INICIO = posicion({ [ARR]: 1, [FRE]: 2 });
  exige(INICIO[DER] === 4, 'el dado de la idea 5 empieza con 1 arriba, 2 al frente y 4 a la derecha');
  const D5_INI = 'Al empezar: 1 arriba, 2 al frente y 4 a la derecha.';
  const D5_VUELCO = 'Volcar: el dado pasa a la casilla vecina girando sobre una arista, sin resbalar.';
  const D5_FONDO = 'Hacia el fondo: alejándose de quien mira, hacia atrás.';
  const D5 = [D3_DADO, D5_VUELCO, D5_FONDO];
  const camino = n => unoA(0, n - 1).map(x => [x, 0]);
  const topes = (d, m, r) => unoA(0, r).map(i => rodar(d, veces(m, i))[ARR]);
  const dadoRueda = (d, en, papeles) => Object.assign({ en, arriba: d[ARR], frente: d[FRE], derecha: d[DER] }, papeles ? { papeles } : {});
  const lecturaJ5 = r => [RR, ` = ${r}: arriba el ${rodar(INICIO, veces('der', r))[ARR]}`];
  const J5 = { meta: 6 };
  const SOL_J5 = unoA(0, 4).filter(r => rodar(INICIO, veces('der', r))[ARR] === J5.meta);
  exige(SOL_J5.length === 1 && SOL_J5[0] === 2, 'juego de la idea 5');
  exige(topes(INICIO, 'der', 9).join() === '1,3,6,4,1,3,6,4,1,3', 'el ciclo de la Predice 5');
  // El tablero del juego: el camino, el dado en la casilla r y, en las casillas que ya pasó, la cara que tuvo arriba.
  function tableroFig(r, extra = {}) {
    const marcas = unoA(0, r - 1).map(i => ({ en: i, t: String(topes(INICIO, 'der', r)[i]) }));
    return fig(Object.assign({ escena: 'rueda', casillas: camino(5), flechas: true, dado: dadoRueda(rodar(INICIO, veces('der', r)), r, { arriba: 'dato' }), marcas }, extra));
  }

  const N5 = { ahora: { r: [5, 6, 11, 14, 17, 21], g: [[1, 3], [3, 1], [5, 2], [2, 3]] }, resuelve: { r: [15, 18, 22, 30], g: [[6, 1], [1, 6], [7, 3]] } };
  const NOMBRE_LUGAR = { [ARR]: 'arriba', [ABA]: 'abajo', [FRE]: 'al frente', [ATR]: 'atrás', [IZQ]: 'a la izquierda', [DER]: 'a la derecha' };
  function casoRue(r, tipo, cual) {
    for (let i = 0; i < 300; i++) {
      const d = r.elegir(POSICIONES);
      if (tipo === 'recto') { const n = r.elegir(N5[cual].r), m = r.elegir(['der', 'fondo']); if (!usado('dado-que-rueda', `recto|${d.join('')}|${m}|${n}`)) return { tipo, d, m, n, bien: rodar(d, veces(m, n))[ARR] }; continue; }
      if (tipo === 'giro') { const [a, b] = r.elegir(N5[cual].g); if (!usado('dado-que-rueda', `giro|${d.join('')}|${a}|${b}`)) return { tipo, d, a, b, bien: rodar(d, veces('der', a).concat(veces('fondo', b)))[ARR] }; continue; }
      const n = r.elegir(N5[cual].r);
      if (!usado('dado-que-rueda', `mesa|${d.join('')}|${n}`)) return { tipo, d, n, bien: rodar(d, veces('der', n))[ABA] };
    }
    throw new Error('casoRue');
  }
  const ini = d => `empieza con el ${d[ARR]} arriba, el ${d[FRE]} al frente y el ${d[DER]} a la derecha`;
  function enunRue(c, cual) {
    const quien = cual === 'ahora' ? 'Un dado común' : 'En un juego de mesa, un dado común';
    if (c.tipo === 'recto') return `${quien} ${ini(c.d)}. Vuelca ${c.n} veces ${c.m === 'der' ? 'hacia la derecha' : 'hacia el fondo'}, en línea recta. ¿Qué número queda arriba?`;
    if (c.tipo === 'giro') return `${quien} ${ini(c.d)}. Vuelca ${c.a} ${c.a === 1 ? 'vez' : 'veces'} hacia la derecha y después ${c.b} ${c.b === 1 ? 'vez' : 'veces'} hacia el fondo. ¿Qué número queda arriba?`;
    return `${quien} ${ini(c.d)}. Vuelca ${c.n} veces hacia la derecha, en línea recta. ¿Qué número toca la mesa al final?`;
  }
  // El ciclo de las caras de arriba, en palabras: a la derecha, arriba → izquierda → abajo → derecha; al fondo,
  // arriba → frente → abajo → atrás.
  const cicloDe = m => (m === 'der' ? [ARR, IZQ, ABA, DER] : [ARR, FRE, ABA, ATR]);
  function opcionesRue(c) {
    if (c.tipo === 'recto' || c.tipo === 'mesa') {
      const cic = cicloDe(c.m || 'der'), res = c.n % 4, otro = c.tipo === 'mesa' ? ABA : ARR;
      const arr = j => c.d[cic[j % 4]], fin = j => (c.tipo === 'mesa' ? 7 - arr(j) : arr(j));
      return opcionesNum(c.bien, [
        { id: 'contra', valor: fin(4 - res), error: 'RMP271', siFuera: 'Usar el ciclo de 4 está bien, pero lo recorriste al revés: al volcar a un lado, sube la cara del lado contrario.' },
        { id: 'uno', valor: fin(res + 1), error: 'RMP272', siFuera: `Bien el resto, ${c.n} ÷ 4 deja ${res}, pero contaste un vuelco de más: la posición de inicio es la del vuelco 0.` },
        { id: 'inicio', valor: c.tipo === 'mesa' ? c.d[ABA] : c.d[ARR], error: 'RMP273', siFuera: `Pensar en vueltas completas está bien, pero ${c.n} no es múltiplo de 4: ${res === 1 ? 'sobra 1 vuelco' : `sobran ${res} vuelcos`}.` },
        c.tipo === 'mesa' ? { id: 'arriba', valor: arr(res), error: 'RMP274', siFuera: 'El ciclo está bien recorrido, pero esa es la cara de arriba; la que toca la mesa es su opuesta.' } : null,
      ]);
    }
    const tras = rodar(c.d, veces('der', c.a)), solo = rodar(c.d, veces('fondo', c.b))[ARR];
    return opcionesNum(c.bien, [
      { id: 'solofondo', valor: solo, error: 'RMP275', siFuera: 'Los vuelcos hacia el fondo están bien contados, pero se hacen después de los de la derecha, desde otra posición.' },
      { id: 'soloder', valor: tras[ARR], error: 'RMP276', siFuera: 'Los vuelcos a la derecha están bien, pero faltan los que van hacia el fondo.' },
      { id: 'frente', valor: 7 - rodar(tras, veces('fondo', c.b))[ARR], error: 'RMP274', siFuera: 'Los dos tramos están bien seguidos, pero esa cara es la que queda abajo, no arriba.' },
    ]);
  }
  function figRueCaso(c) {
    if (c.tipo === 'giro') {
      const cs = unoA(0, c.a).map(x => [x, 0]).concat(unoA(1, c.b).map(y => [c.a, y]));
      return fig({ escena: 'rueda', casillas: cs, flechas: true, dado: dadoRueda(c.d, 0, { arriba: 'dato', frente: 'dato', derecha: 'dato' }) });
    }
    // En línea recta: cinco casillas hacia donde vuelca, la última con «…» (el dibujo no cuenta los vuelcos).
    const cs = unoA(0, 4).map(i => ((c.m || 'der') === 'der' ? [i, 0] : [0, i]));
    return fig({ escena: 'rueda', casillas: cs, flechas: true, dado: dadoRueda(c.d, 0, { arriba: 'dato', frente: 'dato', derecha: 'dato' }), marcas: [{ en: 4, t: '…' }] });
  }
  function cuentaRue(c) {
    if (c.tipo === 'giro') {
      const tras = rodar(c.d, veces('der', c.a));
      return { texto: `Tras ${c.a} a la derecha: ${tras[ARR]} arriba y el frente sigue siendo ${tras[FRE]}. Al fondo, el ciclo es arriba, frente, abajo y atrás.`, ecuacion: [`${c.b} al fondo  →  arriba el `, F(c.bien)] };
    }
    const cic = cicloDe(c.m || 'der'), res = c.n % 4, lista = cic.map(j => c.d[j]).join(', ');
    return { texto: `Arriba se repiten de 4 en 4: ${lista}. ${c.n} = 4 × ${Math.floor(c.n / 4)} + ${res}.`,
      ecuacion: c.tipo === 'mesa' ? [`arriba el ${c.d[cic[res]]}; abajo 7 − ${c.d[cic[res]]} = `, F(c.bien)] : [`resto ${res}  →  arriba el `, F(c.bien)] };
  }

  const dadoRueda5 = {
    id: 'dado-que-rueda',
    titulo: 'El dado que rueda',
    pregunta: '¿Qué cara queda arriba después de muchos vuelcos?',
    temas: ['Dados que ruedan'],
    pieza: PZ,
    aprendizaje: 'Al volcar siempre hacia un lado, las caras de arriba se repiten de 4 en 4: basta el resto entre 4.',
    actividad: 'Hacer volcar el dado por el tablero y anotar la cara de arriba en cada casilla.',
    lee: {
      tarjetas: [
        { titulo: 'El tablero de la feria', texto: 'En un juego de la feria del colegio, un dado grande avanza por un tablero volcando sobre una arista: pasa a la casilla vecina sin resbalar.',
          pieza: PZ, dibujo: fig({ escena: 'rueda', casillas: camino(5), flechas: true, dado: dadoRueda(INICIO, 0) }) },
        { titulo: 'Las letras', texto: ['Aquí ', RR, ' es cuántos vuelcos da el dado. Al empezar, tiene el 1 arriba, el 2 al frente y el 4 a la derecha.'] },
        { titulo: 'Derecha o fondo', texto: 'El dado puede volcar hacia la derecha o hacia el fondo: alejándose de ti, hacia atrás. Al volcar hacia el fondo, la cara del frente sube y la de arriba pasa atrás.',
          pieza: PZ, dibujo: fig({ escena: 'rueda', casillas: [[0, 0], [0, 1], [0, 2]], flechas: true, dado: dadoRueda(INICIO, 0), nota: [{ t: 'las flechas van hacia el fondo, lejos de ti' }] }) },
        { titulo: 'Qué mirar al jugar', texto: 'En cada casilla que deja atrás queda anotada la cara que tenía arriba. Mira también la cara del frente.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El dado vuelca hacia la derecha, casilla por casilla. Cambia cuántos vuelcos da.',
      mision: {
        texto: 'Haz volcar el dado hasta que muestre el 6 arriba.',
        logrado: v => v.r === SOL_J5[0],
        bien: ['Listo: dos vuelcos. El 1 del inicio quedó abajo.'],
      },
      voz: 'Mira qué cara sube en cada vuelco.',
      leyenda: [{ s: RR, t: 'cuántos vuelcos da el dado' }],
      controles: [{ id: 'r', etiqueta: 'Vuelcos r', min: 0, max: 4, paso: 1, inicio: 0, decimales: 0, color: 'c-i' }],
      dibujo: v => tableroFig(v.r),
      lectura: v => lecturaJ5(v.r),
      minimo: 3,
    },
    predice: {
      pregunta: 'El dado de la feria empieza con el 1 arriba, el 2 al frente y el 4 a la derecha. Vuelca 9 veces hacia la derecha, en línea recta. ¿Qué número queda arriba?',
      datos: [D3_DADO, D5_INI, '9 vuelcos hacia la derecha, en línea recta.'],
      voz: 'Busca lo que se repite.',
      opciones: [
        { id: 'contra', texto: '4', error: 'RMP271', siFuera: 'Buscar un ciclo está bien. Pero lo recorriste al revés: al volcar a la derecha sube la cara de la izquierda, el 3, y no la de la derecha.' },
        { id: 'c', texto: '3', correcta: true },
        { id: 'uno', texto: '6', error: 'RMP272', siFuera: 'El ciclo está bien. Pero contaste un vuelco de más: el 1 del inicio es el vuelco 0, no el primero.' },
        { id: 'inicio', texto: '1', error: 'RMP273', siFuera: 'Pensar en vueltas completas está bien: cada 4 vuelcos vuelve el 1. Pero 9 no es múltiplo de 4: sobra un vuelco.' },
      ],
      dibujo: fig({ escena: 'rueda', casillas: camino(5), flechas: true, dado: dadoRueda(INICIO, 0, { arriba: 'dato', frente: 'dato', derecha: 'dato' }), marcas: [{ en: 4, t: '…' }] }),
      revelar: fig({ escena: 'rueda', casillas: camino(5), flechas: true, dado: dadoRueda(rodar(INICIO, veces('der', 4)), 4), marcas: [{ en: 0, t: '1' }, { en: 1, t: '3' }, { en: 2, t: '6' }, { en: 3, t: '4' }], nota: [{ t: '9 = 4 × 2 + 1: arriba el 3', papel: 'seguro' }] }),
      coincide: 'Coincide: cada 4 vuelcos vuelve el 1, y el vuelco que sobra sube el 3.',
      noCoincide: 'Revisemos vuelco por vuelco, desde el inicio.',
    },
    mira: {
      haz: ['Sigue volcando el dado', 'Cuenta los vuelcos'],
      pieza: PZ,
      datos: { escena: 'rueda', casillas: camino(5), flechas: true, dado: dadoRueda(rodar(INICIO, veces('der', 4)), 4), marcas: [{ en: 0, t: '1', desde: 0 }, { en: 1, t: '3', desde: 1 }, { en: 2, t: '6', desde: 1 }, { en: 3, t: '4', desde: 1 }], nota: [{ t: 'cada 4 vuelcos vuelve el 1', desde: 2 }] },
      voz: 'Anota la cara de arriba en cada casilla.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Al volcar a la derecha, la cara de la izquierda sube. La de la izquierda es la opuesta del 4: el 3.', ecuacion: ['7 − 4 = 3'] },
        { estado: { corte: 1 }, texto: 'Siguen el 6, que estaba abajo, y el 4, que estaba a la derecha. El 2 sigue al frente todo el tiempo.', ecuacion: ['1, 3, 6, 4'] },
        { estado: { corte: 2 }, texto: 'Al cuarto vuelco vuelve el 1. Nueve vuelcos son dos vueltas completas y uno más.', ecuacion: [RR, ' = 9 = 4 × 2 + 1  →  ', F('3')] },
      ],
    },
    regla: {
      texto: 'Si el dado vuelca siempre hacia el mismo lado, las caras de arriba se repiten de 4 en 4: la de arriba, la del lado contrario al vuelco, la de abajo y la del lado del vuelco. Las dos caras del eje no cambian. Para muchos vuelcos, basta el resto entre 4.',
      ecuacion: [RR, ' = 9 = 4 × 2 + 1  →  arriba el ', F('3')],
      condicion: 'vuelca siempre hacia el mismo lado, sobre una arista y sin resbalar.',
      voz: 'Cada 4 vuelcos, vuelve la cara del inicio.',
    },
    // En el mundo. ETH Zúrich, Instituto de Sistemas Dinámicos y Control (Gajamohan, Muehlebach, Widmer y D'Andrea,
    // ECC 2013): el Cubli es un cubo de 15 cm con ruedas de inercia que salta, se equilibra sobre una arista o una esquina
    // y «camina» cayendo de forma controlada.
    mundo: {
      hecho: 'Un cubo robot que camina volcando',
      parrafos: [
        'En la ETH de Zúrich, en Suiza, construyeron el Cubli: un cubo de 15 cm por lado con ruedas que giran por dentro. Al frenarlas de golpe, el cubo se levanta y se queda parado sobre una arista o una esquina.',
        'Para avanzar, el Cubli se deja caer de forma controlada hacia un lado, como un dado que vuelca, y vuelve a levantarse. Si siempre cae hacia el mismo lado, sus caras de arriba se repiten de 4 en 4.',
      ],
      pregunta: {
        texto: 'Un cubo que avanza volcando siempre hacia el mismo lado da 6 vuelcos. ¿Qué cara queda arriba?',
        opciones: [
          { id: 'c', texto: 'La que al inicio estaba abajo', correcta: true },
          { id: 'inicio', texto: 'La que al inicio estaba arriba', error: 'RMP273', siFuera: 'Pensar en vueltas completas está bien, pero una vuelta son 4 vuelcos: 6 = 4 + 2, y sobran dos.' },
          { id: 'lado', texto: 'Una de las de los costados', error: 'RMP272', siFuera: 'Seguir el ciclo está bien, pero los costados suben en los vuelcos impares; 6 es par.' },
        ],
        porque: '6 = 4 + 2: tras una vuelta completa quedan dos vuelcos, y dos vuelcos dejan arriba la cara que estaba abajo.',
      },
      fuente: 'ETH Zúrich, Instituto de Sistemas Dinámicos y Control: el Cubli, cubo de 15 cm que salta, se equilibra y camina (2013).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['recto', 'giro', 'mesa'][s % 3], c = casoRue(r, tipo, 'resuelve');
        const out = {
          enunciado: enunRue(c, 'resuelve'), datos: D5.slice(),
          pasos: [
            { tipo: 'pide', texto: tipo === 'mesa' ? 'Piden la cara que toca la mesa al final.' : 'Piden la cara de arriba al final.' },
            { tipo: 'datos', texto: `Al inicio: ${c.d[ARR]} arriba, ${c.d[FRE]} al frente, ${c.d[DER]} a la derecha.` },
            { tipo: 'regla', texto: tipo === 'giro' ? 'Hacia un mismo lado, el ciclo es de 4; al volcar a la derecha, el frente no cambia.' : 'Hacia un mismo lado, las caras de arriba se repiten de 4 en 4: basta el resto entre 4.' },
            Object.assign({ tipo: 'cuentas' }, cuentaRue(c)),
            { tipo: 'sentido', texto: tipo === 'mesa' ? 'Comprobación: la cara de arriba y la de la mesa suman 7.' : 'Comprobación: con 4 vuelcos más hacia el mismo lado, el dado quedaría igual.' },
          ],
          respuesta: [F(c.bien)],
        };
        const d = figRueCaso(c);
        if (d) out.dibujo = d;
        return out;
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 en línea recta · 1 con un giro (derecha y luego fondo) · 2 la cara de la mesa.
    ahoraTu: {
      pieza: PZ,
      voz: 'El ciclo es de 4 vuelcos.',
      generar(s) {
        const r = azar(s), tipo = ['recto', 'giro', 'mesa'][s % 3];
        const { c, ops } = conOpciones(() => casoRue(r, tipo, 'ahora'), opcionesRue);
        const out = { pregunta: enunRue(c, 'ahora'), datos: D5.slice(), opciones: ops, solucion: cuentaRue(c) };
        const d = figRueCaso(c);
        if (d) out.dibujo = d;
        return out;
      },
    },
  };

  // ---------- Ejemplos resueltos de «El dado que rueda» ----------
  // Comprobados al cargar, volcando el dado de verdad: 1 → 3 · 2 → 6 · 3 → 2 · 4 → 1 · 5 → 2 · 6 → 4 · 7 → 6 · 8 → 1 ·
  // 9 → 1 · 10 → 2 · 11 → 3 (B) · 12 → 3 (D) · 13 → 28 (A) · 14 → nunca (E) · 15 → 1 (C).
  const D8 = posicion({ [ARR]: 2, [FRE]: 3 });
  const arribaTras = (d, movs) => rodar(d, movs)[ARR];
  exige(arribaTras(INICIO, veces('der', 1)) === 3 && arribaTras(INICIO, veces('der', 2)) === 6 && arribaTras(INICIO, veces('fondo', 1)) === 2
    && arribaTras(INICIO, veces('der', 4)) === 1 && rodar(INICIO, veces('der', 1))[FRE] === 2 && arribaTras(INICIO, veces('der', 7)) === 4
    && arribaTras(INICIO, veces('fondo', 10)) === 6 && D8[DER] === 6 && arribaTras(D8, veces('der', 13)) === 1 && rodar(INICIO, veces('der', 6))[ABA] === 1
    && arribaTras(INICIO, veces('der', 2).concat(veces('fondo', 1))) === 2 && arribaTras(INICIO, veces('der', 25)) === 3
    && arribaTras(INICIO, veces('der', 3).concat(veces('fondo', 2))) === 3 && unoA(1, 8).reduce((s, i) => s + arribaTras(INICIO, veces('der', i)), 0) === 28
    && unoA(0, 40).every(i => rodar(INICIO, veces('der', i))[FRE] === 2) && rodar(INICIO, veces('fondo', 50))[ABA] === 1, 'ejemplos de la idea 5');
  const tab = (n, d, papeles) => fig({ escena: 'rueda', casillas: camino(n), flechas: true, dado: dadoRueda(d, 0, papeles || { arriba: 'dato', frente: 'dato', derecha: 'dato' }) });
  const EJEMPLOS_RUE = [
    ejemplo({ nivel: 1, titulo: 'Un vuelco', caso: 'recto|162534|der|1',
      enunciado: 'Un dado común tiene el 1 arriba, el 2 al frente y el 4 a la derecha. Vuelca una vez hacia la derecha. ¿Qué número queda arriba?',
      datos: D5, figura: tab(2, INICIO),
      solucion: [{ texto: 'Al volcar a la derecha sube la cara de la izquierda, opuesta del 4.', ecuacion: ['7 − 4 = ', F('3')] }],
      respuesta: [F('3')] }),
    ejemplo({ nivel: 1, titulo: 'Dos vuelcos', caso: 'recto|162534|der|2',
      enunciado: 'El mismo dado, con el 1 arriba, vuelca dos veces hacia la derecha. ¿Qué número queda arriba?',
      datos: D5.concat([D5_INI]),
      solucion: [{ texto: 'Con dos vuelcos hacia el mismo lado, la cara de arriba queda abajo y sube la de abajo.', ecuacion: ['7 − 1 = ', F('6')] }],
      respuesta: [F('6')] }),
    ejemplo({ nivel: 1, titulo: 'Hacia el fondo', caso: 'recto|162534|fondo|1',
      enunciado: 'Un dado común tiene el 1 arriba, el 2 al frente y el 4 a la derecha. Vuelca una vez hacia el fondo. ¿Qué número queda arriba?',
      datos: D5, figura: fig({ escena: 'rueda', casillas: [[0, 0], [0, 1]], flechas: true, dado: dadoRueda(INICIO, 0, { arriba: 'dato', frente: 'dato', derecha: 'dato' }) }),
      solucion: [{ texto: 'Al volcar hacia el fondo, la cara del frente sube.', ecuacion: ['arriba: ', F('2')] }],
      respuesta: [F('2')] }),
    ejemplo({ nivel: 1, titulo: 'Una vuelta completa', caso: 'recto|162534|der|4',
      enunciado: 'El dado con el 1 arriba, el 2 al frente y el 4 a la derecha vuelca cuatro veces hacia la derecha. ¿Qué número queda arriba?',
      datos: D5,
      solucion: [{ texto: 'Arriba van pasando 3, 6 y 4, y al cuarto vuelco el dado queda como al inicio.', ecuacion: ['1, 3, 6, 4, ', F('1')] }],
      respuesta: [F('1')] }),
    ejemplo({ nivel: 1, titulo: 'El frente', caso: 'frente1',
      enunciado: 'El dado con el 1 arriba, el 2 al frente y el 4 a la derecha vuelca una vez hacia la derecha. ¿Qué número queda al frente?',
      datos: D5,
      solucion: [{ texto: 'Al volcar a la derecha, el dado gira sobre un eje que va de adelante hacia atrás: el frente no cambia.', ecuacion: ['frente: ', F('2')] }],
      respuesta: [F('2')] }),
    ejemplo({ nivel: 2, titulo: 'Siete vuelcos', caso: 'recto|162534|der|7',
      enunciado: 'El dado con el 1 arriba, el 2 al frente y el 4 a la derecha vuelca 7 veces hacia la derecha. ¿Qué número queda arriba?',
      datos: D5,
      solucion: [{ texto: 'Arriba se repiten 1, 3, 6, 4, de 4 en 4.', ecuacion: ['7 = 4 × 1 + 3'] },
        { texto: 'Resto 3: el cuarto de la lista, contando el inicio como 0.', ecuacion: ['arriba: ', F('4')] }],
      respuesta: [F('4')] }),
    ejemplo({ nivel: 2, titulo: 'Diez hacia el fondo', caso: 'recto|162534|fondo|10',
      enunciado: 'El dado con el 1 arriba, el 2 al frente y el 4 a la derecha vuelca 10 veces hacia el fondo. ¿Qué número queda arriba?',
      datos: D5,
      solucion: [{ texto: 'Hacia el fondo, arriba pasan: arriba, frente, abajo y atrás. Aquí, 1, 2, 6 y 5.', ecuacion: ['10 = 4 × 2 + 2'] },
        { texto: 'Resto 2: la cara que empezó abajo.', ecuacion: ['arriba: ', F('6')] }],
      respuesta: [F('6')] }),
    ejemplo({ nivel: 2, titulo: 'Otro dado de partida', caso: `recto|${D8.join('')}|der|13`,
      enunciado: 'Un dado común empieza con el 2 arriba, el 3 al frente y el 6 a la derecha. Vuelca 13 veces hacia la derecha. ¿Qué número queda arriba?',
      datos: D5, figura: tab(2, D8),
      solucion: [{ texto: 'Arriba se repiten: 2, luego la izquierda (7 − 6 = 1), la de abajo (5) y la derecha (6).', ecuacion: ['13 = 4 × 3 + 1'] },
        { texto: 'Resto 1: sube la cara de la izquierda.', ecuacion: ['arriba: ', F('1')] }],
      respuesta: [F('1')] }),
    ejemplo({ nivel: 2, titulo: 'La cara de la mesa', caso: 'mesa|162534|6',
      enunciado: 'El dado con el 1 arriba, el 2 al frente y el 4 a la derecha vuelca 6 veces hacia la derecha. ¿Qué número toca la mesa al final?',
      datos: D5,
      solucion: [{ texto: 'Resto de 6 entre 4: 2. Arriba queda la cara que empezó abajo, el 6.', ecuacion: ['6 = 4 × 1 + 2'] },
        { texto: 'La que toca la mesa es su opuesta.', ecuacion: ['7 − 6 = ', F('1')] }],
      respuesta: [F('1')] }),
    ejemplo({ nivel: 2, titulo: 'Derecha y fondo', caso: 'giro|162534|2|1',
      enunciado: 'El dado con el 1 arriba, el 2 al frente y el 4 a la derecha vuelca 2 veces hacia la derecha y después una vez hacia el fondo. ¿Qué número queda arriba?',
      datos: D5, figura: fig({ escena: 'rueda', casillas: [[0, 0], [1, 0], [2, 0], [2, 1]], flechas: true, dado: dadoRueda(INICIO, 0, { arriba: 'dato', frente: 'dato', derecha: 'dato' }) }),
      solucion: [{ texto: 'Tras dos vuelcos a la derecha: el 6 arriba, y el frente sigue siendo el 2.', ecuacion: ['1 → 3 → 6'] },
        { texto: 'Al volcar hacia el fondo, sube la cara del frente.', ecuacion: ['arriba: ', F('2')] }],
      respuesta: [F('2')] }),
    ejemplo({ nivel: 3, titulo: 'Veinticinco vuelcos', caso: 'recto|162534|der|25', letra: 'B',
      enunciado: 'Un dado común tiene el 1 arriba, el 2 al frente y el 4 a la derecha. Vuelca 25 veces hacia la derecha, en línea recta. ¿Qué número queda arriba?',
      alternativas: ['4', '3', '6', '1', '2'], correcta: '3',
      datos: D5,
      solucion: [{ texto: 'Arriba se repiten 1, 3, 6, 4.', ecuacion: ['25 = 4 × 6 + 1'] },
        { texto: 'Resto 1: sube la cara de la izquierda.', ecuacion: ['arriba: ', F('3')] }],
      explica: ['4 recorre el ciclo al revés; 6 cuenta un vuelco de más.', '1 cree que 25 vuelcos son vueltas completas; 2 es el frente, que nunca sube al volcar a la derecha.'],
      respuesta: [{ negrita: 'B' }, ', ', F('3')] }),
    ejemplo({ nivel: 3, titulo: 'Con un giro', caso: 'giro|162534|3|2', letra: 'D',
      enunciado: 'El dado con el 1 arriba, el 2 al frente y el 4 a la derecha vuelca 3 veces hacia la derecha y después 2 veces hacia el fondo. ¿Qué número queda arriba?',
      alternativas: ['6', '4', '5', '3', '2'], correcta: '3',
      datos: D5, figura: fig({ escena: 'rueda', casillas: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2]], flechas: true, dado: dadoRueda(INICIO, 0, { arriba: 'dato', frente: 'dato', derecha: 'dato' }) }),
      solucion: [{ texto: 'Tras 3 a la derecha: arriba el 4, que estaba a la derecha. Abajo, su opuesta: 3.', ecuacion: ['1 → 3 → 6 → 4'] },
        { texto: 'Dos vuelcos hacia el fondo suben la cara de abajo.', ecuacion: ['arriba: ', F('3')] }],
      explica: ['6 hace solo los vuelcos al fondo, desde el inicio; 4 olvida los vuelcos al fondo.', '2 cuenta un solo vuelco al fondo; 5 vuelca una vez hacia el frente, al revés.'],
      respuesta: [{ negrita: 'D' }, ', ', F('3')] }),
    ejemplo({ nivel: 3, titulo: 'La suma de arriba', caso: 'suma8', letra: 'A',
      enunciado: 'El dado con el 1 arriba, el 2 al frente y el 4 a la derecha vuelca 8 veces hacia la derecha. Después de cada vuelco se anota la cara de arriba. ¿Cuánto suman los 8 números anotados?',
      alternativas: ['28', '29', '14', '32', '27'], correcta: '28',
      datos: D5,
      solucion: [{ texto: 'Las caras de arriba se repiten de 4 en 4: 3, 6, 4, 1.', ecuacion: ['3 + 6 + 4 + 1 = 14'] },
        { texto: 'Ocho vuelcos son dos vueltas.', ecuacion: ['2 × 14 = ', F('28')] }],
      explica: ['29 cuenta también el 1 del inicio; 14 es una sola vuelta.', '32 pone 4 en cada vuelco, sin el ciclo; 27 suma solo siete vuelcos.'],
      respuesta: [{ negrita: 'A' }, ', ', F('28')] }),
    ejemplo({ nivel: 3, titulo: 'El 6 al frente', caso: 'nunca', letra: 'E',
      enunciado: 'El dado con el 1 arriba, el 2 al frente y el 4 a la derecha vuelca hacia la derecha, en línea recta. ¿Después de cuántos vuelcos queda el 6 al frente?',
      alternativas: ['2', '4', '6', '3', 'Nunca'], correcta: 'Nunca',
      datos: D5,
      solucion: [{ texto: 'Al volcar a la derecha, el dado gira sobre un eje de adelante hacia atrás. El frente y la de atrás no se mueven.', ecuacion: ['frente: 2 siempre'] }],
      explica: ['2 es cuando el 6 queda arriba, no al frente; 4 y 6 suponen que el frente cambia cada cierto número de vuelcos.', '3 cuenta los vuelcos hasta el 4 de la derecha.'],
      respuesta: [{ negrita: 'E' }, ', ', F('nunca'), ': el 2 sigue al frente'] }),
    ejemplo({ nivel: 3, titulo: 'Cincuenta vuelcos', caso: 'mesafondo50', letra: 'C',
      enunciado: 'El dado con el 1 arriba, el 2 al frente y el 4 a la derecha vuelca 50 veces hacia el fondo. ¿Qué número toca la mesa al final?',
      alternativas: ['6', '5', '1', '2', '3'], correcta: '1',
      datos: D5,
      solucion: [{ texto: 'Hacia el fondo, arriba pasan 1, 2, 6 y 5.', ecuacion: ['50 = 4 × 12 + 2'] },
        { texto: 'Resto 2: arriba el 6. La mesa toca su opuesta.', ecuacion: ['7 − 6 = ', F('1')] }],
      explica: ['6 es la cara de arriba, no la de la mesa; 5 y 2 se equivocan de resto (3 y 1) y dan la cara de arriba.', '3 está a la izquierda, y al volcar hacia el fondo no se mueve: nunca toca la mesa.'],
      respuesta: [{ negrita: 'C' }, ', ', F('1')] }),
  ];
  dadoRueda5.ejemplos = EJEMPLOS_RUE;
  juntar('dado-que-rueda', EJEMPLOS_RUE, ['recto|162534|der|9', 'recto|162534|der|2', 'recto|162534|der|0', 'recto|162534|der|3']);

  // ====================================================================================================================
  // ---------- Idea 6: cerillas y cuadrados de todo tamaño ----------
  // Objeto: la cuadrícula de cerillas que arma Rosa sobre la mesa. Cambia: el lado m. · Permanece: hay cuadrados de
  // todos los tamaños, y una cerilla de adentro es lado de dos cuadraditos. · Progresa: la suma por tamaños.
  // · Se reserva: cuántas quitar para que no quede ningún cuadrado (Predice). · Debe verse: los cuadrados de cada tamaño.
  const cerillasRect = (f, c) => f * (c + 1) + c * (f + 1);
  const cuadradosRect = (f, c) => unoA(1, Math.min(f, c)).reduce((s, l) => s + (f - l + 1) * (c - l + 1), 0);
  // Lo mínimo que se quita para que no quede ningún cuadrado. Hallado por búsqueda exhaustiva (todas las maneras de
  // quitar 1, 2, 3… cerillas) en juegos-recreativos.test.js; aquí va la tabla para no repetir esa búsqueda al cargar.
  const QUITAR = { '1x2': 1, '1x3': 2, '1x4': 2, '1x5': 3, '1x6': 3, '1x7': 4, '2x2': 3, '2x3': 4, '2x4': 5, '2x5': 6, '3x3': 6 };
  const D6_GRILLA = 'Cuadrícula de cerillas: cada cerilla es un lado de un cuadradito; las de adentro son lado de dos.';
  const D6_ROMPE = 'Un cuadrado se rompe si le falta una cerilla de su contorno.';
  const D6_TAM = 'Cuadrados de todo tamaño: los cuadraditos y los que forman juntando varios.';
  const D6 = [D6_GRILLA, D6_TAM];
  const D6_LINEAS = 'Cuadrícula de f × c cuadraditos: f + 1 filas de c horizontales y c + 1 columnas de f verticales.';
  const porTam = (f, c) => unoA(1, Math.min(f, c)).map(l => (f - l + 1) * (c - l + 1));
  const lecturaJ6 = m => [CC, ` = ${m + 1} × ${m} + ${m + 1} × ${m} = ${cerillasRect(m, m)};  `, QQ, m === 1 ? ' = 1' : ` = ${porTam(m, m).join(' + ')} = ${cuadradosRect(m, m)}`];
  const J6 = { meta: 30 };
  const SOL_J6 = unoA(1, 4).filter(m => cuadradosRect(m, m) === J6.meta);
  exige(SOL_J6.length === 1 && SOL_J6[0] === 4, 'juego de la idea 6');
  exige(cuadradosRect(2, 2) === 5 && cerillasRect(2, 2) === 12 && cuadradosRect(8, 8) === 204 && cuadradosRect(10, 10) === 385, 'cuentas de la idea 6');
  const grilla = (f, c, extra = {}) => fig(Object.assign({ escena: 'cerillas', f, c }, extra));

  const N6 = { ahora: { cer: [[1, 5], [2, 6], [3, 4], [4, 5]], cua: [[2, 5], [3, 4], [3, 5], [4, 6]], qui: [[1, 3], [1, 4], [1, 5]] },
    resuelve: { cer: [[5, 5], [3, 6], [4, 7]], cua: [[5, 6], [3, 6], [4, 5]], qui: [[1, 6], [1, 7], [2, 5]] } };
  function casoCer(r, tipo, cual) {
    for (let i = 0; i < 300; i++) {
      const [f, c] = r.elegir(N6[cual][tipo]);
      if (usado('cerillas', `${tipo}|${f}|${c}`)) continue;
      return { tipo, f, c, bien: tipo === 'cer' ? cerillasRect(f, c) : tipo === 'cua' ? cuadradosRect(f, c) : QUITAR[`${f}x${c}`] };
    }
    throw new Error('casoCer');
  }
  const forma = c => (c.f === 1 ? `una fila de ${c.c} cuadraditos` : `una cuadrícula de ${c.f} × ${c.c} cuadraditos`);
  function enunCer(c, cual) {
    const quien = cual === 'ahora' ? 'Rosa' : 'Leo';
    if (c.tipo === 'cer') return `${quien} arma con cerillas ${forma(c)}, todos de una cerilla por lado. ¿Cuántas cerillas usa?`;
    if (c.tipo === 'cua') return `${quien} arma con cerillas ${forma(c)}. ¿Cuántos cuadrados de todo tamaño hay?`;
    return `${quien} arma con cerillas ${forma(c)}. ¿Cuántas cerillas, como mínimo, hay que quitar para que no quede ningún cuadrado?`;
  }
  function opcionesCer(c) {
    const { f } = c, k = c.c, chicos = f * k;
    if (c.tipo === 'cer') return opcionesNum(c.bien, [
      { id: 'cuatro', valor: 4 * chicos, error: 'RMP277', siFuera: `Cuatro lados por cuadradito está bien, pero contaste ${chicos} × 4 = ${4 * chicos}: las cerillas de adentro las comparten dos cuadraditos.` },
      { id: 'contorno', valor: 2 * (f + k), error: 'RMP278', siFuera: 'Contar el contorno está bien, pero también hay cerillas por dentro.' },
      { id: 'puntos', valor: (f + 1) * (k + 1), error: 'RMP278', siFuera: 'Contaste las esquinas donde se juntan las cerillas, no las cerillas.' },
    ]);
    if (c.tipo === 'cua') return opcionesNum(c.bien, [
      { id: 'chicos', valor: chicos, error: 'RMP278', siFuera: `Los ${chicos} cuadraditos están bien, pero también hay cuadrados más grandes, de varios cuadraditos.` },
      { id: 'grande', valor: chicos + 1, error: 'RMP278', siFuera: 'Sumar un cuadrado grande está bien pensado, pero hay más de un cuadrado grande, de varios tamaños.' },
      { id: 'dos', valor: chicos + (f - 1) * (k - 1), error: 'RMP278', siFuera: 'Bien los cuadraditos y los de 2 por 2, pero faltan los de los tamaños mayores.' },
    ]);
    if (f === 1) return opcionesNum(c.bien, [
      { id: 'uno', valor: k, error: 'RMP277', siFuera: `Quitar una por cuadradito funciona, pero sobra: una cerilla de adentro rompe dos cuadraditos a la vez.` },
      { id: 'dentro', valor: k - 1, error: 'RMP278', siFuera: 'Quitar las de adentro funciona, pero no hace falta quitarlas todas: cada una rompe dos cuadraditos.' },
      k % 2 ? { id: 'mitad', valor: (k - 1) / 2, error: 'RMP279', siFuera: `Romper de dos en dos está bien, pero ${k} es impar: queda un cuadradito sin romper.` } : { id: 'mas', valor: c.bien + 1, error: 'RMP277', siFuera: 'Romper de dos en dos está bien, pero no hace falta una más: con eso ya no queda ningún cuadrado.' },
    ]);
    return opcionesNum(c.bien, [
      { id: 'chicos', valor: k, error: 'RMP279', siFuera: `Romper los cuadraditos de dos en dos está bien, pero así queda entero algún cuadrado de 2 × 2.` },
      { id: 'uno', valor: chicos, error: 'RMP277', siFuera: 'Quitar una por cuadradito funciona, pero sobra: una cerilla de adentro rompe dos cuadraditos.' },
      { id: 'todos', valor: cuadradosRect(f, k), error: 'RMP278', siFuera: 'Una por cuadrado funciona, pero una sola cerilla puede romper varios cuadrados a la vez.' },
    ]);
  }
  function figCerCaso(c) { return grilla(c.f, c.c); }
  function cuentaCer(c) {
    const { f } = c, k = c.c;
    if (c.tipo === 'cer') return { texto: `Horizontales: ${f + 1} filas de ${k}. Verticales: ${k + 1} columnas de ${f}.`, ecuacion: [CC, ` = ${f + 1} × ${k} + ${k + 1} × ${f} = `, I(c.bien)] };
    if (c.tipo === 'cua') return { texto: 'Por tamaño, de los chicos a los más grandes.', ecuacion: [QQ, ` = ${porTam(f, k).join(' + ')} = `, F(c.bien)] };
    if (f === 1) return { texto: `Cada cerilla rompe a lo más dos cuadraditos; hay ${k}. Se quitan las de adentro de dos en dos${k % 2 ? ', y una más para el último' : ''}.`, ecuacion: [F(c.bien), ' cerillas'] };
    return { texto: `Cada cerilla rompe a lo más dos de los ${2 * k} cuadraditos: hacen falta ${k}. Con solo ${k}, siempre queda un cuadrado de 2 × 2: hace falta una más.`, ecuacion: [`${k} + 1 = `, F(c.bien)] };
  }

  const cerillas = {
    id: 'cerillas',
    titulo: 'Cerillas y cuadrados de todo tamaño',
    pregunta: '¿Cuántas cerillas hay que quitar para que no quede ningún cuadrado?',
    temas: ['Cerillas y cuadrados'],
    pieza: PZ,
    aprendizaje: 'En una cuadrícula hay cuadrados de todo tamaño, y una cerilla de adentro es lado de dos a la vez.',
    actividad: 'Agrandar la cuadrícula de cerillas y contar sus cuadrados por tamaño.',
    lee: {
      tarjetas: [
        { titulo: 'La cuadrícula de Rosa', texto: 'Rosa arma cuadraditos con cerillas sobre la mesa, todos de una cerilla por lado. Juntos forman una cuadrícula.',
          pieza: PZ, dibujo: grilla(2, 3) },
        { titulo: 'Las letras', texto: ['Aquí ', MM, ' es el lado de la cuadrícula, en cuadraditos; ', CC, ' es cuántas cerillas hay y ', QQ, ' es cuántos cuadrados de todo tamaño hay.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Las cerillas van en filas de horizontales y columnas de verticales: cuéntalas por líneas. Además de los cuadraditos, hay cuadrados más grandes, de 2 por 2 o de 3 por 3: cuéntalos por tamaño.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Rosa agranda su cuadrícula de cerillas. Cuenta las cerillas por líneas y los cuadrados por tamaño.',
      mision: {
        texto: 'Arma la cuadrícula que tiene 30 cuadrados de todo tamaño.',
        logrado: v => v.m === SOL_J6[0],
        bien: ['Listo: la de 4 por 4. Tiene 16 + 9 + 4 + 1 = 30 cuadrados.'],
      },
      voz: 'Cuenta primero los chicos.',
      leyenda: [{ s: MM, t: 'el lado de la cuadrícula' }, { s: CC, t: 'las cerillas' }, { s: QQ, t: 'los cuadrados de todo tamaño' }],
      controles: [{ id: 'm', etiqueta: 'Lado m', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0, color: 'c-o' }],
      dibujo: v => grilla(v.m, v.m, { cuadros: v.m > 1 ? [{ i: 0, j: 0, l: v.m, papel: 'dato' }] : [], meta: `${v.m} × ${v.m}`, huecos: 4 }),
      lectura: v => lecturaJ6(v.m),
      minimo: 3,
    },
    predice: {
      pregunta: 'Rosa tiene una cuadrícula de 2 × 2 hecha con 12 cerillas. ¿Cuántas cerillas, como mínimo, hay que quitar para que no quede ningún cuadrado?',
      datos: ['Cuadrícula de 2 × 2: 4 cuadraditos y 1 cuadrado grande.', D6_ROMPE],
      voz: 'Cuenta todos los cuadrados.',
      opciones: [
        { id: 'chicos', texto: '2', error: 'RMP279', siFuera: 'Quitar dos cerillas de adentro rompe los cuatro cuadraditos: bien. Pero el cuadrado grande sigue entero.' },
        { id: 'c', texto: '3', correcta: true },
        { id: 'uno', texto: '4', error: 'RMP277', siFuera: 'Romper cada cuadradito funciona. Pero una cerilla de adentro rompe dos a la vez: con 4 sobra.' },
        { id: 'todos', texto: '5', error: 'RMP278', siFuera: 'Contar los cuadrados está bien: 4 + 1 = 5. Pero una sola cerilla puede romper dos o tres cuadrados a la vez.' },
      ],
      dibujo: grilla(2, 2, { nota: [{ t: '¿cuántas quitar?' }] }),
      revelar: grilla(2, 2, { quitadas: ['h1-0', 'h1-1', 'h0-0'], nota: [{ t: '3 cerillas: no queda ningún cuadrado', papel: 'seguro' }] }),
      coincide: 'Coincide: dos de adentro rompen los cuadraditos y una del contorno, el grande.',
      noCoincide: 'Revisemos qué cuadrados rompe cada cerilla.',
    },
    mira: {
      haz: ['Quita dos cerillas de adentro', 'Quita una del contorno'],
      pieza: PZ,
      datos: { escena: 'cerillas', f: 2, c: 2, quitadas: [{ id: 'h1-0', desde: 1 }, { id: 'h1-1', desde: 1 }, { id: 'h0-0', desde: 2 }], cuadros: [{ i: 0, j: 0, l: 2, papel: 'dato', desde: 1, hasta: 1 }], nota: [{ t: '5 cuadrados: 4 chicos y 1 grande', desde: 0, hasta: 1 }, { t: 'quitadas 2 + 1 = 3: ningún cuadrado', desde: 2, papel: 'seguro' }], notas: 2 },
      voz: 'Primero cuenta los cuadrados.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Hay 5 cuadrados: los 4 cuadraditos y el grande, de 2 por 2.', ecuacion: [QQ, ' = 4 + 1 = 5'] },
        { estado: { corte: 1 }, texto: 'Una cerilla de adentro rompe dos cuadraditos. Con dos se rompen los cuatro, pero el contorno del grande sigue entero.', ecuacion: ['2 cerillas: queda 1'] },
        { estado: { corte: 2 }, texto: 'Hace falta una del contorno. Con dos no alcanza: para romper los cuatro chicos, las dos tendrían que ser de adentro.', ecuacion: ['2 + 1 = ', F('3')] },
      ],
    },
    regla: {
      texto: 'Las cerillas se cuentan por líneas: filas de horizontales y columnas de verticales. Los cuadrados se cuentan por tamaño. Una cerilla de adentro es lado de dos cuadraditos; una del contorno, de uno. Para que no quede ningún cuadrado, cada cuadrado, chico o grande, pierde una cerilla: en el 2 × 2, dos de adentro y una del contorno.',
      ecuacion: [QQ, ' = 4 + 1 = 5;  quitar 2 + 1 = ', F('3')],
      condicion: 'cada cerilla es un lado entero de un cuadradito.',
      voz: 'Cerillas por líneas; cuadrados por tamaño.',
    },
    // En el mundo. Wikipedia («Square pyramidal number»): un tablero de ajedrez de 8 × 8 tiene 204 cuadrados de todo
    // tamaño; («International draughts»): las damas internacionales se juegan en un tablero de 10 × 10.
    mundo: {
      hecho: 'Un tablero de ajedrez tiene 204 cuadrados',
      parrafos: [
        'Un tablero de ajedrez tiene 64 casillas, de 8 por lado. Pero si se cuentan también los cuadrados que forman varias casillas juntas, de 2 por 2 hasta 8 por 8, hay muchos más.',
        ['Contados por tamaño, del más chico al más grande, son:', { linea: ['64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 204'] }, 'Las damas internacionales se juegan en un tablero más grande, de 10 × 10 casillas.'],
      ],
      pregunta: {
        texto: '¿Cuántos cuadrados de todo tamaño tiene un tablero de 10 × 10 casillas?',
        opciones: [
          { id: 'c', texto: '385', correcta: true },
          { id: 'chicos', texto: '100', error: 'RMP278', siFuera: 'Las 100 casillas están bien, pero también hay cuadrados de varias casillas.' },
          { id: 'ajedrez', texto: '304', error: 'RMP278', siFuera: 'Partir de los 204 del ajedrez está bien pensado, pero no basta sumar las 100 casillas: hay más cuadrados de cada tamaño, y además los de 9 × 9 y 10 × 10.' },
        ],
        porque: 'Por tamaño: 100 + 81 + 64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 385.',
      },
      fuente: 'Wikipedia, «Square pyramidal number» (204 cuadrados en un tablero de ajedrez) e «International draughts» (tablero de 10 × 10).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['cer', 'cua', 'qui'][s % 3], c = casoCer(r, tipo, 'resuelve');
        return {
          enunciado: enunCer(c, 'resuelve'), datos: tipo === 'qui' ? [D6_GRILLA, D6_ROMPE] : tipo === 'cer' ? [D6_GRILLA, D6_LINEAS] : D6.slice(), dibujo: figCerCaso(c),
          pasos: [
            { tipo: 'pide', texto: tipo === 'cer' ? 'Piden cuántas cerillas hay.' : tipo === 'cua' ? 'Piden los cuadrados de todo tamaño.' : 'Piden lo mínimo que se quita para que no quede ningún cuadrado.' },
            { tipo: 'datos', texto: `${c.f === 1 ? 'Una fila' : 'Una cuadrícula'} de ${c.f} × ${c.c} cuadraditos.` },
            { tipo: 'regla', texto: tipo === 'cer' ? 'Se cuentan por filas de horizontales y columnas de verticales; las de adentro no se repiten.' : tipo === 'cua' ? 'Se cuentan por tamaño: de cada tamaño caben tantos como posiciones hay.' : 'Cada cuadrado, chico o grande, debe perder una cerilla; una de adentro rompe dos cuadraditos.' },
            Object.assign({ tipo: 'cuentas' }, cuentaCer(c)),
            { tipo: 'sentido', texto: tipo === 'cer' ? `Comprobación: es menos que ${4 * c.f * c.c}, porque las de adentro se comparten.` : tipo === 'cua' ? `Comprobación: es más que los ${c.f * c.c} cuadraditos.` : 'Comprobación: con una cerilla menos, siempre queda algún cuadrado entero.' },
          ],
          respuesta: tipo === 'cer' ? [CC, ' = ', I(c.bien)] : tipo === 'cua' ? [QQ, ' = ', F(c.bien)] : [F(pl(c.bien, 'cerilla', 'cerillas'))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 cuántas cerillas · 1 cuántos cuadrados · 2 cuántas quitar como mínimo.
    ahoraTu: {
      pieza: PZ,
      voz: 'Cerillas por líneas; cuadrados por tamaño.',
      generar(s) {
        const r = azar(s), tipo = ['cer', 'cua', 'qui'][s % 3];
        const { c, ops } = conOpciones(() => casoCer(r, tipo, 'ahora'), opcionesCer);
        return { pregunta: enunCer(c, 'ahora'), datos: tipo === 'qui' ? [D6_GRILLA, D6_ROMPE] : tipo === 'cer' ? [D6_GRILLA, D6_LINEAS] : D6.slice(), dibujo: figCerCaso(c), opciones: ops, solucion: cuentaCer(c) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Cerillas y cuadrados de todo tamaño» ----------
  // Comprobados al cargar (las cuentas) y en juegos-recreativos.test.js (lo mínimo que se quita, por búsqueda
  // exhaustiva): 1 → 12 · 2 → 5 · 3 → 10 · 4 → 4 · 5 → 1 · 6 → 14 · 7 → 24 · 8 → 8 · 9 → 4 · 10 → 40 · 11 → 55 (D) ·
  // 12 → 6 (A) · 13 → 11 (E) · 14 → 5 (C) · 15 → 5 (B).
  exige(cerillasRect(2, 2) === 12 && cuadradosRect(2, 2) === 5 && cerillasRect(1, 3) === 10 && porTam(3, 3)[1] === 4 && QUITAR['1x2'] === 1
    && cuadradosRect(3, 3) === 14 && cerillasRect(3, 3) === 24 && cuadradosRect(2, 3) === 8 && QUITAR['2x3'] === 4 && cerillasRect(4, 4) === 40
    && cuadradosRect(5, 5) === 55 && QUITAR['3x3'] === 6 && cuadradosRect(2, 4) === 11 && unoA(1, 10).filter(m => cerillasRect(m, m) === 60).join() === '5'
    && QUITAR['2x4'] === 5, 'ejemplos de la idea 6');
  const EJEMPLOS_CER = [
    ejemplo({ nivel: 1, titulo: 'Las cerillas de un 2 × 2', caso: 'cer|2|2',
      enunciado: 'Rosa arma con cerillas una cuadrícula de 2 × 2 cuadraditos, de una cerilla por lado. ¿Cuántas cerillas usa?',
      datos: [D6_GRILLA], figura: grilla(2, 2),
      solucion: [{ texto: 'Horizontales: 3 filas de 2. Verticales: 3 columnas de 2.', ecuacion: [CC, ' = 6 + 6 = ', I('12')] }],
      respuesta: [CC, ' = ', I('12')] }),
    ejemplo({ nivel: 1, titulo: 'Los cuadrados de un 2 × 2', caso: 'cua|2|2',
      enunciado: 'En una cuadrícula de cerillas de 2 × 2 cuadraditos, ¿cuántos cuadrados de todo tamaño hay?',
      datos: D6, figura: grilla(2, 2),
      solucion: [{ texto: 'Cuatro cuadraditos y el cuadrado grande, de 2 por 2.', ecuacion: [QQ, ' = 4 + 1 = ', F('5')] }],
      respuesta: [QQ, ' = ', F('5')] }),
    ejemplo({ nivel: 1, titulo: 'Una fila de tres', caso: 'cer|1|3',
      enunciado: 'Leo arma con cerillas una fila de 3 cuadraditos pegados. ¿Cuántas cerillas usa?',
      datos: [D6_GRILLA], figura: grilla(1, 3),
      solucion: [{ texto: 'El primer cuadradito lleva 4 cerillas; cada uno de los otros, 3 más, porque comparte un lado.', ecuacion: [CC, ' = 4 + 3 + 3 = ', I('10')] }],
      respuesta: [CC, ' = ', I('10')] }),
    ejemplo({ nivel: 1, titulo: 'Cuadrados de 2 × 2', caso: 'tam2|3',
      enunciado: 'En una cuadrícula de cerillas de 3 × 3 cuadraditos, ¿cuántos cuadrados de 2 × 2 hay?',
      datos: D6, figura: grilla(3, 3, { cuadros: [{ i: 0, j: 0, l: 2, papel: 'dato' }] }),
      solucion: [{ texto: 'Un cuadrado de 2 × 2 puede empezar en 2 lugares a lo ancho y en 2 a lo alto.', ecuacion: ['2 × 2 = ', F('4')] }],
      respuesta: [F('4 cuadrados')] }),
    ejemplo({ nivel: 1, titulo: 'Romper dos cuadraditos', caso: 'qui|1|2',
      enunciado: 'Una fila de 2 cuadraditos está hecha con 7 cerillas. ¿Cuántas cerillas, como mínimo, hay que quitar para que no quede ningún cuadrado?',
      datos: [D6_GRILLA, D6_ROMPE], figura: grilla(1, 2),
      solucion: [{ texto: 'La cerilla del medio es lado de los dos: quitarla rompe los dos.', ecuacion: [F('1'), ' cerilla'] }],
      respuesta: [F('1 cerilla')] }),
    ejemplo({ nivel: 2, titulo: 'Los cuadrados de un 3 × 3', caso: 'cua|3|3',
      enunciado: 'En una cuadrícula de cerillas de 3 × 3 cuadraditos, ¿cuántos cuadrados de todo tamaño hay?',
      datos: D6, figura: grilla(3, 3),
      solucion: [{ texto: 'De 1 × 1 hay 9; de 2 × 2, 4; de 3 × 3, 1.', ecuacion: [QQ, ' = 9 + 4 + 1 = ', F('14')] }],
      respuesta: [QQ, ' = ', F('14')] }),
    ejemplo({ nivel: 2, titulo: 'Las cerillas de un 3 × 3', caso: 'cer|3|3',
      enunciado: 'Rosa arma con cerillas una cuadrícula de 3 × 3 cuadraditos. ¿Cuántas cerillas usa?',
      datos: [D6_GRILLA], figura: grilla(3, 3),
      solucion: [{ texto: 'Horizontales: 4 filas de 3. Verticales: 4 columnas de 3.', ecuacion: ['4 × 3 + 4 × 3 = ', F('24')] }],
      respuesta: [CC, ' = ', I('24')] }),
    ejemplo({ nivel: 2, titulo: 'Un rectángulo de 2 × 3', caso: 'cua|2|3',
      enunciado: 'En una cuadrícula de cerillas de 2 × 3 cuadraditos, ¿cuántos cuadrados de todo tamaño hay?',
      datos: D6, figura: grilla(2, 3),
      solucion: [{ texto: 'De 1 × 1 hay 6. De 2 × 2 caben en 2 lugares, uno al lado del otro. De 3 × 3, ninguno: solo hay 2 filas.', ecuacion: [QQ, ' = 6 + 2 = ', F('8')] }],
      respuesta: [QQ, ' = ', F('8')] }),
    ejemplo({ nivel: 2, titulo: 'Romper el 2 × 3', caso: 'qui|2|3',
      enunciado: 'Una cuadrícula de 2 × 3 cuadraditos está hecha con 17 cerillas. ¿Cuántas cerillas, como mínimo, hay que quitar para que no quede ningún cuadrado?',
      datos: [D6_GRILLA, D6_ROMPE], figura: grilla(2, 3),
      solucion: [{ texto: 'Cada cerilla rompe a lo más dos de los 6 cuadraditos: hacen falta al menos 3.', ecuacion: ['6 ÷ 2 = 3'] },
        { texto: 'Con solo 3, las tres serían de adentro y siempre queda un cuadrado de 2 × 2 entero: hace falta una más.', ecuacion: ['3 + 1 = ', F('4')] }],
      respuesta: [F('4 cerillas')] }),
    ejemplo({ nivel: 2, titulo: 'Las cerillas de un 4 × 4', caso: 'cer|4|4',
      enunciado: 'Leo arma con cerillas una cuadrícula de 4 × 4 cuadraditos. ¿Cuántas cerillas usa?',
      datos: [D6_GRILLA],
      solucion: [{ texto: 'Horizontales: 5 filas de 4. Verticales: 5 columnas de 4.', ecuacion: ['5 × 4 + 5 × 4 = 40'] },
        { texto: 'Es lo mismo que 2 × 4 × 5.', ecuacion: [CC, ' = ', I('40')] }],
      respuesta: [CC, ' = ', I('40')] }),
    ejemplo({ nivel: 3, titulo: 'Un 5 × 5', caso: 'cua|5|5', letra: 'D',
      enunciado: 'En una cuadrícula de cerillas de 5 × 5 cuadraditos, ¿cuántos cuadrados de todo tamaño hay?',
      alternativas: ['25', '26', '60', '55', '41'], correcta: '55',
      datos: D6,
      solucion: [{ texto: 'Por tamaño: 25 de 1 × 1, 16 de 2 × 2, 9 de 3 × 3, 4 de 4 × 4 y 1 de 5 × 5.', ecuacion: [QQ, ' = 25 + 16 + 9 + 4 + 1 = ', F('55')] }],
      explica: ['25 cuenta solo los cuadraditos; 26 suma solo el grande.', '60 son las cerillas, no los cuadrados; 41 se queda en los de 1 × 1 y 2 × 2.'],
      respuesta: [{ negrita: 'D' }, ', ', QQ, ' = ', F('55')] }),
    ejemplo({ nivel: 3, titulo: 'Romper el 3 × 3', caso: 'qui|3|3', letra: 'A',
      enunciado: 'Una cuadrícula de 3 × 3 cuadraditos está hecha con 24 cerillas. ¿Cuántas cerillas, como mínimo, hay que quitar para que no quede ningún cuadrado?',
      alternativas: ['6', '5', '9', '14', '4'], correcta: '6',
      datos: [D6_GRILLA, D6_ROMPE], figura: grilla(3, 3),
      solucion: [{ texto: 'Cada cerilla rompe a lo más 2 de los 9 cuadraditos: hacen falta al menos 5.', ecuacion: ['9 ÷ 2 = 4,5  →  al menos 5'] },
        { texto: 'Con 5, cuatro tendrían que ser de adentro y romper 2 cada una, y la quinta, del contorno del grande. Así siempre queda entero un cuadrado de 2 × 2: hace falta una más.', ecuacion: ['5 + 1 = ', F('6')] }],
      explica: ['5 es lo mínimo para los 9 cuadraditos, pero así queda entero un cuadrado más grande.', '9 quita una por cuadradito; 14 una por cuadrado; 4 rompe solo 8 cuadraditos.'],
      respuesta: [{ negrita: 'A' }, ', ', F('6 cerillas')] }),
    ejemplo({ nivel: 3, titulo: 'Un rectángulo de 2 × 4', caso: 'cua|2|4', letra: 'E',
      enunciado: 'En una cuadrícula de cerillas de 2 × 4 cuadraditos, ¿cuántos cuadrados de todo tamaño hay?',
      alternativas: ['8', '9', '22', '14', '11'], correcta: '11',
      datos: D6, figura: grilla(2, 4),
      solucion: [{ texto: 'De 1 × 1 hay 8. Los de 2 × 2 caben en 3 lugares, uno junto a otro. No hay más grandes.', ecuacion: [QQ, ' = 8 + 3 = ', F('11')] }],
      explica: ['8 cuenta solo los cuadraditos; 9 suma un solo cuadrado grande.', '22 son las cerillas; 14 cuenta 6 de 2 × 2, como si hubiera 3 filas.'],
      respuesta: [{ negrita: 'E' }, ', ', QQ, ' = ', F('11')] }),
    ejemplo({ nivel: 3, titulo: 'Sesenta cerillas', caso: 'cerinv|60', letra: 'C',
      enunciado: 'Una cuadrícula cuadrada de cerillas usa 60 cerillas en total. ¿Cuántos cuadraditos tiene por lado?',
      alternativas: ['15', '6', '5', '4', '30'], correcta: '5',
      datos: [D6_GRILLA, 'Un lado de m cuadraditos: m + 1 filas de m horizontales y m + 1 columnas de m verticales.'],
      solucion: [{ texto: 'Las cerillas son 2 × m × (m + 1). Se prueba: con 4 salen 40; con 5, 60.', ecuacion: ['2 × 5 × 6 = 60'] },
        { texto: 'Por lado hay 5 cuadraditos.', ecuacion: [MM, ' = ', O('5')] }],
      explica: ['15 reparte 60 de cuatro en cuatro, como si no se compartieran; 30 divide 60 entre 2.', '6 da 84 cerillas; 4 da 40.'],
      respuesta: [{ negrita: 'C' }, ', ', MM, ' = ', O('5')] }),
    ejemplo({ nivel: 3, titulo: 'Romper el 2 × 4', caso: 'qui|2|4', letra: 'B',
      enunciado: 'Una cuadrícula de 2 × 4 cuadraditos está hecha con 22 cerillas. ¿Cuántas cerillas, como mínimo, hay que quitar para que no quede ningún cuadrado?',
      alternativas: ['4', '5', '8', '11', '6'], correcta: '5',
      datos: [D6_GRILLA, D6_ROMPE], figura: grilla(2, 4),
      solucion: [{ texto: 'Cada cerilla rompe a lo más dos de los 8 cuadraditos: hacen falta al menos 4.', ecuacion: ['8 ÷ 2 = 4'] },
        { texto: 'Con solo 4, las cuatro serían de adentro y siempre queda un cuadrado de 2 × 2 entero: hace falta una más.', ecuacion: ['4 + 1 = ', F('5')] }],
      explica: ['4 rompe los cuadraditos, pero deja entero un cuadrado de 2 × 2.', '8 quita una por cuadradito; 11 una por cuadrado; 6 tiene una de más.'],
      respuesta: [{ negrita: 'B' }, ', ', F('5 cerillas')] }),
  ];
  cerillas.ejemplos = EJEMPLOS_CER;
  juntar('cerillas', EJEMPLOS_CER, ['qui|2|2', 'cua|4|4', 'cua|1|1', 'cua|3|3']);

  // ---------- Glosario ----------
  // Las palabras que esta unidad estrena en el curso, de 2 a 4 por idea, con «simple» y tres ejemplos que no traen la
  // respuesta de ninguna predicción. «Pareja», «cuadrícula», «ciclo», «resto» y «vista» ya los define el curso.
  const GLOSARIO = [
    { termino: 'dominó', def: 'Juego de fichas rectangulares con dos partes marcadas con puntos: una ficha por cada pareja de números.',
      formas: ['dominó', 'dominós'], simple: 'El juego de fichas con dos partes de puntos.',
      ejemplos: ['En el dominó, una ficha se pone junto a otra que tenga el mismo número.', 'Un dominó chico puede ir solo del 0 al 3.', 'Las fichas del dominó se revuelven boca abajo antes de jugar.'] },
    { termino: 'ficha doble', def: 'Ficha de dominó con el mismo número en sus dos partes, como 3–3.',
      formas: ['ficha doble', 'fichas dobles', 'doble', 'dobles'], simple: 'La ficha con el mismo número en las dos partes.',
      ejemplos: ['La 5–5 es una ficha doble.', 'La 0–0, sin puntos, también es doble.', 'La 2–4 no es doble: sus partes son distintas.'] },
    { termino: 'par sin orden', def: 'Dos números juntos en los que no importa cuál va primero: 2–5 y 5–2 son el mismo par.',
      formas: ['par sin orden', 'pares sin orden'], simple: 'Dos números donde no importa cuál va primero.',
      ejemplos: ['Una ficha 1–4 girada es 4–1: un par sin orden.', 'Elegir a Ana y a Luis es lo mismo que elegir a Luis y a Ana.', 'En un par sin orden, 3–3 cuenta una sola vez.'] },
    { termino: 'mitad', def: 'Cada uno de los dos lados de una ficha de dominó, separados por una raya, con sus puntos.',
      formas: ['mitad', 'mitades'], simple: 'Cada lado de una ficha de dominó.',
      ejemplos: ['La ficha 2–5 tiene una mitad con 2 puntos y otra con 5.', 'Una mitad sin puntos vale 0.', 'Las dos mitades de un doble tienen lo mismo.'] },
    { termino: 'ficha escondida', def: 'Ficha que no se ve: está boca abajo o falta en la mesa, y sus puntos hay que deducirlos.',
      formas: ['ficha escondida', 'fichas escondidas', 'escondida', 'escondidas', 'escondidos'], simple: 'La ficha que no se ve.',
      ejemplos: ['Una ficha boca abajo es una ficha escondida.', 'Si se sabe el total y lo que se ve, se sabe lo escondido.', 'En el juego, cada jugador tiene sus fichas escondidas de los demás.'] },
    { termino: 'dado común', def: 'Cubo con puntos del 1 al 6; cada cara y la de enfrente suman 7.',
      formas: ['dado común', 'dados comunes'], simple: 'El dado de siempre, del 1 al 6.',
      ejemplos: ['El dado del ludo es un dado común.', 'En un dado común, el 1 está frente al 6.', 'Un dado común tiene seis caras y ocho esquinas.'] },
    { termino: 'caras opuestas', def: 'Dos caras de un cubo que no se tocan: una enfrente de la otra, como arriba y abajo.',
      formas: ['caras opuestas', 'cara opuesta', 'opuesta', 'opuestas'], simple: 'Las dos caras de enfrente.',
      ejemplos: ['El techo y el piso de un cuarto son como caras opuestas.', 'En un dado común, el 2 y el 5 son caras opuestas.', 'Dos caras opuestas nunca se ven a la vez desde un solo lado.'] },
    { termino: 'caras tapadas', def: 'Caras de un dado que no se ven porque tocan la mesa, una pared u otro dado.',
      formas: ['caras tapadas', 'cara tapada', 'tapadas', 'tapada'], simple: 'Las caras que tocan algo y no se ven.',
      ejemplos: ['La cara que toca la mesa es una cara tapada.', 'En una pila, cada dado tapa una cara del de abajo.', 'Un dado suelto tiene una sola cara tapada.'] },
    { termino: 'a la vista', def: 'Que se puede ver: en un dado, toda cara que no toca la mesa, una pared ni otro dado.',
      formas: ['a la vista'], simple: 'Lo que se puede ver.',
      ejemplos: ['En un dado suelto, cinco caras están a la vista.', 'Un dado en un rincón tiene tres caras a la vista.', 'Lo que está a la vista más lo tapado es todo el dado.'] },
    { termino: 'caras vecinas', def: 'Dos caras de un cubo que comparten una arista; nunca son opuestas.',
      formas: ['caras vecinas', 'cara vecina', 'vecinas'], simple: 'Dos caras que se tocan por un borde.',
      ejemplos: ['La cara de arriba y la del frente son caras vecinas.', 'Cada cara de un dado tiene cuatro caras vecinas.', 'En un dado común, el 1 y el 2 pueden ser caras vecinas.'] },
    { termino: 'rincón', def: 'Lugar donde se juntan dos paredes y el piso: un dado ahí toca tres cosas.',
      formas: ['rincón', 'rincones'], simple: 'La esquina donde se juntan dos paredes.',
      ejemplos: ['La escoba se guarda en un rincón de la cocina.', 'Un dado en un rincón tiene tres caras tapadas.', 'En un cuarto hay cuatro rincones a la altura del piso.'] },
    { termino: 'vuelco', def: 'Cada vez que un dado pasa a la casilla vecina girando sobre una arista, sin resbalar.',
      formas: ['vuelco', 'vuelcos', 'volcar', 'vuelca', 'volcando'], simple: 'Cuando el dado cae hacia un lado y avanza.',
      ejemplos: ['Un vuelco hacia la derecha sube la cara de la izquierda.', 'Cuatro vuelcos hacia el mismo lado dejan el dado como al inicio.', 'Al volcar, el dado gira sobre una arista que toca la mesa.'] },
    { termino: 'eje', def: 'Línea imaginaria alrededor de la cual algo gira; las caras que atraviesa no cambian de lugar al girar.',
      formas: ['eje', 'ejes'], simple: 'La línea alrededor de la cual algo gira.',
      ejemplos: ['Una rueda gira alrededor de su eje.', 'La Tierra gira sobre un eje que pasa por los polos.', 'Al volcar a la derecha, el eje va de adelante hacia atrás.'] },
    { termino: 'cerilla', def: 'Palito de fósforo. En estos acertijos, cada uno es un lado de un cuadradito.',
      formas: ['cerilla', 'cerillas'], simple: 'Un palito de fósforo.',
      ejemplos: ['Con 4 cerillas se arma un cuadradito.', 'Una caja de fósforos trae unas 40 cerillas.', 'En los acertijos, las cerillas se mueven pero no se rompen.'] },
    { termino: 'cuadradito', def: 'Cada uno de los cuadrados más chicos de una cuadrícula, de un solo lado de largo.',
      formas: ['cuadradito', 'cuadraditos'], simple: 'El cuadrado más chico de la cuadrícula.',
      ejemplos: ['Un tablero de tres en raya tiene 9 cuadraditos.', 'Cuatro cuadraditos juntos forman un cuadrado de 2 × 2.', 'Cada cuadradito de cerillas tiene cuatro lados.'] },
    { termino: 'contorno', def: 'La línea que rodea una figura por fuera: en un cuadrado, sus cuatro lados.',
      formas: ['contorno', 'contornos'], simple: 'El borde de una figura.',
      ejemplos: ['El marco de una foto sigue su contorno.', 'El contorno de un cuadradito de cerillas son 4 cerillas.', 'Si al contorno le falta un lado, la figura queda abierta.'] },
    { termino: 'tetraedro', def: 'Cuerpo de cuatro caras triangulares. El regular tiene seis aristas del mismo largo.',
      formas: ['tetraedro', 'tetraedros'], simple: 'Una pirámide de cuatro triángulos.',
      ejemplos: ['Un tetraedro se apoya sobre cualquiera de sus caras.', 'Seis cerillas forman las aristas de un tetraedro.', 'Un tetraedro tiene cuatro puntas.'] },
  ];
  // ---------- Laboratorio: dados y cerillas en 3D (Mesa 7, 22 dic 2026) ----------
  // Todo sale de nucleo/recreativos3d.js: la figura, la lectura y los retos usan el mismo número. La torre es de cuatro
  // dados y el dado rueda en redondo: no son los casos de las Predice (pila de tres, fila de tres, nueve vuelcos en línea).
  // «Cerillas» es otro acertijo (cuatro triángulos con 6 cerillas: el tetraedro del glosario), no el de la idea 6, que
  // cuenta y rompe cuadrados de una cuadrícula: por eso la mesa no figura bajo esa idea (laboratorioIdeas), que conserva
  // su propio juego en el laboratorio, y la consigna y el reto 6 dicen qué acertijo es.
  const motor3d = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/recreativos3d.js') : (typeof self !== 'undefined' ? self : globalThis).Recreativos3d);
  const e3 = val => motor3d().escena(val);
  const mesaRecreativos3d = {
    id: 'dados-y-cerillas-3d', titulo: 'Dados y cerillas en el espacio', pieza: 'rm-recreativos-3d',
    consigna: 'Elige un juego y gíralo. En los dados, cambia la cara de arriba. Las cerillas son otro acertijo: cuatro triángulos iguales con solo 6.',
    controles: [
      { id: 'caso', etiqueta: 'Juego', opciones: [{ valor: 'torre', texto: 'Torre de dados' }, { valor: 'rincon', texto: 'Dado en el rincón' }, { valor: 'rueda', texto: 'Dado que rueda' }, { valor: 'cerillas', texto: 'Cerillas' }], inicio: 'torre' },
      { id: 'n', etiqueta: 'Arriba', min: 1, max: 6, paso: 1, inicio: 5, decimales: 0 },
      { id: 't', etiqueta: 'Avance', min: 0, max: 12, paso: 0.25, inicio: 0, decimales: 2, auto: { velocidad: 1.2, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: e3(val).datos, estado: {} }),
    lectura: val => {
      const r = e3(val);
      if (val.caso === 'torre') return ['Las caras tapadas suman ', TT, ' = ', F(r.T)];
      if (val.caso === 'rincon') return ['A la vista quedan ', VV, ' = ', F(r.V), ' puntos'];
      if (val.caso === 'rueda') return ['Tras ', pl(r.hechos, 'vuelco', 'vuelcos'), ', arriba está el ', F(r.arriba)];
      return ['Cuatro triángulos iguales con ', CC, ' = ', I(r.c), ' cerillas'];
    },
    invitaciones: [
      { texto: 'Haz que las caras tapadas de la torre sumen 25.',
        logrado: val => val.caso === 'torre' && e3(val).T === 25,
        bien: 'Tres dados tapan 7 cada uno; el de arriba solo tapa el 4.',
        pista: 'Los tres dados de abajo siempre tapan 21 puntos.' },
      { texto: 'Guarda dos torres cuyas caras de arriba sean opuestas, como el 2 y el 5.',
        logrado: (val, gs) => val.caso === 'torre' && gs.some(q => q.caso === 'torre' && q.n === val.n) && gs.some(q => q.caso === 'torre' && q.n + val.n === 7),
        bien: 'Entre las dos torres tapan 49 puntos: siete pares de opuestas.',
        pista: 'Guarda una, pon arriba la cara opuesta y guarda la otra.' },
      { texto: 'En el rincón, consigue que se vean 15 puntos.',
        logrado: val => val.caso === 'rincon' && e3(val).V === 15,
        bien: 'Se ven 6, 5 y 4; las tapadas son sus opuestas.',
        pista: 'Las caras tapadas deben ser las de menos puntos.' },
      { texto: 'Pausa el dado que rueda cuando complete su primera vuelta a las cuatro casillas.',
        logrado: val => val.caso === 'rueda' && e3(val).hechos === 4,
        bien: 'Volvió a su casilla, pero no a su posición: arriba hay otro número.',
        pista: 'La primera vuelta termina con el vuelco 4.' },
      { texto: 'Haz rodar el dado hasta que quede igual que al inicio.',
        logrado: val => val.caso === 'rueda' && e3(val).igual,
        bien: 'Hacen falta tres vueltas, es decir, 12 vuelcos.',
        pista: 'Compara el número de arriba al terminar cada vuelta. Avanza hasta el final.' },
      { texto: 'Pausa las cerillas cuando los cuatro triángulos se armen con solo 6.',
        logrado: val => val.caso === 'cerillas' && e3(val).cerrado,
        bien: 'Es un tetraedro: en el espacio, cada cerilla es lado de dos triángulos.',
        pista: 'Espera a que las tres puntas se junten arriba.' },
    ],
  };
  const IDEAS = [domino, puntos, dados, aLaVista, dadoRueda5, cerillas];

  // ====================================================================================================================
  return {
    unidad: 'razonamiento-matematico.juegos-recreativos',
    version: '0.4.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-juegos.js', '/nucleo/recreativos3d.js', '/nucleo/kit/piezas/rm-recreativos-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-recreo.js', '/contenido/escenas/razonamiento-matematico/juegos-recreativos.js'],
    // Tabla de letras (molde §0.4): cada letra con un solo significado en la unidad.
    letras: {
      n: 'el número más alto de un dominó (doble n)',
      F: 'cuántas fichas tiene el juego',
      P: 'cuántos puntos hay en todo el juego',
      x: 'el número que se marca en las fichas del dominó',
      a: 'la cara de arriba del dado',
      k: 'cuántos dados hay',
      T: 'cuántos puntos suman las caras tapadas',
      V: 'cuántos puntos suman las caras que se ven',
      r: 'cuántas veces vuelca el dado',
      m: 'el lado de la cuadrícula de cerillas',
      c: 'cuántas cerillas hay',
      Q: 'cuántos cuadrados hay',
    },
    glosario: GLOSARIO,
    laboratorio: [mesaRecreativos3d],
    laboratorioIdeas: { 'dados-y-cerillas-3d': ['dados', 'a-la-vista', 'dado-que-rueda'] },
    historia: {
      texto: 'Henry Dudeney, un inglés que nunca fue a la universidad, publicó durante cuarenta años acertijos en diarios y revistas. Muchos usaban fichas de dominó, dados, cerillas y tableros. Su secreto para resolverlos era el de esta unidad: antes de contar, fijar bien qué cuenta como distinto y qué se ve.',
      pregunta: '¿Qué cuenta como distinto en cada juego?',
      fuente: { titulo: 'Henry Ernest Dudeney · MacTutor, Universidad de St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Dudeney/' },
    },
    ideas: IDEAS,
  };
});
