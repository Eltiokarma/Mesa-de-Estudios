/*
 * Ruedas que se pasan el giro (Mesa 3.0, 17 dic 2026): el cálculo de la mesa «El taller de ruedas» de
 * razonamiento-matematico.ruedas-poleas-engranajes (pieza rm-engranajes-3d). Sin DOM ni three.js (regla 1): la pieza solo
 * dibuja lo que este módulo calcula. Funciona en el navegador (window.Engranajes3D) y en Node.
 *
 * Un mecanismo es una lista de ruedas y de uniones entre ellas. La rueda de entrada (A) da n vueltas en sentido horario;
 * cada unión pasa el giro a la rueda siguiente así (lo que dice la teoría de la unidad, ideas «engranajes», «faja» y
 * «mismo-eje»):
 *   contacto  dos engranajes que se tocan por fuera: pasan los mismos dientes (z · n se conserva); el sentido se invierte;
 *   cadena    dos ruedas dentadas con una cadena: pasan los mismos dientes; el sentido se conserva (una faja con dientes);
 *   faja      dos poleas con faja abierta: avanza el mismo largo de borde (r · n se conserva); el sentido se conserva;
 *   cruzada   dos poleas con faja cruzada: el mismo largo de borde; el sentido se invierte;
 *   eje       dos ruedas pegadas a la misma barra: dan las mismas vueltas, en el mismo sentido.
 *
 * Medidas en cm. Un engranaje trae sus dientes z y su módulo (cm de diámetro por diente): su radio es z · módulo / 2, así
 * que dos engranajes que se tocan llevan el mismo módulo y sus dientes encajan. Una polea o una rueda trae su radio r.
 * Ángulos en radianes, positivos en sentido antihorario visto de frente (x a la derecha, y arriba, z hacia quien mira);
 * «sentido» es +1 si la rueda gira en sentido horario y −1 si gira al revés.
 *
 * Funciones:
 *   CASOS, IDS                        los mecanismos de la mesa (tren, abierta, cruzada, eje, bici, mixto)
 *   caso(id) → mecanismo
 *   resolver(id, n) → { ruedas: { A: { vueltas, sentido } … }, entrada, salida, avanza }
 *                                     avanza: lo que avanza el borde de la salida (cm), 2π · r · vueltas
 *   montaje(id) → { ruedas: [{ id, nombre, tipo, z, modulo, r, centro, color, capa, rotulo }], fajas: [{ de, a, tipo,
 *                  puntos, acum, largo }], caja, grosor, sepCapa, ext }   dónde va cada rueda y por dónde pasa cada faja
 *   angulos(id, a) → { A: θ … }       el ángulo de cada rueda cuando A ya dio a vueltas (con la fase que hace encajar los
 *                                     dientes de dos engranajes en contacto)
 *   puntoFaja(faja, s) → [x, y, z]    el punto de la faja a s cm de su arranque, a lo largo de ella (s de cualquier signo)
 *   estado({ caso, n, t }) → lo que dibuja la pieza y lee la mesa, con t de 0 a 100 (% de las n vueltas de A ya dadas):
 *     { caso, titulo, vista, n, t, a, ruedas: [{ …montaje, angulo, vueltas, ahora, sentido }], fajas: [{ …, corrido,
 *       marcas }], uniones: [{ de, a, tipo, punto, pasa, unidad }], avanza, avanzaAhora, entrada, salida, fin }
 *     uniones[k].pasa: lo que ya pasó por esa unión (dientes o cm de faja; en un eje, las vueltas) — lo mismo de los dos lados.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica();
  if (nodo) module.exports = api;
  else root.Engranajes3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const TAU = 2 * Math.PI;
  const MARCAS = 10;   // marcas que viajan con cada faja: dejan ver que avanza el mismo largo en las dos ruedas

  // Los mecanismos. Colores (regla 4, los de la unidad): A naranja (c-o), B turquesa (c-i), C verde (c-d), D violeta
  // (c-f); la faja o la cadena, rojo (c-h). dir: hacia dónde queda la rueda siguiente (grados, antihorario desde la
  // derecha); dist: distancia entre ejes de una faja o una cadena (cm); capa: 0 adelante, 1 detrás (ruedas en un eje).
  // rotulo: de qué lado de la rueda va su rótulo (grados); rot de una unión: [grados, cm], cuánto se corre su rótulo.
  const CASOS = [
    // Colores (regla 4, los de la teoría de la unidad): A naranja (c-o), B turquesa (c-i); C, D y la rueda de la bicicleta,
    // sin color de variable (color: null: la pieza las pinta en un tono neutro y su rótulo va en tinta). Antes C iba en
    // verde y D en violeta, y en la teoría y en las mesas planas van en tinta (segunda auditoría de la etapa 20, 24 dic).
    { id: 'tren', titulo: 'Tren de tres engranajes', vista: { giro: 12, inclinacion: 12 },
      ruedas: [
        { id: 'A', tipo: 'engranaje', z: 24, modulo: 0.5, color: 'c-o', rotulo: 90 },
        { id: 'B', tipo: 'engranaje', z: 12, modulo: 0.5, color: 'c-i', rotulo: -90 },
        { id: 'C', tipo: 'engranaje', z: 36, modulo: 0.5, color: null, rotulo: 90 },
      ],
      uniones: [{ de: 'A', a: 'B', tipo: 'contacto', dir: -14, rot: [100, 4.2] }, { de: 'B', a: 'C', tipo: 'contacto', dir: 14, rot: [-25, 7] }],
      entrada: 'A', salida: 'C' },
    { id: 'abierta', titulo: 'Poleas con faja abierta', vista: { giro: 14, inclinacion: 14 },
      ruedas: [
        // 9 cm y 6 cm, no 10 cm y 4 cm: esos son los datos de la «Predice» de la idea «faja», y con 2 vueltas de A la
        // lectura daba su respuesta (regla 3).
        { id: 'A', tipo: 'polea', r: 9, color: 'c-o', rotulo: 90 },
        { id: 'B', tipo: 'polea', r: 6, color: 'c-i', rotulo: 90 },
      ],
      uniones: [{ de: 'A', a: 'B', tipo: 'faja', dir: 0, dist: 28, rot: [90, 3] }],
      entrada: 'A', salida: 'B' },
    { id: 'cruzada', titulo: 'Poleas con faja cruzada', vista: { giro: 22, inclinacion: 20 },
      ruedas: [
        { id: 'A', tipo: 'polea', r: 6, color: 'c-o', rotulo: 90 },
        { id: 'B', tipo: 'polea', r: 3, color: 'c-i', rotulo: 90 },
      ],
      uniones: [{ de: 'A', a: 'B', tipo: 'cruzada', dir: 0, dist: 22, rot: [90, 4.5] }],
      entrada: 'A', salida: 'B' },
    { id: 'eje', titulo: 'Engranajes en un mismo eje', vista: { giro: 24, inclinacion: 14 },
      ruedas: [
        { id: 'A', tipo: 'engranaje', z: 30, modulo: 0.5, color: 'c-o', rotulo: -90, capa: 0 },
        { id: 'B', tipo: 'engranaje', z: 10, modulo: 0.5, color: 'c-i', rotulo: -90, capa: 0 },
        { id: 'C', tipo: 'engranaje', z: 40, modulo: 0.5, color: null, rotulo: 90, capa: 1 },
        { id: 'D', tipo: 'engranaje', z: 20, modulo: 0.5, color: null, rotulo: 90, capa: 1 },
      ],
      uniones: [{ de: 'A', a: 'B', tipo: 'contacto', dir: 0, rot: [90, 3] }, { de: 'B', a: 'C', tipo: 'eje' }, { de: 'C', a: 'D', tipo: 'contacto', dir: 0, rot: [-30, 11] }],
      entrada: 'A', salida: 'D' },
    // La bicicleta: plato de 48 dientes, piñón de 16 y rueda de 35 cm de radio (aro 26 con su llanta). La cadena tiene
    // eslabones de 1,27 cm (media pulgada): el módulo de un piñón de cadena es 1,27 / π cm.
    { id: 'bici', titulo: 'Bicicleta', vista: { giro: 14, inclinacion: 10 },
      ruedas: [
        { id: 'A', nombre: 'Plato', tipo: 'engranaje', z: 48, modulo: 1.27 / Math.PI, color: 'c-o', rotulo: -90, pedal: true },
        { id: 'B', nombre: 'Piñón', tipo: 'engranaje', z: 16, modulo: 1.27 / Math.PI, color: 'c-i', rotulo: -90, capa: 0 },
        { id: 'C', nombre: 'Rueda', tipo: 'rueda', r: 35, color: null, rotulo: 90, capa: 1 },
      ],
      uniones: [{ de: 'A', a: 'B', tipo: 'cadena', dir: 180, dist: 42, rot: [90, 5] }, { de: 'B', a: 'C', tipo: 'eje' }],
      entrada: 'A', salida: 'C' },
    { id: 'mixto', titulo: 'Faja y engranajes', vista: { giro: 16, inclinacion: 12 },
      ruedas: [
        { id: 'A', tipo: 'polea', r: 12, color: 'c-o', rotulo: -90, capa: 1 },   // abajo: arriba lo pisaba el rótulo de la faja
        { id: 'B', tipo: 'polea', r: 4, color: 'c-i', rotulo: 90, capa: 1 },
        { id: 'C', tipo: 'engranaje', z: 15, modulo: 0.5, color: null, rotulo: -150, capa: 0 },
        { id: 'D', tipo: 'engranaje', z: 45, modulo: 0.5, color: null, rotulo: -90, capa: 0 },
      ],
      uniones: [{ de: 'A', a: 'B', tipo: 'faja', dir: 0, dist: 32, rot: [150, 7] }, { de: 'B', a: 'C', tipo: 'eje' }, { de: 'C', a: 'D', tipo: 'contacto', dir: -50, rot: [-5, 13.5] }],
      entrada: 'A', salida: 'D' },
  ];
  const IDS = CASOS.map(c => c.id);
  const DIENTES = new Set(['contacto', 'cadena']), INVIERTE = new Set(['contacto', 'cruzada']);

  function caso(id) {
    const c = CASOS.find(x => x.id === id);
    if (!c) throw new Error(`no hay un mecanismo «${id}»`);
    return c;
  }
  const rueda = (c, id) => c.ruedas.find(r => r.id === id);
  const radio = w => (w.tipo === 'engranaje' ? w.z * w.modulo / 2 : w.r);
  // Recorre las uniones desde la entrada (cada mecanismo es un árbol: cada rueda nueva cuelga de una que ya se conoce).
  function recorrer(c, conocida, paso) {
    let falta = c.uniones.slice(), vuelta = 0;
    while (falta.length && vuelta++ < 20) falta = falta.filter(u => { if (!conocida(u.de)) return true; paso(u); return false; });
    if (falta.length) throw new Error(`${c.id}: hay ruedas sueltas`);
  }

  // Vueltas y sentido de cada rueda. La regla de cada unión es la de la teoría: dientes · vueltas, radio · vueltas o
  // las mismas vueltas.
  function resolver(id, n) {
    const c = caso(id), out = { [c.entrada]: { vueltas: n, sentido: 1 } };
    recorrer(c, k => !!out[k], u => {
      const p = rueda(c, u.de), q = rueda(c, u.a), np = out[u.de].vueltas;
      if (DIENTES.has(u.tipo) && !(p.z && q.z)) throw new Error(`${id}: ${u.tipo} une ruedas sin dientes`);
      const vueltas = u.tipo === 'eje' ? np : DIENTES.has(u.tipo) ? p.z * np / q.z : radio(p) * np / radio(q);
      out[u.a] = { vueltas, sentido: INVIERTE.has(u.tipo) ? -out[u.de].sentido : out[u.de].sentido };
    });
    const s = rueda(c, c.salida);
    return { ruedas: out, entrada: c.entrada, salida: c.salida, avanza: TAU * radio(s) * out[c.salida].vueltas };
  }

  // ---------- Geometría ----------
  // Una faja (o cadena) entre dos poleas: dos tramos rectos tangentes y dos arcos, recorridos en el sentido en que se
  // mueve cuando la primera gira en sentido horario (sobre ella, la faja va en sentido horario). Abierta: tangentes
  // exteriores; cruzada: interiores, y cada tramo recto se separa un poco hacia adelante o hacia atrás, para que una pase
  // por delante de la otra donde se cruzan (en 3D se ve que no se cortan).
  function trazarFaja(c1, r1, c2, r2, cruzada, z0, sep) {
    const dx = c2[0] - c1[0], dy = c2[1] - c1[1], d = Math.hypot(dx, dy), phi = Math.atan2(dy, dx);
    const b = Math.acos((cruzada ? r1 + r2 : r1 - r2) / d);
    const P = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    const pts = [];
    const arco = (c, r, a0, a1) => {
      const k = Math.max(4, Math.ceil(Math.abs(a1 - a0) / (TAU / 72)));
      for (let i = 0; i < k; i++) { const p = P(c, r, a0 + (a1 - a0) * i / k); pts.push([p[0], p[1], z0]); }
    };
    const recta = (p, q, bulto) => {
      for (let i = 0; i < 16; i++) { const s = i / 16; pts.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s, z0 + bulto * Math.sin(Math.PI * s)]); }
    };
    if (!cruzada) {
      // Arriba de la primera → arriba de la segunda → por fuera de la segunda (horario) → abajo → por fuera de la primera.
      recta(P(c1, r1, phi + b), P(c2, r2, phi + b), 0);
      arco(c2, r2, phi + b, phi - b);
      recta(P(c2, r2, phi - b), P(c1, r1, phi - b), 0);
      arco(c1, r1, phi - b, phi + b - TAU);
    } else {
      // La segunda polea la abraza al revés (antihorario): por eso gira al revés.
      recta(P(c1, r1, phi + b), P(c2, r2, phi + b + Math.PI), sep);
      arco(c2, r2, phi + b + Math.PI, phi - b + 3 * Math.PI);
      recta(P(c2, r2, phi - b + Math.PI), P(c1, r1, phi - b), -sep);
      arco(c1, r1, phi - b, phi + b - TAU);
    }
    const acum = [0];
    for (let i = 1; i <= pts.length; i++) { const p = pts[i - 1], q = pts[i % pts.length]; acum.push(acum[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); }
    const rectos = cruzada ? [[P(c1, r1, phi + b), P(c2, r2, phi + b + Math.PI)], [P(c2, r2, phi - b + Math.PI), P(c1, r1, phi - b)]]
      : [[P(c1, r1, phi + b), P(c2, r2, phi + b)], [P(c2, r2, phi - b), P(c1, r1, phi - b)]];
    return { puntos: pts, acum, largo: acum[pts.length], rectos };
  }
  function puntoFaja(f, s) {
    const L = f.largo, x = ((s % L) + L) % L, n = f.puntos.length;
    let lo = 0, hi = n;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (f.acum[m] <= x) lo = m; else hi = m; }
    const p = f.puntos[lo], q = f.puntos[(lo + 1) % n], k = (x - f.acum[lo]) / ((f.acum[lo + 1] - f.acum[lo]) || 1);
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  }

  const memo = new Map();
  function montaje(id) {
    if (memo.has(id)) return memo.get(id);
    const c = caso(id), pos = { [c.entrada]: [0, 0] };
    recorrer(c, k => !!pos[k], u => {
      const p = rueda(c, u.de), q = rueda(c, u.a), a = (u.dir || 0) * Math.PI / 180;
      const d = u.tipo === 'eje' ? 0 : u.tipo === 'contacto' ? radio(p) + radio(q) : u.dist;
      pos[u.a] = [pos[u.de][0] + d * Math.cos(a), pos[u.de][1] + d * Math.sin(a)];
    });
    // La caja de lo que se ve (con el alto de los dientes) da el grosor de las ruedas y la separación entre capas.
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const w of c.ruedas) {
      const R = radio(w) + (w.tipo === 'engranaje' ? w.modulo : 0), p = pos[w.id];
      x0 = Math.min(x0, p[0] - R); x1 = Math.max(x1, p[0] + R); y0 = Math.min(y0, p[1] - R); y1 = Math.max(y1, p[1] + R);
    }
    const ext = Math.max(x1 - x0, y1 - y0), grosor = ext * 0.045, sepCapa = ext * 0.08;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const ruedas = c.ruedas.map(w => ({
      id: w.id, nombre: w.nombre || w.id, tipo: w.tipo, z: w.z || null, modulo: w.modulo || null, r: radio(w), color: w.color,
      capa: w.capa || 0, centro: [pos[w.id][0] - cx, pos[w.id][1] - cy, -(w.capa || 0) * sepCapa], rotulo: w.rotulo === undefined ? 90 : w.rotulo,
      pedal: !!w.pedal,
    }));
    const porId = Object.fromEntries(ruedas.map(w => [w.id, w]));
    const fajas = c.uniones.filter(u => u.tipo === 'faja' || u.tipo === 'cruzada' || u.tipo === 'cadena').map(u => {
      const p = porId[u.de], q = porId[u.a];
      return Object.assign({ de: u.de, a: u.a, tipo: u.tipo }, trazarFaja(p.centro, p.r, q.centro, q.r, u.tipo === 'cruzada', p.centro[2], grosor * 1.4));
    });
    // Dónde va el rótulo de cada unión: en el punto de contacto, en el medio del tramo de arriba de la faja o, en un eje,
    // delante de la rueda de adelante.
    const uniones = c.uniones.map(u => {
      const p = porId[u.de], q = porId[u.a];
      let punto;
      if (u.tipo === 'contacto') { const k = p.r / (p.r + q.r); punto = [0, 1, 2].map(i => p.centro[i] + k * (q.centro[i] - p.centro[i])); punto[2] += grosor * 0.8; }
      else if (u.tipo === 'eje') punto = [p.centro[0], p.centro[1], Math.max(p.centro[2], q.centro[2]) + grosor * 1.2];
      else {
        // El tramo de arriba (el de mayor altura en su punto medio).
        const f = fajas.find(x => x.de === u.de && x.a === u.a), ms = f.rectos.map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
        const m = ms[0][1] >= ms[1][1] ? ms[0] : ms[1];
        punto = [m[0], m[1], p.centro[2] + grosor];
      }
      if (u.rot) { const a = u.rot[0] * Math.PI / 180; punto[0] += u.rot[1] * Math.cos(a); punto[1] += u.rot[1] * Math.sin(a); }
      return { de: u.de, a: u.a, tipo: u.tipo, punto };
    });
    const out = { id, titulo: c.titulo, vista: c.vista, ruedas, fajas, uniones, grosor, sepCapa, ext,
      caja: { x0: x0 - cx, x1: x1 - cx, y0: y0 - cy, y1: y1 - cy }, entrada: c.entrada, salida: c.salida };
    memo.set(id, out);
    return out;
  }

  // El ángulo de cada rueda cuando A ya dio a vueltas (A gira en sentido horario: su ángulo baja). En un contacto, la
  // rueda nueva gira al revés con la razón de los dientes, más una fase que pone un hueco suyo frente al diente de la
  // otra en la línea de los centros (así los dientes encajan en todo momento): si α es la dirección de la primera a la
  // segunda, θ₂ = α + π + π/z₂ − (z₁/z₂)(θ₁ − α). Con faja o cadena, la razón de radios o de dientes; en un eje, el mismo.
  function angulos(id, a) {
    const c = caso(id), M = montaje(id), w = Object.fromEntries(M.ruedas.map(x => [x.id, x]));
    const th = { [c.entrada]: -TAU * a };
    recorrer(c, k => th[k] !== undefined, u => {
      const p = w[u.de], q = w[u.a], t1 = th[u.de];
      if (u.tipo === 'eje') th[u.a] = t1;
      else if (u.tipo === 'contacto') {
        const al = Math.atan2(q.centro[1] - p.centro[1], q.centro[0] - p.centro[0]);
        th[u.a] = al + Math.PI + Math.PI / q.z - (p.z / q.z) * (t1 - al);
      } else if (u.tipo === 'cadena') th[u.a] = (p.z / q.z) * t1;
      else th[u.a] = (u.tipo === 'cruzada' ? -1 : 1) * (p.r / q.r) * t1;
    });
    return th;
  }

  function estado(o) {
    const id = IDS.includes(o.caso) ? o.caso : IDS[0];
    const n = Math.max(0, +o.n || 0), t = Math.max(0, Math.min(100, +o.t || 0)), a = n * t / 100;
    const M = montaje(id), R = resolver(id, n), ahora = resolver(id, a), th = angulos(id, a);
    const ruedas = M.ruedas.map(w => Object.assign({}, w, {
      angulo: th[w.id], vueltas: R.ruedas[w.id].vueltas, ahora: ahora.ruedas[w.id].vueltas, sentido: R.ruedas[w.id].sentido }));
    const porId = Object.fromEntries(ruedas.map(w => [w.id, w]));
    // Las marcas de la faja avanzan lo mismo que el borde de la primera polea: 2π · r · (vueltas ya dadas).
    const fajas = M.fajas.map(f => {
      const p = porId[f.de], corrido = TAU * p.r * p.ahora * p.sentido;
      const marcas = Array.from({ length: MARCAS }, (_, k) => puntoFaja(f, corrido + k * f.largo / MARCAS));
      return { de: f.de, a: f.a, tipo: f.tipo, puntos: f.puntos, largo: f.largo, corrido, marcas };
    });
    // Lo que ya pasó por cada unión, contado desde la rueda de antes (el mismo número sale contando desde la de después).
    const uniones = M.uniones.map(u => {
      const p = porId[u.de];
      const pasa = u.tipo === 'eje' ? p.ahora : DIENTES.has(u.tipo) ? p.z * p.ahora : TAU * p.r * p.ahora;
      return { de: u.de, a: u.a, tipo: u.tipo, punto: u.punto, pasa, unidad: u.tipo === 'eje' ? 'vueltas' : DIENTES.has(u.tipo) ? 'dientes' : 'cm' };
    });
    return { caso: id, titulo: M.titulo, vista: M.vista, n, t, a, ruedas, fajas, uniones, grosor: M.grosor, ext: M.ext, caja: M.caja,
      entrada: M.entrada, salida: M.salida, avanza: R.avanza, avanzaAhora: ahora.avanza, fin: t >= 100 };
  }

  return { CASOS, IDS, caso, radio, resolver, montaje, angulos, puntoFaja, estado, MARCAS, TAU };
});
