/*
 * Impulso y choques en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). El taller de mecánica (app/sala/holo-mecanica.js)
 * arma los carritos de laboratorio sobre su riel, el resorte que los separa y la pelota que rebota.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, me = () => (nodo ? require('../../../app/sala/holo-mecanica.js') : root.Holo.mecanica); if (nodo) module.exports = f(me); else (root.EscenasDe = root.EscenasDe || {})['fisica.impulso-y-choques'] = f(me); })(typeof self !== 'undefined' ? self : this, me => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos || !(q.datos.objetos || q.datos.cortes)) return null;
  // La figura plana reparte los datos en renglones altos; en la mesa cada carrito lleva los suyos encima y todo se ve más grande.
  const junta = (alto, paso, Y, sin) => d => {
    if (d.alto !== alto) return d;
    const r = y => (y >= paso ? 1 : 0), y = (v, t) => { const f = r(v), n = Y[t](v - f * paso); return n === null ? null : n + f * Y.fila; }, l = [];
    const objetos = (d.objetos || []).map(o => (o.tipo === 'resorte' ? { ...o, de: [o.de[0], y(o.de[1], 'resorte')], a: [o.a[0], y(o.a[1], 'resorte')] } : { ...o, y: y(o.y, 'carro') }));
    for (const f of [0, 1]) if (objetos.some(o => o.y !== undefined && o.y > f * Y.fila && o.y <= (f + 1) * Y.fila)) l.push({ de: [Y.x0, y(f * paso + 1, 'riel')], a: [308, y(f * paso + 1, 'riel')] });
    return { ...d, objetos, flechas: (d.flechas || []).map(f => ({ ...f, de: [f.de[0], y(f.de[1], 'flecha')] })), textos: (d.textos || []).filter(t => !sin(t, r(t.y))).map(t => ({ ...t, ...(/^(Antes|Después)$/.test(t.texto) ? { x: 160, ancla: 'middle' } : {}), y: y(t.y, 'texto') })), lineas: l, alto: 2 * Y.fila };
  };
  const cerca = (v, l) => l.reduce((a, b) => (Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a))[1];
  const px = q.idea === 'cantidad-movimiento' ? junta(320, 160, { fila: 104, x0: 150, carro: () => 96, riel: () => 100, resorte: v => v, flecha: v => cerca(v, [[32, 17], [72, 36]]), texto: v => cerca(v, [[18, 13], [42, 33], [86, 54], [151, 92]]) }, (t, f) => /^[AB]$/.test(t.texto) || (!f && /^Derecha/.test(t.texto)))
    : q.idea === 'conservacion' ? junta(380, 180, { fila: 146, x0: 12, carro: () => 100, riel: () => 104, resorte: () => 82, flecha: () => 42, texto: v => cerca(v, [[18, 10], [47, 10], [73, 26], [156, 118], [177, 134]]) }, () => false) : undefined;
  return me()(M, q, { px }).escena();
});
