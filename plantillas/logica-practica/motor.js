/*
 * Motor de la práctica «Lógica proposicional» (logica-practica): la lógica de dos valores (fórmulas, tablas de verdad,
 * lecturas erradas) y los constructores de cada tipo de problema, con su correcta, lo que da cada error y los pasos
 * resueltos. Lo usan el generador (generador.js, que arma las alternativas) y la teoría de la unidad
 * (contenido/teoria/aritmetica/logica-proposicional.js: «Así se resuelve» y «Ahora tú»), así los dos hacen las mismas
 * cuentas (regla 1: el valor de verdad lo calcula el código, nunca se escribe a mano). Sin DOM. Funciona en el navegador
 * (window.MotorLogicaPractica) y en Node (require).
 *
 * Fórmulas: una letra ('p', 'q', 'r', 's') o ['~', A], ['∧', A, B], ['∨', A, B], ['Δ', A, B], ['→', A, B], ['↔', A, B].
 * Notación de los exámenes peruanos: ~ negación, ∧ conjunción, ∨ disyunción (inclusiva), Δ disyunción exclusiva,
 * → condicional, ↔ bicondicional, ≡ equivalencia. Las filas de una tabla van en el orden de siempre: V V, V F, F V, F F.
 *
 * construir(tipo, rng, banco) → { enunciado, pregunta, datos, correcta, clave, errores (de 3 a 4, sin repetir y sin que
 *   la correcta sea la alternativa «del medio»), pasos, respuesta, cajas?, _datos }. banco 'ahoraTu' (la práctica y «Ahora
 *   tú») o 'resuelve' (otras listas, para que «Así se resuelve» no repita un caso de «Ahora tú»).
 *
 * Tipos por idea (nivel 1 un paso, 2 dos pasos, 3 de examen):
 *   proposicion      reconocer (1) · negacion (2) · contar (3)
 *   conectivos       terna (1) · deducir (2) · simbolizar (3)
 *   condicional      cumple (1) · traducir (2) · falso (3)
 *   tautologia       filas (1) · clasificar (2) · cuales (3)
 *   de-morgan        negar (1) · equivalente (2) · simplificar (3)
 *   cuantificadores  contraejemplo (1) · negar-cuant (2) · valores (3)
 * Colores (los de la unidad): p naranja, q turquesa, lo pedido violeta; r, s, V y F en tinta.
 * Errores: los L- vienen de docs/investigacion/etapas-17-20/aritmetica.logica-proposicional.md (investigación por
 * verificar: los que ese informe da por documentados van como parciales); los LP- son hipótesis de esta unidad. Cada
 * explicación empieza por lo que el alumno pensó bien y dice lo que da su lectura.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MotorLogicaPractica = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ID = 'logica-practica', UNIDAD = 'aritmetica.logica-proposicional';
  const FUENTE = 'docs/investigacion/etapas-17-20/aritmetica.logica-proposicional.md';
  const VARS = { p: { nombre: 'proposición p', color: 'o' }, q: { nombre: 'proposición q', color: 'i' }, f: { nombre: 'lo que se pide', color: 'f' } };
  const PARCIAL = { 'L-OR': 1, 'L-PRAG': 1, 'L-CONV': 1, 'L-ANT': 1, 'L-CUAN': 1 };

  // El azar con semilla de nucleo/azar.js, igual número a número (la teoría no carga nucleo/azar.js).
  function hash(texto) { let h = 0x811c9dc5; for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), elegir: lista => lista[Math.floor(sig() * lista.length)],
      barajar: lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, moneda: () => sig() < 0.5 };
  }

  // =====================================================================================================================
  // ---- La lógica ----
  const N = a => ['~', a], Y = (a, b) => ['∧', a, b], O = (a, b) => ['∨', a, b], X = (a, b) => ['Δ', a, b], SI = (a, b) => ['→', a, b], SII = (a, b) => ['↔', a, b];
  const esLetra = f => typeof f === 'string';
  const SEM = { '∧': (a, b) => a && b, '∨': (a, b) => a || b, 'Δ': (a, b) => a !== b, '→': (a, b) => !a || b, '↔': (a, b) => a === b };
  // ev(f, val, lectura): el valor de f con los valores de val. lectura cambia el sentido de un conectivo (una lectura
  // errada): { '∨': fn, … } y sinNeg: true (se salta el ~ de una letra).
  function ev(f, val, lec) {
    if (esLetra(f)) return !!val[f];
    if (f[0] === '~') { const x = ev(f[1], val, lec); return lec && lec.sinNeg && esLetra(f[1]) ? x : !x; }
    return ((lec && lec[f[0]]) || SEM[f[0]])(ev(f[1], val, lec), ev(f[2], val, lec));
  }
  // Paréntesis, corchetes y llaves según lo que hay adentro.
  const nivel = f => (esLetra(f) ? 0 : f[0] === '~' ? (esLetra(f[1]) ? 0 : nivel(f[1]) + 1) : Math.max(nLado(f[1]), nLado(f[2])));
  const nLado = f => (!esLetra(f) && f[0] !== '~' ? nivel(f) + 1 : nivel(f));
  const envolver = f => { const k = nivel(f), t = txt(f); return k === 0 ? `(${t})` : k === 1 ? `[${t}]` : `{${t}}`; };
  const lado = f => (!esLetra(f) && f[0] !== '~' ? envolver(f) : txt(f));
  function txt(f) {
    if (esLetra(f)) return f;
    if (f[0] === '~') return esLetra(f[1]) ? `~${f[1]}` : `~${envolver(f[1])}`;
    return `${lado(f[1])} ${f[0]} ${lado(f[2])}`;
  }
  const letrasDe = f => { const out = []; (function r(x) { if (esLetra(x)) { if (!out.includes(x)) out.push(x); } else x.slice(1).forEach(r); })(f); return out.sort(); };
  const apariciones = f => (esLetra(f) ? 1 : f.slice(1).reduce((t, x) => t + apariciones(x), 0));
  // Las filas de la tabla: la primera letra va V en la mitad de arriba.
  function filas(ls) { const n = ls.length, out = []; for (let i = 0; i < 2 ** n; i++) out.push(Object.fromEntries(ls.map((l, k) => [l, !((i >> (n - 1 - k)) & 1)]))); return out; }
  const columna = (f, ls, lec) => filas(ls || letrasDe(f)).map(v => ev(f, v, lec));
  const VF = b => (b ? 'V' : 'F');
  const lista = bs => bs.map(VF).join(', ');
  const cuantasV = c => c.filter(Boolean).length;
  const clase = c => (cuantasV(c) === c.length ? 'tautología' : cuantasV(c) === 0 ? 'contradicción' : 'contingencia');
  const mismos = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  // Sustituye letras por otras fórmulas y quita las dobles negaciones.
  const sust = (f, m) => (esLetra(f) ? (m[f] || f) : f[0] === '~' ? limpiar(N(sust(f[1], m))) : [f[0], sust(f[1], m), sust(f[2], m)]);
  const limpiar = f => (!esLetra(f) && f[0] === '~' && !esLetra(f[1]) && f[1][0] === '~' ? f[1][1] : f);
  // Una fórmula con sus letras en color: partes para el texto (p naranja, q turquesa).
  // En el celular, una fórmula no se parte dentro de un paréntesis ni después de un conectivo: esos espacios van sin
  // corte (ecuaciones-ancho). Se puede partir antes de un conectivo de afuera: «~p ∨ (p ∧ ~q) ⏎ ≡ …».
  const pegar = t => { let d = 0, o = ''; const s = String(t); for (let i = 0; i < s.length; i++) { const ch = s[i]; if ('([{'.includes(ch)) d++; if (')]}'.includes(ch)) d--; o += ch === ' ' && (d > 0 || /[∧∨Δ→↔≡]/.test(s[i - 1])) ? '\u00a0' : ch; } return o; };
  const fx = t => { const out = []; let buf = ''; for (const ch of pegar(t)) { if (ch === 'p' || ch === 'q') { if (buf) out.push(buf); buf = ''; out.push({ v: ch, t: ch }); } else buf += ch; } if (buf) out.push(buf); return out; };
  const fxf = f => fx(txt(f));
  const R = t => ({ v: 'f', t: String(t) });
  const SEP = '   ·   ';

  // Lecturas erradas de un conectivo (cada una, un error con nombre).
  const LECTURAS = [
    { id: 'L-OR', usa: '∨', lec: { '∨': SEM['Δ'] }, dice: 'tomaste el «o» (∨) como «solo una de las dos»', bien: 'En lógica, ∨ también es V cuando las dos partes lo son.' },
    { id: 'LP-DELTA-O', usa: 'Δ', lec: { 'Δ': SEM['∨'] }, dice: 'tomaste Δ como el «o» de siempre', bien: 'Δ es V solo cuando las dos partes tienen valores distintos.' },
    { id: 'L-YO', usa: '∧', lec: { '∧': SEM['∨'] }, dice: 'tomaste el «y» (∧) como si bastara una parte', bien: 'Con ∧ hacen falta las dos partes verdaderas.' },
    { id: 'L-ALC', usa: '~', lec: { sinNeg: true }, dice: 'no aplicaste el «no» (~) a su letra', bien: 'El ~ cambia el valor de su letra antes de usar el conectivo.' },
    { id: 'L-CONV', usa: '→', lec: { '→': (a, b) => !b || a }, dice: 'leíste la flecha al revés, del consecuente al antecedente', bien: 'p → q solo es F cuando p es V y q es F.' },
    { id: 'L-ANT', usa: '→', lec: { '→': SEM['∧'] }, dice: 'diste F al condicional cada vez que su antecedente es F', bien: 'Con el antecedente F, el condicional es V.' },
    { id: 'LP-COND-SII', usa: '→', lec: { '→': SEM['↔'] }, dice: 'leíste «si… entonces» como «si y solo si»', bien: 'El condicional solo es F con antecedente V y consecuente F.' },
    { id: 'LP-SII-O', usa: '↔', lec: { '↔': SEM['∧'] }, dice: 'diste V al bicondicional solo cuando las dos partes son V', bien: 'p ↔ q también es V cuando las dos son F: tienen el mismo valor.' },
  ];
  const usaOp = (f, op) => !esLetra(f) && (f[0] === op || f.slice(1).some(x => usaOp(x, op)));

  // ---- Armado: errores sin repetir y sin fuga por parecido (probarFugas de nucleo/probar-generador.js) ----
  const err = (id, texto, explicacion, clave) => (texto ? { id, clave: clave === undefined ? texto : clave, texto, explicacion, respaldo: PARCIAL[id] ? 'parcial' : 'hipotesis', fuente: /^L-/.test(id) ? FUENTE : null } : null);
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function* combinaciones(l, k, i = 0, acc = []) { if (acc.length === k) { yield acc; return; } for (let j = i; j < l.length; j++) yield* combinaciones(l, k, j + 1, [...acc, l[j]]); }
  function elegirSinFuga(correcta, pool) {
    for (const k of [4, 3]) for (const subc of combinaciones(pool, Math.min(k, pool.length))) {
      if (subc.length < 3) continue;
      const al = [correcta, ...subc.map(e => e.texto)], sc = al.map(a => al.reduce((t, x) => t + dist(a, x), 0)), min = Math.min(...sc);
      if (!(sc[0] === min && sc.filter(x => x === min).length === 1)) return subc;
    }
    return null;
  }
  function pozo(rng, o) {
    const vistos = new Set([o.correcta]), pool = [];
    for (const e of rng.barajar(o.errores.filter(Boolean))) if (e.texto && !/NaN|undefined|null/.test(e.texto + e.explicacion) && !vistos.has(e.texto)) { vistos.add(e.texto); pool.push(e); }
    return pool;
  }
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion } : { tipo, texto });
  // Las listas se parten en dos: los lugares pares, para «Ahora tú» y la práctica; los impares, para «Así se resuelve».
  const del = (xs, banco) => xs.filter((_, i) => (i % 2 === 0) === (banco !== 'resuelve'));
  const may = t => t.charAt(0).toUpperCase() + t.slice(1);
  const ROM = ['I', 'II', 'III', 'IV', 'V'];
  // Errores de una terna de fórmulas: cada lectura errada que cambia algún valor, y sus combinaciones de a dos.
  function erroresTerna(fs, val, correcta, como) {
    const out = [], ls = LECTURAS.filter(l => fs.some(f => usaOp(f, l.usa)));
    for (const l of ls) { const t = lista(fs.map(f => ev(f, val, l.lec))); if (t !== correcta) out.push(err(l.id, t, `${como} Pero ${l.dice}: así sale ${t}. ${l.bien}`)); }
    for (const [a, b] of combinaciones(ls, 2)) {
      if (a.usa === b.usa) continue;
      const t = lista(fs.map(f => ev(f, val, Object.assign({}, a.lec, b.lec))));
      if (t !== correcta) out.push(err(a.id, t, `${como} Pero ${a.dice} y además ${b.dice}: así sale ${t}.`));
    }
    const inv = lista(fs.map(f => !ev(f, val)));
    out.push(err('LP-INVIERTE', inv, `${como} Pero escribiste F donde va V y V donde va F: así sale ${inv}. V es «verdadera»: la frase se cumple.`));
    return out;
  }

  // =====================================================================================================================
  // ---- Idea 1: proposiciones ----
  const B_V = ['Puno queda junto al Titicaca.', '7 es un número primo.', '12 es múltiplo de 4.', 'Un triángulo tiene tres lados.', 'Arequipa es una ciudad peruana.', '9 es mayor que 5.', 'La semana tiene siete días.', '20 es un número par.'];
  const B_F = ['9 es un número par.', '5 + 3 es igual a 10.', 'Un año tiene catorce meses.', 'Lima queda junto al Titicaca.', '15 es múltiplo de 4.', 'Un cuadrado tiene cinco lados.', '3 es mayor que 8.', 'Febrero tiene cuarenta días.'];
  const B_NO = {
    pregunta: ['¿A qué hora sale el bus?', '¿Cuánto cuesta el pasaje?', '¿Ya llegó la encomienda?', '¿Dónde queda la agencia?', '¿Quién firmó el cuaderno?', '¿Cuántas cajas faltan?'],
    orden: ['Cierra la caja con cinta.', 'Pega la etiqueta.', 'Lleva tu DNI a la agencia.', 'Anota el envío.', 'Guarda el recibo.', 'Espera tu turno.'],
    deseo: ['¡Qué frío hace hoy!', 'Ojalá llegue pronto el paquete.', '¡Feliz viaje!', '¡Qué grande es esa caja!', 'Ojalá no llueva mañana.', '¡Buen trabajo!'],
    abierto: ['x + 2 es igual a 5.', 'Él vive en Juliaca.', 'x es un número par.', 'Ella llegó primero.', 'x es mayor que 10.', 'Ese número es múltiplo de 3.'],
  };
  const QUE_ES = { pregunta: 'es una pregunta: pide un dato y no afirma nada', orden: 'es una orden: pide hacer algo y no afirma nada', deseo: 'es una exclamación o un deseo: no afirma un hecho que se pueda revisar',
    abierto: 'no dice de qué número o de quién habla: sin ese dato no es V ni F' };
  const E_NO = { pregunta: 'LP-PREGUNTA', orden: 'LP-ORDEN', deseo: 'LP-EXCLAMA', abierto: 'LP-ABIERTO' };
  const D_NEG0 = 'Negación (~, «no»): da el valor contrario.';
  const D_PROP = 'Proposición: enunciado que afirma algo y es verdadero (V) o falso (F).';
  function reconocer(rng, banco) {
    const neg = rng.moneda(), vs = rng.barajar(del(B_V, banco)), fs = rng.barajar(del(B_F, banco));
    const no = Object.fromEntries(Object.keys(B_NO).map(k => [k, rng.elegir(del(B_NO[k], banco))]));
    if (!neg) {
      const falsa = rng.moneda(), c = falsa ? fs[0] : vs[0];
      const cats = rng.barajar(Object.keys(B_NO));
      return {
        enunciado: ['En la agencia de encomiendas se oyen frases de todo tipo.'], pregunta: ['¿Cuál de estos enunciados es una proposición?'], datos: [D_PROP], correcta: c, clave: c,
        errores: cats.map(k => err(E_NO[k], no[k], `Leerlo con cuidado está bien, pero ${QUE_ES[k]}.`)),
        enunciadoR: [`¿Cuál de estos enunciados es una proposición? I. ${no[cats[0]]} II. ${c} III. ${no[cats[1]]}`],
        pasos: [paso('pide', 'Piden el enunciado que es una proposición.'), paso('datos', 'Hay tres enunciados. Se revisa uno por uno si afirma algo.'),
          paso('regla', 'Una proposición afirma algo que es verdadero o falso. Una pregunta, una orden, un deseo o una frase que no dice de qué habla no lo son.'),
          banco === 'resuelve'
            ? paso('cuentas', `El I ${QUE_ES[cats[0]]}. El III ${QUE_ES[cats[1]]}. El II afirma algo que se puede revisar.`)
            : paso('cuentas', `Entre las alternativas hay una pregunta, una orden, una exclamación o un deseo, y una frase que no dice de qué habla: ninguna afirma algo que se pueda revisar. «${c.replace(/\.$/, '')}» sí lo hace.`),
          paso('sentido', banco === 'resuelve'
            ? (falsa ? 'El II es falso, y eso no importa: una afirmación falsa sigue siendo una proposición.' : 'El II es verdadero, pero bastaba con que se pudiera decir si es V o F.')
            : (falsa ? 'Es falso, y eso no importa: una afirmación falsa sigue siendo una proposición.' : 'Es verdadero, pero bastaba con que se pudiera decir si es V o F.'))],
        respuesta: ['El ', R('II'), ': ', c.replace(/\.$/, '')],
        _datos: { neg: false, correcta: c, falsa },
      };
    }
    const k = rng.elegir(Object.keys(B_NO)), c = no[k];
    return {
      enunciado: ['En la agencia de encomiendas se oyen frases de todo tipo.'], pregunta: ['¿Cuál de estos enunciados no es una proposición?'], datos: [D_PROP], correcta: c, clave: c,
      errores: [err('L-FAL', fs[0], 'Es falsa, cierto, pero afirma algo que se puede revisar: una proposición falsa sigue siendo proposición.'),
        err('L-FAL', fs[1], 'Es falsa, cierto, pero afirma algo que se puede revisar: una proposición falsa sigue siendo proposición.'),
        err('LP-NO', vs[0], 'Afirma algo que se puede revisar, y resulta verdadera: sí es una proposición. Se busca la que no afirma nada.'),
        err('LP-NO', vs[1], 'Afirma algo que se puede revisar, y resulta verdadera: sí es una proposición. Se busca la que no afirma nada.')],
      enunciadoR: [`¿Cuál de estos enunciados no es una proposición? I. ${fs[0]} II. ${vs[0]} III. ${c}`],
      pasos: [paso('pide', 'Piden el enunciado que no es una proposición.'), paso('datos', 'Hay tres enunciados. Se revisa uno por uno si afirma algo.'),
        paso('regla', 'Una proposición afirma algo que es verdadero o falso. Una pregunta, una orden, un deseo o una frase que no dice de qué habla no lo son.'),
        banco === 'resuelve'
          ? paso('cuentas', `El I afirma algo y es falso. El II afirma algo y es verdadero. El III ${QUE_ES[k]}.`)
          : paso('cuentas', `Cuatro alternativas afirman algo que se puede revisar: dos son falsas y dos, verdaderas. «${c.replace(/[.]$/, '')}» ${QUE_ES[k]}.`),
        paso('sentido', banco === 'resuelve' ? 'El I es falso y aun así es una proposición: lo que cuenta es que afirme algo que se pueda revisar.'
          : 'Una afirmación falsa sigue siendo una proposición: lo que cuenta es que afirme algo que se pueda revisar.')],
      respuesta: ['El ', R('III'), ': ', c.replace(/[.]$/, '')],
      _datos: { neg: true, correcta: c, categoria: k },
    };
  }

  // Tres cosas que se dicen de un mismo sujeto (p, q, r).
  const CTX3 = [
    { s: 'La caja', a: ['tiene etiqueta', 'tiene sello', 'tiene cinta'], caja: true },
    { s: 'Hugo', a: ['toca guitarra', 'juega ajedrez', 'sabe nadar'] },
    { s: 'El paquete', a: ['tiene etiqueta', 'tiene sello', 'tiene cinta'], caja: true },
    { s: 'La tienda', a: ['vende pan', 'vende fruta', 'abre los domingos'] },
    { s: 'Carmen', a: ['lleva paraguas', 'lleva casaca', 'lleva gorro'] },
    { s: 'El quiosco', a: ['vende diarios', 'vende dulces', 'abre temprano'] },
  ];
  // «Hugo toca guitarra y sabe nadar, pero no juega ajedrez.»
  function hecho(cx, vals) {
    const si = cx.a.filter((_, i) => vals[i]), no = cx.a.filter((_, i) => !vals[i]);
    const y = xs => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`), ni = xs => xs.join(' ni ');
    if (!no.length) return `${cx.s} ${y(si)}.`;
    if (!si.length) return `${cx.s} no ${ni(no)}.`;
    return `${cx.s} ${y(si)}, pero no ${ni(no)}.`;
  }
  const cajaDe = (cx, vals) => (cx.caja ? [{ etiqueta: vals[0], sello: vals[1], cinta: vals[2] === undefined ? undefined : vals[2] }] : undefined);
  const defs = (cx, n) => `Sean ${cx.a.slice(0, n).map((a, i) => `${'pqr'[i]}: «${a}»`).join(n === 3 ? ', ' : ' y ').replace(/, ([^,]*)$/, ' y $1')}.`;
  function negacion(rng, banco) {
    const cx = rng.elegir(del(CTX3, banco)), vals = rng.elegir([[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]]).map(Boolean);
    const m = rng.elegir([[1, 0, 1], [1, 1, 0], [0, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]]).map(Boolean);
    const L = ['p', 'q', 'r'], exp = L.map((l, i) => (m[i] ? `~${l}` : l)), val = Object.fromEntries(L.map((l, i) => [l, vals[i]]));
    const corr = lista(vals.map((x, i) => (m[i] ? !x : x))), como = 'Leer lo que se sabe del caso está bien.';
    const crudo = lista(vals), todas = lista(vals.map(x => !x)), alReves = lista(vals.map((x, i) => (m[i] ? x : !x)));
    const pide = `${exp[0]}, ${exp[1]} y ${exp[2]}`;
    return {
      enunciado: [`${defs(cx, 3)} ${hecho(cx, vals)}`], pregunta: [`¿Cuánto valen ${pide}, en ese orden?`],
      datos: [D_NEG0], correcta: corr, clave: corr,
      errores: [err('L-ALC', crudo, `${como} Pero no aplicaste el «no» (~): así sale ${crudo}, los valores de p, q y r. El ~ da el valor contrario.`),
        err('LP-NIEGA-TODO', todas, `${como} Pero negaste las tres, también ${exp.filter((_, i) => !m[i]).join(' y ')}, que no ${m.filter(x => !x).length > 1 ? 'llevan' : 'lleva'} ~: así sale ${todas}.`),
        err('LP-NEG-CAMBIADA', alReves, `${como} Pero cambiaste el valor justo donde no hay ~ y lo dejaste donde sí hay: así sale ${alReves}.`),
        err('LP-NEG-PRIMERA', lista(vals.map((x, i) => (i === m.indexOf(true) ? !x : x))), `${como} Pero aplicaste un solo ~, el primero: así sale ${lista(vals.map((x, i) => (i === m.indexOf(true) ? !x : x)))}. Cada ~ cambia el valor de su letra.`)],
      cajas: cajaDe(cx, vals),
      pasos: [paso('pide', `Piden los valores de verdad de ${pide}.`), paso('datos', `De lo que se sabe: ${L.map((l, i) => `${l} es ${VF(vals[i])}`).join(', ')}.`),
        paso('regla', 'La negación ~ da el valor contrario: si p es V, ~p es F; si p es F, ~p es V. Una letra sin ~ conserva su valor.'),
        paso('cuentas', 'Se cambia el valor solo donde hay ~.', [...L.flatMap((l, i) => [i ? SEP : '', `${exp[i]} = `, R(VF(m[i] ? !vals[i] : vals[i]))])]),
        paso('sentido', `Comprueba con la frase: ${exp[m.indexOf(true)]} dice «no ${cx.a[m.indexOf(true)]}», y eso es ${vals[m.indexOf(true)] ? 'falso' : 'verdadero'}.`)],
      respuesta: [R(corr)],
      _datos: { vals, neg: m },
    };
  }
  function contar(rng, banco) {
    const [nV, nF, nA, nO] = rng.elegir([[2, 1, 1, 1], [1, 2, 1, 1], [1, 1, 2, 1], [1, 1, 1, 2], [2, 2, 1, 0], [3, 1, 1, 0], [1, 0, 2, 2], [1, 0, 1, 3]]);
    const corto = xs => xs.filter(t => t.split(' ').length <= 5);
    const vs = rng.barajar(corto(del(B_V, banco))).slice(0, nV), fs = rng.barajar(corto(del(B_F, banco))).slice(0, nF);
    const ab = rng.barajar(corto(del(B_NO.abierto, banco))).slice(0, nA);
    const otros = rng.barajar(['pregunta', 'orden', 'deseo'].map(k => rng.elegir(corto(del(B_NO[k], banco)))).filter(Boolean)).slice(0, nO);
    if (vs.length < nV || fs.length < nF || ab.length < nA || otros.length < nO) return null;
    const items = rng.barajar([...vs.map(t => ({ t, k: 'V' })), ...fs.map(t => ({ t, k: 'F' })), ...ab.map(t => ({ t, k: 'A' })), ...otros.map(t => ({ t, k: 'O' }))]);
    const k = nV + nF, n = x => String(x), cuales = z => items.map((it, i) => (z.includes(it.k) ? ROM[i] : null)).filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' y $1');
    // En prosa, con su sustantivo: «el enunciado V» no se confunde con el valor V.
    const losE = z => { const c = items.filter(it => z.includes(it.k)).length; return `${c > 1 ? 'los enunciados' : 'el enunciado'} ${cuales(z)}`; };
    return {
      enunciado: [items.map((it, i) => `${ROM[i]}. ${it.t}`).join(' ')], pregunta: ['¿Cuántos de estos enunciados son proposiciones?'], datos: [D_PROP],
      correcta: n(k), clave: k,
      errores: [nF ? err('L-FAL', n(nV), `Buscar las que afirman algo está bien, pero dejaste fuera ${nF > 1 ? 'las falsas' : 'la falsa'}, ${losE(['F'])}: así sale ${nV}. Una proposición falsa también cuenta.`, nV) : null,
        err('LP-ABIERTO', n(k + nA), `Contar las afirmaciones está bien, pero sumaste ${losE(['A'])}, que no ${nA > 1 ? 'dicen' : 'dice'} de qué o de quién ${nA > 1 ? 'hablan' : 'habla'}: así sale ${k + nA}.`, k + nA),
        err('LP-ORACION', '5', `Todas son oraciones con sentido, pero así sale 5. ${may(losE(['A', 'O']))} no ${5 - k > 1 ? 'afirman' : 'afirma'} nada que sea verdadero o falso.`, 5),
        err('LP-NO', n(5 - k), `Separar los enunciados está bien, pero contaste los que no son proposiciones, ${losE(['A', 'O'])}: así sale ${5 - k}.`, 5 - k)],
      pasos: [paso('pide', 'Piden cuántos de los cinco enunciados son proposiciones.'), paso('datos', 'Se revisa cada enunciado: ¿afirma algo que sea verdadero o falso?'),
        paso('regla', 'Una proposición afirma algo que es V o F. No lo son las preguntas, las órdenes, los deseos ni las frases que no dicen de qué hablan.'),
        paso('cuentas', `Afirman algo que se puede revisar ${losE(['V', 'F'])}. No son proposiciones ${losE(['A', 'O'])}.`, [`5 − ${5 - k} = `, R(k)]),
        paso('sentido', nF ? `${may(losE(['F']))} ${nF > 1 ? 'son falsos' : 'es falso'} y también ${nF > 1 ? 'cuentan' : 'cuenta'}: ser proposición no depende de ser verdadera.`
          : `${may(losE(['A']))} ${nA > 1 ? 'parecen afirmaciones, pero no dicen' : 'parece una afirmación, pero no dice'} de qué o de quién ${nA > 1 ? 'hablan' : 'habla'}: sin ese dato no ${nA > 1 ? 'son' : 'es'} V ni F.`)],
      respuesta: [R(k === 1 ? '1 proposición' : `${k} proposiciones`)],
      _datos: { items: items.map(it => it.k) },
    };
  }

  // =====================================================================================================================
  // ---- Idea 2: conectivos ----
  const CTX2 = [
    { s: 'Rosa', a: ['estudia inglés', 'practica vóley'] }, { s: 'Hugo', a: ['toca guitarra', 'juega ajedrez'] },
    { s: 'El bus', a: ['para en Ayaviri', 'llega a Cusco'] }, { s: 'La combi', a: ['pasa por la plaza', 'llega al mercado'] },
    { s: 'Carmen', a: ['lleva paraguas', 'lleva casaca'] }, { s: 'Diego', a: ['trae su cuaderno', 'trae su regla'] },
    { s: 'La tienda', a: ['vende pan', 'abre los domingos'] }, { s: 'El quiosco', a: ['vende fruta', 'abre temprano'] },
    { s: 'Mateo', a: ['sabe nadar', 'monta bicicleta'] }, { s: 'Lucía', a: ['canta en el coro', 'baila en el taller'] },
    { s: 'La caja', a: ['tiene etiqueta', 'tiene sello'], caja: true }, { s: 'El paquete', a: ['tiene etiqueta', 'tiene sello'], caja: true },
  ];
  const D_Y = 'Conjunción (∧, «y»): es V solo si sus dos partes son V.';
  const D_O = 'Disyunción (∨, «o»): es F solo si sus dos partes son F.';
  const D_X = 'Disyunción exclusiva (Δ, «o… o…»): es V solo si sus dos partes tienen valores distintos.';
  const D_NEG = 'Negación (~, «no»): da el valor contrario.';
  const TERNAS2 = [[Y('p', 'q'), O('p', 'q'), X('p', 'q')], [Y('p', N('q')), O('p', 'q'), X('p', 'q')], [Y('p', 'q'), O(N('p'), 'q'), X('p', 'q')],
    [O('p', 'q'), Y(N('p'), 'q'), X('p', N('q'))], [X('p', 'q'), O('p', N('q')), Y('p', 'q')], [Y(N('p'), N('q')), X('p', 'q'), O('p', 'q')]];
  function ternaDe(rng, banco, ternas, ctxs, valores, datos, regla, sentido) {
    const cx = rng.elegir(del(ctxs, banco)), fs = rng.elegir(del(ternas, banco)), vals = rng.elegir(valores).map(Boolean), val = { p: vals[0], q: vals[1] };
    const corr = lista(fs.map(f => ev(f, val))), ts = fs.map(txt), pide = `${ts[0]}, ${ts[1]} y ${ts[2]}`;
    const paso1 = f => { const t = txt(f), s = t.replace(/p/g, VF(val.p)).replace(/q/g, VF(val.q)).replace(/~V/g, 'F').replace(/~F/g, 'V'); return [...fx(t), ` = ${s} = `, R(VF(ev(f, val)))]; };
    return {
      enunciado: [`${cx.defs || defs(cx, 2)} ${cx.hecho ? cx.hecho(vals) : hecho(cx, vals)}`], pregunta: ['¿Cuánto valen ', ...fx(pide), ', en ese orden?'], datos, correcta: corr, clave: corr,
      errores: erroresTerna(fs, val, corr, 'Leíste bien p y q.'),
      cajas: cajaDe(cx, vals),
      pasos: [paso('pide', ['Piden los valores de verdad de ', ...fx(pide), '.']), paso('datos', ['De lo que se sabe: ', { v: 'p', t: 'p' }, ` es ${VF(val.p)} y `, { v: 'q', t: 'q' }, ` es ${VF(val.q)}.`]),
        paso('regla', regla),
        paso('cuentas', 'Se reemplaza cada letra por su valor; primero las negaciones, después el conectivo.', [...paso1(fs[0]), SEP, ...paso1(fs[1]), SEP, ...paso1(fs[2])]),
        paso('sentido', `${sentido} La respuesta va en el orden en que las piden: ${corr}.`)],
      respuesta: [R(corr)],
      _datos: { vals: [val.p, val.q], formulas: ts },
    };
  }
  const terna = (rng, banco) => ternaDe(rng, banco, TERNAS2, CTX2, [[1, 1], [1, 0], [0, 1], [0, 0]], [D_Y, D_O, D_X, D_NEG],
    'p ∧ q es V solo si las dos son V. p ∨ q es F solo si las dos son F. p Δ q es V solo si tienen valores distintos. El ~ da el valor contrario.',
    'Con los mismos valores de p y q, cada conectivo da lo suyo: ∧ pide las dos, ∨ pide al menos una y Δ pide solo una.');

  // «Se sabe que ~p ∨ q es falsa»: una sola pareja de valores.
  const DEDUCE = [
    { f: O(N('p'), 'q'), es: false }, { f: O('p', N('q')), es: false }, { f: Y(N('p'), 'q'), es: true }, { f: Y('p', N('q')), es: true },
    { f: O(N('p'), N('q')), es: false }, { f: Y(N('p'), N('q')), es: true }, { f: O('p', 'q'), es: false }, { f: Y('p', 'q'), es: true },
  ];
  const pareja = v => `p = ${VF(v.p)} y q = ${VF(v.q)}`;
  function deducir(rng, banco) {
    const d = rng.elegir(del(DEDUCE.slice(0, 6), banco).concat(rng.sig() < 0.2 ? del(DEDUCE.slice(6), banco) : [])), t = txt(d.f), esO = d.f[0] === '∨';
    const todas = filas(['p', 'q']), sol = todas.filter(v => ev(d.f, v) === d.es);
    if (sol.length !== 1) return null;
    const c = sol[0], corr = pareja(c), part = (x, v) => VF(ev(x, v));
    return {
      enunciado: ['Se sabe que ', ...fx(t), ` es ${d.es ? 'verdadera' : 'falsa'}.`], pregunta: ['¿Cuánto valen ', { v: 'p', t: 'p' }, ' y ', { v: 'q', t: 'q' }, '?'],
      datos: [esO ? D_O : D_Y, D_NEG], correcta: corr, clave: corr,
      errores: todas.filter(v => v !== c).map(v => {
        const mal = [d.f[1], d.f[2]].filter(x => ev(x, v) !== ev(x, c)).length;
        return err(mal === 2 ? 'LP-VALOR-CONTRARIO' : esO ? 'LP-O-UNA-F' : 'L-YO', pareja(v),
          `Buscar los valores que la hacen ${d.es ? 'verdadera' : 'falsa'} está bien. Pero con ${pareja(v)}, ${txt(d.f[1])} es ${part(d.f[1], v)} y ${txt(d.f[2])} es ${part(d.f[2], v)}: la fórmula da ${VF(ev(d.f, v))}, no ${VF(d.es)}.`);
      }),
      pasos: [paso('pide', ['Piden los valores de ', { v: 'p', t: 'p' }, ' y de ', { v: 'q', t: 'q' }, '.']), paso('datos', ['Se sabe el valor de la fórmula entera: ', ...fx(t), ` es ${VF(d.es)}.`]),
        paso('regla', esO ? 'Una disyunción (∨) solo es F de una manera: cuando sus dos partes son F.' : 'Una conjunción (∧) solo es V de una manera: cuando sus dos partes son V.'),
        paso('cuentas', `Entonces cada parte vale ${VF(d.es)}. Donde hay ~, la letra tiene el valor contrario.`, [...fx(txt(d.f[1])), ` = ${VF(d.es)}`, SEP, ...fx(txt(d.f[2])), ` = ${VF(d.es)}`, SEP, { v: 'p', t: 'p' }, ' = ', R(VF(c.p)), ', ', { v: 'q', t: 'q' }, ' = ', R(VF(c.q))]),
        paso('sentido', `Comprueba: con ${corr}, la fórmula da ${VF(d.es)}. Con cualquier otra pareja de valores da ${VF(!d.es)}.`)],
      respuesta: [R(corr)],
      _datos: { formula: t, es: d.es },
    };
  }

  // De la frase a la fórmula. dice(f, cx): la frase que una fórmula diría.
  function dice(f, cx) {
    const a = l => cx.a['pqr'.indexOf(l)];
    if (esLetra(f)) return a(f);
    if (f[0] === '~') return esLetra(f[1]) ? (cx.n ? cx.n['pqr'.indexOf(f[1])] : `no ${a(f[1])}`) : `no es cierto que ${dice(f[1], cx)}`;
    const u = { '∧': ' y ', '∨': ' o ', '→': ', entonces ', '↔': ' si y solo si ' }[f[0]];
    if (f[0] === 'Δ') return `o ${dice(f[1], cx)} o ${dice(f[2], cx)}, pero no las dos cosas`;
    if (f[0] === '→') return `si ${dice(f[1], cx)}, entonces ${dice(f[2], cx)}`;
    return `${dice(f[1], cx)}${u}${dice(f[2], cx)}`;
  }
  const FRASES = [
    { t: cx => `${cx.s} ${cx.a[0]}, pero no ${cx.a[1]}.`, f: Y('p', N('q')), clave: '«pero» afirma las dos partes, como «y»; la segunda parte lleva «no»',
      malas: [['LP-PERO', O('p', N('q'))], ['L-ALC', N(Y('p', 'q'))], ['LP-PERO', X('p', 'q')], ['LP-NEG-OTRA', Y(N('p'), 'q')], ['L-ALC', Y('p', 'q')]] },
    { t: cx => `${cx.s} ni ${cx.a[0]} ni ${cx.a[1]}.`, f: Y(N('p'), N('q')), clave: '«ni… ni…» niega las dos partes y las une con «y»',
      malas: [['L-DEM', O(N('p'), N('q'))], ['L-DEM', N(Y('p', 'q'))], ['L-ALC', Y(N('p'), 'q')], ['LP-NI', X('p', 'q')], ['L-ALC', Y('p', N('q'))]] },
    { t: cx => `O ${cx.s.toLowerCase()} ${cx.a[0]} o ${cx.a[1]}, pero no las dos cosas.`, f: X('p', 'q'), clave: '«o… o…, pero no las dos» es la disyunción exclusiva',
      malas: [['L-OR', O('p', 'q')], ['LP-EXCL', Y('p', 'q')], ['LP-EXCL', N(Y('p', 'q'))], ['LP-EXCL', Y(N('p'), N('q'))], ['LP-EXCL', O(N('p'), 'q')]] },
    { t: cx => `No es cierto que ${cx.s.toLowerCase()} ${cx.a[0]} y ${cx.a[1]}.`, f: N(Y('p', 'q')), clave: '«no es cierto que» niega toda la frase: el ~ va fuera del paréntesis',
      malas: [['L-ALC', Y(N('p'), 'q')], ['L-DEM', Y(N('p'), N('q'))], ['L-ALC', Y('p', N('q'))], ['LP-EXCL', X('p', 'q')], ['L-ALC', O(N('p'), 'q')]] },
    { t: cx => `${cx.s} no ${cx.a[0]}, aunque ${cx.a[1]}.`, f: Y(N('p'), 'q'), clave: '«aunque» afirma las dos partes, como «y»; la primera lleva «no»',
      malas: [['LP-PERO', O(N('p'), 'q')], ['L-ALC', N(Y('p', 'q'))], ['LP-NEG-OTRA', Y('p', N('q'))], ['LP-PERO', X('p', 'q')], ['L-DEM', Y(N('p'), N('q'))]] },
    { t: cx => `${cx.s} ${cx.a[0]} o ${cx.a[1]}, o las dos cosas.`, f: O('p', 'q'), clave: '«o…, o las dos» es la disyunción de siempre, la inclusiva',
      malas: [['L-OR', X('p', 'q')], ['L-YO', Y('p', 'q')], ['LP-EXCL', N(Y('p', 'q'))], ['L-ALC', O(N('p'), 'q')], ['L-ALC', O('p', N('q'))]] },
  ];
  function simbolizar(rng, banco) {
    const cx = rng.elegir(del(CTX2, banco)), fr = rng.elegir(FRASES), frase = fr.t(cx), corr = txt(fr.f);
    return {
      enunciado: [`${defs(cx, 2)} «${frase}»`], pregunta: ['¿Qué fórmula dice lo mismo que la frase?'], datos: [D_Y, D_O, D_X, D_NEG], correcta: corr, clave: corr,
      errores: fr.malas.map(([id, f]) => err(id, txt(f), `Reconocer p y q en la frase está bien. Pero ${txt(f)} dice «${dice(f, cx)}»: no es la frase dada.`)),
      pasos: [paso('pide', 'Piden escribir la frase con las letras p y q y sus conectivos.'), paso('datos', `p es «${cx.a[0]}» y q es «${cx.a[1]}». La frase: «${frase}»`),
        paso('regla', `Se busca qué afirma la frase de cada parte y con qué palabra las une: ${fr.clave}.`),
        paso('cuentas', 'Se escribe cada parte con su letra, con ~ si va negada, y el conectivo entre ellas.', [R(corr)]),
        paso('sentido', `Léela de vuelta: ${corr} dice «${dice(fr.f, cx)}». Es lo que afirma la frase.`)],
      respuesta: [R(corr)],
      _datos: { frase, formula: corr },
    };
  }

  // =====================================================================================================================
  // ---- Idea 3: el condicional ----
  const COND = [
    { p: 'llueve', q: 'la feria se suspende', np: 'no llueve', nq: 'la feria no se suspende' },
    { p: 'sale el sol', q: 'la ropa se seca', np: 'no sale el sol', nq: 'la ropa no se seca' },
    { p: 'Ana aprueba el examen', q: 'Ana viaja a Arequipa', np: 'Ana no aprueba el examen', nq: 'Ana no viaja a Arequipa' },
    { p: 'Luis termina la tarea', q: 'Luis juega fútbol', np: 'Luis no termina la tarea', nq: 'Luis no juega fútbol' },
    { p: 'el bus llega a tiempo', q: 'Pedro alcanza la clase', np: 'el bus no llega a tiempo', nq: 'Pedro no alcanza la clase' },
    { p: 'la combi se llena', q: 'el chofer parte', np: 'la combi no se llena', nq: 'el chofer no parte' },
    { p: 'la caja tiene etiqueta', q: 'la caja tiene sello', np: 'la caja no tiene etiqueta', nq: 'la caja no tiene sello', caja: true },
    { p: 'el paquete tiene etiqueta', q: 'el paquete tiene sello', np: 'el paquete no tiene etiqueta', nq: 'el paquete no tiene sello', caja: true },
    { p: 'el equipo gana hoy', q: 'el equipo pasa a la final', np: 'el equipo no gana hoy', nq: 'el equipo no pasa a la final' },
    { p: 'María ahorra este mes', q: 'María compra la mochila', np: 'María no ahorra este mes', nq: 'María no compra la mochila' },
  ].map(c => Object.assign(c, { a: [c.p, c.q], defs: `Sean p: «${c.p}» y q: «${c.q}».`, hecho: v => `${may(v[0] ? c.p : c.np)}, y ${v[1] ? c.q : c.nq}.` }));
  const D_SI = 'Condicional (→, «si… entonces…»): es F solo si el antecedente es V y el consecuente es F.';
  const D_SII = 'Bicondicional (↔, «si y solo si»): es V solo si sus dos partes tienen el mismo valor.';
  const TERNAS3 = [[SI('p', 'q'), SI('q', 'p'), SII('p', 'q')], [SI('p', 'q'), SI(N('p'), 'q'), SII('p', 'q')], [SI('q', 'p'), SI('p', N('q')), SII('p', 'q')],
    [SII('p', 'q'), SI('p', 'q'), SI(N('q'), 'p')], [SI('p', 'q'), SII('p', N('q')), SI('q', 'p')], [SI(N('p'), N('q')), SI('p', 'q'), SII('p', 'q')]];
  const cumple = (rng, banco) => ternaDe(rng, banco, TERNAS3, COND, [[1, 0], [0, 1], [0, 0]], [D_SI, D_SII, D_NEG],
    'p → q solo es F con p verdadera y q falsa; en los otros tres casos es V. p ↔ q es V cuando las dos partes tienen el mismo valor.',
    'Una flecha solo da F cuando va de V a F: en cada fórmula se mira qué valor queda a su izquierda y cuál a su derecha.');

  const FORMAS = [
    { t: c => `${may(c.q)}, si ${c.p}.`, f: SI('p', 'q'), clave: 'la condición es lo que va después de «si», aunque esté al final' },
    { t: c => `${may(c.q)}, ya que ${c.p}.`, f: SI('p', 'q'), clave: 'lo que va después de «ya que» es el antecedente' },
    { t: c => `${may(c.q)}, puesto que ${c.p}.`, f: SI('p', 'q'), clave: 'lo que va después de «puesto que» es el antecedente' },
    { t: c => `Si ${c.q}, entonces ${c.p}.`, f: SI('q', 'p'), clave: 'el antecedente es lo que va después de «si»: aquí es q' },
    { t: c => `${may(c.p)} si y solo si ${c.q}.`, f: SII('p', 'q'), clave: '«si y solo si» pide los dos sentidos: es el bicondicional' },
    { t: c => `${may(c.p)}, si ${c.q}.`, f: SI('q', 'p'), clave: 'la condición es lo que va después de «si»: aquí es q' },
    { t: c => `Si ${c.np}, entonces ${c.nq}.`, f: SI(N('p'), N('q')), clave: 'el antecedente y el consecuente van negados, en el orden en que se leen' },
  ];
  const D_ANT = 'Antecedente: la condición; va a la izquierda de la flecha. Consecuente: lo que va a la derecha.';
  const D_YAQUE = 'El antecedente va después de «si», «ya que» o «puesto que».';
  function traducir(rng, banco) {
    const c = rng.elegir(del(COND, banco)), clases = [...new Set(FORMAS.map(z => txt(z.f)))], cl = rng.elegir(clases), fo = rng.elegir(FORMAS.filter(z => txt(z.f) === cl)), frase = fo.t(c), corr = txt(fo.f);
    const cands = [['L-CONV', SI('p', 'q')], ['L-CONV', SI('q', 'p')], ['LP-COND-SII', SII('p', 'q')], ['LP-COND-Y', Y('p', 'q')], ['LP-INVERSA', SI(N('p'), N('q'))], ['L-ALC', SI(N('p'), 'q')], ['LP-COND-Y', O('p', 'q')]]
      .filter(([, f]) => !mismos(columna(f, ['p', 'q']), columna(fo.f, ['p', 'q'])));
    const cx = { a: [c.p, c.q], n: [c.np, c.nq] };
    return {
      enunciado: [`${c.defs} «${frase}»`], pregunta: ['¿Qué fórmula dice lo mismo que la frase?'], datos: [D_ANT, D_YAQUE, D_SII], correcta: corr, clave: corr,
      errores: cands.map(([id, f]) => err(id, txt(f), `Reconocer p y q está bien. Pero ${txt(f)} dice «${dice(f, cx)}»: no es lo que dice la frase.`)),
      pasos: [paso('pide', 'Piden escribir la frase con p, q y una flecha.'), paso('datos', `p es «${c.p}» y q es «${c.q}». La frase: «${frase}»`),
        corr.includes('↔') ? paso('regla', 'Un «si y solo si» pide los dos sentidos: es el bicondicional, que es V cuando sus dos partes valen lo mismo.')
          : paso('regla', `En un condicional, primero se busca la condición: ${fo.clave}.`),
        paso('cuentas', corr.includes('↔') ? 'Cada parte va a un lado de la doble flecha, en el orden de la frase.' : 'El antecedente va a la izquierda de la flecha y el consecuente, a la derecha.', [R(corr)]),
        paso('sentido', `Léela de vuelta: ${corr} dice «${dice(fo.f, cx)}». Dice lo mismo que la frase.`)],
      respuesta: [R(corr)],
      _datos: { frase, formula: corr },
    };
  }

  // «Se sabe que (p ∧ ~q) → r es falsa»: los tres valores quedan fijos.
  const lit = rng => l => (rng.moneda() ? l : N(l));
  function falso(rng, banco) {
    // «Así se resuelve» usa p → (q ∨ r); «Ahora tú» y la práctica, (p ∧ q) → r y q → (p ∨ r): no repiten caso.
    const li = lit(rng), forma = banco === 'resuelve' ? 1 : rng.elegir([0, 0, 2]);
    const f = forma === 0 ? SI(Y(li('p'), li('q')), li('r')) : forma === 1 ? SI(li('p'), O(li('q'), li('r'))) : SI(li('q'), O(li('p'), li('r')));
    if (!usaOp(f, '~')) return null;
    const L = ['p', 'q', 'r'], todas = filas(L), sol = todas.filter(v => !ev(f, v));
    if (sol.length !== 1) return null;
    const c = sol[0], t = txt(f), tri = v => L.map(l => `${l} = ${VF(v[l])}`).join(', '), corr = tri(c), ant = f[1], con = f[2];
    const expl = v => `Buscar el único caso que la hace falsa está bien. Pero con ${tri(v)}, el antecedente ${txt(ant)} es ${VF(ev(ant, v))} y el consecuente ${txt(con)} es ${VF(ev(con, v))}: el condicional da V.`;
    const flip = (v, ls) => Object.fromEntries(L.map(l => [l, ls.includes(l) ? !v[l] : v[l]]));
    const negadas = L.filter(l => usaOp(f, '~') && JSON.stringify(f).includes(`["~","${l}"]`)), lc = letrasDe(con), la = letrasDe(ant);
    return {
      enunciado: ['Se sabe que ', ...fx(t), ' es falsa.'], pregunta: ['¿Cuánto valen ', { v: 'p', t: 'p' }, ', ', { v: 'q', t: 'q' }, ' y r?'],
      datos: [D_SI, forma === 0 ? D_Y : D_O, D_NEG], correcta: corr, clave: corr,
      errores: [err('L-ALC', tri(flip(c, negadas)), expl(flip(c, negadas))), err('LP-COND-VV', tri(flip(c, lc)), expl(flip(c, lc))), err('L-ANT', tri(flip(c, L)), expl(flip(c, L))),
        err(forma === 0 ? 'L-YO' : 'LP-O-UNA-F', tri(flip(c, [forma === 0 ? la[0] : lc[0]])), expl(flip(c, [forma === 0 ? la[0] : lc[0]]))), err('L-CONV', tri(flip(c, la)), expl(flip(c, la)))],
      pasos: [paso('pide', ['Piden los valores de ', { v: 'p', t: 'p' }, ', ', { v: 'q', t: 'q' }, ' y r.']), paso('datos', ['Se sabe el valor de la fórmula entera: ', ...fx(t), ' es F.']),
        paso('regla', 'Un condicional solo es F de una manera: con el antecedente V y el consecuente F.'),
        paso('cuentas', forma === 0 ? 'El antecedente es una conjunción V: sus dos partes son V. El consecuente es F. Donde hay ~, la letra vale lo contrario.' : 'El antecedente es V. El consecuente es una disyunción F: sus dos partes son F. Donde hay ~, la letra vale lo contrario.',
          [...fx(txt(ant)), ' = V', SEP, ...fx(txt(con)), ' = F', SEP, { v: 'p', t: 'p' }, ' = ', R(VF(c.p)), ', ', { v: 'q', t: 'q' }, ' = ', R(VF(c.q)), ', r = ', R(VF(c.r))]),
        paso('sentido', `Comprueba: con ${corr}, el antecedente da V y el consecuente da F. Es la única de las 8 filas en que la fórmula es F.`)],
      respuesta: [R(corr)],
      _datos: { formula: t },
    };
  }

  // =====================================================================================================================
  // ---- Idea 4: tablas de verdad ----
  const D_FILAS = 'Con n proposiciones distintas, la tabla de verdad tiene 2ⁿ filas.';
  const SUPN = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };
  const MOLDES_F = [
    (a, b, c) => SI(Y(O(a, c), N(b)), O(c, a)), (a, b, c) => SII(O(a, b), Y(N(c), a)), (a, b, c) => O(SI(a, b), Y(c, N(a))), (a, b, c) => SI(Y(a, b), O(c, N(b))),
    (a, b, c, d) => SII(Y(O(a, d), N(b)), SI(c, a)), (a, b, c, d) => SI(Y(a, N(b)), O(c, Y(d, a))), (a, b, c, d) => O(SI(a, b), SII(c, N(d))), (a, b, c, d) => Y(SI(a, c), SI(N(b), O(d, c))),
  ];
  function filasT(rng, banco) {
    const m = rng.elegir(del(MOLDES_F, banco)), n = m.length, ls = rng.barajar(['p', 'q', 'r', 's']).slice(0, n).sort(), f = m(...rng.barajar(ls)), t = txt(f), ap = apariciones(f);
    const c = 2 ** n, tx = x => `${x} filas`;
    return {
      enunciado: ['Se arma la tabla de verdad de ', ...fx(t), '.'], pregunta: ['¿Cuántas filas tiene la tabla?'], datos: [D_FILAS], correcta: tx(c), clave: c,
      errores: [err('L-FILA', tx(2 ** ap), `Usar 2ⁿ está bien, pero contaste las ${ap} veces que aparece una letra: así salen ${2 ** ap} filas. Una letra repetida es la misma proposición.`, 2 ** ap),
        err('LP-FILAS-DOBLE', tx(2 * n), `Contar ${n} letras distintas está bien, pero 2 × ${n} da ${2 * n}. Cada letra duplica los casos: se multiplica 2 por sí mismo ${n} veces.`, 2 * n),
        err('LP-FILAS-CUADRADO', tx(n * n), `Contar ${n} letras distintas está bien, pero ${n}² da ${n * n}: la base es 2, porque cada letra tiene dos valores, y el exponente es ${n}.`, n * n),
        err('LP-FILAS-LETRAS', tx(n), `Contar ${n} letras distintas está bien, pero así salen ${n} filas: una por letra. Cada fila es una combinación de valores de todas las letras.`, n),
        err('L-FILA', tx(2 * ap), `Contaste las ${ap} apariciones de las letras y las duplicaste: así salen ${2 * ap} filas. Solo cuentan las ${n} letras distintas, y van en el exponente.`, 2 * ap)],
      pasos: [paso('pide', 'Piden el número de filas de la tabla de verdad.'), paso('datos', `Las letras distintas son ${ls.join(', ').replace(/, ([^,]*)$/, ' y $1')}: n = ${n}. Hay letras repetidas, y cada una se cuenta una sola vez.`),
        paso('regla', 'Cada proposición puede ser V o F, y cada una duplica los casos: con n proposiciones hay 2ⁿ filas.'),
        paso('cuentas', `Se multiplica 2 por sí mismo ${n} veces.`, [`2${SUPN[n]} = `, R(c)]),
        paso('sentido', `Con una letra menos habría ${c / 2} filas, la mitad. Las ${ap} apariciones no cuentan: la tabla tiene una columna por letra distinta.`)],
      respuesta: [R(tx(c))],
      _datos: { formula: t, n, apariciones: ap },
    };
  }
  const BANCO_T = [
    O(SI('p', 'q'), SI('q', 'p')), SI(Y('p', 'q'), 'p'), SI('p', O('p', 'q')), SI(Y(SI('p', 'q'), 'p'), 'q'), SI(Y(SI('p', 'q'), N('q')), N('p')), SII(N(Y('p', 'q')), O(N('p'), N('q'))),
    Y(SI('p', 'q'), Y('p', N('q'))), Y(N(SI('p', 'q')), 'q'), Y(SII('p', 'q'), X('p', 'q')), Y(N(O('p', 'q')), 'p'),
    Y(O('p', 'q'), N('p')), Y(SI('p', 'q'), N('q')), SI(O('p', 'q'), Y('p', 'q')), SI(SI('p', 'q'), SI('q', 'p')), SI(Y(SI('p', 'q'), 'q'), 'p'), SI(O('p', 'q'), 'p'),
    O(Y('p', N('q')), 'q'), SII(SI('p', 'q'), SI('q', 'p')), SI(N('p'), Y('p', 'q')), Y(SI('p', 'q'), SI('q', 'p')),
  ];
  const D_CLASES = 'Tautología: V en todas las filas. Contradicción: F en todas. Contingencia: V en unas y F en otras.';
  const enFilas = c => `V en ${cuantasV(c)} de 4: ${clase(c)}`;
  const filaDonde = (f, val) => filas(['p', 'q']).find(v => ev(f, v) === val);
  function clasificar(rng, banco) {
    const f = rng.elegir(del(BANCO_T, banco)), t = txt(f), L = ['p', 'q'], col = columna(f, L), corr = enFilas(col), k = cuantasV(col);
    const errores = [];
    for (const l of LECTURAS.filter(x => usaOp(f, x.usa))) { const c2 = columna(f, L, l.lec); if (cuantasV(c2) !== k) errores.push(err(l.id, enFilas(c2), `Armar la tabla está bien. Pero ${l.dice}: así sale V en ${cuantasV(c2)} ${cuantasV(c2) === 1 ? 'fila' : 'filas'}. ${l.bien}`)); }
    const vF = filaDonde(f, false), vV = filaDonde(f, true);
    if (vF) errores.push(err('L-MUE', enFilas([true, true, true, true]), `Revisar algunas filas está bien, pero con ${pareja(vF)} la fórmula da F: no es V en las cuatro. Hay que revisarlas todas.`));
    if (vV) errores.push(err('LP-MUE-F', enFilas([false, false, false, false]), `Revisar algunas filas está bien, pero con ${pareja(vV)} la fórmula da V: no es F en las cuatro. Hay que revisarlas todas.`));
    // Solo si faltan: saltarse o repetir una fila al contar.
    for (const j of rng.barajar([1, 2, 3])) if (j !== k && errores.length < 4 && !errores.some(e => e.texto === `V en ${j} de 4: contingencia`)) errores.push(err('LP-CONTEO', `V en ${j} de 4: contingencia`, `Contar las V de la columna está bien, pero te saltaste o repetiste una fila: la columna es ${lista(col)} y tiene ${k} V, no ${j}.`));
    return {
      enunciado: ['Se arma la tabla de verdad de ', ...fx(t), '.'], pregunta: ['¿En cuántas filas es verdadera, y qué clase de fórmula es?'], datos: [D_SI, D_Y, D_O, D_CLASES], correcta: corr, clave: corr,
      errores,
      tabla: { f, L },
      pasos: [paso('pide', ['Piden en cuántas filas es V ', ...fx(t), ' y su clase.']), paso('datos', 'La fórmula tiene dos letras distintas, p y q: la tabla tiene 4 filas, en el orden V V, V F, F V, F F.'),
        paso('regla', 'Se halla el valor de la fórmula en cada fila y se cuentan las V: todas, tautología; ninguna, contradicción; algunas, contingencia.'),
        paso('cuentas', 'En cada fila se resuelve primero lo que está entre paréntesis.', ['columna: ', R(lista(col))]),
        paso('sentido', k === 4 ? 'Ninguna fila la hace falsa: es verdadera valgan lo que valgan p y q.' : k === 0 ? 'Ninguna fila la hace verdadera: es falsa valgan lo que valgan p y q.'
          : `Con ${pareja(vV)} da V y con ${pareja(vF)} da F: depende de los valores de p y q.`)],
      respuesta: [R(corr)],
      _datos: { formula: t },
    };
  }
  const CONJ = [['I'], ['II'], ['III'], ['I', 'II'], ['I', 'III'], ['II', 'III'], ['I', 'II', 'III'], []];
  const nomConj = c => (c.length === 0 ? 'Ninguna' : c.length === 3 ? 'Las tres' : c.length === 1 ? `Solo ${c[0]}` : `${c[0]} y ${c[1]}`);
  function cuales(rng, banco) {
    const B = del(BANCO_T, banco), taut = B.filter(f => clase(columna(f, ['p', 'q'])) === 'tautología'), otras = B.filter(f => clase(columna(f, ['p', 'q'])) !== 'tautología');
    const nT = rng.elegir([1, 1, 2, 2, 0, 3]);
    if (taut.length < nT || otras.length < 3 - nT) return null;
    const fs = rng.barajar([...rng.barajar(taut).slice(0, nT), ...rng.barajar(otras).slice(0, 3 - nT)]), L = ['p', 'q'];
    const es = fs.map(f => clase(columna(f, L)) === 'tautología'), c = ROM.slice(0, 3).filter((_, i) => es[i]), corr = nomConj(c);
    const errores = CONJ.filter(z => nomConj(z) !== corr).map(z => {
      const i = [0, 1, 2].find(j => z.includes(ROM[j]) !== es[j]), dif = [0, 1, 2].filter(j => z.includes(ROM[j]) !== es[j]).length, v = filaDonde(fs[i], false);
      return { e: es[i] ? err('LP-TAUT-DESCARTA', nomConj(z), `Revisar cada fórmula está bien, pero ${ROM[i]} sí es una tautología: da V en sus cuatro filas, y aquí queda fuera.`)
        : err('L-MUE', nomConj(z), `Revisar cada fórmula está bien, pero ${ROM[i]} no es una tautología: con ${pareja(v)} da F. Una sola fila con F basta.`), dif };
    }).sort((a, b) => a.dif - b.dif).slice(0, 5).map(x => x.e);
    return {
      enunciado: [[`I. ${txt(fs[0])}`, `II. ${txt(fs[1])}`, `III. ${txt(fs[2])}`].map(t => t.replace(/ /g, '\u00a0')).join('   ')], pregunta: ['¿Cuáles de estas fórmulas son tautologías?'], datos: [D_SI, D_Y, D_O, D_CLASES], correcta: corr, clave: corr,
      errores,
      pasos: [paso('pide', 'Piden cuáles de las tres fórmulas son tautologías.'), paso('datos', 'Cada fórmula tiene las letras p y q: su tabla tiene 4 filas, en el orden V V, V F, F V, F F.'),
        paso('regla', 'Una tautología es V en todas las filas. Si una sola fila da F, ya no lo es.'),
        paso('cuentas', 'Se halla la columna de cada fórmula.', [`I: ${lista(columna(fs[0], L))}`, SEP, `II: ${lista(columna(fs[1], L))}`, SEP, `III: ${lista(columna(fs[2], L))}`]),
        paso('sentido', c.length ? `${c.join(c.length === 2 ? ' y ' : ', ')} no ${c.length > 1 ? 'tienen' : 'tiene'} ninguna F en su columna. A cada una de las otras la descarta su fila con F.` : 'Las tres tienen alguna F en su columna: ninguna es V en todas las filas.')],
      respuesta: [R(corr)],
      _datos: { formulas: fs.map(txt) },
    };
  }

  // =====================================================================================================================
  // ---- Idea 5: equivalencias y leyes ----
  const D_EQ = 'Dos fórmulas son equivalentes (≡) si tienen el mismo valor en todas las filas.';
  // Cada lado de ≡ con espacios duros: no se parte en el celular (lector en frío, 10 dic).
  const D_DM = 'De Morgan: ~(p ∧ q) ≡ ~p ∨ ~q   ·   ~(p ∨ q) ≡ ~p ∧ ~q'.replace(/([^≡·]+?)(?= ≡|   ·|$)/g, t => t.replace(/(\S) (?=\S)/g, '$1\u00a0'));
  const D_CONDO = 'Condicional: p → q ≡ ~p ∨ q';
  function negar(rng, banco) {
    const cx = rng.elegir(del(CTX2, banco)), esY = rng.moneda(), f = esY ? Y('p', 'q') : O('p', 'q'), frase = `${cx.s} ${dice(f, cx)}`;
    const neg = esY ? O(N('p'), N('q')) : Y(N('p'), N('q')), fr = g => `${cx.s} ${dice(g, cx)}`, corr = fr(neg);
    const malas = esY ? [['L-DEM', Y(N('p'), N('q'))], ['L-ALC', Y(N('p'), 'q')], ['LP-SOLO-CONECTIVO', O('p', 'q')], ['L-ALC', O(N('p'), 'q')], ['L-ALC', O('p', N('q'))]]
      : [['L-DEM', O(N('p'), N('q'))], ['L-ALC', O(N('p'), 'q')], ['LP-SOLO-CONECTIVO', Y('p', 'q')], ['L-ALC', Y(N('p'), 'q')], ['L-ALC', Y('p', N('q'))]];
    const caso = v => hecho(cx, [v.p, v.q]).replace(/\.$/, '');
    return {
      enunciado: [`«${frase}.»`], pregunta: ['¿Cuál es la negación de esta frase?'], datos: [D_DM], correcta: corr, clave: corr,
      errores: malas.map(([id, g]) => { const v = filas(['p', 'q']).find(w => ev(g, w) === ev(f, w)); return err(id, fr(g), `${id === 'LP-SOLO-CONECTIVO' ? 'Cambiar el conectivo' : 'Poner un «no»'} va por buen camino. Pero en el caso «${caso(v)}», la frase y esta opción son las dos ${ev(f, v) ? 'verdaderas' : 'falsas'}: una negación da el valor contrario.`); }),
      pasos: [paso('pide', 'Piden la frase que es verdadera justo cuando la frase dada es falsa.'), paso('datos', `La frase une dos partes con «${esY ? 'y' : 'o'}»: «${cx.a[0]}» (p) y «${cx.a[1]}» (q).`),
        paso('regla', `Ley de De Morgan: al negar un «${esY ? 'y' : 'o'}», se niega cada parte y el conectivo cambia a «${esY ? 'o' : 'y'}».`),
        paso('cuentas', 'En símbolos:', [...fx(txt(N(f))), ' ≡ ', R(txt(neg))]),
        paso('sentido', esY ? 'La frase con «y» es falsa apenas falla una parte: por eso su negación dice que falla una o la otra.' : 'La frase con «o» solo es falsa cuando fallan las dos partes: por eso su negación dice que falla una y también la otra.')],
      respuesta: [R(`${corr}.`)],
      _datos: { frase, formula: txt(f) },
    };
  }
  const OBJ = [SI('p', 'q'), N(Y('p', 'q')), N(O('p', 'q')), N(SI('p', 'q')), SII('p', 'q'), SI(N('p'), 'q'), X('p', 'q'), SI('p', N('q')), N(SII('p', 'q')), O('p', N('q'))];
  const CAND = [O(N('p'), 'q'), SI(N('q'), N('p')), O(N('p'), N('q')), SI('p', N('q')), Y(N('p'), N('q')), Y('p', N('q')), Y(SI('p', 'q'), SI('q', 'p')), O('p', 'q'), N(SII('p', 'q')),
    SI('q', 'p'), SI(N('p'), N('q')), Y(N('p'), 'q'), SI('p', 'q'), Y('p', 'q'), X('p', 'q'), SII('p', 'q'), SI('q', N('p')), SI('q', 'p'), O('p', N('q')), SI(N('q'), 'p')];
  function equivalente(rng, banco) {
    const f = rng.elegir(del(OBJ, banco)), L = ['p', 'q'], col = columna(f, L), t = txt(f);
    const buenas = CAND.filter(g => txt(g) !== t && mismos(columna(g, L), col)), malas = rng.barajar(CAND.filter(g => !mismos(columna(g, L), col)));
    if (!buenas.length) return null;
    const b = rng.elegir(buenas), corr = txt(b);
    const idDe = g => (txt(g) === txt(SI('q', 'p')) ? 'L-CONV' : txt(g) === txt(SI(N('p'), N('q'))) ? 'LP-INVERSA' : usaOp(f, '~') && !esLetra(f[1]) ? 'L-DEM' : 'L-EQUI');
    const m3 = malas.slice(0, 2);
    return {
      enunciado: ['Se da la fórmula ', ...fx(t), '.'], pregunta: ['¿Cuál de estas fórmulas es equivalente a ella?'], datos: [D_EQ, D_SI, D_NEG], correcta: corr, clave: corr,
      errores: malas.slice(0, 6).map(g => { const v = filas(L).find(w => ev(g, w) !== ev(f, w)); return err(idDe(g), txt(g), `Se parecen y coinciden en algunas filas. Pero con ${pareja(v)}, ${t} da ${VF(ev(f, v))} y ${txt(g)} da ${VF(ev(g, v))}: una fila distinta basta.`); }),
      enunciadoR: ['¿Cuál de estas fórmulas es equivalente a ', ...fx(t), ': ', ...fx(rng.barajar([corr, txt(m3[0]), txt(m3[1])]).join(',   ').replace(/, {3}([^,]*)$/, '   o   $1')), '?'],
      pasos: [paso('pide', ['Piden la fórmula que tiene la misma tabla que ', ...fx(t), '.']), paso('datos', 'Todas usan p y q: se comparan sus columnas en las 4 filas, en el orden V V, V F, F V, F F.'),
        paso('regla', 'Dos fórmulas son equivalentes si dan el mismo valor en todas las filas. Una sola fila distinta las separa.'),
        banco === 'resuelve'
          ? paso('cuentas', 'Se escribe la columna de cada una.', [...fx(t), `: ${lista(col)}`, SEP, ...fx(corr), `: ${lista(columna(b, L))}`, SEP, ...fx(txt(m3[0])), `: ${lista(columna(m3[0], L))}`, SEP, ...fx(txt(m3[1])), `: ${lista(columna(m3[1], L))}`])
          : paso('cuentas', 'Se escribe la columna de la fórmula dada y se busca la alternativa que la repite.', [...fx(t), `: ${lista(col)}`, SEP, ...fx(corr), `: ${lista(columna(b, L))}`]),
        paso('sentido', `Solo ${corr} repite la columna entera. Cada una de las otras falla en alguna fila, y con una basta.`)],
      respuesta: [...fx(t), ' ≡ ', R(corr)],
      _datos: { formula: t, correcta: corr },
    };
  }
  // Fórmulas que se simplifican a una forma corta. Cada error es una ley mal aplicada (una transformación del árbol).
  const SIMPLES = ['p', 'q', N('p'), N('q'), Y('p', 'q'), O('p', 'q'), Y('p', N('q')), Y(N('p'), 'q'), Y(N('p'), N('q')), O(N('p'), 'q'), O('p', N('q')), O(N('p'), N('q'))];
  const simpleDe = c => SIMPLES.find(g => mismos(columna(g, ['p', 'q']), c));
  const A_SIMPL = [
    O(N(SI('p', 'q')), Y('p', 'q')), O(N(O(N('p'), 'q')), 'q'), Y(SI('p', 'q'), SI('p', N('q'))), Y(N(Y('p', N('q'))), 'p'), Y(O('p', 'q'), O(N('p'), 'q')), N(SI('p', N('q'))),
    N(SI(N('p'), 'q')), Y(SI(N('p'), 'q'), N('q')), N(O(Y('p', 'q'), N('q'))), O(Y('p', 'q'), Y('p', N('q'))), O(N(O('p', 'q')), Y(N('p'), 'q')), Y('p', O(N('p'), 'q')),
    O('p', Y(N('p'), 'q')), N(Y(SI('p', 'q'), 'p')), O(N(SI('q', 'p')), 'p'), Y(N(Y('p', 'q')), 'p'),
  ];
  // Transformaciones erradas: [id, qué hizo, función del árbol].
  const mapa = (f, fn) => { const g = esLetra(f) ? f : f[0] === '~' ? N(mapa(f[1], fn)) : [f[0], mapa(f[1], fn), mapa(f[2], fn)]; return fn(g); };
  const MALAS = [
    ['L-DEM', 'al negar un paréntesis negaste cada parte sin cambiar el conectivo', g => (!esLetra(g) && g[0] === '~' && !esLetra(g[1]) && (g[1][0] === '∧' || g[1][0] === '∨') ? [g[1][0], limpiar(N(g[1][1])), limpiar(N(g[1][2]))] : g)],
    ['L-ALC', 'aplicaste el ~ de un paréntesis solo a su primera parte', g => (!esLetra(g) && g[0] === '~' && !esLetra(g[1]) && g[1][0] !== '~' ? [g[1][0], limpiar(N(g[1][1])), g[1][2]] : g)],
    ['L-CONV', 'cambiaste la flecha por un «o» negando el consecuente y no el antecedente', g => (!esLetra(g) && g[0] === '→' ? O(g[1], limpiar(N(g[2]))) : g)],
    ['L-ANT', 'cambiaste la flecha por un «y»', g => (!esLetra(g) && g[0] === '→' ? Y(g[1], g[2]) : g)],
    ['LP-NEG-COND', 'negaste el condicional negando sus dos partes', g => (!esLetra(g) && g[0] === '~' && !esLetra(g[1]) && g[1][0] === '→' ? SI(limpiar(N(g[1][1])), limpiar(N(g[1][2]))) : g)],
    ['LP-SOLO-CONECTIVO', 'al negar un paréntesis cambiaste el conectivo sin negar las partes', g => (!esLetra(g) && g[0] === '~' && !esLetra(g[1]) && (g[1][0] === '∧' || g[1][0] === '∨') ? [g[1][0] === '∧' ? '∨' : '∧', g[1][1], g[1][2]] : g)],
  ];
  function simplificar(rng, banco) {
    const base = rng.elegir(del(A_SIMPL, banco)), s = rng.elegir([{}, { p: 'q', q: 'p' }, { p: N('p') }, { q: N('q') }]), f = sust(base, s), L = ['p', 'q'], col = columna(f, L), c = simpleDe(col);
    if (!c || nivel(f) > 1) return null;
    const t = txt(f), corr = txt(c), errores = [];
    for (const [id, que, fn] of MALAS) { const g = mapa(f, fn); if (JSON.stringify(g) === JSON.stringify(f)) continue; const sg = simpleDe(columna(g, L)); if (sg && txt(sg) !== corr) errores.push(err(id, txt(sg), `Usar las leyes paso a paso está bien. Pero ${que}: así sale ${txt(sg)}. La tabla lo comprueba.`)); }
    if (!esLetra(f) && f[0] !== '~') for (const h of [f[1], f[2]]) { const sg = simpleDe(columna(h, L)); if (!esLetra(h) && sg && txt(sg) !== corr && !errores.some(e => e.texto === txt(sg))) errores.push(err('LP-PARTE', txt(sg), `Trabajar por partes está bien. Pero te quedaste con una sola parte, ${txt(h)}, que equivale a ${txt(sg)}: falta unirla con la otra.`)); }
    for (const g of rng.barajar(SIMPLES)) { if (errores.length >= 4) break; if (txt(g) === corr || errores.some(e => e.texto === txt(g))) continue;
      const v = filas(L).find(w => ev(g, w) !== ev(f, w)); errores.push(err('L-EQUI', txt(g), `Buscar una forma más corta está bien. Pero con ${pareja(v)}, la fórmula da ${VF(ev(f, v))} y ${txt(g)} da ${VF(ev(g, v))}: no son equivalentes.`)); }
    return {
      enunciado: ['Se quiere simplificar ', ...fx(t), '.'], pregunta: ['¿A cuál de estas fórmulas es equivalente?'],
      datos: [D_DM, D_CONDO, 'Distributiva: p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)   ·   p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)', 'p ∨ ~p ≡ V   ·   p ∧ ~p ≡ F   ·   p ∧ V ≡ p   ·   p ∨ F ≡ p'], correcta: corr, clave: corr,
      errores,
      pasos: [paso('pide', ['Piden una fórmula más corta con la misma tabla que ', ...fx(t), '.']), paso('datos', 'La fórmula usa p y q: su tabla tiene 4 filas, en el orden V V, V F, F V, F F.'),
        paso('regla', 'Simplificar es reemplazar una parte por otra equivalente. La tabla lo comprueba: la fórmula corta tiene la misma columna.'),
        paso('cuentas', 'Se halla la columna de la fórmula y se busca la fórmula corta que la repite.', [...fx(t), `: ${lista(col)}`, SEP, R(corr), `: ${lista(columna(c, L))}`]),
        paso('sentido', `Las dos columnas son iguales en las 4 filas: ${corr} dice lo mismo con menos símbolos.`)],
      respuesta: [...fx(t), ' ≡ ', R(corr)],
      _datos: { formula: t, correcta: corr },
    };
  }

  // =====================================================================================================================
  // ---- Idea 6: cuantificadores ----
  const esPrimo = x => x > 1 && Array.from({ length: Math.max(0, x - 2) }, (_, k) => k + 2).every(d => x % d);
  const PROPS = [
    { t: 'x es par', no: 'x es impar', f: x => x % 2 === 0, por: x => `${x} es ${x % 2 ? 'impar' : 'par'}` },
    { t: 'x es impar', no: 'x es par', f: x => x % 2 === 1, por: x => `${x} es ${x % 2 ? 'impar' : 'par'}` },
    { t: 'x es múltiplo de 3', no: 'x no es múltiplo de 3', f: x => x % 3 === 0, por: x => `${x} ${x % 3 ? 'no es' : 'es'} múltiplo de 3` },
    { t: 'x es primo', no: 'x no es primo', f: esPrimo, por: x => `${x} ${esPrimo(x) ? 'es' : 'no es'} primo` },
    { t: 'x > 4', no: 'x ≤ 4', f: x => x > 4, por: x => `${x} ${x > 4 ? 'es' : 'no es'} mayor que 4` },
    { t: 'x < 10', no: 'x ≥ 10', f: x => x < 10, por: x => `${x} ${x < 10 ? 'es' : 'no es'} menor que 10` },
    { t: 'x + 3 > 8', no: 'x + 3 ≤ 8', f: x => x + 3 > 8, por: x => `${x} + 3 = ${x + 3}` },
    { t: 'x² < 50', no: 'x² ≥ 50', f: x => x * x < 50, por: x => `${x}² = ${x * x}` },
    { t: '2x > 9', no: '2x ≤ 9', f: x => 2 * x > 9, por: x => `2 × ${x} = ${2 * x}` },
    { t: 'x − 2 < 6', no: 'x − 2 ≥ 6', f: x => x - 2 < 6, por: x => `${x} − 2 = ${x - 2}` },
  ];
  const conj = xs => `{${xs.join('; ')}}`;
  const D_TODO = '∀x ∈ A: «para todo elemento x del conjunto A».';
  const D_EXISTE = '∃x ∈ A: «existe al menos un elemento x del conjunto A».';
  const D_CONTRA = 'Contraejemplo de «para todo»: un elemento de A que no cumple la propiedad.';
  function contraejemplo(rng, banco) {
    const pr = rng.elegir(del(PROPS, banco)), nums = rng.barajar(Array.from({ length: 14 }, (_, i) => i + 1));
    const si = nums.filter(pr.f), no = nums.filter(x => !pr.f(x));
    if (si.length < 4 || no.length < 3) return null;
    const c = no[0], A = [...si.slice(0, 4), c].sort((a, b) => a - b), fuera = no.slice(1, 3), dentro = rng.barajar(si.slice(0, 4));
    return {
      enunciado: [`Sea A = ${conj(A)}. Se afirma: «∀x ∈ A: ${pr.t}».`], pregunta: ['¿Qué número es un contraejemplo de esa afirmación?'], datos: [D_TODO, D_CONTRA], correcta: String(c), clave: c,
      errores: [...dentro.slice(0, 2).map(x => err('LP-CONTRA-CUMPLE', String(x), `Está en A, pero ${pr.por(x)}: cumple la propiedad. Un contraejemplo es un elemento que no la cumple.`, x)),
        ...fuera.map(x => err('LP-CONTRA-FUERA', String(x), `No cumple la propiedad (${pr.por(x)}), pero ${x} no está en A: la afirmación solo habla de los elementos de A.`, x)),
        err('LP-CONTRA-CUMPLE', String(dentro[2]), `Está en A, pero ${pr.por(dentro[2])}: cumple la propiedad. Un contraejemplo es un elemento que no la cumple.`, dentro[2])],
      pasos: [paso('pide', 'Piden un elemento de A que muestre que la afirmación es falsa.'), paso('datos', `A tiene 5 elementos: ${A.join(', ')}. La propiedad es «${pr.t}».`),
        paso('regla', '«Para todo» es falso apenas un elemento del conjunto no cumple la propiedad. Ese elemento es el contraejemplo.'),
        paso('cuentas', `Se prueba la propiedad en cada elemento de A: ${A.map(x => `${x} ${pr.f(x) ? 'sí' : 'no'}`).join(', ')}.`, [`${pr.por(c)}: `, R(`x = ${c}`), ' no cumple']),
        paso('sentido', `Los otros cuatro elementos cumplen, pero con uno que falle basta: «∀x ∈ A: ${pr.t}» es falsa.`)],
      respuesta: [R(`x = ${c}`)],
      _datos: { A, propiedad: pr.t },
    };
  }
  const VERBAL = [
    { todos: 'Todos los buses salen temprano', c: 'Algún bus no sale temprano', ninguno: 'Ningún bus sale temprano', alguno: 'Algún bus sale temprano', uno: 'Solo un bus no sale temprano' },
    { todos: 'Todas las cajas tienen sello', c: 'Alguna caja no tiene sello', ninguno: 'Ninguna caja tiene sello', alguno: 'Alguna caja tiene sello', uno: 'Solo una caja no tiene sello' },
    { todos: 'Todos los alumnos trajeron su libro', c: 'Algún alumno no trajo su libro', ninguno: 'Ningún alumno trajo su libro', alguno: 'Algún alumno trajo su libro', uno: 'Solo un alumno no trajo su libro' },
    { todos: 'Todos los puestos venden queso', c: 'Algún puesto no vende queso', ninguno: 'Ningún puesto vende queso', alguno: 'Algún puesto vende queso', uno: 'Solo un puesto no vende queso' },
  ];
  const D_NEGQ = 'La negación de una frase es verdadera justo cuando la frase es falsa.';
  // Un hecho de los números, no el paso: antes los Datos decían «la negación de “x > 7” es “x ≤ 7”» y descartaban solos
  // las alternativas con «<» (auditoría del 10 dic).
  const D_TRICO = 'Dos números cumplen una sola de estas: el primero es menor, igual o mayor que el segundo.';
  function negarCuant(rng, banco) {
    if (rng.sig() < 0.5) {
      const b = rng.elegir(del(VERBAL, banco)), deAlguno = rng.moneda();
      const frase = deAlguno ? b.alguno : b.todos, corr = deAlguno ? b.ninguno : b.c;
      const errores = deAlguno
        ? [err('L-CUAN', b.c, 'Negar lo que se dice está bien, pero falta cambiar «algún»: si unos cumplen y otros no, esta frase y la original son verdaderas a la vez.'),
          err('L-CUAN', b.todos, 'Esta frase no niega la original: si todos cumplen, las dos son verdaderas a la vez.'),
          err('LP-UNO', b.uno, 'Si solo uno no cumple, los demás sí: la original sería verdadera, y esta también. No es su negación.')]
        : [err('L-CUAN', b.ninguno, 'Negar va por buen camino, pero «ninguno» pide demasiado: si unos cumplen y otros no, la original es falsa y esta también. Basta uno que no cumpla.'),
          err('L-CUAN', b.alguno, 'Cambiar «todos» por «algún» está bien, pero falta negar lo que se dice: si todos cumplen, las dos frases son verdaderas a la vez.'),
          err('LP-UNO', b.uno, 'Con uno que no cumpla basta, pero pueden ser más: si dos no cumplen, la original es falsa y esta también.')];
      return {
        enunciado: [`«${frase}.»`], pregunta: ['¿Cuál es la negación de esta frase?'], datos: [D_NEGQ], correcta: corr, clave: corr, errores,
        pasos: [paso('pide', 'Piden la frase que es verdadera justo cuando la frase dada es falsa.'), paso('datos', `La frase habla de ${deAlguno ? 'al menos uno' : 'todos'}: «${frase}».`),
          paso('regla', deAlguno ? '«Algún» es falso solo cuando ninguno cumple. Al negar, «existe» se cambia por «para todo» y se niega lo que se dice.' : '«Todos» es falso apenas uno no cumple. Al negar, «para todo» se cambia por «existe» y se niega lo que se dice.'),
          paso('cuentas', 'En símbolos, con A el conjunto del que habla la frase:', deAlguno ? ['~[∃x ∈ A: P(x)] ≡ ∀x ∈ A: ~P(x)'] : ['~[∀x ∈ A: P(x)] ≡ ∃x ∈ A: ~P(x)']),
          paso('sentido', deAlguno ? 'Decir que ninguno cumple es decir que todos no cumplen: es lo único que hace falsa a «algún».' : 'No hace falta que fallen todos: con uno que no cumpla, «todos» ya es falsa.')],
        respuesta: [R(`${corr}.`)],
        _datos: { frase, verbal: true },
      };
    }
    const pr = rng.elegir(del(PROPS.slice(4), banco)), q = rng.moneda() ? '∀' : '∃', o = q === '∀' ? '∃' : '∀';
    const [iz, op, de] = pr.t.match(/^(.*) ([<>]) (.*)$/).slice(1), [, opNo] = pr.no.match(/^(.*) ([≤≥]) (.*)$/).slice(1), opMal = opNo === '≤' ? '<' : '>';
    const fr = (c, oper) => `${c}x ∈ A: ${iz} ${oper} ${de}`, frase = fr(q, op), corr = fr(o, opNo);
    return {
      enunciado: [`«${frase}»`], pregunta: ['¿Cuál es la negación de esta proposición?'], datos: [D_TODO, D_EXISTE, D_TRICO], correcta: corr, clave: corr,
      errores: [err('L-CUAN', fr(q, opNo), `Negar la propiedad está bien, pero dejaste el mismo cuantificador: así sale «${fr(q, opNo)}». Al negar, ${q} se cambia por ${o}.`),
        err('L-CUAN', fr(o, op), `Cambiar ${q} por ${o} está bien, pero falta negar la propiedad: así sale «${fr(o, op)}», que puede ser verdadera junto con la original.`),
        err('LP-NEG-DESIG', fr(o, opMal), `Cambiar el cuantificador está bien, pero lo contrario de «${op}» es «${opNo}», con el igual: con «${opMal}» queda fuera el caso en que los dos lados son iguales.`),
        err('LP-NEG-DESIG', fr(q, opMal), `Dejaste el cuantificador y diste vuelta el signo: así sale «${fr(q, opMal)}». Al negar, ${q} se cambia por ${o} y «${op}» por «${opNo}».`)],
      pasos: [paso('pide', 'Piden la proposición que es verdadera justo cuando la dada es falsa.'), paso('datos', `El cuantificador es ${q} («${q === '∀' ? 'para todo' : 'existe'}») y la propiedad es «${iz} ${op} ${de}».`),
        paso('regla', 'Al negar una proposición con cuantificador, ∀ y ∃ se intercambian y se niega la propiedad.'),
        paso('cuentas', `Lo contrario de «${op}» es «${opNo}».`, [`~[${frase}] ≡ `, R(corr)]),
        paso('sentido', q === '∀' ? 'Para que «para todo» sea falsa basta un elemento que no cumpla: eso dice la negación.' : 'Para que «existe» sea falsa, ningún elemento puede cumplir: todos cumplen lo contrario.')],
      respuesta: [R(corr)],
      _datos: { frase, verbal: false },
    };
  }
  function valores(rng, banco) {
    const A = rng.barajar(Array.from({ length: 12 }, (_, i) => i + 1)).slice(0, 5).sort((a, b) => a - b), ps = rng.barajar(del(PROPS, banco)).slice(0, 3), qs = rng.elegir([['∀', '∃', '∀'], ['∃', '∀', '∃'], ['∀', '∀', '∃'], ['∃', '∃', '∀'], ['∀', '∃', '∃']]);
    const val = (q, pr) => (q === '∀' ? A.every(pr.f) : A.some(pr.f)), vs = qs.map((q, i) => val(q, ps[i])), corr = lista(vs), como = 'Probar la propiedad en los elementos de A está bien.';
    const tod = lista(ps.map(pr => A.every(pr.f))), alg = lista(ps.map(pr => A.some(pr.f))), cam = lista(qs.map((q, i) => val(q === '∀' ? '∃' : '∀', ps[i]))), inv = lista(vs.map(x => !x));
    const motivo = i => { const pr = ps[i]; if (qs[i] === '∀') { const c = A.find(x => !pr.f(x)); return c === undefined ? 'todos cumplen' : `${pr.por(c)}: no cumple`; } const c = A.find(pr.f); return c === undefined ? 'ninguno cumple' : `${pr.por(c)}: cumple`; };
    return {
      enunciado: [`Sea A = ${conj(A)}.   ${ps.map((pr, i) => `${ROM[i]}. ${qs[i]}x ∈ A: ${pr.t}`.replace(/ /g, '\u00a0')).join('   ')}`], pregunta: ['¿Cuánto valen I, II y III, en ese orden?'], datos: [D_TODO, D_EXISTE], correcta: corr, clave: corr,
      errores: [err('L-MUE', alg, `${como} Pero diste por verdadera cada una apenas algún elemento cumple: así sale ${alg}. Con ∀ tienen que cumplir todos.`),
        err('LP-EXISTE-TODOS', tod, `${como} Pero pediste que cumplan todos también donde dice ∃: así sale ${tod}. Con ∃ basta un elemento.`),
        err('L-CUAN', cam, `${como} Pero leíste ∀ como «existe» y ∃ como «para todo»: así sale ${cam}. ∀ es «para todo» y ∃, «existe».`),
        err('LP-INVIERTE', inv, `${como} Pero escribiste F donde va V y V donde va F: así sale ${inv}.`)],
      pasos: [paso('pide', 'Piden si cada una de las tres proposiciones es V o F.'), paso('datos', `A tiene 5 elementos: ${A.join(', ')}. En cada proposición hay un cuantificador y una propiedad.`),
        paso('regla', '∀ («para todo») es V solo si todos los elementos cumplen: un contraejemplo la hace F. ∃ («existe») es V apenas un elemento cumple.'),
        paso('cuentas', 'En cada una se busca el elemento que decide.', [`I: ${motivo(0)} → `, R(VF(vs[0])), SEP, `II: ${motivo(1)} → `, R(VF(vs[1])), SEP, `III: ${motivo(2)} → `, R(VF(vs[2]))]),
        paso('sentido', 'Para un ∀ falso basta mostrar un elemento que no cumple; para un ∃ verdadero, uno que cumple. No hace falta revisar más.')],
      respuesta: [R(corr)],
      _datos: { A, cuant: qs, props: ps.map(p => p.t) },
    };
  }

  // =====================================================================================================================
  const CONSTRUIR = { reconocer, negacion, contar, terna, deducir, simbolizar, cumple, traducir, falso, filas: filasT, clasificar, cuales, negar, equivalente, simplificar,
    contraejemplo, 'negar-cuant': negarCuant, valores };
  const TIPOS_POR_IDEA = { proposicion: ['reconocer', 'negacion', 'contar'], conectivos: ['terna', 'deducir', 'simbolizar'], condicional: ['cumple', 'traducir', 'falso'],
    tautologia: ['filas', 'clasificar', 'cuales'], 'de-morgan': ['negar', 'equivalente', 'simplificar'], cuantificadores: ['contraejemplo', 'negar-cuant', 'valores'] };
  const NIVEL = {}, IDEA_DE = {};
  for (const [idea, ts] of Object.entries(TIPOS_POR_IDEA)) ts.forEach((t, i) => { NIVEL[t] = i + 1; IDEA_DE[t] = idea; });
  // Datos de los tipos que se resuelven con la tabla (auditoría del 10 dic): la definición de cada conectivo que aparece en
  // el enunciado o en una alternativa, y solo de esos (antes iban fijos ∧, ∨ y →, y faltaban ~, Δ y ↔).
  const CON_TABLA = ['clasificar', 'cuales', 'equivalente'];
  const DEF_OP = [['∧', D_Y], ['∨', D_O], ['Δ', D_X], ['→', D_SI], ['↔', D_SII], ['~', D_NEG]];
  const D_XSII = 'Disyunción exclusiva (Δ): V solo con valores distintos. Bicondicional (↔): V solo con valores iguales.';
  function datosDeTabla(o) {
    const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t || '') : String(x || ''));
    const todo = [o.enunciado, o.enunciadoR, o.correcta, ...o.errores.map(e => e.texto)].map(plano).join(' ');
    const fijas = o.datos.filter(d => !DEF_OP.some(([, t]) => t === d));
    let defs = DEF_OP.filter(([op]) => todo.includes(op)).map(([, t]) => t);
    // Seis líneas como máximo (nucleo/teoria.js): con Δ y ↔ a la vez, las dos van en una.
    if (defs.length + fijas.length > 6 && defs.includes(D_X) && defs.includes(D_SII)) defs = defs.filter(t => t !== D_SII).map(t => (t === D_X ? D_XSII : t));
    return [...fijas.filter(d => d === D_EQ), ...defs, ...fijas.filter(d => d !== D_EQ)];
  }
  // construir: el caso con sus errores ya elegidos (de 3 a 4, sin repetir ni fuga).
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let i = 0; i < 300; i++) {
      const o = CONSTRUIR[tipo](rng, banco);
      if (!o) continue;
      const pool = pozo(rng, o);
      if (pool.length < 3) continue;
      const subc = elegirSinFuga(o.correcta, pool);
      if (!subc) continue;
      o.errores = subc; o._datos = Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos);
      if (CON_TABLA.includes(tipo)) o.datos = datosDeTabla(o);
      return o;
    }
    throw new Error(`${ID}: no se pudo construir un problema de ${tipo}`);
  }

  return { ID, UNIDAD, VARS, crear, construir, CONSTRUIR, TIPOS_POR_IDEA, NIVEL, IDEA_DE, pozo, elegirSinFuga,
    N, Y, O, X, SI, SII, ev, txt, fx, letrasDe, apariciones, filas, columna, clase, cuantasV, VF, lista, LECTURAS, PROPS, SEM };
});
