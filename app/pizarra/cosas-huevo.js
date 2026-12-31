/* Lo que sale de la pizarra en «El huevo de Milagros»: el frasco con su huevo, la cáscara muy de cerca y el huevo a contraluz. Todo se mueve con las variables de la lección. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(); if (n) module.exports = api; else root.CosasHuevo = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PI = Math.PI, azar = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }, AZUL = '#4d9cc4', AMBAR = '#d9862b';
/** El perfil de un huevo de alto 2: punta arriba. */
const perfil = (r, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const a = -PI / 2 + PI * i / n, y = Math.sin(a), x = Math.cos(a) * (.79 - .105 * y); return [Math.max(0, x) * r, y * r]; });
/** El huevo, abierto por un lado: cáscara, piel y yema. `casc`: cuánta cáscara le queda, de 0 a 1. */
function huevo(K, R, corte = true) {
  const { T } = K, vano = corte ? 2.05 : 0, a0 = PI / 2 + vano / 2 - PI / 2, L = PI * 2 - vano, g = new T.Group(), casc = new T.Group(), RM = R * .885;
  const piel = K.malla(K.torno(perfil(RM), 44), K.mate('#f6d9b4', { op: .5, brillo: .5, pule: 60, luz: .16 }), { orden: 3 }), fuera = K.malla(K.torno(perfil(R), 44, a0, L), K.mate('#dfa270', { brillo: .14, luz: .07 })), dentro = K.malla(K.torno(perfil(R * .9), 44, a0, L), K.mate('#fffaf1', { doble: true, brillo: 0, luz: .2 })); casc.add(fuera, dentro);
  if (corte) for (const a of [a0, a0 + L]) { const s = new T.Shape(), o = perfil(R), i = perfil(R * .9).reverse(); [...o, ...i].forEach((q, k) => (k ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1]))); const m = K.malla(new T.ShapeGeometry(s), K.mate('#f1c9a0', { doble: true, luz: .2, brillo: 0 })); m.rotation.y = a - PI / 2; casc.add(m); }
  // Unos puntitos en la cáscara, para que se note cuando gira.
  const pe = K.mate('#b9764a', { brillo: 0 }); for (let i = 0; i < 40; i++) { const y = -.85 + 1.7 * azar(i), an = a0 + L * azar(i, 2), x = Math.sqrt(1 - y * y) * (.79 - .105 * y); if (corte && an > a0 + L - .12) continue; const m = K.malla(K.bola(R * (.018 + .014 * ((i * .7) % 1)), 8), pe, { p: [Math.sin(an) * x * R, y * R, Math.cos(an) * x * R], s: [1, 1, .5] }); m.lookAt(Math.sin(an) * 99, y * R, Math.cos(an) * 99); casc.add(m); }
  const yema = K.malla(K.bola(R * .4), K.mate('#f2a51e', { brillo: .4, pule: 50, luz: .12 }), { p: [0, -R * .08, 0], s: [1, .94, 1] }); g.add(yema, casc, piel); return { g, casc, piel, yema, pon(c) { casc.visible = c > .004; casc.scale.setScalar(K.mez(.905, 1, c)); } };
}
/** El frasco. L: { r, h: medidas · v: hasta dónde llega el vinagre · puntos: cuántos ácidos se ven } */
function frasco(K, o) {
  const { T } = K, { r, h, nivel, puntos } = o, g = new T.Group(), y0 = -h / 2, vid = K.mate('#d6eef3', { op: .13, brillo: .9, pule: 90, doble: true }), pared = K.malla(K.torno([[r * .9, y0], [r, y0 + 1.6], [r, h / 2 - 6], [r * .84, h / 2 - 2.4], [r * .84, h / 2], [r * .9, h / 2 + .8]], 44), vid, { orden: 5, sinSombra: true });
  const fondo = K.malla(K.palo(r * .9, 1.1, 40), K.mate('#b9dbe2', { op: .5, brillo: .8 }), { p: [0, y0 + .5, 0], orden: 2 }), aro = K.malla(new T.TorusGeometry(r * .87, .5, 8, 40), K.mate('#e6f4f5', { op: .75, brillo: 1, escribe: true }), { p: [0, h / 2 + .5, 0], r: [PI / 2, 0, 0], orden: 6 }), brillos = [-1, 1].map(s => K.malla(K.palo(.28, h * .55, 8), K.liso('#ffffff', { op: .55 }), { p: [s * r * .74, 2, r * .7], sinSombra: true, orden: 7 }));
  const H = nivel * h, liq = K.malla(K.palo(r * .95, H, 40), K.mate('#f0a83a', { op: .27, brillo: .2, luz: .45 }), { p: [0, y0 + 1 + H / 2, 0], orden: 4 }), sup = K.malla(new T.CircleGeometry(r * .95, 40), K.mate('#f0bd6b', { op: .4, brillo: .6, luz: .3, doble: true }), { p: [0, y0 + 1 + H, 0], r: [-PI / 2, 0, 0], orden: 4, sinSombra: true });
  const ac = K.mate(AMBAR, { luz: .16 }), pt = Array.from({ length: puntos }, (_, i) => { const a = azar(i, 3) * PI * 1.5 - PI * .25, q = r * (.76 + .14 * azar(i, 4)); return K.malla(K.bola(.95, 12), ac, { p: [Math.cos(a) * q, y0 + 4 + (H - 7) * azar(i, 5), Math.sin(a) * q], sinSombra: true }); });
  const bu = K.mate('#ffffff', { op: .62, brillo: 1, luz: .35 }), bs = Array.from({ length: 34 }, () => K.malla(K.bola(1, 12), bu, { orden: 5, sinSombra: true })), tapa = K.malla(K.palo(r * 1.08, 1.6, 44), K.mate('#b98552', { brillo: .05 }), { p: [0, y0 - .8, 0] });
  g.add(tapa, fondo, liq, sup, ...pt, ...bs, pared, aro, ...brillos);
  /** gas: cuántas burbujas suben, de 0 a 1 · R: el alto medio del huevo · yh: dónde está · ac: cuántos ácidos quedan, de 0 a 1 */
  return { g, y0, H, pon({ gas, ve, ac: q, yh, R, t }) {
    pt.forEach((m, i) => K.ver(m, ve * K.lim(q * puntos - i, 0, 1)));
    bs.forEach((m, i) => { const vida = (t * (.26 + .1 * azar(i, 6)) + azar(i, 7)) % 1, an = azar(i, 8) * PI * 2, yy = -.75 + 1.3 * azar(i, 9), rx = Math.sqrt(1 - yy * yy) * (.79 - .105 * yy) * R, top = y0 + H - 1, y = K.mez(yh + yy * R, top, Math.pow(vida, 1.3)), lib = K.suave(vida * 3), d = K.mez(rx + .4, Math.min(r * .84, rx + 2 + 2 * ((i * .7) % 1)), lib); m.position.set(Math.cos(an) * d + .5 * Math.sin(t * 3 + i) * lib, y, Math.sin(an) * d); K.ver(m, K.lim(gas * 34 - i, 0, 1) * Math.min(1, vida * 6) * (1 - K.tramo(vida, .94, 1)), .55 + .55 * ((i * .43) % 1)); });
  } };
}

