/*
 * Áreas de superficies reales en 3D (Mesa 7, 22 dic 2026). Motor sin DOM de la mesa «Superficies que se cortan»
 * (geometria.areas-poligonales): calcula cada cara, la ubica en su plano y dice cómo se mueve cada pieza cortada.
 * Una cara es una figura plana en coordenadas (u, v) con un marco { o, u, v, n } en el espacio. Los cortes son rígidos:
 *   gira   media vuelta alrededor de un punto medio, dentro del plano
 *   corre  se traslada
 *   voltea da la vuelta como una hoja, alrededor de un eje horizontal, y se traslada
 * Proporciones exactas: en la carpa y el techo la cara, su altura vertical y su avance forman un triángulo 3-4-5.
 * La cometa es un rombo (auditoría del 22 dic 2026): sus varillas son las diagonales d₁ y d₂, a escuadra y cruzadas por
 * el medio de las dos. Llegan en val.d1 y val.d2 (un caso guardado antes trae b y h, y se leen de ahí). Así la mesa
 * repite la regla del rombo (idea 3) y no resuelve la Predice de la idea 4, cuya cometa no se cruza por el medio.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Areas3d = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['carpa', 'techo', 'vela', 'cometa', 'mural'];
  const r2 = x => Math.round(x * 100) / 100;
  const num = x => String(r2(x)).replace('.', ',');
  const suma = (...vs) => vs.reduce((a, b) => a.map((x, i) => x + b[i]));
  const por = (v, k) => v.map(x => x * k);
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const areaDe = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0)) / 2;

  // La cara de cada caso: contorno, piezas del corte, resultado y dónde van la base y la altura (en el plano de la cara).
  // En la cometa, b es la diagonal d₁ (la varilla larga, de punta a cola) y h, la diagonal d₂.
  function figura(caso, b, h) {
    if (caso === 'carpa') return {
      contorno: [[0, 0], [b, 0], [b / 2, h]], base: [[0, 0], [b, 0]], altura: [[b / 2, 0], [b / 2, h]],
      piezas: [{ puntos: [[0, 0], [b, 0], [3 * b / 4, h / 2], [b / 4, h / 2]] },
        { puntos: [[b / 4, h / 2], [b / 2, h / 2], [b / 2, h]], gira: [b / 4, h / 2] },
        { puntos: [[b / 2, h / 2], [3 * b / 4, h / 2], [b / 2, h]], gira: [3 * b / 4, h / 2] }],
      final: [[0, 0], [b, 0], [b, h / 2], [0, h / 2]] };
    if (caso === 'vela') return {
      contorno: [[0, 0], [b, 0], [0, h]], base: [[0, 0], [b, 0]], altura: [[0, 0], [0, h]],
      piezas: [{ puntos: [[0, 0], [b, 0], [b / 2, h / 2], [0, h / 2]] }, { puntos: [[0, h / 2], [b / 2, h / 2], [0, h]], gira: [b / 2, h / 2] }],
      final: [[0, 0], [b, 0], [b, h / 2], [0, h / 2]] };
    if (caso === 'techo') { const B = b + 4; return { B,
      contorno: [[0, 0], [B, 0], [B - 2, h], [2, h]], base: [[2, h], [B - 2, h]], baseMayor: [[0, 0], [B, 0]], altura: [[B / 2, 0], [B / 2, h]],
      piezas: [{ puntos: [[1, 0], [B - 1, 0], [B - 1, h / 2], [B - 2, h], [2, h], [1, h / 2]] },
        { puntos: [[0, 0], [1, 0], [1, h / 2]], gira: [1, h / 2] }, { puntos: [[B - 1, 0], [B, 0], [B - 1, h / 2]], gira: [B - 1, h / 2] }],
      final: [[1, 0], [B - 1, 0], [B - 1, h], [1, h]] }; }
    if (caso === 'cometa') { const c = b / 2, m = h / 2; return { cruce: c,
      contorno: [[0, 0], [m, c], [0, b], [-m, c]], base: [[0, 0], [0, b]], altura: [[-m, c], [m, c]],
      piezas: [{ puntos: [[0, 0], [0, b], [-m, c]] }, { puntos: [[0, c], [m, c], [0, b]], voltea: (b + c) / 2, corre: [-m, 0] },
        { puntos: [[0, 0], [m, c], [0, c]], voltea: c / 2, corre: [-m, 0] }],
      final: [[-m, 0], [0, 0], [0, b], [-m, b]] }; }
    const s = h / 2; return {
      contorno: [[0, 0], [h, s], [h, s + b], [0, b]], base: [[0, 0], [0, b]], altura: [[0, s], [h, s]],
      piezas: [{ puntos: [[0, s], [h, s], [h, s + b], [0, b]] }, { puntos: [[0, 0], [h, s], [0, s]], corre: [0, b] }],
      final: [[0, s], [h, s], [h, s + b], [0, s + b]] };
  }
  // Pose de una pieza en el avance s (0 = en su sitio, 1 = en el rectángulo): giros en radianes y posición. La pieza se
  // separa un poco de la cara mientras viaja, para que se vea pasar por encima.
  function pose(pz, s) {
    const alza = 0.03 + 0.7 * Math.sin(Math.PI * s), d = pz.corre || [0, 0];
    if (pz.gira) { const t = Math.PI * s, [x, y] = pz.gira; return { rx: 0, rz: t, pos: [x - x * Math.cos(t) + y * Math.sin(t), y - x * Math.sin(t) - y * Math.cos(t), alza] }; }
    if (pz.voltea !== undefined) { const t = Math.PI * s, y = pz.voltea; return { rx: t, rz: 0, pos: [d[0] * s, y - y * Math.cos(t), alza - y * Math.sin(t)] }; }
    if (pz.corre) return { rx: 0, rz: 0, pos: [d[0] * s, d[1] * s, alza] };
    return { rx: 0, rz: 0, pos: [0, 0, 0.03] };
  }
  function llevar(p, q) {
    const x = p[0] * Math.cos(q.rz) - p[1] * Math.sin(q.rz), y0 = p[0] * Math.sin(q.rz) + p[1] * Math.cos(q.rz);
    return [x + q.pos[0], y0 * Math.cos(q.rx) + q.pos[1], y0 * Math.sin(q.rx) + q.pos[2]];
  }
  // El corte espera un momento al comienzo y al final; en medio, acelera y frena.
  const avance = c => { const x = Math.max(0, Math.min(1, (c - 0.15) / 0.7)); return x * x * (3 - 2 * x); };
  const marco = (o, u, v) => ({ o, u, v, n: cruz(u, v) });
  function marcoDe(caso, b, h, B) {
    if (caso === 'carpa') return marco([-b / 2, 0, 0.6 * h], [1, 0, 0], [0, 0.8, -0.6]);
    if (caso === 'techo') return marco([-B / 2, 2.4, 0.8 * h], [1, 0, 0], [0, 0.6, -0.8]);
    if (caso === 'vela') return marco([0, 1.2, 0], [0.8, 0, 0.6], [0, 1, 0]);
    if (caso === 'cometa') return marco([0, 2.6, 0], [0.96, 0, -0.28], [0.168, 0.8, 0.576]);
    return marco([-h / 2, 0.6, 0], [1, 0, 0], [0, 1, 0]);
  }
  const enEspacio = (m, p) => suma(m.o, por(m.u, p[0]), por(m.v, p[1]), por(m.n, p[2] || 0));
  // Giro e inclinación (grados) que ponen la normal de la cara mirando a quien la ve.
  const deFrente = n => ({ giro: -Math.atan2(n[0], n[2]) * 180 / Math.PI, inclinacion: Math.atan2(n[1], Math.hypot(n[0], n[2])) * 180 / Math.PI });
  const VISTAS = { carpa: { giro: -38, inclinacion: 12 }, techo: { giro: -35, inclinacion: 14 }, vela: { giro: 0, inclinacion: 10 }, cometa: { giro: -28, inclinacion: 8 }, mural: { giro: -36, inclinacion: 14 } };
  const DICE = {
    carpa: (b, h, S) => `Carpa: una cara triangular de base ${num(b)} m y altura ${num(h)} m, medida sobre la tela. El mástil, vertical, mide ${num(0.8 * h)} m. Área de la cara: ${num(S)} m².`,
    techo: (b, h, S) => `Techo: una cara en trapecio, con bases de ${num(b + 4)} m y ${num(b)} m y altura ${num(h)} m, medida sobre el techo. Del alero a la cumbrera sube ${num(0.6 * h)} m. Área de la cara: ${num(S)} m².`,
    vela: (b, h, S) => `Vela triangular de base ${num(b)} m y altura ${num(h)} m. Área: ${num(S)} m².`,
    cometa: (b, h, S) => `Cometa en rombo: sus varillas, a escuadra y cruzadas por el medio, miden d₁ = ${num(b)} dm y d₂ = ${num(h)} dm. Área: ${num(S)} dm².`,
    mural: (b, h, S) => `Mural en paralelogramo junto a una escalera: el lado vertical mide ${num(b)} m y la distancia entre los lados verticales, ${num(h)} m. Área: ${num(S)} m².`,
  };
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'carpa', rombo = caso === 'cometa', de = (x, y) => (rombo && Number.isFinite(x) ? x : y);
    const b = de(val.d1, val.b), h = de(val.d2, val.h), F = figura(caso, b, h), M = marcoDe(caso, b, h, F.B);
    const s = avance(val.corte || 0), S = areaDe(F.contorno), u = rombo ? 'dm' : 'm', E = p => enEspacio(M, p), frente = val.mira === 'frente';
    const alto = 0.06, seg = (id, l, color, rotulo) => ({ id, de: E([...l[0], alto]), a: E([...l[1], alto]), color, rotulo });
    const medidas = rombo ? [seg('d1', F.base, 'c-o', `d₁ = ${num(b)} ${u}`), seg('d2', F.altura, 'c-i', `d₂ = ${num(h)} ${u}`)]
      : [seg('b', F.base, 'c-o', `b = ${num(b)} ${u}`), seg('h', F.altura, 'c-h', `h = ${num(h)} ${u}`)];
    if (F.B) medidas.push(seg('B', F.baseMayor, 'c-i', `B = ${num(F.B)} m`));
    // La altura vertical, que no es la de la cara: en tinta y punteada. De frente no se dibuja: se proyecta justo sobre
    // la altura de la cara y su rótulo parecería nombrarla (auditoría del 22 dic 2026).
    if (caso === 'carpa' && !frente) medidas.push({ id: 'otra', de: [0, 0, 0], a: [0, 0.8 * h, 0], color: null, punteada: true, rotulo: `mástil ${num(0.8 * h)} m` });
    if (caso === 'techo' && !frente) medidas.push({ id: 'otra', de: [0, 2.4, 0], a: [0, 2.4 + 0.6 * h, 0], color: null, punteada: true, rotulo: `sube ${num(0.6 * h)} m` });
    const pts = F.contorno.concat(F.final).map(p => E(p));
    if (!rombo) pts.push([0, 0, 0]);
    const lim = [0, 1, 2].map(i => [Math.min(...pts.map(p => p[i])), Math.max(...pts.map(p => p[i]))]);
    const ancho = Math.max(...lim.map(l => l[1] - l[0]));
    return { caso, S, unidad: `${u}²`, frente, datos: {
      caso, b, h, B: F.B || null, cruce: F.cruce || null, marco: M, contorno: F.contorno, final: F.final, avance: s,
      piezas: F.piezas.map(p => ({ puntos: p.puntos, pose: pose(p, s) })), medidas,
      vista: frente ? deFrente(M.n) : VISTAS[caso], frente, centro: lim.map(l => (l[0] + l[1]) / 2), escala: 3.7 / Math.max(rombo ? 4.4 : 5, ancho), alt: DICE[caso](b, h, S) } };
  }
  return { CASOS, figura, pose, llevar, avance, areaDe, enEspacio, deFrente, escena, num };
});
