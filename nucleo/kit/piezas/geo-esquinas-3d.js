/*
 * Pieza «geo-esquinas-3d» (Mesa 1.0, dic 2026): un poliedro al que se le cortan las esquinas. Cada corte rebana un
 * vértice con un plano; la cara nueva sale en naranja y el sólido se gira con el dedo (nucleo/kit/vivo3d.js).
 *
 * Afirmación de la figura: cortar una esquina cambia las tres cuentas (una cara más, el vértice se cambia por tantos
 * vértices como aristas llegaban a él, y esas aristas nuevas), pero C + V = A + 2 se sigue cumpliendo. Con el corte a
 * la mitad de la arista, los cortes vecinos se tocan y las cuentas vuelven a cambiar. El sólido cortado (vértices,
 * caras, cuáles son nuevas) y el conteo los calcula nucleo/solidos3d.js (recortar, cortar), no la pieza (regla 1).
 *
 * Al cambiar los cortes, el cuchillo entra animado (medio segundo): cada cuadro es el sólido que da el motor con la
 * profundidad de ese momento. Con movimiento reducido, el cambio es directo.
 *
 * datos = { solido: id de Solidos3D.poliedro, k: esquinas cortadas, q: profundidad (fracción de la arista, hasta 1/2), vista? }
 * Colores (los de la unidad): caras nuevas naranja (c-o), vértices turquesa (c-i), aristas violeta (c-f); el resto del
 * sólido, en tinta.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const S = nodo ? require('../../solidos3d.js') : root.Solidos3D;
  const api = fabrica(Kit, S, root);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, S, root) {
  'use strict';
  const { resta, suma, por, punto, centro } = S.util;
  const vistaDe = d => d.vista || { giro: -38, inclinacion: 26 };
  const POLIGONO = { 3: 'triángulo', 4: 'cuadrilátero', 5: 'pentágono', 6: 'hexágono', 7: 'heptágono', 8: 'octágono', 9: 'eneágono', 10: 'decágono', 12: 'dodecágono' };
  const nombrePol = n => POLIGONO[n] || `polígono de ${n} lados`;
  const DUR = 520;
  const MAX_A = 96, MAX_V = 64;

  // Profundidad de cada vértice para estos datos: { vértice: q }.
  function profundidades(d) {
    const P = S.poliedro(d.solido), o = S.ordenEsquinas(P), r = {};
    for (const i of o.slice(0, Math.max(0, Math.min(d.k, o.length)))) r[i] = d.q;
    return r;
  }
  const figura = d => S.recortar(d.solido, d.k, d.q);

  function alt(d) {
    const r = figura(d), { C, V, A } = r.conteo, total = r.original.vertices.length, nom = r.nombre[0].toUpperCase() + r.nombre.slice(1);
    const cortes = r.cortadas === 0 ? 'sin cortes'
      : `con ${r.cortadas === total ? `sus ${total} esquinas cortadas` : `${r.cortadas} de sus ${total} esquinas cortadas`} al ${Math.round(d.q * 100)} % de la arista`;
    return `${nom} ${cortes}: ${C} caras, ${V} vértices y ${A} aristas. ${C} + ${V} = ${A} + 2.`;
  }

  // ---------- Respaldo plano: caras de atrás hacia adelante ----------
  function plano(d) {
    const v = vistaDe(d), r = figura(d), E = 62, W = 320, H = 260;
    const p2 = p => { const q = S.proyectar(p, v); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const caras = r.caras.map((f, k) => { const q = f.map(i => p2(r.vertices[i])); return { pts: q, z: q.reduce((s, x) => s + x[2], 0) / q.length, nueva: r.nuevas[k] }; })
      .sort((a, b) => a.z - b.z);
    return { W, H, caras, vertices: r.vertices.map(p2) };
  }
  function dibujar(d) {
    const pl = plano(d), n = x => Math.round(x * 100) / 100, pts = c => c.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    const caras = pl.caras.map(c => c.nueva
      ? `<polygon class="kit-cara-nueva" points="${pts(c.pts)}" fill="var(--c-o, #a95300)" fill-opacity="0.85" stroke="var(--c-f, #6b3fb3)" stroke-width="2" stroke-linejoin="round"/>`
      : `<polygon points="${pts(c.pts)}" fill="var(--surface, #fffaf6)" fill-opacity="0.7" stroke="var(--c-f, #6b3fb3)" stroke-width="2" stroke-linejoin="round"/>`).join('');
    const vert = pl.vertices.map(p => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="3.4" fill="var(--c-i, #0f8a8a)"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${caras}${vert}</svg>`;
  }

  // ---------- En vivo ----------
  const lento = () => !!(root && root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Arma el sólido cortado con estas profundidades dentro de grupo.userData.cuerpo (lo que cambia en cada cuadro).
  function armar(T, grupo, d, prof, h, conCuchillo) {
    const u = grupo.userData, P = u.P;
    // Los materiales, el plano del cuchillo y las mallas repetidas se reusan: se libera solo la geometría de cada cara.
    if (u.cuerpo) { grupo.remove(u.cuerpo); u.cuerpo.traverse(o => { if (o.geometry && !o.userData.fija) o.geometry.dispose(); }); }
    const cuerpo = new T.Group(); u.cuerpo = cuerpo; grupo.add(cuerpo);
    const r = S.cortar(P, prof), V = r.vertices;
    u.tocables.length = 0;
    r.caras.forEach((f, k) => {
      const tri = [];
      for (let j = 1; j + 1 < f.length; j++) tri.push(...V[f[0]], ...V[f[j]], ...V[f[j + 1]]);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(tri, 3)); g.computeVertexNormals();
      const m = new T.Mesh(g, r.nuevas[k] ? u.matNueva : u.matCara);
      m.userData.dice = r.nuevas[k] ? `Cara nueva: un ${nombrePol(f.length)}. La dejó el corte.` : `Cara de antes: ahora es un ${nombrePol(f.length)}.`;
      cuerpo.add(m); u.tocables.push(m);
    });
    // Aristas y vértices: dos mallas repetidas (InstancedMesh) que se reusan en cada cuadro.
    const M = new T.Matrix4(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), esc = new T.Vector3();
    const ar = S.aristas(r);
    ar.forEach(([a, b], k) => {
      const A = new T.Vector3(...V[a]), B = new T.Vector3(...V[b]), dir = B.clone().sub(A), L = dir.length();
      Q.setFromUnitVectors(Y, dir.normalize()); esc.set(1, L, 1);
      M.compose(A.clone().add(B).multiplyScalar(0.5), Q, esc); u.tubos.setMatrixAt(k, M);
    });
    u.tubos.count = ar.length; u.tubos.instanceMatrix.needsUpdate = true;
    V.forEach((p, k) => { M.makeTranslation(p[0], p[1], p[2]); u.bolas.setMatrixAt(k, M); });
    u.bolas.count = V.length; u.bolas.instanceMatrix.needsUpdate = true;
    u.tubos.boundingSphere = u.bolas.boundingSphere = null;             // el rayo de los rótulos la recalcula
    cuerpo.add(u.tubos, u.bolas);
    // El cuchillo: el plano de cada corte que está entrando, tenue (solo durante la transición).
    for (const pl of conCuchillo ? r.planos.filter(x => conCuchillo.has(x.vertice)) : []) {
      const Pv = P.vertices[pl.vertice], c = resta(Pv, por(pl.n, punto(pl.n, Pv) - pl.d));
      const m = new T.Mesh(u.hoja, u.matHoja); m.userData.fija = true;
      m.position.set(...c); m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...pl.n));
      cuerpo.add(m);
    }
    // El rótulo va encima de la cara nueva del primer corte: la esquina de adelante y arriba, que en la vista de partida se
    // ve siempre (la del último corte puede quedar atrás).
    const ult = (prof[u.orden[0]] || 0) > 1e-9 ? u.orden[0] : undefined;
    const k = ult === undefined ? -1 : r.caras.findIndex((f, j) => r.nuevas[j] && r.planos.some(pl => pl.vertice === ult
      && Math.abs(punto(pl.n, centro(f.map(i => V[i]))) - pl.d) < 1e-6));
    if (u.etq) {
      if (k < 0) u.etq.style.visibility = 'hidden';
      else {
        const c = centro(r.caras[k].map(i => V[i])), pl = r.planos.find(x => x.vertice === ult);
        h.moverEtiqueta(u.etq, new T.Vector3(...suma(c, por(pl.n, 0.3))), 'cara nueva');
        u.etq.style.visibility = '';
      }
    }
    return r;
  }
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.solido, d.vista || null]),
    // El encuadre sigue al tamaño del sólido sin cortar (el tetraedro es más chico que el cubo).
    distancia: d => 3.7 * Math.max(...S.poliedro(d.solido).vertices.map(p => Math.hypot(...p))),
    forma: d => d.solido,
    construir(T, grupo, d, e, h) {
      const u = grupo.userData, nar = h.varCss('--c-o', '#a95300'), tur = h.varCss('--c-i', '#0f8a8a'), vio = h.varCss('--c-f', '#6b3fb3');
      u.P = S.poliedro(d.solido); u.orden = S.ordenEsquinas(u.P); u.tocables = []; u.paso = 0;
      u.matCara = h.material(h.oscuro() ? '#4a3f58' : '#fbf6f1', { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
      u.matNueva = h.material(nar, { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
      u.matHoja = new T.MeshBasicMaterial({ color: new T.Color(h.varCss('--brand', '#7f5ae0')), transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide });
      u.hoja = new T.PlaneGeometry(1.5, 1.5);
      // Capacidad: el dodecaedro y el icosaedro cortados llegan a 90 aristas y 60 vértices.
      u.tubos = new T.InstancedMesh(new T.CylinderGeometry(0.028, 0.028, 1, Math.max(6, h.SEG / 3)), h.material(vio), MAX_A);
      u.bolas = new T.InstancedMesh(new T.SphereGeometry(0.065, h.SEG / 2, h.SEG / 4), h.material(tur), MAX_V);
      // Sus instancias cambian en cada corte: sin recorte por cámara (la esfera que las envuelve se calcula una vez).
      for (const o of [u.tubos, u.bolas]) { o.userData.fija = true; o.frustumCulled = false; }
      // Lo que se reusa se libera cuando la base limpia el grupo (recorre sus hijos): cuelga, invisible, de un grupo propio.
      const fijo = new T.Group(); fijo.visible = false; grupo.add(fijo);
      for (const m of [u.matCara, u.matNueva, u.matHoja]) { const x = new T.Mesh(u.hoja, m); x.layers.set(1); fijo.add(x); }   // capa 1: ningún rayo la toca
      u.etq = h.etiqueta(new T.Vector3(0, 0, 0), 'cara nueva', { color: 'c-o' });
      u.prof = profundidades(d);
      armar(T, grupo, d, u.prof, h, null);
      return { tocables: u.tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.dice) || '',
    mover(T, grupo, d, e, h) {
      const u = grupo.userData;
      if (!u.P) return false;
      const meta = profundidades(d), desde = Object.assign({}, u.prof);
      const ids = [...new Set(Object.keys(meta).concat(Object.keys(desde)))].map(Number);
      const cambian = new Set(ids.filter(i => Math.abs((meta[i] || 0) - (desde[i] || 0)) > 1e-9));
      if (!cambian.size) return true;
      const paso = ++u.paso;
      if (lento() || typeof requestAnimationFrame !== 'function' || !h.pedir) {
        u.prof = meta; armar(T, grupo, d, meta, h, null); return true;
      }
      const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
      const cuadro = ahora => {
        if (u.paso !== paso || !grupo.parent) return;                      // otro cambio tomó el relevo, o se desmontó
        const x = Math.min(1, (ahora - t0) / DUR), f = 1 - Math.pow(1 - x, 3), prof = {};
        for (const i of ids) { const q = (desde[i] || 0) + ((meta[i] || 0) - (desde[i] || 0)) * f; if (q > 0.004) prof[i] = q; }
        u.prof = x < 1 ? prof : meta;
        armar(T, grupo, d, u.prof, h, x < 1 ? cambian : null);
        h.pedir();
        if (x < 1) requestAnimationFrame(cuadro);
      };
      requestAnimationFrame(cuadro);
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'geo-esquinas-3d', dibujar, alt, montar, plano, figura, profundidades };
});
