/*
 * Pieza «geo-objetos-simetria-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): un objeto real en su lugar (mariposa,
 * flor en maceta, ventilador de techo, cubo de madera, cántaro de dos asas o silla) y una copia naranja que sale de él
 * y hace un movimiento: se refleja en un plano, gira alrededor de un eje o cruza el centro. Si la copia calza, el objeto
 * la tapa y no sobra naranja; si algo sobresale, no es una simetría. No decide nada (regla 1): el objeto, el movimiento y
 * si calza los da nucleo/simetria3d.js.
 *
 * datos = los de Simetria3D.escena(val).datos: { caso, mov, ang, s, si, llego, vista, matriz (3×3 por columnas), normal, eje,
 *          P, imagen, alt }
 * Colores: el plano verde (c-d), el eje rosado (c-h), el centro morado (c-f), la copia y P′ naranja (c-o), P turquesa (c-i).
 * Los objetos son de prueba (data-prueba en el respaldo), armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, nodo ? require('../../simetria3d.js') : root.Simetria3D);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, S) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const OBJ = {
    ala: '#5b9fe0', ala2: '#8cc4ee', cuerpo: '#3b3440', borde: '#2c2a3a', maceta: '#e0b49a', tierra: '#5a4a3e', tallo: '#8fb873', polen: '#5c4a42', petalo: '#fbe58c',
    metal: '#a7b0b8', foco: '#fff3cf', aspa: '#d9bd93', madera: '#d8b483', filo: '#5a4a3e', losa: '#f0e9da', franja: '#5b8fc4', asiento: '#9cc3dd', patas: '#d3b187', respaldo: '#9cc3dd',
    pasto: '#c5dcae', pared: '#efe5d8', muro: '#e3dccf', piso: '#d9c6ac', mesa: '#c7a67c', cielo: '#cfe5f2', marco: '#fbf8f2', alfombra: '#d8d3e2', hoja: '#a9cb90', techo: '#f3efe8',
  };
  const COLOR_MOV = { 'plano-v': 'c-d', 'plano-h': 'c-d', 'eje-v': 'c-h', 'eje-d': 'c-h', centro: 'c-f' };
  const ROT_MOV = { 'plano-v': 'plano', 'plano-h': 'plano', 'eje-v': 'eje', 'eje-d': 'eje', centro: 'centro' };
  const L = 1.72, LV = 1.42;            // medio ancho y medio alto del plano
  const vistaDe = d => d.vista || { giro: 20, inclinacion: 20 };
  const alt = d => d.alt || 'Un objeto y su copia en 3D: se gira con el dedo.';
  const mult = (M, p) => [0, 1, 2].map(i => M[0][i] * p[0] + M[1][i] * p[1] + M[2][i] * p[2]);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Esquinas del plano que se prueba.
  function cuadro(d) {
    if (d.mov === 'plano-h') return [[-L, 0, -L], [L, 0, -L], [L, 0, L], [-L, 0, L]];
    if (d.mov !== 'plano-v') return null;
    const lv = d.caso === 'flor' ? 1.19 : LV;            // en la flor, el plano termina en la mesa
    const u = [-d.normal[2], 0, d.normal[0]];
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [u[0] * a * L, b * lv, u[2] * a * L]);
  }

  // ---------- Escenario de cada caso: cajas y láminas de fondo (las paredes solo se ven de frente) ----------
  const SUELO = { mariposa: -1.0, flor: -1.21, ventilador: null, cubo: -0.86, cantaro: -1.06, silla: -1.21 };
  function escenario(d) {
    const c = d.caso, y = SUELO[c], z = -2.7;
    const pared = (x, yy, a, b, mat, dz) => ({ pared: true, en: [x, yy, z + (dz || 0)], tam: [a, b], mat });
    const caja = (en, tam, mat) => ({ en, tam, mat });
    if (c === 'mariposa') {
      const e = [caja([0, y - 0.05, 0], [6, 0.1, 5.2], 'pasto')];
      for (let i = 0; i < 7; i++) e.push(caja([-2.4 + i * 0.8, y + 0.6, -2.45], [0.36, 1.2, 0.08], 'marco'));
      e.push(caja([0, y + 0.75, -2.51], [5.6, 0.16, 0.06], 'marco'));
      return e;
    }
    if (c === 'flor') return [caja([0, y - 0.06, -0.3], [4.6, 0.12, 3.6], 'mesa'), pared(0, 0.7, 6.4, 4.2, 'pared', 0), pared(0, 1.0, 3.6, 2.6, 'marco', 0.02), pared(-0.86, 1.0, 1.6, 2.3, 'cielo', 0.04), pared(0.86, 1.0, 1.6, 2.3, 'cielo', 0.04)];
    if (c === 'ventilador') return [caja([0, 0.86, -0.2], [5.6, 0.12, 5], 'techo'), pared(0, -0.7, 5.6, 3, 'pared', 0), pared(-1.3, -0.9, 1.3, 1.5, 'marco', 0.02), pared(-1.3, -0.9, 1.1, 1.3, 'cielo', 0.04), pared(1.4, -1.2, 1.0, 2.0, 'mesa', 0.02)];
    if (c === 'cubo') return [caja([0, y - 0.06, -0.2], [4.8, 0.12, 3.8], 'muro'), pared(0, 0.7, 6.4, 3.4, 'pared', 0), caja([-1.75, y + 0.11, -1.2], [1.0, 0.2, 0.7], 'franja'), caja([-1.72, y + 0.3, -1.2], [0.86, 0.17, 0.62], 'asiento'), caja([-1.76, y + 0.46, -1.2], [0.95, 0.14, 0.66], 'petalo'), caja([1.8, y + 0.04, 0.9], [0.08, 0.08, 1.1], 'petalo')];
    if (c === 'cantaro') return [caja([0, y - 0.06, -0.2], [4.6, 0.12, 3.6], 'mesa'), caja([0, y + 0.004, 0], [1.6, 0.012, 3.5], 'alfombra'), pared(0, 0.6, 6.4, 3.6, 'pared', 0), pared(-1.7, 1.05, 1.1, 1.3, 'madera', 0.02), pared(-1.7, 1.05, 0.9, 1.1, 'hoja', 0.04)];
    return [caja([0, y - 0.05, -0.1], [5.2, 0.1, 4.8], 'piso'), caja([0, y + 0.006, 0], [3.2, 0.014, 2.8], 'alfombra'), pared(0, 0.6, 5.2, 3.7, 'pared', 0.2), pared(0, y + 0.12, 5.2, 0.24, 'marco', 0.22), pared(1.55, 1.0, 1.3, 1.5, 'marco', 0.22), pared(1.55, 1.0, 1.1, 1.3, 'cielo', 0.24)];
  }

  // ---------- Respaldo plano: contornos de las partes ----------
  function contornos(p) {
    if (p.k === 'lam') return [p.pts.concat([p.pts[0]])];
    if (p.k === 'tubo') return [p.pts];
    const aro = (c, r, n) => Array.from({ length: 25 }, (_, i) => { const a = i * Math.PI / 12, u = r[0] * Math.cos(a), w = r[1] * Math.sin(a); return n === 'z' ? [c[0] + u, c[1], c[2] + w] : n === 'x' ? [c[0] + u, c[1] + w, c[2]] : [c[0], c[1] + w, c[2] + u]; });
    if (p.k === 'cil') return [aro(p.a, [p.r, p.r], 'z'), aro(p.b, [p.r, p.r], 'z'), [p.a, p.b]];
    if (p.k === 'esf') return [aro(p.c, [p.t[0], p.t[2]], 'z'), aro(p.c, [p.t[0], p.t[1]], 'x')];
    if (p.k === 'lat') return [p.perfil.map(([r, y]) => [r, y, 0]), p.perfil.map(([r, y]) => [-r, y, 0])].concat(p.perfil.filter(q => q[0] > 0.2).map(([r, y]) => aro([0, y, 0], [r, r], 'z')));
    const a = rad(p.r || 0), e = (x, y, z) => { const u = x * p.t[0] / 2, w = z * p.t[2] / 2; return [p.c[0] + u * Math.cos(a) + w * Math.sin(a), p.c[1] + y * p.t[1] / 2, p.c[2] - u * Math.sin(a) + w * Math.cos(a)]; };
    const cara = y => [e(-1, y, -1), e(1, y, -1), e(1, y, 1), e(-1, y, 1), e(-1, y, -1)];
    return [cara(-1), cara(1)].concat([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [e(x, -1, z), e(x, 1, z)]));
  }
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const col = c => `var(--${c}, ${VAR[c]})`;
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 66, p2 = p => { const q = girar(p, v.giro, v.inclinacion); return `${n1(W / 2 + q[0] * E)},${n1(H / 2 - q[1] * E)}`; };
    const O = S.OBJETOS[d.caso], partes = [], cu = cuadro(d), c = COLOR_MOV[d.mov];
    const lineas = (f, extra) => O.partes.flatMap(contornos).map(l => `<polyline points="${l.map(p => p2(f(p))).join(' ')}" ${extra}/>`).join('');
    if (cu) partes.push(`<polygon class="kit-plano" points="${cu.map(p2).join(' ')}" fill="${col(c)}" fill-opacity="0.16" stroke="${col(c)}" stroke-width="1.6"/>`);
    partes.push(`<g class="kit-objeto" data-prueba="1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">${lineas(p => p, '')}</g>`);
    partes.push(`<g class="kit-copia" fill="none" stroke="${col('c-o')}" stroke-width="1.8" stroke-dasharray="5 3">${lineas(p => mult(d.matriz, p), '')}</g>`);
    const xy = p => p2(p).split(',').map(Number);
    if (c === 'c-h') { const a = xy(d.eje.map(x => -1.75 * x)), b = xy(d.eje.map(x => 1.75 * x)); partes.push(`<line class="kit-eje" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col(c)}" stroke-width="3"/>`); }
    if (d.mov === 'centro') partes.push(`<circle class="kit-centro" cx="${W / 2}" cy="${H / 2}" r="5" fill="${col(c)}"/>`);
    const P = xy(d.P), I = xy(d.imagen);
    partes.push(`<circle cx="${P[0]}" cy="${P[1]}" r="4" fill="${col('c-i')}"/><text x="${P[0] + 6}" y="${P[1] - 6}" fill="${col('c-i')}" font-size="13" font-weight="700">P</text>`);
    partes.push(`<circle cx="${I[0]}" cy="${I[1]}" r="4" fill="${col('c-o')}"/><text x="${I[0] + 6}" y="${I[1] + 14}" fill="${col('c-o')}" font-size="13" font-weight="700">P′</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, d.mov, d.mov === 'plano-v' ? d.ang : 0]);
  // Mallas que arma la escena viva (presupuesto: 60). Las partes van dos veces: el objeto y su copia.
  const mallas = d => { const O = S.OBJETOS[d.caso]; return escenario(d).length + O.partes.length * 2 + O.partes.filter(p => p.borde).length + (d.caso === 'flor' ? 1 : 0) + 4; };

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: { suelo: false },
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.caso]),
    distancia: d => ({ cubo: 7.6, mariposa: 7.8 }[d.caso] || 8),
    construir(T, grupo, d, e, h) {
      const color = c => h.varCss(`--${c}`, VAR[c]), V = p => new T.Vector3(...p), O = S.OBJETOS[d.caso], sg = h.SEG;
      // Paredes y techo con color parejo (la luz de estudio los dejaría grises); de noche, más bajos.
      const fondo = c => new T.Color(c).multiplyScalar(h.oscuro() ? 0.45 : 0.94);
      // Un poco de luz propia: la cara de abajo de un aspa y el dorso de la copia conservan su color.
      const luz = (c, k) => ({ emissive: new T.Color(c).multiplyScalar(k) });
      for (const c of escenario(d)) {
        const m = new T.Mesh(c.pared ? new T.PlaneGeometry(...c.tam) : new T.BoxGeometry(...c.tam), c.pared || c.mat === 'techo' ? new T.MeshBasicMaterial({ color: fondo(OBJ[c.mat]) }) : h.material(OBJ[c.mat]));
        m.position.set(...c.en); grupo.add(m);
      }
      // Lámina: el contorno en abanico; con `grosor`, el aspa se ve por el canto.
      const abanico = (pts, k) => {
        const c = pts.reduce((a, p) => a.map((v, i) => v + p[i] / pts.length), [0, 0, 0]), q = pts.map(p => p.map((v, i) => c[i] + (v - c[i]) * (k || 1)));
        const pos = q.flatMap((p, i) => [...c, ...p, ...q[(i + 1) % q.length]]);
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
      };
      const geometria = p => {
        if (p.k === 'caja') { const g = new T.BoxGeometry(...p.t); g.rotateY(rad(p.r || 0)); g.translate(...p.c); return g; }
        if (p.k === 'cil') { const a = V(p.a), b = V(p.b), v = b.clone().sub(a), g = new T.CylinderGeometry(p.r, p.r, v.length(), sg); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize())); g.translate(...a.addScaledVector(v, 0.5).toArray()); return g; }
        if (p.k === 'esf') { const g = new T.SphereGeometry(1, sg, Math.max(8, sg / 2)); g.scale(...p.t); g.translate(...p.c); return g; }
        if (p.k === 'lat') return new T.LatheGeometry(p.perfil.map(([r, y]) => new T.Vector2(r, y)), sg * 2);
        if (p.k === 'tubo') return new T.TubeGeometry(new T.CatmullRomCurve3(p.pts.map(V)), 20, p.r, 10, false);
        return abanico(p.pts);
      };
      const cuerpo = new T.Group(), copia = new T.Group();
      const doble = p => p.k === 'lam' || p.k === 'lat';
      for (const p of O.partes) {
        const lados = doble(p) ? { side: T.DoubleSide } : {};
        cuerpo.add(new T.Mesh(geometria(p), h.material(p.borde ? OBJ.borde : OBJ[p.mat], Object.assign(p.mat === 'aspa' ? luz(OBJ.aspa, 0.4) : {}, lados))));
        if (p.borde) cuerpo.add(new T.Mesh(abanico(p.pts, 0.84), h.material(OBJ[p.mat], { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
        // La copia se dibuja un pelo detrás: donde calza, el objeto la tapa; el naranja que se ve es lo que sobra.
        copia.add(new T.Mesh(geometria(p), h.material(color('c-o'), { emissive: new T.Color(color('c-o')).multiplyScalar(0.6), side: T.DoubleSide, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 3 })));
        if (p.filo) cuerpo.add(new T.LineSegments(new T.EdgesGeometry(geometria(p)), new T.LineBasicMaterial({ color: new T.Color(OBJ.filo) })));
      }
      if (d.caso === 'flor') { const t = new T.Mesh(new T.CircleGeometry(0.54, sg), h.material(OBJ.tierra)); t.rotation.x = -Math.PI / 2; t.position.y = -0.455; cuerpo.add(t); }
      copia.matrixAutoUpdate = false; grupo.add(cuerpo); grupo.add(copia);
      const cm = COLOR_MOV[d.mov], cu = cuadro(d), sobre = m => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; return m; };
      let anclaje;
      if (cu) {
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap(i => cu[i]), 3));
        const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(color(cm)), transparent: true, opacity: 0.24, side: T.DoubleSide, depthWrite: false })); m.renderOrder = 5; grupo.add(m);
        grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints([0, 1, 1, 2, 2, 3, 3, 0].map(i => V(cu[i]))), new T.LineBasicMaterial({ color: new T.Color(color(cm)) })));
        anclaje = d.mov === 'plano-h' ? cu[2] : (() => { const [i, j] = d.caso === 'ventilador' || d.caso === 'flor' ? [1, 0] : [2, 3], frente = cu[i][2] >= 0; return cu[(d.caso === 'mariposa') === frente ? j : i]; })();
      } else if (cm === 'c-h') {
        grupo.add(sobre(h.barra(V(d.eje.map(x => -1.7 * x)), V(d.eje.map(x => 1.7 * x)), 0.022, color(cm))));
        anclaje = d.eje.map(x => (d.caso === 'ventilador' && d.mov === 'eje-v' ? -1.6 : 1.6) * x);   // el techo taparía el rótulo de arriba
      } else {
        const m = sobre(new T.Mesh(new T.SphereGeometry(0.09, 16, 12), h.material(color(cm)))); grupo.add(m);
        // El centro queda dentro del objeto: su rótulo va afuera, unido por una línea fina.
        anclaje = [0, d.caso === 'ventilador' ? -1.5 : 1.55, 0];
        grupo.add(sobre(new T.LineSegments(new T.BufferGeometry().setFromPoints([V([0, 0, 0]), V(anclaje)]), new T.LineBasicMaterial({ color: new T.Color(color(cm)) }))));
      }
      h.etiqueta(V(anclaje), ROT_MOV[d.mov], { color: cm });
      const bola = c => { const m = sobre(new T.Mesh(new T.SphereGeometry(0.06, 16, 12), h.material(color(c)))); grupo.add(m); return m; };
      const bP = bola('c-i'), bI = bola('c-o'); bP.position.set(...d.P);
      const hilo = new T.Line(new T.BufferGeometry().setFromPoints([V(d.P), V(d.P)]), new T.LineBasicMaterial({ color: new T.Color(color('c-o')) })); hilo.renderOrder = 9; grupo.add(hilo);
      const afuera = p => V(p).multiplyScalar(1 + 0.24 / Math.max(0.5, Math.hypot(...p)));
      grupo.userData.vivos = { cuerpo, copia, bI, hilo, afuera, eP: h.etiqueta(afuera(d.P), 'P', { color: 'c-i' }), eI: h.etiqueta(afuera(d.imagen), 'P′', { color: 'c-o' }), llego: null };
      SPEC.mover(T, grupo, d, e, h);
      return { aria: alt(d) };
    },
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      // En la mitad justa de un reflejo la copia queda aplastada en el plano: se evita solo el volumen exactamente cero.
      const reflejo = COLOR_MOV[d.mov] !== 'c-h', M = reflejo && Math.abs(1 - 2 * d.s) < 0.02 ? S.matriz(d.mov, d.ang, 0.49) : d.matriz;
      q.copia.matrix.set(M[0][0], M[1][0], M[2][0], 0, M[0][1], M[1][1], M[2][1], 0, M[0][2], M[1][2], M[2][2], 0, 0, 0, 0, 1);
      q.copia.matrixWorldNeedsUpdate = true;
      q.bI.position.set(...d.imagen);
      const a = q.hilo.geometry.attributes.position; a.setXYZ(1, ...d.imagen); a.needsUpdate = true; q.hilo.geometry.computeBoundingSphere();
      const junto = Math.hypot(...d.P.map((v, i) => v - d.imagen[i])) < 0.25;
      q.eP.style.visibility = junto ? 'hidden' : '';
      h.moverEtiqueta(q.eI, q.afuera(d.imagen), junto && d.llego ? 'P = P′' : 'P′');
      // Al llegar, si calza, el objeto late una vez.
      if (q.llego === false && d.llego && d.si && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.cuerpo);
      q.llego = d.llego;
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'geo-objetos-simetria-3d', dibujar, alt, montar, girar, forma, mallas, escenario, OBJ, VAR };
});
