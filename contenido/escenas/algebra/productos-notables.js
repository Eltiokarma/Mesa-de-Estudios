/*
 * Productos notables en 3D (docs/holograma.md, «El molde»). La unidad (contenido/teoria/algebra/productos-notables.js) es la
 * dueña de los números y de los textos; aquí se arma lo que pasa en la mesa. Qué dice la profundidad en cada idea:
 *   cuadrado-suma        la altura es cuántas veces se contó cada pedazo: en la esquina hay dos pisos
 *   suma-por-diferencia  la tira sale de la plancha, gira en el aire y completa el tablero: es la misma madera
 *   cubo-binomio         el taco se abre en sus tres direcciones y se ven las ocho piezas, también las de atrás
 *   radicales-dobles     la altura es el valor: una raíz nunca queda debajo del piso
 *   racionalizar         la fracción es una rampa: si crecen lo mismo el alto y el largo, la inclinación no cambia
 * Colores: a naranja, b turquesa, lo del medio violeta.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['algebra.productos-notables'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  const { l, b, num } = M, d = q.datos || {}, v = q.valores || {}, S = Math.SQRT2;
  const DURA = 1500;

  // ---------- el terreno ----------
  if (d.objeto === 'terreno' && d.modo !== 'cede') {
    const { a, b: k } = d, T = a + k, x0 = -T / 2, y0 = -T / 2, h = 0.7, s = q.momento === 'juega' ? 0.22 : 0.12, out = [];
    out.push(b('aa', x0, y0, 0, x0 + a, y0 + a, h, 'o', { txt: q.momento === 'juega' ? `${a * a}` : 'a²', cara: 'tapa', tam: 22 }));
    out.push(b('ab1', x0 + a + s, y0, 0, x0 + T + s, y0 + a, h, 'f', { txt: q.momento === 'juega' ? `${a * k}` : 'ab', cara: 'tapa', tam: 16 }), b('ab2', x0, y0 + a + s, 0, x0 + a, y0 + T + s, h, 'f', { txt: q.momento === 'juega' ? `${a * k}` : 'ab', cara: 'tapa', tam: 16 }));
    out.push(b('bb', x0 + a + s, y0 + a + s, 0, x0 + T + s, y0 + T + s, h, 'i', { txt: q.momento === 'juega' ? `${k * k}` : 'b²', cara: 'tapa', tam: 15 }));
    out.push(l('ta', [x0 + a / 2, y0, 0], [{ t: q.momento === 'juega' ? `a = ${a} m` : 'a', c: 'o' }], { dy: 14 }), l('tb', [x0 + a + s + k / 2, y0, 0], [{ t: q.momento === 'juega' ? `b = ${k}` : 'b', c: 'i' }], { dy: 14 }));
    if (q.momento === 'juega') out.push(M.asa('asa', [x0 + T + s, y0 + T + s, h], [{ control: 'b', dir: [0.5, 0.5, 0] }], 'i'));
    const m = q.momento === 'juega' ? Math.max(12, T) / 2 + 0.5 : T / 2 + 0.6; out.unshift(b('pasto', -m, -m, -0.12, m, m, -0.01, undefined, { m: 'pasto', sinFilo: true })); return { cuerpos: out, caja: [m, m, 1.2], ancho: m, alto: 3, vuelca: 0.72, aire: 14, dice: 'Jala la esquina para ensanchar las franjas, o usa − y +.' };
  }
  if (d.objeto === 'terreno') {
    const { a, b: k } = d, r = a - k, fase = q.momento === 'mira' || q.momento === 'regla' ? Math.min(4, (q.estado || {}).paso || 0) : q.real ? 3 : 0, C = M.cede(a, k, fase, { celdas: true }), out = C.cuerpos, y = C.y0, x = C.x0;
    const cuenta = { 0: '49 m²', 1: '49 − 14 = 35', 2: '35 − 14 = 21', 3: '21 + 4 = 25', 4: '5 · 5 = 25 m²' }, arriba = [x + a / 2, y + a, C.h + 2 * C.H + 1.0];
    if (q.momento === 'predice' && !q.real) {   // las dos franjas, marcadas en el aire; la apuesta deja en pie lo que quedaría
      const n = { c: 25, esquina: 21, una: 35 }[q.apuesta];
      if (n === undefined) out.push(b('vf1', x + r, y, C.h + 0.3, x + a, y + a, C.h + 0.32, 'f', { hueco: true }), b('vf2', x, y + r, C.h + 0.5, x + a, y + a, C.h + 0.52, 'f', { hueco: true }), l('ta', [x + a / 2, y, 0], [{ t: '7 m', c: 'o' }], { dy: 14 }), l('tb', [x + a, y + r + k / 2, C.h + 0.5], [{ t: '2 m', c: 'i' }], { ancla: 'izq', dy: 0, dx: 6 }));
      else { let falta = q.apuesta === 'esquina' ? 4 : 0; for (const c of out) { const m = /^c(\d)-(\d)$/.exec(c.k); if (!m) continue; const i = +m[1], j = +m[2]; let fuera = i >= r || (q.apuesta !== 'una' && j >= r); if (!fuera && falta && i >= r - 2 && j >= r - 2) { fuera = true; falta--; } if (fuera) { c.hueco = true; c.op = 0.4; c.p[5] = 0.05; } } out.push(l('sale', [x + r / 2, y, 0], [{ t: `quedarían ${n} m²`, c: 'o' }], { dy: 16, tam: 18 })); }
    } else {
      out.push(l('cuenta', arriba, [{ t: cuenta[fase], c: fase === 4 ? 'o' : 't' }], { tam: 20 }));
      if (fase === 2) out.push(l('dos', [x + a, y + r + 1, C.h + 1.6 * C.H], [{ t: '2 veces', c: 'i' }], { ancla: 'izq', dx: 9, tam: 16 }));
      if (fase === 3) out.push(l('uno', [x + a + 1.45, y + r + 1, C.H], [{ t: '+4', c: 'i' }], { dy: -16, tam: 18 }));
      if (fase === 0) out.push(l('ta', [0, y, 0], [{ t: '7 m', c: 'o' }], { dy: 14 })); else if (fase >= 3) out.push(l('ta', [x + r / 2, y, 0], [{ t: '5 m', c: 'o' }], { dy: 14 }));
      if (q.real && q.apuesta && q.apuesta !== 'c') out.push(M.apuesta([x + a / 2, y, 0], { al8: '45 m²', esquina: '21 m²', una: '35 m²' }[q.apuesta], { dy: 34 }));
    }
    out.unshift(b('pasto', -3.9, -3.9, -0.12, 5.9, 3.9, -0.01, undefined, { m: 'pasto', sinFilo: true }));
    return { cuerpos: M.corre(out, -1.0), caja: [4.9, 3.9, 3.0], ancho: 4.4, alto: 3.4, vuelca: 0.62, dura: q.momento === 'mira' || q.real ? DURA : 0, aire: 8 };
  }

  // ---------- la plancha de triplay ----------
  if (d.objeto === 'triplay') {
    const e = Object.assign({}, d, (d.pasos || [])[(q.estado || {}).paso || 0]), { a, b: k } = e, h = a * 0.05, out = [], junto = q.momento === 'juega', gir = !!e.f || !!e.soloTablero, m = a * 0.74, al = a - k;
    // Plancha: la pieza grande a × (a − b) y, delante, la tira (a − b) × b. Al girarla queda parada al costado.
    const x0 = -a / 2 - (gir ? k / 2 : 0), y0 = -al / 2, hue = a * 0.012;
    if (e.soloTablero) out.push(b('tab', -(a + k) / 2, -al / 2, 0, (a + k) / 2, al / 2, h, 'o', { txt: '?', cara: 'tapa', tam: 34, ctxt: 't' }), l('t1', [0, -al / 2, 0], '31', { dy: 14, tam: 18 }), l('t2', [(a + k) / 2, 0, h], '29', { ancla: 'izq', dx: 8, tam: 18 }));
    else {
      out.push(b('gran', x0, y0, 0, x0 + a, y0 + al, h, 'o', { txt: junto ? undefined : undefined }));
      const px = gir ? x0 + a + k / 2 + hue : x0 + al / 2, py = gir ? 0 : y0 - k / 2 - hue; out.push({ k: 'tira', t: 'caja', p: [px, py, 0, al, k, h, gir ? 90 : 0], c: 'f', arco: a * 0.34, toca: 'tira' });
      if (!gir) out.push(b('esq', x0 + al + hue, y0 - k - hue, 0, x0 + a, y0 - hue, h, 'i', { hueco: true }), l('tesq', [x0 + a, y0 - k / 2, 0], [{ t: `falta ${k} · ${k}`, c: 'i' }], { dx: 6, dy: k < 2 ? 14 : 4, ancla: k < 2 ? 'der' : 'izq' }), l('t1', [x0 + al / 2, y0 - k, 0], [{ t: `${al}`, c: 'f' }], { dy: 14, tam: 18 }), l('t2', [x0, 0, h], [{ t: `${a}`, c: 'o' }], { ancla: 'der', dx: -8, tam: 18 }));
      else out.push(l('t1', [k / 2, y0, 0], [{ t: `${a}`, c: 'o' }, { t: ' + ' }, { t: `${k}`, c: 'i' }, { t: ` = ${a + k}` }], { dy: 16, tam: 18 }), l('t2', [x0, 0, h], [{ t: `${a}`, c: 'o' }, { t: ' − ' }, { t: `${k}`, c: 'i' }], { ancla: 'der', dx: -6, tam: 17 }));
      out.push(l('area', [0, al / 2, h], [{ t: junto ? `${a * a} − ${k * k} = ${a * a - k * k} dm²` : `${a * a} − ${k * k} = ${a * a - k * k}` }], { dy: -18, tam: 19 }));
    }
    if (q.momento === 'predice') {
      const n = { c: 899, falta: 900, suma: 901, dos: 898 }[q.apuesta];
      if (!q.real && n) {   // la apuesta: la plancha de 900 cuadritos y lo que se le pone o se le quita
        out.length = 0; const s = a / 2; out.push(b('gran', -s, -s, 0, s, s, h, 'o')); const u = 3.2, X = s + 1.2;
        if (n === 901) out.push(b('mas0', X, -u / 2, 0, X + u, u / 2, u, 'i')); for (let i = 0; i < 900 - n; i++) out.push(b(`men${i}`, X, -s + 2 + i * (u + 1), 0, X + u, -s + 2 + u + i * (u + 1), u, 'i', { hueco: true }));
        out.push(l('sale', [0, s, h], n === 900 ? '900, entero' : n > 900 ? '900 + 1 = 901' : `900 − ${900 - n} = ${n}`, { dy: -18, tam: 20 }), l('t1', [0, -s, 0], [{ t: '30', c: 'o' }], { dy: 14, tam: 18 }));
      }
      if (q.real && q.apuesta !== 'c') out.push(M.apuesta([0, y0, 0], n, { dy: 38 }));
    }
    if (q.momento === 'mira' && (q.estado || {}).paso === 1) out.find(c => c.k === 'area').partes = [{ t: '(30 + 1)(30 − 1)' }];
    return { cuerpos: out, caja: [m, a * 0.56, h + a * 0.1], ancho: m, alto: a * 0.5, vuelca: 0.8, aire: 10, dura: q.momento === 'mira' || q.real ? DURA : junto ? 900 : 0, toque: (id, w) => (id === 'tira' && 'f' in v ? { f: v.f ? 0 : 1 } : null), dice: 'Toca la tira para girarla, o usa el botón de abajo.' };
  }

  // ---------- el taco ----------
  if (d.objeto === 'taco') {
    const e = Object.assign({}, d, (d.pasos || [])[(q.estado || {}).paso || 0]), { a, b: k } = e, L = a + k, out = [], ab = e.abrir ? L * 0.16 : 0, ent = e.cortes === false && !e.abrir, juego = q.momento === 'juega';
    const tr = i => (i ? [a - L / 2 + ab / 2, L / 2 + ab / 2] : [-L / 2 - ab / 2, a - L / 2 - ab / 2]), ap = { c: 133, suma: 313, tres: 273, entero: 343, al11: 343 }[q.apuesta];
    if (q.momento === 'predice' && !q.real && ap) {   // la apuesta: del taco de 343 se saca un bocado de ese tamaño
      const X = -L / 2, bl = { 313: [2, 5, 3], 273: [2, 5, 7], 343: null }[ap];
      if (ap === 133) out.push(b('p000', X, X, 0, X + a, X + a, a, 'o'), b('p111', X + a, X + a, a, X + L, X + L, L, 'i'), b('todo', X, X, 0, X + L, X + L, L, 'f', { hueco: true, op: 0.6 }));
      else if (!bl) out.push(b('ent', X, X, 0, X + L, X + L, L, undefined, { m: 'madera' })); else { const [bw, bd, bh] = bl; out.push(b('r1', X, X, 0, X + L - bw, X + L, L, undefined, { m: 'madera' }), b('r2', X + L - bw, X + bd, 0, X + L, X + L, L, undefined, { m: 'madera' })); if (bh < L) out.push(b('r3', X + L - bw, X, 0, X + L, X + bd, L - bh, undefined, { m: 'madera' })); out.push(b('boc', X + L - bw + 1.2, X - 1.6, L - bh, X + L + 1.2, X + bd - 1.6, L, 'f', { hueco: true })); }
      out.push(l('sale', [0, L / 2, L], ap === 133 ? 'a³ + b³ = 133' : ap === 343 ? '7³ = 343, el taco entero' : `343 − ${343 - ap} = ${ap}`, { dy: -20, tam: 19 }));
    } else if (ent) out.push(b('ent', -L / 2, -L / 2, 0, L / 2, L / 2, L, undefined, { m: 'madera', txt: q.momento === 'mira' ? '343' : undefined, ctxt: 't', tam: 26 }), l('ar', [0, -L / 2, 0], [{ t: 'a', c: 'o' }, { t: ' + ' }, { t: 'b', c: 'i' }, { t: ` = ${L}` }], { dy: 16, tam: 18 }));
    else {
      const solo = q.real ? 'esquinas' : e.solo, n = { 0: 0, 1: 0 };
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let m = 0; m < 2; m++) {
        const s = i + j + m, x = tr(i), y = tr(j), z = m ? [a + ab, L + ab] : [0, a], medio = s === 1 || s === 2, fuera = (solo === 'medio' && !medio) || (solo === 'esquinas' && medio), c = s === 0 ? 'o' : s === 3 ? 'i' : 'f';
        out.push(b(`p${i}${j}${m}`, x[0], y[0], z[0], x[1], y[1], z[1], c, { hueco: fuera, op: fuera ? 0.35 : 1, toca: fuera ? undefined : medio ? 'medio' : 'cubos', txt: fuera || ab === 0 ? undefined : { 0: 'a³', 3: 'b³' }[s], ctxt: 't', tam: 17, cuando: [0.05 + 0.07 * s, 0.7 + 0.07 * s] }));
      }
      if (!q.real && !e.tramos && e.tramos !== undefined) void 0;
      if (juego || (q.momento !== 'mira' && !q.real)) out.push(l('ta', [(tr(0)[0] + tr(0)[1]) / 2, -L / 2 - ab / 2, 0], [{ t: juego ? `a = ${a}` : 'a', c: 'o' }], { dy: 16 }), l('tb', [(tr(1)[0] + tr(1)[1]) / 2, -L / 2 - ab / 2, 0], [{ t: juego ? `b = ${k}` : 'b', c: 'i' }], { dy: 16 }));
      if (juego) out.push(M.asa('asa', [L / 2 + ab / 2, -L / 2 - ab / 2, L + ab], [{ control: 'b', dir: [0.5, -0.5, 1] }], 'i'), l('tot', [0, L / 2, L + ab], `${L}³ = ${L ** 3} cm³`, { dy: -20, tam: 20 }));
      const st = (q.estado || {}).paso; if (q.momento === 'mira' || q.real) out.push(l('tot', [0, L / 2, L + ab], q.real || st === 3 ? [{ t: '343 − 210 = ' }, { t: '133' }] : st === 2 ? [{ t: 'las seis del medio: 210', c: 'f' }] : [{ t: 'a³', c: 'o' }, { t: ' + ' }, { t: 'las seis', c: 'f' }, { t: ' + ' }, { t: 'b³', c: 'i' }], { dy: -20, tam: 18 }));
      if (q.real && q.apuesta !== 'c') out.push(M.apuesta([0, -L / 2, 0], ap, { dy: 34 }));
    }
    const mL = juego ? Math.max(5, L) : L, m = mL * 0.82, z = mL * 1.2; return { cuerpos: out, caja: [m, m * 0.8, z], ancho: m, alto: z, vuelca: 0.2, giro: -0.5, aire: 22, dura: q.momento === 'mira' || q.real ? DURA : juego ? 700 : 0, toque: id => (/^(medio|cubos)$/.test(id) && 'abrir' in v ? { abrir: v.abrir ? 0 : 1 } : null), dice: 'Jala la esquina para cambiar b, o toca el taco para abrirlo. Con el dedo, gira.' };
  }

  // ---------- la mesa de cuatro planchas ----------
  if (d.objeto === 'mesa') {
    const { x, y } = d, A = Math.sqrt(x), B = Math.sqrt(y), T = A + B, x0 = -T / 2, h = 0.28, s = 0.05, out = [], op = { cara: 'tapa', tam: 18 }, m = 2.75;
    out.push(b('x', x0, x0, 0, x0 + A, x0 + A, h, 'o', Object.assign({ txt: num(x) }, op)), b('xy1', x0 + A + s, x0, 0, x0 + T + s, x0 + A, h, 'f', Object.assign({ txt: `√${num(x * y)}` }, op, { tam: 15 })), b('xy2', x0, x0 + A + s, 0, x0 + A, x0 + T + s, h, 'f', Object.assign({ txt: `√${num(x * y)}` }, op, { tam: 15 })), b('y', x0 + A + s, x0 + A + s, 0, x0 + T + s, x0 + T + s, h, 'i', Object.assign({ txt: num(y) }, op)));
    out.push(l('tx', [x0 + A / 2, x0, 0], [{ t: `√${num(x)}`, c: 'o' }], { dy: 15 }), l('ty', [x0 + A + B / 2, x0, 0], [{ t: `√${num(y)}`, c: 'i' }], { dy: 15 }), l('tot', [0, -x0, h], [{ t: num(x + y) }, { t: ' + ' }, { t: `2√${num(x * y)}`, c: 'f' }], { dy: -22, tam: 20 }));
    return { cuerpos: out, caja: [m, m, 0.5], ancho: m, alto: 1.2, vuelca: 0.72, aire: 16 };
  }

  // ---------- radicales dobles: los pares y el valor ----------
  if (q.idea === 'radicales-dobles' && q.momento !== 'ahora-tu' && q.momento !== 'resuelve') {
    const corte = (q.estado || {}).corte || 0, st = q.paso, out = [], R3 = Math.sqrt(3);
    if (q.momento === 'predice') {   // la altura es el valor; el piso es 0
      const vals = { c: [2 - R3, '2 − √3'], orden: [R3 - 2, '√3 − 2'], reparte: [Math.sqrt(7) - Math.sqrt(12), '√7 − √12'], par: [Math.sqrt(6) - 1, '√6 − 1'] }, w = 0.16, real = Math.sqrt(7 - 2 * Math.sqrt(12)), z = 0.9;
      out.push(M.lamina('piso', [[-1.6, -0.7, z], [1.6, -0.7, z], [1.6, 0.7, z], [-1.6, 0.7, z]], 't', { a: 0.16, a0: 0.1 }), l('cero', [-1.6, -0.7, z], '0', { ancla: 'izq', dx: 4, dy: 14, tam: 18 }));
      if (q.apuesta) { const [x, t] = vals[q.apuesta]; out.push(b('col', 0.55 - w, -w, z + Math.min(0, x), 0.55 + w, w, z + Math.max(0, x), x < 0 ? 'h' : 'f', { atras: x < 0 ? 0.01 : 0 }), l('colt', [0.55, 0, z + Math.max(0, x)], [{ t: `${t} ≈ ${num(x)}`, c: x < 0 ? 'h' : 'f' }], { dy: -18, tam: 17 })); if (q.real && q.apuesta !== 'c' && q.real) out[out.length - 1].partes = [{ t: `Tu apuesta: ${num(x)}` }]; }
      if (q.real) out.push(b('ver', -0.55 - w, -w, z, -0.55 + w, w, z + real, 'o', { cuando: [0.2, 0.9], viene: [0, 0, -real] }), l('vert', [-0.55, 0, z + real], [{ t: '√(7 − 2√12) ≈ 0,27', c: 'o' }], { dy: -18, tam: 16 })); else out.push(l('preg', [-1.5, 0, z + 1.1], [{ t: '√(7 − 2√12) = ?', c: 'o' }], { ancla: 'izq', tam: 18 }));
      return { cuerpos: out, caja: [1.7, 0.7, 2.6], ancho: 1.7, alto: 2.6, vuelca: 0.12, dura: q.real ? DURA : 500 };
    }
    if (q.momento === 'lee') return null;
    if (corte < 2 || st === 1) {   // tres pares que suman 7: el producto son los cuadritos que encierran
      // Uno detrás de otro: el mismo largo repartido entre los dos lados (siempre 7), pero cada vez entran más cuadritos.
      [[6, 1], [5, 2], [4, 3]].forEach(([x, y], i) => { const x0 = -3.2, y0 = [4.1, 0.6, -3.9][i], w = 0.12;
        out.push(b(`vx${i}`, x0, y0 - 0.42, 0, x0 + x, y0 - 0.12, 0.3, 'o', { toca: `par${i}` }), b(`vy${i}`, x0 - 0.42, y0, 0, x0 - 0.12, y0 + y, 0.3, 'i', { toca: `par${i}` }), l(`nx${i}`, [x0 + x / 2, y0 - 0.42, 0], [{ t: `${x}`, c: 'o' }], { dy: 11, tam: 17 }), l(`ny${i}`, [x0 - 0.42, y0 + y / 2, 0.3], [{ t: `${y}`, c: 'i' }], { ancla: 'der', dx: -6, tam: 17 }));
        if (corte >= 2) for (let a = 0; a < x; a++) for (let c = 0; c < y; c++) out.push(b(`t${i}-${a}-${c}`, x0 + a + w / 2, y0 + c + w / 2, 0, x0 + a + 1 - w / 2, y0 + c + 1 - w / 2, i === 2 ? 0.75 : 0.35, i === 2 ? 'f' : 't', { viene: [0, 0, 3], cuando: [0.03 * (a + c) + 0.12 * i, 0.4 + 0.03 * (a + c) + 0.12 * i], toca: `par${i}` }));
        out.push(l(`p${i}`, [x0 + x + 0.3, y0 + y / 2, 0.2], [corte >= 2 ? { t: `${x} · ${y} = ${x * y}`, c: i === 2 ? 'f' : 't' } : { t: `${x} + ${y} = 7` }], { ancla: 'izq', dx: 4, tam: i === 2 && corte >= 2 ? 20 : 16 })); });
      return { cuerpos: out, caja: [4.6, 4.9, 1.2], ancho: 4.4, alto: 2, vuelca: 0.6, dura: DURA };
    }
    if (st === 3) {   // al cuadrado vuelve: es un terreno de lado 2 al que se le ceden franjas de √3
      const C = M.cede(2, R3, 2, { u: 0.42, h: 0.12, alto: 0.15 }), y = C.y0, x = C.x0; out.push(...C.cuerpos.map(c => Object.assign(c, { viene: [0, 0, 1.2] })), l('c0', [0, 1, 1.1], [{ t: '4', c: 'o' }, { t: ' − 2 · ' }, { t: '2√3', c: 'f' }, { t: ' + ' }, { t: '3', c: 'i' }, { t: ' = 7 − 2√12' }], { dy: -16, tam: 18 }), l('c1', [x + C.r / 2, y, 0], [{ t: '2 − √3', c: 'o' }], { dy: 15 }), l('c2', [1, y, 0], [{ t: 'lado 2', c: 'o' }], { dy: 15, dx: -10 }));
      return { cuerpos: out, caja: [1.35, 1.15, 1.2], ancho: 1.3, alto: 1.3, vuelca: 0.62, dura: DURA, aire: 14 };
    }
    // las dos raíces, una junto a otra: la mayor primero, y lo que sobresale es el resultado
    const w = 0.2, dif = 2 - R3; out.push(b('r4', -0.62, -w, 0, -0.62 + 2 * w, w, 2, 'o'), b('r3', 0.02, -w, 0, 0.02 + 2 * w, w, R3, 'i'), l('t4', [-0.42, -w, 1], [{ t: '√4 = 2', c: 'o' }], { ancla: 'der', dx: -28, tam: 19 }), l('t3', [0.22, -w, 0.9], [{ t: st === 4 ? '√3 ≈ 1,73' : '√3', c: 'i' }], { ancla: 'izq', dx: 28, tam: 19 }), b('dif', 0.02, -w, R3 + 0.01, 0.02 + 2 * w, w, 2, 'f', { hueco: st !== 4, viene: [0, 0, 0.8], cuando: [0.5, 1], cerco: st === 4 }), l('td', [0.42, 0, 2], [{ t: st === 4 ? 'sobra 0,27' : '2 − √3', c: 'f' }], { ancla: 'izq', dx: 8, dy: 2, tam: 18 }));
    return { cuerpos: M.corre(out, -0.25), caja: [1.5, 0.4, 2.3], ancho: 1.2, alto: 2.3, vuelca: 0.15, giro: -0.12, dura: DURA };
  }

  // ---------- racionalizar: la fracción es una rampa ----------
  if (q.idea === 'racionalizar' && q.momento !== 'ahora-tu' && q.momento !== 'resuelve') {
    const out = [], st = q.paso, juego = d.objeto === 'cometa', rampa = (k, n, m, y, c, o) => M.perfil(k, [[0, 0], [n, 0], [n, m]], y, y + 0.5, c, o);
    if (juego) {
      const D = v.d || d.d || 1, por = v.por || 'nada', f = { nada: 1, raiz: S, dos: 2, arriba: 1 }[por], n = S * f, m = D * (por === 'arriba' ? S : f), lin = 3.3, mal = por === 'arriba';
      out.push(M.linea('ley', [[0, 0, 0], [lin, 0, lin * D / S]], 't', { guion: [5, 5], g: 1.6, halo: 0, a: 0.8 }), rampa('base', S, D, 0.75, 't', { hueco: true }), rampa('r', n, m, 0, mal ? 'h' : 'f'), l('n', [n / 2, 0, 0], [{ t: { nada: '√2', raiz: '2', dos: '2√2', arriba: '√2' }[por] }], { dy: 16, tam: 20 }), l('m', [n, 0, m / 2], [{ t: { nada: `${D}`, raiz: D > 1 ? '2√2' : '√2', dos: `${2 * D}`, arriba: D > 1 ? '2√2' : '√2' }[por], c: 'f' }], { ancla: 'izq', dx: 8, tam: 20 }));
      out.push(l('va', [0, 0, 3.0], mal ? [{ t: `la rampa se empinó: vale ${num(m / n, 3)}`, c: 'h' }] : [{ t: `inclinación: ${num(m / n, 3)}` }], { ancla: 'izq', tam: 17 }), l('ent', [n, 0, 0], por === 'raiz' ? [{ t: 'sin raíz', c: 'i' }] : '', { dy: 34, tam: 15 }));
      return { cuerpos: M.corre(out, -1.5), caja: [1.9, 0.8, 3.0], ancho: 1.9, alto: 3, vuelca: 0.2, giro: -0.22, dura: 700, dice: 'La rampa es la fracción: de largo, el denominador; de alto, el numerador.' };
    }
    const A = Math.sqrt(5), B = Math.sqrt(3), c = A - B, C = A + B, k = 0.72, T = { nada: [c, 1, '√5 − √3', '1'], c: [2, C, '2', '√5 + √3'], mismo: [c * c, c, '8 − 2√15', '√5 − √3'], una: [5 - A * B, A, '5 − √15', '√5'], solo: [c, C, '√5 − √3', '√5 + √3'] };
    const pinta = (id, y, col, o = {}) => { const [n, m, tn, tm] = T[id]; out.push(rampa(o.k || 'r', n * k, m * k, y, col, o), l(`${o.k || 'r'}n`, [n * k / 2, y, 0], [{ t: tn, c: id === 'c' ? 'i' : 't' }], { dy: 16, tam: 17 }), l(`${o.k || 'r'}m`, [n * k, y, m * k * (id === 'nada' ? 0.5 : 0.62)], [{ t: tm, c: 'f' }], { ancla: 'izq', dx: 8, tam: 17 })); };
    const ley = () => out.push(M.linea('ley', [[0, 0, 0], [1.62 * k, 0, 1.62 * k * 1 / c]], 't', { guion: [5, 5], g: 1.6, halo: 0, a: 0.8 }));
    if (q.momento === 'mira' && st === 4) {   // tres aristas iguales llenan un cubo
      const e = Math.cbrt(2); out.push(b('cu', 0, 0, 0, e, e, e, 'f', { vidrio: 0.35, viene: [0, 0, 1.4], cuando: [0.45, 1] }), M.vara('e1', [0, 0, 0], [e, 0, 0], 0.05, 'o', { cuando: [0, 0.3] }), M.vara('e2', [e, 0, 0], [e, e, 0], 0.05, 'o', { cuando: [0.15, 0.45] }), M.vara('e3', [e, 0, 0], [e, 0, e], 0.05, 'o', { cuando: [0.3, 0.6] }), l('t1', [e / 2, 0, 0], [{ t: '∛2', c: 'o' }], { dy: 17, tam: 19 }), l('t2', [e, e / 2, 0], [{ t: '∛2', c: 'o' }], { dx: 12, dy: 12, tam: 19, ancla: 'izq' }), l('t3', [e, 0, e / 2], [{ t: '∛2', c: 'o' }], { ancla: 'der', dx: -9, tam: 19 }), l('t4', [e / 2, e / 2, e], 'tres veces: queda 2', { dy: -30, tam: 18 }));
      return { cuerpos: M.corre(out, -e / 2), caja: [1.1, 0.9, 1.7], ancho: 1.1, alto: 1.7, vuelca: 0.25, giro: -0.5, dura: DURA };
    }
    ley();
    if (q.momento === 'predice' && !q.real) { if (!q.apuesta) pinta('nada', 0, 't'); else { pinta('nada', 0.75, 't', { k: 'r0', hueco: true }); out.pop(); out.pop(); pinta(q.apuesta, 0, 'f'); } out.push(l('va', [0, 0, 3.0], q.apuesta ? 'tu rampa' : 'la fracción es esta rampa', { ancla: 'izq', dx: -8, tam: 16 })); }
    else {
      const s1 = q.momento === 'mira' ? st : 3; pinta(s1 === 0 ? 'nada' : 'c', 0, s1 === 0 ? 't' : 'f'); if (s1 > 0) { pinta('nada', 0.75, 't', { k: 'r0', hueco: true }); out.pop(); out.pop(); }
      out.push(l('va', [0, 0, 3.0], s1 === 0 ? [{ t: '× ' }, { t: '(√5 + √3)/(√5 + √3)', c: 'f' }, { t: ' = × 1' }] : s1 >= 3 ? 'misma inclinación: 1,984' : 'crece, pero no se empina', { ancla: 'izq', dx: -8, tam: 17 }));
      if (q.real && q.apuesta !== 'c') out.push(M.apuesta([0.7, 0, 0], T[q.apuesta][2] === '√5 − √3' ? 'abajo sigue √5 − √3' : `abajo queda ${T[q.apuesta][2]}`, { dy: 36, tam: 14 }));
    }
    return { cuerpos: M.corre(out, -0.75), caja: [1.35, 0.6, 3.05], ancho: 1.3, alto: 3, vuelca: 0.15, giro: -0.2, dura: q.momento === 'mira' || q.real ? DURA : 600 };
  }
  return null;
});
