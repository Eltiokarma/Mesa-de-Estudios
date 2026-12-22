/*
 * Pieza «ari-divisibilidad-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2, §6 y §7): cubitos que se parten en grupos de d y los
 * que sobran. Un cubo de 1000 con placas, barras y sueltos sobre un escritorio; capas de 100 en una tarima de almacén;
 * paquetes de caramelos en el puesto de doña Juana, y un bloque a × b × c en un banco de carpintero. No calcula nada
 * (regla 1): qué grupos hay, dónde van y cuánto sobra lo da nucleo/divisibilidad3d.js.
 *
 * datos = lo que devuelve Divisibilidad3D.escena(…).datos:
 *   escena, caso, vista, distancia, centro, escala, junto (0: todo junto y sin agrupar; 1: separado y con color), alt
 *   prismas: [{ en, tam, tipo: 'grupo' | 'sobra' | 'falta', g }]   en cubitos; las rayas finas marcan cada cubito
 *   caramelos: n   (puesto) los que no completan un paquete · rotulos: [{ en, texto, color? }]
 * Colores de la unidad: turquesa, los grupos de d (dos tonos para contarlos); naranja, lo que sobra; violeta, el cubito que
 * falta. El escenario va en tonos apagados. Objetos de prueba, armados con código.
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
  const rad = g => g * Math.PI / 180, lista = x => (Array.isArray(x) ? x : []);
  const VAR = { 'c-i': '#07746e', 'c-f': '#6b3dbd', 'c-o': '#a95300' };
  const OBJ = {
    cubito: '#ead7b4', mesa: '#c3a184', tabla: '#d6b88e', oscura: '#8d7363', piso: '#cfc8be', carton: '#d2b48c', cinta: '#efe6d2',
    cuaderno: '#8db4da', hoja: '#f6f1e8', lapiz: '#e9c84f', punta: '#5e4a44', toldo: '#d99a9a', crema: '#f3e9d6', piel: '#b98a6c', manta: '#c77f93', sombrero: '#6b5348', pollera: '#8a6a9a',
    vidrio: '#cfe0e4', dulce: '#e7b7c3', dulce2: '#e6d08a', metal: '#b9bdc3', raya: '#3a2c33',
  };
  const vistaDe = d => d.vista || { giro: -32, inclinacion: 28 };
  const alt = d => d.alt || 'Cubitos agrupados en 3D: se giran con el dedo.';
  const aEsc = (d, p) => { const c = d.centro || [0, 0, 0], k = d.escala || 0.2; return p.map((x, i) => (x - c[i]) * k); };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // ---------- Escenario: cuerpos simples { t: 'caja' | 'cil' | 'cono' | 'esf', en, tam, mat, rz? }, en cubitos ----------
  function escenario(d) {
    const o = [], pon = (t, en, tam, mat, rz) => o.push({ t, en, tam, mat, rz: rz || 0 }), caja = (en, tam, mat, rz) => pon('caja', en, tam, mat, rz);
    if (d.caso === 'cubo') {
      caja([0, -0.5, 0.5], [29, 0.9, 27], 'mesa');
      caja([8.2, 0.25, 10.6], [7.4, 0.5, 5], 'cuaderno'); caja([8.35, 0.55, 10.6], [6.9, 0.12, 4.7], 'hoja');
      pon('cil', [8, 0.95, 10.6], [0.55, 5, 0.55], 'lapiz', Math.PI / 2); pon('cono', [11, 0.95, 10.6], [0.55, 1, 0.55], 'punta', -Math.PI / 2);
    } else if (d.caso === 'capas') {
      caja([0, -2.4, 0], [25, 0.4, 21], 'piso');
      for (let i = 0; i < 6; i++) caja([0, -0.25, -5.2 + i * 2.08], [12.6, 0.4, 1.6], 'tabla');
      for (const x of [-5.4, 0, 5.4]) caja([x, -1.2, 0], [1.2, 1.5, 11.8], 'oscura');
      for (const [x, y, z, w] of [[-9.4, -0.4, -6.6, 4], [-9.2, 2.9, -6.7, 3]]) { caja([x, y, z], [w, w * 0.9, w], 'carton'); caja([x, y, z], [w * 0.2, w * 0.92, w * 1.02], 'cinta'); }
    } else if (d.caso === 'juana') {
      caja([0, -0.5, 1.5], [23, 0.9, 20], 'tabla'); caja([0, -2.4, 1.5], [22, 3, 19], 'oscura');
      // Doña Juana, al fondo a la izquierda, con su manta y su sombrero.
      pon('cono', [-9, 3.6, -10.5], [7, 11.5, 5.5], 'manta'); pon('esf', [-9, 9.9, -10.5], [2.9, 3.2, 2.9], 'piel');
      pon('cil', [-9, 11.2, -10.5], [4.6, 0.3, 4.6], 'sombrero'); pon('cil', [-9, 12.2, -10.5], [2.5, 1.9, 2.5], 'sombrero');
      pon('esf', [-10.1, 9, -11.6], [0.9, 3.4, 0.9], 'punta'); pon('esf', [-7.9, 9, -11.6], [0.9, 3.4, 0.9], 'punta');
      // Dos frascos de dulces, al fondo a la derecha.
      for (const [x, m] of [[6.6, 'dulce'], [10, 'dulce2']]) { pon('cil', [x, 1.9, -6.8], [2.8, 3.8, 2.8], m); pon('cil', [x, 4.1, -6.8], [2.4, 0.7, 2.4], 'metal'); }
    } else {
      const L = d.lado || 9, e = Math.max(L, 2) / 9, z = L * 0.5 + 3 * e + 0.3;      // el banco y el serrucho siguen el tamaño del bloque
      caja([0, -0.4 * e, 0.5 * e], [18 * e, 0.8 * e, 17 * e], 'mesa'); caja([0, -1.7 * e, 0.5 * e], [16.5 * e, 1.8 * e, 15.5 * e], 'oscura');
      // Un serrucho apoyado en el banco, delante.
      caja([-3.4 * e, 0.12 * e, z], [7.6 * e, 0.14 * e, 1.5 * e], 'metal'); caja([1.3 * e, 0.3 * e, z], [2.2 * e, 0.55 * e, 2 * e], 'sombrero'); caja([1.3 * e, 0.33 * e, z], [1 * e, 0.56 * e, 0.9 * e], 'mesa');
    }
    return o;
  }

  // Las rayas de un prisma, en cubitos: sus 12 aristas y, aparte, las que marcan cada cubito.
  function rayas(tam) {
    const [w, h, f] = tam.map(x => x / 2), aristas = [], celdas = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) aristas.push([[-w, i * h, j * f], [w, i * h, j * f]], [[i * w, -h, j * f], [i * w, h, j * f]], [[i * w, j * h, -f], [i * w, j * h, f]]);
    const aro = (eje, v) => {
      const [m, n] = [0, 1, 2].filter(k => k !== eje), L = [w, h, f], p = (s, t) => { const q = [0, 0, 0]; q[eje] = v; q[m] = s * L[m]; q[n] = t * L[n]; return q; };
      const e = [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)]; e.forEach((x, i) => celdas.push([x, e[(i + 1) % 4]]));
    };
    tam.forEach((t, eje) => { for (let i = 1; i < t; i++) aro(eje, i - t / 2); });
    return { aristas, celdas };
  }
  // Rótulos que no se pisan: cajas { x, y, w, h } en px, con y hacia abajo → la y de cada uno. El de más abajo se queda en
  // su sitio y el que choca sube.
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 3 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 2);
        if (j === undefined) break;
        y[i] = y[j] - (cajas[j].h + c.h) / 2 - 3;
      }
      puestos.push(i);
    });
    return y;
  }
  const mezcla = (a, b, t) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * t).toString(16).padStart(2, '0')).join(''); };
  // El color de un prisma: apagado, casi madera, mientras todo está junto; al separarse, el de lo que es.
  const tono = (p, junto, v) => mezcla(OBJ.cubito, p.tipo === 'sobra' ? v('c-o') : p.g ? mezcla(v('c-i'), '#ffffff', 0.5) : v('c-i'), 0.35 + 0.65 * junto);
  const lugares = d => Array.from({ length: d.caramelos || 0 }, (_, i) => [2.2 + (i % 5) * 1.9, 0.75, 7.4 + Math.floor(i / 5) * 1.9]);

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const MAX_PLANO = 240;
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 280, E = 50, p3 = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const q = p3(p); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const silueta = c => {
      const P = []; for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) P.push(p2([c.en[0] + i * c.tam[0], c.en[1] + j * c.tam[1], c.en[2] + k * c.tam[2]]));
      P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), media = l => { const h = []; for (const p of l) { while (h.length >= 2 && cruz(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
      return media(P).concat(media(P.reverse())).map(p => `${n1(p[0])},${n1(p[1])}`).join(' ');
    };
    const o = [];
    for (const c of escenario(d).sort((a, b) => p3(a.en)[2] - p3(b.en)[2])) o.push(`<polygon class="kit-escenario" points="${silueta(c.rz ? { en: c.en, tam: [c.tam[1], c.tam[0], c.tam[2]] } : c)}" fill="${OBJ[c.mat]}" stroke="currentColor" stroke-opacity="0.3" stroke-width="0.6"/>`);
    let ps = lista(d.prismas);
    // Con muchos paquetes, solo los de afuera que se ven: arriba, adelante y al costado visible.
    if (ps.length > MAX_PLANO) {
      const s = v.giro < 0 ? 1 : -1, borde = (p, e, g) => g * p.en[e] + p.tam[e] / 2, M = [[0, s], [1, 1], [2, 1]].map(([e, g]) => Math.max(...ps.map(p => borde(p, e, g))));
      const cerca = p => borde(p, 0, s) > M[0] - 1.6 || borde(p, 1, 1) > M[1] - 2.4 || borde(p, 2, 1) > M[2] - 1.6;
      ps = ps.filter(cerca);
    }
    const v0 = c => VAR[c];
    ps = ps.map(p => ({ p, z: p3(p.en)[2] })).sort((a, b) => a.z - b.z).map(x => x.p);
    for (const p of ps) o.push(`<polygon data-prueba="1" points="${silueta(p)}" fill="${p.tipo === 'falta' ? 'none' : p.tipo === 'sobra' && d.junto > 0.9 ? 'var(--c-o, #a95300)' : tono(p, d.junto, v0)}"${p.tipo === 'falta' ? ' stroke="var(--c-f, #6b3dbd)" stroke-width="1.6"' : ' stroke="currentColor" stroke-opacity="0.55" stroke-width="0.6"'}/>`);
    for (const q of lugares(d)) { const [x, y] = p2(q); o.push(`<circle data-prueba="1" cx="${n1(x)}" cy="${n1(y)}" r="5" fill="var(--c-o, #a95300)"/>`); }
    const rot = lista(d.rotulos).map(r => { const [x, y] = p2(r.en), w = r.texto.length * 6.6; return { r, x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)), y: Math.max(14, Math.min(H - 6, y)), w, h: 13 }; }), ys = separar(rot);
    rot.forEach((q, i) => o.push(`<text x="${n1(q.x)}" y="${n1(ys[i])}" text-anchor="middle" fill="${q.r.color ? `var(--${q.r.color}, ${VAR[q.r.color]})` : 'currentColor'}" font-size="12" font-weight="700">${esc(q.r.texto)}</text>`));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${o.join('')}</svg>`;
  }

  // Separar o juntar solo mueve y tiñe; cambiar el caso, las cifras o el divisor rearma.
  const forma = d => d.escena || '';
  const mallas = d => escenario(d).length + 1 + (lista(d.prismas).some(p => p.tipo === 'falta') ? 1 : 0) + (d.caramelos ? 2 : 0);
  const TRI = { caja: 12, cil: 96, cono: 96, esf: 14 * 9 * 2 };
  const triangulos = d => escenario(d).reduce((s, c) => s + TRI[c.t], 0) + lista(d.prismas).length * 12 + (d.caramelos || 0) * (160 + 32);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso || '',
    distancia: d => d.distancia || 9,
    construir(T, grupo, d, e, h) {
      const k = d.escala, V = p => new T.Vector3(...aEsc(d, p));
      const seg = Math.min(24, h.SEG), GEO = { caja: () => new T.BoxGeometry(1, 1, 1), cil: () => new T.CylinderGeometry(0.5, 0.5, 1, seg), cono: () => new T.CylinderGeometry(0.12, 0.5, 1, seg), esf: () => new T.SphereGeometry(0.5, 14, 10) };
      const q = { rayas: [], v: {}, fondo: [] };
      for (const c of escenario(d)) {
        const m = new T.Mesh(GEO[c.t](), h.material(OBJ[c.mat]));
        m.position.copy(V(c.en)); m.scale.set(...c.tam.map(x => x * k)); m.rotation.z = c.rz; grupo.add(m); if (c.en[2] < -5) q.fondo.push(m);
      }
      const inst = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; grupo.add(m); return m; };
      const llenos = d.prismas.map((p, i) => i).filter(i => d.prismas[i].tipo !== 'falta'), huecos = d.prismas.map((p, i) => i).filter(i => d.prismas[i].tipo === 'falta');
      Object.assign(q, { llenos, huecos });
      for (const c of Object.keys(VAR)) q.v[c] = '#' + new T.Color(h.varCss(`--${c}`, VAR[c])).getHexString();
      q.cuerpo = inst(new T.BoxGeometry(1, 1, 1), h.material('#ffffff'), Math.max(1, llenos.length)); q.cuerpo.count = llenos.length;
      if (huecos.length) q.vacio = inst(new T.BoxGeometry(1, 1, 1), h.material(q.v['c-f'], { transparent: true, opacity: 0.32, depthWrite: false }), huecos.length);
      // Rayas: aristas de cada grupo (marcadas), de cada cubito (finas) y de los que faltan (violeta).
      const linea = (cuales, que, color, opacidad) => {
        const segs = []; for (const i of cuales) for (const [a, b] of rayas(d.prismas[i].tam)[que]) segs.push([i, a, b]);
        if (!segs.length) return;
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(segs.length * 6), 3));
        const l = new T.LineSegments(g, new T.LineBasicMaterial({ color: new T.Color(color), transparent: true, opacity: opacidad })); l.frustumCulled = false; grupo.add(l); q.rayas.push({ g, segs });
      };
      linea(llenos, 'aristas', OBJ.raya, 0.85); if (d.caso !== 'juana') linea(llenos, 'celdas', OBJ.raya, d.caso === 'cubo' ? 0.17 : 0.28); linea(huecos, 'aristas', q.v['c-f'], 1);
      if (d.caramelos) {
        // Un caramelo: la bolita y las dos puntas del papel.
        const ls = lugares(d), bola = inst(new T.SphereGeometry(0.62 * k, 10, 8), h.material(q.v['c-o']), ls.length), papel = inst(new T.CylinderGeometry(0.5 * k, 0.08 * k, 0.62 * k, 8), h.material(mezcla(q.v['c-o'], '#ffffff', 0.45)), ls.length * 2);
        const m4 = new T.Matrix4(), uno = new T.Vector3(1, 1, 1), z = new T.Vector3(0, 0, 1);
        ls.forEach((p, i) => { bola.setMatrixAt(i, m4.makeTranslation(...aEsc(d, p))); [-1, 1].forEach((s, j) => papel.setMatrixAt(2 * i + j, m4.compose(V([p[0] + s * 0.78, p[1], p[2]]), new T.Quaternion().setFromAxisAngle(z, -s * Math.PI / 2), uno))); });
      }
      const rot = d.rotulos.map(r => ({ pos: V(r.en), el: h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}) }));
      // Antes de cada cuadro, también al girar con el dedo, los rótulos que chocan se separan en la pantalla.
      // Lo que va al fondo se esconde si la cámara pasa detrás: se dibuja después que los cubitos, así que alcanza con sacarlo
      // de la capa que mira la cámara.
      q.cuerpo.renderOrder = -1;
      q.cuerpo.onBeforeRender = (renderer, esc3, camara) => {
        const atras = Math.cos(grupo.rotation.y) < 0.1; for (const m of q.fondo) m.layers.set(atras ? 1 : 0);
        const W = renderer.domElement.clientWidth, H = renderer.domElement.clientHeight; if (!W || !H) return;
        const nd = [], cs = rot.map((r, i) => {
          const w = r.el.offsetWidth, a = r.el.offsetHeight, v = nd[i] = grupo.localToWorld(r.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a };
        });
        separar(cs).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(rot[i].el, rot[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(rot[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = q;
      SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = d.escala, m4 = new T.Matrix4(), q0 = new T.Quaternion(), col = new T.Color(), pone = (m, i, p) => m.setMatrixAt(i, m4.compose(new T.Vector3(...aEsc(d, p.en)), q0, new T.Vector3(...p.tam.map(x => (x - 0.03) * k))));
      const tonos = {};
      q.llenos.forEach((j, i) => { const p = d.prismas[j], c = p.tipo + p.g; pone(q.cuerpo, i, p); q.cuerpo.setColorAt(i, col.set(tonos[c] = tonos[c] || tono(p, d.junto, x => q.v[x]))); });
      q.cuerpo.instanceMatrix.needsUpdate = true; if (q.cuerpo.instanceColor) q.cuerpo.instanceColor.needsUpdate = true; q.cuerpo.boundingSphere = null;
      if (q.vacio) { q.huecos.forEach((j, i) => pone(q.vacio, i, d.prismas[j])); q.vacio.instanceMatrix.needsUpdate = true; q.vacio.boundingSphere = null; }
      const c0 = d.centro;
      for (const { g, segs } of q.rayas) {
        const A = g.attributes.position.array; let n = 0;
        for (const [j, a, b] of segs) { const p = d.prismas[j].en; for (const x of [a, b]) for (let i = 0; i < 3; i++) A[n++] = (p[i] + x[i] - c0[i]) * k; }
        g.attributes.position.needsUpdate = true;
      }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'ari-divisibilidad-3d', dibujar, alt, montar, girar, forma, mallas, triangulos, separar, escenario, rayas, OBJ, VAR };
});
