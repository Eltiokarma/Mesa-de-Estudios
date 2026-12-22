/*
 * Pieza «ari-porcentaje-3d» (Mesa 8, 22 dic 2026; docs/3d.md): dibuja en 3D las escenas de nucleo/porcentajes3d.js.
 * No calcula nada (regla 1): recibe cuerpos simples ya ubicados y los arma, los mueve y los rotula.
 *
 * datos = {
 *   caso, vista: { giro, inclinacion }, distancia, centro: [x, y, z], escala, alt
 *   cuerpos: [{ id, tipo: 'caja' | 'cil' | 'disco' | 'cono' | 'marco', en, tam: [x, y, z], rx, rz, mat | color, opaco, rejilla, oculto }]
 *   rotulos: [{ en, texto, color, oculto }]
 * }
 * «marco» son las doce aristas de una caja; «rejilla» marca los cubitos en las caras. Lo agregado (color c-i) lleva sus aristas marcadas, para contar las losas.
 * Mientras no cambien la lista de cuerpos ni el tamaño de marcos y rejillas, la animación solo mueve. Los objetos son de prueba,
 * armados con código. Los rótulos se separan antes de cada cuadro, también al girar con el dedo (como en arit-estadistica-3d).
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const OBJ = {
    cubo: '#e3c79b', madera: '#cfae85', maderaOsc: '#7a6250', metal: '#9aa4ae', agua: '#6fb1e6', vidrio: '#b9d3e2', pasto: '#b9cf9f', loseta: '#dfe7ea', tierra: '#a98a70',
    blanco: '#fbf8f2', tela: '#e8c25a', carton: '#efdcb4', marca: '#8c5b7a', hojuela: '#d9a45c', lona: '#e9e3d8', pista: '#8b8a90', cabina: '#6d86a8', llanta: '#3d3a40',
    muro: '#f0e4cd', teja: '#b98a72',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => { const k = d.escala || 0.4, c = d.centro || [0, 0, 0]; return p.map((v, i) => (v - c[i]) * k); };
  function girar(p, giro, inc) {
    const a = (giro || 0) * Math.PI / 180, b = (inc || 0) * Math.PI / 180;
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una caja cuyas tres medidas cambian, en 3D: se gira con el dedo.';

  // Baja los rótulos que se pisan (cajas con centro x, y, ancho w y alto h); devuelve la nueva y de cada uno.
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

  // ---------- Respaldo plano: la silueta de cada cuerpo, de atrás hacia adelante ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const vuelta = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6) / 2, Math.sin(i * Math.PI / 6) / 2]);
  const CUBO = [-0.5, 0.5].flatMap(x => [-0.5, 0.5].flatMap(y => [-0.5, 0.5].map(z => [x, y, z])));
  const BASE = {
    caja: CUBO, marco: CUBO,
    cil: vuelta.flatMap(([x, z]) => [[x, -0.5, z], [x, 0.5, z]]),
    disco: vuelta.flatMap(([x, y]) => [[x, y, -0.5], [x, y, 0.5]]),
    cono: vuelta.map(([x, z]) => [x, -0.5, z]).concat([[0, 0.5, 0]]),
  };
  // Las doce aristas de una caja, como pares de puntos en la caja de lado 1.
  const ARISTAS = CUBO.flatMap((p, i) => CUBO.slice(i + 1).filter(q => p.filter((x, k) => x !== q[k]).length === 1).map(q => [p, q]));
  function silueta(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const media = Q => { const s = []; for (const p of Q) { while (s.length >= 2 && cruz(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
    return media(P).concat(media(P.reverse()));
  }
  function dibujar(d) {
    const W = 320, H = 300, E = 56, v = d.vista || {}, gira = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = q => [W / 2 + q[0] * E, H / 2 - q[1] * E];
    const col = c => (c.color ? `var(--${c.color}, ${VAR[c.color]})` : OBJ[c.mat] || OBJ.madera);
    const cuerpos = lista(d.cuerpos).filter(c => !c.oculto).map(c => {
      const cx = Math.cos(c.rx || 0), sx = Math.sin(c.rx || 0), cz = Math.cos(c.rz || 0), sz = Math.sin(c.rz || 0);
      const punto = b => { const x = b[0] * c.tam[0], y = b[1] * c.tam[1], z = b[2] * c.tam[2], x1 = x * cz - y * sz, y1 = x * sz + y * cz; return gira([c.en[0] + x1, c.en[1] + y1 * cx - z * sx, c.en[2] + y1 * sx + z * cx]); };
      const z = c.tipo === 'marco' ? 90 : gira(c.en)[2] - (Math.max(...c.tam) > 21 ? 50 : 0);
      return { c, z, pts: silueta(BASE[c.tipo].map(punto).map(p2)), lin: c.tipo === 'marco' ? ARISTAS.map(l => l.map(punto).map(p2)) : null };
    }).sort((a, b) => a.z - b.z);
    const formas = cuerpos.map(({ c, pts, lin }) => (lin ? `<path data-prueba="1" d="${lin.map(([p, q]) => `M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}`).join('')}" fill="none" stroke="${col(c)}" stroke-width="1.8"/>`
      : `<polygon data-prueba="1" points="${pts.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ')}" fill="${col(c)}"${c.opaco ? ` fill-opacity="${c.opaco}"` : ''} stroke="currentColor" stroke-opacity="0.4" stroke-width="0.8"/>`));
    const rot = lista(d.rotulos).filter(r => !r.oculto).map(r => { const [x, y] = p2(gira(r.en)); return { r, x: Math.max(30, Math.min(W - 30, x)), y: Math.max(12, Math.min(H - 8, y)), w: String(r.texto).length * 7, h: 13 }; });
    const ys = separar(rot);
    const textos = rot.map((q, i) => `<text x="${n1(q.x)}" y="${n1(ys[i])}" text-anchor="middle" font-size="12" font-weight="700" fill="${q.r.color ? col(q.r) : 'currentColor'}">${esc(q.r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${formas.join('')}${textos.join('')}</svg>`;
  }
  const forma = d => JSON.stringify([d.caso, lista(d.cuerpos).map(c => [c.id, c.tipo === 'marco' || c.rejilla ? c.tam : 0]), lista(d.rotulos).length]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista || { giro: -20, inclinacion: 20 },
    clave: d => d.caso,
    distancia: d => d.distancia || 8.8,
    construir(T, grupo, d, e, h) {
      const k = d.escala || 0.4;
      const GEO = {
        caja: () => new T.BoxGeometry(1, 1, 1), cil: () => new T.CylinderGeometry(0.5, 0.5, 1, h.SEG),
        disco: () => { const g = new T.CylinderGeometry(0.5, 0.5, 1, h.SEG); g.rotateX(Math.PI / 2); return g; },
        cono: () => new T.CylinderGeometry(0.03, 0.5, 1, 8),
        // Doce barras en una sola malla, un poco por fuera de la caja para que no parpadeen con sus caras.
        marco: c => {
          const pos = [], nor = [], ind = [], R = 0.028;
          for (const [p, q] of ARISTAS) {
            const g = new T.BoxGeometry(...p.map((x, i) => (x === q[i] ? R : Math.abs(c.tam[i] * k) + R))), n0 = pos.length / 3;
            g.translate(...p.map((x, i) => (x + q[i]) / 2 * c.tam[i] * k));
            pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); ind.push(...[...g.index.array].map(i => i + n0)); g.dispose();
          }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ind); return g;
        },
      };
      const linea = (g, op, claro) => new T.LineSegments(g, new T.LineBasicMaterial({ color: claro ? 0xffffff : 0x2a1d33, transparent: true, opacity: op }));
      // Marcas de cada cubito en las seis caras de una caja de medidas enteras (en la caja de lado 1, que la malla estira).
      const rejilla = tam => {
        const v = [], n = tam.map(x => Math.max(1, Math.round(x)));
        for (let e = 0; e < 3; e++) for (const cara of [-0.501, 0.501]) for (const [i, j] of [[(e + 1) % 3, (e + 2) % 3], [(e + 2) % 3, (e + 1) % 3]]) for (let q = 0; q <= n[i]; q++) for (const s of [-0.5, 0.5]) {
          const p = [0, 0, 0]; p[e] = cara; p[i] = q / n[i] - 0.5; p[j] = s; v.push(...p);
        }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); return g;
      };
      const mallas = lista(d.cuerpos).map(c => {
        const m = new T.Mesh(GEO[c.tipo](c), h.material(c.color ? h.varCss(`--${c.color}`, VAR[c.color]) : OBJ[c.mat] || OBJ.madera, c.opaco ? { transparent: true, opacity: c.opaco, depthWrite: false } : undefined));
        if (c.opaco) m.renderOrder = 5;
        if (c.rejilla) m.add(linea(rejilla(c.tam), 0.5, !!c.color)); else if (c.color === 'c-i') m.add(linea(new T.EdgesGeometry(m.geometry), 0.8, true));
        grupo.add(m); return m;
      });
      const rotulos = lista(d.rotulos).map(r => ({ pos: new T.Vector3(...aEsc(d, r.en)), ver: !r.oculto, el: h.etiqueta(new T.Vector3(...aEsc(d, r.en)), r.texto, r.color ? { color: r.color } : {}) }));
      if (mallas[0]) mallas[0].onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const vis = rotulos.filter(q => q.ver), nd = [];
        const cs = vis.map((q, i) => {
          const w = q.el.offsetWidth, a = q.el.offsetHeight, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a };
        });
        separar(cs).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(vis[i].el, vis[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = { mallas, rotulos };
      SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = d.escala || 0.4;
      lista(d.cuerpos).forEach((c, i) => {
        const m = q.mallas[i]; m.visible = !c.oculto;
        m.position.set(...aEsc(d, c.en)); m.rotation.set(c.rx || 0, 0, c.rz || 0);
        // Lo oculto se encoge del todo: una losa invisible con tamaño en dos ejes atenuaba el rótulo del volumen (vivo3d la cuenta como tapa).
        if (c.tipo !== 'marco') m.scale.set(...c.tam.map(x => (c.oculto ? 1e-4 : Math.max(1e-4, x * k))));
      });
      lista(d.rotulos).forEach((r, i) => {
        const w = q.rotulos[i]; w.pos.set(...aEsc(d, r.en)); w.ver = !r.oculto; w.el.style.visibility = r.oculto ? 'hidden' : '';
        if (w.el.textContent !== r.texto) w.el.textContent = r.texto;
        w.el.className = `kit-3d-etq${r.color ? ` var ${r.color}` : ''}`;
      });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'ari-porcentaje-3d', dibujar, alt, montar, girar, forma, separar, OBJ, VAR };
});
