/*
 * Pieza «quim-ambiente-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco maquetas del ambiente que se mueven
 * solas: un valle con CO₂, la capa de ozono, la lluvia ácida, el smog de una ciudad entre cerros y una planta de agua.
 * No calcula nada (regla 1): los lugares, los rayos y las cuentas los da nucleo/cielo3d.js (ahí está el formato de `datos`).
 * Colores (regla 4): infrarrojo naranja, ultravioleta violeta, O₃ turquesa (arriba y junto al suelo es la misma molécula),
 * SO₂ y su ácido rosa, NOₓ verde. CO₂, Cl y arcilla llevan tonos neutros. Los objetos son de prueba, armados con código.
 * Todo lo que se repite va en mallas instanciadas: pocas mallas, y animar solo cambia sus matrices.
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
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const OBJ = {
    pasto: '#c5cf9f', cerro: '#c9b08c', cumbre: '#ece5d8', tierra: '#a08a70', pared: '#f1e7d6', teja: '#cf9a80', ladrillo: '#d0b3a0', pizarra: '#6d7480', chimenea: '#e3dcd2',
    tronco: '#8a705a', hoja: '#9dbb8a', nube: '#eef2f6', nubeGris: '#a7b0bb', lago: '#8fc0de', edificio: '#b9bfca', vidriera: '#93b3cc', pista: '#7b7f88', autoA: '#e2c66a', autoB: '#dfe3e8',
    losa: '#d9d4cb', cemento: '#bdbcb8', grava: '#8f8a84', arena: '#e6d3a3', agua: '#5aa2d8', arcilla: '#94765a', cloro: '#454a52', carbono: '#4b4f57', oxigeno: '#b4b9c2', o2: '#c3c8d0', sol: '#f6cf57',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -20, inclinacion: 18 };
  const cen = d => d.centro || [0, 0, 0], K = d => d.escala || 1;
  const aEsc = (d, p) => { const c = cen(d), k = K(d); return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una maqueta del ambiente en 3D: se gira con el dedo.';
  // Bolitas de cada molécula: [dx, dy, tamaño, material propio], en radios.
  const PARTES = {
    co2: [[-1.55, 0, 0.9, 'oxigeno'], [0, 0, 1.05, 'carbono'], [1.55, 0, 0.9, 'oxigeno']], o3: [[-1.2, -0.45, 1], [0, 0.35, 1], [1.2, -0.45, 1]],
    o2: [[-0.8, 0, 1], [0.8, 0, 1]], so2: [[-1.3, -0.5, 0.8], [0, 0.3, 1.25], [1.3, -0.5, 0.8]], gota: [[0, 0, 1]], bola: [[0, 0, 1]],
  };
  const partes = b => PARTES[b.forma] || PARTES.bola;

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const tonoTierra = y => (y < 0.12 ? OBJ.pasto : y < 0.8 ? OBJ.cerro : OBJ.cumbre);
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 52, q = p => girar(aEsc(d, p), v.giro, v.inclinacion), xy = p => { const g = q(p); return [W / 2 + g[0] * E, H / 2 - g[1] * E]; };
    const pts = l => l.map(p => xy(p).map(n).join(',')).join(' '), cosas = [];
    const pon = (p, s) => cosas.push([q(p)[2], s]);
    const T = d.terreno;
    if (T) {
      const P = (i, j) => [-T.ancho / 2 + T.ancho * i / T.nx, T.y[j * (T.nx + 1) + i], -T.fondo / 2 + T.fondo * j / T.nz];
      for (let j = 0; j < T.nz; j += 2) for (let i = 0; i < T.nx; i += 2) { const c = P(i + 1, j + 1), f = tonoTierra(c[1]); pon(c, `<polygon class="kit-terreno" points="${pts([P(i, j), P(i + 2, j), P(i + 2, j + 2), P(i, j + 2)])}" fill="${f}" stroke="${f}"/>`); }
    }
    for (const c of lista(d.cosas)) {
      const [x, y, z] = c.en, [a, b] = xy(c.en), w = c.tam[0] * E / 2, h = c.tam[1] * E / 2;
      if (c.f === 'bola') pon(c.en, `<ellipse cx="${n(a)}" cy="${n(b)}" rx="${n(w)}" ry="${n(h)}" fill="${OBJ[c.mat]}"/>`);
      else if (c.f === 'cono' || c.f === 'techo') pon(c.en, `<polygon points="${n(a - w)},${n(b + h)} ${n(a + w)},${n(b + h)} ${n(a)},${n(b - h)}" fill="${OBJ[c.mat]}"/>`);
      else pon([x, y, z], `<polygon points="${pts([[x - c.tam[0] / 2, y - c.tam[1] / 2, z], [x + c.tam[0] / 2, y - c.tam[1] / 2, z], [x + c.tam[0] / 2, y + c.tam[1] / 2, z], [x - c.tam[0] / 2, y + c.tam[1] / 2, z]])}" fill="${OBJ[c.mat]}" stroke="currentColor" stroke-opacity="0.25"/>`);
    }
    for (const r of lista(d.rayos)) for (const s of r.lista) if (s) { const a = xy(s[0]), b = xy(s[1]); pon(s[1], `<line class="kit-rayo" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${col(r.color)}" stroke-width="${n(Math.max(1, r.r * E * 2))}"/>`); }
    for (const b of lista(d.bolas)) for (const p of b.en) if (p) { const c = xy(p); pon(p, `<g class="kit-${b.id}" data-prueba="1">${partes(b).map(w => `<circle cx="${n(c[0] + w[0] * b.r * E)}" cy="${n(c[1] - w[1] * b.r * E)}" r="${n(w[2] * b.r * E)}" fill="${w[3] ? OBJ[w[3]] : b.color ? col(b.color) : OBJ[b.mat]}"/>`).join('')}</g>`); }
    cosas.sort((a, b) => a[0] - b[0]);
    const rot = lista(d.rotulos).filter(r => !r.oculto).map(r => { const p = xy(r.en); return `<text x="${n(Math.max(30, Math.min(W - 34, p[0])))}" y="${n(Math.max(14, p[1]))}" fill="${col(r.color)}" font-size="12" font-weight="700" text-anchor="middle">${esc(r.texto)}</text>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${cosas.map(c => c[1]).join('')}${rot.join('')}</svg>`;
  }

  // Rótulos: cajas { x, y, w, h } en píxeles; los de más abajo se quedan y los que se pisarían suben.
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 2 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 1);
        if (j === undefined) break;
        y[i] = y[j] - (cajas[j].h + c.h) / 2 - 2;
      }
      puestos.push(i);
    });
    return y;
  }
  const forma = d => JSON.stringify([d.caso, d.n]);
  const grupos = d => { const g = new Map(); for (const c of lista(d.cosas)) { const k = `${c.f}|${c.mat}`; if (!g.has(k)) g.set(k, []); g.get(k).push(c); } return g; };
  // Mallas y triángulos que arma la escena viva (presupuesto de docs/3d.md: 60 y 20 000).
  const TRI = { caja: 12, cil: 64, cono: 16, techo: 8, bola: 160 };
  const mallas = d => 2 + grupos(d).size + lista(d.bolas).reduce((s, b) => s + partes(b).length, 0) + lista(d.rayos).length + lista(d.aguas).length;
  const triangulos = d => 12 + (d.terreno ? 2 * d.terreno.nx * d.terreno.nz : 0) + lista(d.cosas).reduce((s, c) => s + TRI[c.f], 0) + lista(d.bolas).reduce((s, b) => s + partes(b).length * b.en.length * 80, 0)
    + lista(d.rayos).reduce((s, r) => s + r.lista.length * 24, 0) + lista(d.aguas).length * 12;

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: d => d.distancia || 9,
    construir(T, grupo, d, e, h) {
      const k = K(d), V = p => new T.Vector3(...aEsc(d, p)), o = new T.Object3D();
      // En oscuro, el cloro y el carbono se aclaran: su gris de siempre se perdería en el fondo.
      const osc = h.oscuro(), neutro = m => (osc && (m === 'cloro' || m === 'carbono') ? '#8b93a1' : OBJ[m]);
      const color = b => (b.color ? h.varCss(`--${b.color}`, VAR[b.color]) : neutro(b.mat));
      const inst = (geo, m, cuantas) => { const x = new T.InstancedMesh(geo, m, Math.max(1, cuantas)); x.frustumCulled = false; grupo.add(x); return x; };
      // Terreno: relieve de caras planas, teñido por altura, sobre un bloque de tierra.
      const R = d.terreno, pos = [], cs = [];
      const P = (i, j) => [-R.ancho / 2 + R.ancho * i / R.nx, R.y[j * (R.nx + 1) + i], -R.fondo / 2 + R.fondo * j / R.nz];
      const tono = y => { const a = new T.Color(OBJ.pasto), u = Math.min(1, Math.max(0, (y - 0.05) / 0.45)); a.lerp(new T.Color(OBJ.cerro), u); if (y > 0.75) a.lerp(new T.Color(OBJ.cumbre), Math.min(1, (y - 0.75) / 0.35)); return a; };
      for (let j = 0; j < R.nz; j++) for (let i = 0; i < R.nx; i++) for (const tri of [[[i, j], [i, j + 1], [i + 1, j]], [[i + 1, j], [i, j + 1], [i + 1, j + 1]]]) {
        const q = tri.map(([a, b]) => P(a, b)), c = tono((q[0][1] + q[1][1] + q[2][1]) / 3);
        q.forEach(p => { pos.push(...aEsc(d, p)); cs.push(c.r, c.g, c.b); });
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); geo.computeVertexNormals();
      grupo.add(new T.Mesh(geo, h.material('#ffffff', { vertexColors: true })));
      const base = new T.Mesh(new T.BoxGeometry(R.ancho * k, 0.2 * k, R.fondo * k), h.material(OBJ.tierra)); base.position.copy(V([0, -0.104, 0])); grupo.add(base);
      // Escenario fijo: una malla instanciada por forma y material.
      const GEO = { caja: () => new T.BoxGeometry(1, 1, 1), cil: () => new T.CylinderGeometry(0.5, 0.5, 1, 16), cono: () => new T.ConeGeometry(0.5, 1, 8), techo: () => new T.ConeGeometry(0.707, 1, 4), bola: () => new T.SphereGeometry(1, 10, 8) };
      for (const g of grupos(d).values()) {
        const m = inst(GEO[g[0].f](), h.material(OBJ[g[0].mat]), g.length);
        g.forEach((c, i) => { o.position.copy(V(c.en)); o.rotation.set(0, c.f === 'techo' ? Math.PI / 4 : 0, 0); o.scale.set(c.tam[0] * k * (c.f === 'techo' ? 0.8 : 1), c.tam[1] * k, c.tam[2] * k * (c.f === 'techo' ? 0.8 : 1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      }
      for (const a of lista(d.aguas)) { const m = new T.Mesh(new T.BoxGeometry(...a.tam.map(x => x * k)), h.material(OBJ.agua, { transparent: true, opacity: 0.32, depthWrite: false })); m.position.copy(V(a.en)); m.renderOrder = 5; grupo.add(m); }
      const bolas = lista(d.bolas).map(b => partes(b).map(w => inst(new T.SphereGeometry(b.r * w[2] * k, 8, 6), h.material(w[3] ? neutro(w[3]) : color(b)), b.en.length)));
      const rayos = lista(d.rayos).map(r => inst(new T.CylinderGeometry(r.r * k, r.r * k, 1, 6), h.material(color(r)), r.lista.length));
      const rotulos = lista(d.rotulos).map(r => ({ el: h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}), pos: V(r.en), oculto: !!r.oculto }));
      grupo.userData.vivos = { bolas, rayos, rotulos };
      // Antes de cada cuadro, con la vista del momento, se separan los rótulos que se pisarían.
      base.onBeforeRender = (r, es, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const ver = rotulos.filter(q => !q.oculto), nd = [];
        const cajas = ver.map((q, i) => {
          if (!q.w) { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }
          const v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(q.w / 2 + 2, Math.min(W - q.w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(q.h / 2 + 2, Math.min(H - q.h / 2 - 2, (1 - v.y) / 2 * H)), w: q.w, h: q.h };
        });
        separar(cajas).forEach((y, i) => { const q = ver[i]; if (Math.abs(y - cajas[i].y) < 0.5) { h.moverEtiqueta(q.el, q.pos); return; } nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(q.el, grupo.worldToLocal(nd[i].unproject(camara))); });
      };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [], aria: alt(d) };
    },
    tocar: () => '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = K(d), o = new T.Object3D(), arriba = new T.Vector3(0, 1, 0), w = new T.Vector3(), V = p => new T.Vector3(...aEsc(d, p));
      lista(d.bolas).forEach((b, j) => partes(b).forEach((pa, m) => {
        const malla = q.bolas[j][m];
        b.en.forEach((p, i) => {
          if (p) { const a = b.forma && b.forma !== 'gota' ? i * 1.3 : 0; w.set(pa[0] * Math.cos(a), pa[1], pa[0] * Math.sin(a)).multiplyScalar(b.r * k); o.position.copy(V(p)).add(w); o.scale.set(1, b.forma === 'gota' ? 1.7 : 1, 1); } else { o.position.set(0, 0, 0); o.scale.set(0, 0, 0); }
          o.quaternion.set(0, 0, 0, 1); o.updateMatrix(); malla.setMatrixAt(i, o.matrix);
        });
        malla.instanceMatrix.needsUpdate = true;
      }));
      lista(d.rayos).forEach((r, j) => {
        r.lista.forEach((s, i) => {
          if (s) { const a = V(s[0]), v = V(s[1]).sub(a), L = v.length(); o.position.copy(a).addScaledVector(v, 0.5); o.quaternion.setFromUnitVectors(arriba, L > 1e-6 ? v.normalize() : arriba); o.scale.set(1, L, 1); } else { o.position.set(0, 0, 0); o.scale.set(0, 0, 0); }
          o.updateMatrix(); q.rayos[j].setMatrixAt(i, o.matrix);
        });
        q.rayos[j].instanceMatrix.needsUpdate = true;
      });
      lista(d.rotulos).forEach((r, i) => { const x = q.rotulos[i]; if (!x) return; x.pos.copy(V(r.sigue ? [r.en[0], r.en[1] + 0.3, r.en[2]] : r.en)); x.oculto = !!r.oculto; x.el.style.visibility = r.oculto ? 'hidden' : ''; });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'quim-ambiente-3d', dibujar, alt, montar, girar, forma, mallas, triangulos, separar, OBJ, VAR };
});
