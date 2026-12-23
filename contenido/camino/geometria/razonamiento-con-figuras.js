/* «Ver el camino» de geometria.razonamiento-con-figuras (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, RECTOS = [0, 90, 180, 270];
  const Pe = { v: 'c-h', t: 'P' }, S = { v: 'c-h', t: 'S' }, T = { v: 'c-h', t: 'T' }, R = { v: 'c-h', t: 'R' };
  const cerca = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  const muda = l => l.map(seg => ({ seg, sinPuntos: true }));
  const cierra = l => l.map((k, i) => [k, l[(i + 1) % l.length]]);
  // El relleno del enunciado es muy claro: tres capas iguales lo dejan ver.
  const sombra = l => [{ poli: l }, { poli: l }, { poli: l }];
  const area = (p, l) => Math.abs(l.reduce((s, k, i) => { const a = p[k], b = p[l[(i + 1) % l.length]]; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
  const parejas = n => n * (n - 1) / 2;

  const escalones = { id: 'mover-los-lados', nombre: 'Mover los lados al borde',
    senal: 'Todos los ángulos son rectos y faltan las medidas de varios lados.',
    regla: ['escalera: P del rectángulo   ·   entrante: + sus dos lados'],
    generar(rng) {
      const w = rng.entero(9, 16), h = rng.entero(7, 11), p = { A: [0, 0], B: [w, 0], Z: [w, h], D: [0, h] }, escalera = rng.elegir([true, true, false]);
      const corte = (n, a, b) => { // n − 1 cortes enteros entre a y b, sin tramos de menos de 1
        const l = rng.barajar(Array.from({ length: b - a - 1 }, (_, i) => a + 1 + i)).slice(0, n - 1).sort((x, y) => x - y); return [a, ...l, b]; };
      let borde, movidos, rejilla, fondo = 0;
      if (escalera) {
        const n = rng.elegir([2, 3, 3, 4]), xs = corte(n, Math.round(w * 0.3), w).reverse(), ys = corte(n, Math.round(h * 0.25), h);
        // Sube desde (w, ys[0]) hasta (xs[n], h) por n escalones.
        borde = ['A', 'B']; let k = 0; const pon = (x, y) => { p[`s${k}`] = [x, y]; borde.push(`s${k++}`); };
        pon(w, ys[0]); for (let i = 0; i < n; i++) { pon(xs[i + 1], ys[i]); pon(xs[i + 1], ys[i + 1]); }
        borde.push('D'); movidos = muda([['s0', 'Z'], ['Z', `s${k - 1}`]]);
        rejilla = muda(Array.from({ length: n }, (_, i) => { p[`g${i}`] = [xs[i + 1], 0]; return [`s${2 * i + 1}`, `g${i}`]; }));
        p.u = p.s0; p.v = p[`s${k - 1}`];
      } else {
        const a = rng.entero(2, Math.floor(w / 2) - 1), b = a + rng.entero(2, w - a - 2); fondo = rng.entero(2, h - 3);
        Object.assign(p, { s0: [b, h], s1: [b, h - fondo], s2: [a, h - fondo], s3: [a, h], g0: [b, 0], g1: [a, 0] });
        borde = ['A', 'B', 'Z', 's0', 's1', 's2', 's3', 'D']; movidos = muda([['s0', 's3']]); rejilla = muda([['s1', 'g0'], ['s2', 'g1']]); p.u = p.s1; p.v = p.s3;
      }
      const lados = cierra(borde), quita = ([a, b]) => (a === 'A' && b === 'B') || (a === 'D' && b === 'A') || (fondo && a === 's0' && b === 's1');
      const largo = lados.reduce((s, [a, b]) => s + G.dist(p[a], p[b]), 0), base = 2 * (w + h);
      return { pide: 'Todos los ángulos de la figura son rectos. Halla su perímetro P.', clave: `${w}-${h}-${fondo}-${borde.length}`,
        figura: { gira: RECTOS, puntos: p, dibujo: [...muda(lados.filter(l => !quita(l))), { seg: ['A', 'B'], largo: String(w), sinPuntos: true }, { seg: ['D', 'A'], largo: String(h), sinPuntos: true }, ...(fondo ? [{ seg: ['s0', 's1'], largo: String(fondo), sinPuntos: true }] : [])] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'El rectángulo que encierra a la figura', bien: true, dibuja: movidos },
            { texto: 'Los cortes que la parten en rectángulos', dibuja: rejilla, porque: 'Cortar sirve para el área. Los cortes quedan adentro y no son parte del borde.' },
            { texto: escalera ? 'La diagonal que une las puntas de la escalera' : 'La diagonal que cruza el entrante', dibuja: muda([['u', 'v']]), porque: 'La diagonal es más corta que ir por los lados: no mide lo mismo que el borde.' }],
          queda: { dibuja: movidos } },
          { pregunta: escalera ? 'Si mueves los tramos de la escalera hacia afuera, ¿qué pasa?' : 'Si mueves hacia afuera el lado del fondo, ¿qué pasa?', opciones: escalera ? [
            { texto: 'Cubren justo los dos lados que faltaban', bien: true },
            { texto: 'Sobran tramos: la escalera tiene más lados', porque: 'Hay más tramos, pero cada uno es más corto. Los de una misma dirección suman un lado entero.' },
            { texto: 'Faltan tramos: la escalera corta camino', porque: 'Solo una diagonal corta camino. Los escalones van siempre en las dos direcciones del rectángulo.' }] : [
            { texto: 'Cubre el hueco, y sobran los dos lados del entrante', bien: true },
            { texto: 'Cubre el hueco y ya no sobra ningún lado de la figura', porque: `Los dos lados que entran siguen ahí, y cada uno mide ${fondo}.` },
            { texto: 'No alcanza a cubrir el hueco que hay en el borde', porque: 'El fondo es paralelo al borde y va de un lado al otro del entrante: mide lo mismo que el hueco.' }],
          queda: { dibuja: escalera ? [{ poli: ['A', 'B', 'Z', 'D'] }] : muda([['s0', 's1'], ['s2', 's3']]) } },
          { pregunta: '¿Cuánto mide el perímetro de la figura?', opciones: escalera ? [
            { texto: 'Lo mismo que el del rectángulo', bien: true },
            { texto: 'Menos que el del rectángulo, porque le falta un pedazo', porque: 'Le falta área, pero no borde: los tramos solo cambiaron de lugar.' },
            { texto: 'Más que el del rectángulo, porque tiene más lados', porque: 'Los tramos de la escalera suman justo los dos lados que reemplazan.' }] : [
            { texto: `El del rectángulo más dos veces ${fondo}`, bien: true },
            { texto: 'Lo mismo que el del rectángulo que la encierra', porque: 'Eso pasa con una esquina cortada en escalera. Un entrante agrega sus dos lados.' },
            { texto: `El del rectángulo menos dos veces ${fondo}`, porque: 'El entrante quita área, pero agrega borde: hay que entrar y volver a salir.' }] }],
        cierre: { texto: escalera ? 'Solo hacen falta los dos lados del rectángulo.' : 'Se suman los lados del rectángulo y los dos lados del entrante.', ec: escalera ? [Pe, ` = 2 · (${w} + ${h}) = ${base}`] : [Pe, ` = 2 · (${w} + ${h}) + 2 · ${fondo} = ${base + 2 * fondo}`] },
        comprobar: () => cerca(largo, base + 2 * fondo) };
    } };

  const uniones = { id: 'contar-uniones', nombre: 'Contar las uniones',
    senal: 'La figura son N cuadrados iguales de lado ℓ, pegados en E uniones.',
    regla: ['P = (4N − 2E) · ℓ'],
    generar(rng) {
      const N = rng.entero(6, 9), l = rng.elegir([2, 3, 4, 5, 10, 20]), celdas = [], hay = (x, y) => celdas.some(c => c[0] === x && c[1] === y);
      const vecinas = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => hay(x + a, y + b)).length;
      const ancho = i => { const z = celdas.map(c => c[i]); return Math.max(...z) - Math.min(...z) + 1; };
      // Se repite hasta que haya un entrante (el borde no mide lo mismo que el rectángulo que encierra) y ningún hueco adentro.
      const sirve = () => 4 * N - celdas.reduce((t, c) => t + vecinas(...c), 0) !== 2 * (ancho(0) + ancho(1)) && !celdas.some(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !hay(x + a, y + b) && vecinas(x + a, y + b) === 4));
      do {
        celdas.length = 0; celdas.push([0, 0]);
        while (celdas.length < N) { const c = rng.elegir(celdas), d = rng.elegir([[1, 0], [-1, 0], [0, 1], [0, -1]]), x = c[0] + d[0], y = c[1] + d[1]; if (!hay(x, y) && Math.abs(x) < 3 && Math.abs(y) < 2) celdas.push([x, y]); }
      } while (!sirve());
      const p = {}, pt = (x, y) => { const k = `n${x}_${y}`.replace(/-/g, 'm'); p[k] = [x, y]; return k; }, todos = new Map();
      for (const [x, y] of celdas) for (const [a, b] of [[[x, y], [x + 1, y]], [[x + 1, y], [x + 1, y + 1]], [[x, y + 1], [x + 1, y + 1]], [[x, y], [x, y + 1]]]) { const s = [pt(...a), pt(...b)], k = s.join(); todos.set(k, { s, n: (todos.get(k) || { n: 0 }).n + 1 }); }
      const lista = [...todos.values()], juntas = lista.filter(z => z.n === 2).map(z => z.s), borde = lista.filter(z => z.n === 1).map(z => z.s), E = juntas.length;
      const xs = celdas.map(c => c[0]), ys = celdas.map(c => c[1]), x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, y0 = Math.min(...ys), y1 = Math.max(...ys) + 1;
      const marco = muda(cierra([pt(x0, y0), pt(x1, y0), pt(x1, y1), pt(x0, y1)])), una = (([x, y]) => muda(cierra([pt(x, y), pt(x + 1, y), pt(x + 1, y + 1), pt(x, y + 1)])))(celdas[celdas.length - 1]);
      return { pide: `La figura tiene ${N} baldosas cuadradas de lado ${l}. Halla su perímetro P.`, clave: `${N}-${E}-${l}`,
        figura: { gira: RECTOS, puntos: p, dibujo: muda(lista.map(z => z.s)) },
        pasos: [
          { pregunta: '¿Qué marcas en la figura?', opciones: [
            { texto: 'Las uniones: los lados que tocan dos baldosas', bien: true, dibuja: muda(juntas) },
            { texto: 'El rectángulo que encierra a todas las baldosas', dibuja: marco, porque: 'Aquí hay un entrante, y sus lados también son borde. El rectángulo no los cuenta.' },
            { texto: 'Los cuatro lados de una baldosa del borde', dibuja: una, porque: 'Una sola baldosa no dice cuántos lados quedaron escondidos en toda la figura.' }],
          queda: { dibuja: muda(juntas) } },
          { pregunta: '¿Cuántos lados de baldosa esconde cada unión?', opciones: [
            { texto: 'Dos: uno de cada baldosa', bien: true },
            { texto: 'Uno: el que se ve en el dibujo', porque: 'En el dibujo se ve una sola línea, pero ahí hay dos lados: uno de cada baldosa.' },
            { texto: 'Cuatro: dos de cada baldosa', porque: 'Cada baldosa pone un solo lado en la unión.' }] },
          { pregunta: '¿Cuántos lados quedan en el borde?', opciones: [
            { texto: `4 · ${N} − 2 · ${E} = ${4 * N - 2 * E}`, bien: true },
            { texto: `4 · ${N} − ${E} = ${4 * N - E}`, porque: `Las uniones son ${E}, pero cada una esconde dos lados.` },
            { texto: `4 · ${N} = ${4 * N}, los de todas`, porque: 'Esos son los lados de las baldosas sueltas. Falta quitar los que quedaron adentro.' }],
          queda: { dibuja: muda(borde) } }],
        cierre: { texto: `Son ${4 * N - 2 * E} lados de baldosa, y cada uno mide ${l}.`, ec: [Pe, ` = ${4 * N - 2 * E} · ${l} = ${(4 * N - 2 * E) * l}`] },
        comprobar: () => borde.length === 4 * N - 2 * E };
    } };

  const abanico = { id: 'parejas-de-rayos', nombre: 'Cada triángulo es una pareja de rayos',
    senal: 'De un punto salen r rayos, y una o más transversales los cortan a todos.',
    regla: ['triángulos = ', { frac: ['r · (r − 1)', '2'] }, ' por cada transversal'],
    generar(rng) {
      const r = rng.entero(4, 7), t = rng.entero(1, 3), p = { O: [0, 10] }, w = rng.entero(11, 15), izq = -w * rng.elegir([0.35, 0.5, 0.65]);
      const cortes = [0, ...rng.barajar(Array.from({ length: r - 2 }, (_, i) => (i + 1) / (r - 1) + rng.elegir([-0.03, 0, 0.03]))).sort((a, b) => a - b), 1];
      const hs = { 1: [1], 2: [0.6, 1], 3: [0.45, 0.72, 1] }[t], nom = (i, j) => `q${i}_${j}`;
      cortes.forEach((c, i) => hs.forEach((h, j) => { p[nom(i, j)] = [(izq + w * c) * h, 10 - 10 * h]; }));
      const u = t - 1, rayo = i => ['O', nom(i, u)], trans = j => [nom(0, j), nom(r - 1, j)], n = parejas(r), i0 = 0, i1 = 2;
      return { pide: '¿Cuántos triángulos hay en total en la figura?', clave: `${r}-${t}`,
        figura: { gira: RECTOS, puntos: p, dibujo: [...muda(cortes.map((_, i) => rayo(i))), ...muda(hs.map((_, j) => trans(j)))] },
        pasos: [
          { pregunta: '¿Qué eliges para fijar un triángulo?', opciones: [
            { texto: 'Dos rayos cualesquiera y una transversal', bien: true, dibuja: [...muda([rayo(i0), rayo(i1), [nom(i0, u), nom(i1, u)]]), { poli: ['O', nom(i0, u), nom(i1, u)] }] },
            { texto: 'Dos rayos vecinos, uno al lado del otro, y una transversal', dibuja: [...muda([rayo(1), rayo(2), [nom(1, u), nom(2, u)]]), { poli: ['O', nom(1, u), nom(2, u)] }], porque: 'Así salen solo los triángulos de un trozo. También hay triángulos de dos trozos o más.' },
            { texto: 'Tres rayos seguidos y una transversal', dibuja: [...muda([rayo(0), rayo(1), rayo(2), [nom(0, u), nom(2, u)]])], porque: 'El triángulo solo usa los dos rayos de los costados. El del medio queda adentro.' }],
          queda: { dibuja: [...muda([rayo(i0), rayo(i1), [nom(i0, u), nom(i1, u)]]), { poli: ['O', nom(i0, u), nom(i1, u)] }] } },
          { pregunta: `¿Cuántas parejas forman los ${r} rayos?`, opciones: [
            { texto: `${r} · ${r - 1} ÷ 2 = ${n}`, bien: true },
            { texto: `${r} · ${r - 1} = ${2 * n}, sin dividir`, porque: 'Así cada pareja sale dos veces: el primero con el segundo y el segundo con el primero.' },
            { texto: `${r} − 1 = ${r - 1}`, porque: 'Esas son solo las parejas de rayos vecinos.' }] },
          ...(t > 1 ? [{ pregunta: '¿Qué pasa con cada una de las transversales?', opciones: [
            { texto: `Con cada una salen otra vez los ${n}`, bien: true },
            { texto: 'Cada transversal nueva suma un solo triángulo', porque: 'Con cada pareja de rayos, la nueva transversal cierra un triángulo distinto. Hay muchas parejas.' },
            { texto: 'Solo vale la que está más lejos del punto', porque: 'Las otras también cierran triángulos, más chicos y con la misma punta.' }],
          queda: { dibuja: muda(hs.map((_, j) => trans(j))) } }] : [])],
        cierre: { texto: t > 1 ? `Son ${n} parejas de rayos y ${t} transversales.` : 'Con una sola transversal, hay tantos triángulos como parejas de rayos.', ec: t > 1 ? [T, ` = ${n} · ${t} = ${n * t}`] : [T, ` = ${n}`] },
        // Cuenta directa: cada par de rayos distintos con cada transversal encierra un área que no es cero.
        comprobar: () => { let k = 0; for (let j = 0; j < t; j++) for (let a = 0; a < r; a++) for (let b = a + 1; b < r; b++) if (area(p, ['O', nom(a, j), nom(b, j)]) > 1e-6) k++; return k === n * t; } };
    } };

  const rectangulos = { id: 'dos-lineas-y-dos-lineas', nombre: 'Dos líneas y dos líneas',
    senal: 'Piden cuántos rectángulos hay en una cuadrícula, de una o de varias casillas.',
    regla: ['R = parejas horizontales · parejas verticales'],
    generar(rng) {
      const h = rng.entero(3, 5), v = rng.entero(3, 6), p = {}, paso = n => { const l = [0]; for (let i = 1; i < n; i++) l.push(l[i - 1] + rng.elegir([2, 3, 4])); return l; }, ys = paso(h), xs = paso(v);
      ys.forEach((y, j) => { p[`a${j}`] = [0, y]; p[`b${j}`] = [xs[v - 1], y]; }); xs.forEach((x, i) => { p[`c${i}`] = [x, 0]; p[`d${i}`] = [x, ys[h - 1]]; });
      ys.forEach((y, j) => xs.forEach((x, i) => { p[`e${i}_${j}`] = [x, y]; }));
      const H = j => [`a${j}`, `b${j}`], V = i => [`c${i}`, `d${i}`], caja = (i, k, j, m) => [`e${i}_${j}`, `e${k}_${j}`, `e${k}_${m}`, `e${i}_${m}`];
      const j0 = rng.entero(0, h - 3), i0 = rng.entero(0, v - 3), ok = caja(i0, i0 + 2, j0, j0 + 2), ph = parejas(h), pv = parejas(v), una = caja(1, 2, 1, 2), fila = caja(0, v - 1, 1, 2);
      return { pide: '¿Cuántos rectángulos hay en total en la figura?', clave: `${h}-${v}`,
        figura: { gira: false, puntos: p, dibujo: muda([...ys.map((_, j) => H(j)), ...xs.map((_, i) => V(i))]) },
        pasos: [
          { pregunta: '¿Qué eliges para fijar un rectángulo?', opciones: [
            { texto: 'Dos líneas horizontales y dos verticales', bien: true, dibuja: [...muda([H(j0), H(j0 + 2), V(i0), V(i0 + 2)]), { poli: ok }] },
            { texto: 'Una casilla de la cuadrícula', dibuja: [...muda(cierra(una)), { poli: una }], porque: 'Así salen solo los rectángulos de una casilla. También hay de dos, de cuatro y de más.' },
            { texto: 'Dos líneas horizontales vecinas', dibuja: [...muda(cierra(fila)), { poli: fila }], porque: 'Con eso queda fijada una fila entera, pero no dónde empieza y dónde termina el rectángulo.' }],
          queda: { dibuja: [...muda([H(j0), H(j0 + 2), V(i0), V(i0 + 2)]), { poli: ok }] } },
          { pregunta: `Hay ${v} líneas verticales. ¿Cuántas parejas forman?`, opciones: [
            { texto: `${v} · ${v - 1} ÷ 2 = ${pv}`, bien: true },
            { texto: `${v} · ${v - 1} = ${2 * pv}, sin dividir`, porque: 'Así cada pareja sale dos veces: izquierda con derecha y derecha con izquierda.' },
            { texto: `${v} − 1 = ${v - 1}`, porque: 'Ese es el número de columnas. También valen dos líneas que no son vecinas.' }] },
          { pregunta: `Las ${h} horizontales forman ${ph} ${ph === 1 ? 'pareja' : 'parejas'}. ¿Cómo sigues?`, opciones: [
            { texto: `Multiplicas: ${ph} · ${pv}`, bien: true },
            { texto: `Sumas: ${ph} + ${pv}`, porque: 'Cada pareja horizontal se combina con todas las verticales: por eso se multiplica.' },
            { texto: `Multiplicas las líneas: ${h} · ${v}`, porque: 'Ese producto cuenta los cruces de la cuadrícula, no los rectángulos.' }] }],
        cierre: { texto: 'Cada pareja de horizontales va con cada pareja de verticales.', ec: [R, ` = ${ph} · ${pv} = ${ph * pv}`] },
        comprobar: () => { let k = 0; for (let j = 0; j < h; j++) for (let m = j + 1; m < h; m++) for (let i = 0; i < v; i++) for (let n = i + 1; n < v; n++) if (area(p, caja(i, n, j, m)) > 0) k++; return k === ph * pv; } };
    } };

  const centro = { id: 'esquina-en-el-centro', nombre: 'Una esquina en el centro del cuadrado',
    senal: 'Un cuadrado tiene un vértice en el centro de otro cuadrado.',
    regla: ['zona común = ', { frac: ['cuadrado', '4'] }],
    generar(rng) {
      const l = 2 * rng.entero(2, 10), a = l / 2, g = rng.elegir([20, 24, 28, 32]), O = [0, 0], L = l * rng.elegir([0.95, 1.05, 1.15]);
      const p = { O, A: [-a, -a], B: [a, -a], C: [a, a], D: [-a, a], M: [a, 0], N: [0, a] };
      // El segundo cuadrado está girado g: corta BC en E y CD en F.
      p.E = [a, a * Math.tan(g * Math.PI / 180)]; p.F = [-a * Math.tan(g * Math.PI / 180), a];
      p.x1 = G.polar(O, L, g); p.x2 = G.polar(O, L * Math.SQRT2, g + 45); p.x3 = G.polar(O, L, g + 90);
      const zona = ['O', 'E', 'C', 'F'];
      return { pide: `ABCD es un cuadrado de lado ${l} y centro O. El otro cuadrado tiene un vértice en O. Halla el área sombreada.`, clave: `${l}-${g}`,
        figura: { puntos: p, dibujo: [...sombra(zona), ...cierra(['A', 'B', 'C', 'D']).map(seg => ({ seg })), ...muda(cierra(['O', 'x1', 'x2', 'x3'])), { punto: 'O' }, { punto: 'E' }, { punto: 'F' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Las perpendiculares de O a los lados', bien: true, dibuja: [{ seg: ['O', 'M'] }, { seg: ['O', 'N'] }, { recto: ['O', 'M', 'C'] }, { recto: ['O', 'N', 'C'] }] },
            { texto: 'El segmento EF, entre los dos cortes', dibuja: [{ seg: ['E', 'F'] }], porque: 'Quedan dos triángulos, y para sus áreas necesitas CE, CF y OE, que no conoces.' },
            { texto: 'La diagonal BD, que pasa por O', dibuja: [{ seg: ['B', 'D'] }], porque: 'Solo toca la zona sombreada en O. No la parte ni la compara con nada conocido.' }],
          queda: { dibuja: [{ seg: ['O', 'M'] }, { seg: ['O', 'N'] }, { recto: ['O', 'M', 'C'] }, { recto: ['O', 'N', 'C'] }] } },
          { pregunta: '¿Qué relación hay entre los triángulos OME y ONF?', opciones: [
            { texto: 'Son iguales: uno es el otro girado 90°', bien: true },
            { texto: 'Uno es más grande, según cuánto gira el cuadrado', porque: 'Al girar, los dos cambian a la vez: lo que gana uno lo gana el otro.' },
            { texto: 'Suman el área de la zona sombreada', porque: 'ONF está en la sombra, pero OME queda afuera. No se suman.' }],
          queda: { dibuja: [{ poli: ['O', 'M', 'E'] }, { poli: ['O', 'N', 'F'] }] } },
          { pregunta: 'Si llevas ONF a OME, ¿qué figura queda?', opciones: [
            { texto: `El cuadrado OMCN, de lado ${a}`, bien: true },
            { texto: `Un cuadrado de lado ${l}, igual que ABCD`, porque: `OM va del centro a un lado: mide la mitad de ${l}.` },
            { texto: 'El triángulo OCM, la mitad de esa esquina', porque: 'Al mover el trozo se llena toda la esquina, a los dos lados de OC.' }],
          queda: { dibuja: [{ poli: ['O', 'M', 'C', 'N'] }] } }],
        cierre: { texto: 'La zona común es la cuarta parte de ABCD, gire lo que gire el otro cuadrado.', ec: [S, ` = ${a} · ${a} = ${a * a}`] },
        comprobar: () => cerca(area(p, zona), a * a, 1e-6) && cerca(G.angulo(p.E, O, p.F), 90, 1e-6) };
    } };

  const iguales = { id: 'partir-en-iguales', nombre: 'Partir en triángulos iguales',
    senal: 'Los vértices de la figura sombreada parten los lados en trozos iguales.',
    regla: ['parte sombreada = ', { frac: ['trozos con sombra', 'trozos en total'] }],
    generar(rng) {
      const forma = rng.elegir(['rombo', 'hexagono', 'paralelogramo']), k = rng.entero(2, 9), p = {};
      let dib, reg, total, n, con, op, todo, pide;
      const dato = { rombo: 8, hexagono: 9, paralelogramo: 4 }[forma];
      total = dato * k; n = dato;
      if (forma === 'rombo') {
        const w = rng.entero(7, 11), h = rng.entero(5, 8);
        Object.assign(p, { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h], M: [w / 2, 0], N: [w, h / 2], P: [w / 2, h], Q: [0, h / 2] }); con = 4; reg = ['M', 'N', 'P', 'Q']; todo = ['A', 'B', 'C', 'D'];
        pide = `M, N, P y Q son puntos medios. El rectángulo tiene área ${total}. Halla el área sombreada.`;
        dib = [['M', 'P'], ['N', 'Q']];
        op = [{ texto: 'Los segmentos MP y NQ', bien: true, dibuja: dib.map(seg => ({ seg })) },
          { texto: 'Las diagonales AC y BD', dibuja: [{ seg: ['A', 'C'] }, { seg: ['B', 'D'] }], porque: 'Parten la sombra en cuatro, pero esos trozos no son iguales a los de afuera.' },
          { texto: 'Solo el segmento MP', dibuja: [{ seg: ['M', 'P'] }], porque: 'Quedan dos mitades, y falta comparar la sombra con las esquinas. Un trazo más las hace iguales.' }];
      } else {
        const x = rng.elegir(forma === 'hexagono' ? [2, 5, 6, 9] : [2, 3, 8, 9]), T3 = { A: [x, rng.entero(8, 10)], B: [0, 0], C: [11, 0] }; Object.assign(p, T3); todo = ['A', 'B', 'C']; p.H = [x, 0];
        if (forma === 'hexagono') {
          const e = (a, b, t) => G.entre(p[a], p[b], t); Object.assign(p, { L: e('A', 'B', 1 / 3), M: e('A', 'B', 2 / 3), N: e('B', 'C', 1 / 3), P: e('B', 'C', 2 / 3), Q: e('C', 'A', 1 / 3), R: e('C', 'A', 2 / 3), m1: e('A', 'B', 0.5), m2: e('B', 'C', 0.5), m3: e('C', 'A', 0.5) });
          con = 6; reg = ['L', 'M', 'N', 'P', 'Q', 'R']; dib = [['L', 'P'], ['M', 'Q'], ['N', 'R']];
          pide = `L, M, N, P, Q y R parten cada lado en tres iguales. ABC tiene área ${total}. Halla el área sombreada.`;
          op = [{ texto: 'Las diagonales LP, MQ y NR del hexágono', bien: true, dibuja: dib.map(seg => ({ seg })) },
            { texto: 'Las tres medianas del triángulo ABC', dibuja: muda([['A', 'm2'], ['B', 'm3'], ['C', 'm1']]), porque: 'Parten la sombra en seis, pero esos trozos no son iguales a los de afuera.' },
            { texto: 'La altura AH, perpendicular al lado BC', dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', x > 5 ? 'B' : 'C'] }], porque: 'Corta la sombra en dos partes que no se pueden comparar con lo de afuera.' }];
        } else {
          Object.assign(p, { M: G.entre(p.A, p.B), N: G.entre(p.A, p.C), P: G.entre(p.B, p.C) }); con = 2; reg = ['A', 'M', 'P', 'N']; dib = [['M', 'N']];
          pide = `M, N y P son puntos medios de los lados. ABC tiene área ${total}. Halla el área sombreada.`;
          op = [{ texto: 'El segmento MN', bien: true, dibuja: [{ seg: ['M', 'N'] }] },
            { texto: 'El segmento BN', dibuja: [{ seg: ['B', 'N'] }], porque: 'Corta la sombra en un triángulo y un cuadrilátero: son trozos distintos.' },
            { texto: 'La altura AH', dibuja: [{ seg: ['A', 'H'] }, { recto: ['A', 'H', x > 5 ? 'B' : 'C'] }], porque: 'Corta la sombra en partes que no se pueden comparar con lo de afuera.' }];
        }
      }
      const figura = forma === 'rombo' ? 'el rectángulo' : 'el triángulo ABC', malo = { rombo: 6, hexagono: 12, paralelogramo: 3 }[forma];
      const mal = { rombo: 'Cuenta de nuevo: cuatro adentro de la sombra y uno en cada esquina.', hexagono: 'Cuenta de nuevo: seis adentro de la sombra y uno en cada punta del triángulo.', paralelogramo: 'Cuenta de nuevo: dos adentro de la sombra y otros dos afuera, junto a B y a C.' }[forma];
      return { pide, clave: `${forma}-${k}`,
        figura: { puntos: p, dibujo: [...sombra(reg), ...cierra(todo).map(seg => ({ seg })), ...cierra(reg).map(seg => ({ seg }))] },
        pasos: [
          { pregunta: '¿Qué trazas para que todo quede en triángulos iguales?', opciones: op, queda: { dibuja: dib.map(seg => ({ seg })) } },
          { pregunta: `¿En cuántos triángulos iguales quedó ${figura}?`, opciones: [
            { texto: `En ${n}`, bien: true },
            { texto: `En ${malo}`, porque: mal },
            { texto: `En ${con}`, porque: 'Esos son solo los que tienen sombra. Faltan los de afuera.' }] },
          { pregunta: '¿Qué parte está sombreada?', opciones: [
            { texto: `${con} de ${n}`, bien: true },
            { texto: `${con} de ${n - con}`, porque: 'Así comparas la sombra con lo de afuera. La parte se toma del total de trozos.' },
            { texto: `1 de ${n}`, porque: `Eso es un solo trozo, y los que tienen sombra son ${con}.` }],
          queda: { dibuja: [{ poli: reg }] } }],
        cierre: { texto: `Cada triángulo mide ${total} ÷ ${n} = ${k}, y ${con} tienen sombra.`, ec: [S, ` = ${con} · ${k} = ${con * k}`] },
        comprobar: () => cerca(area(p, reg) / area(p, todo), con / n, 1e-9) };
    } };

  return { unidad: 'geometria.razonamiento-con-figuras', familias: [escalones, uniones, abanico, iguales, rectangulos, centro] };
});
