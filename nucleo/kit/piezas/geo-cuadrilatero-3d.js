/*
 * Pieza «geo-cuadrilatero-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2, §6 y §7): un toldo, una cometa, una carpa, una caseta y
 * una huaca con los ángulos de sus esquinas marcados en su propio plano. No calcula geometría (regla 1): todo llega de
 * nucleo/cuadrilateros3d.js.
 *
 * datos = {
 *   caso, vista: { giro, inclinacion }, centro: [x, y, z], distancia, escala (metros → escena), alt
 *   cuerpos: [{ id, tipo, mat | color, opaco }] y, según el tipo:
 *     caras: [[p, p, p…]…]        polígonos planos      tramos: [[p, q]…], r     barras
 *     bolas: [[centro, radio]…]                         sector: en, p, q (direcciones), r   el ángulo pintado
 *   rotulos: [{ en, texto, color }]
 * }
 * Cada cuerpo es una malla. Mientras no cambie la lista, un control solo reescribe sus puntos. Los rótulos se separan antes
 * de cada cuadro, también al girar con el dedo. Objetos de prueba (data-prueba en el respaldo), armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-f': '#6b3dbd' };
  // Colores de los objetos, claros o apagados: ninguno se confunde con un color de variable (lo comprueba la prueba).
  const OBJ = {
    patio: '#cfc8bd', pasto: '#b5c99a', arena: '#dccfb4', acero: '#9aa4ae', lona: '#e9c46a', lonaClara: '#fbf4e2', madera: '#d2b083', maderaOsc: '#8d7864',
    papelA: '#8fc1e3', papelB: '#f3d779', cana: '#d8bd8a', hilo: '#a79c90', pantalon: '#56627a', polo: '#6f94c4', piel: '#d9ab86', pelo: '#3b302b',
    tablon: '#ead6b4', teja: '#c9a08c', adobe: '#d9b48c', adobeClaro: '#e8cfae', adobeOsc: '#a98a68', fruta: '#f0a84a',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => { const k = d.escala || 0.4, c = d.centro || [0, 0, 0]; return p.map((v, i) => (v - c[i]) * k); };
  function girar(p, giro, inc) {
    const a = (giro || 0) * Math.PI / 180, b = (inc || 0) * Math.PI / 180;
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un cuadrilátero en el espacio: se gira con el dedo.';
  const forma = d => JSON.stringify([d.caso, lista(d.cuerpos).map(c => [c.id, c.mat, c.color]), lista(d.rotulos).map(r => r.color || '')]);

  // ---------- Vectores y triángulos (sin DOM ni three.js) ----------
  const mas = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k], menos = (p, q) => mas(p, q, -1);
  const cruz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const uni = p => { const L = Math.hypot(...p) || 1; return p.map(x => x / L); };
  // El borde del ángulo pintado: de la dirección p a la q, por el camino corto y en el plano de las dos.
  function borde(c, n = 14) {
    const w = Math.acos(Math.max(-1, Math.min(1, c.p[0] * c.q[0] + c.p[1] * c.q[1] + c.p[2] * c.q[2]))), s = Math.sin(w);
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return s < 1e-6 ? mas(c.en, c.p, c.r) : mas(mas(c.en, c.p, c.r * Math.sin((1 - t) * w) / s), c.q, c.r * Math.sin(t * w) / s); });
  }
  const LADOS = 8;
  function triangulos(c) {
    const out = [], tri = (...ps) => out.push(...ps);
    if (c.tipo === 'caras') for (const k of c.caras) for (let i = 1; i < k.length - 1; i++) tri(k[0], k[i], k[i + 1]);
    if (c.tipo === 'sector') { const b = borde(c); for (let i = 1; i < b.length; i++) tri(c.en, b[i - 1], b[i]); }
    if (c.tipo === 'tramos') for (const [p, q] of c.tramos) {
      const u = uni(menos(q, p)), e = uni(cruz(u, Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), f = cruz(u, e);
      const v = i => mas(e.map(x => x * Math.cos(i * 2 * Math.PI / LADOS)), f, Math.sin(i * 2 * Math.PI / LADOS));
      for (let i = 0; i < LADOS; i++) { const a = mas(p, v(i), c.r), b = mas(p, v(i + 1), c.r), g = mas(q, v(i), c.r), h = mas(q, v(i + 1), c.r); tri(a, g, b, b, g, h, p, a, b, q, h, g); }
    }
    if (c.tipo === 'bolas') for (const [o, r] of c.bolas) {
      const N = 10, K = 6, s = (i, j) => { const a = i * 2 * Math.PI / N, b = j * Math.PI / K; return mas(o, [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)], r); };
      for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) tri(s(i, j), s(i + 1, j), s(i, j + 1), s(i + 1, j), s(i + 1, j + 1), s(i, j + 1));
    }
    return out;
  }

  // Acomoda los rótulos que se pisan (cajas con centro x, y, ancho w y alto h): cada uno va al sitio libre más cercano,
  // arriba o abajo, sin salir de [0, H]. Devuelve la nueva y de cada uno.
  function separar(cajas, H = Infinity) {
    const y = cajas.map(c => c.y), puestos = [];
    const libre = (c, v) => v >= c.h / 2 && v <= H - c.h / 2 && puestos.every(j => Math.abs(cajas[j].x - c.x) >= (cajas[j].w + c.w) / 2 + 2 || Math.abs(y[j] - v) >= (cajas[j].h + c.h) / 2 + 1 - 1e-6);
    cajas.forEach((c, i) => {
      const sitios = [c.y].concat(puestos.flatMap(j => [-1, 1].map(s => y[j] + s * ((cajas[j].h + c.h) / 2 + 1)))).filter(v => libre(c, v));
      if (sitios.length) y[i] = sitios.reduce((m, v) => (Math.abs(v - c.y) < Math.abs(m - c.y) ? v : m));
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano: de atrás hacia adelante ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const tinte = c => (c.color ? `var(--${c.color}, ${VAR[c.color]})` : c.mat === 'tinta' ? 'currentColor' : OBJ[c.mat] || OBJ.madera);
  function dibujar(d) {
    const W = 320, H = 280, E = 62, v = d.vista || {}, gira = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = q => [W / 2 + q[0] * E, H / 2 - q[1] * E];
    const cosas = [];
    const pts = q => q.map(p => p2(p).map(n1).join(',')).join(' '), z = q => q.reduce((s, p) => s + p[2], 0) / q.length;
    for (const c of lista(d.cuerpos)) {
      if (c.tipo === 'caras') for (const k of c.caras) { const q = k.map(gira); cosas.push([z(q) - (c.id === 'suelo' ? 50 : 0), `<polygon data-prueba="1" points="${pts(q)}" fill="${tinte(c)}"${c.opaco ? ` fill-opacity="${c.opaco}"` : ''}/>`]); }
      if (c.tipo === 'tramos') for (const t of c.tramos) { const q = t.map(gira); cosas.push([z(q) + 0.05, `<line x1="${n1(p2(q[0])[0])}" y1="${n1(p2(q[0])[1])}" x2="${n1(p2(q[1])[0])}" y2="${n1(p2(q[1])[1])}" stroke="${tinte(c)}" stroke-width="${n1(Math.max(1, c.r * 2 * 0.4 * E))}" stroke-linecap="round"/>`]); }
      if (c.tipo === 'bolas') for (const [o, r] of c.bolas) { const q = gira(o), p = p2(q); cosas.push([q[2], `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(r * 0.4 * E)}" fill="${tinte(c)}"/>`]); }
      if (c.tipo === 'sector') { const q = [c.en].concat(borde(c)).map(gira); cosas.push([z(q) + 0.1, `<polygon class="kit-angulo" points="${pts(q)}" fill="${tinte(c)}" fill-opacity="0.75"/>`]); }
    }
    const rot = lista(d.rotulos).map(r => { const [x, y] = p2(gira(r.en)), w = r.texto.length * 7; return { r, x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)), y: Math.max(12, Math.min(H - 12, y)), w, h: 13 }; });
    const ys = separar(rot, H);
    const textos = rot.map((q, i) => `<text x="${n1(q.x)}" y="${n1(ys[i] + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="${q.r.color ? tinte(q.r) : 'currentColor'}">${esc(q.r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${cosas.sort((a, b) => a[0] - b[0]).map(c => c[1]).join('')}${textos.join('')}</svg>`;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista || { giro: 28, inclinacion: 22 },
    clave: d => d.caso,
    distancia: d => d.distancia || 8.8,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340');
      const mallas = lista(d.cuerpos).map(c => {
        const o = { side: T.DoubleSide };
        if (c.opaco) Object.assign(o, { transparent: true, opacity: c.opaco });
        // El ángulo pintado va pegado a su cara: se adelanta un pelo para que no parpadee con ella.
        if (c.tipo === 'sector') Object.assign(o, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
        const m = new T.Mesh(new T.BufferGeometry(), h.material(c.color ? h.varCss(`--${c.color}`, VAR[c.color]) : c.mat === 'tinta' ? tinta : OBJ[c.mat] || OBJ.madera, o));
        if (c.tipo === 'sector') m.renderOrder = 3;
        grupo.add(m); return m;
      });
      const rotulos = lista(d.rotulos).map(r => ({ pos: new T.Vector3(...aEsc(d, r.en)), el: h.etiqueta(new T.Vector3(...aEsc(d, r.en)), r.texto, r.color ? { color: r.color } : {}) }));
      if (mallas[0]) {
        mallas[0].frustumCulled = false;
        mallas[0].onBeforeRender = (r, esc3, camara) => {
          const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
          const nd = [], cs = rotulos.map((q, i) => {
            const w = q.el.offsetWidth, a = q.el.offsetHeight, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
            return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a };
          });
          separar(cs, H).forEach((y, i) => {
            if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(rotulos[i].el, rotulos[i].pos); return; }
            nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(rotulos[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
          });
        };
      }
      grupo.userData.vivos = { mallas, rotulos };
      SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      lista(d.cuerpos).forEach((c, i) => {
        const g = q.mallas[i].geometry, ps = triangulos(c).flatMap(p => aEsc(d, p)), at = g.attributes.position;
        if (at && at.count * 3 === ps.length) { at.array.set(ps); at.needsUpdate = true; } else g.setAttribute('position', new T.Float32BufferAttribute(ps, 3));
        g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
      });
      lista(d.rotulos).forEach((r, i) => { const w = q.rotulos[i]; w.pos.set(...aEsc(d, r.en)); if (w.el.textContent !== r.texto) w.el.textContent = r.texto; });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'geo-cuadrilatero-3d', dibujar, alt, montar, girar, forma, separar, triangulos, borde, OBJ, VAR };
});
