/* «Ver el camino» de geometria.puntos-notables (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino;
  const X = { v: 'c-h', t: 'x' };
  const gr = n => `${String(n).replace('.', ',')}°`, casi = (a, b) => Math.abs(a - b) < 1e-6;
  const cuad = n => ({ sup: [String(n), '2'] });
  const LADOS = [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'A'] }];
  // Triángulo con ángulos b en B y c en C, sobre BC = 10.
  const conAngulos = (b, c) => { const B = [0, 0], C = [10, 0]; return { A: G.corte(B, G.polar(B, 1, b), C, G.polar(C, 1, 180 - c)), B, C }; };
  const ortocentro = (A, B, C) => G.corte(A, G.pie(A, B, C), B, G.pie(B, C, A));
  // Ángulos A, B, C enteros, agudos y bien distintos, para que ninguna línea parezca de otro tipo.
  const agudo = (rng, dif = 10) => { let a, b, c; do { a = rng.entero(34, 80); b = rng.entero(34, 80); c = 180 - a - b; } while (c < 34 || c > 80 || Math.min(Math.abs(a - b), Math.abs(b - c), Math.abs(a - c)) < dif); return [a, b, c]; };

  // Dos líneas marcadas dicen qué punto es P; la tercera, AD, es del mismo tipo.
  const TIPOS = {
    bis: { linea: 'Bisectrices', punto: 'El incentro', hace: 'Parte el ángulo A en dos iguales', marca: 'Los ángulos en B y en C están partidos en dos partes iguales' },
    alt: { linea: 'Alturas', punto: 'El ortocentro', hace: 'Es perpendicular a BC', marca: 'BK y CF llegan a los lados con ángulo recto' },
    med: { linea: 'Medianas', punto: 'El baricentro', hace: 'Llega al punto medio de BC', marca: 'K y F parten sus lados en dos partes iguales' },
  };
  const terceraLinea = { id: 'la-tercera-linea', nombre: 'La tercera línea',
    senal: 'Dos líneas del mismo tipo se cortan en un punto, y otra línea sale del tercer vértice y pasa por él.',
    regla: ['dos se cortan en P  ⇒  la tercera pasa por P'],
    generar(rng) {
      const tipo = rng.elegir(['bis', 'alt', 'med']), T = TIPOS[tipo]; let a, b, c;
      do { do [a, b, c] = agudo(rng); while (Math.max(a, b, c) > 74 || a > 68); if (tipo === 'bis') { b -= b % 2; c -= c % 2; a = 180 - b - c; } } while (Math.min(Math.abs(a - b), Math.abs(b - c), Math.abs(a - c)) < 8);
      const t = conAngulos(b, c), P = tipo === 'bis' ? G.incentro(t.A, t.B, t.C) : tipo === 'alt' ? ortocentro(t.A, t.B, t.C) : G.por(G.suma(G.suma(t.A, t.B), t.C), 1 / 3);
      const p = { ...t, P, D: G.corte(t.A, P, t.B, t.C), K: G.corte(t.B, P, t.C, t.A), F: G.corte(t.C, P, t.A, t.B) }, n = 2 * rng.entero(4, 15), x = tipo === 'bis' ? a / 2 : tipo === 'alt' ? 90 - b : n / 2;
      const cev = [{ seg: ['B', 'K'] }, { seg: ['C', 'F'] }, { seg: ['A', 'D'] }], xA = { ang: ['B', 'A', 'D'], t: 'x' };
      const marcas = tipo === 'bis' ? [{ ang: ['A', 'B', 'K'], t: gr(b / 2) }, { ang: ['K', 'B', 'C'], t: gr(b / 2) }, { ang: ['A', 'C', 'F'], t: gr(c / 2) }, { ang: ['F', 'C', 'B'], t: gr(c / 2) }, xA]
        : tipo === 'alt' ? [{ recto: ['B', 'K', 'A'] }, { recto: ['C', 'F', 'A'] }, { ang: ['A', 'B', 'C'], t: gr(b) }, xA] : [{ seg: ['A', 'K'], raya: 1 }, { seg: ['K', 'C'], raya: 1 }, { seg: ['A', 'F'], raya: 2 }, { seg: ['F', 'B'], raya: 2 }, { seg: ['D', 'C'], largo: 'x' }];
      const ops = (campo, porque) => Object.keys(TIPOS).map(k => ({ texto: TIPOS[k][campo], ...(k === tipo ? { bien: true } : { porque: porque(k) }) }));
      return { pide: tipo === 'med' ? `AD, BK y CF se cortan en P, y BC mide ${n}. Halla\u00a0x.` : 'AD, BK y CF se cortan en P. Halla\u00a0x.', clave: `${tipo}-${b}-${c}`,
        figura: { puntos: p, dibujo: [...(tipo === 'med' ? [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }] : LADOS), ...cev, ...marcas, { punto: 'P' }] },
        pasos: [
          { pregunta: 'Mira las marcas. ¿Qué son BK y CF?', opciones: ops('linea', () => `${T.marca}.`) },
          { pregunta: 'Entonces, ¿qué punto es P?', opciones: ops('punto', k => `${TIPOS[k].punto} es el cruce de las ${TIPOS[k].linea.toLowerCase()}. BK y CF son ${T.linea.toLowerCase()}.`) },
          { pregunta: '¿Qué hace AD, que también pasa por P?', opciones: ops('hace', k => `Eso lo hace una ${{ bis: 'bisectriz', alt: 'altura', med: 'mediana' }[k]}. Por este punto pasan las tres ${T.linea.toLowerCase()}.`),
            queda: { dibuja: tipo === 'bis' ? [{ ang: ['D', 'A', 'C'], t: 'x' }] : tipo === 'alt' ? [{ recto: ['A', 'D', 'C'] }, { poli: ['A', 'B', 'D'] }] : [{ seg: ['B', 'D'], raya: 3 }, { seg: ['D', 'C'], raya: 3 }] } }],
        cierre: tipo === 'bis' ? { texto: 'Los tres ángulos del triángulo suman 180°. La suma de sus mitades es 90°.', ec: [X, ` = 90° − ${b / 2}° − ${c / 2}° = ${x}°`] }
          : tipo === 'alt' ? { texto: 'En el triángulo rectángulo ABD, los ángulos agudos suman 90°.', ec: [X, ` = 90° − ${b}° = ${x}°`] } : { texto: 'D parte a BC en dos mitades.', ec: [X, ` = ${n} ÷ 2 = ${x}`] },
        comprobar: () => (tipo === 'med' ? casi(G.dist(p.B, p.D), G.dist(p.D, p.C)) && casi(G.dist(p.A, p.K), G.dist(p.K, p.C)) && casi(G.dist(p.A, p.F), G.dist(p.F, p.B)) : casi(G.angulo(p.B, p.A, p.D), x)) };
    } };

  // Baricentro: prolongar la mediana. Rectángulo: BM es media hipotenusa. Isósceles: AM también es altura.
  const ISO = [[8, 6, 10], [4, 3, 5], [5, 12, 13], [12, 9, 15], [8, 15, 17], [9, 12, 15], [16, 12, 20], [20, 15, 25], [20, 21, 29], [10, 24, 26], [15, 36, 39], [16, 30, 34]];
  const baricentro = { id: 'prolongar-la-mediana', nombre: 'La mediana que pasa por el baricentro',
    senal: 'Dan el baricentro G, y el triángulo es rectángulo o isósceles.',
    regla: ['AG = ', { frac: ['2', '3'] }, ' · AM'],
    generar(rng) {
      if (rng.moneda()) {
        const k = rng.entero(2, 12), ac = 6 * k, g = rng.elegir([28, 32, 36, 54, 58, 62]), A = [0, ac * Math.sin(g * Math.PI / 180)], B = [0, 0], C = [ac * Math.cos(g * Math.PI / 180), 0];
        const p = { A, B, C, M: G.entre(A, C), N: G.entre(B, C), G: G.por(G.suma(G.suma(A, B), C), 1 / 3), H: G.pie(B, A, C) };
        return { pide: 'G es el baricentro del triángulo rectángulo ABC. Halla\u00a0x.', clave: `r-${k}-${g}`,
          figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'A'], largo: String(ac) }, { recto: ['A', 'B', 'C'] }, { seg: ['B', 'G'], largo: 'x' }, { punto: 'G' }] },
          pasos: [
            { pregunta: '¿Qué trazas primero?', opciones: [
              { texto: 'La prolongación de BG hasta AC', bien: true, dibuja: [{ seg: ['G', 'M'] }] },
              { texto: 'La mediana AN, que pasa por G', dibuja: [{ seg: ['A', 'N'] }], porque: 'AN también pasa por G, pero x está en la mediana que sale de B.' },
              { texto: 'La altura BH, hasta AC', dibuja: [{ seg: ['B', 'H'] }, { recto: ['B', 'H', 'C'] }], porque: 'G está en las medianas. La altura BH no pasa por G.' }],
            queda: { dibuja: [{ seg: ['G', 'M'] }, { seg: ['A', 'M'], raya: 1 }, { seg: ['M', 'C'], raya: 1 }] } },
            { pregunta: '¿Cuánto mide la mediana BM?', opciones: [
              { texto: `${ac / 2}, la mitad de la hipotenusa`, bien: true },
              { texto: `${ac}, igual que la hipotenusa`, porque: 'M es el punto medio de la hipotenusa y está a la misma distancia de A, de B y de C.' },
              { texto: 'No se sabe: faltan los catetos', porque: 'No hacen falta. En todo triángulo rectángulo, la mediana a la hipotenusa mide la mitad de ella.' }],
            queda: { dibuja: [{ seg: ['A', 'M'], largo: String(ac / 2) }] } },
            { pregunta: '¿Qué parte de BM es BG?', opciones: [
              { texto: 'Dos tercios', bien: true },
              { texto: 'La mitad', porque: 'G no es el punto medio de la mediana: queda más cerca del lado que del vértice.' },
              { texto: 'Un tercio', porque: 'Un tercio es GM, el tramo que toca el lado. BG es el tramo del vértice.' }] }],
          cierre: { texto: 'El baricentro deja dos partes hacia el vértice y una hacia el lado.', ec: [X, ' = ', { frac: ['2', '3'] }, ` · ${ac / 2} = ${2 * k}`] },
          comprobar: () => casi(G.dist(p.B, p.G), 2 * k) && casi(G.dist(p.B, p.M), ac / 2) && casi(G.angulo(p.A, p.B, p.C), 90) };
      }
      const [m, h, l] = rng.elegir(ISO), A = [m, h], B = [0, 0], C = [2 * m, 0], p = { A, B, C, M: [m, 0], N: G.entre(A, C), G: [m, h / 3], H: G.pie(B, A, C) };
      return { pide: 'G es el baricentro del triángulo ABC. Halla\u00a0x.', clave: `i-${m}-${h}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: String(l) }, { seg: ['B', 'C'], largo: String(2 * m) }, { seg: ['C', 'A'], largo: String(l) }, { seg: ['A', 'G'], largo: 'x' }, { punto: 'G' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La prolongación de AG hasta BC', bien: true, dibuja: [{ seg: ['G', 'M'] }] },
            { texto: 'La mediana BN, que pasa por G', dibuja: [{ seg: ['B', 'N'] }], porque: 'BN también pasa por G, pero x está en la mediana que sale de A.' },
            { texto: 'El segmento GC, hasta el vértice', dibuja: [{ seg: ['G', 'C'] }], porque: 'No sabes cuánto mide GC, y x está en la línea que sale de A.' }],
          queda: { dibuja: [{ seg: ['G', 'M'] }, { seg: ['M', 'C'], largo: String(m) }] } },
          { pregunta: 'AB = AC. ¿Qué más es la mediana AM?', opciones: [
            { texto: 'Es altura: forma 90° con BC', bien: true },
            { texto: 'Es la mitad de BC', porque: 'Eso pasa con la mediana a la hipotenusa de un triángulo rectángulo. Aquí nada dice que A sea recto.' },
            { texto: 'Es igual a los lados AB y AC', porque: 'AM llega a BC por el camino más corto: mide menos que AB y que AC.' }],
          queda: { dibuja: [{ recto: ['A', 'M', 'C'] }, { poli: ['A', 'M', 'C'] }] } },
          { pregunta: '¿Qué parte de AM es AG?', opciones: [
            { texto: 'Dos tercios', bien: true },
            { texto: 'La mitad', porque: 'G no es el punto medio de la mediana: queda más cerca del lado que del vértice.' },
            { texto: 'Un tercio', porque: 'Un tercio es GM, el tramo que toca el lado. AG es el tramo del vértice.' }] }],
        cierre: { texto: 'Pitágoras en AMC da la mediana completa. De ella, x es dos tercios.', ec: ['AM = ', { raiz: [cuad(l), ' − ', cuad(m)] }, ` = ${h}`, '   ·   ', X, ' = ', { frac: ['2', '3'] }, ` · ${h} = ${2 * h / 3}`] },
        comprobar: () => casi(G.dist(p.A, p.G), 2 * h / 3) && casi(G.dist(p.A, p.B), l) && casi(G.dist(p.A, p.C), l) && Number.isInteger(2 * h / 3) };
    } };

  const circuncentro = { id: 'unir-el-circuncentro', nombre: 'Los isósceles del circuncentro',
    senal: 'Dan el circuncentro O y no está unido con los tres vértices.',
    regla: ['OA = OB = OC'],
    generar(rng) {
      if (rng.moneda()) {
        let a, b, c; do [a, b, c] = agudo(rng, 6); while (Math.abs(a - 60) < 4 || Math.abs(a - 45) < 3); // con 60° el doble, el suplemento y 90° + A/2 coinciden; con 45°, BOC es recto
        const p = conAngulos(b, c), x = 90 - a; p.O = G.circuncentro(p.A, p.B, p.C); p.H = G.pie(p.A, p.B, p.C);
        return { pide: 'O es el circuncentro del triángulo ABC. Halla el ángulo\u00a0x.', clave: `a-${a}-${b}`,
          figura: { puntos: p, dibujo: [...LADOS, { seg: ['O', 'B'] }, { ang: ['B', 'A', 'C'], t: gr(a) }, { ang: ['O', 'B', 'C'], t: 'x' }, { punto: 'O' }] },
          pasos: [
            { pregunta: '¿Qué trazas primero?', opciones: [
              { texto: 'El segmento OC', bien: true, dibuja: [{ seg: ['O', 'C'] }] },
              { texto: 'El segmento OA', dibuja: [{ seg: ['O', 'A'] }], porque: 'OA parte el ángulo que te dan en dos pedazos que no conoces.' },
              { texto: 'La altura AH', dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }], porque: 'El circuncentro sale de las mediatrices, no de las alturas. AH no pasa por O.' }],
            queda: { dibuja: [{ seg: ['O', 'C'] }] } },
            { pregunta: '¿Cómo es el triángulo BOC?', opciones: [
              { texto: 'Isósceles, con OB = OC', bien: true, dibuja: [{ seg: ['O', 'B'], raya: 1 }, { seg: ['O', 'C'], raya: 1 }] },
              { texto: 'Isósceles, con OB = BC', dibuja: [{ seg: ['O', 'B'], raya: 1 }, { seg: ['B', 'C'], raya: 1 }], porque: 'O está a la misma distancia de los tres vértices. De ahí salen OB y OC, no BC.' },
              { texto: 'Rectángulo, recto en O', dibuja: [{ recto: ['B', 'O', 'C'] }], porque: 'Para eso el ángulo A tendría que medir 45°, porque BOC es su doble.' }],
            queda: { dibuja: [{ poli: ['B', 'O', 'C'] }, { ang: ['O', 'C', 'B'], t: 'x' }] } },
            { pregunta: '¿Cuánto mide el ángulo BOC?', opciones: [
              { texto: `${2 * a}°, el doble de A`, bien: true },
              { texto: `${180 - a}°, lo que le falta a A para 180°`, porque: 'Esa relación es la del ortocentro. Con el circuncentro, BOC es el ángulo central y A es el inscrito.' },
              { texto: `${gr(90 + a / 2)}, 90° más la mitad de A`, porque: 'Esa relación es la del incentro. Con el circuncentro, BOC es el ángulo central y A es el inscrito.' }],
            queda: { dibuja: [{ ang: ['B', 'O', 'C'], t: gr(2 * a) }] } }],
          cierre: { texto: 'Los dos ángulos de la base del isósceles son iguales.', ec: [X, ' = ', { frac: [`180° − ${2 * a}°`, '2'] }, ` = ${x}°`] },
          comprobar: () => casi(G.angulo(p.O, p.B, p.C), x) && casi(G.angulo(p.B, p.O, p.C), 2 * a) && casi(G.dist(p.O, p.A), G.dist(p.O, p.B)) };
      }
      let m, n; do { m = rng.entero(14, 48); n = rng.entero(14, 48); } while (m + n > 76 || m + n < 40 || Math.abs(m - n) < 6);
      const x = m + n, p = conAngulos(x, 90 - m); p.O = G.circuncentro(p.A, p.B, p.C); p.H = G.pie(p.B, p.A, p.C); p.D = G.corte(p.A, p.O, p.B, p.C); // C = 90° − OAB, A = 90° − OCB
      return { pide: 'O es el circuncentro del triángulo ABC. Halla el ángulo\u00a0x.', clave: `b-${m}-${n}`,
        figura: { puntos: p, dibujo: [...LADOS, { seg: ['O', 'A'] }, { seg: ['O', 'C'] }, { ang: ['O', 'A', 'B'], t: gr(m) }, { ang: ['O', 'C', 'B'], t: gr(n) }, { ang: ['A', 'B', 'C'], t: 'x' }, { punto: 'O' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El segmento OB', bien: true, dibuja: [{ seg: ['O', 'B'] }] },
            { texto: 'La altura BH', dibuja: [{ seg: ['B', 'H'] }, { recto: ['B', 'H', 'C'] }], porque: 'El circuncentro sale de las mediatrices, no de las alturas. BH no pasa por O.' },
            { texto: 'La prolongación de AO', dibuja: [{ seg: ['O', 'D'] }], porque: 'Sale otro triángulo, pero no aprovecha que O está a la misma distancia de los tres vértices.' }],
          queda: { dibuja: [{ seg: ['O', 'B'] }] } },
          { pregunta: '¿Cuánto mide el ángulo OBA?', opciones: [
            { texto: `${m}°, porque OA = OB`, bien: true },
            { texto: `${n}°, porque OB parte a B en mitades`, porque: 'OB no es una bisectriz. Los dos pedazos de B salen de dos isósceles distintos.' },
            { texto: `${2 * m}°, porque es el doble de OAB`, porque: 'El doble aparece en el ángulo central. En un isósceles, los ángulos de la base son iguales.' }],
          queda: { dibuja: [{ poli: ['O', 'A', 'B'] }, { ang: ['O', 'B', 'A'], raya: 2 }] } },
          { pregunta: '¿Cuánto mide el ángulo OBC?', opciones: [
            { texto: `${n}°, porque OB = OC`, bien: true },
            { texto: `${m}°, igual que OBA`, porque: 'Serían iguales si OB fuera bisectriz. OBC está en el isósceles OBC, junto a OCB.' },
            { texto: `${90 - m}°, lo que falta para 90°`, porque: 'Nada dice que el ángulo B sea recto.' }],
          queda: { dibuja: [{ poli: ['O', 'B', 'C'] }] } }],
        cierre: { texto: 'El ángulo B está formado por los dos pedazos.', ec: [X, ` = ${m}° + ${n}° = ${x}°`] },
        comprobar: () => casi(G.angulo(p.A, p.B, p.C), x) && casi(G.angulo(p.O, p.A, p.B), m) && casi(G.angulo(p.O, p.C, p.B), n) && casi(G.dist(p.O, p.A), G.dist(p.O, p.C)) };
    } };

  const incentro = { id: 'angulo-del-incentro', nombre: 'Las dos mitades del incentro',
    senal: 'El incentro I está unido con dos vértices, y el ángulo que forman está en juego.',
    regla: ['m∠BIC = 90° + m∠A ÷ 2'],
    generar(rng) {
      const alReves = rng.moneda(); let a, b, c; do { a = 2 * rng.entero(16, 55); b = rng.entero(28, 100); c = 180 - a - b; } while (c < 28 || Math.abs(b - c) < 8 || a === 60 || a === 90); // con 90°, la mitad de A y la de 180° − A coinciden
      const p = conAngulos(b, c), i = 90 + a / 2; p.I = G.incentro(p.A, p.B, p.C);
      const suma = alReves ? 180 - i : (180 - a) / 2;
      return { pide: 'I es el incentro del triángulo ABC. Halla el ángulo\u00a0x.', clave: `${a}-${alReves}`,
        figura: { puntos: p, dibujo: [...LADOS, { seg: ['B', 'I'] }, { seg: ['C', 'I'] }, { ang: ['B', 'A', 'C'], t: alReves ? 'x' : gr(a) }, { ang: ['B', 'I', 'C'], t: alReves ? gr(i) : 'x' }, { punto: 'I' }] },
        pasos: [
          { pregunta: '¿Qué hacen BI y CI?', opciones: [
            { texto: 'Parten los ángulos B y C en mitades', bien: true, dibuja: [{ ang: ['A', 'B', 'I'] }, { ang: ['I', 'B', 'C'] }, { ang: ['A', 'C', 'I'], raya: 2 }, { ang: ['I', 'C', 'B'], raya: 2 }] },
            { texto: 'Miden igual: BIC es isósceles', dibuja: [{ seg: ['B', 'I'], raya: 1 }, { seg: ['C', 'I'], raya: 1 }], porque: 'El que está a igual distancia de los vértices es el circuncentro. El incentro está a igual distancia de los lados.' },
            { texto: 'Van hacia los puntos medios de los lados', dibuja: [{ seg: ['B', 'I'] }, { seg: ['C', 'I'] }], porque: 'Eso lo hacen las medianas, que se cortan en el baricentro.' }],
          queda: { dibuja: [{ ang: ['A', 'B', 'I'] }, { ang: ['I', 'B', 'C'] }, { ang: ['A', 'C', 'I'], raya: 2 }, { ang: ['I', 'C', 'B'], raya: 2 }] } },
          alReves ? { pregunta: '¿Cuánto suman los ángulos IBC e ICB?', opciones: [
            { texto: `${gr(suma)}: con el de I forman 180°`, bien: true },
            { texto: `${gr(i)}: lo mismo que el de I`, porque: 'Los tres ángulos del triángulo BIC suman 180°. Los otros dos son lo que le falta al de I.' },
            { texto: `${gr(2 * suma)}: el doble de lo que falta`, porque: 'Esa es la suma de los ángulos B y C completos. En el triángulo BIC solo entran sus mitades.' }],
          queda: { dibuja: [{ poli: ['B', 'I', 'C'] }] } }
            : { pregunta: '¿Cuánto suman los ángulos IBC e ICB?', opciones: [
              { texto: `${gr(suma)}: la mitad de 180° − ${a}°`, bien: true },
              { texto: `${gr(180 - a)}: lo que falta para 180°`, porque: 'Esa es la suma de los ángulos B y C completos. En el triángulo BIC solo entran sus mitades.' },
              { texto: `${gr(a / 2)}: la mitad del ángulo A`, porque: 'Las mitades son de B y de C, no de A.' }],
            queda: { dibuja: [{ poli: ['B', 'I', 'C'] }] } }],
        cierre: alReves ? { texto: `Los ángulos B y C completos suman el doble: ${gr(2 * suma)}. El resto es el ángulo A.`, ec: [X, ` = 180° − ${gr(2 * suma)} = ${a}°`] }
          : { texto: 'En el triángulo BIC, los tres ángulos suman 180°.', ec: [X, ` = 180° − ${gr(suma)} = ${gr(i)}`] },
        comprobar: () => casi(G.angulo(p.B, p.I, p.C), i) && casi(G.angulo(p.B, p.A, p.C), a) && casi(G.angulo(p.A, p.B, p.I), G.angulo(p.I, p.B, p.C)) };
    } };

  // Lados con área e inradio enteros (ninguno rectángulo): [a, b, c, r].
  const CON_INRADIO = [[14, 13, 15, 4], [12, 10, 10, 3], [24, 20, 20, 6], [28, 17, 25, 6], [40, 25, 39, 9], [28, 26, 30, 8], [35, 15, 34, 6], [50, 39, 41, 12], [36, 30, 30, 9], [36, 25, 29, 8], [42, 39, 45, 12], [56, 34, 50, 12]];
  const areaInradio = { id: 'partir-desde-el-incentro', nombre: 'Tres triángulos desde el incentro',
    senal: 'Dan los tres lados y el radio de la circunferencia inscrita, y piden el área.',
    regla: ['S = r · s'],
    generar(rng) {
      const [l0, l1, l2, r] = rng.elegir(CON_INRADIO), [a, b, c] = rng.barajar([l0, l1, l2]), p = G.triangulo(a, b, c), s = (a + b + c) / 2; p.I = G.incentro(p.A, p.B, p.C); p.D = G.pie(p.I, p.B, p.C); p.K = G.pie(p.I, p.C, p.A); p.F = G.pie(p.I, p.A, p.B); p.H = G.pie(p.A, p.B, p.C);
      return { pide: 'La circunferencia de centro I es la inscrita del triángulo ABC. Halla el área del triángulo.', clave: `${a}-${b}-${c}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: String(c) }, { seg: ['B', 'C'], largo: String(a) }, { seg: ['C', 'A'], largo: String(b) }, { circ: ['I', r] }, { seg: ['I', 'D'], largo: String(r) }, { punto: 'I' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Los segmentos IA, IB e IC', bien: true, dibuja: [{ seg: ['I', 'A'] }, { seg: ['I', 'B'] }, { seg: ['I', 'C'] }] },
            { texto: 'La altura AH del triángulo', dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', lejos(a, b, c)] }], porque: 'Con AH saldría el área, pero no sabes cuánto mide. Falta usar el radio.' },
            { texto: 'Los radios IK e IF', dibuja: [{ seg: ['I', 'K'] }, { seg: ['I', 'F'] }], porque: 'Cortan los lados en tramos que todavía no conoces. Conviene que cada lado quede entero.' }],
          queda: { dibuja: [{ seg: ['I', 'A'] }, { seg: ['I', 'B'] }, { seg: ['I', 'C'] }] } },
          { pregunta: '¿Cuál es la altura del triángulo BIC sobre BC?', opciones: [
            { texto: `El radio, ${r}`, bien: true, dibuja: [{ seg: ['I', 'D'] }, { recto: ['I', 'D', 'C'] }] },
            { texto: 'El segmento IC', dibuja: [{ seg: ['I', 'C'] }], porque: 'IC no es perpendicular a BC. La altura llega a la base con ángulo recto.' },
            { texto: 'El segmento IB', dibuja: [{ seg: ['I', 'B'] }], porque: 'IB no es perpendicular a BC. La altura llega a la base con ángulo recto.' }],
          queda: { dibuja: [{ poli: ['B', 'I', 'C'] }, { recto: ['I', 'D', 'C'] }] } },
          { pregunta: '¿Qué comparten los tres triángulos, BIC, CIA y AIB?', opciones: [
            { texto: 'La misma altura, el radio', bien: true },
            { texto: 'La misma área', porque: 'Sus alturas son iguales, pero sus bases son los tres lados. Tienen áreas iguales solo si el triángulo es equilátero.' },
            { texto: 'La misma base, un lado', porque: 'Cada uno tiene como base un lado distinto del triángulo ABC.' }],
          queda: { dibuja: [{ seg: ['I', 'K'] }, { recto: ['I', 'K', 'C'] }, { seg: ['I', 'F'] }, { recto: ['I', 'F', 'B'] }] } }],
        cierre: { texto: 'Se suman tres áreas de base por altura entre 2. Queda el semiperímetro por el radio.', ec: ['S = ', { frac: [`${a} + ${b} + ${c}`, '2'] }, ` · ${r} = ${s * r}`] },
        comprobar: () => casi(a * G.dist(p.A, p.H) / 2, s * r) && casi(G.dist(p.I, p.D), r) && casi(G.dist(p.I, p.K), r) && casi(G.dist(p.I, p.F), r) };
    } };
  // Extremo de BC con el que se marca el ángulo recto de AH: el más lejano al pie.
  function lejos(a, b, c) { return (a * a + c * c - b * b) / (2 * a) > a / 2 ? 'B' : 'C'; }

  const ortoAngulo = { id: 'rectos-del-ortocentro', nombre: 'Los ángulos rectos del ortocentro',
    senal: 'Dan el ortocentro H y un ángulo del triángulo.',
    regla: ['BH ⊥ AC   y   CH ⊥ AB'],
    generar(rng) {
      const recta = rng.moneda(); let a, b, c; do [a, b, c] = agudo(rng, 6); while (!recta && (a > 64 || Math.abs(a - 60) < 4)); // con 60°, el doble de A y su suplemento coinciden
      const p = conAngulos(b, c); p.H = ortocentro(p.A, p.B, p.C); p.K = G.pie(p.B, p.C, p.A); p.F = G.pie(p.C, p.A, p.B);
      if (recta) return { pide: 'H es el ortocentro del triángulo ABC. Halla el ángulo\u00a0x.', clave: `h-${c}`,
        figura: { puntos: p, dibujo: [...LADOS, { seg: ['B', 'H'] }, { ang: ['A', 'C', 'B'], t: gr(c) }, { ang: ['H', 'B', 'C'], t: 'x' }, { punto: 'H' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La prolongación de BH hasta AC', bien: true, dibuja: [{ seg: ['H', 'K'] }] },
            { texto: 'El segmento HC, hasta el vértice C', dibuja: [{ seg: ['H', 'C'] }], porque: 'HC parte el ángulo que te dan en dos pedazos que no conoces.' },
            { texto: 'El segmento AH, hasta el vértice A', dibuja: [{ seg: ['A', 'H'] }], porque: 'AH queda lejos de x y del ángulo que te dan. Falta un triángulo que tenga los dos.' }],
          queda: { dibuja: [{ seg: ['H', 'K'] }] } },
          { pregunta: '¿Qué sabes de BK, que pasa por H?', opciones: [
            { texto: 'Es una altura: BK ⊥ AC', bien: true },
            { texto: 'Es una mediana: AK = KC', porque: 'Eso valdría si H fuera el baricentro. El ortocentro es el cruce de las alturas.' },
            { texto: 'Es una bisectriz: parte a B', porque: 'Eso valdría si H fuera el incentro. El ortocentro es el cruce de las alturas.' }],
          queda: { dibuja: [{ recto: ['B', 'K', 'C'] }, { poli: ['B', 'K', 'C'] }] } }],
        cierre: { texto: 'En el triángulo rectángulo BKC, los ángulos agudos suman 90°.', ec: [X, ` = 90° − ${c}° = ${90 - c}°`] },
        comprobar: () => casi(G.angulo(p.H, p.B, p.C), 90 - c) && casi(G.angulo(p.B, p.K, p.C), 90) };
      return { pide: 'H es el ortocentro del triángulo ABC. Halla el ángulo\u00a0x.', clave: `q-${a}`,
        figura: { puntos: p, dibujo: [...LADOS, { seg: ['B', 'K'] }, { seg: ['C', 'F'] }, { ang: ['B', 'A', 'C'], t: gr(a) }, { ang: ['B', 'H', 'C'], t: 'x' }, { punto: 'H' }] },
        pasos: [
          { pregunta: '¿Dónde hay ángulos rectos?', opciones: [
            { texto: 'En K y en F', bien: true, dibuja: [{ recto: ['B', 'K', 'A'] }, { recto: ['C', 'F', 'A'] }] },
            { texto: 'En H, entre BK y CF', dibuja: [{ ang: ['B', 'H', 'F'] }], porque: 'BK y CF son alturas: son perpendiculares a los lados, no entre ellas.' },
            { texto: 'En B y en C', dibuja: [{ ang: ['A', 'B', 'C'] }, { ang: ['A', 'C', 'B'] }], porque: 'Un triángulo no puede tener dos ángulos rectos. Las alturas forman 90° al llegar al lado opuesto.' }],
          queda: { dibuja: [{ recto: ['B', 'K', 'A'] }, { recto: ['C', 'F', 'A'] }] } },
          { pregunta: '¿Qué figura junta esos rectos con el ángulo A?', opciones: [
            { texto: 'El cuadrilátero AFHK', bien: true, dibuja: [{ poli: ['A', 'F', 'H', 'K'] }] },
            { texto: 'El triángulo BHC', dibuja: [{ poli: ['B', 'H', 'C'] }], porque: 'Tiene a x, pero ni los rectos ni el ángulo A están en ese triángulo.' },
            { texto: 'El triángulo ABK', dibuja: [{ poli: ['A', 'B', 'K'] }], porque: 'Tiene el ángulo A y un solo recto, y no llega al ángulo en H.' }],
          queda: { dibuja: [{ poli: ['A', 'F', 'H', 'K'] }] } },
          { pregunta: '¿Cuánto mide el ángulo FHK?', opciones: [
            { texto: `${180 - a}°: con A suma 180°`, bien: true },
            { texto: `${a}°: lo mismo que A`, porque: 'Los cuatro ángulos suman 360°. Sin los dos rectos quedan 180° para A y H juntos.' },
            { texto: `${2 * a}°: el doble de A`, porque: 'El doble es del circuncentro. Aquí los cuatro ángulos suman 360°, y dos son rectos.' }],
          queda: { dibuja: [{ ang: ['F', 'H', 'K'], t: gr(180 - a) }] } }],
        cierre: { texto: 'Los ángulos BHC y FHK son opuestos por el vértice, así que miden igual.', ec: [X, ` = 180° − ${a}° = ${180 - a}°`] },
        comprobar: () => casi(G.angulo(p.B, p.H, p.C), 180 - a) && casi(G.angulo(p.F, p.H, p.K), 180 - a) && casi(G.angulo(p.C, p.F, p.A), 90) };
    } };

  const excentro = { id: 'angulo-del-excentro', nombre: 'El incentro frente al excentro',
    senal: 'Se cortan afuera del triángulo dos bisectrices de ángulos exteriores.',
    regla: ['m∠BEC = 90° − m∠A ÷ 2'],
    generar(rng) {
      let a, b, c; do { a = 2 * rng.entero(16, 42); b = rng.entero(40, 95); c = 180 - a - b; } while (c < 40 || c > 95 || Math.abs(b - c) < 8 || a === 60);
      const p = conAngulos(b, c), i = 90 + a / 2, x = 90 - a / 2; p.I = G.incentro(p.A, p.B, p.C);
      const giroB = G.giro(p.I, p.B, -90), giroC = G.giro(p.I, p.C, 90); p.E = G.corte(p.B, giroB, p.C, giroC);
      p.P = G.suma(p.B, G.por(G.resta(p.B, p.A), 4.5 / G.dist(p.A, p.B))); p.Q = G.suma(p.C, G.por(G.resta(p.C, p.A), 4.5 / G.dist(p.A, p.C))); p.N = G.pie(p.E, p.B, p.C);
      return { pide: 'BE y CE son bisectrices de los ángulos exteriores en B y en C. Halla el ángulo\u00a0x.', clave: `${a}-${b}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['A', 'C'] }, { seg: ['B', 'P'], sinPuntos: true }, { seg: ['C', 'Q'], sinPuntos: true }, { seg: ['B', 'C'] }, { seg: ['B', 'E'] }, { seg: ['C', 'E'] }, { ang: ['P', 'B', 'E'] }, { ang: ['E', 'B', 'C'] }, { ang: ['Q', 'C', 'E'], raya: 2 }, { ang: ['E', 'C', 'B'], raya: 2 }, { ang: ['B', 'A', 'C'], t: gr(a) }, { ang: ['B', 'E', 'C'], t: 'x' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Las bisectrices interiores de B y de C', bien: true, dibuja: [{ seg: ['B', 'I'] }, { seg: ['C', 'I'] }] },
            { texto: 'El segmento AE, bisectriz de A', dibuja: [{ seg: ['A', 'E'] }], porque: 'AE parte también a x en dos pedazos que no conoces.' },
            { texto: 'La perpendicular EN, de E a BC', dibuja: [{ seg: ['E', 'N'] }, { recto: ['E', 'N', 'C'] }], porque: 'EN parte a x en dos pedazos que no conoces.' }],
          queda: { dibuja: [{ seg: ['B', 'I'] }, { seg: ['C', 'I'] }] } },
          { pregunta: '¿Cuánto mide el ángulo IBE?', opciones: [
            { texto: '90°, la mitad de 180°', bien: true },
            { texto: `${a}°, igual que A`, porque: 'El ángulo interior y el exterior de B suman 180°. IBE junta la mitad de cada uno.' },
            { texto: '180°, porque I, B y E están en línea', porque: 'Los que están en línea son A, B y la prolongación. IBE junta solo dos mitades.' }],
          queda: { dibuja: [{ recto: ['I', 'B', 'E'] }, { recto: ['I', 'C', 'E'] }, { poli: ['I', 'B', 'E', 'C'] }] } },
          { pregunta: '¿Cuánto suman los ángulos IBC e ICB?', opciones: [
            { texto: `${x}°: la mitad de 180° − ${a}°`, bien: true },
            { texto: `${180 - a}°: lo que le falta a A para 180°`, porque: 'Esa es la suma de los ángulos B y C completos. BI y CI los parten en mitades.' },
            { texto: `${a / 2}°: la mitad del ángulo A`, porque: 'Las mitades que están en el triángulo BIC son las de B y de C, no la de A.' }],
          queda: { dibuja: [{ ang: ['B', 'I', 'C'], t: gr(i) }] } }],
        cierre: { texto: `En el triángulo BIC, el ángulo de I mide 180° − ${x}° = ${i}°. En el cuadrilátero IBEC hay dos ángulos rectos, así que los de I y E suman 180°.`, ec: [X, ` = 180° − ${i}° = ${x}°`] },
        comprobar: () => casi(G.angulo(p.B, p.E, p.C), x) && casi(G.angulo(p.P, p.B, p.E), G.angulo(p.E, p.B, p.C)) && casi(G.angulo(p.Q, p.C, p.E), G.angulo(p.E, p.C, p.B)) && casi(G.angulo(p.B, p.I, p.C), i) };
    } };

  return { unidad: 'geometria.puntos-notables', familias: [terceraLinea, baricentro, circuncentro, incentro, ortoAngulo, areaInradio, excentro] };
});
