/*
 * Pieza «ari-fracciones-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): una parte de otra parte en cuatro objetos con
 * volumen. No calcula (regla 1): dónde está cada trozo, el nivel del agua y la pelota salen de nucleo/fracciones3d.js.
 * datos = { caso, escena, vista, distancia, centro, celdas: [{ nivel 0|1|2, tipo 'caja'|'cuna', … }], tanque, bola, topes,
 *           etiquetas: [{ id, en, texto, color, ver }], alt }
 * Naranja (c-o): lo que se toma al final. Carmín (c-h): lo que queda. Los objetos son de prueba, armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-h': '#c02a5c' };
  const OBJ = { masa: '#e6cfa0', crema: '#fbf3e6', crema1: '#f0d9bd', queso: '#f1dc93', queso1: '#e3c26c', madera: '#b99a78', plato: '#dfe5ea', patas: '#7d6450',
    piso: '#cfc7bb', pasto: '#9fb08d', agua: '#6fa9d6', vidrio: '#b9d0de', acero: '#8a949e', poste: '#a9b3bd', raya: '#6a625a', maceta: '#b98c78', hoja: '#7f9a72', loza: '#8fa9bf' };
  const K = 0.8;
  const cen = d => d.centro || [0, 0, 0];
  const aEsc = (d, p) => p.map((x, i) => (x - cen(d)[i]) * K);
  const vistaDe = d => d.vista || { giro: -24, inclinacion: 20 };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una parte de otra parte, en 3D.';
  // Escenario fijo: cajas y cilindros [forma, centro, tamaño, material]. Primer plano y fondo de cada lugar.
  function escenario(d) {
    if (d.caso === 'torta') return [['caja', [0, -0.2, 0], [6, 0.16, 4.4], 'madera'], ['caja', [0, -0.06, 0], [3.9, 0.1, 2.9], 'plato'],
      ['cil', [2.45, 0.15, -1.4], [0.3, 0.55], 'loza'], ['caja', [2.5, -0.08, 0.7], [0.12, 0.05, 1.5], 'acero'], ['caja', [2.5, -0.07, 1.6], [0.16, 0.09, 0.7], 'patas']];
    if (d.caso === 'queso') return [['caja', [0, -0.2, 0], [6, 0.16, 4.8], 'madera'], ['cil', [0, -0.06, 0], [1.95, 0.1], 'patas'],
      ['cil', [2.4, 0.45, -1.5], [0.32, 1.15], 'loza'], ['cil', [2.4, 1.2, -1.5], [0.12, 0.4], 'loza']];
    if (d.caso === 'tanque') return [['caja', [0, -0.08, 0], [6, 0.12, 4], 'piso'], ['cil', [-2.6, 0.3, -1.3], [0.3, 0.6], 'maceta'], ['bola', [-2.6, 0.95, -1.3], [0.5], 'hoja'],
      ['cil', [-2.25, 1.55, 0], [0.06, 3.1], 'acero'], ['caja', [-1.75, 3.1, 0], [1.1, 0.12, 0.12], 'acero'], ['caja', [0, 0.1, 0], [0.75, 0.12, 0.12], 'acero']];
    return [['caja', [0.7, -0.08, 0], [7, 0.12, 3.6], 'pasto'], ['caja', [0.7, -0.015, 0], [6, 0.02, 1.3], 'piso'], ['cil', [-2.5, 0.25, -1.3], [0.28, 0.5], 'maceta'], ['bola', [-2.5, 0.85, -1.3], [0.48], 'hoja'],
      ['caja', [3.3, 0.45, -1.35], [1.3, 0.1, 0.45], 'madera'], ['caja', [2.8, 0.2, -1.35], [0.1, 0.4, 0.4], 'patas'], ['caja', [3.8, 0.2, -1.35], [0.1, 0.4, 0.4], 'patas']];
  }
  const colorCelda = c => (c.nivel === 2 ? null : c.tipo === 'caja' ? OBJ[c.nivel ? 'crema1' : 'crema'] : OBJ[c.nivel ? 'queso1' : 'queso']);

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const esq = (en, tam) => [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [en[0] + x * tam[0] / 2, en[1] + y * tam[1] / 2, en[2] + z * tam[2] / 2])));
  function puntosCuna(c) {
    const out = [];
    for (const y of [-c.alto / 2, c.alto / 2]) { out.push([c.en[0], c.en[1] + y, c.en[2]]); for (let i = 0; i <= 6; i++) { const a = c.a0 + (c.a1 - c.a0) * i / 6; out.push([c.en[0] + c.r * Math.cos(a), c.en[1] + y, c.en[2] + c.r * Math.sin(a)]); } }
    return out;
  }
  function dibujar(d) {
    const v = vistaDe(d), W = 320, HH = 280, E = 50, p3 = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const q = p3(p); return [W / 2 + q[0] * E, HH / 2 - q[1] * E]; };
    const casco = l => {
      const Q = l.map(p2).sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const media = L => { const o = []; for (const p of L) { while (o.length > 1 && x(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } return o.slice(0, -1); };
      return media(Q).concat(media(Q.slice().reverse())).map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    };
    const F = [], pol = (l, relleno, clase, op = 1) => F.push({ z: p3(l.reduce((s, p) => s.map((x, i) => x + p[i] / l.length), [0, 0, 0]))[2], s: `<polygon class="${clase}" points="${casco(l)}" fill="${relleno}" fill-opacity="${op}" stroke="currentColor" stroke-opacity="0.5" stroke-width="1"/>` });
    const O = `var(--c-o, ${VAR['c-o']})`;
    for (const c of d.celdas || []) pol(c.tipo === 'caja' ? esq(c.en, c.tam) : puntosCuna(c), colorCelda(c) || O, `kit-trozo n${c.nivel}`);
    if (d.tanque) for (const [s, niv, col] of [[-1, d.tanque.n1, OBJ.agua], [1, d.tanque.n2, O]]) {
      const T = d.tanque, x = s * T.x;
      if (niv > 1e-6) pol(esq([x, niv * T.alto / 2, 0], [T.lado, niv * T.alto, T.lado]), col, 'kit-agua');
      pol(esq([x, T.alto / 2, 0], [T.lado, T.alto, T.lado]), OBJ.vidrio, 'kit-tanque', 0.2);
    }
    for (const p of d.topes || []) pol(esq([p.x, p.y / 2, -0.35], [0.2, p.y, 0.06]), p.nivel === 2 ? O : OBJ.poste, 'kit-tope');
    F.sort((a, b) => a.z - b.z);
    if (d.rastro) F.push({ s: `<polyline points="${d.rastro.map(q => p2(q).map(n).join(',')).join(' ')}" fill="none" stroke="${O}" stroke-width="1.5" stroke-dasharray="3 3"/>` });
    if (d.bola) { const [x, y] = p2([d.bola.en[0], d.bola.en[1] + d.bola.radio, 0]); F.push({ s: `<circle class="kit-bola" cx="${n(x)}" cy="${n(y)}" r="${n(d.bola.radio * K * E)}" fill="${O}"/>` }); }
    const base = escenario(d)[0], suelo = `<polygon points="${casco(esq(base[1], base[2]))}" fill="${OBJ[base[3]]}"/>`;
    const tx = d.etiquetas.filter(e => e.ver).map(e => { const [x, y] = p2(e.en); return `<text x="${n(Math.max(62, Math.min(W - 62, x)))}" y="${n(Math.max(14, Math.min(HH - 6, y)))}" text-anchor="middle" font-size="12" font-weight="700" fill="${e.color ? `var(--${e.color}, ${VAR[e.color]})` : 'currentColor'}">${esc(e.texto)}</text>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${HH}" width="${W}" height="${HH}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" data-prueba="1" font-family="inherit">${suelo}${F.map(x => x.s).join('')}${tx.join('')}</svg>`;
  }
  const forma = d => d.escena;
  const mallas = d => escenario(d).length + (d.celdas || []).reduce((s, c) => s + (c.tipo === 'caja' ? 2 : 1), 0) + (d.tanque ? 6 : 0) + (d.bola ? 1 + d.topes.length * 2 : 0);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d), vista: d => vistaDe(d),
    clave: d => d.caso, distancia: d => d.distancia || 9,
    construir(T, grupo, d, e, h) {
      const V = p => new T.Vector3(...aEsc(d, p)), O = h.varCss('--c-o', VAR['c-o']);
      const malla = (geo, c, en, o, padre) => { const m = new T.Mesh(geo, h.material(c, o)); if (en) m.position.copy(en); (padre || grupo).add(m); return m; };
      const cajaG = t => new T.BoxGeometry(...t.map(x => x * K));
      for (const [f, en, t, c] of escenario(d)) malla(f === 'caja' ? cajaG(t) : f === 'cil' ? new T.CylinderGeometry(t[0] * K, t[0] * K, t[1] * K, h.SEG) : new T.SphereGeometry(t[0] * K, h.SEG, h.SEG / 2), OBJ[c], V(en));
      const borde = new T.LineBasicMaterial({ color: new T.Color(OBJ.raya) });
      const trozos = (d.celdas || []).map(c => {
        const g = new T.Group(); grupo.add(g);
        if (c.tipo === 'caja') {
          const [x, y, z] = c.tam, g1 = 0.03;
          malla(cajaG([x - g1, y * 0.75, z - g1]), c.nivel === 2 ? O : OBJ.masa, new T.Vector3(0, -y * 0.125 * K, 0), null, g);
          malla(cajaG([x - g1, y * 0.25, z - g1]), colorCelda(c) || O, new T.Vector3(0, y * 0.375 * K, 0), null, g);
          g.add(new T.LineSegments(new T.EdgesGeometry(cajaG([x - g1, y, z - g1])), borde.clone()));
        } else {
          const s = new T.Shape(), N = Math.max(4, Math.round(h.SEG * (c.a1 - c.a0) / 4)), r = c.r * K; s.moveTo(0, 0);
          for (let i = 0; i <= N; i++) { const a = -(c.a0 + (c.a1 - c.a0) * i / N); s.lineTo(r * Math.cos(a), r * Math.sin(a)); }
          const geo = new T.ExtrudeGeometry(s, { depth: (c.alto - 0.02) * K, bevelEnabled: false });
          geo.rotateX(-Math.PI / 2); geo.translate(0, -(c.alto - 0.02) * K / 2, 0);
          malla(geo, colorCelda(c) || O, null, null, g); g.add(new T.LineSegments(new T.EdgesGeometry(geo, 25), borde.clone()));
        }
        return g;
      });
      let aguas = null, bola = null;
      if (d.tanque) {
        const t = d.tanque, a = t.lado - 0.08;
        aguas = [[-1, OBJ.agua], [1, O]].map(([s, c]) => { const m = malla(cajaG([a, 1, a]), c, V([s * t.x, 0, 0])); m.userData.s = s; return m; });
        const L = [];
        for (const s of [-1, 1]) {
          const caja = cajaG([t.lado, t.alto, t.lado]), en = V([s * t.x, t.alto / 2, 0]);
          const m = malla(caja, OBJ.vidrio, en, { transparent: true, opacity: 0.16, depthWrite: false }); m.renderOrder = 5;
          const l = new T.LineSegments(new T.EdgesGeometry(caja), borde.clone()); l.position.copy(en); grupo.add(l);
          // Una raya alrededor por cada parte de la primera fracción: el tanque entero sigue marcado.
          for (let i = 1; i < t.b; i++) { const y = i * t.alto / t.b, r = t.lado / 2 + 0.01, q = [[-r, -r], [r, -r], [r, r], [-r, r]]; q.forEach((p, j) => { const w = q[(j + 1) % 4]; L.push(V([s * t.x + p[0], y, p[1]]), V([s * t.x + w[0], y, w[1]])); }); }
        }
        grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(L), borde.clone()));
        aguas.push(malla(new T.CylinderGeometry(0.05 * K, 0.05 * K, 1, 10), OBJ.agua, V([-1.25, 0, 0])), malla(cajaG([0.8, 0.14, 0.14]), O, V([0, 0.1, 0])));
      }
      if (d.bola) {
        for (const p of d.topes) {
          malla(cajaG([0.2, p.y, 0.06]), p.nivel === 2 ? O : OBJ.poste, V([p.x, p.y / 2, -0.35]));
          malla(cajaG([0.7, 0.05, 0.06]), p.nivel === 2 ? O : OBJ.raya, V([p.x, p.y, -0.35]));
        }
        const L = [], [t0, t1, t2] = d.topes;   // rayas: el entero en b partes en el 1.er poste; la altura p en d partes en el 2.º
        for (const [q, alto, k] of [[t0, t0.y, t1.b], [t1, t1.y, t2.b]]) for (let i = 1; i < k; i++) L.push(V([q.x - 0.22, alto * i / k, -0.31]), V([q.x + 0.22, alto * i / k, -0.31]));
        grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(L), borde.clone()));
        // El recorrido, punteado: a cada altura le toca su arco.
        grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(d.rastro.slice(0, 72).map(V)), new T.LineBasicMaterial({ color: new T.Color(O) })));
        bola = malla(new T.SphereGeometry(d.bola.radio * K, h.SEG, h.SEG / 2), O);
      }
      const etq = d.etiquetas.map(q => h.etiqueta(V(q.en), q.texto, q.color ? { color: q.color } : {}));
      grupo.userData.vivos = { trozos, aguas, bola, etq };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = p => new T.Vector3(...aEsc(d, p));
      (d.celdas || []).forEach((c, i) => q.trozos[i].position.copy(V(c.en)));
      if (d.tanque) {
        const t = d.tanque;
        [t.n1, t.n2].forEach((niv, i) => { const m = q.aguas[i]; m.visible = niv > 1e-4; m.scale.y = Math.max(1e-4, niv * t.alto); m.position.copy(V([m.userData.s * t.x, niv * t.alto / 2, 0])); });
        const y0 = t.n1 * t.alto, L = 3.05 - y0; q.aguas[2].visible = t.chorro; q.aguas[2].scale.y = L * K; q.aguas[2].position.copy(V([-1.25, y0 + L / 2, 0])); q.aguas[3].visible = t.pasa;
      }
      if (d.bola) q.bola.position.copy(V([d.bola.en[0], d.bola.en[1] + d.bola.radio, 0]));
      d.etiquetas.forEach((x, i) => { const el = q.etq[i]; el.style.visibility = x.ver ? '' : 'hidden'; h.moverEtiqueta(el, V(x.en), x.texto); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'ari-fracciones-3d', dibujar, alt, montar, girar, forma, mallas, OBJ, VAR };
});
