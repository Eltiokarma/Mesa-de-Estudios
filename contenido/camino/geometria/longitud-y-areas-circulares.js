/* «Ver el camino» de geometria.longitud-y-areas-circulares (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, O = [0, 0];
  const S = { v: 'c-h', t: 'S' }, L = { v: 'c-h', t: 'L' };
  const pi = n => (n === 1 ? 'π' : `${n}π`), rz3 = n => `${n === 1 ? '' : n}√3`;
  // Una región curva es un polígono de muchos puntos: arco() los agrega a p y devuelve sus nombres, en el orden pedido.
  const arco = (p, pre, C, r, g1, g2, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const k = `${pre}${i}`; p[k] = G.polar(C, r, g1 + (g2 - g1) * i / n); return k; });
  // El relleno del enunciado es muy claro: tres capas iguales lo dejan ver.
  const sombra = l => [{ poli: l }, { poli: l }, { poli: l }];
  // Área medida en los puntos del dibujo (cordón de zapato). Los arcos van en tramos rectos: por eso la holgura.
  const area = (p, l) => Math.abs(l.reduce((s, k, i) => { const a = p[k], b = p[l[(i + 1) % l.length]]; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
  const mide = (p, l, v, holgura = 0.012) => Math.abs(area(p, l) - v) < holgura * Math.max(v, area(p, l));
  const TERNOS = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15], [12, 9, 15], [4, 3, 5], [8, 6, 10], [12, 16, 20]];

  const CORONAS = [...TERNOS, [7, 24, 25], [20, 21, 29], [21, 20, 29], [15, 20, 25], [20, 15, 25], [10, 24, 26]]; // radio menor, media cuerda, radio mayor

  const segmento = { id: 'segmento-circular', nombre: 'Entre la cuerda y el arco',
    senal: 'La región sombreada está entre una cuerda y su arco.',
    regla: ['segmento = sector − triángulo'],
    generar(rng) {
      const [th, r] = rng.elegir([[60, 6], [60, 12], [60, 18], [60, 24], [90, 2], [90, 4], [90, 6], [90, 8], [90, 10], [90, 12], [90, 14], [90, 16], [120, 6], [120, 12], [120, 18], [120, 24]]);
      const de = 90 - th / 2, p = { O, A: G.polar(O, r, de + th), B: G.polar(O, r, de), M: G.entre(G.polar(O, r, de + th), G.polar(O, r, de)), D: G.polar(O, r, de + th + 180), N: G.polar(O, r, 90) };
      const reg = arco(p, 's', O, r, de, de + th);
      const sector = th * r * r / 360, tri = th === 90 ? r * r / 2 : r * r / 4, tTri = th === 90 ? String(tri) : rz3(tri);
      const tipos = { 60: 'Equilátero', 90: 'Rectángulo, con sus dos catetos iguales', 120: 'Isósceles, con dos ángulos de 30°' };
      const porque = {
        60: 'Los tres lados serían iguales si el ángulo en O midiera 60°, y aquí mide ' + th + '°.',
        90: 'El ángulo recto en O pediría un arco de 90°, y este arco mide ' + th + '°.',
        120: `Los ángulos en A y en B se reparten 180° − ${th}°, y a cada uno le tocan ${(180 - th) / 2}°.` };
      return { pide: `La circunferencia de centro O tiene radio ${r} y el arco AB mide ${th}°. Halla el área sombreada.`, clave: `${th}-${r}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', r] }, ...sombra(reg), { seg: ['A', 'B'] }, { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Los radios OA y OB', bien: true, dibuja: [{ seg: ['O', 'A'] }, { seg: ['O', 'B'] }] },
            { texto: 'El radio perpendicular a la cuerda', dibuja: [{ seg: ['O', 'N'] }], porque: 'Parte la región en dos mitades iguales, y ninguna de las dos es una figura conocida.' },
            { texto: 'El diámetro que sale de A', dibuja: [{ seg: ['A', 'D'] }], porque: 'Ese diámetro solo llega a A. Falta un trazo que llegue a B, el otro extremo de la cuerda.' }],
          queda: { dibuja: [{ seg: ['O', 'A'] }, { seg: ['O', 'B'] }, { ang: ['A', 'O', 'B'], t: `${th}°` }] } },
          { pregunta: '¿Con qué piezas sale la región?', opciones: [
            { texto: 'El sector OAB menos el triángulo OAB', bien: true },
            { texto: 'El sector OAB más el triángulo OAB', porque: 'El triángulo ya está dentro del sector. La región es lo que sobra de él.' },
            { texto: 'El círculo menos el triángulo OAB', porque: 'Así quedaría también todo el resto del círculo, no solo lo que hay entre la cuerda y su arco.' }],
          queda: { dibuja: [{ poli: ['O', 'A', 'B'] }] } },
          { pregunta: '¿Qué triángulo es OAB?', opciones: [60, 90, 120].map(t => (t === th ? { texto: tipos[t], bien: true } : { texto: tipos[t], porque: porque[t] })) }],
        cierre: { texto: `El sector es ${{ 60: 'un sexto', 90: 'un cuarto', 120: 'un tercio' }[th]} del círculo: ${pi(sector)}. El triángulo mide ${tTri}.`, ec: [S, ` = ${pi(sector)} − ${tTri}`] },
        comprobar: () => mide(p, reg, Math.PI * sector - (th === 90 ? tri : tri * Math.sqrt(3))) };
    } };

  const corona = { id: 'corona-sin-radios', nombre: 'La corona sin conocer los radios',
    senal: 'Una cuerda del círculo grande es tangente al círculo chico.',
    regla: ['S = π · ', { sup: ['(media cuerda)', '2'] }],
    generar(rng) {
      const [r, m, R] = rng.elegir(CORONAS), p = { O, A: [-m, r], B: [m, r], T: [0, r], C: [0, -R], D: [R, 0], E: [-R, 0], X: G.polar(O, r, 200) };
      const fuera = arco(p, 'f', O, R, 0, 360, 60), dentro = arco(p, 'd', O, r, 360, 0, 60), reg = [...fuera, ...dentro];
      return { pide: `Las circunferencias tienen el mismo centro O. AB mide ${2 * m} y es tangente a la menor. Halla el área de la corona.`, clave: `${r}-${m}`,
        figura: { puntos: p, dibujo: [...sombra(reg), { circ: ['O', R] }, { circ: ['O', r] }, { seg: ['A', 'B'] }, { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Qué trazas para que aparezcan los dos radios?', opciones: [
            { texto: 'OT, al punto de contacto, y OB', bien: true, dibuja: [{ seg: ['O', 'T'] }, { seg: ['O', 'B'] }] },
            { texto: 'OA y OB, a los extremos de la cuerda', dibuja: [{ seg: ['O', 'A'] }, { seg: ['O', 'B'] }], porque: 'Los dos son radios de la circunferencia mayor. Falta un trazo que use el radio de la menor.' },
            { texto: 'El diámetro paralelo a la cuerda', dibuja: [{ seg: ['E', 'D'] }], porque: 'Ese diámetro no toca la cuerda, y la cuerda es el único dato que tienes.' }],
          queda: { dibuja: [{ seg: ['O', 'T'], largo: 'r' }, { seg: ['O', 'B'], largo: 'R' }] } },
          { pregunta: '¿Dónde está el ángulo recto?', opciones: [
            { texto: 'En T: el radio al contacto es perpendicular a la tangente', bien: true },
            { texto: 'En O, porque los dos radios salen del centro del círculo', porque: 'Dos radios pueden formar cualquier ángulo en O. El de T es recto por ser punto de contacto.' },
            { texto: 'En B, donde la cuerda corta a la circunferencia mayor', porque: 'La cuerda corta a la mayor, no es su tangente: con OB no forma ángulo recto.' }],
          queda: { dibuja: [{ poli: ['O', 'T', 'B'] }, { recto: ['O', 'T', 'B'] }, { seg: ['T', 'B'], largo: String(m) }] } },
          { pregunta: '¿Qué te da Pitágoras en el triángulo OTB?', opciones: [
            { texto: 'R² − r², justo lo que pide la corona', bien: true },
            { texto: 'R² + r², la suma de las áreas de los dos círculos', porque: 'R es la hipotenusa: el cateto TB sale de una resta, no de una suma.' },
            { texto: 'R − r, el ancho de la corona, y después lo elevas', porque: 'Primero se eleva cada radio y después se resta. (R − r)² no es R² − r².' }] }],
        cierre: { texto: `En el triángulo, R² − r² = ${m}². No hizo falta conocer ningún radio.`, ec: [S, ' = π(R² − r²) = π · ', { sup: [String(m), '2'] }, ` = ${pi(m * m)}`] },
        comprobar: () => mide(p, reg, Math.PI * m * m) && Math.abs(G.dist(O, p.B) - R) < 1e-9 };
    } };

  const hueco = { id: 'unir-los-centros', nombre: 'Unir los centros',
    senal: 'Hay círculos iguales que se tocan y piden el hueco que dejan.',
    regla: ['hueco = polígono de los centros − sectores'],
    generar(rng) {
      const n = rng.elegir([3, 4]), r = n === 3 ? rng.elegir([2, 4, 6, 8, 10, 12]) : rng.elegir([2, 3, 4, 5, 6, 8, 10]), l = 2 * r, p = {};
      const cs = n === 3 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];
      const pos = n === 3 ? [[0, 0], [l, 0], [r, r * Math.sqrt(3)]] : [[0, 0], [l, 0], [l, l], [0, l]];
      cs.forEach((c, i) => { p[c] = pos[i]; });
      const lados = cs.map((c, i) => [c, cs[(i + 1) % n]]), abre = 180 - 360 / n;
      const contactos = lados.map(([a, b], i) => { p[`t${i}`] = G.entre(p[a], p[b]); return `t${i}`; });
      const reg = cs.flatMap((c, i) => { const base = 360 / n * i; return arco(p, `z${i}_`, p[c], r, base + abre, base); });
      p.u = [-r, r * -1]; p.v = [l + r, -r];
      const reclo = n === 3 ? `${rz3(r * r)}` : String(l * l), quita = n === 3 ? r * r / 2 : r * r;
      return { pide: `Los ${n === 3 ? 'tres' : 'cuatro'} círculos de centros ${n === 3 ? 'A, B y C' : 'A, B, C y D'} tienen radio ${r} y se tocan. Halla el área sombreada.`, clave: `${n}-${r}`,
        figura: { puntos: p, dibujo: [...cs.map(c => ({ circ: [c, r] })), ...sombra(reg), ...cs.map(c => ({ punto: c }))] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Los segmentos que unen los centros', bien: true, dibuja: lados.map(s => ({ seg: s })) },
            { texto: 'Los segmentos que unen los puntos de contacto', dibuja: contactos.map((c, i) => ({ seg: [c, contactos[(i + 1) % n]], sinPuntos: true })), porque: 'Sus lados cortan los círculos sin pasar por los centros, así que adentro no quedan sectores.' },
            { texto: 'Una recta tangente a dos círculos', dibuja: [{ seg: ['u', 'v'], sinPuntos: true }], porque: 'La tangente queda por fuera y no toca ningún borde del hueco.' }],
          queda: { dibuja: lados.map(s => ({ seg: s })) } },
          { pregunta: '¿Cuánto mide cada lado de esa figura?', opciones: [
            { texto: `${l}: el lado son dos radios seguidos`, bien: true },
            { texto: `${r}: el lado va del centro al borde del círculo`, porque: 'Al borde llega la primera mitad. Desde el punto de contacto falta el radio del otro círculo.' },
            { texto: `${2 * l}: el lado son los diámetros de los dos círculos`, porque: 'El lado empieza en un centro y termina en el otro: toma un radio de cada círculo.' }],
          queda: { dibuja: [{ poli: cs }, { seg: lados[0], largo: String(l) }] } },
          { pregunta: `¿Qué le quitas ${n === 3 ? 'al triángulo equilátero' : 'al cuadrado'}?`, opciones: n === 3 ? [
            { texto: 'Tres sectores de 60°', bien: true },
            { texto: 'Tres sectores de 120°', porque: 'Los ángulos de un triángulo equilátero miden 60°, y cada sector tiene su vértice en uno de ellos.' },
            { texto: 'Los tres círculos enteros', porque: 'La mayor parte de cada círculo queda fuera del triángulo. Adentro solo hay un sector de cada uno.' }] : [
            { texto: 'Cuatro cuartos de círculo', bien: true },
            { texto: 'Cuatro semicírculos', porque: 'El ángulo de un cuadrado mide 90°, así que cada esquina toma un cuarto de su círculo.' },
            { texto: 'Los cuatro círculos enteros', porque: 'La mayor parte de cada círculo queda fuera del cuadrado. Adentro solo hay un cuarto de cada uno.' }] }],
        cierre: { texto: n === 3 ? `El triángulo mide ${reclo}. Los tres sectores juntos hacen medio círculo: ${pi(quita)}.` : `El cuadrado mide ${reclo}. Los cuatro cuartos juntos hacen un círculo: ${pi(quita)}.`, ec: [S, ` = ${reclo} − ${pi(quita)}`] },
        comprobar: () => mide(p, reg, (n === 3 ? r * r * Math.sqrt(3) : l * l) - Math.PI * quita, 0.03) };
    } };

  const trasladar = { id: 'mover-un-trozo', nombre: 'Mover un trozo',
    senal: 'A la región le sobra un trozo por un lado y le falta uno igual por otro.',
    regla: ['área antes de mover = área después de mover'],
    generar(rng) {
      const forma = rng.elegir(['ese', 'hoja', 'pasa']), a = 2 * rng.entero(1, 6);
      if (forma === 'ese') {
        // Semicírculo grande de diámetro AB; sobre AO falta un semicírculo y bajo OB sobra otro igual.
        const R = a, r = R / 2, p = { O, A: [-R, 0], B: [R, 0], N: [0, R], C: [-r, 0], D: [r, 0] };
        const grande = arco(p, 'g', O, R, 0, 180), hoyo = arco(p, 'h', p.C, r, 180, 0), bulto = arco(p, 'b', p.D, r, 180, 360), reg = [...grande, ...hoyo, ...bulto];
        return { pide: `AB mide ${2 * R}, O es su punto medio y los tres arcos son semicircunferencias. Halla el área sombreada.`, clave: `ese-${a}`,
          figura: { puntos: p, dibujo: [...sombra(reg), { arco: ['O', 'B', 'A'] }, { arco: ['C', 'O', 'A'] }, { arco: ['D', 'O', 'B'] }, { seg: ['A', 'B'], punteado: true }, { punto: 'O' }] },
          pasos: [
            { pregunta: '¿Qué haces con la región?', opciones: [
              { texto: 'Llevas el semicírculo que sobresale al hueco', bien: true, dibuja: [{ poli: bulto }, { arco: ['D', 'O', 'B'] }] },
              { texto: 'La cortas por el radio perpendicular a AB', dibuja: [{ seg: ['O', 'N'] }], porque: 'Quedan dos trozos con bordes curvos hacia adentro y hacia afuera. Ninguno es una figura conocida.' },
              { texto: 'Sumas los tres semicírculos', dibuja: [{ poli: grande }, { poli: bulto }], porque: 'Uno de los semicírculos chicos es un hueco: esa parte no está sombreada.' }],
            queda: { dibuja: [{ poli: hoyo }, { seg: ['A', 'B'] }] } },
            { pregunta: '¿Por qué calza justo en el hueco?', opciones: [
              { texto: 'Los dos semicírculos chicos tienen el mismo diámetro', bien: true },
              { texto: 'Los dos semicírculos chicos se tocan en el punto O', porque: 'Tocarse no los hace iguales. Lo que importa es que AO y OB miden lo mismo.' },
              { texto: 'Los dos suman el área del semicírculo grande', porque: 'Juntos hacen la mitad del grande. Para que calcen, tienen que ser iguales entre ellos.' }] },
            { pregunta: '¿Qué figura queda al mover el trozo?', opciones: [
              { texto: 'El semicírculo de diámetro AB', bien: true },
              { texto: 'El círculo de diámetro AB', porque: 'Debajo de AB ya no queda nada: solo se llenó la mitad de arriba.' },
              { texto: 'Un semicírculo de diámetro AO', porque: 'Ese es el tamaño del trozo que moviste, no el de toda la región.' }],
            queda: { dibuja: [{ poli: grande }] } }],
          cierre: { texto: `Es medio círculo de radio ${R}.`, ec: [S, ' = ', { frac: [`π · ${R}²`, '2'] }, ` = ${pi(R * R / 2)}`] },
          comprobar: () => mide(p, reg, Math.PI * R * R / 2) };
      }
      if (forma === 'hoja') {
        // Cuadrado con dos semicírculos sobre AB y AD: sombra fuera de los dos y en la hoja común.
        const l = 2 * a, p = { A: [0, 0], B: [l, 0], C: [l, l], D: [0, l], M: [a, a], E: [a, 0], F: [0, a] };
        const am1 = arco(p, 'm', p.E, a, 180, 90), am2 = arco(p, 'n', p.F, a, 0, -90), mb = arco(p, 'q', p.E, a, 90, 0), md = arco(p, 'w', p.F, a, 0, 90);
        const hoja = [...am1, ...am2], resto = [...mb, 'C', ...md.slice().reverse()];
        return { pide: `ABCD es un cuadrado de lado ${l}. Los arcos son semicircunferencias de diámetros AB y AD. Halla el área sombreada.`, clave: `hoja-${a}`,
          figura: { puntos: p, dibujo: [...sombra(hoja), ...sombra(resto), ...[['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(seg => ({ seg })), { arco: ['E', 'B', 'A'] }, { arco: ['F', 'A', 'D'] }] },
          pasos: [
            { pregunta: '¿Qué trazas para poder mover la hoja?', opciones: [
              { texto: 'La diagonal BD y el segmento AM', bien: true, dibuja: [{ seg: ['B', 'D'] }, { seg: ['A', 'M'] }] },
              { texto: 'La diagonal AC del cuadrado', dibuja: [{ seg: ['A', 'C'] }], porque: 'Parte la hoja en dos, pero no muestra a dónde llevar las mitades. Falta la otra diagonal.' },
              { texto: 'Los segmentos EM y FM, desde los centros', dibuja: [{ seg: ['E', 'M'] }, { seg: ['F', 'M'] }], porque: 'Forman un cuadrado chico que corta la hoja en trozos que no calzan en ningún hueco.' }],
            queda: { dibuja: [{ seg: ['B', 'D'] }, { seg: ['A', 'M'] }] } },
            { pregunta: '¿A dónde van las dos mitades de la hoja?', opciones: [
              { texto: 'A los huecos que hay junto a MB y MD', bien: true, dibuja: [{ poli: mb }, { poli: md }] },
              { texto: 'A la zona blanca que hay junto a la esquina B', dibuja: [{ poli: [...mb, 'B', 'E', ...['A']] }], porque: 'Esa zona es mucho más grande que media hoja y tiene un borde recto en AB.' },
              { texto: 'A la zona blanca que hay junto a la esquina D', dibuja: [{ poli: [...md, 'A'] }], porque: 'Esa zona es mucho más grande que media hoja y tiene un borde recto en AD.' }],
            queda: { dibuja: [{ poli: mb }, { poli: md }] } },
            { pregunta: '¿Qué figura queda al mover las mitades?', opciones: [
              { texto: 'El triángulo BCD, medio cuadrado', bien: true },
              { texto: 'Un cuarto de círculo de centro C', porque: 'Al llenar los huecos, los bordes curvos desaparecen: queda el lado recto BD.' },
              { texto: 'El cuadrado ABCD entero', porque: 'Las zonas blancas junto a AB y AD siguen sin sombra.' }],
            queda: { dibuja: [{ poli: ['B', 'C', 'D'] }] } }],
          cierre: { texto: 'La región mide lo mismo que medio cuadrado, y π no aparece.', ec: [S, ' = ', { frac: [`${l}²`, '2'] }, ` = ${l * l / 2}`] },
          comprobar: () => mide(p, hoja, Math.PI * a * a / 2 - a * a) && Math.abs(area(p, hoja) + area(p, resto) - l * l / 2) < 0.012 * l * l };
      }
      // Rectángulo con un semicírculo menos en un lado y uno más en el lado opuesto.
      const r = a / 2 + 1, h = 2 * r + rng.entero(0, 2) * 2, w = h + rng.entero(2, 5), p = { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h], E: [0, h / 2], F: [w, h / 2], P: [0, h / 2 - r], Q: [0, h / 2 + r], R: [w, h / 2 - r], T: [w, h / 2 + r], K: [w + r, h / 2], J: [r, h / 2] };
      const hoyo = arco(p, 'h', p.E, r, 90, -90), bulto = arco(p, 'b', p.F, r, -90, 90), reg = ['A', 'B', ...bulto, 'C', 'D', ...hoyo];
      const lleno = h === 2 * r;
      return { pide: `ABCD es un rectángulo de ${w} por ${h}, y los arcos son semicircunferencias de radio ${r}. Halla el área sombreada.`, clave: `pasa-${w}-${h}-${r}`,
        figura: { puntos: p, dibujo: [...sombra(reg), { seg: ['A', 'B'], largo: String(w) }, { seg: ['D', 'C'] }, ...(lleno ? [] : [{ seg: ['A', 'P'], sinPuntos: true }, { seg: ['Q', 'D'], sinPuntos: true }, { seg: ['B', 'R'], sinPuntos: true }, { seg: ['T', 'C'], sinPuntos: true }]), { arco: ['E', 'P', 'Q'] }, { arco: ['F', 'R', 'T'] }] },
        pasos: [
          { pregunta: '¿Qué haces con la región?', opciones: [
            { texto: 'Llevas el semicírculo que sobresale al hueco', bien: true, dibuja: [{ poli: bulto }, { seg: ['R', 'T'], sinPuntos: true }] },
            { texto: 'La cortas a lo largo, por el medio', dibuja: [{ seg: ['J', 'K'], sinPuntos: true }], porque: 'Salen dos trozos iguales, pero cada uno conserva sus dos bordes curvos.' },
            { texto: 'La cortas en dos triángulos', dibuja: [{ seg: ['A', 'C'] }], porque: 'Los dos trozos siguen teniendo un borde curvo: no son triángulos.' }],
          queda: { dibuja: [{ poli: hoyo }, { seg: ['P', 'Q'], sinPuntos: true }, { seg: ['R', 'T'], sinPuntos: true }] } },
          { pregunta: '¿Por qué calza justo en el hueco?', opciones: [
            { texto: 'Los dos semicírculos tienen el mismo radio', bien: true },
            { texto: 'Los dos semicírculos están a la misma altura', porque: 'La altura no los hace iguales: con otro radio, uno sobraría o faltaría.' },
            { texto: 'Los dos semicírculos están en lados opuestos', porque: 'Estar en lados opuestos no basta. Calzan porque miden lo mismo.' }] },
          { pregunta: '¿Qué figura queda al mover el trozo?', opciones: [
            { texto: 'El rectángulo ABCD', bien: true },
            { texto: 'El rectángulo ABCD más un círculo', porque: 'El trozo no se agrega: sale de un lado y llena el hueco del otro.' },
            { texto: 'El rectángulo ABCD menos un círculo', porque: 'El hueco se llenó con el trozo que sobresalía. No queda nada por restar.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C', 'D'] }] } }],
        cierre: { texto: 'La región mide lo mismo que el rectángulo, y π no aparece.', ec: [S, ` = ${w} · ${h} = ${w * h}`] },
        comprobar: () => mide(p, reg, w * h) };
    } };

  const sectores = { id: 'juntar-sectores', nombre: 'Juntar los sectores',
    senal: 'Hay sectores del mismo radio con centro en los vértices de un polígono.',
    regla: ['triángulo: 180° = medio círculo'],
    generar(rng) {
      const n = rng.elegir([3, 3, 4]), r = rng.elegir([2, 4, 6, 8, 10]), p = {};
      const cs = n === 3 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];
      const k = rng.entero(0, 2), pos = n === 3 ? [[[0, 0], [3.1, 0], [1.1, 2.7]], [[0, 0], [3.4, 0], [2.5, 2.3]], [[0, 0], [2.9, 0], [-0.4, 2.7]]][k] : [[[0, 0], [3.3, 0], [2.8, 2.4], [0.4, 2.7]], [[0, 0], [3, 0], [3.4, 2.3], [0.7, 2.5]], [[0, 0], [3.4, 0], [2.5, 2.3], [0.2, 2.4]]][k];
      cs.forEach((c, i) => { p[c] = G.por(pos[i], r); });
      const dir = (a, b) => Math.atan2(p[b][1] - p[a][1], p[b][0] - p[a][0]) * 180 / Math.PI;
      const sec = cs.map((c, i) => { const g1 = dir(c, cs[(i + 1) % n]), d = G.angulo(p[cs[(i + 1) % n]], p[c], p[cs[(i + n - 1) % n]]); return [c, ...arco(p, `s${i}_`, p[c], r, g1, g1 + d)]; });
      const borde = cs.map((c, i) => ({ seg: [c, cs[(i + 1) % n]] })), arcos = sec.map((s, i) => ({ arco: [cs[i], s[1], s[s.length - 1]] }));
      const total = n === 3 ? 180 : 360, mal = n === 3 ? 360 : 180, res = n === 3 ? r * r / 2 : r * r;
      const suma = { pregunta: n === 3 ? '¿Cuánto suman los ángulos de los tres sectores?' : '¿Qué trazas para saber cuánto suman los cuatro ángulos?' };
      suma.opciones = n === 3 ? [
        { texto: '180°, como en cualquier triángulo', bien: true },
        { texto: '360°, porque entre los tres dan una vuelta', porque: 'Una vuelta la suman los ángulos de un cuadrilátero. Los de un triángulo suman la mitad.' },
        { texto: 'Depende de la forma que tenga el triángulo', porque: 'Cada ángulo cambia con la forma, pero la suma de los tres no cambia.' }] : [
        { texto: 'Una diagonal: salen dos triángulos', bien: true, dibuja: [{ seg: ['A', 'C'] }] },
        { texto: 'El segmento entre los puntos medios de dos lados', dibuja: [{ seg: ['m', 'n'], sinPuntos: true }], porque: 'Salen dos cuadriláteros, y la suma de sus ángulos es justo lo que no sabes.' },
        { texto: 'La altura desde D', dibuja: [{ seg: ['D', 'h'], sinPuntos: true }, { recto: ['D', 'h', 'B'] }], porque: 'Aparece un ángulo recto, pero la figura no queda partida solo en triángulos.' }];
      p.m = G.entre(p.A, p.B); p.n = n === 4 ? G.entre(p.C, p.D) : p.m; p.h = n === 4 ? G.pie(p.D, p.A, p.B) : p.m;
      if (n === 4) suma.queda = { dibuja: [{ seg: ['A', 'C'] }] };
      return { pide: `Los ${n === 3 ? 'tres' : 'cuatro'} sectores tienen radio ${r} y centro en los vértices del ${n === 3 ? 'triángulo' : 'cuadrilátero'}. Halla el área sombreada total.`, clave: `${n}-${r}-${k}`,
        figura: { puntos: p, dibujo: [...sec.flatMap(sombra), ...borde, ...arcos] },
        pasos: [
          { pregunta: '¿Cómo miras los sectores?', opciones: [
            { texto: 'Juntos, unidos por el vértice', bien: true },
            { texto: 'Uno por uno, hallando cada ángulo', porque: 'No hay datos para hallar cada ángulo por separado, y no hace falta: se pide el total.' },
            { texto: `Como lo que le falta al ${n === 3 ? 'triángulo' : 'cuadrilátero'}`, porque: `No conoces el área del ${n === 3 ? 'triángulo' : 'cuadrilátero'} ni la de la parte blanca.` }] },
          suma,
          { pregunta: '¿Qué forman juntos los sectores?', opciones: [
            { texto: n === 3 ? 'Medio círculo' : 'Un círculo entero', bien: true },
            { texto: n === 3 ? 'Un círculo entero' : 'Medio círculo', porque: `Eso pediría ${mal}°, y los ángulos de un ${n === 3 ? 'triángulo' : 'cuadrilátero'} suman ${total}°.` },
            { texto: n === 3 ? 'Un cuarto de círculo' : 'Dos círculos enteros', porque: n === 3 ? 'Un cuarto son 90°, y los ángulos de un triángulo suman 180°.' : 'Dos círculos son 720°, y cada triángulo solo aporta 180°.' }] }],
        cierre: { texto: `Juntos cubren ${total}° de un círculo de radio ${r}.`, ec: n === 3 ? [S, ' = ', { frac: [`π · ${r}²`, '2'] }, ` = ${pi(res)}`] : [S, ` = π · ${r}² = ${pi(res)}`] },
        comprobar: () => Math.abs(sec.reduce((s, l) => s + area(p, l), 0) / (Math.PI * res) - 1) < 0.01 };
    } };

  const cinta = { id: 'cinta-tirante', nombre: 'La cinta alrededor de los círculos',
    senal: 'Una cinta tirante rodea varios círculos iguales que se tocan.',
    regla: ['L = perímetro de los centros + 2πr'],
    generar(rng) {
      const n = rng.elegir([2, 3, 4]), r = rng.entero(2, 9), l = 2 * r, p = {};
      const cs = ['A', 'B', 'C', 'D'].slice(0, n), pos = n === 2 ? [[0, 0], [l, 0]] : n === 3 ? [[0, 0], [l, 0], [r, r * Math.sqrt(3)]] : [[0, 0], [l, 0], [l, l], [0, l]];
      cs.forEach((c, i) => { p[c] = pos[i]; });
      const rectos = [], radios = [], arcos = [];
      // El lado i va del centro i al siguiente; la cinta lo copia hacia afuera, a un radio de distancia.
      cs.forEach((c, i) => { const g = 360 / n * i - 90, d = cs[(i + 1) % n], a = `p${i}`, b = `q${i}`; p[a] = G.polar(p[c], r, g); p[b] = G.polar(p[d], r, g); rectos.push([a, b]); radios.push([c, a], [d, b]); });
      cs.forEach((c, i) => arcos.push({ arco: [c, `q${(i + n - 1) % n}`, `p${i}`] }));
      const cent = (n === 2 ? [['A', 'B']] : cs.map((c, i) => [c, cs[(i + 1) % n]])), cuerdas = rectos.map((_, i) => ({ seg: [`q${(i + n - 1) % n}`, `p${i}`], sinPuntos: true }));
      const cuantos = { 2: 'dos', 3: 'tres', 4: 'cuatro' }[n];
      return { pide: `Una cinta tirante rodea ${cuantos} discos iguales de radio ${r} que se tocan. Halla su longitud L.`, clave: `${n}-${r}`,
        figura: { puntos: p, dibujo: [...cs.map(c => ({ circ: [c, r] })), ...rectos.map(seg => ({ seg, sinPuntos: true })), ...arcos, ...cs.map(c => ({ punto: c }))] },
        pasos: [
          { pregunta: '¿Qué trazas para separar lo recto de lo curvo?', opciones: [
            { texto: 'Radios a los puntos donde la cinta deja cada disco', bien: true, dibuja: radios.map(seg => ({ seg, sinPuntos: true })) },
            { texto: 'Solo los segmentos que unen los centros de los discos', dibuja: cent.map(seg => ({ seg })), porque: 'Van a servir, pero solos no dicen dónde termina un tramo recto y empieza uno curvo.' },
            { texto: 'Las cuerdas de los tramos curvos de la cinta', dibuja: cuerdas, porque: 'La cinta va por el arco, no por la cuerda: ese largo no entra en L.' }],
          queda: { dibuja: [...radios.map(seg => ({ seg, sinPuntos: true })), ...cent.map(seg => ({ seg }))] } },
          { pregunta: '¿Cuánto mide cada tramo recto?', opciones: [
            { texto: `${l}, igual que la distancia entre dos centros`, bien: true },
            { texto: `${r}, igual que el radio de cada disco`, porque: 'El tramo recto es el lado opuesto de un rectángulo, y ese lado une dos centros: son dos radios.' },
            { texto: `${2 * l}, igual que los diámetros de dos discos`, porque: 'El tramo empieza encima de un centro y termina encima del otro: toma medio disco de cada uno.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'q0', 'p0'] }] } },
          { pregunta: '¿Qué forman juntos los tramos curvos?', opciones: [
            { texto: 'Una circunferencia entera', bien: true },
            { texto: 'Media circunferencia', porque: n === 2 ? 'Cada disco aporta media circunferencia, y hay dos discos.' : `Cada tramo abarca ${360 / n}°, y son ${n}: juntos dan una vuelta entera.` },
            { texto: `Tantas circunferencias como discos: ${n}`, porque: 'La cinta solo toca una parte de cada disco. Al dar la vuelta, gira 360° en total.' }] }],
        cierre: { texto: `Son ${cuantos} tramos rectos de ${l} y una circunferencia de radio ${r}.`, ec: [L, ` = ${n} · ${l} + 2π · ${r} = ${n * l} + ${pi(2 * r)}`] },
        comprobar: () => rectos.every(([a, b]) => Math.abs(G.dist(p[a], p[b]) - l) < 1e-9) && Math.abs(cs.reduce((s, c, i) => s + (n === 2 ? 180 : G.angulo(p[`q${(i + n - 1) % n}`], p[c], p[`p${i}`])), 0) - 360) < 1e-6 };
    } };

  const hoja = { id: 'hoja-entre-arcos', nombre: 'La hoja entre dos arcos',
    senal: 'Dos arcos iguales se cruzan y encierran una hoja.',
    regla: ['hoja = 2 · (sector − triángulo)'],
    generar(rng) {
      const forma = rng.elegir(['cuartos', 'semis']), a = 2 * rng.entero(1, 6), p = {};
      let dib, puntas, lado, reg, op, centro, otra;
      if (forma === 'cuartos') {
        Object.assign(p, { A: [0, 0], B: [a, 0], C: [a, a], D: [0, a], E: [a / 2, 0], F: [a / 2, a] }); lado = a; puntas = ['B', 'D']; centro = 'A'; otra = 'C';
        reg = [...arco(p, 's', p.A, a, 0, 90), ...arco(p, 't', p.C, a, 180, 270)];
        dib = [{ arco: ['A', 'B', 'D'] }, { arco: ['C', 'D', 'B'] }];
        op = [{ texto: 'La otra diagonal, AC', dibuja: [{ seg: ['A', 'C'] }], porque: 'Parte la hoja a lo ancho, y cada mitad conserva dos bordes curvos.' },
          { texto: 'El segmento EF, por la mitad del cuadrado', dibuja: [{ seg: ['E', 'F'] }], porque: 'No pasa por las puntas de la hoja: los trozos conservan dos bordes curvos.' }];
      } else {
        lado = 2 * a; Object.assign(p, { A: [0, 0], B: [lado, 0], C: [lado, lado], D: [0, lado], M: [a, a], E: [a, 0], F: [0, a] }); puntas = ['A', 'M']; centro = 'E'; otra = 'F';
        reg = [...arco(p, 's', p.E, a, 180, 90), ...arco(p, 't', p.F, a, 0, -90)];
        dib = [{ arco: ['E', 'B', 'A'] }, { arco: ['F', 'A', 'D'] }];
        op = [{ texto: 'El segmento EF, entre los centros', dibuja: [{ seg: ['E', 'F'] }], porque: 'Parte la hoja a lo ancho, y cada mitad conserva dos bordes curvos.' },
          { texto: 'El segmento BD, la diagonal', dibuja: [{ seg: ['B', 'D'] }], porque: 'Solo toca la hoja en una punta: no la separa en piezas conocidas.' }];
      }
      const [u, v] = puntas, mitad = a * a / 2;
      return { pide: forma === 'cuartos' ? `ABCD es un cuadrado de lado ${a}. Los arcos tienen centros A y C. Halla el área de la hoja.` : `ABCD es un cuadrado de lado ${lado}. Los arcos son semicircunferencias de centros E y F. Halla el área sombreada.`, clave: `${forma}-${a}`,
        figura: { puntos: p, dibujo: [...sombra(reg), ...[['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(seg => ({ seg })), ...dib, ...(forma === 'semis' ? [{ punto: 'E' }, { punto: 'F' }, { punto: 'M' }] : [])] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: `El segmento ${u}${v}`, bien: true, dibuja: [{ seg: [u, v] }] }, ...op],
          queda: { dibuja: [{ seg: [u, v] }] } },
          { pregunta: '¿En qué quedó partida la hoja?', opciones: [
            { texto: 'En dos segmentos circulares', bien: true },
            { texto: 'En dos sectores circulares', porque: 'Un sector tiene dos radios y su vértice en el centro. Aquí cada mitad tiene una cuerda y un arco.' },
            { texto: 'En dos semicírculos', porque: `El centro de cada arco no está en ${u}${v}, así que ${u}${v} no es un diámetro.` }] },
          { pregunta: '¿Cómo sale cada mitad?', opciones: [
            { texto: 'Un cuarto de círculo menos un triángulo rectángulo', bien: true },
            { texto: 'El cuadrado ABCD entero menos un cuarto de círculo', porque: 'Eso da la parte que queda fuera de un arco, no la que está entre la cuerda y el arco.' },
            { texto: 'Medio círculo menos un triángulo rectángulo', porque: `El ángulo ${u}${centro}${v} mide 90°, así que el arco es un cuarto de su circunferencia.` }],
          queda: { dibuja: [{ seg: [centro, u] }, { seg: [centro, v] }, { recto: [u, centro, v] }, { poli: [u, centro, v] }] } }],
        cierre: { texto: `El radio de los arcos es ${a}. Cada mitad mide ${pi(a * a / 4)} − ${mitad}, y son dos.`, ec: [S, ` = 2(${pi(a * a / 4)} − ${mitad}) = ${pi(a * a / 2)} − ${a * a}`] },
        comprobar: () => mide(p, reg, Math.PI * a * a / 2 - a * a) && Math.abs(G.angulo(p[u], p[otra], p[v]) - 90) < 1e-9 };
    } };

  return { unidad: 'geometria.longitud-y-areas-circulares', familias: [segmento, hueco, trasladar, hoja, corona, sectores, cinta] };
});
