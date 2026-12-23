/*
 * Pieza «geo-poliedro-3d» (ronda 4, 15 nov 2026; ampliada el 15 dic 2026 para los juegos de Poliedros): un poliedro que
 * se gira con el dedo, se cuenta resaltando sus caras, vértices o aristas, y se abre en su desarrollo plano.
 * Se gira con el dedo sobre la base común (nucleo/kit/vivo3d.js).
 *
 * Afirmación de la figura: las mismas caras, sin estirarse, cierran el sólido; al cerrar, las aristas y los vértices
 * sueltos del desarrollo se juntan de a dos o más. Las posiciones las calcula nucleo/solidos3d.js (familia, apoyar,
 * desarrollo, vertice) y el conteo C, V, A también (conteo, aristas), no la pieza (regla 1).
 *
 * Dos maneras de usarla:
 *   1. Un poliedro: datos = { solido: id de Solidos3D.poliedro | familia: { tipo, n }, t?, resaltar?, numeros?, vista? }
 *      t: el pliegue, de 0 (desarrollo plano) a 1 (armado); sin t, el sólido armado tal cual (sin apoyarlo en una cara).
 *      resaltar: 'todo' (por defecto), 'C', 'V', 'A' o 'nada': lo que va en color; lo demás, en tinta.
 *      numeros: numera lo resaltado (C, V o A). Abierto, la copia de un vértice o de una arista lleva el mismo número
 *      que sus otras copias: al plegar, se juntan las que tienen el mismo número.
 *   2. Una escena ya calculada por un motor (los juegos de la unidad): datos = { escena, alt, vista?, clave?, distancia? }
 *      escena = { caras: [{ p: [[x, y, z]], color?, opacidad? }], aristas: [{ de, a, color?, grueso? }],
 *                 puntos: [{ p, color? }], rotulos: [{ p, texto, color? }] }
 *      color: 'c-o', 'c-i', 'c-f' o 'c-h' (sin color: tinta). Las coordenadas van tal cual, sin centrar ni escalar.
 * Colores de la unidad (regla 4): caras naranja (c-o), vértices turquesa (c-i), aristas violeta (c-f).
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
  const { resta, largo, por, suma, centro } = S.util;
  const vistaDe = d => d.vista || { giro: 25, inclinacion: 38 };
  const COLOR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd', 'c-h': '#c02a5c' };
  const QUE = { C: 'caras', V: 'vértices', A: 'aristas' };
  const r6 = x => Math.round(x * 1e6) / 1e6 + 0;
  const clavePos = p => p.map(r6).join(',');

  const poliDe = d => (d.familia ? S.familia(d.familia.tipo, d.familia.n) : S.poliedro(d.solido));
  // Orden de lectura para los números: de arriba hacia abajo y, a una misma altura, alrededor del eje desde el frente.
  const orden = ps => ps.map((p, i) => i).sort((a, b) => {
    const pa = ps[a], pb = ps[b];
    if (Math.abs(pa[1] - pb[1]) > 1e-6) return pb[1] - pa[1];
    const ang = p => { const t = Math.atan2(p[0], p[2]); return t < -1e-9 ? t + 2 * Math.PI : t; };
    return ang(pa) - ang(pb);
  });

  // Las caras en su posición para este t, centradas y a una escala que cabe en el cuadro (lo que se ve, no un dato).
  function figura(d) {
    const poli = poliDe(d), abierto = d.t !== undefined, P = abierto ? S.apoyar(poli) : poli;
    const crudas = abierto ? S.desarrollo(P, d.t).caras : P.caras.map(f => f.map(i => P.vertices[i])), todos = crudas.flat();
    const lo = [0, 1, 2].map(k => Math.min(...todos.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max(...todos.map(p => p[k])));
    const c = lo.map((x, k) => (x + hi[k]) / 2), R = Math.max(...todos.map(p => largo(resta(p, c))));
    const k = Math.min(1, 2.3 / R), caras = crudas.map(f => f.map(p => por(resta(p, c), k)));
    const vertices = [];
    for (const p of caras.flat()) if (!vertices.some(q => largo(resta(p, q)) < 1e-6)) vertices.push(p);
    return { P, caras, vertices, conteo: S.conteo(P), escala: k };
  }

  // El poliedro como escena: cada copia de un vértice o de una arista sabe de cuál es (su número).
  function escenaPoliedro(d) {
    const g = figura(d), P = g.P, res = d.resaltar || 'todo', en = q => res === 'todo' || res === q;
    const ar = S.aristas(P), idA = new Map(ar.map(([a, b], i) => [`${a}-${b}`, i]));
    const nV = new Map(orden(P.vertices).map((i, k) => [i, k + 1]));
    const medio = ar.map(([a, b]) => por(suma(P.vertices[a], P.vertices[b]), 0.5)), nA = new Map(orden(medio).map((i, k) => [i, k + 1]));
    const cen = P.caras.map(f => centro(f.map(i => P.vertices[i]))), nC = new Map(orden(cen).map((i, k) => [i, k + 1]));
    const num = !!d.numeros && !!QUE[res];
    const caras = g.caras.map(f => ({ p: f, color: en('C') ? 'c-o' : null }));
    const aristas = [], vistasA = new Set(), puntos = [], vistosV = new Set(), rotulos = [];
    g.caras.forEach((f, k) => f.forEach((p, j) => {
      const a = P.caras[k][j], b = P.caras[k][(j + 1) % f.length], q = f[(j + 1) % f.length];
      const ia = idA.get(a < b ? `${a}-${b}` : `${b}-${a}`), m = por(suma(p, q), 0.5), cl = `${ia}|${clavePos(m)}`;
      if (!vistasA.has(cl)) {
        vistasA.add(cl);
        aristas.push({ de: p, a: q, color: en('A') ? 'c-f' : null, grueso: res === 'A', n: nA.get(ia) });
        if (num && res === 'A') rotulos.push({ p: m, texto: `${nA.get(ia)}`, color: 'c-f' });
      }
      const cv = `${a}|${clavePos(p)}`;
      if (!vistosV.has(cv)) {
        vistosV.add(cv);
        puntos.push({ p, color: en('V') ? 'c-i' : null, n: nV.get(a) });
        if (num && res === 'V') rotulos.push({ p, texto: `${nV.get(a)}`, color: 'c-i' });
      }
    }));
    if (num && res === 'C') g.caras.forEach((f, k) => rotulos.push({ p: centro(f), texto: `${nC.get(k)}`, color: 'c-o' }));
    return { g, escena: { caras, aristas, puntos, rotulos } };
  }
  const escenaDe = d => (d.escena ? d.escena : escenaPoliedro(d).escena);

  function alt(d) {
    if (d.escena) return d.alt || 'Figura en 3D.';
    const g = figura(d), { C, V, A } = g.conteo, pct = Math.round((d.t === undefined ? 1 : d.t) * 100);
    // Sin género: el nombre puede ser «prisma» o «pirámide».
    const estado = pct >= 100 ? 'con todas sus caras cerradas' : pct <= 0 ? 'con su desarrollo plano extendido' : `con el pliegue al ${pct} %`;
    const res = d.resaltar || 'todo', total = { C, V, A }[res];
    const extra = QUE[res] ? ` En color, ${res === 'V' ? 'los' : 'las'} ${total} ${QUE[res]}${d.numeros ? `, con números del 1 al ${total}` : ''}.` : '';
    return `${g.P.nombre[0].toUpperCase()}${g.P.nombre.slice(1)}, ${estado}: ${C} caras, ${V} vértices y ${A} aristas. ${C} + ${V} = ${A} + 2.${extra}`;
  }

  // ---------- Respaldo plano: caras de atrás hacia adelante ----------
  function plano(d) {
    const v = vistaDe(d), e = escenaDe(d), E = 52, W = 320, H = 260;
    const p3 = p => S.proyectar(p, v), p2 = q => [W / 2 + q[0] * E, H / 2 - q[1] * E];
    const caras = e.caras.map(f => { const q = f.p.map(p3); return { pts: q.map(p2), z: centro(q)[2], color: f.color, opacidad: f.opacidad }; }).sort((a, b) => a.z - b.z);
    return { W, H, caras,
      aristas: (e.aristas || []).map(s => ({ de: p2(p3(s.de)), a: p2(p3(s.a)), color: s.color, grueso: s.grueso })),
      vertices: (e.puntos || []).map(p => ({ p: p2(p3(p.p)), color: p.color })),
      rotulos: (e.rotulos || []).map(r => ({ p: p2(p3(r.p)), texto: r.texto, color: r.color })) };
  }
  const tinte = c => (c ? `var(--${c}, ${COLOR[c]})` : 'currentColor');
  const escXml = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const pl = plano(d), n = x => Math.round(x * 100) / 100, pts = c => c.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    const caras = pl.caras.map(c => `<polygon points="${pts(c.pts)}" fill="${tinte(c.color)}" fill-opacity="${c.opacidad ?? (c.color ? 0.35 : 0.08)}" stroke="none"/>`).join('');
    const lin = pl.aristas.map(s => `<line x1="${n(s.de[0])}" y1="${n(s.de[1])}" x2="${n(s.a[0])}" y2="${n(s.a[1])}" stroke="${tinte(s.color)}" stroke-width="${s.grueso ? 3.2 : s.color ? 2.2 : 1.3}" stroke-linecap="round"${s.color ? '' : ' stroke-opacity="0.75"'}/>`).join('');
    const vert = pl.vertices.map(q => `<circle cx="${n(q.p[0])}" cy="${n(q.p[1])}" r="${q.color ? 3.4 : 2}" fill="${tinte(q.color)}"/>`).join('');
    const rot = pl.rotulos.map(r => `<text x="${n(r.p[0])}" y="${n(r.p[1] + 4.5)}" text-anchor="middle" font-size="13" font-weight="700" fill="${tinte(r.color)}" stroke="var(--card, #fff)" stroke-width="3" paint-order="stroke">${escXml(r.texto)}</text>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${escXml(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${caras}${lin}${vert}${rot}</svg>`;
  }

  // ---------- En vivo ----------
  const SPEC = {
    inclinacionMin: -85,   // figura suelta, sin mesa: también se mira desde abajo (nucleo/kit/vivo3d.js)
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    // Cambiar el sólido, el pliegue o lo resaltado no mueve la cámara: el alumno sigue mirando desde donde giró.
    clave: d => JSON.stringify([d.escena ? `escena:${d.clave || ''}` : 'poliedro', d.vista || null]),
    distancia: d => (d && d.distancia) || 8, distMin: 4, distMax: 14,
    construir(T, grupo, d, e, h) {
      const esc = escenaDe(d), osc = h.oscuro(), tinta = h.varCss('--ink', '#2d2340');
      const col = c => (c ? h.varCss(`--${c}`, COLOR[c]) : tinta);
      // Caras: una malla por color (no una por cara), dobles y semitransparentes para ver lo de atrás.
      const porColor = new Map();
      for (const f of esc.caras) {
        const k = `${f.color || ''}|${f.opacidad ?? ''}`;
        if (!porColor.has(k)) porColor.set(k, { color: f.color, opacidad: f.opacidad, tri: [] });
        const t = porColor.get(k).tri;
        for (let i = 1; i + 1 < f.p.length; i++) t.push(...f.p[0], ...f.p[i], ...f.p[i + 1]);
      }
      for (const { color, opacidad, tri } of porColor.values()) {
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(tri, 3)); geo.computeVertexNormals();
        const c = color ? col(color) : (osc ? '#4a3d5c' : '#e9e0f2');
        grupo.add(new T.Mesh(geo, h.material(c, { side: T.DoubleSide, transparent: true, opacity: opacidad ?? (color ? 0.42 : 0.3), depthWrite: false,
          polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })));
      }
      // Aristas: cilindros repetidos (InstancedMesh), uno por color y grosor; así se ven gruesas también en el celular.
      const cil = new Map();
      for (const s of esc.aristas || []) {
        const k = `${s.color || ''}|${s.grueso ? 1 : 0}`;
        if (!cil.has(k)) cil.set(k, { color: s.color, r: s.grueso ? 0.055 : s.color ? 0.035 : 0.02, lista: [] });
        cil.get(k).lista.push(s);
      }
      const arriba = new T.Vector3(0, 1, 0), m = new T.Matrix4(), q = new T.Quaternion();
      for (const { color, r, lista } of cil.values()) {
        const malla = new T.InstancedMesh(new T.CylinderGeometry(r, r, 1, Math.max(6, h.SEG / 3)), h.material(col(color)), lista.length);
        lista.forEach((s, i) => {
          const a = new T.Vector3(...s.de), b = new T.Vector3(...s.a), v = new T.Vector3().subVectors(b, a), L = v.length() || 1e-6;
          q.setFromUnitVectors(arriba, v.clone().normalize());
          m.compose(a.clone().addScaledVector(v, 0.5), q, new T.Vector3(1, L, 1));
          malla.setMatrixAt(i, m);
        });
        grupo.add(malla);
      }
      // Vértices: esferas repetidas, una malla por color.
      const bolas = new Map();
      for (const p of esc.puntos || []) { const k = p.color || ''; if (!bolas.has(k)) bolas.set(k, []); bolas.get(k).push(p.p); }
      for (const [k, lista] of bolas) {
        const r = k ? 0.09 : 0.045;
        const bola = new T.InstancedMesh(new T.SphereGeometry(r, h.SEG / 2, h.SEG / 4), h.material(col(k || null)), lista.length);
        lista.forEach((p, i) => { m.makeTranslation(p[0], p[1], p[2]); bola.setMatrixAt(i, m); });
        grupo.add(bola);
      }
      // Rótulos: texto real, del color de lo que cuentan (regla 4).
      for (const r of esc.rotulos || []) h.etiqueta(new T.Vector3(...r.p), r.texto, r.color ? { color: r.color } : undefined);
      return { aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'geo-poliedro-3d', dibujar, alt, montar, plano, figura, escena: escenaDe };
});
