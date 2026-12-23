/* «Ver el camino» de algebra.exponentes-y-productos-notables (docs/ver-el-camino.md). Contenido propio. */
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
  const mcd = (a, b) => (b ? mcd(b, a % b) : abs(a));
  const signo = rng => (rng.moneda() ? 1 : -1);

  const eleva = (b, ...n) => ({ sup: [b, ...n.map(String)] }), nk = (k, l = 'n') => (k ? `${l} + ${k}` : l), sobre = (a, b) => ({ frac: [[a].flat(), [b].flat()] });
  const reduce = (a, b) => { const d = mcd(a, b); return b === d ? [`${a / d}`] : [sobre(`${a / d}`, `${b / d}`)]; };

  const comun = { id: 'potencia-que-se-repite', nombre: 'La potencia que está en todos',
    senal: 'Se suman o restan potencias de la misma base, y todas llevan la misma letra en el exponente.',
    regla: [{ sup: ['a', 'n + k'] }, ' = ', { sup: ['a', 'n'] }, ' · ', { sup: ['a', 'k'] }],
    generar(rng) {
      const b = rng.elegir([2, 2, 3, 3, 5]), T = b === 2 ? 4 : b === 3 ? 3 : 2, p = rng.entero(2, T), q = rng.entero(1, p - 1), w = signo(rng), S = w > 0 ? '+' : '−', B = String(b), abajo = rng.moneda(), l = rng.elegir(['n', 'x']);
      const r = abajo ? rng.entero(1, T) : 0, den = abajo ? b ** r + w * -1 : 1, D = abajo ? [eleva(B, nk(r, l)), ` ${w > 0 ? '−' : '+'} `, eleva(B, l)] : [eleva(B, l)], u = b ** p, v = b ** q, V = (u + w * v) / den, val = () => V;
      const F = (x, y, z) => [sobre([eleva(B, l), ` · (${x} ${S} ${y})`], z ? [eleva(B, l), ` · (${z} ${w > 0 ? '−' : '+'} 1)`] : [eleva(B, l)])], ok = F(u, v, abajo && b ** r);
      return { pide: 'Simplifica.', clave: `${[b, p, q, w, r, abajo, l]}`, vale: val, valores: () => [[1], [2], [3]], letras: [l], expresion: [sobre([eleva(B, nk(p, l)), ` ${S} `, eleva(B, nk(q, l))], D)],
        pasos: [
          { pregunta: '¿Qué potencia está en todos los términos?', opciones: [
            { ec: [eleva(B, l)], bien: true },
            { ec: [eleva(B, nk(p, l))], porque: `Es la mayor. No está contenida en ${b} a la ${nk(q, l)}, que es menor.` },
            { ec: [eleva(B, String(p + q))], porque: `Los exponentes se suman cuando las potencias se multiplican. Aquí hay ${w > 0 ? 'una suma' : 'una resta'}.` }] },
          { pregunta: 'Al sacarla como factor, ¿qué queda?', opciones: [
            { ec: ok, bien: true, vale: val },
            { ec: F(p, q, abajo && r), vale: () => (p + w * q) / (abajo ? r - w : 1), porque: `El ${p} es un exponente: lo que queda es ${b} elevado a ${p}, o sea ${u}.` },
            { ec: F(b * p, b * q, abajo && b * r), vale: () => (b * p + w * b * q) / (abajo ? b * r - w : 1), porque: `${b} elevado a ${p} es ${Array(p).fill(b).join(' · ')}, no ${b} · ${p}.` }].filter((o, i, L) => !i || (o.vale() !== V && isFinite(o.vale()) && L.findIndex(z => JSON.stringify(z.ec) === JSON.stringify(o.ec)) === i)).concat(
              [{ ec: F(u, 1, abajo && b ** r), vale: () => (u + w) / den, porque: `El segundo término también deja algo: ${b} elevado a ${q}, que es ${v}.` },
              { ec: [sobre([eleva(B, l), ` · (${u} ${w > 0 ? '−' : '+'} ${v})`], abajo ? [eleva(B, l), ` · (${b ** r} ${w > 0 ? '−' : '+'} 1)`] : [eleva(B, l)])], vale: () => (u - w * v) / den, porque: `El signo entre los dos términos no cambia al sacar el factor: sigue siendo ${S}.` }]).slice(0, 3),
          queda: { ec: ok, vale: val } }],
        cierre: { texto: 'La potencia con letra se cancela, y el resultado ya no depende de ella.', ec: ['Resultado = ', ...reduce(u + w * v, den)] } };
    } };

  const base = { id: 'llevar-a-una-base', nombre: 'Todas son potencias de un número',
    senal: 'Las bases son distintas, pero todas son potencias de un mismo número.',
    regla: ['8 = ', { sup: ['2', '3'] }, ',   así que ', { sup: ['8', 'n'] }, ' = ', { sup: ['2', '3n'] }],
    generar(rng) {
      const b = rng.elegir([2, 2, 3, 5]), T = b === 2 ? 4 : 3; let p, q, k, r; do { p = rng.entero(2, T); q = rng.entero(2, T); k = rng.entero(1, 2); r = rng.entero(0, 3); } while (p === q || ![1, 2, 3].includes(q * k - r));
      const B = String(b), P = String(b ** p), Q = String(b ** q), s = p + q, e = q * k - r, l = rng.elegir(['n', 'x']), V = b ** e, val = () => V, G = (x, y, z) => [sobre([eleva(B, x), ' · ', eleva(B, y)], [eleva(B, z)])], ab = nk(r, `${s}${l}`), ok = G(`${p}${l}`, `${q}${l} + ${q * k}`, ab);
      return { pide: 'Simplifica.', clave: `${[b, p, q, k, r, l]}`, vale: val, valores: () => [[1], [2], [0.5]], letras: [l], expresion: [sobre([eleva(P, l), ' · ', eleva(Q, nk(k, l))], [eleva(B, ab)])],
        pasos: [
          { pregunta: '¿A qué base llevas todo?', opciones: [
            { ec: [B], bien: true },
            { ec: [String(b ** Math.min(p, q))], porque: `${b ** Math.max(p, q)} no sale directo de ${b ** Math.min(p, q)}, y abajo ya hay un ${b}.` },
            { ec: [String(b ** p * b ** q)], porque: 'Las bases se multiplican solo si los exponentes son iguales. Aquí no lo son.' }] },
          { pregunta: `Con base ${b}, ¿cómo queda?`, opciones: [
            { ec: ok, bien: true, vale: val },
            { ec: G(`${p}${l}`, `${q}${l} + ${k}`, ab), vale: () => b ** (k - r), porque: `El ${q} multiplica a todo el exponente: también al ${k}.` },
            { ec: G(nk(p, l), nk(q + k, l), ab), vale: x => b ** (2 * x + p + q + k - s * x - r), porque: 'En potencia de potencia, los exponentes se multiplican, no se suman.' }],
          queda: { ec: ok, vale: val } },
          { pregunta: 'Junta los exponentes. ¿Qué sale?', opciones: [
            { ec: [eleva(B, e)], bien: true, vale: val },
            { ec: [eleva(B, q * k + r || '1')], vale: () => b ** (q * k + r), porque: `Al dividir, los exponentes se restan: ${q * k} − ${r}.` },
            { ec: [eleva(B, `${2 * s}${l} + ${e}`)], vale: x => b ** (2 * s * x + e), porque: `Los ${s}${l} de arriba y los de abajo se cancelan, porque en la división se restan.` }].map((o, i) => (r === 0 && i === 1 ? { ec: ['1'], vale: () => 1, porque: `Se cancelan los ${s}${l}, pero arriba todavía queda ${b} elevado a ${e}.` } : o)),
          queda: { ec: [eleva(B, e)], vale: val } }],
        cierre: e === 1 ? { texto: 'Con una sola base, multiplicar y dividir es sumar y restar exponentes.' } : { texto: 'Con una sola base, multiplicar y dividir es sumar y restar exponentes.', ec: [`Resultado = ${V}`] } };
    } };

  const infinita = { id: 'raiz-que-no-termina', nombre: 'La raíz que se repite sin fin',
    senal: 'Los puntos suspensivos dicen que la misma raíz se repite adentro para siempre.',
    regla: ['Llama x a todo: adentro vuelve a salir x'],
    generar(rng) {
      const tipo = rng.elegir(['+', '+', '−', '·']), k = rng.entero(2, 7), c = tipo === '·' && rng.moneda() ? 3 : 2, a = tipo === '·' ? (c === 3 ? k * k : k) : k * (k + 1), V = tipo === '+' ? k + 1 : k, op = tipo === '·' ? ' · ' : ` ${tipo} `;
      const R = (...z) => (c === 3 ? { raiz: z, indice: ['3'] } : { raiz: z }), num = String(a), it = x => (tipo === '+' ? a + x : tipo === '−' ? a - x : a * x) ** (1 / c), pote = c === 3 ? 'x³' : 'x²', junto = tipo === '·' ? `${a}x` : `${a} ${tipo} x`;
      return { pide: 'Halla el valor de la expresión.', clave: `${tipo}${c}-${k}`, noSeLee: 'la raíz no termina',
        comprobar: () => { let x = 1; for (let i = 0; i < 400; i++) x = it(x); return abs(x - V) < 1e-6; },
        expresion: [m('a', R(m('b', num), op, m('c', R(num, op, R(`${num}${op}…`)))))],
        pasos: [
          { pregunta: 'Llama x a toda la expresión. ¿Qué parte de adentro también vale x?', opciones: [
            { texto: 'La segunda raíz, con todo lo que lleva adentro', marca: 'c', bien: true },
            { texto: `Cada ${a}, porque es el número que se repite`, marca: 'b', porque: `${a} es un número conocido. x es la raíz completa, que no termina.` },
            { texto: 'Ninguna: x es solo la expresión completa de afuera', marca: 'a', porque: 'Tapa la primera raíz y mira lo que queda: es la misma expresión, que tampoco termina.' }] },
          { pregunta: '¿Qué ecuación sale?', opciones: [
            { ec: ['x = ', R(junto)], bien: true },
            { ec: [`x = ${junto}`], porque: 'Falta la raíz de afuera: x es la raíz de todo eso.' },
            tipo === '·' ? { ec: ['x = ', R(`${a} + x`)], porque: `Entre ${a} y la raíz hay un producto, no una suma.` } : { ec: ['x = ', R(`${num}${op}${num}`)], porque: `Después del primer ${a} viene otra raíz completa, no solo otro ${a}.` }] },
          { pregunta: `Eleva: ${pote} = ${junto}. ¿Cuánto vale x?`, opciones: [
            { ec: [`x = ${V}`], bien: true },
            tipo === '·' ? { ec: ['x = 0'], porque: `Ese número cumple la ecuación, pero ninguna raíz de ${a} por algo positivo da 0.` } : { ec: [`x = −${tipo === '+' ? k : k + 1}`], porque: 'Cumple la ecuación elevada, pero una raíz cuadrada no es negativa.' },
            tipo === '·' ? { ec: [`x = ${c === 3 ? a : 2 * a}`], porque: c === 3 ? `Al dividir entre x queda x² = ${a}. Falta sacar la raíz.` : `Prueba: ${2 * a} al cuadrado no es ${a} · ${2 * a}.` } : { ec: [`x = ${tipo === '+' ? k + 2 : k + 1}`], porque: tipo === '+' ? `Prueba: ${k + 2} al cuadrado es ${(k + 2) ** 2}, y ${a} + ${k + 2} es ${a + k + 2}.` : `Prueba: ${k + 1} al cuadrado es ${(k + 1) ** 2}, y ${a} − ${k + 1} es ${a - k - 1}.` }] }],
        cierre: { texto: 'Como la raíz no termina, al tapar la primera queda la misma expresión: por eso adentro vuelve a estar x. Así, algo sin fin se vuelve una ecuación corta, y su solución positiva es el valor.', ec: tipo === '·' ? (c === 3 ? [`x(x² − ${a}) = 0;   x = ${V}`] : [`x(x − ${a}) = 0;   x = ${V}`]) : [`(x − ${V})(x + ${tipo === '+' ? k : k + 1}) = 0;   x = ${V}`] } };
    } };

  const anidada = { id: 'raiz-dentro-de-raiz', nombre: 'Raíces dentro de raíces',
    senal: 'Hay una raíz dentro de otra, y adentro todo es potencia de la misma letra.',
    regla: ['La raíz n-ésima es elevar a 1/n'],
    generar(rng) {
      let n, k, a, e; do { n = rng.entero(2, 4); k = rng.entero(2, 4); a = rng.entero(1, 3); e = rng.entero(1, 3); } while (mcd(e, k) > 1 || e >= k || n * k > 12 || (a * k + e) * (n - 1) === n * k);
      const l = rng.elegir(['x', 'a', 'm']), R = (i, z) => (i === 2 ? { raiz: z } : { raiz: z, indice: [String(i)] }), N = a * k + e, d = mcd(N, n * k), fr = (p, q) => { const g = mcd(p, q); return q === g ? `${p / g}` : `${p / g}/${q / g}`; }, val = x => x ** (N / (n * k)), dentro = fr(N, k);
      const L = p => (p === '1' ? [l] : [eleva(l, p)]), malA = fr(a * e, k), junta = p => [R(n, L(p))], mal3 = [[fr(N + k * n, k), N / k + n, `La raíz de afuera divide el exponente entre ${n}; no le suma ${n}.`], [fr(N * n, k), N * n / k, `Sacar raíz divide el exponente entre ${n}. Multiplicarlo es elevar.`]];
      const tec = { 2: 'cuadrada', 3: 'cúbica', 4: 'cuarta' };
      return { pide: `Escribe como una sola potencia de ${l}, con ${l} > 0.`, clave: `${[n, k, a, e, l]}`, vale: val, valores: () => [[1.3], [2.7], [4.1]], letras: [l], expresion: [R(n, [pot(l, a), ' · ', R(k, [pot(l, e)])])],
        pasos: [
          { pregunta: '¿Qué exponente representa la raíz de adentro?', opciones: [
            { ec: [`${e}/${k}`], bien: true },
            e === 1 ? { ec: [`−1/${k}`], porque: 'El signo menos en un exponente voltea el número. Una raíz no hace eso.' } : { ec: [`${k}/${e}`], porque: 'Al revés: el índice de la raíz va abajo y el exponente va arriba.' },
            { ec: [`${e * k}`], porque: `La raíz ${tec[k]} divide el exponente entre ${k}, no lo multiplica.` }] },
          { pregunta: 'Junta lo que está dentro de la raíz grande.', opciones: [
            { ec: junta(dentro), bien: true, vale: val },
            { ec: junta(malA), vale: x => x ** (a * e / k / n), porque: 'En un producto de la misma base, los exponentes se suman, no se multiplican.' },
            { ec: junta(fr(a + e, k)), vale: x => x ** ((a + e) / k / n), porque: `${a} es ${a * k}/${k}. Para sumar hace falta el mismo denominador.` }].filter((o, i) => i !== 1 || ![dentro, fr(a + e, k)].includes(malA)).concat([{ ec: junta(fr(a + k * 1 + e, 1)), vale: x => x ** ((a + k + e) / n), porque: `La raíz de adentro vale ${e}/${k} en el exponente, no ${k} más ${e}.` }]).slice(0, 3),
          queda: { ec: junta(dentro), vale: val } },
          { pregunta: 'Aplica la raíz grande. ¿Qué queda?', opciones: [
            { ec: L(fr(N, n * k)), bien: true, vale: val }, ...mal3.map(([p, w, porque]) => ({ ec: L(p), vale: x => x ** w, porque }))],
          queda: { ec: L(fr(N, n * k)), vale: val } }],
        cierre: { texto: 'De adentro hacia afuera, cada raíz se vuelve un exponente y solo quedan cuentas con fracciones.' } };
    } };

  const volteada = { id: 'exponente-negativo-y-fraccion', nombre: 'El exponente que hace tres cosas',
    senal: 'Una fracción de potencias exactas tiene un exponente negativo y fraccionario.',
    regla: ['El − voltea;   abajo, raíz;   arriba, potencia'],
    generar(rng) {
      let d, e, p, q; do { d = rng.entero(2, 4); e = rng.entero(2, 3); p = rng.entero(1, d === 2 ? 9 : d === 3 ? 5 : 3); q = rng.entero(1, d === 2 ? 9 : d === 3 ? 5 : 3); } while (p === q || mcd(p, q) > 1 || mcd(e, d) > 1 || Math.max(p, q) ** e > 400);
      const P = p ** d, Q = q ** d, V = (q / p) ** e, val = () => V, U = (a, b) => (b === 1 ? [`${a}`] : ['(', sobre(`${a}`, `${b}`), ')']), H = (a, b, x) => [{ sup: [U(a, b), x] }], ex = `${e}/${d}`, tec = { 2: 'cuadrada', 3: 'cúbica', 4: 'cuarta' }[d];
      const res = H(q, p, String(e)), malo = (a, b, x, porque) => ({ ec: H(a, b, x), vale: () => (a / b) ** (x === ex ? e / d : -e / d), porque });
      const div = [Q * e, P * d], op3 = [{ ec: res, bien: true, vale: val }, { ec: [sobre(`${Q * e}`, `${P * d}`)], vale: () => div[0] / div[1], porque: `${ex} es un exponente: no se multiplica por la fracción.` }, { ec: H(q, p, String(d)), vale: () => (q / p) ** d, porque: `El ${d} de abajo ya se usó: es la raíz ${tec}. El exponente que queda es ${e}.` }];
      if (abs(div[0] / div[1] - V) < 1e-9) return this.generar(rng);
      return { pide: 'Calcula sin decimales.', clave: `${[d, e, p, q]}`, vale: val, valores: () => [[1]], expresion: H(P, Q, `−${ex}`),
        pasos: [
          { pregunta: '¿Qué hace el signo menos?', opciones: [
            { ec: H(Q, P, ex), bien: true, vale: val },
            { ec: ['−', ...H(P, Q, ex)], vale: () => -((p / q) ** e), porque: 'El exponente negativo no vuelve negativo al número: voltea la fracción.' },
            malo(Q, P, `−${ex}`, 'Al voltear la fracción, el exponente pasa a positivo. Aquí se quedó negativo.')],
          queda: { ec: H(Q, P, ex), vale: val } },
          { pregunta: `Ahora el ${ex}. ¿Qué queda?`, opciones: op3, queda: { ec: res, vale: val } }],
        cierre: { texto: `Primero se voltea, después sale la raíz ${tec} y al final se eleva. En ese orden, los números no crecen.`, ec: ['Resultado = ', ...reduce(q ** e, p ** e)] } };
    } };

  const inverso = { id: 'inverso-de-una-suma', nombre: 'El exponente −1 sobre una suma',
    senal: 'Un exponente −1 afecta a un paréntesis que tiene una suma o una resta.',
    regla: [{ sup: ['(a + b)', '−1'] }, ' = ', { frac: [['1'], ['a + b']] }],
    generar(rng) {
      let a, b, w; do { a = rng.entero(2, 6); b = rng.entero(2, 9); w = signo(rng); } while (a >= b);
      const S = w > 0 ? '+' : '−', num = b + w * a, V = a * b / num, val = () => V, U = z => ({ sup: [String(z), '−1'] }), ok = [{ sup: [['(', sobre('1', `${a}`), ` ${S} `, sobre('1', `${b}`), ')'], '−1'] }], uno = [{ sup: [['(', ...reduce(num, a * b), ')'], '−1'] }];
      return { pide: 'Calcula.', clave: `${a},${b},${w}`, vale: val, valores: () => [[1]], expresion: [{ sup: [['(', U(a), ` ${S} `, U(b), ')'], '−1'] }],
        pasos: [
          { pregunta: '¿Por dónde empiezas?', opciones: [
            { texto: 'Por la cuenta de adentro del paréntesis', bien: true },
            { texto: 'Por repartir el −1 de afuera a cada número', porque: `Un exponente no se reparte en una ${w > 0 ? 'suma' : 'resta'}. Saldría ${a} ${S} ${b}, que no vale lo mismo.` },
            { texto: 'Por cambiar los signos de adentro', porque: 'El exponente −1 voltea; no cambia el signo de los números.' }] },
          { pregunta: '¿Qué hay dentro del paréntesis?', opciones: [
            { ec: ok, bien: true, vale: val },
            { ec: [{ sup: [['(−', sobre('1', `${a}`), ` ${w > 0 ? '−' : '+'} `, sobre('1', `${b}`), ')'], '−1'] }], vale: () => 1 / (-1 / a - w / b), porque: `${a} elevado a −1 es 1/${a}, positivo. El exponente negativo voltea; no cambia el signo.` },
            { ec: [{ sup: [['(', sobre('1', `${a} ${S} ${b}`), ')'], '−1'] }], vale: () => a + w * b, porque: `Cada número se voltea por su lado: 1/${a} y 1/${b}.` }],
          queda: { ec: ok, vale: val } },
          { pregunta: `Haz la ${w > 0 ? 'suma' : 'resta'}. ¿Qué queda?`, opciones: [
            { ec: uno, bien: true, vale: val },
            w > 0 ? { ec: [{ sup: [['(', sobre('2', `${a + b}`), ')'], '−1'] }], vale: () => (a + b) / 2, porque: 'Los denominadores no se suman. Hace falta un denominador común.' }
              : { ec: [{ sup: [['(', ...reduce(1, b - a), ')'], '−1'] }], vale: () => b - a, porque: 'Los denominadores no se restan. Hace falta un denominador común.' },
            { ec: [{ sup: [['(', sobre('1', `${a * b}`), ')'], '−1'] }], vale: () => a * b, porque: `Con denominador ${a * b}, arriba quedan ${b} y ${a}, no 1.` }].filter((o, i) => !i || abs(o.vale() - V) > 1e-9).concat([{ ec: [{ sup: [['(', ...reduce(a * b, num), ')'], '−1'] }], vale: () => num / (a * b), porque: 'Esa fracción ya está volteada, y todavía lleva el exponente −1.' }]).slice(0, 3),
          queda: { ec: uno, vale: val } }],
        cierre: { texto: 'Falta voltear la fracción, y eso es lo que hace el −1 de afuera.', ec: ['Resultado = ', ...reduce(a * b, num)] } };
    } };

  const absoluto = { id: 'raiz-de-un-cuadrado', nombre: 'La raíz de un cuadrado perfecto',
    senal: 'Dentro de la raíz hay un trinomio cuadrado perfecto, y te dicen dónde está la letra.',
    regla: [{ raiz: [{ sup: ['a', '2'] }] }, ' = |a|,   que nunca es negativo'],
    generar(rng) {
      const h = rng.entero(1, 9), l = rng.elegir(['x', 'a', 'm']), menor = rng.entero(1, 4) > 1, c = rng.entero(0, 2), s = menor ? -1 : 1, X2 = pot(l, 2), cola = c === 0 ? '' : c === 1 ? ` + ${l}` : ` + 2${l}`, val = x => abs(x - h) + c * x;
      const sale = (u, v) => pol([u + c, v], l) || '0', bueno = menor ? `${h} − ${l}` : `${l} − ${h}`, malo = menor ? `${l} − ${h}` : `${h} − ${l}`, R = z => [{ raiz: [z] }, cola].flat().filter(z => z !== '');
      return { pide: `Simplifica, si ${l} ${menor ? '<' : '>'} ${h}.`, clave: `${h},${l},${menor},${c}`, vale: val, valores: () => (menor ? [[h - 1.5], [h - 4], [h - 12.3]] : [[h + 1.5], [h + 4], [h + 12.3]]), letras: [l], expresion: R(`${X2} − ${2 * h}${l} + ${h * h}`),
        pasos: [
          { pregunta: '¿Qué hay dentro de la raíz?', opciones: [
            { ec: [eleva(`(${l} − ${h})`, 2)], bien: true, vale: x => (x - h) ** 2 },
            { ec: [eleva(`(${l} + ${h})`, 2)], vale: x => (x + h) ** 2, porque: `El término del medio es −${2 * h}${l}, así que adentro va una resta.` },
            { ec: [`${X2} − ${h * h}`], vale: x => x * x - h * h, porque: `Falta el término del medio, −${2 * h}${l}. No es una diferencia de cuadrados.` }].map(({ vale, ...o }) => o),
          queda: { ec: R(eleva(`(${l} − ${h})`, 2)), vale: val } },
          { pregunta: '¿Cuánto vale esa raíz, siempre?', opciones: [
            { ec: [`|${l} − ${h}|`], bien: true },
            { ec: [`${l} − ${h}`], porque: menor ? `Solo si ${l} ≥ ${h}. Con ${l} = ${h - 1} daría −1, y una raíz cuadrada no es negativa.` : `Aquí coincide, porque ${l} > ${h}. Pero no siempre: con ${l} = ${h - 1} daría −1.` },
            { ec: [`|${l}| − ${h}`], porque: `Las barras encierran toda la resta, porque lo que está al cuadrado es ${l} − ${h}.` }] },
          { pregunta: `Con ${l} ${menor ? '<' : '>'} ${h}, ¿en qué se convierte?`, opciones: [
            { ec: [bueno], bien: true },
            { ec: [malo], porque: `Con ${l} = ${menor ? h - 1 : h + 1} daría −1. El valor absoluto da el positivo.` },
            { ec: [`${l} + ${h}`], porque: 'Quitar las barras puede voltear la resta, pero nunca la vuelve suma.' }],
          queda: { ec: [cola ? `(${bueno})${cola}` : bueno], vale: val } }],
        cierre: { texto: menor ? `Como ${l} es menor que ${h}, la resta que da positivo es ${bueno}.` : `Como ${l} es mayor que ${h}, la resta ya es positiva y se queda igual.`, ...(c ? { ec: [`Resultado = ${sale(s, -s * h)}`] } : {}) } };
    } };

  return { unidad: 'algebra.exponentes-y-productos-notables', familias: [comun, base, infinita, anidada, volteada, inverso, absoluto] };
});
