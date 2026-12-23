/* «Ver el camino» de geometria.circunferencia (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, O = [0, 0];
  const X = { v: 'c-h', t: 'x' };
  const gr = n => `${n}°`;
  const TERNOS = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15], [12, 16, 20], [7, 24, 25], [20, 21, 29], [10, 24, 26], [15, 20, 25]];

  const equilatero = { id: 'equilatero-escondido', nombre: 'El equilátero escondido',
    senal: 'Una cuerda mide lo mismo que el radio.',
    regla: ['cuerda = radio  ⇒  ángulo central de 60°'],
    generar(rng) {
      const r = rng.entero(4, 12), g = rng.elegir([215, 235, 250, 265, 280, 295]);
      const p = { O, A: G.polar(O, r, 60), B: G.polar(O, r, 0), C: G.polar(O, r, g) };
      return { pide: `La circunferencia de centro O tiene radio ${r}. Halla el ángulo x.`, clave: `${r}-${g}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', r] }, { seg: ['A', 'B'], largo: String(r) }, { seg: ['C', 'A'] }, { seg: ['C', 'B'] }, { ang: ['A', 'C', 'B'], t: 'x' }, { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Los radios OA y OB', bien: true, dibuja: [{ seg: ['O', 'A'] }, { seg: ['O', 'B'] }] },
            { texto: 'El radio OC', dibuja: [{ seg: ['O', 'C'] }], porque: 'OC no toca la cuerda AB, y la cuerda es el único dato que tienes.' },
            { texto: 'Los segmentos OC y OA', dibuja: [{ seg: ['O', 'C'] }, { seg: ['O', 'A'] }], porque: 'Sale un isósceles, pero no conoces ninguno de sus ángulos. El dato está en la cuerda AB.' }],
          queda: { dibuja: [{ seg: ['O', 'A'], largo: String(r) }, { seg: ['O', 'B'], largo: String(r) }] } },
          { pregunta: '¿Qué triángulo es OAB?', opciones: [
            { texto: 'Equilátero: sus tres lados miden igual', bien: true },
            { texto: 'Rectángulo, con el ángulo recto en O', porque: `Con el ángulo recto en O, la cuerda mediría más que el radio. Aquí los dos miden ${r}.` },
            { texto: 'Isósceles: solo OA y OB miden igual', porque: 'Tiene dos radios iguales, pero mira también la cuerda: mide lo mismo que ellos.' }],
          queda: { dibuja: [{ poli: ['O', 'A', 'B'] }, { ang: ['A', 'O', 'B'], t: '60°' }] } },
          { pregunta: '¿Cómo pasas del centro O al punto C?', opciones: [
            { texto: 'El inscrito es la mitad del central', bien: true },
            { texto: 'El inscrito es igual al central', porque: 'Serían iguales si C estuviera en el centro. Desde la circunferencia, el mismo arco se ve con la mitad.' },
            { texto: 'El inscrito y el central suman 180°', porque: 'Eso pasa con los ángulos opuestos de un cuadrilátero inscrito. O no está en la circunferencia.' }] }],
        cierre: { texto: 'El central mide 60°, así que el inscrito mide 30°.', ec: [X, ' = ', { frac: ['60°', '2'] }, ' = 30°'] },
        comprobar: () => Math.abs(G.angulo(p.A, p.C, p.B) - 30) < 1e-6 && Math.abs(G.dist(p.A, p.B) - r) < 1e-9 };
    } };

  const radioTangente = { id: 'radio-al-contacto', nombre: 'El radio al punto de contacto',
    senal: 'Una recta es tangente y el problema habla del centro.',
    regla: ['radio al contacto ⊥ tangente'],
    generar(rng) {
      const [a, b, c] = rng.elegir(TERNOS), [r, t] = rng.moneda() ? [a, b] : [b, a], pideRadio = rng.moneda();
      const p = { O, T: [0, r], P: [t, r] }, U = G.giro([0, r], O, 150); p.A = U;
      return { pide: `PT es tangente a la circunferencia de centro O. Halla ${pideRadio ? 'el radio x' : 'la distancia x'}.`, clave: `${r}-${t}-${pideRadio}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', r] }, { seg: ['P', 'T'], largo: String(t) }, { seg: ['O', 'P'], largo: pideRadio ? String(c) : 'x' }, ...(pideRadio ? [{ seg: ['O', 'A'], largo: 'x' }] : [{ seg: ['O', 'A'], largo: String(r) }])] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El radio OT', bien: true, dibuja: [{ seg: ['O', 'T'] }] },
            { texto: 'La cuerda AT', dibuja: [{ seg: ['A', 'T'] }], porque: 'AT no pasa por el centro. No sabes cuánto mide ni qué ángulo forma con PT.' },
            { texto: 'El segmento AP', dibuja: [{ seg: ['A', 'P'] }], porque: 'AP forma triángulos sin un ángulo conocido. Falta usar que PT es tangente.' }],
          queda: { dibuja: [{ seg: ['O', 'T'], largo: pideRadio ? 'x' : String(r) }] } },
          { pregunta: '¿Dónde está el ángulo recto?', opciones: [
            { texto: 'En T, donde el radio llega a la tangente', bien: true },
            { texto: 'En O, entre el radio y OP', porque: 'El ángulo en O cambia si P se aleja. El de T es recto en cualquier tangente.' },
            { texto: 'En P, donde la tangente se junta con OP', porque: 'El ángulo en P se achica cuando P se aleja. El de T es recto en cualquier tangente.' }],
          queda: { dibuja: [{ poli: ['O', 'T', 'P'] }, { recto: ['O', 'T', 'P'] }] } },
          { pregunta: '¿Qué usas en el triángulo OTP?', opciones: [
            { texto: 'Pitágoras, con OP de hipotenusa', bien: true },
            { texto: 'Pitágoras, con PT de hipotenusa', porque: 'La hipotenusa va frente al ángulo recto. Frente a T está OP.' },
            { texto: 'Triángulo notable de 45°', porque: 'En ese triángulo los catetos miden igual, y aquí nada dice que OT y PT sean iguales.' }] }],
        cierre: { texto: pideRadio ? 'El cateto que falta es el radio.' : 'La hipotenusa es la distancia del centro a P.',
          ec: pideRadio ? [X, ' = ', { raiz: [{ sup: [String(c), '2'] }, ' − ', { sup: [String(t), '2'] }] }, ` = ${r}`] : [X, ' = ', { raiz: [{ sup: [String(r), '2'] }, ' + ', { sup: [String(t), '2'] }] }, ` = ${c}`] },
        comprobar: () => Math.abs(G.dist(p.O, p.P) - c) < 1e-9 && r * r + t * t === c * c };
    } };

  const cuerda = { id: 'cuerda-y-centro', nombre: 'La perpendicular a la cuerda',
    senal: 'Dan una cuerda y su distancia al centro, o el radio.',
    regla: ['radio ⊥ cuerda  ⇒  la parte en dos mitades'],
    generar(rng) {
      const [a, b, r] = rng.elegir(TERNOS), [d, m] = rng.moneda() ? [a, b] : [b, a];
      const p = { O, A: [-m, -d], B: [m, -d], M: [0, -d], N: [0, r] };
      return { pide: `La cuerda AB mide ${2 * m} y está a ${d} del centro O. Halla el radio.`, clave: `${d}-${m}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', r] }, { seg: ['A', 'B'] }, { punto: 'O' }, { punto: 'N' }] },
        pasos: [
          { pregunta: '¿Qué dos trazos te dan un triángulo con el radio?', opciones: [
            { texto: 'La perpendicular OM y el radio OB', bien: true, dibuja: [{ seg: ['O', 'M'] }, { recto: ['O', 'M', 'B'] }, { seg: ['O', 'B'] }] },
            { texto: 'Los radios OA y OB', dibuja: [{ seg: ['O', 'A'] }, { seg: ['O', 'B'] }], porque: 'El triángulo OAB tiene el radio, pero todavía no aparece la distancia al centro.' },
            { texto: 'Las cuerdas NA y NB, desde lo alto', dibuja: [{ seg: ['N', 'A'] }, { seg: ['N', 'B'] }], porque: 'Esas cuerdas no miden el radio, y no sabes cuánto miden.' }],
          queda: { dibuja: [{ seg: ['O', 'M'], largo: String(d) }, { recto: ['O', 'M', 'B'] }, { seg: ['O', 'B'], largo: 'r' }] } },
          { pregunta: '¿Cuánto mide MB?', opciones: [
            { texto: `${m}, media cuerda`, bien: true },
            { texto: `${2 * m}, toda la cuerda`, porque: 'M queda en el medio de la cuerda: MB es solo una de las dos mitades.' },
            { texto: `${d}, igual que OM`, porque: 'OM es la distancia al centro. Nada dice que sea igual a la mitad de la cuerda.' }],
          queda: { dibuja: [{ poli: ['O', 'M', 'B'] }, { seg: ['M', 'B'], largo: String(m) }] } }],
        cierre: { texto: 'El radio es la hipotenusa del triángulo OMB.', ec: ['r = ', { raiz: [{ sup: [String(d), '2'] }, ' + ', { sup: [String(m), '2'] }] }, ` = ${r}`] },
        comprobar: () => Math.abs(G.dist(p.O, p.B) - r) < 1e-9 && G.dist(p.A, p.B) === 2 * m };
    } };

  const diametro = { id: 'diametro-recto', nombre: 'El ángulo recto del diámetro',
    senal: 'Un lado pasa por el centro: es un diámetro.',
    regla: ['inscrito que abarca un diámetro = 90°'],
    generar(rng) {
      let b; do b = rng.entero(24, 66); while (b === 45); // con 45°, el doble del ángulo en D también daría 90°
      const r = 10, x = 90 - b, d = 180 + rng.entero(40, 140);
      // A y B son los extremos del diámetro; C arriba con ángulo ABC = b; D abajo. ADC abarca el arco AC, igual que ABC.
      const p = { O, A: [-r, 0], B: [r, 0], C: G.polar(O, r, 180 - 2 * b), D: G.polar(O, r, d) };
      return { pide: `AB es un diámetro. Halla el ángulo x.`, clave: `${b}-${d}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', r] }, { seg: ['A', 'B'] }, { seg: ['A', 'C'] }, { seg: ['A', 'D'] }, { seg: ['D', 'C'] }, { ang: ['A', 'D', 'C'], t: gr(b) }, { ang: ['C', 'A', 'B'], t: 'x' }, { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La cuerda BC', bien: true, dibuja: [{ seg: ['B', 'C'] }] },
            { texto: 'La cuerda BD', dibuja: [{ seg: ['B', 'D'] }], porque: 'BD da un ángulo recto en D, pero x está en el triángulo que tiene a C.' },
            { texto: 'El radio OD', dibuja: [{ seg: ['O', 'D'] }], porque: 'OD no forma parte de ningún triángulo con el ángulo x.' }],
          queda: { dibuja: [{ seg: ['B', 'C'] }] } },
          { pregunta: '¿Cuánto mide el ángulo ACB?', opciones: [
            { texto: '90°, porque abarca media circunferencia', bien: true },
            { texto: `${2 * b}°, el doble del ángulo en D`, porque: 'El doble corresponde al ángulo con vértice en O. C está en la circunferencia.' },
            { texto: `${b}°, igual que el ángulo en D`, porque: 'Los ángulos en C y en D miran arcos distintos: C mira todo el diámetro AB.' }],
          queda: { dibuja: [{ poli: ['A', 'C', 'B'] }, { recto: ['A', 'C', 'B'] }] } },
          { pregunta: '¿Qué ángulo mide lo mismo que el de D?', opciones: [
            { texto: 'El de B, porque los dos abarcan el arco AC', bien: true },
            { texto: 'El de A, porque los dos tocan la cuerda AD', porque: 'Tocar la misma cuerda no basta: tienen que abarcar el mismo arco.' },
            { texto: 'El de C, porque está frente a D', porque: 'El ángulo en C abarca el arco AB, que es media circunferencia.' }],
          queda: { dibuja: [{ ang: ['A', 'B', 'C'], t: gr(b) }] } }],
        cierre: { texto: 'En el triángulo rectángulo ACB, los dos ángulos agudos suman 90°.', ec: [X, ` = 90° − ${b}° = ${x}°`] },
        comprobar: () => Math.abs(G.angulo(p.C, p.A, p.B) - x) < 1e-6 && Math.abs(G.angulo(p.A, p.D, p.C) - b) < 1e-6 };
    } };

  const dosTangentes = { id: 'dos-tangentes', nombre: 'Dos tangentes y el centro',
    senal: 'Desde un punto de afuera salen dos tangentes y piden un ángulo.',
    regla: ['ángulo en P + ángulo central = 180°'],
    generar(rng) {
      let q; do q = 2 * rng.entero(20, 48); while (q === 60 || q === 90); // con 90° o 60°, «igual» o «el doble» darían el central
      const r = 5, c = 180 - q, x = c / 2, g = 180 + rng.entero(-25, 25), L = r / Math.sin(q * Math.PI / 360);
      const p = { O, P: [L, 0], A: G.polar(O, r, c / 2), B: G.polar(O, r, -c / 2), C: G.polar(O, r, g) };
      return { pide: 'PA y PB son tangentes a la circunferencia de centro O. Halla el ángulo x.', clave: `${q}-${g}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', r] }, { seg: ['P', 'A'] }, { seg: ['P', 'B'] }, { seg: ['C', 'A'] }, { seg: ['C', 'B'] }, { ang: ['A', 'P', 'B'], t: gr(q) }, { ang: ['A', 'C', 'B'], t: 'x' }, { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Los radios OA y OB', bien: true, dibuja: [{ seg: ['O', 'A'] }, { seg: ['O', 'B'] }] },
            { texto: 'El segmento CP', dibuja: [{ seg: ['C', 'P'] }], porque: 'CP parte los dos ángulos en pedazos que no conoces. Falta usar las tangentes.' },
            { texto: 'El radio OC', dibuja: [{ seg: ['O', 'C'] }], porque: 'C no es punto de contacto: ahí el radio no forma ángulo recto con nada.' }],
          queda: { dibuja: [{ seg: ['O', 'A'] }, { seg: ['O', 'B'] }] } },
          { pregunta: '¿Qué sabes del cuadrilátero PAOB?', opciones: [
            { texto: 'Tiene un ángulo recto en A y otro en B', bien: true },
            { texto: 'Es un rombo: sus cuatro lados miden igual', porque: 'PA = PB y OA = OB, pero una tangente no tiene por qué medir lo mismo que un radio.' },
            { texto: 'Sus cuatro vértices están en esta circunferencia', porque: 'O es el centro y P está afuera: solo A y B están en la circunferencia dibujada.' }],
          queda: { dibuja: [{ poli: ['P', 'A', 'O', 'B'] }, { recto: ['P', 'A', 'O'] }, { recto: ['P', 'B', 'O'] }] } },
          { pregunta: '¿Cuánto mide el ángulo central AOB?', opciones: [
            { texto: `${c}°: entre los dos suman 180°`, bien: true },
            { texto: `${q}°, igual que el de P`, porque: 'Los cuatro ángulos suman 360°. Sin los dos rectos quedan 180° para P y O juntos.' },
            { texto: `${2 * q}°, el doble que el ángulo de P`, porque: 'El doble vale cuando el vértice está en la circunferencia. P está afuera.' }],
          queda: { dibuja: [{ ang: ['A', 'O', 'B'], t: gr(c) }] } }],
        cierre: { texto: 'El ángulo inscrito en C es la mitad del central.', ec: [X, ' = ', { frac: [`${c}°`, '2'] }, ` = ${x}°`] },
        comprobar: () => Math.abs(G.angulo(p.A, p.C, p.B) - x) < 1e-6 && Math.abs(G.angulo(p.O, p.A, p.P) - 90) < 1e-6 };
    } };

  // Cuadrilátero circunscrito con tangentes enteras t desde cada vértice: el radio sale de que los ángulos centrales suman 360°.
  function circunscrito(t) {
    let a = 0.1, b = 100; const vuelta = r => t.reduce((s, x) => s + 2 * Math.atan(x / r), 0);
    for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (vuelta(m) > 2 * Math.PI) a = m; else b = m; }
    const r = (a + b) / 2, v = []; let g = 0;
    for (const x of t) { const m = Math.atan(x / r); g += m; v.push([Math.hypot(r, x) * Math.cos(g), Math.hypot(r, x) * Math.sin(g)]); g += m; }
    return { r, v };
  }
  const pitot = { id: 'pitot', nombre: 'Pitot: los lados abrazan la circunferencia',
    senal: 'Los cuatro lados de un cuadrilátero son tangentes a una circunferencia.',
    regla: ['AB + CD = BC + DA'],
    generar(rng) {
      let t; do t = [0, 0, 0, 0].map(() => rng.entero(2, 9)); while (Math.max(...t) > 3 * Math.min(...t));
      const { r, v } = circunscrito(t), p = { O, A: v[0], B: v[1], C: v[2], D: v[3] }, lado = (i, j) => t[i] + t[j];
      const [ab, bc, cd, da] = [lado(0, 1), lado(1, 2), lado(2, 3), lado(3, 0)];
      return { pide: 'Los lados de ABCD son tangentes a la circunferencia. Halla el lado x.', clave: t.join('-'),
        figura: { puntos: p, dibujo: [{ circ: ['O', r] }, { seg: ['A', 'B'], largo: String(ab) }, { seg: ['B', 'C'], largo: String(bc) }, { seg: ['C', 'D'], largo: String(cd) }, { seg: ['D', 'A'], largo: 'x' }] },
        pasos: [
          { pregunta: '¿Qué teorema reconoces en la figura?', opciones: [
            { texto: 'Pitot', bien: true },
            { texto: 'El del cuadrilátero inscrito', porque: 'Ese pide los cuatro vértices en la circunferencia. Aquí la tocan los lados.' },
            { texto: 'Poncelet', porque: 'Poncelet es para un triángulo rectángulo con su circunferencia inscrita. Aquí hay cuatro lados.' }] },
          { pregunta: '¿Qué lados comparas?', opciones: [
            { texto: 'Las dos sumas de lados opuestos', bien: true, dibuja: [{ seg: ['A', 'B'] }, { seg: ['C', 'D'] }] },
            { texto: 'Las dos sumas de lados vecinos', dibuja: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }], porque: 'Desde cada vértice salen dos tangentes iguales, una a cada lado vecino. Se compensan entre lados opuestos.' },
            { texto: 'Los productos de lados opuestos', dibuja: [{ seg: ['B', 'C'] }, { seg: ['D', 'A'] }], porque: 'Las tangentes iguales que salen de cada vértice se suman, no se multiplican. Con lados tangentes van sumas.' }],
          queda: { dibuja: [{ seg: ['A', 'B'] }, { seg: ['C', 'D'] }] } }],
        cierre: { texto: 'Las dos sumas de lados opuestos son iguales: es el teorema de Pitot.', ec: [`${ab} + ${cd} = ${bc} + `, X, '   ·   ', X, ` = ${da}`] },
        comprobar: () => ab + cd - bc === da && Math.abs(G.dist(p.D, p.A) - da) < 1e-6 && Math.abs(G.dist(O, G.pie(O, p.D, p.A)) - r) < 1e-6 };
    } };

  const inscrito = { id: 'cuadrilatero-inscrito', nombre: 'Los vértices en la circunferencia',
    senal: 'Los cuatro vértices de un cuadrilátero están en una circunferencia.',
    regla: ['ángulos opuestos: suman 180°'],
    generar(rng) {
      const g = [0, rng.entero(60, 105), 0, rng.entero(245, 290)], r = 10;
      do { g[2] = rng.entero(150, 195); g[2] += g[2] % 2; } while (g[2] === 180); // arco par: ángulos enteros; con 180° los dos ángulos medirían 90°
      const [A, B, C, D] = g.map(x => G.polar(O, r, x)), b = (360 - g[2]) / 2, d = 180 - b, E = G.suma(D, G.resta(D, C).map(z => z * 0.45)), x = b;
      const p = { O, A, B, C, D, E };
      return { pide: 'Halla el ángulo x, formado al prolongar CD hasta E.', clave: g.join('-'),
        figura: { puntos: p, dibujo: [{ circ: ['O', r] }, { seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'E'] }, { seg: ['D', 'A'] }, { ang: ['A', 'B', 'C'], t: gr(b) }, { ang: ['A', 'D', 'E'], t: 'x' }, { punto: 'D' }] },
        pasos: [
          { pregunta: '¿Qué tiene de especial ABCD?', opciones: [
            { texto: 'Sus cuatro vértices están en la circunferencia', bien: true },
            { texto: 'Sus cuatro lados son tangentes a la circunferencia', porque: 'Los lados pasan por adentro: son cuerdas. Son los vértices los que tocan la circunferencia.' },
            { texto: 'Sus lados opuestos son paralelos', porque: 'Nada en el enunciado lo dice, y en la figura los lados opuestos se inclinan distinto.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C', 'D'] }] } },
          { pregunta: '¿Qué sabes del ángulo ADC?', opciones: [
            { texto: `Suma 180° con el de ${b}°`, bien: true },
            { texto: `Mide lo mismo que el de ${b}°`, porque: 'B y D miran arcos distintos, que juntos completan la vuelta. Los dos ángulos suman 180°.' },
            { texto: `Mide el doble que el de ${b}°`, porque: 'El doble corresponde al ángulo con vértice en el centro. D está en la circunferencia.' }],
          queda: { dibuja: [{ ang: ['A', 'D', 'C'], t: gr(d) }] } }],
        cierre: { texto: `El ángulo ADC y x forman una recta, así que x vuelve a ser ${x}°.`, ec: [X, ` = 180° − ${d}° = ${x}°`] },
        comprobar: () => Math.abs(G.angulo(p.A, p.D, p.E) - x) < 1e-6 && Math.abs(G.angulo(p.A, p.B, p.C) - b) < 1e-6 };
    } };

  return { unidad: 'geometria.circunferencia', familias: [equilatero, radioTangente, pitot, cuerda, inscrito, diametro, dosTangentes] };
});
