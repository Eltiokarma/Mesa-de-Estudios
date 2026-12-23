/* «Ver el camino» de algebra.binomio-de-newton (docs/ver-el-camino.md). Contenido propio. */
(function (root, fabrica) {
  const def = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const m = (marca, ...partes) => ({ marca, partes });
  const pot = (l, n) => (n === 0 ? '' : n === 1 ? l : l + [...String(n)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''));
  const n0 = n => String(n).replace('-', '−'), abs = Math.abs;
  // Un término con su coeficiente, sin signo: ter(-3, 'x²') → «3x²».
  const ter = (c, l = '') => (l && abs(c) === 1 ? l : `${abs(c)}${l}`);
  // Términos [coeficiente, letras, ...marcas] en una lista de partes; el signo queda fuera de la marca.
  const suma = (...ts) => ts.filter(t => t[0]).flatMap(([c, l, ...ms], i) => [i ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '', ms.reduce((p, k) => m(k, p), ter(c, l))]).filter(z => z !== '');
  // Una expresión larga solo se parte antes del término k: el espacio suelto no lo vuelve fijo Ecuacion.
  const parte = (ps, k) => ps.flatMap(p => ((p === ' + ' || p === ' − ') && !--k ? [' ', p.trim() + '\u00a0'] : [p]));
  const mcd = (a, b) => (b ? mcd(b, a % b) : abs(a));
  const signo = rng => (rng.moneda() ? 1 : -1);

  const sg = k => (k < 0 ? '−' : '+'), eleva = (b, n) => ({ sup: [b, String(n)] }), par0 = z => (z < 0 ? `(${n0(z)})` : String(z)), C = (n, k) => `C(${n},\u00a0${k})`;
  const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  // Desarrollo multiplicando de verdad: un término es exponente de x → coeficiente.
  const desarrolla = (b, n) => { let r = { 0: 1 }; for (let i = 0; i < n; i++) { const s = {}; for (const e in r) for (const [k, c] of b) s[+e + k] = (s[+e + k] || 0) + r[e] * c; r = s; } return r; };

  const independiente = { id: 'termino-sin-x', nombre: 'El término sin x',
    senal: 'En el binomio, x está arriba en un término y abajo en el otro.',
    regla: ['Término independiente: exponente de x igual a 0'],
    generar(rng) {
      let p, q, n, k, c; do { p = rng.entero(1, 3); q = rng.entero(1, 3); n = rng.entero(4, 10); k = p * n / (p + q); c = rng.elegir([1, 1, 2, -1, -2]); } while (!Number.isInteger(k) || mcd(p, q) > 1 || (abs(c) === 2 && k > 4) || comb(n, k) * abs(c) ** k > 1000 || p + q === p * q);
      const V = comb(n, k) * c ** k, A = pot('x', p), B = [`${abs(c)}`, pot('x', q)], e = `${ter(p, `(${n} − k)`)} − ${ter(q, 'k')}`, kk = z => `${p * n} − ${p + z}k`;
      return { pide: 'Halla el término independiente del desarrollo.', clave: `${[p, q, n, c]}`, noSeLee: 'se busca un solo término del desarrollo', comprobar: () => desarrolla([[p, 1], [-q, c]], n)[0] === V,
        expresion: [eleva(['(', `${A} ${sg(c)} `, { frac: [[B[0]], [B[1]]] }, ')'], n)],
        pasos: [
          { pregunta: 'En el término de lugar k + 1, ¿qué exponente lleva x?', opciones: [
            { ec: [e], bien: true },
            { ec: [`${ter(p, `(${n} − k)`)} + ${ter(q, 'k')}`], porque: `El segundo término tiene a ${B[1]} abajo: le quita exponentes a x.` },
            { ec: [`${ter(p, 'k')} − ${ter(q, `(${n} − k)`)}`], porque: `El segundo término aparece k veces, y ${A} aparece las otras ${n} − k.` }] },
          { pregunta: '¿Qué k deja el término sin x?', opciones: [
            { ec: [`${kk(q)} = 0;   k = ${k}`], bien: true },
            { ec: [`${ter(q, 'k')} = 0;   k = 0`], porque: `Lo que vale 0 es el exponente completo de x. Con k = 0, ese exponente es ${p * n}.` },
            { ec: [`${ter(p, `(${n} − k)`)} = 0;   k = ${n}`], porque: `Con k = ${n} queda el último término, que tiene x abajo: su exponente es ${n0(-q * n)}.` }] },
          { pregunta: `Con k = ${k}, ¿cuál es el término?`, opciones: [
            c === 1 ? { ec: [C(n, k)], bien: true } : { ec: [`${C(n, k)} · `, eleva(par0(c), k)], bien: true },
            c === 1 ? { ec: [String(k)], porque: `k dice el lugar. El coeficiente de ese término es ${C(n, k)}.` } : { ec: [C(n, k)], porque: `El ${n0(c)} también se eleva: aparece ${k} veces en ese término.` },
            { ec: [c === 1 ? C(n, k + 1) : `${C(n, k + 1)} · `, ...(c === 1 ? [] : [eleva(par0(c), k + 1)])], porque: `El término está en el lugar ${k + 1}, pero su combinatorio lleva k = ${k}.` }] }],
        cierre: { texto: 'Las x de arriba y las de abajo se cancelan justo en ese término.', ec: [`Término = ${n0(V)}`] } };
    } };

  const central = { id: 'termino-central', nombre: 'El término del centro',
    senal: 'El exponente es par, y piden el término central.',
    regla: ['Exponente n par: el central lleva k = n/2'],
    generar(rng) {
      const h = rng.entero(2, 5), n = 2 * h, l = rng.elegir([['x', 'y'], ['a', 'b'], ['x', '']]), c = rng.elegir(l[1] ? (h < 4 ? [1, -1, 2, -2, 3] : [1, -1, 2, -2]) : [1, 2, -1, -2]), p = rng.entero(1, 2), A = pot(l[0], p), B = ter(c, l[1]), b = c < 0 ? `(−${B})` : c === 1 ? B : l[1] ? `(${B})` : B, V = comb(n, h) * c ** h;
      const aa = z => (p === 1 ? eleva(A, z) : eleva(`(${A})`, z)), T = (k, i, j) => [`${C(n, k)} · `, aa(i), ' · ', eleva(b, j)];
      return { pide: 'Halla el término central del desarrollo.', clave: `${h},${l},${c},${p}`, noSeLee: 'se busca un solo término del desarrollo', comprobar: () => desarrolla([[p, 1], [0, c]], n)[p * h] === V,
        expresion: [eleva(`(${A} ${sg(c)} ${B})`, n)],
        pasos: [
          { pregunta: '¿Cuántos términos tiene el desarrollo?', opciones: [
            { ec: [`${n + 1}`], bien: true }, { ec: [`${n}`], porque: `k va de 0 a ${n}: contando el 0, son ${n + 1} términos.` }, { ec: [eleva('2', n)], porque: 'Esa es la suma de los combinatorios, no el número de términos.' }] },
          { pregunta: '¿En qué lugar está el central, y qué k lleva?', opciones: [
            { ec: [`Lugar ${h + 1};   k = ${h}`], bien: true }, { ec: [`Lugar ${h};   k = ${h - 1}`], porque: `Ese no es el centro: a un lado hay ${h - 1} y al otro hay ${h + 1}.` },
            { ec: [`Lugar ${h + 1};   k = ${h + 1}`], porque: 'El primer término lleva k = 0, así que k siempre es uno menos que el lugar.' }] },
          { pregunta: '¿Cómo se escribe ese término?', opciones: [
            { ec: T(h, h, h), bien: true }, { ec: T(h, n, h), porque: `Los dos exponentes de afuera suman ${n}: si uno es ${h}, el otro también.` },
            { ec: T(h + 1, h, h), porque: `El combinatorio lleva k = ${h}, igual que el exponente del segundo.` }] }],
        cierre: { texto: 'En el centro, los dos términos del binomio llevan el mismo exponente.', ec: [`Término = ${V < 0 ? '−' : ''}${abs(V)}${pot(l[0], p * h)}${l[1] ? pot(l[1], h) : ''}`] } };
    } };

  const sumada = { id: 'fila-de-combinatorios', nombre: 'La suma de toda una fila',
    senal: 'Se suman todos los combinatorios del mismo n, desde k = 0 hasta k = n.',
    regla: [C('n', 0), ' + ', C('n', 1), ' + … = ', { sup: ['2', 'n'] }],
    generar(rng) {
      const tipo = rng.elegir(['+', '+', '−', 'b', 'b']), n = tipo === 'b' ? rng.entero(4, 6) : rng.entero(5, 12), b = tipo === 'b' ? rng.elegir([2, 3]) : tipo === '−' ? -1 : 1, V = (1 + b) ** n, bb = abs(b), t = k => `${bb === 1 || !k ? '' : `${bb ** k}`}${C(n, k)}`, w = tipo === '−' ? ' − ' : ' + ', u = tipo === '−' && n % 2 ? ' − ' : ' + ';
      const E = z => [eleva(`(1 ${sg(z)} ${abs(z)})`, n)];
      return { pide: 'Calcula la suma completa.', clave: `${tipo}${n},${b}`, noSeLee: 'lleva combinatorios y puntos suspensivos', comprobar: () => { let S = 0; for (let k = 0; k <= n; k++) S += comb(n, k) * b ** k; return S === V; },
        expresion: parte(parte([t(0), w, t(1), ' + ', t(2), `${w}…`, u, t(n)], 2), 2),
        pasos: [
          { pregunta: '¿Qué son todos esos números juntos?', opciones: [
            { texto: 'El desarrollo completo de un binomio', bien: true },
            { texto: 'Un solo término de un binomio', porque: `Hay un combinatorio para cada k, de 0 a ${n}: están todos los términos.` },
            { texto: 'Una progresión aritmética, de razón fija', porque: `Los combinatorios no crecen lo mismo cada vez: ${comb(n, 0)}, ${comb(n, 1)}, ${comb(n, 2)}…` }] },
          { pregunta: '¿Qué binomio los produce?', opciones: [
            { ec: E(b), bien: true },
            b === 1 ? { ec: [eleva('(1 − 1)', n)], porque: 'Con una resta, los signos irían alternados. Aquí todos son +.' } : { ec: E(1), porque: b === -1 ? 'Ese da todos los signos +. Aquí van alternados.' : `Ese da los combinatorios solos. Aquí van con 1, ${b}, ${b * b}…, las potencias de ${b}.` },
            { ec: [eleva(`(1 + ${b === 2 ? 3 : 2})`, n)], porque: b === 1 || b === -1 ? 'Con un 2 en el binomio aparecerían potencias de 2 junto a los combinatorios.' : `Los números de adelante son las potencias de ${b}, así que el segundo término es ${b}.` }] },
          { pregunta: '¿Cuánto vale la suma?', opciones: [
            { ec: b === -1 ? ['0'] : [eleva(`${1 + b}`, n)], bien: true },
            b === -1 ? { ec: [eleva('2', n)], porque: '1 − 1 es 0, no 2: los términos se compensan.' } : { ec: [`${1 + b} · ${n}`], porque: `${n} es un exponente: ${1 + b} se multiplica por sí mismo ${n} veces.` },
            b === -1 ? { ec: ['1'], porque: 'El primer término vale 1, pero los demás también cuentan.' } : { ec: [eleva(`${1 + b}`, n + 1)], porque: `Hay ${n + 1} sumandos, pero el exponente del binomio es ${n}.` }] }],
        cierre: { texto: 'La suma larga era un binomio con números: basta hacer la cuenta del paréntesis.', ec: [`Suma = ${V.toLocaleString('es').replace(/\D/g, '\u00a0')}`.replace(/^(.*\D)(\d)\u00a0(\d{3})$/, '$1$2$3')] } };
    } };

  const complemento = { id: 'combinatorio-complementario', nombre: 'Lo que eliges y lo que dejas',
    senal: 'En C(n, k), el número k está muy cerca de n.',
    regla: [C('n', 'k'), ' = ', C('n', 'n − k')],
    generar(rng) {
      const j = rng.entero(2, 3), n = j === 2 ? rng.entero(9, 40) : rng.entero(9, 20), k = n - j, V = comb(n, j), arr = z => Array.from({ length: j }, (_, i) => z - i).join(' · '), aba = j === 2 ? '2 · 1' : '3 · 2 · 1', F = (a, b) => [{ frac: [[a], [b]] }];
      return { pide: 'Calcula.', clave: `${n},${k}`, noSeLee: 'es un combinatorio', comprobar: () => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - i + 1) / i; return Math.round(r) === V; }, expresion: [C(n, k)],
        pasos: [
          { pregunta: '¿Qué combinatorio vale lo mismo y es más corto?', opciones: [
            { ec: [C(n, j)], bien: true },
            { ec: [C(k, j)], porque: `El de arriba no cambia: sigues teniendo ${n} objetos. Eliges cuáles ${j} dejas afuera.` },
            { ec: [C(n, j + 1)], porque: `Los dos números de abajo tienen que sumar ${n}: ${k} + ${j} = ${n}.` }] },
          { pregunta: '¿Cómo se calcula?', opciones: [
            { ec: F(arr(n), aba), bien: true },
            { ec: [arr(n)], porque: `Así cuentas cada grupo varias veces, una por cada orden. Falta dividir entre ${aba}.` },
            { ec: F(arr(n) + ` · ${n - j}`, `${j + 1} · ${aba}`), porque: `Sobra un factor arriba y otro abajo: van ${j} y ${j}, tantos como objetos dejas afuera.` }] }],
        cierre: { texto: `Elegir ${k} de ${n} es lo mismo que elegir los ${j} que se quedan.`, ec: [`${C(n, k)} = ${V}`] } };
    } };

  const vecinos = { id: 'combinatorios-vecinos', nombre: 'Dos vecinos dan el de abajo',
    senal: 'Se suman dos combinatorios con el mismo n, y sus k son seguidos.',
    regla: [C('n', 'k'), ' + ', C('n', 'k + 1'), ' = ', C('n + 1', 'k + 1')],
    generar(rng) {
      const n = rng.entero(6, 20), k = rng.entero(2, Math.min(5, n - 3)), tres = rng.moneda(), a = C(n, k), b = C(n, k + 1), ult = tres ? C(n + 1, k + 2) : null, V = tres ? comb(n + 2, k + 2) : comb(n + 1, k + 1), j = C(n + 1, k + 1), f = C(n + 2, k + 2);
      if (tres && k + 2 > n) return this.generar(rng);
      return { pide: 'Escribe la suma como un solo combinatorio.', clave: `${n},${k},${tres}`, noSeLee: 'lleva combinatorios', comprobar: () => comb(n, k) + comb(n, k + 1) + (tres ? comb(n + 1, k + 2) : 0) === V,
        expresion: tres ? parte([a, ' + ', b, ' + ', ult], 2) : [a, ' + ', b],
        pasos: [
          tres ? { pregunta: '¿Cuáles juntas primero?', opciones: [
            { texto: 'Los dos primeros', bien: true }, { texto: 'Los dos últimos', porque: `No tienen el mismo n: uno lleva ${n} y el otro ${n + 1}.` },
            { texto: 'El primero y el último', porque: `Llevan n distintos, ${n} y ${n + 1}, y sus k no son seguidos.` }] } : { pregunta: '¿Qué relación tienen los dos?', opciones: [
            { texto: 'Mismo n y k seguidos: son vecinos', bien: true }, { texto: 'Son complementarios: valen lo mismo', porque: `Sus k tendrían que sumar ${n}, y suman ${2 * k + 1}.` },
            { texto: 'Están en filas distintas', porque: `La fila es el primer número, y los dos llevan ${n}.` }] },
          { pregunta: `¿Cuánto da ${a} + ${b}?`, opciones: [
            { ec: [j], bien: true }, 2 * k + 1 > n ? { ec: [C(n + 1, k)], porque: `Queda el mayor de los dos k, que es ${k + 1}.` } : { ec: [C(n, 2 * k + 1)], porque: 'Los k no se suman. Los dos vecinos dan el que está debajo, en la fila siguiente.' },
            { ec: [C(2 * n, 2 * k + 1)], porque: 'No se suma cada número por su lado: la suma está en la fila siguiente.' }], ...(tres ? { queda: { ec: [j, ' + ', ult] } } : { queda: { ec: [j] } }) },
          ...(tres ? [{ pregunta: 'Vuelven a ser vecinos. ¿Cuánto da ahora?', opciones: [
            { ec: [f], bien: true }, { ec: [C(n + 1, k + 3)], porque: `Al juntar vecinos, el primer número sube a ${n + 2}.` }, { ec: [C(n + 2, k + 1)], porque: `Queda el mayor de los dos k, que es ${k + 2}.` }], queda: { ec: [f] } }] : [])],
        cierre: { texto: 'En el triángulo de Pascal, cada número es la suma de los dos que tiene encima.', ec: [`${tres ? f : j} = ${V}`] } };
    } };

  const coeficientes = { id: 'suma-de-coeficientes', nombre: 'Letras iguales a 1',
    senal: 'Dan la suma de coeficientes de una potencia y piden su exponente.',
    regla: ['Suma de coeficientes: cada letra vale 1'],
    generar(rng) {
      let a, b, n, s; do { a = rng.entero(2, 9); b = signo(rng) * rng.entero(1, 7); s = a + b; n = rng.entero(3, 8); } while (![2, 3, 4, 5].includes(s) || s ** n > 1024 || a * b === s);
      const L = rng.elegir([['x', 'y'], ['a', 'b'], ['x', '']]), S = s ** n, letra = L[1], E = z => [eleva(z, 'n')];
      return { pide: `La suma de coeficientes del desarrollo es ${S}. Halla n.`, clave: `${a},${b},${n},${L}`, noSeLee: 'n no se conoce', comprobar: () => Object.values(desarrolla([[1, a], [0, b]], n)).reduce((x, y) => x + y, 0) === S,
        expresion: E(`(${a}${L[0]} ${sg(b)} ${ter(b, letra)})`),
        pasos: [
          { pregunta: '¿Cómo sale la suma de coeficientes sin desarrollar?', opciones: [
            { texto: letra ? 'Las dos letras valen 1' : `Con ${L[0]} = 1`, bien: true },
            { texto: letra ? 'Las dos letras valen 0' : `Con ${L[0]} = 0`, porque: letra ? 'Así se borran todos los términos y sale 0.' : 'Así solo queda el término independiente.' },
            { texto: letra ? `Solo ${L[0]} vale 1` : `Con ${L[0]} = n`, porque: letra ? `Falta ${letra}: si no vale 1, sigue multiplicando a los coeficientes.` : 'Para que quede el coeficiente solo, la potencia de la letra tiene que valer 1.' }] },
          { pregunta: '¿Qué queda?', opciones: [
            { ec: [eleva(String(s), 'n'), ` = ${S}`], bien: true },
            { ec: [eleva(String(b < 0 ? a - b : a * b), 'n'), ` = ${S}`], porque: b < 0 ? `El signo cuenta: ${a} − ${-b} es ${s}.` : `Dentro del paréntesis hay una suma: ${a} + ${b} es ${s}.` },
            { ec: [`${s}n = ${S}`], porque: 'n es un exponente, no un factor.' }] },
          { pregunta: '¿Cuánto vale n?', opciones: [
            { ec: [`n = ${n}`], bien: true }, { ec: [`n = ${n + 1}`], porque: `${s} elevado a ${n + 1} es ${s ** (n + 1)}. Ese ${n + 1} es el número de términos.` }, { ec: [`n = ${n - 1}`], porque: `${s} elevado a ${n - 1} es ${s ** (n - 1)}. Falta multiplicar una vez más.` }] }],
        cierre: { texto: 'Con las letras en 1, cada término se reduce a su coeficiente y la potencia los suma todos.' } };
    } };

  const cerca = { id: 'raiz-aproximada', nombre: 'Una raíz cerca de una exacta',
    senal: 'Piden aproximar una raíz, y el número está cerca de un cuadrado o un cubo exacto.',
    regla: ['Si x es pequeño:   ', { sup: ['(1 + x)', 'n'] }, ' ≈ 1 + nx'],
    generar(rng) {
      let i, r, p, x; const co = z => n0(+z.toFixed(4)).replace('.', ',');
      do { i = rng.elegir([2, 2, 3]); r = i === 2 ? rng.elegir([5, 10, 10, 20]) : rng.elegir([5, 10, 10]); p = signo(rng) * rng.entero(1, i === 2 ? 5 : 4) * 0.01 * i; x = p * r ** i; } while (!Number.isInteger(+x.toFixed(6)) || abs(p) > (r === 20 ? 0.06 : 0.1));
      x = Math.round(x); const N = r ** i + x, R = z => (i === 2 ? { raiz: [z] } : { raiz: [z], indice: ['3'] }), V = r * (1 + p / i), S = sg(p), q = co(abs(p));
      return { pide: 'Aproxima la raíz sin calculadora.', clave: `${i},${N}`, noSeLee: 'el resultado es una aproximación', comprobar: () => abs(V - N ** (1 / i)) / V < 0.004 && abs(r * (1 + p) ** (1 / i) - N ** (1 / i)) < 1e-9,
        expresion: [R(`${N}`)],
        pasos: [
          { pregunta: `¿Qué ${i === 2 ? 'cuadrado' : 'cubo'} exacto está cerca?`, opciones: [
            { ec: [`${r ** i} = `, eleva(String(r), i)], bien: true },
            { ec: [`${(r + 1) ** i} = `, eleva(String(r + 1), i)], porque: `Ese queda más lejos de ${N} que ${r ** i}.` },
            { ec: [`${(r - 1) ** i} = `, eleva(String(r - 1), i)], porque: `Ese queda más lejos de ${N} que ${r ** i}.` }] },
          { pregunta: `Saca el ${r ** i} de la raíz. ¿Qué queda?`, opciones: [
            { ec: [`${r} · `, R(co(1 + p))], bien: true },
            { ec: [`${r} ${sg(x)} `, R(`${abs(x)}`)], porque: `La raíz no se reparte en una ${x > 0 ? 'suma' : 'resta'}. Se saca ${r ** i} como factor.` },
            { ec: [`${r ** i} · `, R(co(1 + p))], porque: `Al salir de la raíz, ${r ** i} se convierte en ${r}.` }], queda: { ec: [`${r} · `, R(co(1 + p))] } },
          { pregunta: `Esa raíz es elevar a 1/${i}. ¿Cuánto vale, casi?`, opciones: [
            { ec: [`1 ${S} ${co(abs(p) / i)}`], bien: true },
            { ec: [`1 ${S} ${co(abs(p))}`], porque: `Falta multiplicar por el exponente: 1/${i} de ${q}.` },
            { ec: [`1 ${sg(-p)} ${co(abs(p) / i)}`], porque: `El número es ${p > 0 ? 'mayor' : 'menor'} que 1, y su raíz también.` }], queda: { ec: [`${r} · (1 ${S} ${co(abs(p) / i)})`] } }],
        cierre: { texto: 'Los demás términos del binomio llevan potencias de un número muy pequeño, y casi no cambian el resultado.', ec: [R(`${N}`), ` ≈ ${co(V)}`] } };
    } };

  return { unidad: 'algebra.binomio-de-newton', familias: [independiente, central, sumada, complemento, vecinos, coeficientes, cerca] };
});
