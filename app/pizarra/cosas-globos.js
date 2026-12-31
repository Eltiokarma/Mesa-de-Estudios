/* Lo que sale de la pizarra en «Los globos de Nilda»: las pelotas, los globos amarrados y las dos moléculas con sus electrones. Los átomos y los globos no están a escala: el tamaño y el color son para que se vea.
   Cuatro globos sueltos quedan en las direcciones de un tetraedro: ninguna pareja está en línea recta. Con esas mismas direcciones se arma el agua. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(); if (n) module.exports = api; else root.CosasGlobos = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PI = Math.PI, G = PI / 180, S = Math.sqrt(2 / 3), C = Math.sqrt(1 / 3), ROJO = '#d8413f', BLANCO = '#f4f6fa', NEGRO = '#4a4654', CORAL = '#ee7a58', TURQ = '#2fa3a8', VIOL = '#6b46b8';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u), uno = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, por = (a, k) => a.map(x => x * k), mas = (a, b) => a.map((x, i) => x + b[i]);
/** Hacia dónde apunta cada globo. 0 y 1, los de los costados; 2 y 3, el de arriba y el de abajo. a y b: cuánto se inclinó ya cada pareja, de 0 (cruz plana) a 1 (tetraedro). */
const CRUZ = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], TETRA = [[S, 0, -C], [-S, 0, -C], [0, S, C], [0, -S, C]], rumbos = (a, b) => CRUZ.map((q, i) => uno(mez(q, TETRA[i], i < 2 ? b : a)));
const PAREJAS = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]];
/** Un globo que sale del origen hacia arriba. */
function globo(K, c, L = 27, r = 9.6) { const p = [[0, 0], [.5, 1.2], [1.1, 2.4], [2.4, 4.6], [4.6, 7.8], [7, 11.2], [8.9, 15], [9.6, 18.4], [9, 22], [6.9, 25], [3.8, 26.6], [0, 27]].map(q => [q[0] * r / 9.6, q[1] * L / 27]), fino = new K.T.CatmullRomCurve3(p.map(q => K.v3(q[0], q[1], 0))).getPoints(34).map(q => [Math.max(0, q.x), q.y]), m = K.mate(c, { op: 1, brillo: .75, pule: 60, luz: .1, escribe: true }), g = K.grupo(K.malla(K.torno(fino, 40), m, { orden: 3 }), K.malla(new K.T.ConeGeometry(1.7, 2.6, 10), m, { p: [0, .4, 0], orden: 3 })); g.userData.m = m; return g; }
const apunta = (K, q, d) => q.quaternion.setFromUnitVectors(K.v3(0, 1, 0), K.v3(...d));
/** Los globos de Nilda. V: n2 y n4 (llegan), sep (los dos se apartan), sA y sB (se inclinan las parejas), gy y gx (cómo se mira), mano (las manos que sujetan), fant (se vuelven transparentes), recta y codo (la línea que une una pareja), par (cuál). */
const globos = (de = V => V) => K => {
  const giro = new K.T.Group(), g = K.grupo(giro), l = [TURQ, TURQ, CORAL, CORAL].map(c => globo(K, c)), nudo = K.malla(K.bola(1.9, 14), K.mate('#fff6e8', { luz: .1 })), piel = K.mate('#c98a5e', { luz: .06 }), manos = l.map(() => K.grupo(K.malla(K.bola(3.6, 18), piel, { s: [1.25, .8, 1] }), [-1.5, -.5, .5, 1.5].map(i => K.malla(K.palo(.95, 5.4, 10, .8), piel, { p: [i * 2, -2.4, 3 - Math.abs(i) * .5], r: [.42, 0, i * .1] })), K.malla(K.palo(1.05, 4.6, 10), piel, { p: [4.2, -1, .4], r: [0, 0, .75] }), K.malla(K.palo(2.5, 5, 16, 2.8), K.mate('#c43d62'), { p: [0, 5, 0] })));
  const li = [0, 1].map(() => K.malla(K.palo(.95, 1, 12), K.liso('v', { op: .96 }), { orden: 9, sinSombra: true })), rec = K.malla(K.palo(.85, 1, 12), K.liso('#8c1d18', { op: .35 }), { orden: 8, sinSombra: true }); for (const q of [...li, rec]) q.material.depthTest = false; giro.add(...l, nudo, ...manos, ...li, rec);
  return { g, mueve(V0, t) {
    const V = de(V0); g.rotation.x = V.gx * G; giro.rotation.y = V.gy * G + .05 * Math.sin(t * .6) * (1 - V.quieto); const d = rumbos(V.sA, V.sB), k = [V.n2, V.n2, V.n4, V.n4], op = 1 - .84 * V.fant;
    if (V.sep < 1) { const e = K.suave(V.sep); d[0] = [Math.cos((66 - 66 * e) * G), Math.sin((66 - 66 * e) * G), 0]; d[1] = [-d[0][0], d[0][1], 0]; }
    l.forEach((q, i) => { apunta(K, q, uno(mas(d[i], [.012 * Math.sin(t * 1.3 + i), .012 * Math.cos(t * 1.1 + i * 2), 0]))); K.ver(q, K.lim(k[i], 0, 1)); q.userData.m.opacity = op; q.userData.m.depthWrite = op > .5; const m = manos[i]; m.position.set(...por(d[i], 27 + 14 * (1 - V.mano))); apunta(K, m, d[i]); K.ver(m, V.mano); }); K.ver(nudo, Math.max(V.n2, 0) * (1 - V.fant));
    const [a, b] = PAREJAS[Math.round(V.par)] || PAREJAS[0]; li.forEach((m, i) => { m.visible = V.codo > .02; if (m.visible) K.entre(m, [0, 0, 0], por(d[i ? b : a], 25 * V.codo), 1); }); rec.visible = V.recta > .02; if (rec.visible) K.entre(rec, [-29 * V.recta, 0, 0], [29 * V.recta, 0, 0], 1);
  } };
};

