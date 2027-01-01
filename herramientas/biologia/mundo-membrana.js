/* La membrana vista de costado, a la medida de las moléculas. 1 unidad = 1 nanómetro. A la izquierda, adentro de la célula; a la derecha, afuera.
   Grosor de cabeza a cabeza 4,4 nm; un lípido cada 0,64 nm²; el agua cruza sobre todo entre los lípidos, como en la cebolla. Dibujamos poquísima agua: de verdad no quedan huecos.
   S: corre 0|1 el agua se mueve · cuenta 0→1 pasan las que se cuentan · entran cuántas entran (8 o 3) · salM 0→1 la sal afuera · reb, reb2 0→1 un rebote, afuera y adentro · rAd, rAf, rMe, rCu letreros */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./piezas-celula.js') : root.PiezasCelula); if (n) module.exports = api; else root.MundoMembrana = api; })(typeof window !== 'undefined' ? window : globalThis, function (P) {
'use strict';
const { lim, mez } = P, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, X = 2.2, N = 8, ESC = .0016, ORILLA = [12.9, 0, 1.55] /* la membrana de la célula encogida, en su mundo */, CIELO = [[0, '#0a2f3b'], [.35, '#114a5a'], [.7, '#1a6675'], [1, '#247f8c']];
const az = P.azarDe(913), R_AGUA = .16, R_SAL = .36, R_AZ = .47;
const ALTO = 7.2;      // alto del pedazo de membrana que se ve
/** Las que se cuentan: cada una cruza por su propio sitio, repartidas de arriba abajo. */
const CARRIL = Array.from({ length: N }, (_, i) => ({ sale: mez(-2.45, 2.35, (i + .25) / N), entra: mez(-2.2, 2.6, (i + .25) / N), z: .9 + .5 * Math.sin(i * 2.4) })), ORDEN = [3, 6, 1, 4, 7, 0, 5, 2];
/** Dónde va la que cruza en el carril i cuando lleva u de su camino (0 a 1). */
const cruza = (i, u, sale) => { const c = CARRIL[i], e = suave(u), x = mez(-4.3, 4.3, e) * (sale ? 1 : -1), y = (sale ? c.sale : c.entra) + Math.sin(u * 9 + i) * .13; return [x, y, c.z]; };
/** Cuántas ya cruzaron cuando la cuenta va en `q`: es lo que dice el letrero. */
const PASA = 1.7, avance = (q, k, n = N) => lim((q * (N + PASA) - k) / PASA, 0, 1), contadas = (q, n) => { let a = 0; for (let k = 0; k < n; k++) if (avance(q, k * N / n) >= .62) a++; return a; };
const nubeDe = (n, x0, x1, r) => { const l = []; let i = 0; while (l.length < n && i++ < 9000) { const p = [mez(x0, x1, az()), (az() * 2 - 1) * 3.6, mez(-1.5, 1.5, az())]; if (l.every(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > r)) l.push(p); } return l; };
const AD = nubeDe(6, -7.6, -3.9, 1.5), AF = nubeDe(6, 3.9, 7.6, 1.5).map((p, i) => [-AD[i][0], -AD[i][1] * .9, p[2]]), SALES = nubeDe(9, 3.6, 7.6, 1.15), AGUA = [nubeDe(75, -8.2, -3.05, .5), nubeDe(75, 3.05, 8.2, .5)];
function abrir(K) {
  const T = K.T, Z = P.abrir(K), C = P.COLOR, esc = new T.Scene(); esc.add(K.cielo(300, CIELO)); const hemi = new T.HemisphereLight('#eefcff', '#33565e', 1.8), sol = new T.DirectionalLight('#fff3da', 1.9); sol.position.set(-6, 12, 16); esc.add(hemi, sol);
  // ---------- Dos filas de lípidos: una cabeza y dos colas cada uno ----------
  const cab = [], col = [], PASO = .8; for (let y = -ALTO; y <= ALTO; y += PASO) for (let z = -5.6; z <= 1.3; z += PASO) for (const s of [-1, 1]) { const a = (Math.round(z / PASO) % 2) * PASO / 2, yy = y + a + (az() - .5) * .14, zz = z + (az() - .5) * .14; cab.push([s * (X + (az() - .5) * .16), yy, zz]); for (const d of [-.15, .15]) col.push([s, yy + d, zz + (az() - .5) * .16, (az() - .5) * .16]); }
  const cabezas = new T.InstancedMesh(new T.SphereGeometry(.4, 16, 11), new T.MeshPhongMaterial({ color: C.membrana, emissive: '#5a1230', shininess: 50, specular: '#8a5a68', fog: false }), cab.length), colas = new T.InstancedMesh(new T.CylinderGeometry(.1, .08, 2.02, 6), new T.MeshLambertMaterial({ color: '#f3c9b0', emissive: '#5a3a2c', fog: false }), col.length), M4 = new T.Matrix4();
  cab.forEach((p, i) => cabezas.setMatrixAt(i, M4.makeTranslation(...p))); col.forEach(([s, y, z, g], i) => colas.setMatrixAt(i, K.pos(s * 1.04, y + g * .4, z, [0, 0, Math.PI / 2 + g]))); for (const m of [cabezas, colas]) { m.frustumCulled = false; esc.add(m); }
  const agua = Z.puntos(170, C.agua, { fino: 10, brilla: .3 }), cuenta = Z.puntos(80, '#3fc6ff', { fino: 12, brilla: .62, orden: 6, mat: { depthTest: false, transparent: true } }), azu = Z.puntos(14, C.particula, { fino: 16 }), sal = Z.puntos(12, C.sal, { fino: 16, brilla: .4 }); esc.add(agua.m, cuenta.m, azu.m, sal.m);
  const letras = new T.Group(); esc.add(letras); const rot = (l, c, op) => { const s = K.letrero(l.map(t => [t, P.TINTA[c] || K.COLOR.tinta]), Object.assign({ borde: C[c] || K.COLOR.tinta }, op)); letras.add(s); return s; }, hechos = {}, cifra = (t, op) => hechos[t] || (hechos[t] = rot([t], 'agua', Object.assign({ px: 1.15 }, op)));
  const RT = { ad: rot(['adentro de la célula'], 'x', { ancla: [.5, 0] }), af: rot(['afuera'], 'x', { ancla: [.5, 0] }), me: rot(['membrana'], 'membrana', { ancla: [.5, 0] }), sal: rot(['sal'], 'sal', { ancla: [.5, 1] }) };
  let reloj = 0, antes = 0, q = {};
  const bulle = (p, i, a, t) => [p[0] + Math.sin(t * 1.1 + i * 2.1) * a, p[1] + Math.sin(t * .9 + i * 1.3) * a, p[2] + Math.cos(t * .7 + i * 3.7) * a];
  /** El rebote que se mira de cerca: llega a la cabeza, choca y se va; el agua que estaba delante se va con ella. */
  const rebote = (u, s) => { const x0 = 5.6, x1 = X + .4 + R_SAL + .1, v = lim(u, 0, 1); return { x: s * (v < .42 ? mez(x0, x1, Math.pow(v / .42, 1.15)) : mez(x1, x0 + .6, suave((v - .42) / .58))), y: s > 0 ? .55 : -.5, z: 1.5, fuera: suave((v - .42) / .5) }; }, JUNTO = [[.05, .62], [-.1, -.6], [.34, .1], [.28, -.25], [.18, .34]];
  return {
    nombre: 'membrana', agua: 1, escena: esc, sol: null, letras, rot: [], apoyo: 1, delante: 1, tomas: ['membrana', 'choque', 'choqueAdentro', 'conteo'], sitios: [], ESC, luces: { sol: [.75, .7, .6], cielo: [.6, .72, .75], piso: [.2, .36, .4], borde: [.5, .7, .75], dir: [-.45, .7, .55] },
    ancla: { en: 'celula', M: new T.Matrix4().makeScale(ESC, ESC, ESC).setPosition(...ORILLA), esc: ESC, giro: 0 },
    mueve(S, t) {
      const d = lim(t - antes, 0, .1) * S.corre; antes = t; reloj += d; const u1 = S.reb > 0 && S.reb < 1, u2 = S.reb2 > 0 && S.reb2 < 1, k = suave(S.salM); q = { r1: rebote(S.reb, 1), r2: rebote(S.reb2, -1) };
      azu.limpia(); AD.forEach((p, i) => { if (u2 && i === 0) azu.pon([q.r2.x, q.r2.y, q.r2.z], R_AZ); else azu.pon(bulle(p, i, .3, reloj), R_AZ); }); AF.forEach((p, i) => azu.pon(bulle(p, i + 9, .3, reloj), R_AZ)); azu.cierra();
      sal.limpia(); SALES.forEach((p, i) => { if (u1 && i === 0) return sal.pon([q.r1.x, q.r1.y, q.r1.z], R_SAL * 1.1); sal.pon(bulle([p[0] + (1 - k) * 9, p[1], p[2]], i + 20, .34, reloj), R_SAL * lim(k * 1.4, 0, 1)); }); sal.cierra();
      agua.limpia(); AGUA.forEach((l, j) => l.forEach((p, i) => agua.pon(bulle(p, i + j * 80, .34, reloj * 1.8), R_AGUA))); agua.cierra();
      cuenta.limpia(); const n = Math.round(S.entran), c = S.cuenta;
      if (c > 0) { for (let i = 0; i < N; i++) cuenta.pon(cruza(ORDEN[i], avance(c, i), 1), .27); for (let i = 0; i < n; i++) cuenta.pon(cruza(ORDEN[(i * 3 + 1) % N], avance(c, i * N / n), 0), .27); }
      else if (S.corre > .5) for (let i = 0; i < N; i++) { const v = (reloj / 5 + i * .618) % 1, w = (reloj / 5 + i * .618 + .37) % 1; cuenta.pon(cruza(i, v, 1), .21 * Math.min(1, 8 * v, 8 * (1 - v))); if (i < mez(N, 3, k)) cuenta.pon(cruza(i, w, 0), .21 * Math.min(1, 8 * w, 8 * (1 - w))); }
      // Junto a la que rebota: agua que iba a cruzar y se aparta con ella.
      for (const [si, r, s] of [[u1, q.r1, 1], [u2, q.r2, -1]]) if (si) JUNTO.forEach(([dx, dy], i) => { const v = s > 0 ? S.reb : S.reb2, llega = suave(v / .4), x = mez(X + 2.0 + i * .22, X + .62 + dx, llega) + r.fuera * (1.7 + .25 * i); cuenta.pon([s * x, r.y + dy * (1 + r.fuera * .5), 1.65], .2); });
      cuenta.cierra();
      const cm = S.camara, yl = 3.15 - 1.1 * (cm.a === 'conteo' ? cm.u : cm.de === 'conteo' ? 1 - cm.u : 0); /* en la toma de contar bajan, o los taparía el título */
      this.rot = [[RT.ad, S.rAd, [-5.6, yl, 1.5]], [RT.af, S.rAf, [5.4, yl, 1.5]], [RT.me, S.rMe, [0, 3.15, 1.6]], [RT.sal, S.rSa, [SALES[1][0], SALES[1][1] - .5, 1.6]]];
      for (const s of Object.values(hechos)) s.visible = false; if (S.rCu > .02 && c > 0) this.rot.push([cifra(`salen ${contadas(c, N)}`, { ancla: [.5, 1] }), S.rCu, [5.4, -3.0, 1.6]], [cifra(`entran ${contadas(c, n)}`, { ancla: [.5, 1] }), S.rCu, [-5.6, -3.0, 1.6]]);
    },
    punto(n) { return { membrana: [0, .5, 1.6], adentro: [-5.6, 1, 1.5], afuera: [5.4, 1, 1.5], agua: AGUA[1][3], azucar: AD[1], sal: SALES[1], choque: [q.r1.x, q.r1.y, 1.6], choque2: [q.r2.x, q.r2.y, 1.6], azucarF: AF[1], dSalen: [5.1, -2.2, 1.6], dEntran: [-5.3, -2.2, 1.6], centro: [0, -2.9, 1.6], ladoD: [5.5, -.6, 1.6], ladoI: [-5.5, -.6, 1.6], golpeD: [5.7, .55, 1.6], golpeI: [-4.9, -.5, 1.6] }[n] || [0, 0, 1]; },
    bulto(n) { const c = this.punto(n); return { c, r: /^golpe/.test(n) ? 1 : n === 'centro' ? .1 : .6, h: n === 'centro' ? .1 : .6 }; },
    toma(n) { return { conteo: { c: [0, -1.2, .4], w: 16.6, h: 11, gir: 0, alz: 3, fov: 30, al: 1 }, membrana: { c: [0, .1, .4], w: 16.6, h: 8.4, gir: 0, alz: 3, fov: 30, al: 1 }, choque: { c: [3.4, .4, 1], w: 7.2, h: 4, gir: 0, alz: 3, fov: 30, al: 1 }, choqueAdentro: { c: [-4.5, -.4, 1], w: 9.4, h: 5, gir: 0, alz: 3, fov: 30, al: 1 } }[n]; },
  };
}
return { abrir, N, X, contadas, avance, cruza, R_AGUA, R_SAL, R_AZ, ESC, ORILLA };
});
