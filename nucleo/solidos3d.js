/*
 * Sólidos en 3D (ronda 4, 15 nov 2026): las cuentas de las piezas vivas de geometría (geo-simetria-3d, geo-espacio-3d,
 * geo-poliedro-3d, geo-revolucion-3d y geo-cubitos-3d). Sin DOM ni three.js, para que todo tenga pruebas (regla 1):
 * la pieza solo dibuja lo que este módulo calcula. Funciona en el navegador (window.Solidos3D) y en Node.
 *
 *   poliedro(id) → { id, nombre, vertices: [[x, y, z]], caras: [[índices en orden, vistos desde afuera]] }
 *                  centrado en el promedio de sus vértices; el eje y apunta hacia arriba.
 *   conteo(poli) → { C, V, A }               aristas(poli) → [[i, j]]
 *   familia(tipo, n) → poliedro              prisma, pirámide o bipirámide con base de n lados (3 a 12), mismas proporciones
 *   vertice(n, m, s) → { piezas, rayos, suma, hueco, cierra, cerrado, solido }   m polígonos de n lados en un vértice,
 *                                            doblados en una fracción s (0: planos con su hueco; 1: el hueco cerrado)
 *   solidoDeVertice(n, m) → el poliedro regular de ese vértice (arista 1), con su ápice en el origen como el vértice cerrado
 *   reflejar(p, normal)                      reflejo de p en el plano por el origen con esa normal
 *   normalDe(inclinacion, giro)              normal unitaria (grados): se inclina desde la vertical y gira alrededor de ella
 *   esPlanoSimetria(poli, normal) → bool     el reflejo del sólido coincide con él (como conjunto de vértices)
 *   planosSimetria(poli) → [normales]        todos sus planos de simetría (pasan por el centro)
 *   apoyar(poli) → el sólido girado con una cara en el piso (para el desarrollo)
 *   desarrollo(poli, t) → { caras: [[puntos]], raiz }   t = 0: el desarrollo plano; t = 1: el sólido armado
 *   region(id, d) → { perfil: [[r, y]], area, rc, yc, nombre }   (rc, yc: centroide de la región)   región del plano meridiano a distancia d del eje
 *   revolucion(id, d, grados) → { volumen, completo, solido, ... }   Pappus-Guldin: V = área · ángulo · rc
 *   tresPiramides(a, b, c) → las tres pirámides de cúspide común que llenan una caja, con su volumen
 *   volumen(poli) → volumen de un poliedro convexo
 *   cubitos(n) → [{ p: [i, j, k], pintadas: [caras], clase }]   cubo de lado n pintado por fuera
 *   porClase(n) → { 3, 2, 1, 0 }             cuántos cubitos tienen 3, 2, 1 y 0 caras pintadas
 *   varilla(a, L, giro) → A, B, H, sombra, altura (la varilla AB apoyada en el piso, su sombra AH y su ángulo a)
 *   diedro(phi, p) → P en una cara, su pie H en el plano de la otra, PH y si H cae dentro de la cara
 *   proyectar(p, vista) → [x, y, profundidad]   para los respaldos planos (SVG) de las piezas
 *   cortar(poli, cortes) → { vertices, caras, nuevas: [bool por cara], planos }   (Mesa 1.0, dic 2026)
 *                  cortes = { [vértice]: q }: rebana ese vértice con el plano que pasa por los puntos de sus aristas a la
 *                  fracción q (0 < q ≤ 1/2) de su largo, medida desde el vértice; con q = 1/2 los cortes vecinos se tocan
 *   ordenEsquinas(poli) → [vértices]          en qué orden se cortan (los de adelante y arriba primero, en la vista 3D)
 *   recortar(id, k, q) → el poliedro id con sus k primeras esquinas cortadas a la fracción q, con su conteo
 *   posicionRectas(P, u, Q, v) → { tipo: 'secantes' | 'paralelas' | 'cruzadas' | 'coinciden', angulo, distancia, enR, enS }
 *                                dos rectas (punto y dirección): su posición, el ángulo que forman (0° a 90°; el de las
 *                                cruzadas, trasladando una), la distancia y los extremos del segmento más corto
 *   aula(sit, a, b, c) → una situación de rectas y planos en un aula ABCD-EFGH (piso ABCD, E encima de A) de largo
 *                        AB = a, ancho AD = b y alto AE = c; sit en AULA: secantes, paralelas, cruzadas, perpendicular,
 *                        proyeccion, tres, diedro (mesa «Rectas y planos en el aula» de geometria-del-espacio)
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Solidos3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const largo = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const centro = ps => por(ps.reduce(suma, [0, 0, 0]), 1 / ps.length);
  const limpio = x => (Math.abs(x) < 1e-12 ? 0 : x);
  const FI = (1 + Math.sqrt(5)) / 2;

  // ---------- Poliedros ----------
  // Caras de un conjunto convexo de puntos: planos por tres vértices que dejan a todos los demás de un lado.
  function casco(V) {
    const caras = [], vistos = [];
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) for (let k = j + 1; k < V.length; k++) {
      let n = cruz(resta(V[j], V[i]), resta(V[k], V[i]));
      if (largo(n) < 1e-9) continue;
      n = unit(n);
      let d = punto(n, V[i]), mas = 0, menos = 0;
      for (const P of V) { const s = punto(n, P) - d; if (s > 1e-7) mas++; else if (s < -1e-7) menos++; }
      if (mas && menos) continue;
      if (mas) { n = por(n, -1); d = -d; }                                  // la normal mira hacia afuera
      if (vistos.some(m => punto(m, n) > 1 - 1e-9)) continue;
      vistos.push(n);
      const en = V.map((P, q) => q).filter(q => Math.abs(punto(n, V[q]) - d) < 1e-7);
      const c = centro(en.map(q => V[q])), u = unit(resta(V[en[0]], c)), w = cruz(n, u);
      en.sort((p, q) => Math.atan2(punto(resta(V[p], c), w), punto(resta(V[p], c), u)) - Math.atan2(punto(resta(V[q], c), w), punto(resta(V[q], c), u)));
      caras.push(en);
    }
    return caras;
  }
  const anillo = (n, R, y, fase = 0) => Array.from({ length: n }, (_, k) => { const a = fase + 2 * Math.PI * k / n; return [R * Math.sin(a), y, R * Math.cos(a)]; });
  // R: radio de la circunferencia de la base (vértices a θ = 360°·k/n, el primero hacia el frente, +z).
  const RADIO = n => 1 / (2 * Math.sin(Math.PI / n));
  const CATALOGO = {
    tetraedro: { nombre: 'tetraedro regular', v: () => [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(p => por(p, 0.75)) },
    cubo: { nombre: 'cubo', v: () => { const v = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x, y, z]); return v; } },
    octaedro: { nombre: 'octaedro regular', v: () => [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(p => por(p, 1.4)) },
    dodecaedro: { nombre: 'dodecaedro regular', v: () => {
      const v = [];
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x, y, z]);
      for (const a of [-1, 1]) for (const b of [-1, 1]) v.push([0, a / FI, b * FI], [a / FI, b * FI, 0], [a * FI, 0, b / FI]);
      return v.map(p => por(p, 0.8));
    } },
    icosaedro: { nombre: 'icosaedro regular', v: () => {
      const v = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) v.push([0, a, b * FI], [a, b * FI, 0], [a * FI, 0, b]);
      return v.map(p => por(p, 0.75));
    } },
    // Caja de tres medidas distintas (ortoedro) y prisma de base cuadrada que no es cubo.
    ortoedro: { nombre: 'ortoedro de 3 · 2 · 1,4', v: () => { const v = []; for (const x of [-1.5, 1.5]) for (const y of [-0.7, 0.7]) for (const z of [-1, 1]) v.push([x, y, z]); return v; } },
    'prisma-4': { nombre: 'prisma de base cuadrada', v: () => { const v = []; for (const x of [-0.9, 0.9]) for (const y of [-1.4, 1.4]) for (const z of [-0.9, 0.9]) v.push([x, y, z]); return v; } },
  };
  for (const n of [3, 5, 6]) CATALOGO[`prisma-${n}`] = { nombre: `prisma ${['', '', '', 'triangular', '', 'pentagonal', 'hexagonal'][n]} regular`,
    v: () => { const R = 1.5 * RADIO(n) * (n === 3 ? 1.1 : n === 6 ? 0.6 : 0.8); return anillo(n, R, -1).concat(anillo(n, R, 1)); } };
  for (const n of [3, 4, 5, 6]) CATALOGO[`piramide-${n}`] = { nombre: `pirámide ${['', '', '', 'triangular', 'cuadrangular', 'pentagonal', 'hexagonal'][n]} regular`,
    v: () => { const R = n === 3 ? 1.5 : 1.35; return anillo(n, R, -1).concat([[0, n === 3 ? 0.8 : 1.4, 0]]); } };

  function poliedro(id) {
    const c = CATALOGO[id];
    if (!c) throw new Error(`poliedro desconocido: ${id}`);
    const v0 = c.v(), g = centro(v0), vertices = v0.map(p => resta(p, g).map(limpio));
    return { id, nombre: c.nombre, vertices, caras: casco(vertices) };
  }
  function aristas(poli) {
    const vistas = new Set(), lista = [];
    for (const f of poli.caras) for (let k = 0; k < f.length; k++) {
      const a = f[k], b = f[(k + 1) % f.length], clave = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!vistas.has(clave)) { vistas.add(clave); lista.push(a < b ? [a, b] : [b, a]); }
    }
    return lista;
  }
  const conteo = poli => ({ C: poli.caras.length, V: poli.vertices.length, A: aristas(poli).length });

  // ---------- Familias con base de n lados (los juegos de Poliedros, 15 dic 2026) ----------
  // Las mismas proporciones para todo n, para que al cambiar los lados de la base el sólido no salte de tamaño: base en
  // una circunferencia de radio 1,5 (1,6 en pirámides y bipirámides) y el primer vértice hacia el frente (+z).
  const BASE_NOM = { 3: 'triangular', 4: 'cuadrada', 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octogonal', 9: 'nonagonal', 10: 'decagonal', 12: 'dodecagonal' };
  const FAMILIAS = {
    prisma: { nombre: 'prisma', v: n => anillo(n, 1.5, -1.1).concat(anillo(n, 1.5, 1.1)) },
    piramide: { nombre: 'pirámide', v: n => anillo(n, 1.6, -1.1).concat([[0, 1.5, 0]]) },
    bipiramide: { nombre: 'bipirámide', v: n => anillo(n, 1.6, 0).concat([[0, 1.7, 0], [0, -1.7, 0]]) },
  };
  function familia(tipo, n) {
    const F = FAMILIAS[tipo];
    if (!F || !(n >= 3 && n <= 12 && Number.isInteger(n))) throw new Error(`familia desconocida: ${tipo} ${n}`);
    const v0 = F.v(n), g = centro(v0), vertices = v0.map(p => resta(p, g).map(limpio));
    return { id: `${tipo}-${n}`, nombre: `${F.nombre} ${BASE_NOM[n] ? `de base ${BASE_NOM[n]}` : `con base de ${n} lados`}`, vertices, caras: casco(vertices) };
  }

  // ---------- Polígonos regulares alrededor de un vértice, que se doblan en punta ----------
  // m polígonos regulares de n lados (lado 1) con un vértice común O en el origen. El lado de cada pieza sale de O por
  // un rayo; el rayo k forma un ángulo φ con la vertical hacia abajo y gira θk alrededor de ella (θ = 0: hacia el
  // frente, +z). Dos rayos vecinos forman siempre el ángulo interior α del polígono:
  //   cos α = cos²φ + sen²φ · cos β   (β: el giro entre rayos vecinos)
  // Planos (φ = 90°) β = α y entre la primera pieza y la última queda un hueco de 360° − m·α, al frente. Al doblar
  // (s de 0 a 1), φ baja hasta φc, donde β = 360°/m y el hueco se cierra: sen²φc = (1 − cos α) / (1 − cos(360°/m)).
  // Solo se puede si m·α < 360°; si no, las piezas quedan planas (cierra: false).
  function vertice(n, m, s = 0) {
    const al = Math.PI * (n - 2) / n, total = m * al, cierra = total < 2 * Math.PI - 1e-9;
    let fi = Math.PI / 2;
    if (cierra) {
      const fc = Math.asin(Math.sqrt((1 - Math.cos(al)) / (1 - Math.cos(2 * Math.PI / m))));
      fi = Math.PI / 2 - Math.max(0, Math.min(1, s)) * (Math.PI / 2 - fc);
    }
    const sf = Math.sin(fi), cf = Math.cos(fi);
    const be = Math.abs(sf) < 1e-12 ? al : Math.acos(Math.max(-1, Math.min(1, (Math.cos(al) - cf * cf) / (sf * sf))));
    const hueco = 2 * Math.PI - m * be, th0 = hueco / 2;
    const rayos = Array.from({ length: m + 1 }, (_, k) => { const t = th0 + k * be; return [sf * Math.sin(t), -cf, sf * Math.cos(t)].map(limpio); });
    const piezas = [];
    for (let k = 0; k < m; k++) {
      const e1 = unit(rayos[k]), e2 = unit(resta(rayos[k + 1], por(e1, punto(rayos[k + 1], e1))));
      let p = [0, 0, 0];
      const f = [p];
      for (let j = 0; j < n - 1; j++) { const d = 2 * Math.PI * j / n; p = suma(p, suma(por(e1, Math.cos(d)), por(e2, Math.sin(d)))); f.push(p.map(limpio)); }
      piezas.push(f);
    }
    const g = x => x * 180 / Math.PI;
    return { n, m, s, piezas, rayos, suma: g(total), hueco: cierra ? Math.max(0, g(hueco)) : 0, cierra, cerrado: cierra && s >= 1,
      solido: cierra ? REGULAR_DE[`${n},${m}`] || null : null };
  }
  // El poliedro regular que arman m polígonos de n lados en cada vértice.
  const REGULAR_DE = { '3,3': 'tetraedro', '4,3': 'cubo', '3,4': 'octaedro', '5,3': 'dodecaedro', '3,5': 'icosaedro' };
  // Ese poliedro regular, de arista 1, colocado como el vértice cerrado: su vértice `apice` en el origen, el resto
  // hacia abajo y una arista sobre el rayo de θ = 0 (el frente). Así las piezas cerradas son sus caras de ese vértice.
  function solidoDeVertice(n, m) {
    const id = REGULAR_DE[`${n},${m}`];
    if (!id) return null;
    const P = poliedro(id), V = P.vertices, ar = aristas(P), L = largo(resta(V[ar[0][0]], V[ar[0][1]]));
    let W = V.map(p => por(p, 1 / L));
    // El vértice 0 hacia arriba (+y) y después al origen.
    const u = unit(W[0]), arriba = [0, 1, 0], eje = cruz(u, arriba), se = largo(eje);
    if (se > 1e-12) { const e = por(eje, 1 / se), th = Math.atan2(se, punto(u, arriba)); W = W.map(p => rotar(p, [0, 0, 0], e, th)); }
    else if (punto(u, arriba) < 0) W = W.map(p => [p[0], -p[1], -p[2]]);
    const a0 = W[0];
    W = W.map(p => resta(p, a0));
    // Un vecino del ápice hacia el frente.
    const vec = ar.filter(([a, b]) => a === 0 || b === 0).map(([a, b]) => (a === 0 ? b : a))[0], q = W[vec];
    const giro = Math.atan2(q[0], q[2]);
    W = W.map(p => rotar(p, [0, 0, 0], [0, 1, 0], -giro).map(limpio));
    return { id, nombre: P.nombre, vertices: W, caras: P.caras, apice: 0 };
  }

  // ---------- Simetría ----------
  function normalDe(inclinacion, giro) {
    const t = rad(inclinacion), f = rad(giro);
    return [Math.sin(t) * Math.sin(f), Math.cos(t), Math.sin(t) * Math.cos(f)].map(limpio);
  }
  const reflejar = (p, normal) => { const n = unit(normal); return resta(p, por(n, 2 * punto(n, p))); };
  const coincide = (A, B) => A.every(P => B.some(Q => largo(resta(P, Q)) < 1e-6));
  const esPlanoSimetria = (poli, normal) => coincide(poli.vertices.map(p => reflejar(p, normal)), poli.vertices);
  function planosSimetria(poli) {
    const V = poli.vertices, hallados = [];
    const probar = n => {
      if (largo(n) < 1e-9) return;
      const u = unit(n);
      if (hallados.some(h => Math.abs(Math.abs(punto(h, u)) - 1) < 1e-9)) return;
      if (esPlanoSimetria(poli, u)) hallados.push(u);
    };
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
      if (Math.abs(largo(V[i]) - largo(V[j])) < 1e-6) probar(resta(V[i], V[j]));     // plano mediador de ViVj
      probar(cruz(V[i], V[j]));                                                      // plano por el centro, Vi y Vj
    }
    return hallados;
  }

  // ---------- Desarrollo que se pliega ----------
  // Rotación de p alrededor de la recta que pasa por a con dirección u (unitaria), en un ángulo th (Rodrigues).
  function rotar(p, a, u, th) {
    const v = resta(p, a), c = Math.cos(th), s = Math.sin(th);
    return suma(a, suma(suma(por(v, c), por(cruz(u, v), s)), por(u, punto(u, v) * (1 - c))));
  }
  const normalCara = (V, f) => unit(cruz(resta(V[f[1]], V[f[0]]), resta(V[f[2]], V[f[0]])));
  // Árbol de caras desde la de abajo (recorrido a lo ancho): cada cara cuelga de su madre por la arista que comparten.
  function arbol(poli) {
    const V = poli.vertices, F = poli.caras;
    const raiz = F.map((f, k) => k).sort((a, b) => centro(F[a].map(q => V[q]))[1] - centro(F[b].map(q => V[q]))[1])[0];
    const madre = { [raiz]: null }, orden = [raiz];
    for (let q = 0; q < orden.length; q++) {
      const m = orden[q], fm = F[m];
      for (let k = 0; k < fm.length; k++) {
        const a = fm[k], b = fm[(k + 1) % fm.length];
        F.forEach((f, h) => {
          if (h in madre) return;
          if (f.includes(a) && f.includes(b)) { madre[h] = { de: m, a, b }; orden.push(h); }
        });
      }
    }
    // Ángulo de bisagra: girar la cara hija alrededor de la arista hasta que su normal sea la de la madre.
    for (const h of orden.slice(1)) {
      const { de, a, b } = madre[h], u = unit(resta(V[b], V[a])), nh = normalCara(V, F[h]), nm = normalCara(V, F[de]);
      const ang = Math.acos(Math.max(-1, Math.min(1, punto(nh, nm))));
      const ok = s => punto(unit(resta(rotar(suma(V[a], nh), V[a], u, s * ang), V[a])), nm) > 1 - 1e-6;
      madre[h].ang = ok(1) ? ang : -ang;
      madre[h].u = u;
    }
    return { raiz, madre, orden };
  }
  // El mismo sólido girado para que su cara de más abajo quede apoyada en el piso (normal hacia −y): así el desarrollo
  // se abre sobre la mesa. Los tetraedros, octaedros y demás regulares del catálogo no traen una cara horizontal.
  function apoyar(poli) {
    const V = poli.vertices, F = poli.caras;
    const k = F.map((f, q) => q).sort((a, b) => centro(F[a].map(q => V[q]))[1] - centro(F[b].map(q => V[q]))[1])[0];
    const n = normalCara(V, F[k]), abajo = [0, -1, 0], eje = cruz(n, abajo), s = largo(eje), c = punto(n, abajo);
    if (s < 1e-12) return poli;
    const u = por(eje, 1 / s), th = Math.atan2(s, c);
    return Object.assign({}, poli, { vertices: V.map(p => rotar(p, [0, 0, 0], u, th).map(limpio)) });
  }
  function desarrollo(poli, t) {
    const V = poli.vertices, F = poli.caras, ar = arbol(poli), abierto = 1 - Math.max(0, Math.min(1, t));
    // Cada cara: primero gira en su bisagra (en las coordenadas del sólido armado) y después hereda lo de su madre.
    const transf = { [ar.raiz]: p => p };
    for (const h of ar.orden.slice(1)) {
      const m = ar.madre[h], T = transf[m.de];
      transf[h] = p => T(rotar(p, V[m.a], m.u, abierto * m.ang));
    }
    return { raiz: ar.raiz, caras: F.map((f, k) => f.map(q => transf[k](V[q]))) };
  }

  // ---------- Sólidos de revolución (eje vertical; r es la distancia al eje) ----------
  const REGIONES = {
    rectangulo: { nombre: 'rectángulo', area: 2, rc: 0.5, yc: 0, perfil: d => [[d, -1], [d + 1, -1], [d + 1, 1], [d, 1]] },
    triangulo: { nombre: 'triángulo', area: 1, rc: 1 / 3, yc: -1 / 3, perfil: d => [[d, -1], [d + 1, -1], [d, 1]] },
    semicirculo: { nombre: 'semicírculo', area: Math.PI / 2, rc: 4 / (3 * Math.PI), yc: 0,
      perfil: d => Array.from({ length: 25 }, (_, k) => { const a = Math.PI * k / 24; return [d + Math.sin(a), Math.cos(a)]; }) },
    circulo: { nombre: 'círculo', area: Math.PI * 0.36, rc: 0.6, yc: 0,
      perfil: d => Array.from({ length: 32 }, (_, k) => { const a = 2 * Math.PI * k / 32; return [d + 0.6 + 0.6 * Math.cos(a), 0.6 * Math.sin(a)]; }) },
  };
  // Qué sólido barre la región al dar la vuelta entera.
  const SOLIDO = {
    rectangulo: d => (d === 0 ? 'cilindro' : 'cilindro hueco'),
    triangulo: d => (d === 0 ? 'cono' : 'cilindro con hueco de cono'),
    semicirculo: d => (d === 0 ? 'esfera' : 'anillo de media esfera'),
    circulo: d => (d === 0 ? 'toro sin agujero' : 'toro'),
  };
  function region(id, d) {
    const R = REGIONES[id];
    if (!R) throw new Error(`región desconocida: ${id}`);
    return { id, nombre: R.nombre, perfil: R.perfil(d), area: R.area, rc: d + R.rc, yc: R.yc };
  }
  function revolucion(id, d, grados) {
    const g = region(id, d), th = rad(grados);
    return Object.assign(g, { grados, volumen: g.area * g.rc * th, completo: 2 * Math.PI * g.area * g.rc,
      recorrido: g.rc * th, solido: SOLIDO[id](d), entero: grados >= 360 });
  }

  // ---------- Tres pirámides que llenan una caja ----------
  // Volumen de un poliedro convexo: tetraedros desde su primer vértice hasta cada triángulo de sus caras.
  function volumen(poli) {
    const V = poli.vertices, O = V[0];
    let vol = 0;
    for (const f of poli.caras) for (let k = 1; k + 1 < f.length; k++) vol += punto(resta(V[f[0]], O), cruz(resta(V[f[k]], O), resta(V[f[k + 1]], O))) / 6;
    return Math.abs(vol);
  }
  // Caja de lados a (x), b (y), c (z) centrada en el origen. Las tres pirámides comparten la cúspide en la esquina
  // (−a/2, −b/2, −c/2) y tienen por base las tres caras que no la tocan (x = a/2, y = b/2, z = c/2).
  function tresPiramides(a, b, c) {
    const A = [-a / 2, -b / 2, -c / 2], h = [a / 2, b / 2, c / 2], ejes = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
    const piezas = ejes.map(([i, j, k]) => {
      const base = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => { const p = [0, 0, 0]; p[i] = h[i]; p[j] = u * h[j]; p[k] = w * h[k]; return p; });
      const vertices = [A, ...base].map(p => p.map(limpio)), poli = { vertices, caras: casco(vertices) };
      return { vertices, caras: poli.caras, volumen: volumen(poli), base: centro(base), altura: [a, b, c][i] };
    });
    return { piezas, caja: a * b * c, cuspide: A };
  }

  // ---------- Cubo pintado ----------
  function cubitos(n) {
    const lista = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      const pintadas = [];
      if (i === 0) pintadas.push('-x'); if (i === n - 1) pintadas.push('+x');
      if (j === 0) pintadas.push('-y'); if (j === n - 1) pintadas.push('+y');
      if (k === 0) pintadas.push('-z'); if (k === n - 1) pintadas.push('+z');
      lista.push({ p: [i, j, k], pintadas, clase: pintadas.length });
    }
    return lista;
  }
  function porClase(n) {
    const c = { 3: 0, 2: 0, 1: 0, 0: 0 };
    for (const q of cubitos(n)) c[q.clase]++;
    return c;
  }

  // ---------- Rectas y planos ----------
  // Varilla de largo L apoyada en A (origen, en el piso y = 0), a «a» grados del piso, girada «giro» grados.
  function varilla(a, L, giro) {
    const t = rad(a), g = rad(giro || 0);
    const B = [L * Math.cos(t) * Math.sin(g), L * Math.sin(t), L * Math.cos(t) * Math.cos(g)].map(limpio), H = [B[0], 0, B[2]];
    return { A: [0, 0, 0], B, H, sombra: Math.hypot(H[0], H[2]), altura: B[1], largo: L, angulo: a };
  }
  // Diedro de arista en el eje x: una cara es el piso (z ≥ 0) y la otra se abre phi grados. P está en la segunda cara,
  // a p de la arista; H es su pie en el plano del piso. Si phi > 90°, H cae fuera de la cara del piso (z < 0).
  function diedro(phi, p) {
    const f = rad(phi), u = [0, Math.sin(f), Math.cos(f)].map(limpio), P = por(u, p);
    const H = [0, 0, limpio(P[2])];
    return { u, P, H, O: [0, 0, 0], PH: P[1], aArista: p, dentro: H[2] >= -1e-9, angulo: phi };
  }

  // ---------- Cortar esquinas (Mesa 1.0, dic 2026) ----------
  // Cada corte es un semiespacio n·p ≤ d. El sólido cortado es la intersección: se recorta cara por cara (cada polígono
  // con el semiespacio, Sutherland–Hodgman) y los puntos que quedan sobre el plano forman la tapa, la cara nueva. Así no
  // se rehace el casco (con el dodecaedro, 20 cortes de un casco de hasta 60 puntos no alcanzaban para animar).
  // Con q = 1/2 dos cortes se tocan: los puntos repetidos se juntan, las aristas de largo 0 desaparecen y un punto en
  // medio de un lado (ángulo de 180°) deja de ser vértice.
  const EPS = 1e-9;
  const igual = (a, b) => largo(resta(a, b)) < 1e-7;
  function limpiarPoligono(ps) {
    let r = [];
    for (const p of ps) if (!r.length || !igual(r[r.length - 1], p)) r.push(p);
    while (r.length > 1 && igual(r[0], r[r.length - 1])) r.pop();
    for (let cambio = true; cambio && r.length >= 3;) {              // puntos en medio de un lado: fuera
      cambio = false;
      for (let k = 0; k < r.length; k++) {
        const a = r[(k + r.length - 1) % r.length], b = r[k], c = r[(k + 1) % r.length];
        if (largo(cruz(resta(b, a), resta(c, b))) < 1e-9 * Math.max(1, largo(resta(c, a)))) { r.splice(k, 1); cambio = true; break; }
      }
    }
    return r.length >= 3 ? r : null;
  }
  function recortarCaras(caras, pl) {
    const out = [], tapa = [];
    for (const f of caras) {
      const ps = f.p, sv = ps.map(p => punto(pl.n, p) - pl.d), r = [];
      for (let k = 0; k < ps.length; k++) {
        const P = ps[k], Q = ps[(k + 1) % ps.length], a = sv[k], b = sv[(k + 1) % ps.length];
        if (a <= EPS) r.push(P);
        if (Math.abs(a) <= EPS) tapa.push(P);
        if ((a < -EPS && b > EPS) || (a > EPS && b < -EPS)) { const x = suma(P, por(resta(Q, P), a / (a - b))); r.push(x); tapa.push(x); }
      }
      const l = limpiarPoligono(r);
      if (l) out.push({ p: l, nueva: f.nueva });
    }
    // La tapa: sus puntos, sin repetir, en orden alrededor de la normal (vista desde afuera, como las caras del casco).
    const t = [];
    for (const p of tapa) if (!t.some(q => igual(p, q))) t.push(p);
    if (t.length >= 3) {
      const c = centro(t), u = unit(resta(t[0], c)), w = cruz(pl.n, u), ang = p => Math.atan2(punto(resta(p, c), w), punto(resta(p, c), u));
      const l = limpiarPoligono(t.sort((a, b) => ang(a) - ang(b)));
      if (l) out.push({ p: l, nueva: true });
    }
    return out;
  }
  // Plano del corte del vértice i: por los puntos de sus aristas a la fracción q (Newell, con los puntos en orden
  // alrededor del vértice). La normal mira hacia el vértice, que queda afuera.
  function planoCorte(poli, i, q) {
    const V = poli.vertices, vec = aristas(poli).filter(e => e.includes(i)).map(e => (e[0] === i ? e[1] : e[0]));
    const pts = vec.map(j => suma(V[i], por(resta(V[j], V[i]), q))), c = centro(pts), eje = unit(resta(V[i], c));
    const u = unit(resta(pts[0], c)), w = cruz(eje, u), ang = p => Math.atan2(punto(resta(p, c), w), punto(resta(p, c), u));
    pts.sort((a, b) => ang(a) - ang(b));
    let n = [0, 0, 0];
    for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; n = suma(n, cruz(a, b)); }
    n = unit(n);
    if (punto(n, eje) < 0) n = por(n, -1);
    return { n, d: punto(n, c), vertice: i, q };
  }
  function cortar(poli, cortes) {
    const planos = Object.entries(cortes || {}).filter(([, q]) => q > 1e-9).map(([i, q]) => planoCorte(poli, +i, Math.min(0.5, q)));
    let caras = poli.caras.map(f => ({ p: f.map(k => poli.vertices[k]), nueva: false }));
    for (const pl of planos) caras = recortarCaras(caras, pl);
    const V = [], idx = p => { let k = V.findIndex(q => igual(p, q)); if (k < 0) { k = V.length; V.push(p); } return k; };
    const F = caras.map(f => f.p.map(idx));
    return { vertices: V.map(p => p.map(limpio)), caras: F, nuevas: caras.map(f => f.nueva), planos };
  }
  // Orden de los cortes: primero los vértices que miran a la cámara en la vista de partida (adelante, arriba y a la
  // derecha); así el primer corte se ve. Empates, por índice.
  const HACIA = unit([0.45, 0.62, 0.85]);
  const ordenEsquinas = poli => poli.vertices.map((p, k) => k).sort((a, b) => (punto(poli.vertices[b], HACIA) - punto(poli.vertices[a], HACIA)) || a - b);
  function recortar(id, k, q) {
    const P = poliedro(id), orden = ordenEsquinas(P), cortes = {};
    for (const i of orden.slice(0, Math.max(0, Math.min(k, orden.length)))) cortes[i] = q;
    const R = cortar(P, cortes);
    return Object.assign({ id, nombre: P.nombre, original: P, cortadas: Object.keys(cortes).length, q }, R, { conteo: conteo(R) });
  }

  // ---------- Posición de dos rectas y situaciones en un aula ----------
  const grados = x => x * 180 / Math.PI;
  const angRectas = (u, v) => limpio(grados(Math.acos(Math.min(1, Math.abs(punto(u, v)) / (largo(u) * largo(v))))));
  function posicionRectas(P, u, Q, v) {
    const n = cruz(u, v), w = resta(Q, P);
    if (largo(n) < 1e-9 * largo(u) * largo(v)) {
      // Paralelas (o la misma): el pie de P en la otra recta da la distancia.
      const t = punto(resta(P, Q), v) / punto(v, v), pie = suma(Q, por(v, t)), d = largo(resta(pie, P));
      return { tipo: d < 1e-9 ? 'coinciden' : 'paralelas', angulo: 0, distancia: d, enR: P, enS: pie };
    }
    // Puntos más cercanos: P + s·u y Q + t·v con el segmento que los une perpendicular a u y a v.
    const uu = punto(u, u), vv = punto(v, v), uv = punto(u, v), wu = punto(w, u), wv = punto(w, v), den = uu * vv - uv * uv;
    const s = (wu * vv - wv * uv) / den, t = (wu * uv - wv * uu) / den;
    const enR = suma(P, por(u, s)).map(limpio), enS = suma(Q, por(v, t)).map(limpio), d = Math.abs(punto(w, n)) / largo(n);
    return { tipo: d < 1e-9 ? 'secantes' : 'cruzadas', angulo: angRectas(u, v), distancia: d < 1e-9 ? 0 : d, enR, enS };
  }
  // El aula: piso ABCD (y = 0), A adelante a la izquierda, B a la derecha (x), D al fondo (z negativo); techo EFGH.
  const AULA = ['secantes', 'paralelas', 'cruzadas', 'perpendicular', 'proyeccion', 'tres', 'diedro'];
  function vertices(a, b, c) {
    return { A: [0, 0, 0], B: [a, 0, 0], C: [a, 0, -b], D: [0, 0, -b], E: [0, c, 0], F: [a, c, 0], G: [a, c, -b], H: [0, c, -b] };
  }
  function aula(sit, a, b, c) {
    const V = vertices(a, b, c), dir = (p, q) => resta(V[q], V[p]), lar = (p, q) => largo(dir(p, q));
    const out = { sit, a, b, c, V };
    const dos = (r, s) => Object.assign(out, { r, s }, posicionRectas(V[r[0]], dir(...r), V[s[0]], dir(...s)));
    if (sit === 'secantes') return dos(['A', 'G'], ['C', 'E']);            // las diagonales del aula se cortan en el centro
    if (sit === 'paralelas') return dos(['A', 'B'], ['H', 'G']);           // caben en el plano ABGH; AH las une a 90°
    if (sit === 'cruzadas') {                                              // AC (diagonal del piso) y EF (borde del techo)
      dos(['A', 'C'], ['E', 'F']);
      out.traslado = [out.enR, suma(out.enR, dir('E', 'F'))];             // EF llevada hasta cortar a AC
      return out;
    }
    if (sit === 'perpendicular') {                                         // la esquina AE contra tres rectas del piso por A
      out.r = ['A', 'E']; out.enPiso = ['B', 'C', 'D'];
      out.angulos = out.enPiso.map(q => angRectas(dir('A', 'E'), dir('A', q)));
      out.anguloPlano = limpio(grados(Math.asin(Math.abs(punto(unit(dir('A', 'E')), [0, 1, 0])))));
      out.distancia = lar('A', 'E');
      return out;
    }
    if (sit === 'proyeccion') {                                            // la diagonal AG y su sombra AC en el piso
      const G = V.G, pie = [G[0], 0, G[2]];
      out.r = ['A', 'G']; out.pie = pie; out.largo = lar('A', 'G');
      out.sombra = largo(resta(pie, V.A)); out.altura = G[1];
      out.angulo = limpio(grados(Math.asin(G[1] / out.largo)));
      return out;
    }
    if (sit === 'tres') {                                                  // E, su pie A y la recta BC del piso
      const u = dir('B', 'C'), t = punto(resta(V.A, V.B), u) / punto(u, u), pie = suma(V.B, por(u, t)).map(limpio);
      out.P = 'E'; out.ell = ['B', 'C']; out.pieRecta = pie;               // pie de A en BC: B
      out.rectos = [angRectas(dir('E', 'A'), dir('A', 'B')), angRectas(resta(pie, V.A), u), angRectas(resta(pie, V.E), u)];
      out.distancia = largo(resta(pie, V.E));
      return out;
    }
    if (sit === 'diedro') {                                                // piso ABCD y el plano ABGH, con arista AB
      const e = unit(dir('A', 'B')), perp = p => { const w = resta(V[p], V.A); return resta(w, por(e, punto(w, e))); };
      out.arista = ['A', 'B']; out.caras = [['A', 'B', 'C', 'D'], ['A', 'B', 'G', 'H']];
      out.angulo = limpio(grados(Math.acos(punto(unit(perp('D')), unit(perp('H'))))));
      return out;
    }
    throw new Error(`aula: situación desconocida «${sit}»`);
  }

  // ---------- Proyección para los respaldos planos ----------
  // Gira y inclina como la base 3D (nucleo/kit/vivo3d.js): giro alrededor del eje y, después inclinación en x.
  function proyectar(p, vista) {
    const a = rad(vista.giro || 0), b = rad(vista.inclinacion || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  return {
    poliedro, CATALOGO: Object.keys(CATALOGO), aristas, conteo, casco, familia, FAMILIAS: Object.keys(FAMILIAS),
    vertice, solidoDeVertice,
    normalDe, reflejar, esPlanoSimetria, planosSimetria,
    desarrollo, apoyar, rotar,
    region, revolucion, REGIONES: Object.keys(REGIONES),
    cubitos, porClase, varilla, diedro, proyectar, posicionRectas, aula, AULA, volumen, tresPiramides,
    cortar, ordenEsquinas, recortar,
    util: { resta, suma, por, punto, cruz, largo, unit, centro },
  };
});
