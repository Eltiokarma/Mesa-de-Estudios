/*
 * Motor de la mesa «Del alimento a su molécula» (Mesa 7, 22 dic 2026). Sin DOM. Ubica en nanómetros las unidades de seis
 * moléculas y mide su largo L. Las formas son simplificadas (un hexágono por glucosa, una bola por aminoácido, sin los H),
 * pero las medidas de cada hélice y de cada cadena son las de los libros:
 *   almidón (amilosa): 6 glucosas por vuelta, 0,8 nm por vuelta · celulosa: recta, 0,515 nm por glucosa, cada una girada 180°
 *   hélice α: 3,6 aminoácidos por vuelta, 0,54 nm por vuelta · ADN B: 10,5 pares por vuelta, 0,34 nm por par, 2 nm de ancho
 *   cadena de ácido graso: C–C 0,154 nm y 112°; doble cis en C9: C=C 0,134 nm y 124°.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Biomoleculas3d = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const G = Math.PI / 180, CASOS = ['almidon', 'celulosa', 'proteina', 'saturada', 'insaturada', 'adn'];
  const HELICE = { almidon: { porVuelta: 6, paso: 0.8, R: 0.42 }, proteina: { porVuelta: 3.6, paso: 0.54, R: 0.23 }, adn: { porVuelta: 10.5, paso: 3.57, R: 1 } };
  const CELULOSA = 0.515, SEP = 0.8, SECUENCIA = 'ATGCCGTAAGCTTGCATCGA', PAR = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const suave = x => { const y = Math.max(0, Math.min(1, x)); return y * y * (3 - 2 * y); };
  // De 0 (sin armar) a 1 (armada): se arma entre 0,3 s y 3,8 s y queda quieta hasta los 6 s.
  const armado = t => (t === undefined ? 1 : Math.max(0, Math.min(1, (t - 0.3) / 3.5)));
  // Hélice de n puntos con radio R·a. Al enrollarse se acorta, porque la distancia entre vecinos no cambia.
  // Sentido (y sube, z hacia quien mira): la hélice α gira a la derecha (dextrógira); la de la amilosa, a la izquierda.
  function helice(tipo, n, a = 1) {
    const h = HELICE[tipo], sube = h.paso / h.porVuelta, g = 360 / h.porVuelta * G, cuerda = 2 * h.R * Math.sin(g / 2);
    const b2 = sube * sube + cuerda * cuerda, dy = Math.sqrt(b2 - cuerda * cuerda * a * a);
    const mano = tipo === 'almidon' ? 1 : -1;
    return Array.from({ length: n }, (_, i) => [h.R * a * Math.cos(g * i), dy * i, mano * h.R * a * Math.sin(g * i)]);
  }
  // Cadena de carbonos en el plano (x, y), que baja desde el origen. Con el doble cis, las dos vueltas junto a él van al mismo lado.
  function cadena(n, cis) {
    const p = [[0, 0]]; let dir = 34, signo = -1;
    for (let i = 1; i < n; i++) {               // enlace entre el carbono i y el i + 1
      const L = cis && i === 9 ? 0.134 : 0.154, q = p[p.length - 1];
      p.push([q[0] + L * Math.sin(dir * G), q[1] - L * Math.cos(dir * G)]);
      const junto = cis && (i === 8 || i === 9);
      dir += signo * (junto ? 56 : 68);
      if (!(cis && i === 8)) signo = -signo;
    }
    return p;
  }
  const punta = p => Math.hypot(p[p.length - 1][0] - p[0][0], p[p.length - 1][1] - p[0][1]);
  // Ángulo entre el eje de la cadena antes del doble y después.
  function doblez(p) {
    const e = (i, j) => Math.atan2(p[j][0] - p[i][0], -(p[j][1] - p[i][1])) / G;
    return Math.abs(e(0, 6) - e(9, 11));
  }

  function escena({ caso, n, t }) {
    const a = armado(t), bolas = [], anillos = [], tubos = [], cintas = [];
    let L, vueltas = null, dobla = 0, alto, ancho = 1;
    const bola = (id, en, r, color, tam = 1) => bolas.push({ id, en, r, color, tam });
    const tubo = (de, hasta, r, color, tam = 1) => tubos.push({ de, a: hasta, r, color, tam });
    const medio = (p, q) => p.map((x, i) => (x + q[i]) / 2);
    const sale = i => suave(a * n - i);          // la unidad i de una cadena que crece
    if (caso === 'almidon') {
      const p = helice(caso, n), g = 60 * G; L = n * 0.8 / 6; vueltas = n / 6; alto = L; ancho = 1.4;
      p.forEach((c, i) => {
        const s = sale(i), u = [Math.cos(g * i), 0, Math.sin(g * i)];
        anillos.push({ en: c, normal: u, hacia: [0, 1, 0], tam: s }); bola(`k${i}`, [c[0] + u[0] * 0.2, c[1] + 0.05, c[2] + u[2] * 0.2], 0.06, 'brazo', s);
        if (i) bola(`o${i}`, medio(p[i - 1], c), 0.075, 'une', s);
      });
    } else if (caso === 'celulosa') {
      L = n * CELULOSA; alto = L; ancho = 2;
      for (let j = -1; j <= 1; j++) for (let i = 0; i < n; i++) {
        const c = [j * SEP, i * CELULOSA, 0], lado = i % 2 ? -1 : 1, s = sale(i);
        anillos.push({ en: c, normal: [0, 0, 1], hacia: [0, 1, 0], tam: s }); bola(`k${j}_${i}`, [c[0] + lado * 0.24, c[1] + 0.1, 0.1 * lado], 0.06, 'brazo', s);
        if (i) bola(`o${j}_${i}`, [c[0], c[1] - CELULOSA / 2, 0], 0.075, 'une', s);
        if (j < 1) for (const m of [0.38, 0.5, 0.62]) bola(`h${j}_${i}_${m}`, [c[0] + m * SEP, c[1] - 0.08, 0], 0.025, 'puente', s);
      }
    } else if (caso === 'proteina') {
      const plega = 0.85 + 0.15 * suave(a), p = helice(caso, n, plega), sube = p[1][1]; L = n * sube; vueltas = n / 3.6; alto = n * helice(caso, 2, 0.85)[1][1];
      p.forEach((c, i) => {
        bola(`u${i}`, c, 0.085, 'unidad'); const q = Math.hypot(c[0], c[2]) || 1;
        bola(`r${i}`, [c[0] * (1 + 0.15 / q), c[1], c[2] * (1 + 0.15 / q)], 0.055, 'brazo');
        if (i) tubo(p[i - 1], c, 0.035, 'une');
        if (i >= 4) for (const m of [0.3, 0.5, 0.7]) bola(`h${i}_${m}`, c.map((x, j) => x + (p[i - 4][j] - x) * m), 0.022, 'puente', suave(5 * a - 4));
      });
    } else if (caso === 'adn') {
      const giro = suave(a) * 360 / 10.5 * G, hebras = [[], []]; L = n * 0.34; vueltas = n / 10.5 * suave(a); alto = L; ancho = 2;
      for (let i = 0; i < n; i++) {
        // Las dos hebras no quedan enfrentadas: 150° entre ellas dejan un surco ancho y uno angosto. El ADN B es
        // dextrógiro: al subir, la hebra gira de +x hacia −z (regla de la mano derecha sobre el eje y).
        const y = i * 0.34, P = [0, 150].map(d => [Math.cos(giro * i + d * G), y, -Math.sin(giro * i + d * G)]), b = SECUENCIA[i % 20], m = medio(P[0], P[1]);
        P.forEach((q, j) => { hebras[j].push(q); bola(`f${j}_${i}`, q, 0.1, 'hebra'); });
        tubo(P[0], m, 0.07, `base${b}`); tubo(m, P[1], 0.07, `base${PAR[b]}`);
      }
      cintas.push(...hebras);
    } else {
      const cis = caso === 'insaturada', p = cadena(n, cis); L = punta(p); dobla = cis ? doblez(p) : 0; alto = 0.2 + Math.max(...p.map(q => -q[1])); ancho = 1.3;
      // Dos grasas: la de atrás se acerca hasta 0,5 nm. En cada una, tres cadenas cuelgan del glicerol, separadas 0,5 nm.
      for (const [m, z] of [[0, 0], [1, -0.5 - 1.2 * (1 - suave(a))]]) {
        for (let j = -1; j <= 1; j++) {
          const w = (cis ? 90 * j : 0) * G, x0 = j * 0.5, y0 = alto - 0.3;
          const c = p.map(q => [x0 + q[0] * Math.cos(w), y0 + q[1], z + q[0] * Math.sin(w)]), g = [x0, alto, z], o = [x0, alto - 0.15, z];
          bola(`g${m}${j}`, g, 0.085, 'glicerol'); if (j < 1) tubo(g, [x0 + 0.5, alto, z], 0.035, 'glicerol');
          bola(`o${m}${j}`, o, 0.075, 'une'); tubo(g, o, 0.03, 'une'); tubo(o, c[0], 0.03, 'une');
          c.forEach((q, i) => { const d = cis && (i === 8 || i === 9); bola(`c${m}${j}_${i}`, q, 0.07, d ? 'doble' : 'unidad'); if (i) tubo(c[i - 1], q, cis && i === 9 ? 0.055 : 0.03, cis && i === 9 ? 'doble' : 'cadena'); });
        }
      }
    }
    const k = Math.min(3.5 / alto, 1.9 / ancho);
    return { caso, n, a, L, vueltas, dobla, datos: { escena: caso, caso, n, k, alto, L, bolas, anillos, tubos, cintas, listo: a >= 1 } };
  }
  return { CASOS, HELICE, escena, helice, cadena, punta, doblez, armado };
});
