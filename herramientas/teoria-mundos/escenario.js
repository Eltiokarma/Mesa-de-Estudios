/* Quien pinta: los mundos, la cámara, Tilo y los dos traslados. Recibe el estado de viaje.js y no guarda nada de la lección.
     «crece»: la cámara baja hasta la maqueta y, desde el centro, se abre el mundo de verdad. Las dos pistas calzan porque son la misma a otra escala.
     «puerta»: Tilo barre con la mano derecha y de ahí se abre un círculo con el otro lugar.
   Escenario.abrir({ lienzo | contexto, THREE, medida, quieto, … }) → { cargar(leccion), pinta(S, dt, gestos), tocar… } */
(function (root) {
'use strict';
const P = root.Personaje, A = root.AulaPersonajes, Mg = root.PizarraMagica, lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, u) => a + (b - a) * u, G = Math.PI / 180, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const NH = P.NB * 3;
// Gestos de este sitio, escritos para el lado D y hechos con la derecha de Tilo (lado I: la izquierda de quien lo mira).
const LADO = { aDx: null, aDy: null, aDz: null, rD: null, fD: null, dD: null, eD: null };
const GESTOS = {
  proyecta: [[0, { aDx: .2, aDy: -.4, aDz: .5, rD: 40, pi: 4 }], [.2, { aDx: .3, aDy: .1, aDz: .86, rD: 86, fD: -16, pi: -2, hl: -3 }], [.9, { aDx: .5, aDy: .02, aDz: .8, fD: -4 }], [1.7, Object.assign({ pi: 0, hl: 0 }, LADO)]],
  llama: [[0, { aDx: .5, aDy: .2, aDz: .6, rD: 60, hl: 6 }], [.24, { aDx: .3, aDy: .42, aDz: .4, fD: 40 }], [.5, { aDx: .5, aDy: .2, aDz: .62, fD: -10 }], [.76, { aDx: .3, aDy: .42, aDz: .4, fD: 40 }], [1.15, Object.assign({ hl: 0 }, LADO)]],
  barre: [[0, { aDx: -.3, aDy: .1, aDz: .7, pg: -14, rD: 30, pi: 3 }], [.26, { aDx: .95, aDy: .3, aDz: .4, pg: 16, rD: 60, fD: -14, pi: -2 }], [.85, { aDx: .85, aDy: .2 }], [1.35, Object.assign({ pg: 0, pi: 0 }, LADO)]],
};
const UNA = new Set(['abre', 'saluda', 'espera', 'ofrece', 'proyecta', 'llama', 'barre', 'acompaña']);

function abrir(op) {
  const T = op.THREE, K = root.Taller3D.abrir(T), quieto = op.quieto || (() => false), r = new T.WebGLRenderer(Object.assign({ antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance' }, op.contexto ? { canvas: op.lienzo, context: op.contexto } : { canvas: op.lienzo }));
  r.outputColorSpace = T.SRGBColorSpace; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = 1; r.setClearColor('#efe6da');
  let L = null, mundos = {}, W = 1, H = 1, util = 1, techo = 0, dpr = 1, hora = 0, suyo, nodo, som, actor, ficha, uH, uB, uL, uDaSol, hilo, apoyo = {}, ultima = {}, seg = { k: 0, n: null, p: null }, sen = 0;
  const cam = new T.PerspectiveCamera(40, 1, .1, 900), M4 = () => new T.Matrix4(), v3 = K.v3;

  // ---------- Medidas ----------
  /** Lo útil es la franja de arriba: abajo van el subtítulo y las opciones. El mundo sigue por detrás. */
  /** `u`: alto libre para el mundo; `t`: dónde empieza (debajo del título). */
  function medida(w, h, u, d = 1, t = 0) { techo = t; if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; r.setPixelRatio(d); r.setSize(w, h, false); } util = u || h; if (mundos.aula) mundos.aula.gira(alta()); }
  const alta = () => W / util < 1.4;

  // ---------- Tilo ----------
  async function traerTilo(json, malla) {
    const f = await json('app/personajes/tilo.json'), b = await malla('app/personajes/tilo-0'); ficha = Object.assign({}, Mg.diestra(f), { gestos: Object.assign({}, f.gestos, GESTOS) });
    const geo = A.geometria(T, Mg.guarda(P.abrir(Object.assign({}, f.niveles[0], { colores: f.colores }), b), f)); actor = P.actor(ficha, { quieto, semilla: 8 }); uH = { value: new Float32Array(NH * 4) }; uB = { value: new Float32Array(P.NBOCA * 3) }; uDaSol = { value: 1 };
    uL = { uSol: { value: v3(0, 1, 0) }, uColorSol: { value: v3(1, 1, 1) }, uCielo: { value: v3(1, 1, 1) }, uPiso: { value: v3(1, 1, 1) }, uBorde: { value: v3(1, 1, 1) } }; nodo = new T.Mesh(geo, A.material(T, Object.assign({ uH, uB, uDaSol }, uL))); nodo.frustumCulled = false; nodo.castShadow = true;
    // La sombra sigue al cuerpo que se mueve, no a la malla quieta.
    const md = new T.MeshBasicMaterial(); md.onBeforeCompile = s => { s.uniforms.uH = uH; s.uniforms.uB = uB; s.vertexShader = `attribute vec4 hue, pes, extra; uniform vec4 uH[${NH}]; uniform vec3 uB[${P.NBOCA}];\n` + s.vertexShader.replace('#include <begin_vertex>', 'vec3 p0 = position; int bo = int(extra.x + .5); if (bo > 0) p0 = uB[bo - 1]; vec4 f0 = vec4(0.), f1 = vec4(0.), f2 = vec4(0.); for (int k = 0; k < 4; k++) { int h = int(hue[k] + .5) * 3; f0 += pes[k] * uH[h]; f1 += pes[k] * uH[h + 1]; f2 += pes[k] * uH[h + 2]; } vec4 q0 = vec4(p0, 1.); vec3 transformed = vec3(dot(f0, q0), dot(f1, q0), dot(f2, q0));'); }; md.customProgramCacheKey = () => 'personaje-hondo'; nodo.customDepthMaterial = md;
    som = A.sombras(T, 1); suyo = new T.Group(); suyo.matrixAutoUpdate = false; suyo.add(som.nodo, nodo); actor.poner(0, 0, 0); actor.asentar(1);
  }
  const doble = (m, uno, s) => { const a = v3(), q = new T.Quaternion(), e = v3(), b = v3(), q2 = new T.Quaternion(), e2 = v3(); m.decompose(a, q, e); uno.decompose(b, q2, e2); return { a, q, e, b, q2, e2, s }; };
  /** De un sitio a otro, por el aire: sube un arco y cambia de tamaño en proporción. */
  function entre(A0, B0, u) { if (u >= 1) return B0; if (u <= 0) return A0; const d = doble(A0, B0), l = d.a.distanceTo(d.b), p = d.a.clone().lerp(d.b, u), k = Math.pow(d.e2.x / d.e.x, u) * d.e.x; if (Math.abs(d.e2.x / d.e.x) < .2 || Math.abs(d.e2.x / d.e.x) > 5) { const w = (k - d.e.x) / (d.e2.x - d.e.x); p.copy(d.a).lerp(d.b, w); } p.y += Math.sin(Math.PI * u) * Math.min(l * .16, 3); return M4().compose(p, d.q.slerp(d.q2, suave(u)), v3(k, k, k)); }

  // ---------- La cámara ----------
  /** Una toma se vuelve una mirada: { c, d, gir, alz, fov, dx, dy }. Cabe en lo que haya de pantalla; en PC lo que se explica va a la izquierda y Tilo a la derecha. */
  function mirada(m, n, S) {
    const q = m.toma(n, S, alta()), a = W / util, t = Math.tan(q.fov * G / 2), pc = !alta(), w = q.w / (pc && q.al ? .62 : 1), d = Math.max(q.h / 2 / t / .97, w / 2 / (t * a));
    // En celular, lo que se explica sube hasta el borde y deja abajo el sitio de Tilo.
    return { c: q.c, d, gir: q.gir * G, alz: q.alz * G, fov: q.fov, dx: pc && q.al ? -.24 : 0, dy: !pc && q.al ? lim(.95 - q.h / 2 / (t * d), 0, .43) : 0 };
  }
  const aMundo = (q, M, esc, giro) => ({ c: v3(...q.c).applyMatrix4(M).toArray(), d: q.d * esc, gir: q.gir + giro, alz: q.alz, fov: q.fov, dx: q.dx, dy: q.dy });
  function mezcla(a, b, u) { if (u <= 0) return a; if (u >= 1) return b; const f = b.d / a.d, lejos = f > 2.2 || f < .45, d = Math.pow(f, u) * a.d, w = lejos ? (d - a.d) / (b.d - a.d) : u, o = { c: a.c.map((x, i) => mez(x, b.c[i], w)), d }; for (const k of ['gir', 'alz', 'fov', 'dx', 'dy']) o[k] = mez(a[k], b[k], u); return o; }
  function pon(q) {
    const f = [Math.sin(q.gir) * Math.cos(q.alz), Math.sin(q.alz), Math.cos(q.gir) * Math.cos(q.alz)], C = v3(...q.c); cam.fov = q.fov; cam.aspect = W / util; cam.position.copy(C).addScaledVector(v3(...f), q.d); cam.up.set(0, 1, 0); cam.lookAt(C); cam.near = q.d < 1 ? q.d * .12 : Math.min(.5, q.d * .05); cam.far = q.d < 1 ? Math.max(14, q.d * 900) : 900;
    // El encuadre se corre sin girar la cámara: así la altura no se deforma.
    cam.setViewOffset(W, util, -q.dx * W / 2, q.dy * util / 2 - techo, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return 2 * Math.tan(q.fov * G / 2) / util;
  }
  /** Tilo cerca del vidrio, de pie sobre su disco (o su roca): siempre en la misma esquina y del mismo tamaño, mire a donde mire la toma. */
  function alFrente(q, m) {
    const t = Math.tan(q.fov * G / 2), pc = !alta(), al = pc ? .66 : m.nombre === 'cascada' ? .345 : .37, z = 1.24 * 1.6 / (2 * t * al), nx = pc ? .62 : .6, ny = pc ? -.86 : -.93, f = v3(-Math.sin(q.gir) * Math.cos(q.alz), -Math.sin(q.alz), -Math.cos(q.gir) * Math.cos(q.alz)), d = v3(Math.cos(q.gir), 0, -Math.sin(q.gir)), u = d.clone().cross(f), o = v3(...q.c).addScaledVector(f, -q.d);
    o.addScaledVector(f, z).addScaledVector(d, (nx - q.dx) * t * z * W / util).addScaledVector(u, (ny - q.dy) * t * z); return M4().compose(o, new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), q.gir - (pc ? .3 : .2)), v3(1.6, 1.6, 1.6));
  }

  // ---------- Dónde está Tilo ----------
  function sitio(n, m, S, q) {
    if (n === 'aula') return mundos.aula.pie(alta()); if (n === 'carro') { const a = mundos.parque.asiento(S); return m === mundos.aula ? M4().multiplyMatrices(mundos.aula.MA, a) : a; } return alFrente(q, m);
  }
  const esAula = n => n === 'aula' || n === 'maqueta', MUNDO = n => (esAula(n) ? 'aula' : n === 'cascada' ? 'cascada' : 'parque');
  /** La mirada de una toma, dicha en los metros de otro mundo. */
  function miradaEn(m, n, S) { const de = mundos[MUNDO(n)], q = mirada(de, n, S); if (de === m) return q; const au = mundos.aula; if (m === au && de === mundos.parque) return aMundo(q, au.MA, au.ESC, au.GIRO); if (m === mundos.parque && de === au) return aMundo(q, au.MA.clone().invert(), 1 / au.ESC, -au.GIRO); return null; }

  function luces(m) { const l = m.luces; uL.uSol.value.set(...l.dir).normalize(); uL.uColorSol.value.set(...l.sol); uL.uCielo.value.set(...l.cielo); uL.uPiso.value.set(...l.piso); uL.uBorde.value.set(...l.borde); }
  function sombra(m, q) { if (!m.sol) return; const s = m.sol, R = lim(q.d * .62, 9, 34), c = s.shadow.camera, p = v3(...q.c); s.target.position.copy(p); s.position.copy(p).addScaledVector(v3(...m.dirSol).normalize(), 90); if (c.right !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = 190; c.updateProjectionMatrix(); } s.target.updateMatrixWorld(); }

  // ---------- Los brazos y la mirada ----------
  const inv = M4(), loc = v3(); let ultGesto = '', miro = null;
  function actua(S, m, base, dt) {
    inv.copy(base).invert(); const a = p => loc.set(...p).applyMatrix4(inv).toArray(), ojo = cam.position.toArray(), carro = S.tilo.a === 'carro' && S.tilo.u > .5;
    let mi = S.mira === 'alumno' || S.mira === 'camara' || !S.mira ? a(ojo) : a(m.punto(S.mira, S)); const l = Math.hypot(...mi) || 1; if (l > 6) mi = mi.map(x => x * 6 / l); actor.mirar(mi); actor.expresion(L.CARA[S.cara] || S.cara || 'E0');
    // Señala con la derecha, el brazo estirado de verdad hacia la cosa; la luz llega hasta ella.
    const h = ficha.j.braI, B = .31, quiere = S.senala && !carro; if (quiere) { const p = m.punto(S.senala, S), q = a(p), d = [q[0] - h[0], q[1] - h[1], q[2] - h[2]], n = Math.hypot(...d) || 1, z = Math.max(d[2] / n, .16), y = d[1] / n, u = [Math.min(d[0] / n, -.62 * Math.abs(y), -.12), y, z], k = Math.hypot(...u); seg.p = p; seg.b = u.map((x, i) => h[i] + x / k * Math.min(B * .97, n)); }
    seg.k = lim(seg.k + (quiere ? dt / .28 : -dt / .16), 0, 1); if (quieto()) seg.k = quiere ? 1 : 0; const v = m.parqueV || 0;
    if (carro) { const agarre = [[-.2, .55, .2], [.2, .55, .2]]; actor.toca('I', agarre[0], .9, .3); actor.toca('D', agarre[1], .9, .3); const w = suave(v / 16) * (1 - S.hielo); actor.postura({ pi: -4 * w, hi: 4 * w, oIa: -30 * w, oDa: -30 * w, oIr: 12 * w, oDr: 12 * w, qa: 16 * w, est: .02 * w }); }
    else if (quiere || seg.k > .02 && seg.b) { actor.toca('I', quiere ? seg.b : null, 0, .3); actor.toca('D', null); actor.postura({ dI: 1, pg: -5, pi: 1 }); } else { actor.toca('I', null); actor.toca('D', null); actor.postura({}); }
    if (dt > 0) { let d = Math.min(dt, .1); while (d > 0) { actor.paso(Math.min(.025, d)); d -= .025; } } else actor.paso(0); uH.value.set(actor.huesos); uB.value.set(actor.boca); nodo.rotation.y = actor.lugar.g;
    if (carro && v > 2 && !S.hielo) aire(v); // la punta de la bufanda aletea con el viento
    ['I', 'D'].forEach((q, j) => { const p = actor.info['pie' + q], al = Math.max(0, p[1] - ficha.suela), k = .125 + al * .5; som.pon(0, j, p[0], p[2] + .022, k, 0, 0, k * 1.32, .42 / (1 + al * 13)); }); som.pon(0, 2, .05, .02, .3, 0, 0, .16, .16); som.nodo.visible = !carro;
  }
  function aire(v) { const w = suave(v / 14), an = (.5 + .35 * Math.sin(hora * 17)) * w; for (const [h, k] of [['tel1', .55], ['tel2', 1.1]]) { const o = P.N[h] * 12, X = uH.value, j = ficha.j[h], c = Math.cos(an * k), s = Math.sin(an * k), p = [0, 1, 2].map(i => X[o + 4 * i] * j[0] + X[o + 4 * i + 1] * j[1] + X[o + 4 * i + 2] * j[2] + X[o + 4 * i + 3]); for (let q = 0; q < 4; q++) { const x = X[o + q] - (q === 3 ? p[0] : 0), y = X[o + 4 + q] - (q === 3 ? p[1] : 0); X[o + q] = x * c - y * s + (q === 3 ? p[0] : 0); X[o + 4 + q] = x * s + y * c + (q === 3 ? p[1] : 0); } } }
  function manoEnMundo(base) { const M = actor.huesos, o = P.N.manI * 12, m = ficha.j.manI, d = ficha.j.dedI, p = [0, 1, 2].map(i => m[i] + (d[i] - m[i]) * 1.7), x = [0, 1, 2].map(i => M[o + 4 * i] * p[0] + M[o + 4 * i + 1] * p[1] + M[o + 4 * i + 2] * p[2] + M[o + 4 * i + 3]); return v3(...x).applyMatrix4(base).toArray(); }

  // ---------- Un cuadro ----------
  const capa = new T.Scene(), orto = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1); let hueco, borde;
  function hacerCapa() { hueco = new T.Mesh(new T.CircleGeometry(1, 72), new T.MeshBasicMaterial({ color: '#000' })); Object.assign(hueco.material, { depthTest: false, depthWrite: false, colorWrite: false, stencilWrite: true, stencilFunc: 519, stencilRef: 1, stencilZPass: 7681, stencilZFail: 7681, stencilFail: 7681 }); borde = new T.Mesh(new T.RingGeometry(.985, 1.03, 72), new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, depthTest: false })); capa.add(hueco, borde); }
  const enCirculo = (m, si) => { m.escena.traverse(o => { for (const x of o.material ? [].concat(o.material) : []) { x.stencilWrite = si; x.stencilFunc = si ? 514 : 519; x.stencilRef = 1; } }); };
  function unMundo(m, q, S, base, dt, conTilo) {
    const u = pon(q); luces(m); m.escena.add(suyo, hilo.g); suyo.matrix.copy(base); suyo.updateMatrixWorld(true); nodo.castShadow = S.tilo.a === 'carro'; if (conTilo) actua(S, m, base, dt); const enCarro = S.tilo.a === 'carro' && S.tilo.u > .5; seg.mano = manoEnMundo(base);
    hilo.pon(seg.mano, seg.p || seg.mano, seg.p && !enCarro ? suave(seg.k) : 0, hora, cam, u);
    for (const [n, k] of Object.entries(apoyo)) k.visible = false; const ap = apoyo[m.nombre]; if (ap) { m.escena.add(ap); ap.visible = S.tilo.a !== 'carro' ? S.tilo.u > .35 : S.tilo.u < .3; ap.matrix.copy(ultima[m.nombre + 'A'] || base); ap.matrixWorldNeedsUpdate = true; }
    m.letras.traverse(o => { if (o.isSprite) o.visible = false; }); const px = alta() ? 17 : 22; for (const [s, k, p] of m.rot || []) { s.position.set(...p); K.escala(s, cam, u, px, k); } sombra(m, q); r.render(m.escena, cam);
  }
  /** La toma de cada mundo cuando se llega de golpe (al saltar a una parte). */
  const CASA = { aula: 'maqueta', parque: 'loma', cascada: 'cascada' };
  function pinta(S, dt, gestos) {
    hora += dt; for (const g of gestos || []) if (g.gesto) actor.gesto(g.gesto, { lado: g.lado || (UNA.has(g.gesto) ? 'I' : 'D') });
    const pasa = S.mundo.u < 1 && S.mundo.de !== S.mundo.a, B = mundos[S.mundo.a], A0 = pasa ? mundos[S.mundo.de] : null, crece = S.mundo.modo === 'crece'; mundos.parque.mueve(S, hora); for (const m of new Set([A0, B])) if (m && m !== mundos.parque) m.mueve(S, hora); mundos.parque.parqueV = mundos.parque.q.v; mundos.aula.parqueV = 0;
    const cam1 = S.camara, enB = miradaEn(B, cam1.a, S), deB = cam1.u < 1 ? miradaEn(B, cam1.de, S) : null, qB = enB ? (deB ? mezcla(deB, enB, cam1.u) : enB) : ultima[B.nombre] || mirada(B, CASA[B.nombre], S);
    // Dónde va Tilo en el mundo que manda.
    const lugar = (m, q) => { const n = S.tilo, fin = miradaEn(m, cam1.a, S) || q, b = sitio(n.a, m, S, fin); if (n.u >= 1 || n.de === n.a) return b; const ini = sitio(n.de, m, S, deB && m === B ? deB : fin); return entre(ini, b, n.u); };
    r.clear(); r.info.reset && r.info.reset();
    if (!pasa) { seg.puerta = null; const b = lugar(B, qB); if (S.tilo.a !== 'carro') ultima[B.nombre + 'A'] = sitio(S.tilo.a, B, S, miradaEn(B, cam1.a, S) || qB); mundos.aula.cerca = B === mundos.aula && S.tilo.a === 'carro' ? S.tilo.u : 0; unMundo(B, qB, S, b, dt, true); ultima[B.nombre] = qB; ultima[B.nombre + 'T'] = b; return; }
    const u = S.mundo.u; let qA, bA; if (crece) { qA = miradaEn(A0, cam1.a, S); const de = miradaEn(A0, cam1.de, S); qA = mezcla(de, qA, cam1.u); bA = lugar(A0, qA); mundos.aula.cerca = 1; } else { qA = ultima[A0.nombre] || mirada(A0, CASA[A0.nombre], S); bA = ultima[A0.nombre + 'T'] || alFrente(qA, A0);
      // Si al otro lado aparece en otro sitio, se mete por la puerta: nunca hay dos Tilos a la vista.
      if (!seg.puerta) seg.puerta = seg.mano ? v3(...seg.mano) : v3().setFromMatrixPosition(bA); if (B === mundos.aula) bA = bA.clone().scale(v3(1, 1, 1).multiplyScalar(Math.max(.001, 1 - u * 4))); }
    // El mundo de antes y, dentro del círculo, el nuevo.
    unMundo(A0, qA, S, bA, dt, true); const w = (crece ? v3(...qA.c) : v3().copy(seg.puerta)).project(cam), a = W / H, cx = crece ? w.x : lim(w.x, -1, 1), cy = lim(w.y, -1, 1), max = Math.hypot((1 + Math.abs(cx)) * a, 1 + Math.abs(cy)) * 1.05, e = max * Math.pow(u, crece ? 1.5 : 1.7);
    orto.left = -a; orto.right = a; orto.updateProjectionMatrix(); for (const c of [hueco, borde]) { c.position.set(cx * a, cy, 0); c.scale.set(e, e, 1); } hueco.visible = true; borde.visible = false; r.clearDepth(); r.render(capa, orto);
    enCirculo(B, true); [nodo, som.nodo].forEach(o => { o.material.stencilWrite = true; o.material.stencilFunc = 514; o.material.stencilRef = 1; }); const bB = lugar(B, qB); if (S.tilo.a !== 'carro') ultima[B.nombre + 'A'] = bB; unMundo(B, qB, S, bB, 0, false); enCirculo(B, false); [nodo, som.nodo].forEach(o => { o.material.stencilWrite = false; o.material.stencilFunc = 519; });
    hueco.visible = false; borde.visible = true; borde.material.opacity = 1 - u * u; r.render(capa, orto); ultima[B.nombre] = qB; ultima[B.nombre + 'T'] = bB;
  }

  async function cargar(lec) {
    L = lec; hacerCapa(); hilo = K.hilo(); const pq = mundos.parque = root.MundoParque.abrir(K, L); mundos.cascada = root.MundoCascada.abrir(K, L, root.Pista); await Promise.all([traerTilo(op.json, op.malla), root.MundoAula.abrir(K, L, pq, { json: op.json, aula: op.aula || 'app/sala/aula/', Aula: root.Aula, Modulo: root.Modulo }).then(m => { mundos.aula = m; })]);
    // En qué se para: un disco de luz en el parque y una roca en la cascada.
    const d = new T.Group(); d.add(K.malla([[K.palo(.44, .05, 32, .5), K.pos(0, -.027, 0), '#fff3df'], [new T.TorusGeometry(.47, .028, 8, 40), K.pos(0, -.02, 0, [Math.PI / 2, 0, 0]), K.COLOR.oro], [K.palo(.02, .16, 24, .36), K.pos(0, -.13, 0, [Math.PI, 0, 0], [1, 1, 1]), '#e9c98a']], { mat: new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5a4a28', fog: false }), sombra: false })); apoyo = { parque: d, cascada: d.clone() }; for (const k of Object.values(apoyo)) { k.matrixAutoUpdate = false; k.traverse(o => { if (o.material) o.material.fog = false; }); }
  }
  return { cargar, medida, pinta, hablar: f => actor && actor.hablar(f), get actor() { return actor; }, get mundos() { return mundos; }, K, r, cam, alta, olvida() { ultima = {}; seg.puerta = null; seg.mano = null; }, get medidas() { return { llamadas: r.info.render.calls, triangulos: r.info.render.triangles }; } };
}
root.Escenario3D = { abrir };
})(typeof window !== 'undefined' ? window : globalThis);
