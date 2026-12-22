/* «Ver el camino» de trigonometria.circunferencia-trigonometrica (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino;
  const R = Math.PI / 180, ROM = ['I', 'II', 'III', 'IV'];
  const igual = (a, b) => Math.abs(a - b) < 1e-6;
  const FN = { sen: g => Math.sin(g * R), cos: g => Math.cos(g * R), tan: g => Math.tan(g * R), sec: g => 1 / Math.cos(g * R), csc: g => 1 / Math.sin(g * R) };
  const F = (n, d) => ({ frac: [n, d] });
  const area = (...l) => Math.abs(l.reduce((s, P, i) => { const Q = l[(i + 1) % l.length]; return s + P[0] * Q[1] - P[1] * Q[0]; }, 0)) / 2;
  // El largo de una línea, escrito con θ: sale positivo en ese cuadrante. L('sen', 230) → −sen θ
  const L = (f, g) => `${FN[f](g) < 0 ? '−' : ''}${f} θ`, LV = (f, g) => Math.abs(FN[f](g));
  const pa = t => (t.startsWith('−') ? `(${t})` : t);
  const EJE = { A: [1, 0], B: [0, 1], 'A′': [-1, 0], 'B′': [0, -1] };
  const dondeEsta = (f, g) => (f === 'sen' ? (FN.sen(g) > 0 ? 'arriba' : 'abajo') : (FN.cos(g) > 0 ? 'a la derecha' : 'a la izquierda'));
  // La C.T. con sus ejes: O, el radio 1, y P en el extremo del arco θ. No gira: los signos dependen de los ejes.
  function ct(g, puntos, dibujo, borde = 1.18) {
    return { gira: false, refleja: false,
      puntos: { O: [0, 0], ...EJE, P: G.polar([0, 0], 1, g), Ex: [-borde, 0], Fx: [borde, 0], Ey: [0, -borde], Fy: [0, borde], Lx: [borde + 0.06, 0.12], Ly: [0.12, borde + 0.06], ...puntos },
      dibujo: [{ recta: ['Ex', 'Fx'], sinPuntos: true }, { recta: ['Ey', 'Fy'], sinPuntos: true }, { texto: 'x', en: 'Lx' }, { texto: 'y', en: 'Ly' }, { circ: ['O', 1] }, { punto: 'O' }, { punto: 'P' }, ...dibujo] };
  }
  const ELARCO = 'P es el extremo del arco θ en la C.T.';

  // ---------- 1. Base en un eje ----------
  const base = { id: 'base-en-un-eje', nombre: 'La base está en un eje',
    senal: 'Un triángulo de la C.T. tiene un lado sobre un eje, y el otro vértice es P.',
    regla: ['altura = largo de sen θ o de cos θ, siempre positivo'],
    generar(rng) {
      const k = rng.entero(0, 3), g = 90 * k + rng.entero(28, 62), enX = rng.moneda(), doble = rng.moneda();
      const f = enX ? 'sen' : 'cos', o = enX ? 'cos' : 'sen', V = enX ? (doble ? ['A', 'A′'] : ['O', rng.elegir(['A', 'A′'])]) : (doble ? ['B', 'B′'] : ['O', rng.elegir(['B', 'B′'])]);
      const tri = V[0] + V[1] + 'P', P = G.polar([0, 0], 1, g), H = enX ? [P[0], 0] : [0, P[1]], K = enX ? [0, P[1]] : [P[0], 0], h = L(f, g), otroSigno = h.startsWith('−') ? h.slice(1) : `−${h}`, b = doble ? 2 : 1;
      return { pide: `${ELARCO} Halla el área del triángulo ${tri}.`, clave: `${tri}-${g}`,
        figura: ct(g, { H, K }, [{ seg: [V[0], V[1]] }, { seg: [V[1], 'P'] }, { seg: ['P', V[0]] }]),
        pasos: [
          { pregunta: `Con base ${V[0]}${V[1]}, ¿qué trazas para tener la altura?`, opciones: [
            { texto: `La perpendicular desde P al eje ${enX ? 'x' : 'y'}`, bien: true, dibuja: [{ seg: ['P', 'H'] }] },
            { texto: `La perpendicular desde P al eje ${enX ? 'y' : 'x'}`, dibuja: [{ seg: ['P', 'K'] }], porque: `La base está en el eje ${enX ? 'x' : 'y'}, y ese segmento es paralelo a ella.` },
            doble ? { texto: 'El radio que une el centro O con P', dibuja: [{ seg: ['O', 'P'] }], porque: 'El radio llega inclinado a la base, y la altura forma 90° con ella.' }
              : { texto: 'La tangente a la circunferencia en el punto P', dibuja: [{ seg: ['P', 'Q'], sinPuntos: true }], porque: 'La tangente forma 90° con el radio OP, no con la base.' }],
          queda: { dibuja: [{ seg: ['P', 'H'] }, { recto: ['P', 'H', 'O'] }] } },
          { pregunta: '¿Cuánto mide esa altura?', opciones: [
            { texto: h, bien: true },
            { texto: otroSigno, porque: `En el cuadrante ${ROM[k]}, ${f} θ es ${FN[f](g) < 0 ? 'negativo' : 'positivo'}, y así escrita la altura saldría negativa.` },
            { texto: L(o, g), porque: `${o === 'cos' ? 'El coseno' : 'El seno'} mide la distancia de P al otro eje.` }],
          queda: { dibuja: [{ seg: ['P', 'H'], largo: h }] } },
          { pregunta: `¿Cuánto mide la base ${V[0]}${V[1]}?`, opciones: [
            { texto: doble ? '2, porque es un diámetro' : '1, porque es un radio', bien: true },
            { texto: doble ? '1, porque es un radio' : '2, porque es un diámetro', porque: doble ? 'Va de un lado al otro de la circunferencia: son dos radios.' : 'Va del centro al borde, y eso es un solo radio.' },
            { texto: `${L(o, g)}, según dónde esté P`, porque: 'La base no se mueve con P: sus extremos son puntos fijos.' }] }],
        cierre: { texto: `P está ${dondeEsta(f, g)}${FN[f](g) < 0 ? `: ${f} θ es negativo, y con el signo menos el largo sale positivo` : ` y ${f} θ es positivo: ya es el largo`}.`, ec: ['área = ', F(doble ? `2 · ${pa(h)}` : h, '2'), ...(doble ? [` = ${h}`] : [])] },
        comprobar: () => igual(area(...V.map(v => v === 'O' ? [0, 0] : EJE[v]), P), b * LV(f, g) / 2) };
    } };

  // Los dos extremos de eje que rodean a P: q = cuadrante de P (0 a 3).
  const vecinos = k => [FN.cos(45 + 90 * k) > 0 ? 'A' : 'A′', FN.sen(45 + 90 * k) > 0 ? 'B' : 'B′'];

  // Dónde se escriben los largos de las dos distancias: al otro lado de cada eje, donde no hay trazos.
  const alLado = P => ({ Ts: [P[0], -Math.sign(P[1]) * 0.17], Tc: [-Math.sign(P[0]) * 0.36, P[1]] });

  // ---------- 2. Cuadrilátero con vértice en O ----------
  const suma = { id: 'parte-con-el-radio', nombre: 'Parte la figura con el radio',
    senal: 'Un cuadrilátero de la C.T. tiene un vértice en O, dos en los ejes y el otro en P.',
    regla: ['área = área de un triángulo + área del otro'],
    generar(rng) {
      const k = rng.entero(0, 3), g = 90 * k + rng.entero(35, 55), [X, Y] = vecinos(k), P = G.polar([0, 0], 1, g), s = L('sen', g), c = L('cos', g);
      const s2 = s.startsWith('−') ? s.slice(1) : `−${s}`;
      return { pide: `${ELARCO} Halla el área del cuadrilátero O${X}P${Y}.`, clave: `${g}`,
        figura: ct(g, { H: [P[0], 0], K: [0, P[1]], ...alLado(P) }, [{ seg: ['O', X] }, { seg: [X, 'P'] }, { seg: ['P', Y] }, { seg: [Y, 'O'] }]),
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El radio OP', bien: true, dibuja: [{ seg: ['O', 'P'] }] },
            { texto: `El segmento ${X}${Y}`, dibuja: [{ seg: [X, Y] }], porque: `El triángulo O${X}${Y} sale fácil, pero el otro no tiene ningún lado en los ejes.` },
            { texto: 'La tangente en P', dibuja: [{ seg: ['Q', 'Q2'], sinPuntos: true }], porque: 'La tangente queda fuera de la figura y no la parte.' }],
          queda: { dibuja: [{ seg: ['O', 'P'] }, { poli: ['O', X, 'P'] }] } },
          { pregunta: `En el triángulo O${X}P, ¿cuánto mide la altura sobre O${X}?`, opciones: [
            { texto: s, bien: true },
            { texto: c, porque: `Esa es la distancia de P al eje y. O${X} está en el eje x.` },
            { texto: s2, porque: `En el cuadrante ${ROM[k]} eso sale negativo, y una altura es un largo.` }],
          queda: { dibuja: [{ seg: ['P', 'H'], sinPuntos: true }, { texto: s, en: 'Ts' }] } },
          { pregunta: `Y en el triángulo O${Y}P, ¿cuál es la altura sobre O${Y}?`, opciones: [
            { texto: `La distancia de P al eje y: ${c}`, bien: true, dibuja: [{ seg: ['P', 'K'] }] },
            { texto: `La distancia de P al eje x: ${s}`, dibuja: [{ seg: ['P', 'H'] }], porque: `Esa sirve para la base O${X}. Ahora la base está en el eje y.` },
            { texto: 'La distancia de P al centro: 1', dibuja: [{ seg: ['O', 'P'] }], porque: 'OP es un lado de este triángulo, y no forma 90° con la base.' }],
          queda: { dibuja: [{ seg: ['P', 'K'], sinPuntos: true }, { texto: c, en: 'Tc' }] } }],
        cierre: { texto: 'Las dos bases son radios y miden 1.', ec: ['área = ', F(s, '2'), ' + ', F(c, '2')] },
        comprobar: () => igual(area([0, 0], EJE[X], P, EJE[Y]), (LV('sen', g) + LV('cos', g)) / 2) };
    } };

  // ---------- 3. El centro queda adentro ----------
  const adentro = { id: 'une-o-con-los-vertices', nombre: 'Une O con los tres vértices',
    senal: 'Un triángulo tiene el centro O adentro y ningún lado sobre los ejes.',
    regla: ['un triángulo = tres triángulos con vértice en O'],
    generar(rng) {
      const k = rng.entero(0, 3), g = 90 * k + rng.entero(35, 55), [X, Y] = vecinos((k + 2) % 4), P = G.polar([0, 0], 1, g), s = L('sen', g), c = L('cos', g);
      const M = G.pie(P, EJE[X], EJE[Y]);
      return { pide: `${ELARCO} Halla el área del triángulo ${X}${Y}P.`, clave: `${g}`,
        figura: ct(g, { M, H: [P[0], 0], K: [0, P[1]], ...alLado(P) }, [{ seg: [X, Y] }, { seg: [Y, 'P'] }, { seg: ['P', X] }]),
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: `O${X}, O${Y} y OP`, bien: true, dibuja: [{ seg: ['O', X] }, { seg: ['O', Y] }, { seg: ['O', 'P'] }] },
            { texto: `La altura desde P a ${X}${Y}`, dibuja: [{ seg: ['P', 'M'] }], porque: `Esa altura no es una línea de la C.T.: no cae sobre un eje.` },
            { texto: 'La tangente en P', dibuja: [{ seg: ['Q', 'Q2'], sinPuntos: true }], porque: 'La tangente queda fuera del triángulo y no lo parte.' }],
          queda: { dibuja: [{ seg: ['O', X] }, { seg: ['O', Y] }, { seg: ['O', 'P'] }] } },
          { pregunta: '¿Qué pedazo no depende de θ?', opciones: [
            { texto: `O${X}${Y}, con dos radios que forman 90°`, bien: true, dibuja: [{ poli: ['O', X, Y] }] },
            { texto: `O${X}P, con dos radios y una cuerda`, dibuja: [{ poli: ['O', X, 'P'] }], porque: 'P se mueve con θ, y la altura de este triángulo cambia.' },
            { texto: `O${Y}P, con dos radios y una cuerda`, dibuja: [{ poli: ['O', Y, 'P'] }], porque: 'P se mueve con θ, y la altura de este triángulo cambia.' }],
          queda: { dibuja: [{ poli: ['O', X, Y] }] } },
          { pregunta: '¿Qué alturas usas en los otros dos?', opciones: [
            { texto: 'Las distancias de P a los dos ejes', bien: true, dibuja: [{ seg: ['P', 'H'] }, { seg: ['P', 'K'] }] },
            { texto: `Los lados P${X} y P${Y} del triángulo`, dibuja: [{ seg: ['P', X] }, { seg: ['P', Y] }], porque: 'Esos lados llegan inclinados a los ejes, donde están las bases.' },
            { texto: 'El radio OP, que es común a los dos', dibuja: [{ seg: ['O', 'P'] }], porque: 'OP es un lado de los dos, pero no forma 90° con ninguna de las bases.' }],
          queda: { dibuja: [{ seg: ['P', 'H'], sinPuntos: true }, { texto: s, en: 'Ts' }, { seg: ['P', 'K'], sinPuntos: true }, { texto: c, en: 'Tc' }] } }],
        cierre: { texto: 'Las tres bases son radios y miden 1. Los signos hacen que cada largo salga positivo.', ec: ['área = ', F('1', '2'), ' + ', F(s, '2'), ' + ', F(c, '2')] },
        comprobar: () => igual(area(EJE[X], EJE[Y], P), (1 + LV('sen', g) + LV('cos', g)) / 2) };
    } };

  // ---------- 4. La línea tangente ----------
  const tangente = { id: 'prolonga-op', nombre: 'Prolonga OP hasta la tangente en A',
    senal: 'Está la recta tangente a la C.T. en A, y se usa la recta OP.',
    regla: ['AT = largo de tan θ'],
    generar(rng) {
      const k = rng.entero(0, 3), g = 90 * k + (k % 2 ? 90 - rng.entero(28, 56) : rng.entero(28, 56)), der = k === 0 || k === 3, t = FN.tan(g), P = G.polar([0, 0], 1, g), l = L('tan', g);
      const V0 = -1.55, V1 = 1.55, T = [1, t], lejos = G.por(P, der ? -1.5 : 1.5), otro = l.startsWith('−') ? l.slice(1) : `−${l}`;
      return { pide: 'P es el extremo del arco θ. La recta OP corta en T a la tangente en A. Halla el área de OAT.', clave: `${g}`,
        figura: ct(g, { V0: [1, V0], V1: [1, V1], T, Z: lejos, W: [1, P[1]] }, [{ recta: ['V0', 'V1'], sinPuntos: true }, { seg: ['O', 'P'] }, { punto: 'A' }]),
        pasos: [
          { pregunta: '¿Dónde está T?', opciones: [
            { texto: der ? 'Se prolonga OP más allá de P' : 'Se prolonga PO más allá de O', bien: true, dibuja: [{ seg: der ? ['P', 'T'] : ['O', 'T'] }] },
            { texto: der ? 'Se prolonga PO más allá de O' : 'Se prolonga OP más allá de P', dibuja: [{ seg: der ? ['O', 'Z'] : ['P', 'Z'], sinPuntos: true }], porque: 'Por ese lado la recta se aleja de la tangente en A y no la corta.' },
            { texto: 'Se traza desde P una horizontal', dibuja: [{ seg: ['P', 'W'], sinPuntos: true }], porque: 'Esa horizontal lleva la altura de P, que es el seno. T está en la recta OP.' }],
          queda: { dibuja: [{ seg: der ? ['P', 'T'] : ['O', 'T'] }, { punto: 'T' }] } },
          { pregunta: '¿Qué base y qué altura usas en OAT?', opciones: [
            { texto: 'OA y AT, que forman 90° en A', bien: true },
            { texto: 'OA y OT, que salen las dos de O', porque: 'En O no hay un ángulo recto: OT llega inclinado a la base.' },
            { texto: 'OP y AT, que ya están en el dibujo', porque: 'OP está en la recta OT, y esa recta no forma 90° con AT.' }],
          queda: { dibuja: [{ poli: ['O', 'A', 'T'] }, { recto: ['O', 'A', 'T'] }] } },
          { pregunta: '¿Cuánto mide AT?', opciones: [
            { texto: l, bien: true },
            { texto: otro, porque: `En el cuadrante ${ROM[k]}, tan θ es ${t < 0 ? 'negativa' : 'positiva'}, y así escrito el largo saldría negativo.` },
            { texto: L('sen', g), porque: 'El seno es la distancia de P al eje x, no la de T.' }],
          queda: { dibuja: [{ seg: ['A', 'T'], largo: l }] } }],
        cierre: { texto: `OA es un radio y mide 1. T queda ${t > 0 ? 'arriba' : 'debajo'} de A: tan θ es ${t > 0 ? 'positiva' : 'negativa, y con el signo menos el largo sale positivo'}.`, ec: ['área = ', F(l, '2')] },
        comprobar: () => igual(area([0, 0], [1, 0], T), Math.abs(t) / 2) && igual(P[0] * T[1] - P[1] * T[0], 0) };
    } };

  // ---------- 5. El corte de la tangente en P ----------
  const corte = { id: 'radio-al-punto-de-tangencia', nombre: 'Radio al punto de tangencia',
    senal: 'Una recta toca la C.T. en P y corta un eje.',
    regla: ['OM = largo de sec θ;  ON = largo de csc θ'],
    generar(rng) {
      const k = rng.entero(0, 3), enX = rng.moneda(), f = enX ? 'sec' : 'csc', cerca = rng.entero(25, 58), g = 90 * k + ((k % 2 === 0) === enX ? cerca : 90 - cerca);
      const P = G.polar([0, 0], 1, g), W = enX ? 'M' : 'N', d = FN[f](g), C = enX ? [d, 0] : [0, d], V = vecinos(k)[enX ? 0 : 1], otraV = vecinos(k)[enX ? 1 : 0], l = L(f, g), otra = enX ? 'cos' : 'sen';
      const u = G.resta(P, C), n = Math.hypot(...u), Z = G.suma(P, G.por(u, 0.7 / n));
      const fig = ct(g, { [W]: C, Z, S1: enX ? [EJE[V][0], -0.9] : [-0.9, EJE[V][1]], S2: enX ? [EJE[V][0], 0.9] : [0.9, EJE[V][1]] }, [{ seg: ['Z', W], sinPuntos: true }, { punto: W }, { punto: V }]);
      const m = Math.abs(d) + 0.1; if (m > 1.18) fig.puntos[enX ? (d > 0 ? 'Fx' : 'Ex') : (d > 0 ? 'Fy' : 'Ey')] = enX ? [d > 0 ? m : -m, 0] : [0, d > 0 ? m : -m];
      fig.puntos.Lx = [fig.puntos.Fx[0] + 0.06, 0.12]; fig.puntos.Ly = [0.12, fig.puntos.Fy[1] + 0.06];
      return { pide: `${ELARCO} La tangente en P corta al eje ${enX ? 'x' : 'y'} en ${W}. Halla ${V}${W}.`, clave: `${enX}-${g}`,
        figura: fig,
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El radio OP', bien: true, dibuja: [{ seg: ['O', 'P'] }, { recto: ['O', 'P', W] }] },
            { texto: `La cuerda ${V}P`, dibuja: [{ seg: [V, 'P'] }], porque: `El triángulo ${V}P${W} no tiene ningún lado que conozcas ni ángulo recto.` },
            { texto: `La tangente en ${V}`, dibuja: [{ seg: ['S1', 'S2'], sinPuntos: true }], porque: `Esa recta pasa por ${V}, pero no dice a qué distancia está ${W}.` }],
          queda: { dibuja: [{ seg: ['O', 'P'], largo: '1' }, { recto: ['O', 'P', W] }] } },
          { pregunta: `En el triángulo OP${W}, ¿qué lado es O${W}?`, opciones: [
            { texto: 'La hipotenusa, frente al ángulo recto de P', bien: true, dibuja: [{ seg: ['O', W] }] },
            { texto: 'Un cateto, porque está sobre el eje', dibuja: [{ seg: ['O', W] }], porque: 'El ángulo recto está en P, donde el radio toca la tangente. O' + W + ' queda al frente.' },
            { texto: 'Un radio, porque sale del centro O', dibuja: [{ seg: ['O', V] }], porque: `El radio llega hasta ${V}. ${W} está más lejos, fuera de la circunferencia.` }],
          queda: { dibuja: [{ poli: ['O', 'P', W] }] } },
          { pregunta: `¿Cuánto mide O${W}?`, opciones: [
            { texto: l, bien: true },
            { texto: L(otra, g), porque: `${otra === 'cos' ? 'El coseno' : 'El seno'} nunca pasa de 1, y O${W} es mayor que el radio. Es su recíproca.` },
            { texto: l.startsWith('−') ? l.slice(1) : `−${l}`, porque: `En el cuadrante ${ROM[k]}, ${f} θ es ${d < 0 ? 'negativa' : 'positiva'}, y así escrito el largo saldría negativo.` }],
          queda: { dibuja: [{ seg: ['O', W] }] } }],
        cierre: { texto: `De O a ${V} hay un radio: se le resta 1 a O${W}.`, ec: [`${V}${W} = ${l} − 1`] },
        comprobar: () => igual(G.dist(EJE[V], C), LV(f, g) - 1) && igual(P[0] * (C[0] - P[0]) + P[1] * (C[1] - P[1]), 0) && otraV !== V };
    } };

  // ---------- 6. Entre qué valores ----------
  const sg = n => (n < 0 ? `−${-n}` : String(n)), rango = (a, z, b) => [`${sg(a)} < ${z} < ${sg(b)}`];
  const variacion = { id: 'recorre-el-cuadrante', nombre: 'Recorre el arco del cuadrante',
    senal: 'Dicen en qué cuadrante está θ y piden entre qué valores está una expresión.',
    regla: ['sen θ < 1  ⇒  −2 sen θ > −2'],
    generar(rng) {
      const k = rng.entero(0, 3), f = rng.elegir(['sen', 'cos']), m = rng.elegir([-4, -3, -2, 2, 3, 4]), c = rng.elegir([-3, -2, -1, 1, 2, 3, 5]);
      const pos = FN[f](90 * k + 45) > 0, [a, b] = pos ? [0, 1] : [-1, 0], z = `${f} θ`, mz = `${sg(m)} ${z}`, e = `${mz} ${c < 0 ? '−' : '+'} ${Math.abs(c)}`;
      const [p, q] = [m * a, m * b].sort((x, y) => x - y).map(x => x + 0), [u, v] = [p + c, q + c], g = 90 * k + rng.entero(30, 60), Pi = G.polar([0, 0], 1, g);
      const J0 = f === 'sen' ? 'B' : 'A', J1 = f === 'sen' ? 'B′' : 'A′', si = pos ? J0 : J1, no = pos ? J1 : J0;
      return { pide: `θ está en el cuadrante ${ROM[k]}. ¿Entre qué valores está ${e}?`, clave: `${k}-${f}-${m}-${c}`,
        figura: ct(g, { H: f === 'sen' ? [0, Pi[1]] : [Pi[0], 0], I0: G.polar([0, 0], 1, 90 * k), I1: G.polar([0, 0], 1, 90 * k + 90) }, [{ seg: ['O', 'P'] }]),
        pasos: [
          { pregunta: `P recorre ese cuadrante. ¿Entre qué valores se mueve ${z}?`, opciones: [
            { texto: `Entre ${sg(a)} y ${b}`, bien: true, dibuja: [{ seg: ['O', si] }] },
            { texto: pos ? 'Entre −1 y 0' : 'Entre 0 y 1', dibuja: [{ seg: ['O', no] }], porque: `En el cuadrante ${ROM[k]}, P está ${dondeEsta(f, g)}: ${z} es ${pos ? 'positivo' : 'negativo'}.` },
            { texto: 'Entre −1 y 1', dibuja: [{ seg: [J0, J1] }], porque: 'Eso pasa en la vuelta completa. Aquí P no sale de su cuadrante.' }],
          queda: { dibuja: [{ arco: ['O', 'I0', 'I1'] }, { seg: ['O', si] }, { seg: ['P', 'H'], punteado: true, sinPuntos: true }] } },
          { pregunta: `Multiplicas por ${sg(m)}. ¿Qué queda?`, opciones: [
            { ec: rango(p, mz, q), bien: true },
            { ec: rango(-q + 0, mz, -p + 0), porque: `Revisa el signo: ${sg(m)} por ${pos ? 1 : '−1'} es ${sg(pos ? m : -m)}.` },
            { ec: rango(pos ? 0 : -1, mz, pos ? 1 : 0), porque: `Los extremos también se multiplican por ${sg(m)}.` }] },
          { pregunta: `Ahora ${c < 0 ? 'restas' : 'sumas'} ${Math.abs(c)}. ¿Qué queda?`, opciones: [
            { ec: rango(u, e, v), bien: true },
            { ec: rango(p - c, e, q - c), porque: `Es una ${c < 0 ? 'resta' : 'suma'}: los dos extremos ${c < 0 ? 'bajan' : 'suben'} ${Math.abs(c)}.` },
            // Solo un extremo cambia. Si al cambiar el que no era 0 el intervalo queda al revés, cambia el otro.
            (p === 0 ? v > 0 : u < 0) ? { ec: p === 0 ? rango(p, e, v) : rango(u, e, q), porque: `Se ${c < 0 ? 'resta' : 'suma'} en los dos extremos, también en el que era 0.` }
              : { ec: p === 0 ? rango(u, e, q) : rango(p, e, v), porque: `Se ${c < 0 ? 'resta' : 'suma'} en los dos extremos, también en el que no era 0.` }] }],
        cierre: { texto: m < 0 ? 'Al multiplicar por un número negativo, los extremos cambian de orden.' : 'Con un factor positivo, los extremos conservan su orden.', ec: rango(u, e, v) },
        comprobar: () => { let lo = Infinity, hi = -Infinity; for (let x = 0.001; x < 90; x += 0.05) { const w = m * FN[f](90 * k + x) + c; lo = Math.min(lo, w); hi = Math.max(hi, w); } return Math.abs(lo - u) < 0.01 && Math.abs(hi - v) < 0.01; } };
    } };

  // La tangente en P, para las opciones que la trazan.
  for (const fam of [base, suma, adentro]) { const antes = fam.generar; fam.generar = rng => { const c = antes(rng), P = c.figura.puntos.P, t = [-P[1], P[0]]; c.figura.puntos.Q = G.suma(P, G.por(t, 0.7)); c.figura.puntos.Q2 = G.suma(P, G.por(t, -0.7)); return c; }; }

  return { unidad: 'trigonometria.circunferencia-trigonometrica', familias: [base, suma, tangente, corte, adentro, variacion] };
});
