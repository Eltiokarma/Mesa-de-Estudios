/* El parque: la montaña rusa a su tamaño, y la misma en maqueta. Lo que enseña es la pista, la barra y la altura de salida; lo demás va lejos, claro y con niebla.
   Un mundo es { escena, sol, luces, mueve(S, t), punto(nombre, S), tomas, asiento(S) }. Metros; y arriba; el riel va hacia +x y se mira desde +z. */
(function (root, fabrica) { root.MundoParque = fabrica(); if (typeof module === 'object' && module.exports) module.exports = root.MundoParque; })(typeof window !== 'undefined' ? window : globalThis, function () {
'use strict';
const VERDE = '#8cc26a', CIELO = [[0, '#fff1d6'], [.1, '#ffe9c9'], [.3, '#bfe3ea'], [1, '#5fb2dc']];
/** Dónde está el carrito: lo sube el motor, espera quieto o va solo. */
function carro(L, S) { const s0 = L.sale(S.h); if (S.modo === 'motor') return { s: S.sm, v: 0, alto: L.R.alto(S.sm), bajo: 0 }; if (S.h !== carro.h) { carro.h = S.h; carro.v = L.alturaDe(S.h); } const q = carro.v.en(Math.min(S.t, carro.v.sube ? 1e9 : carro.v.fin)); return S.t <= 0 ? { s: s0, v: 0, alto: S.h, bajo: 0 } : q; }
function abrir(K, L) {
  const T = K.T, esc = new T.Scene(), R = L.R, zEn = x => -.0024 * (x - 66) ** 2, vivos = [];
  esc.add(K.cielo(420, CIELO)); esc.fog = K.niebla('#f4e8cf', 90, 420);
  const pista = K.riel(R, { cada: 6.5, peralte: .35 }), estacion = [];
  // La cuesta del motor: una cadena entre los rieles, para que se vea que ahí sí empujan.
  for (let s = 5; s < R.cima; s += 1.1) { const f = K.marco(R, s, .35), m = new T.Matrix4().makeBasis(K.v3(...f.r), K.v3(...f.u), K.v3(...f.d.map(x => -x))); m.setPosition(...f.p.map((x, k) => x - f.u[k] * .05)); estacion.push([K.caja(.26, .1, .62), m, '#4a4258']); }
  estacion.push([K.caja(6.4, .5, 3), K.pos(2.4, .25, zEn(2) - 2.6), '#e2c79c'], [K.caja(6.8, .22, 6.4), K.pos(2.4, 4.1, zEn(2) - 1.6, [.06, 0, 0]), '#7a4fd0'], ...[-.2, 5].flatMap(x => [-3.8, 1.2].map(z => [K.palo(.11, 4.2, 7), K.pos(x, 2.1, zEn(2) + z), '#fff3df'])));
  const cadena = K.malla(estacion); esc.add(pista, cadena);
  // El suelo: pasto parejo y claro junto a la pista, para que nada compita con la barra.
  K.semilla(11); const suelo = new T.Mesh(new T.CircleGeometry(430, 60), new T.MeshLambertMaterial({ color: VERDE })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -.06; suelo.receiveShadow = true; esc.add(suelo);
  const camino = new T.Shape(); camino.moveTo(-30, 12); camino.bezierCurveTo(20, 9, 60, 17, 170, 8); camino.lineTo(170, 12.5); camino.bezierCurveTo(60, 21.5, 20, 13.5, -30, 16.5); const cam = new T.Mesh(new T.ShapeGeometry(camino, 24), new T.MeshLambertMaterial({ color: '#ecdcb8' })); cam.rotation.x = -Math.PI / 2; cam.position.set(0, -.03, 24.5 + 16); cam.scale.set(1, 1, 1); cam.rotation.x = -Math.PI / 2; cam.receiveShadow = true;
  const plaza = [[K.palo(1, .06, 40), K.pos(66, 0, -52, [0, 0, 0], [66, 1, 17]), '#ecdcb8']]; for (let i = 0; i < 26; i++) plaza.push([K.palo(1, .04, 14), K.pos(K.azar(-40, 175), -.03, K.azar(-34, 26), [0, 0, 0], [K.azar(4, 11), 1, K.azar(2, 5)]), i % 2 ? '#97cb74' : '#82b962']); const pl = K.malla(plaza, { sombra: false }); esc.add(pl);
  // Cerros: tres capas, cada una más clara. Sin nieve ni nombre: es un parque cualquiera del Perú.
  const cerro = (z, h, c, n) => { const s = new T.Shape(); s.moveTo(-820, -4); for (let i = 0; i <= n; i++) s.lineTo(-820 + i / n * 1780, h * (.55 + .3 * Math.sin(i * 1.7 + z) + .15 * Math.sin(i * .63 + z * .3))); s.lineTo(960, -4); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.set(0, 0, z); return m; };
  esc.add(cerro(-330, 80, '#d5dccf', 44), cerro(-270, 52, '#c2d2ab', 52), cerro(-205, 27, '#aac98d', 60));
  esc.add(K.nube([[-40, 92, -240, 11], [70, 108, -260, 14], [170, 84, -230, 10], [118, 128, -280, 8]]));
  // La feria del fondo: la rueda, dos carpas y puestos. Colores apagados; el carmín, el celeste y el oro no salen aquí.
  const A = [], RU = [150, 25, -118]; const aros = [], n = 14; for (const z of [-1.6, 1.6]) { aros.push([new T.TorusGeometry(19, .34, 6, 48), K.pos(0, 0, z), '#f7ead2']); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; aros.push([K.palo(.14, 1, 5), K.entre([0, 0, z], [19 * Math.cos(a), 19 * Math.sin(a), z]), '#f7ead2']); } }
  const rueda = K.malla(aros), cab = [], tono = ['#f0a25e', '#8f78d6', '#e9c66a', '#79b8a4']; rueda.position.set(...RU); esc.add(rueda); const gc = K.junta([[K.palo(1.5, 1.5, 8), K.pos(0, -2.3, 0), '#ffffff'], [K.cono(1.9, 1, 8), K.pos(0, -.7, 0), '#fff6e6']]); for (let i = 0; i < n; i++) { const m = new T.Mesh(gc, K.mate({ color: tono[i % 4] })); esc.add(m); cab.push(m); }
  for (const s of [-1, 1]) for (const z of [-3, 3]) A.push([K.palo(.6, 1, 7), K.entre([RU[0] + s * 11, 0, RU[2] + z], [RU[0], RU[1], RU[2] + z * .8]), '#cdb7e6']); A.push([K.palo(1.3, 8, 12), K.pos(RU[0], RU[1], RU[2], [Math.PI / 2, 0, 0]), '#cdb7e6']);
  const carpa = (x, z, r, h, c) => { for (let i = 0; i < 12; i++) { const g = new T.CylinderGeometry(.02, r, h * .5, 3, 1, true, i / 12 * 2 * Math.PI, 2 * Math.PI / 12); A.push([g, K.pos(x, h * .78, z), i % 2 ? '#fff3df' : c]); const w = new T.CylinderGeometry(r * .94, r * .94, h * .55, 2, 1, true, i / 12 * 2 * Math.PI, 2 * Math.PI / 12); A.push([w, K.pos(x, h * .27, z), i % 2 ? '#fbe6c8' : c, [0, h * .5, .25]]); } A.push([K.palo(.12, 3, 5), K.pos(x, h + 1.2, z), '#fff3df']); };
  carpa(14, -66, 10, 13, '#a894dc'); carpa(124, -60, 8, 10.5, '#e9b184'); carpa(-14, -50, 6, 8, '#93c4b3');
  for (const [x, c] of [[46, '#e9c66a'], [55, '#8f78d6'], [96, '#79b8a4'], [105, '#e9c66a'], [114, '#e79a5c']]) { A.push([K.caja(6, 2.6, 4), K.pos(x, 1.3, -46), '#f3dfc0', [-1, 3, .25]], [K.caja(5, 1, .1), K.pos(x, 2, -43.9), '#6a5140']); for (let i = 0; i < 6; i++) A.push([K.caja(1.08, .12, 2.4), K.pos(x - 2.7 + i * 1.08, 3.5, -43, [.35, 0, 0]), i % 2 ? '#fff6e6' : c]); }
  esc.add(K.malla(A));
  const arb = [], ton = ['#6fae58', '#7db95f', '#5d9e55', '#93c065']; for (let i = 0; i < 46; i++) { const x = K.azar(-70, 205); arb.push([x, 0, K.azar(-112, -92), K.azar(9, 15), ton[i % 4]]); } esc.add(K.bosque(arb.splice(0), { lejos: 1 })); for (const [x, z, h] of [[-9, -17, 7], [16, -20, 6], [-15, -8, 5], [30, -23, 5.5], [148, -20, 7], [140, -24, 6], [156, -10, 6], [86, -25, 5], [60, -27, 5.6]]) arb.push([x, 0, z, h, ton[(x + 99) % 4]]); esc.add(K.bosque(arb));
  const col = K.carrito(); esc.add(col);
  const barra = K.barra(20); esc.add(barra.g);
  // La altura de salida: una raya de luz pareja, de la salida hasta la loma.
  const raya = []; for (let x = 36; x < 122; x += 1.5) raya.push([K.caja(.9, .13, .13), K.pos(x, 0, zEn(x)), K.COLOR.oro]); const techo = K.malla(raya, { mat: new T.MeshBasicMaterial({ vertexColors: true, fog: false }), sombra: false, recibe: false }); esc.add(techo);
  const O = K.COLOR, letras = new T.Group(); esc.add(letras);
  // La altura va en metros y en tinta, en su cota; la energía va en partes de la barra y a color. Nunca juntas: la energía no se mide en metros.
  const hechos = {}, PARTES = n => (n === 4 ? 'las 4 partes' : `${n} de 4 partes`), energia = (n, c, t, n4) => K.letrero(n4 ? [[n, t], [PARTES(n4), t, 700]] : [[n, t]], { borde: c, chica: 1, ancla: [1, .5], px: .92 });
  const rotulo = (q, n) => hechos[q + n] || (hechos[q + n] = (() => { const s = q === 'rPot' ? energia('energía potencial', O.pot, O.texpot, n) : q === 'rCin' ? energia('energía cinética', O.cin, O.texcin, n) : q === 'rCota' ? K.letrero([[`altura: ${n} metros`]], { borde: O.tinta, ancla: [.5, 0], px: .92 }) : K.letrero([[`${n} m/s`]], { borde: O.tinta, ancla: [.5, 0], px: 1.12 }); letras.add(s); return s; })());
  const tinta = l => K.malla(l, { mat: new T.MeshBasicMaterial({ color: O.tinta, fog: false }), sombra: false, recibe: false }), cota = new T.Group(), palo = tinta([[K.palo(.08, 1, 6), K.pos(0, .5, 0), '#ffffff']]), topes = [0, 1].map(() => tinta([[K.caja(1.6, .15, .15), K.pos(0, 0, 0), '#ffffff']])); cota.add(palo, ...topes); esc.add(cota);
  const rMec = K.letrero([['energía mecánica', O.tinta], ['las dos juntas', '#5b5270', 700]], { borde: O.tinta, chica: 1, ancla: [1, .5] }), rLoma = K.letrero([['altura: 15 metros']], { borde: O.tinta, ancla: [.5, 0], px: .92 }); letras.add(rMec, rLoma);
  const marca = K.malla([[K.palo(.07, 15, 6), K.pos(0, 7.5, 0), O.tinta], [K.caja(1.6, .14, .14), K.pos(0, 15, 0), O.tinta], [K.caja(1.6, .14, .14), K.pos(0, .07, 0), O.tinta]], { mat: new T.MeshBasicMaterial({ vertexColors: true, fog: false }), sombra: false, recibe: false }); const cres = R.en(R.cresta).p; marca.position.set(cres[0], 0, cres[2] + 3.2); esc.add(marca);
  const luz = new T.HemisphereLight('#dcefff', '#a99a68', 1.75), sol = new T.DirectionalLight('#ffe6b8', 2.7); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0008; sol.shadow.normalBias = .05; esc.add(luz, sol, sol.target);
  let q = null; const LADO = 3.6, sitioBarra = p => [p[0] + LADO, 0, p[2] + 2.6]; let giro = 0, antes = 0, visto = -1;
  const M = { nombre: 'parque', apoyo: 'disco', tomas: ['cima', 'frente', 'alto', 'quince', 'valle', 'loma'], escena: esc, sol, dirSol: [-.5, .72, .5], pista, cadena, letras, barra, luces: { sol: [.92, .8, .6], cielo: [.6, .66, .74], piso: [.4, .42, .26], borde: [.5, .5, .46], dir: [-.5, .72, .5] },
    get q() { return q; }, carro: S => carro(L, S), col,
    mueve(S, t) {
      q = carro(L, S); K.enRiel(col, R, q.s, .35); const p = R.en(q.s).p, b = sitioBarra(p); barra.g.position.set(...b); barra.pon(q.alto, S.barra, [p[0], 0, p[2]]); techo.visible = S.techo > .01; techo.position.y = L.alturaDe(S.h).h0 + .9; techo.scale.set(1, 1, 1);
      const dt = Math.min(.1, Math.max(0, t - antes)); antes = t; giro += dt * .16 * (1 - S.hielo); rueda.rotation.z = giro; cab.forEach((m, i) => { const a = giro + i / n * 2 * Math.PI; m.position.set(RU[0] + 19 * Math.cos(a), RU[1] + 19 * Math.sin(a), RU[2]); }); marca.visible = S.rLoma > .02;
      const alto = q.alto, n2 = Math.round(alto), quieta = Math.abs(alto - visto) < .01, cuarto = quieta && Math.abs(alto / 5 - Math.round(alto / 5)) < .02 ? Math.round(alto / 5) : 0; visto = alto; for (const s of Object.values(hechos)) s.visible = false;
      cota.visible = S.rCota > .02 && alto > 1; cota.position.set(p[0] - .6, 0, p[2] + 3); palo.scale.y = Math.max(.01, alto * K.suave(S.rCota)); topes[0].position.y = .08; topes[1].position.y = palo.scale.y;
      const deLado = [p[0] - 3.4, alto > 19 ? 5.4 : p[1] - 4.4, p[2]]; this.rot = [[rMec, S.rMec, [b[0] - 1.1, 10, b[2]]], [rLoma, S.rLoma, [marca.position.x, 15.6, marca.position.z]]]; if (S.rCota > .02) this.rot.push([rotulo('rCota', n2), S.rCota, deLado]);
      if (S.rPot > .02 && alto > .5) this.rot.push([rotulo('rPot', cuarto), S.rPot, [b[0] - .9, alto > 19 ? 13 : Math.max(2, alto / 2 - 1.6), b[2]]]); if (S.rCin > .02 && alto < 19.5) this.rot.push([rotulo('rCin', cuarto || (quieta && alto < .1) ? 4 - cuarto : 0), S.rCin, [b[0] - .9, alto < 1 ? 11 : alto + (20 - alto) / 2 + 1.6, b[2]]]);
      if (S.rVel > .02) this.rot.push([rotulo('rVel', Math.round(q.v)), S.rVel, alto > 14 ? deLado : [p[0] - (alto < 1 ? 1.6 : .2), p[1] + (alto < 1 ? 3.2 : 3), p[2]]]);
    },
    punto(n, S) { const p = R.en(q.s).p, b = sitioBarra(p); return { carro: [p[0], p[1] + 1, p[2]], barra: [b[0], 12, b[2] + .4], bPot: [b[0], Math.max(1, q.alto / 2), b[2] + .5], bCin: [b[0], q.alto + (20 - q.alto) / 2, b[2] + .5], loma: [cres[0], 15.4, cres[2]], pieLoma: [cres[0], .6, cres[2] + 3.2], tope: [b[0], 19.6, b[2] + .5], base: [b[0], .5, b[2] + .5], salida: [p[0], p[1] + 1, p[2]] }[n] || p; void S; },
    /** Cuánto ocupa cada cosa: a su lado se pone Tilo (escenario.js). Los letreros de la barra van a la izquierda. */
    bulto(n) { const b = sitioBarra(R.en(q.s).p), y = { barra: 9.5, bPot: Math.max(5, q.alto / 2), bCin: q.alto + (20 - q.alto) / 2 }[n]; return y === undefined ? null : { c: [b[0], y, b[2]], r: .9, h: 1.5, piso: 0 }; },
    // Cada toma dice qué tiene que caber (w × h metros alrededor de c) y desde dónde se mira; la distancia sale de la pantalla.
    toma(n, S, alta) { const p = R.en(q.s).p, x = p[0]; return {
      cima: { c: [p[0] + .2, p[1] + 1.55, p[2]], w: 4.9, h: 4.4, gir: 38, alz: 7, fov: 42 }, frente: { c: [p[0] + .2, p[1] + 1.05, p[2]], w: 5.4, h: 5, gir: 52, alz: 10, fov: 52 },
      alto: { c: [x + 1.6, 11, p[2]], w: 13, h: 27, gir: 14, alz: 5, fov: 40, al: 1 }, quince: { c: [x + 1.3, 11, p[2]], w: 13, h: 27, gir: 10, alz: 4, fov: 40, al: 1 }, valle: { c: [x + 1.3, 11, p[2]], w: 13, h: 27, gir: 6, alz: 4, fov: 40, al: 1 }, loma: { c: [alta ? 83.5 : 81.5, 10.6, -2], w: 40, h: 26, gir: 4, alz: 4, fov: 40, al: 1 } }[n]; },
    /** El asiento de Tilo dentro del carrito, en el espacio del mundo. */
    asiento() { return new T.Matrix4().compose(col.position, col.quaternion, K.v3(1, 1, 1)).multiply(K.pos(0, .36, .1, [0, 0, 0], 1.6)); },
  };
  return M;
}
return { abrir, carro };
});
