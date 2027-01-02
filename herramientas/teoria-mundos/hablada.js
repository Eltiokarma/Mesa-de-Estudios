/* Una lección que nació con subtítulos y ya tiene su grabación.
     hablada(frases, tiempos) → las mismas frases, con los segundos de cada palabra y la boca que salen de la voz (guion-<lección>-voz.js, de voz-a-guion.py).
   La pausa que pedía el guion pasa a `aire`: lo que calla después de hablar. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.hablada = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
return (frases, tiempos) => Object.fromEntries(Object.entries(frases).map(([id, f]) => { if (!tiempos[id]) throw new Error(`${id}: falta su voz`); const { mudo, pausa, aire, ...r } = f; return [id, Object.assign(r, tiempos[id], pausa ? { aire: +(.45 + .6 * pausa).toFixed(2) } : {})]; }));
});
