/*
 * Generador «Razonamiento con figuras»: la práctica de las seis ideas de geometria.razonamiento-con-figuras
 * (contenido/teoria/geometria/razonamiento-con-figuras.js). Formato "predicciones" (docs/arquitectura.md). Funciona en
 * el navegador (window.Generadores['geo-razona-figuras']) y en Node (require). Propuesta:
 * docs/etapa14/propuesta-geometria.md. Etapa 14: la unidad no tenía práctica por idea (solo la escena
 * plantillas/razonamiento-figuras, que queda marcada para rehacer).
 *
 * Tipos por idea (nivel 1: un paso; 2: dos pasos; 3: de examen):
 *   perimetro                fila (1): baldosas en fila · rect (2): un rectángulo de baldosas · hueco (3): al
 *                            rectángulo le falta una baldosa del borde que no es esquina
 *   series-y-analogias       lugar (1): dónde está la m-ésima figura con j rayas · vuelve (2): la primera igual a la
 *                            1.ª con dos ciclos · cuantas (3): cuántas de las primeras N tienen j rayas
 *   distribucion             centro (1): el centro de la tarjeta que falta · punta (2): la punta que falta ·
 *                            cuadro (3): tarjetas de cuatro esquinas
 *   conteo-de-triangulos     seg (1): segmentos entre p puntos · aban (2): triángulos de un abanico con transversales
 *                            paralelas · inv (3): los puntos desde los segmentos
 *   conteo-de-cuadrilateros  ven (1): rectángulos de una ventana · varios (2): los de más de un vidrio · est (3): los
 *                            que contienen un vidrio marcado
 *   cubos-ocultos            clase (1): una clase de cubitos de un cubo pintado · pila (2): la pila escalonada ·
 *                            algo (3): al menos una cara pintada
 * Todos se resuelven con el texto (sin figura). En la distribución, las reglas candidatas van en los Datos y la
 * generación exige que una sola cumpla en todas las tarjetas completas.
 *
 * Datos (contrato, punto 13): una línea por dato, las mismas de la teoría, nunca el paso hecho. Errores: GE13 (documentado),
 * GE5 (parcial) y GE-RCF1 a GE-RCF12 (hipótesis de la etapa 14) de docs/investigacion/geometria-ideas-erroneas.md. Cada
 * explicación dice qué es el valor que dio el alumno. Cuentas comprobadas aparte (casos.json, «verificacion») y en
 * generador.test.js, que recuenta todo por enumeración.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geo-razona-figuras';
  const GE = 'docs/investigacion/geometria-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const RESPALDO = { GE5: 'parcial', GE13: 'documentado' };
  const er = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: RESPALDO[id] || 'hipotesis', fuente: GE });
  const pl = (k, uno, varios) => `${f(k)} ${k === 1 ? uno : varios}`;
  const par = n => n * (n - 1) / 2;
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  const mcm = (a, b) => a * b / mcd(a, b);

  const D = {
    P: 'Perímetro de una figura de baldosas: P = (4 · N − 2 · E) · ℓ.',
    union: 'Una unión es un lado que comparten dos baldosas.',
    resto: 'Ciclo de k: la figura n es como la del resto de n ÷ k; con resto 0, como la k-ésima.',
    mcm: 'Dos rasgos con ciclos de k₁ y k₂ figuras vuelven a coincidir cada mcm(k₁, k₂) figuras.',
    abc: 'a, b y c: los números de la punta izquierda, la derecha y la de arriba.',
    abcd: 'a, b, c y d: las esquinas, desde la de arriba a la izquierda, en sentido horario.',
    seg: 'Segmentos entre p puntos de una recta: p · (p − 1) ÷ 2.',
    tri: 'Triángulos de un abanico: t · r · (r − 1) ÷ 2.',
    rec: 'Rectángulos con h líneas horizontales y v verticales: h · (h − 1) ÷ 2 · v · (v − 1) ÷ 2.',
    list: 'Una ventana tiene, con el marco, un listón horizontal más que filas de vidrios y uno vertical más que columnas.',
    cubo: 'Un cubo de n cubitos por arista tiene n · n · n cubitos.',
    clases: 'Pintado por fuera: sin pintura (n − 2)³; 1 cara 6 · (n − 2)²; 2 caras 12 · (n − 2); 3 caras 8.',
    pila: 'En una pila escalonada, cada piso tiene una caja menos por lado que el de abajo, y el de arriba tiene una.',
  };
  const lista = ts => (ts.length === 1 ? ts[0] : `${ts.slice(0, -1).join('; ')} o ${ts[ts.length - 1]}`);
  D.candidatas = ts => `La regla es una de estas: ${lista(ts)}.`;
  // Si alguna mezcla · con + o −, va también el orden de las operaciones (lector en frío de la teoría, 3 dic).
  D.orden = 'Se multiplica antes de sumar o restar, salvo lo que va entre paréntesis.';
  D.conOrden = ts => [D.candidatas(ts)].concat(ts.some(t => /·/.test(t) && /[+−]/.test(t)) ? [D.orden] : []);

  // ---------- Idea 1: perímetro de piezas pegadas ----------
  const ERR_P = {
    todos: (N, l) => er('GE-RCF1', 4 * N * l, `${f(4 * N * l)} cm suma los 4 lados de cada baldosa: los lados de las uniones quedan adentro.`),
    medio: (N, E, l) => er('GE-RCF1', (4 * N - E) * l, `${f((4 * N - E) * l)} cm quita un solo lado por unión. Cada unión esconde dos lados, uno de cada baldosa.`),
  };
  function fila(rng) {
    const N = rng.entero(4, 15), l = rng.elegir([5, 10, 15, 20, 30]), E = N - 1, x = (4 * N - 2 * E) * l;
    return { enunciado: [`Se pegan ${N} baldosas cuadradas de ${l} cm de lado en una sola fila.`], pregunta: ['¿Cuánto mide el borde de la figura?'], datos: [D.P, D.union], valor: x, u: 'cm',
      errores: [ERR_P.todos(N, l), ERR_P.medio(N, E, l),
        er('GE-RCF1', 2 * N * l, `${f(2 * N * l)} cm cuenta los dos lados largos de la fila y olvida las dos puntas.`),
        er('GE-RCF2', (N + 1) * l, `${f((N + 1) * l)} cm es medio borde: un lado largo y una punta.`)],
      solucion: [[`En la fila hay ${E} uniones.`], [`(4 · ${N} − 2 · ${E}) · ${l} = `, v('x', `${f(x)} cm`), '.']], _datos: { tipo: 'fila', idea: 'perimetro', nivel: 1 } };
  }
  function rect(rng) {
    const a = rng.entero(2, 5), b = rng.entero(2, 7), l = rng.elegir([5, 10, 20, 25]), N = a * b, E = a * (b - 1) + b * (a - 1), x = (4 * N - 2 * E) * l;
    return { enunciado: [`Con ${N} baldosas cuadradas de ${l} cm de lado se forma un rectángulo de ${pl(a, 'fila', 'filas')} y ${pl(b, 'columna', 'columnas')}.`], pregunta: ['¿Cuánto mide su borde?'], datos: [D.P, D.union], valor: x, u: 'cm',
      errores: [ERR_P.todos(N, l), ERR_P.medio(N, E, l),
        er('GE5', (2 * N + 2) * l, `${f((2 * N + 2) * l)} cm es el borde de las ${N} baldosas en fila. En rectángulo esconden más lados.`),
        er('GE-RCF2', (a + b) * l, `${f((a + b) * l)} cm es medio borde: un lado largo y uno corto.`),
        er('GE-RCF2', 2 * (a + b), `${f(2 * (a + b))} cm cuenta lados de baldosa, no centímetros: falta multiplicar por ${l}.`)],
      solucion: [[`Hay ${a} · ${b - 1} + ${b} · ${a - 1} = ${E} uniones.`], [`(4 · ${N} − 2 · ${E}) · ${l} = `, v('x', `${f(x)} cm`), '.']], _datos: { tipo: 'rect', idea: 'perimetro', nivel: 2 } };
  }
  function hueco(rng) {
    const a = rng.entero(2, 5), b = rng.entero(3, 7), l = rng.elegir([10, 20, 25]), N = a * b - 1, E = a * (b - 1) + b * (a - 1) - 3, x = (4 * N - 2 * E) * l;
    return { enunciado: [`Un piso rectangular de ${pl(a, 'fila', 'filas')} y ${pl(b, 'columna', 'columnas')} de baldosas cuadradas de ${l} cm pierde una baldosa de su borde de arriba que no está en una esquina.`], pregunta: ['¿Cuánto mide ahora el borde del piso?'], datos: [D.P, D.union], valor: x, u: 'cm',
      errores: [er('GE-RCF2', 2 * (a + b) * l, `${f(2 * (a + b) * l)} cm es el borde del rectángulo entero. El hueco agrega sus dos costados al borde.`),
        er('GE5', (2 * (a + b) - 1) * l, `${f((2 * (a + b) - 1) * l)} cm resta el lado de afuera del hueco y olvida los tres de adentro que quedan al aire.`),
        er('GE-RCF1', (4 * N - E) * l, `${f((4 * N - E) * l)} cm quita un solo lado por unión. Cada unión esconde dos lados.`),
        er('GE-RCF2', (2 * (a + b) + 3) * l, `${f((2 * (a + b) + 3) * l)} cm suma los tres lados del hueco sin quitar el de afuera.`)],
      solucion: [[`Quedan ${N} baldosas y ${E} uniones.`], [`(4 · ${N} − 2 · ${E}) · ${l} = `, v('x', `${f(x)} cm`), '.']], _datos: { tipo: 'hueco', idea: 'perimetro', nivel: 3 } };
  }

  // ---------- Idea 2: series con ciclos ----------
  const ciclo = k => `${Array.from({ length: k }, (_, i) => i + 1).join(', ')}, 1, 2…`;
  function lugar(rng) {
    const k = rng.entero(3, 6), j = rng.entero(1, k), m = rng.entero(6, 30), x = j + (m - 1) * k;
    return { enunciado: [`En una cenefa de mayólicas, las rayas van ${ciclo(k)}: el ciclo es de ${k}.`], pregunta: [`¿En qué lugar está la mayólica número ${m} que tiene ${pl(j, 'raya', 'rayas')}?`], datos: [D.resto], valor: x, u: '',
      errores: [er('GE-RCF3', m * k, `${m * k} es el lugar del final del ciclo número ${m}, no de la mayólica con ${pl(j, 'raya', 'rayas')}.`),
        er('GE-RCF3', j + m * k, `${j + m * k} da un ciclo de más: la primera con ${pl(j, 'raya', 'rayas')} está en el lugar ${j}, sin ciclos antes.`),
        er('GE-RCF3', (m - 1) * k, `${(m - 1) * k} cuenta los ciclos enteros de antes y olvida avanzar ${j} lugares en el último.`),
        er('GE-RCF4', m * j, `${m * j} multiplica ${m} por ${j}. Las mayólicas con ${pl(j, 'raya', 'rayas')} se repiten cada ${k} lugares.`)],
      solucion: [[`Están en el lugar ${j} y después cada ${k}.`], [`${j} + (${m} − 1) · ${k} = `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'lugar', idea: 'series-y-analogias', nivel: 1 } };
  }
  function vuelve(rng) {
    const k = rng.elegir([3, 5, 6, 8, 10]), m = mcm(4, k), x = m + 1;
    return { enunciado: [`En una cenefa, la flecha de cada mayólica gira un cuarto de vuelta (ciclo de 4) y las rayas van ${ciclo(k)} (ciclo de ${k}).`], pregunta: ['¿En qué lugar está la primera mayólica igual a la 1.ª, sin contar la 1.ª?'], datos: [D.mcm, D.resto], valor: x, u: '',
      errores: [er('GE-RCF3', m, `${m} es mcm(4, ${k}): cuántas mayólicas pasan. La igual está un lugar después, en ${m} + 1.`),
        er('GE-RCF5', 4 * k + 1, `${4 * k + 1} sale de 4 · ${k} + 1. El producto es un múltiplo común, pero no el menor.`),
        er('GE-RCF5', 4 + k + 1, `${4 + k + 1} suma los ciclos. Coinciden en un múltiplo de los dos.`),
        er('GE-RCF4', Math.max(4, k) + 1, `${Math.max(4, k) + 1} mira un solo ciclo, el de ${Math.max(4, k)}.`),
        er('GE-RCF3', 2 * m + 1, `${2 * m + 1} es la segunda igual a la 1.ª, no la primera.`)],
      solucion: [[`Los dos rasgos coinciden cada mcm(4, ${k}) = ${m} mayólicas.`], [`${m} + 1 = `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'vuelve', idea: 'series-y-analogias', nivel: 2 } };
  }
  function cuantas(rng) {
    const k = rng.entero(3, 6), j = rng.entero(2, k), N = rng.entero(25, 120), x = Math.floor((N - j) / k) + 1;
    return { enunciado: [`En una cenefa de ${N} mayólicas, las rayas van ${ciclo(k)}: el ciclo es de ${k}.`], pregunta: [`¿Cuántas de las ${N} mayólicas tienen ${pl(j, 'raya', 'rayas')}?`], datos: [D.resto], valor: x, u: '',
      errores: [er('GE-RCF3', Math.floor(N / k), `${Math.floor(N / k)} son los ciclos completos. Falta mirar si el resto alcanza a la de ${pl(j, 'raya', 'rayas')}.`),
        er('GE-RCF3', Math.floor(N / k) + 1, `${Math.floor(N / k) + 1} suma uno a los ciclos completos sin mirar si el resto llega a ${j}.`),
        er('GE-RCF3', Math.floor((N - j) / k), `${Math.floor((N - j) / k)} olvida contar la primera, la del lugar ${j}.`),
        er('GE-RCF4', Math.floor((N - 1) / k) + 1, `${Math.floor((N - 1) / k) + 1} cuenta las de 1 raya, iguales a la 1.ª.`),
        er('GE-RCF4', Math.floor(N / j), `${Math.floor(N / j)} divide entre ${j}, el número de rayas. Se divide entre el ciclo, ${k}.`),
        er('GE-RCF9', N - x, `${N - x} son las que no tienen ${pl(j, 'raya', 'rayas')}.`)],
      solucion: [[`Están en los lugares ${j}, ${j + k}, ${j + 2 * k}… hasta no pasar de ${N}.`], [`(${N} − ${j}) ÷ ${k} da ${Math.floor((N - j) / k)} ciclos más; con la primera, `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'cuantas', idea: 'series-y-analogias', nivel: 3 } };
  }

  // ---------- Idea 3: una regla para todas ----------
  const REG = {
    'a + b + c': q => q[0] + q[1] + q[2], 'a · b − c': q => q[0] * q[1] - q[2], 'a · b + c': q => q[0] * q[1] + q[2],
    '(a + b) · c': q => (q[0] + q[1]) * q[2], 'a + b − c': q => q[0] + q[1] - q[2], 'a + b · c': q => q[0] + q[1] * q[2],
    'a · c + b': q => q[0] * q[2] + q[1], '2 · (a + b + c)': q => 2 * (q[0] + q[1] + q[2]),
    'a + b + c + d': q => q[0] + q[1] + q[2] + q[3], 'a · c − b · d': q => q[0] * q[2] - q[1] * q[3], 'a · b − c · d': q => q[0] * q[1] - q[2] * q[3],
    'a · c + b · d': q => q[0] * q[2] + q[1] * q[3], '(a + c) · (b + d)': q => (q[0] + q[2]) * (q[1] + q[3]),
  };
  const POOL_TRI = ['a + b + c', 'a · b − c', 'a · b + c', '(a + b) · c', 'a + b − c', 'a + b · c', 'a · c + b', '2 · (a + b + c)'];
  const POOL_CUA = ['a + b + c + d', 'a · c − b · d', 'a · b − c · d', 'a · c + b · d', '(a + c) · (b + d)'];
  const cumple = (t, c) => REG[t](c) === c[c.length - 1];
  const conNum = (t, q) => t.replace(/[abcd]/g, x => q['abcd'.indexOf(x)]);
  // Tres tarjetas completas que cumplen la regla elegida y en las que cada otra candidata falla al menos una vez.
  function cartas(rng, pool, nPuntas, cuantas) {
    for (let i = 0; i < 500; i++) {
      const reglas = rng.barajar(pool.slice()).slice(0, cuantas), t = reglas[0], cs = [];
      for (let j = 0; j < 3; j++) { const q = Array.from({ length: nPuntas }, () => rng.entero(1, 7)); const x = REG[t](q); if (x <= 0) break; cs.push(q.concat([x])); }
      if (cs.length < 3) continue;
      const falta = Array.from({ length: nPuntas }, () => rng.entero(1, 8)), val = REG[t](falta);
      if (val <= 0 || reglas.slice(1).some(x => cs.every(c => cumple(x, c)))) continue;
      return { reglas: rng.barajar(reglas.slice()), t, cs, falta, val };
    }
    throw new Error(`${ID}: no salieron tarjetas`);
  }
  const textoCartas = (cs, sitio) => cs.map((c, i) => `${i === 0 ? 'Una tarjeta tiene' : 'otra,'} ${c.slice(0, -2).join(', ')} y ${c[c.length - 2]} en las ${sitio} y ${c[c.length - 1]} al centro`).join('; ') + '.';
  function distOpciones(C) {
    return C.reglas.filter(x => x !== C.t).map(x => er('GE-RCF7', REG[x](C.falta), `${REG[x](C.falta)} sale de ${x}, que no cumple en todas las tarjetas completas.`))
      .concat([er('GE-RCF7', C.falta.reduce((a, b) => a + b, 0), 'Esa suma los números sin probar la regla en las tarjetas completas.'),
        er('GE-RCF6', C.cs[2][C.cs[2].length - 1], 'Ese es el centro de la tarjeta anterior: se copió en vez de aplicar la regla.')]);
  }
  function centro(rng) {
    const C = cartas(rng, POOL_TRI, 3, 4);
    return { enunciado: [`${textoCartas(C.cs, 'puntas')} Las cuatro siguen una misma regla para el centro. La última tiene ${C.falta.slice(0, 2).join(', ')} y ${C.falta[2]} en las puntas.`], pregunta: ['¿Qué número va a su centro?'], datos: [D.abc, ...D.conOrden(C.reglas)], valor: C.val, u: '',
      errores: distOpciones(C),
      solucion: [[`La regla ${C.t} es la única candidata que cumple en las tres completas.`], [`${conNum(C.t, C.falta)} = `, v('x', `${f(C.val)}`), '.']], _datos: { tipo: 'centro', idea: 'distribucion', nivel: 1 } };
  }
  function cuadro(rng) {
    const C = cartas(rng, POOL_CUA, 4, 3);
    return { enunciado: [`${textoCartas(C.cs, 'esquinas')} Las cuatro siguen una misma regla para el centro. La última tiene ${C.falta.slice(0, 3).join(', ')} y ${C.falta[3]} en las esquinas.`], pregunta: ['¿Qué número va a su centro?'], datos: [D.abcd, ...D.conOrden(C.reglas)], valor: C.val, u: '',
      errores: distOpciones(C),
      solucion: [[`La regla ${C.t} es la única candidata que cumple en las tres completas.`], [`${conNum(C.t, C.falta)} = `, v('x', `${f(C.val)}`), '.']], _datos: { tipo: 'cuadro', idea: 'distribucion', nivel: 3 } };
  }
  function punta(rng) {
    for (let i = 0; i < 500; i++) {
      const t = rng.elegir(['a · b + c', 'a · b − c']), cs = [0, 1].map(() => { const q = [rng.entero(2, 6), rng.entero(2, 6), rng.entero(1, 5)]; return q.concat([REG[t](q)]); });
      const a = rng.entero(2, 6), b = rng.entero(3, 9), c = rng.entero(1, 5), x = REG[t]([a, b, c]);
      if (cs.some(q => q[3] <= 0) || x <= 0 || cs.every(q => cumple('a + b + c', q))) continue;
      const mas = t === 'a · b + c', errores = [er('GE-RCF7', x - a - c, `${x - a - c} sale de a + b + c, que no cumple en las tarjetas completas.`),
        er('GE-RCF8', mas ? (x + c) / a : (x - c) / a, mas ? 'Esa suma c al despejar; en a · b + c, c se resta: a · b = centro − c.' : 'Esa resta c al despejar; en a · b − c, c se suma: a · b = centro + c.'),
        er('GE-RCF8', mas ? x - c : x + c, `Esa olvida dividir entre a = ${a}.`),
        er('GE-RCF8', mas ? x / a - c : x / a + c, `Esa lee la regla como ${mas ? 'a · (b + c)' : 'a · (b − c)'}: primero va a · b y después se ${mas ? 'suma' : 'resta'} c.`),
        er('GE-RCF8', x / a, `Esa divide el centro entre a = ${a} sin ${mas ? 'restar' : 'sumar'} antes c = ${c}.`),
        er('GE-RCF6', x, 'Ese es el centro: se copió en vez de despejar b.')].filter(e => Number.isInteger(e.valor));
      return { enunciado: [`${textoCartas(cs, 'puntas')} En la última, con la misma regla, a = ${a}, c = ${c} y el centro es ${x}.`], pregunta: ['¿Cuánto vale b?'], datos: [D.abc, ...D.conOrden(['a + b + c', t])], valor: b, u: '',
        errores,
        solucion: [[`La regla ${t} cumple en las dos completas; a + b + c, no.`], [mas ? `${a} · b = ${x} − ${c} = ${x - c}, así que b = ${x - c} ÷ ${a} = ` : `${a} · b = ${x} + ${c} = ${x + c}, así que b = ${x + c} ÷ ${a} = `, v('x', `${f(b)}`), '.']], _datos: { tipo: 'punta', idea: 'distribucion', nivel: 2 } };
    }
    throw new Error(`${ID}: no salió la punta`);
  }

  // ---------- Idea 4: contar por parejas ----------
  function seg(rng) {
    const p = rng.entero(5, 14), x = par(p);
    return { enunciado: [`En una recta se marcan ${p} puntos.`], pregunta: ['¿Cuántos segmentos tienen sus extremos en dos de esos puntos?'], datos: [D.seg], valor: x, u: '',
      errores: [er('GE-RCF9', p - 1, `${p - 1} cuenta solo los segmentos chicos, entre puntos vecinos.`),
        er('GE-RCF10', p * (p - 1), `${p * (p - 1)} cuenta cada segmento dos veces: de A a B y de B a A.`),
        er('GE-RCF3', par(p + 1), `${par(p + 1)} es lo que darían ${p + 1} puntos.`),
        er('GE-RCF9', p, `${p} son los puntos, no los segmentos.`)],
      solucion: [['Cada segmento es una pareja de puntos.'], [`${p} · ${p - 1} ÷ 2 = `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'seg', idea: 'conteo-de-triangulos', nivel: 1 } };
  }
  function aban(rng) {
    const r = rng.entero(3, 8), t = rng.entero(2, 4), x = t * par(r);
    return { enunciado: [`De un mismo vértice salen ${r} rayos, y ${t} rectas paralelas los cortan a todos sin pasar por el vértice.`], pregunta: ['¿Cuántos triángulos hay en la figura?'], datos: [D.tri], valor: x, u: '',
      errores: [er('GE-RCF9', par(r), `${par(r)} son los triángulos de una sola paralela.`),
        er('GE-RCF9', t * (r - 1), `${t * (r - 1)} cuenta solo los chicos, entre rayos vecinos.`),
        er('GE-RCF10', t * r * (r - 1), `${t * r * (r - 1)} cuenta cada pareja de rayos dos veces.`),
        er('GE-RCF11', r * t, `${r * t} multiplica rayos por paralelas: cuenta cruces, no parejas.`),
        er('GE-RCF11', par(r) + t, `${par(r) + t} suma las paralelas en vez de multiplicar por ellas.`)],
      solucion: [['Cada paralela forma un triángulo con cada pareja de rayos.'], [`${t} · ${r} · ${r - 1} ÷ 2 = `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'aban', idea: 'conteo-de-triangulos', nivel: 2 } };
  }
  function inv(rng) {
    const p = rng.entero(5, 16), S = par(p);
    return { enunciado: [`Entre los puntos marcados en una recta se pueden trazar ${S} segmentos distintos.`], pregunta: ['¿Cuántos puntos hay?'], datos: [D.seg], valor: p, u: '',
      errores: [er('GE-RCF10', p + 1, `Con ${p + 1} puntos habría ${par(p + 1)} segmentos.`),
        er('GE-RCF10', p - 1, `Con ${p - 1} puntos habría ${par(p - 1)} segmentos.`),
        er('GE-RCF10', Math.round(Math.sqrt(S)), `${Math.round(Math.sqrt(S))} busca un número que, al cuadrado, dé los segmentos; la cuenta es p · (p − 1) ÷ 2.`),
        er('GE-RCF10', S / 2, `${f(S / 2)} divide los segmentos entre 2, pero la fórmula no se deshace así.`)].filter(e => Number.isInteger(e.valor)),
      solucion: [[`p · (p − 1) = 2 · ${S} = ${2 * S}, y dos números seguidos con ese producto son ${p} y ${p - 1}.`], [`${p} · ${p - 1} ÷ 2 = ${S}, así que p = `, v('x', `${f(p)}`), '.']], _datos: { tipo: 'inv', idea: 'conteo-de-triangulos', nivel: 3 } };
  }

  // ---------- Idea 5: contar rectángulos ----------
  const rects = (a, b) => par(a + 1) * par(b + 1);
  const ventana = (a, b) => `${pl(a, 'fila', 'filas')} y ${pl(b, 'columna', 'columnas')} de vidrios`;
  function ven(rng) {
    const a = rng.entero(2, 4), b = rng.entero(2, 6), x = rects(a, b);
    return { enunciado: [`Una ventana tiene ${ventana(a, b)}.`], pregunta: ['¿Cuántos rectángulos hay, de uno o de varios vidrios?'], datos: [D.rec, D.list], valor: x, u: '',
      errores: [er('GE-RCF9', a * b, `${a * b} son los vidrios: los rectángulos de un solo vidrio.`),
        er('GE-RCF11', (a + 1) * (b + 1), `${(a + 1) * (b + 1)} multiplica listones, no parejas de listones.`),
        er('GE-RCF11', par(a + 1) + par(b + 1), `${par(a + 1) + par(b + 1)} suma las parejas. Cada pareja de arriba y abajo va con cada pareja de los lados: se multiplican.`),
        er('GE-RCF9', a * b + 1, `${a * b + 1} cuenta los vidrios y la ventana entera; faltan los de dos o más vidrios.`),
        er('GE-RCF10', 2 * x, `${2 * x} cuenta dos veces cada pareja de listones horizontales: de arriba a abajo y de abajo a arriba.`)],
      solucion: [[`Hay ${a + 1} listones horizontales y ${b + 1} verticales.`], [`${par(a + 1)} · ${par(b + 1)} = `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'ven', idea: 'conteo-de-cuadrilateros', nivel: 1 } };
  }
  function varios(rng) {
    const a = rng.entero(2, 4), b = rng.entero(2, 5), R = rects(a, b), N = a * b, x = R - N;
    return { enunciado: [`Una ventana tiene ${ventana(a, b)}.`], pregunta: ['¿Cuántos de sus rectángulos tienen más de un vidrio?'], datos: [D.rec, D.list], valor: x, u: '',
      errores: [er('GE-RCF9', R, `${R} son todos; falta quitar los de un solo vidrio.`),
        er('GE-RCF9', R - 1, `${R - 1} quita un solo rectángulo; los de un vidrio son tantos como vidrios.`),
        er('GE-RCF11', (a + 1) * (b + 1) - N, `${(a + 1) * (b + 1) - N} parte de multiplicar listones, no parejas.`),
        er('GE-RCF9', N, `${N} son los de un solo vidrio, los que se quitan.`)],
      solucion: [[`En total hay ${par(a + 1)} · ${par(b + 1)} = ${R}; los de un solo vidrio son ${N}.`], [`${R} − ${N} = `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'varios', idea: 'conteo-de-cuadrilateros', nivel: 2 } };
  }
  function est(rng) {
    const a = rng.entero(2, 4), b = rng.entero(3, 5), i = rng.entero(1, b), j = rng.entero(1, a), x = i * (b - i + 1) * j * (a - j + 1);
    return { enunciado: [`Una ventana tiene ${ventana(a, b)}. El vidrio de la fila ${j} (contando desde arriba) y la columna ${i} (desde la izquierda) tiene una estrella.`], pregunta: ['¿Cuántos rectángulos contienen la estrella?'], datos: [D.list], valor: x, u: '',
      errores: [er('GE-RCF9', rects(a, b), `${rects(a, b)} son todos los rectángulos de la ventana; no todos pasan por la estrella.`),
        er('GE-RCF11', i + (b - i + 1) + j + (a - j + 1), `${i + (b - i + 1) + j + (a - j + 1)} suma las elecciones de cada lado; se multiplican.`),
        er('GE-RCF11', i * (b - i + 1), `${i * (b - i + 1)} elige solo los bordes de los costados; falta elegir arriba y abajo.`),
        er('GE-RCF9', a + b - 1, `${a + b - 1} son los vidrios de la fila y de la columna de la estrella, no los rectángulos que la contienen.`)],
      solucion: [['Un listón a cada lado de la estrella: se cuentan los listones de cada lado y se multiplican.'], [`${i} · ${b - i + 1} · ${j} · ${a - j + 1} = `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'est', idea: 'conteo-de-cuadrilateros', nivel: 3 } };
  }

  // ---------- Idea 6: cubitos por pisos y clases ----------
  const NOM = { 0: 'sin pintura', 1: 'exactamente una cara pintada', 2: 'exactamente dos caras pintadas' };
  const clase0 = (n, k) => (k === 2 ? 12 * (n - 2) : k === 1 ? 6 * (n - 2) ** 2 : (n - 2) ** 3);
  const CUENTA = (n, k) => (k === 2 ? `12 · (${n} − 2)` : k === 1 ? `6 · (${n} − 2)²` : `(${n} − 2)³`);
  function clase(rng) {
    const k = rng.elegir([0, 1, 2]), n = rng.entero(4, 10), x = clase0(n, k);
    const errores = [er('GE-RCF12', k === 0 ? (n - 1) ** 3 : k === 1 ? 6 * (n - 1) ** 2 : 12 * (n - 1), `${k === 0 ? (n - 1) ** 3 : k === 1 ? 6 * (n - 1) ** 2 : 12 * (n - 1)} quita una sola capa. Hay pintura en caras opuestas: se quitan 2 por arista.`),
      er('GE-RCF12', k === 0 ? n ** 3 : k === 1 ? 6 * n * n : 12 * n, `${k === 0 ? n ** 3 : k === 1 ? 6 * n * n : 12 * n} no quita los del borde, que tienen más caras pintadas.`),
      er('GE-RCF12', clase0(n, k === 2 ? 1 : 2), `${clase0(n, k === 2 ? 1 : 2)} es otra clase de cubitos: los de ${NOM[k === 2 ? 1 : 2]}.`),
      er('GE13', 6 * n * n, `${6 * n * n} cuenta las caras pintadas que se ven por fuera, no los cubitos.`),
      er('GE-RCF12', k === 0 ? (n - 2) ** 2 : k === 1 ? 6 * (n - 2) : 4 * (n - 2), `${k === 0 ? (n - 2) ** 2 : k === 1 ? 6 * (n - 2) : 4 * (n - 2)} cuenta ${k === 0 ? 'una sola capa del interior' : k === 1 ? 'una fila por cara, no un cuadrado' : 'solo las aristas de una cara'}.`)];
    return { enunciado: [`Un cubo de ${n} cubitos por arista se pinta por fuera y se separa.`], pregunta: [k === 0 ? '¿Cuántos cubitos quedan sin pintura?' : `¿Cuántos cubitos tienen ${NOM[k]}?`], datos: [D.cubo, D.clases], valor: x, u: '',
      errores,
      solucion: [[k === 0 ? 'Los de adentro forman un cubo de n − 2 por arista.' : k === 1 ? 'En cada cara queda un cuadrado de n − 2 por lado.' : 'En cada arista quedan n − 2, sin las esquinas.'], [`${CUENTA(n, k)} = `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'clase', idea: 'cubos-ocultos', nivel: 1, sub: `k${k}` } };
  }
  function pila(rng) {
    const n = rng.entero(3, 7); let x = 0; for (let i = 1; i <= n; i++) x += i * i;
    const cuad = Array.from({ length: n }, (_, i) => `${n - i}²`).join(' + ');
    return { enunciado: [`Contra una esquina hay una pila escalonada de ${n} pisos: abajo ${n} por ${n} cajas, después ${n - 1} por ${n - 1}, y así hasta 1 caja arriba.`], pregunta: ['¿Cuántas cajas hay?'], datos: [D.pila], valor: x, u: '',
      errores: [er('GE13', n * n, `${n * n} cuenta solo lo que se ve desde arriba; debajo hay más cajas.`),
        er('GE-RCF12', n * (n + 1) / 2, `${n * (n + 1) / 2} suma 1 + 2 + … como si cada piso fuera una fila. Cada piso es un cuadrado.`),
        er('GE-RCF12', n ** 3, `${n ** 3} toma la pila como un cubo lleno.`),
        er('GE13', 3 * n * n - 3 * n + 1, `${3 * n * n - 3 * n + 1} cuenta las cajas que se ven desde afuera; las de adentro también están.`)],
      solucion: [['Piso por piso, también las tapadas:'], [`${cuad} = `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'pila', idea: 'cubos-ocultos', nivel: 2 } };
  }
  function algo(rng) {
    const n = rng.entero(3, 9), x = n ** 3 - (n - 2) ** 3;
    return { enunciado: [`Un cubo de ${n} cubitos por arista se pinta por fuera y se separa.`], pregunta: ['¿Cuántos cubitos tienen al menos una cara pintada?'], datos: [D.cubo, D.clases], valor: x, u: '',
      errores: [er('GE13', 6 * n * n, `${6 * n * n} cuenta las caras de afuera, no los cubitos: uno de esquina tiene 3.`),
        er('GE13', n ** 3, `${n ** 3} son todos; los de adentro no tienen pintura.`),
        er('GE-RCF12', n ** 3 - (n - 1) ** 3, `${n ** 3 - (n - 1) ** 3} quita un interior de n − 1 por arista; el interior es de n − 2.`),
        er('GE-RCF12', (n - 2) ** 3, `${(n - 2) ** 3} son los de adentro, los que no tienen pintura.`)],
      solucion: [['Todos menos los de adentro:'], [`${n}³ − (${n} − 2)³ = `, v('x', `${f(x)}`), '.']], _datos: { tipo: 'algo', idea: 'cubos-ocultos', nivel: 3 } };
  }

  const TIPOS = { fila, rect, hueco, lugar, vuelve, cuantas, centro, punta, cuadro, seg, aban, inv, ven, varios, est, clase, pila, algo };
  const IDEAS = {
    perimetro: ['fila', 'rect', 'hueco'],
    'series-y-analogias': ['lugar', 'vuelve', 'cuantas'],
    distribucion: ['centro', 'punta', 'cuadro'],
    'conteo-de-triangulos': ['seg', 'aban', 'inv'],
    'conteo-de-cuadrilateros': ['ven', 'varios', 'est'],
    'cubos-ocultos': ['clase', 'pila', 'algo'],
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas.
  const PAPEL = { 'papel-1': 'fila', 'papel-2': 'centro', 'papel-3': 'clase', 'papel-4': 'vuelve', 'papel-5': 'aban', 'papel-6': 'rect', 'papel-7': 'hueco', 'papel-8': 'est' };

  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[String(semilla)] || opciones.tipo;
    const idea = opciones.idea && IDEAS[opciones.idea] ? opciones.idea : rng.elegir(Object.keys(IDEAS));
    const tipo = fijo || rng.elegir(IDEAS[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const pr = TIPOS[tipo](rng), correcta = pr.valor;
      const errores = rng.barajar(pr.errores).filter(e => Number.isInteger(e.valor) && e.valor > 0 && Math.abs(e.valor - correcta) >= 0.02 * correcta && P.enEscala(e.valor, correcta, e.id));
      const alternativas = P.armar({ correcta, errores, rng, texto: x => (pr.u ? `${f(x)} ${pr.u}` : f(x)) });
      if (alternativas.length < 4) continue;
      return { id: `${ID}#${semilla}`, variables: { x: { nombre: 'lo que se pide', color: 'f' } },
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: correcta, unidad: pr.u }, _datos: Object.assign({ valor: correcta }, pr._datos) };
    }
    throw new Error(`${ID}: no se pudo generar un problema con 4 alternativas distintas (${tipo})`);
  }

  // TIPOS_POR_IDEA: lo que lee el catálogo para «Practicar por idea» (herramientas/construir-catalogo.js).
  return { id: ID, titulo: 'Razonamiento con figuras', generar, TIPOS: Object.keys(TIPOS), IDEAS, TIPOS_POR_IDEA: IDEAS };
});
