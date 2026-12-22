/*
 * La mesa de juego (Mesa 2.0, 17 dic 2026; docs/3d.md): monedas, dados y una urna que se lanzan muchas veces, y la
 * frecuencia relativa que se acerca a la probabilidad. Aquí vive toda la cuenta (regla 1 de CLAUDE.md): el espacio
 * muestral de cada caso, la probabilidad exacta, los lanzamientos con semilla y la pose de cada objeto en cada cuadro de
 * su animación. La pieza nucleo/kit/piezas/ari-mesa-azar-3d.js solo dibuja lo que este módulo devuelve: el dado cae con
 * la cara que el motor ya decidió, no al revés. Sin DOM ni three.js; en el navegador, window.Azar3D.
 *
 *   CASOS[id] → { id, nombre, evento, corto (el evento en dos o tres palabras, para el rótulo de la cuadrícula), tipo: 'moneda' | 'dado' | 'urna', cuantos, reposicion? }
 *   espacio(id) → [resultado]                     todos los resultados igual de probables (listas)
 *   cumple(id, resultado) → bool                  si el resultado está en el evento del caso
 *   probabilidad(id) → { num, den, valor, texto, favorables, total }   favorables / total, reducida
 *   crear(semilla) → generador                    el mismo de nucleo/azar.js (mulberry32 sobre FNV-1a), copiado aquí
 *                                                 porque la teoría no carga azar.js; la prueba comprueba que coinciden
 *   serie(id, semilla, N) → { resultados, acumulado }   N lanzamientos (en caché); acumulado[k]: a favor en los k primeros
 *   frecuencia({ caso, de, n, serie }) → { N, favor, f }   lo que ya cayó cuando el control de tandas vale n
 *   escena({ caso, de, n, serie, nMax }) → todo lo que la pieza dibuja (objetos con su pose, bolillas, curva, rótulos)
 *   cuadricula(id) → { filas, columnas, celdas: [{ f, c, resultado, cumple }] }   el espacio muestral en casillas
 *   caraArriba(tipo, quat) → la cara (1 a 6, 'cara' o 'sello') que mira hacia arriba con esa orientación
 *
 * Tiempo: el control n (tandas) avanza solo. Con n entero, el tiro n está quieto en la mesa; con n entre k y k + 1,
 * el tiro k + 1 va en el aire (fase = n − k). Cae en la fase ATERRIZA: desde ahí cuenta en f. «De a» 1, 10 o 100: cada
 * tanda suma esa cantidad de lanzamientos y se ve el último de la tanda.
 * Coordenadas de la escena: y hacia arriba, la mesa en y = 0, el alumno mira desde z positivo.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Azar3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------- Azar con semilla (copia exacta de nucleo/azar.js) ----------
  function hash(texto) {
    let h = 0x811c9dc5;
    for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), moneda: () => sig() < 0.5 };
  }

  // ---------- Los casos ----------
  // Urna: 3 bolillas blancas (0, 1, 2) y 2 negras (3, 4); se sacan dos. Con reposición, la primera vuelve antes de la
  // segunda; sin reposición, queda fuera.
  const BLANCAS = 3, BOLILLAS = 5;
  const CASOS = {
    moneda: { id: 'moneda', nombre: 'Una moneda', evento: 'sale cara', corto: 'sale cara', tipo: 'moneda', cuantos: 1 },
    dado: { id: 'dado', nombre: 'Un dado', evento: 'sale 6', corto: 'sale 6', tipo: 'dado', cuantos: 1 },
    monedas: { id: 'monedas', nombre: 'Dos monedas', evento: 'una cara y un sello', corto: 'cara y sello', tipo: 'moneda', cuantos: 2 },
    dados: { id: 'dados', nombre: 'Dos dados', evento: 'suman 7', corto: 'suman 7', tipo: 'dado', cuantos: 2 },
    urnaCon: { id: 'urnaCon', nombre: 'Urna con reposición', evento: 'las dos blancas', corto: 'dos blancas', tipo: 'urna', cuantos: 2, reposicion: true },
    urnaSin: { id: 'urnaSin', nombre: 'Urna sin reposición', evento: 'las dos blancas', corto: 'dos blancas', tipo: 'urna', cuantos: 2, reposicion: false },
  };
  const ORDEN = Object.keys(CASOS);
  const caso = id => { const c = CASOS[id]; if (!c) throw new Error(`azar3d: caso desconocido «${id}»`); return c; };
  const blanca = b => b < BLANCAS;

  function espacio(id) {
    const c = caso(id), out = [];
    if (c.tipo === 'moneda') {
      if (c.cuantos === 1) return [['cara'], ['sello']];
      for (const a of ['cara', 'sello']) for (const b of ['cara', 'sello']) out.push([a, b]);
    } else if (c.tipo === 'dado') {
      if (c.cuantos === 1) return [1, 2, 3, 4, 5, 6].map(x => [x]);
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) out.push([a, b]);
    } else {
      // Bolillas distinguibles, en orden: con reposición 5 · 5 = 25; sin reposición 5 · 4 = 20.
      for (let a = 0; a < BOLILLAS; a++) for (let b = 0; b < BOLILLAS; b++) if (c.reposicion || a !== b) out.push([a, b]);
    }
    return out;
  }
  function cumple(id, r) {
    const c = caso(id);
    if (id === 'moneda') return r[0] === 'cara';
    if (id === 'dado') return r[0] === 6;
    if (id === 'monedas') return r[0] !== r[1];
    if (id === 'dados') return r[0] + r[1] === 7;
    if (c.tipo === 'urna') return blanca(r[0]) && blanca(r[1]);
    return false;
  }
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  const cacheP = {};
  function probabilidad(id) {
    if (cacheP[id]) return cacheP[id];
    const e = espacio(id), fav = e.filter(r => cumple(id, r)).length, g = mcd(fav, e.length);
    const num = fav / g, den = e.length / g;
    return (cacheP[id] = { num, den, valor: fav / e.length, texto: den === 1 ? String(num) : `${num}/${den}`, favorables: fav, total: e.length });
  }

  // El espacio muestral como cuadrícula (la pizarra lo muestra junto a la curva): una casilla por resultado igual de
  // probable; las del evento, marcadas. Moneda 1 × 2, dado 2 × 3, dos monedas 2 × 2 (fila: la primera; columna: la
  // segunda), dos dados 6 × 6, urnas 5 × 5 (sin reposición falta la diagonal: no sale dos veces la misma bolilla).
  const FORMA_CUADRICULA = { moneda: [1, 2], dado: [2, 3], monedas: [2, 2], dados: [6, 6], urnaCon: [5, 5], urnaSin: [5, 5] };
  function lugarDe(id, r) {
    const c = caso(id), w = FORMA_CUADRICULA[id][1];
    if (c.tipo === 'moneda') return c.cuantos === 1 ? [0, r[0] === 'cara' ? 0 : 1] : [r[0] === 'cara' ? 0 : 1, r[1] === 'cara' ? 0 : 1];
    if (c.tipo === 'dado') return c.cuantos === 1 ? [Math.floor((r[0] - 1) / w), (r[0] - 1) % w] : [r[0] - 1, r[1] - 1];
    return [r[0], r[1]];
  }
  function cuadricula(id) {
    caso(id); const [filas, columnas] = FORMA_CUADRICULA[id];
    return { filas, columnas, celdas: espacio(id).map(r => { const [f, c] = lugarDe(id, r); return { f, c, resultado: r, cumple: cumple(id, r) }; }) };
  }

  // Un lanzamiento: lo que sale, con el generador de la serie.
  function lanzar(c, g) {
    if (c.tipo === 'moneda') return Array.from({ length: c.cuantos }, () => (g.moneda() ? 'cara' : 'sello'));
    if (c.tipo === 'dado') return Array.from({ length: c.cuantos }, () => g.entero(1, 6));
    const a = g.entero(0, BOLILLAS - 1);
    if (c.reposicion) return [a, g.entero(0, BOLILLAS - 1)];
    let b = g.entero(0, BOLILLAS - 2); if (b >= a) b++;          // una de las cuatro que quedan
    return [a, b];
  }
  const cacheS = new Map();
  function serie(id, semilla, N) {
    const c = caso(id), clave = `${id}|${semilla}`;
    let s = cacheS.get(clave);
    if (!s || s.resultados.length < N) {
      const g = crear(`mesa-azar|${id}|${semilla}`), resultados = [], acumulado = [0];
      const total = Math.max(N, 5000);
      for (let k = 1; k <= total; k++) { const r = lanzar(c, g); resultados.push(r); acumulado.push(acumulado[k - 1] + (cumple(id, r) ? 1 : 0)); }
      s = { resultados, acumulado };
      if (cacheS.size > 80) cacheS.clear();
      cacheS.set(clave, s);
    }
    return s;
  }

  // ---------- Tiempo de la animación ----------
  const ATERRIZA = 0.62;
  // Qué tiro se ve y en qué fase, para un valor del control de tandas (n puede ser fraccionario mientras corre).
  function momento(n) {
    const k = Math.floor(n + 1e-9), resto = n - k;
    if (resto < 1e-6) return { tanda: k, fase: 1, cayeron: k };
    return { tanda: k + 1, fase: resto, cayeron: resto >= ATERRIZA ? k + 1 : k };
  }
  function frecuencia(v) {
    const de = v.de || 1, m = momento(v.n), N = m.cayeron * de;
    const s = serie(v.caso, v.serie || 1, N), favor = s.acumulado[N];
    return { N, favor, f: N ? favor / N : null };
  }

  // ---------- Cuaterniones [x, y, z, w], como three.js ----------
  const rad = g => g * Math.PI / 180;
  const eje = (e, grados) => { const h = rad(grados) / 2, s = Math.sin(h); return [e[0] * s, e[1] * s, e[2] * s, Math.cos(h)]; };
  function mult(a, b) {
    return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
      a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  }
  function slerp(a, b, t) {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], bb = b;
    if (d < 0) { d = -d; bb = b.map(x => -x); }
    if (d > 0.9995) { const r = a.map((x, i) => x + (bb[i] - x) * t), l = Math.hypot(...r); return r.map(x => x / l); }
    const th = Math.acos(d), s = Math.sin(th), wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s;
    return a.map((x, i) => wa * x + wb * bb[i]);
  }
  function rotar(q, v) {   // q · v · q⁻¹
    const [x, y, z, w] = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
    return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
  }
  // Caras del dado en el objeto (opuestas suman 7), en el orden de materiales de BoxGeometry: +x, −x, +y, −y, +z, −z.
  const CARAS_DADO = [[2, [1, 0, 0]], [5, [-1, 0, 0]], [1, [0, 1, 0]], [6, [0, -1, 0]], [3, [0, 0, 1]], [4, [0, 0, -1]]];
  // Orientación que deja arriba cada cara.
  const BASE = {
    1: [0, 0, 0, 1], 6: eje([1, 0, 0], 180), 2: eje([0, 0, 1], 90), 5: eje([0, 0, 1], -90), 3: eje([1, 0, 0], -90), 4: eje([1, 0, 0], 90),
    cara: [0, 0, 0, 1], sello: eje([1, 0, 0], 180),
  };
  function caraArriba(tipo, q) {
    const caras = tipo === 'dado' ? CARAS_DADO : [['cara', [0, 1, 0]], ['sello', [0, -1, 0]]];
    let mejor = null, y = -2;
    for (const [c, n] of caras) { const w = rotar(q, n); if (w[1] > y) { y = w[1]; mejor = c; } }
    return mejor;
  }

  // ---------- Medidas de la escena ----------
  const MEDIDAS = { dado: 0.56, monedaR: 0.38, monedaE: 0.07, bolillaR: 0.19, mesa: { ancho: 3.9, fondo: 2.4 },
    urna: { x: -1.0, z: 0.45, r: 0.52, alto: 1.05 }, bandeja: [[0.4, 0.6], [1.1, 0.6]] };
  const alturaReposo = tipo => (tipo === 'dado' ? MEDIDAS.dado / 2 : MEDIDAS.monedaE / 2);
  // Dónde descansan las bolillas dentro de la urna: tres abajo y dos arriba.
  const NIDOS = (() => {
    const u = MEDIDAS.urna, r = MEDIDAS.bolillaR, out = [];
    for (let k = 0; k < 3; k++) { const a = rad(90 + 120 * k); out.push([u.x + 0.24 * Math.cos(a), r + 0.07, u.z + 0.24 * Math.sin(a)]); }
    for (let k = 0; k < 2; k++) { const a = rad(30 + 180 * k); out.push([u.x + 0.15 * Math.cos(a), r * 2.7 + 0.07, u.z + 0.15 * Math.sin(a)]); }
    return out;
  })();

  // Pose final de un tiro (índice 1, 2, …): dónde queda cada objeto y con qué orientación. Índice 0: en casa, sin lanzar.
  function reposo(id, semilla, i) {
    const c = caso(id), n = c.cuantos;
    if (!i) return Array.from({ length: n }, (_, j) => ({ pos: [n === 1 ? 0 : -0.75 + 1.5 * j, alturaReposo(c.tipo), 0.35], quat: c.tipo === 'dado' ? BASE[j ? 2 : 1] : BASE.cara }));
    const r = serie(id, semilla, i).resultados[i - 1], g = crear(`pose|${id}|${semilla}|${i}`);
    return r.map((x, j) => {
      const x0 = n === 1 ? -0.55 : (j ? 0.25 : -1.35), ancho = n === 1 ? 1.1 : 1.1;
      const pos = [x0 + ancho * g.sig(), alturaReposo(c.tipo), -0.15 + 0.85 * g.sig()];
      return { pos, quat: mult(eje([0, 1, 0], 360 * g.sig()), BASE[x]) };
    });
  }
  // Curvas de la animación (las de ambiente3d: se frena al llegar).
  const salir = u => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 2);
  const suave = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  // Altura mínima del centro para que el objeto, inclinado así, no atraviese la mesa.
  function apoyo(tipo, q) {
    if (tipo === 'dado') return [[1, 0, 0], [0, 1, 0], [0, 0, 1]].reduce((t, n) => t + MEDIDAS.dado / 2 * Math.abs(rotar(q, n)[1]), 0);
    const ay = Math.abs(rotar(q, [0, 1, 0])[1]);
    return MEDIDAS.monedaE / 2 * ay + MEDIDAS.monedaR * Math.sqrt(Math.max(0, 1 - ay * ay));
  }
  // Un objeto que se lanza: se levanta (anticipación), vuela dando vueltas, rebota y se asienta con la cara ya decidida.
  function vuelo(tipo, de, a, fase, g, j) {
    const ALZA = 0.12, alto = 0.8 + 0.1 * j, vueltas = tipo === 'dado' ? 2 + Math.floor(3 * g.sig()) : 3 + Math.floor(3 * g.sig());
    const ang = rad(360 * g.sig()), ejeV = tipo === 'dado' ? [Math.cos(ang), 0.35 * g.sig(), Math.sin(ang)] : [Math.cos(ang), 0, Math.sin(ang)];
    const l = Math.hypot(...ejeV), ejeU = ejeV.map(x => x / l);
    const arriba = [de.pos[0] * 0.6 - 0.3, alto, de.pos[2] * 0.4 - 0.35];
    if (fase <= ALZA) {   // se levanta de donde quedó, con un pequeño giro previo
      const u = fase / ALZA, s = suave(u);
      return { pos: lerp3(de.pos, arriba, s), quat: de.quat, enAire: u > 0.05 };
    }
    const u = Math.min(1, (fase - ALZA) / (ATERRIZA - ALZA));
    let y, h;
    if (u < 0.7) { const s = u / 0.7; h = salir(s) * 0.93; y = lerp(alto, a.pos[1], s) + 4 * 0.3 * s * (1 - s); }
    else if (u < 0.88) { const s = (u - 0.7) / 0.18; h = 0.93 + 0.07 * salir(s); y = a.pos[1] + 4 * (tipo === 'dado' ? 0.16 : 0.1) * s * (1 - s); }
    else { h = 1; y = a.pos[1]; }
    // Las vueltas terminan justo al tocar la mesa (u = 0,7); el rebote ya va con la cara decidida.
    const e = salir(Math.min(1, u / 0.7));
    const quat = mult(eje(ejeU, 360 * vueltas * e), slerp(de.quat, a.quat, e));
    const pos = [lerp(arriba[0], a.pos[0], h), Math.max(y, apoyo(tipo, quat)), lerp(arriba[2], a.pos[2], h)];
    return { pos, quat, enAire: u < 0.88 };
  }

  // Bolillas: en qué nido está cada una en el tiro i (se revuelven en cada tiro).
  function nidos(id, semilla, i) {
    const g = crear(`urna|${id}|${semilla}|${i}`), p = [0, 1, 2, 3, 4];
    for (let k = p.length - 1; k > 0; k--) { const j = Math.floor(g.sig() * (k + 1)); [p[k], p[j]] = [p[j], p[k]]; }
    return p;     // p[bolilla] = nido
  }
  const enBandeja = k => [MEDIDAS.bandeja[k][0], MEDIDAS.bolillaR + 0.05, MEDIDAS.bandeja[k][1]];
  const bocaUrna = () => [MEDIDAS.urna.x, MEDIDAS.urna.alto + 0.45, MEDIDAS.urna.z];
  // Camino de una bolilla de un punto a otro pasando por la boca de la urna (sube, sale y baja), u de 0 a 1.
  function camino(de, a, u, subeDesdeUrna) {
    const boca = bocaUrna(), s = suave(u);
    if (subeDesdeUrna) {
      if (s < 0.45) return lerp3(de, [boca[0], boca[1], boca[2]], s / 0.45);
      const t = (s - 0.45) / 0.55, p = lerp3(boca, a, t); p[1] += 0.35 * Math.sin(Math.PI * t); return p;
    }
    if (s < 0.55) { const t = s / 0.55, p = lerp3(de, boca, t); p[1] += 0.35 * Math.sin(Math.PI * t); return p; }
    return lerp3(boca, a, (s - 0.55) / 0.45);
  }
  // i: el tiro que se ve; ip: el que quedó en la mesa antes (i − de, o 0 si no hubo).
  function urnaPoses(c, semilla, i, ip, fase) {
    const r = i ? serie(c.id, semilla, i).resultados[i - 1] : null;
    const antes = ip > 0 ? serie(c.id, semilla, ip).resultados[ip - 1] : null;
    const nAntes = nidos(c.id, semilla, ip), nAhora = i ? nidos(c.id, semilla, i) : nAntes;
    const bol = [], fichas = [];
    for (let b = 0; b < BOLILLAS; b++) {
      // Dónde estaba al empezar este tiro: en la bandeja si salió en el tiro anterior y se quedó ahí.
      let desde = NIDOS[nAntes[b]];
      if (antes && (c.reposicion ? antes[1] === b : antes.includes(b))) desde = enBandeja(antes[1] === b ? 1 : 0);
      if (!r) { bol.push({ pos: desde, blanca: blanca(b), sale: false }); continue; }
      // 0 a 0,14: vuelve a la urna y se revuelve
      const revuelve = Math.min(1, fase / 0.14), casa = NIDOS[nAhora[b]];
      let pos = desde === NIDOS[nAntes[b]] ? lerp3(desde, casa, suave(revuelve)) : camino(desde, casa, revuelve, false);
      if (fase < 0.14 && revuelve > 0.1 && revuelve < 0.9) pos = [pos[0] + 0.03 * Math.sin(40 * fase + b), pos[1], pos[2] + 0.03 * Math.cos(37 * fase + b * 2)];
      let sale = false;
      const primera = r[0] === b, segunda = r[1] === b;
      if (c.reposicion) {
        // la primera sale (0,14–0,32), se anota y vuelve (0,32–0,42); la segunda sale (0,42–0,62)
        if (primera && fase > 0.14) {
          if (fase < 0.32) pos = camino(casa, enBandeja(0), (fase - 0.14) / 0.18, true);
          else if (fase < 0.42) pos = camino(enBandeja(0), casa, (fase - 0.32) / 0.1, false);
          sale = fase >= 0.3 && fase < 0.34;
        }
        if (segunda && fase > 0.42) { pos = camino(casa, enBandeja(1), (fase - 0.42) / 0.2, true); sale = fase >= ATERRIZA; }
      } else {
        // la primera sale (0,14–0,36) y se queda; la segunda sale de las cuatro que quedan (0,38–0,62)
        if (primera && fase > 0.14) { pos = camino(casa, enBandeja(0), (fase - 0.14) / 0.22, true); sale = fase >= 0.36; }
        if (segunda && fase > 0.38) { pos = camino(casa, enBandeja(1), (fase - 0.38) / 0.24, true); sale = fase >= ATERRIZA; }
      }
      bol.push({ pos, blanca: blanca(b), sale });
    }
    // Con reposición, la primera deja una ficha de su color en la bandeja (lo anotado) cuando vuelve a la urna.
    if (r && c.reposicion && fase >= 0.32) fichas.push({ pos: [MEDIDAS.bandeja[0][0], 0.065, MEDIDAS.bandeja[0][1]], blanca: blanca(r[0]) });
    return { bolillas: bol, fichas };
  }

  // Qué se dice del resultado que está en la mesa.
  const nombreBolilla = b => (blanca(b) ? 'blanca' : 'negra');
  function textoResultado(id, r) {
    const c = caso(id);
    if (c.tipo === 'moneda') return c.cuantos === 1 ? r[0] : `${r[0]} y ${r[1]}`;
    if (c.tipo === 'dado') return c.cuantos === 1 ? `salió ${r[0]}` : `${r[0]} + ${r[1]} = ${r[0] + r[1]}`;
    return `${nombreBolilla(r[0])} y ${nombreBolilla(r[1])}`;
  }

  // ---------- Lo que la pieza dibuja ----------
  function escena(v) {
    const c = caso(v.caso), de = v.de || 1, sem = v.serie || 1, nMax = v.nMax || 50, m = momento(v.n);
    const fr = frecuencia(v), P = probabilidad(c.id), i = m.tanda * de;           // el tiro que se ve: el último de la tanda
    const r = i ? serie(c.id, sem, i).resultados[i - 1] : null;
    const cayo = !!r && m.fase >= ATERRIZA;
    const d = { caso: c.id, nombre: c.nombre, evento: c.evento, corto: c.corto, tipo: c.tipo, cuantos: c.cuantos, reposicion: !!c.reposicion,
      fase: m.fase, tiro: i, de, nMax, N: fr.N, favor: fr.favor, f: fr.f, P: { num: P.num, den: P.den, valor: P.valor, texto: P.texto, favorables: P.favorables, total: P.total },
      resultado: r ? { valores: r, texto: textoResultado(c.id, r), cumple: cumple(c.id, r), visible: cayo } : null,
      objetos: [], bolillas: [], fichas: [], medidas: MEDIDAS, cuadricula: cuadricula(c.id),
      casilla: cayo ? lugarDe(c.id, r) : null };
    if (c.tipo === 'urna') Object.assign(d, urnaPoses(c, sem, i, Math.max(0, i - de), r ? m.fase : 1));
    else {
      const antes = reposo(c.id, sem, i ? i - de : 0), ahora = reposo(c.id, sem, i);
      d.objetos = ahora.map((a, j) => {
        if (!r || m.fase >= 1) return { tipo: c.tipo, pos: a.pos, quat: a.quat, enAire: false };
        const g = crear(`vuelo|${c.id}|${sem}|${i}|${j}`);
        return Object.assign({ tipo: c.tipo }, vuelo(c.tipo, antes[j], a, m.fase, g, j));
      });
    }
    // Curva de f: un punto por tanda que ya cayó, sobre un eje fijo de 0 a nMax · de lanzamientos.
    const s = serie(c.id, sem, Math.max(1, m.cayeron * de));
    d.curva = [];
    for (let k = 1; k <= m.cayeron; k++) d.curva.push([k * de / (nMax * de), s.acumulado[k * de] / (k * de)]);
    return d;
  }

  return { CASOS, ORDEN, BLANCAS, BOLILLAS, ATERRIZA, MEDIDAS, NIDOS, espacio, cumple, probabilidad, crear, hash, serie, momento,
    frecuencia, escena, reposo, apoyo, cuadricula, lugarDe, caraArriba, textoResultado, cuaternion: { eje, mult, slerp, rotar } };
});
