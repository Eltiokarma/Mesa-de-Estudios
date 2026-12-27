/*
 * El taller de los sólidos (docs/holograma.md, «Taller de los sólidos»): pone en 3D de verdad las figuras de geometría que
 * ya traen sus puntos con profundidad (geo-figura con `tresD`) y también las planas que son el corte de un cuerpo. No lee
 * trazos: lee los datos de la figura (puntos, segmentos, regiones, sólidos, curvas, ángulos y rótulos), a su misma escala.
 *
 *   Holo.espacio(M, q, o).escena()
 *   o.objetos: (T) → [[nombre, cuerpos], …], las cosas de verdad que van con la figura (holo-cuerpos.js)
 *   o.quita: { segmentos, regiones, solidos, curvas, circulos, puntos, rotulos }: (e, T) → true si el objeto ya lo dice
 *   o.mueve: (texto, T) → [dx, dy] en px, para correr un rótulo que en 3D quedaría sobre una línea
 *   o.m: el material de los sólidos · o.vidrio: cuánto se ve a través · o.vuelca · o.alto · o.gira
 *   T.F(x, y, z): de la figura a la mesa (y hacia arriba, z hacia quien mira) · T.P(id): un punto ya puesto · T.k: la escala
 */
(function (root, fabrica) {
  const api = fabrica(root); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { espacio: api });
})(typeof self !== 'undefined' ? self : globalThis, function (root) {
  'use strict';
  const PI = Math.PI, R = PI / 180, tinta = c => { const m = /^c-([a-z])$/.exec(c || '') || /^([a-z])$/.exec(c || ''); return m ? m[1] : undefined; };
  const partes = t => (Array.isArray(t) ? t : [t]).flatMap(p => (typeof p === 'string' ? [{ t: p }] : p.sup ? [...partes(p.sup[0]), { t: { 2: '²', 3: '³' }[p.sup[1]] || p.sup[1] }] : p.sub ? [...partes(p.sub[0]), { t: String(p.sub[1]), sub: true }] : [{ t: Array.isArray(p.t) ? p.t.map(x => x.t || x).join('') : String(p.t), ...(tinta(p.v) ? { c: tinta(p.v) } : null) }]));

  function espacio(M, q, o = {}) {
    const D = q.datos || {}, corte = Math.max(0, (q.estado && q.estado.corte) || 0), ve = e => (e.desde || 0) <= corte && !(e.hasta < corte), J = q.momento === 'juega', mira = q.momento === 'mira';
    const G = D.tresD || {}, g = (o.gira === undefined ? G.giro || 0 : o.gira) * R, vu = o.vuelca === undefined ? (D.tresD ? Math.max(0.2, (G.alza || 0) * R) : 0.14) : o.vuelca, cg = Math.cos(g), sg = Math.sin(g);
    const base = {}; for (const p of D.puntos || []) base[p.id] = [p.x, p.y, p.z || 0]; const P0 = r => (typeof r === 'string' ? base[r] : Array.isArray(r) ? [r[0], r[1], r[2] || 0] : null);
    const lista = k => (D[k] || []).filter(ve), todo = k => D[k] || [];
    // El marco: lo que ocupa la figura entera, con todos sus pasos; así no salta de un paso a otro.
    const L = [...Object.values(base), ...todo('regiones').flatMap(r => r.puntos.map(P0)), ...todo('curvas').flatMap(r => r.puntos.map(P0)), ...todo('circulos').flatMap(c => { const p = P0(c.centro); return p ? [[p[0] - c.r, p[1] - c.r, p[2]], [p[0] + c.r, p[1] + c.r, p[2]]] : []; })].filter(p => p && p.every(Number.isFinite));
    const rota = ([x, y, z]) => [x * cg + z * sg, y, -x * sg + z * cg], alza = (G.alza || 0) * R, ve2 = p => { const [x, y, z] = rota(p); return [x, y * Math.cos(alza) - z * Math.sin(alza)]; }, V = D.vista || { x: [0, 0].map((_, i) => Math[i ? 'max' : 'min'](...L.map(p => ve2(p)[0])) + (i ? 0.4 : -0.4)), y: [0, 0].map((_, i) => Math[i ? 'max' : 'min'](...L.map(p => ve2(p)[1])) + (i ? 0.3 : -0.3)) };
    const vx = V.x[1] - V.x[0], vy = V.y[1] - V.y[0], k = Math.min(8 / vx, 5.4 / vy), cx = (V.x[0] + V.x[1]) / 2, y0 = o.piso === undefined ? Math.min(...L.map(p => p[1])) : o.piso, z0 = o.alza || 0;
    const F = (x, y, z = 0) => { const p = rota([x, y, z]); return [(p[0] - cx) * k, -p[2] * k, (p[1] - y0) * k + z0]; }, P = r => { const p = P0(r); return p ? F(...p) : null; };
    const T = { M, O: M.cosas, q, D, k, F, P, P0, ve, J, mira, corte, base, y0, V, tinta, partes, v: q.valores || {}, lista, todo, hay: id => !!base[id] };
    const mat = (c, m, x) => Object.assign({}, c ? null : { m: m || 'noche' }, x), fuera = (n, e) => !!(o.quita && o.quita[n] && o.quita[n](e, T));
    // La clave: el nombre que la figura le da a cada cosa; si se repite, su lugar.
    const vistas = {}, clave = b => { vistas[b] = (vistas[b] || 0) + 1; return vistas[b] > 1 ? `${b}_${vistas[b]}` : b; };
    const nombre = r => (typeof r === 'string' ? r : r.map(x => +x.toFixed(2)).join());

    // Un sólido con sus caras: se ve a través, y todas sus aristas se marcan (las de atrás quedan veladas por el cuerpo).
    T.solido = (ky, s, m, x = {}) => { const ids = [...new Set(s.caras.flat().map(r => (typeof r === 'string' ? r : JSON.stringify(r))))], i = r => ids.indexOf(typeof r === 'string' ? r : JSON.stringify(r)), v = ids.map(r => P(base[r] ? r : JSON.parse(r))); return M.poli(ky, v, tinta(s.color), mat(tinta(s.color), m || o.m || 'carton', { caras: s.caras.map(f => f.map(i)), vidrio: o.vidrio === undefined ? 0.5 : o.vidrio, sinFilo: true, ...x })); };
    T.aristas = s => { const a = new Map(); for (const f of s.caras) f.forEach((r, i) => { const z = f[(i + 1) % f.length], c = [nombre(r), nombre(z)].sort().join('|'); if (!a.has(c)) a.set(c, [r, z]); }); return [...a.values()]; };
    T.vara = (ky, a, z, r, c, m, x) => M.vara(ky, P(a), P(z), r, c, mat(c, m, x));
    // Un prisma entre dos contornos de igual número de puntos (en la figura): una tabla, una lona, una losa.
    T.bloque = (ky, a, b, m, x = {}) => { const n = a.length, r = [...a.keys()], A = a.map(P), B = b.map(P), u = M.cruz(M.res(A[1], A[0]), M.res(A[2], A[1])), sube = M.pto(u, M.res(B[0], A[0])) > 0; const c = [r, r.map(i => i + n), ...r.map(i => [i, i + n, (i + 1) % n + n, (i + 1) % n])]; const y = [c[0].slice().reverse(), c[1], ...c.slice(2).map(f => f.slice().reverse())]; return M.poli(ky, [...A, ...B], x.c, { m, caras: sube ? y : y.map(f => f.slice().reverse()), ...x }); };
    T.losa = (ky, x0, z0, x1, z1, y, alto, m, x) => T.bloque(ky, [[x0, y - alto, z0], [x1, y - alto, z0], [x1, y - alto, z1], [x0, y - alto, z1]], [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], m, x);
    T.hoja = (ky, l, c, x) => M.lamina(ky, l.map(P), c, x);
    T.torno = (ky, p, perfil, m, x) => { const [a, b, z] = P(p); return M.cosas.torno ? M.cosas.torno(ky, a, b, z, perfil.map(([r, h]) => [r * k, h * k]), m, x) : { k: ky, t: 'torno', p: [a, b, z, ...perfil.flatMap(([r, h]) => [r * k, h * k])], m, ...x }; };

    // ---------- lo que se repite en toda figura ----------
    const dirs = (id, lado, lejos) => { const w = lado * R, d = 15 + (lejos || 0); return { dx: Math.cos(w) * d, dy: -Math.sin(w) * d }; };
    const sal = Object.values(base).filter(p => p.every(Number.isFinite)).map(p => F(...p)), cen = sal.length ? [0, 1, 2].map(i => sal.reduce((s, p) => s + p[i], 0) / sal.length) : [0, 0, 0];
    const letra = (ky, p, t, c, x) => { const y = Object.assign({ tam: o.tam || 15, peso: 700, atras: -8 }, x), m = o.mueve && o.mueve(partes(t).map(z => z.t).join(''), T); if (m) { y.dx = (y.dx || 0) + m[0]; y.dy = (y.dy || 0) + m[1]; } return M.l(ky, p, partes(t).map(z => (z.c || !c ? z : { ...z, c })), y); };
    // El número de un ángulo se aparta un poco más de su arco, en la dirección en que ya sale del vértice.
    const aparta = r => { if (tinta(r.color) !== 'h') return null; const p = F(r.x, r.y, r.z || 0); for (const c of lista('curvas')) if (tinta(c.color) === 'h') { const v = vertice(c.puntos.map(P)); if (!v) continue; const a = p[0] - v[0], b = (p[2] - v[2]) * Math.cos(vu) + (p[1] - v[1]) * Math.sin(vu), n = Math.hypot(a, b); if (n > 0.1 && n < 3) return { dx: a / n * 9, dy: -b / n * 9 }; } return null; };
    // Un segmento: varilla si cuenta (variable), varilla fina si es contorno, hilo si va punteado.
    function segmento(s) {
      const a = P(s.de), z = P(s.a), c = tinta(s.color), ky = clave(`s${nombre(s.de)}-${nombre(s.a)}`); if (!a || !z || M.largo(M.res(a, z)) < 0.02) return []; const v = s.grosor === 'variable', out = [];
      if (s.flecha) out.push(M.flecha(ky, a, z, c, mat(c, null, { g: v ? 3 : 2 })));
      else if (s.discontinua) out.push(M.linea(ky, [a, z], c, mat(c, null, { g: v ? 3 : s.grosor === 'fino' ? 1.4 : 2, guion: v ? [7, 5] : [6, 5], halo: 0, ...(o.tapa ? { atras: -0.5 } : null) })));
      else if (s.grosor === 'fino') out.push(M.linea(ky, [a, z], c, mat(c, null, { g: 1.5, halo: 0 })));
      else out.push(M.vara(ky, a, z, v ? 0.055 : 0.032, c, mat(c)));
      // Las rayitas que dicen «miden lo mismo», atravesadas a la mitad.
      for (let i = 0; i < (s.marcas || 0); i++) { const n = M.largo(M.res(z, a)), e = M.res(z, a).map(x => x / n), w = Math.abs(e[2]) > 0.9 ? [1, 0, 0] : M.uno(M.cruz(e, [0, 1, 0])), m = a.map((x, j) => (x + z[j]) / 2 + e[j] * (i - (s.marcas - 1) / 2) * 0.16); out.push(M.linea(`${ky}m${i}`, [-0.2, 0.2].map(h => m.map((x, j) => x + w[j] * h)), c, mat(c, null, { g: 2.2, halo: 0 }))); }
      if (s.texto) { const m = a.map((n, i) => (n + z[i]) / 2), dx = z[0] - a[0], dz = z[2] - a[2], n = Math.hypot(dx, dz) || 1; let ux = -dz / n, uz = dx / n; if ((m[0] - cen[0]) * ux + (m[2] - cen[2]) * uz < 0) { ux = -ux; uz = -uz; } if (s.lado === -1) { ux = -ux; uz = -uz; } out.push(letra(`${ky}t`, m, s.texto, c, { dx: ux * 14, dy: -uz * 14, ancla: Math.abs(ux) < 0.4 ? undefined : ux > 0 ? 'izq' : 'der' })); }
      return out;
    }
    // Una marca de ángulo: el arco y su cuña. Si sus puntos están todos a la misma distancia de un punto de la figura, ese es el vértice.
    const vertice = pts => { if (pts.length < 6) return null; const mid = pts[Math.floor(pts.length / 2)], d = (a, b) => M.largo(M.res(a, b)); for (const id in base) { const p = P(id), r = d(p, pts[0]); if (r > 0.05 && r < 2.6 && Math.abs(d(p, mid) - r) < 0.01 && Math.abs(d(p, pts[pts.length - 1]) - r) < 0.01) return p; } return null; };
    function curva(e) {
      const pts = e.puntos.map(P).filter(Boolean), c = tinta(e.color), ky = clave(`c${e.puntos.length}${e.color || ''}`), out = []; if (pts.length < 2 || pts.some(p => p.some(n => !Number.isFinite(n)))) return []; if (e.cerrada) pts.push(pts[0]);
      if (e.relleno) out.push(M.lamina(`${ky}f`, pts, c, mat(c, 'piedra', { a: 0.3, a0: 0.3, borde: 0 }))); else if (c === 'h' && !e.cerrada) { const v = vertice(pts); if (v) out.push(M.lamina(`${ky}f`, [v, ...pts], c, { a: 0.28, a0: 0.28, borde: 0 })); }
      out.push(M.linea(ky, pts, c, mat(c, null, { g: e.grosor === 'variable' ? 3.2 : e.grosor === 'fino' ? 1.4 : 2.2, halo: 0, ...(e.discontinua ? { guion: [6, 5] } : null) }))); return out;
    }
    const rueda = (p, r, a0 = 0, a1 = 360, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const w = (a0 + (a1 - a0) * i / n) * R; return [p[0] + r * Math.cos(w), p[1] + r * Math.sin(w), p[2]]; });
    T.rueda = rueda;
    const circulo = e => { const p = P0(e.centro); return p ? curva({ ...e, puntos: rueda(p, e.r), relleno: e.relleno }) : []; };
    const arco = e => { const p = P0(e.centro); if (!p) return []; const m = (e.de + e.a) / 2, w = m * R; return [...curva({ ...e, puntos: rueda(p, e.r, e.de, e.a, 30) }), ...(e.texto ? [letra(clave('at'), F(p[0] + e.r * Math.cos(w), p[1] + e.r * Math.sin(w), p[2]), e.texto, tinta(e.color), { dx: Math.cos(w) * 16, dy: -Math.sin(w) * 16 })] : [])]; };
    // El ángulo marcado entre dos rayos, en el plano de los dos: un cuadradito si mide 90°.
    function angulo(e) {
      const v = P(e.en), a = P(e.de), b = P(e.a); if (!v || !a || !b) return []; const u = M.uno(M.res(a, v)), w0 = M.res(b, v), co = M.pto(u, M.uno(w0)), w = M.uno(M.res(w0, u.map(n => n * M.pto(u, w0)))), t = Math.acos(Math.max(-1, Math.min(1, co))), c = tinta(e.color), ky = clave(`g${nombre(e.en)}`), en = (r, x) => v.map((n, i) => n + r * (Math.cos(x) * u[i] + Math.sin(x) * w[i]));
      if (Math.abs(co) < 1e-4 && !e.mayor) { const s = 0.3, p = [v.map((n, i) => n + s * u[i]), v.map((n, i) => n + s * (u[i] + w[i])), v.map((n, i) => n + s * w[i])]; return [M.linea(ky, p, c, mat(c, null, { g: 2, halo: 0 }))]; }
      const r = (e.radio || 26) / 33, fin = e.mayor ? t - 2 * PI : t, pts = Array.from({ length: 21 }, (_, i) => en(r, fin * i / 20)), out = [M.lamina(`${ky}f`, [v, ...pts], c, mat(c, 'piedra', { a: 0.28, a0: 0.28, borde: 0 })), M.linea(ky, pts, c, mat(c, null, { g: 2, halo: 0 }))];
      if (e.texto) out.push(letra(`${ky}t`, en(r + Math.max(0.42, 0.34 / Math.sin(Math.min(PI / 2, Math.max(0.14, t / 2)))), fin / 2), e.texto, c)); return out;
    }
    function punto(p) {
      const s = P(p.id), c = tinta(p.color), out = []; if (!s || s.some(n => !Number.isFinite(n))) return out;
      if (!p.sinPunto) out.push(M.esfera(clave(`p${p.id}`), s, c ? 0.115 : 0.085, c, mat(c, p.hueco ? 'hueso' : 'noche')));
      if (p.rotulo) { const w = p.lado !== undefined ? dirs(p.id, p.lado, p.lejos) : (() => { const a = [s[0] - cen[0], s[2] - cen[2]], n = Math.hypot(...a) || 1; return { dx: a[0] / n * 15, dy: -a[1] / n * 15 }; })(); out.push(letra(clave(`l${p.id}`), s, p.rotulo, c, w)); } return out;
    }
    const region = r => { const ky = clave(`r${r.puntos.length}${r.color || ''}`), c = tinta(r.color), pts = r.puntos.map(P), esc = r.puntos.length === 4 && (r.opacidad || 0) <= 0.06 && r.sinBorde === false && M.largo(M.res(pts[0], pts[1])) < 1.2;
      // La escuadra del ángulo recto: solo su filo.
      if (esc) return [M.lamina(`${ky}f`, pts, c, mat(c, 'piedra', { a: 0.35, a0: 0.35, borde: 0 })), M.linea(ky, [pts[1], pts[2], pts[3]], c, mat(c, null, { g: 2, halo: 0 }))];
      // Un plano que atraviesa el cuerpo: contorno punteado y un velo claro, para que se vean también los otros.
      if (r.discontinua) { const v = (r.opacidad === undefined ? 0.16 : r.opacidad) * 0.8; return [M.lamina(ky, pts, c, mat(c, 'piedra', { a: v, a0: v, borde: 0 })), M.linea(`${ky}b`, [...pts, pts[0]], c, mat(c, null, { g: 2, halo: 0, guion: [6, 5] }))]; }
      const a = Math.min(0.6, (r.opacidad === undefined ? 0.16 : r.opacidad) * 2.4); return [M.lamina(ky, pts, c, mat(c, 'piedra', { a, a0: a, borde: r.sinBorde === false ? 1 : 0 }))]; };

    // El asa: la manija de la figura plana, puesta en el punto del espacio que le toca.
    function asas() {
      const Kit = typeof module === 'object' && module.exports ? require('../../nucleo/kit/kit.js') : root.Kit, G2 = Kit && Kit.piezas && Kit.piezas['geo-figura']; if (!J || !q.arrastres || !q.valores || !G2) return []; const v = q.valores, u = 1 / 33;
      return q.arrastres.map(a => { const p = a.donde(v), mueve = []; let s = null, d0 = 3; for (const id in base) { const w = G2.aPantalla(D, id), d = Math.hypot(w.x - p.x, w.y - p.y); if (d < d0) { d0 = d; s = P(id); } } if (!s) return null;
        for (const c of q.controles || []) { if (c.opciones || !(c.max > c.min)) continue; const paso = (c.max - c.min) / 40, sg2 = v[c.id] + paso <= c.max ? 1 : -1; let z; try { z = a.donde(Object.assign({}, v, { [c.id]: v[c.id] + sg2 * paso })); } catch { continue; } const dx = (z.x - p.x) * sg2, dy = (z.y - p.y) * sg2, l = Math.hypot(dx, dy); if (l > 0.05) mueve.push({ control: c.id, dir: [dx / l * 30 * u, 0, -dy / l * 30 * u] }); }
        return Object.assign(M.asa(`asa-${a.id}`, s, mueve, tinta(a.color)), { toma: a.id, en: [p.x, p.y], base: [[u, 0, 0], [0, 0, -u]] }); }).filter(Boolean);
    }

    function escena() {
      if (!L.length) return null; const actos = [], pon = (n, l) => { if (l.length) actos.push([n, l]); };
      for (const [n, l] of (o.objetos && o.objetos(T)) || []) pon(n, l.flat(3).filter(Boolean));
      const deja = n => lista(n).filter(e => !fuera(n, e));
      pon('el sólido', deja('solidos').flatMap(s => { const ky = clave('q'); return [T.solido(ky, s), ...T.aristas(s).map(([a, z]) => { const w = clave(`e${[nombre(a), nombre(z)].sort().join('-')}`), c = tinta(s.color); return M.linea(w, [P(a), P(z)], c, mat(c, null, { g: 2, halo: 0 })); })]; }));
      pon('las caras', deja('regiones').flatMap(region)); pon('la figura', [...deja('circulos').flatMap(circulo), ...deja('curvas').flatMap(curva), ...deja('arcos').flatMap(arco), ...deja('segmentos').flatMap(segmento), ...deja('angulos').flatMap(angulo)]);
      pon('los nombres', [...deja('puntos').flatMap(punto), ...deja('rotulos').map(r => letra(clave(`t${typeof r.texto === 'string' ? r.texto : partes(r.texto).map(z => z.t).join('')}`), F(r.x, r.y, r.z || 0), r.texto, tinta(r.color), aparta(r)))]); pon('el círculo', asas());
      // La caja que tiene que caber: la figura y también el suelo que se le puso debajo.
      const S = L.map(p => F(...p)); for (const [, l] of actos) for (const c of l) if (c.t === 'poli') for (let i = 0; i < c.p.length; i += 3) S.push([c.p[i], c.p[i + 1], c.p[i + 2]]);
      const fo = Math.min(3.6, Math.max(0.3, ...S.map(p => Math.abs(p[1])))), an = Math.max(vx * k / 2, ...S.map(p => Math.abs(p[0]))) + 0.05, h = o.alto || Math.max(1, (vy * k - 2 * fo * Math.sin(vu)) / Math.cos(vu));
      return { ...M.actos(actos), giro: 0, vuelca: vu, aire: 4, dura: mira || q.real ? 1100 : 420, libre: true, caja: [an, fo, h], ancho: an, alto: h };
    }
    return Object.assign(T, { escena, segmento, curva, punto, region, letra });
  }
  return espacio;
});
