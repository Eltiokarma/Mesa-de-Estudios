/*
 * Escenas 3D del movimiento rectilíneo uniforme (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa
 * «La gráfica junto a la pista» (fisica.movimiento-rectilineo) en lo que dibuja la pieza «fis-rectilineo-3d» y en lo que
 * miden su lectura y sus retos (regla 1). Sin DOM: window.Rectilineo3D en el navegador, require en Node.
 *
 *   escena({ caso, v, d, t, mira }) → { datos, caso, v, vB, D, t, tClave, xClave, xs, fin, … }
 *     caso  'frente'   dos buses de frente, separados D; el segundo viene a −8 m/s
 *           'alcance'  un bus alcanza a otro que va D metros delante, a 5 m/s
 *           'tren'     un tren de 90 m cruza un túnel de largo D; x es la posición de su frente, y la entrada, x = 0
 *           'nado'     un nadador va hasta la pared de una piscina de largo D y vuelve
 *           'faja'     una persona camina sobre una faja de 1 m/s y otra, al mismo paso, por el piso
 *           'vuelta'   un mototaxi va hasta el mercado, a D metros, y vuelve (el mismo cálculo que 'nado', a escala de calle)
 *           'rio'      un bote va río abajo hasta un muelle a D metros, con la corriente de 2 m/s; un tronco flota a su lado
 *     v, d  'baja' | 'media' | 'alta' (cada caso tiene sus números: VEL y DIST), o un número (m/s y m): así los usa la
 *           mesa 2D «La pista y su gráfica», donde se arrastran;  t en segundos, de 0 a T = 30
 *     mira  'pista' | 'grafica': desde dónde se mira (la gráfica, desde arriba, queda con t a la derecha y x hacia arriba)
 *   tClave: el instante que importa (encuentro, salida de la cola del túnel, vuelta a la partida, fin de la faja).
 *   Cada móvil lleva `tramos`: [[t, x], …], los quiebres de su recta x–t. Entre dos quiebres la velocidad es constante.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Rectilineo3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const T = 30, V_FRENTE = -8, V_DELANTE = 5, L_TREN = 90, V_FAJA = 1, V_RIO = 2;
  const CASOS = ['frente', 'alcance', 'tren', 'nado', 'faja'], CASOS_2D = ['frente', 'alcance', 'tren', 'vuelta', 'rio'], NIVELES = ['baja', 'media', 'alta'];
  const VEL = { frente: [6, 10, 16], alcance: [10, 12, 15], tren: [10, 15, 20], nado: [1, 1.5, 2], faja: [0.5, 1, 1.5], vuelta: [6, 10, 16], rio: [4, 8, 12] };
  const DIST = { frente: [120, 180, 240], alcance: [35, 70, 105], tren: [60, 120, 180], nado: [10, 15, 25], faja: [20, 30, 40], vuelta: [80, 120, 200], rio: [120, 180, 240] };
  const RANGO = { frente: [0, 240], alcance: [0, 240], tren: [-90, 270], nado: [0, 25], faja: [0, 40], vuelta: [0, 240], rio: [0, 240] };
  // Con valores libres (mesa 2D) el alcance y el tren necesitan más pista, para que nadie se salga antes de los 30 s.
  const RANGO_LIBRE = { alcance: [0, 480], tren: [-90, 390] };
  const f = x => { const r = Math.round(x * 100) / 100; return String(Math.abs(r) < 1e-9 ? 0 : r).replace('.', ',').replace('-', '−'); };
  const nivel = (tabla, caso, n) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : tabla[caso][Math.max(0, NIVELES.indexOf(n))]);

  // Posición a los t segundos en una lista de quiebres [[t, x], …] (quieto después del último).
  function posicion(tramos, t) {
    for (let i = 1; i < tramos.length; i++) {
      const [t0, x0] = tramos[i - 1], [t1, x1] = tramos[i];
      if (t <= t1) return t1 > t0 ? x0 + (x1 - x0) * (t - t0) / (t1 - t0) : x1;
    }
    return tramos[tramos.length - 1][1];
  }
  const recorrido = (tramos, t) => {
    let s = 0;
    for (let i = 1; i < tramos.length && t > tramos[i - 1][0]; i++) s += Math.abs(posicion(tramos, Math.min(t, tramos[i][0])) - tramos[i - 1][1]);
    return s;
  };
  // Una recta desde x0 a velocidad v hasta que sale del rango o se acaba el reloj.
  function recta(x0, v, [a, b]) {
    const te = v > 0 ? (b - x0) / v : v < 0 ? (a - x0) / v : T, t = Math.min(T, te);
    return [[0, x0], [t, x0 + v * t]];
  }

  function escena(val) {
    const caso = CASOS.includes(val.caso) || CASOS_2D.includes(val.caso) ? val.caso : 'frente';
    const v = nivel(VEL, caso, val.v), D = nivel(DIST, caso, val.d);
    const R = (typeof val.v === 'number' || typeof val.d === 'number') && RANGO_LIBRE[caso] ? RANGO_LIBRE[caso] : RANGO[caso];
    // El reloj avanza de a 0,1 s, como su control: así la lectura da el número que sale de la cuenta con el t que se lee.
    const t = Math.round(Math.max(0, Math.min(T, Number(val.t) || 0)) * 10) / 10;
    let moviles, tClave, xClave, vB = null, marca, bandas = [], alt;
    if (caso === 'frente' || caso === 'alcance') {
      vB = caso === 'frente' ? V_FRENTE : V_DELANTE;
      // Con valores libres, el de atrás puede no ser más rápido: entonces no hay alcance (tClave infinito).
      tClave = v > vB ? D / (v - vB) : Infinity; xClave = v > vB ? v * tClave : null;
      moviles = [{ id: 'A', tipo: 'bus', carril: 1, tramos: recta(0, v, R), v }, { id: 'B', tipo: 'bus2', carril: caso === 'frente' ? -1 : -1, tramos: recta(D, vB, R), v: vB, punteada: true }];
      marca = caso === 'frente' ? 'encuentro' : 'alcance';
      alt = caso === 'frente' ? `Dos buses de frente, separados ${f(D)} m: uno va a ${f(v)} m/s y el otro a ${f(vB)} m/s.` : `Un bus a ${f(v)} m/s va detrás de otro que va ${f(D)} m delante, a ${f(vB)} m/s.`;
    } else if (caso === 'tren') {
      tClave = (D + L_TREN) / v; xClave = D;
      const frente = recta(0, v, R);
      moviles = [{ id: 'frente', tipo: 'tren', carril: 0, tramos: frente, v }, { id: 'cola', tipo: null, carril: 0, tramos: frente.map(([a, x]) => [a, x - L_TREN]), v, punteada: true }];
      marca = 'sale la cola'; bandas = [{ de: 0, a: D, rotulo: 'túnel' }];
      alt = `Un tren de ${L_TREN} m, a ${f(v)} m/s, cruza un túnel de ${f(D)} m.`;
    } else if (caso === 'nado' || caso === 'vuelta') {
      tClave = 2 * D / v; xClave = 0;
      const ida = D / v, tramos = [[0, 0], [Math.min(T, ida), Math.min(D, v * T)]];
      if (ida < T) tramos.push([Math.min(T, tClave), Math.max(0, D - v * (Math.min(T, tClave) - ida))]);
      moviles = [{ id: 'nadador', tipo: caso === 'nado' ? 'nadador' : 'moto', carril: 0, tramos, v, vuelve: ida }];
      marca = 'volvió';
      alt = caso === 'nado' ? `Un nadador va y vuelve en una piscina de ${f(D)} m, a ${f(v)} m/s.` : `Un mototaxi va a ${f(v)} m/s hasta un mercado a ${f(D)} m y vuelve.`;
    } else if (caso === 'rio') {
      vB = V_RIO; tClave = D / (v + V_RIO); xClave = D;
      const F = [0, D];
      moviles = [{ id: 'bote', tipo: 'bote', carril: 1, tramos: recta(0, v + V_RIO, F), v: v + V_RIO }, { id: 'tronco', tipo: 'tronco', carril: -1, tramos: recta(0, V_RIO, F), v: V_RIO, punteada: true }];
      marca = 'llega al muelle'; alt = `Un bote que avanza ${f(v)} m/s en el agua va río abajo hasta un muelle a ${f(D)} m; la corriente lleva un tronco a ${V_RIO} m/s.`;
    } else {
      vB = v; tClave = D / (v + V_FAJA); xClave = D;
      const F = [0, D];
      moviles = [{ id: 'faja', tipo: 'persona', carril: 1, tramos: recta(0, v + V_FAJA, F), v: v + V_FAJA }, { id: 'piso', tipo: 'persona2', carril: -1, tramos: recta(0, v, F), v, punteada: true }];
      marca = 'fin de la faja'; alt = `Dos personas caminan a ${f(v)} m/s: una sobre una faja que avanza a ${V_FAJA} m/s y la otra por el piso.`;
    }
    for (const m of moviles) {
      const fin = m.tramos[m.tramos.length - 1][0];
      m.x = posicion(m.tramos, t);
      m.vAhora = t >= fin - 1e-9 ? 0 : m.vuelve !== undefined && t >= m.vuelve ? -v : m.v;
    }
    const llego = t >= tClave - 1e-9, d = recorrido(moviles[0].tramos, t);
    const datos = {
      escena: `${caso}-${val.mira === 'grafica' ? 'g' : 'p'}`, caso, T, t, rango: R, largo: D, largoTren: L_TREN,
      vista: val.mira === 'grafica' ? { giro: 90, inclinacion: 78 } : { giro: -18, inclinacion: 38 },
      moviles, bandas, marca: { texto: marca, t: tClave, x: xClave, ver: llego },
      // Desplazamiento y distancia recorrida del nadador: dos franjas junto a la piscina.
      nado: caso === 'nado' || caso === 'vuelta' ? { dx: moviles[0].x, d, ida: Math.min(d, D), vuelta: Math.max(0, d - D) } : null,
      alt: `${alt} A los ${f(t)} s: ${moviles.map(m => `x = ${f(m.x)} m`).join(' y ')}.`,
    };
    return { datos, caso, v, vB, D, t, tClave, xClave, llego, xs: moviles.map(m => m.x), recorrido: d };
  }
  return { escena, posicion, recorrido, CASOS, CASOS_2D, NIVELES, VEL, DIST, RANGO, T, L_TREN, V_FAJA, V_RIO, V_FRENTE, V_DELANTE };
});