/** El frasco de Milagros con su huevo. n: las variables de este frasco, con ese sufijo: baja (el huevo entra), gira, casc, gas, ac, pun, saca. */
const conHuevo = (n, m) => K => {
  const F = frasco(K, m), E = huevo(K, m.R), g = K.grupo(F.g, E.g), luz = K.malla(new K.T.TorusGeometry(m.R * .74, .7, 10, 48), K.liso('#ff9d2e', { op: .9 }), { orden: 8, sinSombra: true }); luz.scale.set(.83, 1.17, 1); g.add(luz);
  return { g, mueve(V, t) {
    const v = k => (V[k + n] === undefined ? 0 : V[k + n]), dentro = F.y0 + 2.4 + m.R, yh = K.mez(F.y0 + m.h + m.R * 1.35, dentro, v('baja')) + (m.h * .5 + m.R * 1.2) * Math.sin(PI * K.tramo(v('saca'), 0, .5) / 2) * (1 - K.tramo(v('saca'), .62, 1)), c = v('casc'); E.g.position.y = K.mez(yh, -4, K.tramo(v('saca'), .62, 1)); E.g.position.x = m.r * 2.42 * K.tramo(v('saca'), .42, .9); E.g.rotation.y = PI + PI * v('gira') + .1 * Math.sin(t * .8) * (1 - v('gira')); E.g.rotation.z = .05 * Math.sin(t * 1.1) * (1 - v('baja')); E.pon(c);
    F.pon({ gas: v('gas'), ve: v('pun'), ac: v('ac'), yh, R: m.R, t }); luz.position.set(0, yh, m.R * .86); luz.visible = v('piel') > .02; luz.material.opacity = .9 * v('piel');
  } };
};

