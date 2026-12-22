/*
 * Pieza «rv-mapa-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): un mapa con curvas de nivel, o el plano de una casa,
 * sobre una mesa de madera, que se levanta y se vuelve relieve o maqueta. Encima, la frase que se compara con el mapa y,
 * en el terreno, lo que la prueba o la contradice. No calcula nada del terreno (regla 1): alturas, curvas, frases y
 * ángulos salen de nucleo/mapa3d.js; aquí solo se arma y se mueve.
 *
 * datos = lo que da Mapa3D.escena(valores).datos:
 *   { caso, frase, texto, veredicto, alza (0 a 1), nombre, alt, base, zc, persona, cotas, miradas, prueba }
 * Colores: turquesa (c-i), las curvas y la altitud; morado (c-f), lo que señala la frase. El resto es escenario.
 * El relieve no lleva plantas ni piedras: el mapa no las dice, y agregarlas sería leer de más.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, nodo ? () => require('../../mapa3d.js') : () => root.Mapa3D);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, motor) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-i': '#07746e', 'c-f': '#6b3dbd' };
  const OBJ = {
    mesa: '#a9825c', mesaOsc: '#6d5138', papel: '#f7f1e3', tierra: '#b99a78', agua: '#6fb1dc',
    bajo: '#c3cda6', medio: '#e0d0a4', alto: '#d3b595', cima: '#f1e9dc',
    muro: '#efe4d2', pisoSala: '#d9b98f', pisoCuarto: '#cdbba6', pisoBano: '#bcd3dc', pisoCocina: '#e2cfa8', tela: '#9fb4d6', mueble: '#93704f', loza: '#fbfbf8',
    techo: '#d98c6a', persona: '#3a3f47', piel: '#c98f68', lapiz: '#e5b93c', metal: '#a7adb4',
  };
  const K = d => (d.caso === 'casa' ? 0.3 : 3 / 1200);
  const PAPEL = 0;                                  // altura de la hoja en la escena
  const BAJA = 0.35;                                // cuánto baja todo, para que el relieve quede al medio del cuadro
  const MIN = 0.02;                                 // el mapa acostado no llega a cero: una hoja también tiene grosor
  const alzaDe = d => Math.max(MIN, d.alza === undefined ? 1 : d.alza);
  function alt(d) { return d.alt || 'Un mapa que se levanta: se gira con el dedo.'; }

  // ---------- Respaldo plano: el mapa visto desde arriba ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const col = c => `var(--${c}, ${VAR[c]})`;
  function dibujar(d) {
    const M = motor(), W = 320, H = 252, e = d.caso === 'casa' ? 28 : 0.25, X = x => n(W / 2 + x * e), Y = z => n(138 + z * e), o = [];
    const rot = (x, z, t, c, dy) => `<text x="${n(Math.max(40, Math.min(W - 40, X(x))))}" y="${n(Math.min(H - 6, Y(z) + (dy || 0)))}" text-anchor="middle" font-size="12" font-weight="700" fill="${c}" stroke="var(--card, #fff)" stroke-width="3" paint-order="stroke">${esc(t)}</text>`;
    o.push(`<text x="${W / 2}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">«${esc(d.texto)}»</text>`);
    if (d.caso === 'casa') {
      for (const c of M.CASA.cuartos) o.push(`<rect x="${X(c.x0)}" y="${Y(c.z0)}" width="${n((c.x1 - c.x0) * e)}" height="${n((c.z1 - c.z0) * e)}" fill="${pisoDe(c.id)}"/>`, `<text x="${X((c.x0 + c.x1) / 2)}" y="${Y((c.z0 + c.z1) / 2)}" text-anchor="middle" font-size="11" fill="#2d2340">${esc(c.nombre)}</text>`);
      for (const m of M.CASA.muros) o.push(`<line x1="${X(m[0])}" y1="${Y(m[1])}" x2="${X(m[2])}" y2="${Y(m[3])}" stroke="${m[4] ? '#7fa9bf' : '#3a3f47'}" stroke-width="${m[4] ? 2 : 4}"/>`);
    } else {
      o.push(`<rect x="${X(-M.X)}" y="${Y(-M.Z)}" width="${n(2 * M.X * e)}" height="${n(2 * M.Z * e)}" fill="${OBJ.papel}" stroke="currentColor" stroke-opacity="0.4"/>`);
      if (d.caso === 'corte') o.push(`<path d="${celdasAgua(M).map(([x, z, a, b]) => `M${X(x)} ${Y(z)}h${n(a * e)}v${n(b * e)}h${n(-a * e)}z`).join('')}" fill="${OBJ.agua}"/>`);
      if (d.caso === 'quebrada') o.push(`<polyline points="${rioPts(M).map(p => `${X(p[0])},${Y(p[1])}`).join(' ')}" fill="none" stroke="${OBJ.agua}" stroke-width="6"/>`);
      for (const c of M.curvas(d.caso)) o.push(`<path class="kit-curva" d="${c.tramos.map(([a, b]) => `M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}`).join('')}" stroke="${col('c-i')}" stroke-width="${c.cota % 100 ? 1 : 1.8}" fill="none"/>`);
      for (const [a, b] of d.prueba.lineas) o.push(`<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${col('c-f')}" stroke-width="3"/>`);
      for (const c of d.cotas) o.push(rot(c.x, c.z, c.rotulo, col('c-i'), 4));
      if (d.caso === 'corte') o.push(rot(-M.X + 30, d.zc, 'A', col('c-f'), -5), rot(M.X - 30, d.zc, 'B', col('c-f'), -5));
      for (const m of d.miradas || []) o.push(`<path d="M${X(m.x)} ${n(Y(m.z) - 6)}l6 10h-12z" fill="${col('c-i')}"/>`, rot(m.x, m.z, `${m.y} m`, col('c-i'), -9));
      if (d.prueba.rotulo) o.push(rot(d.prueba.en[0], d.prueba.en[1], d.prueba.rotulo, col('c-f'), -8));
    }
    if (d.persona) o.push(`<circle cx="${X(d.persona.x)}" cy="${Y(d.persona.z)}" r="5" fill="${OBJ.persona}" stroke="#fff" stroke-width="1.5"/>`, d.caso === 'casa' ? '' : rot(d.persona.x, d.persona.z, d.persona.rotulo, 'currentColor', 19));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${o.join('')}</svg>`;
  }
  const pisoDe = id => OBJ[{ sala: 'pisoSala', cocina: 'pisoCocina', bano: 'pisoBano' }[id] || 'pisoCuarto'];
  const rioPts = M => Array.from({ length: 41 }, (_, i) => { const x = -M.X + i * 30; return [x, M.rio(x)]; });
  // Cuadros de la laguna [x, z, ancho, fondo], para pintarla en la hoja.
  function celdasAgua(M) {
    const a = 20, out = [];
    for (let z = -M.Z; z < M.Z; z += a) for (let x = -M.X; x < M.X; x += a) if (M.TERRENO.corte.agua(x + a / 2, z + a / 2)) out.push([x, z, a, a]);
    return out;
  }

  const forma = d => JSON.stringify([d.caso, d.frase, d.zc, d.prueba && d.prueba.rotulo, (d.miradas || []).map(m => m.ve), !!d.persona]);

  // ---------- En vivo ----------
  // Muebles de la casa: [x, y, z, ancho, alto, fondo, material] (y: dónde se apoya).
  const MUEBLES = [
    [-3.9, 0, -2.3, 1.5, 0.5, 2, 'mueble'], [-3.9, 0.5, -2.05, 1.4, 0.12, 1.5, 'tela'], [-3.9, 0.5, -3, 1, 0.15, 0.4, 'loza'],
    [4, 0, -2.3, 1.5, 0.5, 2, 'mueble'], [4, 0.5, -2.05, 1.4, 0.12, 1.5, 'tela'], [4, 0.5, -3, 1, 0.15, 0.4, 'loza'],
    [-4.3, 0, 1.7, 0.8, 0.4, 1.9, 'tela'], [-4.62, 0.4, 1.7, 0.18, 0.4, 1.9, 'tela'], [-3.1, 0, 0.55, 1.1, 0.4, 0.6, 'mueble'],
    [2.8, 0.7, 2.1, 1.3, 0.06, 0.9, 'mueble'], [2.8, 0, 2.1, 0.12, 0.7, 0.12, 'mueble'], [4.6, 0, 1.6, 0.6, 0.85, 1.8, 'metal'],
    [-0.65, 0, -3, 0.4, 0.4, 0.55, 'loza'], [0.75, 0, -2.8, 0.7, 0.08, 1.1, 'loza'],
  ];
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => (d.caso === 'corte' ? { giro: -16, inclinacion: 30 } : d.caso === 'casa' ? { giro: -20, inclinacion: 54 } : d.caso === 'quebrada' ? { giro: 58, inclinacion: 36 } : { giro: -20, inclinacion: 38 }),
    clave: d => d.caso,
    distancia: 7.9,
    construir(T, grupo, d, e, h) {
      const M = motor(), k = K(d), color = c => h.varCss(`--${c}`, VAR[c]);
      const raiz = new T.Group(); raiz.position.y = -BAJA; grupo.add(raiz);
      const lev = new T.Group(); raiz.add(lev);      // lo que se levanta: su alto es el alto real por d.alza
      const base = d.base || 0, y = a => (a - base) * k;
      const malla = (geo, c, o, padre) => { const m = new T.Mesh(geo, h.material(c, o)); (padre || lev).add(m); return m; };
      const caja = (x, y0, z, a, b, c, mat, padre) => { const m = malla(new T.BoxGeometry(a, b, c), mat, undefined, padre); m.position.set(x, y0 + b / 2, z); return m; };
      // Junta muchos triángulos en una sola malla (posiciones ya en la escena).
      const junta = (tri, c, o, padre) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(tri, 3)); g.computeVertexNormals(); return malla(g, c, Object.assign({ side: T.DoubleSide }, o || {}), padre); };
      const encima = { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 };

      // La mesa: tablero, hoja del mapa, lápiz y brújula.
      const wP = d.caso === 'casa' ? 3.3 : 3.2, fP = d.caso === 'casa' ? 2.5 : 2.2;
      caja(0, -0.13, 0.14, 3.5, 0.1, 2.8, OBJ.mesa, raiz); caja(0, -0.19, 0.14, 3.3, 0.06, 2.6, OBJ.mesaOsc, raiz);
      caja(0, -0.03, 0, wP, 0.025, fP, OBJ.papel, raiz);
      const lapiz = new T.Group(); raiz.add(lapiz); lapiz.position.set(0.75, 0.005, 1.36); lapiz.rotation.y = 0.12;
      const cuerpo = malla(new T.CylinderGeometry(0.035, 0.035, 0.85, 6), OBJ.lapiz, undefined, lapiz); cuerpo.rotation.z = Math.PI / 2;
      const punta = malla(new T.CylinderGeometry(0, 0.035, 0.12, 6), OBJ.mesaOsc, undefined, lapiz); punta.rotation.z = Math.PI / 2; punta.position.x = -0.485;
      if (d.caso !== 'casa') {
        const br = new T.Group(); raiz.add(br); br.position.set(-1.2, 0, 1.33);
        malla(new T.CylinderGeometry(0.16, 0.16, 0.06, h.SEG), OBJ.metal, undefined, br);
        const cara = malla(new T.CylinderGeometry(0.135, 0.135, 0.065, h.SEG), OBJ.papel, undefined, br); cara.position.y = 0.002;
        const ag = malla(new T.CylinderGeometry(0, 0.03, 0.12, 4), OBJ.persona, undefined, br); ag.rotation.x = -Math.PI / 2; ag.position.set(0, 0.045, -0.06);
        const ag2 = malla(new T.CylinderGeometry(0, 0.03, 0.12, 4), OBJ.metal, undefined, br); ag2.rotation.x = Math.PI / 2; ag2.position.set(0, 0.045, 0.06);
      }

      const moviles = [];                            // rótulos pegados al relieve: suben y bajan con él
      const rot = (x, a, z, t, o, extra) => { const el = h.etiqueta(new T.Vector3(0, 0, 0), t, o || {}); moviles.push({ el, x: x * k, y: y(a), z: z * k, mas: extra || 0 }); return el; };

      if (d.caso === 'casa') {
        const C = M.CASA, gr = C.grosor;
        for (const c of C.cuartos) caja((c.x0 + c.x1) / 2 * k, 0, (c.z0 + c.z1) / 2 * k, (c.x1 - c.x0) * k, 0.012, (c.z1 - c.z0) * k, pisoDe(c.id));
        for (const m of C.muros) {
          const a = Math.abs(m[2] - m[0]) + gr, b = Math.abs(m[3] - m[1]) + gr, alto = m[4] ? 1 : C.pared;
          caja((m[0] + m[2]) / 2 * k, 0, (m[1] + m[3]) / 2 * k, a * k, alto * k, b * k, OBJ.muro);
        }
        for (const [mx, my, mz, a, b, c, mat] of MUEBLES) caja(mx * k, my * k, mz * k, a * k, b * k, c * k, OBJ[mat]);
        const marca = id => { const c = C.cuartos.find(q => q.id === id), t = 0.09, w = c.x1 - c.x0, f = c.z1 - c.z0, m = [];
          for (const [cx, cz, a, b] of [[(c.x0 + c.x1) / 2, c.z0 + 0.15, w - 0.2, t], [(c.x0 + c.x1) / 2, c.z1 - 0.15, w - 0.2, t], [c.x0 + 0.15, (c.z0 + c.z1) / 2, t, f - 0.2], [c.x1 - 0.15, (c.z0 + c.z1) / 2, t, f - 0.2]]) m.push(caja(cx * k, 0.013, cz * k, a * k, 0.012, b * k, color('c-f'))); return m; };
        const m2 = id => `${String(Math.round(M.area(id) * 100) / 100).replace('.', ',')} m²`;
        if (d.prueba === 'salas') for (const id of ['sala', 'cocina']) { marca(id); const c = C.cuartos.find(q => q.id === id); rot((c.x0 + c.x1) / 2 + (id === 'cocina' ? 0.4 : -0.4), id === 'cocina' ? 0.5 : 2.4, id === 'cocina' ? 2.6 : 2, `${c.nombre}: ${m2(id)}`, { color: 'c-f' }); }
        else for (const c of C.cuartos) if (!(c.id === 'bano' && d.prueba === 'bano')) rot((c.x0 + c.x1) / 2, 1.5, (c.z0 + c.z1) / 2 + (c.id === 'cocina' ? 0.6 : 0.2), c.nombre.replace('Dormitorio', 'Dorm.'));
        if (d.prueba === 'bano') { caja(0, 0.013, 0, 0.8 * k, 0.014, 0.5 * k, color('c-f')); rot(0.1, 0.9, 0.5, 'puerta', { color: 'c-f' }); }
        if (d.prueba === 'techo') { caja(-5.3 * k, 0, 3.55 * k, 0.09 * k, C.pared * k, 0.09 * k, color('c-f')); rot(-5, C.pared, 3.55, '¿2,4 m?', { color: 'c-f' }, 0.1); }
      } else {
        terreno(T, M, d, { k, y, junta, malla, lev, color, encima, rot, raiz });
      }

      // La persona: cuerpo, cabeza y sombrero (en el mapa va mucho más grande que su tamaño real).
      let quien = null;
      if (d.persona) {
        const s = d.caso === 'casa' ? 0.5 : 0.3; quien = new T.Group(); lev.add(quien);
        const c1 = malla(new T.CylinderGeometry(0.1 * s, 0.17 * s, 0.7 * s, 12), OBJ.persona, undefined, quien); c1.position.y = 0.35 * s;
        const c2 = malla(new T.SphereGeometry(0.13 * s, 12, 10), OBJ.piel, undefined, quien); c2.position.y = 0.8 * s;
        const c3 = malla(new T.CylinderGeometry(0.1 * s, 0.24 * s, 0.1 * s, 14), OBJ.mueble, undefined, quien); c3.position.y = 0.92 * s;
        quien.userData.alto = s;
      }
      // En la casa no hace falta: cada cuarto lleva su nombre.
      const etP = d.persona && d.caso !== 'casa' ? h.etiqueta(new T.Vector3(), d.persona.rotulo, d.caso === 'cerro' || d.caso === 'quebrada' ? { color: 'c-i' } : {}) : null;
      // Líneas de vista a las dos cumbres.
      const vistas = (d.miradas || []).map(m => { const t = malla(new T.CylinderGeometry(0.008, 0.008, 1, 6), OBJ.persona, m.ve ? undefined : { transparent: true, opacity: 0.35 }, raiz); return t; });
      // La frase, arriba de todo.
      const letrero = h.etiqueta(new T.Vector3(0, d.caso === 'casa' ? 1.62 : 1.38, 0), `«${d.texto}»`, {});
      letrero.style.fontWeight = '700';
      lev.userData.dice = true;
      grupo.userData.vivos = { lev, quien, etP, vistas, moviles };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [lev], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = K(d), a = alzaDe(d), base = d.base || 0;
      q.lev.scale.y = a; q.lev.userData.texto = alt(d);
      for (const m of q.moviles) h.moverEtiqueta(m.el, new T.Vector3(m.x, m.y * a + m.mas + 0.03 - BAJA, m.z));
      if (q.quien) {
        const p = d.persona, py = ((p.y === undefined ? 0 : p.y) - base) * k;
        q.quien.position.set(p.x * k, py, p.z * k);
        if (q.etP) h.moverEtiqueta(q.etP, new T.Vector3(p.x * k, (py + q.quien.userData.alto * 1.05) * a + 0.1 - BAJA, p.z * k), p.rotulo);
        q.vistas.forEach((t, i) => {
          const m = d.miradas[i], A = new T.Vector3(p.x * k, (py + 0.8 * q.quien.userData.alto) * a, p.z * k), B = new T.Vector3(m.x * k, (m.y - base) * k * a, m.z * k), v = B.clone().sub(A), L = v.length();
          t.position.copy(A).addScaledVector(v, 0.5); t.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); t.scale.set(1, L, 1);
        });
      }
      return true;
    },
  };

  // El terreno: superficie coloreada por altitud, costados de tierra, curvas, agua y lo que señala la frase.
  function terreno(T, M, d, u) {
    const { k, y, junta, malla, lev, color, encima, rot, raiz } = u;
    const zs = M.filas(d.zc), nx = M.NX, xs = Array.from({ length: nx + 1 }, (_, i) => -M.X + i * 2 * M.X / nx);
    const H = (x, z) => M.altura(d.caso, x, z), agua = M.TERRENO[d.caso].agua;
    const alturas = zs.map(z => xs.map(x => H(x, z))), todas = [].concat(...alturas), min = Math.min(...todas), max = d.caso === 'corte' ? 4120 : Math.max(...todas);
    const rampa = ['bajo', 'medio', 'alto', 'cima'].map(c => new T.Color(OBJ[c])), azul = new T.Color(OBJ.agua);
    const tono = (x, z, a) => { if (agua && agua(x, z)) return azul; const s = Math.max(0, Math.min(2.999, (a - min) / (max - min || 1) * 3)), i = Math.floor(s); return rampa[i].clone().lerp(rampa[i + 1], s - i); };
    const pos = [], cols = [], idx = [];
    zs.forEach((z, j) => xs.forEach((x, i) => { const a = alturas[j][i], c = tono(x, z, a); pos.push(x * k, y(a), z * k); cols.push(c.r, c.g, c.b); }));
    for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1; idx.push(a, c, c + 1, a, c + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals();
    malla(g, '#ffffff', { vertexColors: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 });
    // Costados de tierra, hasta la hoja.
    const lado = []; const pared = (a, b) => { const A = [a[0] * k, y(H(...a)), a[1] * k], B = [b[0] * k, y(H(...b)), b[1] * k]; lado.push(...A, A[0], 0, A[2], B[0], 0, B[2], ...A, B[0], 0, B[2], ...B); };
    for (let i = 0; i < nx; i++) { pared([xs[i], d.zc], [xs[i + 1], d.zc]); pared([xs[i + 1], -M.Z], [xs[i], -M.Z]); }
    for (let j = 0; j + 1 < zs.length; j++) { pared([-M.X, zs[j]], [-M.X, zs[j + 1]]); pared([M.X, zs[j + 1]], [M.X, zs[j]]); }
    junta(lado, OBJ.tierra);
    // Una cinta sobre el terreno por cada tramo; alto(x, z) dice a qué altura va.
    const cinta = (tramos, ancho, alto) => { const t = [];
      for (const [a, b] of tramos) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 1e-6) continue; const ux = -dz / L * ancho / 2, uz = dx / L * ancho / 2, ex = dx / L * ancho / 4, ez = dz / L * ancho / 4;
        const P = [[a[0] - ex + ux, a[1] - ez + uz], [a[0] - ex - ux, a[1] - ez - uz], [b[0] + ex - ux, b[1] + ez - uz], [b[0] + ex + ux, b[1] + ez + uz]].map(([x, z]) => { x = Math.max(-M.X, Math.min(M.X, x)); return [x * k, alto(x, z), z * k]; });
        t.push(...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]); } return t; };
    const sobre = m => (x, z) => y(H(x, z) + m);
    const trozos = (a, b, n2) => Array.from({ length: n2 }, (_, i) => [0, 1].map(q => [a[0] + (i + q) / n2 * (b[0] - a[0]), a[1] + (i + q) / n2 * (b[1] - a[1])]));
    if (d.caso === 'quebrada') { const r = rioPts(M); junta(cinta(r.slice(1).map((p, i) => [r[i], p]), 26, sobre(3)), OBJ.agua, encima); }
    const cs = M.curvas(d.caso, d.zc), finas = [].concat(...cs.filter(c => c.cota % 100).map(c => c.tramos)), gruesas = [].concat(...cs.filter(c => c.cota % 100 === 0).map(c => c.tramos));
    junta(cinta(finas, 6, sobre(4)), color('c-i'), encima); junta(cinta(gruesas, 11, sobre(4)), color('c-i'), encima);
    for (const c of d.cotas) rot(c.x, c.y, c.z, c.rotulo, { color: 'c-i' });
    // El corte: la parte de adelante se saca y queda su mapa en la hoja; el borde es la línea A–B.
    if (d.caso === 'corte') {
      const hoja = () => 0.004, t = []; for (const [x, z, a, b] of celdasAgua(M)) if (z + b > d.zc) { const P = [[x, z], [x, z + b], [x + a, z + b], [x + a, z]].map(([p, q]) => [p * k, 0.002, q * k]); t.push(...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]); }
      if (t.length) junta(t, OBJ.agua, encima, raiz);
      junta(cinta([].concat(...M.curvas('corte').map(c => c.tramos)).filter(([a]) => a[1] > d.zc), 6, hoja), color('c-i'), encima, raiz);
      const borde = xs.map(x => new T.Vector3(x * k, y(H(x, d.zc)), d.zc * k));
      malla(new T.TubeGeometry(new T.CatmullRomCurve3(borde), 90, 0.014, 6, false), color('c-f'));
      rot(-M.X - 25, H(-M.X, d.zc), d.zc, 'A', { color: 'c-f' }, 0.05); rot(M.X + 25, H(M.X, d.zc), d.zc, 'B', { color: 'c-f' }, 0.05);
    } else { rot(-M.X - 25, d.base, { quebrada: M.Z - 60, cumbres: -300 }[d.caso] || 200, 'O'); rot(M.X + 25, d.base, { quebrada: M.Z, cumbres: -300 }[d.caso] || 60, 'E'); }
    // Lo que señala la frase.
    const p = d.prueba;
    if (d.caso !== 'corte') for (const [a, b] of p.lineas) junta(cinta(trozos(a, b, 30), 16, sobre(7)), color('c-f'), Object.assign({}, encima, { polygonOffsetFactor: -8, polygonOffsetUnits: -8 }));
    if (p.flujo) { const t = []; for (const x of [-450, -250, -50, 150, 350, 530]) { const z = M.rio(x), a = [x - 38, M.rio(x - 38)], b = [x + 18, z - 24], c = [x + 18, z + 24]; const al = y(Math.max(H(...a), H(...b), H(...c)) + 6); for (const q of [a, b, c]) t.push(q[0] * k, al, q[1] * k); } junta(t, color('c-f'), Object.assign({}, encima, { polygonOffsetFactor: -10, polygonOffsetUnits: -10 })); }
    if (p.rotulo) rot(p.en[0], H(...p.en), p.en[1], p.rotulo, { color: 'c-f' }, 0.09);
    // El pueblo: tres casas (más grandes que su tamaño real), y la cota de cada cumbre.
    if (d.caso === 'cumbres') {
      for (const [dx, dz, giro] of [[-55, 0, 0.2], [0, 62, -0.3], [-60, 75, 0]]) {
        const cx = M.PUEBLO.x + dx, cz = M.PUEBLO.z + dz, c = new T.Group(); c.position.set(cx * k, y(H(cx, cz)) - 0.01, cz * k); c.rotation.y = giro; lev.add(c);
        const m = malla(new T.BoxGeometry(0.11, 0.08, 0.09), OBJ.muro, undefined, c); m.position.y = 0.04;
        const t = malla(new T.CylinderGeometry(0, 0.1, 0.07, 4), OBJ.techo, undefined, c); t.position.y = 0.115; t.rotation.y = Math.PI / 4;
      }
      for (const m of d.miradas) rot(m.x, m.y, m.z, `${Math.round(m.y)} m`, { color: p.cotas ? 'c-f' : 'c-i' }, 0.08);
    }
  }
  // Presupuesto (docs/3d.md: 60 mallas y 20 000 triángulos como máximo), contado como lo arma la escena.
  function mallas(d) {
    const M = motor(), quien = d.persona ? 3 : 0;
    if (d.caso === 'casa') return 5 + M.CASA.cuartos.length + M.CASA.muros.length + MUEBLES.length + quien + (d.prueba === 'salas' ? 8 : d.prueba ? 1 : 0);
    return 9 + 4 + quien + (d.caso === 'cumbres' ? 8 : 0) + (d.caso === 'corte' ? 3 : 0) + (d.caso === 'quebrada' ? 1 : 0) + d.prueba.lineas.length + (d.prueba.flujo ? 1 : 0);
  }
  function triangulos(d) {
    if (d.caso === 'casa') return mallas(d) * 60;
    const M = motor(), filas = M.filas(d.zc).length - 1, tr = c => c.reduce((s, q) => s + q.tramos.length, 0) * 2;
    return filas * M.NX * 2 + (filas + M.NX) * 4 + tr(M.curvas(d.caso, d.zc)) + (d.caso === 'corte' ? tr(M.curvas('corte')) + 1080 + 600 : 0) + d.prueba.lineas.length * 60 + 900;
  }
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'rv-mapa-3d', dibujar, alt, montar, forma, mallas, triangulos, OBJ, VAR };
});
