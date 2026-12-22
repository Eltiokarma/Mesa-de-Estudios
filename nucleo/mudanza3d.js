/*
 * Dos giros seguidos en objetos con volumen (Mesa 8, 22 dic 2026; docs/3d.md): calcula y ubica lo que dibuja la pieza
 * «trig-mudanza-3d» y lo que miden la lectura y los retos de la mesa «Dos giros con volumen»
 * (trigonometria.arcos-compuestos). Sin DOM.
 *
 *   escena({ caso, lado, a, b }) → { caso, lado, x, partes: [p, q], medida, tope, cabe, unidad, datos }
 *     a, b   el primer giro α y el segundo giro β, en grados; x = α + β
 *     lado   'frente' | 'costado': cómo se coloca el objeto
 *     caso   'volquete'  uno de juguete en una tabla inclinada α, con la tolva de 20 cm levantada β más. Medida: altura de la
 *                        punta de la tolva sobre su bisagra. De frente a la subida, los giros están en el mismo plano:
 *                        20 sen(α + β). De costado, en planos perpendiculares: 20 sen β cos α.
 *            'robot'     brazo de 80 cm levantado α y antebrazo de 60 cm. Medida: altura de la pinza sobre el hombro.
 *                        De frente el codo sigue subiendo: 80 sen α + 60 sen(α + β). De costado el codo dobla hacia el lado,
 *                        en el plano del brazo inclinado y la horizontal: 80 sen α + 60 cos β sen α.
 *            'ropero'    de 2,1 m de alto, 1,2 m de ancho y 0,6 m de fondo, que se para girando sobre una arista; techo
 *                        a 2,3 m. Altura de su esquina: 2,1 sen x + d cos x, con d = 0,6 (de frente: echado sobre su
 *                        espalda) o d = 1,2 (echado sobre su costado).
 *            'sofa'      de 2 m de largo, 0,9 m de fondo y 0,8 m de alto, que gira sobre el piso de un pasadizo de 1,5 m.
 *                        Ancho ocupado: 2 sen x + 0,9 cos x sobre sus patas; 0,9 sen x + 0,8 cos x parado en su costado.
 *
 * La medida se calcula con las razones y también se lee de los puntos ya ubicados (la prueba compara las dos).
 * datos.cuerpos: [{ id, tipo: 'caja' | 'cil' | 'esf' | 'pano' | 'arco', en, ejes: [x, y, z], tam, mat | color, opaco, oculto }].
 * El 'pano' mira hacia su eje z y por detrás no se ve (paredes). El 'arco' va de su eje x hacia su eje y; su radio es
 * tam[0] y su abertura, `grados`. datos.rotulos: [{ en, texto, color, oculto }].
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Mudanza3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['volquete', 'robot', 'ropero', 'sofa'], LADOS = ['frente', 'costado'];
  const TOLVA = 20, BRAZO = 80, ANTEBRAZO = 60;
  const ROPERO = { alto: 2.1, ancho: 1.2, fondo: 0.6, techo: 2.3 }, SOFA = { largo: 2, fondo: 0.9, alto: 0.8, pasadizo: 1.5 };
  const rad = g => g * Math.PI / 180, S = g => Math.sin(rad(g)), C = g => Math.cos(rad(g));
  const f = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('-', '−').replace('.', ',');

  // ---------- Marcos: un origen y tres ejes perpendiculares ----------
  const mas = (p, q, k = 1) => p.map((v, i) => v + q[i] * k), punto = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const cruz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const EJES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], F0 = { o: [0, 0, 0], e: EJES };
  const pto = (F, p) => F.e.reduce((s, e, i) => mas(s, e, p[i]), F.o);
  const lleva = (F, p) => ({ o: pto(F, p), e: F.e });
  // Gira el marco sobre su propio eje i.
  const giro = (F, i, g) => {
    const j = (i + 1) % 3, k = (i + 2) % 3, e = F.e.slice();
    e[j] = F.e[j].map((v, n) => v * C(g) + F.e[k][n] * S(g)); e[k] = F.e[k].map((v, n) => v * C(g) - F.e[j][n] * S(g));
    return { o: F.o, e };
  };
  const cuerpo = (tipo, F, id, p, tam, mat, op) => Object.assign({ id, tipo, en: pto(F, p), ejes: F.e, tam, mat }, op);
  // Una barra delgada entre dos puntos: las medidas y las líneas de apoyo.
  function linea(id, p, q, g, op) {
    const v = mas(q, p, -1), L = Math.hypot(...v), x = L > 1e-9 ? v.map(n => n / L) : EJES[0];
    const y = (t => { const n = Math.hypot(...t); return t.map(m => m / n); })(cruz(Math.abs(x[1]) > 0.9 ? EJES[2] : EJES[1], x));
    return Object.assign({ id, tipo: 'caja', en: mas(p, v, 0.5), ejes: [x, y, cruz(x, y)], tam: [L, g, g], oculto: L < 1e-6 }, op);
  }
  // Arco de un ángulo, de la dirección u hacia la w, con su letra en la mitad o donde diga `rotulo` (para no tapar la figura).
  function angulo(c, r, letra, en, u, w, radio, grados, g, rotulo) {
    c.push({ id: `arco-${letra}`, tipo: 'arco', en, ejes: [u, w, cruz(u, w)], tam: [radio, radio, g], grados, color: 'c-h', oculto: grados <= 0 });
    r.push({ en: rotulo || mas(mas(en, u, radio * 1.1 * C(grados / 2)), w, radio * 1.1 * S(grados / 2)), texto: `${letra} = ${grados}°`, color: 'c-h', oculto: grados <= 0 });
  }

  // ---------- Casos ----------
  function volquete(frente, a, b) {
    const c = [], r = [], P0 = giro(F0, 2, a), G = 1.6;                       // la tabla gira sobre su borde de abajo
    c.push(cuerpo('caja', F0, 'mesa', [23, -1.5, 0], [68, 3, 46], 'madera'), cuerpo('caja', P0, 'tabla', [26, G / 2, 0], [52, G, 36], 'tabla'));
    // Libros bajo la tabla: tantos como haga falta; el de arriba queda del grosor que falta.
    const alto = 31 * S(a) / C(a);                                            // la tabla se apoya en el borde de los libros
    for (let i = 0; i < 6; i++) {
      const h = Math.max(0, Math.min(5, alto - 5 * i));
      c.push(cuerpo('caja', giro(F0, 1, [0, 7, -5, 4, -8, 3][i]), `libro${i}`, [39.5, 5 * i + h / 2, 0], [13, h, 20], ['libroA', 'libroB', 'libroC'][i % 3], { oculto: h < 0.05 }));
    }
    // Marco del volquete: x hacia adelante, y hacia arriba de la tabla.
    const T = frente ? lleva(P0, [12, G, 0]) : giro(lleva(P0, [26, G, -14]), 1, -90), H = lleva(T, [2, 6, 0]), B = giro(H, 2, b);
    c.push(cuerpo('caja', T, 'chasis', [15, 3.6, 0], [28, 1.8, 6], 'metalOsc'), cuerpo('caja', T, 'cabina', [26, 8, 0], [7, 8.4, 11], 'cabina'),
      cuerpo('caja', T, 'parabrisas', [29.55, 9.8, 0], [0.3, 3.4, 9], 'vidrio'), cuerpo('caja', T, 'ventana', [26.3, 9.8, 0], [4, 3.2, 11.3], 'vidrio'),
      cuerpo('caja', T, 'parachoques', [30, 3.4, 0], [1, 2, 11], 'metal'),
      cuerpo('esf', T, 'faro1', [29.6, 5.4, 3.8], [1, 1.6, 1.6], 'luz'), cuerpo('esf', T, 'faro2', [29.6, 5.4, -3.8], [1, 1.6, 1.6], 'luz'));
    [[6, 5], [6, -5], [12, 5], [12, -5], [25, 5], [25, -5]].forEach(([x, z], i) => {
      const R = giro(T, 0, 90);
      c.push(cuerpo('cil', R, `rueda${i}`, [x, z, -2.6], [5.2, 2.4, 5.2], 'llanta'), cuerpo('cil', R, `aro${i}`, [x, z * 1.03, -2.6], [2.4, 2.5, 2.4], 'metal'));
    });
    // Un tope de madera: sin él, el juguete rodaría tabla abajo.
    c.push(cuerpo('caja', P0, 'tope', frente ? [14.4, G + 1, 0] : [18, G + 1, 0], frente ? [1.6, 2, 16] : [1.6, 2, 34], 'maderaOsc'));
    c.push(cuerpo('caja', B, 'piso-tolva', [TOLVA / 2, 0.4, 0], [TOLVA, 0.8, 11], 'tolva'), cuerpo('caja', B, 'lado1', [TOLVA / 2, 2.9, 5.2], [TOLVA, 4.4, 0.6], 'tolva'),
      cuerpo('caja', B, 'lado2', [TOLVA / 2, 2.9, -5.2], [TOLVA, 4.4, 0.6], 'tolva'), cuerpo('caja', B, 'frente-tolva', [TOLVA - 0.3, 2.9, 0], [0.6, 4.4, 11], 'tolva'),
      cuerpo('caja', B, 'piston', [9, -1.2, 0], [6, 1.6, 2], 'metal'));
    // Las medidas van junto al costado del volquete que da a quien mira.
    const lz = frente ? 8 : -8, b0 = pto(H, [0, 0, lz]), p = pto(B, [TOLVA, 0, lz]), pie = [p[0], b0[1], p[2]];
    const X = frente ? 47 : p[0] + 13, p0 = [X, b0[1], p[2]], p1 = [X, p[1], p[2]];  // la regla, a la derecha del volquete
    c.push(linea('nivel', b0, pie, 0.35, { mat: 'tinta' }), linea('largo', b0, p, 0.5, { mat: 'tinta' }), linea('nivel1', pie, p0, 0.35, { mat: 'tinta' }), linea('nivel2', p, p1, 0.35, { mat: 'tinta' }), linea('alto', p0, p1, 1.1, { color: 'c-o' }),
      cuerpo('esf', { o: p, e: EJES }, 'punta', [0, 0, 0], [1.6, 1.6, 1.6], null, { color: 'c-o' }));
    const m = p[1] - b0[1];
    r.push({ en: mas(mas(p0, p1).map(v => v / 2), [5, 0, 0]), texto: `${f(m, 1)} cm`, color: 'c-o', oculto: m < 0.05 },
      { en: pto(B, [TOLVA * 0.55, 8.5, lz]), texto: 'tolva: 20 cm' });
    angulo(c, r, 'α', [0, 0, 18.6], EJES[0], EJES[1], 16, a, 0.45, [-6, 1, 18.6]);
    angulo(c, r, 'β', b0, T.e[0], T.e[1], 11, b, 0.45, frente ? mas(b0, [-7, 2, 0]) : mas(mas(b0, T.e[0], -9), [0, 9, 0]));
    const partes = frente ? [TOLVA * S(a) * C(b), TOLVA * C(a) * S(b)] : [0, TOLVA * S(b) * C(a)];
    return { c, r, partes, medida: frente ? TOLVA * S(a + b) : partes[1], leida: m, unidad: 'cm', vista: frente ? { giro: -28, inclinacion: 16 } : { giro: -52, inclinacion: 18 },
      centro: frente ? [23, 13, 0] : [23, 19, 0], escala: frente ? 0.086 : 0.076, distancia: 8.6,
      alt: `Un volquete de juguete ${frente ? 'de frente a la subida' : 'de costado a la subida'}, sobre una tabla inclinada ${a}°. Su tolva de 20 cm se levanta ${b}° más y la punta queda ${f(m, 1)} cm sobre la bisagra.` };
  }

  function robot(frente, a, b) {
    const c = [], r = [], HOMBRO = 45, U = giro({ o: [0, HOMBRO, 0], e: EJES }, 2, a), E = lleva(U, [BRAZO, 0, 0]);
    const V = frente ? giro(E, 2, b) : giro(E, 1, -b);                        // de costado, el codo dobla hacia quien mira
    c.push(cuerpo('caja', F0, 'piso', [58, -2, -10], [212, 4, 138], 'cemento'), cuerpo('pano', F0, 'pared', [58, 80, -79], [212, 160, 1], 'muro'),
      cuerpo('pano', F0, 'tablero', [-10, 105, -78], [70, 44, 1], 'maderaOsc'), cuerpo('pano', giro(F0, 2, 90), 'herramienta1', [105, 25, -77], [30, 4, 1], 'metal'),
      cuerpo('pano', giro(F0, 2, 90), 'herramienta2', [105, 8, -77], [24, 6, 1], 'cabina'), cuerpo('pano', F0, 'herramienta3', [10, 105, -77], [14, 14, 1], 'libroB'),
      cuerpo('cil', F0, 'base', [0, 4, 0], [48, 8, 48], 'metalOsc'), cuerpo('cil', F0, 'columna', [0, 22, 0], [28, 36, 28], 'robot'),
      cuerpo('cil', giro({ o: U.o, e: EJES }, 0, 90), 'hombro', [0, 0, 0], [26, 24, 26], 'metalOsc'),
      cuerpo('caja', U, 'brazo', [BRAZO / 2, 0, 0], [BRAZO, 13, 13], 'robot'), cuerpo('cil', giro(U, 0, 90), 'tapa-hombro', [0, 0, 0], [14, 26, 14], 'metal'),
      cuerpo('esf', E, 'codo', [0, 0, 0], [21, 21, 21], 'metalOsc'), cuerpo('caja', V, 'antebrazo', [ANTEBRAZO / 2 - 4, 0, 0], [ANTEBRAZO - 8, 9, 9], 'robot'),
      cuerpo('caja', V, 'muneca', [ANTEBRAZO - 9, 0, 0], [5, 12, 14], 'metalOsc'), cuerpo('caja', V, 'dedo1', [ANTEBRAZO - 1, 0, 5.5], [14, 5, 2.4], 'metal'),
      cuerpo('caja', V, 'dedo2', [ANTEBRAZO - 1, 0, -5.5], [14, 5, 2.4], 'metal'), cuerpo('esf', V, 'pieza', [ANTEBRAZO, 0, 0], [9, 9, 9], null, { color: 'c-o' }));
    // Mesa de trabajo con dos cajas, para la escala.
    c.push(cuerpo('caja', F0, 'banco', [95, 27, -45], [70, 4, 34], 'madera'));
    [[64, -32], [126, -32], [64, -58], [126, -58]].forEach(([x, z], i) => c.push(cuerpo('caja', F0, `pata${i}`, [x, 12.5, z], [4, 25, 4], 'maderaOsc')));
    c.push(cuerpo('caja', F0, 'caja1', [80, 36, -46], [18, 14, 18], 'carton'), cuerpo('caja', giro(F0, 1, 18), 'caja2', [118, 34, -8], [14, 10, 14], 'carton'));
    // La regla de alturas va aparte, a la derecha: brazo abajo y antebrazo arriba.
    const p = pto(V, [ANTEBRAZO, 0, 0]), X = 150, Z = 12, e1 = E.o[1] - HOMBRO, e2 = p[1] - E.o[1];
    c.push(linea('nivel0', [0, HOMBRO, 14], [X, HOMBRO, Z], 1, { mat: 'tinta' }), linea('nivel1', [E.o[0], E.o[1], E.o[2] + 11], [X, E.o[1], Z], 1, { mat: 'tinta' }),
      linea('nivel2', p, [X, p[1], Z], 1, { mat: 'tinta' }), linea('alto1', [X, HOMBRO, Z], [X, E.o[1], Z], 3.4, { color: 'c-o' }),
      linea('alto2', [X, E.o[1], Z], [X, p[1], Z], 3.4, { color: 'c-o' }), cuerpo('caja', F0, 'marca', [X, E.o[1], Z], [9, 1.4, 5], 'tinta'));
    r.push({ en: [X + 6, HOMBRO + e1 / 2, Z], texto: `${f(e1, 1)} cm`, color: 'c-o', oculto: e1 < 0.05 }, { en: [X + 6, E.o[1] + e2 / 2, Z], texto: `${f(e2, 1)} cm`, color: 'c-o', oculto: e2 < 0.05 },
      { en: [X + 4, HOMBRO - 8, Z], texto: 'nivel del hombro' }, { en: pto(U, [BRAZO * 0.5, -17, 0]), texto: 'brazo: 80 cm' }, { en: pto(V, [ANTEBRAZO * 0.45, 17, 0]), texto: 'antebrazo: 60 cm' });
    // De dónde sale β: la dirección que traía el brazo.
    c.push(linea('sigue', E.o, pto(E, [46, 0, 0]), 1.2, { mat: 'tinta' }), linea('suelo-alfa', [0, HOMBRO, 14], [52, HOMBRO, 14], 1.2, { mat: 'tinta' }));
    angulo(c, r, 'α', [0, HOMBRO, 14], EJES[0], EJES[1], 44, a, 1.3, [-30, HOMBRO + 14, 14]);
    angulo(c, r, 'β', E.o, U.e[0], frente ? U.e[1] : U.e[2], 34, b, 1.3, mas(E.o, frente ? [-14, 24, 0] : [-10, 24, 0]));
    const partes = [BRAZO * S(a), frente ? ANTEBRAZO * S(a + b) : ANTEBRAZO * C(b) * S(a)];
    return { c, r, partes, medida: partes[0] + partes[1], leida: p[1] - HOMBRO, unidad: 'cm', vista: { giro: frente ? -24 : -12, inclinacion: frente ? 12 : 36 },
      centro: [62, 74, 0], escala: 0.0275, distancia: 8.8,
      alt: `Un brazo de robot de 80 cm levantado ${a}°. El antebrazo de 60 cm gira ${b}° ${frente ? 'hacia arriba' : 'hacia el costado'} y la pinza queda ${f(partes[0] + partes[1], 1)} cm sobre el hombro.` };
  }

  // Regla de los dos aportes: naranja el de sen x y turquesa el de cos x, uno a continuación del otro.
  function aportes(c, r, id, p0, p1, p2, g, fuera, va, vb) {
    c.push(linea(`${id}-a`, p0, p1, g, { color: 'c-o' }), linea(`${id}-b`, p1, p2, g, { color: 'c-i' }));
    r.push({ en: mas(mas(p0, p1).map(v => v / 2), fuera), texto: `${f(va)} m`, color: 'c-o', oculto: va < 0.005 }, { en: mas(mas(p1, p2).map(v => v / 2), fuera), texto: `${f(vb)} m`, color: 'c-i', oculto: vb < 0.005 });
  }

  function ropero(frente, a, b) {
    const c = [], r = [], x = a + b, L = ROPERO.alto, d = frente ? ROPERO.fondo : ROPERO.ancho, w = frente ? ROPERO.ancho : ROPERO.fondo;
    const G = giro(F0, 2, x), T = ROPERO.techo;                               // x de G: a lo alto del ropero; y de G: el lado que lo apoya
    c.push(cuerpo('caja', F0, 'piso', [0.55, -0.05, 0], [4.3, 0.1, 2.9], 'parquet'), cuerpo('pano', F0, 'pared', [0.55, T / 2, -1.44], [4.3, T, 1], 'muro'),
      cuerpo('caja', F0, 'zocalo', [0.55, 0.07, -1.42], [4.3, 0.14, 0.03], 'blanco'), cuerpo('caja', F0, 'alfombra', [0.6, 0.012, 0.3], [2.6, 0.02, 1.7], 'alfombra'),
      cuerpo('pano', F0, 'marco', [-0.75, 1.5, -1.43], [0.92, 0.92, 1], 'blanco'), cuerpo('pano', F0, 'cielo', [-0.75, 1.5, -1.425], [0.78, 0.78, 1], 'vidrio'),
      cuerpo('pano', F0, 'cruz', [-0.75, 1.5, -1.42], [0.05, 0.8, 1], 'blanco'),
      cuerpo('caja', F0, 'techo', [0.55, T + 0.02, 0], [4.3, 0.04, 2.9], 'blanco', { opaco: 0.3 }));
    [[-1.44, 'z'], [1.44, 'z'], [-1.6, 'x'], [2.7, 'x']].forEach(([v, eje], i) => c.push(cuerpo('caja', F0, `viga${i}`, eje === 'z' ? [0.55, T + 0.03, v] : [v, T + 0.03, 0], eje === 'z' ? [4.3, 0.07, 0.06] : [0.06, 0.07, 2.9], 'vigas')));
    // Marco propio del ropero: x a lo ancho, y a lo alto, z hacia las puertas; origen en el centro de su base.
    const M = { o: pto(G, [0, d / 2, 0]), e: frente ? [G.e[2], G.e[0], G.e[1]] : [G.e[1].map(v => -v), G.e[0], G.e[2]] }, { ancho: A, fondo: D } = ROPERO;
    c.push(cuerpo('caja', M, 'cuerpo', [0, L / 2, -0.015], [A, L, D - 0.03], 'ropero'), cuerpo('caja', M, 'puerta1', [-A / 4, L / 2 + 0.12, D / 2 - 0.02], [A / 2 - 0.05, L - 0.42, 0.04], 'puerta'),
      cuerpo('caja', M, 'puerta2', [A / 4, L / 2 + 0.12, D / 2 - 0.02], [A / 2 - 0.05, L - 0.42, 0.04], 'puerta'), cuerpo('caja', M, 'cajon', [0, 0.16, D / 2 - 0.02], [A - 0.06, 0.2, 0.04], 'puerta'),
      cuerpo('esf', M, 'tirador1', [-0.07, L / 2, D / 2], [0.06, 0.12, 0.06], 'metal'), cuerpo('esf', M, 'tirador2', [0.07, L / 2, D / 2], [0.06, 0.12, 0.06], 'metal'), cuerpo('esf', M, 'tirador3', [0, 0.16, D / 2], [0.14, 0.05, 0.05], 'metal'));
    const z = w / 2, P = pto(G, [L, d, z]), Q = pto(G, [L, 0, z]), R = [2.42, 0, z];
    c.push(linea('nivelQ', Q, [R[0], Q[1], z], 0.02, { mat: 'tinta' }), linea('nivelP', P, [R[0], P[1], z], 0.02, { mat: 'tinta' }), cuerpo('esf', { o: P, e: EJES }, 'esquina', [0, 0, 0], [0.1, 0.1, 0.1], 'tinta'));
    const medida = L * S(x) + d * C(x), cabe = medida <= T + 1e-9;
    c.push(cuerpo('esf', { o: P, e: EJES }, 'choque', [0, 0, 0], [0.17, 0.17, 0.17], null, { color: 'c-f', oculto: cabe }));   // la esquina, en violeta cuando choca
    aportes(c, r, 'alto', R, [R[0], Q[1], z], [R[0], P[1], z], 0.07, [0.12, 0, 0], L * S(x), d * C(x));
    r.push({ en: mas(P, [0, 0.14, 0]), texto: 'P', oculto: !cabe }, { en: mas(P, [0, 0.14, 0]), texto: 'P choca', color: 'c-f', oculto: cabe }, { en: [-1.1, T + 0.14, 1.44], texto: 'techo: 2,3 m' },
      { en: pto(G, [L * 0.72, -0.05, z + 0.25]), texto: '2,1 m' }, { en: pto(G, [L * 0.93, d * 0.5, z + 0.05]), texto: frente ? '0,6 m' : '1,2 m' });
    dosGiros(c, r, [0, 0.01, z + 0.06], EJES[0], EJES[1], a, b, 0.62, 0.95, 0.022, [0.45, -0.16, 1.45]);
    return { c, r, partes: [L * S(x), d * C(x)], medida, leida: P[1], tope: T, cabe, unidad: 'm', vista: { giro: -26, inclinacion: 9 }, centro: [0.55, 1.18, 0], escala: 1.25, distancia: 8.8,
      alt: `Un ropero de 2,1 m de alto, echado sobre su ${frente ? 'espalda' : 'costado'} y levantado ${x}° en dos giros. Su esquina P está a ${f(medida)} m del piso; el techo, a 2,3 m: ${cabe ? 'cabe' : 'choca'}.` };
  }

  // α y, desde donde quedó, β: con la marca de la dirección que dejó el primer giro.
  function dosGiros(c, r, en, u, w, a, b, r1, r2, g, rotulo) {
    const u2 = mas(u.map(v => v * C(a)), w, S(a)), w2 = mas(w.map(v => v * C(a)), u, -S(a));
    c.push(linea('cero', en, mas(en, u, r2 * 1.3), g * 0.8, { mat: 'tinta' }), linea('primero', en, mas(en, u2, r2 * 1.3), g * 0.8, { mat: 'tinta' }));
    angulo(c, r, 'α', en, u, w, r1, a, g, rotulo); angulo(c, r, 'β', en, u2, w2, r2, b, g);
  }

  function sofa(frente, a, b) {
    const c = [], r = [], x = a + b, W = SOFA.pasadizo, L = frente ? SOFA.largo : SOFA.fondo, d = frente ? SOFA.fondo : SOFA.alto, H = frente ? SOFA.alto : SOFA.largo;
    const G = giro(F0, 1, x), hacia = [0, 0, -1];                             // gira sobre el piso, visto desde arriba
    c.push(cuerpo('caja', F0, 'piso', [0.6, -0.05, -W / 2], [4.6, 0.1, W], 'loseta'), cuerpo('caja', F0, 'camino', [0.6, 0.006, -W / 2], [4.6, 0.012, 0.5], 'alfombra'),
      cuerpo('caja', F0, 'muro1', [0.6, 0.06, 0.06], [4.6, 0.32, 0.12], 'muroBajo'), cuerpo('caja', F0, 'muro2', [0.6, 0.06, -W - 0.06], [4.6, 0.32, 0.12], 'muroBajo'),
      cuerpo('pano', F0, 'pared', [0.6, 1.05, -W - 0.12], [4.6, 2.1, 1], 'muro'));
    [-0.9, 1.7].forEach((px, i) => c.push(cuerpo('pano', F0, `puerta${i}`, [px, 0.95, -W - 0.115], [0.8, 1.9, 1], 'puerta'), cuerpo('pano', F0, `perilla${i}`, [px + 0.3, 0.95, -W - 0.11], [0.06, 0.12, 1], 'metalOsc')));
    c.push(cuerpo('pano', F0, 'cuadro', [0.4, 1.35, -W - 0.115], [0.7, 0.5, 1], 'maderaOsc'), cuerpo('pano', F0, 'lamina', [0.4, 1.35, -W - 0.11], [0.58, 0.38, 1], 'vidrio'));
    // Marco propio del sofá: x a lo largo, y hacia arriba, z hacia el asiento; origen en el centro de su base.
    const ctr = pto(G, [L / 2, 0, -d / 2]), M = frente ? { o: ctr, e: G.e } : { o: mas(mas(ctr, G.e[2], -d / 2), G.e[1], H / 2), e: [G.e[1], G.e[2], G.e[0]] };
    const { largo, fondo, alto } = SOFA;
    c.push(cuerpo('caja', M, 'base', [0, 0.21, 0], [largo - 0.3, 0.26, fondo], 'sofa'), cuerpo('caja', M, 'respaldo', [0, 0.45, -fondo / 2 + 0.11], [largo - 0.3, 0.7, 0.22], 'sofa'),
      cuerpo('caja', M, 'brazo1', [-largo / 2 + 0.1, 0.33, 0], [0.2, 0.5, fondo], 'sofaOsc'), cuerpo('caja', M, 'brazo2', [largo / 2 - 0.1, 0.33, 0], [0.2, 0.5, fondo], 'sofaOsc'),
      cuerpo('caja', M, 'cojin1', [-0.4, 0.42, 0.1], [0.77, 0.16, 0.66], 'cojin'), cuerpo('caja', M, 'cojin2', [0.4, 0.42, 0.1], [0.77, 0.16, 0.66], 'cojin'));
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([i, k], n) => c.push(cuerpo('caja', M, `pata${n}`, [i * (largo / 2 - 0.1), 0.04, k * (fondo / 2 - 0.08)], [0.07, 0.08, 0.07], 'maderaOsc')));
    // La regla va en el piso, a la derecha del sofá, desde la pared de este lado hasta su esquina.
    const y = 0.25, Q = pto(G, [L, y, 0]), P = pto(G, [L, y, -d]), RX = 2.35;
    c.push(linea('nivelQ', Q, [RX, y, Q[2]], 0.022, { mat: 'tinta' }), linea('nivelP', P, [RX, y, P[2]], 0.022, { mat: 'tinta' }), cuerpo('esf', { o: P, e: EJES }, 'esquina', [0, 0, 0], [0.1, 0.1, 0.1], 'tinta'));
    aportes(c, r, 'ancho', [RX, y, 0], [RX, y, Q[2]], [RX, y, P[2]], 0.07, [0.16, 0, 0], L * S(x), d * C(x));
    c.push(linea('pasadizo', [-1.45, y, 0], [-1.45, y, -W], 0.04, { mat: 'tinta' }));
    const medida = L * S(x) + d * C(x), cabe = medida <= W + 1e-9, h = frente ? 0.61 : H + 0.02;                    // las marcas de los giros, sobre el sofá
    r.push({ en: [-1.45, y, -W / 2], texto: '1,5 m' }, { en: pto(G, [L * (frente ? 0.25 : 0.5), frente ? h : 0.25, 0.14]), texto: frente ? '2 m' : '0,9 m' }, { en: pto(G, [frente ? -0.1 : 0, h, -d * 0.6]), texto: frente ? '0,9 m' : '0,8 m' },
      // Si choca, P queda detrás de la pared: su aviso va delante de ella, a la altura de P.
      { en: mas(P, [0, 0.1, 0]), texto: 'P', oculto: !cabe }, { en: [P[0], 1.05, -W + 0.04], texto: 'P choca', color: 'c-f', oculto: cabe });
    c.push(cuerpo('esf', { o: P, e: EJES }, 'choque', [0, 0, 0], [0.17, 0.17, 0.17], null, { color: 'c-f', oculto: cabe }));
    dosGiros(c, r, [0, h, 0], EJES[0], hacia, a, b, 0.75, 1.05, 0.022, [1.15, h, 0.16]);
    return { c, r, partes: [L * S(x), d * C(x)], medida, leida: -P[2], tope: W, cabe, unidad: 'm', vista: { giro: -5, inclinacion: 50 }, centro: [0.55, 0.45, -0.8], escala: 1.25, distancia: 8.8,
      alt: `Un sofá ${frente ? 'sobre sus patas' : 'parado sobre su costado'}, girado ${x}° sobre el piso en dos giros. Ocupa ${f(medida)} m del ancho de un pasadizo de 1,5 m: ${cabe ? 'cabe' : 'choca con la pared'}.` };
  }

  function escena({ caso, lado, a = 0, b = 0 }) {
    const k = CASOS.includes(caso) ? caso : CASOS[0], l = lado === 'costado' ? 'costado' : 'frente';
    const q = { volquete, robot, ropero, sofa }[k](l === 'frente', a, b);
    return { caso: k, lado: l, x: a + b, partes: q.partes, medida: q.medida, leida: q.leida, tope: q.tope, cabe: q.cabe !== false, unidad: q.unidad,
      datos: { caso: `${k}-${l}`, cuerpos: q.c, rotulos: q.r, vista: q.vista, centro: q.centro, escala: q.escala, distancia: q.distancia, alt: q.alt } };
  }
  return { escena, CASOS, LADOS, TOLVA, BRAZO, ANTEBRAZO, ROPERO, SOFA, f, punto, giro, F0 };
});
