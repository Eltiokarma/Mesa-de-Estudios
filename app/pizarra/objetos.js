/* Los objetos que salen de la pizarra (docs/pizarra-viva.md, «Sale de la pizarra»): el dibujo se infla, se despega y queda en 3D delante de lo escrito, con su sombra encima.
   La lección los declara en def.objetos y los mueve con sus variables (V), igual que cualquier pieza: por eso pausar, repetir o saltar siempre muestra lo correcto.
     objetos: { farol: { en: V => ({ x, y, sale, e, z }), caja: V => [x0, y0, x1, y1], hace: K => ({ g, mueve(V, t) }) } }
       x, y: su centro, en centímetros de lo escrito · sale: de 0 (plano en la pizarra) a 1 (afuera) · e: su escala · z: cuánto se despega, en centímetros · hondo: qué parte de su fondo se guarda, para lo que es muy grueso
   Aquí no hay lecciones: solo materiales, formas y quién los pinta. Lo usa escenario.js. Con el centro y la escala de lo escrito, van con la pizarra cuando el compañero la corre. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../nucleo/letra-de-mano.js') : root.LetraDeMano); if (n) module.exports = api; else root.ObjetosPizarra = api; })(typeof self !== 'undefined' ? self : this, function (Letra) {
'use strict';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, u) => a + (b - a) * u, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, tramo = (u, a, b) => suave((u - a) / (b - a));
const TINTA = { t: '#2d2340', o: '#a95300', e: '#1c719c', h: '#c02a5c', i: '#0c7a72', n: '#6b46b8', v: '#8c1d18', m: '#a97c50' }, PIEL = '#fbf6ee';

/** Materiales y formas. Todo mide lo que mide en la lección: un centímetro de lo escrito es 1. */
function taller(T) {
  const col = c => new T.Color(TINTA[c] || c), v3 = (a, b, c) => new T.Vector3(a, b, c);
  /** Mate con un brillo suave. o: { op: vidrio de 0 a 1, brillo, luz: cuánto alumbra solo, doble: se ve por los dos lados } */
  const mate = (c, o = {}) => new T.MeshPhongMaterial({ color: col(c), emissive: col(c).multiplyScalar(o.luz || .04), specular: col('#ffffff').multiplyScalar(o.brillo === undefined ? .12 : o.brillo), shininess: o.pule || 34, transparent: o.op !== undefined, opacity: o.op === undefined ? 1 : o.op, side: o.doble ? T.DoubleSide : T.FrontSide, depthWrite: o.op === undefined || !!o.escribe, flatShading: !!o.plano });
  const liso = (c, o = {}) => new T.MeshBasicMaterial({ color: col(c), transparent: o.op !== undefined, opacity: o.op === undefined ? 1 : o.op, side: T.DoubleSide, depthWrite: o.op === undefined });
  const malla = (g, m, o = {}) => { const q = new T.Mesh(g, typeof m === 'string' ? mate(m, o) : m); if (o.p) q.position.set(...o.p); if (o.r) q.rotation.set(...o.r); if (o.s) q.scale.set(...[].concat(o.s, o.s, o.s).slice(0, 3)); if (o.orden) q.renderOrder = o.orden; if (o.sinSombra) q.userData.sinSombra = true; return q; };
  const grupo = (...l) => { const g = new T.Group(); for (const q of l.flat()) g.add(q); return g; };
  const bola = (r, n = 28) => new T.SphereGeometry(r, n, Math.round(n * .7)), palo = (r, h, n = 18, r2 = r) => new T.CylinderGeometry(r2, r, h, n), torno = (l, n = 40, a = 0, b = Math.PI * 2) => new T.LatheGeometry(l.map(q => new T.Vector2(q[0], q[1])), n, a, b);
  /** Un palito de largo 1 que va de a hasta b. */
  const Y = v3(0, 1, 0); function entre(q, a, b, g = 1) { const A = v3(...a), d = v3(...b).sub(A), l = d.length() || .001; q.position.copy(A).addScaledVector(d, .5); q.quaternion.setFromUnitVectors(Y, d.multiplyScalar(1 / l)); q.scale.set(g, l, g); return q; }
  /** Lo que él escribe con el plumón, hecho cinta: las mismas letras de la pizarra, pero que se puedan poner junto a un objeto. */
  function cinta(trazos, w) {
    const p = [], ix = []; let n = 0; const punto = q => { p.push(q[0], q[1], 0); return n++; };
    for (const t of trazos) for (let i = 0; i < t.length; i++) {
      const c = punto(t[i]), b = n; for (let k = 0; k < 8; k++) punto([t[i][0] + w / 2 * Math.cos(k * Math.PI / 4), t[i][1] + w / 2 * Math.sin(k * Math.PI / 4)]); for (let k = 0; k < 8; k++) ix.push(c, b + k, b + (k + 1) % 8);
      if (i + 1 < t.length) { const a = t[i], z = t[i + 1], dx = z[0] - a[0], dy = z[1] - a[1], l = Math.hypot(dx, dy) || 1, x = -dy / l * w / 2, y = dx / l * w / 2, q = [[a[0] + x, a[1] + y], [a[0] - x, a[1] - y], [z[0] - x, z[1] - y], [z[0] + x, z[1] + y]].map(punto); ix.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g;
  }
  /** Un rótulo centrado en el origen. o: { fondo: color de una tablita detrás } */
  function letra(t, alto, c = 't', o = {}) {
    const e = Letra.escribe(t, { alto, centro: 1, x: 0, y: -alto / 2 }), g = grupo(malla(cinta(e.trazos, alto * .135), liso(c, { op: .995 }), { sinSombra: true, orden: o.orden || 6 })); g.children[0].material.depthTest = !o.encima;
    if (o.fondo) { const w = e.ancho / 2 + alto * .42, h = alto * .82, r = alto * .4, s = new T.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); const f = malla(new T.ShapeGeometry(s), liso(o.fondo, { op: .94 }), { p: [0, 0, -.12], sinSombra: true, orden: (o.orden || 6) - 1 }); f.material.depthTest = !o.encima; g.add(f); }
    return g;
  }
  /** Cuánto se ve algo, de 0 a 1: crece desde su sitio y desaparece del todo. */
  const ver = (q, k, s = 1) => { q.visible = k > .01; if (q.visible) q.scale.setScalar(s * k); return q; };
  const deja = (q, op) => { q.traverse(m => { if (m.material) { m.material.opacity = op; m.visible = op > .01; } }); return q; };
  return { T, col, v3, mate, liso, malla, grupo, bola, palo, torno, entre, cinta, letra, ver, deja, lim, mez, suave, tramo, TINTA, PIEL };
}

/** Quien los pinta: recibe el mismo renderizador y la misma cámara que el compañero. */
function abrir(T, { sol, pizarra }) {
  const K = taller(T), esc = new T.Scene(), raiz = new T.Group(), Z0 = .0035; let lista = [], def = null; esc.add(raiz);
  esc.add(new T.HemisphereLight('#f4f1ff', '#e2bd96', 2.35)); { const l = new T.DirectionalLight('#fff0d6', 1.75); l.position.set(...sol); esc.add(l); }
  // La sombra: el mismo objeto, aplastado sobre la pizarra desde el sol. Donde ya cayó sombra no cae dos veces.
  const [bx, by, bw, bh] = pizarra, som = new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide }); som.depthFunc = 2;
  som.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vP = (modelMatrix * vec4(transformed, 1.)).xyz;'); s.fragmentShader = 'varying vec3 vP;\n' + s.fragmentShader.replace('#include <map_fragment>', `if (vP.x < ${bx.toFixed(3)} || vP.x > ${(bx + bw).toFixed(3)} || vP.y < ${by.toFixed(3)} || vP.y > ${(by + bh).toFixed(3)}) discard; diffuseColor = vec4(.12, .06, .05, .13);`); }; som.customProgramCacheKey = () => 'sombra-objeto';
  const L = sol, aplasta = new T.Matrix4().set(1, 0, -L[0] / L[2], L[0] / L[2] * Z0, 0, 1, -L[1] / L[2], L[1] / L[2] * Z0, 0, 0, 0, Z0, 0, 0, 0, 1), nada = new T.Matrix4();
  function carga(d) { suelta(); def = d; for (const [id, o] of Object.entries((d && d.objetos) || {})) { const m = o.hace(K), g = new T.Group(); g.add(m.g); g.visible = false; raiz.add(g); lista.push({ id, o, m, g }); } }
  function suelta() { for (const q of lista) { raiz.remove(q.g); q.g.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) for (const x of [].concat(m.material)) x.dispose(); }); } lista = []; }
  /** w: qué parte de lo escrito llena la pizarra · R: dónde se puede escribir · V: las variables · t: segundos, para lo que flota solo. Devuelve si hay algo que pintar. */
  function pon(w, R, V, t) {
    if (!def || !w) return false; const k = 236 / (w[2] - w[0]); let hay = false;
    for (const q of lista) {
      const p = q.o.en(V), s = p.sale === undefined ? 1 : p.sale; q.g.visible = false; if (s <= .001) continue; const c = q.o.caja(V), a = [(c[0] - w[0]) * k, (c[1] - w[1]) * k, (c[2] - w[0]) * k, (c[3] - w[1]) * k], an = a[2] - a[0], al = a[3] - a[1];
      // Al correr la pizarra no se sale por el borde: se vuelve a aplanar y se va con lo escrito.
      const cabe = Math.max(0, Math.min(a[2], R[2] + 3) - Math.max(a[0], R[0] - 3)) * Math.max(0, Math.min(a[3], R[3] + 3) - Math.max(a[1], R[1] - 3)) / (an * al || 1), f = suave((cabe - .62) / .34); if (f < .01) continue;
      const e = k / 100 * (p.e || 1), u = suave(s) * f; q.g.visible = hay = true; q.g.position.set(bx + (p.x - w[0]) * k / 100, by + (p.y - w[1]) * k / 100, Z0 + .002 + mez(.004, (p.z || 13) / 100 * Math.min(1.2, k), u)); q.g.scale.set(e * mez(.86, 1, f), e * mez(.86, 1, f), e * mez(.015, 1, u) * (p.hondo || 1)); q.m.mueve(V, t);
    } return hay;
  }
  function pinta(r, cam) {
    const ocultos = []; raiz.traverse(m => { if (m.userData.sinSombra && m.visible) { m.visible = false; ocultos.push(m); } }); esc.overrideMaterial = som; raiz.matrixAutoUpdate = false; raiz.matrix.copy(aplasta); r.render(esc, cam); r.clearDepth();
    esc.overrideMaterial = null; raiz.matrix.copy(nada); raiz.matrixWorldNeedsUpdate = true; for (const m of ocultos) m.visible = true; r.render(esc, cam);
  }
  /** Sin WebGL: los mismos objetos, triángulo por triángulo, con su propia memoria de profundidad y en un lienzo común. No flotan ni llevan sombra; muestran lo mismo. */
  let hoja = null;
  function pintaPlano(g, cam, W, H) {
    g.clearRect(0, 0, W, H); if (!raiz.children.some(q => q.visible)) return; if (!hoja || hoja.im.width !== W || hoja.im.height !== H) hoja = { im: g.createImageData(W, H), z: new Float32Array(W * H) }; const px = hoja.im.data, Z = hoja.z; px.fill(0); Z.fill(2);
    raiz.updateMatrixWorld(true); cam.updateMatrixWorld(); const vp = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, new T.Matrix4().copy(cam.matrixWorld).invert()), l = Math.hypot(...sol), lx = sol[0] / l, ly = sol[1] / l, lz = sol[2] / l, claros = [], v = new T.Vector3(), ojo = cam.position;
    function llena(t, op, escribe, mira) { // un triángulo: t = [x, y, z] por punta y su color
      const [ax, ay, az, bx, by, bz, cx, cy, cz, R, G, B] = t, D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (!D) return; const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) + .5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) + .5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / D, w = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / D; if (u < 0 || w < 0 || u + w > 1) continue; const z = az + u * (bz - az) + w * (cz - az), i = y * W + x, k = i * 4; if (mira && z > Z[i]) continue; if (escribe) Z[i] = z; const a = op + px[k + 3] / 255 * (1 - op), f = op / a; px[k] += (R - px[k]) * f; px[k + 1] += (G - px[k + 1]) * f; px[k + 2] += (B - px[k + 2]) * f; px[k + 3] = a * 255; }
    }
    const baja = m => { if (!m.visible) return; if (m.isMesh && m.material.opacity > .01) {
      const p = m.geometry.attributes.position, ix = m.geometry.index, n = p.count, q = new Float64Array(n * 6), M = m.material, c = M.color.clone().convertLinearToSRGB(), liso = M.isMeshBasicMaterial, luz = M.emissive ? Math.max(M.emissive.r, M.emissive.g, M.emissive.b) : 0, mios = [], s0 = v.setFromMatrixPosition(m.matrixWorld).distanceTo(ojo);
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); const a = v.x, b = v.y, z = v.z; v.applyMatrix4(vp); q.set([a, b, z, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z], i * 6); }
      for (let i = 0, k = ix ? ix.count : n; i < k; i += 3) {
        const [a, b, d] = [0, 1, 2].map(j => (ix ? ix.getX(i + j) : i + j) * 6), ux = q[b] - q[a], uy = q[b + 1] - q[a + 1], uz = q[b + 2] - q[a + 2], wx = q[d] - q[a], wy = q[d + 1] - q[a + 1], wz = q[d + 2] - q[a + 2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const h = Math.hypot(nx, ny, nz); if (h < 1e-12) continue;
        if (nx * (ojo.x - q[a]) + ny * (ojo.y - q[a + 1]) + nz * (ojo.z - q[a + 2]) <= 0) { if (M.side === T.FrontSide) continue; nx = -nx; ny = -ny; nz = -nz; }
        const s = liso ? 1 : Math.min(1.12, .7 + luz * .4 + .42 * Math.max(0, (nx * lx + ny * ly + nz * lz) / h)), t = [q[a + 3], q[a + 4], q[a + 5], q[b + 3], q[b + 4], q[b + 5], q[d + 3], q[d + 4], q[d + 5], ...[c.r, c.g, c.b].map(x => lim(x * s, 0, 1) * 255)]; if (M.transparent) mios.push(t); else llena(t, 1, true, true);
      } if (mios.length) claros.push({ mios, M, orden: m.renderOrder, d: s0 }); } for (const h of m.children) baja(h); };
    baja(raiz); claros.sort((a, b) => a.orden - b.orden || b.d - a.d); for (const c of claros) for (const t of c.mios) llena(t, c.M.opacity, c.M.depthWrite, c.M.depthTest); g.putImageData(hoja.im, 0, 0);
  }
  return { K, carga, pon, pinta, pintaPlano, cerrar: suelta, get lista() { return lista; } };
}
return { abrir, taller, suave, tramo, mez, lim };
});
