/* Lo que sale de la pizarra en «El reloj de doña Justa»: el puesto, el terminal con su bus, los relojes y la cinta de minutos que se corta en pedazos. Todo se mueve con las variables de la lección. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(); if (n) module.exports = api; else root.CosasReloj = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PI = Math.PI, LANAS = ['#d8345f', '#f0a92c', '#1f9a8f', '#6b46b8', '#e4672f'];

/** Un reloj de agujas de radio R. o: { marco: su color, dice: [[minutos, '3:00']]: lo que se lee en su cartel cuando se queda en esa hora, letra: el alto del cartel }
    de(V): m, los minutos desde la medianoche · ag, si tiene agujas (sin ellas muestra «?») · de y hay: desde qué minuto y con cuánta luz marca lo que avanzó, una perla por minuto · loco: el segundero se apura */
const reloj = (o, de) => K => {
  const { T } = K, { R, marco, dice = [], letra = 9 } = o, g = new T.Group(), aguja = (l, w, c, z) => { const q = new T.Group(); q.add(K.malla(new T.BoxGeometry(w, l, .7), K.mate(c, { luz: .02 }), { p: [0, l / 2 - l * .1, 0] })); q.position.z = z; g.add(q); return q; };
  g.add(K.malla(K.palo(R, 2.6, 56), K.mate('#fffdf6', { luz: .2, brillo: .05 }), { r: [PI / 2, 0, 0] }), K.malla(new T.TorusGeometry(R, R * .085, 14, 64), K.mate(marco, { brillo: .4, luz: .08 }), { p: [0, 0, .9] }));
  for (let i = 0; i < 12; i++) { const a = i * PI / 6, r = R * .86; if (i % 3) g.add(K.malla(new T.BoxGeometry(.55, R * .1, .4), K.mate('#4a3a55'), { p: [Math.sin(a) * r, Math.cos(a) * r, 1.4], r: [0, 0, -a] })); else { const q = K.letra(String(i || 12), Math.max(4.4, R * .27)); q.position.set(Math.sin(a) * R * .74, Math.cos(a) * R * .74, 1.5); g.add(q); } }
  const H = aguja(R * .5, R * .11, '#2d2340', 2), M = aguja(R * .68, R * .07, '#2d2340', 3), S = aguja(R * .84, R * .025, '#e4322f', 3.8), eje = K.malla(K.bola(R * .07, 14), K.mate('#e4322f', { brillo: .5 }), { p: [0, 0, 4] }), duda = K.letra('?', R * .95, 'v'); duda.position.z = 2; g.add(eje, duda);
  const az = K.mate('#d8f1ff', { luz: .3 }), na = K.mate('#d9700a', { luz: .2 }), perlas = Array.from({ length: 70 }, (_, i) => { const de = i >= 60, a = (i + .5) * PI / 30, r = R * (de ? 1.17 : 1); return K.malla(K.bola(R * (de ? .055 : .04), 8), de ? na : az, { p: [Math.sin(a) * r, Math.cos(a) * r, de ? 1.4 : 2.4], sinSombra: true }); }); g.add(...perlas);
  const carteles = dice.map(([m, t, c]) => { const q = K.letra(t, letra, c || 't', { fondo: '#ffffff' }); q.position.set(0, -R * 1.12 - letra * .95, 2); g.add(q); return [m, q]; });
  return { g, mueve(V, t) { const v = Object.assign({ ag: 1, hay: 0, loco: 0, de: 0 }, de(V)); H.visible = M.visible = eje.visible = v.ag > .02; H.scale.setScalar(Math.max(.02, v.ag)); M.scale.setScalar(Math.max(.02, v.ag)); H.rotation.z = -v.m / 720 * 2 * PI; M.rotation.z = -v.m / 60 * 2 * PI; S.visible = v.loco > .02 && v.ag > .5; S.rotation.z = -t * 5; K.ver(duda, 1 - v.ag); g.rotation.z = .035 * Math.sin(t * 22) * v.loco;
    const av = v.m - v.de; perlas.forEach((q, i) => { q.visible = v.hay > .02 && av > i + .5; }); for (const [m, q] of carteles) q.visible = v.ag > .9 && Math.abs(v.m - m) < .8; } };
};

