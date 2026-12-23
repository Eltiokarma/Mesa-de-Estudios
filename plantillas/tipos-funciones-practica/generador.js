/*
 * Generador «Tipos de funciones e inversa»: la práctica de las cinco ideas de algebra.tipos-de-funciones-e-inversa
 * (contenido/teoria/algebra/tipos-de-funciones-e-inversa.js). Formato "predicciones" (docs/arquitectura.md). Funciona en
 * el navegador (window.Generadores['tipos-funciones-practica']) y en Node (require). No usa ningún motor ni el código de
 * la teoría: las cuentas se hacen aquí, y generador.test.js las rehace por otro camino.
 *
 * Propuesta: docs/etapa19/propuesta-algebra-funciones-inversa.md. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos
 * pasos, 3 de examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cinco con el mismo peso.
 *   paridad     simetria (1) · tipo-formula (2) · parametros (3)
 *   monotona    extremo-recta (1) · rango-recta (2) · minimo-parabola (3)
 *   inyectiva   otra-entrada (1) · tipo-funcion (2) · menor-a (3)
 *   inversa     inversa-valor (1) · inversa-recta (2) · inversa-cociente (3)
 *   modelacion  vaciado (1) · tarifa (2) · corral (3)
 *
 * Colores, como en la teoría: la entrada x naranja (o), la salida y turquesa (i), lo que se pide violeta (f).
 * Datos (contrato, punto 13): las definiciones y reglas que hacen falta; nunca el paso hecho ni la respuesta.
 * Errores: los mismos códigos TFI-* de la teoría, hipótesis de diseño (docs/investigacion/etapa20/
 * algebra.tipos-de-funciones-e-inversa.md, sin cotejar con el original); TFI-INV-RECIPROCO es el error de leer f⁻¹ como
 * 1/f, documentado en esa misma investigación. Cada explicación empieza por lo que el alumno hizo bien y dice lo que da
 * su error. La práctica no repite ninguna Predice de la unidad.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'tipos-funciones-practica';
  const TEO = 'contenido/teoria/algebra/tipos-de-funciones-e-inversa.js';
  const INV = 'docs/investigacion/etapa20/algebra.tipos-de-funciones-e-inversa.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const signo = n => (n < 0 ? `− ${f(-n)}` : `+ ${f(n)}`);
  const lin = (a, b) => { const t = a === 1 ? 'x' : a === -1 ? '−x' : `${f(a)}x`; return b === 0 ? t : `${t} ${signo(b)}`; };
  const cuadE = (b, c) => `x²${b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : f(Math.abs(b))}x` : ''}${c ? ` ${signo(c)}` : ''}`;
  const cuadH = (h, k) => `${h === 0 ? 'x²' : `(x ${signo(-h)})²`}${k ? ` ${signo(k)}` : ''}`;
  const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const fr = (n, d) => { if (d === 0) return null; if (d < 0) { n = -n; d = -d; } const g = mcd(n, d); return d / g === 1 ? f(n / g) : `${n < 0 ? '−' : ''}${Math.abs(n / g)}/${d / g}`; };
  const inter = (a, b, ia = '[', ib = ']') => `${ia}${f(a)}; ${f(b)}${ib}`;

  const VARS = { x: { nombre: 'la entrada', color: 'o' }, y: { nombre: 'la salida', color: 'i' }, X: { nombre: 'lo que se pide', color: 'f' } };
  const TXo = () => v('x', 'x'), TX = t => v('X', t);

  // ---- Errores ----
  const DOC = { 'TFI-INV-RECIPROCO': 'parcial' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? INV : TEO });
  const et = (id, texto, explicar) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion: explicar(texto) }, resp(id)));

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    par: 'Función par: f(−x) = f(x) para todo x del dominio',
    impar: 'Función impar: f(−x) = −f(x) para todo x del dominio',
    potencias: '(−x) elevado a una potencia par es igual; a una impar, cambia de signo',
    recta: 'Una recta crece si su pendiente es positiva y decrece si es negativa',
    bordes: 'Si un borde no está en el dominio, su salida no está en el rango',
    completar: 'x² + bx + c = (x + b/2)² + c − (b/2)²',
    extremos: 'En un intervalo, los extremos están en los bordes o donde la función cambia de sentido',
    inyectiva: 'Una función inyectiva da salidas distintas a entradas distintas',
    sobre: 'Una función sobreyectiva tiene por rango todo el codominio',
    biyectiva: 'Una función biyectiva es inyectiva y sobreyectiva a la vez',
    flecha: 'f: A → B dice que el dominio es A y el codominio es B',
    inversa: 'Si f(a) = b, entonces f⁻¹(b) = a',
    hallar: 'Para hallar f⁻¹: de y = f(x) se despeja x y se cambian los nombres',
    rec: 'f⁻¹ no es 1/f: el −1 no es un exponente',
    vaciar: 'Un tanque que pierde r litros por minuto: V = V₀ − rt',
    tarifa: 'El costo es la tarifa fija más el precio por kilómetro por los kilómetros',
    // Auditoría (23 dic): la fórmula general del perímetro, no el atajo «el otro mide P/2 − x» (punto 13).
    corral: 'Perímetro de un rectángulo: P = 2·(lado + otro lado)',
    area: 'Área de un rectángulo: lado · otro lado',
    vertice: 'Una parábola que abre hacia abajo tiene su máximo en el vértice, a la mitad de sus ceros',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    paridad: ['simetria', 'tipo-formula', 'parametros'],
    monotona: ['extremo-recta', 'rango-recta', 'minimo-parabola'],
    inyectiva: ['otra-entrada', 'tipo-funcion', 'menor-a'],
    inversa: ['inversa-valor', 'inversa-recta', 'inversa-cociente'],
    modelacion: ['vaciado', 'tarifa', 'corral'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = {
    simetria: 1, 'tipo-formula': 2, parametros: 3, 'extremo-recta': 1, 'rango-recta': 2, 'minimo-parabola': 3,
    'otra-entrada': 1, 'tipo-funcion': 2, 'menor-a': 3, 'inversa-valor': 1, 'inversa-recta': 2, 'inversa-cociente': 3,
    vaciado: 1, tarifa: 2, corral: 3,
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cinco ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'simetria', 'papel-2': 'rango-recta', 'papel-3': 'tipo-funcion', 'papel-4': 'inversa-valor', 'papel-5': 'tarifa',
    'papel-6': 'parametros', 'papel-7': 'inversa-cociente', 'papel-8': 'corral' };

  // Las Predice de la unidad, que la práctica no repite (su planteamiento, con sus números).
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
  const PREDICE = [/dominio \[−1; 3\]/, /x² − 6x \+ 10/, /\[0; \+∞⟩ → \[0; \+∞⟩/, /2x \+ 6\b/, /1100 L/];
  const repitePredice = pr => PREDICE.some(re => re.test(plano([pr.enunciado, pr.pregunta])));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 800; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && !repitePredice(pr) && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  // Qué errores van: 3 o 4, con los que la correcta no queda como la alternativa central (la que más se parece a todas).
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function subconjuntos(l, k) {
    if (k === 0) return [[]];
    const r = [];
    for (let i = 0; i <= l.length - k; i++) for (const resto of subconjuntos(l.slice(i + 1), k - 1)) r.push([l[i], ...resto]);
    return r;
  }
  function elegirErrores(correcta, pool) {
    const bueno = sub => {
      const al = [correcta, ...sub.map(x => x.texto)], sc = al.map(a => al.reduce((t, b) => t + distancia(a, b), 0)), min = Math.min(...sc);
      return !(sc[0] === min && sc.filter(x => x === min).length === 1);
    };
    for (const k of [4, 3]) for (const sub of subconjuntos(pool, Math.min(k, pool.length))) if (sub.length >= 3 && bueno(sub)) return sub;
    return null;
  }
  function cerrar(rng, semilla, tipo, o) {
    const vistos = new Set([o.correcta]), errores = [];
    for (const x of rng.barajar(o.errores.filter(Boolean))) if (!vistos.has(x.texto) && !/NaN|null|undefined|Infinity/.test(x.texto)) { vistos.add(x.texto); errores.push(x); }
    const elegidos = elegirErrores(o.correcta, errores);
    if (!elegidos) return null;
    const alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores: elegidos, rng });
    if (alternativas.length < 4) return null;
    // La respuesta lleva su unidad cuando la magnitud la tiene (regla papel-unidad); el valor sigue siendo la clave.
    if (o.unidad) for (const a of alternativas) a.texto = `${a.texto} ${o.unidad}`;
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    const variables = Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])]));
    return {
      id: `${ID}#${semilla}`, variables, enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos,
      alternativas, solucion: o.solucion, respuesta: { valor: o.correcta, texto: o.unidad ? `${o.correcta} ${o.unidad}` : o.correcta, unidad: o.unidad || '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }

  // ======================= Idea 1: par e impar =======================
  function simetria(rng) {
    const par = rng.elegir([true, false]), a = rng.entero(2, 9), b = rng.elegir([-9, -7, -5, -4, -3, 3, 4, 5, 7, 9]);
    const bien = par ? b : -b, nombre = par ? 'par' : 'impar';
    return {
      enunciado: [`La función f es ${nombre}, con dominio ℝ, y f(${f(a)}) = ${f(b)}.`], pregunta: [`¿Cuánto vale f(−${f(a)})?`],
      datos: [par ? D.par : D.impar], correcta: f(bien),
      errores: [
        et('TFI-PAR-IMPAR', f(-bien), t => `Bien usar la simetría. Pero f es ${nombre}: f(−${f(a)}) es ${par ? 'igual a' : 'el opuesto de'} f(${f(a)}). Tomándola al revés, sale ${t}.`),
        et('TFI-PAR-ENTRADA', f(-a), t => `Bien cambiar el signo de algo. Pero −${f(a)} es la entrada; se pide la salida, f(−${f(a)}), y no ${t}.`),
        et('TFI-PAR-ENTRADA', f(a), t => `Bien mirar el punto de x = ${f(a)}. Pero ${t} es la entrada, no la salida que se pide.`),
        et('TFI-PAR-CERO', '0', t => `Bien pensar en el origen. Pero ${t} solo es seguro para f(0) en una impar; aquí se pide f(−${f(a)}).`),
      ],
      solucion: [[`Como f es ${nombre}, f(−${f(a)}) = ${par ? '' : '−'}f(${f(a)}).`], [`f(−${f(a)}) = `, TX(f(bien)), '.']],
      _datos: { par, a, b },
    };
  }
  const FAM1 = [
    c => ({ t: `${f(c)}x⁴ − x²`, fn: x => c * x ** 4 - x * x }), c => ({ t: `x³ + ${f(c)}x`, fn: x => x ** 3 + c * x }),
    c => ({ t: `x² + ${f(c)}x`, fn: x => x * x + c * x }), c => ({ t: `x⁵ − ${f(c)}x³`, fn: x => x ** 5 - c * x ** 3 }),
    c => ({ t: `x² − ${f(c)}`, fn: x => x * x - c }), c => ({ t: `x³ + ${f(c)}`, fn: x => x ** 3 + c }), c => ({ t: `|x| + ${f(c)}`, fn: x => Math.abs(x) + c }),
  ];
  const claseDe = fn => { const xs = [0.5, 1, 2]; return xs.every(x => fn(-x) === fn(x)) ? 'Par' : xs.every(x => fn(-x) === -fn(x)) ? 'Impar' : 'Ni par ni impar'; };
  function tipoFormula(rng) {
    const F = rng.elegir(FAM1)(rng.entero(2, 6)), bien = claseDe(F.fn), f1 = F.fn(1), fm1 = F.fn(-1);
    const otros = ['Par', 'Impar', 'Ni par ni impar', 'Es par y también impar'].filter(t => t !== bien);
    const expl = t => t === 'Es par y también impar' ? `Bien buscar la simetría. Pero solo la función que vale 0 en todo ℝ es par e impar a la vez; aquí f(1) = ${f(f1)}.`
      : t === 'Ni par ni impar' ? `Bien comparar f(−x) con f(x). Pero aquí f(−1) = ${f(fm1)} y f(1) = ${f(f1)}, que son ${bien === 'Par' ? 'iguales' : 'opuestos'}, y lo mismo pasa con cada x.`
        : `Bien cambiar x por −x. Pero f(−1) = ${f(fm1)} y f(1) = ${f(f1)}: ${bien === 'Par' ? 'son iguales, no opuestos' : bien === 'Impar' ? 'son opuestos, no iguales' : 'no son iguales ni opuestos'}.`;
    return {
      enunciado: ['La función f(', TXo(), `) = ${F.t} tiene dominio ℝ.`], pregunta: ['¿Qué tipo de función es?'],
      datos: [D.par, D.impar, D.potencias], correcta: bien,
      errores: otros.map(t => et(t === 'Es par y también impar' ? 'TFI-PAR-AMBAS' : 'TFI-PARIDAD', t, expl)),
      solucion: [[`Al cambiar x por −x: f(−1) = ${f(fm1)} y f(1) = ${f(f1)}.`], ['La función es ', TX(bien.toLowerCase()), '.']],
      _datos: { t: F.t },
    };
  }
  function parametros(rng) {
    const impar = rng.elegir([true, false]), pa = rng.elegir([1, 2, 3]);
    let A = rng.entero(-4, 5); if (A === 0) A = 2;
    let B = rng.entero(-6, 6); if (B === 0) B = -3;
    const q = pa * A, r1 = rng.entero(2, 7), pA = `(${pa === 1 ? '' : pa}a ${signo(-q)})`, pB = `(b ${signo(-B)})`;
    const expr = impar ? `x³ + ${pA}x² + ${f(r1)}x + ${pB}` : `x⁴ + ${pA}x³ + ${f(r1)}x² + ${pB}x`;
    const queA = impar ? 'el término con x²' : 'el término con x³', queB = impar ? 'el número suelto' : 'el término con x';
    return {
      enunciado: ['La función f(', TXo(), `) = ${expr}, con dominio ℝ, es ${impar ? 'impar' : 'par'}.`], pregunta: ['¿Cuánto vale a + b?'],
      datos: [impar ? D.impar : D.par, D.potencias], correcta: f(A + B),
      errores: [
        et('TFI-OLVIDA-B', f(A), t => `Bien hallar a = ${t}. Pero también se anula ${queB}, que da b = ${f(B)}, y se pide a + b.`),
        et('TFI-OLVIDA-B', f(B), t => `Bien hallar b = ${t}. Pero también se anula ${queA}, que da a = ${f(A)}, y se pide a + b.`),
        et('TFI-SIGNO', f(-A + B), t => `Bien anular los dos términos. Pero al despejar a se cambió el signo: a vale ${f(A)}, y con ${f(-A)} sale ${t}.`),
        et('TFI-PIDE-OTRA', f(A * B), t => `Bien hallar a = ${f(A)} y b = ${f(B)}. Pero se pide la suma; ${t} es el producto.`),
        pa > 1 ? et('TFI-SIN-DIVIDIR', f(q + B), t => `Bien anular los dos términos. Pero de ${pa}a = ${f(q)} sale a = ${f(A)}: sin dividir entre ${pa}, sale ${t}.`) : null,
      ],
      solucion: [[`Se anulan ${queA} y ${queB}: a = ${f(A)} y b = ${f(B)}.`], ['a + b = ', TX(f(A + B)), '.']],
      _datos: { impar, pa, q, B },
    };
  }

  // ======================= Idea 2: monótona =======================
  function extremoRecta(rng) {
    const m = rng.elegir([-4, -3, -2, 2, 3, 4]), b = rng.entero(-6, 8), p = rng.entero(-3, 2), q = p + rng.entero(2, 5);
    const pideMax = rng.elegir([true, false]), fp = m * p + b, fq = m * q + b;
    const bien = pideMax ? Math.max(fp, fq) : Math.min(fp, fq), otro = pideMax ? Math.min(fp, fq) : Math.max(fp, fq);
    const que = pideMax ? 'máximo' : 'mínimo';
    return {
      enunciado: ['La función f(', TXo(), `) = ${lin(m, b)} tiene dominio [${f(p)}; ${f(q)}].`], pregunta: [`¿Cuál es su valor ${que}?`],
      datos: [D.recta, 'En una recta, los extremos están en los bordes del intervalo'], correcta: f(bien),
      errores: [
        et('TFI-MIN-MAX', f(otro), t => `Bien evaluar los bordes. Pero ${t} es el ${pideMax ? 'mínimo' : 'máximo'}; se pide el ${que}.`),
        et('TFI-EXT-BORDE-X', f(pideMax ? q : p), t => `Bien elegir un borde. Pero ${t} es una entrada; el ${que} es una salida, f(x).`),
        et('TFI-SIGNO', f(pideMax ? Math.max(-m * p + b, -m * q + b) : Math.min(-m * p + b, -m * q + b)), t => `Bien evaluar los bordes. Pero la pendiente es ${f(m)}; con ${f(-m)} sale ${t}.`),
        et('TFI-MIN-C', f(b), t => `Bien mirar la fórmula. Pero ${t} es f(0), y el ${que} sale de los bordes del intervalo.`),
      ],
      solucion: [[`f(${f(p)}) = ${f(fp)} y f(${f(q)}) = ${f(fq)}.`], [`El ${que} es `, TX(f(bien)), '.']],
      _datos: { m, b, p, q, pideMax },
    };
  }
  const GIRA = { '[': ']', '⟨': '⟩', ']': '[', '⟩': '⟨' };
  const rangoDe = (m, b, p, q, ia, ib) => (m > 0 ? inter(m * p + b, m * q + b, ia, ib) : inter(m * q + b, m * p + b, GIRA[ib], GIRA[ia]));
  function rangoRecta(rng) {
    const m = rng.elegir([-3, -2, 2, 3]), b = rng.entero(-5, 5), p = rng.entero(-3, 1), q = p + rng.entero(2, 4);
    const ia = rng.elegir(['[', '⟨']), ib = rng.elegir([']', '⟩']), fp = m * p + b, fq = m * q + b, dom = inter(p, q, ia, ib);
    return {
      enunciado: ['La función f(', TXo(), `) = ${lin(m, b)} tiene dominio ${dom}.`], pregunta: ['¿Cuál es su rango?'],
      datos: [D.recta, D.bordes], correcta: rangoDe(m, b, p, q, ia, ib),
      errores: [
        et('TFI-RANGO-DOMINIO', dom, t => `Bien escribir un intervalo. Pero ${t} es el dominio, las entradas; el rango son las salidas.`),
        et('TFI-RANGO-ORDEN', m < 0 ? inter(fp, fq, ia, ib) : null, t => `Bien calcular f(${f(p)}) = ${f(fp)} y f(${f(q)}) = ${f(fq)}. Pero f decrece: el intervalo va del menor al mayor, no ${t}.`),
        et('TFI-RANGO-CORCHETE', m < 0 && ia !== GIRA[ib] ? inter(fq, fp, ia, ib) : m > 0 && ia !== GIRA[ib] ? inter(fp, fq, GIRA[ib], GIRA[ia]) : null, t => `Bien hallar las salidas. Pero cada corchete viaja con su borde; ${t} los deja en otro sitio.`),
        et('TFI-SIGNO', rangoDe(-m, b, p, q, ia, ib), t => `Bien evaluar los bordes. Pero la pendiente es ${f(m)}; con ${f(-m)} sale ${t}.`),
        et('TFI-RANGO-ABIERTO', inter(Math.min(fp, fq), Math.max(fp, fq)), t => `Bien ordenar las salidas. Pero un borde que no está en el dominio deja su salida fuera del rango; ${t} cierra los dos.`),
      ],
      solucion: [[`f(${f(p)}) = ${f(fp)} y f(${f(q)}) = ${f(fq)}; f ${m > 0 ? 'crece' : 'decrece'}.`], ['Ran f = ', TX(rangoDe(m, b, p, q, ia, ib)), '.']],
      _datos: { m, b, p, q, ia, ib },
    };
  }
  function minimoParabola(rng) {
    let h = rng.entero(-2, 4), k = rng.entero(-4, 5);
    const dentro = rng.elegir([true, false]);
    let a, bb;
    if (dentro) { a = h - rng.entero(1, 3); bb = h + rng.entero(1, 3); } else { a = h + rng.entero(1, 2); bb = a + rng.entero(2, 3); }
    const B = -2 * h, C = h * h + k, fn = x => (x - h) ** 2 + k, fa = fn(a), fb = fn(bb);
    const bien = dentro ? k : Math.min(fa, fb);
    return {
      enunciado: ['La función f(', TXo(), `) = ${cuadE(B, C)} tiene dominio [${f(a)}; ${f(bb)}].`], pregunta: ['¿Cuál es su valor mínimo?'],
      datos: [D.completar, D.extremos], correcta: f(bien),
      errores: [
        et('TFI-EXT-BORDE', f(fa), t => `Bien calcular el borde: f(${f(a)}) = ${t}. Pero ${dentro ? `el vértice, en x = ${f(h)}, está adentro y ahí f vale ${f(k)}` : `el otro borde da ${f(fb)}`}.`),
        et('TFI-EXT-BORDE', f(fb), t => `Bien calcular el borde: f(${f(bb)}) = ${t}. Pero ${dentro ? `el vértice, en x = ${f(h)}, está adentro y ahí f vale ${f(k)}` : `el otro borde da ${f(fa)}`}.`),
        dentro ? et('TFI-VERT-ENTRADA', f(h), t => `Bien hallar el vértice en x = ${t}. Pero esa es la entrada; el mínimo es la salida f(${t}) = ${f(k)}.`)
          : et('TFI-VERT-AFUERA', f(k), t => `Bien completar el cuadrado: el vértice da ${t}. Pero x = ${f(h)} queda fuera de [${f(a)}; ${f(bb)}].`),
        et('TFI-MIN-C', f(C), t => `Bien mirar el número suelto. Pero ${t} es f(0), y ${a <= 0 && bb >= 0 ? 'no es el menor valor del intervalo' : 'x = 0 no está en el intervalo'}.`),
      ],
      solucion: [[`${cuadE(B, C)} = ${cuadH(h, k)}: el vértice está en x = ${f(h)}, ${dentro ? 'adentro' : 'afuera'}.`], ['El mínimo es ', TX(f(bien)), '.']],
      _datos: { B, C, a, bb },
    };
  }

  // ======================= Idea 3: inyectiva, sobreyectiva y biyectiva =======================
  function otraEntrada(rng) {
    const a = rng.entero(2, 6), k = rng.entero(-5, 6), abs = rng.elegir([true, false]);
    // Auditoría (23 dic): sin «+ 0» cuando k = 0.
    const t = abs ? `|x|${k ? ` ${signo(k)}` : ''}` : cuadH(0, k), y = abs ? a + k : a * a + k;
    return {
      enunciado: ['La función f(', TXo(), `) = ${k ? t : (abs ? '|x|' : 'x²')} tiene dominio ℝ, y f(${f(a)}) = ${f(y)}.`],
      pregunta: [`¿Qué otra entrada da la misma salida ${f(y)}?`],
      datos: [D.inyectiva, abs ? '|x| es la distancia de x al cero' : 'Un número y su opuesto tienen el mismo cuadrado'], correcta: f(-a),
      errores: [
        et('TFI-INY-SALIDA', f(y), t => `Bien buscar la salida ${t}. Pero se pide otra entrada x con f(x) = ${t}.`),
        et('TFI-INY', 'Ninguna otra', () => `Bien pensar que cada entrada tiene una sola salida. Pero al revés no pasa: f(−${f(a)}) también vale ${f(y)}.`),
        et('TFI-INY-INVERSO', fr(1, a), t => `Bien buscar otra entrada. Pero ${t} es el inverso de ${f(a)}; la misma salida la da el opuesto.`),
        et('TFI-INY-CERO', '0', t => `Bien buscar otra entrada. Pero f(0) = ${f(k)}, no ${f(y)}.`),
      ].filter(e => e && e.texto !== f(-a)),
      solucion: [[`f(−${f(a)}) = ${f(y)}, igual que f(${f(a)}): f no es inyectiva.`], ['La otra entrada es ', TX(f(-a)), '.']],
      _datos: { a, k, abs },
    };
  }
  const TX3 = { 11: 'Biyectiva', 10: 'Solo inyectiva', '01': 'Solo sobreyectiva', '00': 'Ni inyectiva ni sobreyectiva' };
  function tipoFuncion(rng) {
    let k = rng.entero(-3, 4); if (k === 0) k = 2;
    const domR = rng.elegir([true, false]), codR = rng.elegir([true, false]);
    const iny = !domR, sob = !codR, cl = `${+iny}${+sob}`, A = domR ? 'ℝ' : '[0; +∞⟩', B = codR ? 'ℝ' : `[${f(k)}; +∞⟩`;
    const expl = o => (+o[0] !== +iny
      ? (iny ? `Bien recordar que x² repite salidas en ℝ. Pero el dominio [0; +∞⟩ no tiene negativos, y ahí x² ${signo(k)} solo crece.` : `Bien revisar la fórmula. Pero f(−1) = f(1) = ${f(1 + k)}: dos entradas con la misma salida.`)
      : (sob ? `Bien ver que f no baja de ${f(k)}. Pero el codominio es ${B}, y el rango lo cubre todo.` : `Bien ver que el rango es [${f(k)}; +∞⟩. Pero el codominio es ℝ, y ninguna entrada da ${f(k - 1)}.`));
    return {
      enunciado: [`La función f: ${A} → ${B} es f(`, TXo(), `) = x² ${signo(k)}.`], pregunta: ['¿Qué tipo de función es?'],
      datos: [D.flecha, D.inyectiva, D.sobre, D.biyectiva], correcta: TX3[cl],
      errores: ['11', '10', '01', '00'].filter(o => o !== cl).map(o => et(+o[0] !== +iny ? 'TFI-INY-DOMINIO' : 'TFI-SOB-CODOMINIO', TX3[o], () => expl(o))),
      solucion: [[`${iny ? 'En [0; +∞⟩ no repite salidas' : 'En ℝ, f(−1) = f(1)'}; el rango es [${f(k)}; +∞⟩, ${sob ? 'igual al' : 'menor que el'} codominio.`], ['Es ', TX(TX3[cl].toLowerCase()), '.']],
      _datos: { k, domR, codR },
    };
  }
  function menorA(rng) {
    let h = rng.entero(-4, 6); if (h === 0) h = 3;
    const c = rng.entero(-6, 9), k = c - h * h;
    return {
      enunciado: ['La función f(', TXo(), `) = ${cuadE(-2 * h, c)} tiene dominio [a; +∞⟩.`], pregunta: ['¿Cuál es el menor valor de a que la hace inyectiva?'],
      datos: [D.inyectiva, D.completar], correcta: f(h),
      errores: [
        et('TFI-SIGNO', f(-h), t => `Bien buscar el vértice. Pero de (x ${signo(-h)})² el vértice está en x = ${f(h)}, no en ${t}.`),
        et('TFI-VERT-ALTURA', f(k), t => `Bien completar el cuadrado. Pero ${t} es la altura del vértice; a es una entrada, x = ${f(h)}.`),
        et('TFI-SIN-DIVIDIR', f(2 * h), t => `Bien usar el coeficiente de x. Pero el vértice está en la mitad: ${t} entre 2 es ${f(h)}.`),
        et('TFI-MIN-C', f(c), t => `Bien mirar la fórmula. Pero ${t} es f(0), una salida, no la entrada del vértice.`),
      ],
      solucion: [[`${cuadE(-2 * h, c)} = ${cuadH(h, k)}: el vértice está en x = ${f(h)}.`], ['a = ', TX(f(h)), '.']],
      _datos: { B: -2 * h, c },
    };
  }

  // ======================= Idea 4: inversa =======================
  function inversaValor(rng) {
    const m = rng.elegir([-4, -3, -2, 2, 3, 4, 5]), b = rng.entero(-8, 8), p = rng.entero(-5, 6), q = m * p + b;
    if (b === 6 && m === 2) return null;
    return {
      enunciado: ['La función es f(', TXo(), `) = ${lin(m, b)}.`], pregunta: [`¿Cuánto vale f⁻¹(${f(q)})?`],
      datos: [D.inversa, D.rec], correcta: f(p),
      errores: [
        et('TFI-INV-DIRECTA', f(m * q + b), t => `Bien reemplazar en la fórmula. Pero ${t} es f(${f(q)}); f⁻¹(${f(q)}) es la entrada que da ${f(q)}.`),
        et('TFI-INV-RECIPROCO', fr(1, m * q + b), t => `Bien calcular f(${f(q)}). Pero el −1 de f⁻¹ no es un exponente: ${t} es 1/f(${f(q)}).`),
        et('TFI-SIGNO', fr(q + b, m), t => `Bien dividir entre ${f(m)}. Pero ${f(Math.abs(b))} pasa al otro lado con el signo cambiado; así sale ${t}.`),
        et('TFI-INV-MULTIPLICA', f((q - b) * m), t => `Bien quitar primero el ${f(Math.abs(b))}. Pero f multiplica por ${f(m)}, y la inversa divide; multiplicando sale ${t}.`),
      ],
      solucion: [[`${lin(m, b)} = ${f(q)} da x = ${f(p)}.`], [`f⁻¹(${f(q)}) = `, TX(f(p)), '.']],
      _datos: { m, b, q },
    };
  }
  const invTxt = (m, b) => (m === 1 ? `x ${signo(-b)}` : `(x ${signo(-b)})/${f(m)}`);
  function inversaRecta(rng) {
    const m = rng.elegir([2, 3, 4, 5]), b = rng.elegir([-7, -5, -4, -3, -1, 1, 2, 3, 5, 7]);
    if (m === 2 && b === 6) return null;
    return {
      enunciado: ['La función es f(', TXo(), `) = ${lin(m, b)}.`], pregunta: ['¿Cuál es f⁻¹(x)?'],
      datos: [D.hallar, D.rec], correcta: invTxt(m, b),
      errores: [
        et('TFI-SIGNO', `(x ${signo(b)})/${f(m)}`, t => `Bien dividir entre ${f(m)}. Pero ${f(Math.abs(b))} pasa al otro lado con el signo cambiado: ${t} no deshace a f.`),
        et('TFI-INV-ORDEN', `x/${f(m)} ${signo(-b)}`, t => `Bien usar las dos operaciones contrarias. Pero van en orden contrario: primero se ${b > 0 ? 'resta' : 'suma'} ${f(Math.abs(b))} y después se divide; ${t} las invierte.`),
        et('TFI-INV-RECIPROCO', `1/(${lin(m, b)})`, t => `Bien buscar otra fórmula. Pero ${t} es 1/f: el −1 de f⁻¹ no es un exponente.`),
        et('TFI-INV-A-MEDIAS', `${f(m)}x ${signo(-b)}`, t => `Bien cambiar el signo de ${f(Math.abs(b))}. Pero también se deshace la multiplicación: se divide entre ${f(m)}.`),
        et('TFI-INV-MULTIPLICA', `(x ${signo(-b)})·${f(m)}`, t => `Bien ${b > 0 ? 'restar' : 'sumar'} primero ${f(Math.abs(b))}. Pero f multiplica por ${f(m)}, así que la inversa divide; ${t} vuelve a multiplicar.`),
        et('TFI-INV-MULTIPLICA', `(x ${signo(b)})·${f(m)}`, t => `Bien buscar las operaciones contrarias. Pero ${f(Math.abs(b))} pasa con el signo cambiado y el ${f(m)} se deshace dividiendo; ${t} falla en las dos.`),
      ],
      solucion: [[`De y = ${lin(m, b)}: x = ${invTxt(m, b).replace(/x/g, 'y')}. Se cambian los nombres.`], ['f⁻¹(x) = ', TX(invTxt(m, b)), '.']],
      _datos: { m, b },
    };
  }
  const coc = (a, b, c) => `(${lin(a, b)})/(x ${signo(-c)})`;
  function inversaCociente(rng) {
    const a = rng.entero(1, 4), c = rng.elegir([-4, -3, -2, -1, 1, 2, 3, 4, 5]), b = rng.elegir([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
    if (c === a || -a * c - b === 0) return null;
    return {
      enunciado: ['La función es f(', TXo(), `) = ${coc(a, b, c)}.`], pregunta: ['¿Cuál es f⁻¹(x)?'],
      datos: [D.hallar, D.rec], correcta: coc(c, b, a),
      errores: [
        et('TFI-INV-RECIPROCO', `(x ${signo(-c)})/(${lin(a, b)})`, t => `Bien buscar otra fracción. Pero ${t} es 1/f: el −1 no es un exponente.`),
        et('TFI-INV-DIRECTA', coc(a, b, c), t => `Bien escribir y = f(x). Pero ${t} es la misma f: falta despejar x.`),
        et('TFI-SIGNO', coc(c, -b, a), t => `Bien juntar los términos con x. Pero ${f(Math.abs(b))} cambió de signo sin pasar de lado; ${t} no deshace a f.`),
        et('TFI-INV-A-MEDIAS', coc(c, b, c), t => `Bien escribir arriba ${lin(c, b)}. Pero el denominador también cambia: es x ${signo(-a)}; ${t} no deshace a f.`),
        et('TFI-INV-A-MEDIAS', coc(c, -b, c), t => `Bien llevar ${lin(c, 0)} arriba. Pero el denominador también cambia, y el ${f(Math.abs(b))} no cambia de signo; ${t} falla en las dos cosas.`),
        et('TFI-INV-ORDEN', coc(a, b, a), t => `Bien cambiar el denominador a x ${signo(-a)}. Pero arriba también cambia: va ${lin(c, b)}; ${t} no deshace a f.`),
      ],
      solucion: [[`De y(x ${signo(-c)}) = ${lin(a, b)} sale x(y ${signo(-a)}) = ${lin(c, b).replace(/x/g, 'y')}.`], ['f⁻¹(x) = ', TX(coc(c, b, a)), '.']],
      _datos: { a, b, c },
    };
  }

  // ======================= Idea 5: modelación =======================
  function vaciado(rng) {
    const r = rng.elegir([10, 15, 20, 25, 40, 50]), T = rng.entero(4, 24), V0 = r * T;
    return {
      enunciado: [`Un tanque tiene ${f(V0)} L y pierde ${f(r)} L por minuto.`], pregunta: ['¿En cuántos minutos se vacía?'],
      datos: [D.vaciar, 'Se vacía cuando V = 0'], correcta: f(T),
      errores: [
        et('TFI-INV-MULTIPLICA', f(V0 * r), t => `Bien relacionar el volumen con los litros por minuto. Pero se divide: ${f(V0)} entre ${f(r)}, no ${t}.`),
        et('TFI-MOD-RANGO', f(V0), t => `Bien partir del volumen inicial. Pero ${t} son litros; se piden minutos.`),
        et('TFI-INV-DIRECTA', f(V0 - r), t => `Bien restar ${f(r)} L. Pero eso es lo que queda después de un minuto, ${t} L, no el tiempo.`),
      ],
      solucion: [[`${f(V0)} − ${f(r)}t = 0, así que t = ${f(V0)}/${f(r)}.`], ['t = ', TX(f(T)), ' min.']],
      unidad: 'min', _datos: { V0, r },
    };
  }
  function tarifa(rng) {
    const b = rng.entero(3, 8), p = rng.elegir([1.5, 2, 2.5, 3]), d = rng.entero(3, 14), S = b + p * d;
    return {
      enunciado: [`Un taxi cobra ${f(b)} soles al subir y ${f(p)} soles por kilómetro. Un viaje costó ${f(S)} soles.`], pregunta: ['¿Cuántos kilómetros recorrió?'],
      datos: [D.tarifa], correcta: f(d),
      errores: [
        et('TFI-MOD-OLVIDA-FIJO', fr(Math.round(S * 10), Math.round(p * 10)), t => `Bien dividir entre ${f(p)}. Pero antes se quitan los ${f(b)} soles que se cobran al subir; sin eso sale ${t}.`),
        et('TFI-SIGNO', fr(Math.round((S + b) * 10), Math.round(p * 10)), t => `Bien dividir entre ${f(p)}. Pero los ${f(b)} soles se restan del costo; sumándolos sale ${t}.`),
        et('TFI-SIN-DIVIDIR', f(S - b), t => `Bien quitar los ${f(b)} soles fijos. Pero quedan ${t} soles, que pagan kilómetros de ${f(p)} soles cada uno: falta dividir.`),
        et('TFI-INV-DIRECTA', f(b + p * S), t => `Bien usar la fórmula. Pero ${f(S)} es el costo; ponerlo en lugar de los kilómetros da ${t}.`),
      ],
      solucion: [[`${f(b)} + ${f(p)}d = ${f(S)}, así que d = (${f(S)} − ${f(b)})/${f(p)}.`], ['d = ', TX(f(d)), ' km.']],
      unidad: 'km', _datos: { b, p, S },
    };
  }
  function corral(rng) {
    const n = rng.entero(3, 15), P = 4 * n;
    return {
      enunciado: [`Con ${f(P)} m de cerca se arma un corral rectangular.`], pregunta: ['¿Cuál es el área más grande que puede tener, en metros cuadrados?'],
      datos: [D.corral, D.area, D.vertice], correcta: f(n * n),
      errores: [
        et('TFI-MOD-SEMIPERIMETRO', f((P / 2) ** 2), t => `Bien pensar en un cuadrado. Pero ${f(P / 2)} m son dos lados juntos: el lado mide ${f(n)} m, y elevar ${f(P / 2)} al cuadrado da ${t}.`),
        et('TFI-PIDE-OTRA', f(n), t => `Bien hallar el lado del mejor corral, ${t} m. Pero se pide el área: ${t}·${t}.`),
        et('TFI-MOD-PERIMETRO', f(P), t => `Bien usar los ${t} m de cerca. Pero eso es el perímetro; el área del mejor corral es ${f(n)}·${f(n)}.`),
        et('TFI-SIN-DIVIDIR', f(P * P / 8), t => `Bien partir del perímetro. Pero el área máxima es (${f(P)}/4)²; ${t} divide entre 8 en lugar de 16.`),
      ],
      solucion: [[`Dos lados distintos suman ${f(P / 2)} m: si uno mide x, el área es A = x(${f(P / 2)} − x).`], [`Esa parábola tiene su máximo en x = ${f(n)}, la mitad de 0 y ${f(P / 2)}.`], ['A = ', TX(f(n * n)), ' m².']],
      unidad: 'm²', _datos: { P },
    };
  }

  const CONSTRUIR = {
    simetria, 'tipo-formula': tipoFormula, parametros, 'extremo-recta': extremoRecta, 'rango-recta': rangoRecta, 'minimo-parabola': minimoParabola,
    'otra-entrada': otraEntrada, 'tipo-funcion': tipoFuncion, 'menor-a': menorA, 'inversa-valor': inversaValor, 'inversa-recta': inversaRecta,
    'inversa-cociente': inversaCociente, vaciado, tarifa, corral,
  };

  return { id: ID, titulo: 'Tipos de funciones e inversa', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
