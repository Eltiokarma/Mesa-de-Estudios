/* «Ver el camino» de trigonometria.reduccion-al-primer-cuadrante (docs/ver-el-camino.md). Contenido propio. */
(function (root, fabrica) {
  const def = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const RAD = Math.PI / 180;
  const R = { sen: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x) };
  const CO = { sen: 'cos', cos: 'sen', tan: 'cot', cot: 'tan' };
  const EL = { sen: 'el seno', cos: 'el coseno', tan: 'la tangente', cot: 'la cotangente' };
  const g = (f, a) => R[f](a * RAD);                       // razón de un ángulo en grados
  const m = (marca, ...partes) => ({ marca, partes });
  const F = (n, d) => ({ frac: [n, d] });
  const kk = k => (k === 1 ? '' : `${k} `);
  // Un factor con signo menos detrás de un número va entre paréntesis: 2 (−sen φ).
  const por = (k, w, t) => (k === 1 ? `${w < 0 ? '−' : ''}${t}` : w < 0 ? `${k} (−${t})` : `${k} ${t}`);
  const sg = w => (w < 0 ? '−' : '');
  const cuad = a => ['I', 'II', 'III', 'IV'][Math.floor((((a % 360) + 360) % 360) / 90)];
  const signo = (f, a) => (['tan', 'cot'].includes(f) ? (['I', 'III'].includes(cuad(a)) ? 1 : -1) : g(f, a) < 0 ? -1 : 1);
  const esDe = (f, w) => `${EL[f]} es ${w < 0 ? 'negativ' : 'positiv'}${f === 'sen' || f === 'cos' ? 'o' : 'a'}`;
  // Una suma larga se parte después del signo, nunca entre la razón y su ángulo (espacio de no corte y espacio normal).
  const op = z => `\u00a0${z}\u2005`;
  const AGUDOS = [10, 15, 20, 25, 35, 40, 50, 55, 65, 70, 75, 80];

  const vueltas = { id: 'quitar-vueltas', nombre: 'Primero se quitan las vueltas',
    senal: 'El ángulo pasa de 360°.',
    regla: ['sen(θ + 360°) = sen θ'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan']), n = rng.entero(1, 4), al = rng.elegir([...AGUDOS, 30, 60]), q = rng.elegir(['II', 'III', 'IV']);
      const r = { II: 180 - al, III: 180 + al, IV: 360 - al }[q], t = 360 * n + r, w = signo(f, r), v = g(f, t);
      const ref = {
        II: [`180° − ${r}°`, `${r}° − 90°`, `360° − ${r}°`],
        III: [`${r}° − 180°`, `270° − ${r}°`, `360° − ${r}°`],
        IV: [`360° − ${r}°`, `${r}° − 270°`, `${r}° − 180°`] }[q];
      const otra = f === 'tan' ? [90, 'Un cuarto de vuelta lleva el lado final a otro cuadrante y cambia la razón. Solo la vuelta entera lo deja igual.']
        : [180, `Media vuelta deja el lado final al otro lado del centro, y ${EL[f]} cambia de signo.`];
      return { pide: 'Reduce la expresión al primer cuadrante.', clave: `${f}${t}`, vale: () => v,
        expresion: [`${f} ${t}°`],
        pasos: [
          { pregunta: `¿Qué haces primero con ${t}°?`, opciones: [
            { texto: n === 1 ? 'Quitar una vuelta de 360°' : `Quitar ${n} vueltas de 360°`, bien: true },
            { texto: `Quitar ${otra[0]}° las veces que se pueda`, porque: otra[1] },
            { texto: 'Dividir entre 360° y usar el cociente', porque: `El cociente, ${n}, solo cuenta las vueltas. El ángulo que buscas es el resto de esa división.` }],
          queda: { ec: [`${f} ${r}°`], vale: () => g(f, r) } },
          { pregunta: `¿Cómo hallas el ángulo de referencia de ${r}°?`, opciones: [
            { ec: [ref[0]], bien: true },
            { ec: [ref[1]], porque: 'Esa resta mide hasta el eje y. El ángulo de referencia llega siempre al eje x.' },
            { ec: [ref[2]], porque: 'Esa resta mide hasta el eje x, pero por el lado largo. El ángulo de referencia es agudo.' }] },
          { pregunta: `¿A qué es igual ${f} ${r}°?`, opciones: [
            { ec: [`${sg(w)}${f} ${al}°`], bien: true, vale: () => w * g(f, al) },
            { ec: [`${sg(-w)}${f} ${al}°`], vale: () => -w * g(f, al), porque: `${r}° termina en el cuadrante ${q}, y ahí ${esDe(f, w)}.` },
            { ec: [`${sg(w)}${CO[f]} ${al}°`], vale: () => w * g(CO[f], al), porque: 'Con el ángulo de referencia, la razón se queda. Cambia cuando mides desde 90° o 270°.' }],
          queda: { ec: [`${sg(w)}${f} ${al}°`], vale: () => w * g(f, al) } }],
        cierre: { texto: 'Primero se quitan las vueltas, después se halla el ángulo agudo y al final se pone el signo.' } };
    } };

  const parejas = { id: 'parejas-que-se-anulan', nombre: 'Parejas que se anulan o se duplican',
    senal: 'En una suma de senos, cosenos o tangentes, dos ángulos suman 180° o 360°: se anulan o se duplican.',
    regla: ['cos(180° − φ) = −cos φ', '   ·   ', 'sen(180° − φ) = sen φ', '   ·   ', 'sen(360° − φ) = −sen φ', '   ·   ', 'cos(360° − φ) = cos φ'],
    generar(rng) {
      // e: −1 si la pareja se anula, +1 si los dos términos son iguales y se duplican (uno de cada tres casos).
      const [f, K, e] = rng.entero(1, 3) === 1 ? rng.elegir([['sen', 180, 1], ['cos', 360, 1]]) : rng.elegir([['cos', 180, -1], ['tan', 180, -1], ['sen', 360, -1], ['tan', 360, -1]]);
      const dup = e > 0, dos = !dup && rng.moneda();
      const [a, b] = rng.barajar(AGUDOS).slice(0, 2).sort((x, y) => x - y);
      const suelto = !dos || rng.moneda() ? { cos: 60, sen: 30, tan: 45 }[f] : 0, vs = suelto ? (f === 'tan' ? '1' : { frac: ['1', '2'] }) : '0';
      const angs = [a, K - a, ...(dos ? [b, K - b] : []), ...(suelto ? [suelto] : [])].sort((x, y) => x - y), v = angs.reduce((t, x) => t + g(f, x), 0);
      const suma = l => l.map((x, i) => (i ? `${op('+')}${f}\u00a0${x}°` : `${f}\u00a0${x}°`)).join('');
      const seVuelve = angs.map((x, i) => { const par = x === K - a || (dos && x === K - b), neg = par && !dup; return `${i ? (neg ? op('−') : op('+')) : neg ? '−' : ''}${f}\u00a0${par ? K - x : x}°`; }).join('');
      const w1 = dos ? [a, b] : [a, suelto], w2 = dos ? [b, K - a] : [suelto, K - a], par = z => { const [x, y] = z.slice().sort((p, q) => p - q); return `${x}° y ${y}°`; };
      const mal = z => `Suman ${z[0] + z[1]}°, y con esa suma no hay una regla. Busca dos que sumen media vuelta o una vuelta.`;
      const resto = v - g(f, K - a), q = cuad(K - a);
      const doble = [`2 ${f} ${a}°`, ...(dos ? [` + 2 ${f} ${b}°`] : []), ...(suelto ? [' + ', vs] : [])], vsN = suelto ? g(f, suelto) : 0;
      const una = [`${f} ${a}°`, ' + ', vs], vDoble = 2 * g(f, a) + (dos ? 2 * g(f, b) : 0) + vsN;
      return { pide: 'Reduce la suma, sin calculadora.', clave: `${f}${angs.join('-')}`, vale: () => v,
        expresion: [suma(angs)],
        pasos: [
          { pregunta: '¿Qué ángulos juntas?', opciones: [
            { texto: par([a, K - a]), bien: true }, { texto: par(w1), porque: mal(w1) }, { texto: par(w2), porque: mal(w2) }] },
          { pregunta: `¿A qué es igual ${f} ${K - a}°?`, opciones: [
            { ec: [`${sg(e)}${f} ${a}°`], bien: true, vale: () => resto + e * g(f, a) },
            { ec: [`${sg(-e)}${f} ${a}°`], vale: () => resto - e * g(f, a), porque: `${K - a}° termina en el cuadrante ${q}, y ahí ${esDe(f, e)}.` },
            { ec: [`${sg(e)}${CO[f]} ${a}°`], vale: () => resto + e * g(CO[f], a), porque: `Con ${K}° la razón se queda. Solo cambia con 90° y con 270°.` }],
          queda: { ec: [seVuelve], vale: () => v } },
          { pregunta: '¿Qué queda de la suma?', opciones: dup ? [
            { ec: doble, bien: true, vale: () => vDoble },
            { ec: [vs], vale: () => vsN, porque: 'Los dos términos de la pareja tienen el mismo signo: se juntan en vez de anularse.' },
            { ec: una, vale: () => g(f, a) + vsN, porque: `Hay dos términos iguales a ${f} ${a}°. Juntos dan el doble.` }] : [
            { ec: [vs], bien: true, vale: () => vsN },
            { ec: doble, vale: () => vDoble, porque: 'Los dos términos de una pareja tienen signos contrarios: se anulan en vez de juntarse.' },
            suelto ? { ec: ['0'], vale: () => 0, porque: `La pareja se anula, pero ${f} ${suelto}° no tiene con quién y sigue en la suma.` }
              : { ec: ['1'], vale: () => 1, porque: 'Un número menos él mismo da cero, no uno.' }],
          queda: { ec: dup ? doble : [vs], vale: () => (dup ? vDoble : vsN) } }],
        cierre: { texto: dup ? `${K - a}° y ${a}° tienen ${f === 'sen' ? 'el mismo seno' : 'el mismo coseno'}: los dos términos se juntan en el doble.` : suelto ? `Lo que tiene pareja se anula y solo queda ${f} ${suelto}°, que es notable.` : 'Cada ángulo se anula con su pareja y no hace falta ningún valor.' } };
    } };

  const eje = { id: 'eje-vertical-u-horizontal', nombre: '¿Eje x o eje y?',
    senal: 'El ángulo está escrito como 90°, 180°, 270° o 360°, más o menos φ.',
    regla: ['sen(90° + φ) = cos φ', '   ·   ', 'sen(180° + φ) = −sen φ'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan', 'cot']), c = CO[f], K = rng.elegir([90, 270]), H = rng.elegir([180, 360]), s = K === 90 ? 1 : rng.elegir([1, -1]), z = H === 360 ? -1 : rng.elegir([1, -1]);
      const k = rng.entero(1, 6), arriba = rng.moneda(), l = rng.elegir(['φ', 'α', 'θ']);
      const txt = (n, K0, s0) => `${n}(${K0}° ${s0 > 0 ? '+' : '−'} ${l})`, ag = 25, w1 = signo(f, K + s * ag), w2 = signo(c, H + z * ag);
      const A = x => R[f](K * RAD + s * x), B = x => R[c](H * RAD + z * x), val = (p, q) => (arriba ? k * p / q : k * q / p), v = x => val(A(x), B(x));
      const T1 = txt(f, K, s), T2 = txt(c, H, z), frac = (p, q) => (arriba ? F([p], [q]) : F([q], [p])), kA = arriba ? k : 1, kB = arriba ? 1 : k, res = k * w1 * w2;
      const Q1 = cuad(K + s * ag), Q2 = cuad(H + z * ag);
      return { pide: `${l} es agudo. Reduce la expresión.`, clave: `${T1}${T2}${k}${arriba}`, vale: v, valores: () => [[0.31], [0.72], [1.24]],
        expresion: [frac(m('a', por(kA, 1, T1)), m('b', por(kB, 1, T2)))],
        pasos: [
          { pregunta: '¿Dónde cambia la razón a su cofunción?', opciones: [
            { ec: ['En ', T1], marca: 'a', bien: true },
            { ec: ['En ', T2], marca: 'b', porque: `${H}° está en el eje x. Desde ahí la razón se queda.` },
            { texto: 'En las dos', porque: `Solo cambia desde el eje y, con 90° o 270°. Aquí hay un ${H}°.` }] },
          { pregunta: `¿A qué es igual ${T1}?`, opciones: [
            { ec: [`${sg(w1)}${c} ${l}`], bien: true, vale: x => val(w1 * R[c](x), B(x)) },
            { ec: [`${sg(-w1)}${c} ${l}`], vale: x => val(-w1 * R[c](x), B(x)), porque: `El ángulo termina en el cuadrante ${Q1}. Ahí ${esDe(f, w1)}: manda el signo de la razón original.` },
            { ec: [`${sg(w1)}${f} ${l}`], vale: x => val(w1 * R[f](x), B(x)), porque: `Con ${K}° se mide desde el eje y, y la razón pasa a su cofunción.` }],
          queda: { ec: [frac(por(kA, w1, `${c} ${l}`), m('b', por(kB, 1, T2)))], vale: x => val(w1 * R[c](x), B(x)) } },
          { pregunta: `¿A qué es igual ${T2}?`, opciones: [
            { ec: [`${sg(w2)}${c} ${l}`], bien: true, vale: x => val(w1 * R[c](x), w2 * R[c](x)) },
            { ec: [`${sg(-w2)}${c} ${l}`], vale: x => val(w1 * R[c](x), -w2 * R[c](x)), porque: `El ángulo termina en el cuadrante ${Q2}, y ahí ${esDe(c, w2)}.` },
            { ec: [`${sg(w2)}${f} ${l}`], vale: x => val(w1 * R[c](x), w2 * R[f](x)), porque: `Con ${H}° se mide desde el eje x: la razón se queda.` }],
          queda: { ec: [frac(por(kA, w1, `${c} ${l}`), por(kB, w2, `${c} ${l}`))], vale: x => val(w1 * R[c](x), w2 * R[c](x)) } }],
        cierre: { texto: `Arriba y abajo quedó ${EL[c]} de ${l}: se simplifica y queda el número con su signo.`, ec: [frac(por(kA, w1, `${c} ${l}`), por(kB, w2, `${c} ${l}`)), ` = ${sg(res)}${k}`] } };
    } };

  const cadena = { id: 'reducir-y-complementar', nombre: 'Reducir y después complementar',
    senal: 'Un ángulo agudo y otro que no lo es, con razones distintas que no parecen tener relación.',
    regla: ['sen 140° = sen 40° = cos 50°'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan']), c = CO[f], al = rng.elegir(AGUDOS), be = 90 - al, q = rng.elegir(['II', 'III', 'IV']), k = rng.entero(1, 6), arriba = rng.moneda();
      const t = { II: 180 - al, III: 180 + al, IV: 360 - al }[q], w = signo(f, t);
      const val = p => (arriba ? k * p / g(c, be) : k * g(c, be) / p), frac = (z, p) => (arriba ? F([m('a', por(k, z, p))], [m('b', `${c} ${be}°`)]) : F([m('b', por(k, 1, `${c} ${be}°`))], [m('a', por(1, z, p))])), v = val(g(f, t));
      return { pide: 'Calcula el valor exacto, sin calculadora.', clave: `${f}${t}${k}${arriba}`, vale: () => v,
        expresion: [frac(1, `${f} ${t}°`)],
        pasos: [
          { pregunta: '¿Qué haces primero?', opciones: [
            { texto: `Reducir ${f} ${t}°`, marca: 'a', bien: true },
            { texto: `Cambiar ${c} ${be}°`, marca: 'b', porque: `${be}° ya es agudo. Conviene empezar por el ángulo que está fuera del primer cuadrante.` },
            { texto: 'Simplificar de frente', porque: 'Son razones distintas de ángulos distintos: todavía no hay nada igual arriba y abajo.' }] },
          { pregunta: `¿A qué es igual ${f} ${t}°?`, opciones: [
            { ec: [`${sg(w)}${f} ${al}°`], bien: true, vale: () => val(w * g(f, al)) },
            { ec: [`${sg(-w)}${f} ${al}°`], vale: () => val(-w * g(f, al)), porque: `${t}° termina en el cuadrante ${q}, y ahí ${esDe(f, w)}.` },
            { ec: [`${sg(w)}${f} ${be}°`], vale: () => val(w * g(f, be)), porque: `El ángulo de referencia se mide hasta el eje x: es de ${al}°.` }],
          queda: { ec: [frac(w, `${f} ${al}°`)], vale: () => val(w * g(f, al)) } },
          { pregunta: `¿Qué pones en lugar de ${f} ${al}° para simplificar?`, opciones: [
            { ec: [`${c} ${be}°`], bien: true, vale: () => val(w * g(c, be)) },
            { ec: [`${c} ${al}°`], vale: () => val(w * g(c, al)), porque: `Al pasar a la cofunción, el ángulo también cambia: va el que le falta a ${al}° para llegar a 90°.` },
            { ec: [`${f} ${be}°`], vale: () => val(w * g(f, be)), porque: 'Al pasar al complemento, la razón también cambia: seno con coseno, tangente con cotangente.' }],
          queda: { ec: [frac(w, `${c} ${be}°`)], vale: () => val(w * g(c, be)) } }],
        cierre: { texto: `${al}° y ${be}° suman 90°, así que arriba y abajo queda la misma razón.`, ec: [frac(w, `${c} ${be}°`), ` = ${sg(w)}${k}`] } };
    } };

  const volteada = { id: 'resta-volteada', nombre: 'La resta está al revés',
    senal: 'El ángulo agudo va primero y se le resta 90°, 180° o 270°.',
    regla: ['φ − 180° = −(180° − φ)'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan']), K = rng.elegir([90, 180, 270]), l = rng.elegir(['φ', 'α', 'θ']), k = rng.entero(1, 4), ag = 25;
      const par = f === 'cos' ? 1 : -1, h = K === 180 ? f : CO[f], w1 = signo(f, K - ag), w = par * w1, q = cuad(K - ag), v = x => k * R[f](x - K * RAD);
      const dentro = `(${K}° − ${l})`, L = f === 'cos' ? 1 : 0, en = K === 180 ? 'x' : 'y';
      return { pide: `${l} es agudo. Reduce la expresión.`, clave: `${f}${K}${l}${k}`, vale: v, valores: () => [[0.31], [0.72], [1.24]],
        expresion: [kk(k), `${f}(${l} − ${K}°)`],
        pasos: [
          { pregunta: `¿Cómo escribes ${l} − ${K}° para usar las reglas?`, opciones: [
            { ec: [`−(${K}° − ${l})`], bien: true },
            { ec: [`${K}° − ${l}`], porque: 'Al voltear una resta sale el opuesto. Falta un signo menos delante.' },
            { ec: [`−(${K}° + ${l})`], porque: `Quita el paréntesis: sale −${K}°\u00a0−\u00a0${l}, y tú tienes ${l} con signo más.` }],
          queda: { ec: [kk(k), `${f}(−${dentro})`], vale: v } },
          { pregunta: '¿Qué hace el signo menos del ángulo?', opciones: [
            { texto: L ? 'Nada: el coseno no cambia' : 'Sale delante de la razón', bien: true },
            { texto: L ? 'Sale delante del coseno' : 'Desaparece sin cambiar nada', porque: L ? 'Al reflejar el lado final en el eje x, la x se queda igual, y el coseno usa la x.' : `Eso pasa con el coseno, que usa la x. Aquí ${EL[f]} usa la y, que cambia de signo.` },
            { texto: 'Cambia la razón a su cofunción', porque: 'La cofunción aparece con 90° o 270°. Un signo menos nunca cambia la razón.' }],
          queda: { ec: [k === 1 || par > 0 ? sg(par) : `−${k} `, par > 0 ? kk(k) : '', `${f}${dentro}`], vale: v } },
          { pregunta: `¿A qué es igual ${f}${dentro}?`, opciones: [
            { ec: [`${sg(w1)}${h} ${l}`], bien: true, vale: x => k * par * w1 * R[h](x) },
            { ec: [`${sg(-w1)}${h} ${l}`], vale: x => -k * par * w1 * R[h](x), porque: `${K}° − ${l} termina en el cuadrante ${q}, y ahí ${esDe(f, w1)}.` },
            { ec: [`${sg(w1)}${CO[h]} ${l}`], vale: x => k * par * w1 * R[CO[h]](x), porque: `${K}° está en el eje ${en}: la razón ${K === 180 ? 'se queda' : 'cambia a su cofunción'}.` }],
          queda: { ec: [`${sg(w)}${kk(k)}${h} ${l}`], vale: x => k * w * R[h](x) } }],
        cierre: { texto: 'Se voltea la resta, sale el signo menos y queda una reducción de las conocidas.' } };
    } };

  const triangulo = { id: 'angulos-de-un-triangulo', nombre: 'Los tres ángulos de un triángulo',
    senal: 'Aparece la suma de dos ángulos de un triángulo, o la mitad de esa suma.',
    regla: ['A + B = 180° − C', '   ·   ', F('A + B', '2'), ' = 90° − ', F('C', '2')],
    generar(rng) {
      const [P, Q, C] = rng.elegir([['A', 'B', 'C'], ['B', 'C', 'A'], ['A', 'C', 'B']]), mitad = rng.moneda(), f = rng.elegir(['sen', 'cos', 'tan']), k = rng.entero(1, 7);
      const h = mitad ? CO[f] : f, w = mitad || f === 'sen' ? 1 : -1, i = { A: 0, B: 1, C: 2 }, ab = `${P} + ${Q}`;
      const D = mitad ? [F(C, '2')] : [C], dv = (...x) => x[i[C]] / (mitad ? 2 : 1), nv = (...x) => (x[i[P]] + x[i[Q]]) / (mitad ? 2 : 1);
      const N = mitad ? [`${f} `, F(ab, '2')] : [`${f}(${ab})`], v = (...x) => k * R[f](nv(...x)) / R[h](dv(...x));
      const frac = (...n) => (mitad ? [m('a', kk(k), ...n), ' ÷ ', m('b', `${h} `, ...D)] : [F([kk(k), m('a', ...n)], [m('b', `${h} `, ...D)])]);
      return { pide: 'A, B y C son los ángulos de un triángulo. Reduce la expresión.', clave: `${C}${mitad}${f}${k}`, vale: v, letras: ['A', 'B', 'C'],
        valores: () => [[40, 65, 75], [100, 50, 30], [25, 38, 117]].map(t => t.map(x => x * RAD)),
        expresion: frac(...N),
        pasos: [
          { pregunta: mitad ? '¿Qué pones en lugar de la mitad de la suma?' : `¿Qué pones en lugar de ${ab}?`, opciones: mitad ? [
            { ec: ['90° − ', F(C, '2')], bien: true },
            { ec: ['180° − ', F(C, '2')], porque: 'Al sacar la mitad, los 180° también se dividen entre 2.' },
            { ec: [`90° − ${C}`], porque: `Al sacar la mitad, ${C} también se divide entre 2.` }] : [
            { ec: [`180° − ${C}`], bien: true },
            { ec: [`180° + ${C}`], porque: `Los tres suman 180°. Al pasar ${C} al otro lado, resta.` },
            { ec: [C], porque: `${ab} es igual a ${C} solo si el triángulo es rectángulo en ${C}. Los tres suman 180°.` }],
          queda: { ec: mitad ? frac(`${f}(90° − `, F(C, '2'), ')') : frac(`${f}(180° − ${C})`), vale: v } },
          { pregunta: '¿Qué pasa con la razón que cambiaste?', opciones: mitad ? [
            { texto: `Pasa a ${EL[h].replace(/^(el|la) /, '')}, con signo más`, bien: true },
            { texto: `Sigue siendo ${EL[f].replace(/^(el|la) /, '')}`, porque: 'La razón se queda con 180°. Con 90° cambia a su cofunción.' },
            { texto: `Pasa a ${EL[h].replace(/^(el|la) /, '')}, con signo menos`, porque: `La mitad de ${C} es menos de 90°: el ángulo que queda es agudo y todo es positivo.` }] : [
            { texto: w > 0 ? 'Se queda, con signo más' : 'Se queda, con signo menos', bien: true },
            { texto: w > 0 ? 'Se queda, con signo menos' : 'Se queda, con signo más', porque: `Los ángulos ${C} y 180° − ${C} tienen ${f === 'sen' ? 'el mismo seno: sus lados finales llegan a la misma altura' : f === 'cos' ? 'cosenos opuestos: sus lados finales van uno a cada lado' : 'tangentes opuestas: uno sube a la derecha y el otro, a la izquierda'}.` },
            { texto: `Pasa a ${EL[CO[f]].replace(/^(el|la) /, '')}`, porque: 'La cofunción aparece con 90° y con 270°. Con 180° la razón se queda.' }],
          queda: { ec: mitad ? frac(`${h} `, ...D) : [F([`${sg(w)}${kk(k)}${f} ${C}`], [`${h} ${C}`])], vale: v } }],
        cierre: { texto: `Queda la misma razón del mismo ángulo dividida entre sí misma. El resultado es ${sg(w)}${k}.` } };
    } };

  return { unidad: 'trigonometria.reduccion-al-primer-cuadrante', familias: [vueltas, eje, volteada, parejas, cadena, triangulo] };
});
