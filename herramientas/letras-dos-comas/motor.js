/* A quiénes alcanza una oración con «que», según sus dos comas. Es la regla, sin dibujo ni palabras de Iris.
   Nota: { antes: 'Las cajas', que: 'que tienen vidrio', resto: 'suben al camión', comas: [sí/no, sí/no] }
   Cosas: una lista de sí/no: si cada una cumple lo que dice la parte con «que».
   Norma: Diccionario panhispánico de dudas, «coma» 2, § 2.1.2 (la explicativa va entre comas; la especificativa, sin ellas) y § 3.1 (ninguna coma separa al sujeto de su verbo). */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.MotorComas = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const TIPOS = { '00': 'especificativa', '11': 'explicativa', '10': 'sin-cerrar', '01': 'separa-sujeto' };
const tipo = n => TIPOS[n.comas.map(c => (c ? 1 : 0)).join('')];
const escrita = n => `${n.antes}${n.comas[0] ? ',' : ''} ${n.que}${n.comas[1] ? ',' : ''} ${n.resto}.`;
/** Lo que queda al quitar la parte con «que». */
const sinQue = n => `${n.antes} ${n.resto}.`;
/** → { tipo, bien, van: índices de los que hace lo que dice la oración, todas: ¿habla de todas?, afirma: ¿dice que todas cumplen?, cierta }. Con una coma sola no hay lectura: van es null. */
function lee(n, cosas) {
  const t = tipo(n), bien = t === 'especificativa' || t === 'explicativa', i = cosas.map((_, k) => k); if (!bien) return { tipo: t, bien, van: null, todas: false, afirma: false, cierta: null };
  const todas = t === 'explicativa', van = todas ? i : i.filter(k => cosas[k]); return { tipo: t, bien, van, todas, afirma: todas, cierta: todas ? cosas.every(Boolean) : null };
}
/** La prueba de quitar la parte con «que»: ¿la oración sigue hablando de los mismos? */
const siguenLosMismos = (n, cosas) => { const r = lee(n, cosas); return r.bien ? r.van.length === cosas.length : null; };
return { tipo, escrita, sinQue, lee, siguenLosMismos };
});
