/*
 * Pieza «quim-iones-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): dos filas de iones sobre una mesa de trabajo. Cada
 * catión (naranja) lleva un perno por carga y cada anión (turquesa), un hueco por carga; las filas se acercan solas. Si
 * todo calza, atrás aparece la sustancia: salero, pizarra con tizas, balde de cal, lija o batería. No calcula nada
 * (regla 1): recibe `datos` de nucleo/iones3d.js. Los objetos son de prueba (data-prueba en el respaldo).
 * Las dos cuentas quedan siempre del lado de quien mira y el resultado, arriba: no se pisan al girar. La pared es un plano de una sola
 * cara: vista desde atrás no se dibuja y no tapa.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c' };
  const OBJ = {
    mesa: '#c9ae88', base: '#8c7460', pared: '#e4ddd2', paredOsc: '#575062', zocalo: '#cfc5b8', zocaloOsc: '#443e4d',
    vidrio: '#dfe9ee', metal: '#9aa4ae', oscuro: '#3a3f47', blanco: '#f7f5f0', pizarra: '#3f5a4c', marco: '#b98d5c',
    balde: '#7f8b97', adobe: '#c9a58c', mango: '#d9bd8c', lija: '#7a6a5e', madera: '#dcc199', bateria: '#4a505a', tapa: '#6d7480', etiqueta: '#f0e3b0',
  };
  const VISTA = { giro: -28, inclinacion: 27 }, YC = 0.95;
  const vistaDe = d => d.vista || VISTA;
  const alt = d => d.alt || 'Iones que calzan por sus cargas, en 3D: se gira con el dedo.';
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const n = x => Math.round(x * 10) / 10;

  // Respaldo plano: las dos filas vistas desde arriba, con sus pernos y huecos, y los tres rótulos.
  function dibujar(d) {
    const E = 82, X = x => 160 + x * E, yA = 90, yC = yA + 36 + (d.sep - 0.44) * 60, H = 230, p = [];
    const col = c => `var(--${c}, ${VAR[c]})`;
    for (const b of d.aniones) {
      p.push(`<rect class="kit-anion" x="${n(X(b.x - b.ancho / 2) + 1)}" y="${yA}" width="${n(b.ancho * E - 2)}" height="34" rx="3" fill="${col('c-i')}"/>`);
      for (const x of b.cargas) p.push(`<rect class="kit-hueco" x="${n(X(x) - 6)}" y="${yA + 20}" width="12" height="14" fill="#fff" stroke="${col('c-h')}" stroke-width="2"/>`);
    }
    for (const b of d.cationes) {
      p.push(`<rect class="kit-cation" x="${n(X(b.x - b.ancho / 2) + 1)}" y="${n(yC)}" width="${n(b.ancho * E - 2)}" height="34" rx="3" fill="${col('c-o')}"/>`);
      for (const x of b.cargas) p.push(`<rect class="kit-perno" x="${n(X(x) - 4)}" y="${n(yC - 12)}" width="8" height="12" fill="${col('c-h')}"/>`);
    }
    const t = (y, s, c) => `<text x="160" y="${y}" text-anchor="middle" font-size="15" font-weight="700" fill="${c}">${esc(s)}</text>`;
    p.push(t(28, d.rotulos.arriba, d.neutra ? 'currentColor' : col('c-h')), t(74, d.rotulos.anion, col('c-i')), t(222, d.rotulos.cation, col('c-o')));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 ${H}" width="320" height="${H}" role="img" data-prueba="1" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${p.join('')}</svg>`;
  }
  const forma = d => JSON.stringify([d.caso, d.cationes.length, d.aniones.length, d.neutra]);
  // Partes de cada sustancia: [tipo, medidas, color, posición, rotación?, opacidad?]. Apoyan en y = 0.
  const PARTES = {
    nacl: [
      ['cil', [0.36, 0.42, 1.0], 'vidrio', [-0.35, 0.5, 0], null, 0.42], ['cil', [0.31, 0.37, 0.62], 'blanco', [-0.35, 0.33, 0]], ['cil', [0.3, 0.38, 0.24], 'metal', [-0.35, 1.12, 0]],
      ...[[0, 0], [0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]].map(([x, z]) => ['cil', [0.025, 0.025, 0.02], 'oscuro', [-0.35 + x, 1.245, z]]),
      ['cil', [0.5, 0.36, 0.08], 'metal', [0.62, 0.04, 0.1]], ['cono', [0.4, 0.34], 'blanco', [0.62, 0.24, 0.1]],
    ],
    caco3: [
      ['caja', [2.0, 1.25, 0.06], 'pizarra', [0, 0.72, -0.2], [-0.12, 0, 0]], ['caja', [2.14, 0.09, 0.12], 'marco', [0, 1.36, -0.28], [-0.12, 0, 0]], ['caja', [2.14, 0.09, 0.3], 'marco', [0, 0.08, -0.05]],
      ['caja', [0.09, 1.3, 0.12], 'marco', [-1.03, 0.72, -0.2], [-0.12, 0, 0]], ['caja', [0.09, 1.3, 0.12], 'marco', [1.03, 0.72, -0.2], [-0.12, 0, 0]],
      // Trazos de tiza en la pizarra y tres tizas en el borde.
      ['caja', [0.9, 0.035, 0.02], 'blanco', [-0.3, 1.0, -0.19], [-0.12, 0, 0.05]], ['caja', [1.2, 0.035, 0.02], 'blanco', [-0.15, 0.8, -0.165], [-0.12, 0, -0.03]], ['caja', [0.6, 0.035, 0.02], 'blanco', [-0.45, 0.6, -0.14], [-0.12, 0, 0.04]],
      ['cil', [0.06, 0.06, 0.5], 'blanco', [-0.5, 0.19, 0.04], [0, 0, 1.571]], ['cil', [0.06, 0.06, 0.34], 'blanco', [0.1, 0.19, 0.04], [0, 0.2, 1.571]], ['cil', [0.06, 0.06, 0.44], 'blanco', [0.65, 0.19, 0.02], [0, -0.15, 1.571]],
    ],
    caoh2: [
      ['cil', [0.55, 0.42, 0.85], 'balde', [-0.35, 0.43, 0]], ['cil', [0.5, 0.5, 0.05], 'blanco', [-0.35, 0.85, 0]], ['aro', [0.55, 0.03], 'metal', [-0.35, 0.86, 0], [1.571, 0, 0]], ['asa', [0.55, 0.025], 'oscuro', [-0.35, 0.86, 0], [0, 0.3, 0]],
      ['cil', [0.04, 0.05, 0.9], 'mango', [-0.18, 1.15, 0.05], [0, 0, -0.5]],
      ['caja', [0.8, 0.28, 0.4], 'adobe', [0.72, 0.14, 0]], ['caja', [0.8, 0.28, 0.4], 'blanco', [0.72, 0.43, 0]], ['caja', [0.4, 0.28, 0.4], 'blanco', [0.92, 0.72, 0]],
    ],
    al2o3: [
      ['caja', [2.0, 0.12, 0.7], 'madera', [0, 0.06, 0.05]], ['caja', [0.85, 0.36, 0.5], 'mango', [-0.4, 0.34, 0.05]], ['caja', [0.88, 0.05, 0.53], 'lija', [-0.4, 0.15, 0.05]], ['caja', [0.04, 0.3, 0.53], 'lija', [-0.84, 0.29, 0.05]], ['caja', [0.04, 0.3, 0.53], 'lija', [0.04, 0.29, 0.05]],
      ['cil', [0.24, 0.24, 0.62], 'lija', [0.62, 0.36, 0.05], [1.571, 0, 0.3]], ['cil', [0.15, 0.15, 0.64], 'mango', [0.62, 0.36, 0.05], [1.571, 0, 0.3]], ['caja', [0.95, 1.05, 0.03], 'lija', [0.15, 0.66, -0.4], [-0.15, 0, 0]],
      ['granos', [0.88, 0.98], 'blanco', [0.15, 0.66, -0.375], [-0.15, 0, 0]],
    ],
    h2so4: [
      ['caja', [1.6, 0.85, 0.8], 'bateria', [0, 0.43, 0]], ['caja', [1.68, 0.14, 0.88], 'tapa', [0, 0.92, 0]], ['caja', [1.0, 0.4, 0.02], 'etiqueta', [0, 0.45, 0.41]],
      ['cil', [0.1, 0.12, 0.2], 'metal', [-0.6, 1.08, 0.15]], ['cil', [0.1, 0.12, 0.2], 'metal', [0.6, 1.08, 0.15]],
      ...[-0.3, -0.1, 0.1, 0.3].map(x => ['cil', [0.07, 0.07, 0.06], 'oscuro', [x, 1.02, -0.18]]),
      // El signo de cada borne en la etiqueta y los dos cables.
      ['caja', [0.2, 0.05, 0.03], 'oscuro', [-0.32, 0.45, 0.42]], ['caja', [0.2, 0.05, 0.03], 'oscuro', [0.32, 0.45, 0.42]], ['caja', [0.05, 0.2, 0.03], 'oscuro', [0.32, 0.45, 0.42]],
      ['asa', [0.22, 0.045], 'oscuro', [-0.82, 1.14, 0.15]], ['asa', [0.22, 0.045], 'oscuro', [0.82, 1.14, 0.15]],
    ],
  };
  const mallas = d => 5 + PARTES[d.caso].length + d.cationes.reduce((s, b) => s + 1 + b.cargas.length, 0) + d.aniones.reduce((s, b) => s + 1 + 2 * b.cargas.length, 0);

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena, d.vista || null]),
    distancia: d => d.distancia || 7.9,
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), color = c => h.varCss(`--${c}`, VAR[c]), mat = (c, o) => h.material(c, o);
      const malla = (geo, c, pos, rot, padre, op) => { const m = new T.Mesh(geo, mat(c, op ? { transparent: true, opacity: op } : undefined)); m.position.set(...pos); if (rot) m.rotation.set(...rot); (padre || grupo).add(m); return m; };
      const raiz = new T.Group(); raiz.position.y = -YC; grupo.add(raiz);
      // El taller: tablero, tarima del fondo y pared con zócalo (una sola cara).
      const tablero = malla(new T.BoxGeometry(3.9, 0.12, 3.5), OBJ.mesa, [0, -0.06, -0.2], null, raiz);
      malla(new T.BoxGeometry(2.7, 0.16, 1.25), OBJ.base, [0, 0.08, -1.2], null, raiz);
      const pared = (w, a, c, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, a), new T.MeshBasicMaterial({ color: new T.Color(c) })); m.position.set(0, y, z); raiz.add(m); return m; };
      pared(3.7, 2.1, osc ? OBJ.paredOsc : OBJ.pared, 1.05, -1.93);
      pared(3.7, 0.4, osc ? OBJ.zocaloOsc : OBJ.zocalo, 0.2, -1.92);
      const A = d.alto, F = 0.4;
      const fila = (l, c) => { const g = new T.Group(); g.userData.dice = true; raiz.add(g); for (const b of l) malla(new T.BoxGeometry(b.ancho - 0.04, A, F), color(c), [b.x, A / 2, 0], null, g); return g; };
      const an = fila(d.aniones, 'c-i'), ca = fila(d.cationes, 'c-o'), r = Math.min(0.11, d.u * 0.27);
      an.userData.texto = d.nombres.anion; ca.userData.texto = d.nombres.cation;
      for (const b of d.aniones) for (const x of b.cargas) {
        malla(new T.RingGeometry(r * 1.15, r * 1.65, h.SEG), color('c-h'), [x, A / 2, F / 2 + 0.004], null, an);
        malla(new T.CircleGeometry(r * 1.2, h.SEG), '#17131c', [x, A / 2, F / 2 + 0.003], null, an);
      }
      for (const b of d.cationes) for (const x of b.cargas) malla(new T.CylinderGeometry(r, r, 0.26, 14), color('c-h'), [x, A / 2, -F / 2 - 0.13], [Math.PI / 2, 0, 0], ca);
      // La sustancia, sobre la tarima.
      const ob = new T.Group(); ob.position.set(0, 0.16, -1.2); ob.userData.dice = true; ob.userData.texto = d.nombres.objeto; raiz.add(ob);
      for (const [tipo, m, c, pos, rot, op] of PARTES[d.caso]) {
        if (tipo === 'granos') {
          // Los granos de la lija: puntos claros sobre el papel, en posiciones fijas.
          const ps = []; for (let i = 0; i < 260; i++) ps.push(new T.Vector3((((i * 0.61803) % 1) - 0.5) * m[0], (((i * 0.75488) % 1) - 0.5) * m[1], 0));
          const p = new T.Points(new T.BufferGeometry().setFromPoints(ps), new T.PointsMaterial({ color: new T.Color(OBJ[c]), size: 0.028 })); p.position.set(...pos); p.rotation.set(...rot); ob.add(p); continue;
        }
        const geo = tipo === 'caja' ? new T.BoxGeometry(...m) : tipo === 'cil' ? new T.CylinderGeometry(m[0], m[1], m[2], h.SEG) : tipo === 'cono' ? new T.ConeGeometry(m[0], m[1], h.SEG)
          : new T.TorusGeometry(m[0], m[1], 8, h.SEG, tipo === 'asa' ? Math.PI : Math.PI * 2);
        malla(geo, OBJ[c], pos, rot, ob, op);
      }
      // Arriba, sobre el eje de giro, el resultado. Abajo, siempre del lado de quien mira, las dos cuentas: se reubican en
      // cada cuadro (al girar con el dedo no se llama a mover) y así no se pisan ni quedan detrás de la figura.
      const V = (x, y, z) => new T.Vector3(x, y - YC, z);
      h.etiqueta(V(0, 2.72, 0), d.rotulos.arriba, d.neutra ? {} : { color: 'c-h' });
      const eC = h.etiqueta(V(-0.8, 0.1, 1.9), d.rotulos.cation, { color: 'c-o' }), eA = h.etiqueta(V(0.8, 0.1, 1.9), d.rotulos.anion, { color: 'c-i' });
      tablero.onBeforeRender = () => {
        const g = grupo.rotation.y, c = Math.cos(g), s = Math.sin(g), en = x => V(x * c - 2.1 * s, 0.1, x * s + 2.1 * c);
        h.moverEtiqueta(eC, en(-0.8)); h.moverEtiqueta(eA, en(0.8));
      };
      grupo.userData.vivos = { an, ca, ob, antes: null };
      SPEC.mover(T, grupo, d);
      return { tocables: [an, ca, ob], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      q.an.position.z = 0.15; q.ca.position.z = 0.15 + d.sep;
      q.ob.visible = d.aparece;
      if (q.antes === false && d.aparece && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.ob);
      q.antes = d.aparece;
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'quim-iones-3d', dibujar, alt, montar, forma, mallas, OBJ, VAR, PARTES };
});
