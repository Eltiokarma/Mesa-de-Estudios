/*
 * Escenas 3D de «Traslados y puntos cardinales» (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa
 * «La ruta en la maqueta» en lo que dibuja la pieza «rm-rutas-3d» y en lo que miden su lectura y sus retos (regla 1).
 *
 *   escena({ caso, e, n, k, vista, t }) → { datos, camino, neto: [este, norte, arriba], d2, d, hora, sombra, quieto }
 *     caso  'ciudad'  un mototaxi: e cuadras al este, n al norte y k al oeste
 *           'barco'   una lancha: e km al este, n al sur y k al oeste
 *           'dron'    un dron: e cuadras al este, n al norte y k hacia arriba
 *           'sombra'  un poste de 1,2 m al sol, de 8:00 a 16:00, en un equinoccio y a la latitud de Juliaca (15,5° sur)
 *     vista 'maqueta' | 'mapa' (desde arriba) | 'viaje' (detrás del que avanza)
 *     t     0 a 1: qué parte de la ruta (o del día) pasó; la ruta se completa en t = 0,85 y descansa hasta 1
 *
 * Coordenadas: x = este, y = arriba, z = −norte. Una cuadra (o un km) = 1 unidad. En el poste, 1 unidad = 1 m.
 * El Sol en un equinoccio tiene declinación 0: con ángulo horario H (15° por hora desde el mediodía) y latitud sur L,
 * apunta a (−sen H, cos H · cos L, norte = cos H · sen L). La punta de la sombra recorre una recta de oeste a este.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Rutas3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['ciudad', 'barco', 'dron', 'sombra'], LAT = 15.5, POSTE = 1.2, FIN = 0.85;
  const rad = g => g * Math.PI / 180;
  // Rumbo → vector [este, norte, arriba]; GIRO: giro de la cámara para mirar hacia ese rumbo.
  const VEC = { E: [1, 0, 0], O: [-1, 0, 0], N: [0, 1, 0], S: [0, -1, 0], arriba: [0, 0, 1] };
  const GIRO = { N: 0, E: 90, O: -90, S: 180 };
  const RUMBOS = { ciudad: ['E', 'N', 'O'], barco: ['E', 'S', 'O'], dron: ['E', 'N', 'arriba'] };
  const aXYZ = p => [p[0], p[2], 0 - p[1]];
  const sumar = (p, v, l) => p.map((x, i) => x + v[i] * l);
  const N = x => String(Math.round(x * 100) / 100).replace('.', ',');
  const raizTxt = q => { const r = Math.round(Math.sqrt(q)); return r * r === q ? String(r) : `√${q}`; };

  function solar(hora) {
    const H = rad((hora - 12) * 15), sol = [-Math.sin(H), Math.cos(H) * Math.sin(rad(LAT)), Math.cos(H) * Math.cos(rad(LAT))];
    const punta = [-sol[0] / sol[2] * POSTE, -sol[1] / sol[2] * POSTE];
    return { sol, punta, largo: Math.hypot(punta[0], punta[1]) };
  }
  function vistaDe(caso, vista, rumbo) {
    if (vista === 'mapa') return { giro: 0, inclinacion: 85 };
    if (vista === 'viaje') return caso === 'sombra' ? { giro: 0, inclinacion: 14 } : { giro: GIRO[rumbo], inclinacion: caso === 'dron' ? 24 : 34 };
    return { ciudad: { giro: -28, inclinacion: 46 }, barco: { giro: 128, inclinacion: 38 }, dron: { giro: -32, inclinacion: 22 }, sombra: { giro: -30, inclinacion: 28 } }[caso];
  }
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'ciudad', vista = val.vista || 'maqueta', t = Math.max(0, Math.min(1, val.t || 0));
    if (caso === 'sombra') {
      const hora = 8 + 8 * t, s = solar(hora);
      // Rumbo de la sombra: «sur» solo al mediodía; si se aparta más de 67,5° del sur (el medio entre sureste y este), ya es este u oeste.
      const lado = s.punta[0] < 0 ? 'oeste' : 'este', echada = Math.abs(s.punta[0]) > Math.abs(s.punta[1]) * Math.tan(rad(67.5));
      const hacia = Math.abs(s.punta[0]) < 0.02 ? 'sur' : echada ? lado : `sur${lado}`;
      const datos = { caso, vista: vistaDe(caso, vista), distancia: vista === 'mapa' ? 7.6 : 8.2, escala: 0.8, centro: vista === 'mapa' ? [0, 0, 0] : [0, 0.75, 0],
        clave: `${caso}|${vista}`, legs: [], sol: aXYZ(s.sol.map(x => x * 2.3)), punta: aXYZ([s.punta[0], s.punta[1], 0]),
        rastro: [aXYZ([...solar(8).punta, 0]), aXYZ([...s.punta, 0])], poste: POSTE,
        alt: `Un poste de 1,2 m al sol a las ${Math.floor(Math.round(hora * 60) / 60)}:${String(Math.round(hora * 60) % 60).padStart(2, '0')}: su sombra mide ${N(s.largo)} m y apunta al ${hacia}.` };
      return { caso, datos, camino: 0, neto: [0, 0, 0], d2: 0, d: 0, hora, sombra: { largo: s.largo, punta: s.punta, hacia }, quieto: false };
    }
    const R = RUMBOS[caso], L = [val.e, val.n, val.k].map(Number), camino = L[0] + L[1] + L[2];
    let p = [0, 0, 0];
    const legs = R.map((r, i) => { const a = sumar(p, VEC[r], L[i]), l = { rumbo: r, largo: L[i], de: p, a }; p = a; return l; });
    const neto = p, d2 = neto[0] ** 2 + neto[1] ** 2 + neto[2] ** 2;
    let falta = camino * Math.min(1, t / FIN), pos = [0, 0, 0], rumbo = R[0];
    const vivos = legs.map(l => {
      const x = Math.min(l.largo, falta); falta -= x;
      const a = sumar(l.de, VEC[l.rumbo], x);
      if (x > 1e-9) { pos = a; if (l.rumbo !== 'arriba') rumbo = l.rumbo; }
      return { de: aXYZ(l.de), a: aXYZ(a), medio: aXYZ(sumar(l.de, VEC[l.rumbo], x / 2)), rumbo: l.rumbo, oculta: x < 1e-9, rotulo: `${l.largo} ${l.rumbo === 'arriba' ? '↑' : l.rumbo}` };
    });
    const quieto = t >= FIN - 1e-9, u = caso === 'barco' ? 'km' : 'cuadras';
    const nombre = { E: 'al este', O: 'al oeste', N: 'al norte', S: 'al sur', arriba: 'hacia arriba' };
    const quien = { ciudad: 'Un mototaxi en una ciudad', barco: 'Una lancha en el mar', dron: 'Un dron sobre las chacras' }[caso];
    const datos = { caso, vista: vistaDe(caso, vista, rumbo), distancia: vista === 'viaje' ? 5 : vista === 'mapa' ? 8.2 : 8.4, escala: vista === 'viaje' ? 0.85 : 0.62,
      centro: vista === 'viaje' ? aXYZ(pos) : caso === 'barco' ? [1, 0, 1.5] : caso === 'dron' ? [1, vista === 'mapa' ? 0 : 0.6, -1.5] : [1, 0, -1.5],
      clave: `${caso}|${vista}|${vista === 'viaje' ? rumbo : ''}`, legs: vivos, movil: { en: aXYZ(pos), rumbo }, recta: aXYZ(pos), rotuloD: quieto ? `d = ${raizTxt(d2)}` : 'd', rectaOculta: Math.hypot(...pos) < 0.05,
      alt: `${quien}: ${legs.map(l => `${l.largo} ${nombre[l.rumbo]}`).join(', ')}. Camino de ${camino} ${u}; termina a ${raizTxt(d2)} en línea recta de la salida.` };
    return { caso, datos, camino, neto, d2, d: Math.sqrt(d2), hora: null, sombra: null, quieto };
  }
  return { CASOS, LAT, POSTE, FIN, solar, escena, raizTxt };
});
