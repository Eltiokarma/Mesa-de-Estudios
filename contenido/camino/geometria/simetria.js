/* «Ver el camino» de geometria.simetria (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino;
  const X = { v: 'c-h', t: 'x' }, S = { v: 'c-h', t: 'S' };
  const gr = n => `${n}°`, cerca = (a, b, e = 1e-6) => Math.abs(a - b) < e;
  const cuad = n => ({ sup: [String(n), '2'] });
  // Reflejo de P en la recta AB.
  const refleja = (P, A, B) => { const m = G.pie(P, A, B); return [2 * m[0] - P[0], 2 * m[1] - P[1]]; };

  const minimo = { id: 'camino-minimo', nombre: 'El camino mínimo por una recta',
    senal: 'Un recorrido va de un punto a otro, toca una recta y debe ser mínimo.',
    regla: ['AP + PB = A′P + PB ≥ A′B'],
    generar(rng) {
      const [s, d, c] = rng.elegir([[8, 6, 10], [12, 9, 15], [12, 5, 13], [12, 16, 20], [15, 8, 17], [9, 12, 15], [16, 12, 20], [15, 20, 25]]);
      const h1 = rng.entero(Math.ceil(s * 0.3), Math.floor(s * 0.45)), [a, b] = rng.moneda() ? [h1, s - h1] : [s - h1, h1];
      const p = { M: [0, 0], N: [d, 0], A: [0, a], B: [d, b], 'A′': [0, -a], C: [d, -a], u: [-d * 0.15, 0], v: [d * 1.15, 0] };
      p.P = G.corte(p['A′'], p.B, p.M, p.N); p.Q = G.entre(p.M, p.N);
      return { pide: `Un camino va de A a un punto de la recta y de ahí a B. ¿Cuánto mide el más corto?`, clave: `${a}-${b}-${d}`,
        figura: { puntos: p, dibujo: [{ seg: ['u', 'v'], sinPuntos: true }, { seg: ['A', 'M'], largo: String(a), punteado: true }, { seg: ['B', 'N'], largo: String(b), punteado: true }, { recto: ['A', 'M', 'v'] }, { recto: ['B', 'N', 'u'] }, { seg: ['M', 'N'], largo: String(d) }, { punto: 'A' }, { punto: 'B' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El simétrico de A respecto de la recta', bien: true, dibuja: [{ seg: ['M', 'A′'] }, { punto: 'A′' }] },
            { texto: 'El camino que toca la recta en la mitad de MN', dibuja: [{ seg: ['A', 'Q'] }, { seg: ['Q', 'B'] }], porque: 'Es un camino posible, pero nada asegura que sea el más corto: A y B están a distancias distintas.' },
            { texto: 'El segmento AB, directo', dibuja: [{ seg: ['A', 'B'] }], porque: 'AB es más corto, pero no toca la recta, y el camino tiene que tocarla.' }],
          queda: { dibuja: [{ seg: ['M', 'A′'], raya: 1 }, { seg: ['A', 'M'], raya: 1 }, { punto: 'A′' }] } },
          { pregunta: '¿Dónde toca la recta el camino más corto?', opciones: [
            { texto: 'Donde la corta el segmento A′B', bien: true, dibuja: [{ seg: ['A′', 'B'] }] },
            { texto: 'En M, el punto más cercano a A', dibuja: [{ seg: ['A′', 'M'] }, { seg: ['M', 'B'] }], porque: 'Desde A′ hasta B, pasar por M es dar un rodeo: el camino se quiebra.' },
            { texto: 'En N, el punto más cercano a B', dibuja: [{ seg: ['A′', 'N'] }, { seg: ['N', 'B'] }], porque: 'Desde A′ hasta B, pasar por N es dar un rodeo: el camino se quiebra.' }],
          queda: { dibuja: [{ seg: ['A′', 'B'] }, { seg: ['A', 'P'] }, { punto: 'P' }] } },
          { pregunta: '¿Qué triángulo rectángulo tiene de hipotenusa A′B?', opciones: [
            { texto: `El de catetos ${d} y ${a} + ${b}`, bien: true },
            { texto: `El de catetos ${d} y ${Math.max(a, b)} − ${Math.min(a, b)}`, porque: 'Esa resta sirve para el segmento AB. A′ está al otro lado de la recta, y las distancias se suman.' },
            { texto: `El de catetos ${a} y ${b}`, porque: 'Esas dos distancias van en la misma dirección. El otro cateto es el avance sobre la recta.' }],
          queda: { dibuja: [{ poli: ['A′', 'C', 'B'] }, { seg: ['A′', 'C'], punteado: true, sinPuntos: true }, { seg: ['C', 'N'], punteado: true, sinPuntos: true }, { recto: ['A′', 'C', 'B'] }] } }],
        cierre: { texto: 'AP mide lo mismo que A′P, así que el camino más corto mide lo que A′B.', ec: [X, ' = ', { raiz: [cuad(d), ' + ', cuad(s)] }, ` = ${c}`] },
        // Se prueba con muchos puntos de la recta: ninguno da un camino más corto.
        comprobar: () => { let m = 1e9; for (let i = 0; i <= 4000; i++) { const Q = G.entre(p.M, p.N, i / 4000); m = Math.min(m, G.dist(p.A, Q) + G.dist(Q, p.B)); } return cerca(m, c, 1e-3) && cerca(G.dist(p.A, p.P) + G.dist(p.P, p.B), c); } };
    } };

  const enAngulo = { id: 'minimo-en-un-angulo', nombre: 'Un punto encerrado en un ángulo',
    senal: 'Un triángulo tiene un vértice fijo dentro de un ángulo y los otros en sus lados.',
    regla: ['ángulo P′OP″ = 2 · ángulo dado'],
    generar(rng) {
      const g = rng.elegir([30, 30, 45]), m = rng.entero(4, 15), t = rng.entero(Math.round(g * 0.35), Math.round(g * 0.65));
      const O = [0, 0], p = { O, u: [m * 1.25, 0], v: G.polar(O, m * 1.25, g), P: G.polar(O, m, t) };
      p['P′'] = refleja(p.P, O, p.u); p['P″'] = refleja(p.P, O, p.v);
      p.M = G.corte(p['P′'], p['P″'], O, p.u); p.N = G.corte(p['P′'], p['P″'], O, p.v);
      p.H = G.pie(p.P, O, p.u); p.K = G.pie(p.P, O, p.v); p.B = G.polar(O, m * 1.25, g / 2);
      const doble = 2 * g, med = g === 30 ? String(m) : `${m}√2`;
      return { pide: `OP mide ${m}. M y N se mueven sobre los lados del ángulo. Halla el menor perímetro del triángulo PMN.`, clave: `${g}-${m}`,
        figura: { puntos: p, dibujo: [{ seg: ['O', 'u'], sinPuntos: true }, { seg: ['O', 'v'], sinPuntos: true }, { ang: ['u', 'O', 'v'], t: gr(g) }, { punto: 'O' }, { punto: 'P' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Los simétricos de P respecto de los dos lados', bien: true, dibuja: [{ seg: ['P', 'P′'] }, { seg: ['P', 'P″'] }] },
            { texto: 'Las perpendiculares desde P hasta los dos lados', dibuja: [{ seg: ['P', 'H'] }, { seg: ['P', 'K'] }], porque: 'PH y PK son los tramos más cortos, pero HK puede salir largo. Se busca que la suma sea mínima.' },
            { texto: 'La bisectriz del ángulo de vértice O', dibuja: [{ seg: ['O', 'B'] }], porque: 'P no tiene por qué estar en la bisectriz. Ese eje no ayuda a estirar el recorrido.' }],
          queda: { dibuja: [{ punto: 'P′' }, { punto: 'P″' }, { seg: ['P', 'P′'], punteado: true }, { seg: ['P', 'P″'], punteado: true }] } },
          { pregunta: '¿Cuándo es mínimo el perímetro PM + MN + NP?', opciones: [
            { texto: 'Cuando M y N están en el segmento P′P″', bien: true },
            { texto: 'Cuando M y N son los puntos más cercanos a P', porque: 'Así PM y NP son mínimos, pero también cuenta MN.' },
            { texto: 'Cuando OM y ON miden lo mismo', porque: 'Eso solo pasa si P está en la bisectriz. Lo que manda es que el recorrido quede recto.' }],
          queda: { dibuja: [{ seg: ['P′', 'P″'] }, { seg: ['P', 'M'] }, { seg: ['P', 'N'] }] } },
          { pregunta: '¿Qué triángulo forman O, P′ y P″?', opciones: g === 30 ? [
            { texto: 'Equilátero: OP′ = OP″ y el ángulo en O mide 60°', bien: true },
            { texto: 'Isósceles, con un ángulo de 30° en O', porque: 'Cada reflejo duplica una parte del ángulo. Entre los dos lo llevan de 30° a 60°.' },
            { texto: 'Rectángulo en O, porque son dos reflejos', porque: 'El ángulo en O es el doble del dado: 60°, no 90°.' }] : [
            { texto: 'Rectángulo en O, con OP′ = OP″', bien: true },
            { texto: 'Equilátero, porque OP′ = OP″ = OP', porque: 'OP′ y OP″ son iguales, pero el ángulo en O es el doble de 45°: 90°, no 60°.' },
            { texto: 'Isósceles, con un ángulo de 45° en O', porque: 'Cada reflejo duplica una parte del ángulo. Entre los dos lo llevan de 45° a 90°.' }],
          queda: { dibuja: [{ seg: ['O', 'P′'], largo: String(m) }, { seg: ['O', 'P″'], largo: String(m) }, { poli: ['O', 'P′', 'P″'] }] } }],
        cierre: { texto: g === 30 ? `El perímetro mínimo es P′P″, un lado del equilátero.` : `El perímetro mínimo es P′P″, la hipotenusa de un triángulo de 45°.`, ec: [X, ` = P′P″ = ${med}`] },
        comprobar: () => { const v = g === 30 ? m : m * Math.SQRT2, por = G.dist(p.P, p.M) + G.dist(p.M, p.N) + G.dist(p.N, p.P); let men = 1e9;
          for (let i = 1; i < 120; i++) for (let j = 1; j < 120; j++) { const A = G.entre(O, p.u, i / 120), B = G.entre(O, p.v, j / 120); men = Math.min(men, G.dist(p.P, A) + G.dist(A, B) + G.dist(B, p.P)); }
          return cerca(por, v) && men > v - 1e-6 && men < v * 1.01 && cerca(G.angulo(p['P′'], O, p['P″']), doble); } };
    } };

  const rebote = { id: 'rebote-en-las-bandas', nombre: 'Estirar los rebotes',
    senal: 'Una bola rebota en dos bandas perpendiculares y piden cuánto recorre.',
    regla: ['recorrido con rebotes = segmento recto entre reflejos'],
    generar(rng) {
      // A y B están a la misma altura a. La bola rebota en M (banda de abajo) y en N (la otra). C es la esquina.
      const [h, v, c] = rng.elegir([[16, 12, 20], [8, 6, 10], [12, 16, 20], [15, 8, 17], [24, 18, 30], [21, 20, 29], [15, 20, 25], [9, 12, 15], [30, 16, 34]]);
      const a = v / 2, y = rng.entero(Math.ceil(h * 0.2), Math.floor(h * 0.34)), x = h - y;
      const C = [0, 0], p = { C, A: [-x, a], B: [-y, a], 'A′': [-x, -a], 'B′': [y, a], u: [-x * 1.15, 0], w: [0, a * 1.45], D: [-x, 0], E: [0, a], K: [y, -a] };
      p.M = G.corte(p['A′'], p['B′'], p.u, C); p.N = G.corte(p['A′'], p['B′'], C, p.w);
      return { pide: 'Una bola va de A a B y rebota en las dos bandas con ángulos iguales. ¿Cuánto recorre?', clave: `${a}-${x}-${y}`,
        figura: { gira: [0, 90, 180, 270], puntos: p, dibujo: [{ seg: ['u', 'C'], sinPuntos: true }, { seg: ['C', 'w'], sinPuntos: true }, { recto: ['u', 'C', 'w'] }, { seg: ['A', 'M'], sinPuntos: true }, { seg: ['M', 'N'], sinPuntos: true }, { seg: ['N', 'B'], sinPuntos: true }, { seg: ['A', 'D'], largo: String(a), punteado: true, sinPuntos: true }, { recto: ['A', 'D', 'C'] }, { seg: ['A', 'B'], largo: String(x - y), punteado: true }, { seg: ['B', 'E'], largo: String(y), punteado: true, sinPuntos: true }, { recto: ['B', 'E', 'C'] }, { punto: 'C' }] },
        pasos: [
          { pregunta: '¿Qué trazas para estirar el recorrido?', opciones: [
            { texto: 'A′ y B′, los reflejos de A y B en las bandas', bien: true, dibuja: [{ punto: 'A′' }, { punto: 'B′' }, { seg: ['A', 'A′'], sinPuntos: true }, { seg: ['B', 'B′'], sinPuntos: true }] },
            { texto: 'El segmento AB, directo', dibuja: [{ seg: ['A', 'B'] }], porque: 'AB ya se conoce, y no toca ninguna banda: es más corto que lo que recorre la bola.' },
            { texto: 'Los segmentos AC y CB, que llegan hasta la esquina', dibuja: [{ seg: ['A', 'C'] }, { seg: ['C', 'B'] }], porque: 'La bola no llega a la esquina C: rebota en un punto de cada banda.' }],
          queda: { dibuja: [{ punto: 'A′' }, { punto: 'B′' }] } },
          { pregunta: '¿Qué pasa con los tres tramos al reflejar?', opciones: [
            { texto: 'Quedan en línea recta, de A′ a B′', bien: true, dibuja: [{ seg: ['A′', 'B′'] }] },
            { texto: 'Forman un triángulo con la esquina C', dibuja: [{ poli: ['M', 'N', 'C'] }, { seg: ['M', 'C'], sinPuntos: true }, { seg: ['C', 'N'], sinPuntos: true }, { seg: ['M', 'N'], sinPuntos: true }], porque: 'MN sí forma un triángulo con C, pero los otros dos tramos quedan fuera.' },
            { texto: 'Se juntan en el segmento A′B', dibuja: [{ seg: ['A′', 'B'] }], porque: 'Eso valdría con un solo rebote. Aquí hay dos: también se refleja B.' }],
          queda: { dibuja: [{ seg: ['A′', 'B′'] }] } },
          { pregunta: '¿Cuáles son los catetos del triángulo de hipotenusa A′B′?', opciones: [
            { texto: `${x - y} + ${y} + ${y} y ${a} + ${a}`, bien: true },
            { texto: `${x - y} + ${y} y ${a} + ${a}`, porque: 'Falta lo que B′ quedó al otro lado de su banda: tanto como estaba B de este lado.' },
            { texto: `${x - y} + ${y} + ${y} y ${a}`, porque: 'Falta lo que A′ quedó al otro lado de su banda: tanto como estaba A de este lado.' }],
          queda: { dibuja: [{ poli: ['A′', 'K', 'B′'] }, { seg: ['A′', 'K'], punteado: true, sinPuntos: true }, { seg: ['K', 'B′'], punteado: true, sinPuntos: true }, { recto: ['A′', 'K', 'B′'] }] } }],
        cierre: { texto: 'Un reflejo conserva los largos, así que el recorrido mide lo mismo que A′B′.', ec: [X, ' = ', { raiz: [cuad(h), ' + ', cuad(v)] }, ` = ${c}`] },
        comprobar: () => cerca(G.dist(p.A, p.M) + G.dist(p.M, p.N) + G.dist(p.N, p.B), c) && cerca(G.angulo(p.A, p.M, p.u), G.angulo(p.N, p.M, C)) };
    } };

  const eje = { id: 'eje-escondido', nombre: 'El eje escondido',
    senal: 'De dos vértices opuestos salen parejas de lados iguales.',
    regla: ['dos parejas de lados iguales  ⇒  AC es eje'],
    generar(rng) {
      const a = rng.entero(22, 62), c = rng.elegir(Array.from({ length: 41 }, (_, i) => 20 + i).filter(k => Math.abs(k - a) > 6)), pideB = rng.moneda(), b = 180 - a - c;
      // Cometa ABCD: AC es el eje; a = BAC, c = BCA.
      const p = { A: [0, 0], C: [10, 0] }; p.B = G.corte(p.A, G.polar(p.A, 1, a), p.C, G.polar(p.C, 1, 180 - c)); p.D = [p.B[0], -p.B[1]]; p.M = G.entre(p.A, p.B); p.N = G.entre(p.C, p.D);
      return { pide: `AB = AD y CB = CD. El ángulo A mide ${2 * a}°${pideB ? ` y el C mide ${2 * c}°. Halla el ángulo B` : ` y el B mide ${b}°. Halla el ángulo C`}.`, clave: `${a}-${c}-${pideB}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], raya: 1 }, { seg: ['A', 'D'], raya: 1 }, { seg: ['C', 'B'], raya: 2 }, { seg: ['C', 'D'], raya: 2 }, { ang: ['B', 'A', 'D'], t: gr(2 * a) }, { ang: ['B', 'C', 'D'], t: pideB ? gr(2 * c) : 'x' }, { ang: ['A', 'B', 'C'], t: pideB ? 'x' : gr(b) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El segmento AC', bien: true, dibuja: [{ seg: ['A', 'C'] }] },
            { texto: 'El segmento BD', dibuja: [{ seg: ['B', 'D'] }], porque: 'Salen dos isósceles y el camino existe, pero es más largo. Busca la recta que parte la figura en mitades iguales.' },
            { texto: 'El segmento MN, por la mitad de dos lados', dibuja: [{ seg: ['M', 'N'] }], porque: 'Corta la figura en partes distintas y no aprovecha los lados iguales.' }],
          queda: { dibuja: [{ seg: ['A', 'C'] }] } },
          { pregunta: '¿Qué es AC para la figura?', opciones: [
            { texto: 'Un eje de simetría: B y D son simétricos', bien: true },
            { texto: 'Un segmento cualquiera: B y D no se relacionan', porque: 'A y C están a la misma distancia de B que de D. Por eso están en la mediatriz de BD.' },
            { texto: 'Un lado igual a AB y a AD', porque: 'Las marcas solo igualan AB con AD y CB con CD. De AC no dicen nada.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C'] }] } },
          { pregunta: '¿Qué ángulos conoces en el triángulo ABC?', opciones: pideB ? [
            { texto: `En A, ${a}°, y en C, ${c}°: las mitades`, bien: true },
            { texto: `En A, ${2 * a}°, y en C, ${2 * c}°: los enteros`, porque: 'Esos ángulos van hasta D. El eje deja la mitad de cada uno en el triángulo ABC.' },
            { texto: 'Solo el recto, que está en B', porque: 'Nada dice que AB y BC sean perpendiculares.' }] : [
            { texto: `En A, ${a}°, la mitad, y en B, ${b}°`, bien: true },
            { texto: `En A, ${2 * a}°, y en B, ${b}°, los dos enteros`, porque: 'El ángulo A va hasta D. El eje deja la mitad en el triángulo ABC.' },
            { texto: `En A, ${a}°, y en B, la mitad de ${b}°`, porque: 'El eje pasa por A y por C. Al ángulo B no lo corta.' }],
          queda: { dibuja: [{ ang: ['B', 'A', 'C'] }, { ang: [pideB ? 'B' : 'A', pideB ? 'C' : 'B', pideB ? 'A' : 'C'] }] } }],
        cierre: { texto: pideB ? 'En el triángulo ABC, los tres ángulos suman 180°.' : `En el triángulo ABC, el ángulo en C mide ${c}°. El eje parte x en dos iguales.`, ec: pideB ? [X, ` = 180° − ${a}° − ${c}° = ${b}°`] : [X, ` = 2 · ${c}° = ${2 * c}°`] },
        comprobar: () => cerca(G.angulo(p.A, p.B, p.C), b) && cerca(G.angulo(p.B, p.C, p.D), 2 * c) && cerca(G.dist(p.C, p.B), G.dist(p.C, p.D)) };
    } };

  const doblez = { id: 'papel-doblado', nombre: 'El papel doblado',
    senal: 'Se dobla un papel y un vértice cae en otro punto.',
    regla: ['el doblez es el eje: AD = AD′, DE = D′E'],
    generar(rng) {
      // Rectángulo ABCD con A abajo a la izquierda, AB = alto, AD = largo; D cae en D′, sobre BC, al doblar por AE.
      const [bd, ab, ad] = rng.elegir([[3, 4, 5], [6, 8, 10], [9, 12, 15], [4, 3, 5], [8, 6, 10], [12, 9, 15], [12, 16, 20], [15, 8, 17], [16, 12, 20], [15, 20, 25], [8, 15, 17]]), pideE = rng.moneda();
      const dc = ad - bd, x = ad * dc / ab, p = { A: [0, ab], B: [0, 0], C: [ad, 0], D: [ad, ab], 'D′': [bd, 0], E: [ad, ab - x], F: [bd, ab] };
      const esX = Number.isInteger(x) && pideE;
      return { pide: `El rectángulo ABCD se dobla por AE y el vértice D cae en D′, sobre BC. Halla ${esX ? 'DE' : 'D′C'}.`, clave: `${ab}-${ad}-${esX}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: String(ab) }, { seg: ['B', 'C'] }, { seg: ['C', 'D'] }, { seg: ['A', 'D'], largo: String(ad) }, { seg: ['A', 'E'], punteado: true }, { seg: ['D′', 'E'] }, { punto: 'D′' }] },
        pasos: [
          { pregunta: '¿Qué segmento trazas?', opciones: [
            { texto: 'AD′: es AD después de doblar', bien: true, dibuja: [{ seg: ['A', 'D′'] }] },
            { texto: 'DD′: une el vértice con su imagen', dibuja: [{ seg: ['D', 'D′'] }], porque: 'El doblez corta a DD′ por la mitad, pero no conoces ese largo. Hay otro segmento que conserva una medida conocida.' },
            { texto: 'D′F: perpendicular a AD', dibuja: [{ seg: ['D′', 'F'] }, { recto: ['D′', 'F', 'D'] }], porque: 'D′F mide lo mismo que AB. Falta usar el doblez.' }],
          queda: { dibuja: [{ seg: ['A', 'D′'] }] } },
          { pregunta: '¿Cuánto mide AD′?', opciones: [
            { texto: `${ad}, porque doblar conserva las medidas`, bien: true },
            { texto: `${ab}, porque sale del vértice A igual que AB`, porque: 'AB es un cateto del triángulo ABD′, y AD′ es la hipotenusa: no pueden medir lo mismo.' },
            { texto: `Menos que ${ad}, porque el papel se encoge al doblar`, porque: 'Doblar es reflejar en AE: ningún largo cambia.' }],
          queda: { dibuja: [{ seg: ['A', 'D′'], largo: String(ad) }] } },
          { pregunta: '¿En qué triángulo usas Pitágoras primero?', opciones: [
            { texto: 'En ABD′: conoces dos lados', bien: true, dibuja: [{ poli: ['A', 'B', 'D′'] }] },
            { texto: 'En D′CE: tiene el ángulo recto en C', dibuja: [{ poli: ['D′', 'C', 'E'] }], porque: 'Es rectángulo, pero de él todavía no conoces ningún lado.' },
            { texto: 'En AD′E: es la imagen de ADE', dibuja: [{ poli: ['A', 'D′', 'E'] }], porque: 'Es rectángulo en D′, pero solo conoces AD′.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'D′'] }, { recto: ['A', 'B', 'D′'] }, { seg: ['B', 'D′'], largo: String(bd) }] } },
          ...(esX ? [{ pregunta: 'Si DE = x, ¿qué sabes del triángulo D′CE?', opciones: [
            { texto: `D′E = x, D′C = ${dc} y CE = ${ab} − x`, bien: true },
            { texto: `D′E = x, D′C = ${dc} y CE = x`, porque: `CE y DE juntos forman CD, que mide ${ab}. Nada dice que sean iguales.` },
            { texto: `D′E = ${ab} − x, D′C = ${dc} y CE = x`, porque: 'D′E es DE después de doblar: conserva su largo, x.' }],
          queda: { dibuja: [{ poli: ['D′', 'C', 'E'] }, { seg: ['D′', 'E'], largo: 'x' }] } }] : [])],
        cierre: esX ? { texto: `Con Pitágoras en D′CE: x² = ${dc}² + (${ab} − x)².`, ec: [X, ` = ${x}`] } : { texto: `BD′ mide ${bd} y BC mide ${ad}. La diferencia es D′C.`, ec: ['D′C', ` = ${ad} − ${bd} = ${dc}`] },
        comprobar: () => { const r = refleja(p.D, p.A, p.E); return G.dist(r, p['D′']) < 1e-9 && cerca(G.dist(p['D′'], p.C), dc) && cerca(G.dist(p.D, p.E), x); } };
    } };

  const bisectriz = { id: 'reflejo-en-la-bisectriz', nombre: 'Reflejar en la bisectriz',
    senal: 'Hay una bisectriz y un ángulo es el doble de otro.',
    regla: ['B = 2C  ⇒  AC = AB + BD'],
    generar(rng) {
      // Triángulo con B = 2C. D en BC, AD bisectriz de A. b² = c(c + a). Se prueban lados enteros con BD también entero.
      const [c, bd, b, a] = rng.elegir(LISTA), T = G.triangulo(a, b, c), p = { ...T, D: [bd, 0] };
      p['B′'] = G.entre(p.A, p.C, c / b); p.H = [p.A[0], 0]; p.N = G.pie(p.D, p.A, p.C);
      p.M = G.entre(p.A, p.C);
      return { pide: `AD es bisectriz y el ángulo B es el doble del C. AB = ${c} y BD = ${bd}. Halla AC.`, clave: `${c}-${bd}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: String(c) }, { seg: ['B', 'D'], largo: String(bd) }, { seg: ['D', 'C'] }, { seg: ['A', 'C'] }, { seg: ['A', 'D'] }, { ang: ['B', 'A', 'D'], raya: 1 }, { ang: ['D', 'A', 'C'], raya: 1 }, { ang: ['A', 'B', 'C'], t: '2α' }, { ang: ['A', 'C', 'B'], t: 'α' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El simétrico de B respecto de AD, sobre AC', bien: true, dibuja: [{ seg: ['D', 'B′'] }] },
            { texto: 'La altura AH, perpendicular a BC', dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }], porque: 'La altura no usa la bisectriz, y el triángulo no es isósceles: H y D no coinciden.' },
            { texto: 'La mediana desde B, hasta la mitad de AC', dibuja: [{ seg: ['B', 'M'] }], porque: 'La mediana parte AC en dos mitades, pero no se relaciona con la bisectriz ni con los ángulos.' }],
          queda: { dibuja: [{ seg: ['D', 'B′'] }] } },
          { pregunta: '¿Qué medidas copia el reflejo?', opciones: [
            { texto: `AB′ = ${c}, B′D = ${bd} y el ángulo AB′D = 2α`, bien: true },
            { texto: `AB′ = ${bd}, B′D = ${c} y el ángulo AB′D = α`, porque: 'A está en el eje y no se mueve: AB pasa a ser AB′. El ángulo de B también se conserva entero.' },
            { texto: `Solo AB′ = ${c}; las demás medidas cambian`, porque: 'Un reflejo conserva todas las medidas, también BD y el ángulo de B.' }],
          queda: { dibuja: [{ poli: ['A', 'B′', 'D'] }, { seg: ['A', 'B′'], largo: String(c) }, { seg: ['D', 'B′'], largo: String(bd) }, { ang: ['A', 'B′', 'D'] }] } },
          { pregunta: '¿Qué triángulo es DB′C?', opciones: [
            { texto: 'Isósceles, con B′D = B′C', bien: true },
            { texto: 'Isósceles, con DB′ = DC', porque: 'Los ángulos iguales están en D y en C. Los lados iguales son los que van frente a ellos.' },
            { texto: 'Rectángulo, con el ángulo recto en B′', porque: 'El ángulo en B′ es 180° − 2α. Nada dice que mida 90°.' }],
          queda: { dibuja: [{ seg: ['B′', 'C'], largo: String(bd) }] } }],
        cierre: { texto: 'El ángulo exterior en B′ es 2α y el de C es α, así que el de D también es α.', ec: ['AC = AB′ + B′C', ` = ${c} + ${bd} = ${b}`] },
        comprobar: () => cerca(G.angulo(p.A, p.B, p.C), 2 * G.angulo(p.A, p.C, p.B)) && cerca(G.angulo(p.B, p.A, p.D), G.angulo(p.D, p.A, p.C)) && cerca(G.dist(p.A, p.C), c + bd) && cerca(G.dist(p.D, p['B′']), bd) };
    } };
  // Lados con B = 2C: b² = c(c + a) y, por la bisectriz, BD = b − c. AB y BD enteros bastan: a sale de la igualdad.
  const LISTA = [];
  for (let c = 4; c <= 14; c++) for (let bd = 2; bd <= 9; bd++) { const b = c + bd, a = b * b / c - c; if (a < b + c && a > bd * 1.3 && b < 1.75 * c && b > 1.3 * c && a * a + c * c - b * b > 0.16 * a * c) LISTA.push([c, bd, b, a]); }

  const central = { id: 'media-vuelta', nombre: 'Media vuelta en un paralelogramo',
    senal: 'Un segmento pasa por el centro de un paralelogramo.',
    regla: ['toda recta por el centro parte el área en dos mitades'],
    generar(rng) {
      const w = rng.entero(9, 16), h = rng.entero(5, 9), s = rng.entero(2, 4), n = rng.entero(20, 60) * 2, t = rng.elegir([0.22, 0.28, 0.33, 0.68, 0.74, 0.8]);
      const p = { A: [0, 0], B: [w, 0], C: [w + s, h], D: [s, h] }; p.O = G.entre(p.A, p.C);
      p.E = G.entre(p.A, p.B, t); p.F = [2 * p.O[0] - p.E[0], h]; p.H = [p.F[0], 0]; p.K = G.entre(p.A, p.D); p.J = G.entre(p.B, p.C);
      const reg = ['A', 'E', 'F', 'D'], area = l => Math.abs(l.reduce((z, k, i) => { const a = p[k], b = p[l[(i + 1) % l.length]]; return z + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
      return { pide: `El paralelogramo ABCD tiene centro O y área ${n}. EF pasa por O. Halla el área sombreada.`, clave: `${n}-${t}`,
        figura: { puntos: p, dibujo: [{ poli: reg }, { poli: reg }, { poli: reg }, { seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'D'] }, { seg: ['D', 'A'] }, { seg: ['E', 'F'] }, { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La diagonal AC, que pasa por O', bien: true, dibuja: [{ seg: ['A', 'C'] }] },
            { texto: 'La perpendicular FH a la base', dibuja: [{ seg: ['F', 'H'] }, { recto: ['F', 'H', 'A'] }], porque: 'Da la altura del trapecio, pero no conoces las bases. Falta usar que EF pasa por O.' },
            { texto: 'La paralela a AB que pasa por O', dibuja: [{ seg: ['K', 'J'] }], porque: 'Parte la sombra en dos trapecios sin medidas conocidas.' }],
          queda: { dibuja: [{ seg: ['A', 'C'] }] } },
          { pregunta: '¿A dónde va el triángulo AOE con media vuelta en O?', opciones: [
            { texto: 'Al triángulo COF', bien: true, dibuja: [{ poli: ['C', 'O', 'F'] }] },
            { texto: 'Al triángulo COE', dibuja: [{ poli: ['C', 'O', 'E'] }], porque: 'E no está en su sitio después de la media vuelta: pasa al otro lado de O, sobre CD, y llega a F.' },
            { texto: 'Al triángulo AOF', dibuja: [{ poli: ['A', 'O', 'F'] }], porque: 'Con media vuelta en O, A no se queda quieto: llega a C.' }],
          queda: { dibuja: [{ poli: ['C', 'O', 'F'] }, { poli: ['A', 'O', 'E'] }] } },
          { pregunta: 'Si llevas AOE a COF, ¿qué figura queda sombreada?', opciones: [
            { texto: 'El triángulo ACD, medio paralelogramo', bien: true },
            { texto: 'El triángulo COF, un cuarto del paralelogramo', porque: 'COF es solo el trozo que se movió. Sigue sombreado el resto, AOFD.' },
            { texto: 'El trapecio EBCF, la otra parte', porque: 'Solo se movió un trozo. El resto de la sombra sigue junto a AD.' }],
          queda: { dibuja: [{ poli: ['A', 'C', 'D'] }] } }],
        cierre: { texto: 'La sombra mide la mitad del paralelogramo, esté donde esté E.', ec: [S, ' = ', { frac: [String(n), '2'] }, ` = ${n / 2}`] },
        comprobar: () => cerca(area(reg), area(['A', 'B', 'C', 'D']) / 2) && cerca(G.dist(p.O, p.E), G.dist(p.O, p.F)) };
    } };

  return { unidad: 'geometria.simetria', familias: [minimo, eje, doblez, central, rebote, bisectriz, enAngulo] };
});
