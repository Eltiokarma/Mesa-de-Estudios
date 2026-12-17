/*
 * El átomo por dentro, en 3D (Mesa 2.0, 17 dic 2026): las cuentas de la pieza quim-atomo-3d, la mesa «El átomo por
 * dentro» de quimica.estructura-atomica. Sin DOM ni three.js (regla 1): la química sale del motor de
 * plantillas/atomo-y-tabla (llenado, llenadoHasta, radioMedio) y aquí solo se ubica cada cosa en el espacio. Funciona en
 * el navegador (window.Atomo3D, después de window.MotorAtomo) y en Node.
 *
 *   CASOS → [{ id, especie, A, nombre }]     los casos de la mesa: núclido más abundante de cada elemento
 *   caso(id) → el caso
 *   escena(id, avance) → {
 *     especie, Z, A, N, carga, pasos, paso,   paso: los pasos del llenado ya cumplidos (avance · pasos, hacia abajo)
 *     estado,                                 llenadoHasta del motor en ese paso (configuración, último, desapareados)
 *     nucleones: [{ tipo: 'p' | 'n', pos }],  el núcleo, AMPLIADO (a escala no se vería): A esferas de radio rNucleon
 *     rNucleon,
 *     esferas:  [{ id, r, vis, activo }],     orbitales s: una esfera tenue de radio r; activo: es del subnivel que se
 *                                             está llenando (o vaciando) en este momento
 *     lobulos:  [{ id, centro, eje, largo, ancho, vis, activo }],   lóbulos de los p y los d: elipsoides (semiejes largo y ancho)
 *     anillos:  [{ id, r, tubo, vis, activo }],       el anillo del dz², en el plano xy
 *     flechas:  [{ id, pos, ms, vis }],       cada electrón: una flecha ↑ (ms = +½) o ↓ (−½) junto a su orbital
 *     rotulos:  [{ texto, pos, vis }],        el nombre de cada subnivel (1s, 2p, 3d…)
 *     alcance,                                el radio del orbital más lejano del caso (encuadre)
 *   }
 *   Posiciones en ejes de química (z hacia arriba), en unidades de la escena. vis va de 0 (no está) a 1 (está).
 *
 * Cómo se arma el llenado: avance va de 0 a 1 y recorre los pasos del motor (primero entran los electrones del átomo
 * neutro, en el orden de la configuración; en un catión, después salen los que salen). El electrón del paso i llega
 * volando desde afuera mientras avance · pasos va de i a i + 1, y el que sale se aleja y se apaga. Con avance en un
 * múltiplo de 1/pasos todo está quieto y coincide con llenadoHasta.
 *
 * Distancias: cada subnivel va a 0,62 · √⟨r⟩ del núcleo (⟨r⟩ del hidrógeno, en a₀; la raíz comprime para que quepa).
 * Así, dentro de una capa, el d queda más cerca que el p y el p más cerca que el s. No es a escala ni es el tamaño de
 * otro átomo: solo el orden. Los orbitales p y d se dibujan como lóbulos simplificados (no la nube de |ψ|²) en sus
 * direcciones reales: px, py, pz por los ejes; dxy, dxz, dyz entre dos ejes; dx²−y² por x e y; dz² por z con su anillo.
 * Convención de mₗ (la de las cajas del motor, de −l a +l): p: −1 → px, 0 → pz, +1 → py; d: −2 → dxy, −1 → dyz,
 * 0 → dz², +1 → dxz, +2 → dx²−y².
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const MA = nodo ? require('../plantillas/atomo-y-tabla/motor.js') : root.MotorAtomo;
  const api = fabrica(MA);
  if (nodo) module.exports = api;
  else root.Atomo3D = api;
})(typeof self !== 'undefined' ? self : this, function (MA) {
  'use strict';
  // Los casos: el núclido más abundante de cada elemento (¹H, ¹²C, ¹⁶O, ²³Na, ⁵⁶Fe). El Fe³⁺ comparte el núcleo del Fe.
  const CASOS = Object.freeze([
    { id: 'H', especie: 'H', A: 1, nombre: 'hidrógeno' },
    { id: 'C', especie: 'C', A: 12, nombre: 'carbono' },
    { id: 'O', especie: 'O', A: 16, nombre: 'oxígeno' },
    { id: 'Na', especie: 'Na', A: 23, nombre: 'sodio' },
    { id: 'Fe', especie: 'Fe', A: 56, nombre: 'hierro' },
    { id: 'Fe3+', especie: 'Fe3+', A: 56, nombre: 'ion hierro(III)' },
  ].map(Object.freeze));
  function caso(id) {
    const c = CASOS.find(x => x.id === id);
    if (!c) throw new Error(`atomo3d: no conozco el caso «${id}»`);
    return c;
  }

  const K = 0.62, R0 = 0.085;                         // distancia por √⟨r⟩; radio del núcleo por nucleón^(1/3)
  const radio = (n, l) => K * Math.sqrt(MA.radioMedio(n, l));
  const S2 = Math.SQRT1_2;
  const unit = a => { const m = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / m, a[1] / m, a[2] / m]; };
  const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  // Dirección de los electrones s (y de su rótulo): una diagonal que no usa ningún lóbulo p ni d.
  const DIR_S = unit([-1, -1.25, 1.1]);
  // Cada orbital real: sus lóbulos (direcciones), si lleva anillo (dz²), y dónde se paran sus electrones.
  const ORB = {
    '0,0': { nom: 's', lob: [], anc: DIR_S },
    '1,-1': { nom: 'px', lob: [[1, 0, 0], [-1, 0, 0]], anc: [1, 0, 0] },
    '1,0': { nom: 'pz', lob: [[0, 0, 1], [0, 0, -1]], anc: [0, 0, 1] },
    '1,1': { nom: 'py', lob: [[0, 1, 0], [0, -1, 0]], anc: [0, 1, 0] },
    '2,-2': { nom: 'dxy', lob: [[S2, S2, 0], [-S2, -S2, 0], [S2, -S2, 0], [-S2, S2, 0]], anc: [-S2, S2, 0] },
    '2,-1': { nom: 'dyz', lob: [[0, S2, S2], [0, -S2, -S2], [0, S2, -S2], [0, -S2, S2]], anc: [0, -S2, S2] },
    '2,0': { nom: 'dz2', lob: [[0, 0, 1], [0, 0, -1]], anillo: true, anc: [0, 0, -1] },
    '2,1': { nom: 'dxz', lob: [[S2, 0, S2], [-S2, 0, -S2], [S2, 0, -S2], [-S2, 0, S2]], anc: [-S2, 0, S2] },
    '2,2': { nom: 'dx2-y2', lob: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], anc: [-1, 0, 0] },
  };
  const LETRA = 'spdf';
  const idOrb = (n, l, ml) => `${n}${ORB[`${l},${ml}`].nom}`;
  // Hacia dónde se separan ↑ y ↓ de un mismo orbital: horizontal y perpendicular a la dirección del orbital.
  function costado(d) {
    const c = [-d[1], d[0], 0], m = Math.hypot(c[0], c[1]);
    return m < 1e-6 ? [1, 0, 0] : [c[0] / m, c[1] / m, 0];
  }
  const SEP = 0.1;
  const ease = u => u * u * (3 - 2 * u);
  const sat = x => Math.max(0, Math.min(1, x));

  // El núcleo: A nucleones repartidos parejo en una bola (espiral de Fibonacci en capas), protones y neutrones mezclados.
  function nucleo(Z, A) {
    const Rn = R0 * Math.cbrt(A), oro = Math.PI * (3 - Math.sqrt(5)), r = [];
    for (let i = 0; i < A; i++) {
      const y = A === 1 ? 0 : 1 - 2 * (i + 0.5) / A, s = Math.sqrt(Math.max(0, 1 - y * y)), th = oro * i;
      const rr = A === 1 ? 0 : Rn * Math.cbrt((i + 0.5) / A) * 0.82 + 0.18 * Rn;
      const tipo = Math.floor((i + 1) * Z / A) > Math.floor(i * Z / A) ? 'p' : 'n';
      r.push({ tipo, pos: [Math.cos(th) * s * rr, Math.sin(th) * s * rr, y * rr] });
    }
    return { nucleones: r, rNucleon: A === 1 ? 0.14 : Math.min(0.14, 1.05 * Rn / Math.cbrt(A)) };
  }

  const memo = new Map();
  // Lo que no depende del avance: el llenado del motor y la lista fija de orbitales y electrones.
  function base(id) {
    if (memo.has(id)) return memo.get(id);
    const c = caso(id), L = MA.llenado(c.especie), sp = MA.especie(c.especie);
    const orbitales = [], porId = new Map();
    for (const e of L.entran) {
      const k = idOrb(e.n, e.l, e.ml);
      if (!porId.has(k)) { const o = { id: k, n: e.n, l: e.l, ml: e.ml, subcapa: `${e.n}${LETRA[e.l]}`, r: radio(e.n, e.l) }; porId.set(k, o); orbitales.push(o); }
    }
    // Cada electrón que entra (índice i del paso) y, si sale, en qué paso sale.
    const electrones = L.entran.map((e, i) => ({ i, orb: idOrb(e.n, e.l, e.ml), n: e.n, l: e.l, ml: e.ml, ms: e.ms, sale: null }));
    L.salen.forEach((s, j) => {
      const e = electrones.find(x => x.sale === null && x.n === s.n && x.l === s.l && x.ml === s.ml && x.ms === s.ms);
      if (!e) throw new Error(`atomo3d: sale un electrón que no entró (${s.subcapa})`);
      e.sale = L.entran.length + j;
    });
    const b = { c, L, Z: sp.Z, carga: sp.carga, orbitales, porId, electrones, ...nucleo(sp.Z, c.A) };
    memo.set(id, b);
    return b;
  }

  function escena(id, avance) {
    const b = base(id), P = b.L.pasos, x = Math.round(sat(Number(avance) || 0) * P * 1e9) / 1e9;   // sin el ruido de k / P · P
    const paso = Math.min(P, Math.floor(x + 1e-9)), estado = MA.llenadoHasta(b.c.especie, 0, paso);
    // Visibilidad de cada electrón (0 a 1) y cuánto le falta para llegar o cuánto se alejó.
    const ev = b.electrones.map(e => {
      const llega = sat(x - e.i), va = e.sale === null ? 0 : sat(x - e.sale);
      return { e, llega, va, vis: va > 0 ? 1 - va : llega };
    });
    const visOrb = new Map(b.orbitales.map(o => [o.id, 0]));
    for (const q of ev) visOrb.set(q.e.orb, Math.max(visOrb.get(q.e.orb), q.vis));
    // El subnivel que se está llenando (o vaciando): el del electrón que va en camino o, quieto, el del último paso.
    const enCamino = ev.find(q => (q.llega > 0 && q.llega < 1) || (q.va > 0 && q.va < 1));
    const activo = enCamino ? `${enCamino.e.n}${LETRA[enCamino.e.l]}` : estado.ultimo && paso < P ? estado.ultimo.subcapa : null;
    const esferas = [], lobulos = [], anillos = [], rotulos = [], hechos = new Set();
    for (const o of b.orbitales) {
      const g = ORB[`${o.l},${o.ml}`], vis = visOrb.get(o.id);
      if (o.l === 0) esferas.push({ id: o.id, r: o.r, vis, activo: o.subcapa === activo });
      else for (const d of g.lob) {
        const u = unit(d);
        lobulos.push({ id: o.id, centro: por(u, o.r * 0.52), eje: u, largo: o.r * (o.l === 1 ? 0.5 : 0.44), ancho: o.r * (o.l === 1 ? 0.2 : 0.16), vis, activo: o.subcapa === activo });
      }
      if (g.anillo) anillos.push({ id: o.id, r: o.r * 0.42, tubo: o.r * 0.07, vis, activo: o.subcapa === activo });
    }
    // Un rótulo por subnivel: junto a los electrones s, o al final del primer orbital del subnivel, por fuera.
    for (const o of b.orbitales) {
      if (hechos.has(o.subcapa)) continue;
      hechos.add(o.subcapa);
      const vis = Math.max(...b.orbitales.filter(q => q.subcapa === o.subcapa).map(q => visOrb.get(q.id)));
      // El de un s va al costado de sus flechas, un lado por capa (afuera, en la misma diagonal, o todos del mismo lado,
      // se tapan entre sí). El 3p va abajo, por −z (el 2p, por x): en el mismo eje sus rótulos se tocan.
      const a = o.l === 1 && o.n === 3 ? [0, 0, -1] : unit(ORB[`${o.l},${o.l === 1 ? -1 : o.ml}`].anc), lado = costado(a);
      const pos = o.l === 0 ? por(a, o.r).map((x, k) => x + lado[k] * (o.n % 2 ? -0.45 : 0.55)) : por(a, o.r + 0.4);
      rotulos.push({ texto: o.subcapa, pos, vis: vis > 0.5 ? 1 : 0 });
    }
    const flechas = ev.map(q => {
      const o = b.porId.get(q.e.orb), a = unit(ORB[`${o.l},${o.ml}`].anc), lado = costado(a);
      // Llega desde 1,8 radios más afuera; al salir se aleja igual.
      const k = 1 + 1.8 * (q.va > 0 ? ease(q.va) : 1 - ease(q.llega));
      const p = por(a, o.r * k), s = q.e.ms > 0 ? 1 : -1;
      return { id: o.id, pos: [p[0] + lado[0] * SEP * s, p[1] + lado[1] * SEP * s, p[2]], ms: q.e.ms, vis: q.vis };
    });
    return {
      especie: b.c.especie, nombre: b.c.nombre, Z: b.Z, A: b.c.A, N: b.c.A - b.Z, carga: b.carga, pasos: P, paso, estado,
      nucleones: b.nucleones, rNucleon: b.rNucleon, esferas, lobulos, anillos, flechas, rotulos,
      alcance: Math.max(...b.orbitales.map(o => o.r)),   // el orbital más lejano del caso (para el encuadre de la cámara)
    };
  }

  return { CASOS, caso, escena, radio, ORB, DIR_S };
});
