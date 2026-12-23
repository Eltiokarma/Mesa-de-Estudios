/*
 * Pieza «trig-pendiente-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): una recta con su avance Δx, su subida Δy y su
 * inclinación θ sobre un lugar real en 3D: teleférico, escalera eléctrica, tobogán, carretera con señal y vigas de un
 * techo. No calcula nada (regla 1): los sólidos, lo que se mueve, las líneas, el arco y los rótulos llegan ubicados de
 * nucleo/recta3d.js; aquí solo se arman y se mueven.
 *
 * datos = { escena, caso, dx, dy, vista, distancia, centro, solidos, moviles: [{ en, giro, partes }], lineas: [{ id, de, a,
 *   color, grosor }], arco: [puntos], base: { de, a } | null, recto: [puntos] | undefined, rotulos: [{ id, en, texto, color }], alt }
 * Las líneas se ven a través de los objetos (son la medida, no parte del lugar). Un color por variable: Δx turquesa,
 * Δy naranja, θ carmesí y m violeta. Los objetos son de prueba (data-prueba en el respaldo), armados con código.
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
  // Colores del lugar, apagados: ninguno se confunde con el color de una variable (lo comprueba la prueba).
  const OBJ = {
    pasto: '#b5c79a', hoja: '#8fae78', tronco: '#857a70', cerro: '#a3aab5', nieve: '#f4f6f8', acero: '#b3bcc6', aceroOsc: '#454c57',
    cemento: '#cbc6bd', cabina: '#6f9bd1', vidrio: '#cfe3ee', piso: '#d9d2c7', goma: '#2b2f38', arena: '#e6d3a8', plastico: '#8db6e6', borde: '#5b7fb8',
    madera: '#d3b184', maderaOsc: '#b89468', tierra: '#c4b59c', asfalto: '#8a8a90', raya: '#fbf7ea', senal: '#f3cf4a', ropa: '#5b7fb8', piel: '#dcb08c', pelo: '#40352f',
  };
  const K = 0.52;
  const ATRAS = 'Desde atrás, la recta se ve invertida; m no cambia.';
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -24, inclinacion: 12 };
  const aEsc = (d, p) => { const c = d.centro || [0, 0, 0]; return [(p[0] - c[0]) * K, (p[1] - c[1]) * K, ((p[2] || 0) - c[2]) * K]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una recta con su avance y su subida en 3D: se gira con el dedo.';
  // Lleva un punto de una parte móvil a la escena.
  const llevar = (q, p) => { const a = rad(q.giro || 0); return [q.en[0] + p[0] * Math.cos(a) - p[1] * Math.sin(a), q.en[1] + p[0] * Math.sin(a) + p[1] * Math.cos(a), q.en[2] + p[2]]; };

  // Rótulos que se pisarían: baja el de abajo hasta que quepa. cajas: [{ x, y, w, h }] en píxeles → las y nuevas.
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[a].y - cajas[b].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 3 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 2);
        if (j === undefined) break;
        y[i] = y[j] + (cajas[j].h + c.h) / 2 + 3;
      }
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function puntosDe(s) {
    if (s.f === 'losa') return s.pts.flatMap(p => [[p[0], p[1], s.z0], [p[0], p[1], s.z1]]);
    if (s.f === 'caja') {
      const a = rad(s.giro || 0), out = [];
      for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
        const x = i * s.tam[0] / 2, y = j * s.tam[1] / 2;
        out.push([s.en[0] + x * Math.cos(a) - y * Math.sin(a), s.en[1] + x * Math.sin(a) + y * Math.cos(a), s.en[2] + k * s.tam[2] / 2]);
      }
      return out;
    }
    // Tubo: dos anillos perpendiculares a su eje.
    const v = [0, 1, 2].map(i => s.a[i] - s.de[i]), L = Math.hypot(...v) || 1, u = v.map(x => x / L);
    if (!v.some(x => Math.abs(x) > 1e-9)) u[1] = 1;
    const p = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const e1 = cr(u, p), l1 = Math.hypot(...e1), w1 = e1.map(x => x / l1), w2 = cr(u, w1), out = [];
    for (const [c, r] of [[s.de, s.r], [s.a, s.r2 === undefined ? s.r : s.r2]]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; out.push([0, 1, 2].map(j => c[j] + r * (Math.cos(a) * w1[j] + Math.sin(a) * w2[j]))); }
    return out;
  }
  function envolvente(P0) {
    const P = P0.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const mitad = l => { const h = []; for (const p of l) { while (h.length >= 2 && cruz(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
    return mitad(P).concat(mitad(P.reverse()));
  }
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 280, E = 60, partes = [];
    const g3 = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const q = g3(p); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    const todo = lista(d.solidos).map(s => ({ s, lleva: p => p })).concat(lista(d.moviles).flatMap(q => q.partes.map(s => ({ s, lleva: p => llevar(q, p) }))));
    // De atrás hacia adelante, por la profundidad de su centro.
    const orden = todo.map(({ s, lleva }) => { const l = (s.f === 'bola' ? [s.en] : puntosDe(s)).map(lleva); return { s, l, z: s.mat === 'pasto' || s.mat === 'arena' || s.mat === 'piso' && s.en && s.en[1] < 0 ? -99 : s.fondo ? -50 + l[0][2] : l.reduce((t, p) => t + g3(p)[2], 0) / l.length }; }).sort((a, b) => a.z - b.z);
    for (const { s, l } of orden) {
      const pinta = `fill="${OBJ[s.mat] || OBJ.piso}" fill-opacity="${s.luz || 1}" stroke="currentColor" stroke-opacity="0.3" stroke-width="0.8"`;
      if (s.f === 'bola') { const c = p2(l[0]); partes.push(`<circle data-prueba="1" cx="${n(c[0])}" cy="${n(c[1])}" r="${n(s.r * K * E)}" ${pinta}/>`); }
      else if (s.f === 'losa') for (const k of [0, 1]) partes.push(`<polygon data-prueba="1" points="${pts(l.filter((_, i) => i % 2 === k).map(p2))}" ${pinta}/>`);
      else partes.push(`<polygon data-prueba="1" points="${pts(envolvente(l.map(p2)))}" ${pinta}/>`);
    }
    if (d.base) partes.push(`<polyline points="${pts([d.base.de, d.base.a].map(p2))}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 3"/>`);
    for (const l of lista(d.lineas)) partes.push(`<polyline class="kit-linea-${l.id}" points="${pts([l.de, l.a].map(p2))}" fill="none" stroke="${col(l.color)}" stroke-width="${n(3.2 * l.grosor)}" stroke-linecap="round"/>`);
    if (lista(d.arco).length) partes.push(`<polyline class="kit-arco" points="${pts(d.arco.map(p2))}" fill="none" stroke="${col('c-h')}" stroke-width="2"/>`);
    if (d.recto) partes.push(`<polyline points="${pts(d.recto.map(p2))}" fill="none" stroke="currentColor" stroke-width="2"/>`);
    const cajas = lista(d.rotulos).map(r => { const q = p2(r.en), w = r.texto.length * 7; return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, q[0])), y: q[1], w, h: 14 }; });
    separar(cajas).forEach((y, i) => { const r = d.rotulos[i]; partes.push(`<text x="${n(cajas[i].x)}" y="${n(y + 4)}" text-anchor="middle" fill="${col(r.color)}" font-size="12" font-weight="700">${esc(r.texto)}</text>`); });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Mientras el lugar, el avance y la subida no cambien, el tiempo solo mueve.
  const forma = d => JSON.stringify([d.escena || '', d.dx, d.dy]);
  const mallas = d => lista(d.solidos).length + lista(d.moviles).reduce((s, q) => s + q.partes.length, 0) + lista(d.lineas).length + (d.base ? 2 : 0) + (d.recto ? 2 : 0);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: vistaDe,
    clave: d => d.caso,
    distancia: d => d.distancia || 8,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), color = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const V = p => new T.Vector3(...aEsc(d, p)), arriba = new T.Vector3(0, 1, 0), mats = {};
      const mat = s => mats[s.mat + (s.luz || '')] || (mats[s.mat + (s.luz || '')] = h.material(OBJ[s.mat] || OBJ.piso, s.luz ? { transparent: true, opacity: s.luz, depthWrite: false } : undefined));
      const entre = (m, a, b) => { const v = b.clone().sub(a); m.position.copy(a).addScaledVector(v, 0.5); if (v.lengthSq()) m.quaternion.setFromUnitVectors(arriba, v.normalize()); return m; };
      const deAtras = [];
      // Un sólido; `P` pasa sus puntos a la escena (o a su grupo móvil).
      const armar = (s, P) => {
        let m;
        if (s.f === 'caja') { m = new T.Mesh(new T.BoxGeometry(s.tam[0] * K, s.tam[1] * K, s.tam[2] * K), mat(s)); m.position.copy(P(s.en)); m.rotation.z = rad(s.giro || 0); }
        else if (s.f === 'bola') { m = new T.Mesh(new T.SphereGeometry(s.r * K, h.ahorro ? 10 : 16, h.ahorro ? 8 : 12), mat(s)); m.position.copy(P(s.en)); }
        else if (s.f === 'losa') {
          const sh = new T.Shape(); s.pts.forEach((p, i) => { const q = P([p[0], p[1], 0]); if (i) sh.lineTo(q.x, q.y); else sh.moveTo(q.x, q.y); });
          const g = new T.ExtrudeGeometry(sh, { depth: (s.z1 - s.z0) * K, bevelEnabled: false }); g.translate(0, 0, P([0, 0, s.z0]).z); m = new T.Mesh(g, mat(s));
        } else { const a = P(s.de), b = P(s.a); m = entre(new T.Mesh(new T.CylinderGeometry((s.r2 === undefined ? s.r : s.r2) * K, s.r * K, a.distanceTo(b), s.r > 1 ? h.SEG * 2 : h.SEG), mat(s)), a, b); }
        if (s.fondo) deAtras.push(m);
        return m;
      };
      lista(d.solidos).forEach(s => grupo.add(armar(s, V)));
      const moviles = lista(d.moviles).map(q => { const g = new T.Group(); q.partes.forEach(s => g.add(armar(s, p => new T.Vector3(p[0] * K, p[1] * K, p[2] * K)))); if (q.dice) g.userData.texto = q.dice; grupo.add(g); return g; });
      // La medida: se ve a través de los objetos.
      const sobre = (m, orden) => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = orden; grupo.add(m); return m; };
      const plana = c => new T.MeshBasicMaterial({ color: new T.Color(c) });
      const raya = (a, b, r, c, orden) => sobre(entre(new T.Mesh(new T.CylinderGeometry(r, r, a.distanceTo(b), 10), plana(c)), a, b), orden);
      if (d.base) raya(V(d.base.de), V(d.base.a), 0.012, tinta, 9);
      lista(d.lineas).forEach((l, i) => raya(V(l.de), V(l.a), 0.034 * l.grosor, color(l.color), 10 + i));
      if (lista(d.arco).length > 1) sobre(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(d.arco.map(V)), 24, 0.018, 8), plana(color('c-h'))), 15);
      if (d.recto) d.recto.slice(1).forEach((p, i) => raya(V(d.recto[i]), V(p), 0.016, tinta, 16));
      // Las medidas se ven a través de los objetos, y sus rótulos también: al girar quedaban detrás del vidrio o de la
      // figura y el kit los atenuaba hasta no leerse (auditoría del 22 dic). Esta opacidad gana a la clase «tapado».
      const claro = el => { if (el && el.style) el.style.opacity = '1'; return el; };
      const rotulos = lista(d.rotulos).map(r => { const pos = V(r.en); return { pos, el: claro(h.etiqueta(pos, r.texto, r.color ? { color: r.color } : {})) }; });
      // Aviso de la vista desde atrás: ahí la derecha y la izquierda se cruzan y una recta que sube parece bajar.
      const aviso = claro(h.etiqueta(V([0, 0, 0]), ATRAS, {}));
      if (aviso && aviso.style) aviso.style.visibility = 'hidden';
      // Antes de cada cuadro, también al girar con el dedo: se esconde el fondo si se mira desde atrás y se separan los
      // rótulos que se pisarían.
      const piso = grupo.children[0];
      piso.frustumCulled = false;
      piso.onBeforeRender = (r, _, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const deFrente = grupo.worldToLocal(camara.position.clone()).z > 0;
        deAtras.forEach(o => { o.visible = deFrente; });
        // El aviso va arriba, al centro del cuadro, y solo se ve mirando desde atrás.
        if (aviso && aviso.style) { aviso.style.visibility = deFrente ? 'hidden' : 'visible'; h.moverEtiqueta(aviso, grupo.worldToLocal(new T.Vector3(0, 0.84, 0.5).unproject(camara))); }
        const nd = [], cs = rotulos.map((q, i) => {
          if (!q.w) { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }
          const v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(q.w / 2 + 2, Math.min(W - q.w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(q.h / 2 + 2, Math.min(H - q.h / 2 - 2, (1 - v.y) / 2 * H)), w: q.w, h: q.h };
        });
        separar(cs).forEach((y, i) => {
          const q = rotulos[i]; if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(q.el, q.pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(q.el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = { moviles };
      SPEC.mover(T, grupo, d);
      return { tocables: moviles.filter(g => g.userData.texto), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      lista(d.moviles).forEach((w, i) => { const g = q.moviles[i]; if (!g) return; g.position.set(...aEsc(d, w.en)); g.rotation.z = rad(w.giro || 0); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'trig-pendiente-3d', dibujar, alt, montar, girar, forma, mallas, separar, OBJ, VAR, ATRAS };
});
