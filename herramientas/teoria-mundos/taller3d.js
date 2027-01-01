/* Las piezas con que se arma cualquier mundo de la teoría: mallas juntas en una sola, cielo, niebla, árboles, la barra de energía,
   letreros que siempre se leen y la luz que sale de la mano. Recibe three.js y no sabe de lecciones. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Taller3D = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, mez = (a, b, u) => a + (b - a) * u;
/** Un color por idea, y nada más los usa: carmín la potencial, celeste la cinética, oro lo que Tilo señala. */
const COLOR = { pot: '#d3245f', cin: '#1fb4ea', oro: '#ffcf45', tinta: '#241c38', crema: '#fff6e6', texpot: '#a8124a', texcin: '#0a6a96' };
function abrir(T) {
  const At = Object.getPrototypeOf(T.Float32BufferAttribute), v3 = (x, y, z) => new T.Vector3(x, y, z), col = c => new T.Color(c);
  let az = 7; const azar = (a = 0, b = 1) => { az = az * 16807 % 2147483647; return a + (b - a) * az / 2147483647; }, semilla = n => { az = n; };
  const pos = (x = 0, y = 0, z = 0, r = [0, 0, 0], s = 1) => new T.Matrix4().compose(v3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? v3(...s) : v3(s, s, s));
  /** Junta mallas en una: [[geometría, matriz, color, sombra?]…]. `sombra` oscurece hacia abajo: [y0, y1, cuánto]. Un mundo entero queda en pocas llamadas. */
  function junta(l) {
    let n = 0, m = 0; for (const [g] of l) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), I = n > 65535 ? new Uint32Array(m) : new Uint16Array(m), p = v3(), q = new T.Matrix4(), c2 = new T.Color(); let a = 0, b = 0;
    for (const [g, M, c, so] of l) {
      const gp = g.attributes.position, gn = g.attributes.normal, k = gp.count; q.copy(M).invert().transpose(); if (!Array.isArray(c)) c2.set(c);
      for (let i = 0; i < k; i++) { p.fromBufferAttribute(gp, i).applyMatrix4(M); P.set([p.x, p.y, p.z], (a + i) * 3); let o = 1; if (so) o = mez(1 - so[2], 1, suave((p.y - so[0]) / (so[1] - so[0]))); p.fromBufferAttribute(gn, i).transformDirection(q); N.set([p.x, p.y, p.z], (a + i) * 3); C.set([c2.r * o, c2.g * o, c2.b * o], (a + i) * 3); }
      if (g.index) for (let i = 0; i < g.index.count; i++) I[b + i] = a + g.index.getX(i); else for (let i = 0; i < k; i++) I[b + i] = a + i; a += k; b += g.index ? g.index.count : k;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(new At(I, 1)); g.computeBoundingSphere(); return g;
  }
  const mate = (op = {}) => new T.MeshLambertMaterial(Object.assign({ vertexColors: true }, op)), malla = (l, op = {}) => { const m = new T.Mesh(junta(l), op.mat || mate(op.lado ? { side: T.DoubleSide } : {})); m.castShadow = op.sombra !== false; m.receiveShadow = op.recibe !== false; return m; };
  const caja = (x, y, z) => new T.BoxGeometry(x, y, z), palo = (r, h, n = 8, r2 = r) => new T.CylinderGeometry(r2, r, h, n), bola = (r, n = 10) => new T.SphereGeometry(r, n, Math.max(5, n * .7 | 0)), cono = (r, h, n = 9) => new T.ConeGeometry(r, h, n);
  /** De a hasta b: la matriz de un palo de largo 1. */
  const entre = (a, b, g = 1) => { const A = v3(...a), B = v3(...b), d = B.clone().sub(A), l = d.length() || 1; return new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.multiplyScalar(1 / l)), v3(g, l, g)); };
  /** Un tubo por una lista de marcos [{ p, u, r }] (punto, arriba, derecha), corrido (x, y) del centro. */
  function tubo(F, x, y, rad, n = 6) {
    const P = [], N = [], I = []; F.forEach((f, i) => { for (let j = 0; j < n; j++) { const a = j / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), e = [0, 1, 2].map(k => f.r[k] * c + f.u[k] * s); N.push(...e); P.push(...[0, 1, 2].map(k => f.p[k] + f.r[k] * x + f.u[k] * y + e[k] * rad)); } if (i) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n; I.push(a, b, a + n, b, b + n, a + n); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  }
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  /** El marco del riel en `s`: hacia dónde va, arriba (con peralte hacia donde dobla) y la derecha. */
  const marco = (R, s, peralte = .5) => { const e = R.en(s), u0 = uni([e.c[0] * peralte, 1, e.c[2] * peralte]), r = uni(cruz(e.d, u0)); return { p: e.p, d: e.d, r, u: cruz(r, e.d) }; };
  /** La montaña rusa: dos rieles, su viga, durmientes y patas hasta el piso. */
  function riel(R, op = {}) {
    const g = new T.Group(), F = [], paso = op.paso || .9, piso = op.piso || (() => 0); for (let s = 0; s <= R.largo + .01; s += paso) F.push(marco(R, Math.min(s, R.largo), op.peralte));
    const M = new T.Matrix4(), l = [[tubo(F, -.62, 0, .115), M, op.riel || '#fff3df'], [tubo(F, .62, 0, .115), M, op.riel || '#fff3df'], [tubo(F, 0, -.42, .23, 8), M, op.viga || '#7a4fd0']];
    const tr = caja(1.42, .1, .2), q = new T.Matrix4(); for (let s = .6; s < R.largo; s += op.durmiente || 1.5) { const f = marco(R, s, op.peralte); q.makeBasis(v3(...f.r), v3(...f.u), v3(...f.d.map(x => -x))); q.setPosition(...f.p.map((x, k) => x - f.u[k] * .16)); l.push([tr, q.clone(), op.viga || '#7a4fd0']); }
    const pa = palo(1, 1, 7), PA = op.pata || '#e9dcc9'; for (let s = 2; s < R.largo - 1; s += op.cada || 7) { const f = marco(R, s, op.peralte), y0 = piso(f.p[0], f.p[2]), top = f.p.map((x, k) => x - f.u[k] * .5 - (k === 1 ? .32 : 0)); if (top[1] - y0 < 1.1) continue; if (op.muro && op.muro(l, top, pa, entre, PA)) continue; const ab = Math.min(2.2, .5 + (top[1] - y0) * .09); for (const z of [-1, 1]) l.push([pa, entre([top[0], y0 - .1, top[2] + z * ab], top, .13), PA, [y0 - .5, y0 + 4, .35]]); if (top[1] - y0 > 9) { const m = (top[1] + y0) / 2; l.push([pa, entre([top[0], m, top[2] - ab / 2], [top[0], m, top[2] + ab / 2], .09), PA]); } }
    g.add(malla(l)); return g;
  }
  /** El carrito: 2,3 m de largo, abierto arriba. El origen está sobre el riel y avanza hacia +z. */
  function carrito(c = '#f39a1c') {
    const s = new T.Shape(); s.moveTo(-1.1, .25); s.quadraticCurveTo(-1.32, .7, -1.12, 1.12); s.lineTo(.25, .92); s.quadraticCurveTo(.95, 1.0, 1.28, .5); s.quadraticCurveTo(1.36, .25, 1.1, .2); s.lineTo(-1.1, .25);
    const lado = new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 2, curveSegments: 6 }), y = Math.PI / 2, l = [];
    for (const x of [-.72, .6]) l.push([lado, new T.Matrix4().makeRotationY(-y).setPosition(x + .12, 0, 0), c]);
    l.push([caja(1.3, .1, 2.2), pos(0, .3, 0), '#5a3d2b'], [caja(1.32, .8, .1), pos(0, .72, -1.14, [-.12, 0, 0]), c], [caja(1.3, .62, .1), pos(0, .55, 1.1, [.5, 0, 0]), c], [new T.TorusGeometry(.34, .05, 6, 16), pos(0, .62, 1.27, [.35, 0, 0], [1, .6, 1]), '#fff3df']);
    l.push([caja(.03, .1, 1.7), pos(-.775, .55, -.1), '#fff3df'], [caja(.03, .1, 1.7), pos(.775, .55, -.1), '#fff3df'], [palo(.045, 1.24, 8), pos(0, 1.24, .42, [0, 0, y]), '#e8edf2'], [palo(.04, .9, 6), pos(-.55, .8, .45), '#e8edf2'], [palo(.04, .9, 6), pos(.55, .8, .45), '#e8edf2']);
    for (const x of [-.62, .62]) for (const z of [-.75, .75]) l.push([palo(.19, .12, 14), pos(x, .19, z, [0, 0, y]), '#3a3348'], [palo(.09, .14, 10), pos(x, .19, z, [0, 0, y]), '#e8edf2']);
    const g = new T.Group(); g.add(malla(l)); return g;
  }
  const M4 = new T.Matrix4();
  /** Pone algo sobre el riel, mirando hacia donde avanza. */
  function enRiel(o, R, s, peralte) { const f = marco(R, s, peralte); M4.makeBasis(v3(...f.r).negate(), v3(...f.u), v3(...f.d)); o.position.set(...f.p.map((x, k) => x + f.u[k] * .12)); o.quaternion.setFromRotationMatrix(M4); return f; }

  // ---------- Cielo, niebla y plantas ----------
  function cielo(r, tonos) { const g = new T.SphereGeometry(r, 28, 18), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color(), b = new T.Color(); for (let i = 0; i < p.count; i++) { const u = lim(p.getY(i) / r * 1.05 + .06, 0, 1), k = tonos.findIndex(q => u <= q[0]), q1 = tonos[k < 0 ? tonos.length - 1 : k], q0 = tonos[Math.max(0, k - 1)]; a.set(q0[1]); b.set(q1[1]); a.lerp(b, q1[0] === q0[0] ? 1 : suave((u - q0[0]) / (q1[0] - q0[0]))); c.set([a.r, a.g, a.b], i * 3); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false })); m.renderOrder = -10; m.frustumCulled = false; return m; }
  const niebla = (c, cerca, lejos) => ({ isFog: true, name: '', color: col(c), near: cerca, far: lejos });
  /** Árboles en una sola malla: [[x, y, z, alto, tono]…]. Copas de bolas, más oscuras abajo. */
  function bosque(l, op = {}) { const a = [], b = bola(1, op.lejos ? 7 : 9), t = palo(.09, 1, 6, .06); for (const [x, y, z, h, c] of l) { a.push([t, pos(x, y + h * .25, z, [0, 0, 0], [h, h * .5, h]), op.tronco || '#7b5637']); if (op.pino) for (let i = 0; i < 3; i++) a.push([cono(1, 1, 8), pos(x, y + h * (.42 + i * .2), z, [0, azar(0, 3), 0], [h * (.3 - i * .07), h * .36, h * (.3 - i * .07)]), c, [y + h * .2, y + h, .4]]); else for (const [dx, dy, dz, r] of [[0, .68, 0, .3], [.17, .56, .08, .21], [-.17, .57, -.05, .22], [.02, .55, -.17, .2], [-.03, .56, .18, .2]].slice(0, op.lejos ? 3 : 5)) a.push([b, pos(x + dx * h, y + dy * h, z + dz * h, [0, azar(0, 6), 0], h * r * azar(.92, 1.08)), c, [y + h * .3, y + h * .9, .42]]); } return malla(a, op.lejos ? { sombra: false } : undefined); }
  function nube(l) { const a = [], b = bola(1, 10); for (const [x, y, z, s] of l) for (const [dx, dy, r] of [[0, 0, 1], [1.1, -.15, .75], [-1.1, -.12, .8], [2, -.3, .5], [-1.95, -.3, .52], [.5, .45, .7]]) a.push([b, pos(x + dx * s, y + dy * s, z, [0, 0, 0], [r * s, r * s * .72, r * s * .7]), '#ffffff', [y - s * .9, y + s * .6, .16]]); const m = malla(a, { sombra: false, recibe: false }); m.material.fog = false; m.material.emissive = col('#8f98a8'); return m; }

  // ---------- La barra de energía ----------
  /** Del piso hasta la altura de salida. `pon(altura del que baja, k)`: abajo, carmín, lo que le queda; arriba, celeste, lo que ya bajó. Una raya por metro. */
  function barra(H, op = {}) {
    const g = new T.Group(), r = op.r || .42, plano = (c, e = .42) => new T.MeshPhongMaterial({ color: c, emissive: col(c).multiplyScalar(e), shininess: 60, specular: '#8a8a8a', fog: false }), base = new T.CylinderGeometry(1, 1, 1, 20, 1, true); base.translate(0, .5, 0);
    const pot = new T.Mesh(base, plano(COLOR.pot)), cin = new T.Mesh(base, plano(COLOR.cin)), funda = new T.Mesh(base, new T.MeshBasicMaterial({ color: COLOR.tinta, side: T.BackSide, fog: false }));
    const ra = []; for (let y = H / 4; y < H; y += H / 4) ra.push([new T.TorusGeometry(r + .01, .075, 5, 20), pos(0, y, 0, [Math.PI / 2, 0, 0]), COLOR.crema]); const rayas = malla(ra, { mat: new T.MeshBasicMaterial({ vertexColors: true, fog: false }), sombra: false, recibe: false });
    const aro = new T.Mesh(new T.TorusGeometry(r + .1, .13, 8, 24), new T.MeshBasicMaterial({ color: COLOR.crema, fog: false })), tapa = new T.Mesh(new T.CylinderGeometry(r + .2, r + .2, .3, 20), new T.MeshBasicMaterial({ color: COLOR.oro, fog: false })), pie = new T.Mesh(new T.CylinderGeometry(r + .35, r + .5, .35, 20), new T.MeshBasicMaterial({ color: COLOR.tinta, fog: false })), brazo = new T.Mesh(new T.CylinderGeometry(.09, .09, 1, 8), aro.material);
    aro.rotation.x = Math.PI / 2; for (const m of [pot, cin, funda, aro, tapa, pie, brazo, rayas]) { m.castShadow = false; m.frustumCulled = false; g.add(m); }
    return { g, H, pon(y, k = 1, a) { const h = Math.max(.001, H * suave(k)); y = lim(y, 0, h); pot.scale.set(r, Math.max(.001, y), r); cin.scale.set(r, Math.max(.001, h - y), r); cin.position.y = y; cin.visible = h - y > .02; pot.visible = y > .02; funda.scale.set(r + .09, h, r + .09); tapa.position.y = h; aro.position.y = y; aro.visible = k > .98; rayas.visible = k > .98; g.visible = k > .01; brazo.visible = !!a && k > .98; if (a) { const d = v3(a[0] - g.position.x, 0, a[2] - g.position.z), l = d.length(); brazo.position.set(d.x / 2, y, d.z / 2); brazo.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); brazo.scale.set(1, l, 1); } } };
  }

  /** Una flecha de bulto: `pon(desde, hacia, largo, cuánto se ve)`. Crece desde su origen y la punta no se aplasta. */
  function flecha(en, c, r = .034) { const g = new T.Group(), mt = new T.MeshPhongMaterial({ color: c, emissive: new T.Color(c).multiplyScalar(.4), shininess: 50, specular: '#777777', fog: false }), a = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14), mt), b = new T.Mesh(new T.ConeGeometry(r * 2.7, 1, 18), mt); a.geometry.translate(0, .5, 0); g.add(a, b); en.add(g); const Y = v3(0, 1, 0); return { g, pon(p, d, l, k) { g.visible = k > .01 && l > .005; if (!g.visible) return; l *= suave(k); const h = Math.min(r * 5, l * .55); g.position.set(...p); g.quaternion.setFromUnitVectors(Y, v3(...d)); a.scale.set(1, Math.max(.001, l - h * .9), 1); b.scale.set(1, h, 1); b.position.y = l - h / 2; } }; }

  // ---------- Letreros ----------
  const LETRA = '"Archivo",system-ui,sans-serif';
  /** Un letrero de tamaño fijo en pantalla: `mide(px)` es su alto de letra. Líneas: [[texto, color, peso]…]. */
  function letrero(lineas, op = {}) {
    const E = 3, tam = 30, c = document.createElement('canvas'), x = c.getContext('2d'), f = (p, t) => `${p || 700} ${t * E}px ${LETRA}`, alto = i => (i && op.chica ? .74 : 1) * tam; let w = 0; lineas.forEach(([t, , p], i) => { x.font = f(p, alto(i)); w = Math.max(w, x.measureText(t).width / E); }); const pad = 13, H = lineas.reduce((a, _, i) => a + alto(i) * 1.18, 0) + pad * 1.3, W = w + pad * 2.4; c.width = Math.ceil(W * E); c.height = Math.ceil(H * E);
    const r = 13 * E; x.fillStyle = op.fondo || 'rgba(255,250,242,.96)'; x.beginPath(); x.moveTo(r, 0); x.arcTo(c.width, 0, c.width, c.height, r); x.arcTo(c.width, c.height, 0, c.height, r); x.arcTo(0, c.height, 0, 0, r); x.arcTo(0, 0, c.width, 0, r); x.closePath(); x.fill(); if (op.borde) { x.lineWidth = 3.2 * E; x.strokeStyle = op.borde; x.save(); x.clip(); x.lineWidth *= 2; x.stroke(); x.restore(); }
    let y = pad * .72 * E; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; lineas.forEach(([t, k, p], i) => { const a = alto(i); x.font = f(p, a); x.fillStyle = k || COLOR.tinta; y += a * 1.18 * E; x.fillText(t, c.width / 2, y - a * .28 * E); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true, fog: false, toneMapped: false })); s.renderOrder = 50; s.center.set(...(op.ancla || [.5, .5])); s.visible = false;
    s.userData = { W: W / tam, H: H / tam, px: op.px || 1, t: lineas.map(l => l[0]).join(' ') }; return s;
  }
  /** Después de mover la cámara: cada letrero toma su tamaño en píxeles. `u`: metros por píxel a un metro del ojo. Con `ancho` (px de pantalla), el letrero se corre lo justo para no salirse por un lado. */
  const v = v3(); function escala(s, cam, u, px, k = 1, ancho = 0) { s.visible = k > .02; if (!s.visible) return; s.getWorldPosition(v); const d = v.applyMatrix4(cam.matrixWorldInverse).z * -1, e = Math.max(.01, d) * u * px * s.userData.px * (.72 + .28 * suave(k)); s.scale.set(s.userData.W * e, s.userData.H * e, 1); s.material.opacity = suave(k); const o = s.userData, a = o.ancla || (o.ancla = s.center.x); s.center.x = a; if (ancho && d > .01) { const x = s.getWorldPosition(v).project(cam).x, w = 2 * s.scale.x / (d * u) / ancho, m = 1 - 16 / ancho; if (Math.abs(x) < 1.1 && w < 2 * m) s.center.x = a + Math.max(0, (x + (1 - a) * w - m) / w) - Math.max(0, (-m - x + a * w) / w); } }

  // ---------- La luz de la mano ----------
  /** Un hilo de luz de la mano a lo que señala, con chispas que van hacia allá. `op.tinta`: el color del plumón cuando escribe. */
  function hilo() {
    const n = 24, g = new T.BufferGeometry(), p = new T.Float32BufferAttribute(new Float32Array((n + 1) * 6), 3), c = new T.Float32BufferAttribute(new Float32Array((n + 1) * 8), 4), I = []; for (let i = 0; i < n; i++) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setAttribute('position', p); g.setAttribute('color', c); g.setIndex(I);
    const G = new T.Group(), m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, fog: false })), k0 = col(COLOR.oro), ch = []; let prende = 0, antes = null; m.frustumCulled = false; m.renderOrder = 40; G.add(m);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), d = x.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,232,150,.95)'); d.addColorStop(1, 'rgba(255,200,60,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const mt = () => new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false });
    for (let i = 0; i < 7; i++) { const s = new T.Sprite(mt()); s.renderOrder = 41; G.add(s); ch.push(s); }
    /** e(d): metros por píxel a una distancia d del ojo. */
    return { g: G, textura: tx, pon(a, b, k, t, cam, u, op = {}) { G.visible = k > .02; if (!G.visible) return; const kc = op.tinta ? col(op.tinta) : k0, gr = op.tinta ? 1.5 : 2.1; prende = b === antes ? prende + 1 / 60 : 0; antes = b; const A = v3(...a), B = v3(...b), L = A.distanceTo(B), o = cam.position, q = v3(), w = v3(), an = v3(), dist = z => Math.max(.05, z.distanceTo(o));
      const en = z => { if (op.camino) return v3(...op.camino(z)); const r = A.clone().lerp(B, z); r.y += Math.sin(Math.PI * z) * Math.min(L * .05, .2); return r; }; // `op.camino`: cada quien lanza su luz como mueve la pizarra (PizarraMagica.camino)
      for (let i = 0; i <= n; i++) { const z = i / n, r = en(z), s = en(Math.min(1, z + .02)).sub(en(Math.max(0, z - .02))); q.copy(r).sub(o); w.copy(s).cross(q).normalize().multiplyScalar(dist(r) * u * gr); p.setXYZ(2 * i, r.x + w.x, r.y + w.y, r.z + w.z); p.setXYZ(2 * i + 1, r.x - w.x, r.y - w.y, r.z - w.z); const al = z > k * 1.02 ? 0 : .92; for (const j of [0, 1]) c.setXYZW(2 * i + j, kc.r, kc.g, kc.b, op.tinta ? al * .7 : al); } p.needsUpdate = c.needsUpdate = true;
      ch.forEach((s, i) => { const z = i === 0 ? 0 : i === 1 ? k : ((t * .55 + i / 5) % 1), r = en(Math.min(z, k)), px = i === 0 ? (op.tinta ? 18 : 30) : i === 1 ? (op.tinta ? 22 : 46 + 6 * Math.sin(t * 5)) : op.tinta ? 11 : 20; s.position.copy(r); s.scale.setScalar(dist(r) * u * px); s.material.opacity = z > k ? 0 : 1; }); void an; } };
  }
  return { T, At, COLOR, v3, col, azar, semilla, pos, junta, mate, malla, caja, palo, bola, cono, entre, tubo, marco, riel, carrito, enRiel, cielo, niebla, bosque, nube, barra, flecha, letrero, escala, hilo, lim, suave, mez, uni, cruz };
}
return { abrir, COLOR, lim, suave, mez };
});
