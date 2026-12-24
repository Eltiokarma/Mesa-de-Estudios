/*
 * Generador: movimiento y comparación de figuras, una práctica por idea (unidad
 * razonamiento-matematico.transformaciones-de-figuras, etapa 20; propuesta:
 * docs/etapa20/propuesta-razonamiento-matematico.transformaciones-de-figuras.md). Formato "predicciones"
 * (docs/arquitectura.md). Funciona en el navegador (window.Generadores['rm-movimientos-ideas']) y en Node. Las escenas
 * de antes (arreglos-giros, ampliadora, cuadricula-piezas, papel-doblado, rodamientos, rm-fichas) siguen en «Más mesas
 * del tema».
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   mover-sin-deformar  imagen-t { A, u, v } · otro-t { A, A2, B } · paso-t { A, A2 }
 *   girar-alrededor     giro90 { A, giro } · giro-grande { A, giro } · giro-centro { A, C, giro }
 *   reflejar-en-eje     refl-eje { A, eje } · refl-recta { A, eje, c } · refl-central { A, C }
 *   semejanza           area-k { S, k } · perim-areas { S1, S2, P1 } · fichas { m, N }
 *   rodamiento          poligono { n, l, r } · vueltas { r, R } · recta-rueda { r, n }
 *   area-barrida        arco { r, t } · esquina { a, b } · region { a, b }
 * Sin idea, el tipo sale de todos, por turno si la semilla termina en número.
 *
 * Motor propio (la pantalla de práctica solo carga este archivo): sumar el paso, girar 90°, 180° o 270° con las reglas
 * de las coordenadas, reflejar con 2c − x, multiplicar por k y k², camino del centro P + 2πr, arcos θ/360 · 2πr y la
 * región ab + θ/360 · πd². Los problemas se entienden solo con el texto; los de giro y reflejo (giro90, giro-grande,
 * giro-centro, refl-eje, refl-recta, refl-central) traen además su figura (Karma, Mesa de revisión, 24 dic): `escena` con
 * la pieza «rm-movimientos» (nucleo/kit/piezas/rm-movimientos.js), que app/practica.js dibuja arriba de la pregunta.
 * La figura muestra solo los datos (A, el centro O o C, el chinche, el espejo), nunca A′; su ventana es simétrica
 * alrededor del centro o del espejo, o abarca solo los datos si así quedaría muy chica: el encuadre sale solo de los
 * datos y no dice hacia dónde queda la respuesta.
 * Respuesta: «x;y» para un punto, «k|m» para m + kπ, o el número.
 *
 * Errores (docs/investigacion/etapa19/razonamiento-matematico.transformaciones-de-figuras.md; M-TAM, M-DIR, M-MEZ,
 * M-TRA, M-EJE, M-FIJO y M-ANG documentados, los demás hipótesis): los mismos códigos de la teoría.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-movimientos-ideas';
  const UNIDAD = 'razonamiento-matematico.transformaciones-de-figuras';
  const FUENTE = 'docs/investigacion/etapa19/razonamiento-matematico.transformaciones-de-figuras.md';
  const DOC = new Set(['M-TAM', 'M-DIR', 'M-MEZ', 'M-TRA', 'M-EJE', 'M-FIJO', 'M-ANG']);
  const v = P.v;
  const num = x => { const r = Math.round(x * 10000) / 10000; return String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace('.', ','); };
  const sg = x => (x < 0 ? `(${num(x)})` : num(x));
  const COLOR = { r: { nombre: 'lo que se busca', color: 'f' } };
  // Una alternativa: su clave, su texto y su error.
  const pto = p => ({ clave: `${p[0]};${p[1]}`, texto: `(${num(p[0])}; ${num(p[1])})` });
  const pi = (k, m, u) => ({ clave: `${k}|${m}`, texto: `${m ? num(m) : ''}${m && k ? ' + ' : ''}${k ? `${k === 1 ? '' : num(k)}π` : ''}${!m && !k ? '0' : ''} ${u}` });
  const nu = (x, u) => ({ clave: String(x), texto: u ? `${num(x)} ${u}` : num(x) });
  const e = (id, alt, explicacion) => Object.assign({ id, explicacion, respaldo: DOC.has(id) ? 'parcial' : 'hipotesis', fuente: FUENTE }, alt);

  // ---------- Motor ----------
  const girar = (A, a, C = [0, 0]) => { const x = A[0] - C[0], y = A[1] - C[1], g = ((a % 360) + 360) % 360; const r = g === 90 ? [-y, x] : g === 180 ? [-x, -y] : g === 270 ? [y, -x] : [x, y]; return [C[0] + r[0], C[1] + r[1]]; };
  const DATOS = {
    tras: ['Trasladar con el paso (u; v): (x; y) pasa a (x + u; y + v).', 'El paso es la imagen menos el original.'],
    giro: ['Giro de 90° antihorario alrededor de O: (x; y) pasa a (−y; x).', 'Giro de 90° horario: (x; y) pasa a (y; −x).', 'Giro de 180°: (x; y) pasa a (−x; −y).'],
    // Cada tipo de reflejo trae solo su regla: antes salían las tres y la app mostraba, como dato, la de la simetría
    // central también en el espejo x = c (revisión de la sesión, 24 dic).
    reflEje: ['Espejo en el eje x: (x; y) pasa a (x; −y).', 'Espejo en el eje y: (x; y) pasa a (−x; y).'],
    reflRecta: ['Espejo en la recta x = c: (x; y) pasa a (2c − x; y).', 'Espejo en la recta y = c: (x; y) pasa a (x; 2c − y).'],
    reflCen: ['Simetría central respecto de C(a; b): (x; y) pasa a (2a − x; 2b − y).'],
    sem: ['Al ampliar con factor k, cada largo se multiplica por k.', 'El área se multiplica por k².'],
    rod: ['Alrededor de una figura sin rincones, el centro recorre P + 2πr.', 'Cada vuelta de una rueda de radio r, su centro avanza 2πr.'],
    arc: ['Arco: un punto a distancia r del punto fijo que gira θ recorre θ/360 · 2πr.', 'Diagonal de un rectángulo de lados a y b: √(a² + b²).'],
    // La región se resuelve con el área del sector, no con el arco (segunda auditoría, 24 dic): antes salía la del arco.
    reg: ['Sector de radio r y ángulo θ: su área es θ/360 · πr².', 'Diagonal de un rectángulo de lados a y b: √(a² + b²).'],
  };
  function cerrar(rng, o) {
    // Fuga de forma: se toman 3 o 4 de los errores, al azar sembrado con los datos, para que la correcta no quede siempre
    // al medio de los valores.
    const mz = Azar.crear(ID + '|mezcla|' + JSON.stringify(o.datos)), errs = mz.barajar(o.errores.filter(Boolean));
    const alternativas = P.armarTexto({ correcta: o.correcta, errores: errs.slice(0, mz.entero(3, 4)), rng, total: 5 });
    return { id: ID, unidadCatalogo: UNIDAD, variables: COLOR, enunciado: [o.enunciado], pregunta: [o.pregunta], datos: DATOS[o.dat].slice(), alternativas,
      solucion: o.solucion.map(l => [l]).concat([['Respuesta: ', v('r', o.correcta.texto), '.']]), respuesta: { valor: o.correcta.clave, unidad: '' }, _datos: o.datos };
  }
  const ent = (rng, a, b, sin0) => { let x; do x = rng.entero(a, b); while (sin0 && x === 0); return x; };
  const parTxt = p => `(${num(p[0])}; ${num(p[1])})`;
  const TRIOS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20], [8, 15, 17], [15, 20, 25]];
  const giroTxt = a => `${Math.abs(a)}° en sentido ${a > 0 ? 'antihorario' : 'horario'}`;

  const CONSTR = {
    'imagen-t': rng => {
      const A = [ent(rng, -4, 5), ent(rng, -4, 5)], u = ent(rng, -5, 5, true), w = ent(rng, -5, 5, true), R = [A[0] + u, A[1] + w], datos = { tipo: 'imagen-t', A, u, v: w };
      return cerrar(rng, { datos, dat: 'tras', enunciado: `Una ficha se traslada con el paso (${num(u)}; ${num(w)}). Su vértice A está en ${parTxt(A)}.`, pregunta: '¿Dónde queda A′?', correcta: pto(R),
        errores: [e('M-TRA', pto([A[0] - u, A[1] - w]), 'Restaste el paso; se suma.'), e('M-TRA', pto([A[0] + w, A[1] + u]), 'Cruzaste u y v: u va con la x.'), e('M-TRA', pto([A[0] + u, A[1]]), 'Solo moviste a lo ancho; la y también cambia en v.'), e('M-UNP', pto([u, w]), 'Diste el paso, no el punto: falta sumarlo a A.')],
        solucion: [`x: ${num(A[0])} + ${sg(u)} = ${num(R[0])}; y: ${num(A[1])} + ${sg(w)} = ${num(R[1])}.`] });
    },
    'otro-t': rng => {
      const A = [ent(rng, -3, 4), ent(rng, -3, 4)], d = [ent(rng, -4, 5, true), ent(rng, -4, 5, true)], B = [A[0] + ent(rng, -3, 3, true), A[1] + ent(rng, 1, 3)], A2 = [A[0] + d[0], A[1] + d[1]], R = [B[0] + d[0], B[1] + d[1]];
      return cerrar(rng, { datos: { tipo: 'otro-t', A, A2, B }, dat: 'tras', enunciado: `Una ficha se trasladó: su vértice A pasó de ${parTxt(A)} a ${parTxt(A2)}. Su vértice B estaba en ${parTxt(B)}.`, pregunta: '¿Dónde queda B′?', correcta: pto(R),
        errores: [e('M-UNP', pto(A2), 'B no llega al mismo sitio que A: avanza lo mismo que A.'), e('RMT-TRF-11', pto([B[0] + A2[0], B[1] + A2[1]]), 'Sumaste la posición final de A; se suma el paso.'), e('M-TRA', pto([B[0] - d[0], B[1] - d[1]]), 'Restaste el paso; B va hacia el mismo lado que A.'), e('M-TRA', pto([B[0] + d[0], B[1]]), 'Solo moviste a lo ancho; B también sube o baja.')],
        solucion: [`El paso es ${parTxt(A2)} − ${parTxt(A)} = ${parTxt(d)}.`, `B′ = ${parTxt(B)} + ${parTxt(d)} = ${parTxt(R)}.`] });
    },
    'paso-t': rng => {
      const A = [ent(rng, -4, 4), ent(rng, -4, 4)], d = [ent(rng, -5, 5, true), ent(rng, -5, 5, true)], A2 = [A[0] + d[0], A[1] + d[1]];
      return cerrar(rng, { datos: { tipo: 'paso-t', A, A2 }, dat: 'tras', enunciado: `Una ficha se trasladó y su vértice A pasó de ${parTxt(A)} a ${parTxt(A2)}.`, pregunta: '¿Cuál fue el paso (u; v)?', correcta: pto(d),
        errores: [e('M-TRA', pto([-d[0], -d[1]]), 'Restaste al revés: imagen menos original.'), e('M-UNP', pto(A2), 'Diste la posición final, no lo que avanzó.'), e('RMT-TRF-11', pto([A[0] + A2[0], A[1] + A2[1]]), 'Sumaste las posiciones; el paso es su diferencia.'), e('M-TRA', pto([d[1], d[0]]), 'Cruzaste las diferencias: u es lo que cambia la x.')],
        solucion: [`u = ${num(A2[0])} − ${sg(A[0])} = ${num(d[0])}; v = ${num(A2[1])} − ${sg(A[1])} = ${num(d[1])}.`] });
    },
    giro90: rng => {
      let A; do A = [ent(rng, -5, 5, true), ent(rng, -5, 5, true)]; while (Math.abs(A[0]) === Math.abs(A[1]));
      const a = rng.elegir([90, -90, 180]), R = girar(A, a);
      return cerrar(rng, { datos: { tipo: 'giro90', A, giro: a }, dat: 'giro', enunciado: `El punto A${parTxt(A)} gira ${giroTxt(a)} alrededor del origen O.`, pregunta: '¿Dónde queda A′?', correcta: pto(R),
        errores: [a !== 180 ? e('M-DIR', pto(girar(A, -a)), 'Giraste en el otro sentido.') : e('M-ANG', pto(girar(A, 90)), 'Diste un cuarto de vuelta; 180° es media.'), a !== 180 ? e('M-ANG', pto(girar(A, 180)), 'Diste media vuelta, no un cuarto.') : null, e('M-MEZ', pto([-A[0], A[1]]), 'Eso es un reflejo en el eje y, no un giro.'), e('RMT-TRF-14', pto([A[1], A[0]]), 'Solo intercambiaste x e y; falta el signo.'), e('M-MEZ', pto([A[0], -A[1]]), 'Eso es un reflejo en el eje x.')],
        solucion: [`Con la regla del giro de ${giroTxt(a)}: ${parTxt(A)} pasa a ${parTxt(R)}.`] });
    },
    'giro-grande': rng => {
      let A; do A = [ent(rng, -5, 5, true), ent(rng, -5, 5, true)]; while (Math.abs(A[0]) === Math.abs(A[1]));
      const a = (rng.entero(0, 1) ? 1 : -1) * rng.elegir([450, 540, 630, 810]), rem = Math.abs(a) % 360, R = girar(A, a);
      return cerrar(rng, { datos: { tipo: 'giro-grande', A, giro: a }, dat: 'giro', enunciado: `Una lámina gira ${giroTxt(a)} alrededor del chinche, en el origen O. Su punto A estaba en ${parTxt(A)}.`, pregunta: '¿Dónde queda A′?', correcta: pto(R),
        errores: [e('RMT-TRF-15', pto(girar(A, Math.sign(a) * (rem === 180 ? 90 : 360 - rem))), 'Lo que sobra de las vueltas se gira en el mismo sentido.'), e('M-DIR', pto(girar(A, -a)), 'Giraste en el otro sentido.'), e('M-MEZ', pto([-A[0], A[1]]), 'Eso es un reflejo, no un giro.'), e('RMT-TRF-15', pto(A), 'Quitaste también lo que sobra: solo se quitan las vueltas enteras.'), e('RMT-TRF-14', pto([A[1], A[0]]), 'Solo intercambiaste x e y; falta el signo.')],
        solucion: [`${Math.abs(a)}° = ${Math.abs(a) - rem}° + ${rem}°: quedan ${rem}° en sentido ${a > 0 ? 'antihorario' : 'horario'}.`, `${parTxt(A)} pasa a ${parTxt(R)}.`] });
    },
    'giro-centro': rng => {
      let A, C; do { A = [ent(rng, -4, 5), ent(rng, -4, 5)]; C = [ent(rng, -2, 3), ent(rng, -2, 3)]; } while ((C[0] === 0 && C[1] === 0) || A[0] === C[0] || A[1] === C[1] || Math.abs(A[0] - C[0]) === Math.abs(A[1] - C[1]));
      const a = rng.elegir([90, -90]), R = girar(A, a, C), d = [A[0] - C[0], A[1] - C[1]], dg = girar(d, a);
      return cerrar(rng, { datos: { tipo: 'giro-centro', A, C, giro: a }, dat: 'giro', enunciado: `El punto A${parTxt(A)} gira ${giroTxt(a)} alrededor del punto C${parTxt(C)}.`, pregunta: '¿Dónde queda A′?', correcta: pto(R),
        errores: [e('M-CEN', pto(girar(A, a)), 'Giraste alrededor del origen; el centro es C.'), e('RMT-TRF-16', pto(dg), 'Giraste A medido desde C, pero no volviste a sumar C.'), e('M-DIR', pto(girar(A, -a, C)), 'Giraste en el otro sentido.'), e('M-ANG', pto(girar(A, 180, C)), 'Diste media vuelta, no un cuarto.')],
        solucion: [`Desde C, A está en ${parTxt(d)}; girado queda ${parTxt(dg)}.`, `Se suma C: A′ = ${parTxt(R)}.`] });
    },
    'refl-eje': rng => {
      let A; do A = [ent(rng, -5, 5, true), ent(rng, -5, 5, true)]; while (Math.abs(A[0]) === Math.abs(A[1]));
      const eje = rng.elegir(['x', 'y']), R = eje === 'x' ? [A[0], -A[1]] : [-A[0], A[1]];
      return cerrar(rng, { datos: { tipo: 'refl-eje', A, eje }, dat: 'reflEje', enunciado: `El punto A${parTxt(A)} se refleja en el eje ${eje}.`, pregunta: '¿Dónde queda A′?', correcta: pto(R),
        errores: [e('M-MEZ', pto(eje === 'x' ? [-A[0], A[1]] : [A[0], -A[1]]), 'Cambiaste la coordenada equivocada.'), e('M-MEZ', pto([-A[0], -A[1]]), 'Cambiar las dos es media vuelta, no un reflejo.'), e('RMT-TRF-14', pto([A[1], A[0]]), 'Intercambiar x e y es reflejar en la diagonal.'), e('RMT-TRF-14', pto(eje === 'x' ? [A[0], 0] : [0, A[1]]), 'Dejaste el punto sobre el espejo; pasa al otro lado.'), e('RMT-TRF-14', pto([-A[1], -A[0]]), 'Eso es reflejar en la otra diagonal.'), e('M-MEZ', pto(girar(A, eje === 'x' ? 90 : -90)), 'Eso es un giro de un cuarto de vuelta, no un reflejo.')],
        solucion: [`En el eje ${eje} cambia de signo la ${eje === 'x' ? 'y' : 'x'}: A′ = ${parTxt(R)}.`] });
    },
    'refl-recta': rng => {
      let A, c, vert; do { A = [ent(rng, -4, 5, true), ent(rng, -4, 5, true)]; vert = rng.entero(0, 1) === 1; c = ent(rng, -3, 4, true); } while (c === (vert ? A[0] : A[1]) || Math.abs(A[0]) === Math.abs(A[1]));
      const R = vert ? [2 * c - A[0], A[1]] : [A[0], 2 * c - A[1]], l = vert ? 'x' : 'y';
      return cerrar(rng, { datos: { tipo: 'refl-recta', A, eje: l, c }, dat: 'reflRecta', enunciado: `El punto A${parTxt(A)} se refleja en la recta ${l} = ${num(c)}.`, pregunta: '¿Dónde queda A′?', correcta: pto(R),
        errores: [e('M-EJE', pto(vert ? [-A[0], A[1]] : [A[0], -A[1]]), 'Reflejaste en el eje, no en la recta.'), e('M-MEZ', pto(vert ? [A[0], 2 * c - A[1]] : [2 * c - A[0], A[1]]), 'Cambiaste la coordenada equivocada.'), e('RMT-TRF-14', pto(vert ? [c, A[1]] : [A[0], c]), 'Dejaste el punto sobre el espejo.'), e('RMT-TRF-13', pto(vert ? [c - A[0], A[1]] : [A[0], c - A[1]]), 'Restaste la recta una vez; es 2c menos la coordenada.')],
        solucion: [`El espejo ${l} = ${num(c)} cambia solo la ${l}: ${l} = 2 · ${sg(c)} − ${sg(vert ? A[0] : A[1])} = ${num(vert ? R[0] : R[1])}.`, `A′ = ${parTxt(R)}.`] });
    },
    'refl-central': rng => {
      let A, C; do { A = [ent(rng, -4, 5, true), ent(rng, -4, 5, true)]; C = [ent(rng, -2, 3), ent(rng, -2, 3)]; } while ((C[0] === 0 && C[1] === 0) || A[0] === C[0] || A[1] === C[1]);
      const R = [2 * C[0] - A[0], 2 * C[1] - A[1]];
      return cerrar(rng, { datos: { tipo: 'refl-central', A, C }, dat: 'reflCen', enunciado: `Se busca el simétrico del punto A${parTxt(A)} respecto del punto C${parTxt(C)}.`, pregunta: '¿Dónde queda A′?', correcta: pto(R),
        errores: [e('M-CEN', pto([-A[0], -A[1]]), 'Usaste el origen como centro.'), e('RMT-TRF-14', pto(C), 'Dejaste el punto en el centro; pasa al otro lado.'), e('RMT-TRF-13', pto([C[0] - A[0], C[1] - A[1]]), 'Restaste C una vez; es 2a − x y 2b − y.'), e('RMT-TRF-11', pto([A[0] + C[0], A[1] + C[1]]), 'Sumar C traslada el punto; C es el punto medio.')],
        solucion: [`x = 2 · ${sg(C[0])} − ${sg(A[0])} = ${num(R[0])}; y = 2 · ${sg(C[1])} − ${sg(A[1])} = ${num(R[1])}.`] });
    },
    'area-k': rng => {
      const S = rng.entero(2, 15), k = rng.elegir([2, 3, 4, 5, 1.5, 2.5]), R = S * k * k;
      return cerrar(rng, { datos: { tipo: 'area-k', S, k }, dat: 'sem', enunciado: `Una foto de ${num(S)} cm² se amplía con factor k = ${num(k)}.`, pregunta: '¿Cuál es el área de la copia?', correcta: nu(R, 'cm²'),
        errores: [e('M-TAM', nu(S * k, 'cm²'), 'Multiplicaste el área por k; va por k².'), e('RMT-TRF-17', nu(2 * S * k, 'cm²'), 'Multiplicaste por 2k; los dos lados se multiplican, no se suman.'), e('RMT-TRF-18', nu(S * k ** 3, 'cm²'), 'k³ es para volúmenes.'), e('RMT-TRF-19', nu(S + k, 'cm²'), 'Ampliar multiplica, no suma.')],
        solucion: [`El área va por k² = ${num(k * k)}: ${num(S)} · ${num(k * k)} = ${num(R)} cm².`] });
    },
    'perim-areas': rng => {
      const k = rng.elegir([2, 3, 4]), S1 = rng.elegir([3, 4, 5, 6, 8]), S2 = S1 * k * k, P1 = rng.entero(6, 20), R = P1 * k;
      return cerrar(rng, { datos: { tipo: 'perim-areas', S1, S2, P1 }, dat: 'sem', enunciado: `Dos terrenos semejantes tienen áreas de ${num(S1)} m² y ${num(S2)} m². El perímetro del menor es ${num(P1)} m.`, pregunta: '¿Cuál es el perímetro del mayor?', correcta: nu(R, 'm'),
        errores: [e('M-TAM', nu(P1 * k * k, 'm'), 'Usaste la razón de áreas; un largo crece solo k.'), e('RMT-TRF-19', nu(P1, 'm'), 'El perímetro también crece.'), e('RMT-TRF-19', nu(P1 + S2 - S1, 'm'), 'No se suman m² con m.'), e('RMT-TRF-17', nu(P1 * k * k / 2, 'm'), 'k es la raíz de la razón, no su mitad.')],
        solucion: [`k² = ${num(S2)} / ${num(S1)} = ${num(k * k)}, así que k = ${num(k)}.`, `P = ${num(P1)} · ${num(k)} = ${num(R)} m.`] });
    },
    fichas: rng => {
      let m, N, k, R, cua; do { m = rng.elegir([2, 3, 4, 5]); N = rng.entero(4 * m + 1, 30 * m); k = 1; while (m * (k + 1) ** 2 <= N) k++; R = m * k * k; cua = Math.floor(Math.sqrt(N)) ** 2; } while (cua === R || m * Math.floor(N / m) === R || N === R);
      return cerrar(rng, { datos: { tipo: 'fichas', m, N }, dat: 'sem', enunciado: `Una figura está armada con ${m} fichas cuadradas iguales. Con ${N} fichas como esas se arma la mayor figura semejante posible.`, pregunta: '¿Cuántas fichas usa?', correcta: nu(R),
        errores: [e('RMT-TRF-20', nu(cua), `Tomaste el mayor cuadrado perfecto; cada figura usa ${m} fichas.`), e('M-TAM', nu(m * Math.floor(N / m)), 'Multiplicaste por k; las fichas crecen k².'), e('RMT-TRF-21', nu(N), 'No siempre se pueden usar todas.'), e('RMT-TRF-21', nu(m * (k + 1) ** 2), 'Ese k necesita más fichas de las que hay.')],
        solucion: [`La copia con factor k usa ${m} · k² fichas: con k = ${k}, ${R}; con k = ${k + 1}, ${m * (k + 1) ** 2}, que se pasa.`] });
    },
    poligono: rng => {
      const n = rng.elegir([3, 4]), l = rng.entero(3, 12), r = rng.elegir([1, 2, 3, 0.5]), P1 = n * l, nom = n === 3 ? 'un triángulo equilátero' : 'un cuadrado';
      return cerrar(rng, { datos: { tipo: 'poligono', n, l, r }, dat: 'rod', enunciado: `Una moneda de ${num(r)} cm de radio rueda sin resbalar por fuera de ${nom} de ${num(l)} cm de lado, pegada a él, hasta dar toda la vuelta.`, pregunta: '¿Cuánto recorre su centro?', correcta: pi(2 * r, P1, 'cm'),
        errores: [e('M-CEN', pi(0, P1, 'cm'), 'Tomaste el borde como camino del centro; faltan los arcos de las esquinas.'), e('RMT-TRF-23', pi(0, P1 + 2 * n * r, 'cm'), 'En los lados el centro avanza lo mismo que el borde.'), e('RMT-TRF-24', pi(2 * n * r, P1, 'cm'), 'Los arcos de las esquinas suman una sola vuelta.'), e('RMT-TRF-24', pi(r, P1, 'cm'), 'Los arcos suman 2πr, no πr.')],
        solucion: [`Lados: ${num(P1)} cm. Esquinas: juntas, una circunferencia de radio ${num(r)}.`] });
    },
    vueltas: rng => {
      const r = rng.elegir([1, 2, 3, 0.5]), q = rng.entero(2, 8), R = r * q, nv = q + 1;
      return cerrar(rng, { datos: { tipo: 'vueltas', r, R }, dat: 'rod', enunciado: `Una moneda de ${num(r)} cm de radio rueda sin resbalar alrededor de un disco fijo de ${num(R)} cm de radio, pegada a él, hasta volver al inicio.`, pregunta: '¿Cuántas vueltas da la moneda?', correcta: nu(nv),
        errores: [e('RMT-TRF-25', nu(q), 'Dividiste los bordes; cuenta el camino del centro, de radio R + r.'), e('RMT-TRF-25', nu(q + 2), 'La vuelta de más es una sola.'), e('RMT-TRF-25', nu(2 * q), 'El disco aporta su radio, no su diámetro.'), e('RMT-TRF-25', nu(q - 1), 'La vuelta de rodear el disco se suma.')],
        solucion: [`El centro recorre 2π · ${num(R + r)}; cada vuelta avanza 2π · ${num(r)}: ${num(R + r)} / ${num(r)} = ${nv}.`] });
    },
    'recta-rueda': rng => {
      const r = rng.entero(1, 9), n = rng.entero(2, 9);
      return cerrar(rng, { datos: { tipo: 'recta-rueda', r, n }, dat: 'rod', enunciado: `Una rueda de ${num(r)} cm de radio rueda sin resbalar por un piso recto y da ${n} vueltas.`, pregunta: '¿Cuánto avanza su centro?', correcta: pi(2 * r * n, 0, 'cm'),
        errores: [e('RMT-TRF-27', pi(r * n, 0, 'cm'), 'El borde mide 2πr, no πr.'), e('RMT-TRF-27', nu(2 * r * n, 'cm'), 'Olvidaste π.'), e('RMT-TRF-27', pi(4 * r * n, 0, 'cm'), 'Cada vuelta avanza el borde una sola vez.'), e('RMT-TRF-27', nu(r * n, 'cm'), 'Cada vuelta avanza el borde entero, 2πr.')],
        solucion: [`${n} · 2π · ${num(r)} = ${num(2 * r * n)}π cm.`] });
    },
    arco: rng => {
      const r = 6 * rng.entero(2, 10), t = rng.elegir([60, 90, 120, 150, 270]), k = r * t / 180;
      return cerrar(rng, { datos: { tipo: 'arco', r, t }, dat: 'arc', enunciado: `El brazo de un limpiaparabrisas mide ${num(r)} cm y gira ${t}° alrededor de su punto fijo.`, pregunta: '¿Cuánto recorre su punta?', correcta: pi(k, 0, 'cm'),
        errores: [e('RMT-TRF-28', pi(2 * r, 0, 'cm'), 'Esa es la circunferencia entera.'), e('RMT-TRF-28', pi(r * r * t / 360, 0, 'cm'), 'πr² es para un área.'), e('RMT-TRF-28', pi(r * t / 360, 0, 'cm'), 'La circunferencia mide 2πr, no πr.'), e('RMT-TRF-28', pi(r * t / 90, 0, 'cm'), 'El radio es el brazo, no el doble.')],
        solucion: [`${t}/360 · 2π · ${num(r)} = ${num(k)}π cm.`] });
    },
    esquina: rng => {
      const t = rng.elegir(TRIOS), [a, b] = rng.entero(0, 1) ? [t[0], t[1]] : [t[1], t[0]], d = t[2];
      return cerrar(rng, { datos: { tipo: 'esquina', a, b }, dat: 'arc', enunciado: `Una caja de ${num(b)} cm de alto y ${num(a)} cm de ancho, parada en el piso, se tumba 90° sobre su esquina de apoyo.`, pregunta: '¿Cuánto recorre la esquina más lejana del apoyo?', correcta: pi(d / 2, 0, 'cm'),
        errores: [e('M-FIJO', pi(b / 2, 0, 'cm'), 'El radio no es el alto: es la diagonal.'), e('M-FIJO', pi(a / 2, 0, 'cm'), 'El radio no es el ancho: es la diagonal.'), e('RMT-TRF-28', pi(d, 0, 'cm'), 'Es un cuarto de vuelta, no media.'), e('RMT-TRF-28', pi(2 * d, 0, 'cm'), 'Esa es la vuelta entera.')],
        solucion: [`El radio es la diagonal: √(${num(a)}² + ${num(b)}²) = ${num(d)} cm.`, `90/360 · 2π · ${num(d)} = ${num(d / 2)}π cm.`] });
    },
    region: rng => {
      const t = rng.elegir(TRIOS), [a, b] = rng.entero(0, 1) ? [t[0], t[1]] : [t[1], t[0]], d = t[2];
      return cerrar(rng, { datos: { tipo: 'region', a, b }, dat: 'reg', enunciado: `Un rectángulo de ${num(a)} cm por ${num(b)} cm gira 90° alrededor de uno de sus vértices.`, pregunta: '¿Cuál es el área de la región que barre?', correcta: pi(d * d / 4, a * b, 'cm²'),
        errores: [e('RMT-TRF-29', pi(d * d / 4, 0, 'cm²'), 'También se barren dos mitades del rectángulo.'), e('M-FIJO', pi(Math.max(a, b) ** 2 / 4, a * b, 'cm²'), 'El radio es la diagonal, no el lado mayor.'), e('RMT-TRF-28', pi(d * d / 2, a * b, 'cm²'), 'Es un cuarto de círculo, no medio.'), e('RMT-TRF-29', pi(d * d / 4, 2 * a * b, 'cm²'), 'De cada rectángulo queda fuera solo la mitad.'), e('M-FIJO', pi(Math.max(a, b) ** 2 / 4, 0, 'cm²'), 'Solo el sector, y con el lado como radio.'), e('M-FIJO', pi(Math.max(a, b) ** 2 / 2, a * b, 'cm²'), 'El radio es la diagonal y el giro es un cuarto de vuelta.'), e('RMT-TRF-29', pi(d * d / 2, 2 * a * b, 'cm²'), 'Contaste el rectángulo entero dos veces y medio círculo: es un cuarto de círculo y dos mitades.'), e('RMT-TRF-29', pi(Math.max(a, b) ** 2 / 2, 2 * a * b, 'cm²'), 'El radio es la diagonal, el giro es un cuarto y de cada rectángulo cuenta la mitad.')],
        solucion: [`Diagonal: ${num(d)} cm. Sector: 90/360 · π · ${num(d)}² = ${num(d * d / 4)}π.`, `Más las dos mitades: ${num(a * b)} cm².`] });
    },
  };
  // ---------- Figura de los giros y reflejos (solo los datos) ----------
  // La ventana se arma alrededor del centro del movimiento (O, C o el espejo) con el mismo margen a cada lado, así que
  // cubre la imagen sin depender de ella. Siempre entran los dos ejes con su 1 y su −1; el ancho manda la escala, así que
  // la ventana no queda más alta que ancha (ni mucho más baja): se agranda por igual a los dos lados.
  // Si esa ventana pasa de 9 de ancho, la cuadrícula queda tan chica que los números de los ejes tapan los puntos: entonces
  // la ventana abarca solo los datos (y el origen), con 1 de margen. Las dos salen solo de los datos, nunca de A′.
  const ANCHO_MAX = 9;
  function proporcion([x0, x1, y0, y1]) {
    while (x1 - x0 < 6) { x0--; x1++; }
    while (y1 - y0 > x1 - x0) { x0--; x1++; }
    while (y1 - y0 < 0.6 * (x1 - x0)) { y0--; y1++; }
    return [x0, x1, y0, y1];
  }
  function ventanaDe(cx, cy, hx, hy, pts) {
    const v = proporcion([Math.min(cx - hx, -1), Math.max(cx + hx, 1), Math.min(cy - hy, -1), Math.max(cy + hy, 1)]);
    if (v[1] - v[0] <= ANCHO_MAX) return v;
    const xs = pts.map(q => q[0]).concat(0), ys = pts.map(q => q[1]).concat(0);
    let x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, y0 = Math.min(...ys) - 1, y1 = Math.max(...ys) + 1;
    while (x1 - x0 < 8) { x1++; if (x1 - x0 < 8) x0--; }
    while (y1 - y0 < 5) { y1++; if (y1 - y0 < 5) y0--; }
    return proporcion([x0, x1, y0, y1]);
  }
  const ptoFig = (P0, t, color) => ({ x: P0[0], y: P0[1], t, color });
  function figura(d) {
    const A = d.A, base = { cuadricula: 1, ejes: true, numeros: true };
    let datos, alt;
    if (d.tipo === 'giro90' || d.tipo === 'giro-grande') {
      const m = Math.max(Math.abs(A[0]), Math.abs(A[1])) + 1;
      datos = Object.assign(base, { ventana: ventanaDe(0, 0, m, m, [A]), puntos: [ptoFig(A, 'A', 'i')], lineas: [{ de: [0, 0], a: A, color: 'i' }] });
      if (d.tipo === 'giro-grande') datos.chinche = [0, 0];
      alt = `punto A en ${parTxt(A)} unido al origen O${d.tipo === 'giro-grande' ? ', donde está el chinche' : ''}`;
    } else if (d.tipo === 'giro-centro') {
      const C = d.C, h = Math.max(Math.abs(A[0] - C[0]), Math.abs(A[1] - C[1])) + 1;
      datos = Object.assign(base, { ventana: ventanaDe(C[0], C[1], h, h, [A, C]), puntos: [ptoFig(A, 'A', 'i'), ptoFig(C, 'C', 'h')], lineas: [{ de: C, a: A, color: 'i' }] });
      alt = `punto A en ${parTxt(A)} unido al centro C en ${parTxt(C)}`;
    } else if (d.tipo === 'refl-eje' || d.tipo === 'refl-recta') {
      // eje 'x' en refl-eje: el espejo es el eje x (y = 0). En refl-recta, eje 'x' es la recta vertical x = c.
      const vert = d.tipo === 'refl-eje' ? d.eje === 'y' : d.eje === 'x', c = d.tipo === 'refl-eje' ? 0 : d.c;
      const h = Math.abs((vert ? A[0] : A[1]) - c) + 1, o = (vert ? A[1] : A[0]), ho = Math.abs(o) + 1;
      // El rótulo del espejo («x = c», «y = c») va donde no lo cruza el eje y. «x = c»: del lado del espejo que no da al
      // eje si ahí hay 2 de lugar; si no, entre el espejo y el eje si están a 2 o más; si tampoco, la ventana se estira 2
      // hacia afuera del espejo. «y = c»: sobre el espejo, en la mitad más ancha de la ventana.
      let ventana, lado = c < 0 ? -1 : 1, fuera = true;
      if (vert) {
        ventana = ventanaDe(c, 0, h, ho, [A, [c, A[1]]]);
        const lugar = v => (lado < 0 ? c - v[0] : v[1] - c);
        if (lugar(ventana) < 2) {
          if (Math.abs(c) >= 2) fuera = false;
          else { ventana = ventanaDe(c, 0, h, ho, [A, [c, A[1]], [c + 2 * lado, 0]]); if (lugar(ventana) < 2) ventana = lado < 0 ? [c - 2, ...ventana.slice(1)] : [ventana[0], c + 2, ventana[2], ventana[3]]; }
        }
      } else ventana = ventanaDe(0, c, ho, h, [A, [A[0], c]]);
      datos = Object.assign(base, { ventana, espejo: vert ? { x: c } : { y: c }, puntos: [ptoFig(A, 'A', 'i')] });
      if (c !== 0) {
        const s0 = fuera ? lado : -lado, der = vert ? s0 > 0 : ventana[1] >= -ventana[0];
        datos.textos = [vert ? { x: c + 0.3 * s0, y: ventana[3] - 0.45, t: `x = ${num(c)}`, color: 'h', ancla: der ? 'start' : 'end' }
          : { x: der ? ventana[1] - 0.2 : ventana[0] + 0.2, y: c + 0.45, t: `y = ${num(c)}`, color: 'h', ancla: der ? 'end' : 'start' }];
      }
      alt = `punto A en ${parTxt(A)} y el espejo en ${c === 0 ? (vert ? 'el eje y' : 'el eje x') : `la recta ${vert ? 'x' : 'y'} = ${num(c)}`}`;
    } else if (d.tipo === 'refl-central') {
      const C = d.C;
      datos = Object.assign(base, { ventana: ventanaDe(C[0], C[1], Math.abs(A[0] - C[0]) + 1, Math.abs(A[1] - C[1]) + 1, [A, C]), puntos: [ptoFig(A, 'A', 'i'), ptoFig(C, 'C', 'h')] });
      alt = `punto A en ${parTxt(A)} y el centro C en ${parTxt(C)}`;
    } else return null;
    return { pieza: 'rm-movimientos', datos, alt: `Plano cuadriculado con sus ejes: ${alt}.` };
  }

  const TIPOS_POR_IDEA = {
    'mover-sin-deformar': ['imagen-t', 'otro-t', 'paso-t'],
    'girar-alrededor': ['giro90', 'giro-grande', 'giro-centro'],
    'reflejar-en-eje': ['refl-eje', 'refl-recta', 'refl-central'],
    semejanza: ['area-k', 'perim-areas', 'fichas'],
    rodamiento: ['poligono', 'vueltas', 'recta-rueda'],
    'area-barrida': ['arco', 'esquina', 'region'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();
  const ORDEN = [0, 1, 2].flatMap(j => Object.values(TIPOS_POR_IDEA).map(l => l[j]));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const n = /(\d+)$/.exec(String(semilla));
    const tipo = o.tipo && CONSTR[o.tipo] ? o.tipo : idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : n ? ORDEN[+n[1] % ORDEN.length] : rng.elegir(TIPOS);
    for (let intento = 0; intento < 3000; intento++) {
      const p = CONSTR[tipo](rng);
      if (p && p.alternativas.length >= 4) {
        p.id = `${ID}#${semilla}`;
        p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(k => TIPOS_POR_IDEA[k].includes(tipo)) }, p._datos);
        const esc = figura(p._datos);
        if (esc) p.escena = esc;
        return p;
      }
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  // resolver(_datos): la respuesta desde los datos del problema, para casos.json y las pruebas.
  function resolver(d) {
    const k = p => `${p[0]};${p[1]}`;
    switch (d.tipo) {
      case 'imagen-t': return k([d.A[0] + d.u, d.A[1] + d.v]);
      case 'otro-t': return k([d.B[0] + d.A2[0] - d.A[0], d.B[1] + d.A2[1] - d.A[1]]);
      case 'paso-t': return k([d.A2[0] - d.A[0], d.A2[1] - d.A[1]]);
      case 'giro90': case 'giro-grande': return k(girar(d.A, d.giro));
      case 'giro-centro': return k(girar(d.A, d.giro, d.C));
      case 'refl-eje': return k(d.eje === 'x' ? [d.A[0], -d.A[1]] : [-d.A[0], d.A[1]]);
      case 'refl-recta': return k(d.eje === 'x' ? [2 * d.c - d.A[0], d.A[1]] : [d.A[0], 2 * d.c - d.A[1]]);
      case 'refl-central': return k([2 * d.C[0] - d.A[0], 2 * d.C[1] - d.A[1]]);
      case 'area-k': return String(d.S * d.k * d.k);
      case 'perim-areas': return String(d.P1 * Math.sqrt(d.S2 / d.S1));
      case 'fichas': { let q = 1; while (d.m * (q + 1) ** 2 <= d.N) q++; return String(d.m * q * q); }
      case 'poligono': return `${2 * d.r}|${d.n * d.l}`;
      case 'vueltas': return String((d.R + d.r) / d.r);
      case 'recta-rueda': return `${2 * d.r * d.n}|0`;
      case 'arco': return `${d.r * d.t / 180}|0`;
      case 'esquina': return `${Math.hypot(d.a, d.b) / 2}|0`;
      case 'region': return `${(d.a * d.a + d.b * d.b) / 4}|${d.a * d.b}`;
    }
    return null;
  }

  const calc = { resolver, girar, figura };
  return { id: ID, titulo: 'Movimiento de figuras: trasladar, girar, reflejar, ampliar, rodar y barrer', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
