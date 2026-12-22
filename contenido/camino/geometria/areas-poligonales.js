/* «Ver el camino» de geometria.areas-poligonales (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, O = [0, 0], X = { v: 'c-h', t: 'x' };
  const s = n => String(n).replace('.', ','), casi = (a, b) => Math.abs(a - b) < 1e-6;
  // Área de un polígono por sus vértices (fórmula del agrimensor): la cuenta independiente de casi todas las familias.
  const area = (...P) => Math.abs(P.reduce((t, a, i) => { const b = P[(i + 1) % P.length]; return t + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
  const medio = (...P) => [P.reduce((t, a) => t + a[0], 0) / P.length, P.reduce((t, a) => t + a[1], 0) / P.length];
  const mcd = (a, b) => (b ? mcd(b, a % b) : a), fr = (a, b) => { const g = mcd(a, b); return b === g ? s(a / g) : `${a / g}/${b / g}`; };

  // BD = p, DC = q, AE = u, ED = v y un área S que esos largos sí permiten: S = (p + q)(u + v) sen(ángulo) / 2.
  const CEVIANAS = [];
  for (let p = 2; p <= 9; p++) for (let q = 2; q <= 9; q++) for (let u = 2; u <= 7; u++) for (let v = 2; v <= 7; v++) {
    if (p === q || u === v || p + q > 13 || p + q < 6 || u + v < 5) continue;
    const tope = (p + q) * (u + v) / 2;
    for (let S = Math.ceil(tope * 0.86); S <= tope * 0.995; S++) { const x = S * p / (p + q); if (x % 1 || (x * u / (u + v)) % 1 || (x * v / (u + v)) % 1) continue; CEVIANAS.push({ p, q, u, v, S }); }
  }
  const mismaAltura = { id: 'misma-altura', nombre: 'Triángulos con la misma altura',
    senal: 'Un segmento sale de un vértice y parte el lado de enfrente en tramos conocidos.',
    regla: ['misma altura  ⇒  áreas en la razón de sus bases'],
    generar(rng) {
      const { p, q, u, v, S } = rng.elegir(CEVIANAS), arriba = rng.moneda(), L = u + v, g = Math.asin(2 * S / ((p + q) * L)) * 180 / Math.PI;
      const P = { D: O, B: [-p, 0], C: [q, 0], A: G.polar(O, L, rng.moneda() ? g : 180 - g) }; P.E = G.entre(P.A, O, u / L); P.H = [P.A[0], 0];
      // La altura de A: si su pie cae fuera de BC, se prolonga el lado hasta ella.
      const altura = [{ seg: ['A', 'H'], punteado: true }, ...(P.H[0] < -p ? [{ seg: ['B', 'H'], punteado: true }] : P.H[0] > q ? [{ seg: ['C', 'H'], punteado: true }] : []), { recto: ['A', 'H', P.H[0] > 0 ? 'B' : 'C'] }];
      const z = arriba ? ['A', 'B', 'E'] : ['B', 'E', 'D'], n = z.join(''), w = arriba ? u : v, [tr, ot] = arriba ? ['AE', 'ED'] : ['ED', 'AE'], abd = S * p / (p + q), x = abd * w / L;
      return { pide: `El área de ABC es ${S}. Halla el área sombreada x.`, clave: `${p}-${q}-${u}-${v}-${S}-${arriba}`,
        figura: { puntos: P, dibujo: [{ poli: z }, { seg: ['A', 'B'] }, { seg: ['A', 'C'] }, { seg: ['B', 'D'], largo: s(p) }, { seg: ['D', 'C'], largo: s(q) }, { seg: ['A', 'E'], largo: s(u) }, { seg: ['E', 'D'], largo: s(v) }, { seg: ['B', 'E'] }] },
        pasos: [
          { pregunta: '¿Qué triángulo comparas primero con ABC?', opciones: [
            { texto: 'ABD, que tiene su misma altura', bien: true, dibuja: [...altura, { poli: ['A', 'B', 'D'] }] },
            { texto: 'ADC, que tiene su misma altura', dibuja: [...altura, { poli: ['A', 'D', 'C'] }], porque: 'Tiene la misma altura que ABC, pero la región sombreada queda fuera de ADC.' },
            { texto: `${n}, que es el sombreado`, dibuja: [{ poli: z }], porque: `${n} y ABC no tienen la misma base ni la misma altura. Hace falta un triángulo intermedio.` }],
          queda: { dibuja: [{ poli: ['A', 'B', 'D'] }] } },
          { pregunta: '¿Qué parte de ABC es ABD?', opciones: [
            { texto: `${fr(p, p + q)}, porque BD es ${p} de ${p + q}`, bien: true },
            { texto: `${fr(p, q)}, porque BD es ${p} y DC es ${q}`, porque: 'Esa razón compara ABD con ADC. La base de ABC es el lado BC entero.' },
            { texto: `${fr(q, p + q)}, porque DC es ${q} de ${p + q}`, porque: 'Esa parte es la del otro triángulo, ADC, que tiene la base DC.' }] },
          { pregunta: `¿Qué parte de ABD es ${n}?`, opciones: [
            { texto: `${fr(w, L)}, porque ${tr} es ${w} de ${L}`, bien: true },
            { texto: `${fr(w, L - w)}, porque ${tr} es ${w} y ${ot} es ${L - w}`, porque: 'Esa razón compara los dos pedazos entre sí. La base de ABD es AD entera.' },
            { texto: `${fr(L - w, L)}, porque ${ot} es ${L - w} de ${L}`, porque: `Esa parte es la del otro pedazo, el que tiene su base en ${ot}.` }] }],
        cierre: { texto: `El área de ABD es ${abd}, y ${n} es una parte de ella.`, ec: [X, ` = ${S} · `, { frac: fr(p, p + q).split('/') }, ' · ', { frac: fr(w, L).split('/') }, ` = ${x}`] },
        comprobar: () => casi(area(P.A, P.B, P.C), S) && casi(area(...z.map(k => P[k])), x) };
    } };

  const diagonalMitades = { id: 'diagonal-y-medios', nombre: 'La diagonal que hace medianas',
    senal: 'Hay puntos medios en los lados de un paralelogramo y se unen con un vértice.',
    regla: ['diagonal: 1/2 del área   ·   mediana: 1/2 del triángulo'],
    generar(rng) {
      const tercio = rng.moneda(), S = (tercio ? 12 : 4) * rng.entero(tercio ? 2 : 4, tercio ? 10 : 25), b = rng.elegir([6, 7, 8, 9]), t = rng.elegir([-2, 0, 1.5, 2.5]), h = rng.elegir([5, 6]);
      const P = { A: O, B: [b, 0], C: [b + t, h], D: [t, h] }; P.M = G.entre(P.B, P.C); P.N = tercio ? G.entre(P.D, P.C, 1 / 3) : G.entre(P.D, P.C);
      const f = tercio ? 2 / 3 : 1 / 2, acn = S / 2 * f, x = S / 4 + acn, esc = S / (b * h);
      return { pide: `El paralelogramo ABCD tiene área ${S}. ${tercio ? 'M es punto medio y CN es el doble de ND.' : 'M y N son puntos medios.'} Halla el área sombreada x.`, clave: `${S}-${b}-${t}-${h}-${tercio}`,
        figura: { puntos: P, dibujo: [{ poli: ['A', 'M', 'C', 'N'] }, { seg: ['A', 'B'] }, { seg: ['B', 'M'], raya: 1 }, { seg: ['M', 'C'], raya: 1 }, { seg: ['C', 'N'], ...(tercio ? {} : { raya: 2 }) }, { seg: ['N', 'D'], ...(tercio ? {} : { raya: 2 }) }, { seg: ['A', 'D'] }, { seg: ['A', 'M'] }, { seg: ['A', 'N'] }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La diagonal AC', bien: true, dibuja: [{ seg: ['A', 'C'] }] },
            { texto: 'La diagonal BD', dibuja: [{ seg: ['B', 'D'] }], porque: 'BD corta la región en pedazos con vértices nuevos, y no aprovecha que M y N parten los lados.' },
            { texto: 'El segmento MN', dibuja: [{ seg: ['M', 'N'] }], porque: 'Deja el triángulo AMN, que no tiene ningún lado ni altura del paralelogramo.' }],
          queda: { dibuja: [{ seg: ['A', 'C'] }] } },
          { pregunta: '¿Qué es AM en el triángulo ABC?', opciones: [
            { texto: 'Una mediana: deja dos mitades', bien: true },
            { texto: 'Una altura: cae perpendicular a BC', porque: 'Solo sabes que M es el punto medio de BC. Nada dice que haya un ángulo recto.' },
            { texto: 'Una bisectriz: parte el ángulo en A', porque: 'M parte en dos el lado BC, no el ángulo del vértice A.' }],
          queda: { dibuja: [{ poli: ['A', 'M', 'C'] }] } },
          { pregunta: '¿Qué parte de ACD es ACN?', opciones: tercio ? [
            { texto: '2/3, porque CN es 2 de 3 partes', bien: true },
            { texto: '1/2, porque AN es una mediana', porque: 'N no es el punto medio de CD: CN es el doble de ND.' },
            { texto: '1/3, porque CD tiene 3 partes', porque: 'Un tercio es el otro pedazo, AND. ACN se queda con dos partes de CD.' }]
            : [
              { texto: '1/2, porque AN es una mediana', bien: true },
              { texto: '1/4, porque ACD es la mitad de ABCD', porque: 'Un cuarto es la parte del paralelogramo entero. Aquí comparas con ACD.' },
              { texto: '1/3, porque AC, AN y AD salen de A', porque: 'Esos tres segmentos dejan dos pedazos, y sus bases CN y ND son iguales.' }],
          queda: { dibuja: [{ poli: ['A', 'C', 'N'] }] } }],
        cierre: { texto: 'La diagonal deja dos triángulos de igual área, y de cada uno tomas su parte.',
          ec: [X, ' = ', { frac: [s(S / 2), '2'] }, ' + ', ...(tercio ? [{ frac: ['2', '3'] }, ` · ${S / 2}`] : [{ frac: [s(S / 2), '2'] }]), ` = ${S / 4} + ${acn} = ${x}`] },
        comprobar: () => casi(area(P.A, P.M, P.C, P.N) * esc, x) && casi(area(P.A, P.B, P.C, P.D) * esc, S) };
    } };

  const moverVertice = { id: 'mover-el-vertice', nombre: 'Mover el vértice por una paralela',
    senal: 'Dos cuadrados están pegados y un triángulo une vértices de los dos.',
    regla: ['misma base y vértice en una paralela  ⇒  misma área'],
    generar(rng) {
      const a = 2 * rng.entero(2, 7), b = rng.entero(Math.ceil(a * 0.55), Math.floor(a * 1.35)), l = b === a ? a - 1 : b;
      const P = { B: O, C: [a, 0], D: [a, a], A: [0, a], E: [a + l, 0], F: [a + l, l], G: [a, l] }, x = a * a / 2;
      return { pide: `ABCD y CEFG son cuadrados de lados ${a} y ${l}. Halla el área sombreada x.`, clave: `${a}-${l}`,
        figura: { puntos: P, dibujo: [{ poli: ['B', 'D', 'F'] }, { seg: ['A', 'B'], largo: s(a) }, { seg: ['B', 'C'] }, { seg: ['C', 'D'] }, { seg: ['D', 'A'] }, { seg: ['C', 'E'] }, { seg: ['E', 'F'], largo: s(l) }, { seg: ['F', 'G'] }, { seg: ['G', 'C'] }, { seg: ['B', 'D'] }, { seg: ['D', 'F'] }, { seg: ['B', 'F'] }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La diagonal CF', bien: true, dibuja: [{ seg: ['C', 'F'] }] },
            { texto: 'La diagonal GE', dibuja: [{ seg: ['G', 'E'] }], porque: 'GE no llega a ningún vértice del triángulo sombreado, y no es paralela a ninguno de sus lados.' },
            { texto: 'La diagonal AC', dibuja: [{ seg: ['A', 'C'] }], porque: 'AC es perpendicular a BD, pero no pasa por F. La altura desde F sigue sin conocerse.' }],
          queda: { dibuja: [{ seg: ['C', 'F'] }] } },
          { pregunta: '¿Cómo son CF y BD?', opciones: [
            { texto: 'Paralelas: las dos son diagonales a 45°', bien: true },
            { texto: 'Perpendiculares: se cruzarían a 90°', porque: 'La que es perpendicular a BD es la otra diagonal, GE. CF se inclina hacia el mismo lado que BD.' },
            { texto: 'Iguales: miden lo mismo', porque: 'Solo miden lo mismo si los cuadrados son iguales, y sus lados son distintos.' }],
          queda: { dibuja: [{ paralela: ['B', 'D'] }, { paralela: ['C', 'F'] }] } },
          { pregunta: '¿A qué punto llevas F sin que cambie el área?', opciones: [
            { texto: 'A C: queda el triángulo BDC', bien: true, dibuja: [{ poli: ['B', 'D', 'C'] }] },
            { texto: 'A G: queda el triángulo BDG', dibuja: [{ poli: ['B', 'D', 'G'] }, { seg: ['B', 'G'] }], porque: 'FG no es paralela a BD: al ir de F a G, la altura cambia.' },
            { texto: 'A E: queda el triángulo BDE', dibuja: [{ poli: ['B', 'D', 'E'] }, { seg: ['D', 'E'] }], porque: 'FE no es paralela a BD: al ir de F a E, la altura cambia.' }],
          queda: { dibuja: [{ poli: ['B', 'D', 'C'] }] } }],
        cierre: { texto: `BDC es la mitad del cuadrado de lado ${a}. El lado ${l} no hace falta.`, ec: [X, ' = ', { frac: [{ sup: [s(a), '2'] }, '2'] }, ` = ${x}`] },
        comprobar: () => casi(area(P.B, P.D, P.F), x) };
    } };

  const PARES = []; // BOC = k·i², AOD = k·j², costado = k·i·j
  for (let k = 1; k <= 6; k++) for (const [i, j] of [[1, 2], [2, 3], [1, 3], [3, 4], [2, 5], [3, 5]]) if (k * i * i >= 2 && k * j * j <= 60) PARES.push([k * i * i, k * j * j, k * i * j, i, j]);
  const trapecio = { id: 'diagonales-del-trapecio', nombre: 'Los costados del trapecio',
    senal: 'Un trapecio tiene trazadas sus dos diagonales y dan áreas de los triángulos.',
    regla: ['en áreas:  AOB = COD   ·   ', { sup: ['AOB', '2'] }, ' = BOC · AOD'],
    generar(rng) {
      const [S1, S2, L, i, j] = rng.elegir(PARES), tipo = rng.elegir(['costado', 'base', 'total']), k = 8 / j, h = rng.elegir([6, 7]), t = rng.elegir([0, 1, 2, -0.8]);
      const P = { A: O, D: [j * k, 0], B: [t, h], C: [t + i * k, h] }; P.O = G.corte(P.A, P.C, P.B, P.D);
      Object.assign(P, { U: medio(P.B, P.O, P.C), V: medio(P.A, P.O, P.D), W: medio(P.A, P.O, P.B) });
      const x = { costado: L, base: S2, total: S1 + S2 + 2 * L }[tipo], esc = S2 / area(P.A, P.O, P.D);
      const rel = tipo === 'base' ? [
        { ec: [`${L} · ${L} = ${S1} · `, X], bien: true },
        { ec: [`${L} + ${L} = ${S1} + `, X], porque: 'Lo que se conserva es la razón entre áreas, y de una razón igual sale un producto, no una suma.' },
        { ec: [X, ` = ${S1} + ${L}`], porque: `Esa suma es el área de ABC. El triángulo AOD es otro pedazo del trapecio.` }] : [
        { ec: [`AOB · AOB = ${S1} · ${S2}`], bien: true },
        { ec: ['AOB = ', { frac: [`${S1} + ${S2}`, '2'] }], porque: 'La mitad de la suma no guarda la razón: AOB es a BOC como AOD es a COD.' },
        { ec: [`AOB = ${S2} − ${S1}`], porque: 'Restar esas dos áreas no da un pedazo del dibujo: los triángulos no están uno dentro del otro.' }];
      return { pide: `BC es paralela a AD. Los números son áreas. Halla el área x${tipo === 'total' ? ' del trapecio' : ''}.`, clave: `${S1}-${S2}-${tipo}-${t}`,
        figura: { puntos: P, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'D'] }, { seg: ['D', 'A'] }, { seg: ['A', 'C'] }, { seg: ['B', 'D'] }, { punto: 'O' }, { paralela: ['B', 'C'] }, { paralela: ['A', 'D'] },
          { texto: s(S1), en: 'U' }, { texto: tipo === 'base' ? 'x' : s(S2), en: 'V' }, ...(tipo === 'total' ? [] : [{ texto: tipo === 'costado' ? 'x' : s(L), en: 'W' }])] },
        pasos: [
          { pregunta: '¿Qué dos triángulos tienen la misma base y la misma altura?', opciones: [
            { texto: 'ABD y ACD', bien: true, dibuja: [{ poli: ['A', 'B', 'D'] }, { poli: ['A', 'C', 'D'] }] },
            { texto: 'BOC y AOD', dibuja: [{ poli: ['B', 'O', 'C'] }, { poli: ['A', 'O', 'D'] }], porque: 'Son semejantes, pero sus bases BC y AD no miden lo mismo.' },
            { texto: 'ABC y ACD', dibuja: [{ poli: ['A', 'B', 'C'] }, { poli: ['A', 'C', 'D'] }], porque: 'Tienen la altura del trapecio, pero una base es BC y la otra es AD.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'D'] }, { poli: ['A', 'C', 'D'] }] } },
          { pregunta: 'A los dos les quitas AOD. ¿Qué queda?', opciones: [
            { texto: 'AOB y COD, con la misma área', bien: true },
            { texto: 'AOB y BOC, con la misma área', porque: 'BOC no es parte de ABD ni de ACD. Mira qué queda de cada uno al quitarle AOD.' },
            { texto: 'BOC y COD, con la misma área', porque: 'Al quitarle AOD a ACD queda COD, pero BOC no es parte de ninguno de los dos.' }],
          queda: { dibuja: [{ poli: ['A', 'O', 'B'] }, { poli: ['C', 'O', 'D'] }] } },
          { pregunta: '¿Qué relación guardan las áreas de AOB, BOC y AOD?', opciones: rel }],
        cierre: { texto: { costado: 'BOC es a AOB como COD es a AOD, porque las dos razones son la de OC a OA. De ahí sale el producto.', base: 'BOC es a AOB como COD es a AOD, porque las dos razones son la de OC a OA. De ahí sale el producto.', total: `Cada costado tiene área ${L}. El trapecio es la suma de los cuatro triángulos.` }[tipo],
          ec: { costado: [X, ' = ', { raiz: [`${S1} · ${S2}`] }, ` = ${L}`], base: [X, ' = ', { frac: [{ sup: [s(L), '2'] }, s(S1)] }, ` = ${S2}`], total: [X, ` = ${S1} + ${S2} + 2 · ${L} = ${x}`] }[tipo] },
        comprobar: () => casi(area(P.B, P.O, P.C) * esc, S1) && casi(area(P.A, P.O, P.B) * esc, L) && casi(area(P.C, P.O, P.D) * esc, L) && (tipo !== 'total' || casi(area(P.A, P.B, P.C, P.D) * esc, x)) };
    } };

  const puntoInterior = { id: 'punto-interior', nombre: 'Un punto dentro del paralelogramo',
    senal: 'Un punto interior de un paralelogramo se une con los cuatro vértices.',
    regla: ['PAB + PCD = PBC + PDA = mitad del área'],
    generar(rng) {
      const H = rng.entero(12, 40), z = () => rng.entero(Math.ceil(H * 0.27), Math.floor(H * 0.73)); let i, j; do { i = z(); j = z(); } while (Math.abs(j - i) < H * 0.1 || Math.abs(j + i - H) < H * 0.1); // lejos de las diagonales
      const b = rng.elegir([8, 9, 10]), h = rng.elegir([6, 7, 8]), t = rng.elegir([0, 1.5, 2.5, -2]), v = i / H, w = 1 - j / H; // PAB = i, PBC = j
      const P = { A: O, B: [b, 0], C: [b + t, h], D: [t, h] }; P.P = [w * b + v * t, v * h]; P.E = G.entre(P.A, P.D, v); P.F = G.entre(P.B, P.C, v);
      Object.assign(P, { Q: medio(P.P, P.A, P.B), R: medio(P.P, P.B, P.C), S: medio(P.P, P.C, P.D), T: medio(P.P, P.D, P.A) });
      const x = H - j, esc = 2 * H / (b * h);
      return { pide: 'ABCD es un paralelogramo y los números son áreas. Halla el área x.', clave: `${H}-${i}-${j}-${t}`,
        figura: { puntos: P, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'D'] }, { seg: ['D', 'A'] }, { seg: ['P', 'A'] }, { seg: ['P', 'B'] }, { seg: ['P', 'C'] }, { seg: ['P', 'D'] }, { texto: s(i), en: 'Q' }, { texto: s(j), en: 'R' }, { texto: s(H - i), en: 'S' }, { texto: 'x', en: 'T' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Por P, una paralela a AB', bien: true, dibuja: [{ seg: ['E', 'F'] }] },
            { texto: 'La diagonal AC', dibuja: [{ seg: ['A', 'C'] }], porque: 'AC no pasa por P: corta los triángulos en pedazos que no conoces.' },
            { texto: 'La diagonal BD', dibuja: [{ seg: ['B', 'D'] }], porque: 'BD no pasa por P: corta los triángulos en pedazos que no conoces.' }],
          queda: { dibuja: [{ seg: ['E', 'F'] }] } },
          { pregunta: '¿Qué parte del paralelogramo ABFE es el triángulo PAB?', opciones: [
            { texto: 'La mitad: misma base y misma altura', bien: true },
            { texto: 'La tercera parte: hay tres triángulos', porque: 'Los tres triángulos no son iguales. Compara la base y la altura de PAB con las de ABFE.' },
            { texto: 'No se sabe: depende de dónde esté P', porque: 'P se puede mover por EF y la altura no cambia. El área de PAB queda igual.' }],
          queda: { dibuja: [{ poli: ['P', 'A', 'B'] }] } },
          { pregunta: 'En EFCD pasa lo mismo. ¿Cuánto suman PAB y PCD?', opciones: [
            { texto: 'La mitad del paralelogramo ABCD', bien: true },
            { texto: 'La tercera parte del paralelogramo ABCD', porque: 'PAB es la mitad de su franja y PCD, la mitad de la otra. Las dos franjas completan ABCD.' },
            { texto: 'El doble de lo que suman los otros dos', porque: 'Si estos dos hacen la mitad del paralelogramo, los otros dos hacen la otra mitad.' }],
          queda: { dibuja: [{ poli: ['P', 'C', 'D'] }] } }],
        cierre: { texto: 'Los otros dos triángulos suman la otra mitad, así que las dos sumas son iguales.', ec: [`${j} + `, X, ` = ${i} + ${H - i}   ·   `, X, ` = ${x}`] },
        comprobar: () => casi(area(P.P, P.A, P.B) * esc, i) && casi(area(P.P, P.B, P.C) * esc, j) && casi(area(P.P, P.C, P.D) * esc, H - i) && casi(area(P.P, P.D, P.A) * esc, x) };
    } };

  const agudo = (A, B, C) => Math.min(G.angulo(B, A, C), G.angulo(A, B, C), G.angulo(A, C, B));
  const restar = { id: 'quitar-las-esquinas', nombre: 'Quitar lo que sobra',
    senal: 'Un triángulo inclinado está dentro de un rectángulo y no se conoce su altura.',
    regla: ['sombreada = rectángulo − esquinas'],
    generar(rng) {
      let w, h, a, c, S1, S2, S3; do { w = rng.entero(6, 14); h = rng.entero(5, 12); a = rng.entero(2, h - 2); c = rng.entero(2, w - 2); S1 = w * a / 2; S2 = c * (h - a) / 2; S3 = h * (w - c) / 2; }
      while (a * (h - a) === c * w || S1 % 1 || S2 % 1 || S3 % 1 || w * h - S1 - S2 - S3 < w * h * 0.22 || agudo([0, 0], [w, a], [w - c, h]) < 22); // sin triángulos tan finos que no se vea la región
      const P = { A: O, B: [w, 0], C: [w, h], D: [0, h], M: [w, a], N: [w - c, h] }; P.H = G.pie(O, P.M, P.N); const x = w * h - S1 - S2 - S3;
      return { pide: 'ABCD es un rectángulo. Halla el área sombreada x.', clave: `${w}-${h}-${a}-${c}`,
        figura: { puntos: P, dibujo: [{ poli: ['A', 'M', 'N'] }, { seg: ['A', 'B'], largo: s(w) }, { seg: ['B', 'M'], largo: s(a) }, { seg: ['M', 'C'], largo: s(h - a) }, { seg: ['C', 'N'], largo: s(c) }, { seg: ['N', 'D'], largo: s(w - c) }, { seg: ['D', 'A'] }, { seg: ['A', 'M'] }, { seg: ['M', 'N'] }, { seg: ['A', 'N'] }] },
        pasos: [
          { pregunta: '¿Qué miras para llegar al área sombreada?', opciones: [
            { texto: 'Los tres triángulos de las esquinas', bien: true, dibuja: [{ poli: ['A', 'B', 'M'] }, { poli: ['M', 'C', 'N'] }, { poli: ['A', 'D', 'N'] }] },
            { texto: 'La altura desde A hasta la recta MN', dibuja: [{ seg: ['A', 'H'] }, ...(G.dist(P.M, P.N) < G.dist(P.M, P.H) || G.dist(P.M, P.N) < G.dist(P.N, P.H) ? [{ seg: ['M', 'H'], punteado: true }] : [])], porque: 'No conoces MN ni esa altura: las dos están inclinadas.' },
            { texto: 'La diagonal AC del rectángulo', dibuja: [{ seg: ['A', 'C'] }], porque: 'AC parte la región sombreada en dos triángulos cuyas bases no conoces.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'M'] }, { poli: ['M', 'C', 'N'] }, { poli: ['A', 'D', 'N'] }] } },
          { pregunta: '¿Por qué esos tres sí se calculan?', opciones: [
            { texto: 'Son rectángulos y conoces sus catetos', bien: true },
            { texto: 'Son iguales y basta calcular uno', porque: 'Los tres tienen un ángulo recto, pero sus lados son distintos.' },
            { texto: 'Son semejantes y conoces la razón', porque: 'Los tres tienen un ángulo recto, pero sus catetos no guardan la misma razón.' }],
          queda: { dibuja: [{ recto: ['A', 'B', 'M'] }, { recto: ['M', 'C', 'N'] }, { recto: ['A', 'D', 'N'] }] } }],
        cierre: { texto: `El rectángulo tiene área ${w * h}. Le quitas las tres esquinas.`, ec: [X, ` = ${w * h} − ${S1} − ${S2} − ${S3} = ${x}`] },
        comprobar: () => casi(area(P.A, P.M, P.N), x) };
    } };

  const HEXAGONOS = []; // equilátero de lado n sin las esquinas p, q, r
  for (let n = 7; n <= 14; n++) for (let p = 1; p <= 5; p++) for (let q = 1; q <= 5; q++) for (let r = 1; r <= 5; r++) {
    const f = n * n - p * p - q * q - r * r; if (p + q > n - 2 || q + r > n - 2 || r + p > n - 2 || f % 4 || p + q + r === n || (p === q && q === r) || Math.min(p, q, r) < n * 0.14) continue; HEXAGONOS.push([n, p, q, r]);
  }
  const hexagono = { id: 'completar-el-equilatero', nombre: 'Completar el triángulo equilátero',
    senal: 'Un hexágono tiene todos sus ángulos de 120°, pero sus lados son distintos.',
    regla: ['hexágono = equilátero grande − 3 esquinas'],
    generar(rng) {
      const [n, p, q, r] = rng.elegir(HEXAGONOS), h = n * Math.sqrt(3) / 2;
      const P = { P: O, Q: [n, 0], R: [n / 2, h] }; Object.assign(P, { A: G.entre(P.P, P.Q, p / n), B: G.entre(P.Q, P.P, q / n), C: G.entre(P.Q, P.R, q / n), D: G.entre(P.R, P.Q, r / n), E: G.entre(P.R, P.P, r / n), F: G.entre(P.P, P.R, p / n) });
      const f = n * n - p * p - q * q - r * r;
      return { pide: 'Cada ángulo del hexágono ABCDEF mide 120°. Halla su área.', clave: `${n}-${p}-${q}-${r}`,
        figura: { puntos: P, dibujo: [{ seg: ['A', 'B'], largo: s(n - p - q) }, { seg: ['B', 'C'], largo: s(q) }, { seg: ['C', 'D'], largo: s(n - q - r) }, { seg: ['D', 'E'], largo: s(r) }, { seg: ['E', 'F'], largo: s(n - r - p) }, { seg: ['F', 'A'], largo: s(p) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Las prolongaciones de AB, CD y EF', bien: true, dibuja: [['P', 'A'], ['B', 'Q'], ['Q', 'C'], ['D', 'R'], ['R', 'E'], ['F', 'P']].map(z => ({ seg: z })) },
            { texto: 'Las diagonales largas AD, BE y CF', dibuja: [{ seg: ['A', 'D'] }, { seg: ['B', 'E'] }, { seg: ['C', 'F'] }], porque: 'En el hexágono regular dan seis equiláteros. Aquí los lados son distintos y eso se pierde.' },
            { texto: 'Las diagonales AC, CE y EA', dibuja: [{ seg: ['A', 'C'] }, { seg: ['C', 'E'] }, { seg: ['E', 'A'] }], porque: 'Dejan un triángulo en el medio cuyos lados tendrías que calcular uno por uno.' }],
          queda: { dibuja: [['P', 'A'], ['B', 'Q'], ['Q', 'C'], ['D', 'R'], ['R', 'E'], ['F', 'P']].map(z => ({ seg: z })) } },
          { pregunta: '¿Qué son las tres esquinas que aparecen?', opciones: [
            { texto: 'Equiláteros: sus ángulos miden 60°', bien: true },
            { texto: 'Isósceles con un ángulo de 120°', porque: 'Los 120° son del hexágono. Por fuera queda su suplemento, que es 60°.' },
            { texto: 'Rectángulos con ángulos de 30° y 60°', porque: 'En cada esquina hay dos ángulos de 60° junto al hexágono, así que el tercero también es de 60°.' }],
          queda: { dibuja: [{ poli: ['P', 'A', 'F'] }, { poli: ['Q', 'B', 'C'] }, { poli: ['R', 'D', 'E'] }] } },
          { pregunta: '¿Cuánto mide el lado PQ del triángulo grande?', opciones: [
            { texto: `${p} + ${n - p - q} + ${q} = ${n}`, bien: true },
            { texto: `${n - p - q} + ${q} = ${n - p}`, porque: 'Falta el tramo PA, que mide lo mismo que FA por ser lados de un equilátero.' },
            { texto: `${n - p - q} + ${q} + ${n - q - r} = ${2 * n - p - q - r}`, porque: 'Esos son tres lados seguidos del hexágono, que van doblando. PQ está sobre la recta AB.' }] }],
        cierre: { texto: `El área de un equilátero es su lado al cuadrado por √3 entre 4. Al de lado ${n} le quitas las tres esquinas.`, ec: ['S = ', { frac: ['√3', '4'] }, ' · (', { sup: [s(n), '2'] }, ' − ', { sup: [s(p), '2'] }, ' − ', { sup: [s(q), '2'] }, ' − ', { sup: [s(r), '2'] }, `) = ${f / 4}√3`] },
        comprobar: () => casi(area(...'ABCDEF'.split('').map(k => P[k])), f / 4 * Math.sqrt(3)) && 'ABCDEF'.split('').every((k, i, l) => casi(G.angulo(P[l[(i + 5) % 6]], P[k], P[l[(i + 1) % 6]]), 120)) };
    } };

  return { unidad: 'geometria.areas-poligonales', familias: [mismaAltura, moverVertice, diagonalMitades, restar, trapecio, puntoInterior, hexagono] };
});
