/* «Ver el camino» de trigonometria.ecuaciones-trigonometricas (docs/ver-el-camino.md). Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const RAD = Math.PI / 180;
  const EL = { sen: 'el seno', cos: 'el coseno', tan: 'la tangente' };
  const m = (marca, ...partes) => ({ marca, partes });
  const F = (n, d) => ({ frac: [n, d] });
  const RZ = n => ({ raiz: [String(n)] });
  const dos = n => ({ sup: [n, '2'] });
  // Una ecuación guarda sus dos lados: así comprobar() lee lo escrito y busca sus soluciones por su cuenta.
  const E = (L, R) => ({ L, R, ec: [...L, ' = ', ...R] });
  const signo = n => (n < 0 ? ' − ' : ' + '), coef = n => (Math.abs(n) === 1 ? '' : `${Math.abs(n)} `);
  // A p² + b p + c = 0, con p = 'sen' o 'cos'
  const cuadratica = (p, A, b, c) => E([A === 1 ? '' : `${A} `, dos(p), ' x', b ? `${signo(b)}${coef(b)}${p} x` : '', c ? `${signo(c)}${Math.abs(c)}` : ''].filter(z => z !== ''), ['0']);
  const PIDE = 'Halla x en [0°; 360°⟩.';
  const unir = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);
  const grados = s => (s.length === 1 ? `La solución es ${s[0]}°.` : `Las soluciones son ${unir(s.map(d => `${d}°`))}.`);

  // Los giros enteros de [0°; hasta⟩ que cumplen una ecuación escrita; null si hay un cambio de signo entre dos giros.
  function giros({ L, R }, hasta) {
    const v = d => { const x = d * RAD; return Camino.evaluar(L, { x }) - Camino.evaluar(R, { x }); }, s = [];
    let a = v(-0.5);
    for (let d = 0; d < hasta; d++) {
      const y = v(d), b = v(d + 0.5);
      if (Math.abs(y) < 1e-9) s.push(d);
      else if ([[a, y], [y, b]].some(([p, q]) => p * q < 0 && Math.abs(p) < 40 && Math.abs(q) < 40)) return null;
      a = b;
    }
    return s;
  }
  const mismas = (eqs, sols, hasta = 360) => eqs.every(e => String(giros(e, hasta)) === String(sols));
  // Los giros de una vuelta donde la razón vale u, buscados grado por grado.
  const donde = (f, u) => Array.from({ length: 360 }, (_, d) => d).filter(d => Math.abs(Math[f === 'sen' ? 'sin' : f](d * RAD) - u) < 1e-9);
  const juntar = (...l) => [...new Set(l.flat())].sort((a, b) => a - b);
  const num = r => (Math.abs(r) === 0.5 ? [r < 0 ? '−' : '', F('1', '2')].filter(Boolean) : [`${r < 0 ? '−' : ''}${Math.abs(r)}`]);
  const raices = (A, b, c) => { const d = Math.sqrt(b * b - 4 * A * c); return [(-b + d) / (2 * A), (-b - d) / (2 * A)]; };
  // Cierre de las cuadráticas: los dos valores, el que no sirve y las soluciones.
  const cierreCuad = (p, A, b, c, sols) => { const [r, q] = raices(A, b, c), fuera = [r, q].find(z => Math.abs(z) > 1);
    return { texto: `Al factorizar salen dos valores. ${fuera ? `${p === 'sen' ? 'Ningún seno' : 'Ningún coseno'} vale ${fuera < 0 ? '−' : ''}${Math.abs(fuera)}: ese se descarta. ` : ''}${grados(sols)}`, ec: [`${p} x = `, ...num(r), '  o  ', `${p} x = `, ...num(q)] }; };

  const factor = { id: 'factor-comun-sin-dividir', nombre: 'El factor repetido no se divide',
    senal: 'La misma razón multiplica a los dos lados de la ecuación.',
    regla: ['A · B = A · C  ⟹  A · (B − C) = 0'],
    generar(rng) {
      const [f, g] = rng.elegir([['sen', 'cos'], ['cos', 'sen'], ['sen', 'sen'], ['cos', 'cos'], ['sen', 'tan']]), T = g === 'tan';
      const [w, r] = rng.elegir(T ? [[1, 1], [-1, 1], [1, 3], [-1, 3]] : [[1, 1], [-1, 1], [1, 2], [-1, 2], [1, 3], [-1, 3]]), u = w * Math.sqrt(r) / (T ? 1 : 2);
      const n = r === 1 ? ['1'] : [RZ(r)], A = T ? '' : '2 ', G = `${A}${g} x`, izq = f === g ? [A, dos(f), ' x'] : [`${A}${f} x · ${g} x`];
      const der = [w < 0 ? '−' : '', ...(r === 1 ? [] : [RZ(r), ' ']), `${f} x`].filter(Boolean), s1 = w < 0 ? ' + ' : ' − ', s2 = w < 0 ? ' − ' : ' + ';
      const e0 = rng.moneda() ? E(izq, der) : E(der, izq), e1 = E([`${f} x · (${G}${s1}`, ...n, ')'], ['0']);
      const ceros = donde(f, 0), sols = juntar(ceros, donde(g, u)), otros = f === 'sen' ? [90, 270] : [0, 180];
      return { pide: PIDE, clave: `${f}${g}${w}${r}${e0.L === izq}`, expresion: e0.ec,
        pasos: [
          { pregunta: `¿Qué haces con el ${f} x que se repite?`, opciones: [
            { texto: 'Pasar todo a un lado y sacarlo como factor', bien: true },
            { texto: `Dividir los dos lados entre ${f}\u00a0x`, porque: `Si ${f} x vale 0, la ecuación también se cumple. Al dividir, pierdes esos giros.` },
            { texto: 'Elevar los dos lados al cuadrado', porque: 'El factor sigue a los dos lados, y además pueden aparecer soluciones de más.' }] },
          { pregunta: '¿Cómo queda factorizada?', opciones: [
            { ec: e1.ec, bien: true },
            { ec: [`${f} x · (${G}${s2}`, ...n, ') = 0'], porque: 'Al pasar un término al otro lado, cambia de signo. Revisa el del paréntesis.' },
            { ec: [`${G}${s1}`, ...n, ' = 0'], porque: `Ahí desapareció el factor ${f} x: es lo mismo que haber dividido.` }],
          queda: { ec: e1.ec } },
          { pregunta: `¿Qué giros aporta el factor ${f} x = 0?`, opciones: [
            { texto: `${ceros[0]}° y ${ceros[1]}°`, bien: true },
            { texto: `Solo ${ceros[0]}°`, porque: `Falta su pareja: ${EL[f]} vale 0 dos veces en cada vuelta.` },
            { texto: `${otros[0]}° y ${otros[1]}°`, porque: `En esos giros ${EL[f]} vale 1 o −1. Vale 0 cuando el lado final cae sobre el eje ${f === 'sen' ? 'x' : 'y'}.` }] }],
        cierre: { texto: `El otro factor da los demás giros. ${grados(sols)}`, ec: [`${g} x = `, ...(T ? [w < 0 ? '−' : '', ...n].filter(Boolean) : [w < 0 ? '−' : '', F(n, '2')].filter(Boolean))] },
        comprobar: () => mismas([e0, e1], sols) };
    } };

  // Distractores al ordenar una cuadrática: el signo del término lineal y el número suelto.
  const ordenar = (p, A, b, c, suelto, lineal, unSolo) => ({ pregunta: '¿Cuál sale al ordenar todo a un lado?', opciones: [
    { ec: cuadratica(p, A, b, c).ec, bien: true },
    { ec: cuadratica(p, A, -b, c).ec, porque: lineal || `Al pasar todo al otro lado cambian todos los signos, también el de ${p} x.` },
    { ec: cuadratica(p, A, b, suelto).ec, porque: unSolo ? 'Revisa el signo del número. Es el 1 que trae la identidad, con el signo que le queda al ordenar.' : 'Falta juntar los dos números: el que salió de la identidad y el que ya estaba.' }],
  queda: { ec: cuadratica(p, A, b, c).ec } });

  const unaRazon = { id: 'todo-a-una-razon', nombre: 'Todo a una sola razón',
    senal: 'Una razón está al cuadrado y la otra no.',
    regla: [dos('cos'), ' x = 1 − ', dos('sen'), ' x'],
    generar(rng) {
      const [p, q] = rng.moneda() ? ['sen', 'cos'] : ['cos', 'sen'];
      const [A, b, c] = rng.elegir([[2, -1, -1], [2, 1, -1], [2, -3, 1], [2, 3, 1], [1, 1, -2], [1, -1, -2], [1, -3, 2], [1, 3, 2]]);
      const lin = `${coef(b)}${p} x`, N = A + c, nt = `${N < 0 ? '−' : ''}${Math.abs(N)}`, a = A === 1 ? '' : `${A} `;
      const e0 = E([m('a', a, dos(q), ' x'), signo(-b), m('b', lin)], [m('c', nt)]);
      const e1 = E([A === 1 ? '' : `${A} (`, '1 − ', dos(p), ' x', A === 1 ? '' : ')', `${signo(-b)}${lin}`].filter(Boolean), [nt]), e2 = cuadratica(p, A, b, c);
      const sols = juntar(...raices(A, b, c).map(r => donde(p, r)));
      return { pide: PIDE, clave: `${p}${A}${b}${c}`, expresion: e0.ec,
        pasos: [
          { pregunta: '¿Qué trozo cambias?', opciones: [
            { ec: [dos(q), ' x'], marca: 'a', bien: true },
            { ec: [`${p} x`], marca: 'b', porque: `Sin el cuadrado, pasar de ${p} x a ${q} x trae una raíz. El término al cuadrado sí tiene una identidad directa.` },
            { ec: [nt], marca: 'c', porque: 'El número no estorba. El problema es que hay seno y coseno en la misma ecuación.' }] },
          { pregunta: `¿Qué pones en lugar de ${q}² x?`, opciones: [
            { ec: ['1 − ', dos(p), ' x'], bien: true },
            { ec: [dos(p), ' x − 1'], porque: `La suma de los dos cuadrados es 1. Al despejar ${q}² x, el que resta es ${p}² x.` },
            { ec: [`1 − ${p} x`], porque: 'La identidad es entre cuadrados: falta el exponente 2.' }],
          queda: { ec: e1.ec } },
          ordenar(p, A, b, c, N)],
        cierre: cierreCuad(p, A, b, c, sols),
        comprobar: () => mismas([e0, e1, e2], sols) };
    } };

  const cuadra = { id: 'cuadratica-escondida', nombre: 'Una cuadrática con otra letra',
    senal: 'La misma razón aparece al cuadrado, sola y con un número suelto.',
    regla: ['t = sen x:   2', { sup: ['t', '2'] }, ' + 3t − 2 = 0'],
    generar(rng) {
      const p = rng.elegir(['sen', 'cos']), o = p === 'sen' ? 'coseno' : 'seno', s = rng.elegir([1, -1]), t = rng.elegir([2, -2, 3, -3, 4, -4]), b = 2 * t + s, c = s * t;
      const fac = (y, z) => E([`(2 ${p} x${signo(y)}${Math.abs(y)})(${p} x${signo(z)}${Math.abs(z)})`], ['0']);
      const e0 = cuadratica(p, 2, b, c), e1 = fac(s, t), sols = juntar(donde(p, -s / 2)), medio = n => `${n < 0 ? '−' : ''}${coef(n)}${p} x`;
      const mal = n => `Multiplica en cruz: el término del medio ${n ? `saldría ${medio(n)}` : 'se anularía'}, y aquí es ${medio(b)}.`, un = z => `${p} x${signo(z)}${Math.abs(z)}`;
      return { pide: PIDE, clave: `${p}${s}${t}`, expresion: e0.ec,
        pasos: [
          { pregunta: '¿Cómo miras esta ecuación?', opciones: [
            { texto: `Como una cuadrática, con t\u00a0=\u00a0${p}\u00a0x`, bien: true },
            { texto: `Como una identidad: cambio ${p}² x`, porque: `Eso sirve si también hay un ${o}. Aquí ya hay una sola razón, y el cambio traería la otra.` },
            { texto: `Como una suma: junto ${p}² x con ${p} x`, porque: 'No son términos semejantes: uno está al cuadrado y el otro no.' }] },
          { pregunta: '¿Cómo se factoriza?', opciones: [
            { ec: e1.ec, bien: true }, { ec: fac(-s, -t).ec, porque: mal(-b) }, { ec: fac(t, s).ec, porque: mal(2 * s + t) }],
          queda: { ec: e1.ec } },
          { pregunta: '¿Qué factor da soluciones?', opciones: [
            { texto: `Solo 2 ${un(s)}`, bien: true },
            { texto: `Solo ${un(t)}`, porque: `Pide ${p} x = ${t > 0 ? '−' : ''}${Math.abs(t)}, y ${EL[p]} nunca ${t > 0 ? 'baja de −1' : 'pasa de 1'}.` },
            { texto: 'Los dos', porque: `Uno de ellos pide ${p} x = ${t > 0 ? '−' : ''}${Math.abs(t)}, y ${EL[p]} solo va de −1 a 1.` }] }],
        cierre: { texto: `Queda un solo valor posible. ${grados(sols)}`, ec: [`${p} x = `, ...num(-s / 2)] },
        comprobar: () => mismas([e0, e1], sols) };
    } };

  const homogenea = { id: 'seno-entre-coseno', nombre: 'Dividir para que salga la tangente',
    senal: 'Hay un término con seno y otro con coseno, con el mismo exponente y sin número suelto.',
    regla: ['sen x = k cos x  ⟹  tan x = k'],
    generar(rng) {
      const n = rng.elegir([1, 1, 2]), [a, b] = rng.elegir([[1, 1], [1, 3], [3, 1]]), w = n === 2 ? 1 : rng.elegir([1, -1]), forma = rng.entero(0, 2);
      const k = z => (z === 1 ? [] : n === 2 ? [`${z} `] : [RZ(z), ' ']), pot = f => (n === 2 ? [dos(f), ' x'] : [`${f} x`]), me = w < 0 ? ['−'] : [];
      const S = [...k(a), ...pot('sen')], C = [...k(b), ...pot('cos')];
      const e0 = forma === 0 ? E(S, [...me, ...C]) : forma === 1 ? E([...me, ...C], S) : E([...S, w < 0 ? ' + ' : ' − ', ...C], ['0']);
      const cm = n === 2 ? 'cos² x' : 'cos x', T = n === 2 ? [dos('tan'), ' x'] : ['tan x'];
      const val = (p, q) => (p === q ? ['1'] : q === 1 ? (n === 2 ? [String(p)] : [RZ(p)]) : n === 2 ? [F(String(p), String(q))] : [F([RZ(q)], String(q))]);
      const e1 = E(T, [...me, ...val(b, a)]), u = w * Math.sqrt(b / a), sols = juntar(donde('tan', u), n === 2 ? donde('tan', -u) : []);
      return { pide: PIDE, clave: `${n}${a}${b}${w}${forma}`, expresion: e0.ec,
        pasos: [
          { pregunta: '¿Qué haces primero?', opciones: [
            { texto: `Dividir los dos lados entre ${cm}`, bien: true },
            { texto: `Sacar ${cm} como factor común`, porque: `${cm} está en un solo término, así que no es un factor común.` },
            n === 2 ? { texto: 'Dividir los dos lados entre sen x · cos x', porque: 'Quedan la tangente y la cotangente mezcladas. Conviene una sola razón.' }
              : { texto: 'Elevar los dos lados al cuadrado', porque: 'Al elevar al cuadrado se pierde el signo y aparecen soluciones de más.' }] },
          { pregunta: '¿Por qué aquí sí puedes dividir entre cos x?', opciones: [
            { texto: 'Si cos x fuera 0, la ecuación no se cumpliría', bien: true },
            { texto: 'Porque cos x nunca vale 0', porque: 'Vale 0 en 90° y en 270°. Lo que importa es que esos giros no cumplen la ecuación.' },
            { texto: 'Porque al dividir nunca se pierden soluciones', porque: 'Se pierden si el divisor puede valer 0 y cumplir la ecuación. Aquí, con cos x = 0, el seno vale 1 o −1.' }] },
          { pregunta: '¿Qué queda después de dividir?', opciones: [
            { ec: e1.ec, bien: true },
            a === b ? { ec: [...T, ' = 0'], porque: 'Un número entre sí mismo da 1, no 0.' }
              : { ec: [...T, ' = ', ...me, ...val(a, b)], porque: 'El número está volteado. Primero divide entre el coseno y después despeja la tangente.' },
            n === 2 ? { ec: ['tan x = ', ...val(b, a)], porque: 'Los dos cuadrados se conservan: seno al cuadrado entre coseno al cuadrado es tangente al cuadrado.' }
              : { ec: ['tan x = ', ...(w < 0 ? [] : ['−']), ...val(b, a)], porque: w > 0 ? 'Con el seno a un lado y el coseno al otro, los dos términos tienen el mismo signo.' : 'Con el seno a un lado y el coseno al otro, uno de los dos queda con signo menos.' }],
          queda: { ec: e1.ec } }],
        cierre: { texto: `${n === 2 ? 'La tangente puede ser positiva o negativa. ' : 'La tangente se repite cada 180°. '}${grados(sols)}` },
        comprobar: () => mismas([e0, e1], sols) };
    } };

  const doble = { id: 'doble-junto-a-simple', nombre: 'Un 2x junto a un x',
    senal: 'Hay cos 2x en un término y una razón de x en otro.',
    regla: ['cos 2x = 1 − 2 ', dos('sen'), ' x', '   ·   ', 'cos 2x = 2 ', dos('cos'), ' x − 1'],
    generar(rng) {
      const p = rng.elegir(['sen', 'cos']), q = p === 'sen' ? 'cos' : 'sen', S = p === 'sen';
      const [b, c] = rng.elegir([[1, -1], [-1, -1], [3, 1], [-3, 1], [5, 2], [-5, 2], [3, -2], [-3, -2]]);
      // Con seno: cos 2x = b sen x + c + 1. Con coseno: cos 2x = −b cos x − c − 1.
      const kb = S ? b : -b, N = S ? c + 1 : -c - 1, lin = `${coef(kb)}${p} x`, nt = `${N < 0 ? '−' : ''}${Math.abs(N)}`;
      const arma = (z, junto) => (N === 0 && kb > 0 ? E(junto, [m('b', lin)]) : E([...junto, signo(-kb), m('b', lin)], [nt]));
      const forma = S ? ['1 − 2 ', dos('sen'), ' x'] : ['2 ', dos('cos'), ' x − 1'], mala = S ? ['2 ', dos('cos'), ' x − 1'] : ['1 − 2 ', dos('sen'), ' x'];
      const e0 = arma(0, [m('a', 'cos 2x')]), e1 = arma(0, forma), e2 = cuadratica(p, 2, b, c), sols = juntar(...raices(2, b, c).map(r => donde(p, r)));
      const mete = `Es cierta, pero trae ${q === 'sen' ? 'senos' : 'cosenos'}, y el otro término lleva ${S ? 'seno' : 'coseno'}. Quedarían dos razones.`;
      const solo = N === 0 && kb > 0; // cos 2x = sen x, sin número
      const lineal = S ? (solo ? 'Aquí sen x se queda en su lado. Los que pasan y cambian de signo son los otros dos.' : '') : solo ? 'Al pasar cos x al otro lado, cambia de signo.' : `El cuadrado ya es positivo, así que ${lin} se queda en su lado y conserva su signo.`;
      return { pide: PIDE, clave: `${p}${b}${c}`, expresion: e0.ec,
        pasos: [
          { pregunta: '¿Qué trozo cambias?', opciones: [
            { ec: ['cos 2x'], marca: 'a', bien: true },
            { ec: [lin], marca: 'b', porque: `El término con ${p} x ya tiene el ángulo x. El que desentona es el ángulo 2x.` },
            { texto: 'Los dos: divido todo entre 2', porque: 'El 2 está dentro del ángulo. cos 2x entre 2 no es cos x.' }] },
          { pregunta: '¿Qué forma de cos 2x conviene?', opciones: [
            { ec: forma, bien: true }, { ec: mala, porque: mete }, { ec: [dos('cos'), ' x − ', dos('sen'), ' x'], porque: mete }],
          queda: { ec: e1.ec } },
          ordenar(p, 2, b, c, c + 1 || 1, lineal, c === -1)],
        cierre: cierreCuad(p, 2, b, c, sols),
        comprobar: () => mismas([e0, e1, e2], sols) };
    } };

  // [a, b] con soluciones enteras en grados para cada operación.
  const PARES = { 'sen+': [[3, 1], [5, 1], [4, 2], [5, 3], [6, 2], [7, 1]], 'sen−': [[3, 1], [5, 1], [4, 2]], 'cos+': [[3, 1], [5, 1], [4, 2]], 'cos−': [[3, 1], [5, 1], [4, 2], [5, 3], [6, 2], [7, 1]] };
  const producto = { id: 'suma-a-producto', nombre: 'De suma a producto, igual a cero',
    senal: 'Se suman o se restan dos senos, o dos cosenos, de ángulos distintos, y no hay nada más.',
    regla: ['sen A + sen B = 2 sen ', F('A + B', '2'), '\u00a0·\u2005cos\u00a0', F('A − B', '2')],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos']), mas = rng.moneda(), [a, b] = rng.elegir(PARES[`${f}${mas ? '+' : '−'}`]), igual = !mas && rng.moneda();
      const nx = n => (n === 1 ? 'x' : `${n}x`), M = (a + b) / 2, D = (a - b) / 2, nombre = f === 'sen' ? 'senos' : 'cosenos';
      const [g, h] = f === 'sen' ? (mas ? ['sen', 'cos'] : ['cos', 'sen']) : (mas ? ['cos', 'cos'] : ['sen', 'sen']), men = f === 'cos' && !mas ? '−' : '';
      const pr = (y, i, z, j, s = men) => `${s}2 ${y} ${nx(i)} · ${z} ${nx(j)}`, [g2, h2] = f === 'sen' ? [h, g] : mas ? ['sen', 'sen'] : ['cos', 'cos'];
      const e0 = igual ? E([`${f} ${nx(a)}`], [`${f} ${nx(b)}`]) : E([`${f} ${nx(a)} ${mas ? '+' : '−'} ${f} ${nx(b)}`], ['0']), e1 = E([pr(g, M, h, D)], ['0']);
      const cero = (z, n) => donde(z, 0).concat(donde(z, 0).map(d => d + 360), donde(z, 0).map(d => d + 720), donde(z, 0).map(d => d + 1080)).map(d => d / n).filter(d => d < 180);
      const sols = juntar(cero(g, M), cero(h, D)), cual = f === 'sen' ? `una ${mas ? 'resta' : 'suma'} de senos` : `una ${mas ? 'resta' : 'suma'} de cosenos`;
      return { pide: 'Halla x en [0°; 180°⟩.', clave: `${f}${mas}${a}${b}${igual}`, expresion: e0.ec,
        pasos: [
          { pregunta: `¿Qué haces con los dos ${nombre}?`, opciones: [
            { texto: igual ? 'Pasarlos a un lado y volverlos producto' : `Volver producto la ${mas ? 'suma' : 'resta'}`, bien: true },
            { texto: mas ? `Sumar los ángulos: ${f}\u00a0${nx(a + b)}` : `Restar los ángulos: ${f}\u00a0${nx(a - b)}`, porque: `${f === 'sen' ? 'El seno' : 'El coseno'} no se reparte: ${mas ? 'sumar' : 'restar'} dos ${nombre} no es ${mas ? 'sumar' : 'restar'} sus ángulos.` },
            igual ? { texto: `Igualar los ángulos: ${nx(a)}\u00a0=\u00a0${nx(b)}`, porque: `Dos ángulos distintos pueden tener ${EL[f].replace('el', 'el mismo')}. Así pierdes soluciones.` }
              : { texto: `Dividir todo entre ${f}\u00a0${nx(b)}`, porque: `Los ángulos son distintos, así que ${f} ${nx(a)} no se simplifica con ${f} ${nx(b)}.` }] },
          { pregunta: '¿Qué producto sale?', opciones: [
            { ec: [pr(g, M, h, D)], bien: true },
            { ec: [pr(g, a + b, h, a - b)], porque: 'Van la mitad de la suma y la mitad de la resta de los ángulos.' },
            { ec: [pr(g2, M, h2, D, '')], porque: `Ese producto sale de ${cual}.` }],
          queda: { ec: e1.ec } },
          { pregunta: '¿Qué ecuaciones salen?', opciones: [
            { ec: [`${g} ${nx(M)} = 0  o  ${h} ${nx(D)} = 0`], bien: true },
            { ec: [`${g} ${nx(M)} = ${h} ${nx(D)}`], porque: 'Que los factores sean iguales no hace cero el producto. Uno de los dos tiene que valer 0.' },
            { ec: [`${g} ${nx(M)} = 0  y  ${h} ${nx(D)} = 0, a la vez`], porque: 'Basta con que un factor valga 0. No hace falta que pase en los dos a la vez.' }] }],
        cierre: { texto: `Cada factor da sus giros y se juntan sin repetir. ${grados(sols)}` },
        comprobar: () => mismas([e0, e1], sols, 180) };
    } };

  return { unidad: 'trigonometria.ecuaciones-trigonometricas', familias: [factor, cuadra, unaRazon, homogenea, doble, producto] };
});
