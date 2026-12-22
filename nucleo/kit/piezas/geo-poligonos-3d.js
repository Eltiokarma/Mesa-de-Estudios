/*
 * Pieza «geo-poligonos-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cuatro objetos hechos con un polígono regular:
 * un lápiz que rueda sobre un cuaderno, una tuerca con su llave, una glorieta en un parque y losetas alrededor de un punto,
 * que al doblarse hacen nacer un poliedro. No calcula geometría (regla 1): todo llega de nucleo/poligonos3d.js.
 *
 * datos = {
 *   caso, escena, vista: { giro, inclinacion }, distancia, centro: [x, y, z], escala, alt
 *   solidos: [{ id, mat, anillos: [[[x, y, z]…]…], arista, fondo }]  anillos con la misma cantidad de puntos, unidos y tapados
 *   vars: [{ id, color, rotulo, de, a, etq }]   radio (c-o), apotema (c-i), lado (tinta); se ven a través de los objetos
 *   rejilla: { y, x: [min, max], z: [min, max] } | null (de 1 en 1)   camino: [p…] | null   rayos: [[p, q]…] | null
 *   fantasma: [[p, q]…] | null (las aristas del poliedro completo; vacío mientras no cierra)
 * }
 * Al animar solo se reescriben los puntos: las mallas son siempre las mismas en un caso. Objetos de prueba (data-prueba).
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e' };
  const OBJ = {
    mesa: '#d8bf9c', papel: '#f7f5ef', goma: '#e9b9c0', funda: '#6f86b8', vaso: '#8f9bb3', regla: '#ead98f', pintura: '#f0c94a', madera: '#ecd2a8', mina: '#44484f',
    acero: '#b4bcc4', caja: '#b8545a', cajaOsc: '#6d3038', perno: '#8b949d', tuerca: '#d3d8dd', llave: '#7d8894', agarre: '#4a5f94',
    pasto: '#a9c98a', piedra: '#cfc9bf', losa: '#efe8da', columna: '#f5f1e8', teja: '#c07a62', tronco: '#8a6a52', copa: '#7fae6a', ropa: '#5b78b5', piel: '#d9a582',
    cemento: '#c9c5bf', losetaA: '#9cc3dd', losetaB: '#e6edf2', balde: '#5f6f86',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -20, inclinacion: 25 };
  const aEsc = (d, p) => { const k = d.escala || 1, c = d.centro || [0, 0, 0]; return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un objeto con forma de polígono regular, en 3D: se gira con el dedo.';
  // Caras de un sólido: la tapa de abajo, los costados y la tapa de arriba.
  function caras(s) {
    const A = s.anillos, m = A[0].length, out = [A[0], A[A.length - 1]];
    for (let r = 0; r + 1 < A.length; r++) for (let i = 0; i < m; i++) out.push([A[r][i], A[r][(i + 1) % m], A[r + 1][(i + 1) % m], A[r + 1][i]]);
    return out;
  }
  const nTri = s => { const m = s.anillos[0].length; return 2 * (m - 2) + 2 * m * (s.anillos.length - 1); };
  const triangulos = d => lista(d.solidos).reduce((t, s) => t + nTri(s), 0) + lista(d.vars).length * 40;
  const mallas = d => lista(d.solidos).length + lista(d.solidos).filter(s => s.arista).length + lista(d.vars).length + [d.rejilla, d.camino, d.rayos, d.fantasma].filter(Boolean).length;
  const cuadricula = r => { const q = []; for (let x = Math.ceil(r.x[0]); x <= r.x[1]; x++) q.push([[x, r.y, r.z[0]], [x, r.y, r.z[1]]]); for (let z = Math.ceil(r.z[0]); z <= r.z[1]; z++) q.push([[r.x[0], r.y, z], [r.x[1], r.y, z]]); return q; };
  const tramos = p => lista(p).slice(1).map((q, i) => [p[i], q]).filter((_, i) => i % 2 === 0);
  const contornos = s => [s.anillos[0], s.anillos[s.anillos.length - 1]].flatMap(a => a.map((p, i) => [p, a[(i + 1) % a.length]])).concat(s.anillos[0].map((p, i) => [p, s.anillos[s.anillos.length - 1][i]]));

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const tono = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 50, p3 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const cs = lista(d.solidos).flatMap(s => caras(s).map(c => { const P = c.map(p3); return { P, mat: s.mat, z: P.reduce((t, p) => t + p[2], 0) / P.length - (/^(mesa|suelo|banco|pasto|hoja)$/.test(s.id) ? 100 : 0) }; }));
    return { W, H, caras: cs.sort((a, b) => a.z - b.z), vars: lista(d.vars).map(x => ({ ...x, de: p3(x.de), a: p3(x.a), etq: p3(x.etq) })), fantasma: lista(d.fantasma).map(e => e.map(p3)) };
  }
  function dibujar(d) {
    const pl = plano(d), out = pl.caras.map(c => `<polygon data-prueba="1" points="${c.P.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="${OBJ[c.mat] || OBJ.papel}" stroke="#4a4658" stroke-opacity="0.35" stroke-width="0.7"/>`);
    const linea = (p, q, c, g) => `<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(q[0])}" y2="${n(q[1])}" stroke="${c}" stroke-width="${g}" stroke-linecap="round"/>`;
    for (const [p, q] of pl.fantasma) out.push(linea(p, q, 'currentColor', 1.2));
    const cajas = pl.vars.filter(x => x.rotulo).map(x => ({ x: x.etq[0], y: x.etq[1], w: x.rotulo.length * 7 + 6, h: 16 })), ys = separar(cajas); let i = 0;
    for (const x of pl.vars) out.push(linea(x.de, x.a, tono(x.color), 3));
    for (const x of pl.vars) if (x.rotulo) out.push(`<text x="${n(x.etq[0])}" y="${n(ys[i++] + 4)}" text-anchor="middle" fill="${tono(x.color)}" font-size="12" font-weight="700" paint-order="stroke" stroke="var(--card, #fff)" stroke-width="3">${esc(x.rotulo)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }
  // Separa los rótulos que se pisan (en píxeles): el de más abajo se queda y los demás suben. Molde: quim-mol-3d.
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
  const forma = d => JSON.stringify([d.escena || '', d.caso, lista(d.solidos).map(s => [s.id, s.anillos.length, s.anillos[0].length]), lista(d.vars).map(x => [x.id, x.rotulo]), !!d.fantasma]);
  const DICE = { cuerpo: 'El lápiz: al rodar, su centro sube y baja.', tuerca: 'La tuerca: sus caras quedan a una apotema del centro.', pasto: 'El parque.', ropa: 'La persona camina por el borde de la glorieta.', piso: 'El piso se parte en triángulos iguales desde el centro.' };

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: vistaDe,
    clave: d => d.caso,
    distancia: d => d.distancia || 8.4,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), osc = h.oscuro(), color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const geoDe = m => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(m), 3)); return g; };
      const solidos = lista(d.solidos).map(s => {
        const m = new T.Mesh(geoDe(nTri(s) * 9), h.material(OBJ[s.mat] || OBJ.papel, { side: T.DoubleSide }));
        m.frustumCulled = false; m.userData.dice = true; m.userData.texto = DICE[s.id] || ''; grupo.add(m); return m;
      });
      const segmentos = (cuantos, c, op) => { const l = new T.LineSegments(geoDe(cuantos * 6), new T.LineBasicMaterial({ color: new T.Color(c), transparent: true, opacity: op })); l.frustumCulled = false; grupo.add(l); return l; };
      const filos = lista(d.solidos).map(s => (s.arista ? segmentos(contornos(s).length, '#4a4658', 0.55) : null));
      const poner = (l, segs) => { const q = l.geometry.attributes.position; segs.forEach(([a, b], i) => { q.setXYZ(2 * i, ...aEsc(d, a)); q.setXYZ(2 * i + 1, ...aEsc(d, b)); }); q.needsUpdate = true; };
      if (d.rejilla) { const q = cuadricula(d.rejilla); poner(segmentos(q.length, '#7fa3c7', 0.6), q); }
      if (d.camino) { const q = tramos(d.camino); poner(segmentos(q.length, tinta, 0.9), q); }
      if (d.rayos) poner(segmentos(d.rayos.length, '#4a4658', 0.6), d.rayos);
      const fantasma = d.fantasma ? segmentos(40, osc ? '#f1ecff' : '#2d2340', 0.9) : null;
      const vars = lista(d.vars).map(x => {
        const r = x.id === 'd' ? 0.018 : 0.045, m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 10), h.material(color(x.color)));
        m.material.depthTest = false; m.material.transparent = true; m.renderOrder = x.id === 'd' ? 9 : 10; m.frustumCulled = false; grupo.add(m);
        const pos = new T.Vector3(...aEsc(d, x.etq));
        return { m, pos, el: x.rotulo ? h.etiqueta(pos, x.rotulo, x.color ? { color: x.color } : {}) : null };
      });
      // Antes de cada cuadro, con la vista del momento, se separan los rótulos que se pisarían.
      const rot = vars.filter(x => x.el);
      solidos[0].onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight, nd = []; if (!W || !H) return;
        const cam = grupo.worldToLocal(camara.position.clone());
        lista(d.solidos).forEach((s, i) => { if (s.fondo) { const c = aEsc(d, s.anillos[0][0]); solidos[i].visible = (cam.x * c[0] + cam.z * c[2]) < 0.45 * Math.hypot(cam.x, cam.z) * Math.hypot(c[0], c[2]); } });
        const cs = rot.map((q, i) => {
          if (!q.w) { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }
          const v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(q.w / 2 + 2, Math.min(W - q.w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(q.h / 2 + 2, Math.min(H - q.h / 2 - 2, (1 - v.y) / 2 * H)), w: q.w, h: q.h };
        });
        separar(cs).forEach((y, i) => {
          const q = rot[i]; if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(q.el, q.pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(q.el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = { solidos, filos, poner: (l, s, dd) => { d = dd; poner(l, s); }, fantasma, vars, cerro: null };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: solidos.filter(m => m.userData.texto), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      lista(d.solidos).forEach((s, i) => {
        const at = q.solidos[i].geometry.attributes.position; let j = 0;
        for (const c of caras(s)) { const P = c.map(p => aEsc(d, p)); for (let k = 1; k + 1 < P.length; k++) { at.setXYZ(j++, ...P[0]); at.setXYZ(j++, ...P[k]); at.setXYZ(j++, ...P[k + 1]); } }
        at.needsUpdate = true; q.solidos[i].geometry.computeVertexNormals(); q.solidos[i].geometry.computeBoundingSphere();
        if (q.filos[i]) q.poner(q.filos[i], contornos(s), d);
      });
      if (q.fantasma) { const f = lista(d.fantasma); q.fantasma.visible = f.length > 0; if (f.length) q.poner(q.fantasma, Array.from({ length: 40 }, (_, i) => f[i % f.length]), d); }
      const arriba = new T.Vector3(0, 1, 0);
      lista(d.vars).forEach((x, i) => {
        const w = q.vars[i], a = new T.Vector3(...aEsc(d, x.de)), v = new T.Vector3(...aEsc(d, x.a)).sub(a), L = v.length();
        w.m.position.copy(a).addScaledVector(v, 0.5); w.m.quaternion.setFromUnitVectors(arriba, v.normalize()); w.m.scale.set(1, L, 1);
        w.pos.set(...aEsc(d, x.etq));
      });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'geo-poligonos-3d', dibujar, alt, montar, plano, girar, forma, mallas, triangulos, separar, OBJ, VAR };
});
