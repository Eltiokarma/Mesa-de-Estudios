/*
 * Pieza «geo-congruencia-3d» (Mesa 8, 22 dic 2026; docs/3d.md): una pieza triangular suelta sobre el hueco de su gemela
 * reflejada, en un vitral, un piso de mayólica, el techo de una maqueta o una colcha de retazos.
 * No calcula nada (regla 1): recibe la escena de nucleo/congruencia3d.js (Congruencia3D.escena) y la dibuja.
 *
 * datos = { ...Congruencia3D.escena(valores), alt? }
 * Colores: cateto menor naranja, cateto mayor turquesa, hipotenusa en tinta y ángulos en carmín, como en la unidad. Los
 * materiales van en otros tonos. Los objetos son de prueba, armados con código. Los rótulos se separan antes de cada
 * cuadro, también al girar con el dedo.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c' }, TINTA = '#2d2340';
  // a: la cara buena; b: el revés; canto: el grosor; otra: las piezas vecinas; piso: el fondo del hueco.
  const PIEL = {
    vidrio: { a: '#e9c46a', b: '#e9c46a', canto: '#d3ad55', otra: '#8fbcd6', piso: '#fbfaf5', linea: '#a7b2bd', opaco: 0.62, vista: { giro: -28, inclinacion: 8 }, distancia: 8.8 },
    mayolica: { a: '#f7f5ef', b: '#c98a68', canto: '#c98a68', otra: '#a9bdd6', piso: '#d8d3ca', linea: '#8f8a84', vista: { giro: -20, inclinacion: 50 }, distancia: 8.9 },
    techo: { a: '#b5695a', b: '#e2cfae', canto: '#d3bd97', otra: '#b5695a', piso: '#fbf8f0', linea: '#a9a49c', vista: { giro: -50, inclinacion: 24 }, distancia: 9.9 },
    tela: { a: '#e9b9c0', b: '#f6eeea', canto: '#eadcd8', otra: '#f0dcae', piso: '#fbf8f0', linea: '#a9a49c', vista: { giro: -18, inclinacion: 48 }, distancia: 8.5 },
  };
  const LUGAR = { vidrio: 'Un vitral en su atril, al que le falta un vidrio', mayolica: 'Un piso de mosaico al que le falta una pieza', techo: 'El techo de una maqueta al que le falta media cara', tela: 'Una colcha de retazos a la que le falta uno' };
  const piel = d => PIEL[d.escena] || PIEL.vidrio;
  const medida = x => (Math.abs(x - Math.round(x)) < 1e-9 ? `${Math.round(x)} cm` : `≈ ${Kit.formatear(x, 1)} cm`);
  // Las medidas que se escriben: las de los lados que el motor no calla (d.callados; en la tela, el borde largo va con «?»).
  const calla = (d, q) => (d.callados || []).includes(q);
  const alt = d => d.alt || `${LUGAR[d.escena]}. La pieza suelta es igual a su vecina: ${(d.callados || []).length ? `sus bordes cortos miden ${d.lados.filter((x, q) => !calla(d, q)).map(medida).join(' y ')}` : `mide ${d.lados.map(medida).join(', ')}`}; con giro de ${d.giro}° y volteo de ${d.volteo}°, ${d.pieza.calza ? 'calza en el hueco' : 'no calza en el hueco'}.`;
  function girar(p, giro, inc) {
    const a = (giro || 0) * Math.PI / 180, b = (inc || 0) * Math.PI / 180, x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const aMundo = (f, p) => [0, 1, 2].map(i => f.o[i] + f.u[i] * p[0] + f.v[i] * p[1] + f.n[i] * (p[2] || 0));

  // Rótulos: las medidas (o «?» en el lado que se calla), por fuera de cada lado de la pieza suelta; los dos ángulos, dentro de la gemela.
  function rotulos(d) {
    const V = d.pieza.vertices, C = [0, 1, 2].map(i => (V[0][i] + V[1][i] + V[2][i]) / 3), H = d.marcos.hueco, out = [];
    [[0, 1, 'c-o'], [0, 2, 'c-i'], [1, 2, null]].forEach(([i, j, color], q) => {
      const m = [0, 1, 2].map(e => (V[i][e] + V[j][e]) / 2), l = Math.hypot(...m.map((x, e) => x - C[e])) || 1;
      const p = m.map((x, e) => x + (x - C[e]) / l * 0.3);
      out.push({ en: aMundo(H, [p[0], p[1], Math.max(p[2], d.grosor + 0.14)]), texto: calla(d, q) ? '?' : medida(d.lados[q]), color });
    });
    const G = d.gemela;
    [[1, 0, 2], [2, 0, 1]].forEach(([p, a, b], q) => {
      const uni = r => { const w = [G[r][0] - G[p][0], G[r][1] - G[p][1]], l = Math.hypot(...w); return w.map(x => x / l); }, x = uni(a), y = uni(b);
      const s = [x[0] + y[0], x[1] + y[1]], l = Math.hypot(...s), r = 0.42 / Math.sin(d.angulos[q] * Math.PI / 360) * 0.62 + 0.12;
      out.push({ en: aMundo(d.marcos.gemela, [G[p][0] + s[0] / l * r, G[p][1] + s[1] / l * r, d.grosor + 0.05]), texto: `${d.angulos[q]}°`, color: 'c-h' });
    });
    return out;
  }
  // Baja los rótulos que se pisan (cajas con centro x, y, ancho w y alto h); devuelve la nueva y de cada uno.
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[a].y - cajas[b].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 2 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 1);
        if (j === undefined) break;
        y[i] = y[j] + (cajas[j].h + c.h) / 2 + 2;
      }
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const W = 320, H = 280, E = 44, P = piel(d), v = P.vista, H3 = d.marcos.hueco, G3 = d.marcos.gemela;
    const p2 = q => { const g = girar(q, v.giro, v.inclinacion); return [W / 2 + g[0] * E, H / 2 - g[1] * E]; };
    const pol = (pts, fill, o) => `<polygon data-prueba="1" points="${pts.map(p => p2(p).map(n1).join(',')).join(' ')}" fill="${fill}"${o ? ` fill-opacity="${o}"` : ''} stroke="${TINTA}" stroke-opacity="0.35" stroke-width="0.8"/>`;
    const lin = (a, b, c, w) => { const [x1, y1] = p2(a), [x2, y2] = p2(b); return `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
    const bordes = (pts, w) => lin(pts[0], pts[1], `var(--c-o, ${VAR['c-o']})`, w) + lin(pts[0], pts[2], `var(--c-i, ${VAR['c-i']})`, w) + lin(pts[1], pts[2], TINTA, w);
    const hueco = d.hueco.map(p => aMundo(H3, p)), gem = d.gemela.map(p => aMundo(G3, p)), sue = d.pieza.vertices.map(p => aMundo(H3, p));
    const vecinas = d.escena === 'techo' ? '' : [-1, 1].map(s => { const m = Math.abs(d.hueco[1][0]), M = d.hueco[2][1]; return pol([[s * m, 0], [s * m, M], [0, M]].map(p => aMundo(H3, p)), P.otra); }).join('');
    const cuad = d.cuadricula.map(([a, b]) => lin(aMundo(H3, a), aMundo(H3, b), P.linea, 0.7)).join('');
    const rot = rotulos(d).map(r => { const [x, y] = p2(r.en); return { r, x: Math.max(30, Math.min(W - 30, x)), y: Math.max(14, Math.min(H - 8, y)), w: r.texto.length * 7.5, h: 14 }; }), ys = separar(rot);
    const textos = rot.map((q, i) => `<text x="${n1(q.x)}" y="${n1(ys[i])}" text-anchor="middle" font-size="13" font-weight="700" fill="${q.r.color ? `var(--${q.r.color}, ${VAR[q.r.color]})` : 'currentColor'}">${esc(q.r.texto)}</text>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${vecinas}${pol(hueco, P.piso)}${cuad}${pol(gem, P.a)}${pol(sue, d.pieza.cara === 'abajo' ? P.b : P.a, 0.85)}${bordes(sue, 3.5)}${textos}</svg>`;
  }

  // ---------- En vivo ----------
  const forma = d => JSON.stringify([d.tipo, d.k]);
  const encoge = (P, f) => { const c = [0, 1].map(i => (P[0][i] + P[1][i] + P[2][i]) / 3); return P.map(p => [c[0] + (p[0] - c[0]) * f, c[1] + (p[1] - c[1]) * f]); };
  const redondo = (x, y, r, n) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(2 * Math.PI * i / n), y + r * Math.sin(2 * Math.PI * i / n)]);
  const caja = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  // Dibujo de la cara buena ('a') o del revés ('b') de un triángulo [recto, menor, mayor]: capas de polígonos.
  function adorno(escena, V, cara) {
    const m = V[1][0] - V[0][0], M = V[2][1] - V[0][1], [x0, y0] = V[0];
    const faja = (a, b, r) => [[x0 + m * r, y0 + M * a], [x0 + m * (1 - a - r), y0 + M * a], [x0 + m * (1 - b - r), y0 + M * b], [x0 + m * r, y0 + M * b]];
    if (escena === 'tela' && cara === 'a') {
      const p = [], paso = 0.36; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = 0.22 + i * paso + (j % 2) * paso / 2, y = 0.2 + j * paso; if (x / Math.abs(m) + y / M < 0.86) p.push(redondo(x0 + Math.sign(m) * x, y0 + y, 0.065, 10)); }
      return [{ color: '#a34a68', p }];
    }
    if (escena === 'mayolica') {
      if (cara === 'b') return [{ color: '#a96e50', p: [0.08, 0.22, 0.36, 0.5, 0.64].map(a => faja(a, a + 0.05, 0.05)) }];
      const c = [x0 + m / 3, y0 + M / 3];
      return [{ color: '#4a6fa5', p: [encoge(V, 0.78)] }, { color: '#f7f5ef', p: [encoge(V, 0.62)] }, { color: '#4a6fa5', p: [redondo(c[0], c[1], 0.2, 18)] }, { color: '#e7c34a', p: [redondo(c[0], c[1], 0.09, 12)] }];
    }
    if (escena === 'techo' && cara === 'a') return [{ color: '#8e4a3e', p: [0.12, 0.26, 0.4, 0.54, 0.68, 0.82].map(a => faja(a, a + 0.018, 0)) }];
    if (escena === 'vidrio') return [{ color: '#ffffff', p: [[0.2, 0.26], [0.32, 0.345]].map(([a, b]) => [[x0 + m * a, y0 + M * 0.1], [x0 + m * b, y0 + M * 0.1], [x0 + m * (b - 0.12), y0 + M * 0.42], [x0 + m * (a - 0.12), y0 + M * 0.42]]) }];
    return [];
  }

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => piel(d).vista,
    clave: d => d.tipo,
    distancia: d => piel(d).distancia,
    construir(T, grupo, d, e, h) {
      const P = piel(d), t = d.grosor, V3 = p => new T.Vector3(...p), col = c => h.varCss(`--${c}`, VAR[c]), [m, M] = [Math.abs(d.hueco[1][0]), d.hueco[2][1]];
      const figura = p => { const s = new T.Shape(); p.forEach((q, i) => (i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1]))); s.closePath(); return s; };
      const mate = (c, o) => h.material(c, Object.assign({ side: T.DoubleSide }, o || {}));
      const lamina = (g, polis, n, c, o) => { const x = new T.Mesh(new T.ShapeGeometry(polis.map(figura)), mate(c, o)); x.position.z = n; g.add(x); return x; };
      const losa = (g, polis, n, alto, c, o) => { const x = new T.Mesh(new T.ExtrudeGeometry(polis.map(figura), { depth: alto, bevelEnabled: false }), mate(c, o)); x.position.z = n; g.add(x); return x; };
      const cubo = (g, x, y, z, a, b, c, color) => { const q = new T.Mesh(new T.BoxGeometry(a, b, c), h.material(color)); q.position.set(x, y, z); g.add(q); return q; };
      const plano = f => { const g = new T.Group(); g.matrixAutoUpdate = false; g.matrix.makeBasis(V3(f.u), V3(f.v), V3(f.n)).setPosition(V3(f.o)); grupo.add(g); return g; };
      const bordes = (g, V, n, r) => [[0, 1, col('c-o')], [0, 2, col('c-i')], [1, 2, TINTA]].map(([i, j, c]) => { const b = h.barra(V3([...V[i], n]), V3([...V[j], n]), r, c); g.add(b); return b; });
      const transp = P.opaco ? { transparent: true, opacity: P.opaco, depthWrite: false } : undefined;
      // Una pieza de grosor t con su cara buena hacia +n y su revés hacia −n; centrada en n = c.
      const tableta = (g, V, c, reves) => {
        const W = encoge(V, 0.985), x = losa(g, [W], c - t / 2, t, P.canto, transp); x.renderOrder = transp ? 3 : 0;
        if (!transp) { lamina(g, [W], c + t / 2 + 0.003, P.a); if (reves) lamina(g, [W], c - t / 2 - 0.003, P.b); }
        adorno(d.escena, V, 'a').forEach((q, i) => { lamina(g, q.p, c + t / 2 + 0.007 + i * 0.004, q.color, transp && { transparent: true, opacity: 0.6 }).renderOrder = transp ? 4 : 0; });
        if (reves) adorno(d.escena, V, 'b').forEach((q, i) => { lamina(g, q.p, c - t / 2 - 0.007 - i * 0.004, q.color, transp && { transparent: true, opacity: 0.6 }).renderOrder = transp ? 4 : 0; });
      };
      const H = plano(d.marcos.hueco), G = d.escena === 'techo' ? plano(d.marcos.gemela) : H;

      // El fondo del hueco, con sus cuadraditos de 1 cm.
      const fondo = lamina(H, [d.hueco], 0.004, P.piso, d.escena === 'vidrio' ? { side: T.FrontSide } : undefined);
      const pts = []; d.cuadricula.forEach(([a, b]) => pts.push(...a, 0.009, ...b, 0.009));
      const gq = new T.BufferGeometry(); gq.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      H.add(new T.LineSegments(gq, new T.LineBasicMaterial({ color: new T.Color(P.linea) })));
      const orilla = bordes(H, d.hueco, t, 0.03);
      // La gemela, ya puesta, con los arcos de sus dos ángulos agudos.
      tableta(G, d.gemela, t / 2, false); 
      [[1, 0, 2], [2, 0, 1]].forEach(([p, a, b], q) => {
        const g = d.gemela, ang = r => Math.atan2(g[r][1] - g[p][1], g[r][0] - g[p][0]); let a0 = ang(a), dif = ang(b) - a0;
        while (dif > Math.PI) dif -= 2 * Math.PI; while (dif < -Math.PI) dif += 2 * Math.PI; if (dif < 0) { a0 += dif; dif = -dif; }
        const x = new T.Mesh(new T.TorusGeometry(q ? 0.62 : 0.46, 0.022, 6, 16, dif), h.material(col('c-h'))); x.rotation.z = a0; x.position.set(g[p][0], g[p][1], t + 0.03); G.add(x);
      });

      // El lugar.
      const esq = [-1, 1].map(s => encoge([[s * m, M], [0, M], [s * m, 0]], 0.985)), marco = (a, b) => [caja(-m - b, -b, m + b, -a), caja(-m - b, M + a, m + b, M + b), caja(-m - b, -a, -m - a, M + a), caja(m + a, -a, m + b, M + a)];
      if (d.escena === 'tela') {
        cubo(H, 0, M / 2, -0.24, 2 * m + 1.5, M + 1.3, 0.2, '#cfae85');
        cubo(H, 0, M / 2, -0.07, 2 * m + 0.92, M + 0.92, 0.13, '#f1ece4');
        losa(H, esq, 0, t, P.otra); losa(H, marco(0.02, 0.4), 0, t, '#8795b5');
        const punt = []; for (let x = -m; x < m; x += 0.2) punt.push(caja(x, -0.22, x + 0.11, -0.19), caja(x, M + 0.19, x + 0.11, M + 0.22)); for (let y = 0; y < M; y += 0.2) punt.push(caja(-m - 0.22, y, -m - 0.19, y + 0.11), caja(m + 0.19, y, m + 0.22, y + 0.11));
        lamina(H, punt, t + 0.006, '#f6f1e8');
      } else if (d.escena === 'mayolica') {
        cubo(H, 0, M / 2, -0.14, 2 * m + 1.6, M + 1.6, 0.26, '#a9a39b');
        losa(H, esq, 0, t, P.otra);
        const w = 0.62, g = 0.05, fila = []; for (const y of [-w - g, M + g]) { const n = Math.max(2, Math.round((2 * m + 2 * w) / 1.1)), a = (2 * m + 2 * w + 2 * g) / n; for (let i = 0; i < n; i++) fila.push(caja(-m - w - g + i * a + (i ? g / 2 : 0), y, -m - w - g + (i + 1) * a - g / 2, y + w)); }
        for (const x of [-m - w - g, m + g]) for (const i of [0, 1]) fila.push(caja(x, i * M / 2 + (i ? g / 2 : 0), x + w, (i + 1) * M / 2 - (i ? 0 : g / 2)));
        losa(H, fila, 0, t, '#f1ede4');
        lamina(H, fila.map(q => { const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2, r = 0.16; return [[cx - r, cy], [cx, cy - r], [cx + r, cy], [cx, cy + r]]; }), t + 0.005, '#9db4cf');
      } else if (d.escena === 'vidrio') {
        // El respaldo claro y el fondo del hueco solo se pintan de frente: desde atrás, el vitral deja ver la pieza.
        lamina(H, [caja(-m - 0.3, -0.3, m + 0.3, M + 0.3)], -0.004, '#fdfcf8', { side: T.FrontSide });
        losa(H, esq, 0, t, P.otra, { transparent: true, opacity: 0.7, depthWrite: false }).renderOrder = 3;
        losa(H, marco(0.02, 0.34), -0.12, 0.34, '#8a6a4f');
        // El atril: dos patas por detrás y la mesa.
        const f = d.marcos.hueco, suelo = aMundo(f, [0, -0.34, -0.12])[1] - 0.02;
        for (const s of [-1, 1]) { const a = aMundo(f, [s * m * 0.75, M * 0.86, -0.14]), z = a[2] - 1.5; grupo.add(h.barra(V3(a), V3([a[0], suelo, z]), 0.07, '#6b5747')); }
        cubo(grupo, 0, suelo - 0.08, -0.55, 2 * m + 2, 0.16, 3.6, '#cfae85');
        cubo(grupo, 0, suelo + 0.08, aMundo(f, [0, -0.34, 0.2])[2] + 0.05, 2 * m + 0.9, 0.16, 0.12, '#6b5747');
      } else {
        const y = d.marcos.hueco.o[1], alto = 1.15, b = m;
        cubo(grupo, 0, y - alto / 2 - 0.02, 0, 2 * b - 0.3, alto, 2 * b - 0.3, '#efe3cf');
        cubo(grupo, 0, y - alto - 0.08, 0, 2 * b + 1.3, 0.12, 2 * b + 1.3, '#c3d0b2');
        cubo(grupo, 0, y - 0.02, 0, 2 * b, 0.05, 2 * b, '#d3bd97');
        cubo(grupo, -0.45, y - alto + 0.4, b - 0.15, 0.5, 0.8, 0.05, '#7b5a45');
        for (const [x, z, a, c] of [[0.75, b - 0.15, 0.55, 0.05], [b - 0.15, 0.7, 0.05, 0.55], [b - 0.15, -0.7, 0.05, 0.55]]) { cubo(grupo, x, y - alto / 2 + 0.05, z, a, 0.42, c, '#8fbcd6'); }
        // Las otras caras: el fondo de cartulina y sus mitades ya pegadas.
        const { u, v, n } = d.marcos.hueco, cara = q => { const c = Math.cos(q * Math.PI / 2), s = Math.sin(q * Math.PI / 2), g = p => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; const o = d.marcos.hueco.o; return plano({ o: [g([o[0], 0, o[2]])[0], o[1], g([o[0], 0, o[2]])[2]], u: g(u), v: g(v), n: g(n) }); };
        for (const q of [1, 2]) { const g = cara(q), Z = [[-m, 0], [m, 0], [0, M]]; losa(g, [Z], 0, t, P.a); for (const s of [-1, 1]) adorno('techo', [[0, 0], [s * m, 0], [0, M]], 'a').forEach(k => lamina(g, k.p, t + 0.006, k.color)); }
        for (const [g, s] of [[H, 1], [G, -1]]) { const Z = [[0, 0], [s * m, 0], [0, M]]; losa(g, [Z], 0, t, P.a); adorno('techo', Z, 'a').forEach(k => lamina(g, k.p, t + 0.006, k.color)); }
      }

      // La pieza suelta: afuera gira en el plano; adentro se voltea sobre su eje, paralelo al cateto mayor.
      const fuera = new T.Group(), dentro = new T.Group(); fuera.add(dentro); H.add(fuera);
      const R = d.pieza.rel.map(p => [p[0], p[1]]);
      tableta(dentro, R, 0, true); bordes(dentro, R, 0, 0.055);
      const eje = h.barra(V3([0, -M / 3 - 0.45, 0]), V3([0, 2 * M / 3 + 0.1, 0]), 0.024, '#716579'); dentro.add(eje);
      const rs = rotulos(d).map(r => ({ pos: V3(r.en), el: h.etiqueta(V3(r.en), r.texto, r.color ? { color: r.color } : {}) }));
      const guia = fondo; guia.frustumCulled = false;
      const nH = V3(d.marcos.hueco.n), oH = V3(d.marcos.hueco.o);
      const deFrente = cam => grupo.localToWorld(oH.clone().add(nH)).sub(grupo.localToWorld(oH.clone())).dot(cam.position.clone().sub(grupo.localToWorld(oH.clone()))) > 0;
      guia.onBeforeRender = (r, es, camara) => {
        const W = r.domElement.clientWidth, A = r.domElement.clientHeight; if (!W || !A) return;
        const nd = [], cs = rs.map((q, i) => { const w = q.el.offsetWidth, a = q.el.offsetHeight, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(A - a / 2 - 2, (1 - v.y) / 2 * A)), w, h: a }; });
        separar(cs).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(rs[i].el, rs[i].pos); return; }
          nd[i].y = 1 - 2 * y / A; if (deFrente(camara)) nd[i].z = 0.9;   // corrido: por delante de la figura
          h.moverEtiqueta(rs[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = { fuera, dentro, orilla, rs, eje };
      SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      q.fuera.position.set(...d.pieza.centro); q.fuera.rotation.z = d.giro * Math.PI / 180; q.dentro.rotation.y = d.volteo * Math.PI / 180;
      q.orilla.forEach(o => { o.visible = !d.pieza.calza; }); q.eje.visible = !d.pieza.calza;
      rotulos(d).forEach((r, i) => q.rs[i].pos.set(...r.en));
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'geo-congruencia-3d', dibujar, alt, montar, girar, forma, rotulos, separar, adorno, medida, PIEL, VAR };
});
