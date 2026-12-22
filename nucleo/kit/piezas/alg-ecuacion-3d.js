/*
 * Pieza «alg-ecuacion-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cuatro ecuaciones hechas objeto. Una bandeja de
 * cartón que se dobla y se llena, el chorro de una pileta que cruza una cinta, una balanza de mercado y un patio de losetas
 * que completa el cuadrado. No calcula la ecuación (regla 1): los números los da nucleo/ecuacion3d.js.
 *
 * datos = { caso, x, N, cumple, dif, sirve, … } (los de Ecuacion3D.escena().datos)
 * La figura es una lista de cuerpos simples (objetos(d)) que comparten el respaldo plano y el 3D:
 *   { f: 'caja' | 'cil' | 'esfera' | 'cono' | 'aro' | 'tubo', en, tam, rot: [x, y, z] en radianes, c, alfa, ver, pts }
 * Con los mismos caso, x y N la lista tiene los mismos cuerpos en el mismo orden: la animación solo los mueve.
 * Colores: x en violeta (c-f), N en naranja (c-o) y la esquina que completa el cuadrado en turquesa (c-i).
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd' };
  const OBJ = {
    madera: '#c9a272', maderaOsc: '#8a6a4c', carton: '#dcbf95', cartonOsc: '#c4a273', agua: '#4f93d1', aguaClara: '#8fc1e8', vidrio: '#cfe0ea',
    piedra: '#b9b3aa', piedraOsc: '#8f8981', acero: '#9aa4ae', aceroOsc: '#59616b', yute: '#d9c39a', yuteOsc: '#a58f63', loseta: '#e6d3c3', loseta2: '#d3b7a4', tierra: '#cdbda6', barro: '#b98a72',
  };
  const f = (v, d = 1) => Kit.formatear(v, d);
  const VISTA = { bandeja: { giro: -28, inclinacion: 34 }, chorro: { giro: -24, inclinacion: 12 }, balanza: { giro: -22, inclinacion: 12 }, patio: { giro: -28, inclinacion: 42 } };
  // Escala (medida → escena) y centro del cuadro. En la bandeja y el patio la escala sigue a x para que quepan.
  const marco = d => ({
    bandeja: { k: 3.5 / Math.max(6, d.x + 1.4), c: [0, 1.3, -1] },
    chorro: { k: 0.215, c: [3.9, 8.3, 0] },
    balanza: { k: 0.68, c: [0, 2.35, 0] },
    patio: { k: 3.4 / Math.max(5, d.x + 2.2, d.ladoPedido + 1.2), c: [Math.max(d.x + 2, d.ladoPedido) / 2, 0.3, Math.max(d.x + 1, d.ladoPedido) / 2] },
  })[d.caso];
  const aEsc = (d, p) => { const { k, c } = marco(d); return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  function objetos(d) {
    const o = [], rot = [];
    const caja = (en, tam, c, m) => o.push(Object.assign({ f: 'caja', en, tam, c }, m));
    const cil = (en, r, h, c, m) => o.push(Object.assign({ f: 'cil', en, tam: [2 * r, h, 2 * r], c }, m));
    const palo = (a, b, r, c, m) => o.push(Object.assign({ f: 'palo', a, b, r, c }, m));
    const rotulo = (en, texto, color) => rot.push({ en, texto, color });
    const { x, N } = d;
    if (d.caso === 'bandeja') {
      const b = d.base, g = 0.06, m = Math.max(5.6, x + 1);
      // Mesa de trabajo, tanque de vidrio de 2 por 2 dm (1 dm de altura son 4 litros) y el cartón.
      caja([0, -0.25, -1.4], [m + 1, 0.4, m + 3.4], 'madera');
      const zt = -m / 2 - 1.2;
      caja([0, 0.02, zt], [2.3, 0.12, 2.3], 'aceroOsc');
      caja([0, 0.08 + d.tanque / 2, zt], [1.96, Math.max(0.001, d.tanque), 1.96], 'agua', { ver: d.tanque > 0.01 });
      caja([0, 2.38, zt], [2.04, 4.6, 2.04], 'vidrio', { alfa: 0.28 });
      if (!d.sirve) caja([0, g / 2, 0], [x, g, x], 'carton');
      else {
        caja([0, g / 2, 0], [b, g, b], 'cartonOsc');
        const a = rad(d.doblez), u = b / 2 + Math.cos(a) / 2, v = g / 2 + Math.sin(a) / 2;
        caja([u, v, 0], [1, g, b], 'carton', { rot: [0, 0, a] }); caja([-u, v, 0], [1, g, b], 'carton', { rot: [0, 0, -a] });
        caja([0, v, u], [b, g, 1], 'carton', { rot: [-a, 0, 0] }); caja([0, v, -u], [b, g, 1], 'carton', { rot: [a, 0, 0] });
        // Las cuatro esquinas cortadas se quedan en su sitio: marcan el cartón entero, de x por x.
        for (const i of [-1, 1]) for (const j of [-1, 1]) caja([i * (x / 2 - 0.5 + 0.06), 0.02, j * (x / 2 - 0.5 + 0.06)], [0.94, 0.04, 0.94], 'cartonOsc');
        caja([0, g + d.nivel * 0.94 / 2, 0], [b - 0.08, Math.max(0.001, d.nivel * 0.94), b - 0.08], 'agua', { ver: d.nivel > 0.005, alfa: 0.85 });
        const charco = Math.sqrt(d.derrame) * 0.55 + b * 0.62;
        cil([0, -0.03, 0], charco, 0.03, 'aguaClara', { ver: d.derrame > 0.01 });
      }
      const z = x / 2 + 0.45;
      palo([-x / 2, 0.06, z], [x / 2, 0.06, z], 0.05, 'c-f'); for (const s of [-1, 1]) palo([s * x / 2, 0.06, z - 0.22], [s * x / 2, 0.06, z + 0.22], 0.05, 'c-f');
      rotulo([0, 0.06, z + 0.75], `x = ${f(x)} dm`, 'c-f'); rotulo([0, 4.2, zt + 1.1], `${f(N)} litros`, 'c-o');
    } else if (d.caso === 'chorro') {
      // Pileta redonda de piedra con su agua, la boquilla y el chorro. La cinta va entre dos postes, a N dm del agua.
      cil([4, -1.1, 0], 6.6, 0.5, 'piedraOsc'); cil([4, -0.55, 0], 6, 1, 'piedra'); cil([4, 0, 0], 5.5, 0.06, 'agua');
      cil([0, 0.05, 0], 0.32, 0.6, 'aceroOsc');
      o.push({ f: 'tubo', pts: Array.from({ length: 33 }, (_, i) => { const q = i / 4; return [q, q * (8 - q), 0]; }), r: 0.13, c: 'aguaClara', alfa: 0.75 });
      for (const [px, py] of d.gotas) o.push({ f: 'esfera', en: [px, py, 0], tam: [0.5, 0.5, 0.5], c: 'agua' });
      for (const px of [-1, 9]) { cil([px, 9.2, 0], 0.14, 18.6, 'maderaOsc'); cil([px, 0.1, 0], 0.4, 0.4, 'piedraOsc'); }
      palo([-1, N, 0], [9, N, 0], 0.1, 'c-o');
      // El aro corre por la cinta: marca el punto a x dm de la boquilla. La vara baja hasta el agua.
      o.push({ f: 'aro', en: [x, N, 0], tam: [1.5, 1.5, 1.5], c: 'c-f', rot: [0, Math.PI / 2, 0] });
      palo([x, 0.05, 0], [x, Math.max(0.1, d.alto), 0], 0.07, 'c-f'); o.push({ f: 'esfera', en: [x, d.alto, 0], tam: [0.62, 0.62, 0.62], c: 'c-f' });
      palo([0, 0.1, 1.3], [x, 0.1, 1.3], 0.1, 'c-f');
      rotulo([x / 2, 1, 4.6], `x = ${f(x)} dm`, 'c-f'); rotulo([9.4, N + 1.1, 0], `cinta: ${f(N)} dm`, 'c-o');
    } else if (d.caso === 'balanza') {
      const a = rad(d.angulo), L = 1.75, Y = 4.2, colg = 2.5;
      // Mostrador de mercado, columna y barra. Baja el platillo que pesa más.
      caja([0, -0.2, 0], [6.2, 0.4, 3], 'madera'); caja([0, -0.55, 1.3], [6.2, 0.3, 0.1], 'maderaOsc');
      cil([0, 0.1, 0], 0.7, 0.2, 'aceroOsc'); cil([0, 2.1, 0], 0.09, 4.2, 'acero');
      palo([L * Math.cos(a), Y + L * Math.sin(a), 0], [-L * Math.cos(a), Y - L * Math.sin(a), 0], 0.08, 'aceroOsc');
      o.push({ f: 'esfera', en: [0, Y, 0], tam: [0.36, 0.36, 0.36], c: 'acero' });
      const tam = Math.cbrt(x) * 0.36 + 0.12;           // el lado crece como la raíz cúbica de la masa
      const pesa = (en, kg, ver) => { const r = 0.13 * Math.cbrt(kg) + 0.06; cil([en[0], en[1] + r, en[2]], r, 2 * r, 'aceroOsc', { ver }); cil([en[0], en[1] + 2 * r + 0.06, en[2]], r * 0.45, 0.14, 'acero', { ver }); return en[1] + 2 * r; };
      const bolsa = (en, ver) => { o.push({ f: 'esfera', en: [en[0], en[1] + tam * 0.45, en[2]], tam: [tam, tam * 0.95, tam], c: 'c-f', ver }); o.push({ f: 'cono', en: [en[0], en[1] + tam * 1.0, en[2]], tam: [tam * 0.5, tam * 0.4, tam * 0.5], c: 'yute', ver }); };
      const sq = d.quitaBolsa, sp = d.quitaPesa;
      for (const s of [-1, 1]) {
        const px = s * L * Math.cos(a), gy = Y + s * L * Math.sin(a), y = gy - colg;
        cil([px, y - 0.05, 0], 1.12, 0.1, 'acero');
        for (const q of [0, 1, 2]) { const w = q * 2 * Math.PI / 3 + Math.PI / 6; palo([px, gy, 0], [px + 1.05 * Math.cos(w), y, 1.05 * Math.sin(w)], 0.02, 'aceroOsc'); }
        if (s < 0) {
          bolsa([px - 0.5, y, -0.35], true); bolsa([px + 0.42, y, -0.4], true); bolsa([px - 0.42, y + sq * 1.6, 0.5], sq < 0.98);
          pesa([px + 0.45, y + sp * 1.6, 0.5], 2, sp < 0.98); rotulo([px, y - 0.6, 0.9], sq < 0.98 ? '3x + 2' : sp < 0.98 ? '2x + 2' : '2x', 'c-f');
        } else {
          bolsa([px - 0.45, y + sq * 1.6, 0.4], sq < 0.98); pesa([px + 0.5, y + sp * 1.6, 0.5], 2, sp < 0.98);
          pesa([px + 0.1, y, -0.4], d.N - 2, true); rotulo([px, y - 0.6, 0.9], sq < 0.98 ? `x + ${f(N)}` : sp < 0.98 ? f(N) : `${f(N)} − 2`, 'c-o');
        }
      }
      rotulo([0, 4.85, 0], `x = ${f(x)} kg`, 'c-f');
    } else {
      const h = 0.16, m = Math.max(x + 2.6, d.ladoPedido + 1.4), j = 0.03;
      caja([m / 2 - 0.6, -0.12, m / 2 - 0.6], [m + 0.9, 0.2, m + 0.9], 'tierra');
      // El cuadrado de x por x, con sus juntas, y dos tiras de 1 m. La segunda gira y baja al borde de adelante.
      caja([x / 2, h / 2, x / 2], [x - j, h, x - j], 'c-f', { alfa: 0.62 });
      caja([x + 0.5, h / 2, x / 2], [1 - j, h, x - j], 'loseta');
      const g = d.gira, w = g * Math.PI / 2, cx = (x + 1.5) * (1 - g) + (x / 2) * g, cz = (x / 2) * (1 - g) + (x + 0.5) * g;
      caja([cx, h / 2 + Math.sin(g * Math.PI) * 0.9, cz], [1 - j, h, x - j], 'loseta2', { rot: [0, w, 0] });
      caja([x + 0.5, h / 2 + (1 - d.baja) * 2.2, x + 0.5], [1 - j, h, 1 - j], 'c-i', { ver: d.gira > 0.99 });
      // El marco naranja es el cuadrado que hace falta: N m² más la esquina de 1 m².
      const q = d.ladoPedido, y = h + 0.06, P = [[0, y, 0], [q, y, 0], [q, y, q], [0, y, q]];
      P.forEach((p, i) => palo(p, P[(i + 1) % 4], 0.05, 'c-o'));
      // Macetas de barro y una banca al fondo.
      for (const px of [0, m - 1.2]) { cil([px, 0.35, -0.7], 0.32, 0.7, 'barro'); cil([px, 0.72, -0.7], 0.38, 0.1, 'loseta2'); cil([px, 0.78, -0.7], 0.3, 0.04, 'maderaOsc'); }
      caja([(m - 1.2) / 2, 0.45, -0.7], [1.7, 0.1, 0.5], 'madera'); for (const s of [-1, 1]) caja([(m - 1.2) / 2 + s * 0.65, 0.2, -0.7], [0.12, 0.42, 0.42], 'maderaOsc');
      rotulo([-0.75, 0.2, x * 0.4], `x = ${f(x)} m`, 'c-f'); rotulo([q + 0.3, 0.25, Math.max(q, x + 1) + 0.9], `${f(N)} + 1 m²`, 'c-o');
    }
    return { cuerpos: o, rotulos: rot };
  }

  function alt(d) {
    const { x, N } = d, fin = d.cumple ? 'Se cumple la ecuación.' : 'Todavía no se cumple la ecuación.';
    if (d.caso === 'bandeja') return d.sirve ? `Un cartón de ${f(x)} dm de lado se dobla en una bandeja donde caben ${f((d.base) * (d.base), 2)} litros, y se le echan ${f(N)} litros. ${fin}` : `Un cartón de ${f(x)} dm de lado: al cortar las esquinas de 1 dm no queda base para la bandeja.`;
    if (d.caso === 'chorro') return `El chorro de una pileta pasa a ${f(d.alto, 2)} dm de altura a ${f(x)} dm de la boquilla; la cinta está a ${f(N)} dm. ${fin}`;
    if (d.caso === 'balanza') return `Una balanza con 3 bolsas de ${f(x)} kg y 2 kg a la izquierda, y 1 bolsa y ${f(N)} kg a la derecha. ${fin}`;
    return `Un patio cuadrado de ${f(x)} m de lado con dos tiras de 1 m: ${f(x * x + 2 * x, 2)} m², y se piden ${f(N)} m². ${fin}`;
  }

  // ---------- Respaldo plano ----------
  const n = v => Math.round(v * 10) / 10;
  const col = c => (VAR[c] ? `var(--${c}, ${VAR[c]})` : OBJ[c]);
  const giraP = (p, r) => {
    if (!r) return p; let [x, y, z] = p, t;
    t = y * Math.cos(r[0]) - z * Math.sin(r[0]); z = y * Math.sin(r[0]) + z * Math.cos(r[0]); y = t;
    t = x * Math.cos(r[1]) + z * Math.sin(r[1]); z = -x * Math.sin(r[1]) + z * Math.cos(r[1]); x = t;
    return [x * Math.cos(r[2]) - y * Math.sin(r[2]), x * Math.sin(r[2]) + y * Math.cos(r[2]), z];
  };
  function envolvente(P) {
    P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const mitad = L => { const s = []; for (const p of L) { while (s.length > 1 && cr(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
    return mitad(P).concat(mitad(P.reverse()));
  }
  function plano(d) {
    const W = 320, H = 300, E = 58, v = VISTA[d.caso], { k } = marco(d), { cuerpos, rotulos } = objetos(d);
    const p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    return { W, H, k: k * E, rotulos: rotulos.map(r => Object.assign({}, r, { p: p2(r.en) })), cuerpos: cuerpos.filter(o => o.ver !== false).map(o => {
      if (o.f === 'palo') return { linea: [p2(o.a), p2(o.b)], g: Math.max(1, 2 * o.r * k * E), o };
      if (o.f === 'tubo') return { linea: o.pts.map(p2), g: 2 * o.r * k * E, o };
      const S = o.f === 'caja' || o.f === 'cono' ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => q.map(e => e / 2)) : Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8) / 2, Math.sin(i * Math.PI / 8) / 2]);
      if (o.f === 'aro') return { linea: S.concat([S[0]]).map(([a, b]) => p2(o.en.map((e, i) => e + giraP([a * o.tam[0], b * o.tam[1], 0], o.rot)[i]))), g: 2, o };
      if (o.f === 'esfera') { const c = p2(o.en); return { poli: S.map(([a, b]) => [c[0] + a * o.tam[0] * k * E, c[1] + b * o.tam[1] * k * E]), o }; }
      return { poli: envolvente([-0.5, 0.5].flatMap(y => S.map(([a, b]) => p2(o.en.map((e, i) => e + giraP([a * o.tam[0], y * o.tam[1], b * o.tam[2]], o.rot)[i]))))), o };
    }) };
  }
  function dibujar(d) {
    const pl = plano(d), pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    const s = pl.cuerpos.map(c => (c.linea ? `<polyline points="${pts(c.linea)}" fill="none" stroke="${col(c.o.c)}" stroke-width="${n(c.g)}" stroke-linecap="round"/>`
      : `<polygon data-prueba="1" points="${pts(c.poli)}" fill="${col(c.o.c)}" fill-opacity="${c.o.alfa || 1}" stroke="currentColor" stroke-opacity="0.35" stroke-width="0.8"/>`));
    const r = pl.rotulos.map(q => `<text x="${n(Math.max(45, Math.min(pl.W - 45, q.p[0])))}" y="${n(Math.max(14, Math.min(pl.H - 6, q.p[1])))}" text-anchor="middle" font-size="14" font-weight="700" fill="${col(q.color)}" stroke="var(--papel, #fff)" stroke-width="3" paint-order="stroke">${q.texto}</text>`);
    return `<svg viewBox="0 0 ${pl.W} ${pl.H}" role="img" aria-label="${alt(d)}">${s.join('')}${r.join('')}</svg>`;
  }

  // ---------- 3D ----------
  const forma = d => [d.caso, d.x, d.N].join('|');
  const mallas = d => objetos(d).cuerpos.length;
  const SPEC = {
    ambiente: { suelo: false }, plano: dibujar, vista: d => VISTA[d.caso], clave: d => d.caso, distancia: d => ({ bandeja: 8.2, chorro: 8, balanza: 7.6, patio: 7.4 })[d.caso], forma,
    construir(T, grupo, d, e, h) {
      const { k } = marco(d), { cuerpos, rotulos } = objetos(d), seg = h.SEG;
      const color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : OBJ[c]);
      const geo = {
        caja: () => new T.BoxGeometry(1, 1, 1), cil: () => new T.CylinderGeometry(0.5, 0.5, 1, seg), esfera: () => new T.SphereGeometry(0.5, Math.min(seg, 16), 12),
        cono: () => new T.ConeGeometry(0.5, 1, 14), aro: () => new T.TorusGeometry(0.5, 0.07, 8, 28), palo: o => new T.CylinderGeometry(o.r * k, o.r * k, 1, 8),
        tubo: o => new T.TubeGeometry(new T.CatmullRomCurve3(o.pts.map(p => new T.Vector3(...aEsc(d, p)))), 48, o.r * k, 8, false),
      };
      const ms = cuerpos.map(o => {
        const m = new T.Mesh(geo[o.f](o), h.material(color(o.c), o.alfa ? { transparent: true, opacity: o.alfa, depthWrite: o.alfa > 0.5 } : {}));
        // Cantos de las cajas: despegan cada cara de la de al lado (losetas, pliegues del cartón).
        if (o.f === 'caja' && !['agua', 'madera', 'tierra'].includes(o.c)) m.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: new T.Color(o.c === 'vidrio' ? OBJ.acero : OBJ.maderaOsc), transparent: true, opacity: 0.7 })));
        m.userData.dice = true; m.userData.texto = alt(d); grupo.add(m); return m;
      });
      const es = rotulos.map(r => h.etiqueta(new T.Vector3(...aEsc(d, r.en)), r.texto, { color: r.color }));
      grupo.userData.vivos = { ms, es, cumple: false };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: ms, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const { k } = marco(d), { cuerpos, rotulos } = objetos(d);
      if (cuerpos.length !== q.ms.length) return false;
      cuerpos.forEach((o, i) => {
        const m = q.ms[i]; m.visible = o.ver !== false;
        if (o.f === 'tubo' || !m.visible) return;
        if (o.f === 'palo') {
          const a = new T.Vector3(...aEsc(d, o.a)), v = new T.Vector3(...aEsc(d, o.b)).sub(a), L = v.length(); if (L < 1e-6) { m.visible = false; return; }
          m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); m.scale.set(1, L, 1); return;
        }
        m.position.set(...aEsc(d, o.en)); if (o.rot) m.rotation.set(o.rot[0], o.rot[1], o.rot[2]); m.scale.set(o.tam[0] * k, o.tam[1] * k, o.tam[2] * k);
      });
      rotulos.forEach((r, i) => h.moverEtiqueta(q.es[i], new T.Vector3(...aEsc(d, r.en)), r.texto));
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'alg-ecuacion-3d', dibujar, alt, montar, plano, girar, objetos, forma, mallas, OBJ, VAR };
});
