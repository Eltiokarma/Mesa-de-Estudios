/*
 * Pieza «quim-balance-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): una balanza de dos platos con moléculas en 3D,
 * reactivos a la izquierda y productos a la derecha, delante del lugar donde ocurre la reacción: una hornilla con su olla,
 * un cohete, una fábrica de fertilizante con su maceta, un clavo en una tabla o un vaso de agua con dos tubos y una batería. Si la
 * ecuación cuadra, los átomos de la izquierda se reacomodan ahí mismo y el lugar responde (se enciende, se oxida, suelta
 * burbujas). No calcula química (regla 1): posiciones, cuentas e inclinación vienen de nucleo/balance3d.js.
 *
 * datos = {
 *   escena, caso: 'metano' | 'agua' | 'amoniaco' | 'hierro' | 'bateria', t,
 *   elementos: ['C', 'H', 'O'], radios: { C: 0.21, … },
 *   inclina: grados (positivo: baja la izquierda), avance: 0..1, cuadra,
 *   platos: [{ atomos: [{ e, p: [x, y, z], sobra }], enlaces: [[i, j]…] }, { … }]   p desde el centro del plato
 *   rotulos: [{ plato: 0 | 1, en, texto, color: 'c-f' | null, oculta }],   // siempre los mismos en un caso
 *   alt
 * }
 * Colores: los átomos, con la paleta de elementos (nucleo/elementos.js); los coeficientes, en violeta, solo en los
 * rótulos; el halo de los átomos que sobran, en tinta. El escenario va en tonos apagados. Objetos de prueba, en código.
 * Presupuesto: una InstancedMesh por elemento y plato, otra para los enlaces y otra para los halos.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, nodo ? require('../../elementos.js') : root.Elementos);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, El) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  // De frente: con más giro, una balanza a nivel se vería inclinada por la perspectiva.
  const VISTA = { giro: 0, inclinacion: 18 }, CENTRO_Y = 0.62, DISTANCIA = 8.7;
  const XP = 1.27, RP = 1.17, PIVOTE = -0.62;   // plato: a XP del centro, con el pivote de la cruz a esta altura
  const TOPE = 48;                               // átomos por elemento y plato, como máximo (4 CH₄ no llega ni a la mitad)
  // Colores de los objetos: ninguno se parece al violeta del coeficiente (la prueba lo comprueba).
  const OBJ = {
    laton: '#c8b48a', latonOsc: '#8d7a55', plato: '#e6e1da', mesada: '#d8cfc3', acero: '#aab2b9', aceroOsc: '#4a5057',
    esmalte: '#f1ece4', olla: '#8fa3a8', llama: '#5aa7e0', fuego: '#f2b24a', casco: '#eef0f2', aleta: '#b5655a', torre: '#b9c2c6',
    maceta: '#b98a6c', tierra: '#6d5847', hoja: '#7fa069', costal: '#dccba6', madera: '#c9a981', clavo: '#9aa3aa', oxido: '#8a5a44',
    espuma: '#fbfaf7', vidrio: '#cfdfe4', aguaVaso: '#7fb9d6', cable: '#c2564b', humo: '#e9e7e4',
  };
  const NOMBRE = e => (El && El.COLORES[e] ? El.COLORES[e].nombre : e);
  const colorEl = (e, modo) => El.color(e, modo);
  const lista = x => (Array.isArray(x) ? x : []);
  // Altura de cada plato según la inclinación de la cruz: suben y bajan lo mismo, y el plato sigue horizontal.
  const bajaPlato = (d, k) => (k ? 1 : -1) * XP * Math.sin(rad(d.inclina || 0));
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una balanza con moléculas en 3D: se gira con el dedo.';

  // ---------- Respaldo plano: la misma balanza proyectada desde la vista de partida ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function plano(d) {
    const W = 340, H = 300, E = 62;
    const p2 = p => { const q = girar([p[0], p[1] - CENTRO_Y, p[2]], VISTA.giro, VISTA.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const en = (k, p) => [p[0] + (k ? XP : -XP), p[1] + bajaPlato(d, k), p[2]];
    const atomos = [], rotulos = [];
    d.platos.forEach((P, k) => P.atomos.forEach(x => { const q = p2(en(k, x.p)); atomos.push({ x: q[0], y: q[1], z: q[2], r: d.radios[x.e] * E, e: x.e, sobra: x.sobra }); }));
    atomos.sort((a, b) => a.z - b.z);
    for (const r of d.rotulos) if (!r.oculta) { const q = p2(en(r.plato, r.en)); rotulos.push({ x: q[0], y: q[1], texto: r.texto, color: r.color }); }
    return { W, H, E, atomos, rotulos, platos: [0, 1].map(k => p2(en(k, [0, 0, 0]))), pivote: p2([0, PIVOTE, 0]), pie: p2([0, PIVOTE - 0.65, 0]) };
  }
  function dibujar(d) {
    const pl = plano(d), out = [], [a, b] = pl.platos;
    out.push(`<path d="M${n(a[0])} ${n(a[1] + 38)} L${n(b[0])} ${n(b[1] + 38)} M${n(pl.pivote[0])} ${n(pl.pivote[1])} L${n(pl.pie[0])} ${n(pl.pie[1])} M${n(a[0])} ${n(a[1])} v38 M${n(b[0])} ${n(b[1])} v38" fill="none" stroke="${OBJ.latonOsc}" stroke-width="6" stroke-linecap="round"/>`);
    for (const p of pl.platos) out.push(`<ellipse class="kit-plato" data-prueba="1" cx="${n(p[0])}" cy="${n(p[1])}" rx="${n(RP * pl.E)}" ry="${n(RP * pl.E * Math.sin(rad(VISTA.inclinacion)))}" fill="${OBJ.plato}" stroke="currentColor" stroke-opacity="0.5"/>`);
    for (const x of pl.atomos) {
      if (x.sobra) out.push(`<circle class="kit-sobra" cx="${n(x.x)}" cy="${n(x.y)}" r="${n(x.r * 1.45)}" fill="none" stroke="currentColor" stroke-width="2"/>`);
      out.push(`<circle class="kit-atomo" data-el="${x.e}" cx="${n(x.x)}" cy="${n(x.y)}" r="${n(x.r)}" fill="${colorEl(x.e, 'claro')}" stroke="currentColor" stroke-opacity="0.4"/>`);
    }
    for (const r of pl.rotulos) out.push(`<text x="${n(r.x)}" y="${n(r.y)}" text-anchor="middle" font-size="12" font-weight="700" fill="${r.color ? `var(--${r.color}, #6b3dbd)` : 'currentColor'}">${esc(r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }
  // Qué arma la escena: el caso (y sus rótulos). Los coeficientes solo cambian cuántos átomos se ven.
  const forma = d => JSON.stringify([d.caso, d.elementos, d.rotulos.map(r => [r.plato, r.color])]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: () => VISTA,
    clave: d => d.caso,
    distancia: DISTANCIA,
    construir(T, grupo, d, e, h) {
      const modo = h.oscuro() ? 'oscuro' : 'claro', tinta = h.varCss('--ink', '#2d2340');
      const raiz = new T.Group(); raiz.position.y = -CENTRO_Y; grupo.add(raiz);
      const malla = (padre, geo, c, pos, o) => { const m = new T.Mesh(geo, h.material(c, o)); if (pos) m.position.set(...pos); padre.add(m); return m; };
      const caja = (x, y, z) => new T.BoxGeometry(x, y, z), cil = (r1, r2, y, s) => new T.CylinderGeometry(r1, r2, y, s || h.SEG);
      const bola = (r, s) => new T.SphereGeometry(r, s || 16, Math.max(8, Math.round((s || 16) * 0.7)));

      // La mesada y la balanza: pie, cruz que se inclina, y dos platos que suben y bajan sin ladearse.
      malla(raiz, caja(4.9, 0.12, 3.6), OBJ.mesada, [0, -1.36, -0.75]);
      malla(raiz, cil(0.45, 0.6, 0.12), OBJ.latonOsc, [0, -1.24, 0]);
      malla(raiz, cil(0.1, 0.14, 0.62), OBJ.laton, [0, -0.93, 0]);
      const cruz = new T.Group(); cruz.position.y = PIVOTE; raiz.add(cruz);
      malla(cruz, caja(XP * 2 + 0.14, 0.11, 0.13), OBJ.laton);
      const perno = malla(cruz, cil(0.12, 0.12, 0.2), OBJ.latonOsc); perno.rotation.x = Math.PI / 2;
      const platos = [0, 1].map(k => {
        const g = new T.Group(); raiz.add(g);
        malla(g, cil(0.05, 0.05, -PIVOTE - 0.05), OBJ.latonOsc, [0, PIVOTE / 2 - 0.03, 0]);
        malla(g, new T.LatheGeometry([[0, -0.06], [RP - 0.12, -0.06], [RP, 0.05], [RP - 0.04, 0.07], [RP - 0.14, -0.02], [0, -0.02]].map(q => new T.Vector2(...q)), h.SEG * 2), OBJ.plato, null, { side: T.DoubleSide });
        const inst = (geo, mat, tope) => { const m = new T.InstancedMesh(geo, mat, tope); m.frustumCulled = false; m.count = 0; g.add(m); return m; };
        const atomos = {};
        for (const el of d.elementos) { atomos[el] = inst(bola(d.radios[el]), h.material(colorEl(el, modo)), TOPE); }
        return { g, atomos, enlaces: inst(new T.CylinderGeometry(0.05, 0.05, 1, 8, 1, true), h.material(OBJ.aceroOsc), TOPE * 2),
          halos: inst(bola(1), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.38, depthWrite: false, side: T.BackSide }), TOPE) };
      });

      // El lugar, detrás de la balanza. `vivo(p, t)` lo hace responder al avance de la reacción.
      const L = new T.Group(); L.position.set(0, -1.3, -1.95); raiz.add(L);
      let vivo = () => {};
      const muchas = (geo, c, k, o) => { const m = new T.InstancedMesh(geo, h.material(c, o), k); m.frustumCulled = false; L.add(m); return m; };
      const M4 = new T.Matrix4(), Q0 = new T.Quaternion();
      const poner = (m, i, p, s) => m.setMatrixAt(i, M4.compose(new T.Vector3(...p), Q0, Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)));
      if (d.caso === 'metano') {
        malla(L, caja(2.3, 1.75, 1.1), OBJ.esmalte, [0, 0.88, 0]);
        malla(L, caja(2.34, 0.06, 1.14), OBJ.aceroOsc, [0, 1.78, 0]);
        malla(L, caja(1.6, 0.85, 0.04), OBJ.aceroOsc, [0, 0.62, 0.56]);
        malla(L, caja(1.5, 0.06, 0.08), OBJ.acero, [0, 1.16, 0.6]);
        const per = muchas(cil(0.09, 0.09, 0.1, 14), OBJ.aceroOsc, 4), Qp = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2);
        for (let i = 0; i < 4; i++) per.setMatrixAt(i, M4.compose(new T.Vector3(-0.75 + i * 0.5, 1.45, 0.6), Qp, new T.Vector3(1, 1, 1)));
        malla(L, cil(0.3, 0.34, 0.1), OBJ.aceroOsc, [0, 1.86, 0]);
        malla(L, cil(0.62, 0.58, 0.68), OBJ.olla, [0, 2.52, 0]);
        malla(L, cil(0.65, 0.65, 0.06), OBJ.acero, [0, 2.88, 0]);
        malla(L, bola(0.09), OBJ.aceroOsc, [0, 2.98, 0]);
        malla(L, caja(1.6, 0.08, 0.14), OBJ.aceroOsc, [0, 2.66, 0]);
        const llamas = muchas(new T.ConeGeometry(0.07, 0.34, 8), OBJ.llama, 14, { transparent: true, opacity: 0.85 });
        vivo = (p, t) => { for (let i = 0; i < 14; i++) { const g = i / 14 * 2 * Math.PI, s = p > 0 ? Math.min(1, p * 4) * (0.85 + 0.15 * Math.sin(9 * t + 2 * i)) : 0.0001; poner(llamas, i, [0.38 * Math.cos(g), 1.88 + 0.17 * s, 0.38 * Math.sin(g)], [Math.min(1, s * 2), s, Math.min(1, s * 2)]); } llamas.instanceMatrix.needsUpdate = true; };
      } else if (d.caso === 'agua') {
        malla(L, caja(2.1, 1.2, 1.2), OBJ.acero, [0, 0.6, 0]);
        malla(L, caja(0.22, 3.5, 0.22), OBJ.aceroOsc, [-0.85, 1.9, -0.1]);
        for (const y of [1.5, 2.5]) malla(L, caja(0.5, 0.07, 0.12), OBJ.aceroOsc, [-0.55, y, 0]);
        const nave = new T.Group(); nave.position.y = 0.85; nave.scale.setScalar(0.85); L.add(nave);
        malla(nave, cil(0.38, 0.38, 1.7), OBJ.casco, [0, 1.95, 0]);
        malla(nave, new T.ConeGeometry(0.38, 0.75, h.SEG), OBJ.aleta, [0, 3.17, 0]);
        malla(nave, cil(0.385, 0.385, 0.12), OBJ.aceroOsc, [0, 1.5, 0]);
        malla(nave, cil(0.18, 0.3, 0.24), OBJ.aceroOsc, [0, 1, 0]);
        const vent = malla(nave, cil(0.13, 0.13, 0.05), OBJ.llama, [0, 2.4, 0.37]); vent.rotation.x = Math.PI / 2;
        for (let i = 0; i < 3; i++) { const a = malla(nave, caja(0.42, 0.55, 0.06), OBJ.aleta, [0.5 * Math.cos(i * 2.094 + 0.5), 1.25, 0.5 * Math.sin(i * 2.094 + 0.5)]); a.rotation.y = -(i * 2.094 + 0.5); }
        const fuego = malla(nave, new T.ConeGeometry(0.24, 0.6, 14), OBJ.fuego, [0, 0.62, 0], { transparent: true, opacity: 0.9 }); fuego.rotation.x = Math.PI;
        const vapor = muchas(bola(0.24, 12), OBJ.humo, 10, { transparent: true, opacity: 0.8 });
        vivo = (p, t) => {
          const s = p > 0 ? Math.min(1, p * 4) : 0; fuego.visible = s > 0; if (s) fuego.scale.set(1, s * (0.9 + 0.1 * Math.sin(11 * t)), 1);
          for (let i = 0; i < 10; i++) { const g = i / 10 * 2 * Math.PI + 0.3; poner(vapor, i, [(0.62 + 0.5 * p) * Math.cos(g), 1.32 + 0.08 * (i % 3), 0.1 - (0.3 + 0.3 * p) * Math.abs(Math.sin(g))], s ? s * (0.8 + 0.3 * (i % 3) / 2) : 0.0001); }
          vapor.instanceMatrix.needsUpdate = true;
        };
      } else if (d.caso === 'amoniaco') {
        malla(L, caja(4.2, 0.1, 1.3), OBJ.mesada, [0, 0.05, 0]);
        malla(L, cil(0.42, 0.42, 2.3), OBJ.torre, [-0.35, 1.45, -0.1]); malla(L, bola(0.42, 20), OBJ.torre, [-0.35, 2.6, -0.1]);
        for (const y of [0.9, 1.6, 2.3]) malla(L, cil(0.45, 0.45, 0.07), OBJ.aceroOsc, [-0.35, y, -0.1]);
        malla(L, cil(0.2, 0.24, 2.9), OBJ.acero, [-1.15, 1.55, -0.3]);
        malla(L, caja(0.7, 0.1, 0.1), OBJ.aceroOsc, [-0.75, 2.2, -0.2]); malla(L, caja(0.7, 0.1, 0.1), OBJ.aceroOsc, [-0.75, 1.2, -0.2]);
        malla(L, cil(0.42, 0.3, 0.55), OBJ.maceta, [0.85, 1.75, 0.1]); malla(L, cil(0.37, 0.37, 0.04), OBJ.tierra, [0.85, 2.02, 0.1]);
        malla(L, caja(0.95, 1.4, 0.8), OBJ.madera, [0.85, 0.78, 0.05]);
        malla(L, cil(0.035, 0.05, 1), OBJ.hoja, [0.85, 2.5, 0.1]);
        const hojas = muchas(bola(1, 12), OBJ.hoja, 7), qh = new T.Quaternion(), eje = new T.Euler();
        for (let i = 0; i < 7; i++) { const g = i * 2.4, r = 0.24; qh.setFromEuler(eje.set(0, -g, 0.5, 'YXZ')); hojas.setMatrixAt(i, M4.compose(new T.Vector3(0.85 + r * Math.cos(g), 2.25 + i * 0.12, 0.1 + r * Math.sin(g)), qh, new T.Vector3(0.27, 0.035, 0.11))); }
        const humo = muchas(bola(0.16, 12), OBJ.humo, 5, { transparent: true, opacity: 0.85 });
        vivo = (p, t) => { for (let i = 0; i < 5; i++) { const u = (t * 0.6 + i / 5) % 1; poner(humo, i, [-1.15 + 0.3 * u, 3.05 + 0.8 * u, -0.3], p > 0 ? 0.5 + u : 0.0001); } humo.instanceMatrix.needsUpdate = true; };
      } else if (d.caso === 'hierro') {
        malla(L, caja(3.4, 1.5, 1.2), OBJ.madera, [0, 0.75, 0]);
        for (const y of [0.5, 1]) malla(L, caja(3.42, 0.03, 1.22), OBJ.latonOsc, [0, y, 0]);
        const clavo = new T.Group(); clavo.position.set(0, 1.45, 0.1); clavo.rotation.z = -0.16; L.add(clavo);
        const mats = [malla(clavo, cil(0.15, 0.15, 1.6), OBJ.clavo, [0, 0.8, 0]), malla(clavo, cil(0.4, 0.36, 0.16), OBJ.clavo, [0, 1.65, 0])].map(m => m.material);
        const manchas = muchas(bola(0.11, 10), OBJ.oxido, 16);
        const gotas = muchas(bola(0.07, 10), OBJ.vidrio, 9, { transparent: true, opacity: 0.85 });
        for (let i = 0; i < 9; i++) poner(gotas, i, [-1.4 + i * 0.35, 1.53, 0.35 - 0.3 * (i % 3)], 0.7 + 0.35 * (i % 3));
        const limpio = new T.Color(OBJ.clavo), sucio = new T.Color(OBJ.oxido);
        vivo = p => { for (const m of mats) m.color.copy(limpio).lerp(sucio, 0.85 * p);
          for (let i = 0; i < 16; i++) { const g = i * 2.4, s = Math.max(0.0001, Math.min(1, p * 2 - (i % 5) / 5)); poner(manchas, i, [0.1 * Math.cos(g) + 0.16 * (0.1 + i * 0.095), 1.55 + i * 0.095, 0.1 + 0.1 * Math.sin(g)], [s * (0.75 + 0.2 * (i % 3)), s * 1.5, s * (0.75 + 0.2 * (i % 3))]); } manchas.instanceMatrix.needsUpdate = true; };
      } else {
        // Vaso con agua, dos tubos boca abajo y una batería. El gas de cada tubo empuja el agua: el H₂ ocupa el doble que el O₂.
        const F = new T.Group(); F.position.y = 0.4; L.add(F);
        malla(F, caja(3.3, 1.9, 1.2), OBJ.madera, [0, 0.55, 0]);
        malla(F, new T.CylinderGeometry(0.72, 0.66, 1, h.SEG, 1, true), OBJ.vidrio, [0.1, 2, 0], { transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false });
        malla(F, cil(0.68, 0.65, 0.66), OBJ.aguaVaso, [0.1, 1.84, 0], { transparent: true, opacity: 0.55, depthWrite: false });
        const TUBOS = [[-0.2, 1], [0.4, 0.5]], LARGO = 1.35, BASE = 1.75, tubos = TUBOS.map(([x, parte]) => {
          malla(F, new T.CylinderGeometry(0.19, 0.19, LARGO, h.SEG, 1, true), OBJ.vidrio, [x, BASE + LARGO / 2, 0], { transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false });
          malla(F, bola(0.19), OBJ.vidrio, [x, BASE + LARGO, 0], { transparent: true, opacity: 0.6, depthWrite: false });
          malla(F, cil(0.035, 0.035, 0.4, 8), OBJ.aceroOsc, [x, 1.72, 0]);
          return { x, parte, agua: malla(F, cil(0.16, 0.16, 1), OBJ.aguaVaso) };
        });
        malla(F, caja(0.5, 0.75, 0.42), OBJ.aceroOsc, [-1.3, 1.88, 0.05]); malla(F, caja(0.52, 0.2, 0.44), OBJ.fuego, [-1.3, 2.16, 0.05]);
        for (const [x, c] of [[-1.42, OBJ.cable], [-1.18, OBJ.acero]]) malla(F, cil(0.06, 0.06, 0.1, 12), c, [x, 2.3, 0.05]);
        malla(F, caja(0.75, 0.05, 0.05), OBJ.cable, [-0.95, 1.56, 0.3]); malla(F, caja(1.4, 0.05, 0.05), OBJ.aceroOsc, [-0.6, 1.53, 0.42]);
        const burbujas = muchas(bola(0.05, 8), OBJ.espuma, 18);
        vivo = (p, t) => {
          tubos.forEach(q => { const alto = LARGO - 0.9 * q.parte * p; q.agua.scale.set(1, alto, 1); q.agua.position.set(q.x, BASE + alto / 2, 0); });
          for (let i = 0; i < 18; i++) { const q = tubos[i % 3 === 2 ? 1 : 0], u = (0.7 * t + i * 0.382) % 1; poner(burbujas, i, [q.x + 0.1 * Math.cos(i * 2.4), 2.2 + u * (LARGO - 0.9 * q.parte * p - 0.1), 0.17], p > 0 && p < 1 ? 1 : 0.0001); }
          burbujas.instanceMatrix.needsUpdate = true;
        };
      }
      const rot = d.rotulos.map(r => h.etiqueta(new T.Vector3(...r.en), r.texto, r.color ? { color: r.color } : {}));
      grupo.userData.vivos = { cruz, platos, rot, vivo, inclina: d.inclina, t: null, avance: d.avance };
      SPEC.mover(T, grupo, d, e, h);
      platos.forEach((p, k) => { p.g.userData.lado = k; });
      return { tocables: platos.map(p => p.g), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      // Mientras el tiempo corre, la cruz llega a su inclinación en unos cuadros; en pausa, salta (no hay más cuadros).
      const corre = q.t !== null && q.t !== d.t && !h.ahorro;
      q.inclina = corre && Math.abs(d.inclina - q.inclina) > 0.05 ? q.inclina + (d.inclina - q.inclina) * 0.22 : d.inclina; q.t = d.t;
      const y = [0, 1].map(k => bajaPlato(q, k));
      q.cruz.rotation.z = rad(q.inclina);
      const m = new T.Matrix4(), uno = new T.Vector3(1, 1, 1), q0 = new T.Quaternion(), arriba = new T.Vector3(0, 1, 0), v = new T.Vector3(), w = new T.Vector3();
      d.platos.forEach((P, k) => {
        const V = q.platos[k]; V.g.position.set(k ? XP : -XP, y[k], 0);
        const cuantos = {}; let nh = 0, ne = 0;
        for (const x of P.atomos) {
          const M = V.atomos[x.e], i = cuantos[x.e] || 0; cuantos[x.e] = i + 1;
          M.setMatrixAt(i, m.compose(v.set(...x.p), q0, uno));
          if (x.sobra) { const r = d.radios[x.e] * 1.55; V.halos.setMatrixAt(nh++, m.compose(v, q0, w.set(r, r, r))); }
        }
        for (const [i, j] of P.enlaces) {
          const a = new T.Vector3(...P.atomos[i].p), b = new T.Vector3(...P.atomos[j].p), u = b.clone().sub(a), L = u.length();
          V.enlaces.setMatrixAt(ne++, m.compose(v.copy(a).addScaledVector(u, 0.5), new T.Quaternion().setFromUnitVectors(arriba, u.normalize()), w.set(1, L, 1)));
        }
        for (const el of Object.keys(V.atomos)) { V.atomos[el].count = cuantos[el] || 0; }
        V.halos.count = nh; V.enlaces.count = ne;
        for (const M of Object.values(V.atomos).concat(V.halos, V.enlaces)) { M.instanceMatrix.needsUpdate = true; M.boundingSphere = null; }
        V.g.userData.texto = `Bandeja ${k ? 'derecha' : 'izquierda'}: ${d.elementos.map(el => `${NOMBRE(el)}, ${cuantos[el] || 0}`).join('; ')}.`;
      });
      d.rotulos.forEach((r, i) => {
        const el = q.rot[i]; if (!el) return;
        el.style.visibility = r.oculta ? 'hidden' : '';
        h.moverEtiqueta(el, new T.Vector3(r.en[0] + (r.plato ? XP : -XP), r.en[1] + y[r.plato] - CENTRO_Y, r.en[2]), r.texto);
      });
      q.vivo(d.avance, d.t);
      // Al completarse la reacción, la bandeja izquierda late una vez: señala que ya es igual a la derecha.
      if (corre && q.avance < 1 && d.avance >= 1 && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.platos[0].g);
      q.avance = d.avance;
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'quim-balance-3d', dibujar, alt, montar, plano, girar, forma, construir: SPEC.construir, OBJ, TOPE, VISTA };
});
