/*
 * Pieza «alg-planes-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco negocios y su techo de Z. En el piso está la
 * región de los planes posibles; a la orilla se cuentan los productos del plan (x adelante, y a la izquierda); encima, el
 * techo Z = px + qy. Un plano horizontal sube solo y corta el techo en la recta de nivel, que también se ve en el piso.
 * Al fondo, el lugar: horno, taller, cerros, gallinero o puesto de feria.
 *
 * No calcula nada (regla 1): vértices, alturas, recta de nivel y óptimo vienen de nucleo/planes3d.js con el motor de
 * plantillas/programacion-lineal.
 *
 * datos = { caso, x: { n, nombre }, y: { n, nombre }, vs: [{ p: [x, y], z }], optimos: [[x, y]], mejor, max, llego,
 *           k, nivel: [[x, y]…], plan: { x, y, z, factible }, esc (altura por sol), vista, alt,
 *           limites: [{ texto, corto, en: [x, y], fuera: [dx, dy] }] }   cada restricción, escrita junto a su borde de la
 *           región; en un lienzo angosto (celular) va la forma corta, sin el nombre del límite, para que no se pisen
 * Los rótulos de x e y dicen qué cuenta cada letra («x = 3 bandejas de pan francés»).
 * Colores (regla 4, los de la unidad): x en c-o, y en c-i, Z (techo, poste del plan, recta de nivel) en c-f; la región en
 * c-d. El escenario usa tonos apagados. Los objetos son de prueba (data-prueba en el respaldo), armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const ANGOSTO = 440;   // ancho del lienzo, en píxeles, bajo el cual las restricciones se rotulan en corto
  const U = 0.42, CEN = [4.3, 5, 1.7], N = 10;   // tamaño de una unidad en la escena, centro del cuadro y tope de cada eje
  const soles = z => `S/ ${Kit.formatear(z, 0)}`;
  const vistaDe = d => d.vista || { giro: -32, inclinacion: 24 };
  // (x, y, altura), en unidades del plano → escena.
  const S = (x, y, h) => [(x - CEN[0]) * U, ((h || 0) - CEN[2]) * U, -(y - CEN[1]) * U];
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una región de planes posibles con su techo de Z en 3D: se gira con el dedo.';

  // ---------- Productos: partes [forma, medidas, dónde (x, altura, z), color], en unidades del plano ----------
  // Cada parte se repite n veces con una malla instanciada: diez bandejas cuestan lo mismo que una.
  const patas = (a, h, c) => [[-a, -a], [a, -a], [-a, a], [a, a]].map(([x, z]) => ['caja', [0.09, h, 0.09], [x, h / 2, z], c]);
  const saco = (tela, grano) => [['bola', [0.38, 0.46, 0.36], [0, 0.4, 0], tela], ['cil', [0.3, 0.27, 0.16], [0, 0.78, 0], tela], ['bola', [0.27, 0.15, 0.27], [0, 0.86, 0], grano]];
  const PRODUCTOS = {
    pan: {
      x: [['caja', [0.86, 0.08, 1.1], [0, 0.05, 0], '#5b5f66'], ['bola', [0.34, 0.17, 0.15], [0, 0.2, -0.33], '#d9a35c'], ['bola', [0.34, 0.17, 0.15], [0, 0.2, 0], '#d9a35c'], ['bola', [0.34, 0.17, 0.15], [0, 0.2, 0.33], '#d9a35c']],
      y: [['caja', [1.1, 0.08, 0.86], [0, 0.05, 0], '#5b5f66'], ['bola', [0.24, 0.26, 0.24], [-0.27, 0.2, 0], '#8a5630'], ['bola', [0.24, 0.26, 0.24], [0.27, 0.2, 0], '#8a5630'], ['bola', [0.12, 0.06, 0.12], [-0.27, 0.45, 0], '#f3e3c4'], ['bola', [0.12, 0.06, 0.12], [0.27, 0.45, 0], '#f3e3c4']],
    },
    carpinteria: {
      x: [['caja', [0.84, 0.09, 0.9], [0, 0.66, 0], '#c49a68'], ...patas(0.32, 0.64, '#94704a')],
      y: [['caja', [0.56, 0.08, 0.56], [0, 0.42, 0], '#d3b080'], ['caja', [0.08, 0.6, 0.56], [-0.26, 0.74, 0], '#a9835a'], ...patas(0.22, 0.4, '#94704a')],
    },
    chacra: {
      x: [['bola', [0.42, 0.18, 0.46], [0, 0.04, 0], '#6f4f38'], ['bola', [0.27, 0.27, 0.27], [0, 0.4, 0], '#7f9f63'], ['bola', [0.13, 0.11, 0.13], [0.25, 0.2, 0.25], '#dcc089'], ['bola', [0.13, 0.11, 0.13], [-0.2, 0.2, 0.32], '#dcc089']],
      y: [['cil', [0.04, 0.05, 0.75], [0, 0.38, 0], '#8c9a62'], ['bola', [0.24, 0.1, 0.24], [0, 0.35, 0], '#7f9f63'], ['bola', [0.17, 0.4, 0.17], [0, 0.98, 0], '#c4685e']],
    },
    gallinas: { x: saco('#e2d3b0', '#e9bd3f'), y: saco('#c3ab84', '#d9d3a6') },
    feria: {
      x: [['cil', [0.1, 0.16, 0.5], [0, 0.25, 0], '#8a6a4c'], ['bola', [0.33, 0.42, 0.33], [0, 0.62, 0], '#b8474a'], ['cil', [0.355, 0.355, 0.13], [0, 0.6, 0], '#f1e6cf'],
        ['caja', [0.07, 0.4, 0.24], [-0.33, 0.38, 0], '#4d6c93'], ['caja', [0.07, 0.4, 0.24], [0.33, 0.38, 0], '#4d6c93'], ['bola', [0.11, 0.11, 0.11], [0, 1.1, 0], '#f1e6cf']],
      y: [['caja', [0.95, 0.16, 0.5], [0, 0.1, 0], '#4d6c93'], ['caja', [0.95, 0.16, 0.5], [0, 0.27, 0], '#e6d8bb'], ['caja', [0.95, 0.16, 0.5], [0, 0.44, 0], '#b8474a']],
    },
  };
  // ---------- Escenario: [forma, medidas, dónde (x, y del plano, altura del centro), color, giro] ----------
  const PISO = { pan: '#d9c9b4', carpinteria: '#cbb497', chacra: '#a98a6c', gallinas: '#c9b48c', feria: '#c8c0b8' };
  const gallina = (x, y) => [['bola', [0.42, 0.36, 0.3], [x, y, 0.5], '#f6efe2'], ['bola', [0.19, 0.2, 0.18], [x - 0.36, y, 0.95], '#f6efe2'], ['cono', [0.07, 0.2, 0], [x - 0.6, y, 0.93], '#e0a030', 90],
    ['bola', [0.12, 0.09, 0.05], [x - 0.34, y, 1.18], '#c8423a'], ['cono', [0.2, 0.5, 0], [x + 0.42, y, 0.72], '#e3d6bf', -50]];
  const FONDO = {
    // Horno de barro con su boca encendida y chimenea, y un mostrador con costales de harina.
    pan: [['caja', [4.4, 2.4, 1.2], [2.6, 12.4, 0.6], '#b9a48e'], ['bola', [2, 1.15, 1.6], [2.6, 12.45, 1.2], '#b5673f'], ['cil', [0.78, 0.78, 0.3], [2.6, 11.35, 1.85], '#7d4630', 'frente'], ['cil', [0.6, 0.6, 0.34], [2.6, 11.32, 1.82], '#3a221a', 'frente'], ['cil', [0.4, 0.4, 0.38], [2.6, 11.29, 1.68], '#f0913a', 'frente'],
      ['cil', [0.3, 0.34, 1.8], [3.3, 12.9, 3.4], '#8d5a40'], ['caja', [3.6, 1.3, 1.3], [7.7, 12.6, 0.65], '#a8845c'], ['caja', [3.8, 1.5, 0.12], [7.7, 12.6, 1.36], '#d8c3a0'],
      ['cil', [0.5, 0.58, 1.1], [6.8, 12.6, 1.95], '#f1e9da'], ['cil', [0.5, 0.58, 1.1], [8, 12.6, 1.95], '#f1e9da'], ['bola', [0.4, 0.3, 0.4], [8.95, 12.5, 1.65], '#d9a35c']],
    // Banco de trabajo con tablas, un tronco en caballetes y un panel con herramientas.
    carpinteria: [['caja', [5, 0.14, 3.4], [2.9, 13.4, 1.9], '#b39a7c'], ['caja', [4.6, 1.4, 0.2], [2.9, 12.4, 1.4], '#a2774c'], ['caja', [0.25, 1.2, 1.3], [0.9, 12.4, 0.65], '#7d5a3a'], ['caja', [0.25, 1.2, 1.3], [4.9, 12.4, 0.65], '#7d5a3a'],
      ['caja', [1.5, 0.08, 0.42], [1.9, 13.28, 2.8], '#aab2ba'], ['caja', [0.42, 0.12, 0.5], [2.8, 13.28, 2.8], '#7a4a2c'], ['caja', [0.12, 0.1, 1.05], [4.1, 13.28, 2.65], '#7a4a2c'], ['caja', [0.55, 0.14, 0.24], [4.1, 13.24, 3.15], '#6d747c'],
      ['caja', [3.8, 0.9, 0.16], [7.9, 12.5, 0.1], '#d9b887'], ['caja', [3.8, 0.9, 0.16], [7.8, 12.55, 0.28], '#cba673'], ['caja', [3.8, 0.9, 0.16], [8, 12.5, 0.46], '#dcbf90'], ['cil', [0.45, 0.45, 3.4], [7.9, 12.5, 1.02], '#7b5b42', 90], ['caja', [1.1, 0.3, 0.2], [2.4, 12.2, 1.6], '#cba673']],
    // Cerros con nieve, una casa de adobe con techo de teja y una acequia.
    chacra: [['cono', [3.2, 5, 0], [2.2, 15.4, 2.5], '#8f8a86'], ['cono', [1, 1.56, 0], [2.2, 15.4, 4.24], '#f4f3f0'], ['cono', [3.6, 4, 0], [7.2, 15.8, 2], '#9d958c'], ['cono', [0.92, 1.02, 0], [7.2, 15.8, 3.5], '#f4f3f0'],
      ['caja', [2.4, 1.6, 1.5], [8.2, 12.4, 0.75], '#c9a27c'], ['techo', [2.8, 2.1, 0.9], [8.2, 12.4, 1.5], '#a8553c'], ['caja', [0.5, 0.06, 0.95], [8.2, 11.58, 0.48], '#5f4634'], ['caja', [12.6, 0.6, 0.06], [4.7, 11, 0.03], '#7fa9c4'],
      ['cil', [0.12, 0.16, 1.5], [4.7, 12.6, 0.75], '#7a5a42'], ['bola', [0.85, 1, 0.85], [4.7, 12.6, 2.2], '#7c9563']],
    // Gallinero de madera con su rampa, cerco y tres gallinas.
    gallinas: [['caja', [3, 1.7, 1.7], [7.6, 12.6, 1.45], '#b98d62'], ['techo', [3.6, 2.4, 1], [7.6, 12.6, 2.3], '#8e4f3c'], ['caja', [0.8, 0.06, 1], [7, 11.72, 1.2], '#46352a'],
      ['caja', [2.6, 0.2, 0.6], [7.6, 12.6, 0.3], '#7d5a3a'], ['caja', [11.8, 0.08, 0.14], [4.7, 13.7, 0.6], '#d8c7a8'], ['caja', [11.8, 0.08, 0.14], [4.7, 13.7, 1.2], '#d8c7a8'],
      ...[0, 2.3, 4.6].map(x => ['caja', [0.16, 0.16, 1.6], [x, 13.7, 0.8], '#c4b08e']), ...gallina(1.2, 12.1), ...gallina(3.4, 12.6), ...gallina(5, 11.7)],
    // Puesto con toldo a rayas, mostrador y tejidos colgados.
    feria: [['caja', [6.4, 1.2, 1.2], [4.8, 12.6, 0.6], '#9a7350'], ['caja', [6.7, 1.4, 0.12], [4.8, 12.6, 1.26], '#cdb08a'], ...[1.6, 8].map(x => ['cil', [0.09, 0.09, 4], [x, 11.9, 2], '#7d5a3a']), ...[1.6, 8].map(x => ['cil', [0.09, 0.09, 4.4], [x, 13.5, 2.2], '#7d5a3a']),
      ...[0, 1, 2, 3, 4, 5, 6].map(i => ['caja', [1, 2.3, 0.1], [1.8 + i, 12.5, 4.15], i % 2 ? '#f3ead9' : '#b8474a', 'toldo']),
      ...['#4d6c93', '#d9a94a', '#b8474a', '#7c9563'].map((c, i) => ['caja', [0.8, 0.08, 1.5], [2.7 + i * 1.4, 13.4, 2.9], c])],
  };
  // Lo alto del fondo (cerros; panel del taller con sus herramientas) se aparta cuando se mira desde atrás: taparía la mesa.
  const ALTO = { chacra: [0, 1, 2, 3], carpinteria: [0, 4, 5, 6, 7] };
  // Reparte rótulos sin que se pisen. ls = [{ w, h, sitios: [[x, y]…], antes }], en píxeles y por orden de prioridad;
  // devuelve qué sitio toma cada uno: el preferido si está libre con holgura, el de antes si sigue libre, el primero libre y, si no hay, el que menos pisa.
  function repartir(ls, W, H) {
    const puestos = [];
    return ls.map(l => {
      const caja = ([x, y]) => [Math.max(l.w / 2 + 2, Math.min(W - l.w / 2 - 2, x)), Math.max(l.h / 2 + 2, Math.min(H - l.h / 2 - 2, y)), l.w, l.h];
      const pisa = (b, m = 3) => puestos.reduce((t, p) => t + Math.max(0, (b[2] + p[2]) / 2 + m - Math.abs(b[0] - p[0])) * Math.max(0, (b[3] + p[3]) / 2 + m - Math.abs(b[1] - p[1])), 0);
      const costo = l.sitios.map(q => pisa(caja(q)));
      // Vuelve al preferido solo cuando está libre con holgura: así no parpadea entre dos sitios mientras k sube.
      let k = pisa(caja(l.sitios[0]), 14) === 0 ? 0 : l.antes && costo[l.antes] === 0 ? l.antes : costo.indexOf(0);
      if (k < 0) k = costo.indexOf(Math.min(...costo));
      puestos.push(caja(l.sitios[k]));
      return k;
    });
  }
  const mallas = d => FONDO[d.caso].length + PRODUCTOS[d.caso].x.length + PRODUCTOS[d.caso].y.length + 1 /* piso */ + 1 /* región */ + 1 /* techo */
    + d.vs.length + 2 /* ejes */ + d.optimos.length + 1 /* plano k */ + 2 /* rectas de nivel */ + 2 /* poste y punta del plan */;

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 46;
    const p2 = (x, y, h) => { const q = girar(S(x, y, h), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const e = d.esc, pl = d.plan;
    return { W, H,
      piso: [[-2, -2], [11, -2], [11, 11], [-2, 11]].map(q => p2(q[0], q[1], 0)),
      region: d.vs.map(w => p2(w.p[0], w.p[1], 0)), techo: d.vs.map(w => p2(w.p[0], w.p[1], w.z * e)),
      postes: d.vs.map(w => [p2(w.p[0], w.p[1], 0), p2(w.p[0], w.p[1], w.z * e)]),
      nivel: d.nivel.map(q => p2(q[0], q[1], d.k * e)), nivelPiso: d.nivel.map(q => p2(q[0], q[1], 0)),
      xs: Array.from({ length: d.x.n }, (_, i) => p2(i + 0.5, -1.1, 0.2)), ys: Array.from({ length: d.y.n }, (_, i) => p2(-1.1, i + 0.5, 0.2)),
      plan: [p2(pl.x, pl.y, 0), p2(pl.x, pl.y, pl.factible ? pl.z * e : 1)],
      limites: (d.limites || []).map(l => ({ texto: l.texto, en: p2(l.en[0] + l.fuera[0] * 0.8, l.en[1] + l.fuera[1] * 0.8, 0) })) };
  }
  function dibujar(d) {
    const p = plano(d), pts = l => l.map(q => `${n1(q[0])},${n1(q[1])}`).join(' '), c = k => `var(--${k}, ${VAR[k]})`;
    const lin = (l, color, w, extra) => (l.length > 1 ? `<line x1="${n1(l[0][0])}" y1="${n1(l[0][1])}" x2="${n1(l[1][0])}" y2="${n1(l[1][1])}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra || ''}/>` : '');
    const puntos = (l, color, cl) => l.map(q => `<circle class="${cl}" data-prueba="1" cx="${n1(q[0])}" cy="${n1(q[1])}" r="4.5" fill="${color}"/>`).join('');
    const tinta = d.plan.factible ? c('c-f') : 'currentColor';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.W} ${p.H}" width="${p.W}" height="${p.H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">`
      + `<polygon points="${pts(p.piso)}" fill="${PISO[d.caso]}" fill-opacity="0.6"/><polygon class="kit-region" points="${pts(p.region)}" fill="${c('c-d')}" fill-opacity="0.4" stroke="${c('c-d')}" stroke-width="2"/>`
      + puntos(p.xs, c('c-o'), 'kit-x') + puntos(p.ys, c('c-i'), 'kit-y') + p.postes.map(q => lin(q, c('c-f'), 1.2)).join('')
      + `<polygon class="kit-techo" points="${pts(p.techo)}" fill="${c('c-f')}" fill-opacity="0.22" stroke="${c('c-f')}" stroke-width="1.6"/>`
      + p.limites.map(l => `<text class="kit-limite" x="${n1(Math.max(4, Math.min(p.W - 4, l.en[0])))}" y="${n1(l.en[1])}" fill="${c('c-d')}" font-size="10" font-weight="700" text-anchor="middle">${esc(l.texto)}</text>`).join('')
      + lin(p.nivelPiso, c('c-f'), 2, 'stroke-dasharray="5 4"') + lin(p.nivel, c('c-f'), 3.5) + lin(p.plan, tinta, 4)
      + `<circle class="kit-plan" cx="${n1(p.plan[1][0])}" cy="${n1(p.plan[1][1])}" r="5" fill="${tinta}"/><text x="${n1(p.plan[1][0] + 8)}" y="${n1(p.plan[1][1] - 6)}" fill="${tinta}" font-size="13" font-weight="700">${d.plan.factible ? soles(d.plan.z) : 'no se puede'}</text></svg>`;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.caso, d.vista || null]),
    distancia: 11.4,
    tocar: o => (o && o.userData && o.userData.dice) || '',
    forma: d => d.caso,
    construir(T, grupo, d, e, h) {
      const c = k => h.varCss(`--${k}`, VAR[k]), tinta = h.varCss('--ink', '#2d2340'), V = (x, y, a) => new T.Vector3(...S(x, y, a)), tocables = [];
      const cara = Math.max(8, Math.round(h.SEG / 2));
      const pon = (geo, color, op) => { const m = new T.Mesh(geo, h.material(color, op)); grupo.add(m); return m; };
      // Una forma con sus medidas en unidades del plano: caja [ancho, alto, fondo] en productos; en el fondo, [x, y, altura].
      const forma = (f, m, esFondo) => {
        if (f === 'caja') return esFondo ? new T.BoxGeometry(m[0] * U, m[2] * U, m[1] * U) : new T.BoxGeometry(m[0] * U, m[1] * U, m[2] * U);
        if (f === 'cil') return new T.CylinderGeometry(m[0] * U, m[1] * U, m[2] * U, cara + 4);
        if (f === 'cono') return new T.CylinderGeometry(0, m[0] * U, m[1] * U, esFondo ? cara + 2 : cara);
        if (f === 'techo') {   // dos aguas: un triángulo extruido a lo largo de x
          const s = new T.Shape(); s.moveTo(-m[1] / 2 * U, 0); s.lineTo(m[1] / 2 * U, 0); s.lineTo(0, m[2] * U);
          const g = new T.ExtrudeGeometry(s, { depth: m[0] * U, bevelEnabled: false }); g.translate(0, 0, -m[0] / 2 * U); g.rotateY(Math.PI / 2); return g;
        }
        const g = new T.SphereGeometry(1, esFondo ? h.SEG : cara, esFondo ? cara : 7); g.scale(m[0] * U, (esFondo ? m[2] : m[1]) * U, (esFondo ? m[1] : m[2]) * U); return g;
      };
      // Piso y escenario.
      const piso = pon(new T.BoxGeometry(13.4 * U, 0.16 * U, (FONDO[d.caso] === FONDO.chacra ? 18.6 : 16.6) * U), PISO[d.caso]);
      piso.position.copy(V(4.7, FONDO[d.caso] === FONDO.chacra ? 7.2 : 6.2, -0.1));
      const altos = [];
      for (const [i, [f, m, [x, y, a], color, g]] of FONDO[d.caso].entries()) {
        const o = pon(forma(f, m, true), color); o.position.copy(V(x, y, a));
        if (g === 'frente') o.rotation.x = Math.PI / 2; else if (g === 'toldo') o.rotation.x = 0.28; else if (g) o.rotation.z = rad(g);
        if ((ALTO[d.caso] || []).includes(i)) { altos.push(o); o.raycast = () => {}; }
      }
      // Cuadrícula de la mesa de planes, de 0 a 10, y los dos ejes con su color.
      const g0 = []; for (let i = 0; i <= N; i += 2) g0.push(V(i, 0, 0.01), V(i, N, 0.01), V(0, i, 0.01), V(N, i, 0.01));
      grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(g0), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.22 })));
      grupo.add(h.barra(V(0, 0, 0.05), V(N + 0.5, 0, 0.05), 0.022, c('c-o')), h.barra(V(0, 0, 0.05), V(0, N + 0.5, 0.05), 0.022, c('c-i')));
      // Región y techo: abanicos de triángulos desde el primer vértice (los polígonos son convexos).
      const poligono = (pts, color, op, borde) => {
        const pos = []; for (let i = 1; i < pts.length - 1; i++) pos.push(...pts[0], ...pts[i], ...pts[i + 1]);
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
        const m = pon(g, color, { transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false });
        grupo.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts.map(q => new T.Vector3(...q))), new T.LineBasicMaterial({ color: new T.Color(borde || color) })));
        return m;
      };
      const region = poligono(d.vs.map(w => S(w.p[0], w.p[1], 0.04)), c('c-d'), 0.5);
      region.userData.dice = 'La región factible: los planes que cumplen todos los límites.'; tocables.push(region);
      const techo = poligono(d.vs.map(w => S(w.p[0], w.p[1], w.z * d.esc)), c('c-f'), 0.34);
      techo.userData.dice = `El techo: su altura es ${d.max ? 'la ganancia' : 'el costo'} de cada plan.`; techo.renderOrder = 2; tocables.push(techo);
      for (const w of d.vs) {
        const m = h.barra(V(w.p[0], w.p[1], 0), V(w.p[0], w.p[1], Math.max(0.02, w.z * d.esc)), 0.013, c('c-f'));
        m.userData.dice = `En la esquina (${w.p[0]}; ${w.p[1]}), Z = ${soles(w.z)}.`; grupo.add(m); tocables.push(m);
        // Se toca con el dedo (rayo sin límite), pero no atenúa los rótulos (rayo que llega solo hasta el rótulo).
        m.raycast = (r, xs) => { if (r.far === Infinity) T.Mesh.prototype.raycast.call(m, r, xs); };
      }
      // El plano k: se ve de canto y corta el techo.
      const kk = pon(new T.PlaneGeometry(11 * U, 11 * U), tinta, { transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false });
      kk.rotation.x = -Math.PI / 2; kk.renderOrder = 3;
      const marco = new T.LineLoop(new T.BufferGeometry().setFromPoints([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new T.Vector3(x * 5.5 * U, y * 5.5 * U, 0))), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.5 }));
      kk.add(marco);
      const tubo = r => pon(new T.CylinderGeometry(r, r, 1, 8), c('c-f'));
      const corte = tubo(0.042), sombra = tubo(0.026);
      corte.raycast = sombra.raycast = () => {};   // una línea delgada no atenúa los rótulos
      // Las esquinas ganadoras, que aparecen cuando el plano las toca.
      const cimas = d.optimos.map(p => { const m = pon(new T.SphereGeometry(0.12, h.SEG, cara), c('c-f')); m.position.copy(V(p[0], p[1], d.mejor * d.esc)); m.raycast = () => {}; return m; });
      // El plan: un poste del piso al techo con su bola.
      const poste = tubo(0.04), bola = pon(new T.SphereGeometry(0.1, h.SEG, cara), c('c-f'));
      const gris = h.material('#77707e'), violeta = poste.material; bola.material.dispose(); bola.material = violeta;
      // Productos: una malla instanciada por parte.
      const fila = (partes, donde, giro) => partes.map(([f, m, [px, pa, pz], color]) => {
        const g = forma(f, m, false); g.translate(px * U, pa * U, pz * U);
        const im = new T.InstancedMesh(g, h.material(color), N), mt = new T.Matrix4();
        for (let i = 0; i < N; i++) { const q = S(...donde(i), 0.02); mt.makeTranslation(q[0], q[1], q[2]); im.setMatrixAt(i, mt); }
        im.instanceMatrix.needsUpdate = true; if (im.computeBoundingSphere) im.computeBoundingSphere();
        grupo.add(im); return im;
      });
      const P = PRODUCTOS[d.caso], xs = fila(P.x, i => [i + 0.5, -1]), ys = fila(P.y, i => [-1, i + 0.5]);
      const eX = h.etiqueta(V(7, -2.3, 0), 'x', { color: 'c-o' }), eY = h.etiqueta(V(-1.9, 7, 0), 'y', { color: 'c-i' });
      const eK = h.etiqueta(V(N, N, 0), 'k', {}), eZ = h.etiqueta(V(0, 0, 0), 'Z', { color: 'c-f' });
      // Cada restricción, escrita junto a su borde de la región (en el verde de la región): afuera, sobre el borde o más afuera.
      const eL = (d.limites || []).map(l => ({ el: h.etiqueta(V(l.en[0], l.en[1], 0.05), l.texto, { color: 'c-d' }), t: l.texto, tc: l.corto || l.texto,
        // Sitios [hacia afuera, a lo largo del borde]: junto al borde primero; si están ocupados, más afuera o corrido por el borde.
        en: [0, 2.5, -2.5, 5, -5].flatMap(t => [1.5, 0, 3, -1.5, 4.5, 6].map(s => [s, t]))
          .map(([s, t]) => V(l.en[0] + l.fuera[0] * s - l.fuera[1] * t, l.en[1] + l.fuera[1] * s + l.fuera[0] * t, 0.05)) }));
      grupo.userData.vivos = { kk, corte, sombra, cimas, poste, bola, gris, violeta, xs, ys, eX, eY, eK, eZ, eL, llego: null, rotulos: [] };
      // Antes de cada cuadro, según cómo está girada la escena: apartar lo alto y dar a cada rótulo un sitio libre.
      const esc3 = grupo.parent, atras = new T.Vector3(), pp = new T.Vector3();
      if (esc3) esc3.onBeforeRender = (r, _s, cam) => {
        if (grupo.parent !== esc3) return;
        const ver = atras.set(0, 0, -1).applyQuaternion(grupo.quaternion).z < 0.25;
        altos.forEach(o => { o.visible = ver; });
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight, rs = grupo.userData.vivos.rotulos;
        // En un lienzo angosto, las restricciones van sin el nombre del límite.
        const corto = W < ANGOSTO; grupo.userData.vivos.corto = corto;
        for (const q of rs) if (q.tc) { const t = corto ? q.tc : q.t; if (q.el.textContent !== t) q.el.textContent = t; }
        const px = v => { pp.copy(v).applyMatrix4(grupo.matrixWorld).project(cam); return [(pp.x + 1) / 2 * W, (1 - pp.y) / 2 * H]; };
        repartir(rs.map(q => ({ w: q.el.offsetWidth, h: q.el.offsetHeight, sitios: q.en.map(px), antes: q.el.sitio })), W, H)
          .forEach((k, i) => { rs[i].el.sitio = k; h.moverEtiqueta(rs[i].el, rs[i].en[k]); });
      };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables, aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const V = (x, y, a) => new T.Vector3(...S(x, y, a)), arriba = new T.Vector3(0, 1, 0);
      const tubo = (m, a, b) => { const v = b.clone().sub(a), L = v.length(); m.visible = L > 1e-4; if (!m.visible) return; m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize()); m.scale.set(1, L, 1); };
      const a = d.k * d.esc, hay = d.nivel.length > 1, [n0, n2] = d.nivel;
      q.kk.position.copy(V(5, 5, a + 0.02)); const tK = `k = ${soles(d.k)}`;
      q.corte.visible = q.sombra.visible = hay;
      if (hay) { tubo(q.corte, V(n0[0], n0[1], a), V(n2[0], n2[1], a)); tubo(q.sombra, V(n0[0], n0[1], 0.06), V(n2[0], n2[1], 0.06)); }
      q.cimas.forEach(m => { m.visible = d.llego; });
      if (q.llego === false && d.llego && Kit.ambiente3d && Kit.ambiente3d.pulso) q.cimas.forEach(m => Kit.ambiente3d.pulso(m));
      q.llego = d.llego;
      const p = d.plan, tope = p.factible ? p.z * d.esc : 1;
      q.poste.material = q.bola.material = p.factible ? q.violeta : q.gris;
      tubo(q.poste, V(p.x, p.y, 0), V(p.x, p.y, tope)); q.bola.position.copy(V(p.x, p.y, tope));
      q.eZ.classList.toggle('c-f', p.factible);
      const tZ = p.factible ? `Z = ${soles(p.z)}` : 'no se puede';
      q.xs.forEach(m => { m.count = d.x.n; m.visible = d.x.n > 0; }); q.ys.forEach(m => { m.count = d.y.n; m.visible = d.y.n > 0; });
      // Cada rótulo con los sitios donde puede ir, el preferido primero (el de Z, a la derecha del poste en la vista inicial).
      q.rotulos = [
        { el: q.eZ, t: tZ, en: [V(p.x + 2.5, p.y + 1, tope + 0.7), V(p.x, p.y, tope + 1), V(p.x - 2.5, p.y - 1, tope + 0.7)] },
        { el: q.eY, t: `y = ${d.y.n} ${d.y.nombre}`, en: [V(-2.4, 5.4, 1.9), V(-3.4, 5.4, 0), V(-1, 11.5, 0), V(-2.4, 9, 1.9)] },
        { el: q.eX, t: `x = ${d.x.n} ${d.x.nombre}`, en: [V(5.4, -3.7, 0), V(5.4, -2.4, 1.9), V(12, -1, 0), V(9, -2.4, 1.9)] },
        { el: q.eK, t: tK, en: [V(13, -1, a), V(10.5, 10.5, a), V(-0.5, 10.5, a), V(-0.5, -0.5, a), V(5, 10.5, a)] },
        ...q.eL,
      ];
      for (const r of q.rotulos) h.moverEtiqueta(r.el, r.en[r.el.sitio || 0], q.corto && r.tc ? r.tc : r.t);
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'alg-planes-3d', dibujar, alt, montar, plano, girar, mallas, repartir, forma: SPEC.forma, PRODUCTOS, FONDO, PISO, VAR };
});
