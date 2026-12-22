/*
 * Pieza «ari-conjuntos-3d» (Mesa 8, 22 dic 2026; docs/3d.md): dibuja en 3D las escenas de nucleo/conjuntos3d.js.
 * No calcula nada (regla 1): recibe cuerpos simples ya ubicados y los arma, los mueve y los rotula.
 *
 * datos = {
 *   caso, vista: { giro, inclinacion }, centro: [x, y, z], escala, alt
 *   cuerpos: [{ id, tipo: 'caja' | 'cil' | 'esf' | 'cono' | 'aro', en, tam: [x, y, z], mat | color, opaco, oculto }]
 *   rotulos: [{ en, texto, color }]
 * }
 * Los cuerpos de un mismo tipo comparten malla (InstancedMesh): 18 departamentos cuestan lo mismo que uno. Mientras no
 * cambie la lista de cuerpos, la animación solo mueve y repinta. Los objetos son de prueba, armados con código. Los
 * rótulos se separan antes de cada cuadro, también al girar con el dedo.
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
    madera: '#cfae85', maderaOsc: '#6b5747', lonchera: '#8fa6c4', loncheraClara: '#dfe6ee', oscuro: '#4a4650', blanco: '#fbf8f2', hoja: '#8fc77c',
    vereda: '#d8d1c6', asfalto: '#8b8892', auto: '#d9a441', vidrio: '#c9dfe8', pasto: '#b7d09c', muroA: '#efe2cb', muroB: '#d5dbe6', ventana: '#7f9bb3', luz: '#ffe9a8',
    balcon: '#a99f94', techo: '#b98a72', patio: '#d8d1c6', alumno: '#8d94a6', piel: '#d9ab86', pelo: '#3b302b', hilo: '#8b8892', pano: '#ece5da',
    pelota: '#e7c34a', trompo: '#8a6ea8', trompoClaro: '#c9b6dc',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => { const k = d.escala || 0.6, c = d.centro || [0, 0, 0]; return p.map((v, i) => (v - c[i]) * k); };
  function girar(p, giro, inc) {
    const a = (giro || 0) * Math.PI / 180, b = (inc || 0) * Math.PI / 180;
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una escena de conjuntos en 3D: se gira con el dedo.';

  // Separa los rótulos que se pisan (centro x, y; ancho w; alto h) sin salir del lienzo (tope H). El primero de la lista
  // se queda en su sitio; los demás bajan o suben, lo que quede más cerca. Devuelve la nueva y de cada uno.
  function separar(cajas, H) {
    const y = cajas.map(c => c.y);
    const choca = (i, yy, puestos) => puestos.find(q => Math.abs(cajas[q].x - cajas[i].x) < (cajas[q].w + cajas[i].w) / 2 + 2 && Math.abs(y[q] - yy) < (cajas[q].h + cajas[i].h) / 2 + 1);
    const puestos = [];
    cajas.forEach((c, i) => {
      const ir = dir => {
        let yy = c.y;
        for (let v = 0; v <= puestos.length; v++) { const j = choca(i, yy, puestos); if (j === undefined) break; yy = y[j] + dir * ((cajas[j].h + c.h) / 2 + 2); }
        const cabe = yy - c.h / 2 >= 0 && (H === undefined || yy + c.h / 2 <= H);
        return { yy, costo: Math.abs(yy - c.y) + (cabe ? 0 : 1e4) };
      };
      const a = ir(1), b = ir(-1);
      y[i] = (a.costo <= b.costo ? a : b).yy;
      puestos.push(i);
    });
    return y;
  }
  // Lo señalado (verde) se ubica primero: su rótulo no se mueve del objeto.
  const enOrden = rs => lista(rs).slice().sort((a, b) => (b.color === 'c-d') - (a.color === 'c-d'));

  // ---------- Respaldo plano: la silueta de cada cuerpo, de atrás hacia adelante ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const vuelta = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8) / 2, Math.sin(i * Math.PI / 8) / 2]);
  const BASE = {
    caja: [-0.5, 0.5].flatMap(x => [-0.5, 0.5].flatMap(y => [-0.5, 0.5].map(z => [x, y, z]))),
    cil: vuelta.flatMap(([x, z]) => [[x, -0.5, z], [x, 0.5, z]]),
    esf: vuelta.flatMap(([a, b]) => [[a, b, 0], [a, 0, b], [0, a, b]]),
    cono: vuelta.map(([x, z]) => [x, -0.5, z]).concat([[0, 0.5, 0]]),
    aro: vuelta.map(([x, z]) => [x, 0, z]),
  };
  function silueta(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const media = Q => { const s = []; for (const p of Q) { while (s.length >= 2 && cruz(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
    return media(P).concat(media(P.reverse()));
  }
  const PISO = ['mesa', 'suelo', 'patio', 'pano'];
  function dibujar(d) {
    const W = 320, H = 300, E = 60, v = d.vista || {}, gira = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = q => [W / 2 + q[0] * E, H / 2 - q[1] * E];
    const col = c => (c.color ? `var(--${c.color}, ${VAR[c.color]})` : OBJ[c.mat] || OBJ.madera);
    const formas = lista(d.cuerpos).filter(c => !c.oculto).map(c => ({
      c, z: PISO.includes(c.id) ? -100 : gira(c.en)[2], pts: silueta(BASE[c.tipo].map(b => p2(gira(b.map((x, i) => c.en[i] + x * c.tam[i]))))),
    })).sort((a, b) => a.z - b.z).map(({ c, pts }) => {
      const p = pts.map(q => `${n1(q[0])},${n1(q[1])}`).join(' ');
      return c.tipo === 'aro' ? `<polygon points="${p}" fill="none" stroke="${col(c)}" stroke-width="2"/>`
        : `<polygon data-prueba="1" points="${p}" fill="${col(c)}"${c.opaco ? ` fill-opacity="${c.opaco}"` : ''} stroke="currentColor" stroke-opacity="0.35" stroke-width="0.6"/>`;
    });
    const rot = enOrden(d.rotulos).map(r => { const [x, y] = p2(gira(r.en)), w = String(r.texto).length * 6.6 + 4; return { r, x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)), y: Math.max(10, Math.min(H - 8, y)), w, h: 13 }; });
    const ys = separar(rot, H - 2);
    const textos = rot.map((q, i) => `<text x="${n1(q.x)}" y="${n1(ys[i] + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="${q.r.color ? col(q.r) : 'currentColor'}">${esc(q.r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${formas.join('')}${textos.join('')}</svg>`;
  }
  const forma = d => JSON.stringify([d.caso, lista(d.cuerpos).map(c => c.id), lista(d.rotulos).length]);

  // ---------- En vivo ----------
  // Una malla por tipo de cuerpo y transparencia: { clave: [índices de cuerpos] }.
  function grupos(d) {
    const g = {};
    lista(d.cuerpos).forEach((c, i) => { const k = `${c.tipo}|${c.opaco || 1}`; (g[k] = g[k] || []).push(i); });
    return g;
  }
  const CARAS = { caja: 12, cil: 72, esf: 384, cono: 48, aro: 576 };   // con h.SEG = 24 (18 lados en cilindros y conos)
  const triangulos = d => lista(d.cuerpos).reduce((s, c) => s + CARAS[c.tipo], 0);
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista || { giro: -20, inclinacion: 20 },
    clave: d => d.caso,
    distancia: 8.4,
    construir(T, grupo, d, e, h) {
      const lados = Math.min(18, h.SEG);
      const GEO = {
        caja: () => new T.BoxGeometry(1, 1, 1), cil: () => new T.CylinderGeometry(0.5, 0.5, 1, lados), esf: () => new T.SphereGeometry(0.5, Math.min(16, h.SEG), 12),
        cono: () => new T.CylinderGeometry(0, 0.5, 1, lados), aro: () => { const g = new T.TorusGeometry(0.5, 0.012, 6, 48); g.rotateX(Math.PI / 2); return g; },
      };
      const mallas = Object.entries(grupos(d)).map(([k, xs]) => {
        const [tipo, op] = k.split('|'), o = Number(op);
        const mat = h.material('#ffffff', o < 1 ? { transparent: true, opacity: o, depthWrite: false } : tipo === 'cono' ? { side: T.DoubleSide } : undefined);
        const m = new T.InstancedMesh(GEO[tipo](), mat, xs.length);
        m.frustumCulled = false; if (o < 1) m.renderOrder = 5;
        grupo.add(m); return { m, xs };
      });
      const rotulos = enOrden(d.rotulos).map(r => ({ pos: new T.Vector3(...aEsc(d, r.en)), el: h.etiqueta(new T.Vector3(...aEsc(d, r.en)), r.texto, r.color ? { color: r.color } : {}) }));
      if (mallas[0]) mallas[0].m.onBeforeRender = (r, esc3, camara) => {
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
      const tonos = {};
      const tono = c => { const k = c.color || c.mat; return tonos[k] || (tonos[k] = new T.Color(c.color ? h.varCss(`--${c.color}`, VAR[c.color]) : OBJ[c.mat] || OBJ.madera)); };
      grupo.userData.vivos = { mallas, rotulos, tono };
      SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = d.escala || 0.6, m4 = new T.Matrix4(), cero = new T.Quaternion(), al = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(0, -1, 0));
      for (const { m, xs } of q.mallas) {
        xs.forEach((j, i) => {
          const c = d.cuerpos[j], f = c.oculto ? 0 : k;
          // Un cono con alto negativo va de cabeza (el trompo).
          m.setMatrixAt(i, m4.compose(new T.Vector3(...aEsc(d, c.en)), c.tam[1] < 0 ? al : cero, new T.Vector3(...c.tam.map(x => Math.max(1e-4, Math.abs(x) * f)))));
          m.setColorAt(i, q.tono(c));
        });
        m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.boundingSphere = null;
      }
      enOrden(d.rotulos).forEach((r, i) => { const w = q.rotulos[i]; w.pos.set(...aEsc(d, r.en)); if (w.el.textContent !== r.texto) w.el.textContent = r.texto; });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'ari-conjuntos-3d', dibujar, alt, montar, girar, forma, separar, grupos, triangulos, OBJ, VAR };
});
