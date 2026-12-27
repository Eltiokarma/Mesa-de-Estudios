/*
 * El barrio (docs/holograma.md, «Taller del barrio»): lo que se ve yendo de la plaza a la bodega y trae una función, una matriz o un
 * número con dos partes. El barrio con su plaza y su librería, el molinete, el cerro con su lago, el radar, la rueda de la feria y el
 * aspersor; el anaquel de la bodega, el pedido de pan, la reja plegable, la casa de cambio y las bolsas de granos; el mostrador de la
 * biblioteca, los focos, las cremas y la cola del quiosco; los aros de gimnasia; los avisos del colegio, la torta partida, el año en
 * hojas de calendario, las dos máquinas y las pilas de fichas; la jarra, la pelota, el papel de calco y el delfín; el puente, la bici en
 * el cerro, los casilleros y el tanque elevado; el carrito de emoliente.
 * Se lee del dibujo de cada pieza, con las mismas medidas. Va después de holo-pupitre.js, que decide cómo se mira cada figura.
 *
 *   Holo.barrio[pieza][objeto] = { f: (T) → cuerpos, ve: cómo se mira, mueve: (texto, dice, trazos, q) → [dx, dy] }
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports, api = fabrica(() => (nodo ? [require('./holo-pupitre.js'), require('./holo-vereda.js')] : [root.Holo.pupitre, root.Holo.vereda])); if (nodo) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { barrio: api });
})(typeof self !== 'undefined' ? self : this, function (otros) {
  'use strict';
  const tinta = c => (/--c-([a-z])/.exec(c || '') || [])[1] || (c === 'currentColor' ? 't' : null), color = c => (c && c !== 't' ? c : undefined), PI = Math.PI, rad = g => g * PI / 180;
  const cuadro = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], rect = p => p.t === 'trazo' && p.L.length === 1 && !!p.L[0].rect, bordes = p => { const l = p.L[0].pts; return [l[0][0], l[0][1], l[2][0], l[2][1]]; };
  const recta2 = p => p.t === 'trazo' && p.L.length === 1 && p.L[0].pts.length === 2 && !p.L[0].cerrada, cerrado = p => p.t === 'trazo' && !p.L[0].rect && p.L[0].cerrada, puntas = p => p.L[0].pts, ancho = b => b[2] - b[0], medio = b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  const disco = (T, k, x, y, r, a, b, m, o) => T.placa(k, T.circulo(x, y, r, r, 30), a, b, m, o), aro = (T, k, x, y, r, c, o) => { const l = T.circulo(x, y, r, r, 48); return T.hilo(k, [...l, l[0]], c, o); };
  const marco = (T, k, [x0, y0, x1, y1], w, a, b, m, o) => [[x0 - w, y0 - w, x1 + w, y0], [x0 - w, y1, x1 + w, y1 + w], [x0 - w, y0, x0, y1], [x1, y0, x1 + w, y1]].map((c, i) => T.placa(`${k}${i}`, cuadro(...c), a, b, m, { sinFilo: true, ...o }));
  const mostrador = (T, y, f = -1.3, m = 'madera') => T.placa('mos', cuadro(T.B[0] + 2, y, T.B[2] - 2, Math.max(y + 5, T.B[3] - 1)), f, 0.3, m, { atras: 16 });
  const piso = (T, y, m, f = 1.2) => T.placa('piso', cuadro(T.B[0] + 2, y, T.B[2] - 2, y + 4), -f, f * 0.7, m, { atras: 16, piso: T.F(0, y, 0)[2] });
  const raya = (T, p, h, o) => T.hilo(T.clave(p, 'ry'), puntas(p), tinta(p.raya) || 't', { g: Math.max(1.2, p.w * 1.2), h, op: p.so * p.op, ...(p.guion ? { guion: [6, 5] } : null), ...o });
  // Una persona de pie: cuerpo de tela y cabeza. y es donde apoya; alto, en px de la figura.
  const persona = (T, k, x, y, alto, m = 'tela', h = 0) => { const u = T.U; return [T.M.globo(`${k}c`, T.F(x, y - alto * 0.12, h), T.F(x, y - alto * 0.5, h), alto * 0.24 * u, alto * 0.17 * u, undefined, { m, atras: 5 }), T.M.esfera(`${k}h`, T.F(x, y - alto * 0.8, h), alto * 0.2 * u, undefined, { m: 'piel', atras: 4 })]; };
  const palabras = T => T.L.filter(p => p.t === 'texto').map(p => { const n = p.partes.reduce((s, z) => s + z.t.length, 0) * p.tam * 0.27, x = p.ancla === 'middle' ? p.x : p.ancla === 'end' ? p.x - n : p.x + n; return [x - n, p.y - p.tam, x + n, p.y + 4]; });
  const grafica = () => otros()[0].DE.ejes;
  // Un plano que la pieza dibuja como objeto: la misma hoja cuadriculada con su alambre que usan los ejes.
  const hoja = (T, otro) => { const g = grafica(); return [...g.antes(T)[0][1], ...T.grupo.flatMap(p => (otro && otro(p)) || g.suelto(p, T) || T.trazo(p))]; }, HOJA = { suelo: 'madera', vuelca: 0.76, h: 0.12, margen: 8 };
  // Una zona pintada con un hueco redondo: el borde de afuera y el del hueco, en un solo contorno.
  const zona = (T, k, afuera, hueco, c) => T.M.lamina(k, [...afuera, afuera[0], ...(hueco ? [hueco[0], ...hueco.slice().reverse()] : [])].map(z => T.F(z[0], z[1], 0.06)), color(c), { ...(color(c) ? null : { m: 'piedra' }), a: 0.36, a0: 0.36, borde: 0, atras: 12 });

  // ---------- las máquinas en fila ----------
  // Una máquina es una caja con su tolva y su cartel; lo que entra y lo que sale va en una tarjeta con su color.
  const maquinas = T => {
    const R = T.grupo.filter(rect), maq = R.filter(p => tinta(p.raya) === 't' && p.w >= 2.5), ys = maq.map(p => bordes(p)[3]), filas = [...new Set(ys)], out = [];
    filas.forEach((y, i) => out.push(T.placa(`re${i}`, cuadro(T.B[0] + 2, y, T.B[2] - 2, y + 4), -0.9, 0.25, 'madera', { atras: 14 })));
    maq.forEach((p, i) => { const b = bordes(p), [x] = medio(b), k = `mq${i}`; out.push(T.placa(k, cuadro(...b), -0.7, 0.02, 'acero', { atras: 9 }), T.placa(`${k}t`, [[x - 14, b[1] - 9], [x + 14, b[1] - 9], [x + 7, b[1]], [x - 7, b[1]]], -0.55, -0.15, 'bronce', { atras: 8 }), T.placa(`${k}c`, cuadro(b[0] + 6, b[1] + 8, b[2] - 6, b[3] - 10), 0.02, 0.07, 'cartulina', { atras: 6 }), T.M.esfera(`${k}l`, T.F(b[2] - 7, b[3] - 5, 0.05), 0.08, undefined, { m: 'teja', atras: 5 }), T.M.esfera(`${k}m`, T.F(b[2] - 15, b[3] - 5, 0.05), 0.08, undefined, { m: 'hoja', atras: 5 })); });
    R.filter(p => !maq.includes(p)).forEach((p, i) => { const b = bordes(p), c = color(tinta(p.raya)), k = `ta${i}`; out.push(T.placa(k, cuadro(...b), -0.2, -0.06, c ? 'papel' : 'queso', { atras: 7 }), T.placa(`${k}b`, cuadro(b[0], b[3] - 3.4, b[2], b[3]), -0.2, -0.02, c ? undefined : 'tabla', { c, atras: 6, sinFilo: true })); });
    return [...out, ...T.grupo.filter(p => !R.includes(p)).flatMap(p => p.L.map((s, i) => T.hilo(`${T.clave(p, 'fl')}${i}`, s.pts, 't', { g: 3, h: 0.02, atras: 3 })))];
  };

  // ---------- el mostrador de la biblioteca, el panel, el carrito, los focos y la cola ----------
  const TELA = ['tela', 'cartulina', 'sulfato', 'yute'], CREMA = { mayonesa: 'leche', 'kétchup': 'ladrillo', 'tártara': 'hoja', golf: 'naranja' };
  const fichas = T => {
    const B = T.B, out = [T.placa('mu', cuadro(B[0] + 1, B[1], B[2] - 1, B[3] - 1), -0.5, -0.36, 'pared', { atras: 22 })], G = T.grupo, nombres = (T.d.fichas || []).map(f => (typeof f === 'object' ? f.t : f)); let np = 0, nb = 0;
    G.forEach((p, i) => {
      const k = T.clave(p, 'fi');
      if (p.t === 'circulo') {
        if (p.guion || !p.relleno && p.r < 9) return out.push(aro(T, k, p.x, p.y, p.r, 't', { g: 2, guion: [4, 3], op: 0.7, h: -0.15, atras: 6 }));
        if (p.r <= 2.2) return out.push(T.M.esfera(k, T.F(p.x, p.y, -0.08), 0.09, undefined, { m: 'teja', atras: 6 }));
        if (p.r <= 3) return; // la foto del carné va con el carné
        if (p.r === 7) return out.push(T.M.esfera(k, T.F(p.x, p.y, 0), 7 * T.U, undefined, { m: 'piel', atras: 6 }));
        if (p.r === 9) { const on = p.ro > 0.3 && p.relleno; return out.push(...(on ? [aro(T, `${k}g`, p.x, p.y, 12.5, 't', { m: 'queso', g: 5, op: 0.45, h: -0.1, atras: 9 })] : []), T.M.esfera(k, T.F(p.x, p.y, 0), 9 * T.U, on ? 'o' : undefined, { ...(on ? null : { m: 'vidrio' }), atras: 6 })); }
        const c = color(tinta(p.raya)); return out.push(disco(T, k, p.x, p.y, p.r, -0.2, -0.08, 'papel', { atras: 7 }), aro(T, `${k}b`, p.x, p.y, p.r - 0.8, c || 't', { g: 3.4, h: -0.07, atras: 6 }));
      }
      if (rect(p)) {
        const b = bordes(p), w = Math.round(ancho(b)), h = Math.round(b[3] - b[1]), c = color(tinta(p.relleno) || tinta(p.raya));
        if (!p.raya) return; // la zona donde se toca
        if (w === 304 && /card/.test(p.relleno || '')) return out.push(T.placa(k, cuadro(...b), -0.3, -0.18, 'cartulina', { atras: 12 }), ...marco(T, `${k}m`, [b[0] + 2, b[1] + 2, b[2] - 2, b[3] - 2], 2.4, -0.32, -0.1, 'madera', { atras: 10 }));
        if (w === 22 && !p.guion) { const libro = c === 'o'; if (!c) return out.push(...T.trazo(p)); return out.push(T.placa(k, cuadro(...b), -0.25, libro ? -0.02 : -0.16, undefined, { c, atras: 8 }), ...(libro ? [T.placa(`${k}h`, cuadro(b[0] + 1.6, b[1] + 1.8, b[2] - 1.6, b[3] - 1.8), -0.02, 0.05, 'papel', { atras: 6 }), T.hilo(`${k}l`, [[(b[0] + b[2]) / 2, b[1] + 1.8], [(b[0] + b[2]) / 2, b[3] - 1.8]], 'o', { g: 2, h: 0.055, atras: 4 })] : [T.placa(`${k}h`, cuadro(b[0] + 2, b[1] + 4.4, b[2] - 2, b[3] - 2), -0.16, -0.12, 'papel', { atras: 6 }), disco(T, `${k}f`, b[0] + 6.4, b[1] + 8.6, 2.6, -0.12, -0.09, 'piel', { atras: 5 }), T.hilo(`${k}r`, [[b[0] + 11, b[1] + 9], [b[2] - 4, b[1] + 9]], 't', { g: 1.6, h: -0.11, atras: 5 })])); }
        if (w === 8) return out.push(T.placa(k, cuadro(...b), -0.12, 0.12, 'hierro', { atras: 7 }));
        if (w === 16) { const m = CREMA[nombres[nb++]] || 'naranja'; if (p.guion) return out.push(...T.trazo(p)); return out.push(T.M.globo(k, T.F(b[0] + 8, b[3] - 5, 0), T.F(b[0] + 8, b[1] + 7, 0), 0.25, 0.22, undefined, { m, atras: 7 })); }
        if (w === 46) return out.push(T.placa(k, cuadro(...b), -0.36, 0.25, 'madera', { atras: 9 }));
        if (w === 26 && !p.guion) return out.push(T.placa(k, cuadro(...b), 0.25, 0.28, 'noche', { atras: 7 }), T.placa(`${k}a`, cuadro(b[0] - 3, b[3], b[2] + 3, b[3] + 2.5), 0.25, 0.5, 'tabla', { atras: 6 }));
        if (h === 24) return out.push(T.placa(k, cuadro(...b), -0.3, -0.2, 'papel', { atras: 9 }), ...(c ? [T.placa(`${k}s`, cuadro(b[0], b[3] - 2.6, b[2], b[3]), -0.2, -0.17, undefined, { c, atras: 8, sinFilo: true })] : []));
        if (c === 'f') return out.push(T.M.lamina(`${k}l`, cuadro(...b).map(z => T.F(...z, -0.33)), 'f', { a: 0.24, a0: 0.24, borde: 0, atras: 14 }), T.hilo(k, [...cuadro(...b), [b[0], b[1]]], 'f', { g: 4, h: -0.3, atras: 11 }));
        return out.push(...T.trazo(p));
      }
      if (cerrado(p)) {
        const l = p.L[0].pts, b = T.caja(l);
        if (p.guion) return out.push(...T.trazo(p));
        if (l.length > 6) return out.push(T.placa(k, l, -0.2, 0.16, TELA[np++ % 4], { atras: 7 }), T.placa(`${k}r`, cuadro(b[0] - 3, b[3], b[2] + 3, b[3] + 2.2), -0.36, 0.25, 'madera', { atras: 8 }));
        if (l.length === 3) return out.push(T.placa(k, l, -0.07, 0.07, 'tabla', { atras: 6 }));
        return out.push(T.placa(k, l, -0.4, 0.42, 'teja', { atras: 7 }));
      }
      if (recta2(p)) { const c = tinta(p.raya); if (c !== 't' || p.w === 1.5 && G[i - 1] && G[i - 1].t !== 'trazo') return; if (p.so < 1 || puntas(p)[0][1] === puntas(p)[1][1]) return out.push(raya(T, p, -0.16, { g: 2.4, m: 'oxido', atras: 3 })); return out.push(raya(T, p, 0, { m: 'naranja', g: 2.6, atras: 5 })); }
      return out.push(...T.trazo(p));
    });
    return out;
  };

  // ---------- los aros de gimnasia ----------
  // La zona sombreada se pinta entera: sus bordes son los de los aros, no los puntitos del papel.
  const regiones = (T, C, U, S, k, c) => {
    const cod = (x, y) => C.map(o => ((x - o.x) ** 2 + (y - o.y) ** 2 <= o.r * o.r ? '1' : '0')).join(''), dy = 2, cadenas = [], vivas = [];
    for (let y = U[1] + 3; y <= U[3] - 3; y += dy) {
      const X = [U[0] + 3, U[2] - 3, ...C.flatMap(o => { const d = o.r * o.r - (y - o.y) ** 2; return d > 0 ? [o.x - Math.sqrt(d), o.x + Math.sqrt(d)] : []; })].sort((a, b) => a - b), I = [];
      for (let i = 1; i < X.length; i++) { if (X[i] - X[i - 1] < 0.05 || !S.includes(cod((X[i] + X[i - 1]) / 2, y))) continue; const u = I[I.length - 1]; if (u && Math.abs(u[1] - X[i - 1]) < 0.06) u[1] = X[i]; else I.push([X[i - 1], X[i]]); }
      const libres = vivas.splice(0); I.forEach(([a, b]) => { const j = libres.findIndex(z => z && a < z.b && b > z.a && I.filter(w => w[0] < z.b && w[1] > z.a).length === 1 && libres.filter(w => w && a < w.b && b > w.a).length === 1), z = j >= 0 ? libres[j] : { L: [], R: [] }; if (j < 0) { cadenas.push(z); const pr = libres.find(w => w && a < w.b && b > w.a); if (pr) { z.L.push([a, y - dy]); z.R.push([b, y - dy]); } } z.L.push([a, y]); z.R.push([b, y]); z.a = a; z.b = b; vivas.push(z); });
    }
    return cadenas.filter(z => z.L.length > 1).map((z, i) => T.M.lamina(`${k}${i}`, [...z.L, ...z.R.slice().reverse()].map(p => T.F(p[0], p[1], 0.05)), color(c), { ...(color(c) ? null : { m: 'queso' }), a: 0.5, a0: 0.5, borde: 0, atras: 14 }));
  };
  const aros = {
    suelo: 'tabla', vuelca: 0.8, h: 0.2, margen: 6, antes: T => {
      const C = T.L.filter(p => p.t === 'circulo' && p.r > 40), un = T.L.find(rect), U = bordes(un), d = T.d, e = T.q.estado || {}, corte = Math.max(0, e.corte || 0), por = {}, n = C.length;
      for (const [cod, r] of Object.entries(d.regiones || {})) if (r.sombra && (r.desde || 0) <= corte && cod.length === n) (por[r.color || 't'] = por[r.color || 't'] || []).push(cod);
      if (Array.isArray(e.sombra)) (por.t = por.t || []).push(...e.sombra.filter(c => c.length === n));
      return [['el tablero', [T.placa('tb', cuadro(...U), 0.004, 0.04, 'madera', { atras: 18 }), ...marco(T, 'tm', U, 3, 0, 0.12, 'tabla', { atras: 17 })]], ...Object.entries(por).map(([c, S]) => [`la zona ${c}`, regiones(T, C, U, S, `zo${c}`, c)]).filter(z => z[1].length)];
    },
    suelto: (p, T) => {
      if (p.t === 'circulo') { if (p.r < 2) return []; if (p.r > 40) { const c = tinta(p.raya), i = Math.round(p.x + p.y); return [aro(T, `ar${i}`, p.x, p.y, p.r, c, { g: 8, h: 0.13, atras: 8 }), aro(T, `as${i}`, p.x, p.y, p.r, 't', { m: 'tiza', g: 1.6, op: 0.7, h: 0.17, atras: 7 })]; } return null; }
      if (rect(p)) { const b = bordes(p); return ancho(b) > 200 ? [] : [T.placa(T.clave(p, 'ta'), cuadro(...b), 0.05, 0.09, 'papel', { atras: 5 })]; }
      return null;
    },
  };

  const DE = {
    'alg-complejo': {
      plano: {
        f: T => hoja(T, p => {
          if (p.t !== 'trazo') return null; const k = T.clave(p, 'pl');
          if (p.L.length > 4 && p.so < 0.3) return p.L.map((s, i) => T.hilo(`cu${i}`, s.pts, 't', { m: 'sulfato', g: 0.9, op: 0.55, h: 0.045, atras: 17 }));
          if (p.relleno && !p.raya && p.L.length === 2) return [zona(T, k, p.L[0].pts, p.L[1].pts, tinta(p.relleno))];
          if (p.relleno && !p.raya && p.L[0].pts.length > 12) return [zona(T, k, p.L[0].pts, null, tinta(p.relleno))];
          return null;
        }),
        ve: HOJA, mueve: (p, d, L, q) => (d === 'z − w' && q.momento === 'predice' ? [0, -17] : null),
      },
      // Las cuadras del barrio, vistas desde arriba: casas con techo, y parque donde va un nombre.
      mapa: {
        f: T => {
          const g = T.P.geometria(T.d), W = palabras(T), TECHO = ['teja', 'adobe', 'ladrillo', 'losa', 'oxido'], out = []; let n = 0;
          T.grupo.forEach(p => {
            if (rect(p)) { const b = bordes(p), libre = W.every(w => w[2] < b[0] || w[0] > b[2] || w[3] < b[1] || w[1] > b[3]), k = `cu${n}`, x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; n++; out.push(T.placa(k, cuadro(...b), 0.01, 0.05, libre ? 'pared' : 'pasto', { atras: 15 })); if (libre) [[b[0] + 1.5, b[1] + 1.5, x - 0.7, y - 0.7], [x + 0.7, b[1] + 1.5, b[2] - 1.5, y - 0.7], [b[0] + 1.5, y + 0.7, x - 0.7, b[3] - 1.5], [x + 0.7, y + 0.7, b[2] - 1.5, b[3] - 1.5]].forEach((q, i) => out.push(T.placa(`${k}_${i}`, cuadro(...q), 0.05, 0.16 + 0.05 * ((n * 7 + i * 3) % 4), TECHO[(n * 3 + i) % 5], { atras: 12 }))); return; }
            if (p.t === 'circulo') return; if (cerrado(p) && color(tinta(p.raya))) return; out.push(...T.trazo(p));
          });
          const X = g.px, Y = g.py, a = g.X(g.a), b = g.Y(g.b); out.push(disco(T, 'pz', X, Y, 9, 0.02, 0.1, 'losa', { atras: 9 }), disco(T, 'pa', X, Y, 6.4, 0.1, 0.16, 'agua', { atras: 8 }), T.M.vara('pc', T.F(X, Y, 0.1), T.F(X, Y, 0.5), 0.05, undefined, { m: 'piedra', atras: 4 }), T.M.esfera('pb', T.F(X, Y, 0.52), 0.1, undefined, { m: 'vidrio', atras: 3 }));
          const s = 9.5; return [...out, T.placa('li', cuadro(a - s, b - s, a + s, b + s), 0.02, 0.42, 'pared', { atras: 5 }), T.placa('lt', cuadro(a - s - 1.5, b - s - 1.5, a + s + 1.5, b + s + 1.5), 0.42, 0.52, undefined, { c: 'o', atras: 4 })];
        },
        ve: { suelo: 'losa', vuelca: 0.74, h: 0.2 }, mueve: (p, d) => (d === 'librería' ? [6, -4] : d === 'plaza' ? [-2, 3] : null),
      },
      // El molinete: el aspa pintada es la que se sigue con la mirada.
      molinete: {
        f: T => {
          const g = T.P.geometria(T.d), { cx, cy } = g, out = [T.M.vara('pa', T.F(cx, cy, -0.12), T.F(cx, 172, -0.12), 0.09, undefined, { m: 'madera', atras: 12 })]; let n = 0;
          T.grupo.forEach(p => { if (p.t === 'circulo' || recta2(p)) return; const l = p.L[0].pts; if (cerrado(p) && l.length === 3 && T.largo(l[0], [cx, cy]) < 1 && !p.guion) { const c = color(tinta(p.raya)), k = `as${n++}`; return out.push(T.placa(k, l, 0.02, 0.08, c ? undefined : n % 2 ? 'papel' : 'cartulina', { c, atras: c ? 5 : 8 }), T.placa(`${k}d`, [l[0], [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2], l[2]], 0.09, 0.14, c ? 'papel' : 'cartulina', { atras: c ? 4 : 7 })); } out.push(...T.trazo(p)); });
          return [...out, T.M.esfera('ch', T.F(cx, cy, 0.2), 0.13, undefined, { m: 'bronce', atras: 1 })];
        },
        ve: { pie: true, vuelca: 0.12, h: 0.12 },
      },
      // El cerro se levanta sobre la orilla; el lago devuelve la misma silueta, igual de honda.
      reflejo: {
        f: T => {
          const { orilla: y, cerro: c } = T.P.geometria(T.d), r = c.map(p => [p[0], 2 * y - p[1]]), nieve = [[178, 26], [165.5, 38.5], [171, 44], [177, 39], [183, 46], [191, 40]], P = T.grupo.filter(p => p.t === 'circulo');
          return [T.placa('la', cuadro(T.B[0] + 2, y, T.B[2] - 2, T.B[3] - 1), -0.9, -0.05, 'agua', { atras: 14 }), T.placa('or', cuadro(T.B[0] + 2, y - 1.5, T.B[2] - 2, y + 2.5), -1.1, 0.1, 'arena', { atras: 10 }), T.placa('ce', c, -0.8, -0.1, 'pasto', { atras: 9 }), T.placa('ni', nieve, -0.82, -0.05, 'tiza', { atras: 7, sinFilo: true }),
            T.placa('re', r, -0.05, 0, 'hoja', { atras: 8, op: 0.55, sinFilo: true }), T.placa('rn', nieve.map(p => [p[0], 2 * y - p[1]]), 0, 0.03, 'tiza', { atras: 6, op: 0.7, sinFilo: true }), ...T.grupo.filter(p => recta2(p) && (p.guion || p.so < 0.6 || p.op < 0.6)).map(p => raya(T, p, 0.06, p.guion ? { g: 2.4, op: 0.9, atras: 3 } : { m: 'tiza', g: 2, op: 0.8, atras: 5 })), ...P.map((p, i) => T.M.esfera(`pt${i}`, T.F(p.x, p.y, 0.1), 0.16, color(tinta(p.relleno)), { atras: 1 }))];
        },
        ve: { pie: true, vuelca: 0.12 },
      },
      radar: {
        f: T => {
          const g = T.P.geometria(T.d), { cx, cy, bx, by, ang } = g, a = rad(ang), av = (u, v) => [bx + 9 * (u * Math.cos(a - 0.9) - v * Math.sin(a - 0.9)), by - 9 * (u * Math.sin(a - 0.9) + v * Math.cos(a - 0.9))];
          const out = [disco(T, 'co', cx, cy, 106, 0.0, 0.1, 'hierro', { atras: 16 }), disco(T, 'pa', cx, cy, 99, 0.1, 0.13, 'hoja', { atras: 14 })];
          T.grupo.forEach(p => { if (p.t === 'circulo') { if (p.r > 20 && p.r < 99) out.push(aro(T, `an${p.r}`, p.x, p.y, p.r, 't', { m: 'tiza', g: 1.6, op: 0.7, h: 0.14, atras: 12 })); return; } if (recta2(p)) { const c = tinta(p.raya); if (c === 't') return out.push(raya(T, p, 0.145, { m: p.op < 0.5 || p.so < 0.5 ? 'tiza' : 'papel', g: p.w > 1.2 ? 3 : 1.2, op: p.w > 1.2 ? 1 : 0.6, atras: 11 })); return out.push(T.vara('ra', ...puntas(p), 0.06, c, null, 0.18, { atras: 5 })); } out.push(...T.trazo(p)); });
          return [...out, T.M.esfera('ce', T.F(cx, cy, 0.18), 0.12, undefined, { m: 'papel', atras: 4 }), T.vara('fu', av(-1, 0), av(1.1, 0), 0.1, 't', 'papel', 0.32, { atras: 2 }), T.placa('al', [av(0.3, 0), av(-0.35, 1.15), av(-0.6, 1.15), av(-0.25, 0), av(-0.6, -1.15), av(-0.35, -1.15)], 0.29, 0.34, 'papel', { atras: 1.8 }), T.placa('co2', [av(-0.75, 0), av(-1.1, 0.5), av(-1.2, 0.5), av(-1.05, 0), av(-1.2, -0.5), av(-1.1, -0.5)], 0.3, 0.35, undefined, { c: 'o', atras: 1.6 })];
        },
        ve: { suelo: 'madera', vuelca: 0.82, h: 0.22 },
      },
      noria: {
        f: T => {
          const { cx, cy, R, N } = T.P.geometria(T.d), en = (a, r = R) => [cx + r * Math.cos(rad(a)), cy - r * Math.sin(rad(a))], out = [piso(T, 194, 'pasto', 1.1)], M = ['queso', 'agua', 'hoja', 'ladrillo'];
          for (const s of [-44, 44]) out.push(T.vara(`pb${s}`, [cx, cy], [cx + s, 194], 0.07, 't', 'acero', -0.75, { atras: 13, op: 0.7 }), T.vara(`pf${s}`, [cx, cy], [cx + s, 194], 0.09, 't', 'hierro', 0.45, { atras: 5 }));
          out.push(aro(T, 'a1', cx, cy, R, 't', { m: 'acero', g: 3.4, h: -0.5, atras: 12, op: 0.7 }), aro(T, 'a2', cx, cy, R, 't', { m: 'hierro', g: 4.6, h: 0.2, atras: 8 }));
          for (let k = 0; k < N; k++) { const a = 360 / N * k, [x, y] = en(a); out.push(T.hilo(`ra${k}`, [[cx, cy], [x, y]], 't', { m: 'acero', g: 1.8, op: 0.8, h: 0.2, atras: 9 }), T.placa(`ca${k}`, cuadro(x - 8, y, x + 8, y + 11), -0.42, 0.16, k ? M[k % 4] : undefined, { sinSombra: true, c: k ? undefined : 'o', atras: k ? 7 : 6 }), T.placa(`ct${k}`, [[x - 9.5, y - 3], [x + 9.5, y - 3], [x + 7, y - 7], [x - 7, y - 7]], -0.46, 0.2, k ? 'hierro' : undefined, { sinSombra: true, c: k ? undefined : 'o', atras: k ? 6.8 : 5.8 }), ...[-7, 7].map(s => T.vara(`cp${k}${s}`, [x + s, y], [x + s, y - 3], 0.03, 't', 'hierro', 0.14, { atras: 6.5 }))); }
          return [...out, ...T.grupo.filter(p => p.t === 'trazo' && tinta(p.raya) === 'h').flatMap(p => p.L.map((s, i) => T.hilo(`${T.clave(p, 'ar')}${i}`, s.pts, 'h', { g: 4, h: 0.5, atras: 2 }))), T.M.esfera('ej', T.F(cx, cy, 0.5), 0.17, undefined, { m: 'bronce', atras: 1 })];
        },
        ve: { pie: true, vuelca: 0.14, h: 0.5 },
      },
      aspersor: {
        f: T => {
          const { cx, cy, R } = T.P.geometria(T.d), jar = bordes(T.grupo.find(rect)), F = T.grupo.filter(p => p.t === 'circulo' && p.r === 5), out = [T.placa('ja', cuadro(...jar), 0.002, 0.06, 'pasto', { atras: 18 }), ...marco(T, 'sa', jar, 3, 0, 0.12, 'ladrillo', { atras: 17 }), T.M.lamina('mo', T.circulo(cx, cy, R, R, 48).map(z => T.F(...z, 0.07)), 'i', { a: 0.34, a0: 0.34, borde: 0, atras: 15 }), aro(T, 'mb', cx, cy, R, 'i', { g: 3, guion: [6, 5], h: 0.08, atras: 13 }), T.vara('ra', [cx, cy], [cx + R, cy], 0.05, 'i', null, 0.12, { atras: 9 })];
          for (const i of [1, 2, 3, 4, 5, 6, 9, 10, 11]) { const a = rad(15 + 30 * i); out.push(T.M.linea(`ch${i}`, Array.from({ length: 9 }, (_, j) => { const u = j / 8; return T.F(cx + R * 0.94 * u * Math.cos(a), cy - R * 0.94 * u * Math.sin(a), 0.46 + 1.5 * u - 1.9 * u * u); }), undefined, { m: 'agua', g: 2.2, op: 0.9, halo: 0, guion: [5, 4], atras: 4 })); }
          out.push(T.M.vara('tu', T.F(cx, cy, 0.05), T.F(cx, cy, 0.4), 0.08, undefined, { m: 'hierro', atras: 5 }), T.vara('ca', [cx - 7, cy], [cx + 7, cy], 0.09, 't', 'bronce', 0.44, { atras: 4.6 }));
          F.forEach((p, i) => { const seca = Math.hypot(p.x - cx, p.y - cy) > R; out.push(T.M.vara(`ft${i}`, T.F(p.x, p.y, 0.05), T.F(p.x, p.y, 0.42), 0.035, undefined, { m: 'hoja', atras: 5 }), ...[0, 72, 144, 216, 288].map(a => T.M.esfera(`fp${i}${a}`, T.F(p.x + 4.6 * Math.cos(rad(a)), p.y - 4.6 * Math.sin(rad(a)), 0.44), 0.1, undefined, { m: seca ? 'carton' : 'teja', atras: 4 })), T.M.esfera(`fc${i}`, T.F(p.x, p.y, 0.48), 0.1, undefined, { m: 'queso', atras: 3.6 })); });
          return out;
        },
        ve: { suelo: 'losa', vuelca: 0.74, h: 0.14 }, mueve: (p, d) => (/^queda/.test(d) ? [0, -6] : null),
      },
    },
    'alg-matriz': {
      // El anaquel de la bodega: cada producto con su envase, y la cinta naranja, que es la cantidad que se cuenta.
      anaquel: {
        f: T => {
          const g = T.P.geometria(T.d), [x0, , x1] = T.caja(T.grupo.find(rect).L[0].pts), y0 = 34, h = 72, D = -1.3, cx = [0, 1, 2, 3].map(i => x0 + g.ancho * i), ENV = ['papel', 'queso', 'tela'], out = [T.placa('fo', cuadro(x0, y0, x1, y0 + 2 * h), D - 0.06, D, 'tabla', { atras: 20 })];
          [y0, y0 + h, y0 + 2 * h].forEach((y, i) => out.push(T.placa(`ta${i}`, cuadro(x0 - 2, y - 1.5, x1 + 2, y + 2), D, 0.04, 'madera', { atras: 16 - i }))); cx.forEach((x, i) => out.push(T.placa(`pa${i}`, cuadro(x - (i % 3 ? 0.9 : 1.6), y0, x + (i % 3 ? 0.9 : 1.6), y0 + 2 * h), D, i % 3 ? -0.02 : 0.04, 'madera', { atras: i % 3 ? 12 : 11 })));
          for (const x of [x0 + 6, x1 - 6]) out.push(T.placa(`pt${x}`, cuadro(x - 2.4, y0 + 2 * h + 2, x + 2.4, y0 + 2 * h + 14), -0.3, 0, 'madera', { atras: 9 }));
          g.celdas.forEach(q => { for (let k = 0; k < q.n; k++) { const s = k < 5 ? 0 : 1, x = q.cx + 6 + (s ? k - 5 : k) * 11, y = q.cy + 72 - 2 - s * 15, n = `pr${q.f}${q.c}${k}`, m = ENV[q.c], a = { atras: 8 - s * 0.5 }; if (q.c === 0) out.push(T.placa(n, [[x, y], [x + 9, y], [x + 9, y - 10.5], [x + 6.4, y - 14], [x + 2.6, y - 14], [x, y - 10.5]], -0.42, -0.1, m, a)); else out.push(T.placa(n, q.c === 1 ? cuadro(x, y - 13, x + 9, y) : [[x, y], [x + 9, y], [x + 9.4, y - 7], [x + 8, y - 13], [x + 1, y - 13], [x - 0.4, y - 7]], -0.42, -0.1, m, a)); out.push(T.placa(`${n}e`, cuadro(x + 0.3, y - 7.4, x + 8.7, y - 3.6), -0.1, -0.08, undefined, { c: 'o', atras: 7 - s * 0.5, sinFilo: true })); } });
          if (g.marca) { const x = cx[g.marca.c], y = y0 + h * g.marca.f, b = [x + 1.6, y + 2.4, x + g.ancho - 1.6, y + h - 2]; out.push(...cuadro(...b).map((z, i, l) => T.vara(`mk${i}`, z, l[(i + 1) % 4], 0.07, 'f', null, 0.12, { atras: 3 }))); }
          return out;
        },
        ve: { pie: true, vuelca: 0.16, fondo: 1.2, letra: (p, d) => (/col\. |^fila/.test(d) ? { tam: 11.5 } : null) }, mueve: (p, d) => (/col\. /.test(d) ? [0, -5] : /^fila/.test(d) ? [0, 6] : null),
      },
      // El pedido en su tabla con gancho; al pie de cada columna, el pan que se cuenta en ella.
      pedido: {
        f: T => {
          const [ho, ta] = T.grupo.filter(rect).map(bordes), pan = (k, x, y, tipo) => (tipo ? [T.M.globo(`${k}a`, T.F(x - 5, y, 0.24), T.F(x + 5, y, 0.24), 0.26, 0.26, undefined, { m: 'queso', atras: 4 }), T.M.esfera(`${k}b`, T.F(x, y, 0.36), 0.2, undefined, { m: 'naranja', atras: 3 })] : [T.M.globo(`${k}a`, T.F(x - 4.6, y - 5, 0.22), T.F(x - 4.6, y + 5, 0.22), 0.2, 0.2, undefined, { m: 'carton', atras: 4 }), T.M.globo(`${k}b`, T.F(x + 4.6, y - 5, 0.22), T.F(x + 4.6, y + 5, 0.22), 0.2, 0.2, undefined, { m: 'carton', atras: 3.8 })]);
          return [T.placa('tb', cuadro(ho[0] - 3, ho[1] - 4, ho[2] + 3, ho[3] + 3), 0.02, 0.08, 'tabla', { atras: 18 }), T.placa('ho', cuadro(ho[0] + 1, ho[1] + 1, ho[2] - 1, ho[3] - 1), 0.08, 0.1, 'papel', { atras: 16 }), T.placa('ga', cuadro(80, ho[1] - 7, 128, ho[1] + 4), 0.08, 0.26, 'acero', { atras: 9 }), ...T.grupo.filter(recta2).map(p => raya(T, p, 0.11, { op: 0.6, atras: 14 })), ...pan('fr', 104, 160, 0), ...pan('ye', 160, 160, 1), T.placa('pr', cuadro(...ta), 0.02, 0.09, 'cartulina', { atras: 14 }), T.hilo('pb', [...cuadro(ta[0] + 2, ta[1] + 2, ta[2] - 2, ta[3] - 2), [ta[0] + 2, ta[1] + 2]], 'i', { g: 4, h: 0.1, atras: 10 }), T.M.esfera('pc', T.F((ta[0] + ta[2]) / 2, ta[1] + 5, 0.14), 0.12, undefined, { m: 'teja', atras: 3 })];
        },
        ve: { suelo: 'madera', vuelca: 0.78, h: 0.13 },
      },
      reja: {
        f: T => {
          const R = T.grupo.filter(rect).map(bordes), ro = T.grupo.filter(cerrado), nudos = new Map(), out = [piso(T, 178, 'losa', 0.9), ...R.map((b, i) => T.placa(`po${i}`, cuadro(b[0], b[1], b[2], 178), -0.35, 0.2, 'ladrillo', { atras: 6 }))];
          ro.forEach((p, i) => { const l = p.L[0].pts, k = `ro${i}`; out.push(T.M.lamina(`${k}f`, l.map(z => T.F(...z, -0.1)), 'f', { a: 0.34, a0: 0.34, borde: 0, atras: 12 })); l.forEach((z, j) => { const w = l[(j + 1) % 4]; if (T.largo(z, w) > 1) out.push(T.hilo(`${k}${j}`, [z, w], 't', { m: 'hierro', g: 4.4, h: j % 2 ? 0 : 0.04, atras: 9 })); nudos.set(z.map(v => Math.round(v)).join(), z); }); });
          return [...out, ...[...nudos.values()].map((z, i) => T.M.esfera(`nu${i}`, T.F(...z, 0.06), 0.075, undefined, { m: 'acero', atras: 8, sinSombra: true }))];
        },
        ve: { pie: true, vuelca: 0.12 },
      },
      cambio: {
        f: T => {
          const [pa, ra] = T.grupo.filter(rect).map(bordes), C = T.grupo.filter(p => p.t === 'circulo');
          return [T.placa('pa', cuadro(pa[0] + 3, pa[1] + 3, pa[2] - 3, pa[3] - 3), -0.2, -0.06, 'cartulina', { atras: 14 }), ...marco(T, 'ma', [pa[0] + 4, pa[1] + 4, pa[2] - 4, pa[3] - 4], 5, -0.3, 0.06, 'madera', { atras: 11 }), T.vara('ra', [ra[0], ra[1] + 1], [ra[2], ra[1] + 1], 0.05, 't', 'bronce', -0.02, { atras: 8 }), T.placa('mo', cuadro(T.B[0] + 2, pa[3] + 1, T.B[2] - 2, pa[3] + 6), -0.9, 0.7, 'madera', { atras: 15 }),
            ...C.flatMap((p, i) => { const c = color(tinta(p.raya)); return [disco(T, `mo${i}`, p.x, p.y, p.r + 7, -0.06, 0.08, i ? 'acero' : 'bronce', { atras: 7 }), disco(T, `mp${i}`, p.x, p.y, p.r + 4.6, 0.08, 0.1, 'papel', { atras: 6 }), aro(T, `mb${i}`, p.x, p.y, p.r + 5.9, c, { g: 3, h: 0.1, atras: 5 })]; })];
        },
        ve: { pie: true, vuelca: 0.12 },
      },
      bolsas: {
        f: T => {
          const S = T.grupo.filter(cerrado), R = T.grupo.filter(rect).map(bordes), y = 178;
          return [mostrador(T, y, -1.1), ...S.flatMap((p, i) => { const b = R[i], x = (b[0] + b[2]) / 2; return [T.placa(`bo${i}`, p.L[0].pts, -0.7, -0.12, 'yute', { atras: 10 }), T.vara(`co${i}`, [x - 14, 30], [x + 14, 30], 0.07, 't', 'carton', -0.08, { atras: 6 }), T.placa(`cu${i}`, [[x - 15, 29], [x + 15, 29], [x + 20, 20], [x - 20, 20]], -0.6, -0.2, 'yute', { atras: 9 }), T.placa(`et${i}`, cuadro(...b), -0.5, 0, 'cartulina', { atras: 8 })]; })];
        },
        ve: { pie: true, vuelca: 0.14, letra: (p, d) => (/ g$/.test(d) ? { tam: 12 } : null) }, mueve: (p, d) => (/ g$/.test(d) ? [0, -1] : null),
      },
      // La matriz en el corcho: una tarjeta por elemento entre dos corchetes de fierro. El hueco que falta llenar es corcho vacío.
      matrices: {
        f: T => {
          const g = T.P.geometria(T.d, T.q.estado || {}), B = T.B, rh = g.tam + 13, X0 = B[0] + 2, X1 = B[2] - 2, Y0 = B[1] + 2, Y1 = B[3] - 4, out = [T.placa('co', cuadro(X0, Y0, X1, Y1), -0.3, -0.2, 'yute', { atras: 20 }), ...marco(T, 'mr', [X0, Y0, X1, Y1], 3, -0.32, -0.05, 'madera', { atras: 12 })];
          g.textos.forEach((t, i) => { const c = g.cajas.findIndex(q => t.x > q.xc && t.x < q.xc + q.cw * q.nc && t.y > q.y0 && t.y < q.y0 + q.h); if (c < 0) return; const q = g.cajas[c], w = Math.min(q.cw - 2.4, Math.max(20, t.x1 - t.x0 + 9)) / 2, y = t.y - g.tam * 0.35, h = rh / 2 - 1.4, cc = color(t.color), k = `ta${c}_${Math.round((t.x - q.xc) / q.cw - 0.5)}_${Math.round((y - q.y0) / rh - 0.5)}`; out.push(T.placa(k, cuadro(t.x - w, y - h, t.x + w, y + h), -0.17, -0.1, t.txt === '?' ? 'queso' : 'papel', { atras: 7 })); if (cc) out.push(T.placa(`${k}b`, cuadro(t.x - w, y + h - 2.2, t.x + w, y + h), -0.1, -0.09, undefined, { c: cc, atras: 6, sinFilo: true })); });
          T.grupo.forEach(p => { if (!rect(p) && p.t === 'trazo') return p.L.forEach((s, i) => s.pts.slice(1).forEach((z, j) => out.push(T.vara(`${T.clave(p, 'cc')}${i}${j}`, s.pts[j], z, 0.05, 't', 'hierro', -0.05, { atras: 4 })))); if (rect(p) && p.guion) return out.push(...T.trazo(p)); if (rect(p)) { const b = bordes(p); out.push(...cuadro(...b).map((z, i, l) => T.vara(`${T.clave(p, 'mk')}${i}`, z, l[(i + 1) % 4], 0.05, tinta(p.raya), 'noche', 0.02, { atras: 2 }))); } });
          return out;
        },
        ve: { pie: true, vuelca: 0.12, margen: 12, baja: 7 },
      },
    },
    'alg-logica': Object.fromEntries(['biblioteca', 'talleres', 'cremas', 'focos', 'cola', 'fichas'].map(k => [k, { f: fichas, ve: { pie: true, vuelca: 0.1, margen: 6, baja: 10, letra: (p, d) => (d === '?' && p.y > 30 ? { clavada: true, tam: 11 } : null) }, mueve: (p, d, L) => (d === '?' && L.some(z => z.t === 'circulo' && z.guion && Math.abs(z.x - p.x) < 2 && p.y - z.y > 4 && p.y - z.y < 30) ? (z => [0, z.y - p.y + p.tam * 0.35])(L.find(z => z.t === 'circulo' && z.guion && Math.abs(z.x - p.x) < 2)) : d === 'Quiosco' ? [0, 9] : null) }])),
    'alg-venn': { aros: { f: () => [], ve: aros } },
    'alg-exponencial': {
      // El colegio avisa: cada quien llama a tres. Cada ronda está de pie en su grada.
      cadena: {
        f: T => { const C = T.grupo.filter(p => p.t === 'circulo'), filas = [...new Set(C.map(p => p.y))], L = T.grupo.filter(recta2), out = [];
          filas.forEach((y, i) => { const f = C.filter(p => p.y === y), r = f[0].r / 0.62, b = y + r * 0.9 + r * 1.05, xs = f.map(p => p.x); out.push(T.placa(`gr${i}`, cuadro(Math.min(...xs) - r - 5, b, Math.max(...xs) + r + 5, b + 3), -0.7 + i * 0.3, 0.35 + i * 0.3, 'losa', { atras: 12 - i })); f.forEach((p, j) => out.push(...persona(T, `pe${i}${j}`, p.x, b, b - y + p.r, i ? TELA[(j + i) % 4] : 'teja', i * 0.3))); });
          return [...out, ...L.map(p => raya(T, p, 0.1, { m: 'cobre', g: 2.6, op: 0.9, atras: 9 }))]; },
        ve: { pie: true, vuelca: 0.14 },
      },
      trozos: {
        f: T => { const C = T.grupo.filter(p => p.t === 'circulo'), [ba, to] = C.filter(p => p.r > 20).sort((a, b) => b.r - a.r), L = T.grupo.filter(recta2); return [disco(T, 'ba', ba.x, ba.y, ba.r, 0.02, 0.1, 'acero', { atras: 16 }), disco(T, 'to', to.x, to.y, to.r, 0.1, 0.62, 'cacao', { atras: 12 }), disco(T, 'cr', to.x, to.y, to.r - 1, 0.62, 0.72, 'leche', { atras: 10 }), ...L.map(p => T.hilo(T.clave(p, 'co'), puntas(p), 't', { m: 'cacao', g: 3.4, h: 0.725, atras: 7 })), ...C.filter(p => p.r < 6).map((p, i) => T.M.esfera(`ce${i}`, T.F(p.x, p.y, 0.8), p.r * T.U * 1.1, undefined, { m: 'ladrillo', atras: 5 }))]; },
        ve: { suelo: 'tela', vuelca: 0.68, h: 0.3 },
      },
      // El año es una tira de doce hojas de calendario; cada parte del año va sobre su cartón.
      anio: {
        f: T => { const R = T.grupo.filter(rect).map(bordes), x0 = R[0][0], x1 = R[R.length - 1][2], y0 = R[0][1], y1 = R[0][3], w = (x1 - x0) / 12, out = [T.placa('mu', cuadro(x0 - 6, T.B[1] + 1, x1 + 6, T.B[3] - 1), -0.4, -0.28, 'pared', { atras: 20 })];
          R.forEach((b, i) => out.push(T.placa(`pa${i}`, cuadro(b[0] + 0.8, y0 + 17, b[2] - 0.8, y1), -0.28, -0.12, i % 2 ? 'cartulina' : 'queso', { atras: 12 })));
          for (let m = 0; m < 12; m++) { const a = x0 + w * m; out.push(T.placa(`me${m}`, cuadro(a + 1.6, y0 - 2, a + w - 1.6, y0 + 16), -0.28, -0.2, 'papel', { atras: 11 }), T.placa(`mt${m}`, cuadro(a + 1.6, y0 - 2, a + w - 1.6, y0 + 3), -0.2, -0.17, 'teja', { atras: 10, sinFilo: true }), T.hilo(`mr${m}`, [[a + 5, y0 + 8], [a + w - 5, y0 + 8]], 't', { g: 1.2, op: 0.5, h: -0.19, atras: 9 }), T.hilo(`ms${m}`, [[a + 5, y0 + 12], [a + w - 5, y0 + 12]], 't', { g: 1.2, op: 0.5, h: -0.19, atras: 9 })); }
          return [...out, ...T.grupo.filter(p => !rect(p)).flatMap(p => p.L.map((s, i) => T.hilo(`lz${i}`, s.pts.map(z => [z[0], z[1] - 4]), 't', { g: 2.4, h: -0.2, atras: 6 })))]; },
        ve: { pie: true, vuelca: 0.1, baja: 6 }, mueve: (p, d) => (/^×/.test(d) ? [0, 8] : d === 'un año' ? [0, -7] : null),
      },
      vuelta: { f: maquinas, ve: { pie: true, vuelca: 0.14 } },
      // Una ficha por punto: la pila de cada etapa tiene justo el doble de la anterior.
      barras: {
        f: T => { const R = T.grupo.filter(rect), v = T.d.valores && T.d.valores.length ? T.d.valores : [1, 2, 4, 8, 16], y = 158, um = T.grupo.find(p => p.guion), out = [mostrador(T, y, -0.8)];
          R.forEach((p, i) => { const b = bordes(p), n = v[i], x = (b[0] + b[2]) / 2, h = (y - b[1]) / n, r = ancho(b) / 2 * T.U, pasa = p.ro > 0.3; for (let j = 0; j < n; j++) out.push(T.O.torno(`fi${i}_${j}`, ...T.F(x, y - h * j, 0), [[r, 0], [r, h * T.U * 0.86]], pasa ? undefined : 'papel', { c: 'i', ...(pasa ? null : { c: undefined }), atras: 6 })); if (!pasa) out.push(T.O.torno(`ft${i}`, ...T.F(x, b[1] + h * 0.14, 0), [[r * 0.7, 0], [r * 0.7, 0.02]], undefined, { c: 'i', atras: 5, sinSombra: true })); });
          return um ? [...out, T.hilo('um', puntas(um), 't', { g: 3, guion: [6, 5], h: 0.06, atras: 1 })] : out; },
        ve: { pie: true, vuelca: 0.2 }, mueve: (p, d, L) => { if (p.y >= 158 || !/^\d+$/.test(d)) return null; const u = L.find(z => z.guion); return u && Math.abs(p.y - 16 - puntas(u)[0][1]) < 11 ? [-22, 0] : [0, -12]; },
      },
    },
    'alg-funcion': {
      jarra: {
        f: T => { const j = T.P.constantes.J, y = T.P.constantes.nivel({ litros: T.d.litros === undefined ? 2 : T.d.litros, capacidad: T.d.capacidad || 3 }), U = T.U, x = (j.x0 + j.x1) / 2, r = (j.x1 - j.x0) / 2 * U, h = (j.y1 - j.y0) * U, z = T.F(x, j.y1, 0), asa = T.grupo.find(p => p.t === 'trazo' && p.w >= 2.9 && puntas(p)[0][0] === j.x1 && !p.L[0].cerrada && p.L[0].pts.length > 6);
          return [T.placa('mos', cuadro(T.B[0] + 2, j.y1 + 1, T.B[2] - 2, j.y1 + 7), -1.6, 1.6, 'madera', { atras: 16 }), T.O.torno('ag', ...z, [[r * 0.94, 0.05], [r * 0.94, (j.y1 - y) * U]], 'agua', { vidrio: 0.75, sinFilo: true, atras: 6 }), T.O.torno('ja', ...z, [[r * 0.98, 0], [r, 0.06], [r, h]], 'vidrio', { vidrio: 0.24, abierto: true, atras: 4 }), T.placa('pi', [[j.x0, j.y0 + 2], [j.x0 - 9, j.y0 - 5], [j.x0, j.y0 + 14]], -0.16, 0.16, 'vidrio', { atras: 5 }), ...(asa ? [T.hilo('as', asa.L[0].pts, 't', { m: 'vidrio', g: 8, h: 0, atras: 5 })] : []), ...T.grupo.filter(p => tinta(p.raya) === 'i').flatMap(p => p.L.map((s, i) => T.hilo(`${T.clave(p, 'co')}${i}`, s.pts, 'i', { g: 3, h: 0.1, atras: 2 })))]; },
        ve: { pie: true, vuelca: 0.18, fondo: 1.6 }, mueve: (p, d) => (/ L$/.test(d) ? [-4, 0] : null),
      },
      pelota: {
        f: T => { const C = T.grupo.filter(p => p.t === 'circulo'), tr = T.grupo.find(p => p.guion), y = 170; return [piso(T, y, 'pasto', 1.4), ...tr.L.map((s, i) => T.hilo(`ca${i}`, s.pts, 't', { g: 2.4, guion: [6, 6], op: 0.8, h: 0, atras: 9 })), ...C.flatMap((p, i) => [T.M.esfera(`pe${i}`, T.F(p.x, p.y, 0), 10 * T.U, undefined, { m: 'tiza', atras: 5 }), T.placa(`pp${i}`, [0, 1, 2, 3, 4].map(j => [p.x + 4.4 * Math.sin(2 * PI * j / 5), p.y - 1.6 - 4.4 * Math.cos(2 * PI * j / 5)]), 0.27, 0.31, 'noche', { atras: 4, sinFilo: true })])]; },
        ve: { pie: true, vuelca: 0.16 },
      },
      torta: {
        f: T => { const b = bordes(T.grupo.find(rect)), x = (b[0] + b[2]) / 2, r = ancho(b) / 2 * T.U, h = (b[3] - b[1]) * T.U, z = T.F(x, b[3], 0), P = T.grupo.filter(p => !rect(p)), mec = P.filter(p => recta2(p) && p.w >= 3.5), fu = P.filter(p => cerrado(p));
          return [T.O.torno('pl', ...T.F(x, b[3] + 5, 0), [[r * 1.02, 0], [r * 1.24, 0.06], [r * 1.26, 0.13]], 'acero', { atras: 12 }), T.O.torno('to', ...z, [[r, 0], [r, h * 0.52]], 'cacao', { atras: 9 }), T.O.torno('cr', ...T.F(x, b[3] - (b[3] - b[1]) * 0.52, 0), [[r * 1.015, 0], [r * 1.015, h * 0.44], [r * 0.97, h * 0.48]], 'leche', { atras: 8 }), ...mec.map((p, i) => T.vara(`me${i}`, [puntas(p)[0][0], puntas(p)[0][1] - 1], [puntas(p)[1][0], puntas(p)[1][1] - 1], 0.08, 't', 'papel', 0, { atras: 6 })), ...fu.map((p, i) => T.placa(`fu${i}`, p.L[0].pts, -0.06, 0.06, 'naranja', { atras: 3 }))]; },
        ve: { pie: true, vuelca: 0.24, fondo: 2.2, letra: () => ({ tam: 30, clavada: true }) },
      },
      cadena: { f: maquinas, ve: { pie: true, vuelca: 0.14 } },
      // El calco: el cerro de abajo se ve a través del papel, y el de encima está corrido.
      calco: {
        f: T => { const p = bordes(T.grupo.find(rect)), L = T.grupo.filter(z => !rect(z)), ab = L.find(z => z.guion), ar = L.find(z => tinta(z.raya) === 'i'); return [T.placa('ho', cuadro(T.B[0] + 3, T.B[1] + 3, T.B[2] - 3, T.B[3] - 3), 0.004, 0.03, 'cartulina', { atras: 18 }), ...ab.L.map((s, i) => T.hilo(`ab${i}`, s.pts, 't', { g: 3.4, guion: [7, 5], h: 0.04, atras: 15 })), T.placa('ca', [[p[0], p[1]], [p[2] - 20, p[1]], [p[2], p[1] + 20], [p[2], p[3]], [p[0], p[3]]], 0.06, 0.08, 'papel', { op: 0.72, atras: 12 }), T.placa('do', [[p[2] - 20, p[1]], [p[2], p[1] + 20], [p[2] - 20, p[1] + 20]], 0.08, 0.15, 'hueso', { atras: 9 }), ...ar.L.map((s, i) => T.hilo(`ar${i}`, s.pts, 'i', { g: 5, h: 0.1, atras: 6 })), T.vara('la', [262, 60], [226, 96], 0.09, 't', 'queso', 0.2, { atras: 4 }), T.vara('lp', [226, 96], [221, 101], 0.05, 't', 'noche', 0.2, { atras: 4 })]; },
        ve: { suelo: 'madera', vuelca: 0.8, h: 0.12 },
      },
      delfin: {
        f: T => { const a = bordes(T.grupo.find(rect)), ol = T.grupo.find(p => p.t === 'trazo' && !p.guion && !rect(p) && !p.relleno && p.L[0].pts.length > 60), tr = T.grupo.find(p => p.guion), D = T.grupo.filter(p => p.relleno && !rect(p) && p.t === 'trazo'), ojo = T.grupo.find(p => p.t === 'circulo');
          return [T.placa('ag', cuadro(...a), -1.2, 0, 'agua', { atras: 14 }), ...(ol ? [T.hilo('ol', ol.L[0].pts, 't', { m: 'tiza', g: 3.4, h: 0.04, atras: 8 })] : []), ...tr.L.map((s, i) => T.hilo(`tr${i}`, s.pts, 't', { g: 2.6, guion: [6, 5], h: 0.06, atras: 7 })), ...D.map((p, i) => T.placa(`de${i}`, p.L[0].pts, i ? -0.05 : -0.2, i ? 0.05 : 0.2, 'sulfato', { atras: i ? 5 : 4 })), ...(ojo ? [T.M.esfera('oj', T.F(ojo.x, ojo.y, 0.22), 0.06, undefined, { m: 'noche', atras: 1 })] : [])]; },
        ve: { pie: true, vuelca: 0.14 },
      },
    },
    'alg-tipos': {
      puente: {
        f: T => { const g = T.P.geometria(T.d), ar = T.grupo.find(p => p.t === 'trazo' && p.L[0].pts.length > 20 && p.w > 3).L[0].pts, y = 156, es = T.grupo.filter(p => cerrado(p) && p.L[0].pts.length === 4), eje = T.grupo.find(p => p.guion), out = [T.placa('ri', cuadro(T.B[0] + 2, 188, T.B[2] - 2, 193), -1.6, 1, 'agua', { atras: 18 }), T.placa('ta', cuadro(8, y - 3, 312, y + 4), -0.8, 0.8, 'losa', { atras: 11 }), T.placa('tp', cuadro(8, y - 3.6, 312, y - 3), -0.6, 0.6, 'pista', { atras: 10, sinFilo: true })];
          es.forEach((p, i) => { const b = T.caja(p.L[0].pts); out.push(T.placa(`es${i}`, [[b[0] + 3, y + 4], [b[2] - 3, y + 4], [b[2], 189], [b[0], 189]], -0.7, 0.7, 'piedra', { atras: 13 })); });
          out.push(...ar.slice(1).filter((_, i) => i % 2).map((_, i) => T.vara(`ab${i}`, ar[2 * i], ar[2 * i + 2], 0.08, 't', 'acero', -0.7, { atras: 12, op: 0.75 })), ...ar.slice(1).filter((_, i) => i % 2).map((_, i) => T.vara(`af${i}`, ar[2 * i], ar[2 * i + 2], 0.1, 't', 'oxido', 0.7, { atras: 5 })));
          g.objetos.forEach(o => { const c = o.k === -60 ? 'f' : o.k === 60 ? 'o' : 't'; out.push(T.vara(`ca${o.k}`, [o.x, o.y0], [o.x, y - 3], c === 't' ? 0.03 : 0.065, c, 'acero', 0.7, { atras: 4 })); });
          if (eje) out.push(raya(T, eje, 0.72, { g: 2, op: 0.8, atras: 3 })); return out; },
        ve: { pie: true, vuelca: 0.14 }, mueve: p => (p.y > 165 ? [0, 14] : null),
      },
      ruta: {
        f: T => { const l = T.grupo.find(p => tinta(p.raya) === 'i').L[0].pts, y = 176; return [T.placa('ce', [...l, [l[l.length - 1][0], y], [l[0][0], y]], -1.1, 0.02, 'pasto', { atras: 12 }), ...l.slice(1).map((z, i) => T.placa(`ca${i}`, [[l[i][0], l[i][1] - 1.4], [z[0], z[1] - 1.4], [z[0], z[1] + 1], [l[i][0], l[i][1] + 1]], -0.7, -0.15, 'arena', { atras: 9, sinFilo: true })), ...l.slice(1).map((z, i) => T.vara(`pe${i}`, l[i], z, 0.075, 'i', null, 0.04, { atras: 5 })), ...T.pon('bi', 161, 64, T.O.bici('b', [0, 0, 0], 1.25), null, -0.4).map(c => Object.assign(c, { atras: (c.atras || 0) + 3 })), ...T.grupo.filter(p => p.t === 'trazo' && p.so < 0.7 && !p.relleno).flatMap(p => p.L.map((s, i) => T.hilo(`${T.clave(p, 'ej')}${i}`, s.pts, 't', { g: 2.2, h: 0.1, atras: 3 })))]; },
        ve: { pie: true, vuelca: 0.12, baja: 10 }, mueve: (p, d) => (/^distancia/.test(d) ? [0, 11] : null),
      },
      casilleros: {
        f: T => { const g = T.P.geometria(T.d), cs = g.objetos, x0 = cs[0].x0, x1 = cs[0].x1, y0 = cs[0].y0 - 3, y1 = cs[3].y1 + 3, F = T.grupo.filter(p => tinta(p.raya) === 'o'), out = [T.placa('mu', cuadro(x0 - 5, y0, x1 + 5, y1), -0.9, -0.5, 'hierro', { atras: 14 }), ...marco(T, 'mm', [x0 - 3, y0, x1 + 3, y1], 3, -0.9, -0.02, 'hierro', { atras: 12 })];
          cs.forEach((o, i) => { const lleno = i < 3, k = `ca${i}`; out.push(T.placa(k, cuadro(o.x0, o.y0, o.x1, o.y1), lleno ? -0.1 : -0.5, lleno ? 0 : -0.46, lleno ? 'papel' : 'noche', { atras: 9 })); if (lleno) out.push(T.hilo(`${k}b`, [...cuadro(o.x0 + 1.5, o.y0 + 1.5, o.x1 - 1.5, o.y1 - 1.5), [o.x0 + 1.5, o.y0 + 1.5]], 'i', { g: 3.6, h: 0.02, atras: 6 }), T.M.esfera(`${k}l`, T.F(o.x1 - 6, (o.y0 + o.y1) / 2, 0.04), 0.07, undefined, { m: 'bronce', atras: 4 })); else out.push(T.placa(`${k}p`, [[o.x1, o.y0], [o.x1 + 12, o.y0 - 3], [o.x1 + 12, o.y1 + 3], [o.x1, o.y1]], -0.02, 0.04, 'acero', { atras: 7 }), T.placa(`${k}n`, cuadro(o.x0 + 11, o.y0 + 4, o.x1 - 11, o.y1 - 4), -0.46, -0.42, 'papel', { atras: 8 })); if (i < 3) { const y = (o.y0 + o.y1) / 2; out.push(...persona(T, `al${i}`, 24, y + 14, 27, TELA[i]), T.placa(`ag${i}`, cuadro(11, y + 13, 37, y + 15.5), -0.3, 0.3, 'madera', { atras: 7 })); } });
          return [...out, T.placa('pi', cuadro(T.B[0] + 2, y1 + 3, T.B[2] - 2, y1 + 7), -1.2, 0.8, 'losa', { atras: 16 }), ...F.flatMap(p => (recta2(p) ? [T.vara(T.clave(p, 'fl'), ...puntas(p), 0.045, 'o', null, 0.02, { atras: 4 })] : p.L.map((s, i) => T.hilo(`${T.clave(p, 'fp')}${i}`, s.pts, 'o', { g: 4, h: 0.02, atras: 3 }))))]; },
        ve: { pie: true, vuelca: 0.12, lados: 4 }, mueve: (p, d) => (/^(Ana|Beto|Carla)$/.test(d) ? [4, 0] : /^(alumnos|casilleros)$/.test(d) ? [0, -4] : null),
      },
      termometro: { f: T => [T.placa('mu', cuadro(T.B[0] + 2, T.B[1] + 1, T.B[2] - 2, T.B[3]), -0.5, -0.3, 'pared', { atras: 20 }), T.placa('ta', cuadro(142, 26, 178, 190), -0.3, -0.14, 'madera', { atras: 14 }), ...otros()[1]['alg-absoluto'].termometro.f(T).slice(1)], ve: { pie: true, vuelca: 0.1, lados: 22 }, mueve: p => (p.ancla === 'end' ? [-5, 0] : p.ancla === 'start' ? [5, 0] : null) },
      // El tanque en su torre: se ve el agua y hasta dónde llega.
      tanque: {
        f: T => { const R = T.grupo.filter(rect).map(bordes), [t] = R, ll = R[R.length - 1], n = T.P.geometria(T.d).nivel, y = t[3] - (t[3] - t[1]) * n, D = -1.8, out = [piso(T, 190, 'pasto', 2.2), T.placa('tf', cuadro(t[0], t[1], t[2], t[3]), D - 0.06, D, 'plastico', { atras: 17 }), T.placa('tb', cuadro(t[0] - 3, t[3], t[2] + 3, t[3] + 4), D - 0.1, 0.12, 'madera', { atras: 16 }), T.placa('ti', cuadro(t[0], t[1], t[0] + 2.4, t[3]), D, 0.02, 'plastico', { atras: 12 }), T.placa('td', cuadro(t[2] - 2.4, t[1], t[2], t[3]), D, 0.02, 'plastico', { atras: 12 })];
          if (n > 0.01) out.push(T.placa('ag', cuadro(t[0] + 2.4, y, t[2] - 2.4, t[3]), D, -0.04, undefined, { c: 'i', atras: 10 }));
          for (const [k, h] of [['a', D], ['f', 0]]) out.push(T.vara(`pi${k}`, [t[0] + 10, t[3] + 4], [t[0] + 2, 190], 0.09, 't', 'madera', h, { atras: k === 'f' ? 8 : 15, op: k === 'f' ? 1 : 0.7 }), T.vara(`pd${k}`, [t[2] - 10, t[3] + 4], [t[2] - 2, 190], 0.09, 't', 'madera', h, { atras: k === 'f' ? 8 : 15, op: k === 'f' ? 1 : 0.7 }));
          out.push(T.vara('tr', [t[0] + 6, 150], [t[2] - 6, 150], 0.06, 't', 'madera', 0.02, { atras: 7 })); [[t[2], 100], [236, 100], [236, 152]].reduce((a, b, i) => { out.push(T.vara(`tu${i}`, a, b, 0.09, 't', 'acero', -0.3, { atras: 6 })); return b; });
          return [...out, T.placa('ll', cuadro(ll[0] + 4, ll[1], ll[2] - 4, ll[3]), -0.5, -0.1, 'bronce', { atras: 5 }), T.vara('lm', [ll[0] + 3, ll[1] - 4], [ll[2] - 3, ll[1] - 4], 0.06, 't', 'teja', -0.3, { atras: 5 }), ...[[236, 172], [233, 180], [238, 186]].map(([x, z], i) => T.M.esfera(`go${i}`, T.F(x, z, -0.3), 0.09, 'i', { atras: 4 }))]; },
        ve: { pie: true, vuelca: 0.16, fondo: 2 },
      },
    },
    'alg-region': {
      plano: {
        f: T => { const fr = T.d.termos ? 58 : 0, caja = p => T.caja(p.L.flatMap(s => s.pts)), R = T.grupo.filter(p => p.t === 'trazo' && caja(p)[3] < fr); let n = 0; return [...hoja({ ...T, B: [T.B[0], Math.max(T.B[1], fr + 2), T.B[2], T.B[3]], grupo: T.grupo.filter(p => !R.includes(p)) }, p => (recta2(p) && p.so < 0.3 && !p.guion ? [raya(T, p, 0.045, { m: 'sulfato', g: p.so > 0.15 ? 1.2 : 0.8, op: p.so > 0.15 ? 0.8 : 0.45, atras: 17 })] : null)),
          ...R.filter(rect).map(p => { const b = bordes(p), c = color(tinta(p.relleno)), k = `te${n++}`, cuerpo = !p.relleno; return cuerpo ? T.placa(k, cuadro(...b), 0.02, 0.14, 'acero', { atras: 9 }) : p.raya ? T.placa(k, cuadro(...b), 0.02, 0.2, 'hierro', { atras: 7 }) : T.placa(k, cuadro(...b), 0.14, 0.2, undefined, { c, atras: 6 }); }), ...R.filter(p => !rect(p)).flatMap(p => p.L.map((s, i) => T.hilo(`${T.clave(p, 'pi')}${i}`, s.pts, 't', { m: 'bronce', g: 4, h: 0.1, atras: 5 })))]; },
        ve: HOJA, mueve: (p, d, L, q) => (q.datos.termos && p.y < 58 && / L$/.test(d) ? [6, 2] : d === 'x' ? [-1, -14] : null),
      },
      // El carrito de emoliente, con sus dos recipientes: el nivel de cada uno son sus litros.
      carrito: {
        f: T => { const t = T.d.termos || {}, tope = t.tope || 10, N = [t.x === undefined ? 0.6 : t.x / tope, t.y === undefined ? 0.4 : t.y / tope], U = T.U, out = [T.placa('pi', cuadro(T.B[0] + 2, 182, T.B[2] - 2, 186), -2, 1.2, 'losa', { atras: 20 })], D = -1.5;
          for (const [k, h] of [['a', D + 0.1], ['f', -0.1]]) for (const x of [62, 212]) out.push(T.vara(`pa${k}${x}`, [x, 112], [x, 38], 0.06, 't', 'hierro', h, { atras: k === 'f' ? 7 : 17 }));
          for (let i = 0; i < 6; i++) { const a = 48 + 29.67 * i, c = 38 + 33 * i; out.push(T.M.poli(`to${i}`, [T.F(a, 22, -0.5), T.F(a + 29.67, 22, -0.5), T.F(c + 33, 40, 0.35), T.F(c, 40, 0.35), T.F(a, 24, -0.5), T.F(a + 29.67, 24, -0.5), T.F(c + 33, 42, 0.35), T.F(c, 42, 0.35)], undefined, { m: i % 2 ? 'papel' : 'teja', caras: [[0, 1, 2, 3], [7, 6, 5, 4], [3, 2, 6, 7], [2, 1, 5, 6], [1, 0, 4, 5], [0, 3, 7, 4]], atras: 5 })); } out.push(T.placa('tt', cuadro(48, 22, 226, 24), D, -0.5, 'teja', { atras: 9 }));
          out.push(T.placa('ca', cuadro(54, 112, 220, 158), D, 0, 'madera', { atras: 12 }), T.placa('ce', cuadro(51, 110, 223, 113.5), D - 0.05, 0.1, 'acero', { atras: 11 }));
          for (const x of [86, 188]) out.push(disco(T, `ru${x}`, x, 168, 14, -0.15, 0.12, 'caucho', { atras: 6 }), disco(T, `rl${x}`, x, 168, 9.5, 0.12, 0.15, 'acero', { atras: 5 }), disco(T, `rc${x}`, x, 168, 3, 0.15, 0.2, 'hierro', { atras: 4 }));
          out.push(T.vara('ma', [220, 122], [238, 118], 0.06, 't', 'hierro', -0.5, { atras: 6 }));
          [104, 170].forEach((x, i) => { const z = T.F(x, 110, -0.7), r = 14 * U, h = 50 * U; out.push(T.O.torno(`te${i}l`, ...z, [[r * 0.93, 0.08], [r * 0.93, 0.08 + (h - 0.16) * Math.max(0.01, Math.min(1, N[i]))]], undefined, { c: i ? 'i' : 'o', sinFilo: true, atras: 9 }), T.O.torno(`te${i}v`, ...z, [[r, 0], [r, h]], 'vidrio', { vidrio: 0.24, abierto: true, atras: 8 }), T.O.torno(`te${i}b`, ...z, [[r * 1.06, 0], [r * 1.06, 0.08]], 'acero', { atras: 9 }), T.O.torno(`te${i}t`, z[0], z[1], z[2] + h, [[r * 1.06, 0], [r * 0.9, 0.12], [r * 0.3, 0.17], [r * 0.3, 0.26]], 'acero', { atras: 7 }), T.vara(`te${i}c`, [x + 12, 101], [x + 21, 101], 0.05, 't', 'bronce', -0.4, { atras: 6 })); });
          if (T.d.cartel) { const c = T.grupo.filter(rect).map(bordes).find(b => b[0] > 226); out.push(T.vara('cp', [272, 158], [272, 183], 0.08, 't', 'madera', -0.2, { atras: 8 }), T.placa('cc', cuadro(c[0], c[1], c[2], c[3]), -0.2, -0.1, 'cartulina', { atras: 6 }), ...marco(T, 'cm', [c[0] + 1, c[1] + 1, c[2] - 1, c[3] - 1], 2.4, -0.24, -0.02, 'madera', { atras: 5 })); }
          return out; },
        ve: { pie: true, vuelca: 0.14, fondo: 1.6 },
      },
    },
  };
  return DE;
});
