/*
 * Pieza «arit-mcdmcm-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco escenas donde hace falta el MCD o el MCM de
 * tres números. Una caja de cartón que se llena con cubos, una poza de jardín que se forra con losetas, útiles repartidos
 * en bandejas, ladrillos que arman un cubo y tres faros de noche que destellan sobre un muelle de 60 segundos. No calcula
 * nada (regla 1): cuántos objetos hay, dónde van y si cumplen lo da nucleo/mcdmcm3d.js.
 *
 * datos = lo que devuelve McdMcm3D.escena(…).datos:
 *   escena, caso, vista, distancia, escala, centro, medidas: [x, y, z], exacto, alt
 *   lotes: [{ id, color: 'c-i' | 'c-f' | 'c-o' | nombre de OBJ, forma: 'caja' | 'bola', cara?, vidrio?, cajas: [[cx, cy, cz, sx, sy, sz]…], ver }]
 *          una malla instanciada por lote; `ver`, cuántas se ven ya (lo único que cambia con el tiempo, con las luces y el bote)
 *   rotulos: [{ p, texto, color }]   faros, bote, bandera, juntos: solo en la escena de los faros
 * Colores (los de la unidad): turquesa, la medida que divide a los tres números; violeta, la que es múltiplo de los tres;
 * naranja, lo que sobra o el hueco. Lo demás son tonos apagados de objetos. Objetos de prueba, armados con código.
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
  const VAR = { 'c-i': '#07746e', 'c-f': '#6b3dbd', 'c-o': '#a95300' };
  const OBJ = {
    claro: '#e6ddd0', carton: '#d6b88e', cartonOsc: '#5e4a44', mesa: '#c3a184', cinta: '#efe6d2', pasto: '#a5b886', piedra: '#cfcac2', cemento: '#aeaaa3',
    hoja: '#7f9a6c', maceta: '#c79a86', cerco: '#f6f1e8', tierra: '#b59c84', cuaderno: '#8db4da', lapiz: '#e9c84f', borrador: '#eec0c6', pizarra: '#4d4a55', marco: '#c9ab8a',
    arcilla: '#cf9883', arena: '#e3d3a8', bolsa: '#dcd8d0', palo: '#cdb08c', suelo: '#d5cdc2',
    noche: '#26304a', mar: '#34486b', roca: '#8a8490', torre: '#f1ede6', banda: '#7f93ad', luz: '#ffe58a', apagada: '#8c8a80', luna: '#f6efd8', tablon: '#a88f74', bote: '#e8e2d8',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -30, inclinacion: 28 };
  const alt = d => d.alt || 'Una escena de MCD o MCM en 3D: se gira con el dedo.';
  const aEsc = (d, p) => { const c = d.centro || [0, 0, 0], k = d.escala || 0.5; return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // ---------- Escenario de cada caso: cajas [centro, tamaño, material], en las unidades del caso ----------
  function escenario(d) {
    const [A, H, P] = d.medidas, o = [], pon = (en, tam, mat) => o.push({ en, tam, mat });
    if (d.caso === 'caja') {
      const s = Math.max(A, P) * 0.32;
      pon([0, -0.35, 0], [A + 2.6 * s, 0.5, P + 2.6 * s], 'mesa');
    } else if (d.caso === 'poza') {
      const w = 0.6, g = 1.9, y = -0.12, t = -H / 2 - 0.35;    // borde de piedra, pasto y, debajo, la tierra que rodea el hueco
      for (const s of [-1, 1]) {
        pon([0, 0, s * (P / 2 + w / 2)], [A + 2 * w, 0.2, w], 'piedra'); pon([s * (A / 2 + w / 2), 0, 0], [w, 0.2, P], 'piedra');
        pon([0, y, s * (P / 2 + w + g / 2)], [A + 2 * (w + g), 0.2, g], 'pasto'); pon([s * (A / 2 + w + g / 2), y, 0], [g, 0.2, P + 2 * w], 'pasto');
        pon([0, t, s * (P / 2 + (w + g) / 2 + 0.05)], [A + 2 * (w + g), H + 0.3, w + g - 0.1], 'tierra'); pon([s * (A / 2 + (w + g) / 2 + 0.05), t, 0], [w + g - 0.1, H + 0.3, P], 'tierra');
      }
      const n = 7, L = A + 2 * (w + g), z = -P / 2 - w - g + 0.15;
      for (let i = 0; i < n; i++) pon([-L / 2 + (i + 0.5) * L / n, 0.9, z], [L / n * 0.62, 1.9, 0.12], 'cerco');
      pon([0, 0.75, z - 0.1], [L, 0.22, 0.1], 'cerco');
    } else if (d.caso === 'kits') {
      pon([0, -0.2, 0], [A + 1.2, 0.4, P + 1.2], 'mesa');
      pon([0, 1.9, -P / 2 - 0.7], [A + 0.6, 2.9, 0.12], 'marco'); pon([0, 1.9, -P / 2 - 0.62], [A + 0.2, 2.5, 0.08], 'pizarra');
    } else if (d.caso === 'ladrillos') {
      const u = Math.max(A, 4), h = u * 0.035;
      pon([0, -4.5 * h, 0], [u * 2, h * 2, u * 1.75], 'suelo');
      for (const z of [-0.45, -0.15, 0.15, 0.45]) pon([0, -h * 0.6, z * u], [u * 1.08, h * 1.1, u * 0.2], 'palo');
      for (const x of [-0.46, 0, 0.46]) pon([x * u, -h * 2.3, 0], [u * 0.12, h * 2.3, u * 1.06], 'palo');
      for (let i = 0; i < 3; i++) pon([u * 0.77, -h * 3.5 + (i + 0.5) * u * 0.11, -u * 0.35], [u * 0.3, u * 0.1, u * 0.46], 'bolsa');
    } else {
      pon([0, 0.06, 0.95], [6.5, 0.1, 1.5], 'tablon');
      for (let i = 0; i <= 6; i++) pon([i - 3, 0.115, 0.95], [0.03, 0.02, 1.5], 'torre');      // una raya cada 10 segundos
      for (const x of [-3, -1, 1, 3]) for (const z of [0.25, 1.65]) pon([x, -0.12, z], [0.1, 0.5, 0.1], 'cartonOsc');
      for (const f of lista(d.faros)) pon([f.en[0], f.alto / 2, f.en[2]], [0.4, f.alto, 0.4], 'torre');
    }
    return o;
  }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const relleno = c => (VAR[c] ? `var(--${c}, ${VAR[c]})` : OBJ[c] || OBJ.claro);
  const MAX_PLANO = 260;
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 50, p3 = p => girar(aEsc(d, p), v.giro, v.inclinacion);
    const silueta = q => {
      const P = [], [x, y, z, a, b, c] = q;
      for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) { const r = p3([x + i * a, y + j * b, z + k * c]); P.push([W / 2 + r[0] * E, H / 2 - r[1] * E]); }
      P.sort((a1, b1) => a1[0] - b1[0] || a1[1] - b1[1]);
      const cruz = (o, a1, b1) => (a1[0] - o[0]) * (b1[1] - o[1]) - (a1[1] - o[1]) * (b1[0] - o[0]);
      const media = l => { const h = []; for (const p of l) { while (h.length >= 2 && cruz(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
      return media(P).concat(media(P.slice().reverse()));
    };
    const fijo = escenario(d).map(c => ({ pts: silueta(c.en.concat(c.tam)), mat: c.mat, z: p3(c.en)[2] })), piezas = [];
    for (const l of lista(d.lotes)) {
      if (l.cara === 'frente' || l.cara === 'der' && v.giro < 0) continue;      // la pared de este lado tapa la vista
      let q = l.cajas.slice(0, l.ver);
      // Con muchas cajas, solo la capa de afuera que se ve: la de arriba, la de adelante y la del costado visible.
      if (q.length > MAX_PLANO) { const s = v.giro < 0 ? 1 : -1, X = Math.max(...q.map(k => k[0] * s)), Y = Math.max(...q.map(k => k[1])), Z = Math.max(...q.map(k => k[2])); q = q.filter(k => k[0] * s > X - 1e-6 || k[1] > Y - 1e-6 || k[2] > Z - 1e-6); }
      for (const k of q) piezas.push({ pts: silueta(k), mat: l.color, vidrio: !!l.vidrio, z: p3(k)[2] });
    }
    if (d.bandera) piezas.push({ pts: silueta([d.bandera.en[0], 0.45, d.bandera.en[2], 0.06, 0.8, 0.06]), mat: d.bandera.color, z: 99 });
    fijo.sort((a, b) => a.z - b.z); piezas.sort((a, b) => (a.vidrio === b.vidrio ? a.z - b.z : a.vidrio ? 1 : -1));
    const luces = lista(d.faros).map(f => { const q = p3([f.en[0], f.alto, f.en[2]]); return { x: W / 2 + q[0] * E, y: H / 2 - q[1] * E, luz: f.luz }; });
    return { W, H, fijo, piezas, luces, rotulos: lista(d.rotulos).map(r => { const q = p3(r.p); return { x: Math.max(30, Math.min(W - 30, W / 2 + q[0] * E)), y: Math.max(14, Math.min(H - 8, H / 2 - q[1] * E)), texto: r.texto, color: r.color }; }) };
  }
  function dibujar(d) {
    const pl = plano(d), o = [], P = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    for (const c of pl.fijo) o.push(`<polygon data-prueba="1" points="${P(c.pts)}" fill="${relleno(c.mat)}" stroke="currentColor" stroke-opacity="0.3" stroke-width="0.7"/>`);
    for (const c of pl.piezas) o.push(`<polygon points="${P(c.pts)}" fill="${relleno(c.mat)}"${c.vidrio ? ' fill-opacity="0.4"' : ''} stroke="currentColor" stroke-opacity="0.6" stroke-width="0.6"/>`);
    for (const l of pl.luces) o.push(`<circle cx="${n(l.x)}" cy="${n(l.y)}" r="${l.luz ? 11 : 6}" fill="${l.luz ? OBJ.luz : OBJ.apagada}" stroke="currentColor" stroke-width="1"/>`);
    for (const r of pl.rotulos) o.push(`<text x="${n(r.x)}" y="${n(r.y)}" text-anchor="middle" fill="${r.color ? relleno(r.color) : 'currentColor'}" font-size="12" font-weight="700">${esc(r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${o.join('')}</svg>`;
  }

  // Rótulos de los faros: si al girar uno pisa a otro, sube hasta que se despega. puntos: [{ p: [x, y, z], w: ancho en px }];
  // proyecta(p) → [x, y] en px, con y hacia abajo. Solo mueve rótulos, nunca la figura.
  function apartar(puntos, proyecta, paso) {
    const puestos = [];
    return puntos.map(({ p, w }) => {
      let q = p.slice(), s = proyecta(q);
      for (let i = 0; i < 40 && puestos.some(o => Math.abs(o.x - s[0]) < (o.w + w) / 2 + 3 && Math.abs(o.y - s[1]) < 26); i++) { q = [q[0], q[1] + paso, q[2]]; s = proyecta(q); }
      puestos.push({ x: s[0], y: s[1], w });
      return q;
    });
  }

  // Lo que arma la escena: todo menos el tiempo (cuántas piezas se ven, qué faro destella y dónde va el bote).
  const forma = d => JSON.stringify([d.escena, d.exacto]);
  // Mallas y triángulos que arma la escena viva (presupuesto de docs/3d.md); lo usa la prueba.
  const EXTRA = { caja: 11, poza: 13, kits: 0, ladrillos: 3, faros: 30 };
  const mallas = d => new Set(escenario(d).map(c => c.mat)).size + lista(d.lotes).filter(l => l.cajas.length).length + EXTRA[d.caso];
  const triangulos = d => escenario(d).length * 12 + lista(d.lotes).reduce((s, l) => s + l.cajas.length * (l.cara ? 2 : l.forma === 'bola' ? 80 : 12), 0) + 2600;

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: d => d.distancia || 9.4,
    construir(T, grupo, d, e, h) {
      const k = d.escala, V = p => new T.Vector3(...aEsc(d, p)), [A, H, P] = d.medidas;
      const color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : OBJ[c] || OBJ.claro);
      const m4 = new T.Matrix4(), q0 = new T.Quaternion(), arriba = new T.Vector3(0, 1, 0), eje = (x, y, z, a) => new T.Quaternion().setFromAxisAngle(new T.Vector3(x, y, z), a);
      const CARA = { piso: eje(1, 0, 0, -Math.PI / 2), fondo: q0, frente: eje(0, 1, 0, Math.PI), izq: eje(0, 1, 0, Math.PI / 2), der: eje(0, 1, 0, -Math.PI / 2) };
      const tamCara = (c, q) => (c === 'piso' ? [q[3], q[5]] : c === 'izq' || c === 'der' ? [q[5], q[4]] : [q[3], q[4]]);
      const instancias = (geo, mat, cajas, cara) => {
        const im = new T.InstancedMesh(geo, mat, cajas.length); im.frustumCulled = false;
        cajas.forEach((q, i) => {
          const s = cara ? tamCara(cara, q).concat(1 / k) : [q[3], q[4], q[5]];
          im.setMatrixAt(i, m4.compose(V(q), cara ? CARA[cara] : q0, new T.Vector3(s[0] * k, s[1] * k, s[2] * k)));
        });
        grupo.add(im); return im;
      };
      const malla = (geo, c, p, o) => { const m = new T.Mesh(geo, h.material(color(c), o)); if (p) m.position.copy(V(p)); grupo.add(m); return m; };
      const cubo = new T.BoxGeometry(1, 1, 1), porMat = {};
      for (const c of escenario(d)) if (!(d.caso === 'faros' && c.mat === 'torre' && c.tam[1] > 1)) (porMat[c.mat] = porMat[c.mat] || []).push(c.en.concat(c.tam));
      for (const [mat, cajas] of Object.entries(porMat)) instancias(cubo, h.material(color(mat)), cajas);
      // Una cara que solo se ve desde adentro: así la pared de adelante nunca tapa lo que hay en la caja o en la poza.
      const adentro = (c, p, w, al, mat) => { const m = new T.Mesh(new T.PlaneGeometry(w * k, al * k), h.material(color(mat))); m.quaternion.copy(CARA[c]); m.position.copy(V(p)); grupo.add(m); };

      if (d.caso === 'caja') {
        const g = 0.04;
        adentro('piso', [0, -g, 0], A, P, 'carton'); adentro('fondo', [0, H / 2, -P / 2 - g], A, H, 'carton'); adentro('frente', [0, H / 2, P / 2 + g], A, H, 'carton');
        adentro('izq', [-A / 2 - g, H / 2, 0], P, H, 'carton'); adentro('der', [A / 2 + g, H / 2, 0], P, H, 'carton');
        const bordes = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry((A + 2 * g) * k, H * k, (P + 2 * g) * k)), new T.LineBasicMaterial({ color: new T.Color(OBJ.cartonOsc) }));
        bordes.position.copy(V([0, H / 2, 0])); grupo.add(bordes);
        // Las cuatro solapas abiertas hacia arriba y afuera, vistas solo por dentro: la de adelante no tapa los cubos. Y un
        // rollo de cinta en la mesa.
        const F = Math.min(A, P) * 0.3, an = 0.75, sale = F / 2 * Math.sin(an), y = H + F / 2 * Math.cos(an);
        for (const [c, w, x, z] of [['fondo', A, 0, -P / 2 - sale], ['frente', A, 0, P / 2 + sale], ['izq', P, -A / 2 - sale, 0], ['der', P, A / 2 + sale, 0]]) {
          const m = new T.Mesh(new T.PlaneGeometry(w * k, F * k), h.material(OBJ.carton)); m.quaternion.copy(CARA[c]).multiply(eje(1, 0, 0, -an)); m.position.copy(V([x, y, z])); grupo.add(m);
        }
        const s = Math.max(A, P), ro = malla(new T.TorusGeometry(s * 0.07 * k, s * 0.025 * k, 8, 20), 'cinta', [A / 2 + s * 0.16, -0.1 + s * 0.025, P / 2 - s * 0.12]); ro.rotation.x = Math.PI / 2;
      }
      if (d.caso === 'poza') {
        const g = 0.05;
        adentro('piso', [0, -H - g, 0], A, P, 'cemento'); adentro('fondo', [0, -H / 2, -P / 2 - g], A, H, 'cemento'); adentro('frente', [0, -H / 2, P / 2 + g], A, H, 'cemento');
        adentro('izq', [-A / 2 - g, -H / 2, 0], P, H, 'cemento'); adentro('der', [A / 2 + g, -H / 2, 0], P, H, 'cemento');
        for (const [x, z, s] of [[-A / 2 - 1.5, -P / 2 - 1.3, 0.9], [A / 2 + 1.5, -P / 2 - 1.3, 1]]) {
          malla(new T.CylinderGeometry(0.62 * s * k, 0.45 * s * k, 0.9 * s * k, 16), 'maceta', [x, 0.45 * s, z]);
          malla(new T.IcosahedronGeometry(0.95 * s * k, 1), 'hoja', [x, 1.65 * s, z]); malla(new T.IcosahedronGeometry(0.6 * s * k, 1), 'hoja', [x + 0.4 * s, 2.5 * s, z]);
        }
      }
      if (d.caso === 'ladrillos') {
        const u = Math.max(A, 4), al = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(A * k, A * k, A * k)), new T.LineBasicMaterial({ color: new T.Color(color(d.exacto ? 'c-f' : 'cartonOsc')) }));
        al.position.copy(V([0, A / 2, 0])); grupo.add(al);
        malla(new T.ConeGeometry(u * 0.27 * k, u * 0.24 * k, h.SEG), 'arena', [-u * 0.76, -0.004 * u, u * 0.3]);
      }
      const faros = [];
      let bote = null, mar = null;
      if (d.caso === 'faros') {
        // La noche es una caja que solo se ve por dentro; el mar, su piso.
        malla(new T.BoxGeometry(7.6 * k, 4.2 * k, 6.7 * k), 'noche', [0, 1.7, -0.75], { side: 1, shininess: 0 });
        mar = malla(new T.PlaneGeometry(7.56 * k, 6.66 * k), 'mar', [0, -0.1, -0.75]); mar.rotation.x = -Math.PI / 2;
        const es = []; for (let i = 0; i < 60; i++) es.push(V([((i * 37) % 73) / 73 * 7.2 - 3.6, 1.6 + ((i * 53) % 61) / 61 * 2, -4.05]));
        grupo.add(new T.Points(new T.BufferGeometry().setFromPoints(es), new T.PointsMaterial({ color: new T.Color(OBJ.luna), size: 0.035 })));
        const lu = new T.Mesh(new T.CircleGeometry(0.28 * k, 24), new T.MeshBasicMaterial({ color: new T.Color(OBJ.luna) })); lu.position.copy(V([-3, 3.2, -4.04])); grupo.add(lu);
        for (const f of d.faros) {
          const [x, , z] = f.en, al = f.alto;
          const ro = malla(new T.IcosahedronGeometry(0.62 * k, 1), 'roca', [x, -0.1, z]); ro.scale.y = 0.45;
          malla(new T.CylinderGeometry(0.17 * k, 0.29 * k, (al - 0.25) * k, 18), 'torre', [x, (al - 0.25) / 2 + 0.1, z]);
          for (const y of [0.35, 0.68]) { const r = 0.29 - 0.12 * y; malla(new T.CylinderGeometry((r + 0.004) * k, (r + 0.03) * k, al * 0.14 * k, 18), 'banda', [x, al * y, z]); }
          malla(new T.CylinderGeometry(0.26 * k, 0.26 * k, 0.05 * k, 18), 'banda', [x, al - 0.13, z]);
          malla(new T.ConeGeometry(0.22 * k, 0.2 * k, 18), 'banda', [x, al + 0.24, z]);
          const foco = new T.Mesh(new T.SphereGeometry(0.13 * k, 14, 10), new T.MeshBasicMaterial({ color: new T.Color(OBJ.apagada) })); foco.position.copy(V([x, al + 0.03, z])); grupo.add(foco);
          const haz = new T.Group(); haz.position.copy(foco.position);
          const luz = o => new T.MeshBasicMaterial({ color: new T.Color(OBJ.luz), transparent: true, opacity: o, depthWrite: false });
          haz.add(new T.Mesh(new T.SphereGeometry(0.34 * k, 16, 12), luz(0.4)));
          // El haz: un cono con la punta en el foco, hacia el muelle.
          const dir = new T.Vector3(-x * 0.35, -al + 0.25, 0.95 - z).normalize(), L = 2.7 * k, co = new T.Mesh(new T.ConeGeometry(0.55 * k, L, 20, 1, true), luz(0.24));
          co.quaternion.setFromUnitVectors(arriba, dir.clone().negate()); co.position.copy(dir.multiplyScalar(L / 2)); haz.add(co);
          grupo.add(haz); faros.push({ foco, haz });
        }
        bote = new T.Group();
        const casco = new T.Mesh(new T.BoxGeometry(0.42 * k, 0.12 * k, 0.2 * k), h.material(OBJ.bote)), vela = new T.Mesh(new T.ConeGeometry(0.15 * k, 0.42 * k, 4), h.material(OBJ.torre));
        vela.position.y = 0.28 * k; bote.add(casco, vela); grupo.add(bote);
        const b = d.bandera; malla(new T.CylinderGeometry(0.02 * k, 0.02 * k, 0.75 * k, 8), 'torre', [b.en[0], 0.48, b.en[2]]); malla(new T.BoxGeometry(0.34 * k, 0.22 * k, 0.02 * k), b.color, [b.en[0] + 0.18, 0.74, b.en[2]]);
      }
      // Los lotes: una malla instanciada cada uno; mover solo cambia cuántas se dibujan.
      const bola = new T.IcosahedronGeometry(0.5, 1), hoja = new T.PlaneGeometry(1, 1), lotes = [];
      for (const l of d.lotes) {
        if (!l.cajas.length) { lotes.push(null); continue; }
        const mat = l.forma === 'bola' ? new T.MeshBasicMaterial({ color: new T.Color(OBJ.luz) }) : h.material(color(l.color), l.vidrio ? { transparent: true, opacity: 0.3, depthWrite: false } : undefined);
        const im = instancias(l.forma === 'bola' ? bola : l.cara ? hoja : cubo, mat, l.cajas, l.cara);
        if (l.vidrio) im.renderOrder = 5;
        lotes.push(im);
      }
      const etqs = d.rotulos.map(r => ({ p: aEsc(d, r.p), el: h.etiqueta(V(r.p), r.texto, r.color && VAR[r.color] ? { color: r.color } : {}) }));
      if (d.caso === 'faros') {
        // Antes de cada cuadro (al girar también) se apartan; la base ubica los rótulos después de dibujar.
        const v = new T.Vector3();
        mar.frustumCulled = false;
        mar.onBeforeRender = (rend, esc3, cam) => {
          const cv = rend.domElement, W = cv.clientWidth || 316, Hp = cv.clientHeight || 316;
          const pr = p => { v.set(...p).applyMatrix4(grupo.matrixWorld).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * Hp]; };
          apartar(etqs.map(e1 => ({ p: e1.p, w: e1.el.offsetWidth || 75 })), pr, 0.05).forEach((p, i) => h.moverEtiqueta(etqs[i].el, new T.Vector3(...p)));
        };
      }
      grupo.userData.vivos = { lotes, faros, bote, juntos: null, tono: { si: new T.Color(OBJ.luz), no: new T.Color(OBJ.apagada) } };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      d.lotes.forEach((l, i) => { const im = q.lotes[i]; if (im) { im.count = l.ver; im.visible = l.ver > 0; } });
      lista(d.faros).forEach((f, i) => { const w = q.faros[i]; w.haz.visible = f.luz; w.foco.material.color.copy(f.luz ? q.tono.si : q.tono.no); });
      if (q.bote) q.bote.position.set(...aEsc(d, d.bote));
      // Cuando los tres destellan juntos, los focos laten una vez (señala el instante).
      if (q.juntos === false && d.juntos && Kit.ambiente3d && Kit.ambiente3d.pulso) for (const w of q.faros) Kit.ambiente3d.pulso(w.foco);
      q.juntos = d.juntos;
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'arit-mcdmcm-3d', dibujar, alt, montar, plano, girar, apartar, forma, mallas, triangulos, escenario, OBJ, VAR };
});
