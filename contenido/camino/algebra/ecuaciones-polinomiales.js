/* «Ver el camino» de algebra.ecuaciones-polinomiales (docs/ver-el-camino.md). Contenido propio. */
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
  const e2 = b => ({ sup: [b, '2'] });

  const sg = k => (k < 0 ? '−' : '+'), par0 = z => (z < 0 ? `(${n0(z)})` : String(z)), fijo = s => s.replace(/ /g, '\u00a0'), sobre = (a, b) => ({ frac: [[a], [b]] });
  const fr = (a, b) => { const d = mcd(a, b) * (b < 0 ? -1 : 1); return b / d === 1 ? [n0(a / d)] : [a / d < 0 ? '−' : '', sobre(`${abs(a / d)}`, `${b / d}`)].filter(z => z); };

  const cardano = { id: 'raices-sin-hallarlas', nombre: 'Las raíces sin resolver la ecuación',
    senal: 'Piden una cuenta con las dos raíces, y no cambia si las intercambias.',
    regla: ['Suma = −b/a   y   producto = c/a'],
    generar(rng) {
      let b, c; do { b = signo(rng) * rng.entero(2, 9); c = signo(rng) * rng.entero(2, 9); } while (b * b - 4 * c <= 0 || b === -2 || b === c || b === -c);
      const T = rng.elegir(['inv', 'cua', 'com', 'mas']), S = -b, P = c, D = Math.sqrt(b * b - 4 * c), k = rng.entero(1, 3), r = [(-b + D) / 2, (-b - D) / 2], s = '(x₁ + x₂)', p = 'x₁x₂', q2 = z => ({ sup: [z, '2'] });
      const X = { inv: { e: [sobre('1', 'x₁'), ' + ', sobre('1', 'x₂')], v: (x, y) => 1 / x + 1 / y, ok: [{ frac: [['x₁ + x₂'], [p]] }], num: [sobre(n0(S), n0(P))], fin: fr(S, P), pq: 'Al sumar fracciones con denominador común x₁x₂, arriba queda la suma.',
          mal: [[[sobre('1', 'x₁ + x₂')], (x, y) => 1 / (x + y), 'Los denominadores no se suman: se busca uno común.'], [[sobre('2', p)], (x, y) => 2 / (x * y), 'Al poner denominador común, arriba quedan x₂ y x₁, no 1 y 1.']] },
        cua: { e: [q2('x₁'), ' + ', q2('x₂')], v: (x, y) => x * x + y * y, ok: [q2(s), ` − 2${p}`], num: [q2(par0(S)), ` − 2 · ${par0(P)}`], fin: [n0(S * S - 2 * P)],
          mal: [[[q2(s)], (x, y) => (x + y) ** 2, 'Al desarrollar ese cuadrado aparece además 2x₁x₂. Hay que quitarlo.'], [[q2(s), ` + 2${p}`], (x, y) => (x + y) ** 2 + 2 * x * y, 'El cuadrado de la suma ya trae 2x₁x₂ de más. Se resta, no se suma.']] },
        com: { e: [q2('x₁'), 'x₂ + x₁', q2('x₂')], v: (x, y) => x * y * (x + y), ok: [`${p}${s}`], num: [`${par0(P)} · ${par0(S)}`], fin: [n0(P * S)],
          mal: [[[q2(`(${p})`)], (x, y) => (x * y) ** 2, 'Ese es el producto de los dos términos entre x₁x₂. Aquí se suman: saca factor común.'], [[`${p} + ${s}`], (x, y) => x * y + x + y, 'x₁x₂ es factor común: multiplica a la suma, no se le suma.']] },
        mas: { e: [`(x₁ + ${k})(x₂ + ${k})`], v: (x, y) => (x + k) * (y + k), ok: [`${p} + ${k === 1 ? '' : k}${s} + ${k * k}`], num: [`${n0(P)} + ${k === 1 ? '' : `${k} · `}${par0(S)} + ${k * k}`], fin: [n0(P + k * S + k * k)],
          mal: [[[`${p} + ${k * k}`], (x, y) => x * y + k * k, `Faltan los productos cruzados: ${ter(k, 'x₁')} y ${ter(k, 'x₂')}.`], [[`${s} + ${2 * k}`], (x, y) => x + y + 2 * k, 'Los paréntesis se multiplican, no se suman.']] } }[T];
      return { pide: `x₁ y x₂ son las raíces de ${fijo(`${pol([1, b, c])} = 0`)}. Halla el valor de esta expresión.`, clave: `${T}${b},${c}${T === 'mas' ? k : ''}`, vale: X.v, valores: () => [r], letras: ['x₁', 'x₂'], expresion: X.e,
        pasos: [
          { pregunta: '¿Cómo la escribes con la suma y el producto?', opciones: [{ ec: X.ok, bien: true, vale: X.v }, ...X.mal.map(([ec, vale, porque]) => ({ ec, vale, porque }))], queda: { ec: X.ok, vale: X.v } },
          { pregunta: '¿Cuánto valen la suma y el producto?', opciones: [
            { texto: `Suma ${n0(S)} y producto ${n0(P)}`, bien: true },
            { texto: `Suma ${n0(-S)} y producto ${n0(P)}`, porque: `La suma es el coeficiente de x con el signo cambiado: ${n0(S)}.` },
            { texto: `Suma ${n0(P)} y producto ${n0(S)}`, porque: 'Están cruzados: el producto es el término independiente y la suma sale del coeficiente de x.' }],
          queda: { ec: X.num, vale: X.v } }],
        cierre: { texto: 'No hizo falta hallar ninguna raíz: bastan los coeficientes.', ec: ['Resultado = ', ...X.fin] } };
    } };

  const cubica = { id: 'cubica-incompleta', nombre: 'La cúbica sin término en x²',
    senal: 'Falta el término en x², y piden una suma de cubos o de cuadrados de las raíces.',
    regla: ['Sin x²:   x₁ + x₂ + x₃ = 0'],
    generar(rng) {
      let p, q; do { p = -rng.entero(3, 9); q = signo(rng) * rng.entero(1, 9); } while (-4 * p ** 3 <= 27 * q * q || abs(p) === abs(q));
      const R = 2 * Math.sqrt(-p / 3), th = Math.acos((3 * q / (p * R))) / 3, r = [0, 1, 2].map(k => R * Math.cos(th - 2 * Math.PI * k / 3)), cubos = rng.moneda(), e = cubos ? '3' : '2', X = i => ({ sup: [`x${'₁₂₃'[i]}`, e] }), val = (x, y, z) => x ** +e + y ** +e + z ** +e, pr = 'x₁x₂x₃';
      const num = cubos ? `3 · ${par0(-q)}` : `−2 · ${par0(p)}`, V = cubos ? -3 * q : -2 * p, dos = '(x₁x₂ + x₁x₃ + x₂x₃)';
      return { pide: `x₁, x₂ y x₃ son las raíces de ${fijo(`${pol([1, 0, p, q])} = 0`)}. Halla el valor de esta expresión.`, clave: `${p},${q},${e}`, vale: val, valores: () => [r], letras: ['x₁', 'x₂', 'x₃'], expresion: [X(0), ' + ', X(1), ' + ', X(2)],
        comprobar: () => r.every(x => abs(x ** 3 + p * x + q) < 1e-8),
        pasos: [
          { pregunta: 'La ecuación no tiene x². ¿Qué te dice?', opciones: [
            { texto: 'Las raíces suman 0', bien: true },
            { texto: 'Una raíz es 0', porque: `Con x = 0 queda ${n0(q)}, no 0. Eso pasaría si faltara el término independiente.` },
            { texto: 'El producto de las raíces es 0', porque: `El producto sale del término independiente: es ${n0(-q)}.` }] },
          { pregunta: `Si suman 0, ¿a qué equivale la suma de ${cubos ? 'cubos' : 'cuadrados'}?`, opciones: cubos ? [
            { ec: [`3${pr}`], bien: true, vale: (x, y, z) => 3 * x * y * z },
            { ec: ['0'], vale: () => 0, porque: 'Suman 0 las raíces, no sus cubos. Prueba con 1, 2 y −3: sus cubos suman −18.' },
            { ec: [pr], vale: (x, y, z) => x * y * z, porque: 'Falta el 3. Prueba con 1, 2 y −3: sus cubos suman −18 y su producto es −6.' },
            { ec: [`−3${pr}`], vale: (x, y, z) => -3 * x * y * z, porque: 'El signo no cambia. Prueba con 1, 2 y −3: sus cubos suman −18, igual que 3 · 1 · 2 · (−3).' }] : [
            { ec: [`−2${dos}`], bien: true, vale: (x, y, z) => -2 * (x * y + x * z + y * z) },
            { ec: ['0'], vale: () => 0, porque: 'Suman 0 las raíces, no sus cuadrados, que nunca son negativos.' },
            { ec: [`2${dos}`], vale: (x, y, z) => 2 * (x * y + x * z + y * z), porque: 'El cuadrado de la suma es 0, así que los dobles productos pasan al otro lado con signo menos.' }],
          queda: { ec: [cubos ? `3${pr}` : `−2${dos}`], vale: val } },
          { pregunta: `¿Cuánto vale ${cubos ? 'el producto de las tres' : 'esa suma de productos'}?`, opciones: cubos ? [
            { ec: [n0(-q)], bien: true }, { ec: [n0(q)], porque: 'En una cúbica, el producto es el término independiente con el signo cambiado.' }, { ec: [n0(p)], porque: 'Ese es el coeficiente de x: da la suma de los productos de dos en dos.' }] : [
            { ec: [n0(p)], bien: true }, { ec: [n0(-p)], porque: 'La suma de productos de dos en dos es el coeficiente de x, con su mismo signo.' }, { ec: [n0(-q)], porque: 'Ese es el producto de las tres raíces, que sale del término independiente.' }],
          queda: { ec: [num], vale: val } }],
        cierre: { texto: 'El término que falta dio la clave, y los otros coeficientes dieron el número.', ec: [`Resultado = ${n0(V)}`] } };
    } };

  const parametro = { id: 'opuestas-o-inversas', nombre: 'Raíces opuestas o inversas',
    senal: 'Hay una letra en un coeficiente, y dicen cómo se relacionan las raíces.',
    regla: ['Opuestas: b = 0.   Inversas: c = a'],
    generar(rng) {
      const op = rng.moneda(), l = rng.elegir(['m', 'k', 'n']), h = signo(rng) * rng.entero(2, 9), a = rng.entero(2, 5), c = -rng.entero(2, 9), b = signo(rng) * (2 * a + rng.entero(1, 5)), M = op ? -h : a - h;
      const B = [`(${mas(l, h)})x`], A = m('a', `${a}x²`), eq = op ? [A, ' + ', m('b', ...B), ` ${sg(c)} `, m('c', `${abs(c)}`), ' = 0'] : [A, ` ${sg(b)} `, m('b', `${abs(b)}x`), ' + ', m('c', `(${mas(l, h)})`), ' = 0'];
      return { pide: `Halla ${l} para que las raíces sean ${op ? 'opuestas' : 'inversas'}, como ${op ? '3 y −3' : '2 y 1/2'}.`, clave: `${[op, l, h, a, op ? c : b]}`, noSeLee: 'es una ecuación',
        comprobar: () => { const [u, v, w] = op ? [a, M + h, c] : [a, b, M + h], D = Math.sqrt(v * v - 4 * u * w), x = (-v + D) / 2 / u, y = (-v - D) / 2 / u; return abs(op ? x + y : x * y - 1) < 1e-9; },
        expresion: eq,
        pasos: [
          { pregunta: `¿Qué cumplen dos raíces ${op ? 'opuestas' : 'inversas'}?`, opciones: [
            { texto: op ? 'Su suma es 0' : 'Su producto es 1', bien: true },
            { texto: op ? 'Su producto es 1' : 'Su suma es 0', porque: op ? 'Eso cumplen las inversas, como 2 y 1/2. Con 3 y −3, el producto es −9.' : 'Eso cumplen las opuestas, como 3 y −3. Con 2 y 1/2, la suma es 5/2.' },
            { texto: op ? 'Su suma es 1' : 'Su producto es −1', porque: op ? 'Prueba con 3 y −3: suman 0, no 1.' : 'Prueba con 2 y 1/2: su producto es 1, positivo.' }] },
          { pregunta: '¿Qué condición sale en la ecuación?', opciones: [
            { texto: op ? 'El coeficiente de x es 0' : 'El primero y el último coeficiente son iguales', marca: op ? 'b' : 'c', bien: true },
            { texto: op ? 'El término independiente es 0' : 'El último coeficiente es 1', marca: op ? 'c' : 'a', porque: op ? 'Con término independiente 0, una raíz sería 0. La suma depende del coeficiente de x.' : `El producto es el último entre el primero. Para que dé 1, el último tiene que ser ${a}.` },
            { texto: op ? 'El primero y el último coeficiente son iguales' : 'El coeficiente de x es 0', marca: op ? 'a' : 'b', porque: op ? 'Eso hace que el producto sea 1, no que la suma sea 0.' : 'Eso hace que la suma sea 0, no que el producto sea 1.' }] },
          { pregunta: `¿Cuánto vale ${l}?`, opciones: [
            { ec: [`${mas(l, h)} = ${op ? 0 : a};   ${l} = ${n0(M)}`], bien: true },
            { ec: [`${mas(l, h)} = ${op ? 0 : a};   ${l} = ${n0(op ? h : a + h)}`], porque: `Al pasar ${n0(h)} al otro lado, cambia de signo.` },
            { ec: [`${mas(l, h)} = 1;   ${l} = ${n0(1 - h)}`], porque: op ? `El coeficiente completo de x tiene que ser 0, no 1.` : `El término independiente se iguala a ${a}, que es el primer coeficiente.` }] }],
        cierre: { texto: 'No se resolvió la ecuación: la relación entre las raíces se leyó en un coeficiente.' } };
    } };

  const conjugada = { id: 'raiz-conjugada', nombre: 'Una raíz trae a su pareja',
    senal: 'Los coeficientes son enteros, y una raíz tiene un radical o la unidad i.',
    regla: ['Van en pareja:   p ± √q   y   p ± qi'],
    generar(rng) {
      const im = rng.moneda(); let p, q, t, c; do { p = signo(rng) * rng.entero(1, 4); q = im ? rng.entero(1, 4) : rng.elegir([2, 3, 5, 6, 7]); t = signo(rng) * rng.entero(1, 5); const N = im ? p * p + q * q : p * p - q; c = [1, -(2 * p + t), N + 2 * p * t, -N * t]; } while (!c[1] || !c[2] || !c[3] || abs(c[2]) > 40 || abs(c[3]) > 60 || t === p || 2 * p + t === 2 * p - t || c[1] + 2 * p === c[1]);
      const cola = im ? [`${ter(q, 'i')}`] : [{ raiz: [String(q)] }], z = (u, w) => [`${n0(u)} ${sg(w)} `, ...cola], texto = im ? ter(q, 'i') : `√${q}`, S = -c[1], prod = im ? p * p + q * q : p * p - q;
      return { pide: `Una raíz es ${fijo(`${n0(p)} + ${texto}`)}. Halla la raíz ${im ? 'real' : 'entera'} de la ecuación.`, clave: `${[im, p, q, t]}`, noSeLee: 'es una ecuación', comprobar: () => ev(c, t) === 0 && c[2] === prod + 2 * p * t && c[3] === -prod * t,
        expresion: [`${pol(c)} = 0`],
        pasos: [
          { pregunta: '¿Qué otra raíz tiene seguro?', opciones: [
            { ec: z(p, -1), bien: true },
            { ec: z(-p, 1), porque: `Cambia el signo de ${texto}, no el de ${n0(p)}. Así el ${im ? 'número i' : 'radical'} se cancela al sumarlas.` },
            { ec: z(-p, -1), porque: 'Esa es la opuesta. La pareja es la conjugada: solo cambia el signo del medio.' }] },
          { pregunta: '¿Cuánto suman esas dos raíces?', opciones: [
            { ec: [n0(2 * p)], bien: true },
            { ec: [im ? `${n0(2 * p)} + ${ter(2 * q, 'i')}` : `${n0(2 * p)} + 2`, ...(im ? [] : cola)], porque: `${texto} y −${texto} se cancelan.` },
            { ec: ['0'], porque: `Se cancelan solo ${texto} y −${texto}. El ${n0(p)} queda dos veces.` }] },
          { pregunta: 'Según la ecuación, ¿cuánto suman las tres raíces?', opciones: [
            { ec: [n0(S)], bien: true },
            { ec: [n0(-S)], porque: 'La suma es el coeficiente de x² con el signo cambiado.' },
            { ec: [n0(c[3])], porque: 'Ese es el término independiente, que da el producto con el signo cambiado.' }].filter((o, i, L) => i < 2 || o.ec[0] !== L[0].ec[0] && o.ec[0] !== L[1].ec[0]).concat([{ ec: [n0(c[2])], porque: 'Ese es el coeficiente de x: da la suma de los productos de dos en dos.' }]).slice(0, 3) }],
        cierre: { texto: 'La que falta es la suma de las tres menos la suma de la pareja.', ec: [`${n0(S)} − ${par0(2 * p)} = ${n0(t)}`] } };
    } };

  const bicuadrada = { id: 'bicuadrada', nombre: 'La de cuarto grado que es cuadrática',
    senal: 'Solo hay x⁴, x² y un número, y preguntan por las raíces reales.',
    regla: ['u = x²;   cada u > 0 da dos x'],
    generar(rng) {
      let u, v; do { u = signo(rng) * rng.entero(1, 9); v = signo(rng) * rng.entero(1, 12); } while (u === v || u === -v || u * v > 60 || [u, v].some(z => z === 8 || z === 12));
      const b = -(u + v), c = u * v, n = [u, v].filter(z => z > 0).length * 2, cr = [u, v].filter(z => z > 0).flatMap(z => (Number.isInteger(Math.sqrt(z)) ? [`±${Math.sqrt(z)}`] : [`±√${z}`]));
      const F = (a, d) => `(u ${sg(-a)} ${abs(a)})(u ${sg(-d)} ${abs(d)}) = 0`;
      return { pide: '¿Cuántas raíces reales tiene?', clave: `${[u, v].sort()}`, noSeLee: 'es una ecuación', comprobar: () => { let k = 0; const f = x => x ** 4 + b * x * x + c; for (let x = -4.00013; x < 4; x += 0.001) if (f(x) * f(x + 0.001) < 0) k++; return k === n; },
        expresion: [`${pol([1, 0, b, 0, c])} = 0`],
        pasos: [
          { pregunta: '¿Qué cambio la vuelve de segundo grado?', opciones: [
            { ec: ['u = x²'], bien: true }, { ec: ['u = x⁴'], porque: 'Entonces x² sería la raíz de u. Elige la potencia que, al cuadrado, da la otra.' }, { ec: ['u = 2x'], porque: 'El doble de x no es su cuadrado: con eso no se reemplaza ningún término.' }] },
          { pregunta: 'Con u, ¿cómo se factoriza?', opciones: [
            { ec: [F(u, v)], bien: true }, { ec: [F(-u, -v)], porque: `Revisa el término del medio: tiene que dar ${b < 0 ? '−' : ''}${ter(b, 'u')}, y ahí da ${b < 0 ? '' : '−'}${ter(b, 'u')}.` },
            { ec: [F(u, -v)], porque: `Revisa el último término: el producto tiene que dar ${n0(c)}, y ahí da ${n0(-c)}.` }] },
          { pregunta: `Salen u = ${n0(u)} y u = ${n0(v)}. ¿Cuántas x reales hay?`, opciones: [
            { texto: n ? `${n}` : 'Ninguna', bien: true },
            ...[[4, n === 2 ? 'x² no puede ser negativo: esa u no da raíces reales.' : 'x² no puede ser negativo, y aquí las dos u lo son.'], [2, n === 4 ? 'Cada u positiva da dos valores de x: uno positivo y uno negativo.' : 'x² no puede ser negativo, y aquí las dos u lo son.'], [0, 'Una u positiva sí da valores reales de x, uno positivo y uno negativo.']].filter(z => z[0] !== n).map(([k, porque]) => ({ texto: k ? `${k}` : 'Ninguna', porque }))] }],
        cierre: n ? { texto: n === 4 ? 'Las dos u son positivas, y cada una da una pareja.' : 'Solo la u positiva da una pareja de raíces reales.', ec: [cr.map(z => `x = ${z}`).join(';   ')] } : { texto: 'Las cuatro raíces existen, pero llevan la unidad i.' } };
    } };

  const fila = { id: 'cuatro-factores', nombre: 'Cuatro factores que se emparejan',
    senal: 'Cuatro binomios se multiplican, y sus números van a la misma distancia uno de otro.',
    regla: ['Junta los pares cuyos números suman igual'],
    generar(rng) {
      let a, d, x0, N, S, k; do { a = rng.entero(-3, 3); d = rng.entero(1, 2); N = [a, a + d, a + 2 * d, a + 3 * d]; S = N[0] + N[3]; x0 = rng.entero(-7, 4); k = N.reduce((z, n) => z * (x0 + n), 1); } while (N.includes(0) || !k || k > 900 || !S || 2 * x0 === -S);
      const O = rng.moneda() ? N : [N[0], N[2], N[1], N[3]], f = n => `(x ${sg(n)} ${abs(n)})`, val = x => N.reduce((z, n) => z * (x + n), 1), [A, B, C, D] = N, J = (p, q, r, s) => `${f(p)}\u2060${f(q)} y ${f(r)}\u2060${f(s)}`, sx = `x² ${sg(S)} ${ter(S, 'x')}`, U = z => (z ? `(u ${sg(z)} ${abs(z)})` : 'u'), otra = -S - x0;
      const u0 = x0 * x0 + S * x0, u1 = -u0 - A * D - B * C, Dd = S * S + 4 * u1, r2 = Dd < 0 ? null : Math.sqrt(Dd), todas = r2 === null ? [x0, otra] : Number.isInteger(r2) ? [...new Set([x0, otra, (-S + r2) / 2, (-S - r2) / 2])] : null;
      if (!todas) return this.generar(rng);
      return { pide: `¿Para qué valores reales de x da ${k} este producto?`, clave: `${a},${d},${x0},${O === N}`, vale: val, valores: UNA, comprobar: () => todas.every(x => abs(val(x) - k) < 1e-6),
        expresion: O.map(f).flatMap((z, i) => (i === 2 ? [' ', z] : [z])),
        pasos: [
          { pregunta: '¿Qué factores juntas primero?', opciones: [
            { ec: [J(A, D, B, C)], bien: true },
            { ec: [J(A, B, C, D)], porque: `Sus números suman ${n0(A + B)} y ${n0(C + D)}: los términos en x salen distintos.` },
            { ec: [J(A, C, B, D)], porque: `Sus números suman ${n0(A + C)} y ${n0(B + D)}: los términos en x salen distintos.` }] },
          { pregunta: 'Multiplica cada pareja. ¿Qué queda?', opciones: [
            { ec: parejas(A * D, B * C), bien: true, vale: val },
            { ec: parejas(A * D, B * C, -1), vale: x => (x * x - S * x + A * D) * (x * x - S * x + B * C), porque: `El término en x lleva la suma de los números, que es ${n0(S)}.` },
            { ec: parejas(A + D, B + C, 1, A * D, B * C), vale: x => (x * x + A * D * x + S) * (x * x + B * C * x + S), porque: 'Están cruzados: la suma va con x y el producto va solo.' }],
          queda: { ec: parejas(A * D, B * C), vale: val } },
          { pregunta: `Con u = ${sx}, ¿qué ecuación sale?`, opciones: [
            { ec: [`${U(A * D)}${U(B * C)} = ${k}`], bien: true },
            { ec: [`${U(A * D)} + ${U(B * C)} = ${k}`], porque: 'Entre las dos parejas hay un producto, no una suma.' },
            { ec: [`${U(A * D)}${U(B * C)} = 0`], porque: `El producto tiene que dar ${k}, no 0.` }] }],
        cierre: { texto: r2 === null ? 'Es cuadrática en u. Una de sus soluciones da estas x, y la otra no da x reales.' : 'Es cuadrática en u, y cada u que sale da valores de x.', ec: [todas.map(x => `x = ${n0(x)}`).join(';  ')] } };
      function parejas(p, q, w = 1, s1 = S, s2 = S) { return [`(${pol([1, w * s1, p])})`, ' ', `(${pol([1, w * s2, q])})`]; }
    } };

  const reciproca = { id: 'reciproca', nombre: 'Los coeficientes en espejo',
    senal: 'Los coeficientes se leen igual de izquierda a derecha que de derecha a izquierda.',
    regla: ['t = x + ', { frac: [['1'], ['x']] }, ':   ', e2('x'), ' + ', { frac: [['1'], [e2('x')]] }, ' = ', e2('t'), ' − 2'],
    generar(rng) {
      let u, v; do { u = signo(rng) * rng.entero(2, 5); v = signo(rng) * rng.entero(1, 6); } while (u === -v || u * v === -2 || u === v || !(u * v + 2) || !(u * v));
      const b = -(u + v), c = u * v + 2, E = [1, b, c, b, 1], I = { frac: [['1'], ['x']] }, I2 = { frac: [['1'], [e2('x')]] }, G = k => `${sg(k)} ${abs(k) === 1 ? '' : abs(k)}`, eqT = z => `${pol([1, b, z], 't')} = 0`;
      return { pide: 'Conviértela en una ecuación de segundo grado.', clave: `${[u, v].sort()}`, noSeLee: 'es una ecuación',
        comprobar: () => [1.3, -2.7, 4.1].every(x => abs(ev(E, x) / x ** 2 - ev([1, b, c - 2], x + 1 / x)) < 1e-9),
        expresion: [...parte(suma(...E.map((k, i) => [k, pot('x', 4 - i)])), 3), '\u00a0= 0'],
        pasos: [
          { pregunta: '¿Entre qué divides toda la ecuación?', opciones: [
            { ec: ['x²'], bien: true }, { ec: ['x⁴'], porque: 'Así quedan solo fracciones y no se forman parejas. Divide entre la potencia del centro.' }, { ec: ['x'], porque: 'Las parejas quedarían desiguales: x³ con 1/x. Divide entre la potencia del centro.' }] },
          { pregunta: 'Al juntar los términos en espejo, ¿qué queda?', opciones: [
            { ec: [`(x² + `, I2, `) ${G(b)}(x + `, I, `) ${sg(c)} ${abs(c)} = 0`], bien: true },
            { ec: [`(x² + `, I2, `) ${G(c)}(x + `, I, `) ${sg(b)} ${abs(b)} = 0`], porque: `El ${n0(c)} estaba con x²: al dividir queda solo. El ${n0(b)} va con x y con 1/x.` },
            { ec: [`(x² − `, I2, `) ${G(b)}(x − `, I, `) ${sg(c)} ${abs(c)} = 0`], porque: 'Los coeficientes en espejo tienen el mismo signo, así que cada pareja se suma.' }] },
          { pregunta: 'Con t = x + 1/x, ¿qué ecuación sale?', opciones: [
            { ec: [eqT(c - 2)], bien: true }, { ec: [eqT(c)], porque: 't² es x² + 2 + 1/x². Falta restar ese 2.' }, { ec: [eqT(c + 2)], porque: 'El 2 se resta: x² + 1/x² es t² menos 2, no más 2.' }] }],
        cierre: { texto: 'Ahora hallas t, y con cada t resuelves x + 1/x = t.', ec: [`t = ${n0(u)};   t = ${n0(v)}`] } };
    } };

  return { unidad: 'algebra.ecuaciones-polinomiales', familias: [cardano, cubica, parametro, conjugada, bicuadrada, fila, reciproca] };
});
