/*
 * Pieza «rm-trazo-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2, §6 y §7): una hormiga camina por las aristas de un cuerpo
 * macizo (dado, carpa, pirámide, farol o adorno). Las caras son opacas a propósito: los vértices de atrás, con su número
 * de aristas, y las aristas que faltan por recorrer solo se ven al girar. No calcula nada (regla 1): el cuerpo, el
 * recorrido y el lugar de la hormiga vienen de nucleo/trazos3d.js.
 *
 * datos = Trazos3D.escena(...) → { caso, K: cuerpo, r: recorrido, inicio: índice, hormiga, alt }
 * Colores de la unidad (regla 4): vértice con número impar rojo (c-h), par verde (c-d), arista recorrida turquesa (c-i),
 * arista repetida naranja (c-o, y más gruesa). Sin recorrer, gris. El vértice de partida lleva la bola más grande.
 * El adorno cuelga de un hilo; el farol se para sobre un pie y lleva tapa con asa, para que no se confundan.
 * Los objetos son de prueba, armados con código (data-prueba en el respaldo).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const M = nodo ? require('../../trazos3d.js') : root.Trazos3D;
  const api = fabrica(Kit, M);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, M) {
  'use strict';
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c' };
  // [claro, oscuro]: en tema oscuro las variables son claras, así que las caras se oscurecen para que resalten.
  const OBJ = {
    dado: ['#f5f0e6', '#4a4553'], carpa: ['#cfd6e6', '#3f475c'], piramide: ['#ecdcb4', '#5a4d38'], farol: ['#f6dfd6', '#5c4450'], adorno: ['#d5e4ef', '#3d4d5e'],
    pinta: ['#4b4453', '#d9d2e0'], puerta: ['#6d7590', '#1f2433'], hueco: ['#8a7550', '#2b2418'], dibujo: ['#e3bdb0', '#7a5c6a'], destello: ['#b4cde0', '#58708a'],
    arista: ['#8f8896', '#8d8798'], mesa: ['#cdb08a', '#6b5844'], pasto: ['#b3cd98', '#4d6140'], arena: ['#e5d2a3', '#77684a'], hilo: ['#7d7484', '#b8b0c0'],
    hormiga: ['#4a2f22', '#e0b08c'], lena: ['#8a6a4c', '#a88462'], piedra: ['#cdbb92', '#8c7c5c'], borrador: ['#d8a9b4', '#8f6570'], lapiz: ['#d9c26a', '#a8954c'], metal: ['#5d5466', '#a79fb3'],
  };
  const suma = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), resta = (a, b) => suma(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const alt = d => d.alt;
  const GROSOR = 0.045, colorV = (d, i) => (d.K.grados[i] % 2 ? 'c-h' : 'c-d');
  // Solo llevan letra los vértices desde donde se puede empezar (M.DESDE); los demás muestran su número a secas.
  const texto = (d, i) => (i < M.DESDE.length ? `${d.K.letras[i]}: ` : '') + d.K.grados[i];
  const sinPiso = d => d.K.apoyo === 'hilo' || d.K.apoyo === 'pie';
  const baja = d => Math.min(...d.K.vertices.map(p => p[1]));
  // El rótulo va un poco hacia afuera del vértice; sobre el piso, solo hacia el costado. En el farol, las dos puntas
  // tienen encima el asa y debajo el pie: su rótulo va al costado.
  const lugar = (d, i) => { const p = d.K.vertices[i];
    if (d.K.apoyo === 'pie' && Math.hypot(p[0], p[2]) < 1e-9) return suma(p, [0.42, Math.sign(p[1]) * 0.1, 0.2]);
    return suma(p, unit([p[0], sinPiso(d) || p[1] > 0 ? p[1] : 0, p[2]]), 0.36); };
  const queCaras = K => K.caras.map(f => ({ f, n: M.normal(K, f) }));

  // ---------- Dibujos de cada cara (puntos del dado, puerta, adornos): polígonos planos pegados a la cara ----------
  const adornos = {};
  function dibujos(K) {
    if (adornos[K.id]) return adornos[K.id];
    const out = [];
    const disco = (c, ex, ey, r, n = 14, fase = 0) => Array.from({ length: n }, (_, k) => { const a = fase + 2 * Math.PI * k / n; return suma(suma(c, ex, r * Math.cos(a)), ey, r * Math.sin(a)); });
    queCaras(K).forEach(({ f, n }, i) => {
      const V = f.map(v => K.vertices[v]), c = V.reduce((a, b) => suma(a, b), [0, 0, 0]).map(x => x / V.length), en = p => suma(p, n, 0.012);
      const ex = unit(resta(V[1], V[0])), ey = cruz(n, ex);
      if (K.id === 'dado') {
        const m = 0.5, P = { 1: [[0, 0]], 2: [[-m, -m], [m, m]], 3: [[-m, -m], [0, 0], [m, m]], 4: [[-m, -m], [m, -m], [-m, m], [m, m]], 6: [[-m, -m], [m, -m], [-m, 0], [m, 0], [-m, m], [m, m]] };
        P[5] = P[4].concat([[0, 0]]);
        // Caras opuestas suman 7: frente 1 y atrás 6, derecha 2 e izquierda 5, arriba 3 y abajo 4.
        for (const [x, y] of P[[1, 2, 6, 5, 3, 4][i]]) out.push({ mat: 'pinta', n, pts: disco(en(suma(suma(c, ex, x), ey, y)), ex, ey, 0.15) });
      } else if (K.id === 'carpa' && i === 0) {
        const a = suma(c, ey, -0.577 + 0.03);
        out.push({ mat: 'puerta', n, pts: [suma(a, ex, -0.38), suma(a, ex, 0.38), suma(a, ey, 1.15)].map(en) });
      } else if (K.id === 'piramide' && i === 0) {
        const a = suma(c, ey, -0.577 + 0.03);
        out.push({ mat: 'hueco', n, pts: [suma(a, ex, -0.2), suma(a, ex, 0.2), suma(suma(a, ex, 0.14), ey, 0.42), suma(suma(a, ex, -0.14), ey, 0.42)].map(en) });
      } else if (K.id === 'farol') out.push({ mat: 'dibujo', n, pts: disco(en(c), ex, ey, 0.3, 18) });
      else if (K.id === 'adorno') out.push({ mat: 'destello', n, pts: disco(en(c), ex, ey, 0.34, 3, Math.PI / 2) });
    });
    return (adornos[K.id] = out);
  }

  // Aparta los rótulos que se pisan (cajas con centro x, y, ancho w y alto h); devuelve la nueva y de cada uno.
  function separar(cs) {
    const y = cs.map(c => c.y), puestos = [];
    cs.map((c, i) => i).sort((a, b) => cs[b].y - cs[a].y || a - b).forEach(i => {
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cs[q].x - cs[i].x) < (cs[q].w + cs[i].w) / 2 + 2 && Math.abs(y[q] - y[i]) < (cs[q].h + cs[i].h) / 2 + 1);
        if (j === undefined) break;
        y[i] = y[j] - (cs[j].h + cs[i].h) / 2 - 2;
      }
      puestos.push(i);
    });
    return y;
  }
  // Un vértice se ve si alguna de sus caras mira a la cámara (`hacia`: del punto a la cámara).
  const seVe = (K, i, hacia) => queCaras(K).some(({ f, n }) => f.includes(i) && dot(n, hacia(K.vertices[i])) > 1e-6);

  // Lo recorrido hasta ahora: por cada paso empezado, su tramo.
  function tramos(d) {
    const { r, hormiga: q, K } = d;
    return r.pasos.slice(0, q.k + 1).map((p, k) => ({ arista: p.arista, repite: p.repite, de: K.vertices[p.de], a: k === q.k ? q.en : K.vertices[p.a] }))
      .filter(t => Math.hypot(...resta(t.a, t.de)) > 1e-6);
  }

  // ---------- Respaldo plano ----------
  function girar(p, giro, inc) {
    const a = giro * Math.PI / 180, b = inc * Math.PI / 180, x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  function dibujar(d) {
    const K = d.K, W = 320, H = 280, E = 62, v = K.vista, g = p => girar(p, v.giro, v.inclinacion), n1 = x => Math.round(x * 10) / 10;
    const p2 = p => { const q = g(p); return [n1(W / 2 + q[0] * E), n1(H / 2 - q[1] * E)]; }, pol = ps => ps.map(p => p2(p).join(',')).join(' ');
    const mira = n => g(n)[2] > 1e-6, col = (c, o) => `var(--${c}, ${o || VAR[c]})`;
    const vistas = K.aristas.map((a, e) => queCaras(K).some(({ f, n }) => a.every(i => f.includes(i)) && mira(n)));
    const linea = (de, a, trazo, ancho, extra = '') => { const [x1, y1] = p2(de), [x2, y2] = p2(a); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${trazo}" stroke-width="${ancho}" stroke-linecap="round"${extra}/>`; };
    const out = [];
    K.aristas.forEach(([i, j], e) => { if (!vistas[e]) out.push(linea(K.vertices[i], K.vertices[j], 'currentColor', 1, ' stroke-dasharray="3 5" stroke-opacity="0.5"')); });
    queCaras(K).forEach(({ f, n }) => { if (mira(n)) out.push(`<polygon data-prueba="1" points="${pol(f.map(i => K.vertices[i]))}" fill="${OBJ[K.id][0]}" fill-opacity="0.85"/>`); });
    dibujos(K).forEach(x => { if (mira(x.n)) out.push(`<polygon data-prueba="1" points="${pol(x.pts)}" fill="${OBJ[x.mat][0]}"/>`); });
    K.aristas.forEach(([i, j], e) => { if (vistas[e]) out.push(linea(K.vertices[i], K.vertices[j], OBJ.arista[0], 2)); });
    const ts = tramos(d);
    for (const t of ts.filter(x => !x.repite).concat(ts.filter(x => x.repite))) out.push(linea(t.de, t.a, col(t.repite ? 'c-o' : 'c-i'), t.repite ? 7 : 4, vistas[t.arista] ? '' : ' stroke-opacity="0.3"'));
    const ve = K.vertices.map((_, i) => queCaras(K).some(({ f, n }) => f.includes(i) && mira(n)));
    K.vertices.forEach((p, i) => { const [x, y] = p2(p); out.push(`<circle cx="${x}" cy="${y}" r="${i === d.inicio ? 7 : 4.5}" fill="${col(colorV(d, i))}"${ve[i] ? '' : ' fill-opacity="0.35"'}/>`); });
    const [hx, hy] = p2(d.hormiga.en); out.push(`<circle data-prueba="1" cx="${hx}" cy="${hy}" r="5.5" fill="currentColor"/>`);
    const rot = K.vertices.map((_, i) => i).filter(i => ve[i]).map(i => { const [x, y] = p2(lugar(d, i)); return { i, x: Math.max(16, Math.min(W - 16, x)), y: Math.max(12, Math.min(H - 6, y + 4)), w: 26, h: 13 }; });
    separar(rot).forEach((y, k) => out.push(`<text x="${n1(rot[k].x)}" y="${n1(y)}" text-anchor="middle" font-size="13" font-weight="700" fill="${col(colorV(d, rot[k].i))}">${texto(d, rot[k].i)}</text>`));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt(d)} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.K.vista,
    clave: d => d.caso,
    distancia: d => ({ dado: 8, carpa: 7.8, piramide: 7, farol: 8.8, adorno: 7.6 })[d.caso],
    forma: d => d.caso,
    construir(T, grupo, d, e, h) {
      const K = d.K, osc = h.oscuro(), tono = n => OBJ[n][osc ? 1 : 0], V = p => new T.Vector3(...p), arriba = new T.Vector3(0, 1, 0);
      const v = c => h.varCss(`--${c}`, VAR[c]);
      const malla = (polis, color, extra) => {
        const tri = []; for (const q of polis) for (let k = 1; k + 1 < q.length; k++) tri.push(...q[0], ...q[k], ...q[k + 1]);
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(tri, 3)); geo.computeVertexNormals();
        const m = new T.Mesh(geo, h.material(color, extra)); grupo.add(m); return m;
      };
      malla(K.caras.map(f => f.map(i => K.vertices[i])), tono(K.id));
      const porMat = {}; for (const x of dibujos(K)) (porMat[x.mat] = porMat[x.mat] || []).push(x.pts);
      for (const [mat, ps] of Object.entries(porMat)) malla(ps, tono(mat));
      // Aristas: cilindros de largo 1 que se estiran entre dos puntos.
      const cil = new T.CylinderGeometry(1, 1, 1, 10);
      const tubo = (r, color) => { const m = new T.Mesh(cil, h.material(color)); m.userData.r = r; grupo.add(m); return m; };
      const estirar = (m, a, b) => { const w = V(b).sub(V(a)), L = w.length(); m.visible = L > 1e-4; if (!m.visible) return; m.position.copy(V(a)).addScaledVector(w, 0.5); m.quaternion.setFromUnitVectors(arriba, w.clone().normalize()); m.scale.set(m.userData.r, L, m.userData.r); };
      K.aristas.forEach(([i, j]) => estirar(tubo(GROSOR * 0.8, tono('arista')), K.vertices[i], K.vertices[j]));
      const pasadas = K.aristas.map(() => tubo(GROSOR * 1.15, v('c-i'))), repes = [0, 1, 2].map(() => tubo(GROSOR * 1.8, v('c-o')));
      const bolas = K.vertices.map((p, i) => { const m = new T.Mesh(new T.SphereGeometry(0.1, 16, 12), h.material(v(colorV(d, i)))); m.position.copy(V(p)); grupo.add(m); return m; });
      // La hormiga mira hacia +x y tiene el lomo hacia +y.
      const bicho = new T.Group(), piel = tono('hormiga');
      const bola = (x, y, r, sx) => { const m = new T.Mesh(new T.SphereGeometry(r, 14, 10), h.material(piel)); m.position.set(x, y, 0); m.scale.set(sx, 0.9, 0.95); bicho.add(m); };
      bola(-0.2, 0.15, 0.115, 1.35); bola(0, 0.13, 0.07, 1.4); bola(0.17, 0.16, 0.085, 1.1);
      const huesos = [];
      for (const z of [-1, 1]) {
        for (const [x, dx] of [[0.06, 0.13], [0, 0], [-0.06, -0.14]]) { const c = [x + dx * 0.6, 0.2, z * 0.14]; huesos.push([[x, 0.12, z * 0.03], c], [c, [x + dx, 0.02, z * 0.24]]); }
        huesos.push([[0.22, 0.2, z * 0.03], [0.36, 0.27, z * 0.09]]);
      }
      const patas = new T.InstancedMesh(new T.CylinderGeometry(0.014, 0.014, 1, 6), h.material(piel), huesos.length);
      huesos.forEach(([a, b], k) => { const w = V(b).sub(V(a)), L = w.length(); patas.setMatrixAt(k, new T.Matrix4().compose(V(a).addScaledVector(w, 0.5), new T.Quaternion().setFromUnitVectors(arriba, w.normalize()), new T.Vector3(1, L, 1))); });
      bicho.add(patas); grupo.add(bicho);
      // El lugar: un piso bajo el cuerpo (con dos objetos bajos al borde) o el hilo del que cuelga.
      const piso = new T.Group(), y0 = baja(d) - 0.07;
      const pieza = (geo, mat, p, rot) => { const m = new T.Mesh(geo, h.material(tono(mat))); m.position.set(...p); if (rot) m.rotation.set(...rot); piso.add(m); return m; };
      if (!sinPiso(d)) {
        pieza(new T.CylinderGeometry(2.35, 2.35, 0.1, 40), K.apoyo, [0, y0 - 0.05, 0]);
        if (d.caso === 'dado') { pieza(new T.CylinderGeometry(0.06, 0.06, 1.5, 6), 'lapiz', [-0.55, y0 + 0.06, 1.75], [0, 0.12, Math.PI / 2]); pieza(new T.CylinderGeometry(0.06, 0, 0.18, 6), 'pinta', [-1.38, y0 + 0.06, 1.85], [0, 0.12, -Math.PI / 2]); pieza(new T.BoxGeometry(0.5, 0.18, 0.3), 'borrador', [1.75, y0 + 0.09, 0.9], [0, 0.7, 0]); }
        if (d.caso === 'carpa') { for (const a of [0.5, -0.5, 1.57]) pieza(new T.CylinderGeometry(0.06, 0.06, 0.7, 8), 'lena', [1.75, y0 + 0.08, 0.35], [0, a, Math.PI / 2]); [[-1.5, 1.35], [-1.7, -0.9], [1.6, -1.1]].forEach(([x, z]) => pieza(new T.SphereGeometry(0.2, 10, 8), 'pasto', [x, y0 + 0.05, z])); }
        if (d.caso === 'piramide') { [[1.65, 0.75, 0.32], [1.95, 0.35, 0.22], [-1.75, -0.6, 0.28]].forEach(([x, z, s]) => pieza(new T.BoxGeometry(s, s * 0.8, s), 'piedra', [x, y0 + s * 0.4, z], [0, x, 0])); }
      } else {
        const alto = Math.max(...K.vertices.map(p => p[1])), hondo = baja(d);
        if (d.caso === 'farol') {
          // El farol no cuelga: se para sobre un pie con base y arriba lleva una tapa con asa, para que no se confunda con el adorno.
          pieza(new T.CylinderGeometry(0.05, 0.05, 0.5, 8), 'metal', [0, hondo - 0.25, 0]);
          pieza(new T.CylinderGeometry(0.5, 0.58, 0.12, 24), 'metal', [0, hondo - 0.56, 0]);
          pieza(new T.CylinderGeometry(0.05, 0.05, 0.42, 8), 'metal', [0, alto + 0.21, 0]);
          pieza(new T.ConeGeometry(0.34, 0.2, 16), 'metal', [0, alto + 0.5, 0]);
          pieza(new T.TorusGeometry(0.2, 0.035, 8, 20), 'metal', [0, alto + 0.8, 0]);
        } else {
          pieza(new T.CylinderGeometry(0.018, 0.018, 2.2, 6), 'hilo', [0, alto + 1.2, 0]);
          pieza(new T.CylinderGeometry(0.11, 0.11, 0.14, 12), 'hilo', [0, alto + 0.12, 0]);
        }
      }
      grupo.add(piso);
      // Ni la hormiga ni el lugar atenúan los rótulos (la base lo decide con un rayo); el piso solo, y mientras se ve.
      const rayo = T.Mesh.prototype.raycast;
      bicho.traverse(o => { o.raycast = () => {}; });
      piso.traverse(o => { o.raycast = sinPiso(d) ? () => {} : function (...a) { if (piso.visible && this.isMesh) rayo.apply(this, a); }; });
      const rotulos = K.vertices.map((_, i) => { const pos = V(lugar(d, i)); return { i, pos, el: h.etiqueta(pos, texto(d, i), { color: colorV(d, i) }) }; });
      grupo.children[0].onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const ojo = grupo.worldToLocal(camara.position.clone()).toArray(), hacia = p => resta(ojo, p);
        // Desde abajo, el piso se quita para que no tape el cuerpo (el hilo se queda).
        if (!sinPiso(d)) piso.visible = ojo[1] > y0;
        const vis = [];
        for (const q of rotulos) { const ve = seVe(K, q.i, hacia); q.el.style.visibility = ve ? '' : 'hidden'; if (ve) vis.push(q); }
        const nd = [], cs = vis.map((q, k) => {
          const w = q.el.offsetWidth, a = q.el.offsetHeight, p = nd[k] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (p.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - p.y) / 2 * H)), w, h: a };
        });
        separar(cs).forEach((y, k) => {
          if (Math.abs(y - cs[k].y) < 0.5) { h.moverEtiqueta(vis[k].el, vis[k].pos); return; }
          nd[k].y = 1 - 2 * y / H; h.moverEtiqueta(vis[k].el, grupo.worldToLocal(nd[k].unproject(camara)));
        });
      };
      grupo.userData.vivos = { pasadas, repes, bolas, bicho, patas, estirar };
      SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      const ts = tramos(d);
      q.pasadas.forEach((m, e) => { const t = ts.find(x => x.arista === e && !x.repite); if (t) q.estirar(m, t.de, t.a); else m.visible = false; });
      const rs = ts.filter(x => x.repite); q.repes.forEach((m, k) => { if (rs[k]) q.estirar(m, rs[k].de, rs[k].a); else m.visible = false; });
      q.bolas.forEach((m, i) => m.scale.setScalar(i === d.inicio ? 1.6 : 1));
      const w = d.hormiga, x = new T.Vector3(...resta(d.K.vertices[w.a], d.K.vertices[w.de])).normalize(), y = new T.Vector3(...w.arriba), z = new T.Vector3().crossVectors(x, y);
      q.bicho.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
      q.bicho.position.set(...suma(w.en, w.arriba, GROSOR * 1.2));
      q.patas.rotation.y = w.f < 1 ? 0.14 * Math.sin(w.f * 40) : 0;
      return true;
    },
  };
  const mallas = d => 1 + new Set(dibujos(d.K).map(x => x.mat)).size + 2 * d.K.aristas.length + 3 + d.K.vertices.length + 4 + 5;
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'rm-trazo-3d', dibujar, alt, montar, separar, seVe, tramos, dibujos, mallas, forma: SPEC.forma };
});
