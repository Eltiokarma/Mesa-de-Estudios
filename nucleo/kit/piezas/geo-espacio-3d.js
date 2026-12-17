/*
 * Pieza «geo-espacio-3d» (ronda 4, 15 nov 2026): rectas y planos que se giran con el dedo (nucleo/kit/vivo3d.js).
 *   modo 'varilla': una varilla AB apoyada en el piso, su sombra AH (proyección ortogonal), la perpendicular BH y el
 *                   ángulo con el plano, que se mide entre la varilla y su sombra.
 *   modo 'diedro':  dos semiplanos con una arista común que se abren φ; P en una cara, su pie H en el plano de la otra.
 *                   Con φ obtuso, H cae fuera de la cara del piso, en su prolongación.
 *
 * Afirmación de la figura: el ángulo que se pide se mide en un triángulo del espacio (varilla, sombra, perpendicular),
 * no en el dibujo. Las posiciones las calcula nucleo/solidos3d.js (varilla, diedro), no la pieza (regla 1).
 *
 *   modo 'aula':    (mesa «Rectas y planos en el aula», Mesa 3.0, 17 dic 2026) un aula ABCD-EFGH de largo AB = a, ancho
 *                   AD = b y alto AE = c, con piso de madera, dos paredes al fondo (pizarra y ventana) y el frente abierto
 *                   como una maqueta. Siete situaciones (nucleo/solidos3d.js, aula): dos diagonales que se cortan, dos
 *                   bordes paralelos, una diagonal del piso y un borde del techo que se cruzan (con la copia trasladada
 *                   que muestra su ángulo), la esquina perpendicular al piso, la sombra de la diagonal, las tres
 *                   perpendiculares y el diedro entre el piso y el plano ABGH. Sobre cada medida, un rótulo con el número
 *                   de la lectura.
 *
 * datos = { modo: 'varilla', a, L, vista? }  ·  { modo: 'diedro', phi, p, vista? }  ·  { modo: 'aula', sit, a, b, c, vista? }
 * Colores (los de la unidad): lo dado naranja (c-o), lo perpendicular turquesa (c-i), la proyección o la otra cara
 * verde (c-d), el ángulo pedido rojo (c-h). En el aula, sin verde (como la teoría): la recta que se estudia en naranja,
 * la perpendicular o la distancia en turquesa, el ángulo en carmín y lo que está en el piso o la otra recta en tinta.
 *
 * Vida y atmósfera (Mesa 3.0): la atmósfera común (SPEC.ambiente, nucleo/kit/ambiente3d.js); en el aula, piso de
 * tablas, paredes con zócalo, pizarra con un cubo dibujado a tiza y una ventana, todo en tonos de la cáscara (nada se
 * acerca a un color de variable). Las paredes solo se ven por dentro: al girar, la que queda adelante desaparece.
 * Al cambiar de situación, lo que explica llega solo: en «se cruzan», la copia de EF baja hasta cortar a AC (una
 * traslación, no una medida); en las demás, el plano aparece y la medida late una vez. Al lograr un reto, la medida
 * late. Con movimiento reducido o en modo ahorro, nada de eso: la figura queda quieta y completa.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const S = nodo ? require('../../solidos3d.js') : root.Solidos3D;
  const api = fabrica(Kit, S);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, S) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const rad = g => g * Math.PI / 180;
  const GIRO = 30;                                     // la varilla apunta a 30° del frente: la sombra no se esconde
  const vistaDe = d => d.vista || (d.modo === 'aula' ? { giro: 34, inclinacion: 24 } : { giro: d.modo === 'diedro' ? 35 : 45, inclinacion: 20 });   // la varilla, casi de costado
  const { suma, por, unit, resta } = S.util;
  // Arco de radio r con centro en O, de la dirección u a la dirección w (unitarias), en n tramos.
  const arco = (O, u, w, r, n = 16) => {
    const ang = Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1] + u[2] * w[2])));
    const perp = unit(resta(w, por(u, Math.cos(ang))));
    return Array.from({ length: n + 1 }, (_, k) => { const t = ang * k / n; return suma(O, suma(por(u, r * Math.cos(t)), por(perp, r * Math.sin(t)))); });
  };

  // «= 5» si el número es exacto con dos decimales; «≈ 7,21» si se redondeó (como la lectura de la unidad).
  const igual = x => `${Math.abs(Math.round(x * 100) / 100 - x) < 1e-7 ? '=' : '≈'} ${f(x)}`;
  const NOMBRE = { secantes: 'se cortan', paralelas: 'paralelas', cruzadas: 'se cruzan', perpendicular: 'perpendicular al piso',
    proyeccion: 'sombra en el piso', tres: 'tres perpendiculares', diedro: 'diedro' };
  // El aula: k la escala del dibujo (la más larga de las tres medidas ocupa 3,2), todo lo demás en metros del motor.
  function aula(d) {
    const g = S.aula(d.sit, d.a, d.b, d.c), k = 3.2 / Math.max(d.a, d.b, d.c), K = p => por(p, k), V = {};
    for (const [n, p] of Object.entries(g.V)) V[n] = K(p);
    const mitad = (p, q) => por(suma(p, q), 0.5), dirU = (p, q) => unit(resta(q, p));
    const seg = (p, q, color, o) => Object.assign({ de: p, a: q, color, grosor: 2 }, o || {});
    const caras = [], segs = [], recto = [], arcos = [], medidas = [], puntos = [];
    // Las doce aristas del aula, finas: el marco donde viven las rectas.
    const ARISTAS = ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'];
    const aristas = ARISTAS.map(x => ({ de: V[x[0]], a: V[x[1]] }));
    const r = Math.min(0.7, 0.32 * 3.2);
    // Arco del ángulo en O, entre las direcciones u y w; el rótulo, por fuera del arco, en la bisectriz.
    const angulo = (O, u, w, texto, rr = r, mas = [0, 0, 0]) => {
      arcos.push({ pts: arco(O, u, w, rr), color: 'c-h', clave: true });
      medidas.push({ p: suma(suma(O, por(unit(suma(u, w)), rr + 0.42)), mas), texto, color: 'c-h' });
    };
    const fmtG = x => `${igual(x)}°`;
    if (d.sit === 'secantes') {
      const O = K(g.enR), u = dirU(V.A, V.G); let w = dirU(V.C, V.E); if (u[0] * w[0] + u[1] * w[1] + u[2] * w[2] < 0) w = por(w, -1);
      caras.push({ pts: [V.A, V.C, V.G, V.E], color: 'tinta', op: 0.1 });
      segs.push(seg(V.A, V.G, 'c-o'), seg(V.C, V.E, 'tinta'));
      puntos.push({ p: O, color: 'c-h', clave: true });
      angulo(O, u, w, `φ ${fmtG(g.angulo)}`, 0.5);
    } else if (d.sit === 'paralelas') {
      caras.push({ pts: [V.A, V.B, V.G, V.H], color: 'tinta', op: 0.1 });
      segs.push(seg(V.A, V.B, 'c-o'), seg(V.H, V.G, 'tinta'), seg(V.A, V.H, 'c-i', { clave: true }));
      recto.push({ en: V.A, a: dirU(V.A, V.B), b: dirU(V.A, V.H) }, { en: V.H, a: dirU(V.H, V.G), b: dirU(V.H, V.A) });
      medidas.push({ p: suma(mitad(V.A, V.H), [-0.45, 0.05, 0]), texto: `AH ${igual(g.distancia)}`, color: 'c-i' });
    } else if (d.sit === 'cruzadas') {
      const T0 = K(g.traslado[0]), T1 = K(g.traslado[1]);
      segs.push(seg(V.A, V.C, 'c-o'), seg(V.E, V.F, 'tinta'), seg(V.A, V.E, 'c-i', { clave: true }));
      segs.push(seg(T0, T1, 'tinta', { fantasma: true, copia: [0, V.E[1] - T0[1], 0] }));
      recto.push({ en: V.A, a: dirU(V.A, V.E), b: dirU(V.A, V.C) }, { en: V.E, a: dirU(V.E, V.A), b: dirU(V.E, V.F) });
      angulo(V.A, dirU(T0, T1), dirU(V.A, V.C), `φ ${fmtG(g.angulo)}`, r, [0.1, 0.25, 0]);
      medidas.push({ p: suma(mitad(V.A, V.E), [-0.5, 0, 0]), texto: `AE ${igual(g.distancia)}`, color: 'c-i' });
      medidas.push({ p: suma(por(suma(T0, por(T1, 3)), 1 / 4), [0, -0.3, 0.25]), texto: 'copia de EF', color: '', sigue: true });
    } else if (d.sit === 'perpendicular') {
      segs.push(seg(V.A, V.E, 'c-i', { clave: true }), seg(V.A, V.B, 'tinta'), seg(V.A, V.C, 'tinta'), seg(V.A, V.D, 'tinta'));
      for (const q of ['B', 'C', 'D']) recto.push({ en: V.A, a: [0, 1, 0], b: dirU(V.A, V[q]) });
      medidas.push({ p: suma(mitad(V.A, V.E), [-0.5, 0, 0]), texto: `AE ${igual(g.distancia)}`, color: 'c-i' });
    } else if (d.sit === 'proyeccion') {
      const P = K(g.pie);
      segs.push(seg(V.A, V.G, 'c-o'), seg(V.A, P, 'tinta'), seg(V.G, P, 'c-i', { clave: true }));
      recto.push({ en: P, a: [0, 1, 0], b: dirU(P, V.A) });
      angulo(V.A, dirU(V.A, P), dirU(V.A, V.G), `θ ${fmtG(g.angulo)}`, 1.1);
      medidas[medidas.length - 1].p = suma(V.A, [-0.7, 0.75, 0.3]);         // a la izquierda de la varilla: no tapa el arco
      medidas.push({ p: suma(mitad(V.G, P), [0.42, 0, 0]), texto: `GC ${igual(g.altura)}`, color: 'c-i' });
      medidas.push({ p: suma(suma(V.A, por(resta(P, V.A), 0.5)), [0.75, -0.3, 0.35]), texto: `sombra AC ${igual(g.sombra)}`, color: '' });
    } else if (d.sit === 'tres') {
      const ext = por(dirU(V.B, V.C), 0.5);
      segs.push(seg(V.E, V.A, 'c-i'), seg(V.A, V.B, 'tinta'), seg(resta(V.B, ext), suma(V.C, ext), 'tinta'), seg(V.E, V.B, 'c-o', { clave: true }));
      recto.push({ en: V.A, a: [0, 1, 0], b: dirU(V.A, V.B) }, { en: V.B, a: dirU(V.B, V.A), b: dirU(V.B, V.C) }, { en: V.B, a: dirU(V.B, V.E), b: dirU(V.B, V.C) });
      medidas.push({ p: suma(mitad(V.E, V.B), [0.1, 0.32, 0.2]), texto: `EB ${igual(g.distancia)}`, color: 'c-o' });
      medidas.push({ p: suma(resta(V.B, ext), [0.2, 0.25, 0]), texto: 'ℓ', color: '', letra: true });
    } else if (d.sit === 'diedro') {
      caras.push({ pts: [V.A, V.B, V.G, V.H], color: 'tinta', op: 0.12 }, { pts: [V.A, V.B, V.C, V.D], color: 'tinta', op: 0.08 });
      segs.push(seg(V.A, V.B, 'tinta'), seg(V.A, V.D, 'tinta', { grosor: 1 }), seg(V.A, V.H, 'tinta', { grosor: 1 }));
      recto.push({ en: V.A, a: dirU(V.A, V.B), b: dirU(V.A, V.D) }, { en: V.A, a: dirU(V.A, V.B), b: dirU(V.A, V.H) });
      angulo(V.A, dirU(V.A, V.D), dirU(V.A, V.H), `α ${fmtG(g.angulo)}`, 0.45, [-0.45, 0.15, 0.2]);
      medidas.push({ p: suma(mitad(V.A, V.B), [0, -0.3, 0.2]), texto: 'arista AB', color: '' });
    }
    const letras = Object.entries(V).map(([n, p]) => {
      const fuera = unit(resta(p, [V.G[0] / 2, V.G[1] / 2, V.G[2] / 2]));
      return { p: suma(p, por(fuera, 0.26)), texto: n, color: '', letra: true, vertice: true };
    });
    const centro = [V.G[0] / 2, V.G[1] / 2, V.G[2] / 2];
    return { g, k, V, centro, aristas, caras, segs, puntos, recto, arcos, rotulos: letras.concat(medidas),
      piso: [V.A, V.B, V.C, V.D], paredes: [{ pts: [V.D, V.C, V.G, V.H], dentro: [0, 0, 1], cual: 'fondo' }, { pts: [V.C, V.B, V.F, V.G], dentro: [-1, 0, 0], cual: 'lado' }] };
  }

  // Todo lo que se dibuja, en el espacio: caras, segmentos, puntos, arcos y rótulos. Lo usan el SVG y el 3D.
  function figura(d) {
    if (d.modo === 'aula') return aula(d);
    if (d.modo === 'diedro') {
      const g = S.diedro(d.phi, d.p), u = g.u, L = 2.6, X = 1.8;
      const piso = [[-X, 0, 0], [X, 0, 0], [X, 0, L], [-X, 0, L]], otra = [[-X, 0, 0], [X, 0, 0], suma([X, 0, 0], por(u, L)), suma([-X, 0, 0], por(u, L))];
      const r = Math.min(0.7, 0.45 * d.p);
      return {
        g, centro: [0, 0.9, 0.6],
        caras: [{ pts: piso, color: 'c-i', op: 0.16 }, { pts: otra, color: 'c-d', op: 0.2 },
          ...(g.dentro ? [] : [{ pts: [[-X, 0, 0], [X, 0, 0], [X, 0, -L], [-X, 0, -L]], color: 'c-i', op: 0.06, disc: true }])],
        segs: [{ de: [-X, 0, 0], a: [X, 0, 0], color: 'tinta', grosor: 2 },
          { de: [0, 0, 0], a: [0, 0, Math.max(d.p, 1.2)], color: 'c-i', grosor: 1 }, { de: [0, 0, 0], a: g.P, color: 'c-o', grosor: 2 },
          { de: g.P, a: g.H, color: 'c-i', grosor: 1, disc: true }, ...(g.dentro ? [] : [{ de: [0, 0, 0], a: g.H, color: 'c-i', grosor: 1, disc: true }])],
        puntos: [{ p: g.P, color: 'c-o' }, { p: g.H, color: 'c-i' }],
        recto: [{ en: g.H, a: [0, 1, 0], b: [0, 0, g.dentro ? -1 : 1] }],
        arcos: [{ pts: arco([0, 0, 0], [0, 0, 1], u, r), color: 'c-h' }],
        rotulos: [{ p: suma(g.P, [0, 0.25, 0]), texto: 'P', color: 'c-o', letra: true }, { p: suma(g.H, [0.3, 0, 0]), texto: 'H', color: 'c-i', letra: true },
          { p: suma([0, 0, 0], por(unit(suma([0, 0, 1], u)), r + 0.35)), texto: 'φ', color: 'c-h', letra: true },
          { p: [X + 0.2, 0, 0], texto: 'arista', color: '' }],
      };
    }
    const g = S.varilla(d.a, d.L, GIRO), dirH = g.sombra > 1e-9 ? unit(g.H) : [Math.sin(rad(GIRO)), 0, Math.cos(rad(GIRO))];
    const r = Math.min(0.6, 0.4 * d.L), Lp = 3.4, vert = [0, 1, 0];
    return {
      g, centro: suma(por(dirH, 0.75), [0, 0.8, 0]),
      caras: [{ pts: [[-Lp / 2, 0, -Lp / 2], [Lp / 2, 0, -Lp / 2], [Lp / 2, 0, Lp / 2], [-Lp / 2, 0, Lp / 2]].map(p => suma(p, por(dirH, 0.9))), color: 'piso', op: 0.5 }],
      segs: [{ de: g.A, a: g.B, color: 'c-o', grosor: 2 }, ...(g.sombra > 1e-9 ? [{ de: g.A, a: g.H, color: 'c-d', grosor: 2 }] : []),
        ...(g.altura > 1e-9 && g.sombra > 1e-9 ? [{ de: g.B, a: g.H, color: 'c-i', grosor: 1, disc: true }] : [])],
      puntos: [{ p: g.A, color: 'tinta' }, { p: g.B, color: 'c-o' }, ...(g.sombra > 1e-9 ? [{ p: g.H, color: 'c-d' }] : [])],
      recto: g.sombra > 1e-9 && g.altura > 1e-9 ? [{ en: g.H, a: vert, b: por(dirH, -1) }] : [],
      arcos: d.a > 0 && d.a < 90 ? [{ pts: arco(g.A, dirH, unit(g.B), r), color: 'c-h' }] : [],
      rotulos: [{ p: [0, -0.3, 0], texto: 'A', color: '', letra: true }, { p: suma(g.B, [0, 0.3, 0]), texto: 'B', color: 'c-o', letra: true },
        ...(g.sombra > 1e-9 ? [{ p: suma(g.H, por(dirH, 0.3)), texto: 'H', color: 'c-d', letra: true }] : []),
        ...(d.a > 0 && d.a < 90 ? [{ p: por(unit(suma(dirH, unit(g.B))), r + 0.3), texto: 'α', color: 'c-h', letra: true }] : [])],
    };
  }

  function alt(d) {
    const g = figura(d).g;
    if (d.modo === 'aula') {
      const m = `Aula de ${f(d.a)} de largo, ${f(d.b)} de ancho y ${f(d.c)} de alto. `;
      return m + ({
        secantes: `Las diagonales AG y CE se cortan en el centro del aula y forman ${f(g.angulo)}°.`,
        paralelas: `AB, en el piso, y HG, en el techo, son paralelas: caben en el plano ABGH y AH las separa ${f(g.distancia)}.`,
        cruzadas: `La diagonal del piso AC y el borde del techo EF se cruzan: trasladando EF hasta A forman ${f(g.angulo)}°, y la arista AE, perpendicular a las dos, mide ${f(g.distancia)}.`,
        perpendicular: `La esquina AE es perpendicular al piso: forma 90° con AB, con AC y con AD, y mide ${f(g.distancia)}.`,
        proyeccion: `La sombra de la diagonal AG en el piso es AC, de ${f(g.sombra)}; la altura GC mide ${f(g.altura)} y AG forma ${f(g.angulo)}° con el piso.`,
        tres: `EA es perpendicular al piso y AB a la recta BC; por eso EB también es perpendicular a BC: la distancia de E a BC es EB, ${f(g.distancia)}.`,
        diedro: `El plano ABGH y el piso forman un diedro de arista AB que mide ${f(g.angulo)}°: el ángulo entre AD y AH, las dos a 90° de la arista.`,
      })[d.sit];
    }
    if (d.modo === 'diedro') {
      return `Diedro de ${f(d.phi, 0)}°: P está a ${f(d.p)} de la arista y a ${f(g.PH)} del plano del piso. `
        + (g.dentro ? 'Su pie H cae sobre la cara del piso.' : 'Su pie H cae fuera de la cara, en la prolongación del piso.');
    }
    return d.a >= 90 ? `Varilla de ${f(d.L)} parada a 90° del piso: su sombra es solo un punto, su pie.`
      : `Varilla de ${f(d.L)} a ${f(d.a, 0)}° del piso: su sombra AH mide ${f(g.sombra)} y su altura BH, ${f(g.altura)}.`;
  }

  // ---------- Respaldo plano ----------
  const COLOR = { 'c-o': 'var(--c-o, #a95300)', 'c-i': 'var(--c-i, #0f8a8a)', 'c-d': 'var(--c-d, #2f8f4e)', 'c-h': 'var(--c-h, #c0392b)', tinta: 'currentColor', piso: 'var(--sub, #8a7f99)', arista: 'var(--sub, #8a7f99)', '': 'currentColor' };
  function plano(d) {
    const v = vistaDe(d), F = figura(d), E = 58, W = 320, H = 250;
    const p2 = p => { const q = S.proyectar(resta(p, F.centro), v); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const fondo = d.modo === 'aula' ? [{ pts: F.piso, color: 'piso', op: 0.25 }].concat(F.paredes.map(w => ({ pts: w.pts, color: 'piso', op: 0.12 }))) : [];
    const finas = d.modo === 'aula' ? F.aristas.map(a => ({ de: a.de, a: a.a, color: 'arista', grosor: 0 })) : [];
    return {
      W, H,
      caras: fondo.concat(F.caras).map(c => ({ pts: c.pts.map(p2), color: c.color, op: c.op, disc: c.disc })),
      segs: finas.concat(F.segs).map(s => ({ de: p2(s.de), a: p2(s.a), color: s.color, grosor: s.grosor, disc: s.disc })),
      puntos: F.puntos.map(p => ({ p: p2(p.p), color: p.color })),
      arcos: F.arcos.map(a => ({ pts: a.pts.map(p2), color: a.color })),
      rotulos: F.rotulos.map(r => ({ p: p2(r.p), texto: r.texto, color: r.color, letra: r.letra })),
    };
  }
  function dibujar(d) {
    const pl = plano(d), n = x => Math.round(x * 100) / 100, pts = c => c.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    const caras = pl.caras.map(c => `<polygon points="${pts(c.pts)}" fill="${COLOR[c.color]}" fill-opacity="${c.op}" stroke="${COLOR[c.color]}" stroke-width="1"${c.disc ? ' stroke-dasharray="5 4"' : ''}/>`).join('');
    const segs = pl.segs.map(s => `<line x1="${n(s.de[0])}" y1="${n(s.de[1])}" x2="${n(s.a[0])}" y2="${n(s.a[1])}" stroke="${COLOR[s.color]}" stroke-width="${s.grosor === 2 ? 3 : s.grosor === 0 ? 1 : 2}" stroke-linecap="round"${s.disc ? ' stroke-dasharray="6 4"' : ''}/>`).join('');
    const arcos = pl.arcos.map(a => `<polyline points="${pts(a.pts)}" fill="none" stroke="${COLOR[a.color]}" stroke-width="2.4"/>`).join('');
    const puntos = pl.puntos.map(p => `<circle cx="${n(p.p[0])}" cy="${n(p.p[1])}" r="4" fill="${COLOR[p.color]}"/>`).join('');
    const rot = pl.rotulos.map(r => `<text x="${n(r.p[0])}" y="${n(r.p[1])}" fill="${COLOR[r.color]}" font-size="16" text-anchor="middle" dominant-baseline="middle"${r.letra ? ' font-style="italic"' : ''}>${r.texto}</text>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${caras}${segs}${arcos}${puntos}${rot}</svg>`;
  }

  // ---------- El aula en vivo (Mesa 3.0) ----------
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // El mundo, en tonos de la cáscara (docs/diseno.md): madera clara, paredes crema, zócalo y pizarra ciruela. Ninguno
  // se acerca a un color de variable (naranja, turquesa, carmín): las rectas se leen encima de todo.
  const MUNDO = {
    claro: { tabla: '#f0dcbf', junta: '#d2b28c', veta: '#e6cdaa', pared: '#fbefe2', raya: '#f5e3d1', zocalo: '#d9bc9a', riel: '#b8936f',
      pizarra: '#3d3546', marco: '#9a7559', tiza: 'rgba(250,246,240,0.8)', vidrio: '#e2e8ef', luz: '#fdfcf8', arista: '#5b4d68',
      base: '#8a6a55' },
    oscuro: { tabla: '#5e4c45', junta: '#45362f', veta: '#56453f', pared: '#3b3048', raya: '#41354f', zocalo: '#4a3c45', riel: '#5c4a4a',
      pizarra: '#1f1927', marco: '#6e5a53', tiza: 'rgba(235,228,240,0.65)', vidrio: '#4a4760', luz: '#5d5973', arista: '#d8cfe4',
      base: '#4a3a35' },
  };
  const lienzo = (w, alto, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = alto; pinta(c.getContext('2d'), w, alto); return c; };
  function texturasAula(T, M, a, b, c) {
    const tex = cv => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    // Piso de tablas a lo largo de AB, con juntas desfasadas y una veta suave.
    const piso = lienzo(512, Math.round(512 * b / a), (g, w, al) => {
      g.fillStyle = M.tabla; g.fillRect(0, 0, w, al);
      // La luz de la ventana (pared BCGF, el borde derecho del lienzo) cae en el piso como una mancha clara.
      const luz = g.createLinearGradient(w, 0, w * 0.45, 0);
      luz.addColorStop(0, `rgba(255,252,240,${M === MUNDO.oscuro ? 0.10 : 0.55})`); luz.addColorStop(1, 'rgba(255,252,240,0)');
      g.fillStyle = luz; g.beginPath(); g.moveTo(w, al * 0.25); g.lineTo(w * 0.55, al * 0.15); g.lineTo(w * 0.62, al * 0.7); g.lineTo(w, al * 0.8); g.closePath(); g.fill();
      const n = Math.max(4, Math.round(b * 2.2)), alto = al / n;
      for (let i = 0; i < n; i++) {
        const y = i * alto, des = (i % 3) * w / 5;
        g.strokeStyle = M.veta; g.lineWidth = 1;
        for (let k = 1; k < 4; k++) { g.beginPath(); for (let x = 0; x <= w; x += 16) { const yy = y + k * alto / 4 + 1.5 * Math.sin(x / 40 + i * 2 + k); x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
        g.strokeStyle = M.junta; g.lineWidth = 2;
        g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
        for (let x = des; x < w; x += w / 2.4) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + alto); g.stroke(); }
      }
    });
    // Pared: papel con rayas verticales muy suaves y un zócalo abajo; la del fondo lleva la pizarra con un cubo a tiza,
    // la del lado una ventana.
    const pared = (largo, cual) => lienzo(512, Math.round(512 * c / largo), (g, w, al) => {
      g.fillStyle = M.pared; g.fillRect(0, 0, w, al);
      g.fillStyle = M.raya; for (let x = 8; x < w; x += 28) g.fillRect(x, 0, 8, al);
      // Friso de madera abajo (un tercio del alto, hasta 1 m) con su riel: dice «aula» sin tapar nada.
      const fr = Math.min(al * 0.3, (al / c) * 1); g.fillStyle = M.zocalo; g.fillRect(0, al - fr, w, fr);
      g.fillStyle = M.riel; g.fillRect(0, al - fr - 5, w, 7); g.fillRect(0, al - 8, w, 8);
      g.strokeStyle = M.riel; g.lineWidth = 2; for (let x = 40; x < w; x += 80) { g.beginPath(); g.moveTo(x, al - fr + 8); g.lineTo(x, al - 10); g.stroke(); }
      const px = w / largo;                                         // píxeles por metro
      if (cual === 'fondo') {
        const pw = Math.min(largo * 0.66, 4.6) * px, ph = Math.min(c * 0.36, 1.3) * px, x0 = (w - pw) / 2, y0 = al * 0.2;
        g.fillStyle = M.marco; g.fillRect(x0 - 6, y0 - 6, pw + 12, ph + 12);
        g.fillStyle = M.pizarra; g.fillRect(x0, y0, pw, ph);
        // Un cubo dibujado a tiza: el aula vista desde lejos.
        const s = ph * 0.45, cx = x0 + pw * 0.3, cy = y0 + ph * 0.62;
        g.strokeStyle = M.tiza; g.lineWidth = 2; g.beginPath();
        g.rect(cx - s / 2, cy - s / 2, s, s); g.rect(cx - s / 2 + s * 0.4, cy - s / 2 - s * 0.3, s, s);
        for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(cx + dx * s / 2, cy + dy * s / 2); g.lineTo(cx + dx * s / 2 + s * 0.4, cy + dy * s / 2 - s * 0.3); }
        g.stroke();
        g.beginPath(); g.moveTo(x0 + pw * 0.58, y0 + ph * 0.35); g.lineTo(x0 + pw * 0.88, y0 + ph * 0.35); g.moveTo(x0 + pw * 0.58, y0 + ph * 0.6); g.lineTo(x0 + pw * 0.8, y0 + ph * 0.6); g.stroke();
        g.fillStyle = M.marco; g.fillRect(x0, y0 + ph + 6, pw, 5);                 // la repisa de la tiza
      } else {
        const vw = Math.min(largo * 0.5, 2.2) * px, vh = Math.min(c * 0.4, 1.4) * px, x0 = (w - vw) / 2, y0 = al * 0.24;
        const gr = g.createLinearGradient(x0, y0, x0 + vw, y0 + vh); gr.addColorStop(0, M.luz); gr.addColorStop(1, M.vidrio);
        g.fillStyle = M.marco; g.fillRect(x0 - 6, y0 - 6, vw + 12, vh + 12);
        g.fillStyle = gr; g.fillRect(x0, y0, vw, vh);
        g.fillStyle = M.marco; g.fillRect(x0 + vw / 2 - 3, y0, 6, vh); g.fillRect(x0, y0 + vh / 2 - 3, vw, 6);
      }
    });
    return { piso: tex(piso), fondo: tex(pared(a, 'fondo')), lado: tex(pared(b, 'lado')) };
  }
  // Un cuadrilátero que solo se ve desde el lado de `dentro` (la pared de adelante desaparece al girar), con su textura.
  function quad(T, pts, dentro, mat) {
    const [p0, p1, p2] = pts, n = cruzV(resta(p1, p0), resta(p2, p0)), al = n[0] * dentro[0] + n[1] * dentro[1] + n[2] * dentro[2] > 0;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));   // p0 abajo a la izquierda, visto desde dentro
    geo.setIndex(al ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
    geo.computeVertexNormals();
    return new T.Mesh(geo, mat);
  }
  const cruzV = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // Un objeto que late lo hace alrededor de su centro: se mete en un grupo puesto en ese centro.
  function enCentro(T, obj, c) { const gr = new T.Group(); gr.position.set(c[0], c[1], c[2]); obj.position.sub(gr.position); gr.add(obj); return gr; }
  const DICE = { 'c-o': 'la recta que se estudia', 'c-i': 'perpendicular: da la distancia', 'c-h': 'el ángulo', tinta: 'otra recta o lo que está en el piso' };

  function construirAula(T, grupo, d, e, h, est) {
    const F = figura(d), osc = h.oscuro(), M = MUNDO[osc ? 'oscuro' : 'claro'], c0 = new T.Vector3(...F.centro).negate();
    const g = new T.Group(); g.position.copy(c0); grupo.add(g);
    const col = k => (k === 'tinta' || !k ? h.varCss('--ink', '#2d2340') : h.varCss(`--${k}`, '#555'));
    const V = p => new T.Vector3(...p), A = Kit.ambiente3d, quieto = h.ahorro || sinMovimiento() || !A;
    const tocables = [], claves = [];
    // El lugar: piso de madera y dos paredes al fondo (solo por dentro), con la pizarra y la ventana.
    // Las paredes y el piso se iluminan un poco solos (emisivo con su propia textura): de frente a la luz no quedan grises.
    const tx = texturasAula(T, M, d.a, d.b, d.c), mate = (map, ei, extra) => new T.MeshLambertMaterial(Object.assign({ map, emissive: new T.Color('#ffffff'), emissiveMap: map, emissiveIntensity: ei }, extra || {}));
    const [pA, pB, pC, pD] = F.piso;
    // El lugar no tapa rótulos ni se toca: los rótulos se atenúan solo detrás de una recta.
    const piso = quad(T, [pA, pB, pC, pD], [0, 1, 0], mate(tx.piso, 0.08)); piso.renderOrder = -3; piso.raycast = () => {}; g.add(piso);
    for (const w of F.paredes) {
      const m = quad(T, w.pts, w.dentro, mate(tx[w.cual], 0.3, { depthWrite: false })); m.renderOrder = -2; m.raycast = () => {}; g.add(m);
    }
    // La base de la maqueta: una tabla gruesa bajo el piso, un poco más grande, que apoya el aula en la mesa.
    const ancho = pB[0] - pA[0], fondo = pA[2] - pD[2], base = new T.Mesh(new T.BoxGeometry(ancho + 0.3, 0.14, fondo + 0.3),
      h.material(M.base));                                // un solo material: vivo3d libera material.dispose()
    base.position.set(ancho / 2, -0.075, -fondo / 2); base.raycast = () => {}; g.add(base);
    // Las aristas del aula, finas: el marco donde viven las rectas.
    const pts = []; for (const s of F.aristas) pts.push(...s.de, ...s.a);
    const ga = new T.BufferGeometry(); ga.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    g.add(new T.LineSegments(ga, new T.LineBasicMaterial({ color: new T.Color(M.arista), transparent: true, opacity: 0.5 })));
    // Planos de la situación (ABGH, ACGE o el piso del diedro): un velo de tinta que aparece.
    const velos = [];
    for (const c of F.caras) {
      const pos = []; for (let k = 1; k + 1 < c.pts.length; k++) pos.push(...c.pts[0], ...c.pts[k], ...c.pts[k + 1]);
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(col(c.color)), transparent: true, opacity: c.op, side: T.DoubleSide, depthWrite: false }));
      m.renderOrder = -1; m.raycast = () => {}; g.add(m); velos.push({ m, op: c.op });
    }
    // Las rectas: hilos tensos (cilindros) del color de su papel; las discontinuas, líneas punteadas.
    let copia = null;
    for (const s of F.segs) {
      let o;
      if (s.disc) {
        const gl = new T.BufferGeometry(); gl.setAttribute('position', new T.Float32BufferAttribute([...s.de, ...s.a], 3));
        o = new T.Line(gl, new T.LineDashedMaterial({ color: new T.Color(col(s.color)), dashSize: 0.12, gapSize: 0.08 })); o.computeLineDistances();
        if (s.clave) o = enCentro(T, o, por(suma(s.de, s.a), 0.5));
      } else if (s.fantasma) {
        // La copia trasladada: un hilo translúcido, más grueso que la arista sobre la que cae (se ve encima de ella).
        const m = h.barra(V(s.de), V(s.a), 0.06, col(s.color)); m.material.transparent = true; m.material.opacity = 0.5; m.material.depthWrite = false;
        o = enCentro(T, m, por(suma(s.de, s.a), 0.5)); o.userData.dice = 'una copia de EF, trasladada hasta cortar a AC';
      } else {
        o = h.barra(V(s.de), V(s.a), s.grosor === 2 ? 0.045 : 0.028, col(s.color));
        o.userData.dice = DICE[s.color];
        tocables.push(o);
        if (s.clave) o = enCentro(T, o, por(suma(s.de, s.a), 0.5));
      }
      if (s.copia) copia = { o, sube: s.copia };
      if (s.clave) claves.push(o);
      g.add(o);
    }
    for (const p of F.puntos) {
      const m = new T.Mesh(new T.SphereGeometry(0.09, h.SEG / 2, h.SEG / 4), h.material(col(p.color)));
      const o = enCentro(T, m, p.p); m.position.set(0, 0, 0); g.add(o); if (p.clave) claves.push(o);
    }
    // Vértices: bolitas pequeñas en tinta.
    for (const p of Object.values(F.V)) { const m = new T.Mesh(new T.SphereGeometry(0.045, 10, 6), h.material(M.arista)); m.position.copy(V(p)); g.add(m); }
    const arcos = [];
    for (const a of F.arcos) {
      const c = a.pts[Math.floor(a.pts.length / 2)];
      const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(a.pts.map(V)), 24, 0.03, 6), h.material(col(a.color)));
      const o = enCentro(T, m, c); g.add(o); arcos.push(o); claves.push(o);
    }
    // Ángulos rectos: un cuadradito en su propio plano, con hilos finos (se ve como rombo en perspectiva).
    for (const r of F.recto) {
      const q = 0.26, Ap = V(r.en), u = V(r.a).multiplyScalar(q), w = V(r.b).multiplyScalar(q), esq = Ap.clone().add(u).add(w);
      g.add(h.barra(Ap.clone().add(u), esq, 0.013, col('tinta')), h.barra(Ap.clone().add(w), esq, 0.013, col('tinta')));
    }
    let etqCopia = null;
    for (const r of F.rotulos) {
      const el = h.etiqueta(V(r.p).add(c0), r.texto, { color: r.color || undefined, letra: r.letra });
      if (r.sigue) etqCopia = { el, p: V(r.p).add(c0) };
    }

    // Lo que explica llega solo, una vez por situación (no al cambiar una medida): la copia de EF baja hasta A; los velos
    // aparecen; la medida late. Nada de eso cambia un número de la figura.
    // La llegada corre con su propio reloj, que arranca después de los dos primeros cuadros (el primero, con la escena
    // recién armada, puede tardar). Si la app rearma la escena mientras tanto, sigue desde donde iba.
    if (est && est.sit !== d.sit) { est.sit = d.sit; est.desde = null; est.cuadros = 0; }
    if (est && est.desde !== 'hecho' && !quieto && typeof requestAnimationFrame === 'function') {
      const DUR = A.DUR.paso * 1.4, curva = A.curvas.trasladar, yo = {};
      est.anim = yo;
      let pon, alFin;
      if (copia) {
        const y0 = copia.o.position.y;
        pon = k => {
          copia.o.position.y = y0 + copia.sube[1] * (1 - k); for (const ar of arcos) ar.visible = k >= 1;
          if (etqCopia) h.moverEtiqueta(etqCopia.el, etqCopia.p.clone().setY(etqCopia.p.y + copia.sube[1] * (1 - k)));   // el rótulo baja con ella
        };
        alFin = () => arcos.forEach(ar => A.pulso(ar));
      } else {
        // Los planos aparecen en la primera mitad; al llegar, la medida late una vez.
        pon = k => { for (const v of velos) v.m.material.opacity = v.op * Math.min(1, 2 * k); };
        alFin = () => claves.forEach(o => A.pulso(o));
      }
      const paso = () => {
        if (est.anim !== yo) return;
        const t = performance.now();
        if (est.desde === null || est.cuadros < 2) { est.desde = t; est.cuadros++; }
        const x = Math.min(1, (t - est.desde) / DUR);
        pon(curva(x)); h.pedir();
        if (x < 1) requestAnimationFrame(paso); else { est.desde = 'hecho'; alFin(); }
      };
      pon(est.desde === null ? 0 : curva(Math.min(1, (performance.now() - est.desde) / DUR)));
      requestAnimationFrame(paso);
    } else if (est) est.anim = null;
    if (est) est.claves = claves;
    return { aria: alt(d), tocables };
  }

  // ---------- En vivo ----------
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.modo, d.vista || null]),
    distancia: d => (d.modo === 'aula' ? 7.8 : 7.5), distMin: 4, distMax: 14,
    // Atmósfera común de las mesas (nucleo/kit/ambiente3d.js): luz de estudio, sombra de contacto, brillo y movimiento.
    ambiente: 'mesa',
    tocar: o => (o && o.userData && o.userData.dice) || '',
    construir(T, grupo, d, e, h) {
      if (d.modo === 'aula') return construirAula(T, grupo, d, e, h, this.est);
      const F = figura(d), c0 = new T.Vector3(...F.centro).negate();
      const g = new T.Group(); g.position.copy(c0); grupo.add(g);
      const col = k => (k === 'tinta' || !k ? h.varCss('--ink', '#2d2340') : k === 'piso' ? (h.oscuro() ? '#3a2f48' : '#e8e1d8') : h.varCss(`--${k}`, '#555'));
      const V = p => new T.Vector3(...p);
      for (const c of F.caras) {
        const pos = []; for (let k = 1; k + 1 < c.pts.length; k++) pos.push(...c.pts[0], ...c.pts[k], ...c.pts[k + 1]);
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        g.add(new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(col(c.color)), transparent: true, opacity: c.op, side: T.DoubleSide, depthWrite: false })));
        const borde = new T.BufferGeometry(); borde.setAttribute('position', new T.Float32BufferAttribute(c.pts.concat([c.pts[0]]).flat(), 3));
        const lb = new T.Line(borde, c.disc ? new T.LineDashedMaterial({ color: new T.Color(col(c.color)), dashSize: 0.14, gapSize: 0.1 }) : new T.LineBasicMaterial({ color: new T.Color(col(c.color)) }));
        if (c.disc) lb.computeLineDistances();
        g.add(lb);
      }
      for (const s of F.segs) {
        if (s.disc) {
          const gl = new T.BufferGeometry(); gl.setAttribute('position', new T.Float32BufferAttribute([...s.de, ...s.a], 3));
          const l = new T.Line(gl, new T.LineDashedMaterial({ color: new T.Color(col(s.color)), dashSize: 0.12, gapSize: 0.08 })); l.computeLineDistances(); g.add(l);
        } else g.add(h.barra(V(s.de), V(s.a), s.grosor === 2 ? 0.05 : 0.03, col(s.color)));
      }
      for (const p of F.puntos) { const m = new T.Mesh(new T.SphereGeometry(0.08, h.SEG / 2, h.SEG / 4), h.material(col(p.color))); m.position.copy(V(p.p)); g.add(m); }
      for (const a of F.arcos) g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(a.pts.map(V)), 24, 0.025, 6), h.material(col(a.color))));
      // Ángulo recto: un cuadradito en su propio plano (en el dibujo plano se vería como rombo).
      for (const r of F.recto) {
        const q = 0.22, A = V(r.en), u = V(r.a).multiplyScalar(q), w = V(r.b).multiplyScalar(q);
        const pts = [A.clone().add(u), A.clone().add(u).add(w), A.clone().add(w)];
        const gl = new T.BufferGeometry().setFromPoints(pts); g.add(new T.Line(gl, new T.LineBasicMaterial({ color: new T.Color(col('tinta')) })));
      }
      for (const r of F.rotulos) h.etiqueta(V(r.p).add(c0), r.texto, { color: r.color || undefined, letra: r.letra });
      return { aria: alt(d) };
    },
  };
  // Cada montaje lleva su estado: la última situación (lo que explica llega solo al cambiarla) y lo que late. En el
  // laboratorio, al aparecer un reto logrado («.te-invita.logrado», app/teoria.js) junto a esta figura, la medida late.
  function montar(el, op) {
    const est = {}, spec = Object.create(SPEC); spec.est = est;
    let obs = null;
    if (typeof MutationObserver === 'function') {
      let zona = el; while (zona && !(zona.querySelector && zona.querySelector('.te-zona'))) zona = zona.parentElement;
      zona = zona && zona.querySelector('.te-zona');
      if (zona) {
        obs = new MutationObserver(ms => {
          for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches('.te-invita.logrado')) {
            if (Kit.ambiente3d && est.claves) est.claves.forEach(o => Kit.ambiente3d.pulso(o));
            return;
          }
        });
        obs.observe(zona, { childList: true, subtree: true });
      }
    }
    const m = Kit.vivo3d.montar(el, spec, op), soltar = m.soltar;
    m.soltar = function () { if (obs) obs.disconnect(); est.anim = null; return soltar.apply(this, arguments); };
    return m;
  }

  return { id: 'geo-espacio-3d', dibujar, alt, montar, plano, figura };
});
