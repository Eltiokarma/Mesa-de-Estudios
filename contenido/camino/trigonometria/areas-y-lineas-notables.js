/* «Ver el camino» de trigonometria.areas-y-lineas-notables (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino;
  const X = { v: 'c-h', t: 'x' }, S = { v: 'c-o', t: 'S' };
  const igual = (a, b) => Math.abs(a - b) < 1e-6;
  const gr = n => `${n}°`, RAD = Math.PI / 180, F = (n, d) => ({ frac: [n, d] }), MEDIO = F('1', '2');
  const area = (...l) => Math.abs(l.reduce((s, P, i) => { const Q = l[(i + 1) % l.length]; return s + P[0] * Q[1] - P[1] * Q[0]; }, 0)) / 2;
  // Medida exacta y seno, como fracción, de los ángulos notables: 37° y 53° son los del triángulo 3-4-5.
  const REAL = { 30: 30, 37: Math.atan(3 / 4) / RAD, 53: Math.atan(4 / 3) / RAD, 127: 180 - Math.atan(4 / 3) / RAD, 143: 180 - Math.atan(3 / 4) / RAD, 150: 150 };
  const SEN = { 30: [1, 2], 37: [3, 5], 53: [4, 5], 127: [4, 5], 143: [3, 5], 150: [1, 2] };

  // ---------- 1. Dos triángulos con un ángulo común ----------
  const comun = { id: 'angulo-comun', nombre: 'Dos triángulos con un ángulo común',
    senal: 'Un segmento corta dos lados de un triángulo y forma otro con el mismo ángulo.',
    regla: ['razón de áreas = razón de los productos de los lados'],
    generar(rng) {
      let ad, db, ae, ec, k, tot; do { ad = rng.entero(2, 9); db = rng.entero(2, 7); ae = rng.entero(2, 9); ec = rng.entero(2, 7); const n = ad * ae, m = (ad + db) * (ae + ec); let u = n, v = m; while (v) [u, v] = [v, u % v]; k = u; tot = m / u; } while (tot > 40 || ad * ec === db * ae || ad === db || ae === ec);
      const chico = ad * ae / k; const z = rng.entero(1, Math.max(1, Math.floor(80 / tot))), total = tot * z, sale = chico * z, resto = rng.moneda(), g = rng.entero(48, 100);
      const p = { A: [0, 0], B: [ad + db, 0], C: G.polar([0, 0], ae + ec, g), D: [ad, 0], E: G.polar([0, 0], ae, g) }; p.H = G.pie(p.A, p.B, p.C);
      return { pide: `El área de ABC es ${total}. Halla el área ${resto ? 'del cuadrilátero DBCE' : 'del triángulo ADE'}.`, clave: [ad, db, ae, ec, total, resto].join('-'),
        figura: { puntos: p, dibujo: [{ seg: ['A', 'D'], largo: String(ad) }, { seg: ['D', 'B'], largo: String(db) }, { seg: ['A', 'E'], largo: String(ae) }, { seg: ['E', 'C'], largo: String(ec) }, { seg: ['B', 'C'] }, { seg: ['D', 'E'] }] },
        pasos: [
          { pregunta: '¿Qué comparten los triángulos ADE y ABC?', opciones: [
            { texto: 'El ángulo A', bien: true, dibuja: [{ ang: ['B', 'A', 'C'], raya: 2 }] },
            { texto: 'La altura desde A', dibuja: [{ seg: ['A', 'H'] }], porque: 'Compartirían la altura si DE y BC estuvieran en la misma recta.' },
            { texto: 'El lado AB', dibuja: [{ seg: ['A', 'B'] }], porque: 'AB es lado de ABC. El de ADE es solo una parte: AD.' }],
          queda: { dibuja: [{ poli: ['A', 'D', 'E'] }, { ang: ['B', 'A', 'C'], raya: 2 }] } },
          { pregunta: '¿Con qué fórmula escribes las dos áreas?', opciones: [
            { texto: 'Dos lados y el seno del ángulo que forman', bien: true },
            { texto: 'La fórmula de Herón, con los tres lados', porque: 'No conoces ni DE ni BC, y Herón pide los tres lados.' },
            { texto: 'Base por altura entre 2, con la altura desde A', porque: 'Cada triángulo tiene su propia altura desde A, y no conoces ninguna de las dos.' }] },
          { pregunta: '¿Qué queda al dividir las dos áreas?', opciones: [
            { ec: [F('AD · AE', 'AB · AC')], bien: true },
            { ec: [F('AD · AE', 'DB · EC')], porque: 'DB y EC son pedazos. Los lados de ABC son AB y AC completos.' },
            { ec: [F('AD', 'AB')], porque: 'Se cancela el seno, pero quedan dos lados en cada triángulo, no uno.' }] }],
        cierre: { texto: `AB mide ${ad + db} y AC mide ${ae + ec}. El seno de A se cancela, porque es el mismo.`, ec: [`área de ADE = ${total} · `, F(`${ad} · ${ae}`, `${ad + db} · ${ae + ec}`), ` = ${sale}`, ...(resto ? [`  ⇒  ${total} − ${sale} = ${total - sale}`] : [])] },
        comprobar: () => igual(area(p.A, p.D, p.E) / area(p.A, p.B, p.C), sale / total) && Number.isInteger(sale) };
    } };

  // ---------- 2. La bisectriz, por áreas ----------
  const PARES = [[3, 6], [4, 12], [6, 12], [10, 15], [5, 20], [8, 24], [15, 30], [12, 24], [9, 18], [6, 30], [20, 30], [12, 36], [10, 40], [14, 35], [21, 28]].filter(([a, b]) => b <= 2.5 * a);
  const bisectriz = { id: 'bisectriz-por-areas', nombre: 'La bisectriz, por áreas',
    senal: 'Piden la bisectriz y conoces los dos lados y el ángulo que forman.',
    regla: ['área de ABC = área de ABD + área de ADC'],
    generar(rng) {
      const h = rng.elegir([30, 45, 60]), [u, v] = rng.elegir(PARES.filter(t => h < 60 || t[1] < 1.9 * t[0])), [c, b] = rng.moneda() ? [u, v] : [v, u], m = b * c / (b + c);
      const x = { 60: m, 45: m * Math.SQRT2, 30: m * Math.sqrt(3) }[h], t = `${m === 1 && h !== 60 ? '' : m}${{ 60: '', 45: '√2', 30: '√3' }[h]}`;
      const p = { A: [0, 0], B: G.polar([0, 0], c, -90 - h), C: G.polar([0, 0], b, -90 + h) }; p.D = G.corte(p.A, [0, -1], p.B, p.C);
      return { pide: 'AD es la bisectriz del ángulo A. Halla x.', clave: `${b}-${c}-${h}`,
        figura: { puntos: p, refleja: false, dibujo: [{ seg: ['A', 'B'], largo: String(c) }, { seg: ['C', 'A'], largo: String(b) }, { seg: ['B', 'C'] }, { seg: ['A', 'D'], largo: 'x' }, { ang: ['B', 'A', 'D'], t: gr(h) }, { ang: ['D', 'A', 'C'] }] },
        pasos: [
          { pregunta: '¿Qué comparas para que aparezca x?', opciones: [
            { texto: 'El área de ABC con las de ABD y ADC', bien: true, dibuja: [{ poli: ['A', 'B', 'D'] }, { poli: ['A', 'D', 'C'] }] },
            { texto: 'Los pedazos BD y DC con los lados AB y AC', dibuja: [{ seg: ['B', 'D'] }, { seg: ['D', 'C'] }], porque: 'Eso da la razón en que se parte BC, pero x no aparece.' },
            { texto: 'Los tres lados de ABD, con el teorema de Pitágoras', dibuja: [{ seg: ['A', 'B'] }, { seg: ['B', 'D'] }, { seg: ['A', 'D'] }], porque: 'ABD no tiene por qué ser rectángulo: la bisectriz no siempre cae en ángulo recto.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'D'] }, { poli: ['A', 'D', 'C'] }] } },
          { pregunta: '¿Qué dos lados usas en el área de ABD?', opciones: [
            { texto: `AB y AD, que forman el ángulo de ${h}°`, bien: true, dibuja: [{ seg: ['A', 'B'] }, { seg: ['A', 'D'] }] },
            { texto: 'AB y BD, que forman el ángulo de B', dibuja: [{ seg: ['A', 'B'] }, { seg: ['B', 'D'] }], porque: 'No conoces BD ni el ángulo de B.' },
            { texto: 'BD y AD, que forman el ángulo de D', dibuja: [{ seg: ['B', 'D'] }, { seg: ['A', 'D'] }], porque: 'No conoces BD ni el ángulo de D.' }],
          queda: { dibuja: [{ seg: ['A', 'D'] }] } },
          { pregunta: '¿Qué seno lleva el área completa de ABC?', opciones: [
            { ec: [`sen ${2 * h}°`], bien: true },
            { ec: [`sen ${h}°`], porque: `${h}° es la mitad del ángulo. AB y AC forman el ángulo entero.` },
            { ec: [`2 · sen ${h}°`], porque: 'El seno del doble no es el doble del seno. Primero se suman los ángulos.' }] }],
        cierre: { texto: `Los factores 1/2 se cancelan. Con x como factor común queda ${c} + ${b} = ${c + b}.`, ec: [`${b} · ${c} · sen ${2 * h}° = `, X, ` · ${c + b} · sen\u00a0${h}°`, '   ·   ', X, ` = ${t}`] },
        comprobar: () => igual(G.dist(p.A, p.D), x) && igual(area(p.A, p.B, p.C), area(p.A, p.B, p.D) + area(p.A, p.D, p.C)) && Number.isInteger(m) };
    } };

  // ---------- 3. Prolongar la mediana ----------
  // [AB, AC, 2·AM, área]: el triángulo ABD tiene lados AB, AC y el doble de la mediana.
  const MEDIANAS = [[13, 15, 14, 84], [15, 13, 14, 84], [13, 21, 20, 126], [21, 13, 20, 126], [17, 21, 10, 84], [17, 25, 26, 204], [25, 17, 26, 204], [17, 25, 28, 210], [25, 17, 28, 210], [9, 17, 10, 36], [7, 15, 20, 42], [11, 13, 20, 66], [13, 11, 20, 66], [25, 29, 36, 360], [15, 35, 34, 252], [17, 39, 28, 210]];
  const mediana = { id: 'prolongar-la-mediana', nombre: 'Prolonga la mediana',
    senal: 'Conoces dos lados y la mediana que sale entre ellos.',
    regla: ['MD = AM  ⇒  BD = AC'],
    generar(rng) {
      const [c, b, d, s] = rng.elegir(MEDIANAS), m = d / 2, t = G.triangulo(d, b, c); // A arriba en t es B aquí
      const p = { A: t.B, D: t.C, B: t.A, M: [m, 0] }; p.C = G.suma(p.A, G.resta(p.D, p.B)); p.H = G.pie(p.A, p.B, p.C); p.N = G.entre(p.A, p.C);
      const per = (b + c + d) / 2;
      return { pide: 'AM es una mediana de ABC. Halla el área de ABC.', clave: `${c}-${b}-${d}`,
        figura: { puntos: p, refleja: false, dibujo: [{ seg: ['B', 'A'], largo: String(c) }, { seg: ['A', 'C'], largo: String(b) }, { seg: ['B', 'M'], raya: 2 }, { seg: ['M', 'C'], raya: 2 }, { seg: ['A', 'M'], largo: String(m) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'AM prolongada hasta D, con MD = AM', bien: true, dibuja: [{ seg: ['M', 'D'] }, { seg: ['B', 'D'] }] },
            { texto: 'La altura desde A hasta el lado BC', dibuja: [{ seg: ['A', 'H'] }], porque: 'No conoces BC ni ningún ángulo, así que no puedes hallar esa altura.' },
            { texto: 'La mediana desde B hasta el lado AC', dibuja: [{ seg: ['B', 'N'] }], porque: 'Otra mediana agrega una longitud que no conoces.' }],
          queda: { dibuja: [{ seg: ['M', 'D'], largo: String(m) }, { seg: ['B', 'D'] }] } },
          { pregunta: '¿Cuánto mide BD?', opciones: [
            { texto: `${b}, igual que AC`, bien: true },
            { texto: `${c}, igual que AB`, porque: 'En el paralelogramo ABDC, el lado opuesto a BD es AC. AB es su vecino.' },
            { texto: `${d}, igual que AD`, porque: `AD es la mediana dos veces. BD es un lado del paralelogramo ABDC.` }],
          queda: { dibuja: [{ seg: ['C', 'D'], punteado: true }, { seg: ['D', 'B'], largo: String(b) }] } },
          { pregunta: '¿Qué triángulo tiene la misma área que ABC?', opciones: [
            { texto: 'ABD: los dos son la mitad del paralelogramo', bien: true, dibuja: [{ poli: ['A', 'B', 'D'] }] },
            { texto: 'ABM: es una parte de los dos triángulos', dibuja: [{ poli: ['A', 'B', 'M'] }], porque: 'La mediana deja a ABM con la mitad del área de ABC.' },
            { texto: 'BMD: es igual a AMC y tiene sus tres lados', dibuja: [{ poli: ['B', 'M', 'D'] }], porque: 'Es igual a AMC, y AMC es solo la mitad de ABC.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'D'] }] } }],
        cierre: { texto: `ABD tiene lados ${c}, ${b} y ${d}: toca la fórmula de Herón, con p = ${per}.`, ec: [S, ' = ', { raiz: [`${per} · ${per - c} · ${per - b} · ${per - d}`] }, ` = ${s}`] },
        comprobar: () => igual(area(p.A, p.B, p.C), s) && igual(G.dist(p.A, p.C), b) && igual(G.dist(p.A, p.M), m) && igual(G.dist(p.B, p.M), G.dist(p.M, p.C)) };
    } };

  // ---------- 4. Unir el centro con los vértices ----------
  // [a, b, c, área, inradio]
  const INRADIOS = [[14, 13, 15, 84, 4], [26, 17, 25, 204, 6], [28, 17, 25, 210, 6], [20, 7, 15, 42, 2], [17, 9, 10, 36, 2], [20, 11, 13, 66, 3], [34, 15, 35, 252, 6], [36, 25, 29, 360, 8], [30, 26, 28, 336, 8], [28, 17, 39, 210, 5], [48, 29, 35, 504, 9], [13, 14, 15, 84, 4], [15, 13, 14, 84, 4]];
  const incentro = { id: 'centro-con-los-vertices', nombre: 'Une el centro con los vértices',
    senal: 'Una circunferencia toca por dentro los tres lados de un triángulo.',
    regla: ['S = p · r'],
    generar(rng) {
      const [a, b, c, s, r] = rng.elegir(INRADIOS), pideR = rng.moneda(), p = G.triangulo(a, b, c); p.I = G.incentro(p.A, p.B, p.C);
      p.M = G.entre(p.B, p.C); p.H = G.pie(p.A, p.B, p.C); p.K = G.pie(p.I, p.B, p.C); const per = (a + b + c) / 2;
      return { pide: pideR ? `El área de ABC es ${s}. Halla el radio r de la circunferencia de centro I.` : `La circunferencia de centro I tiene radio ${r}. Halla el área de ABC.`, clave: `${a}-${b}-${pideR}`,
        figura: { puntos: p, refleja: false, dibujo: [{ circ: ['I', r] }, { seg: ['A', 'B'], largo: String(c) }, { seg: ['B', 'C'], largo: String(a) }, { seg: ['C', 'A'], largo: String(b) }, { punto: 'I' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'IA, IB e IC', bien: true, dibuja: [{ seg: ['I', 'A'] }, { seg: ['I', 'B'] }, { seg: ['I', 'C'] }] },
            { texto: 'La altura desde A', dibuja: [{ seg: ['A', 'H'] }], porque: 'La altura no tiene relación con el radio: no pasa por el centro I.' },
            { texto: 'La mediana desde A', dibuja: [{ seg: ['A', 'M'] }], porque: 'La mediana parte el área en dos, pero el radio no aparece en ninguna de las partes.' }],
          queda: { dibuja: [{ seg: ['I', 'A'] }, { seg: ['I', 'B'] }, { seg: ['I', 'C'] }] } },
          { pregunta: 'En el triángulo IBC, con base BC, ¿cuál es la altura?', opciones: [
            { texto: 'El radio que llega a BC', bien: true, dibuja: [{ seg: ['I', 'K'] }, { recto: ['I', 'K', 'C'] }] },
            { texto: 'El segmento IB', dibuja: [{ seg: ['I', 'B'] }], porque: 'IB es un lado de ese triángulo, y no forma ángulo recto con BC.' },
            { texto: 'La altura de ABC desde A', dibuja: [{ seg: ['A', 'H'] }], porque: 'Esa altura sale de A. El triángulo IBC tiene su punta en I.' }],
          queda: { dibuja: [{ poli: ['I', 'B', 'C'] }, { seg: ['I', 'K'], largo: 'r' }, { recto: ['I', 'K', 'C'] }] } },
          { pregunta: '¿Qué sale al sumar las tres áreas?', opciones: [
            { ec: [S, ' = ', F('(AB + BC + CA) · r', '2')], bien: true },
            { ec: [S, ' = (AB + BC + CA) · r'], porque: 'Falta dividir entre 2: cada pedazo es un triángulo, no un rectángulo.' },
            { ec: [S, ' = ', F('AB · BC · CA', 'r')], porque: 'Las tres áreas se suman; los lados no se multiplican entre sí.' }],
          queda: { dibuja: [{ poli: ['I', 'A', 'B'] }, { poli: ['I', 'C', 'A'] }] } }],
        cierre: { texto: `La mitad del perímetro es el semiperímetro: p = ${per}.`, ec: pideR ? [`${s} = ${per} · r  ⇒  r = ${r}`] : [S, ` = ${per} · ${r} = ${s}`] },
        comprobar: () => igual(area(p.A, p.B, p.C), s) && igual(G.dist(p.I, p.K), r) && igual(G.dist(p.I, G.pie(p.I, p.A, p.B)), r) };
    } };

  // ---------- 5. El triángulo entre dos cuadrados ----------
  const cuadrados = { id: 'triangulo-entre-cuadrados', nombre: 'El triángulo entre dos cuadrados',
    senal: 'Dos cuadrados sobre los lados de un triángulo dejan otro triángulo entre ellos.',
    regla: ['sen (180° − A) = sen A'],
    generar(rng) {
      const g = rng.elegir([30, 37, 53, 127, 143, 150]), [n, d] = SEN[g]; let b, c; do { b = rng.entero(4, 14); c = rng.entero(4, 14); } while (b * c * n % (2 * d) || b === c || b > 2 * c || c > 2 * b);
      const s = b * c * n / (2 * d), q = 180 - g, O = [0, 0], r = REAL[g];
      const p = { A: O, B: [c, 0], C: G.polar(O, b, r), E: [0, -c], D: [c, -c], F: G.polar(O, b, r + 90) }; p.H = G.suma(p.C, p.F); p.K = G.pie(p.A, p.E, p.F); p.M = G.entre(p.E, p.F);
      return { pide: 'ABDE y ACHF son cuadrados. Halla el área del triángulo AEF.', clave: `${g}-${b}-${c}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: String(c) }, { seg: ['A', 'C'], largo: String(b) }, { seg: ['B', 'C'] }, { seg: ['A', 'E'] }, { seg: ['E', 'D'] }, { seg: ['D', 'B'] }, { seg: ['A', 'F'] }, { seg: ['F', 'H'] }, { seg: ['H', 'C'] }, { seg: ['E', 'F'] }, { ang: ['B', 'A', 'C'], t: gr(g) }] },
        pasos: [
          { pregunta: '¿Qué ángulo de AEF puedes hallar?', opciones: [
            { texto: 'El de A, rodeado de ángulos conocidos', bien: true, dibuja: [{ ang: ['E', 'A', 'F'], raya: 2 }] },
            { texto: 'El de E, porque está al lado de un cuadrado', dibuja: [{ ang: ['A', 'E', 'F'], raya: 2 }], porque: 'EF no es lado de ningún cuadrado, y el ángulo de E depende de EF.' },
            { texto: 'El de F, porque está al lado de un cuadrado', dibuja: [{ ang: ['A', 'F', 'E'], raya: 2 }], porque: 'EF no es lado de ningún cuadrado, y el ángulo de F depende de EF.' }],
          queda: { dibuja: [{ poli: ['A', 'E', 'F'] }, { ang: ['E', 'A', 'F'], raya: 2 }] } },
          { pregunta: '¿Cuánto mide ese ángulo?', opciones: [
            { texto: `${q}°, lo que falta para 360°`, bien: true },
            { texto: `${g}°, por ser opuesto al ángulo BAC`, porque: 'No son opuestos por el vértice: AE no prolonga a AC, ni AF prolonga a AB.' },
            { texto: g < 90 ? `${90 - g}°, lo que falta para 90°` : `${g - 90}°, lo que sobra de 90°`, porque: 'Alrededor de A hay dos ángulos rectos, no uno. La vuelta completa mide 360°.' }],
          queda: { dibuja: [{ ang: ['E', 'A', 'F'], t: gr(q) }] } },
          { pregunta: '¿Cómo es el área de AEF frente a la de ABC?', opciones: [
            { texto: `Igual: tienen los mismos lados y sen ${q}° = sen ${g}°`, bien: true },
            { texto: g < 90 ? 'Mayor, porque su ángulo en A es mayor' : 'Menor, porque su ángulo en A es menor', porque: 'El área sigue al seno, no al ángulo, y dos ángulos que suman 180° tienen el mismo seno.' },
            { texto: 'No se sabe, porque falta la longitud del lado EF', porque: 'Con dos lados y el ángulo que forman ya sale el área: AE = AB y AF = AC.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C'] }, { seg: ['A', 'E'], raya: 1 }, { seg: ['A', 'B'], raya: 1 }, { seg: ['A', 'F'], raya: 2 }, { seg: ['A', 'C'], raya: 2 }] } }],
        cierre: { texto: 'Los dos ángulos de A suman 180°, y los lados que los forman miden lo mismo.', ec: [S, ' = ', MEDIO, ` · ${c} · ${b} · sen ${g}° = ${s}`] },
        comprobar: () => igual(area(p.A, p.E, p.F), s) && igual(area(p.A, p.B, p.C), s) && igual(G.dist(p.C, p.H), b) };
    } };

  // ---------- 6. Paralelas a las diagonales ----------
  const diagonales = { id: 'paralelas-a-las-diagonales', nombre: 'Paralelas a las dos diagonales',
    senal: 'De un cuadrilátero solo conoces las diagonales y el ángulo entre ellas.',
    regla: [S, ' = ', MEDIO, ' ', { sub: ['d', '1'] }, ' · ', { sub: ['d', '2'] }, ' · sen θ'],
    generar(rng) {
      const g = rng.elegir([53, 53, 127]), [n, d] = SEN[g]; let u, v; do { u = rng.entero(6, 18); v = rng.entero(6, 18); } while (u * v * n % (2 * d) || u === v);
      const s = u * v * n / (2 * d), k = rng.elegir([0.35, 0.4, 0.6, 0.65]), j = rng.elegir([0.36, 0.44, 0.56, 0.62]), r = REAL[g];
      const O = [0, 0], p = { P: O, A: [-u * k, 0], C: [u * (1 - k), 0], B: G.polar(O, v * j, r + 180), D: G.polar(O, v * (1 - j), r) };
      p.E = G.suma(p.A, p.D); p.F = G.suma(p.C, p.D); p.H = G.suma(p.C, p.B); p.I = G.suma(p.A, p.B); p.K = G.entre(p.A, p.B); p.N = G.entre(p.C, p.D); p.M = G.suma(p.D, G.por(G.resta(p.B, p.A), 0.8));
      return { pide: `AC mide ${u} y BD mide ${v}. Halla el área de ABCD.`, clave: `${g}-${u}-${v}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'D'] }, { seg: ['D', 'A'] }, { seg: ['A', 'C'] }, { seg: ['B', 'D'] }, { ang: ['C', 'P', 'D'], t: gr(g) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Por cada vértice, una paralela a la otra diagonal', bien: true, dibuja: [{ seg: ['E', 'F'], sinPuntos: true }, { seg: ['F', 'H'], sinPuntos: true }, { seg: ['H', 'I'], sinPuntos: true }, { seg: ['I', 'E'], sinPuntos: true }] },
            { texto: 'El segmento que une los puntos medios de AB y CD', dibuja: [{ seg: ['K', 'N'] }], porque: 'No sabes cuánto mide ni qué ángulos forma: los datos están en las diagonales.' },
            { texto: 'Por D, una paralela al lado AB', dibuja: [{ seg: ['D', 'M'], sinPuntos: true }], porque: 'No conoces el lado AB. Las paralelas útiles van con lo que sí conoces: las diagonales.' }],
          queda: { dibuja: [{ seg: ['E', 'F'], sinPuntos: true }, { seg: ['F', 'H'], sinPuntos: true }, { seg: ['H', 'I'], sinPuntos: true }, { seg: ['I', 'E'], sinPuntos: true }] } },
          { pregunta: '¿Qué sabes del paralelogramo de afuera?', opciones: [
            { texto: `Sus lados miden ${u} y ${v}, y forman ${g}°`, bien: true },
            { texto: 'Sus lados miden igual que los de ABCD', porque: 'Son paralelos a las diagonales, no a los lados: cada uno copia una diagonal.' },
            { texto: `Sus lados miden ${2 * u} y ${2 * v}, y forman ${g}°`, porque: 'Cada lado va de paralela a paralela, y eso mide una diagonal, no dos.' }],
          queda: { dibuja: [{ seg: ['E', 'F'], largo: String(u), sinPuntos: true }, { seg: ['F', 'H'], largo: String(v), sinPuntos: true }] } },
          { pregunta: '¿Qué parte del paralelogramo ocupa ABCD?', opciones: [
            { texto: 'La mitad: cada lado de ABCD parte en dos una esquina', bien: true },
            { texto: 'Un cuarto, porque las diagonales dejan cuatro pedazos iguales', porque: 'Las diagonales forman cuatro paralelogramos chicos, y ABCD tiene la mitad de cada uno.' },
            { texto: 'Dos tercios, porque las cuatro esquinas de afuera son chicas', porque: 'Cada esquina de afuera es igual a un triángulo de adentro: ni más chica ni más grande.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C', 'D'] }] } }],
        cierre: { texto: 'El área del paralelogramo es el producto de sus lados por el seno. ABCD es la mitad.', ec: [S, ' = ', MEDIO, ` · ${u} · ${v} · sen ${g}° = ${s}`] },
        comprobar: () => igual(area(p.A, p.B, p.C, p.D), s) && igual(area(p.E, p.F, p.H, p.I), 2 * s) && igual(G.dist(p.B, p.D), v) };
    } };

  return { unidad: 'trigonometria.areas-y-lineas-notables', familias: [comun, bisectriz, incentro, mediana, cuadrados, diagonales] };
});
