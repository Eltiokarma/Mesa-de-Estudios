/*
 * Generador «Áreas y líneas notables»: la práctica de las cinco ideas de trigonometria.areas-y-lineas-notables
 * (contenido/teoria/trigonometria/areas-y-lineas-notables.js). Formato "predicciones" (docs/arquitectura.md). Funciona en
 * el navegador (window.Generadores['trig-areas']) y en Node (require). No usa motor: los valores salen de números
 * exactos (ángulos notables con la convención del examen, triángulos de Herón de lados enteros).
 *
 * Propuesta: docs/etapa18/propuesta-trigonometria.areas-y-lineas-notables.md §7 (Gerson delegó el criterio).
 * Los casos son los mismos constructores de «Ahora tú» de la unidad, copiados aquí con herramienta (la teoría no se carga
 * en la pantalla de práctica): una sola fuente de casos, con otras semillas.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; generar(semilla, { tipo }) uno solo; sin nada, las cinco ideas con el mismo peso.
 *   area-dos-lados     al-area (1) · al-angulo (2) el ángulo desde el área, con su suplemento · al-incluido (3) el ángulo
 *                      comprendido sale de los otros dos
 *   heron-semiangulos  he-area (1) · he-mitad (2) tan(A/2) con los lados · he-altura (3) una altura por Herón
 *   area-y-radios      ra-in (1) · ra-circ (2) · ra-ex (3)
 *   cevianas           ce-pie (1) pie de la bisectriz · ce-bis (2) largo de la bisectriz · ce-cos (3) ceviana por cosenos
 *   area-cuadrilatero  cu-area (1) · cu-despeja (2) una diagonal · cu-dos (3) dos triángulos con una diagonal común
 *
 * Colores de la unidad (§6 de la propuesta): ángulos en carmín (ang, h), lados y diagonales en turquesa (lado, i),
 * alturas, radios y cevianas en naranja (largo, o), el área en violeta (area, f); sin verde.
 * Errores: TR25 es de docs/investigacion/trigonometria-ideas-erroneas.md (parcial); T-HM, T-PER y T-SEM de
 * docs/investigacion/etapa19/trigonometria.areas-y-lineas-notables.md (por verificar); los demás son hipótesis de aula.
 * Cuentas comprobadas aparte con plantillas/trig-areas/juez.js (no usa este generador ni la unidad: mide la figura con
 * coordenadas): casos.json y generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'trig-areas';
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x === null || x === undefined ? '' : typeof x !== 'object' ? String(x)
    : x.frac ? `${conPar(plano(x.frac[0]))}/${conPar(plano(x.frac[1]))}` : x.raiz !== undefined ? `√${conPar(plano(x.raiz))}`
      : x.sub ? plano(x.sub[0]) + String(x.sub[1]).split('').map(c => SUBI[c] || c).join('') : x.sup ? `${plano(x.sup[0])}${SUPI[x.sup[1]] || '^' + plano(x.sup[1])}`
        : x.negrita !== undefined ? plano(x.negrita) : String(x.t));
  const SUBI = { 1: '₁', 2: '₂', a: 'ₐ' }, SUPI = { 2: '²' };
  const conPar = t => (/[ +−·]/.test(t.trim()) ? `(${t})` : t);
  const Kit = { formatear: P.formatear, plano };

  // >>> COPIADO DE LA UNIDAD (entre sus marcas «<<CASOS» y «<<CASO1» a «<<CASO5»; la prueba exige que siga igual) >>>
  const SEP = '   ·   ';
  const RADG = Math.PI / 180;
  const sen = g => Math.sin(g * RADG), cos = g => Math.cos(g * RADG);
  const fx = (v, d = 2) => Kit.formatear(Math.abs(v) < 5e-10 ? 0 : v, d);
  const dH = t => ({ v: 'c-h', t }), dI = t => ({ v: 'c-i', t }), dO = t => ({ v: 'c-o', t }), dF = t => ({ v: 'c-f', t });
  const AN = { A: dH('A'), B: dH('B'), C: dH('C'), th: dH('θ') };
  const LA = { a: dI('a'), b: dI('b'), c: dI('c') };
  const D1 = { sub: [dI('d'), '1'] }, D2 = { sub: [dI('d'), '2'] };
  const SS = dF('S'), HH = dO('h'), RR = dO('R'), rr_ = dO('r'), RA = { sub: [dO('r'), 'a'] }, TT = dO('t');
  const S1 = { sub: [dF('S'), '1'] }, S2 = { sub: [dF('S'), '2'] };
  const MEDIO = { frac: ['1', '2'] };
  const mitad = x => ({ frac: [x, '2'] });
  // «=» si el número se ve exacto con los decimales que se escriben; si no, «≈».
  const igu = (v, d = 2) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-9 ? '=' : '≈');
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  // Números exactos (n/d)·√r, con r sin cuadrados: los valores notables y sus productos.
  function EX(n, d = 1, r = 1) {
    if (n === 0) return { n: 0, d: 1, r: 1 };
    let k = 1;
    for (let q = 2; q * q <= r; q++) while (r % (q * q) === 0) { r /= q * q; k *= q; }
    n *= k; if (d < 0) { n = -n; d = -d; }
    const m = mcd(n, d);
    return { n: n / m, d: d / m, r };
  }
  const exM = (...xs) => xs.reduce((u, w) => EX(u.n * w.n, u.d * w.d, u.r * w.r));
  const exV = u => u.n / u.d * Math.sqrt(u.r);
  const exT = u => (u.n === 0 ? '0' : `${u.n < 0 ? '−' : ''}${Math.abs(u.n) === 1 && u.r > 1 ? '' : Math.abs(u.n)}${u.r > 1 ? '√' + u.r : ''}${u.d > 1 ? '/' + u.d : ''}`);
  // Un número exacto con su unidad y, si lleva raíz, su valor aproximado: «9√3 cm² (unos 15,59)».
  const exU = (u, un) => `${exT(u)}${un ? ' ' + un : ''}`;
  // Seno y coseno exactos de los ángulos de la convención del examen (30°, 37°, 45°, 53°, 60°, 90° y sus suplementos).
  const SN = { 0: EX(0), 30: EX(1, 2), 37: EX(3, 5), 45: EX(1, 2, 2), 53: EX(4, 5), 60: EX(1, 2, 3), 90: EX(1) };
  const CN = { 0: EX(1), 30: EX(1, 2, 3), 37: EX(4, 5), 45: EX(1, 2, 2), 53: EX(3, 5), 60: EX(1, 2), 90: EX(0) };
  const senEx = g => SN[g <= 90 ? g : 180 - g];
  const cosEx = g => (g <= 90 ? CN[g] : exM(EX(-1), CN[180 - g]));
  // Azar con semilla para «Ahora tú» y «Así se resuelve».
  function azar(sem) {
    let q = (sem * 2654435761 + 1818181) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Opciones de «Ahora tú»: la correcta y hasta tres distractores sin repetir texto ni valor (la app las baraja). Cada
  // distractor es [id, texto, código de error, explicación, valor?]. Un valor a menos del 2 % del de la correcta no entra.
  function opcionesAT(correcta, valorOk, distractores) {
    const vistos = new Set([correcta]), out = [{ id: 'c', texto: correcta, correcta: true }];
    for (const d of distractores) {
      if (!d || d[1] === null || d[1] === undefined || vistos.has(d[1])) continue;
      if (typeof d[4] === 'number' && (!Number.isFinite(d[4]) || d[4] <= 0 || (Number.isFinite(valorOk) && Math.abs(d[4] - valorOk) < 0.02 * Math.abs(valorOk)))) continue;
      vistos.add(d[1]);
      out.push({ id: d[0], texto: d[1], error: d[2], siFuera: d[3] });
      if (out.length === 4) break;
    }
    return out;
  }
  // Tres de cuatro distractores, sin que siempre falte el mismo (así la correcta no queda siempre en un extremo).
  const tresDe = (rr, xs) => { const k = rr.ent(0, xs.length - 1); return xs.filter((_, i) => i !== k); };
  const ciclo = (xs, sem) => xs[((sem % xs.length) + xs.length) % xs.length];
  // Un caso de «Ahora tú» que no repite un ejemplo, la predicción ni los primeros casos de «Así se resuelve».
  const firma = x => Kit.plano(x).replace(/\s+/g, ' ').trim();
  function sinRepetir(caso, sem, idea) {
    const previos = new Set((idea.ejemplos || []).map(e => firma(e.enunciado)).concat([firma(idea.predice.pregunta)]));
    if (idea.resuelve) for (let s = 0; s < 12; s++) previos.add(firma(idea.resuelve.generar(s).enunciado));
    for (let i = 0; i < 300; i++) {
      const c = caso(azar(sem * 7 + 17 + i * 7919));
      if (c && c.opciones.length >= 4 && !previos.has(firma(c.pregunta))) return c;
    }
    throw new Error(`${caso.name}: no salió un caso distinto de los ejemplos`);
  }
  // Datos que se repiten (contrato, punto 13): fórmulas y valores, nunca el paso hecho.
  const DN = {
    not: 'sen 30° = 1/2; sen 37° = 3/5; sen 45° = √2/2; sen 53° = 4/5; sen 60° = √3/2',
    cosn: 'cos 30° = √3/2; cos 37° = 4/5; cos 45° = √2/2; cos 53° = 3/5; cos 60° = 1/2',
    // 37° y 53° no son exactos (cierre, 23 dic): se dice de dónde salen, como en «Triángulos rectángulos».
    n345: '37° y 53°: los ángulos del triángulo 3-4-5, redondeados (convención del examen)',
    sup: 'sen(180° − x) = sen x y cos(180° − x) = −cos x',
    lal: 'S = ½ b c sen A, con A el ángulo comprendido entre b y c',
    suma: 'A + B + C = 180° en todo triángulo',
    p: 'p = (a + b + c)/2, el semiperímetro',
    heron: 'S = √(p(p − a)(p − b)(p − c))',
    cosMitad: 'cos(A/2) = √(p(p − a)/(bc))',
    senMitad: 'sen(A/2) = √((p − b)(p − c)/(bc))',
    altura: 'S = a · h/2, con h la altura sobre el lado a',
    pr: 'S = p · r, con r el inradio',
    abcR: 'S = abc/(4R), con R el circunradio',
    exr: 'S = rₐ(p − a), con rₐ el exradio del lado a',
    senos: 'a/sen A = b/sen B = c/sen C = 2R (ley de senos)',
    cosenos: 'Ley de cosenos: a² = b² + c² − 2bc cos A, y lo mismo con los otros lados',
    reparto: 'Con D en BC: área de ABD entre área de ADC = BD/DC',
    bisPie: 'Si AD es bisectriz de A: BD/DC = c/b',
    bisLargo: 't = 2bc cos(A/2)/(b + c), el largo de la bisectriz de A',
    doble: 'sen 2x = 2 sen x cos x',
    cuad: 'S = ½ d₁ d₂ sen θ, con θ el ángulo entre las diagonales',
  };
  const raizTxt = N => (Math.abs(Math.sqrt(N) - Math.round(Math.sqrt(N))) < 1e-9 ? fx(Math.sqrt(N)) : `√${fx(N)}`);
  // Herón: el producto p(p − a)(p − b)(p − c), que es el cuadrado del área.
  const heronN = (av, bv, cv) => { const p = (av + bv + cv) / 2; return p * (p - av) * (p - bv) * (p - cv); };
  // Número racional n/d como texto: decimal si es corto y exacto (hasta 3 cifras), si no, fracción.
  function racT(n, d) {
    const m = mcd(n, d); n /= m; d /= m;
    if (d < 0) { n = -n; d = -d; }
    let q = d; while (q % 2 === 0) q /= 2; while (q % 5 === 0) q /= 5;
    return q === 1 && d <= 1000 ? fx(n / d, 3) : `${n}/${d}`;
  }
  
  // ---- Idea 1 ----
  // A (nivel 1): el área con dos lados y el ángulo comprendido. Errores: AREA-SIN-MEDIO, AREA-COS, TR25 (como si fuera recto).
  const ANG1 = [30, 150, 37, 143, 53, 127, 45, 135, 60, 120];
  function casoArea1(rr) {
    const bv = rr.ent(4, 15), cv = rr.ent(4, 15), Ad = rr.uno(ANG1);
    if (bv === cv) return null;
    const ok = exM(EX(bv * cv, 2), senEx(Ad)), co = exM(EX(bv * cv, 2), cosEx(Ad)), coAbs = EX(Math.abs(co.n), co.d, co.r);
    const un = 'cm²';
    return {
      pregunta: ['Dos lados de un triángulo miden ', LA.b, ` = ${bv} cm y `, LA.c, ` = ${cv} cm, y el ángulo entre ellos es `, AN.A, ` = ${Ad}°. ¿Cuánto mide su área `, SS, '?'],
      datos: [DN.lal, DN.not, DN.n345, DN.sup],
      _p: { tipo: 'al-area', b: bv, c: cv, A: Ad },
      opciones: opcionesAT(exU(ok, un), exV(ok), [
        ['sinmedio', exU(exM(ok, EX(2)), un), 'AREA-SIN-MEDIO', `Multiplicaste bien los dos lados por el seno de ${Ad}°, pero no sacaste la mitad: ${exU(exM(ok, EX(2)), un)} es el área del paralelogramo de esos lados. El triángulo es su mitad.`, exV(ok) * 2],
        ['cos', exU(coAbs, un), 'AREA-COS', `Usaste bien los dos lados y la mitad, pero con el coseno de ${Ad}°. La altura sobre b es c sen A, por eso el área lleva el seno.`, exV(coAbs)],
        ['recto', exU(EX(bv * cv, 2), un), 'TR25', `La mitad de ${bv} por ${cv} sería el área si el ángulo midiera 90°. Con ${Ad}° falta multiplicar por sen ${Ad}°, que es menor que 1.`, bv * cv / 2],
      ]),
      solucion: { texto: `El ángulo de ${Ad}° está entre los dos lados. Se multiplican la mitad, los lados y sen ${Ad}° = ${exT(senEx(Ad))}.`, ecuacion: [SS, ` = `, MEDIO, ` · ${bv} · ${cv} · ${exT(senEx(Ad))} = `, dF(exU(ok, un))] },
    };
  }
  // B (nivel 2): el ángulo desde el área: un ángulo y su suplemento. Errores: AREA-UNA-RAMA, AREA-COS.
  const SENOS1 = [[30, EX(1, 2)], [37, EX(3, 5)], [53, EX(4, 5)], [60, EX(1, 2, 3)]];
  function casoAngulo1(rr) {
    const [ag, s] = rr.uno(SENOS1), bv = rr.ent(4, 14), cv = rr.ent(4, 14), Sv = exM(EX(bv * cv, 2), s);
    if (bv === cv || (Sv.r === 1 && Sv.d > 2)) return null;
    const ob = 180 - ag, co = 90 - ag;
    return {
      pregunta: ['Dos lados de un triángulo miden ', LA.b, ` = ${bv} cm y `, LA.c, ` = ${cv} cm, y su área es `, SS, ` = ${exT(Sv)} cm². ¿Cuánto puede medir el ángulo `, AN.A, ' entre ellos?'],
      datos: [DN.lal, DN.not, DN.n345, DN.sup],
      _p: { tipo: 'al-angulo', b: bv, c: cv, S: exV(Sv), ag },
      opciones: opcionesAT(`${ag}° o ${ob}°`, NaN, [
        ['agudo', `Solo ${ag}°`, 'AREA-UNA-RAMA', `${ag}° sí sirve: su seno es ${exT(s)}. Pero ${ob}° tiene el mismo seno, así que también da un triángulo con esa área.`],
        ['obtuso', `Solo ${ob}°`, 'AREA-UNA-RAMA', `${ob}° sí sirve. Pero su suplemento, ${ag}°, tiene el mismo seno, ${exT(s)}, y también da esa área.`],
        ['cos', `${co}° o ${180 - co}°`, 'AREA-COS', `Despejaste bien el número ${exT(s)}, pero buscaste el ángulo cuyo coseno lo vale. El área lleva el seno del ángulo comprendido.`],
      ]),
      solucion: { texto: `Se despeja sen A. Dos ángulos de un triángulo tienen ese seno: ${ag}° y su suplemento.`, ecuacion: ['sen ', AN.A, ' = ', { frac: [`2 · ${exT(Sv)}`, `${bv} · ${cv}`] }, ` = ${exT(s)}`, SEP, AN.A, ' = ', dH(`${ag}° o ${ob}°`)] },
    };
  }
  // C (nivel 3): el ángulo comprendido sale de los otros dos. Los lados cumplen la ley de senos (b/c = sen B/sen C).
  // Errores: AREA-INCLUIDO (usa sen B o sen C), AREA-SIN-MEDIO, TR25.
  const TRIOS1 = [[37, 53, 3, 4], [53, 37, 4, 3], [30, 30, 1, 1], [30, 90, 1, 2], [90, 30, 2, 1], [37, 90, 3, 5], [90, 53, 5, 4], [45, 45, 1, 1], [60, 60, 1, 1]];
  function casoIncluido1(rr) {
    const [Bd, Cd, pb, pc] = rr.uno(TRIOS1), k = rr.ent(2, 5), bv = pb * k, cv = pc * k, Ad = 180 - Bd - Cd;
    const ok = exM(EX(bv * cv, 2), senEx(Ad)), un = 'cm²';
    const conB = exM(EX(bv * cv, 2), senEx(Bd)), conC = exM(EX(bv * cv, 2), senEx(Cd));
    return {
      pregunta: ['En el triángulo ABC, ', LA.b, ` = ${bv} cm, `, LA.c, ` = ${cv} cm, `, AN.B, ` = ${Bd}° y `, AN.C, ` = ${Cd}°. ¿Cuánto mide su área `, SS, '?'],
      datos: [DN.lal, DN.suma, DN.not, DN.n345],
      _p: { tipo: 'al-incluido', b: bv, c: cv, B: Bd, C: Cd },
      opciones: opcionesAT(exU(ok, un), exV(ok), [
        ['conB', exU(conB, un), 'AREA-INCLUIDO', `Usaste bien b y c, pero con el ángulo B = ${Bd}°, que no está entre ellos: B está en la punta de a y c. Entre b y c está A = ${Ad}°.`, exV(conB)],
        ['conC', exU(conC, un), 'AREA-INCLUIDO', `Usaste bien b y c, pero con el ángulo C = ${Cd}°, que no está entre ellos. Entre b y c está A, que sale de restar: ${Ad}°.`, exV(conC)],
        ['sinmedio', exU(exM(ok, EX(2)), un), 'AREA-SIN-MEDIO', `El ángulo A = ${Ad}° está bien hallado y bien usado. Falta la mitad: ${exU(exM(ok, EX(2)), un)} es el área del paralelogramo.`, exV(ok) * 2],
        ['recto', exU(EX(bv * cv, 2), un), 'TR25', `La mitad de ${bv} por ${cv} sería el área con A = 90°. Aquí A mide ${Ad}° y hay que multiplicar por su seno.`, bv * cv / 2],
      ]),
      solucion: { texto: `b y c salen de A, así que el ángulo comprendido es A: ${Ad}°. Después se usa la fórmula.`, ecuacion: [AN.A, ` = 180° − ${Bd}° − ${Cd}° = ${Ad}°`, SEP, SS, ' = ', MEDIO, ` · ${bv} · ${cv} · ${exT(senEx(Ad))} = `, dF(exU(ok, un))] },
    };
  }
  
  // ---- Idea 2 ----
  // Triángulos de lados enteros con área entera (de Herón): el área sale exacta y la raíz se ve.
  const HERON = [[5, 5, 6], [5, 5, 8], [6, 8, 10], [5, 12, 13], [9, 10, 17], [10, 13, 13], [13, 13, 24], [10, 17, 21], [8, 15, 17], [11, 13, 20], [13, 20, 21], [7, 15, 20], [4, 13, 15], [9, 12, 15], [13, 14, 15]];
  const mezclar3 = (rr, t) => { const x = t.slice(); for (let i = 2; i > 0; i--) { const j = rr.ent(0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  // A (nivel 1): el área con Herón. Errores: HERON-SIN-RAIZ, T-HM (el perímetro en lugar de p), HERON-SIN-P (sin el factor p), HERON-RECTO.
  function casoHeron2(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), p = (av + bv + cv) / 2, N = heronN(av, bv, cv), S = Math.sqrt(N);
    const P = 2 * p, Np = P * (P - av) * (P - bv) * (P - cv), exP = EX(1, 1, Np), cortos = [av, bv, cv].sort((x, y) => x - y);
    const recto = EX(cortos[0] * cortos[1], 2);
    return {
      pregunta: [`Un terreno triangular tiene lados de ${av} m, ${bv} m y ${cv} m. ¿Cuánto mide su área `, SS, '?'],
      datos: [DN.p, DN.heron],
      _p: { tipo: 'he-area', a: av, b: bv, c: cv },
      opciones: opcionesAT(`${fx(S)} m²`, S, tresDe(rr, [
        ['sinraiz', `${fx(N)} m²`, 'HERON-SIN-RAIZ', `Hallaste bien p = ${fx(p)} y el producto ${fx(p)} · ${fx(p - av)} · ${fx(p - bv)} · ${fx(p - cv)} = ${fx(N)}. Falta la raíz cuadrada: el área es √${fx(N)}.`, N],
        ['per', `${exT(exP)} m²`, 'T-HM', `Usaste el perímetro ${fx(P)} en lugar de su mitad: √(${fx(P)} · ${fx(P - av)} · ${fx(P - bv)} · ${fx(P - cv)}) = ${exT(exP)}. Herón usa p = ${fx(p)}.`, exV(exP)],
        ['sinp', `${exT(EX(1, 1, N / p))} m²`, 'HERON-SIN-P', `Dejaste fuera el factor p: √(${fx(p - av)} · ${fx(p - bv)} · ${fx(p - cv)}) = ${exT(EX(1, 1, N / p))}. Herón multiplica p por las tres restas.`, Math.sqrt(N / p)],
        ['recto', `${exT(recto)} m²`, 'HERON-RECTO', `Tomaste la mitad de ${cortos[0]} por ${cortos[1]}, como si el ángulo entre esos lados fuera recto. Con solo los lados no se sabe ese ángulo: va Herón.`, exV(recto)],
      ])),
      solucion: { texto: `p = ${fx(p)}, y p menos cada lado da ${fx(p - av)}, ${fx(p - bv)} y ${fx(p - cv)}. Se multiplica y se saca la raíz.`, ecuacion: [SS, ' = ', { raiz: `${fx(p)} · ${fx(p - av)} · ${fx(p - bv)} · ${fx(p - cv)}` }, ' = ', { raiz: fx(N) }, ' = ', dF(`${fx(S)} m²`)] },
    };
  }
  // Fracción reducida «n/d» (o entero) de un racional dado como n/d.
  const fracT = (n, d) => { const m = mcd(n, d); n /= m; d /= m; return d === 1 ? `${n}` : `${n}/${d}`; };
  // Raíz de una fracción n/d, como texto exacto: √(n/d) = √(n·d)/d.
  const raizFrac = (n, d) => { const m = mcd(n, d); n /= m; d /= m; return exT(EX(1, d, n * d)); };
  // B (nivel 2): tan(A/2) con los lados. Errores: HERON-MITAD-INV, HERON-OTRO-LADO, HERON-SIN-RAIZ.
  function casoMitad2(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), P = av + bv + cv;
    if (av === bv || av === cv || bv === cv) return null;
    // Con todo al doble para no tener mitades: p − b = (P − 2b)/2, etc.
    const pa = P - 2 * av, pb = P - 2 * bv, pc = P - 2 * cv, n = pb * pc, d = P * pa;
    const tOk = raizFrac(n, d), vOk = Math.sqrt(n / d);
    return {
      pregunta: ['En un triángulo de lados ', LA.a, ` = ${av}, `, LA.b, ` = ${bv} y `, LA.c, ` = ${cv}, ¿cuánto vale tan(A/2)?`],
      datos: [DN.p, 'tan(A/2) = √((p − b)(p − c)/(p(p − a)))'],
      _p: { tipo: 'he-mitad', a: av, b: bv, c: cv },
      opciones: opcionesAT(tOk, vOk, [
        ['inv', raizFrac(d, n), 'HERON-MITAD-INV', `Usaste bien p y las diferencias, pero pusiste la fracción al revés: arriba van p − b y p − c. Así sale ${raizFrac(d, n)}, la cotangente.`, Math.sqrt(d / n)],
        ['otro', raizFrac(pa * pb, P * pc), 'HERON-OTRO-LADO', `Arriba pusiste p − a y p − b, y abajo p − c: eso da ${raizFrac(pa * pb, P * pc)}, la tangente de C/2. Para A, abajo va p − a.`, Math.sqrt(pa * pb / (P * pc))],
        ['sinraiz', fracT(n, d), 'HERON-SIN-RAIZ', `La fracción ${fracT(n, d)} está bien armada, pero falta la raíz cuadrada: ${fracT(n, d)} es el cuadrado de tan(A/2).`, n / d],
      ]),
      solucion: { texto: `p = ${fx(P / 2)}; p − a = ${fx(pa / 2)}, p − b = ${fx(pb / 2)} y p − c = ${fx(pc / 2)}. Se reemplaza en la fórmula.`, ecuacion: ['tan ', mitad(AN.A), ' = ', { raiz: { frac: [`${fx(pb / 2)} · ${fx(pc / 2)}`, `${fx(P / 2)} · ${fx(pa / 2)}`] } }, ' = ', dH(tOk)] },
    };
  }
  // C (nivel 3): una altura con Herón. Errores: HERON-H-MITAD (S/a), HERON-OTRA-BASE, T-SEM (2S/p).
  function casoAltura2(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), p = (av + bv + cv) / 2, S = Math.sqrt(heronN(av, bv, cv));
    if (av === bv) return null;
    const h = 2 * S / av;
    const op = v => `${fx(v)} m`;
    return {
      pregunta: [`Un triángulo tiene lados de ${av} m, ${bv} m y ${cv} m. ¿Cuánto mide la altura `, HH, ` trazada sobre el lado de ${av} m?`],
      datos: [DN.p, DN.heron, 'S = lado · h/2, con h la altura sobre ese lado'],
      _p: { tipo: 'he-altura', a: av, b: bv, c: cv },
      opciones: opcionesAT(op(h), h, [
        ['mitad', op(S / av), 'HERON-H-MITAD', `El área ${fx(S)} m² está bien. Al despejar, faltó el 2: h = 2S/lado. Dividir ${fx(S)} entre ${av} da ${fx(S / av)}, la mitad de la altura.`, S / av],
        ['otra', op(2 * S / bv), 'HERON-OTRA-BASE', `El área ${fx(S)} m² está bien, pero dividiste entre ${bv}: esa es la altura sobre el lado de ${bv} m. La pedida va sobre el de ${av} m.`, 2 * S / bv],
        ['sem', op(2 * S / p), 'T-SEM', `El área ${fx(S)} m² está bien, pero dividiste 2S entre el semiperímetro ${fx(p)}. La altura sale de dividir entre su lado, ${av}.`, 2 * S / p],
      ]),
      solucion: { texto: `Primero el área con Herón: S = ${fx(S)} m². Después se despeja la altura sobre ${av}.`, ecuacion: [HH, ' = ', { frac: [`2 · ${fx(S)}`, `${av}`] }, ` ${igu(h)} `, dO(`${fx(h)} m`)] },
    };
  }
  
  // ---- Idea 3 ----
  // A (nivel 1): el inradio. Errores: T-SEM (divide entre el perímetro), RADIO-INV (p/S), RADIO-CIRC (da R).
  function casoIn3(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), P = av + bv + cv, S = Math.sqrt(heronN(av, bv, cv)), p = P / 2;
    const r = racT(2 * S, P), op = t => `${t} m`;
    return {
      pregunta: [`Una plaza triangular tiene lados de ${av} m, ${bv} m y ${cv} m. ¿Cuánto mide el radio `, rr_, ' de la pileta que toca sus tres bordes?'],
      datos: [DN.p, DN.heron, DN.pr],
      _p: { tipo: 'ra-in', a: av, b: bv, c: cv },
      opciones: opcionesAT(op(r), 2 * S / P, [
        ['per', op(racT(S, P)), 'T-SEM', `El área ${fx(S)} m² está bien, pero la dividiste entre el perímetro ${P}. En S = p · r va el semiperímetro, ${fx(p)}: así sale ${racT(S, P)}, la mitad de r.`, S / P],
        ['inv', op(racT(P, 2 * S)), 'RADIO-INV', `Despejaste al revés: p/S = ${racT(P, 2 * S)}. De S = p · r sale r = S/p.`, P / (2 * S)],
        ['circ', op(racT(av * bv * cv, 4 * S)), 'RADIO-CIRC', `${racT(av * bv * cv, 4 * S)} es el radio de la circunferencia que pasa por las esquinas. La pileta toca los bordes: es la inscrita, con S = p · r.`, av * bv * cv / (4 * S)],
      ]),
      solucion: { texto: `p = ${fx(p)} y, con Herón, S = ${fx(S)} m². Se despeja r de S = p · r.`, ecuacion: [rr_, ' = ', { frac: [fx(S), fx(p)] }, ' = ', dO(op(r))] },
    };
  }
  // B (nivel 2): el circunradio. Errores: RADIO-SIN-4, RADIO-DIAM (da 2R), RADIO-INSCRITO (da r).
  function casoCirc3(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), P = av + bv + cv, S = Math.sqrt(heronN(av, bv, cv)), abc = av * bv * cv;
    const R = racT(abc, 4 * S), op = t => `${t} cm`;
    return {
      pregunta: [`Un triángulo de lados ${av} cm, ${bv} cm y ${cv} cm tiene área de ${fx(S)} cm². ¿Cuánto mide el radio `, RR, ' de la circunferencia que pasa por sus vértices?'],
      datos: [DN.abcR, DN.pr],
      _p: { tipo: 'ra-circ', a: av, b: bv, c: cv, S },
      opciones: opcionesAT(op(R), abc / (4 * S), [
        ['sin4', op(racT(abc, S)), 'RADIO-SIN-4', `Dividiste ${abc} entre ${fx(S)} y salió ${racT(abc, S)}. Faltó el 4 del denominador: R = abc/(4S).`, abc / S],
        ['diam', op(racT(abc, 2 * S)), 'RADIO-DIAM', `${racT(abc, 2 * S)} es abc/(2S): el diámetro, no el radio. El radio es la mitad.`, abc / (2 * S)],
        ['in', op(racT(2 * S, P)), 'RADIO-INSCRITO', `Usaste S = p · r y salió ${racT(2 * S, P)}: el radio de la inscrita, que toca los lados. La que pasa por los vértices usa S = abc/(4R).`, 2 * S / P],
      ]),
      solucion: { texto: 'La circunferencia que pasa por los vértices es la circunscrita. Se despeja R de S = abc/(4R).', ecuacion: [RR, ' = ', { frac: [`${av} · ${bv} · ${cv}`, `4 · ${fx(S)}`] }, ' = ', dO(op(R))] },
    };
  }
  // C (nivel 3): un exradio. Errores: RADIO-EX-IN (da r), RADIO-EX-LADO (usa p − b), RADIO-EX-A (divide entre a).
  function casoEx3(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), P = av + bv + cv, S = Math.sqrt(heronN(av, bv, cv));
    if (av === bv) return null;
    const pa2 = P - 2 * av, pb2 = P - 2 * bv, op = t => `${t} cm`, ok = racT(2 * S, pa2);
    return {
      pregunta: ['Un triángulo tiene lados ', LA.a, ` = ${av} cm, `, LA.b, ` = ${bv} cm y `, LA.c, ` = ${cv} cm. ¿Cuánto mide el exradio `, RA, ', el del lado a?'],
      datos: [DN.p, DN.heron, DN.exr],
      _p: { tipo: 'ra-ex', a: av, b: bv, c: cv },
      opciones: opcionesAT(op(ok), 2 * S / pa2, [
        ['in', op(racT(2 * S, P)), 'RADIO-EX-IN', `${racT(2 * S, P)} es S/p, el inradio. La exinscrita del lado a divide el área entre p − a = ${fx(pa2 / 2)}.`, 2 * S / P],
        ['lado', op(racT(2 * S, pb2)), 'RADIO-EX-LADO', `Dividiste entre p − b = ${fx(pb2 / 2)}: así sale ${racT(2 * S, pb2)}, el exradio del lado b. Para el lado a va p − a.`, 2 * S / pb2],
        ['a', op(racT(S, av)), 'RADIO-EX-A', `Dividiste el área ${fx(S)} entre el lado a: ${racT(S, av)}. La fórmula usa p − a, no a.`, S / av],
      ]),
      solucion: { texto: `p = ${fx(P / 2)} y, con Herón, S = ${fx(S)} cm². Se divide entre p − a = ${fx(pa2 / 2)}.`, ecuacion: [RA, ' = ', { frac: [fx(S), fx(pa2 / 2)] }, ' = ', dO(op(ok))] },
    };
  }
  
  // ---- Idea 4 ----
  // A (nivel 1): el pie de la bisectriz. Errores: BIS-MEDIO (la mitad), BIS-INV (DC en lugar de BD), BIS-SUMA (c/b · a).
  function casoPie4(rr) {
    const bv = rr.ent(3, 12), cv = rr.ent(3, 12), av = rr.ent(Math.abs(bv - cv) + 1, bv + cv - 1);
    if (bv === cv || (av * cv) % (bv + cv) !== 0) return null;
    const bd = av * cv / (bv + cv), op = v => `${fx(v)} cm`;
    return {
      pregunta: ['En el triángulo ABC, AB = ', LA.c, ` = ${cv} cm, AC = `, LA.b, ` = ${bv} cm y BC = `, LA.a, ` = ${av} cm. La bisectriz de A corta a BC en D. ¿Cuánto mide BD?`],
      datos: [DN.bisPie],
      _p: { tipo: 'ce-pie', a: av, b: bv, c: cv },
      opciones: opcionesAT(op(bd), bd, [
        ['medio', op(av / 2), 'BIS-MEDIO', `${fx(av / 2)} es la mitad de BC: ahí cae la mediana. La bisectriz parte BC en razón ${cv} a ${bv}, no en dos mitades.`, av / 2],
        ['inv', op(av - bd), 'BIS-INV', `${fx(av - bd)} es DC, el trozo junto a AC. BD es el trozo junto a AB: ${av} por ${cv}/${bv + cv}.`, av - bd],
        ['razon', op(av * cv / bv), 'BIS-RAZON', `Multiplicaste ${av} por ${cv}/${bv} y salió ${fx(av * cv / bv)}. La razón ${cv} : ${bv} reparte BC en ${bv + cv} partes: va ${cv}/${bv + cv}.`, av * cv / bv],
      ]),
      solucion: { texto: `BD/DC = ${cv}/${bv}: BC se reparte en ${bv + cv} partes y BD tiene ${cv}.`, ecuacion: ['BD = ', `${av} · `, { frac: [`${cv}`, `${bv + cv}`] }, ' = ', dI(op(bd))] },
    };
  }
  // B (nivel 2): el largo de la bisectriz con A = 60° o 120°. Errores: BIS-SIN-COS, BIS-SEN, BIS-SIN-2.
  function casoBis4(rr) {
    const Ad = rr.uno([60, 120]), bv = rr.ent(2, 12), cv = rr.ent(2, 12);
    if (bv === cv) return null;
    const h = Ad / 2, base = EX(2 * bv * cv, bv + cv), t = exM(base, cosEx(h)), un = ' cm';
    return {
      pregunta: ['En el triángulo ABC, ', LA.b, ` = ${bv} cm, `, LA.c, ` = ${cv} cm y `, AN.A, ` = ${Ad}°. ¿Cuánto mide la bisectriz `, TT, ' de A?'],
      datos: [DN.bisLargo, 'cos 30° = √3/2; cos 60° = 1/2; sen 30° = 1/2; sen 60° = √3/2'],
      _p: { tipo: 'ce-bis', b: bv, c: cv, A: Ad },
      opciones: opcionesAT(exT(t) + un, exV(t), [
        ['sincos', exT(base) + un, 'BIS-SIN-COS', `${exT(base)} es 2bc/(b + c), sin el coseno. La bisectriz es más corta: falta multiplicar por cos ${h}° = ${exT(cosEx(h))}.`, exV(base)],
        ['sen', exT(exM(base, senEx(h))) + un, 'BIS-SEN', `Usaste sen ${h}° = ${exT(senEx(h))} y salió ${exT(exM(base, senEx(h)))}. La fórmula lleva el coseno de la mitad de A.`, exV(exM(base, senEx(h)))],
        ['sin2', exT(exM(t, EX(1, 2))) + un, 'BIS-SIN-2', `Faltó el 2 del numerador: ${exT(exM(t, EX(1, 2)))} es la mitad del largo.`, exV(t) / 2],
      ]),
      solucion: { texto: `La mitad de ${Ad}° es ${h}°, y cos ${h}° = ${exT(cosEx(h))}.`, ecuacion: [TT, ' = ', { frac: [`2 · ${bv} · ${cv} · ${exT(cosEx(h))}`, `${bv + cv}`] }, ' = ', dO(exT(t) + un)] },
    };
  }
  // C (nivel 3): una ceviana con la ley de cosenos, con B = 60°. Errores: CEV-SIGNO, T-PIT, CEV-SIN-2, CEV-SIN-COS.
  function casoCos4(rr) {
    const cv = rr.ent(2, 10), m = rr.ent(2, 10);
    if (cv === m) return null;
    const N = cv * cv + m * m - cv * m, ok = EX(1, 1, N), un = ' m';
    const mas = EX(1, 1, cv * cv + m * m + cv * m), pit = EX(1, 1, cv * cv + m * m), sin2 = EX(1, 2, 4 * (cv * cv + m * m) - 2 * cv * m);
    return {
      pregunta: ['En el triángulo ABC, AB = ', `${cv} m y el ángulo `, AN.B, ` mide 60°. El punto D está sobre BC, a ${m} m de B. ¿Cuánto mide la ceviana AD?`],
      datos: [DN.cosenos, 'cos 60° = 1/2'],
      _p: { tipo: 'ce-cos', c: cv, m, B: 60 },
      opciones: opcionesAT(exT(ok) + un, exV(ok), tresDe(rr, [
        ['signo', exT(mas) + un, 'CEV-SIGNO', `Sumaste el término 2 · ${cv} · ${m} · cos 60° = ${cv * m} en lugar de restarlo: √${cv * cv + m * m + cv * m} = ${exT(mas)}.`, exV(mas)],
        ['pit', exT(pit) + un, 'T-PIT', `Usaste Pitágoras: √(${cv}² + ${m}²) = ${exT(pit)}. El ángulo B mide 60°, no 90°: falta restar 2 · ${cv} · ${m} · cos 60°.`, exV(pit)],
        ['sin2', exT(sin2) + un, 'CEV-SIN-2', `Restaste ${cv} · ${m} · cos 60° sin el 2: √(${cv * cv + m * m} − ${fx(cv * m / 2)}) = ${exT(sin2)}.`, exV(sin2)],
        ['sincos', `${Math.abs(cv - m)}` + un, 'CEV-SIN-COS', `Restaste 2 · ${cv} · ${m} sin multiplicar por cos 60° = 1/2: √(${cv * cv + m * m} − ${2 * cv * m}) = ${Math.abs(cv - m)}.`, Math.abs(cv - m)],
      ])),
      solucion: { texto: `En el triángulo ABD se conocen AB = ${cv}, BD = ${m} y el ángulo B = 60° entre ellos.`, ecuacion: [{ sup: ['AD', '2'] }, ` = ${cv * cv} + ${m * m} − 2 · ${cv} · ${m} · `, MEDIO, ` = ${N}`, SEP, 'AD = ', dO(exT(ok) + un)] },
    };
  }
  
  // ---- Idea 5 ----
  // A (nivel 1): el área con las diagonales. Errores: AREA-SIN-MEDIO, AREA-COS, CUAD-SIN-SEN.
  function casoArea5(rr) {
    const d1v = rr.ent(4, 20), d2v = rr.ent(4, 20), th = rr.uno(ANG1);
    if (d1v === d2v) return null;
    const ok = exM(EX(d1v * d2v, 2), senEx(th)), co = exM(EX(d1v * d2v, 2), cosEx(th)), coA = EX(Math.abs(co.n), co.d, co.r), un = ' cm²';
    return {
      pregunta: ['Las diagonales de un cuadrilátero miden ', D1, ` = ${d1v} cm y `, D2, ` = ${d2v} cm, y forman `, AN.th, ` = ${th}°. ¿Cuánto mide su área `, SS, '?'],
      datos: [DN.cuad, DN.not, DN.n345, DN.sup],
      _p: { tipo: 'cu-area', d1: d1v, d2: d2v, th },
      opciones: opcionesAT(exT(ok) + un, exV(ok), [
        ['sinmedio', exT(exM(ok, EX(2))) + un, 'AREA-SIN-MEDIO', `Multiplicaste las diagonales por sen ${th}°, pero faltó la mitad: ${exT(exM(ok, EX(2)))} es el doble del área.`, exV(ok) * 2],
        ['cos', exT(coA) + un, 'AREA-COS', `Usaste cos ${th}° en lugar del seno: ${exT(coA)}. Cada triángulo del cruce tiene el seno en su área.`, exV(coA)],
        ['sinsen', exT(EX(d1v * d2v, 2)) + un, 'CUAD-SIN-SEN', `${exT(EX(d1v * d2v, 2))} es la mitad de ${d1v} por ${d2v}: el área si las diagonales se cortaran en ángulo recto. Con ${th}° falta multiplicar por sen ${th}°.`, d1v * d2v / 2],
      ]),
      solucion: { texto: `Se multiplican la mitad, las dos diagonales y sen ${th}° = ${exT(senEx(th))}.`, ecuacion: [SS, ' = ', MEDIO, ` · ${d1v} · ${d2v} · ${exT(senEx(th))} = `, dF(exT(ok) + un)] },
    };
  }
  // B (nivel 2): una diagonal desde el área. Errores: CUAD-DESP-MEDIO, AREA-COS, CUAD-DESP-SEN.
  function casoDesp5(rr) {
    const th = rr.uno([30, 150, 37, 143, 53, 127, 90]), s = senEx(th), d1v = rr.ent(4, 20), d2v = rr.ent(4, 20);
    const S = exM(EX(d1v * d2v, 2), s);
    if (d1v === d2v || S.r !== 1 || S.d !== 1) return null;
    const Sv = exV(S), un = ' cm', cS = Math.abs(exV(cosEx(th)));
    const sinMedio = Sv / (d1v * exV(s)), conCos = cS > 1e-9 ? 2 * Sv / (d1v * cS) : NaN, sinSen = 2 * Sv / d1v;
    const t = v => `${racT(Math.round(v * 1000), 1000)}${un}`;
    return {
      pregunta: ['Un cuadrilátero tiene área ', SS, ` = ${fx(Sv)} cm². Sus diagonales forman `, AN.th, ` = ${th}° y una mide `, D1, ` = ${d1v} cm. ¿Cuánto mide la otra, `, D2, '?'],
      datos: [DN.cuad, DN.not, DN.n345, DN.sup],
      _p: { tipo: 'cu-despeja', S: Sv, d1: d1v, th },
      opciones: opcionesAT(t(d2v), d2v, [
        ['medio', t(sinMedio), 'CUAD-DESP-MEDIO', `Al despejar, el ½ se perdió: ${fx(Sv)} entre ${d1v} · ${exT(s)} da ${racT(Math.round(sinMedio * 1000), 1000)}, la mitad de d₂.`, sinMedio],
        ['cos', Number.isFinite(conCos) ? t(conCos) : null, 'AREA-COS', `Usaste cos ${th}° en lugar del seno y salió ${Number.isFinite(conCos) ? racT(Math.round(conCos * 1000), 1000) : ''}. La fórmula lleva el seno.`, conCos],
        ['sinsen', t(sinSen), 'CUAD-DESP-SEN', `Despejaste sin el seno: 2 · ${fx(Sv)}/${d1v} = ${racT(Math.round(sinSen * 1000), 1000)}. Falta dividir también entre sen ${th}° = ${exT(s)}.`, sinSen],
      ]),
      solucion: { texto: `Se escribe la fórmula y se despeja d₂: ${fx(Sv)} = ½ · ${d1v} · d₂ · ${exT(s)}.`, ecuacion: [D2, ' = ', { frac: [`2 · ${fx(Sv)}`, `${d1v} · ${exT(s)}`] }, ' = ', dI(t(d2v))] },
    };
  }
  // C (nivel 3): dos triángulos con una diagonal común. Errores: AREA-SIN-MEDIO, CUAD-UNO, CUAD-UN-ANG.
  const SR = [30, 37, 53, 90, 150, 143, 127];
  function casoDos5(rr) {
    const d = rr.ent(6, 14), x = rr.ent(3, 12), y = rr.ent(3, 12), al = rr.uno(SR), be = rr.uno(SR);
    if (x === y || al === be || al + be >= 180) return null;
    const s1 = exM(EX(d * x, 2), senEx(al)), s2 = exM(EX(d * y, 2), senEx(be)), S = exV(s1) + exV(s2);
    const uno = d * (x + y) / 2 * exV(senEx(al)), op = v => `${fx(v)} cm²`;
    return {
      pregunta: [`En el cuadrilátero KLMN, la diagonal KM mide ${d} cm. KL = ${x} cm forma ${al}° con KM, y KN = ${y} cm forma ${be}° con KM. ¿Cuánto mide su área `, SS, '?'],
      datos: ['El área de un triángulo es la mitad de dos lados por el seno del ángulo entre ellos', DN.not, DN.n345, DN.sup],
      _p: { tipo: 'cu-dos', d, x, y, al, be },
      opciones: opcionesAT(op(S), S, [
        ['sinmedio', op(2 * S), 'AREA-SIN-MEDIO', `Sumaste bien los dos triángulos, pero sin la mitad: ${fx(2 * S)} es el doble.`, 2 * S],
        ['uno', op(Math.max(exV(s1), exV(s2))), 'CUAD-UNO', `${fx(Math.max(exV(s1), exV(s2)))} es solo uno de los triángulos. KM parte el cuadrilátero en dos: falta sumar el otro.`, Math.max(exV(s1), exV(s2))],
        ['unang', op(uno), 'CUAD-UN-ANG', `Juntaste ${x} + ${y} = ${x + y} con un solo ángulo, ${al}°: ${fx(uno)}. Cada triángulo lleva su propio ángulo.`, uno],
      ]),
      solucion: { texto: `KM parte el cuadrilátero en KLM y KMN: ${fx(exV(s1))} cm² y ${fx(exV(s2))} cm².`, ecuacion: [SS, ' = ', MEDIO, ` · ${d} · ${x} · ${exT(senEx(al))} + `, MEDIO, ` · ${d} · ${y} · ${exT(senEx(be))} = `, dF(op(S))] },
    };
  }
    // <<< FIN DE LO COPIADO <<<

  // ======================= Formato «predicciones» =======================
  const FUENTE_TR = 'docs/investigacion/trigonometria-ideas-erroneas.md';
  const FUENTE_AR = 'docs/investigacion/etapa19/trigonometria.areas-y-lineas-notables.md';
  const resp = id => (id === 'TR25' ? { respaldo: 'parcial', fuente: FUENTE_TR } : ['T-HM', 'T-PER', 'T-SEM'].includes(id) ? { respaldo: 'parcial', fuente: FUENTE_AR } : { respaldo: 'hipotesis', fuente: null });
  const VARS = { ang: { nombre: 'el ángulo', color: 'h' }, lado: { nombre: 'el lado o la diagonal', color: 'i' }, largo: { nombre: 'la altura, el radio o la ceviana', color: 'o' }, area: { nombre: 'el área', color: 'f' } };
  const CLAVE = { 'c-h': 'ang', 'c-i': 'lado', 'c-o': 'largo', 'c-f': 'area' };
  // Los nodos de la unidad, como tramos de la práctica: textos y variables de color.
  function tramos(x) {
    const out = [];
    const ir = y => {
      if (Array.isArray(y)) y.forEach(ir);
      else if (y === null || y === undefined) return;
      else if (typeof y === 'string' || typeof y === 'number') out.push(String(y));
      else if (y.v) out.push(P.v(CLAVE[y.v] || 'ang', y.t));
      else if (y.sub && y.sub[0] && y.sub[0].v) out.push(P.v(CLAVE[y.sub[0].v] || 'ang', plano(y)));
      else out.push(plano(y));
    };
    ir(x);
    return out;
  }
  const ENUN = 'Con las fórmulas y los valores de los Datos.';
  const CONSTRUIR = {
    'al-area': casoArea1, 'al-angulo': casoAngulo1, 'al-incluido': casoIncluido1,
    'he-area': casoHeron2, 'he-mitad': casoMitad2, 'he-altura': casoAltura2,
    'ra-in': casoIn3, 'ra-circ': casoCirc3, 'ra-ex': casoEx3,
    'ce-pie': casoPie4, 'ce-bis': casoBis4, 'ce-cos': casoCos4,
    'cu-area': casoArea5, 'cu-despeja': casoDesp5, 'cu-dos': casoDos5,
  };
  const TIPOS_POR_IDEA = {
    'area-dos-lados': ['al-area', 'al-angulo', 'al-incluido'],
    'heron-semiangulos': ['he-area', 'he-mitad', 'he-altura'],
    'area-y-radios': ['ra-in', 'ra-circ', 'ra-ex'],
    cevianas: ['ce-pie', 'ce-bis', 'ce-cos'],
    'area-cuadrilatero': ['cu-area', 'cu-despeja', 'cu-dos'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): de menos a más, las cinco ideas.
  const PAPEL = { 'papel-1': 'al-area', 'papel-2': 'he-area', 'papel-3': 'ra-in', 'papel-4': 'ce-pie', 'papel-5': 'cu-area',
    'papel-6': 'al-angulo', 'papel-7': 'ra-circ', 'papel-8': 'ce-bis' };
  // Unidad de la respuesta, para el papel: la que trae el texto de la correcta.
  const UNIDAD = t => (/cm²|m²/.test(t) ? (t.match(/[cd]?m²/) || [''])[0] : /°/.test(t) ? '°' : (t.match(/ ([cd]?m)$/) || ['', ''])[1]);

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && !o.tipo && PAPEL[String(semilla)];
    const tipo = o.tipo && CONSTRUIR[o.tipo] ? o.tipo : forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const rr = azar(rng.entero(0, 2147483646));
    for (let intento = 0; intento < 500; intento++) {
      const c = CONSTRUIR[tipo](rr);
      if (!c || c.opciones.length < 4) continue;
      const ok = c.opciones.find(x => x.correcta);
      const errores = c.opciones.filter(x => !x.correcta).map(x => Object.assign({ id: x.error, clave: x.texto, texto: x.texto, explicacion: plano(x.siFuera) }, resp(x.error)));
      let alternativas;
      try { alternativas = P.armarTexto({ correcta: { clave: ok.texto, texto: ok.texto }, errores, rng, total: 4 }); } catch (e) { continue; }
      if (alternativas.length < 4) continue;
      const pregunta = tramos(c.pregunta), solucion = [tramos(c.solucion.texto), tramos(c.solucion.ecuacion)];
      const usadas = new Set();
      for (const linea of [pregunta, ...solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
      return {
        id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
        enunciado: [ENUN], pregunta, datos: c.datos.map(plano), alternativas, solucion,
        respuesta: { valor: ok.texto, unidad: UNIDAD(ok.texto) },
        _datos: { idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo], pregunta: plano(c.pregunta) },
      };
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo}`);
  }

  return { id: ID, titulo: 'Áreas y líneas notables', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
