/*
 * El banco del laboratorio, en 3D (Mesa 6, 17 dic 2026): las cuentas de la pieza quim-soluciones-3d, la mesa «El banco
 * del laboratorio» de quimica.soluciones. Sin DOM ni three.js (regla 1): la química sale del motor de
 * plantillas/soluciones (masaMolar, solucion, diluir, mezclar, equilibrio, temperaturaSaturacion) y aquí solo se arma
 * cada caso en el tiempo y se ubica cada partícula. Funciona en el navegador (window.Disoluciones3D, después de
 * window.MotorSolucion) y en Node.
 *
 *   CASOS → [{ id, nombre, soluto }]
 *   escena({ caso, m, t }) → {
 *     caso, m, t, fase,                         m: gramos de soluto (el control de la mesa); t: s, de 0 a TMAX
 *     recipientes: [{ id, tipo, cap, x, z, mL, tinte, inclina?, sube? }],
 *                                               tipo: 'matraz' | 'vaso' | 'probeta' | 'jarra'; cap y mL en mL;
 *                                               tinte: molaridad de CuSO₄ que da el color (0: incolora);
 *                                               inclina (0 a 1) y sube (0 a 1): el vaso que se vierte en otro
 *     particulas: [{ tipo, rec, x, z, w, carga?, agua? }],
 *                                               en coordenadas del líquido de su recipiente: (x, z) dentro del círculo
 *                                               unidad (fracción del radio a esa altura) y w de 0 (fondo) a 1 (la
 *                                               superficie); carga ±1 y agua (0 a 1): el ion ya rodeado de agua
 *     montones: [{ rec | 'vidrio', g, soluto }],    el sólido sin disolver (en el vidrio de reloj o en el fondo)
 *     balanza?: { x, z, g }, vidrio?: { viaje, inclina, cae } (el vidrio de reloj va de la balanza al embudo), embudo?,
 *     piseta?: { rec, pose, activa } (pose de 0, en la mesa, a 1, sobre la boca), chorro?: { de, a }, cuchara?,
 *     T?: °C (la plancha y el termómetro),
 *     unidad: mol que vale cada bolita (cada pareja de iones o cada molécula),
 *     valores: lo que lee la mesa (n, V, C, %m/v, T…; ver cada caso)
 *   }
 *
 * Las bolitas: cada pareja de iones (Cu²⁺ y SO₄²⁻, Na⁺ y Cl⁻, K⁺ y NO₃⁻) o cada molécula de azúcar vale `unidad` mol,
 * redondeado: más moles, más bolitas. Una pareja aparece cuando se disuelve: sale del montón, se separa en sus dos iones
 * y cada uno se va a su sitio, donde se agita un poco (esquema). En el sulfato de cobre el color del líquido es el de su
 * molaridad: más concentrado, más azul.
 *
 * Casos (t de 0 a 10 s, cámara rápida):
 *   matraz     pesar m g de CuSO₄ en la balanza (0 a 2 s), echarlo al matraz aforado de 250 mL (2 a 3,5 s) y completar con
 *              agua hasta la marca (3,5 a 8 s): C = n / V.
 *   diluir     100 mL de esa solución (m g en 250 mL) en un vaso; la piseta agrega agua hasta 500 mL (0,5 a 7,5 s): n no
 *              cambia y C baja; el matraz con lo que quedó (150 mL) sirve para comparar el color.
 *   mezclar    100 mL de esa solución (A) y 200 mL de CuSO₄ 0,10 M (B) se vierten en un vaso (A de 0,5 a 3 s, B de 3,3 a
 *              5,8 s) y se mezclan solos (desde 6 s, 1 − e^(−t/1,2)): se suman los moles y los volúmenes.
 *   sal-azucar m g de sal y m g de azúcar, cada uno en 200 mL de agua, se disuelven (0,5 a 6,5 s): la sal se separa en
 *              iones rodeados de agua; el azúcar queda en moléculas enteras, muchas menos con la misma masa.
 *   saturar    m g de KNO₃ en 50 g de agua sobre una plancha que la calienta de 10 °C a 60 °C (T = 10 + 5 t): lo que no
 *              cabe (equilibrio del motor) queda al fondo y se disuelve al calentar.
 *   suero      m g de sal en una jarra de 1 L de agua (se disuelve de 0,5 a 6 s): %m/v = 100 · m / V.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const MS = nodo ? require('../plantillas/soluciones/motor.js') : root.MotorSolucion;
  const api = fabrica(MS);
  if (nodo) module.exports = api;
  else root.Disoluciones3D = api;
})(typeof self !== 'undefined' ? self : this, function (MS) {
  'use strict';
  const TMAX = 10;
  const CASOS = Object.freeze([
    { id: 'matraz', nombre: 'Preparar en el matraz', soluto: 'CuSO4' },
    { id: 'diluir', nombre: 'Diluir con agua', soluto: 'CuSO4' },
    { id: 'mezclar', nombre: 'Mezclar dos soluciones', soluto: 'CuSO4' },
    { id: 'sal-azucar', nombre: 'Sal frente a azúcar', soluto: 'NaCl' },
    { id: 'saturar', nombre: 'Lo que ya no cabe', soluto: 'KNO3' },
    { id: 'suero', nombre: 'Sal en un litro', soluto: 'NaCl' },
  ]);
  // Mol que vale cada bolita (pareja de iones o molécula), por caso.
  const UNIDAD = Object.freeze({ matraz: 0.0025, diluir: 0.0025, mezclar: 0.0025, 'sal-azucar': 0.02, saturar: 0.01, suero: 0.02 });
  const MATRAZ = 250, V1 = 100, V2 = 500, VB = 200, CB = 0.1, AGUA_SAL = 200, AGUA_KNO3 = 50, JARRA = 1000;
  const IONES = Object.freeze({ CuSO4: ['Cu', 'SO4'], NaCl: ['Na', 'Cl'], KNO3: ['K', 'NO3'] });

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const suave = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const tramo = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  // Azar con semilla, puro: la misma bolita cae siempre en el mismo sitio.
  function h01(a, b) {
    let x = (Math.imul(a + 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x7F4A7C15, 0xC2B2AE35)) >>> 0;
    x ^= x >>> 15; x = Math.imul(x, 0x2C1B3C6D); x ^= x >>> 12; return (x >>> 0) / 4294967296;
  }
  // Sitio de la bolita k en el líquido (repartido en todo el volumen) y en el montón del fondo.
  function sitio(k, sem) {
    const r = 0.86 * Math.sqrt(h01(k, sem)), a = 2 * Math.PI * h01(k, sem + 1);
    return { x: r * Math.cos(a), z: r * Math.sin(a), w: 0.08 + 0.84 * h01(k, sem + 2) };
  }
  function enMonton(k, sem) {
    const r = 0.28 * Math.sqrt(h01(k, sem + 3)), a = 2 * Math.PI * h01(k, sem + 4);
    return { x: r * Math.cos(a), z: r * Math.sin(a), w: 0.04 * h01(k, sem + 5) };
  }
  // Agitación térmica (esquema): un vaivén pequeño alrededor del sitio, distinto para cada bolita.
  function agitar(p, k, t, amp) {
    const f = 0.7 + 0.6 * h01(k, 91), g = 2 * Math.PI * h01(k, 92);
    const x = p.x + amp * Math.sin(f * 2.1 * t + g), z = p.z + amp * Math.cos(f * 1.7 * t + 2 * g), w = p.w + amp * 0.8 * Math.sin(f * 1.3 * t + 3 * g);
    const r = Math.hypot(x, z), lim = 0.9;
    return { x: r > lim ? x * lim / r : x, z: r > lim ? z * lim / r : z, w: clamp(w, 0.03, 0.97) };
  }
  const mezclarPos = (a, b, p) => ({ x: a.x + (b.x - a.x) * p, z: a.z + (b.z - a.z) * p, w: a.w + (b.w - a.w) * p });
  const parejas = (n, u) => Math.round(n / u + 1e-9);

  // Las bolitas de un soluto que se disuelve: K parejas (o moléculas), de las que `hechas` (no entero: la que está
  // saliendo va a medio camino) ya se soltaron del montón. Cada pareja iónica se separa en sus dos iones.
  function disolver(out, o) {
    const { K, hechas, rec, soluto, sem, t, hidrata } = o, iones = IONES[soluto];
    for (let j = 0; j < K; j++) {
      const p = suave(hechas - j);
      if (p <= 0) break;
      const de = enMonton(j, sem);
      if (!iones) {                                         // una molécula entera (azúcar)
        out.push(Object.assign({ tipo: 'azucar', rec }, agitar(mezclarPos(de, sitio(j, sem), p), j, t, 0.03 * p)));
        continue;
      }
      for (let q = 0; q < 2; q++) {
        const k = 2 * j + q, pos = agitar(mezclarPos(de, sitio(k, sem), p), k, t, 0.03 * p);
        out.push(Object.assign({ tipo: iones[q], rec, carga: q ? -1 : 1 }, pos, hidrata ? { agua: p } : {}));
      }
    }
    return out;
  }

  const MM = s => MS.masaMolar(s);

  // ---------- Los seis casos ----------
  function matraz(m, t) {
    const u = UNIDAD.matraz, sol = MS.solucion({ soluto: 'CuSO4', g: m, mL: MATRAZ }), n = sol.n, K = parejas(n, u);
    // El vidrio de reloj viaja de la balanza al embudo (2 a 2,5 s), se inclina y vacía (2,5 a 3,4 s) y vuelve (3,4 a 3,8 s).
    const pesa = suave(t / 2), echa = tramo(t, 2.5, 3.4), llena = tramo(t, 3.5, 8), d = suave((t - 3.7) / 4);
    const viaje = suave((t - 2) / 0.5) * (1 - suave((t - 3.4) / 0.4)), inclina = suave((t - 2.4) / 0.3) * (1 - suave((t - 3.3) / 0.2));
    const gVidrio = m * pesa * (1 - echa), gBal = viaje > 0 ? 0 : gVidrio, gDentro = m * echa, mL = MATRAZ * llena;
    const fase = t < 2 ? 'pesar' : t < 3.5 ? 'verter' : t < 8 ? 'enrasar' : 'lista';
    const disuelto = mL > 0 ? n * d : 0, C = mL > 0 ? disuelto / (mL / 1000) : 0;
    const particulas = disolver([], { K, hechas: K * d, rec: 0, soluto: 'CuSO4', sem: 11, t });
    return { fase, unidad: u,
      recipientes: [{ id: 'matraz', tipo: 'matraz', cap: MATRAZ, x: 0.55, z: 0.1, mL, tinte: Math.min(C, 1.2) }],
      particulas,
      montones: [{ rec: 'vidrio', g: gVidrio, soluto: 'CuSO4' }, { rec: 0, g: gDentro * (1 - d), soluto: 'CuSO4' }],
      balanza: { x: -1.25, z: 0.25, g: gBal }, vidrio: { viaje, inclina, cae: inclina > 0.6 && echa > 0 && echa < 1 },
      embudo: 1 - suave((t - 3.4) / 0.3),
      piseta: { rec: 0, pose: suave((t - 3.2) / 0.3) * (1 - suave((t - 8) / 0.4)), activa: t >= 3.5 && llena < 1 },
      valores: { m, gBal, n, V: mL, C: sol.M, Cahora: C, M: MM('CuSO4') } };
  }
  function stock(m) { return MS.solucion({ soluto: 'CuSO4', g: m, mL: MATRAZ }); }
  function diluir(m, t) {
    const u = UNIDAD.diluir, s = stock(m), C1 = s.M, V = V1 + (V2 - V1) * tramo(t, 0.5, 7.5), dil = MS.diluir(C1, V1, V);
    const K = parejas(dil.n, u), Kq = parejas(C1 * (MATRAZ - V1) / 1000, u), particulas = [];
    disolver(particulas, { K, hechas: K, rec: 1, soluto: 'CuSO4', sem: 21, t });
    disolver(particulas, { K: Kq, hechas: Kq, rec: 0, soluto: 'CuSO4', sem: 23, t });
    return { fase: V < V2 ? 'diluye' : 'lista', unidad: u,
      recipientes: [{ id: 'matraz', tipo: 'matraz', cap: MATRAZ, x: -1.55, z: -0.35, mL: MATRAZ - V1, tinte: C1 },
        { id: 'vaso', tipo: 'vaso', cap: 600, x: 0.55, z: 0.15, mL: V, tinte: dil.M2 },
        { id: 'probeta', tipo: 'probeta', cap: 100, x: -0.55, z: 0.55, mL: 0, tinte: 0 }],
      particulas, montones: [], piseta: { rec: 1, pose: suave((t - 0.1) / 0.4) * (1 - suave((t - 7.5) / 0.4)), activa: V < V2 && t >= 0.5 },
      valores: { m, C1, V1, V, n: dil.n, C: dil.M2, agua: dil.agua } };
  }
  function mezclar(m, t) {
    const u = UNIDAD.mezclar, C1 = stock(m).M, fin = MS.mezclar([[C1, V1], [CB, VB]]);
    const nA = C1 * V1 / 1000, nB = CB * VB / 1000, KA = parejas(nA, u), KB = parejas(nB, u);
    const fA = tramo(t, 0.9, 3), fB = tramo(t, 3.7, 5.8);
    const incA = t < 0.5 ? 0 : t < 3.3 ? suave((t - 0.5) / 0.4) * (1 - suave((t - 3) / 0.3)) : 0;
    const incB = t < 3.3 ? 0 : t < 6.1 ? suave((t - 3.3) / 0.4) * (1 - suave((t - 5.8) / 0.3)) : 0;
    const p = t < 6 ? 0 : 1 - Math.exp(-(t - 6) / 1.2);
    const VC = V1 * fA + VB * fB, nC = nA * fA + nB * fB, particulas = [];
    // En A y en B quedan las bolitas que todavía no se vertieron; en C, las vertidas: las de A a la izquierda y las de B
    // a la derecha, hasta que se mezclan.
    const lado = (k, sem, x0, x1) => { const s = sitio(k, sem); return { x: x0 + (x1 - x0) * (s.x + 0.86) / 1.72, z: s.z * 0.8, w: s.w }; };
    const pon = (K, f, recIni, sem, iz, x0, x1) => {
      for (let j = 0; j < K; j++) for (let q = 0; q < 2; q++) {
        const k = 2 * j + q, tipo = q ? 'SO4' : 'Cu', carga = q ? -1 : 1;
        if (j < Math.round(K * f)) out(tipo, carga, 2, agitar(mezclarPos(lado(k, sem, x0, x1), sitio(k + iz, 41), p), k, t, 0.03));
        else out(tipo, carga, recIni, agitar(sitio(k, sem), k, t, 0.03));
      }
    };
    const out = (tipo, carga, rec, pos) => particulas.push(Object.assign({ tipo, rec, carga }, pos));
    pon(KA, fA, 0, 31, 0, -0.85, -0.05);
    pon(KB, fB, 1, 33, 500, 0.05, 0.85);
    const fase = t < 6 ? 'vierte' : p < 0.95 ? 'mezcla' : 'lista';
    return { fase, unidad: u,
      recipientes: [
        { id: 'A', tipo: 'vaso', cap: 250, x: -1.75, z: 0.25, mL: V1 * (1 - fA), tinte: C1, inclina: incA },
        { id: 'B', tipo: 'vaso', cap: 250, x: 2.0, z: 0.1, mL: VB * (1 - fB), tinte: CB, inclina: incB },
        { id: 'C', tipo: 'vaso', cap: 600, x: 0.2, z: 0.1, mL: VC, tinte: VC > 0 ? nC / (VC / 1000) : 0 }],
      particulas, montones: [],
      chorro: incA > 0.9 && fA > 0 && fA < 1 ? { de: 0, a: 2 } : incB > 0.9 && fB > 0 && fB < 1 ? { de: 1, a: 2 } : null,
      valores: { m, C1, CB, VA: V1, VB, nA, nB, V: VC, n: nC, C: fin.M, Cahora: VC > 0 ? nC / (VC / 1000) : 0, mezclado: p } };
  }
  function salAzucar(m, t) {
    const u = UNIDAD['sal-azucar'], d = suave((t - 0.5) / 6);
    const sal = MS.solucion({ soluto: 'NaCl', g: m, mL: AGUA_SAL }), az = MS.solucion({ soluto: 'C12H22O11', g: m, mL: AGUA_SAL });
    const KS = parejas(sal.n, u), KA = parejas(az.n, u), particulas = [];
    disolver(particulas, { K: KS, hechas: KS * d, rec: 0, soluto: 'NaCl', sem: 51, t, hidrata: true });
    disolver(particulas, { K: KA, hechas: KA * d, rec: 1, soluto: 'C12H22O11', sem: 53, t });
    return { fase: d < 1 ? 'disuelve' : 'lista', unidad: u,
      recipientes: [{ id: 'sal', tipo: 'vaso', cap: 250, x: -1.05, z: 0.15, mL: AGUA_SAL, tinte: 0 },
        { id: 'azucar', tipo: 'vaso', cap: 250, x: 1.05, z: 0.15, mL: AGUA_SAL, tinte: 0 }],
      particulas, montones: [{ rec: 0, g: m * (1 - d), soluto: 'NaCl' }, { rec: 1, g: m * (1 - d), soluto: 'C12H22O11' }],
      valores: { m, nSal: sal.n, nIones: 2 * sal.n, nAzucar: az.n, MSal: sal.masaMolar, MAzucar: az.masaMolar, disuelto: d } };
  }
  function saturar(m, t) {
    const u = UNIDAD.saturar, T = 10 + 5 * t, eq = MS.equilibrio({ sustancia: 'KNO3', g: m, gAgua: AGUA_KNO3, T });
    const n = m / MM('KNO3'), K = parejas(n, u), Tsat = MS.temperaturaSaturacion('KNO3', 100 * m / AGUA_KNO3);
    const particulas = disolver([], { K, hechas: K * eq.disuelto / m, rec: 0, soluto: 'KNO3', sem: 61, t });
    return { fase: eq.solido > 1e-9 ? 'satura' : 'todo', unidad: u, T,
      recipientes: [{ id: 'vaso', tipo: 'vaso', cap: 100, x: 0.15, z: 0.1, mL: AGUA_KNO3, tinte: 0 }],
      particulas, montones: [{ rec: 0, g: eq.solido, soluto: 'KNO3' }],
      valores: { m, T, cabe: eq.cabe, disuelto: eq.disuelto, solido: eq.solido, S: eq.S, Tsat, n } };
  }
  function suero(m, t) {
    const u = UNIDAD.suero, d = suave((t - 0.5) / 5.5), sol = MS.solucion({ soluto: 'NaCl', g: m, mL: JARRA, gSolvente: JARRA });
    const K = parejas(sol.n, u), particulas = disolver([], { K, hechas: K * d, rec: 0, soluto: 'NaCl', sem: 71, t, hidrata: true });
    return { fase: d < 1 ? 'disuelve' : 'lista', unidad: u,
      recipientes: [{ id: 'jarra', tipo: 'jarra', cap: 1000, x: 0.35, z: 0.1, mL: JARRA, tinte: 0 }],
      particulas, montones: [{ rec: 0, g: m * (1 - d), soluto: 'NaCl' }], cuchara: { rec: 0, gira: d < 1 && t >= 0.5 },
      valores: { m, n: sol.n, V: JARRA, pctMV: sol.pctMasaVolumen, pctMM: sol.pctMasa, C: sol.M, disuelto: d } };
  }
  const FN = { matraz, diluir, mezclar, 'sal-azucar': salAzucar, saturar, suero };

  function escena(o) {
    const caso = o.caso, m = Number(o.m), t = clamp(Number(o.t) || 0, 0, TMAX);
    if (!FN[caso]) throw new Error(`caso desconocido: ${caso}`);
    if (!(m > 0)) throw new Error('la masa de soluto debe ser mayor que cero');
    return Object.assign({ caso, m, t }, FN[caso](m, t));
  }
  const caso = id => CASOS.find(c => c.id === id);

  return { CASOS, UNIDAD, TMAX, MATRAZ, V1, V2, VB, CB, AGUA_SAL, AGUA_KNO3, JARRA, escena, caso, h01 };
});
