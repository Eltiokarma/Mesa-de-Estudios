/* «Ver el camino» de geometria.relaciones-metricas (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, O = [0, 0], X = { v: 'c-h', t: 'x' }, X2 = { sup: [X, '2'] };
  const cua = n => ({ sup: [String(n), '2'] }), s = String;
  const casi = (a, b) => Math.abs(a - b) < 1e-6;

  // Pares de tramos cuyo producto es un cuadrado: m · n = h²; y (m, b) con m · b = c².
  const TRAMOS = [[4, 9], [2, 8], [3, 12], [9, 16], [4, 16], [5, 20], [8, 18], [9, 25], [16, 25], [12, 27]];
  const ALTURAS = [[4, 9], [2, 8], [3, 12], [9, 16], [4, 16], [5, 20], [8, 18], [9, 25]];

  const semicircunferencia = { id: 'semicircunferencia', nombre: 'El ángulo recto escondido en la semicircunferencia',
    senal: 'Un segmento cae perpendicular al diámetro de una semicircunferencia.',
    regla: ['ángulo recto en P  ⇒  PH² = AH · HB'],
    generar(rng) {
      const tipo = rng.elegir(['altura', 'tramo', 'cuerda']);
      let m, n; if (tipo === 'cuerda') { const [a, b] = rng.elegir(TRAMOS); m = a; n = b - a; } else { [m, n] = rng.elegir(ALTURAS); if (rng.moneda()) [m, n] = [n, m]; }
      const b = m + n, r = b / 2, h = Math.sqrt(m * n), c = Math.sqrt(m * b);
      const p = { O, A: [-r, 0], B: [r, 0], H: [m - r, 0], P: [m - r, h], M: [0, r] };
      p.T = G.suma(p.P, G.por([-p.P[1] / r, p.P[0] / r], (p.P[0] > 0 ? 1 : -1) * r * 0.7));
      const x = { altura: h, tramo: n, cuerda: c }[tipo], cu = tipo === 'cuerda';
      return { pide: 'AB es el diámetro y PH es perpendicular a AB. Halla x.', clave: `${tipo}-${m}-${n}`,
        figura: { puntos: p, dibujo: [{ arco: ['O', 'B', 'A'] }, { seg: ['A', 'H'], largo: s(m) }, { seg: ['H', 'B'], largo: tipo === 'tramo' ? 'x' : s(n) },
          { seg: ['P', 'H'], ...(tipo === 'altura' ? { largo: 'x' } : tipo === 'tramo' ? { largo: s(h) } : {}) }, { recto: ['P', 'H', 'B'] }, ...(cu ? [{ seg: ['P', 'A'], largo: 'x' }] : [])] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: cu ? 'La cuerda PB' : 'Las cuerdas PA y PB', bien: true, dibuja: [{ seg: ['P', 'A'] }, { seg: ['P', 'B'] }] },
            { texto: 'El radio OM, paralelo a PH', dibuja: [{ seg: ['O', 'M'] }], porque: 'OM no forma ningún triángulo con x ni con los tramos del diámetro.' },
            { texto: 'La tangente en el punto P', dibuja: [{ seg: ['P', 'T'] }], porque: 'La tangente queda afuera. No forma ningún triángulo con los tramos del diámetro.' }],
          queda: { dibuja: [...(cu ? [] : [{ seg: ['P', 'A'] }]), { seg: ['P', 'B'] }] } },
          { pregunta: '¿Qué triángulo es APB?', opciones: [
            { texto: 'Rectángulo en P', bien: true },
            { texto: 'Isósceles, con PA = PB', porque: 'Serían iguales si H fuera el punto medio de AB. Aquí H está más cerca de un extremo.' },
            { texto: 'Rectángulo en A o en B', porque: 'AB es el diámetro. El ángulo recto está en el punto P, que mira todo el diámetro.' }],
          queda: { dibuja: [{ poli: ['A', 'P', 'B'] }, { recto: ['A', 'P', 'B'] }] } },
          { pregunta: '¿Qué relación usas para hallar x?', opciones: tipo === 'altura' ? [
            { ec: [X2, ` = ${m} · ${n}`], bien: true },
            { ec: [X2, ' = ', cua(m), ' + ', cua(n)], porque: 'Pitágoras pide dos catetos y su hipotenusa. Los dos tramos están en una misma recta.' },
            { ec: [X, ' = ', { frac: [`${m} + ${n}`, '2'] }], porque: 'Esa mitad es el radio, y PH es más corta porque no cae en el centro.' }]
            : tipo === 'tramo' ? [
              { ec: [cua(h), ` = ${m} · `, X], bien: true },
              { ec: [X2, ' = ', cua(m), ' + ', cua(h)], porque: 'Esa cuenta da la cuerda PA, la hipotenusa del triángulo AHP.' },
              { ec: [X2, ` = ${m} · ${h}`], porque: 'La que va al cuadrado es la altura PH, y x es uno de los dos tramos.' }]
              : [
                { ec: [X2, ` = ${m} · (${m} + ${n})`], bien: true },
                { ec: [X2, ` = ${m} · ${n}`], porque: 'El producto de los dos tramos da la altura PH al cuadrado, y x es un cateto.' },
                { ec: [X2, ` = ${n} · (${m} + ${n})`], porque: `El tramo de ${n} toca a B, así que esa cuenta da el otro cateto, PB.` }] }],
        cierre: { texto: cu ? 'Cateto al cuadrado: la hipotenusa entera por la proyección que toca a ese cateto.' : 'En el triángulo rectángulo APB, la altura al cuadrado es el producto de los dos tramos.',
          ec: tipo === 'altura' ? [X, ' = ', { raiz: [`${m} · ${n}`] }, ` = ${h}`] : tipo === 'tramo' ? [X, ' = ', { frac: [cua(h), s(m)] }, ` = ${n}`] : [X, ' = ', { raiz: [`${m} · ${b}`] }, ` = ${c}`] },
        comprobar: () => casi(tipo === 'altura' ? G.dist(p.P, p.H) : tipo === 'tramo' ? G.dist(p.H, p.B) : G.dist(p.P, p.A), x) && casi(G.dist(p.P, O), r) && casi(x, Math.round(x)) };
    } };

  const queRelacion = { id: 'que-triangulos-comparas', nombre: 'La altura y tres triángulos semejantes',
    senal: 'En un triángulo rectángulo está trazada la altura a la hipotenusa.',
    regla: ['BH² = AH · HC   ·   AB² = AC · AH'],
    generar(rng) {
      const tipo = rng.elegir(['h', 'n', 'c', 'a', 'm']); let m, n;
      if (tipo === 'h' || tipo === 'n') { [m, n] = rng.elegir(ALTURAS); if (rng.moneda()) [m, n] = [n, m]; }
      else { const [u, b] = rng.elegir(TRAMOS); [m, n] = tipo === 'a' ? [b - u, u] : [u, b - u]; }
      const b = m + n, h = Math.sqrt(m * n), c = Math.sqrt(m * b), a = Math.sqrt(n * b);
      const p = { A: O, C: [b, 0], H: [m, 0], B: [m, h], K: [0, -b * 0.16], L: [b, -b * 0.16] };
      const x = { h, n, c, a, m }[tipo], l = (id, v, dado) => (tipo === id ? { largo: 'x' } : dado ? { largo: s(v) } : {});
      const chicos = tipo === 'h' || tipo === 'n', conA = !chicos && tipo !== 'a';
      const par = { AB: { texto: 'ABH y CBH', dibuja: [{ poli: ['A', 'B', 'H'] }, { poli: ['C', 'B', 'H'] }] },
        A: { texto: 'ABH y ABC', dibuja: [{ poli: ['A', 'B', 'H'] }, { poli: ['A', 'B', 'C'] }] }, C: { texto: 'CBH y ABC', dibuja: [{ poli: ['C', 'B', 'H'] }, { poli: ['A', 'B', 'C'] }] } };
      const falta = { h: { A: 'Ahí entran el cateto AB y la altura, y no conoces ninguno de los dos.', C: 'Ahí entran el cateto BC y la altura, y no conoces ninguno de los dos.' },
        n: { A: 'Ahí entra el cateto AB, que no conoces. El tramo HC no es lado de ABH.', C: 'Ahí entra el cateto BC, que no conoces, y HC es justo lo que buscas.' },
        c: { AB: 'Con esos dos sale la altura BH. Todavía faltaría hallar el cateto AB.', C: 'Con esos dos sale el otro cateto, BC. El lado x está en ABH.' },
        a: { AB: 'Con esos dos sale la altura BH. Todavía faltaría hallar el cateto BC.', A: 'Con esos dos sale el otro cateto, AB. El lado x está en CBH.' },
        m: { AB: 'Ahí entra la altura BH, que no conoces, y la hipotenusa entera no aparece.', C: 'Ahí aparece el cateto BC, que no conoces. El tramo x es lado de ABH.' } }[tipo];
      const buena = chicos ? 'AB' : conA ? 'A' : 'C';
      const rel = {
        h: [[[X2, ` = ${m} · ${n}`]], [[X2, ' = ', cua(m), ' + ', cua(n)], 'AH y HC están en una misma recta: no son los catetos de un triángulo.'], [[X2, ` = ${m} · (${m} + ${n})`], 'La hipotenusa por el tramo AH da el cateto AB al cuadrado, no la altura.']],
        n: [[[cua(h), ` = ${m} · `, X]], [[X2, ` = ${m} · ${h}`], 'La que va al cuadrado es la altura BH. El tramo x es uno de los dos factores.'], [[X2, ' = ', cua(m), ' + ', cua(h)], 'Esa cuenta da el cateto AB, la hipotenusa del triángulo ABH.']],
        c: [[[X2, ` = ${m} · (${m} + ${n})`]], [[X2, ` = ${m} · ${n}`], 'El producto de los dos tramos da la altura al cuadrado, y x es un cateto.'], [[X2, ` = ${n} · (${m} + ${n})`], `El tramo de ${n} toca al otro cateto. Cada cateto usa la proyección que lo toca.`]],
        a: [[[X2, ` = ${n} · (${m} + ${n})`]], [[X2, ` = ${m} · ${n}`], 'El producto de los dos tramos da la altura al cuadrado, y x es un cateto.'], [[X2, ` = ${m} · (${m} + ${n})`], `El tramo de ${m} toca al otro cateto. Cada cateto usa la proyección que lo toca.`]],
        m: [[[cua(c), ` = ${b} · `, X]], [[X2, ` = ${c} · ${b}`], 'El que va al cuadrado es el cateto, porque es lado de los dos triángulos semejantes.'], [[cua(c), ' = ', X, ` · (${b} − `, X, ')'], 'El producto de los dos tramos da la altura al cuadrado, y aquí conoces el cateto.']],
      }[tipo].map(([ec, porque]) => (porque ? { ec, porque } : { ec, bien: true }));
      return { pide: `El triángulo ABC es rectángulo en B y BH es su altura${tipo === 'm' ? `, con AC = ${b}` : ''}. Halla x.`, clave: `${tipo}-${m}-${n}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], ...l('c', c, tipo === 'm') }, { seg: ['B', 'C'], ...l('a', a) }, { seg: ['A', 'H'], ...l('m', m, true) }, { seg: ['H', 'C'], ...l('n', n, tipo !== 'm') },
          ...(tipo === 'm' ? [{ seg: ['K', 'L'], largo: s(b), sinPuntos: true, punteado: true }] : []),
          { seg: ['B', 'H'], ...l('h', h, tipo === 'n') }, { recto: ['A', 'B', 'C'] }, { recto: ['B', 'H', 'C'] }] },
        pasos: [
          { pregunta: '¿Qué par de triángulos semejantes tiene a x y a los datos?', opciones: ['AB', 'A', 'C'].map(k => (k === buena ? { ...par[k], bien: true } : { ...par[k], porque: falta[k] })),
            queda: { dibuja: par[buena].dibuja } },
          { pregunta: '¿Qué relación sale de esos dos triángulos?', opciones: rel }],
        cierre: { texto: chicos ? 'La altura es lado de los dos triángulos: por eso va al cuadrado.' : 'El cateto es lado de los dos triángulos: por eso va al cuadrado.',
          ec: { h: [X, ' = ', { raiz: [`${m} · ${n}`] }, ` = ${h}`], n: [X, ' = ', { frac: [cua(h), s(m)] }, ` = ${n}`], c: [X, ' = ', { raiz: [`${m} · ${b}`] }, ` = ${c}`], a: [X, ' = ', { raiz: [`${n} · ${b}`] }, ` = ${a}`], m: [X, ' = ', { frac: [cua(c), s(b)] }, ` = ${m}`] }[tipo] },
        comprobar: () => casi({ h: G.dist(p.B, p.H), n: G.dist(p.H, p.C), c: G.dist(p.A, p.B), a: G.dist(p.B, p.C), m: G.dist(p.A, p.H) }[tipo], x) && casi(x, Math.round(x)) && casi(G.angulo(p.A, p.B, p.C), 90) };
    } };

  // Tramos enteros s, t con s · t = |r² − d²|, s el corto (de P a A).
  const POTENCIAS = [];
  for (let r = 4; r <= 12; r++) for (let d = 2; d <= 17; d++) for (let u = 2; u < 20; u++) {
    const pot = Math.abs(r * r - d * d), t = pot / u, adentro = d < r; if (!pot || t % 1 || u >= t || d === r) continue;
    if (adentro ? (u <= r - d || u + t >= 2 * r - 0.3 || d < r * 0.35 || 2 * d === r) : (u <= d - r || t - u >= 2 * r - 0.3 || t - u < r * 0.8 || d > 2.2 * r)) continue;
    POTENCIAS.push({ r, d, u, t, adentro });
  }
  const diametroPorP = { id: 'diametro-por-p', nombre: 'El diámetro que pasa por P',
    senal: 'Dan el radio, la distancia de P al centro y un tramo de una recta que pasa por P.',
    regla: ['PA · PB = PC · PD'],
    generar(rng) {
      const dentro = rng.moneda(), { r, d, u, t } = rng.elegir(POTENCIAS.filter(q => q.adentro === dentro));
      // P sobre la horizontal; el ángulo OPA sale de los lados del triángulo OPA (d, u, r).
      const g = Math.acos((d * d + u * u - r * r) / (2 * d * u)) * 180 / Math.PI, P = [d, 0], hacia = 180 - g;
      const A = G.polar(P, u, hacia), B = dentro ? G.polar(P, t, hacia + 180) : G.polar(P, t, hacia);
      const p = { O, P, A, B, C: [r, 0], D: [-r, 0] }; p.T = G.suma(A, G.por([-A[1] / r, A[0] / r], r * 0.7));
      const x = dentro ? t : t - u, pc = Math.abs(r - d), pd = r + d;
      return { pide: `El radio mide ${r} y P está a ${d} del centro O. Halla x.`, clave: `${r}-${d}-${u}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', r] }, { seg: ['P', 'A'], largo: s(u) }, { seg: dentro ? ['P', 'B'] : ['A', 'B'], largo: 'x' }, { punto: 'O' }, { punto: 'P' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: dentro ? 'El diámetro que pasa por P' : 'La secante que va de P al centro', bien: true, dibuja: [{ seg: [dentro ? 'C' : 'P', 'D'] }] },
            { texto: 'El radio OA y el segmento OP', dibuja: [{ seg: ['O', 'A'] }, { seg: ['O', 'P'] }], porque: 'Conoces los tres lados del triángulo OAP, pero B queda fuera de él.' },
            { texto: 'La recta tangente en A', dibuja: [{ seg: ['A', 'T'] }], porque: 'Esa tangente no pasa por P. Los tramos que se comparan se miden desde P.' }],
          queda: { dibuja: [{ seg: ['P', 'C'] }, { seg: [dentro ? 'P' : 'C', 'D'] }] } },
          { pregunta: '¿Cuánto miden PC y PD?', opciones: [
            { texto: `PC = ${pc} y PD = ${pd}`, bien: true },
            ...(dentro ? [
              { texto: `PC = ${r} y PD = ${r}`, porque: 'Medirían eso si P fuera el centro. P está corrido hacia C.' },
              { texto: `PC = ${d} y PD = ${2 * r - d}`, porque: `${d} es la distancia de P al centro. PC es lo que le falta a esa distancia para completar el radio.` }]
              : [
                { texto: `PC = ${pc} y PD = ${2 * r}`, porque: `${2 * r} es el diámetro CD. El tramo PD se mide desde P, no desde C.` },
                { texto: `PC = ${d} y PD = ${pd}`, porque: `${d} llega hasta el centro. PC termina en la circunferencia, así que le falta un radio.` }])],
          queda: { dibuja: [{ seg: ['P', 'C'], largo: s(pc) }, ...(dentro ? [{ seg: ['P', 'D'], largo: s(pd) }] : [])] } },
          { pregunta: '¿Qué relación usas?', opciones: dentro ? [
            { ec: [`${u} · `, X, ` = ${pc} · ${pd}`], bien: true },
            { ec: [`${u} + `, X, ` = ${pc} + ${pd}`], porque: 'Las cuerdas no miden lo mismo. Lo que se repite es el producto de los tramos.' },
            { ec: [`${u} · ${pc} = `, X, ` · ${pd}`], porque: 'Se multiplican los dos tramos de una misma cuerda, no uno de cada una.' }]
            : [
              { ec: [`${u} · (${u} + `, X, `) = ${pc} · ${pd}`], bien: true },
              { ec: [`${u} · `, X, ` = ${pc} · ${2 * r}`], porque: 'Se multiplica por la secante entera, desde P. Aquí se tomó solo la parte de adentro.' },
              { ec: [`${u} + `, X, ` = ${pc} + ${2 * r}`], porque: 'Las dos secantes no miden lo mismo. Lo que se repite es el producto.' }] }],
        cierre: { texto: dentro ? 'El producto de los dos tramos es el mismo en toda cuerda que pasa por P.' : 'El tramo exterior por la secante entera da lo mismo en las dos secantes.',
          ec: dentro ? [`${u} · `, X, ` = ${pc * pd}   ·   `, X, ` = ${x}`] : [`${u} + `, X, ` = ${pc * pd} ÷ ${u} = ${t}   ·   `, X, ` = ${x}`] },
        comprobar: () => casi(G.dist(A, O), r) && casi(G.dist(B, O), r) && casi(dentro ? G.dist(P, B) : G.dist(A, B), x) && casi(G.angulo(A, P, B), dentro ? 180 : 0) };
    } };

  // Diferencia de radios, largo de la tangente y distancia entre centros.
  const TANGENTES = [];
  for (const [a, b, c] of [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [8, 6, 10], [7, 24, 25], [10, 24, 26]]) for (let r = 1; r <= 9; r++) {
    const R = r + a; if (R + r > c || R > 3.6 * r || c > 3 * R) continue; TANGENTES.push({ R, r, t: b, d: c, toca: R + r === c });
  }
  const tangenteComun = { id: 'tangente-comun', nombre: 'Una tangente para dos circunferencias',
    senal: 'Una misma recta es tangente a dos circunferencias.',
    regla: ['AB² = OP² − (R − r)²'],
    generar(rng) {
      const toca = rng.moneda(), { R, r, t, d } = rng.elegir(TANGENTES.filter(q => q.toca === toca));
      const p = { O: [0, R], P: [t, r], A: [0, 0], B: [t, 0], H: [0, r], M: [t / 2, 0] }, v = [(R - r) / d, t / d]; // v: perpendicular a OP
      p.C = G.suma(p.O, G.por(v, R)); p.D = G.suma(p.P, G.por(v, r));
      const op = { seg: ['O', 'P'], largo: s(d) };
      return { pide: toca ? `Las circunferencias son tangentes entre sí y sus radios miden ${R} y ${r}. AB es tangente a las dos. Halla x.` : `Los radios miden ${R} y ${r}. AB es tangente a las dos circunferencias. Halla x.`, clave: `${R}-${r}-${d}`,
        figura: { puntos: p, dibujo: [{ circ: ['O', R] }, { circ: ['P', r] }, { seg: ['A', 'B'], largo: 'x' }, { punto: 'O' }, { punto: 'P' }, ...(toca ? [] : [op])] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: toca ? 'El segmento OP y los radios OA y PB' : 'Los radios OA y PB', bien: true, dibuja: [...(toca ? [{ seg: ['O', 'P'] }] : []), { seg: ['O', 'A'] }, { seg: ['P', 'B'] }] },
            { texto: 'Los radios OC y PD, perpendiculares a OP', dibuja: [{ seg: ['O', 'C'] }, { seg: ['P', 'D'] }], porque: 'Esos radios no llegan a la recta AB, y x se mide sobre ella.' },
            { texto: 'Los segmentos MO y MP, con M en la mitad de AB', dibuja: [{ seg: ['M', 'O'] }, { seg: ['M', 'P'] }], porque: 'No conoces MO ni MP. Falta usar que AB es tangente.' }],
          queda: { dibuja: [...(toca ? [op] : []), { seg: ['O', 'A'] }, { seg: ['P', 'B'], largo: s(r) }, { recto: ['O', 'A', 'B'] }, { recto: ['P', 'B', 'A'] }] } },
          { pregunta: '¿Qué trazo junta a x con los datos en un triángulo?', opciones: [
            { texto: 'Por P, una paralela a AB', bien: true, dibuja: [{ seg: ['P', 'H'] }] },
            { texto: 'El segmento AP', dibuja: [{ seg: ['A', 'P'] }], porque: 'ABP es rectángulo y tiene a x, pero no conoces su hipotenusa AP.' },
            { texto: 'El segmento BO', dibuja: [{ seg: ['B', 'O'] }], porque: 'OAB es rectángulo y tiene a x, pero no conoces su hipotenusa BO.' }],
          queda: { dibuja: [{ poli: ['O', 'H', 'P'] }, { seg: ['P', 'H'], largo: 'x' }, { recto: ['O', 'H', 'P'] }] } },
          { pregunta: '¿Cuánto mide el cateto OH?', opciones: [
            { texto: `${R - r}, la resta de los radios`, bien: true },
            { texto: `${R + r}, la suma de los radios`, porque: 'H está entre O y A. A OA hay que quitarle HA, que mide lo mismo que PB.' },
            { texto: `${R}, el radio mayor completo`, porque: 'El radio completo es OA. H queda antes de llegar a la tangente.' }],
          queda: { dibuja: [{ seg: ['O', 'H'], largo: s(R - r) }] } }],
        cierre: { texto: `${toca ? `Como las circunferencias se tocan, OP = ${R} + ${r} = ${d}. ` : ''}HP mide lo mismo que AB. En el triángulo OHP, x es un cateto y OP es la hipotenusa.`, ec: [X, ' = ', { raiz: [cua(d), ' − ', cua(R - r)] }, ` = ${t}`] },
        comprobar: () => casi(G.dist(p.O, p.P), d) && casi(G.dist(p.A, p.B), t) && d * d - (R - r) ** 2 === t * t && (!toca || R + r === d) };
    } };

  // Lados p y q con un ángulo de 60° o de 120° y el tercer lado x entero; p es par (su mitad es la proyección).
  const CON60 = [];
  for (let u = 4; u <= 30; u += 2) for (let v = 3; v <= 30; v++) for (const g of [60, 120]) {
    const x = Math.sqrt(u * u + v * v + (g === 60 ? -1 : 1) * u * v); if (x % 1 || u === v || Math.max(u, v) > 2.6 * Math.min(u, v)) continue;
    if (g === 60 && v <= u / 2) continue; CON60.push({ u, v, g, x });
  }
  const alturaCon60 = { id: 'altura-con-60', nombre: 'La altura que no rompe el ángulo',
    senal: 'Dan dos lados y el ángulo de 60° o de 120° que forman, y piden el tercer lado.',
    regla: ['frente a 30°: la mitad de la hipotenusa'],
    generar(rng) {
      const g = rng.elegir([60, 120]), { u, v, x } = rng.elegir(CON60.filter(q => q.g === g)), agudo = g === 60, m = u / 2, hc = agudo ? v - m : v + m;
      const p = { A: O, B: G.polar(O, u, g), C: [v, 0], M: [v / 2, 0] }; p.H = [p.B[0], 0]; p.K = G.pie(O, p.B, p.C);
      const fuera = agudo ? [] : [{ seg: ['A', 'H'], punteado: true }], raizH = `${m}√3`;
      return { pide: 'Halla el lado x.', clave: `${u}-${v}-${g}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: s(u) }, { seg: ['A', 'C'], largo: s(v) }, { seg: ['B', 'C'], largo: 'x' }, { ang: ['B', 'A', 'C'], t: `${g}°` }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La altura desde B', bien: true, dibuja: [{ seg: ['B', 'H'] }, { recto: ['B', 'H', 'C'] }, ...fuera] },
            { texto: 'La altura desde A', dibuja: [{ seg: ['A', 'K'] }, { recto: ['A', 'K', 'B'] }], porque: `Esa altura parte el ángulo de ${g}° en dos ángulos que no conoces.` },
            { texto: 'La mediana desde B', dibuja: [{ seg: ['B', 'M'] }], porque: `La mediana conserva el ángulo de ${g}°, pero no forma ningún ángulo recto.` }],
          queda: { dibuja: [{ seg: ['B', 'H'] }, { recto: ['B', 'H', 'C'] }, ...fuera] } },
          { pregunta: '¿Cuánto mide AH?', opciones: [
            { texto: `${m}, la mitad de ${u}`, bien: true },
            { texto: `${raizH}, el cateto mayor`, porque: 'Ese es BH, el cateto que está frente a 60°. AH está frente a 30°.' },
            agudo ? { texto: `${String(v / 2).replace('.', ',')}, la mitad de ${v}`, porque: 'H es el pie de la altura, no el punto medio de AC.' }
              : { texto: `${u}, igual que AB`, porque: 'AB es la hipotenusa del triángulo AHB, así que AH tiene que ser menor.' }],
          queda: { dibuja: [{ poli: ['A', 'H', 'B'] }, { seg: ['A', 'H'], largo: s(m) }, { seg: ['B', 'H'], largo: raizH }, ...(agudo ? [] : [{ ang: ['B', 'A', 'H'], t: '60°' }])] } },
          { pregunta: '¿Cuánto mide el cateto HC?', opciones: [
            { texto: `${hc}`, bien: true },
            { texto: `${agudo ? v + m : Math.abs(v - m) || v + u}`, porque: agudo ? 'H está entre A y C: a AC se le quita AH.' : 'H está fuera del lado AC: el tramo AH se añade a AC.' },
            { texto: `${v}`, porque: `${v} es el lado AC, que empieza en A. El cateto empieza en H.` }],
          queda: { dibuja: agudo ? [{ poli: ['B', 'H', 'C'] }, { seg: ['H', 'C'], largo: s(hc) }] : [{ poli: ['B', 'H', 'C'] }] } }],
        cierre: { texto: 'En el triángulo BHC, x es la hipotenusa.', ec: [X, ' = ', { raiz: [{ sup: [{ par: [raizH] }, '2'] }, ' + ', cua(hc)] }, ' = ', { raiz: [`${3 * m * m} + ${hc * hc}`] }, ` = ${x}`] },
        comprobar: () => casi(G.dist(p.B, p.C), x) && casi(G.dist(O, p.H), m) && casi(G.dist(p.H, p.C), hc) };
    } };

  const diagonalesPerp = { id: 'mover-una-diagonal', nombre: 'Mover una diagonal del trapecio',
    senal: 'Las diagonales de un trapecio son perpendiculares y dan sus medidas.',
    regla: ['BC ∥ AD y CE ∥ BD  ⇒  AE = AD + BC'],
    generar(rng) {
      let [u, v, c] = rng.elegir([[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [30, 40, 50], [5, 12, 13], [8, 15, 17], [20, 21, 29]]); if (rng.moneda()) [u, v] = [v, u];
      const pideAltura = [15, 20, 25, 50].includes(c) && (u * v) % c === 0 && rng.moneda();
      const h = u * v / c, cx = u * u / c;
      // La base menor cabe sobre la mayor (B no queda a la izquierda de A ni C a la derecha de D): el trapecio se ve como trapecio.
      const bases = [...new Set([0.1, 0.15, 0.2, 0.28, 0.35, 0.4].map(k => Math.max(1, Math.round(c * k))))].filter(z => z <= 0.9 * Math.min(cx, c - cx));
      const b = rng.elegir(bases);
      const p = { A: O, C: [cx, h], E: [c, 0], B: [cx - b, h], D: [c - b, 0], F: [cx, 0] }; p.O = G.corte(p.A, p.C, p.B, p.D);
      p.Q = G.suma(p.C, G.resta(p.A, p.B)); p.V = G.corte(p.O, G.suma(p.O, [1, 0]), p.A, p.B); p.W = G.corte(p.O, G.suma(p.O, [1, 0]), p.C, p.D);
      return { pide: `BC es paralela a AD. Las diagonales son perpendiculares, con AC = ${u} y BD = ${v}. Halla x.`, clave: `${u}-${v}-${b}-${pideAltura}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'], ...(pideAltura ? {} : { largo: s(b) }) }, { seg: ['C', 'D'] }, { seg: ['A', 'D'], ...(pideAltura ? {} : { largo: 'x' }) }, { seg: ['A', 'C'] }, { seg: ['B', 'D'] }, { recto: ['A', 'O', 'D'] },
          ...(pideAltura ? [{ seg: ['C', 'F'], largo: 'x', punteado: true }, { recto: ['C', 'F', 'A'] }] : [])] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Por C, una paralela a BD', bien: true, dibuja: [{ seg: ['C', 'E'] }, { seg: ['D', 'E'], punteado: true }] },
            { texto: 'Por C, una paralela a AB', dibuja: [{ seg: ['C', 'Q'] }], porque: 'Así las bases quedan restadas, y no conoces AB. Los datos son las diagonales.' },
            { texto: 'Por el cruce, una paralela a las bases', dibuja: [{ seg: ['V', 'W'], sinPuntos: true }], porque: 'Las dos diagonales siguen partidas en pedazos que no conoces.' }],
          queda: { dibuja: [{ seg: ['C', 'E'], largo: s(v) }, { seg: ['D', 'E'] }] } },
          { pregunta: '¿Qué triángulo es ACE?', opciones: [
            { texto: 'Rectángulo en C, porque CE es paralela a BD', bien: true },
            { texto: 'Isósceles, porque CA y CE salen de C', porque: `CE mide lo mismo que BD: ${v}. AC mide ${u}, así que no son iguales.` },
            { texto: 'Rectángulo en E, porque CE baja hasta la base', porque: 'CE baja inclinada, igual que BD. Con AD no forma un ángulo recto.' }],
          queda: { dibuja: [{ poli: ['A', 'C', 'E'] }, { recto: ['A', 'C', 'E'] }] } },
          pideAltura ? { pregunta: '¿Qué es x en el triángulo ACE?', opciones: [
            { texto: 'La altura que baja a la hipotenusa AE', bien: true },
            { texto: 'La mitad de la hipotenusa AE', porque: 'Eso mide la mediana que sale de C. x cae perpendicular a AE y es más corta.' },
            { texto: 'Un cateto, igual que AC', porque: 'Los catetos son AC y CE, que forman el ángulo recto. x baja de C a la hipotenusa.' }] }
          : { pregunta: '¿A qué es igual AE?', opciones: [
            { texto: 'A la suma de las dos bases', bien: true },
            { texto: 'Al doble de la base mayor', porque: 'DE mide lo mismo que BC, la base menor, porque BCED es un paralelogramo.' },
            { texto: 'A la suma de las diagonales', porque: 'Las diagonales son los catetos AC y CE. La hipotenusa es menor que su suma.' }] }],
        cierre: pideAltura ? { texto: `Por Pitágoras, AE mide ${c}. Cateto por cateto es igual a hipotenusa por altura.`, ec: [`AE = ${c}   ·   `, X, ' = ', { frac: [`${u} · ${v}`, s(c)] }, ` = ${h}`] }
          : { texto: `Por Pitágoras, AE mide ${c}. Al quitarle la base menor queda x.`, ec: [X, ` = ${c} − ${b} = ${c - b}`] },
        comprobar: () => casi(G.dist(p.A, p.C), u) && casi(G.dist(p.B, p.D), v) && casi(G.angulo(p.A, p.O, p.D), 90) && casi(pideAltura ? G.dist(p.C, p.F) : G.dist(p.A, p.D), pideAltura ? h : c - b) && (!pideAltura || casi(h, Math.round(h))) };
    } };

  return { unidad: 'geometria.relaciones-metricas', familias: [semicircunferencia, queRelacion, tangenteComun, alturaCon60, diametroPorP, diagonalesPerp] };
});
