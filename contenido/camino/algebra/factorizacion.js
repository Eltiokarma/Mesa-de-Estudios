/* «Ver el camino» de algebra.factorizacion (docs/ver-el-camino.md). Contenido propio. */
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
  const pol = (cs, l = 'x') => suma(...cs.map((c, i) => [c, pot(l, cs.length - 1 - i)])).join('');
  const mas = (a, n) => `${a} ${n < 0 ? '−' : '+'} ${abs(n)}`, bin = (a, n) => `(${mas(a, n)})`;
  const ev = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
  const mcd = (a, b) => (b ? mcd(b, a % b) : abs(a));
  const signo = rng => (rng.moneda() ? 1 : -1);
  const UNA = () => [[1.3], [-2.7], [4.1]], DOS = () => [[1.3, 0.7], [-2.7, 1.9], [4.1, -3.3]];

  const agrupar = { id: 'agrupar-de-a-dos', nombre: 'Cuatro términos, de dos en dos',
    senal: 'Hay cuatro términos. Nada es común a todos, pero de a dos sí comparten algo.',
    regla: ['ax + ay + bx + by = (a + b)\u2060(x + y)'],
    generar(rng) {
      const cubica = rng.moneda(), a = signo(rng) * rng.entero(2, 7), b = cubica ? rng.elegir([2, 3, 5, 6, 7, -2, -3, -5, -6, -7]) : signo(rng) * rng.elegir([2, 3, 4, 5, 6, 7].filter(z => z !== abs(a)));
      const A = cubica ? 'x²' : 'x', P = cubica ? bin('x', a) : bin('y', b), [k, r] = cubica ? [b, a] : [a, b], B = cubica ? 'x' : 'y'; // A·P + k·P, con P = (B + r)
      const t1 = [1, cubica ? 'x³' : 'xy', 'a', 'b'], t2 = [r, A, 'a', 'c'], t3 = [k, B, 'c'], t4 = [a * b, '', 'b'], [T1, T2, T3, T4] = [t1, t2, t3, t4].map(t => (t[0] < 0 ? '−' : '') + ter(t[0], t[1]));
      const val = cubica ? x => (x + a) * (x * x + b) : (x, y) => (x + a) * (y + b), G = (x, y) => (cubica ? [x * x, x + r, x] : [x, y + r, y]);
      const por = (k, s) => `${A}${P} ${k < 0 ? '−' : '+'} ${abs(k)}${s}`;
      return { pide: 'Factoriza.', clave: `${cubica}${a},${b}`, vale: val, valores: cubica ? UNA : DOS, letras: cubica ? ['x'] : ['x', 'y'],
        expresion: suma(...rng.elegir([[t1, t2, t3, t4], [t1, t3, t2, t4], [t1, t4, t2, t3]])),
        pasos: [
          { pregunta: '¿Qué dos términos juntas primero?', opciones: [
            { texto: `${T1} con ${T2}`, marca: 'a', bien: true },
            { texto: `${T1} con ${T4}`, marca: 'b', porque: 'No tienen ningún factor en común: de esa pareja no sale nada.' },
            { texto: `${T2} con ${T3}`, marca: 'c', porque: `La otra pareja, ${T1} con ${T4}, se queda sin factor común.` }] },
          { pregunta: '¿Qué sale de las dos parejas?', opciones: [
            { ec: [por(k, P)], bien: true, vale: (x, y) => { const [u, p] = G(x, y); return u * p + k * p; } },
            { ec: [por(k, bin(B, -r))], vale: (x, y) => { const [u, p, z] = G(x, y); return u * p + k * (z - r); }, porque: `Comprueba el último: ${n0(k)} por ${n0(-r)} da ${n0(-k * r)}, y el término es ${n0(k * r)}.` },
            { ec: [por(k, bin(B, k * r))], vale: (x, y) => { const [u, p, z] = G(x, y); return u * p + k * (z + k * r); }, porque: `Al sacar ${n0(k)}, el último término también se divide entre ${n0(k)}: queda ${n0(r)}.` }],
          queda: { ec: [por(k, P)], vale: val } },
          { pregunta: `¿Cómo queda al sacar ${P}?`, opciones: [
            { ec: [`${P}${bin(A, k)}`], bien: true, vale: val },
            { ec: [{ sup: [P, '2'] }, bin(A, k)], vale: (x, y) => { const [u, p] = G(x, y); return p * p * (u + k); }, porque: 'El paréntesis se repite en los dos términos, pero como factor común sale una sola vez.' },
            { ec: [`${P}(${k < 0 ? '−' : ''}${abs(k)}${A})`], vale: (x, y) => { const [u, p] = G(x, y); return p * u * k; }, porque: `Dentro del segundo paréntesis, ${A} y ${n0(k)} se suman. No se multiplican.` }],
          queda: { ec: [`${P}${bin(A, k)}`], vale: val } }],
        cierre: { texto: 'La pareja buena es la que deja el mismo paréntesis en los dos lados.' } };
    } };

  const volteado = { id: 'parentesis-volteado', nombre: 'El mismo paréntesis, volteado',
    senal: 'Dos paréntesis tienen los mismos términos, pero con los signos contrarios.',
    regla: ['b − a = −(a − b)'],
    generar(rng) {
      const tipo = rng.elegir(['x', 'y', 'x²']), k = tipo === 'x' ? rng.entero(2, 5) : 1, a = rng.entero(2, 9), M = rng.elegir(tipo === 'x²' ? [2, 3, 5, 6, 7] : [2, 3, 5, 7, 9].filter(z => mcd(z, k) === 1)), s = signo(rng);
      const F = ter(k, tipo), P = `(x − ${a})`, V = `(${a} − x)`, f = (x, y) => k * (tipo === 'y' ? y : tipo === 'x' ? x : x * x), S = s > 0 ? '+' : '−', N = s > 0 ? '−' : '+';
      const val = (x, y) => (x - a) * (f(x, y) - s * M);
      return { pide: 'Factoriza.', clave: `${F},${a},${s * M}`, vale: val, valores: DOS, letras: tipo === 'y' ? ['y', 'x'].reverse() : ['x'],
        expresion: [`${F}`, m('a', P), ` ${S} ${M}`, m('a', V)],
        pasos: [
          { pregunta: '¿Cómo se relacionan los dos paréntesis?', opciones: [
            { texto: 'Uno es el otro con el signo cambiado', bien: true },
            { texto: 'Son iguales: solo cambia el orden', porque: `Prueba con x = 0: uno vale −${a} y el otro, ${a}. En una resta, el orden importa.` },
            { texto: 'Son distintos, y no hay ningún factor común', porque: `Los dos tienen x y ${a}. Fíjate en los signos de cada uno.` }] },
          { pregunta: `¿Cómo escribes todo con ${P}?`, opciones: [
            { ec: [`${F}${P} ${N} ${M}${P}`], bien: true, vale: (x, y) => f(x, y) * (x - a) - s * M * (x - a) },
            { ec: [`${F}${P} ${S} ${M}${P}`], vale: (x, y) => f(x, y) * (x - a) + s * M * (x - a), porque: `${V} es −${P}: al voltearlo, cambia el signo de adelante.` },
            { ec: [`${F}${P} ${N} ${M}(x + ${a})`], vale: (x, y) => f(x, y) * (x - a) - s * M * (x + a), porque: 'El signo menos cambia los dos términos del paréntesis, no solo uno.' }],
          queda: { ec: [`${F}${P} ${N} ${M}${P}`], vale: val } },
          { pregunta: '¿Cuál es la factorización?', opciones: [
            { ec: [`${P}(${F} ${N} ${M})`], bien: true, vale: val },
            { ec: [{ sup: [P, '2'] }, `(${F} ${N} ${M})`], vale: (x, y) => (x - a) * val(x, y), porque: 'El factor común se saca una sola vez, aunque aparezca en los dos términos.' },
            { ec: [`${P}(${F} ${S} ${M})`], vale: (x, y) => (x - a) * (f(x, y) + s * M), porque: 'Usa el signo que quedó después de voltear el paréntesis.' }],
          queda: { ec: [`${P}(${F} ${N} ${M})`], vale: val } }],
        cierre: { texto: 'Un signo menos voltea el paréntesis, y recién entonces hay factor común.' } };
    } };

  const tresUno = { id: 'tres-y-uno', nombre: 'Tres forman un cuadrado y sobra uno',
    senal: 'Hay cuatro términos: tres cuadrados y un solo doble producto.',
    regla: [{ sup: ['(x + a)', '2'] }, ' − ', { sup: ['y', '2'] }, ' = (x + a + y)\u2060(x + a − y)'],
    generar(rng) {
      const a = signo(rng) * rng.entero(2, 7), b = rng.entero(1, 3), atras = rng.moneda(), w = atras ? -1 : 1, Y = ter(b, 'y'), Y2 = ter(b * b, 'y²');
      const T = [[w, 'x²', 'a', 'b', 'c'], [w * 2 * a, 'x', 'a'], [w * a * a, '', 'a', 'b']], s = [-w * b * b, 'y²', 'b', 'c'], val = (x, y) => w * ((x + a) ** 2 - b * b * y * y);
      const C = { sup: [bin('x', a), '2'] }, D = { sup: [bin('x', -a), '2'] }, D2 = { sup: [bin('x', 2 * a), '2'] }, arma = c => (atras ? [`${Y2} − `, c] : [c, ` − ${Y2}`]);
      const X = mas('x', a), L = atras ? [`(${Y} + ${X})`, `(${Y} − ${mas('x', -a)})`] : [`(${X} + ${Y})`, `(${X} − ${Y})`];
      return { pide: 'Factoriza.', clave: `${a},${b},${atras}`, vale: val, valores: DOS, letras: atras ? ['y', 'x'].reverse() : ['x', 'y'],
        expresion: suma(...(atras ? [s, ...T] : rng.elegir([[...T, s], [T[0], s, T[1], T[2]]]))),
        pasos: [
          { pregunta: '¿Qué términos juntas?', opciones: [
            { texto: `Los dos términos con x y el ${a * a}`, marca: 'a', bien: true },
            { texto: 'Los tres cuadrados', marca: 'b', porque: `Falta un doble producto entre ellos. El único que hay, ${ter(2 * a, 'x')}, une a x con ${abs(a)}.` },
            { texto: `x² con ${Y2}, y los otros dos aparte`, marca: 'c', porque: `Esa pareja se factoriza, pero la otra, con ${ter(2 * a, 'x')} y ${a * a}, no comparte ningún factor con ella.` }] },
          { pregunta: '¿Cómo quedan esos tres?', opciones: [
            { ec: arma(C), bien: true, vale: val },
            { ec: arma(D), vale: (x, y) => w * ((x - a) ** 2 - b * b * y * y), porque: atras ? `El signo menos de afuera cambia los tres términos: adentro queda ${pol([1, 2 * a, a * a])}.` : 'El signo del binomio es el del doble producto.' },
            { ec: arma(D2), vale: (x, y) => w * ((x + 2 * a) ** 2 - b * b * y * y), porque: `El número del binomio es la raíz de ${a * a}, no el coeficiente de x.` }],
          queda: { ec: arma(C), vale: val } },
          { pregunta: '¿Y ahora qué factores salen?', opciones: [
            { ec: L, bien: true, vale: val },
            atras ? { ec: [L[0], `(${Y} − ${X})`], vale: (x, y) => (b * y + x + a) * (b * y - x + a), porque: `Al restar ${bin('x', a)} cambian de signo sus dos términos, no solo x.` }
              : { ec: [L[0], `(x − ${abs(a)} ${a < 0 ? '+' : '−'} ${Y})`.replace(`x − ${abs(a)}`, mas('x', -a)).replace(/[+−] (\d?y)\)$/, '− $1)')], vale: (x, y) => (x + a + b * y) * (x - a - b * y), porque: `Lo que cambia de signo es ${Y}. El binomio ${X} entra igual en los dos factores.` },
            { ec: [{ sup: [L[1], '2'] }], vale: (x, y) => (atras ? b * y - x - a : x + a - b * y) ** 2, porque: 'Es una resta de dos cuadrados, no el cuadrado de una resta.' }],
          queda: { ec: L, vale: val } }],
        cierre: { texto: 'El trinomio se cierra en un cuadrado, y queda una diferencia de cuadrados.' } };
    } };

  const aspa = { id: 'aspa-por-signos', nombre: 'Aspa simple: primero los signos',
    senal: 'Es un trinomio de segundo grado que empieza con x², y no es un cuadrado perfecto.',
    regla: [{ sup: ['x', '2'] }, ' + (a + b)x + ab = (x + a)\u2060(x + b)'],
    generar(rng) {
      let p, q, s, M, otras;
      // Otra partición del mismo número final que no cuadre en cruz (la de los signos cambiados va aparte).
      const reparte = () => { const c = q * s, l = []; for (let u = 1; u <= abs(c); u++) if (c % u === 0) for (const e of [1, -1]) { const a = u * e, b = c / a, igual = (x, y) => (a === x && b === y) || (p === 1 && a === y && b === x); if (p * b + a !== M && mcd(p, u) === 1 && !igual(-q, -s) && (c < 0 || e === Math.sign(q))) l.push([a, b]); } return l; };
      do { p = rng.elegir([1, 1, 1, 2, 3]); q = signo(rng) * rng.entero(1, 7); s = signo(rng) * rng.entero(1, 8); M = p * s + q; otras = reparte(); } while (!M || mcd(p, q) > 1 || (p === 1 && q === s) || !otras.length);
      const c = q * s, val = x => (p * x + q) * (x + s), F = (u, v) => `${bin(ter(p, 'x'), u)}${bin('x', v)}`;
      const cruz = (u, v) => p * v + u, MM = (M < 0 ? '−' : '') + ter(M, 'x'), dice = k => (k === 0 ? 'no sale ningún término con x' : `sale ${(k < 0 ? '−' : '') + ter(k, 'x')}`);
      const o = rng.elegir(otras);
      const mal = (u, v) => ({ ec: [F(u, v)], vale: x => (p * x + u) * (x + v), porque: `Multiplica en cruz y suma: ${dice(cruz(u, v))}, y el del medio es ${MM}.` });
      const dos = c > 0 ? (M > 0 ? 'mas' : 'menos') : 'uno';
      const pq = { mas: dos === 'uno' ? 'Dos positivos dan un producto positivo, y el último término es negativo.' : 'Dos positivos dan un término del medio positivo, y aquí es negativo.',
        menos: dos === 'uno' ? 'Dos negativos dan un producto positivo, y el último término es negativo.' : 'Dos negativos dan un término del medio negativo, y aquí es positivo.', uno: 'Con signos contrarios, el producto sale negativo, y el último término es positivo.' };
      const op = (k, texto) => (k === dos ? { texto, bien: true } : { texto, porque: pq[k] });
      return { pide: 'Factoriza.', clave: `${p},${q},${s}`, vale: val, valores: UNA,
        expresion: suma([p, 'x²', 'a'], [M, 'x', 'b'], [c, '', 'c']),
        pasos: [
          { pregunta: `El producto de los dos números es ${n0(c)}. ¿Qué signos llevan?`, opciones: [op('mas', 'Los dos son positivos'), op('menos', 'Los dos son negativos'), op('uno', 'Uno es positivo y otro, negativo')] },
          { pregunta: '¿Qué partición da el término del medio?', opciones: [{ ec: [F(q, s)], bien: true, vale: val }, mal(-q, -s), mal(...o)],
          queda: { ec: [F(q, s)], vale: val } }],
        cierre: { texto: 'El último término dice los signos, y el producto en cruz confirma la partición.', ec: [`${n0(q)} + ${p === 1 ? '' : `${p} · `}${s < 0 ? `(${n0(s)})` : s} = ${n0(M)}`] } };
    } };

  const doble = { id: 'aspa-doble', nombre: 'Seis términos con dos letras',
    senal: 'Hay seis términos: tres de grado 2, dos de grado 1 y un número.',
    generar(rng) {
      let p, a, b, r, s;
      do { p = rng.elegir([1, 1, 2]); a = signo(rng) * rng.entero(1, 3); b = signo(rng) * rng.entero(1, 3); r = signo(rng) * rng.entero(1, 4); s = signo(rng) * rng.entero(1, 4); }
      while (a === b || r === s || !(p * b + a) || !(p * s + r) || !(a * s + b * r) || r === -s || (p === 2 && !(a % 2)));
      const by = c => `${c < 0 ? '−' : '+'} ${ter(c, 'y')}`, X = ter(p, 'x');
      const f1 = (x, y) => p * x + a * y, f2 = (x, y) => x + b * y, val = (x, y) => (f1(x, y) + r) * (f2(x, y) + s);
      const fac = (u, v) => `(${X} ${by(a)} ${u < 0 ? '−' : '+'} ${abs(u)})(x ${by(b)} ${v < 0 ? '−' : '+'} ${abs(v)})`, tri = (u, v) => `(${X} ${by(u)})(x ${by(v)})`;
      const resto = parte(suma([1, 'z'], [p * s + r, 'x'], [a * s + b * r, 'y'], [r * s, '']).slice(1), 1);
      const dice = (k, l) => (k ? `sale ${(k < 0 ? '−' : '') + ter(k, l)}` : 'se anula'), cxy = p * b + a, cx = p * s + r, cy = a * s + b * r;
      // Una partición falsa de y²: signos cambiados o el número repartido de otra manera.
      const [u, v] = p * a + b !== cxy && p === 2 && b % 2 ? [b, a] : [-a, -b];
      return { pide: 'Factoriza.', clave: `${p},${a},${b},${r},${s}`, vale: val, valores: DOS, letras: ['x', 'y'],
        expresion: parte(suma([p, 'x²', 'a', 'c'], [cxy, 'xy', 'a', 'c'], [a * b, 'y²', 'a'], [cx, 'x', 'b', 'c'], [cy, 'y', 'b'], [r * s, '', 'b']), 3),
        pasos: [
          { pregunta: '¿Con qué tres términos empiezas?', opciones: [
            { texto: 'Los de grado 2: x², xy e\u00a0y²', marca: 'a', bien: true },
            { texto: 'Los de grado 1 y el número', marca: 'b', porque: 'Ahí no hay ningún cuadrado que partir en dos factores.' },
            { texto: 'Los tres que llevan x: x², xy y\u00a0x', marca: 'c', porque: 'De ahí sale x como factor, pero los otros tres términos no lo tienen.' }] },
          { pregunta: '¿Cómo se factorizan esos tres?', opciones: [
            { ec: [tri(a, b)], bien: true },
            { ec: [tri(u, v)], porque: `Multiplica en cruz: ${dice(p * v + u, 'xy')}, y tiene que salir ${(cxy < 0 ? '−' : '') + ter(cxy, 'xy')}.` },
            { ec: [`(${X} ${by(a)})(x ${by(-b)})`], porque: `El producto de los términos con y tiene que dar ${(a * b < 0 ? '−' : '') + ter(a * b, 'y²')}. Revisa los signos.` }],
          queda: { ec: [tri(a, b), ...resto], vale: (x, y) => f1(x, y) * f2(x, y) + cx * x + cy * y + r * s } },
          { pregunta: `El producto de los números es ${n0(r * s)}. ¿Dónde va cada uno?`, opciones: [
            { ec: [fac(r, s)], bien: true, vale: val },
            { ec: [fac(s, r)], vale: (x, y) => (f1(x, y) + s) * (f2(x, y) + r), porque: `Comprueba el término con y: ${dice(a * r + b * s, 'y')}, y tiene que salir ${(cy < 0 ? '−' : '') + ter(cy, 'y')}.` },
            { ec: [fac(-r, -s)], vale: (x, y) => (f1(x, y) - r) * (f2(x, y) - s), porque: `Comprueba el término con x: ${dice(-cx, 'x')}, y tiene que salir ${(cx < 0 ? '−' : '') + ter(cx, 'x')}.` }],
          queda: { ec: [fac(r, s)], vale: val } }],
        cierre: { texto: 'Los términos con x y con y deciden en qué fila va cada número.' } };
    } };

  const quitaPon = { id: 'sumar-y-restar', nombre: 'Sumar y restar un cuadrado',
    senal: 'Los extremos son una letra a la cuarta y un cuadrado, y el término del medio falta o no es su doble producto.',
    regla: [{ sup: ['x', '4'] }, ' + ', { sup: ['x', '2'] }, ' + 1 = ', { sup: [['(', { sup: ['x', '2'] }, ' + 1)'], '2'] }, ' − ', { sup: ['x', '2'] }],
    generar(rng) {
      const [c, d] = rng.elegir([[1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [3, 3], [4, 1], [4, 2], [4, 3], [5, 1], [5, 2], [5, 3], [5, 4], [6, 1], [6, 2], [6, 3], [1, 3], [2, 4], [1, 4]]), b = 2 * c - d * d, l = rng.elegir(['x', 'a', 'm']);
      const L2 = pot(l, 2), dl = ter(d, l), D = ter(d * d, L2), G = ter(2 * c, L2), val = x => (x * x + d * x + c) * (x * x - d * x + c), Q = { sup: [`(${L2} + ${c})`, '2'] };
      return { pide: 'Factoriza.', clave: `${c},${d},${l}`, vale: val, valores: UNA,
        expresion: suma([1, pot(l, 4), 'a'], [b, L2, 'b'], [c * c, '', 'a']),
        pasos: [
          { pregunta: '¿Qué binomio al cuadrado tiene esos extremos?', opciones: [
            { ec: [Q], bien: true },
            { ec: [{ sup: [`(${l} + ${c})`, '2'] }], porque: `${l} al cuadrado da ${L2}. Para llegar a ${pot(l, 4)}, el binomio empieza con ${L2}.` },
            c > 1 ? { ec: [{ sup: [`(${L2} + ${c * c})`, '2'] }], porque: `El número del binomio es la raíz de ${c * c}, que es ${c}.` } : { ec: [{ sup: [`(${pot(l, 4)} + 1)`, '2'] }], porque: `El cuadrado de ${pot(l, 4)} es ${pot(l, 8)}. La raíz de ${pot(l, 4)} es ${L2}.` }] },
          { pregunta: `Su doble producto es ${G}. ¿Qué haces?`, opciones: [
            { texto: `Sumar y restar ${D}`, bien: true },
            { texto: `Sumar ${D} y seguir`, porque: `Si solo sumas ${D}, la expresión cambia de valor. Hay que restarlo también.` },
            { texto: `Escribir ${G} ${b ? `en lugar de ${(b < 0 ? '−' : '') + ter(b, L2)}` : 'en el medio'}`, porque: `Eso es sumar ${D} sin devolverlo: ya no es la misma expresión.` }],
          queda: { ec: [Q, ` − ${D}`], vale: x => (x * x + c) ** 2 - d * d * x * x } },
          { pregunta: '¿Qué factores salen?', opciones: [
            { ec: [`(${L2} + ${dl} + ${c})(${L2} − ${dl} + ${c})`], bien: true, vale: val },
            { ec: [`(${L2} + ${dl} + ${c})(${L2} − ${dl} − ${c})`], vale: x => (x * x + d * x + c) * (x * x - d * x - c), porque: `Solo cambia de signo ${dl}. El binomio ${L2} + ${c} entra igual en los dos factores.` },
            { ec: [{ sup: [`(${L2} − ${dl} + ${c})`, '2'] }], vale: x => (x * x - d * x + c) ** 2, porque: 'Es una resta de cuadrados: da una suma por una diferencia.' }],
          queda: { ec: [`(${L2} + ${dl} + ${c})(${L2} − ${dl} + ${c})`], vale: val } }],
        cierre: { texto: `Se suma lo que falta para el cuadrado perfecto y se resta lo mismo. Sirve porque ${D} es un cuadrado.` } };
    } };

  const unoAnula = { id: 'uno-lo-anula', nombre: 'Un número que anula al polinomio',
    senal: 'Es de tercer grado, y sus términos suman 0 con x = 1 o con x = −1.',
    regla: ['P(a) = 0   ⇒   P(x) = (x − a) · q(x)'],
    generar(rng) {
      let e, r, s; do { e = signo(rng); r = signo(rng) * rng.entero(2, 5); s = signo(rng) * rng.entero(2, 6); } while (r + s === 0);
      const q = [1, -(r + s), r * s], P = [1, q[1] - e, q[2] - e * q[1], -e * q[2]], val = x => ev(P, x), E = bin('x', -e), Q = `(${pol(q)})`;
      // Las opciones falsas se comprueban con un número en el que de verdad fallan.
      const falsa = f => { const k = [2, 3, 1, 4].find(x => ev(f, x) !== ev(q, x) && x !== e); return { ec: [`${E}(${pol(f)})`], vale: x => (x - e) * ev(f, x), porque: `Prueba con x = ${k}: este producto vale ${n0((k - e) * ev(f, k))} y el polinomio, ${n0(ev(P, k))}.` }; };
      return { pide: 'Factoriza.', clave: `${e},${Math.min(r, s)},${Math.max(r, s)}`, vale: val, valores: UNA, expresion: [pol(P)],
        pasos: [
          { pregunta: '¿Qué valor de x anula al polinomio?', opciones: [
            { texto: `x = ${n0(e)}`, bien: true },
            { texto: `x = ${n0(-e)}`, porque: `Con x = ${n0(-e)} vale ${n0(ev(P, -e))}, no 0.` },
            { texto: 'x = 0', porque: `Con x = 0 queda el término independiente, que es ${n0(P[3])}.` }] },
          { pregunta: 'Entonces, ¿qué factor tiene?', opciones: [
            { ec: [mas('x', -e)], bien: true },
            { ec: [mas('x', e)], porque: `Ese factor vale 0 con x = ${n0(-e)}. El que buscas vale 0 con x = ${n0(e)}.` },
            { ec: ['x'], porque: 'Para sacar x, todos los términos tendrían que llevarla.' }] },
          { pregunta: 'Con Ruffini, ¿cuál es el otro factor?', opciones: [
            { ec: [`${E}${Q}`], bien: true, vale: val }, falsa([1, r + s, r * s]), falsa([1, q[1], -r * s])],
          queda: { ec: [`${E}${Q}`], vale: val } }],
        cierre: { texto: 'El trinomio que queda se abre por aspa simple.', ec: [E, ...(r === s ? [{ sup: [bin('x', -r), '2'] }] : [bin('x', -r), bin('x', -s)])] } };
    } };

  return { unidad: 'algebra.factorizacion', familias: [agrupar, volteado, tresUno, aspa, doble, quitaPon, unoAnula] };
});
