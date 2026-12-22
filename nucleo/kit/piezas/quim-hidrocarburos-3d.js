/*
 * Pieza «quim-hidrocarburos-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): dos modelos de bolas y varillas en sus
 * soportes, sobre la mesada de un laboratorio, para compararlos girándolos. No calcula química (regla 1): posiciones,
 * enlaces, giros, medidas y qué átomos caen en la lámina los da nucleo/hidrocarburos3d.js; aquí solo se arma y se mueve.
 *
 * datos = {
 *   caso: 'simple' | 'lados' | 'cadena' | 'recto' | 'anillos',        // elige los objetos de la mesada
 *   modelos: [{ id, en: [x, y, z], apoyo: [x, y, z], giro, giroMitad (grados), mitad: [índices],
 *               atomos: [{ t, pos }], enlaces: [{ a, b, orden: 1 | 1.5 | 2 | 3 }], aro (radio del aro de dobles repartidos),
 *               lamina: { eje: 'y' | 'z', tam: [ancho, alto], medio } | null, cota: { a, b, texto } | null,
 *               arco: { ids: [a, vértice, b], texto } | null, rotulo, formula, vuelta }],
 *   vista, distancia, alt
 * }
 * Colores: el enlace múltiple, c-h; el ángulo y la flecha de giro, c-d; la distancia medida, c-f; los átomos, los de
 * nucleo/elementos.js. La mesada, los frascos y los soportes van apagados. Son objetos de prueba, armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, nodo ? require('../../elementos.js') : root.Elementos);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, El) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const OBJ = {
    mesada: '#e6e0d8', mesadaOsc: '#9a9089', canto: '#b9a58d', soporte: '#5d5966', poste: '#a3a0a8', varilla: '#8d8792', vidrio: '#a9cbd8', liquido: '#e0bd7a',
    caja: '#cbb08a', cajaOsc: '#8f7657', lata: '#b4785f', lataOsc: '#54423c', cilindro: '#c79a3d', laton: '#b8944f', llama: '#7fb4ea', llamaDentro: '#eef7ff',
    ambar: '#8a5426', tapa: '#3c3a42', papel: '#f7f3ea', linea: '#b9c6d2', lapiz: '#e3b23c', espejo: '#cfd9e0',
  };
  const ESC = { simple: 0.86, lados: 0.68, cadena: 0.66, recto: 0.86, anillos: 0.66 };
  const ALTO = { simple: 1.3, lados: 1.85, cadena: 2.4, recto: 1.45, anillos: 2.15 };
  const vistaDe = d => d.vista || { giro: d.caso === 'anillos' ? -12 : -14, inclinacion: d.caso === 'anillos' ? 16 : 12 };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => { const k = ESC[d.caso] || 0.7; return [p[0] * k, (p[1] - (ALTO[d.caso] || 2)) * k, p[2] * k]; };
  const girarY = (p, g) => { const a = rad(g || 0); return [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)]; };
  function girar(p, giro, inc) {
    const q = girarY(p, giro), b = rad(inc || 0);
    return [q[0], q[1] * Math.cos(b) - q[2] * Math.sin(b), q[1] * Math.sin(b) + q[2] * Math.cos(b)];
  }
  // Un punto del modelo m (el átomo i, o un punto suelto) en la mesada, con sus giros.
  const enMesada = (m, p) => girarY(p, m.giro).map((x, i) => x + m.en[i]);
  const local = (m, i) => (m.mitad.includes(i) ? girarY(m.atomos[i].pos, m.giroMitad) : m.atomos[i].pos);
  const atomo = (m, i) => enMesada(m, local(m, i));
  const alt = d => d.alt || 'Dos modelos moleculares de bolas y varillas: se giran con el dedo.';
  const medio = (a, b, k = 0.5) => a.map((x, i) => x + (b[i] - x) * k);
  // El arco de un ángulo (puntos en el sistema del modelo), a 0,5 del vértice, y dónde va su rótulo.
  function arcoDe(m) {
    const [a, v, b] = m.arco.ids.map(i => local(m, i)), u = p => { const w = p.map((x, i) => x - v[i]), L = Math.hypot(...w); return w.map(x => x / L); };
    const g = q => Math.atan2(q[1], q[0]), g0 = g(u(a)); let dg = g(u(b)) - g0;
    if (dg > 1e-9) dg -= 2 * Math.PI;                                  // por la derecha, del H de arriba al otro carbono
    const pt = (t, r) => [v[0] + r * Math.cos(g0 + dg * t), v[1] + r * Math.sin(g0 + dg * t), v[2]];
    return { puntos: Array.from({ length: 13 }, (_, i) => pt(i / 12, 0.52)), rotulo: pt(0.5, 1.08) };
  }

  // ---------- La mesada y sus objetos ----------
  // f: 'caja' | 'cil' | 'cono' | 'esf' | 'torno' (perfil [radio, altura]); en: centro (o el pie, en el torno).
  const MATRAZ = [[0, 0], [0.5, 0], [0.54, 0.08], [0.17, 0.85], [0.17, 1.2], [0.21, 1.24]];
  const NIVEL = [[0, 0.02], [0.47, 0.02], [0.5, 0.09], [0.35, 0.44], [0, 0.44]];
  const FRASCO = [[0, 0], [0.36, 0], [0.38, 0.05], [0.38, 0.75], [0.16, 0.95], [0.16, 1.08], [0, 1.08]];
  function escenario(d) {
    const out = [{ f: 'caja', en: [0, -0.09, -0.2], tam: [8.2, 0.18, 5], mat: 'mesada' }, { f: 'caja', en: [0, -0.24, -0.2], tam: [8, 0.12, 4.8], mat: 'canto' }];
    const matraz = (x, z) => out.push({ f: 'torno', perfil: NIVEL, en: [x, 0, z], mat: 'liquido' }, { f: 'torno', perfil: MATRAZ, en: [x, 0, z], mat: 'vidrio', op: 0.45 });
    const cuaderno = () => out.push({ f: 'caja', en: [-2.7, 0.04, 1.55], tam: [1.5, 0.08, 1], mat: 'papel' }, { f: 'caja', en: [-2.7, 0.085, 1.4], tam: [1.1, 0.01, 0.04], mat: 'linea' },
      { f: 'caja', en: [-2.7, 0.085, 1.65], tam: [1.1, 0.01, 0.04], mat: 'linea' }, { f: 'cil', en: [-1.65, 0.06, 1.6], tam: [0.055, 1, 0.055], giro: [90, 0, 25], mat: 'lapiz' });
    cuaderno();
    if (d.caso === 'simple') {                                         // la caja del juego de modelos, con piezas sueltas
      out.push({ f: 'caja', en: [0, 0.05, -1.75], tam: [2.6, 0.1, 1.1], mat: 'caja' });
      for (const [x, z, a, b] of [[0, -1.2, 2.6, 0.08], [0, -2.3, 2.6, 0.08], [-1.3, -1.75, 0.08, 1.18], [1.3, -1.75, 0.08, 1.18], [0.1, -1.75, 0.06, 1.1]]) out.push({ f: 'caja', en: [x, 0.16, z], tam: [a, 0.32, b], mat: 'cajaOsc' });
      for (const [x, z] of [[-1, -1.5], [-0.62, -1.9], [-0.25, -1.55]]) out.push({ f: 'esf', en: [x, 0.33, z], tam: [0.24], el: 'C' });
      for (const [x, z] of [[0.4, -1.5], [0.72, -1.9], [1.02, -1.55]]) out.push({ f: 'esf', en: [x, 0.27, z], tam: [0.17], el: 'H' });
      matraz(-2.5, -2);
    }
    if (d.caso === 'lados') {                                          // un matraz por isómero (son dos sustancias) y dos libros
      matraz(-0.62, -1.9); matraz(0.62, -1.9);
      out.push({ f: 'caja', en: [-3.2, 0.13, -1.9], tam: [1.3, 0.26, 0.9], mat: 'lata' }, { f: 'caja', en: [-3.15, 0.36, -1.9], tam: [1.1, 0.2, 0.8], giro: [0, 14, 0], mat: 'espejo' });
    }
    if (d.caso === 'cadena') {                                         // una lata de combustible: ahí hay alcanos de cinco carbonos
      out.push({ f: 'caja', en: [0, 0.75, -1.9], tam: [1.3, 1.5, 0.7], mat: 'lata' }, { f: 'caja', en: [0, 0.75, -1.54], tam: [0.8, 0.8, 0.03], mat: 'papel' },
        { f: 'caja', en: [0, 1.75, -1.9], tam: [0.7, 0.08, 0.12], mat: 'lataOsc' }, { f: 'caja', en: [-0.31, 1.62, -1.9], tam: [0.08, 0.26, 0.12], mat: 'lataOsc' },
        { f: 'caja', en: [0.31, 1.62, -1.9], tam: [0.08, 0.26, 0.12], mat: 'lataOsc' }, { f: 'cil', en: [0.52, 1.6, -1.9], tam: [0.12, 0.2, 0.12], mat: 'tapa' });
      matraz(2.2, -2.1);
    }
    if (d.caso === 'recto') {                                          // el soplete de acetileno: cilindro, manguera y llama
      out.push({ f: 'cil', en: [0, 0.75, -1.95], tam: [0.36, 1.5, 0.36], mat: 'cilindro' }, { f: 'esf', en: [0, 1.5, -1.95], tam: [0.36], mat: 'cilindro' },
        { f: 'cil', en: [0, 1.96, -1.95], tam: [0.11, 0.26, 0.11], mat: 'laton' }, { f: 'tubo', puntos: [[0.1, 1.98, -1.95], [0.65, 1.9, -1.9], [0.85, 0.9, -1.75], [0.85, 0.2, -1.55], [1.1, 0.28, -1.4]], r: 0.055, mat: 'tapa' },
        { f: 'cil', en: [1.5, 0.34, -1.35], tam: [0.08, 0.95, 0.08], giro: [0, 0, 83], mat: 'laton' }, { f: 'caja', en: [1.65, 0.13, -1.35], tam: [0.2, 0.26, 0.3], mat: 'soporte' },
        { f: 'cono', en: [2.35, 0.44, -1.35], tam: [0.13, 0.75, 0.13], giro: [0, 0, -83], mat: 'llama', op: 0.7 }, { f: 'cono', en: [2.15, 0.42, -1.35], tam: [0.07, 0.34, 0.07], giro: [0, 0, -83], mat: 'llamaDentro' });
    }
    if (d.caso === 'anillos') {                                        // un frasco ámbar por sustancia
      for (const x of [-2.6, 2.6]) out.push({ f: 'torno', perfil: FRASCO, en: [x, 0, -1.5], mat: 'ambar' }, { f: 'cil', en: [x, 1.17, -1.5], tam: [0.2, 0.2, 0.2], mat: 'tapa' }, { f: 'cil', en: [x, 0.42, -1.5], tam: [0.39, 0.4, 0.39], mat: 'papel' });
    }
    return out;
  }
  // Los soportes: una base y un poste hasta el modelo (los dos anillos comparten uno).
  function soportes(d) {
    const ms = lista(d.modelos), uno = d.caso === 'anillos';
    return (uno ? ms.slice(-1) : ms).map(m => { const p = enMesada(m, m.apoyo); return { x: m.en[0], z: m.en[2], hasta: p, base: uno ? 0.75 : 0.62 }; });
  }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const col = c => `var(--${c}, ${VAR[c]})`;
  const colEl = t => { try { return El.color(t, 'claro'); } catch (e) { return '#6b6b6b'; } };
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 280, E = 60;
    const p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const mesada = [[-4.1, 0, -2.7], [4.1, 0, -2.7], [4.1, 0, 2.3], [-4.1, 0, 2.3]].map(p2);
    return { W, H, mesada, soportes: soportes(d).map(s => [p2([s.x, 0, s.z]), p2(s.hasta)]), modelos: lista(d.modelos).map(m => {
      const at = m.atomos.map((a, i) => ({ t: a.t, p: p2(atomo(m, i)) })), arco = m.arco ? arcoDe(m) : null, l = m.lamina;
      const esq = l ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => p2(enMesada(m, l.eje === 'y' ? [a * l.tam[0] / 2, l.medio, b * l.tam[1] / 2] : [a * l.tam[0] / 2, l.medio + b * l.tam[1] / 2, 0]))) : null;
      return { atomos: at, enlaces: m.enlaces, lamina: esq, arco: arco && { puntos: arco.puntos.map(p => p2(enMesada(m, p))), rotulo: p2(enMesada(m, arco.rotulo)), texto: m.arco.texto },
        cota: m.cota ? { a: at[m.cota.a].p, b: at[m.cota.b].p, texto: m.cota.texto } : null, rotulo: m.rotulo, en: p2(rotuloEn(d, m)) };
    }) };
  }
  const rotuloEn = (d, m) => (d.caso === 'anillos' ? (m.id === 'benceno' ? [m.en[0], 0.12, m.en[2] + 1.4] : [m.en[0], m.en[1] + 1.55, m.en[2]]) : [m.en[0], 0.12, m.en[2] + 1.05]);
  const pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  function dibujar(d) {
    const pl = plano(d), s = [`<polygon class="kit-escenario" data-prueba="1" points="${pts(pl.mesada)}" fill="${OBJ.mesada}" stroke="currentColor" stroke-opacity="0.35"/>`];
    const texto = (p, t, c, ancla = 'middle') => `<text x="${n(p[0])}" y="${n(p[1])}" text-anchor="${ancla}" fill="${c ? col(c) : 'currentColor'}" font-size="12" font-weight="700">${esc(t)}</text>`;
    for (const [a, b] of pl.soportes) s.push(`<line class="kit-soporte" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${OBJ.poste}" stroke-width="4"/>`);
    for (const m of pl.modelos) {
      if (m.lamina) s.push(`<polygon class="kit-lamina" points="${pts(m.lamina)}" fill="${OBJ.vidrio}" fill-opacity="0.45" stroke="currentColor" stroke-opacity="0.5"/>`);
      const cosas = m.enlaces.map(e => ({ z: (m.atomos[e.a].p[2] + m.atomos[e.b].p[2]) / 2 - 0.01, s: varillas(m.atomos[e.a].p, m.atomos[e.b].p, e.orden) }))
        .concat(m.atomos.map(a => ({ z: a.p[2], s: `<circle class="kit-atomo" cx="${n(a.p[0])}" cy="${n(a.p[1])}" r="${a.t === 'H' ? 6 : 9}" fill="${colEl(a.t)}" stroke="var(--card, #fffaf6)" stroke-width="1"/>` })));
      s.push(...cosas.sort((a, b) => a.z - b.z).map(c => c.s));
      if (m.arco) s.push(`<polyline points="${pts(m.arco.puntos)}" fill="none" stroke="${col('c-d')}" stroke-width="2.5"/>`, texto(m.arco.rotulo, m.arco.texto, 'c-d'));
      if (m.cota) s.push(`<line x1="${n(m.cota.a[0])}" y1="${n(m.cota.a[1])}" x2="${n(m.cota.b[0])}" y2="${n(m.cota.b[1])}" stroke="${col('c-f')}" stroke-width="2" stroke-dasharray="5 4"/>`, texto(medio(m.cota.a, m.cota.b), m.cota.texto, 'c-f'));
      s.push(texto([m.en[0], m.en[1] + 12], m.rotulo));
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }
  function varillas(a, b, orden) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, k = Math.floor(orden);
    return Array.from({ length: k }, (_, i) => { const o = (i - (k - 1) / 2) * 5; return `<line x1="${n(a[0] + nx * o)}" y1="${n(a[1] + ny * o)}" x2="${n(b[0] + nx * o)}" y2="${n(b[1] + ny * o)}" stroke="${orden > 1 ? col('c-h') : OBJ.varilla}" stroke-width="${k > 1 ? 2.5 : 4}"/>`; }).join('');
  }

  const forma = d => JSON.stringify([d.caso, d.vista || null, lista(d.modelos).map(m => [m.id, !!m.lamina, !!m.cota, !!m.arco])]);
  // Mallas de la escena viva (presupuesto: 60). Los átomos y varillas de un modelo van juntos, por color.
  const mallas = d => escenario(d).length + soportes(d).length * 2 + lista(d.modelos).reduce((s, m) => s + (m.mitad.length ? 2 : 1) * 2 + 1 + (m.enlaces.some(e => e.orden > 1) ? 1 : 0) + (m.mitad.length ? 1 : 0)
    + (m.aro ? 1 : 0) + (m.lamina ? 2 : 0) + (m.cota ? 5 : 0) + (m.arco ? 1 : 0) + (m.vuelta ? 2 : 0), 0);

  // ---------- En vivo ----------
  function ubicar(T, grupo, camara, h) {
    const vs = grupo.userData.vivos || [], c = grupo.worldToLocal(camara.position.clone()), L = Math.hypot(c.x, c.z) || 1;
    const f = [c.x / L, 0, c.z / L], der = [f[2], 0, -f[0]];            // hacia la cámara y hacia la derecha de quien mira
    const corre = (p, fx, dx) => [p[0] + f[0] * fx + der[0] * dx, p[1], p[2] + f[2] * fx + der[2] * dx];
    const dx = m => m.en[0] * der[0] + m.en[2] * der[2], fondo = m => m.en[0] * f[0] + m.en[2] * f[2];
    for (const v of vs) {
      // Si un modelo queda detrás del otro, el nombre del de atrás se corre a un costado para no caer sobre el de adelante.
      const otro = (vs.find(w => w !== v) || v).md, sep = dx(v.md) - dx(otro), atras = fondo(v.md) < fondo(otro) - 1e-6;
      const costado = atras && Math.abs(sep) < 2 ? (sep < 0 ? -1 : 1) * 1.7 * (1 - Math.abs(sep) / 2) : 0;
      const m = v.md, lado = m.en[0] * der[0] + m.en[2] * der[2] < 0 ? -1 : 1;
      if (v.nombre) h.moverEtiqueta(v.nombre, v.V(m.id === 'ciclohexano' ? [m.en[0], m.en[1] + 1.55, m.en[2]] : corre([m.en[0], f[2] < -0.3 && m.id !== 'benceno' ? 0.5 : 0.12, m.en[2]], m.id === 'benceno' ? 1.4 : 1.05, m.id === 'benceno' ? 0 : costado)));
      if (v.cota) h.moverEtiqueta(v.cota, v.V(corre([m.en[0], medio(atomo(m, m.cota.a), atomo(m, m.cota.b))[1], m.en[2]], 0.6, lado * 1.15)));
      if (v.arco) h.moverEtiqueta(v.arco, v.V(corre(enMesada(m, arcoDe(m).rotulo), 0.55, 0)));
    }
  }
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.caso, d.vista || null]),
    distancia: d => d.distancia || 8.2, distMin: 4, distMax: 14,
    forma: d => forma(d),
    tocar: o => (o && o.userData && o.userData.texto) || '',
    construir(T, grupo, d, e, h) {
      const k = ESC[d.caso] || 0.7, V = p => new T.Vector3(...aEsc(d, p)), W = p => new T.Vector3(p[0] * k, p[1] * k, p[2] * k), arriba = new T.Vector3(0, 1, 0);
      const color = c => h.varCss(`--${c}`, VAR[c]), oscuro = h.oscuro(), cEl = t => El.color(t, oscuro ? 'oscuro' : 'claro');
      const seg = h.SEG, malla = (geo, c, o) => new T.Mesh(geo, h.material(c, o));
      const trans = op => ({ transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide });
      for (const c of escenario(d)) {
        const t = c.tam || [], extra = c.op ? trans(c.op) : c.f === 'torno' ? { side: T.DoubleSide } : undefined;
        const geo = c.f === 'caja' ? new T.BoxGeometry(t[0] * k, t[1] * k, t[2] * k) : c.f === 'cil' ? new T.CylinderGeometry(t[0] * k, t[0] * k, t[1] * k, 16)
          : c.f === 'cono' ? new T.CylinderGeometry(0, t[0] * k, t[1] * k, 14) : c.f === 'esf' ? new T.SphereGeometry(t[0] * k, 16, 10)
          : c.f === 'tubo' ? new T.TubeGeometry(new T.CatmullRomCurve3(c.puntos.map(V)), 24, c.r * k, 6) : new T.LatheGeometry(c.perfil.map(q => new T.Vector2(q[0] * k, q[1] * k)), 20);
        const m = malla(geo, c.el ? cEl(c.el) : OBJ[c.mat === 'mesada' && oscuro ? 'mesadaOsc' : c.mat], extra);
        if (c.f !== 'tubo') m.position.copy(V(c.en));
        if (c.giro) m.rotation.set(...c.giro.map(rad));
        grupo.add(m);
      }
      for (const s of soportes(d)) {
        const base = malla(new T.CylinderGeometry(s.base * 0.92 * k, s.base * k, 0.14 * k, seg), OBJ.soporte); base.position.copy(V([s.x, 0.07, s.z])); grupo.add(base);
        const pie = V([s.x, 0.1, s.z]), top = V(s.hasta); top.x = pie.x; top.z = pie.z; grupo.add(h.barra(pie, top, 0.045 * k, OBJ.poste));
      }
      // Muchas copias de una misma forma en una sola malla (átomos o varillas del mismo color).
      const copias = (geo, c, mats) => { const m = new T.InstancedMesh(geo, h.material(c), mats.length); mats.forEach((q, i) => m.setMatrixAt(i, q)); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; return m; };
      const vivos = [];
      for (const md of lista(d.modelos)) {
        const raiz = new T.Group(), alta = new T.Group(); raiz.position.copy(V(md.en)); raiz.add(alta); grupo.add(raiz);
        const P = md.atomos.map(a => W(a.pos)), esAlta = i => md.mitad.includes(i);
        for (const [donde, es] of md.mitad.length ? [[raiz, i => !esAlta(i)], [alta, esAlta]] : [[raiz, () => true]]) {
          for (const t of ['C', 'H']) {
            const mats = P.filter((_, i) => es(i) && md.atomos[i].t === t).map(p => new T.Matrix4().makeTranslation(p.x, p.y, p.z));
            if (mats.length) donde.add(copias(new T.SphereGeometry((t === 'C' ? 0.31 : 0.21) * k, 18, 12), cEl(t), mats));
          }
          const simples = [], varios = [];
          for (const en of md.enlaces) {
            if (!(es(en.a) && es(en.b)) && !(donde === raiz && esAlta(en.a) !== esAlta(en.b))) continue;
            const A = P[en.a], B = P[en.b], v = B.clone().sub(A), L = v.length(), u = v.clone().normalize(), nn = Math.floor(en.orden);
            const lado = new T.Vector3().crossVectors(u, new T.Vector3(0, 0, 1)).normalize().multiplyScalar(0.13 * k);
            for (let i = 0; i < nn; i++) {
              const c = A.clone().addScaledVector(v, 0.5).addScaledVector(lado, i - (nn - 1) / 2), r = (nn > 1 ? 0.045 : 0.075) * k;
              (nn > 1 ? varios : simples).push(new T.Matrix4().compose(c, new T.Quaternion().setFromUnitVectors(arriba, u), new T.Vector3(r, L, r)));
            }
          }
          if (simples.length) donde.add(copias(new T.CylinderGeometry(1, 1, 1, 10), OBJ.varilla, simples));
          if (varios.length) donde.add(copias(new T.CylinderGeometry(1, 1, 1, 10), color('c-h'), varios));
        }
        if (md.aro) { const a = malla(new T.TorusGeometry(md.aro * k, 0.045 * k, 8, 36), color('c-h')); a.rotation.x = Math.PI / 2; raiz.add(a); }
        if (md.lamina) {
          const l = md.lamina, geo = new T.BoxGeometry(l.tam[0] * k, l.eje === 'y' ? 0.03 * k : l.tam[1] * k, l.eje === 'y' ? l.tam[1] * k : 0.03 * k);
          const g = malla(geo, OBJ.vidrio, trans(oscuro ? 0.3 : 0.42)); g.position.y = l.medio * k; g.renderOrder = 3; raiz.add(g);
          const b = new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: new T.Color(oscuro ? '#cfe6ef' : '#5d8696') })); b.position.y = l.medio * k; raiz.add(b);
        }
        const v = { raiz, alta, md };
        if (md.cota) {                                                  // la distancia entre los CH₃, a trazos
          const A = P[md.cota.a], B = P[md.cota.b];
          for (let i = 0; i < 5; i++) raiz.add(h.barra(A.clone().lerp(B, 0.1 + i * 0.165), A.clone().lerp(B, 0.1 + i * 0.165 + 0.11), 0.035 * k, color('c-f')));
          v.cota = h.etiqueta(V(md.en), md.cota.texto, { color: 'c-f' });
        }
        if (md.arco) {
          raiz.add(malla(new T.TubeGeometry(new T.CatmullRomCurve3(arcoDe(md).puntos.map(W)), 20, 0.035 * k, 6), color('c-d')));
          v.arco = h.etiqueta(V(md.en), md.arco.texto, { color: 'c-d' });
        }
        if (md.vuelta) {                                               // la flecha curva: hacia dónde gira la mitad de arriba
          const y = Math.max(...md.atomos.map(a => a.pos[1])) + 0.3, arco = [];
          for (let i = 0; i <= 16; i++) { const g = rad(-20 + i * 15); arco.push(W([0.55 * Math.cos(g), y, 0.55 * Math.sin(g)])); }
          alta.add(malla(new T.TubeGeometry(new T.CatmullRomCurve3(arco), 24, 0.035 * k, 6), color('c-d')));
          const f = arco[16].clone().sub(arco[15]).normalize(), cono = malla(new T.CylinderGeometry(0, 0.11 * k, 0.26 * k, 12), color('c-d'));
          cono.position.copy(arco[16]).addScaledVector(f, 0.1 * k); cono.quaternion.setFromUnitVectors(arriba, f); alta.add(cono);
        }
        v.nombre = h.etiqueta(V(rotuloEn(d, md)), md.rotulo);
        raiz.userData.texto = `${md.rotulo}: ${md.formula}.`;
        vivos.push(v);
      }
      grupo.userData.vivos = vivos;
      // Los rótulos van siempre del lado de quien mira: antes de cada cuadro se ubican según dónde está la cámara, así
      // no quedan detrás del modelo al girar la mesada.
      const faro = grupo.children.find(o => o.isMesh);
      faro.frustumCulled = false;
      faro.onBeforeRender = (r, esc3, camara) => ubicar(T, grupo, camara, h);
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: vivos.map(v => v.raiz), aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const vs = grupo.userData.vivos;
      if (!vs || vs.length !== lista(d.modelos).length) return false;
      const V = p => new T.Vector3(...aEsc(d, p));
      d.modelos.forEach((m, i) => {
        const v = vs[i];
        v.raiz.rotation.y = rad(m.giro); v.alta.rotation.y = rad(m.giroMitad);
        v.md = m; v.V = V;
      });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'quim-hidrocarburos-3d', dibujar, alt, montar, plano, girar, forma, mallas, escenario, arcoDe, OBJ, VAR, spec: SPEC };
});
