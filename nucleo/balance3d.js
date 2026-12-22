/*
 * Escenas 3D de «Reacciones químicas y balance» (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «La
 * balanza de los átomos» (quimica.reacciones-y-balance) en lo que dibuja la pieza «quim-balance-3d» y en lo que miden su
 * lectura y sus retos. La cuenta de átomos y la masa de cada lado salen del motor de la plantilla balance-reacciones
 * (MotorBalance.contar, regla 1). Aquí solo se ubican moléculas y átomos. Sin DOM: en el navegador es window.Balance3D
 * (con MotorBalance ya cargado por `requiere`) y en Node, require('./balance3d.js').
 *
 *   escena({ caso, a, b, c, t }) → { datos, cuenta, cuadra, minima, coefs, sobran, masas, unidades, fase }
 *     caso  'metano' 1 CH₄ + a O₂ → b CO₂ + c H₂O (hornilla)    'agua' a H₂ + b O₂ → c H₂O (cohete)
 *           'amoniaco' a N₂ + b H₂ → c NH₃ (fábrica)            'hierro' a Fe + b O₂ → c Fe₂O₃ (clavo)
 *           'oxigenada' a H₂O₂ → b H₂O + c O₂ (frasco)
 *     t     de 0 a T_FIN s, en cámara lenta. Si la ecuación cuadra, los reactivos de la bandeja izquierda reaccionan ahí
 *           mismo: cada átomo va a su sitio en un producto. La masa de la bandeja no cambia: la balanza sigue a nivel.
 *           Si no cuadra, no pasa nada, y los átomos sin pareja al otro lado llevan un halo.
 *
 * Coordenadas de cada bandeja: x a la derecha, y hacia arriba desde el plato, z hacia el que mira. Las formas son un
 * modelo: ángulos parecidos a los reales, tamaños no. Fe₂O₃ es una unidad de su fórmula, no una molécula suelta.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/balance-reacciones/motor.js') : () => root.MotorBalance;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Balance3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = {
    metano: { ec: 'CH4 + O2 -> CO2 + H2O', fija: 1, lugar: 'la hornilla' },
    agua: { ec: 'H2 + O2 -> H2O', lugar: 'el cohete' },
    amoniaco: { ec: 'N2 + H2 -> NH3', lugar: 'la fábrica de fertilizante' },
    hierro: { ec: 'Fe + O2 -> Fe2O3', lugar: 'el clavo' },
    oxigenada: { ec: 'H2O2 -> H2O + O2', lugar: 'el frasco' },
  };
  const NMAX = 4, T_INI = 2, T_LLEGA = 5.5, T_FIN = 8;
  const X_PLATO = 1.27, R_PLATO = 1.17, GRADOS_MAX = 8;
  const RADIO = { H: 0.14, C: 0.21, N: 0.2, O: 0.19, Fe: 0.24 };
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const bonita = f => f.replace(/\d/g, d => SUBS[+d]);
  const rad = g => g * Math.PI / 180;

  // ---------- Formas: átomos [elemento, [x, y, z]] y enlaces [i, j] ----------
  const s3 = 0.3 / Math.sqrt(3), sen = g => Math.sin(rad(g)), cos = g => Math.cos(rad(g));
  const FORMAS = {
    H2: { at: [['H', [-0.13, 0, 0]], ['H', [0.13, 0, 0]]], en: [[0, 1]] },
    O2: { at: [['O', [-0.17, 0, 0]], ['O', [0.17, 0, 0]]], en: [[0, 1]] },
    N2: { at: [['N', [-0.17, 0, 0]], ['N', [0.17, 0, 0]]], en: [[0, 1]] },
    Fe: { at: [['Fe', [0, 0, 0]]], en: [] },
    CO2: { at: [['C', [0, 0, 0]], ['O', [-0.31, 0, 0]], ['O', [0.31, 0, 0]]], en: [[0, 1], [0, 2]] },
    // Agua: 104,5° entre los dos enlaces O–H.
    H2O: { at: [['O', [0, 0.06, 0]], ['H', [-0.27 * sen(52.25), 0.06 - 0.27 * cos(52.25), 0]], ['H', [0.27 * sen(52.25), 0.06 - 0.27 * cos(52.25), 0]]], en: [[0, 1], [0, 2]] },
    // Metano: tetraedro (109,5°).
    CH4: { at: [['C', [0, 0, 0]], ['H', [s3, s3, s3]], ['H', [-s3, -s3, s3]], ['H', [-s3, s3, -s3]], ['H', [s3, -s3, -s3]]], en: [[0, 1], [0, 2], [0, 3], [0, 4]] },
    // Amoníaco: pirámide de base triangular (107° entre enlaces).
    NH3: { at: [['N', [0, 0.08, 0]]].concat([90, 210, 330].map(g => ['H', [0.251 * cos(g), 0.08 - 0.103, 0.251 * sen(g)]])), en: [[0, 1], [0, 2], [0, 3]] },
    // Agua oxigenada: los dos O–H no quedan en un mismo plano (112° entre ellos): solo se nota al girar.
    H2O2: { at: [['O', [-0.17, 0, 0]], ['O', [0.17, 0, 0]], ['H', [-0.22, 0.24 * cos(56), 0.24 * sen(56)]], ['H', [0.22, 0.24 * cos(56), -0.24 * sen(56)]]], en: [[0, 1], [0, 2], [1, 3]] },
    // Una unidad de Fe₂O₃: dos hierros con tres oxígenos alrededor.
    Fe2O3: { at: [['Fe', [-0.21, 0, 0]], ['Fe', [0.21, 0, 0]]].concat([90, 210, 330].map(g => ['O', [0, 0.33 * sen(g), 0.33 * cos(g)]])), en: [[0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4]] },
  };

  // Sitios en el plato: con dos sustancias, una columna para cada una; con una sola, repartida en el plato.
  const SITIOS2 = [[0.4, 0.42], [-0.42, 1.2], [-0.42, 0.42], [0.4, 1.2]].map(([z, y]) => [0, y, z]);
  const SITIOS1 = [[-0.5, 0.42, 0.3], [0.5, 0.42, 0.3], [0, 1.2, 0.05], [0, 0.42, -0.6]];
  const girarY = (p, g) => [p[0] * cos(g) + p[2] * sen(g), p[1], -p[0] * sen(g) + p[2] * cos(g)];
  const suma = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
  // Átomos y enlaces de un lado de la ecuación. Las moléculas se mecen un poco con t (periodo T_FIN: el lazo no salta).
  function lado(terminos, t) {
    const atomos = [], enlaces = [], grupos = [];
    terminos.forEach(({ f, n }, k) => {
      const dos = terminos.length > 1, x0 = dos ? (k ? 0.56 : -0.56) : 0;
      let alto = 0;
      for (let i = 0; i < n; i++) {
        const sitio = suma([x0, 0, 0], (dos ? SITIOS2 : SITIOS1)[i]), g = 35 + 70 * i + 40 * k + 14 * sen(360 * t / T_FIN + 90 * i), base = atomos.length;
        for (const [e, p] of FORMAS[f].at) atomos.push({ e, p: suma(sitio, girarY(p, g)) });
        for (const [i1, i2] of FORMAS[f].en) enlaces.push([base + i1, base + i2]);
        alto = Math.max(alto, sitio[1]);
      }
      grupos.push({ f, n, en: [x0 * 1.13, alto + 0.52, 0] });
    });
    return { atomos, enlaces, grupos };
  }
  const suave = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
  const dist2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
  // A qué átomo del producto va cada átomo del reactivo: uno a uno, del mismo elemento, el sitio libre más cercano.
  function destinos(de, a) {
    const libre = a.map(() => true);
    return de.map(x => {
      let mejor = -1;
      a.forEach((y, j) => { if (libre[j] && y.e === x.e && (mejor < 0 || dist2(x.p, y.p) < dist2(x.p, a[mejor].p))) mejor = j; });
      if (mejor >= 0) libre[mejor] = false;
      return mejor;
    });
  }
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);

  const guarda = new Map();
  function contar(caso, coefs) {
    const k = caso + coefs.join();
    if (!guarda.has(k)) guarda.set(k, motor().contar(CASOS[caso].ec, coefs));
    return guarda.get(k);
  }
  // Lo que miran los retos, sin ubicar ningún átomo.
  function medir(val) {
    const caso = CASOS[val.caso] ? val.caso : 'metano', C = CASOS[caso];
    const coefs = (C.fija ? [C.fija] : []).concat([val.a, val.b, val.c]);
    const r = contar(caso, coefs), [izq, der] = C.ec.split(' -> ').map(s => s.split(' + '));
    const sobranIzq = {}, sobranDer = {};
    for (const e of r.elementos) { const d = r.izq[e] - r.der[e]; if (d > 0) sobranIzq[e] = d; if (d < 0) sobranDer[e] = -d; }
    const s = l => l.reduce((x, y) => x + y, 0);
    return { caso, coefs, izq, der, cuenta: r, cuadra: r.balanceada, minima: r.balanceada && coefs.reduce(mcd) === 1,
      sobranIzq, sobranDer, masaIzq: r.masaIzq, masaDer: r.masaDer,
      unidadesIzq: s(coefs.slice(0, izq.length)), unidadesDer: s(coefs.slice(izq.length)) };
  }
  // Avance de la reacción (0 a 1): solo si cuadra.
  const avance = (cuadra, t) => (cuadra ? Math.max(0, Math.min(1, (t - T_INI) / (T_LLEGA - T_INI))) : 0);

  function escena(val) {
    const m = medir(val), t = Math.max(0, Math.min(T_FIN, Number(val.t) || 0)), C = CASOS[m.caso];
    const nI = m.izq.length, term = (l, d) => l.map((f, i) => ({ f, n: m.coefs[d + i] }));
    const A = lado(term(m.izq, 0), t), B = lado(term(m.der, nI), t), p = avance(m.cuadra, t);
    // Los que sobran: los últimos de cada elemento en el lado donde hay de más.
    const marcar = (atomos, sobran) => { const q = Object.assign({}, sobran); for (let i = atomos.length - 1; i >= 0; i--) { const e = atomos[i].e; atomos[i].sobra = q[e] > 0; if (q[e] > 0) q[e]--; } };
    marcar(A.atomos, m.sobranIzq); marcar(B.atomos, m.sobranDer);
    let izq = A.atomos, enlacesIzq = A.enlaces;
    if (p > 0) {
      const a = destinos(A.atomos, B.atomos), u = suave(p), s = Math.sin(Math.PI * u);
      izq = A.atomos.map((x, i) => {
        const y = B.atomos[a[i]].p, g = 137.5 * i;   // cada uno se abre hacia un lado distinto: no se atraviesan en fila
        return { e: x.e, sobra: false, p: [0, 1, 2].map(k => x.p[k] + (y[k] - x.p[k]) * u + s * [0.16 * cos(g), 0.22, 0.3 * sen(g)][k]) };
      });
      const inv = []; a.forEach((j, i) => { inv[j] = i; });
      enlacesIzq = p < 0.12 ? A.enlaces : p > 0.92 ? B.enlaces.map(([i, j]) => [inv[i], inv[j]]) : [];
    }
    const fase = !m.cuadra ? 'no cuadra' : p <= 0 ? 'antes' : p < 1 ? 'reacciona' : 'después';
    const letras = (C.fija ? [''] : []).concat(['a: ', 'b: ', 'c: ']);
    const rotulos = [];
    const pon = (plato, g, k, oculta) => rotulos.push({ plato, en: g.en, texto: `${letras[k]}${g.n} ${bonita(g.f)}`, color: 'c-f', oculta });
    A.grupos.forEach((g, i) => pon(0, g, i, p >= 0.12));
    B.grupos.forEach((g, i) => pon(0, g, nI + i, p <= 0.92));
    B.grupos.forEach((g, i) => pon(1, g, nI + i, false));
    const els = m.cuenta.elementos, tot = (l) => els.map(e => `${e} ${l[e]}`).join(' · ');
    rotulos.push({ plato: 0, en: [0, -0.3, R_PLATO], texto: tot(m.cuenta.izq), color: null, oculta: false }, { plato: 1, en: [0, -0.3, R_PLATO], texto: tot(m.cuenta.der), color: null, oculta: false });
    // La balanza: baja el lado que tiene más masa, hasta GRADOS_MAX.
    const dm = m.masaIzq - m.masaDer, inclina = Math.abs(dm) < 1e-9 ? 0 : GRADOS_MAX * Math.tanh(dm / 40);
    const ec = m.izq.map((f, i) => `${m.coefs[i]} ${bonita(f)}`).join(' + ') + ' → ' + m.der.map((f, i) => `${m.coefs[nI + i]} ${bonita(f)}`).join(' + ');
    const alt = `Una balanza con moléculas en 3D, junto a ${C.lugar}: ${ec}. A la izquierda, ${tot(m.cuenta.izq)}; a la derecha, ${tot(m.cuenta.der)}. `
      + (m.cuadra ? { antes: 'Los átomos cuadran y la balanza está a nivel.', reacciona: 'Los átomos de la izquierda se reacomodan sin perderse; la balanza sigue a nivel.', 'después': 'Las dos bandejas quedaron iguales, y la balanza sigue a nivel.' }[fase]
        : `No cuadra: la balanza baja del lado ${dm > 0 ? 'izquierdo' : 'derecho'} y los átomos sin pareja llevan un halo.`);
    return Object.assign(m, { fase, avance: p, inclina, ecuacion: ec, datos: {
      escena: m.caso, caso: m.caso, t, elementos: els, radios: RADIO, inclina, avance: p, cuadra: m.cuadra,
      platos: [{ atomos: izq, enlaces: enlacesIzq }, { atomos: B.atomos, enlaces: B.enlaces }], rotulos, alt,
    } });
  }

  return { escena, medir, avance, destinos, CASOS, FORMAS, RADIO, NMAX, T_INI, T_LLEGA, T_FIN, X_PLATO, R_PLATO, GRADOS_MAX, bonita };
});
