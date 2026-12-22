/* «Ver el camino» de geometria.poligonos-regulares (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, O = [0, 0], X = { v: 'c-h', t: 'x' }, R3 = Math.sqrt(3), R5 = Math.sqrt(5);
  const s = n => String(n).replace('.', ','), casi = (a, b) => Math.abs(a - b) < 1e-6, cua = z => ({ sup: [z, '2'] });
  const conRaiz = (k, n) => `${k === 1 ? '' : k}√${n}`, seg = (...z) => z.map(([a, b]) => ({ seg: [a, b] }));
  const NOMBRE = { 5: 'pentágono', 6: 'hexágono', 8: 'octógono', 10: 'decágono', 12: 'dodecágono' };
  const elPoligono = n => (NOMBRE[n] ? `un ${NOMBRE[n]} regular` : `un polígono regular de ${n} lados`);
  const hexagono = l => Object.fromEntries([...'ABCDEF'].map((k, i) => [k, G.polar(O, l, 60 * i)]));
  const LADOS6 = seg('AB', 'BC', 'CD', 'DE', 'EF', 'FA');
  // Contorno de un polígono regular sin letras: puntos v0, v1… y sus lados.
  const contorno = (n, R) => { const ids = Array.from({ length: n }, (_, i) => `v${i}`);
    return { ids, puntos: Object.fromEntries(ids.map((id, i) => [id, G.polar(O, R, 360 * i / n)])), lados: ids.map((id, i) => ({ seg: [id, ids[(i + 1) % n]], sinPuntos: true })) }; };

  const equilateros = { id: 'hexagono-seis-equilateros', nombre: 'Seis equiláteros dentro del hexágono',
    senal: 'Dan el lado de un hexágono regular y piden una diagonal, o al revés.',
    regla: ['hexágono regular:  radio = lado'],
    generar(rng) {
      const l = rng.entero(2, 15), daLado = rng.moneda(), p = { O, ...hexagono(l) }; p.H = G.entre(p.A, p.C);
      return { pide: `ABCDEF es un hexágono regular. Halla ${daLado ? 'la diagonal x' : 'el lado x'}.`, clave: `${l}-${daLado}`,
        figura: { puntos: p, dibujo: [...LADOS6.map((e, i) => (i === 3 ? { ...e, largo: daLado ? s(l) : 'x' } : e)), { seg: ['A', 'C'], largo: daLado ? 'x' : conRaiz(l, 3) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Los radios OA, OB y OC', bien: true, dibuja: seg('OA', 'OB', 'OC') },
            { texto: 'La diagonal DF', dibuja: seg('DF'), porque: 'DF es paralela a AC y mide lo mismo: no aparece ninguna medida nueva.' },
            { texto: 'Las diagonales CE y EA', dibuja: seg('CE', 'EA'), porque: 'Forman un equilátero con AC, pero no lo relacionan con el lado del hexágono.' }],
          queda: { dibuja: seg('OA', 'OB', 'OC') } },
          { pregunta: '¿Qué triángulos son OAB y OBC?', opciones: [
            { texto: 'Equiláteros, con ángulos de 60°', bien: true },
            { texto: 'Isósceles, con 120° en O', porque: 'La vuelta entera se reparte entre seis triángulos: a cada uno le tocan 60° en O.' },
            { texto: 'Rectángulos, con 90° en O', porque: 'Eso pasa en el cuadrado, donde la vuelta se reparte entre cuatro. Aquí son seis.' }],
          queda: { dibuja: [{ poli: ['O', 'A', 'B'] }, { poli: ['O', 'B', 'C'] }] } },
          { pregunta: '¿Cómo corta OB a la diagonal AC?', opciones: [
            { texto: 'En su punto medio y a 90°', bien: true },
            { texto: 'En su punto medio, pero no a 90°', porque: 'OABC es un rombo, porque sus cuatro lados miden igual. Sus diagonales son perpendiculares.' },
            { texto: 'A 90°, pero más cerca de A', porque: 'A y C están a la misma distancia de O y de B, así que OB pasa por el medio.' }],
          queda: { dibuja: [{ seg: ['A', 'H'], raya: 1 }, { seg: ['H', 'C'], raya: 1 }, { recto: ['O', 'H', 'C'] }] } }],
        cierre: { texto: 'AC son dos alturas de equilátero, y cada una mide el lado por √3 entre 2.', ec: daLado ? [X, ' = 2 · ', { frac: [`${l}√3`, '2'] }, ` = ${l}√3`] : [`${l}√3 = 2 · `, { frac: [[X, ' · √3'], '2'] }, '   ·   ', X, ` = ${l}`] },
        comprobar: () => casi(G.dist(p.A, p.C), l * R3) && casi(G.dist(p.A, p.B), l) && casi(G.angulo(p.O, p.H, p.C), 90) };
    } };

  // Lado l y tramo m = CM con x² = 3l² + m² entero, o M en el punto medio.
  const HEX90 = []; for (let l = 4; l <= 24; l++) for (let m = Math.ceil(l * 0.15); m < l; m++) { const x = Math.sqrt(3 * l * l + m * m); if (x % 1 === 0) HEX90.push([l, m, s(x)]); }
  for (let k = 1; k <= 8; k++) HEX90.push([2 * k, k, conRaiz(k, 13)]);
  const recto = { id: 'hexagono-angulo-recto', nombre: 'El ángulo recto escondido del hexágono',
    senal: 'En un hexágono regular, un segmento va de un vértice a un punto de otro lado.',
    regla: ['hexágono regular:  AC ⊥ CD'],
    generar(rng) {
      const [l, m, xt] = rng.elegir(HEX90), p = { O, ...hexagono(l) }, x = Math.sqrt(3 * l * l + m * m); p.M = G.entre(p.C, p.D, m / l);
      return { pide: `ABCDEF es un hexágono regular de lado ${l}. Halla x.`, clave: `${l}-${m}`,
        figura: { puntos: p, dibujo: [...LADOS6.filter((e, i) => i !== 2), { seg: ['C', 'M'], largo: s(m) }, { seg: ['M', 'D'] }, { seg: ['A', 'M'], largo: 'x' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La diagonal AC', bien: true, dibuja: seg('AC') },
            { texto: 'La diagonal BD', dibuja: seg('BD'), porque: 'BD no llega a A. No forma un triángulo que tenga a x de lado.' },
            { texto: 'El segmento BM', dibuja: seg('BM'), porque: 'El triángulo ABM tiene a x, pero no conoces BM ni sus ángulos.' }],
          queda: { dibuja: seg('AC') } },
          { pregunta: '¿Cuánto mide el ángulo ACD?', opciones: [
            { texto: '90°, porque 120° − 30° = 90°', bien: true },
            { texto: '120°, como todo ángulo del hexágono', porque: '120° es el ángulo BCD entero. AC le quita el ángulo de la base del isósceles ABC.' },
            { texto: '60°, porque AC lo parte en mitades', porque: 'AC no pasa por el centro. En el isósceles ABC, los ángulos de la base miden 30°.' }],
          queda: { dibuja: [{ poli: ['A', 'C', 'M'] }, { recto: ['A', 'C', 'M'] }] } },
          { pregunta: '¿Cuánto mide AC?', opciones: [
            { texto: `${l}√3, dos alturas de equilátero`, bien: true },
            { texto: `${2 * l}, el doble del lado`, porque: 'Eso mide AD, la diagonal que pasa por el centro. AC es más corta.' },
            { texto: `${l}√2, como la diagonal del cuadrado`, porque: 'En el cuadrado, los dos lados forman 90°. Aquí AB y BC forman 120°.' }],
          queda: { dibuja: [{ seg: ['A', 'C'], largo: `${l}√3` }] } }],
        cierre: { texto: 'En el triángulo rectángulo ACM, x es la hipotenusa.', ec: [X, ' = ', { raiz: [cua({ par: [`${l}√3`] }), ' + ', cua(s(m))] }, ' = ', { raiz: [`${3 * l * l} + ${m * m}`] }, ` = ${xt}`] },
        comprobar: () => casi(G.dist(p.A, p.M), x) && casi(G.angulo(p.A, p.C, p.D), 90) && casi(G.dist(p.C, p.M), m) };
    } };

  const cuadradoSemi = { id: 'cuadrado-en-semicircunferencia', nombre: 'El radio al vértice del cuadrado',
    senal: 'Un cuadrado está dentro de una semicircunferencia, con un lado sobre el diámetro.',
    regla: [cua('radio'), ' = ', cua('lado'), ' + ', { sup: [{ par: [{ frac: ['lado', '2'] }] }, '2'] }],
    generar(rng) {
      const daLado = rng.moneda(), k = rng.entero(1, 10), l = daLado ? 2 * k : 2 * k * R5, m = l / 2, R = m * R5; // con lado 2k√5, el radio es 5k
      const p = { O, A: [-m, 0], B: [m, 0], C: [m, l], D: [-m, l], P: [-R, 0], Q: [R, 0], T: [0, R] };
      return { pide: daLado ? 'ABCD es un cuadrado y PQ, el diámetro de la semicircunferencia. Halla su radio x.' : `La semicircunferencia tiene radio ${5 * k}. Halla el lado x del cuadrado ABCD.`, clave: `${daLado}-${k}`,
        figura: { puntos: p, dibujo: [{ arco: ['O', 'Q', 'P'] }, ...seg('PA', 'AB', 'BQ'), { seg: ['B', 'C'], largo: daLado ? s(l) : 'x' }, ...seg('CD', 'DA'), { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El radio OC', bien: true, dibuja: seg('OC') },
            { texto: 'La diagonal AC', dibuja: seg('AC'), porque: 'AC sería diámetro si los cuatro vértices estuvieran en la circunferencia. Aquí A está sobre el diámetro PQ.' },
            { texto: 'El radio OT, perpendicular a PQ', dibuja: seg('OT'), porque: 'OT no termina en el lado CD: sigue de largo. No forma un triángulo con el lado del cuadrado.' }],
          queda: { dibuja: [{ seg: ['O', 'C'], largo: daLado ? 'x' : s(5 * k) }] } },
          { pregunta: '¿Qué parte del lado AB es OB?', opciones: [
            { texto: 'La mitad: O es su punto medio', bien: true },
            { texto: 'Todo el lado: OB mide lo mismo que BC', porque: 'El lado entero es AB. O está entre A y B, a la misma distancia de los dos.' },
            { texto: 'No se sabe: falta otro dato', porque: 'OC y OD son radios iguales. Por eso el cuadrado queda centrado en O.' }],
          queda: { dibuja: [{ poli: ['O', 'B', 'C'] }, { recto: ['O', 'B', 'C'] }] } },
          { pregunta: '¿Qué igualdad cumple el triángulo OBC?', opciones: [
            { ec: [cua('OC'), ' = ', cua('BC'), ' + ', { sup: [{ par: [{ frac: ['BC', '2'] }] }, '2'] }], bien: true },
            { ec: [cua('BC'), ' = ', cua('OC'), ' + ', { sup: [{ par: [{ frac: ['BC', '2'] }] }, '2'] }], porque: 'El ángulo recto está en B, así que la hipotenusa es OC y no BC.' },
            { ec: [cua('OC'), ' = ', cua('BC'), ' + ', cua('BC')], porque: 'Eso vale para la diagonal del cuadrado. El cateto OB es solo medio lado.' }] }],
        cierre: { texto: 'El radio es la hipotenusa; los catetos son el lado y medio lado.',
          ec: daLado ? [X, ' = ', { raiz: [cua(s(l)), ' + ', cua(s(k))] }, ' = ', { raiz: [s(5 * k * k)] }, ...(k === 1 ? [] : [` = ${conRaiz(k, 5)}`])] : [cua(s(5 * k)), ' = ', { frac: [['5 · ', cua(X)], '4'] }, '   ·   ', X, ` = ${2 * k}√5`] },
        comprobar: () => casi(G.dist(O, p.C), daLado ? Math.sqrt(l * l + l * l / 4) : 5 * k) && casi(G.dist(p.B, p.C), G.dist(p.A, p.B)) };
    } };

  // Dos diagonales desde A que abarcan k arcos; o dos que se cruzan y miran k y j arcos. v: los vértices A, B, C (y D).
  const DESDE_A = [], CRUCE = [];
  for (const n of [5, 6, 8, 9, 10, 12]) for (let d = 2; d < n - 2; d++) for (let k = 1; d + k <= n - 2; k++) if (180 * k % n === 0) DESDE_A.push({ n, k, j: 0, v: [0, d, d + k] });
  for (const n of [5, 8, 9, 10, 12]) for (let a = 1; a <= 4; a++) for (let b = 1; b <= 4; b++) for (let c = a; c <= 4; c++) { const d = n - a - b - c; if (d < 1 || d > 5 || 180 * (a + c) % n || a + c === n / 2) continue;
    const [A, B, C, D] = [0, a, a + b, a + b + c].map(i => G.polar(O, 10, 360 * i / n)), P = G.corte(A, C, B, D); if (G.dist(P, G.pie(P, A, B)) < 3.5) continue; // con P pegado a AB, la x sale del polígono
    CRUCE.push({ n, k: a, j: c, v: [0, a, a + b, a + b + c] }); }
  const arcos = q => (q === 1 ? '1 arco' : `${q} arcos`);
  const diagonales = { id: 'angulos-con-la-circunscrita', nombre: 'La circunferencia que ordena las diagonales',
    senal: 'Piden el ángulo entre dos diagonales de un polígono regular.',
    regla: ['cada lado abarca un arco de 360° ÷ n'],
    generar(rng) {
      const cruce = rng.moneda(), { n, k, j, v } = rng.elegir(cruce ? CRUCE : DESDE_A), R = 10, c = contorno(n, R), p = { O, ...c.puntos };
      v.forEach((i, z) => { p['ABCD'[z]] = p[c.ids[i]]; }); p.M = G.entre(p[c.ids[v[1]]], p[c.ids[(v[1] + 1) % n]]); if (cruce) p.P = G.corte(p.A, p.C, p.B, p.D);
      const x = 180 * (k + j) / n, arco = 360 / n;
      return { pide: `La figura muestra ${elPoligono(n)}. Halla el ángulo x.`, clave: `${n}-${v.join('.')}`,
        figura: { puntos: p, dibujo: [...c.lados, ...(cruce ? [...seg('AC', 'BD'), { ang: ['A', 'P', 'B'], t: 'x' }, { punto: 'P' }] : [...seg('AB', 'AC'), { ang: ['B', 'A', 'C'], t: 'x' }])] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La circunferencia que pasa por los vértices', bien: true, dibuja: [{ circ: ['O', R] }] },
            { texto: 'La circunferencia que toca los lados por dentro', dibuja: [{ circ: ['O', R * Math.cos(Math.PI / n)] }], porque: 'Esa no pasa por los vértices, y las diagonales salen de los vértices.' },
            { texto: 'Una apotema, del centro a un lado', dibuja: [{ seg: ['O', 'M'], sinPuntos: true }], porque: 'La apotema sirve para lados y áreas. No forma parte de los ángulos entre diagonales.' }],
          queda: { dibuja: [{ circ: ['O', R] }] } },
          { pregunta: '¿Cuánto mide el arco entre dos vértices vecinos?', opciones: [
            { texto: `${arco}°, la vuelta entre ${n}`, bien: true },
            { texto: n === 6 ? '90°, como en el cuadrado' : `${180 - arco}°, como el ángulo interior`, porque: `Los ${n} arcos iguales completan una vuelta. Con ese valor pasarían de 360°.` },
            { texto: `${s(180 / n)}°, media vuelta entre ${n}`, porque: `Los ${n} arcos completan la vuelta entera, que son 360°.` }] },
          { pregunta: cruce ? '¿Cómo sale x de los arcos AB y CD?' : `x abarca ${arcos(k)}. ¿Cómo sale su medida?`, opciones: cruce ? [
            { texto: `Es la mitad de su suma: ${arcos(k)} y ${arcos(j)}`, bien: true },
            { texto: `Es la mitad del arco AB solo: ${arcos(k)}`, porque: 'Así se mide un ángulo con vértice en la circunferencia. P está adentro y mira también el arco CD.' },
            { texto: `Es la suma de los dos: ${k + j} arcos en total`, porque: 'Al ángulo interior le toca la mitad de la suma de los dos arcos.' }]
            : [
              { texto: 'Es la mitad de lo que abarca', bien: true },
              { texto: 'Es igual a lo que abarca', porque: 'Eso vale para un ángulo con vértice en el centro. A está en la circunferencia.' },
              { texto: 'Es el doble de lo que abarca', porque: 'Va al revés: el arco es el doble del ángulo inscrito.' }] }],
        cierre: { texto: cruce ? 'x es un ángulo interior: la semisuma de los dos arcos que mira.' : 'x es un ángulo inscrito: la mitad de su arco.', ec: [X, ' = ', { frac: [cruce ? `${k * arco}° + ${j * arco}°` : `${k * arco}°`, '2'] }, ` = ${x}°`] },
        comprobar: () => casi(cruce ? G.angulo(p.A, p.P, p.B) : G.angulo(p.B, p.A, p.C), x) };
    } };

  const areaCentral = { id: 'area-con-triangulo-central', nombre: 'El área desde el triángulo central',
    senal: 'Dan el radio de un octógono o de un dodecágono regular y piden su área.',
    regla: ['área = n · área del triángulo central'],
    generar(rng) {
      const n = rng.elegir([8, 12]), R = 2 * rng.entero(1, 8), a = 360 / n, c = contorno(n, R), p = { O, ...c.puntos, A: c.puntos.v0, B: c.puntos.v1, C: c.puntos.v2 };
      p.H = G.pie(p.A, O, p.B); p.M = G.entre(p.A, p.B); p.N = G.entre(O, p.B);
      const alt = n === 12 ? s(R / 2) : conRaiz(R / 2, 2), area = n === 12 ? s(3 * R * R) : `${2 * R * R}√2`;
      return { pide: `El ${NOMBRE[n]} regular está inscrito en una circunferencia de radio ${R}. Halla su área.`, clave: `${n}-${R}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', R] }, ...c.lados, { punto: 'O' }, { punto: 'A' }, { punto: 'B' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Los radios OA y OB', bien: true, dibuja: seg('OA', 'OB') },
            { texto: 'La apotema OM', dibuja: seg('OM'), porque: 'La fórmula con apotema pide también el lado, y no conoces ninguno de los dos.' },
            { texto: 'La diagonal AC', dibuja: seg('AC'), porque: 'Corta un triángulo de la orilla, que no tiene al radio de lado.' }],
          queda: { dibuja: [{ seg: ['O', 'A'] }, { seg: ['O', 'B'], largo: s(R) }, { poli: ['O', 'A', 'B'] }] } },
          { pregunta: '¿Cuánto mide el ángulo AOB?', opciones: [
            { texto: `${a}°, la vuelta entre ${n}`, bien: true },
            { texto: `${180 - a}°, el ángulo interior`, porque: 'Ese es el ángulo entre dos lados seguidos. El de O es uno de los que completan la vuelta.' },
            { texto: '60°, como en el hexágono', porque: `El hexágono reparte la vuelta entre 6. Aquí se reparte entre ${n}.` }],
          queda: { dibuja: [{ ang: ['A', 'O', 'B'], t: `${a}°` }] } },
          { pregunta: '¿Qué altura trazas en OAB?', opciones: [
            { texto: 'Desde A, sobre OB', bien: true, dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', 'O'] }] },
            { texto: 'Desde O, sobre AB', dibuja: [{ seg: ['O', 'M'] }, { recto: ['O', 'M', 'A'] }], porque: `Esa altura parte en dos el ángulo de ${a}°, y pierdes el triángulo notable.` },
            { texto: 'Desde A, al medio de OB', dibuja: [{ seg: ['A', 'N'] }], porque: 'Eso es una mediana. La altura tiene que caer perpendicular a OB.' }],
          queda: { dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', 'O'] }] } }],
        cierre: { texto: n === 12 ? `AH está frente a 30°: mide la mitad del radio, ${alt}. Son 12 triángulos iguales de base ${R}.` : `AH es cateto de un triángulo de 45°: mide ${alt}. Son 8 triángulos iguales de base ${R}.`, ec: [`S = ${n} · `, { frac: [`${R} · ${alt}`, '2'] }, ` = ${area}`] },
        comprobar: () => casi(c.ids.reduce((t, id, i) => { const P = p[id], Q = p[c.ids[(i + 1) % n]]; return t + (P[0] * Q[1] - P[1] * Q[0]) / 2; }, 0), n === 12 ? 3 * R * R : 2 * R * R * Math.SQRT2) };
    } };

  const equilatero = { id: 'equilatero-inscrito', nombre: 'El radio en el triángulo equilátero',
    senal: 'Un triángulo equilátero está inscrito en una circunferencia y dan el radio o el lado.',
    regla: ['triángulo equilátero:  apotema = R/2'],
    generar(rng) {
      const daRadio = rng.moneda(), R = rng.entero(2, 14), p = { O, A: G.polar(O, R, 90), B: G.polar(O, R, 210), C: G.polar(O, R, 330), K: [-R, 0], L: [R, 0], T: [R * 0.8, R] }; p.M = G.entre(p.B, p.C);
      return { pide: daRadio ? `El triángulo equilátero ABC está inscrito en una circunferencia de radio ${R}. Halla x.` : 'El triángulo equilátero ABC está inscrito en la circunferencia. Halla su radio.', clave: `${daRadio}-${R}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', R] }, ...seg('AB', 'AC'), { seg: ['B', 'C'], largo: daRadio ? 'x' : conRaiz(R, 3) }, { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Qué dos trazos juntan el radio con el lado?', opciones: [
            { texto: 'El radio OB y la apotema OM', bien: true, dibuja: seg('OB', 'OM') },
            { texto: 'El diámetro KL y el radio OA', dibuja: seg('KL', 'OA'), porque: 'KL es paralelo a BC y mide dos radios, pero no forma un triángulo con el lado.' },
            { texto: 'El radio OA y la tangente en A', dibuja: seg('OA', 'AT'), porque: 'Su ángulo recto queda afuera, entre OA y la tangente. Ningún lado de ABC es cateto ahí.' }],
          queda: { dibuja: [{ seg: ['O', 'B'], largo: daRadio ? s(R) : 'R' }, { seg: ['O', 'M'] }, { recto: ['O', 'M', 'B'] }] } },
          { pregunta: '¿Cuánto mide el ángulo BOM?', opciones: [
            { texto: '60°, la mitad del central', bien: true },
            { texto: '120°, igual que el central', porque: 'El central BOC sí mide 120°, pero la apotema lo parte en dos mitades.' },
            { texto: '30°, la mitad del ángulo ABC', porque: 'Ese es el ángulo OBM, porque OB parte en dos el ángulo de 60° en B.' }],
          queda: { dibuja: [{ poli: ['O', 'M', 'B'] }, { ang: ['B', 'O', 'M'], t: '60°' }] } },
          { pregunta: '¿Cómo sale MB del radio?', opciones: [
            { ec: ['MB = OB · ', { frac: ['√3', '2'] }], bien: true },
            { ec: ['MB = ', { frac: ['OB', '2'] }], porque: 'Esa es la apotema OM, que está frente al ángulo de 30°. MB está frente a 60°.' },
            { ec: ['MB = OB · √3'], porque: 'OB es la hipotenusa: ningún cateto puede ser mayor que ella.' }] }],
        cierre: { texto: 'M es el punto medio de BC, así que el lado mide dos veces MB.', ec: daRadio ? [X, ` = 2 · ${R} · `, { frac: ['√3', '2'] }, ` = ${conRaiz(R, 3)}`] : [`${conRaiz(R, 3)} = 2 · R · `, { frac: ['√3', '2'] }, `   ·   R = ${R}`] },
        comprobar: () => casi(G.dist(p.B, p.C), R * R3) && casi(G.dist(O, p.M), R / 2) && casi(G.angulo(p.B, O, p.M), 60) };
    } };

  // Un equilátero (q = 3) o un cuadrado (q = 4) sobre el lado AB, hacia adentro; t es el ángulo EAF. Hacia afuera, x sale
  // de 15° o menos en casi todos y no se lee en 360 px.
  const COMPARTEN = [];
  for (const n of [4, 5, 6, 8, 9, 10, 12, 15]) for (const q of [3, 4]) { const i = 180 - 360 / n, e = q === 3 ? 60 : 90, t = i - e; if (t < 15 || t === 60) continue; COMPARTEN.push({ n, q, i, e, t, x: (180 - t) / 2 }); }
  const comparten = { id: 'dos-poligonos-un-lado', nombre: 'Dos polígonos que comparten un lado',
    senal: 'Dentro de un polígono regular hay un equilátero o un cuadrado con un lado en común.',
    regla: ['lado común  ⇒  AE = AB = AF'],
    generar(rng) {
      const { n, q, i, e, t, x } = rng.elegir(COMPARTEN), v = [O, [10, 0]], p = {};
      for (let k = 2; k < n; k++) v.push(G.suma(v[k - 1], G.polar(O, 10, 360 / n * (k - 1))));
      const ids = v.map((_, k) => (k === 0 ? 'A' : k === 1 ? 'B' : k === n - 1 ? 'E' : `v${k}`)); ids.forEach((id, k) => { p[id] = v[k]; });
      p.F = q === 3 ? G.polar(O, 10, 60) : [0, 10]; if (q === 4) p.G = [10, 10];
      const chico = q === 3 ? 'equilátero' : 'cuadrado';
      return { pide: `La figura muestra ${n === 4 ? 'un cuadrado' : elPoligono(n)}. ${q === 3 ? 'El triángulo ABF es equilátero' : 'ABGF es un cuadrado'}. Halla x.`, clave: `${n}-${q}`,
        figura: { puntos: p, dibujo: [...ids.map((id, k) => ({ seg: [id, ids[(k + 1) % n]], sinPuntos: true })), ...(q === 3 ? seg('BF', 'FA') : seg('BG', 'GF', 'FA')), ...seg('EF'), { ang: ['A', 'E', 'F'], t: 'x' }] },
        pasos: [
          { pregunta: '¿Qué segmentos miden lo mismo?', opciones: [
            { texto: 'AE, AB y AF', bien: true, dibuja: seg('AE', 'AB', 'AF') },
            { texto: 'AE, EF y FA', dibuja: seg('AE', 'EF', 'FA'), porque: 'EF no es lado de ninguno de los dos polígonos. Solo une dos vértices.' },
            { texto: 'AB, BE y AE', dibuja: seg('AB', 'BE', 'AE'), porque: 'BE es una diagonal del polígono, más larga que sus lados.' }],
          queda: { dibuja: ['AE', 'AB', 'AF'].map(z => ({ seg: [...z], raya: 1 })) } },
          { pregunta: '¿Cuánto mide el ángulo EAF?', opciones: [
            { texto: `${i}° − ${e}° = ${t}°`, bien: true },
            { texto: `${i}° + ${e}° = ${i + e}°`, porque: `El ${chico} está hacia adentro: su ángulo tapa una parte del otro. Se restan.` },
            { texto: `${i}°, el ángulo interior`, porque: `Ese es el ángulo EAB. Todavía falta contar los ${e}° del ${chico}.` }],
          queda: { dibuja: [{ poli: ['E', 'A', 'F'] }, { ang: ['E', 'A', 'F'], ...(n >= 8 ? {} : { t: `${t}°` }) }] } },
          { pregunta: '¿Qué ángulos son iguales en el triángulo AEF?', opciones: [
            { texto: 'Los de E y F', bien: true },
            { texto: 'Los de A y E', porque: 'Los ángulos iguales están frente a los lados iguales. Frente a AF está E, y frente a AE está F.' },
            { texto: 'Los de A y F', porque: 'Los ángulos iguales están frente a los lados iguales. Frente a AF está E, y frente a AE está F.' }],
          queda: { dibuja: [{ ang: ['A', 'F', 'E'] }] } }],
        cierre: { texto: 'El triángulo AEF es isósceles: sus dos ángulos iguales se reparten lo que falta para 180°.', ec: [X, ' = ', { frac: [`180° − ${t}°`, '2'] }, ` = ${s(x)}°`] },
        comprobar: () => casi(G.angulo(p.A, p.E, p.F), x) && casi(G.angulo(p.E, p.A, p.F), t) };
    } };

  return { unidad: 'geometria.poligonos-regulares', familias: [equilateros, diagonales, cuadradoSemi, comparten, areaCentral, equilatero, recto] };
});
