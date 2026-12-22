/*
 * Escenas 3D de vectores en el espacio (Mesa 6, 17 dic 2026; docs/3d.md): convierten los valores de la mesa «Cinco
 * flechas en el espacio» de fisica.vectores en lo que dibuja la pieza «fis-vectores-3d» y en lo que miden su lectura y
 * sus retos. Toda la matemática sale del motor de la plantilla (plantillas/vectores/motor.js, window.MotorVectores):
 * suma (método del polígono), caja y cubo, escalar, anguloEntre, vectorial y proyeccion. Lo único propio de aquí es la
 * línea de tiempo de la animación (cuándo llega cada flecha) y la escala de la escena. Sin DOM: funciona en el
 * navegador (window.Vectores3D) y en Node.
 *
 *   CASOS    los cinco casos: nombre, unidad, las flechas A, B y C (componentes x, y, z), el método de la suma
 *            ('cadena': cabeza con cola desde el inicio; 'concurrente': salen del mismo punto y sus copias se deslizan
 *            hasta formar el polígono; 'diagrama': salen de un punto y sus copias arman el polígono a un costado;
 *            'paralelogramo': dos fuerzas en un punto), la escala y el encuadre. productos: false en los lugares de
 *            fuerzas (poste y sogas): ahí «productos» muestra solo el ángulo θ entre A⃗ y B⃗.
 *   escena({ caso, mirar, t })
 *     caso    'salon' | 'dron' | 'poste' | 'fuerzas' | 'cubo'
 *     mirar   'suma' (polígono o paralelogramo) | 'caja' (las componentes de R⃗ en su caja) | 'productos' (A⃗ · B⃗ y A⃗ × B⃗)
 *     t       tiempo en pantalla (s): las flechas llegan una por una y al final se forma R⃗ (o la sombra, el
 *             paralelogramo y A⃗ × B⃗).
 *   → { datos, medidas }
 *     medidas = { R: [x, y, z], modR, llegaron, total, parcial: [x, y, z], modParcial, completa, punto, theta, cruz,
 *                 area, sombra, fase, unidad }
 *
 * Coordenadas de física, z hacia arriba, x al este, y al norte (hacia el fondo). La pieza las pasa a three.js. Todo
 * punto de datos ya está en unidades de escena y centrado (el centro del caso queda en el origen).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/vectores/motor.js') : () => root.MotorVectores;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Vectores3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const T0 = 0.4, DUR = 1.0, PASO = 1.4, DUR_R = 0.8;   // s: cuándo empieza, cuánto tarda cada flecha, cada cuánto llega otra
  const COLOR = ['c-o', 'c-i', 'c-d'];                  // A, B y C: los colores de la unidad (primero, segundo, tercero)
  const NOMBRE = ['A', 'B', 'C'];
  const T = 500;                                       // N, tensión de cada cable del poste
  // Cables del poste: de la punta (8 m) a anclas a 6 m del pie, a 120° entre sí (el cable mide 10 m: 6, 8, 10).
  const ANCLA = [-90, 30, 150].map(g => [6 * Math.cos(g * Math.PI / 180), 6 * Math.sin(g * Math.PI / 180)]);
  const cable = ([x, y]) => [T * x / 10, T * y / 10, -T * 8 / 10];
  const CASOS = {
    salon: { nombre: 'La diagonal del salón', unidad: 'm', metodo: 'cadena', k: 0.36,
      vectores: [[7.5, 0, 0], [0, 5, 0], [0, 0, 3]],
      escenario: { tipo: 'salon', largo: 7.5, ancho: 5, alto: 3 }, origen: [0, 0, 0], marco: [[-0.2, -0.6, 0], [7.7, 5.2, 3]],
      vista: { giro: -28, inclinacion: 20 } },
    dron: { nombre: 'El vuelo del dron', unidad: 'm', metodo: 'cadena', k: 0.055,
      vectores: [[40, 30, 0], [20, 0, 0], [0, 0, 20]],
      escenario: { tipo: 'dron', altura0: 6 }, origen: [0, 0, 6], origenProductos: [0, 0, 28], marco: [[-10, -10, 0], [80, 46, 8]], acerca: 0.86, mira: [0, 0, -9],
      vista: { giro: -18, inclinacion: 32 }, vistaProductos: { giro: -12, inclinacion: 30 } },
    // El poste: las fuerzas salen de la punta, a su propia escala y un poco por encima de cada cable; el polígono se arma
    // al costado del poste (lado: dónde, en unidades de escena) y R⃗ baja desde ahí, entera, hasta la vereda.
    poste: { nombre: 'El poste con tres cables', unidad: 'N', metodo: 'diagrama', k: 1 / 250, productos: false,
      vectores: ANCLA.map(cable), lado: [1.5, -0.8], aparte: 0.2,
      escenario: { tipo: 'poste', alto: 8, anclas: ANCLA, escala: 0.5 }, origen: [0, 0, 8], marco: [[-3, -3, 0], [3, 3, 8.4]],
      vista: { giro: -8, inclinacion: 36 }, vistaProductos: { giro: -60, inclinacion: 18 } },
    fuerzas: { nombre: 'Dos fuerzas a 60°', unidad: 'N', metodo: 'paralelogramo', k: 1 / 25, productos: false,
      vectores: [[50, 0, 0], [15, 15 * Math.sqrt(3), 0]],
      // acerca: la cámara un poco más cerca; con el encuadre común las flechas quedaban chicas y sus cuatro rótulos se pisaban.
      escenario: { tipo: 'fuerzas', soga: 3.1, escala: 1 }, origen: [0, 0, 0.62], marco: [[-0.4, -0.4, 0], [3.3, 2.9, 1.1]], acerca: 0.76,
      vista: { giro: -14, inclinacion: 38 } },
    cubo: { nombre: 'Tres diagonales en un cubo', unidad: 'm', metodo: 'concurrente', k: 0.8, arista: 2,
      pares: [['A', 'F'], ['A', 'C'], ['A', 'H']],
      escenario: { tipo: 'cubo', arista: 2 }, origen: [0, 0, 0], marco: [[0, 0, 0], [2, 2, 2]],
      vista: { giro: -44, inclinacion: 20 } },
  };
  const ORDEN = ['salon', 'dron', 'poste', 'fuerzas', 'cubo'];
  const MIRAR = ['suma', 'caja', 'productos'];

  const f = (x, d = 2) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ',');
  };
  // Miles con espacio (1 299, 115 000), como Kit.formatear.
  const fm = (x, d = 2) => {
    const s = f(x, d), [e, dec] = s.split(','), neg = e.startsWith('−'), dig = neg ? e.slice(1) : e;
    const con = dig.length > 3 ? dig.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : dig;
    return (neg ? '−' : '') + con + (dec ? `,${dec}` : '');
  };
  const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const largo = a => Math.hypot(a[0], a[1], a[2]);
  const avance = (t, ini, dur) => Math.max(0, Math.min(1, (t - ini) / dur + 1e-9));   // el 1e-9: un t de la grilla (2,8) llega entero
  const suave = x => x * x * (3 - 2 * x);                // llega frenando (la curva no cambia dónde termina)
  const limpio = v => v.map(x => (Math.abs(x) < 1e-9 ? 0 : x));

  // Las flechas del caso, del motor: el cubo, con sumaSolido (final menos inicio en el cubo de la plantilla).
  function vectoresDe(c) {
    const V = motor();
    if (c.pares) return V.sumaSolido(V.cubo(c.arista), c.pares).vectores.map(v => [v.x, v.y, v.z]);
    return c.vectores.map(v => v.slice());
  }

  function escena(o) {
    const c = CASOS[o.caso];
    if (!c) throw new Error(`caso desconocido: ${o.caso}`);
    const mirar = MIRAR.includes(o.mirar) ? o.mirar : 'suma';
    const t = Math.max(0, Number(o.t) || 0);
    const V = motor(), vs = vectoresDe(c), n = vs.length, u = c.unidad;
    // R por el método del polígono: el motor suma x e y (suma); z se suma igual, componente por componente.
    const Rm = V.suma(vs.map(v => ({ x: v[0], y: v[1] })));
    const R = limpio([Rm.x, Rm.y, vs.reduce((s, v) => s + v[2], 0)]);
    const modR = largo(R);
    const A = vs[0], B = vs[1];
    const punto = V.escalar(A, B), cruzM = V.vectorial(A, B), cruz = limpio([cruzM.x, cruzM.y, cruzM.z]), area = cruzM.modulo;
    const theta = V.anguloEntre(A, B), pr = V.proyeccion(B, A);
    // En «productos», el dron dibuja A⃗ y B⃗ desde más alto: A⃗ × B⃗ apunta hacia abajo y no debe meterse bajo la plaza.
    const k = c.k, O = ((mirar === 'productos' && c.origenProductos) || c.origen).map(x => x * (c.escenario.escala || c.k));
    const P = v => suma(O, por(v, k));                    // punta de una flecha física puesta desde el origen
    // Dónde se arma el polígono y nace R⃗ (en unidades del caso): en el origen, salvo el poste, que lo arma a su costado
    // y deja que R⃗ termine justo sobre la vereda.
    const base = c.lado ? [c.lado[0] / k, c.lado[1] / k, (modR * k + 0.03 - O[2]) / k] : [0, 0, 0];
    const productos = c.productos !== false;

    // El ángulo θ entre A⃗ y B⃗ (arco de 16 tramos, a un tercio de la más corta).
    function arcoEntre(a0, b0) {
      const ra = Math.max(Math.min(largo(a0), largo(b0)) * 0.32, 0.5 / k), ua = por(a0, 1 / largo(a0));
      const w = suma(b0, por(ua, -V.escalar(b0, ua))), uw = largo(w) > 1e-9 ? por(w, 1 / largo(w)) : [0, 0, 0];
      const th = theta * Math.PI / 180, pts = [];
      for (let j = 0; j <= 16; j++) { const g = th * j / 16; pts.push(P(suma(por(ua, ra * Math.cos(g)), por(uw, ra * Math.sin(g))))); }
      return { puntos: pts, rotulo: `θ = ${fm(theta, theta % 1 ? 1 : 0)}°` };
    }
    const flechas = [], trazos = [];
    let puntaCruz = null, cara = null, arco = null, movil = null, llegaron = 0, parcial = [0, 0, 0], completa = false, fase = '';
    const flecha = (id, color, de, a, o2 = {}) => flechas.push(Object.assign({ id, color, de, a }, o2));
    const dd = x => (Math.abs(x) >= 100 ? 0 : Math.abs(x) >= 10 ? 1 : 2);   // decimales de un rótulo: 1 299, 67,1, 2,83
    const rot = (nombre, v) => `${nombre} = ${fm(largo(v), dd(largo(v)))} ${u}`;
    let tR;
    if (mirar === 'suma' || mirar === 'caja') {
      // Las flechas que se suman: en «caja», las tres componentes de R (las que no son cero), cabeza con cola.
      const comps = mirar === 'caja' ? [0, 1, 2].filter(j => Math.abs(R[j]) > 1e-9) : null;
      const lista = comps
        ? comps.map(j => ({ v: [0, 1, 2].map(q => (q === j ? R[j] : 0)), color: 'c-f', nombre: 'xyz'[j], comp: R[j], fina: true }))
        : vs.map((v, j) => ({ v, color: COLOR[j], nombre: NOMBRE[j] }));
      const metodo = comps ? 'cadena' : c.metodo;
      const m = lista.length;
      let cola = base.slice();
      if (metodo === 'cadena') {
        lista.forEach((x, j) => {
          const s = suave(avance(t, T0 + j * PASO, DUR));
          if (s >= 1) { llegaron++; parcial = suma(parcial, x.v); }
          flecha(x.nombre, x.color, P(cola), P(suma(cola, por(x.v, s))), {
            rotulo: comps ? `${x.nombre}: ${fm(x.comp, 2)} ${u}` : rot(x.nombre, x.v), visible: s > 0, grosor: x.fina ? 0.8 : 1,
            // En el dron, R⃗ pasa por delante y por encima de A⃗: su rótulo va del lado de atrás, donde no lo tapa.
            rotuloAtras: !comps && j === 0 && c.escenario.tipo === 'dron' });
          if (s > 0 && c.escenario.tipo === 'dron') movil = P(suma(cola, por(x.v, s)));   // el dron va en la punta de la flecha que crece
          cola = suma(cola, x.v);
        });
        tR = T0 + m * PASO;
      } else if (metodo === 'concurrente') {
        // Las originales, desde el mismo punto; sus copias (sin rótulo) se deslizan hasta quedar cabeza con cola.
        lista.forEach((x, j) => flecha(x.nombre, x.color, P([0, 0, 0]), P(x.v), { rotulo: rot(x.nombre, x.v), visible: true }));
        llegaron = 1; parcial = lista[0].v.slice();
        lista.slice(1).forEach((x, j) => {
          const s = suave(avance(t, T0 + j * PASO, DUR));
          const destino = lista.slice(0, j + 1).reduce((a, y) => suma(a, y.v), [0, 0, 0]);
          const de = por(destino, s);
          flecha(`${x.nombre}2`, x.color, P(de), P(suma(de, x.v)), { copia: true, visible: s > 0 });
          if (s >= 1) { llegaron++; parcial = suma(parcial, x.v); }
        });
        tR = T0 + (m - 1) * PASO;
      } else if (metodo === 'diagrama') {
        // Cada fuerza sale de la punta, un poco por encima de su cable (aparte, en escena), para que no se confundan; su
        // copia viaja al costado y queda cabeza con cola con las anteriores.
        lista.forEach((x, j) => {
          const vu = por(x.v, 1 / largo(x.v)), w = suma([0, 0, 1], por(vu, -vu[2])), sube = por(w, c.aparte / k / largo(w));
          flecha(x.nombre, x.color, P(sube), P(suma(sube, x.v)), { rotulo: rot(x.nombre, x.v), visible: true, grosor: 1.4 });
          const s = suave(avance(t, T0 + j * PASO, DUR));
          const destino = lista.slice(0, j).reduce((a, y) => suma(a, y.v), base);
          const de = suma(por(sube, 1 - s), por(destino, s));
          flecha(`${x.nombre}2`, x.color, P(de), P(suma(de, x.v)), { copia: true, visible: s > 0 });
          if (s >= 1) { llegaron++; parcial = suma(parcial, x.v); }
        });
        tR = T0 + m * PASO;
      } else {
        // Paralelogramo: cada fuerza se copia sobre la punta de la otra, a la vez.
        lista.forEach(x => flecha(x.nombre, x.color, P([0, 0, 0]), P(x.v), { rotulo: rot(x.nombre, x.v), visible: true }));
        const s = suave(avance(t, T0, DUR + 0.2));
        flecha('B2', lista[1].color, P(por(lista[0].v, s)), P(suma(por(lista[0].v, s), lista[1].v)), { copia: true, visible: s > 0 });
        flecha('A2', lista[0].color, P(por(lista[1].v, s)), P(suma(por(lista[1].v, s), lista[0].v)), { copia: true, visible: s > 0 });
        llegaron = s >= 1 ? 2 : 1; parcial = s >= 1 ? suma(lista[0].v, lista[1].v) : lista[0].v.slice();
        arco = arcoEntre(A, B);
        tR = T0 + DUR + 0.6;
      }
      const sR = suave(avance(t, tR, DUR_R));
      completa = sR >= 1;
      flecha('R', 'c-f', P(base), P(suma(base, por(R, sR))), { rotulo: `R = ${fm(modR, 2)} ${u}`, visible: sR > 0, grosor: 1.3, rotuloVisible: completa, late: completa,
        destello: avance(t, tR + DUR_R, 0.5) });
      if (c.escenario.tipo === 'dron' && mirar === 'caja') movil = P(R);
      if (c.escenario.tipo === 'dron' && !movil) movil = P([0, 0, 0]);
      if (mirar === 'caja') {
        // La caja de R: sus 12 aristas (las de largo cero no se dibujan), de a poco mientras llegan las componentes.
        const alfa = avance(t, T0, m * PASO);
        const X = [0, R[0]], Y = [0, R[1]], Z = [0, R[2]];
        const esq = (a, b, cc) => P(suma(base, [X[a], Y[b], Z[cc]]));
        const ar = [];
        for (const b of [0, 1]) for (const cc of [0, 1]) ar.push([esq(0, b, cc), esq(1, b, cc), R[0]]);
        for (const a of [0, 1]) for (const cc of [0, 1]) ar.push([esq(a, 0, cc), esq(a, 1, cc), R[1]]);
        for (const a of [0, 1]) for (const b of [0, 1]) ar.push([esq(a, b, 0), esq(a, b, 1), R[2]]);
        ar.forEach(([p, q, l]) => trazos.push({ puntos: [p, q], color: 'tinta', alfa: Math.abs(l) > 1e-9 ? alfa : 0 }));
      }
      fase = completa ? 'R' : `${llegaron}`;
    } else if (!productos) {
      // Fuerzas reales sobre un cuerpo (el poste, el cajón): aquí solo se mira el ángulo entre A⃗ y B⃗. El área de un
      // paralelogramo de fuerzas, en N², no se mide en ninguna parte; los productos quedan para los lugares geométricos.
      flecha('A', COLOR[0], P([0, 0, 0]), P(A), { rotulo: 'A⃗', visible: true });
      flecha('B', COLOR[1], P([0, 0, 0]), P(B), { rotulo: 'B⃗', visible: true });
      arco = arcoEntre(A, B);
      llegaron = n; parcial = R.slice(); completa = true; fase = 'angulo';
    } else {
      // Productos: A⃗ y B⃗ desde el mismo punto; cae la sombra de B⃗ sobre A⃗, se pinta el paralelogramo y sale A⃗ × B⃗.
      flecha('A', COLOR[0], P([0, 0, 0]), P(A), { rotulo: 'A⃗', visible: true });
      flecha('B', COLOR[1], P([0, 0, 0]), P(B), { rotulo: 'B⃗', visible: true });
      const sS = suave(avance(t, T0, DUR)), sC = suave(avance(t, T0 + PASO, DUR)), sX = suave(avance(t, T0 + 2 * PASO, DUR));
      const pie = [pr.vector.x, pr.vector.y, pr.vector.z];
      // La sombra: una guía cae desde la punta de B⃗ hasta A⃗ y el tramo de sombra crece sobre A⃗ (color de B⃗).
      const caida = suma(B, por(suma(pie, por(B, -1)), sS));
      trazos.push({ puntos: [P(B), P(caida)], color: 'c-i', alfa: sS > 0 ? 1 : 0 });
      flecha('sombra', 'c-i', P([0, 0, 0]), P(por(pie, sS)), { visible: sS > 0 && largo(pie) > 1e-9, grosor: 0.6, sinPunta: true });
      // (Sin rótulo: junto al origen ya están θ, A⃗, B⃗ y A⃗ × B⃗; la sombra se lee en el alt y en A⃗ · B⃗ = A · B cos θ.)
      cara = { puntos: [P([0, 0, 0]), P(A), P(suma(A, B)), P(B)], alfa: 0.3 * sC, rotulo: `área = ${fm(area, dd(area))} ${u}²`, rotuloVisible: sC >= 1 && area > 1e-9 };
      trazos.push({ puntos: [P(A), P(suma(A, B))], color: 'c-f', alfa: sC }, { puntos: [P(B), P(suma(A, B))], color: 'c-f', alfa: sC });
      // A⃗ × B⃗: perpendicular a las dos, con el largo del área (escala propia: la más larga del caso).
      const kx = area > 1e-9 ? Math.min(largo(A), largo(B)) * 1.1 / area : 0;
      completa = sX >= 1;
      puntaCruz = P(por(cruz, kx));
      flecha('AxB', 'c-f', P([0, 0, 0]), P(por(cruz, kx * sX)), { visible: sX > 0 && area > 1e-9, grosor: 1.2, rotulo: 'A⃗ × B⃗', rotuloVisible: completa, late: completa,
        destello: avance(t, T0 + 2 * PASO + DUR, 0.5) });
      arco = arcoEntre(A, B);
      if (c.escenario.tipo === 'dron') movil = P([0, 0, 0]);
      llegaron = n; parcial = R.slice();
      fase = completa ? 'cruz' : sC >= 1 ? 'cara' : sS >= 1 ? 'sombra' : 'inicio';
    }

    // Centro y encuadre: el medio de todo lo que se dibuja al final de la animación (las flechas, sus copias, la cara y el
    // escenario principal), para que la cámara lo mire entero. No depende de t: la escena no salta mientras se anima.
    const ke = c.escenario.escala || c.k;
    const caja = [P([0, 0, 0])].concat(mirar === 'productos' ? [] : c.marco.map(p => por(p, ke)));
    if (mirar === 'productos') caja.push(P(A), P(B), ...(productos ? [P(suma(A, B)), puntaCruz] : []));
    else {
      caja.push(P(base), P(suma(base, R)), ...vs.map(P));
      vs.reduce((a, v) => { const b = suma(a, v); caja.push(P(b)); return b; }, base);
    }
    const mn = [0, 1, 2].map(j => Math.min(...caja.map(p => p[j]))), mx = [0, 1, 2].map(j => Math.max(...caja.map(p => p[j])));
    // mira: un ajuste del punto al que apunta la cámara (en metros del caso), para que no sobre cielo arriba.
    const centro = mn.map((x, j) => (x + mx[j]) / 2 + (mirar !== 'productos' && c.mira ? c.mira[j] * ke : 0));
    const distancia = Math.max(6.2, (mirar === 'productos' ? 4.2 : 3.5 * (c.acerca || 1)) * Math.hypot(...mx.map((x, j) => (x - mn[j]) / 2)));
    const mueve = p => [p[0] - centro[0], p[1] - centro[1], p[2] - centro[2]];
    flechas.forEach(fl => { fl.de = mueve(fl.de); fl.a = mueve(fl.a); });
    trazos.forEach(tr => { tr.puntos = tr.puntos.map(mueve); });
    if (cara) cara.puntos = cara.puntos.map(mueve);
    if (arco) arco.puntos = arco.puntos.map(mueve);
    if (movil) movil = mueve(movil);

    const esc = Object.assign({}, c.escenario, { k: c.escenario.escala || c.k, centro, origen: mueve(O) });
    const datos = {
      escena: o.caso, mirar, escenario: esc, flechas, trazos, cara, arco, movil,
      vista: (mirar === 'productos' && c.vistaProductos) || c.vista, distancia, unidad: u,
    };
    const medidas = {
      R, modR, llegaron, total: n, parcial, modParcial: largo(parcial), completa, punto, theta, cruz, area,
      sombra: pr.escalar, fase, unidad: u, productos,
    };
    datos.alt = altDe(c, mirar, medidas, vs);
    return { datos, medidas, caso: o.caso, nombre: c.nombre };
  }

  function altDe(c, mirar, m, vs) {
    const u = c.unidad, lis = vs.map((v, j) => `${NOMBRE[j]} = ${fm(largo(v), 2)} ${u}`).join(', ');
    if (mirar === 'productos' && !m.productos) {
      return `${c.nombre}: A⃗ y B⃗ forman ${fm(m.theta, 1)}°. Son fuerzas sobre un cuerpo: aquí se mira solo el ángulo entre ellas.`;
    }
    if (mirar === 'productos') {
      return `${c.nombre}: A⃗ y B⃗ forman ${fm(m.theta, 1)}°. A⃗ · B⃗ = ${fm(m.punto, 2)}; A⃗ × B⃗ mide ${fm(m.area, 2)}, `
        + `el área de su paralelogramo, y es perpendicular a las dos.`;
    }
    if (mirar === 'caja') {
      return `${c.nombre}: R⃗ tiene componentes ${m.R.map(x => fm(x, 2)).join(', ')} ${u}; su largo, la diagonal de su caja, `
        + `es √(${m.R.map(x => (x < 0 ? `(${fm(x, 2)})²` : `${fm(x, 2)}²`)).join(' + ')}) = ${fm(m.modR, 2)} ${u}.`;
    }
    return `${c.nombre}: ${lis}. Puestas cabeza con cola, su resultante R⃗ mide ${fm(m.modR, 2)} ${u}.`;
  }

  return { CASOS, ORDEN, MIRAR, escena, f, fm, T0, PASO, DUR, DUR_R };
});
