/* «Ver el camino» de geometria.proporcionalidad-y-semejanza (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, O = [0, 0];
  const X = { v: 'c-h', t: 'x' };
  const dec = n => String(Math.round(n * 100) / 100).replace('.', ','), casi = (a, b) => Math.abs(a - b) < 1e-6, entero = n => casi(n, Math.round(n));
  const frac = (a, b) => ({ frac: [a, b] });
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);

  // Trapecio cortado por MN ∥ AD: la paralela a CD por B deja BMF ∼ BAG, con GD = FN = BC.
  const paralelaMedio = { id: 'paralela-que-falta', nombre: 'La paralela que arma los triángulos',
    senal: 'Un trapecio cortado por otra paralela a las bases, y piden un segmento paralelo.',
    regla: ['BG ∥ CD  ⇒  BMF ∼ BAG'],
    generar(rng) {
      let a, b, p, q, L, g, mf, B, C, d; do { b = rng.entero(4, 11); a = b + rng.entero(4, 15); p = rng.entero(3, 9); q = rng.entero(3, 9); L = p + q; mf = (a - b) * p / L; g = rng.entero(50, 105); B = G.polar(O, L, g); C = G.suma(B, [b, 0]); d = G.angulo(O, [a, 0], C); } while (p === q || !entero(mf) || a > 2 * L || L > 1.1 * a || d < 42 || d > 105 || 2 * b === a || a - b === b || a - b === L || mf === b);
      const G0 = [a - b, 0], t = p / L, M = G.entre(B, O, t), N = G.entre(C, [a, 0], t), p0 = { A: O, B, C, D: [a, 0], M, N, G: G0, F: G.entre(B, G0, t), H: [B[0], 0] };
      const ps = p0, k = mcd(p, L);
      return { pide: 'BC, MN y AD son paralelas. Halla\u00a0x.', clave: `${a}-${b}-${p}-${q}`,
        figura: { puntos: ps, dibujo: [{ seg: ['B', 'M'], largo: String(p) }, { seg: ['M', 'A'], largo: String(q) }, { seg: ['B', 'C'], largo: String(b) }, { seg: ['C', 'D'] }, { seg: ['A', 'D'], largo: String(a) }, { seg: ['M', 'N'], largo: 'x' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Por B, la paralela a CD', bien: true, dibuja: [{ seg: ['B', 'G'] }] },
            { texto: 'La altura BH', dibuja: [{ seg: ['B', 'H'] }, { recto: ['B', 'H', 'A'] }], porque: 'No conoces la altura, y BH no separa en la base ningún tramo que puedas medir.' },
            { texto: 'El segmento MC', dibuja: [{ seg: ['M', 'C'] }], porque: 'MC no es paralelo a ningún lado, así que no arma triángulos semejantes.' }],
          queda: { dibuja: [{ seg: ['B', 'G'] }, { paralela: ['G', 'B'] }, { paralela: ['D', 'C'] }] } },
          { pregunta: '¿Cuánto mide AG?', opciones: [
            { texto: `${a - b}, porque GD mide igual que BC`, bien: true },
            { texto: `${b}, porque AG mide igual que BC`, porque: 'El que mide igual que BC es GD, porque BCDG es un paralelogramo. AG es lo que queda de AD.' },
            { texto: `${dec(a / 2)}, porque G es el punto medio de AD`, porque: 'G no tiene por qué ser el punto medio. Su lugar lo decide la paralela a CD.' }],
          queda: { dibuja: [{ seg: ['F', 'N'], largo: String(b) }, { seg: ['A', 'G'], largo: String(a - b) }] } },
          { pregunta: '¿Con qué triángulo es semejante BMF?', opciones: [
            { texto: 'Con BAG', bien: true, dibuja: [{ poli: ['B', 'A', 'G'] }] },
            { texto: 'Con BAD', dibuja: [{ poli: ['B', 'A', 'D'] }], porque: 'El ángulo en M es igual al de A, pero F está en BG y no en BD.' },
            { texto: 'Con BCG', dibuja: [{ poli: ['B', 'C', 'G'] }], porque: 'BCG es la mitad de un paralelogramo. MF es paralelo a AG, y ese lado está en BAG.' }],
          queda: { dibuja: [{ poli: ['B', 'A', 'G'] }, { poli: ['B', 'M', 'F'] }] } }],
        cierre: { texto: `MF es a ${a - b} como BM es a BA. Con FN = ${b} se completa x.`, ec: ['MF = ', frac(String(p / k), String(L / k)), ` · ${a - b} = ${mf}`, '   ·   ', X, ` = ${mf} + ${b} = ${mf + b}`] },
        comprobar: () => casi(G.dist(ps.M, ps.N), mf + b) && casi(G.dist(ps.B, ps.M), p) && casi(ps.M[1], ps.N[1]) && casi(G.dist(ps.F, ps.N), b) && casi(G.dist(ps.B, ps.G), G.dist(ps.C, ps.D)) };
    } };

  // Cevianas AD y CM que se cortan en P. Por D, DE ∥ CM: BE : EM = BD : DC y AP : PD = AM : ME.
  const dosCevianas = { id: 'dos-cevianas', nombre: 'La paralela entre dos cevianas', dificil: true,
    senal: 'Dos cevianas se cruzan y piden un tramo de una de ellas.',
    regla: ['DE ∥ CM  ⇒  AP : PD = AM : ME'],
    generar(rng) {
      let p, q, u, v, am, me, pd, ap, ab, bd, ad, cos, g, B, C, A;
      do { [p, q] = rng.elegir([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [3, 4], [4, 3]]); u = rng.entero(1, 4); v = rng.entero(1, 5); me = u * q; am = rng.entero(2, 12); pd = rng.entero(2, 9); ap = am * pd / me; ab = am + u * (p + q); bd = v * p; ad = ap + pd; cos = (ab * ab + bd * bd - ad * ad) / (2 * ab * bd); g = Math.acos(cos) * 180 / Math.PI;
        B = O; C = [v * (p + q), 0]; A = Math.abs(cos) < 1 ? G.polar(O, ab, g) : [0, 0]; } while (!(Math.abs(cos) < 1) || !entero(ap) || ap === pd || am === u * (p + q) || am * p === u * q * (p + q) || g < 38 || g > 95 || G.angulo(A, C, B) < 35 || G.angulo(A, C, B) > 95 || G.angulo(B, A, C) < 38 || Math.min(u * p, u * q, am, pd, ap, bd, v * q) < 0.13 * Math.max(ab, v * (p + q)));
      const D = [bd, 0], M = G.entre(B, A, u * (p + q) / ab), E = G.entre(B, A, u * p / ab), ps = { A, B, C, D, M, E, P: G.corte(A, D, C, M), H: [A[0], 0] }, k = mcd(am, me);
      return { pide: 'AD y CM se cortan en P. Halla\u00a0x.', clave: `${p}-${q}-${u}-${am}-${pd}-${v}`,
        figura: { puntos: ps, dibujo: [{ seg: ['A', 'M'], largo: String(am) }, { seg: ['M', 'B'], largo: String(u * (p + q)) }, { seg: ['B', 'D'], largo: String(bd) }, { seg: ['D', 'C'], largo: String(v * q) }, { seg: ['C', 'A'] }, { seg: ['A', 'P'], largo: 'x' }, { seg: ['P', 'D'], largo: String(pd) }, { seg: ['C', 'M'] }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Por D, la paralela a CM', bien: true, dibuja: [{ seg: ['D', 'E'] }] },
            { texto: 'El segmento MD', dibuja: [{ seg: ['M', 'D'] }], porque: 'MD no es paralelo a ningún lado. Para usar el teorema de Thales falta una paralela.' },
            { texto: 'La altura AH', dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }], porque: 'La altura no está en los datos y no ayuda a comparar los tramos de AD.' }],
          queda: { dibuja: [{ seg: ['D', 'E'] }, { paralela: ['D', 'E'] }, { paralela: ['C', 'M'] }] } },
          { pregunta: '¿Cómo parte E al lado MB en el triángulo BMC?', opciones: [
            { texto: 'ME es a EB como CD es a DB', bien: true },
            { texto: 'ME es a EB como DB es a CD', porque: 'Los tramos se comparan en el mismo orden: ME y CD son los que tocan a la recta CM.' },
            { texto: 'E es el punto medio de MB', porque: 'Eso pasaría si D fuera el punto medio de BC, y sus dos tramos son distintos.' }],
          queda: { dibuja: [{ poli: ['B', 'M', 'C'] }, { seg: ['M', 'E'], largo: String(me) }] } },
          { pregunta: '¿En qué triángulo usas Thales otra vez?', opciones: [
            { texto: 'En AED, con PM paralela a DE', bien: true, dibuja: [{ poli: ['A', 'E', 'D'] }] },
            { texto: 'En ABD, con PM paralela a BD', dibuja: [{ poli: ['A', 'B', 'D'] }], porque: 'PM está sobre CM, que no es paralela a BD. Es paralela a DE.' },
            { texto: 'En ADC, con PC paralela a DC', dibuja: [{ poli: ['A', 'D', 'C'] }], porque: 'PC y DC se juntan en C, así que no son paralelas.' }],
          queda: { dibuja: [{ poli: ['A', 'E', 'D'] }] } }],
        cierre: { texto: `AP es a PD como AM es a ME, que mide ${me}.`, ec: [frac(X, String(pd)), ' = ', frac(String(am), String(me)), '   ·   ', X, ` = ${ap}`] },
        comprobar: () => casi(G.dist(ps.A, ps.P), ap) && casi(G.dist(ps.P, ps.D), pd) && casi(G.dist(ps.M, ps.E), me) && casi(G.angulo(ps.B, ps.E, ps.D), G.angulo(ps.B, ps.M, ps.C)) && k > 0 };
    } };

  // Cruzados: en un trapecio (dos bases) o escondidos en un paralelogramo (BE es solo una parte de BC).
  const cruzados = { id: 'triangulos-cruzados', nombre: 'Los triángulos cruzados',
    senal: 'Dos segmentos se cruzan entre dos lados paralelos.',
    regla: ['paralelas y cruce  ⇒  triángulos semejantes'],
    generar(rng) {
      if (rng.moneda()) {
        let a, c, m, n, g, A, B, C, D, P; do { a = rng.entero(4, 15); c = rng.entero(4, 15); m = rng.entero(3, 12); n = m * c / a; g = rng.entero(32, 60); C = [c, 0]; D = O; A = G.suma(C, G.polar(O, m + n, 180 - g)); B = G.suma(A, [a, 0]); } while (a === c || !entero(n) || n === m || Math.max(a, c) > 2.6 * Math.min(a, c) || m + n > 1.6 * Math.max(a, c) || m + n < 0.8 * Math.max(a, c) || G.angulo(A, D, C) < 38 || G.angulo(B, C, D) < 38);
        P = G.corte(A, C, B, D); const ps = { A, B, C, D, O: P };
        return { pide: 'AB y CD son paralelas. Halla\u00a0x.', clave: `t-${a}-${c}-${m}`,
          figura: { puntos: ps, dibujo: [{ seg: ['A', 'B'], largo: String(a) }, { seg: ['C', 'D'], largo: String(c) }, { seg: ['A', 'D'] }, { seg: ['B', 'C'] }, { seg: ['A', 'O'], largo: String(m) }, { seg: ['O', 'C'], largo: 'x' }, { seg: ['B', 'D'] }] },
          pasos: [
            { pregunta: '¿Qué triángulos son semejantes?', opciones: [
              { texto: 'ABO y CDO', bien: true, dibuja: [{ poli: ['A', 'B', 'O'] }, { poli: ['C', 'D', 'O'] }] },
              { texto: 'ADO y CBO', dibuja: [{ poli: ['A', 'D', 'O'] }, { poli: ['C', 'B', 'O'] }], porque: 'Tienen igual el ángulo en O, pero AD y BC no son paralelos: falta otro ángulo igual.' },
              { texto: 'ABO y ABC', dibuja: [{ poli: ['A', 'B', 'O'] }, { poli: ['A', 'B', 'C'] }], porque: 'Comparten el ángulo en A, pero no sabes si tienen otro ángulo igual.' }],
            queda: { dibuja: [{ poli: ['A', 'B', 'O'] }, { poli: ['C', 'D', 'O'] }] } },
            { pregunta: '¿Con qué lado hace pareja AO?', opciones: [
              { texto: 'Con CO', bien: true, dibuja: [{ seg: ['A', 'O'] }, { seg: ['C', 'O'] }] },
              { texto: 'Con DO', dibuja: [{ seg: ['A', 'O'] }, { seg: ['D', 'O'] }], porque: 'El ángulo A es igual al ángulo C, por alternos internos. La pareja de AO sale de C, no de D.' },
              { texto: 'Con CD', dibuja: [{ seg: ['A', 'O'] }, { seg: ['C', 'D'] }], porque: 'CD hace pareja con AB: los dos van frente al ángulo en O.' }],
            queda: { dibuja: [{ seg: ['A', 'O'] }, { seg: ['C', 'O'] }] } }],
          cierre: { texto: 'Los lados que hacen pareja están en la misma razón que las bases.', ec: [frac(X, String(m)), ' = ', frac(String(c), String(a)), '   ·   ', X, ` = ${n}`] },
          comprobar: () => casi(G.dist(ps.O, ps.C), n) && casi(G.dist(ps.A, ps.O), m) && casi(A[1], B[1]) };
      }
      let e, f, u, w, g, B, C, D, E; do { e = rng.entero(3, 10); f = rng.entero(2, 10); u = rng.entero(2, 9); w = u * (e + f) / e; g = rng.entero(28, 55); D = [e + f, 0]; B = G.suma(D, G.polar(O, u + w, 180 - g)); C = G.suma(B, [e + f, 0]); E = G.suma(B, [e, 0]); } while (!entero(w) || w === e + f || e === f || w > 3 * u || u + w > 1.5 * (e + f) || u + w < 0.75 * (e + f) || G.angulo(D, O, B) < 42 || G.angulo(D, O, B) > 120);
      const ps = { A: O, B, C, D, E, P: G.corte(O, E, B, D) };
      return { pide: 'ABCD es un paralelogramo. AE y BD se cortan en P. Halla\u00a0x.', clave: `p-${e}-${f}-${u}`,
        figura: { puntos: ps, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'E'], largo: String(e) }, { seg: ['E', 'C'], largo: String(f) }, { seg: ['C', 'D'] }, { seg: ['A', 'D'] }, { seg: ['A', 'E'] }, { seg: ['B', 'P'], largo: String(u) }, { seg: ['P', 'D'], largo: 'x' }] },
        pasos: [
          { pregunta: '¿Qué triángulos son semejantes?', opciones: [
            { texto: 'BEP y DAP', bien: true, dibuja: [{ poli: ['B', 'E', 'P'] }, { poli: ['D', 'A', 'P'] }] },
            { texto: 'BEP y BCD', dibuja: [{ poli: ['B', 'E', 'P'] }, { poli: ['B', 'C', 'D'] }], porque: 'Comparten el ángulo en B, pero EP no es paralelo a CD: falta otro ángulo igual.' },
            { texto: 'ABP y DAP', dibuja: [{ poli: ['A', 'B', 'P'] }, { poli: ['D', 'A', 'P'] }], porque: 'Comparten el lado AP, pero no sabes si tienen dos ángulos iguales.' }],
          queda: { dibuja: [{ poli: ['B', 'E', 'P'] }, { poli: ['D', 'A', 'P'] }] } },
          { pregunta: '¿Con qué lado hace pareja BP?', opciones: [
            { texto: 'Con DP', bien: true, dibuja: [{ seg: ['B', 'P'] }, { seg: ['D', 'P'] }] },
            { texto: 'Con AP', dibuja: [{ seg: ['B', 'P'] }, { seg: ['A', 'P'] }], porque: 'El ángulo en B es igual al ángulo en D, por alternos internos. La pareja de BP sale de D, no de A.' },
            { texto: 'Con AD', dibuja: [{ seg: ['B', 'P'] }, { seg: ['A', 'D'] }], porque: 'AD hace pareja con BE: los dos van frente al ángulo en P.' }],
          queda: { dibuja: [{ seg: ['B', 'P'] }, { seg: ['D', 'P'] }] } },
          { pregunta: '¿Cuánto mide AD?', opciones: [
            { texto: `${e + f}, igual que todo BC`, bien: true },
            { texto: `${e}, igual que BE`, porque: 'BE es solo una parte de BC. El lado opuesto a AD es BC completo.' },
            { texto: `${f}, igual que EC`, porque: 'EC es solo una parte de BC. El lado opuesto a AD es BC completo.' }],
          queda: { dibuja: [{ seg: ['A', 'D'], largo: String(e + f) }] } }],
        cierre: { texto: 'DP es a BP como AD es a BE.', ec: [frac(X, String(u)), ' = ', frac(String(e + f), String(e)), '   ·   ', X, ` = ${w}`] },
        comprobar: () => casi(G.dist(ps.P, ps.D), w) && casi(G.dist(ps.B, ps.P), u) && casi(G.dist(ps.A, ps.B), G.dist(ps.C, ps.D)) };
    } };

  // Lados BC, CA, AB con BD, AI e ID enteros (búsqueda exhaustiva hasta 40).
  const BISECTRICES = [[7, 6, 8], [7, 8, 6], [14, 12, 16], [14, 16, 12], [17, 24, 27], [17, 27, 24], [18, 12, 15], [18, 15, 12], [21, 18, 24], [21, 24, 18], [25, 14, 21], [25, 21, 14], [28, 15, 27], [28, 24, 32], [28, 27, 15], [28, 32, 24], [33, 16, 28], [33, 28, 16], [36, 24, 30], [36, 30, 24]];
  const dosBisectrices = { id: 'dos-bisectrices', nombre: 'El teorema de la bisectriz, dos veces',
    senal: 'Dos bisectrices de un triángulo se cortan, y dan sus tres lados.',
    regla: [frac('BD', 'DC'), ' = ', frac('AB', 'AC')],
    generar(rng) {
      const [a, b, c] = rng.elegir(BISECTRICES), ps = G.triangulo(a, b, c), bd = a * c / (b + c), dc = a - bd, pideId = rng.moneda(); ps.D = [bd, 0]; ps.I = G.incentro(ps.A, ps.B, ps.C);
      const ai = Math.round(G.dist(ps.A, ps.I)), id = Math.round(G.dist(ps.I, ps.D)), k = mcd(c, bd);
      return { pide: `AD y BI son bisectrices de los ángulos A y B, y BC mide ${a}. Halla\u00a0x.`, clave: `${a}-${b}-${c}-${pideId}`,
        figura: { puntos: ps, dibujo: [{ seg: ['A', 'B'], largo: String(c) }, { seg: ['B', 'D'] }, { seg: ['D', 'C'] }, { seg: ['C', 'A'], largo: String(b) }, { seg: ['A', 'I'], largo: pideId ? String(ai) : 'x' }, { seg: ['I', 'D'], largo: pideId ? 'x' : String(id) }, { seg: ['B', 'I'] }, { ang: ['B', 'A', 'I'] }, { ang: ['I', 'A', 'C'] }, { ang: ['A', 'B', 'I'], raya: 2 }, { ang: ['I', 'B', 'D'], raya: 2 }] },
        pasos: [
          { pregunta: '¿Dónde usas primero el teorema de la bisectriz?', opciones: [
            { texto: 'En ABC, con AD', bien: true, dibuja: [{ poli: ['A', 'B', 'C'] }] },
            { texto: 'En ABD, con BI', dibuja: [{ poli: ['A', 'B', 'D'] }], porque: 'Ahí está x, pero todavía no conoces BD. Primero hay que hallarlo.' },
            { texto: 'En ABI, con AI', dibuja: [{ poli: ['A', 'B', 'I'] }], porque: 'En ABI, AI es un lado: no parte ningún ángulo del triángulo.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C'] }] } },
          { pregunta: `BC mide ${a}. ¿Cuánto mide BD?`, opciones: [
            { texto: `${bd}: BD es a DC como ${c} es a ${b}`, bien: true },
            { texto: `${dc}: BD es a DC como ${b} es a ${c}`, porque: 'Cada tramo va con el lado que lo toca: BD va con AB y DC va con AC.' },
            { texto: `${dec(a / 2)}: D es el punto medio de BC`, porque: 'La bisectriz parte el ángulo en mitades. El lado BC queda en mitades solo si AB y AC son iguales.' }],
          queda: { dibuja: [{ seg: ['B', 'D'], largo: String(bd) }] } },
          { pregunta: '¿En qué triángulo usas la bisectriz BI?', opciones: [
            { texto: 'En ABD', bien: true, dibuja: [{ poli: ['A', 'B', 'D'] }] },
            { texto: 'En ABC', dibuja: [{ poli: ['A', 'B', 'C'] }], porque: 'En ABC, la bisectriz de B llega hasta AC. Ese punto no está en los datos.' },
            { texto: 'En BIC', dibuja: [{ seg: ['I', 'C'] }, { poli: ['B', 'I', 'C'] }], porque: 'En BIC, BI es un lado: no parte ningún ángulo del triángulo.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'D'] }] } }],
        cierre: { texto: 'En ABD, BI es bisectriz de B: AI es a ID como AB es a BD.', ec: [frac(pideId ? String(ai) : X, pideId ? X : String(id)), ' = ', frac(String(c), String(bd)), '   ·   ', X, ` = ${pideId ? id : ai}`] },
        comprobar: () => casi(G.dist(ps.A, ps.I), ai) && casi(G.dist(ps.I, ps.D), id) && casi(ai / id, c / bd) && k > 0 };
    } };

  const cuadradoInscrito = { id: 'cuadrado-inscrito', nombre: 'El triángulo de arriba del cuadrado',
    senal: 'Un cuadrado o un rectángulo se apoya en la base de un triángulo.',
    regla: ['MN ∥ BC  ⇒  AMN ∼ ABC'],
    generar(rng) {
      const doble = rng.entero(1, 3) === 1; let b, h, x; do { b = rng.entero(6, 40); h = rng.entero(6, 40); x = b * h / (doble ? 2 * h + b : b + h); } while (!entero(x) || b > 2.2 * h || h > 1.6 * b || x < 3 || 2 * x === h);
      const u = b * rng.elegir([0.3, 0.38, 0.62, 0.7]), A = [u, h], B = O, C = [b, 0], t = (h - x) / h, M = G.entre(A, B, t), N = G.entre(A, C, t), k = mcd(b, h);
      const ps = { A, B, C, M, N, P: [M[0], 0], Q: [N[0], 0], H: [u, 0], K: [u, x], R: [b / 2, 0] };
      return { pide: `La altura que sale de A mide ${h}. MNQP es un ${doble ? 'rectángulo y MN es el doble de MP' : 'cuadrado'}. Halla\u00a0x.`, clave: `${b}-${h}-${doble}`,
        figura: { puntos: ps, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'], largo: String(b) }, { seg: ['A', 'C'] }, { seg: ['M', 'N'] }, { seg: ['M', 'P'], largo: 'x' }, { seg: ['N', 'Q'] }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La altura AH', bien: true, dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }] },
            { texto: 'La mediana AR', dibuja: [{ seg: ['A', 'R'] }], porque: 'AR parte BC en mitades, pero no sabes cuánto mide. El dato que falta usar es la altura.' },
            { texto: 'La diagonal PN', dibuja: [{ seg: ['P', 'N'] }], porque: 'PN queda adentro y no relaciona esa figura con las medidas del triángulo.' }],
          queda: { dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }, { punto: 'K' }] } },
          { pregunta: '¿Qué triángulo es semejante a ABC?', opciones: [
            { texto: 'AMN, porque MN y BC son paralelos', bien: true, dibuja: [{ poli: ['A', 'M', 'N'] }] },
            { texto: 'BPM, porque comparte el ángulo B', dibuja: [{ poli: ['B', 'P', 'M'] }], porque: 'Un ángulo no basta. BPM tiene un ángulo recto en P, y nada dice que ABC tenga uno.' },
            { texto: 'AKN, porque comparte la altura', dibuja: [{ poli: ['A', 'K', 'N'] }], porque: 'AKN es semejante a AHC, que es solo una parte de ABC.' }],
          queda: { dibuja: [{ poli: ['A', 'M', 'N'] }] } },
          { pregunta: '¿Cuánto mide AK, la altura de AMN?', opciones: [
            { texto: `${h} − x`, bien: true },
            { texto: `${h}, igual que AH`, porque: `AH llega hasta la base. AK termina en MN, que está a una distancia x de BC.` },
            { texto: 'x, igual que KH', porque: 'K no tiene por qué ser el punto medio de la altura. KH mide x y AK es lo que queda.' }],
          queda: { dibuja: [{ seg: ['A', 'K'] }] } }],
        cierre: { texto: doble ? 'Las bases MN y BC están en la misma razón que las alturas. MN mide 2x.' : 'Las bases MN y BC están en la misma razón que las alturas. MN mide x.', ec: [frac(doble ? ['2', X] : X, String(b)), ' = ', frac([`${h} − `, X], String(h)), '   ·   ', X, ` = ${x}`] },
        comprobar: () => casi(G.dist(ps.M, ps.P), x) && casi(G.dist(ps.M, ps.N), doble ? 2 * x : x) && casi(ps.M[1], ps.N[1]) && casi(G.dist(ps.M, G.pie(ps.M, A, B)), 0) && k > 0 };
    } };

  // Antiparalela: ABD ∼ ACB (con el lado AB común) o ADE ∼ ACB. En la primera AD va con AB; en la segunda, con AC.
  const antiparalela = { id: 'antiparalela', nombre: 'El ángulo común sin paralelas',
    senal: 'Dos triángulos comparten un ángulo y tienen otro ángulo igual, pero no hay paralelas.',
    regla: ['frente a ángulos iguales van los lados en pareja'],
    generar(rng) {
      if (rng.moneda()) {
        const [d, c, l] = rng.elegir([[4, 5, 6], [2, 6, 4], [3, 9, 6], [4, 12, 8], [5, 15, 10], [8, 10, 12], [9, 7, 12], [6, 18, 12], [9, 16, 15], [16, 9, 20], [8, 24, 16], [12, 15, 18]]), pideD = rng.moneda();
        let g, A = O, C = [d + c, 0], B; do { g = rng.entero(38, 88); B = G.polar(A, l, g); } while (G.angulo(A, C, B) < 24 || G.angulo(A, B, C) < 40);
        const ps = { A, B, C, D: [d, 0] };
        return { pide: 'Los dos ángulos marcados miden igual. Halla\u00a0x.', clave: `b-${d}-${c}-${pideD}`,
          figura: { puntos: ps, dibujo: [{ seg: ['A', 'B'], largo: pideD ? String(l) : 'x' }, { seg: ['B', 'C'] }, { seg: ['A', 'D'], largo: String(d) }, { seg: ['D', 'C'], largo: pideD ? 'x' : String(c) }, { seg: ['B', 'D'] }, { ang: ['A', 'B', 'D'], raya: 2 }, { ang: ['A', 'C', 'B'], raya: 2 }] },
          pasos: [
            { pregunta: '¿Qué triángulos son semejantes?', opciones: [
              { texto: 'ABD y ACB, con el ángulo A común', bien: true, dibuja: [{ poli: ['A', 'B', 'D'] }, { poli: ['A', 'C', 'B'] }] },
              { texto: 'ABD y DBC, con el lado BD común', dibuja: [{ poli: ['A', 'B', 'D'] }, { poli: ['D', 'B', 'C'] }], porque: 'Tienen los ángulos marcados, pero no sabes si hay otro par de ángulos iguales.' },
              { texto: 'DBC y ABC, con el ángulo C común', dibuja: [{ poli: ['D', 'B', 'C'] }, { poli: ['A', 'B', 'C'] }], porque: 'El ángulo marcado en B no es del triángulo DBC: es del triángulo ABD.' }],
            queda: { dibuja: [{ poli: ['A', 'C', 'B'] }, { poli: ['A', 'B', 'D'] }] } },
            { pregunta: '¿Con qué lado del triángulo grande va AD?', opciones: [
              { texto: 'Con AB', bien: true, dibuja: [{ seg: ['A', 'D'] }, { seg: ['A', 'B'] }] },
              { texto: 'Con AC', dibuja: [{ seg: ['A', 'C'] }], porque: 'Están en la misma recta, pero eso no los hace pareja. AD va frente al ángulo marcado, y frente al otro marcado está AB.' },
              { texto: 'Con BC', dibuja: [{ seg: ['A', 'D'] }, { seg: ['B', 'C'] }], porque: 'BC va frente al ángulo A. En el triángulo chico, su pareja es BD.' }],
            queda: { dibuja: [{ seg: ['A', 'D'] }] } },
            { pregunta: '¿Con qué lado del triángulo grande va AB?', opciones: [
              { texto: 'Con AC, el lado completo', bien: true },
              { texto: 'Con AB: es el mismo segmento', porque: 'AB está en los dos triángulos, pero en cada uno ocupa un lugar distinto. En el grande ya hace pareja con AD.' },
              { texto: 'Con DC, lo que queda de AC', porque: 'DC no es lado de ninguno de los dos triángulos. El lado del grande es AC.' }] }],
          cierre: { texto: 'Por la semejanza, AB es a AC como AD es a AB. Al multiplicar en cruz, AB aparece dos veces.', ec: pideD ? [{ sup: [String(l), '2'] }, ` = ${d} · (${d} + `, X, ')', '   ·   ', X, ` = ${c}`] : [{ sup: [X, '2'] }, ` = ${d} · (${d} + ${c}) = ${l * l}`, '   ·   ', X, ` = ${l}`] },
          comprobar: () => Math.abs(G.angulo(ps.A, ps.B, ps.D) - G.angulo(ps.A, ps.C, ps.B)) < 1e-6 && casi(G.dist(ps.A, ps.B), l) && casi(G.dist(ps.D, ps.C), c) };
      }
      let d, m, e, n, g, B, C, D, E; do { d = rng.entero(3, 10); m = rng.entero(2, 12); e = rng.entero(3, 12); n = d * (d + m) / e - e; g = rng.entero(42, 80); B = G.polar(O, d + m, g); C = [e + n, 0]; D = G.polar(O, d, g); E = [e, 0]; } while (!entero(n) || n < 4 || n < 0.45 * e || d === e || e + n === d + m || n > 14 || m === n || G.angulo(O, C, B) < 32 || G.angulo(O, B, C) < 32 || G.angulo(O, D, E) < 32 || Math.abs(G.angulo(O, D, E) - G.angulo(O, B, C)) < 12);
      const ps = { A: O, B, C, D, E }; n = Math.round(n);
      return { pide: 'Los dos ángulos marcados miden igual. Halla\u00a0x.', clave: `d-${d}-${m}-${e}`,
        figura: { puntos: ps, dibujo: [{ seg: ['A', 'D'], largo: String(d) }, { seg: ['D', 'B'], largo: String(m) }, { seg: ['A', 'E'], largo: String(e) }, { seg: ['E', 'C'], largo: 'x' }, { seg: ['B', 'C'] }, { seg: ['D', 'E'] }, { ang: ['A', 'D', 'E'], raya: 2 }, { ang: ['A', 'C', 'B'], raya: 2 }] },
        pasos: [
          { pregunta: '¿Qué otro par de ángulos iguales hay?', opciones: [
            { texto: 'El ángulo A, que es de los dos triángulos', bien: true, dibuja: [{ ang: ['D', 'A', 'E'] }] },
            { texto: 'Los ángulos ADE y ABC, como con paralelas', dibuja: [{ ang: ['A', 'D', 'E'] }, { ang: ['A', 'B', 'C'] }], porque: 'Eso pide que DE y BC sean paralelas. Aquí ADE es igual al ángulo C, no al ángulo B.' },
            { texto: 'Los ángulos ADE y AED, como en un isósceles', dibuja: [{ ang: ['A', 'D', 'E'] }, { ang: ['A', 'E', 'D'] }], porque: 'Eso pide que AD y AE sean iguales, y sus medidas son distintas.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C'] }, { poli: ['A', 'D', 'E'] }, { ang: ['D', 'A', 'E'] }] } },
          { pregunta: '¿Con qué lado del triángulo grande va AD?', opciones: [
            { texto: 'Con AC', bien: true, dibuja: [{ seg: ['A', 'D'] }, { seg: ['A', 'C'] }] },
            { texto: 'Con AB', dibuja: [{ seg: ['A', 'B'] }], porque: 'Están en la misma recta, pero eso no los hace pareja. AD une el ángulo A con el marcado, igual que AC.' },
            { texto: 'Con BC', dibuja: [{ seg: ['A', 'D'] }, { seg: ['B', 'C'] }], porque: 'BC va frente al ángulo A. En el triángulo chico, su pareja es DE.' }],
          queda: { dibuja: [{ seg: ['A', 'D'] }, { seg: ['A', 'C'] }] } },
          { pregunta: '¿Qué igualdad queda?', opciones: [
            { texto: 'AD · AB = AE · AC', bien: true },
            { texto: 'AD · AC = AE · AB', porque: 'Esa sale de emparejar AD con AB, como si DE fuera paralela a BC.' },
            { texto: 'AD · DB = AE · EC', porque: 'DB y EC no son lados de ninguno de los dos triángulos. Van los lados completos, AB y AC.' }] }],
        cierre: { texto: 'Los productos usan los lados completos, desde A.', ec: [`${d} · ${d + m} = ${e} · (${e} + `, X, ')', '   ·   ', X, ` = ${n}`] },
        comprobar: () => Math.abs(G.angulo(ps.A, ps.D, ps.E) - G.angulo(ps.A, ps.C, ps.B)) < 1e-6 && casi(G.dist(ps.E, ps.C), n) && casi(G.dist(ps.A, ps.B), d + m) };
    } };

  // Paralelas a los tres lados por P: tres triángulos semejantes a ABC, con razones r/s sobre la base BC.
  const porUnPunto = { id: 'paralelas-por-un-punto', nombre: 'Tres paralelas por un punto',
    senal: 'Por un punto interior pasan paralelas a los tres lados y dan áreas.',
    regla: ['FP + DE + PK = BC'],
    generar(rng) {
      let c, a, b; do [c, a, b] = [0, 0, 0].map(() => rng.entero(2, 6)); while (a === b || b === c || a === c || a + b + c > 13);
      const s = a + b + c, al = a / s, be = b / s, ga = c / s, L0 = 10, tr = { A: [rng.elegir([3.4, 4.2, 5.8, 6.6]), rng.elegir([8.4, 9.2])], B: O, C: [L0, 0] }, m = (x, y, z) => G.suma(G.suma(G.por(tr.A, x), G.por(tr.B, y)), G.por(tr.C, z));
      const ps = { ...tr, P: m(al, be, ga), D: m(0, 1 - ga, ga), E: m(0, be, 1 - be), F: m(al, 1 - al, 0), K: m(al, 0, 1 - al), L: m(1 - be, be, 0), J: m(1 - ga, 0, ga) };
      const cen = (x, y, z) => G.por(G.suma(G.suma(ps[x], ps[y]), ps[z]), 1 / 3); ps.T1 = cen('P', 'D', 'E'); ps.T2 = cen('F', 'P', 'L'); ps.T3 = cen('P', 'K', 'J');
      const k = n => `${n}k`;
      return { pide: 'Por P pasan paralelas a los tres lados. Los números son áreas. Halla el área de ABC.', clave: `${c}-${a}-${b}`,
        figura: { puntos: ps, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'A'] }, { seg: ['F', 'K'] }, { seg: ['D', 'J'], sinPuntos: true }, { seg: ['E', 'L'], sinPuntos: true }, { punto: 'D' }, { punto: 'E' }, { punto: 'P' }, { texto: String(a * a), en: 'T1' }, { texto: String(c * c), en: 'T2' }, { texto: String(b * b), en: 'T3' }] },
        pasos: [
          { pregunta: '¿Qué tienen en común los tres triángulos chicos?', opciones: [
            { texto: 'Son semejantes a ABC', bien: true },
            { texto: 'Son iguales entre sí', porque: 'Tienen los mismos ángulos, pero sus áreas son distintas.' },
            { texto: 'Tienen la misma altura', porque: 'Sus alturas son distintas: el triángulo de mayor área también es el más alto.' }],
          queda: { dibuja: [{ poli: ['P', 'D', 'E'] }, { poli: ['F', 'P', 'L'] }, { poli: ['P', 'K', 'J'] }] } },
          { pregunta: '¿En qué razón están FP, DE y PK?', opciones: [
            { texto: `Como ${c}, ${a} y ${b}, las raíces`, bien: true },
            { texto: `Como ${c * c}, ${a * a} y ${b * b}, las áreas`, porque: 'Si los lados están en razón k, las áreas están en razón k². Para volver a los lados se saca la raíz.' },
            { texto: 'Como 1, 1 y 1: son iguales', porque: 'Si fueran iguales, los tres triángulos tendrían la misma área.' }],
          queda: { dibuja: [{ seg: ['F', 'P'], largo: k(c) }, { seg: ['D', 'E'], largo: k(a) }, { seg: ['P', 'K'], largo: k(b) }] } },
          { pregunta: '¿Qué segmento de BC mide igual que FP?', opciones: [
            { texto: 'BD', bien: true, dibuja: [{ seg: ['B', 'D'] }] },
            { texto: 'DE', dibuja: [{ seg: ['D', 'E'] }], porque: 'DE es la base de otro triángulo. El paralelogramo que tiene a FP como lado es BFPD.' },
            { texto: 'EC', dibuja: [{ seg: ['E', 'C'] }], porque: 'EC está en el paralelogramo EPKC, así que mide igual que PK.' }],
          queda: { dibuja: [{ seg: ['B', 'D'], largo: k(c) }, { seg: ['E', 'C'], largo: k(b) }] } }],
        cierre: { texto: `BC mide ${c}k + ${a}k + ${b}k = ${s}k. El área de ABC es el cuadrado de ${s}.`, ec: ['S = ', { sup: [`(${c} + ${a} + ${b})`, '2'] }, ` = ${s * s}`] },
        comprobar: () => { const area = (x, y, z) => { const u = G.resta(ps[y], ps[x]), v = G.resta(ps[z], ps[x]); return Math.abs(u[0] * v[1] - u[1] * v[0]) / 2; }, S = area('A', 'B', 'C'); return casi(area('P', 'D', 'E') / S, a * a / (s * s)) && casi(area('F', 'P', 'L') / S, c * c / (s * s)) && casi(area('P', 'K', 'J') / S, b * b / (s * s)) && casi(G.dist(ps.F, ps.P), G.dist(ps.B, ps.D)); } };
    } };

  return { unidad: 'geometria.proporcionalidad-y-semejanza', familias: [cruzados, dosBisectrices, paralelaMedio, cuadradoInscrito, antiparalela, dosCevianas, porUnPunto] };
});
