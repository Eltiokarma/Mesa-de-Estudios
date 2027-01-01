/* Una célula de la piel de la cebolla morada, entera y cortada por delante. 1 unidad = 10 micrómetros: mide 300 × 60, como las de verdad (docs/biologia-osmosis.md).
   La bolsa tiene el volumen exacto que dice el motor (S.V); los puntos de adentro son siempre los mismos, así que al encogerse quedan más juntos; los de sal van con la concentración.
   S: V volumen · sal g/L afuera · flujo de −1 (sale agua) a 1 (entra) · rPared, rMem, rPart, rSal, rAgua letreros · prieta la pared empuja */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./piezas-celula.js') : root.PiezasCelula, n ? require('./motor-osmosis.js') : root.MotorOsmosis); if (n) module.exports = api; else root.MundoCelula = api; })(typeof window !== 'undefined' ? window : globalThis, function (P, M) {
'use strict';
const L = { a: 15, b: 3, c: 2.5, n: 9 }, GROSOR = .34, ESC = 1e-2, N_DENTRO = 34, CIELO = [[0, '#0b3540'], [.3, '#125463'], [.6, '#1b7280'], [1, '#2a8f98']];
/** Dónde van las vecinas: las mismas en la maqueta. */
const VECINAS = [[-15.5, 7], [15.5, 7], [-15.5, -7], [15.5, -7], [-31, 0], [31, 0]];
const { lim, mez } = P, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const az = P.azarDe(71), sitioAzar = (a, b, c) => [(az() * 2 - 1) * a, (az() * 2 - 1) * b, (az() * 2 - 1) * c];
/** Repartidos sin amontonarse: de varios candidatos, el que cae más lejos de los demás. */
function reparte(n, a, b, c, ok = () => true) { const l = []; while (l.length < n) { let mejor = null, d = -1; for (let i = 0; i < 14; i++) { const p = sitioAzar(a, b, c); if (!ok(p)) continue; const q = l.reduce((m, r) => Math.min(m, Math.hypot(p[0] - r[0], (p[1] - r[1]) * 1.6, p[2] - r[2])), 99); if (q > d) { d = q; mejor = p; } } if (mejor) l.push(mejor); } return l; }
const ADENTRO = reparte(N_DENTRO, .9, .84, .8), CERCA2 = ADENTRO.reduce((m, p, i) => (i !== 3 && Math.abs(Math.hypot((p[0] - ADENTRO[3][0]) * 15, (p[1] - ADENTRO[3][1]) * 3) - 4.5) < Math.abs(Math.hypot((ADENTRO[m][0] - ADENTRO[3][0]) * 15, (ADENTRO[m][1] - ADENTRO[3][1]) * 3) - 4.5) ? i : m), 0) /* otra a mano, para señalar dos */, AFUERA = reparte(260, 19.5, 5.4, 2.4), POR_SAL = N_DENTRO / (P.volumen(L.a, L.b, L.c, L.n) * M.D.osmCebolla), VOL_AFUERA = 8 * 19.5 * 5.4 * 2.4;
/** Cuántos puntos de sal hay repartidos en toda la caja para esa concentración: la misma escala que los de adentro. */
const cuantaSal = S => Math.min(AFUERA.length, M.osm(S) * POR_SAL * VOL_AFUERA);
/** La pared, el tejido y la bolsa de una célula, para el mundo y para la maqueta: así una es la otra a otra escala. */
function pared(K, Z, k = 1) { return Z.marcoRedondo(L.a * k, L.b * k, GROSOR * k, L.c * 2 * k, .8 * k); }
function abrir(K, Lec) {
  const T = K.T, Z = P.abrir(K), esc = new T.Scene(), C = P.COLOR; esc.add(K.cielo(260, CIELO));
  const hemi = new T.HemisphereLight('#e8fbff', '#2b5a60', 1.7), sol = new T.DirectionalLight('#fff4dd', 2.0); sol.position.set(-14, 22, 30); esc.add(hemi, sol);
  // ---------- La pared, firme y con huecos ----------
  const gPared = new T.Group(), mPared = new T.MeshPhongMaterial({ color: C.pared, emissive: '#26400f', shininess: 20, fog: false }), aro = new T.Mesh(pared(K, Z), mPared), fondo = new T.Mesh(new T.PlaneGeometry(L.a * 2, L.b * 2), new T.MeshLambertMaterial({ color: '#3d6b4a', fog: false })); fondo.position.z = -L.c - .5; gPared.add(aro, fondo); esc.add(gPared);
  // Los huecos de la pared: muescas oscuras en el corte. De verdad miden nanómetros; aquí se agrandan para verlos.
  { const l = [], q = K.palo(.075, .72, 8); for (let x = -13.6; x <= 13.7; x += 1.36) for (const s of [-1, 1]) l.push([q, K.pos(x, s * (L.b + GROSOR / 2), L.c + .03, [0, 0, 0], [1, 1, .5]), '#2f5a24']); for (let y = -2; y <= 2.1; y += 1) for (const s of [-1, 1]) l.push([q, K.pos(s * (L.a + GROSOR / 2), y, L.c + .03, [0, 0, Math.PI / 2], [1, 1, .5]), '#2f5a24']); gPared.add(K.malla(l, { sombra: false, mat: new T.MeshBasicMaterial({ vertexColors: true, fog: false }) })); }
  // Las vecinas, apagadas: una célula nunca está sola en la piel de la cebolla.
  { const g = Z.marcoRedondo(L.a, L.b, GROSOR * .6, L.c * 1.6, .8), m = new T.MeshLambertMaterial({ color: '#3f7f6d', transparent: true, opacity: .5, fog: false }), b = new T.MeshLambertMaterial({ color: '#8a4aa0', emissive: '#2a1236', transparent: true, opacity: .6, fog: false }), caja = new T.BoxGeometry(L.a * 1.94, L.b * 1.9, 2); for (const [x, y] of VECINAS) { const a = new T.Mesh(g, m), c = new T.Mesh(caja, b); a.position.set(x, y, -3.2); c.position.set(x, y, -4.2); esc.add(a, c); } }
  // ---------- La bolsa viva ----------
  const agua = Z.bolsa({ mat: { color: C.morado, emissive: '#3c0f45', transparent: true, opacity: .5, depthWrite: false }, orden: 4 }), mem = Z.bolsa({ mat: { color: '#7d3388', emissive: '#4a1756', side: T.BackSide }, orden: 1 }), borde = Z.cordon(C.membrana, .2); esc.add(agua.m, mem.m, borde.m);
  const part = Z.puntos(N_DENTRO, C.particula, { fino: 14, orden: 5, brilla: .42, mat: { transparent: true } }), sal = Z.puntos(AFUERA.length, C.sal, { fino: 12, brilla: .5, orden: 3 }), gotas = Z.puntos(150, C.agua, { fino: 10, brilla: .5, orden: 6, mat: { transparent: true, opacity: .95 } }); esc.add(part.m, sal.m, gotas.m);
  // Los hilitos que quedan entre la membrana y la pared (hebras de Hecht).
  const hebra = new T.InstancedMesh(new T.CylinderGeometry(.022, .022, 1, 5), new T.MeshBasicMaterial({ color: '#f7a3c0', fog: false }), 26); hebra.frustumCulled = false; esc.add(hebra); const ANG = Array.from({ length: 26 }, (_, i) => (i + .5) / 26 * 2 * Math.PI);
  // La pared empuja: flechas hacia adentro cuando la célula la aprieta.
  const empuja = new T.Group(); { const l = []; for (const x of [-10, -5, 0, 5, 10]) for (const s of [-1, 1]) l.push([K.palo(.12, .9, 8), K.pos(x, s * 4.5, L.c), C.pared], [K.cono(.34, .6, 10), K.pos(x, s * 3.85, L.c, [s > 0 ? Math.PI : 0, 0, 0]), C.pared]); empuja.add(K.malla(l, { sombra: false, mat: new T.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, depthTest: false }) })); empuja.children[0].renderOrder = 9; esc.add(empuja); }
  const letras = new T.Group(); esc.add(letras); const rot = (t, c, op) => { const s = K.letrero([[t, P.TINTA[c]]], Object.assign({ borde: C[c] }, op)); letras.add(s); return s; };
  const R = { pared: rot('pared', 'pared', { ancla: [.5, 1] }), mem: rot('membrana', 'membrana', { ancla: [.5, 0] }), part: rot('partículas disueltas', 'particula', { ancla: [.5, .5] }), sal: rot('sal disuelta', 'sal', { ancla: [.5, 1] }), agua: rot('sale agua', 'agua', { ancla: [.5, 0] }), entra: rot('entra agua', 'agua', { ancla: [.5, 0] }) };
  let f = P.forma(1, L), reloj = 0, antes = 0;
  const bulle = (p, i, q, t) => [p[0] + Math.sin(t * 1.3 + i * 2.1) * q, p[1] + Math.sin(t * 1.7 + i * 1.3) * q, p[2] + Math.cos(t * 1.1 + i * 3.7) * q];
  const W = {
    nombre: 'celula', agua: 1, escena: esc, sol: null, letras, rot: [], apoyo: 1, delante: 1, tomas: ['celula', 'capas', 'orilla', 'dibujo'], sitios: [], ESC, luces: { sol: [.75, .7, .6], cielo: [.6, .72, .75], piso: [.2, .36, .4], borde: [.5, .7, .75], dir: [-.45, .7, .55] },
    get forma() { return f; },
    mueve(S, t) {
      reloj += lim(t - antes, 0, .1); antes = t; f = P.forma(S.V, L); const k = f.k; agua.pon(f, -.09); mem.pon(f, -.04); borde.pon(Object.assign({}, f, { a: f.a - .16, b: f.b - .16 })); gPared.scale.set(k, k, 1);
      part.limpia(); ADENTRO.forEach((p, i) => part.pon(bulle([p[0] * f.a, p[1] * f.b, p[2] * f.c], i, .09, reloj), .23)); part.cierra();
      // La sal ocupa lo de afuera y también el hueco entre la pared y la membrana.
      const n = cuantaSal(S.sal); sal.limpia(); AFUERA.forEach((p, i) => { const u = lim(n - i, 0, 1); if (!u) return; const q = bulle(p, i, .14, reloj), e = Math.pow(Math.pow(Math.abs(q[0]) / (f.a + .28), f.n) + Math.pow(Math.abs(q[1]) / (f.b + .28), f.n) + Math.pow(Math.abs(q[2]) / (f.c + .5), f.n), 1 / f.n); const enPared = Math.abs(q[1]) > L.b * k - .2 && Math.abs(q[1]) < L.b * k + GROSOR + .2 && Math.abs(q[0]) < L.a * k + .6 || Math.abs(q[0]) > L.a * k - .2 && Math.abs(q[0]) < L.a * k + GROSOR + .2 && Math.abs(q[1]) < L.b * k + .6; if (!enPared) sal.pon(q, .2 * u * lim((e - 1) * 14, 0, 1)); }); sal.cierra();
      // Agua que cruza: gotas por toda la orilla. Sale o entra según S.flujo; quieta, cruzan igual en los dos sentidos.
      gotas.limpia(); const w = S.flujo; for (let i = 0; i < 60; i++) { const d0 = (i + .5) / 60 * 2 * Math.PI, s = P.piel([Math.cos(d0) * 1, Math.sin(d0), Math.sin(i * 7.3) * .3 + .25], f), v = w < 0 ? 1 : -1, fz = Math.abs(w); if (i / 60 >= fz) continue; const u = (reloj * .55 + (i * .618) % 1) % 1, z = mez(-1.1, 1.5, u) * v; gotas.pon(s.p.map((x, j) => x + s.n[j] * z), .21 * Math.sin(Math.PI * u) ** .5); } gotas.cierra();
      const sep = 1 - S.V; hebra.visible = sep > .03; if (hebra.visible) { ANG.forEach((a, i) => { const s = P.piel([Math.cos(a), Math.sin(a), .2], f), q = [Math.cos(a) * 40, Math.sin(a) * 40], e = Math.max(Math.abs(q[0]) / L.a, Math.abs(q[1]) / L.b), b = [lim(s.p[0] + (q[0] / e - s.p[0]) * .55, -L.a, L.a), Math.abs(q[1]) / L.b >= e * .999 ? Math.sign(q[1]) * L.b : lim(q[1] / e, -L.b, L.b), s.p[2] * .9]; if (Math.abs(q[0]) / L.a >= e * .999) b[0] = Math.sign(q[0]) * L.a; hebra.setMatrixAt(i, K.entre(s.p, b)); }); hebra.instanceMatrix.needsUpdate = true; }
      const pr = suave(S.prieta); empuja.visible = pr > .02; empuja.children[0].material.opacity = pr; empuja.children[0].scale.set(1, 1 + .04 * Math.sin(reloj * 4), 1); mPared.emissive.set('#26400f').lerp(K.col('#6b9a2a'), pr * .8);
      this.rot = [[R.pared, S.rPared, [-9, (L.b + GROSOR) * k + .5, L.c]], [R.mem, S.rMem, [4, -f.b * .97 - .35, f.c]], [R.part, S.rPart, [0, 0, f.c]], [R.sal, S.rSal, [8.5, 4.4, L.c]], [w > 0 ? R.entra : R.agua, S.rAgua, [-7.5, -L.b - 1.1, L.c]]];
    },
    punto(n) { return { celula: [0, 0, L.c], agua: [-5, .4, f.c], particula: [ADENTRO[3][0] * f.a, ADENTRO[3][1] * f.b, f.c], pared: [-9, L.b + .2, L.c], membrana: [4, -f.b, f.c * .6], sal: [8.5, 4.6, 1], hueco: [-f.a - .4, 0, f.c * .5], huecoD: [f.a + .3, .6, f.c * .6], orilla: [f.a - .16, .3, 1.6], particula2: [ADENTRO[CERCA2][0] * f.a, ADENTRO[CERCA2][1] * f.b, f.c], paredDA: [12.4, L.b + .2, L.c], paredDB: [12.4, -L.b - .2, L.c], bajoI: [-9, -L.b - .4, L.c], bajoC: [1, -L.b - .4, L.c], membranaB: [7.6, -f.b, f.c * .6], paredB: [-6, L.b + .2, L.c], bajoM: [9.5, -L.b - .4, L.c] }[n] || [0, 0, 0]; },
    /** Cuánto ocupa cada cosa, para que Kaira se ponga al lado y no encima. */
    bulto(n) { const c = this.punto(n); return /^bajo/.test(n) ? { c, r: .1, h: .1 } : n === 'huecoD' || n === 'orilla' ? { c, r: .9, h: 1 } : n === 'membrana' ? { c, r: .6, h: .5 } : { c, r: .8, h: .8 }; },
    toma(n, S, alta) { return { celula: { c: [0, 0, 0], w: 35, h: 13, gir: 0, alz: 9, fov: 30, al: 1 }, capas: { c: [-7.2, 1.2, 1.5], w: 16.5, h: 8.6, gir: -16, alz: 12, fov: 30, al: 1 }, orilla: { c: [8.6, -1.6, 1.6], w: 15, h: 8, gir: 14, alz: 7, fov: 30, al: 1 }, dibujo: { c: [0, 0, 0], w: 37, h: 7.6, gir: 0, alz: 0, fov: 26 } }[n]; },
    /** Kaira entra (o sale) por aquí cuando el mundo que sigue nace dentro de este. */
    baja: () => K.pos(12.9, 0, 1.6, [0, 0, 0], .02),
    /** Para la pizarra: pared, membrana y partículas, vistas de frente. */
    lineas(S) { const l = [], g = P.forma(S.V, L), k = g.k, rr = (a, b, n, z, t) => l.push({ t, p: Array.from({ length: 73 }, (_, i) => { const x = i / 72 * 2 * Math.PI, s = P.piel([Math.cos(x), Math.sin(x), 0], { a, b, c: 1, n }); return [s.p[0], s.p[1], z]; }) }); rr((L.a + GROSOR) * k, (L.b + GROSOR) * k, 9, L.c, 'i'); rr(L.a * k * .985, L.b * k * .97, 9, L.c, 'i'); rr(g.a * .955, g.b * .87, g.n, L.c, 'h'); ADENTRO.slice(0, 18).forEach(p => l.push({ t: 'o', p: Array.from({ length: 9 }, (_, i) => [p[0] * g.a * .88 + .26 * Math.cos(i / 4 * Math.PI), p[1] * g.b * .75 + .26 * Math.sin(i / 4 * Math.PI), L.c]) })); return l; },
    clave: S => S.V.toFixed(3),
  };
  void Lec; return W;
}
return { abrir, L, VECINAS, GROSOR, ESC, pared, cuantaSal, N_DENTRO, ADENTRO, AFUERA };
});
