/* «Ver el camino» de trigonometria.angulos-en-posicion-normal (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino;
  const igual = (a, b) => Math.abs(a - b) < 1e-6;
  const sg = n => (n < 0 ? `−${-n}` : String(n)), par = p => `(${sg(p[0])},\u00a0${sg(p[1])})`;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  // Una razón entre enteros, simplificada y con el signo adelante: q(6, −4) → −3/2
  const q = (n, d) => { const g = mcd(n, d) || 1, s = n * d < 0 ? '−' : '', a = Math.abs(n) / g, b = Math.abs(d) / g; return b === 1 ? [`${s}${a}`] : [...(s ? [s] : []), { frac: [String(a), String(b)] }]; };
  const TERNAS = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
  const CUAD = [[1, 1], [-1, 1], [-1, -1], [1, -1]], ROM = ['I', 'II', 'III', 'IV'];
  const RAZON = { sen: (x, y, r) => [y, r], cos: (x, y, r) => [x, r], tan: (x, y) => [y, x] };
  // Los ejes: no giran nunca, y sus letras van en la punta.
  function ejes(x0, x1, y0, y1) {
    const h = Math.max(x1 - x0, y1 - y0) * 0.06;
    return { puntos: { O: [0, 0], Ex: [x0, 0], Fx: [x1, 0], Ey: [0, y0], Fy: [0, y1], Lx: [x1, h], Ly: [h, y1] },
      dibujo: [{ recta: ['Ex', 'Fx'], sinPuntos: true }, { recta: ['Ey', 'Fy'], sinPuntos: true }, { texto: 'x', en: 'Lx' }, { texto: 'y', en: 'Ly' }] };
  }
  const plano = (e, puntos, dibujo) => ({ puntos: { ...e.puntos, ...puntos }, dibujo: [...e.dibujo, ...dibujo], gira: false, refleja: false });

  // ---------- 1. La perpendicular desde P ----------
  const punto = { id: 'perpendicular-desde-p', nombre: 'Baja la perpendicular desde P',
    senal: 'Te dan un punto del lado final y piden una razón del ángulo.',
    regla: [{ raiz: [{ sup: ['x', '2'] }, ' + ', { sup: ['y', '2'] }] }, ' = r  (siempre positivo)'],
    generar(rng) {
      const [a, b, r] = rng.elegir(TERNAS), k = rng.entero(1, 3), [sx, sy] = CUAD[k], P = [a * sx, b * sy], raz = rng.elegir(['sen', 'cos']);
      const m = Math.max(a, b), e = ejes(sx < 0 ? -a * 1.15 : -m * 0.45, sx > 0 ? a * 1.15 : m * 0.45, sy < 0 ? -b * 1.15 : -m * 0.4, sy > 0 ? b * 1.15 : m * 0.4);
      const [n, d] = RAZON[raz](...P, r), txt = { sen: 'y entre r', cos: 'x entre r' };
      const mal = { sen: ['x entre r', 'y entre x'], cos: ['y entre r', 'x entre y'] }[raz];
      const es = { 'x entre r': 'el coseno', 'y entre x': 'la tangente', 'y entre r': 'el seno', 'x entre y': 'la cotangente' };
      return { pide: `El lado final de θ pasa por P${par(P)}. Halla ${raz} θ.`, clave: `${a}-${b}-${k}-${raz}`,
        figura: plano(e, { P, H: [P[0], 0], R: [r * sx * 0.999, 0], Q: [P[0] - P[1] * 0.45, P[1] + P[0] * 0.45] }, [{ seg: ['O', 'P'] }]),
        pasos: [
          { pregunta: '¿Qué trazas desde P?', opciones: [
            { texto: 'La perpendicular al eje x', bien: true, dibuja: [{ seg: ['P', 'H'] }, { recto: ['P', 'H', 'O'] }] },
            { texto: 'La perpendicular al lado final', dibuja: [{ seg: ['P', 'Q'], sinPuntos: true }], porque: 'Ese triángulo no tiene como catetos las coordenadas de P, que son tus datos.' },
            { texto: 'Un arco hasta el eje x', dibuja: [{ arco: k === 2 ? ['O', 'R', 'P'] : ['O', 'P', 'R'], punteado: true }], porque: 'El arco copia la distancia OP sobre el eje, pero no deja ningún triángulo rectángulo.' }],
          queda: { dibuja: [{ seg: ['P', 'H'], largo: sg(P[1]) }, { recto: ['P', 'H', 'O'] }, { seg: ['O', 'H'], largo: sg(P[0]) }] } },
          { pregunta: '¿Cuánto vale r, la distancia de O a P?', opciones: [
            { texto: `${r}, por el teorema de Pitágoras`, bien: true },
            { texto: `−${r}, porque P está en el cuadrante ${ROM[k]}`, porque: 'r es una distancia, y una distancia nunca es negativa. El signo lo llevan x e y.' },
            { texto: `${a + b}, la suma de los dos catetos`, porque: 'Esa suma es el camino por los catetos. La hipotenusa sale de la raíz de la suma de cuadrados.' }],
          queda: { dibuja: [{ seg: ['O', 'P'], largo: String(r) }] } },
          { pregunta: `¿Qué división es ${raz} θ?`, opciones: [
            { texto: txt[raz], bien: true },
            ...mal.map(t => ({ texto: t, porque: `Esa división es ${es[t]} de θ.` }))] }],
        cierre: { texto: 'Cada coordenada entra con su signo; r entra positivo.', ec: [`${raz} θ = `, ...q(n, d)] },
        comprobar: () => { const t = Math.atan2(P[1], P[0]); return igual(Math[{ sen: 'sin', cos: 'cos' }[raz]](t), n / d); } };
    } };

  // ---------- 2. Una razón y un signo ----------
  const signo = { id: 'una-razon-y-un-signo', nombre: 'Una razón y un signo',
    senal: 'Te dan el valor de una razón y el signo de otra.',
    regla: ['valor de una razón + signo de otra = un solo cuadrante'],
    generar(rng) {
      const [a, b, r] = rng.elegir(TERNAS), k = rng.entero(1, 3), [sx, sy] = CUAD[k], P = [a * sx, b * sy];
      const da = rng.elegir(['sen', 'cos', 'tan']), otra = da === 'sen' ? 'cos' : 'sen', pideR = da === 'tan' ? 'cos' : 'tan';
      const val = z => { const [n, d] = RAZON[z](...P, r); return n / d; }, sig = (z, c) => { const [n, d] = RAZON[z](CUAD[c][0], CUAD[c][1], 1); return Math.sign(n * d); };
      const L = 5, e = ejes(-L, L, -L, L), f = L * 0.9 / r, pt = c => [a * CUAD[c][0] * f, b * CUAD[c][1] * f];
      const Pk = pt(k), [n, d] = RAZON[pideR](...P, r), [dn, dd] = RAZON[da](...P, r), pos = s => (s > 0 ? 'positivo' : 'negativo'), posA = s => (s > 0 ? 'positiva' : 'negativa');
      const nom = { sen: 'el seno', cos: 'el coseno', tan: 'la tangente' }, dice = (z, s) => `${nom[z]} sería ${z === 'tan' ? posA(s) : pos(s)}`;
      const malos = rng.barajar([0, 1, 2, 3].filter(c => c !== k)).slice(0, 2);
      const X = sg(P[0]), Y = sg(P[1]), buscaX = da === 'sen', falta = buscaX ? P[0] : P[1], cat = buscaX ? 'x' : 'y';
      const plana = q(dn, dd).map(z => (typeof z === 'string' ? z : `${z.frac[0]}/${z.frac[1]}`)).join('');
      return { pide: `${da} θ = ${plana} y ${otra} θ es ${pos(sig(otra, k))}. Halla ${pideR} θ.`, clave: `${a}-${b}-${k}-${da}`,
        figura: plano(e, { P: Pk, H: [Pk[0], 0], P1: pt(malos[0]), P2: pt(malos[1]) }, []),
        pasos: [
          { pregunta: '¿En qué cuadrante va el lado final?', opciones: [
            { texto: `En el cuadrante ${ROM[k]}`, bien: true, dibuja: [{ seg: ['O', 'P'], sinPuntos: true }] },
            ...malos.map((c, i) => { const falla = sig(da, c) !== sig(da, k) ? da : otra; return { texto: `En el cuadrante ${ROM[c]}`, dibuja: [{ seg: ['O', `P${i + 1}`], sinPuntos: true }], porque: `Allí ${dice(falla, sig(falla, c))}, y el dato dice lo contrario.` }; })],
          queda: { dibuja: [{ seg: ['O', 'P'], sinPuntos: true }] } },
          { pregunta: '¿Qué triángulo dibujas con el dato?', opciones: (da === 'tan' ? [
            { texto: `Catetos ${X} y ${Y}, con sus signos`, bien: true },
            { texto: `Catetos ${sg(-P[0])} y ${sg(-P[1])}, con sus signos`, porque: 'La división da lo mismo, pero ese punto cae en el cuadrante opuesto.' },
            { texto: `Un cateto de ${Math.min(a, b)} y una hipotenusa de ${Math.max(a, b)}`, porque: 'La tangente divide un cateto entre el otro. La hipotenusa no entra.' }] : [
            { texto: `Cateto ${sg(buscaX ? P[1] : P[0])} sobre el eje ${buscaX ? 'y' : 'x'} e hipotenusa ${r}`.replace(' sobre el eje y', ' vertical').replace(' sobre el eje x', ' horizontal'), bien: true },
            { texto: `Cateto ${sg(buscaX ? P[1] : P[0])} ${buscaX ? 'horizontal' : 'vertical'} e hipotenusa ${r}`, porque: buscaX ? 'El seno usa y, que se mide en vertical.' : 'El coseno usa x, que se mide en horizontal.' },
            { texto: `Catetos ${sg(buscaX ? P[1] : P[0])} y ${r}, sin conocer la hipotenusa`, porque: `${r} está abajo en ${nom[da]}: es r, la hipotenusa.` }]),
          queda: { dibuja: da === 'tan' ? [{ seg: ['P', 'H'], largo: Y, sinPuntos: true }, { seg: ['O', 'H'], largo: X, sinPuntos: true }, { recto: ['P', 'H', 'O'] }] : [{ seg: ['P', 'H'], ...(buscaX ? { largo: Y } : {}), sinPuntos: true }, { seg: ['O', 'H'], ...(buscaX ? {} : { largo: X }), sinPuntos: true }, { recto: ['P', 'H', 'O'] }, { seg: ['O', 'P'], largo: String(r), sinPuntos: true }] } },
          da === 'tan' ? { pregunta: '¿Cuánto vale r?', opciones: [
            { texto: `${r}, siempre positivo`, bien: true },
            { texto: `−${r}, por el cuadrante`, porque: 'r es una distancia: nunca es negativa.' },
            { texto: `${a + b}, la suma de los catetos`, porque: 'La hipotenusa sale del teorema de Pitágoras, no de sumar los catetos.' }],
          queda: { dibuja: [{ seg: ['O', 'P'], largo: String(r), sinPuntos: true }] } }
            : { pregunta: `¿Cuánto vale ${cat} en este triángulo?`, opciones: [
              { texto: `${sg(falta)}, porque está ${buscaX ? (sx < 0 ? 'a la izquierda' : 'a la derecha') : (sy < 0 ? 'hacia abajo' : 'hacia arriba')}`, bien: true },
              { texto: `${sg(-falta)}, porque está ${buscaX ? (sx < 0 ? 'a la derecha' : 'a la izquierda') : (sy < 0 ? 'hacia arriba' : 'hacia abajo')}`, porque: `Mira el dibujo: en el cuadrante ${ROM[k]}, ${cat} es ${posA(falta)}.` },
              { texto: `${r - Math.abs(buscaX ? P[1] : P[0])}, la diferencia entre ${r} y ${Math.abs(buscaX ? P[1] : P[0])}`, porque: 'En el teorema de Pitágoras se restan los cuadrados, no los lados.' }],
            queda: { dibuja: [buscaX ? { seg: ['O', 'H'], largo: X, sinPuntos: true } : { seg: ['P', 'H'], largo: Y, sinPuntos: true }] } }],
        cierre: { texto: `Con x = ${X}, y = ${Y} y r = ${r}, sale cualquier razón de θ.`, ec: [`${pideR} θ = `, ...q(n, d)] },
        comprobar: () => { const t = Math.atan2(Pk[1], Pk[0]), M = { sen: Math.sin(t), cos: Math.cos(t), tan: Math.tan(t) }; return igual(M[da], val(da)) && igual(M[pideR], n / d) && Math.sign(M[otra]) === sig(otra, k) && [0, 1, 2, 3].filter(c => sig(da, c) === sig(da, k) && sig(otra, c) === sig(otra, k)).length === 1; } };
    } };

  // ---------- 3. El lado final está en una recta ----------
  const recta = { id: 'un-punto-de-la-recta', nombre: 'Elige un punto de la recta',
    senal: 'El lado final está en una recta que pasa por el origen, y no te dan ningún punto.',
    regla: ['cualquier punto del lado final, menos O, da la misma razón'],
    generar(rng) {
      const [a, b, r] = rng.elegir(TERNAS), k = rng.entero(0, 3), [sx, sy] = CUAD[k], P = [a * sx, b * sy], raz = rng.elegir(['sen', 'cos']);
      const m = Math.max(a, b), e = ejes(-m * 1.1, m * 1.1, -m * 1.1, m * 1.1), menos = sx * sy < 0, [n, d] = RAZON[raz](...P, r);
      const A = [-P[0], -P[1]], B = [b * sx, a * sy], ec = `${b}x\u00a0${menos ? '+' : '−'}\u00a0${a}y\u00a0=\u00a00`;
      return { pide: `El lado final de θ está en la recta ${ec}, en el cuadrante ${ROM[k]}. Halla ${raz} θ.`, clave: `${a}-${b}-${k}-${raz}`,
        figura: plano(e, { P, A, B, H: [P[0], 0] }, [{ recta: ['A', 'P'], sinPuntos: true }]),
        pasos: [
          { pregunta: '¿Qué punto del lado final eliges?', opciones: [
            { texto: par(P), bien: true, dibuja: [{ punto: 'P', t: '' }, { seg: ['O', 'P'], sinPuntos: true }] },
            { texto: par(B), dibuja: [{ punto: 'B', t: '' }, { seg: ['O', 'B'], sinPuntos: true }], porque: 'Reemplaza en la ecuación: no da 0, así que ese punto no está en la recta.' },
            { texto: par(A), dibuja: [{ punto: 'A', t: '' }, { seg: ['O', 'A'], sinPuntos: true }], porque: `Está en la recta, pero en la otra mitad: no cae en el cuadrante ${ROM[k]}.` }],
          queda: { dibuja: [{ seg: ['O', 'P'], sinPuntos: true }, { punto: 'P' }] } },
          { pregunta: '¿Qué pasa si eliges otro punto del mismo lado final?', opciones: [
            { texto: 'La razón sale igual: los triángulos son semejantes', bien: true },
            { texto: 'La razón crece, porque los catetos son más largos', porque: 'También crece r, en la misma proporción, y la división no cambia.' },
            { texto: 'La razón cambia de signo, según qué tan lejos esté', porque: 'El signo depende del cuadrante, y todos esos puntos están en el mismo.' }],
          queda: { dibuja: [{ seg: ['P', 'H'], largo: sg(P[1]), sinPuntos: true }, { seg: ['O', 'H'], largo: sg(P[0]), sinPuntos: true }, { recto: ['P', 'H', 'O'] }] } },
          { pregunta: `¿Qué te falta para ${raz} θ?`, opciones: [
            { texto: `r = ${r}, con el teorema de Pitágoras`, bien: true },
            { texto: 'La medida de θ, con un transportador', porque: `Para ${raz} θ basta la división de dos lados; el ángulo no hace falta.` },
            { texto: 'Nada: basta dividir y entre x', porque: 'Esa división es la tangente. El seno y el coseno llevan r abajo.' }],
          queda: { dibuja: [{ seg: ['O', 'P'], largo: String(r), sinPuntos: true }] } }],
        cierre: { texto: 'El punto lo eliges tú: busca uno con coordenadas enteras y en el cuadrante pedido.', ec: [`${raz} θ = `, ...q(n, d)] },
        comprobar: () => igual(b * P[0] + (menos ? 1 : -1) * a * P[1], 0) && !igual(b * B[0] + (menos ? 1 : -1) * a * B[1], 0) && igual(raz === 'sen' ? Math.sin(Math.atan2(P[1], P[0])) : Math.cos(Math.atan2(P[1], P[0])), n / d) };
    } };

  // ---------- 4. Contar cuadrados ----------
  const cuadros = { id: 'contar-cuadrados', nombre: 'Cuenta lados de cuadrados',
    senal: 'El lado final pasa por el vértice de unos cuadrados iguales, sin medidas.',
    regla: ['cada lado vale 1; la izquierda y abajo restan'],
    generar(rng) {
      const k = rng.entero(1, 3), [sx, sy] = CUAD[k]; let m, n; do { m = rng.entero(1, 4); n = rng.entero(1, 4); } while (m === n || m + n > 6 || m + n < 4);
      const raz = rng.elegir(['tan', 'cot']), P = [m * sx, n * sy], M = Math.max(m, n), e = ejes(sx < 0 ? -m - 0.5 : -M * 0.4, sx > 0 ? m + 0.5 : M * 0.4, sy < 0 ? -n - 0.4 : -M * 0.35, sy > 0 ? n + 0.4 : M * 0.35);
      const pts = {}, dib = [], pone = (i, j) => { const w = `c${i}_${j}`, X = i * sx, Y = j * sy; Object.assign(pts, { [`${w}a`]: [X, Y], [`${w}b`]: [X + sx, Y], [`${w}c`]: [X + sx, Y + sy], [`${w}d`]: [X, Y + sy] });
        for (const [u, v] of ['ab', 'bc', 'cd', 'da']) dib.push({ seg: [w + u, w + v], sinPuntos: true }); };
      for (let i = 0; i < m; i++) pone(i, 0); for (let j = 1; j < n; j++) pone(m - 1, j);
      const [u, v] = raz === 'tan' ? [P[1], P[0]] : [P[0], P[1]];
      return { pide: `Los cuadrados son iguales. El lado final de θ pasa por P. Halla ${raz} θ.`, clave: `${m}-${n}-${k}-${raz}`,
        figura: plano(e, { P, H: [P[0], 0], ...pts }, [...dib, { seg: ['O', 'P'] }]),
        pasos: [
          { pregunta: 'No hay medidas. ¿Qué haces con el lado del cuadrado?', opciones: [
            { texto: 'Le pones 1, porque en la división se cancela', bien: true },
            { texto: 'Lo hallas primero, porque sin él no hay respuesta', porque: 'No se puede hallar, y tampoco hace falta: la razón no depende del tamaño del dibujo.' },
            { texto: 'Lo mides con regla sobre la figura de la pantalla', porque: 'La figura puede ser más grande o más chica, y la razón es la misma.' }] },
          { pregunta: '¿Cuáles son las coordenadas de P?', opciones: [
            { texto: par(P), bien: true },
            { texto: par([P[1], P[0]]), porque: 'Primero va x, lo que se avanza en horizontal, y después y, lo que se avanza en vertical.' },
            { texto: par([m, n]), porque: `Contaste bien los lados, pero faltan los signos del cuadrante ${ROM[k]}.` }],
          queda: { dibuja: [{ seg: ['O', 'H'], sinPuntos: true }, { seg: ['H', 'P'], sinPuntos: true }] } },
          { pregunta: `¿Qué división es ${raz} θ?`, opciones: [
            { texto: raz === 'tan' ? 'y entre x' : 'x entre y', bien: true },
            { texto: raz === 'tan' ? 'x entre y' : 'y entre x', porque: `Esa división es la ${raz === 'tan' ? 'cotangente' : 'tangente'}, su recíproca.` },
            { texto: raz === 'tan' ? 'y entre r' : 'x entre r', porque: `Esa división es el ${raz === 'tan' ? 'seno' : 'coseno'}, y además pide r.` }] }],
        cierre: { texto: `P está en el cuadrante ${ROM[k]}: ${k === 2 ? 'los dos signos son negativos y la división sale positiva' : 'los signos son distintos y la división sale negativa'}.`, ec: [`${raz} θ = `, ...q(u, v)] },
        comprobar: () => igual(raz === 'tan' ? Math.tan(Math.atan2(P[1], P[0])) : 1 / Math.tan(Math.atan2(P[1], P[0])), u / v) };
    } };

  // ---------- 5. Dos lados finales en ángulo recto ----------
  const giro = { id: 'dos-triangulos-iguales', nombre: 'Dos triángulos iguales sobre el eje',
    senal: 'OP y OQ miden lo mismo y forman 90°, y conoces solo uno de los puntos.',
    regla: ['P(a, b)  ⇒  Q(−b, a)'],
    generar(rng) {
      const [a, b, r] = rng.elegir(TERNAS), raz = rng.elegir(['sen', 'cos', 'tan']), P = [a, b], Q = [-b, a], [n, d] = RAZON[raz](...Q, r);
      const e = ejes(-b * 1.2, a * 1.2, -Math.max(a, b) * 0.3, Math.max(a, b) * 1.1);
      return { pide: `P tiene coordenadas ${par(P)}. El lado final de θ pasa por Q. Halla ${raz} θ.`, clave: `${a}-${b}-${raz}`,
        figura: plano(e, { P, Q, H: [a, 0], K: [-b, 0], M: G.entre(P, Q), P2: G.por(P, -0.3) }, [{ seg: ['O', 'P'], raya: 1 }, { seg: ['O', 'Q'], raya: 1 }, { recto: ['P', 'O', 'Q'] }]),
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'Desde P y desde Q, perpendiculares al eje x', bien: true, dibuja: [{ seg: ['P', 'H'] }, { seg: ['Q', 'K'] }, { recto: ['P', 'H', 'O'] }, { recto: ['Q', 'K', 'O'] }] },
            { texto: 'El segmento PQ, para cerrar el triángulo OPQ', dibuja: [{ seg: ['P', 'Q'] }], porque: 'OPQ es rectángulo, pero ninguno de sus lados está en los ejes: no da coordenadas.' },
            { texto: 'La prolongación de PO, al otro lado del origen', dibuja: [{ seg: ['O', 'P2'], sinPuntos: true }], porque: 'Eso muestra un ángulo recto más, pero no dice dónde está Q.' }],
          queda: { dibuja: [{ seg: ['P', 'H'], largo: String(b) }, { seg: ['Q', 'K'] }, { seg: ['O', 'H'], largo: String(a) }, { recto: ['P', 'H', 'O'] }, { recto: ['Q', 'K', 'O'] }] } },
          { pregunta: '¿Por qué son iguales los dos triángulos?', opciones: [
            { texto: 'Tienen la misma hipotenusa y los mismos ángulos', bien: true },
            { texto: 'Los dos son triángulos rectángulos sobre el eje x', porque: 'Ser rectángulos no alcanza: podrían tener tamaños y ángulos distintos.' },
            { texto: 'Los dos comparten el vértice O y un cateto del eje', porque: 'OH y OK son segmentos distintos, a cada lado de O.' }],
          queda: { dibuja: [{ poli: ['O', 'H', 'P'] }, { poli: ['Q', 'K', 'O'] }, { ang: ['H', 'O', 'P'], raya: 1 }, { ang: ['O', 'Q', 'K'], raya: 1 }] } },
          { pregunta: '¿Cuáles son las coordenadas de Q?', opciones: [
            { texto: par(Q), bien: true },
            { texto: par([-a, b]), porque: 'Eso refleja P en el eje y. Al girar 90°, los catetos cambian de lugar.' },
            { texto: par([b, a]), porque: 'Los catetos están bien, pero Q está a la izquierda del eje y: su x es negativa.' }],
          queda: { dibuja: [{ seg: ['O', 'K'], largo: `−${b}` }, { seg: ['Q', 'K'], largo: String(a) }] } }],
        cierre: { texto: `Los dos ángulos agudos con vértice en O suman 90°; por eso los catetos se intercambian. ${raz === 'tan' ? '' : `r = ${r}.`}`.trim(), ec: [`${raz} θ = `, ...q(n, d)] },
        comprobar: () => igual(P[0] * Q[0] + P[1] * Q[1], 0) && igual(G.dist([0, 0], P), G.dist([0, 0], Q)) && igual(raz === 'sen' ? Math.sin(Math.atan2(Q[1], Q[0])) : raz === 'cos' ? Math.cos(Math.atan2(Q[1], Q[0])) : Math.tan(Math.atan2(Q[1], Q[0])), n / d) };
    } };

  // ---------- 6. Quitar vueltas ----------
  const R = Math.PI / 180, FN = { sen: Math.sin, cos: Math.cos, tan: Math.tan };
  const NOTA = { sen: { 30: [{ frac: ['1', '2'] }], 45: [{ frac: ['√2', '2'] }], 60: [{ frac: ['√3', '2'] }] }, cos: { 30: [{ frac: ['√3', '2'] }], 45: [{ frac: ['√2', '2'] }], 60: [{ frac: ['1', '2'] }] }, tan: { 30: [{ frac: ['√3', '3'] }], 45: ['1'], 60: ['√3'] } };
  const miles = n => (n >= 10000 ? String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1 ') : String(n));
  const vueltas = { id: 'quitar-vueltas', nombre: 'Quita vueltas enteras',
    senal: 'El ángulo pasa de 360° o es negativo.',
    regla: ['sen (θ + 360° · n) = sen θ'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan']), g = rng.elegir([30, 45, 60]), v = rng.entero(2, 6), neg = rng.moneda(), A = neg ? g - 360 * v : g + 360 * v;
      const ang = neg ? `(−${miles(-A)}°)` : `${miles(A)}°`, val = () => FN[f](A * R);
      const nota = NOTA[f][g];
      // La tangente se repite cada 180° y el coseno no cambia con el signo del ángulo: esos dos caminos sí llegan, y no van de distractor.
      const medias = f === 'tan' ? { texto: neg ? 'Sumas cuartos de vuelta de 90° hasta que sea positivo' : 'Quitas todos los cuartos de vuelta de 90° que tiene', porque: 'Un cuarto de vuelta deja el lado final en otro cuadrante, y la razón cambia.' }
        : { texto: neg ? 'Sumas medias vueltas de 180° hasta que sea positivo' : 'Quitas todas las medias vueltas de 180° que tiene', porque: 'Una media vuelta lleva el lado final al otro lado del origen. Solo la vuelta entera lo deja igual.' };
      const tercera = !neg ? { texto: 'Lo divides entre 360 y usas el cociente', porque: 'El cociente cuenta las vueltas. El ángulo que queda es el resto.' }
        : f === 'cos' ? { texto: 'Le borras el signo menos y cambias el signo del resultado', porque: 'Eso pasa con el seno. El coseno de un ángulo y el de su opuesto valen lo mismo.' }
          : { texto: 'Le borras el signo menos y sigues', porque: 'El signo dice que el giro es horario: sin él, el lado final cae en otro lugar.' };
      const resto = neg ? g - 360 : null;
      return { pide: 'Halla el valor sin calculadora.', clave: `${f}${A}`, vale: val, valores: () => [[]],
        expresion: [`${f} `, { marca: 'a', partes: [ang] }],
        pasos: [
          { pregunta: '¿Qué cambias en el ángulo?', opciones: [
            { texto: neg ? 'Sumas vueltas de 360° hasta que sea positivo' : 'Quitas todas las vueltas de 360° que tiene', bien: true, marca: 'a' },
            { ...medias, marca: 'a' }, { ...tercera, marca: 'a' }] },
          { pregunta: neg ? '¿Cuántas vueltas sumas para quedar entre 0° y 360°?' : '¿Cuántas vueltas quitas para quedar entre 0° y 360°?', opciones: [
            { texto: `${v}, que son ${miles(360 * v)}°`, bien: true },
            { texto: `${v - 1}, que son ${miles(360 * (v - 1))}°`, porque: neg ? `Quedaría ${resto}°: todavía es negativo.`.replace('-', '−') : `Quedaría ${g + 360}°: todavía hay una vuelta entera.` },
            { texto: `${v + 1}, que son ${miles(360 * (v + 1))}°`, porque: neg ? `Quedaría ${g + 360}°: te pasaste de una vuelta.` : `Quedaría −${360 - g}°: te pasaste, y el ángulo sale negativo.` }],
          queda: { ec: [`${f} (${neg ? `−${miles(-A)}° + ${miles(360 * v)}°` : `${miles(A)}° − ${miles(360 * v)}°`})`], vale: () => FN[f](g * R) } },
          { pregunta: '¿Qué queda?', opciones: [
            { ec: [`${f} ${g}°`], bien: true, vale: () => FN[f](g * R) },
            { ec: [`−${f} ${g}°`], vale: () => -FN[f](g * R), porque: 'Con vueltas enteras el lado final es el mismo, y el signo no cambia.' },
            { ec: [`${f} ${15 + g}°`], vale: () => FN[f]((15 + g) * R), porque: `Revisa la cuenta: ${neg ? `${miles(360 * v)} − ${miles(-A)}` : `${miles(A)} − ${miles(360 * v)}`} es ${g}.` }],
          queda: { ec: [`${f} ${g}°`], vale: () => FN[f](g * R) } }],
        cierre: { texto: `El ángulo dado y el de ${g}° son coterminales: tienen el mismo lado final y las mismas razones.`, ec: [`${f} ${g}° = `, ...nota] } };
    } };

  // ---------- 7. Coterminales con condición ----------
  const condicion = { id: 'diferencia-de-coterminales', nombre: 'La diferencia son vueltas enteras',
    senal: 'Dos ángulos son coterminales y uno es varias veces el otro.',
    regla: ['α − β = 360° · n'],
    generar(rng) {
      let k, n, D; do { k = rng.elegir([3, 4, 5, 6, 7, 9, 10, 11, 13]); D = 360 / (k - 1); n = rng.entero(2, 6); } while (n === k || n % (k - 1) === 0 || n > 2 * (k - 1));
      const b = D * n, c = rng.entero(3, 7) * D / 10, lo = Math.max(0, Math.round(b - c)), hi = Math.round(b + c);
      return { pide: `α y β son coterminales. β está entre ${lo}° y ${hi}°. Halla β.`, clave: `${k}-${n}`,
        expresion: [{ marca: 'a', partes: ['α'] }, ' = ', { marca: 'b', partes: [`${k}β`] }],
        pasos: [
          { pregunta: '¿Qué significa que sean coterminales?', opciones: [
            { texto: 'Su diferencia es un número entero de vueltas', bien: true },
            { texto: 'Su suma es una vuelta completa de 360°', porque: '100° y 260° suman 360° y sus lados finales están en lugares distintos.' },
            { texto: 'Los dos ángulos tienen la misma medida', porque: '30° y 390° son coterminales, y miden distinto.' }],
          queda: { ec: ['α − β = 360° · n'] } },
          { pregunta: `¿Qué queda al poner ${k}β en lugar de α?`, opciones: [
            { ec: [`${k - 1}β = 360° · n`], bien: true },
            { ec: [`${k + 1}β = 360° · n`], porque: `Es una diferencia: a ${k}β se le quita una β.` },
            { ec: [`${k}β = 360° · n`], porque: `Falta quitar β: ${k}β − β.` }],
          queda: { ec: [`${k - 1}β = 360° · n`] } },
          { pregunta: '¿Cómo eliges n?', opciones: [
            { texto: 'Pruebas valores hasta caer en el intervalo', bien: true },
            { texto: 'Tomas n = 1, porque es la primera vuelta completa', porque: `Con n = 1 sale β = ${D}°, que está fuera del intervalo.` },
            { texto: `Tomas n = ${k}, el mismo número que multiplica a β`, porque: `n cuenta vueltas y no tiene relación con ese número. Con n = ${k} sale β = ${D * k}°.` }],
          queda: { ec: [`β = ${D}° · n`] } }],
        cierre: { texto: `Con n = ${n}, β cae entre ${lo}° y ${hi}°. Otro valor de n lo saca de ahí.`, ec: [`β = ${D}° · ${n} = ${b}°`] },
        comprobar: () => { const s = []; for (let z = Math.ceil(lo); z <= hi; z += 0.5) if (z > lo && z < hi && igual(((k * z - z) % 360), 0)) s.push(z); return s.length === 1 && s[0] === b && Number.isInteger(D) && (D < lo || D > hi) && (D * k < lo || D * k > hi); } };
    } };

  return { unidad: 'trigonometria.angulos-en-posicion-normal', familias: [punto, signo, recta, cuadros, giro, vueltas, condicion] };
});