/** Un electrón: una bolita con su signo menos. */
const electron = (K, c = VIOL) => { const l = K.malla(new K.T.BoxGeometry(2.1, .55, .3), K.liso('#ffffff'), { p: [0, 0, 1.75], sinSombra: true, orden: 7 }); return K.grupo(K.malla(K.bola(1.85, 16), K.mate(c, { luz: .15, brillo: .4 })), l); };
const nube = (K, c, r = 8.2, L = 25) => { const q = globo(K, c, L, r); q.children[1].visible = false; q.userData.m.opacity = .4; q.userData.m.depthWrite = false; return q; };
const hilo = K => K.malla(K.palo(.35, 1, 6), K.liso('#8a7f96'), { sinSombra: true });
/** El agua. n: sufijo de sus variables. el: los seis electrones del oxígeno; lib: cuatro se juntan en dos pares; hs: llegan los hidrógenos y comparten; duda: todavía no se decide su forma; rec: en línea recta; nub: se ve el lugar de cada par; hin: los libres empujan; hil: cuelga; gir: cuánto se da vuelta. */
const agua = n => K => {
  const giro = new K.T.Group(), g = K.grupo(giro), O = K.malla(K.bola(10.5, 34), K.mate(ROJO, { brillo: .35 })), H = [0, 1].map(() => K.malla(K.bola(6.6, 28), K.mate(BLANCO, { brillo: .35, luz: .1 }))), pal = [0, 1].map(() => K.malla(K.palo(1.5, 1, 12), K.mate('#b9b2c4'))), eO = Array.from({ length: 6 }, () => electron(K)), eH = [0, 1].map(() => electron(K, '#0c7a72'));
  const nl = [0, 1].map(() => nube(K, VIOL)), nh = [0, 1].map(() => nube(K, TURQ, 7.4, 24)), hs = [0, 1, 2].map(() => hilo(K)); giro.add(O, ...H, ...pal, ...eO, ...eH, ...nl, ...nh, ...hs);
  return { g, mueve(V, t) {
    const v = k => V[k + n] || 0, osc = .5 + .5 * Math.sin(t * 1.5), u = Math.max(v('rec'), v('duda') * osc), m = (54.74 + (90 - 54.74) * u) * G, dh = [1, -1].map(s => [s * Math.sin(m), -Math.cos(m), 0]), dl = [1, -1].map(s => uno([0, C + .25 * v('rec'), s * S])); giro.rotation.y = v('gir') * G + .06 * Math.sin(t * .7);
    H.forEach((q, i) => { const a = K.suave(v('hs')), lejos = [(i ? -1 : 1) * 46, -30, 6], p = mez(lejos, por(dh[i], 24.5), a); q.position.set(...p); K.ver(q, K.lim(v('hs') * 4, 0, 1)); K.ver(pal[i], 1); pal[i].visible = v('hs') > .97 && v('hil') > .01; if (pal[i].visible) K.entre(pal[i], [0, 0, 0], p, 1);
      const w = uno([-dh[i][1], dh[i][0], 0]), c = por(dh[i], 14.4), vis = 1 - v('hil'); eH[i].position.set(...mez(mas(p, por(dh[i], -8.4)), mas(c, mas(por(w, 2.1), [0, 0, 4])), a)); K.ver(eH[i], K.lim(v('hs') * 4, 0, 1) * vis);
      const an = (i ? 210 : -30) * G + .12 * Math.sin(t * 2 + i), su = [14.5 * Math.cos(an), 14.5 * Math.sin(an), 4]; eO[i].position.set(...mez(su, mas(c, mas(por(w, -2.1), [0, 0, 4])), a)); K.ver(eO[i], v('el') * vis);
      apunta(K, nh[i], dh[i]); K.ver(nh[i], v('nub')); apunta(K, nl[i], dl[i]); K.ver(nl[i], v('nub') * (1 - v('rec')), 1 + .2 * v('hin') * (1 + .12 * Math.sin(t * 4))); });
    for (let i = 0; i < 4; i++) { const j = i >> 1, s = i % 2 ? 1 : -1, an = (40 + 33 * i) * G + .1 * Math.sin(t * 1.7 + i * 2), a = K.suave(v('lib')), f = mas(por(dl[j], 16.5), [s * 2.2, 0, 0]), pl = [(j ? -1 : 1) * 10.5 + s * 2.2 * .8, 12.6 + s * .9, 3]; const ju = K.suave(v('nub') + v('gir') / 60); eO[2 + i].position.set(...mez([14.5 * Math.cos(an), 14.5 * Math.sin(an), 4], mez(pl, f, ju), a)); K.ver(eO[2 + i], v('el') * (1 - v('hil')) * (1 - v('rec'))); }
    hs.forEach((q, i) => { const p = i ? H[i - 1].position.toArray() : [0, 0, 0]; q.visible = v('hil') > .02; if (q.visible) K.entre(q, mas(p, [0, i ? 6 : 10, 0]), mas(p, [0, (i ? 6 : 10) + (64 - p[1]) * v('hil'), 0]), 1); });
  } };
};
/** El dióxido de carbono. el: los cuatro del carbono; com: comparte dos con cada oxígeno; os: llegan los oxígenos; mas: cada oxígeno pone dos; jun: los dos pares de cada lado son un solo grupo; nub, duda, rec, hil, gir: como en el agua. */
const co2 = n => K => {
  const giro = new K.T.Group(), g = K.grupo(giro), Ca = K.malla(K.bola(9.6, 34), K.mate(NEGRO, { brillo: .4 })), O = [0, 1].map(() => K.malla(K.bola(9.6, 32), K.mate(ROJO, { brillo: .35 }))), pal = [0, 1, 2, 3].map(() => K.malla(K.palo(1.1, 1, 12), K.mate('#b9b2c4'))), eC = Array.from({ length: 4 }, () => electron(K)), eO = Array.from({ length: 4 }, () => electron(K, '#c4662a')), nu = [0, 1].map(() => nube(K, TURQ, 9.6, 27)), hs = [0, 1, 2].map(() => hilo(K));
  giro.add(Ca, ...O, ...pal, ...eC, ...eO, ...nu, ...hs);
  return { g, mueve(V, t) {
    const v = k => V[k + n] || 0, osc = .5 + .5 * Math.sin(t * 1.5), u = Math.max(v('rec'), v('duda') * osc), m = (56 + 34 * u) * G, d = [1, -1].map(s => [s * Math.sin(m), -Math.cos(m), 0]); giro.rotation.y = v('gir') * G + .06 * Math.sin(t * .7); const vis = 1 - v('hil');
    d.forEach((q, i) => { const a = K.suave(v('os')), p = mez([(i ? -1 : 1) * 50, -26, 0], por(q, 29), a), w = uno([-q[1], q[0], 0]), c = por(q, 14.6), ab = K.mez(4.4, 2.4, v('jun')); O[i].position.set(...p); K.ver(O[i], K.lim(v('os') * 4, 0, 1)); [1, -1].forEach((s, j) => { const h = pal[2 * i + j]; h.visible = v('hil') > .01; if (h.visible) K.entre(h, por(w, s * 2.6), mas(p, por(w, s * 2.6)), 1); });
      for (const s of [0, 1]) { const y = s ? ab : -ab, an = (45 + 90 * (2 * i + s)) * G + .1 * Math.sin(t * 2 + i + s), e = eC[2 * i + s]; e.position.set(...mez([13.6 * Math.cos(an), 13.6 * Math.sin(an), 4], mas(mas(c, por(q, -2)), mas(por(w, y), [0, 0, 4])), K.suave(v('com')))); K.ver(e, v('el') * vis); const f = eO[2 * i + s]; f.position.set(...mez(mas(p, mas(por(q, -7), mas(por(w, y * 1.2), [0, 0, 8]))), mas(mas(c, por(q, 2)), mas(por(w, y), [0, 0, 4])), K.suave(v('mas')))); K.ver(f, K.lim(v('mas') * 4, 0, 1) * vis); }
      apunta(K, nu[i], q); K.ver(nu[i], v('nub')); });
    hs.forEach((q, i) => { const p = i ? O[i - 1].position.toArray() : [0, 0, 0]; q.visible = v('hil') > .02; if (q.visible) K.entre(q, mas(p, [0, 9, 0]), mas(p, [0, 9 + (64 - p[1]) * v('hil'), 0]), 1); });
  } };
};
/** Las tres pelotas sueltas. chi: llegan las dos pequeñas. */
const pelotas = K => { const O = K.malla(K.bola(13, 34), K.mate(ROJO, { brillo: .35 })), H = [0, 1].map(() => K.malla(K.bola(7.6, 28), K.mate(BLANCO, { brillo: .35, luz: .1 }))), g = K.grupo(O, ...H), franja = K.malla(new K.T.TorusGeometry(13.02, .5, 8, 48), K.mate('#f3b7a8')), f2 = H.map(h => { const q = K.malla(new K.T.TorusGeometry(7.62, .35, 8, 36), K.mate('#c9d3e0')); h.add(q); return q; }); void f2; O.add(franja);
  return { g, mueve(V, t) { O.position.set(0, 12 + .5 * Math.sin(t), 0); O.rotation.set(.4, V.saleP * 2 + .1 * Math.sin(t * .7), .3); H.forEach((h, i) => { const s = i ? 1 : -1, u = K.suave(V.chi); h.position.set(s * K.mez(26, 15, u), -20 + 10 * Math.sin(PI * u) + .4 * Math.sin(t + i), 2); h.rotation.set(.5, s * 3 * u, .4 * s); K.ver(h, K.lim(V.chi * 4, 0, 1)); }); } }; };
