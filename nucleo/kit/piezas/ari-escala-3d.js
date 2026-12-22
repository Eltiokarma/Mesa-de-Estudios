/*
 * Pieza «ari-escala-3d» (Mesa 8, 22 dic 2026; docs/3d.md): dibuja en 3D las escenas de nucleo/escalas3d.js, un objeto y
 * su copia en otro tamaño, con las tres medidas de cada uno. No calcula nada (regla 1).
 *
 * datos = { caso, vista, centro, escala, distancia, alt, cuerpos, lineas, cotas, nombres } (ver el motor).
 * Colores: naranja (c-o) las medidas de la copia, los antecedentes; turquesa (c-i) las del otro objeto, los consecuentes.
 * Los objetos van en tonos apagados, de prueba, armados con código. Antes de cada
 * cuadro, las líneas de medida pasan al lado que mira la cámara y los rótulos se separan.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e' };
  const OBJ = {
    muro: '#e6d8bd', muroClaro: '#f3e9d4', teja: '#b98270', puerta: '#5b4a42', vidrio: '#7f9bb0', plaza: '#c5cfb4', hoja: '#7fa871', tronco: '#80664f',
    ropa: '#5f6f8c', piel: '#d9ab86', madera: '#d3b48c', maderaOsc: '#a98763', piso: '#cdbfae', azul: '#7c90ad', crema: '#eee3cb', ladrillo: '#b98a7c', gris: '#8b8f98',
    carton: '#e5cd8f', lija: '#6d5a50', etiqueta: '#f8f1e0', palito: '#d9b98a', cabeza: '#a8584c', arcilla: '#bcc2c7', linea: '#5d666e',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => p.map((v, i) => (v - d.centro[i]) * d.escala);
  const alt = d => d.alt || 'Un objeto y su copia en otro tamaño, en 3D.';
  function girar(p, giro, inc) {
    const a = (giro || 0) * Math.PI / 180, b = (inc || 0) * Math.PI / 180;
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // Dónde va la línea de una medida según el giro (en grados): el ancho (eje 0), en el piso, adelante o atrás; el fondo
  // (eje 2), en el piso, a un costado; el alto (eje 1), en la esquina que queda más a la derecha. Devuelve { de, a, rot }.
  function ubicar(c, giro) {
    const g = (giro || 0) * Math.PI / 180, s = 0.7, y = 0.06, [x0, y0, z0] = c.esq, [x1, y1, z1] = c.esq.map((v, i) => v + c.tam[i]);
    if (c.eje === 0) { const z = Math.cos(g) >= -1e-9 ? z1 + s : z0 - s, m = z > z1 ? 0.9 : -0.9; return { de: [x0, y, z], a: [x1, y, z], rot: [(x0 + x1) / 2, y, z + m] }; }
    if (c.eje === 2) { const x = Math.sin(g) >= -1e-9 ? x0 - s : x1 + s, m = x < x0 ? -0.6 : 0.6; return { de: [x, y, z0], a: [x, y, z1], rot: [x + m, y, (z0 + z1) / 2] }; }
    const der = Math.cos(g) >= 0 ? 1 : -1, del = Math.sin(g) >= -1e-9 ? 1 : -1, d = s * Math.SQRT1_2;
    const x = der > 0 ? x1 + d : x0 - d, z = del > 0 ? z1 + d : z0 - d;
    return { de: [x, y0, z], a: [x, y1, z], rot: [x + der * 0.4, (y0 + y1) / 2, z + del * 0.4] };
  }

  // Separa los rótulos que se pisan (cajas con centro x, y, ancho w y alto h) por el lado que menos los mueve, sin salir
  // del lienzo. Devuelve los centros nuevos.
  function separar(cajas, W, H) {
    const P = cajas.map(c => ({ x: c.x, y: c.y, w: c.w, h: c.h }));
    const dentro = q => { q.x = Math.max(q.w / 2 + 2, Math.min(W - q.w / 2 - 2, q.x)); q.y = Math.max(q.h / 2 + 2, Math.min(H - q.h / 2 - 2, q.y)); };
    P.forEach(dentro);
    for (let v = 0; v < 60; v++) {
      let choca = false;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j], dx = (a.w + b.w) / 2 + 3 - Math.abs(a.x - b.x), dy = (a.h + b.h) / 2 + 2 - Math.abs(a.y - b.y);
        if (dx <= 0.01 || dy <= 0.01) continue;
        choca = true;
        if (dy <= dx || v > 30) { const s = a.y <= b.y ? 1 : -1; a.y -= s * dy / 2; b.y += s * dy / 2; }
        else { const s = a.x <= b.x ? 1 : -1; a.x -= s * dx / 2; b.x += s * dx / 2; }
        dentro(a); dentro(b);
      }
      if (!choca) break;
    }
    return P;
  }

  // ---------- Respaldo plano: la silueta de cada cuerpo, de atrás hacia adelante ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const vuelta = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6) / 2, Math.sin(i * Math.PI / 6) / 2]);
  const M = [-0.5, 0.5];
  const PUNTOS = {
    caja: M.flatMap(x => M.flatMap(y => M.map(z => [x, y, z]))),
    cil: vuelta.flatMap(([x, z]) => M.map(y => [x, y, z])), cilz: vuelta.flatMap(([x, y]) => M.map(z => [x, y, z])),
    esf: vuelta.flatMap(([a, b]) => [[a, b, 0], [a, 0, b], [0, a, b]]),
    prisma: M.flatMap(z => [[-0.5, -0.5, z], [0.5, -0.5, z], [0, 0.5, z]]),
    piramide: [...M.flatMap(x => M.map(z => [x, -0.5, z])), [0, 0.5, 0]],
  };
  function silueta(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const media = Q => { const s = []; for (const p of Q) { while (s.length >= 2 && cruz(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
    return media(P).concat(media(P.reverse()));
  }
  function dibujar(d) {
    const W = 320, H = 280, E = 50, v = d.vista || {}, gira = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = q => [W / 2 + q[0] * E, H / 2 - q[1] * E];
    const formas = lista(d.cuerpos).flatMap((c, k) => lista(c.copias || [[0, 0, 0]]).map(s => {
      const en = c.en.map((x, i) => x + s[i]), z = gira(en)[2] - (c.en[1] < 0 ? 50 : 0);
      return { c, z: z + k * 1e-4, pts: silueta(PUNTOS[c.tipo].map(b => p2(gira(b.map((x, i) => en[i] + x * c.tam[i]))))) };
    })).sort((a, b) => a.z - b.z)
      .map(({ c, pts }) => `<polygon data-prueba="1" points="${pts.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ')}" fill="${OBJ[c.mat]}"${c.opaco ? ` fill-opacity="${c.opaco}"` : ''} stroke="currentColor" stroke-opacity="0.35" stroke-width="0.6"/>`);
    const linea = (a, b, col, g) => { const [p, q] = [p2(gira(a)), p2(gira(b))]; return `<line x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(q[0])}" y2="${n1(q[1])}" stroke="${col}" stroke-width="${g}"/>`; };
    const sitios = lista(d.cotas).map(c => ubicar(c, v.giro)), cotas = lista(d.cotas).map((c, i) => linea(sitios[i].de, sitios[i].a, `var(--${c.color}, ${VAR[c.color]})`, 2.4));
    const rot = [...lista(d.nombres), ...lista(d.cotas).map((c, i) => ({ en: sitios[i].rot, texto: c.texto, color: c.color }))], ps = separar(rot.map(r => { const [x, y] = p2(gira(r.en)); return { x, y, w: r.texto.length * 7, h: 14 }; }), W, H);
    const textos = rot.map((r, i) => `<text x="${n1(ps[i].x)}" y="${n1(ps[i].y + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--${r.color}, ${VAR[r.color]})">${esc(r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${formas.join('')}${cotas.join('')}${textos.join('')}</svg>`;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.caso,
    distancia: d => d.distancia || 9,
    construir(T, grupo, d, e, h) {
      const k = d.escala, V = p => new T.Vector3(...aEsc(d, p)), mat4 = new T.Matrix4(), q0 = new T.Quaternion();
      const plana = g => { const s = g.toNonIndexed(); s.computeVertexNormals(); return s; };
      const GEO = {
        caja: () => new T.BoxGeometry(1, 1, 1), cil: () => new T.CylinderGeometry(0.5, 0.5, 1, h.SEG), esf: () => new T.SphereGeometry(0.5, h.SEG, 12),
        cilz: c => { const g = new T.CylinderGeometry(0.5, 0.5, 1, c.copias ? 8 : h.SEG); g.rotateX(Math.PI / 2); return g; },
        piramide: () => { const g = new T.ConeGeometry(Math.SQRT1_2, 1, 4); g.rotateY(Math.PI / 4); return plana(g); },
        prisma: () => { const s = new T.Shape(); s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0, 0.5); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; },
      };
      // Varias copias de la misma forma, en una sola malla.
      const juntas = (geo, material, xs) => {
        const m = new T.InstancedMesh(geo, material, xs.length);
        xs.forEach((x, i) => m.setMatrixAt(i, mat4.compose(x.en, q0, x.tam)));
        m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.computeBoundingBox(); grupo.add(m); return m;
      };
      let primera = null;
      lista(d.cuerpos).forEach(c => {
        const material = h.material(OBJ[c.mat], c.opaco ? { transparent: true, opacity: c.opaco, depthWrite: false } : undefined), tam = new T.Vector3(...c.tam.map(x => x * k));
        let m;
        if (c.copias) m = juntas(GEO[c.tipo](c), material, c.copias.map(s => ({ en: V(c.en.map((x, i) => x + s[i])), tam })));
        else { m = new T.Mesh(GEO[c.tipo](c), material); m.position.copy(V(c.en)); m.scale.copy(tam); grupo.add(m); }
        if (c.opaco) m.renderOrder = 5;
        if (c.en[1] < 0) m.raycast = () => {};       // el piso no tapa los rótulos que se apoyan en él
        if (!primera) { primera = m; m.renderOrder = -2; }     // se dibuja antes que las líneas de medida: ahí se ubican
      });
      lista(d.lineas).forEach(l => {
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(l.tramos.flatMap(s => s.flatMap(p => aEsc(d, p))), 3));
        grupo.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: new T.Color(OBJ[l.mat]) })));
      });
      // Líneas de medida: una barra delgada con un tope en cada punta; cada una es una malla que se mueve entera.
      const r = 0.035, medidas = lista(d.cotas).map(c => {
        const largo = c.tam[c.eje] * k, mitad = [0, 0, 0], barra = [r, r, r], tope = [r, r, r];
        mitad[c.eje] = largo / 2; barra[c.eje] = largo; tope[c.eje === 0 ? 2 : 0] = r * 6;
        const m = juntas(new T.BoxGeometry(1, 1, 1), h.material(h.varCss(`--${c.color}`, VAR[c.color])),
          [{ en: new T.Vector3(), tam: new T.Vector3(...barra) }, ...[-1, 1].map(q => ({ en: new T.Vector3(...mitad.map(v => q * v)), tam: new T.Vector3(...tope) }))]);
        m.frustumCulled = false; m.raycast = () => {};
        return m;
      });
      const rotulos = [...lista(d.nombres), ...lista(d.cotas)].map(q => ({ pos: V(q.en || q.esq), el: h.etiqueta(V(q.en || q.esq), q.texto, { color: q.color }) }));
      const colocar = giro => medidas.forEach((m, i) => {
        const q = ubicar(d.cotas[i], giro);
        m.position.copy(V(q.de.map((v, j) => (v + q.a[j]) / 2))); m.updateMatrixWorld(true);
        rotulos[i + lista(d.nombres).length].pos.copy(V(q.rot));
      });
      colocar(d.vista.giro);
      if (primera) primera.onBeforeRender = (rr, esc3, camara) => {
        const W = rr.domElement.clientWidth, H = rr.domElement.clientHeight; if (!W || !H) return;
        colocar(grupo.rotation.y * 180 / Math.PI);
        const nd = rotulos.map(q => grupo.localToWorld(q.pos.clone()).project(camara));
        separar(rotulos.map((q, i) => ({ x: (nd[i].x + 1) / 2 * W, y: (1 - nd[i].y) / 2 * H, w: q.el.offsetWidth, h: q.el.offsetHeight })), W, H)
          .forEach((p, i) => { nd[i].x = 2 * p.x / W - 1; nd[i].y = 1 - 2 * p.y / H; h.moverEtiqueta(rotulos[i].el, grupo.worldToLocal(nd[i].unproject(camara))); });
      };
      return { tocables: [], aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'ari-escala-3d', dibujar, alt, montar, girar, separar, ubicar, OBJ, VAR };
});
