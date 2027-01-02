/* Una lección que todavía no tiene grabación: del subtítulo salen los tiempos de cada palabra y la boca, al paso de quien habla con calma (docs/pizarra-viva.md).
   frases([[id, parte, cara, subtítulo, { pausa }], …], grabado) → lo mismo que trae el guion grabado: [{ id, p, cara, sub, dur, palabras, boca }]. Cuando hay grabación, se le pasa y manda ella. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.SinVoz = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PASO = .04, LETRA = .052, PALABRA = .15, PAUSA = { ',': .2, ':': .34, ';': .34, '.': .46, '?': .46, '!': .46 };
// Cómo suena lo que se escribe con cifras y signos, para que la palabra dure lo que dura al decirla.
const U = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(' '), D = [, , 'veinti', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'], C = [, 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
const numero = n => (n <= 20 ? U[n] : n < 30 ? 'veinti' + U[n - 20] : n < 100 ? D[n / 10 | 0] + (n % 10 ? ' y ' + U[n % 10] : '') : n === 100 ? 'cien' : n < 1000 ? C[n / 100 | 0] + (n % 100 ? ' ' + numero(n % 100) : '') : numero(n / 1000 | 0) + ' mil' + (n % 1000 ? ' ' + numero(n % 1000) : ''));
const SIGNO = { '+': 'más', '−': 'menos', '=': 'igual a', '×': 'por', '÷': 'entre', '<': 'menor que', '>': 'mayor que', '°': 'grados', '%': 'por ciento', '₂': 'dos', '₃': 'tres', H: 'hache', O: 'o', N: 'ene', x: 'equis', P: 'pe', C: 'ce', '√': 'raíz de' }, FORMA = { a: 2, á: 2, e: 3, é: 3, i: 3, í: 3, y: 3, o: 4, ó: 4, u: 5, ú: 5, m: 1, b: 1, p: 1, v: 1, f: 6, l: 7, r: 7 };
const signos = w => w.replace(/(\d),(\d)/g, '$1 coma $2').replace(/\d+/g, n => ` ${numero(+n)} `).replace(/[+−=×÷<>°%₂₃√]|(?<![a-záéíóúñA-Z])[HONxPC](?![a-záéíóúñ])|[HON](?=[₂₃HON])/g, c => ` ${SIGNO[c]} `);
const suena = w => signos(w).toLowerCase().replace(/[^a-záéíóúüñ ]/g, '').replace(/ +/g, ' ').trim();
function frase([id, p, cara, sub, mas]) {   // mas: { pausa } son los segundos callados al final, para que la idea se asiente
  const palabras = [], boca = []; let t = .3; const hasta = (T, c) => { while (boca.length * PASO < T - 1e-6) boca.push(c); }; hasta(t, 0);
  for (const w of sub.split(/\s+/)) { const s = suena(w), d = PALABRA + LETRA * s.length, a = t; [...s].forEach((c, i) => hasta(a + d * (i + 1) / s.length, FORMA[c] === undefined ? 6 : FORMA[c])); palabras.push([w.replace(/[¿?¡!.,:;«»]/g, ''), +a.toFixed(2), +(a + d).toFixed(2)]); t = a + d; const q = PAUSA[w.slice(-1)]; if (q) { t += q; hasta(t, 0); } }
  if (mas && mas.pausa) { t += mas.pausa; hasta(t, 0); }
  return Object.assign({ id, p, cara, sub, dur: +(t + .1).toFixed(2), palabras, boca: boca.join('') }, mas);
}
/** Con la grabación (guion-<lección>.js) el texto sigue siendo el de la lista, y los tiempos, la boca y el silencio del final son los de la voz. */
const frases = (l, grabado) => l.map(q => { const f = frase(q), g = (grabado || []).find(x => x.id === f.id); if (!g || g.sub !== f.sub) return f; const { dur, palabras, boca, aire } = g, o = Object.assign(f, { dur, palabras, boca }); delete o.pausa; return aire === undefined ? o : Object.assign(o, { aire }); });
return { suena, frase, frases };
});
