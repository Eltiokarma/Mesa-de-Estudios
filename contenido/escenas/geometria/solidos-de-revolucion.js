/*
 * Sólidos de revolución en 3D: la lata con su etiqueta, el cucurucho, la maceta y el vaso, el gorro de cartulina, la naranja
 * en su tarro, la pelota cortada, el tubo de concreto y el flotador (docs/holograma.md, «Taller de los sólidos»). Los radios
 * y las alturas salen de los círculos de la figura de siempre: aquí solo se dice qué objeto es cada cosa.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-espacio.js')] : [root.Holo.espacio]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['geometria.solidos-de-revolucion'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [espacio] = va(), PI = Math.PI, casi = (a, b, e = 0.01) => Math.abs(a - b) < e;
  // Los círculos acostados de la figura: { x, y, r, c }. Los que comparten eje son del mismo cuerpo.
  const aros = T => T.lista('curvas').filter(c => c.puntos.length > 40 && c.puntos.every(p => Array.isArray(p) && casi(p[1], c.puntos[0][1]))).map(c => { const x = c.puntos.map(p => p[0]), a = Math.min(...x), b = Math.max(...x); return { x: (a + b) / 2, y: c.puntos[0][1], r: (b - a) / 2, c: T.tinta(c.color) }; });
  const ejes = T => { const g = []; for (const a of aros(T)) { const e = g.find(b => casi(b.x, a.x, 0.02)); if (e) e.l.push(a); else g.push({ x: a.x, l: [a] }); } return g.map(e => ({ x: e.x, l: e.l.sort((a, b) => a.y - b.y || b.r - a.r) })); };
  const torno = (T, k, x, y, perfil, m, o) => M.cosas.torno(k, ...T.F(x, y, 0), perfil.map(([r, h]) => [r * T.k, (h - y) * T.k]), m, o);
  // El perfil de una esfera entre dos alturas.
  const bola = (R, a, b, n = 14, mas = 1) => Array.from({ length: n + 1 }, (_, i) => { const h = a + (b - a) * i / n; return [Math.sqrt(Math.max(0, R * R - h * h)) * mas, h]; });
  // Solo la cáscara entre dos cortes, sin sus tapas: el área que se calcula es la de esta franja y no la de los círculos.
  const franja = (T, k, R, a, b, n = 32, m = 6) => { const v = []; for (let j = 0; j <= m; j++) { const h = a + (b - a) * j / m, r = Math.sqrt(Math.max(0, R * R - h * h)); for (let i = 0; i <= n; i++) { const w = PI * i / n; v.push(T.F(r * Math.cos(w), h, r * Math.sin(w))); } } const e = n + 1, caras = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) caras.push([j * e + i + 1, j * e + i, (j + 1) * e + i, (j + 1) * e + i + 1]); return M.poli(k, v, 'h', { vidrio: 0.75, sinFilo: true, caras, atras: 4 }); };
  const disco = (T, k, x, y, r, c, o) => T.hoja(k, T.rueda([0, 0, 0], r, 0, 360, 40).map(p => [x + p[0], y, p[1]]), c, o), anillo = (T, k, x, y, R, r, c, o) => T.hoja(k, [...T.rueda([0, 0, 0], R, 0, 360, 40), ...T.rueda([0, 0, 0], r, 360, 0, 40)].map(p => [x + p[0], y, p[1]]), c, o);
  const aro = (T, k, x, y, r, m, o) => M.linea(k, T.rueda([0, 0, 0], r, 0, 360, 40).map(p => T.F(x + p[0], y, p[1])), undefined, { m, g: 2, halo: 0, ...o });
  const mesa = (T, m, x0, x1, y, z = 1.7) => [T.losa('mesa', x0, -z, x1, z, y - 0.015, 0.14, m, { atras: 30, piso: T.F(0, y - 0.015, 0)[2] })];
  const largo = l => l.length > 1 && l[l.length - 1].y - l[0].y > 0.02;
  // Los costados del cuerpo ya se ven en el objeto: solo se quedan los que llevan medida, nombre o color.
  const silueta = s => /(L|D|T2?|U2?|V)[01]?$/.test(s.de) && s.grosor === 'contorno' && !s.color && !s.texto;
  const rosa = r => T => T.tinta(r.color) === 'h' && r.puntos.length > 20;

  const DE = {
    cilindro: {
      tapa: true, quita: { regiones: (r, T) => rosa(r)(T) && T.D.regiones.indexOf(r) >= 0 && r.puntos.length === 50, curvas: (c, T) => T.tinta(c.color) === 'h' && c.puntos.length === 25, segmentos: silueta },
      objetos: T => { const out = [], g = ejes(T), X = T.lista('regiones').filter(r => r.puntos.length === 4).flatMap(r => r.puntos.map(p => T.P0(p)[0])), ve = T.lista('regiones').some(r => T.tinta(r.color) === 'o') ? 0.4 : 0.72; let y0 = 9;
        g.forEach((e, i) => { const l = e.l.filter((a, j) => !e.l.some((b, n) => n !== j && casi(a.y, b.y) && b.r > a.r)); y0 = Math.min(y0, l[0].y); X.push(e.x - l[0].r, e.x + l[0].r); if (!largo(l)) return; const [a, b] = [l[0], l[l.length - 1]];
          out.push([i ? `la lata ${i + 1}` : 'la lata', [torno(T, `la${i}`, e.x, a.y, [[a.r, a.y], [b.r, b.y]], 'acero', { vidrio: ve }), aro(T, `lb${i}`, e.x, b.y, b.r * 1.015, 'hierro', { g: 3 }), aro(T, `lc${i}`, e.x, a.y, a.r * 1.015, 'hierro', { g: 3 })]]); });
        const et = T.lista('regiones').find(r => rosa(r)(T) && r.puntos.length === 50); if (et && g[0]) { const y = et.puntos.map(p => p[1]), a = Math.min(...y), b = Math.max(...y), R = Math.max(...et.puntos.map(p => p[0])); out.push(['la etiqueta', [M.poli('et', [a, b].flatMap(h => Array.from({ length: 19 }, (_, i) => { const w = PI * i / 18; return T.F(R * 1.02 * Math.cos(w), h, R * 1.02 * Math.sin(w)); })), 'h', { vidrio: 0.55, sinFilo: true, caras: Array.from({ length: 18 }, (_, i) => [i + 1, i, i + 19, i + 20]) }), ...[a, b].map((h, j) => M.linea(`el${j}`, Array.from({ length: 19 }, (_, i) => { const w = PI * i / 18; return T.F(R * 1.02 * Math.cos(w), h, R * 1.02 * Math.sin(w)); }), 'h', { g: 2.4, halo: 0 }))]]); }
        // El cilindro cortado en diagonal: su tapa es la curva que no está acostada.
        const co = T.lista('curvas').find(c => c.puntos.length > 40 && Math.abs(Math.max(...c.puntos.map(p => p[1])) - Math.min(...c.puntos.map(p => p[1]))) > 0.05); if (co) { const p = co.puntos.slice(0, -1).filter((_, i) => i % 2 === 0), b = g.find(e => casi(e.x, p.reduce((s, v) => s + v[0], 0) / p.length, 0.05)), y = b ? b.l[0].y : T.y0, n = p.length, r = [...Array(n).keys()], cu = [...p.map(v => T.F(v[0], y, v[2])), ...p.map(v => T.F(...v))], af = [r, r.map(i => i + n).reverse(), ...r.map(i => [(i + 1) % n, i, i + n, (i + 1) % n + n])], sube = M.pto(M.cruz(M.res(cu[1], cu[0]), M.res(cu[2], cu[1])), [0, 0, 1]) > 0; out.push(['la lata cortada', [M.poli('cd', cu, undefined, { m: 'acero', vidrio: 0.72, sinFilo: true, caras: sube ? af.map(f => f.slice().reverse()) : af })]]); y0 = Math.min(y0, y); X.push(...p.map(v => v[0])); }
        return [['la mesa', X.length ? mesa(T, 'madera', Math.min(...X) - 0.45, Math.max(...X) + 0.45, y0, Math.min(1.9, Math.max(...g.flatMap(e => e.l.map(a => a.r)), 0.9) + 0.4)) : []], ...out]; },
    },
    cono: {
      tapa: true, quita: { segmentos: silueta },
      objetos: T => { const g = ejes(T), out = [], P = T.lista('puntos'), X = []; let y0 = 9;
        g.forEach((e, i) => { const agua = e.l.filter(a => a.c === 'f'), l = e.l.filter(a => a.c !== 'f'); if (!l.length) return; const a = l[0], b = l[l.length - 1], v = P.find(p => /^V$|^mV$/.test(p.id) && casi(p.x, e.x, 0.02) && p.y > a.y + 0.05); y0 = Math.min(y0, a.y); X.push(e.x - Math.max(a.r, b.r), e.x + Math.max(a.r, b.r));
          if (agua.length && largo([a, agua[agua.length - 1]])) out.push(['el agua', [torno(T, `ag${i}`, e.x, a.y, [[a.r * 0.985, a.y], [a.r * 0.985, agua[agua.length - 1].y]], 'agua', { vidrio: 0.75, sinFilo: true })]]);
          if (v) out.push(['el cucurucho', [torno(T, `cu${i}`, e.x, a.y, [[a.r, a.y], [0, v.y]], 'papel', { vidrio: 0.6 })]]);
          if (largo(l)) { const recto = casi(a.r, b.r, 0.02); out.push([recto ? 'el vaso' : 'la maceta', [torno(T, `va${i}`, e.x, a.y, [[a.r, a.y], [b.r, b.y]], recto ? 'vidrio' : 'barro', { vidrio: recto ? 0.26 : 0.42, abierto: true }), ...(recto ? [] : [torno(T, `bo${i}`, e.x, b.y - 0.1, [[b.r * 1.03, b.y - 0.1], [b.r * 1.03, b.y]], 'barro', { abierto: true, vidrio: 0.5 })])]]); } });
        return [['la mesa', X.length ? mesa(T, 'madera', Math.min(...X) - 0.45, Math.max(...X) + 0.45, y0, 1.6) : []], ...out]; },
    },
    desarrollo: {
      tapa: true, quita: { regiones: () => true, segmentos: silueta },
      objetos: T => { const s = T.P0('sV'), out = [], e = ejes(T).find(a => a.x > 0), v = T.P0('cV'), z = -0.05; const s0 = T.lista('regiones').filter(r => r.puntos.length > 5);
        out.push(['el corcho', [T.bloque('co', [[-3.25, -0.42, z - 0.14], [0.05, -0.42, z - 0.14], [0.05, 2.85, z - 0.14], [-3.25, 2.85, z - 0.14]], [[-3.25, -0.42, z - 0.05], [0.05, -0.42, z - 0.05], [0.05, 2.85, z - 0.05], [-3.25, 2.85, z - 0.05]], 'arena', { atras: 14 })]], ['la mesa', mesa(T, 'madera', -3.3, 2.75, T.y0, 1.1)]);
        s0.forEach((r, i) => { const p = r.puntos.map(T.P0); out.push([i ? `la cartulina ${i + 1}` : 'la cartulina', [T.hoja(`ca${i}`, p, T.tinta(r.color), { a: 0.42, a0: 0.42, borde: 0, tapa: 0.9, atras: 8 })]]); }); if (s) out.push(['el chinche', [M.esfera('ch', T.F(s[0], s[1], 0.02), 0.09, undefined, { m: 'hierro' })]]);
        if (e && v) out.push(['el gorro', [torno(T, 'go', e.x, e.l[0].y, [[e.l[0].r, e.l[0].y], [0, v[1]]], undefined, { c: 'h', vidrio: 0.5 }), M.esfera('po', T.F(v[0], v[1] + 0.06, 0), 0.14, undefined, { m: 'sal' })]]); return out; },
    },
    'zona-y-casquete': {
      vuelca: 0.17, quita: { regiones: () => true, curvas: (c, T) => T.tinta(c.color) === 'h', segmentos: s => s.discontinua, circulos: () => false },
      objetos: T => { const R = 1.7, P = T.lista('puntos'), id = n => P.find(p => p.id === n), out = [], tarro = !!id('T0') || T.lista('segmentos').some(s => s.de === 'T0');
        out.push(['la naranja', [torno(T, 'na', 0, -R, bola(R, -R, R, 22), 'naranja', { vidrio: 0.62, liso: true, atras: 8 })]]);
        const h = T.lista('regiones').filter(r => T.tinta(r.color) === 'h').map(r => { const y = r.puntos.map(p => T.P0(p)[1]); return [Math.min(...y), Math.max(...y)]; });
        h.forEach(([a, b], i) => { out.push([i ? `la cáscara ${i + 1}` : 'la cáscara', [b > R - 0.02 || a < 0.02 - R ? torno(T, `ca${i}`, 0, a, bola(R, a, b, 10, 1.012), undefined, { c: 'h', vidrio: 0.6, liso: true, sinFilo: true }) : franja(T, `ca${i}`, R * 1.012, a, b), ...[a, b].filter(y => Math.abs(y) < R - 0.02).map((y, j) => aro(T, `cr${i}-${j}`, 0, y, Math.sqrt(R * R - y * y) * 1.012, 'noche', { g: 1.6, guion: [6, 5] }))]]); if (tarro) out.push([i ? `la banda del tarro ${i + 1}` : 'la banda del tarro', [a, b].map((y, j) => aro(T, `ba${i}-${j}`, 0, y, R * 1.02, 'noche', { g: 2.6 }))]); });
        if (tarro) out.push(['el tarro', [torno(T, 'ta', 0, -R, [[R * 1.02, -R], [R * 1.02, R]], 'vidrio', { vidrio: 0.2, abierto: true })]]); return out; },
    },
    esfera: {
      vuelca: 0.3, quita: { regiones: () => true, segmentos: s => s.de === 'L0' || /^[ab][1-4]$/.test(s.de) },
      objetos: T => { if (!T.hay('I0')) { const R = 1.7, y = T.P0('P')[1], r = Math.sqrt(Math.max(0, R * R - y * y)); return [['la pelota', [torno(T, 'pe', 0, -R, bola(R, -R, R, 22), 'goma', { vidrio: 0.45, liso: true })]], ['el corte', [T.hoja('pl', [[-2.1, y, -1.5], [2.1, y, -1.5], [2.1, y, 1.5], [-2.1, y, 1.5]], undefined, { m: 'vidrio', a: 0.42, a0: 0.42, borde: 1 }), ...(r > 0.05 ? [disco(T, 'dc', 0, y, r, 'o', { a: 0.32, a0: 0.32, borde: 1.6 })] : [])]]]; }
        const R = 1.3, b = T.P0('IO'), d = T.P0('DO'), t = T.P0('D2')[1], y = b[1], ve = id => T.lista('puntos').some(p => p.id === id), out = [['la mesa', mesa(T, 'madera', -3.05, 3.05, y, 1.6)], ['la media pelota', [torno(T, 'mp', b[0], y, bola(R, 0, R, 16).map(([r, h]) => [r, h + y]), 'goma', { vidrio: 0.55, liso: true })]], ['el tarro', [torno(T, 'ta', d[0], y, [[R, y], [R, t]], 'vidrio', { vidrio: 0.24, abierto: true })]], ['el cono', [torno(T, 'co', d[0], y, [[0.001, y], [R, t]], undefined, { c: 'f', vidrio: 0.4, abierto: true })]]];
        if (ve('a1')) { const h = T.P0('a1')[1], r = Math.sqrt(Math.max(0, R * R - (h - y) ** 2)), s = h - y; out.push(['el corte', [disco(T, 'd1', b[0], h, r, undefined, { m: 'mojada', a: 0.6, a0: 0.6, borde: 2.4 }), anillo(T, 'd2', d[0], h, R, s, undefined, { m: 'mojada', a: 0.6, a0: 0.6, borde: 0 }), aro(T, 'd3', d[0], h, R, 'noche', { g: 2.6 }), aro(T, 'd4', d[0], h, s, 'noche', { g: 2.6 })]]); } return out; },
    },
    pappus: {
      vuelca: 0.42, quita: { regiones: (r, T) => T.D.regiones.indexOf(r) > 0 },
      objetos: T => { // El sólido, sin el cuarto de adelante a la derecha: así se ve la figura que lo engendra.
        const r = T.D.regiones[0].puntos, N = 18, a0 = PI / 2, w = i => a0 + (2 * PI - a0) * i / N, en = ([x, y], a) => T.F(x * Math.cos(a), y, x * Math.sin(a)), G = T.P0('G');
        if (r.length === 4) { const caras = [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]; return [['el tubo', Array.from({ length: N }, (_, i) => { const v = [...r.map(p => en(p, w(i))), ...r.map(p => en(p, w(i + 1)))]; return M.poli(`tu${i}`, v, undefined, { m: 'piedra', sinFilo: true, vidrio: 0.96, junto: 'tubo', caras }); })]]; }
        const R = Math.max(...r.map(p => p[0])) - G[0]; return [['el flotador', Array.from({ length: N + 6 }, (_, i) => { const u = a0 + (2 * PI - a0) * i / (N + 6), v = a0 + (2 * PI - a0) * (i + 1) / (N + 6); return M.vara(`fl${i}`, en([G[0], G[1]], u), en([G[0], G[1]], v), R * T.k * 0.985, undefined, { m: Math.floor(i / 4) % 2 ? 'sal' : 'naranja', sinFilo: true, junto: 'flotador' }); })]]; },
    },
  };
  return espacio(M, q, DE[q.idea] || {}).escena();
});
