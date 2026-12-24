/*
 * Pieza «trig-dandelin-3d» (Mesa 5, 17 dic 2026; docs/3d.md): el cono doble como el haz de luz de una lámpara puesta en
 * el vértice, cortado por una pizarra (el plano). La mancha de luz sobre la pizarra es la cónica. Dentro del haz, las
 * esferas de Dandelin tocan la pizarra en los focos; el punto P recorre la curva dejando su huella, con sus distancias a
 * los focos (o a la directriz) y, a un costado, dos columnas que siempre igualan: PF₁ + PF₂ con 2a en la elipse,
 * PF₁ + 2a con PF₂ en la hipérbola y PF con PD en la parábola. Todo lo calcula nucleo/dandelin3d.js (regla 1); la pieza
 * solo lo dibuja. Girar no cambia la figura.
 *
 * datos = { caso, d, t, vista?, alt?, colores? }   (los de Dandelin3D.escena)
 *
 * Colores (regla 4, los de la unidad): la curva y P en rojo (c-h); PF₁ y su foco en turquesa (c-i); PF₂, PD, el foco F₂
 * y la directriz de la parábola en verde (c-d); 2a en naranja (c-o). El haz es luz cálida tenue y la pizarra un gris
 * lila: tonos de la escena, lejos de los colores de las variables. Los nombres van como rótulos HTML de su color.
 * datos.colores (opcional, 24 dic 2026) cambia esos colores sin tocar los de omisión: { 'c-d': 'c-o', 'c-o': 'c-f' }
 * pinta de naranja lo que iba en verde y de violeta lo que iba en naranja; directriz: 'tinta' deja la directriz de la
 * parábola en tinta. Así cada unidad pasa la tabla de su teoría (trigonometria.conicas la usa).
 * La lámpara del vértice es de prueba (data-prueba en el respaldo): una bolita con su halo, armada con código.
 *
 * Respaldo (dibujar): el cono, la pizarra, las esferas, la curva, P y las columnas, proyectados desde datos.vista. Se usa
 * mientras carga three.js, sin WebGL 2, en Node (pruebas) y en las miniaturas de la colección.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const D = nodo ? require('../../dandelin3d.js') : root.Dandelin3D;
  const api = fabrica(Kit, D);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, D) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  // El color que pide la mesa para una ficha (datos.colores) o, si no pide nada, el de omisión; y el de la directriz.
  const tok = (d, c) => (d && d.colores && d.colores[c]) || c;
  const tokDir = d => (d && d.colores && d.colores.directriz) || tok(d, 'c-d');
  const vistaDe = d => d.vista || { giro: -58, inclinacion: 16 };
  const escDe = d => D.escena({ caso: d.caso, d: d.d, t: d.t });
  const f = (x, n = 2) => D.f(x, n);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Dónde van las columnas: a la derecha de lo que importa, tal como se ve desde la vista inicial (a lo largo de R, el eje
  // que en esa vista apunta a la derecha de la pantalla), apoyadas en el piso del encuadre.
  function columnas(e, vista) {
    const E = e.encuadre, a = rad(vista.giro), R = [Math.cos(a), 0, Math.sin(a)], w = 0.07 * E.tam;
    const s0 = E.medio + 0.35 * w, c = E.centro;
    const pos = [0, 1].map(j => [c[0] + R[0] * (s0 + j * 1.3 * w), c[2] + R[2] * (s0 + j * 1.3 * w)]);
    const apila = l => { let y = E.base; return l.map(b => { const o = { de: y, a: y + b.alto, color: b.color, nombre: b.nombre }; y += b.alto; return o; }); };
    return { pos, R, w, base: E.base, izq: apila(e.barras.izq), der: apila(e.barras.der) };
  }

  // Qué parte de la curva (por largo) ya recorrió P: el tubo de la huella se mide por largo, no por el parámetro t.
  function huella(e) {
    const c = e.curva[0];
    if (!c || c.length < 2) return 0;
    let total = 0, hasta = 0, mejor = Infinity;
    for (let i = 1; i < c.length; i++) {
      total += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1], c[i][2] - c[i - 1][2]);
      const dP = Math.hypot(c[i][0] - e.P[0], c[i][1] - e.P[1], c[i][2] - e.P[2]);
      if (dP < mejor - 1e-12) { mejor = dP; hasta = total; }
    }
    const d0 = Math.hypot(c[0][0] - e.P[0], c[0][1] - e.P[1], c[0][2] - e.P[2]);
    if (d0 <= mejor + 1e-12 && e.t < 0.5) hasta = 0;
    return total > 0 ? hasta / total : 0;
  }

  function alt(d) {
    if (d.alt) return d.alt;
    const e = escDe(d), M = e.medidas;
    const prop = e.tipo === 'parabola' ? `PF = PD = ${f(M.PF1)}`
      : e.tipo === 'hiperbola' ? `PF₂ − PF₁ = 2a = ${f(M.dif)}` : `PF₁ + PF₂ = 2a = ${f(M.suma)}`;
    const esf = e.esferas.length === 1 ? 'Una esfera toca el plano en el foco' : e.tipo === 'circunferencia' ? 'Dos esferas tocan el plano en el centro' : 'Dos esferas tocan el plano en los focos';
    return `Cono doble cortado por un plano inclinado ${e.fi}°: ${e.nombre}, excentricidad ${f(e.e)}. ${esf}. Con P sobre la curva, ${prop}.`;
  }

  // ---------- Respaldo plano ----------
  function plano(d) {
    const e = escDe(d), v = vistaDe(d), W = 320, H = 300, c = e.encuadre.centro, E = 270 / e.encuadre.tam;
    const p2 = p => { const q = girar([p[0] - c[0], p[1] - c[1], p[2] - c[2]], v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const tg = Math.tan(rad(e.g)), aro = (y, r) => Array.from({ length: 36 }, (_, s) => p2([r * Math.cos(s / 36 * 2 * Math.PI), y, r * Math.sin(s / 36 * 2 * Math.PI)]));
    const col = columnas(e, v), hw = col.w / 2;
    const bloque = (q, b) => [p2([q[0] - col.R[0] * hw, b.de, q[1] - col.R[2] * hw]), p2([q[0] + col.R[0] * hw, b.de, q[1] + col.R[2] * hw]),
      p2([q[0] + col.R[0] * hw, b.a, q[1] + col.R[2] * hw]), p2([q[0] - col.R[0] * hw, b.a, q[1] - col.R[2] * hw])];
    return {
      W, H, e, escala: E,
      aros: [aro(-e.alto.abajo, e.alto.abajo / tg), aro(e.alto.arriba, e.alto.arriba / tg)],
      gen: [0, 90, 180, 270].map(t => [p2([e.alto.abajo / tg * Math.cos(rad(t)), -e.alto.abajo, e.alto.abajo / tg * Math.sin(rad(t))]),
        p2([-e.alto.arriba / tg * Math.cos(rad(t)), e.alto.arriba, -e.alto.arriba / tg * Math.sin(rad(t))])]),
      plano: e.plano.esquinas.map(p2),
      esferas: e.esferas.map(s => ({ c: p2(s.centro), r: s.r * E })),
      focos: e.focos.map(p2),
      curva: e.curva.map(t => t.map(p2)),
      P: p2(e.P), A: e.A.map(p2), D: e.D ? p2(e.D) : null,
      directriz: e.tipo === 'parabola' ? [p2(e.directrices[0].de), p2(e.directrices[0].a)] : null,
      vertice: p2([0, 0, 0]),
      barras: [...col.izq.map(b => ({ pts: bloque(col.pos[0], b), color: b.color })), ...col.der.map(b => ({ pts: bloque(col.pos[1], b), color: b.color }))],
    };
  }
  const n = x => Math.round(x * 10) / 10;
  const pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  const cv = c => `var(--${c}, ${VAR[c]})`;
  const linea = (a, b, c, w, extra = '') => `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
  function dibujar(d) {
    const pl = plano(d), e = pl.e, partes = [], cd = c => cv(tok(d, c)), dir = tokDir(d);
    for (const a of pl.aros) partes.push(`<polygon points="${pts(a)}" fill="#f2b84b" fill-opacity="0.12" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"/>`);
    for (const [a, b] of pl.gen) partes.push(linea(a, b, 'currentColor', 1, ' stroke-opacity="0.3"'));
    partes.push(`<polygon class="kit-pizarra" points="${pts(pl.plano)}" fill="#9d93b3" fill-opacity="0.22" stroke="var(--brand, #7f5ae0)" stroke-opacity="0.5"/>`);
    for (const s of pl.esferas) partes.push(`<circle class="kit-esfera" cx="${n(s.c[0])}" cy="${n(s.c[1])}" r="${n(s.r)}" fill="#ffffff" fill-opacity="0.35" stroke="currentColor" stroke-opacity="0.4"/>`);
    if (pl.directriz) partes.push(linea(pl.directriz[0], pl.directriz[1], dir === 'tinta' ? 'currentColor' : cv(dir), 2, ' stroke-dasharray="6 4"'));
    pl.curva.forEach(t => partes.push(`<polyline points="${pts(t)}" fill="none" stroke="${cd('c-h')}" stroke-width="3.5" stroke-linejoin="round"/>`));
    partes.push(linea(pl.P, pl.focos[0], cd('c-i'), 2.5));
    if (e.tipo === 'parabola') partes.push(linea(pl.P, pl.D, cd('c-d'), 2.5));
    else partes.push(linea(pl.P, pl.focos[1], cd('c-d'), 2.5));
    pl.focos.forEach((p, i) => partes.push(`<circle class="kit-foco" cx="${n(p[0])}" cy="${n(p[1])}" r="4.5" fill="${cd(i ? 'c-d' : 'c-i')}"/>`));
    partes.push(`<circle cx="${n(pl.P[0])}" cy="${n(pl.P[1])}" r="5.5" fill="${cd('c-h')}" stroke="var(--card, #fff)" stroke-width="1.5"/>`);
    partes.push(`<circle data-prueba="1" cx="${n(pl.vertice[0])}" cy="${n(pl.vertice[1])}" r="5" fill="#ffd27a" stroke="currentColor" stroke-opacity="0.5"/>`);
    for (const b of pl.barras) partes.push(`<polygon class="kit-barra" points="${pts(b.pts)}" fill="${cd(b.color)}"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Qué arma la escena: si no cambia, la animación de P solo mueve (docs/3d.md §6).
  const forma = d => JSON.stringify([d.caso, d.d, d.vista || null]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify(d.vista || null),
    distancia: 10.5, distMin: 6, distMax: 18,
    construir(T, grupo, d, st, h) {
      const e = escDe(d), k = 5.6 / e.encuadre.tam, c0 = e.encuadre.centro, osc = h.oscuro();
      grupo.scale.setScalar(k);
      const mundo = new T.Group(); mundo.position.set(-c0[0], -c0[1], -c0[2]); grupo.add(mundo);
      const V3 = p => new T.Vector3(p[0], p[1], p[2]);
      const enG = p => new T.Vector3(p[0] - c0[0], p[1] - c0[1], p[2] - c0[2]);   // un punto de la escena en coordenadas del grupo
      const color = c0 => { const c = tok(d, c0); return h.varCss(`--${c}`, VAR[c]); }, tinta = h.varCss('--ink', '#2d2340');
      const ct = c => tok(d, c), dir = tokDir(d), colDir = dir === 'tinta' ? tinta : h.varCss(`--${dir}`, VAR[dir]);
      const tg = Math.tan(rad(e.g));
      // El haz de luz: dos hojas abiertas, más luminosas cerca de la lámpara (color con alfa por vértice).
      const luz = new T.Color(osc ? '#ffd98a' : '#f2b13c');
      for (const [s, alto] of [[-1, e.alto.abajo], [1, e.alto.arriba]]) {
        const geo = new T.ConeGeometry(alto / tg, alto, h.SEG * 2, 8, true);
        const pos = geo.getAttribute('position'), cols = [];
        for (let i = 0; i < pos.count; i++) { const x = (alto / 2 - pos.getY(i)) / alto; cols.push(luz.r, luz.g, luz.b, Math.min(1, ((osc ? 0.42 : 0.5) * (1 - 0.72 * x) + 0.06) / 0.55)); }
        geo.setAttribute('color', new T.Float32BufferAttribute(cols, 4));
        // opacidad < 0,6: el haz no apaga los rótulos que quedan detrás (vivo3d solo atenúa tras superficies opacas)
        const hoja = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }));
        if (s > 0) hoja.rotation.x = Math.PI;
        hoja.position.y = s * alto / 2; mundo.add(hoja);
        const aro = new T.Mesh(new T.TorusGeometry(alto / tg, 0.02 / k, 6, h.SEG * 2), h.material(osc ? '#d9c79f' : '#8a7550'));
        aro.rotation.x = Math.PI / 2; aro.position.y = s * alto; mundo.add(aro);
      }
      // Generatrices tenues: dejan ver que el cono está hecho de rectas por el vértice.
      const gpos = [];
      for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); gpos.push(c * e.alto.abajo / tg, -e.alto.abajo, s * e.alto.abajo / tg, -c * e.alto.arriba / tg, e.alto.arriba, -s * e.alto.arriba / tg); }
      const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gpos, 3));
      mundo.add(new T.LineSegments(gg, new T.LineBasicMaterial({ color: new T.Color(osc ? '#d9c79f' : '#8a7550'), transparent: true, opacity: 0.35 })));
      // La lámpara del vértice (de prueba): una bolita cálida y su halo (textura de lienzo con un degradado radial).
      mundo.add(new T.Mesh(new T.SphereGeometry(0.09, h.SEG, h.SEG / 2), new T.MeshBasicMaterial({ color: new T.Color('#fff3cf') })));
      if (typeof document !== 'undefined' && !h.ahorro) {
        const lz = document.createElement('canvas'); lz.width = lz.height = 64;
        const cx = lz.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,236,180,0.95)'); gr.addColorStop(0.35, 'rgba(255,214,120,0.45)'); gr.addColorStop(1, 'rgba(255,214,120,0)');
        cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
        const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(lz), transparent: true, depthWrite: false }));
        halo.scale.setScalar(0.75); mundo.add(halo);
      }
      // La pizarra: una malla en el plano; donde cae dentro del haz se enciende (la mancha de luz es la cónica).
      const NU = 40, NV = 40, [u0, u1] = e.plano.u, [v0, v1] = e.plano.v, ppos = [], pcol = [], idx = [], paso = 1.5 * Math.max((u1 - u0) / NU, (v1 - v0) / NV);
      const pizarra = new T.Color(osc ? '#4a4160' : '#d9d3e6'), mancha = new T.Color(osc ? '#a8853a' : '#ffe08a');
      for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
        // Borde suave de la mancha (un paso de la malla de ancho): sin escalones; el tubo rojo marca el borde exacto.
        const p = D.punto(e, u0 + (u1 - u0) * i / NU, v0 + (v1 - v0) * j / NV), x = Math.max(0, Math.min(1, 0.5 + D.margen(e, p) / paso)), c = pizarra.clone().lerp(mancha, x);
        ppos.push(...p); pcol.push(c.r, c.g, c.b, 0.9 + 0.1 * x);
      }
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(ppos, 3)); pg.setAttribute('color', new T.Float32BufferAttribute(pcol, 4)); pg.setIndex(idx); pg.computeVertexNormals();
      mundo.add(new T.Mesh(pg, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.58, side: T.DoubleSide, depthWrite: false })));
      const borde = new T.BufferGeometry().setFromPoints(e.plano.esquinas.map(V3));
      mundo.add(new T.LineLoop(borde, new T.LineBasicMaterial({ color: new T.Color(h.varCss('--brand', '#7f5ae0')) })));
      const toca = [];
      // Las esferas de Dandelin: perla translúcida, con su circunferencia de contacto con el cono.
      for (const s of e.esferas) {
        const esf = new T.Mesh(new T.SphereGeometry(s.r, h.SEG, h.SEG / 2), h.material(osc ? '#b8c4ea' : '#d5def8', { transparent: true, opacity: 0.55, depthWrite: false }));
        esf.position.copy(V3(s.centro)); mundo.add(esf); toca.push(esf);
        esf.userData.dice = 'Esfera de Dandelin: toca el cono en una circunferencia y el plano en un foco.';
        const toque = new T.Mesh(new T.TorusGeometry(s.contacto.radio, 0.018 / k, 6, h.SEG * 2), h.material(tinta, { transparent: true, opacity: 0.7 }));
        toque.rotation.x = Math.PI / 2; toque.position.y = s.contacto.y; mundo.add(toque);
      }
      // Directrices: en la parábola, verde (c-d, la de PD); en la elipse y la hipérbola, tenues.
      e.directrices.forEach(dr => {
        const g = new T.BufferGeometry().setFromPoints([V3(dr.de), V3(dr.a)]);
        const l = new T.Line(g, new T.LineDashedMaterial({ color: new T.Color(e.tipo === 'parabola' ? colDir : tinta), dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: e.tipo === 'parabola' ? 1 : 0.4 }));
        l.computeLineDistances(); mundo.add(l);
      });
      // La curva: entera y tenue; encima, la huella de P (se dibuja hasta t). La otra rama de la hipérbola, entera.
      const rojo = color('c-h'), R = 0.04 / k;
      const tubos = e.curva.map((t, i) => {
        const cur = new T.CatmullRomCurve3(t.map(V3)), seg = Math.min(200, t.length);
        const fondo = new T.Mesh(new T.TubeGeometry(cur, seg, R * 0.7, 8, false), h.material(rojo, { transparent: true, opacity: 0.32, depthWrite: false }));
        mundo.add(fondo);
        if (i > 0) { const otra = new T.Mesh(new T.TubeGeometry(cur, seg, R, 8, false), h.material(rojo)); mundo.add(otra); return null; }
        const huella = new T.Mesh(new T.TubeGeometry(cur, seg, R, 8, false), h.material(rojo)); mundo.add(huella);
        return { huella, seg };
      });
      // Focos (bolitas de su color), P y los contactos de su generatriz.
      const bola = (r, c, o) => { const m = new T.Mesh(new T.SphereGeometry(r, h.SEG, h.SEG / 2), h.material(c, o)); mundo.add(m); return m; };
      e.focos.forEach((p, i) => { const b = bola(0.075 / k, color(i ? 'c-d' : 'c-i')); b.position.copy(V3(p)); toca.push(b);
        b.userData.dice = `Foco ${e.focos.length > 1 ? (i ? 'F₂' : 'F₁') : 'F'}: aquí la esfera toca el plano.`; });
      const P = bola(0.1 / k, rojo); toca.push(P);
      P.userData.dice = e.tipo === 'parabola' ? 'P: PF mide lo mismo que el tramo de generatriz hasta la circunferencia, y que PD.'
        : 'P: PF₁ = PA₁ (el tramo fino): dos tangentes desde P a la misma esfera miden igual.';
      const As = e.A.map((_, i) => bola(0.05 / k, color(i ? 'c-d' : 'c-i')));
      // Tramos: PF₁ y PF₂ (o PD) gruesos; PA₁ y PA₂ por la generatriz, finos: miden lo mismo que su PF.
      const vara = (c, r, o) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 10, 1), h.material(c, o)); mundo.add(m); return m; };
      const tramos = {
        PF1: vara(color('c-i'), 0.036 / k), PF2: vara(color('c-d'), 0.036 / k),
        PA1: vara(color('c-i'), 0.016 / k, { transparent: true, opacity: 0.85 }), PA2: e.A[1] ? vara(color('c-d'), 0.016 / k, { transparent: true, opacity: 0.85 }) : null,
      };
      // Las dos columnas: un riel claro y los bloques de color (cajas de alto 1, escaladas).
      const col = columnas(e, vistaDe(d)), riel = osc ? '#5a5068' : '#e8e0d6';
      const piso = new T.Mesh(new T.BoxGeometry(3.4 * col.w, 0.04 / k, 1.7 * col.w), h.material(riel));
      piso.position.set((col.pos[0][0] + col.pos[1][0]) / 2, col.base - 0.02 / k, (col.pos[0][1] + col.pos[1][1]) / 2);
      piso.rotation.y = -Math.atan2(col.R[2], col.R[0]); mundo.add(piso);
      const bloques = [...col.izq.map((b, i) => ({ lado: 'izq', i, color: b.color })), ...col.der.map((b, i) => ({ lado: 'der', i, color: b.color }))].map(b => {
        const m = new T.Mesh(new T.BoxGeometry(col.w, 1, col.w), h.material(color(b.color))); m.rotation.y = -Math.atan2(col.R[2], col.R[0]); mundo.add(m); return Object.assign(b, { m });
      });
      // Rótulos HTML (no hay texto dentro del 3D).
      const Rv = new T.Vector3(col.R[0], col.R[1], col.R[2]);
      const etq = {
        F: e.tipo === 'circunferencia' ? [h.etiqueta(enG(e.focos[0]).add(new T.Vector3(0, -0.3 / k, 0)), 'F₁ = F₂', { color: ct('c-i') })]
          : e.focos.map((p, i) => h.etiqueta(enG(p).add(Rv.clone().multiplyScalar((i ? 0.42 : -0.42) / k)).add(new T.Vector3(0, (i ? -0.12 : 0.12) / k, 0)), i ? 'F₂' : (e.focos.length > 1 ? 'F₁' : 'F'), { color: ct(i ? 'c-d' : 'c-i') })),
        P: h.etiqueta(enG(e.P), 'P', { color: ct('c-h'), letra: true }),
        ec: h.etiqueta(enG([e.encuadre.x0, e.encuadre.y1, 0]).add(new T.Vector3(0, 0.1 / k, 0)), e.ecuacion, { color: ct('c-h') }),
        barras: bloques.map(b => h.etiqueta(enG([0, 0, 0]), (b.lado === 'izq' ? col.izq : col.der)[b.i].nombre, { color: ct(b.color) })),
      };
      if (e.tipo === 'parabola') h.etiqueta(enG(e.directrices[0].a), 'directriz', dir === 'tinta' ? {} : { color: dir });
      grupo.userData.vivos = { tubos, P, As, tramos, bloques, etq, enG, k, Rv };
      SPEC.mover(T, grupo, d, st, h);
      bloques.forEach(b => { toca.push(b.m); b.m.userData.dice = e.tipo === 'parabola' ? 'Las columnas: PF y PD crecen y se achican juntas.'
        : e.tipo === 'hiperbola' ? 'Las columnas: PF₁ + 2a siempre llega a la altura de PF₂.' : 'Las columnas: PF₁ + PF₂ siempre llega a 2a.'; });
      return { aria: alt(d), tocables: toca };
    },
    tocar: o => (o && o.userData && o.userData.dice) || '',
    forma: d => forma(d),
    mover(T, grupo, d, st, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const e = escDe(d), V3 = p => new T.Vector3(p[0], p[1], p[2]);
      q.P.position.copy(V3(e.P));
      e.A.forEach((a, i) => { if (q.As[i]) q.As[i].position.copy(V3(a)); });
      const poner = (m, a, b) => {
        if (!m) return;
        const A = V3(a), B = V3(b), v = new T.Vector3().subVectors(B, A), L = v.length();
        m.visible = L > 1e-4; if (!m.visible) return;
        m.position.copy(A).addScaledVector(v, 0.5); m.scale.set(1, L, 1);
        m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
      };
      poner(q.tramos.PF1, e.P, e.focos[0]);
      poner(q.tramos.PF2, e.P, e.tipo === 'parabola' ? e.D : e.focos[1]);
      poner(q.tramos.PA1, e.P, e.A[0]);
      poner(q.tramos.PA2, e.P, e.A[1] || e.P);
      // La huella: el tubo se dibuja hasta t (cada tramo del tubo son 8 caras × 6 índices).
      const tb = q.tubos[0];
      if (tb) tb.huella.geometry.setDrawRange(0, Math.max(1, Math.round(tb.seg * huella(e))) * 8 * 6);
      const col = columnas(e, vistaDe(d));
      for (const b of q.bloques) {
        const x = (b.lado === 'izq' ? col.izq : col.der)[b.i], q0 = col.pos[b.lado === 'izq' ? 0 : 1], alto = Math.max(1e-3, x.a - x.de);
        b.m.scale.y = alto; b.m.position.set(q0[0], (x.de + x.a) / 2, q0[1]); b.m.visible = x.a - x.de > 1e-4;
      }
      h.moverEtiqueta(q.etq.P, q.enG(e.P).add(q.Rv.clone().multiplyScalar(0.36 / q.k)).add(new T.Vector3(0, 0.22 / q.k, 0)));
      q.etq.barras.forEach((el, i) => {
        const b = q.bloques[i], x = (b.lado === 'izq' ? col.izq : col.der)[b.i];
        const q0 = col.pos[b.lado === 'izq' ? 0 : 1], sg = (b.lado === 'izq' ? -1 : 1) * 0.5 / q.k;
        h.moverEtiqueta(el, q.enG([q0[0] + col.R[0] * sg, (x.de + x.a) / 2, q0[1] + col.R[2] * sg]));
      });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'trig-dandelin-3d', dibujar, alt, montar, plano, girar, forma, columnas, huella };
});
