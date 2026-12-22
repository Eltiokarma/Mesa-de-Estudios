/* «Ver el camino» de trigonometria.funciones-trigonometricas-inversas (docs/ver-el-camino.md). Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, PI = Math.PI;
  const m = (marca, ...partes) => ({ marca, partes });
  const F = (n, d) => ({ frac: [String(n), String(d)] });
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const fr = (a, b) => { const d = mcd(a, b); return b / d === 1 ? String(a / d) : `${a / d}/${b / d}`; };
  // n·π/d en su forma más simple, como partes y como texto.
  const pi = (n, d = 1) => { const k = mcd(n, d) || 1, a = Math.abs(n / k), b = d / k, s = n < 0 ? '−' : '', t = `${a === 1 ? '' : a}π`; return n === 0 ? ['0'] : b === 1 ? [s + t] : [s, F(t, b)].filter(Boolean); };
  const piT = (n, d = 1) => { const k = mcd(n, d) || 1, a = Math.abs(n / k), b = d / k; return n === 0 ? '0' : `${n < 0 ? '−' : ''}${a === 1 ? '' : a}π${b === 1 ? '' : `/${b}`}`; };
  const ARC = { sen: 'arcsen', cos: 'arccos', tan: 'arctan' }, INV = { sen: Math.asin, cos: Math.acos, tan: Math.atan }, FN = { sen: Math.sin, cos: Math.cos, tan: Math.tan };
  const EL = { sen: 'el seno', cos: 'el coseno', tan: 'la tangente' };
  const TERNOS = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [20, 21, 29], [21, 20, 29]];

  const triangulo = { id: 'triangulo-del-arco', nombre: 'El triángulo que esconde el arco',
    senal: 'Una razón se aplica al arco de otra razón, como en cos(arcsen\u00a0u).',
    regla: ['θ = arcsen ', F('CO', 'H'), '   ·   ', 'sen θ = ', F('CO', 'H')],
    generar(rng) {
      const [co, ca, h] = rng.elegir(TERNOS), [f, g] = rng.elegir([['sen', 'cos'], ['sen', 'tan'], ['cos', 'sen'], ['cos', 'tan'], ['tan', 'sen'], ['tan', 'cos']]);
      const L = { CO: co, CA: ca, H: h }, R = { sen: ['CO', 'H'], cos: ['CA', 'H'], tan: ['CO', 'CA'] }, SEG = { CO: ['B', 'C'], CA: ['A', 'C'], H: ['A', 'B'] };
      const DI = { sen: 'frente a θ y en la hipotenusa', cos: 'junto a θ y en la hipotenusa', tan: 'frente a θ y junto a θ' };
      const p = { A: [0, 0], C: [ca, 0], B: [ca, co] }, [n, d] = R[f].map(k => L[k]), u = `${n}/${d}`, falta = ['CO', 'CA', 'H'].find(k => !R[f].includes(k)), x = L[falta];
      const pone = z => R[z].map((k, i) => ({ seg: SEG[k], largo: String([n, d][i]) }));
      const dato = z => ({ texto: `${n} ${DI[z].replace(' y ', ` y ${d} `)}`, dibuja: pone(z) });
      const quiza = z => ({ ...dato(z), porque: `Con esos lados, ${n}/${d} sería ${EL[z]} de θ. Aquí θ es un arco ${EL[f].slice(3)}: ${n}/${d} es su ${EL[f].slice(3)}.` });
      const orden = ['sen', 'cos', 'tan'].filter(z => z !== f), H = falta === 'H';
      const [a, b] = R[g].map(k => L[k]), ot = ['sen', 'cos', 'tan'].find(z => z !== f && z !== g), [c, e] = R[ot].map(k => L[k]);
      return { pide: `Halla ${g}(${ARC[f]}(${u})). En la figura, θ es el ángulo ${ARC[f]}(${u}).`, clave: `${co}-${ca}-${f}-${g}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'C'] }, { seg: ['C', 'B'] }, { seg: ['A', 'B'] }, { recto: ['A', 'C', 'B'] }, { ang: ['C', 'A', 'B'], t: 'θ' }] },
        pasos: [
          { pregunta: `¿Dónde van ${n} y ${d}?`, opciones: [{ ...dato(f), bien: true }, ...orden.map(quiza)], queda: { dibuja: pone(f) } },
          { pregunta: '¿Cuánto mide el lado que falta?', opciones: [
            { texto: `${x}, por Pitágoras`, bien: true },
            { texto: `${Math.abs(d - n)}, la resta de los otros dos`, porque: 'Los lados no se restan: se restan o se suman sus cuadrados.' },
            { texto: `${n + d}, la suma de los otros dos`, porque: H ? 'La hipotenusa es más corta que ir por los dos catetos.' : 'Sería más largo que la hipotenusa, y un cateto nunca lo es.' }],
          queda: { dibuja: [{ seg: SEG[falta], largo: String(x) }] } },
          { pregunta: `¿Cuánto vale ${g} θ?`, opciones: [
            { ec: [F(a, b)], bien: true },
            { ec: [F(b, a)], porque: `Está al revés: ${EL[g]} divide ${g === 'sen' ? 'el cateto opuesto entre la hipotenusa' : g === 'cos' ? 'el cateto adyacente entre la hipotenusa' : 'el cateto opuesto entre el adyacente'}.` },
            { ec: [F(c, e)], porque: `Es${ot === 'tan' ? 'a' : 'e'} es ${EL[ot]} de θ. Mira otra vez qué razón está afuera.` }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C'] }] } }],
        cierre: { texto: `El arco es un ángulo, y ${EL[g]} de ese ángulo se lee en el triángulo.`, ec: [`${g}(${ARC[f]} `, F(n, d), ') = ', F(a, b)] },
        comprobar: () => Math.abs(FN[g](INV[f](n / d)) - a / b) < 1e-12 && Math.abs(G.angulo(p.C, p.A, p.B) * PI / 180 - INV[f](n / d)) < 1e-9 };
    } };

  const PARES = [['arcsen', 'arccos', 1], ['arccos', 'arcsen', 1], ['arcsen', 'arccos', 1], ['arctan', 'arccot', 2]];
  // Números notables: su arco seno (s) y su arco coseno (c), en doceavos de π.
  const NOT = [{ U: F(1, 2), t: '1/2', v: 1 / 2, s: 2, c: 4 }, { U: { frac: [[{ raiz: ['2'] }], '2'] }, t: '√2/2', v: Math.SQRT1_2, s: 3, c: 3 }, { U: { frac: [[{ raiz: ['3'] }], '2'] }, t: '√3/2', v: Math.sqrt(3) / 2, s: 4, c: 2 }];
  const complemento = { id: 'arcos-que-se-completan', nombre: 'Dos arcos que se completan',
    senal: 'El mismo número está dentro de un arcsen y un arccos, o de un arctan y un arccot. Si cambia, no se completan.',
    regla: ['arcsen u + arccos u = ', F('π', '2'), '   ·   ', 'arctan u + arccot u = ', F('π', '2')],
    generar(rng) {
      // Uno de cada tres casos es una trampa: los números son distintos y los arcos no se completan.
      const trampa = rng.entero(1, 3) === 1, k = trampa ? 1 : rng.entero(2, 7), // la trampa va sin número delante: con raíces no cabe en 360 px
        [A, B, tipo] = rng.elegir(trampa ? PARES.slice(0, 2) : PARES);
      const rac = ([n, d]) => ({ U: F(n, d), t: `${n}/${d}`, v: n / d }), R = rng.elegir([[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [2, 7], [3, 7], [3, 8], [5, 9]]);
      const [p, q] = trampa ? rng.barajar(NOT).slice(0, 2) : Array(2).fill(tipo === 1 && rng.entero(1, 4) === 1 ? NOT[0] : rac(R));
      const x = A === 'arcsen' ? p.s : p.c, y = B === 'arcsen' ? q.s : q.c, v = trampa ? k * (x + y) * PI / 12 : k * PI / 2, sq = tipo === 1 ? 'sen² θ + cos² θ' : 'tan θ · cot θ';
      const dosA = (i, j) => `${piT(i, 12)} y ${piT(j, 12)}`;
      const primero = { pregunta: '¿Los dos arcos suman π/2?', opciones: [
        { texto: 'Sí: llevan el mismo número', ...(trampa ? { porque: `Los números son distintos: ${p.t} y ${q.t}. Los dos arcos suman π/2 solo con el mismo número.` } : { bien: true }) },
        { texto: 'No: los números son distintos', ...(trampa ? { bien: true } : { porque: `Es el mismo número, ${p.t}, en los dos arcos.` }) },
        { texto: `Sí: ${A} y ${B} siempre suman π/2`, porque: 'Solo si llevan el mismo número adentro. Primero hay que mirarlo.' }] };
      if (trampa) return { pide: 'Calcula el valor exacto, sin calculadora.', clave: `t${A}${k}${p.t}${q.t}`, vale: () => v,
        expresion: [m('a', `${A}\u00a0`, p.U), ' + ', m('b', `${B}\u00a0`, q.U)],
        pasos: [primero,
          { pregunta: '¿Cuánto mide cada arco?', opciones: [
            { texto: dosA(x, y), bien: true },
            { texto: dosA(6 - x, 6 - y), porque: 'Cada ángulo quedó con el arco del otro. Revisa cuál es arcsen y cuál es arccos.' },
            { texto: dosA(3, 3), porque: 'Los dos medirían π/4 solo si el número fuera √2/2 en ambos.' }],
          queda: { ec: [...pi(x, 12), ' + ', ...pi(y, 12)], vale: () => v } }],
        cierre: { texto: 'Con números distintos no hay atajo: cada arco se halla con su valor notable.', ec: [...pi(x, 12), ' + ', ...pi(y, 12), ' = ', ...pi(x + y, 12)] } };
      const u = p.v;
      return { pide: 'Calcula el valor exacto, sin calculadora.', clave: `${A}${k}${p.t}`, vale: () => v,
        ...(tipo === 2 ? { noSeLee: 'el lector del núcleo no tiene arccot' } : {}),
        expresion: [m('a', `${k}\u00a0${A}\u00a0`, p.U), ' + ', m('b', `${k}\u00a0${B}\u00a0`, p.U)],
        pasos: [
          { ...primero, queda: { ec: [`${k} (${A} `, p.U, ` + ${B} `, p.U, ')'], vale: () => k * (tipo === 1 ? Math.asin(u) + Math.acos(u) : Math.atan(u) + Math.atan(1 / u)) } },
          { pregunta: '¿Cuánto suman esos dos arcos?', opciones: [
            { ec: pi(1, 2), bien: true, vale: () => v },
            { ec: ['π'], vale: () => k * PI, porque: 'Son los dos ángulos agudos de un triángulo rectángulo. Entre los dos hacen un ángulo recto, no dos.' },
            { ec: ['1'], vale: () => k, porque: `${sq} sí da 1, pero aquí se suman ángulos, no razones.` }],
          queda: { ec: [`${k} · `, F('π', '2')], vale: () => v } }],
        cierre: { texto: 'Con el mismo número no importa cuánto mide cada arco: juntos hacen π/2.', ec: [`${k} · `, F('π', '2'), ' = ', ...pi(k, 2)] } };
    } };

  const reciprocos = { id: 'arcotangentes-reciprocos', nombre: 'Dos recíprocos en un mismo triángulo',
    senal: 'Se suman dos arcos tangentes, y un número es el recíproco del otro.',
    regla: ['arctan u + arctan ', F('1', 'u'), ' = ', F('π', '2'), '   ·   ', 'u > 0'],
    generar(rng) {
      let [a, b] = rng.elegir([[2, 1], [3, 1], [4, 1], [3, 2], [4, 3], [5, 2], [5, 3], [5, 4], [7, 3], [7, 4], [7, 5]]); if (rng.moneda()) [a, b] = [b, a];
      const t1 = fr(a, b), t2 = fr(b, a), ar = t => (t.includes('/') ? `arctan(${t})` : `arctan ${t}`), p = { A: [0, 0], C: [b, 0], B: [b, a] };
      const pone = (x, y) => [{ seg: ['B', 'C'], largo: String(x) }, y[0] === 'H' ? { seg: ['A', 'B'], largo: String(y[1]) } : { seg: ['A', 'C'], largo: String(y[1]) }];
      return { pide: `Halla ${ar(t1)} + ${ar(t2)}. En la figura, α es ${ar(t1)}.`, clave: `${a}/${b}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'C'] }, { seg: ['C', 'B'] }, { seg: ['A', 'B'] }, { recto: ['A', 'C', 'B'] }, { ang: ['C', 'A', 'B'], t: 'α' }] },
        pasos: [
          { pregunta: '¿Qué lados le pones al triángulo?', opciones: [
            { texto: `${a} frente a α y ${b} junto a α`, bien: true, dibuja: pone(a, ['CA', b]) },
            { texto: `${b} frente a α y ${a} junto a α`, dibuja: pone(b, ['CA', a]), porque: `Así la tangente de α sería ${t2}. La tangente divide el opuesto entre el adyacente.` },
            { texto: `${a} frente a α y ${b} en la hipotenusa`, dibuja: pone(a, ['H', b]), porque: 'La tangente no usa la hipotenusa: solo los dos catetos.' }],
          queda: { dibuja: pone(a, ['CA', b]) } },
          { pregunta: `En el mismo triángulo, ¿dónde está ${ar(t2)}?`, opciones: [
            { texto: 'En B, el otro ángulo agudo', bien: true, dibuja: [{ ang: ['A', 'B', 'C'], raya: 2 }] },
            { texto: 'En A, junto con α', dibuja: [{ ang: ['C', 'A', 'B'], raya: 2 }], porque: `La tangente del ángulo A es ${t1}. Busca el ángulo que tiene ${b} enfrente.` },
            { texto: 'En C, el ángulo recto', dibuja: [{ ang: ['A', 'C', 'B'], raya: 2 }], porque: 'Un ángulo recto no tiene tangente. El arco tangente siempre da menos de π/2.' }],
          queda: { dibuja: [{ ang: ['A', 'B', 'C'], t: 'β' }] } },
          { pregunta: '¿Cuánto suman α y β?', opciones: [
            { ec: pi(1, 2), bien: true },
            { ec: ['π'], porque: 'π es la suma de los tres ángulos. Falta quitar el ángulo recto.' },
            { ec: pi(1, 4), porque: 'π/4 es un solo ángulo cuando los dos catetos son iguales. Aquí se suman los dos agudos.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C'] }] } }],
        cierre: { texto: 'Los dos arcos son los ángulos agudos del mismo triángulo rectángulo.', ec: ['α + β = ', F('π', '2')] },
        comprobar: () => Math.abs(Math.atan(a / b) + Math.atan(b / a) - PI / 2) < 1e-12 && Math.abs(G.angulo(p.A, p.B, p.C) * PI / 180 - Math.atan(b / a)) < 1e-9 };
    } };

  // Parejas [n1, d1, n2, d2] cuya suma (o resta) tiene tangente 1 o −1.
  const SUMAS = [[1, 2, 1, 3], [2, 3, 1, 5], [3, 4, 1, 7], [3, 5, 1, 4], [4, 5, 1, 9], [2, 5, 3, 7], [5, 6, 1, 11]], RESTAS = [[2, 1, 1, 3], [3, 1, 1, 2], [4, 1, 3, 5], [5, 1, 2, 3], [7, 1, 3, 4], [3, 2, 1, 5]], GRANDES = [[2, 1, 3, 1], [5, 1, 3, 2], [4, 1, 5, 3], [7, 1, 4, 3], [6, 1, 7, 5]];
  const sumaArcos = { id: 'suma-de-arcotangentes', nombre: 'La tangente de toda la suma',
    senal: 'Se suman o se restan dos arcos tangentes, y los números no son recíprocos.',
    regla: ['tan(α + β) = ', { frac: ['tan α + tan β', '1 − tan α · tan β'] }],
    generar(rng) {
      const tipo = rng.elegir(['suma', 'suma', 'resta', 'grande', 'grande']); let [a, b, c, d] = rng.elegir({ suma: SUMAS, resta: RESTAS, grande: GRANDES }[tipo]);
      if (tipo !== 'resta' && rng.moneda()) [a, b, c, d] = [c, d, a, b];
      const mas = tipo !== 'resta', w = mas ? '+' : '−', o = mas ? '−' : '+', p = a / b, q = c / d, x = fr(a, b), y = fr(c, d), P = b === 1 ? x : F(a, b), Q = d === 1 ? y : F(c, d);
      const v = Math.atan(p) + (mas ? 1 : -1) * Math.atan(q), neg = tipo === 'grande', S = fr(a * d + (mas ? 1 : -1) * c * b, b * d);
      const sg = mas ? 1 : -1, qf = (n, dn) => { const z = mcd(n, dn), t = Math.abs(n / z), e = dn / z; return [n < 0 ? '−' : '', e === 1 ? String(t) : F(t, e)].filter(Boolean); };
      const opT = s2 => [{ frac: [[P, ` ${w} `, Q], [`1 ${s2} `, P, ' · ', Q]] }];
      return { pide: 'Calcula el valor exacto, sin calculadora.', clave: `${x}${w}${y}`, vale: () => v,
        expresion: ['arctan ', P, ` ${w} arctan `, Q],
        pasos: [
          { pregunta: `¿Qué haces con la ${mas ? 'suma' : 'resta'}?`, opciones: [
            { texto: `Hallar la tangente de toda la ${mas ? 'suma' : 'resta'}`, bien: true },
            { texto: `Juntar los números: arctan ${S.includes('/') ? `(${S})` : S}`.replace('arctan (', 'arctan('), vale: () => Math.atan(p + (mas ? q : -q)), porque: 'El arco tangente no se reparte: los ángulos se suman, los números de adentro no.' },
            { texto: 'Decir que vale π/2', vale: () => PI / 2, porque: mas ? `Eso pasa con dos recíprocos, y ${x} por ${y} no da 1.` : 'Eso pasa al sumar los arcos de dos recíprocos. Aquí se restan.' }] },
          { pregunta: `Los números son las tangentes de cada arco. ¿Cuánto vale la de la ${mas ? 'suma' : 'resta'}?`, opciones: [
            { ec: opT(o), bien: true },
            { ec: opT(w), porque: `El signo de abajo es contrario al de arriba: aquí abajo va un ${mas ? 'menos' : 'más'}.` },
            { ec: [P, ` ${w} `, Q], porque: 'Las tangentes no se suman ni se restan de frente: falta el denominador.' }] },
          { pregunta: `Esa tangente sale ${neg ? '−1' : '1'}. ¿Qué ángulo es?`, opciones: neg ? [
            { ec: pi(3, 4), bien: true, vale: () => 3 * PI / 4 },
            { ec: pi(-1, 4), vale: () => -PI / 4, porque: 'Los dos arcos son positivos, así que su suma no puede ser negativa.' },
            { ec: pi(1, 4), vale: () => PI / 4, porque: 'La tangente de π/4 es 1, y aquí salió −1.' }] : [
            { ec: pi(1, 4), bien: true, vale: () => PI / 4 },
            { ec: pi(5, 4), vale: () => 5 * PI / 4, porque: `Cada arco es menor que π/2, así que la ${mas ? 'suma' : 'resta'} no llega a π.` },
            { ec: ['1'], vale: () => 1, porque: 'Ese es el valor de la tangente. Se pide el ángulo.' }],
          queda: { ec: neg ? pi(3, 4) : pi(1, 4), vale: () => (neg ? 3 : 1) * PI / 4 } }],
        // La cuenta que el paso 3 da por hecha: arriba y abajo sale el mismo número, salvo el signo.
        cierre: { texto: neg ? 'Arriba y abajo sale el mismo número con signos contrarios: la tangente es −1. La suma es positiva y menor que π, así que es 3π/4.' : 'Arriba y abajo sale el mismo número: la tangente es 1. El ángulo es menor que π/2, así que es π/4.',
          ec: [{ frac: [qf(a * d + sg * c * b, b * d), qf(b * d - sg * a * c, b * d)] }, ` = ${neg ? '−1' : '1'}`] } };
    } };

  const RAMA = { sen: 'de −π/2 a π/2', cos: 'de 0 a π', tan: 'de −π/2 a π/2, sin los bordes' };
  const rama = { id: 'dentro-o-fuera-de-la-rama', nombre: 'Antes de cancelar, mira la rama',
    senal: 'Un arco se aplica a su misma razón: arcsen de un seno, arccos de un coseno, arctan de una tangente.',
    regla: ['arcsen(sen θ) = θ, solo si θ está en la rama'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan']), d = rng.elegir([5, 7, 8, 9, 10]), n = rng.elegir([1, 2, 3].filter(z => 2 * z < d && mcd(z, d) === 1)), dentro = rng.entero(1, 10) <= 3;
      // a = nπ/d es agudo. θ y la respuesta van en múltiplos de π/d.
      const casos = { sen: dentro ? [[n, n, d - n, -n]] : [[d - n, n, d - n, -n], [d + n, -n, d + n, n]], cos: dentro ? [[d - n, d - n, d + n, n]] : [[d + n, d - n, d + n, n], [2 * d - n, n, 2 * d - n, d - n], [-n, n, -n, d - n]], tan: dentro ? [[n, n, d + n, -n]] : [[d - n, -n, d - n, n], [d + n, n, d + n, -n]] };
      const [t, r, fuera, op] = rng.elegir(casos[f]), v = r * PI / d, T = piT(t, d), A = ARC[f], es = f === 'tan' ? 'la misma tangente' : `el mismo ${EL[f].slice(3)}`;
      return { pide: 'Calcula el valor exacto.', clave: `${f}${t}/${d}`, vale: () => v,
        expresion: [m('a', `${A}(`, m('b', `${f} `, ...pi(t, d)), ')')],
        pasos: [
          { pregunta: '¿Se cancelan el arco y la razón?', opciones: [
            { texto: 'Sí: el ángulo está en la rama', ...(dentro ? { bien: true } : { porque: `La rama del ${A} va ${RAMA[f]}, y ${T} es ${t < 0 ? 'menor que 0' : `mayor que ${f === 'cos' ? 'π' : 'π/2'}`}.` }) },
            { texto: 'No: el ángulo no está en la rama', ...(dentro ? { porque: `La rama del ${A} va ${RAMA[f]}, y ${T} sí está ahí.` } : { bien: true }) },
            { texto: 'Sí: un arco siempre deshace su razón', porque: `Un arco solo devuelve ángulos de su rama, ${RAMA[f]}. Primero hay que mirar dónde está ${T}.` }] },
          { pregunta: `¿Qué ángulo de la rama tiene ${es} que ${T}?`, opciones: [
            { ec: pi(r, d), bien: true, vale: () => v },
            { ec: pi(fuera, d), vale: () => fuera * PI / d, porque: `Tiene ${es}, pero no está en la rama, que va ${RAMA[f]}.` },
            { ec: pi(op, d), vale: () => op * PI / d, porque: `Está en la rama, pero su ${EL[f].slice(3)} tiene el signo contrario.` }],
          queda: { ec: pi(r, d), vale: () => v } }],
        cierre: { texto: dentro ? 'El ángulo ya estaba en la rama, así que el arco lo devuelve igual.' : `El arco devuelve el ángulo de la rama que tiene ${es}, no el que entró.` } };
    } };

  const rango = { id: 'rango-por-capas', nombre: 'El rango sale de afuera',
    senal: 'Piden el rango de un arco multiplicado por un número y con otro sumado.',
    regla: ['arcsen: [−', F('π', '2'), '; ', F('π', '2'), ']', '   ·   ', 'arccos: [0; π]', '   ·   ', 'arctan: ⟨−', F('π', '2'), '; ', F('π', '2'), '⟩'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan']), k = rng.elegir([2, 3, 4, -2, -3]), s = rng.elegir([1, 2, -1, -2, 4]), b = rng.entero(2, 5), c = rng.elegir([1, 2, 3, -1, -2, -3]);
      const [lo, hi] = f === 'cos' ? [0, 2] : [-1, 1], [ab, ce] = f === 'tan' ? ['⟨', '⟩'] : ['[', ']'];   // en múltiplos de π/2
      const iv = (x, y, A = ab, C = ce) => [A, ...pi(Math.min(x, y), 2), '; ', ...pi(Math.max(x, y), 2), C];
      const dentro = `${b}x\u00a0${c < 0 ? '−' : '+'}\u00a0${Math.abs(c)}`, S = [...pi(Math.abs(s), 2)], R = [k * lo + s, k * hi + s], A = ARC[f];
      return { pide: 'Halla el rango de la función.', clave: `${f}${k}${s}${b}${c}`,
        expresion: [`y\u00a0=\u00a0${k < 0 ? '−' : ''}${Math.abs(k)}\u00a0`, m('a', `${A}(`, m('b', dentro), ')'), s < 0 ? ' − ' : ' + ', m('c', ...S)],
        pasos: [
          { pregunta: '¿Qué miras primero para hallar el rango?', opciones: [
            { texto: `Los ángulos que devuelve el ${A}`, marca: 'a', bien: true },
            { texto: `Lo que está dentro del arco: ${dentro}`, marca: 'b', porque: 'Lo de adentro decide el dominio, los x que se pueden poner. El rango son los y que salen.' },
            { texto: `El número ${s < 0 ? 'que se resta' : 'que se suma'} al final de todo`, marca: 'c', porque: 'Ese número corre los bordes, pero primero hay que saber cuáles son.' }] },
          { pregunta: `¿Entre qué valores está ${A}(${dentro})?`, opciones: [
            { ec: iv(lo, hi), bien: true },
            { ec: f === 'cos' ? iv(-1, 1) : iv(0, 2, '[', ']'), porque: `Esa es la rama del ${f === 'cos' ? 'arcsen' : 'arccos'}. La del ${A} va ${RAMA[f]}.` },
            { ec: ['[−1; 1]'], porque: f === 'tan' ? 'El arco tangente devuelve ángulos, y sus bordes llevan π.' : 'De −1 a 1 va el número que entra. Lo que sale es un ángulo.' }] },
          { pregunta: '¿Cuál es el rango de y?', opciones: [
            { ec: iv(...R), bien: true },
            { ec: iv(k * lo, k * hi), porque: `Falta ${s < 0 ? 'restar' : 'sumar'} ${piT(Math.abs(s), 2)}: eso corre los dos bordes.` },
            { ec: iv(k * (lo + s), k * (hi + s)), porque: `El ${k < 0 ? '−' : ''}${Math.abs(k)} multiplica solo al arco, no al número que va al final.` }] }],
        cierre: { texto: k < 0 ? 'Como el arco va multiplicado por un negativo, el borde mayor pasa a ser el menor.' : 'Los bordes del arco se multiplican y después se corren.' },
        // El rango medido sobre la función: se recorre el dominio y se miran el menor y el mayor valor.
        comprobar: () => { let x0 = Infinity, x1 = -Infinity; for (let i = 0; i <= 4000; i++) { const e = f === 'tan' ? Math.tan((i / 4000 - 0.5) * PI * 0.999999) : i / 2000 - 1, x = (e - c) / b, y = k * INV[f](Math.max(-1e12, f === 'tan' ? b * x + c : Math.min(1, Math.max(-1, b * x + c)))) + s * PI / 2; x0 = Math.min(x0, y); x1 = Math.max(x1, y); }
          return Math.abs(x0 - Math.min(...R) * PI / 2) < 1e-4 && Math.abs(x1 - Math.max(...R) * PI / 2) < 1e-4; } };
    } };

  return { unidad: 'trigonometria.funciones-trigonometricas-inversas', familias: [triangulo, rama, complemento, reciprocos, sumaArcos, rango] };
});
