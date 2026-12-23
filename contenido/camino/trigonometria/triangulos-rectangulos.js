/* «Ver el camino» de trigonometria.triangulos-rectangulos (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino;
  const X = { v: 'c-h', t: 'x' }, H = { v: 'c-o', t: 'h' };
  const igual = (a, b) => Math.abs(a - b) < 1e-6;
  // Ángulos notables con su medida exacta: 37° y 53° son los del triángulo 3-4-5; 16°, el del 7-24-25.
  const REAL = { 16: Math.atan(7 / 24), 30: Math.PI / 6, 37: Math.atan(3 / 4), 45: Math.PI / 4, 53: Math.atan(4 / 3), 60: Math.PI / 3 };
  const cot = g => 1 / Math.tan(REAL[g]);
  const gr = n => `${n}°`;
  const FR = (n, d) => ({ frac: [String(n), String(d)] });

  // ---------- 1. La altura que falta ----------
  // Por cada ángulo: de cuántas partes es la altura, de cuántas la hipotenusa y la raíz que la acompaña.
  const LADO = { 30: [1, 2, ''], 45: [1, 1, '√2'], 37: [3, 5, ''], 53: [4, 5, ''] };
  const CSC = { 30: ['2'], 45: ['√2'], 37: [FR(5, 3)], 53: [FR(5, 4)] };
  const altura = { id: 'altura-que-falta', nombre: 'La altura que falta',
    senal: 'Un triángulo sin ángulo recto tiene dos ángulos notables.',
    regla: ['altura  ⇒  dos triángulos rectángulos con un lado común'],
    generar(rng) {
      let b, c, h, p;
      do {
        [b, c] = rng.elegir([[30, 45], [37, 45], [53, 45], [45, 30], [37, 30], [53, 30], [30, 37], [45, 37], [30, 53], [45, 53]]);
        const pb = LADO[b][0], pc = LADO[c][0]; h = pb * pc * rng.entero(1, 8);
        p = { A: [0, h], B: [-h * cot(b), 0], C: [h * cot(c), 0], H: [0, 0] }; p.M = G.entre(p.B, p.C); p.K = G.pie(p.C, p.A, p.B);
      } while (h < 3 || h > 24 || Math.abs(p.M[0]) < 0.12 * G.dist(p.B, p.C));
      const largo = g => `${h / LADO[g][0] * LADO[g][1] === 1 ? '' : h / LADO[g][0] * LADO[g][1]}${LADO[g][2]}`, AB = largo(b), AC = largo(c);
      const fuera = b + c < 90;
      return { pide: 'Halla el lado x.', clave: `${b}-${c}-${h}`,
        figura: { puntos: p, refleja: false, dibujo: [{ seg: ['A', 'B'], largo: AB }, { seg: ['B', 'C'] }, { seg: ['C', 'A'], largo: 'x' }, { ang: ['A', 'B', 'C'], t: gr(b) }, { ang: ['A', 'C', 'B'], t: gr(c) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La altura desde A', bien: true, dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }] },
            { texto: 'La altura desde C', dibuja: [{ seg: ['C', 'K'] }, { recto: ['C', 'K', 'B'] }, ...(fuera ? [{ seg: ['A', 'K'], punteado: true }] : [])], porque: `Cae fuera del triángulo, y afuera queda un ángulo de ${b + c}°, que no es notable.` },
            { texto: 'La mediana desde A', dibuja: [{ seg: ['A', 'M'] }], porque: 'La mediana parte el lado BC por la mitad, pero no forma ángulos rectos.' }],
          queda: { dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }] } },
          { pregunta: '¿Por qué triángulo empiezas?', opciones: [
            { texto: 'ABH: tiene un ángulo y un lado conocidos', bien: true, dibuja: [{ poli: ['A', 'B', 'H'] }] },
            { texto: 'AHC: es el triángulo donde está x', dibuja: [{ poli: ['A', 'H', 'C'] }], porque: `De ese triángulo solo conoces ángulos. Falta un lado, y sale del otro triángulo.` },
            { texto: 'ABC: es el triángulo que tiene todos los datos', dibuja: [{ poli: ['A', 'B', 'C'] }], porque: 'No tiene ángulo recto, así que sus lados no salen con seno, coseno o tangente.' }],
          queda: { dibuja: [{ seg: ['A', 'H'], largo: String(h) }] } },
          { pregunta: `¿Cómo pasas de AH = ${h} a x?`, opciones: [
            { ec: [X, ` = ${h} · csc ${c}°`], bien: true },
            { ec: [X, ` = ${h} · sen ${c}°`], porque: `x es la hipotenusa, así que mide más que ${h}. Multiplicar por el seno lo achica.` },
            { ec: [X, ` = ${h} · cot ${c}°`], porque: 'Con la cotangente sale HC, el otro cateto. x es la hipotenusa.' }],
          queda: { dibuja: [{ poli: ['A', 'H', 'C'] }] } }],
        cierre: { texto: 'La altura es el lado común: lleva el dato de un triángulo al otro.', ec: [X, ` = ${h} · `, ...CSC[c], ` = ${AC}`] },
        comprobar: () => igual(G.dist(p.A, p.B), h / LADO[b][0] * LADO[b][1] * (b === 45 ? Math.SQRT2 : 1)) && igual(G.dist(p.A, p.C), h / LADO[c][0] * LADO[c][1] * (c === 45 ? Math.SQRT2 : 1)) };
    } };

  // ---------- 2. La altura cae afuera ----------
  // [ángulo C, AC, BC, CH, AH, AB]; con 120° y 135° va una raíz.
  const AFUERA = [
    [127, '10', 9, 6, 8, 17], [127, '15', 26, 9, 12, 37], [127, '20', 18, 12, 16, 34], [127, '25', 6, 15, 20, 29], [127, '15', 7, 9, 12, 20], [127, '30', 14, 18, 24, 40],
    [143, '15', 28, 12, 9, 41], [143, '20', 19, 16, 12, 37], [143, '25', 16, 20, 15, 39], [143, '40', 13, 32, 24, 51],
    [135, '5√2', 7, 5, 5, 13], [135, '8√2', 7, 8, 8, 17], [135, '7√2', 17, 7, 7, 25], [135, '3√2', 1, 3, 3, 5], [135, '9√2', 3, 9, 9, 15],
    [120, '8', 7, 4, '4√3', 13], [120, '10', 6, 5, '5√3', 14], [120, '6', 10, 3, '3√3', 14], [120, '16', 5, 8, '8√3', 19], [120, '16', 14, 8, '8√3', 26]].filter(f => f[2] > 0.35 * f[3]);
  const val = t => { const [a, b] = String(t).split('√'); return (a || 1) * (b ? Math.sqrt(b) : 1); };
  const afuera = { id: 'altura-por-fuera', nombre: 'La altura que cae afuera',
    senal: 'Un triángulo tiene un ángulo obtuso, y su suplemento es notable.',
    regla: ['ángulo de afuera = 180° − ángulo obtuso'],
    generar(rng) {
      const [g, ac, bc, ch, ah, ab] = rng.elegir(AFUERA), s = 180 - g, h = val(ah);
      const p = { C: [0, 0], B: [-bc, 0], A: [ch, h], H: [ch, 0] }; p.M = G.entre(p.B, p.C); p.K = G.pie(p.C, p.A, p.B);
      return { pide: 'Halla el lado x.', clave: `${g}-${ac}-${bc}`,
        figura: { puntos: p, refleja: false, dibujo: [{ seg: ['A', 'B'], largo: 'x' }, { seg: ['B', 'C'], largo: String(bc) }, { seg: ['C', 'A'], largo: ac }, { ang: ['A', 'C', 'B'], t: gr(g) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La altura AH, prolongando BC', bien: true, dibuja: [{ seg: ['C', 'H'], punteado: true }, { seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }] },
            { texto: 'La altura CK, desde el ángulo obtuso', dibuja: [{ seg: ['C', 'K'] }, { recto: ['C', 'K', 'B'] }], porque: `Cae adentro, pero parte el ángulo de ${g}° en dos que no conoces.` },
            { texto: 'La mediana desde A', dibuja: [{ seg: ['A', 'M'] }], porque: 'La mediana no forma ángulos rectos. Sin ellos no puedes usar Pitágoras.' }],
          queda: { dibuja: [{ seg: ['C', 'H'], punteado: true }, { seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }] } },
          { pregunta: '¿Cuánto mide el ángulo ACH?', opciones: [
            { texto: `${s}°, lo que falta para 180°`, bien: true },
            { texto: `${g}°, igual que el ángulo ACB`, porque: 'ACB y ACH están uno al lado del otro sobre una recta: juntos suman 180°.' },
            g === 135 ? { texto: '90°, porque AH es una altura', porque: 'El ángulo recto está en H, donde cae la altura. El de C completa los 180° de la recta.' }
              : { texto: `${g - 90}°, lo que pasa de 90°`, porque: `Ese es el ángulo CAH, el otro agudo del triángulo. El de C completa los 180° de la recta.` }],
          queda: { dibuja: [{ poli: ['A', 'C', 'H'] }, { ang: ['A', 'C', 'H'], t: gr(s) }, { seg: ['A', 'H'], largo: ah + '' }, { seg: ['C', 'H'], largo: String(ch), punteado: true }] } },
          { pregunta: '¿Qué triángulo tiene a x de hipotenusa?', opciones: [
            { texto: 'ABH, el triángulo grande', bien: true, dibuja: [{ poli: ['A', 'B', 'H'] }] },
            { texto: 'ACH, el triángulo de afuera', dibuja: [{ poli: ['A', 'C', 'H'] }], porque: `La hipotenusa de ACH es AC, que mide ${ac}. x va de A hasta B.` },
            { texto: 'ABC, el triángulo del comienzo', dibuja: [{ poli: ['A', 'B', 'C'] }], porque: 'ABC no tiene ángulo recto, así que no tiene hipotenusa.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'H'] }] } }],
        cierre: { texto: `El cateto BH mide ${bc} + ${ch} = ${bc + ch}. Con AH sale x por Pitágoras.`, ec: [X, ' = ', { raiz: [{ sup: [String(bc + ch), '2'] }, ' + ', { sup: [String(ah).includes('√') ? `(${ah})` : String(ah), '2'] }] }, ` = ${ab}`] },
        comprobar: () => igual(G.dist(p.A, p.B), ab) && igual(G.dist(p.A, p.C), val(ac)) && Math.abs(G.angulo(p.A, p.C, p.B) - g) < 0.2 };
    } };

  // ---------- 3. El de 15° ----------
  const quince = { id: 'quince-grados', nombre: 'El triángulo de 15° y 75°',
    senal: 'Un triángulo rectángulo tiene un ángulo de 15° o de 75°.',
    regla: ['altura = ', { frac: ['hipotenusa', '4'] }],
    generar(rng) {
      const k = rng.entero(2, 15), da75 = rng.moneda(), pideH = rng.moneda();
      const p = { M: [0, 0], A: [-2 * k, 0], C: [2 * k, 0], B: G.polar([0, 0], 2 * k, 30) }; p.H = [p.B[0], 0];
      p.D = G.entre(p.A, p.C, G.dist(p.A, p.B) / (G.dist(p.A, p.B) + G.dist(p.B, p.C))); p.K = G.pie(p.H, p.A, p.B);
      const dato = da75 ? { ang: ['A', 'C', 'B'], t: '75°' } : { ang: ['B', 'A', 'C'], t: '15°' };
      return { pide: pideH ? `ABC es recto en B y AC mide ${4 * k}. Halla la altura BH.` : `ABC es recto en B y la altura BH mide ${k}. Halla AC.`, clave: `${k}-${da75}-${pideH}`,
        figura: { puntos: p, gira: [0, 180, 20, -20, 160], dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['A', 'C'] }, { seg: ['B', 'H'] }, { recto: ['A', 'B', 'C'] }, { recto: ['B', 'H', 'A'] }, dato] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La mediana BM', bien: true, dibuja: [{ seg: ['B', 'M'] }] },
            { texto: 'La bisectriz del ángulo recto', dibuja: [{ seg: ['B', 'D'] }], porque: 'Da dos ángulos de 45°, pero los triángulos que salen siguen teniendo 15° o 75°.' },
            { texto: 'La perpendicular de H a AB', dibuja: [{ seg: ['H', 'K'] }, { recto: ['H', 'K', 'A'] }], porque: 'Sale otro triángulo con 15° y 75°: el mismo problema, más chico.' }],
          queda: { dibuja: [{ seg: ['B', 'M'] }] } },
          { pregunta: '¿Qué triángulo es ABM?', opciones: [
            { texto: 'Isósceles: BM mide lo mismo que AM', bien: true },
            { texto: 'Equilátero: sus tres lados miden igual', porque: da75 ? 'Tendría ángulos de 60°, y el de A mide 15°: lo que le falta a 75° para llegar a 90°.' : 'Tendría ángulos de 60°, y el de A mide 15°.' },
            { texto: 'Rectángulo, con el ángulo recto en M', porque: 'La mediana cae en la mitad de AC, no en ángulo recto. La que cae así es la altura BH.' }],
          queda: { dibuja: [{ seg: ['A', 'M'], raya: 1 }, { seg: ['B', 'M'], raya: 1 }, { seg: ['M', 'C'], raya: 1 }, ...(da75 ? [{ ang: ['B', 'A', 'C'], t: '15°' }] : [])] } },
          { pregunta: '¿Cuánto mide el ángulo BMH?', opciones: [
            { texto: '30°: suma los dos ángulos de 15°', bien: true },
            { texto: '15°: es igual al ángulo de A', porque: 'El de A se repite en ABM. El de M está afuera de ABM y suma esos dos.' },
            { texto: '45°: es la mitad del ángulo recto', porque: 'La mediana no parte el ángulo recto por la mitad. Eso lo hace la bisectriz.' }],
          queda: { dibuja: [{ poli: ['B', 'M', 'H'] }, { ang: ['B', 'M', 'H'], t: '30°' }] } }],
        cierre: { texto: 'Frente a 30°, BH es la mitad de BM. BM es la mitad de AC.', ec: pideH ? ['BH = ', FR(4 * k, 4), ` = ${k}`] : [`AC = 4 · ${k} = ${4 * k}`] },
        comprobar: () => igual(G.angulo(p.B, p.A, p.C), 15) && igual(G.angulo(p.A, p.B, p.C), 90) && igual(G.dist(p.B, p.H) * 4, G.dist(p.A, p.C)) };
    } };

  // ---------- 4. Un ángulo es el doble del otro ----------
  const doble = { id: 'angulo-y-su-doble', nombre: 'Un ángulo y su doble',
    senal: 'Dos ángulos miran la misma punta y uno es el doble del otro.',
    regla: ['α y 2α  ⇒  triángulo isósceles'],
    generar(rng) {
      const [e, h, d] = rng.elegir([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15], [12, 16, 20], [20, 21, 29], [10, 24, 26], [21, 20, 29], [16, 30, 34], [15, 20, 25], [8, 6, 10], [12, 9, 15], [16, 12, 20]]);
      const pideH = rng.moneda(), a = rng.elegir(['α', 'θ', 'β']);
      const p = { B: [0, 0], C: [d, 0], H: [d + e, 0], A: [d + e, h] };
      return { pide: `Desde B y C se ve la punta A con elevaciones ${a} y 2${a}. Halla x.`, clave: `${e}-${h}-${pideH}-${a}`,
        figura: { puntos: p, gira: false, dibujo: [{ seg: ['B', 'C'], largo: String(d) }, { seg: ['C', 'H'], largo: pideH ? String(e) : 'x' }, { seg: ['A', 'H'], largo: pideH ? 'x' : String(h) }, { seg: ['B', 'A'] }, { seg: ['C', 'A'] }, { recto: ['A', 'H', 'C'] }, { ang: ['A', 'B', 'C'], t: a }, { ang: ['A', 'C', 'H'], t: `2${a}` }] },
        pasos: [
          { pregunta: '¿Qué ángulo hallas primero?', opciones: [
            { texto: 'El ángulo BAC', bien: true, dibuja: [{ ang: ['B', 'A', 'C'], raya: 2 }] },
            { texto: 'El ángulo CAH', dibuja: [{ ang: ['C', 'A', 'H'], raya: 2 }], porque: `Es 90° − 2${a}, y no se parece a ningún otro. Busca un ángulo que se repita.` },
            { texto: 'El ángulo BAH', dibuja: [{ ang: ['B', 'A', 'H'], raya: 2 }], porque: `Es 90° − ${a}, y no se parece a ningún otro. Busca un ángulo que se repita.` }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C'] }, { ang: ['B', 'A', 'C'], t: a }] } },
          { pregunta: '¿Qué triángulo es ABC?', opciones: [
            { texto: 'Isósceles, con AC = BC', bien: true, dibuja: [{ seg: ['A', 'C'] }, { seg: ['B', 'C'] }] },
            { texto: 'Isósceles, con AB = BC', dibuja: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }], porque: 'Los lados iguales están frente a los ángulos iguales. Frente a A está BC, y frente a B está AC.' },
            { texto: 'Isósceles, con AB = AC', dibuja: [{ seg: ['A', 'B'] }, { seg: ['A', 'C'] }], porque: 'AB está frente al ángulo de C, que es obtuso: es el lado más largo.' }],
          queda: { dibuja: [{ seg: ['A', 'C'], largo: String(d) }] } },
          { pregunta: '¿Qué usas en el triángulo ACH?', opciones: [
            { texto: 'Pitágoras, con AC de hipotenusa', bien: true },
            { texto: 'Pitágoras, con AH de hipotenusa', porque: 'La hipotenusa está frente al ángulo recto de H. Frente a H está AC.' },
            { texto: `La tangente de 2${a}`, porque: `No sabes cuánto mide ${a}. Con dos lados conocidos no lo necesitas.` }],
          queda: { dibuja: [{ poli: ['A', 'C', 'H'] }] } }],
        cierre: { texto: 'El dato del suelo pasa a la visual AC, y queda un triángulo con dos lados conocidos.', ec: [X, ' = ', { raiz: [{ sup: [String(d), '2'] }, ' − ', { sup: [String(pideH ? e : h), '2'] }] }, ` = ${pideH ? h : e}`] },
        comprobar: () => igual(G.angulo(p.A, p.C, p.H), 2 * G.angulo(p.A, p.B, p.C)) && igual(G.dist(p.A, p.C), d) };
    } };

  // ---------- 5. Dos visuales, una altura ----------
  // Cotangentes como fracción: [numerador, denominador].
  const COT = { 16: [24, 7], 37: [4, 3], 45: [1, 1], 53: [3, 4] };
  const visuales = { id: 'una-altura-comun', nombre: 'Dos visuales, una altura',
    senal: 'Hay dos ángulos de elevación y solo se conoce la distancia entre los dos puntos.',
    regla: [{ sub: ['d', '1'] }, ' = h · cot α   ·   ', { sub: ['d', '2'] }, ' = h · cot β'],
    generar(rng) {
      const mismo = rng.moneda(), [a, b, h0] = rng.elegir(mismo ? [[37, 45, 3], [45, 53, 4], [37, 53, 12], [16, 45, 7], [16, 37, 21]] : [[37, 45, 3], [45, 53, 4], [45, 37, 3], [53, 45, 4], [16, 45, 7]]);
      const h = h0 * rng.entero(1, h0 > 9 ? 3 : 8), l1 = h * COT[a][0] / COT[a][1], l2 = h * COT[b][0] / COT[b][1], d = mismo ? l1 - l2 : l1 + l2;
      const p = { H: [0, 0], A: [0, h], B: [-l1, 0], C: [mismo ? -l2 : l2, 0] };
      const cof = g => (g === 45 ? [H] : [FR(...COT[g]), ' ', H]), S = mismo ? ' − ' : ' + ';
      const [q, gq] = a === 45 ? ['C', b] : ['B', a]; // con 45° la tangente y la cotangente valen igual: se pregunta por el otro
      return { pide: `De B a C hay ${d} m. Halla la altura h del poste AH.`, clave: `${a}-${b}-${h}-${mismo}`,
        figura: { puntos: p, gira: false, dibujo: [{ seg: ['B', 'H'] }, ...(mismo ? [] : [{ seg: ['H', 'C'] }]), { seg: ['A', 'H'], largo: 'h' }, { seg: ['A', 'B'] }, { seg: ['A', 'C'] }, { recto: ['A', 'H', 'B'] }, { ang: ['A', 'B', 'H'], t: gr(a) }, { ang: ['A', 'C', 'H'], t: gr(b) }] },
        pasos: [
          { pregunta: '¿Qué lado aparece en los dos triángulos rectángulos?', opciones: [
            { texto: 'La altura AH', bien: true, dibuja: [{ seg: ['A', 'H'] }] },
            { texto: 'La visual AB', dibuja: [{ seg: ['A', 'B'] }], porque: 'AB es la hipotenusa de un solo triángulo: el del punto B.' },
            { texto: 'La distancia BC', dibuja: [{ seg: ['B', 'C'] }], porque: 'BC no es lado de ninguno de los dos: sus catetos llegan hasta H.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'H'] }, { poli: ['A', 'C', 'H'] }, { seg: ['A', 'H'] }] } },
          { pregunta: `¿Cuánto mide ${q}H, si la altura es h?`, opciones: [
            { ec: [H, ` · cot ${gq}°`], bien: true },
            { ec: [H, ` · tan ${gq}°`], porque: `La tangente tiene la altura arriba. Para que el buscado, ${q}H, quede arriba, va la cotangente.` },
            { ec: [H, ` · csc ${gq}°`], porque: `Con la cosecante sale la visual A${q}, que es la hipotenusa.` }],
          queda: { dibuja: [{ seg: [q, 'H'] }] } },
          { pregunta: `¿Cómo usas los ${d} m?`, opciones: [
            { ec: ['BH − CH = ', String(d)], bien: mismo, ...(mismo ? {} : { porque: 'Se restan cuando B y C están del mismo lado. Aquí el poste queda en medio.' }) },
            { ec: ['BH + CH = ', String(d)], bien: !mismo, ...(mismo ? { porque: 'Se suman cuando el poste queda en medio. Aquí B y C están del mismo lado.' } : {}) },
            { ec: ['BH = ', String(d)], porque: `Los ${d} m van de B a C. BH llega hasta el pie del poste.` }].map(o => { if (!o.bien) delete o.bien; return o; }) }],
        cierre: { texto: 'Las dos distancias se escriben con la misma h, y queda una sola incógnita.', ec: [...cof(a), S, ...cof(b), ` = ${d}  ⇒  `, H, ` = ${h}`] },
        comprobar: () => igual(G.dist(p.B, p.C), d) && Number.isInteger(d) && Math.abs(G.angulo(p.A, p.B, p.H) - a) < 0.5 && Math.abs(G.angulo(p.A, p.C, p.H) - b) < 0.5 };
    } };

  // ---------- 6. Prolongar hasta cerrar el triángulo ----------
  const rectos = { id: 'cuadrilatero-de-dos-rectos', nombre: 'Prolonga hasta cerrar el triángulo',
    senal: 'Un cuadrilátero tiene dos ángulos rectos opuestos y otro ángulo notable.',
    regla: ['prolongar dos lados  ⇒  dos triángulos rectángulos'],
    generar(rng) {
      const f = rng.elegir([60, 60, 53, 37]), k = rng.entero(1, 4);
      let cd, bc, ce, ab, abT;
      if (f === 60) { do { cd = rng.entero(2, 9); bc = rng.entero(2, 12); } while ((bc + 2 * cd) % 3); ce = 2 * cd; ab = (bc + ce) / Math.sqrt(3); const m = (bc + ce) / 3; abT = `${m === 1 ? '' : m}√3`; }
      else if (f === 53) { cd = 3 * k; ce = 5 * k; do bc = rng.entero(2, 12); while ((bc + ce) % 4); ab = (bc + ce) * 3 / 4; abT = String(ab); }
      else { cd = 4 * k; ce = 5 * k; do bc = rng.entero(2, 12); while ((bc + ce) % 3); ab = (bc + ce) * 4 / 3; abT = String(ab); }
      const t = REAL[f], ae = ab / Math.cos(t), p = { A: [0, 0], B: [ab * Math.cos(t), ab * Math.sin(t)], E: [ae, 0], D: [ae - cd * Math.tan(t), 0] }; p.C = [p.D[0], cd];
      const be = bc + ce, e = 90 - f;
      return { pide: 'Halla el lado x.', clave: `${f}-${cd}-${bc}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: 'x' }, { seg: ['B', 'C'], largo: String(bc) }, { seg: ['C', 'D'], largo: String(cd) }, { seg: ['D', 'A'] }, { recto: ['A', 'B', 'C'] }, { recto: ['C', 'D', 'A'] }, { ang: ['B', 'A', 'D'], t: gr(f) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Prolongar BC y AD hasta que se corten', bien: true, dibuja: [{ seg: ['C', 'E'] }, { seg: ['D', 'E'] }] },
            { texto: 'La diagonal AC', dibuja: [{ seg: ['A', 'C'] }], porque: `Deja dos triángulos rectángulos, pero parte el ángulo de ${f}° en dos que no conoces.` },
            { texto: 'La diagonal BD, que une los ángulos rectos', dibuja: [{ seg: ['B', 'D'] }], porque: 'Parte los dos ángulos rectos, que son lo que más te sirve.' }],
          queda: { dibuja: [{ seg: ['C', 'E'] }, { seg: ['D', 'E'] }] } },
          { pregunta: '¿Cuánto mide el ángulo E?', opciones: [
            { texto: `${e}°, por el triángulo ABE`, bien: true },
            { texto: `${f}°, igual que el de A`, porque: `A y E son los dos ángulos agudos de ABE: suman 90°, y no son iguales.` },
            { texto: `${180 - f}°, el suplemento del de A`, porque: `Con el ángulo recto de B, los ángulos de ABE pasarían de 180°.` }],
          queda: { dibuja: [{ ang: ['B', 'E', 'A'], t: gr(e) }] } },
          { pregunta: '¿Qué triángulo te da CE?', opciones: [
            { texto: `CDE: tiene el lado ${cd} y un ángulo conocido`, bien: true, dibuja: [{ poli: ['C', 'D', 'E'] }] },
            { texto: 'ABE: es el triángulo que tiene a x', dibuja: [{ poli: ['A', 'B', 'E'] }], porque: 'De ABE todavía no conoces ningún lado completo. Falta sumar CE a BC.' },
            { texto: 'ACE: tiene a CE como uno de sus lados', dibuja: [{ poli: ['A', 'C', 'E'] }], porque: 'ACE no tiene ángulo recto, y tampoco conoces sus otros lados.' }],
          queda: { dibuja: [{ poli: ['C', 'D', 'E'] }, { seg: ['C', 'E'], largo: String(ce) }] } }],
        cierre: { texto: `En el triángulo grande, BE mide ${bc} + ${ce} = ${be}, y x sale con el ángulo de A.`, ec: [X, ` = ${be} · cot ${f}° = ${abT}`] },
        comprobar: () => igual(G.angulo(p.A, p.B, p.C), 90) && igual(G.dist(p.B, p.C), bc) && igual(G.dist(p.C, p.E), ce) && igual(G.dist(p.A, p.B), val(abT)) && p.D[0] > 0 };
    } };

  // ---------- 7. La horizontal del que mira ----------
  const horizontal = { id: 'horizontal-del-ojo', nombre: 'La horizontal de quien mira',
    senal: 'Hay un ángulo de elevación o de depresión, y quien mira no está en el suelo.',
    regla: ['elevación y depresión: desde la horizontal'],
    generar(rng) {
      const g = rng.elegir([37, 45, 53]), sube = rng.moneda(), k = rng.entero(2, 6), [dy, dx] = { 37: [3 * k, 4 * k], 45: [3 * k, 3 * k], 53: [4 * k, 3 * k] }[g];
      const m = sube ? rng.entero(3, Math.max(4, Math.round(dy * 0.7))) : dy + rng.entero(4, 12), x = sube ? m + dy : m - dy;
      const p = { F: [0, 0], O: [0, m], B: [dx, 0], T: [dx, x], P: [dx, m] };
      const que = sube ? 'elevación' : 'depresión';
      return { pide: `Desde la ventana O se ve la punta T de un poste con ${que} de ${g}°. Halla la altura x del poste.`, clave: `${g}-${sube}-${k}-${m}`,
        figura: { puntos: p, gira: false, dibujo: [{ seg: ['F', 'O'], largo: String(m) }, { seg: ['F', 'B'], largo: String(dx) }, { seg: ['B', 'T'], largo: 'x' }, { seg: ['O', 'T'], punteado: true }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La horizontal que pasa por O', bien: true, dibuja: [{ seg: ['O', 'P'] }, ...(sube ? [] : [{ seg: ['T', 'P'], punteado: true }])] },
            { texto: 'El segmento de O al pie del poste', dibuja: [{ seg: ['O', 'B'] }], porque: `El ángulo de ${g}° no se mide desde ese segmento.` },
            { texto: 'El segmento de F a la punta del poste', dibuja: [{ seg: ['F', 'T'] }], porque: 'Quien mira está en O. El ángulo se mide en su ojo, no en el suelo.' }],
          queda: { dibuja: [{ seg: ['O', 'P'], largo: String(dx) }, { seg: ['T', 'P'] }, { recto: ['O', 'P', 'T'] }] } },
          { pregunta: `¿Dónde va el ángulo de ${g}°?`, opciones: [
            { texto: 'En O, entre la horizontal y la visual', bien: true, dibuja: [{ ang: ['P', 'O', 'T'], raya: 2 }] },
            { texto: 'En O, entre la pared y la visual', dibuja: [{ ang: ['F', 'O', 'T'], raya: 2 }], porque: `La ${que} nunca se mide desde la vertical: se mide desde la horizontal.` },
            { texto: 'En T, entre el poste y la visual', dibuja: [{ ang: ['O', 'T', 'P'], raya: 2 }], porque: 'Ese ángulo es el complemento. El dato se mide desde el ojo de quien mira.' }],
          queda: { dibuja: [{ poli: ['O', 'P', 'T'] }, { ang: ['P', 'O', 'T'], t: gr(g) }] } },
          { pregunta: '¿Qué mide el cateto PT?', opciones: [
            { texto: sube ? 'Lo que el poste sube sobre la ventana' : 'Lo que al poste le falta para llegar a la ventana', bien: true },
            { texto: 'La altura completa que tiene el poste, desde el suelo', porque: `El poste empieza en B, en el suelo. PT ${sube ? 'empieza a la altura de la ventana' : 'va de su punta a la altura de la ventana'}.` },
            { texto: 'La distancia horizontal de la ventana al poste', porque: `Esa distancia es OP, que mide ${dx}. PT es vertical.` }],
          queda: { dibuja: [{ seg: ['P', 'T'] }] } }],
        cierre: { texto: sube ? 'Al cateto se le suma la altura de la ventana.' : 'A la altura de la ventana se le resta el cateto.', ec: [`PT = ${dx} · tan ${g}° = ${dy}  ⇒  `, X, sube ? ` = ${m} + ${dy} = ${x}` : ` = ${m} − ${dy} = ${x}`] },
        comprobar: () => Math.abs(G.angulo(p.P, p.O, p.T) - g) < 0.5 && igual(G.dist(p.B, p.T), x) && x > 0 };
    } };

  return { unidad: 'trigonometria.triangulos-rectangulos', familias: [altura, visuales, afuera, doble, quince, horizontal, rectos] };
});
