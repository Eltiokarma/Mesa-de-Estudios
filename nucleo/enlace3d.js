/*
 * Motor de la mesa 3D «Red o moléculas» (Mesa 3.0, 17 dic 2026) de quimica.enlace-quimico: cómo queda armado un sólido
 * según el enlace de sus átomos. Sin DOM; sirve en el navegador (window.Enlace3D) y en Node (require).
 *
 * El tipo de enlace lo decide el motor de plantillas/enlace (tipoEnlace: por los átomos, metal con no metal iónico, y la
 * guía de ΔEN para lo polar), con la electronegatividad de Pauling que ya usa la unidad. Aquí se arma el trozo de sólido:
 *   - red iónica: NaCl y MgO (sal de roca: cada ion rodeado de 6 del otro), CaF₂ (fluorita: Ca²⁺ con 8 F⁻, F⁻ con 4 Ca²⁺);
 *   - red covalente: diamante (cada C con 4 C) y SiO₂ (cristobalita ideal: Si con 4 O, O entre dos Si);
 *   - moléculas: H₂O, CO₂, CH₄ y Cl₂, sueltas y separadas (los enlaces solo van dentro de cada molécula);
 *   - red metálica: Al (cúbica centrada en las caras, cada átomo con 12 vecinos) y su mar de electrones.
 * Las posiciones van en aristas de celda (de 0 a n en cada eje; n = 1 o 2 celdas por lado). Los radios son de dibujo
 * (bolas y palitos, para ver adentro), no los reales. Los enlaces se hallan por distancia, y de ellos salen los vecinos.
 * Fuentes de las estructuras: OpenStax, Chemistry 2e, §10.6 (sal de roca, fluorita, diamante, cúbicas) y §10.5 (SiO₂).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const M = nodo ? require('../plantillas/enlace/motor.js') : root.MotorEnlace;
  const api = fabrica(M);
  if (nodo) module.exports = api;
  else root.Enlace3D = api;
})(typeof self !== 'undefined' ? self : this, function (M) {
  'use strict';
  const S3 = Math.sqrt(3);
  // clave: { formula, nombre (del día a día), par: [a, b] del enlace que se mide, estructura, red: cómo se arma, radios }
  const SUSTANCIAS = {
    NaCl: { formula: 'NaCl', nombre: 'sal de mesa', par: ['Na', 'Cl'], estructura: 'red iónica', red: 'sal', iones: { Na: '+', Cl: '−' }, r: { Na: 0.085, Cl: 0.125 } },
    MgO: { formula: 'MgO', nombre: 'ladrillo de horno', par: ['Mg', 'O'], estructura: 'red iónica', red: 'sal', iones: { Mg: '2+', O: '2−' }, r: { Mg: 0.08, O: 0.115 } },
    CaF2: { formula: 'CaF₂', nombre: 'fluorita', par: ['Ca', 'F'], estructura: 'red iónica', red: 'fluorita', iones: { Ca: '2+', F: '−' }, r: { Ca: 0.1, F: 0.09 } },
    C: { formula: 'C', nombre: 'diamante', par: ['C', 'C'], estructura: 'red covalente', red: 'diamante', r: { C: 0.085 } },
    SiO2: { formula: 'SiO₂', nombre: 'arena', par: ['Si', 'O'], estructura: 'red covalente', red: 'cristobalita', r: { Si: 0.085, O: 0.065 } },
    H2O: { formula: 'H₂O', nombre: 'hielo', par: ['O', 'H'], estructura: 'moléculas', molecula: 'H2O' },
    CO2: { formula: 'CO₂', nombre: 'hielo seco', par: ['C', 'O'], estructura: 'moléculas', molecula: 'CO2' },
    CH4: { formula: 'CH₄', nombre: 'metano', par: ['C', 'H'], estructura: 'moléculas', molecula: 'CH4' },
    Cl2: { formula: 'Cl₂', nombre: 'cloro', par: ['Cl', 'Cl'], estructura: 'moléculas', molecula: 'Cl2' },
    Al: { formula: 'Al', nombre: 'papel de aluminio', par: ['Al', 'Al'], estructura: 'red metálica', red: 'fcc', r: { Al: 0.12 } },
  };
  const CLAVES = Object.keys(SUSTANCIAS);
  const sust = k => { const s = SUSTANCIAS[k]; if (!s) throw new Error(`sustancia desconocida: ${k}`); return s; };

  // ---------- Puntos de las redes, en aristas de celda ----------
  const r6 = x => Math.round(x * 1e6) / 1e6;
  const dentro = (p, n) => p.every(c => c >= -1e-9 && c <= n + 1e-9);
  // Puntos de la red cúbica centrada en las caras (en medias aristas: i + j + k par), del cubo de 0 a n.
  function fcc(n) {
    const out = [];
    for (let i = 0; i <= 2 * n; i++) for (let j = 0; j <= 2 * n; j++) for (let k = 0; k <= 2 * n; k++) if ((i + j + k) % 2 === 0) out.push([i / 2, j / 2, k / 2]);
    return out;
  }
  // Sitios a un cuarto de la diagonal de cada punto fcc (los huecos tetraédricos de un tipo), dentro del cubo.
  const cuarto = (n, d) => fcc(n).map(p => p.map((c, i) => r6(c + d[i]))).filter(p => dentro(p, n));
  function puntos(s, n) {
    const A = [];
    if (s.red === 'sal') {
      const [cat, an] = s.par;
      for (let i = 0; i <= 2 * n; i++) for (let j = 0; j <= 2 * n; j++) for (let k = 0; k <= 2 * n; k++) A.push({ t: (i + j + k) % 2 === 0 ? cat : an, p: [i / 2, j / 2, k / 2] });
    } else if (s.red === 'fluorita') {
      for (const p of fcc(n)) A.push({ t: 'Ca', p });
      for (const d of [[0.25, 0.25, 0.25], [0.75, 0.75, 0.75]]) for (const p of cuarto(n, d)) A.push({ t: 'F', p });
      // [0.75…] repite algunos de [0.25…] desplazados: se quitan los repetidos.
    } else if (s.red === 'diamante' || s.red === 'cristobalita') {
      const t = s.red === 'diamante' ? 'C' : 'Si';
      for (const p of fcc(n)) A.push({ t, p });
      for (const p of cuarto(n, [0.25, 0.25, 0.25])) A.push({ t, p });
    } else if (s.red === 'fcc') {
      for (const p of fcc(n)) A.push({ t: s.par[0], p });
    }
    const vistos = new Set();
    return A.filter(a => { const k = a.p.map(r6).join(','); if (vistos.has(k)) return false; vistos.add(k); return true; });
  }
  // Distancia de enlace (en aristas) de cada red: la de los vecinos más cercanos.
  // Vecinos de cada elemento dentro del cristal (número de coordinación).
  const COORD = { sal: null, fluorita: { Ca: 8, F: 4 }, diamante: { C: 4 }, cristobalita: { Si: 4, O: 2 }, fcc: { Al: 12 } };
  const ENLACE = { sal: 0.5, fluorita: S3 / 4, diamante: S3 / 4, cristobalita: S3 / 4, fcc: Math.SQRT1_2 };
  function enlacesPorDistancia(atomos, d, cruzados) {
    const out = [];
    for (let i = 0; i < atomos.length; i++) for (let j = i + 1; j < atomos.length; j++) {
      if (cruzados && atomos[i].t === atomos[j].t) continue;
      const a = atomos[i].p, b = atomos[j].p;
      if (Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - d) < 1e-6) out.push([i, j]);
    }
    return out;
  }

  // ---------- Moléculas sueltas ----------
  // Una rotación fija por molécula (la misma siempre), para que no queden todas paralelas como soldados.
  function rotar(v, a, b) {
    const x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z = -v[0] * Math.sin(a) + v[2] * Math.cos(a);
    return [x, v[1] * Math.cos(b) - z * Math.sin(b), v[1] * Math.sin(b) + z * Math.cos(b)];
  }
  function forma(clave) {
    if (clave === 'Cl2') return { central: null, atomos: [{ t: 'Cl', v: [-0.5, 0, 0] }, { t: 'Cl', v: [0.5, 0, 0] }], enlaces: [[0, 1, 1]] };
    const x = M.molecula(clave), lw = x.lewis;
    const atomos = [{ t: x.central, v: [0, 0, 0] }, ...x.posiciones.ligandos.map((v, i) => ({ t: x.ligandos[i], v }))];
    return { central: x.central, atomos, enlaces: x.ligandos.map((_, i) => [0, i + 1, lw ? lw.ligandos[i].orden : 1]) };
  }
  function moleculas(s, n) {
    const f = forma(s.molecula), m = n + 1, paso = n / m, L = 0.3 * paso;   // largo de enlace de dibujo
    const atomos = [], enlaces = [], centros = [];
    let q = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) for (let k = 0; k < m; k++) {
      const c = [(i + 0.5) * paso, (j + 0.5) * paso, (k + 0.5) * paso], a = 1.1 + q * 2.39, b = 0.7 + q * 1.13, base = atomos.length;
      for (const x of f.atomos) atomos.push({ t: x.t, p: rotar(x.v, a, b).map((u, h) => r6(c[h] + u * L)), mol: q });
      for (const [u, v, o] of f.enlaces) enlaces.push([base + u, base + v, o]);
      centros.push(c);
      q++;
    }
    return { atomos, enlaces, centros, L };
  }

  // ---------- Mar de electrones (red metálica) ----------
  // Un electrón por hueco octaédrico de la red fcc (centro de cada celda y medio de cada arista), que da vueltas
  // pequeñas alrededor de su hueco con la fase: se ve que no pertenecen a un átomo. fase en vueltas (0 a 1).
  function electrones(n, fase) {
    const out = [];
    for (let i = 0; i <= 2 * n; i++) for (let j = 0; j <= 2 * n; j++) for (let k = 0; k <= 2 * n; k++) {
      if ((i + j + k) % 2 === 1) {
        const q = out.length, w = 2 * Math.PI * ((fase || 0) * (q % 2 ? 1 : -1) + q * 0.37), r = 0.14;
        const u = q % 3, p = [i / 2, j / 2, k / 2];
        p[u] += r * Math.cos(w); p[(u + 1) % 3] += r * Math.sin(w);
        out.push(p.map(r6));
      }
    }
    return out;
  }

  // ---------- Todo junto ----------
  const MCD = (a, b) => (b ? MCD(b, a % b) : a);
  function sustancia(clave, n) {
    const s = sust(clave);
    n = n === 2 ? 2 : 1;
    const [a, b] = s.par, te = M.tipoEnlace(a, b);
    let atomos, enlaces, centros = null;
    if (s.estructura === 'moléculas') ({ atomos, enlaces, centros } = moleculas(s, n));
    else {
      atomos = puntos(s, n);
      let pares = enlacesPorDistancia(atomos, ENLACE[s.red], s.red === 'sal' || s.red === 'fluorita');
      // En el borde del trozo, un átomo de la esquina puede quedar sin vecinos dentro: se quita, para que el trozo
      // sea una sola pieza, como el cristal del que sale.
      const usados = new Set(pares.flat());
      if (usados.size < atomos.length) {
        const nuevo = new Map();
        atomos = atomos.filter((x, i) => { if (!usados.has(i)) return false; nuevo.set(i, nuevo.size); return true; });
        pares = pares.map(([i, j]) => [nuevo.get(i), nuevo.get(j)]);
      }
      if (s.red === 'cristobalita') {
        // Un O en medio de cada enlace Si–Si: Si–O–Si.
        const si = atomos.slice();
        atomos = si.slice(); enlaces = [];
        for (const [i, j] of pares) {
          atomos.push({ t: 'O', p: si[i].p.map((c, h) => r6((c + si[j].p[h]) / 2)) });
          const o = atomos.length - 1;
          enlaces.push([i, o, 1], [j, o, 1]);
        }
      } else enlaces = pares.map(([i, j]) => [i, j, 1]);
    }
    // Vecinos de cada átomo (por los enlaces) y el átomo que se señala: el más cercano al centro del trozo con más vecinos.
    const vec = atomos.map(() => []);
    for (const [i, j] of enlaces) { vec[i].push(j); vec[j].push(i); }
    const medio = n / 2, lejos = p => Math.hypot(p[0] - medio, p[1] - medio, p[2] - medio);
    let centro = -1;
    if (s.estructura !== 'moléculas') {
      const max = Math.max(...vec.map(v => v.length));
      atomos.forEach((x, i) => { if (vec[i].length === max && (centro < 0 || lejos(x.p) < lejos(atomos[centro].p) - 1e-9)) centro = i; });
    } else {
      // En las moléculas, el central (o el primer átomo) de la molécula de abajo, a la izquierda y al frente del trozo.
      let mejor = -1;
      const fr = c => c[2] - c[0] - c[1];
      centros.forEach((c, q) => { if (mejor < 0 || fr(c) > fr(centros[mejor]) + 1e-9) mejor = q; });
      centro = atomos.findIndex(x => x.mol === mejor);
    }
    // Cuántos de cada elemento por fórmula: de la fórmula, no de las esferas del trozo (que cortan la red en el borde).
    const cuenta = {};
    for (const x of atomos) cuenta[x.t] = (cuenta[x.t] || 0) + 1;
    const nMol = s.estructura === 'moléculas' ? centros.length : 0;
    const coord = {};
    for (const t of Object.keys(cuenta)) coord[t] = Math.max(...atomos.map((x, i) => (x.t === t ? vec[i].length : 0)));
    return {
      clave, formula: s.formula, nombre: s.nombre, n, par: [a, b], estructura: s.estructura,
      enlace: te.porAtomos,                               // iónico, covalente o metálico (por los átomos)
      guia: te.porAtomos === 'covalente' ? te.tipo : te.porAtomos,   // covalente polar o apolar, por la guía de ΔEN
      dEN: te.dEN, iones: s.iones || null,
      atomos: atomos.map(x => ({ t: x.t, p: x.p, r: s.r ? s.r[x.t] : r6((x.t === 'H' ? 0.32 : 0.48) * 0.3 * n / (n + 1)), mol: x.mol })),
      enlaces, vecinos: vec[centro] ? vec[centro].length : 0, centro,
      // ¿El señalado tiene todos sus vecinos dentro del trozo? (el de la esquina de una celda sola, no)
      completo: s.estructura === 'moléculas' || (vec[centro] || []).length === coordDe(s, atomos[centro] && atomos[centro].t), vecinosDe: vec[centro] || [], coordinacion: coord,
      moleculas: nMol, sueltas: s.estructura === 'moléculas',
      electrones: s.estructura === 'red metálica',
      // Cómo se dibujan las uniones: palitos (pares compartidos), líneas finas (iones que se atraen, sin par) o nada
      // (red metálica: los vecinos del señalado, nada más).
      uniones: s.estructura === 'red iónica' ? 'lineas' : s.estructura === 'red metálica' ? 'vecinos' : 'palitos',
      razon: razon(s),
    };
  }
  function coordDe(s, t) { if (s.red === 'sal') return 6; return (COORD[s.red] || {})[t]; }
  // Proporción de la fórmula (cationes : aniones, o átomos), de la fórmula misma.
  function razon(s) {
    if (s.red === 'fluorita') return { Ca: 1, F: 2 };
    if (s.red === 'cristobalita') return { Si: 1, O: 2 };
    if (s.red === 'sal') return { [s.par[0]]: 1, [s.par[1]]: 1 };
    if (s.molecula) { const f = forma(s.molecula), c = {}; for (const x of f.atomos) c[x.t] = (c[x.t] || 0) + 1; const g = Object.values(c).reduce(MCD); for (const k in c) c[k] /= g; return c; }
    return { [s.par[0]]: 1 };
  }
  // ¿Los enlaces unen todo el trozo en una sola pieza? (red: sí; moléculas: tantas piezas como moléculas)
  function piezas(x) {
    const p = x.atomos.map((_, i) => i), raiz = i => (p[i] === i ? i : (p[i] = raiz(p[i])));
    for (const [i, j] of x.enlaces) p[raiz(i)] = raiz(j);
    return new Set(x.atomos.map((_, i) => raiz(i))).size;
  }

  // ---------- La luz que recorre los enlaces ----------
  // Sale del átomo señalado y avanza un enlace por paso: en una red llega a todo el trozo; en un sólido de moléculas
  // no sale de su molécula, porque entre moléculas no hay enlace. dist: enlaces desde el señalado (Infinity: no llega).
  function recorrido(x) {
    const vec = x.atomos.map(() => []);
    for (const [i, j] of x.enlaces) { vec[i].push(j); vec[j].push(i); }
    const dist = x.atomos.map(() => Infinity), cola = [x.centro];
    dist[x.centro] = 0;
    while (cola.length) { const i = cola.shift(); for (const j of vec[i]) if (dist[j] === Infinity) { dist[j] = dist[i] + 1; cola.push(j); } }
    return { dist, max: Math.max(...dist.filter(Number.isFinite)) };
  }
  // t de 0 a 100 (%): el frente pasa por el último átomo alcanzable antes del 30 %; después todo queda quieto y encendido
  // (la app hace durar cada pasada al menos 12 s: la luz corre unos 3,6 s y lo encendido se ve el resto).
  // Por átomo: alcanzado (0 o 1) y frente (1 justo cuando llega la luz, baja a 0 en un enlace).
  function luz(x, t) {
    const r = recorrido(x), f = Math.max(0, Math.min(1, (t || 0) / 30)) * (r.max + 1.5);
    const atomos = r.dist.map(d => (d <= f ? { alcanzado: 1, frente: Math.max(0, 1 - (f - d)) } : { alcanzado: 0, frente: 0 }));
    const alcanzados = atomos.filter(a => a.alcanzado).length;
    return { atomos, alcanzados, alcanzables: r.dist.filter(Number.isFinite).length, total: x.atomos.length, todo: alcanzados === x.atomos.length };
  }

  return { SUSTANCIAS, CLAVES, sustancia, electrones, piezas, forma, fcc, recorrido, luz };
});
