/*
 * Pieza «geo-metricas-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco lugares donde vive una relación métrica.
 * Tres pozas de agua alrededor de un jardín, un techo de dos aguas, un cuarto con su diagonal, un faro en un mundo en
 * miniatura y dos varillas dentro de una bola de vidrio. No calcula nada (regla 1): qué cuerpos hay, dónde están y qué
 * dicen los rótulos lo da nucleo/metricas3d.js (el formato de `datos` está en su encabezado); aquí se arma y se mueve.
 *
 * Las líneas de medida se ven a través de los objetos (son el dibujo de la relación, no parte del objeto). Los objetos son
 * de prueba, armados con código. Una pared con `tapa` se esconde cuando la cámara queda detrás de ella.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c' };
  // Colores de los objetos, apagados o claros: ninguno se confunde con un color de variable (lo comprueba la prueba).
  const OBJ = {
    losa: '#d9e2e8', muro: '#cfc8bf', agua: '#5fa8dc', pasto: '#a9c08a', tierra: '#b7a58c', tronco: '#a4937f', hoja: '#8fb573', pared: '#ece3d3', puerta: '#8d9db0',
    teja: '#dba793', madera: '#d0ab7c', plomo: '#3a3340', parquet: '#dcc6a6', manta: '#a9b8d8', almohada: '#fbf7ef', cielo: '#bfe0f5', cuadro: '#e3cf8f', arista: '#a79d92',
    cal: '#fbf8f2', franja: '#e39a92', luz: '#ffe27a', mar: '#7dbbe6', espuma: '#ffffff', vidrio: '#a9d5ee', acero: '#9aa4ae',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const K = d => d.escala || 0.4;
  const aEsc = (d, p) => { const k = K(d), c = d.centro || [0, 0, 0]; return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]; };
  const vistaDe = d => d.vista || { giro: -20, inclinacion: 16 };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un lugar con sus medidas en 3D: se gira con el dedo.';

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const colSvg = c => (VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  function envolvente(P) {
    P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), media = l => { const r = []; for (const p of l) { while (r.length > 1 && cruz(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } return r.slice(0, -1); };
    return media(P).concat(media(P.slice().reverse()));
  }
  function esquinas(c) {
    const g = rad(c.giro), z = rad(c.giroZ), out = [];
    for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const e of [-0.5, 0.5]) {
      const X = a * c.tam[0], Y = b * c.tam[1], Z = e * c.tam[2], x = X * Math.cos(z || 0) - Y * Math.sin(z || 0), y = X * Math.sin(z || 0) + Y * Math.cos(z || 0);
      out.push([c.en[0] + x * Math.cos(g || 0) + Z * Math.sin(g || 0), c.en[1] + y, c.en[2] - x * Math.sin(g || 0) + Z * Math.cos(g || 0)]);
    }
    return out;
  }
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 280, E = 58, q = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const s = q(p); return [W / 2 + s[0] * E, H / 2 - s[1] * E]; };
    const cosas = [], pol = (pts, mat, op, z) => cosas.push({ z, s: `<polygon points="${envolvente(pts.map(p2)).map(p => p.map(n).join(',')).join(' ')}" fill="${OBJ[mat]}" fill-opacity="${op || 1}" stroke="currentColor" stroke-opacity="0.35"/>` });
    const seVe = c => !c.tapa || girar(c.tapa, v.giro, v.inclinacion)[2] < 0;
    for (const c of lista(d.cajas)) if (seVe(c)) pol(esquinas(c), c.mat, c.op, q(c.en)[2] - (c.tapa ? 9 : 0));
    for (const c of lista(d.cilindros)) {
      const u = c.arriba || [0, 1, 0], l = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], e0 = x(u, l), L = Math.hypot(...e0), e1 = e0.map(w => w / L), e2 = x(u, e1), pts = [];
      for (const [s, r] of [[-0.5, c.r], [0.5, c.r2]]) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; pts.push(c.en.map((w, j) => w + u[j] * s * c.alto + r * (Math.cos(a) * e1[j] + Math.sin(a) * e2[j]))); }
      pol(pts, c.mat, c.op, q(c.en)[2] - (c.mat === 'pasto' ? 99 : 0));
    }
    if (d.prisma) pol(d.prisma.puntos.flatMap(([x, z]) => [[x, d.prisma.y, z], [x, d.prisma.y + d.prisma.alto, z]]), d.prisma.mat, 1, -5);
    for (const b of lista(d.bolas)) { const c = p2(b.en); cosas.push({ z: q(b.en)[2], s: `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(b.r * K(d) * E)}" fill="${OBJ[b.mat]}" fill-opacity="${b.op || 1}" stroke="currentColor" stroke-opacity="0.35"/>` }); }
    const linea = l => { const a = p2(l.de), b = p2(l.a); return `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${l.mat ? OBJ[l.mat] : colSvg(l.color)}" stroke-width="${n(2.4 * l.grosor)}" stroke-linecap="round"/>`; };
    const partes = cosas.sort((a, b) => a.z - b.z).map(c => c.s).concat(lista(d.lineas).filter(l => l.mat).map(linea), lista(d.lineas).filter(l => !l.mat).map(linea));
    const cajas = lista(d.rotulos).map(r => { const p = p2(r.en), w = r.texto.length * 6.6 + 8; return { x: Math.max(w / 2, Math.min(W - w / 2, p[0])), y: Math.max(12, Math.min(H - 12, p[1])), w, h: 17 }; });
    separar(cajas).forEach((y, i) => { const r = d.rotulos[i], c = cajas[i]; partes.push(`<rect x="${n(c.x - c.w / 2)}" y="${n(y - 8.5)}" width="${n(c.w)}" height="17" rx="4" fill="var(--card, #fff)"/><text x="${n(c.x)}" y="${n(y + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="${colSvg(r.color)}">${esc(r.texto)}</text>`); });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit" data-prueba="1">${partes.join('')}</svg>`;
  }

  // Los rótulos que se pisan se apilan: el de más abajo se queda y los demás suben (como en quim-mol-3d).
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
  // Mientras no cambien el lugar ni los tramos, el tiempo solo mueve.
  const forma = d => JSON.stringify([d.caso, d.m, d.n]);
  const mallas = d => ['cajas', 'cilindros', 'bolas', 'aros', 'lineas'].reduce((s, q) => s + lista(d[q]).length, 0) + (d.prisma ? 1 : 0);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: vistaDe,
    clave: d => d.caso,
    distancia: d => d.distancia || 8.6,
    construir(T, grupo, d, e, h) {
      const k = K(d), osc = h.oscuro(), tinta = h.varCss('--ink', '#2d2340'), V = p => new T.Vector3(...aEsc(d, p));
      const color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : c === 'c-gris' ? (osc ? '#b9b2c4' : '#6b6472') : tinta);
      const mat = o => h.material(OBJ[o.mat], o.op ? { transparent: true, opacity: o.op, depthWrite: false } : undefined);
      const pon = (geo, m) => { const x = new T.Mesh(geo, m); grupo.add(x); return x; };
      const q = { cajas: [], cilindros: [], bolas: [], lineas: [], tapas: [], rotulos: [] };
      for (const c of lista(d.cajas)) { const m = pon(new T.BoxGeometry(1, 1, 1), mat(c)); q.cajas.push(m); if (c.tapa) q.tapas.push({ m, en: V(c.en), nor: new T.Vector3(...c.tapa) }); }
      for (const c of lista(d.cilindros)) q.cilindros.push(pon(new T.CylinderGeometry(c.r2 * k, c.r * k, c.alto * k, h.SEG), mat(c)));
      for (const b of lista(d.bolas)) { const m = pon(new T.SphereGeometry(b.r * k, b.r * k > 0.6 ? 40 : 16, b.r * k > 0.6 ? 28 : 12), mat(b)); if (b.op) m.renderOrder = 5; q.bolas.push(m); }
      for (const a of lista(d.aros)) { const m = pon(new T.TorusGeometry(a.r * k, a.grosor * k, 6, 64), mat(a)); m.rotation.x = Math.PI / 2; m.position.copy(V(a.en)); }
      if (d.prisma) {
        const s = new T.Shape(), P = d.prisma; P.puntos.forEach(([x, z], i) => { const w = aEsc(d, [x, 0, z]); if (i) s.lineTo(w[0], -w[2]); else s.moveTo(w[0], -w[2]); });
        const g = new T.ExtrudeGeometry(s, { depth: P.alto * k, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, aEsc(d, [0, P.y, 0])[1], 0); pon(g, mat(P));
      }
      for (const l of lista(d.lineas)) {
        const r = 0.024 * l.grosor, m = pon(new T.CylinderGeometry(r, r, 1, 10), h.material(l.mat ? OBJ[l.mat] : color(l.color)));
        if (l.sobre) { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; }
        q.lineas.push(m);
      }
      for (const r of lista(d.rotulos)) { const pos = V(r.en); q.rotulos.push({ el: h.etiqueta(pos, r.texto, VAR[r.color] ? { color: r.color } : {}), pos, texto: r.texto }); }
      // Antes de cada cuadro: esconder la pared que tapa y separar los rótulos que se pisarían con la vista del momento.
      const ancla = pon(new T.SphereGeometry(0.001, 4, 3), h.material(OBJ.acero)); ancla.frustumCulled = false; ancla.renderOrder = -1;
      ancla.onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight, nd = []; if (!W || !H) return;
        const cam = grupo.worldToLocal(camara.position.clone());
        // Escondida, además es transparente: así vivo3d no atenúa los rótulos que quedan detrás de ella.
        for (const w of q.tapas) { const ve = cam.clone().sub(w.en).dot(w.nor) < 0, mt = w.m.material; mt.visible = ve; mt.transparent = !ve; mt.opacity = ve ? 1 : 0; }
        const cs = q.rotulos.map((w, i) => {
          if (!w.w || w.medido !== w.texto.length) { w.w = w.el.offsetWidth; w.h = w.el.offsetHeight; w.medido = w.texto.length; }
          const v = nd[i] = grupo.localToWorld(w.pos.clone()).project(camara);
          return { x: Math.max(w.w / 2 + 2, Math.min(W - w.w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(w.h / 2 + 2, Math.min(H - w.h / 2 - 2, (1 - v.y) / 2 * H)), w: w.w, h: w.h };
        });
        separar(cs).forEach((y, i) => {
          const w = q.rotulos[i]; if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(w.el, w.pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(w.el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = q;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = K(d), V = p => new T.Vector3(...aEsc(d, p)), Y = new T.Vector3(0, 1, 0);
      lista(d.cajas).forEach((c, i) => { const m = q.cajas[i]; m.position.copy(V(c.en)); m.scale.set(c.tam[0] * k, c.tam[1] * k, c.tam[2] * k); m.rotation.set(0, rad(c.giro || 0), rad(c.giroZ || 0)); if (c.agua !== undefined) m.visible = c.agua > 0.004; });
      lista(d.cilindros).forEach((c, i) => { const m = q.cilindros[i]; m.position.copy(V(c.en)); if (c.arriba) m.quaternion.setFromUnitVectors(Y, new T.Vector3(...c.arriba).normalize()); });
      lista(d.bolas).forEach((b, i) => q.bolas[i].position.copy(V(b.en)));
      lista(d.lineas).forEach((l, i) => {
        const m = q.lineas[i], a = V(l.de), v = V(l.a).sub(a), L = v.length(); m.visible = L > 1e-3; if (!m.visible) return;
        m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(Y, v.normalize()); m.scale.set(1, L, 1);
      });
      lista(d.rotulos).forEach((r, i) => { const w = q.rotulos[i]; w.pos = V(r.en); w.texto = r.texto; h.moverEtiqueta(w.el, w.pos, r.texto); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'geo-metricas-3d', dibujar, alt, montar, girar, forma, mallas, separar, OBJ, VAR };
});
