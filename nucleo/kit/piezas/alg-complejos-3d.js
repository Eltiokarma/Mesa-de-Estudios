/*
 * Pieza «alg-complejos-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): el plano complejo como cuatro lugares (una
 * escalera de caracol, un cerro en un lago, un patio y un puente). No calcula (regla 1): cada posición llega de
 * nucleo/complejos3d.js. Aquí solo se arma y se mueve. Los objetos son de prueba, armados con código.
 *
 * datos = { escena, caso, forma, vista, distancia, centro, escala, alt,
 *   objetos: [{ tipo: 'caja' | 'cilindro' | 'cono' | 'esfera', en, tam, rot?, mat | color, op?, movil?, sobre? }],
 *   curvas: [{ pts, mat, r, sobre? }], flechas: [{ id, de, a, color, rotulo, oculta? }], rotulos: [{ en, texto, color? }] }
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-f': '#6b3dbd' };
  const OBJ = {
    losa: '#ddd6cc', losaOsc: '#8f877e', junta: '#b9b0a4', acero: '#9aa4ae', peldano: '#d9c3a3', peldanoPiso: '#f0e6d4', agua: '#7db4de', pasto: '#a9c08a',
    cerro: '#9b948c', nieve: '#f6f8fa', tronco: '#8a7663', hoja: '#8fae7c', ropa: '#6d7f95', piel: '#d8b08c', torre: '#c3beb7', arco: '#d4b58a',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -20, inclinacion: 24 };
  const K = d => d.escala || 0.5;
  const aEsc = (d, p) => { const k = K(d), c = d.centro || [0, 0, 0]; return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'El plano complejo en 3D: se gira con el dedo.';
  const forma = d => d.forma || d.caso || '';
  const mallas = d => lista(d.objetos).length + lista(d.curvas).length + 2 * lista(d.flechas).length;

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const col = c => (VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 48, q = [];
    const p2 = p => { const r = girar(aEsc(d, p), v.giro, v.inclinacion); return [n(W / 2 + r[0] * E), n(H / 2 - r[1] * E), r[2]]; };
    for (const o of lista(d.objetos)) {
      const c = p2(o.en), s = K(d) * E, tinta = o.color ? col(o.color) : OBJ[o.mat] || OBJ.losa, grande = o.tam[0] > 7;
      const w = o.tam[0] * s, al = grande ? o.tam[2] * s * Math.sin(rad(v.inclinacion)) : Math.max(o.tam[1], 0.1) * s;
      const op = o.op ? ` fill-opacity="${o.op}"` : '';
      let fig;
      if (grande) fig = `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${n(w / 2)}" ry="${n(al / 2)}" fill="${tinta}"${op}/>`;
      else if (o.tipo === 'cono') { const sg = o.rot && o.rot[0] ? -1 : 1; fig = `<polygon points="${n(c[0] - w / 2)},${n(c[1] + sg * al / 2)} ${n(c[0] + w / 2)},${n(c[1] + sg * al / 2)} ${c[0]},${n(c[1] - sg * al / 2)}" fill="${tinta}"${op}/>`; }
      else if (o.tipo === 'esfera') fig = `<circle cx="${c[0]}" cy="${c[1]}" r="${n(w / 2)}" fill="${tinta}"/>`;
      else { const an = o.rot ? Math.max(w * Math.abs(Math.cos(o.rot[1] + rad(v.giro))), 6) : w; fig = `<rect x="${n(c[0] - an / 2)}" y="${n(c[1] - al / 2)}" width="${n(an)}" height="${n(al)}" fill="${tinta}"${op}/>`; }
      q.push({ z: grande ? -99 : c[2], fig });
    }
    q.sort((a, b) => a.z - b.z);
    const partes = ['<g data-prueba="1">', ...q.map(x => x.fig), '</g>'];
    for (const c of lista(d.curvas)) partes.push(`<polyline points="${c.pts.map(p => p2(p).slice(0, 2).join(',')).join(' ')}" fill="none" stroke="${c.mat === 'eje' ? 'currentColor' : OBJ[c.mat]}" stroke-width="${c.r > 0.05 ? 3 : 1}"/>`);
    const texto = (p, t, c) => partes.push(`<text x="${n(Math.min(250, p[0] + 5))}" y="${n(p[1] - 5)}" fill="${col(c)}" font-size="12" font-weight="700">${esc(t)}</text>`);
    for (const f of lista(d.flechas)) {
      if (f.oculta) continue;
      const a = p2(f.de), b = p2(f.a);
      partes.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col(f.color)}" stroke-width="3"/><circle cx="${b[0]}" cy="${b[1]}" r="4" fill="${col(f.color)}"/>`);
      texto(b, f.rotulo, f.color);
    }
    for (const r of lista(d.rotulos)) texto(p2(r.en), r.texto, r.color);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Rótulos que se pisan: de abajo hacia arriba, cada uno sube hasta quedar libre. Cajas en píxeles, centro (x, y).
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

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: d => d.distancia || 9,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), k = K(d), V = p => new T.Vector3(...aEsc(d, p));
      const color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const tono = m => (m === 'eje' ? tinta : m === 'losa' && h.oscuro() ? OBJ.losaOsc : OBJ[m] || OBJ.losa);
      const sobre = m => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; return m; };
      const geo = {
        caja: () => new T.BoxGeometry(1, 1, 1), cilindro: () => new T.CylinderGeometry(0.5, 0.5, 1, h.SEG),
        cono: () => new T.CylinderGeometry(0, 0.5, 1, h.SEG), esfera: () => new T.SphereGeometry(0.5, h.SEG, 12),
      };
      const tocables = [];
      const objs = lista(d.objetos).map(o => {
        const m = new T.Mesh(geo[o.tipo](), h.material(o.color ? color(o.color) : tono(o.mat), o.op && o.op < 1 ? { transparent: true, opacity: o.op, depthWrite: false } : undefined));
        m.scale.set(o.tam[0] * k, o.tam[1] * k, o.tam[2] * k); m.position.copy(V(o.en));
        if (o.rot) m.rotation.set(...o.rot);
        if (o.sobre) sobre(m);
        m.userData.texto = d.alt; grupo.add(m); tocables.push(m);
        return m;
      });
      for (const c of lista(d.curvas)) {
        const p = c.pts.map(V), cur = p.length === 2 ? new T.LineCurve3(p[0], p[1]) : new T.CatmullRomCurve3(p);
        const m = new T.Mesh(new T.TubeGeometry(cur, p.length === 2 ? 1 : 48, c.r * k, 8, false), h.material(tono(c.mat)));
        if (c.sobre) sobre(m);
        grupo.add(m);
      }
      const rotulos = [];
      const rotular = (p, t, c) => { const q = { el: h.etiqueta(p, t, VAR[c] ? { color: c } : {}), pos: p.clone(), t, ver: true }; rotulos.push(q); return q; };
      const flechas = lista(d.flechas).map(f => {
        const g = new T.Group(), c = color(f.color);
        const asta = sobre(new T.Mesh(new T.CylinderGeometry(0.038, 0.038, 1, 10), h.material(c))), cono = sobre(new T.Mesh(new T.CylinderGeometry(0, 0.11, 1, 14), h.material(c)));
        g.add(asta); g.add(cono); grupo.add(g);
        return { g, asta, cono, rot: rotular(V(f.a), f.rotulo, f.color) };
      });
      for (const r of lista(d.rotulos)) rotular(V(r.en), r.texto, r.color);
      // Antes de cada cuadro, con la vista del momento, se separan los rótulos que se pisarían.
      if (objs[0]) objs[0].onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const vis = rotulos.filter(q => q.ver), nd = [];
        const cs = vis.map((q, i) => {
          if (q.medido !== q.t) { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; q.medido = q.t; }
          const v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(q.w / 2 + 2, Math.min(W - q.w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(q.h / 2 + 2, Math.min(H - q.h / 2 - 2, (1 - v.y) / 2 * H)), w: q.w, h: q.h };
        });
        separar(cs).forEach((y, i) => {
          const q = vis[i]; if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(q.el, q.pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(q.el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = { objs, flechas };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = p => new T.Vector3(...aEsc(d, p)), arriba = new T.Vector3(0, 1, 0);
      lista(d.objetos).forEach((o, i) => { if (o.movil && q.objs[i]) q.objs[i].position.copy(V(o.en)); });
      lista(d.flechas).forEach((f, i) => {
        const w = q.flechas[i]; if (!w) return;
        const de = V(f.de), a = V(f.a), v = a.clone().sub(de), L = v.length(), ver = !f.oculta && L > 1e-6;
        w.g.visible = ver; w.rot.ver = ver; w.rot.el.style.visibility = ver ? '' : 'hidden';
        if (!ver) return;
        const u = v.normalize(), pt = Math.min(0.26, L * 0.45);
        w.asta.position.copy(de).addScaledVector(u, (L - pt) / 2); w.asta.quaternion.setFromUnitVectors(arriba, u); w.asta.scale.set(1, L - pt, 1);
        w.cono.position.copy(de).addScaledVector(u, L - pt / 2); w.cono.quaternion.setFromUnitVectors(arriba, u); w.cono.scale.set(1, pt, 1);
        w.rot.pos.copy(a).addScaledVector(u, 0.3); w.rot.t = f.rotulo; h.moverEtiqueta(w.rot.el, w.rot.pos, f.rotulo);
      });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'alg-complejos-3d', dibujar, alt, montar, girar, forma, mallas, separar, OBJ, VAR };
});
