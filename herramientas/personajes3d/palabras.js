// En qué segundo se dice cada palabra, para que la mano escriba al ritmo de la voz (docs/pizarra-viva.md).
//   node herramientas/personajes3d/palabras.js <guion.js> <frases.json> [salida.js] [ids…]
// La grabación ya trae la forma de la boca cada 40 ms y unas pocas marcas con su segundo. Aquí se acomoda lo que se dijo, letra por letra,
// sobre esas formas: una «a» solo cae donde la boca está abierta, y las marcas no se mueven. No escucha ni manda el audio a ningún lado.
'use strict';
const PASO = .04;
const forma = c => /[aá]/.test(c) ? '2' : /[eéií]/.test(c) ? '3' : /[oó]/.test(c) ? '4' : /[uúü]/.test(c) ? '5' : /[pbm]/.test(c) ? '0' : /[fv]/.test(c) ? '1' : '6';
const VOCAL = /[2-5]/, cuesta = (l, b) => l === ' ' ? (b === '0' ? 0 : .9) : l === '.' ? (b === '0' ? 0 : 3) : l === b ? 0 : b === '0' ? (l === '0' ? 0 : 1.6) : l === '6' ? (b === '7' ? 0 : .45) : l === '0' ? .5 : VOCAL.test(l) && VOCAL.test(b) ? .55 : .8;
// Los números que quedaron en cifras se leen: 37 → treinta y siete.
const UNO = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(' '), DIEZ = ',,veinti,treinta,cuarenta,cincuenta,sesenta,setenta,ochenta,noventa'.split(','), CIEN = ',ciento,doscientos,trescientos,cuatrocientos,quinientos,seiscientos,setecientos,ochocientos,novecientos'.split(',');
const cifra = n => n <= 20 ? UNO[n] : n < 30 ? 'veinti' + UNO[n - 20] : n < 100 ? DIEZ[n / 10 | 0] + (n % 10 ? ' y ' + UNO[n % 10] : '') : n === 100 ? 'cien' : n < 1000 ? CIEN[n / 100 | 0] + (n % 100 ? ' ' + cifra(n % 100) : '') : String(n);
const limpia = s => s.replace(/\d+/g, n => cifra(+n)).toLowerCase().normalize('NFC').replace(/[«»“”"¿¡—–-]/g, ' ');

/** voz: lo que se dijo, con marcas [a]. boca, cues: de la grabación. → [[palabra, desde, hasta], …] */
function palabras(voz, boca, cues = {}, dur) {
  const u = [], ps = []; let marca = null; for (const w of limpia(voz).match(/\[\w+\]|[^\s[\]]+/g) || []) {
    const m = /^\[(\w+)\]$/.exec(w); if (m) { marca = m[1]; continue; } const letras = w.replace(/[^a-záéíóúüñ]/g, ''), fin = /[.,;:?!]$/.test(w); if (!letras) continue;
    const i0 = u.length; [...letras].forEach((c, i) => { if (c === 'h' || (c === 'u' && /q/.test(letras[i - 1] || '') )) return; u.push({ f: forma(c), fijo: null }); }); if (marca && cues[marca] !== undefined) u[i0].fijo = Math.round(cues[marca] / PASO); marca = null; ps.push([w.replace(/[.,;:?!()]+$/g, ''), i0, u.length - 1]); u.push({ f: fin ? '.' : ' ', salta: true });
  }
  // Cada letra ocupa uno o más cuadros seguidos; entre palabras puede haber silencio.
  const b = (boca || '').slice(0, dur ? Math.ceil(dur / PASO) : undefined), n = u.length, m = b.length, INF = 1e9, C = new Float64Array((n + 1) * (m + 1)).fill(INF), P = new Int32Array((n + 1) * (m + 1)), W = m + 1; for (let j = 0; j <= Math.min(m, 12); j++) C[j] = j * (b[j - 1] === '0' || !j ? 0 : .8);
  for (let i = 1; i <= n; i++) { const q = u[i - 1], MAX = q.salta ? 90 : 7; for (let j = 0; j <= m; j++) { let mejor = INF, de = 0; if (q.salta) { mejor = C[(i - 1) * W + j] + (q.f === '.' ? 1.4 : 0); de = 0; } let s = 0; for (let k = 1; k <= Math.min(MAX, j); k++) { s += cuesta(q.f, b[j - k]) + (q.salta ? 0 : k > 2 ? .22 * (k - 2) : 0); const t = C[(i - 1) * W + j - k]; if (t >= INF) continue; if (q.fijo !== null && Math.abs(j - k - q.fijo) > 2) continue; if (t + s < mejor) { mejor = t + s; de = k; } } C[i * W + j] = mejor; P[i * W + j] = de; } }
  let j = m, c = INF; for (let k = m; k >= Math.max(0, m - 40); k--) { const v = C[n * W + k] + (m - k) * .05; if (v < c) { c = v; j = k; } } if (c >= INF) return null;
  const ini = [], fin = []; for (let i = n; i > 0; i--) { const k = P[i * W + j]; fin[i - 1] = j; j -= k; ini[i - 1] = j; }
  return ps.map(([w, a, z]) => [w, +(ini[a] * PASO).toFixed(2), +(fin[z] * PASO).toFixed(2)]);
}
module.exports = { palabras };
if (require.main === module) {
  const fs = require('fs'), [, , g, fr, sal, ...ids] = process.argv, w = {}; new Function('window', fs.readFileSync(g, 'utf8'))(w); const F = Object.fromEntries(w.GUION.frases.map(f => [f.id, f])), r = {};
  for (const f of JSON.parse(fs.readFileSync(fr, 'utf8'))) { if (ids.length && !ids.includes(f.id)) continue; const q = F[f.id]; if (!q) continue; const p = palabras(f.partes.map(x => x.voz).join(' '), q.boca, q.cues, q.dur); if (!p) { console.warn('sin acomodar', f.id); continue; } r[f.id] = p; }
  const t = `// En qué segundo se dice cada palabra. Lo arma herramientas/personajes3d/palabras.js.\nwindow.PALABRAS = {\n${Object.entries(r).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n};\n`; if (sal) fs.writeFileSync(sal, t); else console.log(t); console.error(Object.keys(r).length, 'frases');
}