/** Los minutos que marcó un reloj, puestos en una cinta que se corta. Va centrada en su sitio, y con eso se calcula todo (`mide`).
    o: { paso: minutos de cada pedazo, n: cuántos entran, esc: centímetros por minuto, alto, extra: los minutos de adelanto que lleva cada pedazo, horas: los números de cada hora marcada, hueco }
    de(V): saca (0 a 1, se desenrolla) · horas (se ven las marcas) · corta (cuántos pedazos van) · prende (cuántos ya se contaron) · junta (los de adelanto salen y se juntan) · tij (la tijera) */
const mide = o => { const w = o.paso * o.esc, hueco = o.hueco === undefined ? 1.5 : o.hueco, largo = w * o.n + hueco * (o.n - 1); return { w, hueco, largo, x: (i, c = o.n) => { let k = 0; for (let j = 0; j < i; j++) k += Math.max(0, Math.min(1, c - j)); return -largo / 2 + i * w + hueco * k; } }; };
const cinta = (o, de) => K => {
  const { T } = K, { n, esc, alto = 10, extra = 0, horas = [], junta = [0, -30] } = o, D = mide(o), g = new T.Group(), c0 = K.col('#f3a9c0'), c1 = K.col('#e25f8b'), c2 = K.col('#f0902c'), base = (o.paso - extra) * esc, z = 1.4, caja = () => { const q = K.malla(new T.BoxGeometry(1, alto, z), K.mate('#ffffff', { luz: .05, brillo: .06 })); g.add(q); return q; };
  const pz = Array.from({ length: n }, (_, i) => ({ a: caja(), b: extra ? caja() : null, num: (() => { const q = K.letra(String(i + 1), alto * .74); g.add(q); return q; })() })), rollo = K.malla(K.palo(1, alto, 30), K.mate('#ee9ab5'), {}); g.add(rollo);
  const marcas = horas.map((h, i) => { const q = K.malla(new T.BoxGeometry(.45, alto + 2.4, .3), K.mate('#4a3a55')), l = K.letra(String(h), 7.2); g.add(q, l); return [q, l, -D.largo / 2 + i * 60 * esc]; });
  const hoja = s => { const q = new T.Group(), f = new T.Shape(); f.moveTo(0, 2); f.lineTo(s * 1.7, 1); f.lineTo(s * .15, -14); f.lineTo(-s * .2, -14); f.lineTo(-s * .5, 1); q.add(K.malla(new T.ExtrudeGeometry(f, { depth: .7, bevelEnabled: false }), K.mate('#c9d3da', { brillo: .9, pule: 70, doble: true }), { p: [0, 0, s * .4] }), K.malla(new T.TorusGeometry(2.7, .85, 10, 24), K.mate('#6b46b8', { brillo: .4 }), { p: [-s * 3, 5.6, s * .4] }), K.malla(new T.BoxGeometry(1, 4, .8), K.mate('#6b46b8'), { p: [-s * 1, 2.4, s * .4], r: [0, 0, s * .45] })); return q; }, tj = [hoja(1), hoja(-1)], tijera = K.grupo(K.grupo(...tj, K.malla(K.palo(.7, 1.8, 12), K.mate('#e9c46a', { brillo: .7 }), { r: [PI / 2, 0, 0], p: [0, 0, .5] }))); g.add(tijera);
  return { g, mueve(V) {
    const v = Object.assign({ saca: 1, horas: 0, corta: 0, prende: 0, junta: 0, tij: 0 }, de(V)), sale = v.saca * D.w * n; // todavía sin cortar, mide n pedazos seguidos
    pz.forEach((p, i) => { const x = D.x(i, v.corta), ya = K.lim(v.corta - i, 0, 1), pr = K.lim(v.prende - i, 0, 1), ve = K.lim(sale - i * D.w, 0, D.w), sube = 2.2 * Math.sin(PI * pr) + 1.2 * pr, A = Math.min(ve, base), B = Math.max(0, ve - base);
      p.a.visible = A > .05; if (p.a.visible) { p.a.scale.x = A; p.a.position.set(x + A / 2, sube, 0); p.a.material.color.lerpColors(c0, c1, ya); }
      if (p.b) { const u = K.suave(K.lim(v.junta * (n + 2) - i, 0, 3) / 3), w = extra * esc; p.b.visible = B > .05; if (p.b.visible) { p.b.scale.x = B; p.b.position.set(K.mez(x + base + B / 2, junta[0] + (i + .5) * w, u), K.mez(sube, junta[1], u), 5 * Math.sin(PI * u)); p.b.material.color.lerpColors(c0, c2, ya); } }
      K.ver(p.num, ya); p.num.position.set(x + base / 2, sube, z / 2 + .3); });
    const queda = 1 - v.saca, r = .5 + 5.5 * Math.sqrt(queda); rollo.visible = v.saca > .001 && v.saca < .995; rollo.scale.set(r, 1, r); rollo.position.set(-D.largo / 2 + sale, 0, r * .8); rollo.rotation.y = -8 * v.saca;
    for (const [q, l, x] of marcas) { const u = v.horas * K.lim((sale - (x + D.largo / 2)) * 2 + 1.05, 0, 1); K.ver(q, u); K.ver(l, u); q.position.set(x, 0, z / 2 + .2); l.position.set(x + (x < 1 - D.largo / 2 ? 2 : 0), -alto / 2 - 6, 0); }
    const c = K.lim(v.corta, 0, n - 1), i = Math.min(n - 1, Math.floor(c) + 1), ab = .5 * Math.abs(Math.cos(PI * Math.min(v.corta, n - 1))); K.ver(tijera, v.tij); tijera.position.set(D.x(i, v.corta) - D.hueco / 2, alto / 2 + 6.5 - 1.5 * (1 - ab), 3.4); tj[0].rotation.z = ab * .7; tj[1].rotation.z = -ab * .7;
  } };
};

