/* «Ver el camino» de algebra.division-de-polinomios (docs/ver-el-camino.md). Contenido propio. */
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

  // División de verdad, con los coeficientes de mayor a menor: comprueba los restos por un camino aparte.
  const divide = (D, d) => { const r = D.slice(), q = []; while (r.length >= d.length) { const c = r[0] / d[0]; q.push(c); d.forEach((x, i) => { r[i] -= c * x; }); r.shift(); } while (r.length > 1 && !r[0]) r.shift(); return { q, r: r.length ? r : [0] }; };
  const eleva = (b, n) => ({ sup: [b, String(n)] }), par0 = z => (z < 0 ? `(${n0(z)})` : String(z)), sg = k => (k < 0 ? '−' : '+');

  const resto = { id: 'solo-el-resto', nombre: 'Solo piden el resto',
    senal: 'Piden solo el resto, y el divisor es de primer grado.',
    regla: ['Resto de D(x) ÷ (x − a) = D(a)'],
    generar(rng) {
      const corto = rng.moneda();
      if (corto) { // Exponentes grandes entre x − 1 o x + 1
        const r = signo(rng), p = rng.entero(11, 30), [a, b, c, d] = [rng.entero(1, 5), signo(rng) * rng.entero(2, 6), signo(rng) * rng.entero(1, 5), signo(rng) * rng.entero(1, 9)]; let q = rng.entero(5, 10); if ((p + q) % 2 === 0) q--;
        const w = n => (r === -1 && n % 2 ? -1 : 1), f = (...s) => suma(...s.map(z => [z, ''])).join(''), V = a * w(p) + b * w(q) + c * r + d, val = x => a * x ** p + b * x ** q + c * x + d;
        const mal1 = r === 1 ? [`${a} · ${p} ${sg(b)} ${abs(b)} · ${q} ${sg(c)} ${abs(c)} ${sg(d)} ${abs(d)}`, a * p + b * q + c + d, '1 elevado a cualquier exponente da 1: no se multiplica por el exponente.'] : [f(a, b, c, d), a + b + c + d, '−1 elevado a un exponente impar da −1: esos términos cambian de signo.'];
        const mal2 = r === 1 ? [f(a, b, c), a + b + c, 'El término independiente no tiene x, pero también se suma.'] : [f(-a, -b, -c, d), -a - b - c + d, '−1 elevado a un exponente par da 1: ese término no cambia de signo.'];
        if ([mal1[1], mal2[1]].includes(V) || mal1[1] === mal2[1]) return this.generar(rng);
        return { pide: `Halla el resto de dividir esta expresión entre ${mas('x', -r)}.`, clave: `${r},${p},${q},${a},${b},${c},${d}`, vale: val, valores: () => [[r]], letras: ['x'],
          expresion: parte(suma([a, pot('x', p)], [b, pot('x', q)], [c, 'x'], [d, '']), 2),
          pasos: [
            { pregunta: '¿Qué número reemplazas en x?', opciones: [
              { texto: `x = ${n0(r)}`, bien: true },
              { texto: `x = ${n0(-r)}`, porque: `Con ese número, el divisor vale ${n0(-2 * r)}. Buscas el que lo hace valer 0.` },
              { texto: 'x = 0', porque: 'Con x = 0 sale el término independiente, no el resto de esta división.' }] },
            { pregunta: 'Al reemplazar, ¿qué queda?', opciones: [
              { ec: [f(a * w(p), b * w(q), c * r, d)], bien: true, vale: () => V }, ...[mal1, mal2].map(([e, v, porque]) => ({ ec: [e], vale: () => v, porque }))],
            queda: { ec: [f(a * w(p), b * w(q), c * r, d)], vale: val } }],
          cierre: { texto: 'No hizo falta dividir: el divisor vale 0 en ese número y solo sobrevive el resto.', ec: [`Resto = ${n0(V)}`] } };
      }
      // Un paréntesis elevado, que en el número del divisor vale 1, −1 o 2
      let r, u, n, k, e; do { r = signo(rng) * rng.entero(2, 5); u = rng.elegir([1, -1, 2]); n = u === 2 ? rng.entero(3, 5) : rng.entero(9, 20); k = signo(rng) * rng.entero(2, 5); e = signo(rng) * rng.entero(1, 9); } while (r === u);
      const h = u - r, val = x => (x + h) ** n + k * x + e, V = val(r), arma = (b, z) => [eleva(b, n), ` ${sg(k)} ${abs(k)} · ${par0(z)} ${sg(e)} ${abs(e)}`];
      if (val(r) === u * n + k * r + e || !h) return this.generar(rng);
      return { pide: `Halla el resto de dividir esta expresión entre ${mas('x', -r)}.`, clave: `${r},${u},${n},${k},${e}`, vale: val, valores: () => [[r]], letras: ['x'],
        expresion: [eleva(bin('x', h), n), ` ${sg(k)} ${abs(k)}x ${sg(e)} ${abs(e)}`],
        pasos: [
          { pregunta: '¿Qué número reemplazas en x?', opciones: [
            { texto: `x = ${n0(r)}`, bien: true },
            { texto: `x = ${n0(-r)}`, porque: `Con ese número, el divisor vale ${n0(-2 * r)}. Buscas el que lo hace valer 0.` },
            { texto: `x = ${n0(-h)}`, porque: `Ese anula a ${bin('x', h)}, que está en el dividendo. Hay que anular el divisor.` }] },
          { pregunta: 'Al reemplazar, ¿qué queda?', opciones: [
            { ec: arma(par0(u), r), bien: true, vale: () => V },
            { ec: arma(par0(h - r), -r), vale: () => val(-r), porque: `Ahí se reemplazó ${n0(-r)}. El divisor vale 0 con ${n0(r)}.` },
            { ec: [`${par0(u)} · ${n} ${sg(k)} ${abs(k)} · ${par0(r)} ${sg(e)} ${abs(e)}`], vale: () => u * n + k * r + e, porque: `${n} es un exponente: ${n0(u)} se multiplica por sí mismo, no por ${n}.` }],
          queda: { ec: arma(par0(u), r), vale: val } }],
        cierre: { texto: 'No hizo falta desarrollar la potencia ni dividir.', ec: [`Resto = ${n0(V)}`] } };
    } };

  const potencia = { id: 'cambiar-la-potencia', nombre: 'Cambiar una potencia por un número',
    senal: 'Piden solo el resto, y el divisor tiene dos términos: una potencia de x y un número.',
    regla: ['Entre ', e2('x'), ' + 1:   ', e2('x'), ' vale −1'],
    generar(rng) {
      let n, v, q1, q2, s1, s2, a, b, c; do { n = rng.entero(2, 3); v = rng.elegir([1, -1, -1, 2, -2]); q1 = rng.entero(2, 4); q2 = rng.entero(1, q1 - 1); s1 = rng.entero(1, n - 1); s2 = rng.entero(0, n - 1); a = signo(rng) * rng.entero(2, 5); b = signo(rng) * rng.entero(2, 6); c = signo(rng) * rng.entero(1, 9); } while (s1 === s2 || (abs(v) === 2 && q1 > 3));
      const e1 = n * q1 + s1, D = Array(e1 + 1).fill(0), pon = (k, z) => { D[e1 - k] += z; }; pon(e1, 1); pon(n * q2 + s2, a); pon(1, b); pon(0, c);
      const X = pot('x', n), d = [1, ...Array(n - 1).fill(0), -v], R = w => { const r = Array(n).fill(0); r[n - 1 - s1] += w ** q1; r[n - 1 - s2] += a * w ** q2; r[n - 2] += b; r[n - 1] += c; return r; };
      const bueno = R(v), limpio = r => { const z = r.slice(); while (z.length > 1 && !z[0]) z.shift(); return z; }, T = r => pol(limpio(r)) || '0';
      const malas = [[R(-v), `Eso sale con ${X} = ${n0(-v)}. Aquí ${X} vale ${n0(v)}.`], [R(0), `${X} no se borra: se cambia por ${n0(v)} y sigue en la cuenta.`], [bueno.slice(-1), 'Los términos con x que quedan también son parte del resto.']].filter(([r], i, l) => T(r) !== T(bueno) && l.findIndex(z => T(z[0]) === T(r)) === i);
      if (malas.length < 2 || limpio(bueno).length < 2) return this.generar(rng);
      const trozo = (q, s) => [q === 1 ? X : eleva(`(${X})`, q), s ? ` · ${pot('x', s)}` : ''].filter(z => z !== ''), val = x => ev(D, x);
      return { pide: `Halla el resto de dividir esta expresión entre ${mas(X, -v)}.`, clave: `${n},${v},${q1},${q2},${s1},${s2},${a},${b},${c}`, vale: val, valores: UNA,
        comprobar: () => pol(divide(D, d).r) === T(bueno), expresion: suma([1, pot('x', e1), 'a'], [a, pot('x', n * q2 + s2)], [b, 'x'], [c, '']),
        pasos: [
          { pregunta: '¿Qué cambias para que el divisor valga 0?', opciones: [
            { ec: [`${X} por ${n0(v)}`], bien: true },
            { ec: [`${X} por ${n0(-v)}`], porque: `Así el divisor vale ${n0(-2 * v)}. Si ${mas(X, -v)} = 0, entonces ${X} = ${n0(v)}.` },
            { ec: [`x por ${n0(v)}`], porque: `El divisor no es de primer grado. Lo que se cambia es ${X}, y puede quedar x en el resto.` }] },
          { pregunta: `¿Cómo escribes ${pot('x', e1)} para que se vea ${X}?`, opciones: [
            { ec: trozo(q1, s1), bien: true },
            { ec: trozo(e1 - n, 0), porque: `Potencia de potencia: ahí los exponentes se multiplican, y ${n} · ${e1 - n} da ${n * (e1 - n)}.` },
            { ec: trozo(q1 + 1, s1), porque: `Cuenta los factores: ${n} · ${q1 + 1} + ${s1} da ${n * (q1 + 1) + s1}, no ${e1}.` }],
          queda: { ec: parte([...trozo(q1, s1), ` ${sg(a)} `, ...(q2 === 1 ? [String(abs(a)), ...trozo(1, s2)] : [`${abs(a)}`, ...trozo(q2, s2)]), ` ${sg(b)} `, `${abs(b)}x ${sg(c)} ${abs(c)}`], 2), vale: val } },
          { pregunta: `Con ${X} = ${n0(v)}, ¿cuál es el resto?`, opciones: [
            { ec: [T(bueno)], bien: true },
            ...rng.barajar(malas).slice(0, 2).map(([r, porque]) => ({ ec: [T(r)], porque }))] }],
        cierre: { texto: 'Lo que queda tiene grado menor que el divisor, así que es el resto.' } };
    } };

  const metodo = { id: 'que-metodo', nombre: 'Qué método pide el divisor',
    senal: 'El grado del divisor y lo que te piden dicen qué método conviene.',
    regla: ['Grado 1: Ruffini;   grado 2 o más: Horner'],
    generar(rng) {
      const tipo = rng.elegir(['R', 'K', 'H', 'H', 'T']), ent = (a, b) => signo(rng) * rng.entero(a, b); let d, q, r, D, z = 0;
      do { d = tipo === 'H' ? [1, ent(1, 3), ent(1, 3)] : tipo === 'K' ? [rng.entero(2, 3), ent(1, 5)] : [1, ent(2, 5)]; const g = tipo === 'H' ? 2 : 3 - (tipo === 'K'); q = Array.from({ length: g }, (_, i) => (i ? rng.entero(-4, 4) : rng.entero(1, 3))); r = tipo === 'H' ? [ent(1, 4), ent(1, 6)] : [ent(1, 9)];
        D = Array(d.length + g - 1).fill(0); d.forEach((x, i) => q.forEach((y, j) => { D[i + j] += x * y; })); r.forEach((x, i) => { D[D.length - r.length + i] += x; }); }
      while (++z < 900 && (D.filter(x => !x).length !== 1 || !D[D.length - 1] || D.some(x => abs(x) > 15) || mcd(d[0], d[1]) > 1 || !q[q.length - 1]));
      const [c, b] = d, raiz = c === 1 ? n0(-b) : `${b < 0 ? '' : '−'}${abs(b)}/${c}`, contra = c === 1 ? n0(b) : `${b < 0 ? '−' : ''}${abs(b)}/${c}`, L = l => l.map(n0).join(';  '), ops = [];
      const op = (k, texto, porque) => ops.push(k ? { texto, bien: true } : { texto, porque });
      op(tipo === 'R' || tipo === 'K', 'Ruffini', tipo === 'H' ? 'La tabla de Ruffini necesita un divisor de primer grado, y este es de segundo.' : 'Ruffini también sirve, pero calcula todo el cociente. Aquí basta con el resto.');
      op(tipo === 'H', 'Horner', tipo === 'T' ? 'Horner da cociente y resto. Aquí solo piden el resto, y hay un camino más corto.' : 'Horner también sirve, pero con un divisor de primer grado la tabla de Ruffini es más corta.');
      op(tipo === 'T', 'Teorema del resto', 'El teorema del resto no da el cociente, y aquí también lo piden.');
      const numero = { pregunta: '¿Con qué número trabajas?', opciones: [
        { texto: raiz, bien: true }, { texto: contra, porque: `Con ${contra}, el divisor vale ${n0(2 * b)}, no 0.` },
        { texto: c === 1 ? '0' : n0(-b), porque: c === 1 ? `Con x = 0, el divisor vale ${n0(b)}. Buscas el número que lo anula.` : `Con ${n0(-b)}, el divisor vale ${n0(c * -b + b)}, no 0. Falta dividir entre ${c}.` }] };
      const fila = { pregunta: '¿Qué coeficientes del dividendo escribes?', opciones: [
        { ec: [L(D)], bien: true },
        { ec: [L(D.filter(x => x))], porque: 'Falta una potencia de x: su lugar se llena con un 0.' },
        { ec: [L(D.map((x, i) => (i ? -x : x)))], porque: 'Los coeficientes del dividendo van con su propio signo.' }] };
      const pasos = [{ pregunta: '¿Qué método conviene?', opciones: ops }];
      if (tipo === 'H') pasos.push({ pregunta: '¿Qué números van en la columna del divisor?', opciones: [
        { ec: [L([1, -d[1], -d[2]])], bien: true },
        { ec: [L(d)], porque: 'En el esquema de Horner, el divisor cambia de signo, menos el primero.' },
        { ec: [L(d.map(x => -x))], porque: 'El primer coeficiente se queda como está. Solo cambian los demás.' }] }, fila);
      else { pasos.push(numero); if (tipo !== 'T') pasos.push(fila); }
      if (tipo === 'K') pasos.push({ pregunta: 'La tabla da un cociente. ¿Qué le haces?', opciones: [
        { texto: `Dividirlo entre ${c}`, bien: true }, { texto: 'Nada: ya es el cociente', porque: `La tabla dividió entre x ${sg(b)} ${abs(b)}/${c}. El divisor es ${c} veces eso.` },
        { texto: `Dividir entre ${c} también el resto`, porque: 'El resto sale tal cual. Solo se divide el cociente.' }] });
      return { pide: tipo === 'T' ? 'Halla solo el resto de la división.' : 'Halla el cociente y el resto.', clave: `${tipo}${D}/${d}`, noSeLee: 'las respuestas son métodos y filas de números',
        comprobar: () => { const x = divide(D, d); return x.q.every((y, i) => abs(y - q[i]) < 1e-9) && x.r.length === r.length && x.r.every((y, i) => abs(y - r[i]) < 1e-9); },
        expresion: [`(${pol(D)}) `, `÷ ${tipo === 'H' ? `(${pol(d)})` : bin(ter(c, 'x'), b)}`],
        pasos, cierre: tipo === 'T' ? { texto: 'Se reemplaza ese número en el dividendo, y lo que sale es el resto.', ec: [`Resto = ${n0(r[0])}`] } : { texto: 'Desde aquí, todo es seguir la tabla.', ec: ['q = ', pol(q), ';   r = ', pol(r)] } };
    } };

  const lugar = { id: 'termino-de-un-lugar', nombre: 'Un término del cociente notable',
    senal: 'Cada exponente del dividendo es el del divisor multiplicado por un mismo número.',
    regla: [{ sub: ['t', 'k'] }, ' = ', { sup: ['x', 'n − k'] }, ' · ', { sup: ['a', 'k − 1'] }],
    generar(rng) {
      let p, q, N; do { p = rng.entero(2, 5); q = rng.entero(1, 4); N = rng.entero(5, 10); } while (p === q || p * N > 40);
      const k = rng.entero(3, N - 1), s = signo(rng), dv = s, dd = s < 0 ? -1 : N % 2 ? 1 : -1, sgn = s > 0 && k % 2 === 0 ? -1 : 1, B = (l, e, n) => (e === 1 ? eleva(l, n) : eleva(`(${pot(l, e)})`, n)), P = (l, e, n) => (n === 0 ? [] : n === 1 ? [pot(l, e)] : [B(l, e, n)]);
      const fin = (w, u, v) => `${w < 0 ? '−' : ''}${pot('x', u)}${pot('y', v)}`, T = `${sg(sgn)}`, x = 1.3, y = 0.8;
      return { pide: `La división es exacta. Halla el término de lugar ${k} del cociente.`, clave: `${p},${q},${N},${k},${s}`,
        comprobar: () => { let S = 0; for (let j = 1; j <= N; j++) S += (s > 0 && j % 2 === 0 ? -1 : 1) * x ** (p * (N - j)) * y ** (q * (j - 1)); return abs(S - (x ** (p * N) + dd * y ** (q * N)) / (x ** p + dv * y ** q)) < 1e-6 * abs(S); },
        expresion: [{ frac: [[`${pot('x', p * N)} ${sg(dd)} ${pot('y', q * N)}`], [`${pot('x', p)} ${sg(dv)} ${pot('y', q)}`]] }],
        pasos: [
          { pregunta: '¿Cuántos términos tiene el cociente?', opciones: [
            { ec: [`${p * N} ÷ ${p} = ${N}`], bien: true },
            { ec: [`${p * N} − ${p} = ${p * N - p}`], porque: `Ese es el exponente de x en el primer término. Los exponentes bajan de ${p} en ${p}.` },
            { ec: [`${p * N} + ${q * N} = ${(p + q) * N}`], porque: `Basta una letra: ${pot('x', p * N)} es ${pot('x', p)} multiplicado ${N} veces.` }] },
          { pregunta: `En el lugar ${k}, ¿qué potencias se multiplican?`, opciones: [
            { ec: [...P('x', p, N - k), ' · ', ...P('y', q, k - 1)], bien: true },
            { ec: [...P('x', p, N - k + 1), ' · ', ...P('y', q, k - 1)], porque: `Los dos exponentes de afuera suman ${N - 1}, uno menos que el número de términos.` },
            { ec: [...(P('x', p, N - k - 1).length ? [...P('x', p, N - k - 1), ' · '] : []), ...P('y', q, k)], porque: `En el lugar 1 todavía no hay ${pot('y', q)}. En el lugar ${k} aparece ${k - 1} veces.` }] },
          { pregunta: '¿Qué signo lleva el término?', opciones: [
            { texto: sgn > 0 ? 'Más' : 'Menos', bien: true },
            { texto: sgn > 0 ? 'Menos' : 'Más', porque: s < 0 ? 'Con una resta en el divisor, todos los términos del cociente son positivos.' : `Con una suma en el divisor, los signos alternan: +, −, +… El lugar ${k} es ${k % 2 ? 'impar' : 'par'}.` },
            { texto: 'Depende del dividendo', porque: 'El signo lo decide el divisor: con resta, todos más; con suma, alternan.' }] }],
        cierre: { texto: `El exponente de x baja de ${p} en ${p}, y el de y sube de ${q} en ${q}.`, ec: [{ sub: ['t', String(k)] }, ` = ${fin(sgn, p * (N - k), q * (k - 1))}`] } };
    } };

  const fila = { id: 'suma-que-es-division', nombre: 'La suma que esconde una división',
    senal: 'Las potencias bajan siempre lo mismo hasta 1, con coeficientes 1 o signos alternados.',
    regla: [e2('x'), ' + x + 1 = ', { frac: [[{ sup: ['x', '3'] }, ' − 1'], ['x − 1']] }],
    generar(rng) {
      const p = rng.entero(1, 3), N = rng.entero(4, p === 1 ? 7 : 6), alt = rng.moneda(), l = rng.elegir(['x', 'a', 'm']), X = pot(l, p), w = alt ? 1 : -1, dd = alt && N % 2 ? 1 : -1, t = Array.from({ length: N }, (_, i) => [alt && i % 2 ? -1 : 1, pot(l, p * (N - 1 - i))]);
      const val = x => t.reduce((S, [c], i) => S + c * x ** (p * (N - 1 - i)), 0), F = (e, s) => ({ frac: [[`${pot(l, e)} ${sg(s)} 1`], [`${X} ${sg(w)} 1`]] }), f = (e, s) => x => (x ** e + s) / (x ** p + w), pr = pot(l, p * (N - 1));
      const exp = t.flatMap(([c, s], i) => [i ? (c < 0 ? ' − ' : ' + ') : '', s || '1']).filter(z => z !== '');
      return { pide: 'Escribe la suma como una sola división.', clave: `${p},${N},${alt},${l}`, vale: val, valores: () => [[1.3], [-2.7], [2.1]], expresion: N > 5 || (p > 2 && N > 4) ? parte(exp, 3) : exp,
        pasos: [
          { pregunta: '¿Cuál fue el divisor?', opciones: [
            { ec: [`${X} ${sg(w)} 1`], bien: true },
            { ec: [`${X} ${sg(-w)} 1`], porque: alt ? 'Con una resta en el divisor, todos los signos del cociente serían +.' : 'Con una suma en el divisor, los signos del cociente alternarían.' },
            p === 1 ? { ec: [`${pot(l, 2)} ${sg(w)} 1`], porque: 'Con ese divisor, los exponentes bajarían de 2 en 2. Aquí bajan de 1 en 1.' } : { ec: [`${l} ${sg(w)} 1`], porque: `Con ese divisor, los exponentes bajarían de 1 en 1. Aquí bajan de ${p} en ${p}.` }] },
          { pregunta: '¿Y cuál es la división completa?', opciones: [
            { ec: [F(p * N, dd)], bien: true, vale: f(p * N, dd) },
            { ec: [F(p * (N - 1), dd)], vale: f(p * (N - 1), dd), porque: `Al dividir se restan exponentes: para que salga ${pr}, arriba va ${pr} por ${X}.` },
            { ec: [F(p * N, -dd)], vale: f(p * N, -dd), porque: `Multiplica los términos sin letra: ${n0(t[N - 1][0])} por ${n0(w)} da ${n0(dd)}.` }],
          queda: { ec: [F(p * N, dd)], vale: val } }],
        cierre: { texto: p === 1 ? `Hay ${N} términos: ese es el exponente de arriba.` : `Hay ${N} términos, y ${p} · ${N} da el exponente de arriba.` } };
    } };

  const divisible = { id: 'divisible-entre-dos', nombre: 'Un divisor con dos raíces',
    senal: 'P(x) es divisible entre un trinomio, y faltan dos coeficientes.',
    regla: ['Divisible entre (x − a)(x − b):   P(a) = 0 y P(b) = 0'],
    generar(rng) {
      let r, s, t; do { r = signo(rng) * rng.entero(1, 3); s = signo(rng) * rng.entero(1, 4); t = signo(rng) * rng.entero(1, 5); } while (r === s || r === -s || !(r + s + t) || !(r * s + r * t + s * t) || abs(r) !== 1);
      const M = -(r + s + t), N = r * s + r * t + s * t, C = -r * s * t, d = [1, -(r + s), r * s], L = rng.moneda() ? ['m', 'n'] : ['a', 'b'], P = x => x ** 3 + M * x * x + N * x + C;
      const otro = [[-(r + s), r * s], [0, r * s]].find(o => ![[r, s], [-r, -s]].some(z => z.includes(o[0]) && z.includes(o[1])));
      const ecu = (k, w = 1) => { const q = k * k, c = k ** 3 + C; return `${suma([q, L[0]], [w * k, L[1]]).join('')} = ${n0(-c)}`; };
      return { pide: `El polinomio es divisible entre ${pol(d).replace(/ /g, '\u00a0')}. Halla ${L[0]} y ${L[1]}.`, clave: `${[r, s, t]}${L}`, noSeLee: 'lleva dos letras que se buscan', comprobar: () => divide([1, M, N, C], d).r.every(z => !z) && P(r) === 0 && P(s) === 0,
        expresion: [`x³ + ${L[0]}x² + ${L[1]}x ${sg(C)} ${abs(C)}`],
        pasos: [
          { pregunta: '¿Qué números anulan al divisor?', opciones: [
            { texto: `${n0(r)} y ${n0(s)}`, bien: true }, { texto: `${n0(-r)} y ${n0(-s)}`, porque: `El divisor es ${bin('x', -r)}${bin('x', -s)}. Con x = ${n0(-r)} no vale 0.` },
            { texto: `${n0(otro[0])} y ${n0(otro[1])}`, porque: 'Factoriza el divisor por aspa: cada factor se anula con un número.' }] },
          { pregunta: '¿Qué te dice que sea divisible?', opciones: [
            { ec: [`P(${n0(r)}) = 0  y  P(${n0(s)}) = 0`], bien: true }, { ec: [`P(${n0(r)}) = P(${n0(s)})`], porque: 'Que valgan lo mismo no basta: el resto tiene que ser 0.' },
            { ec: [`P(0) = ${n0(r)}  y  P(0) = ${n0(s)}`], porque: `P(0) es el término independiente, ${n0(C)}. Los números van en lugar de x.` }] },
          { pregunta: `De P(${n0(r)}) = 0, ¿qué ecuación sale?`, opciones: [
            { ec: [ecu(r)], bien: true }, { ec: [ecu(r, -1)], porque: `Con x = ${n0(r)}, el término ${L[1]}x vale ${r < 0 ? '−' : ''}${L[1]}.` },
            { ec: [`${suma([1, L[0]], [r, L[1]]).join('')} = ${n0(r ** 3 + C)}`].map(e => (e === ecu(r) ? `${suma([1, L[0]], [r, L[1]]).join('')} = ${n0(-C)}` : e)), porque: 'Al pasar los números al otro lado, cambian de signo. Revisa también el valor de x³.' }] }],
        cierre: { texto: `Con P(${n0(s)}) = 0 sale la segunda ecuación, y el sistema da las dos letras.`, ec: [`${L[0]} = ${n0(M)};   ${L[1]} = ${n0(N)}`] } };
    } };

  const dosRestos = { id: 'dos-restos-conocidos', nombre: 'De dos restos sale el tercero',
    senal: 'Dan los restos entre dos binomios y piden el resto entre su producto.',
    regla: ['Entre un divisor de grado 2, el resto es ax + b'],
    generar(rng) {
      let r, s, a, b; do { r = signo(rng) * rng.entero(1, 3); s = signo(rng) * rng.entero(1, 4); a = signo(rng) * rng.entero(1, 4); b = signo(rng) * rng.entero(1, 7); } while (r === s || r === -s || !(a * r + b) || !(a * s + b));
      const A = a * r + b, B = a * s + b, R = (u, v) => pol([u, v]), e = (k, V, w = 1) => `${suma([k, 'a'], [w, 'b']).join('')} = ${n0(V)}`;
      return { pide: `P(x) deja resto ${n0(A)} entre ${mas('x', -r)} y resto ${n0(B)} entre ${mas('x', -s)}. Halla el resto de esta división.`, clave: `${[r, s, a, b]}`, noSeLee: 'P(x) no se conoce',
        comprobar: () => { const q = [3, -1, 2], d = [1, -(r + s), r * s], D = [0, 0, 0, 0, 0]; d.forEach((x, i) => q.forEach((y, j) => { D[i + j] += x * y; })); D[3] += a; D[4] += b; return ev(D, r) === A && ev(D, s) === B && R(...divide(D, d).r) === R(a, b); },
        expresion: [`P(x) ÷ [${bin('x', -r)}${bin('x', -s)}]`],
        pasos: [
          { pregunta: '¿Qué forma tiene ese resto?', opciones: [
            { ec: ['ax + b'], bien: true }, { ec: ['a'], porque: 'Un número solo es seguro si el divisor es de primer grado. Este es de segundo.' }, { ec: ['ax² + bx + c'], porque: 'El resto tiene grado menor que el divisor: no puede llevar x².' }] },
          { pregunta: `Con x = ${n0(r)}, ¿qué ecuación sale?`, opciones: [
            { ec: [e(r, A)], bien: true }, { ec: [e(r, 0)], porque: `Lo que vale 0 es el divisor. P(${n0(r)}) es el resto que te dieron, ${n0(A)}.` },
            { ec: [e(-r, A)], porque: `El divisor ${mas('x', -r)} se anula con x = ${n0(r)}: ese número multiplica a a.` }] },
          { pregunta: `Con x = ${n0(s)} sale ${e(s, B)}. ¿Cuál es el resto?`, opciones: [
            { ec: [R(a, b)], bien: true }, { ec: [R(a, -b)], porque: `Prueba con x = ${n0(r)}: tiene que dar ${n0(A)} y da ${n0(a * r - b)}.` },
            { ec: [R(-a, b)], porque: `Prueba con x = ${n0(r)}: tiene que dar ${n0(A)} y da ${n0(-a * r + b)}.` }] }],
        cierre: { texto: 'Cada resto conocido da una ecuación, y con dos basta para hallar a y b.' } };
    } };

  return { unidad: 'algebra.division-de-polinomios', familias: [resto, potencia, metodo, lugar, fila, divisible, dosRestos] };
});
