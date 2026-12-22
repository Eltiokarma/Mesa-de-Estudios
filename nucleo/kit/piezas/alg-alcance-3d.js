/*
 * Pieza «alg-alcance-3d» (Mesa 8, 22 dic 2026; docs/3d.md): dibuja en 3D las escenas de nucleo/alcance3d.js.
 * No calcula nada (regla 1): recibe cuerpos simples ya ubicados, los arma, los mueve con x y los rotula.
 *
 * datos = { caso, vista, distancia, escala, centro, alt, clave, cuerpos, rotulos: [{ id, en, texto, color, oculto }] }
 *   cuerpos: caja | cil | esf | pico { en, tam, rx }  ·  barra { de, a, r }  ·  domo { en, R, h }: la parte de la esfera entre
 *   su centro y el suelo  ·  poli { puntos: [x, z], y }. Todos con mat o color, y opaco, oculto, dentro (solo caras del fondo),
 *   fondo (se esconde cuando la cámara pasa detrás). marco: una caja sin tapas. libres: { en, ancho, alto }, lo que ningún
 *   rótulo tapa.
 * Mientras no cambien el caso, d ni h, solo se mueve lo que depende de x. Los objetos son de prueba, armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd' };
  const OBJ = {
    plaza: '#d8cfc2', pasto: '#c5d3ae', tierra: '#cdbb9d', pista: '#a9a3a6', sendero: '#dcc7a2', marca: '#fbf8f2', alcance: '#e9c95c',
    metal: '#8b95a1', blanco: '#f3f0ea', oscuro: '#4b4552', madera: '#b98d5f', maderaOsc: '#7d5c41', teja: '#b98270', adobe: '#dcc3a0', muroB: '#d3dbe0',
    tronco: '#7d644e', hoja: '#8fae78', agua: '#7fb8de', soga: '#5f4a38', helice: '#aab3bd', sombra: '#5b5262', vidrio: '#d5e6ee', foco: '#f0b429',
    capa1: '#bfa07c', capa2: '#a58a78', capa3: '#8c7d86', pantalon: '#56627a', piel: '#d9ab86', pelo: '#3b302b', prendido: '#ffe27a', apagado: '#5d5964', tinta: '#4a4056',
  };
  const TINTA_OSC = '#f1e9f5';
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => { const k = d.escala || 0.3, c = d.centro || [0, 0, 0]; return p.map((v, i) => (v - c[i]) * k); };
  function girar(p, giro, inc) {
    const a = (giro || 0) * Math.PI / 180, b = (inc || 0) * Math.PI / 180;
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una escena en 3D con un alcance y una línea recta: se gira con el dedo.';

  // Aparta los rótulos que se pisan (cajas con centro x, y, ancho w, alto h): cada uno va al lugar libre más cercano dentro
  // del lienzo W × H, sin tapar las cajas `fijas` (los objetos que hay que ver). Devuelve el nuevo [x, y] de cada uno.
  const SALTOS = [];
  for (let dx = -120; dx <= 120; dx += 6) for (let dy = -120; dy <= 120; dy += 4) SALTOS.push([dx, dy, Math.hypot(dx * 0.8, dy)]);
  SALTOS.sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0]);
  function separar(cajas, W = Infinity, H = Infinity, fijas = []) {
    const puestos = [];
    return cajas.map(c => {
      const choca = (x, y, o, m) => Math.abs(o.x - x) < (o.w + c.w) / 2 + m && Math.abs(o.y - y) < (o.h + c.h) / 2 + m;
      const cabe = (x, y) => x - c.w / 2 >= 0 && x + c.w / 2 <= W && y - c.h / 2 >= 0 && y + c.h / 2 <= H && !puestos.some(o => choca(x, y, o, 2));
      const s = SALTOS.find(([dx, dy]) => cabe(c.x + dx, c.y + dy) && !fijas.some(o => choca(c.x + dx, c.y + dy, o, 0))) || SALTOS.find(([dx, dy]) => cabe(c.x + dx, c.y + dy)) || [0, 0];
      const q = { x: c.x + s[0], y: c.y + s[1], w: c.w, h: c.h };
      puestos.push(q); return [q.x, q.y];
    });
  }

  // ---------- Respaldo plano: la silueta de cada cuerpo, de atrás hacia adelante ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const vuelta = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]);
  const BASE = {
    caja: [-0.5, 0.5].flatMap(x => [-0.5, 0.5].flatMap(y => [-0.5, 0.5].map(z => [x, y, z]))),
    cil: vuelta.flatMap(([x, z]) => [[x / 2, -0.5, z / 2], [x / 2, 0.5, z / 2]]),
    esf: vuelta.flatMap(([a, b]) => [[a / 2, b / 2, 0], [a / 2, 0, b / 2], [0, a / 2, b / 2]]),
  };
  BASE.pico = BASE.esf; BASE.marco = BASE.caja;
  function silueta(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const media = Q => { const s = []; for (const p of Q) { while (s.length >= 2 && cruz(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
    return media(P).concat(media(P.reverse()));
  }
  function puntosDe(c) {
    if (c.tipo === 'poli') return c.puntos.map(([x, z]) => [x, c.y, z]);
    if (c.tipo === 'domo') return [0, 0.25, 0.5, 0.75, 1].flatMap(t => { const r = Math.sqrt(Math.max(0, c.R * c.R - c.h * c.h * t * t)); return vuelta.map(([a, b]) => [c.en[0] + r * a, c.en[1] - c.h * t, c.en[2] + r * b]); });
    const cx = Math.cos(c.rx || 0), sx = Math.sin(c.rx || 0);
    return BASE[c.tipo].map(b => { const y = b[1] * c.tam[1], z = b[2] * c.tam[2]; return [c.en[0] + b[0] * c.tam[0], c.en[1] + y * cx - z * sx, c.en[2] + y * sx + z * cx]; });
  }
  function dibujar(d) {
    const W = 320, H = 300, E = 52, v = d.vista || {}, gira = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = q => [W / 2 + q[0] * E, H / 2 - q[1] * E];
    const col = c => (c.color ? `var(--${c.color}, ${VAR[c.color]})` : c.mat === 'tinta' ? 'currentColor' : OBJ[c.mat]);
    const FONDO = { suelo: -90, linea: -80, rio: -79, disco: -70, tramo: -60, capa1: -99, capa2: -99, capa3: -99, a: -59, domo: 40, ms: 41, mD: 42, falta: 42 };
    const formas = lista(d.cuerpos).filter(c => !c.oculto).map(c => {
      const op = c.opaco ? ` opacity="${c.opaco}"` : '';
      const z = FONDO[c.id] !== undefined ? FONDO[c.id] : gira(c.tipo === 'barra' ? c.de.map((q, i) => (q + c.a[i]) / 2) : c.en || [0, 0, 0])[2];
      if (c.tipo === 'barra') { const [p, q] = [p2(gira(c.de)), p2(gira(c.a))]; return { z, t: `<line data-prueba="1" x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(q[0])}" y2="${n1(q[1])}" stroke="${col(c)}" stroke-width="${n1(Math.max(1.6, c.r * 28))}" stroke-linecap="round"${op}/>` }; }
      return { z, t: `<polygon data-prueba="1" points="${silueta(puntosDe(c).map(p => p2(gira(p)))).map(p => `${n1(p[0])},${n1(p[1])}`).join(' ')}" fill="${col(c)}"${op}/>` };
    }).sort((a, b) => a.z - b.z);
    const rot = lista(d.rotulos).filter(r => !r.oculto).map(r => { const [x, y] = p2(gira(r.en)), w = String(r.texto).length * 7.2 + 4; return { r, w, h: 14, x: Math.max(w / 2, Math.min(W - w / 2, x)), y: Math.max(8, Math.min(H - 8, y)) }; });
    const E1 = E * d.escala, fijas = lista(d.libres).map(o => { const [x, y] = p2(gira(o.en)); return { x, y, w: o.ancho * E1, h: o.alto * E1 }; });
    const ps = separar(rot, W, H, fijas);
    const textos = rot.map((q, i) => `<text x="${n1(ps[i][0])}" y="${n1(ps[i][1] + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="${q.r.color ? col(q.r) : 'currentColor'}" stroke="var(--card, #fff)" stroke-width="3" paint-order="stroke">${esc(q.r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${formas.map(f => f.t).join('')}${textos.join('')}</svg>`;
  }
  const forma = d => d.clave;

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: { suelo: false },
    plano: d => dibujar(d),
    vista: d => d.vista || { giro: -24, inclinacion: 22 },
    clave: d => d.caso,
    distancia: d => d.distancia || 9.4,
    construir(T, grupo, d, e, h) {
      const k = d.escala, osc = h.oscuro();
      const geo = c => {
        if (c.tipo === 'caja') return new T.BoxGeometry(1, 1, 1);
        if (c.tipo === 'esf') return new T.SphereGeometry(0.5, h.SEG, 12);
        if (c.tipo === 'marco') { const g = new T.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2, 1, 4, 1, true); g.rotateY(Math.PI / 4); return g; }
        if (c.tipo === 'pico') return new T.IcosahedronGeometry(0.5, 0);
        if (c.tipo === 'poli') { const s = new T.Shape(); c.puntos.forEach(([x, z], i) => { const p = aEsc(d, [x, 0, z]); if (i) s.lineTo(p[0], -p[2]); else s.moveTo(p[0], -p[2]); }); s.closePath(); const g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; }
        // De la esfera, la franja entre su centro y el suelo (o la que cabe, si R no llega al suelo).
        if (c.tipo === 'domo') { const f = Math.asin(Math.min(1, Math.abs(c.h) / c.R)), m = Math.PI / 2; return new T.SphereGeometry(c.R * k, 48, 16, 0, 2 * Math.PI, c.h >= 0 ? m : m - f, f); }
        return new T.CylinderGeometry(0.5, 0.5, 1, c.tipo === 'barra' ? 10 : h.SEG);
      };
      const tono = c => (c.color ? h.varCss(`--${c.color}`, VAR[c.color]) : c.mat === 'tinta' && osc ? TINTA_OSC : OBJ[c.mat]);
      const mallas = lista(d.cuerpos).map(c => {
        const o = {};
        if (c.opaco) Object.assign(o, { transparent: true, opacity: c.opaco, depthWrite: false });
        if (c.dentro) o.side = T.BackSide; else if (c.tipo === 'domo' || c.tipo === 'poli') o.side = T.DoubleSide;
        const m = new T.Mesh(geo(c), h.material(tono(c), o));
        if (c.opaco) m.renderOrder = c.tipo === 'domo' ? 6 : c.tipo === 'poli' ? 5 : 4;
        // El fondo se esconde cuando la cámara pasa detrás de él, en el mismo cuadro. Ningún cuerpo atenúa rótulos:
        // ya se apartan de los objetos, y atenuados no se leían.
        m.raycast = () => {};
        if (c.fondo) {
          m.onBeforeRender = (r, esc3, camara) => { const ve = grupo.worldToLocal(camara.position.clone()).z > m.position.z; m.material.colorWrite = ve; m.material.depthWrite = ve; };
        }
        grupo.add(m); return m;
      });
      const rotulos = lista(d.rotulos).map(r => { const pos = new T.Vector3(...aEsc(d, r.en)); return { pos, ver: !r.oculto, el: h.etiqueta(pos, r.texto, r.color ? { color: r.color } : {}) }; });
      const libres = lista(d.libres).map(o => ({ pos: new T.Vector3(...aEsc(d, o.en)), ancho: o.ancho, alto: o.alto }));
      // Antes de cada cuadro, también al girar con el dedo: los rótulos se apartan entre sí en la pantalla.
      if (mallas[0]) mallas[0].onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const vis = rotulos.filter(q => q.ver), nd = [];
        const cs = vis.map((q, i) => {
          const w = q.el.offsetWidth, a = q.el.offsetHeight, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a };
        });
        // Tamaño en pantalla de lo que no se tapa: las unidades de la línea, a la distancia de cada objeto.
        const px = H / (2 * Math.tan(camara.fov * Math.PI / 360));
        const fijas = libres.map(o => { const p = grupo.localToWorld(o.pos.clone()), z = camara.position.distanceTo(p), v = p.project(camara); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, w: o.ancho * k * px / z, h: o.alto * k * px / z }; });
        separar(cs, W, H, fijas).forEach(([x, y], i) => {
          if (Math.hypot(x - cs[i].x, y - cs[i].y) < 0.5) { h.moverEtiqueta(vis[i].el, vis[i].pos); return; }
          nd[i].x = 2 * x / W - 1; nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = { mallas, rotulos, libres };
      SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = d.escala, arriba = new T.Vector3(0, 1, 0);
      lista(d.cuerpos).forEach((c, i) => {
        const m = q.mallas[i]; m.visible = !c.oculto;
        if (c.id === 'aparato') m.material.color.set(OBJ[c.mat]);
        if (c.tipo === 'poli') { m.position.set(0, aEsc(d, [0, c.y, 0])[1], 0); return; }
        if (c.tipo === 'domo') { m.position.set(...aEsc(d, c.en)); return; }
        if (c.tipo === 'barra') {
          const p = new T.Vector3(...aEsc(d, c.de)), v = new T.Vector3(...aEsc(d, c.a)).sub(p), L = Math.max(1e-4, v.length());
          m.position.copy(p).addScaledVector(v, 0.5); m.scale.set(2 * c.r * k, L, 2 * c.r * k);
          if (L > 1e-3) m.quaternion.setFromUnitVectors(arriba, v.normalize());
          return;
        }
        m.position.set(...aEsc(d, c.en)); m.rotation.set(c.rx || 0, 0, 0); m.scale.set(...c.tam.map(t => Math.max(1e-4, t * k)));
      });
      lista(d.rotulos).forEach((r, i) => {
        const w = q.rotulos[i]; w.pos.set(...aEsc(d, r.en)); w.ver = !r.oculto; w.el.style.visibility = r.oculto ? 'hidden' : '';
        if (w.el.textContent !== r.texto) w.el.textContent = r.texto;
      });
      lista(d.libres).forEach((o, i) => { q.libres[i].pos.set(...aEsc(d, o.en)); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'alg-alcance-3d', dibujar, alt, montar, girar, forma, separar, OBJ, VAR };
});
