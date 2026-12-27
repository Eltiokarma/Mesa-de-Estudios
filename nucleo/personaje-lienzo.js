/*
 * Pinta un compañero 3D en un lienzo 2D, sin WebGL: así el mismo personaje del aula acompaña dentro de la lección y también en
 * el modo de pantalla plana (docs/personajes-3d.md). Un cuadro de 144 px con 1 900 triángulos es una cuenta corta, y solo se
 * hace mientras el personaje reacciona.
 *
 *   PersonajeLienzo.pintar(malla, actor, camara, tamaño, op) → { w, h, data }   colores sRGB con transparencia
 *   camara: { ojo: [x, y, z], a: [x, y, z], campo }   op: { luz, bordes (1 o 2 muestras por lado), fondo }
 */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.PersonajeLienzo = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
// Luz de mañana: sol alto y casi blanco por la izquierda, cielo claro arriba y piso de madera que rebota. Colores lineales.
// El sombreador del aula (app/sala/aula-personajes.js) hace esta misma cuenta.
const LUZ = { sol: [-.52, .68, .52], colorSol: [.96, .88, .76], cielo: [.58, .63, .72], piso: [.33, .275, .22], borde: [.42, .46, .52] };
// `bri` hasta 100 es pulido (nariz, pico, vidrio); de 101 a 200, pelusa: la lana y el pelo no brillan, se aclaran en el contorno.
const TIBIA = [.34, .06, -.12];      // la sombra de los rincones es cálida, no gris
const lineal = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; lineal[i] = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }
const srgb = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) { const c = i / 4096; srgb[i] = Math.round(255 * (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055)); }
const uni = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

