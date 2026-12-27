/*
 * Los objetos que giran sobre el plano de coordenadas (docs/holograma.md, «Taller de geometría»): la rueda de la fortuna, la
 * rueda de la bicicleta, la veleta, el reloj, el ventilador, el reflector con su pared y la plaza del pueblo. holo-plano.js pone los ejes, los ángulos,
 * los lados y los rótulos; aquí va lo que está detrás, en las coordenadas del problema: el centro del objeto es el origen y su
 * radio, el de los datos. Una cabina, una válvula o un aspa queda en el ángulo que dicen los datos, no en uno parecido.
 *
 *   Holo.noria.de(q)       cómo se mira la figura, según su objeto
 *   Holo.noria.OBJETOS     { tipo: (T) → cuerpos }
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { noria: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, rad = g => g * PI / 180;
  // El lugar del objeto en la figura: centro, radio y el punto a un ángulo (en grados) y a una fracción del radio.
  const lugar = T => { if (T.lugar) return T.lugar; const g = T.P.geometria(T.d), o = T.d.objeto, X = g.X(0), Y = g.Y(0), R = (o.r || 1) * g.k; return { g, o, X, Y, R, C: [X, Y], en: (a, f = 1) => [X + R * f * Math.cos(rad(a)), Y - R * f * Math.sin(rad(a))] }; };
  const cerca = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  // Los ángulos de los puntos de color que la figura pone sobre el aro, los que ya se ven en este paso.
  const alAro = (T, o) => { const c = (T.q.estado || {}).corte || 0; return (T.d.puntos || []).filter(p => p.color === 'h' && (p.desde || 0) <= c && !(p.hasta < c) && Math.abs(Math.hypot(p.x, p.y) - (o.r || 1)) < 0.02 * (o.r || 1)).map(p => Math.atan2(p.y, p.x) * 180 / PI); };
  const aro = (T, k, C, r, m, g, h, x) => { const l = T.circulo(C[0], C[1], r, r, 56); return T.hilo(k, [...l, l[0]], 't', { m, g, h, atras: 6, ...x }); };
  const piso = (T, y, m, y0, y1) => { const [x0, , z0] = T.F(T.B[0], T.B[3] + 2), [x1, , z1] = T.F(T.B[2], y); return T.O.caja('pi', x0, y0, z0 - 0.06, x1, y1, z1, m, { atras: 14, piso: z1 }); };

  const OBJETOS = {
    // Dos aros con sus cabinas colgadas en medio. El poste va por detrás: desde el centro no sale nada que parezca otro lado.
    rueda: T => {
      const { g, o, X, Y, R, C, en } = lugar(T), y = Math.min(g.y1, Y + R * 1.3), A = -0.3, B = -1.05, c = 0.3, out = [piso(T, y, 'pasto', -0.35, 1.7)];
      for (const s of [-1, 1]) out.push(T.vara(`po${s}`, [X + s * R * 0.34, y], [X, Y], 0.06, 't', 'acero', B - 0.3, { atras: 12, op: 0.55 }));
      out.push(aro(T, 'ab', C, R, 'acero', 3, B, { atras: 11, op: 0.7 }), aro(T, 'aa', C, R, 'hierro', 3.6, A, { atras: 7 }), aro(T, 'ac', C, R * 0.86, 'acero', 1.4, A, { atras: 7, op: 0.6 }));
      const TELA = ['oxido', 'queso', 'agua', 'hoja'], cabina = (k, a, m, x) => { const [u, v] = en(a), p = T.F(u, v, 0), w = (x.w || 0.2), h = x.h || 0.34; return [T.M.vara(`${k}e`, T.F(u, v, A), T.F(u, v, B), 0.03, undefined, { m: 'hierro', atras: 8, op: x.op }), T.O.caja(`${k}c`, p[0] - w, c, p[2] - h - 0.08, p[0] + w, 1, p[2] - 0.08, m, { atras: x.atras, op: x.op }), T.O.caja(`${k}t`, p[0] - w - 0.04, c - 0.04, p[2] - 0.1, p[0] + w + 0.04, 1.04, p[2] - 0.04, 'hierro', { atras: x.atras - 0.1, op: x.op })]; };
      // Los puntos rojos del aro son canastillas (o focos): cada una cuelga justo donde la figura pone su punto.
      const foco = T.q.idea === 'doblar-y-doblar', suyas = [...new Set(alAro(T, o).map(a => Math.round(a * 10) / 10))].filter(a => o.cabina === undefined || cerca(a, o.cabina) > 1), otras = o.cabina === undefined ? suyas : [...suyas, o.cabina];
      for (let k = 0; k < 8; k++) { const a = 22.5 + 45 * k; out.push(T.hilo(`ra${k}`, [C, en(a)], 't', { m: 'acero', g: 1.2, op: 0.5, h: A, atras: 9 })); if (!foco && otras.every(b => cerca(a, b) > 16)) out.push(...cabina(`cb${k}`, a, TELA[k % 4], { op: 0.5, atras: 9 })); }
      if (o.cabina !== undefined) suyas.push(o.cabina);
      suyas.forEach((a, i) => (foco ? out.push(T.M.esfera(`fo${i}`, T.F(...en(a, 1.09), -0.12), 0.2, undefined, { m: 'queso', atras: 5 }), T.vara(`fb${i}`, en(a, 1.03), en(a, 0.93), 0.1, 't', 'bronce', -0.2, { atras: 6 })) : out.push(...cabina(`cp${i}`, a, 'teja', { w: 0.26, h: 0.42, atras: 6 }))));
      return out;
    },
    bici: T => {
      const { g, o, X, Y, R, C, en } = lugar(T), y = Math.min(g.y1 + 6, Y + R * 1.16), out = [piso(T, y, 'losa', -0.3, 0.9)];
      out.push(...[-1, 1].map(s => T.vara(`ho${s}`, [X + s * 3, y], [X, Y], 0.05, 't', 'oxido', s < 0 ? -0.62 : -0.62, { atras: 12, op: 0.6 })), T.placa('ba', [[X - 26, y - 5], [X + 26, y - 5], [X + 26, y + 1], [X - 26, y + 1]], -0.8, -0.45, 'oxido', { atras: 12, op: 0.7 }));
      out.push(aro(T, 'l2', C, R, 'caucho', 9, -0.34, { atras: 11 }), aro(T, 'l1', C, R, 'caucho', 9, -0.14, { atras: 8 }), aro(T, 'ar', C, R * 0.91, 'acero', 2.6, -0.16, { atras: 7.5 }));
      for (let k = 0; k < 16; k++) out.push(T.hilo(`ra${k}`, [en(11.25 + 22.5 * k + (k % 2 ? 6 : -6), 0.06), en(11.25 + 22.5 * k, 0.9)], 't', { m: 'acero', g: 1.1, op: 0.55, h: -0.2, atras: 9 }));
      out.push(T.placa('mz', T.circulo(X, Y, 6), -0.4, -0.02, 'hierro', { atras: 6 }));
      alAro(T, o).filter(a => o.valvula === undefined || cerca(a, o.valvula) > 3).forEach((a, i) => { const p = (f, w) => { const [u, v] = en(a, f); return [u - w * Math.sin(rad(a)), v - w * Math.cos(rad(a))]; }; out.push(T.placa(`rf${i}`, [p(0.95, 9), p(0.78, 6), p(0.78, -6), p(0.95, -9)], -0.12, -0.04, 'naranja', { atras: 5 })); });
      if (o.valvula !== undefined) out.push(T.vara('va', en(o.valvula, 0.92), en(o.valvula, 0.76), 0.05, 't', 'bronce', -0.12, { atras: 5 }), T.vara('vt', en(o.valvula, 0.77), en(o.valvula, 0.71), 0.085, 't', 'noche', -0.12, { atras: 4.8 }));
      return out;
    },
    // Vista desde arriba, sobre la plaza: la rosa pintada en el piso y la flecha de metal encima.
    veleta: T => {
      const { o, X, Y, R, C, en } = lugar(T), out = [], e = R * 0.34, m = R * 0.085, ra = (k, l, x) => T.placa(k, l, 0.005, 0.03, x, { sinFilo: true, atras: 14 });
      const D = Math.min(R * 1.08 + 27, X - T.B[0] - 3, T.B[2] - X - 3, Y - T.B[1] - 3, T.B[3] - Y - 3); out.push(T.placa('di', T.circulo(X, Y, D), 0, 0.012, 'tiza', { atras: 18 }));
      [0, 90, 180, 270].forEach((a, i) => out.push(ra(`e${i}`, [C, [X + m * (Math.cos(rad(a)) - Math.sin(rad(a))), Y - m * (Math.sin(rad(a)) + Math.cos(rad(a)))], [X + e * Math.cos(rad(a)), Y - e * Math.sin(rad(a))]], 'piedra'), ra(`f${i}`, [C, [X + m * (Math.cos(rad(a)) + Math.sin(rad(a))), Y - m * (Math.sin(rad(a)) - Math.cos(rad(a)))], [X + e * Math.cos(rad(a)), Y - e * Math.sin(rad(a))]], 'hierro')));
      out.push(T.O.torno('ps', ...T.F(X, Y, 0), [[0.14, 0], [0.09, 0.05], [0.07, 0.2], [0, 0.22]], 'hierro', { atras: 3 }));
      out.push(...T.L.filter(p => p.t === 'trazo' && p.obj === 'veleta' && !p.L[0].cerrada && p.w === 1.5).flatMap(p => T.trazo(p)));
      if (o.flecha !== undefined) { const a = rad(o.flecha), p = (f, w) => [X + R * f * Math.cos(a) + w * Math.sin(a), Y - R * f * Math.sin(a) + w * Math.cos(a)]; out.push(T.placa('co', [p(-0.14, 3), p(-0.45, 13), p(-0.4, 0), p(-0.45, -13), p(-0.14, -3)], 0.08, 0.13, 'cobre', { atras: 4 }), T.vara('ej', p(-0.42, 0), p(0.96, 0), 0.05, 't', 'cobre', 0.05, { atras: 4.5 })); }
      return out;
    },
    reloj: T => {
      const { X, Y, R, C, en } = lugar(T), out = [T.placa('ca', T.circulo(X, Y, R * 1.14), -0.5, -0.16, 'madera', { atras: 14 }), T.placa('es', T.circulo(X, Y, R * 1.05), -0.16, -0.12, 'tiza', { atras: 12 }), aro(T, 'ar', C, R * 1.095, 'bronce', 3, -0.14, { atras: 11 })];
      // Los números que quedarían debajo de una línea de la figura se guardan: la hora la siguen dando las rayitas del borde.
      const rayas = T.L.filter(p => p.t === 'trazo' && !p.obj && !p.L[0].cerrada && p.L[0].pts.length === 2 && T.largo(...p.L[0].pts) < R * 1.6).map(p => p.L[0].pts), lejos = (x, y) => rayas.every(([a, b]) => { const u = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (T.largo(a, b) ** 2 || 1))); return Math.hypot(x - a[0] - u * (b[0] - a[0]), y - a[1] - u * (b[1] - a[1])) > 11; });
      T.quita = new Set(T.L.filter(p => p.t === 'texto' && p.obj === 'reloj' && !lejos(p.x, p.y - 5)));
      for (let k = 0; k < 12; k++) out.push(T.vara(`m${k}`, en(90 - 30 * k, 0.92), en(90 - 30 * k, 1.02), k % 3 ? 0.022 : 0.04, 't', 'noche', -0.1, { atras: 10 }));
      return [...out, T.M.esfera('ej', T.F(X, Y, 0.06), 0.11, undefined, { m: 'bronce' })];
    },
    ventilador: T => {
      const { o, X, Y, R, C } = lugar(T), out = [], b = o.aspa || 0;
      for (let k = 0; k < 4; k++) { const a = rad(b + 90 * k), p = (f, w) => [X + R * (f * Math.cos(a) + w * Math.sin(a)), Y - R * (f * Math.sin(a) - w * Math.cos(a))]; out.push(T.placa(`as${k}`, [p(0.16, 0.05), p(0.3, 0.1), p(0.88, 0.13), p(0.97, 0.08), p(1, 0), p(0.97, -0.08), p(0.88, -0.13), p(0.3, -0.1), p(0.16, -0.05)], -0.26, -0.18, k ? 'madera' : 'tabla', { atras: 10, op: k > 1 ? 0.6 : 1 }), T.vara(`br${k}`, p(0, 0), p(0.34, 0), 0.05, 't', 'bronce', -0.14, { atras: 9, op: k > 1 ? 0.7 : 1 })); }
      return [...out, T.placa('mo', T.circulo(X, Y, R * 0.17), -0.4, -0.06, 'bronce', { atras: 8 }), aro(T, 'mb', C, R * 0.17, 'hierro', 1.6, -0.05, { atras: 7 })];
    },
    // Si la figura traza la recta que pasa por el eje, la lámpara mira a lo largo de ella.
    // La pared a una unidad del eje y la lámpara que gira en el origen: el haz sale por la boca y mancha la pared.
    pared: T => {
      const { g, o, X, Y, R } = lugar(T), out = [], larga = T.L.filter(q => q.t === 'trazo' && !q.obj && q.guion && q.L[0].pts.length === 2).map(q => q.L[0].pts).filter(([a, b]) => T.largo(a, b) > R * 1.8 && Math.abs((a[0] - X) * (b[1] - Y) - (a[1] - Y) * (b[0] - X)) / T.largo(a, b) < 1 && (a[0] - X) * (b[0] - X) + (a[1] - Y) * (b[1] - Y) < 0), l = larga[larga.length - 1], a = l ? Math.atan2(Y - (l[0][1] < l[1][1] ? l[0] : l[1])[1], (l[0][1] < l[1][1] ? l[0] : l[1])[0] - X) : rad(o.lampara || 0), p = (f, w = 0) => [X + f * Math.cos(a) + w * Math.sin(a), Y - f * Math.sin(a) + w * Math.cos(a)], suelo = Y + 23;
      for (const w of o.paredes || ['x']) out.push(w === 'x' ? T.placa('px', [[X + R, g.y0], [X + R + 11, g.y0], [X + R + 11, g.y1], [X + R, g.y1]], -1.15, -0.02, 'ladrillo', { atras: 12 }) : T.placa('py', [[g.x0, Y - R - 11], [g.x1, Y - R - 11], [g.x1, Y - R], [g.x0, Y - R]], -1.15, -0.02, 'ladrillo', { atras: 13 }));
      const da = a - rad(o.lampara || 0), gira = z => [X + (z[0] - X) * Math.cos(da) + (z[1] - Y) * Math.sin(da), Y - (z[0] - X) * Math.sin(da) + (z[1] - Y) * Math.cos(da)];
      T.grupo.filter(q => q.t === 'trazo' && q.L[0].cerrada && !q.raya).forEach((q, i) => out.push(T.M.lamina(`hz${i}`, q.L[0].pts.map(z => T.F(...gira(z), -0.06)), undefined, { m: 'queso', a: 0.6, a0: 0.6, borde: 0, atras: 8 })));
      if (o.foco) out.push(piso(T, suelo, 'losa', -0.4, 1.3), T.vara('pt', [X, Y], [X, suelo], 0.05, 't', 'hierro', -0.24, { atras: 7 }), T.O.torno('bs', ...T.F(X, suelo, -0.24), [[0.3, 0], [0.26, 0.08], [0.06, 0.1]], 'hierro', { atras: 7 }), T.vara('fc', p(-9), p(9), 0.17, 't', 'noche', -0.16, { atras: 6 }), T.vara('fb', p(9), p(13), 0.23, 't', 'bronce', -0.16, { atras: 5.5 }));
      else out.push(T.vara('lm', p(-13), p(13), 0.17, 't', 'noche', -0.16, { atras: 6 }), ...[-1, 1].map(s => T.vara(`lb${s}`, p(12 * s), p(16 * s), 0.22, 't', 'bronce', -0.16, { atras: 5.5 })));
      return out;
    },
    // El pueblo desde arriba: una manzana por cuadra, con sus casas, y la plaza en el origen.
    plano: T => {
      const { g, o } = lugar(T), v = g.v, X0 = g.X(0), Y0 = g.Y(0), out = [], L = Math.max(14, 0.42 * g.k), TECHO = ['teja', 'oxido', 'ladrillo', 'teja'], u = T.U;
      for (let i = Math.floor(v.x[0]); i < Math.ceil(v.x[1]); i++) for (let j = Math.floor(v.y[0]); j < Math.ceil(v.y[1]); j++) {
        const a = Math.max(i, v.x[0]), b = Math.min(i + 1, v.x[1]), c = Math.max(j, v.y[0]), d = Math.min(j + 1, v.y[1]), m = 0.14; if (b - a < 0.5 || d - c < 0.5) continue;
        const x0 = g.X(a + m), x1 = g.X(b - m), y0 = g.Y(d - m), y1 = g.Y(c + m), id = `${i}_${j}`; out.push(T.placa(`mz${id}`, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0, 0.03, 'pasto', { atras: 18, sinFilo: true }));
        if ([i, i + 1].includes(0) && [j, j + 1].includes(0)) continue; const w = Math.min(x1 - x0, y1 - y0), n = (i * 7 + j * 13 + 200) % 4, x = (x0 + x1) / 2, y = (y0 + y1) / 2; out.push(...T.pon(`cs${id}`, x, y + w * 0.1, T.O.casa('c', [0, 0, 0], w * u * 0.66, { h: 0.12 + 0.04 * n, techo2: 0.22, techo: TECHO[n], alero: 0.01 }), null, 0.03).map(q => ({ ...q, op: 0.62, atras: 15 })));
      }
      out.push(T.placa('pz', [[X0 - L, Y0 - L], [X0 + L, Y0 - L], [X0 + L, Y0 + L], [X0 - L, Y0 + L]], 0.03, 0.05, 'losa', { atras: 13 }), T.O.torno('pi', ...T.F(X0, Y0, 0.05), [[L * 0.38 * u, 0], [L * 0.38 * u, 0.06], [L * 0.3 * u, 0.06], [0, 0.04]], 'agua', { atras: 9 }));
      for (const [s, t] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) out.push(...T.pon(`ar${s}${t}`, X0 + s * L * 0.7, Y0 + t * L * 0.7, T.O.arbol('a', [0, 0, 0], 0.3), null, 0.05).map(q => ({ ...q, atras: 10 })));
      if (o.casa) out.push(...T.pon('cp', g.X(o.casa[0]), g.Y(o.casa[1]) + 12, T.O.casa('c', [0, 0, 0], 0.62, { techo: 'teja', muro: 'adobe' }), null, 0.04));
      return out;
    },
  };

  // ---------- figuras sin objeto marcado: se reconocen por su idea ----------
  const recta = p => p.t === 'trazo' && !p.L[0].cerrada && p.L[0].pts.length === 2 && !p.guion && p.raya === 'currentColor', ab = p => p.L[0].pts, junta = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5, echada = p => Math.abs(ab(p)[0][1] - ab(p)[1][1]) < 0.3;
  const IDEAS = {
    // El banderín de tela y sus vecinos, colgados de la misma soga.
    'tres-angulos': { pie: true, vuelca: 0.1, h: 0.1,
      antes: T => { const l = T.L.filter(recta).filter(p => !echada(p)), out = []; l.forEach((p, i) => { const s = l[i + 1]; if (!s || !junta(ab(p)[1], ab(s)[0])) return; const t = [ab(p)[0], ab(p)[1], ab(s)[1]], gr = Math.abs(t[0][0] - t[2][0]) > 60; out.push(T.placa(`bd${i}`, t, -0.05, 0.02, gr ? 'queso' : i ? 'agua' : 'teja', { atras: gr ? 6 : 7 })); }); return [['los banderines', out]]; },
      suelto: (p, T) => (!recta(p) ? null : echada(p) && T.largo(...ab(p)) > 200 ? [T.vara('sg', [T.B[0], ab(p)[0][1]], [T.B[2], ab(p)[0][1]], 0.06, 't', 'yute', 0.02)] : !echada(p) && ab(p).every(z => z[0] < 60) || !echada(p) && ab(p).every(z => z[0] > 260) ? [] : null) },
    // El ropero inclinado sobre su esquina, con sus dos puertas.
    'una-sola-onda': { pie: true, vuelca: 0.12, h: 0.1,
      antes: T => { const l = T.L.filter(recta), i = l.findIndex((p, j) => l[j + 3] && [0, 1, 2].every(k => junta(ab(l[j + k])[1], ab(l[j + k + 1])[0])) && junta(ab(l[j + 3])[1], ab(p)[0])); if (i < 0) return []; const c = [0, 1, 2, 3].map(k => ab(l[i + k])[0]), m = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], en = (u, v) => m(m(c[0], c[1], u), m(c[3], c[2], u), v), hoja = (k, a, b) => T.placa(k, [en(a, 0.06), en(b, 0.06), en(b, 0.94), en(a, 0.94)], -0.02, 0.03, 'tabla', { atras: 6 }), tc = T.L.find(p => p.t === 'trazo' && p.guion && /c-d/.test(p.raya || ''));
        return [['el piso', [piso(T, Math.max(...c.map(z => z[1])) + 1, 'losa', -0.4, 1.4)]], ['el ropero', [T.placa('rp', c, -1.1, -0.02, 'madera', { atras: 8 }), hoja('h1', 0.04, 0.485), hoja('h2', 0.515, 0.96), ...[0.45, 0.55].map((u, k) => T.M.esfera(`t${k}`, T.F(...en(u, 0.5), 0.08), 0.06, undefined, { m: 'bronce', atras: 5 }))]], ...(tc ? [['el techo', [T.placa('tc', [[T.B[0], ab(tc)[0][1] - 7], [T.B[2], ab(tc)[0][1] - 7], [T.B[2], ab(tc)[0][1]], [T.B[0], ab(tc)[0][1]]], -1.1, -0.3, 'pared', { atras: 14, op: 0.7 })]]] : [])]; } },
  };

  // Un rótulo sobre el aro se corre lo mínimo, hacia adentro o hacia afuera, hasta quedar entero de un lado.
  const BANDA = { rueda: r => [r - 5, r + 11], bici: r => [r - 7, r + 12], reloj: r => [r * 1.0, r * 1.18] };
  // Un punto de la cuerda (dentro del aro) lleva su letra adentro; uno del aro, donde quepa.
  const enCuerda = (x, y, c, L) => L.some(z => z.t === 'circulo' && !z.obj && z.r < 9 && Math.hypot(z.x - x, z.y - y) < 26 && Math.hypot(z.x - c.x, z.y - c.y) < c.r * 0.97);
  function aparta(p, dice, L) {
    const c = L.find(z => z.t === 'circulo' && BANDA[z.obj] && z.r > 40 && z.x > 0); if (!c || p.obj) return null; const [a, b] = BANDA[c.obj](c.r), al = p.tam * 0.92, w = p.partes.reduce((s, z) => s + z.t.length * p.tam * (z.sub ? 0.36 : 0.56), 0), x0 = p.ancla === 'middle' ? p.x - w / 2 : p.ancla === 'end' ? p.x - w : p.x;
    if (/^tan θ = /.test(dice) && w > 100) return [c.x + 14 - x0, c.y - b - 6 - p.y]; if (dice === 'la misma x') { p.tam = 14; return [c.x - 8 - w * 14 / 16 - x0, 4]; } if (p.y > c.y + c.r * 1.1) return null;
    if (dice === 'P al empezar') return [c.x + b + 3 - x0, c.y - 17 - p.y]; if (dice === 'x < 0') return c.obj === 'bici' ? [-15, 5] : [-7, -2]; if (dice === '−660°') return [7, -4]; if (dice === 'P' && p.y > c.y + c.r * 0.9) return [9, 0]; const lados = /^α = /.test(dice) ? [1] : dice === 'M' && enCuerda(p.x, p.y, c, L) ? [-1] : [1, -1];
    const m = [x0 + w / 2, p.y - p.tam * 0.32], d = Math.hypot(m[0] - c.x, m[1] - c.y) || 1, u = [(m[0] - c.x) / d, (m[1] - c.y) / d], lejos = t => { const q = [m[0] + u[0] * t - c.x, m[1] + u[1] * t - c.y], e = [w / 2, al / 2], cerca2 = Math.hypot(Math.max(0, Math.abs(q[0]) - e[0]), Math.max(0, Math.abs(q[1]) - e[1])), mas = Math.hypot(Math.abs(q[0]) + e[0], Math.abs(q[1]) + e[1]); return cerca2 >= b || mas <= a; };
    for (let t = 0; t < 60; t++) for (const s of lados) if (lejos(s * t)) return t ? [u[0] * s * t, u[1] * s * t] : null; return null;
  }
  const PARADO = { pie: true, vuelca: 0.14, h: 0.1 }, MODO = { rueda: { ...PARADO, vuelca: 0.18, baja: 4, mueve: aparta }, bici: { ...PARADO, baja: 12, mueve: aparta }, reloj: { ...PARADO, mueve: aparta }, ventilador: PARADO, pared: { ...PARADO, vuelca: 0.12, mueve: (p, d) => (d === 'haz doble' ? [-84, 0] : null) }, veleta: { suelo: 'losa', vuelca: 1.1, h: 0.14, mueve: (p, d) => (/^no está/.test(d) ? [-4, 11] : null) }, plano: { suelo: 'pista', vuelca: 0.95, h: 0.3 } };
  const de = q => ({ ...(MODO[(q.datos.objeto || {}).tipo] || IDEAS[q.idea] || { suelo: 'papel' }), objetos: OBJETOS });
  return { OBJETOS, MODO, de, lugar, aro };
});
