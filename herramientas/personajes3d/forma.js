/* Modelar con distancias: cada pieza es una función que dice a qué distancia está un punto de su superficie. Así dos bultos se
 * funden solos (cuello con hombro, hocico con cabeza), la sombra de los rincones sale de la misma cuenta y no hace falta Blender.
 *
 *   pieza(hueso, forma, k)         forma = { d(x,y,z), bb:[min,max] }; k = cuánto se funde con las anteriores, en metros
 *   grupo({ n, color, piezas, … }) un color, una malla cerrada. Los grupos se tapan entre sí; no se funden.
 *   mallar(grupo, paso)            superficie por «surface nets»
 *   simplificar(mallas, tope)      junta las aristas que menos cambian la forma (cuádricas), con un solo presupuesto para todos los grupos
 */
'use strict';
const { sqrt, abs, max, min, hypot, cos, sin, exp } = Math;
const R = Math.PI / 180, resta = (a, b) => a.map((v, i) => v - b[i]);

// ---------- Formas ----------
const caja = (a, b, r) => [[0, 1, 2].map(i => min(a[i], b[i]) - r), [0, 1, 2].map(i => max(a[i], b[i]) + r)];
const elipsoide = (c, r) => ({ bb: [c.map((v, i) => v - r[i]), c.map((v, i) => v + r[i])], d: (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; const a = x / r[0], b = y / r[1], q = z / r[2], k0 = sqrt(a * a + b * b + q * q), k1 = hypot(a / r[0], b / r[1], q / r[2]); return k1 < 1e-9 ? -min(...r) : k0 * (k0 - 1) / k1; } });
const esfera = (c, r) => elipsoide(c, [r, r, r]);
// Cápsula con un radio en cada punta.
const capsula = (a, b, ra, rb = ra) => {
  const ba = b.map((v, i) => v - a[i]), l2 = ba.reduce((s, v) => s + v * v, 0) || 1e-9;
  return { bb: [[0, 1, 2].map(i => min(a[i] - ra, b[i] - rb)), [0, 1, 2].map(i => max(a[i] + ra, b[i] + rb))], d: (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = max(0, min(1, (px * ba[0] + py * ba[1] + pz * ba[2]) / l2)); return hypot(px - ba[0] * t, py - ba[1] * t, pz - ba[2] * t) - ra - (rb - ra) * t; } };
};
// Tubo por varios puntos [x, y, z, radio], ya suavizado.
const tubo = pts => { const c = pts.slice(1).map((p, i) => capsula(pts[i], p, pts[i][3], p[3])); return { bb: c.map(q => q.bb).reduce(une), d: (x, y, z) => { let m = 1e9; for (const q of c) m = min(m, q.d(x, y, z)); return m; } }; };
const curva = (pts, n = 6) => { const P = i => pts[max(0, min(pts.length - 1, i))], o = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n; o.push(P(i).map((_, k) => { const a = P(i - 1)[k], b = P(i)[k], c = P(i + 1)[k], d = P(i + 2)[k]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); })); } o.push(pts[pts.length - 1]); return o; };
const ladrillo = (c, m, r) => ({ bb: [c.map((v, i) => v - m[i]), c.map((v, i) => v + m[i])], d: (x, y, z) => { const a = abs(x - c[0]) - m[0] + r, b = abs(y - c[1]) - m[1] + r, q = abs(z - c[2]) - m[2] + r; return hypot(max(a, 0), max(b, 0), max(q, 0)) + min(max(a, b, q), 0) - r; } });
const toro = (c, R1, r, ap = [1, 1, 1]) => ({ bb: [[c[0] - (R1 + r) * ap[0], c[1] - r * ap[1], c[2] - (R1 + r) * ap[2]], [c[0] + (R1 + r) * ap[0], c[1] + r * ap[1], c[2] + (R1 + r) * ap[2]]], d: (x, y, z) => { x = (x - c[0]) / ap[0]; y = (y - c[1]) / ap[1]; z = (z - c[2]) / ap[2]; return (hypot(hypot(x, z) - R1, y) - r) * min(...ap); } });
// Perfil girado alrededor de y (abrigos, campanas): lista de [radio, altura] de abajo hacia arriba, aplastado en x y z. Con grosor redondo.
const torno = (perfil, c, ax = 1, az = 1, red = .012) => {
  const rm = max(...perfil.map(p => p[0])), y0 = perfil[0][1], y1 = perfil[perfil.length - 1][1], m = min(ax, az), P = [[0, y0], ...perfil, [0, y1]];
  return { bb: [[c[0] - rm * ax - red, y0 + c[1] - red, c[2] - rm * az - red], [c[0] + rm * ax + red, y1 + c[1] + red, c[2] + rm * az + red]], d: (x, y, z) => {
    const q = hypot((x - c[0]) / ax, (z - c[2]) / az), h = y - c[1]; let d = 1e9, dentro = false;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ey = b[1] - a[1], wx = q - a[0], wy = h - a[1], t = max(0, min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-9))); d = min(d, hypot(wx - ex * t, wy - ey * t)); if ((a[1] > h) !== (b[1] > h) && q < (b[0] - a[0]) * (h - a[1]) / (b[1] - a[1]) + a[0]) dentro = !dentro; }
    return (dentro ? -d : d) * m - red; } };
};
// ---------- Cambiar una forma ----------
const mat = (gx, gy, gz) => { const [a, b, c] = [gx * R, gy * R, gz * R], ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), cc = cos(c), sc = sin(c); return [cb * cc, -cb * sc, sb, sa * sb * cc + ca * sc, -sa * sb * sc + ca * cc, -sa * cb, -ca * sb * cc + sa * sc, ca * sb * sc + sa * cc, ca * cb]; };
const gira = (f, c, g) => { const m = mat(...g), e = []; for (let i = 0; i < 8; i++) { const v = [0, 1, 2].map(k => f.bb[i >> k & 1][k] - c[k]); e.push([0, 1, 2].map(k => m[3 * k] * v[0] + m[3 * k + 1] * v[1] + m[3 * k + 2] * v[2] + c[k])); }
  return { bb: [[0, 1, 2].map(k => min(...e.map(q => q[k]))), [0, 1, 2].map(k => max(...e.map(q => q[k])))], d: (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; return f.d(m[0] * x + m[3] * y + m[6] * z + c[0], m[1] * x + m[4] * y + m[7] * z + c[1], m[2] * x + m[5] * y + m[8] * z + c[2]); } }; };
