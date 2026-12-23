/* «Ver el camino» de trigonometria.funciones-trigonometricas (docs/ver-el-camino.md). Contenido propio. */
(function (root, fabrica) {
  const def = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const FN = { sen: Math.sin, cos: Math.cos };
  const otra = n => (n === 'sen' ? 'cos' : 'sen');
  const m = (marca, ...partes) => ({ marca, partes });
  const f = (n, a, e) => (e ? [{ sup: [n, String(e)] }, ` ${a}`] : [`${n} ${a}`]);
  const F = (n, d) => ({ frac: [n, d] });
  const sg = n => (n < 0 ? `−${-n}` : String(n));
  const mas = n => (n < 0 ? ` − ${-n}` : ` + ${n}`);                       // « + 3», « − 3»
  const kk = k => (k === 1 ? '' : k === -1 ? '−' : `${sg(k)} `);
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const q = (n, d) => { const g = mcd(n, d) || 1, s = n * d < 0 ? '−' : '', a = Math.abs(n) / g, b = Math.abs(d) / g; return b === 1 ? `${s}${a}` : `${s}${a}/${b}`; };
  const inter = (a, b) => `[${typeof a === 'number' ? sg(a) : a};\u00a0${typeof b === 'number' ? sg(b) : b}]`;
  // El rango de verdad, con un barrido de x: así se comprueba el resultado sin pasar por los pasos.
  const barre = (g, lo, hi) => { let a = Infinity, b = -Infinity; for (let i = 0; i <= 72000; i++) { const y = g(i * Math.PI / 6000); if (y < a) a = y; if (y > b) b = y; } return Math.abs(a - lo) < 1e-5 && Math.abs(b - hi) < 1e-5; };

  // ---------- 1. Una sola razón ----------
  const acotar = { id: 'encierra-la-razon', nombre: 'Encierra la razón entre −1 y 1',
    senal: 'Hay una sola razón, seno o coseno, y x puede ser cualquier número real.',
    regla: ['−1 ≤ sen (lo que sea) ≤ 1'],
    generar(rng) {
      const n = rng.elegir(['sen', 'cos']), A = rng.elegir([-5, -4, -3, -2, 2, 3, 4, 5]), D = rng.elegir([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter(d => Math.abs(d) !== Math.abs(A))), B = rng.entero(2, 6), c = rng.elegir([1, 2, 3, 4]);
      const arg = `(${B}x + ${c})`, a = Math.abs(A), g = x => A * FN[n](B * x + c) + D;
      return { pide: '¿Entre qué valores está la expresión, con x real?', clave: `${n}${A}${D}${B}${c}`,
        expresion: [m('d', sg(D)), A < 0 ? ' − ' : ' + ', m('a', `${a} `), m('b', `${n} `, m('c', arg))],
        pasos: [
          { pregunta: '¿Qué parte tiene límites que ya conoces?', opciones: [
            { texto: `El ${n === 'sen' ? 'seno' : 'coseno'} completo: va de −1 a 1`, marca: 'b', bien: true },
            { texto: `El paréntesis: ${B}x + ${c} va de −1 a 1`, marca: 'c', porque: 'Lo de adentro no tiene límites, porque x es cualquier número. El límite es del resultado.' },
            { texto: `El número ${a}: es la altura máxima`, marca: 'a', porque: `${a} dice cuánto se estira la onda. Falta ver desde dónde se mide.` }] },
          { pregunta: `Multiplicas por ${sg(A)}. ¿Entre qué valores queda?`, opciones: [
            { texto: `Entre −${a} y ${a}`, bien: true },
            { texto: `Entre 0 y ${a}`, porque: `La razón también toma valores negativos: baja hasta −1.` },
            { texto: `Entre −${a * B} y ${a * B}`, porque: `El ${B} multiplica a x, dentro del paréntesis. Cambia el periodo, no la altura.` }] },
          { pregunta: `¿Qué efecto tiene ${sg(D)}?`, opciones: [
            { texto: `${D < 0 ? 'Baja' : 'Sube'} los dos extremos ${Math.abs(D)}`, bien: true },
            { texto: `${D < 0 ? 'Baja' : 'Sube'} solo el extremo de arriba`, porque: 'Toda la onda se mueve junta, también su parte más baja.' },
            { texto: 'No cambia nada, porque no tiene x', porque: 'Es la línea media: la onda sube y baja alrededor de ese número.' }] }],
        cierre: { texto: A < 0 ? 'El signo menos voltea la onda, pero los extremos son los mismos.' : 'Los extremos son la línea media menos la amplitud y la línea media más la amplitud.', ec: [`${sg(D)} − ${a} = ${sg(D - a)}  y  ${sg(D)} + ${a} = ${sg(D + a)}  ⇒  ${inter(D - a, D + a)}`] },
        comprobar: () => barre(g, D - a, D + a) };
    } };

  // ---------- 2. Completar el cuadrado ----------
  const cuadrado = { id: 'completa-el-cuadrado', nombre: 'Completa el cuadrado',
    senal: 'La misma razón aparece dos veces: al cuadrado y sin cuadrado.',
    regla: ['u² + 2hu = (u + h)² − h²'],
    generar(rng) {
      const n = rng.elegir(['sen', 'cos']), dentro = rng.moneda(), s = rng.elegir([-1, 1]), h = dentro ? s : s * rng.elegir([2, 3]), c = rng.elegir([-3, -2, 2, 3, 4, 6, 7].filter(z => z !== h * h));
      const k = dentro ? 2 : 1, K = k * k, b = 2 * k * h, C = c - h * h, u = x => FN[n](x), g = x => K * u(x) ** 2 + b * u(x) + c;
      const lo = dentro ? 0 : (Math.abs(h) - 1) ** 2, hi = (k + Math.abs(h)) ** 2, base = [`(${kk(k)}`, ...f(n, 'x'), `${mas(h)})²`];
      const t1 = h - k, t2 = h + k;
      return { pide: '¿Entre qué valores está la expresión, con x real?', clave: `${n}${k}${h}${c}`, vale: g,
        expresion: [m('a', kk(K), f(n, 'x', 2)), b < 0 ? ' − ' : ' + ', m('b', `${Math.abs(b)} `, f(n, 'x')), c < 0 ? ' − ' : ' + ', m('c', String(Math.abs(c)))],
        pasos: [
          { pregunta: '¿Por qué no sirve acotar cada término y sumar?', opciones: [
            { texto: `Los dos términos usan el mismo ${n} x`, marca: 'b', bien: true },
            { texto: 'El cuadrado no tiene un valor máximo', marca: 'a', porque: `${n}² x sí tiene tope: va de 0 a 1.` },
            { texto: `El número ${sg(c)} cambia cuando x cambia`, marca: 'c', porque: 'Ese número está fijo. Lo que cambia es la razón.' }] },
          { pregunta: '¿Qué cuadrado absorbe los dos términos con la razón?', opciones: [
            { ec: [...base, mas(C)], bien: true, vale: g },
            { ec: [...base, mas(c)], vale: x => (k * u(x) + h) ** 2 + c, porque: `Al desarrollar el cuadrado aparece un ${h * h} de más, y hay que restarlo.` },
            { ec: [`(${kk(k)}`, ...f(n, 'x'), `${mas(2 * h)})²`, mas(c - 4 * h * h)], vale: x => (k * u(x) + 2 * h) ** 2 + c - 4 * h * h, porque: `El término del medio es el doble del producto. Con ${Math.abs(2 * h)} saldría ${Math.abs(4 * k * h)} ${n} x.` }],
          queda: { ec: [...base, mas(C)], vale: g } },
          { pregunta: `El paréntesis va de ${sg(t1)} a ${sg(t2)}. ¿Y su cuadrado?`, opciones: [
            { texto: `De ${lo} a ${hi}`, bien: true },
            dentro ? { texto: `De ${Math.min(t1 * t1, t2 * t2)} a ${hi}`, porque: `Entre ${sg(t1)} y ${sg(t2)} el paréntesis pasa por 0, y ahí el cuadrado vale 0.` }
              : { texto: `De 0 a ${hi}`, porque: `El paréntesis nunca llega a 0: va de ${sg(t1)} a ${sg(t2)}.` },
            { texto: `De ${sg(-hi)} a ${hi}`, porque: 'Un cuadrado nunca es negativo.' }] }],
        cierre: { texto: `A los dos extremos del cuadrado se les ${C < 0 ? 'resta' : 'suma'} ${Math.abs(C)}.`, ec: [`${lo}${mas(C)} = ${sg(lo + C)}  y  ${hi}${mas(C)} = ${sg(hi + C)}  ⇒  ${inter(lo + C, hi + C)}`] },
        comprobar: () => barre(g, lo + C, hi + C) };
    } };

  // ---------- 3. Una sola razón ----------
  const unica = { id: 'deja-una-sola-razon', nombre: 'Déjalo en una sola razón',
    senal: 'Una razón está al cuadrado y la otra no.',
    regla: [{ sup: ['sen', '2'] }, ' x = 1 − ', { sup: ['cos', '2'] }, ' x'],
    generar(rng) {
      const p = rng.elegir(['sen', 'cos']), r = otra(p), h = rng.elegir([-3, -2, 2, 3]), c = rng.elegir([-4, -3, -2, 2, 3, 4, 5]);
      const P = x => FN[p](x), U = x => FN[r](x), g = x => P(x) ** 2 + 2 * h * U(x) + c, C = c + 1 + h * h, H = Math.abs(h), lo = C - (H + 1) ** 2, hi = C - (H - 1) ** 2;
      const lin = [h < 0 ? ' − ' : ' + ', `${2 * H} `, ...f(r, 'x')];
      return { pide: '¿Entre qué valores está la expresión, con x real?', clave: `${p}${h}${c}`, vale: g,
        expresion: [m('a', f(p, 'x', 2)), h < 0 ? ' − ' : ' + ', m('b', `${2 * H} `, f(r, 'x')), c < 0 ? ' − ' : ' + ', String(Math.abs(c))],
        pasos: [
          { pregunta: '¿Qué término cambias?', opciones: [
            { texto: `${p}² x, porque el cuadrado se cambia sin raíces`, marca: 'a', bien: true },
            { texto: `${2 * H} ${r} x, para que todo quede con ${p} x`, marca: 'b', porque: `Para pasar ${r} x a ${p} x hace falta una raíz con doble signo.` },
            { texto: 'Ninguno: acotas cada uno por su lado y sumas', marca: 'b', porque: `${p}² x y ${r} x no llegan a sus extremos con el mismo x.` }] },
          { pregunta: '¿Qué queda?', opciones: [
            { ec: ['1 − ', ...f(r, 'x', 2), ...lin, mas(c)], bien: true, vale: g },
            { ec: ['1 + ', ...f(r, 'x', 2), ...lin, mas(c)], vale: x => 1 + U(x) ** 2 + 2 * h * U(x) + c, porque: 'Los dos cuadrados suman 1. Al despejar uno, el otro pasa restando.' },
            { ec: [...f(r, 'x', 2), ' − 1', ...lin, mas(c)], vale: x => U(x) ** 2 - 1 + 2 * h * U(x) + c, porque: `Está al revés: ${p}² x es 1 menos ${r}² x.` }],
          queda: { ec: ['1 − ', ...f(r, 'x', 2), ...lin, mas(c)], vale: g } },
          { pregunta: 'Ahora es una cuadrática. ¿Cómo la escribes?', opciones: [
            { ec: [`${sg(C)} − (`, ...f(r, 'x'), `${mas(-h)})²`], bien: true, vale: g },
            { ec: [`${sg(C)} − (`, ...f(r, 'x'), `${mas(h)})²`], vale: x => C - (U(x) + h) ** 2, porque: 'El menos de afuera cambia el signo del término del medio. Desarrolla y compara.' },
            { ec: [`${sg(c + 1)} − (`, ...f(r, 'x'), `${mas(-h)})²`], vale: x => c + 1 - (U(x) - h) ** 2, porque: `El cuadrado resta ${h * h} de más, y hay que devolverlo.` }],
          queda: { ec: [`${sg(C)} − (`, ...f(r, 'x'), `${mas(-h)})²`], vale: g } }],
        cierre: { texto: `El cuadrado va de ${(H - 1) ** 2} a ${(H + 1) ** 2} y está restando: con el más grande sale el valor más bajo.`, ec: [`${sg(C)} − ${(H + 1) ** 2} = ${sg(lo)}  y  ${sg(C)} − ${(H - 1) ** 2} = ${sg(hi)}  ⇒  ${inter(lo, hi)}`] },
        comprobar: () => barre(g, lo, hi) };
    } };

  // ---------- 4. La razón arriba y abajo ----------
  const fraccion = { id: 'separa-la-fraccion', nombre: 'Separa la fracción',
    senal: 'La misma razón está arriba y abajo de una fracción.',
    regla: [F('u + 5', 'u + 2'), ' = 1 + ', F('3', 'u + 2')],
    generar(rng) {
      const n = rng.elegir(['sen', 'cos']), p = rng.entero(1, 3), b = rng.entero(2, 4), r = rng.elegir([1, 2, 3, 4, 5, 6]), c = p * b + r, u = x => FN[n](x), g = x => (p * u(x) + c) / (u(x) + b);
      const den = [...f(n, 'x'), ` + ${b}`], lo = p + r / (b + 1), hi = p + r / (b - 1), Lo = q(p * (b + 1) + r, b + 1), Hi = q(p * (b - 1) + r, b - 1);
      return { pide: '¿Entre qué valores está la expresión, con x real?', clave: `${n}${p}${b}${r}`, vale: g,
        expresion: [F([m('a', kk(p), f(n, 'x'), ` + ${c}`)], [m('b', den)])],
        pasos: [
          { pregunta: '¿Qué haces primero?', opciones: [
            { texto: 'Separas la parte entera, para que la razón quede solo abajo', marca: 'b', bien: true },
            { texto: 'Divides el mayor valor de arriba entre el menor de abajo', marca: 'a', porque: `Arriba y abajo está el mismo ${n} x: no puede ser 1 arriba y −1 abajo.` },
            { texto: `Cancelas ${n} x, porque se repite arriba y abajo`, marca: 'a', porque: 'Solo se cancelan factores. Aquí la razón está sumando.' }] },
          { pregunta: '¿Cómo queda separada?', opciones: [
            { ec: [`${p} + `, F(String(r), den)], bien: true, vale: g },
            { ec: [`${p} + `, F(String(c), den)], vale: x => p + c / (u(x) + b), porque: `Al sacar ${p === 1 ? 'una vez' : `${p} veces`} el denominador, también se va ${p * b} del ${c}.` },
            { ec: [`${p} − `, F(String(r), den)], vale: x => p - r / (u(x) + b), porque: `Arriba sobran ${r}, no faltan: ${p} · ${b} es ${p * b}, menos que ${c}.` }],
          queda: { ec: [`${p} + `, F(String(r), den)], vale: g } },
          { pregunta: '¿Cuándo es más grande la expresión?', opciones: [
            { texto: `Cuando el denominador es ${b - 1}, el más chico`, bien: true },
            { texto: `Cuando el denominador es ${b + 1}, el más grande`, porque: 'Con el mismo numerador, dividir entre un número más grande da menos.' },
            { texto: `Cuando el denominador es ${b}, el del medio`, porque: `Con ${n} x = 0 sale un valor intermedio, no el mayor.` }] }],
        cierre: { texto: `El denominador va de ${b - 1} a ${b + 1}.`, ec: [`${p} + `, F(String(r), String(b + 1)), ` = ${Lo}  y  ${p} + `, F(String(r), String(b - 1)), ` = ${Hi}  ⇒  ${inter(Lo, Hi)}`] },
        comprobar: () => barre(g, lo, hi) };
    } };

  // ---------- 5. El periodo de un cuadrado ----------
  const T = (n, d) => { const g = mcd(n, d), a = n / g, b = d / g; return `${a === 1 ? '' : a}π${b === 1 ? '' : `/${b}`}`; };  // n·π/d
  const periodo = { id: 'quita-el-cuadrado', nombre: 'Quita el cuadrado',
    senal: 'Piden el periodo, y el seno o el coseno está al cuadrado.',
    regla: [{ sup: ['sen', '2'] }, ' x = ', F('1 − cos 2x', '2')],
    generar(rng) {
      const n = rng.elegir(['sen', 'cos']), B = rng.entero(2, 7), a = rng.elegir([4, 6, 8, 10]), d = rng.entero(1, 5), bx = `${B}x`, s = n === 'sen' ? -1 : 1, g = x => a * FN[n](B * x) ** 2 + d, h = a / 2;
      const fin = (sig, k) => [`${d} + ${h}(1 ${sig} cos ${k}x)`];
      return { pide: 'Halla el periodo de la función que da esta expresión.', clave: `${n}${B}${a}${d}`, vale: g,
        expresion: [`${d} + `, m('a', `${a} `), m('b', f(n, bx, 2))],
        pasos: [
          { pregunta: '¿Qué te impide leer el periodo directamente?', opciones: [
            { texto: 'El cuadrado', marca: 'b', bien: true },
            { texto: `El factor ${a}`, marca: 'a', porque: 'El factor cambia la altura de la onda, no cada cuánto se repite.' },
            { texto: `El número ${B}`, marca: 'b', porque: `Ese número sí sabes usarlo: el periodo de ${n} ${bx} es ${T(2, B)}. El problema es el exponente.` }] },
          { pregunta: '¿Por qué expresión sin cuadrado lo cambias?', opciones: [
            { ec: fin(s < 0 ? '−' : '+', 2 * B), bien: true, vale: g },
            { ec: fin(s < 0 ? '−' : '+', B), vale: x => d + h * (1 + s * Math.cos(B * x)), porque: 'Al quitar el cuadrado, el ángulo se duplica.' },
            { ec: fin(s < 0 ? '+' : '−', 2 * B), vale: x => d + h * (1 - s * Math.cos(2 * B * x)), porque: `Prueba con x = 0: ${n}² 0 vale ${n === 'sen' ? 0 : 1}, y así no sale.` }],
          queda: { ec: fin(s < 0 ? '−' : '+', 2 * B), vale: g } },
          { pregunta: '¿Cuál es el periodo?', opciones: [
            { ec: ['T = ', F('2π', String(2 * B)), ` = ${T(1, B)}`], bien: true },
            { ec: ['T = ', F('2π', String(B)), ...(T(2, B) === `2π/${B}` ? [] : [` = ${T(2, B)}`])], porque: `Ese es el periodo de ${n} ${bx}, sin el cuadrado. Ahora el ángulo es ${2 * B}x.` },
            { ec: [`T = 2π · ${2 * B} = ${4 * B}π`], porque: 'Un número grande junto a x aprieta la onda: se divide, no se multiplica.' }] }],
        cierre: { texto: 'Al elevar al cuadrado, la mitad negativa de la onda sube. Por eso se repite en la mitad del ancho.', ec: [`T = ${T(1, B)}`] },
        comprobar: () => { const t = Math.PI / B, es = w => [0.13, 0.4, 1.1, 2.3].every(x => Math.abs(g(x + w) - g(x)) < 1e-9); return es(t) && [2, 3, 4, 5].every(k => !es(t / k)); } };
    } };

  // ---------- 6. Dos ondas sumadas ----------
  const suma = { id: 'periodo-de-dos-ondas', nombre: 'Dos ondas que coinciden otra vez',
    senal: 'Piden el periodo de una suma de razones con ángulos distintos.',
    regla: ['periodo = mínimo común múltiplo de los dos periodos'],
    generar(rng) {
      let a, b, M; do { a = rng.entero(2, 9); b = rng.entero(2, 9); M = a * b / mcd(a, b); } while (a === b || M === a || M === b);
      const n1 = rng.elegir(['sen', 'cos']), n2 = rng.elegir(['sen', 'cos']), k = rng.entero(2, 5), g = x => k * FN[n1](x / a) + FN[n2](x / b), A = 2 * a, B = 2 * b;
      return { pide: 'Halla el periodo de la función que da esta expresión.', clave: `${n1}${a}${n2}${b}`,
        expresion: [m('a', `${k} ${n1} `, F('x', String(a))), ' + ', m('b', `${n2} `, F('x', String(b)))],
        pasos: [
          { pregunta: `¿Cada cuánto se repite ${n1} (x/${a})?`, opciones: [
            { texto: `Cada ${A}π`, marca: 'a', bien: true },
            { texto: `Cada ${T(2, a)}`, marca: 'a', porque: `Aquí x está dividida entre ${a}: la onda se estira y tarda más en repetirse.` },
            { texto: `Cada ${A * k}π`, marca: 'a', porque: `El ${k} de adelante cambia la altura de la onda, no su ancho.` }] },
          { pregunta: `La otra onda se repite cada ${B}π. ¿Cuándo se repite la suma?`, opciones: [
            { texto: 'Cuando las dos terminan una onda a la vez', bien: true },
            { texto: 'Cuando termina la onda más ancha de las dos', porque: `En ${Math.max(A, B)}π la otra onda no está al final de una repetición, y la suma no vale lo mismo.` },
            { texto: 'Cuando pasan los dos periodos, uno detrás del otro', porque: `En ${A + B}π ninguna de las dos está al final de una onda completa.` }] },
          { pregunta: `¿Cuál es el primer múltiplo común de ${A}π y ${B}π?`, opciones: [
            { texto: `${2 * M}π`, bien: true },
            { texto: `${4 * M}π`, porque: 'Ahí también coinciden, pero no es la primera vez.' },
            { texto: `${2 * mcd(a, b)}π`, porque: `Ese es un divisor de los dos. Se busca un múltiplo: ninguna onda termina antes de ${Math.min(A, B)}π.` }] }],
        cierre: { texto: `En ese ancho caben ${M / a} ondas completas de la primera y ${M / b} de la segunda.`, ec: [`T = ${2 * M}π`] },
        comprobar: () => { const es = w => [0.13, 0.9, 2.1, 5.3].every(x => Math.abs(g(x + w) - g(x)) < 1e-9), t = 2 * M * Math.PI; return es(t) && [2, 3, 5, 7].every(j => !es(t / j)) && !es(Math.max(A, B) * Math.PI) && !es((A + B) * Math.PI); } };
    } };

  return { unidad: 'trigonometria.funciones-trigonometricas', familias: [acotar, cuadrado, unica, fraccion, periodo, suma] };
});
