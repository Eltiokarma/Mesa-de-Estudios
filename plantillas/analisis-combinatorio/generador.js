/*
 * Generador: análisis combinatorio, una práctica por idea (unidad aritmetica.analisis-combinatorio, tanda B2; propuesta:
 * docs/tanda-b2/propuesta-aritmetica.md). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['analisis-combinatorio']) y en Node. Las prácticas viejas (probabilidad-dados y probabilidad-conteo)
 * quedan en «Más mesas del tema».
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   principios     canasta { a, b, c } · plato-bebida { a, b, c } · dos-lineas { a, b, c, d }
 *   variaciones    puestos { n, r } · clave { n, r } · numeros { d }
 *   circular       ronda { n } · aro { n } · opuestos { n }
 *   repeticion     palabra { pal } · colores { a, b, c } · calles { a, b }
 *   combinaciones  grupo { n, r } · pares { n } · mixto { m, p, k, q }
 *   restricciones  juntos { n, k } · separados { n } · al-menos { m, k, p }
 *
 * Convenios (los dice cada enunciado): personas y objetos son distintos salvo que se diga; en ronda, girar no da otra forma
 * y el reflejo sí; el aro (llavero, pulsera) se gira y se voltea.
 *
 * Errores: AR17 (orden, documentado) y AR19 (repetición, parcial) están en
 * docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md; los AT-* son hipótesis de la unidad. Cada explicación dice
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
  const ID = 'analisis-combinatorio';
  const UNIDAD = 'aritmetica.analisis-combinatorio';
  const FUENTE = 'docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md';
  const RESPALDO = { AR17: 'documentado', AR19: 'parcial' };
  const f = x => { const t = P.formatear(x, 0); return Math.abs(x) < 10000 ? t.replace(/\s/g, '') : t; };
  const e = (id, valor, explica) => ({ id, valor, explica, respaldo: RESPALDO[id] || 'hipotesis' });
  const v = P.v;
  const fact = k => (k <= 1 ? 1 : k * fact(k - 1));
  const V = (n, r) => fact(n) / fact(n - r);
  const C = (n, r) => (r > n ? 0 : V(n, r) / fact(r));
  const baja = (n, r) => Array.from({ length: r }, (_, i) => n - i).join(' × ');
  const veces = (n, r) => Array(r).fill(n).join(' × ');
  const cuenta = pal => { const c = {}; for (const x of pal) c[x] = (c[x] || 0) + 1; return c; };
  const reps = pal => Object.entries(cuenta(pal)).filter(([, k]) => k > 1);
  const nPal = pal => reps(pal).reduce((a, [, k]) => a / fact(k), fact(pal.length));

  const D = {
    yo: 'Etapas seguidas: se multiplican. Una sola elección entre grupos separados: se suman.',
    va: 'V(n, r) = n × (n − 1) × …, con r factores: con orden y sin repetir.',
    po: 'Con orden y si se puede repetir: n × n × …, con r factores.',
    ro: 'Ronda de n personas distintas: (n − 1)! formas, si girar no cambia nada.',
    ar: 'Aro de n objetos distintos, que se gira y se voltea: (n − 1)! ÷ 2 formas.',
    fa: 'n! = n × (n − 1) × … × 1.',
    re: 'n objetos con a iguales de una clase y b de otra: n! ÷ (a! × b!).',
    co: 'C(n, r) = n! ÷ (r! × (n − r)!): sin orden y sin repetir.',
    ju: 'Los que van juntos se cuentan como una pieza, y se multiplica por sus órdenes internos.',
    to: 'Los que cumplen = todos − los que no cumplen.',
  };
  const COLOR = { x: { nombre: 'los resultados', color: 'f' }, a: { nombre: 'lo que hay para elegir', color: 'o' }, b: { nombre: 'los puestos', color: 'i' } };
  function cerrar(rng, o) {
    const texto = x => `${f(x)} ${o.u}`, sirve = z => Number.isInteger(z.valor) && z.valor > 1 && Math.abs(z.valor - o.correcta) >= 0.02 * o.correcta;
    const errores = o.errores.filter(sirve).map(z => ({ id: z.id, valor: z.valor, explicacion: z.explica(texto(z.valor)), respaldo: z.respaldo, fuente: z.respaldo === 'hipotesis' ? null : FUENTE }));
    const alternativas = P.armar({ correcta: o.correcta, errores, rng, texto });
    if (alternativas.length < 4) return null;
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: [o.enunciado], pregunta: [o.pregunta], datos: o.datos_.slice(), alternativas,
      solucion: o.solucion.map(l => [l]).concat([['Respuesta: ', v('x', texto(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: o.u }, _datos: o.datos,
    };
  }
  const ent = (rng, lo, hi) => rng.entero(lo, hi);
  // La pregunta nombra lo que se cuenta, con su género: «¿Cuántas mesas distintas puede haber?» (auditoría, 23 dic).
  const FEM = /^(canastas|mesas|mochilas)/;
  const cuantos = (u, antes = '') => { const q = `${FEM.test(u) ? 'cuántas' : 'cuántos'} ${u} ${FEM.test(u) ? 'distintas' : 'distintos'} puede haber?`; return antes ? `${antes}¿${q}` : `¿${q[0].toUpperCase()}${q.slice(1)}`; };

  // ---------- Idea 1 ----------
  function tCanasta(rng) {
    const [en, x, y, z, u] = rng.elegir([
      ['Una bodega arma canastas con una bolsa de arroz, una lata y una botella de aceite', 'marcas de arroz', 'clases de lata', 'marcas de aceite', 'canastas'],
      ['Un taller hace mesas con un tablero, un juego de patas y un barniz', 'tableros', 'juegos de patas', 'barnices', 'mesas'],
      ['Un viaje se arma con un bus de ida, un hotel y un bus de vuelta', 'buses de ida', 'hoteles', 'buses de vuelta', 'viajes'],
    ]), a = ent(rng, 2, 6), b = ent(rng, 2, 6), c = ent(rng, 2, 5), r = a * b * c;
    return cerrar(rng, { datos: { tipo: 'canasta', a, b, c }, datos_: [D.yo], correcta: r, u,
      errores: [e('AT-Y-O', a + b + c, t => `${t} es la suma: valdría si se eligiera una sola cosa. Aquí se elige una de cada clase.`),
        e('AT-ETAPA', a * b, t => `${t} solo combina las dos primeras clases. Falta la tercera.`),
        e('AT-Y-O', a * b + c, t => `${t} multiplica las dos primeras y suma la tercera, que también se combina con cada pareja.`),
        e('AR17', 2 * r, t => `${t} cuenta cada resultado dos veces, como si importara qué se elige primero.`),
        e('AT-Y-O', a * (b + c), t => `${t} suma la segunda y la tercera clase, como si se eligiera solo una de las dos.`)],
      enunciado: `${en}. Hay ${a} ${x}, ${b} ${y} y ${c} ${z}, y todo se puede combinar.`, pregunta: cuantos(u),
      solucion: ['Son tres elecciones seguidas, una de cada clase: se multiplican.', `${a} × ${b} × ${c} = ${f(r)}.`] });
  }
  function tPlatoBebida(rng) {
    const [en, x, y, z, u] = rng.elegir([
      ['Un desayuno lleva un pan y una sola bebida, caliente o fría', 'panes', 'bebidas calientes', 'bebidas frías', 'desayunos'],
      ['Un número de baile lleva una canción y un solo vestuario, de costa o de sierra', 'canciones', 'vestuarios de costa', 'vestuarios de sierra', 'números de baile'],
      ['Un ramo lleva un florero y una sola clase de flor, blanca o roja', 'floreros', 'clases de flor blanca', 'clases de flor roja', 'ramos'],
    ]), a = ent(rng, 3, 7), b = ent(rng, 2, 6), c = ent(rng, 2, 6), r = a * (b + c);
    return cerrar(rng, { datos: { tipo: 'plato-bebida', a, b, c }, datos_: [D.yo], correcta: r, u,
      errores: [e('AT-Y-O', a * b * c, t => `${t} multiplica las tres cantidades, como si se llevara una de cada clase. De las dos últimas se elige una sola.`),
        e('AT-Y-O', a + b + c, t => `${t} suma todo, como si se eligiera una sola cosa en total.`),
        e('AT-Y-O', a * b + c, t => `${t} combina la primera elección solo con uno de los dos grupos.`),
        e('AT-UN-GRUPO', a * Math.max(b, c), t => `${t} cuenta solo uno de los dos grupos de la segunda elección.`),
        e('AR17', 2 * r, t => `${t} cuenta cada resultado dos veces, como si importara qué se elige primero.`)],
      enunciado: `${en}. Hay ${a} ${x}, ${b} ${y} y ${c} ${z}.`, pregunta: cuantos(u),
      solucion: [`La segunda elección es una sola cosa: ${b} + ${c} = ${b + c} opciones.`, `Con la primera forma dos etapas seguidas: ${a} × ${b + c} = ${f(r)}.`] });
  }
  function tDosLineas(rng) {
    const [en, x, y, u] = rng.elegir([
      ['Una fábrica hace mochilas chicas y grandes', 'colores', 'cierres', 'mochilas'],
      ['Una panadería hace panes dulces y salados', 'masas', 'rellenos', 'panes'],
      ['Una imprenta hace carnés cortos y largos', 'papeles', 'diseños', 'carnés'],
    ]), a = ent(rng, 2, 6), b = ent(rng, 2, 6), c = ent(rng, 2, 6), d = ent(rng, 2, 5), r = a * b + c * d;
    if (a * b === c * d || (a === c && b === d)) return null;
    return cerrar(rng, { datos: { tipo: 'dos-lineas', a, b, c, d }, datos_: [D.yo], correcta: r, u,
      errores: [e('AT-Y-O', (a + c) * (b + d), t => `${t} junta las dos clases antes de multiplicar, y combina partes que no van juntas.`),
        e('AT-Y-O', a * b * c * d, t => `${t} multiplica los dos casos, pero cada resultado es de una sola clase.`),
        e('AT-UN-GRUPO', a * b, t => `${t} cuenta solo la primera clase.`),
        e('AT-Y-O', a + b + c + d, t => `${t} suma las cuatro cantidades, y dentro de cada clase hay dos etapas seguidas.`),
        e('AT-UN-GRUPO', c * d, t => `${t} cuenta solo la segunda clase.`)],
      enunciado: `${en}. Para las primeras hay ${a} ${x} y ${b} ${y}; para las otras, ${c} ${x} y ${d} ${y}.`.replace(/Para las primeras(.*)para las otras/, /panes|carnés/.test(u) ? 'Para los primeros$1para los otros' : 'Para las primeras$1para las otras'),
      pregunta: cuantos(u, 'Sin mezclar las dos clases, '),
      solucion: [`Primera clase: ${a} × ${b} = ${a * b}. Segunda clase: ${c} × ${d} = ${c * d}.`, `Cada resultado es de una sola clase: ${a * b} + ${c * d} = ${r}.`] });
  }
  // ---------- Idea 2 ----------
  function tPuestos(rng) {
    const r = ent(rng, 2, 4), n = ent(rng, r + 2, 9), x = V(n, r);
    const [quien, donde] = rng.elegir([['atletas', 'puestos premiados, todos distintos'], ['actores', 'papeles distintos de una obra'], ['practicantes', 'turnos distintos de una posta']]);
    return cerrar(rng, { datos: { tipo: 'puestos', n, r }, datos_: [D.va], correcta: x, u: 'formas',
      errores: [e('AR17', C(n, r), t => `${t} cuenta grupos sin decir a quién le toca cada lugar. Aquí los lugares son distintos.`),
        e('AR19', n ** r, t => `${t} deja que una persona ocupe varios lugares.`),
        e('AT-Y-O', n * r, t => `${t} cuenta parejas de una persona con un lugar, no todas las maneras de llenar los lugares.`),
        e('AT-FACTORIAL', fact(n), t => `${t} ordena a todos, pero hay menos lugares que personas.`),
        e('AT-ETAPA', x * (n - r), t => `${t} llena un lugar de más.`)],
      enunciado: `Hay ${n} ${quien} para ${r} ${donde}. Nadie ocupa más de un lugar y todos los lugares se llenan.`, pregunta: '¿De cuántas formas se pueden repartir?',
      solucion: ['Cada lugar tiene una opción menos que el anterior.', `V(${n}, ${r}) = ${baja(n, r)} = ${f(x)}.`] });
  }
  function tClave(rng) {
    const r = ent(rng, 3, 4), n = ent(rng, 3, 8), x = n ** r;
    const [en, u] = rng.elegir([['Una alarma se apaga pulsando, en orden, botones de un teclado', 'claves'], ['Una cinta de papel recta lleva una tira de sellos en orden, de izquierda a derecha', 'tiras'], ['Un tambor repite una serie de golpes, y cada golpe es de un tipo', 'series']]);
    const que = { claves: ['botones distintos', 'pulsaciones'], tiras: ['sellos distintos', 'lugares'], series: ['tipos de golpe', 'golpes'] }[u];
    return cerrar(rng, { datos: { tipo: 'clave', n, r }, datos_: [D.po, D.va], correcta: x, u,
      errores: [e('AR19', r <= n ? V(n, r) : 0, t => `${t} no deja repetir, y el enunciado sí lo permite.`),
        e('AT-Y-O', n * r, t => `${t} suma las opciones de cada lugar en vez de multiplicarlas.`),
        e('AT-BASE', r ** n, t => `${t} cambia la base con el exponente: los factores son los ${r} lugares.`),
        e('AR17', r <= n ? C(n, r) : 0, t => `${t} no toma en cuenta el orden ni deja repetir.`),
        e('AT-ETAPA', n ** (r - 1), t => `${t} olvida uno de los lugares.`)],
      enunciado: `${en}. Hay ${n} ${que[0]}, se pueden repetir, y se usan ${r} ${que[1]}.`, pregunta: `¿Cuántas ${u} distintas hay?`,
      solucion: ['Como se puede repetir, ningún lugar pierde opciones.', `${veces(n, r)} = ${f(x)}.`] });
  }
  function tNumeros(rng) {
    const d = ent(rng, 3, 9), x = d * (d + 1) ** 2;
    return cerrar(rng, { datos: { tipo: 'numeros', d }, datos_: ['Un número de tres cifras no empieza con 0.', D.po], correcta: x, u: 'números',
      errores: [e('AT-CERO', (d + 1) ** 3, t => `${t} incluye los que empiezan con 0, y esos no tienen tres cifras.`),
        e('AR19', d * d * (d - 1), t => `${t} no deja repetir cifras, y aquí sí se puede.`),
        e('AT-CERO', d ** 3, t => `${t} quita el 0 de los tres lugares, pero solo está prohibido en el primero.`),
        e('AT-Y-O', d + 2 * (d + 1), t => `${t} suma las opciones de los lugares en vez de multiplicarlas.`),
        e('AT-ETAPA', d * (d + 1), t => `${t} llena solo dos lugares.`)],
      enunciado: `Se usan las cifras del 0 al ${d}, y se pueden repetir.`, pregunta: '¿Cuántos números de tres cifras se pueden escribir?',
      solucion: [`La primera cifra no puede ser 0: ${d} opciones. Las otras dos tienen ${d + 1} cada una.`, `${d} × ${d + 1} × ${d + 1} = ${f(x)}.`] });
  }
  // ---------- Idea 3 ----------
  function tRonda(rng) {
    const n = ent(rng, 4, 8), x = fact(n - 1);
    const en = rng.elegir(['danzantes hacen una ronda tomados de las manos, mirando al centro', 'socios se sientan en una mesa redonda de asientos iguales', 'campistas se sientan alrededor de una fogata']);
    return cerrar(rng, { datos: { tipo: 'ronda', n }, datos_: [D.ro], correcta: x, u: 'formas',
      errores: [e('AT-CIRCULAR', fact(n), t => `${t} cuenta filas: cada ronda sale repetida una vez por cada giro.`),
        e('AT-REFLEJO', x / 2, t => `${t} junta cada ronda con su reflejo, y aquí son dos formas distintas.`),
        e('AT-CIRCULAR', fact(n - 2), t => `${t} deja fijas a dos personas; con una basta para que la ronda no gire.`),
        e('AT-CIRCULAR', n, t => `${t} son los giros de una misma ronda, que no cuentan como formas distintas.`),
        e('AT-CIRCULAR', n * n, t => `${t} multiplica personas por asientos, y no ordena a todos.`)],
      enunciado: `${n} ${en}. Girar a todos no da otra forma; el reflejo sí.`, pregunta: '¿De cuántas formas distintas pueden quedar?',
      solucion: ['Se deja fija a una persona y se ordenan las demás.', `(${n} − 1)! = ${n - 1}! = ${f(x)}.`] });
  }
  function tAro(rng) {
    const n = ent(rng, 4, 8), x = fact(n - 1) / 2;
    const en = rng.elegir(['llaves distintas en un llavero circular', 'dijes distintos en una pulsera cerrada', 'semillas distintas en un collar sin broche']);
    return cerrar(rng, { datos: { tipo: 'aro', n }, datos_: [D.ar], correcta: x, u: 'formas',
      errores: [e('AT-REFLEJO', 2 * x, t => `${t} junta los giros, pero cuenta aparte cada orden y su reflejo. Al voltear el aro son el mismo.`),
        e('AT-CIRCULAR', fact(n), t => `${t} cuenta filas. En el aro no hay primer objeto.`),
        e('AT-CIRCULAR', fact(n) / 2, t => `${t} divide por el reflejo, pero no por los giros.`),
        e('AT-CIRCULAR', fact(n - 2), t => `${t} deja fijos dos objetos; con uno basta.`),
        e('AT-REFLEJO', x / 2, t => `${t} divide dos veces entre 2.`),
        e('AT-CIRCULAR', n, t => `${t} son los giros de un mismo orden.`)],
      enunciado: `Se ponen ${n} ${en}. El aro se puede girar y voltear.`, pregunta: '¿De cuántas formas distintas puede quedar?',
      solucion: [`Por los giros se fija un objeto: (${n} − 1)! = ${f(2 * x)}.`, `Al voltearlo, cada orden se junta con su reflejo: ${f(2 * x)} ÷ 2 = ${f(x)}.`] });
  }
  function tOpuestos(rng) {
    const n = rng.elegir([4, 6, 8]), x = fact(n - 2), [p, q] = rng.elegir([['la alcaldesa', 'el gobernador'], ['la abuela', 'el abuelo'], ['la directora', 'la alcaldesa']]);
    return cerrar(rng, { datos: { tipo: 'opuestos', n }, datos_: [D.fa, D.ro], correcta: x, u: 'formas',
      errores: [e('AT-SIN-CONDICION', fact(n - 1), t => `${t} son todas las rondas: falta pedir que los dos queden frente a frente.`),
        e('AT-CIRCULAR', 2 * x, t => `${t} cambia de lugar a los dos, pero ese cambio es girar media vuelta.`),
        e('AT-CIRCULAR', n * x, t => `${t} cuenta aparte cada giro de la misma mesa.`),
        e('AT-REFLEJO', x / 2, t => `${t} junta cada mesa con su reflejo, y son dos formas distintas.`),
        e('AT-CIRCULAR', fact(n - 3), t => `${t} fija a una persona de más.`),
        e('AT-CIRCULAR', n, t => `${t} son los giros de una misma mesa.`)],
      enunciado: `${n} personas se sientan en una mesa redonda de ${n} asientos iguales, repartidos por igual. ${p[0].toUpperCase() + p.slice(1)} y ${q} quedan frente a frente. Girar a todos no da otra forma; el reflejo sí.`, pregunta: '¿De cuántas formas distintas se pueden sentar?',
      solucion: ['Se fija a una de las dos personas; la otra tiene un solo asiento posible, el de enfrente.', `Las otras ${n - 2} se ordenan: ${n - 2}! = ${f(x)}.`] });
  }
  // ---------- Idea 4 ----------
  const PALABRAS = ['ARARAT', 'TERESA', 'PATATA', 'TOMATE', 'CAPACHO', 'ALPACA', 'PAMPA', 'CEBADA', 'QUENA', 'SILLA', 'CARRO', 'AMAUTA', 'TETERA'];
  function tPalabra(rng) {
    const pal = rng.elegir(PALABRAS), rs = reps(pal);
    if (!rs.length) return null;
    const L = pal.length, x = nPal(pal), mayor = Math.max(...rs.map(z => z[1])), suma = rs.reduce((a, z) => a + z[1], 0), prod = rs.reduce((a, z) => a * z[1], 1), den = rs.map(z => `${z[1]}!`).join(' × ');
    return cerrar(rng, { datos: { tipo: 'palabra', pal }, datos_: [D.re, 'Vale cualquier palabra, aunque no tenga sentido.'], correcta: x, u: 'palabras',
      errores: [e('AT-REPETIDOS', fact(L), t => `${t} trata como distintas las letras iguales.`),
        e('AT-REPETIDOS', fact(L) / fact(mayor), t => `${t} divide solo por una de las letras repetidas.`),
        e('AT-FACTORIAL', fact(L) / prod, t => `${t} divide entre cuántas veces está cada letra, y no entre su factorial.`),
        e('AT-FACTORIAL', fact(L) / suma, t => `${t} divide entre la cantidad de fichas repetidas, y no entre los órdenes de cada letra.`),
        e('AT-REPETIDOS', fact(Object.keys(cuenta(pal)).length), t => `${t} usa cada letra una sola vez, y hay que usar todas las fichas.`),
        e('AT-REPETIDOS', x / 2, t => `${t} divide entre 2 una vez de más.`),
        e('AT-ETAPA', L * L, t => `${t} multiplica letras por lugares, y no ordena todas.`)],
      enunciado: `Se ordenan las ${L} letras de ${pal}, usando todas.`, pregunta: '¿Cuántas palabras distintas se pueden formar?',
      solucion: [`Se repiten: ${rs.map(z => `${z[0]}, ${z[1]} veces`).join('; ')}. Cambiarlas entre sí no da otra palabra.`, `${L}! ÷ ${rs.length > 1 ? `(${den})` : den} = ${f(x)}.`] });
  }
  function tColores(rng) {
    const a = ent(rng, 2, 4), b = ent(rng, 2, 3), c = ent(rng, 0, 1), n = a + b + c, x = fact(n) / fact(a) / fact(b);
    const [q, p, s, t_, u] = rng.elegir([['tazas', 'blancas', 'celestes', 'roja', 'filas'], ['macetas', 'verdes', 'marrones', 'blanca', 'filas'], ['sillas', 'negras', 'grises', 'azul', 'filas']]);
    return cerrar(rng, { datos: { tipo: 'colores', a, b, c }, datos_: [D.re], correcta: x, u,
      errores: [e('AT-REPETIDOS', fact(n), t => `${t} trata como distintas las del mismo color.`),
        e('AT-REPETIDOS', fact(n) / fact(a), t => `${t} divide solo por uno de los colores.`),
        e('AT-Y-O', a * b, t => `${t} cuenta parejas de un color con otro, no filas completas.`),
        e('AT-REPETIDOS', fact(a) * fact(b), t => `${t} es lo que hay que dividir: los cambios que no se notan.`),
        e('AT-FACTORIAL', fact(n) / (a * b), t => `${t} divide entre cuántas hay de cada color, y no entre su factorial.`),
        e('AT-Y-O', n, t => `${t} es la cantidad de objetos.`)],
      enunciado: `Se ponen en fila ${a} ${q} ${p} y ${b} ${s}${c ? `, además de 1 ${t_}` : ''}. Las del mismo color son iguales entre sí.`, pregunta: '¿Cuántas filas distintas se pueden formar?',
      solucion: [`Son ${n} lugares, con ${a} iguales de un color y ${b} de otro.`, `${n}! ÷ (${a}! × ${b}!) = ${f(fact(n))} ÷ ${fact(a) * fact(b)} = ${f(x)}.`] });
  }
  function tCalles(rng) {
    const a = ent(rng, 2, 5), b = ent(rng, 2, 4), n = a + b, x = C(n, a), en = rng.elegir(['Una cartera va de la oficina a la última casa', 'Un mototaxi va del paradero al hospital', 'Una patrulla va de la comisaría al estadio']);
    return cerrar(rng, { datos: { tipo: 'calles', a, b }, datos_: ['Cada camino es una fila de pasos hacia el este y hacia el sur.', D.re], correcta: x, u: 'caminos',
      errores: [e('AT-Y-O', a * b, t => `${t} es la cantidad de manzanas, no la de caminos.`),
        e('AT-REPETIDOS', fact(n), t => `${t} trata como distintos los pasos en la misma dirección.`),
        e('AT-REPETIDOS', fact(n) / fact(a), t => `${t} divide solo por los pasos al este; los del sur también son iguales.`),
        e('AT-Y-O', n, t => `${t} es la cantidad de cuadras de un solo camino.`),
        e('AT-Y-O', 2 ** n, t => `${t} deja elegir dirección en cada paso, sin cuidar cuántos hay de cada una.`)],
      enunciado: `${en}: avanza ${a} cuadras al este y ${b} al sur, en el orden que quiera y sin retroceder.`, pregunta: '¿Cuántos caminos distintos puede seguir?',
      solucion: [`Todo camino tiene ${n} pasos: ${a} al este y ${b} al sur. Solo cambia el orden.`, `${n}! ÷ (${a}! × ${b}!) = ${x}.`] });
  }
  // ---------- Idea 5 ----------
  function tGrupo(rng) {
    const r = ent(rng, 2, 4), n = ent(rng, r + 2, 10), x = C(n, r);
    const [que, para] = rng.elegir([['poemas', 'para imprimir en un mismo afiche'], ['vecinos', 'para una comisión sin cargos'], ['frutas', 'para mezclar en un jugo']]), u = 'grupos';
    return cerrar(rng, { datos: { tipo: 'grupo', n, r }, datos_: [D.co], correcta: x, u,
      errores: [e('AR17', V(n, r), t => `${t} toma en cuenta el orden: cada grupo sale repetido.`),
        e('AT-FACTORIAL', r > 2 ? V(n, r) / r : 0, t => `${t} divide entre ${r}, pero los órdenes de cada grupo son ${r}!.`),
        e('AR19', n ** r, t => `${t} toma en cuenta el orden y además deja repetir.`),
        e('AT-Y-O', n * r, t => `${t} multiplica las dos cantidades: cuenta parejas de un elemento con un lugar.`),
        e('AT-FACTORIAL', C(n, r - 1), t => `${t} elige uno menos de los que se piden.`),
        e('AT-Y-O', n - r, t => `${t} es cuántos quedan fuera.`)],
      enunciado: `De ${n} ${que} se eligen ${r} ${para}. No importa el orden y nada se repite.`.replace('nada se repite', que === 'vecinos' ? 'nadie se repite' : 'nada se repite'), pregunta: '¿Cuántos grupos distintos se pueden formar?',
      solucion: [`Solo importa cuáles se eligen: se divide entre los ${r}! = ${fact(r)} órdenes de cada grupo.`, `C(${n}, ${r}) = (${baja(n, r)}) ÷ ${fact(r)} = ${x}.`] });
  }
  function tPares(rng) {
    const n = ent(rng, 5, 14), x = C(n, 2);
    const [en, que, u] = rng.elegir([['Una red une cada par de computadoras con un cable propio. Hay', 'computadoras', 'cables'], ['En un torneo de ajedrez, cada par de jugadores se enfrenta una sola vez. Hay', 'jugadores', 'partidas'], ['En una fiesta, cada par de invitados brinda una sola vez. Hay', 'invitados', 'brindis']]);
    return cerrar(rng, { datos: { tipo: 'pares', n }, datos_: [D.co], correcta: x, u,
      errores: [e('AR17', n * (n - 1), t => `${t} cuenta cada par dos veces, una por cada lado.`),
        e('AR19', n * n, t => `${t} cuenta a cada uno consigo mismo y repite los demás pares.`),
        e('AT-UN-GRUPO', n - 1, t => `${t} son los pares de uno solo; falta contar los demás.`),
        e('AT-Y-O', 2 * n, t => `${t} solo multiplica por 2.`),
        e('AT-FACTORIAL', C(n + 1, 2), t => `${t} agrega el par de cada uno consigo mismo.`)],
      enunciado: `${en} ${n} ${que}.`, pregunta: `¿Cuál es el total de ${u}?`,
      solucion: ['Un par no tiene orden: A con B es lo mismo que B con A.', `C(${n}, 2) = (${n} × ${n - 1}) ÷ 2 = ${x}.`] });
  }
  function tMixto(rng) {
    const m = ent(rng, 4, 7), k = ent(rng, 4, 7), p = ent(rng, 2, 3), q = 2, A = C(m, p), B = C(k, q), x = A * B;
    const [en, g, h] = rng.elegir([['Un botiquín lleva', 'cremas', 'jarabes'], ['Una lista de lectura lleva', 'novelas', 'ensayos'], ['Una delegación lleva', 'atletas', 'nadadores']]);
    return cerrar(rng, { datos: { tipo: 'mixto', m, p, k, q }, datos_: [D.co, D.yo], correcta: x, u: 'formas',
      errores: [e('AT-Y-O', A + B, t => `${t} suma las dos partes, y hay que llevar las dos a la vez.`),
        e('AT-SIN-CONDICION', C(m + k, p + q), t => `${t} junta todo y deja llevar cualquier cantidad de cada clase.`),
        e('AR17', V(m, p) * V(k, q), t => `${t} toma en cuenta el orden dentro de cada parte.`),
        e('AT-UN-GRUPO', A, t => `${t} cuenta solo la primera parte.`),
        e('AT-Y-O', m * k, t => `${t} elige uno solo de cada clase.`)],
      enunciado: `${en} ${p} ${g} y ${q} ${h}, sin importar el orden. Hay ${m} ${g} y ${k} ${h} para elegir, todos distintos.`.replace(/todos distintos/, /cremas|novelas/.test(g) ? 'y nada se repite' : 'y nadie se repite').replace('elegir, y', 'elegir y'), pregunta: '¿De cuántas formas se puede hacer la elección?',
      solucion: [`C(${m}, ${p}) = ${A} y C(${k}, ${q}) = ${B}.`, `Van las dos partes: se multiplican. ${A} × ${B} = ${f(x)}.`] });
  }
  // ---------- Idea 6 ----------
  function tJuntos(rng) {
    const k = ent(rng, 2, 3), n = ent(rng, k + 2, 7), piezas = n - k + 1, x = fact(piezas) * fact(k);
    const [en, q] = rng.elegir([['pasajeros se sientan en una fila de asientos', 'amigas'], ['autos distintos se estacionan en fila', 'taxis'], ['cuadros distintos se cuelgan en fila', 'retratos']]);
    return cerrar(rng, { datos: { tipo: 'juntos', n, k }, datos_: [D.ju, D.fa], correcta: x, u: 'formas',
      errores: [e('AT-BLOQUE', fact(piezas), t => `${t} cuenta bien las piezas, pero olvida los órdenes internos.`),
        e('AT-SIN-CONDICION', fact(n), t => `${t} son todas las filas: falta la condición.`),
        e('AT-BLOQUE', fact(n - k) * fact(k), t => `${t} deja el bloque siempre en el mismo lugar de la fila.`),
        e('AT-BLOQUE', fact(piezas) * k * (k > 2 ? 1 : 2), t => `${t} multiplica por un número que no es el de los órdenes internos, ${fact(k)}.`),
        e('AT-COMPLEMENTO', fact(n) - x, t => `${t} son las filas en que no van todos juntos.`)],
      enunciado: `${n} ${en}. Entre ellos hay ${k} ${q} que van juntos, en cualquier orden.`.replace(/ellos hay (\d) amigas que van juntos/, 'ellos hay $1 amigas que van juntas'), pregunta: '¿De cuántas formas puede quedar la fila?',
      solucion: [`Los ${k} son una pieza: hay ${piezas} piezas y ${piezas}! = ${fact(piezas)} órdenes.`.replace('Los', q === 'amigas' ? 'Las' : 'Los'), `Dentro de la pieza hay ${k}! = ${fact(k)}: ${fact(piezas)} × ${fact(k)} = ${f(x)}.`] });
  }
  function tSeparados(rng) {
    const n = ent(rng, 4, 7), T = fact(n), J = 2 * fact(n - 1), x = T - J;
    const [en, q] = rng.elegir([['animales de un zoológico van en jaulas seguidas, una por animal', 'el puma y la llama'], ['frascos distintos se ponen en fila', 'el ácido y la base'], ['oradores hablan uno tras otro', 'los dos candidatos']]);
    return cerrar(rng, { datos: { tipo: 'separados', n }, datos_: [D.to, D.ju], correcta: x, u: 'formas',
      errores: [e('AT-COMPLEMENTO', J, t => `${t} son las que no cumplen: los dos quedan seguidos.`),
        e('AT-BLOQUE', T - J / 2, t => `${t} quita solo uno de los dos órdenes que tienen cuando van seguidos.`),
        e('AT-SIN-CONDICION', T, t => `${t} son todas las filas: falta quitar las que no cumplen.`),
        e('AT-BLOQUE', J / 2, t => `${t} cuenta una parte de las que no cumplen.`),
        e('AT-BLOQUE', x / 2, t => `${t} cuenta la mitad: olvida que los dos pueden cambiar de lugar.`)],
      enunciado: `${n} ${en}. ${q[0].toUpperCase() + q.slice(1)} no pueden quedar seguidos.`, pregunta: '¿De cuántas formas se pueden ordenar?',
      solucion: [`En total hay ${n}! = ${f(T)}. Seguidos: ${n - 1}! × 2 = ${f(J)}.`, `${f(T)} − ${f(J)} = ${f(x)}.`] });
  }
  function tAlMenos(rng) {
    const m = ent(rng, 4, 7), k = ent(rng, 2, 5), p = ent(rng, 2, 3), T = C(m + k, p), N = C(m, p), x = T - N;
    const [en, g, h, una] = rng.elegir([['De una caja con', 'focos buenos', 'focos malos', 'un foco malo'], ['De un grupo con', 'adultos', 'niños', 'un niño'], ['De una canasta con', 'mangos verdes', 'mangos maduros', 'un mango maduro']]);
    return cerrar(rng, { datos: { tipo: 'al-menos', m, k, p }, datos_: ['Al menos uno quiere decir uno o más.', D.co, D.to], correcta: x, u: 'grupos',
      errores: [e('AT-DOBLE', k * C(m + k - 1, p - 1), t => `${t} cuenta varias veces los grupos que tienen más de uno.`),
        e('AT-EXACTO', k * C(m, p - 1), t => `${t} cuenta solo los grupos con exactamente uno; con más también vale.`),
        e('AT-SIN-CONDICION', T, t => `${t} son todos los grupos: falta quitar los que no cumplen.`),
        e('AT-COMPLEMENTO', N, t => `${t} son los grupos que no cumplen.`),
        e('AT-EXACTO', C(k, p), t => `${t} cuenta solo los grupos en que todos son de esa clase.`)],
      enunciado: `${en} ${m} ${g} y ${k} ${h}, todos distintos, se eligen ${p}, sin importar el orden.`, pregunta: `¿Cuántos grupos tienen al menos ${una}?`,
      solucion: [`En total hay C(${m + k}, ${p}) = ${T}. No cumplen los que solo tienen ${g}: C(${m}, ${p}) = ${N}.`, `${T} − ${N} = ${x}.`] });
  }

  const CONSTR = { canasta: tCanasta, 'plato-bebida': tPlatoBebida, 'dos-lineas': tDosLineas, puestos: tPuestos, clave: tClave, numeros: tNumeros, ronda: tRonda, aro: tAro, opuestos: tOpuestos,
    palabra: tPalabra, colores: tColores, calles: tCalles, grupo: tGrupo, pares: tPares, mixto: tMixto, juntos: tJuntos, separados: tSeparados, 'al-menos': tAlMenos };
  const TIPOS_POR_IDEA = {
    principios: ['canasta', 'plato-bebida', 'dos-lineas'], variaciones: ['puestos', 'clave', 'numeros'], circular: ['ronda', 'aro', 'opuestos'],
    repeticion: ['palabra', 'colores', 'calles'], combinaciones: ['grupo', 'pares', 'mixto'], restricciones: ['juntos', 'separados', 'al-menos'],
  };
  const TIPOS = Object.keys(CONSTR);

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const tipo = idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : rng.elegir(TIPOS);
    for (let intento = 0; intento < 5000; intento++) {
      const p = CONSTR[tipo](rng);
      if (p) {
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
      case 'canasta': return d.a * d.b * d.c;
      case 'plato-bebida': return d.a * (d.b + d.c);
      case 'dos-lineas': return d.a * d.b + d.c * d.d;
      case 'puestos': return V(d.n, d.r);
      case 'clave': return d.n ** d.r;
      case 'numeros': return d.d * (d.d + 1) ** 2;
      case 'ronda': return fact(d.n - 1);
      case 'aro': return fact(d.n - 1) / 2;
      case 'opuestos': return fact(d.n - 2);
      case 'palabra': return nPal(d.pal);
      case 'colores': return fact(d.a + d.b + d.c) / fact(d.a) / fact(d.b);
      case 'calles': return C(d.a + d.b, d.a);
      case 'grupo': return C(d.n, d.r);
      case 'pares': return C(d.n, 2);
      case 'mixto': return C(d.m, d.p) * C(d.k, d.q);
      case 'juntos': return fact(d.n - d.k + 1) * fact(d.k);
      case 'separados': return fact(d.n) - 2 * fact(d.n - 1);
      case 'al-menos': return C(d.m + d.k, d.p) - C(d.m, d.p);
    }
    return null;
  }

  const calc = { resolver };
  return { id: ID, titulo: 'Análisis combinatorio: etapas, puestos, rondas, letras repetidas, grupos y condiciones', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
