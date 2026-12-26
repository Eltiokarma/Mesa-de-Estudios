/* Dónde se para cada compañero para que se le vea entero: node herramientas/personajes3d/sitios.js
 * Mide las mallas del salón (qué piso está libre) y las cámaras del aula en un celular de 360 × 780 y en una PC. Escribe
 * app/personajes/sitios.json: { celular: { curso: [x, z] … , mesa }, pc: {…} }, en metros del salón. El personaje no tapa ningún tema ni el proyector. */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), RA = path.join(__dirname, '..', '..', 'app'), DA = path.join(RA, 'sala', 'aula'), R = Math.PI / 180;
const { abrir } = require('../../app/sala/aula-modulo.js'), { DE, ESCALA } = require('../../app/sala/aula-personajes.js');
const lee = f => JSON.parse(fs.readFileSync(path.join(DA, f), 'utf8')), plano = lee('plano.json'), PASO = .08, X0 = -7, Z0 = -30, NX = 176, NZ = 384;
const alSalon = (c, p) => { const s = plano.modulos[c].sitio, a = s[2] * R; return [s[0] + p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -s[1] - p[0] * Math.sin(a) + p[2] * Math.cos(a)]; };
/** Cuadrícula de lo ocupado hasta 1,35 m de alto. La tarima también cuenta: el personaje pisa el piso, no flota en su borde. */
function ocupado() {
  const g = new Uint8Array(NX * NZ), marca = (x, y, z) => { if (y < .03 || y > 1.35) return; const i = Math.floor((x - X0) / PASO), j = Math.floor((z - Z0) / PASO); if (i >= 0 && j >= 0 && i < NX && j < NZ) g[j * NX + i] = 1; };
  const tri = (a, b, c) => { const l = Math.max(Math.hypot(a[0] - b[0], a[2] - b[2]), Math.hypot(a[0] - c[0], a[2] - c[2]), Math.hypot(b[0] - c[0], b[2] - c[2])), n = Math.max(1, Math.ceil(l / (PASO * .7))); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v; marca(a[0] * u + b[0] * v + c[0] * w, a[1] * u + b[1] * v + c[1] * w, a[2] * u + b[2] * v + c[2] * w); } };
  for (const id of Object.keys(plano.modulos)) { const f = lee(id + '.json'), L = f.lejos || f, d = abrir(new Uint8Array(zlib.gunzipSync(fs.readFileSync(path.join(DA, id + (f.lejos ? '-lejos' : '') + '.bin')))), L), q = i => alSalon(id, [d.pos[3 * i], d.pos[3 * i + 1], d.pos[3 * i + 2]]); for (let t = 0; t < d.indice.length; t += 3) tri(q(d.indice[t]), q(d.indice[t + 1]), q(d.indice[t + 2])); }
  for (const [n, o] of [['aula', [0, 0, 0]], ['mesa', [plano.mesa[0], 0, -plano.mesa[1]]]]) { const f = lee(n + '.json'), b = fs.readFileSync(path.join(DA, n + '.bin')), I = f.corto ? 2 : 4, p = i => [0, 1, 2].map(k => b.readUInt16LE((i * 3 + k) * 2) * f.esc + f.min[k] + o[k]); for (const w of f.partes) for (let t = 0; t < w.i; t += 3) { const v = [0, 1, 2].map(k => w.v0 + (I === 2 ? b.readUInt16LE(f.v * 10 + (w.i0 + t + k) * 2) : b.readUInt32LE(f.v * 10 + (w.i0 + t + k) * 4))); tri(p(v[0]), p(v[1]), p(v[2])); } }
  return g;
}
const libre = (g, x, z, r) => { const n = Math.ceil(r / PASO), i0 = Math.floor((x - X0) / PASO), j0 = Math.floor((z - Z0) / PASO); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (Math.hypot(i, j) * PASO <= r && g[(j0 + j) * NX + i0 + i]) return false; return true; };
const recta = (g, a, b, r) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .06); for (let i = 0; i <= n; i++) if (!libre(g, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r)) return false; return true; };
/** Las cámaras de sitio() en app/sala/aula.js: { de, a, campo vertical, ancho / alto }. */
const camara = (vista, celular) => { const c = vista !== 'mesa', asp = celular ? 360 / 780 : 1.6, f = b => (celular ? b : Math.max(40, Math.min(62, b * .78))), l = p => alSalon(vista, p); return c ? (celular ? { de: l([0, 1.75, 5.8]), a: l([0, 1.35, 0]), campo: f(74), asp } : { de: l([0, 1.7, 5.2]), a: l([0, 1.3, 0]), campo: f(74), asp }) : celular ? { de: [.8, 2.1, -.75], a: [-.42, 1.02, -7.2], campo: f(74), asp } : { de: [1.35, 2, -.75], a: [-1, .66, -8], campo: f(64), asp }; };
/** Mitad del ancho del cuadro que le toca a un punto, de −1 a 1, y su distancia. */
const cuadro = (k, x, z) => { const g = Math.atan2(k.a[0] - k.de[0], k.a[2] - k.de[2]), dx = x - k.de[0], dz = z - k.de[2], fo = dx * Math.sin(g) + dz * Math.cos(g), la = -(dx * Math.cos(g) - dz * Math.sin(g)); return { u: la / fo / (Math.tan(k.campo * R / 2) * k.asp), ancho: 1 / fo / (Math.tan(k.campo * R / 2) * k.asp), d: fo }; };
/** ¿Tapa este punto? El cuerpo es un cilindro. */
const tapa = (k, x, z, r, alto, p, rp) => { const dx = p[0] - k.de[0], dz = p[2] - k.de[2], l2 = dx * dx + dz * dz, t = ((x - k.de[0]) * dx + (z - k.de[2]) * dz) / l2; if (t <= .02 || t >= 1.02) return false; const d = Math.hypot(k.de[0] + dx * t - x, k.de[2] + dz * t - z), y = k.de[1] + (p[1] - k.de[1]) * t; return d < r + rp * t && y - rp * t < alto; };
function blancos(vista) { if (vista === 'mesa') { const m = [plano.mesa[0], .82, -plano.mesa[1]]; return [[m, .2], [[m[0], 1.15, m[2]], .22], [[m[0] - .5, .8, m[2]], .1]]; } const f = lee(vista + '.json'), q = plano.proyector; return [...f.temas.map(t => [alSalon(vista, t.centro), .1]), [alSalon(vista, [q[0], q[2], -q[1]]), .17], [alSalon(vista, [q[0], q[2] + .3, -q[1]]), .17]]; }
function medir() {
  const g = ocupado(), out = { celular: {}, pc: {} }, casos = [...Object.keys(plano.modulos), 'mesa'];
  for (const cel of [true, false]) for (const v of casos) {
    const s = v === 'mesa' ? plano.personaje : plano.modulos[v].personaje, casa = [s[0], -s[1]], id = v === 'mesa' ? 'tilo' : DE[v], f = JSON.parse(fs.readFileSync(path.join(RA, 'personajes', id + '.json'), 'utf8')), e = ESCALA[id] || 1, r = Math.max(.27, f.ancho * e / 2), alto = f.alto * e, k = camara(v, cel), bl = blancos(v); let m = null;
    // Si con las medidas holgadas no hay sitio, se prueba más ceñido, nunca tapando un tema.
    for (const [aire, orilla, piso] of [[.3, cel ? .97 : .94, 1.35], [.26, 1.02, 1.2], [.24, 1.06, 1]]) { if (m) break; for (let i = -22; i <= 22; i++) for (let j = -22; j <= 22; j++) { const x = casa[0] + i * .1, z = casa[1] + j * .1; if (!libre(g, x, z, aire)) continue; const c = cuadro(k, x, z); if (c.d < 1.9) continue; const borde = Math.abs(c.u) + r * c.ancho; if (borde > orilla) continue; if (bl.some(([p, q]) => tapa(k, x, z, r, alto, p, q))) continue; if (v !== 'mesa' && Math.abs(x) < piso) continue;
      const lejos = Math.hypot(x - casa[0], z - casa[1]), n = lejos + (recta(g, casa, [x, z], .24) ? 0 : 2.5) + Math.max(0, 2.6 - c.d) * .6 + (v === 'mesa' ? 0 : Math.max(0, .5 - Math.abs(c.u)) * 3); if (!m || n < m.n) m = { n, x, z, c, lejos }; } }
    out[cel ? 'celular' : 'pc'][v] = m ? [+m.x.toFixed(2), +m.z.toFixed(2)] : null; if (require.main === module) console.log(cel ? 'celular' : 'pc     ', v.padEnd(24), casa.join(), '→', m ? `${m.x.toFixed(2)},${m.z.toFixed(2)}  a ${m.lejos.toFixed(2)} m, u ${m.c.u.toFixed(2)}, cámara a ${m.c.d.toFixed(1)} m${m.n > m.lejos + 2.4 ? '  (sin camino recto)' : ''}` : 'no hay');
  }
  return out;
}
module.exports = { medir, ocupado, libre, camara, cuadro, tapa, blancos };
if (require.main === module) fs.writeFileSync(path.join(RA, 'personajes', 'sitios.json'), JSON.stringify(medir()));
