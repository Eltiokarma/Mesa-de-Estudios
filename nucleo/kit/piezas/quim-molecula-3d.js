/*
 * Pieza «quim-molecula-3d» (15 nov 2026, docs/dos-entradas.md): una molécula pequeña que se gira con el dedo, con
 * three.js. Es la primera pieza viva del kit: además de dibujar(datos, estado) → SVG, trae montar(el), que deja un
 * lienzo WebGL que se actualiza sin rehacerse (app/teoria.js lo usa si la pieza lo tiene).
 *
 * Afirmación de la figura: la forma de la molécula es la que dan sus posiciones 3D (las calcula la unidad con el
 * motor de plantillas/enlace, regla 1); girarla no la cambia. La pieza no sabe química: dibuja lo que le pasan.
 *
 * Respaldo (dibujar): la misma molécula proyectada en el plano con la pieza «quim-molecula», vista desde
 * datos.vista. Se usa mientras carga three.js, si el equipo no tiene WebGL 2, en Node (pruebas) y en las miniaturas
 * de la colección. El alt dice que es una proyección.
 *
 * datos = {
 *   atomos:  [{ id, t: 'N', pos: [x, y, z] }],            // pos en largos de enlace (el central en el origen)
 *   enlaces: [{ a, b, orden: 1|2|3, dipolo: 'a' | 'b' }],  // dipolo: hacia qué átomo apunta la flecha del enlace
 *   pares:   [{ en: id, dir: [x, y, z] }],                 // un par libre en la dirección dir (vector unitario)
 *   total:   [x, y, z] | null,                             // dipolo total (para la flecha gruesa); null o ~0: no hay
 *   vista:   { giro, inclinacion },                        // grados (opcional): sin ella, la que más separa los átomos
 *   escala:  número,                                      // opcional (1): achica todo, para que quepan dos moléculas
 *   simbolos: true,                                       // opcional: rótulo HTML con el símbolo de cada átomo que no es C
 *   giro:    grados,                                      // opcional (ronda 5, animación): la molécula girada sobre su eje
 *                                                         // vertical; sin él, 0. Girar no cambia la molécula.
 *   Ampliado el 15 dic 2026 (versión 1.0 de Geometría molecular; todo opcional, lo calcula nucleo/molecula3d.js):
 *   enlaces[].discontinuo: true                           // atracción entre moléculas, no enlace: barra a trazos
 *   angulos: [{ en, de: [x,y,z], a: [x,y,z], texto, color: 'i', radio }]  // arco entre dos direcciones desde un átomo,
 *                                                         // con su rótulo HTML (el ángulo de enlace, el de dos lóbulos)
 *   flechas: [{ de: [x,y,z], a: [x,y,z], color: 'o', grueso, encima }]    // flechas sueltas (las de dipolo que se suman);
 *                                                         // encima: se ven aunque pasen por dentro de un átomo
 *   lobulos: [{ en, dir: [x,y,z], perfil: [[r, h]], largo, color: 'f' | null, escala: 0..1, opacidad }]
 *                                                         // un orbital: el contorno `perfil` girado alrededor de dir;
 *                                                         // escala lo hace crecer o encoger (la mezcla de s y p)
 *   etiquetas: [{ pos: [x,y,z], texto, color }]           // rótulos HTML sueltos (σ, π, «μ total = 0»)
 *   distancia: número                                     // opcional: la cámara más lejos (varias moléculas)
 *   alt,
 * }
 * estado = { dipolos: true|false, pares: true|false }.
 *
 * Animación (docs/3d.md §6): forma(datos, estado) no depende de giro, y mover solo gira el pivote que guarda la molécula
 * y lleva cada rótulo a su lugar (h.moverEtiqueta): la escena no se rearma en cada cuadro.
 * Ampliado (sesión quimica-b, hidrocarburos: un enlace C–C que gira): forma tampoco depende de las posiciones de los
 * átomos, solo de cuáles hay y cómo se unen. Si las posiciones cambian, mover corre esferas, barras y rótulos a su
 * lugar nuevo; si a la vista hay pares libres o flechas de dipolo (dependen de las posiciones), pide rearmar.
 *
 * Lo ampliado (15 dic) también se mueve sin rearmar: flechas, arcos, lóbulos (su escala) y rótulos sueltos van a su
 * lugar nuevo en mover; forma solo mira cuántos hay y de qué clase.
 *
 * En vivo, sobre la base común nucleo/kit/vivo3d.js: arrastrar gira, pellizco acerca, teclado, «Vista inicial», modo ahorro,
 * dibujar solo cuando algo cambia y volver solo si el equipo corta el 3D. Aquí solo se arma la escena; tocar un átomo
 * dice cuál es.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) { require('./quim-molecula.js'); require('../vivo3d.js'); }
  const El = nodo ? require('../../elementos.js') : root.Elementos;
  const api = fabrica(Kit, El, root);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, El, root) {
  'use strict';
  const L = 1.6;                                   // largo de enlace en unidades de la pieza plana
  const rad = g => g * Math.PI / 180;

  // Gira un vector: primero alrededor del eje vertical (giro), después del horizontal (inclinación).
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const modulo = v => Math.hypot(v[0], v[1], v[2]);
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit3 = v => { const l = modulo(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  // Punto del arco de u a w (unitarios, separados th radianes) en la fracción s.
  function slerp(u, w, th, s) {
    if (th < 1e-6) return u.slice();
    if (Math.abs(th - Math.PI) < 1e-6) {                       // opuestos: el arco pasa por una perpendicular cualquiera
      const ref = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1], q = unit3(resta(ref, u.map(x => x * punto(ref, u))));
      const a = Math.PI * s; return u.map((x, i) => x * Math.cos(a) + q[i] * Math.sin(a));
    }
    const a = Math.sin((1 - s) * th) / Math.sin(th), b = Math.sin(s * th) / Math.sin(th);
    return u.map((x, i) => x * a + w[i] * b);
  }
  // Vista sin datos.vista: la más cercana a 30° de giro y 20° de inclinación (se lee como 3D) en la que ningún átomo
  // queda encimado en el plano (separación ≥ SEPARA largos de enlace), buscando cada 10°. Una vista «de frente» que
  // aplana la molécula (el CH₄ visto como un cuadrado de 90°) refuerza el error del dibujo plano; por eso no se busca
  // la separación máxima. Si ninguna vista cumple, la que más separa.
  const SEPARA = 0.55, vistas = new Map();
  function mejorVista(d) {
    const k = JSON.stringify(d.atomos.map(a => [a.t, a.pos]));
    if (vistas.has(k)) return vistas.get(k);
    let cerca = null, separa = null;
    for (let gi = 0; gi < 360; gi += 10) for (let inc = -60; inc <= 60; inc += 10) {
      const q = d.atomos.map(a => girar(a.pos, gi, inc));
      let min = Infinity;
      for (let a = 0; a < q.length; a++) for (let b = a + 1; b < q.length; b++) min = Math.min(min, Math.hypot(q[a][0] - q[b][0], q[a][1] - q[b][1]));
      const lejos = Math.hypot(Math.min(Math.abs(gi - 30), 360 - Math.abs(gi - 30)), inc - 20);
      if (min >= SEPARA && (!cerca || lejos < cerca.lejos - 1e-9)) cerca = { lejos, giro: gi, inclinacion: inc };
      if (!separa || min > separa.min + 1e-9) separa = { min, giro: gi, inclinacion: inc };
    }
    const m = cerca || separa, v = { giro: m.giro, inclinacion: m.inclinacion };
    vistas.set(k, v);
    return v;
  }
  const vistaDe = d => d.vista || mejorVista(d);

  // ---------- Respaldo plano ----------
  function plano(d, e) {
    const v = vistaDe(d), g = p => girar(p, v.giro + (d.giro || 0), v.inclinacion);   // giro propio, después la vista
    const pos = new Map(d.atomos.map(a => [a.id, g(a.pos)]));
    const atomos = d.atomos.map(a => { const p = pos.get(a.id); return { id: a.id, t: a.t, x: p[0] * L, y: -p[1] * L }; });
    const enlaces = d.enlaces.map(x => ({ a: x.a, b: x.b, orden: x.orden || 1, dipolo: e.dipolos ? x.dipolo : undefined, discontinuo: x.discontinuo || undefined }));
    const pares = e.pares === false ? [] : (d.pares || []).map(p => { const q = g(p.dir); return { en: p.en, ang: Math.atan2(-q[1], q[0]) * 180 / Math.PI }; });
    const flechas = [];
    if (e.dipolos && d.total && modulo(d.total) > 0.005) {
      const q = g(d.total), m = Math.hypot(q[0], q[1]) || 1, k = Math.min(1.4, 0.6 + modulo(d.total) * 0.5) * L / m;
      flechas.push({ de: [0, 0], a: [q[0] * k, -q[1] * k], dipolo: true, color: 'o' });
    }
    const p2 = v => { const q = g(v); return [q[0] * L, -q[1] * L]; };
    for (const f of d.flechas || []) if (modulo(resta(f.a, f.de)) > 1e-4) flechas.push({ de: p2(f.de), a: p2(f.a), color: f.color || 'o', dipolo: !!f.grueso });
    const textos = (d.etiquetas || []).map(t => { const q = p2(t.pos); return { x: q[0], y: q[1], t: t.texto, color: t.color, peso: 700 }; });
    // Arcos y lóbulos: el SVG los agrega aparte (dibujar), en las mismas unidades de la pieza plana.
    const arcos = (d.angulos || []).map(an => {
      const c = pos.get(an.en) || [0, 0, 0], r = an.radio || 0.45, u = unit3(an.de), w = unit3(an.a), th = Math.acos(Math.max(-1, Math.min(1, punto(u, w))));
      const pts = []; for (let k = 0; k <= 16; k++) { const v = slerp(u, w, th, k / 16); const q = g(v); pts.push([(c[0] + q[0] * r) * L, -(c[1] + q[1] * r) * L]); }
      const m = g(slerp(u, w, th, 0.5));
      return { pts, texto: an.texto, color: an.color, x: (c[0] + m[0] * (r + 0.42)) * L, y: -(c[1] + m[1] * (r + 0.42)) * L };
    });
    const lobulos = (d.lobulos || []).filter(l => (l.escala === undefined ? 1 : l.escala) > 0.02).map(l => {
      const c = pos.get(l.en) || [0, 0, 0], u = unit3(l.dir), k = (l.largo || 0.8) * (l.escala === undefined ? 1 : l.escala);
      const eje = g(u), n2 = Math.hypot(eje[0], eje[1]) > 1e-6 ? [-eje[1] / Math.hypot(eje[0], eje[1]), eje[0] / Math.hypot(eje[0], eje[1])] : [1, 0];
      const borde = s => l.perfil.map(([r, h]) => [(c[0] + eje[0] * h * k + n2[0] * r * k * s) * L, -(c[1] + eje[1] * h * k + n2[1] * r * k * s) * L]);
      return { pts: borde(1).concat(borde(-1).reverse()), color: l.color, opacidad: l.opacidad };
    });
    // Con la cámara más lejos (varias moléculas), el plano también se achica.
    return { atomos, enlaces, pares, flechas, textos, arcos, lobulos, escala: 40 * (d.escala || 1) * (d.distancia ? 7.2 / d.distancia : 1), alto: 230 };
  }
  function alt(d) {
    if (d.alt) return d.alt;
    const t = new Map(d.atomos.map(a => [a.id, a.t]));
    return `Molécula en 3D (aquí, una proyección plana): ${d.enlaces.map(e => `${t.get(e.a)}${['', '–', '=', '≡'][e.orden || 1]}${t.get(e.b)}`).join(', ')}.`;
  }
  function dibujar(datos, estado) {
    const P = Kit.piezas['quim-molecula'];
    const d = plano(datos, estado || {});
    d.alt = alt(datos);
    const svg = P.dibujar(d, {});
    if (!d.arcos.length && !d.lobulos.length) return svg;
    const g = P.encuadre(d), n = x => Math.round(x * 10) / 10, col = c => (['o', 'i', 'h', 'd', 'f'].includes(c) ? `var(--c-${c})` : 'currentColor');
    const camino = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${n(g.X(p[0]))} ${n(g.Y(p[1]))}`).join('');
    const fondo = d.lobulos.map(l => `<path d="${camino(l.pts)}Z" fill="${col(l.color)}" fill-opacity="${l.opacidad === undefined ? 0.3 : l.opacidad}" stroke="${col(l.color)}" stroke-opacity="0.5" stroke-width="1"/>`).join('');
    const arriba = d.arcos.map(a => `<path d="${camino(a.pts)}" fill="none" stroke="${col(a.color)}" stroke-width="2.5"/>`
      + `<text x="${n(g.X(a.x))}" y="${n(g.Y(a.y) + 5)}" fill="${col(a.color)}" font-size="15" font-weight="700" text-anchor="middle">${String(a.texto).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`).join('');
    // Los lóbulos van detrás de todo (después de la etiqueta de apertura); los arcos, encima.
    const abre = svg.indexOf('>') + 1, cierra = svg.lastIndexOf('</svg>');
    return `${svg.slice(0, abre)}<g class="kit-lobulos">${fondo}</g>${svg.slice(abre, cierra)}<g class="kit-arcos">${arriba}</g>${svg.slice(cierra)}`;
  }

  // ---------- En vivo: la escena sobre la base común (nucleo/kit/vivo3d.js) ----------
  const posiciones = (T, d) => new Map(d.atomos.map(a => [a.id, new T.Vector3(...a.pos).multiplyScalar(1.15 * (d.escala || 1))]));
  // Hacia dónde se separan las líneas de un enlace doble o triple (perpendicular al enlace).
  function ladoDe(T, A, B, esc) {
    const eje = new T.Vector3().subVectors(B, A).normalize();
    let lado = new T.Vector3().crossVectors(eje, new T.Vector3(0, 0, 1));
    if (lado.length() < 0.1) lado = new T.Vector3().crossVectors(eje, new T.Vector3(0, 1, 0));
    return lado.normalize().multiplyScalar(0.11 * esc);
  }
  const NOMBRE = t => (El && El.COLORES && El.COLORES[t] ? El.COLORES[t].nombre : t);

  // ---------- Lo ampliado (15 dic): barras a trazos, flechas, arcos, lóbulos y rótulos que se mueven ----------
  // Un cilindro de alto 1 puesto entre A y B (con su largo en la escala).
  function ponerBarra(T, m, A, B, largo) {
    const v = new T.Vector3().subVectors(B, A);
    m.position.copy(A).addScaledVector(v, 0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize());
    m.scale.set(1, v.length() / largo, 1);
  }
  // Textura de trazos (una sola, de canvas): rayas opacas y huecos transparentes a lo largo del cilindro.
  let texTrazos = null;
  function trazos(T) {
    if (texTrazos) return texTrazos;
    const c = document.createElement('canvas'); c.width = 4; c.height = 32;
    const x = c.getContext('2d'); x.fillStyle = '#fff';
    for (let k = 0; k < 4; k++) x.fillRect(0, k * 8, 4, 5);
    texTrazos = new T.CanvasTexture(c); texTrazos.wrapT = 1000;   // RepeatWrapping
    return texTrazos;
  }
  const colorVar = (h, c, porDefecto) => (c ? h.varCss(`--c-${c}`, porDefecto) : h.varCss('--ink', '#2d2340'));
  const k3 = d => 1.15 * (d.escala || 1);
  const vec = (T, p, k) => new T.Vector3(p[0] * k, p[1] * k, p[2] * k);
  // Flecha con asta y punta de alto 1, que se estiran entre dos puntos (mover las corre sin rearmar).
  function flechaViva(T, h, r, color, encima) {
    const mat = h.material(color, encima ? { depthTest: false, transparent: true, opacity: 0.96 } : {});
    const asta = new T.Mesh(new T.CylinderGeometry(r, r, 1, 10), mat), punta = new T.Mesh(new T.CylinderGeometry(0, r * 2.6, 1, 12), mat);
    const g = new T.Group(); g.add(asta, punta);
    if (encima) { asta.renderOrder = 6; punta.renderOrder = 6; }
    g.userData.poner = (de, a) => {
      const v = new T.Vector3().subVectors(a, de), L = v.length();
      g.visible = L > 0.02;
      if (!g.visible) return;
      const u = v.clone().normalize(), pt = Math.min(0.3, L * 0.45), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), u);
      asta.scale.set(1, Math.max(1e-3, L - pt), 1); asta.position.copy(de).addScaledVector(u, (L - pt) / 2); asta.quaternion.copy(q);
      punta.scale.set(1, pt, 1); punta.position.copy(de).addScaledVector(u, L - pt / 2); punta.quaternion.copy(q);
    };
    return g;
  }
  // Arco de radio r alrededor de c, de la dirección u a la w (un tubo fino); y el punto medio, para el rótulo.
  function arcoGeo(T, c, u, w, r, grueso) {
    const U = u.clone().normalize(), W = w.clone().normalize(), th = Math.acos(Math.max(-1, Math.min(1, U.dot(W))));
    let perp = null;
    if (Math.abs(th - Math.PI) < 1e-4) { perp = new T.Vector3(0, 1, 0); if (Math.abs(U.y) > 0.9) perp.set(0, 0, 1); perp.addScaledVector(U, -perp.dot(U)).normalize(); }
    const en = s => {
      if (th < 1e-4) return U.clone();
      if (perp) return U.clone().multiplyScalar(Math.cos(Math.PI * s)).addScaledVector(perp, Math.sin(Math.PI * s));
      return U.clone().multiplyScalar(Math.sin((1 - s) * th) / Math.sin(th)).addScaledVector(W, Math.sin(s * th) / Math.sin(th));
    };
    const pts = []; for (let k = 0; k <= 20; k++) pts.push(c.clone().addScaledVector(en(k / 20), r));
    return { geo: new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, grueso, 6, false), medio: en(0.5) };
  }
  function lugarLobulo(T, m, d, l) {
    const P = d.atomos.find(a => a.id === l.en), k = k3(d), esc = l.escala === undefined ? 1 : l.escala, L = (l.largo || 0.8) * k * Math.max(1e-3, esc);
    m.position.copy(P ? vec(T, P.pos, k) : new T.Vector3());
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...l.dir).normalize());
    m.scale.set(L, L, L);
    m.visible = esc > 0.02;
  }
  function armarExtras(T, piv, d, h) {
    const u = piv.userData, k = k3(d);
    u.flechas = (d.flechas || []).map(f => {
      const g = flechaViva(T, h, (f.grueso ? 0.07 : 0.04) * (d.escala || 1), colorVar(h, f.color || 'o', '#a95300'), !!f.encima);
      g.userData.poner(vec(T, f.de, k), vec(T, f.a, k)); piv.add(g); return g;
    });
    u.arcos = (d.angulos || []).map(an => {
      const P = d.atomos.find(a => a.id === an.en), c = P ? vec(T, P.pos, k) : new T.Vector3(), r = (an.radio || 0.45) * k;
      const x = arcoGeo(T, c, new T.Vector3(...an.de), new T.Vector3(...an.a), r, 0.028 * (d.escala || 1));
      const m = new T.Mesh(x.geo, h.material(colorVar(h, an.color || 'i', '#07746e'))); piv.add(m);
      const base = c.clone().addScaledVector(x.medio, r + 0.38 * k);
      const el = h.etiqueta(base.clone().applyAxisAngle(new T.Vector3(0, 1, 0), piv.rotation.y), an.texto, { color: `c-${an.color || 'i'}` });
      u.rotulos.push({ el, base, libre: true });
      return { m, el, base };
    });
    u.lobulos = (d.lobulos || []).map(l => {
      const geo = new T.LatheGeometry(l.perfil.map(([r, y]) => new T.Vector2(Math.max(0, r), y)), h.ahorro ? 12 : 20);
      const m = new T.Mesh(geo, h.material(colorVar(h, l.color, '#6b3dbd'), { transparent: true, opacity: l.opacidad === undefined ? 0.4 : l.opacidad, depthWrite: false, side: T.DoubleSide }));
      lugarLobulo(T, m, d, l); piv.add(m);
      return { m, perfil: JSON.stringify(l.perfil) };
    });
    u.libres = (d.etiquetas || []).map(t => {
      const base = vec(T, t.pos, k), el = h.etiqueta(base.clone().applyAxisAngle(new T.Vector3(0, 1, 0), piv.rotation.y), t.texto, t.color ? { color: `c-${t.color}` } : {});
      const r = { el, base, libre: true }; u.rotulos.push(r); return r;
    });
  }
  function moverExtras(T, piv, d, h) {
    const u = piv.userData, k = k3(d), Y = new T.Vector3(0, 1, 0);
    (d.flechas || []).forEach((f, i) => u.flechas[i].userData.poner(vec(T, f.de, k), vec(T, f.a, k)));
    (d.angulos || []).forEach((an, i) => {
      const P = d.atomos.find(a => a.id === an.en), c = P ? vec(T, P.pos, k) : new T.Vector3(), r = (an.radio || 0.45) * k, A = u.arcos[i];
      const x = arcoGeo(T, c, new T.Vector3(...an.de), new T.Vector3(...an.a), r, 0.028 * (d.escala || 1));
      A.m.geometry.dispose(); A.m.geometry = x.geo;
      A.base.copy(c).addScaledVector(x.medio, r + 0.38 * k);
      h.moverEtiqueta(A.el, A.base.clone().applyAxisAngle(Y, piv.rotation.y), an.texto);
    });
    (d.lobulos || []).forEach((l, i) => lugarLobulo(T, u.lobulos[i].m, d, l));
    (d.etiquetas || []).forEach((t, i) => { const r = u.libres[i]; r.base.copy(vec(T, t.pos, k)); h.moverEtiqueta(r.el, r.base.clone().applyAxisAngle(Y, piv.rotation.y), t.texto); });
  }
  const SPEC = {
    plano: (d, e) => dibujar(d, e),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify(d.atomos.map(a => a.t)) + JSON.stringify(d.vista || {}),
    // Ruta rápida: todo lo que se arma menos el giro propio y las posiciones de los átomos.
    // De lo ampliado (15 dic) solo cuenta cuántos hay y de qué clase: dónde están, su escala y sus textos los pone mover.
    forma: (d, e) => JSON.stringify([d.atomos.map(a => [a.id, a.t]), d.enlaces, d.pares || null, d.total || null, d.escala || 1, !!d.simbolos, d.vista || null, !!e.dipolos, e.pares !== false,
      (d.flechas || []).map(f => [f.color || 'o', !!f.grueso, !!f.encima]), (d.angulos || []).map(a => [a.en, a.color || 'i']),
      (d.lobulos || []).map(l => [l.en, l.color || null, l.perfil.length, l.perfil[0], l.perfil[l.perfil.length - 1], l.opacidad || null]), (d.etiquetas || []).map(t => t.color || null)]),
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.pivote);
      if (!piv) return false;
      const a = rad(d.giro || 0), Y = new T.Vector3(0, 1, 0), u = piv.userData;
      // Átomos que se movieron (un enlace que gira): esferas, barras y rótulos van a su lugar nuevo.
      const pos = JSON.stringify(d.atomos.map(x => x.pos));
      if (pos !== u.pos) {
        if (u.fijo) return false;                          // pares libres o dipolos a la vista: se rearma
        const P = posiciones(T, d), esc = d.escala || 1, arriba = new T.Vector3(0, 1, 0);
        for (const x of d.atomos) { const s = u.esferas.get(x.id); if (!s) return false; s.position.copy(P.get(x.id)); }
        for (const r of u.rotulos) if (!r.libre) r.base.copy(P.get(r.id));
        for (const b of u.barras) {
          const A = P.get(b.a), B = P.get(b.b), off = ladoDe(T, A, B, esc).multiplyScalar(b.k - (b.n - 1) / 2), v = new T.Vector3().subVectors(B, A);
          b.m.position.copy(A).add(off).addScaledVector(v, 0.5);
          b.m.quaternion.setFromUnitVectors(arriba, v.clone().normalize());
          b.m.scale.set(1, v.length() / b.largo, 1);
        }
        u.pos = pos;
      }
      // Los perfiles de los lóbulos no cambian (están en forma); si cambian los puntos, se rearma.
      if ((d.lobulos || []).some((l, i) => u.lobulos[i] && u.lobulos[i].perfil !== JSON.stringify(l.perfil))) return false;
      piv.rotation.y = a;
      moverExtras(T, piv, d, h);
      for (const r of u.rotulos) h.moverEtiqueta(r.el, r.base.clone().applyAxisAngle(Y, a));
      return true;
    },
    distancia: d => d.distancia || 7.2, distMin: 3.6, distMax: 18,
    tocar: o => (o && o.userData && o.userData.t ? `Ese átomo es de ${NOMBRE(o.userData.t)} (${o.userData.t}).` : ''),
    construir(T, grupo, d, e, h) {
      const colorDe = t => { try { return El.color(t, h.oscuro() ? 'oscuro' : 'claro'); } catch (err) { return h.oscuro() ? '#c9bfd6' : '#6b5f78'; } };
      const tinta = h.varCss('--ink', '#2d2340'), naranja = h.varCss('--c-o', '#a95300'), violeta = h.varCss('--c-f', '#6b3dbd');
      const esc = d.escala || 1;                     // 1 salvo que la mesa pida achicar (dos moléculas lado a lado)
      // Todo va en un pivote que gira con datos.giro (la animación lo mueve sin rearmar); el grupo de afuera es la vista.
      const caja = grupo, Y = new T.Vector3(0, 1, 0), giro = rad(d.giro || 0);
      // esferas, barras y fijo: para que mover lleve los átomos a otras posiciones sin rearmar (un enlace que gira).
      grupo = new T.Group(); caja.add(grupo); grupo.rotation.y = giro;
      grupo.userData = { pivote: true, rotulos: [], esferas: new Map(), barras: [], pos: JSON.stringify(d.atomos.map(a => a.pos)),
        fijo: (e.pares !== false && (d.pares || []).length > 0) || (!!e.dipolos && (!!d.total || d.enlaces.some(x => x.dipolo))) };
      const P = posiciones(T, d);
      const tocables = [];
      // Con muchos átomos (varias moléculas), esferas de menos caras: el presupuesto es de 20 000 triángulos (docs/3d.md).
      const seg = d.atomos.length > 16 ? Math.max(10, Math.round(h.SEG / 2)) : h.SEG;
      for (const a of d.atomos) {
        const s = new T.Mesh(new T.SphereGeometry((a.t === 'H' ? 0.24 : 0.36) * esc, seg, Math.round(seg * 0.7)), h.material(colorDe(a.t)));
        s.position.copy(P.get(a.id)); s.userData = { t: a.t }; grupo.add(s); tocables.push(s); grupo.userData.esferas.set(a.id, s);
        if (d.simbolos && a.t !== 'C') {                                     // símbolo encima del átomo (texto real)
          const base = P.get(a.id).clone();
          const el = h.etiqueta(base.clone().applyAxisAngle(Y, giro), a.t);
          // En la serif de las ecuaciones, como en el plano (Etapa 6: en la sin serif «Cl» se leía «CI»).
          if (el && el.style && Kit.trazo) el.style.fontFamily = Kit.trazo.SERIF;
          grupo.userData.rotulos.push({ el, base, id: a.id });
        }
      }
      for (const x of d.enlaces) {
        const A = P.get(x.a), B = P.get(x.b), n = x.orden || 1, lado = ladoDe(T, A, B, esc);
        if (x.discontinuo) {                    // atracción entre moléculas: barra a trazos (textura de canvas), no enlace
          const m = new T.Mesh(new T.CylinderGeometry(0.05 * esc, 0.05 * esc, 1, 8, 1, true),
            new T.MeshBasicMaterial({ color: new T.Color(tinta), map: trazos(T), transparent: true, alphaTest: 0.4, depthWrite: false, side: T.DoubleSide }));
          grupo.add(m); grupo.userData.barras.push({ a: x.a, b: x.b, k: 0, n: 1, m, largo: 1 });
          ponerBarra(T, m, A, B, 1);
          continue;
        }
        for (let k = 0; k < n; k++) {
          const off = lado.clone().multiplyScalar(k - (n - 1) / 2), m = h.barra(A.clone().add(off), B.clone().add(off), (n > 1 ? 0.045 : 0.07) * esc, tinta);
          grupo.add(m); grupo.userData.barras.push({ a: x.a, b: x.b, k, n, m, largo: A.distanceTo(B) });
        }
        if (e.dipolos && x.dipolo) {            // flecha del enlace, al costado, hacia el átomo que atrae más
          const de = x.dipolo === 'b' ? A : B, a = x.dipolo === 'b' ? B : A, u = new T.Vector3().subVectors(a, de);
          const corre = lado.clone().normalize().multiplyScalar(0.3);
          grupo.add(h.flecha(de.clone().addScaledVector(u, 0.22).add(corre), de.clone().addScaledVector(u, 0.8).add(corre), 0.035, naranja));
        }
      }
      if (e.pares !== false) for (const p of d.pares || []) {
        const u = new T.Vector3(...p.dir).normalize(), s = new T.Mesh(new T.SphereGeometry(0.3 * esc, h.SEG, Math.round(h.SEG * 0.7)),
          h.material(violeta, { transparent: true, opacity: 0.32, depthWrite: false }));
        s.position.copy(P.get(p.en)).addScaledVector(u, 0.62 * esc); s.scale.set(0.75, 1.3, 0.75);
        s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u); grupo.add(s);
      }
      if (e.dipolos && d.total && modulo(d.total) > 0.005) {
        const u = new T.Vector3(...d.total).normalize(), largo = Math.min(1.9, 0.9 + modulo(d.total) * 0.6);
        grupo.add(h.flecha(u.clone().multiplyScalar(0.45), u.clone().multiplyScalar(0.45 + largo), 0.07, naranja));
      }
      armarExtras(T, grupo, d, h);
      return { tocables, aria: alt(d) };
    },
  };
  // montar(el, { alTocar }) → { actualizar(datos, estado), acercar(f), inicio(), soltar(), enVivo } (nucleo/kit/vivo3d.js).
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, { alTocar: o => { if (op && op.alTocar && o && o.userData) op.alTocar(o.userData.t); } });

  return { id: 'quim-molecula-3d', dibujar, alt, montar, plano, girar, mejorVista, forma: SPEC.forma, spec: SPEC };
});
