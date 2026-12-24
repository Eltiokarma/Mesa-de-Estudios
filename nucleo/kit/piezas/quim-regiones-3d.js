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
 *                                          // (dos o tres barras). Sin ellos, la molécula genérica, como un modelo
 *                                          // de bolas y varillas: central ámbar y átomos unidos marfil.
 *   quieto:   true,                        // opcional (tercera vuelta): las regiones ya llegaron a su forma; al
 *                                          // llegar, el átomo central late una vez.
 *   vista:    { giro, inclinacion },       // opcional (25°, 15°)
 *   alt,
 * }
 * estado = {} (no se usa).
 *
 * Colores (regla 4): el arco y su rótulo, turquesa del ángulo (c-i); los pares libres, violeta de los electrones (c-f),
 * como en quim-molecula-3d (la nube, un tinte claro del mismo violeta; los electrones, el violeta pleno). La molécula
 * genérica no es una variable: central ámbar y átomos marfil, lejos de los colores de variable (ΔE OK ≥ 0,10 en claro
 * y en oscuro), con un borde oscuro fino que los despega de cualquier fondo.
 *
 * Mundo y vida (tercera vuelta, 17 dic, pedido de Karma: «le falta vida, atmósfera y color»): la mesa es un banco de
 * laboratorio (pared de azulejos con la luz cálida de una lámpara, mesón de piedra oscura, un matraz y una gradilla al
 * fondo, todo por CSS en la caja; nada se toca ni tapa rótulos), con la atmósfera común (SPEC.ambiente, respiro). Al
 * sumar un átomo o un par, el nuevo late; al llegar a la forma, late el central; el arco del ángulo se dibuja entrando
 * (DUR.corto, curva llegar). Lo que late se ilumina un poco (emisivo de su mismo color). Con movimiento reducido o en
 * modo ahorro, nada de eso: queda el mundo quieto.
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
  // Modelo de bolas y varillas de la molécula genérica (tercera vuelta). Colores medidos contra los de variable con el
  // skill de teoría del color: ámbar y marfil quedan a ΔE OK ≥ 0,10 de c-o, c-i, c-f, c-h y c-d en su tema.
  const KIT = {
    claro: { central: '#c98f2e', atomo: '#f2e9da', varilla: '#9a8f84', borde: '#4a3f52', nube: 0.18, nubeA: 0.68 },
    oscuro: { central: '#e6cf7a', atomo: '#f2e9da', varilla: '#bdb3a7', borde: '#120d18', nube: 0.2, nubeA: 0.55 },
  };
  // Mezcla en luz lineal de dos colores hex (para el tinte claro de la nube del par libre).
  const linC = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const encC = c => Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055));
  function mezclar(a, b, t) {
    const x = s => { s = String(s).trim().replace('#', ''); if (s.length === 3) s = s.replace(/./g, ch => ch + ch); return [0, 2, 4].map(i => linC(parseInt(s.slice(i, i + 2), 16))); };
    const p = x(a), q = x(b);
    if (p.some(isNaN) || q.some(isNaN)) return a;
    return '#' + p.map((v, i) => encC(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }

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
        : `<circle cx="${n(o.a[0])}" cy="${n(o.a[1])}" r="15" fill="${KIT.claro.atomo}" stroke="${KIT.claro.borde}" stroke-width="1.5"/>`;
      else if (o.tipo === 'par') s += `<circle cx="${n(o.a[0])}" cy="${n(o.a[1])}" r="20" fill="var(--c-f)" fill-opacity="0.3" stroke="var(--c-f)" stroke-width="1.5"/>`
        + `<circle cx="${n(o.a[0] - 5)}" cy="${n(o.a[1])}" r="3" fill="var(--c-f)"/><circle cx="${n(o.a[0] + 5)}" cy="${n(o.a[1])}" r="3" fill="var(--c-f)"/>`;
      else s += esReal ? `<circle cx="${n(o.a[0])}" cy="${n(o.a[1])}" r="19" fill="${relleno(d.central)}"/>${simbolo(o.a[0], o.a[1], d.central)}`
        : `<circle cx="${n(o.a[0])}" cy="${n(o.a[1])}" r="19" fill="${KIT.claro.central}" stroke="${KIT.claro.borde}" stroke-width="1.5"/>`;
    }
    if (pl.arco) {
      s += `<polyline points="${pl.arco.pts.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="none" stroke="var(--c-i)" stroke-width="3" stroke-linecap="round"/>`;
      s += T.rotulo(pl.arco.rot[0], pl.arco.rot[1] + 5, textoDe(d), { ancla: 'middle', color: 'i', peso: 700 });
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')}" class="kit-svg" font-family="inherit">${s}</svg>`;
  }

  // ---------- En vivo, sobre nucleo/kit/vivo3d.js ----------
  const ahora = () => (typeof performance !== 'undefined' ? performance : Date).now();
  const AMB = () => Kit.ambiente3d;
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // El arco: un toro con su largo. Se rehace en su lugar (mismos vértices) cuando cambia el ángulo o mientras entra: al
  // armar la escena, su largo va de 0 al ángulo en DUR.corto con «llegar» (se dibuja entrando). Lo llaman ubicar y, en
  // cada cuadro mientras entra, el propio arco (onBeforeRender: el cambio se ve en el cuadro siguiente).
  function arcoGeo(T, a) {
    let k = 1;
    if (a.userData.entra) {
      const A = AMB(), x = A ? (ahora() - a.userData.entra) / A.DUR.corto : 1;
      if (x >= 1) a.userData.entra = 0; else k = A.curvas.llegar(Math.max(0, x));
    }
    const dib = Math.max(0.01, a.userData.th * k);
    if (Math.abs((a.userData.dib === undefined ? -1 : a.userData.dib) - dib) < 1e-4) return;
    a.userData.dib = dib;
    const g = new T.TorusGeometry(R_ARCO, 0.032, 6, 24, dib), pa = a.geometry.attributes.position, na = a.geometry.attributes.normal;
    pa.array.set(g.attributes.position.array); na.array.set(g.attributes.normal.array);
    pa.needsUpdate = true; na.needsUpdate = true;
    a.geometry.computeBoundingSphere();
    g.dispose();
  }
  // Lo que late (A.pulso escala el objeto 1 → 1,12 → 1) se ilumina con su mismo color mientras late: así el latido se
  // nota también de frente, sin agregar ningún color.
  function brillaAlLatir(o) {
    const mat = o.material;
    if (!mat || !mat.emissive) return;
    const s0 = o.scale.x, c = mat.color.clone();
    o.onBeforeRender = () => {
      const k = Math.max(0, Math.min(1, (o.scale.x / s0 - 1) / 0.12));
      mat.emissive.copy(c).multiplyScalar(0.55 * k);
    };
  }
  function latir(o) { const A = AMB(); if (o && A && A.pulso) A.pulso(o); }
  // Lo último que se armó en cada lienzo (h es uno por lienzo): para saber qué átomo o par es nuevo.
  const antes = new WeakMap();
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
      u.arco.userData.th = th;
      arcoGeo(T, u.arco);
      const x = new T.Vector3(...a).normalize(), q1 = new T.Vector3(...pts[1]).normalize();
      const z = new T.Vector3().crossVectors(x, q1).normalize(), y = new T.Vector3().crossVectors(z, x);
      u.arco.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
      const mid = pts[Math.floor(pts.length / 2)], l = Math.hypot(...mid) || 1;
      u.rotulo.base.set(mid[0] / l * 1.05, mid[1] / l * 1.05, mid[2] / l * 1.05);
      if (u.rotulo.el) h.moverEtiqueta(u.rotulo.el, u.rotulo.base, textoDe(d));
    }
  }
  const SPEC = {
    ambiente: { respiro: true, suelo: false },   // sin sombra de contacto: el suelo es el mesón del fondo (CSS)
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    // Agregar o quitar regiones no mueve la cámara; elegir otra molécula real sí (puede traer su propia vista).
    clave: d => (real(d) ? `${d.central}${d.ligandos.join('')}${JSON.stringify(d.vista || null)}` : 'regiones'),
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const u = grupo.userData && grupo.userData.regiones;
      if (!u || u.forma !== forma(d)) return false;
      ubicar(T, u, d, h);
      // Al llegar a la forma (las regiones quietas), el átomo central late una vez.
      if (d.quieto && !u.llego) latir(u.central);
      u.llego = !!d.quieto;
      return true;
    },
    distancia: 6.2, distMin: 3.6, distMax: 11,
    tocar: o => (o && o.userData && o.userData.tipo === 'par' ? 'Corriste un par libre: mira cómo vuelve a su lugar.'
      : o && o.userData && o.userData.tipo === 'atomo' ? 'Corriste un átomo: mira cómo vuelve a su lugar.' : ''),
    construir(T, grupo, d, e, h) {
      const modo = h.oscuro() ? 'oscuro' : 'claro', K = KIT[modo];
      const violeta = h.varCss('--c-f', '#6b3dbd'), turquesa = h.varCss('--c-i', '#07746e');
      const u = { forma: forma(d), barras: [], atomos: [], pares: [], arco: null, rotulo: null, simbolos: [], central: null, llego: !!d.quieto };
      grupo.userData = { regiones: u };
      const tocables = [];
      const esReal = real(d), vivo = !h.ahorro && !reducido();
      // Bolas con brillo de plástico (Phong de la atmósfera; en ahorro, mate) y un borde oscuro fino por detrás.
      const bola = (r, c) => {
        const m = new T.Mesh(new T.SphereGeometry(r, h.SEG, Math.round(h.SEG * 0.7)), h.material(c));
        if (m.material.isMeshPhongMaterial) { m.material.specular = new T.Color('#5c5650'); m.material.shininess = 70; }
        if (!h.ahorro) {
          const b = new T.Mesh(new T.SphereGeometry(r * 1.07, Math.max(10, h.SEG / 2), Math.max(7, Math.round(h.SEG * 0.35))), new T.MeshBasicMaterial({ color: new T.Color(K.borde), side: T.BackSide }));
          b.raycast = () => {};
          m.add(b);
        }
        brillaAlLatir(m);
        return m;
      };
      u.central = bola(0.34, esReal ? hexDe(d.central, modo) : K.central);
      grupo.add(u.central);
      const m = d.pares.length;
      d.enlaces.forEach((_, i) => {
        const k = ordenDe(d, i), bs = [];
        for (let q = 0; q < k; q++) bs.push(new T.Mesh(new T.CylinderGeometry(k > 1 ? 0.045 : 0.07, k > 1 ? 0.045 : 0.07, L, Math.max(8, h.SEG / 2)), h.material(K.varilla)));
        const a = bola(0.27, esReal ? hexDe(d.ligandos[i], modo) : K.atomo);
        a.userData = { tipo: 'atomo', cual: i, k: m + i };
        grupo.add(...bs, a); u.barras.push(bs); u.atomos.push(a); tocables.push(a);
      });
      // El par libre: una nube de un violeta más claro (tinte del mismo c-f) que brilla un poco; los dos electrones, en
      // el violeta pleno.
      const nubeC = mezclar(violeta, '#ffffff', K.nube);
      d.pares.forEach((_, i) => {
        const nube = new T.Mesh(new T.SphereGeometry(0.34, h.SEG, Math.round(h.SEG * 0.7)), h.material(nubeC, { transparent: true, opacity: K.nubeA, depthWrite: false }));
        if (nube.material.emissive) nube.material.emissive = new T.Color(nubeC).multiplyScalar(0.22);
        nube.scale.set(0.8, 1.35, 0.8); nube.userData = { tipo: 'par', cual: i, k: i };
        brillaAlLatir(nube);
        const e1 = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), h.material(violeta)), e2 = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), h.material(violeta));
        grupo.add(nube, e1, e2); u.pares.push({ nube, e1, e2 }); tocables.push(nube);
      });
      if (d.menor) {
        u.arco = new T.Mesh(new T.TorusGeometry(R_ARCO, 0.032, 6, 24, Math.max(0.01, rad(d.menor.grados))), h.material(turquesa));
        u.arco.userData = { th: rad(d.menor.grados), dib: rad(d.menor.grados), entra: vivo && AMB() ? ahora() : 0 };
        if (u.arco.userData.entra) u.arco.onBeforeRender = () => { if (u.arco.userData.entra) arcoGeo(T, u.arco); };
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
      // Vida (no en ahorro ni con movimiento reducido): lo que se sumó late; si el arco entra, un reloj invisible late
      // con él para que haya cuadros mientras se dibuja.
      const prev = antes.get(h), ahoraEs = { n: d.enlaces.length, m, real: esReal ? d.central + d.ligandos.join('') : '' };
      antes.set(h, ahoraEs);
      if (vivo) {
        const nuevos = [];
        if (prev && prev.real === ahoraEs.real) {
          if (ahoraEs.n > prev.n) nuevos.push(u.atomos[ahoraEs.n - 1]);
          if (ahoraEs.m > prev.m) nuevos.push(u.pares[ahoraEs.m - 1].nube);
        }
        if (u.arco) { const reloj = new T.Object3D(); grupo.add(reloj); nuevos.push(reloj); }
        if (nuevos.length) setTimeout(() => nuevos.forEach(latir), 0);
      }
      return { tocables, aria: alt(d) };
    },
  };
  // El mundo: un banco de laboratorio detrás del lienzo, solo con CSS (una vez por página). Pared de azulejos con la luz
  // cálida de una lámpara arriba a la izquierda, mesón de piedra oscura abajo, y un matraz y una gradilla de vidrio en las
  // esquinas, en tonos de la cáscara y de bajo contraste: hacen de lugar sin competir con la molécula (que va al centro)
  // ni usar un color de variable. Los rótulos llevan su fondo sólido, así que se leen igual.
  const vidrio = (trazo, relleno) => 'url("data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='80' viewBox='0 0 300 80'><g fill='${relleno}' stroke='${trazo}' stroke-width='1.6' stroke-linejoin='round'>`
    + `<path d='M20 8h12v22l16 42a5 5 0 0 1-5 7H9a5 5 0 0 1-5-7l16-42z'/><path d='M17 8h18' fill='none'/><path d='M10 62h32' fill='none' opacity='.6'/>`
    + `<rect x='236' y='40' width='56' height='8' rx='2'/><rect x='240' y='72' width='48' height='6' rx='2'/>`
    + `<path d='M244 20h8v50a4 4 0 0 1-8 0z'/><path d='M260 14h8v56a4 4 0 0 1-8 0z'/><path d='M276 24h8v46a4 4 0 0 1-8 0z'/></g></svg>`) + '")';
  const CSS_BANCO = `
.qr3-banco .kit-3d-ambiente .kit-3d-lienzo{background:
  ${vidrio('rgba(74,60,84,.42)', 'rgba(255,255,255,.4)')} no-repeat center bottom 23% / min(300px, 94%) auto,
  linear-gradient(to bottom, transparent 77%, #8a8094 77%, #6a6176 calc(77% + 3px), #575063 89%, #9a90a4 89%, #9a90a4 calc(89% + 2px), #3a3442 calc(89% + 2px), #2e2935),
  radial-gradient(70% 55% at 18% 6%, rgba(255,233,190,.95), rgba(255,233,190,0) 70%),
  repeating-linear-gradient(0deg, rgba(92,62,98,.08) 0 1px, transparent 1px 32px),
  repeating-linear-gradient(90deg, rgba(92,62,98,.08) 0 1px, transparent 1px 32px),
  linear-gradient(to bottom, #f1e6d8, #e0d1c0 77%)}
:root[data-theme="dark"] .qr3-banco .kit-3d-ambiente .kit-3d-lienzo{background:
  ${vidrio('rgba(232,222,246,.3)', 'rgba(232,222,246,.06)')} no-repeat center bottom 23% / min(300px, 94%) auto,
  linear-gradient(to bottom, transparent 77%, #5a4e6c 77%, #2c2438 calc(77% + 3px), #221b2b 89%, #4a3f5a 89%, #4a3f5a calc(89% + 2px), #141018 calc(89% + 2px), #0f0c13),
  radial-gradient(70% 55% at 18% 6%, rgba(255,206,140,.2), rgba(255,206,140,0) 70%),
  repeating-linear-gradient(0deg, rgba(255,255,255,.045) 0 1px, transparent 1px 32px),
  repeating-linear-gradient(90deg, rgba(255,255,255,.045) 0 1px, transparent 1px 32px),
  linear-gradient(to bottom, #342a45, #271f33 77%)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .qr3-banco .kit-3d-ambiente .kit-3d-lienzo{background:
  ${vidrio('rgba(232,222,246,.3)', 'rgba(232,222,246,.06)')} no-repeat center bottom 23% / min(300px, 94%) auto,
  linear-gradient(to bottom, transparent 77%, #5a4e6c 77%, #2c2438 calc(77% + 3px), #221b2b 89%, #4a3f5a 89%, #4a3f5a calc(89% + 2px), #141018 calc(89% + 2px), #0f0c13),
  radial-gradient(70% 55% at 18% 6%, rgba(255,206,140,.2), rgba(255,206,140,0) 70%),
  repeating-linear-gradient(0deg, rgba(255,255,255,.045) 0 1px, transparent 1px 32px),
  repeating-linear-gradient(90deg, rgba(255,255,255,.045) 0 1px, transparent 1px 32px),
  linear-gradient(to bottom, #342a45, #271f33 77%)}}`;
  function banco(el) {
    const doc = el && el.ownerDocument;
    if (!doc) return;
    if (!doc.querySelector('style[data-qr3-banco]')) { const st = doc.createElement('style'); st.setAttribute('data-qr3-banco', ''); st.textContent = CSS_BANCO; doc.head.appendChild(st); }
    el.classList.add('qr3-banco');
  }
  // montar(el) → { actualizar, acercar, inicio, soltar, enVivo }. Tocar una región avisa a la mesa con «kit3d:toca».
  const montar = (el, op) => (banco(el), Kit.vivo3d.montar(el, SPEC, { estudio: op && op.estudio, alTocar: o => {
    if (!o || !o.userData || !o.userData.tipo) return;
    const detalle = { tipo: o.userData.tipo, cual: o.userData.cual };
    el.dispatchEvent(new CustomEvent('kit3d:toca', { bubbles: true, detail: detalle }));
    if (op && op.alTocar) op.alTocar(detalle);
  } }));

  return { id: 'quim-regiones-3d', dibujar, alt, montar, plano, girar, arco, forma, spec: SPEC, KIT, mezclar };
});