const espejo = f => ({ bb: [[-f.bb[1][0], f.bb[0][1], f.bb[0][2]], [-f.bb[0][0], f.bb[1][1], f.bb[1][2]]], d: (x, y, z) => f.d(-x, y, z) });
const une = (a, b) => [[0, 1, 2].map(i => min(a[0][i], b[0][i])), [0, 1, 2].map(i => max(a[1][i], b[1][i]))];
const smin = (a, b, k) => { if (!(k > 0)) return min(a, b); const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const funde = (k, ...fs) => ({ bb: fs.map(f => f.bb).reduce(une).map((b, i) => b.map(v => v + (i ? k : -k) * .3)), d: (x, y, z) => fs.reduce((a, f, i) => (i ? smin(a, f.d(x, y, z), k) : f.d(x, y, z)), 0) });
const corta = (f, g, k = .006) => ({ bb: f.bb, d: (x, y, z) => smax(f.d(x, y, z), g.d(x, y, z), k) });          // lo de f que está dentro de g
const quita = (f, g, k = .006) => ({ bb: f.bb, d: (x, y, z) => smax(f.d(x, y, z), -g.d(x, y, z), k) });
const infla = (f, r) => ({ bb: [f.bb[0].map(v => v - r), f.bb[1].map(v => v + r)], d: (x, y, z) => f.d(x, y, z) - r });
const libre = (d, bb) => ({ d, bb: bb || [[-9, -9, -9], [9, 9, 9]] });
const en = (f, bb) => ({ d: f.d, bb: [[0, 1, 2].map(i => max(f.bb[0][i], bb[0][i])), [0, 1, 2].map(i => min(f.bb[1][i], bb[1][i]))] });   // la misma forma, pero solo se busca su superficie en esa caja
// Una calcomanía: la piel de `sobre`, levantada `alto`, dentro de la región. Da bordes nítidos sin textura.
const calco = (sobre, region, alto = .004, k = .004) => ({ bb: [[0, 1, 2].map(i => max(sobre.bb[0][i], region.bb[0][i]) - .012), [0, 1, 2].map(i => min(sobre.bb[1][i], region.bb[1][i]) + .012)], d: (x, y, z) => { const s = sobre.d(x, y, z); return smax(smax(s - alto, region.d(x, y, z), k), -s - .012, .002); } });

// ---------- Piezas y grupos ----------
const pieza = (hueso, f, k = 0) => ({ hueso, f, k });
function grupo(g) { const q = Object.assign({ piezas: [], peso: 1, blando: .022 }, g); { const k = max(...q.piezas.map(p => p.k)) * .3 + .005; q.bb = q.piezas.map(p => p.f.bb).reduce(une).map((b, i) => b.map(v => v + (i ? k : -k))); }      // al fundirse, las piezas engordan un poco
  q.d = (x, y, z) => { let d = 1e9; for (const p of q.piezas) d = smin(d, p.f.d(x, y, z), d > 1e8 ? 0 : p.k); return q.recorte ? smax(d, q.recorte.d(x, y, z), q.filo || .004) : d; };
  // De qué huesos cuelga un punto: los de las piezas más cercanas, repartidos con suavidad.
  q.pesos = (x, y, z) => { const w = {}, bl = typeof q.blando === 'function' ? q.blando(x, y, z) : q.blando; let m = 1e9; const ds = q.piezas.map(p => { const d = p.f.d(x, y, z); m = min(m, d); return d; }); q.piezas.forEach((p, i) => { const v = exp(-(ds[i] - m) / bl); if (typeof p.hueso === 'function') { for (const [h, u] of Object.entries(p.hueso(x, y, z))) w[h] = (w[h] || 0) + v * u; } else w[p.hueso] = (w[p.hueso] || 0) + v; }); const l = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), t = l.reduce((s, e) => s + e[1], 0); return l.map(([h, v]) => [h, v / t]).filter(e => e[1] > .02); };
  return q; }
