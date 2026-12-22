/*
 * Pieza «alg-sistemas-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2 y §7): un sistema de 3 × 3 como tres planos en un lugar que
 * se reconoce: el rincón de un cuarto, un libro abierto, un edificio con montacargas, una carpa y un panel solar.
 *
 * Afirmación de la figura: la solución es lo que comparten los tres planos: un punto, una recta, un plano o nada. No
 * calcula (regla 1): las ecuaciones, los pedazos de plano, las rectas, el punto y los objetos vienen de
 * nucleo/sistemas3d.js, que usa plantillas/matrices/motor.js.
 *
 * datos = lo que da Sistemas3D.escena(valores).datos (ver su encabezado); vista: { giro, inclinacion } es opcional.
 * Colores (corrección del 22 dic 2026): la ecuación 1 en carmín (c-h), la 2 en verde (c-d) y la 3 en tinta, con el plano
 * rayado. El naranja, el turquesa y el violeta son x, y, z en la unidad, por eso no se usan aquí, y de los cinco colores
 * del sistema solo quedan dos libres: la tercera ecuación se distingue por el trazo (rayas), no por un sexto color. Es el
 * mismo trío de la mesa «Tres planos» (alg-planos-3d). Lo que comparten los tres va en tinta y grueso; las rectas de dos
 * en dos, en tinta, delgadas y cortadas. Dos ecuaciones que son el mismo plano se pintan en franjas de sus colores.
 * Los objetos son de prueba (data-prueba en el respaldo), armados con código.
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
  const EC = ['c-h', 'c-d', null];   // null: tinta y rayas
  const OBJ = {
    madera: '#dcc7a6', maderaOsc: '#5a4a3e', vidrio: '#cfe4ea', tela: '#f3eee4', colcha: '#c9bfcf', almohada: '#fbf8f1', metal: '#a9afb6',
    lampara: '#f4d98c', mesa: '#c9a883', papel: '#f6f0e1', loza: '#ebe5da', cafe: '#54443b', lapiz: '#e7c34a', asfalto: '#97929a',
    concreto: '#d3cdc3', ladrillo: '#d9ab92', negro: '#33373d', carton: '#d4b58a', copa: '#a8c294', pino: '#8fae85', pasto: '#c6d3a9', mochila: '#7f8894',
    adobe: '#e3c3a0', celda: '#3a4350',
  };
  const VISTA = {
    cuarto: { giro: 30, inclinacion: 22 }, libro: { giro: -6, inclinacion: 28 }, edificio: { giro: 28, inclinacion: 14 },
    carpa: { giro: -22, inclinacion: 18 }, panel: { giro: -32, inclinacion: 20 },
  };
  const E = 0.5;
  const ALTO = { cuarto: 2.2, libro: 1.2, edificio: 2.2, carpa: 1.1, panel: 0.95 };   // altura que queda al medio del cuadro
  const DIST = { cuarto: 6.9, libro: 6, edificio: 7.6, carpa: 6.3, panel: 7.9 };
  const vistaDe = d => d.vista || VISTA[d.caso] || VISTA.cuarto;
  const escena = (d, p) => [p[0] * E, (p[2] - ALTO[d.caso]) * E, -p[1] * E];   // matemática (z arriba) → escena (y arriba)
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Tres planos en 3D: se giran con el dedo.';

  // Franjas de un polígono convexo: lo corta en `n` tiras a lo largo de su lado mayor. Cada tira es de una ecuación.
  function franjas(pts, n) {
    let u = null, L = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], v = q.map((x, j) => x - p[j]), l = Math.hypot(...v); if (l > L) { L = l; u = v.map(x => x / l); } });
    const s = q => q[0] * u[0] + q[1] * u[1] + q[2] * u[2], S = pts.map(s), lo = Math.min(...S), hi = Math.max(...S);
    const cortar = (P, c, sg) => {
      const out = [];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length], a = sg * (s(p) - c), b = sg * (s(q) - c);
        if (a >= -1e-12) out.push(p);
        if ((a > 1e-12 && b < -1e-12) || (a < -1e-12 && b > 1e-12)) out.push(p.map((x, j) => x + (q[j] - x) * a / (a - b)));
      });
      return out;
    };
    return Array.from({ length: n }, (_, i) => cortar(cortar(pts, lo + (hi - lo) * i / n, 1), lo + (hi - lo) * (i + 1) / n, -1)).filter(P => P.length >= 3);
  }
  // Rayas de un polígono convexo: segmentos parejos que lo cruzan de lado a lado, perpendiculares a su lado mayor. Son el
  // trazo de la ecuación 3.
  const PASO_RAYA = 0.3;
  function rayas(pts, paso = PASO_RAYA) {
    let u = null, L = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], v = q.map((x, j) => x - p[j]), l = Math.hypot(...v); if (l > L) { L = l; u = v.map(x => x / l); } });
    if (!u) return [];
    const s = q => q[0] * u[0] + q[1] * u[1] + q[2] * u[2], S = pts.map(s), lo = Math.min(...S), hi = Math.max(...S), out = [];
    const k = Math.max(2, Math.round((hi - lo) / paso));
    for (let i = 1; i < k; i++) {
      const c = lo + (hi - lo) * i / k, corte = [];
      pts.forEach((p, j) => { const q = pts[(j + 1) % pts.length], a = s(p) - c, b = s(q) - c; if ((a > 0) !== (b > 0)) corte.push(p.map((x, m) => x + (q[m] - x) * a / (a - b))); });
      if (corte.length === 2) out.push(corte);
    }
    return out;
  }
  // Las rayas de la escena: solo la ecuación 3 cuando su plano va entero (en franjas, la tinta ya es una de las tiras).
  const rayasDe = d => d.grupos.filter(g => g.length === 1 && EC[g[0]] === null).flatMap(g => rayas(d.planos[g[0]].puntos));
  // Lo que se pinta de cada plano: un grupo de una ecuación va entero; uno de varias, en franjas alternadas.
  const TIRAS = 12;
  const panos = d => d.grupos.flatMap(g => (g.length === 1 ? [{ ec: g[0], polis: [d.planos[g[0]].puntos] }]
    : g.map((ec, m) => ({ ec, polis: franjas(d.planos[g[0]].puntos, TIRAS).filter((_, i) => i % g.length === m) }))));
  // Las rectas de dos en dos, sin repetir la misma (dos ecuaciones iguales cortan a la tercera en una sola recta).
  const mallas = d => d.objetos.length + d.grupos.length * 3 + d.rectas.length * CORTES + (d.comun ? 1 : 0) + (d.punto ? 1 : 0) + 2;
  const CORTES = 7;

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 100) / 100;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const colPlano = i => (EC[i] ? `var(--${EC[i]}, ${VAR[EC[i]]})` : 'currentColor');
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 280, PX = 470 / DIST[d.caso];
    const p2 = p => { const q = girar(escena(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * PX, H / 2 - q[1] * PX, q[2]]; };
    const silueta = pts => {
      const P = pts.map(p2).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lado = Q => { const s = []; for (const p of Q) { while (s.length >= 2 && cruz(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
      return lado(P).concat(lado(P.slice().reverse()));
    };
    const esquinas = o => {
      const t = o.t === 'caja' ? o.tam : o.t === 'cil' ? [2 * Math.max(o.r, o.r2), 2 * Math.max(o.r, o.r2), o.h] : [2 * o.r, 2 * o.r, 2 * o.r];
      const a = rad(o.giro || 0), b = rad(o.inclina || 0), out = [];
      for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) {
        const x0 = i * t[0], y = j * t[1], z0 = k * t[2], x = x0 * Math.cos(b) - z0 * Math.sin(b), z = x0 * Math.sin(b) + z0 * Math.cos(b);
        out.push([o.en[0] + x * Math.cos(a) - y * Math.sin(a), o.en[1] + x * Math.sin(a) + y * Math.cos(a), o.en[2] + z]);
      }
      return out;
    };
    const prof = o => p2(o.en)[2];
    return {
      W, H, objetos: d.objetos.slice().sort((a, b) => prof(a) - prof(b)).map(o => ({ mat: o.mat, puntos: silueta(esquinas(o)) })),
      planos: panos(d).flatMap(x => x.polis.map(P => ({ ec: x.ec, puntos: P.map(p2) }))),
      rayas: rayasDe(d).map(r => r.map(p2)), rectas: d.rectas.map(r => r.tramo.map(p2)), comun: d.comun ? d.comun.map(p2) : null, punto: d.punto ? p2(d.punto) : null,
      rotulos: d.planos.map((p, i) => ({ ec: i, texto: p.ec, en: p2(p.rotulo) })),
    };
  }
  function dibujar(d) {
    const pl = plano(d), pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' '), out = [];
    const ln = ([a, b], extra) => `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="currentColor" ${extra}/>`;
    for (const o of pl.objetos) out.push(`<polygon class="kit-escenario" data-prueba="1" points="${pts(o.puntos)}" fill="${/^ec/.test(o.mat) ? colPlano(+o.mat[2] - 1) : OBJ[o.mat]}"${/^ec/.test(o.mat) ? ' fill-opacity="0.35"' : ''} stroke="currentColor" stroke-opacity="0.35" stroke-width="0.8"/>`);
    for (const p of pl.planos) out.push(`<polygon class="kit-plano" points="${pts(p.puntos)}" fill="${colPlano(p.ec)}" fill-opacity="0.3" stroke="${colPlano(p.ec)}" stroke-width="1.4" stroke-linejoin="round"/>`);
    for (const r of pl.rayas) out.push(ln(r, 'class="kit-raya" stroke-width="1" stroke-opacity="0.5"'));
    for (const r of pl.rectas) out.push(ln(r, 'class="kit-par" stroke-width="1.8" stroke-dasharray="6 4"'));
    if (pl.comun) out.push(ln(pl.comun, 'class="kit-comun" stroke-width="5" stroke-linecap="round"'));
    if (pl.punto) out.push(`<circle class="kit-comun" cx="${n(pl.punto[0])}" cy="${n(pl.punto[1])}" r="7" fill="currentColor"/>`);
    for (const r of pl.rotulos) out.push(`<text x="${n(Math.max(45, Math.min(pl.W - 45, r.en[0])))}" y="${n(Math.max(14, Math.min(pl.H - 6, r.en[1])))}" text-anchor="middle" fill="${colPlano(r.ec)}" font-size="12" font-weight="700">${esc(r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.caso, d.vista || null]),
    distancia: d => DIST[d.caso] || 8.5,
    tocar: o => (o && o.userData && o.userData.dice) || '',
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340');
      const color = i => (EC[i] ? h.varCss(`--${EC[i]}`, VAR[EC[i]]) : tinta);
      const V = p => new T.Vector3(...escena(d, p)), tocables = [], SEG = h.SEG;
      // Las partes que son el plano mismo (tapas, lonas) llevan el color de su ecuación, aclarado.
      const claro = c => `#${new T.Color(c).lerp(new T.Color('#fffaf0'), 0.3).getHexString()}`;
      const mats = {};
      const mat = m => mats[m] || (mats[m] = h.material(/^ec/.test(m) ? claro(color(+m[2] - 1)) : OBJ[m] || OBJ.concreto));
      for (const o of d.objetos) {
        const g = o.t === 'caja' ? new T.BoxGeometry(o.tam[0] * E, o.tam[2] * E, o.tam[1] * E)
          : o.t === 'cil' ? new T.CylinderGeometry(o.r2 * E, o.r * E, o.h * E, SEG) : new T.SphereGeometry(o.r * E, SEG, SEG / 2);
        const m = new T.Mesh(g, mat(o.mat));
        m.position.copy(V(o.en)); m.rotation.set(0, rad(o.giro || 0), rad(o.inclina || 0));
        grupo.add(m);
      }
      for (const x of panos(d)) {
        const pos = [];
        for (const P of x.polis) for (let i = 1; i < P.length - 1; i++) pos.push(...escena(d, P[0]), ...escena(d, P[i]), ...escena(d, P[i + 1]));
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
        const junto = d.grupos.some(y => y.length > 1 && y.includes(x.ec));
        const m = new T.Mesh(g, h.material(color(x.ec), { transparent: true, opacity: junto ? 0.72 : 0.34, side: T.DoubleSide, depthWrite: false }));
        m.userData.dice = `Ecuación ${x.ec + 1}: ${d.planos[x.ec].ec} (${d.planos[x.ec].nombre}).`;
        grupo.add(m); tocables.push(m);
      }
      for (const y of d.grupos) {
        const P = d.planos[y[0]].puntos, b = new T.BufferGeometry();
        b.setAttribute('position', new T.Float32BufferAttribute(P.concat([P[0]]).flatMap(q => escena(d, q)), 3));
        grupo.add(new T.Line(b, new T.LineBasicMaterial({ color: new T.Color(color(y[0])) })));
      }
      // El trazo de la ecuación 3: rayas en tinta sobre su plano.
      const ry = rayasDe(d);
      if (ry.length) {
        const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(ry.flatMap(r => r.flatMap(q => escena(d, q))), 3));
        grupo.add(new T.LineSegments(b, new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.6 })));
      }
      // Rectas de dos en dos: trazos cortos, para que no se confundan con la recta común.
      for (const r of d.rectas) {
        const a = V(r.tramo[0]), v = V(r.tramo[1]).sub(a);
        for (let i = 0; i < CORTES; i++) grupo.add(h.barra(a.clone().addScaledVector(v, i / CORTES), a.clone().addScaledVector(v, (i + 0.55) / CORTES), 0.02, tinta));
      }
      let comun = null;
      if (d.comun) { comun = h.barra(V(d.comun[0]), V(d.comun[1]), 0.05, tinta); comun.userData.dice = 'La recta común: cada punto suyo cumple las tres ecuaciones.'; }
      if (d.punto) { comun = new T.Mesh(new T.SphereGeometry(0.11, SEG, SEG / 2), h.material(tinta)); comun.position.copy(V(d.punto)); comun.userData.dice = `${d.que}.`; }
      if (comun) { grupo.add(comun); tocables.push(comun); }
      d.planos.forEach((p, i) => h.etiqueta(V(p.rotulo), p.ec, EC[i] ? { color: EC[i] } : {}));
      return { tocables, aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'alg-sistemas-3d', dibujar, alt, montar, plano, girar, franjas, rayas, mallas, OBJ, VAR, EC, VISTA };
});