/** Un bus de unos 40 de largo. de(V): va (-1 a 0: llega; 0 quieto) */
const armaBus = K => {
  const { T } = K, g = new T.Group(), caja = (w, h, d, c, p, o) => K.malla(new T.BoxGeometry(w, h, d), K.mate(c, o), { p }), vid = { brillo: .9, pule: 80, luz: .12 };
  g.add(caja(40, 13, 11, '#f4f1ea', [0, 2, 0]), caja(40.2, 4, 11.2, '#1f9a8f', [0, -2.6, 0]), caja(40.2, 1.3, 11.3, '#f0a92c', [0, .2, 0]), caja(38, 1, 10, '#d9d4c8', [0, 9, 0]), caja(.6, 7, 9, '#5d8fa8', [-20, 4, 0], vid));
  for (let i = 0; i < 5; i++) g.add(caja(5.4, 4.6, .5, '#5d8fa8', [-7.4 + i * 6.3, 4.6, 5.5], vid)); g.add(caja(4.6, 9, .5, '#417a93', [-15, 1.6, 5.7], vid));
  for (const y of [-3.4]) g.add(caja(.7, 1.5, 2, '#ffe08a', [-20.2, y, 3], { luz: .6 }));
  const ru = [-11.5, 11.5].map(x => { const q = K.grupo(K.malla(K.palo(3.3, 2.4, 24), K.mate('#2b2630'), { r: [PI / 2, 0, 0] }), K.malla(K.palo(1.5, 2.6, 6), K.mate('#cfd3d6', { plano: true }), { r: [PI / 2, 0, 0] })); q.position.set(x, -5.4, 5); g.add(q); return q; });
  return { g, rueda(x) { for (const q of ru) q.rotation.z = -x / 3.3; } };
};
const bus = de => K => { const B = armaBus(K), g = K.grupo(B.g); B.g.rotation.set(.12, .34, 0); return { g, mueve(V, t) { const x = de(V); B.g.position.x = x; B.rueda(x); B.g.position.y = .12 * Math.sin(t * 16); } }; };

