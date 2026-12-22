/*
 * Pieza «geo-angulo-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2 y §7): un ángulo que gira delante de una pared y la sombra que
 * deja en ella. La luz llega de frente a la pared. Cada ángulo trae su transportador (una marca cada 10°) puesto en su
 * propio plano: el del objeto solo se lee bien si la cámara lo mira de frente; el de la sombra, en la pared.
 *
 * datos = lo que devuelve escena(…) de nucleo/angulos3d.js (caso, a, g, O, u1, u2, largo, real, sombra…). La pieza no
 * calcula ángulos (regla 1). Colores de la unidad: el ángulo dado, carmín (c-h); el de la sombra, turquesa (c-i); el
 * quiebre de la cinta, naranja (c-o). Todo el decorado se junta en una malla por material.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, () => (nodo ? require('../../angulos3d.js') : root.Angulos3D));
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, motor) {
  'use strict';
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c' };
  const OBJ = {
    pared: '#efe5d6', sombra: '#b9ab98', velo: '#ddd2c2', rayo: '#8d8092', madera: '#cfa677', suelo: '#c9b48f', pasto: '#a9bf8a', parquet: '#c79f74',
    aluminio: '#aab2bd', tecla: '#454b57', pantalla: '#7fa7cf', hoja: '#f7f3ea', taza: '#7d6aa0', grua: '#e3b23a', cabina: '#5e6673', edificio: '#b98d78', ventana: '#e9dcc0', carga: '#8a7f77',
    tabla: '#e2c086', poste: '#7b6550', piedra: '#a39c94', vidrio: '#9fc4d6', marco: '#6b7280', maceta: '#a8644a', planta: '#6f9a5c',
  };
  const NOCHE = { pared: '#6d6478', sombra: '#3a3344', velo: '#575064', rayo: '#cfc4d8', suelo: '#75684f', pasto: '#5c6f49', parquet: '#7a6047', madera: '#80633f' };
  const LUGAR = {
    laptop: { K: 1, piso: 'madera', x: [-2.8, 2.8], alto: 2.7, zf: 2.4, vista: { giro: 30, inclinacion: 20 } },
    grua: { K: 0.8, piso: 'suelo', x: [-3, 3], alto: 4.9, zf: 2.6, vista: { giro: 30, inclinacion: 13 } },
    letreros: { K: 0.82, piso: 'pasto', x: [-2.8, 2.8], alto: 4.8, zf: 2.2, vista: { giro: 30, inclinacion: 13 } },
    mampara: { K: 0.92, piso: 'parquet', x: [-2.8, 2.8], alto: 3.8, zf: 2.4, vista: { giro: 30, inclinacion: 15 } },
  };
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const aEsc = (d, p) => { const l = LUGAR[d.caso], z = motor().PARED; return [p[0] * l.K, (p[1] - l.alto / 2) * l.K, (p[2] - (z + l.zf) / 2) * l.K]; };
  const G = x => motor().grados(x);

  // ---------- Qué hay en la escena ----------
  // Un prisma: el polígono convexo `pol` (en las direcciones e1 y e2, alrededor de c) con grosor `esp` a los dos lados.
  function prisma(c, e1, e2, pol, esp, mat, o) { return Object.assign({ c, e1, e2, pol, esp, mat }, o); }
  const caja = (c, e1, e2, a, b, esp, mat, o) => prisma(c, e1, e2, [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]], esp, mat, o);
  const OCT = r => Array.from({ length: 10 }, (_, i) => [r * Math.cos(i * Math.PI / 5), r * Math.sin(i * Math.PI / 5)]);
  const palo = (c, r, alto, mat, o) => prisma(c, X, Z, OCT(r), alto, mat, o);
  function vertices(s) {
    const M = motor(), n = M.unit(M.cruz(s.e1, s.e2));
    return [1, -1].map(k => s.pol.map(q => M.suma(M.suma(s.c, M.por(n, k * s.esp / 2)), M.suma(M.por(s.e1, q[0]), M.por(s.e2, q[1])))));
  }
  function solidos(d) {
    const M = motor(), { suma, por } = M, l = [], en = (...xs) => xs.reduce(suma);
    if (d.caso === 'laptop') {
      const w = [Math.sin(d.g * Math.PI / 180), 0, -Math.cos(d.g * Math.PI / 180)], an = 2.3, L = d.largo;      // el ancho se va hacia la pared
      const n = M.cruz(d.u2, w), hacia = M.punto(n, d.u1) >= 0 ? 1 : -1, s = d.a > 90 ? (M.punto(n, Y) >= 0 ? 1 : -1) : hacia;
      const c1 = en(d.O, por(d.u1, L / 2), por(w, an / 2)), c2 = en(d.O, por(d.u2, L / 2), por(w, an / 2));
      l.push(caja(c1, d.u1, w, L, an, 0.09, 'aluminio'), caja(suma(c2, por(n, -s * 0.03)), d.u2, w, L, an, 0.06, 'aluminio'));
      l.push(caja(en(d.O, por(d.u1, L * 0.36), por(w, an / 2), [0, 0.05, 0]), d.u1, w, L * 0.46, an * 0.84, 0.02, 'tecla'), caja(en(d.O, por(d.u1, L * 0.8), por(w, an / 2), [0, 0.05, 0]), d.u1, w, L * 0.26, an * 0.32, 0.02, 'carga'));
      l.push(caja(suma(c2, por(n, s * 0.01)), d.u2, w, L * 0.84, an * 0.88, 0.02, 'pantalla'));
      [[0.72, 0.5], [0.58, 0.62], [0.44, 0.4]].forEach(([y, t]) => l.push(caja(en(d.O, por(d.u2, L * y), por(w, an * (0.14 + t / 2)), por(n, s * 0.022)), d.u2, w, 0.07, an * t, 0.01, 'hoja')));
      l.push(palo([-2.35, 0.24, -1.7], 0.24, 0.48, 'taza'), caja([1.9, 0.05, -2.35], X, Z, 0.8, 1.1, 0.1, 'taza'), caja([1.9, 0.11, -2.35], X, Z, 0.74, 1.04, 0.03, 'hoja'));
    } else if (d.caso === 'grua') {
      const h = d.h, w = M.cruz(h, Y), t = 0.13, barra = (a, b) => { const v = suma(b, por(a, -1)), k = Math.hypot(...v), e = por(v, 1 / k), q = M.unit(Math.abs(e[1]) < 0.95 ? M.cruz(e, Y) : M.cruz(e, w)); l.push(caja(suma(a, por(v, 0.5)), e, q, k, 0.045, 0.045, 'grua')); };
      // Una celosía: cuatro largueros y sus diagonales, alrededor de la línea que forma el lado del ángulo.
      const celosia = (a, e, e2, largo, n) => {
        const p = (x, i, j) => en(a, por(e, x), por(e2, i * t), por(w, j * t));
        for (const i of [1, -1]) for (const j of [1, -1]) barra(p(0, i, j), p(largo, i, j));
        for (let k = 0; k < n; k++) { const s = k % 2 ? 1 : -1, x0 = largo * k / n, x1 = largo * (k + 1) / n; for (const j of [1, -1]) barra(p(x0, s, j), p(x1, -s, j)); }
      };
      celosia([d.O[0], 0.25, d.O[2]], Y, h, d.O[1] - 0.25, 8);
      celosia(suma(d.O, por(d.u2, 0.15)), d.u2, M.cruz(d.u2, w), d.largo - 0.15, 7);
      l.push(caja([d.O[0], 0.13, 0], h, w, 1, 1, 0.26, 'piedra'), caja(en(d.O, por(h, 0.4), [0, 0.52 - d.O[1], 0]), h, w, 0.46, 0.5, 0.52, 'cabina'), caja(en(d.O, por(h, 0.64), [0, 0.6 - d.O[1], 0]), h, w, 0.02, 0.36, 0.26, 'ventana'));
      // El cable se acorta cuando el brazo baja: la carga cuelga siempre a medio metro del piso o más, no apoyada en él.
      const p = suma(d.O, por(d.u2, d.largo)), cable = Math.max(0.12, Math.min(0.44, p[1] - 0.76));
      l.push(caja(suma(p, [0, -cable / 2, 0]), X, Y, 0.03, cable, 0.03, 'cabina'), caja(suma(p, [0, -cable - 0.12, 0]), h, w, 0.36, 0.36, 0.26, 'carga'));
      l.push(caja([-2.3, 0.65, -1.9], X, Y, 1.1, 1.3, 1, 'edificio'));
      for (const x of [-2.6, -2.3, -2]) for (const y of [0.45, 0.95]) l.push(caja([x, y, -1.39], X, Y, 0.17, 0.26, 0.03, 'ventana', { muda: true }));
      l.push(caja([2.4, 0.1, 1.5], X, Z, 0.8, 0.5, 0.2, 'edificio'), caja([2.4, 0.28, 1.5], X, Z, 0.5, 0.4, 0.16, 'edificio'));
    } else if (d.caso === 'letreros') {
      const flecha = (O, u) => { const h = M.unit([u[0], 0, u[2]]), e2 = M.unit(M.cruz(M.cruz(h, Y), u)); l.push(prisma(O, u, e2, [[-0.3, -0.2], [d.largo - 0.35, -0.2], [d.largo, 0], [d.largo - 0.35, 0.2], [-0.3, 0.2]], 0.06, 'tabla')); };
      l.push(palo([d.O[0], 2.25, 0], 0.075, 4.5, 'poste'), palo([d.O[0], 0.08, 0], 0.4, 0.16, 'piedra'));
      flecha(d.O, d.u2); flecha(d.abajo.O, d.abajo.u2);
      l.push(palo([2.2, 0.14, -1.8], 0.4, 0.28, 'piedra'), palo([-2, 0.2, -1.9], 0.55, 0.4, 'planta'), palo([-2, 0.5, -1.9], 0.35, 0.24, 'planta'), palo([2.1, 0.1, 1.5], 0.26, 0.2, 'piedra'));
    } else {
      const { ancho: an, alto: al } = d.hoja, y = d.O[1];
      for (const e of [[-1, 0, 0], d.h]) {
        const m = por(e, an / 2);
        l.push(caja([d.O[0] + m[0], y, m[2]], e, Y, an, al, 0.03, 'vidrio', { claro: true }));
        for (const k of [1, -1]) l.push(caja([d.O[0] + m[0], y + k * al / 2, m[2]], e, Y, an, 0.09, 0.09, 'marco'));
        l.push(caja([d.O[0] + e[0] * an, y, e[2] * an], e, Y, 0.09, al + 0.09, 0.09, 'marco'));
      }
      l.push(palo([d.O[0], y, 0], 0.055, al + 0.12, 'marco'), palo([-2.2, 0.22, -2], 0.28, 0.44, 'maceta'), palo([-2.2, 0.68, -2], 0.42, 0.5, 'planta'), palo([-2.2, 1.05, -2], 0.26, 0.3, 'planta'));
    }
    return l;
  }
  // Los lados de cada ángulo (en el objeto y en la pared), sus transportadores, los rayos y los rótulos.
  function marcas(d) {
    const M = motor(), { suma, por, enPared, proy } = M, m = { lados: [], arcos: [], rayos: [], rotulos: [] };
    const punta = (O, u, k) => suma(O, por(u, k)), pega = p => suma(enPared(p), [0, 0, 0.03]);
    const lado = (O, u, k, color) => { m.lados.push({ de: O, a: punta(O, u, k), color }, { de: pega(O), a: pega(punta(O, u, k)), color: 'c-i', pared: true }); };
    const arco = (O, u, w, r, ang, color, marcasCada, texto, f) => {
      const pared = color === 'c-i';
      m.arcos.push({ O, u, w, r, ang, color, cada: marcasCada, pared });
      m.rotulos.push({ pared, p: M.enArco(O, u, w, r + 0.32, ang * (f || 0.5)), texto, color });
    };
    const rayo = p => m.rayos.push([p, pega(p)]);
    if (d.caso === 'mampara') {
      lado(d.O, d.u1, d.largo, 'c-o'); lado(d.O, d.u2, d.largo, 'c-o');
      arco(d.O, d.u1, d.u2, 1, d.real, 'c-o', 10, G(d.real));
      arco(d.O, [0, -1, 0], d.u1, 0.55, d.a, 'c-h', 0, G(d.a)); arco(d.O, Y, d.u2, 0.55, d.a, 'c-h', 0, G(d.a));
      arco(pega(d.O), proy(d.u1), proy(d.u2), 0.9, d.sombra, 'c-i', 10, G(d.sombra));
    } else {
      const corto = d.caso === 'laptop' ? d.largo : d.caso === 'grua' ? 1.7 : 1.05, frente = d.caso === 'laptop' ? [Math.sin(d.g * Math.PI / 180) * -0.04, 0, Math.cos(d.g * Math.PI / 180) * 0.04] : [0, 0, 0], O = suma(d.O, frente);
      const r = d.caso === 'laptop' ? 0.62 : 0.8;
      lado(O, d.u1, corto, 'c-h'); lado(O, d.u2, d.largo, 'c-h');
      arco(O, d.u1, d.u2, r, d.real, 'c-h', 10, G(d.real));
      arco(pega(O), proy(d.u1), proy(d.u2), r, d.sombra, 'c-i', 10, G(d.sombra));
      if (d.abajo) { const b = d.abajo; lado(b.O, b.u1, corto, 'c-h'); lado(b.O, b.u2, d.largo, 'c-h'); arco(b.O, b.u1, b.u2, r, d.a, 'c-h', 10, G(d.a), 0.8); arco(pega(b.O), b.u1, b.u2, r, d.a, 'c-i', 10, G(d.a)); rayo(punta(b.O, b.u2, d.largo)); }
      if (d.caso === 'laptop') rayo(punta(O, d.u1, corto));
    }
    if (d.caso === 'mampara') rayo(punta(d.O, d.u1, d.largo));
    rayo(d.O); rayo(punta(d.O, d.u2, d.largo));
    return m;
  }
  const NOMBRE = { laptop: 'Una laptop', grua: 'Una grúa', letreros: 'Un poste con dos letreros', mampara: 'Una mampara de vidrio con una cinta que cruza su bisagra' };
  function alt(d) {
    const n = NOMBRE[d.caso], s = `Su sombra en la pared marca ${G(d.sombra)}.`;
    if (d.caso === 'letreros') return `${n}: los dos forman ${G(d.a)} con el poste y ${d.paralelos ? 'son paralelos' : `el de arriba está girado ${d.g}°`}. La sombra del de arriba marca ${G(d.sombra)}.`;
    if (d.caso === 'mampara') return `${n}: la cinta forma ${G(d.a)} con la bisagra en cada hoja y su quiebre mide ${G(d.real)}. ${s}`;
    return `${n} abierta ${G(d.a)} y girada ${d.g}°. ${s}`;
  }

  // Cajas { x, y, w, h } (centro y tamaño, en px): las que se pisan se apartan a lo alto, sin salir de 0 a H.
  function separar(l, H) {
    for (let v = 0; v < 30; v++) {
      let choca = false;
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
        const a = l[i], b = l[j], dy = (a.h + b.h) / 2 + 2 - Math.abs(a.y - b.y);
        if (Math.abs(a.x - b.x) >= (a.w + b.w) / 2 + 2 || dy <= 0.01) continue;
        choca = true; const s = a.y <= b.y ? 1 : -1; a.y -= s * dy / 2; b.y += s * dy / 2;
      }
      for (const o of l) o.y = Math.max(o.h / 2 + 2, Math.min(H - o.h / 2 - 2, o.y));
      if (!choca) break;
    }
    return l;
  }
  const gajo = (k, r0, r1, a0, a1) => { const M = motor(), n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 6)), t = []; for (let i = 0; i < n; i++) { const p = (r, j) => M.enArco(k.O, k.u, k.w, r, a0 + (a1 - a0) * j / n), a = p(r0, i), b = p(r1, i), c = p(r1, i + 1), e = p(r0, i + 1); t.push(a, b, c); if (r0 > 0) t.push(a, c, e); } return t; };
  const rayitas = k => { const M = motor(), t = []; if (k.cada) for (let g = 0; g <= 180; g += k.cada) t.push(...gajo(k, k.r * (g % 30 ? 0.9 : 0.82), k.r, g - 0.7, g + 0.7)); return t; };

  // ---------- Respaldo plano ----------
  const r1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const M = motor(), l = LUGAR[d.caso], W = 340, H = 270, E = 46, a = l.vista.giro * Math.PI / 180, b = l.vista.inclinacion * Math.PI / 180, out = [], m = marcas(d), z = M.PARED;
    const gira = p => { const q = aEsc(d, p), x = q[0] * Math.cos(a) + q[2] * Math.sin(a), w = -q[0] * Math.sin(a) + q[2] * Math.cos(a); return [x, q[1] * Math.cos(b) - w * Math.sin(b), q[1] * Math.sin(b) + w * Math.cos(b)]; };
    const p2 = p => { const q = gira(p); return [r1(W / 2 + q[0] * E), r1(H / 2 - q[1] * E)]; };
    const pol = (ps, c, o) => out.push(`<polygon points="${ps.map(q => q.join(',')).join(' ')}" fill="${c}"${o || ''}/>`), col = c => `var(--${c}, ${VAR[c]})`;
    pol([[l.x[0], 0, z], [l.x[1], 0, z], [l.x[1], l.alto, z], [l.x[0], l.alto, z]].map(p2), OBJ.pared);
    pol([[l.x[0], 0, z], [l.x[1], 0, z], [l.x[1], 0, l.zf], [l.x[0], 0, l.zf]].map(p2), OBJ[l.piso]);
    const ss = solidos(d);
    ss.filter(s => !s.muda).forEach(s => pol(M.contorno(vertices(s).flat()).map(p => p2([...p, z])), s.claro ? OBJ.velo : OBJ.sombra));
    ss.map(s => ({ s, z: gira(s.c)[2] })).sort((p, q) => p.z - q.z).forEach(({ s }) => pol(M.contorno(vertices(s).flat().map(p2)), OBJ[s.mat], s.claro ? ' fill-opacity="0.35"' : ' stroke="#4a4252" stroke-width="0.5"'));
    const linea = (p, q, c, g, o) => { const s = p2(p), t = p2(q); out.push(`<line x1="${s[0]}" y1="${s[1]}" x2="${t[0]}" y2="${t[1]}" stroke="${c}" stroke-width="${g}"${o || ''}/>`); };
    m.rayos.forEach(k => linea(k[0], k[1], OBJ.rayo, 1, ' stroke-dasharray="3 3"'));
    m.arcos.forEach(k => { const g = gajo(k, 0, k.r, 0, k.ang), ps = [k.O, ...g.filter((_, i) => i % 3 === 1), g[g.length - 1]]; pol(ps.map(p2), col(k.color), ' fill-opacity="0.3"'); });
    m.lados.forEach(k => linea(k.de, k.a, col(k.color), k.pared ? 2.5 : 4, ` stroke-linecap="round" class="kit-lado"`));
    const et = separar(m.rotulos.map(r => { const q = p2(r.p), w = r.texto.length * 7.5; return { r, x: Math.max(w / 2, Math.min(W - w / 2, q[0])), y: q[1], w, h: 14 }; }), H);
    for (const o of et) out.push(`<text x="${r1(o.x)}" y="${r1(o.y + 4)}" text-anchor="middle" font-size="13" font-weight="700" fill="${col(o.r.color)}">${esc(o.r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  // ---------- En vivo ----------
  // Triángulos de un prisma, con las caras hacia afuera.
  function triangulos(s) {
    const M = motor(), [A, B] = vertices(s), t = [], n = A.length, cen = s.c;
    const pon = (a, b, c) => { const nn = M.cruz(M.suma(b, M.por(a, -1)), M.suma(c, M.por(a, -1))); if (M.punto(nn, M.suma(a, M.por(cen, -1))) < 0) t.push(a, c, b); else t.push(a, b, c); };
    for (let i = 1; i < n - 1; i++) { pon(A[0], A[i], A[i + 1]); pon(B[0], B[i], B[i + 1]); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; pon(A[i], A[j], B[j]); pon(A[i], B[j], B[i]); }
    return t;
  }
  const SPEC = {
    ambiente: { suelo: false },
    plano: d => dibujar(d),
    vista: d => LUGAR[d.caso].vista,
    clave: d => d.caso,
    distancia: () => 9.6,
    construir(T, grupo, d, e, h) {
      const M = motor(), l = LUGAR[d.caso], O = h.oscuro() ? Object.assign({}, OBJ, NOCHE) : OBJ, col = c => h.varCss(`--${c}`, VAR[c]), z = M.PARED, V = p => new T.Vector3(...aEsc(d, p));
      const add = m => { m.frustumCulled = false; grupo.add(m); return m; };
      const malla = (ps, mat) => { const g = new T.BufferGeometry().setFromPoints(ps.map(V)); g.computeVertexNormals(); return add(new T.Mesh(g, mat)); };
      const plano = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: new T.Color(c), side: T.DoubleSide }, o));
      const cuadro = q => [q[0], q[1], q[2], q[0], q[2], q[3]];
      // Lo que está en la pared (sombra y marcas) se ve solo por delante: por detrás taparía el objeto.
      const frente = ps => { const t = []; for (let i = 0; i < ps.length; i += 3) { const [a, b, c] = ps.slice(i, i + 3); t.push(a, ...((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0 ? [c, b] : [b, c])); } return t; };
      const enMuro = (ps, c, o) => malla(frente(ps), plano(c, Object.assign({ side: T.FrontSide }, o)));
      const lineas = (ps, c, o) => add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ps.map(V)), new T.LineBasicMaterial(Object.assign({ color: new T.Color(c) }, o))));
      // La pared y el piso tienen una sola cara: vistos por detrás o desde abajo no se dibujan y no tapan nada.
      const [x0, x1] = l.x;
      malla(cuadro([[x0, 0, z], [x1, 0, z], [x1, l.alto, z], [x0, l.alto, z]]), new T.MeshBasicMaterial({ color: new T.Color(O.pared) }));
      const piso = malla(cuadro([[x0, 0, l.zf], [x1, 0, l.zf], [x1, 0, z], [x0, 0, z]]), h.material(O[l.piso]));
      lineas([[x0, 0, z], [x1, 0, z], [x1, 0, z], [x1, l.alto, z], [x1, l.alto, z], [x0, l.alto, z], [x0, l.alto, z], [x0, 0, z]], O.rayo);
      const ss = solidos(d), abanico = p => p.slice(2).flatMap((_, i) => [p[0], p[i + 1], p[i + 2]]);
      const sombra = (filtro, dz, c) => { const t = ss.filter(filtro).flatMap(s => abanico(M.contorno(vertices(s).flat())).map(p => [p[0], p[1], z + dz])); if (t.length) enMuro(t, c); };
      sombra(s => s.claro, 0.008, O.velo); sombra(s => !s.claro && !s.muda, 0.016, O.sombra);
      const por = {}; ss.forEach(s => (por[s.mat] = por[s.mat] || []).push(...triangulos(s)));
      for (const k of Object.keys(por)) { const claro = k === 'vidrio', m = malla(por[k], h.material(O[k], claro ? { transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide } : {})); if (claro) m.renderOrder = 3; }
      const m = marcas(d), R = 0.055;
      m.lados.forEach(k => { if (!k.pared) { add(h.barra(V(k.de), V(k.a), R * l.K, col(k.color))); return; } const u = M.unit(M.suma(k.a, M.por(k.de, -1))), n = [-u[1] * 0.04, u[0] * 0.04, 0], s = M.por(n, -1); enMuro(cuadro([M.suma(k.de, n), M.suma(k.a, n), M.suma(k.a, s), M.suma(k.de, s)]), col('c-i')); });
      m.arcos.forEach((k, i) => {
        const pon = k.pared ? enMuro : (ps, c, o) => malla(ps, plano(c, o));
        pon(gajo(k, 0, k.r, 0, k.ang), col(k.color), { transparent: true, opacity: 0.3, depthWrite: false }).renderOrder = 4 + i;
        pon(gajo(k, k.r - 0.05, k.r, 0, k.ang).concat(rayitas(k), k.cada ? gajo(k, k.r - 0.015, k.r, k.ang, 180) : []), col(k.color));
      });
      // Los rayos de luz, a trazos.
      const rayos = lineas(m.rayos.flatMap(([p, q]) => { const n = 16, t = []; for (let i = 0; i < n; i++) t.push([p[0], p[1], p[2] + (q[2] - p[2]) * i / n], [p[0], p[1], p[2] + (q[2] - p[2]) * (i + 0.55) / n]); return t; }), O.rayo, { transparent: true });
      // Vistos desde atrás no hay pared donde lleguen: se ocultan con ella (y con la sombra).
      const deAtras = cam => cam.position.clone().applyMatrix4(new T.Matrix4().copy(grupo.matrixWorld).invert()).z < aEsc(d, [0, 0, z])[2];
      rayos.onBeforeRender = (rd, es, cam) => { rayos.material.opacity = deAtras(cam) ? 0 : 1; };
      const et = m.rotulos.map(r => ({ el: h.etiqueta(V(r.p), r.texto, { color: r.color }), base: V(r.p), pared: r.pared }));
      // Antes de cada cuadro, también al girar con el dedo, se separan los rótulos que se pisan.
      piso.onBeforeRender = (rd, es, cam) => {
        const W = rd.domElement.clientWidth || 1, H = rd.domElement.clientHeight || 1, inv = new T.Matrix4().copy(grupo.matrixWorld).invert();
        const detras = cam.position.clone().applyMatrix4(inv).z < aEsc(d, [0, 0, z])[2];
        et.forEach(r => { r.el.style.visibility = r.pared && detras ? 'hidden' : ''; });
        const n = et.filter(r => !(r.pared && detras)).map(r => { const v = r.base.clone().applyMatrix4(grupo.matrixWorld).project(cam); return { r, z: v.z, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, w: r.el.offsetWidth || 24, h: r.el.offsetHeight || 18 }; });
        for (const o of n) { o.x = Math.max(o.w / 2 + 2, Math.min(W - o.w / 2 - 2, o.x)); o.y = Math.max(o.h / 2 + 2, Math.min(H - o.h / 2 - 2, o.y)); }
        separar(n, H);
        for (const o of n) h.moverEtiqueta(o.r.el, new T.Vector3(o.x / W * 2 - 1, 1 - o.y / H * 2, o.z).unproject(cam).applyMatrix4(inv));
      };
      return { tocables: [], aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'geo-angulo-3d', dibujar, alt, montar, solidos, marcas, triangulos, vertices, separar, LUGAR, OBJ, VAR };
});
