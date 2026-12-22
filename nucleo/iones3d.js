/*
 * Motor de la mesa «Los iones que calzan» (Mesa 7, 22 dic 2026; docs/metodo/mesa-3d.md). Sin DOM.
 * Las cargas, la fórmula y el nombre salen de plantillas/nomenclatura-inorganica/motor.js; aquí se suman las cargas de
 * los iones que puso el alumno y se ubican las piezas: cada carga + es un perno y cada carga −, un hueco, del mismo ancho.
 * El óxido de hierro(III) no está: es la respuesta de una Predice de la unidad (regla 3).
 *   escena({ caso, nc, na, t }) → { suma, neutra, simple, formula, nombre, zc, za, datos }
 * t va de 0 a 1: las dos filas se acercan, se quedan juntas y se separan para repetir. Es un modelo para contar cargas.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(() => (nodo ? require('../plantillas/nomenclatura-inorganica/motor.js') : root.MotorNomenclatura));
  if (nodo) module.exports = api; else root.Iones3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const IONES = { nacl: ['Na^+', 'Cl^-'], caco3: ['Ca^2+', 'CO3^2-'], caoh2: ['Ca^2+', 'OH^-'], al2o3: ['Al^3+', 'O^2-'], h2so4: ['H^+', 'SO4^2-'] };
  const OBJETO = { nacl: 'la sal de un salero', caco3: 'la tiza de una pizarra', caoh2: 'la cal de un balde de albañil', al2o3: 'los granos de una lija', h2so4: 'el ácido de una batería de auto' };
  const CASOS = Object.keys(IONES), MAX = 3;
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { '+': '⁺', '-': '⁻', 2: '²', 3: '³' };
  const sg = k => (k > 0 ? `+${k}` : k < 0 ? `−${-k}` : '0');
  const abajo = s => s.replace(/\d/g, x => SUB[+x]);
  const lindo = s => { const [c, z] = s.split('^'); return abajo(c) + (z ? z.replace(/./g, x => SUP[x] || x) : ''); };
  const base = caso => { const [c, a] = IONES[caso], r = motor().formulaDeIones(c, a); return { r, cation: lindo(c), anion: lindo(a), zc: r.cargaPorCation, za: r.cargaPorAnion, nombre: motor().nombrar(r.formula).tradicional }; };
  const ANCHO = 3.4, ALTO = 0.5, JUNTO = 0.44, LEJOS = 1.15;
  // Cuánto se acercaron las filas (0 separadas, 1 juntas): llegan en el primer 30 %, esperan y se sueltan en el último 8 %.
  const suave = x => { const y = Math.max(0, Math.min(1, x)); return y * y * (3 - 2 * y); };
  const acerca = t => (t > 0.92 ? 1 - suave((t - 0.92) / 0.08) : suave(t / 0.3));
  function escena(v) {
    const caso = IONES[v.caso] ? v.caso : 'caoh2', b = base(caso), nc = v.nc, na = v.na;
    const mas = nc * b.zc, menos = na * b.za, suma = mas + menos, neutra = suma === 0;
    const formula = abajo(b.r.formula), simple = neutra && nc === b.r.nCation;
    const u = Math.min(0.62, ANCHO / (MAX * Math.max(b.zc, -b.za))), x0 = -u * Math.max(mas, -menos) / 2, q = acerca(v.t || 0);
    const fila = (n, z) => Array.from({ length: n }, (_, i) => ({ x: x0 + u * z * (i + 0.5), ancho: u * z, cargas: Array.from({ length: z }, (_, j) => x0 + u * (z * i + j + 0.5)) }));
    const junta = q > 0.98;
    return {
      caso, suma, neutra, simple, formula, nombre: b.nombre, zc: b.zc, za: b.za, cation: b.cation, anion: b.anion, mas, menos,
      datos: {
        escena: `iones-${caso}`, caso, u, alto: ALTO, sep: JUNTO + (LEJOS - JUNTO) * (1 - q), junta,
        cationes: fila(nc, b.zc), aniones: fila(na, -b.za), neutra, aparece: neutra && junta,
        rotulos: { cation: `${nc} ${b.cation}: ${sg(mas)}`, anion: `${na} ${b.anion}: ${sg(menos)}`, arriba: neutra ? `${formula}: ${b.nombre}` : `Suma ${sg(suma)}: no calza` },
        nombres: { cation: `${b.cation}: ${b.zc === 1 ? 'un perno' : `${b.zc} pernos`}, carga ${sg(b.zc)}.`, anion: `${b.anion}: ${b.za === -1 ? 'un hueco' : `${-b.za} huecos`}, carga ${sg(b.za)}.`, objeto: `${formula}, ${b.nombre}: ${OBJETO[caso]}.` },
        alt: `${nc} ${b.cation} ${nc === 1 ? 'suma' : 'suman'} ${sg(mas)} y ${na} ${b.anion} ${na === 1 ? 'suma' : 'suman'} ${sg(menos)}. ${neutra ? `Calzan: es ${formula}, ${b.nombre}, ${OBJETO[caso]}.` : `La suma es ${sg(suma)}: ${suma > 0 ? 'sobran pernos' : 'sobran huecos'}.`}`,
      },
    };
  }
  return { escena, CASOS, IONES, OBJETO, acerca, sg, MAX };
});