let buf = {};
const pide = (k, T, n) => (!buf[k] || buf[k].length < n ? (buf[k] = new T(n)) : buf[k]);
/** Vértices movidos por los huesos. giro y lugar llevan al personaje al mundo (el salón). */
function mover(m, a, giro = 0, x0 = 0, z0 = 0, esc = 1) {
  const n = m.n, P = pide('P', Float32Array, n * 3), Q = pide('Q', Float32Array, n * 3), H = a.huesos, B = a.boca, c = Math.cos(giro), s = Math.sin(giro);
  for (let i = 0; i < n; i++) {
    let x = m.pos[3 * i], y = m.pos[3 * i + 1], z = m.pos[3 * i + 2]; const nx = m.nor[3 * i], ny = m.nor[3 * i + 1], nz = m.nor[3 * i + 2], b = m.boca[i]; if (b) { x = B[3 * b - 3]; y = B[3 * b - 2]; z = B[3 * b - 1]; }
    let X = 0, Y = 0, Z = 0, U = 0, V = 0, W = 0; for (let k = 0; k < 4; k++) { const w = m.pes[4 * i + k]; if (!w) break; const h = m.hue[4 * i + k] * 12, f = w / 255; X += f * (H[h] * x + H[h + 1] * y + H[h + 2] * z + H[h + 3]); Y += f * (H[h + 4] * x + H[h + 5] * y + H[h + 6] * z + H[h + 7]); Z += f * (H[h + 8] * x + H[h + 9] * y + H[h + 10] * z + H[h + 11]); U += f * (H[h] * nx + H[h + 1] * ny + H[h + 2] * nz); V += f * (H[h + 4] * nx + H[h + 5] * ny + H[h + 6] * nz); W += f * (H[h + 8] * nx + H[h + 9] * ny + H[h + 10] * nz); }
    P[3 * i] = (X * c + Z * s) * esc + x0; P[3 * i + 1] = Y * esc; P[3 * i + 2] = (-X * s + Z * c) * esc + z0; Q[3 * i] = U * c + W * s; Q[3 * i + 1] = V; Q[3 * i + 2] = -U * s + W * c;
  }
  return { P, Q };
}
function pintar(m, a, cam, lado, op = {}) {
  const w = lado.w || lado, h = lado.h || lado, s = op.bordes || 2, W = w * s, A = h * s, luz = op.luz || LUZ, { P, Q } = mover(m, a, op.giro, op.x, op.z, op.escala), n = m.n;
  const f = uni([cam.a[0] - cam.ojo[0], cam.a[1] - cam.ojo[1], cam.a[2] - cam.ojo[2]]), d = uni([-f[2], 0, f[0]]), u = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], e = A / 2 / Math.tan(cam.campo * Math.PI / 360), S = uni(luz.sol);
  const X = pide('X', Float32Array, n), Y = pide('Y', Float32Array, n), Z = pide('Z', Float32Array, n), C = pide('C', Float32Array, n * 3), zb = pide('zb', Float32Array, W * A), px = pide('px', Uint8Array, W * A * 4); zb.fill(0, 0, W * A); if (op.fondo) { for (let i = 0; i < W * A; i++) { px[4 * i] = op.fondo[0]; px[4 * i + 1] = op.fondo[1]; px[4 * i + 2] = op.fondo[2]; px[4 * i + 3] = 255; } } else px.fill(0, 0, W * A * 4);
  for (let i = 0; i < n; i++) {
    const x = P[3 * i] - cam.ojo[0], y = P[3 * i + 1] - cam.ojo[1], z = P[3 * i + 2] - cam.ojo[2], pz = x * f[0] + y * f[1] + z * f[2]; Z[i] = 1 / pz; X[i] = W / 2 + (x * d[0] + z * d[2]) * e / pz; Y[i] = A / 2 - (x * u[0] + y * u[1] + z * u[2]) * e / pz;
    const l = Math.hypot(Q[3 * i], Q[3 * i + 1], Q[3 * i + 2]) || 1, nx = Q[3 * i] / l, ny = Q[3 * i + 1] / l, nz = Q[3 * i + 2] / l, q = Math.hypot(x, y, z), vx = -x / q, vy = -y / q, vz = -z / q, so = m.col[4 * i + 3] / 255, bb = m.bri[i], br = bb > 100 ? 0 : bb / 100, pe = bb > 100 ? (bb - 100) / 100 : 0, wr = .28 + .2 * pe, ns = nx * S[0] + ny * S[1] + nz * S[2], di = Math.max(0, (ns + wr) / (1 + wr)) * (.35 + .65 * so), ar = .5 + .5 * ny, nv = Math.max(0, nx * vx + ny * vy + nz * vz), bo = (1 - nv) ** 3 * (.3 + .7 * ar) * so;
    let hx = S[0] + vx, hy = S[1] + vy, hz = S[2] + vz; const hl = Math.hypot(hx, hy, hz) || 1, es = br ? br * Math.max(0, (nx * hx + ny * hy + nz * hz) / hl) ** 60 * .9 : 0;
    for (let k = 0; k < 3; k++) { const v = lineal[m.col[4 * i + k]] * ((luz.cielo[k] * ar + luz.piso[k] * (1 - ar)) * (so + TIBIA[k] * so * (1 - so)) + luz.colorSol[k] * di + pe * bo * .55) + luz.borde[k] * bo * .32 * (1 - pe * .7) + es; C[3 * i + k] = srgb[Math.min(4096, v * 4096) | 0]; }
  }
  const T = m.ix, tri = op.triangulos || m.m; let pintados = 0;
  for (let t = 0; t < tri; t += 3) {
    const a = T[t], b = T[t + 1], c = T[t + 2]; if (Z[a] <= 0 || Z[b] <= 0 || Z[c] <= 0) continue; const x0 = X[a], y0 = Y[a], x1 = X[b], y1 = Y[b], x2 = X[c], y2 = Y[c], ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (ar >= 0) continue;   // de espaldas
    const mx = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - .5)), Mx = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - .5)), my = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), My = Math.min(A - 1, Math.floor(Math.max(y0, y1, y2) - .5)), k = 1 / ar; pintados++;
    for (let y = my; y <= My; y++) for (let x = mx; x <= Mx; x++) { const X1 = x + .5, Y1 = y + .5, w1 = ((X1 - x0) * (y2 - y0) - (x2 - x0) * (Y1 - y0)) * k, w2 = ((x1 - x0) * (Y1 - y0) - (X1 - x0) * (y1 - y0)) * k, w0 = 1 - w1 - w2; if (w0 < 0 || w1 < 0 || w2 < 0) continue; const z = w0 * Z[a] + w1 * Z[b] + w2 * Z[c], i = y * W + x; if (z <= zb[i]) continue; zb[i] = z; const o = 4 * i; px[o] = w0 * C[3 * a] + w1 * C[3 * b] + w2 * C[3 * c]; px[o + 1] = w0 * C[3 * a + 1] + w1 * C[3 * b + 1] + w2 * C[3 * c + 1]; px[o + 2] = w0 * C[3 * a + 2] + w1 * C[3 * b + 2] + w2 * C[3 * c + 2]; px[o + 3] = 255; }
  }
  // Sombra de contacto: bajo cada pie, y se separa si se levanta.
  if (op.sombra && a.info) for (const l of ['I', 'D']) { const p = a.info['pie' + l]; if (!p) continue; const c = Math.cos(op.giro || 0), q = Math.sin(op.giro || 0), px0 = (p[0] * c + p[2] * q) + (op.x || 0), pz0 = (-p[0] * q + p[2] * c) + (op.z || 0) + .02, al = Math.max(0, p[1] - a.ficha.suela), R = .115 + al * .6, fu = op.sombra / (1 + al * 14);
    for (let y = A >> 1; y < A; y++) { const vy = (A / 2 - y - .5) / e, ry = f[1] + u[1] * vy; if (ry >= 0) continue; for (let x = 0; x < W; x++) { const i = y * W + x; const vx = (x + .5 - W / 2) / e, rx = f[0] + d[0] * vx + u[0] * vy, rz = f[2] + d[2] * vx + u[2] * vy, t = -cam.ojo[1] / ry; if (t <= 0 || zb[i] > 1 / t) continue; const D = Math.hypot(cam.ojo[0] + rx * t - px0, (cam.ojo[2] + rz * t - pz0) * .8) / R; if (D >= 1) continue; const k = fu * (1 - D * D) ** 2, o = 4 * i; if (op.fondo) { for (let j = 0; j < 3; j++) px[o + j] *= 1 - k; } else px[o + 3] = Math.max(px[o + 3], 255 * k); } } }
  if (s === 1) return { w, h, data: new Uint8ClampedArray(px.buffer.slice(0, w * h * 4)), triangulos: pintados };
  const out = new Uint8ClampedArray(w * h * 4), s2 = s * s; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let r = 0, g = 0, b = 0, al = 0; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const o = 4 * ((y * s + j) * W + x * s + i), v = px[o + 3]; r += px[o] * v; g += px[o + 1] * v; b += px[o + 2] * v; al += v; } const o = 4 * (y * w + x); if (al) { out[o] = r / al; out[o + 1] = g / al; out[o + 2] = b / al; } out[o + 3] = al / s2; }
  return { w, h, data: out, triangulos: pintados };
}
return { LUZ, pintar, mover };
});
