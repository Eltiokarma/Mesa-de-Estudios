/*
 * Polígonos regulares en 3D (Mesa 7, 22 dic 2026): el motor de la mesa «Cuatro objetos y su centro». Sin DOM.
 * De n lados y lado ℓ salen el radio R = ℓ ÷ (2 sen(180°/n)) y la apotema a = ℓ ÷ (2 tan(180°/n)), y con ellos cada caso:
 *   lapiz     un lápiz de n caras rueda sobre un cuaderno: su centro sube y baja entre a (sobre una cara) y R (sobre una arista)
 *   tuerca    una llave de boca: con n par, dos caras paralelas a 2a; con n impar no hay caras paralelas y la llave se sale
 *   glorieta  una persona camina por el borde: su distancia al centro va de R (columna) a a (medio del lado)
 *   losetas   k losetas alrededor de un punto: encajan, dejan hueco (y al doblarlas nace un poliedro) o no caben
 * escena({ caso, n, l, k, t }) → medidas y `datos` para la pieza geo-poligonos-3d: sólidos (anillos de puntos) y líneas,
 * en las unidades del objeto (cm; la glorieta, en m; las losetas, en dm), y ahí mismo la escala con que se dibujan.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Poligonos3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, EPS = 1e-9;
  const CASOS = ['lapiz', 'tuerca', 'glorieta', 'losetas'];
  const UNIDAD = { lapiz: 'cm', tuerca: 'cm', glorieta: 'm', losetas: 'dm' };
  const f = (x, d = 2) => { const r = Math.round(x * 10 ** d) / 10 ** d; return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ','); };
  const ig = x => (Math.abs(Math.round(x * 100) / 100 - x) < EPS ? '=' : '≈');
  const radio = (n, l) => l / (2 * Math.sin(PI / n)), apotema = (n, l) => l / (2 * Math.tan(PI / n));
  const interior = n => 180 - 360 / n;
  const mas = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
  const punto = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const unit = p => { const L = Math.sqrt(punto(p, p)); return [p[0] / L, p[1] / L, p[2] / L]; };
  const medio = (p, q) => mas([p[0] / 2, p[1] / 2, p[2] / 2], q, 0.5);

  // ---------- Sólidos: una lista de anillos con la misma cantidad de puntos ----------
  const solido = (id, mat, anillos, o) => Object.assign({ id, mat, anillos }, o || {});
  const caja = (id, mat, c, s, o) => solido(id, mat, [-1, 1].map(y => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [c[0] + x * s[0] / 2, c[1] + y * s[1] / 2, c[2] + z * s[2] / 2])), o);
  // Anillo horizontal de m puntos; giro en radianes.
  const anillo = (c, r, y, m, giro = 0) => Array.from({ length: m }, (_, i) => [c[0] + r * Math.cos(giro + i * 2 * PI / m), y, c[1] + r * Math.sin(giro + i * 2 * PI / m)]);
  const torno = (id, mat, c, perfil, m = 14, o) => solido(id, mat, perfil.map(([r, y]) => anillo(c, r, y, m)), o);
  const bola = (id, mat, c, r, m = 12) => torno(id, mat, [c[0], c[2]], [-0.98, -0.8, -0.4, 0, 0.4, 0.8, 0.98].map(s => [r * Math.sqrt(1 - s * s), c[1] + r * s]), m);
  // Viga de sección cuadrada entre dos puntos.
  function viga(id, mat, p, q, w) {
    const u = unit(mas(q, p, -1)), ref = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const v = unit([u[1] * ref[2] - u[2] * ref[1], u[2] * ref[0] - u[0] * ref[2], u[0] * ref[1] - u[1] * ref[0]]);
    const s = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const esq = c => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => mas(mas(c, v, a * w / 2), s, b * w / 2));
    return solido(id, mat, [esq(p), esq(q)]);
  }
  const VAR = (id, color, rotulo, de, a, etq) => ({ id, color, rotulo, de, a, etq: etq || medio(de, a) });
  // Rótulos fuera de las líneas: R pasa su vértice, ℓ pasa su lado y a queda al otro lado del centro.
  const lejos = (c, p, k) => mas(c, mas(p, c, -1), k);
  // Cada rótulo lleva la unidad de su objeto (cm, m o dm), igual que la lectura.
  const rot = (s, x, u) => `${s} ${ig(x)} ${f(x)} ${u}`;

  // ---------- Lápiz que rueda ----------
  const CARAS = 3;                                   // caras que avanza de t = 0 a t = 1
  function rueda(n, l, t) {
    const R = radio(n, l), s = Math.min(1, Math.max(0, t)) * CARAS, j = Math.min(CARAS - 1, Math.floor(s + EPS)), u = s - j;
    const psi = (2 * u - 1) * PI / n, px = (j + 0.5) * l;
    return { x: px + R * Math.sin(psi), y: R * Math.cos(psi), giro: j * 2 * PI / n + psi + PI / n, pivote: px };
  }
  function lapiz({ n, l, t }) {
    const R = radio(n, l), a = apotema(n, l), q = rueda(n, l, t), x0 = -CARAS * l / 2, z1 = 1.4 * R, z0 = -2.4 * R;
    // Vértice i del polígono: con giro 0 descansa sobre una cara; al rodar gira en el sentido del reloj (avanza hacia +x).
    const vert = (i, z, r = R) => { const w = -PI / 2 + PI / n + i * 2 * PI / n - q.giro; return [x0 + q.x + r * Math.cos(w), q.y + r * Math.sin(w), z]; };
    const an = (z, r) => Array.from({ length: n }, (_, i) => vert(i, z, r));
    const c = [x0 + q.x, q.y, z1 + 0.02 * R];
    const w = (n * 4 - Math.round(q.giro / (2 * PI / n) - 0.5 + EPS) - 1) % n, camino = [];
    for (let i = 0; i <= 48; i++) { const p = rueda(n, l, i / 48); camino.push([x0 + p.x, p.y, c[2]]); }
    // La cara que se acaba de dejar (o en la que descansa) lleva ℓ; la arista de apoyo recibe el radio.
    let ap = 0; for (let i = 1; i < n; i++) if (Math.abs(vert(i, 0)[0] - x0 - q.pivote) + vert(i, 0)[1] < Math.abs(vert(ap, 0)[0] - x0 - q.pivote) + vert(ap, 0)[1] - EPS) ap = i;
    const P = vert(ap, c[2]), Q = vert((ap + 1) % n, c[2]), M = medio(P, Q), S = (ap + 1) % n, Q2 = vert((S + 1) % n, c[2]);
    const an2 = Math.max(CARAS * l + 2.6 * R, 5 * R), ho = an2 / 2;
    return { R, a, l, altura: q.y, solidos: [
      caja('mesa', 'mesa', [0, -0.2 * R, -R * 0.6], [an2 * 1.35, 0.3 * R, 7.4 * R]), caja('hoja', 'papel', [0, -0.025 * R, -R * 0.4], [an2, 0.05 * R, 5.8 * R]),
      caja('borrador', 'goma', [ho * 0.86, 0.3 * R, -2.6 * R], [1.3 * R, 0.6 * R, 0.8 * R]), caja('funda', 'funda', [ho * 0.86 + 0.25 * R, 0.31 * R, -2.6 * R], [0.8 * R, 0.66 * R, 0.86 * R]),
      torno('vaso', 'vaso', [-ho * 0.95, -3.1 * R], [[0.75 * R, 0], [0.9 * R, 2 * R]], 16),
      viga('regla', 'regla', [-ho * 0.95, 0.4 * R, -3.1 * R], [-ho * 0.95 - 0.5 * R, 3.6 * R, -3.3 * R], 0.3 * R), viga('pincel', 'funda', [-ho * 0.95 + 0.2 * R, 0.4 * R, -3 * R], [-ho * 0.95 + 0.7 * R, 3.2 * R, -3.2 * R], 0.18 * R),
      solido('cuerpo', 'pintura', [an(z0, R), an(z1, R)], { arista: true }), solido('madera', 'madera', [an(z0, R * 0.98), an(z0 - 1.5 * R, R * 0.3)]),
      solido('punta', 'mina', [an(z0 - 1.5 * R, R * 0.3), an(z0 - 1.95 * R, R * 0.02)]), solido('tapa', 'madera', [an(z1, R * 0.9), an(z1 + 0.01 * R, R * 0.9)]),
    ], rejilla: { y: 0.002, x: [-ho, ho], z: [-3.3 * R, 2.5 * R] }, camino,
    vars: [VAR('R', 'c-o', rot('R', R, 'cm'), c, P, mas(P, [-0.95 * R, 0.35 * R, 0.3 * R])), VAR('a', 'c-i', rot('a', a, 'cm'), c, M, mas(lejos(c, M, -0.5), [0, 0, 0.3 * R])), VAR('l', '', rot('ℓ', l, 'cm'), Q, Q2, mas(lejos(c, medio(Q, Q2), 1.5), [0, 0, 0.3 * R]))], orden: w,
    alt: `Un lápiz de ${n} caras rueda sobre un cuaderno. Su centro está a ${f(q.y)} cm del papel: baja hasta ${f(a)} cm, la apotema, y sube hasta ${f(R)} cm, el radio.` };
  }

  // ---------- Tuerca y llave ----------
  function tuerca({ n, l, t }) {
    const R = radio(n, l), a = apotema(n, l), par = n % 2 === 0, alto = 0.75 * R, gira = par ? t * 2 * PI / 3 : 0, sale = par ? 0 : t * 2.2 * R;
    const PASO = 0.17 * l, base = 0.5 * R - gira / (2 * PI) * PASO, ar = 0.98 * a + 0.02 * R, w = 0.42 * R, b = par ? -a : -R;
    // Marco que gira: x hacia el mango, y vertical, z hacia la cara plana (normal +z).
    const g = (x, y, z) => [x * Math.cos(gira) + z * Math.sin(gira), y, -x * Math.sin(gira) + z * Math.cos(gira)];
    const v = (i, r, y) => { const h = PI / 2 - PI / n + i * 2 * PI / n; return g(r * Math.cos(h), y, r * Math.sin(h)); };
    const an = (r, y) => Array.from({ length: n }, (_, i) => v(i, r, y));
    const bl = (id, x0, x1, z0, z1, y0, y1) => solido(id, 'llave', [y0, y1].map(y => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => g(x + sale, y, z))));
    const y0 = base + 0.14 * R, y1 = base + 0.52 * R, tope = base + alto + 0.015 * R, c = [0, tope, 0], P = v(0, R, tope), Q = v(1, R, tope), M = medio(P, Q);
    const rosca = []; for (let i = 0; i <= 14; i++) rosca.push([(i % 2 ? 0.5 : 0.44) * a, 0.05 * R + i * 0.13 * R]);
    return { R, a, l, par, abertura: a - b, gira, solidos: [
      caja('banco', 'mesa', [0.8 * R, -0.35 * R, 0], [8.6 * R, 0.3 * R, 6.6 * R]), caja('placa', 'acero', [0, -0.05 * R, 0], [3.6 * R, 0.3 * R, 3.6 * R]),
      caja('caja', 'caja', [0.6 * R, 0.55 * R, -2.6 * R], [3 * R, 1.5 * R, 1 * R]), caja('tapa', 'cajaOsc', [0.6 * R, 1.38 * R, -2.6 * R], [3.1 * R, 0.18 * R, 1.1 * R]),
      viga('asa', 'cajaOsc', [-0.1 * R, 1.75 * R, -2.6 * R], [1.3 * R, 1.75 * R, -2.6 * R], 0.16 * R), viga('asa1', 'cajaOsc', [0, 1.4 * R, -2.6 * R], [0, 1.75 * R, -2.6 * R], 0.12 * R), viga('asa2', 'cajaOsc', [1.2 * R, 1.4 * R, -2.6 * R], [1.2 * R, 1.75 * R, -2.6 * R], 0.12 * R),
      torno('perno', 'perno', [0, 0], rosca, 18), solido('tuerca', 'tuerca', [an(ar, base), an(R, base + 0.1 * R), an(R, base + alto - 0.1 * R), an(R * 0.97, base + alto)], { arista: true }),
      bl('boca1', -0.55 * R, R + 0.1 * R, a, a + w, y0, y1), bl('boca2', -0.55 * R, R + 0.1 * R, b - w, b, y0, y1), bl('puente', 1.08 * R, 1.6 * R, b - w, a + w, y0, y1),
      bl('mango', 1.6 * R, 4.6 * R, (a + b) / 2 - 0.36 * R, (a + b) / 2 + 0.36 * R, y0 + 0.06 * R, y1 - 0.06 * R), bl('agarre', 2.7 * R, 4.75 * R, (a + b) / 2 - 0.42 * R, (a + b) / 2 + 0.42 * R, y0 + 0.02 * R, y1 - 0.02 * R),
    ].map(s => (s.id === 'agarre' ? Object.assign(s, { mat: 'agarre' }) : s)),
    vars: [VAR('R', 'c-o', rot('R', R, 'cm'), c, v(2, R, tope), v(2, R * 1.45, tope + 0.1 * R)), VAR('a', 'c-i', rot('a', a, 'cm'), c, M, g(0.8 * R, tope + 0.1 * R, a * 0.55)), VAR('l', '', rot('ℓ', l, 'cm'), P, Q, g(0, tope, a + 0.7 * R))],
    alt: par ? `Una tuerca de ${n} lados en una llave. Las dos bocas aprietan caras paralelas, separadas ${f(2 * a)} cm: dos apotemas.`
      : `Una tuerca de ${n} lados y una llave que se sale: con ${n} lados no hay dos caras paralelas que apretar.` };
  }

  // ---------- Glorieta ----------
  function borde(n, l, t) {                          // el paseo: de una esquina al borde completo, a paso parejo
    const R = radio(n, l), s = (Math.min(1, Math.max(0, t)) * n) % n, i = Math.floor(s + EPS) % n, u = Math.max(0, s - Math.floor(s + EPS));
    const v = j => [R * Math.cos(j * 2 * PI / n), R * Math.sin(j * 2 * PI / n)], p = v(i), q = v(i + 1);
    const x = p[0] + (q[0] - p[0]) * u, z = p[1] + (q[1] - p[1]) * u;
    return { x, z, d: Math.hypot(x, z), u };
  }
  function glorieta({ n, l, t }) {
    const R = radio(n, l), a = apotema(n, l), q = borde(n, l, t), H = 2.3, piso = 0.4, tec = piso + H;
    const v = (j, y, r = R) => [r * Math.cos(j * 2 * PI / n), y, r * Math.sin(j * 2 * PI / n)], an = (r, y) => Array.from({ length: n }, (_, j) => v(j, y, r));
    const lej = R + 2.2, s = [torno('pasto', 'pasto', [0, 0], [[lej + 1.4, -0.12], [lej + 1.4, 0]], 28),
      solido('grada', 'piedra', [an(R + 0.55, 0), an(R + 0.55, 0.2)]), solido('piso', 'losa', [an(R + 0.12, 0.2), an(R + 0.12, piso)], { arista: true })];
    for (let j = 0; j < n; j++) {
      s.push(viga(`col${j}`, 'columna', v(j, piso), v(j, tec), 0.13), viga(`viga${j}`, 'columna', v(j, tec), v(j + 1, tec), 0.12), viga(`techo${j}`, 'teja', v(j, tec + 0.05), [0, tec + 0.45 * R, 0], 0.1));
    }
    s.push(bola('remate', 'teja', [0, tec + 0.45 * R + 0.1, 0], 0.16));
    for (const [i, g] of [[0, 3.6], [1, 4.4], [2, 5.3]]) {
      const c = [(lej + 0.4) * Math.cos(g), (lej + 0.4) * Math.sin(g)];
      s.push(torno(`tronco${i}`, 'tronco', c, [[0.14, 0], [0.1, 1.2]], 8), bola(`copa${i}`, 'copa', [c[0], 1.9, c[1]], 0.85, 12));
    }
    s.push(torno('ropa', 'ropa', [q.x, q.z], [[0.2, piso], [0.24, piso + 0.7], [0.2, piso + 1.2], [0.08, piso + 1.28]], 12), bola('cabeza', 'piel', [q.x, piso + 1.45, q.z], 0.17));
    const y = piso + 0.03, c = [0, y, 0], M = medio(v(1, y), v(2, y));
    return { R, a, l, distancia: q.d, u: q.u, area: n * l * a / 2, solidos: s, rayos: an(R, y - 0.01).map(p => [[0, y - 0.01, 0], p]),
      vars: [VAR('R', 'c-o', rot('R', R, 'm'), c, v(1, y), v(1, y, R * 1.35)), VAR('a', 'c-i', rot('a', a, 'm'), c, M, [-0.5 * M[0], y + 0.1, -0.5 * M[2]]), VAR('l', '', rot('ℓ', l, 'm'), v(1, y), v(2, y), mas([0, 0, 0], M, 1 + 0.75 / a)), VAR('d', '', '', c, [q.x, y, q.z])],
      alt: `Una glorieta de ${n} lados de ${f(l)} m. Una persona camina por el borde, a ${f(q.d)} m del centro: en las columnas la distancia es el radio, ${f(R)} m, y en el medio de cada lado, la apotema, ${f(a)} m.` };
  }

  // ---------- Losetas alrededor de un punto ----------
  const POLIEDRO = { '3-3': 'tetraedro', '3-4': 'octaedro', '3-5': 'icosaedro', '4-3': 'cubo', '5-3': 'dodecaedro' };
  // Aristas del poliedro completo: se refleja en los planos que pasan por su centro y una arista hasta que no sale nada nuevo.
  function aristas(e0, c) {
    const cl = p => p.map(x => Math.round(x * 1e4) / 1e4 + 0).join(), k = ([p, q]) => [cl(p), cl(q)].sort().join('|'), hay = new Map(e0.map(e => [k(e), e]));
    for (let vuelta = 0, antes = 0; vuelta < 8 && hay.size !== antes && hay.size < 40; vuelta++) {
      antes = hay.size;
      for (const [p, q] of e0) {
        const u = mas(p, c, -1), w = mas(q, c, -1), m = unit([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
        const r = z => mas(z, m, -2 * punto(mas(z, c, -1), m));
        for (const e of [...hay.values()]) { const x = e.map(r); hay.set(k(x), x); }
      }
    }
    return [...hay.values()];
  }
  function losetas({ n, l, k, t }) {
    const R = radio(n, l), a = apotema(n, l), al = interior(n), suma = k * al, hueco = 360 - suma, cabe = hueco > -1e-6, puestas = cabe ? k : Math.floor(360 / al + 1e-9);
    const cierra = hueco > 1e-6, A = al * PI / 180, u = cierra ? Math.min(1, Math.max(0, t)) : 0, phi = A + (2 * PI / k - A) * u;
    const sb = Math.min(1, Math.sin(A / 2) / Math.sin(phi / 2)), cb = Math.sqrt(1 - sb * sb), g = 0.05 * l, y0 = 0.02 * l;
    const e = i => { const z = -PI / 2 - phi * k / 2 + i * phi; return [sb * Math.cos(z), cb, sb * Math.sin(z)]; };
    const cara = i => {
      const x = e(i), y = e(i + 1), w = unit(mas(y, x, -punto(x, y))), O = [0, y0, 0], ps = [];
      let p = O, h = 0;
      for (let j = 0; j < n; j++) { ps.push(p); p = mas(mas(p, x, l * Math.cos(h)), w, l * Math.sin(h)); h += 2 * PI / n; }
      const nor = unit([w[1] * x[2] - w[2] * x[1], w[2] * x[0] - w[0] * x[2], w[0] * x[1] - w[1] * x[0]]);
      return { ps, nor };
    };
    const caras = Array.from({ length: puestas }, (_, i) => cara(i)), s = [caja('suelo', 'cemento', [0, -0.12 * R, 0], [9.6 * R, 0.2 * R, 8.4 * R])];
    caras.forEach((q, i) => {
      // Cada loseta se encoge un pelo hacia su centro: la junta. El grosor va hacia adentro del pliegue.
      const c = q.ps.reduce((z, p) => mas(z, p, 1 / n), [0, 0, 0]), j = q.ps.map(p => mas(c, mas(p, c, -1), 0.975));
      s.push(solido(`loseta${i}`, i % 2 ? 'losetaB' : 'losetaA', [j, j.map(p => mas(p, q.nor, g))], { arista: true }));
    });
    // Al fondo: una pila de losetas iguales y el balde de la mezcla.
    const pila = [-3.5 * R, -2.6 * R];
    for (let i = 0; i < 4; i++) s.push(solido(`pila${i}`, i % 2 ? 'losetaB' : 'losetaA', [anillo(pila, R * 0.9, (i * 0.16) * R, n, i * 0.15), anillo(pila, R * 0.9, (i * 0.16 + 0.13) * R, n, i * 0.15)]));
    s.push(torno('balde', 'balde', [3.6 * R, -2.6 * R], [[0.55 * R, 0], [0.75 * R, 1.2 * R]], 16), torno('mezcla', 'cemento', [3.6 * R, -2.6 * R], [[0.7 * R, 1.2 * R], [0.7 * R, 1.22 * R]], 16));
    const q = caras[0], m = mas([0, 0, 0], q.nor, g * 1.2), C = mas(q.ps.reduce((z, p) => mas(z, p, 1 / n), [0, 0, 0]), m), b = Math.floor(n / 2), P = mas(q.ps[b], m), Q = mas(q.ps[(b + 1) % n], m), Z = mas(q.ps[(b + n - 1) % n], m);
    const nombre = cierra ? POLIEDRO[`${n}-${k}`] : null, listo = !!nombre && u > 1 - 1e-6;
    const lados = []; caras.forEach(z => z.ps.forEach((p, i) => lados.push([p, z.ps[(i + 1) % n]])));
    return { R, a, l, interior: al, suma, hueco, cabe, cierra, puestas, poliedro: nombre, cerrado: listo, solidos: s,
      fantasma: nombre ? (listo ? aristas(lados, [0, y0 + l / (2 * cb), 0]) : []) : null,
      vars: [VAR('R', 'c-o', rot('R', R, 'dm'), C, Z, lejos(C, Z, 1.35)), VAR('a', 'c-i', rot('a', a, 'dm'), C, medio(P, Q), lejos(C, medio(P, Q), -0.5)), VAR('l', '', rot('ℓ', l, 'dm'), P, Q, lejos(C, medio(P, Q), 1.4))],
      alt: !cabe ? `Losetas de ${n} lados alrededor de un punto: entran ${puestas}, y la siguiente ya no cabe.`
        : !cierra ? `${k} losetas de ${n} lados alrededor de un punto: sus ángulos suman 360° y cubren el piso sin hueco.`
          : `${k} losetas de ${n} lados alrededor de un punto dejan un hueco de ${f(hueco)}°. ${listo ? `Dobladas hacia arriba cierran la esquina de un ${nombre}.` : 'Al doblarlas hacia arriba, el hueco se cierra.'}` };
  }

  // Encuadre: la figura se acerca sola para caber (más grande de verdad, algo más grande en pantalla).
  // Radio de la esfera que envuelve al poliedro, en lados: deja sitio para verlo entero cuando se cierra.
  const RHO = { tetraedro: 0.612, octaedro: 0.707, icosaedro: 0.951, cubo: 0.866, dodecaedro: 1.401 };
  const alto = r => (RHO[r.poliedro] || 0) * r.l;
  const VISTA = { lapiz: { giro: -28, inclinacion: 20 }, tuerca: { giro: -22, inclinacion: 42 }, glorieta: { giro: 24, inclinacion: 32 }, losetas: { giro: -18, inclinacion: 42 } };
  const TAM = { lapiz: r => 0.78 / Math.pow(r.R, 0.8), tuerca: r => 1.05 / Math.pow(r.R, 0.85), glorieta: r => 1.9 / Math.pow(r.R + 1, 0.9), losetas: r => 1.05 / Math.pow(r.R, 0.8) * Math.min(1, 1.15 * r.R / Math.max(alto(r), 1e-6)) };
  const CENTRO = { lapiz: r => [0, 0.7 * r.R, 0], tuerca: r => [0.9 * r.R, 0.5 * r.R, 0], glorieta: r => [0, 1.6, 0], losetas: r => [0, Math.max(0.3 * r.R, 0.75 * alto(r)), 0] };
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'lapiz', t = Math.max(0, Math.min(1, Number(val.t) || 0));
    const v = { n: Math.round(val.n), l: val.l, k: Math.round(val.k || 3), t }, r = { lapiz, tuerca, glorieta, losetas }[caso](v);
    r.datos = { caso, escena: `${caso}-${v.n}-${v.l}${caso === 'losetas' ? `-${v.k}` : ''}`, vista: VISTA[caso], distancia: 8.4, centro: CENTRO[caso](r), escala: TAM[caso](r),
      solidos: r.solidos, vars: r.vars, rejilla: r.rejilla || null, camino: r.camino || null, rayos: r.rayos || null, fantasma: r.fantasma || null, alt: r.alt };
    // Lo del fondo se esconde cuando la cámara pasa detrás, para que no tape la figura.
    for (const s of r.solidos) if (/^(vaso|regla|pincel|caja|tapa|asa|tronco|copa|pila|balde|mezcla)\d*$/.test(s.id) && !(caso === 'lapiz' && s.id === 'tapa')) s.fondo = true;
    return Object.assign(r, { caso, n: v.n, k: v.k, unidad: UNIDAD[caso] });
  }
  return { escena, CASOS, UNIDAD, POLIEDRO, radio, apotema, interior, rueda, borde, f, ig };
});
