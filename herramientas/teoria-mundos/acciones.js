/* Las palabras con que se escribe una lección de un mundo: poner un valor, escribir, señalar, entrar por la pizarra y volver.
     AccionesMundo(piezas, inicio, mundo) → { pon, ya, escribe, mira, senala, suelta, calla, cero, entra, vuelve, ve, pisa, casa, mudas, LETRAS }
     ve('farol', 'girar', { lado: 'I' })  se acerca flotando a un punto del mundo · pisa('mesa', …)  lo mismo, de pie · casa('fin')  vuelve a su disco, que es donde se queda quieto
       Se mueve por una razón: ir a lo que toca mirar, mostrarlo desde el otro lado, darle sitio al alumno. Antes de una pregunta, siempre en casa.
   Cada una arma acciones de viaje.js; aquí no hay nada de ninguna lección. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.AccionesMundo = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
return function (piezas, inicio, mundo) {
  const LETRAS = Object.keys(inicio).filter(k => /^(r[A-Z0-9]|r\dq|p\d|w\d)/.test(k)), cero = (l, mas) => Object.assign(Object.fromEntries(l.map(k => [k, 0])), mas), calla = (en = 0, mas) => ({ en, dura: .25, pon: cero(LETRAS, mas) });
  const pon = (o, en, dura = .5, mas) => Object.assign({ en, dura, pon: o }, mas), ya = (o, en = 0) => pon(o, en, 0), escribe = (id, en, hasta, mas) => Object.assign({ en, lineal: 1, pon: { ['w_' + id]: 1 }, senala: 'pluma', mira: 'pluma' }, hasta === undefined ? { dura: .6 } : typeof hasta === 'number' ? { dura: hasta } : { hasta }, mas), mira = (q, en = 0, gesto) => Object.assign({ en, mira: q }, gesto ? { gesto } : {}), senala = (q, en) => ({ en, senala: q, mira: q }), suelta = (en = 'fin', gesto) => Object.assign({ en, senala: null, mira: 'alumno' }, gesto ? { gesto } : {});
  /** lado: 'D', 'I', 'arriba' o 'abajo' (si falta, donde haya sitio) · al: qué parte del alto mide · r: cuánto ocupa la cosa · alto: más arriba o más abajo · dura: segundos · camina: va andando si los dos sitios están en el mismo piso. */
  // Van lineales: el arranque y el frenado los pone cada uno en nucleo/paseo.js.
  const sitio = (en, punto, o) => [en, punto, ...['lado', 'al', 'r', 'ry', 'alto', 'hacia', 'talla'].filter(k => o[k] !== undefined).map(k => `${k}=${o[k]}`)].join(':'), va = (tilo, en, o) => Object.assign({ en, tilo, dura: o.dura === undefined ? 1.3 : o.dura }, o.mas ? { mas: o.mas } : {}, o.hasta ? { hasta: o.hasta } : {}, { lineal: 1 }, o.camina ? { modo: 'camina' } : {}), ve = (punto, en = 0, o = {}) => va(sitio('junto', punto, o), en, o), pisa = (punto, en = 0, o = {}) => va(sitio('piso', punto, o), en, o), casa = (en = 'fin', dura = 1.2, mas) => va('disco', en, { dura, mas });
  /** Por la pizarra hacia el mundo, o del mundo a la pizarra. */
  const entra = (camara, marco, en = 0, dura = 1.7) => [{ en, camara, dura }, { en, tilo: 'disco', dura }, { en, mundo, modo: 'marco', marco, dura }], vuelve = (toma, marco, en = 0, dura = 1.6) => [ya(Object.assign(cero(Object.keys(piezas).map(k => 'w_' + k)), toma ? { estampa: { mundo, toma, marco }, w_dib: 1 } : { w_dib: 0 }), en), { en, camara: 'tabla', dura }, { en, tilo: 'tabla', dura }, { en, mundo: 'salon', modo: 'marco', marco, dura }];
  /** Frases sin voz: { id: [segundos, parte, subtítulo] }. */
  const mudas = l => Object.fromEntries(Object.entries(l).map(([id, [dur, p, sub = '']]) => [id, { id, dur, sub, palabras: [], boca: '', mudo: 1, aire: .1, p, cara: 'calma' }]));
  return { pon, ya, escribe, mira, senala, suelta, calla, cero, entra, vuelve, ve, pisa, casa, mudas, LETRAS };
};
});
