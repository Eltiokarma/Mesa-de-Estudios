/*
 * El banco de electroquímica, en 3D (Mesa 6, 17 dic 2026): las cuentas de la pieza quim-electro-3d, las mesas
 * «Pilas en el banco» y «Cubas en el banco» de quimica.electroquimica. Sin DOM ni three.js (regla 1): la química sale del motor de
 * plantillas/celda-galvanica (pila, celda, semirreaccion, faraday, electrolizar) y aquí solo se arma cada caso: quién es
 * ánodo y cátodo, cuánto gana o pierde cada electrodo y cuánto gas se junta al minuto t. Funciona en el navegador
 * (window.Electro3D, después de window.MotorCelda) y en Node.
 *
 *   CASOS → [{ id, texto, tipo: 'pila' | 'cuba', … }]   siete montajes de examen:
 *     daniell     pila Zn | Zn²⁺ ‖ Cu²⁺ | Cu (la de Daniell)        mg-cu    pila Mg | Mg²⁺ ‖ Cu²⁺ | Cu
 *     zn-ni       pila Zn | Zn²⁺ ‖ Ni²⁺ | Ni                         agua     electrólisis del agua (con Na₂SO₄)
 *     cobreado    una llave de cátodo en CuSO₄, ánodo de cobre       refinacion  ánodo de cobre impuro, cátodo puro
 *     nacl        NaCl fundido: sodio en el cátodo, cloro en el ánodo
 *   escena({ caso, I, min }) → {
 *     caso, texto, tipo, I (A), min, s, Q (C), molE (mol de e⁻), hito (cada 0,05 mol de e⁻ suma uno: la pieza late),
 *     fem (solo pila: E°celda, en V), notacion (pila), global (la reacción de toda la celda),
 *     anodo, catodo: { lado: 'izq' | 'der', especie, nombre, polo: '−' | '+', tipo: 'oxidación' | 'reducción',
 *                      semirreaccion, producto, z (e⁻ por unidad), M, mol, g (con signo: + gana, − se gasta),
 *                      cm3 (volumen del metal que se gana o se gasta, con signo; null si es gas), L (gas, o null) },
 *     electrones: { de: lado del ánodo, a: lado del cátodo }   siempre por el cable, del ánodo al cátodo
 *   }
 * Con min = 0 no pasó carga: todo vale 0. La corriente es la misma en toda la celda (el amperímetro), en la pila la da
 * la reacción y en la cuba la fuente; la masa sigue a la carga en las dos (m = M · I · t / (z · F)).
 *
 * La tercera pila era Zn | Ag (22 dic 2026, revisión de Mesas 1 a 6): su fem, 1,56 V, es la respuesta de la «Predice» de la
 * idea 2, que además reserva la plata (un par de un electrón: su semirreacción se escribe por 2 y el potencial no se
 * multiplica). Ahora es Zn | Ni: 0,51 V = −0,25 − (−0,76), con los E° de la tabla del motor de la celda (Vanýsek, CRC
 * Handbook, redondeados como en las academias: Ni −0,25 V). El níquel es uno de los seis pares del juego de esa idea, así
 * que el alumno ya puede leer esa fem antes de predecir, y ninguna «Predice» de la unidad la pide.
 *
 * Densidades (g/cm³, CRC Handbook, a 20 °C; el sodio, el del sólido): Mg 1,74; Zn 7,14; Ni 8,90; Cu 8,96; Na 0,97. Solo
 * sirven para el grosor de las placas en el dibujo (volumen = masa / densidad).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const MC = nodo ? require('../plantillas/celda-galvanica/motor.js') : root.MotorCelda;
  const api = fabrica(MC);
  if (nodo) module.exports = api;
  else root.Electro3D = api;
})(typeof self !== 'undefined' ? self : this, function (MC) {
  'use strict';
  const F = MC.F, VM = 22.4;
  const DENSIDAD = Object.freeze({ Mg: 1.74, Zn: 7.14, Ni: 8.90, Cu: 8.96, Na: 0.97 });
  const CASOS = Object.freeze([
    { id: 'daniell', texto: 'Pila de Daniell (Zn y Cu)', tipo: 'pila', izq: 'Zn', der: 'Cu' },
    { id: 'mg-cu', texto: 'Pila de Mg y Cu', tipo: 'pila', izq: 'Mg', der: 'Cu' },
    { id: 'zn-ni', texto: 'Pila de Zn y Ni', tipo: 'pila', izq: 'Zn', der: 'Ni' },
    { id: 'agua', texto: 'Electrólisis del agua', tipo: 'cuba', sistema: 'agua-sulfato' },
    { id: 'cobreado', texto: 'Cobreado de una llave', tipo: 'cuba', metal: 'Cu' },
    { id: 'refinacion', texto: 'Refinación del cobre', tipo: 'cuba', metal: 'Cu' },
    { id: 'nacl', texto: 'NaCl fundido', tipo: 'cuba', sistema: 'nacl-fundido' },
  ].map(c => Object.freeze(c)));
  const caso = id => { const c = CASOS.find(x => x.id === id); if (!c) throw new Error(`caso desconocido: ${id}`); return c; };
  const HITO = 0.05;                                   // mol de e⁻ por latido
  const cero = x => (Math.abs(x) < 1e-12 ? 0 : x);

  // Un electrodo metálico que gana (signo +1) o pierde (−1) metal con molE moles de electrones.
  function metal(especie, molE, signo) {
    const p = MC.par(especie), z = p.n / p.bRed, mol = molE / z, g = cero(signo * mol * p.M);
    return { especie, nombre: p.nombre, z, M: p.M, mol, g, cm3: cero(g / DENSIDAD[especie]), L: null, producto: p.red };
  }

  function escena(o) {
    o = o || {};
    const c = caso(o.caso), I = Number(o.I), min = Number(o.min);
    if (!(I > 0)) throw new Error('la corriente debe ser mayor que cero');
    if (!(min >= 0)) throw new Error('el tiempo no puede ser negativo');
    const s = min * 60, Q = I * s, molE = Q / F;
    const r = { caso: c.id, texto: c.texto, tipo: c.tipo, I, min, s, Q, molE, hito: Math.floor(molE / HITO + 1e-9) };
    if (c.tipo === 'pila') {
      const p = MC.pila(c.izq, c.der);
      // Con carga cero el motor de Faraday no corre (pide t > 0): las masas valen 0.
      const fa = molE > 0 ? MC.faraday({ especie: p.anodo, Q }) : null, fc = molE > 0 ? MC.faraday({ especie: p.catodo, Q }) : null;
      const an = metal(p.anodo, molE, -1), ca = metal(p.catodo, molE, +1);
      if (fa && Math.abs(fa.g + an.g) > 1e-9) throw new Error('las masas no cuadran con faraday');
      if (fc && Math.abs(fc.g - ca.g) > 1e-9) throw new Error('las masas no cuadran con faraday');
      Object.assign(an, { lado: p.lados.anodo, polo: p.polos.anodo, tipo: 'oxidación', semirreaccion: p.oxidacion.texto });
      Object.assign(ca, { lado: p.lados.catodo, polo: p.polos.catodo, tipo: 'reducción', semirreaccion: p.reduccion.texto });
      return Object.assign(r, { fem: p.E, notacion: p.notacion, global: p.reaccion.texto, anodo: an, catodo: ca,
        electrones: { de: an.lado, a: ca.lado } });
    }
    if (c.metal) {
      // Cobreado y refinación: ánodo de cobre que se disuelve, cátodo (la llave o la lámina pura) que gana el mismo cobre.
      const an = metal(c.metal, molE, -1), ca = metal(c.metal, molE, +1);
      Object.assign(an, { lado: 'der', polo: '+', tipo: 'oxidación', semirreaccion: MC.semirreaccion(c.metal, 'oxidacion').texto });
      Object.assign(ca, { lado: 'izq', polo: '−', tipo: 'reducción', semirreaccion: MC.semirreaccion(c.metal, 'reduccion').texto });
      return Object.assign(r, { global: 'Cu (ánodo) → Cu (cátodo)', anodo: an, catodo: ca, electrones: { de: 'der', a: 'izq' } });
    }
    // Agua y NaCl fundido: lo da electrolizar (sin carga, sin cantidades: se ponen en 0).
    const e = MC.electrolizar(c.sistema, molE > 0 ? { Q } : undefined);
    const lado = (x, l) => {
      const mol = x.mol || 0, g = x.gas ? null : cero(mol * x.M);
      return { lado: l, especie: x.id, nombre: x.producto, producto: x.producto, polo: x.polo, tipo: x.tipo, semirreaccion: x.semirreaccion,
        z: x.z, M: x.M, mol, g, cm3: g === null ? null : cero(g / DENSIDAD[x.id]), L: x.gas ? mol * VM : null };
    };
    return Object.assign(r, { global: e.global, catodo: lado(e.catodo, 'izq'), anodo: lado(e.anodo, 'der'), electrones: { de: 'der', a: 'izq' },
      razonVolumen: e.razonVolumen });
  }

  return { CASOS, caso, escena, DENSIDAD, HITO, VM };
});
