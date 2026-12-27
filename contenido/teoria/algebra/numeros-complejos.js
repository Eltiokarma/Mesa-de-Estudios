/*
 * Teoría de «Números complejos» (algebra.numeros-complejos), rama «Ecuaciones e inecuaciones» de Álgebra.
 *
 * Etapa 16 del método delegado (10 dic 2026; docs/etapa16/propuesta-algebra.md, con sus «Decisiones tomadas»). Seis
 * ideas; conservan los seis id de antes, en otro orden y con otra Predice (el avance: REHECHAS_E6 de nucleo/avance.js,
 * marca prediccionNC y estudiadaNC).
 * 1 «Un número con dos partes» (`forma-binomica`: el mapa de cuadras desde la plaza) · 2 «Multiplicar por i gira 90°»
 * (`por-i-gira`: un molinete de papel) · 3 «Conjugado, módulo y división» (`conjugado-modulo`: un cerro reflejado en el
 * lago) · 4 «Forma polar: largo y ángulo» (`polar`: la pantalla de un radar) · 5 «Potencias y raíces» (`raices`: la
 * rueda de la feria) · 6 «El módulo mide distancias» (`regiones`: el aspersor de un jardín). Los objetos y el plano
 * son de la pieza nueva alg-complejo (los objetos, de prueba).
 *
 * Notación: z = a + bi y w = c + di; z̄ es el conjugado; |z|, el módulo; cis θ abrevia cos θ + i sen θ (como en
 * «Coordenadas polares y complejos», de Trigonometría); los argumentos van en grados, de 0° a 360°; los puntos, (a; b).
 * Letras: la tabla `letras`.
 * REGLA DE COLORES DE LA UNIDAD (docs/molde-unidad.md §5b; propuesta §6), en la tabla COLORES (def.colores):
 *   - naranja (c-o): z, el primer complejo (su flecha, su punto y su letra);
 *   - turquesa (c-i): w, el segundo complejo, y z₀, el centro de una región;
 *   - violeta (c-f): lo que se pide (z + w, z·w, z̄, el cociente, la potencia, las raíces, la región);
 *   - carmín (c-h): los ángulos (el giro de 90°, el argumento θ, el ángulo entre dos raíces);
 *   - tinta: las partes a, b, c y d, el módulo, los ejes y los números. Nunca verde.
 *
 * Errores: los C01–C21 de docs/investigacion/etapa16/algebra.numeros-complejos.md (C04 y C05 documentados, Seloane,
 * Ramaila y Ndlovu 2023; los demás, hipótesis), CX36 de plantillas/numeros-complejos (BA18, parcial) y los TAL-* de cada
 * idea (hipótesis de diseño, en su comentario). Práctica: plantillas/complejos-practica/. Las plantillas viejas
 * numeros-complejos y ecuaciones-polinomiales van a «Más mesas del tema».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../nucleo/complejos3d.js') : root.Complejos3D));
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, complejos3d) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const NB = ' ', RAD = Math.PI / 180;
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r();
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.noCero = (lo, hi) => { let w = 0; while (w === 0) w = lo + Math.floor(r() * (hi - lo + 1)); return w; };
    return r;
  }
  // Texto plano de una lista de partes.
  function plano(t) {
    if (t === null || t === undefined) return '';
    if (Array.isArray(t)) return t.map(plano).join('');
    if (typeof t !== 'object') return String(t);
    if (t.raiz) { const s = plano(t.raiz); return /^[\w²]+$/.test(s) ? `√${s}` : `√(${s})`; }
    if (t.sup) return `${plano(t.sup[0])}${{ 2: '²', 3: '³', 4: '⁴' }[plano(t.sup[1])] || '^' + plano(t.sup[1])}`;
    if (t.sub) return `${plano(t.sub[0])}${plano(t.sub[1])}`;
    if (t.frac) return t.frac.map(plano).join('/');
    if (t.abs) return `|${plano(t.abs)}|`;
    if (t.raya) return `conj(${plano(t.raya)})`;
    if (t.par) return `(${plano(t.par)})`;
    if (t.llave) return plano(t.llave);
    if (t.negrita) return plano(t.negrita);
    if (t.linea) return plano(t.linea);
    return t.t !== undefined ? String(t.t) : '';
  }
  // Opciones distintas por su texto (la correcta primero), hasta cuatro.
  function distintas(lista) {
    const vistos = new Set(), out = [];
    for (const o of lista) {
      if (!o || o.texto === null || o.texto === undefined || o.texto === '') continue;
      const t = plano(o.texto);
      if (vistos.has(t) || /NaN|undefined|Infinity/.test(t)) continue;
      vistos.add(t); out.push(Object.assign({}, o, { texto: t }));
    }
    return out.slice(0, 4);
  }
  // La forma no delata (lección 13): la correcta nunca es la única opción con i, sin i, con raíz, con fracción o
  // negativa; siempre hay otra opción de su misma forma.
  const forma = t => `${/i\b/.test(t) ? 'i' : 'r'}${/√/.test(t) ? 'q' : ''}${/\//.test(t) ? 'f' : ''}${/^−/.test(t) ? '-' : '+'}`;
  const sinForma = ops => { const c = ops.find(o => o.correcta); return ops.some(o => !o.correcta && forma(o.texto) === forma(c.texto)); };
  function conOpciones(caso, r) {
    for (let i = 0; i < 800; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && (c._libre || sinForma(c.opciones))) return c; }
    throw new Error(`${caso.name}: no salieron opciones distintas`);
  }
  // Fracciones exactas { p, q } con q > 0.
  const mcd = (u, w) => (w ? mcd(w, u % w) : Math.abs(u));
  const Q = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = mcd(p, q) || 1; return { p: p / g, q: q / g }; };
  const aQ = x => (typeof x === 'object' ? x : Q(x));
  const fr = z => (z.q === 1 ? f(z.p) : `${z.p < 0 ? '−' : ''}${Math.abs(z.p)}/${z.q}`);
  const ig = t => `${NB}=${NB}${String(t).replace(/ /g, NB)}`;   // « = valor» sin corte: el renglón no termina en «=» (ecuaciones-ancho)
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón
  const pn = v => (v < 0 ? `(${f(v)})` : f(v));       // un número entre paréntesis si es negativo: 3·(−2)
  const mono = (k, L) => (k === 1 ? L : k === -1 ? `−${L}` : `${f(k)}${L}`);   // 1x no se escribe: x
  const mas = (k, txt) => `${k < 0 ? ' − ' : ' + '}${txt}`;
  const cuenta = (n, sing, plur) => `${f(n)} ${n === 1 ? sing : plur}`;
  const SUP = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');

  // ---------- Complejos de partes enteras o fraccionarias: [a, b] es a + bi ----------
  // a + bi como se escribe a mano: «−2 + i», «3i», «4», «1 − 2i», «7/5 − 3/5 i».
  function fc(a, b) {
    a = aQ(a); b = aQ(b);
    if (b.p === 0) return fr(a);
    const m = Q(Math.abs(b.p), b.q), bi = m.q === 1 ? (m.p === 1 ? 'i' : `${f(m.p)}i`) : `${fr(m)}${NB}i`;
    if (a.p === 0) return `${b.p < 0 ? '−' : ''}${bi}`;
    return `${fr(a)} ${b.p < 0 ? '−' : '+'} ${bi}`;
  }
  const fz = p => fc(p[0], p[1]);
  const par = p => (p[0] !== 0 && p[1] !== 0 ? `(${fz(p)})` : (p[0] < 0 || (p[0] === 0 && p[1] < 0)) ? `(${fz(p)})` : fz(p));   // entre paréntesis si hace falta
  const sum = (p, q) => [p[0] + q[0], p[1] + q[1]], res = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  const esc = (k, p) => [k * p[0], k * p[1]], conj = p => [p[0], -p[1]], norma = p => p[0] * p[0] + p[1] * p[1];
  const porI = p => [-p[1], p[0]];
  const pot = (p, n) => { let x = [1, 0]; for (let k = 0; k < n; k++) x = mul(x, p); return x; };
  const POT_I = ['1', 'i', '−1', '−i'];
  // √n simplificada: «5», «√13», «2√5».
  function raiz(n) {
    let k = 1; for (let d = Math.floor(Math.sqrt(n)); d > 1; d--) if (n % (d * d) === 0) { k = d; break; }
    const m = n / (k * k);
    return m === 1 ? f(k) : `${k === 1 ? '' : f(k)}√${m}`;
  }

  // ---------- Números con una raíz: { p, q, m } es (p/q)·√m, con m sin cuadrados. Para la forma polar exacta. ----------
  const Rz = (p, q = 1, m = 1) => {
    if (p === 0) return { p: 0, q: 1, m: 1 };
    for (let d = 5; d > 1; d--) while (m % (d * d) === 0) { m /= d * d; p *= d; }
    const t = Q(p, q); return { p: t.p, q: t.q, m };
  };
  const rzMul = (x, y) => Rz(x.p * y.p * (x.m === y.m ? x.m : 1), x.q * y.q, x.m === y.m ? 1 : x.m * y.m);
  const rzNeg = x => Rz(-x.p, x.q, x.m);
  const rzVal = x => x.p / x.q * Math.sqrt(x.m);
  const rzTxt = x => {
    if (x.m === 1) return fr(Q(x.p, x.q));
    const c = Math.abs(x.p);
    return `${x.p < 0 ? '−' : ''}${c === 1 ? '' : f(c)}√${x.m}${x.q === 1 ? '' : `/${x.q}`}`;
  };
  // cos y sen exactos de los ángulos múltiplos de 30° y de 45°.
  const red = g => ((g % 360) + 360) % 360;
  function cosX(g) {
    g = red(g); const ref = Math.min(g % 180, 180 - (g % 180)), s = g > 90 && g < 270 ? -1 : 1;
    const base = { 0: Rz(1), 30: Rz(1, 2, 3), 45: Rz(1, 2, 2), 60: Rz(1, 2), 90: Rz(0) }[ref];
    if (!base) throw new Error(`cosX: ángulo no notable ${g}`);
    return s < 0 ? rzNeg(base) : base;
  }
  const senX = g => cosX(g - 90);
  // r cis θ en forma binómica exacta, como texto: «2 + 2√3 i», «−3i», «√2 − √2 i».
  function binX(r, g) {
    const R = typeof r === 'object' ? r : Rz(r), a = rzMul(R, cosX(g)), b = rzMul(R, senX(g));
    return fcx(a, b);
  }
  function fcx(a, b) {
    if (b.p === 0) return rzTxt(a);
    const m = Rz(Math.abs(b.p), b.q, b.m), simple = m.m === 1 && m.q === 1;
    const bi = simple ? (m.p === 1 ? 'i' : `${f(m.p)}i`) : `${rzTxt(m)}${NB}i`;
    if (a.p === 0) return `${b.p < 0 ? '−' : ''}${bi}`;
    return `${rzTxt(a)} ${b.p < 0 ? '−' : '+'} ${bi}`;
  }
  const G = g => `${f(g)}°`;
  const cis = (r, g) => `${typeof r === 'object' ? rzTxt(r) : f(r)}${NB}cis${NB}${G(g)}`;   // «3 cis 120°»
  const xy = (r, g) => [r * Math.cos(g * RAD), r * Math.sin(g * RAD)];
  const limpio = x => { const r = Math.round(x * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };

  // ---------- Colores de la unidad: un color fijo por magnitud (cabecera; lo comprueba la prueba propia) ----------
  const COLORES = { 'primer complejo': 'o', 'segundo complejo': 'i', 'lo que se pide': 'f', 'ángulo': 'h' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const MZ = ficha('primer complejo'), MW = ficha('segundo complejo'), MR = ficha('lo que se pide'), MA = ficha('ángulo');
  const Z = MZ('z'), Wt = MW('w'), TH = MA('θ');
  const cj = x => ({ raya: Array.isArray(x) ? x : [x] });   // el conjugado, con su raya encima
  const ab = x => ({ abs: Array.isArray(x) ? x : [x] });    // el módulo, entre barras
  const letra = L => ({ negrita: `${L}⁠` });

  // ---------- Figuras: el plano complejo y los objetos de la pieza alg-complejo ----------
  const OBJ = (objeto, o = {}) => ({ pieza: 'alg-complejo', datos: Object.assign({ objeto }, o), estado: {} });
  const PL = (datos, estado = {}) => ({ pieza: 'alg-complejo', datos, estado });
  // Ventana cuadrada, centrada en el origen, donde entran los puntos dados con una unidad de aire.
  const vent = (ps, min = 3) => { const L = Math.max(min, ...ps.map(p => Math.ceil(Math.max(Math.abs(p[0]), Math.abs(p[1])) + 0.999))); return [-L, -L, L, L]; };
  const fl = (a, color, rotulo, o = {}) => Object.assign({ a, color, rotulo }, o);
  const pt = (p, color, rotulo, o = {}) => Object.assign({ x: p[0], y: p[1], color, rotulo }, o);
  const PZ = () => Kit.piezas['alg-complejo'];
  // Gesto directo (docs/teoria.md §4b): la punta de una flecha se arrastra en las coordenadas de la pieza.
  const manija = (dibujo, cx, cy, id, etiqueta, color) => ({
    id, etiqueta, color,
    donde: val => { const g = PZ().geometria(dibujo(val).datos); return { x: g.X(val[cx]), y: g.Y(val[cy]) }; },
    mover: (pt2, val) => { const g = PZ().geometria(dibujo(val).datos); return { [cx]: g.Xi(pt2.x), [cy]: g.Yi(pt2.y) }; },
  });

  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos (cada caso trae opciones y pasos); la semilla de «Así se
  // resuelve» va + 900. _v guarda los números del caso para la prueba propia, que rehace la respuesta y el valor de cada
  // distractor por otro camino.
  function ahoraCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 17));
    return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujoAhora, opciones: c.opciones, solucion: c.solucion, _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 900));
    return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo, pasos: c.pasos, respuesta: c.respuesta, _v: c._v };
  }

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    partes: 'En z = a + bi, la parte real es Re(z) = a y la parte imaginaria es Im(z) = b, sin la i',
    suma: 'Suma y resta: parte real con parte real y parte imaginaria con parte imaginaria',
    igualdad: 'Dos complejos son iguales solo si tienen la misma parte real y la misma parte imaginaria',
    real: 'Un complejo es un número real si su parte imaginaria es 0',
    plano: 'El complejo a + bi es el punto (a; b): a sobre el eje real y b sobre el eje imaginario',
    i2: 'i² = −1',
    ciclo: 'i¹ = i ; i² = −1 ; i³ = −i ; i⁴ = 1, y de ahí se repiten',
    producto: 'Dos complejos se multiplican distribuyendo, y i² se cambia por −1',
    giro: 'Multiplicar por i gira la flecha 90° en sentido antihorario',
    puro: 'Un imaginario puro tiene parte real 0 y parte imaginaria distinta de 0',
    conj: 'El conjugado de z = a + bi es z̄ = a − bi',
    mod: 'Módulo: |a + bi| = √(a² + b²)',
    zzc: 'z · z̄ = a² + b² = |z|²',
    div: 'Para dividir, se multiplican el numerador y el denominador por el conjugado del denominador',
    polar: 'Forma polar: z = r cis θ = r(cos θ + i sen θ), con r el módulo y θ el argumento',
    partesPolar: 'a = r cos θ ; b = r sen θ',
    cuadrante: 'El argumento θ se mide desde el eje real positivo, en sentido antihorario, de 0° a 360°',
    prodPolar: 'Al multiplicar, los módulos se multiplican y los argumentos se suman',
    divPolar: 'Al dividir, los módulos se dividen y los argumentos se restan',
    vuelta: 'Un argumento que pasa de 360° se reduce restando 360°',
    moivre: 'De Moivre: (r cis θ)ⁿ = rⁿ cis (n·θ)',
    raices: 'Raíces n-ésimas de r cis θ: módulo ⁿ√r y argumentos (θ + 360°·k)/n, con k = 0, …, n − 1',
    poligono: 'Las raíces n-ésimas son los vértices de un polígono regular de n lados con centro en el origen',
    dist: '|z − w| es la distancia entre los puntos z y w',
    circ: '|z − z₀| = R es la circunferencia de centro z₀ y radio R',
    disco: '|z − z₀| ≤ R es el disco de centro z₀ y radio R, con su borde',
    areaC: 'Área de un círculo de radio R: π·R²',
  };

  // ---------- Idea 1: un número con dos partes (el mapa de cuadras desde la plaza) ----------
  // Objeto: el mapa de cuadras (Lee). Cambia: las dos partes de z. · Permanece: w = 1 + 2i, puesto a continuación de z. ·
  // Progresa: z + w, parte con parte. · Se reserva: una resta que da un número real (la predicción). · Debe verse: lo
  // real con lo real y lo imaginario con lo imaginario.
  // Errores: C01 y C19 (cree que un complejo siempre lleva i) · C17/TAL-OP (suma cuando hay que restar) ·
  // TAL-SIGNO-IMAG (opera bien la parte real y cambia el signo en la imaginaria) · TAL-K-REAL (multiplica o divide solo
  // la parte real) · TAL-K-TODO (multiplica también a w) · TAL-NO-DIVIDE · TAL-PASA-SUMANDO · TAL-PIDE-OTRA (da otra
  // cantidad del caso) · TAL-ANULA-REAL (anula la parte real para que sea real) · TAL-M-CERO · TAL-OPERA-DATOS ·
  // TAL-IGUALA-CRUZADO (iguala la parte real con la imaginaria). Hipótesis.
  function casoSuma(r) {
    const z = [r.noCero(-5, 6), r.noCero(-5, 6)], w = [r.noCero(-5, 6), r.noCero(-5, 6)], k = r.ent(2, 3), s = r.uno([1, -1]);
    const op = s > 0 ? '+' : '−', kz = esc(k, z), C = sum(kz, esc(s, w));
    const mitad = [C[0], kz[1] - s * w[1]], soloReal = [C[0], z[1] + s * w[1]], todo = esc(k, sum(z, esc(s, w)));
    const hace = s > 0 ? 'se suma' : 'se resta';
    return {
      pregunta: ['Si ', Z, `${ig(fz(z))} y `, Wt, `${ig(fz(w))}, ¿cuánto es ${k}`, Z, ` ${op} `, Wt, '?'],
      datos: [DD.suma, `${k}z multiplica por ${k} las dos partes de z`],
      opciones: distintas([
        { id: 'c', texto: fz(C), correcta: true },
        { id: 'mitad', texto: fz(mitad), error: 'TAL-SIGNO-IMAG', siFuera: `Bien la parte real, ${f(C[0])}. Pero en la parte imaginaria ${hace} ${f(w[1])} con su signo: ${f(kz[1])} ${op} ${pn(w[1])} = ${f(C[1])}.` },
        { id: 'real', texto: fz(soloReal), error: 'TAL-K-REAL', siFuera: `Bien operar parte con parte. Pero ${k}z multiplica las dos partes de z: su parte imaginaria es ${k}·${pn(z[1])} = ${f(kz[1])}, no ${f(z[1])}.` },
        { id: 'todo', texto: fz(todo), error: 'TAL-K-TODO', siFuera: `Bien operar parte con parte. Pero el ${k} solo acompaña a z: w entra una sola vez, sin multiplicarse.` },
      ]),
      solucion: { texto: `Primero ${k}z, que multiplica las dos partes de z. Después ${hace} w: la parte real con la real y la imaginaria con la imaginaria.`,
        ecuacion: [`${k}z = ${fz(kz)}`, SEP, `parte real: ${f(kz[0])} ${op} ${pn(w[0])} = ${f(C[0])}`, SEP, `parte imaginaria: ${f(kz[1])} ${op} ${pn(w[1])} = ${f(C[1])}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden ${k}z ${op} w. El resultado es otro número complejo: hay que dar su parte real y su parte imaginaria.` },
        { tipo: 'datos', texto: `z tiene parte real ${f(z[0])} y parte imaginaria ${f(z[1])}. w tiene parte real ${f(w[0])} y parte imaginaria ${f(w[1])}.` },
        { tipo: 'regla', texto: `Multiplicar por ${k} multiplica las dos partes. Después, ${s > 0 ? 'la suma' : 'la resta'} va parte con parte: lo real y lo imaginario están en ejes distintos y no se mezclan.` },
        { tipo: 'cuentas', texto: `Las dos partes de z, por ${k}:`, ecuacion: [`${k}`, Z, ` = ${fz(kz)}`] },
        { tipo: 'cuentas', texto: `Ahora ${hace} w. Primero las partes reales; después, las imaginarias.`, ecuacion: [`${f(kz[0])} ${op} ${pn(w[0])} = ${f(C[0])}`, SEP, `${f(kz[1])} ${op} ${pn(w[1])} = ${f(C[1])}`] },
        { tipo: 'sentido', texto: `En el plano, ${k}z es la flecha de z ${k === 2 ? 'dos' : 'tres'} veces más larga, y ${s > 0 ? 'sumar w es seguir su camino' : 'restar w es deshacer su camino'}. Así se llega a ${fz(C)}.` },
      ],
      dibujo: PL({ ventana: vent([z, w]), flechas: [fl(z, 'o', 'z'), fl(w, 'i', 'w')] }),
      respuesta: [`${k}`, Z, ` ${op} `, Wt, ' = ', MR(fz(C))],
      _v: { tipo: 'suma', z, w, k, s },
    };
  }
  function casoDespeje(r) {
    const z = [r.noCero(-5, 6), r.noCero(-5, 6)], w = [r.noCero(-6, 7), r.noCero(-6, 7)], k = r.ent(2, 3);
    const kz = esc(k, z), T = sum(kz, w), masW = sum(T, w);
    return {
      pregunta: ['¿Qué complejo ', Z, ` cumple ${k}`, Z, `${NB}+${NB}(${fz(w).replace(/ /g, NB)})${ig(fz(T))}?`],
      datos: [DD.suma, DD.igualdad],
      opciones: distintas([
        { id: 'c', texto: fz(z), correcta: true },
        { id: 'sin', texto: fz(kz), error: 'TAL-NO-DIVIDE', siFuera: `Bien restar ${fz(w)} a los dos lados: queda ${k}z = ${fz(kz)}. Pero eso es ${k}z; falta dividir las dos partes entre ${k}.` },
        { id: 'mas', texto: fc(Q(masW[0], k), Q(masW[1], k)), error: 'TAL-PASA-SUMANDO', siFuera: `Bien querer dejar sola a z. Pero ${fz(w)} está sumando: para quitarlo se resta a los dos lados, no se suma.` },
        { id: 'real', texto: fz([z[0], kz[1]]), error: 'TAL-K-REAL', siFuera: `Bien ${k}z = ${fz(kz)}. Pero al dividir entre ${k} se dividen las dos partes: la imaginaria es ${f(kz[1])} ÷ ${k} = ${f(z[1])}.` },
      ]),
      solucion: { texto: `Se resta ${fz(w)} a los dos lados, parte con parte. Después se dividen las dos partes entre ${k}.`,
        ecuacion: [`${k}z = (${fz(T)}) − (${fz(w)})`, SEP, `${k}z = ${fz(kz)}`, SEP, `z = ${fz(z)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden el complejo z. Está multiplicado por ${k} y tiene sumado otro complejo.` },
        { tipo: 'datos', texto: `${k}z más ${fz(w)} da ${fz(T)}. Los dos lados son el mismo complejo: tienen la misma parte real y la misma parte imaginaria.` },
        { tipo: 'regla', texto: 'Se despeja como en una ecuación con números reales, pero cada operación se hace con las dos partes: la real con la real y la imaginaria con la imaginaria.' },
        { tipo: 'cuentas', texto: `Se resta ${fz(w)} a los dos lados.`, ecuacion: [`parte real: ${f(T[0])} − ${pn(w[0])} = ${f(kz[0])}`, SEP, `parte imaginaria: ${f(T[1])} − ${pn(w[1])} = ${f(kz[1])}`, SEP, `${k}`, Z, ` = ${fz(kz)}`] },
        { tipo: 'cuentas', texto: `Se dividen las dos partes entre ${k}.`, ecuacion: [`${f(kz[0])} ÷ ${k} = ${f(z[0])}`, SEP, `${f(kz[1])} ÷ ${k} = ${f(z[1])}`] },
        { tipo: 'sentido', texto: `Se comprueba volviendo al inicio: ${k} veces ${fz(z)} es ${fz(kz)}, y al sumarle ${fz(w)} da ${fz(T)}.` },
      ],
      respuesta: [Z, ' = ', MR(fz(z))],
      _v: { tipo: 'despeje', z, w, k },
    };
  }
  function casoReal(r) {
    const m0 = r.noCero(-5, 6), p = r.noCero(-4, 6), q = r.ent(1, 3);
    if (p + m0 === 0) return null;
    const reTxt = `m${mas(p, f(Math.abs(p)))}`, imTxt = `${mono(q, 'm')}${mas(-q * m0, f(Math.abs(q * m0)))}`, val = m0 + p;
    return {
      pregunta: ['El complejo ', Z, ` = (${reTxt}) + (${imTxt})i es un número real, con m real. ¿Cuánto vale `, Z, '?'],
      datos: [DD.real, DD.partes, 'm es un número real'],
      opciones: distintas([
        { id: 'c', texto: f(val), correcta: true },
        { id: 'm', texto: f(m0), error: 'TAL-PIDE-OTRA', siFuera: `Bien m = ${f(m0)}: con ese valor la parte imaginaria es 0. Pero piden z, que es su parte real: ${f(m0)}${mas(p, f(Math.abs(p)))} = ${f(val)}.` },
        { id: 'anula', texto: fc(0, -q * (p + m0)), error: 'TAL-ANULA-REAL', siFuera: `Bien igualar una parte a 0. Pero un número real tiene en 0 la parte imaginaria, no la real: debe cumplirse ${imTxt} = 0.` },
        { id: 'cero', texto: f(p), error: 'TAL-M-CERO', siFuera: `Bien mirar la parte real. Pero m no vale 0: su valor sale de pedir que la parte imaginaria, ${imTxt}, sea 0.` },
      ]),
      _libre: true,
      solucion: { texto: 'Un número real tiene parte imaginaria 0: de ahí sale m. Con ese m se calcula la parte real, que es todo el número.',
        ecuacion: [`${imTxt} = 0`, SEP, `m = ${f(m0)}`, SEP, `z = ${f(m0)}${mas(p, f(Math.abs(p)))} = ${f(val)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden z, sabiendo que es un número real. Antes hay que hallar m.' },
        { tipo: 'datos', texto: `La parte real de z es ${reTxt}. La parte imaginaria es ${imTxt}: lo que multiplica a i.` },
        { tipo: 'regla', texto: 'Un complejo es real cuando su parte imaginaria es 0: su punto cae sobre el eje real. La parte real puede valer cualquier cosa.' },
        { tipo: 'cuentas', texto: 'Se iguala a 0 la parte imaginaria y se despeja m.', ecuacion: [`${imTxt} = 0`, SEP, `m = ${f(m0)}`] },
        { tipo: 'cuentas', texto: 'Con ese m, la parte real:', ecuacion: [`${f(m0)}${mas(p, f(Math.abs(p)))} = ${f(val)}`] },
        { tipo: 'sentido', texto: `z es ${f(val)} + 0i, que se escribe ${f(val)}. Anular la parte real daría un número sobre el eje imaginario, que no es real.` },
      ],
      respuesta: [Z, ' = ', MR(f(val))],
      _v: { tipo: 'real', m0, p, q },
    };
  }
  function casoIgualdad(r) {
    const x = r.ent(1, 6), y = r.ent(1, 6), p = r.ent(1, 3), q = r.ent(1, 3), prod = r() < 0.5;
    if (x === y) return null;
    const A = x + p * y, B = q * x - y, D = 1 + p * q, val = prod ? x * y : x + y, pide = prod ? 'x·y' : 'x + y';
    const xc = Q(B + p * A, D), yc = Q(q * B - A, D);
    const cruz = prod ? Q(xc.p * yc.p, xc.q * yc.q) : Q(xc.p * yc.q + yc.p * xc.q, xc.q * yc.q);
    const e1 = `x + ${mono(p, 'y')} = ${f(A)}`, e2 = `${mono(q, 'x')} − y = ${f(B)}`;
    return {
      pregunta: [`Si (x + ${mono(p, 'y')}) + (${mono(q, 'x')} − y)i = ${fc(A, B)}, con x e y reales, ¿cuánto vale ${pide}?`],
      datos: [DD.igualdad, 'x e y son números reales'],
      opciones: distintas([
        { id: 'c', texto: f(val), correcta: true },
        { id: 'x', texto: f(x), error: 'TAL-PIDE-OTRA', siFuera: `Bien x = ${f(x)}. Pero piden ${pide}, y falta usar y = ${f(y)}.` },
        { id: 'datos', texto: f(prod ? A * B : A + B), error: 'TAL-OPERA-DATOS', siFuera: `Bien leer los dos números de la derecha. Pero ${f(A)} es x + ${mono(p, 'y')}, no x: primero se hallan x e y. ${prod ? `Multiplicándolos sale ${f(A)}·${pn(B)} = ${f(A * B)}.` : `Sumándolos sale ${f(A)} + ${pn(B)} = ${f(A + B)}.`}` },
        { id: 'cruz', texto: fr(cruz), error: 'TAL-IGUALA-CRUZADO', siFuera: `Bien armar dos ecuaciones. Pero la parte real va con la real: x + ${mono(p, 'y')} se iguala a ${f(A)}, no a ${f(B)}. Con las partes cruzadas sale ${pide} = ${fr(cruz)}.` },
      ]),
      _libre: true,
      solucion: { texto: 'Dos complejos iguales tienen la misma parte real y la misma parte imaginaria: salen dos ecuaciones con x e y.',
        ecuacion: [e1, SEP, e2, SEP, `x = ${f(x)}`, SEP, `y = ${f(y)}`, SEP, `${pide} = ${f(val)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden ${pide}. Antes hay que hallar x e y, que están dentro de las dos partes de un complejo.` },
        { tipo: 'datos', texto: `A la izquierda, la parte real es x + ${mono(p, 'y')} y la parte imaginaria es ${mono(q, 'x')} − y. A la derecha, ${f(A)} y ${f(B)}.` },
        { tipo: 'regla', texto: 'Dos complejos son iguales solo si coinciden sus dos partes: la real con la real y la imaginaria con la imaginaria. Una sola igualdad de complejos vale por dos ecuaciones.', ecuacion: [e1, SEP, e2] },
        { tipo: 'cuentas', texto: `De la segunda ecuación, y = ${mono(q, 'x')} − ${pn(B)}. Se reemplaza en la primera y se despeja x.`, ecuacion: [`x = ${f(x)}`, SEP, `y = ${f(y)}`] },
        { tipo: 'sentido', texto: 'Se comprueba en la primera ecuación y se calcula lo pedido.', ecuacion: [`${f(x)} + ${p === 1 ? '' : `${f(p)}·`}${f(y)} = ${f(A)}`, SEP, `${pide} = ${f(val)}`] },
      ],
      respuesta: [`${pide} = `, MR(f(val))],
      _v: { tipo: 'igualdad', x, y, p, q, prod },
    };
  }
  const TIPOS1 = [casoSuma, casoDespeje, casoReal, casoIgualdad];

  // Ejemplos de la idea 1. Cuentas rehechas aparte (scratchpad de la etapa 16, cuentas-ejemplos.js). Las alternativas
  // se nombran por su valor. Correctas de nivel 3 en las posiciones B, D, A, E, C.
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Leer las dos partes',
      enunciado: ['¿Cuáles son la parte real y la parte imaginaria de ', Z, ' = 7 − 4i?'], datos: [DD.partes],
      solucion: [{ texto: 'La parte real es el número que va solo. La parte imaginaria es el que acompaña a i, con su signo y sin la i.', ecuacion: ['Re(z) = 7', SEP, 'Im(z) = −4'] }],
      respuesta: ['Re(z) = ', MR('7'), ' ; Im(z) = ', MR('−4')] },
    { nivel: 1, titulo: 'Del mapa al número',
      enunciado: ['Desde la plaza, el mercado queda 2 cuadras al oeste y 3 al norte. Con el este como eje real y el norte como eje imaginario, ¿qué complejo lo ubica?'],
      datos: [DD.plano, 'Al oeste, la parte real es negativa; al sur, la parte imaginaria es negativa'],
      figura: OBJ('mapa', { a: -2, b: 3, destino: 'mercado' }),
      solucion: [{ texto: 'Dos cuadras al oeste son −2 en el eje real. Tres al norte son 3 en el eje imaginario.', ecuacion: [Z, ' = −2 + 3i'] }],
      respuesta: [MR('−2 + 3i')] },
    { nivel: 1, titulo: 'Sumar dos complejos',
      enunciado: ['¿Cuánto es (3 + 2i) + (1 + 5i)?'], datos: [DD.suma],
      solucion: [{ texto: 'Las partes reales se suman entre sí, y las imaginarias, entre sí:', ecuacion: ['3 + 1 = 4', SEP, '2 + 5 = 7'] }],
      respuesta: [MR('4 + 7i')] },
    { nivel: 1, titulo: 'Restar dos complejos',
      enunciado: ['¿Cuánto es (6 + 5i) − (2 + i)?'], datos: [DD.suma],
      solucion: [{ texto: 'Cada parte se resta con la suya. La parte imaginaria de 2 + i es 1.', ecuacion: ['6 − 2 = 4', SEP, '5 − 1 = 4'] }],
      respuesta: [MR('4 + 4i')] },
    { nivel: 1, titulo: 'Las partes, en otro orden',
      enunciado: ['¿Cuál es la parte imaginaria de ', Z, `${ig('5i − 2')}?`], datos: [DD.partes],
      solucion: [{ texto: 'El orden en que se escribe no cambia las partes: la imaginaria es el número que acompaña a i. Aquí z = −2 + 5i.', ecuacion: ['Im(z) = 5'] }],
      respuesta: ['Im(z) = ', MR('5')] },
    { nivel: 2, titulo: 'El doble de z, más w',
      enunciado: ['Si ', Z, ' = 2 − 3i y ', Wt, ' = −1 + 4i, ¿cuánto es 2', Z, ' + ', Wt, '?'], datos: [DD.suma, '2z multiplica por 2 las dos partes de z'],
      figura: PL({ ventana: [-2, -4, 5, 5], flechas: [fl([2, -3], 'o', 'z'), fl([-1, 4], 'i', 'w')] }),
      solucion: [{ texto: 'Primero el doble de z, parte por parte:', ecuacion: ['2z = 4 − 6i'] },
        { texto: 'Después se suma w, cada parte con la suya:', ecuacion: ['4 + (−1) = 3', SEP, '−6 + 4 = −2'] }],
      respuesta: ['2', Z, ' + ', Wt, ' = ', MR('3 − 2i')] },
    { nivel: 2, titulo: 'Restar con negativos',
      enunciado: ['¿Cuánto es (−2 + 3i) − (4 − 5i)?'], datos: [DD.suma],
      solucion: [{ texto: 'El signo menos afecta a las dos partes del segundo complejo. Restar −5 es sumar 5.', ecuacion: ['−2 − 4 = −6', SEP, '3 − (−5) = 8'] }],
      respuesta: [MR('−6 + 8i')] },
    { nivel: 2, titulo: 'El camino de vuelta',
      enunciado: ['Si ', Z, ' = 3 − 4i, ¿qué complejo ', Wt, ' cumple ', Z, ' + ', Wt, ' = 0?'], datos: [DD.suma, DD.igualdad],
      figura: PL({ ventana: [-4, -5, 4, 5], flechas: [fl([3, -4], 'o', 'z')] }),
      solucion: [{ texto: 'Para que la suma sea 0, cada parte de w tiene que deshacer la de z:', ecuacion: ['3 + (−3) = 0', SEP, '−4 + 4 = 0'] },
        { texto: 'Ese complejo se escribe −z: es la misma flecha, apuntando al revés.' }],
      respuesta: [Wt, ' = ', MR('−3 + 4i')] },
    { nivel: 2, titulo: 'Una suma que da un real',
      enunciado: ['Si ', Z, ' = 4 + 3i y ', Wt, ' = −1 − 3i, ¿cuánto es ', Z, ' + ', Wt, '? ¿Es un número real?'], datos: [DD.suma, DD.real],
      solucion: [{ texto: 'Parte con parte:', ecuacion: ['4 + (−1) = 3', SEP, '3 + (−3) = 0'] },
        { texto: 'La parte imaginaria quedó en 0: el resultado está sobre el eje real. Es un número real, y sigue siendo un complejo.' }],
      respuesta: [Z, ' + ', Wt, ' = ', MR('3'), ', un número real'] },
    { nivel: 2, titulo: 'Despejar un complejo',
      enunciado: ['¿Qué complejo ', Z, ' cumple ', Z, `${NB}+${NB}(2${NB}−${NB}i)${ig('5 + 3i')}?`], datos: [DD.suma, DD.igualdad],
      solucion: [{ texto: 'Se resta 2 − i a los dos lados, cada parte con la suya:', ecuacion: ['5 − 2 = 3', SEP, '3 − (−1) = 4'] },
        { texto: 'Se comprueba sumando: 3 + 2 da 5 y 4 + (−1) da 3.' }],
      respuesta: [Z, ' = ', MR('3 + 4i')] },
    { nivel: 3, titulo: 'Dos complejos iguales',
      enunciado: ['Si (x + y) + (x − y)i = 7 + 3i, con x e y reales, ¿cuánto vale x·y?'],
      alternativas: ['21', '10', '7', '3', '5'],
      datos: [DD.igualdad, 'x e y son números reales'],
      solucion: [
        { texto: 'Parte real con parte real, e imaginaria con imaginaria:', ecuacion: ['x + y = 7', SEP, 'x − y = 3'] },
        { texto: 'Sumadas dan 2x = 10:', ecuacion: ['x = 5', SEP, 'y = 7 − 5 = 2', SEP, 'x·y = 5·2 = 10'] },
        { texto: '21 multiplica los números de la derecha, 7·3. 7 es x + y; 3 es x − y; 5 es solo x.' },
      ],
      respuesta: ['x·y = ', MR('10')] },
    { nivel: 3, titulo: 'Para que sea real',
      enunciado: ['El complejo ', Z, ' = (m − 3) + (2m − 8)i es un número real, con m real. ¿Cuánto vale ', Z, '?'],
      alternativas: ['4', '−2i', '−3', '1'],
      datos: [DD.real, DD.partes, 'm es un número real'],
      solucion: [
        { texto: 'Para que sea real, su parte imaginaria vale 0:', ecuacion: ['2m − 8 = 0', SEP, 'm = 4'] },
        { texto: 'Con m = 4, la parte real es todo el número:', ecuacion: ['z = 4 − 3 = 1'] },
        { texto: '4 es m, no z. −2i sale de anular la parte real, con m = 3. −3 sale de tomar m = 0.' },
      ],
      respuesta: [Z, ' = ', MR('1')] },
    { nivel: 3, titulo: 'Una suma con dos incógnitas',
      enunciado: ['Si ', Z, ' = (2x − 1) + 3i, ', Wt, ' = 4 + (y + 2)i y ', Z, ' + ', Wt, ' = 9 + 2i, con x e y reales, ¿cuánto vale x + y?'],
      alternativas: ['0', '6', '3', '−3', '8'],
      datos: [DD.suma, DD.igualdad, 'x e y son números reales'],
      solucion: [
        { texto: 'Se suma parte con parte y se iguala a 9 + 2i:', ecuacion: ['(2x − 1) + 4 = 9', SEP, '3 + (y + 2) = 2'] },
        { texto: 'De la primera, 2x = 6. De la segunda, y = 2 − 5:', ecuacion: ['x = 3', SEP, 'y = −3', SEP, 'x + y = 0'] },
        { texto: '3 es solo x y −3 es solo y. 6 toma y = 3, sin el signo. 8 toma y = 5, la suma de los números que la acompañan.' },
      ],
      respuesta: ['x + y = ', MR('0')] },
    { nivel: 3, titulo: 'Tres complejos a la vez',
      enunciado: ['Si ', Z, ' = 3 − 2i, ', Wt, ' = −1 + 4i y u = 2 + i, ¿cuánto es 2', Z, ' − ', Wt, ' + 3u?'],
      alternativas: ['11 − 5i', '13 + 3i', '13 − 11i', '11 + 3i', '13 − 5i'],
      datos: [DD.suma, 'u es un tercer complejo'],
      solucion: [
        { texto: 'Cada producto, parte por parte:', ecuacion: ['2z = 6 − 4i', SEP, '3u = 6 + 3i'] },
        { texto: 'Restar w es restar sus dos partes:', ecuacion: ['6 − (−1) + 6 = 13', SEP, '−4 − 4 + 3 = −5'] },
        { texto: '11 − 5i resta 1 en vez de sumarlo. 13 + 3i suma 4 en la parte imaginaria. 13 − 11i resta también el 3 de 3u. 11 + 3i junta los dos primeros errores.' },
      ],
      respuesta: [MR('13 − 5i')] },
    { nivel: 3, titulo: 'La suma y la resta',
      enunciado: ['Si ', Z, ' + ', Wt, ' = 5 − i y ', Z, ' − ', Wt, ' = 1 + 7i, ¿cuánto vale ', Z, '?'],
      alternativas: ['6 + 6i', '2 − 4i', '3 + 3i', '4 − 8i', '3 − 4i'],
      datos: [DD.suma, DD.igualdad],
      solucion: [
        { texto: 'Al sumar las dos igualdades, w se cancela y queda 2z:', ecuacion: ['2z = (5 + 1) + (−1 + 7)i', SEP, '2z = 6 + 6i', SEP, 'z = 3 + 3i'] },
        { texto: '6 + 6i es 2z, sin dividir. 2 − 4i es w. 4 − 8i resta las igualdades: es 2w. 3 − 4i toma la parte real de z y la imaginaria de w.' },
      ],
      respuesta: [Z, ' = ', MR('3 + 3i')] },
  ];

  // «En el mundo» de la idea 1. Norma IEEE 802.11 (wifi), capa física OFDM: cada portadora se modula en BPSK, QPSK,
  // 16-QAM o 64-QAM; en 16-QAM los símbolos son los 16 puntos de partes −3, −1, 1 y 3 (antes de normalizar) y cada uno
  // lleva 4 bits. Pregunta: 8 valores por parte → 8 · 8 = 64 puntos.
  const QAM = [-3, -1, 1, 3];
  const MUNDO_1 = {
    hecho: 'El wifi envía puntos del plano complejo',
    parrafos: [
      'Tu celular y el router de la casa se hablan con ondas de radio. Para enviar más datos por segundo, cada pulso de la onda lleva dos números a la vez, y los ingenieros los escriben como un solo complejo: uno es su parte real y el otro, su parte imaginaria.',
      ['En una de las modalidades del wifi, cada parte puede tomar cuatro valores. Como las dos partes se eligen por separado, salen 16 puntos distintos del plano, y cada punto vale por un grupo de cuatro ceros o unos. El receptor mira en qué punto cayó el pulso y así recupera esos cuatro datos:',
        { linea: ['4 · 4 = 16 puntos'] }],
    ],
    figura: PL({ ventana: [-4, -4, 4, 4], cada: 2, puntos: QAM.flatMap(a => QAM.map(b => pt([a, b], a === 3 && b === 1 ? 'o' : null, a === 3 && b === 1 ? '3 + i' : ''))),
      alt: 'Plano complejo con 16 puntos en cuadrícula: las partes real e imaginaria toman los valores −3, −1, 1 y 3. Está resaltado el punto 3 + i.' }),
    pregunta: {
      texto: 'Una modalidad más rápida deja que cada parte tome 8 valores distintos. ¿Cuántos puntos distintos del plano se pueden enviar?',
      opciones: [
        { id: 'c', texto: '64 puntos', correcta: true },
        { id: 'suma', texto: '16 puntos', error: 'TAL-SUMA-PARTES', siFuera: 'Bien contar los valores de las dos partes. Pero cada valor de la parte real se combina con cada uno de la imaginaria: los 8 y los 8 se multiplican, no se suman.' },
        { id: 'una', texto: '8 puntos', error: 'TAL-UNA-PARTE', siFuera: 'Bien: una parte tiene 8 valores. Pero el punto tiene dos partes que se eligen por separado, y por cada valor de una hay 8 de la otra.' },
      ],
      porque: 'Un complejo queda fijado por sus dos partes, y cada una se elige por separado: 8 valores de la parte real por 8 de la imaginaria dan 64 puntos.',
    },
    fuente: 'Norma IEEE 802.11 (wifi), capa física OFDM: modulaciones BPSK, QPSK, 16-QAM y 64-QAM.',
    voz: 'Esto pasa de verdad: cada pulso es un punto del plano.',
  };

  // El juego: z se mueve y w = 1 + 2i va a continuación; la flecha violeta es la suma.
  const W1 = [1, 2];
  const dibujoSuma = v => {
    const z = [v.a, v.b], s = sum(z, W1);
    return PL({ ventana: [-2, -4, 6, 5], flechas: [fl(z, 'o', 'z'), Object.assign(fl(s, 'i', 'w'), { de: z }), fl(s, 'f', 'z + w', { lado: -1 })],
      alt: `Plano complejo: la flecha z llega a ${fz(z)}; desde su punta sale w = ${fz(W1)}, y la flecha z + w va del origen a ${fz(s)}.` });
  };
  const binomica = {
    id: 'forma-binomica',
    titulo: 'Un número con dos partes',
    pregunta: '¿Cómo puede un solo número guardar dos datos, y cómo se suman dos de ellos?',
    temas: ['Forma binómica y operaciones'],
    pieza: 'alg-complejo',
    aprendizaje: 'z = a + bi tiene parte real a y parte imaginaria b: es el punto (a; b). Se suma y se resta parte con parte.',
    actividad: 'Mover la flecha z y ver cómo se arma, parte por parte, su suma con w.',
    // Lee: el mapa, las dos partes y el plano. No resta ni dice cuándo un resultado es real (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'De la plaza a la librería', texto: 'En Juliaca, la librería queda a 3 cuadras al este de la plaza y 2 al norte. Un solo número no alcanza para decir dónde está: hacen falta dos, y hay que saber cuál es cuál.',
          pieza: 'alg-complejo', dibujo: OBJ('mapa', { a: 3, b: 2 }) },
        { titulo: 'Un número con dos partes', texto: ['Un número complejo junta los dos datos en una sola escritura. El 3 es su parte real: lo que avanza a lo ancho. El 2 es su parte imaginaria: lo que sube. La letra i marca cuál de los dos números es el que sube.'],
          ecuacion: [Z, ' = 3 + 2i'] },
        { titulo: 'El plano complejo', texto: ['Los complejos se dibujan en un plano. El eje real, Re, va a lo ancho, y el eje imaginario, Im, hacia arriba. Cada complejo a + bi es el punto (a; b), o la flecha que llega a él desde el origen. Hacia la izquierda o hacia abajo, la parte es negativa.'],
          pieza: 'alg-complejo', dibujo: PL({ ventana: [-3, -2, 4, 3], flechas: [fl([3, 2], 'o', 'z = 3 + 2i')], puntos: [pt([-2, -1], null, '−2 − i')] }) },
        { titulo: 'Qué mirar al jugar', texto: ['En el juego hay dos complejos: ', Z, ', que tú mueves, y ', Wt, ' = 1 + 2i, que va fijo y se dibuja a continuación de z, como el segundo tramo de un camino. La flecha violeta es z + w: va del origen al final del camino. Mira de dónde salen sus dos partes.'] },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Mueve la flecha z. Al final de z se dibuja w = 1 + 2i, y la flecha violeta es la suma de las dos.',
      mision: {
        texto: 'Haz que z + w llegue exactamente a 4 + i.',
        logrado: v => v.a + W1[0] === 4 && v.b + W1[1] === 1,
        bien: 'Listo: z = 3 − i. Cada parte se sumó con la de su tipo.',
        pista: 'Mira la lectura: cada parte de la suma sale de las partes del mismo tipo.',
      },
      voz: 'Cada parte se suma con la de su mismo tipo.',
      leyenda: [{ s: Z, t: 'el complejo que mueves: a + bi' }, { s: Wt, t: 'el complejo fijo, 1 + 2i' }, { s: MR('z + w'), t: 'la suma: del origen al final' }],
      controles: [
        { id: 'a', etiqueta: 'a, parte real de z', min: -1, max: 4, paso: 1, inicio: 3, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'b, parte imaginaria de z', min: -3, max: 2, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
      ],
      dibujo: v => ({ datos: dibujoSuma(v).datos, estado: {} }),
      lectura: v => [Z, ' + ', Wt, ` = (${f(v.a)} + 1) + (${f(v.b)} + 2)i = `, MR(fz(sum([v.a, v.b], W1)))],
      arrastres: [manija(dibujoSuma, 'a', 'b', 'punta-z', 'punta de la flecha z', 'c-o')],
      minimo: 3,
    },
    predice: {
      pregunta: ['Ahora una resta, parte con parte. Si ', Z, ' = 7 − 2i y ', Wt, ' = 2 − 2i, ¿cuánto es ', Z, ' − ', Wt, '?'],
      datos: ['La parte real de z es 7 y la de w es 2', 'La parte imaginaria de z es −2 y la de w también es −2'],
      voz: '¿Qué pasa con cada parte al restar?',
      opciones: [
        { id: 'c', texto: '5', correcta: true },
        { id: 'i', texto: '5i', error: 'C19', siFuera: 'Bien restar 7 − 2 = 5. Pero ese 5 es la parte real: va sin i. La parte imaginaria quedó en 0, y un complejo no necesita llevar i.' },
        { id: 'signo', texto: '5 − 4i', error: 'TAL-SIGNO-IMAG', siFuera: 'Bien la parte real, 5. Pero en la imaginaria se resta −2, y restar un negativo es sumar: −2 − (−2) = 0, no −4.' },
        { id: 'suma', texto: '9 − 4i', error: 'C17', siFuera: 'Bien operar parte con parte. Pero piden una resta, y tú sumaste: en la parte real es 7 − 2, no 7 + 2 = 9.' },
      ],
      dibujo: PL({ ventana: [-1, -4, 8, 3], flechas: [fl([7, -2], 'o', 'z'), fl([2, -2], 'i', 'w')] }),
      revelar: PL({ ventana: [-1, -4, 8, 3], flechas: [fl([7, -2], 'o', 'z'), fl([2, -2], 'i', 'w'), fl([5, 0], 'f', 'z − w')] }),
      coincide: 'Coincide: 7 − 2 = 5 en la parte real y −2 − (−2) = 0 en la imaginaria. Queda 5, un número real.',
      noCoincide: 'Revisemos parte por parte: la real es 7 − 2 = 5 y la imaginaria es −2 − (−2) = 0. Queda 5 + 0i, que es el número real 5.',
    },
    mira: {
      haz: ['Deshaz el camino de w', 'Resta las partes reales', 'Resta las imaginarias', 'Escribe el resultado'],
      pieza: 'alg-complejo',
      datos: { ventana: [-1, -4, 8, 3], flechas: [fl([7, -2], 'o', 'z', { desde: 1 }), fl([2, -2], 'i', 'w', { desde: 1 }),
        { de: [7, -2], a: [5, 0], color: 'i', rotulo: '−w', discontinua: true, desde: 2 }, fl([5, 0], 'f', 'z − w', { desde: 3, lado: -1 })] },
      voz: 'Parte por parte: primero la real, después la imaginaria.',
      pasos: [
        { estado: { corte: 1 }, texto: 'z = 7 − 2i y w = 2 − 2i tienen la misma parte imaginaria: sus puntas están a la misma altura, dos unidades por debajo del eje real.' },
        { estado: { corte: 2 }, texto: 'Restar w es deshacer su camino. Desde la punta de z se retrocede 2 a lo ancho y se sube 2: lo contrario de w.' },
        { estado: { corte: 3 }, texto: 'La parte real se resta con la parte real.', ecuacion: ['7 − 2 = 5'] },
        { estado: { corte: 3 }, texto: 'La parte imaginaria, con la imaginaria. Restar un número negativo es sumar su positivo.', ecuacion: ['−2 − (−2) = 0'] },
        { estado: { corte: 3, final: true }, texto: 'Queda 5 + 0i, que se escribe 5: la flecha cae sobre el eje real. Un número real es un complejo con parte imaginaria 0.', ecuacion: [Z, ' − ', Wt, ' = ', MR('5')] },
      ],
    },
    regla: {
      texto: 'Un número complejo z = a + bi tiene parte real a y parte imaginaria b, las dos reales: es el punto (a; b) del plano complejo. Dos complejos se suman o se restan parte con parte, y son iguales solo si coinciden sus dos partes. Si b = 0, el complejo es un número real.',
      // Los números del dibujo son los de la resta de «Mira» (lección 7).
      ecuacion: ['(a + bi) + (c + di) = (a + c) + (b + d)i', SEP, '(a + bi) − (c + di) = (a − c) + (b − d)i', SEP, '(7 − 2i) − (2 − 2i) = ', MR('5')],
      condicion: 'a, b, c y d son números reales. La parte imaginaria es el número que acompaña a i, con su signo y sin la i; si se toma con la i, las cuentas ya no salen.',
      voz: 'Lo real con lo real, lo imaginario con lo imaginario.',
      dibujo: PL({ ventana: [-1, -4, 8, 3], flechas: [fl([7, -2], 'o', 'z'), fl([2, -2], 'i', 'w'), fl([5, 0], 'f', 'z − w', { lado: -1 })] }),
    },
    mundo: MUNDO_1,
    resuelve: { pieza: 'alg-complejo', generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: 'alg-complejo', voz: 'Parte con parte, y con cuidado con los signos.', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: multiplicar por i gira 90° (un molinete de papel) ----------
  // Objeto: el molinete (Lee). Cambia: z. · Permanece: el largo de la flecha. · Progresa: z · i, un cuarto de vuelta. ·
  // Se reserva: multiplicar por −i, un giro y el opuesto (la predicción; 22 dic 2026: antes era 1 · i · i, que el caracol
  // del laboratorio dejaba ver en su piso 2). · Debe verse: i² = −1 es media vuelta (Mira).
  // Errores: C04 (toma i² como 1; documentado) · C05 (cambia mal el exponente de i; documentado) · C20 (multiplicar por i
  // no cambia la dirección) · TAL-DOBLE (i · i como i + i) · TAL-PARTE-PARTE (multiplica parte con parte) · TAL-OLVIDA-I2
  // (deja fuera el término con i²) · TAL-POT-PARTES (eleva cada parte por separado) · TAL-BASE-SOLA (eleva solo la i) ·
  // TAL-SIGNO. Hipótesis, salvo C04 y C05.
  function casoPotI(r) {
    const n = r.ent(11, 99), k = n % 4, q = Math.floor(n / 4);
    return {
      pregunta: [`¿Cuánto vale i${SUP(n)}?`],
      datos: [DD.ciclo],
      opciones: distintas([{ id: 'c', texto: POT_I[k], correcta: true },
        ...[0, 1, 2, 3].filter(j => j !== k).map(j => ({ id: `r${j}`, texto: POT_I[j], error: 'C05', siFuera: `Bien usar que las potencias de i se repiten cada cuatro. Pero ${POT_I[j]} sale cuando el exponente deja resto ${j} al dividirlo entre 4, y ${n} deja resto ${k}.` }))]),
      _libre: true,
      solucion: { texto: `Cada cuatro factores i dan una vuelta entera y valen 1. Solo cuenta lo que sobra: el resto de ${n} entre 4.`, ecuacion: [`${n} = 4·${q} + ${k}`, SEP, `i${SUP(n)} = i${SUP(k)} = ${POT_I[k]}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden una potencia alta de i: i multiplicada por sí misma ${n} veces.` },
        { tipo: 'regla', texto: 'Cada factor i es un cuarto de vuelta. Cuatro cuartos son una vuelta entera, que deja todo como estaba: i⁴ = 1. Por eso solo importa cuántos factores sobran después de formar grupos de cuatro.' },
        { tipo: 'cuentas', texto: `Se divide ${n} entre 4: caben ${cuenta(q, 'grupo', 'grupos')} y ${k === 1 ? 'sobra 1 factor' : `sobran ${k} factores`}.`, ecuacion: [`${n} = 4·${q} + ${k}`] },
        { tipo: 'cuentas', texto: 'Los grupos de cuatro valen 1 y no cambian nada. Queda la potencia del resto.', ecuacion: [`i${SUP(n)} = i${SUP(k)} = ${POT_I[k]}`] },
        { tipo: 'sentido', texto: `En el plano, ${cuenta(k, 'cuarto', 'cuartos')} de vuelta desde 1 ${k === 0 ? 'es no moverse: se queda en 1' : `llega a ${POT_I[k]}`}.` },
      ],
      respuesta: [`i${SUP(n)} = `, MR(POT_I[k])],
      _v: { tipo: 'potI', n },
    };
  }
  function casoProducto(r) {
    const z = [r.noCero(-4, 5), r.noCero(-4, 5)], w = [r.noCero(-4, 5), r.noCero(-4, 5)], [a, b] = z, [c, d] = w;
    const C = mul(z, w), mas1 = [a * c + b * d, a * d + b * c], partes = [a * c, b * d], sinI2 = [a * c, a * d + b * c];
    return {
      pregunta: [`¿Cuánto es (${fz(z)})(${fz(w)})?`],
      datos: [DD.producto],
      opciones: distintas([
        { id: 'c', texto: fz(C), correcta: true },
        { id: 'mas', texto: fz(mas1), error: 'C04', siFuera: `Bien distribuir los cuatro productos. Pero i² vale −1, no 1: el último término es ${f(b * d)}·(−1) = ${f(-b * d)}, y la parte real queda ${f(a * c)}${mas(-b * d, f(Math.abs(b * d)))} = ${f(C[0])}. Tomando i² como 1 sale ${fz(mas1)}.` },
        { id: 'partes', texto: fz(partes), error: 'TAL-PARTE-PARTE', siFuera: `Bien multiplicar real con real. Pero un producto no va parte con parte, como la suma: se distribuye, y cada término de un factor multiplica a los dos del otro. Parte con parte sale ${fz(partes)}.` },
        { id: 'sin', texto: fz(sinI2), error: 'TAL-OLVIDA-I2', siFuera: `Bien la parte imaginaria, ${f(C[1])}. Pero el producto de los dos términos con i también cuenta: ${mono(b * d, 'i²')} = ${f(-b * d)}, que va a la parte real. Sin él sale ${fz(sinI2)}.` },
      ]),
      solucion: { texto: 'Se distribuye: cada término del primero por cada término del segundo. Después i² se cambia por −1 y se juntan las partes.',
        ecuacion: [`${f(a * c)}${mas(a * d, mono(Math.abs(a * d), 'i'))}${mas(b * c, mono(Math.abs(b * c), 'i'))}${mas(b * d, mono(Math.abs(b * d), 'i²'))}`, SEP, `parte real: ${f(a * c)}${mas(-b * d, f(Math.abs(b * d)))} = ${f(C[0])}`, SEP, `parte imaginaria: ${f(a * d)}${mas(b * c, f(Math.abs(b * c)))} = ${f(C[1])}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el producto de dos complejos. El resultado es otro complejo, con su parte real y su parte imaginaria.' },
        { tipo: 'regla', texto: 'Se multiplica como dos binomios: cada término del primero por cada término del segundo. La única novedad es que i² se cambia por −1.' },
        { tipo: 'cuentas', texto: 'Los cuatro productos:', ecuacion: [`(${f(a)})(${f(c)}) = ${f(a * c)}`, SEP, `(${f(a)})(${mono(d, 'i')}) = ${mono(a * d, 'i')}`, SEP, `(${mono(b, 'i')})(${f(c)}) = ${mono(b * c, 'i')}`, SEP, `(${mono(b, 'i')})(${mono(d, 'i')}) = ${mono(b * d, 'i²')}`] },
        { tipo: 'cuentas', texto: `Como i² = −1, el último término vale ${f(-b * d)} y se junta con el primero. Los dos términos con i forman la parte imaginaria.`, ecuacion: [`${f(a * c)}${mas(-b * d, f(Math.abs(b * d)))} = ${f(C[0])}`, SEP, `${f(a * d)}${mas(b * c, f(Math.abs(b * c)))} = ${f(C[1])}`] },
        { tipo: 'sentido', texto: `El producto es ${fz(C)}. Multiplicar parte con parte, como en la suma, daría ${fz(partes)}, que es otro número.` },
      ],
      respuesta: [MR(fz(C))],
      _v: { tipo: 'producto', z, w },
    };
  }
  function casoBinomio(r) {
    const s = r.uno([1, -1]), n = r.uno([4, 6, 8, 10]), h = n / 2, base = [1, s], C = pot(base, n), cuad = [0, 2 * s];
    const ih = pot([0, s], h);   // (±i)^(n/2)
    const sinCiclo = [2 ** h, 0], porPartes = sum([1, 0], pot([0, s], n)), baseSola = esc(2, ih);
    const b2 = s > 0 ? '2i' : '−2i';
    return {
      pregunta: [`¿Cuánto vale (${fz(base)})${SUP(n)}?`],
      datos: [DD.producto, DD.ciclo, 'Una potencia de potencia multiplica los exponentes: (x²)ⁿ = x²ⁿ'],
      opciones: distintas([
        { id: 'c', texto: fz(C), correcta: true },
        { id: 'ciclo', texto: fz(sinCiclo[0] === C[0] && C[1] === 0 ? esc(-1, C) : sinCiclo), error: 'C05', siFuera: `Bien (${fz(base)})² = ${b2} y 2${SUP(h)} = ${f(2 ** h)}. Pero la i también se eleva a la ${h}: falta multiplicar por (${s > 0 ? 'i' : '−i'})${SUP(h)} = ${fz(ih)}.` },
        { id: 'partes', texto: fz(porPartes), error: 'TAL-POT-PARTES', siFuera: `Bien elevar a la ${n}. Pero la potencia de una suma no es la suma de las potencias: primero se calcula (${fz(base)})² = ${b2}, distribuyendo.` },
        { id: 'base', texto: fz(baseSola), error: 'TAL-BASE-SOLA', siFuera: `Bien llegar a (${b2})${SUP(h)}. Pero el exponente afecta también al 2: es 2${SUP(h)} = ${f(2 ** h)}, no 2.` },
        { id: 'signo', texto: fz(esc(-1, C)), error: 'TAL-SIGNO', siFuera: `Bien el tamaño, ${f(2 ** h)}. Pero revisa la potencia de ${s > 0 ? 'i' : '−i'}: (${s > 0 ? 'i' : '−i'})${SUP(h)} = ${fz(ih)}.` },
      ]),
      _libre: true,
      solucion: { texto: `Elevar ${n} veces distribuyendo es larguísimo. Conviene el cuadrado, que es muy simple, y después elevarlo a la ${h}.`,
        ecuacion: [`(${fz(base)})² = 1 ${s > 0 ? '+' : '−'} 2i + i² = ${b2}`, SEP, `(${b2})${SUP(h)} = ${s < 0 && h % 2 ? '−' : ''}${f(2 ** h)}·i${SUP(h)}`, SEP, `i${SUP(h)} = ${POT_I[h % 4]}`, SEP, `resultado: ${fz(C)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden la potencia ${n} de ${fz(base)}. Multiplicar ${n} veces el binomio sería muy largo: hay que buscar un camino corto.` },
        { tipo: 'regla', texto: `El cuadrado de ${fz(base)} es un imaginario puro, porque el 1 y el i² se cancelan. Y elevar a la ${n} es elevar ese cuadrado a la ${h}.` },
        { tipo: 'cuentas', texto: 'El cuadrado, distribuyendo:', ecuacion: [`(${fz(base)})² = 1 ${s > 0 ? '+' : '−'} 2i + i²`, SEP, `1 ${s > 0 ? '+' : '−'} 2i − 1 = ${b2}`] },
        { tipo: 'cuentas', texto: `Ahora ${b2} a la ${h}: el 2 y la i se elevan los dos${s < 0 ? `, y el signo menos también (${h % 2 ? 'exponente impar: queda negativo' : 'exponente par: queda positivo'})` : ''}.`, ecuacion: [`2${SUP(h)} = ${f(2 ** h)}`, SEP, `i${SUP(h)} = ${POT_I[h % 4]}`, SEP, `(${b2})${SUP(h)} = ${fz(C)}`] },
        { tipo: 'sentido', texto: `Sale ${fz(C)}. Su tamaño, ${f(2 ** h)}, es una potencia de 2, como debe ser al multiplicar ${h} veces un número de tamaño 2.` },
      ],
      respuesta: [MR(fz(C))],
      _v: { tipo: 'binomio', s, n },
    };
  }
  const TIPOS2 = [casoPotI, casoProducto, casoBinomio];

  // Ejemplos de la idea 2. Cuentas rehechas aparte. Correctas de nivel 3 en las posiciones B, D, A, E, C.
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'Una potencia de i',
      enunciado: ['¿Cuánto vale i⁷?'], datos: [DD.ciclo],
      solucion: [{ texto: 'Cuatro factores valen 1, y sobran tres:', ecuacion: ['7 = 4 + 3', SEP, 'i⁷ = i³ = −i'] }],
      respuesta: ['i⁷ = ', MR('−i')] },
    { nivel: 1, titulo: 'Un exponente más grande',
      enunciado: ['¿Cuánto vale i²²?'], datos: [DD.ciclo],
      solucion: [{ texto: 'En 22 caben cinco grupos de cuatro y sobran 2:', ecuacion: ['22 = 4·5 + 2', SEP, 'i²² = i² = −1'] }],
      respuesta: ['i²² = ', MR('−1')] },
    { nivel: 1, titulo: 'Un cuarto de vuelta',
      enunciado: ['¿Cuánto es (2 + 3i)·i?'], datos: [DD.producto],
      figura: PL({ ventana: [-4, -1, 4, 4], flechas: [fl([2, 3], 'o', '2 + 3i')] }),
      solucion: [{ texto: 'Se distribuye la i y se cambia i² por −1:', ecuacion: ['2i + 3i² = 2i − 3'] },
        { texto: 'Es la misma flecha, girada 90° en sentido antihorario.' }],
      respuesta: [MR('−3 + 2i')] },
    { nivel: 1, titulo: 'Dos imaginarios puros',
      enunciado: ['¿Cuánto es 3i · 4i?'], datos: [DD.i2],
      solucion: [{ texto: 'Los números se multiplican entre sí, y las dos i dan i²:', ecuacion: ['3·4·i² = 12·(−1) = −12'] }],
      respuesta: [MR('−12')] },
    { nivel: 1, titulo: 'Menos i, por i',
      enunciado: ['¿Cuánto es (−i)·i?'], datos: [DD.i2],
      solucion: [{ texto: 'El signo menos queda delante de i², que vale −1:', ecuacion: ['−i² = −(−1) = 1'] }],
      respuesta: [MR('1')] },
    { nivel: 2, titulo: 'El producto de dos complejos',
      enunciado: ['¿Cuánto es (2 + i)(3 + 4i)?'], datos: [DD.producto],
      solucion: [{ texto: 'Los cuatro productos:', ecuacion: ['6 + 8i + 3i + 4i²'] },
        { texto: 'Con i² = −1, el último término vale −4 y va a la parte real:', ecuacion: ['6 − 4 = 2', SEP, '8 + 3 = 11'] }],
      respuesta: [MR('2 + 11i')] },
    { nivel: 2, titulo: 'Un producto con signos',
      enunciado: ['¿Cuánto es (1 − 2i)(3 + i)?'], datos: [DD.producto],
      solucion: [{ texto: 'Los cuatro productos, cada uno con su signo:', ecuacion: ['3 + i − 6i − 2i²'] },
        { texto: 'El término −2i² vale +2:', ecuacion: ['3 + 2 = 5', SEP, '1 − 6 = −5'] }],
      respuesta: [MR('5 − 5i')] },
    { nivel: 2, titulo: 'El cuadrado de un complejo',
      enunciado: ['¿Cuánto es (3 + 2i)²?'], datos: [DD.producto, 'Cuadrado de un binomio: (x + y)² = x² + 2xy + y²'],
      solucion: [{ texto: 'Con el cuadrado del binomio:', ecuacion: ['9 + 12i + 4i²'] },
        { texto: 'El término 4i² vale −4 y va a la parte real; el 12i queda como parte imaginaria:', ecuacion: ['9 + 12i − 4 = 5 + 12i'] }],
      respuesta: [MR('5 + 12i')] },
    { nivel: 2, titulo: 'Cuatro potencias seguidas',
      enunciado: ['¿Cuánto es i¹³ + i¹⁴ + i¹⁵ + i¹⁶?'], datos: [DD.ciclo],
      solucion: [{ texto: 'Los restos entre 4 son 1, 2, 3 y 0:', ecuacion: ['i + (−1) + (−i) + 1'] },
        { texto: 'Los cuatro valores se cancelan de dos en dos: cuatro potencias seguidas de i siempre suman 0.' }],
      respuesta: [MR('0')] },
    { nivel: 2, titulo: 'Tres cuartos de vuelta',
      enunciado: ['Si ', Z, ' = 4 − i, ¿cuánto es ', Z, ' · i³?'], datos: [DD.ciclo, DD.producto],
      solucion: [{ texto: 'Primero la potencia: i³ = −i. Después se distribuye:', ecuacion: ['(4 − i)(−i) = −4i + i²'] },
        { texto: 'Con i² = −1 queda la parte real −1:', ecuacion: ['−1 − 4i'] }],
      respuesta: [Z, ' · i³ = ', MR('−1 − 4i')] },
    { nivel: 3, titulo: 'Una potencia de 1 + i',
      enunciado: ['¿Cuánto vale (1 + i)⁸?'],
      alternativas: ['16i', '16', '−16', '256', '8'],
      datos: [DD.producto, DD.ciclo, 'Una potencia de potencia multiplica los exponentes: (x³)² = x⁶'],
      solucion: [
        { texto: 'El cuadrado es muy simple:', ecuacion: ['(1 + i)² = 1 + 2i + i² = 2i'] },
        { texto: 'Y la potencia 8 es ese cuadrado a la cuarta:', ecuacion: ['(2i)⁴ = 16·i⁴ = 16'] },
        { texto: '16i toma i⁴ como i. −16 lo toma como −1. 256 eleva 2 a la octava. 8 multiplica 2 por 4 en vez de elevar.' },
      ],
      respuesta: [MR('16')] },
    { nivel: 3, titulo: 'Exponentes del año',
      enunciado: ['¿Cuánto es i²⁰²⁶ + i²⁰²⁷?'],
      alternativas: ['1 + i', '−1 + i', '1 − i', '−1 − i', '0'],
      datos: [DD.ciclo],
      solucion: [
        { texto: 'Solo cuentan los restos entre 4:', ecuacion: ['2026 = 4·506 + 2', SEP, '2027 = 4·506 + 3'] },
        { texto: 'Entonces:', ecuacion: ['i² + i³ = −1 + (−i)'] },
        { texto: '1 + i usa los restos 0 y 1. −1 + i toma i³ como i, y 1 − i toma i² como 1. 0 solo sale con cuatro potencias seguidas.' },
      ],
      respuesta: [MR('−1 − i')] },
    { nivel: 3, titulo: 'Para que sea imaginario puro',
      enunciado: ['El producto (3 + mi)(2 + i) es un imaginario puro, con m real. ¿Cuál es ese producto?'],
      alternativas: ['15i', '6', '12i', '−15i', '6 + 15i'],
      datos: [DD.producto, DD.puro, 'm es un número real'],
      solucion: [
        { texto: 'Se distribuye y se juntan las partes:', ecuacion: ['6 + 3i + 2mi + mi²', SEP, '(6 − m) + (3 + 2m)i'] },
        { texto: 'Imaginario puro: la parte real es 0, así que m = 6.', ecuacion: ['3 + 2·6 = 15'] },
        { texto: '6 es m, no el producto. 12i olvida el 3. −15i cambia el signo. 6 + 15i deja la parte real, que debía anularse.' },
      ],
      respuesta: [MR('15i')] },
    { nivel: 3, titulo: 'Una potencia de 1 − i',
      enunciado: ['¿Cuánto vale (1 − i)⁶?'],
      alternativas: ['−8i', '−8', '8', '64i', '8i'],
      datos: [DD.producto, DD.ciclo, 'Una potencia de potencia multiplica los exponentes: (x³)⁴ = x¹²'],
      solucion: [
        { texto: 'La sexta potencia es el cubo del cuadrado. Primero el cuadrado:', ecuacion: ['(1 − i)⁶ = ((1 − i)²)³', SEP, '(1 − i)² = 1 − 2i + i² = −2i'] },
        { texto: 'Después el cubo de −2i: el 2 se eleva al cubo y el signo menos se queda, porque el exponente es impar:', ecuacion: ['(−2i)³ = −8·i³', SEP, '−8·(−i) = 8i'] },
        { texto: '−8i olvida que i³ = −i. −8 y 8 toman i³ como 1 o como −1. 64i eleva 2 a la sexta.' },
      ],
      respuesta: [MR('8i')] },
    { nivel: 3, titulo: 'Diez potencias seguidas',
      enunciado: ['¿Cuánto es i + i² + i³ + … + i¹⁰, la suma de las diez primeras potencias de i?'],
      alternativas: ['0', 'i', '−1 + i', '1 + i', '−1'],
      datos: [DD.ciclo],
      solucion: [
        { texto: 'Cada grupo de cuatro potencias seguidas suma 0: i − 1 − i + 1. Las ocho primeras forman dos grupos.' },
        { texto: 'Quedan las dos últimas, de restos 1 y 2:', ecuacion: ['i⁹ + i¹⁰ = i + (−1)'] },
        { texto: '0 cree que los diez términos se cancelan. i cuenta solo i⁹, y −1, solo i¹⁰. 1 + i toma i¹⁰ como 1.' },
      ],
      respuesta: [MR('−1 + i')] },
  ];

  // «En el mundo» de la idea 2. B. Mandelbrot (1980), Annals of the New York Academy of Sciences 357: la iteración
  // cuadrática compleja; el conjunto se dibuja repitiendo «elevar al cuadrado y sumar c» desde 0 (Peitgen y Richter, The
  // Beauty of Fractals, 1986). Cuentas: (1 + i)² + (1 + i) = 2i + 1 + i = 1 + 3i; con c = i: 0 → i → i² + i = −1 + i.
  const MUNDO_2 = {
    hecho: 'Un fractal famoso sale de multiplicar complejos',
    parrafos: [
      'El conjunto de Mandelbrot es una figura famosa, con espirales que se repiten cada vez que uno se acerca, y sale de una cuenta muy corta. Se parte de 0 y se repite siempre lo mismo: elevar al cuadrado el complejo que se tiene y sumarle un complejo fijo, que se llama c.',
      ['Si los resultados nunca se alejan del origen, el punto c se pinta de negro, y si se escapan, de otro color. Cada cuadrado se calcula distribuyendo y cambiando i² por −1, millones de veces por imagen. Con c = 1 + i, los dos primeros pasos son estos:',
        { linea: ['0² + (1 + i) = 1 + i'] }, { linea: ['(1 + i)² + (1 + i) = 1 + 3i'] }],
    ],
    figura: PL({ ventana: [-1, -1, 3, 4], flechas: [fl([1, 1], 'o', '1 + i'), fl([1, 3], null, '', { de: [1, 1], discontinua: true })], puntos: [pt([0, 0], null, '0', { hacia: [-1, -1] }), pt([1, 3], null, '1 + 3i', { hacia: [1, 0] })],
      alt: 'Plano complejo con los dos primeros pasos para c = 1 + i: de 0 se salta a 1 + i y de ahí a 1 + 3i, cada vez más lejos del origen.' }),
    pregunta: {
      texto: 'Con c = i, el primer paso da i. ¿Qué complejo da el segundo paso, que es i² + i?',
      opciones: [
        { id: 'c', texto: '−1 + i', correcta: true },
        { id: 'mas', texto: '1 + i', error: 'C04', siFuera: 'Bien elevar primero al cuadrado y después sumar i. Pero i² vale −1, no 1: es media vuelta de la flecha 1.' },
        { id: 'doble', texto: '2i', error: 'TAL-DOBLE', siFuera: 'Bien sumar i al final. Pero i² no es i: elevar al cuadrado es multiplicar i por i, y eso da −1.' },
      ],
      porque: 'El cuadrado de i es −1, y al sumarle c = i queda −1 + i. El paso siguiente da −i, y de ahí los resultados se repiten: c = i se pinta de negro.',
    },
    fuente: 'B. Mandelbrot, Annals of the New York Academy of Sciences 357 (1980); Peitgen y Richter, The Beauty of Fractals (1986).',
    voz: 'Esto pasa de verdad: un dibujo hecho de productos.',
  };

  // El juego: z se mueve y la flecha violeta es z · i, un solo cuarto de vuelta.
  const dibujoGiro = v => {
    const z = [v.a, v.b], g = porI(z), ang = Math.atan2(v.b, v.a) / RAD;
    return PL({ ventana: [-4, -4, 4, 4], flechas: [fl(z, 'o', 'z'), fl(g, 'f', 'z · i')],
      arcos: v.a || v.b ? [{ de: ang, a: ang + 90, color: 'h', rotulo: '90°', punta: true, radio: 20 }] : [],
      alt: `Plano complejo: la flecha z llega a ${fz(z)} y la flecha z · i, girada 90° en sentido antihorario, llega a ${fz(g)}.` });
  };
  const UNO = { ventana: [-2, -2, 2, 2], numeros: false };
  const DOS = { ventana: [-3, -3, 3, 3], numeros: false };
  const giro = {
    id: 'por-i-gira',
    titulo: 'Multiplicar por i gira 90°',
    pregunta: '¿Qué le hace la i a un número cuando lo multiplica, y cuánto vale i · i?',
    temas: ['Unidad imaginaria', 'Forma binómica y operaciones'],
    pieza: 'alg-complejo',
    aprendizaje: 'Multiplicar por i gira la flecha 90° sin cambiar su largo; por eso i² = −1 y las potencias de i se repiten.',
    actividad: 'Mover la flecha z y comparar sus partes con las de z · i.',
    // Lee: el molinete, la flecha i y qué mirar. No dice cuánto vale i · i (se ve en Mira) ni multiplica por −i (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El molinete de la feria', texto: 'Un molinete de papel tiene cuatro aspas, y una está pintada. Con un soplido corto da un cuarto de vuelta en contra de las agujas del reloj: el aspa pintada, que apuntaba a la derecha, queda apuntando hacia arriba.',
          pieza: 'alg-complejo', dibujo: OBJ('molinete', { giros: 1, antes: 0, arco: true }) },
        { titulo: 'La flecha i', texto: ['En el plano complejo, el número 1 es la flecha de largo 1 que apunta a la derecha. La flecha de largo 1 que apunta hacia arriba es i, la unidad imaginaria. Para pasar de 1 a i hay que dar un cuarto de vuelta, como el aspa: eso es lo que hace multiplicar por i.'],
          ecuacion: ['1 · i = i'],
          pieza: 'alg-complejo', dibujo: PL(Object.assign({}, UNO, { flechas: [fl([1, 0], 'o', '1'), fl([0, 1], 'f', 'i')], arcos: [{ de: 0, a: 90, color: 'h', rotulo: '90°', punta: true, radio: 24 }] })) },
        { titulo: 'Qué mirar al jugar', texto: ['Mueve ', Z, '. La flecha violeta es z · i: la misma flecha después de un cuarto de vuelta, que son 90° en sentido antihorario. Compara las partes de z · i con las de z, y mira si cambia el largo de la flecha.'] },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Mueve la flecha z. La flecha violeta es z · i: la misma, después de un cuarto de vuelta.',
      mision: {
        texto: 'Haz que z · i llegue exactamente a −2 + 3i.',
        logrado: v => v.a === 3 && v.b === 2,
        bien: 'Listo: z = 3 + 2i. Las partes cambiaron de lugar, y una cambió de signo.',
        pista: 'Piensa qué flecha, al girar un cuarto de vuelta, queda arriba a la izquierda.',
      },
      voz: 'El largo no cambia: solo gira.',
      leyenda: [{ s: Z, t: 'el complejo que mueves' }, { s: MR('z · i'), t: 'z después del giro' }, { s: MA('90°'), t: 'un cuarto de vuelta' }],
      controles: [
        { id: 'a', etiqueta: 'a, parte real de z', min: -3, max: 3, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'b, parte imaginaria de z', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
      ],
      dibujo: v => ({ datos: dibujoGiro(v).datos, estado: {} }),
      lectura: v => [Z, ` = ${fz([v.a, v.b])} gira 90°: `, MR(`z · i = ${fz(porI([v.a, v.b]))}`)],
      arrastres: [manija(dibujoGiro, 'a', 'b', 'punta-z', 'punta de la flecha z', 'c-o')],
      minimo: 3,
    },
    // Predice (22 dic 2026, auditoría del laboratorio): multiplicar por −i, que ni el juego ni el caracol hacen. Cuenta
    // aparte: (2i)(−i) = −2i² = −2·(−1) = 2; con flechas, 2i gira un cuarto de vuelta hasta −2 y su opuesto es 2.
    // Opciones: −2 es 2i · i (o tomar i² como 1: −2 · 1); −2i es 2i · (−1); i es 2i + (−i).
    predice: {
      pregunta: 'La flecha 2i mide 2 y apunta hacia arriba. La multiplicas por −i, el opuesto de i. ¿Qué número queda?',
      datos: ['Multiplicar por i: un cuarto de vuelta en sentido antihorario', 'El número 2i es la flecha de largo 2 que apunta hacia arriba', 'Multiplicar por −i es multiplicar por i y tomar el opuesto del resultado'],
      voz: '¿A dónde llega la flecha 2i?',
      opciones: [
        { id: 'c', texto: '2', correcta: true },
        { id: 'sin-opuesto', texto: '−2', error: 'C04', siFuera: 'Bien girar la flecha un cuarto de vuelta: queda apuntando a la izquierda, en −2. Pero el factor es −i, no i: después del giro se toma el opuesto. Quedaría −2 si multiplicaras por i.' },
        { id: 'no-gira', texto: '−2i', error: 'C20', siFuera: 'Bien tomar el opuesto por el signo menos. Pero la i del factor también actúa: gira la flecha un cuarto de vuelta. Quedaría −2i si multiplicaras por −1.' },
        { id: 'suma', texto: 'i', error: 'TAL-DOBLE', siFuera: 'Bien fijarte en los dos números. Pero se multiplica, no se suma: el factor gira la flecha y no la acorta. Sumar 2i + (−i) sí daría i.' },
      ],
      dibujo: PL(Object.assign({}, DOS, { flechas: [fl([0, 2], 'o', '2i'), fl([-2, 0], null, '2i · i', { discontinua: true })], arcos: [{ de: 90, a: 180, color: 'h', punta: true, radio: 24 }] })),
      revelar: PL(Object.assign({}, DOS, { flechas: [fl([0, 2], 'o', '2i'), fl([-2, 0], null, '2i · i', { discontinua: true }), fl([2, 0], 'f', '2i · (−i)')], arcos: [{ de: 90, a: 180, color: 'h', punta: true, radio: 24 }] })),
      coincide: 'Coincide: el factor i gira la flecha 2i un cuarto de vuelta, hasta −2. El signo menos la invierte: queda 2, apuntando a la derecha.',
      noCoincide: 'Revisemos: multiplicar por i gira la flecha 2i un cuarto de vuelta y la deja apuntando a la izquierda, en −2. Tomar el opuesto la invierte, con el mismo largo: es 2.',
    },
    mira: {
      haz: ['Gira 90° por i', 'Gira otra vez por i', 'Gira por tercera vez', 'Completa la vuelta', 'Multiplica un complejo por i'],
      pieza: 'alg-complejo',
      datos: Object.assign({}, UNO, { flechas: [fl([1, 0], 'o', '1', { desde: 1 }), fl([0, 1], 'f', 'i', { desde: 2 }), fl([-1, 0], 'f', 'i² = −1', { desde: 3 }), fl([0, -1], 'f', 'i³ = −i', { desde: 4 })],
        arcos: [{ de: 0, a: 90, color: 'h', punta: true, radio: 16, desde: 2, hasta: 2 }, { de: 0, a: 180, color: 'h', punta: true, radio: 16, desde: 3, hasta: 3 }, { de: 0, a: 270, color: 'h', punta: true, radio: 16, desde: 4, hasta: 4 }, { de: 0, a: 352, color: 'h', punta: true, radio: 16, desde: 5 }] }),
      voz: 'Giro por giro, desde la flecha 1.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Se parte de 1: la flecha de largo 1 que apunta a la derecha.' },
        { estado: { corte: 2 }, texto: 'Un factor i la gira un cuarto de vuelta: queda apuntando hacia arriba. Esa flecha es i.', ecuacion: ['1 · i = i'] },
        { estado: { corte: 3 }, texto: 'Otro factor i, otro cuarto de vuelta. Ya es media vuelta: la flecha apunta a la izquierda, y ese número es −1.', ecuacion: ['i · i = i² = ', MR('−1')] },
        { estado: { corte: 4 }, texto: 'El tercer giro la deja apuntando hacia abajo.', ecuacion: ['i³ = i² · i = −i'] },
        { estado: { corte: 5 }, texto: 'El cuarto giro completa la vuelta y regresa a 1. Desde ahí todo se repite, de cuatro en cuatro.', ecuacion: ['i⁴ = 1'] },
        { estado: { corte: 5, final: true }, texto: 'Con i² = −1 se multiplica cualquier complejo: se distribuye y se cambia i² por −1.', ecuacion: ['(3 + 2i)·i = 3i + 2i²', SEP, '3i + 2i² = −2 + 3i'] },
      ],
    },
    regla: {
      texto: 'Multiplicar por i gira la flecha 90° en sentido antihorario sin cambiar su largo. Dos giros son media vuelta: por eso i² = −1. Dos complejos se multiplican distribuyendo y cambiando i² por −1. Las potencias de i se repiten cada cuatro: solo importa el resto del exponente entre 4. Un real por i da un imaginario puro.',
      ecuacion: ['i² = −1', SEP, '(a + bi)(c + di) = (ac − bd) + (ad + bc)i', SEP, 'i¹ = i ; i² = −1 ; i³ = −i ; i⁴ = 1'],
      condicion: 'se cambia i² por −1 cada vez que aparece; si se toma como 1, la parte real sale con el signo equivocado. El giro es en contra de las agujas del reloj.',
      voz: 'Cada i es un cuarto de vuelta.',
      dibujo: PL(Object.assign({}, UNO, { flechas: [fl([1, 0], 'o', '1'), fl([0, 1], 'f', 'i'), fl([-1, 0], 'f', 'i² = −1'), fl([0, -1], 'f', 'i³ = −i')] })),
    },
    mundo: MUNDO_2,
    resuelve: { pieza: 'alg-complejo', generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: 'alg-complejo', voz: 'Cada i es un cuarto de vuelta, e i² = −1.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: conjugado, módulo y división (un cerro reflejado en el lago) ----------
  // Objeto: el cerro y su reflejo (Lee). Cambia: z. · Permanece: el eje real, que hace de orilla. · Progresa: z̄ y el
  // largo de las dos flechas. · Se reserva: el producto z · z̄ (la predicción). · Debe verse: z · z̄ es real y vale |z|².
  // Errores: C04 (i² como 1) · C08 (conjugar cambiando los dos signos) · C11 (dividir parte por parte) · TAL-SUMA-PARTES
  // (el módulo como suma de las partes) · TAL-SIN-RAIZ · TAL-I-DENTRO (eleva bi con su i: a² − b²) · TAL-CUADRADO (z² por
  // z · z̄) · TAL-SIN-NORMA (no divide entre |w|²) · TAL-SIN-CONJ (multiplica por w y no por su conjugado) · TAL-SIN-I ·
  // TAL-NO-DOBLA. Hipótesis, salvo C04.
  function casoModulo(r) {
    const z = [r.noCero(-7, 8), r.noCero(-7, 8)], [a, b] = z, n = norma(z);
    if (Math.abs(a) === Math.abs(b)) return null;
    // Restar los cuadrados no puede dar casi lo mismo que la correcta (√63 junto a √65; distractor a menos del 2 %).
    if (Math.sqrt(Math.abs(a * a - b * b)) > 0.98 * Math.sqrt(n)) return null;
    return {
      pregunta: ['¿Cuánto vale el módulo de ', Z, `${ig(fz(z))}?`],
      datos: [DD.mod],
      opciones: distintas([
        { id: 'c', texto: raiz(n), correcta: true },
        { id: 'suma', texto: f(Math.abs(a) + Math.abs(b)), error: 'TAL-SUMA-PARTES', siFuera: `Bien usar las dos partes sin su signo. Pero la flecha es la hipotenusa de un triángulo de catetos ${f(Math.abs(a))} y ${f(Math.abs(b))}: mide menos que su suma. Va con Pitágoras.` },
        { id: 'sin', texto: f(n), error: 'TAL-SIN-RAIZ', siFuera: `Bien ${f(a * a)} + ${f(b * b)} = ${f(n)}. Pero eso es el módulo al cuadrado: falta sacar la raíz cuadrada.` },
        { id: 'dentro', texto: raiz(Math.abs(a * a - b * b)), error: 'TAL-I-DENTRO', siFuera: `Bien elevar al cuadrado y sacar raíz. Pero los cuadrados se suman: la parte imaginaria entra como ${f(Math.abs(b))}, sin la i, y ${f(Math.abs(b))}² = ${f(b * b)} es positivo.` },
      ]),
      _libre: true,
      solucion: { texto: 'El módulo es el largo de la flecha: la hipotenusa del triángulo que forman las dos partes. Un cuadrado nunca es negativo, así que los signos no importan.',
        ecuacion: [ab(Z), ` = √(${pn(a)}² + ${pn(b)}²)`, SEP, `√(${f(a * a)} + ${f(b * b)}) = √${n}`, ...(raiz(n) === `√${n}` ? [] : [SEP, `√${n} = ${raiz(n)}`])] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el módulo de z: el largo de su flecha, que es la distancia del punto al origen.' },
        { tipo: 'datos', texto: `La parte real es ${f(a)} y la parte imaginaria es ${f(b)}. En el plano son los dos catetos de un triángulo rectángulo.` },
        { tipo: 'regla', texto: 'Por el teorema de Pitágoras, la hipotenusa al cuadrado es la suma de los cuadrados de los catetos. La parte imaginaria entra como número, sin la i.' },
        { tipo: 'cuentas', texto: 'Los dos cuadrados son positivos, tengan el signo que tengan las partes.', ecuacion: [`${pn(a)}² + ${pn(b)}² = ${f(a * a)} + ${f(b * b)}`, SEP, `${f(a * a)} + ${f(b * b)} = ${f(n)}`] },
        { tipo: 'sentido', texto: `El módulo es √${n}${raiz(n) === `√${n}` ? '' : `, que es ${raiz(n)}`}. Es mayor que cada cateto y menor que su suma, ${f(Math.abs(a) + Math.abs(b))}, como toda hipotenusa.`, ecuacion: [ab(Z), ' = ', MR(raiz(n))] },
      ],
      dibujo: PL({ ventana: vent([z]), flechas: [fl(z, 'o', 'z')] }),
      respuesta: [ab(Z), ' = ', MR(raiz(n))],
      _v: { tipo: 'modulo', z },
    };
  }
  function casoDivision(r) {
    const w = [r.noCero(-3, 3), r.noCero(-3, 3)], q = [r.noCero(-3, 4), r.noCero(-3, 4)], z = mul(w, q), n = norma(w), wc = conj(w);
    if (z[0] === 0 || z[1] === 0) return null;
    const num = mul(z, wc), mal = mul(z, w);
    return {
      pregunta: [`¿Cuánto es (${fz(z)}) ÷ (${fz(w)})?`],
      datos: [DD.div, DD.conj, DD.zzc, DD.i2],
      opciones: distintas([
        { id: 'c', texto: fz(q), correcta: true },
        { id: 'partes', texto: fc(Q(z[0], w[0]), Q(z[1], w[1])), error: 'C11', siFuera: 'Bien querer dividir. Pero la división no va parte por parte, como la suma: hay que multiplicar arriba y abajo por el conjugado del denominador.' },
        { id: 'sin', texto: fz(num), error: 'TAL-SIN-NORMA', siFuera: `Bien el numerador: (${fz(z)})(${fz(wc)}) = ${fz(num)}. Pero abajo quedó (${fz(w)})(${fz(wc)}) = ${f(n)}, y falta dividir las dos partes entre ${f(n)}.` },
        { id: 'conj', texto: fc(Q(mal[0], n), Q(mal[1], n)), error: 'TAL-SIN-CONJ', siFuera: `Bien dividir entre ${f(n)}. Pero arriba se multiplica por el conjugado, ${fz(wc)}, no por ${fz(w)}: solo así el denominador queda real.` },
      ]),
      _libre: true,
      solucion: { texto: `Se multiplican el numerador y el denominador por ${fz(wc)}, el conjugado del denominador: abajo queda un número real, y se divide cada parte entre él.`,
        ecuacion: [`abajo: (${fz(w)})(${fz(wc)}) = ${f(w[0] * w[0])} + ${f(w[1] * w[1])} = ${f(n)}`, SEP, `arriba: (${fz(z)})(${fz(wc)}) = ${fz(num)}`, SEP, `(${fz(num)}) ÷ ${f(n)} = ${fz(q)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden un cociente de complejos: el número que, multiplicado por el denominador, da el numerador.' },
        { tipo: 'regla', texto: 'No se puede dividir entre un número con i de manera directa. Pero un complejo por su conjugado da un número real: por eso se multiplican arriba y abajo por el conjugado del denominador.' },
        { tipo: 'cuentas', texto: `El conjugado de ${fz(w)} es ${fz(wc)}. Abajo queda la suma de los cuadrados de sus partes.`, ecuacion: [`(${fz(w)})(${fz(wc)}) = ${f(w[0] * w[0])} + ${f(w[1] * w[1])}`, SEP, `${f(w[0] * w[0])} + ${f(w[1] * w[1])} = ${f(n)}`] },
        { tipo: 'cuentas', texto: 'Arriba se distribuye, con i² = −1.', ecuacion: [`(${fz(z)})(${fz(wc)}) = ${fz(num)}`] },
        { tipo: 'cuentas', texto: `Cada parte se divide entre ${f(n)}.`, ecuacion: [`${f(num[0])} ÷ ${f(n)} = ${f(q[0])}`, SEP, `${f(num[1])} ÷ ${f(n)} = ${f(q[1])}`] },
        { tipo: 'sentido', texto: `Se comprueba multiplicando: (${fz(q)})(${fz(w)}) tiene que dar ${fz(z)}, el numerador.` },
      ],
      respuesta: [MR(fz(q))],
      _v: { tipo: 'division', w, q },
    };
  }
  const TERNAS = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17], [15, 8, 17]];
  function casoCondicion(r) {
    const [a, b, h] = r.uno(TERNAS), sg = r.uno([1, -1]), A = sg * a;
    return {
      pregunta: ['Un complejo ', Z, ` cumple z + z̄ = ${f(2 * A)} y |z| = ${f(h)}, y su parte imaginaria es positiva. ¿Cuánto vale z − z̄?`],
      datos: [DD.conj, DD.mod],
      opciones: distintas([
        { id: 'c', texto: fc(0, 2 * b), correcta: true },
        { id: 'sini', texto: f(2 * b), error: 'TAL-SIN-I', siFuera: `Bien b = ${f(b)} y su doble. Pero al restar z − z̄ se cancelan las partes reales y quedan las imaginarias, con su i.` },
        { id: 'mitad', texto: fc(0, b), error: 'TAL-NO-DOBLA', siFuera: `Bien b = ${f(b)}. Pero z − z̄ = bi − (−bi): son dos veces bi, no una.` },
        { id: 'real', texto: fc(0, 2 * Math.abs(A)), error: 'TAL-PIDE-OTRA', siFuera: `Bien doblar una parte. Pero ${f(Math.abs(A))} es la parte real sin su signo, la que se cancela al restar; la que queda es la imaginaria.` },
      ]),
      solucion: { texto: 'Al sumar z y su conjugado se cancelan las partes imaginarias y queda 2a. Con a y el módulo sale b, y z − z̄ es 2bi.',
        ecuacion: [`2a = ${f(2 * A)}, a = ${f(A)}`, SEP, `b² = ${f(h)}² − ${pn(A)}² = ${f(b * b)}`, SEP, `b = ${f(b)}`, SEP, `z − z̄ = 2bi = ${fc(0, 2 * b)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden z − z̄. Antes hay que hallar las dos partes de z con las dos condiciones.' },
        { tipo: 'regla', texto: 'Si z = a + bi, su conjugado es a − bi. Al sumarlos se cancelan las partes imaginarias y queda 2a; al restarlos se cancelan las reales y queda 2bi.' },
        { tipo: 'cuentas', texto: 'De la suma sale la parte real.', ecuacion: [`2a = ${f(2 * A)}`, SEP, `a = ${f(A)}`] },
        { tipo: 'cuentas', texto: `El módulo es ${f(h)}: a² + b² = ${f(h * h)}. De ahí sale b, que es positiva.`, ecuacion: [`b² = ${f(h * h)} − ${f(a * a)} = ${f(b * b)}`, SEP, `b = ${f(b)}`] },
        { tipo: 'sentido', texto: `Entonces z = ${fc(A, b)}, y la resta deja dos veces su parte imaginaria.`, ecuacion: [`z − z̄ = `, MR(fc(0, 2 * b))] },
      ],
      respuesta: ['z − z̄ = ', MR(fc(0, 2 * b))],
      _v: { tipo: 'condicion', a: A, b, h },
    };
  }
  const TIPOS3 = [casoModulo, casoDivision, casoCondicion];

  // Ejemplos de la idea 3. Cuentas rehechas aparte. Correctas de nivel 3 en las posiciones B, D, A, E, C.
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'El conjugado',
      enunciado: ['¿Cuál es el conjugado de ', Z, ' = 5 − 3i?'], datos: [DD.conj],
      solucion: [{ texto: 'Solo cambia el signo de la parte imaginaria; la parte real queda igual.' }],
      respuesta: ['z̄ = ', MR('5 + 3i')] },
    { nivel: 1, titulo: 'El módulo, con Pitágoras',
      enunciado: ['¿Cuánto vale |3 + 4i|?'], datos: [DD.mod],
      figura: PL({ ventana: [-1, -1, 5, 5], flechas: [fl([3, 4], 'o', 'z')], segmentos: [{ de: [3, 0], a: [3, 4], discontinua: true }] }),
      solucion: [{ texto: 'Las partes son los catetos y la flecha, la hipotenusa:', ecuacion: ['√(3² + 4²) = √25 = 5'] }],
      respuesta: [MR('5')] },
    { nivel: 1, titulo: 'Un módulo con negativos',
      enunciado: ['¿Cuánto vale |−5 + 12i|?'], datos: [DD.mod],
      solucion: [{ texto: 'El cuadrado de −5 es positivo:', ecuacion: ['√((−5)² + 12²) = √169 = 13'] }],
      respuesta: [MR('13')] },
    { nivel: 1, titulo: 'Sumar con el conjugado',
      enunciado: ['Si ', Z, ' = 6 − 7i, ¿cuánto es z + z̄?'], datos: [DD.conj, DD.suma],
      solucion: [{ texto: 'El conjugado es 6 + 7i. Al sumar, las partes imaginarias se cancelan:', ecuacion: ['6 + 6 = 12', SEP, '−7 + 7 = 0'] }],
      respuesta: ['z + z̄ = ', MR('12')] },
    { nivel: 1, titulo: 'El conjugado de un imaginario puro',
      enunciado: ['¿Cuál es el conjugado de −4i?'], datos: [DD.conj],
      solucion: [{ texto: 'La parte real es 0 y no cambia. La parte imaginaria, −4, cambia de signo.' }],
      respuesta: [MR('4i')] },
    { nivel: 2, titulo: 'Un complejo por su conjugado',
      enunciado: ['Si ', Z, ' = 2 + 3i, ¿cuánto es z · z̄?'], datos: [DD.conj, DD.producto],
      solucion: [{ texto: 'Se distribuye (2 + 3i)(2 − 3i); los términos con i se cancelan:', ecuacion: ['4 − 6i + 6i − 9i²'] },
        { texto: 'Como i² = −1, el último término suma 9:', ecuacion: ['4 + 9 = 13'] }],
      respuesta: ['z · z̄ = ', MR('13')] },
    { nivel: 2, titulo: 'Un módulo con raíz',
      enunciado: ['¿Cuánto vale |2 − 2i|?'], datos: [DD.mod],
      solucion: [{ texto: 'La suma de los cuadrados es 8, que no tiene raíz exacta:', ecuacion: ['√(2² + (−2)²) = √8'] },
        { texto: 'Se simplifica: 8 es 4 por 2, y la raíz de 4 sale como 2.' }],
      respuesta: [MR('2√2')] },
    { nivel: 2, titulo: 'Una división',
      enunciado: ['¿Cuánto es (5 + 5i) ÷ (1 + 2i)?'], datos: [DD.div, DD.conj, DD.zzc, DD.i2],
      solucion: [{ texto: 'Se multiplica arriba y abajo por 1 − 2i:', ecuacion: ['abajo: 1² + 2² = 5', SEP, 'arriba: 5 − 10i + 5i − 10i²'] },
        { texto: 'Arriba queda 15 − 5i, y cada parte se divide entre 5.' }],
      respuesta: [MR('3 − i')] },
    { nivel: 2, titulo: 'Dividir entre i',
      enunciado: ['¿Cuánto es 1 ÷ i?'], datos: [DD.div, DD.i2],
      solucion: [{ texto: 'El conjugado de i es −i. Se multiplica arriba y abajo por él:', ecuacion: ['abajo: i·(−i) = −i² = 1', SEP, 'arriba: 1·(−i) = −i'] },
        { texto: 'Dividir entre i es girar un cuarto de vuelta en el otro sentido.' }],
      respuesta: [MR('−i')] },
    { nivel: 2, titulo: 'Restar el conjugado',
      enunciado: ['Si ', Z, ' = 4 + 9i, ¿cuánto es z − z̄?'], datos: [DD.conj, DD.suma],
      solucion: [{ texto: 'El conjugado es 4 − 9i. Al restar, las partes reales se cancelan:', ecuacion: ['4 − 4 = 0', SEP, '9 − (−9) = 18'] }],
      respuesta: ['z − z̄ = ', MR('18i')] },
    { nivel: 3, titulo: 'Una división de examen',
      enunciado: ['¿Cuánto es (3 + 4i) ÷ (1 − 2i)?'],
      alternativas: ['3 − 2i', '−1 + 2i', '11 − 2i', '−5 + 10i', '1 − 2i'],
      datos: [DD.div, DD.conj, DD.i2],
      solucion: [
        { texto: 'Se multiplica arriba y abajo por 1 + 2i:', ecuacion: ['abajo: 1² + 2² = 5', SEP, 'arriba: 3 + 6i + 4i + 8i²'] },
        { texto: 'Arriba queda −5 + 10i; entre 5:', ecuacion: ['−5 ÷ 5 = −1', SEP, '10 ÷ 5 = 2'] },
        { texto: '3 − 2i divide parte por parte. 11 − 2i multiplica por 1 − 2i, sin conjugar. −5 + 10i no divide entre 5. 1 − 2i cambia los signos.' },
      ],
      respuesta: [MR('−1 + 2i')] },
    { nivel: 3, titulo: 'Hallar z con dos condiciones',
      enunciado: ['Un complejo ', Z, ' cumple z + z̄ = 6 y z · z̄ = 25, y su parte imaginaria es positiva. ¿Cuál es?'],
      alternativas: ['3 − 4i', '6 + 5i', '5 + 3i', '3 + 4i', '4 + 3i'],
      datos: [DD.conj, DD.zzc],
      solucion: [
        { texto: 'La suma con el conjugado es 2a:', ecuacion: ['2a = 6', SEP, 'a = 3'] },
        { texto: 'El producto es a² + b²:', ecuacion: ['9 + b² = 25', SEP, 'b = 4'] },
        { texto: '3 − 4i tiene parte imaginaria negativa. 6 + 5i toma 6 y √25 como las partes. 5 + 3i y 4 + 3i no suman 6 con su conjugado.' },
      ],
      respuesta: [Z, ' = ', MR('3 + 4i')] },
    { nivel: 3, titulo: 'Para que el cociente sea real',
      enunciado: ['El cociente (2 + mi) ÷ (1 + i) es un número real, con m real. ¿Cuánto vale m?'],
      alternativas: ['2', '−2', '1', '0', '4'],
      datos: [DD.div, DD.conj, DD.real, 'm es un número real'],
      solucion: [
        { texto: 'Se multiplica arriba y abajo por 1 − i. Abajo queda 2; arriba:', ecuacion: ['2 − 2i + mi − mi²', SEP, '(2 + m) + (m − 2)i'] },
        { texto: 'Para que sea real, la parte imaginaria vale 0:', ecuacion: ['m − 2 = 0', SEP, 'm = 2'] },
        { texto: '−2 anula la parte real, no la imaginaria. 1 y 0 no anulan ninguna. 4 es el numerador que queda, 2 + m, y no m.' },
      ],
      respuesta: ['m = ', MR('2')] },
    { nivel: 3, titulo: 'El módulo de un producto',
      enunciado: ['Si ', Z, ' = (1 + 2i)(3 − i), ¿cuánto vale |z|?'],
      alternativas: ['10', '25', '50', '5', '5√2'],
      datos: [DD.producto, DD.mod],
      solucion: [
        { texto: 'Primero el producto:', ecuacion: ['3 − i + 6i − 2i² = 5 + 5i'] },
        { texto: 'Después el módulo:', ecuacion: ['√(5² + 5²) = √50'] },
        { texto: '√50 se simplifica: 50 es 25 por 2, y la raíz de 25 sale como 5.', ecuacion: ['√50 = √25 · √2 = 5√2'] },
        { texto: 'Las otras: 10 suma las partes, 50 no saca la raíz, 25 es un solo cuadrado y 5, una sola parte.' },
      ],
      respuesta: [ab(Z), ' = ', MR('5√2')] },
    { nivel: 3, titulo: 'Conjugado y cuadrado',
      enunciado: ['Si ', Z, ' = 2 − i, ¿cuánto es z · z̄ − z²?'],
      alternativas: ['8 − 4i', '2 − 4i', '2 + 4i', '4i', '5'],
      datos: [DD.conj, DD.zzc, DD.producto],
      solucion: [
        { texto: 'El producto con el conjugado es la suma de los cuadrados de las partes, y el cuadrado se distribuye:', ecuacion: ['z · z̄ = 4 + 1 = 5', SEP, 'z² = 4 − 4i + i² = 3 − 4i'] },
        { texto: 'Se resta, cambiando los dos signos:', ecuacion: ['5 − 3 = 2', SEP, '0 − (−4) = 4'] },
        { texto: '8 − 4i suma en vez de restar. 2 − 4i no cambia el signo de −4i. 4i toma z · z̄ como 3. 5 olvida restar z².' },
      ],
      respuesta: [MR('2 + 4i')] },
  ];

  // «En el mundo» de la idea 3. C. P. Steinmetz, «Complex Quantities and Their Use in Electrical Engineering»,
  // Proceedings of the International Electrical Congress (Chicago, 1893): la impedancia como número complejo. En el Perú
  // la red es de 220 V y 60 Hz. Los ohmios del ventilador y de la bomba son de ejemplo (redondos). Cuentas: 30-40-50 y
  // 60-80-100.
  const MUNDO_3 = {
    hecho: 'La corriente de casa se calcula con módulos',
    parrafos: [
      'En el Perú, la corriente de los enchufes da 60 idas y vueltas por segundo: es alterna. Un ventilador se le opone de dos maneras: con su resistencia, que la frena, y con el alambre enrollado de su motor, que la retrasa. En 1893, el ingeniero Charles Steinmetz propuso juntar las dos en un solo complejo, la impedancia.',
      ['La resistencia es la parte real, y el efecto del alambre enrollado, la imaginaria. Lo que de verdad limita la corriente es el módulo de ese complejo, que se mide en ohmios. En un ventilador con 300 ohmios de resistencia y 400 del enrollado, el módulo es este:',
        { linea: ['√(300² + 400²) = 500 ohmios'] }],
    ],
    pregunta: {
      texto: 'Una bomba de agua tiene 60 ohmios de resistencia y 80 del enrollado. ¿Cuánto mide el módulo de su impedancia?',
      opciones: [
        { id: 'c', texto: '100 ohmios', correcta: true },
        { id: 'suma', texto: '140 ohmios', error: 'TAL-SUMA-PARTES', siFuera: 'Bien usar los dos datos. Pero no van en el mismo eje: uno es la parte real y el otro, la imaginaria. El módulo es la hipotenusa, y mide menos que la suma.' },
        { id: 'sin', texto: '10 000 ohmios', error: 'TAL-SIN-RAIZ', siFuera: 'Bien sumar los cuadrados de las dos partes. Pero eso es el módulo al cuadrado: falta sacarle la raíz cuadrada.' },
      ],
      porque: 'El módulo de 60 + 80i es la raíz de 3600 + 6400, que es la raíz de 10 000: 100 ohmios. Las dos partes no se suman porque van en ejes distintos.',
    },
    fuente: 'C. P. Steinmetz, «Complex Quantities and Their Use in Electrical Engineering», Congreso Internacional de Electricidad (Chicago, 1893).',
    voz: 'Esto pasa de verdad: el módulo decide cuánta corriente pasa.',
  };

  // El juego: z y su reflejo; la lectura dice cuánto miden los dos.
  const dibujoConj = v => {
    const z = [v.a, v.b], c = conj(z);
    return PL({ ventana: [-5, -5, 5, 5], cada: 2, flechas: [fl(z, 'o', 'z'), ...(v.b ? [fl(c, 'f', 'z̄')] : [])], segmentos: v.b ? [{ de: z, a: c, discontinua: true, grosor: 1.4 }] : [],
      alt: `Plano complejo: la flecha z llega a ${fz(z)} y su conjugado, reflejado en el eje real, llega a ${fz(c)}.` });
  };
  const conjIdea = {
    id: 'conjugado-modulo',
    titulo: 'Conjugado, módulo y división',
    pregunta: '¿Qué tienen en común un complejo y su reflejo, y para qué sirve multiplicarlos?',
    temas: ['Conjugado y módulo', 'Forma binómica y operaciones'],
    pieza: 'alg-complejo',
    aprendizaje: 'El conjugado refleja a z en el eje real; el módulo es su largo; z · z̄ = |z|² es real y permite dividir.',
    actividad: 'Mover la flecha z, ver su reflejo y medir el largo de las dos.',
    // Lee: el reflejo, el conjugado y el módulo. No multiplica un complejo por su conjugado (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El cerro y su reflejo', texto: 'En una mañana sin viento, el lago Titicaca refleja los cerros de la orilla. Cada punto del cerro y su reflejo quedan a la misma distancia de la orilla: uno arriba y el otro abajo.',
          pieza: 'alg-complejo', dibujo: OBJ('reflejo') },
        { titulo: 'El conjugado', texto: ['El conjugado de un complejo es su reflejo en el eje real, que hace de orilla. Se escribe con una raya encima, z̄, y solo cambia el signo de la parte imaginaria: la parte real queda igual.'],
          ecuacion: [Z, ' = 3 + 2i', SEP, cj(Z), ' = 3 − 2i'] },
        { titulo: 'El módulo', texto: ['El módulo de z es el largo de su flecha: la distancia del punto al origen. Se escribe |z|. Las dos partes son los catetos de un triángulo rectángulo y la flecha es su hipotenusa: se calcula con el teorema de Pitágoras.'],
          ecuacion: [ab('5 + 12i'), ' = √(5² + 12²) = 13'] },
        { titulo: 'Qué mirar al jugar', texto: ['Mueve ', Z, ' y mira su conjugado, del otro lado del eje real. La lectura dice cuánto mide cada flecha. Fíjate qué cambia y qué no cambia al reflejar.'] },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Mueve la flecha z. La flecha violeta es su conjugado: el reflejo de z en el eje real.',
      mision: {
        texto: 'Lleva z a un punto de módulo 5 que no esté sobre los ejes.',
        logrado: v => v.a * v.a + v.b * v.b === 25 && v.a !== 0 && v.b !== 0,
        bien: 'Listo: los catetos miden 3 y 4, y la flecha, 5. Su reflejo mide lo mismo.',
        pista: 'Busca dos catetos enteros cuya hipotenusa mida 5.',
      },
      voz: 'El reflejo mide lo mismo que z.',
      leyenda: [{ s: Z, t: 'el complejo que mueves' }, { s: MR('z̄'), t: 'su conjugado: el reflejo' }, { s: '|z|', t: 'el módulo: el largo de la flecha' }],
      controles: [
        { id: 'a', etiqueta: 'a, parte real de z', min: -4, max: 4, paso: 1, inicio: -2, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'b, parte imaginaria de z', min: -4, max: 4, paso: 1, inicio: 3, decimales: 0, color: 'c-o' },
      ],
      dibujo: v => ({ datos: dibujoConj(v).datos, estado: {} }),
      lectura: v => [Z, ` = ${fz([v.a, v.b])} y `, MR(`z̄ = ${fz([v.a, -v.b])}`), `: |z| = |z̄| = ${raiz(v.a * v.a + v.b * v.b)}`],
      arrastres: [manija(dibujoConj, 'a', 'b', 'punta-z', 'punta de la flecha z', 'c-o')],
      minimo: 3,
    },
    predice: {
      pregunta: ['Ahora se multiplican un complejo y su reflejo. Si ', Z, ' = 4 + i, ¿cuánto es z · z̄?'],
      datos: ['El conjugado de 4 + i es 4 − i', 'i² = −1'],
      voz: 'Distribuye y mira qué se cancela.',
      opciones: [
        { id: 'c', texto: '17', correcta: true },
        { id: 'menos', texto: '15', error: 'C04', siFuera: 'Bien que los términos con i se cancelan. Pero el último producto es −i², y como i² = −1, vale +1: se suma a 16, no se resta como en 16 − 1 = 15.' },
        { id: 'cuad', texto: '15 + 8i', error: 'TAL-CUADRADO', siFuera: 'Bien distribuir. Pero multiplicaste 4 + i por sí mismo: eso es z². El conjugado tiene la parte imaginaria con el otro signo, 4 − i.' },
        { id: 'raiz', texto: '√17', error: 'TAL-PIDE-OTRA', siFuera: 'Bien pensar en el largo de la flecha. Pero ese es el módulo; el producto de z por su conjugado es el módulo al cuadrado.' },
      ],
      dibujo: PL({ ventana: [-1, -2, 5, 2], flechas: [fl([4, 1], 'o', 'z'), fl([4, -1], 'f', 'z̄')] }),
      revelar: PL({ ventana: [-1, -2, 5, 2], flechas: [fl([4, 1], 'o', 'z'), fl([4, -1], 'f', 'z̄')], segmentos: [{ de: [4, 1], a: [4, -1], discontinua: true, grosor: 1.4 }] }),
      coincide: 'Coincide: los términos con i se cancelan y queda 16 + 1 = 17, un número real. Es el cuadrado del módulo de z.',
      noCoincide: 'Revisemos: (4 + i)(4 − i) = 16 − 4i + 4i − i². Los términos con i se cancelan, y −i² vale +1: queda 17.',
    },
    mira: {
      haz: ['Distribuye el producto', 'Cancela los términos con i', 'Compáralo con el módulo', 'Úsalo para dividir'],
      pieza: 'alg-complejo',
      datos: { ventana: [-1, -2, 5, 2], flechas: [fl([4, 1], 'o', 'z', { desde: 1 }), fl([4, -1], 'f', 'z̄', { desde: 1 })], segmentos: [{ de: [4, 1], a: [4, -1], discontinua: true, grosor: 1.4, desde: 1 }, { de: [0, 0], a: [4, 0], desde: 4, rotulo: '4' }, { de: [4, 0], a: [4, 1], desde: 4 }] },
      voz: 'Término por término.',
      pasos: [
        { estado: { corte: 1 }, texto: 'z = 4 + i y su conjugado, 4 − i, son reflejo uno del otro: misma parte real, parte imaginaria con el signo contrario.' },
        { estado: { corte: 2 }, texto: 'Se distribuye: salen cuatro productos.', ecuacion: ['(4 + i)(4 − i) = 16 − 4i + 4i − i²'] },
        { estado: { corte: 3 }, texto: 'Los dos términos con i son iguales y de signo contrario: se cancelan. Y −i² vale +1, porque i² = −1.', ecuacion: ['16 − i² = 16 + 1 = ', MR('17')] },
        { estado: { corte: 4 }, texto: 'Quedó la suma de los cuadrados de las dos partes: justo lo que va dentro de la raíz del módulo. El producto es el módulo al cuadrado.', ecuacion: ['|z|² = 4² + 1² = 17'] },
        { estado: { corte: 4, final: true }, texto: 'Un complejo por su conjugado siempre da un número real. Por eso, para dividir entre un complejo, se multiplica arriba y abajo por su conjugado.', ecuacion: [{ frac: ['17', '4 + i'] }, ' = ', { frac: ['17·(4 − i)', '17'] }, ' = 4 − i'] },
      ],
    },
    regla: {
      texto: 'El conjugado z̄ = a − bi es el reflejo de z en el eje real. El módulo |z| es el largo de la flecha. Su producto es un número real: z · z̄ = |z|². Para dividir dos complejos se multiplican el numerador y el denominador por el conjugado del denominador: así abajo queda un número real.',
      ecuacion: [ab(Z), ' = √(a² + b²)', SEP, Z, ' · ', cj(Z), ' = a² + b²', SEP, '(4 + i)(4 − i) = 16 + 1 = ', MR('17'), SEP, { frac: [Z, Wt] }, ' = ', { frac: [[Z, ' · ', cj(Wt)], ['|w|²']] }],
      condicion: 'el denominador no es 0. Conjugar cambia solo el signo de la parte imaginaria; si se cambian los dos signos sale −z, el opuesto, que es otra flecha.',
      voz: 'Un complejo por su reflejo da un número real.',
      dibujo: PL({ ventana: [-1, -2, 5, 2], flechas: [fl([4, 1], 'o', 'z'), fl([4, -1], 'f', 'z̄')], segmentos: [{ de: [4, 1], a: [4, -1], discontinua: true, grosor: 1.4 }] }),
    },
    mundo: MUNDO_3,
    resuelve: { pieza: 'alg-complejo', generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: 'alg-complejo', voz: 'Mira qué piden: el reflejo, el largo o un cociente.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: forma polar, largo y ángulo (la pantalla de un radar) ----------
  // Objeto: el radar (Lee). Cambia: el módulo y el argumento de w. · Permanece: z = 2 cis 30°. · Progresa: z · w, con
  // los módulos multiplicados y los argumentos sumados. · Se reserva: la división (la predicción). · Debe verse: en
  // polar, multiplicar es estirar y girar.
  // Errores: C12 (toma el ángulo del triángulo sin mirar el cuadrante) · C15/TAL-MOD-SUMA (suma o resta los módulos) ·
  // C20 (deja el ángulo de z) · TAL-ANG-RESTA / TAL-ANG-SUMA (opera los ángulos al revés) · TAL-ANG-DIVIDE (divide los
  // ángulos) · TAL-SEN-COS (cambia seno y coseno) · TAL-SIN-R (olvida el módulo) · TAL-K-REAL (el módulo solo en la parte
  // real) · TAL-SIGNO · TAL-CUADRANTE · TAL-SIN-RAIZ · TAL-ANG-TAMANO. Hipótesis.
  const NOTABLES = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330];
  const figPolar = (r, g, rot = 'z') => PL({ ventana: vent([xy(r, g)]), numeros: false, flechas: [fl(xy(r, g).map(limpio), 'o', rot)], arcos: [{ de: 0, a: g, color: 'h', rotulo: G(g), radio: 18 }] });
  function casoABinomica(r) {
    const g = r.uno(NOTABLES), m = r.uno([2, 4, 6]), c = cosX(g), s = senX(g), R = Rz(m);
    return {
      pregunta: ['Escribe en forma binómica el complejo ', Z, `${ig(cis(m, g))}. ¿Cuál es?`],
      datos: [DD.polar, DD.partesPolar, `cos ${G(g)} = ${rzTxt(c)} ; sen ${G(g)} = ${rzTxt(s)}`],
      opciones: distintas([
        { id: 'c', texto: binX(m, g), correcta: true },
        { id: 'sc', texto: fcx(rzMul(R, s), rzMul(R, c)), error: 'TAL-SEN-COS', siFuera: 'Bien multiplicar por el módulo. Pero el coseno va con la parte real, la que se mide a lo ancho, y el seno con la imaginaria: los cambiaste.' },
        { id: 'sinr', texto: fcx(c, s), error: 'TAL-SIN-R', siFuera: `Bien el coseno y el seno. Pero falta el módulo: las dos partes se multiplican por ${f(m)}, el largo de la flecha.` },
        { id: 'signo', texto: fcx(rzMul(R, c), rzNeg(rzMul(R, s))), error: 'TAL-SIGNO', siFuera: `Bien los dos tamaños. Pero revisa el signo de la parte imaginaria: sen ${G(g)} es ${s.p < 0 ? 'negativo' : 'positivo'}.` },
        { id: 'real', texto: fcx(rzMul(R, c), s), error: 'TAL-K-REAL', siFuera: `Bien la parte real. Pero el módulo multiplica también al seno: la parte imaginaria es ${f(m)} · sen ${G(g)}.` },
      ]),
      solucion: { texto: 'La parte real es el módulo por el coseno del argumento, y la parte imaginaria, el módulo por el seno.',
        ecuacion: [`a = ${f(m)} · cos ${G(g)} = ${rzTxt(rzMul(R, c))}`, SEP, `b = ${f(m)} · sen ${G(g)} = ${rzTxt(rzMul(R, s))}`, SEP, `z = ${binX(m, g)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden las dos partes de z, la real y la imaginaria. El dato es su forma polar.' },
        { tipo: 'datos', texto: `El módulo es ${f(m)}: el largo de la flecha. El argumento es ${G(g)}: el ángulo desde el eje real positivo.` },
        { tipo: 'regla', texto: 'La flecha es la hipotenusa de un triángulo. Lo que avanza a lo ancho es el módulo por el coseno del ángulo; lo que sube o baja, el módulo por el seno.' },
        { tipo: 'cuentas', texto: 'Con los valores de los datos, que ya traen su signo:', ecuacion: [`a = ${f(m)} · cos ${G(g)} = ${rzTxt(rzMul(R, c))}`, SEP, `b = ${f(m)} · sen ${G(g)} = ${rzTxt(rzMul(R, s))}`] },
        { tipo: 'sentido', texto: `Con ${G(g)}, la flecha apunta al ${['primer', 'segundo', 'tercer', 'cuarto'][Math.floor(g / 90)]} cuadrante: por eso la parte real es ${c.p < 0 ? 'negativa' : 'positiva'} y la imaginaria, ${s.p < 0 ? 'negativa' : 'positiva'}.`, ecuacion: [Z, ' = ', MR(binX(m, g))] },
      ],
      dibujo: figPolar(m, g),
      respuesta: [Z, ' = ', MR(binX(m, g))],
      _v: { tipo: 'aBinomica', m, g },
    };
  }
  function casoOperar(r) {
    const div = r() < 0.5, t1 = 15 * r.ent(2, 22), t2 = 15 * r.ent(1, 10), r2 = r.ent(2, 3), k = r.ent(2, 4), r1 = div ? r2 * k : r.ent(2, 5);
    if (t1 === t2 || t1 % 90 === 0 && t2 % 90 === 0) return null;
    const R = div ? k : r1 * r2, T0 = div ? t1 - t2 : t1 + t2, T = red(T0), op = div ? '÷' : '·';
    const ops = div ? [
      { id: 'mod', texto: cis(r1 - r2, T), error: 'C15', siFuera: `Bien restar los argumentos. Pero los módulos se dividen, no se restan: ${f(r1)} ÷ ${f(r2)} = ${f(R)}.` },
      { id: 'ang', texto: cis(R, red(t1 + t2)), error: 'TAL-ANG-SUMA', siFuera: `Bien dividir los módulos. Pero al dividir se deshace el giro de w: su argumento se resta, ${G(t1)} − ${G(t2)}, no se suma.` },
      { id: 'z', texto: cis(R, t1), error: 'C20', siFuera: `Bien dividir los módulos. Pero el ángulo también cambia: dividir entre w gira la flecha ${G(t2)} hacia atrás.` },
    ] : [
      { id: 'mod', texto: cis(r1 + r2, T), error: 'C15', siFuera: `Bien sumar los argumentos. Pero los módulos se multiplican, no se suman: ${f(r1)} · ${f(r2)} = ${f(R)}.` },
      { id: 'ang', texto: cis(R, red(t1 - t2)), error: 'TAL-ANG-RESTA', siFuera: `Bien multiplicar los módulos. Pero al multiplicar los giros se acumulan: los argumentos se suman, ${G(t1)} + ${G(t2)}, no se restan.` },
      { id: 'z', texto: cis(R, t1), error: 'C20', siFuera: `Bien multiplicar los módulos. Pero el ángulo también cambia: multiplicar por w gira la flecha ${G(t2)} más.` },
    ];
    const vuelta = T0 !== T;
    return {
      pregunta: ['Si ', Z, `${ig(cis(r1, t1))} y `, Wt, `${ig(cis(r2, t2))}, ¿cuánto es `, Z, ` ${op} `, Wt, ', con el argumento entre 0° y 360°?'],
      datos: [DD.polar, div ? DD.divPolar : DD.prodPolar, 'Un argumento negativo, o de 360° o más, se lleva a ese tramo sumando o restando 360°'],
      opciones: distintas([{ id: 'c', texto: cis(R, T), correcta: true }, ...ops]),
      solucion: { texto: div ? 'Al dividir, los módulos se dividen y los argumentos se restan.' : 'Al multiplicar, los módulos se multiplican y los argumentos se suman.',
        ecuacion: [`módulo: ${f(r1)} ${op} ${f(r2)} = ${f(R)}`, SEP, `argumento: ${G(t1)} ${div ? '−' : '+'} ${G(t2)} = ${G(T0)}`, ...(vuelta ? [SEP, `${G(T0)} ${T0 < 0 ? '+' : '−'} 360° = ${G(T)}`] : [])] },
      pasos: [
        { tipo: 'pide', texto: `Piden ${div ? 'el cociente' : 'el producto'} de dos complejos dados en forma polar, también en forma polar.` },
        { tipo: 'datos', texto: `z tiene módulo ${f(r1)} y argumento ${G(t1)}. w tiene módulo ${f(r2)} y argumento ${G(t2)}.` },
        { tipo: 'regla', texto: div ? 'Dividir entre w deshace lo que hace multiplicar por w: encoge la flecha y la gira hacia atrás. Por eso los módulos se dividen y los argumentos se restan.' : 'Multiplicar por w estira la flecha de z tantas veces como mide w, y la gira el ángulo de w. Por eso los módulos se multiplican y los argumentos se suman.' },
        { tipo: 'cuentas', texto: 'Cada cosa por su lado: primero los módulos, después los argumentos.', ecuacion: [`${f(r1)} ${op} ${f(r2)} = ${f(R)}`, SEP, `${G(t1)} ${div ? '−' : '+'} ${G(t2)} = ${G(T0)}`] },
        ...(vuelta ? [{ tipo: 'cuentas', texto: `${G(T0)} no está entre 0° y 360°. ${T0 < 0 ? 'Sumar' : 'Restar'} una vuelta entera deja la flecha en el mismo lugar.`, ecuacion: [`${G(T0)} ${T0 < 0 ? '+' : '−'} 360° = ${G(T)}`] }] : []),
        { tipo: 'sentido', texto: `El resultado mide ${f(R)} y apunta a ${G(T)}.`, ecuacion: [Z, ` ${op} `, Wt, ' = ', MR(cis(R, T))] },
      ],
      respuesta: [Z, ` ${op} `, Wt, ' = ', MR(cis(R, T))],
      _v: { tipo: 'operar', div, r1, t1, r2, t2 },
    };
  }
  function casoAPolar(r) {
    const g = r.uno(NOTABLES.filter(x => x > 90)), fam45 = g % 90 === 45, k = r.ent(1, 3), m = fam45 ? Rz(k, 1, 2) : Rz(2 * k);
    const ref = Math.min(g % 180, 180 - (g % 180)), bin = binX(m, g), mTxt = rzTxt(m), cuad = Math.floor(g / 90);
    const a = rzMul(m, cosX(g)), b = rzMul(m, senX(g)), n2 = Math.round(rzVal(m) ** 2);
    return {
      pregunta: ['Escribe en forma polar el complejo ', Z, `${ig(bin)}, con el argumento entre 0° y 360°. ¿Cuál es?`],
      datos: [DD.polar, DD.mod, DD.cuadrante, fam45 ? 'Si los dos catetos de un triángulo rectángulo son iguales, sus ángulos agudos miden 45°' : 'Si los catetos están como 1 y √3, sus ángulos opuestos miden 30° y 60°'],
      opciones: distintas([
        { id: 'c', texto: cis(m, g), correcta: true },
        { id: 'ref', texto: cis(m, ref), error: 'C12', siFuera: `Bien el módulo y el ángulo del triángulo, ${G(ref)}. Pero ese ángulo está en el primer cuadrante, y el punto está en el ${['', 'segundo', 'tercer', 'cuarto'][cuad]}: mira los signos de las dos partes.` },
        { id: 'cuad', texto: cis(m, 360 - g), error: 'TAL-CUADRANTE', siFuera: `Bien el módulo. Pero ${G(360 - g)} apunta a un punto con la parte imaginaria ${b.p < 0 ? 'positiva' : 'negativa'}, y aquí es ${b.p < 0 ? 'negativa' : 'positiva'}.` },
        { id: 'sin', texto: cis(n2, g), error: 'TAL-SIN-RAIZ', siFuera: `Bien el argumento. Pero ${f(n2)} es la suma de los cuadrados de las partes: al módulo le falta la raíz cuadrada.` },
      ]),
      _libre: true,
      solucion: { texto: 'El módulo sale con Pitágoras. El argumento sale del triángulo y del cuadrante donde está el punto.',
        ecuacion: [`r = √${n2}${mTxt === `√${n2}` ? '' : ` = ${mTxt}`}`, SEP, `ángulo del triángulo: ${G(ref)}`, SEP, `${['primer', 'segundo', 'tercer', 'cuarto'][cuad]} cuadrante: θ = ${cuad === 1 ? `180° − ${G(ref)}` : cuad === 2 ? `180° + ${G(ref)}` : `360° − ${G(ref)}`} = ${G(g)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el módulo y el argumento de z: su largo y su ángulo desde el eje real positivo.' },
        { tipo: 'datos', texto: `La parte real es ${rzTxt(a)} y la imaginaria, ${rzTxt(b)}. Por sus signos, el punto está en el ${['primer', 'segundo', 'tercer', 'cuarto'][cuad]} cuadrante.` },
        { tipo: 'cuentas', texto: 'El módulo, con Pitágoras. Los cuadrados son positivos.', ecuacion: [`r² = ${f(Math.round(rzVal(a) ** 2))} + ${f(Math.round(rzVal(b) ** 2))} = ${f(n2)}`, SEP, `r = ${mTxt}`] },
        { tipo: 'regla', texto: `Sin los signos, las partes son los catetos de un triángulo ${fam45 ? 'de catetos iguales' : 'con catetos como 1 y √3'}: su ángulo con el eje real mide ${G(ref)}. Ese es el ángulo del triángulo, no todavía el argumento.` },
        { tipo: 'cuentas', texto: `En el ${['primer', 'segundo', 'tercer', 'cuarto'][cuad]} cuadrante, el argumento se cuenta desde el eje real positivo hasta la flecha.`, ecuacion: [`θ = ${cuad === 1 ? `180° − ${G(ref)}` : cuad === 2 ? `180° + ${G(ref)}` : `360° − ${G(ref)}`} = ${G(g)}`] },
        { tipo: 'sentido', texto: `Con ${G(ref)} la flecha apuntaría al primer cuadrante, donde las dos partes son positivas. El cuadrante decide.`, ecuacion: [Z, ' = ', MR(cis(m, g))] },
      ],
      dibujo: PL({ ventana: vent([xy(rzVal(m), g)]), numeros: false, flechas: [fl(xy(rzVal(m), g).map(limpio), 'o', 'z')] }),
      respuesta: [Z, ' = ', MR(cis(m, g))],
      _v: { tipo: 'aPolar', g, k, fam45 },
    };
  }
  const TIPOS4 = [casoABinomica, casoOperar, casoAPolar];

  // Ejemplos de la idea 4. Cuentas rehechas aparte. Correctas de nivel 3 en las posiciones B, D, A, E, C.
  const R3I = `√3${NB}i`;
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'De polar a binómica',
      enunciado: ['Escribe en forma binómica ', Z, ` = 4${NB}cis${NB}60°.`], datos: [DD.polar, DD.partesPolar, 'cos 60° = 1/2 ; sen 60° = √3/2'],
      figura: figPolar(4, 60),
      solucion: [{ texto: 'El módulo por el coseno y por el seno:', ecuacion: ['a = 4·(1/2) = 2', SEP, 'b = 4·(√3/2) = 2√3'] }],
      respuesta: [Z, ' = ', MR(`2 + 2${R3I}`)] },
    { nivel: 1, titulo: 'Un argumento de 90°',
      enunciado: ['Escribe en forma binómica ', Z, ` = 3${NB}cis${NB}90°.`], datos: [DD.polar, DD.partesPolar, 'cos 90° = 0 ; sen 90° = 1'],
      solucion: [{ texto: 'Con 90°, la flecha apunta hacia arriba: no tiene parte real.', ecuacion: ['a = 3·0 = 0', SEP, 'b = 3·1 = 3'] }],
      respuesta: [Z, ' = ', MR('3i')] },
    { nivel: 1, titulo: 'Leer módulo y argumento',
      enunciado: ['¿Cuáles son el módulo y el argumento de ', Z, ' = −5?'], datos: [DD.polar, DD.cuadrante],
      figura: PL({ ventana: [-6, -2, 2, 2], cada: 2, flechas: [fl([-5, 0], 'o', 'z')] }),
      solucion: [{ texto: 'La flecha mide 5 y apunta a la izquierda: media vuelta desde el eje real positivo. El módulo nunca es negativo; el signo lo pone el ángulo.' }],
      respuesta: [Z, ' = ', MR(`5${NB}cis${NB}180°`)] },
    { nivel: 1, titulo: 'Un producto en polar',
      enunciado: [`¿Cuánto es (2${NB}cis${NB}20°) · (3${NB}cis${NB}40°)?`], datos: [DD.polar, DD.prodPolar],
      solucion: [{ texto: 'Los módulos se multiplican y los argumentos se suman:', ecuacion: ['2 · 3 = 6', SEP, '20° + 40° = 60°'] }],
      respuesta: [MR(`6${NB}cis${NB}60°`)] },
    { nivel: 1, titulo: 'Un cociente en polar',
      enunciado: [`¿Cuánto es (8${NB}cis${NB}100°) ÷ (2${NB}cis${NB}40°)?`], datos: [DD.polar, DD.divPolar],
      solucion: [{ texto: 'Los módulos se dividen y los argumentos se restan:', ecuacion: ['8 ÷ 2 = 4', SEP, '100° − 40° = 60°'] }],
      respuesta: [MR(`4${NB}cis${NB}60°`)] },
    { nivel: 2, titulo: 'De binómica a polar',
      enunciado: ['Escribe en forma polar ', Z, ' = 1 + i.'], datos: [DD.polar, DD.mod, 'Si los dos catetos de un triángulo rectángulo son iguales, sus ángulos agudos miden 45°'],
      solucion: [{ texto: 'El módulo, con Pitágoras:', ecuacion: ['r = √(1² + 1²) = √2'] },
        { texto: 'Las dos partes son iguales y positivas: la flecha va por la mitad del primer cuadrante, a 45°.' }],
      respuesta: [Z, ' = ', MR(`√2${NB}cis${NB}45°`)] },
    { nivel: 2, titulo: 'Un argumento del segundo cuadrante',
      enunciado: ['Escribe en forma binómica ', Z, `${ig('2 cis 135°')}.`], datos: [DD.polar, DD.partesPolar, 'cos 135° = −√2/2 ; sen 135° = √2/2'],
      figura: figPolar(2, 135),
      solucion: [{ texto: 'El coseno es negativo: la flecha va hacia la izquierda.', ecuacion: ['a = 2·(−√2/2) = −√2', SEP, 'b = 2·(√2/2) = √2'] }],
      respuesta: [Z, ' = ', MR(`−√2 + √2${NB}i`)] },
    { nivel: 2, titulo: 'Un producto que da la vuelta',
      enunciado: [`¿Cuánto es (4${NB}cis${NB}200°) · (2${NB}cis${NB}250°), en forma binómica?`], datos: [DD.polar, DD.prodPolar, DD.vuelta, 'cos 90° = 0 ; sen 90° = 1'],
      solucion: [{ texto: 'Módulos multiplicados, argumentos sumados:', ecuacion: ['4 · 2 = 8', SEP, '200° + 250° = 450°'] },
        { texto: '450° es una vuelta entera y 90° más: la flecha apunta hacia arriba.', ecuacion: ['450° − 360° = 90°'] }],
      respuesta: [MR('8i')] },
    { nivel: 2, titulo: 'Un cociente con ángulo negativo',
      enunciado: [`¿Cuánto es (6${NB}cis${NB}30°) ÷ (3${NB}cis${NB}120°), en forma binómica?`], datos: [DD.polar, DD.divPolar, 'Un argumento negativo se lleva entre 0° y 360° sumando 360°', 'cos 270° = 0 ; sen 270° = −1'],
      solucion: [{ texto: 'Módulos divididos, argumentos restados:', ecuacion: ['6 ÷ 3 = 2', SEP, '30° − 120° = −90°'] },
        { texto: 'Girar 90° hacia atrás deja la flecha en 270°, apuntando hacia abajo.', ecuacion: ['−90° + 360° = 270°'] }],
      respuesta: [MR('−2i')] },
    { nivel: 2, titulo: 'La forma exponencial',
      enunciado: ['El complejo ', Z, ' = 3·eⁱᶿ, con θ = π/2 rad, está en forma exponencial. Escríbelo en forma binómica.'],
      datos: ['Forma exponencial: r·eⁱᶿ = r cis θ, con θ en radianes', 'π rad = 180°', 'cos 90° = 0 ; sen 90° = 1'],
      solucion: [{ texto: 'Primero el ángulo, de radianes a grados: π/2 rad es la mitad de 180°, o sea 90°.' },
        { texto: 'Entonces z es 3 cis 90°: una flecha de largo 3 que apunta hacia arriba.' }],
      respuesta: [Z, ' = ', MR('3i')] },
    { nivel: 3, titulo: 'El cuadrante decide',
      enunciado: ['¿Cuál es la forma polar de ', Z, ` = −1 + ${R3I}, con el argumento entre 0° y 360°?`],
      alternativas: [`2${NB}cis${NB}60°`, `2${NB}cis${NB}120°`, `2${NB}cis${NB}300°`, `4${NB}cis${NB}120°`, `√3${NB}cis${NB}150°`],
      datos: [DD.polar, DD.mod, DD.cuadrante, 'Si los catetos están como 1 y √3, sus ángulos opuestos miden 30° y 60°'],
      figura: PL({ ventana: [-3, -1, 3, 3], numeros: false, flechas: [fl([-1, Math.sqrt(3)], 'o', 'z')] }),
      solucion: [
        { texto: 'El módulo:', ecuacion: ['r = √(1 + 3) = 2'] },
        { texto: 'El cateto √3 es el vertical: el ángulo del triángulo con el eje real mide 60°. En el segundo cuadrante:', ecuacion: ['θ = 180° − 60° = 120°'] },
        { texto: '60° no mira el cuadrante, y 300° lo pone abajo. El de módulo 4 no saca la raíz. El de 150° cambia los catetos y toma √3 como módulo.' },
      ],
      respuesta: [Z, ' = ', MR(`2${NB}cis${NB}120°`)] },
    { nivel: 3, titulo: 'Un producto en binómica',
      enunciado: ['Si ', Z, ` = 4${NB}cis${NB}75° y `, Wt, ` = 2${NB}cis${NB}15°, ¿cuánto es `, Z, ' · ', Wt, ' en forma binómica?'],
      alternativas: ['8', '6i', `4 + 4${R3I}`, '8i', '2i'],
      datos: [DD.polar, DD.prodPolar, 'cos 90° = 0 ; sen 90° = 1', 'cos 60° = 1/2 ; sen 60° = √3/2'],
      solucion: [
        { texto: 'En polar:', ecuacion: ['4 · 2 = 8', SEP, '75° + 15° = 90°'] },
        { texto: 'Con 90°, la flecha de largo 8 apunta hacia arriba: no tiene parte real.' },
        { texto: `8 toma la flecha sobre el eje real. 6i suma los módulos. 4 + 4${R3I} resta los ángulos: 8 cis 60°. 2i divide los módulos.` },
      ],
      respuesta: [Z, ' · ', Wt, ' = ', MR('8i')] },
    { nivel: 3, titulo: 'De exponencial a binómica',
      enunciado: ['¿Cuál es la forma binómica de ', Z, ' = 2·eⁱᶿ, con θ = π/3 rad?'],
      alternativas: [`1 + ${R3I}`, '√3 + i', `2 + 2${R3I}`, `1 − ${R3I}`, '2i'],
      datos: ['Forma exponencial: r·eⁱᶿ = r cis θ, con θ en radianes', 'π rad = 180°', DD.partesPolar, 'cos 60° = 1/2 ; sen 60° = √3/2'],
      solucion: [
        { texto: 'π/3 rad es la tercera parte de 180°: 60°. Entonces z = 2 cis 60°:', ecuacion: ['a = 2·(1/2) = 1', SEP, 'b = 2·(√3/2) = √3'] },
        { texto: `√3 + i cambia seno y coseno. 2 + 2${R3I} multiplica por 2 dos veces. 1 − ${R3I} cambia el signo del seno. 2i toma el ángulo como 90°.` },
      ],
      respuesta: [Z, ' = ', MR(`1 + ${R3I}`)] },
    { nivel: 3, titulo: 'Tres complejos en polar',
      enunciado: ['Si ', Z, `${ig('6 cis 80°')}, `, Wt, `${ig('2 cis 70°')} y u${ig('3 cis 30°')}, ¿cuánto es (`, Z, ' · ', Wt, ') ÷ u, en forma binómica?'],
      alternativas: ['−4', `−2 − 2${R3I}`, `2 + 2${R3I}`, `−6 + 6${R3I}`, `−2 + 2${R3I}`],
      datos: [DD.prodPolar, DD.divPolar, DD.partesPolar, 'cos 120° = −1/2 ; sen 120° = √3/2', 'cos 180° = −1 ; sen 180° = 0', 'u es un tercer complejo'],
      solucion: [
        { texto: 'Módulos y argumentos, cada uno por su lado:', ecuacion: ['6 · 2 ÷ 3 = 4', SEP, '80° + 70° − 30° = 120°'] },
        { texto: 'En binómica:', ecuacion: ['a = 4·(−1/2) = −2', SEP, 'b = 4·(√3/2) = 2√3'] },
        { texto: `−4 suma los tres ángulos: 4 cis 180° = −4. −2 − 2${R3I} y 2 + 2${R3I} fallan en un signo. −6 + 6${R3I} no divide el módulo entre 3: es 12 cis 120°.` },
      ],
      respuesta: [MR(`−2 + 2${R3I}`)] },
    { nivel: 3, titulo: 'Un punto del cuarto cuadrante',
      enunciado: ['¿Cuál es la forma polar de ', Z, ' = 1 − i, con el argumento entre 0° y 360°?'],
      alternativas: [`√2${NB}cis${NB}45°`, `2${NB}cis${NB}315°`, `√2${NB}cis${NB}315°`, `√2${NB}cis${NB}135°`, `√2${NB}cis${NB}225°`],
      datos: [DD.polar, DD.mod, DD.cuadrante, 'Si los dos catetos de un triángulo rectángulo son iguales, sus ángulos agudos miden 45°'],
      solucion: [
        { texto: 'El módulo:', ecuacion: ['r = √(1² + (−1)²) = √2'] },
        { texto: 'Parte real positiva e imaginaria negativa: cuarto cuadrante.', ecuacion: ['θ = 360° − 45° = 315°'] },
        { texto: '45° no mira el cuadrante. 135° y 225° tienen la parte real negativa. El de módulo 2 no saca la raíz.' },
      ],
      respuesta: [Z, ' = ', MR(`√2${NB}cis${NB}315°`)] },
  ];

  // «En el mundo» de la idea 4. J. W. Cooley y J. W. Tukey, «An algorithm for the machine calculation of complex Fourier
  // series», Mathematics of Computation 19 (1965): la transformada rápida de Fourier. Cada componente de frecuencia es un
  // complejo; su módulo es la amplitud (lo que dibujan las barras de un analizador de espectro) y su argumento, la fase.
  const MUNDO_4 = {
    hecho: 'Las barras del reproductor de música son módulos',
    parrafos: [
      'Las barras que suben y bajan en un reproductor de música no se dibujan a ojo. El programa toma un pedacito del sonido, lo descompone en notas puras y de cada nota obtiene un número complejo. La receta para hacer esa cuenta muy rápido la publicaron Cooley y Tukey en 1965, y hoy está en todos los celulares.',
      'De cada uno de esos complejos lo que importa es su forma polar. El módulo dice qué tan fuerte suena la nota: es la altura de su barra. El argumento dice en qué punto de su vaivén empieza la onda de esa nota.',
    ],
    pregunta: {
      texto: 'De dos notas salieron los complejos 3 cis 20° y 2 cis 300°. ¿Cuál de las dos suena más fuerte?',
      opciones: [
        { id: 'c', texto: 'La de 3 cis 20°', correcta: true },
        { id: 'ang', texto: 'La de 2 cis 300°', error: 'TAL-ANG-TAMANO', siFuera: 'Bien mirar los dos números de cada nota. Pero 300° es el argumento: dice hacia dónde apunta la flecha, no cuánto mide. Lo fuerte lo da el módulo.' },
        { id: 'igual', texto: 'Las dos suenan igual', error: 'C10', siFuera: 'Bien pensar que el ángulo no cambia la fuerza. Pero los módulos son distintos, 3 y 2: una flecha es más larga que la otra.' },
      ],
      porque: 'Lo fuerte de cada nota es el módulo de su complejo, el largo de la flecha: 3 es mayor que 2. El argumento solo dice hacia dónde apunta.',
    },
    fuente: 'J. W. Cooley y J. W. Tukey, Mathematics of Computation 19 (1965): el algoritmo de la transformada rápida de Fourier.',
    voz: 'Esto pasa de verdad: cada barra es un módulo.',
  };

  // El juego: z = 2 cis 30° fijo; w con su módulo y su argumento; la flecha violeta es z · w.
  const Z4 = [2, 30];
  const dibujoPolar = v => {
    const R = Z4[0] * v.r, T = Z4[1] + v.t;
    return PL({ ventana: [-4.5, -2.5, 4.5, 4.5], flechas: [fl(xy(...Z4).map(limpio), 'o', 'z'), fl(xy(v.r, v.t).map(limpio), 'i', 'w'), fl(xy(R, T).map(limpio), 'f', 'z · w')],
      arcos: [{ de: 0, a: T, color: 'h', rotulo: G(T), radio: 24 }],
      alt: `Plano complejo: z mide 2 con ángulo 30°, w mide ${f(v.r)} con ángulo ${G(v.t)}, y z · w mide ${f(R)} con ángulo ${G(T)}.` });
  };
  const polar = {
    id: 'polar',
    titulo: 'Forma polar: largo y ángulo',
    pregunta: '¿Qué pasa con el largo y con el ángulo cuando se multiplican dos complejos?',
    temas: ['Forma polar y exponencial'],
    pieza: 'alg-complejo',
    aprendizaje: 'Un complejo se da con su módulo y su argumento: z = r cis θ. Al multiplicar, los módulos se multiplican y los argumentos se suman.',
    actividad: 'Cambiar el largo y el ángulo de w y mirar el producto z · w.',
    // Lee: el radar, módulo y argumento, y el paso a binómica. No divide (la Predice) ni dice la regla del producto.
    lee: {
      tarjetas: [
        { titulo: 'La pantalla del radar', texto: 'En la torre de control del aeropuerto de Juliaca, el radar ubica cada avión con dos datos: a qué distancia está y en qué dirección, medida como un ángulo desde el este.',
          pieza: 'alg-complejo', dibujo: OBJ('radar') },
        { titulo: 'Módulo y argumento', texto: ['Un complejo también se puede dar así. Su módulo, r, es la distancia al origen. Su argumento, θ, es el ángulo de la flecha con el eje real positivo, en sentido antihorario, de 0° a 360°. Escribirlo como a + bi es la forma binómica; darlo con r y θ, la forma polar.'],
          pieza: 'alg-complejo', dibujo: figPolar(2, 30) },
        { titulo: 'De polar a binómica', texto: ['Las dos partes salen del triángulo que forma la flecha: la parte real es r por el coseno de θ, y la imaginaria, r por el seno. Como esa escritura es larga, cos θ + i sen θ se abrevia cis θ.'],
          ecuacion: [Z, ' = r(cos ', TH, ' + i sen ', TH, ') = r cis ', TH, SEP, '2 cis 30° = √3 + i'] },
        { titulo: 'Qué mirar al jugar', texto: ['En el juego, ', Z, ' es fijo: mide 2 y su ángulo es 30°. Tú cambias el módulo y el argumento de ', Wt, '. La flecha violeta es z · w. Mira en la lectura qué pasa con los largos y qué pasa con los ángulos.'] },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'z mide 2 y su ángulo es 30°. Cambia el módulo y el argumento de w, y mira el producto z · w.',
      mision: {
        texto: 'Haz que z · w sea 4i: módulo 4 y ángulo 90°.',
        logrado: v => Math.abs(Z4[0] * v.r - 4) < 1e-9 && v.t === 60,
        bien: 'Listo: w mide 2 y su ángulo es 60°. Largos multiplicados, giros sumados.',
        pista: 'Piensa por cuánto hay que multiplicar 2 y cuánto le falta girar a 30°.',
      },
      voz: 'Mira los largos por un lado y los ángulos por otro.',
      leyenda: [{ s: Z, t: 'fijo: módulo 2, ángulo 30°' }, { s: Wt, t: 'el complejo que cambias' }, { s: MR('z · w'), t: 'el producto' }, { s: MA('°'), t: 'el ángulo del producto' }],
      controles: [
        { id: 'r', etiqueta: 'módulo de w', min: 0.5, max: 2, paso: 0.5, inicio: 1, decimales: 1, color: 'c-i' },
        { id: 't', etiqueta: 'argumento de w', min: 0, max: 180, paso: 15, inicio: 45, unidad: '°', decimales: 0, color: 'c-i' },
      ],
      dibujo: v => ({ datos: dibujoPolar(v).datos, estado: {} }),
      lectura: v => [Z, ' · ', Wt, `: módulo 2 · ${f(v.r)} = ${f(2 * v.r)}; ángulo 30° + ${G(v.t)} = `, MA(G(30 + v.t))],
      minimo: 3,
    },
    predice: {
      pregunta: ['Ahora una división. ', Z, ' tiene módulo 6 y argumento 150°; ', Wt, ', módulo 2 y argumento 30°. ¿Cuánto es ', Z, ' ÷ ', Wt, '?'],
      datos: ['z ÷ w es el número que, multiplicado por w, da z', '6 cis 150° quiere decir módulo 6 y argumento 150°'],
      voz: '¿Qué número, por w, da z?',
      opciones: [
        { id: 'c', texto: cis(3, 120), correcta: true },
        { id: 'mod', texto: cis(4, 120), error: 'C15', siFuera: 'Bien restar los ángulos. Pero el largo no sale de una resta, 6 − 2 = 4: hace falta un número que, multiplicado por 2, dé 6.' },
        { id: 'ang', texto: cis(3, 5), error: 'TAL-ANG-DIVIDE', siFuera: 'Bien dividir los módulos. Pero los ángulos no se dividen, como en 150 ÷ 30 = 5: se sumaban al multiplicar, y hace falta un ángulo que, sumado a 30°, dé 150°.' },
        { id: 'suma', texto: cis(3, 180), error: 'TAL-ANG-SUMA', siFuera: 'Bien dividir los módulos. Pero sumar los ángulos, 150° + 30° = 180°, es lo que hace el producto; dividir lo deshace, y el giro va hacia atrás.' },
      ],
      dibujo: PL({ ventana: [-7, -2, 3, 5], numeros: false, flechas: [fl(xy(6, 150).map(limpio), 'o', 'z'), fl(xy(2, 30).map(limpio), 'i', 'w')] }),
      revelar: PL({ ventana: [-7, -2, 3, 5], numeros: false, flechas: [fl(xy(6, 150).map(limpio), 'o', 'z'), fl(xy(2, 30).map(limpio), 'i', 'w'), fl(xy(3, 120).map(limpio), 'f', 'z ÷ w')] }),
      coincide: 'Coincide: 3 por 2 da 6, y 120° más 30° da 150°. Al dividir, los módulos se dividen y los ángulos se restan.',
      noCoincide: 'Revisemos: se busca un número que por w dé z. Su módulo, por 2, da 6: es 3. Su ángulo, más 30°, da 150°: es 120°.',
    },
    mira: {
      haz: ['Busca el módulo', 'Busca el ángulo', 'Dibuja el cociente', 'Comprueba al revés'],
      pieza: 'alg-complejo',
      datos: { ventana: [-7, -2, 3, 5], numeros: false, flechas: [fl(xy(6, 150).map(limpio), 'o', 'z', { desde: 1 }), fl(xy(2, 30).map(limpio), 'i', 'w', { desde: 1 }), fl(xy(3, 120).map(limpio), 'f', 'z ÷ w', { desde: 4 })] },
      voz: 'Dividir es deshacer un producto.',
      pasos: [
        { estado: { corte: 1 }, texto: 'z mide 6 y apunta a 150°. w mide 2 y apunta a 30°. Se busca un número que, multiplicado por w, dé z.' },
        { estado: { corte: 2 }, texto: 'Al multiplicar, los módulos se multiplican. El módulo buscado, por 2, tiene que dar 6.', ecuacion: ['6 ÷ 2 = 3'] },
        { estado: { corte: 3 }, texto: 'Al multiplicar, los argumentos se suman. El ángulo buscado, más 30°, tiene que dar 150°.', ecuacion: ['150° − 30° = 120°'] },
        { estado: { corte: 4 }, texto: 'El cociente mide 3 y apunta a 120°.', ecuacion: [Z, ' ÷ ', Wt, ' = ', MR(cis(3, 120))] },
        { estado: { corte: 4, final: true }, texto: 'Se comprueba al revés: 3 por 2 es 6, y 120° más 30° es 150°. Dividir encoge la flecha y la gira hacia atrás.' },
      ],
    },
    regla: {
      texto: 'Todo complejo distinto de 0 se puede dar con su módulo r y su argumento θ: es la forma polar, z = r cis θ. Al multiplicar, los módulos se multiplican y los argumentos se suman; al dividir, se dividen y se restan. La forma exponencial, r·eⁱᶿ, dice lo mismo con θ en radianes, otra unidad: π rad = 180°.',
      ecuacion: ['r cis ', TH, ' = r(cos ', TH, ' + i sen ', TH, ')', SEP, 'a = r cos ', TH, ' ; b = r sen ', TH, SEP, Z, `${ig('6 cis 150°')} ; `, Wt, `${ig('2 cis 30°')}`, SEP, Z, ' ÷ ', Wt, ' = ', MR(cis(3, 120))],
      condicion: 'el complejo no es 0, que no tiene argumento. El argumento se elige según el cuadrante del punto: si solo se mira el triángulo, sale un ángulo del primer cuadrante, que puede ser otro número.',
      voz: 'Al dividir, los largos se dividen y los ángulos se restan.',
      dibujo: PL({ ventana: [-7, -2, 3, 5], numeros: false, flechas: [fl(xy(6, 150).map(limpio), 'o', 'z'), fl(xy(2, 30).map(limpio), 'i', 'w'), fl(xy(3, 120).map(limpio), 'f', 'z ÷ w')] }),
    },
    mundo: MUNDO_4,
    resuelve: { pieza: 'alg-complejo', generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: 'alg-complejo', voz: 'Largo y ángulo; o las partes, con coseno y seno.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: potencias y raíces (la rueda de la feria) ----------
  // Objeto: la rueda con sus cabinas repartidas por igual (Lee). Cambia: el ángulo de u, de módulo 1. · Permanece: el
  // módulo. · Progresa: u, u² y u³. · Se reserva: cuántas soluciones tiene u⁴ = 1 (la predicción). · Debe verse: las
  // raíces se reparten la vuelta en partes iguales.
  // Errores: C14 (cree que hay una o dos raíces) · C18 (cuenta de más: una por cada vuelta) · C15 (multiplica el módulo
  // por n en vez de elevarlo) · C20/TAL-ANG-FIJO (deja el ángulo) · TAL-SIN-POT (no eleva el módulo) · TAL-MOD-IGUAL (deja
  // el módulo sin raíz) · TAL-ANG-SIN-DIVIDIR · TAL-MEDIA-VUELTA (reparte 180° en vez de 360°) · TAL-SIGNO. Hipótesis.
  const NOT_EJES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  const rzPot = (x, n) => { let y = Rz(1); for (let k = 0; k < n; k++) y = rzMul(y, x); return y; };
  function casoPotencia(r) {
    const m = r.ent(2, 3), n = r.ent(3, 5), t = r.uno([10, 15, 20, 25, 35, 40, 50, 55, 65, 70, 80, 100, 110, 130]);
    const M = m ** n, T0 = n * t, T = red(T0);
    return {
      pregunta: [`¿Cuánto es (${cis(m, t)})${SUP(n)}, con el argumento entre 0° y 360°?`],
      datos: [DD.moivre, DD.vuelta],
      opciones: distintas([
        { id: 'c', texto: cis(M, T), correcta: true },
        { id: 'mod', texto: cis(m * n, T), error: 'C15', siFuera: `Bien multiplicar el argumento por ${n}. Pero el módulo se eleva, no se multiplica: ${f(m)}${SUP(n)} = ${f(M)}, no ${f(m)} · ${n}.` },
        { id: 'ang', texto: cis(M, t), error: 'C20', siFuera: `Bien el módulo, ${f(m)}${SUP(n)} = ${f(M)}. Pero cada factor también gira la flecha ${G(t)}: el argumento se multiplica por ${n}.` },
        { id: 'sin', texto: cis(m, T), error: 'TAL-SIN-POT', siFuera: `Bien el argumento. Pero el módulo también cambia: se multiplica ${n} veces por sí mismo, ${f(m)}${SUP(n)} = ${f(M)}.` },
      ]),
      solucion: { texto: `Por De Moivre, el módulo se eleva a la ${n} y el argumento se multiplica por ${n}.`,
        ecuacion: [`módulo: ${f(m)}${SUP(n)} = ${f(M)}`, SEP, `argumento: ${n} · ${G(t)} = ${G(T0)}`, ...(T0 !== T ? [SEP, `${G(T0)} − 360° = ${G(T)}`] : [])] },
      pasos: [
        { tipo: 'pide', texto: `Piden una potencia: el complejo multiplicado ${n} veces por sí mismo, en forma polar.` },
        { tipo: 'datos', texto: `El complejo tiene módulo ${f(m)} y argumento ${G(t)}.` },
        { tipo: 'regla', texto: `Cada vez que se multiplica, los módulos se multiplican y los argumentos se suman. Con ${n} factores iguales, el módulo queda elevado a la ${n} y el argumento, sumado ${n} veces: es la fórmula de De Moivre.` },
        { tipo: 'cuentas', texto: 'El módulo y el argumento, cada uno por su lado.', ecuacion: [`${f(m)}${SUP(n)} = ${f(M)}`, SEP, `${n} · ${G(t)} = ${G(T0)}`] },
        ...(T0 !== T ? [{ tipo: 'cuentas', texto: `${G(T0)} pasa de una vuelta. Se le resta 360° y la flecha queda en el mismo lugar.`, ecuacion: [`${G(T0)} − 360° = ${G(T)}`] }] : []),
        { tipo: 'sentido', texto: `El resultado mide ${f(M)}: mucho más que ${f(m)}, porque un módulo mayor que 1 crece con cada factor.`, ecuacion: [MR(cis(M, T))] },
      ],
      respuesta: [MR(cis(M, T))],
      _v: { tipo: 'potencia', m, n, t },
    };
  }
  function casoRaices(r) {
    const n = r.uno([3, 4, 5, 6]), m = r.ent(2, 3), t0 = 5 * r.ent(2, Math.floor(355 / n / 5)), T = n * t0, M = m ** n, paso = 360 / n;
    const esRaiz = g => Math.abs((((g - t0) % paso) + paso) % paso) < 1e-9;
    const malo = red(T + paso), medio = t0 + 180 / n;
    if (esRaiz(malo) || esRaiz(medio)) return null;
    const ord = { 3: 'cúbica', 4: 'cuarta', 5: 'quinta', 6: 'sexta' }[n];
    return {
      pregunta: [`¿Cuál de estos complejos es una raíz ${ord} de ${cis(M, T)}?`],
      datos: [DD.raices, `${f(m)}${SUP(n)} = ${f(M)}`],
      opciones: distintas([
        { id: 'c', texto: cis(m, t0 + paso), correcta: true },
        { id: 'mod', texto: cis(M, t0 + paso), error: 'TAL-MOD-IGUAL', siFuera: `Bien el argumento. Pero el módulo de la raíz no es ${f(M)}: es el número que, elevado a la ${n}, da ${f(M)}.` },
        { id: 'ang', texto: cis(m, malo), error: 'TAL-ANG-SIN-DIVIDIR', siFuera: `Bien el módulo, ${f(m)}. Pero el argumento ${G(T)} también se divide entre ${n} antes de sumarle las vueltas repartidas: ${G(T)} ÷ ${n} = ${G(t0)}.` },
        { id: 'media', texto: cis(m, medio), error: 'TAL-MEDIA-VUELTA', siFuera: `Bien el módulo y el primer argumento, ${G(t0)}. Pero las raíces se reparten la vuelta entera: están separadas 360° ÷ ${n} = ${G(paso)}, no ${G(180 / n)}.` },
      ]),
      solucion: { texto: `Todas las raíces miden ${f(m)}. La primera tiene el argumento dividido entre ${n}, y las demás van separadas ${G(paso)}.`,
        ecuacion: [`módulo: ${f(m)}, porque ${f(m)}${SUP(n)} = ${f(M)}`, SEP, `primer argumento: ${G(T)} ÷ ${n} = ${G(t0)}`, SEP, `separación: 360° ÷ ${n} = ${G(paso)}`, SEP, `el siguiente: ${G(t0)} + ${G(paso)} = ${G(t0 + paso)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden reconocer una raíz ${ord}: un complejo que, elevado a la ${n}, dé ${cis(M, T)}.` },
        { tipo: 'regla', texto: `Al elevar a la ${n}, el módulo se eleva y el argumento se multiplica por ${n}. Al revés: el módulo de la raíz es la raíz del módulo, y su argumento, el argumento dividido entre ${n}. Como sumar 360° no cambia el número, salen ${n} raíces.` },
        { tipo: 'cuentas', texto: 'El módulo y el primer argumento:', ecuacion: [`${f(m)}${SUP(n)} = ${f(M)}`, SEP, `${G(T)} ÷ ${n} = ${G(t0)}`] },
        { tipo: 'cuentas', texto: `Las ${n} raíces se reparten la vuelta por igual, así que están separadas ${G(paso)}.`, ecuacion: [`360° ÷ ${n} = ${G(paso)}`, SEP, `argumentos: ${Array.from({ length: n }, (_, k) => G(t0 + k * paso)).join(', ')}`] },
        { tipo: 'sentido', texto: `De las opciones, solo ${cis(m, t0 + paso)} tiene el módulo ${f(m)} y uno de esos argumentos.`, ecuacion: [MR(cis(m, t0 + paso))] },
      ],
      respuesta: [MR(cis(m, t0 + paso))],
      _v: { tipo: 'raices', n, m, t0 },
    };
  }
  const BASES = [{ txt: '1 + i', m: Rz(1, 1, 2), g: 45 }, { txt: '1 − i', m: Rz(1, 1, 2), g: 315 }, { txt: '−1 + i', m: Rz(1, 1, 2), g: 135 },
    { txt: `√3 + i`, m: Rz(2), g: 30 }, { txt: `1 + √3${NB}i`, m: Rz(2), g: 60 }, { txt: '−√3 + i', m: Rz(2), g: 150 }];
  function casoBinPolar(r) {
    const B = r.uno(BASES), n = B.m.m === 2 ? r.uno([6, 8, 10, 12]) : r.uno([5, 6, 7, 8, 9]);
    const M = rzPot(B.m, n), T0 = n * B.g, T = red(T0), C = binX(M, T), mT = rzTxt(B.m), MT = rzTxt(M);
    return {
      pregunta: [`¿Cuánto vale (${B.txt})${SUP(n)}, en forma binómica?`],
      datos: [`${B.txt} = ${mT}${NB}cis${NB}${G(B.g)}`, DD.moivre, DD.partesPolar, `cos ${G(T)} = ${rzTxt(cosX(T))} ; sen ${G(T)} = ${rzTxt(senX(T))}`],
      opciones: distintas([
        { id: 'c', texto: C, correcta: true },
        { id: 'signo', texto: binX(M, T + 180), error: 'TAL-SIGNO', siFuera: `Bien el módulo, ${MT}. Pero revisa el argumento: ${n} · ${G(B.g)} = ${G(T0)}, que cae en ${G(T)}, y ahí los signos son los contrarios.` },
        { id: 'mod', texto: binX(rzMul(B.m, Rz(n)), T), error: 'C15', siFuera: `Bien el argumento. Pero el módulo se eleva a la ${n}, no se multiplica por ${n}: (${mT})${SUP(n)} = ${MT}.` },
        { id: 'ang', texto: binX(M, B.g), error: 'TAL-ANG-FIJO', siFuera: `Bien el módulo, ${MT}. Pero el argumento también se multiplica por ${n}: la flecha no se queda en ${G(B.g)}.` },
      ]),
      _libre: true,
      solucion: { texto: `Multiplicar el binomio ${n} veces sería muy largo. En forma polar, el módulo se eleva a la ${n} y el argumento se multiplica por ${n}.`,
        ecuacion: [`módulo: (${mT})${SUP(n)} = ${MT}`, SEP, `argumento: ${n} · ${G(B.g)} = ${G(T0)}`, ...(T0 !== T ? [SEP, `${G(T0)} − ${f(T0 - T)}° = ${G(T)}`] : []), SEP, `${MT}${NB}cis${NB}${G(T)} = ${C}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden una potencia alta de un complejo en forma binómica. Distribuir ${n} veces no es práctico.` },
        { tipo: 'datos', texto: `En forma polar, la base mide ${mT} y su argumento es ${G(B.g)}.` },
        { tipo: 'regla', texto: 'Para multiplicar y elevar conviene la forma polar: por De Moivre, el módulo se eleva al exponente y el argumento se multiplica por él. Al final se vuelve a la forma binómica.' },
        { tipo: 'cuentas', texto: 'El módulo y el argumento de la potencia:', ecuacion: [`(${mT})${SUP(n)} = ${MT}`, SEP, `${n} · ${G(B.g)} = ${G(T0)}`] },
        ...(T0 !== T ? [{ tipo: 'cuentas', texto: `Se quitan las vueltas enteras: ${cuenta((T0 - T) / 360, 'vuelta es', 'vueltas son')} ${f(T0 - T)}°.`, ecuacion: [`${G(T0)} − ${f(T0 - T)}° = ${G(T)}`] }] : []),
        { tipo: 'sentido', texto: `Con el coseno y el seno de ${G(T)}, de los datos, se vuelve a la forma binómica.`, ecuacion: [`${MT}${NB}cis${NB}${G(T)} = `, MR(C)] },
      ],
      respuesta: [MR(C)],
      _v: { tipo: 'binPolar', base: BASES.indexOf(B), n },
    };
  }
  const TIPOS5 = [casoPotencia, casoRaices, casoBinPolar];

  // Ejemplos de la idea 5. Cuentas rehechas aparte. Correctas de nivel 3 en las posiciones B, D, A, E, C.
  const c5 = (r, g) => `${r}${NB}cis${NB}${g}°`;
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Una potencia en polar',
      enunciado: [`¿Cuánto es (${c5(2, 30)})³?`], datos: [DD.moivre],
      solucion: [{ texto: 'El módulo se eleva al cubo y el argumento se multiplica por 3:', ecuacion: ['2³ = 8', SEP, '3 · 30° = 90°'] }],
      respuesta: [MR(c5(8, 90))] },
    { nivel: 1, titulo: 'Una potencia de módulo 1',
      enunciado: ['¿Cuánto es (cis 45°)⁴, en forma binómica?'], datos: [DD.moivre, 'cos 180° = −1 ; sen 180° = 0'],
      solucion: [{ texto: 'El módulo sigue en 1. El argumento se multiplica por 4:', ecuacion: ['4 · 45° = 180°'] },
        { texto: 'Una flecha de largo 1 que apunta a la izquierda.' }],
      respuesta: [MR('−1')] },
    { nivel: 1, titulo: 'Contar las raíces',
      enunciado: ['¿Cuántas raíces quintas distintas tiene el número 32 entre los complejos?'], datos: [DD.raices],
      solucion: [{ texto: 'Todo complejo distinto de 0 tiene tantas raíces n-ésimas como dice n. Aquí n es 5; solo una de ellas, 2, es real.' }],
      respuesta: [MR('5 raíces')] },
    { nivel: 1, titulo: 'El ángulo entre dos raíces',
      enunciado: ['¿Qué ángulo hay entre dos raíces sextas vecinas de un mismo complejo?'], datos: [DD.raices, DD.poligono],
      figura: OBJ('noria', { n: 6, angulo: '?', rotulo: '6 raíces' }),
      solucion: [{ texto: 'Las seis raíces se reparten la vuelta entera por igual:', ecuacion: ['360° ÷ 6 = 60°'] }],
      respuesta: [MR('60°')] },
    { nivel: 1, titulo: 'El módulo de las raíces',
      enunciado: [`¿Cuánto mide cada raíz cúbica de ${c5(27, 60)}?`], datos: [DD.raices],
      solucion: [{ texto: 'Todas miden lo mismo: el número que al cubo da 27.', ecuacion: ['3³ = 27'] }],
      respuesta: [MR('3')] },
    { nivel: 2, titulo: 'Una potencia, a binómica',
      enunciado: [`¿Cuánto es (${c5(2, 15)})⁴, en forma binómica?`], datos: [DD.moivre, DD.partesPolar, 'cos 60° = 1/2 ; sen 60° = √3/2'],
      solucion: [{ texto: 'Por De Moivre:', ecuacion: ['2⁴ = 16', SEP, '4 · 15° = 60°'] },
        { texto: 'Y 16 cis 60° en forma binómica:', ecuacion: ['16·(1/2) = 8', SEP, '16·(√3/2) = 8√3'] }],
      respuesta: [MR(`8 + 8√3${NB}i`)] },
    { nivel: 2, titulo: 'Las dos raíces cuadradas',
      enunciado: [`¿Cuáles son las raíces cuadradas de ${c5(9, 120)}?`], datos: [DD.raices],
      solucion: [{ texto: 'El módulo es 3, porque 3² = 9. El primer argumento es la mitad de 120°:', ecuacion: ['120° ÷ 2 = 60°'] },
        { texto: 'Son dos, separadas media vuelta:', ecuacion: ['60° + 180° = 240°'] }],
      respuesta: [MR(c5(3, 60)), ' y ', MR(c5(3, 240))] },
    { nivel: 2, titulo: 'Las raíces cúbicas de 8',
      enunciado: [`¿Cuáles son las tres raíces cúbicas de 8, que es ${c5(8, 0)}?`], datos: [DD.raices],
      figura: PL({ ventana: [-3, -3, 3, 3], numeros: false, circulos: [{ r: 2, discontinua: true }], puntos: [pt([2, 0], 'o', '2')] }),
      solucion: [{ texto: 'Todas miden 2, porque 2³ = 8. Los argumentos empiezan en 0° ÷ 3 = 0° y van separados 360° ÷ 3:', ecuacion: ['0°, 120° y 240°'] },
        { texto: 'Solo la primera es real: es el 2 de siempre. Las otras dos no están sobre el eje real.' }],
      respuesta: [MR('2'), ', ', MR(c5(2, 120)), ' y ', MR(c5(2, 240))] },
    { nivel: 2, titulo: 'Una vuelta entera',
      enunciado: ['¿Cuánto es (cis 72°)⁵?'], datos: [DD.moivre, 'cos 360° = 1 ; sen 360° = 0'],
      solucion: [{ texto: 'El módulo sigue en 1 y el argumento da una vuelta entera:', ecuacion: ['5 · 72° = 360°'] },
        { texto: 'La flecha vuelve al eje real positivo: cis 72° es una raíz quinta de 1.' }],
      respuesta: [MR('1')] },
    { nivel: 2, titulo: 'Las raíces cuartas de 16',
      enunciado: ['¿Cuáles son las cuatro raíces cuartas de 16, en forma binómica?'], datos: [DD.raices, DD.poligono],
      solucion: [{ texto: 'Todas miden 2, porque 2⁴ = 16. Sus argumentos van de 90° en 90°:', ecuacion: ['0°, 90°, 180° y 270°'] },
        { texto: 'Son los cuatro puntos de largo 2 sobre los ejes: forman un cuadrado.' }],
      respuesta: [MR('2, 2i, −2 y −2i')] },
    { nivel: 3, titulo: 'Una potencia alta',
      enunciado: ['¿Cuánto vale (1 + i)¹⁰?'],
      alternativas: ['−32', '32i', '32', '1024i', '−32i'],
      datos: [`1 + i = √2${NB}cis${NB}45°`, DD.moivre, 'cos 90° = 0 ; sen 90° = 1'],
      solucion: [
        { texto: 'En polar:', ecuacion: ['(√2)¹⁰ = 2⁵ = 32', SEP, '10 · 45° = 450°'] },
        { texto: 'Se quita una vuelta: 450° − 360° = 90°. La flecha de largo 32 apunta hacia arriba.' },
        { texto: '32 y −32 dejan la flecha sobre el eje real. −32i toma 270°. 1024i eleva 2, y no √2, a la décima.' },
      ],
      respuesta: [MR('32i')] },
    { nivel: 3, titulo: 'La que no es raíz',
      enunciado: ['Tres de estos complejos son las raíces cúbicas de 8i. ¿Cuál no lo es?'],
      alternativas: ['√3 + i', '−√3 + i', '−2i', '2i'],
      datos: [`8i = ${c5(8, 90)}`, DD.raices, `√3 + i = ${c5(2, 30)} ; −√3 + i = ${c5(2, 150)}`],
      solucion: [
        { texto: 'Las raíces miden 2 y sus argumentos son 90° ÷ 3 = 30° y los que siguen cada 120°:', ecuacion: ['30°, 150° y 270°'] },
        { texto: 'Esas son √3 + i, −√3 + i y −2i, que apunta a 270°.' },
        { texto: '2i apunta a 90°, que no está en la lista: su cubo es 8i³ = −8i.' },
      ],
      respuesta: [MR('2i'), ' no es raíz cúbica de 8i'] },
    { nivel: 3, titulo: 'El cuadrado de las raíces',
      enunciado: ['Las cuatro raíces cuartas de 16 son los vértices de un cuadrado. ¿Cuál es su área?'],
      alternativas: ['8', '16', '4', '2√2', '4√2'],
      datos: [DD.raices, DD.poligono, 'Área de un cuadrado: su lado al cuadrado'],
      figura: PL({ ventana: [-3, -3, 3, 3], numeros: false, poligonos: [{ puntos: [[2, 0], [0, 2], [-2, 0], [0, -2]], color: 'f' }], puntos: [pt([2, 0], 'f', '2'), pt([0, 2], 'f', '2i'), pt([-2, 0], 'f', '−2'), pt([0, -2], 'f', '−2i')] }),
      solucion: [
        { texto: 'Las raíces son 2, 2i, −2 y −2i. Un lado va de 2 a 2i: es la hipotenusa de un triángulo de catetos 2 y 2.', ecuacion: ['lado² = 2² + 2² = 8'] },
        { texto: 'El área es el lado al cuadrado, que ya está calculado.' },
        { texto: '16 toma el lado como 4, y 4, como 2. 2√2 es el lado, no el área. 4√2 es la mitad del perímetro.' },
      ],
      respuesta: [MR('8')] },
    { nivel: 3, titulo: 'Una raíz y su cuadrado',
      enunciado: ['u es la raíz cúbica de −8 que está en el primer cuadrante. ¿Cuánto vale u², en forma binómica?'],
      alternativas: ['4', `−2 − 2√3${NB}i`, `2 + 2√3${NB}i`, `1 + √3${NB}i`, `−2 + 2√3${NB}i`],
      datos: [`−8 = ${c5(8, 180)}`, DD.raices, DD.moivre, 'cos 120° = −1/2 ; sen 120° = √3/2'],
      solucion: [
        { texto: 'Las raíces miden 2 y sus argumentos son 180° ÷ 3 = 60°, y después 180° y 300°. En el primer cuadrante está la de 60°.' },
        { texto: 'Su cuadrado, por De Moivre:', ecuacion: ['2² = 4', SEP, '2 · 60° = 120°', SEP, '4·(−1/2) = −2', SEP, '4·(√3/2) = 2√3'] },
        { texto: `4 es el cuadrado de la raíz real, −2. 1 + √3${NB}i es u, sin elevar. Las otras dos fallan en un signo.` },
      ],
      respuesta: ['u² = ', MR(`−2 + 2√3${NB}i`)] },
    { nivel: 3, titulo: 'Una potencia sobre el eje',
      enunciado: ['¿Cuánto vale (√3 + i)⁶?'],
      alternativas: ['64', '64i', '−64', '−64i', '−12'],
      datos: [`√3 + i = ${c5(2, 30)}`, DD.moivre, 'cos 180° = −1 ; sen 180° = 0'],
      solucion: [
        { texto: 'En polar:', ecuacion: ['2⁶ = 64', SEP, '6 · 30° = 180°'] },
        { texto: 'La flecha de largo 64 apunta a la izquierda.' },
        { texto: '64 olvida el giro. 64i y −64i toman 90° y 270°. −12 multiplica el módulo por 6 en vez de elevarlo.' },
      ],
      respuesta: [MR('−64')] },
  ];

  // «En el mundo» de la idea 5. Circuitos trifásicos balanceados: tres tensiones de igual amplitud desfasadas 120°, cuya
  // suma es cero (Grainger y Stevenson, Power System Analysis, 1994, cap. 1). cis 0° + cis 120° + cis 240° = 1 − 1/2 −
  // 1/2 + (√3/2 − √3/2)i = 0. Pregunta: seis fases → 360° ÷ 6 = 60°.
  const MUNDO_5 = {
    hecho: 'Los cables de alta tensión van de tres en tres',
    parrafos: [
      'Las torres de alta tensión llevan sus cables de tres en tres, y no es casualidad. La electricidad se produce y se transporta en tres ondas iguales, las tres fases, y cada una va retrasada un tercio de vuelta respecto de la anterior.',
      ['Los ingenieros dibujan cada fase como un complejo, las tres del mismo módulo. Tomando ese módulo como 1, apuntan a 0°, 120° y 240°: son justo las tres raíces cúbicas de 1, los vértices de un triángulo equilátero. Cuando las tres llevan la misma carga, su suma es 0, y por eso la línea no necesita un cable de vuelta:',
        { linea: ['cis 0° + cis 120° + cis 240° = 0'] }],
    ],
    figura: PL({ ventana: [-2, -2, 2, 2], numeros: false, circulos: [{ r: 1, discontinua: true }], flechas: [fl([1, 0], 'f', 'fase 1'), fl(xy(1, 120).map(limpio), 'f', 'fase 2'), fl(xy(1, 240).map(limpio), 'f', 'fase 3')],
      alt: 'Tres flechas de largo 1 desde el origen, a 0°, 120° y 240°: las tres fases, repartidas por igual en la vuelta.' }),
    pregunta: {
      texto: 'Algunas máquinas usan seis fases repartidas por igual en la vuelta. ¿Qué ángulo hay entre una fase y la siguiente?',
      opciones: [
        { id: 'c', texto: '60°', correcta: true },
        { id: 'tres', texto: '120°', error: 'TAL-ANG-FIJO', siFuera: 'Bien recordar el ángulo de las tres fases. Pero ahora la misma vuelta se reparte entre seis: a cada una le toca la mitad de ese ángulo.' },
        { id: 'media', texto: '30°', error: 'TAL-MEDIA-VUELTA', siFuera: 'Bien dividir entre 6. Pero lo que se reparte es la vuelta entera, 360°, no media vuelta.' },
      ],
      porque: 'Seis fases iguales son las seis raíces sextas de 1: se reparten la vuelta entera, y 360° entre 6 da 60° entre vecinas.',
    },
    fuente: 'J. J. Grainger y W. D. Stevenson, Power System Analysis (McGraw-Hill, 1994), capítulo 1: circuitos trifásicos.',
    voz: 'Esto pasa de verdad: tres fases, tres raíces de 1.',
  };

  // El juego: u de módulo 1 y ángulo θ; se dibujan u, u² y u³.
  const CIRC1 = { ventana: [-2, -2, 2, 2], numeros: false, circulos: [{ r: 1, discontinua: true }] };
  const dibujoPot = v => {
    const p = k => xy(1, k * v.t).map(limpio);
    return PL(Object.assign({}, CIRC1, { ventana: [-1.7, -1.7, 1.7, 1.7], flechas: [fl(p(1), 'o', 'u', { en: 0.8 }), fl(p(2), null, 'u²', { en: 0.8 }), fl(p(3), 'f', 'u³', { en: 0.8 })], puntos: [pt([1, 0], null, '1', { hueco: true, hacia: [1, -1] })],
      alt: `Circunferencia de radio 1: u apunta a ${G(v.t)}, u² a ${G(red(2 * v.t))} y u³ a ${G(red(3 * v.t))}.` }));
  };
  const cuadrado = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const raicesIdea = {
    id: 'raices',
    titulo: 'Potencias y raíces',
    pregunta: '¿Cuántos números, elevados a la n, dan un mismo complejo, y dónde están?',
    temas: ['Fórmula de De Moivre y raíces'],
    pieza: 'alg-complejo',
    aprendizaje: 'Al elevar a la n, el módulo se eleva y el argumento se multiplica por n; por eso hay n raíces n-ésimas.',
    actividad: 'Elegir el ángulo de u y ver a dónde llegan u² y u³.',
    // Lee: la rueda, De Moivre y qué es una raíz. No dice cuántas raíces hay (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'La rueda de la feria', texto: 'La rueda de la feria tiene 8 cabinas repartidas por igual. Entre una cabina y la siguiente hay siempre el mismo ángulo: la vuelta entera, que son 360°, dividida entre 8.',
          pieza: 'alg-complejo', dibujo: OBJ('noria', { n: 8 }) },
        { titulo: 'Potencias en forma polar', texto: ['Elevar un complejo a la n es multiplicarlo n veces por sí mismo. En forma polar es fácil: el módulo se multiplica n veces y el argumento se suma n veces. Es la fórmula de De Moivre.'],
          ecuacion: [`(${c5(2, 30)})³ = ${c5(8, 90)}`] },
        { titulo: 'La pregunta al revés', texto: [`Una raíz n-ésima de un complejo es otro complejo que, elevado a la n, da el primero. Por ejemplo, ${c5(2, 30)} es una raíz cúbica de ${c5(8, 90)}. Lo que falta saber es si es la única, y dónde están las demás.`] },
        { titulo: 'Qué mirar al jugar', texto: ['En el juego, u es una flecha de largo 1 y tú eliges su ángulo. Se dibujan u, u² y u³: como el módulo es 1, las potencias no crecen, solo giran. Mira a dónde llega u³ con cada ángulo.'] },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'u mide 1 y tú eliges su ángulo. Las otras flechas son u² y u³: solo giran.',
      mision: {
        texto: 'Encuentra un ángulo, distinto de 0°, con el que u³ caiga justo en 1.',
        logrado: v => v.t !== 0 && (3 * v.t) % 360 === 0,
        bien: 'Listo: tres giros iguales completaron vueltas enteras, y u³ volvió a 1.',
        pista: 'Tres veces el ángulo tiene que dar una vuelta entera, o dos.',
      },
      voz: 'Cada potencia suma otra vez el mismo ángulo.',
      leyenda: [{ s: MZ('u'), t: 'la flecha de largo 1 que giras' }, { s: 'u²', t: 'u por u, en tinta' }, { s: MR('u³'), t: 'u por u por u' }, { s: '1', t: 'el punto de llegada' }],
      controles: [{ id: 't', etiqueta: 'ángulo de u', min: 0, max: 345, paso: 15, inicio: 45, unidad: '°', decimales: 0, color: 'c-o' }],
      dibujo: v => ({ datos: dibujoPot(v).datos, estado: {} }),
      lectura: v => [MR('u³'), `: ángulo 3 · ${G(v.t)} = ${G(3 * v.t)}${v.t !== 0 && (3 * v.t) % 360 === 0 ? ', vueltas enteras: es 1' : ''}`],
      minimo: 4,
    },
    predice: {
      pregunta: 'En el juego, con el cubo, más de un ángulo lleva u³ justo a 1. ¿Cuántos complejos distintos u cumplen u⁴ = 1?',
      datos: ['u⁴ = u · u · u · u', 'Al multiplicar, los módulos se multiplican y los argumentos se suman', 'Una vuelta entera, 360°, deja la flecha donde estaba'],
      voz: '¿Qué ángulos, sumados cuatro veces, dan vueltas enteras?',
      opciones: [
        { id: 'c', texto: 'Cuatro', correcta: true },
        { id: 'dos', texto: 'Dos', error: 'C14', siFuera: 'Bien: 1 y −1 cumplen, y entre los números reales no hay más. Pero fuera del eje real hay otros: prueba con un cuarto de vuelta.' },
        { id: 'uno', texto: 'Uno', error: 'C14', siFuera: 'Bien: el 1 cumple. Pero no es el único: una flecha que da media vuelta en cada factor también vuelve a 1 al cuarto.' },
        { id: 'inf', texto: 'Infinitos', error: 'C18', siFuera: 'Bien pensar en dar más vueltas. Pero pasada una vuelta entera, los ángulos caen sobre flechas que ya se contaron: no aparecen números nuevos.' },
      ],
      dibujo: PL(Object.assign({}, CIRC1, { puntos: [pt([1, 0], 'o', '1')] })),
      revelar: PL(Object.assign({}, CIRC1, { poligonos: [{ puntos: cuadrado, color: 'f' }], puntos: [pt([1, 0], 'f', '1'), pt([0, 1], 'f', 'i'), pt([-1, 0], 'f', '−1'), pt([0, -1], 'f', '−i')] })),
      coincide: 'Coincide: son 1, i, −1 y −i. Sus ángulos, 0°, 90°, 180° y 270°, sumados cuatro veces dan vueltas enteras.',
      noCoincide: 'Revisemos: el ángulo, sumado cuatro veces, tiene que dar vueltas enteras. Sirven 0°, 90°, 180° y 270°: son 1, i, −1 y −i.',
    },
    mira: {
      haz: ['Prueba con 90°', 'Prueba con 180°', 'Prueba con 270°', 'Prueba con 360°', 'Pásalo a cualquier n'],
      pieza: 'alg-complejo',
      datos: Object.assign({}, CIRC1, { poligonos: [{ puntos: cuadrado, color: 'f', desde: 5 }],
        puntos: [pt([1, 0], 'f', '1', { desde: 1 }), pt([0, 1], 'f', 'i', { desde: 2 }), pt([-1, 0], 'f', '−1', { desde: 3 }), pt([0, -1], 'f', '−i', { desde: 4 })] }),
      voz: 'Ángulo por ángulo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Para que u⁴ mida 1, u tiene que medir 1. Falta su ángulo: sumado cuatro veces, debe dar vueltas enteras. Con 0° sale el 1.', ecuacion: ['4 · 0° = 0°'] },
        { estado: { corte: 2 }, texto: 'Con 90°, los cuatro giros dan una vuelta entera. Esa flecha es i.', ecuacion: ['4 · 90° = 360°'] },
        { estado: { corte: 3 }, texto: 'Con 180°, dan dos vueltas. Esa flecha es −1.', ecuacion: ['4 · 180° = 720°'] },
        { estado: { corte: 4 }, texto: 'Con 270°, dan tres vueltas. Esa flecha es −i.', ecuacion: ['4 · 270° = 1080°'] },
        { estado: { corte: 5 }, texto: 'El siguiente sería 360°, que es otra vez la flecha de 0°: ya no hay números nuevos. Son cuatro, y forman un cuadrado.', ecuacion: ['360° ÷ 4 = 90° entre una y otra'] },
        { estado: { corte: 5, final: true }, texto: 'Pasa igual con cualquier complejo y cualquier n: hay n raíces n-ésimas, con el mismo módulo y separadas 360° ÷ n.' },
      ],
    },
    regla: {
      texto: 'Fórmula de De Moivre: al elevar a la n, el módulo se eleva a la n y el argumento se multiplica por n. Al revés, todo complejo distinto de 0 tiene n raíces n-ésimas: todas con el mismo módulo, la raíz n-ésima de r, y con argumentos separados 360° ÷ n. Son los vértices de un polígono regular.',
      ecuacion: ['(r cis ', TH, ')ⁿ = rⁿ cis (n·', TH, ')', SEP, 'argumentos de las raíces: (', TH, ' + 360°·k) ÷ n', SEP, 'u⁴ = 1: ', MR('1, i, −1 y −i')],
      condicion: 'n es un entero positivo; en las raíces, r y θ son los del número de partida y k va de 0 a n − 1. Con k = n el argumento ya repite al de k = 0: seguir contando no da raíces nuevas.',
      voz: 'n raíces, repartidas por igual en la vuelta.',
      dibujo: PL(Object.assign({}, CIRC1, { poligonos: [{ puntos: cuadrado, color: 'f' }], puntos: [pt([1, 0], 'f', '1'), pt([0, 1], 'f', 'i'), pt([-1, 0], 'f', '−1'), pt([0, -1], 'f', '−i')] })),
    },
    mundo: MUNDO_5,
    resuelve: { pieza: 'alg-complejo', generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: 'alg-complejo', voz: 'El módulo se eleva; el ángulo se multiplica.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Idea 6: el módulo mide distancias (el aspersor de un jardín) ----------
  // Objeto: el aspersor y el círculo que moja (Lee). Cambia: z. · Permanece: z₀ = 1 − i. · Progresa: la distancia
  // |z − z₀|. · Se reserva: la figura que forman todos los puntos a una misma distancia (la predicción). · Debe verse:
  // |z − z₀| = R es una circunferencia con centro en z₀.
  // Errores: CX36 (mide el módulo desde el origen; parcial, BA18) · TAL-CENTRO-SIGNO (lee el centro con los signos de
  // adentro de las barras) · TAL-RECTA · TAL-SOLO-ENTEROS · TAL-RADIO-CUADRADO · TAL-SUMA-PARTES · TAL-OP · TAL-SIN-RAIZ ·
  // TAL-SOLO-CENTRO · TAL-PIDE-OTRA · TAL-PARTE-MENOR. Hipótesis, salvo CX36.
  const Z0 = MW('z₀');
  const dentro = z0 => `z${mas(-z0[0], f(Math.abs(z0[0])))}${mas(-z0[1], mono(Math.abs(z0[1]), 'i'))}`;   // z − z₀ sin paréntesis
  function casoCentro(r) {
    const z0 = [r.noCero(-6, 6), r.noCero(-6, 6)], R = r.ent(2, 7), txt = `|${dentro(z0)}| = ${f(R)}`;
    const o = (c, rad) => `Centro ${fz(c)} y radio ${f(rad)}`;
    return {
      pregunta: [`¿Cuáles son el centro y el radio de la circunferencia ${txt}?`],
      datos: [DD.circ, DD.dist],
      opciones: distintas([
        { id: 'c', texto: o(z0, R), correcta: true },
        { id: 'signo', texto: o(esc(-1, z0), R), error: 'TAL-CENTRO-SIGNO', siFuera: `Bien el radio. Pero el centro es lo que se resta a z: ${dentro(z0)} es z − (${fz(z0)}), así que los signos del centro son los contrarios de los que se ven.` },
        { id: 'medio', texto: o([z0[0], -z0[1]], R), error: 'TAL-CENTRO-SIGNO', siFuera: `Bien el radio y la parte real del centro. Pero la parte imaginaria también cambia de signo: adentro dice ${mas(-z0[1], mono(Math.abs(z0[1]), 'i')).trim()}, y el centro tiene ${mono(z0[1], 'i')}.` },
        { id: 'cuad', texto: o(z0, R * R), error: 'TAL-RADIO-CUADRADO', siFuera: `Bien el centro. Pero el módulo ya es la distancia: el radio es ${f(R)}, sin elevar al cuadrado.` },
      ]),
      solucion: { texto: 'Se escribe lo de adentro de las barras como z menos un complejo: ese complejo es el centro. El número de la derecha es el radio.',
        ecuacion: [`${dentro(z0)} = z − (${fz(z0)})`, SEP, `centro: ${fz(z0)}`, SEP, `radio: ${f(R)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el centro y el radio de una circunferencia dada con un módulo.' },
        { tipo: 'regla', texto: 'El módulo de z − z₀ es la distancia entre z y z₀. Si esa distancia vale siempre lo mismo, z recorre una circunferencia con centro en z₀.' },
        { tipo: 'cuentas', texto: 'Adentro de las barras hay que ver una resta: z menos el centro. Por eso los signos del centro son los contrarios de los que se ven.', ecuacion: [`${dentro(z0)} = z − (${fz(z0)})`] },
        { tipo: 'cuentas', texto: 'El número de la derecha es la distancia de cada punto al centro: el radio.', ecuacion: [`radio = ${f(R)}`] },
        { tipo: 'sentido', texto: `Se comprueba con el propio centro: al poner z = ${fz(z0)}, lo de adentro da 0, la distancia de un punto a sí mismo.` },
      ],
      respuesta: ['Centro ', MR(fz(z0)), ' y radio ', MR(f(R))],
      _v: { tipo: 'centro', z0, R },
    };
  }
  function casoDistancia(r) {
    const z = [r.noCero(-6, 7), r.noCero(-6, 7)], w = [r.noCero(-6, 7), r.noCero(-6, 7)], d = res(z, w), n = norma(d), s = sum(z, w);
    if (d[0] === 0 || d[1] === 0 || Math.abs(d[0]) === Math.abs(d[1])) return null;
    // La suma en vez de la resta no puede dar casi lo mismo que la correcta (10 junto a √104).
    if (Math.abs(Math.sqrt(norma([z[0] + w[0], z[1] + w[1]])) - Math.sqrt(n)) < 0.02 * Math.sqrt(n)) return null;
    return {
      pregunta: ['¿Qué distancia hay entre los puntos ', Z, `${ig(fz(z))} y `, Wt, `${ig(fz(w))} del plano complejo?`],
      datos: [DD.dist, DD.mod],
      opciones: distintas([
        { id: 'c', texto: raiz(n), correcta: true },
        { id: 'suma', texto: f(Math.abs(d[0]) + Math.abs(d[1])), error: 'TAL-SUMA-PARTES', siFuera: `Bien restar: z − w = ${fz(d)}. Pero la distancia es el módulo de esa resta, la hipotenusa, y no la suma de sus partes.` },
        { id: 'mas', texto: raiz(norma(s)), error: 'TAL-OP', siFuera: `Bien sacar un módulo. Pero la distancia sale de la resta, z − w = ${fz(d)}; tú sumaste los dos complejos.` },
        { id: 'sin', texto: f(n), error: 'TAL-SIN-RAIZ', siFuera: `Bien ${f(d[0] * d[0])} + ${f(d[1] * d[1])} = ${f(n)}. Pero eso es la distancia al cuadrado: falta la raíz.` },
      ]),
      _libre: true,
      solucion: { texto: 'La distancia entre dos puntos es el módulo de su resta: se resta parte con parte y se aplica Pitágoras.',
        ecuacion: [`z − w = ${fz(d)}`, SEP, `√(${pn(d[0])}² + ${pn(d[1])}²) = √${n}`, ...(raiz(n) === `√${n}` ? [] : [SEP, `√${n} = ${raiz(n)}`])] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la distancia entre dos puntos del plano complejo.' },
        { tipo: 'regla', texto: 'La flecha z − w va del punto w al punto z. Su largo, el módulo de z − w, es la distancia entre los dos puntos.' },
        { tipo: 'cuentas', texto: 'Primero la resta, parte con parte.', ecuacion: [`${f(z[0])} − ${pn(w[0])} = ${f(d[0])}`, SEP, `${f(z[1])} − ${pn(w[1])} = ${f(d[1])}`] },
        { tipo: 'cuentas', texto: 'Después el módulo de esa resta, con Pitágoras.', ecuacion: [`${pn(d[0])}² + ${pn(d[1])}² = ${f(n)}`, SEP, ab([Z, ' − ', Wt]), ` = ${raiz(n)}`] },
        { tipo: 'sentido', texto: `Da lo mismo restar al revés: w − z tiene las partes con el signo contrario y el mismo módulo, ${raiz(n)}.` },
      ],
      dibujo: PL({ ventana: vent([z, w]), puntos: [pt(z, 'o', 'z'), pt(w, 'i', 'w')] }),
      respuesta: [ab([Z, ' − ', Wt]), ' = ', MR(raiz(n))],
      _v: { tipo: 'distancia', z, w },
    };
  }
  function casoExtremo(r) {
    const [a, b, h] = r.uno(TERNAS), z0 = [r.uno([1, -1]) * a, r.uno([1, -1]) * b], R = r.ent(1, Math.min(4, h - 2)), mayor = r() < 0.5;
    const val = mayor ? h + R : h - R;
    return {
      pregunta: [`Entre todos los complejos del disco |z − (${fz(z0)})| ≤ ${f(R)}, ¿cuál es el ${mayor ? 'mayor' : 'menor'} valor que toma |z|?`],
      datos: [DD.disco, DD.mod, '|z| es la distancia de z al origen'],
      opciones: distintas([
        { id: 'c', texto: f(val), correcta: true },
        { id: 'centro', texto: f(h), error: 'TAL-SOLO-CENTRO', siFuera: `Bien el módulo del centro, ${f(h)}. Pero el disco tiene puntos más ${mayor ? 'lejos' : 'cerca'} del origen que su centro: desde el centro todavía se avanza un radio.` },
        { id: 'radio', texto: f(R), error: 'CX36', siFuera: `Bien mirar el radio. Pero ${f(R)} sería la respuesta si el disco tuviera su centro en el origen, y su centro está a ${f(h)} del origen.` },
        { id: 'otro', texto: f(mayor ? h - R : h + R), error: 'TAL-PIDE-OTRA', siFuera: `Bien combinar la distancia del centro y el radio. Pero ese es el ${mayor ? 'menor' : 'mayor'} valor: piden el ${mayor ? 'mayor' : 'menor'}, del lado ${mayor ? 'más lejano' : 'más cercano'} al origen.` },
      ]),
      solucion: { texto: `El punto del disco más ${mayor ? 'lejano' : 'cercano'} al origen está en la recta que une el origen con el centro: a la distancia del centro se le ${mayor ? 'suma' : 'resta'} el radio.`,
        ecuacion: [`distancia del centro al origen: √(${pn(z0[0])}² + ${pn(z0[1])}²) = ${f(h)}`, SEP, `${f(h)} ${mayor ? '+' : '−'} ${f(R)} = ${f(val)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden el ${mayor ? 'mayor' : 'menor'} módulo: la distancia al origen del punto del disco que está más ${mayor ? 'lejos' : 'cerca'} de él.` },
        { tipo: 'datos', texto: `El disco tiene centro ${fz(z0)} y radio ${f(R)}. El origen queda fuera del disco.` },
        { tipo: 'regla', texto: `Mirando desde el origen, el punto más ${mayor ? 'lejano' : 'cercano'} del disco está sobre la recta que pasa por el origen y el centro, ${mayor ? 'un radio más allá del centro' : 'un radio antes de llegar al centro'}.` },
        { tipo: 'cuentas', texto: 'La distancia del centro al origen es su módulo.', ecuacion: [`√(${f(z0[0] * z0[0])} + ${f(z0[1] * z0[1])}) = ${f(h)}`] },
        { tipo: 'cuentas', texto: `A esa distancia se le ${mayor ? 'suma' : 'resta'} el radio.`, ecuacion: [`${f(h)} ${mayor ? '+' : '−'} ${f(R)} = ${f(val)}`] },
        { tipo: 'sentido', texto: `Los módulos de los puntos del disco van de ${f(h - R)} a ${f(h + R)}: el del centro, ${f(h)}, queda justo al medio.` },
      ],
      dibujo: PL({ ventana: vent([[Math.abs(z0[0]) + R, Math.abs(z0[1]) + R]]), numeros: false, circulos: [{ c: z0, r: R, color: 'i', relleno: true }], puntos: [pt(z0, 'i', 'z₀')] }),
      respuesta: [`${mayor ? 'mayor' : 'menor'} |z| = `, MR(f(val))],
      _v: { tipo: 'extremo', z0, R, mayor },
    };
  }
  const TIPOS6 = [casoCentro, casoDistancia, casoExtremo];

  // Ejemplos de la idea 6. Cuentas rehechas aparte. Correctas de nivel 3 en las posiciones B, D, A, E, C.
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'La distancia entre dos puntos',
      enunciado: ['¿Qué distancia hay entre ', Z, ' = 4 + 3i y ', Wt, ' = 1 − i?'], datos: [DD.dist, DD.mod],
      figura: PL({ ventana: [-1, -2, 5, 4], puntos: [pt([4, 3], 'o', 'z'), pt([1, -1], 'i', 'w')] }),
      solucion: [{ texto: 'La resta, parte con parte, es 3 + 4i. Su módulo:', ecuacion: ['√(3² + 4²) = 5'] }],
      respuesta: [ab([Z, ' − ', Wt]), ' = ', MR('5')] },
    { nivel: 1, titulo: 'Leer centro y radio',
      enunciado: ['¿Cuáles son el centro y el radio de |z − (3 + 2i)| = 4?'], datos: [DD.circ],
      solucion: [{ texto: 'Lo que se resta a z es el centro, y el número de la derecha es el radio.' }],
      respuesta: ['Centro ', MR('3 + 2i'), ' y radio ', MR('4')] },
    { nivel: 1, titulo: 'Un centro con el signo cambiado',
      enunciado: ['¿Cuál es el centro de la circunferencia |z + 2| = 1?'], datos: [DD.circ],
      solucion: [{ texto: 'Adentro tiene que verse una resta: z + 2 es z − (−2). El centro es −2, sobre el eje real.' }],
      respuesta: ['Centro ', MR('−2')] },
    { nivel: 1, titulo: 'La circunferencia más simple',
      enunciado: ['¿Qué figura forman los complejos que cumplen |z| = 3?'], datos: [DD.circ, '|z| es la distancia de z al origen'],
      solucion: [{ texto: 'Son los puntos que están a distancia 3 del origen: |z| es |z − 0|.' }],
      respuesta: [MR('Una circunferencia de centro 0 y radio 3')] },
    { nivel: 1, titulo: 'Un punto del borde',
      enunciado: ['¿El complejo 3 + 4i está en el disco |z| ≤ 5?'], datos: [DD.disco, DD.mod],
      solucion: [{ texto: 'Su distancia al origen:', ecuacion: ['√(3² + 4²) = 5'] },
        { texto: 'Mide justo 5, y el signo ≤ incluye el borde.' }],
      respuesta: [MR('Sí: está en el borde')] },
    { nivel: 2, titulo: '¿Dentro o fuera?',
      enunciado: ['¿El complejo 1 + 2i está en el disco |z − i| ≤ 2?'], datos: [DD.disco, DD.mod],
      solucion: [{ texto: 'Se resta el centro, i, y queda 1 + i. Su módulo:', ecuacion: ['√(1² + 1²) = √2'] },
        { texto: '√2 es más o menos 1,41, menor que 2: el punto está dentro.' }],
      respuesta: [MR('Sí: está a √2 del centro')] },
    { nivel: 2, titulo: 'Una distancia grande',
      enunciado: ['¿Qué distancia hay entre −2 + i y 3 − 11i?'], datos: [DD.dist, DD.mod],
      solucion: [{ texto: 'La resta, parte con parte:', ecuacion: ['3 − (−2) = 5', SEP, '−11 − 1 = −12'] },
        { texto: 'Y su módulo:', ecuacion: ['√(5² + (−12)²) = √169 = 13'] }],
      respuesta: [MR('13')] },
    { nivel: 2, titulo: 'Un centro con dos signos',
      enunciado: ['¿Cuál es el centro de |z − 1 + 4i| = 2?'], datos: [DD.circ],
      solucion: [{ texto: 'Se agrupa lo que se resta a z:', ecuacion: ['z − 1 + 4i = z − (1 − 4i)'] },
        { texto: 'El centro tiene parte real 1 y parte imaginaria −4.' }],
      respuesta: ['Centro ', MR('1 − 4i')] },
    { nivel: 2, titulo: 'El área de un disco',
      enunciado: ['¿Cuál es el área de la región |z − 2| ≤ 3?'], datos: [DD.disco, DD.areaC],
      solucion: [{ texto: 'Es un disco de radio 3; dónde está su centro no cambia el área.', ecuacion: ['π·3² = 9π'] }],
      respuesta: [MR('9π')] },
    { nivel: 2, titulo: 'Puntos del borde',
      enunciado: ['¿Qué puntos de la circunferencia |z − (1 + i)| = 5 tienen parte real 4?'], datos: [DD.circ, DD.mod, 'z = 4 + yi, con y real'],
      figura: PL({ ventana: [-5, -5, 7, 7], cada: 2, circulos: [{ c: [1, 1], r: 5, color: 'i' }], puntos: [pt([1, 1], 'i', 'z₀')], segmentos: [{ de: [4, -5], a: [4, 7], discontinua: true }] }),
      solucion: [{ texto: 'La resta con el centro es 3 + (y − 1)i, y su módulo vale 5:', ecuacion: ['3² + (y − 1)² = 25', SEP, '(y − 1)² = 16'] },
        { texto: 'Entonces y − 1 vale 4 o −4: hay dos puntos.' }],
      respuesta: [MR('4 + 5i'), ' y ', MR('4 − 3i')] },
    { nivel: 3, titulo: 'El área de un anillo',
      enunciado: ['¿Cuál es el área de la región 2 ≤ |z| ≤ 4?'],
      alternativas: ['4π', '12π', '16π', '20π', '2π'],
      datos: [DD.disco, DD.areaC],
      figura: PL({ ventana: [-5, -5, 5, 5], cada: 2, circulos: [{ r: 2, r2: 4, relleno: true, color: 'f' }] }),
      solucion: [
        { texto: 'Es un anillo: el disco de radio 4 sin el disco de radio 2.', ecuacion: ['π·4² − π·2² = 16π − 4π'] },
        { texto: '4π y 16π son un solo disco. 20π suma los dos. 2π resta los radios y no los eleva: π·(4 − 2) = 2π.' },
      ],
      respuesta: [MR('12π')] },
    { nivel: 3, titulo: 'El punto más lejano',
      enunciado: ['Entre los complejos del disco |z − (3 + 4i)| ≤ 2, ¿cuál es el mayor valor de |z|?'],
      alternativas: ['5', '2', '3', '7', '9'],
      datos: [DD.disco, DD.mod, '|z| es la distancia de z al origen'],
      figura: PL({ ventana: [-1, -1, 7, 7], numeros: false, circulos: [{ c: [3, 4], r: 2, color: 'i', relleno: true }], puntos: [pt([3, 4], 'i', 'z₀')] }),
      solucion: [
        { texto: 'El centro está a 5 del origen:', ecuacion: ['√(3² + 4²) = 5'] },
        { texto: 'El punto más lejano está un radio más allá del centro, en la misma dirección:', ecuacion: ['5 + 2 = 7'] },
        { texto: '5 es el centro y 2, el radio solo. 3 es el menor valor, 5 − 2. 9 suma las partes del centro y el radio.' },
      ],
      respuesta: ['mayor |z| = ', MR('7')] },
    { nivel: 3, titulo: 'Distancia entre dos potencias',
      enunciado: ['Si ', Z, ' = (1 + i)² y ', Wt, ' = (1 − i)⁴, ¿qué distancia hay entre sus puntos?'],
      alternativas: ['2√5', '6', '20', '2', '2√3'],
      datos: [DD.dist, DD.mod, DD.producto],
      solucion: [
        { texto: 'Las potencias, con el cuadrado primero:', ecuacion: ['(1 + i)² = 2i', SEP, '(1 − i)⁴ = (−2i)² = −4'] },
        { texto: 'La resta es 2i − (−4) = 4 + 2i:', ecuacion: ['√(4² + 2²) = √20 = 2√5'] },
        { texto: '6 suma las partes y 2 las resta. 20 no saca la raíz. 2√3 resta los cuadrados, 16 − 4, en vez de sumarlos.' },
      ],
      respuesta: [MR('2√5')] },
    { nivel: 3, titulo: 'Una circunferencia y una recta',
      enunciado: ['Dos complejos cumplen a la vez |z| = 5 y Re(z) = 3. ¿Qué distancia hay entre ellos?'],
      alternativas: ['3', '4', '5', '6', '8'],
      datos: [DD.partes, DD.circ, DD.mod, DD.dist],
      figura: PL({ ventana: [-6, -6, 6, 6], cada: 2, circulos: [{ r: 5 }], segmentos: [{ de: [3, -6], a: [3, 6], discontinua: true }] }),
      solucion: [
        { texto: 'Con parte real 3 y módulo 5:', ecuacion: ['3² + b² = 25', SEP, 'b = 4 o b = −4'] },
        { texto: 'Son 3 + 4i y 3 − 4i, uno encima del otro:', ecuacion: ['4 − (−4) = 8'] },
        { texto: '4 es la distancia de cada uno al eje real. 3 y 5 son datos. 6 dobla la parte real.' },
      ],
      respuesta: [MR('8')] },
    { nivel: 3, titulo: 'El punto más cercano',
      enunciado: ['Entre los complejos del disco |z − (5 − 12i)| ≤ 3, ¿cuál es el menor valor de |z|?'],
      alternativas: ['13', '3', '10', '16', '14'],
      datos: [DD.disco, DD.mod, '|z| es la distancia de z al origen'],
      solucion: [
        { texto: 'El centro está a 13 del origen:', ecuacion: ['√(5² + (−12)²) = 13'] },
        { texto: 'El punto más cercano está un radio antes de llegar al centro:', ecuacion: ['13 − 3 = 10'] },
        { texto: '13 es el centro y 3, el radio solo. 16 es el mayor valor. 14 suma las partes del centro, 17, y le resta el radio.' },
      ],
      respuesta: ['menor |z| = ', MR('10')] },
  ];

  // «En el mundo» de la idea 6. Instituto Geofísico del Perú (IGP), reportes del volcán Sabancaya: recomienda no
  // acercarse a un radio menor de 12 km del cráter (alerta naranja; POR VERIFICAR el reporte vigente al publicar).
  // Cuenta: 9² + 8² = 145 > 144 = 12².
  const MUNDO_6 = {
    hecho: 'El volcán tiene una zona prohibida redonda',
    parrafos: [
      'El Sabancaya, en Arequipa, es uno de los volcanes más activos del Perú. Cuando lanza ceniza y fragmentos de roca, el Instituto Geofísico del Perú recomienda no acercarse a menos de cierta distancia del cráter. En sus reportes de 2023 y 2024, esa distancia fue de 12 kilómetros; el IGP la revisa según cómo esté el volcán.',
      ['En el mapa, esa recomendación es una región del plano: todos los puntos que están a menos de 12 kilómetros del cráter. Si el cráter es el punto z₀ y cada lugar es un punto z, con las distancias en kilómetros, la zona se escribe así:',
        { linea: ['|z − z₀| < 12'] }],
    ],
    pregunta: {
      texto: 'Con el cráter en el origen y los ejes en kilómetros, un mirador está en el punto 9 + 8i. ¿Queda dentro de la zona de 12 km?',
      opciones: [
        { id: 'c', texto: 'No: está a √145 km, apenas más de 12', correcta: true },
        { id: 'partes', texto: 'Sí: sus dos partes son menores que 12', error: 'TAL-PARTE-MENOR', siFuera: 'Bien comparar con 12. Pero lo que se compara es la distancia al cráter, que es el módulo: la hipotenusa mide más que cada parte.' },
        { id: 'suma', texto: 'No: está a 17 km del cráter', error: 'TAL-SUMA-PARTES', siFuera: 'Bien concluir que queda fuera. Pero la distancia no es 9 + 8: en línea recta es la hipotenusa, que mide menos que la suma de las partes.' },
      ],
      porque: 'La distancia al cráter es el módulo de 9 + 8i. Como 81 + 64 = 145 y 12 · 12 = 144, el mirador queda fuera por muy poco.',
    },
    fuente: 'IGP, Centro Vulcanológico Nacional: reportes diarios del Sabancaya (18 sep 2023, 19 abr 2024), no acercarse a menos de 12 km.',
    voz: 'Esto pasa de verdad: una región con centro y radio.',
  };

  // El juego: z₀ = 1 − i fijo y z libre; se ve el tramo que los une y la lectura dice su largo. No se dibuja ninguna
  // circunferencia (es la predicción).
  const C6 = [1, -1];
  const dibujoDist = v => {
    const z = [v.a, v.b];
    return PL({ ventana: [-5, -7, 7, 5], cada: 2, puntos: [pt(C6, 'i', 'z₀'), pt(z, 'o', 'z')], segmentos: [{ de: C6, a: z, color: 'f' }],
      alt: `Plano complejo: el punto fijo z₀ = ${fz(C6)}, el punto z = ${fz(z)} y el tramo que los une.` });
  };
  const d2 = v => (v.a - C6[0]) ** 2 + (v.b - C6[1]) ** 2;
  const CIRC6 = { ventana: [-2, -3, 6, 5], puntos: [pt([2, 1], 'i', '2 + i')] };
  const regiones = {
    id: 'regiones',
    titulo: 'El módulo mide distancias',
    pregunta: '¿Qué figura forman todos los complejos que están a la misma distancia de uno fijo?',
    temas: ['Regiones en el plano complejo'],
    pieza: 'alg-complejo',
    aprendizaje: '|z − z₀| es la distancia entre z y z₀; |z − z₀| = R es una circunferencia de centro z₀, y con ≤, un disco.',
    actividad: 'Mover el punto z y medir su distancia a un punto fijo.',
    // Lee: el aspersor y la distancia como módulo de una resta. No dice qué figura forman los puntos (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El aspersor del jardín', texto: 'En el jardín del colegio, el aspersor lanza agua hasta 3 metros. Moja todo lo que está a 3 metros o menos de él, en cualquier dirección, y lo demás queda seco.',
          pieza: 'alg-complejo', dibujo: OBJ('aspersor') },
        { titulo: 'Restar es medir', texto: ['La flecha z − w va del punto w al punto z. Por eso su largo, |z − w|, es la distancia entre los dos puntos del plano. Se calcula restando parte con parte y sacando el módulo.'],
          ecuacion: ['(7 + 7i) − (1 − i) = 6 + 8i', SEP, ab('6 + 8i'), ' = 10'] },
        { titulo: 'Qué mirar al jugar', texto: ['El punto turquesa es ', Z0, ' = 1 − i, y no se mueve. Mueve ', Z, ': la lectura dice a qué distancia está de z₀. Busca varios puntos que estén a la misma distancia.'] },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'El punto z₀ = 1 − i está fijo. Mueve z y lee a qué distancia queda de z₀.',
      mision: {
        texto: 'Pon z a distancia 5 de z₀, sin compartir con él ninguna de sus partes.',
        logrado: v => d2(v) === 25 && v.a !== C6[0] && v.b !== C6[1],
        bien: 'Listo: la resta tiene partes 3 y 4, y mide 5. Hay más puntos así.',
        pista: 'La resta z − z₀ tiene que tener partes 3 y 4, con cualquier signo.',
      },
      voz: 'La distancia es el módulo de la resta.',
      leyenda: [{ s: Z0, t: 'el punto fijo, 1 − i' }, { s: Z, t: 'el punto que mueves' }, { s: MR('|z − z₀|'), t: 'la distancia entre los dos' }],
      controles: [
        { id: 'a', etiqueta: 'a, parte real de z', min: -4, max: 6, paso: 1, inicio: 3, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'b, parte imaginaria de z', min: -6, max: 4, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
      ],
      dibujo: v => ({ datos: dibujoDist(v).datos, estado: {} }),
      lectura: v => [MR('|z − z₀|'), ` = √(${f((v.a - C6[0]) ** 2)} + ${f((v.b - C6[1]) ** 2)}) = ${raiz(d2(v))}`],
      arrastres: [manija(dibujoDist, 'a', 'b', 'punto-z', 'punto z', 'c-o')],
      minimo: 3,
    },
    predice: {
      pregunta: 'Si marcaras todos los complejos z, no solo los de la cuadrícula, que cumplen |z − (2 + i)| = 3, ¿qué figura formarían?',
      datos: ['|z − (2 + i)| es la distancia entre el punto z y el punto 2 + i'],
      voz: 'Imagina muchos z que cumplen. ¿Dónde caen?',
      opciones: [
        { id: 'c', texto: 'Una circunferencia de centro 2 + i y radio 3', correcta: true },
        { id: 'origen', texto: 'Una circunferencia de centro 0 y radio 3', error: 'CX36', siFuera: 'Bien: es una circunferencia de radio 3. Pero la distancia se mide desde 2 + i, que es lo que se resta, no desde el origen.' },
        { id: 'signo', texto: 'Una circunferencia de centro −2 − i y radio 3', error: 'TAL-CENTRO-SIGNO', siFuera: 'Bien la figura y el radio. Pero el centro es el complejo que se resta a z, tal como está: 2 + i, sin cambiarle los signos.' },
        { id: 'recta', texto: 'Una recta que pasa por 2 + i', error: 'TAL-RECTA', siFuera: 'Bien fijarte en 2 + i. Pero en una recta las distancias a ese punto cambian; aquí todos los puntos están a 3, y además 2 + i no cumple.' },
      ],
      dibujo: PL(CIRC6),
      revelar: PL(Object.assign({}, CIRC6, { circulos: [{ c: [2, 1], r: 3, color: 'f' }] })),
      coincide: 'Coincide: todos los puntos a distancia 3 de 2 + i forman una circunferencia con ese centro y ese radio.',
      noCoincide: 'Revisemos: |z − (2 + i)| es la distancia de z a 2 + i. Los puntos que están a 3 de un punto fijo forman una circunferencia con centro en él.',
    },
    mira: {
      haz: ['Marca cuatro puntos fáciles', 'Junta todos los demás', 'Incluye los de adentro', 'Quédate con los de afuera'],
      pieza: 'alg-complejo',
      datos: { ventana: [-2, -3, 6, 5], puntos: [pt([2, 1], 'i', 'z₀', { desde: 1 }), pt([5, 1], 'f', '', { desde: 2 }), pt([2, 4], 'f', '', { desde: 2 }), pt([-1, 1], 'f', '', { desde: 2 }), pt([2, -2], 'f', '', { desde: 2 })],
        segmentos: [{ de: [2, 1], a: [5, 1], color: 'f', rotulo: '3', desde: 2, hasta: 3 }], circulos: [{ c: [2, 1], r: 3, color: 'f', desde: 3, hasta: 3 }, { c: [2, 1], r: 3, color: 'f', relleno: true, desde: 4 }] },
      voz: 'Primero cuatro puntos; después, todos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El punto fijo es z₀ = 2 + i. Se buscan los z que están a distancia 3 de él.' },
        { estado: { corte: 2 }, texto: 'Cuatro son fáciles: 3 a la derecha, 3 arriba, 3 a la izquierda y 3 abajo. Son 5 + i, 2 + 4i, −1 + i y 2 − 2i.' },
        { estado: { corte: 3 }, texto: 'Entre ellos hay infinitos más, en todas las direcciones. Juntos forman una circunferencia de centro z₀ y radio 3.', ecuacion: [ab(['z − ', Z0]), ' = 3'] },
        { estado: { corte: 4 }, texto: 'Si se pide «menor o igual», entran también los puntos de adentro: es un disco, como el círculo que moja el aspersor.', ecuacion: [ab(['z − ', Z0]), ' ≤ 3'] },
        { estado: { corte: 4, final: true }, texto: 'Con «mayor o igual» queda todo lo de fuera, con el borde. Y entre dos radios, un anillo.' },
      ],
    },
    regla: {
      texto: '|z − z₀| es la distancia entre z y z₀. Por eso |z − z₀| = R es la circunferencia de centro z₀ y radio R. Con ≤ se agrega todo su interior y es un disco; con ≥ queda lo de fuera; entre dos radios, un anillo. Adentro de las barras, el centro va restando: |z + 2| es |z − (−2)|.',
      ecuacion: [ab(['z − ', Z0]), ' = R: circunferencia', SEP, ab(['z − ', Z0]), ' ≤ R: disco', SEP, '|z − (2 + i)| ≤ 3: ', MR('centro 2 + i, radio 3')],
      condicion: 'R es positivo. Con < o > el borde no entra en la región y se dibuja punteado. Si el centro se lee con los signos de adentro, la figura queda en otro lugar del plano.',
      voz: 'Un módulo de una resta es una distancia.',
      dibujo: PL(Object.assign({}, CIRC6, { circulos: [{ c: [2, 1], r: 3, color: 'f', relleno: true }] })),
    },
    mundo: MUNDO_6,
    resuelve: { pieza: 'alg-complejo', generar: s => resolverCaso(TIPOS6, s) },
    ahoraTu: { pieza: 'alg-complejo', voz: 'Escribe la resta como z − (centro): el centro va con sus signos.', generar: s => ahoraCaso(TIPOS6, s) },
  };

  // ---------- Glosario (por idea; ningún término dice la respuesta de la Predice de su idea) ----------
  // «número complejo», «conjugado» y «opuesto» van como locales (10 dic): el curso ya los define en Ecuaciones polinomiales
  // (con i antes de presentarla), Productos notables (el conjugado de un binomio) y Valor absoluto (el opuesto de un real).
  const GLOSARIO = [
    // Idea 1. Ninguno resta dos complejos ni dice que un real es un complejo (la predicción).
    { termino: 'número complejo', local: true, formas: ['número complejo', 'números complejos', 'complejo', 'complejos'], def: 'Número de la forma a + bi, con a y b reales: junta dos números en uno solo.',
      simple: 'Un dato doble: cuánto a lo ancho y cuánto hacia arriba.', ver: ['parte real', 'parte imaginaria'],
      ejemplos: ['3 + 2i.', '−2 − i.', '4i − 1, que es −1 + 4i.'] },
    { termino: 'parte real', formas: ['parte real', 'partes reales'], simbolo: 'Re(z)', def: 'En z = a + bi, el número a: lo que el punto avanza sobre el eje real.',
      simple: 'Cuánto va a lo ancho: a la derecha o a la izquierda.', ver: ['parte imaginaria'],
      ejemplos: ['Re(7 − 2i) = 7.', 'Re(−4 + i) = −4.', 'Re(5i − 2) = −2.'] },
    { termino: 'parte imaginaria', formas: ['parte imaginaria', 'partes imaginarias'], simbolo: 'Im(z)', def: 'En z = a + bi, el número b, con su signo y sin la i.',
      simple: 'Cuánto sube o baja: el número que acompaña a la i.', ver: ['parte real'],
      ejemplos: ['Im(7 − 2i) = −2.', 'Im(4 + i) = 1.', 'Im(5i − 2) = 5.'] },
    { termino: 'plano complejo', formas: ['plano complejo'], def: 'Plano con el eje real a lo ancho y el imaginario hacia arriba: cada complejo es un punto.',
      simple: 'El mapa donde cada uno de estos números tiene su lugar.', ver: ['número complejo'],
      ejemplos: ['3 + 2i es el punto (3; 2).', '−4 + i queda a la izquierda y arriba.', '2i está sobre el eje imaginario.'] },
    // Idea 2. Ninguno dice cuánto vale i · i (la predicción): eso está en la regla.
    { termino: 'unidad imaginaria', formas: ['unidad imaginaria'], simbolo: 'i', def: 'El número i: la flecha de largo 1 que apunta hacia arriba en el plano complejo.',
      simple: 'Un paso hacia arriba, como el 1 es un paso a la derecha.', ver: ['parte imaginaria'],
      ejemplos: ['En 3 + 2i hay 2 de ellas.', 'Es el punto (0; 1).', '5i son cinco pasos hacia arriba.'] },
    { termino: 'sentido antihorario', formas: ['sentido antihorario'], def: 'El sentido de giro contrario al de las agujas del reloj.',
      simple: 'Girar al revés que las agujas del reloj.', ver: ['unidad imaginaria'],
      ejemplos: ['De la derecha hacia arriba.', 'Así se miden los ángulos en el plano.', 'Un molinete que pasa de apuntar al este a apuntar al norte.'] },
    { termino: 'imaginario puro', formas: ['imaginario puro', 'imaginarios puros'], def: 'Complejo con parte real 0 y parte imaginaria distinta de 0: está sobre el eje imaginario.',
      simple: 'Un número que solo sube o baja: no va a lo ancho.', ver: ['parte real'],
      ejemplos: ['3i.', '−i.', '2 + 3i no lo es: tiene parte real.'] },
    // Idea 3. Ninguno multiplica 4 + i por su conjugado (la predicción).
    { termino: 'conjugado', local: true, formas: ['conjugado', 'conjugados', 'conjugar'], simbolo: 'z̄', def: 'El complejo con la misma parte real y la parte imaginaria de signo contrario: el reflejo en el eje real.',
      simple: 'El reflejo de un número, como el de un cerro en el lago.', ver: ['módulo'],
      ejemplos: ['El de 3 + 2i es 3 − 2i.', 'El de −1 − 5i es −1 + 5i.', 'El de 7 es 7.'] },
    { termino: 'módulo', formas: ['módulo', 'módulos'], simbolo: '|z|', def: 'El largo de la flecha de un complejo: su distancia al origen, √(a² + b²).',
      simple: 'Qué tan lejos del origen está el número.', ver: ['conjugado'],
      ejemplos: ['|3 + 4i| = 5.', '|−6| = 6.', '|1 + i| = √2.'] },
    { termino: 'opuesto', local: true, formas: ['opuesto', 'opuestos'], def: 'El complejo −z: las dos partes con el signo cambiado; la misma flecha, apuntando al revés.',
      simple: 'El mismo camino, hecho de vuelta.', ver: ['conjugado'],
      ejemplos: ['El de 3 + 2i es −3 − 2i.', 'Sumado con el número da 0.', 'No es el conjugado: cambia los dos signos.'] },
    // Idea 4. Ninguno divide dos complejos en forma polar (la predicción). «argumento» es local: en verbal es otra cosa.
    { termino: 'forma binómica', formas: ['forma binómica'], def: 'Escribir un complejo con sus dos partes: a + bi.',
      simple: 'Dar el número con sus dos pasos: a lo ancho y hacia arriba.', ver: ['forma polar'],
      ejemplos: ['3 − 2i.', '√3 + i.', 'Es la más cómoda para sumar y restar.'] },
    { termino: 'forma polar', formas: ['forma polar'], def: 'Escribir un complejo con su módulo r y su argumento θ: r cis θ.',
      simple: 'Dar el número como en un radar: a qué distancia y hacia dónde.', ver: ['argumento', 'módulo'],
      ejemplos: ['i mide 1 y apunta a 90°: es cis 90°.', '−5 es 5 cis 180°.', 'Es la más cómoda para multiplicar.'] },
    { termino: 'argumento', local: true, formas: ['argumento', 'argumentos'], simbolo: 'θ', def: 'El ángulo de la flecha de un complejo con el eje real positivo, en sentido antihorario.',
      simple: 'Hacia dónde apunta la flecha, dicho con un ángulo.', ver: ['forma polar'],
      ejemplos: ['El de i es 90°.', 'El de −1 es 180°.', 'El de 1 + i es 45°.'] },
    { termino: 'forma exponencial', formas: ['forma exponencial'], def: 'Escribir un complejo como r·eⁱᶿ, con el argumento θ en radianes: es otra escritura de r cis θ.',
      simple: 'La forma polar, escrita más corta y con el ángulo en radianes.', ver: ['forma polar'],
      ejemplos: ['2·eⁱᶿ con θ = π/2 es 2i.', 'π rad son 180°.', 'Con θ = π y r = 1 sale −1.'] },
    // Idea 5. Ninguno dice cuántas soluciones tiene u⁴ = 1 (la predicción).
    { termino: 'fórmula de De Moivre', formas: ['fórmula de De Moivre', 'De Moivre'], def: 'Al elevar a la n, el módulo se eleva a la n y el argumento se multiplica por n.',
      simple: 'La receta para elevar: el largo se eleva, el ángulo se multiplica.', ver: ['raíz n-ésima'],
      ejemplos: ['(2 cis 30°)³ = 8 cis 90°.', '(cis 60°)² = cis 120°.', 'Con módulo 1, las potencias solo giran.'] },
    { termino: 'raíz n-ésima', formas: ['raíz n-ésima', 'raíces n-ésimas'], def: 'Complejo que, elevado a la n, da el complejo dado.',
      simple: 'Un número que, multiplicado n veces por sí mismo, da otro.', ver: ['fórmula de De Moivre'],
      ejemplos: ['2 cis 30° es raíz cúbica de 8 cis 90°.', '3i es raíz cuadrada de −9.', 'Con n = 2 se llama raíz cuadrada.'] },
    // Idea 6. Ninguno dice qué figura es |z − (2 + i)| = 3 (la predicción).
    { termino: 'disco', formas: ['disco', 'discos'], def: 'Una circunferencia junto con todos los puntos de su interior.',
      simple: 'Un círculo relleno, como la mancha que deja un vaso.', ver: ['anillo'],
      ejemplos: ['Lo que moja un aspersor.', 'Una moneda vista desde arriba.', 'El borde puede entrar o no, según el signo.'] },
    { termino: 'anillo', formas: ['anillo', 'anillos'], def: 'La región entre dos circunferencias con el mismo centro.',
      simple: 'Un círculo relleno al que se le quitó el centro.', ver: ['disco'],
      ejemplos: ['Una arandela.', 'Los puntos que están a más de 2 y a menos de 4 de un centro.', 'Una rosquilla vista desde arriba.'] },
  ];

  // ---------- Unidad ----------
  const LETRAS = {
    z: 'el primer número complejo', w: 'el segundo número complejo', u: 'un tercer complejo, o el complejo que se busca',
    z_0: 'el centro de una circunferencia o de un disco', 'z₀': 'el centro de una circunferencia o de un disco',
    a: 'la parte real de z', b: 'la parte imaginaria de z', c: 'la parte real de w', d: 'la parte imaginaria de w', i: 'la unidad imaginaria',
    x: 'un número real que se busca', y: 'otro número real que se busca', m: 'un número real que se busca',
    r: 'el módulo de un complejo', R: 'el radio de una circunferencia o de un disco', 'θ': 'el argumento de un complejo',
    n: 'el exponente de una potencia o el índice de una raíz: un entero positivo', k: 'el número de cada raíz: 0, 1, …, n − 1', e: 'la base de la forma exponencial, un número fijo',
  };
  const HISTORIA = {
    texto: 'Los complejos no nacieron para resolver ecuaciones cuadráticas sin raíces reales. En el siglo XVI, las fórmulas de ciertas ecuaciones cúbicas con soluciones reales hacían aparecer raíces de números negativos, y Bombelli dio reglas para operar con ellas. Recién hacia 1800, Wessel, Argand y Gauss las dibujaron como puntos de un plano.',
    pregunta: '¿Qué sentido tendría multiplicar una flecha?',
    fuente: { titulo: 'O’Connor y Robertson, Rafael Bombelli — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Bombelli/' },
  };
  const IDEAS = [binomica, giro, conjIdea, polar, raicesIdea, regiones];
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo, de la predicción ni de la misión de su idea, y
  // los cuatro primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (regla
  // resuelve-repite). Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · j: no cambia el tipo).
  const normal = t => plano(t).replace(/\s+/g, ' ').replace(/[.?]$/, '').trim();
  for (const idea of IDEAS) {
    const vetados = new Set([...idea.ejemplos.map(e => normal(e.enunciado)), normal(idea.predice.pregunta), normal(idea.juega.mision.texto)]);
    const baseA = idea.ahoraTu.generar, baseR = idea.resuelve.generar;
    idea.ahoraTu.generar = s => { for (let j = 0; j < 60; j++) { const c = baseA(s + 1260 * j); if (!vetados.has(normal(c.pregunta))) return c; } throw new Error(`${idea.id}: sin caso nuevo`); };
    let primeros = null;
    idea.resuelve.generar = s => {
      if (!primeros) { primeros = new Set(); for (let q = 0; q < 12; q++) primeros.add(normal(idea.ahoraTu.generar(q).pregunta)); }
      for (let j = 0; j < 60; j++) { const c = baseR(s + 1260 * j); const t = normal(c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }
  // ======================= Laboratorio (juego libre, sin preguntas) =======================
  // Mesa «Cuatro lugares del plano complejo» (Mesa 7, 22 dic 2026; docs/3d.md): todo sale de nucleo/complejos3d.js con el
  // motor de plantillas/numeros-complejos. El caracol solo multiplica por i (nunca por −i, la Predice de la idea 2, cambiada
  // el 22 dic porque el piso 2 dejaba ver la anterior); y en el lago no se multiplica z por z̄ (la Predice de la idea 3).
  // El puente no pide saber ecuaciones cuadráticas: la altura (x − a)² + b² va escrita sobre el cable y en la lectura.
  const c3 = val => complejos3d().escena(val);
  const LUGARES = [{ valor: 'escalera', texto: 'Caracol' }, { valor: 'lago', texto: 'Lago' }, { valor: 'patio', texto: 'Patio' }, { valor: 'puente', texto: 'Puente' }];
  const mesaLugares3d = {
    id: 'lugares-3d', titulo: 'Cuatro lugares del plano complejo', pieza: 'alg-complejos-3d',
    consigna: 'Mueve z = a + bi y gira la escena. En el puente, cada número x tiene altura (x − a)² + b², dibujada a un tercio.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: LUGARES, inicio: 'escalera' },
      { id: 'a', etiqueta: 'a', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
      { id: 'b', etiqueta: 'b', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0 },
      { id: 't', etiqueta: 'avance', min: 0, max: 8, paso: 0.05, inicio: 0, decimales: 2, auto: { velocidad: 0.8, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: c3(val).datos, estado: {} }),
    lectura: val => {
      const r = c3(val), tx = complejos3d().texto, v = s => ({ v: 'c-f', t: s });
      if (r.caso === 'escalera') return [`Piso ${r.pisos}: z multiplicado ${r.pisos} ${r.pisos === 1 ? 'vez' : 'veces'} por i da `, v(tx(r.res))];
      if (r.caso === 'lago') return ['Cima ', { v: 'c-o', t: tx(r.z) }, ', reflejo ', v(tx(r.res))];
      if (r.caso === 'patio') return ['Termina en ', v(tx(r.res)), `, a ${r.moduloTexto} de la fuente`];
      return [`${r.altura} vale 0 en `, { v: 'c-o', t: tx(r.z) }, ' y ', v(tx(r.res))];
    },
    invitaciones: [
      { texto: 'En el caracol, pausa en un piso alto donde la flecha vuelva a ser z.',
        logrado: val => val.caso === 'escalera' && val.t >= 4 && Math.abs(val.t % 4) < 1e-6,
        bien: 'Cuatro giros de 90° son una vuelta entera: la flecha se repite cada cuatro pisos.',
        pista: 'Cuenta cuántos giros de 90° completan una vuelta. El avance es el número de piso.' },
      { texto: 'En el lago, guarda dos cerros distintos a la misma distancia del origen.',
        logrado: (val, gs) => val.caso === 'lago' && gs.some(p => p.caso === 'lago' && p.a === val.a && p.b === val.b)
          && gs.some(p => p.caso === 'lago' && (p.a !== val.a || p.b !== val.b) && p.a * p.a + p.b * p.b === val.a * val.a + val.b * val.b),
        bien: 'Las dos flechas miden lo mismo, √(a² + b²), aunque apunten a lugares distintos.',
        pista: 'Guarda un cerro, cambia solo el signo de a y guarda el otro.' },
      { texto: 'En el patio, haz que la caminata termine otra vez en la fuente.',
        logrado: val => val.caso === 'patio' && c3(val).moduloRes < 1e-9,
        bien: 'z es el opuesto de w: la suma es 0 y no queda distancia que medir.',
        pista: 'El segundo tramo avanza 2 y baja 2. ¿Qué primer tramo lo deshace?' },
      { texto: 'En el patio, logra que el mástil mida justo 5.',
        logrado: val => val.caso === 'patio' && Math.abs(c3(val).moduloRes - 5) < 1e-9,
        bien: 'El mástil mide el módulo de la suma: su distancia a la fuente.',
        pista: 'Lleva el final sobre el eje real, a 5 de la fuente.' },
      { texto: 'En el puente, haz que el arco toque el agua en 3i y en −3i.',
        logrado: val => val.caso === 'puente' && val.a === 0 && val.b === 3,
        bien: 'Con x = 3i, la altura es (3i)² + 9 = −9 + 9 = 0.',
        pista: 'El arco está parado sobre el número a, y sus apoyos se separan según b.' },
    ],
  };
  const laboratorio = [mesaLugares3d];

  return {
    unidad: 'algebra.numeros-complejos',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/alg-complejo.js', '/plantillas/numeros-complejos/motor.js', '/nucleo/complejos3d.js', '/nucleo/kit/piezas/alg-complejos-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-vereda.js', '/app/sala/holo-barrio.js', '/contenido/escenas/algebra/numeros-complejos.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    glosario: GLOSARIO,
    ideas: IDEAS,
    laboratorio,
    laboratorioIdeas: { 'lugares-3d': ['forma-binomica', 'por-i-gira', 'conjugado-modulo', 'raices'] },
  };
});
