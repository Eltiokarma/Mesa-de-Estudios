/* Ósmosis: cuánta agua gana o pierde una célula según la sal que tiene afuera. Sin DOM. Modelo ideal, con lo que supone escrito al lado (docs/biologia-osmosis.md).
   La sal se dice en gramos por litro (S). La concentración que cuenta es la de partículas disueltas que no cruzan: osm, en moles de partículas por litro.
     osm(S)            2 iones por NaCl, coeficiente osmótico 0,93
     cebolla(S)        → { V, sep, P, estado }   V: volumen de la célula viva comparado con el que tiene justo cuando toca la pared (1)
                         sep: 0 si toca la pared; P: presión sobre la pared, en MPa; estado: 'apretada' | 'justa' | 'separada'
     globulo(S)        → { V, rompe }            V: comparado con el que tiene en el suero
     cruces(dentro, fuera) → { salen, entran }   cruces dibujados: exagerados a propósito, para poder contarlos
     cruceReal(dentro, fuera) → qué fracción menos regresa de verdad (actividad del agua) */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.MotorOsmosis = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const D = { masaMolar: 58.44, iones: 2, coef: .93,
  osmCebolla: .45,      // jugo de cebolla: 0,41 a 0,46 osm/kg
  noAguaCebolla: .1,    // parte del volumen que no es agua: supuesta
  RT: 2.45,             // litros · MPa por mol, a 20 °C
  E: 6,                 // MPa: cuánto resiste la pared. Puesta para que en agua pura la presión caiga en lo medido en cebolla (0,3 a 1,0 MPa)
  suero: 9, osmGlobulo: .286, noAguaGlobulo: .5, rompe: 1.65 }, AGUA = 55.5, S_MAX = 40;
const osm = S => D.iones * D.coef * S / D.masaMolar, sal = o => o * D.masaMolar / (D.iones * D.coef);
/** La sal de afuera con que la membrana apenas toca la pared. */
const JUSTA = sal(D.osmCebolla);
function cebolla(S) {
  const f = osm(S), b = D.noAguaCebolla, o = D.osmCebolla;
  if (f >= o - 1e-9) { const V = b + (1 - b) * o / f; return { V, sep: 1 - V, P: 0, estado: 1 - V < 1e-6 ? 'justa' : 'separada' }; }
  // Llena: entra agua hasta que la presión de la pared compensa la diferencia de partículas.
  let a = 1, c = 1.6; for (let i = 0; i < 60; i++) { const V = (a + c) / 2; if (D.RT * (o * (1 - b) / (V - b) - f) > D.E * (V - 1)) a = V; else c = V; } const V = (a + c) / 2; return { V, sep: 0, P: D.E * (V - 1), estado: 'apretada' };
}
function globulo(S) { const f = osm(S), b = D.noAguaGlobulo, V = f > 0 ? b + (1 - b) * D.osmGlobulo / f : Infinity; return { V: Math.min(V, D.rompe), rompe: V > D.rompe }; }
const cruces = (dentro, fuera, n = 8) => { const d = Math.min(1, Math.abs(fuera - dentro) / .5), menos = Math.round(n * (1 - .62 * d)); return fuera > dentro ? { salen: n, entran: menos } : { salen: menos, entran: n }; };
/** Cuánto baja la actividad del agua (solución diluida ideal): por cada 100 que salen, cuántas menos regresan. */
const cruceReal = (dentro, fuera) => { const a = o => AGUA / (AGUA + o); return 1 - a(Math.max(dentro, fuera)) / a(Math.min(dentro, fuera)); };
return { D, S_MAX, osm, sal, JUSTA, cebolla, globulo, cruces, cruceReal };
});
