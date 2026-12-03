/*
 * Generador «trig-inversas»: la práctica de las seis ideas de trigonometria.funciones-trigonometricas-inversas
 * (contenido/teoria/trigonometria/funciones-trigonometricas-inversas.js). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['trig-inversas']) y en Node (require). No usa ningún motor: los valores
 * salen de Math y de la tabla de notables. Rehecho en la Etapa 12 (3 dic 2026; propuesta
 * docs/etapa12/propuesta-trigonometria.md, decisión 7): los tipos viejos (lugar geométrico, intersección de gráficas,
 * sector) salen; la ecuación con la pareja arcsec + arccsc vuelve como nivel de examen de la idea 4.
 *
 * Convención de ramas: arcsen [−π/2; π/2], arccos [0; π], arctan ⟨−π/2; π/2⟩, arccot ⟨0; π⟩, arcsec u = arccos(1/u),
 * arccsc u = arcsen(1/u).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; generar(semilla, { tipo }) uno solo; sin nada, las seis ideas con el mismo peso.
 *   rama-arcoseno     valor-sen (1) arcsen de un notable · puede-sen (2) qué ángulo puede devolver · suma-sen (3) m·arcsen + n·arcsen
 *   tres-ramas        valor-cos (1) · propiedad (2) arccos u desde arcsen u, o arccos(−u) · ecuacion (3) arcsen x y arccos x
 *   arcotangente      valor-tan (1) · puede-tan (2) · tres (3) arctan ± arccos ± arcsen
 *   otras-tres        valor-otras (1) arcsec, arccsc o arccot · entra (2) qué número no entra · par (3) arcsec + arccsc = π/2
 *   grafica-reflejo   dominio (1) de arcsen o arccos(bx + c) · rango (2) de a·arcfn x + d · rango-pq (3) p·arcsen x + q·arccos x
 *   componer          vuelta (1) arcfn(fn θ) fuera de la rama · cruce (2) sen(arccos u) y parecidas · suma-vuelta (3)
 *
 * Colores (cabecera de la teoría): el ángulo carmín (th, h); sen, tan y csc naranja (fs, o); cos, cot y sec turquesa
 * (fc, i); el rango violeta (rg, f). Datos (punto 13): la definición de cada inversa, los notables y la propiedad que se
 * usa; nunca el valor pedido.
 * Errores: IN1 a IN29 de docs/investigacion/trigonometria-ideas-erroneas.md (anexo de inversas, hipótesis; IN5 parcial
 * por BT15); INV-* son hipótesis de la propuesta (decisión 8). Cada explicación empieza por lo que el alumno hizo bien.
 * Cuentas comprobadas con un script aparte (casos.json, «verificacion») y con el recálculo de generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'trig-inversas';
  const TRI = 'docs/investigacion/trigonometria-ideas-erroneas.md';
  const v = P.v, f = (x, d = 2) => P.formatear(x, d);
  const PI = Math.PI, rad = g => g * PI / 180, deg = r => r * 180 / PI;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  function piQ(k, d = 1) { if (d < 0) { k = -k; d = -d; } const g = mcd(k, d) || 1; k /= g; d /= g; if (!k) return '0'; return `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}π${d === 1 ? '' : '/' + d}`; }
  const piG = g => piQ(Math.round(g), 180);
  const qt = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = mcd(p, q) || 1; return `${p < 0 ? '−' : ''}${Math.abs(p / g)}${q / g === 1 ? '' : '/' + q / g}`; };
  const ent = n => (n < 0 ? `−${-n}` : `${n}`);
  const numTxt = x => { for (let d = 1; d <= 300; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return qt(n, d); } return f(x); };
  const EXA = [[0, '0'], [0.5, '1/2'], [Math.SQRT2 / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(3), '√3'], [2, '2'], [2 * Math.sqrt(3) / 3, '2√3/3'], [Math.SQRT2, '√2']];
  const ex = x => { const e = EXA.find(([n]) => Math.abs(Math.abs(x) - n) < 1e-9); return e ? (x < -1e-9 ? '−' : '') + e[1] : null; };
  const U = { '0': 0, '1/2': 0.5, '−1/2': -0.5, '√2/2': Math.SQRT2 / 2, '−√2/2': -Math.SQRT2 / 2, '√3/2': Math.sqrt(3) / 2, '−√3/2': -Math.sqrt(3) / 2,
    '1': 1, '−1': -1, '√3': Math.sqrt(3), '−√3': -Math.sqrt(3), '√3/3': Math.sqrt(3) / 3, '−√3/3': -Math.sqrt(3) / 3, '2': 2, '−2': -2,
    '√2': Math.SQRT2, '−√2': -Math.SQRT2, '2√3/3': 2 * Math.sqrt(3) / 3, '−2√3/3': -2 * Math.sqrt(3) / 3 };
  const ARC = {
    sen: x => (Math.abs(x) <= 1 + 1e-12 ? deg(Math.asin(Math.max(-1, Math.min(1, x)))) : NaN),
    cos: x => (Math.abs(x) <= 1 + 1e-12 ? deg(Math.acos(Math.max(-1, Math.min(1, x)))) : NaN),
    tan: x => deg(Math.atan(x)),
    cot: x => 90 - deg(Math.atan(x)),
    sec: x => (Math.abs(x) >= 1 - 1e-12 ? deg(Math.acos(Math.max(-1, Math.min(1, 1 / x)))) : NaN),
    csc: x => (Math.abs(x) >= 1 - 1e-12 ? deg(Math.asin(Math.max(-1, Math.min(1, 1 / x)))) : NaN),
  };
  const red = a => Math.round(a * 1e6) / 1e6;
  const NOMBRE = { sen: 'arcsen', cos: 'arccos', tan: 'arctan', cot: 'arccot', sec: 'arcsec', csc: 'arccsc' };
  const FAMV = { sen: 'fs', tan: 'fs', csc: 'fs', cos: 'fc', cot: 'fc', sec: 'fc' };
  const VARS = { th: { nombre: 'el ángulo', color: 'h' }, fs: { nombre: 'un valor de seno, tangente o cosecante', color: 'o' },
    fc: { nombre: 'un valor de coseno, cotangente o secante', color: 'i' }, rg: { nombre: 'el rango', color: 'f' } };
  const vu = (fn, t) => v(FAMV[fn], t);
  const TH = t => v('th', t);
  const HIP = { respaldo: 'hipotesis', fuente: TRI };
  const err = (id, texto, explicacion, resp) => (texto === null || texto === undefined ? null
    : Object.assign({ id, clave: texto, texto, explicacion }, resp || (id === 'IN5' ? { respaldo: 'parcial', fuente: TRI } : /^IN\d/.test(id) ? HIP : { respaldo: 'hipotesis', fuente: null })));

  // ---- Datos (una línea cada uno; herramientas, no el paso hecho) ----
  const D = {
    sen: 'arcsen u es el ángulo entre −π/2 y π/2 cuyo seno es u.',
    cos: 'arccos u es el ángulo entre 0 y π cuyo coseno es u.',
    tan: 'arctan u es el ángulo mayor que −π/2 y menor que π/2 cuya tangente es u.',
    sec: 'arcsec u es el ángulo de [0; π] sin π/2 cuya secante es u; vale arccos(1/u).',
    csc: 'arccsc u es el ángulo de [−π/2; π/2] sin 0 cuya cosecante es u; vale arcsen(1/u).',
    cot: 'arccot u es el ángulo de ⟨0; π⟩ cuya cotangente es u; vale π/2 − arctan u.',
    nSen: 'sen(π/6) = 1/2; sen(π/4) = √2/2; sen(π/3) = √3/2; sen(π/2) = 1.',
    nCos: 'cos 0 = 1; cos(π/6) = √3/2; cos(π/4) = √2/2; cos(π/3) = 1/2; cos(π/2) = 0.',
    nTan: 'tan(π/6) = √3/3; tan(π/4) = 1; tan(π/3) = √3.',
    signo: 'sen(−θ) = −sen θ; tan(−θ) = −tan θ; cos(π − θ) = −cos θ.',
    radian: 'π rad = 180°.',
    comp: 'arcsen u + arccos u = π/2, para u entre −1 y 1.',
    pares: 'arcsec u + arccsc u = π/2; arctan u + arccot u = π/2.',
    dom: 'arcsen y arccos aceptan números de −1 a 1; arctan acepta cualquier número.',
    rango: 'Rangos: arcsen, [−π/2; π/2]; arccos, [0; π]; arctan, ⟨−π/2; π/2⟩.',
    neg: 'Al multiplicar una desigualdad por un número negativo, el orden se invierte.',
    vS: 'arcsen(sen θ) es el ángulo de [−π/2; π/2] con el mismo seno que θ.',
    vC: 'arccos(cos θ) es el ángulo de [0; π] con el mismo coseno que θ.',
    vT: 'arctan(tan θ) es el ángulo de ⟨−π/2; π/2⟩ con la misma tangente que θ.',
    reduc: 'sen(π − θ) = sen θ; cos(−θ) = cos θ; tan(θ − π) = tan θ.',
    pita: 'En un triángulo rectángulo, cateto² + cateto² = hipotenusa².',
    razones: 'sen = opuesto/hipotenusa; cos = adyacente/hipotenusa; tan = opuesto/adyacente.',
  };
  const R = (texto, extra = {}) => Object.assign({ correcta: { clave: texto, texto } }, extra);

  // ===================== Idea 1: arco seno =====================
  const SEN_U = ['1/2', '−1/2', '√2/2', '−√2/2', '√3/2', '−√3/2', '1', '−1'];
  function valorSen(rng) {
    const ut = rng.elegir(SEN_U), t = ARC.sen(U[ut]), ok = piG(t);
    return R(ok, {
      enunciado: ['Se pide un arco seno.'], pregunta: ['¿Cuánto vale arcsen(', vu('sen', ut), '), en radianes?'],
      datos: [D.sen, D.nSen, D.signo],
      errores: [err('IN1', piG(180 - t), `Ese ángulo también tiene seno ${ut}, pero está fuera de la rama de −π/2 a π/2.`),
        err('IN4', t < 0 ? piG(t + 360) : null, `Es el mismo giro con una vuelta más: tiene seno ${ut}, pero pasa de π/2.`),
        err('IN29', piG(-t), `El tamaño está bien, pero con u ${U[ut] < 0 ? 'negativo' : 'positivo'} el ángulo lleva ese mismo signo.`),
        err('IN7', piG(90 - t), `Ese es el ángulo cuyo coseno vale ${ut}: el complemento. Aquí se pide el seno.`)],
      solucion: [['Se busca el ángulo entre −π/2 y π/2 cuyo seno es ese número.'], ['arcsen(', vu('sen', ut), ') = ', TH(ok)]],
      _datos: { fn: 'sen', u: U[ut] },
    });
  }
  const DENTRO_SEN = ['π/3', '−π/4', 'π/6', '−π/2', '−π/3', 'π/4', '−π/6', 'π/2'];
  const FUERA_SEN = [['2π/3', 'IN1'], ['5π/6', 'IN1'], ['3π/4', 'IN1'], ['7π/6', 'IN1'], ['11π/6', 'IN4'], ['5π/3', 'IN4'], ['π', 'INV-RANGO'], ['−2π/3', 'IN1']];
  function puedeSen(rng) {
    const ok = rng.elegir(DENTRO_SEN);
    return R(ok, {
      enunciado: ['El arco seno devuelve un solo ángulo para cada número u.'], pregunta: ['¿Cuál de estos ángulos puede ser el valor de arcsen ', vu('sen', 'u'), '?'],
      datos: [D.sen, D.radian],
      errores: FUERA_SEN.map(([t, e]) => err(e, t, `${t} sí tiene un seno, pero está fuera de la rama de −π/2 a π/2: el arco seno no lo devuelve.`)),
      solucion: [[`El arco seno solo devuelve ángulos de −π/2 a π/2, y ${ok} está ahí.`], ['−π/2 ≤ ', TH(ok), ' ≤ π/2']],
      _datos: { angulo: ok },
    });
  }
  const coefTxt = m => (m === 1 ? '' : m === -1 ? '−' : `${m} · `);
  function sumaSen(rng) {
    let m, n, u1, u2;
    do { m = rng.elegir([1, 2, 3, -1]); n = rng.elegir([1, -1, 2]); u1 = rng.elegir(SEN_U); u2 = rng.elegir(SEN_U); } while (u1 === u2 || (U[u1] >= 0 && U[u2] >= 0));
    const t1 = ARC.sen(U[u1]), t2 = ARC.sen(U[u2]), E = m * t1 + n * t2;
    const otro = (t, u) => (U[u] < 0 ? t + 360 : 180 - t);
    return R(piG(E), {
      enunciado: ['E = ', coefTxt(m), 'arcsen(', vu('sen', u1), ') ', n < 0 ? '− ' : '+ ', Math.abs(n) === 1 ? '' : `${Math.abs(n)} · `, 'arcsen(', vu('sen', u2), ').'],
      pregunta: ['¿Cuánto vale E?'], datos: [D.sen, D.nSen, D.signo],
      errores: [err('IN29', piG(m * Math.abs(t1) + n * Math.abs(t2)), 'Los tamaños están bien, pero arcsen de un número negativo es negativo.'),
        err(U[u1] < 0 ? 'IN4' : 'IN1', piG(m * otro(t1, u1) + n * t2), 'Ese ángulo tiene el seno pedido, pero no está en la rama de −π/2 a π/2.'),
        err('INV-COEF', piG(t1 + Math.sign(n) * t2), 'Los arcos seno están bien, pero falta multiplicarlos por sus números.'),
        err('INV-COEF', piG(m * t1 - n * t2), 'Los arcos seno están bien, pero el segundo término va con el signo del enunciado.')],
      solucion: [['Cada arco seno sale de la rama, con su signo; después se multiplica y se suma.'], [`E = ${ent(m)} · (${piG(t1)}) + ${ent(n)} · (${piG(t2)}) = `, TH(piG(E))]],
      _datos: { m, n, u1: U[u1], u2: U[u2] },
    });
  }

  // ===================== Idea 2: arco coseno =====================
  const COS_U = ['1/2', '−1/2', '√2/2', '−√2/2', '√3/2', '−√3/2', '0', '−1'];
  function valorCos(rng) {
    const ut = rng.elegir(COS_U), t = ARC.cos(U[ut]), ok = piG(t);
    return R(ok, {
      enunciado: ['Se pide un arco coseno.'], pregunta: ['¿Cuánto vale arccos(', vu('cos', ut), '), en radianes?'],
      datos: [D.cos, D.nCos, D.signo],
      errores: [err('IN2', U[ut] < 0 ? piG(-ARC.cos(-U[ut])) : null, 'El tamaño de referencia está bien, pero el arco coseno nunca da negativos.'),
        err('IN1', t > 1e-9 && t < 180 - 1e-9 ? piG(360 - t) : null, `Ese ángulo también tiene coseno ${ut}, pero está en la mitad de abajo.`),
        err('IN7', piG(90 - t), `Ese es el ángulo cuyo seno vale ${ut}. Aquí se pide el coseno.`),
        err('IN29', U[ut] < 0 ? piG(180 - t) : null, `Ese es el arco coseno del número sin signo; con avance negativo el giro pasa de π/2.`),
        err('IN1', piG(t + 180), 'Ese ángulo tiene el coseno opuesto y está fuera de la mitad de arriba.')],
      solucion: [['Se busca el ángulo entre 0 y π con ese coseno.'], ['arccos(', vu('cos', ut), ') = ', TH(ok)]],
      _datos: { fn: 'cos', u: U[ut] },
    });
  }
  function propiedad(rng) {
    const q = rng.elegir([5, 7, 8, 9, 10, 12]); let p; do { p = rng.entero(1, q - 1); } while (mcd(p, q) !== 1 || 2 * p >= q);
    if (rng.entero(0, 1) === 0) {
      const ok = piQ(q - 2 * p, 2 * q);
      return R(ok, {
        enunciado: [`Para cierto número u, arcsen `, vu('sen', 'u'), ` = ${piQ(p, q)}.`], pregunta: ['¿Cuánto vale arccos ', vu('cos', 'u'), '?'],
        datos: [D.comp],
        errores: [err('IN13', piQ(p, q), 'Los dos son ángulos del mismo número, pero no son iguales: se reparten π/2.'),
          err('IN11', piQ(q - p, q), 'Restar está bien, pero suman π/2, no π.'),
          err('IN12', piQ(-p, q), 'No son opuestos: suman π/2, y el arco coseno nunca es negativo.'),
          err('INV-SUMA', piQ(q + 2 * p, 2 * q), `Usar π/2 está bien, pero hay que restarle ${piQ(p, q)}, no sumárselo.`)],
        solucion: [['El arco seno y el arco coseno del mismo número suman π/2.'], [`π/2 − ${piQ(p, q)} = `, TH(ok)]],
        _datos: { forma: 'comp', p, q },
      });
    }
    const ok = piQ(q - p, q);
    return R(ok, {
      enunciado: [`Para cierto número u, arccos `, vu('cos', 'u'), ` = ${piQ(p, q)}.`], pregunta: ['¿Cuánto vale arccos(−', vu('cos', 'u'), ')?'],
      datos: [D.cos, 'arccos(−u) = π − arccos u.'],
      errores: [err('IN2', piQ(-p, q), 'Copiar el signo sirve en el arco seno, pero el arco coseno nunca es negativo.'),
        err('IN29', piQ(p, q), 'El tamaño de partida está bien, pero con −u el ángulo cambia.'),
        err('IN7', piQ(q - 2 * p, 2 * q), 'Restar está bien, pero de π, no de π/2.'),
        err('IN1', piQ(q + p, q), 'Ese ángulo pasa de π: está fuera de la rama del arco coseno.')],
      solucion: [['Con −u, el ángulo es lo que le falta al de u para llegar a π.'], [`π − ${piQ(p, q)} = `, TH(ok)]],
      _datos: { forma: 'neg', p, q },
    });
  }
  const FORMAS2 = {
    A: m => ({ txt: `${m === 1 ? '' : m + ' · '}arcsen x = arccos x`, S: 90 / (m + 1), S11: 180 / (m + 1) }),
    B: m => ({ txt: `arcsen x = ${m === 1 ? '' : m + ' · '}arccos x`, S: 90 * m / (m + 1), S11: 180 * m / (m + 1) }),
    C: r => ({ txt: `arcsen x − arccos x = ${piG(r)}`, S: (r + 90) / 2, S11: (r + 180) / 2 }),
    D: c => ({ txt: `arcsen x + 2 · arccos x = ${piG(c)}`, S: 180 - c, S11: 360 - c }),
    E: r => ({ txt: `arccos x − arcsen x = ${piG(r)}`, S: (90 - r) / 2, S11: (180 - r) / 2 }),
  };
  // Sin C30 ni E30: son tri-25 de la prueba del curso (auditoría, 3 dic).
  const CASOS2 = [['A', 1], ['A', 2], ['B', 1], ['B', 2], ['C', -30], ['C', 90], ['C', 0], ['D', 150], ['D', 120], ['D', 135], ['E', -30], ['E', 90], ['E', 150], ['E', 210]];
  function ecuacion(rng) {
    const [forma, k] = rng.elegir(CASOS2), F = FORMAS2[forma](k), x = Math.sin(rad(F.S)), xt = ex(x);
    return R(xt, {
      enunciado: ['Se cumple ', F.txt, '.'], pregunta: ['¿Cuánto vale x?'],
      datos: [D.comp, D.nSen],
      errores: [err('INV-ANGULO-POR-X', piG(F.S), `Despejar el arco seno está bien: vale ${piG(F.S)}. Pero x es su seno.`),
        err('IN7', ex(Math.cos(rad(F.S))), `El ángulo ${piG(F.S)} está bien, pero x es su seno, no su coseno.`),
        err('IN11', Math.abs(F.S11) <= 90 + 1e-9 ? ex(Math.sin(rad(F.S11))) : null, 'Cambiar una inversa por la otra está bien, pero suman π/2, no π.'),
        err('IN29', xt !== '0' ? ex(-x) : null, 'El tamaño está bien, pero el signo de x es el del arco seno que se despejó.')],
      solucion: [['Se cambia arccos x por π/2 − arcsen x, se despeja el arco seno y x es su seno.'], [`arcsen x = ${piG(F.S)}; x = `, xt]],
      _datos: { forma, k },
    });
  }

  // ===================== Idea 3: arco tangente =====================
  const TAN_U = ['1', '−1', '√3', '−√3', '√3/3', '−√3/3'];
  function valorTan(rng) {
    const ut = rng.elegir(TAN_U), t = ARC.tan(U[ut]), ok = piG(t);
    return R(ok, {
      enunciado: ['Se pide un arco tangente.'], pregunta: ['¿Cuánto vale arctan(', vu('tan', ut), '), en radianes?'],
      datos: [D.tan, D.nTan, D.signo],
      errores: [err('IN1', piG(t + 180), `Ese ángulo también tiene tangente ${ut}, pero pasa de π/2.`),
        err('IN4', t < 0 ? piG(t + 360) : null, 'Es el mismo giro con una vuelta más, fuera de la rama.'),
        err('IN29', piG(-t), 'El tamaño está bien, pero el signo de u pasa al ángulo.'),
        err('IN26', piG(90 - t), `Ese es el ángulo cuya cotangente vale ${ut}. Aquí se pide la tangente.`)],
      solucion: [['Se busca el ángulo entre −π/2 y π/2, sin los bordes, con esa tangente.'], ['arctan(', vu('tan', ut), ') = ', TH(ok)]],
      _datos: { fn: 'tan', u: U[ut] },
    });
  }
  const DENTRO_TAN = ['−2π/5', 'π/3', '−π/12', '5π/12', '−π/4', '3π/8'];
  const FUERA_TAN = [['π/2', 'IN18'], ['−π/2', 'IN18'], ['3π/4', 'IN26'], ['5π/6', 'IN26'], ['5π/4', 'IN1'], ['2π/3', 'IN1']];
  function puedeTan(rng) {
    const ok = rng.elegir(DENTRO_TAN);
    return R(ok, {
      enunciado: ['El arco tangente devuelve un solo ángulo para cada número u.'], pregunta: ['¿Cuál de estos ángulos puede ser el valor de arctan ', vu('tan', 'u'), '?'],
      datos: [D.tan],
      errores: FUERA_TAN.map(([t, e]) => err(e, t, e === 'IN18' ? `${t} es un borde de la rama: ahí la tangente no existe.` : `${t} está fuera de la rama del arco tangente, entre −π/2 y π/2.`)),
      solucion: [[`El arco tangente devuelve ángulos entre −π/2 y π/2, sin los bordes, y ${ok} está adentro.`], ['−π/2 < ', TH(ok), ' < π/2']],
      _datos: { angulo: ok },
    });
  }
  const sg = s => (s > 0 ? ' + ' : ' − ');
  function tres(rng) {
    let u1, u2, u3, s2, s3;
    do { u1 = rng.elegir(TAN_U); u2 = rng.elegir(COS_U); u3 = rng.elegir(SEN_U); s2 = rng.elegir([1, -1]); s3 = rng.elegir([1, -1]); } while (U[u1] > 0 && U[u2] >= 0 && U[u3] >= 0);
    const a = ARC.tan(U[u1]), b = ARC.cos(U[u2]), c = ARC.sen(U[u3]), E = a + s2 * b + s3 * c;
    return R(piG(E), {
      enunciado: ['E = arctan(', vu('tan', u1), ')', sg(s2), 'arccos(', vu('cos', u2), ')', sg(s3), 'arcsen(', vu('sen', u3), ').'],
      pregunta: ['¿Cuánto vale E?'], datos: [D.tan, D.cos, D.sen, 'Valores notables de seno, coseno y tangente en π/6, π/4 y π/3.'],
      errores: [err('IN2', U[u2] < 0 ? piG(a - s2 * ARC.cos(-U[u2]) + s3 * c) : null, 'El arco coseno de un número negativo no es negativo: es π menos el de su opuesto.'),
        err(U[u1] < 0 ? 'IN1' : 'IN29', U[u1] < 0 ? piG(a + 180 + s2 * b + s3 * c) : piG(-a + s2 * b + s3 * c), 'Los otros dos están bien, pero el arco tangente sale de su rama, con el signo de u.'),
        err('INV-COEF', piG(a + s2 * b - s3 * c), 'Cada inversa está bien, pero el último término va con el signo del enunciado.'),
        err('IN7', piG(a + s2 * (90 - b) + s3 * c), 'Esa cuenta usa el arco seno donde va el arco coseno.')],
      solucion: [['Cada inversa sale de su rama, con su signo; después se suma.'], [`E = ${piG(a)}${sg(s2)}${piG(b)}${sg(s3)}(${piG(c)}) = `, TH(piG(E))]],
      _datos: { u1: U[u1], u2: U[u2], u3: U[u3], s2, s3 },
    });
  }

  // ===================== Idea 4: arco cotangente, secante y cosecante =====================
  const OTRAS_U = { sec: ['2', '−2', '√2', '−√2', '2√3/3', '−2√3/3', '−1'], csc: ['2', '−2', '√2', '−√2', '2√3/3', '−2√3/3', '1'], cot: ['1', '−1', '√3', '−√3', '√3/3', '−√3/3'] };
  function valorOtras(rng) {
    const fn = rng.elegir(['sec', 'csc', 'cot']), ut = rng.elegir(OTRAS_U[fn]), t = ARC[fn](U[ut]), ok = piG(t);
    const errores = fn === 'cot'
      ? [err('IN19', U[ut] < 0 ? piG(deg(Math.atan(1 / U[ut]))) : null, 'arctan(1/u) sirve si u es positivo; con u negativo cae fuera de ⟨0; π⟩.'),
        err('IN26', piG(ARC.tan(U[ut])), `Ese es el arco tangente de ${ut}; el arco cotangente es π/2 menos ese ángulo.`),
        err('IN29', piG(ARC.cot(-U[ut])), 'La cuenta está bien, pero falta el signo de u.')]
      : [err('IN7', piG(90 - t), `Ese ángulo es el de la otra de la pareja, que suma π/2 con este.`),
        err('IN29', U[ut] < 0 ? piG(ARC[fn](-U[ut])) : null, 'El recíproco está bien, pero falta el signo de u.'),
        err('IN5', Math.abs(U[ut]) > 1 ? 'No existe' : null, `${NOMBRE[fn]} no es «1 entre ${NOMBRE[fn === 'sec' ? 'cos' : 'sen']}»: se usa el recíproco del número, 1/u.`),
        err(fn === 'sec' ? 'IN2' : 'IN1', U[ut] < 0 ? (fn === 'sec' ? piG(-ARC.cos(-1 / U[ut])) : piG(180 - t)) : null, fn === 'sec' ? 'El arco secante usa la rama del arco coseno: nunca da negativos.' : 'Ese ángulo tiene la cosecante pedida, pero está fuera de la rama del arco seno.')];
    return R(ok, {
      enunciado: [`Se pide un ${{ sec: 'arco secante', csc: 'arco cosecante', cot: 'arco cotangente' }[fn]}.`], pregunta: [`¿Cuánto vale ${NOMBRE[fn]}(`, vu(fn, ut), '), en radianes?'],
      datos: fn === 'cot' ? [D.cot, D.nTan, D.signo] : fn === 'sec' ? [D.sec, D.nCos, D.signo] : [D.csc, D.nSen, D.signo],
      errores, solucion: [[fn === 'cot' ? 'π/2 menos el arco tangente: queda en ⟨0; π⟩.' : 'Se pasa al recíproco y se usa la rama que ya se conoce.'], [`${NOMBRE[fn]}(`, vu(fn, ut), ') = ', TH(ok)]],
      _datos: { fn, u: U[ut] },
    });
  }
  const ENTRAN = { '2': 2, '−1': -1, '−3': -3, '√2': Math.SQRT2, '5/2': 2.5, '−√3': -Math.sqrt(3), '1': 1, '−4/3': -4 / 3 };
  const NO_ENTRAN = [['1/2', 0.5], ['−2/3', -2 / 3], ['0', 0], ['√2/2', Math.SQRT2 / 2], ['−1/3', -1 / 3], ['0,9', 0.9]];
  const recTxt = x => ex(1 / x) || numTxt(1 / x);
  function entra(rng) {
    const fn = rng.elegir(['sec', 'csc']), [no, nv] = rng.elegir(NO_ENTRAN), razon = fn === 'sec' ? 'coseno' : 'seno';
    return R(no, {
      enunciado: [`Se quiere calcular ${NOMBRE[fn]} `, vu(fn, 'u'), '.'], pregunta: ['¿Cuál de estos números no puede ser u?'],
      datos: [fn === 'sec' ? D.sec : D.csc],
      errores: Object.entries(ENTRAN).map(([b, bv]) => err('INV-RANGO', b, `Pensar en el recíproco está bien: el de ${b} es ${recTxt(bv)}, un ${razon} posible.`)),
      solucion: [[`${no} está entre −1 y 1: ${nv === 0 ? 'no tiene recíproco' : `su recíproco, ${recTxt(nv)}, no es un ${razon}`}.`], [vu(fn, 'u'), ' ≤ −1 o ', vu(fn, 'u'), ' ≥ 1']],
      _datos: { fn, valor: no },
    });
  }
  const lin = (p, q) => `${p === 1 ? '' : p === -1 ? '−' : ent(p)}x${q ? (q > 0 ? ` + ${q}` : ` − ${-q}`) : ''}`;
  function par(rng) {
    for (;;) {
      const tipo = rng.elegir(['sc', 'sc', 'tc']), p = rng.elegir([2, 3, 4, -1]), r = rng.elegir([1, -2, 5]), q = rng.entero(-6, 6), s = rng.entero(-6, 6);
      if (p === r) continue;
      const x = (s - q) / (p - r), u = p * x + q;
      if ((tipo === 'sc' && Math.abs(u) < 1) || Math.abs(x * 2 - Math.round(x * 2)) > 1e-9 || Math.abs(x) > 9) continue;
      const fa = tipo === 'sc' ? ['arcsec', 'arccsc'] : ['arctan', 'arccot'];
      return R(numTxt(x), {
        enunciado: ['Se cumple ', `${fa[0]}(${lin(p, q)}) + ${fa[1]}(${lin(r, s)}) = π/2.`], pregunta: ['¿Cuánto vale x?'],
        datos: [D.pares, tipo === 'sc' ? D.sec : D.tan, tipo === 'sc' ? D.csc : D.cot],
        errores: [err('IN12', p + r !== 0 ? numTxt((-s - q) / (p + r)) : null, 'Igualar las entradas es la idea, pero no con signo cambiado.'),
          err('IN15', numTxt((s + q) / (p - r)), 'Igualar está bien, pero al pasar los números de lado cambia el signo.'),
          err('IN16', numTxt(x / 2), 'Igualar está bien, pero se dividió entre el doble.'),
          err('INV-DESPEJE', numTxt(-q / (p - r)), 'Igualar está bien, pero al despejar se perdió el número suelto del segundo lado.')],
        solucion: [[`La pareja suma π/2 cuando entra el mismo número: ${lin(p, q)} = ${lin(r, s)}.`], ['x = ', numTxt(x)]],
        _datos: { forma: tipo, p, q, r, s },
      });
    }
  }

  // ===================== Idea 5: dominio, rango y gráfica =====================
  const intervalo = (lo, hi) => `[${numTxt(lo)}; ${numTxt(hi)}]`;
  function dominio(rng) {
    let fn, b, c;
    // Fuera el de la predicción de la teoría y los de tri-24 de la prueba del curso (auditoría, 3 dic).
    do { fn = rng.elegir(['sen', 'cos']); b = rng.elegir([2, 3, 4, -2, -3]); c = rng.entero(-4, 4); } while ((fn === 'sen' && b === 2 && c === -1) || (fn === 'sen' && b === 3 && c === -2) || (fn === 'cos' && b === 2 && c === 3));
    const p1 = (-1 - c) / b, p2 = (1 - c) / b, ok = intervalo(Math.min(p1, p2), Math.max(p1, p2)), q1 = (-1 + c) / b, q2 = (1 + c) / b;
    return R(ok, {
      enunciado: [`Se tiene y = ${NOMBRE[fn]}(${lin(b, c)}).`], pregunta: ['¿Cuál es su dominio?'],
      datos: [D.dom, D.neg],
      errores: [err('IN14', '[−1; 1]', 'Lo de adentro va de −1 a 1, pero lo de adentro no es x: falta despejar.'),
        err('IN15', intervalo(Math.min(q1, q2), Math.max(q1, q2)), 'Despejar está bien, pero al pasar el número suelto se cambia su signo.'),
        err('IN16', intervalo(Math.min(-1 - c, 1 - c), Math.max(-1 - c, 1 - c)), 'Pasar el número suelto está bien, pero falta dividir.'),
        err('INV-DESPEJE', b > 0 ? intervalo(-1 / b - c, 1 / b - c) : null, 'Hay que restar primero y dividir después.')],
      solucion: [['Lo de adentro va de −1 a 1; se despeja x.'], [`−1 ≤ ${lin(b, c)} ≤ 1`]],
      _datos: { fn, b, c },
    });
  }
  const RAMA_G = { sen: [-90, 90], cos: [0, 180], tan: [-90, 90] };
  function rangoTxt(fn, a, d) {
    const [r0, r1] = RAMA_G[fn], lo = Math.min(a * r0, a * r1) + d, hi = Math.max(a * r0, a * r1) + d;
    return fn === 'tan' ? `⟨${piG(lo)}; ${piG(hi)}⟩` : `[${piG(lo)}; ${piG(hi)}]`;
  }
  const txtFun = (a, d, fn) => `y = ${a === 1 ? '' : a === -1 ? '−' : ent(a) + ' · '}${NOMBRE[fn]} x${d ? (d > 0 ? ' + ' : ' − ') + piG(Math.abs(d)) : ''}`;
  function rango(rng) {
    const fn = rng.elegir(['sen', 'cos', 'tan']), a = rng.elegir([2, 3, -1, -2]), d = rng.elegir([-180, -90, -45, 45, 90, 180]);
    const ok = rangoTxt(fn, a, d), otra = fn === 'cos' ? 'sen' : 'cos';
    return R(ok, {
      enunciado: ['Se tiene ', txtFun(a, d, fn), '.'], pregunta: ['¿Cuál es su rango?'],
      datos: [D.rango, D.neg],
      errores: [err('INV-RANGO-D', rangoTxt(fn, a, 0), `Estirar la rama está bien, pero falta sumarle ${piG(d)}.`),
        err('INV-RANGO-A', rangoTxt(fn, 1, d), `Sumar ${piG(d)} está bien, pero antes hay que multiplicar por ${a}.`),
        err(fn === 'tan' ? 'IN18' : 'IN7', fn === 'tan' ? ok.replace('⟨', '[').replace('⟩', ']') : rangoTxt(otra, a, d), fn === 'tan' ? 'Los bordes están bien, pero no se alcanzan: el rango es abierto.' : 'La cuenta está bien, pero esa es la rama de la otra inversa.'),
        err('IN29', rangoTxt(fn, -a, d), `Sumar ${piG(d)} está bien, pero el número que multiplica es ${a}, con su signo.`)],
      solucion: [[`Los bordes de la rama, por ${a}${a < 0 ? ' (el orden se invierte)' : ''}, más ${piG(d)}.`], ['Rango: ', v('rg', ok)]],
      _datos: { fn, a, d },
    });
  }
  const txtPQ = (p, q) => `y = ${p === 1 ? '' : p + ' · '}arcsen x ${q < 0 ? '−' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q) + ' · '}arccos x`;
  function rangoPQ(rng) {
    let p, q; do { p = rng.elegir([1, 2, 3, 4]); q = rng.elegir([1, 2, 3, -1]); } while (p === q);
    const k = p - q, lo = Math.min(-90 * k, 90 * k) + 90 * q, hi = Math.max(-90 * k, 90 * k) + 90 * q, ok = `[${piG(lo)}; ${piG(hi)}]`;
    const sLo = -90 * p + Math.min(0, 180 * q), sHi = 90 * p + Math.max(0, 180 * q);
    const l11 = Math.min(-90 * k, 90 * k) + 180 * q, h11 = Math.max(-90 * k, 90 * k) + 180 * q, kk = p + q;
    return R(ok, {
      enunciado: ['Se tiene ', txtPQ(p, q), '.'], pregunta: ['¿Cuál es su rango?'],
      datos: [D.comp, D.rango, D.neg],
      errores: [err('INV-SUMA-RANGOS', `[${piG(sLo)}; ${piG(sHi)}]`, 'Cada rango está bien, pero los dos términos dependen del mismo x.'),
        err('IN11', `[${piG(l11)}; ${piG(h11)}]`, 'Reemplazar el arco coseno está bien, pero suman π/2, no π.'),
        err('INV-SUMA-RANGOS', `[${piG(-90 * p)}; ${piG(90 * p)}]`, 'El primer término está bien, pero el arco coseno también cambia el rango.'),
        err('INV-SIGNO', kk === 0 ? null : `[${piG(Math.min(-90 * kk, 90 * kk) + 90 * q)}; ${piG(Math.max(-90 * kk, 90 * kk) + 90 * q)}]`, 'Usar π/2 − arcsen x está bien, pero ese menos multiplica.')],
      solucion: [[`Con arccos x = π/2 − arcsen x queda ${ent(k)} · arcsen x + ${piG(90 * q)}.`], ['Rango: ', v('rg', ok)]],
      _datos: { p, q },
    });
  }

  // ===================== Idea 6: componer =====================
  const FUERA6 = { sen: [120, 135, 150, 210, 240, -120, -150, 300, 330], cos: [-30, -60, -120, 210, 240, 300, 330, -45, 225], tan: [120, 135, 150, -120, 210, 240, -135, 300] };
  const vuelta = (fn, g) => red(fn === 'sen' ? ARC.sen(Math.sin(rad(g))) : fn === 'cos' ? ARC.cos(Math.cos(rad(g))) : ARC.tan(Math.tan(rad(g))));
  function vueltaT(rng) {
    const fn = rng.elegir(['sen', 'cos', 'tan']), g = rng.elegir(FUERA6[fn]), q = vuelta(fn, g), ok = piG(q);
    const otra = fn === 'sen' ? red(180 - q) : fn === 'cos' ? red(-q) : red(q + 180);
    return R(ok, {
      enunciado: [`Se compone ${fn} con ${NOMBRE[fn]}.`], pregunta: [`¿Cuánto vale ${NOMBRE[fn]}(${fn}(${piG(g)}))?`],
      datos: [fn === 'sen' ? D.vS : fn === 'cos' ? D.vC : D.vT, D.reduc],
      errores: [err('IN3', piG(g), `Deshacer está bien pensado, pero ${piG(g)} no está en la rama.`),
        err('IN1', piG(otra), 'Ese ángulo tiene el mismo valor, pero tampoco es de la rama.'),
        err('IN24', q !== 0 ? piG(-q) : null, 'El tamaño está bien, pero al reducir se puso un signo que no va.'),
        err('IN4', piG(red(g - 360 * Math.round(g / 360))), 'Quitar vueltas no basta: el ángulo tiene que quedar en la rama.')],
      solucion: [[`${piG(g)} no está en la rama; se busca el de la rama con el mismo valor.`], [`${NOMBRE[fn]}(${fn}(${piG(g)})) = `, TH(ok)]],
      _datos: { fn, g },
    });
  }
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
  const CRUCES = [['cos', 'sen'], ['sen', 'cos'], ['tan', 'cos'], ['tan', 'sen'], ['sen', 'tan'], ['cos', 'tan']];
  const fracDe = (x, dens) => { for (const d of dens) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return qt(n, d); } return f(x); };
  function cruce(rng) {
    const [e, i] = rng.elegir(CRUCES), [a, b, c] = rng.elegir(TRIPLES), neg = rng.entero(0, 4) < 2;
    const u = (i === 'tan' ? a / b : a / c) * (neg ? -1 : 1), uTxt = (neg ? '−' : '') + (i === 'tan' ? qt(a, b) : qt(a, c));
    const th = rad(ARC[i](u)), val = e === 'sen' ? Math.sin(th) : e === 'cos' ? Math.cos(th) : Math.tan(th), dens = [a, b, c], ok = fracDe(val, dens);
    return R(ok, {
      enunciado: [`Se compone ${e} con ${NOMBRE[i]}.`], pregunta: [`¿Cuánto vale ${e}(${NOMBRE[i]}(`, vu(i, uTxt), '))?'],
      datos: [D.pita, D.razones, `${NOMBRE[i]} de un número ${neg ? 'negativo' : 'positivo'} está en ${i === 'cos' ? (neg ? '⟨π/2; π]' : '[0; π/2⟩') : neg ? '⟨−π/2; 0⟩' : '⟨0; π/2⟩'}.`],
      errores: [err('IN8', fracDe(u, dens), 'Cancelar sirve con la función y su propia inversa; aquí son distintas.'),
        err('IN9', e !== 'tan' && i !== 'tan' ? fracDe(Math.sign(val) * val * val, [c * c]) : null, 'Pitágoras está bien, pero el lado que falta es la raíz de la resta.'),
        err('IN10', Math.abs(val) > 1e-9 ? fracDe(1 / val, dens) : null, 'El triángulo está bien, pero la razón va al revés.'),
        err('INV-SIGNO-RAIZ', fracDe(-val, dens), 'El triángulo está bien, pero el signo sale del cuadrante del ángulo.')],
      solucion: [['Se arma el triángulo del ángulo de adentro, se halla el lado que falta y se pone el signo de su cuadrante.'], [`${e}(${NOMBRE[i]}(${uTxt})) = `, vu(e, ok)]],
      _datos: { e, i, a, b, c, neg },
    });
  }
  const FUERA_S = [120, 135, 150, 210, 240, -120, -135, -150];
  const FUERA_C = [-60, -45, -120, 210, 240, 300, 315, 225];
  function sumaVuelta(rng) {
    const a = rng.elegir(FUERA_S), b = rng.elegir(FUERA_C), qa = vuelta('sen', a), qb = vuelta('cos', b), E = qa + qb;
    return R(piG(E), {
      enunciado: [`E = arcsen(sen(${piG(a)})) + arccos(cos(${piG(b)})).`], pregunta: ['¿Cuánto vale E?'],
      datos: [D.vS, D.vC, D.reduc],
      errores: [err('IN3', piG(a + b), 'Cancelar está bien pensado, pero los dos ángulos están fuera de sus ramas.'),
        err('IN3', piG(a + qb), 'El arco coseno está bien, pero el primer ángulo no está en la rama del arco seno.'),
        err('IN3', piG(qa + b), 'El arco seno está bien, pero el segundo ángulo no está en la rama del arco coseno.'),
        err('IN24', piG(qa - qb), 'Los ángulos de las ramas están bien, pero se suman, no se restan.')],
      solucion: [['Cada ángulo se cambia por el de su rama con el mismo valor; después se suma.'], [`E = ${piG(qa)} + ${piG(qb)} = `, TH(piG(E))]],
      _datos: { a, b },
    });
  }

  const CONSTRUIR = { 'valor-sen': valorSen, 'puede-sen': puedeSen, 'suma-sen': sumaSen, 'valor-cos': valorCos, propiedad, ecuacion,
    'valor-tan': valorTan, 'puede-tan': puedeTan, tres, 'valor-otras': valorOtras, entra, par,
    dominio, rango, 'rango-pq': rangoPQ, vuelta: vueltaT, cruce, 'suma-vuelta': sumaVuelta };
  const TIPOS_POR_IDEA = {
    'rama-arcoseno': ['valor-sen', 'puede-sen', 'suma-sen'],
    'tres-ramas': ['valor-cos', 'propiedad', 'ecuacion'],
    arcotangente: ['valor-tan', 'puede-tan', 'tres'],
    'otras-tres': ['valor-otras', 'entra', 'par'],
    'grafica-reflejo': ['dominio', 'rango', 'rango-pq'],
    componer: ['vuelta', 'cruce', 'suma-vuelta'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): de menos a más, las seis ideas.
  const PAPEL = { 'papel-1': 'valor-sen', 'papel-2': 'valor-cos', 'papel-3': 'valor-tan', 'papel-4': 'valor-otras', 'papel-5': 'dominio',
    'papel-6': 'cruce', 'papel-7': 'ecuacion', 'papel-8': 'par' };

  const trozos = t => String(t).replace(/[()[\]⟨⟩]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function central(textos) { const sc = textos.map(a => textos.reduce((t, b) => t + distancia(a, b), 0)), m = Math.min(...sc); return sc.filter(x => x === m).length === 1 && sc[0] === m; }
  function elegir(ok, errores, rng) {
    const unicos = []; for (const e of errores) if (!unicos.some(u => u.clave === e.clave || u.texto === e.texto)) unicos.push(e);
    if (unicos.length <= 3) return unicos;
    for (const k of [Math.min(4, unicos.length), 3]) {
      const combos = [], rec = (i, act) => { if (act.length === k) { combos.push(act); return; } for (let j = i; j < unicos.length; j++) rec(j + 1, act.concat([unicos[j]])); };
      rec(0, []);
      const buenos = combos.filter(c => !central([ok, ...c.map(e => e.texto)]));
      if (buenos.length) return buenos[rng.entero(0, buenos.length - 1)];
    }
    return unicos.slice(0, 4);
  }

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && !o.tipo && PAPEL[String(semilla)];
    const tipo = o.tipo && CONSTRUIR[o.tipo] ? o.tipo : forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    for (let intento = 0; intento < 500; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      if (!pr || !pr.correcta.texto) continue;
      const errores = pr.errores.filter(e => e && e.clave !== pr.correcta.clave && e.texto !== pr.correcta.texto);
      for (let i = errores.length - 1; i > 0; i--) { const j = rng.entero(0, i); [errores[i], errores[j]] = [errores[j], errores[i]]; }
      const elegidos = elegir(pr.correcta.texto, errores, rng);
      let alternativas;
      try { alternativas = P.armarTexto({ correcta: pr.correcta, errores: elegidos, rng, total: Math.min(5, elegidos.length + 1) }); } catch (e) { continue; }
      if (alternativas.length < 4) continue;
      const usadas = new Set();
      for (const linea of [pr.enunciado, pr.pregunta, ...pr.solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
      return {
        id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: pr.correcta.clave, unidad: '' },
        _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, pr._datos),
      };
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con alternativas distintas`);
  }

  return { id: ID, titulo: 'Funciones trigonométricas inversas', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
