/* Una lección que todavía no tiene grabación: del subtítulo salen los tiempos de cada palabra y la boca, al paso de quien habla con calma (docs/pizarra-viva.md).
   frases([[id, parte, cara, subtítulo], …]) → lo mismo que trae el guion grabado: [{ id, p, cara, sub, dur, palabras, boca }]. Cuando haya voz, esto se cambia por ella y nada más. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.SinVoz = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PASO = .04, LETRA = .052, PALABRA = .15, PAUSA = { ',': .2, ':': .34, ';': .34, '.': .46, '?': .46, '!': .46 };
const DICE = { H: 'hache ', O: 'o ', N: 'ene ', '₂': 'dos ', '₃': 'tres ', 2: 'dos', 3: 'tres' }, FORMA = { a: 2, á: 2, e: 3, é: 3, i: 3, í: 3, y: 3, o: 4, ó: 4, u: 5, ú: 5, m: 1, b: 1, p: 1, v: 1, f: 6, l: 7, r: 7 };
const suena = w => (w === '+' ? 'más' : w === '=' ? 'igual a' : /[₂₃]|^\d$/.test(w) ? [...w].map(c => DICE[c] || '').join('') : w.toLowerCase()).replace(/[^a-záéíóúüñ ]/g, '');
function frase([id, p, cara, sub, mas]) {
  const palabras = [], boca = []; let t = .3; const hasta = (T, c) => { while (boca.length * PASO < T - 1e-6) boca.push(c); }; hasta(t, 0);
  for (const w of sub.split(/\s+/)) { const s = suena(w), d = PALABRA + LETRA * s.length, a = t; [...s].forEach((c, i) => hasta(a + d * (i + 1) / s.length, FORMA[c] === undefined ? 6 : FORMA[c])); palabras.push([w.replace(/[¿?¡!.,:;«»]/g, ''), +a.toFixed(2), +(a + d).toFixed(2)]); t = a + d; const q = PAUSA[w.slice(-1)]; if (q) { t += q; hasta(t, 0); } }
  return Object.assign({ id, p, cara, sub, dur: +(t + .1).toFixed(2), palabras, boca: boca.join('') }, mas);
}
return { frase, frases: l => l.map(frase) };
});
