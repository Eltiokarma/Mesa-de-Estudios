/*
 * Escenas 3D de Ondas electromagnéticas (Mesa 7, 22 dic 2026; docs/3d.md): la misma onda (E, B y el avance, perpendiculares
 * entre sí) en cinco lugares reales. Convierte los valores de la mesa «La misma onda en cinco lugares» en lo que dibuja la
 * pieza «fis-ondas-em-3d» y en lo que miden su lectura y sus retos. La física sale del motor de la plantilla
 * ondas-electromagneticas (plantillas/ondas-electromagneticas/motor.js: onda, ondaDeLambda, instante y direccionB; regla 1).
 *
 *   escena({ caso, ang, t })   caso: 'radio' | 'horno' | 'remoto' | 'sol' | 'placa'
 *                              ang: grados que E está inclinado respecto de la vertical (la fuente se inclina con él)
 *                              t: tiempo en períodos de esa onda (0 a 1; al cabo de 1 avanzó justo una λ)
 *     → { caso, f (Hz), lambda (m), T (s), region, camino (m), caben (λ que entran en el camino real), aEscala,
 *         E, B (valor en el punto de prueba, con amplitud 1), dirE, dirB, avance, datos }
 *
 * Dibujo: siempre 2,5 λ a lo largo de LARGO unidades de escena, desde la fuente (x = X0) hasta lo que recibe la onda. Solo en
 * el horno el camino real mide 2,5 λ (30,6 cm): es el único dibujo a escala. El punto de prueba está a 1,25 λ, al medio.
 * E y B se dibujan del mismo alto para que se vean: sus unidades son distintas y sus largos no se comparan.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/ondas-electromagneticas/motor.js') : () => root.MotorOndasEM;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.OndasEM3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = ['radio', 'horno', 'remoto', 'sol', 'placa'];
  const DIBUJADAS = 2.5, LARGO = 3.2, X0 = -LARGO / 2, PASO = LARGO / DIBUJADAS, AMP = 0.62, PRUEBA = 1.25, N = 24;
  // Cada lugar: su onda (por f o por λ, como se la conoce) y el camino real de la fuente a lo que la recibe.
  const LUGAR = {
    // Radio AM de 1,5 MHz (λ = 200 m; 15 λ en 3 km). Hasta el 22 dic era una FM de 100 MHz (λ = 3 m): el caso de la Predice de la
    // idea 3. Una FM cercana (96 MHz, 3,1 m) dejaba la respuesta a la vista, porque las opciones difieren en potencias de diez.
    radio: { onda: ['f', 1.5, 'MHz'], camino: 3000, en: 'una antena de radio AM en un cerro que transmite a una radio' },
    horno: { onda: ['f', 2.45, 'GHz'], camino: 0.306, en: 'el interior de un horno microondas' },
    remoto: { onda: ['l', 940, 'nm'], camino: 3, en: 'un control remoto que apunta a un televisor' },
    sol: { onda: ['l', 550, 'nm'], camino: 1.5e11, en: 'la luz del Sol que llega a un girasol' },
    placa: { onda: ['l', 0.02, 'nm'], camino: 1, en: 'un tubo de rayos X, una mano y la placa médica' },
  };
  const VISTA = {
    radio: { giro: 34, inclinacion: 18 }, horno: { giro: 30, inclinacion: 20 }, remoto: { giro: 37, inclinacion: 20 },
    sol: { giro: 38, inclinacion: 16 }, placa: { giro: 37, inclinacion: 16 },
  };
  const DIST = { radio: 8.8, horno: 8.6, remoto: 8.8, sol: 8.8, placa: 9 };

  const f = (x, d = 2) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ',');
  };
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
  const sup = e => String(e).split('').map(ch => SUP[ch]).join('');
  // Número para leer: hasta 9999, tal cual; más grande, en notación científica con un decimal.
  function num(x) {
    if (x < 1e4) return f(x, 1);
    let e = Math.floor(Math.log10(x) + 1e-9), m = Math.round(x / 10 ** e * 10) / 10;
    if (m >= 10) { m /= 10; e += 1; }
    return m === 1 ? `10${sup(e)}` : `${f(m, 1)} × 10${sup(e)}`;
  }
  const textoF = h => (h < 1e9 ? `${f(h / 1e6, 1)} MHz` : h < 1e12 ? `${f(h / 1e9)} GHz` : `${num(h)} Hz`);
  const textoL = l => (l >= 1 ? `${f(l, 1)} m` : l >= 1e-2 ? `${f(l * 100, 1)} cm` : `${f(l * 1e9)} nm`);
  const textoD = d => (d >= 1e9 ? `${num(d / 1000)} km` : d >= 1000 ? `${f(d / 1000)} km` : d >= 1 ? `${f(d)} m` : `${f(d * 100, 1)} cm`);

  const por = (v, k) => v.map(x => x * k);
  const mas = (a, b) => a.map((x, i) => x + b[i]);
  const limpio = x => (Math.abs(x) < 1e-12 ? 0 : x);

  function escena(val) {
    const M = motor(), caso = CASOS.includes(val.caso) ? val.caso : 'radio', L = LUGAR[caso];
    const o = L.onda[0] === 'f' ? M.onda(L.onda[1], L.onda[2]) : M.ondaDeLambda(L.onda[1], L.onda[2]);
    const reg = M.region(o.lambda);
    const t = Math.max(0, Number(val.t) || 0), ang = Number(val.ang) || 0, a = ang * Math.PI / 180;
    const avance = [1, 0, 0], dirE = [0, limpio(Math.cos(a)), limpio(Math.sin(a))], dirB = M.direccionB(dirE, avance).map(limpio);
    // La onda en el punto u (en λ desde la fuente), en el instante t (en períodos): los dos campos, en fase.
    const en = u => { const q = M.instante(u, t, 1, 1); return { E: limpio(q.electrico), B: limpio(q.B) }; };
    const q = en(PRUEBA), caben = L.camino / o.lambda, aEscala = Math.abs(caben / DIBUJADAS - 1) < 0.01;
    const puntos = [];
    for (let k = 0; k <= N * 2; k++) {
      const u = DIBUJADAS * k / (N * 2), v = en(u), base = [X0 + u * PASO, 0, 0];
      puntos.push({ eje: base, E: mas(base, por(dirE, v.E * AMP)), B: mas(base, por(dirB, v.B * AMP)) });
    }
    // La regla de λ va de una cresta de E a la siguiente y viaja con ellas.
    const c0 = PRUEBA + t - Math.floor(PRUEBA + t), alto = por(dirE, AMP + 0.16);
    const regla = [mas([X0 + c0 * PASO, 0, 0], alto), mas([X0 + (c0 + 1) * PASO, 0, 0], alto)];
    const p = [X0 + PRUEBA * PASO, 0, 0];
    const escala = aEscala ? 'dibujo a escala' : 'dibujo sin escala';
    const alt = `${L.en[0].toUpperCase()}${L.en.slice(1)}: onda de f = ${textoF(o.f)} y λ = ${textoL(o.lambda)} (${reg.nombre.toLowerCase()}). `
      + `E está inclinado ${f(ang, 0)}° respecto de la vertical y B le es perpendicular; los dos, perpendiculares al avance. `
      + `En ${textoD(L.camino)} caben ${num(caben)} λ: ${escala}.`;
    const datos = {
      escena: caso, caso, vista: VISTA[caso], distancia: DIST[caso], inclina: ang, puntos, prueba: p,
      campoE: mas(p, por(dirE, q.E * AMP)), campoB: mas(p, por(dirB, q.B * AMP)), dirE, dirB, amp: AMP,
      regla, rotuloL: `λ = ${textoL(o.lambda)}`, fin: [X0 + LARGO, 0, 0], enCero: q.E === 0,
      cuenta: `En los ${textoD(L.camino)} reales caben ${num(caben)} λ${aEscala ? ', como en el dibujo' : '; aquí se dibujan solo 2,5'}.`, alt,
    };
    return { caso, f: o.f, lambda: o.lambda, T: 1 / o.f, region: reg, camino: L.camino, caben, aEscala, E: q.E, B: q.B, dirE, dirB, avance, ang, t, cresta: c0, datos };
  }
  return { escena, CASOS, LUGAR, DIBUJADAS, LARGO, X0, PASO, AMP, PRUEBA, f, num, textoF, textoL, textoD };
});
