/*
 * Escenas 3D de ácidos y bases (Mesa 6, 17 dic 2026; docs/3d.md): convierten los valores de la mesa «El banco del pH»
 * de quimica.acidos-y-bases en lo que dibuja la pieza «quim-ph-3d» y en lo que leen su lectura y sus retos. Toda la
 * química sale de plantillas/acidos-bases/motor.js (regla 1): pH, [H⁺], [OH⁻], grado de ionización, mezcla de ácido y
 * base, moles neutralizados y volumen de equivalencia. Aquí solo se elige qué se ve en la lupa (cuántas partículas,
 * dónde) y cómo corre el tiempo de cada caso. Sin DOM: en el navegador es window.Acidos3D (con window.MotorAcido ya
 * cargado por `requiere`) y en Node, require('./acidos3d.js').
 *
 *   escena(caso, t) → { caso, t, medidas, lupas, ... }
 *     caso: 'casa' | 'fuerza' | 'titula' | 'diluye' | 'estomago'
 *     t:    segundos desde que empezó (0 a T_MAX), en cámara rápida:
 *       casa      el medidor visita siete vasos, dos segundos cada uno (limón, vinagre, café, agua, sangre,
 *                 bicarbonato, lejía); en los primeros 0,4 s de cada uno va de un vaso al siguiente
 *       fuerza    en dos matraces con 25 mL de agua se sirve ácido: 5 fórmulas por segundo hasta 40 (0,1 mol/L
 *                 cada uno). Uno es HCl (fuerte) y el otro CH₃COOH (débil)
 *       titula    25 mL de HCl 0,1 mol/L con fenolftaleína; la bureta echa NaOH 0,1 mol/L a 4 mL por segundo hasta 50 mL
 *       diluye    10 mL de HCl 0,01 mol/L; se agrega agua a 10 mL por segundo hasta 100 mL (diez veces el volumen)
 *       estomago  100 mL de jugo gástrico (HCl 0,05 mol/L) y una tableta de 140 mg de Mg(OH)₂ que se disuelve en 10 s
 *
 * La lupa mira un volumen fijo: cada bolita vale `escala` mol/L (motor.particulas). Dentro de un caso la escala no
 * cambia, así que diez veces menos H₃O⁺ son diez veces menos bolitas. En «casa» las concentraciones van de 10⁻² a 10⁻¹³:
 * ahí la escala cambia con cada sustancia (10^k / 5 mol/L, con 10^k la potencia de diez de la especie que más hay) y la
 * lupa lo dice en su rótulo. En «fuerza» se cuentan fórmulas: de cada k fórmulas servidas, round(α·k) están ionizadas
 * (α del motor) y el resto sigue entera; así nunca se pierde ni se inventa una fórmula al redondear.
 *
 * Partículas: { tipo, p: [x, y, z] dentro de una esfera de radio 1, s: escala (1 normal; > 1 recién formada), cae?: 0..1 }
 *   tipos: H3O (hidronio), OH, Cl, Na, Mg, HA (CH₃COOH entero), A (CH₃COO⁻), HCl (fórmula que cae), agua (formada al
 *   neutralizar). Cada especie tiene su bloque de casillas fijas: cuando su número cambia, las demás no se mueven.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/acidos-bases/motor.js') : () => root.MotorAcido);
  if (nodo) module.exports = api;
  else root.Acidos3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const MA = () => motor();
  const T_MAX = 14;
  const KA_ACETICO = 1.8e-5;
  const MG_OH2 = 58.32;                                     // g/mol del Mg(OH)₂
  const CASOS = [
    { valor: 'casa', texto: 'El pH de la casa' }, { valor: 'fuerza', texto: 'Fuerte y débil' }, { valor: 'titula', texto: 'Titulación' },
    { valor: 'diluye', texto: 'Diluir 10 veces' }, { valor: 'estomago', texto: 'Antiácido' },
  ];
  // pH típicos a 25 °C (valores de tabla, redondeados; OpenStax Chemistry 2e, fig. 14.2, y fichas de producto).
  const CASA = [
    { id: 'limon', nombre: 'Jugo de limón', pH: 2.2 }, { id: 'vinagre', nombre: 'Vinagre', pH: 2.9 },
    { id: 'cafe', nombre: 'Café', pH: 5.0 }, { id: 'agua', nombre: 'Agua pura', pH: 7.0 },
    { id: 'sangre', nombre: 'Sangre', pH: 7.4 }, { id: 'bicarbonato', nombre: 'Agua con bicarbonato', pH: 8.3 },
    { id: 'lejia', nombre: 'Lejía', pH: 12.5 },
  ];
  const TIT = { Ca: 0.1, Va: 25, Cb: 0.1, ritmo: 4, max: 50 };          // titulación: mol/L, mL, mol/L, mL/s, mL
  const DIL = { C: 0.01, V0: 10, ritmo: 10, max: 100 };                  // dilución: mol/L, mL, mL/s, mL
  const EST = { C: 0.05, V: 100, mg: 140, dura: 10 };                    // estómago: mol/L, mL, mg de Mg(OH)₂, s
  const FUE = { C: 0.1, formulas: 40, ritmo: 5, V: 25 };                 // fuerza: mol/L final, fórmulas, por s, mL
  const CAE = 0.4;                                                       // s que tarda en caer una fórmula en la lupa
  const VIAJE = 0.4;                                                     // s que tarda el medidor de un vaso al otro

  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const tiempo = t => lim(Number(t) || 0, 0, T_MAX);

  // ---------- Casillas de la lupa: puntos repartidos en la esfera unidad, con semilla, sin encimarse ----------
  function azar(sem) { let s = (sem >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
  const cacheCasillas = new Map();
  function casillas(n, semilla) {
    const clave = `${n}|${semilla}`;
    if (cacheCasillas.has(clave)) return cacheCasillas.get(clave);
    const r = azar(semilla), out = [], R = 0.8;
    let dmin = 0.9 * Math.cbrt(4 / 3 * Math.PI * R ** 3 / n);
    let intentos = 0;
    while (out.length < n) {
      const p = [2 * r() - 1, 2 * r() - 1, 2 * r() - 1];
      if (Math.hypot(...p) > 1) continue;
      const q = p.map(x => x * R);
      if (out.every(o => Math.hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) >= dmin)) { out.push(q); intentos = 0; }
      else if (++intentos > 400) { dmin *= 0.95; intentos = 0; }
    }
    cacheCasillas.set(clave, out);
    return out;
  }
  // Bloques: [[tipo, capacidad]]; cada tipo usa sus primeras casillas. Las casillas se barajan, así los bloques se mezclan.
  function lupa(bloques, cuenta, semilla, extra) {
    const total = bloques.reduce((s, b) => s + b[1], 0), cs = casillas(total, semilla), ps = [];
    let k = 0;
    for (const [tipo, cap] of bloques) {
      const n = Math.min(cap, cuenta[tipo] || 0);
      for (let i = 0; i < n; i++) ps.push({ tipo, p: cs[k + i].slice(), s: 1 });
      k += cap;
    }
    return Object.assign({ cuenta, particulas: ps }, extra || {});
  }
  // Una partícula recién formada se ve más grande y se asienta (0,5 s): es lo que acaba de pasar, no una medida.
  const asentar = edad => (edad >= 0 && edad < 0.5 ? 1 + 0.7 * (1 - edad / 0.5) ** 2 : 1);
  const redondo = x => Math.round(x + 1e-9);

  // ---------- Los cinco casos ----------
  function casa(t) {
    const i = Math.min(CASA.length - 1, Math.floor(t / 2)), s = CASA[i];
    const u = t - 2 * i, viaje = i > 0 && u < VIAJE && t < T_MAX ? u / VIAJE : null;
    const r = MA().desdePH(s.pH), mayor = Math.max(r.H, r.OH);
    const escala = Math.pow(10, Math.floor(Math.log10(mayor) + 1e-9)) / 5;
    const cuenta = { H3O: redondo(r.H / escala), OH: redondo(r.OH / escala) };
    return { i, sustancia: s, viaje, medidas: { pH: s.pH, H: r.H, OH: r.OH, pOH: r.pOH, escala },
      lupas: [lupa([['H3O', 50], ['OH', 50]], cuenta, 11 + i, { escala })] };
  }

  function fuerza(t) {
    const k = Math.min(FUE.formulas, Math.floor(t * FUE.ritmo + 1e-9)), C = FUE.C * k / FUE.formulas;
    const escala = FUE.C / FUE.formulas;
    const acidos = [{ id: 'hcl', nombre: 'HCl', Ka: undefined }, { id: 'acetico', nombre: 'CH₃COOH', Ka: KA_ACETICO }].map((a, j) => {
      const s = k > 0 ? MA().solucion({ acido: C, Ka: a.Ka }) : MA().desdePH(7);
      const alfa = k > 0 ? s.ionizacion : 0, iones = redondo(alfa * k);
      const cuenta = a.Ka ? { HA: k - iones, A: iones, H3O: iones } : { H3O: iones, Cl: iones };
      const L = lupa(a.Ka ? [['HA', 40], ['A', 4], ['H3O', 4]] : [['H3O', 40], ['Cl', 40]], cuenta, 31 + j, { escala });
      // Las fórmulas que todavía caen (llegaron hace menos de CAE s) se dibujan enteras sobre su lugar: en el fuerte se
      // esconden su H₃O⁺ y su Cl⁻ hasta que llega (ahí se separa); en el débil, su molécula, que llega entera y se queda.
      const cayendo = [];
      for (let q = Math.max(0, k - 3); q < k; q++) { const edad = t - q / FUE.ritmo; if (edad < CAE) cayendo.push(edad / CAE); }
      if (cayendo.length) {
        const ultimas = tipo => L.particulas.filter(p => p.tipo === tipo).slice(-cayendo.length);
        const destinos = a.Ka ? ultimas('HA') : ultimas('Cl');
        if (a.Ka) destinos.forEach(p => { p.oculta = true; });
        else { destinos.forEach(p => { p.oculta = true; }); ultimas('H3O').forEach(p => { p.oculta = true; }); }
        destinos.forEach((d, i) => {
          const fr = cayendo[cayendo.length - destinos.length + i], y0 = 1.25;
          L.particulas.push({ tipo: a.Ka ? 'HA' : 'HCl', p: [d.p[0], y0 + (d.p[1] - y0) * fr * fr, d.p[2]], s: 1, cae: fr });
        });
        L.particulas = L.particulas.filter(p => !p.oculta);
      }
      return { id: a.id, nombre: a.nombre, C, pH: s.pH, H: s.H, alfa, lupa: L };
    });
    return { k, C, acidos, medidas: { k, C, pH: acidos.map(a => a.pH), alfa: acidos.map(a => a.alfa), escala },
      lupas: acidos.map(a => a.lupa) };
  }

  function titula(t) {
    const V = Math.min(TIT.max, TIT.ritmo * t), Vt = TIT.Va + V, L = Vt / 1000;
    const veq = MA().volumenEquivalencia({ C: TIT.Ca, mL: TIT.Va }, { C: TIT.Cb }).mL;
    const r = V > 0 ? MA().mezclar({ acido: { C: TIT.Ca, mL: TIT.Va }, base: { C: TIT.Cb, mL: V } }) : Object.assign(MA().solucion({ acido: TIT.Ca }), { nAcido: TIT.Ca * TIT.Va / 1000, nBase: 0, sobra: 'acido' });
    const nA = TIT.Ca * TIT.Va / 1000, nB = TIT.Cb * V / 1000, nNeut = Math.min(nA, nB);
    const escala = TIT.Ca / 24;
    const cuenta = { H3O: redondo(r.H / escala), OH: redondo(r.OH / escala), Cl: redondo(nA / L / escala), Na: redondo(nB / L / escala), agua: redondo(nNeut / L / escala) };
    const L1 = lupa([['H3O', 24], ['Cl', 24], ['Na', 24], ['OH', 24], ['agua', 24]], cuenta, 51, { escala });
    // La última molécula de agua que se formó (hace menos de 0,5 s) se asienta: ahí se juntaron un H₃O⁺ y un OH⁻.
    const aguaEn = s => { const v = Math.min(TIT.max, TIT.ritmo * s); return redondo(Math.min(nA, TIT.Cb * v / 1000) / ((TIT.Va + v) / 1000) / escala); };
    asentarUltima(L1, aguaEn, t);
    const curva = [];
    for (let v = 0; v <= V + 1e-9; v += 0.5) curva.push([v, phTitula(v)]);
    if (curva.length && curva[curva.length - 1][0] < V - 1e-9) curva.push([V, r.pH]);
    return { V, Veq: veq, curva, indicador: fenolftaleina(r.pH),
      medidas: { V, Vt, pH: r.pH, H: r.H, OH: r.OH, nA, nB, nNeut, sobra: r.sobra, Veq: veq, escala },
      lupas: [L1] };
  }
  // Cuándo apareció la molécula de agua número k (primer instante, en pasos de 0,05 s, en que hay k o más), y su latido.
  function asentarUltima(L, aguaEn, t) {
    const aguas = L.particulas.filter(p => p.tipo === 'agua'), k = aguas.length;
    if (!k) return;
    let desde = t;
    for (let s = 0; s <= t + 1e-9; s += 0.05) if (aguaEn(s) >= k) { desde = s; break; }
    aguas[k - 1].s = asentar(t - desde);
  }
  const phTitula = V => (V > 0 ? MA().mezclar({ acido: { C: TIT.Ca, mL: TIT.Va }, base: { C: TIT.Cb, mL: V } }).pH : MA().solucion({ acido: TIT.Ca }).pH);
  // Fenolftaleína: incolora hasta pH 8,2 y rosada del todo desde 10 (intensidad de 0 a 1).
  const fenolftaleina = pH => lim((pH - 8.2) / 1.8, 0, 1);

  function diluye(t) {
    const V = Math.min(DIL.max, DIL.V0 + DIL.ritmo * t), factor = V / DIL.V0;
    const d = MA().diluir({ acido: DIL.C }, factor), s = d.despues;
    const escala = DIL.C / 30, C = DIL.C / factor;
    const cuenta = { H3O: redondo(s.H / escala), Cl: redondo(C / escala), OH: redondo(s.OH / escala) };
    return { V, factor, medidas: { V, factor, C, pH: s.pH, pH0: d.antes.pH, dpH: d.dpH, H: s.H, OH: s.OH, escala },
      lupas: [lupa([['H3O', 30], ['Cl', 30], ['OH', 2]], cuenta, 71, { escala })] };
  }

  function estomago(t) {
    const fr = lim(t / EST.dura, 0, 1), L = EST.V / 1000;
    const nH = EST.C * L, nMg = EST.mg / 1000 / MG_OH2 * fr, nOH = 2 * nMg;
    const H = MA().resolver({ Ca: EST.C, Cb: nMg / L, tb: 2 }), r = MA().desdeH(H), nNeut = Math.min(nH, nOH);
    const escala = EST.C / 24;
    const cuenta = { H3O: redondo(r.H / escala), Cl: redondo(EST.C / escala), Mg: redondo(nMg / L / escala), OH: redondo(r.OH / escala), agua: redondo(nNeut / L / escala) };
    const L1 = lupa([['H3O', 24], ['Cl', 24], ['Mg', 12], ['OH', 4], ['agua', 24]], cuenta, 91, { escala });
    asentarUltima(L1, s => redondo(Math.min(nH, 2 * EST.mg / 1000 / MG_OH2 * lim(s / EST.dura, 0, 1)) / L / escala), t);
    return { fraccion: fr, medidas: { fraccion: fr, mg: EST.mg * fr, pH: r.pH, pH0: MA().solucion({ acido: EST.C }).pH, H: r.H, OH: r.OH, nH, nOH, nNeut, escala },
      lupas: [L1] };
  }

  const CASOS_F = { casa, fuerza, titula, diluye, estomago };
  function escena(caso, t) {
    const f = CASOS_F[caso];
    if (!f) throw new Error(`caso desconocido: ${caso}`);
    const tt = tiempo(t);
    return Object.assign({ caso, t: tt, maximos: maximos(caso) }, f(tt));
  }
  // Lo más que llega a haber de cada especie en cada lupa del caso (en toda la grilla de 0,05 s): la pieza arma ese
  // lugar una vez y después solo mueve.
  const cacheMax = new Map();
  function maximos(caso) {
    if (cacheMax.has(caso)) return cacheMax.get(caso);
    const out = [];
    for (let k = 0; k <= T_MAX * 20; k++) {
      CASOS_F[caso](k / 20).lupas.forEach((L, j) => {
        const n = {};
        for (const p of L.particulas) n[p.tipo] = (n[p.tipo] || 0) + 1;
        out[j] = out[j] || {};
        for (const tipo in n) out[j][tipo] = Math.max(out[j][tipo] || 0, n[tipo]);
      });
    }
    cacheMax.set(caso, out);
    return out;
  }
  return { T_MAX, CASOS, CASA, TIT, DIL, EST, FUE, CAE, VIAJE, KA_ACETICO, MG_OH2, escena, maximos, casillas, fenolftaleina, phTitula };
});
