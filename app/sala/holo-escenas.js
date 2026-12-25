/*
 * Las escenas del holograma (docs/holograma.md): cada una toma los datos de una pieza del kit, tal como los trae la unidad,
 * y devuelve los cuerpos que pinta app/sala/holo.js. La pieza sigue siendo la dueña de los números: aquí no se calcula
 * ninguna respuesta. En cada escena la profundidad dice algo que el dibujo plano no podía decir (va escrito en su cabecera).
 *   Escenas[id] = { sirve(datos), cuerpos(datos, estado, pieza, vista) → { cuerpos, alto, ancho, esc }, toque?(id, valores) }
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { Escenas: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const num = x => String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−');
  const E = {};

  // ---------- La balanza ----------
  // Hacia el alumno (y negativa) queda lo que se quitó de cada platillo, a la misma distancia de los dos: se ve de un golpe
  // si de ambos lados salió lo mismo. Lo que sigue en los platillos no cambia de lugar.
  const BR = 0.086, PL = 0.070, LADO = 0.036, Z0 = 0.052, POSTE = 0.024;
  const pesas = l => [...(l.pesa ? [[l.pesa, 1]] : []), ...(l.pesas || []), ...(l.saco ? [[l.saco, 1]] : [])].filter(p => p[0] > 0 && p[1] > 0);
  const radio = v => Math.max(0.0165, Math.min(0.030, 0.0104 * Math.cbrt(v)));
  function enPlato(d, lado, quita, s, x0, z0, out) {
    const inc = d.incognitas || [], col = d.colores || {}, k0 = s < 0 ? 'izq' : 'der', L = lado || {}, Q = quita || {};
    const cajas = inc.flatMap(k => Array.from({ length: Math.min(4, L[k] || 0) }, (_, i) => ({ k, i }))), ps = pesas(L), hayP = ps.length > 0;
    // Las cajas van de a dos y las demás encima; las pesas, a su derecha. Si solo hay de un tipo, al centro.
    const cx = hayP ? -0.027 : 0, dos = Math.min(2, cajas.length), sitio = i => { const f = Math.floor(i / 2), n = Math.min(2, cajas.length - f * 2), j = i % 2; return [cx + (n === 1 ? 0 : (j - 0.5) * (LADO + 0.003)), f]; };
    const fuera = i => [x0 + (i - 0.5) * (LADO + 0.008) - 0.016, -0.128, 0.0];
    cajas.forEach((c, i) => { const [dx, f] = sitio(i); out.push({ k: `${k0}-${c.k}-${c.i}`, t: 'caja', p: [x0 + dx, 0.004, z0 + 0.005 + f * (LADO + 0.001), LADO, LADO, LADO], c: col[c.k] || 'f', txt: c.k, cur: 1, toca: i === cajas.length - 1 ? `caja-${k0}` : undefined }); });
    if (inc.some(k => (L[k] || 0) > 4)) out.push({ k: `${k0}-mas`, t: 'letra', p: [x0 + cx, 0, z0 + 0.09], partes: inc.filter(k => L[k] > 4).map(k => ({ t: `× ${L[k]}`, c: col[k] })), tam: 16 });
    let x = x0 + (cajas.length ? (dos === 2 ? 0.044 : 0.030) : 0) - (ps.length > 1 ? 0.018 : 0);
    ps.slice(0, 3).forEach(([v, n], i) => { const r = radio(v), h = r * 1.55;
      out.push({ k: `${k0}-p${i}`, t: 'cil', p: [x, -0.004, z0 + 0.005, r, r * 0.94, h], c: 't', txt: `${num(v)}${d.unidad ? ' ' + d.unidad : ''}${n > 1 ? ` ×${n}` : ''}`, toca: 'pesas', atras: -0.004 }, { k: `${k0}-q${i}`, t: 'cil', p: [x, -0.004, z0 + 0.005 + h, r * 0.34, r * 0.46, r * 0.42], c: 't', atras: -0.005, g: 1.2 }); x += r + 0.026; });
    // Lo quitado: sale del platillo y queda a trazos en la mesa, delante de su lado.
    let q = 0; inc.forEach(k => { for (let i = 0; i < Math.min(3, Q[k] || 0); i++) { const [a, b, c] = fuera(q++); out.push({ k: `${k0}-${k}-${(L[k] || 0) + i}`, t: 'caja', p: [a, b, c, LADO, LADO, LADO], c: col[k] || 'f', txt: k, cur: 1, hueco: true, toca: i === 0 ? `vuelve-${k0}` : undefined }); } });
    pesas(Q).slice(0, 1).forEach(([v]) => { const r = radio(v); out.push({ k: `${k0}-quita-p`, t: 'cil', p: [x0 + 0.040, -0.128, 0, r, r * 0.94, r * 1.55], c: 't', txt: `${num(v)}${d.unidad ? ' ' + d.unidad : ''}`, hueco: true }); });
  }
  // «3x + 4» con la x en su color. Sin nada, 0.
  function miembro(d, l) {
    const out = [], col = d.colores || {};
    for (const k of d.incognitas || []) if (l && l[k]) { if (out.length) out.push({ t: ' + ' }); if (l[k] > 1) out.push({ t: num(l[k]) }); out.push({ t: k, c: col[k] || 'f', i: 1 }); }
    const s = pesas(l || {}).reduce((a, p) => a + p[0] * p[1], 0); if (s || !out.length) out.push({ t: `${out.length ? ' + ' : ''}${num(s)}` });
    return out;
  }
  E.balanza = {
    sirve: d => !(d.balanzas || []).length && (d.trabajo || []).length > 0 && !d.marca && d.trabajo.every(b => [b.izq, b.der].every(l => Object.keys(l || {}).every(k => ['pesa', 'pesas', 'saco'].includes(k) || (d.incognitas || []).includes(k)))),
    cuerpos(d, e, pieza) {
      const b = d.trabajo[Math.max(0, Math.min(d.trabajo.length - 1, (e && e.vista) || 0))], g = pieza.platillos(d, { vista: (e && e.vista) || 0 }).grados * Math.PI / 180;
      const dx = BR * Math.cos(g), dz = BR * Math.sin(g), out = [], P = [[-1, -dx, Z0 - dz, b.izq, b.quita && b.quita.izq], [1, dx, Z0 + dz, b.der, b.quita && b.quita.der]];
      out.push({ k: 'pie', t: 'cil', p: [0, 0, 0.002, 0.030, 0.026, 0.005], c: 't', g: 1.2 }, { k: 'eje', t: 'cil', p: [0, 0, 0.007, 0.0045, 0.0035, Z0 - 0.010], c: 't', g: 1.1 }, { k: 'brazo', t: 'barra', p: [-dx, Z0 - dz, dx, Z0 + dz, 0, 0.0075], c: 't', atras: -0.02 }, { k: 'giro', t: 'punto', p: [0, -0.01, Z0, 4], c: 't' });
      for (const [s, x, z, l, q] of P) {
        out.push({ k: `poste${s}`, t: 'linea', p: [x, 0, z, x, 0, z + POSTE], c: 't', g: 3 }, { k: `plato${s}`, t: 'cil', p: [x, 0, z + POSTE, PL * 0.90, PL, 0.005], c: 't', g: 1.6, lleno: 0.8, vidrio: 0.45, atras: 0.05 });
        if (b.traba) out.push({ k: `traba${s}`, t: 'linea', p: [x, -PL * 0.6, 0, x, -PL * 0.6, z + POSTE], c: 't', g: 2.5, guion: [6, 5] }, { k: `tacha${s}`, t: 'linea', p: [x - 0.02, -PL * 0.6, 0, x + 0.02, -PL * 0.6, 0], c: 't', g: 2.5 });
        enPlato(d, l, q, s, x, z + POSTE, out);
      }
      // La igualdad va encima de la pila más alta de toda la serie, para que no salte de un paso a otro.
      const cuenta = l => (d.incognitas || []).reduce((a, k) => a + Math.min(4, (l && l[k]) || 0), 0), pisos = Math.max(1, ...d.trabajo.flatMap(v => [v.izq, v.der].map(l => Math.ceil(cuenta(l) / 2)))), conRotulo = d.trabajo.some(v => v.rotulo);
      const zt = Z0 + POSTE + 0.016 + pisos * (LADO + 0.001) + 0.030 + (conRotulo ? 0.030 : 0);
      out.push({ k: 'm-izq', t: 'letra', p: [-BR, 0, zt], partes: miembro(d, b.izq), tam: 24 }, { k: 'm-der', t: 'letra', p: [BR, 0, zt], partes: miembro(d, b.der), tam: 24 });
      if (!b.traba) out.push({ k: 'igual', t: 'letra', p: [0, 0, zt], partes: [{ t: Math.abs(g) < 1e-6 ? '=' : '≠' }], tam: 26 });
      if (b.rotulo) out.push({ k: 'rotulo', t: 'letra', p: [0, 0, zt], dy: 27, partes: b.rotulo.map(r => (typeof r === 'string' ? { t: r } : { t: r.t || `${r.n || ''}${r.f || ''}`, c: r.c, i: 0 })), tam: 15, peso: 600 });
      return { cuerpos: out, alto: zt + 0.028, ancho: 0.16, dice: true };
    },
    dice: 'Toca una caja o una pesa para quitarla, o usa − y +. Con el dedo, la balanza gira.',
    // Tocar una caja la quita; tocar lo quitado lo devuelve. Los mismos controles que los − y + de abajo.
    toque(id, v) {
      const hay = k => k in v;
      if (id === 'caja-izq' && hay('qi')) return { qi: v.qi + 1 }; if (id === 'caja-der' && hay('qd')) return { qd: v.qd + 1 };
      if (id === 'vuelve-izq' && hay('qi')) return { qi: v.qi - 1 }; if (id === 'vuelve-der' && hay('qd')) return { qd: v.qd - 1 };
      return id === 'pesas' && hay('qp') ? { qp: v.qp + 2 } : null;
    },
  };
  // ---------- La familia x² + bx + k (ejercicio «raíz doble») ----------
  // La profundidad es k: cada corte es una parábola de la familia y el piso es y = 0. Al acercarse k al valor pedido, los
  // dos cortes con el piso se juntan; su huella en el piso es otra parábola, y la raíz doble es su punta.
  // Antes de responder solo se ve el corte k = 0, que ya está en el enunciado (falta el número suelto): no regala nada.
  E.familia = {
    sirve: d => d && d.tipo === 'k-doble' && Number.isFinite(d.b) && Number.isFinite(d.k) && d.b !== 0 && d.k > 0,
    limites: d => ({ min: -d.k, max: Math.round(d.k * 1.2) }),
    cuerpos(d, { k = 0, abierta = false } = {}) {
      const h = -d.b / 2, K = d.k, ex = 0.143 / (Math.SQRT2 * Math.abs(h)), ez = 0.118 / K, ey = 0.20 / (2.2 * K), zp = 0.135, k0 = k;
      k = Math.max(-K, Math.min(1.2 * K, k));
      const X = x => (x - h) * ex, Y = q => -0.115 + (q + K) * ey, Z = y => zp + y * ez, out = [], y0 = Y(k), xm = 0.158;
      const cara = [[-xm, Y(-K)], [xm, Y(-K)], [xm, Y(1.2 * K)], [-xm, Y(1.2 * K)]];
      out.push({ k: 'piso', t: 'lamina', p: cara.flatMap(q => [q[0], q[1], zp]), c: 't', a: 0.10, a0: 0.04, borde: 0.35, g: 1, atras: 0.2 });
      for (let i = 1; i < 5; i++) { const q = -K + 2.2 * K * i / 5; out.push({ k: `raya${i}`, t: 'linea', p: [-xm, Y(q), zp, xm, Y(q), zp], c: 't', g: 1, a: 0.16, halo: 0, atras: 0.19 }); }
      // La flecha de k: hacia el fondo, crece.
      const xk = -xm - 0.004, yf = Y(1.2 * K), yi = Y(-K); out.push({ k: 'fk', t: 'linea', p: [xk, yi, zp, xk, yf, zp], c: 'o', g: 1.8, a: 0.9, halo: 0 }, { k: 'fk1', t: 'linea', p: [xk - 0.005, yf - 0.026, zp, xk, yf, zp, xk + 0.007, yf - 0.026, zp], c: 'o', g: 1.8, a: 0.9, halo: 0 }, { k: 'fkt', t: 'letra', p: [xk, yf, zp], dy: -13, partes: [{ t: 'k', c: 'o', i: 1 }], tam: 16 });
      const curva = (q, y1) => { const r = []; for (let i = 0; i <= 48; i++) { const u = -1 + i / 24, xx = u * Math.sqrt(K * 1.22 - Math.min(0, q - K) + 0) , yy = xx * xx + q - K; r.push([xx, yy]); } return r.filter(p => p[1] <= 0.42 * K && p[1] >= -1.02 * K && Math.abs(p[0]) <= Math.abs(h) * 1.5).map(p => [h + p[0], p[1], y1]); };
      if (abierta) {
        const w = []; for (let i = -20; i <= 20; i++) { const u = i / 20 * Math.SQRT2 * Math.sqrt(K); w.push(X(h + u), Y(K - u * u), zp); }
        out.push({ k: 'huella', t: 'linea', p: w, c: 'f', g: 2.2, a: 0.85, atras: 0.1 });
        for (const q of [0, K * 0.5]) if (Math.abs(q - k) > K * 0.12) { const c = curva(q, Y(q)); out.push({ k: `eco${q}`, t: 'linea', p: c.flatMap(p => [X(p[0]), p[2], Z(p[1])]), c: 't', g: 1.2, a: 0.28, halo: 0 }); }
      }
      // La parábola de este k. Partida en dos si su vértice baja más de lo que cabe sobre la lente.
      const c = curva(k, y0), izq = c.filter(p => p[0] <= h), der = c.filter(p => p[0] >= h), entera = Math.abs(izq.length ? izq[izq.length - 1][0] - h : 1) < 1e-6 && k > -0.02 * K;
      const pts = l => l.flatMap(p => [X(p[0]), p[2], Z(p[1])]);
      out.push({ k: 'eje', t: 'linea', p: [-xm, y0, zp, xm, y0, zp], c: 't', g: 1.6, a: 0.8, halo: 0 });
      const D = K - k;
      if (D > 0.001 * K && entera) { const s = Math.sqrt(D), b = []; for (let i = 0; i <= 24; i++) { const u = -s + 2 * s * i / 24; b.push(X(h + u), y0, Z(u * u - D)); } out.push({ k: 'hoya', t: 'lamina', p: b, c: 'f', a: 0.26, a0: 0.05 }); }
      if (entera) out.push({ k: 'par', t: 'linea', p: pts(c), c: 't', g: 3 }); else out.push({ k: 'par-i', t: 'linea', p: pts(izq), c: 't', g: 3 }, { k: 'par-d', t: 'linea', p: pts(der), c: 't', g: 3 });
      if (D >= -0.004 * K) { const s = Math.sqrt(Math.max(0, D)), doble = s < 0.02 * Math.abs(h), n = v => { const r = Math.round(v * 100) / 100; return num(Math.abs(r - Math.round(r)) < 0.005 ? Math.round(r) : Math.round(v * 10) / 10); };
        out.push({ k: 'r1', t: 'punto', p: [X(h - s), y0, zp, 6], c: 'f', atras: -0.1 }, { k: 'r2', t: 'punto', p: [X(h + s), y0, zp, 6], c: 'f', atras: -0.1 });
        if (doble) out.push({ k: 'n1', t: 'letra', p: [X(h), y0, zp], dy: 22, partes: [{ t: `x = ${n(h)}`, c: 'f' }], tam: 17 });
        else out.push({ k: 'n1', t: 'letra', p: [X(h - s), y0, zp], dy: 22, partes: [{ t: n(h - s), c: 'f' }], tam: 17 }, { k: 'n2', t: 'letra', p: [X(h + s), y0, zp], dy: 22, partes: [{ t: n(h + s), c: 'f' }], tam: 17 }); }
      // k se lee al costado de su corte.
      out.push({ k: 'k', t: 'letra', p: [xm, y0, zp], dx: -2, dy: -15, ancla: 'der', partes: [{ t: 'k = ', c: 'o' }, { t: num(Math.round(k0)), c: 'o' }], tam: 17 });
      const b = Math.abs(d.b), zt = 0.222;
      out.push({ k: 'ec', t: 'letra', p: [0, 0, zt], dy: -14, partes: [{ t: 'x² ' }, { t: `${d.b < 0 ? '−' : '+'} ${num(b)}x ` }, ...(abierta ? [{ t: `${k0 < 0 ? '−' : '+'} ` }, { t: num(Math.abs(Math.round(k0))), c: 'o' }] : [{ t: '+ ' }, { t: 'k', c: 'o', i: 1 }]), { t: ' = 0' }], tam: 23 });
      if (abierta) out.push({ k: 'delta', t: 'letra', p: [0, 0, zt], dy: 14, partes: [{ t: `Δ = ${num(d.b * d.b - 4 * Math.round(k0))}`, c: 'i' }, { t: D > 0.001 * K ? ': dos raíces' : D > -0.001 * K ? ': una raíz doble' : ': ninguna real' }], tam: 16, peso: 600 });
      return { cuerpos: out, alto: 0.262, ancho: 0.162 };
    },
  };
  return E;
});
