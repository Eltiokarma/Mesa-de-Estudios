/*
 * Generador «Números complejos»: la práctica de las seis ideas de algebra.numeros-complejos
 * (contenido/teoria/algebra/numeros-complejos.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['complejos-practica']) y en Node (require). No usa ningún motor ni el código de la
 * teoría: las cuentas se hacen aquí.
 *
 * Propuesta: docs/etapa16/propuesta-algebra.md §7. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de
 * examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las seis con el mismo peso.
 *   forma-binomica    suma (2) · igualdad (3)
 *   por-i-gira        potencia-i (1) · producto (2) · binomio (3)
 *   conjugado-modulo  modulo (1) · division (2) · condicion (3)
 *   polar             operar-polar (2) · a-binomica (3)
 *   raices            potencia-polar (2) · raiz (3)
 *   regiones          centro-radio (1) · distancia (2) · extremo (3)
 *
 * Colores, como en la teoría: z naranja (o), w turquesa (i), lo que se pide violeta (f). Nunca verde.
 * Datos (contrato, punto 13): las definiciones y reglas que hacen falta; nunca el paso hecho ni la respuesta.
 * Errores: hipótesis de la teoría (C04 y C05 documentados: Seloane, Ramaila y Ndlovu 2023). Cada explicación empieza
 * por lo que el alumno hizo bien y dice lo que da su error. Cuentas comprobadas en generador.test.js y casos.json.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'complejos-practica';
  const TEO = 'contenido/teoria/algebra/numeros-complejos.js';
  const CAT = 'docs/investigacion/etapa16/algebra.numeros-complejos.md';
  const v = P.v, NB = ' ';
  const f = x => P.formatear(x, 0);
  const pn = w => (w < 0 ? `(${f(w)})` : f(w));
  const noCero = (rng, a, b) => { let w = 0; while (w === 0) w = rng.entero(a, b); return w; };
  // a + bi como se escribe a mano.
  const fz = ([a, b]) => { const bi = Math.abs(b) === 1 ? 'i' : `${f(Math.abs(b))}i`; return b === 0 ? f(a) : a === 0 ? `${b < 0 ? '−' : ''}${bi}` : `${f(a)} ${b < 0 ? '−' : '+'} ${bi}`; };
  const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
  const norma = ([a, b]) => a * a + b * b;
  const raiz = n => { let k = 1; for (let d = Math.floor(Math.sqrt(n)); d > 1; d--) if (n % (d * d) === 0) { k = d; break; } const m = n / (k * k); return m === 1 ? f(k) : `${k === 1 ? '' : f(k)}√${m}`; };
  const SUP = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
  const red = g => ((g % 360) + 360) % 360;
  const cis = (r, g) => `${f(r)}${NB}cis${NB}${f(g)}°`;
  const POT_I = ['1', 'i', '−1', '−i'];
  const mono = (k, L) => (k === 1 ? L : k === -1 ? `−${L}` : `${f(k)}${L}`);
  const mas = (k, t) => `${k < 0 ? ' − ' : ' + '}${t}`;

  const VARS = { Z: { nombre: 'el primer complejo', color: 'o' }, W: { nombre: 'el segundo complejo', color: 'i' }, X: { nombre: 'lo que se pide', color: 'f' } };
  const TZ = (t = 'z') => v('Z', t), TW = (t = 'w') => v('W', t), TX = t => v('X', t);

  // ---- Errores ----
  const DOC = { C04: 'documentado', C05: 'documentado' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? CAT : TEO });
  const et = (id, texto, explicar) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion: explicar(texto) }, resp(id)));

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    suma: 'Suma y resta: parte real con parte real y parte imaginaria con parte imaginaria',
    igualdad: 'Dos complejos son iguales solo si tienen la misma parte real y la misma parte imaginaria',
    ciclo: 'i¹ = i ; i² = −1 ; i³ = −i ; i⁴ = 1, y de ahí se repiten',
    producto: 'Dos complejos se multiplican distribuyendo, y i² se cambia por −1',
    conj: 'El conjugado de z = a + bi es z̄ = a − bi',
    mod: 'El módulo de z = a + bi es |z| = √(a² + b²)',
    div: 'Para dividir, se multiplican el numerador y el denominador por el conjugado del denominador',
    real: 'Un complejo es un número real si su parte imaginaria es 0',
    polar: 'Forma polar: z = r cis θ = r(cos θ + i sen θ), con r el módulo y θ el argumento',
    partes: 'a = r cos θ ; b = r sen θ',
    prod: 'Al multiplicar, los módulos se multiplican y los argumentos se suman',
    cociente: 'Al dividir, los módulos se dividen y los argumentos se restan',
    vuelta: 'Un argumento negativo, o de 360° o más, se lleva entre 0° y 360° sumando o restando 360°',
    moivre: 'De Moivre: (r cis θ)ⁿ = rⁿ cis (n·θ)',
    raices: 'Raíces n-ésimas de r cis θ: módulo ⁿ√r y argumentos (θ + 360°·k)/n, con k = 0, …, n − 1',
    dist: '|z − w| es la distancia entre los puntos z y w',
    circ: '|z − z₀| = R es la circunferencia de centro z₀ y radio R',
    disco: '|z − z₀| ≤ R es el disco de centro z₀ y radio R, con su borde',
    origen: '|z| es la distancia de z al origen',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    'forma-binomica': ['suma', 'igualdad'],
    'por-i-gira': ['potencia-i', 'producto', 'binomio'],
    'conjugado-modulo': ['modulo', 'division', 'condicion'],
    polar: ['operar-polar', 'a-binomica'],
    raices: ['potencia-polar', 'raiz'],
    regiones: ['centro-radio', 'distancia', 'extremo'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = { suma: 2, igualdad: 3, 'potencia-i': 1, producto: 2, binomio: 3, modulo: 1, division: 2, condicion: 3,
    'operar-polar': 2, 'a-binomica': 3, 'potencia-polar': 2, raiz: 3, 'centro-radio': 1, distancia: 2, extremo: 3 };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'potencia-i', 'papel-2': 'modulo', 'papel-3': 'centro-radio', 'papel-4': 'suma', 'papel-5': 'producto',
    'papel-6': 'operar-polar', 'papel-7': 'raiz', 'papel-8': 'condicion' };

  // Las Predice de la unidad, que la práctica no repite.
  const PREDICE = ['7 − 2i', '4 + i', `6${NB}cis${NB}150°`, 'u⁴ = 1', '(2 + i)| = 3'];
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
  const repitePredice = pr => PREDICE.some(t => plano([pr.enunciado, pr.pregunta]).includes(t));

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
  // Tres errores distintos entre sí y de la correcta; la app baraja las alternativas.
  function cerrar(rng, semilla, tipo, o) {
    const vistos = new Set([o.correcta]), errores = [];
    for (const x of rng.barajar(o.errores.filter(Boolean))) if (!vistos.has(x.texto) && !/NaN|undefined|Infinity/.test(x.texto)) { vistos.add(x.texto); errores.push(x); }
    if (errores.length < 3) return null;
    const alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores: errores.slice(0, 3), rng });
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    const variables = Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])]));
    return {
      id: `${ID}#${semilla}`, variables, enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos,
      alternativas, solucion: o.solucion, respuesta: { valor: o.correcta, texto: o.correcta, unidad: '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }

  // ======================= Idea 1: un número con dos partes =======================
  function suma(rng) {
    const z = [noCero(rng, -5, 6), noCero(rng, -5, 6)], w = [noCero(rng, -5, 6), noCero(rng, -5, 6)], k = rng.entero(2, 3), s = rng.elegir([1, -1]);
    const op = s > 0 ? '+' : '−', C = [k * z[0] + s * w[0], k * z[1] + s * w[1]];
    return {
      enunciado: [TZ(), ` = ${fz(z)} y `, TW(), ` = ${fz(w)}.`], pregunta: [`¿Cuánto es ${k}z ${op} w?`],
      datos: [D.suma, `${k}z multiplica por ${k} las dos partes de z`], correcta: fz(C),
      errores: [
        et('TAL-SIGNO-IMAG', fz([C[0], k * z[1] - s * w[1]]), t => `Bien la parte real, ${f(C[0])}. Pero en la imaginaria va ${f(k * z[1])} ${op} ${pn(w[1])} = ${f(C[1])}; con el signo cambiado sale ${t}.`),
        et('TAL-K-REAL', fz([C[0], z[1] + s * w[1]]), t => `Bien operar parte con parte. Pero ${k}z multiplica también la parte imaginaria de z; sin eso sale ${t}.`),
        et('TAL-K-TODO', fz([k * (z[0] + s * w[0]), k * (z[1] + s * w[1])]), t => `Bien operar parte con parte. Pero el ${k} solo acompaña a z; multiplicando también a w sale ${t}.`),
        et('C17', fz([k * z[0] - s * w[0], k * z[1] - s * w[1]]), t => `Bien ${k}z = ${fz([k * z[0], k * z[1]])}. Pero aquí w ${s > 0 ? 'se suma' : 'se resta'}; con la otra operación sale ${t}.`),
      ],
      solucion: [[`${k}z = ${fz([k * z[0], k * z[1]])}. Parte real: ${f(k * z[0])} ${op} ${pn(w[0])} = ${f(C[0])}. Parte imaginaria: ${f(k * z[1])} ${op} ${pn(w[1])} = ${f(C[1])}.`], [`${k}z ${op} w = `, TX(fz(C)), '.']],
      _datos: { z, w, k, s },
    };
  }
  function igualdad(rng) {
    const x = rng.entero(1, 6), y = rng.entero(1, 6), p = rng.entero(1, 3), q = rng.entero(1, 3);
    if (x === y) return null;
    const A = x + p * y, B = q * x - y, val = x * y;
    return {
      enunciado: [`(x + ${mono(p, 'y')}) + (${mono(q, 'x')} − y)i = ${fz([A, B])}, con x e y reales.`], pregunta: ['¿Cuánto vale x·y?'],
      datos: [D.igualdad, 'x e y son números reales'], correcta: f(val),
      errores: [
        et('TAL-PIDE-OTRA', f(x + y), t => `Bien x = ${f(x)} e y = ${f(y)}. Pero piden el producto; la suma da ${t}.`),
        et('TAL-OPERA-DATOS', f(A * B), t => `Bien mirar las dos partes. Pero ${f(A)} y ${f(B)} no son x e y: multiplicarlos da ${t}.`),
        et('TAL-PIDE-OTRA', f(x), t => `Bien x = ${t}. Pero piden x·y, y falta multiplicar por y = ${f(y)}.`),
        et('TAL-PIDE-OTRA', f(y), t => `Bien y = ${t}. Pero piden x·y, y falta multiplicar por x = ${f(x)}.`),
      ],
      solucion: [[`Parte real: x + ${mono(p, 'y')} = ${f(A)}. Parte imaginaria: ${mono(q, 'x')} − y = ${f(B)}. De ahí, x = ${f(x)} e y = ${f(y)}.`], ['x·y = ', TX(f(val)), '.']],
      _datos: { p, q, A, B },
    };
  }

  // ======================= Idea 2: multiplicar por i gira 90° =======================
  function potenciaI(rng) {
    const n = rng.entero(11, 99), k = n % 4;
    return {
      enunciado: [`Una potencia de i con exponente ${n}.`], pregunta: [`¿Cuánto vale i${SUP(n)}?`],
      datos: [D.ciclo], correcta: POT_I[k],
      errores: [0, 1, 2, 3].filter(j => j !== k).map(j => et('C05', POT_I[j], t => `Bien usar que se repiten cada cuatro. Pero ${t} sale con resto ${j}, y ${n} entre 4 deja resto ${k}.`)),
      solucion: [[`${n} = 4·${Math.floor(n / 4)} + ${k}: los grupos de cuatro valen 1 y queda i${SUP(k)}.`], [`i${SUP(n)} = `, TX(POT_I[k]), '.']],
      _datos: { n },
    };
  }
  function producto(rng) {
    const z = [noCero(rng, -4, 5), noCero(rng, -4, 5)], w = [noCero(rng, -4, 5), noCero(rng, -4, 5)], [a, b] = z, [c, d] = w, C = mul(z, w);
    return {
      enunciado: [TZ(), ` = ${fz(z)} y `, TW(), ` = ${fz(w)}.`], pregunta: ['¿Cuánto es z · w?'],
      datos: [D.producto], correcta: fz(C),
      errores: [
        et('C04', fz([a * c + b * d, a * d + b * c]), t => `Bien distribuir. Pero i² = −1: el término ${mono(b * d, 'i²')} vale ${f(-b * d)}; tomando i² como 1 sale ${t}.`),
        et('TAL-PARTE-PARTE', fz([a * c, b * d]), t => `Bien multiplicar real con real. Pero el producto se distribuye, no va parte con parte; así sale ${t}.`),
        et('TAL-OLVIDA-I2', fz([a * c, a * d + b * c]), t => `Bien la parte imaginaria, ${f(C[1])}. Pero falta el término con i², que va a la parte real; sin él sale ${t}.`),
        et('TAL-SIGNO', fz([C[0], -C[1]]), t => `Bien la parte real, ${f(C[0])}. Pero la imaginaria es ${f(a * d)}${mas(b * c, f(Math.abs(b * c)))} = ${f(C[1])}; con el signo cambiado sale ${t}.`),
      ],
      solucion: [[`Se distribuye: ${f(a * c)}${mas(a * d, mono(Math.abs(a * d), 'i'))}${mas(b * c, mono(Math.abs(b * c), 'i'))}${mas(b * d, mono(Math.abs(b * d), 'i²'))}, con i² = −1.`], ['z · w = ', TX(fz(C)), '.']],
      _datos: { z, w },
    };
  }
  function binomio(rng) {
    const s = rng.elegir([1, -1]), n = rng.elegir([4, 6, 8, 10]), h = n / 2;
    let C = [1, 0]; for (let k = 0; k < n; k++) C = mul(C, [1, s]);
    let ih = [1, 0]; for (let k = 0; k < h; k++) ih = mul(ih, [0, s]);
    const b2 = s > 0 ? '2i' : '−2i', base = fz([1, s]);
    return {
      enunciado: [TZ(), ` = ${base}.`], pregunta: [`¿Cuánto vale z${SUP(n)}?`],
      datos: [D.producto, D.ciclo, 'Una potencia de potencia multiplica los exponentes: (x²)ⁿ = x²ⁿ'], correcta: fz(C),
      errores: [
        et('TAL-SIGNO', fz([-C[0], -C[1]]), t => `Bien el tamaño, ${f(2 ** h)}. Pero (${s > 0 ? 'i' : '−i'})${SUP(h)} = ${fz(ih)}; con el signo contrario sale ${t}.`),
        et('TAL-BASE-SOLA', fz([2 * ih[0], 2 * ih[1]]), t => `Bien llegar a (${b2})${SUP(h)}. Pero el 2 también se eleva: 2${SUP(h)} = ${f(2 ** h)}; sin elevarlo sale ${t}.`),
        et('C05', fz(C[1] === 0 ? [0, C[0]] : [C[1], 0]), t => `Bien 2${SUP(h)} = ${f(2 ** h)}. Pero i${SUP(h)} = ${POT_I[h % 4]}; con otra potencia de i sale ${t}.`),
        et('TAL-POT-TOTAL', fz(C[1] === 0 ? [C[0] * 2 ** h, 0] : [0, C[1] * 2 ** h]), t => `Bien usar el cuadrado. Pero (${b2})${SUP(h)} eleva el 2 a la ${h}, no a la ${n}; así sale ${t}.`),
      ],
      solucion: [[`(${base})² = ${b2}. Entonces (${base})${SUP(n)} = (${b2})${SUP(h)}: 2${SUP(h)} = ${f(2 ** h)} y (${s > 0 ? 'i' : '−i'})${SUP(h)} = ${fz(ih)}.`], ['Vale ', TX(fz(C)), '.']],
      _datos: { s, n },
    };
  }

  // ======================= Idea 3: conjugado, módulo y división =======================
  function modulo(rng) {
    const z = [noCero(rng, -7, 8), noCero(rng, -7, 8)], [a, b] = z, n = norma(z);
    if (Math.abs(a) === Math.abs(b)) return null;
    // Restar los cuadrados no puede dar casi lo mismo que la correcta (√63 junto a √65; distractor a menos del 2 %).
    if (Math.sqrt(Math.abs(a * a - b * b)) > 0.98 * Math.sqrt(n)) return null;
    return {
      enunciado: [TZ(), ` = ${fz(z)}.`], pregunta: ['¿Cuánto vale |z|?'],
      datos: [D.mod], correcta: raiz(n),
      errores: [
        et('TAL-SUMA-PARTES', f(Math.abs(a) + Math.abs(b)), t => `Bien usar las dos partes sin su signo. Pero el módulo es la hipotenusa, no la suma de los catetos; sumando sale ${t}.`),
        et('TAL-SIN-RAIZ', f(n), t => `Bien ${f(a * a)} + ${f(b * b)}. Pero falta la raíz cuadrada; sin ella sale ${t}.`),
        et('TAL-I-DENTRO', raiz(Math.abs(a * a - b * b)), t => `Bien elevar al cuadrado y sacar raíz. Pero los cuadrados se suman; restándolos sale ${t}.`),
      ],
      solucion: [[`|z| = √(${pn(a)}² + ${pn(b)}²) = √(${f(a * a)} + ${f(b * b)}) = √${n}.`], ['|z| = ', TX(raiz(n)), '.']],
      _datos: { z },
    };
  }
  function division(rng) {
    const w = [noCero(rng, -3, 3), noCero(rng, -3, 3)], q = [noCero(rng, -3, 4), noCero(rng, -3, 4)], z = mul(w, q), n = norma(w), wc = [w[0], -w[1]];
    if (z[0] === 0 || z[1] === 0) return null;
    const num = mul(z, wc);
    return {
      enunciado: [TZ(), ` = ${fz(z)} y `, TW(), ` = ${fz(w)}.`], pregunta: ['¿Cuánto es z ÷ w?'],
      datos: [D.div, D.conj, 'i² = −1'], correcta: fz(q),
      errores: [
        et('TAL-SIN-NORMA', fz(num), t => `Bien multiplicar por el conjugado, ${fz(wc)}. Pero falta dividir entre ${f(n)}, lo que queda abajo; sin dividir sale ${t}.`),
        et('TAL-SIGNO', fz([q[0], -q[1]]), t => `Bien la parte real, ${f(q[0])}. Pero la imaginaria es ${f(num[1])} ÷ ${f(n)} = ${f(q[1])}; con el signo cambiado sale ${t}.`),
        et('TAL-SIN-CONJ', fz(mul(z, w)), t => `Bien multiplicar arriba y abajo. Pero va el conjugado de w, ${fz(wc)}; multiplicando por w sale ${t}.`),
        et('C11', z[0] % w[0] === 0 && z[1] % w[1] === 0 ? fz([z[0] / w[0], z[1] / w[1]]) : null, t => `Bien querer dividir. Pero la división no va parte por parte; así sale ${t}.`),
      ],
      solucion: [[`Por el conjugado ${fz(wc)}: abajo, ${f(w[0] * w[0])} + ${f(w[1] * w[1])} = ${f(n)}; arriba, ${fz(num)}. Cada parte se divide entre ${f(n)}.`], ['z ÷ w = ', TX(fz(q)), '.']],
      _datos: { z, w },
    };
  }
  const TERNAS = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17], [15, 8, 17]];
  function condicion(rng) {
    const [a, b, h] = rng.elegir(TERNAS), A = rng.elegir([1, -1]) * a;
    return {
      enunciado: ['Un complejo ', TZ(), ` cumple z + z̄ = ${f(2 * A)} y |z| = ${f(h)}, y su parte imaginaria es positiva.`], pregunta: ['¿Cuánto vale z − z̄?'],
      datos: [D.conj, D.mod], correcta: fz([0, 2 * b]),
      errores: [
        et('TAL-SIN-I', f(2 * b), t => `Bien b = ${f(b)} y su doble. Pero la resta deja las partes imaginarias, con su i; sin la i sale ${t}.`),
        et('TAL-NO-DOBLA', fz([0, b]), t => `Bien b = ${f(b)}. Pero z − z̄ es dos veces bi; una sola vez da ${t}.`),
        et('TAL-PIDE-OTRA', fz([0, 2 * a]), t => `Bien doblar una parte. Pero ${f(a)} es la parte real sin signo, que se cancela; con ella sale ${t}.`),
        et('TAL-SIGNO', fz([0, -2 * b]), t => `Bien 2b = ${f(2 * b)}. Pero la parte imaginaria es positiva; con el signo contrario sale ${t}.`),
      ],
      solucion: [[`z + z̄ = 2a, así que a = ${f(A)}. Con |z| = ${f(h)}: b² = ${f(h * h)} − ${f(a * a)} = ${f(b * b)}, y b = ${f(b)}.`], ['z − z̄ = 2bi = ', TX(fz([0, 2 * b])), '.']],
      _datos: { A, h },
    };
  }

  // ======================= Idea 4: forma polar =======================
  function operarPolar(rng) {
    const div = rng.elegir([true, false]), t1 = 15 * rng.entero(2, 22), t2 = 15 * rng.entero(1, 10), r2 = rng.entero(2, 3), k = rng.entero(2, 4), r1 = div ? r2 * k : rng.entero(2, 5);
    if (t1 === t2) return null;
    const R = div ? k : r1 * r2, T0 = div ? t1 - t2 : t1 + t2, T = red(T0), op = div ? '÷' : '·';
    return {
      enunciado: [TZ(), ` = ${cis(r1, t1)} y `, TW(), ` = ${cis(r2, t2)}.`], pregunta: [`¿Cuánto es z ${op} w, con el argumento entre 0° y 360°?`],
      datos: [D.polar, div ? D.cociente : D.prod, D.vuelta], correcta: cis(R, T),
      errores: [
        et('C15', cis(div ? r1 - r2 : r1 + r2, T), t => `Bien el argumento. Pero los módulos ${div ? 'se dividen' : 'se multiplican'}: ${f(r1)} ${op} ${f(r2)} = ${f(R)}; ${div ? 'restándolos' : 'sumándolos'} sale ${t}.`),
        et(div ? 'TAL-ANG-SUMA' : 'TAL-ANG-RESTA', cis(R, red(div ? t1 + t2 : t1 - t2)), t => `Bien el módulo, ${f(R)}. Pero los argumentos ${div ? 'se restan' : 'se suman'}; con la otra operación sale ${t}.`),
        et('C20', cis(R, t1), t => `Bien el módulo, ${f(R)}. Pero el ángulo también cambia; dejando el de z sale ${t}.`),
        et('TAL-OP', div ? cis(r1 * r2, T) : r1 - r2 > 0 ? cis(r1 - r2, T) : null, t => `Bien el argumento. Pero revisa qué se hace con los módulos; así sale ${t}.`),
      ],
      solucion: [[`Módulo: ${f(r1)} ${op} ${f(r2)} = ${f(R)}. Argumento: ${f(t1)}° ${div ? '−' : '+'} ${f(t2)}° = ${f(T0)}°${T0 !== T ? `, que es ${f(T)}°` : ''}.`], [`z ${op} w = `, TX(cis(R, T)), '.']],
      _datos: { div, r1, t1, r2, t2 },
    };
  }
  // Solo ángulos de la familia de 30° y 60°, con módulo par: las partes salen como enteros y múltiplos de √3.
  const TABLA = { 30: [[1, 3], [1, 1]], 60: [[1, 1], [1, 3]], 120: [[-1, 1], [1, 3]], 150: [[-1, 3], [1, 1]], 210: [[-1, 3], [-1, 1]], 240: [[-1, 1], [-1, 3]], 300: [[1, 1], [-1, 3]], 330: [[1, 3], [-1, 1]] };
  const parte = (k, [s, m]) => ({ s, k, m });   // s·k·√m
  const pTxt = p => `${p.k === 1 && p.m !== 1 ? '' : f(p.k)}${p.m === 1 ? '' : `√${p.m}`}`;
  const bin = (a, b) => { const bi = b.m === 1 ? (b.k === 1 ? 'i' : `${f(b.k)}i`) : `${pTxt(b)}${NB}i`; return `${a.s < 0 ? '−' : ''}${pTxt(a)} ${b.s < 0 ? '−' : '+'} ${bi}`; };
  const trig = ([s, m]) => `${s < 0 ? '−' : ''}${m === 1 ? '1' : `√${m}`}/2`;
  function aBinomica(rng) {
    const g = rng.elegir(Object.keys(TABLA).map(Number)), h = rng.entero(1, 3), [c, s] = TABLA[g], a = parte(h, c), b = parte(h, s);
    return {
      enunciado: [TZ(), ` = ${cis(2 * h, g)}.`], pregunta: ['¿Cuál es su forma binómica?'],
      datos: [D.polar, D.partes, `cos ${g}° = ${trig(c)} ; sen ${g}° = ${trig(s)}`], correcta: bin(a, b),
      errores: [
        et('TAL-SEN-COS', bin(parte(h, s), parte(h, c)), t => `Bien multiplicar por el módulo. Pero el coseno va con la parte real y el seno con la imaginaria; cambiados sale ${t}.`),
        et('TAL-SIGNO', bin(a, Object.assign({}, b, { s: -b.s })), t => `Bien los dos tamaños. Pero sen ${g}° es ${s[0] < 0 ? 'negativo' : 'positivo'}; con el otro signo sale ${t}.`),
        et('TAL-SIGNO', bin(Object.assign({}, a, { s: -a.s }), b), t => `Bien los dos tamaños. Pero cos ${g}° es ${c[0] < 0 ? 'negativo' : 'positivo'}; con el otro signo sale ${t}.`),
        et('TAL-SIN-MITAD', bin(parte(2 * h, c), parte(2 * h, s)), t => `Bien el coseno y el seno. Pero los dos valen la mitad de lo que tomaste: falta dividir entre 2; sin eso sale ${t}.`),
      ],
      solucion: [[`a = ${f(2 * h)} · cos ${g}° y b = ${f(2 * h)} · sen ${g}°, con los valores de los datos.`], ['z = ', TX(bin(a, b)), '.']],
      _datos: { g, h },
    };
  }

  // ======================= Idea 5: potencias y raíces =======================
  function potenciaPolar(rng) {
    const m = rng.entero(2, 3), n = rng.entero(3, 5), t = rng.elegir([10, 15, 20, 25, 35, 40, 50, 55, 65, 70, 80, 100, 110, 130]), M = m ** n, T0 = n * t, T = red(T0);
    return {
      enunciado: [TZ(), ` = ${cis(m, t)}.`], pregunta: [`¿Cuánto es z${SUP(n)}, con el argumento entre 0° y 360°?`],
      datos: [D.moivre, D.vuelta], correcta: cis(M, T),
      errores: [
        et('C15', cis(m * n, T), t2 => `Bien el argumento. Pero el módulo se eleva: ${f(m)}${SUP(n)} = ${f(M)}; multiplicándolo por ${n} sale ${t2}.`),
        et('C20', cis(M, t), t2 => `Bien el módulo, ${f(M)}. Pero el argumento se multiplica por ${n}; sin eso sale ${t2}.`),
        et('TAL-SIN-POT', cis(m, T), t2 => `Bien el argumento. Pero el módulo también se eleva a la ${n}; sin eso sale ${t2}.`),
        et('TAL-ANG-SUMA', cis(M, red(t + n)), t2 => `Bien el módulo, ${f(M)}. Pero el argumento se multiplica por ${n}, no se le suma ${n}; así sale ${t2}.`),
      ],
      solucion: [[`Módulo: ${f(m)}${SUP(n)} = ${f(M)}. Argumento: ${n} · ${f(t)}° = ${f(T0)}°${T0 !== T ? `, que es ${f(T)}°` : ''}.`], [`z${SUP(n)} = `, TX(cis(M, T)), '.']],
      _datos: { m, n, t },
    };
  }
  function raizT(rng) {
    const n = rng.elegir([3, 4, 5, 6]), m = rng.entero(2, 3), t0 = 5 * rng.entero(2, Math.floor(355 / n / 5)), T = n * t0, M = m ** n, paso = 360 / n;
    const esRaiz = g => Math.abs((((g - t0) % paso) + paso) % paso) < 1e-9;
    const malo = red(T + paso), medio = t0 + 180 / n, k = rng.entero(1, n - 1), g = t0 + k * paso;
    if (esRaiz(malo) || esRaiz(medio)) return null;
    const ord = { 3: 'cúbica', 4: 'cuarta', 5: 'quinta', 6: 'sexta' }[n];
    return {
      enunciado: ['El complejo ', TZ(), ` = ${cis(M, T)} tiene ${n} raíces de índice ${n}.`], pregunta: [`¿Cuál de estos complejos es una raíz ${ord} de z?`],
      datos: [D.raices, `${f(m)}${SUP(n)} = ${f(M)}`], correcta: cis(m, g),
      errores: [
        et('TAL-MOD-IGUAL', cis(M, g), t => `Bien el argumento. Pero el módulo de la raíz es el número que elevado a la ${n} da ${f(M)}; dejándolo igual sale ${t}.`),
        et('TAL-ANG-SIN-DIVIDIR', cis(m, malo), t => `Bien el módulo, ${f(m)}. Pero el argumento ${f(T)}° se divide entre ${n} antes de sumar ${f(paso)}°; sin dividir sale ${t}.`),
        et('TAL-MEDIA-VUELTA', cis(m, medio), t => `Bien el módulo y el primer argumento, ${f(t0)}°. Pero las raíces se separan 360° ÷ ${n} = ${f(paso)}°; con la mitad sale ${t}.`),
      ],
      solucion: [[`Módulo ${f(m)}, porque ${f(m)}${SUP(n)} = ${f(M)}. Argumentos: ${f(T)}° ÷ ${n} = ${f(t0)}°, y los demás cada 360° ÷ ${n} = ${f(paso)}°.`], ['Una raíz es ', TX(cis(m, g)), '.']],
      _datos: { n, M, T },
    };
  }

  // ======================= Idea 6: el módulo mide distancias =======================
  const dentro = z0 => `z${mas(-z0[0], f(Math.abs(z0[0])))}${mas(-z0[1], mono(Math.abs(z0[1]), 'i'))}`;
  function centroRadio(rng) {
    const z0 = [noCero(rng, -6, 6), noCero(rng, -6, 6)], R = rng.entero(2, 7), o = (c, rad) => `Centro ${fz(c)} y radio ${f(rad)}`;
    return {
      enunciado: [`Una circunferencia del plano complejo es |${dentro(z0)}| = ${f(R)}.`], pregunta: ['¿Cuáles son su centro y su radio?'],
      datos: [D.circ, D.dist], correcta: o(z0, R),
      errores: [
        et('TAL-CENTRO-SIGNO', o([-z0[0], -z0[1]], R), t => `Bien el radio. Pero el centro es lo que se resta a z: ${dentro(z0)} es z − (${fz(z0)}); con los signos que se ven sale «${t}».`),
        et('TAL-CENTRO-SIGNO', o([z0[0], -z0[1]], R), t => `Bien el radio y la parte real del centro. Pero la parte imaginaria también cambia de signo; sin cambiarla sale «${t}».`),
        et('TAL-RADIO-CUADRADO', o(z0, R * R), t => `Bien el centro. Pero el módulo ya es la distancia: el radio no se eleva al cuadrado; elevándolo sale «${t}».`),
        et('TAL-CENTRO-SIGNO', o([-z0[0], z0[1]], R), t => `Bien el radio y la parte imaginaria del centro. Pero la parte real también cambia de signo; sin cambiarla sale «${t}».`),
      ],
      solucion: [[`${dentro(z0)} = z − (${fz(z0)}): lo que se resta a z es el centro, y el número de la derecha, el radio.`], [TX(o(z0, R)), '.']],
      _datos: { z0, R },
    };
  }
  function distancia(rng) {
    const z = [noCero(rng, -6, 7), noCero(rng, -6, 7)], w = [noCero(rng, -6, 7), noCero(rng, -6, 7)], d = [z[0] - w[0], z[1] - w[1]], n = norma(d);
    if (d[0] === 0 || d[1] === 0 || Math.abs(d[0]) === Math.abs(d[1])) return null;
    // La suma en vez de la resta no puede dar casi lo mismo que la correcta (10 junto a √104).
    if (Math.abs(Math.sqrt(norma([z[0] + w[0], z[1] + w[1]])) - Math.sqrt(n)) < 0.02 * Math.sqrt(n)) return null;
    return {
      enunciado: [TZ(), ` = ${fz(z)} y `, TW(), ` = ${fz(w)} son dos puntos del plano complejo.`], pregunta: ['¿Qué distancia hay entre ellos?'],
      datos: [D.dist, D.mod], correcta: raiz(n),
      errores: [
        et('TAL-SUMA-PARTES', f(Math.abs(d[0]) + Math.abs(d[1])), t => `Bien restar: z − w = ${fz(d)}. Pero la distancia es su módulo, no la suma de sus partes; sumando sale ${t}.`),
        et('TAL-OP', raiz(norma([z[0] + w[0], z[1] + w[1]])), t => `Bien sacar un módulo. Pero va el de la resta, z − w = ${fz(d)}; con la suma sale ${t}.`),
        et('TAL-SIN-RAIZ', f(n), t => `Bien ${f(d[0] * d[0])} + ${f(d[1] * d[1])}. Pero falta la raíz cuadrada; sin ella sale ${t}.`),
      ],
      solucion: [[`z − w = ${fz(d)}, y su módulo es √(${f(d[0] * d[0])} + ${f(d[1] * d[1])}) = √${n}.`], ['La distancia es ', TX(raiz(n)), '.']],
      _datos: { z, w },
    };
  }
  function extremo(rng) {
    const [a, b, h] = rng.elegir(TERNAS), z0 = [rng.elegir([1, -1]) * a, rng.elegir([1, -1]) * b], R = rng.entero(1, Math.min(4, h - 2)), mayor = rng.elegir([true, false]);
    const val = mayor ? h + R : h - R;
    return {
      enunciado: [`Un disco del plano complejo es |z − (${fz(z0)})| ≤ ${f(R)}.`], pregunta: [`¿Cuál es el ${mayor ? 'mayor' : 'menor'} valor de |z| entre sus puntos?`],
      datos: [D.disco, D.mod, D.origen], correcta: f(val),
      errores: [
        et('TAL-SOLO-CENTRO', f(h), t => `Bien el módulo del centro. Pero desde el centro todavía hay un radio de diferencia; sin contarlo sale ${t}.`),
        et('CX36', f(R), t => `Bien mirar el radio. Pero el centro no es el origen: está a ${f(h)} de él; con el radio solo sale ${t}.`),
        et('TAL-PIDE-OTRA', f(mayor ? h - R : h + R), t => `Bien combinar ${f(h)} y ${f(R)}. Pero ese es el ${mayor ? 'menor' : 'mayor'} valor; así sale ${t}.`),
        et('TAL-SUMA-PARTES', f(a + b + (mayor ? R : -R)), t => `Bien usar el centro y el radio. Pero la distancia del centro al origen es su módulo, ${f(h)}, no la suma de sus partes; así sale ${t}.`),
      ],
      solucion: [[`El centro está a √(${f(a * a)} + ${f(b * b)}) = ${f(h)} del origen. El punto más ${mayor ? 'lejano' : 'cercano'} está un radio ${mayor ? 'más allá' : 'antes'}: ${f(h)} ${mayor ? '+' : '−'} ${f(R)}.`], [`El ${mayor ? 'mayor' : 'menor'} |z| es `, TX(f(val)), '.']],
      _datos: { z0, R, mayor },
    };
  }

  const CONSTRUIR = {
    suma, igualdad, 'potencia-i': potenciaI, producto, binomio, modulo, division, condicion,
    'operar-polar': operarPolar, 'a-binomica': aBinomica, 'potencia-polar': potenciaPolar, raiz: raizT,
    'centro-radio': centroRadio, distancia, extremo,
  };

  return { id: ID, titulo: 'Números complejos', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
