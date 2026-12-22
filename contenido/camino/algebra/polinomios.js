/* «Ver el camino» de algebra.polinomios (docs/ver-el-camino.md). Contenido propio. */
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
  const mcd = (a, b) => (b ? mcd(b, a % b) : abs(a));
  const signo = rng => (rng.moneda() ? 1 : -1);
  const UNA = () => [[1.3], [-2.7], [4.1]], DOS = () => [[1.3, 0.7], [-2.7, 1.9], [4.1, -3.3]];
  const e2 = b => ({ sup: [b, '2'] });

  const sinVale = 'la expresión lleva letras que se buscan';

  const enUno = { id: 'suma-de-coeficientes', nombre: 'Reemplazar en vez de desarrollar',
    senal: 'Piden la suma de coeficientes o el término independiente, y P(x) está sin desarrollar.',
    regla: ['P(1): suma de coeficientes;   P(0): término independiente'],
    generar(rng) {
      const v = rng.moneda() ? 1 : 0; let a, b, c, d, n, k, P, Q;
      const falsa = () => (v ? (1 + b) ** n * (1 + d) ** k : (a + b) ** n * (c + d) ** k);
      do { a = rng.entero(2, 5); b = signo(rng) * rng.entero(1, 6); c = rng.entero(1, 3); d = signo(rng) * rng.entero(1, 5); n = rng.entero(2, 9); k = rng.entero(2, 3); P = a * v + b; Q = c * v + d; }
      while (!P || !Q || (abs(P) > 1 && n > 3) || abs(P ** n * Q ** k) > 999 || (c > 1 && mcd(c, d) > 1) || mcd(a, b) > 1 || P * Q === P ** n * Q ** k || falsa() === P ** n * Q ** k);
      const val = x => (a * x + b) ** n * (c * x + d) ** k, r = val(v), e = (s, n) => ({ sup: [s, String(n)] }), par = (k, n) => bin(String(k), n);
      const X = (z, k) => (v ? par(z * k[0], k[1]) : `(${n0(k[1])})`), quedan = [e(X(1, [a, b]), n), e(X(1, [c, d]), k)];
      return { pide: v ? 'P(x) es esta expresión. Halla la suma de sus coeficientes.' : 'P(x) es esta expresión. Halla su término independiente.', clave: `${v},${a},${b},${c},${d},${n},${k}`, vale: val, valores: () => [[v]], letras: ['x'],
        expresion: [e(bin(ter(a, 'x'), b), n), e(bin(ter(c, 'x'), d), k)],
        pasos: [
          { pregunta: '¿Qué valor le das a x?', opciones: [
            { texto: 'x = 1', ...(v ? { bien: true } : { porque: 'Con x = 1 se suman todos los coeficientes. Aquí piden solo el término sin x.' }) },
            { texto: 'x = 0', ...(v ? { porque: 'Con x = 0 se borran los términos con x, y queda solo el independiente.' } : { bien: true }) },
            { texto: 'x = −1', porque: 'Con x = −1 cambian de signo los términos de exponente impar: no sale lo que piden.' }] },
          { pregunta: '¿Qué queda al reemplazar?', opciones: [
            { ec: quedan, bien: true, vale: () => P ** n * Q ** k },
            { ec: v ? [e(par(1, b), n), e(par(1, d), k)] : [e(par(a, b), n), e(par(c, d), k)], vale: falsa, porque: v ? `Cada coeficiente se queda: ${a}x pasa a ${a} · 1, que es ${a}.` : `${a}x vale ${a} · 0, que es 0. En cada paréntesis queda solo el número.` },
            { ec: v ? [par(a, b), par(c, d)] : [`(${n0(b)})(${n0(d)})`], vale: () => P * Q, porque: 'Los exponentes siguen ahí: cambias la x, no la operación.' }],
          queda: { ec: quedan, vale: val } }],
        cierre: { texto: v ? 'Con x = 1, cada término vale lo mismo que su coeficiente.' : 'Con x = 0, todo término con x vale 0.', ec: [e(P < 0 ? `(${n0(P)})` : String(P), n), ' · ', e(Q < 0 ? `(${n0(Q)})` : String(Q), k), ` = ${n0(r)}`] } };
    } };

  const argumento = { id: 'argumento-con-numero', nombre: 'El argumento no es x',
    senal: 'Dan P de una expresión con x, como P(x + 1), y piden P de un número.',
    regla: ['P(x + 1) dado:   P(5) sale con x + 1 = 5'],
    generar(rng) {
      let c, d, x0, N, p, q;
      do { c = rng.elegir([1, 1, 2, 3]); d = signo(rng) * rng.entero(1, 5); x0 = rng.entero(2, 5) * (rng.sig() < 0.2 ? -1 : 1); N = c * x0 + d; p = signo(rng) * rng.entero(2, 5); q = signo(rng) * rng.entero(1, 9); } while (N < 1 || N === x0 || N * N + p * N === x0 * x0 + p * x0 || mcd(c, d) > 1);
      const A = mas(ter(c, 'x'), d), val = x => x * x + p * x + q, num = (z, sin) => { const w = z < 0 ? `(${n0(z)})` : String(z); return [{ sup: [w, '2'] }, ` ${p < 0 ? '−' : '+'} ${sin ? '' : `${abs(p)} · `}${sin ? abs(p) : w} ${q < 0 ? '−' : '+'} ${abs(q)}`]; };
      return { pide: `P(${A}) es igual a esta expresión. Halla P(${N}).`, clave: `${A},${N},${p},${q}`, vale: val, valores: () => [[x0]], letras: ['x'], expresion: [pol([1, p, q])],
        pasos: [
          { pregunta: `¿Qué igualas para llegar a P(${N})?`, opciones: [
            { ec: [`${A} = ${N}`], bien: true },
            { ec: [`x = ${N}`], porque: `Con x = ${N}, lo que está entre paréntesis vale ${n0(c * N + d)}: saldría P(${n0(c * N + d)}).` },
            { ec: [`${A} = 0`], porque: 'Eso daría P(0). El número del paréntesis es el que piden.' }] },
          { pregunta: `Entonces x = ${n0(x0)}. ¿Qué calculas?`, opciones: [
            { ec: num(x0), bien: true, vale: () => val(x0) },
            { ec: num(N), vale: () => val(N), porque: `${N} es el valor de ${A}. La expresión está escrita con x, y x vale ${n0(x0)}.` },
            { ec: num(x0, true), vale: () => x0 * x0 + p + q, porque: `También hay que cambiar la x del segundo término, ${p < 0 ? '−' : ''}${ter(p, 'x')}.` }],
          queda: { ec: num(x0), vale: val } }],
        cierre: { texto: 'Primero se busca la x que vuelve al argumento el número pedido.', ec: [`P(${N}) = ${n0(val(x0))}`] } };
    } };

  const fabricar = { id: 'fabricar-el-argumento', nombre: 'Fabricar el argumento',
    senal: 'Dan P de una expresión con x, como P(x + 1), y piden P(x).',
    regla: ['P(x + 1) = ', e2('(x + 1)'), ' + 3   ⇒   P(x)\u00a0=\u00a0', e2('x'), ' + 3'],
    generar(rng) {
      let a, p, q; do { a = signo(rng) * rng.entero(1, 4); p = signo(rng) * rng.entero(1, 5); q = signo(rng) * rng.entero(1, 9); } while (!(2 * a + p) || 2 * a + p === p || !(a * a + a * p + q));
      const B = 2 * a + p, C = a * a + a * p + q, A = bin('x', a), val = x => x * x + B * x + C, sg = k => (k < 0 ? '−' : '+'), arma = (k, r, t = A) => [e2(A), ` ${sg(k)} ${ter(k, t)} ${sg(r)} ${abs(r)}`];
      return { pide: `P(${mas('x', a)}) es igual a esta expresión. Halla P(x).`, clave: `${a},${p},${q}`, vale: val, valores: UNA, expresion: [pol([1, B, C])],
        pasos: [
          { pregunta: '¿Qué trozo tiene que aparecer en la expresión?', opciones: [
            { ec: [A], bien: true },
            { ec: [bin('x', -a)], porque: `P actúa sobre lo que está en su paréntesis, y ahí dice ${mas('x', a)}.` },
            { ec: ['P(x)'], porque: 'Eso es lo que piden. Primero hay que ver qué le hace P a su paréntesis.' }] },
          { pregunta: `¿Cómo se escribe todo con ${A}?`, opciones: [
            { ec: arma(p, q), bien: true, vale: val },
            { ec: arma(B, C), vale: x => (x + a) ** 2 + B * (x + a) + C, porque: `El cuadrado ya trae ${B === 0 ? '' : a > 0 ? '+' : '−'}${ter(2 * a, 'x')} y ${a * a}: hay que descontarlos.` },
            { ec: arma(p, C - a * a === q ? q + a : C - a * a), vale: x => (x + a) ** 2 + p * (x + a) + (C - a * a === q ? q + a : C - a * a), porque: `${n0(p)} por ${A} también trae un número: ${n0(p * a)}. Hay que descontarlo.` }],
          queda: { ec: arma(p, q), vale: val } },
          { pregunta: 'Entonces, ¿cuál es P(x)?', opciones: [
            { ec: [pol([1, p, q])], bien: true },
            { ec: [pol([1, B, C])], porque: `Eso es P(${mas('x', a)}). Ahora, en lugar de ${A}, va x.` },
            { ec: [pol([1, p, q + a])], porque: `Solo se cambia cada ${A} por x. El número de afuera no se mueve.` }] }],
        cierre: { texto: 'P le hace a x lo mismo que le hacía a su paréntesis.', ec: ['P(x) = ', pol([1, p, q])] } };
    } };

  const anular = { id: 'anular-un-parentesis', nombre: 'Borrar una letra con x',
    senal: 'Dos polinomios son idénticos, y cada letra por hallar multiplica a un paréntesis.',
    regla: ['P ≡ Q: valen igual para todo\u00a0x'],
    generar(rng) {
      let r, s, a, b; do { r = signo(rng) * rng.entero(1, 5); s = signo(rng) * rng.entero(1, 5); a = signo(rng) * rng.entero(2, 6); b = signo(rng) * rng.entero(2, 6); } while (r === s || r === -s || !(a + b) || !(a * r + b * s) || abs(r - s) < 2);
      const M = a + b, N = -(a * r + b * s), V = M * s + N, k = s - r, dos = rng.moneda(), L = dos ? ['m', 'n'] : ['a', 'b'];
      return { pide: `Los dos polinomios son idénticos. Halla ${L[0]} y ${L[1]}.`, clave: `${r},${s},${a},${b},${dos}`, noSeLee: sinVale,
        comprobar: () => [-3, 0, 1, 7].every(x => a * (x - r) + b * (x - s) === M * x + N) && k * a === V,
        expresion: [m('a', L[0], m('b', bin('x', -r))), ' + ', m('b', L[1]), m('a', bin('x', -s)), ' ≡ ', pol([M, N])],
        pasos: [
          { pregunta: `¿Con qué valor de x desaparece ${L[1]}?`, opciones: [
            { texto: `x = ${n0(s)}`, bien: true },
            { texto: `x = ${n0(-s)}`, porque: `Con x = ${n0(-s)}, ${mas('x', -s)} vale ${n0(-2 * s)}, no 0.` },
            { texto: `x = ${n0(r)}`, porque: `Con x = ${n0(r)} desaparece ${L[0]}, y se queda ${L[1]}. Úsalo después.` }] },
          { pregunta: `Con x = ${n0(s)}, ¿qué queda?`, opciones: [
            { ec: [`${(k < 0 ? '−' : '') + ter(k, L[0])} = ${n0(V)}`], bien: true },
            { ec: [`${(k < 0 ? '−' : '') + ter(k, L[0])} = ${n0(N)}`], porque: `A la derecha también se cambia la x: ${ter(M, 'x')} no desaparece.`.replace(': ', M < 0 ? ': −' : ': ') },
            { ec: [`${L[0]} = ${n0(V)}`], porque: `Falta el paréntesis de ${L[0]}: ${mas('x', -r)} vale ${n0(k)}.` }] }],
        cierre: { texto: `De ahí sale ${L[0]}. Con x = ${n0(r)} se borra ${L[0]} y sale ${L[1]}.`, ec: [`${L[0]} = ${n0(a)};   ${L[1]} = ${n0(b)}`] } };
    } };

  const nulo = { id: 'vale-cero-siempre', nombre: 'Vale 0 para todo x',
    senal: 'Un polinomio vale 0 para todo valor de x, o es idénticamente nulo.',
    regla: ['ax² + bx + c ≡ 0   ⇒   a = b = c = 0'],
    generar(rng) {
      const p = signo(rng) * rng.entero(2, 9), q = rng.elegir([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9].filter(z => z !== p)), r = signo(rng) * rng.entero(2, 9), forma = rng.entero(0, 2), sg = k => (k < 0 ? '−' : '+'), t = (k, l) => [` ${sg(k)} `, m('n', `${abs(k)}${l}`)];
      const val = (x, a, b, c) => (a + p) * x * x + (b + q) * x + c + r, G = (p, q, r) => [`(a ${sg(p)} ${abs(p)})`, 'x²', ` + (b ${sg(q)} ${abs(q)})x + c ${sg(r)} ${abs(r)}`];
      const A = m('a', m('l', 'ax²')), Bx = m('l', 'bx'), Ce = m('l', 'c'), P2 = [` ${sg(p)} `, m('a', m('n', `${abs(p)}x²`))];
      const ex = [[A, ' + ', Bx, ' + ', Ce, P2, t(q, 'x'), t(r, '')], [A, ' + ', Bx, P2, ' + ', Ce, t(q, 'x'), t(r, '')], [A, t(q, 'x'), ' + ', Ce, P2, ' + ', Bx, t(r, '')]][forma].flat();
      return { pide: rng.moneda() ? 'El polinomio vale 0 para todo x. Halla a, b y c.' : 'El polinomio es idénticamente nulo. Halla a, b y c.', clave: `${p},${q},${r},${forma}`, vale: val, letras: ['x', 'a', 'b', 'c'], valores: () => [[1.3, 2, -3, 5], [-2.7, 1.5, 4, -1]],
        expresion: parte(ex, 3),
        pasos: [
          { pregunta: '¿Qué términos juntas primero?', opciones: [
            { texto: `Los de x²: ax² con ${n0(p)}x²`, marca: 'a', bien: true },
            { texto: 'Los que llevan letra: ax², bx y c', marca: 'l', porque: 'Tienen partes literales distintas: x², x y ninguna. No son semejantes.' },
            { texto: 'Los que llevan número', marca: 'n', porque: 'Uno va con x², otro con x y otro solo: no son semejantes.' }] },
          { pregunta: '¿Cómo queda agrupado?', opciones: [
            { ec: G(p, q, r), bien: true, vale: val },
            { ec: G(-p, q, r), vale: (x, a, b, c) => (a - p) * x * x + (b + q) * x + c + r, porque: `El término es ${n0(p)}x²: su signo entra en el paréntesis.` },
            { ec: G(q, p, r), vale: (x, a, b, c) => (a + q) * x * x + (b + p) * x + c + r, porque: `${n0(p)} acompaña a x², y ${n0(q)} acompaña a x. Están cambiados.` }],
          queda: { ec: G(p, q, r), vale: val } },
          { pregunta: '¿Cuánto valen los tres coeficientes?', opciones: [
            { texto: 'Los tres valen 0', bien: true },
            { texto: 'Los tres suman 0', porque: 'Eso solo asegura que valga 0 con x = 1, y tiene que valer 0 siempre.' },
            { texto: 'Depende de x', porque: 'a, b y c son números fijos: no cambian con x.' }] }],
        cierre: { texto: 'Cada coeficiente se iguala a 0: el de x², el de x y el término independiente.', ec: [`a = ${n0(-p)};   b = ${n0(-q)};   c = ${n0(-r)}`] } };
    } };

  const manda = { id: 'manda-el-mayor', nombre: 'Solo decide el término mayor',
    senal: 'Piden el grado o el coeficiente principal, y hay potencias de paréntesis multiplicadas.',
    regla: ['grado(', { sup: ['P', '3'] }, ' · Q) = 3 · grado(P) + grado(Q)'],
    generar(rng) {
      let a, n, d, k, h, c; do { a = rng.entero(2, 3); n = rng.entero(2, 4); d = rng.entero(1, 3); h = rng.entero(2, 5); k = rng.entero(2, 5); c = signo(rng) * rng.entero(1, 7); } while (d === n || (n * h === d * k) || h === k);
      const e = signo(rng) * rng.entero(1, 6), grado = rng.moneda(), D = n * h + d * k, C = a ** h, P = (s, z) => ({ sup: [s, String(z)] }), l = pot('x', n), g = pot('x', d);
      // Independiente: multiplica de verdad los polinomios.
      const por = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((x, i) => q.forEach((y, j) => { r[i + j] += x * y; })); return r; };
      const p1 = [c, 1, ...Array(n - 1).fill(0)]; p1[n] = a; if (n === 1) p1[1] = a; const p2 = [e, ...Array(d - 1).fill(0), 1];
      const todo = () => { let r = [1]; for (let i = 0; i < h; i++) r = por(r, p1); for (let i = 0; i < k; i++) r = por(r, p2); return r; };
      return { pide: grado ? 'Halla el grado del polinomio.' : 'Halla el coeficiente principal del polinomio.', clave: `${a},${n},${d},${h},${k},${c},${e},${grado}`,
        comprobar: () => { const r = todo(); return grado ? r.length - 1 === D : r[r.length - 1] === C; },
        expresion: [m('t', P(['(', m('g', `${a}${l}`), ` + x ${c < 0 ? '−' : '+'} `, m('i', String(abs(c))), ')'], h)), m('t', P(['(', m('g', g), ` ${e < 0 ? '−' : '+'} `, m('i', String(abs(e))), ')'], k))],
        pasos: [
          { pregunta: '¿Qué miras en cada paréntesis?', opciones: [
            { texto: 'El término de mayor exponente', marca: 'g', bien: true },
            { texto: 'El término independiente', marca: 'i', porque: 'De ahí sale el término independiente del producto, no lo que piden.' },
            { texto: 'Todo: hay que desarrollar el producto', marca: 't', porque: 'Los demás términos dan potencias menores: no cambian lo que piden.' }] },
          { pregunta: '¿Qué término manda en el producto?', opciones: [
            { ec: [P(`(${a}${l})`, h), ' · ', P(d === 1 ? 'x' : `(${g})`, k)], bien: true },
            { ec: [`${a}${l} · ${g}`], porque: `Los paréntesis están elevados a ${h} y a ${k}: sus términos también.` },
            { ec: [`${a}`, P(`(${l})`, h), ' · ', P(d === 1 ? 'x' : `(${g})`, k)], porque: `El exponente ${h} afecta a todo el término, también al ${a}.` }],
          queda: { ec: [P(`(${a}${l})`, h), ' · ', P(d === 1 ? 'x' : `(${g})`, k)] } },
          grado ? { pregunta: '¿Cómo sale el grado?', opciones: [
            { ec: [`(${n} · ${h}) + (${d} · ${k})`], bien: true },
            { ec: [`(${n} + ${h}) + (${d} + ${k})`], porque: 'Potencia de potencia: los exponentes se multiplican.' },
            { ec: [`(${n} · ${h}) · (${d} · ${k})`], porque: 'Al multiplicar potencias de x, los exponentes se suman.' }] }
            : { pregunta: '¿Cuál es el coeficiente principal?', opciones: [
              { ec: [P(String(a), h)], bien: true },
              { ec: [`${a} · ${h}`], porque: `El ${a} está elevado a ${h}: se multiplica por sí mismo ${h} veces.` },
              { ec: [String(a)], porque: `El ${a} está dentro del paréntesis elevado a ${h}.` }] }],
        cierre: { texto: grado ? 'Los demás términos nunca llegan a ese exponente.' : 'El segundo paréntesis tiene coeficiente principal 1 y no lo cambia.', ec: grado ? [`${n * h} + ${d * k} = ${D}`] : [P(String(a), h), ` = ${C}`] } };
    } };

  const homogeneo = { id: 'homogeneo', nombre: 'El término que dice el grado',
    senal: 'El polinomio es homogéneo, y uno de sus términos tiene todos los exponentes a la vista.',
    regla: ['Todos los términos tienen el mismo grado'],
    generar(rng) {
      const G = rng.entero(6, 11), a = rng.entero(2, G - 2), i = rng.entero(1, G - 2), j = rng.entero(2, G - 2), M = G - i, N = G - j, orden = rng.barajar([0, 1, 2]), pide = rng.moneda();
      if (i === a || j === a || M === N) return this.generar(rng);
      const [k1, k2, k3] = rng.barajar([2, 3, 4, 5, 6, 7]), y = n => pot('y', n), sup = (l, e) => ({ sup: [l, e] });
      const T = [m('v', `${k1}${pot('x', a)}${y(G - a)}`), m('m', String(k2), sup('x', 'm'), y(i)), m('n', String(k3), pot('x', j), sup('y', 'n'))];
      return { pide: `El polinomio es homogéneo. Halla ${pide ? 'm + n' : 'm · n'}.`, clave: `${G},${a},${i},${j},${orden}`, comprobar: () => [[a, G - a], [M, i], [j, N]].every(([p, q]) => p + q === G),
        expresion: orden.flatMap((o, z) => (z ? [z === 1 ? ' + ' : ' − ', T[o]] : [T[o]])),
        pasos: [
          { pregunta: '¿Qué término miras primero?', opciones: [
            { texto: 'El de exponentes sin letras', marca: 'v', bien: true },
            { texto: 'El que tiene m en un exponente', marca: 'm', porque: 'No conoces m: ese término todavía no te dice su grado.' },
            { texto: 'El del exponente n', marca: 'n', porque: 'No conoces n: ese término todavía no te dice su grado.' }] },
          { pregunta: '¿Qué grado tiene ese término?', opciones: [
            { ec: [`${a} + ${G - a} = ${G}`], bien: true },
            { ec: [`${k1} + ${a} + ${G - a} = ${G + k1}`], porque: `El coeficiente ${k1} no cuenta para el grado: solo los exponentes.` },
            { ec: [`${a} · ${G - a} = ${a * (G - a)}`], porque: 'El grado de un término suma los exponentes de sus letras.' }] },
          { pregunta: 'En el término con m, ¿qué igualas?', opciones: [
            { ec: [`m + ${i} = ${G}`], bien: true },
            { ec: [`m = ${G}`], porque: `Falta el exponente de y, que es ${i}: también suma en el grado.` },
            { ec: [`m · ${i} = ${G}`], porque: 'Para hallar el grado, los exponentes se suman.' }] }],
        cierre: { texto: 'Con n se hace lo mismo, y solo falta la cuenta que piden.', ec: [`m = ${M};   n = ${N};   ${pide ? 'm + n' : 'm · n'} = ${pide ? M + N : M * N}`] } };
    } };

  return { unidad: 'algebra.polinomios', familias: [enUno, argumento, fabricar, anular, nulo, manda, homogeneo] };
});