const normal = (f, x, y, z, e = 1e-3) => { const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e), n = [a - b - c + d, -a - b + c + d, -a + b - c + d], l = hypot(...n) || 1; return n.map(v => v / l); };

function mallar(g, paso) {
  const o = g.bb[0].map(v => v - paso * 1.5), n = g.bb[1].map((v, i) => Math.ceil((v - o[i]) / paso) + 3), [nx, ny, nz] = n, N = nx * ny * nz, D = new Float32Array(N).fill(1), id = (i, j, k) => i + nx * (j + ny * k), B = 4;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = g.d(o[0] + (i + 1.5) * paso, o[1] + (j + 1.5) * paso, o[2] + (k + 1.5) * paso); if (abs(c) > paso * B * 1.7) { if (c < 0) for (let c2 = k; c2 < min(k + B, nz); c2++) for (let b = j; b < min(j + B, ny); b++) for (let a = i; a < min(i + B, nx); a++) D[id(a, b, c2)] = -1; continue; }
    for (let c2 = k; c2 < min(k + B, nz); c2++) for (let b = j; b < min(j + B, ny); b++) for (let a = i; a < min(i + B, nx); a++) D[id(a, b, c2)] = g.d(o[0] + a * paso, o[1] + b * paso, o[2] + c2 * paso);
  }
  const V = [], F = [], ix = new Int32Array(N).fill(-1);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0, s = [0, 0, 0], q = 0; const v = [0, 1, 2, 3, 4, 5, 6, 7].map(c => D[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]); for (let c = 0; c < 8; c++) if (v[c] < 0) m |= 1 << c; if (!m || m === 255) continue;
    for (let c = 0; c < 8; c++) for (let e = 0; e < 3; e++) { if (c >> e & 1) continue; const d = c | 1 << e; if (v[c] < 0 === v[d] < 0) continue; const t = v[c] / (v[c] - v[d]); s[0] += (c & 1) + (e === 0 ? t : 0); s[1] += (c >> 1 & 1) + (e === 1 ? t : 0); s[2] += (c >> 2) + (e === 2 ? t : 0); q++; }
    ix[id(i, j, k)] = V.length; V.push([o[0] + (i + s[0] / q) * paso, o[1] + (j + s[1] / q) * paso, o[2] + (k + s[2] / q) * paso]);
  }
  const cara = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) F.push([a, b, c], [a, c, d]); else F.push([a, c, b], [a, d, c]); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const v = D[id(i, j, k)] < 0;
    if (v !== D[id(i + 1, j, k)] < 0) cara(ix[id(i, j - 1, k - 1)], ix[id(i, j, k - 1)], ix[id(i, j, k)], ix[id(i, j - 1, k)], v);
    if (v !== D[id(i, j + 1, k)] < 0) cara(ix[id(i - 1, j, k - 1)], ix[id(i - 1, j, k)], ix[id(i, j, k)], ix[id(i, j, k - 1)], v);
    if (v !== D[id(i, j, k + 1)] < 0) cara(ix[id(i - 1, j - 1, k)], ix[id(i, j - 1, k)], ix[id(i, j, k)], ix[id(i - 1, j, k)], v); }
  return { g, V, F, paso };
}

