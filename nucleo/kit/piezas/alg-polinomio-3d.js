/*
 * Pieza «alg-polinomio-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2, §6 y §7): los términos de un polinomio como piezas de
 * volumen (cubos, losas, barras y cubitos) que se juntan y se separan. Cinco lugares: un almacén, un depósito, un
 * taller, una sala y una obra. No calcula nada (regla 1): qué piezas hay, dónde está cada una en t, las medidas y los
 * rótulos los da nucleo/polinomios3d.js; aquí solo se arma y se mueve.
 *
 * datos = {
 *   escena, caso: 'pedido' | 'letras' | 'producto' | 'comparar' | 'escala', x, n, t (0 a 100)
 *   piezas: las del motor (pose(pieza, t) da su centro)     contorno: { min, tam } | null, el cubo vacío (naranja)
 *   cotas: [{ id, de, a, texto, en, color, ver }]           rotulos: [{ id, texto, en, color, ver }]
 *   suelto, armado, ancho: [x0, x1], vista, centro, escala, distancia, alt
 * }
 * Colores de la unidad: naranja, la medida x o el polinomio P; turquesa, la medida y o el polinomio Q; violeta, el
 * resultado. La madera va en cuatro tonos, uno por tipo de pieza, con una raya cada decímetro; en «letras» todas las
 * cajas son iguales, porque su diferencia es el fondo. Los objetos del lugar son de prueba, armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const motor = nodo ? () => require('../../polinomios3d.js') : () => root.Polinomios3D;
  const api = fabrica(Kit, motor);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, motor) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd' };
  const MADERA = ['#ecd5ae', '#cda671', '#b9906b', '#dcc3a4'], VETA = '#5a4030';
  const OBJ = {
    piso: '#cfcac3', zona: '#eadfa8', estante: '#7d8894', carton: '#d3bb98', cinta: '#efe6d2', pared: '#e4ddd3', cortina: '#aab4bd', ranura: '#8a959f', fierro: '#d8b85a', rueda: '#454c55',
    banco: '#b3aaa0', bancoOsc: '#93877b', acero: '#b4bcc4', mango: '#6e3b3b', cielo: '#cfe3ef', marco: '#f4f1ec', tapete: '#a9b6c2', maceta: '#c98f7c', hoja: '#93ac86',
    arena: '#d9cdb8', ladrillo: '#c98f7c', junta: '#e3d8cc', cono: '#e58a6a', franja: '#f7f3ec',
  };
  const aEsc = (d, p) => { const k = d.escala || 0.25, c = d.centro || [0, 0, 0]; return p.map((v, i) => (v - c[i]) * k); };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Piezas de volumen que forman un polinomio: se giran con el dedo.';

  // ---------- El lugar de cada caso (en dm; el piso está en y = 0) ----------
  // { f: 'caja', en, tam } · { f: 'cil', en, r, r2?, h, eje? } · { f: 'bola', en, r }; fondo: true, lo que está detrás.
  const caja = (mat, x, y, z, a, h, p) => ({ f: 'caja', mat, en: [x, y, z], tam: [a, h, p] });
  const cil = (mat, x, y, z, r, h, o) => Object.assign({ f: 'cil', mat, en: [x, y, z], r, h }, o || {});
  function lugar(d) {
    const { x, n } = d, a = d.ancho[0], b = d.ancho[1], m = (a + b) / 2, W = b - a;
    const atras = { pedido: -8, letras: -8, producto: -x - n - 4, comparar: -x - 3, escala: -n * x - 5.5 }[d.caso];
    const frente = d.caso === 'comparar' ? 8 : n + 2.6, piso = (mat, margen) => caja(mat, m, -0.35, (atras + frente) / 2, W + 2 * margen, 0.6, frente - atras);
    const fondo = l => l.map(q => Object.assign(q, { fondo: true })), z = atras + 0.8;
    if (d.caso === 'pedido') {
      const c = (i, an, y) => { const q = a + W * i; return [caja('carton', q, y + 1.1, z, an, 2, 1.9), caja('cinta', q, y + 1.1, z, 0.5, 2.05, 1.95)]; };
      return [piso('piso', 1.6), caja('zona', (x + 1) / 2, -0.03, (n - x) / 2, x + 2, 0.06, x + n + 1)].concat(fondo([
        caja('estante', a - 1, 5, z, 0.35, 10, 0.4), caja('estante', b + 1, 5, z, 0.35, 10, 0.4), caja('estante', m, 5, z, W + 2, 0.3, 2.2), caja('estante', m, 8.6, z, W + 2, 0.3, 2.2), caja('estante', m, 1.4, z, W + 2, 0.3, 2.2),
        ...c(0.1, 3.4, 5.1), ...c(0.42, 2.6, 5.1), ...c(0.85, 3.6, 5.1), ...c(0.24, 3, 8.7), ...c(0.66, 3.6, 8.7),
      ]));
    }
    if (d.caso === 'letras') {
      // La carretilla va con el fondo: de costado taparía las cajas, justo cuando se comparan sus fondos.
      const l = [piso('piso', 1.8)];
      const f = [caja('fierro', b + 1.9, 5.2, -5.6, 0.3, 10, 0.3), caja('fierro', b + 1.9, 5.2, -3, 0.3, 10, 0.3), caja('fierro', b + 1.9, 10, -4.3, 0.3, 0.3, 2.9), caja('fierro', b + 1.9, 5, -4.3, 0.25, 0.3, 2.6),
        caja('fierro', b + 0.9, 0.2, -4.3, 1.8, 0.15, 2.9), cil('rueda', b + 2.3, 0.8, -5.9, 0.8, 0.4, { eje: 'z' }), cil('rueda', b + 2.3, 0.8, -2.7, 0.8, 0.4, { eje: 'z' }),
        caja('pared', m, 6.5, z - 0.6, W + 4, 13, 0.4), caja('cortina', m, 5.4, z - 0.3, W * 0.8, 10.8, 0.3)];
      for (let i = 0; i < 7; i++) f.push(caja('ranura', m, 1.2 + i * 1.5, z - 0.12, W * 0.8, 0.16, 0.1));
      return l.concat(fondo(f));
    }
    if (d.caso === 'producto') return [piso('banco', 1.6), caja('bancoOsc', m, -1.2, (atras + frente) / 2, W + 2, 1.1, frente - atras - 1)].concat(fondo([
      caja('pared', m, 5.6, z - 0.6, W + 3.2, 12, 0.3), caja('acero', m + 1.2, 8, z - 0.3, 4.2, 1, 0.15), caja('mango', m + 3.9, 8, z - 0.3, 1.4, 1.6, 0.35),
      caja('mango', m + 2.2, 4.4, z - 0.3, 0.45, 3, 0.35), caja('acero', m + 2.2, 6, z - 0.25, 2, 0.8, 0.6),
    ]));
    if (d.caso === 'comparar') return [piso('banco', 1.8), caja('tapete', x / 2, -0.02, (-x + 1.6) / 2, x + 1.4, 0.06, x + 2.4), caja('tapete', b - x / 2, -0.02, (-x + 6.4) / 2, x + 1.4, 0.06, x + 7.2)].concat(fondo([
      caja('pared', m, 5.4, z - 0.6, W + 3.6, 11.4, 0.3), caja('cielo', m, 6.6, z - 0.42, 7, 5.4, 0.1), caja('marco', m, 6.6, z - 0.35, 0.25, 5.4, 0.15), caja('marco', m, 9.4, z - 0.35, 7.6, 0.35, 0.25), caja('marco', m, 3.8, z - 0.2, 8, 0.35, 0.7),
      caja('marco', m - 3.6, 6.6, z - 0.35, 0.3, 5.6, 0.25), caja('marco', m + 3.6, 6.6, z - 0.35, 0.3, 5.6, 0.25), cil('maceta', m + 1.9, 4.6, z, 0.55, 1.1, { r2: 0.75 }), { f: 'bola', mat: 'hoja', en: [m + 1.9, 5.9, z], r: 0.95 },
    ]));
    // El muro mide 14 dm y el cono, 5 dm: tamaños de verdad, para comparar.
    const muro = [caja('ladrillo', m, 7, z - 1, W + 3, 14, 1.2)];
    for (let i = 1; i < 7; i++) muro.push(caja('junta', m, i * 2, z - 0.38, W + 3, 0.22, 0.08));
    return [piso('arena', 1.6), caja('cono', b + 0.4, 0.12, -n * x - 2, 2.4, 0.24, 2.4), cil('cono', b + 0.4, 2.6, -n * x - 2, 1, 5, { r2: 0.15 }), cil('franja', b + 0.4, 2.8, -n * x - 2, 0.68, 0.9, { r2: 0.54 })].concat(fondo(muro));
  }
  // El fondo se ve mientras queda detrás de las piezas. (x, z): hacia dónde apunta el frente de la escena.
  const seVeFondo = (x, z) => z > (x > 0 ? 0.55 : 0.3);

  // Acomoda los rótulos que se pisan (centro x, y; ancho w; alto h; y hacia abajo): devuelve la nueva y de cada uno. Cada
  // rótulo se corre lo mínimo, hacia arriba o hacia abajo, sin salir del lienzo.
  function separar(cajas, H) {
    const y = cajas.map(c => c.y), puestos = [];
    const choca = (i, v) => puestos.find(q => Math.abs(cajas[q].x - cajas[i].x) < (cajas[q].w + cajas[i].w) / 2 + 3 && Math.abs(y[q] - v) < (cajas[q].h + cajas[i].h) / 2 + 2);
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const c = cajas[i], cand = [c.y].concat(puestos.flatMap(q => { const s = (cajas[q].h + c.h) / 2 + 2.5; return [y[q] - s, y[q] + s]; }))
        .filter(v => (H === undefined || (v >= c.h / 2 + 1 && v <= H - c.h / 2 - 1)) && choca(i, v) === undefined).sort((p, q) => Math.abs(p - c.y) - Math.abs(q - c.y));
      if (cand.length) y[i] = cand[0];
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano ----------
  const n1 = v => Math.round(v * 10) / 10;
  const col = c => (c ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const CARAS = [[0, 2, 6, 4], [1, 3, 7, 5], [0, 1, 5, 4], [2, 3, 7, 6], [0, 1, 3, 2], [4, 5, 7, 6]];
  const esquinas = (min, tam) => Array.from({ length: 8 }, (_, i) => [0, 1, 2].map(k => min[k] + ((i >> k) & 1) * tam[k]));
  function aristas(c) {
    const e = esquinas(c.min, c.tam), out = [];
    for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) out.push([e[i], e[i | b]]);
    return out;
  }
  // Todos los textos de la escena, en orden fijo: los de las piezas y los de las medidas.
  const rotulos = d => { const F = motor(); return d.rotulos.concat(d.cotas).map(r => ({ id: r.id, texto: r.texto, color: r.color, en: r.en, ver: F.seVe(r, d) })); };
  function dibujar(d) {
    const v = d.vista, W = 320, H = 260, E = 58, F = motor(), s = [];
    const p3 = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const q = p3(p); return [W / 2 + q[0] * E, H / 2 + 12 - q[1] * E]; };
    const media = l => [0, 1, 2].map(i => l.reduce((a, q) => a + q[i], 0) / l.length);
    const linea = (a, b, c, g) => { const p = p2(a), q = p2(b); s.push(`<line x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(q[0])}" y2="${n1(q[1])}" stroke="${col(c)}" stroke-width="${g}" stroke-linecap="round"/>`); };
    const caras = [];
    for (const p of d.piezas) {
      const q = F.pose(p, d.t), e = esquinas(q.map((m, i) => m - p.tam[i] / 2), p.tam), c = p3(q);
      for (const f of CARAS) { const m = p3(media(f.map(i => e[i]))); if (m[2] > c[2] + 1e-6) caras.push({ z: m[2], puntos: f.map(i => p2(e[i])), tono: p.tono }); }
    }
    for (const c of caras.sort((a, b) => a.z - b.z)) s.push(`<polygon class="kit-pieza" data-prueba="1" points="${c.puntos.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ')}" fill="${MADERA[c.tono]}" stroke="${VETA}" stroke-width="0.8" stroke-linejoin="round"/>`);
    if (d.contorno) for (const [a, b] of aristas(d.contorno)) linea(a, b, 'c-o', 1.2);
    for (const c of d.cotas) if (F.seVe(c, d)) linea(c.de, c.a, c.color, 2.5);
    const rs = rotulos(d).filter(r => r.ver).map(r => { const p = p2(r.en), w = r.texto.length * 6.6; return { r, x: Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, p[0])), y: Math.max(8, Math.min(H - 8, p[1])), w, h: 13 }; });
    separar(rs, H).forEach((y, i) => { const { r, x } = rs[i]; s.push(`<text x="${n1(x)}" y="${n1(y + 4)}" text-anchor="middle" fill="${col(r.color)}" font-size="12" font-weight="700">${esc(r.texto)}</text>`); });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, d.x, d.n]);
  const mallas = d => lugar(d).length + d.piezas.length + d.cotas.length * 3 + (d.contorno ? 12 : 0);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.caso,
    distancia: d => d.distancia || 7.2,
    construir(T, grupo, d, e, h) {
      const K = d.escala, V = p => new T.Vector3(...aEsc(d, p)), F = motor(), arriba = new T.Vector3(0, 1, 0);
      const color = c => (c ? h.varCss(`--${c}`, VAR[c]) : h.varCss('--ink', '#2d2340'));
      const malla = (geo, c, o) => new T.Mesh(geo, h.material(c, o));
      // El fondo se retira cuando, al girar, quedaría delante de las piezas. Se decide al actualizar la matriz, justo
      // antes de dibujar: girar con el dedo no llama a mover.
      const fondo = new T.Group(), haciaMi = new T.Vector3(), base = fondo.updateMatrixWorld; grupo.add(fondo);
      fondo.updateMatrixWorld = function (forzar) { base.call(this, forzar); haciaMi.setFromMatrixColumn(this.matrixWorld, 2).normalize(); this.visible = seVeFondo(haciaMi.x, haciaMi.z); };
      for (const q of lugar(d)) {
        let m;
        if (q.f === 'caja') m = malla(new T.BoxGeometry(...q.tam.map(v => v * K)), OBJ[q.mat]);
        else if (q.f === 'bola') m = malla(new T.SphereGeometry(q.r * K, h.SEG, Math.max(8, h.SEG / 2)), OBJ[q.mat]);
        else { m = malla(new T.CylinderGeometry((q.r2 === undefined ? q.r : q.r2) * K, q.r * K, q.h * K, h.SEG), OBJ[q.mat]); if (q.eje === 'z') m.rotation.x = Math.PI / 2; }
        m.position.copy(V(q.en)); (q.fondo ? fondo : grupo).add(m);
        // Retirado, el fondo tampoco atenúa los rótulos (el rayo que busca qué los tapa no mira si algo es visible).
        if (q.fondo) { const rayo = m.raycast; m.raycast = function (r, l) { if (fondo.visible) rayo.call(this, r, l); }; }
      }
      // Cada pieza: la madera, sus aristas y una raya cada decímetro en sus caras.
      const piezas = d.piezas.map(p => {
        const g = new T.Group(), s = p.tam.map(v => v * K);
        g.add(malla(new T.BoxGeometry(...s.map(v => v * 0.996)), MADERA[p.tono]));
        g.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(...s)), new T.LineBasicMaterial({ color: new T.Color(VETA) })));
        const l = [], q = 0.502;
        for (let k = 0; k < 3; k++) for (let i = 1; i < p.tam[k]; i++) {
          const c = (i - p.tam[k] / 2) * K, u = (k + 1) % 3, w = (k + 2) % 3;
          const P = (a, b) => { const r = [0, 0, 0]; r[k] = c; r[u] = a * s[u] * q; r[w] = b * s[w] * q; return new T.Vector3(...r); };
          const v = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)]; v.forEach((a, j) => l.push(a, v[(j + 1) % 4]));
        }
        if (l.length) g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(l), new T.LineBasicMaterial({ color: new T.Color(VETA), transparent: true, opacity: 0.2 })));
        g.userData.texto = `${p.nombre} de ${p.tam.join(' × ')} dm: ${p.tam[0] * p.tam[1] * p.tam[2]} dm³.`;
        grupo.add(g); return g;
      });
      if (d.contorno) for (const [a, b] of aristas(d.contorno)) grupo.add(h.barra(V(a), V(b), 0.014, color('c-o')));
      const cotas = d.cotas.map(c => {
        const g = new T.Group(), a = V(c.de), b = V(c.a); g.add(h.barra(a, b, 0.022, color(c.color)));
        for (const q of [a, b]) { const m = malla(new T.CylinderGeometry(0.065, 0.065, 0.025, 14), color(c.color)); m.position.copy(q); m.quaternion.setFromUnitVectors(arriba, b.clone().sub(a).normalize()); g.add(m); }
        grupo.add(g); return g;
      });
      const etqs = rotulos(d).map(r => ({ pos: V(r.en), ver: r.ver, el: h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}) }));
      // Los rótulos se separan antes de cada cuadro, también al girar con el dedo.
      piezas[0].children[0].onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const vis = etqs.filter(q => q.ver), nd = [];
        const cs = vis.map((q, i) => {
          const w = q.el.offsetWidth, a = q.el.offsetHeight, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a };
        });
        separar(cs, H).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(vis[i].el, vis[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = { piezas, cotas, etqs };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: piezas, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos, F = motor(); if (!q) return false;
      d.piezas.forEach((p, i) => q.piezas[i].position.set(...aEsc(d, F.pose(p, d.t))));
      d.cotas.forEach((c, i) => { q.cotas[i].visible = F.seVe(c, d); });
      rotulos(d).forEach((r, i) => { q.etqs[i].ver = r.ver; q.etqs[i].pos.set(...aEsc(d, r.en)); q.etqs[i].el.style.visibility = r.ver ? '' : 'hidden'; });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'alg-polinomio-3d', dibujar, alt, montar, girar, separar, forma, mallas, rotulos, lugar, seVeFondo, OBJ, VAR, MADERA };
});
