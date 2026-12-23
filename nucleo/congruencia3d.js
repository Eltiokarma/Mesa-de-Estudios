/*
 * Motor de la mesa 3D de congruencia (Mesa 8, 22 dic 2026): una pieza triangular y el hueco de su gemela reflejada.
 * Sin DOM. Casos (el valor es el del control `tipo` de siempre, para no perder los casos guardados):
 *   '37-53' vidrio de un vitral · '30-60' mayólica · 'techo' cartón de una maqueta (también 37° y 53°) · '45-45' retazo de tela
 *
 * Cada cara es un plano con su marco { o, u, v, n }: u a la derecha y v hacia arriba, vistos desde afuera, y n hacia
 * afuera. En ese plano, el triángulo tiene el ángulo recto en el origen, el cateto menor sobre ±u y el mayor sobre v.
 * El hueco va del lado `s` y la gemela del lado contrario. La pieza suelta es una copia de la gemela, con su centroide
 * sobre el del hueco: primero se voltea alrededor de un eje paralelo a su cateto mayor (sale del plano) y después gira
 * dentro del plano. Los largos de la escena van en unidades de dibujo; las medidas, en cm: lado = razón × k.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Congruencia3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const RAD = Math.PI / 180, T = 0.1, AIRE = 0.35;         // grosor de las piezas y cuánto se sostiene la suelta sobre las demás
  // razon: cateto menor, cateto mayor e hipotenusa con k = 1 cm; M: el cateto mayor en el dibujo.
  const TIPOS = {
    '37-53': { escena: 'vidrio', razon: [3, 4, 5], angulos: [53, 37], M: 2.9, s: 1 },
    '30-60': { escena: 'mayolica', razon: [1, Math.sqrt(3), 2], angulos: [60, 30], M: 2.9, s: 1 },
    techo: { escena: 'techo', razon: [3, 4, 5], angulos: [53, 37], M: 2.7, s: -1 },
    '45-45': { escena: 'tela', razon: [1, 1, Math.SQRT2], angulos: [45, 45], M: 2.3, s: 1, calla: [2] },
  };
  const tipoDe = t => TIPOS[t] || TIPOS['37-53'];
  const lados = (tipo, k) => tipoDe(tipo).razon.map(r => r * k);
  // Lados cuya medida no se escribe (ni en el rótulo ni en la lectura): el borde largo de la tela. Con él a la vista,
  // largo ÷ corto da 1,41, la regla k√2 que pide la Predice de la idea 6 (Regla 3: no se adelanta la respuesta).
  const callados = tipo => (tipoDe(tipo).calla || []).slice();
  const catetos = tipo => { const t = tipoDe(tipo); return { m: t.M * t.razon[0] / t.razon[1], M: t.M }; };

  // Alto de la pirámide del techo: el cateto mayor es la apotema y el menor, la mitad del borde de la base.
  const altoTecho = () => { const { m, M } = catetos('techo'); return Math.sqrt(M * M - m * m); };
  const INCLINA = 62;                                      // el atril del vitral, en grados desde la mesa
  function marcos(tipo) {
    const t = tipoDe(tipo), { m, M } = catetos(tipo);
    if (t.escena === 'techo') {
      const H = altoTecho(), y = -0.6;
      return { gemela: { o: [0, y, m], u: [1, 0, 0], v: [0, H / M, -m / M], n: [0, m / M, H / M] },
        hueco: { o: [m, y, 0], u: [0, 0, -1], v: [-m / M, H / M, 0], n: [H / M, m / M, 0] } };
    }
    const a = t.escena === 'vidrio' ? INCLINA * RAD : 0, v = [0, Math.sin(a), -Math.cos(a)], n = [0, Math.cos(a), Math.sin(a)];
    const f = { o: v.map((x, i) => -x * M / 2 - (i === 1 && !a ? 0.4 : 0)), u: [1, 0, 0], v, n };
    return { gemela: f, hueco: f };
  }
  const aMundo = (f, p) => [0, 1, 2].map(i => f.o[i] + f.u[i] * p[0] + f.v[i] * p[1] + f.n[i] * (p[2] || 0));

  // Vértices en su plano: recto, punta del cateto menor y punta del cateto mayor.
  const triangulo = (tipo, lado) => { const { m, M } = catetos(tipo); return [[0, 0], [lado * m, 0], [0, M]]; };
  const centroide = P => [0, 1].map(i => (P[0][i] + P[1][i] + P[2][i]) / 3);

  // Un punto de la pieza (relativo a su centroide) después de voltear y girar.
  function mover(p, giro, volteo) {
    const f = volteo * RAD, g = giro * RAD, x = p[0] * Math.cos(f) + (p[2] || 0) * Math.sin(f), n = -p[0] * Math.sin(f) + (p[2] || 0) * Math.cos(f);
    return [x * Math.cos(g) - p[1] * Math.sin(g), x * Math.sin(g) + p[1] * Math.cos(g), n];
  }
  function pieza(tipo, giro, volteo) {
    const t = tipoDe(tipo), hueco = triangulo(tipo, t.s), copia = triangulo(tipo, -t.s), c = centroide(copia), h = centroide(hueco);
    const rel = copia.map(p => [p[0] - c[0], p[1] - c[1], 0]), mov = rel.map(p => mover(p, giro, volteo));
    const plana = volteo === 0 || volteo === 180;
    // Calza si, echada, cada punta cae sobre una punta distinta del hueco.
    const cae = mov.map(p => hueco.findIndex(q => Math.hypot(p[0] + h[0] - q[0], p[1] + h[1] - q[1]) < 1e-6));
    const calza = plana && cae.every(i => i >= 0) && new Set(cae).size === 3;
    // Si calza, entra en el hueco; si no, se sostiene un poco por encima de las demás, para ver las dos a la vez.
    const n = calza ? T / 2 : T + AIRE + Math.abs(Math.cos(volteo * RAD)) * T / 2 - Math.min(...mov.map(p => p[2]));
    return { rel, centro: [h[0], h[1], n], vertices: mov.map(p => [p[0] + h[0], p[1] + h[1], p[2] + n]), calza, cae,
      cara: volteo < 90 ? 'arriba' : volteo > 90 ? 'abajo' : 'canto', plana };
  }
  const calza = (tipo, giro, volteo) => pieza(tipo, giro, volteo).calza;
  // Cuadraditos de 1 cm en el fondo del hueco: tramos [de, a] en su plano, contados desde el ángulo recto.
  function cuadricula(tipo, k) {
    const t = tipoDe(tipo), { m, M } = catetos(tipo), cm = m / (t.razon[0] * k), out = [];
    for (let i = 0; i * cm < m - 1e-6; i++) out.push([[t.s * i * cm, 0], [t.s * i * cm, M * (1 - i * cm / m)]]);
    for (let j = 0; j * cm < M - 1e-6; j++) out.push([[0, j * cm], [t.s * m * (1 - j * cm / M), j * cm]]);
    return out;
  }

  function escena(v) {
    const tipo = TIPOS[v.tipo] ? v.tipo : '37-53', k = v.k || 1, giro = v.giro || 0, volteo = v.volteo || 0;
    const t = tipoDe(tipo), F = marcos(tipo), p = pieza(tipo, giro, volteo);
    return { tipo, escena: t.escena, k, giro, volteo, s: t.s, grosor: T, marcos: F, lados: lados(tipo, k), callados: callados(tipo), angulos: t.angulos,
      hueco: triangulo(tipo, t.s), gemela: triangulo(tipo, -t.s), pieza: p, cuadricula: cuadricula(tipo, k) };
  }
  return { TIPOS, T, INCLINA, lados, callados, catetos, altoTecho, marcos, aMundo, triangulo, centroide, mover, pieza, calza, cuadricula, escena };
});
