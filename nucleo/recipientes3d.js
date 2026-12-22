/*
 * Motor de la mesa «El recipiente que dibuja su gráfica» (Mesa 7, 22 dic 2026; algebra.funciones). Sin DOM.
 * Cada recipiente es una función: entra el volumen de agua V (litros) y sale la altura del nivel h (cm).
 * De la forma sale el área de cada corte horizontal (cm²); su suma da el volumen hasta una altura, exacto, y h(V) es su
 * inversa. Como el área nunca es 0 por encima del fondo, el volumen siempre crece y a cada V le toca una sola altura.
 *   cilindro  área 200                                   V = 200h                     3 L, 15 cm   → h = 5V (V en litros)
 *   cono      área 500(h/24)²                            V = 500h³/(3·24²)            4 L, 24 cm   → h = 24·∛(V/4)
 *   florero   área 100 + 1,5h(20 − h)                    V = 100h + 15h² − 0,5h³      4 L, 20 cm
 *   botella   área 200 hasta 12; baja a 50 en 16; 50     por tramos                   3,3 L, 24 cm
 *   piscina   ancho 10; largo 15 + h hasta 10, luego 25  por tramos                   4 L, 18 cm (maqueta)
 */
(function (root, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica(); else root.Recipientes3D = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const R = {
    cilindro: { nombre: 'La jarra', alto: 15, area: () => 200, vol: z => 200 * z },
    cono: { nombre: 'El cono', alto: 24, area: z => 500 * (z / 24) ** 2, vol: z => 500 * z ** 3 / (3 * 576) },
    florero: { nombre: 'El florero', alto: 20, area: z => 100 + 1.5 * z * (20 - z), vol: z => 100 * z + 15 * z * z - 0.5 * z ** 3 },
    botella: { nombre: 'La botella', alto: 24, area: z => (z <= 12 ? 200 : z >= 16 ? 50 : 200 - 37.5 * (z - 12)),
      vol: z => (z <= 12 ? 200 * z : z <= 16 ? 2400 + 200 * (z - 12) - 18.75 * (z - 12) ** 2 : 2900 + 50 * (z - 16)) },
    piscina: { nombre: 'La maqueta de piscina', alto: 18, area: z => 10 * (15 + Math.min(z, 10)), vol: z => (z <= 10 ? 150 * z + 5 * z * z : 2000 + 250 * (z - 10)) },
  };
  const CASOS = Object.keys(R);
  const VMAX = 4.5; // hasta dónde llega el eje V de la pizarra
  const capacidad = caso => R[caso].vol(R[caso].alto) / 1000;
  const cabe = (caso, V) => V >= 0 && V <= capacidad(caso) + 1e-9;
  // h(V): la altura del nivel, en cm; null si V está fuera del dominio (no cabe).
  function altura(caso, V) {
    if (!cabe(caso, V)) return null;
    let a = 0, b = R[caso].alto;
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (R[caso].vol(m) / 1000 < V) a = m; else b = m; }
    return (a + b) / 2;
  }
  const radio = (caso, z) => Math.sqrt(R[caso].area(z) / Math.PI);
  // Perfil [radio, z] hasta una altura (recipientes redondos).
  function perfil(caso, hasta, n = 24) {
    return Array.from({ length: n + 1 }, (_, i) => { const z = hasta * i / n; return [radio(caso, z), z]; });
  }
  // Contorno [x, z] de la piscina hasta una altura; x va de 0 (lado hondo) a 25.
  function contornoPiscina(hasta) {
    const p = [[0, 0], [15, 0]];
    if (hasta > 0) p.push([15 + Math.min(hasta, 10), Math.min(hasta, 10)]);
    if (hasta > 10) p.push([25, hasta]);
    if (hasta > 0) p.push([0, hasta]);
    return p;
  }
  const num = (x, d = 1) => String(Number(x.toFixed(d))).replace('.', ',');
  function escena({ caso, V }) {
    const cap = capacidad(caso), h = altura(caso, V), H = R[caso].alto;
    // Un cuadro de la animación apenas pasado el tope se redondea hacia arriba: no se lee «4 L» y «no cabe» a la vez.
    const v = h === null ? Math.ceil(V * 10 - 1e-6) / 10 : V;
    const alt = `${R[caso].nombre}: con ${num(v, 2)} L de agua, ${h === null ? `no cabe todo, porque solo entran ${num(cap)} L` : `el nivel llega a ${num(h)} cm`}. Dominio: de 0 a ${num(cap)} L. Rango: de 0 a ${num(H)} cm.`;
    // La curva se reparte por altura: así el cuello de la botella y la punta del cono salen con buen detalle.
    const curva = Array.from({ length: 61 }, (_, i) => { const z = H * i / 60; return [R[caso].vol(z) / 1000, z]; });
    return { h, v, cap, alto: H, datos: { caso, V, h, cap, alto: H, sobra: Math.max(0, V - cap), curva, vmax: VMAX, alt,
      rotV: `V = ${num(v, 2)} L`, rotH: h === null ? 'no cabe' : `h = ${num(h)} cm`, rotDom: `Dominio: 0 a ${num(cap)} L`, rotRan: `Rango: 0 a ${num(H)} cm` } };
  }
  return { CASOS, VMAX, R, capacidad, cabe, altura, radio, perfil, contornoPiscina, escena, num };
});
