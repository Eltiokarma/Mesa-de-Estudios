/*
 * Generador: máximos y mínimos, una práctica por idea (unidad razonamiento-matematico.maximos-y-minimos, etapa 11;
 * propuesta: docs/etapa11/propuesta-razonamiento-matematico.md). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['rm-extremos']) y en Node. Los tipos sueltos de examen (monedas, dardos,
 * borrar cifras, fichas…) siguen en plantillas/rm-diofanticas, rm-fichas y rm-planteo, y el cordel en maximos-minimos.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   cota-y-caso             viajes { N, c } · dos-limites { N, cajas, kg, w } · peso { N, kg, w }
 *   reparto-extremo         ganador { V, k } · distintos { V, k, m } · minimo { V, k, m }
 *   suma-fija               cuatro { P } · pared { P } · parcelas { P, k }
 *   precio-que-mas-recauda  rebaja { p0, q0, k } · subida { p0, q0, k } · recaudacion { p0, q0, k }
 *   encaje                  esquinas { f, c, lado } · impar { f, c } · tres-esquinas { f, c }
 *   reflejo                 largo { a, b, d } · punto { a, b, d } · dos-orillas { a, b, d, w }
 * Sin idea, el tipo sale de todos (las semillas de casos.json fijan el tipo y la idea).
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/codigos-rm-procesos.md, «Máximos y mínimos», hipótesis salvo RMT-MAX-1, parcial por la
 * ficha BM13): RMT-MAX-1 un candidato que no cumple un límite · RMP50 redondear al lado equivocado · RMP51 olvidar una
 * condición (que sea entero, una malla, las monedas) · RMP53 partes iguales sin sumar uno · RMP54 quitar lo mínimo una
 * sola vez o a todos · RMP218 una cota (peso total, casillas ÷ 2) que no se alcanza · RMP219 la mitad más uno ·
 * RMP220 dividir entre los otros · RMP221 el cuadrado aunque no convenga · RMP222 alargar un lado · RMP223 dar el
 * cambio y no el precio · RMP224 el precio que más vende · RMP225 tomar un solo cero o el otro cero · RMP226 contar
 * casillas y no fichas · RMP227 el punto medio · RMP228 frente a un punto · RMP229 la proporción al revés · RMP231 la
 * recta de A a B sin tocar · RMP232 reflejar una sola vez · RMP2 quedarse con un caso que no es el mejor.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-extremos';
  const UNIDAD = 'razonamiento-matematico.maximos-y-minimos';
  const FUENTE = 'docs/investigacion/codigos-rm-procesos.md';
  const h = (id, valor, explicacion, respaldo = 'hipotesis') => ({ id, valor, explicacion, respaldo, fuente: respaldo === 'hipotesis' ? null : FUENTE });
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const r2 = x => Math.round(x * 100) / 100;
  const f = x => P.formatear(x, entero(x) ? 0 : entero(x * 10) ? 1 : 2);
  const v = P.v;
  const limpios = es => es.filter(e => e && Number.isFinite(e.valor) && e.valor > 0 && entero(e.valor * 100));

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    viajes: 'N: lo que hay que llevar; c: lo que cabe entero en un viaje.',
    arriba: 'Redondear hacia arriba: pasar al entero siguiente si sobra algo (3,2 → 4).',
    abajo: 'Lo que cabe entero en un límite: el límite ÷ lo que pesa uno, sin la parte decimal.',
    gana: 'Ganar: tener más votos que cada una de las otras listas.',
    distintos: 'Todos distintos: no hay dos que reciban lo mismo.',
    area: 'Área de un rectángulo: S = x × y (ancho por largo).',
    suma: 'Si dos partes suman un total fijo, su producto es mayor cuanto más se parecen.',
    rec: 'Recaudación: R = p × q (precio de uno por cuántos se venden).',
    medio: 'Punto medio entre dos números: su suma ÷ 2.',
    ficha: 'Cada ficha de dominó tapa dos casillas que comparten un lado.',
    vecinas: 'Dos casillas que comparten un lado son de distinto color.',
    reflejo: 'El reflejo de un punto queda al otro lado de la recta, a la misma distancia.',
    pit: 'Pitágoras: hipotenusa = √(cateto² + cateto²).',
    letrasRio: 'a y b: lo que distan A y B del río; d: la distancia entre sus pies.',
    pie: 'Pie de un punto: el punto de la orilla justo frente a él, el más cercano.',
  };
  const DATOS = {
    viajes: [D.viajes, D.arriba], 'dos-limites': [D.viajes, D.abajo, D.arriba], peso: [D.viajes, D.abajo, D.arriba],
    ganador: [D.gana], distintos: [D.distintos], minimo: ['Cada uno recibe lo que dice el enunciado como mínimo.'],
    cuatro: [D.area, D.suma], pared: [D.area, D.suma], parcelas: [D.area, D.suma],
    rebaja: [D.rec, D.medio], subida: [D.rec, D.medio], recaudacion: [D.rec, D.medio],
    esquinas: [D.ficha, D.vecinas], impar: [D.ficha], 'tres-esquinas': [D.ficha, D.vecinas],
    largo: [D.letrasRio, D.pie, D.reflejo, D.pit], punto: [D.letrasRio, D.pie, D.reflejo], 'dos-orillas': [D.reflejo, D.pit],
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' } };
  function cerrar(rng, o) {
    const fmt = x => (o.pre || '') + f(x) + (o.unidad ? ' ' + o.unidad : '');
    const alternativas = P.armar({ correcta: o.correcta, errores: limpios(o.errores), rng, texto: fmt });
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: DATOS[o.datos.tipo].slice().concat(o.datosExtra || []),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', fmt(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: o.unidad || (o.pre ? o.pre.trim() : '') }, _datos: o.datos,
    };
  }
  const arriba = (a, b) => Math.ceil(a / b - 1e-12);

  // ---------- Idea 1: una cota y un caso ----------
  const CTX1 = [{ cosa: 'alumnos', veh: 'buses', cs: [40, 45, 50] }, { cosa: 'turistas', veh: 'botes', cs: [12, 15, 20] },
    { cosa: 'invitados', veh: 'combis', cs: [12, 15] }, { cosa: 'cajas de fruta', veh: 'camionetas', cs: [25, 30, 40] }];
  function tViajes(rng) {
    const ctx = rng.elegir(CTX1), c = rng.elegir(ctx.cs), N = rng.entero(2 * c + 1, 8 * c);
    if (N % c === 0) return null;
    const n = arriba(N, c);
    return cerrar(rng, { datos: { tipo: 'viajes', N, c }, correcta: n, unidad: 'viajes',
      errores: [h('RMP50-abajo', Math.floor(N / c), `Con ${Math.floor(N / c)} viajes quedan ${N - c * Math.floor(N / c)} sin ir: el viaje a medias también se hace.`),
        h('RMP51-decimal', r2(N / c), 'No hay viajes con decimales: se redondea hacia arriba.'),
        h('RMP2-uno-mas', n + 1, `Con ${n} viajes ya caben ${n * c}: uno más sobra.`)],
      enunciado: [`${N} ${ctx.cosa} tienen que ir de un lugar a otro en ${ctx.veh} de ${c} lugares cada uno.`],
      pregunta: ['¿Cuántos viajes hacen falta, como mínimo?'],
      solucion: [[`${N} ÷ ${c} ≈ ${f(r2(N / c))}; se toma el entero que sigue: ${n}.`], [`Con ${n - 1} viajes caben ${(n - 1) * c}, menos que ${N}; con ${n} caben ${n * c}.`]] });
  }
  function tDosLimites(rng) {
    const cajas = rng.elegir([8, 10, 12, 15]), kg = rng.elegir([500, 600, 750, 800, 900, 1000]), w = rng.elegir([45, 50, 60, 75, 80, 90]);
    const c = Math.min(cajas, Math.floor(kg / w));
    if (Math.floor(kg / w) >= cajas || c < 3) return null;
    const N = rng.entero(3 * c, 9 * c), n = arriba(N, c);
    return cerrar(rng, { datos: { tipo: 'dos-limites', N, cajas, kg, w }, correcta: n, unidad: 'viajes',
      errores: [h('RMT-MAX-1-solo-cajas', arriba(N, cajas), `Contar solo las ${cajas} cajas olvida el peso: ${cajas} cajas pesan ${cajas * w} kg, más de ${kg}.`, 'parcial'),
        h('RMP218-peso-total', arriba(N * w, kg), 'Dividir el peso total da una cota que no se alcanza: las cajas no se parten.'),
        h('RMP50-abajo', Math.floor(N / c), `Con ${Math.floor(N / c)} viajes quedan cajas abajo.`),
        h('RMP51-decimal', r2(N / c), 'No hay viajes con decimales.')],
      enunciado: [`Un montacargas sube como máximo ${cajas} cajas o ${kg} kg por viaje. Cada caja pesa ${w} kg y hay ${N} cajas.`],
      pregunta: ['¿Cuántos viajes hacen falta, como mínimo?'],
      solucion: [[`Por el peso caben ${kg} ÷ ${w} ≈ ${f(r2(kg / w))}, o sea ${c} cajas: manda el peso.`], [`${N} ÷ ${c} ≈ ${f(r2(N / c))}: hacen falta ${n} viajes.`]] });
  }
  const BOLSAS = [{ cosa: 'bolsas de cemento', w: 42.5 }, { cosa: 'bolsas de yeso', w: 25 }, { cosa: 'sacos de arena', w: 40 }, { cosa: 'sacos de arroz', w: 50 }];
  function tPeso(rng) {
    const b = rng.elegir(BOLSAS), kg = rng.elegir([100, 120, 150, 180, 200, 250]);
    const c = Math.floor(kg / b.w + 1e-9);
    if (c < 2 || kg - c * b.w < 0.15 * b.w) return null;
    const N = rng.entero(2 * c + 1, 8 * c), n = arriba(N, c), porPeso = arriba(N * b.w, kg);
    if (n === porPeso || N % c === 0) return null;
    return cerrar(rng, { datos: { tipo: 'peso', N, kg, w: b.w }, correcta: n, unidad: 'viajes',
      errores: [h('RMP218-peso-total', porPeso, `Dividir el peso total da una cota que no se alcanza: suben solo ${c} por viaje.`),
        h('RMP50-peso-abajo', Math.floor(N * b.w / kg), 'Redondear el peso total hacia abajo deja carga sin subir.'),
        h('RMP51-decimal', r2(N / c), 'No hay viajes con decimales.'),
        h('RMP50-abajo', Math.floor(N / c), `Con ${Math.floor(N / c)} viajes quedan algunas abajo.`)],
      enunciado: [`Un montacargas sube como máximo ${kg} kg por viaje. Hay que subir ${N} ${b.cosa} de ${f(b.w)} kg cada una, sin abrirlas.`],
      pregunta: ['¿Cuántos viajes hacen falta, como mínimo?'],
      solucion: [[`${c} pesan ${f(c * b.w)} kg y ${c + 1} pesan ${f((c + 1) * b.w)} kg: suben ${c} por viaje.`], [`${N} ÷ ${c} ≈ ${f(r2(N / c))}: hacen falta ${n} viajes.`]] });
  }

  // ---------- Idea 2: para ganar con pocos votos ----------
  const minGana = (V, k) => { for (let g = 1; ; g++) if (g + (k - 1) * (g - 1) >= V) return g; };
  const COSAS2 = [{ que: 'caramelos', quien: 'niños' }, { que: 'figuritas', quien: 'hermanos' }, { que: 'cuadernos', quien: 'alumnos' }];
  function tGanador(rng) {
    const k = rng.elegir([3, 4, 5, 6]), V = rng.entero(6 * k, 40 * k), g = minGana(V, k);
    return cerrar(rng, { datos: { tipo: 'ganador', V, k }, correcta: g, unidad: 'votos',
      errores: [h('RMP53-parejo', Math.ceil(V / k), `Con ${Math.ceil(V / k)} votos, las otras pueden alcanzarla: no gana seguro.`),
        h('RMP219-mitad', Math.floor(V / 2) + 1, 'La mitad más uno no hace falta: basta tener más que cada una de las otras.'),
        h('RMP220-otras', Math.ceil(V / (k - 1)), 'La ganadora también se lleva votos del total.'),
        h('RMP53-menos', g - 1, `Con ${g - 1}, las otras tendrían ${g - 2} o menos y no suman ${V}.`)],
      enunciado: [`En una elección del colegio, ${k} listas se reparten ${V} votos válidos. La ganadora tuvo más votos que cada una de las otras.`],
      pregunta: ['¿Cuántos votos tuvo, como mínimo, la ganadora?'],
      solucion: [[`Las otras ${k - 1} tienen como mucho g − 1 cada una: g + ${k - 1}(g − 1) ≥ ${V}.`], [`Con ${g - 1} no se llega; con ${g}, sí.`]] });
  }
  function tDistintos(rng) {
    const k = rng.elegir([3, 4, 5]), m = rng.elegir([1, 2, 3]), V = rng.entero(4 * k + 4, 12 * k), ctx = rng.elegir(COSAS2);
    const otros = (k - 1) * m + (k - 1) * (k - 2) / 2, max = V - otros;
    if (max <= m + k - 2) return null;
    return cerrar(rng, { datos: { tipo: 'distintos', V, k, m }, correcta: max, unidad: ctx.que,
      errores: [h('RMP51-iguales', V - (k - 1) * m, 'Los demás no pueden recibir lo mismo: van ' + m + ', ' + (m + 1) + ', …'),
        h('RMP51-desde-uno', V - (k - 1) * k / 2, `Cada uno recibe al menos ${m}: se empieza en ${m}, no en 1.`),
        h('RMP53-parejo', Math.ceil(V / k), 'Repartir parejo da el promedio, no lo más que recibe uno.'),
        h('RMP54-una-vez', V - m, `Lo mínimo se quita para cada uno de los otros ${k - 1}.`)],
      enunciado: [`Se reparten ${V} ${ctx.que} entre ${k} ${ctx.quien}: cada uno recibe al menos ${m} y no hay dos que reciban lo mismo.`],
      pregunta: ['¿Cuántos puede recibir, como máximo, el que más recibe?'],
      solucion: [[`Los otros ${k - 1} reciben lo menos posible, todos distinto: suman ${otros}.`], [`${V} − ${otros} = ${max}.`]] });
  }
  function tMinimo(rng) {
    const k = rng.elegir([3, 4, 5, 6]), m = rng.entero(2, 6), V = rng.entero(k * m + 6, k * m + 60), ctx = rng.elegir(COSAS2), max = V - (k - 1) * m;
    return cerrar(rng, { datos: { tipo: 'minimo', V, k, m }, correcta: max, unidad: ctx.que,
      errores: [h('RMP54-todos', V - k * m, `El que más recibe también tiene sus ${m}: se quitan ${k - 1} veces, no ${k}.`),
        h('RMP53-parejo', Math.ceil(V / k), 'Para que uno reciba lo más posible, los demás reciben lo menos, no lo mismo.'),
        h('RMP54-una-vez', V - m, `Hay que quitar ${m} a cada uno de los otros ${k - 1}.`)],
      enunciado: [`Se reparten ${V} ${ctx.que} entre ${k} ${ctx.quien}, y cada uno recibe al menos ${m}.`],
      pregunta: ['¿Cuántos puede recibir, como máximo, uno de ellos?'],
      solucion: [[`Los otros ${k - 1} reciben lo mínimo, ${m} cada uno.`], [`${V} − ${k - 1} × ${m} = ${max}.`]] });
  }

  // ---------- Idea 3: suma fija, producto mayor ----------
  function tCuatro(rng) {
    const Pm = 2 * rng.entero(10, 60), s = Pm / 2, x = Math.floor(s / 2), y = s - x, S = x * y;
    return cerrar(rng, { datos: { tipo: 'cuatro', P: Pm }, correcta: S, unidad: 'm²',
      errores: [h('RMP51-no-entero', (s / 2) ** 2, `Los lados deben ser enteros: van ${x} y ${y}.`),
        h('RMP222-alargar', 2 * (s - 2), 'Alargar un lado deja el otro corto: el área baja.'),
        h('RMP230-perimetro-entero', s * s, `Ancho y largo suman ${s}, la mitad de la malla.`)],
      enunciado: [`Con ${Pm} m de malla se cerca un biohuerto rectangular, con lados de metros enteros.`],
      pregunta: ['¿Cuál es la mayor área que se puede encerrar?'],
      solucion: [[`Ancho y largo suman ${s}; los enteros más parecidos son ${x} y ${y}.`], [`S = ${x} × ${y} = ${S} m².`]] });
  }
  function tPared(rng) {
    const Pm = 4 * rng.entero(5, 25), x = Pm / 2, y = Pm / 4, S = x * y;
    return cerrar(rng, { datos: { tipo: 'pared', P: Pm }, correcta: S, unidad: 'm²',
      errores: [h('RMP221-cuadrado', (Pm / 3) ** 2, 'Con pared, el mejor no es el cuadrado: las partes iguales son el frente y los dos costados juntos.'),
        h('RMP51-cuatro-lados', (Pm / 4) ** 2, 'La pared ahorra un lado: no lleva malla.'),
        h('RMP230-mitad', (Pm / 2) ** 2, `Los costados se reparten la otra mitad: ${f(y)} m cada uno.`)],
      enunciado: [`Con ${Pm} m de malla se cerca un corral rectangular junto a una pared, que hace de un lado largo y no lleva malla.`],
      pregunta: ['¿Cuál es la mayor área que se puede encerrar?'],
      solucion: [[`El frente x y los costados 2y suman ${Pm}: cada parte vale ${x}.`], [`x = ${x} m, y = ${f(y)} m: S = ${f(S)} m².`]] });
  }
  function tParcelas(rng) {
    const k = rng.elegir([2, 3, 4]), base = { 2: 12, 3: 24, 4: 40 }[k], Pm = base * rng.entero(2, 6);
    if (Pm > 200) return null;
    const x = Pm / 4, y = Pm / (2 * (k + 1)), S = x * y, xs = Pm / (k + 3);
    return cerrar(rng, { datos: { tipo: 'parcelas', P: Pm, k }, correcta: S, unidad: 'm²',
      errores: [h('RMP51-sin-divisiones', (Pm / 4) ** 2, 'Las mallas de adentro también gastan malla.'),
        h('RMP51-una-menos', (Pm / 4) * (Pm / (2 * k)), `De alto van ${k + 1} mallas: los dos costados y las de adentro.`),
        entero(xs) ? h('RMP221-cuadrado', xs * xs, 'Lo que debe ser igual es la malla de cada dirección, no los lados.') : null,
        h('RMP222-alargar', (Pm / 2) * y / 2, 'Un terreno muy largo deja las parcelas angostas.')],
      enunciado: [`Con ${Pm} m de malla se cerca un terreno rectangular y se lo parte en ${k} parcelas con ${k - 1 === 1 ? 'una malla paralela' : `${k - 1} mallas paralelas`} a dos de sus lados.`],
      pregunta: ['¿Cuál es la mayor área total que se puede encerrar?'],
      solucion: [[`2x + ${k + 1}y = ${Pm}: cada parte vale ${Pm / 2}.`], [`x = ${f(x)} m, y = ${f(y)} m: S = ${f(S)} m².`]] });
  }

  // ---------- Idea 4: el precio que más recauda ----------
  const CTX4 = [{ uno: 'entrada', unos: 'entradas', p: [10, 30] }, { uno: 'polo', unos: 'polos', p: [20, 45] },
    { uno: 'menú', unos: 'menús', p: [8, 15] }, { uno: 'pasaje', unos: 'pasajes', p: [20, 60] }];
  function rebaja(rng) {
    const ctx = rng.elegir(CTX4), p0 = rng.entero(ctx.p[0], ctx.p[1]), k = rng.elegir([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]), m = rng.entero(1, Math.floor(p0 / 3));
    const q0 = k * (p0 - 2 * m);
    if (q0 < 30 || q0 > 500 || p0 - m < ctx.p[0] * 0.6) return null;
    return { ctx, p0, q0, k, m, p: p0 - m, q: q0 + k * m };
  }
  function tRebaja(rng, pideR) {
    const c = rebaja(rng);
    if (!c) return null;
    const R = c.p * c.q, tipo = pideR ? 'recaudacion' : 'rebaja';
    const errores = pideR ? [h('RMP2-sin-cambio', c.p0 * c.q0, 'Eso se junta sin bajar el precio; bajarlo un poco junta más.'),
      h('RMP223-rebaja-como-precio', c.m * c.q, `El precio es S/ ${c.p}, no S/ ${c.m}.`),
      h('RMP51-sin-mas', c.p * c.q0, `Con la rebaja compran ${c.q}, no ${c.q0}.`)]
      : [h('RMP223-rebaja', c.m, `Bajar S/ ${c.m} es lo mejor, pero piden el precio.`),
        h('RMP225-un-cero', c.p0 / 2, `El otro cero está más arriba: a S/ ${f(c.p0 + c.q0 / c.k)} ya nadie compraría.`),
        h('RMP2-sin-cambio', c.p0, `Con S/ ${c.p} se junta más que con S/ ${c.p0}.`)];
    return cerrar(rng, { datos: { tipo, p0: c.p0, q0: c.q0, k: c.k }, correcta: pideR ? R : c.p, pre: 'S/ ', errores,
      enunciado: [`A S/ ${c.p0} cada ${c.ctx.uno} se venden ${c.q0} ${c.ctx.unos}, y por cada S/ 1 que baja el precio se venden ${c.k} más.`],
      pregunta: [pideR ? '¿Cuál es la mayor recaudación posible?' : '¿Qué precio da la mayor recaudación?'],
      solucion: [[`R = (${c.p0} − x)(${c.q0} + ${c.k}x) vale 0 en x = ${c.p0} y en x = −${f(c.q0 / c.k)}; el punto medio es ${c.m}.`],
        [pideR ? `Precio S/ ${c.p} y ${c.q} ${c.ctx.unos}: R = ${R} soles.` : `p = ${c.p0} − ${c.m} = ${c.p} soles.`]] });
  }
  function tSubida(rng) {
    const ctx = rng.elegir(CTX4), p0 = rng.entero(ctx.p[0], Math.round((ctx.p[0] + ctx.p[1]) / 2)), k = rng.elegir([2, 3, 4, 5, 6, 8, 10]), m = rng.entero(1, Math.max(1, Math.floor(p0 / 2)));
    const q0 = k * (2 * m + p0);
    if (q0 < 30 || q0 > 500 || p0 + m > ctx.p[1]) return null;
    const p = p0 + m, cero = q0 / k;
    return cerrar(rng, { datos: { tipo: 'subida', p0, q0, k }, correcta: p, pre: 'S/ ',
      errores: [h('RMP223-subida', m, `Subir S/ ${m} es lo mejor, pero piden el precio: S/ ${p0} más ${m}.`),
        h('RMP224-vende-mas', p0, `A S/ ${p0} se venden más, pero se cobra menos por cada uno.`),
        h('RMP225-otro-cero', p0 + cero, 'A ese precio ya no se vende nada.')],
      enunciado: [`A S/ ${p0} cada ${ctx.uno} se venden ${q0} ${ctx.unos}, y por cada S/ 1 que sube el precio se venden ${k} menos.`],
      pregunta: ['¿Qué precio da la mayor recaudación?'],
      solucion: [[`R = (${p0} + x)(${q0} − ${k}x) vale 0 en x = −${p0} y en x = ${f(cero)}; el punto medio es ${m}.`], [`p = ${p0} + ${m} = ${p} soles.`]] });
  }

  // ---------- Idea 5: dividir casillas no basta ----------
  const oscura = (i, j) => (i + j) % 2 === 0;
  function maxFichas(fl, cl, tap) {
    const t = new Set(tap.map(([i, j]) => `${i},${j}`)), libre = (i, j) => i >= 0 && j >= 0 && i < fl && j < cl && !t.has(`${i},${j}`), par = {};
    const aum = (i, j, vis) => { for (const [a, b] of [[i, j + 1], [i + 1, j], [i, j - 1], [i - 1, j]]) { const k = `${a},${b}`; if (!libre(a, b) || vis.has(k)) continue; vis.add(k); if (!par[k] || aum(par[k][0], par[k][1], vis)) { par[k] = [i, j]; return true; } } return false; };
    let n = 0, osc = 0, cla = 0;
    for (let i = 0; i < fl; i++) for (let j = 0; j < cl; j++) { if (!libre(i, j)) continue; if (oscura(i, j)) { osc++; if (aum(i, j, new Set())) n++; } else cla++; }
    return { n, osc, cla, libres: osc + cla };
  }
  const esquinasDe = (fl, cl, lado) => (lado === 'opuestas' ? [[0, 0], [fl - 1, cl - 1]] : [[0, 0], [0, cl - 1]]);
  function tEsquinas(rng) {
    const fl = rng.elegir([4, 5, 6, 7, 8]), cl = rng.elegir([5, 6, 7, 8, 9]), lado = rng.elegir(['opuestas', 'de un lado']);
    const e = maxFichas(fl, cl, esquinasDe(fl, cl, lado));
    if (e.n !== Math.min(e.osc, e.cla)) return null;
    const cota = Math.floor(e.libres / 2);
    return cerrar(rng, { datos: { tipo: 'esquinas', f: fl, c: cl, lado }, correcta: e.n, unidad: 'fichas',
      errores: [h('RMP218-cota', cota, `Dividir las ${e.libres} casillas libres entre 2 da una cota que aquí no se alcanza.`),
        h('RMP51-sin-tapas', Math.floor(fl * cl / 2), 'Dos casillas están tapadas y no se pueden usar.'),
        h('RMP218-color-mayor', Math.max(e.osc, e.cla), 'Manda el color del que hay menos casillas libres.'),
        h('RMP226-casillas', e.libres, 'Esas son casillas; cada ficha tapa dos.')],
      enunciado: [`A un tablero de ${fl} × ${cl} casillas, oscuras y claras como en un tablero de damas, se le tapan las dos esquinas ${lado === 'opuestas' ? 'opuestas' : `de la fila de arriba, que tiene ${cl} casillas`}.`],
      pregunta: ['¿Cuántas fichas de dominó caben, como máximo, sin encimarse ni tocar las esquinas tapadas?'],
      solucion: [[`Quedan ${e.osc} casillas de un color y ${e.cla} del otro; cada ficha usa una de cada color.`], [`Caben como mucho ${e.n}, y se arman.`]] });
  }
  function tImpar(rng) {
    const fl = rng.elegir([3, 5, 7, 9]), cl = rng.elegir([5, 7, 9, 11]), n = (fl * cl - 1) / 2;
    return cerrar(rng, { datos: { tipo: 'impar', f: fl, c: cl }, correcta: n, unidad: 'fichas',
      errores: [h('RMP51-media-ficha', fl * cl / 2, 'No hay media ficha: una casilla queda sin tapar.'),
        h('RMP50-arriba', (fl * cl + 1) / 2, `Esas fichas necesitarían ${fl * cl + 1} casillas.`),
        h('RMP226-casillas', fl * cl, 'Esas son casillas; cada ficha tapa dos.')],
      enunciado: [`Un tablero tiene ${fl} × ${cl} casillas.`],
      pregunta: ['¿Cuántas fichas de dominó caben, como máximo, sin encimarse ni salirse?'],
      solucion: [[`Hay ${fl * cl} casillas, un número impar.`], [`${fl * cl} ÷ 2 = ${f(fl * cl / 2)}: caben ${n} y una casilla queda suelta.`]] });
  }
  function tTres(rng) {
    const fl = rng.elegir([5, 6, 7, 8]), cl = rng.elegir([6, 7, 8, 9]);
    const e = maxFichas(fl, cl, [[0, 0], [0, cl - 1], [fl - 1, 0]]);
    if (e.n !== Math.min(e.osc, e.cla)) return null;
    return cerrar(rng, { datos: { tipo: 'tres-esquinas', f: fl, c: cl }, correcta: e.n, unidad: 'fichas',
      errores: [h('RMP218-cota', Math.floor(e.libres / 2), 'Dividir las casillas libres entre 2 da una cota que puede no alcanzarse.'),
        h('RMP51-sin-tapas', Math.floor(fl * cl / 2), 'Tres casillas están tapadas.'),
        h('RMP218-color-mayor', Math.max(e.osc, e.cla), 'Manda el color del que hay menos casillas libres.'),
        h('RMP226-casillas', e.libres, 'Esas son casillas; cada ficha tapa dos.')],
      enunciado: [`A un tablero de ${fl} × ${cl} casillas, oscuras y claras como en un tablero de damas, se le tapan tres de sus cuatro esquinas; queda libre la de abajo a la derecha.`],
      pregunta: ['¿Cuántas fichas de dominó caben, como máximo?'],
      solucion: [[`Quedan ${e.osc} casillas de un color y ${e.cla} del otro; cada ficha usa una de cada color.`], [`Caben como mucho ${e.n}, y se arman.`]] });
  }

  // ---------- Idea 6: reflejar para enderezar el camino ----------
  const TRIPLES = [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [8, 15], [15, 8], [9, 12], [12, 9], [12, 16], [16, 12]];
  function tLargo(rng) {
    const [d0, h0] = rng.elegir(TRIPLES), k = rng.elegir([5, 10]), d = d0 * k, hh = h0 * k, a = rng.entero(1, hh - 1), b = hh - a;
    if (a === b) return null;
    const L = Math.hypot(d, hh), lejos = e => (Math.abs(e.valor - L) > 0.02 * L ? e : null);
    return cerrar(rng, { datos: { tipo: 'largo', a, b, d }, correcta: L, unidad: 'm',
      errores: [lejos(h('RMP231-recta-AB', r2(Math.hypot(d, b - a)), 'Esa es la recta de A a B: no toca el río.')),
        lejos(h('RMP227-medio', r2(Math.hypot(d / 2, a) + Math.hypot(d / 2, b)), 'Tocar el río en el medio no es lo mejor si A y B no están igual de lejos.')),
        lejos(h('RMP228-frente', r2(a + Math.hypot(d, b)), 'Ir derecho al río alarga mucho el segundo tramo.'))],
      enunciado: [`La casa A está a ${a} m de un río recto, y la chacra B, a ${b} m del mismo lado; sus pies distan ${d} m.`],
      pregunta: ['¿Cuánto mide el camino más corto de A al río y del río a B?'],
      solucion: [[`Se refleja B: la recta de A a B′ tiene ${d} m a lo largo y ${a} + ${b} = ${hh} m hacia abajo.`], [`L = √(${d}² + ${hh}²) = ${f(L)} m.`]] });
  }
  function tPunto(rng) {
    const a = 10 * rng.entero(1, 9), b = 10 * rng.entero(1, 9), d = (a + b) * rng.entero(1, 4) / 2;
    if (a === b || !entero(d * a / (a + b)) || !entero(d) || d < 20) return null;
    const x = d * a / (a + b);
    return cerrar(rng, { datos: { tipo: 'punto', a, b, d }, correcta: x, unidad: 'm',
      errores: [h('RMP227-medio', d / 2, 'El punto medio sirve solo si A y B están igual de lejos del río.'),
        h('RMP229-al-reves', d * b / (a + b), 'Al revés: el punto queda más cerca del pie del que está más cerca del río.'),
        h('RMP228-frente-B', d, 'Ir hasta el pie de B alarga mucho el primer tramo.')],
      enunciado: [`La casa A está a ${a} m de un río recto, y la chacra B, a ${b} m del mismo lado; sus pies distan ${d} m.`],
      pregunta: ['¿A cuántos metros del pie de A conviene tocar el río para caminar lo menos posible?'],
      solucion: [[`La recta de A al reflejo de B parte los ${d} m como ${a} y ${b}.`], [`${d} × ${a} ÷ ${a + b} = ${f(x)} m.`]] });
  }
  function tOrillas(rng) {
    const [d0, h0] = rng.elegir(TRIPLES), k = rng.elegir([5, 10]), d = d0 * k, hh = h0 * k, w = 10 * rng.entero(2, 6), a = 10 * rng.entero(1, w / 10 - 1), b = a + 2 * w - hh;
    if (b <= 0 || b >= w || a === b) return null;
    const L = Math.hypot(d, hh);
    return cerrar(rng, { datos: { tipo: 'dos-orillas', a, b, d, w }, correcta: L, unidad: 'm',
      errores: [h('RMP232-una-vez', r2(Math.hypot(d, a + b)), 'También hay que tocar el camino: se refleja una vez por cada recta.'),
        h('RMP231-recta-AB', r2(Math.hypot(d, Math.abs(a - b))), 'Esa es la recta de A a B, que no toca nada.'),
        h('RMP232-solo-B', r2(Math.hypot(d, 2 * w - a - b)), 'Falta reflejar A en el río.')],
      enunciado: [`Un río y un camino van paralelos, a ${w} m uno del otro. Entre ellos, la casa A está a ${a} m del río y la chacra B, a ${b} m del río; a lo largo distan ${d} m.`],
      pregunta: ['¿Cuánto mide lo más corto de A al río, del río al camino y del camino a B?'],
      solucion: [[`Se refleja A en el río y B en el camino: entre los reflejos hay ${a} + ${w} + ${w - b} = ${hh} m hacia arriba.`], [`L = √(${d}² + ${hh}²) = ${f(L)} m.`]] });
  }

  const CONSTR = {
    viajes: tViajes, 'dos-limites': tDosLimites, peso: tPeso,
    ganador: tGanador, distintos: tDistintos, minimo: tMinimo,
    cuatro: tCuatro, pared: tPared, parcelas: tParcelas,
    rebaja: r => tRebaja(r, false), subida: tSubida, recaudacion: r => tRebaja(r, true),
    esquinas: tEsquinas, impar: tImpar, 'tres-esquinas': tTres,
    largo: tLargo, punto: tPunto, 'dos-orillas': tOrillas,
  };
  const TIPOS_POR_IDEA = {
    'cota-y-caso': ['viajes', 'dos-limites', 'peso'],
    'reparto-extremo': ['ganador', 'distintos', 'minimo'],
    'suma-fija': ['cuatro', 'pared', 'parcelas'],
    'precio-que-mas-recauda': ['rebaja', 'subida', 'recaudacion'],
    encaje: ['esquinas', 'impar', 'tres-esquinas'],
    reflejo: ['largo', 'punto', 'dos-orillas'],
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
      case 'viajes': return arriba(d.N, d.c);
      case 'dos-limites': return arriba(d.N, Math.min(d.cajas, Math.floor(d.kg / d.w)));
      case 'peso': return arriba(d.N, Math.floor(d.kg / d.w + 1e-9));
      case 'ganador': return minGana(d.V, d.k);
      case 'distintos': return d.V - (d.k - 1) * d.m - (d.k - 1) * (d.k - 2) / 2;
      case 'minimo': return d.V - (d.k - 1) * d.m;
      case 'cuatro': return Math.floor(d.P / 4) * (d.P / 2 - Math.floor(d.P / 4));
      case 'pared': return d.P * d.P / 8;
      case 'parcelas': return d.P / 4 * d.P / (2 * (d.k + 1));
      case 'rebaja': case 'recaudacion': {
        const m = (d.p0 - d.q0 / d.k) / 2;
        return d.tipo === 'rebaja' ? d.p0 - m : (d.p0 - m) * (d.q0 + d.k * m);
      }
      case 'subida': return d.p0 + (d.q0 / d.k - d.p0) / 2;
      case 'esquinas': return maxFichas(d.f, d.c, esquinasDe(d.f, d.c, d.lado)).n;
      case 'impar': return (d.f * d.c - 1) / 2;
      case 'tres-esquinas': return maxFichas(d.f, d.c, [[0, 0], [0, d.c - 1], [d.f - 1, 0]]).n;
      case 'largo': return Math.hypot(d.d, d.a + d.b);
      case 'punto': return d.d * d.a / (d.a + d.b);
      case 'dos-orillas': return Math.hypot(d.d, d.a + 2 * d.w - d.b);
    }
    return null;
  }

  const calc = { resolver, maxFichas };
  return { id: ID, titulo: 'Máximos y mínimos: viajes, votos, cercos, precios, fichas y reflejos', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
