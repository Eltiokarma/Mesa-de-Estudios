/*
 * Teoría de «Trazos de figuras y perímetros» (razonamiento-matematico.trazos-y-perimetros).
 * Fuente: docs/teoria/matriz/razonamiento-matematico.json (unidad 2); historia: Euler y los puentes de Königsberg.
 * Colores (regla 4): vértice impar rojo (c-h), vértice par verde (c-d), lo que se repite naranja (c-o),
 * el borde que se mide turquesa (c-i).
 * Compañero: Faro (zorro). Códigos: RME32, RME43 (existentes); RMT-TRA-* nuevos (hipótesis).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: decidir antes de dibujar si una figura sale de un trazo, y medir bordes sin medir cada pedazo.
 *   Persona y condiciones: postulante de 3.º a 5.º, celular de gama baja, sin conexión.
 *   Resultado observable: cuenta vértices impares, revisa que la figura esté unida y calcula perímetros deslizando lados.
 *   Orden de atención: 1.º los números de cada vértice · 2.º la lectura «impares: n» · acción: Ya probé / Comprobar.
 *   Estados: juego sin tocar · casos probados · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿por qué esta figura sí sale y esa no, si se parecen?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../nucleo/trazos3d.js') : root.Trazos3D));
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, trazos3d) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const I = { v: 'c-h', t: 'impares' }, P = { v: 'c-i', t: 'P' };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    r.barajar = xs => { const y = xs.slice(); for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } return y; };
    return r;
  }
  function opciones(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      const t = fmt(d.valor);
      if (vistos.has(t) || !Number.isFinite(d.valor) || ops.length >= 4) continue;
      vistos.add(t); ops.push({ id: d.id, texto: t, error: d.error, siFuera: d.siFuera });
    }
    return ops;
  }

  // Gesto directo (docs/teoria.md §4b): las manijas usan la geometría de rm-plano (X, Y en unidades del problema).
  const PLANO = () => Kit.piezas['rm-plano'];
  const aFig = (datos, x, y) => { const g = PLANO().geometria(datos); return { x: g.X(x), y: g.Y(y) }; };
  const aUnid = (datos, pt) => { const g = PLANO().geometria(datos); return [(pt.x - g.X(0)) / g.k, (pt.y - g.Y(0)) / g.k]; };

  // ---------- Grafos: grados, conexión y veredicto ----------
  function analizar(nodos, aristas) {
    const g = Object.fromEntries(nodos.map(n => [n.id, 0]));
    for (const [a, b] of aristas) { g[a]++; g[b]++; }
    const usados = nodos.filter(n => g[n.id] > 0).map(n => n.id);
    const ady = Object.fromEntries(usados.map(id => [id, []]));
    for (const [a, b] of aristas) { ady[a].push(b); ady[b].push(a); }
    const vistos = new Set([usados[0]]), pila = [usados[0]];
    while (pila.length) for (const v of ady[pila.pop()]) if (!vistos.has(v)) { vistos.add(v); pila.push(v); }
    const conexo = vistos.size === usados.length;
    const impares = usados.filter(id => g[id] % 2).length;
    const veredicto = !conexo ? 'no' : impares === 0 ? 'cerrado' : impares === 2 ? 'abierto' : 'no';
    return { g, conexo, impares, veredicto };
  }
  function dibujoGrafo(nodos, aristas, conGrados, extra = {}) {
    const { g } = analizar(nodos, aristas);
    return {
      ancho: 10, alto: 6,
      nodos: nodos.filter(n => g[n.id] > 0).map(n => Object.assign({ id: n.id, x: n.x, y: n.y, r: 13 }, conGrados ? { t: String(g[n.id]), color: g[n.id] % 2 ? 'h' : 'd' } : {})),
      aristas: aristas.map(([a, b]) => ({ de: a, a: b, grosor: 'variable' })),
      pie: extra.pie,
    };
  }
  const VERED = { cerrado: 'Sí, y vuelve al inicio', abierto: 'Sí, de un impar al otro', no: 'No sale de un trazo' };

  // ---------- Idea 1: figuras de un solo trazo ----------
  // Cambia: la figura · Permanece: el número de líneas que toca cada punto escrito en él · Progresa: los impares que
  // aparecen · Se reserva: los dos triángulos separados (cero impares y aun así no sale) · Debe verse: la cuenta de impares.
  const Q = [{ id: 'a', x: 3, y: 0.8 }, { id: 'b', x: 7, y: 0.8 }, { id: 'c', x: 7, y: 5 }, { id: 'd', x: 3, y: 5 }];
  const LADOS = [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a']];
  const FIG = {
    cuadrado: { n: Q, a: LADOS },
    diagonal: { n: Q, a: LADOS.concat([['a', 'c']]) },
    sobre: { n: Q, a: LADOS.concat([['a', 'c'], ['b', 'd']]) },
    separados: {
      n: [{ id: 'p', x: 0.8, y: 5 }, { id: 'q', x: 4.2, y: 5 }, { id: 'r', x: 2.5, y: 1 }, { id: 's', x: 5.8, y: 5 }, { id: 't', x: 9.2, y: 5 }, { id: 'u', x: 7.5, y: 1 }],
      a: [['p', 'q'], ['q', 'r'], ['r', 'p'], ['s', 't'], ['t', 'u'], ['u', 's']],
    },
  };
  const CASA = { n: [{ id: 'a', x: 3, y: 2.4 }, { id: 'b', x: 7, y: 2.4 }, { id: 'c', x: 7, y: 5.6 }, { id: 'd', x: 3, y: 5.6 }, { id: 'e', x: 5, y: 0.4 }], a: LADOS.concat([['a', 'c'], ['b', 'd'], ['a', 'e'], ['e', 'b']]) };
  // La figura al azar de «Ahora tú» y de «Así se resuelve»: seis puntos y las líneas que pueden unirlos.
  const FIG_AT = {
    N: [{ id: '0', x: 1.2, y: 1 }, { id: '1', x: 5, y: 0.6 }, { id: '2', x: 8.8, y: 1 }, { id: '3', x: 1.2, y: 5 }, { id: '4', x: 5, y: 5.4 }, { id: '5', x: 8.8, y: 5 }],
    posibles: [['0', '1'], ['1', '2'], ['3', '4'], ['4', '5'], ['0', '3'], ['2', '5'], ['1', '4'], ['0', '4'], ['1', '3'], ['1', '5'], ['2', '4']],
  };
  const unTrazo = {
    id: 'un-solo-trazo',
    titulo: 'Contar los vértices impares',
    temas: ['Figuras de un solo trazo'],
    pieza: 'rm-plano',
    // Lee (fase 2): el reto, el vocabulario (vértice, líneas que llegan, cruce) y qué mirar. No dice qué hacen los
    // impares ni dónde se empieza: eso lo descubre en Predice.
    lee: {
      tarjetas: [
        { titulo: 'Un reto de pizarra', texto: 'Alguien dibuja una figura en la pizarra y te reta: hazla de un solo trazo, sin pasar dos veces por la misma línea. Se puede probar a ciegas, o contar antes de probar.' },
        { titulo: 'Puntos y líneas', texto: 'Un vértice es un punto donde terminan o se juntan líneas. A cada vértice se le cuenta cuántas líneas llegan: a la esquina de un cuadrado llegan 2. Ese número puede ser par o impar.' },
        { titulo: 'Cruzar no es tocar', texto: 'Si dos líneas se cruzan donde no hay un punto marcado, ese cruce no es un vértice: el trazo pasa de largo por ahí, como un puente sobre otra calle.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cada punto del juego muestra su número de líneas. Cambia la figura y anota cuántos puntos impares tiene y si sale de un solo trazo.' },
      ],
    },
    juega: {
      consigna: 'Cada punto muestra cuántas líneas llegan a él. Cambia la figura y mira cuántos puntos tienen un número impar.',
      voz: 'Fíjate también en la figura que viene en dos partes.',
      controles: [{ id: 'fig', etiqueta: 'Figura', opciones: [{ valor: 'cuadrado', texto: 'Cuadrado' }, { valor: 'diagonal', texto: 'Una diagonal' }, { valor: 'sobre', texto: 'Dos diagonales' }, { valor: 'separados', texto: 'Dos triángulos' }] }],
      dibujo: val => ({ datos: dibujoGrafo(FIG[val.fig].n, FIG[val.fig].a, true), estado: {} }),
      lectura: val => { const A = analizar(FIG[val.fig].n, FIG[val.fig].a); return [I, ` = ${A.impares}`, A.conexo ? '' : ' · en dos partes', ` · ${VERED[A.veredicto]}`]; },
      minimo: 4,
    },
    predice: {
      pregunta: 'La casita: un cuadrado con sus dos diagonales y un techo. El cruce del centro no es un punto. ¿Sale de un solo trazo sin repetir líneas?',
      opciones: [
        { id: 'techo', texto: 'Sí, empezando en la punta del techo', error: 'RMT-TRA-1', siFuera: 'Se puede, pero no desde ahí: la punta tiene dos líneas, un número par.' },
        { id: 'c', texto: 'Sí, empezando en una esquina de abajo', correcta: true },
        { id: 'cruces', texto: 'No: las diagonales se cruzan', error: 'RMT-TRA-2', siFuera: 'Cruzar no cuenta: el cruce no es un punto de la figura.' },
        { id: 'no', texto: 'No: tiene más de dos esquinas', error: 'RMT-TRA-3', siFuera: 'Lo que cuenta son los puntos impares, no las esquinas.' },
      ],
      dibujo: { datos: dibujoGrafo(CASA.n, CASA.a, false), estado: {} },
      revelar: { datos: dibujoGrafo(CASA.n, CASA.a, true, { pie: 'Dos impares: las esquinas de abajo' }), estado: {} },
      coincide: 'Coincide: solo las dos esquinas de abajo son impares; se empieza en una y se termina en la otra.',
    },
    mira: {
      datos: Object.assign(dibujoGrafo(CASA.n, CASA.a, true), {
        nodos: dibujoGrafo(CASA.n, CASA.a, true).nodos.map(n => Object.assign(n, { desde: n.color === 'h' ? 2 : 1 })),
        pie: undefined,
        textos: [{ x: 5, y: 6.35, t: 'el cruce del centro no es punto', desde: 3 }],
      }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Cada paso por un vértice usa dos líneas: una entra y otra sale.', ecuacion: ['entra + sale = par'] },
        { estado: { corte: 2 }, texto: 'Un punto impar solo puede ser el inicio o el final.', ecuacion: [I, ' = 2'] },
        { estado: { corte: 3 }, texto: 'Cruzarse no es pasar por un punto.' },
        { estado: { corte: 3 }, texto: 'Dos impares y figura unida: sale, de un impar al otro.' },
      ],
    },
    regla: {
      texto: 'Una figura unida sale de un trazo si tiene 0 puntos impares (y vuelve al inicio) o 2 (va de uno al otro). Con 4 o más, no sale.',
      ecuacion: [{ llave: [I], nota: 'puntos impares', color: 'c-h' }, ' ∈ {0, 2}'],
      condicion: 'la figura está en una sola pieza y solo cuentan los puntos donde se unen líneas, no los cruces.',
    },
    // Así se resuelve (fase 2): la misma figura al azar de «Ahora tú» (mismos puntos y líneas posibles, mismo analizar),
    // con otra semilla, resuelta paso a paso.
    resuelve: {
      pieza: 'rm-plano',
      generar(s) {
        const r = azar(s + 900), ar = r.barajar(FIG_AT.posibles).slice(0, r.ent(5, 10));
        const A = analizar(FIG_AT.N, ar), usados = Object.values(A.g).filter(x => x > 0);
        const sentido = !A.conexo ? 'La figura viene en partes separadas: para pasar de una a otra habría que saltar. No sale, cuente lo que cuente.'
          : A.impares === 0 ? 'Cero impares: en cada punto, cada línea que entra tiene otra para salir. Se empieza en cualquiera y se vuelve a él.'
          : A.impares === 2 ? 'Dos impares: se empieza en uno y se termina en el otro. Desde un punto par no saldría.'
          : `Con ${A.impares} impares sobrarían puntos sin pareja de líneas, y solo dos pueden ser inicio y final. No sale.`;
        return {
          enunciado: `Esta figura tiene ${ar.length} líneas. ¿Se puede dibujar de un solo trazo, sin repetir ninguna línea?`,
          dibujo: { datos: dibujoGrafo(FIG_AT.N, ar, false), estado: {} },
          pasos: [
            { tipo: 'pide', texto: 'Piden decidir si la figura sale de un trazo sin repetir líneas y, si sale, si vuelve al punto de partida.' },
            { tipo: 'datos', texto: `Tengo ${ar.length} líneas y ${usados.length} puntos. Escribo en cada punto cuántas líneas le llegan.`,
              ecuacion: [usados.join(', ')], dibujo: { datos: dibujoGrafo(FIG_AT.N, ar, true), estado: {} } },
            { tipo: 'regla', texto: 'Cada vez que paso por un punto gasto dos líneas: una para llegar y otra para irme. Un punto impar solo puede ser donde empiezo o donde termino.' },
            { tipo: 'cuentas', texto: `Cuento los puntos con número impar${A.conexo ? '' : ' y reviso si la figura está unida'}.`,
              ecuacion: [I, ` = ${A.impares}`, A.conexo ? ' · figura unida' : ' · figura en partes'] },
            { tipo: 'sentido', texto: sentido },
          ],
          respuesta: VERED[A.veredicto],
        };
      },
    },
    ahoraTu: {
      pieza: 'rm-plano',
      voz: 'Escribe en cada punto cuántas líneas llegan.',
      generar(s) {
        const r = azar(s), N = FIG_AT.N;
        const ar = r.barajar(FIG_AT.posibles).slice(0, r.ent(5, 10));
        const A = analizar(N, ar);
        const correcta = VERED[A.veredicto];
        return {
          pregunta: `Esta figura tiene ${ar.length} líneas. ¿Se puede dibujar de un solo trazo, sin cortarlo ni repetir líneas?`,
          dibujo: { datos: dibujoGrafo(N, ar, false), estado: {} },
          opciones: [
            { id: 'cerrado', texto: VERED.cerrado, correcta: correcta === VERED.cerrado, error: 'RMT-TRA-4', siFuera: 'Volver al inicio pide cero puntos impares. Cuenta las líneas de cada punto.' },
            { id: 'abierto', texto: VERED.abierto, correcta: correcta === VERED.abierto, error: 'RMT-TRA-4', siFuera: 'Esto pide exactamente dos puntos impares en una figura unida.' },
            { id: 'no', texto: VERED.no, correcta: correcta === VERED.no, error: 'RMT-TRA-5', siFuera: 'Con 0 o 2 impares en una figura unida, sí sale.' },
          ].map(o => (o.correcta ? { id: o.id, texto: o.texto, correcta: true } : o)),
          solucion: { texto: `${A.impares} puntos impares${A.conexo ? '' : ' y figura en partes'}: ${correcta.toLowerCase()}.`, dibujo: { datos: dibujoGrafo(N, ar, true), estado: {} } },
        };
      },
    },
  };

  // ---------- Idea 2: recorrido mínimo repitiendo lo menos posible ----------
  // Cambia: qué camino se repite · Permanece: la ventana con su cruz y sus medidas · Progresa: los impares que se
  // vuelven pares · Se reserva: el recorrido que debe volver al inicio · Debe verse: repetir une impares de a dos.
  const VW = 6, VH = 4;
  const ventanaN = (w, h) => {
    const k = 7 / Math.max(w, h * 1.4), x0 = 5.8 - w * k / 2, y0 = 3.1 - h * k / 2;
    const X = u => x0 + u * k, Y = v => y0 + v * k;
    return [
      { id: 'a', x: X(0), y: Y(0) }, { id: 't', x: X(w / 2), y: Y(0) }, { id: 'b', x: X(w), y: Y(0) },
      { id: 'l', x: X(0), y: Y(h / 2) }, { id: 'c', x: X(w / 2), y: Y(h / 2) }, { id: 'r', x: X(w), y: Y(h / 2) },
      { id: 'd', x: X(0), y: Y(h) }, { id: 'u', x: X(w / 2), y: Y(h) }, { id: 'e', x: X(w), y: Y(h) },
    ];
  };
  const VENT_A = [['a', 't'], ['t', 'b'], ['b', 'r'], ['r', 'e'], ['e', 'u'], ['u', 'd'], ['d', 'l'], ['l', 'a'], ['t', 'c'], ['c', 'u'], ['l', 'c'], ['c', 'r']];
  const REPITE = { nada: [], tcu: [['t', 'c'], ['c', 'u']], lcr: [['l', 'c'], ['c', 'r']], tc: [['t', 'c']] };
  const largoRep = (w, h) => ({ nada: 0, tcu: h, lcr: w, tc: h / 2 });
  function ventana(rep, w = VW, h = VH, extra = {}) {
    const N = ventanaN(w, h), ar = VENT_A.concat(REPITE[rep] || []);
    const { g } = analizar(N, ar);
    return {
      ancho: 10, alto: 6,
      nodos: N.filter(n => n.id !== 'a' && n.id !== 'b' && n.id !== 'd' && n.id !== 'e' || true).map(n => ({ id: n.id, x: n.x, y: n.y, r: 11, t: g[n.id] % 2 ? 'I' : '', color: g[n.id] % 2 ? 'h' : undefined })),
      aristas: VENT_A.map(([a, b]) => ({ de: a, a: b })).concat((REPITE[rep] || []).map(([a, b]) => ({ de: a, a: b, color: 'o', grosor: 'variable', curva: 9 }))).concat(extra.aristas || []),
      textos: [{ x: N[1].x, y: N[1].y - 0.62, t: `${f(w)} cm` }, { x: N[3].x - 0.5, y: N[3].y, t: `${f(h)} cm`, ancla: 'end' }],
      pie: extra.pie,
    };
  }
  const minimo = {
    id: 'recorrido-minimo',
    titulo: 'Repetir lo menos posible',
    temas: ['Longitud mínima de un recorrido'],
    pieza: 'rm-plano',
    // Lee (fase 2): el problema del recorrido, qué es repetir un tramo y qué mirar. No dice qué tramos conviene
    // repetir ni cuánto mide el recorrido que vuelve al inicio (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El recorrido del vigilante', texto: 'Un vigilante debe pasar por todas las calles de un parque de Juliaca. Si la figura de las calles no sale de un trazo, alguna calle la camina dos veces. La pregunta: ¿cuánto camina, como mínimo?' },
        { titulo: 'Repetir un tramo', texto: 'Un tramo es la parte de una línea entre dos puntos seguidos. Si se repite, su largo se suma otra vez al recorrido. En el juego, el tramo repetido se dibuja en naranja.' },
        { titulo: 'Los extremos', texto: 'Cada tramo tiene dos extremos, sus dos puntas. Al repetirlo, a cada extremo le llega una línea más: su número de líneas cambia de par a impar, o al revés.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige qué parte de la cruz repetir. Mira cuántos puntos impares (I) quedan y cuánto mide el recorrido cuando ya sale.' },
      ],
    },
    juega: {
      consigna: 'Rectángulo de 6 × 4 cm con cruz: 30 cm de líneas y cuatro puntos impares (I). Elige qué tramo repetir y cuenta los impares.',
      voz: 'Repetir un tramo cambia la paridad de sus dos extremos.',
      controles: [{ id: 'rep', etiqueta: 'Repite', opciones: [{ valor: 'nada', texto: 'Nada' }, { valor: 'tc', texto: 'Medio palo' }, { valor: 'tcu', texto: 'Palo vertical' }, { valor: 'lcr', texto: 'Palo horizontal' }] }],
      dibujo: val => ({ datos: ventana(val.rep), estado: {} }),
      lectura: val => {
        const A = analizar(ventanaN(VW, VH), VENT_A.concat(REPITE[val.rep]));
        return [I, ` = ${A.impares}`, A.impares <= 2 ? ` · recorrido de ${f(30 + largoRep(VW, VH)[val.rep])} cm` : ' · todavía no sale'];
      },
      minimo: 4,
    },
    predice: {
      pregunta: 'Ahora el recorrido debe volver al punto donde empezó. ¿Cuánto mide, como mínimo, el recorrido?',
      opciones: [
        { id: 'abierto', texto: '34 cm', error: 'RMT-TRA-6', siFuera: '34 cm alcanza si se termina en otro punto. Para volver, no puede quedar ningún impar.' },
        { id: 'total', texto: '30 cm', error: 'RME32', siFuera: '30 cm sería sin repetir: con cuatro impares no se puede.' },
        { id: 'c', texto: '40 cm', correcta: true },
        { id: 'doble', texto: '60 cm', error: 'RMT-TRA-7', siFuera: 'Eso repite todo. Basta repetir los dos palos de la cruz.' },
      ],
      dibujo: { datos: ventana('nada'), estado: {} },
      revelar: { datos: ventana('nada', VW, VH, { aristas: [['t', 'c'], ['c', 'u'], ['l', 'c'], ['c', 'r']].map(([a, b]) => ({ de: a, a: b, color: 'o', grosor: 'variable', curva: 9 })), pie: '30 + 4 + 6 = 40 cm' }), estado: {} },
      coincide: 'Coincide: hay que emparejar los cuatro impares, y eso cuesta los dos palos: 4 + 6 cm.',
    },
    mira: {
      datos: ventana('nada', VW, VH, { aristas: [
        { de: 't', a: 'c', color: 'o', grosor: 'variable', curva: 9, desde: 2 }, { de: 'c', a: 'u', color: 'o', grosor: 'variable', curva: 9, desde: 2 },
        { de: 'l', a: 'c', color: 'o', grosor: 'variable', curva: 9, desde: 3 }, { de: 'c', a: 'r', color: 'o', grosor: 'variable', curva: 9, desde: 3 },
      ] }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Los cuatro puntos del medio de cada lado son impares.', ecuacion: [I, ' = 4'] },
        { estado: { corte: 2 }, texto: 'Repetir el palo vertical empareja dos impares: quedan dos.', ecuacion: ['30 + 4 = 34 cm (termina en otro punto)'] },
        { estado: { corte: 3 }, texto: 'Para volver al inicio, se empareja también el otro par.', ecuacion: ['30 + 4 + 6 = 40 cm'] },
      ],
    },
    regla: {
      texto: 'Con más de dos impares, se repiten los caminos más cortos que unen impares de dos en dos. Para terminar en otro punto, pueden quedar dos sin unir.',
      ecuacion: ['mínimo = total + lo repetido'],
      condicion: 'se repiten caminos que existen en la figura y se elige la forma más corta de emparejar los impares.',
    },
    // Así se resuelve (fase 2): el rectángulo con cruz de «Ahora tú», con las mismas cuentas y otra semilla.
    resuelve: {
      pieza: 'rm-plano',
      generar(s) {
        const r = azar(s + 900), w = 2 * r.ent(2, 6), h = 2 * r.ent(2, 5);
        const vuelve = s % 2 === 0, total = 3 * (w + h), corto = Math.min(w, h), largo = Math.max(w, h);
        const rep = vuelve ? w + h : corto, bien = total + rep;
        const naranja = (a, b) => ({ de: a, a: b, color: 'o', grosor: 'variable', curva: 9 });
        const repetidos = vuelve ? [['t', 'c'], ['c', 'u'], ['l', 'c'], ['c', 'r']] : h <= w ? [['t', 'c'], ['c', 'u']] : [['l', 'c'], ['c', 'r']];
        return {
          enunciado: `Un rectángulo de ${f(w)} × ${f(h)} cm tiene una cruz al centro. ¿Cuánto mide el menor recorrido que pasa por todas las líneas${vuelve ? ' y vuelve al inicio' : ''}?`,
          dibujo: { datos: ventana('nada', w, h), estado: {} },
          pasos: [
            { tipo: 'pide', texto: vuelve ? 'Piden el recorrido más corto que pase por todas las líneas y termine donde empezó.' : 'Piden el recorrido más corto que pase por todas las líneas; puede terminar en otro punto.' },
            { tipo: 'datos', texto: `El borde mide 2 · (${f(w)} + ${f(h)}) y la cruz, ${f(w)} + ${f(h)}. Los cuatro puntos medios de los lados reciben tres líneas: son impares.`,
              ecuacion: [`2 · (${f(w)} + ${f(h)}) + ${f(w)} + ${f(h)} = ${f(total)} cm`] },
            { tipo: 'regla', texto: 'Con más de dos impares no sale de un trazo. Repito los tramos más cortos que unan impares de dos en dos, y el recorrido crece en lo repetido.' },
            { tipo: 'cuentas', texto: vuelve ? 'Para volver al inicio no puede quedar ningún impar: repito los dos palos de la cruz.' : `Pueden quedar dos impares: repito solo el palo más corto, de ${f(corto)} cm.`,
              ecuacion: [`${f(total)} + ${vuelve ? `${f(w)} + ${f(h)}` : f(corto)} = ${f(bien)} cm`],
              dibujo: { datos: ventana('nada', w, h, { aristas: repetidos.map(([a, b]) => naranja(a, b)), pie: `${f(total)} + ${f(rep)} = ${f(bien)} cm` }), estado: {} } },
            { tipo: 'sentido', texto: vuelve ? `Sin impares, el recorrido se cierra. Mide más que los ${f(total)} cm de líneas, como debe ser, porque algo se repite.`
              : `Quedan dos impares: se empieza en uno y se termina en el otro. Repetir el palo de ${f(largo)} cm daría ${f(total + largo)} cm, ${corto === largo ? 'lo mismo' : 'más'}.` },
          ],
          respuesta: `${f(bien)} cm`,
        };
      },
    },
    ahoraTu: {
      voz: 'Marca los impares y busca los caminos más cortos que los unen.',
      generar(s) {
        const r = azar(s), w = 2 * r.ent(2, 6), h = 2 * r.ent(2, 5);
        const vuelve = s % 2 === 0, total = 3 * (w + h);
        const bien = total + (vuelve ? w + h : Math.min(w, h));
        return {
          pregunta: `Un rectángulo de ${f(w)} × ${f(h)} cm con una cruz al centro. ¿Cuánto mide el menor recorrido que pasa por todas las líneas${vuelve ? ' y vuelve al inicio' : ''}?`,
          dibujo: { datos: ventana('nada', w, h), estado: {} },
          opciones: opciones(bien, [
            { id: 'total', valor: total, error: 'RME32', siFuera: 'Eso es sin repetir: con cuatro impares no sale.' },
            { id: 'otro', valor: vuelve ? total + Math.min(w, h) : total + w + h, error: 'RMT-TRA-6', siFuera: vuelve ? 'Eso termina en otro punto; para volver no puede quedar impar.' : 'Eso vuelve al inicio; aquí puede terminar en otro punto.' },
            { id: 'largo', valor: total + Math.max(w, h), error: 'RMT-TRA-8', siFuera: 'Se repitió el palo largo; el corto basta.' },
            { id: 'borde', valor: 2 * (w + h), error: 'RMT-TRA-9', siFuera: 'Ese es solo el marco; falta la cruz.' },
          ], n => `${f(n)} cm`),
          solucion: { texto: vuelve ? 'Se repiten los dos palos de la cruz.' : 'Se repite el palo más corto de la cruz.', ecuacion: [`${f(total)} + ${vuelve ? `${f(w)} + ${f(h)}` : f(Math.min(w, h))} = ${f(bien)} cm`] },
        };
      },
    },
  };

  // ---------- Idea 3: perímetro de una escalera y del entrante ----------
  // Cambia: cuántos escalones · Permanece: el ancho y el alto de la figura · Progresa: los lados que se deslizan al
  // borde · Se reserva: el entrante, que sí agrega · Debe verse: los escalones suman lo mismo que dos lados.
  // Escala de la escalera: X(u), Y(v) pasan centímetros de la figura a unidades del plano (las usan las manijas).
  const ESC = (W, H) => { const k = Math.min(7.4 / W, 4.8 / H), x0 = 5.6 - W * k / 2, y0 = 0.6; return { k, x0, y0, X: u => x0 + u * k, Y: v => y0 + v * k }; };
  const escalera = (W, H, n, entrante = 0, extra = {}) => {
    const { X, Y } = ESC(W, H);
    const pts = [[X(0), Y(H)], [X(0), Y(0)]];
    if (entrante) { const a = W * 0.2; pts.push([X(a), Y(0)], [X(a), Y(entrante)], [X(a + W * 0.15), Y(entrante)], [X(a + W * 0.15), Y(0)]); }
    // Escalones que bajan desde (W·0.4, 0) hasta (W, H).
    const x1 = W * 0.4;
    for (let i = 0; i < n; i++) { pts.push([X(x1 + (W - x1) * i / n), Y(H * i / n)], [X(x1 + (W - x1) * (i + 1) / n), Y(H * i / n)]); }
    pts.push([X(W), Y(H)]);
    return {
      ancho: 10, alto: 6.2,
      poligonos: [
        { puntos: [[X(0), Y(0)], [X(W), Y(0)], [X(W), Y(H)], [X(0), Y(H)]], discontinua: true, relleno: 0, grosor: 'cuadricula', desde: extra.marco || 0 },
        { puntos: pts, color: 'i', grosor: 'variable', relleno: 0.12 },
      ],
      textos: [{ x: 5, y: Y(H) + 0.45, t: `${f(W)} cm` }, { x: X(0) - 0.2, y: Y(H / 2), t: `${f(H)} cm`, ancla: 'end' }]
        .concat(entrante ? [{ x: X(W * 0.275), y: Y(entrante) + 0.5, t: `${f(entrante)} cm`, color: 'o' }] : []),
      pie: extra.pie,
    };
  };
  const perimetro = {
    id: 'deslizar-lados',
    titulo: 'Deslizar lados hasta el borde',
    temas: ['Perímetros de figuras poligonales'],
    pieza: 'rm-plano',
    // Lee (fase 2): qué es el perímetro, la figura escalonada y el rectángulo punteado. No dice qué pasa con el
    // entrante (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Cercar un terreno', texto: 'Para cercar un terreno con alambre hay que saber cuánto mide todo su borde. Ese largo es el perímetro: se recorre el contorno completo, sin saltar ni repetir ningún trozo.' },
        { titulo: 'Figuras escalonadas', texto: 'Una figura escalonada tiene lados horizontales y verticales que bajan como gradas. Medir grada por grada cansa, y el examen casi nunca da la medida de cada una.' },
        { titulo: 'El rectángulo punteado', texto: 'La línea punteada del juego es el rectángulo más chico que encierra la figura: mide 10 cm de ancho y 6 cm de alto. Su borde sirve para comparar.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántos escalones hay. Fíjate si el perímetro cambia y compara los trozos horizontales de las gradas con el lado de abajo.' },
      ],
    },
    juega: {
      consigna: 'Una figura de 10 cm de ancho y 6 cm de alto con escalones. Cambia cuántos escalones tiene y mira su perímetro.',
      voz: 'Cada escalón tiene un trozo horizontal y uno vertical.',
      controles: [{ id: 'n', etiqueta: 'Escalones', min: 1, max: 6, paso: 1, inicio: 2, decimales: 0 }],
      dibujo: val => ({ datos: escalera(10, 6, val.n), estado: {} }),
      lectura: val => [P, ` = 2 · (10 + 6) = ${f(32)} cm con ${val.n} ${val.n === 1 ? 'escalón' : 'escalones'}`],
      minimo: 3,
      // Se corre la punta del primer escalón: más cerca de la pared, escalones más chicos y más numerosos.
      arrastres: [{ id: 'primer-escalon', etiqueta: 'punta del primer escalón', color: 'c-i',
        donde: val => { const E = ESC(10, 6); return aFig(escalera(10, 6, val.n), E.X(4 + 6 / val.n), E.Y(0)); },
        mover: (pt, val) => { const E = ESC(10, 6), u = (aUnid(escalera(10, 6, val.n), pt)[0] - E.x0) / E.k; return { n: 6 / Math.max(0.5, u - 4) }; } }],
    },
    predice: {
      pregunta: 'A la misma figura se le corta arriba un entrante de 2 cm de profundidad. ¿Cuánto mide ahora su perímetro?',
      opciones: [
        { id: 'igual', texto: '32 cm', error: 'RMT-TRA-10', siFuera: 'Los escalones se deslizan al borde, pero las paredes del entrante no: quedan adentro.' },
        { id: 'menos', texto: '28 cm', error: 'RMT-TRA-11', siFuera: 'Quitar área no quita borde: el entrante agrega dos paredes.' },
        { id: 'c', texto: '36 cm', correcta: true },
        { id: 'uno', texto: '34 cm', error: 'RMT-TRA-12', siFuera: 'El entrante tiene dos paredes de 2 cm, no una.' },
      ],
      dibujo: { datos: escalera(10, 6, 3, 2), estado: {} },
      revelar: { datos: escalera(10, 6, 3, 2, { pie: '32 + 2 + 2 = 36 cm' }), estado: {} },
      coincide: 'Coincide: el contorno exterior da 32 cm y las dos paredes del entrante suman 4 cm.',
    },
    mira: {
      datos: Object.assign(escalera(10, 6, 3, 2, { marco: 1 }), {}),
      pasos: [
        { estado: { corte: 0 }, texto: 'Los trozos horizontales de los escalones suman lo que el lado de abajo.' },
        { estado: { corte: 1 }, texto: 'Los verticales suman lo que el lado izquierdo: el contorno es el del rectángulo.', ecuacion: [P, ' = 2 · (10 + 6) = 32 cm'] },
        { estado: { corte: 1 }, texto: 'Las dos paredes del entrante no tienen pareja en el borde: se suman.', ecuacion: [P, ' = 32 + 2 · 2 = 36 cm'] },
      ],
    },
    regla: {
      texto: 'Si los lados se pueden deslizar hasta el borde del rectángulo que la encierra, el perímetro es el del rectángulo. Cada entrante agrega dos veces su profundidad.',
      ecuacion: [P, ' = ', { llave: ['2 · (ancho + alto)'], nota: 'el rectángulo', color: 'c-i' }, ' + ', { llave: ['2 · entrantes'], nota: 'paredes de adentro', color: 'c-o' }],
      condicion: 'todos los lados son horizontales o verticales y los escalones van siempre en el mismo sentido.',
    },
    // Así se resuelve (fase 2): la escalera de «Ahora tú» (mismos rangos, misma cuenta), con otra semilla.
    resuelve: {
      pieza: 'rm-plano',
      generar(s) {
        const r = azar(s + 900), W = r.ent(6, 14), H = r.ent(4, 9), n = r.ent(2, 5), e = s % 3 ? r.ent(1, Math.max(1, H - 3)) : 0;
        const bien = 2 * (W + H) + 2 * e;
        return {
          enunciado: `La figura escalonada mide ${f(W)} cm de ancho y ${f(H)} cm de alto${e ? `, con un entrante de ${f(e)} cm de profundidad` : ''}. ¿Cuál es su perímetro?`,
          dibujo: { datos: escalera(W, H, n, e), estado: {} },
          pasos: [
            { tipo: 'pide', texto: 'Piden el perímetro: el largo de todo el borde de la figura.' },
            { tipo: 'datos', texto: `Ancho ${f(W)} cm, alto ${f(H)} cm y ${n} escalones${e ? `; además, un entrante de ${f(e)} cm de fondo` : ''}. No conozco cada grada, y no hace falta.` },
            { tipo: 'regla', texto: 'Los trozos de las gradas se pueden correr hasta el borde del rectángulo punteado. Lo que no tiene pareja en ese borde se suma aparte.' },
            { tipo: 'cuentas', texto: e ? 'El borde del rectángulo, más las dos paredes del entrante, que quedan adentro.' : 'Las gradas llenan justo el borde del rectángulo: no sobra nada.',
              ecuacion: [P, ` = 2 · (${f(W)} + ${f(H)})${e ? ` + 2 · ${f(e)}` : ''} = ${f(bien)} cm`],
              dibujo: { datos: escalera(W, H, n, e, { pie: `${P.t} = ${f(bien)} cm` }), estado: {} } },
            { tipo: 'sentido', texto: `Los trozos horizontales suman ${f(W)} y los verticales ${f(H)}, con ${n} gradas o con las que sean.${e ? ' El entrante quita área, pero agrega borde.' : ' El resultado no depende del número de escalones.'}` },
          ],
          respuesta: [P, ` = ${f(bien)} cm`],
        };
      },
    },
    ahoraTu: {
      pieza: 'rm-plano',
      voz: 'Desliza cada lado hasta el borde y busca lo que no tiene pareja.',
      generar(s) {
        const r = azar(s), W = r.ent(6, 14), H = r.ent(4, 9), n = r.ent(2, 5), e = s % 3 ? r.ent(1, Math.max(1, H - 3)) : 0;
        const bien = 2 * (W + H) + 2 * e;
        return {
          pregunta: `La figura mide ${f(W)} cm de ancho y ${f(H)} cm de alto${e ? `, con un entrante de ${f(e)} cm de profundidad` : ''}. ¿Cuál es su perímetro?`,
          dibujo: { datos: escalera(W, H, n, e), estado: {} },
          opciones: opciones(bien, [
            { id: 'sin-e', valor: 2 * (W + H), error: 'RMT-TRA-10', siFuera: 'Ese es el borde exterior; faltan las paredes del entrante.' },
            { id: 'una-e', valor: 2 * (W + H) + e, error: 'RMT-TRA-12', siFuera: 'El entrante tiene dos paredes.' },
            { id: 'mitad', valor: W + H, error: 'RMT-TRA-13', siFuera: 'Eso es la mitad del contorno.' },
            { id: 'area', valor: W * H, error: 'RMT-TRA-14', siFuera: 'Eso es el área del rectángulo, no su borde.' },
          ], v => `${f(v)} cm`),
          solucion: { texto: e ? 'El contorno del rectángulo más las dos paredes del entrante.' : 'Los escalones se deslizan al borde del rectángulo.', ecuacion: [P, ` = 2 · (${f(W)} + ${f(H)})${e ? ` + 2 · ${f(e)}` : ''} = ${f(bien)} cm`] },
        };
      },
    },
  };

  // ---------- Idea 4: perímetros con semicircunferencias ----------
  // Cambia: cuántos semicírculos chicos · Permanece: el diámetro grande · Progresa: los arcos chicos que se suman ·
  // Se reserva: la figura cerrada con arcos arriba y abajo · Debe verse: la suma de arcos chicos no cambia.
  const D0 = 12;
  const arco = (cx, cy, rad, arriba, n = 24) => Array.from({ length: n + 1 }, (_, k) => {
    const t = Math.PI * k / n;
    return [cx - rad * Math.cos(t), cy + (arriba ? -1 : 1) * rad * Math.sin(t)];
  });
  function semis(n, D = D0, conGrande = false, extra = {}) {
    const k = 8 / D, x0 = 1, y0 = 3.2, R = D * k / 2;
    const pol = [];
    if (conGrande) pol.push({ puntos: arco(x0 + R, y0, R, true), abierto: true, color: 'o', grosor: 'variable', desde: extra.grande || 0 });
    for (let i = 0; i < n; i++) { const r0 = R / n; pol.push({ puntos: arco(x0 + r0 * (2 * i + 1), y0, r0, false), abierto: true, color: 'i', grosor: 'variable', desde: extra.chicos || 0 }); }
    return {
      ancho: 10, alto: 6.2,
      poligonos: pol,
      lineas: conGrande ? [] : [{ de: [x0, y0], a: [x0 + 2 * R, y0], grosor: 'cuadricula', rotulo: `${f(D)} cm`, en: [5, y0 - 0.35] }],
      pie: extra.pie,
    };
  }
  const circular = {
    id: 'arcos-que-suman',
    titulo: 'Los arcos chicos suman igual',
    temas: ['Perímetros de figuras circulares'],
    pieza: 'rm-plano',
    // Lee (fase 2): bordes curvos, la semicircunferencia con otro diámetro y dejar π escrito. No dice cuánto suman
    // los arcos chicos (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Bordes curvos', texto: 'Muchas puertas de las iglesias de Puno terminan arriba en medio círculo. Para medir un borde curvo no sirve la regla: se usa el número π, que vale cerca de 3,14.' },
        { titulo: 'Media circunferencia', texto: 'Una circunferencia mide π por su diámetro. Una semicircunferencia es la mitad: π por el diámetro, entre dos. Con 10 cm de diámetro mide 5π cm.',
          ecuacion: [{ frac: ['π · D', '2'] }] },
        { titulo: 'Dejar π escrito', texto: 'En el examen el borde suele quedar con π: se escribe 5π cm en lugar de 15,7 cm. Así se comparan largos sin cuentas con decimales.' },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego, semicírculos iguales se apoyan en un segmento de 12 cm. Al poner más, cada uno se achica: mira qué pasa con la suma de sus arcos.' },
      ],
    },
    juega: {
      consigna: 'Sobre un segmento de 12 cm se apoyan semicírculos iguales. Cambia cuántos son y mira la suma de sus arcos.',
      voz: 'Más semicírculos son más chicos. ¿Qué pasa con la suma?',
      controles: [{ id: 'n', etiqueta: 'Semicírculos', min: 1, max: 6, paso: 1, inicio: 1, decimales: 0 }],
      dibujo: val => ({ datos: semis(val.n), estado: {} }),
      lectura: val => [`${val.n} × π · ${f(D0 / val.n)} / 2 = ${f(D0 / 2)}π cm`],
      minimo: 3,
      // Se corre el fin del primer semicírculo por el segmento: más corto, caben más.
      arrastres: [{ id: 'fin-primer-arco', etiqueta: 'fin del primer semicírculo', color: 'c-i',
        donde: val => aFig(semis(val.n), 1 + 8 / val.n, 3.2),
        mover: (pt, val) => ({ n: 8 / Math.max(0.5, aUnid(semis(val.n), pt)[0] - 1) }) }],
    },
    predice: {
      pregunta: 'Arriba del mismo segmento va un semicírculo de 12 cm de diámetro, y abajo, tres semicírculos de 4 cm. ¿Cuál es el perímetro de la figura?',
      opciones: [
        { id: 'c', texto: '12π cm', correcta: true },
        { id: 'solo', texto: '6π cm', error: 'RME43', siFuera: '6π es solo el arco de arriba; los de abajo también son borde.' },
        { id: 'diam', texto: '12π + 12 cm', error: 'RMT-TRA-15', siFuera: 'El segmento de 12 cm queda adentro: no es borde.' },
        { id: 'tres', texto: '6π + 2π cm', error: 'RMT-TRA-16', siFuera: '2π es un solo arco chico; son tres.' },
      ],
      dibujo: { datos: semis(3, D0, true), estado: {} },
      revelar: { datos: semis(3, D0, true, { pie: '6π + 3 · 2π = 12π cm' }), estado: {} },
      coincide: 'Coincide: arriba 6π y abajo también 6π, sin importar cuántos arcos sean.',
    },
    mira: {
      datos: semis(3, D0, true, { grande: 1, chicos: 2 }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Media circunferencia de 12 cm de diámetro.', ecuacion: [{ frac: ['π · 12', '2'] }, ' = 6π cm'] },
        { estado: { corte: 2 }, texto: 'Tres semicircunferencias de 4 cm: el diámetro se reparte, la suma no cambia.', ecuacion: ['3 · ', { frac: ['π · 4', '2'] }, ' = 6π cm'] },
        { estado: { corte: 2 }, texto: 'El borde son los dos tramos curvos.', ecuacion: [P, ' = 6π + 6π = 12π cm'] },
      ],
    },
    regla: {
      texto: 'Una semicircunferencia mide π por el diámetro entre dos. Si varios semicírculos se reparten un mismo diámetro, sus arcos suman lo mismo que el semicírculo grande.',
      ecuacion: [{ llave: [{ frac: ['π · D', '2'] }], nota: 'arco grande', color: 'c-o' }, ' = ', { llave: [{ frac: [['π · ', { sub: ['d', '1'] }], '2'] }, ' + … + ', { frac: [['π · ', { sub: ['d', 'n'] }], '2'] }], nota: 'arcos chicos', color: 'c-i' }],
      condicion: 'los diámetros chicos están sobre el diámetro grande y lo cubren sin sobrar ni faltar.',
    },
    // Así se resuelve (fase 2): la figura de arcos de «Ahora tú» (mismos rangos, misma cuenta), con otra semilla.
    resuelve: {
      pieza: 'rm-plano',
      generar(s) {
        const r = azar(s + 900), n = r.ent(2, 5), D = 2 * n * r.ent(1, 3), d = D / n;
        return {
          enunciado: `Arriba de un segmento de ${f(D)} cm va un semicírculo con ese diámetro; abajo, ${n} semicírculos iguales. ¿Cuál es el perímetro de la figura?`,
          dibujo: { datos: semis(n, D, true), estado: {} },
          pasos: [
            { tipo: 'pide', texto: 'Piden el perímetro: el largo del borde. El segmento queda adentro de la figura, así que no cuenta.' },
            { tipo: 'datos', texto: `Arriba hay un arco de ${f(D)} cm de diámetro. Abajo, ${n} arcos que se reparten ese segmento: cada uno de ${f(d)} cm.`, ecuacion: [`${f(D)} ÷ ${n} = ${f(d)} cm`] },
            { tipo: 'regla', texto: 'El borde de medio círculo mide π por su diámetro, entre dos. Lo calculo arriba y abajo por separado, y después sumo.' },
            { tipo: 'cuentas', texto: `Arriba, un arco grande. Abajo, ${n} arcos chicos iguales.`,
              ecuacion: [{ frac: [`π · ${f(D)}`, '2'] }, ` = ${f(D / 2)}π   ·   ${n} · `, { frac: [`π · ${f(d)}`, '2'] }, ` = ${f(D / 2)}π   →   `, P, ` = ${f(D)}π cm`],
              dibujo: { datos: semis(n, D, true, { pie: `${f(D / 2)}π + ${f(D / 2)}π = ${f(D)}π cm` }), estado: {} } },
            { tipo: 'sentido', texto: `Con π ≈ 3,14, el borde mide unos ${f(D * Math.PI, 1)} cm: más que dos segmentos rectos de ${f(D)} cm. Lo curvo siempre es más largo.` },
          ],
          respuesta: [P, ` = ${f(D)}π cm`],
        };
      },
    },
    ahoraTu: {
      pieza: 'rm-plano',
      voz: 'Separa lo curvo de lo recto y suma solo el borde.',
      generar(s) {
        const r = azar(s), n = r.ent(2, 5), D = 2 * n * r.ent(1, 3);
        const bien = D;   // en múltiplos de π
        return {
          pregunta: `Arriba de un segmento de ${f(D)} cm va un semicírculo con ese diámetro; abajo, ${n} semicírculos iguales. ¿Cuál es el perímetro de la figura?`,
          dibujo: { datos: semis(n, D, true), estado: {} },
          opciones: opciones(bien, [
            { id: 'solo', valor: D / 2, error: 'RME43', siFuera: 'Ese es solo un tramo curvo; el de abajo también es borde.' },
            { id: 'n', valor: D / 2 + D / (2 * n), error: 'RMT-TRA-16', siFuera: 'Contaste un solo arco chico.' },
            { id: 'doble', valor: 2 * D, error: 'RMT-TRA-17', siFuera: 'Usaste el diámetro como radio.' },
            { id: 'cuarto', valor: D / 4 + D / 2, error: 'RMT-TRA-18', siFuera: 'Los arcos chicos suman lo mismo que el grande.' },
          ], v => `${f(v)}π cm`),
          solucion: { texto: 'Arriba y abajo hay el mismo largo curvo.', ecuacion: [`${f(D / 2)}π + ${f(D / 2)}π = ${f(D)}π cm`] },
        };
      },
    },
  };

  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa «La hormiga en las aristas» (Mesa 8, 22 dic 2026; docs/3d.md): un cuerpo macizo, sus aristas y una hormiga. Los
  // vértices de atrás y las aristas que faltan solo se ven al girar. El recorrido, lo que falta y lo que se repite salen de
  // nucleo/trazos3d.js, lo mismo que dibuja la pieza rm-trazo-3d. Los textos no dicen la regla (Predice de la idea 1).
  const r3 = v => trazos3d().recorrido(v.caso, v.desde, v.modo);
  const completaSin = v => v.modo === 'sin' && r3(v).faltan === 0;
  const mesaHormiga = {
    id: 'hormiga-3d', titulo: 'La hormiga en las aristas', pieza: 'rm-trazo-3d',
    consigna: 'Cada vértice dice cuántas aristas le llegan. Elige dónde empieza la hormiga y gira la figura.',
    controles: [
      { id: 'caso', etiqueta: 'Figura', inicio: 'dado', opciones: [{ valor: 'dado', texto: 'Dado' }, { valor: 'carpa', texto: 'Carpa' }, { valor: 'piramide', texto: 'Pirámide' }, { valor: 'farol', texto: 'Farol' }, { valor: 'adorno', texto: 'Adorno' }] },
      { id: 'desde', etiqueta: 'Empieza en (termina en cualquiera)', inicio: 'A', opciones: ['A', 'B', 'C', 'D', 'E'].map(x => ({ valor: x, texto: x })) },
      { id: 'modo', etiqueta: 'Repite aristas', inicio: 'sin', opciones: [{ valor: 'sin', texto: 'No' }, { valor: 'con', texto: 'Sí' }] },
      { id: 't', etiqueta: 'Avance', min: 0, max: 100, paso: 0.5, inicio: 0, unidad: '%', decimales: 0, auto: { velocidad: 5, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: trazos3d().escena({ caso: v.caso, desde: v.desde, modo: v.modo, avance: v.t / 100 }), estado: {} }),
    lectura: v => {
      const r = r3(v);
      if (completaSin(v)) return ['Sin repetir, recorre ', { v: 'c-i', t: `las ${r.total}` }, ' aristas'];
      return v.modo === 'sin' ? ['Sin repetir, recorre ', { v: 'c-i', t: String(r.usadas) }, ` de ${r.total} aristas como máximo`]
        : !r.repetidas ? [`Recorre las ${r.total} aristas sin repetir `, { v: 'c-o', t: 'ninguna' }]
        : [`Recorre las ${r.total} aristas y repite `, { v: 'c-o', t: String(r.repetidas) }, ' como mínimo'];
    },
    invitaciones: [
      { texto: 'En el farol, busca dónde empezar para recorrer las 9 aristas sin repetir.', logrado: v => v.caso === 'farol' && completaSin(v),
        bien: 'Solo se logra desde D o desde E. Compara sus números con los demás.',
        pista: 'Prueba también los vértices de arriba y de abajo.' },
      // Pide la comparación de verdad: el caso desde la punta queda guardado, y recién entonces vale el de la base. Así no
      // se cumple solo al venir del farol con D o E ya elegido.
      { texto: 'Guarda la pirámide desde la punta A, repitiendo aristas. Después logra que repita una sola.',
        logrado: (v, g) => v.caso === 'piramide' && v.modo === 'con' && r3(v).repetidas === 1 && g.some(x => x.caso === 'piramide' && x.modo === 'con' && x.desde === 'A'),
        bien: 'Desde la punta A repite dos; desde la base, una. La partida cambia el recorrido.',
        pista: 'Guarda el caso que empieza en A. Después empieza en un vértice de la base.' },
      { texto: 'Haz que la hormiga recorra entera una figura y repita dos aristas.', logrado: v => v.modo === 'con' && r3(v).repetidas === 2,
        bien: 'Gira la figura y busca en naranja las dos aristas repetidas.',
        pista: 'Deja que repita aristas y prueba la carpa.' },
      { texto: 'Guarda dos figuras de 12 aristas: solo una se recorre completa sin repetir.',
        logrado: (v, g) => g.some(x => x.modo === 'sin' && r3(x).total === 12 && r3(x).faltan === 0) && g.some(x => x.modo === 'sin' && r3(x).total === 12 && r3(x).faltan > 0),
        bien: 'Ambas tienen 12 aristas. Cambia cuántas llegan a cada vértice.',
        pista: 'Cuenta las aristas del dado y las del adorno.' },
      { texto: 'Guarda una misma figura con dos partidas y distinto número de aristas repetidas.',
        logrado: (v, g) => g.some(x => g.some(y => x.caso === y.caso && x.modo === 'con' && y.modo === 'con' && r3(x).repetidas !== r3(y).repetidas)),
        bien: 'En esas figuras, los vértices no tienen todos el mismo número.',
        pista: 'Busca una figura con vértices de números distintos.' },
    ],
  };

  // Mesa 1: la casa con dos líneas sueltas cuyas puntas se llevan a cualquier punto. Cada punta cambia la paridad de
  // dos puntos; casos raros: una línea repetida, o dos líneas que dejan 0 impares.
  const NOMBRES = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' };
  const OPS_P = CASA.n.map(n => ({ valor: n.id, texto: NOMBRES[n.id] }));
  const extras = val => [[val.a1, val.b1], [val.a2, val.b2]].filter(([a, b]) => a !== b);
  const datosSueltas = val => {
    const A = analizar(CASA.n, CASA.a.concat(extras(val))), base = dibujoGrafo(CASA.n, CASA.a, true);
    base.nodos = CASA.n.map(n => ({ id: n.id, x: n.x, y: n.y, r: 13, t: String(A.g[n.id]), color: A.g[n.id] % 2 ? 'h' : 'd', etiqueta: NOMBRES[n.id], lado: n.id === 'e' ? 'arriba' : n.x < 5 ? 'izq' : 'der' }));
    base.aristas = base.aristas.concat(extras(val).map(([a, b], k) => ({ de: a, a: b, color: 'o', grosor: 'variable', curva: 14 + 10 * k })));
    base.pie = `Impares: ${A.impares} · ${VERED[A.veredicto]}`;
    return base;
  };
  const posNodo = id => CASA.n.find(n => n.id === id);
  const analizarSueltas = val => analizar(CASA.n, CASA.a.concat(extras(val)));
  // El máximo de vértices impares que permiten las dos líneas sueltas, buscado entre todas las puntas posibles.
  const MAX_IMPARES = (() => { const ids = CASA.n.map(n => n.id); let m = 0;
    for (const a1 of ids) for (const b1 of ids) for (const a2 of ids) for (const b2 of ids) m = Math.max(m, analizarSueltas({ a1, b1, a2, b2 }).impares);
    return m; })();
  // La manija va un poco hacia adentro del punto, en dirección a la otra punta, para no tapar el número.
  const manijaPunta = (k, ctl, otra) => ({ id: `punta-${ctl}`, etiqueta: `punta ${k} de la línea suelta`, color: 'c-o',
    donde: val => { const p = posNodo(val[ctl]), q = posNodo(val[otra]), dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, s = val[ctl] === val[otra] ? 0 : 0.75;
      return aFig(datosSueltas(val), p.x + dx / L * s + (s ? 0 : 0.6), p.y + dy / L * s); },
    mover: (pt, val) => {
      const [x, y] = aUnid(datosSueltas(val), pt);
      let mejor = val[ctl], dmin = Infinity;
      for (const n of CASA.n) {
        const prueba = Object.assign({}, val, { [ctl]: n.id }), p = aUnid(datosSueltas(val), manijaPunta(k, ctl, otra).donde(prueba)), dd = Math.hypot(p[0] - x, p[1] - y) - (n.id === val[ctl] ? 1e-6 : 0);
        if (dd < dmin) { dmin = dd; mejor = n.id; }
      }
      return { [ctl]: mejor };
    } });
  const mesaSueltas = {
    id: 'lineas-sueltas', titulo: 'Dos líneas sueltas', pieza: 'rm-plano',
    consigna: 'A la casa se le agregan dos líneas naranjas. Lleva sus puntas a otros puntos y mira cómo cambian los impares.',
    controles: [
      { id: 'a1', etiqueta: 'Línea 1 desde', opciones: OPS_P, inicio: 'd' }, { id: 'b1', etiqueta: 'Línea 1 hasta', opciones: OPS_P, inicio: 'e' },
      { id: 'a2', etiqueta: 'Línea 2 desde', opciones: OPS_P, inicio: 'a' }, { id: 'b2', etiqueta: 'Línea 2 hasta', opciones: OPS_P, inicio: 'a' },
    ],
    dibujo: val => ({ datos: datosSueltas(val), estado: {} }),
    lectura: val => { const A = analizar(CASA.n, CASA.a.concat(extras(val))); return [I, ` = ${A.impares}`, '   ·   ', VERED[A.veredicto]]; },
    // Retos: todos usan analizar(), el mismo que escribe el número de cada vértice y el pie.
    invitaciones: [
      { texto: 'Mueve las puntas hasta que la casa salga de un trazo y vuelva al inicio.',
        logrado: val => analizarSueltas(val).veredicto === 'cerrado',
        bien: 'Cero vértices impares: cada vez que entras a un punto, puedes salir.' },
      { texto: 'Consigue la mayor cantidad posible de vértices impares.',
        logrado: val => analizarSueltas(val).impares === MAX_IMPARES,
        bien: 'Siempre salen en número par: cada línea suma 1 a dos vértices a la vez.' },
      { texto: 'Con una línea, repite un lado que ya existe y deja cero impares.',
        logrado: val => analizarSueltas(val).impares === 0 && extras(val).some(([a, b]) => CASA.a.some(([x, y]) => (x === a && y === b) || (x === b && y === a))),
        bien: 'Repetir un tramo cambia la paridad de sus dos extremos. Así se arma el recorrido mínimo.' },
      { texto: 'Guarda dos casos que cambien en una sola punta y tengan distinto veredicto.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => ['a1', 'b1', 'a2', 'b2'].filter(k => x[k] !== y[k]).length === 1
          && analizarSueltas(x).veredicto !== analizarSueltas(y).veredicto)),
        bien: 'Mover una punta cambia la paridad de dos vértices: el de antes y el nuevo.' },
    ],
    arrastres: [manijaPunta(1, 'a1', 'b1'), manijaPunta(2, 'b1', 'a1'), manijaPunta(3, 'a2', 'b2'), manijaPunta(4, 'b2', 'a2')],
  };
  // Mesa 2: la escalera con entrante; se mueven la punta del primer escalón y el fondo del entrante.
  // Largo de una poligonal cerrada del dibujo, pasado a centímetros con la escala de la figura de 10 × 6 cm.
  const largoCm = pts => pts.reduce((s, q, i) => { const w = pts[(i + 1) % pts.length]; return s + Math.hypot(w[0] - q[0], w[1] - q[1]); }, 0) / ESC(10, 6).k;
  const perimEnt = val => largoCm(datosEnt(val).poligonos[1].puntos);
  const datosEnt = val => escalera(10, 6, val.n, val.e, { pie: `${val.n} ${val.n === 1 ? 'escalón' : 'escalones'} · entrante de ${f(val.e)} cm` });
  const mesaEntrante = {
    id: 'escalera-con-entrante', titulo: 'Escalera con entrante', pieza: 'rm-plano',
    consigna: 'Una figura de 10 × 6 cm. Corre la punta del primer escalón y hunde el entrante. ¿Cuál de los dos cambia el perímetro?',
    controles: [
      { id: 'n', etiqueta: 'Escalones', min: 1, max: 6, paso: 1, inicio: 3, decimales: 0, color: 'c-i' },
      { id: 'e', etiqueta: 'Entrante', min: 0, max: 4, paso: 1, inicio: 2, unidad: 'cm', decimales: 0, color: 'c-o' },
    ],
    dibujo: val => ({ datos: datosEnt(val), estado: {} }),
    lectura: val => [P, ` = 32 + 2 · ${f(val.e)} = ${f(32 + 2 * val.e)} cm`],
    // Retos: el perímetro se mide sobre el mismo contorno que se dibuja (largo de la poligonal, en cm).
    invitaciones: [
      { texto: 'Consigue el mayor perímetro posible.',
        logrado: val => Math.abs(perimEnt(val) - MAX_PERIM) < 1e-9,
        bien: 'Lo hizo el entrante, no los escalones. ¿Probaste con un solo escalón?' },
      { texto: 'Haz que el perímetro mida exactamente 34 cm.',
        logrado: val => Math.abs(perimEnt(val) - 34) < 1e-9,
        bien: 'Las dos paredes del entrante suman 2 cm: 1 cm de fondo cada una.' },
      { texto: 'Iguala el perímetro al del rectángulo punteado que encierra la figura.',
        logrado: val => Math.abs(perimEnt(val) - largoCm(datosEnt(val).poligonos[0].puntos)) < 1e-9,
        bien: 'Sin entrante, cada lado se desliza al borde: el contorno es el del rectángulo.' },
      { texto: 'Guarda dos casos con distinto número de escalones y el mismo perímetro.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => x.n !== y.n && Math.abs(perimEnt(x) - perimEnt(y)) < 1e-9)),
        bien: 'Los escalones no cambian el borde. Solo el entrante agrega.' },
    ],
    arrastres: [
      { id: 'primer-escalon', etiqueta: 'punta del primer escalón', color: 'c-i',
        donde: val => { const E = ESC(10, 6); return aFig(datosEnt(val), E.X(4 + 6 / val.n), E.Y(0)); },
        mover: (pt, val) => { const E = ESC(10, 6), u = (aUnid(datosEnt(val), pt)[0] - E.x0) / E.k; return { n: 6 / Math.max(0.5, u - 4) }; } },
      { id: 'fondo-entrante', etiqueta: 'fondo del entrante', color: 'c-o',
        donde: val => { const E = ESC(10, 6); return aFig(datosEnt(val), E.X(2.75), E.Y(val.e)); },
        mover: (pt, val) => { const E = ESC(10, 6); return { e: (aUnid(datosEnt(val), pt)[1] - E.y0) / E.k }; } },
    ],
  };
  const MAX_PERIM = Math.max(...[1, 2, 3, 4, 5, 6].flatMap(n => [0, 1, 2, 3, 4].map(e => perimEnt({ n, e }))));
  // Mesa 3: arcos arriba y abajo del mismo segmento, cada lado con su número de semicírculos. El borde no cambia.
  function arcos2(nA, nB) {
    const R = 4, x0 = 1, y0 = 3.2, pol = [];
    for (let i = 0; i < nA; i++) { const r0 = R / nA; pol.push({ puntos: arco(x0 + r0 * (2 * i + 1), y0, r0, true), abierto: true, color: 'o', grosor: 'variable' }); }
    for (let i = 0; i < nB; i++) { const r0 = R / nB; pol.push({ puntos: arco(x0 + r0 * (2 * i + 1), y0, r0, false), abierto: true, color: 'i', grosor: 'variable' }); }
    return { ancho: 10, alto: 6.4, poligonos: pol, lineas: [{ de: [x0, y0], a: [x0 + 2 * R, y0], grosor: 'cuadricula', discontinua: true }], pie: `Arriba ${nA}, abajo ${nB}: borde de ${f(D0)}π cm` };
  }
  const datosArcos = val => arcos2(val.na, val.nb);
  const MAX_ARCOS = 6;
  // Largo de todos los arcos dibujados (poligonales abiertas), en unidades del plano.
  const bordeArcos = val => datosArcos(val).poligonos.reduce((s, pg) => s + pg.puntos.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - pg.puntos[i][0], q[1] - pg.puntos[i][1]), 0), 0);
  const mesaArcos = {
    id: 'arcos-arriba-y-abajo', titulo: 'Arcos arriba y abajo', pieza: 'rm-plano',
    consigna: 'Sobre un segmento de 12 cm hay arcos arriba y abajo. Cambia cuántos hay en cada lado y compara el borde.',
    controles: [
      { id: 'na', etiqueta: 'Arriba', min: 1, max: MAX_ARCOS, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
      { id: 'nb', etiqueta: 'Abajo', min: 1, max: MAX_ARCOS, paso: 1, inicio: 3, decimales: 0, color: 'c-i' },
    ],
    dibujo: val => ({ datos: datosArcos(val), estado: {} }),
    lectura: val => [`Arriba ${val.na}, abajo ${val.nb}: `, P, ` = 6π + 6π = 12π cm`],
    // Retos: el borde se mide sumando el largo de los arcos dibujados (los mismos polígonos de la figura).
    invitaciones: [
      { texto: 'Pon el doble de arcos arriba que abajo.',
        logrado: val => val.na === 2 * val.nb,
        bien: 'Doble de arcos, de la mitad de tamaño: cada lado sigue sumando lo mismo.' },
      { texto: 'Llena el segmento con la mayor cantidad de arcos, arriba y abajo.',
        logrado: val => val.na === MAX_ARCOS && val.nb === MAX_ARCOS,
        bien: 'Arcos muy chicos, y el borde igual. ¿Y si fueran cien?' },
      { texto: 'Guarda dos casos con muy distinta cantidad de arcos y compara sus bordes.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => Math.abs((x.na + x.nb) - (y.na + y.nb)) >= 4
          && Math.abs(bordeArcos(x) - bordeArcos(y)) < 1e-6)),
        bien: 'Mismo borde con pocos o muchos arcos: el diámetro se reparte, la suma no cambia.' },
    ],
    arrastres: [
      { id: 'fin-arco-arriba', etiqueta: 'fin del primer arco de arriba', color: 'c-o',
        donde: val => aFig(datosArcos(val), 1 + 8 / val.na, 3.2 - 0.25),
        mover: (pt, val) => ({ na: 8 / Math.max(0.5, aUnid(datosArcos(val), pt)[0] - 1) }) },
      { id: 'fin-arco-abajo', etiqueta: 'fin del primer arco de abajo', color: 'c-i',
        donde: val => aFig(datosArcos(val), 1 + 8 / val.nb, 3.2 + 0.25),
        mover: (pt, val) => ({ nb: 8 / Math.max(0.5, aUnid(datosArcos(val), pt)[0] - 1) }) },
    ],
  };

  return {
    unidad: 'razonamiento-matematico.trazos-y-perimetros',
    version: '0.2.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-plano.js', '/nucleo/trazos3d.js', '/nucleo/kit/piezas/rm-trazo-3d.js'],
    // Glosario (docs/teoria.md, 4d): las palabras que esta unidad estrena en el curso.
    glosario: [
      { termino: 'vértice', def: 'Punto de una figura donde terminan o se juntan sus líneas.',
        ejemplo: 'Un cuadrado tiene 4: uno en cada esquina.', ver: ['vértice impar'] },
      { termino: 'vértice impar', def: 'Punto al que llega un número impar de líneas. Solo puede ser el inicio o el final del trazo.',
        formas: ['vértices impares', 'vértice impar', 'puntos impares', 'punto impar'],
        ejemplo: 'Llegan 3 líneas: una entra, otra sale y la tercera queda sin pareja.', ver: ['paridad', 'un solo trazo'] },
      { termino: 'extremo', def: 'Cada una de las dos puntas de un tramo o de una fila: ahí empieza o termina.',
        ejemplo: 'El palo vertical de la cruz tiene dos: arriba y abajo.' },
      { termino: 'paridad', def: 'Si un número es par o impar.',
        ejemplo: 'Repetir un tramo suma 1 línea a cada extremo y cambia su paridad.', ver: ['vértice impar'] },
      { termino: 'un solo trazo', def: 'Dibujo hecho de corrido, sin cortar la línea y sin pasar dos veces por el mismo tramo.',
        formas: ['un solo trazo', 'un trazo'], ejemplo: 'Un cuadrado sale así: sus 4 vértices tienen 2 líneas, ninguno es impar.', ver: ['vértice impar', 'recorrido euleriano'] },
      { termino: 'figura unida', def: 'Figura de una sola pieza: desde cualquier punto se llega a otro siguiendo sus líneas.',
        formas: ['figura unida', 'figuras unidas'], ejemplo: 'Dos triángulos separados no lo son, aunque cada uno tenga 0 impares.' },
      { termino: 'recorrido euleriano', def: 'Camino que pasa exactamente una vez por cada línea de una figura.',
        formas: ['recorrido euleriano', 'recorridos eulerianos'], ver: ['un solo trazo', 'vértice impar'] },
      { termino: 'perímetro', simbolo: 'P', medida: 'cm', def: 'Largo total del borde de una figura: lo que mide un cordel que la rodea justo.',
        ejemplo: 'Rectángulo de 10 × 6 cm: P = 2 · (10 + 6) = 32 cm.', ver: ['entrante'] },
      { termino: 'entrante', def: 'Hueco que se mete desde el borde de una figura. Sus paredes de adentro también son borde.',
        ejemplo: 'Un entrante de 2 cm de fondo suma 2 · 2 = 4 cm al perímetro.', ver: ['perímetro'] },
      { termino: 'circunferencia', def: 'Línea curva cerrada con todos sus puntos a la misma distancia del centro.',
        ejemplo: 'Con 4 cm de diámetro mide π · 4 = 4π cm.', ver: ['diámetro', 'número pi'] },
      { termino: 'diámetro', simbolo: 'D', medida: 'cm', def: 'Segmento que cruza un círculo de borde a borde pasando por el centro. Mide dos radios.',
        ver: ['radio', 'circunferencia'] },
      // Se mudó aquí desde «Razonamiento deductivo» (17 nov): allá ya no se usa (el aro se agranda con «tamaño del aro»).
      { termino: 'radio', def: 'Distancia del centro de un círculo a su borde. Es la mitad del diámetro.',
        formas: ['radio', 'radios'], ver: ['diámetro'] },
      { termino: 'número pi', simbolo: 'π', def: 'Número fijo, cerca de 3,14: cuántas veces cabe el diámetro en el largo de la circunferencia.',
        formas: ['número pi', 'π'], ver: ['circunferencia'] },
      { termino: 'arco', def: 'Trozo curvo de una circunferencia, entre dos de sus puntos.', ver: ['semicircunferencia'] },
      { termino: 'semicírculo', def: 'Mitad de un círculo, cortado por su diámetro.', ver: ['semicircunferencia'] },
      { termino: 'semicircunferencia', def: 'Borde curvo de medio círculo: mide π por el diámetro entre dos.',
        formas: ['semicircunferencia', 'semicircunferencias', 'media circunferencia'],
        ejemplo: 'Diámetro de 12 cm: π · 12 / 2 = 6π cm.', ver: ['arco', 'semicírculo'] },
      { termino: 'tramo', def: 'Parte de un camino o de una línea entre dos puntos seguidos.',
        ejemplo: 'Un rectángulo de 6 × 4 cm con cruz tiene tramos de 3 cm y de 2 cm.', ver: ['vértice'] },
    ],
    // Laboratorio: la hormiga en las aristas (3D), la casa con dos líneas sueltas, la escalera con entrante y los arcos arriba y abajo.
    laboratorio: [mesaHormiga, mesaSueltas, mesaEntrante, mesaArcos],
    historia: {
      texto: 'En la década de 1730, Euler estudió si se podían cruzar los siete puentes de Königsberg una sola vez cada uno. Cambió las orillas por puntos y los puentes por líneas, y dejó de lado las distancias: importaba cómo se conectaban. Hoy se llama recorrido euleriano al que usa cada línea una sola vez. Medir un borde es otra pregunta.',
      pregunta: '¿Qué importa más: el largo o las conexiones?',
      fuente: { titulo: 'Euler, Solutio problematis ad geometriam situs pertinentis · texto original y traducción', url: 'https://www.cantab.net/users/michael.behrend/repubs/maze_maths/pages/euler_en.html' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'hormiga-3d': ['un-solo-trazo', 'recorrido-minimo'],
      'lineas-sueltas': ['un-solo-trazo'],
      'escalera-con-entrante': ['deslizar-lados'],
      'arcos-arriba-y-abajo': ['arcos-que-suman'],
    },
    ideas: [unTrazo, minimo, perimetro, circular],
  };
});