/* Colores sobre la misma piel: corta la malla por la línea de cada marca ({ d, color }; dentro es d < 0) y anota de qué marca es cada triángulo.
 * Así una máscara o un ruedo tienen el borde limpio y no hace falta otra cáscara encima. */
function partir(q) {
  const g = q.g, V = q.V; let F = q.F, C = new Uint8Array(F.length); (g.marcas || []).forEach((m, mi) => {
    const L = V.map(p => m.d(...p)), h = 1e-3;
    for (let i = 0; i < V.length; i++) { if (abs(L[i]) > .34 * q.paso) continue; const p = V[i], gr = [0, 1, 2].map(k => { const a = p.slice(), b = p.slice(); a[k] += h; b[k] -= h; return (m.d(...a) - m.d(...b)) / (2 * h); }), n = normal(g.d, ...p), t = gr[0] * n[0] + gr[1] * n[1] + gr[2] * n[2], u = gr.map((v, k) => v - n[k] * t), l2 = u[0] * u[0] + u[1] * u[1] + u[2] * u[2]; if (l2 < .05 || abs(L[i]) / sqrt(l2) > .4 * q.paso) continue; V[i] = p.map((v, k) => v - u[k] * L[i] / l2); L[i] = 0; }
    const corte = new Map(), N = V.length, en = (a, b) => { const k = min(a, b) * N + max(a, b); if (corte.has(k)) return corte.get(k); let u = L[a] / (L[a] - L[b]), A = V[a], B = V[b], p; for (let i = 0, lo = 0, hi = 1; i < 6; i++) { p = A.map((v, j) => v + (B[j] - v) * u); const d = m.d(...p); if (d < 0 === L[a] < 0) lo = u; else hi = u; if (abs(d) < 1e-5) break; u = (lo + hi) / 2; } const id = V.length; V.push(p); corte.set(k, id); return id; };
    const F2 = [], C2 = []; F.forEach((t, i) => { const s = t.map(v => (L[v] < 0 ? -1 : L[v] > 0 ? 1 : 0)); if (!(s.includes(1) && s.includes(-1))) { F2.push(t); C2.push(s.includes(-1) || (!s.includes(1) && m.d(...[0, 1, 2].map(k => (V[t[0]][k] + V[t[1]][k] + V[t[2]][k]) / 3)) < 0) ? mi + 1 : C[i]); return; }
      const de = [], fu = []; for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3]; if (s[j] <= 0) de.push(a); if (s[j] >= 0) fu.push(a); if (s[j] * s[(j + 1) % 3] < 0) { const c = en(a, b); de.push(c); fu.push(c); } } for (const [P, c] of [[de, mi + 1], [fu, C[i]]]) for (let j = 1; j < P.length - 1; j++) { F2.push([P[0], P[j], P[j + 1]]); C2.push(c); } });
    F = F2; C = C2;
  }); q.F = F; q.C = C; return q;
}

