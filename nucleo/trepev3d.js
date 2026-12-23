/*
 * Regiones de electrones que se acomodan (Mesa 1.0, 15 dic 2026): el cálculo de la mesa «Arma la molécula» de
 * quimica.geometria-molecular (pieza quim-regiones-3d). Sin DOM ni three.js (regla 1): la pieza solo dibuja lo que este
 * módulo calcula. Funciona en el navegador (window.Trepev3D, con plantillas/enlace/motor.js ya cargado por `requiere`)
 * y en Node.
 *
 * El modelo (TRePEV de juguete, «puntos en una esfera»): cada región del átomo central (un enlace o un par libre) es una
 * dirección, un punto en una esfera de radio 1. Cada par de regiones se repele con energía w / d⁶ (d: distancia entre
 * los dos puntos). El peso w dice cuánto empuja cada pareja: enlace con enlace 1, par libre con enlace 1,4 y par libre
 * con par libre 3 (el par libre «ocupa más lugar»: el orden de Gillespie, par–par > par–enlace > enlace–enlace).
 * Las regiones bajan por la pendiente de la energía (flujo de gradiente sobre la esfera, con pasos de 0,02 rad como
 * máximo) hasta quedar quietas: ese camino es la animación, y el final es la forma de menor repulsión.
 *   - Sin pares libres, el final es la figura ideal por simetría: 180°, 120°, 109,47°, 90° y 120° (bipirámide), 90°.
 *   - Con pares libres, los pesos se eligieron para que el modelo respete las reglas de TRePEV (pares libres al ecuador
 *     de la bipirámide, opuestos en el octaedro: balancín, forma de T, lineal, pirámide cuadrada, cuadrada plana) y para
 *     que el ángulo de AX₃E dé unos 107°, como el NH₃ medido. Con esos mismos pesos, AX₂E₂ da unos 105° (el H₂O medido:
 *     104,5°) y AX₂E unos 115,6° (el SO₂ medido: 119°, porque sus enlaces son dobles y el modelo no lo sabe). Por eso la
 *     mesa dice «en el modelo» y no nombra moléculas reales con estos ángulos.
 *   - Los nombres de las formas, el conteo AXₙEₘ y los ángulos ideales salen del motor de plantillas/enlace (vsepr).
 *
 * Funciones (n: átomos unidos al central, de 2 a 6; m: pares libres del central, de 0 a 3):
 *   valido(n, m) → bool            la combinación tiene forma en el modelo (n + m de 2 a 6; no AX₃E₃ ni más de 6)
 *   ajustar(n, m) → { n, m, recorte }   n al rango; m baja hasta la mayor combinación válida (recorte: si bajó)
 *   energia(dirs, m) → número      dirs: [pares…, enlaces…] (los m primeros son pares libres)
 *   relajar(dirs, m) → { cuadros, pasos }   el camino de la bajada, paso a paso, hasta quedar quietas
 *   equilibrio(n, m) → { dirs, angulos, menor, ideal }   la forma final, orientada como las posiciones del motor de
 *                                  enlace; angulos: los distintos entre dos enlaces (de menor a mayor); ideal: el menor
 *                                  ángulo ideal (sin el empuje extra de los pares libres)
 *   camino(n, m, desde, cual) → [101 cuadros]   desde 'papel' (como en el dibujo de Lewis, todas en el plano de la
 *                                  hoja, con un empujón mínimo hacia afuera), 'juntas' (todas apretadas en un casquete, como un paraguas
 *                                  cerrado), 'par' (el par libre número cual, corrido hacia su vecino) o 'atomo' (el enlace
 *                                  número cual, corrido); termina en equilibrio(n, m). Sin pares libres, 'par' es 'atomo'.
 *   estado({ n, m, desde, cual, t }) → todo lo que dibuja la pieza y lee la mesa, con t de 0 a 100 (% del reacomodo; del 75 al 100, ya quietas):
 *                                  { n, m, recorte, pares, enlaces, menor: { i, j, grados, empates }, final, regiones, forma, AXE,
 *                                  dominios, quieto, empujada }
 * Ejes: los del motor de enlace (y hacia arriba, z hacia quien mira).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/enlace/motor.js') : () => root.MotorEnlace);
  if (nodo) module.exports = api;
  else root.Trepev3D = api;
})(typeof self !== 'undefined' ? self : this, function (motorEnlace) {
  'use strict';
  const K = 6, W = { ee: 1, pe: 1.4, pp: 3 };
  const PASO_MAX = 0.02, ETA = 0.05, QUIETO = 1e-9, TOPE = 40000, CUADROS = 100;
  const N_MIN = 2, N_MAX = 6, M_MAX = 3;

  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const grados = (a, b) => Math.acos(Math.max(-1, Math.min(1, punto(a, b)))) * 180 / Math.PI;
  const peso = (i, j, m) => (i < m && j < m ? W.pp : i < m || j < m ? W.pe : W.ee);

  function valido(n, m) {
    if (!Number.isInteger(n) || !Number.isInteger(m) || n < N_MIN || n > N_MAX || m < 0 || m > M_MAX || n + m > 6) return false;
    return !(n === 3 && m === 3);
  }
  function ajustar(n, m) {
    const n2 = Math.max(N_MIN, Math.min(N_MAX, Math.round(+n || N_MIN)));
    let m2 = Math.max(0, Math.min(M_MAX, Math.round(+m || 0)));
    while (m2 > 0 && !valido(n2, m2)) m2--;
    return { n: n2, m: m2, recorte: m2 !== Math.max(0, Math.round(+m || 0)) };
  }

  function energia(dirs, m) {
    let e = 0;
    for (let i = 0; i < dirs.length; i++) for (let j = i + 1; j < dirs.length; j++) e += peso(i, j, m) / Math.pow(Math.hypot(...resta(dirs[i], dirs[j])), K);
    return e;
  }

  // Flujo de gradiente sobre la esfera: cada región se mueve según la fuerza tangente (−∇E proyectada), con un paso
  // máximo de PASO_MAX rad (cuando están apretadas la fuerza es enorme). Termina cuando ninguna se mueve más de QUIETO.
  function relajar(dirs0, m) {
    let u = dirs0.map(norm);
    const cuadros = [u];
    let pasos = 0;
    for (; pasos < TOPE; pasos++) {
      const F = u.map(() => [0, 0, 0]);
      for (let i = 0; i < u.length; i++) for (let j = i + 1; j < u.length; j++) {
        const d = resta(u[i], u[j]), r = Math.hypot(d[0], d[1], d[2]), f = peso(i, j, m) * K / Math.pow(r, K + 2);
        for (let c = 0; c < 3; c++) { F[i][c] += f * d[c]; F[j][c] -= f * d[c]; }
      }
      let mayor = 0;
      const tang = u.map((v, i) => { const p = punto(v, F[i]); const t = [F[i][0] - p * v[0], F[i][1] - p * v[1], F[i][2] - p * v[2]].map(x => x * ETA); mayor = Math.max(mayor, Math.hypot(...t)); return t; });
      if (mayor < QUIETO) break;
      const k = Math.min(1, PASO_MAX / mayor);
      u = u.map((v, i) => norm([v[0] + k * tang[i][0], v[1] + k * tang[i][1], v[2] + k * tang[i][2]]));
      cuadros.push(u);
    }
    return { cuadros, pasos };
  }

  // Rotación que lleva el par ortonormal armado con (a, b) al armado con (c, d): R = [c d' c×d'] · [a b' a×b']ᵀ.
  function base(a, b) { const x = norm(a), z = norm(cruz(a, b)), y = cruz(z, x); return [x, y, z]; }
  function rotacion(a, b, c, d) {
    const P = base(a, b), Q = base(c, d), R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) R[i][j] += Q[k][i] * P[k][j];
    return R;
  }
  // El giro más corto que lleva la dirección a sobre la c (fórmula de Rodrigues); si son opuestas, media vuelta.
  function llevar(a, c) {
    const x = cruz(a, c), sn = Math.hypot(...x), cs = punto(a, c);
    if (sn < 1e-12 && cs > 0) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const e = sn < 1e-12 ? norm(cruz(a, Math.abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])) : x.map(q => q / sn), th = Math.atan2(sn, cs);
    const C = Math.cos(th), S = Math.sin(th), V = 1 - C, [ex, ey, ez] = e;
    return [[C + ex * ex * V, ex * ey * V - ez * S, ex * ez * V + ey * S], [ey * ex * V + ez * S, C + ey * ey * V, ey * ez * V - ex * S], [ez * ex * V - ey * S, ez * ey * V + ex * S, C + ez * ez * V]];
  }
  const aplicar = (R, v) => [punto(R[0], v), punto(R[1], v), punto(R[2], v)];
  // Gira una configuración final F (y con ella todo su camino) para que caiga sobre la de referencia C, región por región
  // del mismo tipo (par libre con par libre, enlace con enlace). Prueba como guía cada pareja de regiones de C.
  function alinear(F, C, m) {
    const tipo = i => (i < m ? 'p' : 'e'), a = 0;
    const b = F.findIndex((v, i) => i !== a && Math.abs(punto(F[a], v)) < 0.95);
    if (b < 0) return llevar(F[a], C[C.findIndex((_, i) => tipo(i) === tipo(a))]);    // todas en una recta (lineal)
    const cab = punto(F[a], F[b]);
    let mejor = null, err = Infinity;
    for (let i = 0; i < C.length; i++) for (let j = 0; j < C.length; j++) {
      if (i === j || tipo(i) !== tipo(a) || tipo(j) !== tipo(b) || Math.abs(punto(C[i], C[j]) - cab) > 0.15) continue;
      const R = rotacion(F[a], F[b], C[i], C[j]);
      let e = 0;
      F.forEach((v, k) => { const w = aplicar(R, v); e += Math.min(...C.filter((_, q) => tipo(q) === tipo(k)).map(c => Math.hypot(...resta(w, c)))) ** 2; });
      if (e < err) { err = e; mejor = R; }
    }
    return mejor || [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  }

  const angulosEnlace = (dirs, m) => {
    const out = [];
    for (let i = m; i < dirs.length; i++) for (let j = i + 1; j < dirs.length; j++) {
      const g = grados(dirs[i], dirs[j]);
      if (!out.some(x => Math.abs(x - g) < 0.05)) out.push(g);
    }
    return out.sort((x, y) => x - y);
  };
  function menorAngulo(dirs, m) {
    let r = null;
    for (let i = m; i < dirs.length; i++) for (let j = i + 1; j < dirs.length; j++) {
      const g = grados(dirs[i], dirs[j]);
      if (!r || g < r.grados - 1e-9) r = { i: i - m, j: j - m, grados: g };
    }
    // empates: las parejas que miden lo mismo (a 0,5°), para que la pieza marque la que mejor se ve.
    if (r) {
      r.empates = [];
      for (let i = m; i < dirs.length; i++) for (let j = i + 1; j < dirs.length; j++) if (grados(dirs[i], dirs[j]) < r.grados + 0.5) r.empates.push([i - m, j - m]);
    }
    return r;
  }

  const memoEq = new Map();
  function equilibrio(n, m) {
    if (!valido(n, m)) throw new Error(`AX${n}E${m}: sin forma en el modelo`);
    const k = `${n},${m}`;
    if (memoEq.has(k)) return memoEq.get(k);
    const p = motorEnlace().posiciones(n, m), v = motorEnlace().vsepr({ n, m });
    const r = relajar([...p.pares, ...p.ligandos], m), dirs = r.cuadros[r.cuadros.length - 1];
    const eq = { n, m, dirs, angulos: angulosEnlace(dirs, m), menor: menorAngulo(dirs, m).grados, ideal: v.anguloMenor,
      regiones: v.geometriaDominios, forma: v.geometria, AXE: v.AXE, dominios: v.dominios, energia: energia(dirs, m) };
    memoEq.set(k, eq);
    return eq;
  }

  // Arranques. 'juntas': la forma final apretada hacia un polo (u + 2,5·p, normalizado), como un paraguas cerrado: así
  // cada región sale de su lado y la bajada llega a la misma forma. Corrida: una región girada hacia su vecina más
  // cercana el 60 % del ángulo que las separa.
  const POLO = norm([0.7, 0.3, 0.6]);   // arriba, a la derecha y hacia quien mira; las pruebas comprueban que de ahí
                                       // cada combinación llega a su forma de menor energía (de otros polos, algunas se traban)
  function arranque(eq, desde, cual) {
    const { dirs, m, n } = eq;
    if (desde === 'papel') {
      // Como en el dibujo de Lewis (posicionesPlano del motor de enlace), con un empujón mínimo fuera del papel: el plano
      // es un equilibrio inestable (idea tomada del intento anterior de esta unidad, nucleo/molecula3d.js de la rama
      // claude/v1-geometria-molecular). El empujón es fijo; las pruebas comprueban que de ahí todas llegan a su forma.
      const q = motorEnlace().posicionesPlano({ n, m });
      return { dirs: [...q.pares, ...q.ligandos].map((u, i) => norm([u[0], u[1], 0.06 * Math.sin(2 * Math.atan2(u[1], u[0]) + 1.7 + 0.37 * i)])), empujada: -1 };
    }
    if (desde === 'juntas') return { dirs: dirs.map(u => norm([u[0] + 2.5 * POLO[0], u[1] + 2.5 * POLO[1], u[2] + 2.5 * POLO[2]])), empujada: -1 };
    const k = desde === 'par' && m > 0 ? ((cual || 0) % m + m) % m : m + ((cual || 0) % n + n) % n;
    let v = -1, gv = Infinity;
    dirs.forEach((u, i) => { if (i !== k) { const g = grados(dirs[k], u); if (g < gv - 1e-6) { gv = g; v = i; } } });
    // Con la vecina opuesta (lineal), se corre 60° hacia un costado, porque «hacia la vecina» no tiene dirección.
    const a = dirs[k], opuesta = gv > 179, th = opuesta ? Math.PI / 2 : gv * Math.PI / 180, s = opuesta ? Math.PI / 3 : 0.6 * th;
    const b = opuesta ? norm(cruz(a, Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])) : dirs[v];
    // Interpolación esférica de a hacia b.
    const c = [(Math.sin(th - s) * a[0] + Math.sin(s) * b[0]) / Math.sin(th), (Math.sin(th - s) * a[1] + Math.sin(s) * b[1]) / Math.sin(th), (Math.sin(th - s) * a[2] + Math.sin(s) * b[2]) / Math.sin(th)];
    return { dirs: dirs.map((u, i) => (i === k ? norm(c) : u)), empujada: k };
  }

  // El camino, en 101 cuadros. Se reparte por lo que recorren las regiones (no por pasos de la bajada, que al final son
  // diminutos) y con salida rápida y llegada suave: el cuadro t toma el recorrido 1 − (1 − t/75)². Del 75 al 100 % ya
  // están quietas, para que la forma final se alcance a ver antes de que la animación vuelva a empezar.
  const LLEGA = 75, memoCam = new Map();
  function claveDesde(n, m, desde, cual) {
    if (desde === 'papel') return { desde, cual: 0 };
    if (desde !== 'par' && desde !== 'atomo') return { desde: 'juntas', cual: 0 };
    if (desde === 'par' && m === 0) desde = 'atomo';
    const tot = desde === 'par' ? m : n;
    return { desde, cual: ((Math.round(+cual || 0) % tot) + tot) % tot };
  }
  function camino(n, m, desde, cual) {
    const eq = equilibrio(n, m), c = claveDesde(n, m, desde, cual), k = `${n},${m},${c.desde},${c.cual}`;
    if (memoCam.has(k)) return memoCam.get(k);
    const a = arranque(eq, c.desde, c.cual), r = relajar(a.dirs, m);
    // Se gira todo el camino para que termine orientado como la forma final de referencia (la cámara no salta entre un
    // caso y otro). Desde el papel no: ahí lo que importa es que el dibujo empiece de frente, en la hoja.
    const R = c.desde === 'papel' ? [[1, 0, 0], [0, 1, 0], [0, 0, 1]] : alinear(r.cuadros[r.cuadros.length - 1], eq.dirs, m);
    const raw = r.cuadros.map(fr => fr.map(u => aplicar(R, u)));
    const s = [0];
    for (let i = 1; i < raw.length; i++) s.push(s[i - 1] + raw[i].reduce((x, u, q) => x + Math.hypot(...resta(u, raw[i - 1][q])), 0));
    const S = s[s.length - 1] || 1, cuadros = [];
    let j = 0;
    for (let t = 0; t <= CUADROS; t++) {
      const meta = S * (1 - (1 - Math.min(1, t / LLEGA)) ** 2);
      while (j < raw.length - 2 && s[j + 1] < meta) j++;
      const f = s[j + 1] > s[j] ? Math.max(0, Math.min(1, (meta - s[j]) / (s[j + 1] - s[j]))) : 1;
      cuadros.push(raw[j].map((u, q) => norm([u[0] + f * (raw[j + 1][q][0] - u[0]), u[1] + f * (raw[j + 1][q][1] - u[1]), u[2] + f * (raw[j + 1][q][2] - u[2])])));
    }
    for (let t = LLEGA; t <= CUADROS; t++) cuadros[t] = raw[raw.length - 1];
    const out = { cuadros, empujada: a.empujada, desde: c.desde, cual: c.cual, pasos: r.pasos };
    memoCam.set(k, out);
    return out;
  }

  function estado(o) {
    const aj = ajustar(o.n, o.m), { n, m } = aj, eq = equilibrio(n, m);
    const cam = camino(n, m, o.desde, o.cual);
    const t = Math.max(0, Math.min(CUADROS, +o.t || 0)), i = Math.min(CUADROS - 1, Math.floor(t)), f = t - i;
    const A = cam.cuadros[i], B = cam.cuadros[i + 1];
    const dirs = A.map((u, q) => norm([u[0] + f * (B[q][0] - u[0]), u[1] + f * (B[q][1] - u[1]), u[2] + f * (B[q][2] - u[2])]));
    // Quieta: cada región a menos de 0,5° de donde termina su camino.
    const fin = cam.cuadros[CUADROS], mov = Math.max(...dirs.map((u, q) => grados(u, fin[q])));
    return { n, m, recorte: aj.recorte, t, pares: dirs.slice(0, m), enlaces: dirs.slice(m), menor: menorAngulo(dirs, m),
      final: eq.menor, ideal: eq.ideal, angulos: eq.angulos, regiones: eq.regiones, forma: eq.forma, AXE: eq.AXE, dominios: eq.dominios,
      quieto: mov < 0.5, empujada: cam.empujada, desde: cam.desde, cual: cam.cual };
  }

  return { K, W, valido, ajustar, energia, relajar, equilibrio, camino, estado, grados, angulosEnlace, N_MIN, N_MAX, M_MAX, CUADROS };
});
