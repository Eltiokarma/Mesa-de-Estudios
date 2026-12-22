/*
 * Pieza «trig-mudanza-3d» (Mesa 8, 22 dic 2026; docs/3d.md): dibuja en 3D las escenas de nucleo/mudanza3d.js: un
 * volquete de juguete, un brazo de robot, un ropero bajo un techo y un sofá en un pasadizo, cada uno con dos giros
 * seguidos. No calcula nada (regla 1): recibe cuerpos simples ya ubicados y los arma, los mueve y los rotula.
 *
 * datos = {
 *   caso, vista: { giro, inclinacion }, distancia, centro: [x, y, z], escala, alt
 *   cuerpos: [{ id, tipo: 'caja' | 'cil' | 'esf' | 'pano' | 'arco', en, ejes: [x, y, z], tam: [x, y, z], mat | color, opaco, oculto, grados }]
 *   rotulos: [{ en, texto, color, oculto }]
 * }
 * Color (el de la unidad): carmín los ángulos, naranja lo que aporta un seno, turquesa lo que aporta un coseno, violeta la
 * esquina que choca, tinta las medidas dadas. Los 'pano' (paredes) solo se ven de frente: si la cámara pasa detrás, no tapan. Los rótulos se separan
 * antes de cada cuadro, también al girar con el dedo. Los objetos son de prueba, armados con código.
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
  const OBJ = {
    madera: '#cdb08c', maderaOsc: '#77604e', tabla: '#e3cda6', parquet: '#c9ab88', loseta: '#d8d0c4', cemento: '#bdbab6', alfombra: '#a9b4c6', muro: '#ece2d2', muroBajo: '#c9bda9', blanco: '#f6f2ea',
    vigas: '#8c7c6e', metal: '#a9b2bb', metalOsc: '#5b6470', llanta: '#3b3b42', cabina: '#5f86b8', vidrio: '#bfdcea', luz: '#fff3c4', tolva: '#e6c35a', libroA: '#8a9cb5', libroB: '#c7a6a0', libroC: '#a8ac98',
    robot: '#e9e4da', carton: '#d3b58c', ropero: '#8a6a50', puerta: '#b08c6b', sofa: '#7d8fae', sofaOsc: '#667899', cojin: '#b7c3d8',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => { const k = d.escala || 1, c = d.centro || [0, 0, 0]; return p.map((v, i) => (v - c[i]) * k); };
  function girar(p, giro, inc) {
    const a = (giro || 0) * Math.PI / 180, b = (inc || 0) * Math.PI / 180;
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un objeto con dos giros seguidos, en 3D: se gira con el dedo.';

  // Separa los rótulos que se pisan (cajas con centro x, y, ancho w y alto h): los sube y, si no hay lugar arriba, los baja.
  // Devuelve la nueva y de cada uno.
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const c = cajas[i], busca = s => {
        for (let v = 0; v <= puestos.length; v++) {
          const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 2 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 1);
          if (j === undefined) break;
          y[i] = y[j] + s * ((cajas[j].h + c.h) / 2 + 2);
        }
      };
      busca(-1);
      if (y[i] < c.h / 2 && y[i] < c.y) { y[i] = c.y; busca(1); }
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano: la silueta de cada cuerpo, de atrás hacia adelante ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const vuelta = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6) / 2, Math.sin(i * Math.PI / 6) / 2]);
  const BASE = {
    caja: [-0.5, 0.5].flatMap(x => [-0.5, 0.5].flatMap(y => [-0.5, 0.5].map(z => [x, y, z]))),
    cil: vuelta.flatMap(([x, z]) => [[x, -0.5, z], [x, 0.5, z]]),
    esf: vuelta.flatMap(([a, b]) => [[a, b, 0], [a, 0, b], [0, a, b]]),
    pano: [[-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0]],
  };
  const local = (c, b) => c.en.map((v, i) => v + c.ejes.reduce((s, e, k) => s + e[i] * b[k] * c.tam[k], 0));
  function silueta(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const media = Q => { const s = []; for (const p of Q) { while (s.length >= 2 && cruz(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
    return media(P).concat(media(P.reverse()));
  }
  function dibujar(d) {
    const W = 320, H = 300, E = 56, v = d.vista || {}, gira = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = q => [W / 2 + q[0] * E, H / 2 - q[1] * E];
    const col = c => (c.color ? `var(--${c.color}, ${VAR[c.color]})` : c.mat === 'tinta' ? 'currentColor' : OBJ[c.mat] || OBJ.madera);
    const puntos = ps => ps.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ');
    const enVista = p => girar(p, v.giro, v.inclinacion);
    const vis = lista(d.cuerpos).filter(c => !c.oculto && !(c.tipo === 'pano' && enVista(c.ejes[2])[2] <= 0));
    const orden = vis.map((c, i) => ({ c, z: c.tipo === 'arco' || c.color || c.mat === 'tinta' ? 1e3 + i : gira(c.en)[2] - (Math.max(...c.tam) * (d.escala || 1) > 3.8 ? 50 : 0) })).sort((a, b) => a.z - b.z);
    const formas = orden.map(({ c }) => {
      if (c.tipo === 'arco') {
        const ps = Array.from({ length: 13 }, (_, i) => { const t = c.grados * i / 12 * Math.PI / 180; return p2(gira(c.en.map((q, k) => q + c.tam[0] * (Math.cos(t) * c.ejes[0][k] + Math.sin(t) * c.ejes[1][k])))); });
        return `<polyline points="${puntos(ps)}" fill="none" stroke="${col(c)}" stroke-width="2.5"/>`;
      }
      return `<polygon points="${puntos(silueta(BASE[c.tipo].map(b => p2(gira(local(c, b))))))}" fill="${col(c)}"${c.opaco ? ` fill-opacity="${c.opaco}"` : ''} stroke="currentColor" stroke-opacity="0.4" stroke-width="0.8"/>`;
    });
    const rot = lista(d.rotulos).filter(r => !r.oculto).map(r => { const [x, y] = p2(gira(r.en)), w = String(r.texto).length * 7; return { r, x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)), y: Math.max(12, Math.min(H - 8, y)), w, h: 13 }; });
    const ys = separar(rot);
    const textos = rot.map((q, i) => `<text x="${n1(q.x)}" y="${n1(ys[i])}" text-anchor="middle" font-size="12" font-weight="700" fill="${q.r.color ? col(q.r) : 'currentColor'}">${esc(q.r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${formas.join('')}${textos.join('')}</svg>`;
  }
  const forma = d => JSON.stringify([d.caso, lista(d.cuerpos).map(c => [c.id, c.mat, c.color]), lista(d.rotulos).length]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista || { giro: -20, inclinacion: 20 },
    clave: d => d.caso,
    distancia: d => d.distancia || 8.8,
    construir(T, grupo, d, e, h) {
      const GEO = {
        caja: () => new T.BoxGeometry(1, 1, 1), cil: () => new T.CylinderGeometry(0.5, 0.5, 1, h.SEG), esf: () => new T.SphereGeometry(0.5, h.SEG, 12),
        pano: () => new T.PlaneGeometry(1, 1), arco: () => new T.BufferGeometry(),
      };
      const tinta = h.oscuro() ? '#f3ede4' : '#35303a';
      const mallas = lista(d.cuerpos).map(c => {
        const extra = c.opaco ? { transparent: true, opacity: c.opaco, depthWrite: false } : undefined, color = c.color ? h.varCss(`--${c.color}`, VAR[c.color]) : c.mat === 'tinta' ? tinta : OBJ[c.mat] || OBJ.madera;
        // Las paredes van sin sombreado: de frente a la luz quedarían grises.
        const m = new T.Mesh(GEO[c.tipo](), c.tipo === 'pano' ? new T.MeshBasicMaterial({ color: new T.Color(color), side: T.FrontSide }) : h.material(color, extra));
        if (c.opaco) m.renderOrder = 5;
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
      const k = d.escala || 1, M = new T.Matrix4();
      lista(d.cuerpos).forEach((c, i) => {
        const m = q.mallas[i]; m.visible = !c.oculto;
        m.position.set(...aEsc(d, c.en)); m.quaternion.setFromRotationMatrix(M.makeBasis(...c.ejes.map(x => new T.Vector3(...x))));
        if (c.tipo === 'arco') {
          if (!c.oculto && m.userData.grados !== c.grados) { m.geometry.dispose(); m.geometry = new T.TorusGeometry(c.tam[0] * k, c.tam[2] * k, 8, 24, c.grados * Math.PI / 180); m.userData.grados = c.grados; }
        } else m.scale.set(...c.tam.map(x => Math.max(1e-4, x * k)));
      });
      lista(d.rotulos).forEach((r, i) => {
        const w = q.rotulos[i]; w.pos.set(...aEsc(d, r.en)); w.ver = !r.oculto; w.el.style.visibility = r.oculto ? 'hidden' : '';
        if (w.el.textContent !== r.texto) w.el.textContent = r.texto;
      });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'trig-mudanza-3d', dibujar, alt, montar, girar, forma, separar, OBJ, VAR };
});