/** El terminal, con el bus que llega. */
const terminal = de => K => {
  const { T } = K, g = new T.Group(), caja = (w, h, d, c, p, o) => K.malla(new T.BoxGeometry(w, h, d), K.mate(c, o), { p }), B = armaBus(K), casa = new T.Group(), cart = K.letra('TERMINAL', 6.4, '#ffffff'); cart.position.set(0, 21.4, -4.4);
  casa.add(caja(56, 30, 8, '#ead9bd', [0, 6, -10]), caja(60, 3, 13, '#b5532f', [0, 14.6, -7]), caja(42, 8.6, 1.4, '#1c719c', [0, 21.4, -5.4]), cart, caja(62, 1.2, 26, '#a79f98', [0, -9.6, 0])); for (const x of [-19, 0, 19]) casa.add(caja(10, 15, .6, '#6d5a50', [x, -1, -5.8])); g.add(casa, B.g); g.rotation.set(.13, -.2, 0);
  return { g, mueve(V) { const x = de(V); B.g.position.set(x, -.6, 5); B.rueda(x); K.ver(B.g, K.tramo(1 - Math.abs(x) / 34, 0, .3)); } };
};

/** El puesto de doña Justa: toldo, mantas dobladas, otra colgada y su reloj. */
const puesto = K => {
  const { T } = K, g = new T.Group(), caja = (w, h, d, c, p, o) => K.malla(new T.BoxGeometry(w, h, d), K.mate(c, o), { p }), listada = (w, h, d, p, k) => { const q = new T.Group(); for (let i = 0; i < 7; i++) q.add(caja(w, h / 7 + .02, d, LANAS[(i * 2 + k) % 5], [0, h / 2 - (i + .5) * h / 7, 0])); q.position.set(...p); return q; };
  for (const [x, z] of [[-25, 8], [25, 8], [-25, -8], [25, -8]]) g.add(K.malla(K.palo(.8, 46, 10), K.mate('#8d6239'), { p: [x, 0, z] }));
  for (let i = 0; i < 9; i++) { const c = i % 2 ? '#fff4e2' : '#d8345f', x = -24.4 + i * 6.1; g.add(K.malla(new T.BoxGeometry(6.1, .8, 23), K.mate(c), { p: [x, 24, 1], r: [.24, 0, 0] }), K.malla(K.palo(3.05, .8, 20), K.mate(c), { p: [x, 21.2, 12.4], r: [PI / 2, 0, 0], s: [1, 1, .85] })); }
  g.add(caja(52, 2, 17, '#a8743f', [0, -9, 2]), caja(50, 13, 14, '#c08a52', [0, -16, 1]));
  for (let k = 0; k < 4; k++) for (let j = 0; j < 3 + (k % 2); j++) g.add(caja(9.6 - j * .3, 2.6, 9, LANAS[(k + j * 2) % 5], [-18.5 + k * 12.3, -6.6 + j * 2.7, 3]), caja(9.7 - j * .3, .7, 9.1, LANAS[(k + j * 2 + 1) % 5], [-18.5 + k * 12.3, -6.6 + j * 2.7, 3]));
  g.add(listada(17, 17, .8, [-13, 10, -6], 0), listada(14, 15, .8, [5, 11, -6], 2)); const r = reloj({ R: 6.4, marco: '#d8345f' }, V => ({ m: V.mj }))(K); r.g.position.set(17.5, 9.5, 2); g.add(r.g); g.rotation.set(.1, .3, 0);
  return { g, mueve(V, t) { r.mueve(V, t); } };
};
return { reloj, cinta, mide, bus, terminal, puesto };
});
