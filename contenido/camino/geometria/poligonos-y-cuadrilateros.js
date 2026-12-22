/* «Ver el camino» de geometria.poligonos-y-cuadrilateros (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino;
  const X = { v: 'c-h', t: 'x' };
  const gr = n => `${n}°`, dec = n => String(n).replace('.', ','), casi = (a, b) => Math.abs(a - b) < 1e-6;
  const cuad = n => ({ sup: [String(n), '2'] });

  // Trapecio ABCD con BC ∥ AD. La paralela a AB por C deja el triángulo ECD: ED = AD − BC, EC = AB y el ángulo E es el de A.
  const RECTOS = [[5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [10, 24, 26], [20, 21, 29], [21, 20, 29], [24, 10, 26]];
  const paralelaTrapecio = { id: 'paralela-en-el-trapecio', nombre: 'La paralela a un lado del trapecio',
    senal: 'Un trapecio con sus dos bases y los dos ángulos de la base mayor.',
    regla: ['CE ∥ AB  ⇒  ED = AD − BC'],
    generar(rng) {
      const recto = rng.moneda(); let a, d, b, dif, x, ab;
      if (recto) { [ab, x, dif] = rng.elegir(RECTOS); a = Math.round(Math.atan2(x, ab) * 180 / Math.PI); d = 90 - a; } else { a = rng.entero(50, 74); if (a === 60) a = 65; d = 180 - 2 * a; x = dif = rng.entero(5, 14); }
      do b = rng.entero(Math.ceil(dif * 0.4), Math.ceil(dif * 1.2)); while (b === dif || 2 * b === dif);
      const giroD = recto ? Math.atan2(ab, x) * 180 / Math.PI : d, D = [b + dif, 0], C = G.suma(D, G.polar([0, 0], x, 180 - giroD));
      const p = { A: [0, 0], D, C, B: [C[0] - b, C[1]], E: [b, 0], F: [C[0], 0] };
      return { pide: 'En el trapecio ABCD, BC es paralela a AD. Halla el lado\u00a0x.', clave: `${a}-${d}-${b}-${dif}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], ...(recto ? { largo: String(ab) } : {}) }, { seg: ['B', 'C'], largo: String(b) }, { seg: ['C', 'D'], largo: 'x' }, { seg: ['A', 'D'], largo: String(b + dif) }, { ang: ['B', 'A', 'D'], t: gr(a) }, { ang: ['A', 'D', 'C'], t: gr(d) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Por C, la paralela a AB', bien: true, dibuja: [{ seg: ['C', 'E'] }] },
            { texto: 'La diagonal AC', dibuja: [{ seg: ['A', 'C'] }], porque: 'AC parte el ángulo A en dos ángulos que no conoces.' },
            { texto: 'La altura CF', dibuja: [{ seg: ['C', 'F'] }, { recto: ['C', 'F', 'D'] }], porque: 'En el triángulo CFD solo conoces los ángulos: todavía falta un lado.' }],
          queda: { dibuja: [{ seg: ['C', 'E'] }, { paralela: ['E', 'C'] }, { paralela: ['A', 'B'] }] } },
          { pregunta: '¿Cuánto mide ED?', opciones: [
            { texto: `${dif}, porque AE mide igual que BC`, bien: true },
            { texto: `${b}, porque ED mide igual que BC`, porque: 'El que mide igual que BC es AE, porque ABCE es un paralelogramo. ED es lo que queda de AD.' },
            { texto: `${dec(dif / 2)}, la mitad de lo que sobra de AD`, porque: 'Lo que sobra se parte en dos mitades cuando el trapecio es isósceles y trazas dos alturas. Aquí todo queda en ED.' }],
          queda: { dibuja: [{ seg: ['E', 'D'], largo: String(dif) }, { ang: ['C', 'E', 'D'], ...(recto ? {} : { t: gr(a) }) }] } },
          { pregunta: '¿Cómo es el triángulo ECD?', opciones: [
            { texto: 'Isósceles, con CD = ED', bien: !recto, porque: `El ángulo de E mide ${a}° y el de D, ${d}°. No son iguales: suman 90°, así que el de C es recto.` },
            { texto: 'Rectángulo, recto en C', bien: recto, porque: `El ángulo en C mide 180° − ${a}° − ${d}° = ${a}°, igual que el de E.` },
            { texto: 'Equilátero', porque: 'Para eso, los ángulos de E y de D tendrían que medir 60°.' }].map(o => { if (o.bien) delete o.porque; else delete o.bien; return o; }),
          queda: { dibuja: [{ poli: ['E', 'C', 'D'] }, ...(recto ? [{ recto: ['E', 'C', 'D'] }] : [{ seg: ['C', 'D'], raya: 1 }, { seg: ['E', 'D'], raya: 1 }])] } }],
        cierre: recto ? { texto: `CE mide ${ab}, igual que AB. Con Pitágoras en ECD, sale el otro cateto.`, ec: [X, ' = ', { raiz: [cuad(dif), ' − ', cuad(ab)] }, ` = ${x}`] }
          : { texto: 'Frente a ángulos iguales hay lados iguales, así que x mide lo mismo que ED.', ec: [X, ` = ${b + dif} − ${b} = ${x}`] },
        comprobar: () => casi(G.dist(p.C, p.D), x) && casi(G.dist(p.A, p.B), G.dist(p.E, p.C)) && casi(p.B[1], p.C[1]) && Math.abs(G.angulo(p.B, p.A, p.D) - a) < 0.6 };
    } };

  const TERNOS = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17], [9, 12, 15], [12, 9, 15], [15, 20, 25], [10, 24, 26]];
  const dosAlturas = { id: 'dos-alturas', nombre: 'Las dos alturas del trapecio isósceles',
    senal: 'Un trapecio con sus dos lados no paralelos iguales, y la altura en los datos o en la pregunta.',
    regla: ['AE = (AD − BC) ÷ 2'],
    generar(rng) {
      const [m, h, l] = rng.elegir(TERNOS), pideH = rng.moneda(); let b; do b = rng.entero(Math.ceil(m * 0.8), 2 * m + 5); while (b === 2 * m || b === 4 * m);
      const p = { A: [0, 0], B: [m, h], C: [m + b, h], D: [2 * m + b, 0], E: [m, 0], F: [m + b, 0], M: [m / 2, h / 2], N: [1.5 * m + b, h / 2] };
      return { pide: pideH ? 'BC y AD son las bases del trapecio, y AB = CD. Halla la altura\u00a0h.' : `BC y AD son las bases del trapecio, AB = CD y la altura mide ${h}. Halla\u00a0x.`, clave: `${m}-${h}-${b}-${pideH}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: pideH ? String(l) : 'x' }, { seg: ['B', 'C'], largo: String(b) }, { seg: ['C', 'D'], largo: pideH ? String(l) : 'x' }, { seg: ['A', 'D'], largo: String(2 * m + b) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Las alturas BE y CF', bien: true, dibuja: [{ seg: ['B', 'E'] }, { recto: ['B', 'E', 'A'] }, { seg: ['C', 'F'] }, { recto: ['C', 'F', 'D'] }] },
            { texto: 'La diagonal AC', dibuja: [{ seg: ['A', 'C'] }], porque: 'No sabes cuánto mide AC ni qué ángulo forma con las bases.' },
            { texto: 'La mediana MN', dibuja: [{ seg: ['M', 'N'] }], porque: 'MN mide la semisuma de las bases, pero con ella no aparece ningún triángulo rectángulo.' }],
          queda: { dibuja: [{ seg: ['B', 'E'], largo: pideH ? 'h' : String(h) }, { recto: ['B', 'E', 'A'] }, { seg: ['C', 'F'] }, { recto: ['C', 'F', 'D'] }] } },
          { pregunta: '¿Cuánto mide AE?', opciones: [
            { texto: `${m}: la mitad de ${2 * m + b} − ${b}`, bien: true },
            { texto: `${2 * m}: todo lo que da ${2 * m + b} − ${b}`, porque: 'Esa diferencia se reparte entre los dos extremos, AE y FD, que miden igual.' },
            { texto: `${dec(b / 2)}: la mitad de la base menor`, porque: 'La base menor completa queda en EF. AE sale de lo que le sobra a AD.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'E'] }, { seg: ['A', 'E'], largo: String(m) }] } },
          { pregunta: '¿Qué usas en el triángulo ABE?', opciones: [
            { texto: 'Pitágoras, con AB de hipotenusa', bien: true },
            { texto: 'Pitágoras, con BE de hipotenusa', porque: 'La hipotenusa va frente al ángulo recto. Frente a E está AB.' },
            { texto: 'El triángulo notable de 45°', porque: 'En ese triángulo los dos catetos miden igual, y aquí AE y BE son distintos.' }] }],
        cierre: { texto: pideH ? 'La altura es el cateto que falta en el triángulo ABE.' : 'El lado x es la hipotenusa del triángulo ABE.', ec: pideH ? ['h = ', { raiz: [cuad(l), ' − ', cuad(m)] }, ` = ${h}`] : [X, ' = ', { raiz: [cuad(m), ' + ', cuad(h)] }, ` = ${l}`] },
        comprobar: () => casi(G.dist(p.A, p.B), l) && casi(G.dist(p.C, p.D), l) && casi(G.dist(p.B, p.E), h) && casi(2 * G.dist(p.A, p.E) + b, G.dist(p.A, p.D)) };
    } };

  const mitadDiagonales = { id: 'mitad-de-las-diagonales', nombre: 'Las mitades de las diagonales',
    senal: 'En un trapecio, un segmento une los puntos medios de las diagonales.',
    regla: ['PQ = MQ − MP'],
    generar(rng) {
      const j = rng.entero(2, 7), i = j + rng.entero(Math.max(2, Math.ceil(j / 2)), j + 3), pideBase = rng.moneda(), a = 2 * i, b = 2 * j, h = a * rng.elegir([0.55, 0.65, 0.75]), u = (a - b) * rng.elegir([0.15, 0.3, 0.7, 0.9]);
      const p = { A: [0, 0], D: [a, 0], B: [u, h], C: [u + b, h] }; p.P = G.entre(p.A, p.C); p.Q = G.entre(p.B, p.D); p.M = G.entre(p.A, p.B); p.N = G.entre(p.C, p.D); p.H = [u, 0];
      return { pide: 'BC y AD son las bases del trapecio. P y Q son los puntos medios de las diagonales. Halla\u00a0x.', clave: `${i}-${j}-${pideBase}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'], largo: String(b) }, { seg: ['C', 'D'] }, { seg: ['A', 'D'], largo: pideBase ? 'x' : String(a) }, { seg: ['A', 'C'] }, { seg: ['B', 'D'] }, { seg: ['P', 'Q'], largo: pideBase ? String(i - j) : 'x' }, { punto: 'P' }, { punto: 'Q' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La mediana MN', bien: true, dibuja: [{ seg: ['M', 'N'] }] },
            { texto: 'La altura BH', dibuja: [{ seg: ['B', 'H'] }, { recto: ['B', 'H', 'D'] }], porque: 'BH no pasa por ningún punto medio, y los puntos medios son el dato.' },
            { texto: 'El segmento AQ', dibuja: [{ seg: ['A', 'Q'] }], porque: 'AQ sale de un vértice y no sabes cuánto mide. Falta un segmento que una puntos medios.' }],
          queda: { dibuja: [{ seg: ['M', 'P'] }, { seg: ['Q', 'N'] }] } },
          { pregunta: '¿Qué es MP en el triángulo ABC?', opciones: [
            { texto: 'La base media paralela a BC', bien: true },
            { texto: 'La base media paralela a AB', porque: 'MP toca a AB en M. La base media es paralela al lado que no toca, que es BC.' },
            { texto: 'La mediana que llega a AC', porque: 'Una mediana del triángulo sale de un vértice. MP une los puntos medios de dos lados.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C'] }, { seg: ['M', 'P'], largo: String(j) }] } },
          { pregunta: '¿En qué triángulo es MQ una base media?', opciones: [
            { texto: 'En ABD', bien: true, dibuja: [{ poli: ['A', 'B', 'D'] }] },
            { texto: 'En ACD', dibuja: [{ poli: ['A', 'C', 'D'] }], porque: 'Q es punto medio de la diagonal BD, y BD no es un lado de ACD.' },
            { texto: 'En BCD', dibuja: [{ poli: ['B', 'C', 'D'] }], porque: 'Q está en su lado BD, pero M está en AB, que no es un lado de BCD.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'D'] }] } }],
        cierre: pideBase ? { texto: 'MQ junta los tramos MP y PQ, y es la mitad de AD.', ec: [X, ` = 2 · (${j} + ${i - j}) = ${a}`] }
          : { texto: 'MQ es la mitad de AD y MP es la mitad de BC. PQ es lo que queda al restarlos.', ec: [X, ` = ${i} − ${j} = ${i - j}`] },
        comprobar: () => casi(G.dist(p.P, p.Q), i - j) && casi(G.dist(p.M, p.P), j) && casi(G.dist(p.M, p.Q), i) && casi(p.P[1], p.Q[1]) && casi(G.dist(p.A, p.D), a) };
    } };

  const bisectriz = { id: 'bisectriz-del-paralelogramo', nombre: 'El isósceles de la bisectriz',
    senal: 'En un paralelogramo, la bisectriz de un ángulo corta a un lado.',
    regla: ['bisectriz de A hasta E  ⇒  AB = BE'],
    generar(rng) {
      const c = rng.entero(5, 12), e = rng.elegir([-4, -3, -2, 1, 2, 3].map(k => c + k)), g = rng.entero(27, 54), d = c + e, que = rng.elegir(['EC', 'AB', 'AD']);
      const B = G.polar([0, 0], c, 2 * g), p = { A: [0, 0], B, C: G.suma(B, [d, 0]), D: [d, 0], E: G.suma(B, [c, 0]) }, t = (n, v) => (n === que ? 'x' : String(v));
      return { pide: 'ABCD es un paralelogramo y AE es la bisectriz del ángulo A. Halla\u00a0x.', clave: `${c}-${e}-${que}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: t('AB', c) }, { seg: ['B', 'E'] }, { seg: ['E', 'C'], largo: t('EC', e) }, { seg: ['C', 'D'] }, { seg: ['A', 'D'], largo: t('AD', d) }, { seg: ['A', 'E'] }, { ang: ['B', 'A', 'E'], raya: 2 }, { ang: ['E', 'A', 'D'], raya: 2 }] },
        pasos: [
          { pregunta: '¿Qué otro ángulo mide igual que EAD?', opciones: [
            { texto: 'AEB, por alternos internos', bien: true, dibuja: [{ ang: ['A', 'E', 'B'], raya: 2 }] },
            { texto: 'ABE, el ángulo B completo', dibuja: [{ ang: ['A', 'B', 'E'], raya: 2 }], porque: 'El ángulo B suma 180° con el ángulo A. Nada lo hace igual a la mitad de A.' },
            { texto: 'AEC, del otro lado de E', dibuja: [{ ang: ['A', 'E', 'C'], raya: 2 }], porque: 'AEC y EAD quedan del mismo lado de AE, entre dos paralelas: suman 180°.' }],
          queda: { dibuja: [{ ang: ['A', 'E', 'B'], raya: 2 }] } },
          { pregunta: '¿Qué lados del triángulo ABE son iguales?', opciones: [
            { texto: 'AB y BE', bien: true, dibuja: [{ seg: ['A', 'B'], raya: 1 }, { seg: ['B', 'E'], raya: 1 }] },
            { texto: 'AB y AE', dibuja: [{ seg: ['A', 'B'], raya: 1 }, { seg: ['A', 'E'], raya: 1 }], porque: 'Los lados iguales van frente a los ángulos iguales. Frente a E está AB y frente a A está BE.' },
            { texto: 'AE y BE', dibuja: [{ seg: ['A', 'E'], raya: 1 }, { seg: ['B', 'E'], raya: 1 }], porque: 'AE va frente al ángulo B, que no es uno de los dos ángulos iguales.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'E'] }, ...(que === 'AB' ? [{ seg: ['B', 'E'], largo: 'x' }] : [{ seg: ['B', 'E'], largo: String(c) }])] } },
          { pregunta: '¿Qué igualdad completa la cuenta?', opciones: [
            { texto: 'BC = AD, lados opuestos', bien: true, dibuja: [{ seg: ['B', 'C'] }, { seg: ['A', 'D'] }] },
            { texto: 'BE = EC, dos mitades', dibuja: [{ seg: ['B', 'E'] }, { seg: ['E', 'C'] }], porque: 'La bisectriz parte el ángulo en mitades. Al lado BC no tiene por qué partirlo en mitades.' },
            { texto: 'AE = CD, uno frente al otro', dibuja: [{ seg: ['A', 'E'] }, { seg: ['C', 'D'] }], porque: 'AE no es un lado del paralelogramo. CD mide igual que AB.' }] }],
        cierre: { texto: 'El lado BC está formado por BE y EC, y mide igual que AD.', ec: que === 'EC' ? [X, ` = ${d} − ${c} = ${e}`] : que === 'AB' ? [X, ` = ${d} − ${e} = ${c}`] : [X, ` = ${c} + ${e} = ${d}`] },
        comprobar: () => casi(G.angulo(p.B, p.A, p.E), G.angulo(p.E, p.A, p.D)) && casi(G.dist(p.B, p.E), c) && casi(G.dist(p.E, p.C), e) && casi(G.dist(p.A, p.D), d) && casi(G.dist(p.C, p.D), c) };
    } };

  const equilatero = { id: 'equilatero-sobre-el-lado', nombre: 'El equilátero sobre el lado',
    senal: 'Un cuadrado o un rombo comparte un lado con un triángulo equilátero.',
    regla: ['AB = BC = BE  ⇒  ABE es isósceles'],
    generar(rng) {
      const adentro = rng.moneda(), cuadrado = rng.entero(1, 4) === 1; let b = 90; if (!cuadrado) do b = 2 * (adentro ? rng.entero(42, 70) : rng.entero(32, 44)); while (b === 90 || b === 120);
      const s = 10, v = adentro ? b - 60 : b + 60, x = (180 - v) / 2, A = G.polar([0, 0], s, b);
      const p = { A, B: [0, 0], C: [s, 0], D: G.suma(A, [s, 0]), E: G.polar([0, 0], s, adentro ? 60 : -60) }, fig = cuadrado ? 'cuadrado' : 'rombo';
      const suma = `${b + 60}°: a los ${b}° les sumas 60°`, resta = `${Math.abs(b - 60)}°: a los ${b}° les quitas 60°`;
      return { pide: `ABCD es un ${fig} y BCE es un triángulo equilátero. Halla el ángulo\u00a0x.`, clave: `${b}-${adentro}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'D'] }, { seg: ['D', 'A'] }, { seg: ['B', 'E'] }, { seg: ['C', 'E'] }, { seg: ['A', 'E'] }, ...(cuadrado ? [{ recto: ['A', 'B', 'C'] }] : [{ ang: ['A', 'D', 'C'], t: gr(b) }]), { ang: ['B', 'A', 'E'], t: 'x' }] },
        pasos: [
          { pregunta: '¿Qué segmentos miden lo mismo que BE?', opciones: [
            { texto: `BC y los lados del ${fig}`, bien: true, dibuja: [{ seg: ['B', 'E'], raya: 1 }, { seg: ['B', 'C'], raya: 1 }, { seg: ['A', 'B'], raya: 1 }] },
            { texto: 'Solo los lados del equilátero', dibuja: [{ seg: ['B', 'E'], raya: 1 }, { seg: ['B', 'C'], raya: 1 }, { seg: ['C', 'E'], raya: 1 }], porque: `BC también es lado del ${fig}. Por eso la medida pasa de una figura a la otra.` },
            { texto: 'BC y el segmento AE', dibuja: [{ seg: ['B', 'E'], raya: 1 }, { seg: ['B', 'C'], raya: 1 }, { seg: ['A', 'E'], raya: 1 }], porque: `AE no es lado del ${fig} ni del equilátero: no sabes cuánto mide.` }],
          queda: { dibuja: [{ seg: ['A', 'B'], raya: 1 }, { seg: ['B', 'E'], raya: 1 }, { seg: ['B', 'C'], raya: 1 }] } },
          { pregunta: '¿Qué triángulo isósceles tiene el ángulo x?', opciones: [
            { texto: 'ABE, con AB = BE', bien: true, dibuja: [{ poli: ['A', 'B', 'E'] }] },
            { texto: 'ABE, con AB = AE', dibuja: [{ seg: ['A', 'B'] }, { seg: ['A', 'E'] }], porque: 'Los dos lados que ya sabes iguales son AB y BE. De AE no sabes la medida.' },
            { texto: 'ADE, con AD = AE', dibuja: [{ poli: ['A', 'D', 'E'] }], porque: 'El ángulo x está entre AB y AE. En el triángulo ADE no aparece, y AE no mide lo mismo que AD.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'E'] }] } },
          { pregunta: `El ángulo B mide ${b}°${cuadrado ? '' : ', igual que D'}. ¿Cuánto mide el ángulo ABE?`, opciones: [
            { texto: suma, ...(adentro ? { porque: `E está adentro del ${fig}: el ángulo del equilátero ocupa una parte del ángulo B.` } : { bien: true }) },
            { texto: resta, ...(adentro ? { bien: true } : { porque: `E está afuera del ${fig}: el ángulo del equilátero queda al lado del ángulo B y se suma.` }) },
            { texto: `${b / 2}°: es la mitad de los ${b}°`, porque: 'BE no parte el ángulo B en mitades. Con BC forma 60°, por el equilátero.' }],
          queda: { dibuja: [{ ang: ['A', 'B', 'E'], t: gr(v) }] } }],
        cierre: { texto: 'En el isósceles ABE, los ángulos de A y de E son iguales.', ec: [X, ' = ', { frac: [`180° − ${v}°`, '2'] }, ` = ${dec(x)}°`] },
        comprobar: () => casi(G.angulo(p.B, p.A, p.E), x) && casi(G.dist(p.B, p.E), G.dist(p.A, p.B)) && casi(G.dist(p.C, p.E), G.dist(p.C, p.D)) && casi(G.angulo(p.A, p.D, p.C), b) };
    } };

  const otraDiagonal = { id: 'la-otra-diagonal', nombre: 'La otra diagonal del rectángulo',
    senal: 'Piden una diagonal de un rectángulo, y su cuarto vértice está en un arco.',
    regla: ['rectángulo: PR = OQ'],
    generar(rng) {
      const r = rng.entero(9, 26); let a; do a = rng.entero(Math.ceil(r * 0.4), Math.floor(r * 0.86)); while (2 * a === r);
      const y = Math.sqrt(r * r - a * a), b = r - a;
      const p = { O: [0, 0], A: [r, 0], B: [0, r], P: [a, 0], Q: [a, y], R: [0, y] };
      return { pide: 'El arco AB tiene centro O y OPQR es un rectángulo. Halla la diagonal\u00a0x.', clave: `${a}-${b}`,
        figura: { puntos: p, dibujo: [{ arco: ['O', 'A', 'B'] }, { seg: ['O', 'P'], largo: String(a) }, { seg: ['P', 'A'], largo: String(b) }, { seg: ['O', 'R'] }, { seg: ['R', 'B'] }, { seg: ['P', 'Q'] }, { seg: ['Q', 'R'] }, { seg: ['P', 'R'], largo: 'x' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El segmento OQ', bien: true, dibuja: [{ seg: ['O', 'Q'] }] },
            { texto: 'El segmento QA', dibuja: [{ seg: ['Q', 'A'] }], porque: 'QA es una cuerda y no sabes cuánto mide. Tampoco se relaciona con la diagonal PR.' },
            { texto: 'La cuerda AB', dibuja: [{ seg: ['A', 'B'] }], porque: 'AB no pasa por los vértices del rectángulo, así que no ayuda con su diagonal.' }],
          queda: { dibuja: [{ seg: ['O', 'Q'] }] } },
          { pregunta: '¿Cuánto mide OQ?', opciones: [
            { texto: `${r}, porque es un radio`, bien: true },
            { texto: `${a}, porque mide igual que OP`, porque: 'P queda antes del arco. El radio completo es OA: junta OP y PA.' },
            { texto: 'No se sabe, porque falta PQ', porque: 'Haría falta PQ si usaras Pitágoras. Pero O es el centro y Q está en el arco.' }],
          queda: { dibuja: [{ seg: ['O', 'Q'], largo: String(r) }] } },
          { pregunta: '¿Qué relación hay entre PR y OQ?', opciones: [
            { texto: 'Miden igual: son diagonales del rectángulo', bien: true },
            { texto: 'Miden igual: las dos son radios', porque: 'PR no sale del centro O, así que no es un radio.' },
            { texto: 'Son perpendiculares, como en el rombo', porque: 'Eso pasa en el rombo. Las diagonales de un rectángulo miden igual, pero no siempre son perpendiculares.' }] }],
        cierre: { texto: 'La diagonal PR mide lo mismo que OQ, y OQ es un radio igual a OA.', ec: [X, ` = ${a} + ${b} = ${r}`] },
        comprobar: () => casi(G.dist(p.P, p.R), r) && casi(G.dist(p.O, p.Q), G.dist(p.O, p.A)) && casi(G.dist(p.O, p.B), r) };
    } };

  const hexagono = { id: 'hexagono-equiangulo', nombre: 'El equilátero alrededor del hexágono',
    senal: 'Un hexágono tiene sus seis ángulos de 120°, pero no todos sus lados son iguales.',
    regla: ['ángulos de 120°  ⇒  prolongar da un equilátero'],
    generar(rng) {
      let a, b, c, d, e, x; do { [a, b, c, d] = [0, 0, 0, 0].map(() => rng.entero(2, 9)); x = c + d - a; e = a + b - d; } while (x < 2 || e < 2 || a === b || b === c || a === c || Math.max(a, b, c, d, e, x) > 3.2 * Math.min(a, b, c, d, e, x));
      const v = [[0, 0]]; [a, b, c, d, e].forEach((l, i) => v.push(G.suma(v[i], G.polar([0, 0], l, 60 * i))));
      const p = { A: v[0], B: v[1], C: v[2], D: v[3], E: v[4], F: v[5] }; p.P = G.corte(p.A, p.B, p.C, p.D); p.Q = G.corte(p.C, p.D, p.E, p.F); p.R = G.corte(p.E, p.F, p.A, p.B);
      const prol = [['B', 'P'], ['C', 'P'], ['D', 'Q'], ['E', 'Q'], ['F', 'R'], ['A', 'R']].map(seg => ({ seg, punteado: true }));
      return { pide: 'Los seis ángulos del hexágono ABCDEF miden 120°. Halla el lado\u00a0x.', clave: `${a}-${b}-${c}-${d}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: String(a) }, { seg: ['B', 'C'], largo: String(b) }, { seg: ['C', 'D'], largo: String(c) }, { seg: ['D', 'E'], largo: String(d) }, { seg: ['E', 'F'] }, { seg: ['F', 'A'], largo: 'x' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Las prolongaciones de AB, CD y EF', bien: true, dibuja: prol },
            { texto: 'Las diagonales AD, BE y CF', dibuja: [{ seg: ['A', 'D'] }, { seg: ['B', 'E'] }, { seg: ['C', 'F'] }], porque: 'En el hexágono regular forman equiláteros. Aquí los lados son distintos y no sabes cuánto miden.' },
            { texto: 'El triángulo ACE', dibuja: [{ seg: ['A', 'C'] }, { seg: ['C', 'E'] }, { seg: ['E', 'A'] }], porque: 'Parte los ángulos de 120° en pedazos que no conoces, y tampoco sabes cuánto miden sus lados.' }],
          queda: { dibuja: prol } },
          { pregunta: '¿Cómo es el triángulo PQR?', opciones: [
            { texto: 'Equilátero: sus ángulos miden 60°', bien: true },
            { texto: 'Rectángulo: tiene un ángulo de 90°', porque: 'Junto a cada ángulo de 120° queda uno de 60°. En cada esquina hay dos de 60°, así que el tercero también mide 60°.' },
            { texto: 'Escaleno: sus lados son distintos', porque: 'Los lados del hexágono son distintos. Los del triángulo grande no, porque en cada esquina sale un ángulo de 60°.' }],
          queda: { dibuja: [{ poli: ['P', 'Q', 'R'] }] } },
          { pregunta: '¿Cuánto mide CP?', opciones: [
            { texto: `${b}, igual que BC`, bien: true },
            { texto: `${c}, igual que CD`, porque: 'CD está en la misma recta que CP, pero en otro tramo. El equilátero chico de esa esquina es BCP.' },
            { texto: `${a}, igual que AB`, porque: 'AB no es lado del triángulo de esa esquina. El equilátero chico es BCP.' }],
          queda: { dibuja: [{ poli: ['B', 'C', 'P'] }, { seg: ['C', 'P'], largo: String(b), punteado: true }, { seg: ['B', 'P'], largo: String(b), punteado: true }] } }],
        cierre: { texto: `En las otras esquinas pasa igual: DQ mide ${d} y AR mide x. Los lados PQ y PR del equilátero son iguales.`, ec: [`${b} + ${c} + ${d} = ${b} + ${a} + `, X, '   ·   ', X, ` = ${x}`] },
        comprobar: () => casi(G.dist(p.F, p.A), x) && casi(G.dist(p.P, p.Q), G.dist(p.Q, p.R)) && casi(G.dist(p.P, p.Q), G.dist(p.P, p.R)) && casi(G.angulo(p.E, p.F, p.A), 120) && casi(G.angulo(p.F, p.A, p.B), 120) };
    } };

  return { unidad: 'geometria.poligonos-y-cuadrilateros', familias: [bisectriz, dosAlturas, paralelaTrapecio, equilatero, otraDiagonal, mitadDiagonales, hexagono] };
});
