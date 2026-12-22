/*
 * Lugares 3D de Ordenamiento de información (Mesa 7, 22 dic 2026; docs/3d.md): cuatro personas y cuatro puestos en un
 * lugar real, con pistas que se cumplen o se rompen. Aquí están los puestos, hacia dónde mira cada uno, las pistas y la
 * búsqueda de todos los órdenes que las cumplen; la pieza «rm-orden-3d», la lectura y los retos usan lo mismo. Sin DOM:
 * en el navegador es window.Orden3D y en Node, require('./orden3d.js').
 *
 *   escena({ caso, a, b, c, d }) → { datos, orden, sentados, completo, estados, cumplidas, todas, posibles }
 *     caso  'edificio'  dos pisos: 1 y 3 dan a la calle; 2 y 4, al patio de atrás (1 y 2 en el piso 1; 3 y 4 en el 2)
 *           'butacas'   una fila de cine, del 1 al 4 de izquierda a derecha de quien está sentado mirando la pantalla
 *           'mesa'      una mesa redonda de cuatro sillas, numeradas contra el reloj; todos miran al centro
 *           'calle'     casas 1 y 3 en una acera, 2 y 4 en la otra; la 1 está frente a la 2 y la 3 frente a la 4
 *     a, b, c, d  el puesto (1 a 4) de Ana, Beto, Ciro y Dina. Si dos piden el mismo, se queda el primero de la lista
 *                 y el otro espera de pie.
 *   estados: por cada pista, true (se cumple), false (se rompe) o null (falta ubicar a alguien).
 *
 * Coordenadas: x a la derecha, y hacia arriba, z hacia el que mira. `giro` (grados) dice hacia dónde mira cada persona:
 * 0 mira hacia +z. Su derecha sale de ese giro, no de una tabla: derecha = (−cos giro, sen giro) en (x, z).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Orden3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const GENTE = ['Ana', 'Beto', 'Ciro', 'Dina'], LETRA = { Ana: 'a', Beto: 'b', Ciro: 'c', Dina: 'd' };
  const P = (x, y, z, giro) => ({ en: [x, y, z], giro });
  const LUGARES = {
    edificio: { puestos: [P(0, 0, 0.85, 0), P(0, 0, -0.85, 180), P(0, 1.5, 0.85, 0), P(0, 1.5, -0.85, 180)], espera: P(-1.75, 0, 1.6, 0), paso: [0.62, 0, 0] },
    butacas: { puestos: [-1.5, -0.5, 0.5, 1.5].map(x => P(x, 0.12, 0.35, 180)), espera: P(-1.5, 0, -0.85, 180), paso: [0.7, 0, 0] },
    mesa: { puestos: [P(0, 0.1, 1.3, 180), P(1.3, 0.1, 0, 270), P(0, 0.1, -1.3, 0), P(-1.3, 0.1, 0, 90)], espera: P(-2, 0, -1.9, 0), paso: [0.62, 0, 0] },
    calle: { puestos: [P(-1, 0, 1.05, 180), P(-1, 0, -1.05, 0), P(1, 0, 1.05, 180), P(1, 0, -1.05, 0)], espera: P(-2.2, 0, 1.05, 90), paso: [0, 0, 0.45] },
  };
  const CASOS = Object.keys(LUGARES);
  // Relaciones entre puestos (1 a 4), medidas en el lugar. A la derecha: el vecino que queda del lado de su mano derecha.
  const LADO = { butacas: 1, calle: 2, mesa: 1.3 * Math.SQRT2 };          // distancia entre vecinos
  const pos = (caso, p) => LUGARES[caso].puestos[p - 1];
  const dist = (caso, p, q) => Math.hypot(...[0, 1, 2].map(i => pos(caso, p).en[i] - pos(caso, q).en[i]));
  const junto = (caso, p, q) => p !== q && Math.abs(dist(caso, p, q) - LADO[caso]) < 1e-6;
  function aLaDerecha(caso, p, q) {                                       // ¿q está justo a la derecha de p?
    if (!junto(caso, p, q)) return false;
    const u = pos(caso, p), v = pos(caso, q), a = u.giro * Math.PI / 180;
    return (v.en[0] - u.en[0]) * -Math.cos(a) + (v.en[2] - u.en[2]) * Math.sin(a) > 1e-6;
  }
  function frente(caso, p, q) {                                           // ¿se miran cara a cara?
    const u = pos(caso, p), v = pos(caso, q), a = u.giro * Math.PI / 180;
    const dx = v.en[0] - u.en[0], dz = v.en[2] - u.en[2], L = Math.hypot(dx, dz);
    return L > 0 && Math.abs(dx / L - Math.sin(a)) < 1e-6 && Math.abs(dz / L - Math.cos(a)) < 1e-6 && (u.giro + 180) % 360 === v.giro;
  }
  const piso = p => (pos('edificio', p).en[1] > 1 ? 2 : 1), aLaCalle = p => pos('edificio', p).giro === 0;
  const pista = (t, quien, ok) => ({ t, quien, ok });
  const PISTAS = {
    edificio: [pista('Ana vive más arriba que Beto.', ['Ana', 'Beto'], o => piso(o.Ana) > piso(o.Beto)),
      pista('Ciro vive en el mismo piso que Ana.', ['Ciro', 'Ana'], o => piso(o.Ciro) === piso(o.Ana)),
      pista('La ventana de Beto da a la calle.', ['Beto'], o => aLaCalle(o.Beto))],
    butacas: [pista('Beto está justo a la derecha de Ana.', ['Ana', 'Beto'], o => aLaDerecha('butacas', o.Ana, o.Beto)),
      pista('Dina está en un extremo.', ['Dina'], o => o.Dina === 1 || o.Dina === 4),
      pista('Ciro no está junto a Dina.', ['Ciro', 'Dina'], o => !junto('butacas', o.Ciro, o.Dina))],
    mesa: [pista('Beto está justo a la derecha de Ana.', ['Ana', 'Beto'], o => aLaDerecha('mesa', o.Ana, o.Beto)),
      pista('Ciro no está junto a Beto.', ['Ciro', 'Beto'], o => !junto('mesa', o.Ciro, o.Beto))],
    calle: [pista('Ana vive frente a Beto.', ['Ana', 'Beto'], o => frente('calle', o.Ana, o.Beto)),
      pista('Al salir, Ana tiene a Ciro a su derecha.', ['Ana', 'Ciro'], o => aLaDerecha('calle', o.Ana, o.Ciro)),
      pista('La casa de Dina es impar.', ['Dina'], o => o.Dina % 2 === 1)],
  };
  const permutar = xs => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => permutar(xs.filter((_, j) => j !== i)).map(r => [x, ...r])));
  const TODOS = permutar([1, 2, 3, 4]).map(p => Object.fromEntries(GENTE.map((g, i) => [g, p[i]])));
  const posibles = caso => TODOS.filter(o => PISTAS[caso].every(q => q.ok(o)));
  const NOMBRE = { edificio: 'Un edificio de dos pisos, con dos departamentos a la calle y dos al patio de atrás', butacas: 'Una fila de cuatro butacas frente a la pantalla del cine',
    mesa: 'Una mesa redonda con cuatro sillas; todos miran al centro', calle: 'Una calle con las casas 1 y 3 en una acera y la 2 y la 4 en la otra' };
  const VISTA = { edificio: { giro: 28, inclinacion: 13 }, butacas: { giro: 156, inclinacion: 20 }, mesa: { giro: 18, inclinacion: 36 }, calle: { giro: 24, inclinacion: 34 } };
  const CENTRO = { edificio: [0, 1.9, 0], butacas: [0, 1.15, -0.2], mesa: [0, 0.95, 0], calle: [0, 1, 0] };
  const DISTANCIA = { edificio: 10.5, butacas: 9, mesa: 9.2, calle: 11.8 };

  function escena(val) {
    const caso = LUGARES[val.caso] ? val.caso : 'edificio', L = LUGARES[caso], sentados = {}, ocupado = {};
    for (const g of GENTE) { const p = val[LETRA[g]]; if (p >= 1 && p <= 4 && !ocupado[p]) { ocupado[p] = g; sentados[g] = p; } }
    let k = 0;
    const personas = GENTE.map(g => {
      const p = sentados[g];
      if (p) return { nombre: g, puesto: p, en: L.puestos[p - 1].en, giro: L.puestos[p - 1].giro };
      const n = k++;
      return { nombre: g, puesto: null, en: L.espera.en.map((x, i) => x + L.paso[i] * n), giro: L.espera.giro };
    });
    const estados = PISTAS[caso].map(q => (q.quien.every(g => sentados[g]) ? q.ok(sentados) : null));
    const completo = k === 0, cumplidas = estados.filter(x => x === true).length, todas = completo && cumplidas === estados.length;
    const marca = e => (e === null ? 'falta ubicar a alguien' : e ? 'se cumple' : 'no se cumple');
    return {
      caso, sentados, completo, estados, cumplidas, todas, posibles: posibles(caso), espera: personas.filter(p => !p.puesto).map(p => p.nombre),
      orden: [1, 2, 3, 4].map(p => ocupado[p] || null),
      datos: {
        escena: 'orden3d', caso, vista: VISTA[caso], centro: CENTRO[caso], distancia: DISTANCIA[caso], personas, todas,
        puestos: L.puestos.map((p, i) => ({ n: i + 1, en: p.en, giro: p.giro, quien: ocupado[i + 1] || null })),
        pistas: PISTAS[caso].map((q, i) => ({ t: q.t, ok: estados[i] })),
        alt: `${NOMBRE[caso]}. ${personas.map(p => (p.puesto ? `${p.nombre} en el ${p.puesto}` : `${p.nombre} espera`)).join(', ')}. Pistas: ${PISTAS[caso].map((q, i) => `${q.t.slice(0, -1)} (${marca(estados[i])})`).join('; ')}.`,
      },
    };
  }
  return { escena, CASOS, GENTE, LETRA, LUGARES, PISTAS, posibles, junto, aLaDerecha, frente };
});
