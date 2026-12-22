/*
 * Pieza «ari-interes-3d» (Mesa 8, 22 dic 2026; docs/3d.md): dibuja en 3D las escenas de nucleo/interes3d.js, una deuda
 * hecha de cubitos de S/ 1. No calcula nada (regla 1): recibe cajas ya ubicadas y las arma, las mueve y las rotula.
 *
 * datos = {
 *   caso, vista: { giro, inclinacion }, escala, centro: [x, y, z], alt,
 *   cuerpos: [{ id, en, tam: [x, y, z], mat, rejilla }]   rejilla: líneas cada cubito en sus caras
 *   rotulos: [{ en, texto, color, cara: [x, y, z] }]      cara: solo se ve si ese lado da a la cámara
 * }
 * Colores (los de la unidad): capital naranja, tasa turquesa, interés sobre el interés violeta; el interés del capital, gris.
 * Al separar las piezas solo se mueven (forma y mover). Los rótulos se separan en cada cuadro, también al girar.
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
  const VARIABLE = { capital: 'c-o', extra: 'c-f' };
  const OBJ = {
    interes: '#8fa0b3', madera: '#d3b48c', bandeja: '#8a6f58', oscuro: '#4a4356', pantalla: '#bfd3c4', papel: '#f6efe2', teclaB: '#c9bfd2',
    tapa: '#7d5a63', raya: '#cbbfb0', lapiz: '#d9b23c',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => p.map((v, i) => (v - d.centro[i]) * d.escala);
  function girar(p, giro, inc) {
    const a = (giro || 0) * Math.PI / 180, b = (inc || 0) * Math.PI / 180;
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una deuda hecha de cubitos.';

  // ¿El lado del rótulo da a la cámara, con ese giro y esa inclinación?
  const deFrente = (r, giro, inc) => !r.cara || girar(r.cara, giro, inc)[2] > 0.05;

  // Baja los rótulos que se pisan (cajas con centro x, y, ancho w y alto h); devuelve la nueva y de cada uno.
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[a].y - cajas[b].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 3 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 1);
        if (j === undefined) break;
        y[i] = y[j] + (cajas[j].h + c.h) / 2 + 2;
      }
      puestos.push(i);
    });
    return y;
  }
  // Si la fila bajó más allá del borde de abajo, sube los que hagan falta.
  function encajar(cajas, H) {
    const y = separar(cajas), sobra = i => y[i] + cajas[i].h / 2 - (H - 2);
    if (!cajas.some((c, i) => sobra(i) > 0)) return y;
    const vuelta = separar(cajas.map((c, i) => Object.assign({}, c, { y: H - Math.min(y[i], H - 2 - c.h / 2) })));
    return vuelta.map(v => H - v);
  }

  // Líneas de la rejilla en una caja de lado 1: cada cubito entero desde el borde pegado al capital, y las aristas.
  const cortes = L => { const xs = []; for (let k = 0; k < L - 1e-6; k++) if (k === 0 || L >= 1.5) xs.push(k / L - 0.5); xs.push(0.5); return xs; };
  function lineas(tam) {
    const c = tam.map(cortes), k = 0.5015, ps = [];
    for (let e = 0; e < 3; e++) {
      const u = (e + 1) % 3, w = (e + 2) % 3;                 // caras perpendiculares a e, con líneas a lo largo de u y w
      for (const lado of [-k, k]) for (const [a, b] of [[u, w], [w, u]]) for (const v of c[a]) for (const f of [-k, k]) { const p = [0, 0, 0]; p[e] = lado; p[a] = v * 2 * k; p[b] = f; ps.push(p); }
    }
    return ps;
  }

  // ---------- Respaldo plano: las caras visibles de cada caja, de atrás hacia adelante ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const CARAS = [0, 1, 2].flatMap(e => [-1, 1].map(s => ({ e, s })));
  function dibujar(d) {
    const W = 320, H = 280, E = 54, v = d.vista, gira = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = q => [W / 2 + q[0] * E, H / 2 - q[1] * E];
    const col = m => (VARIABLE[m] ? `var(--${VARIABLE[m]}, ${VAR[VARIABLE[m]]})` : OBJ[m]);
    const formas = lista(d.cuerpos).map(c => ({ c, z: gira(c.en)[2] - (c.mat === 'madera' ? 90 : c.mat === 'bandeja' ? 60 : 0) })).sort((a, b) => a.z - b.z).map(({ c }) => CARAS.map(({ e, s }) => {
      const nor = [0, 0, 0]; nor[e] = s; if (girar(nor, v.giro, v.inclinacion)[2] <= 1e-6) return '';
      const u = (e + 1) % 3, w = (e + 2) % 3;
      const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = c.en.slice(); p[e] += s * c.tam[e] / 2; p[u] += a * c.tam[u] / 2; p[w] += b * c.tam[w] / 2; return p2(gira(p)).map(n1).join(','); });
      return `<polygon points="${pts.join(' ')}" fill="${col(c.mat)}" fill-opacity="${[0.8, 1, 0.9][e]}" stroke="currentColor" stroke-opacity="0.45" stroke-width="0.7"/>`;
    }).join(''));
    const rot = lista(d.rotulos).filter(r => deFrente(r, v.giro, v.inclinacion)).map(r => { const w = String(r.texto).length * 6.6, [x, y] = p2(gira(r.en)); return { r, x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)), y: Math.max(12, Math.min(H - 8, y)), w, h: 13 }; });
    const ys = encajar(rot, H);
    const textos = rot.map((q, i) => `<text x="${n1(q.x)}" y="${n1(ys[i])}" text-anchor="middle" font-size="12" font-weight="700" fill="${q.r.color ? `var(--${q.r.color}, ${VAR[q.r.color]})` : 'currentColor'}">${esc(q.r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${formas.join('')}${textos.join('')}</svg>`;
  }
  // La forma no cuenta la posición: separar las piezas solo las mueve.
  const forma = d => JSON.stringify([d.caso, lista(d.cuerpos).map(c => [c.id, c.mat, c.tam.map(x => +x.toFixed(4))]), lista(d.rotulos).map(r => [r.texto, r.color])]);

  // ---------- En vivo ----------
  const claro = c => 0.3 * c.r + 0.59 * c.g + 0.11 * c.b > 0.22;   // color lineal de three.js
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.caso,
    distancia: 8.8,
    construir(T, grupo, d, e, h) {
      const mallas = lista(d.cuerpos).map(c => {
        const color = VARIABLE[c.mat] ? h.varCss(`--${VARIABLE[c.mat]}`, VAR[VARIABLE[c.mat]]) : OBJ[c.mat];
        const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), h.material(color));
        m.scale.set(...c.tam.map(x => x * d.escala));
        if (c.rejilla) m.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lineas(c.tam).map(p => new T.Vector3(...p))),
          new T.LineBasicMaterial({ color: new T.Color(claro(new T.Color(color)) ? '#2d2340' : '#ffffff'), transparent: true, opacity: 0.4 })));
        grupo.add(m); return m;
      });
      const rotulos = lista(d.rotulos).map(r => { const pos = new T.Vector3(...aEsc(d, r.en)); return { r, pos, el: h.etiqueta(pos, r.texto, r.color ? { color: r.color } : {}) }; });
      if (mallas[0]) mallas[0].onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const G = 180 / Math.PI, vis = rotulos.filter(q => { const ve = deFrente(q.r, grupo.rotation.y * G, grupo.rotation.x * G); q.el.style.visibility = ve ? '' : 'hidden'; return ve; });
        const nd = [], cs = vis.map((q, i) => {
          const w = q.el.offsetWidth, a = q.el.offsetHeight, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a };
        });
        encajar(cs, H).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(vis[i].el, vis[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; nd[i].z = 0.9;   // corrido y cerca de la cámara: su lugar nuevo no cuenta como tapado
          h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = { mallas, rotulos };
      SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      lista(d.cuerpos).forEach((c, i) => q.mallas[i].position.set(...aEsc(d, c.en)));
      lista(d.rotulos).forEach((r, i) => q.rotulos[i].pos.set(...aEsc(d, r.en)));
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'ari-interes-3d', dibujar, alt, montar, girar, forma, separar, encajar, lineas, OBJ, VARIABLE };
});
