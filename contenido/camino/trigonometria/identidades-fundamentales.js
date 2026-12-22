/* «Ver el camino» de trigonometria.identidades-fundamentales (docs/ver-el-camino.md). Contenido propio. */
(function (root, fabrica) {
  const def = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ANG = ['x', 'α', 'θ', 'β'];
  const s = Math.sin, c = Math.cos, t = Math.tan;
  // f('sen', 'x') → sen x · f('sen', 'x', 2) → sen²x
  const f = (n, a, e) => (e ? [{ sup: [n, String(e)] }, ` ${a}`] : `${n} ${a}`);
  const m = (marca, ...partes) => ({ marca, partes });
  const F = (n, d) => ({ frac: [n, d] });
  const kk = k => (k === 1 ? '' : `${k} `);
  // Seno y coseno cambian de papel al azar: así se reconoce la forma y no la letra.
  const par = rng => (rng.moneda() ? { p: 'sen', q: 'cos', P: s, Q: c } : { p: 'cos', q: 'sen', P: c, Q: s });

  const uno = { id: 'uno-menos-cuadrado', nombre: 'Uno menos un cuadrado',
    senal: 'Aparece 1 − sen² o 1 − cos² del mismo ángulo.',
    regla: ['1 − ', { sup: ['sen', '2'] }, ' x = ', { sup: ['cos', '2'] }, ' x'],
    generar(rng) {
      const { p, q, Q } = par(rng), a = rng.elegir(ANG), k = rng.entero(1, 6);
      return { pide: 'Reduce la expresión.', clave: `${p}${a}${k}`, vale: x => k * Q(x),
        expresion: [F(k === 1 ? [m('b', '1 − ', f(p, a, 2))] : [m('a', k + ' '), '(', m('b', '1 − ', f(p, a, 2)), ')'], [m('c', f(q, a))])],
        pasos: [
          { pregunta: '¿Qué trozo puedes cambiar por otro?', opciones: [
            { ec: ['1 − ', f(p, a, 2)], marca: 'b', bien: true },
            { ec: [f(q, a)], marca: 'c', porque: `${q} ${a} ya es una razón sola. Cambiarla por otra alarga la expresión.` },
            { ec: [f(p, a, 2), ' y ', f(q, a)], marca: 'c', porque: 'Seno y coseno separados no forman una identidad. Busca un cuadrado junto a un 1.' }] },
          { pregunta: `¿A qué es igual 1 − ${p}² ${a}?`, opciones: [
            { ec: [f(q, a, 2)], bien: true, vale: x => k * Q(x) * Q(x) / Q(x) },
            { ec: [f(q, a)], vale: x => k * Q(x) / Q(x), porque: `La identidad es entre cuadrados: ${q}² ${a} no es lo mismo que ${q} ${a}.` },
            { ec: ['(1 − ', f(p, a), ')²'], vale: x => k * (1 - (p === 'sen' ? s(x) : c(x))) ** 2 / Q(x), porque: 'Al elevar una resta al cuadrado sale un término del medio. Aquí solo hay dos términos.' }],
          queda: { ec: [F([kk(k), f(q, a, 2)], [f(q, a)])], vale: x => k * Q(x) ** 2 / Q(x) } },
          { pregunta: '¿Qué queda al simplificar?', opciones: [
            { ec: [kk(k), f(q, a)], bien: true, vale: x => k * Q(x) },
            { ec: [String(k)], vale: () => k, porque: `Abajo hay un solo factor ${q} ${a} y arriba hay dos: uno sobrevive.` },
            { ec: [kk(k), f(q, a, 3)], vale: x => k * Q(x) ** 3, porque: 'Al dividir potencias de la misma base, los exponentes se restan.' }],
          queda: { ec: [kk(k), f(q, a)], vale: x => k * Q(x) } }],
        cierre: { texto: 'El cuadrado se cancela con el factor de abajo y queda una sola razón.' } };
    } };

  const conjugados = { id: 'conjugados', nombre: 'Suma por diferencia',
    senal: 'Dos paréntesis iguales, salvo por el signo del medio.',
    regla: ['(1 + sen x)(1 − sen x) = ', { sup: ['cos', '2'] }, ' x'],
    generar(rng) {
      const { p, q, P, Q } = par(rng), a = rng.elegir(ANG), k = rng.entero(1, 5), menos = rng.moneda();
      const A = ['(1 + ', f(p, a), ')'], B = ['(1 − ', f(p, a), ')'];
      return { pide: 'Reduce la expresión.', clave: `${p}${a}${k}${menos}`, vale: x => k * Q(x) ** 2,
        expresion: [m('a', kk(k)), m('b', ...(menos ? [...B, ...A] : [...A, ...B]))],
        pasos: [
          { pregunta: '¿Qué producto notable reconoces?', opciones: [
            { texto: 'Suma por diferencia', bien: true, marca: 'b' },
            { texto: 'Cuadrado de una suma', marca: 'b', porque: 'Para un cuadrado, los dos paréntesis tendrían que ser idénticos. Aquí cambia un signo.' },
            { texto: 'Factor común', marca: 'a', porque: 'El número de afuera ya está como factor. Mira los dos paréntesis.' }] },
          { pregunta: '¿Qué sale al multiplicarlos?', opciones: [
            { ec: ['1 − ', f(p, a, 2)], bien: true, vale: x => k * (1 - P(x) ** 2) },
            { ec: ['1 + ', f(p, a, 2)], vale: x => k * (1 + P(x) ** 2), porque: 'Un signo más por un signo menos da menos: el segundo cuadrado se resta.' },
            { ec: ['1 − 2 ', f(p, a), ' + ', f(p, a, 2)], vale: x => k * (1 - P(x)) ** 2, porque: 'Los términos del medio tienen signos contrarios y se anulan.' }],
          queda: { ec: [kk(k), k === 1 ? '' : '(', '1 − ', f(p, a, 2), k === 1 ? '' : ')'].filter(z => z !== ''), vale: x => k * (1 - P(x) ** 2) } },
          { pregunta: `¿A qué es igual 1 − ${p}² ${a}?`, opciones: [
            { ec: [f(q, a, 2)], bien: true, vale: x => k * Q(x) ** 2 },
            { ec: [f(p, a, 2)], vale: x => k * P(x) ** 2, porque: `De ${p}² ${a} + ${q}² ${a} = 1 se despeja el otro cuadrado, no el mismo.` },
            { ec: ['−', f(q, a, 2)], vale: x => -k * Q(x) ** 2, porque: `${p}² ${a} nunca pasa de 1, así que la resta no puede ser negativa.` }],
          queda: { ec: [kk(k), f(q, a, 2)], vale: x => k * Q(x) ** 2 } }],
        cierre: { texto: 'Primero se ve el producto notable y después la identidad pitagórica.' } };
    } };

  const cuadrados = { id: 'resta-de-cuartas', nombre: 'Una diferencia de cuadrados disfrazada',
    senal: 'Se restan dos cuartas potencias: la de un seno y la de un coseno.',
    regla: [{ sup: ['a', '4'] }, ' − ', { sup: ['b', '4'] }, ' = (', { sup: ['a', '2'] }, ' + ', { sup: ['b', '2'] }, ')(', { sup: ['a', '2'] }, ' − ', { sup: ['b', '2'] }, ')'],
    generar(rng) {
      const { p, q, P, Q } = par(rng), a = rng.elegir(ANG), k = rng.entero(1, 5);
      const dentro = (...z) => (k === 1 ? z : [`${k} (`, ...z, ')']);
      return { pide: 'Reduce la expresión.', clave: `${p}${a}${k}`, vale: x => k * (P(x) ** 4 - Q(x) ** 4),
        expresion: dentro(m('a', f(p, a, 4), ' − ', f(q, a, 4))),
        pasos: [
          { pregunta: `¿Cómo miras ${p}⁴ ${a}?`, opciones: [
            { texto: `Como el cuadrado de ${p}² ${a}`, bien: true, marca: 'a' },
            { texto: `Como ${p} de cuatro veces ${a}`, marca: 'a', porque: 'El 4 es un exponente: multiplica la razón por sí misma y no cambia el ángulo.' },
            { texto: `Como cuatro veces ${p} ${a}`, marca: 'a', porque: 'El 4 es un exponente, no un factor.' }] },
          { pregunta: '¿Cómo se factoriza la resta?', opciones: [
            { ec: ['(', f(p, a, 2), ' + ', f(q, a, 2), ')(', f(p, a, 2), ' − ', f(q, a, 2), ')'], bien: true, vale: x => k * (P(x) ** 2 + Q(x) ** 2) * (P(x) ** 2 - Q(x) ** 2) },
            { ec: [{ sup: [['(', f(p, a, 2), ' − ', f(q, a, 2), ')'], '2'] }], vale: x => k * (P(x) ** 2 - Q(x) ** 2) ** 2, porque: 'El cuadrado de una resta trae un término del medio que aquí no está.' },
            { ec: [{ sup: [['(', f(p, a), ' − ', f(q, a), ')'], '4'] }], vale: x => k * (P(x) - Q(x)) ** 4, porque: 'La potencia de una resta no es la resta de las potencias.' }],
          queda: { ec: [kk(k), m('b', '(', f(p, a, 2), ' + ', f(q, a, 2), ')'), m('c', '(', f(p, a, 2), ' − ', f(q, a, 2), ')')], vale: x => k * (P(x) ** 2 + Q(x) ** 2) * (P(x) ** 2 - Q(x) ** 2) } },
          { pregunta: '¿Qué paréntesis vale 1?', opciones: [
            { texto: 'El de la suma', marca: 'b', bien: true },
            { texto: 'El de la resta', marca: 'c', porque: `La resta de los cuadrados cambia con ${a}. La suma siempre da 1.` },
            { texto: 'Ninguno', marca: 'a', porque: 'Uno de los dos es la identidad pitagórica, tal como se escribe.' }],
          queda: { ec: dentro(f(p, a, 2), ' − ', f(q, a, 2)), vale: x => k * (P(x) ** 2 - Q(x) ** 2) } }],
        cierre: { texto: 'La suma de los cuadrados desaparece porque vale 1.' } };
    } };

  const binomio = { id: 'cuadrado-del-binomio', nombre: 'Seno más coseno, al cuadrado',
    senal: 'La suma o la resta de seno y coseno está elevada al cuadrado.',
    regla: ['(sen x + cos x)² = 1 + 2\u00a0sen x · cos x'],
    generar(rng) {
      const a = rng.elegir(ANG), mas = rng.moneda(), w = mas ? 1 : -1, n = rng.entero(1, 4), S = mas ? '+' : '−';
      const val = x => (s(x) + w * c(x)) ** 2 - n;
      const fin = n === 1 ? [`${mas ? '' : '−'}2 sen ${a} · cos ${a}`] : [`${mas ? '' : '−'}2 sen ${a} · cos ${a} − ${n - 1}`];
      return { pide: 'Reduce la expresión.', clave: `${a}${mas}${n}`, vale: val,
        expresion: [m('a', { sup: [`(sen ${a} ${S} cos ${a})`, '2'] }), m('b', ` − ${n}`)],
        pasos: [
          { pregunta: '¿Qué haces primero?', opciones: [
            { texto: 'Desarrollar el cuadrado', marca: 'a', bien: true },
            { texto: `Cambiar sen ${a} ${S} cos ${a} por 1`, marca: 'a', porque: 'La identidad pitagórica necesita cuadrados. Sin ellos, la suma no vale 1.' },
            { texto: 'Factorizar una diferencia de cuadrados', marca: 'b', porque: 'Sirve cuando al final hay que factorizar. Aquí conviene que aparezcan sen² y cos².' }] },
          { pregunta: '¿Cuál es el desarrollo?', opciones: [
            { ec: [f('sen', a, 2), ` ${S} 2 sen ${a} · cos ${a} + `, f('cos', a, 2)], bien: true, vale: x => s(x) ** 2 + w * 2 * s(x) * c(x) + c(x) ** 2 - n },
            { ec: [f('sen', a, 2), ' + ', f('cos', a, 2)], vale: x => 1 - n, porque: 'Falta el término del medio: el doble del producto.' },
            { ec: [f('sen', a, 2), ` ${S} 2 sen ${a} · cos ${a} − `, f('cos', a, 2)], vale: x => s(x) ** 2 + w * 2 * s(x) * c(x) - c(x) ** 2 - n, porque: 'El último término es un cuadrado: siempre va sumando.' }],
          queda: { ec: [m('c', f('sen', a, 2)), m('d', ` ${S} 2 sen ${a} · cos ${a}`), ' + ', m('c', f('cos', a, 2)), ` − ${n}`], vale: val } },
          { pregunta: '¿Qué términos juntas?', opciones: [
            { ec: [f('sen', a, 2), ' y ', f('cos', a, 2)], marca: 'c', bien: true },
            { ec: [f('sen', a, 2), ` y 2 sen ${a} · cos ${a}`], marca: 'd', porque: 'Se podría sacar factor común, pero no se reduce. Busca los dos cuadrados.' },
            // Con n = 1, juntar cos² con el 1 también lleva a la respuesta: ahí va otro distractor.
            n === 1 ? { ec: [`2 sen ${a} · cos ${a} y 1`], marca: 'd', porque: 'No son términos semejantes, así que no se juntan. Los dos cuadrados sí: suman 1.' }
              : { ec: [f('cos', a, 2), ` y ${n}`], marca: 'c', porque: 'Da una expresión con más términos, no más corta. Los dos cuadrados juntos valen 1.' }],
          queda: { ec: fin, vale: x => w * 2 * s(x) * c(x) - (n - 1) } }],
        cierre: { texto: 'Los dos cuadrados suman 1 y solo queda el doble del producto con el número.' } };
    } };

  const todo = { id: 'a-seno-y-coseno', nombre: 'Todo a seno y coseno',
    senal: 'Se mezclan tangente, cotangente, secante o cosecante, y no hay cuadrados.',
    regla: ['tan x = ', { frac: ['sen x', 'cos x'] }, '   ·   ', 'sec x = ', { frac: ['1', 'cos x'] }],
    generar(rng) {
      const a = rng.elegir(ANG), k = rng.entero(1, 5);
      const v = rng.elegir([
        { u: 'tan', w: 'cos', r: [`sen ${a}`, `cos ${a}`], R: s, W: c, U: t, otra: 'cot' }, { u: 'cot', w: 'sen', r: [`cos ${a}`, `sen ${a}`], R: c, W: s, U: x => 1 / t(x), otra: 'tan' }]);
      const sale = v.r[0];
      return { pide: 'Reduce la expresión.', clave: `${v.u}${a}${k}`, vale: x => k * v.R(x),
        expresion: [m('a', kk(k)), m('b', f(v.u, a)), ' · ', m('c', f(v.w, a))],
        pasos: [
          { pregunta: '¿Qué trozo conviene reescribir?', opciones: [
            { ec: [f(v.u, a)], marca: 'b', bien: true },
            { ec: [f(v.w, a)], marca: 'c', porque: `${v.w} ${a} ya está en seno y coseno. Cambia la otra razón.` },
            { ec: [k === 1 ? '1' : String(k)], marca: 'a', porque: 'El número solo multiplica: no cambia hasta el final.' }] },
          { pregunta: `¿Cómo se escribe ${v.u} ${a}?`, opciones: [
            { ec: [F(...v.r)], bien: true, vale: x => k * v.U(x) * v.W(x) },
            { ec: [F(v.r[1], v.r[0])], vale: x => k * v.W(x) / v.U(x), porque: `Esa fracción es ${v.otra} ${a}: está al revés.` },
            { ec: [F('1', v.r[1])], vale: x => k * (1 / v.W(x)) * v.W(x), porque: `Esa es la inversa de ${v.r[1]}, no ${v.u} ${a}.` }],
          queda: { ec: [kk(k), F(...v.r), ` · ${v.r[1]}`], vale: x => k * v.R(x) / v.W(x) * v.W(x) } },
          { pregunta: '¿Qué se cancela?', opciones: [
            { ec: [v.r[1]], bien: true }, { ec: [v.r[0]], porque: `${v.r[0]} aparece una sola vez, arriba. No tiene con quién cancelarse.` },
            { texto: 'Nada', porque: `${v.r[1]} divide y multiplica a la vez.` }],
          queda: { ec: [kk(k), sale], vale: x => k * v.R(x) } }],
        cierre: { texto: 'En seno y coseno se ve lo que se cancela.' } };
    } };

  const secante = { id: 'secante-y-tangente', nombre: 'Uno más tangente al cuadrado',
    senal: 'Aparece 1 + tan² o 1 + cot², o una secante al cuadrado.',
    regla: ['1 + ', { sup: ['tan', '2'] }, ' x = ', { sup: ['sec', '2'] }, ' x'],
    generar(rng) {
      const a = rng.elegir(ANG), k = rng.entero(1, 5);
      const v = rng.elegir([{ g: 'tan', h: 'sec', w: 'cos', G: t, W: c, no: 'csc' }, { g: 'cot', h: 'csc', w: 'sen', G: x => 1 / t(x), W: s, no: 'sec' }]), N = v.no === 'csc' ? s : c;
      return { pide: 'Reduce la expresión.', clave: `${v.g}${a}${k}`, vale: () => k,
        expresion: [m('a', kk(k)), m('b', '(1 + ', f(v.g, a, 2), ')'), ' · ', m('c', f(v.w, a, 2))],
        pasos: [
          { pregunta: '¿Qué trozo es una identidad?', opciones: [
            { ec: ['1 + ', f(v.g, a, 2)], marca: 'b', bien: true },
            { ec: [f(v.g, a, 2), ' · ', f(v.w, a, 2)], marca: 'c', porque: 'No están multiplicándose: entre los dos hay un paréntesis con una suma.' },
            { ec: [f(v.w, a, 2)], marca: 'c', porque: `${v.w}² ${a} está solo. La identidad necesita el 1 que está en el paréntesis.` }] },
          { pregunta: `¿A qué es igual 1 + ${v.g}² ${a}?`, opciones: [
            { ec: [f(v.h, a, 2)], bien: true, vale: x => k * (1 / v.W(x) ** 2) * v.W(x) ** 2 },
            { ec: [f(v.no, a, 2)], vale: x => k * v.W(x) ** 2 / N(x) ** 2, porque: `La tangente va con la secante; la cotangente, con la cosecante. Aquí está ${v.g}.` },
            { ec: [f(v.h, a)], vale: x => k * v.W(x), porque: 'La identidad es entre cuadrados: falta el exponente 2.' }],
          queda: { ec: [kk(k), f(v.h, a, 2), ' · ', f(v.w, a, 2)], vale: x => k * (1 / v.W(x) ** 2) * v.W(x) ** 2 } },
          { pregunta: `¿Cuánto vale ${v.h}² ${a} · ${v.w}² ${a}?`, opciones: [
            { ec: ['1'], bien: true, vale: () => k },
            { ec: [f(v.g, a, 2)], vale: x => k * v.G(x) ** 2, porque: `Sale eso con ${v.h}² ${a} − 1, que es una resta. Aquí hay un producto.` },
            { ec: ['0'], vale: () => 0, porque: 'Dos inversas se multiplican y dan 1. Cero saldría al restar dos cantidades iguales.' }],
          queda: { ec: [String(k)], vale: () => k } }],
        cierre: { texto: `${v.h[0].toUpperCase() + v.h.slice(1)} y ${v.w} son inversas: su producto es 1.` } };
    } };

  return { unidad: 'trigonometria.identidades-fundamentales', familias: [uno, conjugados, todo, secante, binomio, cuadrados] };
});
