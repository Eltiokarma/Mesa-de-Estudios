/*
 * Pieza «quim-cristal-3d» (Mesa 4, 17 dic 2026; docs/3d.md): un cristal de verdad, del objeto de todos los días a su
 * celda. Primero se ve el objeto (un grano de sal, un clavo de hierro, una bobina de cobre, un diamante tallado, un cubo
 * de hielo que flota en agua); la cámara «entra» y el objeto se cambia por su celda; después se cuentan, uno por uno, los
 * trozos de átomo que le tocan a la celda o los vecinos que toca un átomo. Va sobre la base común nucleo/kit/vivo3d.js,
 * con la atmósfera de las mesas (ambiente: 'mesa', docs/3d.md §7).
 *
 * Reusa la geometría de quim-red-3d (gajo, tapas, girar y rotulos: el trozo de esfera que queda dentro del cubo y el
 * rótulo de cada fracción). Es una pieza aparte porque trae atmósfera, colores de elemento y objetos: quim-red-3d sigue
 * igual para la idea 2 y la mesa «La celda que se repite».
 *
 * Afirmación de la figura: de cada átomo solo cuenta, para la celda, el trozo que queda dentro del cubo; cada átomo toca
 * a sus vecinos más cercanos. Los sitios, las fracciones, los vecinos, la densidad, la parte hundida del hielo y el
 * avance del recorrido los calcula nucleo/cristal3d.js (regla 1); la pieza solo los dibuja. Girar no cambia nada.
 *
 * datos = {
 *   vista:   'celda' | 'vecinos',
 *   objeto:  'grano' | 'clavo' | 'bobina' | 'gema' | 'hielo',   el objeto de todos los días
 *   sitios:  [{ p, especie, fraccion, dentro, r }]   (celda; r: radio dibujado, en aristas)
 *   orden:   [índices de sitios]                     (celda: en qué orden se cuentan)
 *   bloque:  { puntos, especies, centro, vecinos, n }, radios: { especie: r }   (vecinos)
 *   colores: { especie: { claro, oscuro } }          colores de elemento (nucleo/elementos.js)
 *   nombres: { especie: 'Na⁺' }                      rótulos de especie (solo si hay más de una, o en vecinos)
 *   recorrido: { objeto, red, contados }             de Cristal3D.recorrido(t)
 *   cuenta:  texto del rótulo de la cuenta («= 2,5» o «5 vecinos»)
 *   rotuloObjeto: texto del rótulo del objeto («clavo de hierro»), hundido: parte bajo el agua (hielo)
 *   giro, vista3: { giro, inclinacion }, alt
 * }
 * Colores (regla 4): las fracciones y la cuenta de la celda, turquesa c-i (partículas por celda); los vecinos y sus
 * uniones, violeta c-f (número de coordinación); los átomos, con su color de elemento; los objetos, con el suyo (acero,
 * cobre, sal, gema, hielo y agua), todos a ΔE00 ≥ 20 del turquesa y del violeta (lo comprueba la prueba).
 * Animación (docs/3d.md §6): forma(datos) solo depende del cristal y la vista; mover gira el pivote, funde el objeto con
 * la celda, enciende lo contado (con un latido, Kit.ambiente3d.pulso) y mueve los rótulos. No se rearma en cada cuadro.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) { require('../vivo3d.js'); require('./quim-red-3d.js'); }
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const RED = () => Kit.piezas['quim-red-3d'];
  const rad = g => g * Math.PI / 180;
  // Colores propios de los objetos (no son variables): acero, cobre, sal, gema, hielo y agua; en claro y en oscuro.
  const OBJETO = { acero: ['#8c8b85', '#8c8b85'], cobre: ['#b8693a', '#d98a55'], sal: ['#ece6da', '#ece6da'], gema: ['#cfe3ee', '#cfe3ee'],
    hielo: ['#d6eef8', '#d6eef8'], agua: ['#2f6fb0', '#4a8fd0'] };
  const COLOR_RESPALDO = { claro: '#6b5f78', oscuro: '#c9bfd6' };
  const vistaDe = d => d.vista3 || { giro: 30, inclinacion: 22 };
  const lado = d => (d.vista === 'vecinos' && d.bloque && d.bloque.n === 2 ? 1.5 : 2.4);
  const nDe = d => (d.vista === 'vecinos' && d.bloque ? d.bloque.n : 1);
  const aEscena = (d, p) => p.map(x => (x - nDe(d) / 2) * lado(d));
  const colorDe = (d, e, oscuro) => ((d.colores || {})[e] || COLOR_RESPALDO)[oscuro ? 'oscuro' : 'claro'];
  const rec = d => d.recorrido || { objeto: 0, red: 1, contados: Infinity };
  const contadoCelda = d => { const r = rec(d), s = new Set((d.orden || []).slice(0, r.contados)); return i => s.has(i); };
  const contadoVecino = d => { const r = rec(d); return k => k < r.contados; };

  function alt(d) {
    if (d.alt) return d.alt;
    if (d.vista === 'vecinos') return `Bloque del cristal: el átomo elegido toca a ${d.bloque.vecinos.length} vecinos.`;
    return `Celda del cristal: ${d.sitios.length} trozos de átomo dentro del cubo, ${Kit.formatear(d.sitios.reduce((t, s) => t + s.fraccion, 0), 2)} en total.`;
  }

  // ---------- Respaldo plano: la celda o el bloque con lo contado hasta ahora ----------
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 38, N = nDe(d), girar = RED().girar;
    const p2 = p => { const q = girar(aEscena(d, p), v.giro + (d.giro || 0), v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const aristas = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) aristas.push([p2([0, i, j]), p2([N, i, j])], [p2([i, 0, j]), p2([i, N, j])], [p2([i, j, 0]), p2([i, j, N])]);
    let esferas, enlaces = [];
    if (d.vista === 'vecinos') {
      const b = d.bloque, cuenta = contadoVecino(d), pos = new Map(b.vecinos.map((i, k) => [i, k]));
      esferas = b.puntos.map((p, i) => ({ c: p2(p), r: (d.radios[b.especies[i]] || 0.1) * lado(d) * E, especie: b.especies[i],
        clase: i === b.centro ? 'centro' : pos.has(i) ? (cuenta(pos.get(i)) ? 'vecino' : 'por-contar') : 'otro' }));
      enlaces = b.vecinos.filter((i, k) => cuenta(k)).map(i => [p2(b.puntos[b.centro]), p2(b.puntos[i])]);
    } else {
      const cuenta = contadoCelda(d);
      esferas = d.sitios.map((s, i) => ({ c: p2(s.p), r: s.r * lado(d) * E, especie: s.especie, fraccion: s.fraccion, clase: cuenta(i) ? 'contado' : 'por-contar' }));
    }
    esferas.sort((a, b) => a.c[2] - b.c[2]);
    const rotulos = d.vista === 'vecinos' ? [] : RED().rotulos({ sitios: d.sitios, vista: v }).map(x => ({ texto: x.texto, c: p2(x.p) }));
    return { W, H, aristas, esferas, enlaces, rotulos };
  }
  function dibujar(d) {
    const pl = plano(d), k = x => Math.round(x * 10) / 10;
    const OP = { contado: 0.9, vecino: 0.9, centro: 0.95, 'por-contar': 0.25, otro: 0.12 };
    const ar = pl.aristas.map(([a, b]) => `<line x1="${k(a[0])}" y1="${k(a[1])}" x2="${k(b[0])}" y2="${k(b[1])}"/>`).join('');
    const en = pl.enlaces.map(([a, b]) => `<line x1="${k(a[0])}" y1="${k(a[1])}" x2="${k(b[0])}" y2="${k(b[1])}" stroke="var(--c-f, #6b3dbd)" stroke-width="3"/>`).join('');
    const es = pl.esferas.map(e => `<circle cx="${k(e.c[0])}" cy="${k(e.c[1])}" r="${k(e.r)}" fill="${colorDe(d, e.especie, false)}" fill-opacity="${OP[e.clase]}" stroke="${e.clase === 'vecino' ? 'var(--c-f, #6b3dbd)' : 'currentColor'}" stroke-opacity="${e.clase === 'vecino' ? 1 : 0.3}" class="kit-${e.clase}"/>`).join('');
    const ro = pl.rotulos.map(x => `<text x="${k(x.c[0])}" y="${k(x.c[1])}" font-size="15" font-weight="700" fill="var(--c-i, #07746e)" text-anchor="middle" dy="5">${x.texto}</text>`).join('');
    const cu = d.cuenta ? `<text x="${pl.W / 2}" y="18" font-size="15" font-weight="700" fill="var(${d.vista === 'vecinos' ? '--c-f, #6b3dbd' : '--c-i, #07746e'})" text-anchor="middle">${d.cuenta}</text>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">`
      + `<g class="kit-aristas" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2">${ar}</g><g class="kit-enlaces">${en}</g><g class="kit-esferas">${es}</g><g class="kit-rotulos">${ro}${cu}</g></svg>`;
  }

  // ---------- Los objetos de todos los días (armados con código) ----------
  function objeto(T, d, h, mat) {
    const g = new T.Group(), c = n => OBJETO[n][h.oscuro ? 1 : 0], piezas = [];
    const poner = (geo, color, op, extra) => { const m = new T.Mesh(geo, mat(color, op, extra)); g.add(m); piezas.push(m); return m; };
    if (d.objeto === 'grano') {
      for (const [s, x, y, z, ry] of [[1.3, 0, 0, 0, 0.3], [0.55, 1.15, -0.37, 0.45, 0.8], [0.4, -1.05, -0.45, 0.6, -0.4]]) {
        const m = poner(new T.BoxGeometry(s, s, s), c('sal'), 0.96); m.position.set(x, y, z); m.rotation.set(0.1, ry, 0.05);
      }
    } else if (d.objeto === 'clavo') {
      const cuerpo = new T.Group(); g.add(cuerpo);
      const add = (geo, y) => { const m = new T.Mesh(geo, mat(c('acero'), 1)); m.position.y = y; cuerpo.add(m); piezas.push(m); };
      add(new T.CylinderGeometry(0.36, 0.36, 0.1, h.SEG), 1.35);
      add(new T.CylinderGeometry(0.11, 0.11, 2.5, h.SEG / 2), 0.05);
      add(new T.ConeGeometry(0.11, 0.45, h.SEG / 2).rotateX(Math.PI), -1.42);
      cuerpo.rotation.z = -0.9;
    } else if (d.objeto === 'bobina') {
      const pts = [];
      for (let i = 0; i <= 120; i++) { const a = i / 120 * 4.5 * 2 * Math.PI; pts.push(new T.Vector3(0.75 * Math.cos(a), -0.9 + 1.8 * i / 120, 0.75 * Math.sin(a))); }
      poner(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 240, 0.1, h.ahorro ? 6 : 8, false), c('cobre'), 1);
      const cola = poner(new T.CylinderGeometry(0.1, 0.1, 0.9, 8), c('cobre'), 1); cola.position.set(0.75, 1.3, 0);
    } else if (d.objeto === 'gema') {
      const corona = poner(new T.CylinderGeometry(0.78, 1.36, 0.48, 8), c('gema'), 0.92, { flatShading: true, shininess: 120 }); corona.position.y = 0.38;
      const pab = poner(new T.ConeGeometry(1.36, 1.3, 8).rotateX(Math.PI), c('gema'), 0.92, { flatShading: true, shininess: 120 }); pab.position.y = -0.51;
      g.rotation.x = 0.25;
    } else if (d.objeto === 'hielo') {
      // Agua en un bloque y el cubo de hielo encima: lo hundido es d.hundido (ρ hielo / ρ agua, del motor).
      const lado = 1.1, nivel = 0.25, hundido = Math.max(0, Math.min(1, d.hundido || 1));
      const agua = poner(new T.BoxGeometry(3.2, 1.4, 2.0), c('agua'), 0.68, { depthWrite: false }); agua.position.y = nivel - 0.7;
      const cubo = poner(new T.BoxGeometry(lado, lado, lado), c('hielo'), 0.9); cubo.position.y = nivel - hundido * lado + lado / 2; cubo.rotation.y = 0.5;
      g.userData.encima = new T.Vector3(0, nivel + (1 - hundido) * lado + 0.25, 0);
    }
    for (const m of piezas) m.userData.base = m.material.opacity;
    return { g, piezas };
  }

  // Une el trozo de esfera y sus tapas en una sola geometría (una malla por sitio: la sal tiene 27 sitios).
  function trozo(T, r, dentro, SEG) {
    const P = RED(), gj = P.gajo(...dentro), ejes = [new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1)];
    const partes = [new T.SphereGeometry(r, SEG, Math.round(SEG * 0.7), gj.phiStart, gj.phiLength, gj.thetaStart, gj.thetaLength)];
    for (const t of P.tapas(dentro)) {
      partes.push(new T.CircleGeometry(r, SEG, t.sector[0], t.sector[1]).applyMatrix4(new T.Matrix4().makeBasis(ejes[t.u], ejes[t.v], ejes[t.eje])));
    }
    const pos = [], nor = [];
    for (const p of partes) {
      const q = p.index ? p.toNonIndexed() : p;
      pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array);
      p.dispose(); if (q !== p) q.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    return g;
  }

  // ---------- En vivo ----------
  const pulso = o => { if (Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(o); };
  const SPEC = {
    inclinacionMin: -85,   // figura suelta, sin mesa: también se mira desde abajo (nucleo/kit/vivo3d.js)
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.objeto, d.vista, d.vista3 || null]),
    distancia: d => (d.vista === 'vecinos' && d.bloque && d.bloque.n === 2 ? 9.6 : 8.8),
    forma: d => JSON.stringify([d.objeto, d.vista, d.sitios || null, d.bloque || null, d.radios || null, d.orden || null, d.hundido || null, d.vista3 || null]),
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.pivote);
      if (!piv) return false;
      const u = piv.userData, r = rec(d), Y = new T.Vector3(0, 1, 0), a = rad(d.giro || 0);
      piv.rotation.y = a;
      // El objeto se agranda y se desvanece (la cámara «entra»); la celda llega desde chica.
      u.objeto.g.scale.setScalar(1 + 2.2 * r.red); u.objeto.g.visible = r.objeto > 0.01;
      for (const m of u.objeto.piezas) m.material.opacity = m.userData.base * r.objeto;
      u.red.scale.setScalar(0.3 + 0.7 * r.red); u.red.visible = r.red > 0.01;
      u.aristas.material.opacity = 0.55 * r.red;
      const cuenta = d.vista === 'vecinos' ? contadoVecino(d) : contadoCelda(d);
      for (const x of u.contables) {
        const si = cuenta(x.k), op = r.red * (si ? 1 : x.tenue);
        x.m.material.opacity = op; x.m.material.depthWrite = op > 0.9; x.m.material.transparent = op < 0.999;
        if (x.union) x.union.visible = si && r.red > 0.5;
        if (si && !x.visto && u.armado && r.red > 0.99) pulso(x.m);
        x.visto = si;
      }
      for (const x of u.tenues) { x.material.opacity = x.userData.base * r.red; }
      if (u.centro) { u.centro.material.opacity = r.red; u.centro.material.transparent = r.red < 0.999; }
      for (const x of u.rotulos) {
        const ver = typeof x.ver === 'function' ? x.ver(d, r) : true;
        x.el.style.visibility = ver ? '' : 'hidden';
        h.moverEtiqueta(x.el, x.base.clone().multiplyScalar(x.escala ? (x.escala === 'red' ? 0.3 + 0.7 * r.red : 1 + 2.2 * r.red) : 1).applyAxisAngle(Y, a), x.texto ? x.texto(d) : undefined);
      }
      return true;
    },
    construir(T, caja, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), turquesa = h.varCss('--c-i', '#07746e'), violeta = h.varCss('--c-f', '#6b3dbd');
      const L = lado(d), N = nDe(d), V = p => new T.Vector3(...aEscena(d, p)), Y = new T.Vector3(0, 1, 0);
      const mat = (color, op, extra) => h.material(color, Object.assign({ transparent: true, opacity: op === undefined ? 1 : op }, extra || {}));
      const piv = new T.Group(); caja.add(piv); piv.rotation.y = rad(d.giro || 0);
      const u = piv.userData = { pivote: true, rotulos: [], contables: [], tenues: [] };
      const rotulo = (pos, texto, o, extra) => u.rotulos.push(Object.assign({ el: h.etiqueta(pos.clone().applyAxisAngle(Y, rad(d.giro || 0)), texto, o), base: pos.clone() }, extra || {}));
      // El objeto de todos los días.
      u.objeto = objeto(T, d, h, mat); piv.add(u.objeto.g);
      if (d.rotuloObjeto) rotulo(u.objeto.g.userData.encima || new T.Vector3(0, 1.75, 0), d.rotuloObjeto, null, { escala: 'objeto', ver: (dd, r) => r.objeto > 0.5 });
      // La red: aristas de las celdas.
      const red = u.red = new T.Group(); piv.add(red);
      const pos = [];
      for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
        for (const [a, b] of [[[0, i, j], [N, i, j]], [[i, 0, j], [i, N, j]], [[i, j, 0], [i, j, N]]]) pos.push(...aEscena(d, a), ...aEscena(d, b));
      }
      const ga = new T.BufferGeometry(); ga.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      u.aristas = new T.LineSegments(ga, new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.55 }));
      red.add(u.aristas);
      const SEG = h.ahorro ? 12 : Math.min(h.SEG, 20);
      const enRed = { escala: 'red', ver: (dd, r) => r.red > 0.95 };
      // Al terminar de armar, todo queda como en este momento del recorrido (sin latidos: solo laten los que se cuentan).
      const listo = () => { SPEC.mover(T, caja, d, e, h); u.armado = true; return { aria: alt(d) }; };
      if (d.vista === 'vecinos') {
        const b = d.bloque, vec = new Set(b.vecinos), m4 = new T.Matrix4();
        // Los demás átomos, tenues, en una malla por especie.
        for (const esp of [...new Set(b.especies)]) {
          const lista = b.puntos.map((p, i) => i).filter(i => i !== b.centro && !vec.has(i) && b.especies[i] === esp);
          if (!lista.length) continue;
          const im = new T.InstancedMesh(new T.SphereGeometry(d.radios[esp] * L, 12, 8), mat(colorDe(d, esp, h.oscuro), 0.22, { depthWrite: false }), lista.length);
          lista.forEach((i, k) => { m4.makeTranslation(...aEscena(d, b.puntos[i])); im.setMatrixAt(k, m4); });
          im.userData.base = 0.22; red.add(im); u.tenues.push(im);
        }
        const pc = b.puntos[b.centro];
        u.centro = new T.Mesh(new T.SphereGeometry(d.radios[b.especies[b.centro]] * L, SEG, Math.round(SEG * 0.7)), mat(colorDe(d, b.especies[b.centro], h.oscuro), 1));
        u.centro.position.copy(V(pc)); red.add(u.centro);
        b.vecinos.forEach((i, k) => {
          const m = new T.Mesh(new T.SphereGeometry(d.radios[b.especies[i]] * L, SEG, Math.round(SEG * 0.7)), mat(colorDe(d, b.especies[i], h.oscuro), 0.25));
          m.position.copy(V(b.puntos[i])); red.add(m);
          const union = h.barra(V(pc), V(b.puntos[i]), 0.045, violeta); red.add(union); union.visible = false;
          u.contables.push({ k, m, union, tenue: 0.25 });
        });
        rotulo(V([pc[0], pc[1] + (N === 1 ? 0.78 : 0.6), pc[2]]), d.cuenta || '', { color: 'c-f' }, Object.assign({ texto: dd => dd.cuenta || '' }, enRed));
        const nom = (d.nombres || {})[b.especies[b.centro]];
        if (nom) rotulo(V([pc[0], pc[1] - 0.24 * (2 / N), pc[2] + 0.1]), nom, null, enRed);
        return listo();
      }
      // Celda: el trozo de cada átomo que queda dentro del cubo, con su color de elemento; se enciende al contarlo.
      d.sitios.forEach((s, i) => {
        const m = new T.Mesh(trozo(T, s.r * L, s.dentro, SEG), mat(colorDe(d, s.especie, h.oscuro), 0.25, { side: T.DoubleSide }));
        m.position.copy(V(s.p)); red.add(m);
        u.contables.push({ k: i, m, tenue: 0.22 });
      });
      // Rótulo de cada fracción (c-i), visible desde que se cuenta el primero de su tipo; la cuenta, debajo del cubo.
      const sitios = d.sitios, orden = d.orden || [], nombres = d.nombres || {}, varias = Object.keys(nombres).length > 1;
      for (const x of RED().rotulos({ sitios, vista: vistaDe(d) })) {
        const f = { '⅛': 0.125, '¼': 0.25, '½': 0.5, '1': 1 }[x.texto];
        const primero = orden.findIndex(i => sitios[i].fraccion === f);
        // Con dos especies (la sal), el rótulo dice también de qué ion es el trozo: «⅛ Cl⁻», «¼ Na⁺».
        const nom = varias ? ` ${nombres[sitios[orden[primero]].especie]}` : '';
        rotulo(V(x.p), x.texto + nom, { color: 'c-i' }, { escala: 'red', ver: (dd, r) => r.red > 0.95 && r.contados > primero });
      }
      rotulo(V([0.5, -0.3, 0.5]), d.cuenta || '', { color: 'c-i' }, Object.assign({ texto: dd => dd.cuenta || '' }, enRed));
      return listo();
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'quim-cristal-3d', dibujar, alt, montar, plano, forma: SPEC.forma, OBJETO, SPEC };
});
