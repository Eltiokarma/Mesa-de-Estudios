/*
 * Pieza «ari-conteo-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco lugares donde se cuenta sin listar. Un ropero
 * con un conjunto en cada lugar y un maniquí que se los prueba, un candado de anillos colgado de una puerta, una cola ante
 * una ventanilla, una mesa redonda donde todos se corren un asiento y una losa deportiva donde entra un equipo. No cuenta
 * nada (regla 1): las listas, los totales y las posiciones los da nucleo/conteo3d.js con el motor de probabilidad-dados.
 *
 * datos = {
 *   escena, caso: 'ropero' | 'candado' | 'cola' | 'ronda' | 'equipo', n, r
 *   vista, distancia, centro, escala (metros → escena)
 *   ropas: [{ p, q, z, en }], foco: [x, y, z], puesto: { p, q, z }, mueble, maniqui        (ropero)
 *   anillos: [{ x, vuelta, cara }]     vuelta: caras que ya pasaron por el frente            (candado)
 *   personas: [{ i, en, mira }], sentados, marcas: [[x, y, z]…], asientos: [[x, y, z]…]     (cola, ronda, equipo)
 *   rotulos: [{ id, en, texto, color }]   alt
 * }
 * Cada persona se reconoce por su letra, su ropa y su pelo; esos tonos no son de ninguna variable. Cada objeto fijo va
 * fundido en una sola malla con color por vértice (así la escena usa pocas mallas). Objetos de prueba, armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  // Ropa de cada persona (y de cada polo del ropero), pantalones y zapatillas.
  const ROPA = ['#5b9bd8', '#edc64f', '#f3f0ea', '#efa9b8', '#a9d3a0', '#3b4a63'];
  const PANTALON = ['#34507c', '#cdb68c', '#94969c'], ZAPATO = ['#fbfaf7', '#26262b'];
  const PELO = ['#2b211d', '#5a4032', '#191a1f', '#8a6a4a', '#33241f', '#4a3a34'], PIEL = ['#e2b48c', '#c8946b', '#eec6a2', '#b98560', '#dba97f', '#d19f77'];
  const OBJ = {
    madera: '#c9a272', maderaOsc: '#6b533f', pared: '#ece5da', piso: '#ddd6cc', loseta: '#cfc6ba', acero: '#a8b0b8', aceroOsc: '#3c3f46', laton: '#d9bc6a',
    puerta: '#8fa3b0', puertaOsc: '#7b8298', vidrio: '#cfe3ee', toldo: '#e8ddc6', tela: '#d8c3a5', mantel: '#f2ece0', olla: '#94969c', guiso: '#d8a55c', losa: '#a9b7c2', blanco: '#ffffff',
    maceta: '#b98a6c', hoja: '#9dbb93', maniqui: '#e4d3b8', caja: '#e9e2d6', anilloA: '#e3e6ea', anilloB: '#cdd3da',
  };
  // En tema oscuro: pisos más bajos (para que no deslumbren) y maderas y fierros más claros (para que no se pierdan en el fondo).
  const NOCHE = { piso: '#968d85', loseta: '#968d85', losa: '#7f8794', tela: '#ab9880', pared: '#c4bcb1', maderaOsc: '#a08468', aceroOsc: '#94969c', blanco: '#f0ece6' };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -28, inclinacion: 18 };
  const K = d => d.escala || 1, cen = d => d.centro || [0, 0, 0];
  const aEsc = (d, p) => { const k = K(d), c = cen(d); return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, ((p[2] || 0) - c[2]) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un lugar donde se cuenta sin listar, en 3D: se gira con el dedo.';
  const R_ANILLO = 0.55, W_ANILLO = 0.56;

  // ---------- Lo fijo de cada lugar que son cajas (metros): lo comparten el plano y el 3D ----------
  function escenario(d) {
    const c = d.caso, x = [], pon = (en, tam, mat) => x.push({ en, tam, mat });
    if (c === 'ropero') {
      const m = d.mueble, ancho = m.der - m.izq, prof = m.frente - m.fondo, cx = (m.izq + m.der) / 2, cz = (m.frente + m.fondo) / 2;
      pon([0.6, -0.03, cz + 0.1], [ancho + 2.9, 0.06, prof + 1.2], 'piso');
      pon([cx, m.alto / 2 + 0.06, m.fondo - 0.03], [ancho, m.alto + 0.1, 0.05], 'pared');
      for (const y of [0.07, 0.07 + m.repisa, m.alto + 0.13]) pon([cx, y, cz], [ancho, 0.06, prof], 'madera');
      for (const px of [m.izq, m.der]) for (const pz of [m.fondo, m.frente]) pon([px, m.alto / 2 + 0.08, pz], [0.07, m.alto + 0.16, 0.07], 'maderaOsc');
    } else if (c === 'candado') {
      const w = lista(d.anillos).length * 0.62 / 2;
      pon([0, 0.45, -1.02], [4.6, 3.9, 0.1], 'puerta');
      for (const y of [-1.25, 2.1]) pon([0, y, -0.94], [4.6, 0.2, 0.08], 'puertaOsc');
      pon([0, 1.32, -0.95], [0.5, 0.75, 0.06], 'acero');
      for (const s of [-1, 1]) pon([s * (w + 0.17), 0, 0], [0.3, 1.16, 0.95], 'laton');
    } else if (c === 'cola') {
      pon([-0.15, -0.04, 0.05], [4.3, 0.08, 4.7], 'loseta');
      pon([0.75, 0.5, -1.75], [1.9, 1, 0.5], 'madera'); pon([0.75, 1.03, -1.68], [2, 0.07, 0.7], 'maderaOsc');
      for (const px of [-0.15, 1.65]) pon([px, 1.5, -1.75], [0.08, 0.95, 0.1], 'maderaOsc');
      pon([0.75, 2.05, -1.65], [2.1, 0.22, 0.75], 'toldo');
    } else if (c === 'ronda') pon([0, -0.04, 0], [4.4, 0.05, 4.4], 'piso');
    else {
      pon([0, -0.04, 0.25], [4.9, 0.08, 4.5], 'losa');
      for (const [en, tam] of [[[0, 0.005, -0.45], [4.5, 0.012, 0.05]], [[0, 0.005, 2.3], [4.5, 0.012, 0.05]], [[-2.25, 0.005, 0.93], [0.05, 0.012, 2.8]], [[2.25, 0.005, 0.93], [0.05, 0.012, 2.8]]]) pon(en, tam, 'blanco');
      for (const s of [-1, 1]) pon([s * 1.25, 0.95, -1.7], [0.08, 1.9, 0.08], 'blanco');
      pon([0, 1.9, -1.7], [2.58, 0.08, 0.08], 'blanco');
    }
    return x;
  }

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 42;
    const q3 = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const q = q3(p); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const silueta = (en, tam) => {
      const P = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) P.push(p2([en[0] + a * tam[0] / 2, en[1] + b * tam[1] / 2, en[2] + c * tam[2] / 2]));
      P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), media = L => { const r = []; for (const p of L) { while (r.length >= 2 && cruz(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } return r.slice(0, -1); };
      return media(P).concat(media(P.slice().reverse())).map(p => `${n1(p[0])},${n1(p[1])}`).join(' ');
    };
    const fondo = escenario(d).map(c => `<polygon points="${silueta(c.en, c.tam)}" fill="${OBJ[c.mat]}" stroke="currentColor" stroke-opacity="0.35"/>`);
    const cosas = [], caja = (en, tam, color, clase) => cosas.push([q3(en)[2], `<polygon${clase ? ` class="${clase}"` : ''} points="${silueta(en, tam)}" fill="${color}" stroke="currentColor" stroke-opacity="0.5" stroke-width="0.8"/>`]);
    for (const o of lista(d.ropas)) {
      caja([o.en[0], o.en[1] + 0.78, o.en[2]], [0.4, 0.34, 0.12], ROPA[o.p], 'kit-conjunto'); caja([o.en[0], o.en[1] + 0.4, o.en[2]], [0.28, 0.4, 0.1], PANTALON[o.q]);
      caja([o.en[0], o.en[1] + 0.08, o.en[2]], [0.3, 0.1, 0.24], ZAPATO[o.z]);
    }
    if (d.foco) cosas.push([1e3, `<polygon points="${silueta([d.foco[0], d.foco[1] + 0.55, d.foco[2]], [0.58, 1.08, 0.5])}" fill="none" stroke="${col('c-f')}" stroke-width="3"/>`]);
    lista(d.anillos).forEach((a, j) => {
      caja([a.x, 0, 0], [W_ANILLO, 0.95, 0.9], j % 2 ? OBJ.anilloB : OBJ.anilloA, 'kit-anillo');
      puntos(a.cara).forEach(([px, py]) => { const c = p2([a.x + px * 0.14, py * 0.14, 0.47]); cosas.push([1e3, `<circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="3" fill="currentColor"/>`]); });
    });
    for (const m of lista(d.marcas).concat(lista(d.asientos))) { const c = p2(m); cosas.push([-1e3, `<ellipse cx="${n1(c[0])}" cy="${n1(c[1])}" rx="17" ry="8" fill="${lista(d.marcas).length ? col('c-i') : OBJ.maderaOsc}"/>`]); }
    if (d.caso === 'ronda') caja([0, 0.75, 0], [1.4, 0.08, 1.4], OBJ.mantel);
    for (const p of lista(d.personas)) {
      caja([p.en[0], p.en[1] + 0.5, p.en[2]], [0.34, 1, 0.24], ROPA[p.i], 'kit-persona');
      const c = p2([p.en[0], p.en[1] + 1.25, p.en[2]]); cosas.push([q3(p.en)[2] + 0.01, `<circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="8" fill="${PIEL[p.i]}" stroke="currentColor" stroke-opacity="0.5"/>`]);
    }
    cosas.sort((a, b) => a[0] - b[0]);
    const textos = lista(d.rotulos).map(r => { const c = p2(r.en); return `<text x="${n1(Math.min(W - 34, Math.max(34, c[0])))}" y="${n1(Math.min(H - 6, Math.max(14, c[1])))}" text-anchor="middle" fill="${col(r.color)}" font-size="12" font-weight="700">${esc(r.texto)}</text>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit"><g data-prueba="1">${fondo.join('')}${cosas.map(c => c[1]).join('')}</g>${textos.join('')}</svg>`;
  }
  // Puntos de una cara, como en un dado (de 1 a 6), en una cuadrícula de −1 a 1.
  function puntos(k) {
    const e = [[-1, 1], [1, -1], [1, 1], [-1, -1], [-1, 0], [1, 0]];
    return k % 2 ? [[0, 0]].concat(e.slice(0, k - 1)) : e.slice(0, k);
  }

  // Rótulos que se pisan al girar: cuánto sube cada uno (px) para quedar libre. Recibe cajas en pantalla { x, y, w, h, z }
  // (z: distancia a la cámara; fijo: no se mueve). El de adelante se queda en su sitio y sube el de atrás.
  function separar(cajas) {
    const puestas = [], sube = cajas.map(() => 0);
    const orden = cajas.map((c, i) => i).sort((a, b) => (cajas[b].fijo ? 1 : 0) - (cajas[a].fijo ? 1 : 0) || cajas[a].z - cajas[b].z);
    for (const i of orden) {
      const c = cajas[i];
      if (!c.fijo) for (let v = 0; v <= cajas.length; v++) {
        const choca = puestas.find(q => Math.abs(q.x - c.x) < (q.w + c.w) / 2 && Math.abs(q.y - (c.y - sube[i])) < (q.h + c.h) / 2 - 0.01);
        if (!choca) break;
        sube[i] = c.y - choca.y + (choca.h + c.h) / 2;
      }
      puestas.push({ x: c.x, y: c.y - sube[i], w: c.w, h: c.h });
    }
    return sube;
  }

  const forma = d => JSON.stringify([d.escena || '', d.caso, d.n, d.r, lista(d.rotulos).map(r => [r.id, r.color])]);
  // Mallas que arma cada caso (la prueba compara con el presupuesto de 60).
  const mallas = d => 1 + (d.caso === 'ropero' ? 6 : 0) + lista(d.anillos).length + lista(d.personas).length;

  // ---------- En vivo ----------
  // Junta varias geometrías en una sola malla, cada una con su color.
  function taller(T, k) {
    const partes = [];
    const M = (p, r, e) => new T.Matrix4().compose(new T.Vector3(...(p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), new T.Vector3(...(e || [1, 1, 1])));
    const t = {
      pon(geo, color, p, r, e, fuera) { geo.applyMatrix4(M(p, r, e)); if (fuera) geo.applyMatrix4(fuera); partes.push([geo, new T.Color(color)]); return t; },
      caja: (en, tam, c, r, fuera) => t.pon(new T.BoxGeometry(...tam), c, en, r, null, fuera),
      cil: (en, r1, r2, alto, c, seg, r, e) => t.pon(new T.CylinderGeometry(r1, r2, alto, seg || 12), c, en, r, e),
      bola: (en, r, c, e, seg) => t.pon(new T.SphereGeometry(r, seg || 12, Math.max(6, (seg || 12) * 0.7 | 0)), c, en, null, e),
      geo() {
        const pos = [], nor = [], colr = [];
        for (const [g0, c] of partes) {
          const g = g0.index ? g0.toNonIndexed() : g0, a = g.attributes.position.array, b = g.attributes.normal.array;
          for (let i = 0; i < a.length; i++) { pos.push(a[i] * k); nor.push(b[i]); }
          for (let i = 0; i < a.length / 3; i++) colr.push(c.r, c.g, c.b);
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(colr, 3));
        return g;
      },
    };
    return t;
  }
  // Una persona de 1,6 m que mira hacia +z, con los pies en y = 0 (sentada: el asiento a 0,45 m).
  function persona(t, i, o) {
    const s = o && o.sentada, y = s ? -0.23 : 0, polo = ROPA[i], pan = PANTALON[i % 3], piel = PIEL[i], pelo = PELO[i];
    for (const x of [-0.1, 0.1]) {
      if (s) { t.cil([x, 0.5, 0.2], 0.085, 0.08, 0.42, pan, 10, [Math.PI / 2, 0, 0]); t.cil([x, 0.27, 0.39], 0.075, 0.065, 0.44, pan, 10); t.caja([x, 0.045, 0.43], [0.13, 0.09, 0.25], ZAPATO[i % 2]); }
      else { t.cil([x, 0.4, 0], 0.088, 0.068, 0.66, pan, 10); t.caja([x, 0.045, 0.04], [0.13, 0.09, 0.26], ZAPATO[i % 2]); }
    }
    t.cil([0, 0.95 + y, 0], 0.2, 0.18, 0.5, polo, 16, null, [1, 1, 0.72]); t.bola([0, 1.19 + y, 0], 0.2, polo, [1, 0.42, 0.72], 14);
    for (const x of [-1, 1]) {
      t.cil([x * 0.235, 1.09 + y, 0.01], 0.062, 0.066, 0.24, polo, 10, [0, 0, x * 0.22]);
      if (s) t.cil([x * 0.25, 0.93 + y, 0.13], 0.045, 0.042, 0.32, piel, 8, [Math.PI / 2 - 0.35, 0, 0]);
      else { t.cil([x * 0.28, 0.86 + y, 0.02], 0.045, 0.038, 0.3, piel, 8, [0, 0, x * 0.12]); t.bola([x * 0.3, 0.69 + y, 0.02], 0.05, piel, null, 8); }
    }
    t.cil([0, 1.29 + y, 0], 0.06, 0.07, 0.1, piel, 8); t.bola([0, 1.45 + y, 0], 0.165, piel, [0.95, 1.08, 1], 16);
    for (const x of [-0.058, 0.058]) t.bola([x, 1.47 + y, 0.155], 0.018, '#26211f', null, 6);
    t.bola([0, 1.51 + y, -0.035], 0.178, pelo, [1, 0.95, 0.98], 14);
    if (i % 2) t.bola([0, 1.36 + y, -0.11], 0.15, pelo, [1.12, 1.45, 0.62], 12);            // pelo largo
    if (i === 2) { t.cil([0, 1.6 + y, -0.02], 0.15, 0.185, 0.12, ROPA[5], 14); t.caja([0, 1.55 + y, 0.2], [0.24, 0.025, 0.18], ROPA[5]); }   // gorra
    return t;
  }
  function planta(t, x, z) { t.cil([x, 0.17, z], 0.2, 0.14, 0.34, OBJ.maceta, 14); for (let i = 0; i < 6; i++) t.bola([x + 0.17 * Math.cos(i * 1.05), 0.58 + (i % 3) * 0.16, z + 0.17 * Math.sin(i * 1.05)], 0.15, OBJ.hoja, [0.65, 1.5, 0.65], 8); }
  function conjunto(t, en, o) {      // polo colgado, pantalón debajo y zapatillas al pie
    const [x, y, z] = en, P = o && o.p, Q = o && o.q, Z = o && o.z;
    t.caja([x, y + 0.79, z], [0.28, 0.32, 0.12], P);
    for (const s of [-1, 1]) { t.caja([x + s * 0.17, y + 0.87, z], [0.13, 0.14, 0.11], P, [0, 0, s * 0.5]); t.caja([x + s * 0.068, y + 0.38, z], [0.115, 0.4, 0.1], Q); t.caja([x + s * 0.08, y + 0.05, z + 0.03], [0.11, 0.08, 0.22], Z); }
    t.caja([x, y + 0.585, z], [0.26, 0.08, 0.11], Q);
  }

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena || '', d.vista || null]),
    distancia: d => d.distancia || 8,
    construir(T, grupo, d, e, h) {
      const k = K(d), V = p => new T.Vector3(...aEsc(d, p)), color = c => h.varCss(`--${c}`, VAR[c]);
      const O = h.oscuro() ? Object.assign({}, OBJ, NOCHE) : OBJ;
      const nuevo = () => taller(T, k), malla = (t, o) => new T.Mesh(t.geo(), h.material('#ffffff', Object.assign({ vertexColors: true }, o || {})));
      const fijo = nuevo(), base = new T.Group(), vivos = { personas: [], anillos: [], foco: null, ropa: null, rotulos: [], grupo: d.grupo };
      base.position.copy(V([0, 0, 0])); grupo.add(base);
      for (const c of escenario(d)) fijo.caja(c.en, c.tam, O[c.mat]);
      const tocables = [];
      if (d.caso === 'ropero') {
        const m = d.mueble;
        for (const o of d.ropas) conjunto(fijo, o.en, { p: ROPA[o.p], q: PANTALON[o.q], z: ZAPATO[o.z] });
        for (let z = 0; z < 2; z++) for (let q = 0; q < d.r; q++) { const en = d.ropas.find(o => o.q === q && o.z === z).en; fijo.cil([0, en[1] + 1.02, en[2]], 0.018, 0.018, m.der - m.izq, O.acero, 8, [0, 0, Math.PI / 2]); }
        for (const o of d.ropas) fijo.cil([o.en[0], o.en[1] + 0.98, o.en[2]], 0.008, 0.008, 0.09, O.aceroOsc, 5);
        // Las tablas del respaldo del ropero, vistas desde atrás.
        for (let x = m.izq + 0.3; x < m.der - 0.1; x += 0.45) fijo.caja([x, m.alto / 2 + 0.06, m.fondo - 0.065], [0.025, m.alto, 0.02], O.madera);
        // El maniquí, más grande y delante: se prueba el conjunto señalado.
        const [mx, , mz] = d.maniqui; fijo.cil([mx, 0.03, mz], 0.36, 0.38, 0.06, O.maderaOsc, 24);
        const cu = nuevo(); cu.bola([0, 1.62, 0], 0.16, O.maniqui, [0.92, 1.15, 0.95], 16); cu.cil([0, 1.4, 0], 0.055, 0.07, 0.16, O.maniqui, 10);
        for (const s of [-1, 1]) cu.cil([s * 0.32, 0.93, 0], 0.045, 0.036, 0.42, O.maniqui, 8, [0, 0, s * 0.1]);
        const po = nuevo(); po.cil([0, 1.07, 0], 0.22, 0.2, 0.52, '#ffffff', 18, null, [1, 1, 0.72]); po.bola([0, 1.32, 0], 0.22, '#ffffff', [1, 0.42, 0.72], 16);
        for (const s of [-1, 1]) po.cil([s * 0.27, 1.21, 0], 0.07, 0.078, 0.26, '#ffffff', 10, [0, 0, s * 0.25]);
        const pa = nuevo(); for (const s of [-1, 1]) pa.cil([s * 0.105, 0.48, 0], 0.1, 0.078, 0.72, '#ffffff', 12);
        const za = nuevo(); for (const s of [-1, 1]) za.caja([s * 0.11, 0.115, 0.05], [0.15, 0.11, 0.3], '#ffffff');
        const g = new T.Group(); g.position.set(mx * k, 0, mz * k); g.rotation.y = -0.25;
        const mp = malla(po), mq = malla(pa), mz2 = malla(za); g.add(malla(cu)); g.add(mp); g.add(mq); g.add(mz2); base.add(g);
        g.userData.dice = true; tocables.push(g); vivos.maniqui = g; vivos.ropa = [mp, mq, mz2];
        // El marco violeta que recorre el ropero: se ve a través de la ropa de adelante.
        const f = nuevo(), a = [0.29, 0.54, 0.26], b = 0.03, vd = color('c-f');
        for (const s of [-1, 1]) for (const u of [-1, 1]) {
          f.caja([0, 0.55 + s * a[1], u * a[2]], [a[0] * 2 + b, b, b], vd); f.caja([s * a[0], 0.55, u * a[2]], [b, a[1] * 2 + b, b], vd); f.caja([s * a[0], 0.55 + u * a[1], 0], [b, b, a[2] * 2 + b], vd);
        }
        vivos.foco = malla(f, { depthTest: false, transparent: true }); vivos.foco.renderOrder = 9; base.add(vivos.foco);
      }
      if (d.caso === 'candado') {
        const w = d.r * 0.62 / 2 + 0.17, arr = 0.58;
        // Arco del candado, que pasa por la argolla de la puerta.
        for (const s of [-1, 1]) fijo.cil([s * w, arr + 0.2, 0], 0.075, 0.075, 0.44, O.acero, 14);
        fijo.pon(new T.TorusGeometry(w, 0.075, 10, 28, Math.PI), O.acero, [0, arr + 0.4, 0], null, [1, 0.62 / Math.max(0.62, w), 1]);
        const yA = arr + 0.4 + Math.min(w, 0.62) + 0.08;
        fijo.pon(new T.TorusGeometry(0.24, 0.05, 8, 20), O.aceroOsc, [0, yA - 0.02, -0.1], [0, Math.PI / 2, 0]);
        fijo.cil([0, yA, -0.62], 0.05, 0.05, 0.62, O.aceroOsc, 10, [Math.PI / 2, 0, 0]);
        fijo.cil([0, 0, 0], 0.1, 0.1, w * 2, O.aceroOsc, 12, [0, 0, Math.PI / 2]);
        for (let i = -2; i <= 2; i++) fijo.caja([i * 0.92, 0.42, -0.965], [0.03, 3.3, 0.02], O.puertaOsc);
        for (const s of [-1, 1]) for (const y of [0.98, 1.66]) fijo.bola([s * 0.18, y, -0.91], 0.035, O.aceroOsc, null, 8);
        // El otro lado de la puerta: tablas, dos travesaños, una diagonal y la manija, para que al girar siga siendo una puerta.
        for (let i = -2; i <= 2; i++) fijo.caja([i * 0.92, 0.42, -1.075], [0.03, 3.7, 0.02], O.puertaOsc);
        for (const y of [-0.95, 1.8]) fijo.caja([0, y, -1.1], [4.4, 0.24, 0.07], O.puertaOsc);
        fijo.caja([0, 0.42, -1.1], [4.5, 0.22, 0.06], O.puertaOsc, [0, 0, 0.5]);
        fijo.cil([1.9, 0.42, -1.16], 0.13, 0.13, 0.08, O.laton, 18, [Math.PI / 2, 0, 0]); fijo.bola([1.9, 0.42, -1.26], 0.1, O.laton, null, 12);
        // La ventana de lectura, en violeta: la clave es lo que queda dentro.
        const ap = R_ANILLO * Math.cos(Math.PI / d.n), an = d.r * 0.62 + 0.06, vd = color('c-f'), z = ap + 0.1;
        for (const s of [-1, 1]) { fijo.caja([0, s * 0.33, z], [an, 0.045, 0.045], vd); fijo.caja([s * an / 2, 0, z], [0.045, 0.7, 0.045], vd); }
        const u = Math.min(0.13, ap * Math.tan(Math.PI / d.n) * 0.45);
        d.anillos.forEach((a, j) => {
          const t = nuevo(), giro = new T.Matrix4();
          const g = new T.CylinderGeometry(R_ANILLO, R_ANILLO, W_ANILLO, d.n).toNonIndexed(); g.rotateY(Math.PI / d.n); g.rotateZ(Math.PI / 2); g.computeVertexNormals();
          t.pon(g, j % 2 ? O.anilloB : O.anilloA);
          for (let c = 0; c < d.n; c++) {
            giro.makeRotationX(c * 2 * Math.PI / d.n);
            for (const [px, py] of puntos(c + 1)) t.pon(new T.CylinderGeometry(0.042, 0.042, 0.02, 12), '#23262b', [px * 0.14, py * u, ap + 0.004], [Math.PI / 2, 0, 0], null, giro);
          }
          const m = malla(t); m.position.x = a.x * k; m.userData.dice = true; base.add(m); vivos.anillos.push(m); tocables.push(m);
        });
      }
      if (d.caso === 'cola') {
        for (const p of d.marcas) { fijo.cil([p[0], 0.012, p[2]], 0.33, 0.33, 0.024, color('c-i'), 28); fijo.cil([p[0], 0.02, p[2]], 0.26, 0.26, 0.024, O.blanco, 28); }
        // Quien atiende, el vidrio de la ventanilla y las franjas del toldo.
        const q = nuevo(); persona(q, 5); const m = malla(q); m.position.set(0.75 * k, 0.12 * k, -2.2 * k); base.add(m);
        fijo.caja([0.75, 0.06, -2.2], [1.6, 0.12, 0.6], O.maderaOsc);
        for (let i = 0; i < 5; i++) fijo.caja([-0.1 + i * 0.425, 2.05, -1.27], [0.21, 0.23, 0.02], O.acero);
        // Postes con cinta a un lado de la cola.
        for (let i = 0; i < 3; i++) { const z = -0.85 + i * 1.05; fijo.cil([1.45, 0.42, z], 0.025, 0.025, 0.84, O.aceroOsc, 8); fijo.cil([1.45, 0.02, z], 0.13, 0.13, 0.04, O.aceroOsc, 14); fijo.bola([1.45, 0.86, z], 0.045, O.laton, null, 8); }
        fijo.caja([1.45, 0.74, 0.2], [0.015, 0.07, 2.1], O.laton);
        planta(fijo, -0.75, -1.75);
      }
      if (d.caso === 'ronda') {
        fijo.cil([0, -0.008, 0], 2, 2, 0.02, O.tela, 40); fijo.cil([0, 0.74, 0], 0.8, 0.8, 0.06, O.mantel, 40); fijo.cil([0, 0.69, 0], 0.76, 0.72, 0.05, O.maderaOsc, 32);
        fijo.cil([0, 0.36, 0], 0.07, 0.1, 0.66, O.maderaOsc, 12); fijo.cil([0, 0.03, 0], 0.36, 0.4, 0.05, O.maderaOsc, 24);
        fijo.cil([0, 0.85, 0], 0.2, 0.17, 0.16, O.olla, 24); fijo.cil([0, 0.935, 0], 0.175, 0.175, 0.01, O.guiso, 24); for (const s of [-1, 1]) fijo.caja([s * 0.22, 0.88, 0], [0.09, 0.03, 0.08], O.olla);
        for (const a of d.asientos) {
          fijo.cil([a[0], 0.41, a[2]], 0.2, 0.2, 0.06, O.madera, 20); fijo.cil([a[0], 0.2, a[2]], 0.045, 0.06, 0.38, O.maderaOsc, 10); fijo.cil([a[0], 0.02, a[2]], 0.16, 0.18, 0.04, O.maderaOsc, 16);
          const q = 0.6 / Math.hypot(a[0], a[2]); fijo.cil([a[0] * q, 0.778, a[2] * q], 0.12, 0.09, 0.02, O.blanco, 20); fijo.cil([a[0] * q, 0.79, a[2] * q], 0.07, 0.07, 0.012, O.guiso, 14);
        }
        // Referencias que no giran: una planta y una lámpara de pie. Contra ellas se nota que todos se corrieron.
        planta(fijo, -1.85, -1.85);
        fijo.cil([1.85, 0.03, -1.85], 0.2, 0.22, 0.05, O.aceroOsc, 18); fijo.cil([1.85, 0.95, -1.85], 0.022, 0.022, 1.85, O.aceroOsc, 8); fijo.cil([1.85, 1.9, -1.85], 0.14, 0.27, 0.32, O.toldo, 20);
      }
      if (d.caso === 'equipo') {
        for (const p of d.marcas) { fijo.cil([p[0], 0.012, p[2]], 0.36, 0.36, 0.024, color('c-i'), 28); fijo.cil([p[0], 0.02, p[2]], 0.28, 0.28, 0.024, O.losa, 28); }
        for (let i = 1; i < 10; i++) fijo.caja([-1.25 + i * 0.25, 0.95, -1.74], [0.012, 1.85, 0.012], O.caja);
        for (let i = 1; i < 8; i++) fijo.caja([0, i * 0.235, -1.74], [2.5, 0.012, 0.012], O.caja);
        fijo.bola([1.6, 0.14, 1.75], 0.14, O.blanco, null, 18); for (const [x, y, z] of [[0, 0.02, 0.135], [0.09, 0.09, 0.06], [-0.1, 0.06, 0.08], [0, 0.138, 0.02], [0.05, -0.08, 0.1]]) fijo.bola([1.6 + x, 0.14 + y, 1.75 + z], 0.034, '#26262b', null, 6);
      }
      const escena = malla(fijo); base.add(escena);
      if (lista(d.personas).length) {
        // Antes de cada cuadro (también mientras se gira con el dedo), las letras que se pisan se separan en la pantalla.
        escena.frustumCulled = false;
        escena.onBeforeRender = (renderer, _, camara) => {
          const datos = vivos.datos; if (!datos) return;
          const t = renderer.getSize(new T.Vector2()), px = p => { const v = p.clone().applyMatrix4(grupo.matrixWorld).project(camara); return { x: (v.x + 1) / 2 * t.x, y: (1 - v.y) / 2 * t.y, z: v.z }; };
          const pos = datos.rotulos.map(q => V(q.en)), cajas = datos.rotulos.map((q, i) => Object.assign(px(pos[i]), { w: q.color ? 14 + 8 * q.texto.length : 23, h: 23, fijo: !!q.color }));
          separar(cajas).forEach((sube, i) => {
            if (cajas[i].fijo) return;
            const porUnidad = cajas[i].y - px(pos[i].clone().add(new T.Vector3(0, 0.1, 0))).y;
            if (porUnidad > 0.5) pos[i].y += sube * 0.1 / porUnidad;
            h.moverEtiqueta(vivos.rotulos[i], pos[i]);
          });
        };
      }
      for (const p of lista(d.personas)) {
        const t = nuevo(); persona(t, p.i, { sentada: d.sentados }); const m = malla(t); m.userData.dice = true; m.userData.i = p.i; base.add(m); vivos.personas.push(m); tocables.push(m);
      }
      vivos.rotulos = lista(d.rotulos).map(r => h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}));
      grupo.userData.vivos = vivos;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = K(d), V = p => new T.Vector3(...aEsc(d, p));
      q.datos = d;
      lista(d.personas).forEach((p, i) => {
        const m = q.personas[i]; if (!m) return;
        m.position.set(p.en[0] * k, p.en[1] * k, p.en[2] * k); m.rotation.y = p.mira; m.userData.texto = d.alt;
      });
      lista(d.anillos).forEach((a, j) => { const m = q.anillos[j]; if (m) { m.rotation.x = -a.vuelta * 2 * Math.PI / d.n; m.userData.texto = `Este anillo muestra la cara ${a.cara}. ${d.alt}`; } });
      if (q.foco) q.foco.position.set(d.foco[0] * k, d.foco[1] * k, d.foco[2] * k);
      if (q.ropa) { [ROPA[d.puesto.p], PANTALON[d.puesto.q], ZAPATO[d.puesto.z]].forEach((c, i) => q.ropa[i].material.color.set(c)); q.maniqui.userData.texto = d.alt; }
      lista(d.rotulos).forEach((r, i) => { if (q.rotulos[i]) h.moverEtiqueta(q.rotulos[i], V(r.en), r.texto); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'ari-conteo-3d', dibujar, alt, montar, girar, forma, mallas, escenario, puntos, separar, OBJ, NOCHE, VAR, ROPA, PANTALON };
});
