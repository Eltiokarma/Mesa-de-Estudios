/*
 * Pieza «ari-numeracion-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): la misma cantidad agrupada en cinco lugares,
 * cada uno con su base. Cajas en un almacén (10), huevos en cartones y gruesas (12), bombones en un mostrador (5), focos
 * con el bloque de cubitos que vale cada uno (2) y un reloj donde cada vuelta de segundos sube un piso (60). No calcula
 * nada (regla 1): dónde va cada unidad y qué junta cada grupo lo da nucleo/numeracion3d.js; aquí solo se arma y se mueve.
 *
 * datos = {
 *   escena, caso, N, vista: { giro, inclinacion }, distancia, centro: [x, y, z]
 *   pos: [[x, y, z]…]                    el centro de cada unidad, en celdas (y hacia arriba)
 *   grupos: [{ k, de, cuantas }]         cada grupo junta las unidades de, de + 1…; su contorno va en turquesa (la base)
 *   suelto: 1 si están sueltas (giradas al azar), 0 si ya se acomodaron;  junto: todo agrupado
 *   cifras: [n…]                         en los focos, 1 o 0 de cada uno (encendido o apagado)
 *   segundos: número | null              a dónde apunta la aguja del reloj
 *   rotulos: [{ texto, color, en }]      violeta la cantidad, naranja las cifras, turquesa lo que vale cada foco
 *   alt
 * }
 * Las unidades son una sola malla instanciada: al cambiar N, el lugar no se rearma. Objetos de prueba, hechos con código.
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
  const rad = g => g * Math.PI / 180, K = 0.19, MAX = 240, MAX_SEG = 600, GRUESO = 0.15;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd' };
  // Colores de los objetos: ninguno se parece a un color de variable; la prueba lo comprueba.
  const OBJ = {
    caja: '#d9b98c', caja2: '#cda878', huevo: '#f0d9c0', huevo2: '#e2b999', carton: '#aaa59d', bombon: '#4a2f25', bombon2: '#6b4636', cubito: '#f3d06a', cubito2: '#ecc452',
    cuenta: '#8fa3b8', cuenta2: '#a3b4c6', piso: '#cfcac3', raya: '#f0cf5a', estante: '#8398b8', tabla: '#c9a272', marmol: '#e8e2da', panel: '#3b3f48',
    prendido: '#ffe27a', apagado: '#8b9098', metal: '#b9bfc6', esfera: '#f7f1e4', marca: '#3a3a40', correa: '#4a4340', aguja: '#26262b',
    gallina: '#fbf6ee', cresta: '#e8695a', pico: '#f0b43c', paja: '#e0c777', vidrio: '#cfe0e6', tapa: '#e59aa4', dulce: '#f2b8c0', dulce2: '#a9cfe0',
  };
  const UNIDAD = { almacen: ['caja', 'caja2'], huevos: ['huevo', 'huevo2'], bombones: ['bombon', 'bombon2'], focos: ['cubito', 'cubito2'], reloj: ['cuenta', 'cuenta2'] };
  const TAM = { almacen: [0.9, 0.9, 0.9], huevos: [0.78, 1, 0.78], bombones: [0.86, 0.8, 0.86], focos: [0.92, 0.92, 0.92], reloj: [0.6, 0.6, 0.6] };
  const azar = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const lista = x => (Array.isArray(x) ? x : []);
  const cen = d => d.centro || [0, 0, 0];
  const aEsc = (d, p) => { const c = cen(d); return [(p[0] - c[0]) * K, (p[1] - c[1]) * K, (p[2] - c[2]) * K]; };
  const vistaDe = d => d.vista || { giro: -26, inclinacion: 28 };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'La misma cantidad agrupada según la base.';

  // ---------- Contornos de los grupos (turquesa): segmentos [p, q], en celdas ----------
  function segmentos(d) {
    const out = [], pos = d.pos, alto = p => [p[0], p[1] + 0.4, p[2]], t = (TAM[d.caso] || [1, 1, 1]).map(x => x / 2 + 0.06);
    for (const g of lista(d.grupos)) {
      if (d.caso === 'reloj') { for (let i = g.de; i < g.de + g.cuantas - 1; i++) out.push([alto(pos[i]), alto(pos[i + 1])]); continue; }   // el aro, encima de las cuentas
      const a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity];
      for (let i = g.de; i < g.de + g.cuantas; i++) for (let e = 0; e < 3; e++) { a[e] = Math.min(a[e], pos[i][e] - t[e]); b[e] = Math.max(b[e], pos[i][e] + t[e]); }
      const q = (x, y, z) => [x ? b[0] : a[0], y ? b[1] : a[1], z ? b[2] : a[2]];
      for (const i of [0, 1]) for (const j of [0, 1]) out.push([q(0, i, j), q(1, i, j)], [q(i, 0, j), q(i, 1, j)], [q(i, j, 0), q(i, j, 1)]);
    }
    return out;
  }
  // Los cartones de huevos: el medio de cada docena ya armada (también las que van dentro de una gruesa).
  function cartones(d) {
    if (d.caso !== 'huevos') return [];
    const out = [];
    for (const g of lista(d.grupos)) for (let i = g.de; i < g.de + g.cuantas; i += 12) {
      const m = [0, 0, 0]; for (let u = i; u < i + 12; u++) for (let e = 0; e < 3; e++) m[e] += d.pos[u][e] / 12;
      out.push([m[0], m[1] - 0.42, m[2]]);
    }
    return out;
  }

  // ---------- El lugar: cajas fijas [centro, tamaño, material], compartidas por el plano y el 3D ----------
  const PISO = { almacen: 'piso', huevos: 'tabla', bombones: 'marmol', focos: 'panel', reloj: 'tabla' };
  function escenario(d) {
    const c = d.caso, x = [], z0 = c === 'focos' ? -2.8 : 0;
    x.push({ en: [0, -0.2, z0], tam: [26, 0.4, c === 'focos' ? 17.5 : 15.6], mat: PISO[c] || 'piso' });
    if (c === 'almacen') {
      // Un estante de metal al fondo con cajas grandes, y la raya amarilla del piso.
      for (const px of [-10, 0, 10]) x.push({ en: [px, 3.4, -9.4], tam: [0.4, 6.8, 2.4], mat: 'estante' });
      for (const y of [0.3, 3.4, 6.5]) x.push({ en: [0, y, -9.4], tam: [20.4, 0.3, 2.6], mat: 'tabla' });
      for (const [px, y, w, h] of [[-7.4, 0.45, 3, 2], [-3.2, 0.45, 2.4, 2.4], [3, 0.45, 3.4, 1.7], [7.2, 0.45, 2.4, 2.3], [-6, 3.55, 3.6, 1.9], [3.4, 3.55, 2.6, 2.3], [7.4, 3.55, 2.8, 1.6]]) x.push({ en: [px, y + h / 2, -9.4], tam: [w, h, 2], mat: 'caja2' });
      x.push({ en: [0, 0.01, -7.3], tam: [26, 0.04, 0.4], mat: 'raya' });
    }
    if (c === 'bombones') {
      // La repisa de la dulcería; los frascos se arman aparte.
      x.push({ en: [0, 2.2, -9], tam: [22, 0.35, 2.6], mat: 'tabla' }, { en: [-10.6, 1.1, -9], tam: [0.5, 2.2, 2.4], mat: 'tabla' }, { en: [10.6, 1.1, -9], tam: [0.5, 2.2, 2.4], mat: 'tabla' });
    }
    if (c === 'focos') x.push({ en: [0, 0.3, 3.2], tam: [24, 0.6, 1.8], mat: 'metal' });
    if (c === 'reloj') x.push({ en: [0, 0.06, 0], tam: [5.4, 0.3, 15.4], mat: 'correa' });
    return x;
  }

  // En tema oscuro, el piso y la esfera bajan de luz: en claro deslumbran y tapan lo que importa.
  const NOCHE = { piso: '#8d8884', tabla: '#8f7f72', marmol: '#aaa19b', esfera: '#d6cebf' };

  // Acomoda rótulos que se pisan: cajas { x, y, w, h } (centro y tamaño, en píxeles; y hacia abajo) → cuánto baja cada una.
  function acomodar(cajas) {
    const baja = cajas.map(() => 0), puestas = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[a].y - cajas[b].y).forEach(i => {
      const c = cajas[i]; let y = c.y;
      for (let otra = true, n = 0; otra && n < 20; n++) {
        otra = false;
        for (const q of puestas) if (Math.abs(q.x - c.x) < (q.w + c.w) / 2 + 2 && Math.abs(q.y - y) < (q.h + c.h) / 2 + 2 - 1e-6) { y = q.y + (q.h + c.h) / 2 + 2; otra = true; }
      }
      baja[i] = y - c.y; puestas.push({ x: c.x, y, w: c.w, h: c.h });
    });
    return baja;
  }

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 58;
    const p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const partes = [], t = TAM[d.caso] || [1, 1, 1], [c1, c2] = (UNIDAD[d.caso] || UNIDAD.almacen).map(x => OBJ[x]);
    const envuelve = pts => {
      const P = pts.map(p2).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
      for (const p of P) { while (lo.length >= 2 && cruz(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (const p of P.slice().reverse()) { while (hi.length >= 2 && cruz(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
      return lo.slice(0, -1).concat(hi.slice(0, -1)).map(p => `${n1(p[0])},${n1(p[1])}`).join(' ');
    };
    const esquinas = (en, tam) => { const o = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) o.push([en[0] + a * tam[0] / 2, en[1] + b * tam[1] / 2, en[2] + c * tam[2] / 2]); return o; };
    for (const c of escenario(d)) partes.push(`<polygon class="kit-escenario" points="${envuelve(esquinas(c.en, c.tam))}" fill="${OBJ[c.mat]}" stroke="currentColor" stroke-opacity="0.3" stroke-width="0.7"/>`);
    const r = n1(t[0] * K * E / 2);
    lista(d.pos).map((p, i) => ({ q: p2(p), i })).sort((a, b) => a.q[2] - b.q[2]).forEach(({ q, i }) => {
      const c = i % 2 ? c1 : c2;
      partes.push(d.caso === 'huevos' || d.caso === 'reloj' ? `<circle class="kit-unidad" cx="${n1(q[0])}" cy="${n1(q[1])}" r="${r}" fill="${c}" stroke="currentColor" stroke-width="0.4"/>`
        : `<rect class="kit-unidad" x="${n1(q[0] - r)}" y="${n1(q[1] - r)}" width="${2 * r}" height="${2 * r}" fill="${c}" stroke="currentColor" stroke-width="0.4"/>`);
    });
    const tr = segmentos(d).map(([a, b]) => { const p = p2(a), q = p2(b); return `M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}`; }).join('');
    if (tr) partes.push(`<path class="kit-grupos" d="${tr}" fill="none" stroke="var(--c-i, ${VAR['c-i']})" stroke-width="1.4"/>`);
    for (const l of lista(d.rotulos)) { const q = p2(l.en); partes.push(`<text x="${n1(Math.max(28, Math.min(W - 28, q[0])))}" y="${n1(Math.max(12, Math.min(H - 5, q[1])))}" text-anchor="middle" fill="var(--${l.color}, ${VAR[l.color]})" font-size="12" font-weight="700">${esc(l.texto)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit" data-prueba="1">${partes.join('')}</svg>`;
  }

  // El lugar se arma una vez; cambiar la cantidad o agrupar solo mueve las unidades, los contornos y los rótulos.
  const forma = d => `${d.escena || ''}|${d.caso}`;
  const EXTRA = { almacen: 0, huevos: 9, bombones: 12, focos: 3, reloj: 5 };
  const mallas = d => escenario(d).length + 2 + EXTRA[d.caso];

  // ---------- En vivo ----------
  const SPEC = {
    inclinacionMin: -85,   // figura suelta, sin mesa: también se mira desde abajo (nucleo/kit/vivo3d.js)
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.escena || '',
    distancia: d => d.distancia || 8.4,
    construir(T, grupo, d, e, h) {
      const noche = h.oscuro(), V = p => new T.Vector3(...aEsc(d, p)), mat = (c, o) => h.material((noche && NOCHE[c]) || OBJ[c] || c, o);
      const pon = (geo, c, en, o) => { const m = new T.Mesh(geo, mat(c, o)); m.position.copy(V(en)); grupo.add(m); return m; };
      const cil = (r1, r2, alto, seg) => new T.CylinderGeometry(r1 * K, r2 * K, alto * K, seg || h.SEG), bola = (r, a, b) => new T.SphereGeometry(r * K, a || 14, b || 10);
      const inst = (geo, material, n) => { const m = new T.InstancedMesh(geo, material, n); m.frustumCulled = false; m.count = 0; grupo.add(m); return m; };
      for (const c of escenario(d)) pon(new T.BoxGeometry(...c.tam.map(x => x * K)), c.mat, c.en);
      const q = { focos: null, aguja: null, cartones: null };
      if (d.caso === 'huevos') {
        // La gallina en su nido de paja, al fondo.
        const x = 0, z = -5.9 - 2.4;
        pon(cil(2.6, 2.1, 1.1), 'paja', [x, 0.5, z]);
        const cuerpo = pon(bola(1.9), 'gallina', [x, 2.2, z]); cuerpo.scale.set(1.15, 0.85, 0.9);
        const cola = pon(new T.CylinderGeometry(0, 1 * K, 2.2 * K, 12), 'gallina', [x - 2.2, 3.1, z]); cola.rotation.z = 0.9;
        pon(cil(0.6, 0.95, 1.7, 14), 'gallina', [x + 1.5, 3.5, z]); pon(bola(0.75), 'gallina', [x + 1.6, 4.5, z]);
        const pico = pon(new T.CylinderGeometry(0, 0.26 * K, 0.7 * K, 8), 'pico', [x + 2.5, 4.45, z]); pico.rotation.z = -Math.PI / 2;
        const cresta = pon(bola(0.42, 10, 8), 'cresta', [x + 1.5, 5.3, z]); cresta.scale.set(1.3, 1, 0.5);
        pon(bola(0.13, 8, 6), 'aguja', [x + 1.95, 4.7, z + 0.62]);
        q.cartones = inst(new T.BoxGeometry(2.05 * K, 0.55 * K, 6.1 * K), mat('carton'), 20);
      }
      if (d.caso === 'bombones') {
        [[-7.5, 'dulce'], [-2.5, 'dulce2'], [2.5, 'raya'], [7.5, 'dulce']].forEach(([x, c]) => {
          pon(cil(1.25, 1.25, 1.9), c, [x, 3.45, -9]);
          pon(cil(1.45, 1.45, 3), 'vidrio', [x, 3.9, -9], { transparent: true, opacity: 0.4 });
          pon(cil(1.3, 1.5, 0.55), 'tapa', [x, 5.6, -9]);
        });
      }
      if (d.caso === 'focos') {
        // Ocho focos sobre su tablero: casquillo de metal y vidrio que se enciende (el color de cada uno, en mover).
        const seg = h.ahorro ? 8 : 14;
        q.focos = inst(new T.SphereGeometry(0.85 * K, seg, seg - 4), new T.MeshBasicMaterial({ color: 0xffffff }), 8);
        const cas = inst(cil(0.45, 0.5, 0.7, 12), mat('apagado'), 8), m4 = new T.Matrix4();
        lista(d.cifras).forEach((_, i) => { const x = (i - 3.5) * 2.9; m4.makeTranslation(...aEsc(d, [x, 1.75, 3.2])); q.focos.setMatrixAt(i, m4); m4.makeTranslation(...aEsc(d, [x, 0.9, 3.2])); cas.setMatrixAt(i, m4); });
        q.focos.count = cas.count = lista(d.cifras).length;
      }
      if (d.caso === 'reloj') {
        pon(cil(7.4, 7.4, 0.5, 48), 'metal', [0, 0.05, 0]); pon(cil(6.9, 6.9, 0.1, 48), 'esfera', [0, 0.32, 0]);
        const marcas = inst(new T.BoxGeometry(K, K, K), mat('marca'), 60), m4 = new T.Matrix4(), qt = new T.Quaternion(), eje = new T.Vector3(0, 1, 0);
        for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, gr = i % 5 === 0; qt.setFromAxisAngle(eje, -a); m4.compose(V([5.2 * Math.sin(a), 0.4, -5.2 * Math.cos(a)]), qt, new T.Vector3(gr ? 0.26 : 0.1, 0.08, gr ? 1 : 0.45)); marcas.setMatrixAt(i, m4); }
        marcas.count = 60;
        const g = new T.Group(); g.position.copy(V([0, 0.55, 0])); grupo.add(g);
        const a = new T.Mesh(new T.BoxGeometry(0.24 * K, 0.1 * K, 5.4 * K), mat('aguja')); a.position.z = -2 * K; g.add(a); q.aguja = g;
        pon(cil(0.4, 0.4, 0.4, 16), 'aguja', [0, 0.55, 0]);
      }
      // Las unidades: una sola malla, con dos tonos alternados para que se cuenten.
      const redonda = d.caso === 'huevos';
      q.unidades = inst(redonda ? new T.SphereGeometry(0.5 * K, 7, 5) : new T.BoxGeometry(K, K, K), mat('#ffffff'), MAX);
      const tonos = (UNIDAD[d.caso] || UNIDAD.almacen).map(c => new T.Color(OBJ[c]));
      for (let i = 0; i < MAX; i++) q.unidades.setColorAt(i, tonos[azar(i, 5) > 0.5 ? 1 : 0]);
      q.unidades.userData.dice = true;
      q.segs = inst(new T.BoxGeometry(1, 1, 1), mat(h.varCss('--c-i', VAR['c-i'])), MAX_SEG);
      for (const m of [q.segs, q.cartones]) if (m) m.raycast = () => {};
      // Rótulos por color, siempre los mismos: los que no tocan se ocultan.
      q.rot = {};
      for (const [c, n] of Object.entries(d.caso === 'focos' ? { 'c-f': 1, 'c-o': 8, 'c-i': 8 } : { 'c-f': 1, 'c-o': 4 })) q.rot[c] = Array.from({ length: n }, () => h.etiqueta(V([0, 0, 0]), '', { color: c }));
      grupo.userData.vivos = q;
      // Al girar, los rótulos vecinos se acercan: antes de cada cuadro se separan en la pantalla (menos en los focos, donde
      // cada cifra va pegada a su foco). La base ubica los rótulos después de dibujar, así que ya usa el sitio nuevo.
      if (d.caso !== 'focos') q.unidades.onBeforeRender = (renderer, escena, camara) => {
        const cv = renderer.domElement, W = cv.clientWidth, H = cv.clientHeight, ls = q.puestos || [];
        if (ls.length < 2 || !H) return;
        const cajas = ls.map(l => { const m = l.en.clone().applyMatrix4(grupo.matrixWorld), z = -m.clone().applyMatrix4(camara.matrixWorldInverse).z, v = m.project(camara), w = l.el.offsetWidth, a = l.el.offsetHeight;
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: (1 - v.y) / 2 * H, w, h: a, z }; });
        const inv = grupo.quaternion.clone().invert(), tan = Math.tan(rad(camara.fov / 2));
        acomodar(cajas).forEach((dy, i) => h.moverEtiqueta(ls[i].el, ls[i].en.clone().add(new T.Vector3(0, -dy * 2 * cajas[i].z * tan / H, 0).applyQuaternion(inv))));
      };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [q.unidades], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = p => new T.Vector3(...aEsc(d, p)), m4 = new T.Matrix4(), qt = new T.Quaternion(), arriba = new T.Vector3(0, 1, 0), listo = m => { m.instanceMatrix.needsUpdate = true; m.boundingSphere = null; };
      const t = new T.Vector3(...TAM[d.caso]);
      d.pos.forEach((p, i) => { qt.setFromAxisAngle(arriba, (azar(i, 4) - 0.5) * 1.1 * d.suelto - (d.caso === 'reloj' ? (i + 1) * Math.PI / 30 * (1 - d.suelto) : 0)); m4.compose(V(p), qt, t); q.unidades.setMatrixAt(i, m4); });
      q.unidades.count = Math.min(MAX, d.pos.length); listo(q.unidades); q.unidades.userData.texto = alt(d);
      const ss = segmentos(d).slice(0, MAX_SEG), g = GRUESO * K;
      ss.forEach(([a, b], i) => { const p = V(a), w = V(b).sub(p), L = w.length(); qt.setFromUnitVectors(arriba, w.clone().normalize()); m4.compose(p.addScaledVector(w, 0.5), qt, new T.Vector3(g, L + g, g)); q.segs.setMatrixAt(i, m4); });
      q.segs.count = ss.length; listo(q.segs);
      if (q.cartones) { const cs = cartones(d); cs.forEach((p, i) => { m4.makeTranslation(...aEsc(d, p)); q.cartones.setMatrixAt(i, m4); }); q.cartones.count = cs.length; listo(q.cartones); }
      if (q.focos) { const c = new T.Color(); d.cifras.forEach((n, i) => { q.focos.setColorAt(i, c.set(n && d.junto ? OBJ.prendido : OBJ.apagado)); }); q.focos.instanceColor.needsUpdate = true; }
      if (q.aguja) q.aguja.rotation.y = -(d.segundos || 0) * Math.PI / 30;
      q.puestos = [];
      for (const [c, els] of Object.entries(q.rot)) {
        const rs = lista(d.rotulos).filter(r => r.color === c);
        els.forEach((el, i) => { const r = rs[i]; el.style.visibility = r ? '' : 'hidden'; if (r) { h.moverEtiqueta(el, V(r.en), r.texto); q.puestos.push({ el, en: V(r.en) }); } });
      }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'ari-numeracion-3d', dibujar, alt, montar, girar, forma, mallas, acomodar, segmentos, cartones, escenario, OBJ, NOCHE, VAR, MAX_SEG };
});
