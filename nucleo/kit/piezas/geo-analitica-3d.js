/*
 * Pieza «geo-analitica-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco lugares sobre el plano cartesiano. Al
 * mirar de frente al plano queda la figura del cuaderno. No calcula: puntos, líneas y movimiento salen de
 * nucleo/analitica3d.js; aquí se arma el escenario (de prueba) y se mueve.
 * datos = { caso, dePie, A, Q, r, p, M, vista, escala, centro, distancia, lineas, puntos, curva, moviles, alt }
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c' };
  const OBJ = { suelo: '#d9d4ca', pasto: '#b9cfa0', agua: '#8fbfdf', edificio: '#c9b8a6', edificio2: '#b7bfc9', techo: '#eeeae2', ventana: '#5f7486', casa: '#e6d3b8', teja: '#cf9a80',
    tronco: '#85705c', hoja: '#8fb574', asfalto: '#777c84', tierra: '#cdb592', acero: '#aeb6bf', aceroOsc: '#4a5058', auto: '#f0c94b', plato: '#e6e9ed', gota: '#4f9fe0', senal: '#ffd75e', cerro: '#b4b3a6' };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const aEsc = (d, p) => p.map((q, i) => (q - d.centro[i]) * d.escala);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un lugar sobre el plano cartesiano en 3D.';
  // Hasta dónde llega la cuadrícula: [xmín, xmáx, ymín, ymáx].
  const marco = d => ({ dron: [-5, 7, -4, 5], puente: [-5, 7, -4, 5], carretera: [-5, 7, 0, 5], aspersor: [-6, 8, -7, 7] }[d.caso]
    || [-Math.ceil(d.Q[0]), Math.ceil(d.Q[0]), -Math.ceil(d.p), Math.ceil(Math.max(d.p, d.Q[1])) + 1]);
  const enPlano = (d, x, y) => (d.dePie ? [x, y, d.caso === 'carretera' ? 0.95 : 0] : [x, 0.012, -y]);

  // ---------- Escenario: cajas, cilindros, conos y esferas en unidades del plano ----------
  function escenario(d) {
    const o = [], caja = (en, tam, c, m) => o.push(Object.assign({ f: 'caja', en, tam, c }, m)), cil = (en, r, h, c, m) => o.push(Object.assign({ f: 'cil', en, tam: [r, h, (m && m.r2) === undefined ? r : m.r2], c }, m));
    const arbol = (x, z, s = 1, y0 = 0) => { cil([x, y0 + 0.25 * s, z], 0.08 * s, 0.5 * s, 'tronco'); cil([x, y0 + 1 * s, z], 0.5 * s, 1.2 * s, 'hoja', { r2: 0 }); };
    const casa = (x, z) => { caja([x, 0.35, z], [1, 0.7, 0.8], 'casa'); cil([x, 0.95, z], 0.75, 0.5, 'teja', { r2: 0, seg: 4, giro: Math.PI / 4 }); };
    const m = marco(d), ancho = m[1] - m[0], medio = (m[0] + m[1]) / 2, suelo = c => caja([medio, -0.1, -(m[2] + m[3]) / 2], [ancho, 0.2, m[3] - m[2]], c);
    const A = d.A, Q = d.Q;
    if (d.caso === 'dron') {
      suelo('suelo');
      for (const [q, c] of [[A, 'edificio'], [Q, 'edificio2']]) {
        caja([q[0], 0.95, -q[1]], [0.95, 1.9, 0.95], c); caja([q[0], 1.93, -q[1]], [1.05, 0.08, 1.05], 'techo');
        for (const y of [0.5, 0.95, 1.4]) caja([q[0], y, -q[1]], [0.99, 0.16, 0.99], 'ventana');
      }
      casa(-4, -3.6); casa(-2.2, -4.2); casa(1.2, 3.2); casa(4.4, 3.3); arbol(-4.3, 2.8); arbol(-0.6, 3.3, 0.8); arbol(6.3, 3.2, 0.9); arbol(-0.2, -4.3);
    } else if (d.caso === 'puente') {
      suelo('pasto'); caja([-0.4, -0.05, -0.5], [4.4, 0.12, 9], 'agua');
      const L = Math.hypot(Q[0] - A[0], Q[1] - A[1]), g = Math.atan2(Q[1] - A[1], Q[0] - A[0]), M = d.M;
      caja([M[0], 0.42, -M[1]], [L, 0.14, 0.8], 'asfalto', { giro: g });
      const u = [-Math.sin(g), -Math.cos(g)];
      for (const s of [-0.47, 0.47]) {
        caja([M[0] + u[0] * s, 1.4, -M[1] + u[1] * s], [0.16, 2.8, 0.12], 'acero', { giro: g });
        for (const k of [-0.94, -0.5, 0.5, 0.94]) o.push({ f: 'cable', de: [M[0] + u[0] * s, 2.7, -M[1] + u[1] * s], a: [M[0] + u[0] * s + Math.cos(g) * L / 2 * k, 0.5, -M[1] + u[1] * s - Math.sin(g) * L / 2 * k], c: 'aceroOsc' });
      }
      caja([M[0], 2.75, -M[1]], [0.18, 0.14, 1.06], 'acero', { giro: g });
      casa(-3.9, -3.4); casa(5.6, 2.9); arbol(-3.6, 3); arbol(3.4, 3); arbol(-4.4, -1.6, 0.8); arbol(2.6, -4.4, 0.8);
    } else if (d.caso === 'carretera') {
      caja([1, -0.15, -0.6], [12, 0.3, 4.4], 'pasto');
      o.push({ f: 'poli', puntos: [[A[0], 0], [Q[0], 0], [Q[0], Q[1]]], fondo: 1.8, c: 'tierra' });
      if (Q[0] < 7) caja([(Q[0] + 7) / 2, Q[1] / 2, 0], [7 - Q[0], Q[1], 1.8], 'tierra');
      const L = Math.hypot(Q[0] - A[0], Q[1]), s = Math.atan2(Q[1], Q[0] - A[0]);
      caja([(A[0] + Q[0]) / 2, Q[1] / 2 + 0.02, 0], [L, 0.06, 1.1], 'asfalto', { sube: s });
      caja([(Q[0] + 7) / 2, Q[1] + 0.02, 0], [7 - Q[0], 0.06, 1.1], 'asfalto'); caja([-4.5, 0.02, 0], [1, 0.06, 1.1], 'asfalto');
      cil([-2.6, 1.3, -2], 1.7, 2.6, 'cerro', { r2: 0, seg: 7 }); cil([0.4, 1.8, -2], 1.9, 3.6, 'cerro', { r2: 0, seg: 6 });
      arbol(-4.3, -1.8, 0.8); arbol(-3.4, 1.25, 0.55); arbol(6.4, 1.25, 0.6);
    } else if (d.caso === 'aspersor') {
      suelo('pasto'); cil([A[0], 0.2, -A[1]], 0.14, 0.4, 'aceroOsc'); cil([A[0], 0.45, -A[1]], 0.26, 0.12, 'acero');
      cil([Q[0], 0.16, -Q[1]], 0.18, 0.32, 'teja', { r2: 0.26 }); o.push({ f: 'esf', en: [Q[0], 0.5, -Q[1]], tam: [0.28], c: 'hoja' });
      arbol(-5.2, -6.1, 1.1); arbol(7.2, -6.1, 1.2); arbol(-5.2, 6, 1.1); arbol(7.2, 6.1);
      caja([-5.2, 0.35, 0], [0.5, 0.1, 1.8], 'casa'); caja([-5.45, 0.65, 0], [0.08, 0.5, 1.8], 'casa');
    } else {
      const p = d.p, x = Q[0], y0 = -(p + 0.5), s = Math.min(1, 0.42 / d.escala) * (d.escala < 0.42 ? 0.42 / d.escala : 1);
      cil([0, y0 - 0.06 * s, 0], x * 1.25, 0.12 * s, 'suelo'); cil([0, y0 / 2, 0], 0.13 * x / 3, -y0, 'aceroOsc', { r2: 0.09 * x / 3 });
      cil([0, y0 + 0.12 * s, 0], 0.55 * x / 3, 0.24 * s, 'acero');
      o.push({ f: 'plato', x, p, c: 'plato' });
      for (const a of [90, 210, 330]) o.push({ f: 'cable', de: [x * Math.cos(rad(a)), Q[1], x * Math.sin(rad(a))], a: [0, p, 0], c: 'acero' });
    }
    return o;
  }
  const mallas = d => escenario(d).length + d.lineas.length + d.puntos.length + (d.curva ? 1 : 0) + d.moviles.reduce((s, m) => s + ({ dron: 6, auto: 4 }[m.tipo] || 1), 0) + 2;

  // ---------- Rótulos: ninguno pisa a otro ----------
  // cajas = [{ x, y, w, h }] en píxeles (centro y tamaño); devuelve los centros ya separados, moviendo lo mínimo.
  function separar(cajas, W, H) {
    const q = cajas.map(c => ({ x: c.x, y: c.y, w: c.w + 3, h: c.h + 3 }));
    const dentro = a => { if (W) { a.x = Math.max(a.w / 2 + 2, Math.min(W - a.w / 2 - 2, a.x)); a.y = Math.max(a.h / 2 + 2, Math.min(H - a.h / 2 - 2, a.y)); } };
    q.forEach(dentro);
    for (let k = 0; k < 60; k++) {
      let toca = false;
      for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
        const a = q[i], b = q[j], sx = (a.w + b.w) / 2 - Math.abs(a.x - b.x), sy = (a.h + b.h) / 2 - Math.abs(a.y - b.y);
        if (sx <= 0.01 || sy <= 0.01) continue;
        toca = true;
        if (sy <= sx) { const s = (a.y <= b.y ? -1 : 1) * (sy / 2 + 0.1); a.y += s; b.y -= s; } else { const s = (a.x <= b.x ? -1 : 1) * (sx / 2 + 0.1); a.x += s; b.x -= s; }
        dentro(a); dentro(b);
      }
      if (!toca) break;
    }
    return q.map(a => [a.x, a.y]);
  }

  // ---------- Respaldo plano ----------
  const n1 = v => Math.round(v * 10) / 10 || 0;
  const col = c => (VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  function rejilla(d) {
    const [x0, x1, y0, y1] = marco(d), finas = [], ejes = [], paso = Math.max(x1 - x0, y1 - y0) > 20 ? 2 : 1;
    for (let x = x0; x <= x1; x += paso) finas.push([enPlano(d, x, y0), enPlano(d, x, y1)]);
    for (let y = y0; y <= y1; y += paso) finas.push([enPlano(d, x0, y), enPlano(d, x1, y)]);
    ejes.push([enPlano(d, x0, 0), enPlano(d, x1, 0)], [enPlano(d, 0, y0), enPlano(d, 0, y1)]);
    return { finas, ejes, x: enPlano(d, x1, 0), y: enPlano(d, 0, y1) };
  }
  function dibujar(d) {
    const W = 320, H = 280, E = 50, p2 = p => { const q = girar(aEsc(d, p), d.vista.giro, d.vista.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const seg = (a, b, c, w, x = '') => { const p = p2(a), q = p2(b); return `<line x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(q[0])}" y2="${n1(q[1])}" stroke="${c}" stroke-width="${w}"${x}/>`; };
    const R = rejilla(d), s = [];
    for (const [a, b] of R.finas) s.push(seg(a, b, 'currentColor', 0.6, ' opacity="0.25"'));
    for (const [a, b] of R.ejes) s.push(seg(a, b, 'currentColor', 1.4));
    if (d.curva) s.push(`<polyline points="${d.curva.map(p => p2(p).map(n1).join(',')).join(' ')}" fill="none" stroke="${col('c-d')}" stroke-width="3"/>`);
    for (const l of d.lineas) s.push(seg(l.de, l.a, col(l.color), l.fino ? 1.5 : 3));
    for (const m of d.moviles) { const q = p2(m.en); s.push(`<circle data-prueba="1" cx="${n1(q[0])}" cy="${n1(q[1])}" r="4" fill="${OBJ[m.tipo] || OBJ.aceroOsc}" stroke="currentColor" stroke-width="0.6"/>`); }
    for (const p of d.puntos) { const q = p2(p.en); s.push(`<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="4" fill="${col(p.color)}"/>`); }
    const rot = rotulos(d), pos = separar(rot.map(r => { const q = p2(r.en); return { x: q[0] + r.px[0], y: q[1] + r.px[1] * 0.7, w: r.texto.length * 6.6, h: 13 }; }), W, H);
    rot.forEach((r, i) => s.push(`<text x="${n1(pos[i][0])}" y="${n1(pos[i][1] + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="${col(r.color)}">${esc(r.texto)}</text>`));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }
  // Hacia dónde se corre cada rótulo (px) para no tapar el objeto que nombra; sin dato, arriba de su punto.
  const CORRE = { 'dron.A': [-12, 18], 'dron.Q': [36, 6], 'dron.dx': [0, 16], 'dron.dy': [34, 4], 'carretera.dx': [0, 16], 'carretera.dy': [34, 0], 'puente.M': [0, 20], 'puente.A': [0, 18],
    'aspersor.C': [-14, 18], 'antena.F': [-36, -12], 'antena.qd': [30, 0], 'antena.directriz': [-30, 15] };
  const corre = (d, id) => CORRE[`${d.caso}.${id}`] || [0, -17];
  const rotulos = d => { const R = rejilla(d); return d.puntos.map(p => ({ en: p.en, texto: p.rotulo, color: p.color, px: corre(d, p.id) }))
    .concat(d.lineas.filter(l => l.rotulo).map(l => ({ en: l.de.map((q, i) => (q + l.a[i]) / 2), texto: l.rotulo, color: l.color, px: corre(d, l.id) })), [{ en: R.x, texto: 'x', color: '', px: [0, -17] }, { en: R.y, texto: 'y', color: '', px: [0, -17] }]); };

  // Mientras solo corre t, la forma no cambia y mover ubica los móviles.
  const forma = d => JSON.stringify([d.caso, d.Q, d.vista]);
  const SPEC = {
    ambiente: 'mesa', plano: d => dibujar(d), vista: d => d.vista, clave: d => JSON.stringify([d.caso, d.vista]), distancia: d => d.distancia, forma,
    construir(T, grupo, d, e, h) {
      const k = d.escala, V = p => new T.Vector3(...aEsc(d, p)), osc = h.oscuro(), tinta = h.varCss('--ink', '#2d2340'), color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const Y = new T.Vector3(0, 1, 0), pon = m => { grupo.add(m); return m; };
      const tubo = (a, b, r, mat) => { const v = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(r, r, v.length(), 8), mat); m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(Y, v.normalize()); return pon(m); };
      const sobre = (c, ord) => m => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = ord; return m; };
      for (const o of escenario(d)) {
        const mat = h.material(OBJ[o.c]);
        if (o.f === 'cable') { tubo(V(o.de), V(o.a), 0.014, mat); continue; }
        let geo;
        if (o.f === 'caja') geo = new T.BoxGeometry(...o.tam.map(q => q * k));
        else if (o.f === 'cil') geo = new T.CylinderGeometry(o.tam[2] * k, o.tam[0] * k, o.tam[1] * k, o.seg || 16);
        else if (o.f === 'esf') geo = new T.SphereGeometry(o.tam[0] * k, 14, 10);
        else if (o.f === 'poli') { const s = new T.Shape(); o.puntos.forEach((p, i) => { const q = aEsc(d, [p[0], p[1], 0]); if (i) s.lineTo(q[0], q[1]); else s.moveTo(q[0], q[1]); }); geo = new T.ExtrudeGeometry(s, { depth: o.fondo * k, bevelEnabled: false }); geo.translate(0, 0, -o.fondo * k / 2); pon(new T.Mesh(geo, mat)); continue; }
        else {
          geo = new T.LatheGeometry(Array.from({ length: 17 }, (_, i) => { const x = o.x * i / 16; return new T.Vector2(x * k, x * x / (4 * o.p) * k); }), 36);
          mat.side = T.DoubleSide; mat.transparent = true; mat.opacity = 0.62;
          const m = pon(new T.Mesh(geo, mat)); m.position.copy(V([0, 0, 0])); continue;
        }
        const m = pon(new T.Mesh(geo, mat)); m.position.copy(V(o.en)); if (o.giro) m.rotation.y = o.giro; if (o.sube) m.rotation.z = o.sube;
      }
      const R = rejilla(d), rayas = (l, c, op) => { const m = new T.LineSegments(new T.BufferGeometry().setFromPoints(l.flat().map(V)), new T.LineBasicMaterial({ color: new T.Color(c), transparent: true, opacity: op })); pon(m); };
      const deNoche = osc && d.dePie; // de pie, la cuadrícula cae sobre el fondo oscuro; en el suelo, sobre un color claro
      rayas(R.finas, deNoche ? '#e8e2f0' : '#4a4358', 0.3); rayas(R.ejes, deNoche ? '#ffffff' : '#2d2340', 0.95);
      for (const l of d.lineas) sobre(0, 10)(tubo(V(l.de), V(l.a), l.fino ? 0.014 : 0.03, h.material(color(l.color))));
      if (d.curva) { const m = new T.Group(); pon(m); const pts = d.curva.map(V);
        // Una sola malla: cinta de tubos unida en una geometría de anillo cuando es circunferencia.
        if (d.caso === 'aspersor') { const a = sobre(0, 9)(new T.Mesh(new T.TorusGeometry(d.r * k, 0.028, 6, 72), h.material(color('c-d')))); a.rotation.x = Math.PI / 2; a.position.copy(V([d.A[0], 0, -d.A[1]])); m.add(a); }
        else for (let i = 0; i < pts.length - 1; i += 2) m.add(sobre(0, 9)(tubo(pts[i], pts[i + 2], 0.028, h.material(color('c-d')))));
      }
      for (const p of d.puntos) { const m = sobre(0, 11)(pon(new T.Mesh(new T.SphereGeometry(0.075, 14, 10), h.material(color(p.color))))); m.position.copy(V(p.en)); }
      const moviles = d.moviles.map(m => {
        const g = new T.Group(); pon(g);
        const parte = (geo, c, x = 0, y = 0, z = 0) => { const q = new T.Mesh(geo, h.material(OBJ[c])); q.position.set(x * k, y * k, z * k); g.add(q); };
        if (m.tipo === 'dron') { parte(new T.BoxGeometry(0.5 * k, 0.18 * k, 0.32 * k), 'auto'); parte(new T.SphereGeometry(0.1 * k, 10, 8), 'aceroOsc', 0.26); for (const a of [-1, 1]) for (const b of [-1, 1]) parte(new T.CylinderGeometry(0.27 * k, 0.27 * k, 0.05 * k, 14), 'aceroOsc', a * 0.38, 0.12, b * 0.38); }
        else if (m.tipo === 'auto') { parte(new T.BoxGeometry(0.95 * k, 0.24 * k, 0.46 * k), 'auto', 0, 0.26); parte(new T.BoxGeometry(0.5 * k, 0.24 * k, 0.4 * k), 'ventana', -0.05, 0.48); for (const a of [-0.28, 0.28]) { const q = new T.Mesh(new T.CylinderGeometry(0.13 * k, 0.13 * k, 0.5 * k, 12), h.material(OBJ.aceroOsc)); q.rotation.x = Math.PI / 2; q.position.set(a * k, 0.15 * k, 0); g.add(q); } }
        else parte(new T.SphereGeometry(m.tipo === 'gota' ? 0.05 : 0.065, 10, 8), m.tipo);
        return g;
      });
      const rot = rotulos(d), els = rot.map(r => h.etiqueta(V(r.en), r.texto, VAR[r.color] ? { color: r.color } : {}));
      // Antes de cada cuadro (también al girar con el dedo) los rótulos se separan en la pantalla y pasan delante de todo.
      const guia = pon(new T.Mesh(new T.SphereGeometry(0.001, 4, 3), h.material(tinta))); guia.frustumCulled = false;
      guia.onBeforeRender = (ren, esce, cam) => {
        const W = ren.domElement.clientWidth, H = ren.domElement.clientHeight; if (!W) return;
        const inv = grupo.matrixWorld.clone().invert();
        const pos = separar(rot.map((r, i) => { const v = V(r.en).applyMatrix4(grupo.matrixWorld).project(cam); return { x: (v.x + 1) / 2 * W + r.px[0], y: (1 - v.y) / 2 * H + r.px[1], w: els[i].offsetWidth, h: els[i].offsetHeight }; }), W, H);
        pos.forEach(([x, y], i) => h.moverEtiqueta(els[i], new T.Vector3(x / W * 2 - 1, 1 - y / H * 2, 0.5).unproject(cam).applyMatrix4(inv)));
      };
      grupo.userData.moviles = moviles; SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    mover(T, grupo, d) {
      const q = grupo.userData.moviles; if (!q) return false;
      d.moviles.forEach((m, i) => { q[i].position.set(...aEsc(d, m.en)); q[i].rotation.set(0, m.giro || 0, m.sube || 0); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'geo-analitica-3d', dibujar, alt, montar, girar, forma, mallas, separar, escenario, OBJ, VAR };
});
