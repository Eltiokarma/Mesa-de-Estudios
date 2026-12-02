/*
 * Generador «Polígonos regulares»: la práctica de las cinco ideas de geometria.poligonos-regulares
 * (contenido/teoria/geometria/poligonos-regulares.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['geo-poligonos']) y en Node (require). Propuesta: docs/etapa11/propuesta-geometria.md §7a.
 * Etapa 11 (1 dic 2026): reemplaza al generador de la versión 0.1.0, que mezclaba trapecios y cuadriláteros de otra
 * unidad y usaba senos y cosenos que la rama no da.
 *
 * Tipos por idea (nivel 1: un paso; 2: dos pasos; 3: de examen):
 *   central-y-apotema   central (1): el ángulo central · lados (1): n desde el interior · base (2): el ángulo entre un
 *                       radio y un lado · mas (3): con k lados más, el central baja d°
 *   apotema-y-area      apotema (1): con R y ℓ · area (1): con ℓ y a · radio (2): con ℓ y a · areaR (3): con R y ℓ
 *   inscritos-notables  lado3 (1) · apo3 (1) · radio3 (2): R desde el lado · dos3 (3): dos inscritos en la misma
 *   dos-n-lados         oct (1): el octógono desde R · doce (2): el dodecágono · gen2n (2): con la apotema escrita · per12 (3): perímetro
 *   seccion-aurea       mayor (1): la parte mayor · diag (1): la diagonal del pentágono · dec (2): el lado del
 *                       decágono · estrella (3): el tramo AP de la estrella
 * Todos se resuelven con el texto (sin figura). Los polígonos que no son notables traen sus medidas escritas con dos
 * decimales, y solo se usan los casos en que esos números dan por Pitágoras lo mismo que el polígono de verdad.
 *
 * Datos (punto 13; molde §4): una línea por dato, las mismas de la teoría, nunca el paso hecho. Errores: GE7 y GE4
 * (documentados), GE11, GE5 y GE-PC-solo-lados (parciales), GE-REG, GE-POL y GE-AUR (hipótesis)
 * (docs/investigacion/geometria-ideas-erroneas.md). Cada explicación empieza por lo que el alumno hizo bien o dice qué es
 * el valor que dio. Cuentas comprobadas aparte (casos.json, «verificacion») y en generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geo-poligonos';
  const GE = 'docs/investigacion/geometria-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const r2 = x => Math.round(x * 100) / 100;
  const exacto = x => Math.abs(r2(x) - x) < 1e-9;
  const cm = x => `${exacto(x) ? '' : '≈ '}${f(r2(x))} cm`, cm2 = x => `${exacto(x) ? '' : '≈ '}${f(r2(x))} cm²`, gr = x => `${f(x)}°`, lados = x => `${f(x)} lados`;
  const rz = (k, m) => (m === 1 ? f(k) : `${k === 1 ? '' : f(k)}√${m}`);
  const RESPALDO = { GE7: 'documentado', GE4: 'documentado', GE11: 'parcial', GE5: 'parcial', 'GE-PC-solo-lados': 'parcial' };
  const er = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: RESPALDO[id] || 'hipotesis', fuente: RESPALDO[id] ? GE : null });
  const ladoDe = (n, R) => 2 * R * Math.sin(Math.PI / n), apoDe = (n, R) => R * Math.cos(Math.PI / n);
  const PHI = (1 + Math.sqrt(5)) / 2, AUR = (Math.sqrt(5) - 1) / 2;

  const D = {
    tri: 'Uniendo el centro O con los n vértices, el polígono regular queda partido en n triángulos isósceles iguales.',
    cen: 'Ángulo central: θ = 360° ÷ n.',
    int: 'Ángulo interior: α = 180° − θ.',
    suma: 'Los tres ángulos de un triángulo suman 180°.',
    apo: 'Apotema a: va del centro O al punto medio de un lado, y es perpendicular a ese lado.',
    pit: 'Radio, apotema y medio lado: R² = a² + (ℓ ÷ 2)².',
    area: 'Área: S = n · ℓ · a ÷ 2.',
    ins: 'Inscrito: sus vértices están en la circunferencia, y su radio es el de la circunferencia.',
    l3: 'Triángulo equilátero inscrito: ℓ₃ = R√3 y a₃ = R ÷ 2.',
    l4: 'Cuadrado inscrito: ℓ₄ = R√2 y a₄ = R√2 ÷ 2.',
    l6: 'Hexágono regular inscrito: ℓ₆ = R y a₆ = R√3 ÷ 2.',
    raiz: '√2 ≈ 1,414 y √3 ≈ 1,732',
    dosn: 'Lado de 2n desde el de n: ℓ₂ₙ² = 2R² − 2R · aₙ.',
    flecha: 'Flecha: el tramo entre el punto medio del lado y el arco; mide R − a.',
    aur: 'Sección áurea: P parte AB de modo que AB ÷ AP = AP ÷ PB, con AP la parte mayor.',
    ap: 'Parte mayor: AP = AB · (√5 − 1) ÷ 2, unos 0,618 del total.',
    phi: 'Razón áurea: φ = (1 + √5) ÷ 2 ≈ 1,618.',
    pen: 'Pentágono regular: la diagonal es φ veces el lado, d = φ · ℓ.',
    dec: 'Decágono regular inscrito: ℓ₁₀ = R · (√5 − 1) ÷ 2.',
  };
  const D_NOT = [D.ins, D.l3, D.l4, D.l6];
  const NOMBRE = { 3: 'triángulo equilátero', 4: 'cuadrado', 5: 'pentágono regular', 6: 'hexágono regular', 7: 'heptágono regular', 8: 'octógono regular', 9: 'eneágono regular', 10: 'decágono regular', 12: 'dodecágono regular' };
  const FORMA = { 3: 'triángulo', 4: 'cuadrado', 6: 'hexágono' };
  const NOT = { 3: { l: R => [R, 3], a: R => [R / 2, 1] }, 4: { l: R => [R, 2], a: R => [R / 2, 2] }, 6: { l: R => [R, 1], a: R => [R / 2, 3] } };
  const vr = ([k, m]) => k * Math.sqrt(m), tr = ([k, m]) => `${rz(k, m)} cm`;
  // Polígonos que no son notables, con medidas de dos decimales que cuadran por Pitágoras (ver la cabecera).
  const MED = [];
  for (const n of [5, 7, 8, 9, 10, 12]) for (const R of [4, 5, 8, 10, 12, 15, 20]) {
    const q = { n, R, l: r2(ladoDe(n, R)), a: r2(apoDe(n, R)) };
    if (r2(Math.sqrt(R * R - (q.l / 2) ** 2)) === q.a && r2(Math.sqrt(q.a * q.a + (q.l / 2) ** 2)) === R) MED.push(q);
  }

  // ---------- Idea 1: ángulo central y ángulo interior ----------
  function central(rng) {
    const n = rng.elegir([5, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40]), th = 360 / n;
    return { enunciado: [`Un polígono regular tiene ${n} lados.`], pregunta: ['¿Cuánto mide su ángulo central?'], datos: [D.tri, D.cen], correcta: th, fmt: gr,
      errores: [er('GE-REG8', 180 - th, `Partir en triángulos está bien, pero ${gr(180 - th)} es el ángulo interior; el central se mide en el centro.`),
        er('GE-REG3', 180 / n, `Repartir entre ${n} está bien, pero alrededor del centro hay 360°, no 180°.`),
        er('GE-REG3', (180 - th) / 2, `${gr((180 - th) / 2)} es un ángulo de la base del triángulo central, no el de su punta en O.`)],
      solucion: [['Los ángulos centrales son iguales y dan una vuelta: '], [`θ = 360° ÷ ${n} = `, v('x', gr(th)), '.']], _datos: { tipo: 'central', idea: 'central-y-apotema', nivel: 1, n } };
  }
  function ladosT(rng) {
    const n = rng.elegir([6, 8, 10, 12, 18, 20, 24, 30, 36]), th = 360 / n, al = 180 - th;
    return { enunciado: [`Cada ángulo interior de un polígono regular mide ${gr(al)}.`], pregunta: ['¿Cuántos lados tiene?'], datos: [D.cen, D.int], correcta: n, fmt: lados,
      errores: [er('GE-POL20', th, `Restar de 180° está bien: sale el central, ${gr(th)}. Pero ese es un ángulo; falta ver cuántas veces cabe en 360°.`),
        er('GE-REG3', 180 / th, 'Sacar el central está bien, pero los centrales dan una vuelta entera: se reparte 360°, no 180°.'),
        er('GE-POL21', al / th, 'Comparar el interior con el central no cuenta lados: los lados salen de 360° ÷ θ.')],
      solucion: [[`θ = 180° − ${gr(al)} = ${gr(th)}.`], [`n = 360° ÷ ${gr(th)} = `, v('x', String(n)), '.']], _datos: { tipo: 'lados', idea: 'central-y-apotema', nivel: 1, n } };
  }
  function base(rng) {
    const n = rng.elegir([5, 6, 8, 9, 10, 12, 15, 18, 20]), th = 360 / n, b = (180 - th) / 2;
    return { enunciado: [`Un polígono regular de ${n} lados tiene centro O.`], pregunta: ['¿Cuánto mide el ángulo que forman, en un vértice, un radio y un lado?'], datos: [D.tri, D.cen, D.suma], correcta: b, fmt: gr,
      errores: [er('GE-REG3', th, `${gr(th)} es el ángulo del triángulo central en O; el pedido está en la base, en el vértice.`),
        er('GE-REG8', 180 - th, `${gr(180 - th)} es el interior entero; el radio lo parte en dos mitades.`),
        er('GE-REG3', th / 2, `${gr(th / 2)} es la mitad del central; los ángulos de la base se reparten lo que falta para 180°.`)],
      solucion: [[`θ = 360° ÷ ${n} = ${gr(th)}, y el triángulo central es isósceles.`], [`(180° − ${gr(th)}) ÷ 2 = `, v('x', gr(b)), '.']], _datos: { tipo: 'base', idea: 'central-y-apotema', nivel: 2, n } };
  }
  const MAS = [[5, 1, 12], [8, 1, 5], [9, 1, 4], [10, 2, 6], [8, 2, 9], [6, 4, 24], [8, 4, 15], [12, 3, 6], [12, 6, 10], [6, 3, 20]];
  function mas(rng) {
    const [n, k, d] = rng.elegir(MAS);
    return { enunciado: [`Si un polígono regular tuviera ${k} ${k === 1 ? 'lado' : 'lados'} más, su ángulo central mediría ${d}° menos.`], pregunta: ['¿Cuántos lados tiene?'], datos: [D.cen], correcta: n, fmt: lados,
      errores: [er('GE-POL16', n + k, `${n + k} es el polígono con ${k} más; piden el de antes.`),
        er('GE-REG3', 360 / d, `${d}° no es un ángulo central: es la diferencia entre los dos.`),
        er('GE-REG11', n * (n + k), `n(n + ${k}) = ${n * (n + k)} está bien planteado, pero es el producto, no n.`),
        er('GE-POL16', n - k >= 3 ? n - k : NaN, `Plantear dos polígonos está bien, pero ${n - k} tiene ${k} lados menos: el otro tiene ${k} más.`)],
      solucion: [[`360 ÷ n − 360 ÷ (n + ${k}) = ${d}, así que n(n + ${k}) = ${n * (n + k)}.`], ['n = ', v('x', String(n)), '.']], _datos: { tipo: 'mas', idea: 'central-y-apotema', nivel: 3, n, k } };
  }

  // ---------- Idea 2: radio, apotema y área ----------
  function apotema(rng) {
    const q = rng.elegir(MED), a = r2(Math.sqrt(q.R * q.R - (q.l / 2) ** 2));
    return { enunciado: [`Un ${NOMBRE[q.n]} tiene radio ${q.R} cm y lado de ${f(q.l)} cm.`], pregunta: ['¿Cuánto mide su apotema?'], datos: [D.apo, D.pit], correcta: a, fmt: cm,
      errores: [er('GE-REG14', q.R - q.l / 2, 'Usar el radio y medio lado está bien, pero no se restan las medidas: se restan sus cuadrados.'),
        er('GE11', Math.sqrt(q.R * q.R + (q.l / 2) ** 2), 'Pitágoras está bien elegido, pero el radio es la hipotenusa: la apotema sale restando cuadrados.'),
        er('GE-REG6', q.R > q.l ? Math.sqrt(q.R * q.R - q.l * q.l) : NaN, 'Restar cuadrados está bien, pero el cateto es medio lado, no el lado entero.')],
      solucion: [[`a² = ${q.R}² − ${f(q.l / 2)}².`], ['a ≈ ', v('x', `${f(a)} cm`), '.']], _datos: { tipo: 'apotema', idea: 'apotema-y-area', nivel: 1, n: q.n, R: q.R } };
  }
  function area(rng) {
    const q = rng.elegir(MED), S = q.n * q.l * q.a / 2;
    return { enunciado: [`Un ${NOMBRE[q.n]} tiene lado de ${f(q.l)} cm y apotema de ${f(q.a)} cm.`], pregunta: ['¿Cuál es su área?'], datos: [D.apo, D.area], correcta: S, fmt: cm2,
      errores: [er('GE7', q.n * q.l * q.R / 2, 'Partir en triángulos está bien, pero su altura es la apotema, no el radio, que va inclinado.'),
        er('GE-REG4', q.n * q.l * q.a, 'Multiplicar n · ℓ · a está bien, pero cada triángulo es la mitad: falta dividir entre 2.'),
        er('GE-REG12', q.l * q.a / 2, `Ese es el área de un solo triángulo central; son ${q.n}.`)],
      solucion: [[`S = ${q.n} · ${f(q.l)} · ${f(q.a)} ÷ 2.`], ['S ', exacto(S) ? '= ' : '≈ ', v('x', `${f(S)} cm²`), '.']], _datos: { tipo: 'area', idea: 'apotema-y-area', nivel: 1, n: q.n, R: q.R } };
  }
  function radio(rng) {
    const q = rng.elegir(MED);
    return { enunciado: [`Un ${NOMBRE[q.n]} tiene lado de ${f(q.l)} cm y apotema de ${f(q.a)} cm.`], pregunta: ['¿Cuánto mide su radio?'], datos: [D.apo, D.pit], correcta: q.R, fmt: cm,
      errores: [er('GE-REG14', q.a + q.l / 2, 'Juntar la apotema con medio lado está bien pensado, pero se suman sus cuadrados, no las medidas.'),
        er('GE-REG6', Math.sqrt(q.a * q.a + q.l * q.l), 'Sumar cuadrados está bien, pero el cateto es medio lado: la apotema cae en el medio del lado.'),
        er('GE-REG1', q.a, 'Esa es la apotema, que llega al medio del lado; el radio llega a la esquina.')],
      solucion: [[`R² = ${f(q.a)}² + ${f(q.l / 2)}².`], ['R ≈ ', v('x', `${f(q.R)} cm`), '.']], _datos: { tipo: 'radio', idea: 'apotema-y-area', nivel: 2, n: q.n, R: q.R } };
  }
  function areaR(rng) {
    const q = rng.elegir(MED), a = r2(Math.sqrt(q.R * q.R - (q.l / 2) ** 2)), S = q.n * q.l * a / 2;
    return { enunciado: [`Un ${NOMBRE[q.n]} tiene radio ${q.R} cm y lado de ${f(q.l)} cm.`], pregunta: ['¿Cuál es su área?'], datos: [D.apo, D.pit, D.area], correcta: S, fmt: cm2,
      errores: [er('GE7', q.n * q.l * q.R / 2, 'Partir en triángulos está bien, pero su altura no es el radio, que está inclinado: es la apotema.'),
        er('GE-REG4', q.n * q.l * a, `Sacar la apotema, ${f(a)} cm, está bien; falta dividir entre 2.`),
        er('GE-REG14', q.n * q.l * (q.R - q.l / 2) / 2, 'La apotema no es el radio menos medio lado: se restan sus cuadrados.')],
      solucion: [[`a ≈ ${f(a)}, y S = ${q.n} · ${f(q.l)} · ${f(a)} ÷ 2.`], ['S ≈ ', v('x', `${f(S)} cm²`), '.']], _datos: { tipo: 'areaR', idea: 'apotema-y-area', nivel: 3, n: q.n, R: q.R } };
  }

  // ---------- Idea 3: inscritos notables ----------
  const RS = [4, 6, 8, 10, 12, 14, 16, 18, 20, 24];
  function lado3(rng) {
    const n = rng.elegir([3, 4, 6]), R = rng.elegir(RS), L = NOT[n].l(R);
    const otros = { 3: [[[R, 2], 'GE-REG5', 'es el lado del cuadrado inscrito'], [[R, 1], 'GE-REG5', 'es el lado del hexágono, igual al radio'], [[R / 2, 3], 'GE-REG1', 'es la apotema del hexágono']],
      4: [[[R, 3], 'GE-REG5', 'es el lado del triángulo inscrito'], [[R, 1], 'GE-REG5', 'es el lado del hexágono'], [[R / 2, 2], 'GE-REG1', 'es la apotema del cuadrado']],
      6: [[[R, 3], 'GE-REG5', 'es el lado del triángulo inscrito'], [[R, 2], 'GE-REG5', 'es el lado del cuadrado inscrito'], [[2 * R, 1], 'GE-REG6', 'es el diámetro']] }[n];
    return { enunciado: [`Un ${NOMBRE[n]} está inscrito en una circunferencia de ${R} cm de radio.`], pregunta: ['¿Cuánto mide su lado?'], datos: D_NOT, correcta: vr(L), fmt: () => tr(L), textos: otros.map(o => tr(o[0])),
      errores: otros.map(([x, e, d]) => Object.assign(er(e, vr(x), `Usar un notable está bien, pero ${tr(x)} ${d}.`), { texto: tr(x) })),
      solucion: [[`El lado del ${FORMA[n]} inscrito sale del radio.`], ['ℓ = ', v('x', tr(L)), '.']], _datos: { tipo: 'lado3', idea: 'inscritos-notables', nivel: 1, n, R } };
  }
  function apo3(rng) {
    const n = rng.elegir([3, 4, 6]), R = rng.elegir(RS), A = NOT[n].a(R);
    const otros = { 3: [[[R / 2, 3], 'GE-REG5', 'es la apotema del hexágono inscrito'], [[R, 1], 'GE-REG1', 'es el radio'], [[3 * R / 2, 1], 'GE-REG5', 'es la altura entera del triángulo']],
      4: [[[R / 2, 1], 'GE-REG5', 'es la apotema del triángulo inscrito'], [[R, 2], 'GE-REG1', 'es el lado del cuadrado'], [[R, 1], 'GE-REG1', 'es el radio']],
      6: [[[R / 2, 1], 'GE-REG5', 'es la apotema del triángulo inscrito'], [[R, 1], 'GE-REG1', 'es el radio, igual al lado'], [[R, 3], 'GE-REG5', 'es el lado del triángulo inscrito']] }[n];
    return { enunciado: [`Un ${NOMBRE[n]} está inscrito en una circunferencia de ${R} cm de radio.`], pregunta: ['¿Cuánto mide su apotema?'], datos: D_NOT, correcta: vr(A), fmt: () => tr(A),
      errores: otros.map(([x, e, d]) => Object.assign(er(e, vr(x), `Partir del radio está bien, pero ${tr(x)} ${d}.`), { texto: tr(x) })),
      solucion: [[`La apotema del ${FORMA[n]} inscrito sale del radio.`], ['a = ', v('x', tr(A)), '.']], _datos: { tipo: 'apo3', idea: 'inscritos-notables', nivel: 1, n, R } };
  }
  function radio3(rng) {
    const n = rng.elegir([3, 4]), R = rng.elegir([5, 7, 9, 11, 13, 15]), L = NOT[n].l(R), m = L[1];
    return { enunciado: [`Un ${NOMBRE[n]} inscrito en una circunferencia tiene lado ${tr(L)}.`], pregunta: ['¿Cuánto mide el radio?'], datos: D_NOT, correcta: R, fmt: x => `${f(x)} cm`,
      errores: [Object.assign(er('GE-REG10', R * m, `Para despejar R se divide entre √${m}; multiplicar da ${R * m} cm.`), { texto: `${R * m} cm` }),
        Object.assign(er('GE-REG5', vr(L), 'Ese es el lado: solo en el hexágono el lado mide lo mismo que el radio.'), { texto: tr(L) }),
        Object.assign(er('GE-REG1', vr(NOT[n].a(R)), 'Despejar está bien pensado, pero ese valor es la apotema.'), { texto: tr(NOT[n].a(R)) })],
      solucion: [[`R√${m} = ${rz(R, m)}.`], ['R = ', v('x', `${R} cm`), '.']], _datos: { tipo: 'radio3', idea: 'inscritos-notables', nivel: 2, n, R } };
  }
  function dos3(rng) {
    const [p, q] = rng.elegir([[6, 3], [3, 6], [4, 6], [6, 4], [3, 4], [4, 3]]), R = rng.elegir([6, 8, 10, 12, 14]), Lp = NOT[p].l(R), Lq = NOT[q].l(R);
    return { enunciado: [`En una circunferencia se inscriben un ${NOMBRE[p]} de lado ${tr(Lp)} y un ${NOMBRE[q]}.`], pregunta: [`¿Cuánto mide el lado del ${FORMA[q]}?`], datos: D_NOT, correcta: vr(Lq), fmt: () => tr(Lq),
      errores: [Object.assign(er('GE-REG5', vr(Lp), 'Lo que comparten es el radio, no el lado: ese es el lado del otro polígono.'), { texto: tr(Lp) }),
        Object.assign(er('GE-REG6', 2 * R, 'Ese es el diámetro: ningún lado de un inscrito mide tanto.'), { texto: `${2 * R} cm` }),
        Object.assign(er('GE-REG1', vr(NOT[q].a(R)), 'Ese valor es la apotema, no el lado.'), { texto: tr(NOT[q].a(R)) })],
      solucion: [[`Del lado del ${FORMA[p]} sale el radio: R = ${R}.`], ['ℓ = ', v('x', tr(Lq)), '.']], _datos: { tipo: 'dos3', idea: 'inscritos-notables', nivel: 3, p, q, R } };
  }

  // ---------- Idea 4: de n a 2n lados ----------
  function oct(rng) {
    const R = rng.elegir([4, 5, 6, 8, 9, 12, 15, 20]), l2 = R * R * (2 - Math.SQRT2), l = Math.sqrt(l2);
    return { enunciado: [`Un cuadrado está inscrito en una circunferencia de ${R} cm de radio.`], pregunta: ['¿Cuánto mide el lado del octógono regular inscrito en la misma circunferencia?'], datos: [D.dosn, D.l4, D.raiz], correcta: l, fmt: cm,
      errores: [er('GE-REG6', R * Math.SQRT2 / 2, 'Medio lado del cuadrado se queda en la cuerda; el lado nuevo sube hasta el arco.'),
        er('GE-REG9', R - R * Math.SQRT2 / 2, 'Esa es la flecha, R − a; el lado nuevo es la hipotenusa de la flecha con medio lado.'),
        er('GE-REG5', R * Math.SQRT2, 'Ese es el lado del cuadrado; el octógono tiene lados más cortos.')],
      solucion: [[`ℓ₈² = ${f(2 * R * R)} − ${rz(R * R, 2)} ≈ ${f(l2)}.`], ['ℓ₈ ≈ ', v('x', `${f(l)} cm`), '.']], _datos: { tipo: 'oct', idea: 'dos-n-lados', nivel: 1, R } };
  }
  function doce(rng) {
    const R = rng.elegir([4, 6, 8, 10, 12, 14, 20]), l2 = R * R * (2 - Math.sqrt(3)), l = Math.sqrt(l2);
    return { enunciado: [`Un hexágono regular está inscrito en una circunferencia de ${R} cm de radio.`], pregunta: ['¿Cuánto mide el lado del dodecágono regular inscrito en la misma circunferencia?'], datos: [D.dosn, D.l6, D.raiz], correcta: l, fmt: cm,
      errores: [er('GE-REG6', R / 2, 'Medio lado del hexágono se queda en la cuerda; el lado nuevo sube hasta el arco.'),
        er('GE-REG9', R - R * Math.sqrt(3) / 2, 'Esa es la flecha; el lado nuevo es la hipotenusa de la flecha con medio lado.'),
        er('GE-REG5', R, 'Ese es el lado del hexágono, igual al radio; el dodecágono tiene lados más cortos.')],
      solucion: [[`ℓ₁₂² = ${f(2 * R * R)} − ${rz(R * R, 3)} ≈ ${f(l2)}.`], ['ℓ₁₂ ≈ ', v('x', `${f(l)} cm`), '.']], _datos: { tipo: 'doce', idea: 'dos-n-lados', nivel: 2, R } };
  }
  // El de 2n con la apotema del de n escrita (solo casos en que el redondeo a centésimos no cambia el lado nuevo).
  const GEN = [[5, 6], [5, 20], [6, 5], [6, 20], [8, 8], [8, 15], [8, 20], [10, 8], [10, 20], [12, 20], [5, 10], [6, 8], [6, 10], [8, 10]]
    .map(([n, R]) => ({ n, R, a: r2(apoDe(n, R)) })).filter(q => r2(Math.sqrt(2 * q.R * q.R - 2 * q.R * q.a)) === r2(ladoDe(2 * q.n, q.R)));
  function gen2n(rng) {
    const q = rng.elegir(GEN), l2 = 2 * q.R * q.R - 2 * q.R * q.a, l = Math.sqrt(l2);
    return { enunciado: [`Un ${NOMBRE[q.n]} inscrito en una circunferencia de ${q.R} cm de radio tiene apotema de ${f(q.a)} cm.`], pregunta: [`¿Cuánto mide el lado del polígono regular inscrito de ${2 * q.n} lados?`], datos: [D.dosn], correcta: l, fmt: cm,
      errores: [er('GE-REG10', Math.sqrt(2 * q.R * q.R - q.R * q.a), 'Usar la regla está bien, pero el segundo término es 2R por la apotema: faltó el 2.'),
        er('GE-REG9', q.R - q.a, 'Esa es la flecha, el radio menos la apotema; el lado nuevo es más largo.'),
        er('GE-REG5', 2 * Math.sqrt(q.R * q.R - q.a * q.a), `Ese es el lado del polígono de ${q.n} lados; piden el de ${2 * q.n}.`),
        er('GE-REG10', l2, 'Ese es el cuadrado del lado: falta la raíz.')],
      solucion: [[`ℓ² = 2 · ${q.R * q.R} − 2 · ${q.R} · ${f(q.a)} = ${f(l2)}.`], ['ℓ ≈ ', v('x', `${f(l)} cm`), '.']], _datos: { tipo: 'gen2n', idea: 'dos-n-lados', nivel: 2, n: q.n, R: q.R } };
  }
  function per12(rng) {
    const R = rng.elegir([5, 6, 10, 12, 15, 20]), l = R * Math.sqrt(2 - Math.sqrt(3));
    return { enunciado: [`Un dodecágono regular está inscrito en una circunferencia de ${R} cm de radio.`], pregunta: ['¿Cuál es su perímetro?'], datos: [D.dosn, D.l6, D.raiz], correcta: 12 * l, fmt: cm,
      errores: [er('GE-REG6', 6 * R, 'Medio lado del hexágono como lado se queda corto; 6R es el perímetro del hexágono.'),
        er('GE-REG5', 12 * R, 'Contar 12 lados está bien, pero R es el lado del hexágono.'),
        er('GE-REG9', 12 * (R - R * Math.sqrt(3) / 2), 'Esa es la suma de doce flechas, no de doce lados.')],
      solucion: [[`ℓ₁₂ ≈ ${f(l)}, y son doce lados.`], ['12 · ', f(l), ' ≈ ', v('x', `${f(12 * l)} cm`), '.']], _datos: { tipo: 'per12', idea: 'dos-n-lados', nivel: 3, R } };
  }

  // ---------- Idea 5: la razón áurea ----------
  const dec = cm;
  function mayor(rng) {
    const AB = rng.elegir([4, 6, 8, 12, 16, 20, 24, 30, 50]), x = AB * AUR;
    return { enunciado: [`Un segmento AB de ${AB} cm se parte en sección áurea con un punto P, y AP es la parte mayor.`], pregunta: ['¿Cuánto mide AP?'], datos: [D.aur, D.ap], correcta: x, fmt: dec,
      errores: [er('GE-AUR2', AB - x, 'Esa es la parte menor, la que queda junto a B.'),
        er('GE-AUR3', AB * PHI, 'Multiplicar por 1,618 da más que el segmento entero; una parte sale con 0,618.'),
        er('GE-AUR2', AB / 2, 'Cortar por la mitad no es un corte áureo: las razones no coinciden.')],
      solucion: [[`AP = ${AB} · (√5 − 1) ÷ 2.`], ['AP ≈ ', v('x', `${f(x)} cm`), '.']], _datos: { tipo: 'mayor', idea: 'seccion-aurea', nivel: 1, AB } };
  }
  function diag(rng) {
    const l = rng.elegir([2, 3, 5, 6, 8, 10, 12, 14, 20]), d = l * PHI;
    return { enunciado: [`Un pentágono regular tiene lado ${l} cm.`], pregunta: ['¿Cuánto mide una de sus diagonales?'], datos: [D.pen, D.phi], correcta: d, fmt: dec,
      errores: [er('GE-AUR1', 2 * l, 'La diagonal es un atajo: mide menos que dos lados.'),
        er('GE-AUR1', l * Math.SQRT2, 'Esa sería la diagonal de un cuadrado de ese lado; el pentágono abre más.'),
        er('GE-AUR3', l * AUR, 'Usar la razón áurea está bien, pero al revés: la diagonal es más larga que el lado.')],
      solucion: [[`d = ${l} · 1,618.`], ['d ≈ ', v('x', `${f(d)} cm`), '.']], _datos: { tipo: 'diag', idea: 'seccion-aurea', nivel: 1, l } };
  }
  function decT(rng) {
    const R = rng.elegir([6, 8, 10, 12, 16, 20, 30]), l = R * AUR;
    return { enunciado: [`Un decágono regular está inscrito en una circunferencia de ${R} cm de radio.`], pregunta: ['¿Cuánto mide su lado?'], datos: [D.dec], correcta: l, fmt: dec,
      errores: [er('GE-REG5', R, 'Ese es el lado del hexágono, igual al radio; el decágono tiene lados más cortos.'),
        er('GE-AUR3', R * PHI, 'Multiplicar por 1,618 da un lado más largo que el radio.'),
        er('GE-AUR2', R - l, 'Esa es la parte menor del radio; el lado del decágono es la mayor.')],
      solucion: [[`ℓ₁₀ = ${R} · (√5 − 1) ÷ 2.`], ['ℓ₁₀ ≈ ', v('x', `${f(l)} cm`), '.']], _datos: { tipo: 'dec', idea: 'seccion-aurea', nivel: 2, R } };
  }
  function estrella(rng) {
    const l = rng.elegir([4, 6, 8, 10, 12, 15, 20]), d = l * PHI;
    return { enunciado: [`En un pentágono regular ABCDE de lado ${l} cm, las diagonales AC y BE se cortan en P, y PC mide lo mismo que el lado.`], pregunta: ['¿Cuánto mide AP?'], datos: [D.pen, D.phi], correcta: d - l, fmt: dec,
      errores: [er('GE-AUR2', d, 'Esa es la diagonal AC entera; AP es lo que queda después de PC.'),
        er('GE-AUR2', l, 'Ese es PC, igual al lado; AP es el otro tramo.'),
        er('GE-AUR1', d / 2, 'Las diagonales no se cortan en su punto medio: el cruce parte AC en sección áurea.'),
        er('GE-AUR2', l * (1 - AUR), 'Partir en sección áurea está bien, pero lo que se parte es la diagonal AC, no el lado: AP es AC menos PC.')],
      solucion: [[`AC = ${l} · 1,618 ≈ ${f(d)}.`], ['AP ≈ ', v('x', `${f(d - l)} cm`), '.']], _datos: { tipo: 'estrella', idea: 'seccion-aurea', nivel: 3, l } };
  }

  const TIPOS = { central, lados: ladosT, base, mas, apotema, area, radio, areaR, lado3, apo3, radio3, dos3, oct, doce, gen2n, per12, mayor, diag, dec: decT, estrella };
  const IDEAS = {
    'central-y-apotema': ['central', 'lados', 'base', 'mas'],
    'apotema-y-area': ['apotema', 'area', 'radio', 'areaR'],
    'inscritos-notables': ['lado3', 'apo3', 'radio3', 'dos3'],
    'dos-n-lados': ['oct', 'doce', 'gen2n', 'per12'],
    'seccion-aurea': ['mayor', 'diag', 'dec', 'estrella'],
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cinco ideas.
  const PAPEL = { 'papel-1': 'lados', 'papel-2': 'area', 'papel-3': 'lado3', 'papel-4': 'oct', 'papel-5': 'diag', 'papel-6': 'mas', 'papel-7': 'areaR', 'papel-8': 'dos3' };
  // Prueba del curso (reserva pr-01 y pr-02: catalogo/pruebas/geometria.json).
  const PRUEBA = { 'pr-01': 'lados', 'pr-02': 'apo3' };

  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[String(semilla)] || PRUEBA[String(semilla)] || opciones.tipo;
    const idea = opciones.idea && IDEAS[opciones.idea] ? opciones.idea : rng.elegir(Object.keys(IDEAS));
    const tipo = fijo || rng.elegir(IDEAS[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const pr = TIPOS[tipo](rng);
      const errores = pr.errores.filter(e => Number.isFinite(e.valor) && e.valor > 0 && Math.abs(e.valor - pr.correcta) >= 0.02 * pr.correcta && P.enEscala(e.valor, pr.correcta, e.id));
      const textos = new Map(pr.errores.filter(e => e.texto).map(e => [e.valor, e.texto]));
      const texto = x => (Math.abs(x - pr.correcta) < 1e-12 ? pr.fmt(x) : textos.get(x) || pr.fmt(x));
      const alternativas = P.armar({ correcta: pr.correcta, errores, rng, texto });
      if (alternativas.length < 4) continue;
      return { id: `${ID}#${semilla}`, variables: { x: { nombre: 'lo que se pide', color: 'f' } },
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: pr.correcta, unidad: '' }, _datos: Object.assign({ valor: pr.correcta }, pr._datos) };
    }
    throw new Error(`${ID}: no se pudo generar un problema con 4 alternativas distintas (${tipo})`);
  }

  // TIPOS_POR_IDEA: lo que lee el catálogo para «Practicar por idea» (herramientas/construir-catalogo.js).
  return { id: ID, titulo: 'Polígonos regulares', generar, TIPOS: Object.keys(TIPOS), IDEAS, TIPOS_POR_IDEA: IDEAS };
});
