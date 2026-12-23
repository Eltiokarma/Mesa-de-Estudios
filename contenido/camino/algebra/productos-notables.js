/* «Ver el camino» de algebra.productos-notables (docs/ver-el-camino.md). Contenido propio. */
(function (root, fabrica) {
  const def = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const m = (marca, ...partes) => ({ marca, partes });
  const e2 = b => ({ sup: [b, '2'] }), e3 = b => ({ sup: [b, '3'] });
  const kx = (k, l = 'x') => (k === 1 ? l : `${k}${l}`);
  const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, n >= 10000 ? ' ' : '');
  const VAR = ['x', 'a', 'm', 'n'];

  const cerca = { id: 'numeros-cerca-de-redondo', nombre: 'Dos números a la misma distancia',
    senal: 'Dos factores están a la misma distancia de un número redondo.',
    regla: ['(a + b)(a − b) = ', e2('a'), ' − ', e2('b')],
    generar(rng) {
      const a = rng.elegir([20, 30, 40, 50, 60, 70, 80, 90, 100, 200]), b = rng.entero(1, a < 50 ? 3 : 6), r = a * a - b * b, inv = rng.moneda();
      const F = inv ? [a - b, a + b] : [a + b, a - b];
      return { pide: 'Calcula sin multiplicar en columna.', clave: `${a}-${b}`, vale: () => r, valores: () => [[]],
        expresion: [m('a', String(F[0])), ' × ', m('b', String(F[1]))],
        pasos: [
          { pregunta: '¿Qué número está justo en medio de los dos?', opciones: [
            { texto: String(a), bien: true }, { texto: String(a + b - 1 === a ? a + 2 * b + 1 : a + b - 1), porque: `Comprueba las distancias: tienen que ser iguales a ${F[0]} y a ${F[1]}.` },
            { texto: String(2 * a), porque: 'Esa es la suma de los dos. El del medio es la mitad.' }] },
          { pregunta: '¿Cómo reescribes el producto?', opciones: [
            { ec: [`(${a} + ${b})(${a} − ${b})`], bien: true, vale: () => (a + b) * (a - b) },
            { ec: [e2(`(${a} − ${b})`)], vale: () => (a - b) ** 2, porque: `Ese cuadrado repite ${a - b} dos veces, y falta ${a + b}.` },
            { ec: [`(${a} + ${b})(${a} + ${b})`], vale: () => (a + b) ** 2, porque: `Uno de los factores es menor que ${a}: lleva una resta.` }],
          queda: { ec: [`(${a} + ${b})(${a} − ${b})`], vale: () => r } },
          { pregunta: '¿A qué es igual?', opciones: [
            { ec: [e2(String(a)), ' − ', e2(String(b))], bien: true, vale: () => a * a - b * b },
            { ec: [e2(String(a)), ' + ', e2(String(b))], vale: () => a * a + b * b, porque: 'Un signo más por un signo menos da menos: el segundo cuadrado se resta.' },
            { ec: [e2(`(${a} − ${b})`)], vale: () => (a - b) ** 2, porque: 'La diferencia de los cuadrados no es el cuadrado de la diferencia.' }],
          queda: { ec: [e2(String(a)), ' − ', e2(String(b))], vale: () => a * a - b * b } }],
        cierre: { texto: 'Quedan dos cuadrados que se calculan de memoria.', ec: [`${miles(a * a)} − ${b * b} = ${miles(r)}`] } };
    } };

  const tcp = { id: 'trinomio-cuadrado', nombre: 'El trinomio cuadrado perfecto',
    senal: 'Hay tres términos, y el primero y el último son cuadrados.',
    regla: [e2('a'), ' ± 2ab + ', e2('b'), ' = ', e2('(a ± b)')],
    generar(rng) {
      const p = rng.entero(1, 5), q = rng.entero(2, 9), l = rng.elegir(VAR), mas = rng.moneda(), w = mas ? 1 : -1, S = mas ? '+' : '−', M = 2 * p * q;
      const val = x => (p * x + w * q) ** 2, A = [p === 1 ? '' : String(p * p), e2(l)].filter(z => z !== '');
      return { pide: 'Factoriza.', clave: `${p}-${q}-${l}-${mas}`, vale: val, valores: () => [[1.3], [-2.7], [4.1]],
        expresion: [m('a', ...A), ` ${S} `, m('b', `${M}${l}`), ' + ', m('c', String(q * q))],
        pasos: [
          { pregunta: '¿Cuáles son las raíces de los extremos?', opciones: [
            { texto: `${kx(p, l)} y ${q}`, bien: true },
            { texto: `${kx(p * p, l)} y ${q * q}`, porque: 'Esos son los mismos números, sin sacarles la raíz.' },
            { texto: `${kx(2 * p, l)} y ${q}`, porque: `Eleva ${kx(2 * p, l)} al cuadrado: no da el primer término.` }] },
          { pregunta: '¿Cómo compruebas el término del medio?', opciones: [
            { texto: `2 · ${kx(p, l)} · ${q} da ${M}${l}: sí es cuadrado`, bien: true, marca: 'b' },
            { texto: `${kx(p, l)} · ${q} da la mitad: no es cuadrado`, marca: 'b', porque: 'En el desarrollo, el producto de las raíces aparece dos veces. Hay que duplicarlo.' },
            { texto: `${kx(p, l)} + ${q} tiene que dar ${M}${l}`, marca: 'b', porque: 'El término del medio sale de un producto, no de una suma.' }] },
          { pregunta: '¿Cuál es la factorización?', opciones: [
            { ec: [e2(`(${kx(p, l)} ${S} ${q})`)], bien: true, vale: val },
            { ec: [`(${kx(p, l)} + ${q})(${kx(p, l)} − ${q})`], vale: x => (p * x) ** 2 - q * q, porque: 'Ese producto no tiene término del medio.' },
            { ec: [e2(`(${kx(p, l)} ${mas ? '−' : '+'} ${q})`)], vale: x => (p * x - w * q) ** 2, porque: 'El signo del binomio es el del término del medio.' }],
          queda: { ec: [e2(`(${kx(p, l)} ${S} ${q})`)], vale: val } }],
        cierre: { texto: 'Raíces de los extremos, doble producto en el medio: es un cuadrado perfecto.' } };
    } };

  const inversos = { id: 'suma-con-su-inverso', nombre: 'Un número y su inverso',
    senal: 'Dan x + 1/x y piden la suma de sus cuadrados.',
    regla: [{ sup: [['(x + ', { frac: ['1', 'x'] }, ')'], '2'] }, ' = ', e2('x'), ' + 2 + ', { frac: ['1', e2('x')] }],
    generar(rng) {
      const n = rng.entero(3, 12), l = rng.elegir(VAR), mas = rng.moneda(), w = mas ? 1 : -1, S = mas ? '+' : '−', r = n * n - 2 * w;
      const I = { frac: ['1', l] }, x0 = (n + Math.sqrt(n * n - 4 * w)) / 2;
      return { pide: `Si ${l} ${S} 1/${l} = ${n}, calcula la expresión.`, clave: `${n}-${l}-${mas}`, vale: x => x * x + 1 / (x * x), valores: () => [[x0], [-w / x0 * (mas ? -1 : 1)]].filter(([x]) => Math.abs(x + w / x - n) < 1e-6),
        expresion: [m('a', e2(l)), ' + ', m('b', { frac: ['1', e2(l)] })],
        pasos: [
          { pregunta: '¿Qué le haces al dato?', opciones: [
            { texto: 'Elevarlo al cuadrado', bien: true },
            { texto: `Despejar ${l} y reemplazar`, porque: 'Sale una ecuación de segundo grado con raíces. Se puede, pero el camino es mucho más largo.' },
            { texto: 'Multiplicarlo por 2', porque: `Al duplicar no aparece ningún cuadrado, y te piden ${l}².` }] },
          { pregunta: '¿Cuánto vale el doble producto?', opciones: [
            { ec: ['2 · ', l, ' · ', I, ' = 2'], bien: true },
            { ec: ['2 · ', l, ' · ', I, ' = 2', e2(l)], porque: `${l} por su inverso da 1: la letra desaparece.` },
            { ec: ['2 · ', l, ' · ', I, ' = 0'], porque: `${l} por su inverso da 1, no 0.` }] },
          { pregunta: `¿Cómo queda ${l}² + 1/${l}²?`, opciones: [
            { ec: [e2(String(n)), mas ? ' − 2' : ' + 2'], bien: true, vale: () => n * n - 2 * w },
            { ec: [e2(String(n)), mas ? ' + 2' : ' − 2'], vale: () => n * n + 2 * w, porque: `El doble producto está ${mas ? 'sumando' : 'restando'} en el cuadrado. Al pasarlo al otro lado cambia de signo.` },
            { ec: [e2(String(n))], vale: () => n * n, porque: 'Falta el doble producto, que vale 2.' }],
          queda: { ec: [e2(String(n)), mas ? ' − 2' : ' + 2'], vale: () => r } }],
        cierre: { texto: 'La letra nunca se despeja: basta el cuadrado del dato.', ec: [`${n * n} ${mas ? '−' : '+'} 2 = ${r}`] } };
    } };

  const legendre = { id: 'legendre', nombre: 'Legendre: los mismos dos, más y menos',
    senal: 'Los cuadrados de una suma y de una diferencia de los mismos números se suman o se restan.',
    regla: [e2('(a + b)'), ' − ', e2('(a − b)'), ' = 4ab   ·   ', e2('(a + b)'), ' + ', e2('(a − b)'), ' = 2(', e2('a'), ' + ', e2('b'), ')'],
    generar(rng) {
      const p = rng.entero(1, 4), q = rng.entero(1, 7), l = rng.elegir(VAR), resta = rng.moneda(), a = kx(p, l);
      const dif = x => 4 * p * x * q, sum = x => 2 * (p * p * x * x + q * q), val = resta ? dif : sum;
      const eDif = [`${4 * p * q}${l}`], eSum = [`${2 * p * p}`, e2(l), ` + ${2 * q * q}`];
      return { pide: 'Reduce la expresión.', clave: `${p}-${q}-${l}-${resta}`, vale: val, valores: () => [[1.3], [-2.7], [4.1]],
        expresion: [m('a', e2(`(${a} + ${q})`)), resta ? ' − ' : ' + ', m('b', e2(`(${a} − ${q})`))],
        pasos: [
          { pregunta: '¿Qué ves en los dos paréntesis?', opciones: [
            { texto: 'Los mismos términos, con un signo cambiado', bien: true },
            { texto: 'Un factor común que se puede sacar', porque: 'Los paréntesis son distintos: uno suma y el otro resta.' },
            { texto: 'Dos cuadrados iguales, que se cancelan entre sí', porque: 'No son iguales: fíjate en el signo de adentro.' }] },
          { pregunta: `Al ${resta ? 'restar' : 'sumar'} los desarrollos, ¿qué se cancela?`, opciones: resta ? [
            { texto: 'Los cuadrados', bien: true },
            { texto: 'Los dobles productos', porque: 'Los dobles productos tienen signos contrarios. Al restarlos se juntan, no se cancelan.' },
            { texto: 'Todo', porque: 'Los dobles productos tienen signos contrarios, y al restarlos se juntan.' }] : [
            { texto: 'Los dobles productos', bien: true },
            { texto: 'Los cuadrados', porque: 'Los cuadrados tienen el mismo signo en los dos desarrollos. Al sumarlos se juntan.' },
            { texto: 'Nada: todos los términos se juntan', porque: 'Los dobles productos tienen signos contrarios y se anulan al sumarlos.' }] },
          { pregunta: '¿Qué queda?', opciones: resta ? [
            { ec: eDif, bien: true, vale: dif }, { ec: eSum, vale: sum, porque: 'Eso queda al sumar los dos cuadrados. Aquí se restan.' },
            { ec: [`${2 * p * q}${l}`], vale: x => 2 * p * q * x, porque: 'Hay un doble producto en cada desarrollo: juntos son cuatro veces el producto.' }] : [
            { ec: eSum, bien: true, vale: sum }, { ec: eDif, vale: dif, porque: 'Eso queda al restar los dos cuadrados. Aquí se suman.' },
            { ec: [`${p * p === 1 ? '' : p * p}`, e2(l), ` + ${q * q}`].filter(z => z !== ''), vale: x => p * p * x * x + q * q, porque: 'Cada cuadrado aparece una vez en cada desarrollo: van dos veces.' }],
          queda: { ec: resta ? eDif : eSum, vale: val } }],
        cierre: { texto: 'Con la identidad de Legendre no hace falta desarrollar los dos cuadrados.' } };
    } };

  const cubos = { id: 'cubos-disfrazados', nombre: 'El producto que esconde dos cubos',
    senal: 'Un binomio multiplica a un trinomio que tiene sus dos cuadrados y su producto.',
    regla: ['(a + b)(', e2('a'), ' − ab + ', e2('b'), ') = ', e3('a'), ' + ', e3('b')],
    generar(rng) {
      const p = rng.entero(1, 3), q = rng.entero(1, 5), l = rng.elegir(VAR), mas = rng.moneda(), w = mas ? 1 : -1, S = mas ? '+' : '−', N = mas ? '−' : '+';
      const P2 = [p === 1 ? '' : String(p * p), e2(l)].filter(z => z !== ''), P3 = [p === 1 ? '' : String(p ** 3), e3(l)].filter(z => z !== '');
      const val = x => (p * x) ** 3 + w * q ** 3, pq = p * q === 1 ? l : `${p * q}${l}`;
      return { pide: 'Multiplica sin desarrollar término a término.', clave: `${p}-${q}-${l}-${mas}`, vale: val, valores: () => [[1.3], [-2.7], [4.1]],
        expresion: [m('a', `(${kx(p, l)} ${S} ${q})`), m('b', '(', ...P2, ` ${N} ${pq} + ${q * q})`)],
        pasos: [
          { pregunta: '¿Qué tiene el trinomio?', opciones: [
            { texto: 'Los cuadrados y el producto de los dos términos', marca: 'b', bien: true },
            { texto: 'Los cuadrados y el doble producto de los dos términos', marca: 'b', porque: `El doble producto sería ${2 * p * q}${l}. Aquí el del medio es ${pq}.` },
            { texto: 'Tres términos sin relación con el binomio', marca: 'b', porque: `Eleva al cuadrado los dos términos del binomio: salen los extremos del trinomio.` }] },
          { pregunta: '¿Qué producto notable es?', opciones: [
            { texto: `${mas ? 'Suma' : 'Diferencia'} de dos cubos`, bien: true },
            { texto: `Cubo de una ${mas ? 'suma' : 'diferencia'}`, porque: 'El cubo de un binomio necesita tres paréntesis iguales, o un trinomio con el doble producto.' },
            { texto: 'Diferencia de cuadrados', porque: 'Eso pide dos binomios que solo cambian en un signo.' }] },
          { pregunta: '¿Cuál es el resultado?', opciones: [
            { ec: [...P3, ` ${S} ${q ** 3}`], bien: true, vale: val },
            { ec: [...P3, ` ${N} ${q ** 3}`], vale: x => (p * x) ** 3 - w * q ** 3, porque: 'El signo del resultado es el del binomio.' },
            { ec: [{ sup: [`(${kx(p, l)} ${S} ${q})`, '3'] }], vale: x => (p * x + w * q) ** 3, porque: 'El cubo del binomio tiene cuatro términos. Aquí los del medio se cancelan.' }],
          queda: { ec: [...P3, ` ${S} ${q ** 3}`], vale: val } }],
        cierre: { texto: 'Los términos del medio se cancelan de dos en dos y quedan los cubos.' } };
    } };

  const cero = { id: 'tres-que-suman-cero', nombre: 'Tres números que suman cero',
    senal: 'Hay tres cubos, y sus bases suman cero.',
    regla: ['a + b + c = 0  ⇒  ', e3('a'), ' + ', e3('b'), ' + ', e3('c'), ' = 3abc'],
    generar(rng) {
      const a = rng.entero(11, 39), b = rng.entero(2, 10), c = -(a + b), r = 3 * a * b * c;
      return { pide: 'Calcula sin hallar los cubos.', clave: `${a}-${b}`, vale: () => r, valores: () => [[]],
        expresion: [m('a', e3(String(a))), ' + ', m('b', e3(String(b))), ' − ', m('c', e3(String(a + b)))],
        pasos: [
          { pregunta: '¿Qué miras primero?', opciones: [
            { texto: `La suma ${a} + ${b} − ${a + b}`, bien: true },
            { texto: 'Los cubos, uno por uno', porque: 'Es el camino largo. Antes de calcular, mira cómo se relacionan las bases.' },
            { texto: `El cubo de ${a} + ${b}`, porque: 'El cubo de una suma no es la suma de los cubos: faltarían términos.' }] },
          { pregunta: `Eleva al cubo ${a} + ${b} = ${a + b}. ¿Qué aparece además de los cubos?`, opciones: [
            { ec: [`3 · ${a} · ${b} · ${a + b}`], bien: true },
            { ec: [`3 · ${a} · ${b}`], porque: `Al triple producto le falta la suma de las dos bases, que es ${a + b}.` },
            { texto: 'Nada: solo quedan los dos cubos', porque: 'El cubo de una suma no es la suma de los cubos. Prueba con 1 y 2: 1 + 8 no es 27.' }] },
          { pregunta: 'Pasa ese producto al otro lado. ¿Cuánto vale la expresión?', opciones: [
            { ec: [`−3 · ${a} · ${b} · ${a + b}`], bien: true, vale: () => r },
            { ec: [`3 · ${a} · ${b} · ${a + b}`], vale: () => -r, porque: 'El triple producto estaba sumando: al pasar al otro lado, queda restando.' },
            { ec: [`−3 · (${a} + ${b}) · ${a + b}`], vale: () => -3 * (a + b) ** 2, porque: `En el triple producto, ${a} y ${b} se multiplican. No se suman.` }],
          queda: { ec: [`−3 · ${a} · ${b} · ${a + b}`], vale: () => r } }],
        cierre: { texto: `Como ${a} + ${b} = ${a + b}, el cubo de ${a + b} trae los otros dos cubos y un triple producto. Al restarlo, solo queda ese producto, con signo menos. Pasa siempre que tres bases suman 0.`, ec: [`−${miles(-r)}`] } };
    } };

  return { unidad: 'algebra.productos-notables', familias: [cerca, tcp, inversos, legendre, cubos, cero] };
});