// ---------- Simplificar ----------
function simplificar(mallas, tope) {
  const V = [], G = [], T = [], K = []; for (const m of mallas) { const b = V.length; for (let i = 0; i < m.F.length; i++) K.push(m.C ? m.C[i] : 0); for (const v of m.V) { V.push(v.slice()); G.push(m); } for (const f of m.F) T.push(f.map(i => i + b)); }
  const n = V.length, Q = Array.from({ length: n }, () => new Float64Array(10)), de = Array.from({ length: n }, () => new Set()), viva = new Uint8Array(T.length).fill(1), ver = new Int32Array(n), existe = new Uint8Array(n).fill(1);
  const nor = t => { const [a, b, c] = t.map(i => V[i]), u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; };
  T.forEach((t, i) => { const q = nor(t), l = hypot(...q); t.forEach(v => de[v].add(i)); if (l < 1e-14) return; const [a, b, c] = q.map(v => v / l), d = -(a * V[t[0]][0] + b * V[t[0]][1] + c * V[t[0]][2]), w = l * (G[t[0]].g.peso || 1) ** 2, k = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d]; t.forEach(v => { for (let j = 0; j < 10; j++) Q[v][j] += k[j] * w; }); });
  // El borde de una malla abierta (las máscaras) se queda en su sitio: pesa un plano parado sobre cada arista suelta.
  const lados = new Map(); T.forEach((t, i) => { for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3], k = min(a, b) * n + max(a, b); lados.set(k, lados.has(k) && K[lados.get(k)] === K[i] ? -1 : i); } });      // y la línea entre dos colores, igual
  for (const [k, i] of lados) { if (i < 0) continue; const b = k % n, a = (k - b) / n, m = nor(T[i]), e = V[b].map((v, j) => v - V[a][j]), p = [e[1] * m[2] - e[2] * m[1], e[2] * m[0] - e[0] * m[2], e[0] * m[1] - e[1] * m[0]], l = hypot(...p); if (l < 1e-16) continue; const [x, y, z] = p.map(v => v / l), d = -(x * V[a][0] + y * V[a][1] + z * V[a][2]), w = hypot(...e) ** 2 * (G[a].g.linea || 4); [x * x, x * y, x * z, x * d, y * y, y * z, y * d, z * z, z * d, d * d].forEach((v, j) => { Q[a][j] += v * w; Q[b][j] += v * w; }); }
  const err = (q, x, y, z) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
  const H = [], sube = i => { const e = H[i]; while (i) { const p = i - 1 >> 1; if (H[p].c <= e.c) break; H[i] = H[p]; i = p; } H[i] = e; }, baja = i => { const e = H[i], l = H.length; for (;;) { let k = 2 * i + 1; if (k >= l) break; if (k + 1 < l && H[k + 1].c < H[k].c) k++; if (H[k].c >= e.c) break; H[i] = H[k]; i = k; } H[i] = e; };
  const mete = (a, b) => { const q = Q[a].map((v, i) => v + Q[b][i]), A = V[a], B = V[b], M = A.map((v, i) => (v + B[i]) / 2); let p = M, c = err(q, ...M);
    const d = q[0] * (q[4] * q[7] - q[5] * q[5]) - q[1] * (q[1] * q[7] - q[5] * q[2]) + q[2] * (q[1] * q[5] - q[4] * q[2]);
    if (abs(d) > 1e-18) { const x = -(q[3] * (q[4] * q[7] - q[5] * q[5]) - q[1] * (q[6] * q[7] - q[5] * q[8]) + q[2] * (q[6] * q[5] - q[4] * q[8])) / d, y = -(q[0] * (q[6] * q[7] - q[8] * q[5]) - q[3] * (q[1] * q[7] - q[5] * q[2]) + q[2] * (q[1] * q[8] - q[6] * q[2])) / d, z = -(q[0] * (q[4] * q[8] - q[5] * q[6]) - q[1] * (q[1] * q[8] - q[6] * q[2]) + q[3] * (q[1] * q[5] - q[4] * q[2])) / d, L = hypot(...A.map((v, i) => v - B[i])); if (hypot(x - M[0], y - M[1], z - M[2]) < L * 1.2) { const e = err(q, x, y, z); if (e < c) { p = [x, y, z]; c = e; } } }
    for (const e of [A, B]) { const w = err(q, ...e); if (w < c) { c = w; p = e.slice(); } }
    const l = hypot(...A.map((v, i) => v - B[i])); H.push({ a, b, p, c: max(c, 0) + l * l * l * 1e-7 * (G[a].g.peso || 1) ** 2, va: ver[a], vb: ver[b] }); sube(H.length - 1); };
  const vis = new Set(); T.forEach(t => { for (let i = 0; i < 3; i++) { const a = min(t[i], t[(i + 1) % 3]), b = max(t[i], t[(i + 1) % 3]), k = a * n + b; if (!vis.has(k)) { vis.add(k); mete(a, b); } } });
  let q = T.length; const cuantas = new Map(); T.forEach(t => cuantas.set(G[t[0]], (cuantas.get(G[t[0]]) || 0) + 1));      // ninguna pieza desaparece por chica
  while (q > tope && H.length) {
    const e = H[0], u = H.pop(); if (H.length) { H[0] = u; baja(0); } const { a, b, p } = e; if (!existe[a] || !existe[b] || ver[a] !== e.va || ver[b] !== e.vb) continue;
    // Ni dar vuelta una cara ni pellizcar la malla.
    const ca = [...de[a]].filter(i => viva[i]), cb = [...de[b]].filter(i => viva[i]), junto = ca.filter(i => T[i].includes(b)); const veA = new Set(ca.flatMap(i => T[i])), comun = new Set(cb.flatMap(i => T[i]).filter(v => veA.has(v) && v !== a && v !== b)); if (comun.size > 2) continue;
    if (cuantas.get(G[a]) - junto.length < 14) continue; let mal = false; for (const i of [...ca, ...cb]) { const t = T[i]; if (t.includes(a) && t.includes(b)) continue; const n0 = nor(t), k = t.findIndex(v => v === a || v === b), s = V[t[k]]; V[t[k]] = p; const n1 = nor(t); V[t[k]] = s; const l0 = hypot(...n0), l1 = hypot(...n1); if (l1 < 1e-12 || (n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2]) < .25 * l0 * l1) { mal = true; break; } } if (mal) continue;
    cuantas.set(G[a], cuantas.get(G[a]) - junto.length); V[a] = p; existe[b] = 0; ver[a]++; for (let j = 0; j < 10; j++) Q[a][j] += Q[b][j]; for (const i of junto) { viva[i] = 0; q--; } for (const i of cb) if (viva[i]) { T[i] = T[i].map(v => (v === b ? a : v)); de[a].add(i); } de[a] = new Set([...de[a]].filter(i => viva[i]));
    const vec = new Set(); for (const i of de[a]) for (const v of T[i]) if (v !== a) vec.add(v); for (const v of vec) mete(a, v);
  }
  const nuevo = new Int32Array(n).fill(-1), W = [], F = [], C = []; T.forEach((t, i) => { if (!viva[i]) return; C.push(K[i]); F.push(t.map(v => { if (nuevo[v] < 0) { nuevo[v] = W.length; W.push({ p: V[v], g: G[v].g, paso: G[v].paso }); } return nuevo[v]; })); });
  // De vuelta a la superficie exacta, y la normal que da la fórmula: por eso con pocos triángulos se sigue viendo redondo.
  const q0 = W.map(w => w.p), nn = t => { const [a, b, c] = t.map(i => W[i].p), u = resta(b, a), v = resta(c, a); return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; }, n0 = F.map(nn);
  for (const w of W) for (let i = 0; i < 2; i++) { const d = w.g.d(...w.p); if (abs(d) > w.paso * 1.5) break; const m = normal(w.g.d, ...w.p); w.p = w.p.map((v, k) => v - m[k] * d); }
  for (let v = 0; v < 3; v++) F.forEach((t, i) => { const a = n0[i], b = nn(t); if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < .3 * hypot(...a) * hypot(...b)) t.forEach(k => { W[k].p = q0[k]; }); });      // si al volver dio vuelta una cara, se queda donde estaba
  for (const w of W) w.n = normal(w.g.d, ...w.p, 2e-3);
  return { W, F, C };
}
// Sombra de los rincones: cuánto le falta a la distancia para crecer al alejarse de la piel.
const rincon = (d, p, n) => { let o = 0, s = 1; for (let i = 1; i <= 5; i++) { const h = .012 * i * i * .55 + .006; o += (h - d(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h)) * s; s *= .78; } return max(0, min(1, 1 - 2.6 * o)); };

module.exports = { elipsoide, esfera, capsula, tubo, curva, ladrillo, toro, torno, gira, espejo, une, smin, smax, funde, corta, quita, infla, libre, en, calco, pieza, grupo, normal, partir, mallar, simplificar, rincon };
