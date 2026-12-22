/*
 * Pieza «rm-grafico-3d» (Mesa 8, 22 dic 2026; docs/3d.md): dibuja en 3D las escenas de nucleo/graficos3d.js. No calcula
 * nada (regla 1): recibe cuerpos ya ubicados y los arma y los rotula. El formato de `datos` está en ese motor.
 * Los objetos son de prueba, armados con código. Los rótulos se separan en cada cuadro, también al girar con el dedo.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c' };
  const OBJ = {
    patio: '#b9b3a8', linea: '#e9dfc4', madera: '#c29a6c', papel: '#d9d3c4', plato: '#d5dbe2', masa: '#d9b27c', crema: '#f6ecd8', fresa: '#d98a94', coco: '#cfd8dc', lucuma: '#e2c26a',
    carton: '#c8a77a', cinta: '#e8dcc0', corte: '#4b3a2c', casilla: '#e6dccb', pan: '#d2ab74', jugo: '#e3c866', fruta: '#a9b98a',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => { const k = d.escala || 0.4, c = d.centro || [0, 0, 0]; return p.map((v, i) => (v - c[i]) * k); };
  function girar(p, giro, inc) {
    const a = (giro || 0) * Math.PI / 180, b = (inc || 0) * Math.PI / 180;
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un gráfico con volumen: se gira con el dedo.';

  // Mueve los rótulos que se pisan (cajas con centro x, y, ancho w y alto h) lo menos posible, hacia arriba o hacia abajo,
  // sin salir de 0 a H, y devuelve la nueva y de cada uno. Empieza por los de abajo, que son los más cercanos: así el que
  // se corre es el de atrás, y sube en vez de caer sobre lo que tiene delante.
  function separar(cajas, H) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const c = cajas[i], choca = v => puestos.some(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 2 && Math.abs(y[q] - v) < (cajas[q].h + c.h) / 2 + 1.5);
      const sitios = [c.y, ...puestos.flatMap(q => [-1, 1].map(s => y[q] + s * ((cajas[q].h + c.h) / 2 + 2)))].filter(v => !H || (v >= c.h / 2 && v <= H - c.h / 2));
      const costo = v => (v > c.y ? 2.5 : 1) * Math.abs(v - c.y), v = sitios.sort((a, b) => costo(a) - costo(b)).find(s => !choca(s));   // bajar cuesta más: caería sobre su objeto
      if (v !== undefined) y[i] = v;
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano: la silueta de cada cuerpo, de atrás hacia adelante ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const vuelta = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8) / 2, Math.sin(i * Math.PI / 8) / 2]);
  const cubo = [-0.5, 0.5].flatMap(x => [-0.5, 0.5].flatMap(y => [-0.5, 0.5].map(z => [x, y, z])));
  function puntos(c) {
    const [w, a, f] = c.tam, [x, y, z] = c.en, mas = q => [x + q[0], y + q[1], z + q[2]];
    if (c.tipo === 'sector') { const N = 12, b = [[0, 0]]; for (let i = 0; i <= N; i++) { const t = c.a0 + (c.a1 - c.a0) * i / N; b.push([c.r * Math.sin(t), c.r * Math.cos(t)]); } return b.flatMap(q => [mas([q[0], 0, q[1]]), mas([q[0], a, q[1]])]); }
    if (c.tipo === 'pila') return cubo.map(q => mas([q[0] * w, (q[1] + 0.5) * a * c.n, q[2] * f]));
    const base = c.tipo === 'caja' ? cubo : c.tipo === 'cil' ? vuelta.flatMap(([p, q]) => [[p, -0.5, q], [p, 0.5, q]]) : vuelta.flatMap(([p, q]) => [[p, q, 0], [p, 0, q], [0, p, q]]);
    return base.map(q => mas([q[0] * w, q[1] * a, q[2] * f]));
  }
  function silueta(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const media = Q => { const s = []; for (const p of Q) { while (s.length >= 2 && cruz(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
    return media(P).concat(media(P.reverse()));
  }
  const centroDe = c => (c.tipo === 'sector' ? [c.en[0] + 2 * Math.sin((c.a0 + c.a1) / 2), c.en[1], c.en[2] + 2 * Math.cos((c.a0 + c.a1) / 2)] : c.en);
  const FONDO = /^(patio|linea|mesa|pie|plato|piso|tablero|esquina)/;
  function dibujar(d) {
    const W = 320, H = 300, v = d.vista || {}, D = d.distancia || 8, F = H / 2 / Math.tan(17.5 * Math.PI / 180);
    const gira = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = q => { const s = F / (D - q[2]); return [W / 2 + q[0] * s, H / 2 - q[1] * s]; };
    const col = c => (c.color ? `var(--${c.color}, ${VAR[c.color]})` : OBJ[c.mat] || OBJ.madera);
    const formas = lista(d.cuerpos).map((c, i) => ({ c, o: FONDO.test(c.id) ? -100 + i / 100 : gira(centroDe(c))[2] + c.en[1] * 0.05, pts: silueta(puntos(c).map(p => p2(gira(p)))) })).sort((a, b) => a.o - b.o)
      .map(({ c, pts }) => `<polygon data-prueba="1" points="${pts.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ')}" fill="${col(c)}" stroke="currentColor" stroke-opacity="0.35" stroke-width="0.8"/>`);
    const rot = lista(d.rotulos).map(r => { const qs = (r.sitios || [r.en]).map(gira), nota = q => (r.elige === 'izquierda' ? -p2(q)[0] : r.elige === 'derecha' ? p2(q)[0] : q[2]), [x, y] = p2(qs.reduce((a, b) => (nota(b) > nota(a) ? b : a))), w = String(r.texto).length * 7 + 4; return { r, x: Math.max(w / 2, Math.min(W - w / 2, x)), y: Math.max(10, Math.min(H - 10, y)), w, h: 14 }; });
    const ys = separar(rot, H);
    const textos = rot.map((q, i) => `<text x="${n1(q.x)}" y="${n1(ys[i] + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="${q.r.color ? col(q.r) : 'currentColor'}" stroke="var(--card, #fff)" stroke-width="3" paint-order="stroke">${esc(q.r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${formas.join('')}${textos.join('')}</svg>`;
  }

  // ---------- En vivo ----------
  // Une varias cajas { en, tam, ry } en una sola malla: una pila de papel cuesta una malla, no ocho.
  function cajasJuntas(T, xs) {
    const pos = [], nor = [], idx = [];
    for (const q of xs) {
      const g = new T.BoxGeometry(...q.tam); g.rotateY(q.ry || 0); g.translate(...q.en);
      const b = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); idx.push(...Array.from(g.index.array, i => i + b)); g.dispose();
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setIndex(idx);
    return G;
  }
  function geometria(T, c, k, SEG) {
    const [w, a, f] = c.tam.map(x => x * k);
    if (c.tipo === 'caja') return new T.BoxGeometry(w, a, f);
    if (c.tipo === 'cil') { const g = new T.CylinderGeometry(0.5, 0.5, 1, SEG * 2); g.scale(w, a, f); return g; }
    if (c.tipo === 'esf') { const g = new T.SphereGeometry(0.5, 12, 8); g.scale(w, a, f); return g; }
    // Los pisos de una pila salen apenas girados, con una rendija entre ellos, para poder contarlos.
    if (c.tipo === 'pila') return cajasJuntas(T, Array.from({ length: c.n }, (_, i) => ({ en: [0, a * (i + 0.44), 0], tam: [w, a * 0.86, f], ry: i % 2 ? 0.05 : -0.05 })).concat([{ en: [0, a * c.n / 2 - a * 0.08, 0], tam: [w * 0.93, a * (c.n - 0.2), f * 0.93] }]));
    const s = new T.Shape(), N = Math.max(3, Math.ceil((c.a1 - c.a0) / 0.13)), r = c.r * k;
    s.moveTo(0, 0); for (let i = 0; i <= N; i++) { const t = c.a0 + (c.a1 - c.a0) * i / N; s.lineTo(r * Math.sin(t), -r * Math.cos(t)); } s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: a, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); return g;
  }
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista || { giro: -20, inclinacion: 20 },
    clave: d => d.caso,
    distancia: d => d.distancia || 8,
    construir(T, grupo, d, e, h) {
      const k = d.escala || 0.4, copetes = [];
      const poner = (g, c) => { const m = new T.Mesh(g, h.material(c.color ? h.varCss(`--${c.color}`, VAR[c.color]) : OBJ[c.mat] || OBJ.madera)); grupo.add(m); return m; };
      const rayo = new T.Raycaster(), cajas = [], porId = {}, columnas = [];
      let primera = null;
      for (const c of lista(d.cuerpos)) {
        // Los copetes de la torta son iguales: van en una sola malla.
        if (/^copete/.test(c.id)) { copetes.push(c); continue; }
        const m = poner(geometria(T, c, k, h.SEG), c); m.position.set(...aEsc(d, c.en)); primera = primera || m; if (c.id === 'antes' || c.id === 'ahora') { cajas.push(m); porId[c.id] = m; } if (/^col/.test(c.id)) columnas.push(m);
        // Las tajadas se apartan un poco del centro para que se vea dónde termina cada una.
        if (c.tipo === 'sector') { const t = (c.a0 + c.a1) / 2; m.position.x += 0.035 * Math.sin(t); m.position.z += 0.035 * Math.cos(t); }
      }
      if (copetes.length) {
        const g = geometria(T, copetes[0], k, h.SEG), I = new T.InstancedMesh(g, h.material(OBJ[copetes[0].mat]), copetes.length), M = new T.Matrix4();
        copetes.forEach((c, i) => { M.makeTranslation(...aEsc(d, c.en)); I.setMatrixAt(i, M); }); grupo.add(I);
      }
      const rotulos = lista(d.rotulos).map(r => { const pos = new T.Vector3(...aEsc(d, r.en)); return { pos, r, sitios: r.sitios ? r.sitios.map(q => new T.Vector3(...aEsc(d, q))) : null, el: h.etiqueta(pos, r.texto, r.color ? { color: r.color } : {}) }; });
      if (primera) primera.onBeforeRender = (r, escena, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight, nd = []; if (!W || !H) return;
        const ojo = camara.position, mundo = p => grupo.localToWorld(p.clone());
        // ¿Hay alguno de estos cuerpos entre el ojo y el punto p (en el mundo)?
        const tapado = (p, cuerpos) => { const hacia = p.clone().sub(ojo), lejos = hacia.length(); rayo.set(ojo, hacia.normalize()); rayo.far = lejos - 0.05; return rayo.intersectObjects(cuerpos, false).length > 0; };
        for (const q of rotulos) if (q.sitios) {
          const lado = { izquierda: -1, derecha: 1 }[q.r.elige], nota = p => (lado ? lado * mundo(p).project(camara).x : -mundo(p).distanceTo(ojo));
          q.pos = q.sitios.reduce((a, b) => (nota(b) > nota(a) ? b : a));
          // Una medida tapada por la otra caja se quita: encima de ella parecería suya. También si lo tapado es su caja.
          const suya = porId[q.r.de];
          q.oculto = tapado(mundo(q.pos), cajas) || (!!suya && tapado(suya.getWorldPosition(new T.Vector3()), cajas.filter(m => m !== suya))); q.el.style.visibility = q.oculto ? 'hidden' : '';
        }
        // En la tabla, el número de una columna que quedó detrás de otra se quita: flotaría sobre la de adelante.
        for (const q of rotulos) if (q.r.tapable) { q.oculto = tapado(mundo(q.pos), columnas); q.el.style.visibility = q.oculto ? 'hidden' : ''; }
        for (const q of rotulos) if (q.r.borde) { const { r: R, a } = q.r.borde; q.pos.set(...aEsc(d, [R * Math.sin(a), 1.3 - 0.6 * Math.cos(a + grupo.rotation.y), R * Math.cos(a)])); }
        const vis = rotulos.filter(q => !q.oculto), cs = vis.map((q, i) => {
          const w = q.el.offsetWidth, a = q.el.offsetHeight, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a };
        });
        separar(cs, H).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(vis[i].el, vis[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      return { tocables: [], aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'rm-grafico-3d', dibujar, alt, montar, girar, separar, OBJ, VAR };
});
