/* «Ver el camino» de trigonometria.triangulos-oblicuangulos (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino;
  const X = { v: 'c-h', t: 'x' };
  const igual = (a, b) => Math.abs(a - b) < 1e-6;
  const gr = n => `${n}°`, RAD = Math.PI / 180;
  const F = (n, d) => ({ frac: [n, d] }), C2 = t => ({ sup: [String(t), '2'] });
  // Medida exacta de los ángulos notables: 37° y 53° son los del triángulo 3-4-5.
  const REAL = { 30: 30 * RAD, 37: Math.atan(3 / 4), 45: 45 * RAD, 53: Math.atan(4 / 3), 60: 60 * RAD };
  // Lado opuesto a un ángulo notable cuando el diámetro circunscrito mide 10k.
  const LADO = { 30: [5, 1], 37: [6, 1], 45: [5, 2], 53: [8, 1], 60: [5, 3] };
  const lado = (g, k) => ({ v: LADO[g][0] * k * Math.sqrt(LADO[g][1]), t: `${LADO[g][0] * k}${LADO[g][1] > 1 ? `√${LADO[g][1]}` : ''}` });

  // ---------- 1. Completar la pareja (ley de senos) ----------
  const pareja = { id: 'pareja-lado-angulo', nombre: 'Completa la pareja lado-ángulo',
    senal: 'Conoces dos ángulos y un solo lado.',
    regla: [F('a', 'sen A'), ' = ', F('b', 'sen B'), ' = ', F('c', 'sen C')],
    generar(rng) {
      let a, b; do { a = rng.elegir([30, 30, 37, 45, 53, 60]); b = rng.elegir([30, 37, 45, 53, 60]); } while (a === b || a + b === 90);
      const c = 180 - a - b, k = rng.entero(1, 4), A = lado(a, k), B = lado(b, k), gc = Math.PI - REAL[a] - REAL[b];
      const p = { B: [0, 0], C: [A.v, 0], A: G.polar([0, 0], 10 * k * Math.sin(gc), REAL[b] / RAD) }; p.H = G.pie(p.A, p.B, p.C);
      return { pide: 'Halla el lado x.', clave: `${a}-${b}-${k}`,
        figura: { puntos: p, refleja: false, dibujo: [{ seg: ['B', 'C'], largo: A.t }, { seg: ['C', 'A'], largo: 'x' }, { seg: ['A', 'B'] }, { ang: ['A', 'B', 'C'], t: gr(b) }, { ang: ['A', 'C', 'B'], t: gr(c) }] },
        pasos: [
          { pregunta: '¿Qué dato hallas primero?', opciones: [
            { texto: `El ángulo A, opuesto al lado ${A.t}`, bien: true, dibuja: [{ ang: ['B', 'A', 'C'], raya: 2 }] },
            { texto: 'El lado AB, opuesto al ángulo de C', dibuja: [{ seg: ['A', 'B'] }], porque: `AB tampoco sale sin una pareja completa. Falta el ángulo que está frente a ${A.t}.` },
            { texto: 'El lado AC, por la ley de cosenos', dibuja: [{ seg: ['A', 'C'] }], porque: 'La ley de cosenos necesita al menos dos lados, y aquí hay uno solo.' }],
          queda: { dibuja: [{ ang: ['B', 'A', 'C'], t: gr(a) }] } },
          { pregunta: '¿Con qué ángulo va el lado x?', opciones: [
            { texto: `Con el de ${b}°, que está al frente`, bien: true, dibuja: [{ ang: ['A', 'B', 'C'], raya: 2 }] },
            { texto: `Con el de ${c}°, que está al lado`, dibuja: [{ ang: ['A', 'C', 'B'], raya: 2 }], porque: 'x es uno de los lados de ese ángulo. Su pareja es el ángulo que no toca.' },
            { texto: `Con el de ${a}°, que está arriba de x`, dibuja: [{ ang: ['B', 'A', 'C'], raya: 2 }], porque: `Ese ángulo ya tiene su pareja: el lado ${A.t}.` }].map(o => (o.texto.includes('arriba') ? { ...o, texto: `Con el de ${a}°, el que acabas de hallar` } : o)),
          queda: { dibuja: [{ seg: ['A', 'C'] }, { ang: ['A', 'B', 'C'], raya: 2 }] } },
          { pregunta: '¿Qué igualdad escribes?', opciones: [
            { ec: [F([X], `sen ${b}°`), ' = ', F(A.t, `sen ${a}°`)], bien: true },
            { ec: [F([X], `sen ${a}°`), ' = ', F(A.t, `sen ${b}°`)], porque: 'Los senos están cambiados: cada lado va sobre el seno del ángulo que tiene al frente.' },
            { ec: [F([X], gr(b)), ' = ', F(A.t, gr(a))], porque: 'Los lados no son proporcionales a los ángulos, sino a sus senos.' }] }],
        cierre: { texto: 'Con una pareja completa, la ley de senos da cualquier otro lado.', ec: [X, ` = ${A.t} · `, F(`sen ${b}°`, `sen ${a}°`), ` = ${B.t}`] },
        comprobar: () => igual(G.dist(p.A, p.C), B.v) && igual(G.dist(p.B, p.C), A.v) && Math.abs(G.angulo(p.A, p.C, p.B) - c) < 0.5 };
    } };

  // ---------- 2. El diámetro que hace un ángulo recto ----------
  const diametro = { id: 'diametro-circunscrito', nombre: 'El diámetro que hace un ángulo recto',
    senal: 'Un triángulo inscrito tiene un lado y su ángulo opuesto, y piden el radio.',
    regla: [F('a', 'sen A'), ' = 2R'],
    generar(rng) {
      const a = rng.elegir([30, 37, 45, 53, 60]), k = rng.entero(1, 6), L = lado(a, k), R = 5 * k, g = REAL[a] / RAD, off = rng.entero(5, 32), O = [0, 0];
      const p = { O, B: G.polar(O, R, 270 - g), C: G.polar(O, R, 270 + g), D: G.polar(O, R, 90 - g), A: G.polar(O, R, 90 + off) }; p.H = G.pie(p.A, p.B, p.C);
      return { pide: `BC mide ${L.t}. Halla el radio de la circunferencia de centro O.`, clave: `${a}-${k}-${off}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', R] }, { seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['A', 'C'] }, { ang: ['B', 'A', 'C'], t: gr(a) }, { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El diámetro BD y la cuerda CD', bien: true, dibuja: [{ seg: ['B', 'D'] }, { seg: ['C', 'D'] }] },
            { texto: 'La altura AH, que baja hasta el lado BC', dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }], porque: `La altura parte el ángulo de ${a}° en dos que no conoces, y no pasa por el centro.` },
            { texto: 'El radio OA', dibuja: [{ seg: ['O', 'A'] }], porque: 'OA no toca a BC, que es el único lado conocido.' }],
          queda: { dibuja: [{ seg: ['B', 'D'] }, { seg: ['C', 'D'] }] } },
          { pregunta: '¿Dónde quedó un ángulo recto?', opciones: [
            { texto: 'En C, porque BD es un diámetro', bien: true, dibuja: [{ recto: ['B', 'C', 'D'] }] },
            { texto: 'En D, donde el diámetro toca la circunferencia', dibuja: [{ ang: ['B', 'D', 'C'], raya: 2 }], porque: 'El ángulo de D abarca el arco BC, que no llega a media circunferencia.' },
            { texto: 'En B, donde el diámetro toca al lado BC', dibuja: [{ ang: ['C', 'B', 'D'], raya: 2 }], porque: 'El ángulo de B abarca el arco CD, que no llega a media circunferencia.' }],
          queda: { dibuja: [{ poli: ['B', 'C', 'D'] }, { recto: ['B', 'C', 'D'] }] } },
          { pregunta: '¿Cuánto mide el ángulo D?', opciones: [
            { texto: `${a}°, porque abarca el mismo arco BC que A`, bien: true },
            a === 30 ? { texto: '150°, porque suma 180° con el ángulo que está en A', porque: 'Suman 180° los ángulos que abarcan arcos opuestos. A y D abarcan el mismo arco.' }
              : { texto: `${2 * a}°, porque es el doble del ángulo que está en A`, porque: 'El doble lo tiene el ángulo con vértice en O. D está en la circunferencia, igual que A.' },
            a === 45 ? { texto: '135°, porque suma 180° con el ángulo que está en A', porque: 'Suman 180° los ángulos que abarcan arcos opuestos. A y D abarcan el mismo arco.' }
              : { texto: `${90 - a}°, porque completa 90° con el ángulo que está en A`, porque: 'A y D no son ángulos del mismo triángulo rectángulo. Mira qué arco abarca cada uno.' }],
          queda: { dibuja: [{ ang: ['B', 'D', 'C'], t: gr(a) }] } }],
        cierre: { texto: 'En BCD, el lado BC es el opuesto y el diámetro es la hipotenusa.', ec: [`sen ${a}° = `, F(L.t, '2R'), `  ⇒  R = ${R}`] },
        comprobar: () => igual(G.dist(p.B, p.C), L.v) && igual(G.dist(p.B, p.D), 2 * R) && igual(G.angulo(p.B, p.D, p.C), G.angulo(p.B, p.A, p.C)) };
    } };

  // ---------- 3 y 4. Ley de cosenos ----------
  // Por ángulo A: [b, c, a] enteros, con a opuesto. Sin los que son triángulos rectángulos.
  const TRIOS = {
    37: [[7, 20, 15], [11, 20, 13], [20, 21, 13]], 53: [[4, 15, 13], [10, 21, 17], [14, 15, 13]],
    60: [[3, 8, 7], [5, 8, 7], [6, 16, 14], [7, 15, 13], [8, 15, 13], [10, 16, 14], [15, 24, 21], [16, 21, 19]],
    120: [[3, 5, 7], [5, 16, 19], [6, 10, 14], [7, 8, 13], [9, 15, 21], [11, 24, 31], [12, 20, 28], [14, 16, 26]],
    127: [[7, 15, 20], [9, 10, 17], [18, 20, 34]] };
  const COS = { 37: ['4', '5'], 53: ['3', '5'], 60: ['1', '2'], 120: ['1', '2'], 127: ['3', '5'] };
  const trio = rng => { const g = +rng.elegir(['37', '53', '60', '60', '120', '120', '127']), t = rng.elegir(TRIOS[g]), [b, c] = rng.moneda() ? [t[0], t[1]] : [t[1], t[0]]; return { g, b, c, a: t[2] }; };

  const comprendido = { id: 'dos-lados-y-el-angulo', nombre: 'Dos lados y el ángulo que forman',
    senal: 'Conoces dos lados y el ángulo que hay entre ellos.',
    regla: [C2('a'), ' = ', C2('b'), ' + ', C2('c'), ' − 2bc · cos A'],
    generar(rng) {
      const { g, b, c, a } = trio(rng), p = G.triangulo(a, b, c), obt = g > 90;
      return { pide: 'Halla el lado x.', clave: `${g}-${b}-${c}`,
        figura: { puntos: p, refleja: false, dibujo: [{ seg: ['B', 'C'], largo: 'x' }, { seg: ['C', 'A'], largo: String(b) }, { seg: ['A', 'B'], largo: String(c) }, { ang: ['B', 'A', 'C'], t: gr(g) }] },
        pasos: [
          { pregunta: '¿Qué usas con estos datos?', opciones: [
            { texto: 'La ley de cosenos', bien: true },
            { texto: 'La ley de senos', porque: `Falta una pareja completa: frente al ángulo de ${g}° está x, que no conoces.` },
            { texto: 'El teorema de Pitágoras', porque: `Pitágoras pide un ángulo de 90°, y el que forman los dos lados mide ${g}°.` }] },
          { pregunta: '¿Qué lado queda solo al escribirla?', opciones: [
            { texto: `x, porque está frente al ángulo de ${g}°`, bien: true, dibuja: [{ seg: ['B', 'C'] }] },
            { texto: `${Math.max(b, c)}, porque es el mayor de los dos lados conocidos`, dibuja: [{ seg: b > c ? ['A', 'C'] : ['A', 'B'] }], porque: 'No importa cuál es mayor. Queda solo el lado que está frente al ángulo conocido.' },
            { texto: `${Math.min(b, c)}, porque es el menor de los dos lados conocidos`, dibuja: [{ seg: b > c ? ['A', 'B'] : ['A', 'C'] }], porque: 'No importa cuál es menor. Queda solo el lado que está frente al ángulo conocido.' }],
          queda: { dibuja: [{ seg: ['B', 'C'] }] } },
          { pregunta: `¿Qué hace el término con cos ${g}°?`, opciones: [
            { texto: 'Resta, porque el coseno es positivo', bien: !obt, porque: 'Con un ángulo obtuso, el coseno es negativo, y menos por menos da más.' },
            { texto: 'Suma, porque el coseno es negativo', bien: obt, porque: 'Con un ángulo agudo, el coseno es positivo, y el término se resta.' },
            { texto: 'Desaparece, porque el coseno es cero', porque: 'El coseno vale cero solo con 90°. En ese caso quedaría Pitágoras.' }].map(o => { if (o.bien) delete o.porque; else delete o.bien; return o; }) }],
        cierre: { texto: obt ? 'Con el ángulo obtuso, x es mayor de lo que daría Pitágoras.' : 'Con el ángulo agudo, x es menor de lo que daría Pitágoras.',
          ec: [C2('x'), ' = ', C2(b), ' + ', C2(c), ` ${obt ? '+' : '−'} 2 · ${b} · ${c} · `, F(...COS[g]), `  ⇒  x = ${a}`] },
        comprobar: () => igual(G.dist(p.B, p.C), a) && Math.abs(G.angulo(p.B, p.A, p.C) - g) < 0.2 };
    } };

  const tresLados = { id: 'tres-lados', nombre: 'Tres lados y un ángulo',
    senal: 'Conoces los tres lados y piden un ángulo.',
    regla: ['cos A = ', F([C2('b'), ' + ', C2('c'), ' − ', C2('a')], '2bc')],
    generar(rng) {
      const { g, b, c, a } = trio(rng), p = G.triangulo(a, b, c), obt = g > 90, s = b * b + c * c, n = (s - a * a);
      return { pide: 'Halla el ángulo x.', clave: `${g}-${b}-${c}`,
        figura: { puntos: p, refleja: false, dibujo: [{ seg: ['B', 'C'], largo: String(a) }, { seg: ['C', 'A'], largo: String(b) }, { seg: ['A', 'B'], largo: String(c) }, { ang: ['B', 'A', 'C'], t: 'x' }] },
        pasos: [
          { pregunta: '¿Qué usas con estos datos?', opciones: [
            { texto: 'La ley de cosenos', bien: true },
            { texto: 'La ley de senos', porque: 'Hay tres lados, pero ningún ángulo: no tienes una pareja completa.' },
            { texto: 'El teorema de Pitágoras', porque: 'Pitágoras relaciona lados cuando ya sabes que un ángulo mide 90°.' }] },
          { pregunta: '¿Qué lado queda solo al escribirla?', opciones: [
            { texto: `${a}, porque está frente a x`, bien: true, dibuja: [{ seg: ['B', 'C'] }] },
            { texto: `${b}, porque forma el ángulo x`, dibuja: [{ seg: ['A', 'C'] }], porque: 'Los dos lados que forman x van juntos en el producto. Solo queda el del frente.' },
            { texto: `${c}, porque forma el ángulo x`, dibuja: [{ seg: ['A', 'B'] }], porque: 'Los dos lados que forman x van juntos en el producto. Solo queda el del frente.' }],
          queda: { dibuja: [{ seg: ['B', 'C'] }] } },
          { pregunta: `${b}² + ${c}² = ${s} y ${a}² = ${a * a}. ¿Cómo es x?`, opciones: [
            { texto: `Agudo, porque ${a * a} es menor que ${s}`, bien: !obt, porque: `Es al revés: ${a * a} pasa de ${s}, así que el ángulo se abrió más de 90°.` },
            { texto: `Obtuso, porque ${a * a} es mayor que ${s}`, bien: obt, porque: `Es al revés: ${a * a} no llega a ${s}, así que el ángulo se cerró menos de 90°.` },
            { texto: `Recto, porque ${a * a} es igual a ${s}`, porque: `Los dos números son distintos: ${a * a} y ${s}.` }].map(o => {
            const cierto = o.texto.startsWith('Agudo') ? a * a < s : o.texto.startsWith('Obtuso') ? a * a > s : false;
            if (cierto) return { texto: o.texto, bien: true };
            return { texto: o.texto, porque: o.texto.startsWith('Recto') ? o.porque : `${a * a} es ${a * a > s ? 'mayor' : 'menor'} que ${s}: el ángulo ${a * a > s ? 'pasa de' : 'no llega a'} 90°.` }; }) }],
        cierre: { texto: obt ? 'El coseno sale negativo: x es el suplemento de un ángulo notable.' : 'El coseno sale positivo: x es un ángulo notable.',
          ec: ['cos x = ', F(`${s} − ${a * a}`, `2 · ${b} · ${c}`), obt ? ' = −' : ' = ', F(...COS[g]), '  ⇒  ', X, ` = ${g}°`] },
        comprobar: () => Math.abs(G.angulo(p.B, p.A, p.C) - g) < 0.2 && Math.sign(n) === (obt ? -1 : 1) };
    } };

  // ---------- 5. La base, suma de dos sombras ----------
  const sombras = { id: 'suma-de-sombras', nombre: 'La base, suma de dos sombras',
    senal: 'Se suman dos productos: un lado por el coseno del ángulo que forma con la base.',
    regla: ['c = a · cos B + b · cos A'],
    generar(rng) {
      const [P, Q, R] = rng.elegir([['A', 'B', 'C'], ['B', 'C', 'A'], ['C', 'A', 'B'], ['A', 'C', 'B'], ['B', 'A', 'C']]); // P arriba, QR la base
      let q, r; do { q = rng.entero(38, 74); r = rng.entero(38, 74); } while (Math.abs(q - r) < 8 || q + r < 84);
      const n = rng.entero(6, 30), h = n / (1 / Math.tan(q * RAD) + 1 / Math.tan(r * RAD));
      const p = { [Q]: [0, 0], [R]: [n, 0], [P]: [h / Math.tan(q * RAD), h] }; p.H = [p[P][0], 0]; p.K = G.pie(p[Q], p[P], p[R]); p.M = G.entre(p[Q], p[R]);
      return { pide: `${Q}${R} mide ${n}. Halla E = ${P}${Q} · cos ${Q} + ${P}${R} · cos ${R}.`, clave: `${P}${Q}-${n}-${q}-${r}`,
        figura: { puntos: p, dibujo: [{ seg: [P, Q] }, { seg: [Q, R], largo: String(n) }, { seg: [P, R] }, { ang: [P, Q, R] }, { ang: [P, R, Q] }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: `La altura desde ${P}`, bien: true, dibuja: [{ seg: [P, 'H'] }, { recto: [P, 'H', R] }] },
            { texto: `La altura desde ${Q}`, dibuja: [{ seg: [Q, 'K'] }, { recto: [Q, 'K', R] }], porque: `Parte el ángulo de ${Q}, y la expresión usa su coseno completo.` },
            { texto: `La mediana desde ${P}`, dibuja: [{ seg: [P, 'M'] }], porque: 'Un coseno es un cateto sobre la hipotenusa. La mediana no forma triángulos rectángulos.' }],
          queda: { dibuja: [{ seg: [P, 'H'] }, { recto: [P, 'H', R] }] } },
          { pregunta: `¿Qué segmento mide ${P}${Q} · cos ${Q}?`, opciones: [
            { texto: `${Q}H`, bien: true, dibuja: [{ seg: [Q, 'H'] }] },
            { texto: `${P}H`, dibuja: [{ seg: [P, 'H'] }], porque: `${P}H es el cateto opuesto a ${Q}: sale con el seno.` },
            { texto: `${R}H`, dibuja: [{ seg: [R, 'H'] }], porque: `${R}H está en el otro triángulo: sale con el coseno de ${R}.` }],
          queda: { dibuja: [{ poli: [P, Q, 'H'] }, { seg: [Q, 'H'] }] } },
          { pregunta: '¿Qué forman los dos productos juntos?', opciones: [
            { texto: `La base ${Q}${R}, completa`, bien: true, dibuja: [{ seg: [Q, R] }] },
            { texto: `La suma de ${P}${Q} y ${P}${R}`, dibuja: [{ seg: [P, Q] }, { seg: [P, R] }], porque: 'Cada producto es más corto que su lado: es la sombra del lado sobre la base.' },
            { texto: `Dos veces la altura ${P}H`, dibuja: [{ seg: [P, 'H'] }], porque: 'Los dos productos son catetos que están sobre la base, no la altura.' }],
          queda: { dibuja: [{ poli: [P, R, 'H'] }, { seg: [Q, R] }] } }],
        cierre: { texto: 'Es la ley de proyecciones: las dos sombras cubren la base.', ec: [`E = ${Q}H + H${R} = ${Q}${R} = ${n}`] },
        comprobar: () => igual(G.dist(p[P], p[Q]) * Math.cos(G.angulo(p[P], p[Q], p[R]) * RAD) + G.dist(p[P], p[R]) * Math.cos(G.angulo(p[P], p[R], p[Q]) * RAD), n) };
    } };

  // ---------- 6. El caso ambiguo ----------
  const ambiguo = { id: 'cuantos-triangulos', nombre: '¿Cuántos triángulos salen?',
    senal: 'El ángulo conocido no está entre los dos lados conocidos.',
    regla: ['altura = b · sen A'],
    generar(rng) {
      const g = rng.elegir([30, 37, 53]), k = rng.entero(2, 5), [b, h] = { 30: [2 * k, k], 37: [5 * k, 3 * k], 53: [5 * k, 4 * k] }[g];
      const caso = b - h > 1 ? rng.elegir([0, 1, 2, 2]) : rng.elegir([0, 1]);
      const a = caso === 0 ? h - 1 : caso === 2 ? rng.entero(h + 1, b - 1) : rng.moneda() ? h : b + rng.entero(1, 3);
      const p = { A: [0, 0], C: G.polar([0, 0], b, REAL[g] / RAD) }; p.H = [p.C[0], 0];
      const m = a >= h ? Math.sqrt(a * a - h * h) : 0; p.X = [Math.max(p.H[0] + m, p.H[0]) + 0.35 * b, 0];
      p.B = [p.H[0] + m, 0]; p.D = [p.H[0] - m, 0]; p.Z = G.polar(p.A, b * 0.9, REAL[g] / RAD / 2); p.S = G.polar(p.C, a, 225); p.T = G.polar(p.C, a, 315);
      p.K = G.corte(p.C, G.suma(p.C, [p.C[1], -p.C[0]]), p.A, p.X); if (p.K[0] > p.X[0]) p.X = [p.K[0], 0];
      const queda = caso === 0 ? [{ arco: ['C', 'S', 'T'], punteado: true }] : caso === 2 ? [{ seg: ['C', 'B'], largo: String(a) }, { seg: ['C', 'D'], largo: String(a) }, { punto: 'B', t: 'B₁' }, { punto: 'D', t: 'B₂' }] : [{ seg: ['C', 'B'], ...(a === h ? {} : { largo: String(a) }) }, { arco: ['C', 'S', 'T'], punteado: true }];
      const dice = caso === 0 ? `${a} no llega a la altura, que mide ${h}` : a === h ? `${a} es igual a la altura: BC solo puede bajar derecho` : caso === 2 ? `${a} pasa de la altura ${h}, pero no llega a ${b}` : `${a} pasa de ${b}: el otro corte cae al otro lado de A`;
      return { pide: `En el triángulo ABC, el lado BC mide ${a}. ¿Cuántos triángulos distintos se pueden armar?`, clave: `${g}-${b}-${a}`,
        figura: { puntos: p, gira: false, dibujo: [{ seg: ['A', 'C'], largo: String(b) }, { seg: ['A', 'X'], sinPuntos: true }, { ang: ['C', 'A', 'X'], t: gr(g) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La altura CH, desde C', bien: true, dibuja: [{ seg: ['C', 'H'] }, { recto: ['C', 'H', 'X'] }] },
            { texto: 'La perpendicular a AC, desde C', dibuja: [{ seg: ['C', 'K'] }, { recto: ['A', 'C', 'K'] }], porque: 'Ese trazo pone un ángulo recto en C, y nadie lo pide. Busca lo más corto que puede ser BC.' },
            { texto: 'La bisectriz del ángulo A', dibuja: [{ seg: ['A', 'Z'] }], porque: 'El ángulo de A es un dato: conviene dejarlo entero.' }],
          queda: { dibuja: [{ seg: ['C', 'H'] }, { recto: ['C', 'H', 'X'] }] } },
          { pregunta: '¿Cuánto mide esa altura?', opciones: [
            { ec: [`${b} · sen ${g}° = ${h}`], bien: true },
            { ec: [`${a} · sen ${g}°`], porque: `En el triángulo AHC, la hipotenusa es AC, que mide ${b}.` },
            { ec: [`${b} · cos ${g}°`], porque: 'Con el coseno sale AH, el cateto que está sobre la base.' }],
          queda: { dibuja: [{ seg: ['C', 'H'], largo: String(h) }] } },
          { pregunta: `Compara BC = ${a} con ${h} y con ${b}. ¿Cuántos salen?`, opciones: [
            { texto: 'Ninguno', n: 0 }, { texto: 'Uno', n: 1 }, { texto: 'Dos', n: 2 }].map(({ texto, n }) => (n === caso ? { texto, bien: true } : { texto, porque: `${dice}.` })),
          queda: { dibuja: queda } }],
        cierre: { texto: caso === 0 ? 'BC es más corto que la altura: no alcanza la base.' : caso === 2 ? 'BC toca la base en dos puntos, uno a cada lado de H.' : a === h ? 'BC coincide con la altura: sale un triángulo rectángulo.' : 'BC es más largo que AC: solo un corte forma el ángulo de A.',
          ec: caso === 0 ? [`${a} < ${h}`] : caso === 2 ? [`${h} < ${a} < ${b}`] : a === h ? [`${a} = ${b} · sen ${g}°`] : [`${a} > ${b}`] },
        comprobar: () => { let n = 0; for (const s of a > h ? [1, -1] : a === h ? [1] : []) if (p.H[0] + s * Math.sqrt(a * a - h * h) > 1e-9) n++; return n === caso && igual(p.C[1], h) && igual(G.dist(p.A, p.C), b); } };
    } };

  // ---------- 7. Rumbos ----------
  const rumbo = { id: 'otra-linea-norte-sur', nombre: 'Otra línea norte-sur donde gira',
    senal: 'Un recorrido con rumbos cambia de dirección en un punto.',
    regla: ['líneas norte-sur paralelas  ⇒  ángulos alternos iguales'],
    generar(rng) {
      let sur, g, t, b, a, c, u, v, E, O, s, largo, p;
      do {
        sur = rng.moneda(); g = sur ? 120 : 60; t = rng.elegir(TRIOS[g].filter(z => z[1] <= 24 && z[1] < 1.9 * z[0])); [b, a] = rng.moneda() ? [t[0], t[1]] : [t[1], t[0]]; c = t[2];
        u = rng.elegir([40, 50, 55, 65, 70, 75, 80]); v = 120 - u; // los dos suman 120°: con menos, los rótulos no caben. Sin 45°: su complemento mide lo mismo
        [E, O] = rng.moneda() ? ['E', 'O'] : ['O', 'E']; s = E === 'E' ? 1 : -1; largo = Math.min(a, b) * 0.6 + 1.5;
        p = { A: [0, 0], C: G.polar([0, 0], b, 90 - s * u) };
        p.B = sur ? G.polar(p.C, a, -90 + s * v) : G.polar(p.C, a, 90 + s * v);
        p.N = [0, largo];
      } while (G.angulo(p.N, p.A, p.B) < 14);   // AB no se confunde con la línea norte de A
      p.M = [p.C[0], p.C[1] + largo]; p.S = [p.C[0], p.C[1] - largo]; p.P = [p.C[0] - largo, p.C[1]]; p.Q = [p.C[0] + largo, p.C[1]];
      const r1 = `N\u00a0${u}°\u00a0${E}`, r2 = sur ? `S\u00a0${v}°\u00a0${E}` : `N\u00a0${v}°\u00a0${O}`;
      return { pide: `Desde A, un bote va a C con rumbo ${r1}, y luego a B con rumbo ${r2}. Halla AB.`, clave: `${b}-${a}-${u}-${sur}-${E}`,
        figura: { puntos: p, gira: false, refleja: false, dibujo: [{ seg: ['A', 'N'] }, { seg: ['A', 'C'], largo: String(b) }, { seg: ['C', 'B'], largo: String(a) }, { ang: ['N', 'A', 'C'], t: gr(u) }] },
        pasos: [
          { pregunta: '¿Qué trazas en C?', opciones: [
            { texto: 'La línea norte-sur', bien: true, dibuja: [{ seg: ['M', 'S'], sinPuntos: true }] },
            { texto: 'La línea este-oeste', dibuja: [{ seg: ['P', 'Q'], sinPuntos: true }], porque: 'Los rumbos se miden desde el norte o desde el sur, no desde el este.' },
            { texto: 'El segmento AB', dibuja: [{ seg: ['A', 'B'] }], porque: 'AB es lo que buscas. Para hallarlo hace falta el ángulo de C.' }],
          queda: { dibuja: [{ seg: ['M', 'S'], sinPuntos: true }, { ang: sur ? ['S', 'C', 'B'] : ['M', 'C', 'B'], t: gr(v) }] } },
          { pregunta: '¿Cuánto mide el ángulo entre CA y la línea hacia el sur?', opciones: [
            { texto: `${u}°, por ángulos alternos internos`, bien: true },
            { texto: `${90 - u}°, porque completa 90° con el de A`, porque: 'Entre dos paralelas, los ángulos alternos son iguales. No hace falta completar 90°.' },
            { texto: `${180 - u}°, porque los dos suman 180°`, porque: 'Suma 180° el ángulo entre CA y el norte. Hacia el sur, el ángulo es el alterno.' }],
          queda: { dibuja: [{ ang: ['A', 'C', 'S'], t: gr(u) }] } },
          { pregunta: '¿Cuánto mide el ángulo ACB?', opciones: [
            { ec: [`${u}° + ${v}° = ${u + v}°`], bien: sur, porque: `Los dos ángulos no están juntos: ${u}° sale desde el sur y ${v}°, desde el norte.` },
            { ec: [`180° − ${u}° − ${v}° = ${180 - u - v}°`], bien: !sur, porque: 'Los dos ángulos se miden desde el sur y están uno a cada lado: se suman.' },
            { ec: [`${Math.max(u, v)}° − ${Math.min(u, v)}° = ${Math.abs(u - v)}°`], porque: sur ? 'Se restarían si CA y CB estuvieran del mismo lado de la línea norte-sur.' : 'Se resta de la media vuelta que va del norte al sur, no un ángulo del otro.' }].map(o => { if (o.bien) delete o.porque; else delete o.bien; return o; }),
          queda: { dibuja: [{ seg: ['A', 'B'], punteado: true }] } }],
        cierre: { texto: 'Quedan dos lados y el ángulo que forman: toca la ley de cosenos.', ec: [{ sup: ['AB', '2'] }, ' = ', C2(b), ' + ', C2(a), ` ${g > 90 ? '+' : '−'} 2 · ${b} · ${a} · `, F('1', '2'), `  ⇒  AB = ${c}`] },
        comprobar: () => igual(G.dist(p.A, p.B), c) && igual(G.angulo(p.A, p.C, p.B), g) };
    } };

  return { unidad: 'trigonometria.triangulos-oblicuangulos', familias: [pareja, comprendido, diametro, tresLados, sombras, ambiguo, rumbo] };
});
