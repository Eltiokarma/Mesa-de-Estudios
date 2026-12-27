/*
 * Teoría de «Análisis combinatorio» (aritmetica.analisis-combinatorio). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Tanda B2 (23 dic 2026), rehecha contra el contrato «se entiende sin profesor». Propuesta: docs/tanda-b2/propuesta-aritmetica.md.
 * Seis ideas (las cinco de antes conservan su id), con un hilo: decir qué es un resultado y cuándo dos son el mismo.
 *   1. principios (los menús de un restaurante) · 2. variaciones (el podio y la clave) · 3. circular (la mesa redonda) ·
 *   4. repeticion (letras en fichas) · 5. combinaciones (un equipo sin cargos) · 6. restricciones (la foto en fila).
 * Avance: las cinco Predice de antes son otras y entra una idea (REHECHAS_E6 en nucleo/avance.js, marca prediccionCB).
 * Público: 5.º de secundaria y preuniversitario.
 *
 * CONVENIOS (se dicen en cada enunciado):
 *   Personas y objetos son distintos, salvo que se diga que son iguales.
 *   Se dice si se puede repetir y si importa el orden (o hay cargos o puestos con nombre, o no los hay).
 *   En ronda: girar a todos no da otra forma; una mesa y su reflejo sí son dos formas. Solo la pulsera, que se voltea, junta
 *   el reflejo.
 *
 * Colores (molde §5b; un color por papel):
 *   o naranja ... lo que hay para elegir: n, las personas, las letras; la primera etapa
 *   i turquesa .. los puestos o cuántos se eligen: r; la segunda etapa
 *   f violeta ... los resultados: V, P, C y el total
 *   h carmín .... lo que junta varios órdenes en un resultado: giros, copias, r!, el bloque
 *   tinta ....... las cuentas. Sin verde.
 * Errores: AR17 (orden) y AR19 (repetición) de docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md; los AT-* son
 * hipótesis de la unidad.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: antes de elegir fórmula, decidir qué hace iguales a dos resultados.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: cuenta menús, puestos, rondas, palabras, equipos y filas con condición, y dice por qué usó esa cuenta.
 *   Orden de atención: 1.º el objeto (bandejas, podio, mesa) · 2.º la lectura · 3.º la misión.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿cuándo divido y cuándo no?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El principio de multiplicación del motor de plantillas/probabilidad-dados cuenta los menús de la mesa 3D (regla 1).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/probabilidad-dados/motor.js'), require('../../../nucleo/conteo3d.js'))
    : fabrica(root.Kit, root.MotorDados, root.Conteo3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MDa, C3) {
  'use strict';
  const PZ = 'arit-conteo';
  const f = (x, d = 0) => Kit.formatear(x, d);
  const fm = v => { const t = Kit.formatear(v, 0); return Math.abs(v) < 10000 ? t.replace(/\s/g, '') : t; };
  const SEP = '   ·   ';
  const O = t => ({ v: 'c-o', t: String(t) });   // lo que hay para elegir
  const I = t => ({ v: 'c-i', t: String(t) });   // puestos, segunda etapa
  const R = t => ({ v: 'c-f', t: typeof t === 'number' ? fm(t) : String(t) });   // resultados
  const H = t => ({ v: 'c-h', t: String(t) });   // lo que hace iguales a varios órdenes
  const fr = (p, q) => ({ frac: [p, q] });
  const sub = (b, i) => ({ sub: [b, i] });
  const n = O('n'), r_ = I('r');
  function azar(s) {
    let a = (s * 2654435761 + 12345) >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) >>> 0; let z = a; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const fact = k => (k <= 1 ? 1 : k * fact(k - 1));
  const V = (a, r) => (r > a ? 0 : fact(a) / fact(a - r));
  const C = (a, r) => (r > a ? 0 : fact(a) / (fact(r) * fact(a - r)));
  const LET = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const baja = (a, r) => Array.from({ length: r }, (_, k) => a - k).join(' · ');   // a · (a − 1) · …, r factores
  function combinaciones(xs, r) {
    if (r === 0) return [[]];
    if (xs.length < r) return [];
    const [h, ...t] = xs;
    return [...combinaciones(t, r - 1).map(c => [h, ...c]), ...combinaciones(t, r)];
  }
  function anagramas(pal) {
    const out = new Set();
    const ir = (resto, pre) => { if (!resto.length) { out.add(pre); return; } for (let i = 0; i < resto.length; i++) ir(resto.slice(0, i) + resto.slice(i + 1), pre + resto[i]); };
    ir(pal, '');
    return [...out].sort();
  }
  const cuenta = pal => { const c = new Map(); for (const x of pal) c.set(x, (c.get(x) || 0) + 1); return c; };
  const repes = pal => [...cuenta(pal)].filter(([, k]) => k > 1);

  // Un ejemplo: con alternativas (nivel 3), la última línea del resuelto nombra cada incorrecta por su letra.
  function ejemplo(o) {
    const z = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta };
    if (o.figura) z.figura = o.figura;
    if (o.alternativas) {
      if (o.alternativas.filter(w => w === o.correcta).length !== 1 || new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas`);
      z.alternativas = o.alternativas.map(fm);
      z._errores = o.errores;
      const negritas = s => s.split(/\*\*(.+?)\*\*/).map((w, i) => (i % 2 ? { negrita: w } : w)).filter(w => w !== '');
      z.solucion = o.solucion.concat([{ texto: negritas(o.explica) }]);
      z.respuesta = [{ negrita: 'ABCDE'[o.alternativas.indexOf(o.correcta)] }, ', '].concat(o.respuesta);
    }
    return z;
  }
  // Las cuentas de los ejemplos, comprobadas al cargar: cada par [cuenta, resultado escrito].
  const comprobar = (que, pares) => { pares.forEach(([a, b], k) => { if (a !== b) throw new Error(`${que}: la cuenta ${k + 1} da ${a}, no ${b}`); }); };
  // Opciones: la correcta y los errores que dan un valor distinto y posible (el 1 se salta: «1 formas»); _v guarda el valor para la prueba.
  function opciones(correcta, distractores, fmt) {
    const vistos = new Set([correcta]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true, _v: correcta }];
    for (const z of distractores) {
      if (!Number.isInteger(z.valor) || z.valor < 2 || vistos.has(z.valor) || ops.length >= 4 || Math.abs(z.valor - correcta) < 0.02 * correcta) continue;
      vistos.add(z.valor); ops.push({ id: z.id, texto: fmt(z.valor), error: z.error, siFuera: z.siFuera(fm(z.valor)), _v: z.valor });
    }
    return ops;
  }
  // Repite el sorteo hasta tener un caso válido con cuatro opciones.
  function conOpciones(caso, ops) {
    for (let i = 0; i < 2000; i++) { const c = caso(); if (!c) continue; const o = ops(c); if (o.length >= 4) return { c, ops: o }; }
    throw new Error('sin caso con cuatro opciones');
  }
  const con = u => v => `${fm(v)} ${u}`;
  const e1 = (texto, ecuacion) => (ecuacion ? { texto, ecuacion } : { texto });
  const pasos = (pide, datos, regla, cuentas, sentido) => [['pide', pide], ['datos', datos], ['regla', regla], ['cuentas', cuentas], ['sentido', sentido]].map(([tipo, p]) => Object.assign({ tipo }, typeof p === 'string' || Array.isArray(p) ? { texto: p } : p));
  const fig = (datos, estado) => ({ pieza: PZ, datos, estado: estado || {} });
  const casillas = (cs, o = {}) => fig(Object.assign({ escena: 'casillas', cs }, o));
  // Casilleros con sus opciones; subs dice qué puesto es cada uno.
  const puestos = (ts, subs) => casillas(ts.map((t, i) => ({ t: String(t), sub: subs[i] })));
  const gente = (ts, o = {}) => fig(Object.assign({ escena: 'fila', personas: ts.map(t => (typeof t === 'string' ? { t } : t)) }, o));
  const ronda = mesas => fig({ escena: 'ronda', mesas });

  // Gesto directo (docs/teoria.md §4b) sobre arit-tabla: se tira del borde de la tabla (abajo, una fila más; a la
  // derecha, una columna más). La manija va en el borde para no tapar los rótulos; el lector ajusta al paso y al rango.
  const TABLA = () => Kit.piezas['arit-tabla'];
  const columnasHasta = (g, x, k) => {
    const borde = j => g.xs[j + 1];
    if (x >= borde(k)) return k + (x - borde(k)) / Math.max(1, borde(k) - borde(k - 1));
    for (let j = k - 1; j >= 0; j--) if (x >= borde(j)) return j + (x - borde(j)) / (borde(j + 1) - borde(j));
    return 0;
  };
  const filasHasta = (g, y) => (y - g.filaY(0)) / g.altoFila;
  const bordeDerecho = (g, k) => ({ x: g.xs[k + 1], y: g.celda(0, 0).y });

  // ====================================================================================================================
  // ---------- Idea 1: contar sin hacer la lista ----------
  // Objeto: la carta de un restaurante y sus bandejas. Cambia: cuántas entradas y segundos. · Permanece: una bandeja por
  // menú. · Progresa: el rectángulo de bandejas. · Se reserva: elegir un solo plato (Predice). · Debe verse: cada entrada
  // va con cada segundo; un solo plato no forma parejas.
  const ENT = ['sopa', 'ceviche', 'papa', 'tamal'], SEG = ['lomo', 'ají', 'trucha', 'cuy'];
  const D_YO = 'Con m y k opciones: en etapas seguidas, m · k formas; si se elige una sola cosa, m + k.';
  const D_3E = 'Con tres etapas seguidas se multiplican las opciones de las tres.';
  const D_CASOS = 'Si los casos no se mezclan, el total es la suma de los casos.';
  const PEDIDOS = {
    ahora: [['Una heladería arma cada helado con un sabor y un tamaño.', 'sabores', 'tamaños', 'helados distintos', 'el sabor', 'el tamaño'],
      ['Un taller hace mochilas de una tela y un tipo de cierre.', 'telas', 'cierres', 'mochilas distintas', 'la tela', 'el cierre'],
      ['En un cine, cada entrada dice una película y un horario, y todas las películas se dan en todos los horarios.', 'películas', 'horarios', 'entradas distintas', 'la película', 'el horario'],
      ['Una imprenta hace cuadernos con una tapa y un tipo de hoja.', 'tapas', 'tipos de hoja', 'cuadernos distintos', 'la tapa', 'la hoja']],
    resuelve: [['Una juguería sirve cada jugo de una fruta y en un tipo de vaso.', 'frutas', 'vasos', 'jugos distintos', 'la fruta', 'el vaso'],
      ['Una zapatería vende zapatillas de un modelo y un color, y todos los modelos vienen en todos los colores.', 'modelos', 'colores', 'zapatillas distintas', 'el modelo', 'el color']],
  };
  const UNO = {
    ahora: [['Para la actuación del colegio, tu salón presenta un solo número:', 'danzas', 'canciones'], ['En la feria del libro te alcanza para un solo libro:', 'novelas', 'libros de cuentos'], ['Un club te deja inscribirte en un solo taller:', 'talleres de deporte', 'talleres de arte']],
    resuelve: [['Para el recreo compras una sola cosa:', 'jugos', 'panes'], ['El fin de semana ves una sola película:', 'comedias', 'películas de aventura']],
  };
  const TRES = {
    ahora: [['El uniforme de un equipo lleva un polo, un short y un par de medias.', 'polos', 'shorts', 'pares de medias', 'uniformes'], ['Un pan con relleno lleva un pan, un relleno y una salsa.', 'panes', 'rellenos', 'salsas', 'sándwiches']],
    resuelve: [['Una torta lleva un sabor, un relleno y un adorno.', 'sabores', 'rellenos', 'adornos', 'tortas'], ['Un afiche lleva un fondo, una letra y un dibujo.', 'fondos', 'tipos de letra', 'dibujos', 'afiches']],
  };
  const RUTA = { ahora: [['Azángaro', 'Juliaca', 'Puno'], ['Yunguyo', 'Ilave', 'Puno'], ['Sicuani', 'Urcos', 'Cusco']], resuelve: [['Moho', 'Huancané', 'Juliaca'], ['Lampa', 'Juliaca', 'Ilave']] };
  const platosF = (a, b, o = {}) => ({ escena: 'platos', grupos: [{ n: a, t: 'sopas', c: 'o', tipo: 'hondo' }, { n: b, t: 'segundos', c: 'i', tipo: 'plano' }], ...o });
  const menus = v => v.e * v.s;
  const menusF = v => ({ escena: 'menus', entradas: ENT.slice(0, v.e), segundos: SEG.slice(0, v.s) });

  comprobar('ejemplos de la idea 1', [[5 * 3, 15], [4 + 7, 11], [2 * 3, 6], [2 * 2, 4], [3 + 2 + 4, 9], [4 * 3 * 2, 24], [5 * 4, 20], [(3 + 4) * 5, 35], [4 * 10, 40], [8 + 6 - 2, 12],
    [4 * 3 + 2, 14], [3 * 4 * 3 * 2, 72], [5 * 6 * 3, 90], [3 * 4 + 2 * 2, 16], [5 * 10 + 5 * 100, 550]]);
  const EJ1 = [
    ejemplo({ nivel: 1, titulo: 'Jugo y vaso', enunciado: 'Una juguería vende jugos de 5 frutas en 3 tamaños de vaso. Un pedido lleva una sola fruta y un vaso. ¿Cuántos pedidos distintos hay?', datos: [D_YO],
      solucion: [e1('El pedido se completa en dos etapas: la fruta y el vaso. Cada fruta puede ir en los 3 vasos.', [O(5), ' · ', I(3), ' = ', R(15)])], respuesta: [R('15 pedidos')] }),
    ejemplo({ nivel: 1, titulo: 'Un solo postre', enunciado: 'En una vitrina hay 4 tortas y 7 gelatinas, todas distintas. Vas a comprar un solo postre. ¿Cuántas opciones tienes?', datos: [D_YO],
      solucion: [e1('Se elige una sola cosa. Una torta ya es un resultado completo y una gelatina también, así que se juntan en una sola lista.', [O(4), ' + ', I(7), ' = ', R(11)])], respuesta: [R('11 opciones')] }),
    ejemplo({ nivel: 1, titulo: 'Puerta y escalera', enunciado: 'Un colegio tiene 2 puertas. Desde cualquiera de ellas se puede subir por 3 escaleras. ¿De cuántas formas se entra y se sube al segundo piso?', datos: [D_YO, 'En el dibujo, C es la calle; P, el patio, y S, el segundo piso.'], figura: fig({ escena: 'caminos', lugares: ['C', 'P', 'S'], tramos: [2, 3], alt: 'Dos puertas de la calle al patio y tres escaleras del patio al piso 2' }),
      solucion: [e1('Primero se pasa una puerta y después se sube una escalera: son dos etapas seguidas.', [O(2), ' · ', I(3), ' = ', R(6)])], respuesta: [R('6 formas')] }),
    ejemplo({ nivel: 1, titulo: 'Dos lanzamientos', enunciado: 'Se lanza una moneda dos veces y se anota, en orden, lo que sale cada vez: cara o sello. ¿Cuántos registros distintos puede haber?', datos: [D_YO, 'Cara y después sello es un registro distinto de sello y después cara.'],
      solucion: [e1('El primer lanzamiento tiene 2 resultados. Con cada uno, el segundo vuelve a tener 2.', [O(2), ' · ', I(2), ' = ', R(4)])], respuesta: [R('4 registros')] }),
    ejemplo({ nivel: 1, titulo: 'Una sola chompa', enunciado: 'Rosa tiene 3 chompas rojas, 2 azules y 4 negras, todas distintas. Hoy se pondrá una sola. ¿De cuántas formas puede elegirla?', datos: [D_CASOS],
      solucion: [e1('Una chompa tiene un solo color, así que los tres grupos no comparten ninguna. Se suman.', ['3 + 2 + 4 = ', R(9)])], respuesta: [R('9 formas')] }),
    ejemplo({ nivel: 2, titulo: 'El uniforme completo', enunciado: 'Un equipo puede usar 4 polos, 3 shorts y 2 pares de medias, todos distintos. ¿Cuántos uniformes completos puede armar?', datos: [D_3E], figura: puestos([4, 3, 2], ['polo', 'short', 'medias']),
      solucion: [e1('Cada polo puede ir con cualquiera de los 3 shorts: ya hay 12 parejas de polo y short.', ['4 · 3 = 12']), e1('A cada pareja le pueden tocar 2 pares de medias.', ['12 · 2 = ', R(24)])], respuesta: [R('24 uniformes')] }),
    ejemplo({ nivel: 2, titulo: 'Volver por otro camino', enunciado: 'Entre dos pueblos hay 5 caminos. Vas por uno y regresas por otro distinto. ¿De cuántas formas puedes ir y volver?', datos: ['El orden importa: ir por el camino 1 y volver por el 2 no es lo mismo que al revés.', D_YO],
      solucion: [e1('Para ir se puede tomar cualquiera de los 5 caminos.', [O('5 opciones')]), e1('Para volver no sirve el que ya se usó: quedan 4, sea cual sea el primero.', [O(5), ' · ', I(4), ' = ', R(20)])], respuesta: [R('20 formas')] }),
    ejemplo({ nivel: 2, titulo: 'Combi o bus, y mototaxi', enunciado: 'Para llegar al terminal tomas una de 3 combis o uno de 4 buses. Del terminal al estadio tomas uno de 5 mototaxis. ¿De cuántas formas llegas al estadio?', datos: [D_YO],
      solucion: [e1('Hasta el terminal se toma una sola cosa, combi o bus: las opciones se suman.', ['3 + 4 = 7']), e1('Después viene otra etapa, el mototaxi. Las 7 formas de llegar siguen con cualquiera de los 5.', ['7 · 5 = ', R(35)])], respuesta: [R('35 formas')] }),
    ejemplo({ nivel: 2, titulo: 'La cifra de las decenas', enunciado: '¿Cuántos números de dos cifras tienen par la cifra de las decenas? Las cifras se pueden repetir.', datos: ['Un número de dos cifras no empieza con 0.', D_YO], figura: puestos(['?', '?'], ['decenas', 'unidades']),
      solucion: [e1('En las decenas sirven 2, 4, 6 y 8. El 0 es par, pero no puede ir primero.', [O('4 opciones')]), e1('En las unidades sirve cualquiera de las 10 cifras.', [O(4), ' · ', I(10), ' = ', R(40)])], respuesta: [R('40 números')] }),
    ejemplo({ nivel: 2, titulo: 'Los que están en dos talleres', enunciado: 'En ajedrez hay 8 alumnos y en teatro hay 6. Dos alumnos están en los dos talleres. Se elige un solo representante que esté en alguno de los dos. ¿Cuántas personas pueden serlo?', datos: [D_CASOS],
      solucion: [e1('Si se suman las dos listas, los 2 alumnos que están en ambas se cuentan dos veces.', ['8 + 6 = 14']), e1('Se quitan una vez, para que cada persona quede contada una sola vez.', ['14 − 2 = ', R(12)])], respuesta: [R('12 personas')] }),
    // Nivel 3. Letras: C, A, E, B, D.
    ejemplo({ nivel: 3, titulo: 'Por el pueblo o directo', enunciado: 'De A a B hay 4 caminos y de B a C hay 3. Además hay 2 caminos directos de A a C, que no pasan por B. ¿De cuántas formas se va de A a C?', datos: [D_YO, D_CASOS], figura: fig({ escena: 'caminos', lugares: ['A', 'B', 'C'], tramos: [4, 3], directos: 2 }),
      alternativas: [24, 9, 14, 12, 18], correcta: 14, errores: { 24: 4 * 3 * 2, 9: 4 + 3 + 2, 12: 4 * 3, 18: (4 + 2) * 3 },
      solucion: [e1('Pasando por B son dos etapas seguidas:', ['4 · 3 = 12']), e1('Los directos son otro caso, y ninguno pasa por B: se suman.', ['12 + 2 = ', R(14)])],
      explica: '**A** multiplica también los directos: 4 · 3 · 2 = 24; **B** suma todo: 4 + 3 + 2 = 9; **D** olvida los 2 directos: 12, y **E** trata los directos como si llegaran a B: 6 · 3 = 18.', respuesta: [R('14 formas')] }),
    ejemplo({ nivel: 3, titulo: 'Ida y vuelta sin repetir', enunciado: 'Del pueblo P al Q hay 3 caminos y del Q al R hay 4. Se va de P a R y se regresa, siempre pasando por Q y sin usar dos veces ningún camino. ¿De cuántas formas?', datos: [D_YO, 'Se cuentan las cuatro etapas: P a Q, Q a R, R a Q y Q a P.'],
      alternativas: [72, 144, 132, 24, 14], correcta: 72, errores: { 144: 12 * 12, 132: 12 * 11, 24: 12 + 12, 14: 3 + 4 + 4 + 3 },
      solucion: [e1('A la ida hay 3 opciones y después 4.', ['3 · 4 = 12']), e1('A la vuelta ya se usó un camino de cada tramo: quedan 3 de R a Q y 2 de Q a P.', ['12 · 3 · 2 = ', R(72)])],
      explica: '**B** deja repetir caminos: 12 · 12; **C** solo evita repetir la ruta entera: 12 · 11; **D** suma la ida y la vuelta: 12 + 12, y **E** suma las opciones de los cuatro tramos: 14.', respuesta: [R('72 formas')] }),
    ejemplo({ nivel: 3, titulo: 'Impares de tres cifras', enunciado: 'Con las cifras 0, 1, 2, 3, 4 y 5 se forman números impares de tres cifras. Las cifras se pueden repetir. ¿Cuántos números hay?', datos: [D_3E, 'Un número de tres cifras no empieza con 0. Es impar si termina en cifra impar.'],
      alternativas: [108, 48, 180, 14, 90], correcta: 90, errores: { 108: 6 * 6 * 3, 48: 4 * 4 * 3, 180: 5 * 6 * 6, 14: 5 + 6 + 3 },
      solucion: [e1('La primera cifra no puede ser 0: tiene 5 opciones. La del medio tiene las 6. La última debe ser 1, 3 o 5: tiene 3.'), e1('Son tres etapas seguidas.', ['5 · 6 · 3 = ', R(90)])],
      explica: '**A** deja empezar con 0: 6 · 6 · 3; **B** no deja repetir cifras: así quedan 48; **C** no pide que sea impar: 5 · 6 · 6, y **D** suma las opciones: 5 + 6 + 3.', respuesta: [R('90 números')] }),
    ejemplo({ nivel: 3, titulo: 'Modelos con menos cierres', enunciado: 'Un taller hace estuches de 5 modelos. Tres modelos aceptan 4 cierres distintos; los otros dos aceptan solo 2 cierres. ¿Cuántos estuches distintos puede hacer?', datos: [D_YO, D_CASOS],
      alternativas: [20, 16, 30, 12, 11], correcta: 16, errores: { 20: 5 * 4, 30: 5 * 6, 12: 3 * 4, 11: 3 + 4 + 2 + 2 },
      solucion: [e1('No todos los modelos tienen los mismos cierres. Por eso se separan en dos casos.', ['3 · 4 = 12', SEP, '2 · 2 = 4']), e1('Un estuche está en un solo caso: se suman.', ['12 + 4 = ', R(16)])],
      explica: '**A** da los 4 cierres a los cinco modelos: 5 · 4; **C** junta los cierres: 5 · 6; **D** olvida los dos últimos modelos: 12, y **E** suma los cuatro números: 11.', respuesta: [R('16 estuches')] }),
    ejemplo({ nivel: 3, titulo: 'Códigos cortos y largos', enunciado: 'El código de un casillero es una vocal seguida de una o de dos cifras, del 0 al 9. Las cifras se pueden repetir. ¿Cuántos códigos distintos hay?', datos: ['Hay 5 vocales y 10 cifras.', D_3E, D_CASOS],
      alternativas: [500, 5000, 50, 550, 115], correcta: 550, errores: { 500: 5 * 100, 5000: 50 * 100, 50: 5 * 10, 115: 5 + 10 + 100 },
      solucion: [e1('Con una cifra hay dos etapas; con dos cifras, tres.', ['5 · 10 = 50', SEP, '5 · 10 · 10 = 500']), e1('Un código tiene una o dos cifras, no las dos cosas: los casos se suman.', ['50 + 500 = ', R(550)])],
      explica: '**A** cuenta solo los de dos cifras: 500; **B** multiplica los casos: 50 · 100; **C** cuenta solo los de una cifra: 50, y **E** suma 5 + 10 + 100.', respuesta: [R('550 códigos')] }),
  ];

  const principios = {
    id: 'principios', titulo: 'Contar sin hacer la lista', pregunta: '¿Cómo saber cuántos menús hay sin escribirlos todos?',
    temas: ['Principios de adición y multiplicación'], pieza: PZ,
    aprendizaje: 'Si un resultado se completa en etapas seguidas, las opciones se multiplican; si se elige una sola cosa entre grupos separados, se suman.',
    actividad: 'Armar la carta de un restaurante y contar sus menús.',
    lee: { tarjetas: [
      { titulo: 'La carta del mediodía', texto: 'Un restaurante de Juliaca ofrece entradas, como la sopa, y segundos, como el lomo. El menú trae una entrada y un segundo. La dueña quiere saber cuántos menús distintos puede servir, y escribirlos uno por uno cansa.' },
      { titulo: 'Qué es un resultado', texto: 'Antes de contar, se dice qué se cuenta. Aquí, cada resultado es un menú completo: una entrada con un segundo. Una sopa sola todavía no es un menú. Dos menús son distintos si cambia la entrada, si cambia el segundo o si cambian los dos.' },
      { titulo: 'Una bandeja por menú', texto: 'Al jugar vas a ver una tabla. Cada fila es una entrada y cada columna es un segundo. En cada cruce hay una bandeja con los dos platos. Agrega platos y fíjate cuántas bandejas aparecen cada vez.', pieza: PZ, dibujo: fig(menusF({ e: 1, s: 2 })) },
    ] },
    juega: {
      pieza: PZ, consigna: 'Cada bandeja es un menú: una entrada con un segundo. Cambia cuántas entradas y cuántos segundos hay en la carta.',
      mision: { texto: 'Consigue 12 menús con más entradas que segundos.', logrado: v => menus(v) === 12 && v.e > v.s, bien: 'Listo: 4 entradas y 3 segundos. Cada entrada aparece en 3 bandejas.', pista: 'Cada entrada nueva agrega una fila entera de bandejas. Prueba con más filas que columnas.' },
      voz: 'Una entrada nueva trae una fila entera de menús.',
      leyenda: [{ s: O('entradas'), t: 'la primera etapa: una por fila' }, { s: I('segundos'), t: 'la segunda etapa: uno por columna' }, { s: R('menús'), t: 'los resultados: cada bandeja es uno' }],
      controles: [
        { id: 'e', etiqueta: 'Entradas', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 's', etiqueta: 'Segundos', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: v => ({ datos: { ...menusF(v), filas: 4 }, estado: {} }),
      lectura: v => [O(`${v.e} ${v.e === 1 ? 'entrada' : 'entradas'}`), ' con ', I(`${v.s} ${v.s === 1 ? 'segundo' : 'segundos'}`), ' cada una: ', R(`${menus(v)} ${menus(v) === 1 ? 'menú' : 'menús'}`)],
      minimo: 3,
      // Se tira del borde de abajo (una entrada más) y del borde derecho (un segundo más); medidas de la escena «menus».
      arrastres: [
        { id: 'entradas', etiqueta: 'última entrada', color: 'c-o', donde: v => ({ x: 40, y: 30 + 36 * v.e }), mover: pt => ({ e: (pt.y - 30) / 36 }) },
        { id: 'segundos', etiqueta: 'último segundo', color: 'c-i', donde: v => ({ x: 72 + Math.min(64, 244 / v.s) * v.s, y: 48 }), mover: (pt, v) => ({ s: (pt.x - 72) / Math.min(64, 244 / v.s) }) },
      ],
    },
    predice: {
      pregunta: 'Otro restaurante tiene 4 sopas y 6 segundos. Hoy te alcanza para un solo plato: una sopa o un segundo. ¿De cuántas formas puedes elegirlo?',
      datos: ['Todos los platos son distintos.'],
      voz: '¿Qué es aquí un resultado completo?',
      opciones: [
        { id: 'c', texto: '10 formas', correcta: true },
        { id: 'por', texto: '24 formas', error: 'AT-Y-O', siFuera: 'Multiplicaste 4 · 6 = 24. Así se cuentan los menús que llevan sopa y segundo. Aquí pides un solo plato, y no hay parejas que formar.' },
        { id: 'uno', texto: '6 formas', error: 'AT-UN-GRUPO', siFuera: 'Los 6 segundos sí son opciones. Pero también podrías pedir una sopa, y esas opciones no están en tu cuenta.' },
        { id: 'dos', texto: '2 formas', error: 'AT-UN-GRUPO', siFuera: 'Es cierto que hay 2 clases de plato. Pero lo que pides no es una clase: es un plato, y dentro de cada clase hay varios.' },
      ],
      dibujo: fig(platosF(4, 6)), revelar: fig({ escenas: [platosF(4, 6), { escena: 'nota', t: 'una sola lista: 4 y 6 más', c: 'f' }] }),
      coincide: 'Coincide: cada plato ya es un resultado. Hay 4 de una clase y 6 de la otra.',
      noCoincide: 'Revisemos: vas a pedir un solo plato. ¿Cuántos platos hay en la carta?',
    },
    mira: {
      haz: ['Arma menús con la primera sopa', 'Sigue con las otras sopas'],
      pieza: PZ, voz: 'La misma carta, dos preguntas distintas.',
      datos: { escenas: [platosF(4, 6), { escena: 'cuadro', m: 4, k: 6, filas: 1, desde: 2, hasta: 2, zona: 1 }, { escena: 'cuadro', m: 4, k: 6, desde: 3, zona: 1 }] },
      pasos: [
        { estado: { corte: 1 }, texto: 'Un solo plato: cada sopa ya es un resultado, y cada segundo también. Todos van en una misma lista. Por eso se suman.', ecuacion: [O(4), ' + ', I(6), ' = ', R(10)] },
        { estado: { corte: 2 }, texto: 'Si el menú lleva los dos platos, las dos elecciones son independientes: la sopa no cambia qué segundos hay. La primera sopa va con los 6 y forma una fila.' },
        { estado: { corte: 3 }, texto: 'Con cada una de las otras sopas pasa lo mismo. Son 4 filas de 6 bandejas: por eso, aquí se multiplica.', ecuacion: [O(4), ' · ', I(6), ' = ', R(24)] },
      ],
    },
    regla: {
      texto: 'Primero di qué es un resultado completo. Si se arma en etapas seguidas, y lo elegido en una no cambia cuántas opciones tiene la siguiente, se multiplican: es el principio de multiplicación. Si se elige una sola cosa entre grupos separados, se suman: es el principio de adición. Si cambia según el caso, se cuenta cada caso y se suma.',
      ecuacion: ['sopa y segundo: ', O(4), ' · ', I(6), ' = ', R(24), SEP, 'sopa o segundo: ', O(4), ' + ', I(6), ' = ', R(10)],
      condicion: 'los grupos que se suman no comparten ninguna opción. Si una opción está en los dos, quedaría contada dos veces: hay que quitarla una vez.',
      voz: 'Una cosa y luego otra: por. Una sola cosa: más.', dibujo: fig({ escenas: [platosF(4, 6), { escena: 'cuadro', m: 4, k: 6 }] }),
    },
    // NHS (Reino Unido), Blood groups, página abierta el 23 dic 2026: «Each group can be either RhD positive or RhD negative,
    // which means in total there are 8 blood groups». https://www.nhs.uk/conditions/blood-groups/
    mundo: {
      hecho: 'Tu tipo de sangre es uno de ocho',
      parrafos: ['El tipo de sangre se escribe siempre con dos datos juntos. El primero es el grupo: A, B, AB u O. El segundo es el signo Rh, positivo o negativo: dice si cierta proteína está o falta en los glóbulos rojos.', ['Los 4 grupos pueden ser positivos o negativos, y por eso los bancos de sangre separan ocho tipos:', { linea: [O(4), ' · ', I(2), ' = ', R(8)] }, 'Antes de una transfusión se revisan los dos datos, porque no basta con que coincida uno.']],
      figura: { pieza: 'arit-tabla', datos: { columnas: ['grupo', { t: 'positivo', color: 'i' }, { t: 'negativo', color: 'i' }], cabeza: true, filasMax: 4, filas: ['A', 'B', 'AB', 'O'].map(g => [{ t: g, color: 'o' }, { t: `${g}+`, color: 'f' }, { t: `${g}−`, color: 'f' }]) }, estado: {} },
      pregunta: { texto: 'Un laboratorio guarda cada muestra según su tipo de sangre y según si la persona es adulta o menor de edad. ¿Cuántas clases de muestra distingue?', opciones: [
        { id: 'c', texto: '16 clases', correcta: true },
        { id: 'suma', texto: '10 clases', error: 'AT-Y-O', siFuera: 'Contaste bien los 8 tipos y las 2 edades, pero 10 los suma. Cada muestra lleva los dos datos a la vez.' },
        { id: 'ocho', texto: '8 clases', error: 'AT-UN-GRUPO', siFuera: 'Los tipos de sangre siguen siendo 8. Pero ahora cada tipo se separa, además, en adultos y menores.' }],
        porque: 'La edad es una etapa más: cada uno de los 8 tipos se parte en 2, y 8 · 2 da 16.' },
      fuente: 'NHS (servicio de salud del Reino Unido), «Blood groups»',
    },
    ejemplos: EJ1,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4, m = r.ent(3, 7), k = r.ent(2, 6);
        if (t === 1) {
          const [en, a, b] = r.de(UNO.resuelve), q = m === k ? k + 1 : k;
          return { enunciado: `${en} hay ${m} ${a} y ${q} ${b}, todos distintos. ¿Cuántas opciones tienes?`.replace(/películas de aventura, todos distintos/, 'películas de aventura, todas distintas'), datos: [D_YO],
            pasos: pasos('Piden cuántas opciones hay para una sola elección.', ['Hay ', O(`${m} ${a}`), ' y ', I(`${q} ${b}`), '. Se elige una sola cosa.'], 'Cada opción ya completa el resultado: no hay una segunda etapa. Por eso los dos grupos se juntan en una sola lista y se suman.', e1('Se suman los dos grupos.', [O(m), ' + ', I(q), ' = ', R(m + q)]), `Si se multiplicara saldría ${m * q}, que cuenta parejas. Aquí no se llevan dos cosas.`), respuesta: [R(`${m + q} opciones`)] };
        }
        if (t === 2) {
          const [en, a, b, c, u] = r.de(TRES.resuelve), q = r.ent(2, 4), g = u === 'tortas' ? 'distintas' : 'distintos';
          return { enunciado: `${en} Hay ${m} ${a}, ${k} ${b} y ${q} ${c}. ¿${u === 'tortas' ? 'Cuántas' : 'Cuántos'} ${u} ${g} se pueden hacer?`, datos: [D_3E], dibujo: puestos([m, k, q], ['1.ª', '2.ª', '3.ª']),
            pasos: pasos(`Piden cuántos resultados completos hay: ${u} con sus tres partes.`, `Hay ${m} ${a}, ${k} ${b} y ${q} ${c}. Se elige una opción de cada clase.`, 'Son tres etapas seguidas, y en cada una se tienen siempre las mismas opciones. Las etapas seguidas se multiplican.', e1('Primero las dos primeras partes, y el resultado por la tercera.', [`${m} · ${k} = ${m * k}`, SEP, `${m * k} · ${q} = `, R(m * k * q)]), `Cada una de las ${m * k} parejas se repite ${q} veces, una por cada opción de la tercera parte.`), respuesta: [R(`${fm(m * k * q)} ${u}`)] };
        }
        if (t === 3) {
          const [a, b, c] = r.de(RUTA.resuelve), d = r.ent(2, 4), total = m * k + d;
          return { enunciado: `De ${a} a ${b} hay ${m} empresas de transporte y de ${b} a ${c} hay ${k}. Además, ${d} empresas van directo de ${a} a ${c}. ¿De cuántas formas se viaja de ${a} a ${c}?`, datos: [D_YO, D_CASOS], dibujo: fig({ escena: 'caminos', lugares: [a[0], b[0], c[0]], tramos: [m, k], directos: d }),
            pasos: pasos(`Piden las formas de viajar de ${a} a ${c}, con transbordo o sin él.`, `Con transbordo en ${b}: ${m} empresas y después ${k}. Sin transbordo: ${d}.`, 'Un viaje es con transbordo o directo, nunca las dos cosas: son dos casos separados. Dentro del primero hay dos etapas seguidas.', e1('Se cuenta cada caso y se suman.', [`${m} · ${k} = ${m * k}`, SEP, `${m * k} + ${d} = `, R(total)]), `Los viajes directos no se multiplican, porque quien va directo ya llegó: no le falta otra etapa.`), respuesta: [R(`${total} formas`)] };
        }
        const [en, a, b, u, x, y] = r.de(PEDIDOS.resuelve);
        return { enunciado: `${en} Hay ${m} ${a} y ${k} ${b}. ¿${/as$/.test(u.split(' ')[1]) ? 'Cuántas' : 'Cuántos'} ${u} hay?`, datos: [D_YO], dibujo: puestos([m, k], [a, b]),
          pasos: pasos(`Piden cuántos resultados completos hay: cada uno lleva ${x} y ${y}.`, ['Hay ', O(`${m} ${a}`), ' y ', I(`${k} ${b}`), '.'], `Primero se elige ${x} y después ${y}: son dos etapas seguidas. Las etapas seguidas se multiplican.`, e1(`Cada opción de la primera etapa va con las ${k} de la segunda.`, [O(m), ' · ', I(k), ' = ', R(m * k)]), `Se puede ver como ${m} filas de ${k}. La suma, ${m + k}, contaría cosas sueltas y no resultados completos.`), respuesta: [R(`${m * k} ${u}`)] };
      },
    },
    // Tipos (semilla % 4): 0 dos etapas · 1 una sola elección · 2 tres etapas · 3 dos casos, uno con dos etapas.
    ahoraTu: {
      pieza: PZ, voz: '¿Se completa en etapas o es una sola elección?',
      generar(s) {
        const r = azar(s), t = s % 4;
        if (t === 1) {
          const [en, a, b] = r.de(UNO.ahora);
          const { c: q, ops } = conOpciones(() => ({ m: r.ent(3, 9), k: r.ent(3, 9) }), q => opciones(q.m + q.k, [
            { id: 'por', valor: q.m * q.k, error: 'AT-Y-O', siFuera: v => `Multiplicar da ${v}, y sirve para formar parejas. Aquí se elige una sola cosa, así que no hay parejas.` },
            { id: 'mayor', valor: Math.max(q.m, q.k), error: 'AT-UN-GRUPO', siFuera: v => `Esas ${v} opciones sí valen, pero son las de un solo grupo. Falta contar las del otro.` },
            { id: 'menor', valor: Math.min(q.m, q.k), error: 'AT-UN-GRUPO', siFuera: v => `Esas ${v} opciones sí valen, pero son las del grupo más chico. Falta contar las del otro.` },
          ], con('opciones')));
          const dist = b === 'canciones' ? 'todas distintas' : 'todos distintos';
          return { pregunta: `${en} hay ${q.m} ${a} y ${q.k} ${b}, ${dist}. ¿Cuántas opciones hay?`, datos: [D_YO], opciones: ops, solucion: { texto: 'Cada opción ya es un resultado completo. Se juntan los dos grupos en una sola lista.', ecuacion: [O(q.m), ' + ', I(q.k), ' = ', R(q.m + q.k)] } };
        }
        if (t === 2) {
          const [en, a, b, c, u] = r.de(TRES.ahora);
          const { c: q, ops } = conOpciones(() => ({ m: r.ent(3, 7), k: r.ent(2, 6), p: r.ent(2, 4) }), q => opciones(q.m * q.k * q.p, [
            { id: 'suma', valor: q.m + q.k + q.p, error: 'AT-Y-O', siFuera: v => `Usaste las tres cantidades, pero sumarlas da ${v}: así se elegiría una sola cosa. Aquí se elige una de cada clase.` },
            { id: 'dos', valor: q.m * q.k, error: 'AT-ETAPA', siFuera: v => `Multiplicar está bien, pero ${v} son solo las parejas de las dos primeras clases. Falta la tercera.` },
            { id: 'mixto', valor: q.m * q.k + q.p, error: 'AT-Y-O', siFuera: v => `Las dos primeras etapas están bien. Pero para llegar a ${v} se suma la tercera, y cada pareja va con cada una de sus ${q.p} opciones.` },
          ], con(u)));
          return { pregunta: `${en} Hay ${q.m} ${a}, ${q.k} ${b} y ${q.p} ${c}. ¿Cuántos ${u} distintos se pueden armar?`, datos: [D_3E], dibujo: puestos([q.m, q.k, q.p], ['1.ª', '2.ª', '3.ª']), opciones: ops, solucion: { texto: 'Son tres etapas seguidas: se elige una opción de cada clase y se multiplican.', ecuacion: [`${q.m} · ${q.k} · ${q.p} = `, R(q.m * q.k * q.p)] } };
        }
        if (t === 3) {
          const [a, b, c] = r.de(RUTA.ahora);
          const { c: q, ops } = conOpciones(() => ({ m: r.ent(3, 6), k: r.ent(2, 5), d: r.ent(2, 4) }), q => opciones(q.m * q.k + q.d, [
            { id: 'todo', valor: q.m * q.k * q.d, error: 'AT-Y-O', siFuera: v => `Las dos etapas se multiplican, sí. Pero ${v} multiplica también los directos, y quien va directo ya no pasa por ${b}.` },
            { id: 'suma', valor: q.m + q.k + q.d, error: 'AT-Y-O', siFuera: v => `Los directos se suman, sí. Pero ${v} suma además los dos tramos, y esos van uno después del otro: se multiplican.` },
            { id: 'sin', valor: q.m * q.k, error: 'AT-UN-GRUPO', siFuera: v => `Esas ${v} formas pasan por ${b} y están bien contadas. Faltan las que van directo.` },
            { id: 'par', valor: (q.m + q.d) * q.k, error: 'AT-Y-O', siFuera: v => `Para llegar a ${v}, los caminos directos se cuentan como si llegaran a ${b}. Llegan a ${c}, y ahí termina el viaje.` },
          ], con('formas')));
          return { pregunta: `De ${a} a ${b} hay ${q.m} caminos y de ${b} a ${c} hay ${q.k}. Además hay ${q.d} caminos directos de ${a} a ${c}. ¿De cuántas formas se va de ${a} a ${c}?`, datos: [D_YO, D_CASOS], dibujo: fig({ escena: 'caminos', lugares: [a[0], b[0], c[0]], tramos: [q.m, q.k], directos: q.d }), opciones: ops,
            solucion: { texto: `Por ${b} son dos etapas y se multiplican. Los directos son otro caso y se suman.`, ecuacion: [`${q.m} · ${q.k} + ${q.d} = `, R(q.m * q.k + q.d)] } };
        }
        const [en, a, b, u] = r.de(PEDIDOS.ahora);
        const { c: q, ops } = conOpciones(() => ({ m: r.ent(3, 9), k: r.ent(3, 7) }), q => opciones(q.m * q.k, [
          { id: 'suma', valor: q.m + q.k, error: 'AT-Y-O', siFuera: v => `Sumar da ${v}, y sirve cuando se elige una sola cosa. Aquí cada resultado lleva una de cada clase.` },
          { id: 'doble', valor: 2 * q.m * q.k, error: 'AR17', siFuera: v => `Multiplicar está bien, pero ${v} cuenta cada resultado dos veces, como si importara cuál se elige primero. El producto final es el mismo.` },
          { id: 'mayor', valor: Math.max(q.m, q.k), error: 'AT-UN-GRUPO', siFuera: v => `${v} es la cantidad de opciones de una sola etapa. Cada una se combina con todas las de la otra.` },
        ], con(u)));
        return { pregunta: `${en} Hay ${q.m} ${a} y ${q.k} ${b}. ¿${/as$/.test(u.split(' ')[1]) ? 'Cuántas' : 'Cuántos'} ${u} hay?`, datos: [D_YO], opciones: ops, solucion: { texto: `Son dos etapas seguidas. Cada opción de la primera va con las ${q.k} de la segunda.`, ecuacion: [O(q.m), ' · ', I(q.k), ' = ', R(q.m * q.k)] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 2: puestos con orden ----------
  // Objeto: el podio de una carrera. Cambia: cuántos corren y cuántos puestos hay. · Permanece: nadie ocupa dos puestos. ·
  // Progresa: cada puesto tiene una opción menos. · Se reserva: poder repetir (la clave, en Predice). · Debe verse: los que
  // ya subieron al podio salen de la fila de abajo.
  const D_VAR = 'Con orden y sin repetir: V(n, r) = n · (n − 1) · (n − 2)…, con r factores.';
  const D_POT = 'Con orden y si se puede repetir: n · n · n…, con r factores (se escribe nʳ).';
  const D_FACT = 'n! = n · (n − 1) · … · 2 · 1, y 0! = 1.';
  const D_NUM = 'Un número de tres cifras no empieza con 0.';
  const Vn = (a, b) => ({ sub: ['V', [a, ',', b]] });
  const orden = k => ['1.º', '2.º', '3.º', '4.º', '5.º', '6.º', '7.º', '8.º'].slice(0, k);
  const PREMIOS = {
    ahora: { 2: ['En una carrera de 100 metros', 'corredoras', 'oro y plata'], 3: ['En un concurso de matemática', 'participantes', 'primer, segundo y tercer puesto'], 4: ['En una asociación de vecinos', 'vecinos', 'presidente, secretario, tesorero y vocal'] },
    resuelve: { 2: ['En un salón', 'alumnos', 'delegado y subdelegado'], 3: ['En un concurso de danza', 'parejas', 'oro, plata y bronce'] },
  };
  const FILAS = { ahora: ['libros distintos en un estante', 'alumnos distintos en una fila para la foto', 'exposiciones distintas en la mañana de la feria'], resuelve: ['cuadros distintos en una pared, uno al lado del otro', 'canciones distintas en una actuación'] };
  const SIMB = { ahora: [['cifras, elegidas', 'las cifras'], ['colores en fila, elegidos', 'los colores']], resuelve: [['letras', 'las letras']] };
  // Números de tres cifras distintas con las cifras 0, 1, …, d: d opciones (sin el 0), d (vuelve el 0, sale la usada), d − 1.
  const tresCifras = d => d * d * (d - 1);

  comprobar('ejemplos de la idea 2', [[V(7, 2), 42], [fact(4), 24], [5 ** 2, 25], [fact(6) / fact(4), 30], [V(9, 2), 72], [V(5, 3), 60], [4 * 10 * 9, 360], [4 * 6 * 5, 120], [2 ** 5, 32], [fact(5), 120],
    [V(8, 2), 56], [5 * 4 + 2 * 4 * 4, 52], [3 * V(5, 2), 60], [4 + 12 + 24, 40], [6 * 7, 42]]);
  const EJ2 = [
    ejemplo({ nivel: 1, titulo: 'Oro y plata', enunciado: 'En una carrera compiten 7 atletas y no hay empates. ¿De cuántas formas se pueden repartir la medalla de oro y la de plata?', datos: [D_VAR], figura: puestos(['?', '?'], ['oro', 'plata']),
      solucion: [e1('El oro puede ser de cualquiera de los 7. Para la plata quedan 6, porque nadie gana las dos.', [Vn(7, 2), ' = ', O(7), ' · 6 = ', R(42)])], respuesta: [R('42 formas')] }),
    ejemplo({ nivel: 1, titulo: 'Cuatro libros en fila', enunciado: '¿De cuántas formas se pueden ordenar 4 libros distintos, uno al lado del otro, en un estante?', datos: [D_FACT],
      solucion: [e1('Se usan los 4 libros. Cada lugar tiene una opción menos que el anterior, hasta llegar a 1.', ['4! = 4 · 3 · 2 · 1 = ', R(24)])], respuesta: [R('24 formas')] }),
    ejemplo({ nivel: 1, titulo: 'Clave de dos letras', enunciado: 'Una clave tiene dos letras, elegidas entre A, B, C, D y E. La misma letra se puede repetir. ¿Cuántas claves distintas hay?', datos: [D_POT], figura: puestos(['?', '?'], ['1.ª', '2.ª']),
      solucion: [e1('Como se puede repetir, la segunda letra vuelve a tener las 5 opciones.', [O(5), ' · ', O(5), ' = ', R(25)])], respuesta: [R('25 claves')] }),
    ejemplo({ nivel: 1, titulo: 'Un cociente de factoriales', enunciado: '¿Cuánto vale 6! ÷ 4!?', datos: [D_FACT],
      solucion: [e1('El producto de 6! termina en 4 · 3 · 2 · 1, que es 4!. Al dividir, esa parte se va y quedan los dos primeros factores.', ['6! ÷ 4! = 6 · 5 = ', R(30)])], respuesta: [R('30')] }),
    ejemplo({ nivel: 1, titulo: 'Presidenta y secretaria', enunciado: 'Un club tiene 9 socias. Se elige una presidenta y una secretaria, y nadie puede tener los dos cargos. ¿De cuántas formas?', datos: [D_VAR],
      solucion: [e1('Los cargos son distintos, así que importa quién ocupa cada uno. Hay 9 opciones para el primero y 8 para el segundo.', [Vn(9, 2), ' = ', O(9), ' · 8 = ', R(72)])], respuesta: [R('72 formas')] }),
    ejemplo({ nivel: 2, titulo: 'Más amigos que butacas', enunciado: 'En el cine quedan 3 butacas numeradas y son 5 amigos. Las 3 butacas se van a ocupar. ¿De cuántas formas pueden quedar?', datos: [D_VAR, 'Importa quién se sienta en cada butaca.'], figura: puestos(['?', '?', '?'], ['1', '2', '3']),
      solucion: [e1('Los puestos son las butacas, no los amigos: hay 3 factores.'), e1('La primera butaca tiene 5 opciones y cada una de las siguientes, una menos.', [Vn(5, 3), ' = 5 · 4 · 3 = ', R(60)])], respuesta: [R('60 formas')] }),
    ejemplo({ nivel: 2, titulo: 'Una letra y dos cifras', enunciado: 'Un código lleva una letra (A, B, C o D) y después dos cifras distintas entre sí, del 0 al 9. ¿Cuántos códigos hay?', datos: ['Del 0 al 9 hay 10 cifras. El código puede llevar 0 en cualquier lugar.', D_VAR], figura: puestos(['?', '?', '?'], ['letra', 'cifra', 'cifra']),
      solucion: [e1('Las dos cifras son distintas y están en orden: 10 opciones y después 9.', ['10 · 9 = 90']), e1('Delante va una de las 4 letras.', ['4 · 90 = ', R(360)])], respuesta: [R('360 códigos')] }),
    ejemplo({ nivel: 2, titulo: 'Impares sin repetir', enunciado: 'Con las cifras del 1 al 7, ¿cuántos números impares de tres cifras distintas se pueden formar?', datos: ['Un número es impar si termina en 1, 3, 5 o 7.', 'Se multiplican las opciones de los tres lugares.'], figura: puestos(['?', '?', '?'], ['cientos', 'decenas', 'unidades']),
      solucion: [e1('Se empieza por el lugar que tiene condición: las unidades. Ahí hay 4 opciones.', ['4 opciones']), e1('Quedan 6 cifras para los cientos y después 5 para las decenas.', ['4 · 6 · 5 = ', R(120)])], respuesta: [R('120 números')] }),
    ejemplo({ nivel: 2, titulo: 'Verdadero o falso', enunciado: 'Un examen tiene 5 preguntas de verdadero o falso. Un alumno responde todas. ¿De cuántas formas puede llenar su hoja?', datos: [D_POT],
      solucion: [e1('Los puestos son las 5 preguntas, y cada una tiene 2 opciones. Se puede repetir: dos preguntas pueden llevar «verdadero».'), e1('Son 5 factores iguales a 2.', ['2 · 2 · 2 · 2 · 2 = ', R(32)])], respuesta: [R('32 formas')] }),
    ejemplo({ nivel: 2, titulo: 'La capitana va primero', enunciado: 'Las 6 jugadoras de un equipo salen en fila a la cancha. La capitana siempre va primera. ¿De cuántas formas puede salir el equipo?', datos: [D_FACT], figura: gente([{ t: 'C', c: 'h' }, '', '', '', '', '']),
      solucion: [e1('El primer lugar tiene una sola opción: la capitana.'), e1('Las otras 5 se ordenan en los lugares que quedan.', ['5! = 5 · 4 · 3 · 2 · 1 = ', R(120)])], respuesta: [R('120 formas')] }),
    // Nivel 3. Letras: B, D, A, E, C.
    ejemplo({ nivel: 3, titulo: 'Cuántos competían', enunciado: 'En una competencia sin empates, los dos primeros puestos se pudieron repartir de 56 formas distintas. ¿Cuántas personas competían?', datos: [D_VAR, 'n es la cantidad de personas.'],
      alternativas: [7, 8, 28, 56, 15], correcta: 8, errores: { 7: 56 / 8, 28: 56 / 2, 56: 56, 15: 8 + 7 },
      solucion: [e1('El primer puesto tiene n opciones y el segundo, una menos.', [n, ' · (', n, ' − 1) = 56']), e1('Se buscan dos números seguidos que multiplicados den 56: son 8 y 7. El mayor es n.', ['8 · 7 = 56', SEP, n, ' = ', R(8)])],
      explica: '**A** da el factor menor, 7: con 7 personas saldrían 42 formas; **C** divide 56 entre 2: da 28; **D** toma las 56 formas como personas, y **E** suma los dos factores: 8 + 7 = 15.', respuesta: [R('8 personas')] }),
    ejemplo({ nivel: 3, titulo: 'Pares con el cero', enunciado: 'Con las cifras 0, 1, 2, 3, 4 y 5, ¿cuántos números pares de tres cifras distintas se pueden formar?', datos: [D_NUM, 'Un número es par si termina en 0, 2 o 4.', D_CASOS],
      alternativas: [60, 48, 90, 52, 20], correcta: 52, errores: { 60: 5 * 4 * 3, 48: 4 * 4 * 3, 90: 5 * 6 * 3, 20: 5 * 4 },
      solucion: [e1('Si termina en 0, los otros dos lugares se llenan con las 5 cifras que quedan.', ['5 · 4 = 20']), e1('Si termina en 2 o 4, el primer lugar pierde esa cifra y también el 0: 4 opciones. En el medio vuelve el 0: 4 opciones.', ['2 · 4 · 4 = 32', SEP, '20 + 32 = ', R(52)])],
      explica: '**A** no quita los que empiezan con 0: 5 · 4 · 3 = 60; **B** trata el final 0 igual que los otros: 4 · 4 · 3 = 48; **C** deja repetir cifras: 5 · 6 · 3 = 90, y **E** cuenta solo los que terminan en 0: 20.', respuesta: [R('52 números')] }),
    ejemplo({ nivel: 3, titulo: 'Un proyecto obligatorio', enunciado: 'Un municipio tiene 6 proyectos. Hará 3, uno después de otro, y el orden importa. El proyecto del agua tiene que estar entre los 3. ¿De cuántas formas puede planificarlos?', datos: [D_VAR],
      alternativas: [60, 120, 20, 10, 30], correcta: 60, errores: { 120: V(6, 3), 20: V(5, 2), 10: V(5, 2) / 2, 30: 3 * 10 },
      solucion: [e1('El proyecto del agua puede ir en cualquiera de los 3 lugares.', [I('3 opciones')]), e1('Los otros dos lugares se llenan, en orden, con 2 de los 5 proyectos restantes.', ['3 · 5 · 4 = ', R(60)])],
      explica: '**B** no obliga a incluir el del agua: 6 · 5 · 4 = 120; **C** lo pone siempre en el primer lugar: 5 · 4 = 20; **D** además no ordena los otros dos: da 10, y **E** ordena el del agua, pero no los otros dos: 3 · 10 = 30.', respuesta: [R('60 formas')] }),
    ejemplo({ nivel: 3, titulo: 'Señales con banderas', enunciado: 'Un barco tiene 4 banderas de colores distintos. Una señal son 1, 2 o 3 banderas, una debajo de otra, y el orden importa. ¿Cuántas señales distintas puede hacer?', datos: [D_VAR, D_CASOS],
      alternativas: [24, 84, 14, 1152, 40], correcta: 40, errores: { 24: V(4, 3), 84: 4 + 16 + 64, 14: 4 + 6 + 4, 1152: 4 * 12 * 24 },
      solucion: [e1('Se cuenta cada tamaño por separado. Una bandera no puede estar dos veces en la misma señal.', ['4', SEP, '4 · 3 = 12', SEP, '4 · 3 · 2 = 24']), e1('Una señal tiene un solo tamaño: los casos se suman.', ['4 + 12 + 24 = ', R(40)])],
      explica: '**A** cuenta solo las de 3 banderas: 24; **B** deja repetir banderas: 4 + 16 + 64 = 84; **C** no toma en cuenta el orden: 4 + 6 + 4 = 14, y **D** multiplica los tres casos: 4 · 12 · 24 = 1152.', respuesta: [R('40 señales')] }),
    ejemplo({ nivel: 3, titulo: 'Una ecuación con factoriales', enunciado: 'Se sabe que (n + 1)! ÷ (n − 1)! = 42. ¿Cuánto vale n?', datos: [D_FACT, 'n es un número natural.'],
      alternativas: [7, 21, 6, 2, 41], correcta: 6, errores: { 7: 6 + 1, 21: 42 / 2, 2: 2, 41: 42 - 1 },
      solucion: [e1('Se escribe el factorial mayor hasta que aparezca el menor, y ese factor se va.', ['(n + 1)! = (n + 1) · n · (n − 1)!']), e1('Queda (n + 1) · n = 42. Dos números seguidos que dan 42 son 7 y 6. El menor es n.', ['7 · 6 = 42', SEP, 'n = ', R(6)])],
      explica: '**A** da el factor mayor, que es n + 1 = 7; **B** divide 42 entre 2: da 21; **D** resta lo que hay dentro de los paréntesis, y esa resta siempre da 2, y **E** resta 1 a 42: da 41.', respuesta: [R('n = 6')] }),
  ];

  const claves = (k, t) => ({ escena: 'casillas', cs: Array.from({ length: 3 }, (_, i) => ({ t: i < k ? String(t[i]) : '?', sub: ['1.ª', '2.ª', '3.ª'][i] })) });
  const variaciones = {
    id: 'variaciones', titulo: 'Puestos con orden', pregunta: '¿De cuántas formas se llenan unos puestos distintos?',
    temas: ['Factorial', 'Variaciones', 'Permutaciones lineales y circulares'], pieza: PZ,
    aprendizaje: 'Si los puestos son distintos, se multiplican las opciones de cada uno: una menos cada vez si no se repite, las mismas si se repite.',
    actividad: 'Subir corredores al podio y ver cuántos quedan para el puesto siguiente.',
    lee: { tarjetas: [
      { titulo: 'Quedar primero o segundo', texto: 'En una carrera de Puno compiten varias personas y las primeras suben al podio. No es lo mismo que Ana quede primera y Beto segundo que al revés: son dos resultados distintos, aunque estén las mismas personas.' },
      { titulo: '¿Se puede repetir?', texto: 'Una persona no puede ocupar dos puestos del podio. En cambio, en la clave de un candado la misma cifra puede salir dos veces. Antes de contar, pregúntate si lo que ya se usó se puede volver a usar.' },
      { titulo: 'La fila y el podio', texto: 'Al jugar vas a ver arriba a los corredores y abajo el podio. Quien sube al podio queda gris en la fila, porque ya no está disponible. En cada escalón verás cuántas personas podían ocuparlo.', pieza: PZ, dibujo: fig({ escena: 'podio', n: 4, r: 1 }) },
    ] },
    juega: {
      pieza: PZ, consigna: 'Cambia cuántos corren y cuántos puestos tiene el podio. El número de cada escalón dice cuántos podían ocuparlo.',
      mision: { texto: 'Con 3 puestos, consigue 120 formas de llenar el podio.', logrado: v => v.r === 3 && V(v.n, v.r) === 120, bien: 'Listo: con 6 corredores, los escalones dicen 6, 5 y 4, y multiplicados dan 120.', pista: 'Deja 3 puestos y cambia cuántos corren. Mira qué pasa con el número de cada escalón.' },
      voz: 'Quien ya subió no puede subir otra vez.',
      leyenda: [{ s: n, t: 'cuántas personas corren' }, { s: r_, t: 'cuántos puestos tiene el podio' }, { s: R('formas'), t: 'maneras distintas de llenar el podio' }],
      controles: [
        { id: 'n', etiqueta: 'Corredores (n)', color: 'c-o', min: 4, max: 7, paso: 1, inicio: 4, decimales: 0 },
        { id: 'r', etiqueta: 'Puestos (r)', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => ({ datos: { escena: 'podio', n: v.n, r: v.r }, estado: {} }),
      lectura: v => (v.r === 1 ? ['un solo puesto: ', R(`${v.n} formas`)] : [baja(v.n, v.r), ' = ', R(`${fm(V(v.n, v.r))} formas`)]),
      minimo: 3,
    },
    predice: {
      pregunta: 'La clave de un candado tiene 3 cifras, una en cada rueda. Una cifra se puede repetir, como en 505, y la clave puede empezar con 0. ¿Cuántas claves distintas hay?',
      datos: ['Del 0 al 9 hay 10 cifras.', 'Importa el orden: 123 y 321 son claves distintas.'],
      voz: '¿Una cifra usada se puede volver a usar?',
      opciones: [
        { id: 'c', texto: '1000 claves', correcta: true },
        { id: 'sin', texto: '720 claves', error: 'AR19', siFuera: 'Con 10 · 9 · 8 = 720 cada cifra sale una sola vez, como las personas del podio. En el candado sí se puede repetir: 505 también vale.' },
        { id: 'suma', texto: '30 claves', error: 'AT-Y-O', siFuera: 'Viste bien que cada rueda tiene 10 cifras. Pero 30 las suma, y una clave necesita una cifra en cada una de las tres ruedas.' },
        { id: 'orden', texto: '120 claves', error: 'AR17', siFuera: 'Con 120 cada grupo de tres cifras distintas cuenta una sola vez, en cualquier orden. En una clave el orden importa, y además se puede repetir.' },
      ],
      dibujo: fig(claves(3, '505')), revelar: fig(claves(3, [10, 10, 10])),
      coincide: 'Coincide: cada rueda conserva sus 10 cifras. La cuenta es 10 · 10 · 10.',
      noCoincide: 'Revisemos: después de poner un 5 en la primera rueda, ¿cuántas cifras puede mostrar la segunda?',
    },
    mira: {
      haz: ['Gira la segunda rueda', 'Gira la tercera rueda', 'Prohíbe repetir', 'Llena todos los puestos', 'Vuelve al podio'],
      pieza: PZ, voz: 'Lo que cambia es si se puede repetir.',
      datos: { escenas: [
        { ...claves(1, [10]), hasta: 1, zona: 0 }, { ...claves(2, [10, 10]), desde: 2, hasta: 2, zona: 0 }, { ...claves(3, [10, 10, 10]), desde: 3, zona: 0 },
        { ...claves(3, [10, 9, 8]), arriba: 'sin repetir', desde: 4, hasta: 4, zona: 1 },
        { escena: 'casillas', arriba: 'cuatro libros en cuatro lugares', cs: [4, 3, 2, 1].map((t, i) => ({ t: String(t), sub: orden(4)[i] })), desde: 5, hasta: 5, zona: 1 },
        { escena: 'casillas', arriba: 'seis corredores en tres puestos', cs: [6, 5, 4].map((t, i) => ({ t: String(t), sub: orden(3)[i] })), desde: 6, zona: 1 }] },
      pasos: [
        { estado: { corte: 1 }, texto: 'La primera rueda puede mostrar cualquiera de las 10 cifras.' },
        { estado: { corte: 2 }, texto: 'La segunda también tiene 10, porque la cifra usada se puede repetir. Por cada cifra de la primera hay 10 parejas.', ecuacion: ['10 · 10 = 100'] },
        { estado: { corte: 3 }, texto: 'Con la tercera rueda pasa lo mismo: cada pareja sigue de 10 maneras.', ecuacion: ['10 · 10 · 10 = ', { sup: ['10', '3'] }, ' = ', R('1000')] },
        { estado: { corte: 4 }, texto: 'Si no se pudiera repetir, la segunda perdería una cifra y la tercera, dos. Es lo que pasaba en el podio.', ecuacion: ['10 · 9 · 8 = ', R(720)] },
        { estado: { corte: 5 }, texto: 'Si hay tantos puestos como objetos, la cuenta baja hasta 1. Se escribe con un signo: 4! se lee «cuatro factorial».', ecuacion: ['4! = 4 · 3 · 2 · 1 = ', R(24)] },
        { estado: { corte: 6 }, texto: 'En el podio de 6 corredores la cuenta se detiene antes, en el tercer puesto. Es 6! sin su parte final, que es 3!. Esa parte se quita dividiendo.', ecuacion: ['6 · 5 · 4 = ', fr('6!', '3!'), ' = ', R(120)] },
      ],
    },
    regla: {
      texto: 'Con puestos distintos, cambiar quién va en cada uno da otro resultado. Se llenan uno por uno y se multiplican sus opciones. Sin repetir, cada puesto pierde una: es una variación. Si se ordenan todos, es una permutación y se escribe n!. Si se puede repetir, ningún puesto pierde opciones: con r puestos salen nʳ.',
      ecuacion: [Vn(6, 3), ' = 6 · 5 · 4 = ', R(120), SEP, Vn(n, r_), ' = ', fr([n, '!'], ['(', n, ' − ', r_, ')!']), SEP, sub('P', '4'), ' = 4! = ', R(24)],
      condicion: 'todas las opciones sirven en todos los puestos. Si alguna no sirve en un puesto, como el 0 al empezar un número, ese puesto se cuenta primero y aparte.',
      voz: 'Primero mira si se puede repetir.', dibujo: fig({ escena: 'podio', n: 6, r: 3 }),
    },
    // UIT, comunicación del MTC del Perú sobre el Plan de Numeración (documento abierto el 23 dic 2026): «se marcará únicamente
    // los nueve (9) dígitos del número móvil con el que desea comunicarse (9YX XXX XXX)».
    // https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000A60001MSWS.docx
    mundo: {
      hecho: 'Por qué los celulares del Perú tienen nueve cifras',
      parrafos: ['En el Perú, todos los números de celular tienen nueve cifras y empiezan con 9. La primera cifra ya está fija: sirve para reconocer que es un celular. Las otras ocho son las que distinguen un número de otro.', ['En esas ocho cifras se puede repetir y el orden importa. Por eso hay lugar, como máximo, para esta cantidad de números:', { linea: [{ sup: ['10', '8'] }, ' = ', R('100 000 000')] }, 'Con una cifra menos solo alcanzaría para la décima parte, menos que los habitantes del país.']],
      pregunta: { texto: 'Si el país necesitara más números y agregara una cifra al final, con las mismas reglas, ¿qué pasaría con la cantidad máxima?', opciones: [
        { id: 'c', texto: 'Sería 10 veces la de ahora', correcta: true },
        { id: 'diez', texto: 'Aumentaría en 10 números', error: 'AT-Y-O', siFuera: 'La cifra nueva sí tiene 10 opciones. Pero se combinan con cada número que ya existe: no se agregan 10 números en total.' },
        { id: 'doble', texto: 'Sería el doble de la de ahora', error: 'AT-Y-O', siFuera: 'Aumenta mucho, es cierto. Pero sería el doble si la cifra nueva tuviera 2 opciones, y tiene 10.' }],
        porque: 'Una cifra más es un puesto más con 10 opciones: cada número de ahora sigue de 10 maneras distintas.' },
      fuente: 'Ministerio de Transportes y Comunicaciones, plan de numeración del Perú, publicado por la UIT',
    },
    ejemplos: EJ2,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4;
        if (t === 1) {
          const [[a, las]] = SIMB.resuelve, m = r.ent(4, 8), k = r.ent(3, 4), total = m ** k;
          return { enunciado: `Una clave tiene ${k} ${a}, elegidas entre ${m} ${a} distintas. ${las[0].toUpperCase() + las.slice(1)} se pueden repetir y el orden importa. ¿Cuántas claves hay?`, datos: [D_POT, D_VAR], dibujo: puestos(Array(k).fill('?'), orden(k).map(x => x.replace('º', 'ª'))),
            pasos: pasos(`Piden cuántas claves de ${k} ${a} se pueden escribir.`, [n, ' = ', O(m), ` ${a} para elegir y `, r_, ' = ', I(k), ' lugares. Se puede repetir.'], 'Los lugares son distintos, porque el orden importa. Como se puede repetir, ningún lugar pierde opciones.', e1(`Son ${k} factores iguales a ${m}.`, [Array(k).fill(m).join(' · '), ' = ', R(total)]), `Si no se pudiera repetir saldrían ${fm(V(m, k))}. Al permitirlo hay más claves, como debe ser.`), respuesta: [R(`${fm(total)} claves`)] };
        }
        if (t === 2) {
          const que = r.de(FILAS.resuelve), m = r.ent(5, 7), todos = fact(m);
          return { enunciado: `¿De cuántas formas se pueden ordenar ${m} ${que}?`, datos: [D_FACT], dibujo: puestos(Array(m).fill('?'), orden(m)),
            pasos: pasos(`Piden los órdenes de ${m} cosas distintas, usando todas.`, [n, ' = ', O(m), ' y hay ', I(m), ' lugares. Ninguna se repite.'], 'Entran todas, así que cada lugar tiene una opción menos hasta llegar a 1: es una permutación.', e1('Se multiplica desde el total hasta 1.', [`${m}! = ${baja(m, m)} = `, R(todos)]), `Con una cosa menos habría ${fm(todos / m)}. La nueva puede ir en ${m} lugares, y por eso la cantidad se multiplica por ${m}.`), respuesta: [R(`${fm(todos)} formas`)] };
        }
        if (t === 3) {
          const d = r.ent(4, 7), total = d * d;
          return { enunciado: `Con las cifras del 0 al ${d}, ¿cuántos números de dos cifras distintas se pueden formar?`, datos: ['Un número de dos cifras no empieza con 0.', D_VAR], dibujo: puestos(['?', '?'], ['decenas', 'unidades']),
            pasos: pasos('Piden cuántos números hay, y un número no puede empezar con 0.', `Del 0 al ${d} hay ${d + 1} cifras. Las dos del número tienen que ser distintas.`, 'El primer lugar tiene una condición: se llena primero. Ahí no sirve el 0. En el segundo sí sirve, pero no la cifra ya usada.', e1(`Son ${d} opciones en las decenas y otras ${d} en las unidades.`, [`${d} · ${d} = `, R(total)]), `Sin cuidar el 0 saldrían ${(d + 1) * d}: sobran los ${d} que empiezan con 0, como 01.`), respuesta: [R(`${total} números`)] };
        }
        const k = r.ent(2, 3), [en, u, que] = PREMIOS.resuelve[k], m = r.ent(k + 3, 10), total = V(m, k);
        return { enunciado: `${en} hay ${m} ${u}. Se eligen ${que}, y ${u === 'parejas' ? 'ninguna pareja gana' : 'nadie ocupa'} dos puestos. ¿De cuántas formas?`, datos: [D_VAR], dibujo: puestos(Array(k).fill('?'), orden(k)),
          pasos: pasos(`Piden de cuántas formas se llenan ${k} puestos distintos.`, [n, ' = ', O(m), ` ${u} y `, r_, ' = ', I(k), ' puestos.'], 'Los puestos son distintos, así que el orden importa. Quien ya ocupa uno no puede ocupar otro: cada puesto tiene una opción menos.', e1(`Son ${k} factores, desde ${m} hacia abajo.`, [Vn(m, k), ` = ${baja(m, k)} = `, R(total)]), `Es menos que ${fm(m ** k)}, lo que saldría si se pudieran repetir. Tiene sentido.`), respuesta: [R(`${fm(total)} formas`)] };
      },
    },
    // Tipos (semilla % 4): 0 puestos sin repetir · 1 clave con repetición · 2 ordenar todos · 3 números de tres cifras con el 0.
    ahoraTu: {
      pieza: PZ, voz: '¿Puestos distintos? ¿Se puede repetir?',
      generar(s) {
        const r = azar(s), t = s % 4;
        if (t === 1) {
          const [a, las] = r.de(SIMB.ahora);
          const { c: q, ops } = conOpciones(() => ({ m: r.ent(4, 9), k: r.ent(3, 4) }), q => opciones(q.m ** q.k, [
            { id: 'sin', valor: V(q.m, q.k), error: 'AR19', siFuera: v => `Los lugares se multiplican, sí. Pero ${v} quita una opción en cada lugar, y aquí se puede repetir.` },
            { id: 'suma', valor: q.m * q.k, error: 'AT-Y-O', siFuera: v => `Viste bien que cada lugar tiene ${q.m} opciones. Pero ${v} las suma, y una clave lleva una en cada lugar: se multiplican.` },
            { id: 'vuelta', valor: q.k ** q.m, error: 'AT-BASE', siFuera: v => `Es una potencia, pero para llegar a ${v} se cambió la base. Los factores son los ${q.k} lugares, y cada uno vale ${q.m}.` },
          ], con('claves')));
          return { pregunta: `Una clave tiene ${q.k} ${a} entre ${q.m}. ${las[0].toUpperCase() + las.slice(1)} se pueden repetir y el orden importa. ¿Cuántas claves hay?`, datos: [D_POT, D_VAR], dibujo: puestos(Array(q.k).fill('?'), orden(q.k)), opciones: ops,
            solucion: { texto: `Ningún lugar pierde opciones: son ${q.k} factores iguales a ${q.m}.`, ecuacion: [`${Array(q.k).fill(q.m).join(' · ')} = `, R(q.m ** q.k)] } };
        }
        if (t === 2) {
          const que = r.de(FILAS.ahora);
          const { c: q, ops } = conOpciones(() => ({ m: r.ent(5, 7) }), q => opciones(fact(q.m), [
            { id: 'pot', valor: q.m ** q.m, error: 'AR19', siFuera: v => `Son ${q.m} lugares, sí. Pero ${v} deja que lo mismo ocupe varios lugares a la vez, y cada uno se usa una sola vez.` },
            { id: 'suma', valor: q.m * (q.m + 1) / 2, error: 'AT-Y-O', siFuera: v => `Bajaste de uno en uno, y está bien. Pero ${v} sale de sumar esos números, y los lugares se llenan uno tras otro: se multiplican.` },
            { id: 'cuad', valor: q.m ** 2, error: 'AT-ETAPA', siFuera: v => `${v} multiplica solo dos cantidades, ${q.m} por ${q.m}. Falta llenar todos los lugares, y cada uno pierde una opción.` },
          ], con('formas')));
          return { pregunta: `¿De cuántas formas se pueden ordenar ${q.m} ${que}?`, datos: [D_FACT], opciones: ops, solucion: { texto: 'Entran todos: cada lugar tiene una opción menos, hasta llegar a 1.', ecuacion: [`${q.m}! = ${baja(q.m, q.m)} = `, R(fact(q.m))] } };
        }
        if (t === 3) {
          const { c: q, ops } = conOpciones(() => ({ d: r.ent(4, 8) }), q => opciones(tresCifras(q.d), [
            { id: 'cero', valor: V(q.d + 1, 3), error: 'AT-CERO', siFuera: v => `Cuidaste que no se repitan, pero ${v} incluye los que empiezan con 0, como 012, y esos no tienen tres cifras.` },
            { id: 'rep', valor: q.d * (q.d + 1) ** 2, error: 'AR19', siFuera: v => `Cuidaste que no empiece con 0, pero ${v} deja repetir cifras, y piden que sean distintas.` },
            { id: 'nunca', valor: V(q.d, 3), error: 'AT-CERO', siFuera: v => `Quitar el 0 del primer lugar está bien. Pero ${v} lo quita de todos, y sí puede ir en el medio o al final.` },
          ], con('números')));
          return { pregunta: `Con las cifras del 0 al ${q.d}, ¿cuántos números de tres cifras distintas se pueden formar?`, datos: [D_NUM, D_VAR], dibujo: puestos(['?', '?', '?'], ['cientos', 'decenas', 'unidades']), opciones: ops,
            solucion: { texto: `En los cientos no sirve el 0: ${q.d} opciones. En las decenas vuelve el 0 y sale la usada: ${q.d}. En las unidades quedan ${q.d - 1}.`, ecuacion: [`${q.d} · ${q.d} · ${q.d - 1} = `, R(tresCifras(q.d))] } };
        }
        const k = r.ent(2, 4), [en, u, que] = PREMIOS.ahora[k];
        const { c: q, ops } = conOpciones(() => { const m = r.ent(k + 2, 9); return k === 2 && m === 7 ? null : { m }; }, q => opciones(V(q.m, k), [
          { id: 'comb', valor: C(q.m, k), error: 'AR17', siFuera: v => `${v} cuenta grupos de ${k} sin decir quién ocupa cada puesto. Los puestos son distintos: cada orden es otro resultado.` },
          { id: 'pot', valor: q.m ** k, error: 'AR19', siFuera: v => `Multiplicar está bien, pero ${v} deja que la misma persona ocupe dos puestos. Quien ya tiene uno sale de la lista.` },
          { id: 'suma', valor: Array.from({ length: k }, (_, j) => q.m - j).reduce((a, b) => a + b, 0), error: 'AT-Y-O', siFuera: v => `Bajaste bien una opción por puesto, pero ${v} las suma. Los puestos se llenan uno después de otro: se multiplican.` },
        ], con('formas')));
        return { pregunta: `${en} hay ${q.m} ${u}. ${k === 4 ? 'Se eligen' : 'Se reparten'} ${que}; nadie puede tener dos ${k === 4 ? 'cargos' : k === 2 ? 'medallas, y no hay empates' : 'puestos, y no hay empates'}. ¿De cuántas formas?`, datos: [D_VAR], dibujo: puestos(Array(k).fill('?'), orden(k)), opciones: ops,
          solucion: { texto: `Son ${k} puestos distintos, y cada uno tiene una opción menos que el anterior.`, ecuacion: [Vn(q.m, k), ` = ${baja(q.m, k)} = `, R(V(q.m, k))] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 3: alrededor de una mesa redonda ----------
  // Objeto: una mesa redonda con cuatro amigos. Cambia: quién se sienta dónde y el giro. · Permanece: la mesa modelo. ·
  // Progresa: el mismo orden visto desde otro asiento. · Se reserva: cuántas rondas hay con cinco. · Debe verse: girar
  // conserva los vecinos de cada uno; el reflejo los cambia de lado.
  const D_RONDA = 'Ronda de n personas distintas: (n − 1)! formas. Girar no da otra forma; el reflejo sí.';
  const D_ASIENTO = 'Si los asientos tienen número, cada uno es un puesto distinto: n! formas.';
  const D_GIRO = 'Dos formas son la misma si una sale de girar la otra. Su reflejo es otra forma.';
  const D_PULSERA = 'Pulsera de n cuentas distintas (3 o más), que se gira y se voltea: (n − 1)! ÷ 2 formas.';
  const girar = (xs, g) => xs.map((_, i) => xs[(i - g + xs.length) % xs.length]);
  const ORD4 = ['BCD', 'BDC', 'CBD', 'CDB', 'DBC', 'DCB'];
  const miMesa = v => girar(['A', ...v.orden], v.g);
  const vec = (xs, q) => { const i = xs.indexOf(q), k = xs.length; return { izq: xs[(i + 1) % k], der: xs[(i - 1 + k) % k] }; };   // mirando al centro
  const cinco = ['A', 'B', 'C', 'D', 'E'];
  const RONDAS = { ahora: ['amigas se sientan a almorzar en una mesa redonda', 'vecinos se sientan a conversar en una mesa redonda', 'niños se toman de las manos y hacen una ronda, mirando al centro'], resuelve: ['primos se sientan en una mesa redonda', 'scouts se sientan alrededor de una fogata'] };

  comprobar('ejemplos de la idea 3', [[fact(3), 6], [fact(6), 720], [fact(4), 24], [fact(2), 2], [fact(7), 5040], [fact(4) / 2, 12], [fact(3) * fact(4), 144], [fact(5), 120], [fact(5) - fact(4), 96], [fact(2), 2],
    [fact(3) * fact(4), 144], [fact(4), 24], [fact(5) / 2, 60], [fact(4) * 5, 120], [fact(6) / fact(5), 6]]);
  const EJ3 = [
    ejemplo({ nivel: 1, titulo: 'Cuatro en la mesa', enunciado: '¿De cuántas formas distintas se pueden sentar 4 personas en una mesa redonda con asientos iguales?', datos: [D_GIRO, D_RONDA], figura: ronda([{ orden: ['?', '?', '?', '?'] }]),
      solucion: [e1('Una persona se queda fija para que la mesa no gire. Las otras 3 se ordenan en los asientos que quedan.', ['(4 − 1)! = 3! = ', R(6)])], respuesta: [R('6 formas')] }),
    ejemplo({ nivel: 1, titulo: 'Alrededor de la fogata', enunciado: 'Siete scouts se sientan alrededor de una fogata. ¿De cuántas formas distintas pueden hacerlo?', datos: [D_GIRO, D_RONDA],
      solucion: [e1('Es una ronda: se fija a un scout y se ordenan los otros 6.', ['(7 − 1)! = 6! = ', R(720)])], respuesta: [R('720 formas')] }),
    ejemplo({ nivel: 1, titulo: 'Asientos con número', enunciado: 'Una mesa redonda tiene 4 asientos numerados del 1 al 4, y cada persona recibe uno. ¿De cuántas formas se pueden sentar 4 personas?', datos: [D_ASIENTO],
      solucion: [e1('Aquí girar sí cambia algo: cada persona pasa a tener otro número. Los asientos son puestos distintos.', ['4! = 4 · 3 · 2 · 1 = ', R(24)])], respuesta: [R('24 formas')] }),
    ejemplo({ nivel: 1, titulo: 'Ronda de tres', enunciado: 'Ana, Beto y Ceci hacen una ronda mirando al centro. ¿Cuántas rondas distintas pueden formar?', datos: [D_GIRO, D_RONDA],
      solucion: [e1('Se fija a Ana. A su izquierda puede ir Beto o Ceci: son dos rondas, una reflejo de la otra.', ['(3 − 1)! = 2! = ', R(2)])], respuesta: [R('2 rondas')] }),
    ejemplo({ nivel: 1, titulo: 'De la cantidad a las personas', enunciado: 'Un grupo puede formar 5040 rondas distintas. ¿Cuántas personas tiene?', datos: [D_RONDA, '7! = 5040'],
      solucion: [e1('La ronda tiene una persona más que el factorial, porque una se queda fija.', ['(', n, ' − 1)! = 7!', SEP, n, ' = ', R(8)])], respuesta: [R('8 personas')] }),
    ejemplo({ nivel: 2, titulo: 'Una pulsera de cinco', enunciado: 'Con 5 cuentas de colores distintos se arma una pulsera, que se puede girar y voltear. ¿Cuántas pulseras distintas se pueden hacer?', datos: [D_PULSERA],
      solucion: [e1('Si solo se pudiera girar, sería una ronda.', ['(5 − 1)! = 24']), e1('Al voltearla, cada ronda se ve como su reflejo: las dos son la misma pulsera.', ['24 ÷ ', H(2), ' = ', R(12)])], respuesta: [R('12 pulseras')] }),
    ejemplo({ nivel: 2, titulo: 'Dos rondas a la vez', enunciado: 'En el patio, 4 niños hacen una ronda y 5 niñas hacen otra. ¿De cuántas formas distintas pueden quedar las dos rondas?', datos: [D_GIRO, D_RONDA],
      solucion: [e1('Cada ronda se cuenta por separado.', ['3! = 6', SEP, '4! = 24']), e1('Cada ronda de niños puede darse con cada ronda de niñas: son dos etapas y se multiplican.', ['6 · 24 = ', R(144)])], respuesta: [R('144 formas')] }),
    ejemplo({ nivel: 2, titulo: 'La silla de la abuela', enunciado: 'En una mesa redonda, la abuela siempre usa la silla que está junto a la puerta. Otras 5 personas ocupan los demás asientos. ¿De cuántas formas?', datos: [D_FACT, 'En el dibujo, A es la abuela.'], figura: ronda([{ orden: ['A', '?', '?', '?', '?', '?'], marca: ['A'] }]),
      solucion: [e1('La abuela ya está fija en su silla, y desde ella los otros 5 asientos quedan distinguidos.'), e1('Se ordenan las otras 5 personas.', ['5! = ', R(120)])], respuesta: [R('120 formas')] }),
    ejemplo({ nivel: 2, titulo: 'Fila contra ronda', enunciado: 'Cinco personas pueden ponerse en fila o hacer una ronda. ¿Cuántas formas más hay en fila que en ronda?', datos: ['En fila: n! formas.', D_RONDA],
      solucion: [e1('Se calcula cada cantidad.', ['5! = 120', SEP, '4! = 24']), e1('Se comparan restando.', ['120 − 24 = ', R(96)])], respuesta: [R('96 formas más')] }),
    ejemplo({ nivel: 2, titulo: 'Frente a frente', enunciado: 'Cuatro personas se sientan en una mesa redonda de 4 asientos iguales. Ana y Beto quieren quedar frente a frente. ¿De cuántas formas distintas?', datos: [D_GIRO], figura: ronda([{ orden: ['A', '?', 'B', '?'], marca: ['A', 'B'] }]),
      solucion: [e1('Se fija a Ana. El asiento de Beto ya está decidido: el de enfrente.'), e1('Quedan 2 personas para los 2 asientos libres.', ['2! = ', R(2)])], respuesta: [R('2 formas')] }),
    // Nivel 3. Letras: A, E, C, D, B.
    ejemplo({ nivel: 3, titulo: 'Chicos y chicas alternados', enunciado: 'En una mesa redonda se sientan 4 chicos y 4 chicas, de modo que nunca queden juntas dos personas del mismo grupo. ¿De cuántas formas distintas?', datos: [D_GIRO, D_RONDA, D_FACT],
      alternativas: [144, 576, 5040, 36, 1152], correcta: 144, errores: { 576: 24 * 24, 5040: fact(7), 36: 6 * 6, 1152: 2 * 24 * 24 },
      solucion: [e1('Los 4 chicos se sientan primero, dejando un lugar entre cada dos. Es una ronda.', ['3! = 6']), e1('Con los chicos sentados, los 4 lugares que quedan ya se distinguen entre sí: las chicas se ordenan en ellos.', ['6 · 4! = 6 · 24 = ', R(144)])],
      explica: '**B** no fija a nadie: 4! · 4! = 576; **C** no pide que se alternen: 7! = 5040; **D** trata las dos vueltas como rondas: 3! · 3! = 36, y **E** los pone en fila: 2 · 576 = 1152.', respuesta: [R('144 formas')] }),
    ejemplo({ nivel: 3, titulo: 'Los que presiden', enunciado: 'Seis personas se sientan en una mesa redonda de 6 asientos iguales. La directora y el alcalde deben quedar frente a frente. ¿De cuántas formas distintas?', datos: [D_GIRO, D_FACT],
      alternativas: [120, 48, 720, 12, 24], correcta: 24, errores: { 120: fact(5), 48: 2 * 24, 720: fact(6), 12: 24 / 2 },
      solucion: [e1('Se fija a la directora. El alcalde va enfrente: tiene un solo asiento posible.'), e1('Las otras 4 personas se ordenan en los 4 asientos libres.', ['4! = ', R(24)])],
      explica: '**A** no pone la condición: 5! = 120; **B** multiplica por 2 al cambiarlos de lugar, pero ese cambio es girar media vuelta: 48; **C** cuenta una fila: 6! = 720, y **D** divide entre 2 como en una pulsera: 12.', respuesta: [R('24 formas')] }),
    ejemplo({ nivel: 3, titulo: 'La pulsera de seis', enunciado: 'Una artesana tiene 6 cuentas de colores distintos y las usa todas en una pulsera, que se puede girar y voltear. ¿Cuántas pulseras distintas puede hacer?', datos: [D_PULSERA, D_FACT],
      alternativas: [120, 720, 60, 360, 30], correcta: 60, errores: { 120: fact(5), 720: fact(6), 360: fact(6) / 2, 30: fact(5) / 4 },
      solucion: [e1('Sin voltear, son las rondas de 6 cuentas.', ['(6 − 1)! = 120']), e1('Al voltear la pulsera, dos rondas que son reflejo una de la otra quedan iguales.', ['120 ÷ ', H(2), ' = ', R(60)])],
      explica: '**A** no junta la pulsera con su reverso: 120; **B** cuenta filas: 6! = 720; **D** junta los reversos, pero no los giros: 720 ÷ 2 = 360, y **E** divide dos veces entre 2: da 30.', respuesta: [R('60 pulseras')] }),
    ejemplo({ nivel: 3, titulo: 'Un asiento vacío', enunciado: 'Una mesa redonda tiene 6 asientos iguales. Se sientan 5 personas y un asiento queda vacío. ¿De cuántas formas distintas pueden quedar?', datos: [D_RONDA], figura: ronda([{ orden: ['?', '?', '?', '?', '?', ''] }]),
      alternativas: [24, 720, 144, 120, 60], correcta: 120, errores: { 24: fact(4), 720: fact(6), 144: 24 * 6, 60: 120 / 2 },
      solucion: [e1('El asiento vacío es único: se distingue de las personas. La mesa se cuenta como una ronda de 6 cosas distintas.'), e1('Se fija el asiento vacío y se ordenan las 5 personas.', ['(6 − 1)! = 5! = ', R(120)])],
      explica: '**A** olvida el asiento vacío: 4! = 24; **B** cuenta una fila de 6: da 720; **C** cuenta las rondas de 5 personas y mete el asiento vacío en 6 huecos, pero entre 5 personas hay solo 5 huecos: 24 · 6 = 144, y **E** junta las mesas con su reflejo: 60.', respuesta: [R('120 formas')] }),
    ejemplo({ nivel: 3, titulo: 'Llega una persona más', enunciado: 'Un grupo hace una ronda. Llega una persona más y la cantidad de rondas posibles queda multiplicada por 6. ¿Cuántas personas había al comienzo?', datos: [D_RONDA, 'n es la cantidad de personas del comienzo.', D_FACT],
      alternativas: [7, 6, 5, 120, 720], correcta: 6, errores: { 7: 6 + 1, 5: 6 - 1, 120: fact(5), 720: fact(6) },
      solucion: [e1('Al comienzo había (n − 1)! rondas. Con una persona más hay n!.', ['n! ÷ (n − 1)! = ', n]), e1('Ese cociente es la cantidad por la que se multiplicó.', [n, ' = ', R(6)])],
      explica: '**A** da las personas que hay después de la llegada, 7; **C** resta la persona fija: da 5; **D** da las rondas que había con 6 personas: 5! = 120, y **E** da las rondas que hay con 7: 6! = 720.', respuesta: [R('6 personas')] }),
  ];

  const circular = {
    id: 'circular', titulo: 'Alrededor de una mesa redonda', pregunta: '¿Cuándo dos rondas son en realidad la misma?',
    temas: ['Permutaciones lineales y circulares'], pieza: PZ,
    aprendizaje: 'En una ronda, girar a todos no da otra forma; por eso se deja fija a una persona y se ordenan las demás.',
    actividad: 'Girar una mesa y cambiar de lugar a los amigos hasta tener otra ronda.',
    lee: { tarjetas: [
      { titulo: 'Sin cabecera', texto: 'Cuatro amigos almuerzan en una mesa redonda y todos los asientos son iguales. No hay un primer asiento ni una cabecera. Lo único que cada uno nota es quién está a su izquierda y quién a su derecha.' },
      { titulo: 'La misma forma', texto: 'Si todos se corren un asiento hacia el mismo lado, cada uno conserva a su vecino de la izquierda y al de la derecha. Por eso decimos que la mesa solo giró: es la misma forma de sentarse.' },
      { titulo: 'Dos mesas para comparar', texto: 'Al jugar vas a ver dos mesas desde arriba. La primera es el modelo y no cambia. En la segunda puedes girar a todos o cambiar el orden. Compara los vecinos de A en las dos.', pieza: PZ, dibujo: ronda([{ orden: ['A', 'B', 'C', 'D'], rotulo: 'modelo', marca: ['A'] }]) },
    ] },
    juega: {
      pieza: PZ, consigna: 'Las mesas se ven desde arriba y todos miran al centro. Gira tu mesa o cambia el orden, y compara los vecinos de A.',
      mision: { texto: 'Logra que A tenga los mismos dos vecinos del modelo, pero cambiados de lado.', logrado: v => v.orden === 'DCB', bien: 'Listo: los vecinos de A cambiaron de lado. Es el reflejo, y es otra ronda.', pista: 'En el modelo, B está a la izquierda de A. Pásalo al otro lado.' },
      voz: 'Al girar, ¿alguien cambia de vecino?',
      leyenda: [{ s: H('A'), t: 'la persona que sirve para comparar' }, { s: O('B C D'), t: 'los demás amigos' }],
      controles: [
        { id: 'orden', etiqueta: 'Desde A, como gira el reloj', opciones: ORD4.map(t => ({ valor: t, texto: t.split('').join(' ') })), inicio: 'BCD' },
        { id: 'g', etiqueta: 'Girar asientos', min: 0, max: 3, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: v => ({ datos: { escena: 'ronda', mesas: [{ orden: ['A', 'B', 'C', 'D'], rotulo: 'modelo', marca: ['A'] }, { orden: miMesa(v), rotulo: 'tu mesa', marca: ['A'] }] }, estado: {} }),
      lectura: v => { const w = vec(miMesa(v), 'A'); return [H('A'), ': ', O(w.izq), ' a su izquierda, ', O(w.der), v.orden === 'BCD' ? ' a su derecha. Misma ronda' : ' a su derecha. Otra ronda']; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Cinco amigos se sientan en una mesa redonda con 5 asientos iguales. Girar a todos no cuenta como otra forma. ¿De cuántas formas distintas pueden sentarse?',
      datos: ['En fila, 5 personas se ordenan de 120 formas.', 'Una mesa y su reflejo cuentan como dos formas distintas.'],
      voz: '¿Cuántas filas salen de una misma mesa?',
      opciones: [
        { id: 'c', texto: '24 formas', correcta: true },
        { id: 'fila', texto: '120 formas', error: 'AT-CIRCULAR', siFuera: 'Así se cuentan las filas, y son 120. En la mesa no hay un primer asiento: la misma ronda se repite cada vez que todos se corren un lugar.' },
        { id: 'reflejo', texto: '12 formas', error: 'AT-REFLEJO', siFuera: 'Juntaste bien los giros, pero 12 junta también cada mesa con su reflejo. Los datos dicen que son dos formas distintas.' },
        { id: 'n', texto: '5 formas', error: 'AT-CIRCULAR', siFuera: 'Hay 5 maneras de girar una misma mesa, y todas son la misma forma. Se pide cuántas mesas hay de verdad distintas.' },
      ],
      dibujo: ronda([{ orden: ['?', '?', '?', '?', '?'] }]), revelar: ronda([{ orden: ['A', '?', '?', '?', '?'], marca: ['A'], rotulo: 'A no se mueve' }]),
      coincide: 'Coincide: cada mesa se repite 5 veces entre las 120 filas, una por giro.',
      noCoincide: 'Revisemos: gira una mesa de 5 personas. ¿Cuántas veces la contarías si la leyeras como fila?',
    },
    mira: {
      haz: ['Siéntalos en la mesa', 'Deja quieta a una persona'],
      pieza: PZ, voz: 'De la fila a la ronda.',
      datos: { escenas: [
        { escena: 'fila', personas: cinco.map(t => ({ t })), hasta: 1, zona: 0 },
        { escena: 'ronda', mesas: [0, 1, 2, 3, 4].map(g => ({ orden: girar(cinco, g), marca: ['A'] })), desde: 2, hasta: 2, zona: 0 },
        { escena: 'ronda', mesas: [{ orden: ['A', '?', '?', '?', '?'], marca: ['A'], rotulo: 'A se queda en su asiento' }], desde: 3, zona: 0 }] },
      pasos: [
        { estado: { corte: 1 }, texto: 'En una fila hay un primer lugar, un segundo y así hasta el quinto. Son puestos distintos.', ecuacion: ['5! = 120'] },
        { estado: { corte: 2 }, texto: 'Estas cinco mesas salen de girar la primera. Nadie cambia de vecinos. Son una sola ronda, contada 5 veces.', ecuacion: ['120 ÷ ', H(5), ' = ', R(24)] },
        { estado: { corte: 3 }, texto: 'Hay un camino más corto. Se deja quieta a una persona, para que la mesa no gire, y se ordenan las otras 4.', ecuacion: ['4! = ', R(24)] },
      ],
    },
    regla: {
      texto: 'En una permutación circular (una ronda), girar a todos no da otra forma. Cada ronda aparece una vez por asiento entre las filas: por eso se divide entre n. Es lo mismo que dejar fija a una persona y ordenar a las demás. Si los asientos tienen número, girar sí cambia algo, y la cuenta es n!.',
      ecuacion: [sub('P', 'c'), ' = ', fr([n, '!'], [n]), ' = (', n, ' − 1)!', SEP, 'con 5: 4! = ', R(24)],
      condicion: 'las personas son distintas y solo girar da la misma forma. En una pulsera, que también se voltea, cada ronda se junta con su reflejo: ahí se divide, además, entre 2.',
      voz: 'Fija a una persona y ordena a las demás.', dibujo: ronda([{ orden: ['A', '?', '?', '?', '?'], marca: ['A'], rotulo: 'una fija y 4 por ordenar' }]),
    },
    // Biblioteca Dag Hammarskjöld de la ONU, Ask UN, faq/14612, abierta el 23 dic 2026: «the Secretary-General draws lots to
    // determine which delegation will occupy the first seat in the General Assembly Hall […] The seating order then follows the
    // English alphabetical order of country names […] For the 81st session, Morocco was selected to occupy the first seat».
    // https://ask.un.org/faq/14612
    mundo: {
      hecho: 'En la ONU, un sorteo mueve a todos los países',
      parrafos: ['En la Asamblea General de las Naciones Unidas, los países se sientan siguiendo el orden alfabético de sus nombres en inglés. Pero ninguno tiene siempre el primer asiento: cada año se sortea qué país lo ocupa.', 'En el sorteo de 2025 salió Níger y en el de 2026, Marruecos. Desde el país sorteado sigue la lista, y después del último nombre se vuelve al primero. Es una ronda que solo gira: Perú siempre va después de Paraguay y antes de Filipinas.'],
      pregunta: { texto: 'Si la lista se mira como una ronda, sin importar quién ocupa el primer asiento, ¿cuántos órdenes distintos puede dar el sorteo?', opciones: [
        { id: 'c', texto: 'Uno solo', correcta: true },
        { id: 'paises', texto: 'Uno por cada país', error: 'AT-CIRCULAR', siFuera: 'Hay un comienzo posible por cada país, es cierto. Pero al mirar la lista como ronda, cambiar el comienzo es solo girarla.' },
        { id: 'dos', texto: 'Dos: el orden y su reflejo', error: 'AT-REFLEJO', siFuera: 'Un orden y su reflejo son rondas distintas, es cierto. Pero el sorteo no invierte la lista: siempre sigue el alfabeto hacia adelante.' }],
        porque: 'El sorteo cambia dónde empieza la lista, no quién va después de quién. Todos conservan a sus vecinos de lista.' },
      fuente: 'Biblioteca Dag Hammarskjöld de la ONU, «How are UN Member States seated in the General Assembly?»',
    },
    ejemplos: EJ3,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4;
        if (t === 1) {
          const m = r.ent(5, 7), todos = fact(m);
          return { enunciado: `Una mesa redonda tiene ${m} asientos numerados. Se sientan ${m} personas, una en cada asiento. ¿De cuántas formas distintas pueden hacerlo?`, datos: [D_ASIENTO, D_RONDA],
            pasos: pasos('Piden las formas de sentarse, y cada asiento tiene su número.', [n, ' = ', O(m), ' personas y ', I(m), ' asientos numerados.'], 'Hay que mirar si girar cambia algo. Aquí sí: al girar, cada persona pasa a otro número. Los asientos son puestos distintos, como en una fila.', e1('Se ordenan todas las personas.', [`${m}! = ${baja(m, m)} = `, R(todos)]), `Si los asientos fueran iguales, serían ${fm(todos / m)}: cada ronda se repite aquí ${m} veces.`), respuesta: [R(`${fm(todos)} formas`)] };
        }
        if (t === 2) {
          const m = r.de([4, 7, 8]), total = fact(m - 1) / 2;
          return { enunciado: `Con ${m} llaves distintas en un llavero circular, que se puede girar y voltear, ¿cuántos órdenes distintos hay?`, datos: [D_PULSERA.replace('Pulsera de n cuentas distintas', 'Aro de n objetos distintos')],
            pasos: pasos('Piden los órdenes que se ven distintos en un aro que se gira y se voltea.', [n, ' = ', O(m), ' llaves distintas.'], 'Girar el aro no da otro orden: es una ronda. Voltearlo tampoco: cada orden es el mismo que su reflejo. Hay que dividir, además, entre 2.', e1('Primero la ronda y después el reflejo.', [`(${m} − 1)! = ${fact(m - 1)}`, SEP, `${fact(m - 1)} ÷ `, H(2), ' = ', R(total)]), 'En una mesa no se divide entre 2, porque las personas no se pueden voltear como el aro.'), respuesta: [R(`${total} órdenes`)] };
        }
        if (t === 3) {
          const k = r.de([3, 5, 6]), total = fact(k - 1) * fact(k);
          return { enunciado: `En una mesa redonda se sientan ${k} profesores y ${k} alumnos. Nunca quedan juntos dos profesores ni dos alumnos. ¿De cuántas formas distintas?`, datos: [D_GIRO, D_RONDA, D_FACT],
            pasos: pasos('Piden las formas de sentarse alternando un profesor y un alumno.', `Son ${k} profesores y ${k} alumnos, todos distintos. Girar no da otra forma.`, 'Primero se sientan los profesores, dejando un lugar entre cada dos: es una ronda. Después, los lugares libres ya se distinguen entre sí, y los alumnos se ordenan en ellos.', e1('Se multiplican las dos etapas.', [`${fact(k - 1)} · ${fact(k)} = `, R(total)]), `No se fija también a un alumno: la mesa dejó de girar cuando se fijó al primer profesor.`), respuesta: [R(`${fm(total)} formas`)] };
        }
        const que = r.de(RONDAS.resuelve), m = r.de([6, 8, 9]), total = fact(m - 1);
        return { enunciado: `${m} ${que}. Girar a todos no cuenta como otra forma. ¿De cuántas formas distintas pueden quedar?`, datos: [D_RONDA], dibujo: ronda([{ orden: Array(m).fill('?') }]),
          pasos: pasos('Piden cuántas rondas distintas hay.', [n, ' = ', O(m), ' personas distintas, y girar no cambia nada.'], 'En una ronda no hay primer asiento. Se deja fija a una persona para que la mesa no gire y se ordenan las demás.', e1(`Quedan ${m - 1} personas por ordenar.`, [`(${m} − 1)! = ${m - 1}! = `, R(total)]), `En fila serían ${fm(fact(m))}, que es ${m} veces más: una vez por cada giro.`), respuesta: [R(`${fm(total)} formas`)] };
      },
    },
    // Tipos (semilla % 4): 0 ronda · 1 asientos numerados · 2 pulsera · 3 alternados.
    ahoraTu: {
      pieza: PZ, voz: '¿Girar cambia algo en este caso?',
      generar(s) {
        const r = azar(s), t = s % 4;
        if (t === 1) {
          const { c: q, ops } = conOpciones(() => ({ m: r.ent(5, 7) }), q => opciones(fact(q.m), [
            { id: 'ronda', valor: fact(q.m - 1), error: 'AT-CIRCULAR', siFuera: v => `La mesa es redonda, pero ${v} supone que girar no cambia nada. Aquí los asientos tienen número: al girar, cada persona queda en otro.` },
            { id: 'pot', valor: q.m ** 2, error: 'AT-ETAPA', siFuera: v => `${v} multiplica personas por asientos, como si se sentara una sola. Hay que llenar todos los asientos, uno después de otro.` },
            { id: 'doble', valor: 2 * fact(q.m), error: 'AT-REFLEJO', siFuera: v => `Los asientos se cuentan bien, pero ${v} duplica la cantidad. El reflejo de cada forma ya está incluido entre los órdenes.` },
          ], con('formas')));
          return { pregunta: `En una reunión hay una mesa redonda con ${q.m} asientos numerados, y cada una de las ${q.m} personas ocupa uno. ¿De cuántas formas distintas pueden quedar?`, datos: [D_ASIENTO, D_RONDA], opciones: ops,
            solucion: { texto: 'Los asientos tienen número: son puestos distintos y girar sí cambia algo.', ecuacion: [`${q.m}! = `, R(fact(q.m))] } };
        }
        if (t === 2) {
          const que = r.de([['cuentas de colores distintos', 'una pulsera'], ['semillas distintas', 'un collar sin broche']]);
          const { c: q, ops } = conOpciones(() => ({ m: r.de([4, 7, 8]) }), q => opciones(fact(q.m - 1) / 2, [
            { id: 'ronda', valor: fact(q.m - 1), error: 'AT-REFLEJO', siFuera: v => `Juntaste bien los giros, pero ${v} cuenta aparte cada orden y su reflejo. Al voltear la pieza son el mismo.` },
            { id: 'fila', valor: fact(q.m), error: 'AT-CIRCULAR', siFuera: v => `${v} cuenta órdenes en fila. En un aro no hay primera pieza: falta juntar los giros y los reflejos.` },
            { id: 'solo', valor: fact(q.m) / 2, error: 'AT-CIRCULAR', siFuera: v => `Dividir entre 2 por el reflejo está bien, pero ${v} sale de las filas. Falta juntar los giros.` },
          ], con('formas')));
          return { pregunta: `Con ${q.m} ${que[0]}, usando todas, se arma ${que[1]} que se puede girar y voltear. ¿De cuántas formas distintas puede quedar?`, datos: [D_PULSERA], opciones: ops,
            solucion: { texto: 'Es una ronda y, además, cada orden se junta con su reflejo.', ecuacion: [`(${q.m} − 1)! ÷ `, H(2), ` = ${fact(q.m - 1)} ÷ 2 = `, R(fact(q.m - 1) / 2)] } };
        }
        if (t === 3) {
          const [a, b] = r.de([['peruanos', 'bolivianos'], ['violinistas', 'guitarristas'], ['abuelos', 'nietos']]);
          const { c: q, ops } = conOpciones(() => ({ k: r.de([3, 5, 6]) }), q => opciones(fact(q.k - 1) * fact(q.k), [
            { id: 'nadie', valor: fact(q.k) ** 2, error: 'AT-CIRCULAR', siFuera: v => `Ordenar cada grupo está bien, pero ${v} no deja fija a ninguna persona, y cuenta la misma mesa varias veces, girada.` },
            { id: 'dos', valor: fact(q.k - 1) ** 2, error: 'AT-CIRCULAR', siFuera: v => `Fijar a una persona está bien, pero para llegar a ${v} se fija una de cada grupo. Con una basta: la mesa ya no gira.` },
            { id: 'libre', valor: fact(2 * q.k - 1), error: 'AT-SIN-CONDICION', siFuera: v => `La cuenta de la ronda está bien, pero ${v} son todas las mesas. Falta pedir que los dos grupos se alternen.` },
          ], con('formas')));
          return { pregunta: `En una mesa redonda se sientan ${q.k} ${a} y ${q.k} ${b}, de modo que nunca queden juntas dos personas del mismo grupo. Girar no da otra forma. ¿Cuántas formas hay?`, datos: [D_RONDA, D_FACT], opciones: ops,
            solucion: { texto: `Un grupo se sienta en ronda, dejando lugares. El otro se ordena en esos ${q.k} lugares, que ya se distinguen.`, ecuacion: [`${fact(q.k - 1)} · ${fact(q.k)} = `, R(fact(q.k - 1) * fact(q.k))] } };
        }
        const que = r.de(RONDAS.ahora);
        const { c: q, ops } = conOpciones(() => ({ m: r.de([6, 7, 8, 9]) }), q => opciones(fact(q.m - 1), [
          { id: 'fila', valor: fact(q.m), error: 'AT-CIRCULAR', siFuera: v => `${v} cuenta filas. En la ronda no hay primer lugar: cada una se repite ${q.m} veces, una por giro.` },
          { id: 'reflejo', valor: fact(q.m - 1) / 2, error: 'AT-REFLEJO', siFuera: v => `Los giros están bien juntados, pero ${v} junta también los reflejos. Aquí el reflejo cambia a los vecinos de lado: es otra forma.` },
          { id: 'menos', valor: fact(q.m - 2), error: 'AT-CIRCULAR', siFuera: v => `Dejar fija a una persona está bien, pero ${v} deja fijas a dos. Con una sola la mesa ya no gira.` },
          { id: 'n', valor: q.m, error: 'AT-CIRCULAR', siFuera: v => `${v} son los giros de una sola ronda, y todos son la misma forma. Se piden las que son de verdad distintas.` },
        ], con('formas')));
        return { pregunta: `${q.m} ${que}. Girar a todos no da otra forma, pero el reflejo sí. ¿De cuántas formas distintas pueden quedar?`, datos: [D_RONDA], opciones: ops,
          solucion: { texto: `Se fija a una persona y se ordenan las otras ${q.m - 1}.`, ecuacion: [`(${q.m} − 1)! = ${q.m - 1}! = `, R(fact(q.m - 1))] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 4: letras que se repiten ----------
  // Objeto: cuatro fichas con letras. Cambia: cuántas A y cuántas L hay, y si las copias llevan número. · Permanece: son
  // cuatro fichas. · Progresa: las filas con la misma palabra. · Se reserva: el caso de tres copias (Predice). · Debe
  // verse: con números hay 24 órdenes; sin números, los que solo intercambian copias se leen igual.
  const D_REP = 'Se ordenan n objetos y algunos son iguales: n! ÷ (a! · b! …). (a, b: cuántos iguales hay de cada clase)';
  const D_PAL = 'Vale cualquier palabra, aunque no tenga sentido.';
  const D_CALLE = 'Cada camino es una fila de pasos: se ordenan los pasos E (este) y N (norte).';
  const NUM = ['', '₁', '₂', '₃'];
  const perm = xs => (xs.length ? xs.flatMap((x, i) => perm(xs.slice(0, i).concat(xs.slice(i + 1))).map(p => [x, ...p])) : [[]]);
  const nPal = pal => [...cuenta(pal)].reduce((a, [, k]) => a / fact(k), fact(pal.length));
  const fichasPal = (pal, numeradas) => { const c = cuenta(pal), va = {}; return { escena: 'letras', fichas: [...pal].map(t => { va[t] = (va[t] || 0) + 1; return { t, sub: numeradas && c.get(t) > 1 ? NUM[va[t]] : '', c: c.get(t) > 1 ? 'h' : 'o' }; }) }; };
  const palJuego = v => 'A'.repeat(v.a) + 'L'.repeat(v.l) + 'OS'.slice(0, 4 - v.a - v.l);
  const limpia = t => t.replace(/[₁₂₃]/g, '');
  const listaJuego = v => {
    const pal = palJuego(v); if (v.num === 'no') return anagramas(pal);
    return perm(fichasPal(pal, true).fichas.map(x => x.t + x.sub)).map(p => p.join('')).sort((a, b) => limpia(a).localeCompare(limpia(b)) || a.localeCompare(b));
  };
  const denom = pal => repes(pal).map(([, k]) => `${k}!`).join(' · ');
  const divide = pal => fr(`${pal.length}!`, [H(denom(pal))]);
  const veces = pal => repes(pal).reduce((a, [, k]) => a * fact(k), 1);
  const dicen = pal => { const xs = repes(pal).map(([t, k]) => `la ${t}, ${k} veces`); return xs.length > 1 ? xs.slice(0, -1).join('; ') + ', y ' + xs[xs.length - 1] : xs[0]; };
  const PALABRAS = { ahora: ['MAÑANA', 'CARACAS', 'PAPAYA', 'CUSCO', 'CAMANA', 'TARATA', 'ABANCAY', 'TACNA'], resuelve: ['HUARAZ', 'CHINCHA', 'SULLANA', 'BARRANCA'] };
  const COSAS = { ahora: [['banderines', 'rojos', 'azules', 'en una cuerda'], ['focos', 'blancos', 'amarillos', 'en una guirnalda recta']], resuelve: [['ladrillos', 'claros', 'oscuros', 'en una hilera']] };

  comprobar('ejemplos de la idea 4', [[nPal('OSO'), 3], [nPal('LANA'), 12], [nPal('RRRA'), 4], [nPal('2255'), 6], [nPal('PUNO'), 24], [nPal('ANANA'), 10], [nPal('EEEENN'), 15], [nPal('RRRBBA'), 60], [nPal('0112') - nPal('112'), 9], [nPal('LLLLXY'), 30],
    [nPal('JULIC'), 120], [nPal('EEN') * nPal('EENN'), 18], [fact(5) / fact(3), 20], [nPal('11123'), 20], [nPal('MMMFFQQ'), 210]]);
  const EJ4 = [
    ejemplo({ nivel: 1, titulo: 'Las letras de OSO', enunciado: '¿Cuántas palabras distintas se forman ordenando las 3 letras de OSO?', datos: [D_REP, D_PAL], figura: fig(fichasPal('OSO')),
      solucion: [e1('Hay 3 letras y las dos O son iguales: cambiarlas entre sí no da otra palabra.', [fr('3!', [H('2!')]), ' = 6 ÷ ', H(2), ' = ', R(3)])], respuesta: [R('3 palabras')] }),
    ejemplo({ nivel: 1, titulo: 'Las letras de LANA', enunciado: '¿Cuántas palabras distintas se forman ordenando las 4 letras de LANA?', datos: [D_REP, D_PAL], figura: fig(fichasPal('LANA')),
      solucion: [e1('La A está 2 veces. Cada palabra saldría dos veces si las A fueran distintas.', [fr('4!', [H('2!')]), ' = 24 ÷ ', H(2), ' = ', R(12)])], respuesta: [R('12 palabras')] }),
    ejemplo({ nivel: 1, titulo: 'Cuatro banderines', enunciado: 'En una cuerda se cuelgan, uno tras otro, 3 banderines rojos iguales y 1 amarillo. ¿Cuántas filas de colores distintas se pueden hacer?', datos: [D_REP],
      solucion: [e1('Los 3 rojos no se distinguen: sus 6 órdenes se ven igual. Solo cambia el lugar del amarillo.', [fr('4!', [H('3!')]), ' = 24 ÷ ', H(6), ' = ', R(4)])], respuesta: [R('4 filas')] }),
    ejemplo({ nivel: 1, titulo: 'Dos pares de cifras', enunciado: '¿Cuántos números de cuatro cifras se forman ordenando las cifras 2, 2, 5 y 5?', datos: [D_REP],
      solucion: [e1('Hay dos clases de iguales, y se divide por cada una.', [fr('4!', [H('2! · 2!')]), ' = 24 ÷ ', H(4), ' = ', R(6)])], respuesta: [R('6 números')] }),
    ejemplo({ nivel: 1, titulo: 'Sin letras iguales', enunciado: '¿Cuántas palabras distintas se forman ordenando las 4 letras de PUNO?', datos: [D_REP, D_PAL],
      solucion: [e1('Las 4 letras son distintas. No hay copias que junten órdenes, así que no se divide.', ['4! = ', R(24)])], respuesta: [R('24 palabras')] }),
    ejemplo({ nivel: 2, titulo: 'Tres copias y dos copias', enunciado: '¿Cuántas palabras distintas se forman ordenando las 5 letras de ANANA?', datos: [D_REP, D_PAL], figura: fig(fichasPal('ANANA')),
      solucion: [e1('La A está 3 veces y la N, 2 veces.', [H('3! · 2!'), ' = 6 · 2 = ', H(12)]), e1('Cada palabra distinta aparece 12 veces entre los 120 órdenes.', ['5! ÷ ', H(12), ' = 120 ÷ 12 = ', R(10)])], respuesta: [R('10 palabras')] }),
    ejemplo({ nivel: 2, titulo: 'Caminos por la ciudad', enunciado: 'Para ir de A a B se avanzan 4 cuadras al este y 2 al norte, sin retroceder. ¿Cuántos caminos distintos hay?', datos: [D_CALLE, D_REP], figura: fig({ escena: 'cuadricula', a: 4, b: 2, de: 'A', hasta: 'B' }),
      solucion: [e1('Todo camino tiene 6 pasos: 4 veces E y 2 veces N. Lo único que cambia es el orden, como en una palabra.'), e1('Los pasos E son iguales entre sí, y los N también.', [fr('6!', [H('4! · 2!')]), ' = 720 ÷ ', H(48), ' = ', R(15)])], respuesta: [R('15 caminos')] }),
    ejemplo({ nivel: 2, titulo: 'Señal con seis banderas', enunciado: 'Una señal usa 6 banderas, una debajo de otra: 3 rojas iguales, 2 blancas iguales y 1 azul. ¿Cuántas señales distintas se pueden hacer?', datos: [D_REP],
      solucion: [e1('Se cuentan los iguales de cada color.', [H('3! · 2!'), ' = 6 · 2 = ', H(12)]), e1('Se divide entre esa cantidad.', ['6! ÷ ', H(12), ' = 720 ÷ 12 = ', R(60)])], respuesta: [R('60 señales')] }),
    ejemplo({ nivel: 2, titulo: 'Un cero entre las cifras', enunciado: '¿Cuántos números de cuatro cifras se forman ordenando las cifras 0, 1, 1 y 2?', datos: ['Un número de cuatro cifras no empieza con 0.', D_REP],
      solucion: [e1('Todos los órdenes, sin distinguir las dos cifras repetidas:', ['4! ÷ ', H('2!'), ' = 12']), e1('Los que empiezan con 0 ordenan solo 1, 1 y 2. Esos no valen y se quitan.', ['3! ÷ ', H('2!'), ' = 3', SEP, '12 − 3 = ', R(9)])], respuesta: [R('9 números')] }),
    ejemplo({ nivel: 2, titulo: 'Libros iguales', enunciado: 'En un estante se ponen en fila 4 libros iguales de matemática, 1 de historia y 1 de arte. ¿De cuántas formas distintas puede quedar la fila?', datos: [D_REP],
      solucion: [e1('Son 6 libros. Los 4 de matemática no se distinguen entre sí.', [fr('6!', [H('4!')])]), e1('Del 6! se va la parte 4!, y quedan dos factores.', ['6 · 5 = ', R(30)])], respuesta: [R('30 formas')] }),
    // Nivel 3. Letras: D, B, E, A, C.
    ejemplo({ nivel: 3, titulo: 'Con A en las dos puntas', enunciado: 'Se ordenan las 7 letras de JULIACA. ¿Cuántas palabras distintas empiezan con A y también terminan con A?', datos: [D_PAL, 'JULIACA tiene dos A; las demás letras no se repiten.'],
      alternativas: [2520, 5040, 240, 120, 60], correcta: 120, errores: { 2520: nPal('JULIACA'), 5040: fact(7), 240: 2 * fact(5), 60: fact(5) / 2 },
      solucion: [e1('Las dos A ya tienen lugar. Como son iguales, hay una sola manera de ponerlas.'), e1('En el medio se ordenan J, U, L, I y C, que son distintas.', ['5! = ', R(120)])],
      explica: '**A** no pone la condición: 7! ÷ 2 = 2520; **B** además distingue las A: 5040; **C** cambia las A entre sí: 2 · 120 = 240, y **E** divide entre 2 letras que ya son distintas: 60.', respuesta: [R('120 palabras')] }),
    ejemplo({ nivel: 3, titulo: 'Pasar por la plaza', enunciado: 'De A a B hay 4 cuadras al este y 3 al norte, sin retroceder. La plaza P está a 2 al este y 1 al norte de A. ¿Cuántos caminos pasan por P?', datos: [D_CALLE, D_REP], figura: fig({ escena: 'cuadricula', a: 4, b: 3, de: 'A', hasta: 'B', por: [2, 1], pnombre: 'P' }),
      alternativas: [35, 18, 9, 17, 12], correcta: 18, errores: { 35: nPal('EEEENNN'), 9: 3 + 6, 17: 35 - 18, 12: 4 * 3 },
      solucion: [e1('De A a P hay 3 pasos: 2 E y 1 N. De P a B quedan 2 E y 2 N.', ['3! ÷ ', H('2!'), ' = 3', SEP, '4! ÷ ', H('(2! · 2!)'), ' = 6']), e1('Son dos etapas seguidas: cada comienzo sigue con cualquier final.', ['3 · 6 = ', R(18)])],
      explica: '**A** cuenta todos los caminos de A a B: 35; **C** suma las etapas: 3 + 6 = 9; **D** cuenta los que no pasan por P: 35 − 18 = 17, y **E** multiplica las cuadras: 4 · 3 = 12.', respuesta: [R('18 caminos')] }),
    ejemplo({ nivel: 3, titulo: 'Cuántas copias había', enunciado: 'Una palabra tiene 5 letras. Una de ellas se repite y las demás son distintas. Sus letras se ordenan de 20 formas distintas. ¿Cuántas veces está la letra repetida?', datos: [D_REP, '3! = 6'],
      alternativas: [2, 4, 5, 6, 3], correcta: 3, errores: { 2: 2, 4: 4, 5: 5, 6: 120 / 20 },
      solucion: [e1('Los 120 órdenes se dividen entre el factorial buscado y quedan 20.', ['120 ÷ 20 = ', H(6)]), e1('El número cuyo factorial es 6 es el 3.', [H('3!'), ' = 6', SEP, 'copias: ', R(3)])],
      explica: 'Con **A**, 2 copias, saldrían 60 órdenes; con **B**, 4 copias, saldrían 5; con **C**, las 5 letras serían iguales, y **D** toma el factorial, 6, como si fuera la cantidad de copias.', respuesta: [R('3 veces')] }),
    ejemplo({ nivel: 3, titulo: 'Pares con cifras repetidas', enunciado: '¿Cuántos números pares de seis cifras se forman ordenando las cifras 1, 1, 1, 2, 2 y 3?', datos: ['Un número es par si termina en cifra par.', D_REP],
      alternativas: [20, 60, 10, 120, 40], correcta: 20, errores: { 60: nPal('111223'), 10: 120 / 12, 120: 120, 40: 2 * 20 },
      solucion: [e1('El último lugar tiene que ser un 2. Los dos son iguales: hay una sola manera de ponerlo.'), e1('Delante se ordenan 1, 1, 1, 2 y 3. Ahora solo se repite el 1.', ['5! ÷ ', H('3!'), ' = 120 ÷ 6 = ', R(20)])],
      explica: '**B** cuenta también los impares: 60; **C** sigue dividiendo entre 2!, aunque delante queda un solo 2: da 10; **D** no divide por los 1: 120, y **E** distingue los dos 2: 2 · 20 = 40.', respuesta: [R('20 números')] }),
    ejemplo({ nivel: 3, titulo: 'La semana de repaso', enunciado: 'Un alumno repasa un solo curso por día durante 7 días: 3 días matemática, 2 física y 2 química. ¿De cuántas formas distintas puede ordenar su semana?', datos: [D_REP, 'Dos días del mismo curso no se distinguen entre sí, salvo por su lugar en la semana.'],
      alternativas: [5040, 420, 210, 24, 840], correcta: 210, errores: { 5040: fact(7), 420: fact(7) / 12, 24: 6 * 2 * 2, 840: fact(7) / 6 },
      solucion: [e1('Es una fila de 7 lugares con tres clases de iguales.', [H('3! · 2! · 2!'), ' = 6 · 2 · 2 = ', H(24)]), e1('Se dividen los órdenes entre esa cantidad.', ['7! ÷ ', H(24), ' = 5040 ÷ 24 = ', R(210)])],
      explica: '**A** trata los 7 días como distintos: 5040; **B** olvida dividir por uno de los cursos de 2 días: 420; **D** se queda en el divisor: 24, y **E** divide solo por matemática: 5040 ÷ 6 = 840.', respuesta: [R('210 formas')] }),
  ];

  const seis = ['BA₁NA₂NA₃', 'BA₁NA₃NA₂', 'BA₂NA₁NA₃', 'BA₂NA₃NA₁', 'BA₃NA₁NA₂', 'BA₃NA₂NA₁'];
  const repeticion = {
    id: 'repeticion', titulo: 'Letras que se repiten', pregunta: '¿Cuántas palabras salen cuando hay letras iguales?',
    temas: ['Permutaciones con repetición'], pieza: PZ,
    aprendizaje: 'Si algunos objetos son iguales, cambiarlos entre sí no da otro orden; por eso se divide entre el factorial de cada grupo de iguales.',
    actividad: 'Ordenar fichas de letras, con número y sin número, y comparar las palabras.',
    lee: { tarjetas: [
      { titulo: 'Fichas en la mesa', texto: 'Tienes unas fichas de madera, cada una con una letra. Las pones en fila y lees la palabra que sale, tenga sentido o no. Cambias el orden y lees otra vez. Queremos saber cuántas palabras distintas se pueden leer.' },
      { titulo: 'Dos fichas iguales', texto: 'Ahora supón que dos fichas tienen la letra A. Si las cambias una por la otra, moviste las fichas, pero en la mesa se lee lo mismo. Eso no pasa cuando todas las letras son diferentes.' },
      { titulo: 'Con número y sin número', texto: 'Al jugar puedes poner un número pequeño en las fichas repetidas, para saber cuál es cuál. Después quítalo. Fíjate qué palabras se vuelven iguales cuando los números desaparecen.', pieza: PZ, dibujo: fig({ escena: 'letras', fichas: [{ t: 'A', sub: '₁', c: 'h' }, { t: 'L', c: 'o' }, { t: 'A', sub: '₂', c: 'h' }] }) },
    ] },
    juega: {
      pieza: PZ, consigna: 'Siempre hay cuatro fichas. Elige cuántas llevan A y cuántas L (las demás, O o S), y si las repetidas llevan un número para distinguirlas.',
      mision: { texto: 'Consigue que solo queden 6 palabras distintas en la lista.', logrado: v => v.num === 'no' && nPal(palJuego(v)) === 6, bien: 'Listo: con dos A y dos L, cada palabra juntaba 4 órdenes de fichas.', pista: 'Mientras más fichas sean iguales, menos palabras quedan. Recuerda quitarles el número.' },
      voz: 'Quita los números y mira qué se junta.',
      leyenda: [{ s: O('letras'), t: 'fichas que no se repiten' }, { s: H('repetidas'), t: 'fichas iguales entre sí' }, { s: R('palabras'), t: 'lo que se puede leer en la fila' }],
      controles: [
        { id: 'a', etiqueta: 'Fichas con A', color: 'c-h', min: 1, max: 2, paso: 1, inicio: 2, decimales: 0 },
        { id: 'l', etiqueta: 'Fichas con L', color: 'c-h', min: 1, max: 2, paso: 1, inicio: 1, decimales: 0 },
        { id: 'num', etiqueta: 'Repetidas', opciones: [{ valor: 'si', texto: 'con número' }, { valor: 'no', texto: 'sin número' }], inicio: 'si' },
      ],
      dibujo: v => ({ datos: { escenas: [fichasPal(palJuego(v), v.num === 'si'), { escena: 'palabras', ps: listaJuego(v), columnas: 4, filas: 6 }] }, estado: {} }),
      lectura: v => { const k = listaJuego(v).length; return v.num === 'si' && v.a * v.l > 1 ? ['Con número: ', R(`${k} órdenes`), ' de las fichas'] : [v.num === 'si' ? 'Sin repetidas: ' : 'Sin número: ', R(`${k} palabras distintas`)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Con las 6 fichas de la palabra BANANA se forman filas, usando todas y sin poner números. ¿Cuántas palabras distintas se pueden leer?',
      datos: ['Seis fichas diferentes se ordenan de 720 formas.', 'BANANA tiene una B, tres A y dos N.'],
      voz: '¿Cuántas filas de fichas se leen igual?',
      opciones: [
        { id: 'c', texto: '60 palabras', correcta: true },
        { id: 'todas', texto: '720 palabras', error: 'AT-REPETIDOS', siFuera: 'Esas son las filas si las 6 fichas fueran diferentes. Aquí, cambiar una A por otra A deja la misma palabra, y esa cuenta la repite.' },
        { id: 'solo-a', texto: '120 palabras', error: 'AT-REPETIDOS', siFuera: 'Juntaste bien los 6 órdenes de las tres A: 720 ÷ 6 = 120. Todavía falta algo: las dos N también se pueden cambiar entre sí.' },
        { id: 'solo-n', texto: '360 palabras', error: 'AT-REPETIDOS', siFuera: 'Juntaste bien el cambio de las dos N: 720 ÷ 2 = 360. Falta juntar los órdenes de las tres A, que también se leen igual.' },
      ],
      dibujo: fig(fichasPal('BANANA')), revelar: fig(fichasPal('BANANA', true)),
      coincide: 'Coincide: cada palabra se repite por los cambios de las A y por los de las N.',
      noCoincide: 'Revisemos: si las tres A llevaran número, ¿cuántas filas se leerían igual al borrarlo?',
    },
    mira: {
      haz: ['Cambia las A entre sí', 'Cambia las N entre sí', 'Quita las repetidas'],
      pieza: PZ, voz: 'Muchas filas de fichas, una sola palabra.',
      datos: { escenas: [
        { ...fichasPal('BANANA', true), zona: 0 },
        { escena: 'palabras', ps: seis, columnas: 3, c: 'h', desde: 2, hasta: 2, zona: 1 },
        { escena: 'palabras', ps: ['BAN₁AN₂A', 'BAN₂AN₁A'], columnas: 2, c: 'h', desde: 3, hasta: 3, zona: 1 },
        { escena: 'nota', t: 'cada palabra se repite 6 · 2 = 12 veces', c: 'h', desde: 4, zona: 1 }] },
      pasos: [
        { estado: { corte: 1 }, texto: 'Se pone número a las repetidas. Ahora las 6 fichas son diferentes y se ordenan como en una fila.', ecuacion: ['6! = 720'] },
        { estado: { corte: 2 }, texto: 'Estas filas solo cambian las A de lugar entre sí. Al borrar los números, todas dicen BANANA. Las tres A se ordenan de 6 formas.', ecuacion: [H('3! = 6')] },
        { estado: { corte: 3 }, texto: 'Con las dos N pasa lo mismo: cambiarlas entre sí no cambia la palabra.', ecuacion: [H('2! = 2')] },
        { estado: { corte: 4 }, texto: 'Cada palabra está contada 12 veces. Se divide para contarla una sola vez.', ecuacion: ['720 ÷ ', H(12), ' = ', R(60)] },
      ],
    },
    regla: {
      texto: 'Primero se ordenan los objetos como si todos fueran distintos: n!. Después se divide entre el factorial de cada grupo de iguales, porque cambiarlos entre sí no da otro orden. Es una permutación con repetición. Con BANANA se divide entre 3!, por las tres A, y entre 2!, por las dos N.',
      ecuacion: ['P = ', fr([n, '!'], [H('a! · b! …')]), SEP, 'BANANA: ', fr('6!', [H('3! · 2!')]), ' = ', R(60)],
      condicion: 'se usan todos los objetos y los iguales no se distinguen en nada. Si llevan número, nombre o dueño, ya son distintos, y la cuenta vuelve a ser n!.',
      voz: 'Divide por cada grupo de iguales.', dibujo: fig(fichasPal('BANANA')),
    },
    // R. Hooke, «Lectures de potentia restitutiva» (1678), texto en EEBO-TCP A44322, abierto el 23 dic 2026: «I printed this
    // Theory in an Anagram at the end of my Book of the Descriptions of Helioscopes, viz. ceiiinosssttuu, id est, Vt tensio
    // sic vis». https://raw.githubusercontent.com/textcreationpartnership/A44322/master/A44322.xml · 14! ÷ (3!·3!·2!·2!) = 605 404 800.
    mundo: {
      hecho: 'Una ley de la física estuvo escondida en un anagrama',
      parrafos: ['En 1676, Robert Hooke quiso dejar constancia de que había descubierto cómo se estiran los resortes, pero sin contarlo todavía. Publicó solo las letras de su frase, puestas en orden alfabético: ceiiinosssttuu.', ['Son 14 letras, con tres i, tres s, dos t y dos u. Aun juntando las iguales, se pueden ordenar de muchísimas formas:', { linea: [fr('14!', [H('3! · 3! · 2! · 2!')]), ' = ', R('605 404 800')] }, 'Dos años después dio la respuesta, en latín: «Ut tensio, sic vis», que significa «como el estiramiento, así la fuerza».']],
      pregunta: { texto: 'Si las tres s llevaran un número para distinguirlas y lo demás quedara igual, ¿qué pasaría con la cantidad de órdenes?', opciones: [
        { id: 'c', texto: 'Se multiplicaría por 6', correcta: true },
        { id: 'tres', texto: 'Se multiplicaría por 3', error: 'AT-REPETIDOS', siFuera: 'Son 3 letras, es cierto. Pero lo que se separa son sus órdenes, y tres letras distintas se ordenan de más de 3 formas.' },
        { id: 'igual', texto: 'Quedaría igual', error: 'AT-REPETIDOS', siFuera: 'Las letras serían las mismas 14, es cierto. Pero al distinguir las s, órdenes que antes se leían igual ahora son diferentes.' }],
        porque: 'Ya no se dividiría entre los 3! = 6 órdenes de las s: cada orden de antes se separa en 6.' },
      fuente: 'R. Hooke, «Lectures de potentia restitutiva» (1678), Early English Books Online (TCP)',
    },
    ejemplos: EJ4,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4;
        if (t === 1) {
          const [q, a, b, donde] = r.de(COSAS.resuelve), m = r.ent(3, 5), k = r.ent(2, 3), N = m + k, total = fact(N) / fact(m) / fact(k);
          return { enunciado: `Se colocan ${donde} ${m} ${q} ${a} y ${k} ${b}. Los del mismo color son iguales entre sí. ¿Cuántas filas distintas se pueden hacer?`, datos: [D_REP],
            pasos: pasos('Piden cuántas filas se ven distintas.', [n, ' = ', O(N), ` ${q}: `, H(m), ` ${a} y `, H(k), ` ${b}.`], 'Cambiar dos del mismo color no se nota. Por eso se divide entre el factorial de cada grupo de iguales.', e1('Se divide una sola vez entre el producto de los factoriales.', [fr(`${N}!`, [H(`${m}! · ${k}!`)]), ` = ${fm(fact(N))} ÷ `, H(fm(fact(m) * fact(k))), ' = ', R(total)]), `Es lo mismo que elegir en qué ${k} de los ${N} lugares van los ${b}.`), respuesta: [R(`${total} filas`)] };
        }
        if (t === 2) {
          const a = r.de([3, 5]), b = r.ent(2, 3), N = a + b, total = fact(N) / fact(a) / fact(b);
          return { enunciado: `Un repartidor va de su casa C al mercado M: ${a} cuadras al este y ${b} al norte, sin retroceder. ¿Cuántos caminos distintos puede tomar?`, datos: [D_CALLE, D_REP], dibujo: fig({ escena: 'cuadricula', a, b, de: 'C', hasta: 'M' }),
            pasos: pasos('Piden cuántos caminos distintos hay.', [`Cada camino tiene ${N} pasos: `, H(a), ' al este y ', H(b), ' al norte.'], 'Lo único que cambia de un camino a otro es el orden de los pasos. Es como ordenar una palabra con letras E y N repetidas.', e1(`Son ${N} letras, con ${a} E iguales y ${b} N iguales.`, [fr(`${N}!`, [H(`${a}! · ${b}!`)]), ` = ${fm(fact(N))} ÷ `, H(fm(fact(a) * fact(b))), ' = ', R(total)]), `Multiplicar ${a} · ${b} = ${a * b} cuenta manzanas de la cuadrícula, no caminos.`), respuesta: [R(`${total} caminos`)] };
        }
        const pal = r.de(PALABRAS.resuelve);
        if (t === 3) {
          const L = r.de([...cuenta(pal)].filter(([, k]) => k === 1).map(([x]) => x)), resto = pal.replace(L, ''), total = nPal(resto);
          return { enunciado: `Se ordenan todas las letras de ${pal}. ¿Cuántas palabras distintas empiezan con ${L}?`, datos: [D_REP, D_PAL], dibujo: fig(fichasPal(pal)),
            pasos: pasos(`Piden solo las palabras que empiezan con ${L}.`, `La ${L} está una vez y ocupa el primer lugar. Quedan ${resto.length} letras; se repiten: ${dicen(resto)}.`, 'El primer lugar ya está lleno. Se ordenan las letras que quedan y se divide entre el factorial de cada grupo de iguales.', e1('Se cuentan los órdenes del resto.', [divide(resto), ` = ${fm(fact(resto.length))} ÷ `, H(veces(resto)), ' = ', R(total)]), `Sin la condición saldrían ${fm(nPal(pal))}, que es ${pal.length} veces más: la ${L} podría ir en cualquiera de los ${pal.length} lugares.`), respuesta: [R(`${fm(total)} palabras`)] };
        }
        const total = nPal(pal);
        return { enunciado: `¿Cuántas palabras distintas se forman ordenando todas las letras de ${pal}?`, datos: [D_REP, D_PAL], dibujo: fig(fichasPal(pal)),
          pasos: pasos('Piden cuántas palabras se pueden leer, tengan sentido o no.', [n, ' = ', O(pal.length), ` letras. Se repiten: ${dicen(pal)}.`], 'Cambiar entre sí dos letras iguales deja la misma palabra. Se divide entre el factorial de cada grupo de iguales.', e1('Se divide una sola vez entre el producto de los factoriales.', [divide(pal), ` = ${fm(fact(pal.length))} ÷ `, H(veces(pal)), ' = ', R(total)]), `Con todas las letras distintas serían ${fm(fact(pal.length))}. Al haber iguales salen menos, como debe ser.`), respuesta: [R(`${fm(total)} palabras`)] };
      },
    },
    // Tipos (semilla % 4): 0 letras de una palabra · 1 objetos de dos colores · 2 caminos en cuadrícula · 3 primera letra fija.
    ahoraTu: {
      pieza: PZ, voz: '¿Qué cambios no se notan?',
      generar(s) {
        const r = azar(s), t = s % 4;
        if (t === 1 || t === 2) {
          const [q, a, b, donde] = r.de(COSAS.ahora), via = t === 2, u = via ? 'caminos' : 'filas';
          const { c: z, ops } = conOpciones(() => ({ m: r.de([2, 3, 5]), k: r.ent(2, 4) }), z => opciones(fact(z.m + z.k) / fact(z.m) / fact(z.k), [
            { id: 'uno', valor: fact(z.m + z.k) / fact(z.m), error: 'AT-REPETIDOS', siFuera: v => `Dividiste por los ${z.m} iguales de una clase, y está bien. Pero ${v} todavía distingue a los ${z.k} de la otra.` },
            { id: 'prod', valor: z.m * z.k, error: 'AT-Y-O', siFuera: v => (via ? `Usaste las dos cantidades, pero ${v} cuenta las manzanas de la cuadrícula. Un camino es un orden de pasos.` : `Usaste las dos cantidades, pero ${v} cuenta parejas de un color con otro. Aquí se ordenan todos en una fila.`) },
            { id: 'todas', valor: fact(z.m + z.k), error: 'AT-REPETIDOS', siFuera: v => `Son ${z.m + z.k} lugares, sí. Pero ${v} trata a los iguales como distintos y cuenta lo mismo muchas veces.` },
          ], con(u)));
          const N = z.m + z.k, total = fact(N) / fact(z.m) / fact(z.k);
          const sol = via ? `Cada camino es un orden de ${N} pasos, con ${z.m} E iguales y ${z.k} N iguales.` : `Son ${N} lugares, con ${z.m} iguales de un color y ${z.k} del otro.`;
          return { pregunta: via ? `De la esquina A a la B hay ${z.m} cuadras al este y ${z.k} al norte. Sin retroceder, ¿cuántos caminos distintos hay?` : `Se cuelgan ${donde} ${z.m} ${q} ${a} y ${z.k} ${b}. Los del mismo color son iguales. ¿Cuántas filas distintas se pueden hacer?`,
            datos: via ? [D_CALLE, D_REP] : [D_REP], ...(via ? { dibujo: fig({ escena: 'cuadricula', a: z.m, b: z.k, de: 'A', hasta: 'B' }) } : {}), opciones: ops, solucion: { texto: sol, ecuacion: [fr(`${N}!`, [H(`${z.m}! · ${z.k}!`)]), ` = ${fm(fact(N))} ÷ `, H(fm(fact(z.m) * fact(z.k))), ' = ', R(total)] } };
        }
        if (t === 3) {
          const { c: z, ops } = conOpciones(() => { const pal = r.de(PALABRAS.ahora), L = r.de([...cuenta(pal)].filter(([, k]) => k === 1).map(([x]) => x)); return { pal, L, resto: pal.replace(L, '') }; }, z => opciones(nPal(z.resto), [
            { id: 'todas', valor: nPal(z.pal), error: 'AT-SIN-CONDICION', siFuera: v => `Juntaste bien las letras iguales, pero ${v} son todas las palabras. Falta pedir que empiecen con ${z.L}.` },
            { id: 'dist', valor: fact(z.resto.length), error: 'AT-REPETIDOS', siFuera: v => `Fijaste bien la primera letra. Pero ${v} cuenta como distintas las letras iguales que quedan.` },
            { id: 'full', valor: fact(z.pal.length), error: 'AT-REPETIDOS', siFuera: v => `Contaste todos los lugares, pero ${v} deja libre la primera letra y distingue las iguales.` },
          ], con('palabras')));
          return { pregunta: `Se ordenan todas las letras de ${z.pal}. ¿Cuántas palabras distintas empiezan con ${z.L}?`, datos: [D_REP, D_PAL], dibujo: fig(fichasPal(z.pal)), opciones: ops,
            solucion: { texto: `La ${z.L} ya tiene lugar. Se ordenan las otras ${z.resto.length}; se repiten: ${dicen(z.resto)}.`, ecuacion: [divide(z.resto), ` = ${fm(fact(z.resto.length))} ÷ `, H(veces(z.resto)), ' = ', R(nPal(z.resto))] } };
        }
        const { c: z, ops } = conOpciones(() => ({ pal: r.de(PALABRAS.ahora) }), z => {
          const rs = repes(z.pal), L = z.pal.length, may = Math.max(...rs.map(x => x[1])), sum = rs.reduce((a, x) => a + x[1], 0);
          return opciones(nPal(z.pal), [
            { id: 'uno', valor: fact(L) / fact(may), error: 'AT-REPETIDOS', siFuera: v => `Dividir por la letra que más se repite está bien. Pero ${v} todavía distingue las copias de la otra.` },
            { id: 'sinfact', valor: fact(L) / rs.reduce((a, x) => a * x[1], 1), error: 'AT-FACTORIAL', siFuera: v => `Viste qué letras se repiten, pero ${v} divide entre cuántas son. Hay que dividir entre sus órdenes: el factorial.` },
            { id: 'todas', valor: fact(L), error: 'AT-REPETIDOS', siFuera: v => `Son ${L} letras, sí. Pero ${v} cuenta como distintas las letras iguales.` },
            { id: 'dist', valor: fact(cuenta(z.pal).size), error: 'AT-REPETIDOS', siFuera: v => `Viste que hay letras repetidas, pero ${v} las deja fuera. Todas las fichas se usan en cada palabra.` },
            { id: 'suma', valor: fact(L) / sum, error: 'AT-FACTORIAL', siFuera: v => `Viste qué letras se repiten, pero ${v} divide entre cuántas fichas repetidas hay. Se divide entre sus órdenes.` },
          ], con('palabras'));
        });
        return { pregunta: `¿Cuántas palabras distintas se forman ordenando todas las letras de ${z.pal}?`, datos: [D_REP, D_PAL], dibujo: fig(fichasPal(z.pal)), opciones: ops,
          solucion: { texto: `Son ${z.pal.length} letras; se repiten: ${dicen(z.pal)}.`, ecuacion: [divide(z.pal), ` = ${fm(fact(z.pal.length))} ÷ `, H(veces(z.pal)), ' = ', R(nPal(z.pal))] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 5: elegir un grupo ----------
  // Objeto: las tarjetas de los equipos posibles. Cambia: cuántas personas hay y cuántas entran. · Permanece: una tarjeta por
  // equipo. · Progresa: la lista de tarjetas. · Se reserva: el comité de 3 entre 9. · Debe verse: A con B sale una sola vez.
  const D_COMB = 'Sin orden y sin repetir: C(n, r) = V(n, r) ÷ r! = n! ÷ (r! · (n − r)!).';
  const Cn = (a, b) => ({ sub: ['C', [a, ',', b]] });
  const equiposF = v => ({ escena: 'equipos', grupos: combinaciones(LET.slice(0, v.n), v.r), columnas: 4 });
  const combFr = (a, b) => [Cn(a, b), ' = ', fr(baja(a, b), [H(`${b}!`)])];
  const GRUPOS = { ahora: [['voluntarios', 'para pintar un mural'], ['alumnos', 'para representar al colegio en un debate'], ['vecinas', 'para cuidar el parque']], resuelve: [['jugadores', 'para un partido de práctica'], ['alumnos', 'para limpiar el laboratorio']] };
  const PARES = { ahora: [['En una reunión, cada persona saluda una vez a cada una de las demás.', 'personas', 'saludos'], ['En un campeonato, cada equipo juega una vez contra cada uno de los otros.', 'equipos', 'partidos']], resuelve: [['Cada ciudad de una región se une con cada una de las otras por una carretera propia.', 'ciudades', 'carreteras']] };
  const DOS = { ahora: [['chicas', 'chicos', 'un grupo de baile'], ['profesoras', 'alumnos', 'una comisión']], resuelve: [['médicas', 'enfermeros', 'una brigada'], ['guitarristas', 'cantantes', 'un conjunto']] };

  comprobar('ejemplos de la idea 5', [[C(7, 2), 21], [C(6, 3), 20], [C(8, 2), 28], [C(5, 4), 5], [C(5, 2), 10], [C(5, 2) * C(4, 2), 60], [C(7, 3), 35], [7 * C(6, 2), 105], [C(10, 2), 45], [C(8, 3), 56],
    [C(4, 2) * 5 + 4 * C(5, 2), 70], [C(9, 3) - C(4, 3) - C(5, 3), 70], [C(12, 2), 66], [C(6, 3) / 2, 10], [C(5, 3) * 4 + C(5, 4), 45], [C(8, 3), C(8, 5)]]);
  const EJ5 = [
    ejemplo({ nivel: 1, titulo: 'Dos para borrar la pizarra', enunciado: 'De 7 alumnos se eligen 2 para borrar juntos la pizarra. ¿Cuántas parejas distintas se pueden formar?', datos: [D_COMB, D_VAR],
      solucion: [e1('Los dos hacen lo mismo: elegir a Ana y Beto o a Beto y Ana es la misma pareja.', [Cn(7, 2), ' = ', fr('7 · 6', [H('2!')]), ' = 42 ÷ 2 = ', R(21)])], respuesta: [R('21 parejas')] }),
    ejemplo({ nivel: 1, titulo: 'Tres frutas', enunciado: 'Una ensalada lleva 3 frutas distintas, elegidas entre 6. ¿Cuántas ensaladas distintas se pueden preparar?', datos: [D_COMB, D_VAR],
      solucion: [e1('En el plato no se nota qué fruta se puso primero: el orden no importa.', [Cn(6, 3), ' = ', fr('6 · 5 · 4', [H('3!')]), ' = 120 ÷ 6 = ', R(20)])], respuesta: [R('20 ensaladas')] }),
    ejemplo({ nivel: 1, titulo: 'Apretones de manos', enunciado: 'En una reunión hay 8 personas y cada una da la mano una vez a cada una de las otras. ¿Cuántos apretones hay?', datos: [D_COMB, D_VAR],
      solucion: [e1('Un apretón une a dos personas, y es el mismo para las dos. Se cuentan los grupos de 2.', [Cn(8, 2), ' = ', fr('8 · 7', [H('2!')]), ' = 56 ÷ 2 = ', R(28)])], respuesta: [R('28 apretones')] }),
    ejemplo({ nivel: 1, titulo: 'Quién se queda fuera', enunciado: 'En un auto entran 4 pasajeros y hay 5 amigos. ¿De cuántas formas se elige quiénes van? No importa el asiento.', datos: ['Elegir quiénes van es lo mismo que elegir quiénes se quedan.', D_COMB],
      solucion: [e1('Elegir a los 4 que van es elegir al único que se queda. Ese puede ser cualquiera de los 5.', [Cn(5, 4), ' = ', Cn(5, 1), ' = ', R(5)])], respuesta: [R('5 formas')] }),
    ejemplo({ nivel: 1, titulo: 'Unir cinco puntos', enunciado: 'Sobre una circunferencia hay 5 puntos. ¿Cuántos segmentos se pueden trazar uniendo dos de ellos?', datos: [D_COMB, D_VAR], figura: fig({ escena: 'circulo', n: 5 }),
      solucion: [e1('El segmento de A a B es el mismo que el de B a A. Basta elegir los 2 extremos.', [Cn(5, 2), ' = ', fr('5 · 4', [H('2!')]), ' = 20 ÷ 2 = ', R(10)])], respuesta: [R('10 segmentos')] }),
    ejemplo({ nivel: 2, titulo: 'Una comisión mixta', enunciado: 'De 5 mujeres y 4 hombres se forma una comisión con 2 mujeres y 2 hombres, sin cargos. ¿Cuántas comisiones distintas hay?', datos: [D_COMB, D_YO],
      solucion: [e1('Se elige cada parte por separado.', [Cn(5, 2), ' = 10', SEP, Cn(4, 2), ' = 6']), e1('La comisión lleva las dos partes: son dos etapas y se multiplican.', ['10 · 6 = ', R(60)])], respuesta: [R('60 comisiones')] }),
    ejemplo({ nivel: 2, titulo: 'Triángulos en un círculo', enunciado: 'Hay 7 puntos sobre una circunferencia. ¿Cuántos triángulos distintos se pueden dibujar con vértices en tres de esos puntos?', datos: [D_COMB, 'Tres puntos de una circunferencia nunca están en una misma recta.'], figura: fig({ escena: 'circulo', n: 7 }),
      solucion: [e1('Cada triángulo queda decidido por sus 3 vértices, en cualquier orden.'), e1('Se cuentan los grupos de 3 entre 7.', [...combFr(7, 3), ' = 210 ÷ 6 = ', R(35)])], respuesta: [R('35 triángulos')] }),
    ejemplo({ nivel: 2, titulo: 'Una jefa y dos ayudantes', enunciado: 'De 7 personas se elige una jefa de brigada y dos ayudantes con la misma tarea. Nadie cumple dos funciones. ¿De cuántas formas?', datos: [D_COMB, D_YO],
      solucion: [e1('La jefa es un cargo aparte: hay 7 opciones.', [O('7 opciones')]), e1('Quedan 6 personas. Los dos ayudantes no se distinguen: se elige un grupo de 2.', [Cn(6, 2), ' = 15', SEP, '7 · 15 = ', R(105)])], respuesta: [R('105 formas')] }),
    ejemplo({ nivel: 2, titulo: 'Todos contra todos', enunciado: 'En un campeonato de 10 equipos, cada equipo juega una sola vez contra cada uno de los otros. ¿Cuántos partidos se juegan?', datos: [D_COMB, D_VAR],
      solucion: [e1('Un partido es un grupo de 2 equipos. Que A juegue con B es lo mismo que B con A.'), e1('Se cuentan los grupos de 2.', [...combFr(10, 2), ' = 90 ÷ 2 = ', R(45)])], respuesta: [R('45 partidos')] }),
    ejemplo({ nivel: 2, titulo: 'Dos preguntas obligatorias', enunciado: 'Un examen tiene 10 preguntas y hay que responder 5. Las dos primeras son obligatorias. ¿De cuántas formas se eligen las preguntas?', datos: [D_COMB, D_VAR],
      solucion: [e1('Las dos obligatorias ya están elegidas. Faltan 3 preguntas, que salen de las otras 8.', ['5 − 2 = 3', SEP, '10 − 2 = 8']), e1('Solo importa cuáles se responden.', [...combFr(8, 3), ' = 336 ÷ 6 = ', R(56)])], respuesta: [R('56 formas')] }),
    // Nivel 3. Letras: E, C, B, D, A.
    ejemplo({ nivel: 3, titulo: 'Triángulos entre dos rectas', enunciado: 'En una recta hay 4 puntos y en otra, paralela, hay 5. ¿Cuántos triángulos se pueden formar con vértices en esos 9 puntos?', datos: ['Tres puntos de una misma recta no forman un triángulo.', D_COMB, D_CASOS],
      alternativas: [84, 30, 40, 1200, 70], correcta: 70, errores: { 84: C(9, 3), 30: C(4, 2) * 5, 40: 4 * C(5, 2), 1200: 30 * 40 },
      solucion: [e1('Un triángulo toma dos puntos de una recta y uno de la otra.', [Cn(4, 2), ' · 5 = 30', SEP, '4 · ', Cn(5, 2), ' = 40']), e1('Los dos casos no comparten triángulos: se suman.', ['30 + 40 = ', R(70)])],
      explica: '**A** no quita los grupos de tres puntos alineados: 84; **B** cuenta solo los que tienen dos puntos en la primera recta: 30; **C**, solo los del otro caso: 40, y **D** multiplica los casos: 1200.', respuesta: [R('70 triángulos')] }),
    ejemplo({ nivel: 3, titulo: 'Cuántos se saludaron', enunciado: 'En una reunión, cada persona saludó una vez a cada una de las otras. Hubo 66 saludos. ¿Cuántas personas había?', datos: [D_COMB, 'n es la cantidad de personas, y C(n, 2) = n · (n − 1) ÷ 2.'],
      alternativas: [11, 33, 12, 132, 13], correcta: 12, errores: { 11: 132 / 12, 33: 66 / 2, 132: 66 * 2, 13: 12 + 1 },
      solucion: [e1('El doble de los saludos es el producto de dos números seguidos.', [n, ' · (', n, ' − 1) = 2 · 66 = 132']), e1('Los números seguidos que multiplicados dan 132 son 12 y 11. El mayor es n.', ['12 · 11 = 132', SEP, n, ' = ', R(12)])],
      explica: '**A** toma el factor menor, 11; **B** divide 66 entre 2, en vez de multiplicar: da 33; **D** se queda en el producto n · (n − 1) = 132, y con **E**, 13 personas, habría 78 saludos.', respuesta: [R('12 personas')] }),
    ejemplo({ nivel: 3, titulo: 'Dos equipos sin nombre', enunciado: 'Seis amigos se reparten en dos equipos de 3 para jugar entre sí. Los equipos no tienen nombre ni color. ¿De cuántas formas se pueden repartir?', datos: [D_COMB],
      alternativas: [20, 10, 120, 40, 60], correcta: 10, errores: { 20: C(6, 3), 120: V(6, 3), 40: 2 * C(6, 3), 60: V(6, 3) / 2 },
      solucion: [e1('Al elegir 3 amigos, los otros 3 forman el segundo equipo.', [Cn(6, 3), ' = 20']), e1('Elegir A, B, C o elegir D, E, F da el mismo reparto: cada uno salió 2 veces.', ['20 ÷ ', H(2), ' = ', R(10)])],
      explica: '**A** cuenta cada reparto dos veces: 20; **C** además toma en cuenta el orden dentro del equipo: 120; **D** multiplica por 2 en vez de dividir: 40, y **E** divide entre 2 una cuenta con orden: 60.', respuesta: [R('10 formas')] }),
    ejemplo({ nivel: 3, titulo: 'Más ingenieras que médicos', enunciado: 'De 5 ingenieras y 4 médicos se elige una comisión de 4, sin cargos. Debe haber más ingenieras que médicos. ¿Cuántas comisiones hay?', datos: [D_COMB, D_CASOS],
      alternativas: [126, 40, 105, 45, 200], correcta: 45, errores: { 126: C(9, 4), 40: C(5, 3) * 4, 105: 45 + C(5, 2) * C(4, 2), 200: 40 * 5 },
      solucion: [e1('Hay dos casos: 3 ingenieras con 1 médico, o las 4 ingenieras.', [Cn(5, 3), ' · 4 = 40', SEP, Cn(5, 4), ' = 5']), e1('Una comisión está en un solo caso: se suman.', ['40 + 5 = ', R(45)])],
      explica: '**A** no pone la condición: 126; **B** olvida las comisiones con 4 ingenieras: 40; **C** incluye el empate de 2 y 2, que son 60 más: 105, y **E** multiplica los casos: 40 · 5 = 200.', respuesta: [R('45 comisiones')] }),
    ejemplo({ nivel: 3, titulo: 'La misma cantidad de grupos', enunciado: 'Con las personas de un taller se pueden formar tantos grupos de 3 como grupos de 5. ¿Cuántas personas tiene el taller?', datos: ['Elegir quiénes entran es lo mismo que elegir quiénes quedan fuera: C(n, r) = C(n, n − r).'],
      alternativas: [8, 15, 2, 5, 4], correcta: 8, errores: { 15: 3 * 5, 2: 5 - 3, 5: 5, 4: 8 / 2 },
      solucion: [e1('Cada grupo de 3 deja fuera a los demás. Hay tantos grupos de 3 como de 5 si los que quedan fuera son 5.', [n, ' − 3 = 5']), e1('Entonces el taller tiene a los 3 que entran y a los 5 que quedan.', [n, ' = 3 + 5 = ', R(8)])],
      explica: '**B** multiplica: 3 · 5 = 15; **C** resta: 5 − 3 = 2; con **D**, 5 personas, hay 10 grupos de 3 y uno solo de 5, y **E** saca un promedio: 8 ÷ 2 = 4.', respuesta: [R('8 personas')] }),
  ];

  const abc = perm(['A', 'B', 'C']).map(p => p.join(' '));
  const combis = {
    id: 'combinaciones', titulo: 'Elegir un grupo sin cargos', pregunta: '¿Qué cambia si no importa a quién se elige primero?',
    temas: ['Combinaciones y números combinatorios'], pieza: PZ,
    aprendizaje: 'Si solo importa quiénes están en el grupo, cada grupo se contó una vez por cada orden: se divide entre r!.',
    actividad: 'Formar todos los equipos posibles y ver qué tarjetas no se repiten.',
    lee: { tarjetas: [
      { titulo: 'Un equipo para el sábado', texto: 'Varias amigas quieren jugar el sábado y hay que decidir quiénes entran al equipo. Nadie es capitana y todas llevan el mismo chaleco. Lo único que se decide es quién juega y quién queda fuera.' },
      { titulo: 'Llamar en otro orden', texto: 'La entrenadora puede llamar primero a Ana y después a Bety, o primero a Bety y después a Ana. En la cancha está el mismo equipo. Con los puestos de un podio no pasaba eso: ahí, cambiar el orden daba otro resultado.' },
      { titulo: 'Una tarjeta por equipo', texto: 'Al jugar vas a ver una tarjeta por cada equipo posible, con las letras de sus jugadoras. Busca la tarjeta de A con B y pregúntate por qué no hay otra de B con A.', pieza: PZ, dibujo: fig({ escena: 'equipos', grupos: [['A', 'B'], ['A', 'C'], ['B', 'C']], columnas: 3 }) },
    ] },
    juega: {
      pieza: PZ, consigna: 'Cambia cuántas personas hay y cuántas entran al equipo. Cada tarjeta es un equipo distinto, sin cargos.',
      mision: { texto: 'Consigue 15 equipos en los que entren más personas de las que quedan fuera.', logrado: v => C(v.n, v.r) === 15 && v.r > v.n - v.r, bien: 'Listo: entran 4 de 6. Hay tantos equipos de 4 como de 2.', pista: 'Usa seis personas. Entre las que entran y las que quedan fuera tienen que sumar 6.' },
      voz: 'A con B sale una sola vez.',
      leyenda: [{ s: n, t: 'cuántas personas hay' }, { s: r_, t: 'cuántas entran al equipo' }, { s: R('equipos'), t: 'grupos distintos, uno por tarjeta' }],
      controles: [
        { id: 'n', etiqueta: 'Personas (n)', color: 'c-o', min: 4, max: 6, paso: 1, inicio: 4, decimales: 0 },
        { id: 'r', etiqueta: 'Entran (r)', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => ({ datos: { ...equiposF(v), filas: 5 }, estado: {} }),
      lectura: v => { const k = C(v.n, v.r); return ['Entran ', I(v.r), ' de ', O(v.n), ' personas: ', R(`${k} ${k === 1 ? 'equipo' : 'equipos'}`)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'De 9 vecinos se elige un comité de 3. En el comité nadie tiene cargo: todos hacen lo mismo. ¿Cuántos comités distintos hay?',
      datos: ['Una persona no puede ocupar dos lugares del comité.'],
      voz: '¿De cuántas formas se nombra el mismo comité?',
      opciones: [
        { id: 'c', texto: '84 comités', correcta: true },
        { id: 'orden', texto: '504 comités', error: 'AR17', siFuera: 'Con 9 · 8 · 7 = 504 importa a quién se nombra primero, como en un podio. Sin cargos, los mismos tres vecinos salen contados varias veces.' },
        { id: 'pot', texto: '729 comités', error: 'AR19', siFuera: 'Son tres lugares, es cierto. Pero 9 · 9 · 9 = 729 deja que un vecino ocupe más de un lugar y, además, toma en cuenta el orden.' },
        { id: 'prod', texto: '27 comités', error: 'AT-Y-O', siFuera: 'Usaste las dos cantidades, pero 9 · 3 = 27 cuenta parejas de un vecino con un lugar. Un comité completo tiene tres vecinos.' },
      ],
      dibujo: gente(Array(9).fill('')), revelar: fig({ escenas: [{ escena: 'fila', personas: Array.from({ length: 9 }, (_, i) => ({ t: i < 3 ? LET[i] : '', c: i < 3 ? 'o' : null })) }, { escena: 'nota', t: 'A, B y C: un solo comité', c: 'f' }] }),
      coincide: 'Coincide: los mismos tres vecinos se pueden nombrar en 6 órdenes, y es un solo comité.',
      noCoincide: 'Revisemos: toma a tres vecinos, A, B y C. ¿En cuántos órdenes los podrías nombrar?',
    },
    mira: {
      haz: ['Escribe los órdenes de A, B y C', 'Quita los cargos'],
      pieza: PZ, voz: 'Primero con orden; después, sin orden.',
      datos: { escenas: [
        { escena: 'casillas', cs: [9, 8, 7].map((t, i) => ({ t: String(t), sub: orden(3)[i] })), zona: 0 },
        { escena: 'palabras', ps: abc, columnas: 3, c: 'h', desde: 2, zona: 1 },
        { escena: 'equipos', grupos: [['A', 'B', 'C']], columnas: 3, desde: 3, zona: 2 }] },
      pasos: [
        { estado: { corte: 1 }, texto: 'Primero se cuenta como si hubiera tres puestos distintos: 9 opciones, después 8 y después 7.', ecuacion: ['9 · 8 · 7 = 504'] },
        { estado: { corte: 2 }, texto: 'En esa cuenta, A, B y C aparecen en todos sus órdenes. Tres personas se ordenan de 6 formas.', ecuacion: [H('3! = 6')] },
        { estado: { corte: 3 }, texto: 'Como no hay cargos, esos 6 órdenes son un solo comité. Se divide para contarlo una vez.', ecuacion: ['504 ÷ ', H(6), ' = ', R(84)] },
      ],
    },
    regla: {
      texto: 'Si solo importa quiénes están en el grupo, es una combinación. La cantidad de grupos es un número combinatorio: se cuenta con orden y se divide entre r!, porque cada grupo salió una vez por cada orden de sus r integrantes. Elegir quiénes entran decide quiénes quedan fuera: con 6 personas, hay tantos grupos de 2 como de 4.',
      ecuacion: [Cn(n, r_), ' = ', fr([Vn(n, r_)], [r_, '!']), ' = ', fr([n, '!'], [r_, '! · (', n, ' − ', r_, ')!']), SEP, Cn(6, 2), ' = ', fr('30', [H(2)]), ' = ', R(15)],
      condicion: 'nadie entra dos veces y todos los elegidos cumplen el mismo papel. Si hay cargos, el orden vuelve a importar y no se divide.',
      voz: '¿Hay cargos? Entonces no dividas.', dibujo: fig(equiposF({ n: 6, r: 2 })),
    },
    // FIFA, comunicado del Consejo (14 mar 2023), abierto el 23 dic 2026: «from 16 groups of three to 12 groups of four […] ensures
    // that all the teams play a minimum of three matches». https://inside.fifa.com/organisation/fifa-council/media-releases/fifa-council-approves-international-match-calendars
    mundo: {
      hecho: 'Un cambio de grupos agregó partidos al Mundial 2026',
      parrafos: ['El Mundial de fútbol de 2026 se jugó con 48 selecciones. El primer plan era formar 16 grupos de tres, pero en 2023 la FIFA lo cambió por 12 grupos de cuatro, para que cada selección jugara tres partidos como mínimo.', ['En un grupo de cuatro, cada par de selecciones se enfrenta una vez, y ese partido es el mismo visto desde cualquiera de las dos:', { linea: [Cn(4, 2), ' = ', fr('4 · 3', [H('2!')]), ' = ', R(6)] }, 'Con 12 grupos, fueron 72 partidos solo en la primera fase.']],
      pregunta: { texto: 'Con el primer plan, de 16 grupos de tres, ¿cuántos partidos habría tenido la primera fase si cada par se enfrentaba una vez?', opciones: [
        { id: 'c', texto: '48 partidos', correcta: true },
        { id: 'doble', texto: '96 partidos', error: 'AR17', siFuera: 'Multiplicaste bien por los 16 grupos. Pero 96 cuenta 6 partidos por grupo: cada partido sale dos veces, una por cada selección.' },
        { id: 'grupo', texto: '3 partidos', error: 'AT-UN-GRUPO', siFuera: 'Esos 3 partidos son los de un solo grupo, y están bien contados. Falta contar los de los otros grupos.' }],
        porque: 'En un grupo de 3 hay 3 parejas de selecciones, y 16 · 3 da 48.' },
      fuente: 'FIFA, comunicado del Consejo del 14 de marzo de 2023 sobre el formato del Mundial 2026',
    },
    ejemplos: EJ5,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4;
        if (t === 1) {
          const [en, u, que] = r.de(PARES.resuelve), m = r.ent(6, 12), total = C(m, 2);
          return { enunciado: `${en} Si son ${m} ${u}, ¿cuántas ${que} hay?`, datos: [D_COMB, D_VAR],
            pasos: pasos(`Piden cuántas ${que} hay en total.`, [n, ' = ', O(m), ` ${u}, y cada carretera une `, r_, ' = ', I(2), '.'], 'La carretera de una ciudad a otra es la misma que la de regreso: el orden no importa. Se cuentan grupos de 2.', e1('Se cuenta con orden y se divide entre 2!.', [...combFr(m, 2), ` = ${m * (m - 1)} ÷ 2 = `, R(total)]), `De cada ciudad salen ${m - 1}. Si se cuentan ciudad por ciudad, cada carretera sale dos veces: por eso se divide entre 2.`), respuesta: [R(`${total} ${que}`)] };
        }
        if (t === 2) {
          const [a, b, que] = r.de(DOS.resuelve), m = r.ent(4, 6), k = r.ent(4, 6), p = 2, q = r.ent(1, 3), total = C(m, p) * C(k, q);
          return { enunciado: `Hay ${m} ${a} y ${k} ${b}. Se forma ${que} con ${p} ${a} y ${q} ${q === 1 ? b.replace(/s$/, '') : b}, sin cargos. ¿De cuántas formas?`, datos: [D_COMB, D_YO],
            pasos: pasos('Piden cuántos grupos completos hay, con las dos clases de personas.', `${m} ${a}, de las que entran ${p}, y ${k} ${b}, de los que ${q === 1 ? 'entra 1' : `entran ${q}`}.`.replace(/guitarristas, de las/, 'guitarristas, de los'), 'Dentro de cada clase el orden no importa: son combinaciones. El grupo lleva las dos partes, así que son dos etapas seguidas y se multiplican.', e1('Se cuenta cada parte y después el total.', [Cn(m, p), ` = ${C(m, p)}`, SEP, Cn(k, q), ` = ${C(k, q)}`, SEP, `${C(m, p)} · ${C(k, q)} = `, R(total)]), `Si se sumaran, ${C(m, p) + C(k, q)}, se contarían grupos a medias.`), respuesta: [R(`${total} formas`)] };
        }
        if (t === 3) {
          const m = r.ent(5, 8), k = r.ent(2, 3), total = m * C(m - 1, k);
          return { enunciado: `De ${m} excursionistas se elige una persona como guía y otras ${k} para llevar la carpa. Los que llevan la carpa no se distinguen. ¿De cuántas formas?`, datos: [D_COMB, D_YO],
            pasos: pasos('Piden las formas de elegir a la persona que guía y al grupo de la carpa.', [n, ' = ', O(m), ' personas. Una guía y ', I(k), ' llevan la carpa. Nadie hace las dos cosas.'], 'Guiar es un puesto aparte. Los de la carpa hacen lo mismo: ahí el orden no importa. Son dos etapas seguidas.', e1(`Hay ${m} opciones para guiar, y quedan ${m - 1} personas.`, [Cn(m - 1, k), ` = ${C(m - 1, k)}`, SEP, `${m} · ${C(m - 1, k)} = `, R(total)]), `Elegir un solo grupo de ${k + 1} daría ${C(m, k + 1)}: faltaría decidir quién guía, y son ${k + 1} opciones por grupo.`), respuesta: [R(`${total} formas`)] };
        }
        const [u, para] = r.de(GRUPOS.resuelve), k = r.ent(3, 4), m = r.de(k === 3 ? [6, 7, 10] : [8, 9, 10]), total = C(m, k);
        return { enunciado: `De ${m} ${u} se eligen ${k} ${para}, sin cargos. ¿Cuántos grupos distintos se pueden formar?`, datos: [D_COMB, D_VAR],
          pasos: pasos('Piden cuántos grupos distintos hay.', [n, ' = ', O(m), ` ${u} y entran `, r_, ' = ', I(k), '.'], 'Todos los elegidos hacen lo mismo, así que solo importa quiénes están. Se cuenta con orden y se divide entre los órdenes de cada grupo.', e1(`Cada grupo de ${k} salió ${fact(k)} veces.`, [...combFr(m, k), ` = ${fm(V(m, k))} ÷ `, H(fact(k)), ' = ', R(total)]), `Con cargos distintos serían ${fm(V(m, k))}. Sin cargos salen menos, porque varios órdenes son el mismo grupo.`), respuesta: [R(`${total} grupos`)] };
      },
    },
    // Tipos (semilla % 4): 0 grupo sin cargos · 1 parejas · 2 dos clases de personas · 3 un cargo y un grupo.
    ahoraTu: {
      pieza: PZ, voz: '¿Hay cargos o solo importa quiénes?',
      generar(s) {
        const r = azar(s), t = s % 4;
        if (t === 1) {
          const [en, u, que] = r.de(PARES.ahora);
          const { c: q, ops } = conOpciones(() => ({ m: r.de([6, 7, 9, 11, 13, 14, 15]) }), q => opciones(C(q.m, 2), [
            { id: 'orden', valor: q.m * (q.m - 1), error: 'AR17', siFuera: v => `Cada uno se encuentra con ${q.m - 1}, sí. Pero ${v} cuenta cada encuentro dos veces, una por cada lado.` },
            { id: 'cuad', valor: q.m ** 2, error: 'AR19', siFuera: v => `Usaste a todos, pero ${v} deja que cada uno se encuentre consigo mismo y cuenta dos veces los demás.` },
            { id: 'medio', valor: 2 * q.m, error: 'AT-Y-O', siFuera: v => `Cada encuentro es de 2, sí. Pero ${v} solo multiplica por 2, como si cada uno tuviera dos encuentros.` },
            { id: 'menos', valor: q.m - 1, error: 'AT-UN-GRUPO', siFuera: v => `Esos ${v} son los encuentros de uno solo. Falta contar los de los demás entre sí.` },
          ], con(que)));
          return { pregunta: `${en} Si son ${q.m} ${u}, ¿cuántos ${que} hay?`, datos: [D_COMB, D_VAR], opciones: ops, solucion: { texto: 'Cada encuentro es un grupo de 2 y el orden no importa.', ecuacion: [...combFr(q.m, 2), ` = ${q.m * (q.m - 1)} ÷ 2 = `, R(C(q.m, 2))] } };
        }
        if (t === 2) {
          const [a, b, que] = r.de(DOS.ahora);
          const { c: q, ops } = conOpciones(() => ({ m: r.ent(4, 7), k: r.ent(4, 7), p: 2, q: r.ent(2, 3) }), q => opciones(C(q.m, q.p) * C(q.k, q.q), [
            { id: 'suma', valor: C(q.m, q.p) + C(q.k, q.q), error: 'AT-Y-O', siFuera: v => `Contaste bien cada parte, pero ${v} las suma. El grupo lleva las dos partes: cada una de un lado va con cada una del otro.` },
            { id: 'junto', valor: C(q.m + q.k, q.p + q.q), error: 'AT-SIN-CONDICION', siFuera: v => `Sin orden, sí. Pero ${v} junta a todos y deja que entre cualquier cantidad de cada clase.` },
            { id: 'orden', valor: V(q.m, q.p) * V(q.k, q.q), error: 'AR17', siFuera: v => `Las dos partes se multiplican, sí. Pero ${v} toma en cuenta el orden, y no hay cargos.` },
          ], con('formas')));
          return { pregunta: `Hay ${q.m} ${a} y ${q.k} ${b}. Se forma ${que} con ${q.p} ${a} y ${q.q} ${b}, sin cargos. ¿De cuántas formas?`, datos: [D_COMB, D_YO], opciones: ops,
            solucion: { texto: 'Se elige cada parte sin orden y se multiplican, porque el grupo lleva las dos.', ecuacion: [Cn(q.m, q.p), ' · ', Cn(q.k, q.q), ` = ${C(q.m, q.p)} · ${C(q.k, q.q)} = `, R(C(q.m, q.p) * C(q.k, q.q))] } };
        }
        if (t === 3) {
          const { c: q, ops } = conOpciones(() => ({ m: r.ent(5, 9), k: r.ent(2, 3) }), q => opciones(q.m * C(q.m - 1, q.k), [
            { id: 'orden', valor: V(q.m, q.k + 1), error: 'AR17', siFuera: v => `El cargo de delegado está bien separado. Pero ${v} también ordena a los ayudantes, y ellos no se distinguen.` },
            { id: 'grupo', valor: C(q.m, q.k + 1), error: 'AT-CARGO', siFuera: v => `${v} cuenta los grupos de ${q.k + 1} personas, y está bien contado. Falta decidir quién es el delegado en cada uno.` },
            { id: 'mismo', valor: q.m * C(q.m, q.k), error: 'AR19', siFuera: v => `Las dos etapas se multiplican, sí. Pero ${v} elige a los ayudantes entre todos, y el delegado ya no puede ser ayudante.` },
          ], con('formas')));
          return { pregunta: `De ${q.m} alumnos se elige un delegado y ${q.k} ayudantes con la misma tarea. Nadie cumple dos funciones. ¿De cuántas formas?`, datos: [D_COMB, D_YO], opciones: ops,
            solucion: { texto: `Delegado: ${q.m} opciones. Los ayudantes salen, sin orden, de los otros ${q.m - 1}.`, ecuacion: [`${q.m} · `, Cn(q.m - 1, q.k), ` = ${q.m} · ${C(q.m - 1, q.k)} = `, R(q.m * C(q.m - 1, q.k))] } };
        }
        const [u, para] = r.de(GRUPOS.ahora), k = r.ent(3, 4);
        const { c: q, ops } = conOpciones(() => ({ m: r.de(k === 3 ? [5, 6, 7, 10] : [6, 8, 9, 10]) }), q => opciones(C(q.m, k), [
          { id: 'orden', valor: V(q.m, k), error: 'AR17', siFuera: v => `Contaste bien con orden, pero ${v} repite cada grupo ${fact(k)} veces. Aquí nadie tiene cargo.` },
          { id: 'entre', valor: V(q.m, k) / k, error: 'AT-FACTORIAL', siFuera: v => `Viste que hay que dividir, pero ${v} divide entre ${k}. Un grupo de ${k} tiene ${fact(k)} órdenes, no ${k}.` },
          { id: 'prod', valor: q.m * k, error: 'AT-Y-O', siFuera: v => `Usaste las dos cantidades, pero ${v} cuenta parejas de una persona con un lugar. El grupo completo tiene ${k} personas.` },
        ], con('grupos')));
        return { pregunta: `De ${q.m} ${u} se eligen ${k} ${para}, sin cargos. ¿Cuántos grupos distintos hay?`, datos: [D_COMB, D_VAR], opciones: ops, solucion: { texto: `Solo importa quiénes están: cada grupo salió ${fact(k)} veces.`, ecuacion: [...combFr(q.m, k), ` = ${fm(V(q.m, k))} ÷ `, H(fact(k)), ' = ', R(C(q.m, k))] } };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 6: contar con una condición ----------
  // Objeto: cuatro amigos en fila para una foto; dos no se separan. Cambia: dónde va la pareja y quién va a cada lado. ·
  // Permanece: Ana y Beto juntos. · Progresa: las tres decisiones de cada fila. · Se reserva: cuántas filas hay con cinco. ·
  // Debe verse: la pareja se mueve como una sola pieza y por dentro tiene dos órdenes.
  const D_JUNTOS = 'Juntos: se cuenta el bloque como una sola pieza y se multiplica por sus órdenes internos.';
  const D_TOTAL = 'Los que cumplen = todos − los que no cumplen.';
  const D_ALM = 'Al menos uno quiere decir uno o más.';
  const filaJuego = v => { const o = v.cd.split(''), x = v.ab.split(''), k = v.lug - 1; return [...o.slice(0, k), ...x, ...o.slice(k)]; };
  const enBloque = (personas, a, b, t) => ({ escena: 'fila', personas: personas.map((x, i) => ({ t: x, c: i >= a && i <= b ? 'h' : 'o' })), bloque: { a, b, t } });
  const PAREJA = { ahora: [['Ana y Beto', 'amigos'], ['las dos primas', 'personas'], ['Rosa y su mamá', 'personas']], resuelve: [['los dos capitanes', 'jugadores'], ['Luz y Marco', 'alumnos']] };
  const MIXTO = { ahora: [['varones', 'mujeres', 'una mujer'], ['alumnos de cuarto', 'alumnos de quinto', 'un alumno de quinto']], resuelve: [['ingenieros', 'arquitectas', 'una arquitecta']] };

  comprobar('ejemplos de la idea 6', [[fact(2) * 2, 4], [fact(4) - fact(3) * 2, 12], [2 ** 3 - 1, 7], [C(5, 2), 10], [fact(4) - fact(3), 18], [fact(4) * fact(3), 144], [10 ** 3 - 9 ** 3, 271], [C(9, 3) - C(4, 3), 80], [fact(4) * 2, 48], [2 * fact(3) * fact(2), 24],
    [fact(3) * 2 ** 3, 48], [C(8, 4) - C(6, 2), 55], [fact(6) - 2 * fact(5), 480], [3 * V(5, 3), 180], [5 ** 4 - V(5, 4), 505]]);
  const EJ6 = [
    ejemplo({ nivel: 1, titulo: 'Dos tomos juntos', enunciado: 'En un estante se ordenan 3 libros distintos: los dos tomos de una novela y un diccionario. Los tomos deben ir juntos, en cualquier orden. ¿De cuántas formas?', datos: [D_JUNTOS],
      solucion: [e1('El bloque de tomos y el diccionario son 2 piezas. Dentro del bloque, los tomos tienen 2 órdenes.', ['2! · ', H('2!'), ' = 2 · 2 = ', R(4)])], respuesta: [R('4 formas')] }),
    ejemplo({ nivel: 1, titulo: 'Dos que no van juntos', enunciado: 'Cuatro personas hacen fila. Dos de ellas están peleadas y no quieren ir una al lado de la otra. ¿De cuántas formas puede quedar la fila?', datos: [D_TOTAL, D_JUNTOS, D_FACT],
      solucion: [e1('Sin condición son 4! filas. Con las dos juntas hay 3 piezas, y ellas tienen 2 órdenes.', ['4! = 24', SEP, '3! · ', H('2'), ' = 12']), e1('Una fila las tiene juntas o separadas. Del total se quitan las que no sirven.', ['24 − 12 = ', R(12)])], respuesta: [R('12 formas')] }),
    ejemplo({ nivel: 1, titulo: 'Al menos una cara', enunciado: 'Se lanza una moneda 3 veces y se anota lo que sale, en orden. ¿Cuántos registros tienen al menos una cara?', datos: [D_ALM, D_TOTAL],
      solucion: [e1('Hay 8 registros en total. El único que no cumple es sello, sello, sello.', ['2 · 2 · 2 − 1 = ', R(7)])], respuesta: [R('7 registros')] }),
    ejemplo({ nivel: 1, titulo: 'La capitana siempre juega', enunciado: 'De 6 jugadoras se eligen 3 para un partido, sin puestos. La capitana tiene que jugar. ¿Cuántos equipos distintos se pueden formar?', datos: [D_COMB, D_VAR],
      solucion: [e1('La capitana ya está dentro. Faltan 2 jugadoras, que salen de las otras 5.', [Cn(5, 2), ' = ', fr('5 · 4', [H('2!')]), ' = ', R(10)])], respuesta: [R('10 equipos')] }),
    ejemplo({ nivel: 1, titulo: 'No quiere ir primero', enunciado: 'Dani y 3 amigos hacen fila. Dani no quiere ser el primero. ¿De cuántas formas puede quedar la fila?', datos: [D_TOTAL, D_FACT],
      solucion: [e1('Si Dani va primero, los otros 3 se ordenan de 3! formas. Esas filas se quitan del total.', ['4! − 3! = 24 − 6 = ', R(18)])], respuesta: [R('18 formas')] }),
    ejemplo({ nivel: 2, titulo: 'Tres hermanas juntas', enunciado: 'Seis personas se ponen en fila para una foto. Entre ellas hay 3 hermanas que quieren salir juntas, en cualquier orden. ¿De cuántas formas?', datos: [D_JUNTOS, D_FACT], figura: fig(enBloque(['', '', '', '', '', ''], 1, 3, 'las 3 hermanas')),
      solucion: [e1('Las 3 hermanas son una pieza. Con las otras 3 personas hay 4 piezas.', ['4! = 24']), e1('Dentro de su bloque, las hermanas se ordenan de 3! formas.', ['24 · ', H(6), ' = ', R(144)])], respuesta: [R('144 formas')] }),
    ejemplo({ nivel: 2, titulo: 'Claves con algún 7', enunciado: 'Una clave tiene 3 cifras, del 0 al 9, y se pueden repetir. ¿Cuántas claves tienen al menos un 7?', datos: [D_ALM, D_TOTAL], figura: puestos(['?', '?', '?'], ['1.ª', '2.ª', '3.ª']),
      solucion: [e1('Hay 1000 claves. Las que no cumplen no llevan ningún 7: cada lugar tiene 9 opciones.', ['9 · 9 · 9 = 729']), e1('Se quitan esas del total.', ['1000 − 729 = ', R(271)])], respuesta: [R('271 claves')] }),
    ejemplo({ nivel: 2, titulo: 'Al menos una mujer', enunciado: 'De 5 mujeres y 4 hombres se elige un comité de 3, sin cargos. ¿Cuántos comités tienen al menos una mujer?', datos: [D_ALM, D_COMB, D_TOTAL],
      solucion: [e1('Todos los comités:', [Cn(9, 3), ' = 84']), e1('Los que no cumplen tienen 3 hombres. Se quitan.', [Cn(4, 3), ' = 4', SEP, '84 − 4 = ', R(80)])], respuesta: [R('80 comités')] }),
    ejemplo({ nivel: 2, titulo: 'Juntos en la mesa redonda', enunciado: 'Seis personas se sientan en una mesa redonda de asientos iguales. Luz y Marco se sientan juntos. Girar no da otra forma. ¿Cuántas formas hay?', datos: [D_JUNTOS, D_RONDA], figura: ronda([{ orden: ['L', 'M', '?', '?', '?', '?'], marca: ['L', 'M'] }]),
      solucion: [e1('Luz y Marco son una pieza. Con los otros 4 hay 5 piezas en ronda.', ['(5 − 1)! = 24']), e1('Dentro de la pieza, Luz puede ir a un lado o al otro de Marco.', ['24 · ', H(2), ' = ', R(48)])], respuesta: [R('48 formas')] }),
    ejemplo({ nivel: 2, titulo: 'Los libros, por curso', enunciado: 'En un estante se ordenan 3 libros de física y 2 de química, todos distintos. Los de cada curso van juntos. ¿De cuántas formas?', datos: [D_JUNTOS, D_FACT],
      solucion: [e1('Hay 2 bloques, uno por curso: se ordenan de 2! formas.', ['2! = 2']), e1('Dentro de cada bloque también se ordenan sus libros.', ['2 · ', H('3! · 2!'), ' = 2 · 6 · 2 = ', R(24)])], respuesta: [R('24 formas')] }),
    // Nivel 3. Letras: B, E, D, C, A.
    ejemplo({ nivel: 3, titulo: 'Tres parejas en la banca', enunciado: 'Tres parejas de esposos se sientan en una banca de 6 lugares. Cada pareja se sienta junta. ¿De cuántas formas pueden hacerlo?', datos: [D_JUNTOS, D_FACT],
      alternativas: [6, 48, 720, 12, 8], correcta: 48, errores: { 6: fact(3), 720: fact(6), 12: 6 * 2, 8: 2 ** 3 },
      solucion: [e1('Cada pareja es una pieza: hay 3 piezas en fila.', ['3! = 6']), e1('Cada pareja tiene 2 órdenes por dentro, y las tres deciden por separado.', ['6 · ', H('2 · 2 · 2'), ' = 6 · 8 = ', R(48)])],
      explica: '**A** olvida los órdenes internos: 6; **C** no pone la condición: 6! = 720; **D** cuenta el orden de una sola pareja: 6 · 2 = 12, y **E** no ordena las parejas: 2 · 2 · 2 = 8.', respuesta: [R('48 formas')] }),
    ejemplo({ nivel: 3, titulo: 'Dos que no trabajan juntos', enunciado: 'De 8 personas se elige una comisión de 4, sin cargos. Ana y Beto no pueden estar los dos a la vez. ¿Cuántas comisiones se pueden formar?', datos: [D_COMB, D_TOTAL],
      alternativas: [70, 15, 40, 35, 55], correcta: 55, errores: { 70: C(8, 4), 15: C(6, 2), 40: 2 * C(6, 3), 35: C(7, 3) },
      solucion: [e1('Sin condición:', [Cn(8, 4), ' = 70']), e1('No sirven las que tienen a los dos: faltarían 2 personas de las otras 6. Se quitan.', [Cn(6, 2), ' = 15', SEP, '70 − 15 = ', R(55)])],
      explica: '**A** no pone la condición: 70; **B** cuenta las que no sirven: 15; **C** cuenta las que tienen a uno de los dos y olvida las que no tienen a ninguno: 40, y **D** cuenta las que incluyen a Ana: 35.', respuesta: [R('55 comisiones')] }),
    ejemplo({ nivel: 3, titulo: 'Separados en la mesa', enunciado: 'Siete personas se sientan en una mesa redonda de asientos iguales. Dos de ellas no quieren estar juntas. Girar no da otra forma. ¿Cuántas formas hay?', datos: [D_RONDA, D_JUNTOS, D_TOTAL],
      alternativas: [240, 720, 600, 480, 3600], correcta: 480, errores: { 240: 2 * fact(5), 720: fact(6), 600: fact(6) - fact(5), 3600: fact(7) - 2 * fact(6) },
      solucion: [e1('Todas las rondas de 7, y las que tienen juntas a esas dos personas:', ['6! = 720', SEP, '5! · ', H(2), ' = 240']), e1('Se quitan las que no sirven.', ['720 − 240 = ', R(480)])],
      explica: '**A** cuenta las que no sirven: 240; **B** no pone la condición: 720; **C** olvida los dos órdenes del bloque: 720 − 120 = 600, y **E** hace la cuenta en fila: 5040 − 1440 = 3600.', respuesta: [R('480 formas')] }),
    ejemplo({ nivel: 3, titulo: 'Mayores que 4000', enunciado: 'Con las cifras 1, 2, 3, 4, 5 y 6 se forman números de cuatro cifras distintas. ¿Cuántos son mayores que 4000?', datos: ['La primera cifra decide si el número pasa de 4000.', D_VAR], figura: puestos(['?', '?', '?', '?'], ['1.ª', '2.ª', '3.ª', '4.ª']),
      alternativas: [360, 648, 180, 120, 60], correcta: 180, errores: { 360: V(6, 4), 648: 3 * 6 ** 3, 120: 2 * V(5, 3), 60: V(5, 3) },
      solucion: [e1('Se empieza por el lugar con condición: la primera cifra puede ser 4, 5 o 6.', ['3 opciones']), e1('Los otros tres lugares se llenan con las 5 cifras que quedan.', ['3 · 5 · 4 · 3 = ', R(180)])],
      explica: '**A** no pone la condición: 6 · 5 · 4 · 3 = 360; **B** deja repetir cifras: 3 · 6 · 6 · 6 = 648; **D** olvida los que empiezan con 4: 2 · 60 = 120, y **E** cuenta una sola primera cifra: 60.', respuesta: [R('180 números')] }),
    ejemplo({ nivel: 3, titulo: 'Coinciden en un taller', enunciado: 'Cuatro alumnos eligen, cada uno, uno de 5 talleres. Se anota qué eligió cada alumno. ¿En cuántos casos hay al menos dos alumnos en el mismo taller?', datos: [D_POT, D_VAR, D_TOTAL],
      alternativas: [505, 120, 625, 620, 5], correcta: 505, errores: { 120: V(5, 4), 625: 5 ** 4, 620: 625 - 5, 5: 5 },
      solucion: [e1('En total, cada alumno tiene 5 opciones. No cumplen los casos en que los 4 talleres son distintos.', ['5 · 5 · 5 · 5 = 625', SEP, '5 · 4 · 3 · 2 = 120']), e1('Se quitan del total.', ['625 − 120 = ', R(505)])],
      explica: '**B** cuenta los que no cumplen: 120; **C** no pone la condición: 625; **D** quita solo los casos en que los cuatro coinciden: 625 − 5 = 620, y **E** cuenta esos mismos casos: 5.', respuesta: [R('505 casos')] }),
  ];

  const restricciones = {
    id: 'restricciones', titulo: 'Contar con una condición', pregunta: '¿Cómo se cuenta cuando no todos los resultados sirven?',
    temas: ['Permutaciones lineales y circulares', 'Combinaciones y números combinatorios'], pieza: PZ,
    aprendizaje: 'Los que van juntos se cuentan como una pieza; si es más fácil contar lo que no cumple, se resta del total.',
    actividad: 'Mover a dos amigos que no se separan en la fila de una foto.',
    lee: { tarjetas: [
      { titulo: 'La foto del salón', texto: 'Ana, Beto, Ceci y Dani se ponen en fila para una foto. Ana y Beto quieren salir juntos, uno al lado del otro. No importa quién va a la izquierda. Ahora solo sirven algunas filas, y no se puede contar como antes.' },
      { titulo: 'Condiciones frecuentes', texto: 'Otras condiciones piden que dos personas no queden juntas, que alguien esté siempre o que haya al menos una mujer. Al menos una quiere decir una o más. Antes de contar, prueba con un resultado y di si cumple o no.' },
      { titulo: 'Qué puedes mover', texto: 'Al jugar vas a ver la fila desde el frente. La línea punteada encierra a Ana y Beto, que no se separan. Puedes mover a los dos juntos, cambiar quién va primero y ordenar a Ceci y Dani.', pieza: PZ, dibujo: fig(enBloque(['A', 'B', 'C', 'D'], 0, 1, 'juntos')) },
    ] },
    juega: {
      pieza: PZ, consigna: 'Ana (A) y Beto (B) no se separan. Mueve a la pareja, cambia su orden y ordena a Ceci (C) y a Dani (D).',
      mision: { texto: 'Deja a Beto en la punta derecha y a Ceci en la punta izquierda.', logrado: v => filaJuego(v).join('') === 'CDAB', bien: 'Listo: C, D, A, B. Tomaste tres decisiones y cada una se eligió por separado.', pista: 'La pareja va al final de la fila. Luego mira quién queda en cada punta.' },
      voz: 'La pareja se mueve como una sola pieza.',
      leyenda: [{ s: H('A B'), t: 'la pareja que va junta' }, { s: O('C D'), t: 'los otros dos amigos' }],
      controles: [
        { id: 'lug', etiqueta: 'La pareja empieza en el lugar', color: 'c-h', min: 1, max: 3, paso: 1, inicio: 1, decimales: 0 },
        { id: 'ab', etiqueta: 'Orden de la pareja', opciones: [{ valor: 'AB', texto: 'A B' }, { valor: 'BA', texto: 'B A' }], inicio: 'BA' },
        { id: 'cd', etiqueta: 'Orden de los otros', opciones: [{ valor: 'CD', texto: 'C D' }, { valor: 'DC', texto: 'D C' }], inicio: 'DC' },
      ],
      dibujo: v => ({ datos: enBloque(filaJuego(v), v.lug - 1, v.lug, 'juntos'), estado: {} }),
      lectura: v => ['La fila: ', ...filaJuego(v).flatMap((t, i) => [i ? ', ' : '', (/[AB]/.test(t) ? H : O)(t)]).filter(x => x !== ''), `; pareja en ${v.lug} y ${v.lug + 1}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Cinco amigos se ponen en fila. Ana y Beto quieren salir juntos, en cualquier orden entre ellos. ¿De cuántas formas puede quedar la fila?',
      datos: ['Sin condiciones, 5 personas se ordenan de 120 formas.', 'Los otros tres amigos son Ceci, Dani y Eli.'],
      voz: 'Si van juntos, ¿cuántas piezas ordenas?',
      opciones: [
        { id: 'c', texto: '48 formas', correcta: true },
        { id: 'bloque', texto: '24 formas', error: 'AT-BLOQUE', siFuera: 'Contaste bien a la pareja como una pieza: 4! = 24. Falta algo: en cada una de esas filas, Ana y Beto pueden cambiar de lado.' },
        { id: 'libre', texto: '120 formas', error: 'AT-SIN-CONDICION', siFuera: 'Esas son todas las filas de 5 personas. En muchas de ellas, Ana y Beto quedan separados, y esas no sirven.' },
        { id: 'otros', texto: '12 formas', error: 'AT-BLOQUE', siFuera: 'Ordenaste a los otros tres y a la pareja por dentro: 6 · 2 = 12. Pero la pareja también puede ir al inicio, entre los otros o al final.' },
      ],
      dibujo: gente(['A', 'B', 'C', 'D', 'E']), revelar: fig(enBloque(['C', 'A', 'B', 'D', 'E'], 1, 2, 'una sola pieza')),
      coincide: 'Coincide: son 4 piezas en fila, y la pareja tiene dos órdenes por dentro.',
      noCoincide: 'Revisemos: amarra a Ana con Beto. ¿Cuántas piezas quedan para ordenar?',
    },
    mira: {
      haz: ['Cámbialos de lado', 'Ahora sepáralos'],
      pieza: PZ, voz: 'Primero las piezas, después lo de adentro.',
      datos: { escenas: [
        { ...enBloque(['C', 'A', 'B', 'D', 'E'], 1, 2, 'una pieza'), hasta: 1, zona: 0 },
        { ...enBloque(['C', 'B', 'A', 'D', 'E'], 1, 2, 'el otro orden'), desde: 2, hasta: 2, zona: 0 },
        { escena: 'fila', personas: ['A', 'C', 'D', 'B', 'E'].map(t => ({ t, c: /[AB]/.test(t) ? 'h' : 'o' })), desde: 3, zona: 0 },
        { escena: 'nota', t: 'separados', c: 'h', desde: 3, zona: 1 }] },
      pasos: [
        { estado: { corte: 1 }, texto: 'Ana y Beto van amarrados: son una sola pieza. Con Ceci, Dani y Eli hay 4 piezas para ordenar.', ecuacion: ['4! = 24'] },
        { estado: { corte: 2 }, texto: 'En cada una de esas filas, Ana y Beto pueden cambiar de lado sin separarse. Son 2 órdenes internos.', ecuacion: ['24 · ', H('2!'), ' = 24 · ', H(2), ' = ', R(48)] },
        { estado: { corte: 3 }, texto: '¿Y si no quieren salir juntos? Toda fila los tiene juntos o separados. Del total se quitan las 48 que los tienen juntos.', ecuacion: ['120 − 48 = ', R(72)] },
      ],
    },
    regla: {
      texto: 'Si varios van juntos, se cuentan como una sola pieza y después se multiplica por sus órdenes internos. Si la condición es «separados» o «al menos uno», suele ser más corto contar los que no cumplen y restarlos del total. Si alguien tiene un lugar fijo, se le pone primero y se cuenta lo que queda.',
      ecuacion: ['juntos: 4! · ', H('2!'), ' = ', R(48), SEP, 'separados: 5! − 48 = ', R(72)],
      condicion: 'todo resultado cumple o no cumple, nunca las dos cosas. Si hay varias condiciones, se revisa que ningún caso se cuente ni se quite dos veces.',
      voz: 'A veces es más fácil contar lo que no sirve.', dibujo: fig(enBloque(['C', 'A', 'B', 'D', 'E'], 1, 2, 'una pieza')),
    },
    // NHGRI (EE. UU.), glosario en español, «Codón», abierto el 23 dic 2026: «Hay 64 codones diferentes: 61 especifican aminoácidos
    // y 3 se usan como señales de detención». https://www.genome.gov/es/genetics-glossary/Codon
    // Auditoría (23 dic): las cuatro letras están en «ARN» del mismo glosario («una de cuatro bases: adenina (A), uracilo (U),
    // citosina (C) o guanina (G)», …/genetics-glossary/ARN) y los 20 aminoácidos en «Aminoácido» («Hay 20 aminoácidos distintos»,
    // …/genetics-glossary/Aminoacido). Las dos páginas se abrieron ese día.
    mundo: {
      hecho: 'Tus células leen palabras de tres letras',
      parrafos: ['Las células fabrican proteínas siguiendo un mensaje escrito con solo cuatro letras: A, C, G y U. Lo leen de tres en tres, y cada grupo de tres letras se llama codón; las letras se pueden repetir y el orden importa.', ['No todos los codones indican qué pieza agregar: 3 de ellos avisan que la proteína ya terminó. Los demás se cuentan quitando esos del total:', { linea: ['4 · 4 · 4 − ', H(3), ' = 64 − 3 = ', R(61)] }, 'Con esas 61 palabras se nombran solo 20 piezas, los aminoácidos: varias palabras dicen lo mismo.']],
      pregunta: { texto: '¿Cuántos de los 64 codones tienen al menos una letra A?', opciones: [
        { id: 'c', texto: '37 codones', correcta: true },
        { id: 'sin', texto: '27 codones', error: 'AT-COMPLEMENTO', siFuera: 'Contaste bien 3 · 3 · 3 = 27, pero esos son los que no tienen ninguna A. Se piden justamente los otros.' },
        { id: 'tres', texto: '48 codones', error: 'AT-DOBLE', siFuera: 'Pusiste una A en cada uno de los tres lugares: 3 · 16 = 48. Los codones con dos o tres A quedan contados más de una vez.' }],
        porque: 'Sin ninguna A quedan 3 letras por lugar, 27 codones; al quitarlos de los 64 quedan 37.' },
      fuente: 'Instituto Nacional de Investigación del Genoma Humano (EE. UU.), glosario en español, «Codón», «ARN» y «Aminoácido»',
    },
    ejemplos: EJ6,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 4;
        if (t === 1) {
          const [q, u] = r.de(PAREJA.resuelve), m = r.ent(6, 8), todas = fact(m), juntos = 2 * fact(m - 1);
          return { enunciado: `En una fila de ${m} ${u} están ${q}, que no quieren quedar uno al lado del otro. ¿De cuántas formas puede quedar la fila?`, datos: [D_TOTAL, D_JUNTOS],
            pasos: pasos(`Piden las filas en que ${q} quedan separados.`, [n, ' = ', O(m), ` ${u} distintos. Dos de ellos no pueden quedar juntos.`], 'Contar directamente las filas con separados obliga a ver muchos casos. Es más corto contar las que no cumplen, con los dos juntos, y quitarlas del total.', e1('Se cuentan todas, las que no cumplen y se resta.', [`${m}! = ${fm(todas)}`, SEP, `${m - 1}! · `, H(2), ` = ${fm(juntos)}`, SEP, `${fm(todas)} − ${fm(juntos)} = `, R(todas - juntos)]), `Hay más filas con separados que con juntos, porque en una fila hay más lugares lejos que al lado.`), respuesta: [R(`${fm(todas - juntos)} formas`)] };
        }
        if (t === 2) {
          const [a, b, una] = r.de(MIXTO.resuelve), m = r.ent(4, 6), k = r.ent(2, 4), p = 3, total = C(m + k, p), no = C(m, p);
          return { enunciado: `De ${m} ${a} y ${k} ${b} se forma un equipo de ${p}, sin cargos. ¿Cuántos equipos tienen al menos ${una}?`, datos: [D_ALM, D_COMB, D_TOTAL],
            pasos: pasos(`Piden los equipos con al menos ${una}: puede haber una o más.`, `${m} ${a} y ${k} ${b}: ${m + k} personas en total. Entran ${p}, sin cargos.`, `Lo contrario de tener al menos una es no tener ninguna. Esos equipos salen solo de los ${a}: se cuentan y se quitan del total.`, e1('Todos, los que no cumplen y la resta.', [Cn(m + k, p), ` = ${total}`, SEP, Cn(m, p), ` = ${no}`, SEP, `${total} − ${no} = `, R(total - no)]), `Poner primero a ${una} y completar con cualquiera daría ${k * C(m + k - 1, p - 1)}: repite los equipos que tienen varias.`), respuesta: [R(`${total - no} equipos`)] };
        }
        if (t === 3) {
          const m = r.de([5, 7, 8]), total = 2 * fact(m - 2);
          return { enunciado: `${m} personas se sientan en una mesa redonda de asientos iguales. Dos hermanos se sientan juntos. Girar no da otra forma. ¿Cuántas formas distintas hay?`, datos: [D_JUNTOS, D_RONDA],
            pasos: pasos('Piden las rondas en que los dos hermanos quedan juntos.', [n, ' = ', O(m), ' personas distintas. Dos van siempre juntas, en cualquier orden.'], `Los hermanos son una sola pieza: quedan ${m - 1} piezas. Están en ronda, así que una se deja fija. Después se cuenta el orden de los hermanos.`, e1('Ronda de piezas y órdenes internos.', [`(${m - 1} − 1)! = ${fact(m - 2)}`, SEP, `${fact(m - 2)} · `, H(2), ' = ', R(total)]), `Sin la condición habría ${fm(fact(m - 1))} rondas. Con ella quedan menos, como debe ser.`), respuesta: [R(`${fm(total)} formas`)] };
        }
        const [q, u] = r.de(PAREJA.resuelve), m = r.de([4, 6, 7, 8]), total = 2 * fact(m - 1);
        return { enunciado: `${m} ${u} se ponen en fila y ${q} van juntos, en cualquier orden entre ellos. ¿De cuántas formas puede quedar la fila?`, datos: [D_JUNTOS, D_FACT],
          pasos: pasos(`Piden las filas en que ${q} quedan uno al lado del otro.`, [n, ' = ', O(m), ` ${u} distintos. Dos van siempre juntos.`], `Se amarra a los dos: ahora son una pieza. Con los otros ${m - 2} hay ${m - 1} piezas para ordenar. Después se cuenta el orden dentro de la pieza.`, e1('Piezas por órdenes internos.', [`${m - 1}! · `, H('2!'), ` = ${fm(fact(m - 1))} · `, H(2), ' = ', R(total)]), `De las ${fm(fact(m))} filas sin condición, solo cumplen ${fm(total)}. Es menos, como debe ser.`), respuesta: [R(`${fm(total)} formas`)] };
      },
    },
    // Tipos (semilla % 4): 0 juntos en fila · 1 separados · 2 al menos uno · 3 juntos en ronda.
    ahoraTu: {
      pieza: PZ, voz: '¿Cuento los que cumplen o los que no?',
      generar(s) {
        const r = azar(s), t = s % 4;
        if (t === 2) {
          const [a, b, una] = r.de(MIXTO.ahora);
          const { c: q, ops } = conOpciones(() => { const m = r.ent(4, 7), k = r.ent(3, 5); return m === 4 && k === 5 ? null : { m, k, p: 3 }; }, q => opciones(C(q.m + q.k, q.p) - C(q.m, q.p), [
            { id: 'doble', valor: q.k * C(q.m + q.k - 1, q.p - 1), error: 'AT-DOBLE', siFuera: v => `Aseguraste ${una} y completaste con cualquiera. Pero ${v} cuenta más de una vez los comités que tienen varias personas de ese grupo.`.replace('varias personas', 'más') },
            { id: 'una', valor: q.k * C(q.m, q.p - 1), error: 'AT-EXACTO', siFuera: v => `Esos ${v} comités tienen exactamente una persona de ese grupo. También sirven los que tienen dos o tres.` },
            { id: 'todos', valor: C(q.m + q.k, q.p), error: 'AT-SIN-CONDICION', siFuera: v => `Sin orden está bien, pero ${v} son todos los comités. Hay algunos que no cumplen la condición.` },
            { id: 'no', valor: C(q.m, q.p), error: 'AT-COMPLEMENTO', siFuera: v => `Contaste bien los que no cumplen, que son ${v}. Falta quitarlos del total.` },
          ], con('comités')));
          const total = C(q.m + q.k, q.p), no = C(q.m, q.p);
          return { pregunta: `De ${q.m} ${a} y ${q.k} ${b} se elige un comité de ${q.p}, sin cargos. ¿Cuántos comités tienen al menos ${una}?`, datos: [D_ALM, D_COMB, D_TOTAL], opciones: ops,
            solucion: { texto: `No cumplen los comités formados solo por ${a}. Se quitan del total.`, ecuacion: [Cn(q.m + q.k, q.p), ' − ', Cn(q.m, q.p), ` = ${total} − ${no} = `, R(total - no)] } };
        }
        if (t === 3) {
          const { c: q, ops } = conOpciones(() => ({ m: r.de([5, 7, 8]) }), q => opciones(2 * fact(q.m - 2), [
            { id: 'interno', valor: fact(q.m - 2), error: 'AT-BLOQUE', siFuera: v => `La ronda de piezas está bien: ${v}. Falta contar que los dos se pueden cambiar de lado sin separarse.` },
            { id: 'fila', valor: 2 * fact(q.m - 1), error: 'AT-CIRCULAR', siFuera: v => `El bloque y su orden interno están bien, pero ${v} ordena las piezas en fila. En la mesa redonda se deja una fija.` },
            { id: 'libre', valor: fact(q.m - 1), error: 'AT-SIN-CONDICION', siFuera: v => `La ronda está bien contada, pero ${v} son todas las mesas. Falta pedir que los dos queden juntos.` },
          ], con('formas')));
          return { pregunta: `${q.m} compañeros se sientan en una mesa redonda de asientos iguales. Inés y Raúl se sientan juntos. Girar no da otra forma. ¿Cuántas formas hay?`, datos: [D_JUNTOS, D_RONDA], opciones: ops,
            solucion: { texto: `Inés y Raúl son una pieza: quedan ${q.m - 1} piezas en ronda, y ellos tienen 2 órdenes.`, ecuacion: [`(${q.m - 1} − 1)! · `, H('2!'), ` = ${fact(q.m - 2)} · `, H(2), ' = ', R(2 * fact(q.m - 2))] } };
        }
        const [p, u] = r.de(PAREJA.ahora), sep = t === 1;
        const { c: q, ops } = conOpciones(() => ({ m: r.de(sep ? [6, 7, 8] : [4, 6, 7, 8]) }), q => (sep ? opciones(fact(q.m) - 2 * fact(q.m - 1), [
          { id: 'uno', valor: fact(q.m) - fact(q.m - 1), error: 'AT-BLOQUE', siFuera: v => `Restar los que van juntos está bien. Pero para llegar a ${v} se quitan pocos: juntos pueden ir en dos órdenes.` },
          { id: 'juntos', valor: 2 * fact(q.m - 1), error: 'AT-COMPLEMENTO', siFuera: v => `Contaste bien las filas con los dos juntos, que son ${v}. Son justamente las que no sirven: hay que quitarlas del total.` },
          { id: 'libre', valor: fact(q.m), error: 'AT-SIN-CONDICION', siFuera: v => `Contaste bien el total, ${v}. Pero en varias de esas filas los dos quedan juntos, y esas no sirven.` },
        ], con('formas')) : opciones(2 * fact(q.m - 1), [
          { id: 'bloque', valor: fact(q.m - 1), error: 'AT-BLOQUE', siFuera: v => `Contaste bien a los dos como una pieza y salió ${v}. Falta multiplicar por los dos órdenes que tienen entre ellos.` },
          { id: 'libre', valor: fact(q.m), error: 'AT-SIN-CONDICION', siFuera: v => `Contaste bien todas las filas, ${v}. Pero en muchas los dos quedan separados, y esas no sirven.` },
          { id: 'otros', valor: 2 * fact(q.m - 2), error: 'AT-BLOQUE', siFuera: v => `Contaste el orden de los dos y el de los demás. Pero ${v} deja a la pareja siempre en el mismo lugar de la fila.` },
        ], con('formas'))));
        const J = 2 * fact(q.m - 1), T_ = fact(q.m);
        return { pregunta: sep ? `${q.m} ${u} hacen fila. ${p[0].toUpperCase() + p.slice(1)} no pueden quedar juntos. ¿De cuántas formas puede quedar la fila?`.replace(/(primas|mamá) no pueden quedar juntos/, '$1 no pueden quedar juntas') : `${q.m} ${u} se ponen en fila, y ${p} van siempre ${/primas|mamá/.test(p) ? 'juntas' : 'juntos'}, en cualquier orden. ¿De cuántas formas puede quedar la fila?`,
          datos: sep ? [D_TOTAL, D_JUNTOS] : [D_JUNTOS, D_FACT], opciones: ops,
          solucion: sep ? { texto: 'Del total se quitan las filas con los dos juntos.', ecuacion: [`${q.m}! − ${q.m - 1}! · `, H('2!'), ` = ${fm(T_)} − ${fm(J)} = `, R(T_ - J)] } : { texto: `Los dos son una pieza: hay ${q.m - 1} piezas, y dentro de la pieza, 2 órdenes.`, ecuacion: [`${q.m - 1}! · `, H('2!'), ` = ${fm(fact(q.m - 1))} · `, H(2), ' = ', R(J)] } };
      },
    },
  };

  // ---------- Casilleros del laboratorio (antes, el juego de la idea 2) ----------
  // Cambia: cuántos objetos hay y cuántos puestos se llenan. Permanece: un casillero por puesto, de izquierda a derecha.
  // Progresa: cada casillero tiene una opción menos. Se reserva: llenar todos los puestos (n!). Debe verse: n, n − 1, n − 2…
  const casilleros = (n, r, rep = false) => ({
    columnas: ['puesto', ...Array.from({ length: r }, (_, k) => ({ t: `${k + 1}.º`, color: 'i' }))], cabeza: true, filasMax: 1,
    filas: [[{ t: 'opciones', color: 'o' }, ...Array.from({ length: r }, (_, k) => ({ t: String(rep ? n : Math.max(0, n - k)), color: 'f', paso: k + 1 }))]],
  });
  const manijaPuestos = datosDe => ({
    id: 'puestos', etiqueta: 'último puesto', color: 'c-i',
    donde: v => bordeDerecho(TABLA().geometria(datosDe(v)), v.r),
    mover: (pt, v) => ({ r: columnasHasta(TABLA().geometria(datosDe(v)), pt.x, v.r) }),
  });

  // ---------- Laboratorio ----------
  // Grupos contra órdenes: una fila por cada r de 0 a 8; la de r y la de n − r tienen los mismos grupos. Con r > n no
  // hay forma de elegir: esas filas dan 0 y se ven atenuadas.
  // Opciones de cada puesto y su producto (los casilleros libres): las usan la lectura y los retos.
  const opcionesPuestos = v => Array.from({ length: v.r }, (_, k) => (v.rep === 'si' ? v.n : Math.max(0, v.n - k)));
  const formasPuestos = v => opcionesPuestos(v).reduce((a, b) => a * b, 1);
  const tablaGrupos = (n, r) => ({
    columnas: [{ t: 'r', color: 'i' }, 'órdenes', { t: 'r!', color: 'h' }, { t: 'grupos', color: 'f' }], filasMax: 9,
    filas: Array.from({ length: 9 }, (_, k) => [{ t: String(k), color: 'i', tenue: k > n }, { t: f(V(n, k)), tenue: k > n }, { t: f(fact(k)), tenue: k > n }, { t: f(C(n, k)), color: 'f', resalta: k <= n && (k === r || k === n - r), tenue: k > n }]),
  });

  // Mesa 3D (ronda 4, docs/3d.md, 3D de contexto): el menú con postre. Con dos tiempos los menús son una tabla; con tres,
  // una caja: cada cubito es un menú. Cambia: cuántos platos hay de cada tiempo y lo que se fija · Permanece: un cubito
  // por menú · Progresa: la caja, que crece por un lado a la vez · Se reserva: el violeta, para los menús con un plato fijo ·
  // Debe verse: «y» multiplica: entradas · segundos · postres. Las cuentas son MDa.multiplicacion (regla 1).
  const FIJA = { nada: 'Nada', entrada: 'La primera entrada', postre: 'El primer postre' };
  const menus3 = v => MDa.multiplicacion([v.e, v.s, v.p]);
  const fijos = v => (v.fija === 'entrada' ? MDa.multiplicacion([1, v.s, v.p]) : v.fija === 'postre' ? MDa.multiplicacion([v.e, v.s, 1]) : menus3(v));
  function datosMenu(v) {
    const bloques = [];
    for (let k = 0; k < v.p; k++) for (let j = 0; j < v.s; j++) for (let i = 0; i < v.e; i++)
      bloques.push({ x: i, y: j, z: k, g: (v.fija === 'entrada' ? i === 0 : v.fija === 'postre' ? k === 0 : true) ? 0 : 1 });
    return {
      bloques,
      grupos: [
        { nombre: v.fija === 'nada' ? 'menús' : 'menús con ese plato fijo', color: 'c-f', dice: `${fijos(v)} menús` + (v.fija === 'nada' ? '' : ` con ${FIJA[v.fija].toLowerCase()}`) },
        { nombre: 'menús con otro plato', dice: `${menus3(v) - fijos(v)} menús con otro plato` },
      ],
      // Cada tiempo junto a su lado, afuera de la caja (el margen crece con la caja, para no caer encima).
      marcas: (o => [
        { p: [v.e / 2, -o, 0], texto: `${v.e} ${v.e === 1 ? 'entrada' : 'entradas'}`, color: 'c-o' },
        { p: [v.e + o, v.s * 0.6, 0], texto: `${v.s} ${v.s === 1 ? 'segundo' : 'segundos'}`, color: 'c-i' },
        { p: [-o, -o, v.p / 2], texto: `${v.p} ${v.p === 1 ? 'postre' : 'postres'}`, color: 'c-h' },
      ])(0.9 + 0.2 * Math.max(v.e, v.s, v.p)),
      alt: `Caja de ${v.e} por ${v.s} por ${v.p}: ${menus3(v)} menús distintos` + (v.fija === 'nada' ? '.' : `, ${fijos(v)} de ellos marcados, con ${FIJA[v.fija].toLowerCase()}.`),
    };
  }
  const mesaMenu = {
    id: 'menu-con-postre', titulo: 'El menú con postre', pieza: 'ari-cubitos-3d',
    consigna: 'Cada cubito es un menú: una entrada, un segundo y un postre. Gira la caja y cambia cuántos platos hay.',
    controles: [
      { id: 'e', etiqueta: 'Entradas', color: 'c-o', min: 1, max: 5, paso: 1, inicio: 2, decimales: 0 },
      { id: 's', etiqueta: 'Segundos', color: 'c-i', min: 1, max: 5, paso: 1, inicio: 3, decimales: 0 },
      { id: 'p', etiqueta: 'Postres', color: 'c-h', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0 },
      { id: 'fija', etiqueta: 'Fija', opciones: Object.keys(FIJA).map(k => ({ valor: k, texto: FIJA[k] })) },
    ],
    dibujo: v => ({ datos: datosMenu(v), estado: {} }),
    lectura: v => [`${v.e} · ${v.s} · ${v.p} = `, { v: 'c-f', t: String(menus3(v)) }, (menus3(v) === 1 ? ' menú' : ' menús') + (v.fija === 'nada' ? '' : `; ${fijos(v)} ${fijos(v) === 1 ? 'marcado' : 'marcados'}`)],
    invitaciones: [
      { texto: 'Con al menos dos platos de cada tiempo, arma justo 24 menús.',
        logrado: v => v.e > 1 && v.s > 1 && v.p > 1 && menus3(v) === 24,
        bien: 'Cada lado de la caja multiplica: 24 cubitos, ninguno repetido.',
        pista: 'Busca tres números, de 2 o más, que multiplicados den 24.' },
      { texto: 'Con 9 platos en total, consigue la mayor cantidad de menús.',
        logrado: v => v.e + v.s + v.p === 9 && menus3(v) === 27,
        bien: 'Repartir parejo da más: 3 · 3 · 3 = 27 le gana a 2 · 3 · 4 = 24.',
        pista: 'Reparte los 9 platos lo más parejo que puedas.' },
      { texto: 'Fija la primera entrada en una caja de 3 × 3 × 3: ¿cuántos menús quedan?',
        logrado: v => v.e === 3 && v.s === 3 && v.p === 3 && v.fija === 'entrada',
        bien: 'Una capa de 3 · 3 = 9: fijar un plato quita un factor.',
        pista: 'Pon 3 en cada tiempo y elige «La primera entrada».' },
      { texto: 'Guarda dos casos con los mismos menús y cajas de distinta forma.',
        logrado: (v, g) => g.some(x => g.some(y => menus3(x) === menus3(y) && [x.e, x.s, x.p].sort().join() !== [y.e, y.s, y.p].sort().join())),
        bien: 'El orden de los factores no cambia el producto, pero la caja sí cambia.',
        pista: 'Prueba 2 · 2 · 3 y después 4 · 3 · 1. Guarda los dos.' },
    ],
  };

  // Mesa 3D (Mesa 7, 22 dic 2026): contar sin listar, en cinco lugares. La figura recorre los resultados uno por uno; la
  // cuenta los da todos. Cambia: el lugar, n y r · Permanece: la pregunta «¿cuándo dos resultados son el mismo?» ·
  // Progresa: del producto (ropero, candado) al orden (cola) y a lo que se agrupa (ronda, equipo) · Se reserva: el marco
  // violeta, para el resultado que se mira · Debe verse: girar la ronda no la cambia, y el equipo no depende de quién entra
  // primero. Todo sale de nucleo/conteo3d.js con el motor de plantillas/probabilidad-dados (regla 1).
  const c3 = v => C3.escena(v);
  const enO = t => ({ v: 'c-o', t: String(t) }), enI = t => ({ v: 'c-i', t: String(t) }), enD = t => ({ v: 'c-f', t: f(t) });
  const mesaContar = {
    id: 'contar-sin-listar', titulo: 'Contar sin listar', pieza: 'ari-conteo-3d',
    consigna: 'Elige un lugar y gira. ¿Cuándo dos resultados son el mismo? En la mesa redonda se sientan todos: r no cuenta.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', inicio: 'ropero', opciones: [{ valor: 'ropero', texto: 'Ropero' }, { valor: 'candado', texto: 'Candado' }, { valor: 'cola', texto: 'Cola' },
        { valor: 'ronda', texto: 'Mesa redonda' }, { valor: 'equipo', texto: 'Equipo' }] },
      { id: 'n', etiqueta: 'n', color: 'c-o', min: 3, max: 6, paso: 1, inicio: 4, decimales: 0 },   // no 5: con n = 5 la ronda y la cola dan las respuestas de las predicciones 3 y 5
      { id: 'r', etiqueta: 'r', color: 'c-i', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0 },
      { id: 't', etiqueta: 'Resultado', min: 1, max: 36, paso: 1, inicio: 1, decimales: 0, auto: { velocidad: 0.5, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: c3(v).datos, estado: {} }),
    lectura: v => {
      const x = c3(v);
      if (x.caso === 'ropero') return [enO(x.n), ' · ', enI(x.r), ' · ', { v: 'c-h', t: '2' }, ' = ', enD(x.total), ` atuendos; va el ${x.k}`];
      if (x.caso === 'candado') return [Array(x.r).fill(x.n).join(' · '), ' = ', enD(x.total), ` claves; va la ${x.quien}`];
      if (x.caso === 'cola') return [Array.from({ length: x.r }, (_, i) => x.n - i).join(' · '), ' = ', enD(x.total), ` colas; va ${x.quien}`];
      if (x.caso === 'ronda') return [`${f(x.filas)} ÷ ${x.iguales} = `, enD(x.total), ` rondas; va la ${x.grupo}`, x.giro ? `, girada ${x.giro} ${x.giro === 1 ? 'asiento' : 'asientos'}` : ''];
      return [`${f(x.filas)} ÷ ${x.iguales} = `, enD(x.total), ` ${x.total === 1 ? 'equipo' : 'equipos'}; va ${x.quien}`];
    },
    invitaciones: [
      { texto: 'Arma un ropero con justo 24 atuendos.',
        logrado: v => v.caso === 'ropero' && c3(v).total === 24,
        bien: 'Polos por pantalones por zapatillas: tres lados que se multiplican.',
        pista: 'Los pares de zapatillas son 2: polos por pantalones tiene que dar 12.' },
      { texto: 'Consigue un candado con más de 200 claves.',
        logrado: v => v.caso === 'candado' && c3(v).total > 200,
        bien: 'Cada anillo conserva sus 6 caras: 6 · 6 · 6 = 216.',
        pista: 'Cada anillo más vuelve a multiplicar por el número de caras.' },
      { texto: 'En la mesa redonda, pausa cuando la ronda esté girada, pero sea la misma.',
        logrado: v => v.caso === 'ronda' && c3(v).giro > 0,
        bien: 'Todos se corrieron, y cada uno conserva a sus dos vecinos: es la misma ronda.',
        pista: 'Mira el resultado 2: todos se corrieron un asiento.' },
      { texto: 'Guarda una cola y un equipo con los mismos n y r (r mayor que 1).',
        logrado: (v, gs) => gs.some(a => a.caso === 'cola' && a.r > 1 && gs.some(b => b.caso === 'equipo' && b.n === a.n && b.r === a.r)),
        bien: 'Cada equipo sale r! veces entre las colas, una por cada orden.',
        pista: 'Guarda la cola, cambia solo el lugar a «Equipo» y guarda otra vez.' },
      { texto: 'Consigue justo 10 equipos distintos.',
        logrado: v => v.caso === 'equipo' && c3(v).total === 10,
        bien: 'Con 5 personas, elegir 2 o elegir 3 da los mismos 10 equipos.',
        pista: 'Prueba con 5 personas y cambia cuántas entran.' },
    ],
  };

  return {
    unidad: 'aritmetica.analisis-combinatorio',
    version: '1.0.0',
    estado: 'completa',
    calidad: 2,
    requiere: ['/nucleo/kit/piezas/arit-conteo.js', '/nucleo/kit/piezas/arit-tabla.js', '/plantillas/probabilidad-dados/motor.js', '/nucleo/kit/piezas/ari-cubitos-3d.js', '/nucleo/conteo3d.js', '/nucleo/kit/piezas/ari-conteo-3d.js', '/app/sala/holo-tienda.js', '/app/sala/holo-azar.js', '/contenido/escenas/aritmetica/analisis-combinatorio.js'],
    // Glosario por tema (docs/teoria.md, 4d). «Variación» aquí es la de contar; la «variación porcentual» es de porcentajes.
    // Palabras que el curso define para otra cosa (el varón y la mujer de una mezcla, los términos de una proporción, la
    // ley de una aleación…): aquí van en su sentido corriente y no se marcan.
    glosarioSin: ['pareja', 'medios', 'extremos', 'total', 'caso', 'ley', 'fórmula', 'muestra', 'base del porcentaje', 'fracción propia', 'conjunto', 'conjunto vacío', 'reponer', 'media aritmética', 'inclusión'],
    glosario: [
      { termino: 'principio de multiplicación', def: 'Si una tarea se hace en etapas seguidas, las formas de cada etapa se multiplican entre sí.', simple: 'Primero una cosa y después otra: se multiplica.',
        ejemplos: ['2 panes y 3 rellenos: 2 · 3 = 6 sándwiches.', '4 polos y 2 shorts: 8 uniformes.', 'Una letra entre 5 y una cifra entre 10: 50 códigos.'], ver: ['principio de adición'] },
      { termino: 'principio de adición', def: 'Si se elige una sola opción entre grupos que no comparten nada, las formas de cada grupo se suman.', simple: 'Una sola cosa, de un grupo o del otro: se suma.',
        ejemplos: ['3 combis o 2 buses: 3 + 2 = 5 formas de viajar.', '7 cuentos o 2 historietas: 9 lecturas para elegir una.', 'Un helado entre 4 de leche y 3 de agua: 7.'], ver: ['principio de multiplicación'] },
      { termino: 'factorial', formas: ['factorial', 'factoriales'], simbolo: 'n!', def: 'Producto de los enteros de 1 hasta n: cuenta las formas de ordenar n objetos distintos. Además, 0! = 1.', simple: 'Multiplicar bajando de uno en uno hasta llegar a 1.',
        ejemplos: ['3! = 3 · 2 · 1 = 6.', '5! = 5 · 4 · 3 · 2 · 1 = 120.', '7! = 7 · 6! = 5040.'], ver: ['permutación'] },
      { termino: 'variación', simbolo: 'V', def: 'Cada forma de elegir r objetos de n y ponerlos en orden: el orden sí importa.', simple: 'Llenar unos puestos distintos con algunas de las personas.',
        ejemplos: ['Presidente y secretario entre 5 personas: 5 · 4 = 20.', 'Oro y plata entre 6 atletas: 30.', 'Dos letras distintas entre 4, en orden: 12.'], ver: ['combinación', 'permutación'] },
      { termino: 'permutación', def: 'Cada forma de ordenar en fila todos los objetos de un grupo; con n distintos hay n!.', simple: 'Un orden de todos, sin dejar a nadie fuera.',
        ejemplos: ['3 cuadros en una pared: 3! = 6 órdenes.', '6 personas en una cola: 720.', 'ABC, ACB y BAC son tres órdenes de las mismas letras.'], ver: ['factorial', 'variación'] },
      { termino: 'permutación circular', formas: ['permutación circular', 'permutaciones circulares'],
        def: 'Orden en ronda, donde girar a todos no cambia nada; con n objetos distintos hay (n − 1)!.', simple: 'Un orden sin primer lugar: importa quién está junto a quién.',
        ejemplos: ['3 personas en ronda: 2! = 2.', '6 personas en una mesa redonda: 5! = 120.', 'A-B-C y B-C-A son la misma ronda.'], ver: ['permutación'] },
      { termino: 'reflejo', local: true, formas: ['reflejo', 'reflejos'], def: 'La misma figura vista en un espejo: lo que estaba a la izquierda queda a la derecha.', simple: 'Como tu imagen en el espejo.',
        ejemplos: ['Tu mano izquierda en el espejo parece la derecha.', 'Una ronda A-B-C-D leída al revés es A-D-C-B.', 'La letra b en el espejo parece una d.'], ver: ['permutación circular'] },
      { termino: 'permutación con repetición', formas: ['permutación con repetición', 'permutaciones con repetición'],
        def: 'Orden de objetos donde algunos son iguales: n! se divide entre el factorial de cada grupo de iguales.', simple: 'Un orden donde cambiar dos iguales no se nota.',
        ejemplos: ['Las letras de CASA: 4! ÷ 2! = 12 palabras.', 'Las de OJO: 3! ÷ 2! = 3.', 'Dos fichas negras y dos blancas en fila: 6.'], ver: ['permutación', 'factorial'] },
      { termino: 'anagrama', formas: ['anagrama', 'anagramas'], def: 'Palabra que sale al cambiar de orden todas las letras de otra, tenga sentido o no.', simple: 'Las mismas letras, en otro orden.',
        ejemplos: ['AMOR y RAMO salen de las letras de ROMA.', 'LAGO y GALO tienen las mismas letras.', 'SACA sale de las letras de CASA.'], ver: ['permutación con repetición'] },
      { termino: 'combinación', formas: ['combinación', 'combinaciones'], def: 'Grupo de r objetos elegidos entre n, sin importar el orden: A con B es igual a B con A.', simple: 'Importa quiénes están, no en qué orden se eligieron.',
        ejemplos: ['Una comisión de 2 entre 5 personas: 10.', 'Dos sabores de helado en un vaso, entre 4: 6.', 'Ana con Luz es la misma pareja que Luz con Ana.'], ver: ['variación', 'número combinatorio'] },
      { termino: 'número combinatorio', simbolo: 'C', formas: ['número combinatorio', 'números combinatorios'],
        def: 'Cuántos grupos distintos de r se forman con n objetos: n! entre r! y entre (n − r)!.', simple: 'La cantidad de grupos posibles, escrita con una C.',
        ejemplos: ['C(5, 2) = 120 ÷ (2 · 6) = 10.', 'C(4, 4) = 1: entran todos.', 'C(6, 1) = 6: entra uno solo.'], ver: ['combinación'] },
      { termino: 'independiente', formas: ['independiente', 'independientes'],
        def: 'Se dice de etapas o eventos en que lo ocurrido en uno no cambia lo que puede pasar en otro.', simple: 'Lo que pasa en uno no afecta al otro.',
        ejemplos: ['Dos dados: lo que sale en el primero no cambia el segundo.', 'El color de la mochila y el tipo de lapicero.', 'La primera y la segunda cifra de una clave.'], ver: ['principio de multiplicación'] },
      { termino: 'bloque', local: true, formas: ['bloque', 'bloques'], def: 'Conjunto de personas u objetos que van siempre juntos y se cuentan como una sola pieza.', simple: 'Como si estuvieran amarrados.',
        ejemplos: ['Dos hermanos que se sientan juntos.', 'Los tomos de una misma novela en un estante.', 'Tres amigas que no se separan en la fila.'], ver: ['permutación'] },
      { termino: 'al menos', local: true, formas: ['al menos', 'por lo menos'], def: 'Esa cantidad o más, nunca una cantidad menor que la que se dice.', simple: 'De ahí para arriba.',
        ejemplos: ['Al menos dos hijos: dos, tres o más.', 'Lo contrario de al menos uno es ninguno.', 'Al menos 11 de nota: 11 o más.'] },
    ],
    // Laboratorio: juego libre, sin preguntas. Los casilleros libres juntan con y sin repetición y el caso de más puestos
    // que personas; la tabla de grupos compara órdenes y grupos para todo r a la vez; la tercera es el menú de la idea 1.
    laboratorio: [
      mesaContar,
      mesaMenu,
      {
        id: 'casilleros-libres', titulo: 'Casilleros con y sin repetir', pieza: 'arit-tabla',
        consigna: 'Llena r puestos con n objetos. Elige si un objeto puede repetirse. Prueba más puestos que objetos.',
        controles: [
          { id: 'n', etiqueta: 'n', color: 'c-o', min: 2, max: 10, paso: 1, inicio: 4, decimales: 0 },
          { id: 'r', etiqueta: 'r', color: 'c-i', min: 1, max: 6, paso: 1, inicio: 3, decimales: 0 },
          { id: 'rep', etiqueta: 'Repetir', opciones: [{ valor: 'no', texto: 'sin repetir' }, { valor: 'si', texto: 'se puede repetir' }] },
        ],
        dibujo: v => ({ datos: casilleros(v.n, v.r, v.rep === 'si'), estado: { paso: v.r } }),
        lectura: v => {
          const xs = opcionesPuestos(v);
          return [`${v.rep === 'si' ? 'repitiendo' : 'sin repetir'}: ${xs.join(' · ')} = ${f(formasPuestos(v))}`];
        },
        invitaciones: [
          { texto: 'Consigue justo 120 formas sin repetir.',
            logrado: v => v.rep === 'no' && formasPuestos(v) === 120,
            bien: 'Hay más de un camino a 120. ¿Cuántos encontraste?' },
          { texto: 'Sin repetir, pon más puestos que objetos.',
            logrado: v => v.rep === 'no' && v.r > v.n && formasPuestos(v) === 0,
            bien: 'A algún puesto no le queda nadie: cero formas.' },
          { texto: 'Busca la mayor cantidad de formas que permiten los controles.',
            logrado: v => formasPuestos(v) === Math.pow(10, 6),
            bien: 'Un millón: cada uno de los 6 puestos tiene sus 10 opciones.' },
          { texto: 'Guarda el mismo n y r dos veces: una sin repetir y otra repitiendo.',
            logrado: (v, gs) => gs.some(g => g.n === v.n && g.r === v.r && g.rep !== v.rep && formasPuestos(g) !== formasPuestos(v)),
            bien: 'Repetir da más formas: cada puesto conserva todas sus opciones.' },
        ],
        arrastres: [manijaPuestos(v => casilleros(v.n, v.r, v.rep === 'si'))],
      },
      {
        id: 'grupos-ordenes', titulo: 'Órdenes contra grupos', pieza: 'arit-tabla',
        consigna: 'Cada fila elige r de n. Compara los órdenes con los grupos. ¿Qué otra fila tiene los mismos grupos? Prueba r mayor que n.',
        controles: [
          { id: 'n', etiqueta: 'n', color: 'c-o', min: 1, max: 8, paso: 1, inicio: 5, decimales: 0 },
          { id: 'r', etiqueta: 'r', color: 'c-i', min: 0, max: 8, paso: 1, inicio: 2, decimales: 0 },
        ],
        dibujo: v => ({ datos: tablaGrupos(v.n, v.r), estado: { fila: v.r } }),
        lectura: v => [`n = ${v.n}, r = ${v.r}: ${f(V(v.n, v.r))} ${V(v.n, v.r) === 1 ? 'orden' : 'órdenes'} ÷ ${f(fact(v.r))} = ${f(C(v.n, v.r))} ${C(v.n, v.r) === 1 ? 'grupo' : 'grupos'}`],
        invitaciones: [
          { texto: 'Busca una fila donde órdenes y grupos coincidan, con r mayor que 0.',
            logrado: v => v.r >= 1 && v.r <= v.n && V(v.n, v.r) === C(v.n, v.r),
            bien: 'Con un solo elegido no hay nada que ordenar: 1! = 1.' },
          { texto: 'Consigue justo 35 grupos.',
            logrado: v => C(v.n, v.r) === 35,
            bien: 'Elegir 3 de 7 es dejar fuera 4: por eso también sale con r = 4.' },
          { texto: 'Con n = 8, busca la r que da más grupos.',
            logrado: v => v.n === 8 && [0, 1, 2, 3, 4, 5, 6, 7, 8].every(k => C(8, k) <= C(8, v.r)),
            bien: 'El máximo cae al medio: 70 grupos con r = 4.' },
          { texto: 'Guarda dos casos con el mismo n y los mismos grupos, pero distinta r.',
            logrado: (v, gs) => gs.some(g => g.n === v.n && g.r !== v.r && g.r <= g.n && v.r <= v.n && C(g.n, g.r) === C(v.n, v.r)),
            bien: 'Elegir r es lo mismo que dejar fuera n − r.' },
        ],
        // Se baja por la tabla: la fila tocada es r (la manija va en el borde de la columna r, sin tapar el número).
        arrastres: [{ id: 'fila-r', etiqueta: 'fila de r', color: 'c-i',
          donde: v => { const g = TABLA().geometria(tablaGrupos(v.n, v.r)); return { x: g.xs[1], y: g.celda(v.r, 0).y }; },
          mover: (pt, v) => ({ r: filasHasta(TABLA().geometria(tablaGrupos(v.n, v.r)), pt.y) - 0.5 }) }],
      },
      { id: 'menu', titulo: 'El menú', pieza: PZ, consigna: principios.juega.consigna, controles: principios.juega.controles, dibujo: principios.juega.dibujo, lectura: principios.juega.lectura, arrastres: principios.juega.arrastres,
        invitaciones: [
          { texto: 'Arma justo 12 menús distintos.',
            logrado: v => menus(v) === 12,
            bien: 'Doce bandejas: cada entrada va con cada segundo.' },
          { texto: 'Con 6 platos en total, consigue la mayor cantidad de menús.',
            logrado: v => v.e + v.s === 6 && [1, 2, 3, 4, 5].every(e => e * (6 - e) <= menus(v)),
            bien: 'Repartir parejo da más: 3 · 3 = 9 le gana a 2 · 4 = 8.' },
          { texto: 'Guarda dos casos con los mismos menús y distinto número de entradas.',
            logrado: (v, gs) => gs.some(g => g.e !== v.e && menus(g) === menus(v)),
            bien: 'Filas por columnas: girar el rectángulo no cambia cuántas bandejas hay.' },
        ] },
    ],
    historia: {
      texto: 'El triángulo aritmético, que reúne las cuentas de esta unidad, se conocía en varias tradiciones antes de Pascal. Su aporte fue estudiar con orden sus propiedades y usos. La dificultad de entonces es la de hoy: decidir qué resultados cuentan como distintos. El orden y la repetición cambian lo que se cuenta; la fórmula viene después.',
      pregunta: '¿Cuándo dos resultados son en realidad el mismo?',
      fuente: { titulo: 'O’Connor y Robertson, Blaise Pascal — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Pascal/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'contar-sin-listar': ['principios', 'variaciones', 'circular', 'combinaciones'],
      'menu-con-postre': ['principios'],
      'casilleros-libres': ['variaciones'],
      'grupos-ordenes': ['combinaciones'],
      'menu': ['principios'],
    },
    ideas: [principios, variaciones, circular, repeticion, combis, restricciones],
  };
});