/** La cáscara, tan de cerca que se ven sus partículas. V: llega (0 a 1, se acerca la pared), a1 y a2 (cada ácido llega y suelta su hidrógeno), h1 y h2 (el hidrógeno entra en su sitio), va (la partícula se deshace), sube (el gas). */
const cerca = K => {
  const { T } = K, g = new T.Group(), RC = 8.4, bl = K.mate(AZUL, { brillo: .3, luz: .06 }), bc = K.mate('#8fc3dd', { brillo: .2, luz: .08 }), pared = new T.Group(), yo = new T.Group();
  const caja = r => { const q = K.bola(r, 20); return q; }; // la pared: una capa de partículas de carbonato, muy juntas
  for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { if (i === 2 && j === 2) continue; pared.add(K.malla(caja(RC), bc, { p: [(i - 2) * 13.6 - (j % 2 ? 4.6 : 0), (j - 2) * 13.2, (i - 2) * 1.5 + ((i * 7 + j * 5) % 3) - 3] })); }
  const cuerpo = K.malla(caja(RC), bl), hueco = [1, -1].map(s => { const q = K.grupo(K.malla(new T.TorusGeometry(3.3, .55, 10, 30), K.mate('#ffffff', { luz: .3 }), {}), K.malla(new T.CircleGeometry(3.1, 26), K.mate('#245f80', { doble: true, luz: .1 }), { p: [0, 0, -.1] })); q.position.set(RC * .3, s * 3.9, RC * .84); q.lookAt(RC * .3 + 18, s * 3.9 + s * 16, RC * .84 + 70); return q; }); yo.add(cuerpo, ...hueco); g.add(pared, yo);
  const hs = [0, 1].map(() => K.grupo(K.malla(K.bola(3.1, 20), K.mate('#ffffff', { luz: .22, brillo: .4 })), (() => { const l = K.letra('H', 4, 't', { orden: 9 }); l.position.z = 3.3; return l; })())), ac = [0, 1].map(() => K.grupo(K.malla(K.bola(6.2, 24), K.mate(AMBAR, { brillo: .35, luz: .08 }), {}), K.malla(K.bola(4.6, 20), K.mate('#e6a457', { luz: .1 }), { p: [7, 3, -1] })));
  const gas = K.grupo(K.malla(K.bola(6, 26), K.mate('#e4dcff', { op: .6, brillo: 1, luz: .2 }), { orden: 5 }), K.malla(K.bola(1, 10), K.liso('#ffffff', { op: .9 }), { p: [-2.2, 2.5, 4.7], orden: 6, sinSombra: true })); g.add(...hs, ...ac, gas); const trozos = Array.from({ length: 9 }, () => K.malla(K.bola(1.5, 10), bc)); g.add(...trozos);
  return { g, mueve(V, t) {
    [V.a1, V.a2].forEach((a, i) => { const s = i ? -1 : 1, x = K.mez(58, 23, a) + .5 * Math.sin(t * 1.7 + i * 2), y = K.mez(s * 24, s * 8, a) + .5 * Math.cos(t * 1.4 + i), z = 5, h = [V.h1, V.h2][i], se = K.suave(h * 1.2 - .2); ac[i].visible = hs[i].visible = a > .01; ac[i].position.set(x + 22 * se * (V.va > .3 ? 1 : .25), y + s * 6 * se, z); ac[i].rotation.z = s * .5 - .3 * se; K.ver(ac[i], K.lim(a * 5, 0, 1) * (1 - K.tramo(V.va, .5, .95)));
      const H0 = [x - 7.2, y - s * .8, z + 2], H1 = [RC * .3, s * 3.9, RC * .84 + 1], u = K.suave(h); hs[i].position.set(...[0, 1, 2].map(k => K.mez(H0[k], H1[k], u) + (k === 2 ? 3 * Math.sin(PI * u) : 0))); K.ver(hs[i], K.lim(a * 5, 0, 1) * (1 - K.tramo(V.va, .1, .5))); });
    const d = V.va; K.ver(yo, 1 - K.tramo(d, .05, .55)); yo.position.x = .25 * Math.sin(t * 26) * K.tramo(d, 0, .1) * (1 - d); trozos.forEach((m, i) => { const a = i * 2.4, r = 3 + 26 * d; m.position.set(RC * .4 + Math.cos(a) * r * .8 + 6 * d, Math.sin(a) * r * .7 - 8 * d * d, 4 + 4 * Math.sin(i)); K.ver(m, d > .02 ? Math.sin(PI * K.lim(d * 1.05, 0, 1)) : 0); });
    gas.position.set(17 + 1.2 * Math.sin(t * 2), K.mez(0, 27, V.sube), 7); K.ver(gas, K.tramo(d, .35, .8)); } };
};

/** El huevo sin cáscara, contra la ventana. V: luz (se enciende el fondo), tiembla. */
const contraluz = K => {
  const { T } = K, R = 19, E = huevo(K, R, false), g = new T.Group(), hal = [[31, .16], [27.5, .24], [24, .9]].map(([r, op], i) => { const m = K.malla(new T.CircleGeometry(r, 64), K.liso(i < 2 ? '#ffd873' : '#fff1bd', { op: 0 }), { p: [0, 0, -14 + i * .3], sinSombra: true, orden: 1 }); m.userData.op = op; return m; });
  E.pon(0); E.yema.material = K.mate('#b4530a', { luz: .25, brillo: .1 }); E.yema.scale.multiplyScalar(1.12); E.piel.material = K.mate('#ffb84d', { op: .42, brillo: .8, pule: 70, luz: .35 }); g.add(...hal, E.g);
  return { g, mueve(V, t) { for (const m of hal) m.material.opacity = m.userData.op * V.luz; const b = V.tiembla * Math.sin(t * 9) * .04; E.g.scale.set(1 + b, 1 - b, 1 + b); E.g.rotation.z = V.tiembla * .05 * Math.sin(t * 5); E.yema.position.set(.5 * Math.sin(t * .7), -R * .1 + .5 * Math.sin(t * .9), 0); E.yema.material.color.set(V.luz > .5 ? '#a84a06' : '#e08a1c'); } };
};
return { conHuevo, cerca, contraluz, perfil };
});