/** La entrada de la feria: dos postes, el cartel y banderines. */
const puerta = K => {
  const { T } = K, g = new T.Group(), caja = (w, h, d, c, p, o) => K.malla(new T.BoxGeometry(w, h, d), K.mate(c, o), { p }), COL = ['#d8345f', '#f0a92c', '#1f9a8f', '#6b46b8', '#e4672f'];
  for (const x of [-21, 21]) g.add(caja(3.6, 54, 3.6, '#a8743f', [x, -3, 0]), caja(6, 2.4, 6, '#8d6239', [x, -30, 0]), K.malla(K.bola(2.6), K.mate('#f0c25a', { brillo: .4 }), { p: [x, 26, 0] }));
  g.add(caja(50, 17, 2.4, '#1c719c', [0, 17, 1]), caja(47.4, 14.4, .5, '#2a86b5', [0, 17, 2.1])); [['FERIA DE', 20.4], ['CIENCIAS', 13.4]].forEach(([t, y]) => { const q = K.letra(t, 5.4, '#ffffff'); q.position.set(0, y, 2.6); g.add(q); });
  const fl = []; for (let i = 0; i < 9; i++) { const s = new T.Shape(); s.moveTo(-2.1, 0); s.lineTo(2.1, 0); s.lineTo(0, -5); s.lineTo(-2.1, 0); const x = -17.6 + i * 4.4, q = K.malla(new T.ShapeGeometry(s), K.mate(COL[i % 5], { doble: true, luz: .1 }), { p: [x, 7.2 - 3.4 * (1 - (x / 19) ** 2), .6] }); fl.push(q); g.add(q); }
  g.add(caja(52, 1, 18, '#cdbfae', [0, -31.4, 2])); g.rotation.set(.08, -.22, 0);
  return { g, mueve(V, t) { fl.forEach((q, i) => { q.rotation.x = .22 * Math.sin(t * 2 + i * .9); }); } };
};
return { puerta, globos, agua, co2, pelotas, rumbos, TETRA, CRUZ, PAREJAS, lim };
});
