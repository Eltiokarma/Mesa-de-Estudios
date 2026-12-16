/*
 * Pieza «quim-regiones-3d» (Mesa 1.0, 15 dic 2026): el átomo central con sus regiones de electrones (enlaces con su
 * átomo y pares libres), que se gira con el dedo y se mueve sola mientras las regiones se acomodan. Es la figura de la
 * mesa «Arma la molécula» de quimica.geometria-molecular.
 *
 * Afirmación de la figura: las direcciones de las regiones y el ángulo menor entre dos enlaces las calcula
 * nucleo/trepev3d.js (regla 1); la pieza no sabe química: dibuja lo que le pasan. Girar no cambia la molécula.
 *
 * datos = {
 *   pares:    [[x, y, z]],                 // direcciones unitarias de los pares libres (ejes del motor de enlace)
 *   enlaces:  [[x, y, z]],                 // direcciones unitarias de los enlaces (cada uno con su átomo)
 *   menor:    { i, j, grados, empates } | null,  // el menor ángulo entre dos enlaces (índices en enlaces): el arco
 *                                          // turquesa; empates: las parejas que miden lo mismo (se marca la que mejor se ve)
 *   texto:    '107,1°',                    // el rótulo del arco (opcional; sin él, los grados con un decimal)
 *   empujada: k,                           // opcional: la región corrida al empezar (índice en [pares…, enlaces…])
 *   central:  'Xe',                        // opcional (segunda vuelta, 16 dic): una molécula real. Con central y
 *   ligandos: ['F', 'F', …],               // ligandos, cada átomo lleva el color de su elemento (nucleo/elementos.js)
 *   ordenes:  [2, 2],                      // y su símbolo encima (rótulo HTML); ordenes: enlaces dobles o triples
 *                                          // (dos o tres barras). Sin ellos, la molécula genérica: central en tinta
 *                                          // y átomos unidos en gris.
 *   vista:    { giro, inclinacion },       // opcional (25°, 15°)
 *   alt,
 * }
 * estado = {} (no se usa).
 *
 * Colores (regla 4): el arco y su rótulo, turquesa del ángulo (c-i); los pares libres, violeta de los electrones (c-f),
 * como en quim-molecula-3d; el átomo central en tinta y los átomos unidos en gris (no son una variable).
 *
 * Animación (docs/3d.md §6): forma(datos) depende solo de cuántos pares y enlaces hay; mover corre átomos, barras,
 * nubes, el arco y su rótulo a su lugar nuevo, sin rearmar la escena. Tocar una región (sin arrastrar) la corre: la
 * pieza avisa con el evento «kit3d:toca» ({ tipo: 'par' | 'atomo', cual }) que sube desde la figura, y la mesa vuelve
 * a empezar el reacomodo desde ahí.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) { require('../vivo3d.js'); require('../trazo.js'); }
  const El = nodo ? require('../../elementos.js') : root.Elementos;
  const api = fabrica(Kit, El);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, El) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const L = 1.45, R_ARCO = 0.62, R_PAR = 0.74;
  const VISTA = { giro: 25, inclinacion: 15 };
  const vistaDe = d => d.vista || VISTA;
  const f1 = x => Kit.formatear(x, 1);
  const textoDe = d => (d.texto !== undefined ? d.texto : d.menor ? `${f1(d.menor.grados)}°` : '');
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // Puntos del arco entre dos direcciones (en el plano que las contiene), a radio r: para el respaldo y para la bisectriz.
  function arco(a, b, r, k = 16) {
    const c = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), th = Math.acos(c);
    let n = cruz(a, b);
    if (Math.hypot(...n) < 1e-6) n = cruz(a, Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]);   // en línea: cualquier plano
    const e = norm(cruz(norm(n), a));
    return Array.from({ length: k + 1 }, (_, q) => { const s = th * q / k; return [0, 1, 2].map(i => r * (Math.cos(s) * a[i] + Math.sin(s) * e[i])); });
  }

  // La pareja del arco: entre las que miden lo mismo (menor.empates), la que en la vista de partida se ve más de frente
  // y más adelante (así el arco no queda de canto ni detrás del átomo central).
  function parDe(d) {
    const m = d.menor;
    if (!m) return null;
    const v = vistaDe(d), cand = (m.empates && m.empates.length ? m.empates : [[m.i, m.j]]).filter(([i, j]) => d.enlaces[i] && d.enlaces[j]);
    let mejor = null, nota = -Infinity;
    for (const [i, j] of cand) {
      const a = d.enlaces[i], b = d.enlaces[j], n = girar(norm(cruz(a, b)), v.giro, v.inclinacion), c = girar(norm([a[0] + b[0], a[1] + b[1], a[2] + b[2]]), v.giro, v.inclinacion);
      const x = Math.abs(n[2]) + 0.3 * c[2];
      if (x > nota + 1e-9) { nota = x; mejor = [i, j]; }
    }
    return mejor;
  }

  // Molécula real: símbolo del central y de cada átomo unido; color del elemento (respaldo para el que no tiene color en
  // la paleta, como el Xe: el mismo gris violáceo de quim-molecula-3d).
  const real = d => !!(d.central && d.ligandos && d.ligandos.length === d.enlaces.length);
  const hexDe = (t, modo) => { try { return El.color(t, modo); } catch (err) { return modo === 'oscuro' ? '#c9bfd6' : '#6b5f78'; } };
  const conColor = t => { try { El.color(t, 'claro'); return true; } catch (err) { return false; } };
  const ordenDe = (d, i) => Math.max(1, Math.min(3, (d.ordenes && d.ordenes[i]) || 1));

  function alt(d) {
    if (d.alt) return d.alt;
    const n = d.enlaces.length, m = d.pares.length;
    return `Átomo central con ${n} átomos unidos y ${m === 0 ? 'ningún par libre' : m === 1 ? '1 par libre' : `${m} pares libres`} (en 3D; aquí, una proyección plana)${d.menor ? `; el ángulo menor entre dos enlaces mide ${textoDe(d)}` : ''}.`;
  }

  // ---------- Respaldo plano: la molécula proyectada, de atrás hacia adelante ----------
  function plano(d) {
    const v = vistaDe(d), E = 62, W = 320, H = 260;
    const p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const cosas = [];
    d.enlaces.forEach((u, i) => { const a = p2(u.map(x => x * L)); cosas.push({ z: a[2] / 2, tipo: 'enlace', a, i }, { z: a[2], tipo: 'atomo', a, i }); });
    d.pares.forEach((u, i) => cosas.push({ z: p2(u.map(x => x * R_PAR))[2], tipo: 'par', a: p2(u.map(x => x * R_PAR)), i }));
    cosas.push({ z: 0, tipo: 'central', a: p2([0, 0, 0]) });
    cosas.sort((x, y) => x.z - y.z);
    let arcoP = null;
    const par = parDe(d);
    if (par) {
      const pts = arco(d.enlaces[par[0]], d.enlaces[par[1]], R_ARCO).map(p2), mid = pts[Math.floor(pts.length / 2)];
      const c = p2([0, 0, 0]), dx = mid[0] - c[0], dy = mid[1] - c[1], l = Math.hypot(dx, dy) || 1;
      arcoP = { pts, rot: [mid[0] + dx / l * 22, mid[1] + dy / l * 22] };
    }
    return { W, H, cosas, arco: arcoP, centro: p2([0, 0, 0]) };
  }
  function dibujar(d) {
    const T = Kit.trazo, n = x => T.n(x), pl = plano(d), c = pl.centro;
    let s = '';
    const esReal = real(d), relleno = t => (conColor(t) ? `var(--el-${t}, ${hexDe(t, 'claro')})` : hexDe(t, 'claro'));
    const simbolo = (x, y, t) => `<text x="${n(x)}" y="${n(y + 5)}" text-anchor="middle" font-weight="700" font-size="14" fill="#fff" style="font-family:${T.SERIF}">${t}</text>`;
    for (const o of pl.cosas) {
      if (o.tipo === 'enlace') {
        const k = ordenDe(d, o.i), dx = o.a[0] - c[0], dy = o.a[1] - c[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * 4.5, ny = dx / l * 4.5;
        for (let q = 0; q < k; q++) { const f = q - (k - 1) / 2; s += `<line x1="${n(c[0] + nx * f)}" y1="${n(c[1] + ny * f)}" x2="${n(o.a[0] + nx * f)}" y2="${n(o.a[1] + ny * f)}" stroke="currentColor" stroke-width="${k > 1 ? 2 : 3}" stroke-linecap="round"/>`; }
      } else if (o.tipo === 'atomo') s += esReal
        ? `<circle cx="${n(o.a[0])}" cy="${n(o.a[1])}" r="15" fill="${relleno(d.ligandos[o.i])}" stroke="var(--card, #fff)" stroke-width="1.5"/>${simbolo(o.a[0], o.a[1], d.ligandos[o.i])}`
        : `<circle cx="${n(o.a[0])}" cy="${n(o.a[1])}" r="15" fill="var(--muted, #716579)" stroke="var(--card, #fff)" stroke-width="1.5"/>`;
      else if (o.tipo === 'par') s += `<circle cx="${n(o.a[0])}" cy="${n(o.a[1])}" r="20" fill="var(--c-f)" fill-opacity="0.3" stroke="var(--c-f)" stroke-width="1.5"/>`
        + `<circle cx="${n(o.a[0] - 5)}" cy="${n(o.a[1])}" r="3" fill="var(--c-f)"/><circle cx="${n(o.a[0] + 5)}" cy="${n(o.a[1])}" r="3" fill="var(--c-f)"/>`;
      else s += esReal ? `<circle cx="${n(o.a[0])}" cy="${n(o.a[1])}" r="19" fill="${relleno(d.central)}"/>${simbolo(o.a[0], o.a[1], d.central)}`
        : `<circle cx="${n(o.a[0])}" cy="${n(o.a[1])}" r="19" fill="currentColor"/>`;
    }
    if (pl.arco) {
      s += `<polyline points="${pl.arco.pts.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="none" stroke="var(--c-i)" stroke-width="3" stroke-linecap="round"/>`;
      s += T.rotulo(pl.arco.rot[0], pl.arco.rot[1] + 5, textoDe(d), { ancla: 'middle', color: 'i', peso: 700 });
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')}" class="kit-svg" font-family="inherit">${s}</svg>`;
  }

  // ---------- En vivo, sobre nucleo/kit/vivo3d.js ----------
  const forma = d => JSON.stringify([d.pares.length, d.enlaces.length, !!d.menor, real(d) ? [d.central, d.ligandos, d.enlaces.map((_, i) => ordenDe(d, i))] : null]);
  // Lleva cada objeto a su lugar (lo usan construir y mover: así, mover deja la escena igual que armarla de nuevo).
  function ubicar(T, u, d, h) {
    const Y = new T.Vector3(0, 1, 0);
    d.enlaces.forEach((v, i) => {
      const w = new T.Vector3(...v).normalize(), bs = u.barras[i], a = u.atomos[i];
      // Doble o triple: barras paralelas, separadas hacia un costado del enlace.
      let lado = new T.Vector3().crossVectors(w, new T.Vector3(0, 0, 1));
      if (lado.length() < 0.1) lado = new T.Vector3().crossVectors(w, new T.Vector3(1, 0, 0));
      lado.normalize().multiplyScalar(0.12);
      bs.forEach((b, q) => { b.position.copy(w).multiplyScalar(L / 2).addScaledVector(lado, q - (bs.length - 1) / 2); b.quaternion.setFromUnitVectors(Y, w); });
      a.position.copy(w).multiplyScalar(L);
      if (u.simbolos[i + 1]) h.moverEtiqueta(u.simbolos[i + 1], a.position.clone().addScaledVector(u.haciaCam, 0.3));
    });
    d.pares.forEach((v, i) => {
      const w = new T.Vector3(...v).normalize(), p = u.pares[i];
      p.nube.position.copy(w).multiplyScalar(R_PAR); p.nube.quaternion.setFromUnitVectors(Y, w);
      let lado = new T.Vector3().crossVectors(w, new T.Vector3(0, 0, 1));
      if (lado.length() < 0.1) lado = new T.Vector3().crossVectors(w, new T.Vector3(1, 0, 0));
      lado.normalize().multiplyScalar(0.11);
      p.e1.position.copy(w).multiplyScalar(R_PAR + 0.08).add(lado); p.e2.position.copy(w).multiplyScalar(R_PAR + 0.08).sub(lado);
    });
    if (u.arco && d.menor) {
      const [pi, pj] = parDe(d), a = d.enlaces[pi], b = d.enlaces[pj], pts = arco(a, b, R_ARCO), th = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
      // Un toro con su arco: se rehace solo la geometría (pocos vértices), no la escena.
      if (Math.abs(u.arco.userData.th - th) > 1e-4) {
        u.arco.geometry.dispose();
        u.arco.geometry = new T.TorusGeometry(R_ARCO, 0.032, 6, 24, Math.max(0.01, th));
        u.arco.userData.th = th;
      }
      const x = new T.Vector3(...a).normalize(), q1 = new T.Vector3(...pts[1]).normalize();
      const z = new T.Vector3().crossVectors(x, q1).normalize(), y = new T.Vector3().crossVectors(z, x);
      u.arco.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
      const mid = pts[Math.floor(pts.length / 2)], l = Math.hypot(...mid) || 1;
      u.rotulo.base.set(mid[0] / l * 1.05, mid[1] / l * 1.05, mid[2] / l * 1.05);
      if (u.rotulo.el) h.moverEtiqueta(u.rotulo.el, u.rotulo.base, textoDe(d));
    }
  }
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    // Agregar o quitar regiones no mueve la cámara; elegir otra molécula real sí (puede traer su propia vista).
    clave: d => (real(d) ? `${d.central}${d.ligandos.join('')}${JSON.stringify(d.vista || null)}` : 'regiones'),
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const u = grupo.userData && grupo.userData.regiones;
      if (!u || u.forma !== forma(d)) return false;
      ubicar(T, u, d, h);
      return true;
    },
    distancia: 6.2, distMin: 3.6, distMax: 11,
    tocar: o => (o && o.userData && o.userData.tipo === 'par' ? 'Corriste un par libre: mira cómo vuelve a su lugar.'
      : o && o.userData && o.userData.tipo === 'atomo' ? 'Corriste un átomo: mira cómo vuelve a su lugar.' : ''),
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), gris = h.varCss('--muted', '#716579'), violeta = h.varCss('--c-f', '#6b3dbd'), turquesa = h.varCss('--c-i', '#07746e');
      const u = { forma: forma(d), barras: [], atomos: [], pares: [], arco: null, rotulo: null, simbolos: [] };
      grupo.userData = { regiones: u };
      const tocables = [];
      const esReal = real(d), modo = h.oscuro() ? 'oscuro' : 'claro';
      grupo.add(new T.Mesh(new T.SphereGeometry(0.34, h.SEG, Math.round(h.SEG * 0.7)), h.material(esReal ? hexDe(d.central, modo) : tinta)));
      const m = d.pares.length;
      d.enlaces.forEach((_, i) => {
        const k = ordenDe(d, i), bs = [];
        for (let q = 0; q < k; q++) bs.push(new T.Mesh(new T.CylinderGeometry(k > 1 ? 0.045 : 0.07, k > 1 ? 0.045 : 0.07, L, Math.max(8, h.SEG / 2)), h.material(tinta)));
        const a = new T.Mesh(new T.SphereGeometry(0.27, h.SEG, Math.round(h.SEG * 0.7)), h.material(esReal ? hexDe(d.ligandos[i], modo) : gris));
        a.userData = { tipo: 'atomo', cual: i, k: m + i };
        grupo.add(...bs, a); u.barras.push(bs); u.atomos.push(a); tocables.push(a);
      });
      d.pares.forEach((_, i) => {
        const nube = new T.Mesh(new T.SphereGeometry(0.34, h.SEG, Math.round(h.SEG * 0.7)), h.material(violeta, { transparent: true, opacity: 0.34, depthWrite: false }));
        nube.scale.set(0.8, 1.35, 0.8); nube.userData = { tipo: 'par', cual: i, k: i };
        const e1 = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), h.material(violeta)), e2 = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), h.material(violeta));
        grupo.add(nube, e1, e2); u.pares.push({ nube, e1, e2 }); tocables.push(nube);
      });
      if (d.menor) {
        u.arco = new T.Mesh(new T.TorusGeometry(R_ARCO, 0.032, 6, 24, Math.max(0.01, rad(d.menor.grados))), h.material(turquesa));
        u.arco.userData = { th: rad(d.menor.grados) };
        grupo.add(u.arco);
        u.rotulo = { base: new T.Vector3(), el: null };
      }
      // Los símbolos (texto real, en la serif de las ecuaciones, como en quim-molecula-3d), antes de ubicar: ubicar los
      // lleva con su átomo.
      // Cada símbolo va en la cara del átomo que mira a la cámara en la vista de partida (si fuera en el centro, la base
      // común lo atenuaría por quedar «detrás» de su propia esfera).
      const v0 = vistaDe(d), q = new T.Quaternion().setFromEuler(new T.Euler(rad(v0.inclinacion), rad(v0.giro), 0, 'XYZ'));
      u.haciaCam = new T.Vector3(0, 0, 1).applyQuaternion(q.invert());
      if (esReal) {
        const serif = el => { if (el && el.style && Kit.trazo) el.style.fontFamily = Kit.trazo.SERIF; return el; };
        u.simbolos = [serif(h.etiqueta(u.haciaCam.clone().multiplyScalar(0.38), d.central)), ...d.ligandos.map(t => serif(h.etiqueta(new T.Vector3(0, 0, 0), t)))];
      }
      ubicar(T, u, d, h);
      if (u.rotulo) u.rotulo.el = h.etiqueta(u.rotulo.base, textoDe(d), { color: 'c-i' });
      return { tocables, aria: alt(d) };
    },
  };
  // montar(el) → { actualizar, acercar, inicio, soltar, enVivo }. Tocar una región avisa a la mesa con «kit3d:toca».
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, { alTocar: o => {
    if (!o || !o.userData || !o.userData.tipo) return;
    const detalle = { tipo: o.userData.tipo, cual: o.userData.cual };
    el.dispatchEvent(new CustomEvent('kit3d:toca', { bubbles: true, detail: detalle }));
    if (op && op.alTocar) op.alTocar(detalle);
  } });

  return { id: 'quim-regiones-3d', dibujar, alt, montar, plano, girar, arco, forma, spec: SPEC };
});
