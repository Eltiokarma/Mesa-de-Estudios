/* «Ver el camino» de geometria.geometria-analitica (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, O = [0, 0];
  const D = { v: 'c-h', t: 'd' }, S = { v: 'c-h', t: 'S' }, M = { v: 'c-h', t: 'm' };
  const ent = n => (n < 0 ? `−${-n}` : String(n)), par = P => `(${ent(P[0])};\u00a0${ent(P[1])})`;
  const cuad = n => ({ sup: [String(n), '2'] }), cerca = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const reja = l => l.map(seg => ({ seg, sinPuntos: true }));
  /* Los ejes no están en el formato: son dos segmentos sin puntos, con su punta de flecha y su letra. xs, ys: lo que tienen que cubrir. */
  function ejes(p, xs, ys) {
    const x0 = Math.min(0, ...xs), x1 = Math.max(0, ...xs), y0 = Math.min(0, ...ys), y1 = Math.max(0, ...ys), k = Math.max(x1 - x0, y1 - y0) * 0.1;
    Object.assign(p, { ex0: [x0 - k, 0], ex1: [x1 + k, 0], ey0: [0, y0 - k], ey1: [0, y1 + k], exl: [x1 + k * 1.6, 0], eyl: [0, y1 + k * 1.7] });
    // La flecha de «paralela» cae al 42 % del tramo: el tramo se corre para que caiga en la punta.
    p.fx0 = [x1 + k - 0.42 * k, 0]; p.fx1 = [x1 + k + 0.58 * k, 0]; p.fy0 = [0, y1 + k - 0.42 * k]; p.fy1 = [0, y1 + k + 0.58 * k];
    return [{ seg: ['ex0', 'ex1'], sinPuntos: true }, { seg: ['ey0', 'ey1'], sinPuntos: true }, { paralela: ['fx0', 'fx1'] }, { paralela: ['fy0', 'fy1'] }, { texto: 'x', en: 'exl' }, { texto: 'y', en: 'eyl' }];
  }
  const TERNOS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [8, 6, 10], [4, 3, 5], [12, 9, 15], [12, 5, 13], [15, 8, 17]];

  const distancia = { id: 'triangulo-entre-puntos', nombre: 'El triángulo entre dos puntos',
    senal: 'Dan las coordenadas de dos puntos y piden cuánto hay entre ellos.',
    regla: [cuad('AB'), ' = ', cuad('Δx'), ' + ', cuad('Δy')],
    generar(rng) {
      const [dx, dy, c] = rng.elegir(TERNOS), sube = rng.moneda() ? 1 : -1;
      // Un extremo a cada lado del eje y: el avance obliga a mirar el signo.
      const x1 = -rng.elegir(Array.from({ length: dx - 1 }, (_, i) => i + 1).filter(k => 2 * k !== dx && 3 * k !== 2 * dx)), y1 = sube > 0 ? rng.elegir([-3, -2, -1, 1, 2].filter(k => k + dy !== 0)) : rng.elegir([-2, -1, 1, 2, 3]) + dy;
      const A = [x1, y1], B = [x1 + dx, y1 + sube * dy], p = { O, A, B, C: [B[0], A[1]], E: [A[0], 0], F: [B[0], 0], W: [0, A[1]] };
      const eje = ejes(p, [A[0], B[0]], [A[1], B[1]]), falso = Math.abs(B[0] + x1);
      return { pide: `A es ${par(A)} y B es ${par(B)}. Halla la distancia AB.`, clave: `${par(A)}${par(B)}`,
        figura: { gira: false, refleja: false, puntos: p, dibujo: [...eje, { seg: ['A', 'B'] }, { punto: 'A' }, { punto: 'B' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Una horizontal por A y una vertical por B', bien: true, dibuja: [{ seg: ['A', 'C'] }, { seg: ['C', 'B'] }] },
            { texto: 'Los segmentos OA y OB, hasta el origen', dibuja: [{ seg: ['O', 'A'] }, { seg: ['O', 'B'] }], porque: 'El triángulo OAB no tiene por qué ser rectángulo, y sus lados tampoco se conocen.' },
            { texto: 'Las verticales de A y de B hasta el eje x', dibuja: [{ seg: ['A', 'E'] }, { seg: ['B', 'F'] }], porque: 'Muestran las ordenadas, pero no arman un triángulo que tenga a AB de lado.' }],
          queda: { dibuja: [{ seg: ['A', 'C'] }, { seg: ['C', 'B'] }, { recto: ['A', 'C', 'B'] }] } },
          { pregunta: '¿Cuánto mide el cateto horizontal AC?', opciones: [
            { texto: `${dx}: va de ${ent(x1)} a ${ent(B[0])}`, bien: true },
            { texto: `${falso}: sale de restar ${Math.max(-x1, B[0])} − ${Math.min(-x1, B[0])}`, porque: `A y C están a los dos lados del eje y: de ${ent(x1)} a 0 hay ${-x1}, y de 0 a ${B[0]} hay ${B[0]}.` },
            { texto: `${B[0]}: es la coordenada x de B`, porque: `La coordenada x se cuenta desde el eje y. El cateto empieza antes, en ${ent(x1)}.` }],
          queda: { dibuja: [{ seg: ['A', 'C'], largo: String(dx) }, { seg: ['C', 'B'], largo: String(dy) }] } },
          { pregunta: '¿Qué es AB en el triángulo ACB?', opciones: [
            { texto: 'La hipotenusa', bien: true },
            { texto: 'Un cateto, el más inclinado', porque: 'El ángulo recto está en C. AB queda frente a él: es la hipotenusa.' },
            { texto: 'La suma de los dos catetos', porque: 'Ir por C es un rodeo. En línea recta la distancia es menor que esa suma.' }],
          queda: { dibuja: [{ poli: ['A', 'C', 'B'] }] } }],
        cierre: { texto: 'La distancia sale de Pitágoras, con el avance y la subida de catetos.', ec: [D, ' = ', { raiz: [cuad(dx), ' + ', cuad(dy)] }, ` = ${c}`] },
        comprobar: () => cerca(G.dist(A, B), c) && cerca(G.dist(A, p.C), dx) };
    } };

  const encajar = { id: 'encajar-en-un-rectangulo', nombre: 'Encajar el triángulo en un rectángulo',
    senal: 'Piden el área de un triángulo que no tiene ningún lado horizontal ni vertical.',
    regla: ['triángulo = rectángulo − tres triángulos rectángulos'],
    generar(rng) {
      let w, h, q, r; do { w = rng.entero(5, 9); h = rng.entero(5, 9); q = rng.entero(1, 3); r = rng.entero(1, 4); } while ((w * q + h * r + (w - r) * (h - q)) % 2 || w * h - (w * q + h * r + (w - r) * (h - q)) / 2 === w * h / 2);
      const t1 = w * q / 2, t2 = h * r / 2, t3 = (w - r) * (h - q) / 2, s = w * h - t1 - t2 - t3, x0 = rng.entero(-4, 1), y0 = rng.entero(-3, 1), esp = rng.moneda();
      const P = (x, y) => [x0 + (esp ? w - x : x), y0 + y], p = { A: P(0, 0), B: P(w, q), C: P(r, h), R1: P(w, 0), R2: P(w, h), R3: P(0, h) };
      p.H = G.pie(p.C, p.A, p.B); p.M = G.entre(p.A, p.B);
      const eje = ejes(p, [p.A[0], p.B[0], p.C[0]], [p.A[1], p.C[1]]), num = n => ent(n).replace('.', ',');
      return { pide: `Los vértices son A${par(p.A)}, B${par(p.B)} y C${par(p.C)}. Halla el área del triángulo.`, clave: `${w}-${h}-${q}-${r}`,
        figura: { gira: false, refleja: false, puntos: p, dibujo: [...eje, { seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'A'] }] },
        pasos: [
          { pregunta: '¿Qué trazas para usar solo las coordenadas?', opciones: [
            { texto: 'El rectángulo que encierra al triángulo', bien: true, dibuja: reja([['A', 'R1'], ['R1', 'R2'], ['R2', 'R3'], ['R3', 'A']]) },
            { texto: 'La altura CH, perpendicular a la recta AB', dibuja: [{ seg: ['C', 'H'] }, { recto: ['C', 'H', 'A'] }], porque: 'La altura está inclinada: hallarla pide la ecuación de AB y la distancia de un punto a una recta.' },
            { texto: 'La mediana CM, hasta la mitad del lado AB', dibuja: [{ seg: ['C', 'M'] }], porque: 'La mediana parte el área en dos mitades, pero ninguna de las dos se conoce.' }],
          queda: { dibuja: reja([['A', 'R1'], ['R1', 'R2'], ['R2', 'R3'], ['R3', 'A']]) } },
          { pregunta: '¿Qué hay en el rectángulo fuera del triángulo ABC?', opciones: [
            { texto: 'Tres triángulos rectángulos', bien: true },
            { texto: 'Tres triángulos iguales al ABC', porque: 'Tienen un ángulo recto en una esquina del rectángulo y miden distinto: cada uno se calcula aparte.' },
            { texto: 'Dos triángulos rectángulos y un trapecio', porque: 'Cada zona tiene tres lados. Cuenta las esquinas del rectángulo que no son vértices de ABC: son tres.' }],
          queda: { dibuja: [{ poli: ['A', 'R1', 'B'] }, { poli: ['B', 'R2', 'C'] }, { poli: ['C', 'R3', 'A'] }] } },
          { pregunta: '¿Cuánto miden los catetos de esos triángulos?', opciones: [
            { texto: 'Lo que se avanza y se sube entre dos vértices', bien: true },
            { texto: 'Lo mismo que las coordenadas de cada vértice', porque: 'Las coordenadas cuentan desde los ejes. El cateto va de un vértice a otro: es una resta.' },
            { texto: 'Lo mismo que los lados del triángulo ABC', porque: 'Los lados de ABC son las hipotenusas. Los catetos están sobre el rectángulo.' }] }],
        cierre: { texto: `El rectángulo mide ${w} por ${h}. Los tres triángulos miden ${num(t1)}, ${num(t2)} y ${num(t3)}.`, ec: [S, ` = ${w * h} − ${num(t1)} − ${num(t2)} − ${num(t3)} = ${num(s)}`] },
        comprobar: () => cerca(Math.abs((p.B[0] - p.A[0]) * (p.C[1] - p.A[1]) - (p.C[0] - p.A[0]) * (p.B[1] - p.A[1])) / 2, s) };
    } };

  const alOrigen = { id: 'distancia-al-origen', nombre: 'La recta y los dos ejes',
    senal: 'Una recta corta a los dos ejes y piden su distancia al origen.',
    regla: ['OA · OB = AB · OH'],
    generar(rng) {
      const [a, b, c] = rng.elegir([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [15, 20, 25], [20, 15, 25], [9, 12, 15], [12, 9, 15], [12, 16, 20], [30, 40, 50]]), sx = rng.moneda() ? 1 : -1, sy = rng.moneda() ? 1 : -1;
      const p = { O, A: [sx * a, 0], B: [0, sy * b] }; p.H = G.pie(O, p.A, p.B); p.M = G.entre(p.A, p.B); p.J = G.entre(p.A, p.B, a / (a + b));
      p.u = G.entre(p.A, p.B, -0.12); p.v = G.entre(p.A, p.B, 1.12);
      const eje = ejes(p, [p.A[0]], [p.B[1]]), d = a * b / c, res = Number.isInteger(d) ? [String(d)] : [{ frac: [String(a * b / mcd(a * b, c)), String(c / mcd(a * b, c))] }];
      return { pide: `Una recta pasa por A${par(p.A)} y B${par(p.B)}. Halla su distancia al origen O.`, clave: `${a}-${b}-${sx}-${sy}`,
        figura: { gira: false, refleja: false, puntos: p, dibujo: [...eje, { seg: ['u', 'v'], sinPuntos: true }, { punto: 'A' }, { punto: 'B' }, { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Cuál es el segmento que mide esa distancia?', opciones: [
            { texto: 'OH, perpendicular a la recta', bien: true, dibuja: [{ seg: ['O', 'H'] }, { recto: ['O', 'H', 'A'] }] },
            { texto: 'OM, hasta la mitad de AB', dibuja: [{ seg: ['O', 'M'] }], porque: 'M está en la recta, pero no es su punto más cercano a O: OM no es perpendicular.' },
            { texto: 'OJ, que parte en dos el ángulo recto', dibuja: [{ seg: ['O', 'J'] }], porque: 'Llega a la recta inclinado. La distancia se mide por la perpendicular.' }],
          queda: { dibuja: [{ seg: ['O', 'H'] }, { recto: ['O', 'H', 'A'] }] } },
          { pregunta: '¿Qué triángulo ya conoces completo?', opciones: [
            { texto: 'OAB: es rectángulo en el origen', bien: true, dibuja: [{ poli: ['O', 'A', 'B'] }] },
            { texto: 'OHA: es rectángulo en el punto H', dibuja: [{ poli: ['O', 'H', 'A'] }], porque: 'De él solo conoces OA. En OAB conoces los dos catetos.' },
            { texto: 'OHB: es rectángulo en el punto H', dibuja: [{ poli: ['O', 'H', 'B'] }], porque: 'De él solo conoces OB. En OAB conoces los dos catetos.' }],
          queda: { dibuja: [{ poli: ['O', 'A', 'B'] }, { seg: ['O', 'A'], largo: String(a) }, { seg: ['O', 'B'], largo: String(b) }, { seg: ['A', 'B'], largo: String(c) }] } },
          { pregunta: '¿Cómo sale OH?', opciones: [
            { texto: 'Midiendo el área de OAB de dos maneras', bien: true },
            { texto: 'Con Pitágoras, porque OH es la hipotenusa', porque: 'La hipotenusa de OAB es AB. OH es la altura que llega a ella.' },
            { texto: 'Como la mitad de AB, porque sale del ángulo recto', porque: 'La mitad de AB es la mediana OM. Aquí la altura y la mediana son distintas.' }] }],
        cierre: { texto: 'Los catetos dan el doble del área, y la hipotenusa con su altura también.', ec: [D, ' = ', { frac: [`${a} · ${b}`, String(c)] }, ' = ', ...res] },
        comprobar: () => { let m = 1e9; for (let i = 0; i <= 20000; i++) m = Math.min(m, G.dist(O, G.entre(p.A, p.B, i / 20000))); return cerca(m, d, 1e-4 * c) && cerca(G.dist(p.A, p.B), c); } };
    } };

  const porElOrigen = { id: 'circunferencia-por-el-origen', nombre: 'La circunferencia que pasa por el origen',
    senal: 'Una circunferencia pasa por el origen y corta a los dos ejes.',
    regla: ['ángulo AOB = 90°  ⇒  AB es diámetro'],
    generar(rng) {
      const [a, b, r] = rng.elegir([[6, 8, 5], [8, 6, 5], [12, 16, 10], [16, 12, 10], [10, 24, 13], [24, 10, 13], [18, 24, 15], [16, 30, 17], [30, 16, 17], [24, 18, 15]]), sx = rng.moneda() ? 1 : -1, sy = rng.moneda() ? 1 : -1;
      const p = { O, A: [sx * a, 0], B: [0, sy * b], C: [sx * a / 2, sy * b / 2] }, t = [sy * b, -sx * a], k = 0.45;
      p.u = G.por(t, k); p.v = G.por(t, -k); p.N = [p.C[0], p.C[1] + sy * r]; p.c = p.C;
      const eje = ejes(p, [p.C[0] - r, p.C[0] + r], [p.C[1] - r, p.C[1] + r]);
      return { pide: `La circunferencia pasa por O, por A${par(p.A)} y por B${par(p.B)}. Halla su centro y su radio.`, clave: `${a}-${b}-${sx}-${sy}`,
        figura: { gira: false, refleja: false, puntos: p, dibujo: [...eje, { circ: ['c', r] }, { punto: 'O' }, { punto: 'A' }, { punto: 'B' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El segmento AB', bien: true, dibuja: [{ seg: ['A', 'B'] }] },
            { texto: 'La recta tangente en el punto O', dibuja: [{ seg: ['u', 'v'], sinPuntos: true }], porque: 'No sabes su inclinación: para trazarla necesitas el centro, que es lo que buscas.' },
            { texto: 'La cuerda ON, hasta el lado opuesto', dibuja: [{ seg: ['O', 'N'] }], porque: 'No conoces las coordenadas de N. A y B sí se conocen.' }],
          queda: { dibuja: [{ seg: ['A', 'B'] }] } },
          { pregunta: '¿Por qué AB es un diámetro?', opciones: [
            { texto: 'Porque el ángulo inscrito AOB mide 90°', bien: true },
            { texto: 'Porque A y B están en los ejes', porque: 'Estar en los ejes ayuda porque el ángulo en O es recto. Sin O en la circunferencia no alcanza.' },
            { texto: 'Porque es la única cuerda que se puede trazar', porque: 'También se pueden trazar OA y OB. Lo que decide es el ángulo recto en O.' }],
          queda: { dibuja: [{ poli: ['A', 'O', 'B'] }, { recto: ['A', 'O', 'B'] }] } },
          { pregunta: '¿Dónde está el centro?', opciones: [
            { texto: 'En el punto medio de AB', bien: true },
            { texto: 'En el origen, donde se cortan los ejes', porque: 'O está sobre la circunferencia: no puede ser su centro.' },
            { texto: `En el punto ${par([p.A[0], p.B[1]])}, frente a O`, porque: 'Ese punto completa el rectángulo de O, A y B, y también cae en la circunferencia.' }],
          queda: { dibuja: [{ punto: 'C' }] } }],
        cierre: { texto: `AB mide ${2 * r}, así que el radio es ${r}. El centro promedia las coordenadas de A y B.`, ec: [`C${par(p.C)}, r = ${r}`] },
        comprobar: () => ['O', 'A', 'B'].every(z => cerca(G.dist(p.C, p[z]), r)) };
    } };

  const completar = { id: 'completar-cuadrados', nombre: 'Completar cuadrados para ver el centro',
    senal: 'Hay x² y y² sumados, y además términos con x y con y.',
    regla: ['x² − 2hx + h² = ', { sup: ['(x − h)', '2'] }],
    generar(rng) {
      const s = () => (rng.moneda() ? 1 : -1), h = s() * rng.entero(1, 6), k = s() * rng.elegir([1, 2, 3, 4, 5, 6].filter(z => z !== Math.abs(h))), r = rng.entero(2, 8), F = h * h + k * k - r * r;
      const sg = n => (n < 0 ? ' − ' : ' + '), co = n => (Math.abs(n) === 1 ? '' : String(Math.abs(n))), cola = n => (n === 0 ? '' : `${sg(n)}${Math.abs(n)}`);
      const bin = (l, c) => ({ sup: [`(${l}${sg(-c)}${Math.abs(c)})`, '2'] }), val = (x, y) => (x - h) ** 2 + (y - k) ** 2 - r * r;
      const X = m => ({ marca: m, partes: [m === 'x' ? `x²${sg(-h)}${co(2 * h)}x` : `y²${sg(-k)}${co(2 * k)}y`] }), th = Math.abs(2 * h);
      const orden = [`x² + y²${sg(-h)}${co(2 * h)}x${sg(-k)}${co(2 * k)}y${cola(F)}`], a = Math.abs(h);
      return { pide: 'Esta expresión, igualada a 0, es una circunferencia. Halla su centro C y su radio r.', clave: `${h}-${k}-${r}`, vale: val, letras: ['x', 'y'], valores: () => [[1.3, 0.4], [-2.1, 3.7], [0.6, -5.2]],
        expresion: orden,
        pasos: [
          { pregunta: '¿Qué términos juntas?', opciones: [
            { texto: 'Los de x por un lado y los de y por otro', bien: true },
            { texto: 'Los dos cuadrados, y aparte lo que no es cuadrado', porque: 'x² + y² solo no dice dónde está el centro. Falta el término con x para completar su cuadrado.' },
            { texto: 'Todo lo que lleva letra, y aparte el número', porque: 'Con x y con y mezcladas no se forma ningún cuadrado. Cada letra arma el suyo.' }],
          queda: { ec: [X('x'), ' + ', X('y'), cola(F)].filter(Boolean), vale: val } },
          { pregunta: `¿Qué le falta a x²${sg(-h)}${co(2 * h)}x para ser un cuadrado?`, opciones: [
            { texto: `${a * a}, el cuadrado de la mitad de ${th}`, bien: true },
            { texto: `${th * th}, el cuadrado de ${th}, que acompaña a x`, porque: `En el cuadrado de un binomio, el término con x es el doble producto. Primero se saca la mitad de ${th}.` },
            { texto: a === 1 ? `2, el mismo número que acompaña a x` : `${a}, que es la mitad de ${th}`, porque: a === 1 ? 'Primero se saca la mitad de 2, y después se eleva al cuadrado: 1.' : `${a} es el número que va dentro del paréntesis. Lo que se suma es su cuadrado.` }],
          queda: { ec: [bin('x', h), ' + ', bin('y', k), ` − ${r * r}`], vale: val } },
          { pregunta: '¿Qué centro se lee en los paréntesis?', opciones: [
            { texto: `C${par([h, k])}: el signo cambia`, bien: true },
            { texto: `C${par([-h, -k])}: los signos tal como están`, porque: 'La forma es (x − h)² + (y − k)²: el centro es lo que anula cada paréntesis.' },
            { texto: `C${par([2 * h, 2 * k])}: los números del comienzo`, porque: 'Esos son los dobles. Al completar cuadrados, cada uno se redujo a la mitad.' }] }],
        cierre: { texto: `Lo que sumaste también se resta, y al final queda −${r * r}. Al otro lado pasa como r².`, ec: [bin('x', h), ' + ', bin('y', k), ` = ${r * r}  ⇒  r = ${r}`] } };
    } };

  const tangente = { id: 'tangente-y-radio', nombre: 'La tangente y el radio',
    senal: 'Piden la tangente a una circunferencia en un punto conocido.',
    regla: ['radio CT ⊥ tangente en T'],
    generar(rng) {
      const [u0, v0] = rng.elegir([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6], [2, 3], [3, 2], [1, 2], [2, 1], [4, 5], [2, 5]]), sx = rng.moneda() ? 1 : -1, sy = rng.moneda() ? 1 : -1, u = sx * u0, v = sy * v0, r = Math.hypot(u, v);
      // Ni T en un eje ni O cerca de la recta CT: en esos casos OT o la vertical también servirían.
      const Z = [-3, -2, -1, 1, 2, 3], c = rng.elegir(Z.flatMap(a => Z.map(b => [a, b])).filter(([a, b]) => (a + u) * (b + v) !== 0 && Math.abs(a * v - b * u) > 0.45 * r * Math.hypot(a, b))), T = [c[0] + u, c[1] + v], t = 1.15;
      const p = { O, C: c, T, a: [T[0] - v * t, T[1] + u * t], b: [T[0] + v * t, T[1] - u * t], Q: [T[0], c[1]], K: [T[0], 0], N: [c[0], c[1] - sy * r] };
      // El triángulo del radio (avance u, subida v), girado 90° y apoyado en la tangente: avance |v| y subida sb. Va del lado de T que no tapa al otro.
      const av = Math.abs(v), sb = -u * Math.sign(v), lado = Math.sign(u), sube = z => (z > 0 ? 'sube' : 'baja');
      Object.assign(p, { r1: [T[0] + lado * av, T[1]], s1: [T[0] + lado * av, T[1] + lado * sb], s2: [T[0] + lado * av, T[1] - lado * sb] });
      const cateto = (a, b, n) => ({ seg: [a, b], punteado: true, sinPuntos: true, ...(n ? { largo: String(n) } : {}) });
      const eje = ejes(p, [c[0] - r, c[0] + r], [c[1] - r, c[1] + r]), g = mcd(u0, v0), fr = (n, d) => { const s = n * d < 0 ? '−' : '', A = Math.abs(n) / g, B = Math.abs(d) / g; return B === 1 ? `${s}${A}` : `${s}${A}/${B}`; };
      return { pide: `La circunferencia de centro C${par(c)} pasa por T${par(T)}. Halla la pendiente m de la tangente en T.`, clave: `${u}-${v}-${par(c)}`,
        figura: { gira: false, refleja: false, puntos: p, dibujo: [...eje, { circ: ['C', r] }, { seg: ['a', 'b'], sinPuntos: true }, { punto: 'C' }, { punto: 'T' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El radio CT', bien: true, dibuja: [{ seg: ['C', 'T'] }] },
            { texto: 'El segmento OT, desde el origen', dibuja: [{ seg: ['O', 'T'] }], porque: 'El origen no es el centro: OT no forma un ángulo conocido con la tangente.' },
            { texto: 'La vertical por T, hasta el eje x', dibuja: [{ seg: ['T', 'K'] }], porque: 'Da la ordenada de T, que ya conoces. No dice nada de la inclinación.' }],
          queda: { dibuja: [{ seg: ['C', 'T'] }] } },
          { pregunta: '¿Cómo están el radio y la tangente?', opciones: [
            { texto: 'Son perpendiculares en T', bien: true },
            { texto: 'Son paralelos, con la misma inclinación', porque: 'Se cortan en T, así que no son paralelos. La recta tangente es perpendicular al radio del contacto.' },
            { texto: 'Forman un ángulo que depende del radio', porque: 'En cualquier circunferencia, el radio al punto de contacto forma 90° con la tangente.' }],
          queda: { dibuja: [{ recto: ['C', 'T', 'a'] }] } },
          { pregunta: '¿Cuál es la pendiente del radio CT?', opciones: [
            { texto: `${fr(v, u)}: lo que sube entre lo que avanza`, bien: true },
            { texto: `${fr(u, v)}: lo que avanza entre lo que sube`, porque: 'La pendiente es lo que sube por cada unidad que avanza: la subida va arriba.' },
            { texto: `${fr(-v, u)}: lo que sube, con el signo cambiado`, porque: `De C a T se avanza ${ent(u)} y se sube ${ent(v)}. El signo sale de esa división.` }],
          queda: { dibuja: [cateto('C', 'Q', u0), cateto('Q', 'T', v0), { poli: ['C', 'Q', 'T'] }] } },
          { pregunta: 'Giras ese triángulo 90° para apoyarlo en la tangente. ¿Cómo queda?', opciones: [
            { texto: `Avanza ${av} y ${sube(sb)} ${u0}`, bien: true, dibuja: [cateto('T', 'r1'), cateto('r1', 's1'), { poli: ['T', 'r1', 's1'] }] },
            { texto: `Avanza ${u0} y ${sube(u * v)} ${v0}`, dibuja: [{ poli: ['C', 'Q', 'T'] }, { poli: ['C', 'Q', 'T'] }], porque: 'Ese es el mismo triángulo, sin girar: su lado inclinado sigue al radio, no a la tangente.' },
            { texto: `Avanza ${av} y ${sube(-sb)} ${u0}`, dibuja: [cateto('T', 'r1'), cateto('r1', 's2'), { poli: ['T', 'r1', 's2'] }], porque: 'Los catetos están bien cambiados, pero ese lado inclinado se abre hacia el otro lado: no cae sobre la tangente.' }],
          queda: { dibuja: [cateto('T', 'r1', av), cateto('r1', 's1', u0), { poli: ['T', 'r1', 's1'] }] } }],
        cierre: { texto: 'En el triángulo girado, el avance y la subida se intercambian y uno cambia de sentido. La pendiente es su subida entre su avance.',
          ec: [M, ' = ', { frac: [ent(sb), String(av)] }, ...(g > 1 || av === g ? [` = ${fr(-u, v)}`] : [])] },
        comprobar: () => { const n = fr(-u, v).replace('−', '-').split('/'), m = +n[0] / (n[1] ? +n[1] : 1); let men = 1e9; for (let i = -400; i <= 400; i++) men = Math.min(men, G.dist(c, [T[0] + i / 50, T[1] + m * i / 50])); return cerca(men, r, 1e-6); } };
    } };

  const parabola = { id: 'foco-y-directriz', nombre: 'Del foco a la directriz',
    senal: 'Piden la distancia de un punto de la parábola al foco.',
    regla: ['PF = PD'],
    generar(rng) {
      const [f, x] = rng.elegir([[1, 4], [2, 8], [3, 12], [4, 12], [4, 16], [5, 20], [4, 4], [8, 8], [6, 24]]), y = x * x / (4 * f), sg = rng.moneda() ? 1 : -1, acost = rng.moneda();
      // Se calcula de pie (x² = 4py) y, si toca, se acuesta (y² = 4px) cambiando las coordenadas de lugar.
      const L = (a, b) => (acost ? [b, a] : [a, b]), an = Math.max(x * 1.12, 2.4 * f), p = { V: O, F: L(0, f), P: L(sg * x, y), D: L(sg * x, -f), u: L(-an, -f), v: L(an, -f), H: L(0, y) };
      const n = 40, cur = []; for (let i = 0; i <= n; i++) { const t = -an + 2 * an * i / n; p[`k${i}`] = L(t, t * t / (4 * f)); if (i) cur.push([`k${i - 1}`, `k${i}`]); }
      const eje = ejes(p, acost ? [-f, an * an / (4 * f)] : [-an, an], acost ? [-an, an] : [-f, an * an / (4 * f)]), l = acost ? 'coordenada x' : 'ordenada', ej = acost ? 'y' : 'x';
      return { pide: `F es el foco de la parábola ${acost ? `y²\u00a0=\u00a0${4 * f}x` : `x²\u00a0=\u00a0${4 * f}y`}. Halla la distancia de P${par(p.P)} a F.`, clave: `${f}-${x}-${acost}`,
        figura: { gira: false, refleja: false, puntos: p, dibujo: [...eje, ...reja(cur), { punto: 'F' }, { punto: 'P' }] },
        pasos: [
          { pregunta: '¿Qué trazas para no usar raíces?', opciones: [
            { texto: 'La directriz y la perpendicular PD', bien: true, dibuja: [{ seg: ['u', 'v'], sinPuntos: true }, { seg: ['P', 'D'] }] },
            { texto: 'El segmento PV, hasta el vértice', dibuja: [{ seg: ['P', 'V'] }], porque: 'La parábola no dice nada especial de PV: también pide una raíz.' },
            { texto: 'La perpendicular PH al eje de la parábola', dibuja: [{ seg: ['P', 'H'] }], porque: 'Con H sale un triángulo rectángulo y sirve, pero con raíces. Hay una igualdad que las evita.' }],
          queda: { dibuja: [{ seg: ['u', 'v'], sinPuntos: true }, { seg: ['P', 'D'] }, { recto: ['P', 'D', 'v'] }] } },
          { pregunta: '¿Qué sabes de PD?', opciones: [
            { texto: 'Mide lo mismo que PF', bien: true },
            { texto: 'Mide el doble que PF', porque: 'La parábola reúne los puntos que están a igual distancia del foco y de la directriz.' },
            { texto: 'Mide lo mismo que PV', porque: 'El vértice es un punto más de la parábola. Las distancias iguales van al foco y a la directriz.' }],
          queda: { dibuja: [{ seg: ['P', 'F'], raya: 1 }, { seg: ['P', 'D'], raya: 1 }] } },
          { pregunta: '¿Cuánto mide PD?', opciones: [
            { texto: `${y} + ${f}: cruza el eje ${ej} hasta la directriz`, bien: true },
            { texto: `${y}: es la ${l} de P, hasta el eje ${ej}`, porque: `La directriz está al otro lado del eje ${ej}, a ${f} de él. Falta sumar ese trozo.` },
            { texto: `${y} + ${4 * f}: se suma el número de la ecuación`, porque: `Ese número es 4p. El foco y la directriz están a p del vértice: ${f}.` }] }],
        cierre: { texto: `Como 4p = ${4 * f}, p vale ${f}. La directriz es ${acost ? 'x' : 'y'} = −${f}.`, ec: [`PF = PD = ${y} + ${f} = ${y + f}`] },
        comprobar: () => cerca(G.dist(p.P, p.F), y + f) && cerca(G.dist(p.P, p.D), y + f) };
    } };

  return { unidad: 'geometria.geometria-analitica', familias: [distancia, alOrigen, completar, encajar, tangente, porElOrigen, parabola] };
});
