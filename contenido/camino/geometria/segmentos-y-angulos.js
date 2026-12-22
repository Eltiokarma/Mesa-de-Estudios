/* «Ver el camino» de geometria.segmentos-y-angulos (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, V = [0, 0];
  const X = { v: 'c-h', t: 'x' };
  const gr = n => `${n}°`, n2 = x => String(x).replace('.', ','), casi = (a, b) => Math.abs(a - b) < 1e-6;
  // Punto de la bisectriz del ángulo AOB a distancia r de O.
  const medio = (A, O, B, r) => { const m = G.entre(G.entre(O, A, 1 / G.dist(O, A)), G.entre(O, B, 1 / G.dist(O, B))); return G.entre(O, m, r / G.dist(O, m)); };
  // Las dos paralelas, a las alturas y1 e y2, entre x0 y x1. Sus extremos no llevan letra.
  const rectas = (p, y1, y2, x0, x1) => { Object.assign(p, { L1: [x0, y1], L2: [x1, y1], M1: [x0, y2], M2: [x1, y2] });
    return [{ seg: ['L1', 'L2'], sinPuntos: true }, { seg: ['M1', 'M2'], sinPuntos: true }, { paralela: ['L1', 'L2'] }, { paralela: ['M1', 'M2'] }]; };

  const quiebre = { id: 'quiebre-paralela', nombre: 'Una paralela por el quiebre',
    senal: 'Una línea dobla entre dos rectas paralelas.',
    regla: ['quiebre = suma de los otros dos ángulos'],
    generar(rng) {
      const a = rng.entero(26, 68); let b; do b = rng.entero(26, 68); while (Math.abs(a - b) < 14); // que la bisectriz no se confunda con la paralela
      const x = a + b, pideX = rng.entero(0, 2) > 0, h = rng.entero(3, 5), k = rng.entero(3, 5);
      const p = { V, P: [h / Math.tan(a * Math.PI / 180), h], Q: [k / Math.tan(b * Math.PI / 180), -k] };
      const x1 = Math.max(p.P[0], p.Q[0]) + 2; p.T = [x1, 0]; p.I = medio(p.P, V, p.Q, 5); p.E = G.polar(V, 4, a + 90);
      const base = rectas(p, h, -k, -3, x1);
      return { pide: `Las rectas con flecha son paralelas${pideX ? '' : ` y el ángulo PVQ mide ${x}°`}. Halla el ángulo x.`, clave: `${a}-${b}-${pideX}`,
        figura: { puntos: p, dibujo: [...base, { seg: ['P', 'V'] }, { seg: ['V', 'Q'] }, { ang: ['L1', 'P', 'V'], t: gr(a) }, { ang: ['M1', 'Q', 'V'], t: pideX ? gr(b) : 'x' }, { ang: ['P', 'V', 'Q'], ...(pideX ? { t: 'x' } : {}) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Por V, una paralela a las dos rectas', bien: true, dibuja: [{ seg: ['V', 'T'], sinPuntos: true }] },
            { texto: 'La bisectriz del ángulo en V', dibuja: [{ seg: ['V', 'I'], sinPuntos: true }], porque: 'Parte el quiebre en dos mitades, pero ninguna mitad copia un ángulo de las rectas.' },
            { texto: 'Por V, una perpendicular a VP', dibuja: [{ seg: ['V', 'E'], sinPuntos: true }], porque: 'Da un ángulo de 90° en V, pero no lleva hasta V los ángulos de las rectas.' }],
          queda: { dibuja: [{ seg: ['V', 'T'], sinPuntos: true }] } },
          { pregunta: '¿Qué ángulo aparece en V, entre VP y la paralela?', opciones: [
            { texto: `${a}°, alterno interno del ángulo en P`, bien: true },
            { texto: `${180 - a}°, conjugado interno del ángulo en P`, porque: 'Los conjugados internos están del mismo lado de VP. Estos dos quedan a lados distintos: son alternos.' },
            { texto: pideX ? 'La mitad de x' : `${n2(x / 2)}°, la mitad del quiebre`, porque: 'La paralela no es la bisectriz. Solo parte el quiebre en mitades si los dos tramos se inclinan igual.' }],
          queda: { dibuja: [{ ang: ['P', 'V', 'T'], t: gr(a) }] } },
          { pregunta: '¿Cómo se relaciona el quiebre con los otros dos ángulos?', opciones: [
            { texto: 'Es la suma de los dos', bien: true },
            { texto: 'Es la diferencia de los dos', porque: 'La paralela pasa por dentro del quiebre: los dos pedazos se juntan, no se quitan.' },
            { texto: 'Con ellos completa 180°', porque: 'Eso ocurre con los tres ángulos de un triángulo. P, V y Q no lo cierran en la figura.' }] }],
        cierre: pideX ? { texto: `El otro pedazo es alterno interno del ángulo en Q: mide ${b}°.`, ec: [X, ` = ${a}° + ${b}° = ${x}°`] }
          : { texto: 'Al quiebre le quitas el pedazo que ya conoces. Lo que queda es alterno interno de x.', ec: [X, ` = ${x}° − ${a}° = ${b}°`] },
        comprobar: () => casi(G.angulo(p.P, V, p.Q), x) && casi(G.angulo(p.M1, p.Q, V), b) };
    } };

  const zigzag = { id: 'zigzag-dos-quiebres', nombre: 'Una paralela por cada quiebre',
    senal: 'Entre dos rectas paralelas, la línea dobla dos veces.',
    regla: ['paralelas  ⇒  alternos internos iguales'],
    generar(rng) {
      let a, b, c; do { a = rng.entero(32, 62); b = rng.entero(32, 62); c = rng.entero(32, 62); } while (Math.abs(a - c) < 12 || Math.abs(b - c) < 12 || Math.abs(a - b) < 4);
      const r = Math.PI / 180, h1 = rng.elegir([3, 3.6]), h2 = 4, h3 = rng.elegir([3, 3.6]), x = c + b, v = a + c;
      const W = [h2 / Math.tan(c * r), -h2], p = { V, W, P: [h1 / Math.tan(a * r), h1], Q: [W[0] - h3 / Math.tan(b * r), -h2 - h3] };
      const x0 = Math.min(0, p.Q[0]) - 2.5, x1 = Math.max(W[0], p.P[0]) + 2.5;
      p.T = [x1, 0]; p.S = [x0, -h2]; p.I = medio(p.P, V, W, 4); p.J = medio(V, W, p.Q, 4);
      const base = rectas(p, h1, -h2 - h3, x0, x1);
      return { pide: `Las rectas con flecha son paralelas y el ángulo PVW mide ${v}°. Halla el ángulo x.`, clave: `${a}-${b}-${c}`,
        figura: { puntos: p, gira: [0, 0, 180, 10, -10], dibujo: [...base, { seg: ['P', 'V'] }, { seg: ['V', 'W'] }, { seg: ['W', 'Q'] }, { ang: ['L1', 'P', 'V'], t: gr(a) }, { ang: ['P', 'V', 'W'] }, { ang: ['V', 'W', 'Q'], t: 'x' }, { ang: ['M2', 'Q', 'W'], t: gr(b) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Una paralela por V y otra por W', bien: true, dibuja: [{ seg: ['V', 'T'], sinPuntos: true }, { seg: ['W', 'S'], sinPuntos: true }] },
            { texto: 'El segmento PQ', dibuja: [{ seg: ['P', 'Q'] }], porque: 'PQ parte los ángulos de P y de Q en pedazos que no conoces.' },
            { texto: 'Las bisectrices de los ángulos V y W', dibuja: [{ seg: ['V', 'I'], sinPuntos: true }, { seg: ['W', 'J'], sinPuntos: true }], porque: 'Las mitades no copian los ángulos de las rectas, y de x no sabes ni la mitad.' }],
          queda: { dibuja: [{ seg: ['V', 'T'], sinPuntos: true }, { seg: ['W', 'S'], sinPuntos: true }] } },
          { pregunta: '¿Cuánto mide el ángulo entre VW y la paralela por V?', opciones: [
            { texto: `${c}°: a ${v}° le quitas ${a}°`, bien: true },
            { texto: `${a}°, igual que el ángulo en P`, porque: 'El que copia al ángulo en P es el otro pedazo, el que está entre VP y la paralela.' },
            { texto: `${n2(v / 2)}°, la mitad de ${v}°`, porque: 'La paralela no es la bisectriz: los dos pedazos no miden igual.' }],
          queda: { dibuja: [{ ang: ['T', 'V', 'W'], t: gr(c) }] } },
          { pregunta: '¿En qué pedazos parte la otra paralela al ángulo W?', opciones: [
            { texto: `Uno de ${c}° y otro de ${b}°`, bien: true },
            { texto: `Uno de ${a}° y otro de ${b}°`, porque: `Entre las dos paralelas nuevas, el alterno interno del pedazo de W es el de ${c}°, no el de P.` },
            { texto: 'Dos pedazos iguales', porque: 'Cada pedazo copia un ángulo distinto: uno sale de V y el otro, de Q.' }],
          queda: { dibuja: [{ ang: ['V', 'W', 'S'], t: gr(c) }] } }],
        cierre: { texto: 'Los dos pedazos de W son alternos internos de ángulos que ya conoces. Juntos forman x.', ec: [X, ` = ${c}° + ${b}° = ${x}°`] },
        comprobar: () => casi(G.angulo(V, W, p.Q), x) && casi(G.angulo(p.P, V, W) - G.angulo(p.L1, p.P, V) + G.angulo(p.M2, p.Q, W), x) };
    } };

  const afuera = { id: 'vertice-afuera', nombre: 'El vértice queda afuera',
    senal: 'El vértice del ángulo no está entre las dos paralelas, sino fuera de ellas.',
    regla: ['afuera, los ángulos se restan'],
    generar(rng) {
      let g1, g2; do { g1 = rng.entero(28, 84); g2 = rng.entero(28, 84); } while (Math.abs(g1 - g2) < 23 || Math.abs(g1 - g2) > 42 || g2 === g1 - g2 || g1 === g2 - g1);
      const r = Math.PI / 180, h1 = rng.entero(5, 6), h2 = 3, x = Math.abs(g1 - g2), may = Math.max(g1, g2), men = Math.min(g1, g2);
      const p = { V, P: [h1 / Math.tan(g1 * r), h1], Q: [h2 / Math.tan(g2 * r), h2] }, x1 = Math.max(p.P[0], p.Q[0]) + 2;
      p.T = [x1, 0]; p.I = G.polar(V, 5, (g1 + g2) / 2); p.E = G.polar(V, 3, g1 + 90);
      const base = rectas(p, h1, h2, -3.5, x1);
      return { pide: 'Las rectas con flecha son paralelas. Halla el ángulo x.', clave: `${g1}-${g2}`,
        figura: { puntos: p, gira: [0, 0, 180, 20, -20], dibujo: [...base, { seg: ['P', 'V'] }, { seg: ['V', 'Q'] }, { ang: ['L1', 'P', 'V'], t: gr(g1) }, { ang: ['M1', 'Q', 'V'], t: gr(g2) }, { ang: ['P', 'V', 'Q'], t: 'x' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Por V, una paralela a las dos rectas', bien: true, dibuja: [{ seg: ['V', 'T'], sinPuntos: true }] },
            { texto: 'La bisectriz del ángulo x', dibuja: [{ seg: ['V', 'I'], sinPuntos: true }], porque: 'Tendrías dos mitades de x, y de ninguna sabes cuánto mide.' },
            { texto: 'Por V, una perpendicular a VP', dibuja: [{ seg: ['V', 'E'], sinPuntos: true }], porque: 'Da un ángulo de 90° en V, pero no lleva hasta V los ángulos de las rectas.' }],
          queda: { dibuja: [{ seg: ['V', 'T'], sinPuntos: true }] } },
          { pregunta: '¿Qué ángulos forma la paralela con VP y con VQ?', opciones: [
            { texto: `${g1}° y ${g2}°, por alternos internos`, bien: true },
            { texto: `${180 - g1}° y ${180 - g2}°, por conjugados internos`, porque: 'Los conjugados internos quedan del mismo lado de la secante. Estos quedan a lados distintos.' },
            { texto: 'Dos ángulos iguales, porque es bisectriz', porque: 'La paralela pasa por fuera del ángulo x: no lo parte en dos.' }],
          queda: { dibuja: [{ ang: [g1 < g2 ? 'P' : 'Q', 'V', 'T'], t: gr(men) }] } },
          { pregunta: '¿Cómo sale x de esos dos ángulos?', opciones: [
            { texto: 'Se restan: uno está dentro del otro', bien: true },
            { texto: 'Se suman: están uno junto al otro', porque: 'Se suman cuando la paralela pasa por dentro del ángulo x. Aquí VP y VQ salen al mismo lado de ella.' },
            { texto: 'Se restan de 180°, como en un triángulo', porque: 'Los dos ángulos y x salen del mismo vértice V: no son los tres ángulos de un triángulo.' }] }],
        cierre: { texto: `El ángulo de ${may}° contiene al de ${men}° y a x.`, ec: [X, ` = ${may}° − ${men}° = ${x}°`] },
        comprobar: () => casi(G.angulo(p.P, V, p.Q), x) && casi(Math.abs(G.angulo(p.L1, p.P, V) - G.angulo(p.M1, p.Q, V)), x) };
    } };

  const ladosParalelos = { id: 'lados-paralelos', nombre: 'Dos ángulos de lados paralelos',
    senal: 'Dos ángulos están separados, y los lados de uno son paralelos a los del otro.',
    regla: ['paralelas  ⇒  alternos iguales, conjugados suman 180°'],
    generar(rng) {
      const t = rng.moneda() ? rng.entero(42, 76) : rng.entero(104, 132), igual = rng.moneda(), x = igual ? t : 180 - t, h = 5, B = [0, 0];
      const g = [h / Math.tan(t * Math.PI / 180), h], E = [g[0] - rng.entero(3, 4), h];
      const p = { B, A: [6, 0], C: G.polar(B, 3, t), G: g, E, D: [g[0] + 3, h], F: G.polar(E, 4, igual ? t : t + 180) };
      p.I = G.polar(B, 4, t / 2);
      return { pide: 'BA es paralela a ED, y BC es paralela a EF. Halla el ángulo x.', clave: `${t}-${igual}`,
        figura: { puntos: p, dibujo: [{ seg: ['B', 'A'] }, { seg: ['B', 'C'] }, { seg: ['E', 'D'] }, { seg: ['E', 'F'] }, { ang: ['A', 'B', 'C'], t: gr(t) }, { ang: ['D', 'E', 'F'], t: 'x' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La prolongación de BC hasta G, en ED', bien: true, dibuja: [{ seg: ['C', 'G'] }] },
            { texto: 'El segmento BE', dibuja: [{ seg: ['B', 'E'] }], porque: 'BE une los vértices, pero forma ángulos que no conoces con todos los lados.' },
            { texto: 'La bisectriz del ángulo B', dibuja: [{ seg: ['B', 'I'], sinPuntos: true }], porque: 'Conocerías las mitades de B, pero ninguna llega hasta el otro ángulo.' }],
          queda: { dibuja: [{ seg: ['C', 'G'] }] } },
          { pregunta: '¿Cuánto mide el ángulo BGE?', opciones: [
            { texto: `${t}°, alterno interno del ángulo B`, bien: true },
            { texto: `${180 - t}°, conjugado interno del ángulo B`, porque: 'El conjugado interno de B es el ángulo BGD, del otro lado de G. BGE queda a distinto lado de BG.' },
            { texto: '90°, porque BG corta a ED', porque: 'Que dos rectas se corten no las hace perpendiculares.' }],
          queda: { dibuja: [{ ang: ['B', 'G', 'E'], t: gr(t) }] } },
          { pregunta: 'BG y EF son paralelas. ¿Cómo son los ángulos en G y en E?', opciones: [
            { texto: 'Alternos internos: miden igual', bien: igual, ...(igual ? {} : { porque: 'Los alternos internos están a distinto lado de la secante EG. Estos dos están del mismo lado.' }) },
            { texto: 'Conjugados internos: suman 180°', bien: !igual, ...(igual ? { porque: 'Los conjugados internos están del mismo lado de la secante EG. Estos dos están a lados distintos.' } : {}) },
            { texto: 'Complementarios: suman 90°', porque: 'Eso pediría un ángulo recto, y en la figura no hay ninguno.' }].map(o => (o.bien ? o : (delete o.bien, o))) }],
        cierre: igual ? { texto: 'La medida de B pasa a G y de G pasa a E.', ec: [X, ` = ${t}°`] }
          : { texto: 'La medida de B pasa a G. Lo que le falta para 180° es x.', ec: [X, ` = 180° − ${t}° = ${x}°`] },
        comprobar: () => casi(G.angulo(p.D, p.E, p.F), x) && casi(G.angulo(B, p.G, p.E), t) };
    } };

  const bisectrices = { id: 'bisectrices-vecinas', nombre: 'Dos bisectrices y un solo dato',
    senal: 'Hay bisectrices de dos ángulos vecinos, y no te dicen cuánto mide cada ángulo.',
    regla: ['ángulo entre las bisectrices = la mitad del total'],
    generar(rng) {
      const m = rng.entero(42, 78), T = 2 * m, O = [0, 0], pideMitad = rng.moneda(); let u; do u = rng.entero(14, m - 14); while (Math.abs(2 * u - m) < 12);
      const p = { O }; [['A', 0], ['M', u], ['B', 2 * u], ['N', u + m], ['C', T]].forEach(([n, g]) => { p[n] = G.polar(O, 5, g); });
      return { pide: `OM es bisectriz de AOB y ON, de BOC. El ángulo ${pideMitad ? `AOC mide ${T}°. Halla el ángulo MON` : `MON mide ${m}°. Halla el ángulo AOC`}.`, clave: `${m}-${u}-${pideMitad}`,
        figura: { puntos: p, dibujo: ['A', 'M', 'B', 'N', 'C'].map(n => ({ seg: ['O', n] })) },
        pasos: [
          { pregunta: '¿Qué ángulos marcas como iguales?', opciones: [
            { texto: 'AOM con MOB, y BON con NOC', bien: true, dibuja: [{ ang: ['A', 'O', 'M'] }, { ang: ['M', 'O', 'B'] }, { ang: ['B', 'O', 'N'], raya: 2 }, { ang: ['N', 'O', 'C'], raya: 2 }] },
            { texto: 'AOB con BOC, a los lados de OB', dibuja: [{ ang: ['A', 'O', 'B'] }, { ang: ['B', 'O', 'C'] }], porque: 'Serían iguales si OB fuera bisectriz de AOC, y el enunciado no lo dice.' },
            { texto: 'MOB con BON', dibuja: [{ ang: ['M', 'O', 'B'] }, { ang: ['B', 'O', 'N'] }], porque: 'Son mitades de ángulos distintos. Cada bisectriz solo iguala las dos mitades de su ángulo.' }],
          queda: { dibuja: [{ ang: ['A', 'O', 'M'] }, { ang: ['M', 'O', 'B'] }, { ang: ['B', 'O', 'N'], raya: 2 }, { ang: ['N', 'O', 'C'], raya: 2 }] } },
          { pregunta: '¿Con qué pedazos se forma el ángulo MON?', opciones: [
            { texto: 'Una mitad de AOB y una de BOC', bien: true },
            { texto: 'Todo AOB y una mitad de BOC', porque: 'MON empieza en OM, no en OA: de AOB solo toma la mitad que está junto a OB.' },
            { texto: 'Las dos mitades de BOC', porque: 'Esas dos mitades forman BOC, que va de OB a OC.' }] },
          { pregunta: '¿Qué parte de AOC es MON?', opciones: [
            { texto: 'La mitad', bien: true },
            { texto: 'La tercera parte, porque hay tres ángulos', porque: 'AOC tiene cuatro pedazos, dos de cada clase. MON toma uno de cada clase.' },
            { texto: 'Depende de dónde esté OB', porque: 'Si OB se mueve, un ángulo crece lo que el otro pierde. Las dos mitades juntas suman lo mismo.' }] }],
        cierre: pideMitad ? { texto: 'No hace falta conocer AOB ni BOC por separado.', ec: ['MON = ', { frac: [`${T}°`, '2'] }, ` = ${m}°`] }
          : { texto: 'No hace falta conocer AOB ni BOC por separado.', ec: [`AOC = 2 · ${m}° = ${T}°`] },
        comprobar: () => casi(G.angulo(p.M, O, p.N), m) && casi(G.angulo(p.A, O, p.C), T) && casi(G.angulo(p.A, O, p.M), G.angulo(p.M, O, p.B)) };
    } };

  const mitades = { id: 'dos-puntos-medios', nombre: 'Dos puntos medios en una recta',
    senal: 'Hay dos puntos medios en una recta y piden la distancia entre ellos.',
    regla: ['MN = MB + BC + CN'],
    generar(rng) {
      const q = rng.entero(4, 11); let a, c; do { a = rng.entero(2, 7); c = rng.entero(2, 7); } while (a === c || a + c === q);
      const AD = 2 * a + q + 2 * c, x = a + q + c, p = { A: [0, 0], M: [a, 0], B: [2 * a, 0], C: [2 * a + q, 0], N: [2 * a + q + c, 0], D: [AD, 0] };
      return { pide: `M es punto medio de AB y N, de CD. AD mide ${AD} y BC mide ${q}. Halla MN.`, clave: `${a}-${q}-${c}`,
        figura: { puntos: p, gira: [0, 0, 20, -20, 35, -35], dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'], largo: String(q) }, { seg: ['C', 'D'] }, ...['A', 'M', 'B', 'C', 'N', 'D'].map(n => ({ punto: n }))] },
        pasos: [
          { pregunta: '¿Qué segmentos marcas como iguales?', opciones: [
            { texto: 'AM con MB, y CN con ND', bien: true, dibuja: [{ seg: ['A', 'M'], raya: 1 }, { seg: ['M', 'B'], raya: 1 }, { seg: ['C', 'N'], raya: 2 }, { seg: ['N', 'D'], raya: 2 }] },
            { texto: 'AB con CD', dibuja: [{ seg: ['A', 'B'], raya: 1 }, { seg: ['C', 'D'], raya: 1 }], porque: 'El enunciado no dice que AB y CD midan igual. Solo dice que cada uno tiene su punto medio.' },
            { texto: 'MB con CN', dibuja: [{ seg: ['M', 'B'], raya: 1 }, { seg: ['C', 'N'], raya: 1 }], porque: 'Son mitades de segmentos distintos. Un punto medio solo iguala las mitades de su segmento.' }],
          queda: { dibuja: [{ seg: ['A', 'M'], raya: 1 }, { seg: ['M', 'B'], raya: 1 }, { seg: ['C', 'N'], raya: 2 }, { seg: ['N', 'D'], raya: 2 }] } },
          { pregunta: `Si a AD le quitas BC, quedan ${AD - q}. ¿Qué segmentos son?`, opciones: [
            { texto: 'AB y CD juntos', bien: true },
            { texto: 'MB y CN juntos', porque: 'MB y CN son solo una mitad de cada segmento. Al quitar BC quedan las cuatro mitades.' },
            { texto: 'AM, MB y CN juntos', porque: 'Falta ND: AD termina en D, no en N.' }] },
          { pregunta: '¿Cuánto suman MB y CN?', opciones: [
            { texto: `${a + c}, la mitad de ${AD - q}`, bien: true },
            { texto: `${AD - q}, lo mismo que AB y CD`, porque: 'MB es la mitad de AB, y CN es la mitad de CD: juntos suman la mitad.' },
            { texto: `${q}, igual que BC`, porque: 'Nada relaciona a BC con las mitades: es el segmento que queda en el medio.' }] }],
        cierre: { texto: 'MN está formado por esas dos mitades y por BC.', ec: [`MN = ${a + c} + ${q} = ${x}`] },
        comprobar: () => casi(G.dist(p.M, p.N), x) && casi((AD + q) / 2, x) };
    } };

  return { unidad: 'geometria.segmentos-y-angulos', familias: [quiebre, bisectrices, ladosParalelos, zigzag, mitades, afuera] };
});
