/*
 * Óptica en el espacio (Mesa 3.0, 17 dic 2026): el cálculo de la mesa «La vela y sus imágenes» de
 * fisica.optica-geometrica (pieza fis-optica-3d). Sin DOM ni three.js (regla 1): la pieza solo dibuja lo que este módulo
 * calcula. Funciona en el navegador (window.Optica3D) y en Node.
 *
 * El modelo: óptica de rayos paraxial, con lentes y espejos delgados ideales.
 *   - Ecuación de espejos y lentes: 1/f = 1/dₒ + 1/dᵢ, aumento m = −dᵢ/dₒ. Convención de la unidad: dᵢ > 0 si la
 *     imagen es real (delante del espejo, o al otro lado de la lente); f > 0 si junta los rayos (cóncavo, convergente).
 *   - Espejo plano: dᵢ = −dₒ (detrás, a la misma distancia), m = 1.
 *   - Dos espejos planos en ángulo θ, con la vela en la bisectriz: las imágenes son las posiciones que se alcanzan
 *     reflejando una y otra vez (se buscan a lo ancho, sin la fórmula): salen 360°/θ − 1 cuando 360/θ es entero.
 *   - Pecera (refracción en una superficie plana): la moneda a dₒ bajo el agua se ve a dₒ · n_aire / n_agua (vista desde
 *     arriba, rayos casi verticales). Los rayos que dibuja la pieza se refractan con la ley de Snell exacta.
 *   - Cada rayo sale de la punta de la llama: los principales (paralelo, centro y foco, en el plano de la figura) y un
 *     cono de rayos hacia el borde de la lente o del espejo, fuera de ese plano: en 3D se ve que todos se juntan (o
 *     parecen salir) en el mismo punto, la punta de la imagen.
 *
 * Coordenadas en cm: x a lo largo del eje óptico (la vela a la izquierda, en x = −dₒ; el espejo o la lente en x = 0),
 * y hacia arriba (el eje en y = 0; la vela se apoya en él), z hacia quien mira. En la pecera, el agua tiene su
 * superficie en y = 0 y la moneda en (0, −dₒ, 0). En los dos espejos, la bisagra está en el origen y la vela en
 * (0, 0, dₒ).
 *
 * Funciones:
 *   CASOS, ORDEN                    los casos de la mesa: { elem, nombre, o, f } (o y f: con qué empieza el caso)
 *   imagen(elem, f, o) → { i, m, real, derecha, tam, enFoco }   f con signo (|f| y el elemento deciden el signo)
 *   fDe(elem, absF) → f con signo
 *   dosEspejos(th, o) → { n, imagenes: [{ ang, x, z, orden }], sectores: [grados] }
 *   escena({ caso, o, f, th }) → todo lo que dibuja la pieza (ver al final)
 *   avance(esc, t) → { s, formada, visibles } con t de 0 a 100 (% del camino de la luz; del 70 al 100, la luz ya llegó)
 *   texto(img) → 'real, invertida y más grande'
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Optica3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // 4/3, el índice del agua de toda la teoría de la unidad (segunda auditoría, 23 dic: con 1,33 la mesa leía 24,1 cm
  // donde la teoría y el reto dicen 3/4 de la hondura).
  const N_AGUA = 4 / 3;
  const H = 5;              // alto de la vela hasta la punta de la llama (cm)
  const A = 7;              // radio de la lente o del espejo (cm)
  const XMAX = 60, HMAX = 16;   // la imagen se dibuja si cabe: |x| ≤ 60 cm y |alto| ≤ 16 cm
  const CASOS = {
    plano: { elem: 'plano', nombre: 'Espejo plano', o: 15 },
    dos: { elem: 'dos', nombre: 'Dos espejos', o: 12, th: 60 },
    concavo: { elem: 'concavo', nombre: 'Espejo cóncavo', o: 25, f: 10 },
    maquillaje: { elem: 'concavo', nombre: 'Espejo de aumento', o: 6, f: 10 },
    // El retrovisor y la lente divergente no empiezan en dₒ = 2f: al pasar de ellos a una lente convergente o a un espejo
    // cóncavo, la mesa quedaba un instante con dₒ = 2f y daba por logrado el reto de la imagen del mismo tamaño.
    retrovisor: { elem: 'convexo', nombre: 'Retrovisor', o: 15, f: 10 },
    lupa: { elem: 'convergente', nombre: 'Lupa', o: 6, f: 10 },
    proyector: { elem: 'convergente', nombre: 'Proyector', o: 15, f: 10 },
    divergente: { elem: 'divergente', nombre: 'Lente divergente', o: 15, f: 10 },
    pecera: { elem: 'agua', nombre: 'Pecera', o: 32 },
  };
  const ORDEN = Object.keys(CASOS);
  const CURVOS = ['concavo', 'convexo', 'convergente', 'divergente'];
  const esLente = e => e === 'convergente' || e === 'divergente';
  const fDe = (elem, absF) => (elem === 'convexo' || elem === 'divergente' ? -1 : 1) * Math.abs(absF);

  function clasificar(i, m) {
    const tam = Math.abs(Math.abs(m) - 1) < 1e-9 ? 'igual' : Math.abs(m) > 1 ? 'mayor' : 'menor';
    return { i, m, real: i > 0, derecha: m > 0, tam, enFoco: false };
  }
  function imagen(elem, f, o) {
    if (elem === 'plano' || elem === 'dos') return clasificar(-o, 1);
    if (elem === 'agua') return clasificar(-o / N_AGUA, 1);
    if (Math.abs(o - f) < 1e-9) return { i: Infinity, m: Infinity, real: false, derecha: false, tam: 'mayor', enFoco: true };
    const i = 1 / (1 / f - 1 / o);
    return clasificar(i, -i / o);
  }
  const texto = g => (g.enFoco ? 'no se forma: los rayos salen paralelos'
    : `${g.real ? 'real' : 'virtual'}, ${g.derecha ? 'derecha' : 'invertida'} y ${g.tam === 'igual' ? 'del mismo tamaño' : g.tam === 'mayor' ? 'más grande' : 'más pequeña'}`);

  // ---------- Dos espejos: las imágenes, buscadas reflejando (sin la fórmula) ----------
  // Bisagra en el origen, espejos verticales en los ángulos ±θ/2 medidos desde +z hacia +x; la vela en el ángulo 0.
  // Reflejar en el espejo de ángulo α lleva el ángulo φ a 2α − φ; orden: cuántas reflexiones hacen falta para llegar.
  function dosEspejos(th, o) {
    const red = a => { let x = ((a % 360) + 360) % 360; if (x > 180) x -= 360; return Math.round(x * 1e6) / 1e6; };
    const vistos = new Map([[red(0), 0]]), cola = [0];
    while (cola.length) {
      const phi = cola.shift(), d = vistos.get(red(phi));
      for (const alfa of [th / 2, -th / 2]) {
        const nuevo = red(2 * alfa - phi);
        if (!vistos.has(nuevo)) { vistos.set(nuevo, d + 1); if (vistos.size < 400) cola.push(nuevo); }
      }
    }
    const imagenes = [...vistos].filter(([a]) => a !== 0).map(([ang, orden]) => ({ ang, orden, x: o * Math.sin(ang * Math.PI / 180), z: o * Math.cos(ang * Math.PI / 180) }))
      .sort((p, q) => p.orden - q.orden || p.ang - q.ang);
    // Las rectas que dividen la vuelta en cuñas de θ (los espejos y sus «espejos imagen»): una por cada θ/2 + kθ.
    const k = Math.round(360 / th), sectores = Number.isInteger(360 / th) ? Array.from({ length: k }, (_, q) => red(th / 2 + q * th)) : [th / 2, -th / 2];
    return { n: imagenes.length, imagenes, sectores };
  }

  // ---------- Vectores ----------
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const suma = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
  const largo = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const r4 = p => p.map(x => Math.round(x * 1e4) / 1e4);

  // Un rayo: luz = tramos por donde pasa la luz de verdad; virtual = la prolongación punteada hacia la imagen virtual.
  function rayo(tipo, puntos, virtual) {
    let l = 0;
    for (let k = 1; k < puntos.length; k++) l += largo(resta(puntos[k], puntos[k - 1]));
    return { tipo, luz: puntos.map(r4), virtual: virtual ? virtual.map(r4) : null, largo: l };
  }

  // Lente o espejo curvo. El rayo sale de P (punta de la llama) hacia Q, en el plano del elemento (la lente en x = 0;
  // el espejo, en su casquete: x = −r²/(4f)). Después va hacia la imagen P' (real) o se aleja de ella (virtual).
  function curvo(elem, f, o) {
    const g = imagen(elem, f, o), lente = esLente(elem);
    const P = [-o, H, 0];
    const xi = g.enFoco ? null : (lente ? g.i : -g.i), Pi = g.enFoco ? null : [xi, g.m * H, 0];
    const xQ = (y, z) => (lente ? 0 : -(y * y + z * z) / (4 * f));
    // Hasta dónde se dibuja la luz que sale: 6 cm más allá de una imagen real; 14 cm del elemento si diverge.
    const X_FIN = g.real ? (lente ? Math.min(65, xi + 6) : -Math.min(65, -xi + 6)) : (lente ? 14 : -14);
    // Dirección de salida desde Q (unitaria) y hasta dónde llega.
    function salida(Q) {
      let D;
      if (g.enFoco) D = unit(lente ? [o, -H, 0] : [-o, -H, 0]);     // paralelos al rayo del centro
      else D = unit(g.real ? resta(Pi, Q) : resta(Q, Pi));
      let L = Math.abs(D[0]) > 1e-6 ? (X_FIN - Q[0]) / D[0] : 20;
      if (g.real && !g.enFoco) L = Math.max(L, largo(resta(Pi, Q)) + 4);
      return suma(Q, D, Math.max(6, Math.min(g.enFoco ? 30 : 80, L)));
    }
    const rayos = [];
    const agregar = (tipo, y, z) => {
      const Q = [xQ(y, z), y, z];
      rayos.push(rayo(tipo, [P, Q, salida(Q)], g.real || g.enFoco ? null : [Q, Pi]));
    };
    agregar('paralelo', H, 0);
    agregar('centro', 0, 0);
    if (!g.enFoco) {
      // Rayo por el foco: el que llega pasando por F (o apuntando a él) sale paralelo al eje.
      const yq = -H * f / (o - f);
      if (Math.abs(yq) <= A * 1.05) agregar('foco', yq, 0);
    }
    // El cono, fuera del plano de la figura: cuatro rayos hacia el borde.
    for (const a of [50, 130, 230, 310]) agregar('cono', 0.8 * A * Math.cos(a * Math.PI / 180), 0.8 * A * Math.sin(a * Math.PI / 180));
    // El ojo que mira una imagen virtual: recibe el rayo que pasa por la lente (o rebota en el espejo) 3 cm sobre el
    // eje, 12 cm más allá. Ese rayo también parece salir de P'.
    let ojo = null;
    if (!g.enFoco && !g.real) {
      const Q = [xQ(3, 0), 3, 0];
      ojo = suma(Q, unit(resta(Q, Pi)), 12);
      rayos.push(rayo('ojo', [P, Q, ojo], [Q, Pi]));
    }
    const focos = lente ? [-Math.abs(f), Math.abs(f)].map(x => [x, 0, 0]) : [[-f, 0, 0]];
    return { g, P, Pi, rayos, focos, ojo };
  }

  function escena(v) {
    const caso = CASOS[v.caso] ? v.caso : 'plano', c = CASOS[caso], elem = c.elem, o = v.o;
    const f = CURVOS.includes(elem) ? fDe(elem, v.f) : null;
    const g = imagen(elem, f, o);
    const e = { caso, elem, nombre: c.nombre, o, f, h: H, apertura: A, img: g, texto: texto(g), rayos: [], focos: [], ojo: null, pantalla: null, imagenes: null };
    if (CURVOS.includes(elem)) {
      const k = curvo(elem, f, o);
      Object.assign(e, { rayos: k.rayos, focos: k.focos.map(r4), objeto: [-o, 0, 0], punta: k.P });
      if (!g.enFoco) {
        const xi = esLente(elem) ? g.i : -g.i;
        e.imagenEn = [xi, 0, 0]; e.altoImg = g.m * H;
        e.cabe = Math.abs(xi) <= XMAX + 1e-6 && Math.abs(g.m * H) <= HMAX + 1e-6;
        if (g.real && e.cabe && esLente(elem)) e.pantalla = [xi, 0, 0];   // la pantalla, solo tras una lente (frente a un espejo taparía la luz)
        if (!g.real && e.cabe && k.ojo) e.ojo = r4(k.ojo);
      } else e.cabe = false;
    } else if (elem === 'plano') {
      const P = [-o, H, 0], Pi = [o, H, 0], E = [-Math.max(5, o * 0.45), H + 4, -9];
      e.objeto = [-o, 0, 0]; e.punta = P; e.imagenEn = [o, 0, 0]; e.altoImg = H; e.cabe = true; e.ojo = r4(E);
      // Tres rayos al ojo (por el centro y los bordes de la pupila) y dos que van a otros lados: todos parecen salir de P'.
      for (const [dy, dz, tipo] of [[0, 0, 'ojo'], [0.7, 0, 'ojo'], [-0.7, 0, 'ojo'], [-4, -6, 'cono'], [3, -9, 'cono']]) {
        const meta = suma(E, [0, dy, dz]), D = resta(meta, Pi), s = -Pi[0] / D[0], Q = suma(Pi, D, s);
        const fin = tipo === 'ojo' ? meta : suma(Q, unit(resta(Q, Pi)), 18);
        e.rayos.push(rayo(tipo, [P, Q, fin], [Q, Pi]));
      }
    } else if (elem === 'dos') {
      const th = v.th || c.th, k = dosEspejos(th, o);
      Object.assign(e, { th, objeto: [0, 0, o], punta: [0, H, o], imagenes: k.imagenes.map(x => Object.assign({}, x, { x: r4([x.x])[0], z: r4([x.z])[0] })), n: k.n, sectores: k.sectores, cabe: true });
    } else {
      // Pecera: la moneda en el fondo; cuatro rayos en cono (14° desde la vertical) que se refractan al salir al aire.
      const P = [0, -o, 0], ap = -o / N_AGUA, al = 14 * Math.PI / 180, be = Math.asin(N_AGUA * Math.sin(al));
      e.objeto = P; e.punta = P; e.imagenEn = [0, ap, 0]; e.altoImg = 0; e.cabe = true; e.ojo = [0, 16, 0];
      for (let q = 0; q < 4; q++) {
        const az = q * Math.PI / 2 + Math.PI / 4, r = o * Math.tan(al), u = [Math.cos(az), 0, Math.sin(az)];
        const Q = [r * u[0], 0, r * u[2]], D = [Math.sin(be) * u[0], Math.cos(be), Math.sin(be) * u[2]];
        const corte = [0, -r / Math.tan(be), 0];     // donde la prolongación hacia abajo corta la vertical de la moneda
        e.rayos.push(rayo('agua', [P, Q, suma(Q, D, 14)], [Q, corte]));
      }
      e.rayos.push(rayo('agua', [P, [0, 0, 0], [0, 14, 0]], null));
      e.refractado = be * 180 / Math.PI;
    }
    // Hasta dónde viaja la luz (Lmax) y cuándo se forma la imagen (llegada): real, al llegar a P'; virtual, al salir
    // del elemento (desde ahí los rayos ya «parecen salir» de la imagen).
    e.Lmax = Math.max(1, ...e.rayos.map(r => r.largo));
    if (e.rayos.length) {
      e.llegada = Math.max(...e.rayos.filter(r => r.tipo !== 'cono').map(r => {
        const [P0, Q] = r.luz, lq = largo(resta(Q, P0));
        return g.real && !g.enFoco && e.imagenEn ? lq + largo(resta([e.imagenEn[0], e.altoImg, 0], Q)) : lq;
      }));
      e.llegada = Math.min(e.llegada, e.Lmax);
    } else e.llegada = 0;
    return e;
  }

  // La luz avanza durante el 70 % de t; después la imagen queda formada. En los dos espejos, cada imagen aparece cuando
  // le toca según cuántas reflexiones lleva (las de una reflexión primero).
  function avance(e, t) {
    const k = Math.max(0, Math.min(1, t / 70)), s = k * e.Lmax;
    const formada = e.rayos.length ? s >= e.llegada - 1e-9 : t >= 70 - 1e-9;
    let visibles = null;
    if (e.imagenes) { const om = Math.max(1, ...e.imagenes.map(x => x.orden)); visibles = e.imagenes.map(x => t >= 10 + 60 * (x.orden - 1) / om - 1e-9); }
    return { s, formada, visibles };
  }

  // Encuadre de un caso con sus valores de partida: el centro y el tamaño (cm) de lo que importa ver (vela, elemento,
  // imagen, ojo, focos, la mesa). La pieza lo usa para centrar la cámara; no cambia al mover dₒ dentro del caso.
  const MESA = { curvo: -18, plano: 0, dos: 0, agua: -44 };
  const mesaDe = elem => (CURVOS.includes(elem) ? MESA.curvo : MESA[elem]);
  function encuadre(caso) {
    const c = CASOS[caso], e = escena({ caso, o: c.o, f: c.f || 10, th: c.th });
    const pts = [e.objeto, e.punta, [0, A, 0], [0, -A, 0], [0, mesaDe(e.elem), 0]];
    if (e.cabe && e.imagenEn) pts.push(e.imagenEn, [e.imagenEn[0], e.altoImg, 0]);
    if (e.ojo) pts.push(e.ojo);
    if (e.pantalla) pts.push([e.pantalla[0] + 3, 0, 0]);
    for (const F of e.focos) pts.push(F);
    if (e.imagenes) for (const im of e.imagenes) pts.push([im.x, 0, im.z], [im.x, H, im.z]);
    if (e.elem === 'agua') pts.push([-20, 0, 0], [20, 0, 0], [0, 20, 0]);
    const lo = [0, 1, 2].map(k => Math.min(...pts.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max(...pts.map(p => p[k])));
    return { centro: lo.map((x, k) => (x + hi[k]) / 2), tam: hi.map((x, k) => x - lo[k]), mesa: mesaDe(e.elem) };
  }

  return { N_AGUA, MESA, mesaDe, encuadre, H, A, XMAX, HMAX, CASOS, ORDEN, CURVOS, esLente, fDe, imagen, texto, dosEspejos, escena, avance };
});
