/*
 * Motor de la mesa 3D de Triángulos (Mesa 8, 22 dic 2026): papel que se dobla fuera de la hoja y dos varillas que giran
 * alrededor de la base. Sin DOM. Medidas en cm; plano de la mesa (x, y) y altura z.
 *
 * TR.escena({ caso, x, t }) → { …lo que se lee, datos }     x: distancia desde B, 2 a 13 cm; t: avance, 0 a 100
 *   puntas    BC = 15 y el pie H de la altura está a x de B. A, B y C se doblan hasta H: los dobleces pasan por los puntos
 *             medios de los lados (A, sobre la paralela media; B y C, sobre perpendiculares a BC en la mitad de BH y HC).
 *   doblez    AB = 13, BC = 15, AC = 17 y un doblez de A a D, con BD = x. Gira el pedazo de C. Pie de la altura a 3,5 de
 *             B, de la bisectriz a 6,5 y de la mediana a 7,5. Los dos pedazos del ángulo A se redondean sin cambiar su total (58°).
 *   cajita    BC = 15; se dobla por los tres segmentos que unen puntos medios. Cada punta recorre media circunferencia; las
 *             tres se cruzan sobre el ortocentro solo si el triángulo es acutángulo. El ángulo A es recto con x = 4 y 11.
 *             Si no cierra, cada pedazo gira 100° (con más se atraviesan). Con B y C iguales, los ángulos van con un decimal.
 *   varillas  AB = 7,7 y AC = 4,5, clavadas en B y en C, con BC = x. Cada punta alcanza una esfera; si las esferas se
 *             cortan, lo hacen en una circunferencia alrededor de BC. Con x de 0,5 en 0,5 nunca quedan justo tangentes.
 * El avance arranca y llega despacio: fracción = 3u² − 2u³, con u = t/100.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Triangulos3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['puntas', 'doblez', 'cajita', 'varillas'];
  const BC = 15, XMIN = 2, XMAX = 13;
  const AL = { puntas: 10, cajita: Math.sqrt(44) };
  const LADOS = { AB: 13, AC: 17 }, VAR = { AB: 7.7, AC: 4.5 };
  const PIES = { h: (BC * BC + LADOS.AB ** 2 - LADOS.AC ** 2) / (2 * BC), b: BC * LADOS.AB / (LADOS.AB + LADOS.AC), m: BC / 2 };
  const RAD = Math.PI / 180;
  const ABRE = 100;                        // cajita que no cierra: cada pedazo gira 100°; con más, se atraviesan (con 110, hasta 0,7 cm)
  const resta = (p, q) => [p[0] - q[0], p[1] - q[1]], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const medio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const angulo = (v, p, q) => { const a = resta(p, v), b = resta(q, v); return Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) / RAD; };
  const num = (v, d) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
  const suave = t => { const u = Math.max(0, Math.min(1, t / 100)); return u * u * (3 - 2 * u); };

  // Los tres ángulos al grado, sin que el redondeo cambie su total: el que sobra o falta va al de fracción más dudosa.
  function alGrado(as) {
    const bajo = as.map(a => Math.floor(a + 1e-9)), falta = Math.round(as.reduce((s, a) => s + a, 0)) - bajo.reduce((s, a) => s + a, 0);
    as.map((a, i) => [a - bajo[i], i]).sort((p, q) => q[0] - p[0]).slice(0, falta).forEach(([, i]) => { bajo[i]++; });
    return bajo;
  }
  // Pie de la perpendicular de p a la recta e = [e1, e2].
  const pie = (p, e) => { const u = resta(e[1], e[0]), k = ((p[0] - e[0][0]) * u[0] + (p[1] - e[0][1]) * u[1]) / (u[0] ** 2 + u[1] ** 2); return [e[0][0] + k * u[0], e[0][1] + k * u[1]]; };
  // Un punto del papel después de girar `ang` grados alrededor de la recta `eje`, siempre hacia arriba. `n`: separación de
  // la cara de arriba (para lo pintado). Los puntos del doblez no se mueven. `lado`: un punto del pedazo que gira.
  function doblar(p, eje, ang, n, lado) {
    n = n || 0;
    if (!eje) return [p[0], p[1], n];
    const f = pie(p, eje), g = pie(lado || p, eje), d = resta(lado || p, g), L = Math.hypot(d[0], d[1]) || 1, u = [d[0] / L, d[1] / L];
    const s = (p[0] - f[0]) * u[0] + (p[1] - f[1]) * u[1], c = Math.cos(ang * RAD), e = Math.sin(ang * RAD);
    return [f[0] + u[0] * (s * c - n * e), f[1] + u[1] * (s * c - n * e), s * e + n * c];
  }
  // La esquina `en` de un triángulo, con sus dos vecinos: un sector pintado y su rótulo.
  const sector = (en, de, a, r, arcos, eje, ang, texto) => ({ en, de, a, r, arcos, eje, ang, texto });
  const interior = (en, p, q, r) => { const u = resta(p, en), v = resta(q, en), a = Math.hypot(...u), b = Math.hypot(...v), w = [u[0] / a + v[0] / b, u[1] / a + v[1] / b], L = Math.hypot(...w); return [en[0] + w[0] / L * r, en[1] + w[1] / L * r]; };

  function escena(v) {
    const caso = CASOS.includes(v.caso) ? v.caso : 'puntas', x = Math.max(XMIN, Math.min(XMAX, +v.x)), k = suave(+v.t || 0), B = [0, 0];
    return { puntas, doblez, cajita, varillas }[caso]({ caso, x, k, B });
  }
  const cierre = (r, datos) => Object.assign(r, { datos: Object.assign({ caso: r.caso, x: r.x, k: r.k }, datos) });

  function base(o) {                       // el triángulo de puntas y cajita: A sobre H, con BH = x
    const A = [o.x, AL[o.caso]], C = [BC, 0], B = o.B, reales = [angulo(A, B, C), angulo(B, C, A), angulo(C, A, B)];
    const angulos = alGrado(reales), parejo = Math.abs(reales[1] - reales[2]) < 1e-9 && angulos[1] !== angulos[2];
    // Si B y C miden lo mismo y el reparto al grado los dejaría distintos, los tres se escriben con un decimal.
    return { A, C, H: [o.x, 0], reales, angulos, escritos: parejo ? reales.map(a => num(a, 1)) : angulos.map(String) };
  }
  const listaAng = a => `m∠A ≈ ${a[0]}°, m∠B ≈ ${a[1]}° y m∠C ≈ ${a[2]}°`;

  function puntas(o) {
    const { A, C, H, reales, angulos, escritos } = base(o), B = o.B, th = 180 * o.k;
    const ab = medio(A, B), ac = medio(A, C), p = [o.x / 2, 0], q = [(o.x + BC) / 2, 0];
    const eA = [ab, ac], eB = [p, ab], eC = [q, ac], r = 0.9 * Math.min(2.6, o.x / 2, (BC - o.x) / 2);
    return cierre(Object.assign(o, { reales, angulos, escritos, cerrado: o.k === 1 }), {
      paneles: [{ pts: [p, q, ac, ab] }, { pts: [ab, ac, A], eje: eA, ang: th }, { pts: [B, p, ab], eje: eB, ang: th }, { pts: [q, C, ac], eje: eC, ang: th }],
      dobleces: [{ de: ab, a: ac }, { de: p, a: ab }, { de: q, a: ac }],
      sectores: [sector(A, B, C, r, 1, eA, th, `A: ${escritos[0]}°`), sector(B, C, A, r, 2, eB, th, `B: ${escritos[1]}°`), sector(C, A, B, r, 3, eC, th, `C: ${escritos[2]}°`)],
      punto: H, rotulos: [{ en: [o.x / 2, -2.1, 0], texto: `BH = ${num(o.x, 1)} cm` }, { en: [H[0], -0.95, 0], texto: 'H' }],
      alt: `Triángulo de papel con BC = 15 cm; ${listaAng(escritos)}. Sus tres puntas se doblan hacia H, el pie de la altura, a ${num(o.x, 1)} cm de B.`,
    });
  }

  function doblez(o) {
    const B = o.B, C = [BC, 0], A = [PIES.h, Math.sqrt(LADOS.AB ** 2 - PIES.h ** 2)], D = [o.x, 0], eje = [A, D], th = 180 * o.k;
    const bad = angulo(A, B, D), dac = angulo(A, D, C), adc = angulo(D, C, A), es = z => Math.abs(o.x - z) < 1e-9;
    const par = alGrado([bad, dac]);                 // los dos pedazos del ángulo A, al grado, sin que cambie su total
    const clase = es(PIES.h) ? 'altura' : es(PIES.b) ? 'bisectriz' : es(PIES.m) ? 'mediana' : null;
    const color = { altura: 'c-o', bisectriz: 'c-h', mediana: 'c-i' }[clase] || null;
    return cierre(Object.assign(o, { bad, dac, adc, par, clase }), {
      paneles: [{ pts: [B, D, A] }, { pts: [D, C, A], eje, ang: th }], dobleces: [{ de: A, a: D, color, fuerte: true }],
      sectores: [sector(A, B, D, 4, 1, null, 0, `${par[0]}°`), sector(A, D, C, 3.2, 1, eje, th, `${par[1]}°`), sector(D, C, A, Math.min(1.5, (BC - o.x) * 0.7), 2, eje, th, `${num(adc, 0)}°`)],
      punto: D, rotulos: [{ en: [A[0] - 0.3, A[1] + 1, 0], texto: 'A' }, { en: [-0.9, -0.3, 0], texto: 'B' }, { de: C, eje, ang: th, sube: 0.9, texto: 'C' }, { en: [D[0] / 2, -2.1, 0], texto: `BD = ${num(o.x, 1)} cm` }, { en: [D[0], -0.95, 0], texto: 'D' }],
      alt: `Triángulo de papel con AB = 13 cm, BC = 15 cm y AC = 17 cm, doblado de A a D, a ${num(o.x, 1)} cm de B. El doblez separa en A dos ángulos de unos ${par[0]}° y ${par[1]}°, y forma con DC unos ${num(adc, 0)}°.`,
    });
  }

  function cajita(o) {
    const { A, C, reales, angulos, escritos } = base(o), B = o.B, ab = medio(A, B), ac = medio(A, C), bc = medio(B, C);
    const orto = [o.x, o.x * (BC - o.x) / AL.cajita], V = [A, B, C], ejes = [[ab, ac], [ab, bc], [bc, ac]];
    const mayor = Math.max(...reales), recto = Math.abs(mayor - 90) < 1e-6, junta = mayor < 90 + 1e-6;
    const med = V.map((p, i) => { const f = pie(p, ejes[i]), d = dist(p, f), s = ((orto[0] - f[0]) * (p[0] - f[0]) + (orto[1] - f[1]) * (p[1] - f[1])) / d; return { f, d, s }; });
    const cierra = med.map(m => (junta ? Math.acos(Math.max(-1, Math.min(1, m.s / m.d))) / RAD : ABRE));
    const alto = junta && !recto ? Math.sqrt(med[0].d ** 2 - med[0].s ** 2) : 0, ang = cierra.map(c => c * o.k), r = 0.8 * Math.min(1.8, ...med.map(m => m.d));
    const vec = [[B, C], [C, A], [A, B]];
    return cierre(Object.assign(o, { reales, angulos, escritos, junta, recto, alto, cierra }), {
      paneles: [{ pts: [ab, bc, ac] }, ...V.map((p, i) => ({ pts: [p, ...ejes[i]], eje: ejes[i], ang: ang[i] }))],
      dobleces: ejes.map(([a, b]) => ({ de: a, a: b })),
      sectores: V.map((p, i) => sector(p, vec[i][0], vec[i][1], r, i + 1, ejes[i], ang[i], `${'ABC'[i]}: ${escritos[i]}°`)),
      aros: V.map((p, i) => Array.from({ length: 37 }, (_, j) => doblar(p, ejes[i], j * 5))),
      punto: [o.x, 0], rotulos: [{ en: [o.x / 2, -2.1, 0], texto: `BH = ${num(o.x, 1)} cm` }, { en: [o.x, -0.95, 0], texto: 'H' }],
      alt: `Triángulo de papel con BC = 15 cm; ${listaAng(escritos)}. Se dobla por los segmentos que unen los puntos medios de sus lados. ${junta ? (recto ? 'Las tres puntas se juntan sobre la hoja.' : `Las tres puntas se juntan en el aire, a unos ${num(alto, 1)} cm de la hoja.`) : 'Las tres puntas no se juntan.'}`,
    });
  }

  function varillas(o) {
    const { AB, AC } = VAR, C = [o.x, 0], toca = AB + AC > o.x && Math.abs(AB - AC) < o.x, a = 180 * o.k * RAD;
    const px = (o.x ** 2 + AB ** 2 - AC ** 2) / (2 * o.x), r = toca ? Math.sqrt(AB ** 2 - px ** 2) : 0;
    const vuelta = (u, s) => (w => [u, s * Math.cos(w), s * Math.sin(w)]);
    // Sin triángulo, cada varilla barre a 30° de la base, una hacia la otra: así se ve que tampoco se alcanzan.
    const i = 30 * RAD, gB = toca ? vuelta(px, r) : vuelta(AB * Math.cos(i), AB * Math.sin(i)), gC = toca ? gB : vuelta(o.x - AC * Math.cos(i), AC * Math.sin(i));
    const pB = gB(a), pC = gC(a), cerca = (p, q, k) => [p[0] + (q[0] - p[0]) * 0.85 + k, p[1] + (q[1] - p[1]) * 0.85, p[2] + (q[2] - p[2]) * 0.85 + 1.4];   // junto a la punta libre: la varilla queda a la vista
    return cierre(Object.assign(o, { AB, AC, toca, r, puntaB: pB, puntaC: pC }), {
      varillas: [{ de: [0, 0, 0], a: pB, color: 'c-i' }, { de: [o.x, 0, 0], a: pC, color: null }, { de: [0, 0, 0], a: [o.x, 0, 0], color: 'c-o' }],
      domos: [{ en: [0, 0], r: AB, color: 'c-i' }, { en: C, r: AC, color: null }],
      aros: toca ? [Array.from({ length: 37 }, (_, j) => gB(j * 5 * RAD))] : [],
      rotulos: [{ en: [-0.4, -1.3, 0], texto: 'B' }, { en: [o.x + 0.4, -1.3, 0], texto: 'C' }, { en: cerca([0, 0, 0], pB, -1.6), texto: `${num(AB, 1)} cm`, color: 'c-i' }, { en: cerca([o.x, 0, 0], pC, 1.6), texto: `${num(AC, 1)} cm` }, { en: [o.x / 2, -3.4, 0], texto: `BC = ${num(o.x, 1)} cm`, color: 'c-o' }, ...(toca ? [{ en: [pB[0], pB[1], pB[2] + 1.5], texto: 'A' }] : [])],
      alt: `Dos varillas clavadas en B y en C, a ${num(o.x, 1)} cm una de otra: AB mide 7,7 cm y AC, 4,5 cm. Cada punta alcanza una media esfera. ${toca ? 'Las puntas se tocan a lo largo de un arco alrededor de BC.' : 'Las puntas no se tocan en ninguna posición.'}`,
    });
  }

  return { CASOS, BC, XMIN, XMAX, AL, LADOS, VAR, PIES, escena, doblar, pie, angulo, alGrado, interior, suave, num };
});
