/*
 * Prismas y pirámides en 3D (Mesa 3.0, 17 dic 2026): el motor de la mesa «El prisma que se corta» de
 * geometria.prisma-y-piramide. Sin DOM ni three.js, para que todo tenga pruebas (regla 1): la pieza geo-corte-3d solo
 * dibuja lo que este módulo calcula. Funciona en el navegador (window.Prismas3D) y en Node.
 *
 *   SOLIDOS                       ids del catálogo, en el orden de la mesa
 *   solido(id) → { id, texto, nombre, tipo: 'prisma' | 'piramide' | 'tronco', recto, n, h, vertices, caras,
 *                  abajo, arriba (índices de las caras de las bases; arriba = -1 en la pirámide), datos (lo que da el
 *                  problema, para el rótulo), cuspide?, arista? }
 *                  y apunta hacia arriba; la base de abajo en y = −h/2 y la de arriba (o la cúspide) en y = h/2.
 *   medidas(solido) → { B, b, p, h, AL, AT, V, arista, ap }   calculadas cara por cara (áreas de polígonos) y con el
 *                  volumen de nucleo/solidos3d.js; las pruebas las comparan con las fórmulas del libro.
 *   seccion(solido, normal, d) → { puntos, lados, nombre, area }   polígono donde el plano n·p = d corta el sólido
 *   nombrePoligono(puntos) → 'triángulo equilátero', 'cuadrado', 'trapecio', 'hexágono regular'…
 *   horizontal(solido, y) → la sección a la altura y (plano paralelo a la base)
 *   desarrollo(solido, t) → { caras: [[puntos]], bases: [índices] }   t = 1 armado, t = 0 la plantilla en el piso
 *   normalDe(inclinacion, giro) → normal unitaria (grados), la misma de la mesa
 *
 * Los sólidos tienen las medidas de un problema de examen (enteros, 53° del triángulo 3-4-5, el tronco del papiro de
 * Moscú a la mitad); la escena no las exagera.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const S = nodo ? require('./solidos3d.js') : root.Solidos3D;
  const api = fabrica(S);
  if (nodo) module.exports = api;
  else root.Prismas3D = api;
})(typeof self !== 'undefined' ? self : this, function (S) {
  'use strict';
  const { resta, suma, por, punto, cruz, largo, unit, centro } = S.util;
  const rad = g => g * Math.PI / 180;
  const limpio = x => (Math.abs(x) < 1e-12 ? 0 : x);

  // Polígono regular de n lados de lado L en el plano xz, centrado; con n = 4 los lados quedan paralelos a los ejes.
  function regular(n, L) {
    const R = L / (2 * Math.sin(Math.PI / n)), fase = n === 4 ? Math.PI / 4 : 0;
    return Array.from({ length: n }, (_, k) => { const a = fase + 2 * Math.PI * k / n; return [R * Math.sin(a), R * Math.cos(a)]; });
  }
  const rect = (a, c) => [[-a / 2, -c / 2], [a / 2, -c / 2], [a / 2, c / 2], [-a / 2, c / 2]];

  // El catálogo de la mesa. base: polígono de abajo (x, z); h: altura; corre: lo que la base de arriba se corre en x
  // (prisma oblicuo); k: razón de la base de arriba (tronco); cuspide: pirámide.
  const CAT = {
    cubo: { texto: 'Cubo', nombre: 'cubo', tipo: 'prisma', n: 4, base: rect(2, 2), h: 2, datos: 'arista 2' },
    ladrillo: { texto: 'Ladrillo', nombre: 'ladrillo (ortoedro)', tipo: 'prisma', n: 4, base: rect(3, 2), h: 1.6, datos: '3 × 2 × 1,6' },
    'prisma-3': { texto: 'Triangular', nombre: 'prisma triangular regular', tipo: 'prisma', n: 3, base: regular(3, 2), h: 3, datos: 'lado 2, altura 3' },
    'prisma-6': { texto: 'Hexagonal', nombre: 'prisma hexagonal regular', tipo: 'prisma', n: 6, base: regular(6, 1), h: 2.5, datos: 'lado 1, altura 2,5' },
    oblicuo: { texto: 'Oblicuo', nombre: 'prisma oblicuo', tipo: 'prisma', n: 4, base: rect(2, 2), h: 2, corre: 1.5, datos: 'base 2 × 2, arista 2,5 a 53°' },
    'piramide-4': { texto: 'Pirámide', nombre: 'pirámide cuadrangular regular', tipo: 'piramide', n: 4, base: rect(3, 3), h: 2, datos: 'lado 3, altura 2' },
    'piramide-6': { texto: 'Pirámide hexagonal', nombre: 'pirámide hexagonal regular', tipo: 'piramide', n: 6, base: regular(6, 1.5), h: 2.6, datos: 'lado 1,5, altura 2,6' },
    tronco: { texto: 'Tronco', nombre: 'tronco de pirámide', tipo: 'tronco', n: 4, base: rect(2, 2), h: 3, k: 0.5, datos: 'lados 2 y 1, altura 3' },
  };
  const SOLIDOS = Object.keys(CAT);

  function solido(id) {
    const c = CAT[id];
    if (!c) throw new Error(`sólido desconocido: ${id}`);
    const n = c.base.length, y0 = -c.h / 2, y1 = c.h / 2, s = c.corre || 0;
    const abajoV = c.base.map(([x, z]) => [x - s / 2, y0, z]);
    let vertices, caras;
    const abajo = Array.from({ length: n }, (_, k) => n - 1 - k);               // vista desde afuera (desde abajo)
    if (c.tipo === 'piramide') {
      vertices = abajoV.concat([[0, y1, 0]]);
      caras = [abajo].concat(Array.from({ length: n }, (_, k) => [k, (k + 1) % n, n]));
    } else {
      const k = c.tipo === 'tronco' ? c.k : 1;
      vertices = abajoV.concat(c.base.map(([x, z]) => [k * x + s / 2, y1, k * z]));
      caras = [abajo, Array.from({ length: n }, (_, q) => n + q)].concat(Array.from({ length: n }, (_, q) => [q, (q + 1) % n, n + (q + 1) % n, n + q]));
    }
    // Las caras laterales se orientan hacia afuera (la normal se aleja del centro del sólido).
    const g = centro(vertices);
    caras = caras.map(f => {
      const nn = cruz(resta(vertices[f[1]], vertices[f[0]]), resta(vertices[f[2]], vertices[f[0]]));
      return punto(nn, resta(centro(f.map(q => vertices[q])), g)) < 0 ? f.slice().reverse() : f;
    });
    vertices = vertices.map(p => p.map(limpio));
    const r = { id, texto: c.texto, nombre: c.nombre, tipo: c.tipo, recto: !s, n, h: c.h, datos: c.datos, vertices, caras, abajo: 0, arriba: c.tipo === 'piramide' ? -1 : 1 };
    if (c.tipo === 'piramide') r.cuspide = vertices[n];
    // Una arista lateral, para el rótulo de la arista del oblicuo (de abajo hacia arriba).
    r.arista = [vertices[0], vertices[n]];
    return r;
  }

  // Área de un polígono plano en 3D (vértices en orden).
  function areaPoligono(P) {
    let a = [0, 0, 0];
    for (let k = 0; k < P.length; k++) a = suma(a, cruz(P[k], P[(k + 1) % P.length]));
    return largo(a) / 2;
  }

  function medidas(so) {
    const V = so.vertices, cara = f => f.map(q => V[q]);
    const areas = so.caras.map(f => areaPoligono(cara(f)));
    const B = areas[0], b = so.arriba >= 0 ? areas[1] : 0;
    const AL = areas.reduce((s, a, k) => s + (k === 0 || k === so.arriba ? 0 : a), 0);
    const p = cara(so.caras[0]).reduce((s, P, k, L) => s + largo(resta(L[(k + 1) % L.length], P)), 0);
    const r = { B, b, p, h: so.h, AL, AT: AL + B + b, V: S.volumen({ vertices: V, caras: so.caras }), arista: largo(resta(so.arista[1], so.arista[0])) };
    // Apotema de la pirámide o del tronco: altura de una cara lateral (todas iguales en los regulares).
    if (so.tipo !== 'prisma') {
      const f = cara(so.caras[2]), y0 = -so.h / 2, base = f.filter(P => Math.abs(P[1] - y0) < 1e-9), Q = f.find(P => Math.abs(P[1] - y0) >= 1e-9);
      const u = unit(resta(base[1], base[0])), w = resta(Q, base[0]);
      r.ap = largo(resta(w, por(u, punto(w, u))));
    }
    return r;
  }

  // ---------- Sección plana ----------
  const lados = P => P.map((p, k) => largo(resta(P[(k + 1) % P.length], p)));
  const angulos = P => P.map((p, k) => { const a = unit(resta(P[(k + P.length - 1) % P.length], p)), b = unit(resta(P[(k + 1) % P.length], p)); return punto(a, b); });
  const paralelos = (P, i, j) => { const a = unit(resta(P[(i + 1) % P.length], P[i])), b = unit(resta(P[(j + 1) % P.length], P[j])); return Math.abs(Math.abs(punto(a, b)) - 1) < 1e-6; };
  const NOMBRES = { 3: 'triángulo', 4: 'cuadrilátero', 5: 'pentágono', 6: 'hexágono', 7: 'heptágono', 8: 'octógono' };
  function nombrePoligono(P) {
    const n = P.length, l = lados(P), c = angulos(P), igual = (x, y) => Math.abs(x - y) < 1e-6;
    const ladosIg = l.every(x => igual(x, l[0])), angIg = c.every(x => igual(x, c[0]));
    if (n === 3) {
      if (ladosIg) return 'triángulo equilátero';
      if (igual(l[0], l[1]) || igual(l[1], l[2]) || igual(l[0], l[2])) return 'triángulo isósceles';
      return 'triángulo';
    }
    if (n === 4) {
      const recto = c.every(x => Math.abs(x) < 1e-6), p02 = paralelos(P, 0, 2), p13 = paralelos(P, 1, 3);
      if (recto) return ladosIg ? 'cuadrado' : 'rectángulo';
      if (p02 && p13) return ladosIg ? 'rombo' : 'paralelogramo';
      if (p02 || p13) return 'trapecio';
      return 'cuadrilátero';
    }
    const nom = NOMBRES[n] || `polígono de ${n} lados`;
    return ladosIg && angIg ? `${nom} regular` : nom;
  }

  function seccion(so, normal, d) {
    const n = unit(normal), V = so.vertices, pts = [];
    const agregar = p => { if (!pts.some(q => largo(resta(p, q)) < 1e-7)) pts.push(p.map(limpio)); };
    for (const [i, j] of S.aristas(so)) {
      const fi = punto(n, V[i]) - d, fj = punto(n, V[j]) - d;
      if (Math.abs(fi) < 1e-9) agregar(V[i]);
      if (Math.abs(fj) < 1e-9) agregar(V[j]);
      if (fi * fj < 0) { const t = fi / (fi - fj); agregar(suma(V[i], por(resta(V[j], V[i]), t))); }
    }
    const nada = { puntos: [], lados: 0, nombre: 'sin corte', area: 0 };
    if (pts.length < 3) return nada;
    const c = centro(pts), u = unit(resta(pts[0], c)), w = cruz(n, u);
    pts.sort((p, q) => Math.atan2(punto(resta(p, c), w), punto(resta(p, c), u)) - Math.atan2(punto(resta(q, c), w), punto(resta(q, c), u)));
    // Si el plano coincide con una cara, la sección es esa cara (el plano la contiene entera).
    const area = areaPoligono(pts);
    if (area < 1e-6) return nada;                     // solo roza una arista o un vértice
    // Puntos en línea (sobre una arista de la sección) se quitan: el polígono queda con sus vértices de verdad.
    const P = pts.filter((p, k) => largo(cruz(resta(p, pts[(k + pts.length - 1) % pts.length]), resta(pts[(k + 1) % pts.length], p))) > 1e-9);
    return { puntos: P, lados: P.length, nombre: nombrePoligono(P), area };
  }
  const horizontal = (so, y) => seccion(so, [0, 1, 0], y);

  // ---------- Desarrollo (la plantilla) ----------
  // Lo pliega nucleo/solidos3d.js (desarrollo, con la base de abajo apoyada): t = 1 armado, t = 0 abierto en el piso.
  function desarrollo(so, t) {
    const r = S.desarrollo({ vertices: so.vertices, caras: so.caras }, t);
    return { caras: r.caras, raiz: r.raiz, bases: so.arriba >= 0 ? [0, so.arriba] : [0] };
  }

  function normalDe(inclinacion, giro) {
    const t = rad(inclinacion), g = rad(giro);
    return [Math.sin(t) * Math.sin(g), Math.cos(t), Math.sin(t) * Math.cos(g)].map(limpio);
  }

  return { SOLIDOS, solido, medidas, seccion, horizontal, nombrePoligono, desarrollo, normalDe, areaPoligono };
});
