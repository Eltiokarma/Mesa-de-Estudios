/*
 * Trabajo y energía en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). El taller de mecánica (app/sala/holo-mecanica.js)
 * arma la maleta, el carrito de ladrillos, el edificio con su maceta, los toboganes, las rampas y el motor. Cada barra de energía es
 * un tubo de vidrio que se llena. Las gráficas F–x van en la pizarra del laboratorio, junto a la cosa que se está jalando.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, me = () => (nodo ? require('../../../app/sala/holo-mecanica.js') : root.Holo.mecanica), lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(me, lab); else (root.EscenasDe = root.EscenasDe || {})['fisica.trabajo-y-energia'] = f(me, lab); })(typeof self !== 'undefined' ? self : this, (me, lab) => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  // La gráfica F–x va en la pizarra, y a su lado, lo que se está jalando: la línea es la fuerza de esa cosa a lo largo del camino.
  if (q.datos.x && q.datos.y) {
    const d = q.datos, W = 4.85, corte = (q.estado && q.estado.corte) || 0, O = M.cosas, g = lab()(M, d, W, corte).grafica(d, { x0: -0.95, x1: 4.5, z0: 1.05, z1: 4.9 }), piso = { y: 170, x0: 60, x1: 160 };
    const cosa = q.idea !== 'trabajo-y-angulo' ? { objetos: [{ tipo: 'caja', x: 100, y: 170, w: 44, h: 40 }], flechas: [{ de: [124, 146], ang: 0, largo: 34, color: 'o' }] }
      : [{ objetos: [{ tipo: 'persona', x: 88, y: 170, alto: 118, mira: 1, mano: [116, 90] }, { tipo: 'bolsa', x: 120, y: 94, w: 32, h: 36 }], flechas: [{ de: [138, 108], ang: 90, largo: 34, color: 'o' }] },
        { objetos: [{ tipo: 'maleta', x: 84, y: 170, w: 40, h: 54, asa: 37, largo: 30 }], flechas: [{ de: [127, 98], ang: 37, largo: 46, color: 'o' }, { de: [127, 98], ang: 0, largo: 37, color: 'o', discontinua: true }] },
        { objetos: [{ tipo: 'maleta', x: 104, y: 170, w: 40, h: 54, asa: 37, largo: 30 }], flechas: [{ de: [82, 163], ang: 180, largo: 30, color: 'o' }] }][corte];
    const m = me()(M, { ...q, estado: {}, datos: { alto: 212, piso, ...cosa, textos: [] } }), dx = -3.25 - m.X(110), lleva = l => O.pon('al', [dx, 0, 0.1], l);
    return { ...M.actos([['la pizarra', g.cuerpos], ['el piso', lleva(m.fondo)], ...m.objetos.map(([n, l]) => [n, lleva(l)]), ['las fuerzas', lleva(m.fuerzas)]]), caja: [W, 1.2, 5.6], ancho: W, alto: 5.6, vuelca: 0.1, giro: 0, aire: 6, dura: q.momento === 'mira' ? 1300 : 600, libre: true };
  }
  if (!(q.datos.objetos || q.datos.cortes)) return null;
  // El letrero del tobogán curvo se corre para no tapar al niño que está arriba, y el montacargas sube cemento en costal.
  const px = q.idea === 'conservacion-energia' ? d => ({ ...d, textos: (d.textos || []).map(t => (/^curvo/.test(t.texto) ? { ...t, x: t.x + 24 } : t)) })
    : q.idea === 'potencia-y-eficiencia' ? d => ({ ...d, objetos: d.objetos.map(o => (o.tipo === 'caja' ? { ...o, tipo: 'costal' } : o)) }) : undefined;
  return me()(M, q, { px }).escena();
});
