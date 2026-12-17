/*
 * Pieza «rm-taller-3d» (Mesa 5, 17 dic 2026; docs/3d.md): el taller de los cubos. Una mesa de trabajo de madera con su
 * plancha de corte cuadriculada, y encima lo que se pliega, rueda, se corta o se abre: un desarrollo que se cierra en
 * cubo, un dado que rueda dejando su huella, un cubo pintado que se separa en cubitos, un cubo que suelta la capa que se
 * ve y una caja que abre una tapa para que el camino de la hormiga quede recto.
 *
 * Afirmación de la figura: cada cara, cubito, baldosa y tramo está donde dice el motor nucleo/espacial3d.js (regla 1);
 * la mesa de la unidad le pasa las posiciones ya calculadas para el avance t de ese cuadro. La pieza no cuenta nada.
 * Girar no cambia la figura.
 *
 * Ejes (los del motor): x a la derecha, y hacia el fondo, z hacia arriba (z = 0 es la plancha).
 * datos = {
 *   marco:    { mn: [x, y, z], mx: [x, y, z] }   lo que debe caber en el cuadro (fijo mientras dura la animación)
 *   caras:    [{ p: [4 puntos], tono }]          caras sueltas (desarrollo, caja); tono: 'papel', 'o', 'i', 'h', 'o2', 'i2'…
 *   vidrio:   true                               las caras son de acrílico (se ve a través: el camino de la hormiga)
 *   cubitos:  [{ c: [x, y, z], tono?, caras?: [6 tonos −x, +x, −y, +y, −z, +z], tenue? }]   cubitos de lado 0,94
 *   dado:     { centro, matriz (3 × 3, filas), puntos: { derecha, izquierda, atras, frente, arriba, abajo } }
 *   baldosas: [{ p: [x, y], tono, ver }]          casillas de la plancha teñidas (la huella del dado)
 *   tramos:   [{ de, a, color, fino? }]           caminos (barras) del color de su variable
 *   marcas:   [{ p, texto, color?, ver? }]        rótulos HTML (h.etiqueta) en puntos de la escena
 *   hormiga:  [x, y, z]                           dónde está la hormiga (de prueba, armada con código)
 *   vista, alt
 * }
 * Respaldo (dibujar): proyección de las mismas caras, de atrás hacia adelante (los objetos de prueba llevan data-prueba).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, root);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, root) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const LETRA = { o: 'c-o', i: 'c-i', h: 'c-h', d: 'c-d', f: 'c-f' };
  const vistaDe = d => d.vista || { giro: -28, inclinacion: 30 };
  const lista = x => (Array.isArray(x) ? x : []);
  const NORMAL = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]];
  const LADO = ['izquierda', 'derecha', 'frente', 'atras', 'abajo', 'arriba'];
  // Ejes de cada cara (u, v), para los puntos del dado y las esquinas.
  const EJES = [[[0, -1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, -1, 0]]];
  const Q = 0.26;
  const PUNTOS = {
    1: [[0, 0]], 2: [[-Q, Q], [Q, -Q]], 3: [[-Q, Q], [0, 0], [Q, -Q]], 4: [[-Q, -Q], [-Q, Q], [Q, -Q], [Q, Q]],
    5: [[-Q, -Q], [-Q, Q], [0, 0], [Q, -Q], [Q, Q]], 6: [[-Q, -Q], [-Q, 0], [-Q, Q], [Q, -Q], [Q, 0], [Q, Q]],
  };
  const LADO_CUBITO = 0.94;

  // ---------- Geometría común (respaldo y 3D) ----------
  const centroDe = d => { const m = d.marco || { mn: [0, 0, 0], mx: [1, 1, 1] }; return m.mn.map((v, i) => (v + m.mx[i]) / 2); };
  const ladoDe = d => { const m = d.marco || { mn: [0, 0, 0], mx: [1, 1, 1] }; return Math.max(1, ...m.mx.map((v, i) => v - m.mn[i])); };
  // Las esquinas de la cara k de un cubo de centro c y lado s, en orden alrededor.
  function esquinasCara(c, k, s) {
    const [u, v] = EJES[k], n = NORMAL[k], h = s / 2;
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => c.map((x, i) => x + h * (n[i] + a * u[i] + b * v[i])));
  }
  const aplicar = (M, v) => [0, 1, 2].map(i => M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]);
  // Las seis caras del dado ya giradas, con los puntos de cada una.
  function carasDado(dd) {
    const M = dd.matriz, c = dd.centro;
    return NORMAL.map((n, k) => {
      const loc = esquinasCara([0, 0, 0], k, 1), val = (dd.puntos || {})[LADO[k]] || 0, [u, v] = EJES[k];
      const pts = (PUNTOS[val] || []).map(([a, b]) => [0, 1, 2].map(i => n[i] * 0.5 + a * u[i] + b * v[i]));
      const mundo = p => aplicar(M, p).map((x, i) => x + c[i]);
      return { k, valor: val, normal: aplicar(M, n), p: loc.map(mundo), puntos: pts.map(mundo) };
    });
  }
  // Todo lo que se pinta como polígono: caras, caras de cubitos, dado y baldosas.
  function poligonos(d) {
    const out = [];
    for (const b of lista(d.baldosas)) if (b.ver !== false) out.push({ tipo: 'baldosa', tono: b.tono, p: [[b.p[0] + 0.06, b.p[1] + 0.06, 0.01], [b.p[0] + 0.94, b.p[1] + 0.06, 0.01], [b.p[0] + 0.94, b.p[1] + 0.94, 0.01], [b.p[0] + 0.06, b.p[1] + 0.94, 0.01]] });
    for (const c of lista(d.caras)) out.push({ tipo: 'cara', tono: c.tono || 'papel', p: c.p });
    for (const q of lista(d.cubitos)) for (let k = 0; k < 6; k++) out.push({ tipo: 'cubito', tono: (q.caras && q.caras[k]) || q.tono || 'papel', tenue: !!q.tenue, p: esquinasCara(q.c, k, LADO_CUBITO), n: NORMAL[k] });
    if (d.dado) for (const c of carasDado(d.dado)) out.push({ tipo: 'dado', tono: 'dado', p: c.p, n: c.normal, puntos: c.puntos, valor: c.valor });
    return out;
  }
  function alt(d) { return d.alt || 'Una mesa de trabajo con cubos que se pliegan, ruedan o se cortan. Se gira con el dedo.'; }

  // ---------- Respaldo plano ----------
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const W = 320, H = 260;
  function plano(d) {
    const v = vistaDe(d), cc = centroDe(d), E = Math.min(48, 190 / ladoDe(d));
    const t3 = p => [p[0] - cc[0], p[2] - cc[2], -(p[1] - cc[1])];
    const pr = p => { const q = girar(t3(p), v.giro, v.inclinacion); return { x: W / 2 + q[0] * E, y: H / 2 - q[1] * E, z: q[2] }; };
    const mira = n => girar([n[0], n[2], -n[1]], v.giro, v.inclinacion)[2] > 1e-9;
    const pols = [];
    for (const g of poligonos(d)) {
      if (g.n && !mira(g.n)) continue;                    // caras de cubitos y del dado que no miran a la cámara
      const ps = g.p.map(pr);
      pols.push({ tipo: g.tipo, tono: g.tono, tenue: g.tenue, ps, z: ps.reduce((a, q) => a + q.z, 0) / ps.length + (g.tipo === 'baldosa' ? -100 : 0),
        puntos: lista(g.puntos).map(pr), valor: g.valor });
    }
    pols.sort((a, b) => a.z - b.z);
    return { W, H, E, pols, tramos: lista(d.tramos).map(t => ({ de: pr(t.de), a: pr(t.a), color: t.color, fino: t.fino })),
      marcas: lista(d.marcas).filter(m => m.ver !== false).map(m => Object.assign({ en: pr(m.p) }, m)), hormiga: d.hormiga ? pr(d.hormiga) : null };
  }
  const papelCss = 'var(--card, #fffaf6)';
  function rellenoCss(t) {
    if (t === 'papel' || !t) return `fill="color-mix(in srgb, #e9dcc8 70%, ${papelCss})"`;
    if (t === 'dado') return `fill="${papelCss}"`;
    const fuerte = t.length === 1, v = LETRA[t[0]] || 'c-o';
    return `fill="color-mix(in srgb, var(--${v}, ${VAR[v]}) ${fuerte ? 80 : 40}%, ${papelCss})"`;
  }
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const pl = plano(d), n = x => Math.round(x * 100) / 100, pts = ps => ps.map(p => `${n(p.x)},${n(p.y)}`).join(' ');
    const partes = pl.pols.map(g => `<polygon class="kit-${g.tipo}" points="${pts(g.ps)}" ${rellenoCss(g.tono)}${g.tenue ? ' fill-opacity="0.18"' : g.tipo === 'cara' && d.vidrio ? ' fill-opacity="0.45"' : ''} stroke="currentColor" stroke-width="${g.tipo === 'baldosa' ? 0 : 1}" stroke-opacity="${g.tenue ? 0.2 : 0.7}" stroke-linejoin="round"/>`
      + g.puntos.map(p => `<circle class="kit-punto" cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(1.4, 0.08 * pl.E))}" fill="currentColor"/>`).join(''));
    const tramos = pl.tramos.map(t => `<line class="kit-tramo" x1="${n(t.de.x)}" y1="${n(t.de.y)}" x2="${n(t.a.x)}" y2="${n(t.a.y)}" stroke="${t.color ? `var(--${t.color}, ${VAR[t.color]})` : 'currentColor'}" stroke-width="${t.fino ? 1.5 : 4}" stroke-linecap="round"${t.fino ? ' stroke-dasharray="4 3"' : ''}/>`).join('');
    const marcas = pl.marcas.map(m => `<text x="${n(m.en.x)}" y="${n(m.en.y - 6)}" text-anchor="middle" font-size="13" font-weight="700" fill="${m.color ? `var(--${m.color}, ${VAR[m.color]})` : 'currentColor'}">${esc(m.texto)}</text>`).join('');
    const hor = pl.hormiga ? `<circle class="kit-hormiga" data-prueba="1" cx="${n(pl.hormiga.x)}" cy="${n(pl.hormiga.y)}" r="3.5" fill="currentColor"/>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit"><g class="kit-cuerpos">${partes}</g><g class="kit-tramos">${tramos}</g>${hor}<g class="kit-marcas">${marcas}</g></svg>`;
  }

  // ---------- En vivo ----------
  // Qué objetos arma la escena: si no cambia, la animación solo mueve (docs/3d.md §6).
  const forma = d => JSON.stringify([d.marco, !!d.vidrio, lista(d.caras).map(c => c.tono), lista(d.cubitos).map(c => [c.tono || '', (c.caras || []).join(''), c.tenue ? 1 : 0].join('|')),
    !!d.dado, lista(d.baldosas).map(b => b.tono), lista(d.tramos).map(t => (t.color || '') + (t.fino ? 'f' : '')), lista(d.marcas).map(m => m.color || ''), !!d.hormiga]);

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.vista || null, d.marco]),
    distancia: 9.6, distMin: 4.5, distMax: 16,
    forma: d => forma(d),
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), cc = centroDe(d), m = d.marco;
      const radio = Math.hypot(...m.mx.map((v, i) => v - m.mn[i])) / 2;
      const escala = Math.min(2.7 / Math.max(0.8, radio), 4.4 / ladoDe(d));
      grupo.scale.setScalar(escala);
      const t3 = p => new T.Vector3(p[0] - cc[0], p[2] - cc[2], -(p[1] - cc[1]));
      const tinta = h.varCss('--ink', '#2d2340');
      const varCol = v => h.varCss(`--${v}`, VAR[v]);
      const PAPEL = osc ? '#d9cfe3' : '#f2e6d3', FONDO = osc ? '#2a2135' : '#fffaf6';
      const colorTono = t => {
        if (!t || t === 'papel') return new T.Color(PAPEL);
        if (t === 'dado') return new T.Color(osc ? '#efe9f4' : '#fffdf8');
        const c = new T.Color(varCol(LETRA[t[0]] || 'c-o'));
        return t.length === 1 ? c : c.lerp(new T.Color(PAPEL), 0.55);
      };
      // El mundo: la mesa de madera y la plancha de corte cuadriculada (tonos de la cáscara, nunca de variable).
      const margen = 0.55, x0 = Math.min(m.mn[0], 0) - margen, x1 = m.mx[0] + margen, y0 = Math.min(m.mn[1], 0) - margen, y1 = m.mx[1] + margen;
      const madera = new T.Mesh(new T.BoxGeometry(x1 - x0 + 3.2, 0.32, y1 - y0 + 2.6), h.material(osc ? '#54465c' : '#d9c2a2'));
      madera.position.copy(t3([(x0 + x1) / 2 + 0.3, (y0 + y1) / 2 - 0.2, -0.2])); grupo.add(madera);
      const plancha = new T.Mesh(new T.BoxGeometry(x1 - x0, 0.05, y1 - y0), h.material(osc ? '#35445a' : '#6c7e96'));
      plancha.position.copy(t3([(x0 + x1) / 2, (y0 + y1) / 2, -0.03])); grupo.add(plancha);
      const rejilla = [];
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) rejilla.push(...t3([x, y0, 0.002]).toArray(), ...t3([x, y1, 0.002]).toArray());
      for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) rejilla.push(...t3([x0, y, 0.002]).toArray(), ...t3([x1, y, 0.002]).toArray());
      // La regla (de prueba) delante de la plancha, con sus marcas de medio cubito.
      const largoR = Math.max(2, Math.floor(x1 - x0 - 0.6)), rx0 = x0 + 0.3, ry = y0 - 0.55;
      const regla = new T.Mesh(new T.BoxGeometry(largoR + 0.3, 0.05, 0.42), h.material(osc ? '#cfc4b4' : '#f4ead6'));
      regla.position.copy(t3([rx0 + largoR / 2, ry, -0.01])); grupo.add(regla);
      for (let i = 0; i <= 2 * largoR; i++) rejilla.push(...t3([rx0 + 0.15 + i / 2, ry + 0.21, 0.03]).toArray(), ...t3([rx0 + 0.15 + i / 2, ry + (i % 2 ? 0.1 : 0), 0.03]).toArray());
      const gr = new T.BufferGeometry(); gr.setAttribute('position', new T.Float32BufferAttribute(rejilla, 3));
      grupo.add(new T.LineSegments(gr, new T.LineBasicMaterial({ color: new T.Color(osc ? '#7d8da2' : '#a3b2c6'), transparent: true, opacity: 0.85 })));
      // El lápiz (de prueba) a la derecha: cuerpo de seis caras, madera tallada y punta de grafito.
      if (!h.ahorro) {
        const lapiz = new T.Group(), L = Math.min(2.6, y1 - y0);
        const cuerpo = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, L, 6), h.material(osc ? '#8a7f99' : '#5f5470'));
        const talla = new T.Mesh(new T.CylinderGeometry(0, 0.08, 0.26, 6), h.material('#e2c9a0'));
        const mina = new T.Mesh(new T.CylinderGeometry(0, 0.026, 0.08, 6), h.material('#2d2340'));
        talla.position.y = L / 2 + 0.13; mina.position.y = L / 2 + 0.23;
        lapiz.add(cuerpo, talla, mina);
        lapiz.rotation.set(Math.PI / 2, 0, -0.35);
        lapiz.position.copy(t3([x1 + 0.55, (y0 + y1) / 2, 0.06])); grupo.add(lapiz);
      }
      const V = {};
      // Polígonos que cambian de lugar en cada cuadro: una malla con colores por vértice y sus bordes.
      const mallaQuads = (n, opaco, alfa = 0.16) => {
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 18), 3));
        geo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 18), 3));
        const mat = h.material('#ffffff', Object.assign({ vertexColors: true, side: T.DoubleSide }, opaco ? {} : { transparent: true, opacity: alfa, depthWrite: false }));
        const malla = new T.Mesh(geo, mat);
        const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 24), 3));
        const bordes = new T.LineSegments(lg, new T.LineBasicMaterial(opaco ? { color: new T.Color(tinta) } : { color: new T.Color(tinta), transparent: true, opacity: Math.min(0.7, alfa + 0.02) }));
        grupo.add(malla); grupo.add(bordes);
        return { malla, bordes };
      };
      const llenar = (M, quads) => {
        const pos = M.malla.geometry.attributes.position.array, col = M.malla.geometry.attributes.color.array, lin = M.bordes.geometry.attributes.position.array;
        quads.forEach((q, i) => {
          const p = q.p.map(t3), c = q.color;
          [0, 1, 2, 0, 2, 3].forEach((j, s) => { pos.set([p[j].x, p[j].y, p[j].z], (i * 6 + s) * 3); col.set([c.r, c.g, c.b], (i * 6 + s) * 3); });
          for (let s = 0; s < 4; s++) { const a = p[s], b = p[(s + 1) % 4]; lin.set([a.x, a.y, a.z, b.x, b.y, b.z], (i * 4 + s) * 6); }
        });
        M.malla.geometry.attributes.position.needsUpdate = true; M.malla.geometry.attributes.color.needsUpdate = true;
        M.malla.geometry.computeVertexNormals(); M.malla.geometry.computeBoundingSphere();
        M.bordes.geometry.attributes.position.needsUpdate = true; M.bordes.geometry.computeBoundingSphere();
      };
      V.llenar = llenar;
      const nCaras = lista(d.caras).length;
      if (nCaras) V.caras = d.vidrio ? mallaQuads(nCaras, false, 0.42) : mallaQuads(nCaras, true);   // vidrio: la caja de acrílico deja ver el camino
      const cubos = lista(d.cubitos);
      const nFuertes = cubos.filter(q => !q.tenue).length * 6, nTenues = cubos.filter(q => q.tenue).length * 6;
      if (nFuertes) V.fuertes = mallaQuads(nFuertes, true);
      if (nTenues) V.tenues = mallaQuads(nTenues, false);
      V.colorTono = colorTono;
      // Baldosas (la huella): una malla plana con sus colores.
      if (lista(d.baldosas).length) {
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(d.baldosas.length * 18), 3));
        geo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(d.baldosas.length * 18), 3));
        V.baldosas = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
        grupo.add(V.baldosas);
      }
      // El dado: cuerpo y puntos armados una vez en sus propios ejes; en cada cuadro solo se gira y se traslada.
      if (d.dado) {
        const g = new T.Group(), Qm = p => new T.Vector3(p[0], p[2], -p[1]);
        const cuerpo = new T.Mesh(new T.BoxGeometry(0.98, 0.98, 0.98), h.material(colorTono('dado').getStyle()));
        g.add(cuerpo);
        const NS = Math.max(10, h.SEG / 2), pos = [];
        NORMAL.forEach((n, k) => {
          const [u, v] = EJES[k], val = d.dado.puntos[LADO[k]];
          for (const [a, b] of PUNTOS[val] || []) {
            const c = Qm([0, 1, 2].map(i => n[i] * 0.495 + a * u[i] + b * v[i])), U = Qm(u), W2 = Qm(v);
            for (let s = 0; s < NS; s++) {
              const a0 = 2 * Math.PI * s / NS, a1 = 2 * Math.PI * (s + 1) / NS;
              const q0 = c.clone().addScaledVector(U, 0.085 * Math.cos(a0)).addScaledVector(W2, 0.085 * Math.sin(a0));
              const q1 = c.clone().addScaledVector(U, 0.085 * Math.cos(a1)).addScaledVector(W2, 0.085 * Math.sin(a1));
              pos.push(c.x, c.y, c.z, q0.x, q0.y, q0.z, q1.x, q1.y, q1.z);
            }
          }
        });
        const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        g.add(new T.Mesh(pg, new T.MeshBasicMaterial({ color: new T.Color(tinta), side: T.DoubleSide })));
        g.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(0.98, 0.98, 0.98)), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.5 })));
        grupo.add(g); V.dado = g;
      }
      // Tramos: cilindros de radio fijo en pantalla, que se estiran en cada cuadro; una bolita en cada punta.
      V.tramos = lista(d.tramos).map(t => {
        const col = t.color ? varCol(t.color) : tinta, r = (t.fino ? 0.016 : 0.045) / escala;
        const barra = new T.Mesh(new T.CylinderGeometry(r, r, 1, Math.max(8, h.SEG / 2)), t.fino ? new T.MeshBasicMaterial({ color: new T.Color(col), transparent: true, opacity: 0.6 }) : h.material(col));
        const bola = t.fino ? null : new T.Mesh(new T.SphereGeometry(r * 1.25, Math.max(8, h.SEG / 2), 8), h.material(col));
        grupo.add(barra); if (bola) grupo.add(bola);
        return { barra, bola };
      });
      // La hormiga (de prueba): tres bolitas oscuras en fila.
      if (d.hormiga) {
        const g = new T.Group(), mat = h.material(osc ? '#1d1626' : '#2d2340');
        [[-0.07, 0.035], [0, 0.03], [0.08, 0.045]].forEach(([x, r]) => { const b = new T.Mesh(new T.SphereGeometry(r / Math.min(1, escala / 1.4), 10, 8), mat); b.position.set(x / Math.min(1, escala / 1.4), 0, 0); g.add(b); });
        grupo.add(g); V.hormiga = g;
      }
      V.marcas = lista(d.marcas).map(mk => h.etiqueta(t3(mk.p), mk.texto, mk.color ? { color: mk.color } : {}));
      V.t3 = t3;
      grupo.userData.vivos = V;
      SPEC.mover(T, grupo, d, e, h);
      return { aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const V = grupo.userData.vivos;
      if (!V) return false;
      const t3 = V.t3;
      if (V.caras) V.llenar(V.caras, lista(d.caras).map(c => ({ p: c.p, color: V.colorTono(c.tono) })));
      if (V.fuertes || V.tenues) {
        const f = [], t = [];
        for (const q of lista(d.cubitos)) for (let k = 0; k < 6; k++) (q.tenue ? t : f).push({ p: esquinasCara(q.c, k, LADO_CUBITO), color: V.colorTono((q.caras && q.caras[k]) || q.tono) });
        if (V.fuertes) V.llenar(V.fuertes, f);
        if (V.tenues) V.llenar(V.tenues, t);
      }
      if (V.baldosas) {
        const pos = V.baldosas.geometry.attributes.position.array, col = V.baldosas.geometry.attributes.color.array;
        d.baldosas.forEach((b, i) => {
          const s = b.ver === false ? 0 : 0.44, cx = b.p[0] + 0.5, cy = b.p[1] + 0.5;
          const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => t3([cx + a * s, cy + c * s, 0.012]));
          const c = V.colorTono(b.tono);
          [0, 1, 2, 0, 2, 3].forEach((j, k) => { pos.set([q[j].x, q[j].y, q[j].z], (i * 6 + k) * 3); col.set([c.r, c.g, c.b], (i * 6 + k) * 3); });
        });
        V.baldosas.geometry.attributes.position.needsUpdate = true; V.baldosas.geometry.attributes.color.needsUpdate = true; V.baldosas.geometry.computeBoundingSphere();
      }
      if (V.dado) {
        const M = d.dado.matriz;
        // De ejes del motor a ejes de three: (x, y, z) → (x, z, −y). El giro en three es Q · M · Qᵀ.
        const R = [[M[0][0], M[0][2], -M[0][1]], [M[2][0], M[2][2], -M[2][1]], [-M[1][0], -M[1][2], M[1][1]]];
        const m4 = new T.Matrix4().set(R[0][0], R[0][1], R[0][2], 0, R[1][0], R[1][1], R[1][2], 0, R[2][0], R[2][1], R[2][2], 0, 0, 0, 0, 1);
        V.dado.quaternion.setFromRotationMatrix(m4);
        V.dado.position.copy(t3(d.dado.centro));
      }
      const arriba = new T.Vector3(0, 1, 0);
      lista(d.tramos).forEach((t, i) => {
        const o = V.tramos[i]; if (!o) return;
        const a = t3(t.de), b = t3(t.a), v = new T.Vector3().subVectors(b, a), L = v.length();
        o.barra.visible = L > 1e-6;
        if (L > 1e-6) { o.barra.position.copy(a).addScaledVector(v, 0.5); o.barra.quaternion.setFromUnitVectors(arriba, v.normalize()); o.barra.scale.set(1, L, 1); }
        if (o.bola) o.bola.position.copy(b);
      });
      if (V.hormiga && d.hormiga) V.hormiga.position.copy(t3(d.hormiga));
      lista(d.marcas).forEach((mk, i) => {
        const el = V.marcas[i]; if (!el) return;
        h.moverEtiqueta(el, t3(mk.p), mk.texto);
        el.style.visibility = mk.ver === false ? 'hidden' : '';
      });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'rm-taller-3d', dibujar, alt, montar, plano, poligonos, carasDado, forma };
});
