/* «Ver el camino» de geometria.congruencia (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, RAD = Math.PI / 180;
  const gr = n => `${n}°`, casi = (a, b) => Math.abs(a - b) < 1e-6;
  const por2 = k => (k === 1 ? '√2' : `${k}√2`);
  const TERNOS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [10, 24, 26], [15, 20, 25]];
  const raizDe = (c, signo, a) => ({ raiz: [{ sup: [String(c), '2'] }, ` ${signo} `, { sup: [String(a), '2'] }] });

  // En un notable: cateto frente al ángulo y la hipotenusa, por k. t: cómo se escribe la hipotenusa.
  const NOTABLES = { 30: { op: 1, hip: 2, n: '30° y 60°' }, 37: { op: 3, hip: 5, n: '37° y 53°' }, 53: { op: 4, hip: 5, n: '37° y 53°' }, 45: { op: 1, hip: Math.SQRT2, n: '45° y 45°' } };
  const bisectriz = { id: 'bisectriz-y-distancia', nombre: 'La perpendicular desde la bisectriz',
    senal: 'Un punto está en la bisectriz y conoces su distancia a un solo lado.',
    regla: ['en la bisectriz  ⇒  igual distancia a los dos lados'],
    generar(rng) {
      const b = rng.elegir([30, 37, 53, 45]), N = NOTABLES[b], k = b === 30 || b === 45 ? rng.entero(3, 9) : rng.entero(1, 4), cd = k * N.op, db = k * N.hip, tdb = b === 45 ? por2(k) : String(db);
      const s = Math.asin(N.op / N.hip), C = [0, 0], D = [cd, 0], B = [cd + db, 0], A = [0, (cd + db) * Math.tan(s)];
      const p = { A, B, C, D, H: G.pie(D, A, B), K: G.pie(C, A, B) }; p.J = G.corte(B, G.polar(B, 1, 180 - s / RAD / 2), A, D);
      const porque = { '30° y 60°': `Ahí el cateto menor es la mitad de la hipotenusa, y ${cd} no es la mitad de ${tdb}.`, '37° y 53°': `Ahí el cateto y la hipotenusa van como 3 a 5 o como 4 a 5. ${cd} y ${tdb} no.`, '45° y 45°': `Ahí la hipotenusa es un cateto por √2, y ${tdb} no es ${cd} por √2.` };
      return { pide: 'AD es bisectriz del ángulo A. Halla el ángulo B.', clave: `${b}-${k}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'C'] }, { seg: ['A', 'B'] }, { seg: ['C', 'D'], largo: String(cd) }, { seg: ['D', 'B'], largo: tdb }, { seg: ['A', 'D'] }, { recto: ['A', 'C', 'B'] }, { ang: ['C', 'A', 'D'] }, { ang: ['D', 'A', 'B'] }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Desde D, la perpendicular a AB', bien: true, dibuja: [{ seg: ['D', 'H'] }, { recto: ['D', 'H', 'B'] }] },
            { texto: 'Desde C, la perpendicular a AB', dibuja: [{ seg: ['C', 'K'], sinPuntos: true }, { recto: ['C', 'K', 'B'] }], porque: 'C no está en la bisectriz: de esa distancia no sabes nada.' },
            { texto: 'La bisectriz del ángulo B', dibuja: [{ seg: ['B', 'J'], sinPuntos: true }], porque: 'Parte justo el ángulo que buscas, y no conoces ninguna de sus mitades.' }],
          queda: { dibuja: [{ seg: ['D', 'H'] }, { recto: ['D', 'H', 'B'] }] } },
          { pregunta: '¿Cuánto mide DH?', opciones: [
            { texto: `${cd}, igual que DC`, bien: true },
            { texto: `${tdb}, igual que DB`, porque: 'DB es la hipotenusa del triángulo DHB: mide más que el cateto DH.' },
            { texto: 'No se sabe sin el lado AB', porque: 'D está en la bisectriz de A: queda igual de lejos de los dos lados del ángulo.' }],
          queda: { dibuja: [{ poli: ['D', 'H', 'B'] }, { seg: ['D', 'H'], largo: String(cd) }] } },
          { pregunta: `¿Qué triángulo notable tiene un cateto ${cd} y la hipotenusa ${tdb}?`, opciones: ['30° y 60°', '37° y 53°', '45° y 45°'].map(n => ({ texto: `El de ${n}`, ...(n === N.n ? { bien: true } : { porque: porque[n] }) })) }],
        cierre: { texto: `B está frente a DH, el cateto que mide ${cd}.`, ec: [`B = ${b}°`] },
        comprobar: () => casi(G.dist(D, p.H), cd) && Math.abs(G.angulo(A, B, C) - b) < 0.2 && casi(G.angulo(C, A, D), G.angulo(D, A, B)) };
    } };

  const perpBisectriz = { id: 'perpendicular-a-la-bisectriz', nombre: 'Prolongar la perpendicular a la bisectriz',
    senal: 'Un segmento es perpendicular a una bisectriz y termina en ella.',
    regla: ['bisectriz y altura a la vez  ⇒  isósceles'],
    generar(rng) {
      const b = rng.entero(5, 9), e = rng.entero(2, 4), c = b + 2 * e, al = rng.entero(56, 100), A = [0, 0], B = [c, 0], C = G.polar(A, b, al), D = [b, 0], H = G.entre(C, D), M = G.entre(B, C);
      const p = { A, B, C, D, H, M, E: G.corte(A, H, B, C) };
      return { pide: 'AH es bisectriz del ángulo A y perpendicular a CH. M es punto medio de BC. Halla HM.', clave: `${b}-${c}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: String(c) }, { seg: ['A', 'C'], largo: String(b) }, { seg: ['B', 'M'], raya: 1 }, { seg: ['M', 'C'], raya: 1 }, { seg: ['A', 'H'] }, { seg: ['C', 'H'] }, { seg: ['H', 'M'] }, { recto: ['A', 'H', 'C'] }, { ang: ['B', 'A', 'H'] }, { ang: ['H', 'A', 'C'] }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La prolongación de CH hasta D, en AB', bien: true, dibuja: [{ seg: ['H', 'D'] }] },
            { texto: 'La prolongación de AH hasta el lado BC', dibuja: [{ seg: ['H', 'E'], sinPuntos: true }], porque: 'Llega a BC en un punto que no es M, y no sabes en qué partes corta ese lado.' },
            { texto: 'La mediana desde A hasta M', dibuja: [{ seg: ['A', 'M'] }], porque: 'Usa el punto medio, pero deja sin usar el ángulo recto en H.' }],
          queda: { dibuja: [{ seg: ['H', 'D'] }] } },
          { pregunta: '¿Qué tiene de especial el triángulo ACD?', opciones: [
            { texto: 'Es isósceles: AD = AC, y H es la mitad de CD', bien: true },
            { texto: 'Es equilátero: sus tres lados miden lo mismo entre sí', porque: 'AH es altura y bisectriz: eso asegura AD = AC. De CD no dice nada.' },
            { texto: 'Es rectángulo: tiene un ángulo de 90° en el vértice D', porque: 'El ángulo recto está en H, entre AH y CD, no en un vértice de ACD.' }],
          queda: { dibuja: [{ seg: ['H', 'D'], raya: 2 }, { seg: ['C', 'H'], raya: 2 }, { poli: ['C', 'D', 'B'] }] } },
          { pregunta: '¿Qué es HM en el triángulo CDB?', opciones: [
            { texto: 'La base media: mide la mitad de DB', bien: true },
            { texto: 'Una mediana: mide la mitad de CB', porque: 'Una mediana sale de un vértice. HM une los puntos medios de dos lados.' },
            { texto: 'Una altura: es perpendicular a CD', porque: 'La perpendicular a CD en H es AH. HM une los puntos medios de dos lados.' }] }],
        cierre: { texto: `DB es lo que queda de AB al quitarle AD, que mide ${b}.`, ec: ['HM = ', { frac: [`${c} − ${b}`, '2'] }, ` = ${e}`] },
        comprobar: () => casi(G.dist(H, M), e) && casi(G.angulo(A, H, C), 90) && casi(G.angulo(B, A, H), G.angulo(H, A, C)) };
    } };

  const mediatriz = { id: 'mediatriz-corta-un-lado', nombre: 'Unir el punto de la mediatriz',
    senal: 'La mediatriz de un lado corta a otro lado del triángulo.',
    regla: ['P en la mediatriz de AC  ⇒  PA = PC'],
    generar(rng) {
      const [u, v, c] = rng.elegir(TERNOS), [a, b] = rng.moneda() ? [u, v] : [v, u], B = [0, 0], A = [0, b], P = [a, 0], C = [a + c, 0], M = G.entre(A, C);
      const p = { A, B, C, P, M, K: G.pie(B, A, C) };
      return { pide: 'PM es parte de la mediatriz de AC. Halla AB.', clave: `${a}-${b}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'P'], largo: String(a) }, { seg: ['P', 'C'], largo: String(c) }, { seg: ['A', 'M'], raya: 1 }, { seg: ['M', 'C'], raya: 1 }, { seg: ['P', 'M'] }, { recto: ['P', 'M', 'C'] }, { recto: ['A', 'B', 'C'] }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El segmento PA', bien: true, dibuja: [{ seg: ['P', 'A'] }] },
            { texto: 'El segmento BM', dibuja: [{ seg: ['B', 'M'] }], porque: 'BM mide la mitad de AC, pero AC tampoco lo conoces.' },
            { texto: 'La altura desde B', dibuja: [{ seg: ['B', 'K'], sinPuntos: true }, { recto: ['B', 'K', 'C'] }], porque: 'Queda paralela a PM, pero no aprovecha que P está en la mediatriz.' }],
          queda: { dibuja: [{ seg: ['P', 'A'] }] } },
          { pregunta: '¿Cuánto mide PA?', opciones: [
            { texto: `${c}, igual que PC`, bien: true },
            { texto: `${a}, igual que PB`, porque: 'PM es mediatriz de AC, no de AB: P queda igual de lejos de A y de C.' },
            { texto: `${a + c}, igual que BC`, porque: 'BC es PB y PC juntos. PA solo es igual a uno de esos pedazos.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'P'] }, { seg: ['P', 'A'], largo: String(c) }] } },
          { pregunta: '¿Qué usas en el triángulo ABP?', opciones: [
            { texto: 'Pitágoras, con PA de hipotenusa', bien: true },
            { texto: 'Pitágoras, con AB de hipotenusa', porque: 'La hipotenusa va frente al ángulo recto. Frente a B está PA.' },
            { texto: 'Isósceles: AB mide lo mismo que BP', porque: 'Los lados iguales son PA y PC, y PC no está en este triángulo.' }] }],
        cierre: { texto: 'AB es el cateto que falta.', ec: ['AB = ', raizDe(c, '−', a), ` = ${b}`] },
        comprobar: () => casi(G.dist(P, A), G.dist(P, C)) && casi(G.dist(A, B), b) && casi(G.angulo(P, M, C), 90) };
    } };

  const hipotenusa = { id: 'hipotenusa-compartida', nombre: 'Dos medianas a la misma hipotenusa',
    senal: 'Dos triángulos rectángulos comparten la hipotenusa y aparece su punto medio.',
    regla: ['mediana a la hipotenusa = la mitad de ella'],
    generar(rng) {
      const [d, h, R] = rng.elegir([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [10, 24, 26], [15, 20, 25], [4, 3, 5], [8, 6, 10], [12, 9, 15]]), f = rng.entero(8, d > h ? 14 : 24);
      const M = [0, 0], N = G.polar(M, d, f), B = G.suma(N, G.polar(M, h, f + 90)), D = G.suma(N, G.polar(M, h, f - 90)), A = [-R, 0], C = [R, 0];
      const p = { A, B, C, D, M, N, J: G.pie(B, A, C), K: G.pie(D, A, C) };
      return { pide: `AC mide ${2 * R} y BD mide ${2 * h}. M y N son sus puntos medios. Halla MN.`, clave: `${d}-${h}-${f}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'D'] }, { seg: ['D', 'A'] }, { seg: ['A', 'C'] }, { seg: ['B', 'D'] }, { seg: ['M', 'N'] }, { recto: ['A', 'B', 'C'] }, { recto: ['A', 'D', 'C'] }, { punto: 'M' }, { punto: 'N' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Los segmentos MB y MD', bien: true, dibuja: [{ seg: ['M', 'B'] }, { seg: ['M', 'D'] }] },
            { texto: 'Los segmentos NA y NC', dibuja: [{ seg: ['N', 'A'] }, { seg: ['N', 'C'] }], porque: 'N es la mitad de BD, pero BD no es hipotenusa de los triángulos rectángulos.' },
            { texto: 'Las alturas desde B y desde D', dibuja: [{ seg: ['B', 'J'], sinPuntos: true }, { seg: ['D', 'K'], sinPuntos: true }], porque: 'Caen en AC en puntos que no conoces y dejan sin usar el punto medio M.' }],
          queda: { dibuja: [{ seg: ['M', 'B'] }, { seg: ['M', 'D'] }] } },
          { pregunta: '¿Cuánto miden MB y MD?', opciones: [
            { texto: `${R} los dos: la mitad de AC`, bien: true },
            { texto: `${h} los dos: la mitad de BD`, porque: 'La mitad de BD es NB. MB es mediana a la hipotenusa AC.' },
            { texto: 'No se sabe: dependen de dónde estén B y D', porque: 'B y D se pueden mover, pero mientras el ángulo sea recto la mediana mide media hipotenusa.' }],
          queda: { dibuja: [{ poli: ['M', 'B', 'D'] }, { seg: ['M', 'B'], raya: 1 }, { seg: ['M', 'D'], raya: 1 }] } },
          { pregunta: '¿Qué es MN en el triángulo BMD?', opciones: [
            { texto: 'Mediana y también altura, porque MB = MD', bien: true },
            { texto: 'Mediana a la hipotenusa: mide la mitad de BD', porque: 'Eso pide un ángulo recto en M, y nada lo dice. Lo que sí sabes es que MB = MD.' },
            { texto: 'Base media: une los puntos medios de dos lados', porque: 'M es un vértice de BMD, no el punto medio de uno de sus lados.' }],
          queda: { dibuja: [{ recto: ['M', 'N', 'B'] }] } }],
        cierre: { texto: `En el triángulo MNB, la hipotenusa mide ${R} y el cateto NB, ${h}.`, ec: ['MN = ', raizDe(R, '−', h), ` = ${d}`] },
        comprobar: () => casi(G.dist(M, N), d) && casi(G.dist(M, B), R) && casi(G.dist(B, D), 2 * h) && casi(G.angulo(A, B, C), 90) && casi(G.angulo(A, D, C), 90) && B[1] > 0 && D[1] < 0 };
    } };

  const paralela = { id: 'paralela-por-el-medio', nombre: 'La paralela que fabrica bases medias', dificil: true,
    senal: 'Hay dos puntos medios, pero no son de dos lados del mismo triángulo.',
    regla: ['paralela por un punto medio  ⇒  llega al otro punto medio'],
    generar(rng) {
      const x = rng.entero(3, 14), pideBD = rng.moneda(), B = [0, 0], D = [x, 0], N = [2 * x, 0], C = [3 * x, 0], A = [x * rng.elegir([0.5, 0.8, 1.3, 1.7, 2.1]), x * rng.elegir([1.9, 2.2, 2.5])], M = G.entre(A, C), Q = G.entre(B, M);
      const p = { A, B, C, D, N, M, Q, R: [1.5 * x, 0] };
      return { pide: `M es punto medio de AC y Q, de BM. AD pasa por Q. ${pideBD ? `DC mide ${2 * x}. Halla BD.` : `BD mide ${x}. Halla DC.`}`, clave: `${x}-${pideBD}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['A', 'M'], raya: 1 }, { seg: ['M', 'C'], raya: 1 }, { seg: ['A', 'D'] }, { seg: ['B', 'Q'], raya: 2 }, { seg: ['Q', 'M'], raya: 2 }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Por M, una paralela a AD', bien: true, dibuja: [{ seg: ['M', 'N'] }] },
            { texto: 'Por Q, una paralela a AC', dibuja: [{ seg: ['Q', 'R'], sinPuntos: true }], porque: 'Llega a la mitad de BC, y ese punto no te dice dónde está D.' },
            { texto: 'El segmento DM', dibuja: [{ seg: ['D', 'M'] }], porque: 'Une D con M, pero no es paralelo a ningún lado: no puedes comparar largos.' }],
          queda: { dibuja: [{ seg: ['M', 'N'] }, { paralela: ['M', 'N'] }, { paralela: ['A', 'D'] }] } },
          { pregunta: 'En el triángulo ADC, ¿adónde llega la paralela por M?', opciones: [
            { texto: 'A la mitad de DC: DN = NC', bien: true },
            { texto: 'A la mitad de BC: BN = NC', porque: 'BC no es lado del triángulo ADC. La paralela a AD parte el lado DC.' },
            { texto: 'A la tercera parte de DC', porque: 'M es punto medio de AC. La paralela a AD llega entonces al punto medio del otro lado.' }],
          queda: { dibuja: [{ poli: ['A', 'D', 'C'] }, { seg: ['D', 'N'], raya: 3 }, { seg: ['N', 'C'], raya: 3 }] } },
          { pregunta: 'Mira ahora el triángulo BMN. ¿Qué sabes de D?', opciones: [
            { texto: 'Es punto medio de BN: BD = DN', bien: true },
            { texto: 'Es punto medio de BC: BD = DC', porque: 'DC ya tiene dos pedazos iguales, DN y NC. BD es igual a uno solo.' },
            { texto: 'Nada, porque Q no está en BN', porque: 'Q es punto medio de BM y QD es paralelo a MN: eso basta para ubicar D.' }],
          queda: { dibuja: [{ seg: ['B', 'D'], raya: 3 }] } }],
        cierre: { texto: 'BD, DN y NC miden igual, así que DC es el doble de BD.', ec: pideBD ? ['BD = ', { frac: [String(2 * x), '2'] }, ` = ${x}`] : [`DC = 2 · ${x} = ${2 * x}`] },
        comprobar: () => { const d = G.corte(A, Q, B, C), n = G.corte(M, G.suma(M, G.resta(D, A)), B, C); return casi(G.dist(B, d), x) && casi(G.dist(d, C), 2 * x) && casi(G.dist(n, C), x); } };
    } };

  // [ángulo A, ángulo C, altura BH, AB, BC], todo por k. Los lados con r llevan además √2.
  const PARES = [[30, 45, 1, '2', 'r1'], [45, 30, 1, 'r1', '2'], [37, 30, 3, '5', '6'], [30, 37, 3, '6', '5'], [53, 30, 4, '5', '8'], [30, 53, 4, '8', '5'], [37, 45, 3, '5', 'r3'], [53, 45, 4, '5', 'r4'], [45, 37, 3, 'r3', '5'], [45, 53, 4, 'r4', '5']];
  const altura = { id: 'altura-y-notables', nombre: 'La altura que respeta los notables',
    senal: 'Un triángulo sin ángulo recto tiene dos ángulos notables.',
    regla: ['altura  ⇒  dos triángulos rectángulos notables'],
    generar(rng) {
      const [a, c, h1, l1, l2] = rng.elegir(PARES), k = h1 === 1 ? rng.entero(2, 9) : rng.entero(1, 3), h = h1 * k, largo = l => (l[0] === 'r' ? por2(+l.slice(1) * k) : String(+l * k));
      const pies = { 30: Math.sqrt(3), 45: 1, 37: 4 / 3, 53: 3 / 4 }, A = [0, 0], H = [h * pies[a], 0], B = [H[0], h], C = [H[0] + h * pies[c], 0], AB = largo(l1), BC = largo(l2);
      const p = { A, B, C, H, K: G.pie(A, B, C), M: G.entre(A, C) };
      const otro = a === 45 ? { texto: 'La mitad de AB, como en el de 30°', porque: 'La mitad sale con 30°. Con 45° los dos catetos miden igual, y AB es un cateto por √2.' }
        : { texto: `${a === 30 ? `${h}√3` : a === 37 ? 4 * k : 3 * k}, el otro cateto`, porque: `Ese es AH, el cateto que toca el ángulo de ${a}°. BH está al frente.` };
      return { pide: 'Halla el lado BC.', clave: `${a}-${c}-${k}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: AB }, { seg: ['B', 'C'] }, { seg: ['A', 'C'] }, { ang: ['B', 'A', 'C'], t: gr(a) }, { ang: ['A', 'C', 'B'], t: gr(c) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La altura desde B', bien: true, dibuja: [{ seg: ['B', 'H'] }, { recto: ['B', 'H', 'C'] }] },
            { texto: 'La altura desde A', dibuja: [{ seg: ['A', 'K'], sinPuntos: true }, { seg: ['B', 'K'], sinPuntos: true }, { recto: ['A', 'K', 'B'] }], porque: a + c < 90 ? 'Cae fuera, sobre la prolongación de CB, y deja a AB en un triángulo que no es notable.' : `Parte el ángulo de ${a}° y deja a AB en un triángulo que no es notable.` },
            { texto: 'La mediana desde B', dibuja: [{ seg: ['B', 'M'], sinPuntos: true }], porque: 'Deja enteros los dos ángulos, pero no forma ningún ángulo recto.' }],
          queda: { dibuja: [{ seg: ['B', 'H'] }, { recto: ['B', 'H', 'C'] }, { poli: ['A', 'B', 'H'] }] } },
          { pregunta: `BH está frente al ángulo de ${a}°. ¿Cuánto mide?`, opciones: [
            { texto: a === 45 ? `${h}, porque AB es ${h} por √2` : `${h}, el cateto frente a ${a}°`, bien: true }, otro,
            { texto: `${AB}, lo mismo que AB`, porque: 'AB es la hipotenusa de ABH: siempre mide más que un cateto.' }],
          queda: { dibuja: [{ seg: ['B', 'H'], largo: String(h) }, { poli: ['B', 'H', 'C'] }] } },
          { pregunta: '¿Qué es BC en el triángulo BHC?', opciones: [
            { texto: `La hipotenusa, con BH frente a ${c}°`, bien: true },
            { texto: `El cateto que está frente a ${c}°`, porque: `Frente a ${c}° está BH. BC está frente al ángulo recto.` },
            { texto: 'Un lado igual a AB, por ser isósceles', porque: `Sería isósceles si los ángulos A y C midieran igual, y miden ${a}° y ${c}°.` }] }],
        cierre: { texto: { 30: 'Frente a 30°, el cateto es la mitad de la hipotenusa.', 45: 'Con 45°, la hipotenusa es un cateto por √2.', 37: 'Frente a 37°, el cateto mide 3 partes y la hipotenusa, 5.', 53: 'Frente a 53°, el cateto mide 4 partes y la hipotenusa, 5.' }[c],
          ec: c === 30 ? [`BC = 2 · ${h} = ${BC}`] : c === 45 ? [`BC = ${BC}`] : [`BC = 5 · ${k} = ${BC}`] },
        comprobar: () => { const v = t => (t.includes('√') ? (parseFloat(t) || 1) * Math.SQRT2 : +t); return casi(G.dist(A, B), v(AB)) && casi(G.dist(B, C), v(BC)) && casi(h, G.dist(B, H)); } };
    } };

  const fabricar = { id: 'fabricar-el-congruente', nombre: 'El triángulo congruente que falta',
    senal: 'Dos segmentos iguales forman un ángulo recto apoyado en una recta.',
    regla: ['dos ángulos iguales y el lado entre ellos  ⇒  ALA'],
    generar(rng) {
      let m, n; do { m = rng.entero(3, 11); n = rng.entero(3, 11); } while (Math.abs(m - n) < 2 || Math.max(m, n) > 2.6 * Math.min(m, n));
      const B = [0, 0], A = [-m, n], C = [n, m], P = [-m, 0], Q = [n, 0], e = 0.2 * (m + n), p = { A, B, C, P, Q, S: [-m - e, 0], T: [n + e, 0], K: G.pie(B, A, C) };
      return { pide: 'AB = BC y el ángulo ABC es recto. Halla la distancia de C a la recta PB.', clave: `${m}-${n}`,
        figura: { puntos: p, dibujo: [{ seg: ['S', 'T'], sinPuntos: true }, { seg: ['A', 'P'], largo: String(n) }, { seg: ['P', 'B'], largo: String(m) }, { seg: ['A', 'B'], raya: 1 }, { seg: ['B', 'C'], raya: 1 }, { recto: ['A', 'B', 'C'] }, { recto: ['A', 'P', 'B'] }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La perpendicular desde C a la recta', bien: true, dibuja: [{ seg: ['C', 'Q'] }, { recto: ['C', 'Q', 'B'] }] },
            { texto: 'El segmento AC, que une las dos puntas', dibuja: [{ seg: ['A', 'C'] }], porque: 'Sale un triángulo rectángulo de 45°, pero ninguno de sus lados mide la distancia a la recta.' },
            { texto: 'La perpendicular desde B al segmento AC', dibuja: [{ seg: ['A', 'C'] }, { seg: ['B', 'K'], sinPuntos: true }], porque: 'Esa distancia va de B a AC. Te piden la que va de C a la recta PB.' }],
          queda: { dibuja: [{ seg: ['C', 'Q'] }, { recto: ['C', 'Q', 'B'] }] } },
          { pregunta: '¿A qué ángulo es igual CBQ?', opciones: [
            { texto: 'A BAP: con ABP, los dos completan 90°', bien: true, dibuja: [{ ang: ['C', 'B', 'Q'] }, { ang: ['B', 'A', 'P'] }] },
            { texto: 'A ABP: los dos tienen el vértice en B', dibuja: [{ ang: ['C', 'B', 'Q'] }, { ang: ['A', 'B', 'P'] }], porque: 'Con el recto en el medio, ABP y CBQ suman 90°. No tienen por qué medir igual.' },
            { texto: 'A ninguno: falta saber cuánto miden', dibuja: [{ ang: ['C', 'B', 'Q'] }], porque: 'No hace falta la medida. Mira qué ángulos suman 90° con ABP.' }],
          queda: { dibuja: [{ ang: ['C', 'B', 'Q'], raya: 2 }, { ang: ['B', 'A', 'P'], raya: 2 }, { poli: ['A', 'P', 'B'] }, { poli: ['B', 'Q', 'C'] }] } },
          { pregunta: 'APB y BQC son congruentes. ¿Qué lado corresponde a CQ?', opciones: [
            { texto: `BP, que mide ${m}`, bien: true, dibuja: [{ seg: ['B', 'P'] }, { seg: ['C', 'Q'] }] },
            { texto: `AP, que mide ${n}`, dibuja: [{ seg: ['A', 'P'] }, { seg: ['C', 'Q'] }], porque: 'Compara los ángulos de enfrente: CQ está frente a CBQ, y AP está frente a ABP. Esos no son iguales.' },
            { texto: 'AB, que es igual a BC', dibuja: [{ seg: ['A', 'B'] }, { seg: ['C', 'Q'] }], porque: 'AB está frente al ángulo recto y corresponde a BC. CQ es un cateto.' }] }],
        cierre: { texto: 'Los dos triángulos son congruentes por ALA: a ángulos iguales se oponen lados iguales.', ec: [`CQ = BP = ${m}`] },
        comprobar: () => casi(G.dist(C, G.pie(C, P, B)), m) && casi(G.dist(A, B), G.dist(B, C)) && casi(G.angulo(A, B, C), 90) && casi(G.angulo(C, B, Q), G.angulo(B, A, P)) };
    } };

  return { unidad: 'geometria.congruencia', familias: [mediatriz, bisectriz, altura, hipotenusa, fabricar, perpBisectriz, paralela] };
});
