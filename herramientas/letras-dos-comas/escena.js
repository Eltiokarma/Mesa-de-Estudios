/* Quien pinta «Dos comas»: el depósito, la cámara e Iris. Recibe el estado de viaje.js y no guarda nada de la lección. Es el escenario de herramientas/teoria-mundos, con un solo mundo.
   Iris está cerca del vidrio, a la izquierda, porque lleva el libro en un brazo y señala con el otro. Su cuerpo es el de la app y aquí no se toca.
   EscenaComas.abrir({ lienzo | contexto, THREE, json, malla, quieto }) → { cargar(leccion), medida(ancho, alto, útil, dpr, techo), pinta(S, dt, gestos), hablar(forma) } */
(function (root) {
'use strict';
const P = root.Personaje, A = root.AulaPersonajes, lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, u) => a + (b - a) * u, G = Math.PI / 180, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, NH = P.NB * 3;
function abrir(op) {
  const T = op.THREE, K = root.Taller3D.abrir(T), quieto = op.quieto || (() => false), r = new T.WebGLRenderer(Object.assign({ antialias: true, alpha: false, powerPreference: 'high-performance' }, op.contexto ? { canvas: op.lienzo, context: op.contexto } : { canvas: op.lienzo }));
  r.outputColorSpace = T.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = 1; r.setClearColor('#eadcc4'); const cam = new T.PerspectiveCamera(40, 1, .1, 300), v3 = K.v3;
  let L = null, m = null, W = 1, H = 1, util = 1, techo = 0, dpr = 1, hora = 0, nodo, som, actor, ficha, uH, uB, uL, hilo, disco; const suyo = new T.Group(), base = new T.Matrix4(); suyo.matrixAutoUpdate = false;
  function medida(w, h, u, d = 1, t = 0) { techo = t; if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; r.setPixelRatio(d); r.setSize(w, h, false); } util = u || h; } const alta = () => W / util < 1.4;
  async function traerIris() {
    ficha = await op.json('app/personajes/iris.json'); const b = await op.malla('app/personajes/iris-0'), geo = A.geometria(T, P.abrir(Object.assign({}, ficha.niveles[0], { colores: ficha.colores }), b)); actor = P.actor(ficha, { quieto, semilla: 5 }); uH = { value: new Float32Array(NH * 4) }; uB = { value: new Float32Array(P.NBOCA * 3) };
    uL = { uSol: { value: v3(0, 1, 0) }, uColorSol: { value: v3(1, 1, 1) }, uCielo: { value: v3(1, 1, 1) }, uPiso: { value: v3(1, 1, 1) }, uBorde: { value: v3(1, 1, 1) } }; const l = m.luces; uL.uSol.value.set(...l.dir).normalize(); uL.uColorSol.value.set(...l.sol); uL.uCielo.value.set(...l.cielo); uL.uPiso.value.set(...l.piso); uL.uBorde.value.set(...l.borde);
    nodo = new T.Mesh(geo, A.material(T, Object.assign({ uH, uB, uDaSol: { value: 1 } }, uL))); nodo.frustumCulled = false; som = A.sombras(T, 1);
    // El disco de luz donde se para, el mismo de los otros mundos: dice que nos acompaña y no es parte del depósito.
    disco = K.malla([[K.palo(.32, .05, 32, .36), K.pos(0, -.027, 0), '#fff3df'], [new T.TorusGeometry(.34, .022, 8, 40), K.pos(0, -.02, 0, [Math.PI / 2, 0, 0]), K.COLOR.oro], [K.palo(.02, .13, 24, .26), K.pos(0, -.13, 0, [Math.PI, 0, 0]), '#e9c98a']], { mat: new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5a4a28', fog: false }), sombra: false, recibe: false }); suyo.add(som.nodo, disco, nodo); actor.poner(0, 0, 0); actor.asentar(1); m.escena.add(suyo);
  }
  // ---------- La cámara ----------
  /** En PC lo que se explica va a la derecha e Iris a la izquierda; en celular sube y deja abajo el sitio de Iris. */
  function mirada(n, S) { const q = m.toma(n, S, alta()), a = W / util, t = Math.tan(q.fov * G / 2), pc = !alta(), an = pc ? .7 : 1, al = pc ? 1 : .64, d = Math.max(q.h / 2 / t / al, q.w / an / 2 / (t * a)); return { c: q.c, d, gir: q.gir * G, alz: q.alz * G, fov: q.fov, dx: pc ? .3 : 0, dy: pc ? 0 : .34 }; }
  function mezcla(a, b, u) { if (u <= 0) return a; if (u >= 1) return b; const o = { c: a.c.map((x, i) => mez(x, b.c[i], u)), d: a.d * Math.pow(b.d / a.d, u) }; for (const k of ['gir', 'alz', 'fov', 'dx', 'dy']) o[k] = mez(a[k], b[k], u); return o; }
  function pon(q) { const f = v3(Math.sin(q.gir) * Math.cos(q.alz), Math.sin(q.alz), Math.cos(q.gir) * Math.cos(q.alz)), C = v3(...q.c); cam.fov = q.fov; cam.aspect = W / util; cam.position.copy(C).addScaledVector(f, q.d); cam.up.set(0, 1, 0); cam.lookAt(C); cam.setViewOffset(W, util, -q.dx * W / 2, q.dy * util / 2 - techo, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return 2 * Math.tan(q.fov * G / 2) / util; }
  /** Iris, siempre en la misma esquina y del mismo tamaño, mire a donde mire la toma. */
  function alFrente(q) { const t = Math.tan(q.fov * G / 2), pc = !alta(), al = pc ? .62 : .44, z = 1.01 / (2 * t * al) * 1, nx = pc ? -.71 : -.62, ny = pc ? -.8 : -.92, f = v3(-Math.sin(q.gir) * Math.cos(q.alz), -Math.sin(q.alz), -Math.cos(q.gir) * Math.cos(q.alz)), d = v3(Math.cos(q.gir), 0, -Math.sin(q.gir)), u = d.clone().cross(f), o = v3(...q.c).addScaledVector(f, -q.d); o.addScaledVector(f, z).addScaledVector(d, (nx - q.dx) * t * z * W / util).addScaledVector(u, (ny - q.dy) * t * z); return base.compose(o, new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), q.gir + (pc ? .34 : .26)), v3(1, 1, 1)); }
  function sombra(q) { const s = m.sol, c = s.shadow.camera, p = v3(q.c[0] < 0 ? .6 : 1.6, 0, 0), R = 7.2; s.target.position.copy(p); s.position.copy(p).addScaledVector(v3(...m.dirSol).normalize(), 30); if (c.right !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.near = 5; c.far = 60; c.updateProjectionMatrix(); } s.target.updateMatrixWorld(); }
  // ---------- Iris ----------
  const inv = new T.Matrix4(), loc = v3(), seg = { k: 0, p: null, b: null };
  function actua(S, dt) {
    inv.copy(base).invert(); const a = p => loc.set(...p).applyMatrix4(inv).toArray(); let mi = !S.mira || S.mira === 'alumno' ? a(cam.position.toArray()) : a(m.punto(S.mira, S)); const l = Math.hypot(...mi) || 1; if (l > 6) mi = mi.map(x => x * 6 / l); actor.mirar(mi); actor.expresion(L.CARA[S.cara] || 'E0');
    // Señala con el ala libre, estirada hacia la cosa; la luz llega hasta ella.
    const h = ficha.j.braD, B = Math.hypot(...ficha.j.manD.map((x, i) => x - h[i])) || .27, quiere = !!S.senala; if (quiere) { const p = m.punto(S.senala, S), q = a(p), d = q.map((x, i) => x - h[i]), n = Math.hypot(...d) || 1, z = Math.max(d[2] / n, .2), y = lim(d[1] / n, -.5, .6), u = [Math.max(d[0] / n, .62 * Math.abs(y), .14), y, z], k = Math.hypot(...u); seg.p = p; seg.b = u.map((x, i) => h[i] + x / k * B * .96); }
    seg.k = lim(seg.k + (quiere ? dt / .28 : -dt / .16), 0, 1); if (quieto()) seg.k = quiere ? 1 : 0; actor.toca('D', quiere ? seg.b : null, 0, .3); actor.postura(quiere ? { dD: 1, pg: 5, pi: 1 } : {});
    if (dt > 0) { let d = Math.min(dt, .1); while (d > 0) { actor.paso(Math.min(.025, d)); d -= .025; } } else actor.paso(0); uH.value.set(actor.huesos); uB.value.set(actor.boca); nodo.rotation.y = actor.lugar.g;
    ['I', 'D'].forEach((q, j) => { const p = actor.info['pie' + q], al = Math.max(0, p[1] - ficha.suela), k = .12 + al * .5; som.pon(0, j, p[0], p[2] + .02, k, 0, 0, k * 1.3, .42 / (1 + al * 13)); }); som.pon(0, 2, .04, .02, .26, 0, 0, .15, .16);
  }
  function mano() { const M = actor.huesos, o = P.N.manD * 12, a = ficha.j.manD, d = ficha.j.dedD || a, p = [0, 1, 2].map(i => a[i] + (d[i] - a[i]) * 1.6), x = [0, 1, 2].map(i => M[o + 4 * i] * p[0] + M[o + 4 * i + 1] * p[1] + M[o + 4 * i + 2] * p[2] + M[o + 4 * i + 3]); return v3(...x).applyMatrix4(base).toArray(); }
  function pinta(S, dt, gestos) {
    hora += dt; for (const g of gestos || []) if (g.gesto) actor.gesto(g.gesto, { lado: g.lado || 'D' }); m.mueve(S, hora); const k = S.camara, B = mirada(k.a, S), q = k.u < 1 ? mezcla(mirada(k.de, S), B, k.u) : B, u = pon(q); alFrente(q); suyo.matrix.copy(base); suyo.updateMatrixWorld(true); actua(S, dt); const a = mano(); hilo.pon(a, seg.p || a, seg.p ? suave(seg.k) : 0, hora, cam, u);
    m.letras.traverse(o => { if (o.isSprite) o.visible = false; }); const px = alta() ? 16 : 23; for (const [s, w, p] of m.rot) { s.position.set(...p); K.escala(s, cam, u, px, w); } sombra(q); r.render(m.escena, cam);
  }
  return { async cargar(lec) { L = lec; m = root.MundoDeposito.abrir(K, L, root.Faja); hilo = K.hilo(); m.escena.add(hilo.g); await traerIris(); }, medida, pinta, hablar: f => actor && actor.hablar(f), get actor() { return actor; }, get mundo() { return m; }, r, cam, get medidas() { return { llamadas: r.info.render.calls, triangulos: r.info.render.triangles }; } };
}
root.EscenaComas = { abrir };
})(typeof window !== 'undefined' ? window : globalThis);
