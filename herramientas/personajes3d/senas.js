// Dónde aparece lo nuevo de cada frase, para que el compañero lo mire y lo señale (docs/personajes-guion.md).
//   node herramientas/personajes3d/senas.js <carpeta> [salida.js]
// La carpeta trae guion.js (window.GUION), escena.js ({ W, H, inicial, dibujar, enInstante }) y pasos.js ({ caminos, colores, omite, cuaderno }).
// Compara el dibujo con y sin cada cambio del guion; la seña cae donde cambió. Nadie escribe coordenadas a mano.
'use strict';
const path = require('path'), VISTA = new Set(['cx', 'cy', 'z']);      // mover la cámara no es algo nuevo que señalar

const inicio = (f, k) => { const m = /^(\w+?)(?:\+(\d+))?$/.exec(k), b = m[1] === '0' ? 0 : m[1] === 'fin' ? Math.max(0, f.dur - .3) : (f.cues || {})[m[1]] || 0; return b + (m[2] ? +m[2] / 1000 : 0); };
/** Los momentos de una frase en que cambia algo que se ve: [{ t, antes, despues, cuaderno }] */
function momentos(E, f, S0, op = {}) {
  const l = (f.acc || []).map(([k, a, ms], i) => ({ k, a, i, t: inicio(f, k), ms: ms || 0 })).sort((p, q) => p.t - q.t || p.i - q.i), r = []; let S = S0;
  for (const q of l) {
    const a = {}, vista = {}, otro = {}; for (const [c, v] of Object.entries(q.a)) { if (JSON.stringify(S[c]) === JSON.stringify(v)) continue; (VISTA.has(c) ? vista : c === op.cuaderno ? otro : a)[c] = v; }
    // Lo que solo acompaña (un rótulo con la cuenta) cuenta como novedad si no hay otra.
    if (Object.keys(a).some(c => !(op.omite || []).includes(c))) for (const c of op.omite || []) if (c in a) { vista[c] = a[c]; delete a[c]; }
    // El fin solo ordena; y lo que se apaga no se señala.
    const nace = Object.entries(a).some(([c, v]) => typeof v !== 'number' || typeof S[c] !== 'number' || v > S[c] || c === 'ang'), antes = Object.assign({}, S, vista), despues = Object.assign({}, antes, a);
    if (!q.k.startsWith('fin') && (nace || Object.keys(otro).length)) r.push({ t: q.t, ms: q.ms, antes, despues: nace ? despues : null, cuaderno: Object.keys(otro).length > 0, claves: Object.keys(a) });
    S = Object.assign({}, S, q.a);
  }
  return r;
}
/** Lo que cambió entre dos fotos RGBA: un punto que sí cambió, cerca del centro, y su marco { mx, my, mw, mh }, sin contar motas sueltas. */
function centro(a, b, w, h, corte = 40) {
  let n = 0, sx = 0, sy = 0; const p = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = 4 * (y * w + x), d = Math.abs(a[o] - b[o]) + Math.abs(a[o + 1] - b[o + 1]) + Math.abs(a[o + 2] - b[o + 2]); if (d > corte) { n++; sx += x; sy += y; p.push([x, y]); } }
  if (n < 12) return null; const cx = sx / n, cy = sy / n; let m = null, dm = 1e9; for (const q of p) { const d = Math.hypot(q[0] - cx, q[1] - cy); if (d < dm) { dm = d; m = q; } } const xs = p.map(q => q[0]).sort((q, z) => q - z), ys = p.map(q => q[1]).sort((q, z) => q - z), en = (l, u) => l[Math.floor(u * (l.length - 1))], x0 = en(xs, .015), x1 = en(xs, .985), y0 = en(ys, .015), y1 = en(ys, .985);
  return { x: m[0], y: m[1], n, parte: n / (w * h), marco: [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), x1 - x0 + 1, y1 - y0 + 1] };
}
module.exports = { momentos, centro, inicio };

if (require.main === module) (async () => {
  const fs = require('fs'), { createCanvas, loadImage } = require('@napi-rs/canvas'), [dir, sal] = process.argv.slice(2).map(d => path.resolve(d));
  global.window = global.window || {}; require(path.join(dir, 'guion.js')); const G = window.GUION, E = require(path.join(dir, 'escena.js')), Q = require(path.join(dir, 'pasos.js'));
  const lienzo = createCanvas(E.W, E.H), g = lienzo.getContext('2d'), foto = async S => { const s = E.dibujar(Q.limpia ? Q.limpia(S) : S).replace(/var\((--[\w-]+)\)/g, (_, k) => Q.colores[k] || '#888'); const im = await loadImage(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${E.W}" height="${E.H}" viewBox="0 0 ${E.W} ${E.H}" font-family="Liberation Sans, sans-serif">${s}</svg>`)); g.clearRect(0, 0, E.W, E.H); g.drawImage(im, 0, 0); return g.getImageData(0, 0, E.W, E.H).data; };
  // El marco solo rodea algo compacto (un rótulo, una flecha, una línea de la cuenta); lo que está regado se mira y se señala, sin marco.
  const op_x = m => Q.foco && m.claves.length === 1 && m.claves[0] === 'x';                         // algo que avanza: se sigue con la mirada
  const F = Object.fromEntries(G.frases.map(f => [f.id, f])), r = {}; let n = 0;
  for (const camino of Q.caminos(E, F)) for (const { id, S0 } of camino) {
    if (r[id]) continue; const s = []; for (const m of momentos(E, F[id], S0, Q)) {
      let p = null; if (m.despues && op_x(m)) { const q = Q.foco(m.despues); if (q) p = [+m.t.toFixed(2), ...q.map(Math.round), 'mira']; } else if (m.despues) { const c = centro(await foto(m.antes), await foto(m.despues), E.W, E.H); if (c) { const [, , mw, mh] = c.marco, lleno = c.n / (mw * mh); p = [+m.t.toFixed(2), c.x, c.y, c.parte > .3 ? 'mira' : 0, ...((mh <= 40 && lleno > .14) || (lleno > .45 && mw * mh < 13000) ? c.marco : [])]; } }
      if (!p && m.cuaderno) p = [+m.t.toFixed(2), 0, 0, 'cuaderno']; const u = s[s.length - 1]; if (p && u && p[0] - u[0] < .7) { if (p[3] === 'mira' || p[3] === 'cuaderno') continue; s.pop(); } if (p) s.push(p);
    } if (s.length) { r[id] = s; n += s.length; }
  }
  const t = `window.SENAS=${JSON.stringify(r)};`; if (sal) fs.writeFileSync(sal, t); else console.log(t); console.error(`${Object.keys(r).length} frases, ${n} señas`);
})();
