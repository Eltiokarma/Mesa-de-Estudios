/*
 * Generador: configuración electrónica, lugar en la tabla, iones y vida media, hasta Z = 86.
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['configuracion-ubicacion']) y en Node (require). No usa ningún motor: el de
 * plantillas/atomo-y-tabla/ (Z = 1 a 36) no se toca; aquí se siguen sus mismas convenciones.
 *
 * Tipos de pregunta (campo _datos.tipo):
 *   ubicar        Z de 37 a 86 (bloques p y d, sin lantánidos ni Nb, Ru, Rh, Pd, Pt): periodo y grupo (1 a 18 y A/B).
 *   familia       cuatro o cinco pares de números atómicos: ¿cuál par es de la misma familia (grupo)?
 *   cation        configuración abreviada de un catión (de transición o del bloque p).
 *   anion         configuración abreviada de un anión (Br⁻, I⁻, Se²⁻, Te²⁻, At⁻).
 *   desapareados  electrones desapareados de un ion o de un átomo (con Hund).
 *   anomala       configuración abreviada de Cr, Cu, Mo, Ag o Au, o de V o Ni (vecinos que NO son anómalos).
 *   cuanticos     (n; ℓ; mₗ; mₛ) del último electrón de un átomo neutro con Z de 37 a 86.
 *   contar        cuántos electrones de un átomo neutro tienen ℓ = 0, 1 o 2.
 *   particulas    neutrones y electrones de un ion con su número de masa A.
 *   atomo-ion     electrones y configuración de un ion del cuerpo (Na⁺, K⁺, Mg²⁺, Ca²⁺, Li⁺, Cl⁻) frente al átomo.
 *   vida-media    subtipo 'queda' (masa que queda tras t = n vidas medias), 'tiempo' (tiempo para que quede
 *                 m₀/2ⁿ, o para que se desintegre el 75 %, 87,5 % o 93,75 %) y 'lectura' (vida media a partir
 *                 de tres mediciones de la actividad: al inicio, a t₁ y a t₂).
 *
 * Convenciones (las mismas que plantillas/atomo-y-tabla/motor.js):
 *  - Llenado por la regla de Möller: 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s (n + ℓ y, a igual n + ℓ, n).
 *  - Configuraciones anómalas declaradas: solo Cr, Cu, Mo, Ag y Au (un electrón del s de afuera pasa al d:
 *    Cr [Ar] 4s1 3d5, Cu [Ar] 4s1 3d10, Mo [Kr] 5s1 4d5, Ag [Kr] 5s1 4d10, Au [Xe] 6s1 4f14 5d10). El Pd NO
 *    se usa. Tampoco se usan, en preguntas de configuración, Nb, Ru, Rh, Pd y Pt (su configuración real no es la
 *    de Möller ni la de la tabla de anómalas) ni los lantánidos (Z = 57 a 71), en ningún tipo. El W sigue la regla
 *    ([Xe] 6s2 4f14 5d4, que es también su configuración real).
 *  - Se escribe en el orden de llenado, también en los iones: "[Ar] 4s2 3d6", "[Xe] 6s1 4f14 5d10". La abreviada
 *    usa el gas noble más grande con MENOS electrones que la especie (I⁻: [Kr] 5s2 4d10 5p6, igual al Xe).
 *  - Cationes: salen primero los electrones de mayor n y, a igual n, los de mayor ℓ (5p antes que 5s; 4s antes
 *    que 3d). Aniones: los electrones entran siguiendo el orden de Möller. V⁺, Co⁺ y Ni⁺ no se usan ni se
 *    calculan (configDe lanza un error): aislados, su estado fundamental no sale de esa regla (3d⁴, 3d⁸ y 3d⁹, como
 *    explica la cabecera de plantillas/atomo-y-tabla/motor.js). Sus 2+ y 3+ sí siguen la regla.
 *  - Periodo = mayor n de la configuración. Grupo (1 a 18): bloque s, electrones ns; bloque p, 10 + ns + np;
 *    bloque d, ns + (n − 1)d. Notación A/B de academia: 1, 2 → IA, IIA; 3 a 7 → IIIB a VIIB; 8, 9, 10 → VIIIB;
 *    11, 12 → IB, IIB; 13 a 18 → IIIA a VIIIA. El texto es «periodo 5, grupo 17 (VIIA)».
 *  - Desapareados: en cada subnivel con k = 2ℓ + 1 orbitales y e electrones, min(e, 2k − e) (Hund).
 *  - Números cuánticos del último electrón: el último de la última subcapa escrita (orden de Möller). Las cajas se
 *    llenan de mₗ = −ℓ a +ℓ, primero con mₛ = +1/2 en cada caja y luego con mₛ = −1/2 (se dice en "datos").
 *    Texto «(5; 1; 0; −1/2)».
 *  - Partículas: protones Z, neutrones A − Z, electrones Z − carga. Los A son de isótopos naturales reales.
 *  - Vida media: queda m = m₀/2^(t/T); masas en mg si la muestra es de un hospital, si no en g. No hay masas molares.
 *  - Números con coma decimal y a lo más dos decimales (P.formatear); un distractor que no se escribe exacto con
 *    dos decimales se descarta.
 *  - Respuesta: p.respuesta.valor es un número (desapareados, contar, vida-media) o una clave de texto:
 *    'ub:P:G', 'fam:Za-Zb' (Za < Zb), 'conf:<configuración en texto plano>', 'qn:n:l:ml:+|-',
 *    'part:<neutrones>:<electrones>', 'ion:<electrones>|<configuración completa en texto plano>'.
 *  - Funciones exportadas (las usa papel.json): configuracion(Z, carga) → { texto, abreviada, desapareados };
 *    ubicacion(Z) → { periodo, grupo, grupoAB, bloque }; ultimoElectron(Z, carga) → { n, l, ml, ms };
 *    particulas(Z, A, carga) → { protones, neutrones, electrones }; contarL(Z, l); vidaQueda(m0, T, t) = m0/2^(t/T);
 *    vidaTiempo(T, fracción que queda) = T·log2(1/fracción).
 *
 * Por unidad (18 nov 2026, etapa 4, propuesta de Estructura atómica §9): con { unidad: 'quimica.tabla-periodica' } salen
 * solo ubicar y familia; con { unidad: 'quimica.estructura-atomica' }, el armado propio de esa unidad (generarEA, más
 * abajo), con los tipos de sus ideas 1 (particulas, atomo-ion), 4 (neutro: configuración de un átomo neutro, completa
 * hasta Z = 20 y abreviada después; valencia: electrones del último nivel; anomala; contar), 5 (cation, anion) y 6
 * (desapareados; magnetico: la única diamagnética o paramagnética de cuatro especies, clave 'esp:<Z>:<carga>';
 * cuanticos, sub 'neutro36', 'neutro86' o 'cation', nunca del Cr, el Cu, el Mo, la Ag ni el Au, con texto «(3; 2; −2; −½)»).
 * Ahí: datos en lista (una línea por dato), los colores de la unidad, los códigos QM- de su teoría, explicaciones que
 * empiezan por lo que el alumno hizo bien, un código por alternativa y p.unidadCatalogo. Sus _datos: { tipo, Z, carga }
 * (más l en contar, sub en cuanticos y { busca: 'dia' | 'para', especies: [[Z, carga] × 4] } en magnetico). Sus casos
 * están en casos.json, bloque «estructuraAtomica». Sin unidad (o con otra), todo sigue como antes.
 * FIN DE LA CABECERA: con lo de arriba se recalcula cada caso de casos.json sin leer el código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const FUENTE = 'docs/investigacion/atomo-enlace-ideas-erroneas.md';
  const h = (id, extra, explicacion) => ({ id, ...extra, explicacion, respaldo: 'hipotesis', fuente: FUENTE });
  const FUENTE_VM = 'docs/investigacion/cinetica-ideas-erroneas.md';
  const hv = (id, extra, explicacion) => ({ id, ...extra, explicacion, respaldo: 'hipotesis', fuente: FUENTE_VM });
  const v = P.v;
  const f = x => P.formatear(x, 2);

  // ---------- Elementos ----------
  const SIMBOLOS = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S',
    'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr',
    'Rb', 'Sr', 'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba',
    'La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu', 'Hf', 'Ta', 'W', 'Re', 'Os',
    'Ir', 'Pt', 'Au', 'Hg', 'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn'];
  const NOMBRES = { 3: 'litio', 11: 'sodio', 12: 'magnesio', 17: 'cloro', 19: 'potasio', 20: 'calcio',
    22: 'titanio', 23: 'vanadio', 24: 'cromo', 25: 'manganeso', 26: 'hierro', 27: 'cobalto', 28: 'níquel', 29: 'cobre',
    30: 'zinc', 34: 'selenio', 35: 'bromo', 37: 'rubidio', 38: 'estroncio', 39: 'itrio', 40: 'circonio', 42: 'molibdeno',
    43: 'tecnecio', 47: 'plata', 48: 'cadmio', 49: 'indio', 50: 'estaño', 51: 'antimonio', 52: 'telurio', 53: 'yodo', 54: 'xenón',
    55: 'cesio', 56: 'bario', 72: 'hafnio', 73: 'tantalio', 74: 'tungsteno (wolframio)', 75: 'renio', 76: 'osmio', 77: 'iridio',
    79: 'oro', 80: 'mercurio', 81: 'talio', 82: 'plomo', 83: 'bismuto', 84: 'polonio', 85: 'astato', 86: 'radón' };
  const zDe = s => SIMBOLOS.indexOf(s);
  const ZMAX = 86;
  const GASES_NOBLES = [2, 10, 18, 36, 54, 86];
  const EXCEPCIONES = { 24: 4, 29: 4, 42: 5, 47: 5, 79: 6 };
  const LANTANIDO = Z => Z >= 57 && Z <= 71;
  const SIN_CONFIG = [41, 44, 45, 46, 78];             // su configuración real no es la de la regla
  const conConfig = Z => !LANTANIDO(Z) && !SIN_CONFIG.includes(Z);
  const LETRA = 'spdf';

  // ---------- Configuración ----------
  const ORDEN = (() => {
    const r = [];
    for (let n = 1; n <= 7; n++) for (let l = 0; l < Math.min(n, 4); l++) r.push({ n, l });
    return r.sort((a, b) => (a.n + a.l) - (b.n + b.l) || a.n - b.n);
  })();
  const cap = l => 2 * (2 * l + 1);
  const idx = s => ORDEN.findIndex(o => o.n === s.n && o.l === s.l);
  const ordenar = c => c.filter(s => s.e > 0).sort((a, b) => idx(a) - idx(b));
  const clonar = c => c.map(s => ({ n: s.n, l: s.l, e: s.e }));
  const nom = s => `${s.n}${LETRA[s.l]}`;
  const plano = c => c.map(s => nom(s) + s.e).join(' ');
  const totalE = c => c.reduce((t, s) => t + s.e, 0);

  function moller(e) {
    const r = []; let resto = e;
    for (const o of ORDEN) { if (resto <= 0) break; const k = Math.min(cap(o.l), resto); r.push({ n: o.n, l: o.l, e: k }); resto -= k; }
    if (resto > 0) throw new Error('demasiados electrones');
    return r;
  }
  function neutro(Z, sinExcepcion = false) {
    const c = moller(Z), n = EXCEPCIONES[Z];
    if (n && !sinExcepcion) { c.find(x => x.n === n && x.l === 0).e -= 1; c.find(x => x.n === n - 1 && x.l === 2).e += 1; }
    return ordenar(c);
  }
  function quitarDeAfuera(c, k) {
    const r = clonar(c);
    for (let i = 0; i < k; i++) r.filter(s => s.e > 0).sort((a, b) => b.n - a.n || b.l - a.l)[0].e -= 1;
    return ordenar(r);
  }
  function quitarUltimos(c, k) {
    const r = ordenar(clonar(c));
    for (let i = 0; i < k; i++) r.filter(x => x.e > 0).pop().e -= 1;
    return ordenar(r);
  }
  function agregar(c, k) {
    const r = clonar(c);
    for (let i = 0; i < k; i++) {
      const o = ORDEN.find(x => { const s = r.find(y => y.n === x.n && y.l === x.l); return !s || s.e < cap(x.l); });
      const s = r.find(y => y.n === o.n && y.l === o.l);
      if (s) s.e += 1; else r.push({ n: o.n, l: o.l, e: 1 });
    }
    return ordenar(r);
  }
  function abreviar(c) {
    const e = totalE(c);
    for (const g of GASES_NOBLES.filter(z => z < e).reverse()) {
      const nucleo = moller(g);
      if (!nucleo.every(x => c.some(s => s.n === x.n && s.l === x.l && s.e === x.e))) continue;
      const resto = c.filter(s => !nucleo.some(x => x.n === s.n && x.l === s.l));
      return `[${SIMBOLOS[g]}] ${plano(resto)}`;
    }
    return plano(c);
  }
  const desap = c => c.reduce((t, s) => { const k = 2 * s.l + 1; return t + (s.e <= k ? s.e : 2 * k - s.e); }, 0);
  const desapSinHund = c => c.reduce((t, s) => t + (s.e % 2), 0);
  function configDe(Z, q) {
    if (q === 1 && (Z === 23 || Z === 27 || Z === 28)) throw new Error(`${SIMBOLOS[Z]}+ no se modela: aislado, su estado fundamental no sale de quitar primero un 4s`);
    const base = neutro(Z);
    return q > 0 ? quitarDeAfuera(base, q) : q < 0 ? agregar(base, -q) : base;
  }
  // configuracion(Z, carga) → { texto (completa), abreviada, desapareados, subcapas }
  function configuracion(Z, carga = 0) {
    const c = configDe(Z, carga);
    return { texto: plano(c), abreviada: abreviar(c), desapareados: desap(c), subcapas: c.map(s => ({ ...s, nombre: nom(s) })) };
  }

  // ---------- Ubicación ----------
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  function grupoAB(G) {
    if (G <= 2) return ROM[G] + 'A';
    if (G <= 7) return ROM[G] + 'B';
    if (G <= 10) return 'VIIIB';
    if (G <= 12) return ROM[G - 10] + 'B';
    return ROM[G - 10] + 'A';
  }
  // De la notación A/B (número romano y letra) al grupo 1 a 18. VIIIB se toma como 8.
  function deAB(r, letra) {
    if (letra === 'A') return r <= 2 ? r : r + 10;
    return r === 1 ? 11 : r === 2 ? 12 : r;
  }
  const romanoDe = G => G <= 2 ? G : G <= 7 ? G : G <= 10 ? 8 : G - 10;
  function ubicacion(Z) {
    const c = neutro(Z), periodo = Math.max(...c.map(s => s.n)), ultima = c[c.length - 1], bloque = LETRA[ultima.l];
    const e = (n, l) => (c.find(s => s.n === n && s.l === l) || { e: 0 }).e;
    let grupo;
    if (Z === 2) grupo = 18;
    else if (bloque === 's') grupo = e(periodo, 0);
    else if (bloque === 'p') grupo = 10 + e(periodo, 0) + e(periodo, 1);
    else if (bloque === 'd') grupo = e(periodo, 0) + e(periodo - 1, 2);
    else grupo = 3;
    return { periodo, grupo, grupoAB: grupoAB(grupo), bloque };
  }
  const ELEMENTOS = [];
  for (let Z = 1; Z <= ZMAX; Z++) if (!LANTANIDO(Z)) ELEMENTOS.push({ Z, ...ubicacion(Z) });
  const elem = Z => ELEMENTOS.find(x => x.Z === Z);
  const CAND_UBICAR = ELEMENTOS.filter(x => x.Z > 36 && conConfig(x.Z) && (x.bloque === 'p' || x.bloque === 'd') && x.grupo !== 18);

  // ---------- Números cuánticos ----------
  function cuanticos(s, i) {
    const k = 2 * s.l + 1;
    return i <= k ? { n: s.n, l: s.l, ml: -s.l + i - 1, ms: 0.5 } : { n: s.n, l: s.l, ml: -s.l + i - k - 1, ms: -0.5 };
  }
  function ultimoElectron(Z, carga = 0) {
    const c = configDe(Z, carga), s = c[c.length - 1];
    return { subcapa: nom(s), e: s.e, ...cuanticos(s, s.e) };
  }

  // ---------- Partículas, conteo, vida media ----------
  const particulas = (Z, A, q) => ({ protones: Z, neutrones: A - Z, electrones: Z - q });
  const contarL = (Z, l) => neutro(Z).filter(s => s.l === l).reduce((t, s) => t + s.e, 0);
  const vidaQueda = (m0, T, t) => m0 / 2 ** (t / T);
  const vidaTiempo = (T, fraccionQueda) => T * Math.log2(1 / fraccionQueda);

  // ---------- Textos ----------
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = n => String(n).split('').map(d => SUP[+d]).join('');
  const bonito = t => t.replace(/([spdf])(\d+)/g, (m, l, d) => l + sup(d));
  const esp = (Z, q) => SIMBOLOS[Z] + (q === 0 ? '' : (Math.abs(q) === 1 ? '' : sup(Math.abs(q))) + (q > 0 ? '⁺' : '⁻'));
  const conf = t => ({ clave: 'conf:' + t, texto: bonito(t) });
  const ubTxt = (Pe, G) => ({ clave: `ub:${Pe}:${G}`, texto: `periodo ${Pe}, grupo ${G} (${grupoAB(G)})` });
  const famTxt = (a, b) => { const [x, y] = a < b ? [a, b] : [b, a]; return { clave: `fam:${x}-${y}`, texto: `Z = ${x} y Z = ${y}` }; };
  const msT = ms => (ms > 0 ? '+1/2' : '−1/2');
  const qnTxt = q => ({ clave: `qn:${q.n}:${q.l}:${q.ml}:${q.ms > 0 ? '+' : '-'}`,
    texto: `(${q.n}; ${q.l}; ${q.ml < 0 ? '−' + -q.ml : q.ml > 0 ? '+' + q.ml : 0}; ${msT(q.ms)})` });
  const partTxt = (n, e) => ({ clave: `part:${n}:${e}`, texto: `${n} neutrones y ${e} electrones` });
  const ionTxt = (e, c) => ({ clave: `ion:${e}|${c}`, texto: `${e} electrones; ${bonito(c)}` });
  const corto = x => Number.isFinite(x) && x > 0 && Math.abs(x * 100 - Math.round(x * 100)) < 1e-7;
  const FEM = [47];                                    // «la plata»; los demás nombres usados son masculinos
  const el = Z => (FEM.includes(Z) ? 'la ' : 'el ') + NOMBRES[Z];
  const del_ = Z => (FEM.includes(Z) ? 'de la ' : 'del ') + NOMBRES[Z];
  const nombreDe = Z => NOMBRES[Z] ? del_(Z) : `del elemento de Z = ${Z}`;
  const electrones = k => (k === 1 ? '1 electrón' : `${k} electrones`);
  const cap1 = t => t[0].toUpperCase() + t.slice(1);
  const DATOS_MOLLER = 'Configuraciones en el orden de llenado (regla de Möller), salvo Cr, Cu, Mo, Ag y Au, que son anómalas: un electrón del s de afuera pasa al d; abreviadas con el gas noble anterior.';

  // ---------- Armado ----------
  const TIPOS = ['ubicar', 'ubicar', 'ubicar', 'familia', 'familia', 'cation', 'cation', 'cation', 'anion',
    'desapareados', 'desapareados', 'anomala', 'anomala', 'cuanticos', 'cuanticos', 'contar', 'particulas', 'particulas',
    'atomo-ion', 'vida-media', 'vida-media', 'vida-media'];
  // Qué tipos sirve a cada unidad del catálogo (modelo: plantillas/velocidad-relativa/). Hasta el 17 nov, Materia y
  // energía tomaba de aquí solo la vida media; desde la mesa de revisión (17 nov) tiene su plantilla propia
  // (plantillas/vida-media/, la de su idea 6) y salió de las unidades de esta ficha. Desde el 18 nov (etapa 4, propuesta
  // de Estructura atómica §9): Estructura atómica toma solo los tipos de sus ideas 1, 4, 5 y 6, con su propio armado
  // (generarEA, más abajo: datos en lista, sus colores, sus códigos QM-), y Tabla periódica solo ubicar y familia, con el
  // azar de antes. La vida media ya no es de ninguna unidad de esta ficha: sale solo sin unidad (casos.json no cambia).
  const TIPOS_POR_UNIDAD = {
    'quimica.estructura-atomica': ['particulas', 'atomo-ion', 'neutro', 'valencia', 'anomala', 'contar', 'cation', 'anion', 'desapareados', 'magnetico', 'cuanticos'],
    'quimica.tabla-periodica': ['ubicar', 'familia'],
  };
  function generar(semilla, opciones) {
    const unidad = typeof opciones === 'string' ? opciones : opciones && opciones.unidad;
    if (unidad === EA) return generarEA(semilla);
    const permitidos = TIPOS_POR_UNIDAD[unidad];
    const rng = Azar.crear('configuracion-ubicacion|' + semilla);
    const tipo = rng.elegir(permitidos ? TIPOS.filter(t => permitidos.includes(t)) : TIPOS);
    for (let intento = 0; intento < 500; intento++) {
      const p = CONSTRUIR[tipo](rng, semilla);
      if (p && p.alternativas.length >= 4) return p;
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }
  function cerrar(rng, semilla, o) {
    let alternativas;
    if (o.numero) {
      const errores = o.errores.filter(e => o.ceroVale ? Number.isInteger(e.valor) && e.valor >= 0 : corto(e.valor));
      alternativas = P.armar({ correcta: o.correcta, errores, rng, negativos: !!o.ceroVale, texto: o.texto, unidad: o.unidad || '' });
    } else {
      alternativas = P.armarTexto({ correcta: o.correcta, errores: o.errores, rng });
    }
    return { id: `configuracion-ubicacion#${semilla}`, variables: o.variables, enunciado: o.enunciado, pregunta: o.pregunta,
      datos: o.datos || '', alternativas, solucion: o.solucion,
      respuesta: { valor: o.numero ? o.correcta : o.correcta.clave, unidad: o.unidad || '' }, _datos: o._datos };
  }

  // ---- ubicar ----
  function ubicar(rng, semilla) {
    const cand = CAND_UBICAR;
    const el = rng.elegir(cand), Z = el.Z, c = neutro(Z), ab = abreviar(c), ult = c[c.length - 1];
    const Pe = el.periodo, G = el.grupo, r = romanoDe(G), letra = grupoAB(G).slice(-1);
    const e = (n, l) => (c.find(s => s.n === n && s.l === l) || { e: 0 }).e;
    const errores = [];
    if (r <= 7 && !(letra === 'B' && r < 4)) {
      const sw = ubTxt(r, deAB(Pe, letra));
      errores.push(h('AQ-grupo-periodo-intercambiados', sw, `Intercambiaste grupo y periodo. El periodo es el mayor nivel n (${Pe}); el número del grupo sale de los electrones de valencia (${grupoAB(G)}).`));
    }
    if (el.bloque === 'd') {
      errores.push(h('AQ-periodo-del-ultimo-subnivel', ubTxt(ult.n, G), `Tomaste como periodo el n del último subnivel que se llena (${nom(ult)}). El periodo es el mayor nivel que tiene electrones: ${Pe}s, así que es el periodo ${Pe}.`));
      errores.push(h('AQ-grupo-solo-ultimo-subnivel', ubTxt(Pe, ult.e), `Contaste solo los ${ult.e} electrones del ${nom(ult)}. En el bloque d el grupo es ns + (n − 1)d: ${e(Pe, 0)} + ${ult.e} = ${G}.`));
      errores.push(h('AQ-grupo-solo-s', ubTxt(Pe, e(Pe, 0)), `Contaste solo los electrones del ${Pe}s, como si fuera del bloque s. Termina en d: es un metal de transición y su grupo suma también los electrones d.`));
    } else {
      const sp = e(Pe, 0) + e(Pe, 1);
      errores.push(h('AQ-grupo-solo-ultimo-subnivel', ubTxt(Pe, deAB(ult.e, 'A')), `Contaste solo los ${ult.e} electrones del ${nom(ult)}. Los electrones de valencia del bloque p son los de ${Pe}s más los de ${Pe}p: ${e(Pe, 0)} + ${e(Pe, 1)} = ${sp}.`));
      errores.push(h('AQ-periodo-del-gas-noble', ubTxt(Pe - 1, G), `Tomaste el periodo del gas noble de la abreviatura (${ab.match(/\[(\w+)\]/)[1]}, periodo ${Pe - 1}). Después del gas noble vienen electrones del nivel ${Pe}: el periodo es ${Pe}.`));
      errores.push(h('AQ-grupo-a-sin-diez', ubTxt(Pe, sp), `Contaste bien ${sp} electrones de valencia, pero «${sp}» en la numeración de 1 a 18 es un grupo B (de transición). Termina en p: es el grupo ${ROM[sp]}A, que es el ${10 + sp}.`));
    }
    const variables = { Z: { nombre: 'número atómico', color: 'o' }, per: { nombre: 'periodo', color: 'i' }, gr: { nombre: 'grupo', color: 'h' } };
    const solucion = [
      ['Configuración: ', v('Z', `Z = ${Z}`), ` → ${bonito(ab)}.`],
      ['El mayor nivel con electrones es n = ', v('per', String(Pe)), ': periodo ', v('per', String(Pe)), '.'],
      el.bloque === 'd'
        ? [`Termina en ${bonito(nom(ult) + ult.e)}: bloque d. Grupo = ${Pe}s + ${Pe - 1}d = ${e(Pe, 0)} + ${ult.e} = `, v('gr', `${G} (${grupoAB(G)})`), '.']
        : [`Termina en ${bonito(nom(ult) + ult.e)}: bloque p. Electrones de valencia ${e(Pe, 0)} + ${e(Pe, 1)} = ${e(Pe, 0) + e(Pe, 1)}: grupo `, v('gr', `${grupoAB(G)} (${G})`), '.'],
    ];
    const mismo = e => { const [, pe, g] = e.clave.split(':').map(Number); return pe === Pe && grupoAB(g) === grupoAB(G); };
    return cerrar(rng, semilla, { correcta: ubTxt(Pe, G), errores: errores.filter(e => !mismo(e)), variables, solucion,
      enunciado: ['Un elemento tiene ', v('Z', `número atómico ${Z}`), '.'],
      pregunta: ['¿En qué ', v('per', 'periodo'), ' y en qué ', v('gr', 'grupo'), ' de la tabla periódica está?'],
      datos: DATOS_MOLLER, _datos: { tipo: 'ubicar', Z } });
  }

  // ---- familia ----
  const companero = G => G >= 13 ? G - 10 : G <= 2 ? G + 10 : G <= 7 ? G + 10 : G >= 11 ? G - 10 : null;
  function familia(rng, semilla) {
    const G = rng.elegir([1, 2, 13, 14, 15, 16, 17, 4, 5, 6, 7, 11, 12]);
    const enG = ELEMENTOS.filter(x => x.grupo === G && x.Z > 2);
    const bajos = enG.filter(x => x.periodo <= 4), altos = enG.filter(x => x.Z > 36);
    if (!bajos.length || !altos.length) return null;
    const a = rng.elegir(bajos), b = rng.elegir(altos);
    const errores = [];
    const vecinos = ELEMENTOS.filter(x => x.periodo === b.periodo && x.grupo !== G && Math.abs(x.Z - b.Z) <= 2);
    if (vecinos.length) { const x = rng.elegir(vecinos);
      errores.push(h('AQ-familia-mismo-periodo', famTxt(b.Z, x.Z), `Z = ${Math.min(b.Z, x.Z)} y Z = ${Math.max(b.Z, x.Z)} están en el mismo periodo (${b.periodo}), es decir, en la misma fila. Una familia es una columna: mismo grupo.`)); }
    const G2 = companero(G), otro = G2 && ELEMENTOS.find(x => x.periodo === b.periodo && x.grupo === G2);
    if (otro) errores.push(h('AQ-familia-A-con-B', famTxt(a.Z, otro.Z), `Z = ${a.Z} es del grupo ${grupoAB(G)} y Z = ${otro.Z} del ${grupoAB(G2)}: tienen el mismo número romano, pero uno es A y el otro B. Son familias distintas.`));
    const ocho = elem(a.Z + 8);
    if (ocho && ocho.grupo !== G) errores.push(h('AQ-familia-sumar-ocho', famTxt(a.Z, a.Z + 8), `Sumaste 8 a Z = ${a.Z}, como si todos los periodos tuvieran 8 elementos. Desde el cuarto periodo hay 18 por fila: Z = ${a.Z + 8} es del grupo ${grupoAB(ocho.grupo)}.`));
    const sA = neutro(a.Z).filter(s => s.l === 0).pop().e;
    const mismaS = a.bloque === 'p' ? [] : ELEMENTOS.filter(x => x.Z > 36 && x.grupo !== G && conConfig(x.Z) && x.bloque !== 's' &&
      neutro(x.Z).filter(s => s.l === 0).pop().e === sA);
    if (mismaS.length) { const x = rng.elegir(mismaS);
      errores.push(h('AQ-familia-mismo-ns', famTxt(a.Z, x.Z), `Los dos tienen s${sup(sA)} en su nivel de afuera, pero Z = ${x.Z} tiene además electrones ${x.bloque} que cuentan: es del grupo ${grupoAB(x.grupo)}, no del ${grupoAB(G)}.`)); }
    const correcta = famTxt(a.Z, b.Z);
    const p = cerrar(rng, semilla, { correcta, errores: rng.barajar(errores), variables: { Z: { nombre: 'números atómicos', color: 'o' }, gr: { nombre: 'grupo', color: 'h' } },
      enunciado: ['Se dan varios pares de elementos por su ', v('Z', 'número atómico'), '.'],
      pregunta: ['¿Cuál par pertenece a la misma familia (el mismo ', v('gr', 'grupo'), ')?'],
      datos: DATOS_MOLLER,
      solucion: [
        [v('Z', `Z = ${a.Z}`), ` → ${bonito(abreviar(neutro(a.Z)))}: periodo ${a.periodo}, grupo `, v('gr', grupoAB(G)), '.'],
        [v('Z', `Z = ${b.Z}`), ` → ${bonito(abreviar(neutro(b.Z)))}: periodo ${b.periodo}, grupo `, v('gr', grupoAB(G)), '.'],
        ['Mismo grupo y distinto periodo: son de la misma familia. Una familia es una columna de la tabla, no una fila.'],
      ], _datos: { tipo: 'familia', pares: [] } });
    p._datos.pares = p.alternativas.map(x => x.valor.slice(4).split('-').map(Number));
    return p;
  }

  // ---- cation ----
  const CATIONES = [['Ti', 2], ['V', 3], ['Cr', 3], ['Cr', 2], ['Mn', 2], ['Fe', 2], ['Fe', 3], ['Co', 2], ['Co', 3], ['Ni', 2],
    ['Cu', 1], ['Cu', 2], ['Zn', 2], ['Mo', 3], ['Ag', 1], ['Cd', 2], ['Sn', 2], ['Sn', 4], ['Sb', 3], ['Au', 1], ['Au', 3],
    ['Hg', 2], ['Tl', 1], ['Pb', 2], ['Pb', 4], ['Bi', 3]];
  function erroresCation(Z, q) {
    const base = neutro(Z), out = [], ult = base[base.length - 1];
    const explUltimos = ult.l === 1 && q > ult.e
      ? `Después de los ${nom(ult)} quitaste ${electrones(q - ult.e)} del d; los siguientes en salir son los del s de mayor n.`
      : `Quitaste ${q === 1 ? 'el electrón que entró' : 'los electrones que entraron'} al final (${q === 1 ? 'el' : 'los'} del ${nom(ult)}). Al formar un catión salen primero los de mayor n: los del nivel de afuera, aunque se hayan llenado antes.`;
    out.push(h('AQ-ion-quita-ultimos-llenados', conf(abreviar(quitarUltimos(base, q))), explUltimos));
    out.push(h('AQ-ion-config-del-atomo', conf(abreviar(base)), `Esa es la configuración del átomo neutro. El ion ${esp(Z, q)} tiene ${electrones(q)} menos.`));
    if (q > 1) out.push(h('AQ-ion-quita-uno-de-s', conf(abreviar(quitarUltimos(quitarDeAfuera(base, 1), q - 1))), 'Quitaste un electrón del nivel de afuera y los demás de los últimos en llenarse. Todos salen primero del nivel de mayor n, hasta vaciarlo.'));
    if (EXCEPCIONES[Z]) out.push(h('AQ-ignora-anomalia', conf(abreviar(quitarDeAfuera(neutro(Z, true), q))), `Partiste de la configuración sin la anomalía. ${cap1(el(Z))} tiene un solo electrón en el s de afuera (${bonito(abreviar(base))}); de ahí se quitan los electrones.`));
    const afuera = Math.max(...base.map(x => x.n)), pA = base.find(x => x.n === afuera && x.l === 1);
    if (pA) {
      const r = clonar(base), sA = r.find(x => x.n === afuera && x.l === 0), pr = r.find(x => x.n === afuera && x.l === 1);
      const deS = Math.min(q, sA.e); sA.e -= deS; pr.e -= q - deS;
      if (pr.e >= 0) out.push(h('AQ-ion-quita-s-antes-que-p', conf(abreviar(ordenar(r))), `Quitaste primero los del ${afuera}s, como en los metales de transición. Dentro del mismo nivel salen primero los de mayor ℓ: los ${afuera}p antes que los ${afuera}s.`));
    }
    out.push(h('AQ-ion-suma-carga', conf(abreviar(agregar(base, q))), `Agregaste ${electrones(q)}. La carga positiva quiere decir que el ion PERDIÓ electrones.`));
    if (q > 1) out.push(h('AQ-ion-quita-solo-uno', conf(abreviar(quitarDeAfuera(base, 1))), `Quitaste un solo electrón. La carga ${q}+ dice que salen ${q}.`));
    return out;
  }
  function cation(rng, semilla) {
    const [s, q] = rng.elegir(CATIONES), Z = zDe(s), c = configDe(Z, q), base = neutro(Z);
    const variables = { Z: { nombre: 'número atómico', color: 'o' }, q: { nombre: 'carga', color: 'h' }, c: { nombre: 'configuración', color: 'd' } };
    const afuera = Math.max(...base.map(x => x.n));
    return cerrar(rng, semilla, { correcta: conf(abreviar(c)), errores: erroresCation(Z, q), variables,
      enunciado: [`El ion ${esp(Z, q)} viene ${nombreDe(Z)} (`, v('Z', `Z = ${Z}`), ') y tiene carga ', v('q', `${q}+`), '.'],
      pregunta: ['¿Cuál es su ', v('c', 'configuración electrónica'), '?'], datos: DATOS_MOLLER,
      solucion: [
        ['Átomo neutro: ', v('Z', `Z = ${Z}`), ` → ${bonito(abreviar(base))}${EXCEPCIONES[Z] ? ' (configuración anómala: un electrón del s pasó al d)' : ''}.`],
        ['Carga ', v('q', `${q}+`), `: ${q === 1 ? 'sale 1 electrón' : `salen ${q} electrones`}, primero del nivel de mayor n (n = ${afuera}) y, dentro de él, del subnivel de mayor ℓ.`],
        [`${esp(Z, q)}: `, v('c', bonito(abreviar(c))), '.'],
      ], _datos: { tipo: 'cation', Z, carga: q } });
  }

  // ---- anion ----
  const ANIONES = [['Br', -1], ['I', -1], ['Se', -2], ['Te', -2], ['At', -1]];
  function anion(rng, semilla) {
    const [s, q] = rng.elegir(ANIONES), Z = zDe(s), k = -q, base = neutro(Z), c = configDe(Z, q);
    const ult = base[base.length - 1];
    const nueva = clonar(base); nueva.push({ n: ult.n + 1, l: 0, e: k });
    const errores = [
      h('AQ-ion-config-del-atomo', conf(abreviar(base)), `Esa es la configuración del átomo neutro. El ion ${esp(Z, q)} ganó ${electrones(k)}.`),
      h('AQ-anion-quita', conf(abreviar(quitarDeAfuera(base, k))), `Quitaste electrones. La carga negativa quiere decir que el ion GANÓ electrones.`),
      h('AQ-anion-capa-nueva', conf(abreviar(ordenar(nueva))), `Pusiste ${k === 1 ? 'el electrón nuevo' : 'los electrones nuevos'} en el ${ult.n + 1}s. Todavía hay lugar en el ${nom(ult)}: los electrones entran ahí hasta completarlo.`),
    ];
    if (k > 1) errores.push(h('AQ-anion-agrega-solo-uno', conf(abreviar(agregar(base, 1))), `Agregaste un solo electrón. La carga ${k}− dice que entran ${k}.`));
    const variables = { Z: { nombre: 'número atómico', color: 'o' }, q: { nombre: 'carga', color: 'h' }, c: { nombre: 'configuración', color: 'd' } };
    const gas = SIMBOLOS[Z + k];
    return cerrar(rng, semilla, { correcta: conf(abreviar(c)), errores, variables,
      enunciado: [`El ion ${esp(Z, q)} viene ${nombreDe(Z)} (`, v('Z', `Z = ${Z}`), ') y tiene carga ', v('q', `${k}−`), '.'],
      pregunta: ['¿Cuál es su ', v('c', 'configuración electrónica'), '?'], datos: DATOS_MOLLER,
      solucion: [
        ['Átomo neutro: ', v('Z', `Z = ${Z}`), ` → ${bonito(abreviar(base))}.`],
        ['Carga ', v('q', `${k}−`), `: ${k === 1 ? 'entra 1 electrón' : `entran ${k} electrones`} al ${nom(ult)}, que queda lleno.`],
        [`${esp(Z, q)}: `, v('c', bonito(abreviar(c))), `, con ${Z + k} electrones, igual que el ${gas}.`],
      ], _datos: { tipo: 'anion', Z, carga: q } });
  }

  // ---- desapareados ----
  // Sin W (su configuración real coincide con la regla, pero varios libros la dan anómala) ni Mn, Tc, Re y Sb
  // neutros (d⁵ s² y p³: los errores coinciden con la respuesta y no salen 4 alternativas).
  const ESPECIES_D = [...CATIONES, ['Cr', 0], ['Cu', 0], ['Mo', 0], ['Ag', 0], ['Au', 0], ['Fe', 0], ['Co', 0],
    ['Os', 0], ['Ir', 0], ['Te', 0], ['I', 0], ['Se', -2], ['I', -1]];
  function desapareados(rng, semilla) {
    const [s, q] = rng.elegir(ESPECIES_D), Z = zDe(s), base = neutro(Z), c = configDe(Z, q), correcta = desap(c);
    const errores = [];
    if (q === 0 && EXCEPCIONES[Z]) errores.push(h('AQ-desap-olvida-s', { valor: correcta - 1 }, `Contaste solo el d y olvidaste el s¹, que también tiene un electrón solo.`));
    errores.push(h('AQ-desap-sin-hund', { valor: desapSinHund(c) }, 'Apareaste los electrones antes de ocupar todas las cajas. Por la regla de Hund, cada orbital del subnivel recibe primero un electrón; recién después se aparean.'));
    if (q > 0) {
      errores.push(h('AQ-ion-quita-ultimos-llenados', { valor: desap(quitarUltimos(base, q)) }, `Quitaste ${q === 1 ? 'el electrón que entró' : 'los electrones que entraron'} al final. En un catión salen primero los del nivel de mayor n; con la configuración bien hecha cambian los desapareados.`));
      errores.push(h('AQ-ion-config-del-atomo', { valor: desap(base) }, `Contaste los desapareados del átomo neutro. El ion ${esp(Z, q)} perdió ${electrones(q)}.`));
    }
    if (q < 0) errores.push(h('AQ-ion-config-del-atomo', { valor: desap(base) }, `Contaste los desapareados del átomo neutro. El ion ${esp(Z, q)} ganó ${electrones(-q)}.`));
    if (EXCEPCIONES[Z]) errores.push(h('AQ-ignora-anomalia', { valor: desap(quitarDeAfuera(neutro(Z, true), Math.max(q, 0))) }, `No aplicaste la anomalía ${del_(Z)}: un electrón del s pasa al d (${bonito(abreviar(base))}).`));
    const ab = abreviar(c);
    const ref = c[c.length - 1];   // el último subnivel escrito
    errores.push(h('AQ-desap-cuenta-electrones', { valor: ref.e }, `Contaste todos los electrones del ${nom(ref)}. Desapareados son solo los que están solos en su caja.`));
    errores.push(h('AQ-desap-mitad-electrones', { valor: Math.floor(ref.e / 2) }, `Dividiste los electrones del ${nom(ref)} entre dos: eso cuenta los pares (orbitales llenos), no los electrones que quedan solos.`));
    errores.push(h('AQ-desap-cuenta-orbitales', { valor: 2 * ref.l + 1 }, `Contaste los orbitales (las cajas) del ${nom(ref)}, no los electrones que están solos en ellas.`));
    const resto = ab.startsWith('[') ? ab.replace(/^\[\w+\] /, '').split(' ') : ab.split(' ');
    const valencia = resto.reduce((t, x) => t + Number(x.replace(/^\d[spdf]/, '')), 0);
    errores.push(h('AQ-desap-total-valencia', { valor: valencia }, `Contaste todos los electrones que van después del gas noble (${bonito(resto.join(' '))}). Desapareados son solo los que quedan solos en su caja.`));
    const variables = { Z: { nombre: 'número atómico', color: 'o' }, q: { nombre: 'carga', color: 'h' }, d: { nombre: 'desapareados', color: 'd' } };
    const detalle = c.filter(x => x.e < cap(x.l)).map(x => `${bonito(nom(x) + x.e)} en ${2 * x.l + 1} caja${x.l ? 's' : ''} → ${desap([x])}`).join('; ');
    return cerrar(rng, semilla, { numero: true, ceroVale: true, correcta, errores, texto: x => String(x), variables,
      enunciado: q === 0 ? [`Un átomo de ${NOMBRES[Z]} (`, v('Z', `Z = ${Z}`), ') está en su estado fundamental.']
        : [`El ion ${esp(Z, q)} (`, v('Z', `Z = ${Z}`), ', carga ', v('q', q > 0 ? `${q}+` : `${-q}−`), ') está en su estado fundamental.'],
      pregunta: ['¿Cuántos ', v('d', 'electrones desapareados'), ' tiene?'], datos: DATOS_MOLLER,
      solucion: [
        [`Configuración: ${bonito(ab)}.`],
        [detalle ? `Subniveles incompletos (Hund, una flecha por caja antes de aparear): ${detalle}.` : 'Todos los subniveles están llenos: cada caja tiene dos flechas.'],
        ['Total: ', v('d', `${correcta} desapareado${correcta === 1 ? '' : 's'}`), correcta === 0 ? ' (diamagnético).' : '.'],
      ], _datos: { tipo: 'desapareados', Z, carga: q } });
  }

  // ---- anomala ----
  // Las cinco anómalas declaradas y dos vecinos que NO lo son (V junto al Cr, Ni junto al Cu): en estos, la trampa es extender la anomalía.
  const ANOMALA_Z = [24, 29, 42, 47, 79, 23, 28];
  function anomala(rng, semilla) {
    const Z = rng.elegir(ANOMALA_Z), c = neutro(Z), sin = neutro(Z, true), es = !!EXCEPCIONES[Z];
    const n = Math.max(...c.map(x => x.n));
    const mismoN = x => abreviar(x).replace(new RegExp(`${n - 1}d`), `${n}d`);
    const d = c.find(x => x.l === 2 && x.n === n - 1);
    const mover = (x, k) => { const y = clonar(x); y.find(t => t.l === 0 && t.n === n).e -= k; y.find(t => t.l === 2 && t.n === n - 1).e += k; return ordenar(y); };
    const errores = [];
    if (es) {
      errores.push(h('AQ-ignora-anomalia', conf(abreviar(sin)), `Seguiste la regla de llenado sin la anomalía. En ${el(Z)} un electrón del ${n}s pasa al ${n - 1}d: así el d queda ${d.e === 5 ? 'semilleno' : 'lleno'}.`));
      errores.push(h('AQ-d-mismo-n', conf(mismoN(c)), `Escribiste el subnivel d con el mismo n que el s. El d que se llena junto al ${n}s es el ${n - 1}d (n − 1).`));
      errores.push(h('AQ-d-mismo-n', conf(mismoN(sin)), `Escribiste el subnivel d con el mismo n que el s y sin la anomalía. El d que va con el ${n}s es el ${n - 1}d, y en ${el(Z)} un electrón del s pasa al d.`));
      if (d.e === 5) errores.push(h('AQ-anomalia-dos-electrones', conf(abreviar(mover(c, 1))), `Pasaste los dos electrones del ${n}s al d. Pasa uno solo: con él, el d queda semilleno (cinco cajas con una flecha cada una).`));
    } else {
      if (d.e < 10) errores.push(h('AQ-generaliza-anomalia', conf(abreviar(mover(c, 1))), `Extendiste la anomalía del cromo y del cobre ${FEM.includes(Z) ? 'a la' : 'al'} ${NOMBRES[Z]}. No la tiene: su configuración sigue la regla de llenado.`));
      if (d.e < 9) errores.push(h('AQ-generaliza-anomalia', conf(abreviar(mover(c, 2))), `Pasaste los dos electrones del ${n}s al d, como si ${el(Z)} fuera anómalo. No lo es: sigue la regla de llenado.`));
      errores.push(h('AQ-d-mismo-n', conf(mismoN(c)), `Escribiste el subnivel d con el mismo n que el s. El d que se llena junto al ${n}s es el ${n - 1}d (n − 1).`));
    }
    const variables = { Z: { nombre: 'número atómico', color: 'o' }, c: { nombre: 'configuración', color: 'd' } };
    return cerrar(rng, semilla, { correcta: conf(abreviar(c)), errores, variables,
      enunciado: [`Se estudia ${el(Z)} (`, v('Z', `Z = ${Z}`), ') en su estado fundamental.'],
      pregunta: ['¿Cuál es su ', v('c', 'configuración electrónica'), '?'],
      datos: DATOS_MOLLER,
      solucion: es ? [
        [`Por la regla de llenado saldría ${bonito(abreviar(sin))}.`],
        [`${cap1(el(Z))} es una de las configuraciones anómalas que se piden: un electrón del ${n}s pasa al ${n - 1}d, que queda ${d.e === 5 ? 'semilleno (d⁵)' : 'lleno (d¹⁰)'}.`],
        ['Configuración: ', v('c', bonito(abreviar(c))), `, con ${electrones(desap(c))} desapareado${desap(c) === 1 ? '' : 's'}.`],
      ] : [
        [`${cap1(el(Z))} no está entre las anómalas (Cr, Cu, Mo, Ag, Au): sigue la regla de llenado.`],
        [`El ${n}s se llena antes que el ${n - 1}d; ningún electrón cambia de subnivel.`],
        ['Configuración: ', v('c', bonito(abreviar(c))), `, con ${electrones(desap(c))} desapareado${desap(c) === 1 ? '' : 's'}.`],
      ], _datos: { tipo: 'anomala', Z } });
  }

  // ---- cuanticos ----
  function cuanticosSinHund(s) { const i = s.e; return { n: s.n, l: s.l, ml: -s.l + Math.floor((i - 1) / 2), ms: i % 2 ? 0.5 : -0.5 }; }
  function cuanticosP(rng, semilla) {
    const el = rng.elegir(ELEMENTOS.filter(x => x.Z > 36 && conConfig(x.Z) && x.bloque !== 's'));
    const Z = el.Z, c = neutro(Z), s = c[c.length - 1], q = cuanticos(s, s.e);
    const errores = [];
    if (s.n !== el.periodo) errores.push(h('AQ-cuanticos-n-del-periodo', qnTxt({ ...q, n: el.periodo }), `Pusiste n = ${el.periodo}, el periodo. El último electrón está en el ${nom(s)}: su n es ${s.n}.`));
    errores.push(h('AQ-cuanticos-ml-desde-cero', qnTxt({ ...q, ml: q.ml + s.l }), `Numeraste las cajas desde mₗ = 0. Las cajas de un subnivel ${LETRA[s.l]} van de mₗ = −${s.l} a +${s.l}.`));
    errores.push(h('AQ-cuanticos-ms-al-reves', qnTxt({ ...q, ms: -q.ms }), `Con la convención dada, ${q.ms > 0 ? 'ese electrón entra solo en su caja: flecha hacia arriba, mₛ = +1/2' : 'ese electrón se aparea con otro que ya estaba: flecha hacia abajo, mₛ = −1/2'}.`));
    const sh = cuanticosSinHund(s);
    errores.push(h('AQ-cuanticos-sin-hund', qnTxt(sh), 'Llenaste cada caja con dos flechas antes de pasar a la siguiente. Por la regla de Hund, primero va una flecha en cada caja.'));
    errores.push(h('AQ-cuanticos-l-desde-uno', qnTxt({ ...q, l: q.l + 1 }), `Le diste a ℓ el valor ${q.l + 1}, contando s = 1, p = 2, d = 3. Es s = 0, p = 1, d = 2, f = 3: para el ${nom(s)}, ℓ = ${s.l}.`));
    const variables = { Z: { nombre: 'número atómico', color: 'o' }, s: { nombre: 'último subnivel', color: 'i' }, q: { nombre: 'números cuánticos', color: 'd' } };
    const k = 2 * s.l + 1;
    return cerrar(rng, semilla, { correcta: qnTxt(q), errores: rng.barajar(errores), variables,
      enunciado: ['Un átomo neutro tiene ', v('Z', `Z = ${Z}`), '.'],
      pregunta: ['¿Cuáles son los ', v('q', 'números cuánticos (n; ℓ; mₗ; mₛ)'), ' de su último electrón?'],
      datos: DATOS_MOLLER + ' Se usa la configuración real, con su anomalía. El último electrón es el último que entra según el orden de llenado (electrón diferencial). En cada subnivel, las cajas se llenan de mₗ = −ℓ a mₗ = +ℓ: primero una flecha hacia arriba (mₛ = +1/2) en cada caja y luego las flechas hacia abajo (mₛ = −1/2).',
      solucion: [
        ['Configuración: ', v('Z', `Z = ${Z}`), ` → ${bonito(abreviar(c))}. El último subnivel escrito es el `, v('s', bonito(nom(s) + s.e)), '.'],
        [`n = ${s.n} y ℓ = ${s.l} (${LETRA[s.l]}). Hay ${k} caja${k > 1 ? 's' : ''}, de mₗ = −${s.l} a +${s.l}; el electrón número ${s.e} ${s.e <= k ? `es una flecha hacia arriba en la caja ${s.e}` : `es una flecha hacia abajo en la caja ${s.e - k}`}.`],
        ['Último electrón: ', v('q', qnTxt(q).texto), '.'],
      ], _datos: { tipo: 'cuanticos', Z } });
  }

  // ---- contar ----
  function contar(rng, semilla) {
    const el = rng.elegir(ELEMENTOS.filter(x => x.Z > 36 && conConfig(x.Z)));
    const Z = el.Z, l = rng.elegir([0, 1, 2]), c = neutro(Z), correcta = contarL(Z, l);
    const conL = c.filter(s => s.l === l);
    const errores = [
      h('AQ-contar-subniveles', { valor: conL.length }, `Contaste cuántos subniveles ${LETRA[l]} hay, no cuántos electrones tienen.`),
      h('AQ-contar-solo-ultimo-nivel', { valor: conL.length ? conL[conL.length - 1].e : 0 }, `Contaste solo los electrones del último subnivel ${LETRA[l]}. La pregunta pide todos los electrones con ℓ = ${l}, de todos los niveles.`),
      h('AQ-contar-orbitales', { valor: conL.length * (2 * l + 1) }, `Contaste orbitales (cajas), no electrones. Cada orbital lleno tiene dos electrones.`),
    ];
    if (l >= 1) errores.push(h('AQ-l-confunde-subnivel', { valor: contarL(Z, l - 1) }, `Contaste los electrones ${LETRA[l - 1]}, como si ℓ = ${l} fuera el subnivel ${LETRA[l - 1]}. ℓ = 0 es s, ℓ = 1 es p, ℓ = 2 es d.`));
    if (l <= 1) errores.push(h('AQ-l-confunde-subnivel', { valor: contarL(Z, l + 1) }, `Contaste los electrones ${LETRA[l + 1]}. ℓ = 0 es s, ℓ = 1 es p, ℓ = 2 es d.`));
    if (EXCEPCIONES[Z]) errores.push(h('AQ-ignora-anomalia', { valor: neutro(Z, true).filter(s => s.l === l).reduce((t, s) => t + s.e, 0) }, `No aplicaste la anomalía ${del_(Z)}: un electrón del s pasa al d.`));
    const variables = { Z: { nombre: 'número atómico', color: 'o' }, l: { nombre: 'número cuántico ℓ', color: 'i' }, k: { nombre: 'electrones', color: 'd' } };
    return cerrar(rng, semilla, { numero: true, ceroVale: true, correcta, errores, texto: x => String(x), variables,
      enunciado: [NOMBRES[Z] ? `Un átomo neutro de ${NOMBRES[Z]} tiene ` : 'Un átomo neutro tiene ', v('Z', `Z = ${Z}`), '.'],
      pregunta: ['¿Cuántos ', v('k', 'electrones'), ' tienen número cuántico secundario ', v('l', `ℓ = ${l}`), '?'],
      datos: DATOS_MOLLER,
      solucion: [
        ['Configuración completa: ', `${bonito(plano(c))}.`],
        [v('l', `ℓ = ${l}`), ` son los subniveles ${LETRA[l]}: ${conL.map(s => bonito(nom(s) + s.e)).join(' + ') || 'ninguno'}.`],
        ['Suma: ', v('k', `${correcta} electrones`), '.'],
      ], _datos: { tipo: 'contar', Z, l } });
  }

  // ---- particulas ----
  const NUCLIDOS = [[35, 79, -1], [35, 81, -1], [37, 85, 1], [38, 88, 2], [47, 107, 1], [47, 109, 1], [48, 114, 2], [50, 120, 2],
    [50, 118, 4], [52, 128, -2], [52, 130, -2], [53, 127, -1], [55, 133, 1], [56, 138, 2], [56, 137, 2], [79, 197, 1], [79, 197, 3],
    [80, 202, 2], [82, 208, 2], [82, 206, 4], [34, 80, -2], [34, 78, -2]];
  function particulasP(rng, semilla) {
    const [Z, A, q] = rng.elegir(NUCLIDOS), pt = particulas(Z, A, q), n = pt.neutrones, e = pt.electrones;
    const errores = [
      h('AQ-neutrones-resta-carga', partTxt(A - Z - q, e), `Restaste la carga a los neutrones. La carga solo cambia los electrones; los neutrones son A − Z = ${A} − ${Z}.`),
      h('AQ-electrones-signo', partTxt(n, Z + q), q > 0 ? `Sumaste la carga a los electrones. Un catión ${q}+ perdió ${q} ${q > 1 ? 'electrones' : 'electrón'}: tiene ${Z} − ${q}.` : `Restaste electrones. Un anión ${-q}− ganó ${-q} ${q < -1 ? 'electrones' : 'electrón'}: tiene ${Z} + ${-q}.`),
      h('AQ-electrones-ignora-carga', partTxt(n, Z), `Diste los electrones del átomo neutro (Z = ${Z}). El ion tiene carga: ${q > 0 ? 'perdió' : 'ganó'} electrones.`),
      h('AQ-neutrones-menos-electrones', partTxt(A - e, e), `Para los neutrones restaste los electrones (A − e). Los neutrones son A menos los PROTONES: A − Z.`),
    ];
    // Cuatro colores para cuatro variables: la carga va sin color.
    const variables = { A: { nombre: 'número de masa', color: 'i' }, Z: { nombre: 'número atómico', color: 'o' }, n: { nombre: 'neutrones', color: 'd' }, e: { nombre: 'electrones', color: 'h' } };
    const qt = q > 0 ? `${q}+` : `${-q}−`;
    return cerrar(rng, semilla, { correcta: partTxt(n, e), errores, variables,
      enunciado: [`El ion ${sup(A)}${esp(Z, q)} tiene `, v('A', `A = ${A}`), ', ', v('Z', `Z = ${Z}`), ` y carga ${qt}.`],
      pregunta: ['¿Cuántos ', v('n', 'neutrones'), ' y cuántos ', v('e', 'electrones'), ' tiene?'],
      solucion: [
        [v('n', 'Neutrones'), ': ', v('A', String(A)), ' − ', v('Z', String(Z)), ' = ', v('n', String(n)), '. La carga no cambia el núcleo.'],
        [v('e', 'Electrones'), ': ', v('Z', String(Z)), `${q > 0 ? ' − ' : ' + '}${Math.abs(q)} = `, v('e', String(e)), q > 0 ? ' (un catión perdió electrones).' : ' (un anión ganó electrones).'],
      ], _datos: { tipo: 'particulas', Z, A, carga: q } });
  }

  // ---- atomo-ion ----
  const IONES_CUERPO = [
    [11, 1, 'El suero de rehidratación oral repone iones sodio'], [19, 1, 'El plátano aporta iones potasio'],
    [12, 2, 'Algunas aguas minerales traen iones magnesio'], [20, 2, 'La leche aporta iones calcio'],
    [3, 1, 'Algunos medicamentos contienen iones litio'], [17, -1, 'La sal de mesa aporta iones cloruro']];
  function atomoIon(rng, semilla) {
    const [Z, q, ctx] = rng.elegir(IONES_CUERPO), e = Z - q;
    const cIon = plano(configDe(Z, q)), cAt = plano(neutro(Z)), cRev = plano(neutro(Z + q));
    const errores = [
      h('AQ-ion-como-atomo', ionTxt(Z, cAt), `Describiste el átomo neutro de ${NOMBRES[Z]}, no su ion. El ion ${esp(Z, q)} ${q > 0 ? 'perdió' : 'ganó'} ${Math.abs(q)} ${Math.abs(q) > 1 ? 'electrones' : 'electrón'}.`),
      h('AQ-electrones-signo', ionTxt(Z + q, cRev), q > 0 ? `Sumaste la carga. Un ion con carga ${q}+ tiene ${q} ${q > 1 ? 'electrones' : 'electrón'} MENOS que el átomo.` : `Restaste la carga. Un ion con carga ${-q}− tiene ${-q} ${q < -1 ? 'electrones' : 'electrón'} MÁS que el átomo.`),
      h('AQ-ion-config-sin-actualizar', ionTxt(e, cAt), `Contaste bien ${e} electrones, pero dejaste la configuración del átomo, que tiene ${Z}. La configuración debe sumar ${e}.`),
      h('AQ-ion-electrones-sin-actualizar', ionTxt(Z, cIon), `La configuración es la del ion, pero suma ${e}, no ${Z}: el número de electrones tiene que coincidir con ella.`),
    ];
    const variables = { Z: { nombre: 'número atómico', color: 'o' }, q: { nombre: 'carga', color: 'h' }, e: { nombre: 'electrones del ion', color: 'd' } };
    const qt = `${Math.abs(q)}${q > 0 ? '+' : '−'}`;
    return cerrar(rng, semilla, { correcta: ionTxt(e, cIon), errores, variables,
      enunciado: [`${ctx}, ${esp(Z, q)}. El ${NOMBRES[Z]} tiene `, v('Z', `Z = ${Z}`), ' y el ion tiene carga ', v('q', qt), '.'],
      pregunta: ['¿Cuántos ', v('e', 'electrones'), ' tiene el ion y cuál es su configuración?'],
      datos: 'Configuración completa, en el orden de llenado.',
      solucion: [
        [`Átomo de ${NOMBRES[Z]}: `, v('Z', `${Z} electrones`), `, ${bonito(cAt)}.`],
        ['El ion tiene carga ', v('q', qt), `: ${q > 0 ? 'perdió' : 'ganó'} ${Math.abs(q)} ${Math.abs(q) > 1 ? 'electrones' : 'electrón'} ${q > 0 ? 'del' : 'en el'} nivel de afuera.`],
        [`${esp(Z, q)}: `, v('e', `${e} electrones`), `, ${bonito(cIon)}. El ion y el átomo tienen los mismos ${Z} protones, pero no son lo mismo.`],
      ], _datos: { tipo: 'atomo-ion', Z, carga: q } });
  }

  // ---- vida media ----
  const UNIDADES_T = ['horas', 'días', 'años'];
  // Datos de la vida media (docs/plan-calidad.md §3, punto 13): la definición y la fórmula general, nunca la cuenta hecha.
  const DATOS_VIDA = ['Vida media: tiempo en que se desintegra la mitad de lo que hay',
    'Tras n vidas medias queda m₀ / 2ⁿ, con m₀ la cantidad inicial', 'n = tiempo transcurrido ÷ vida media'];
  function vidaMediaP(rng, semilla) {
    const sub = rng.elegir(['queda', 'tiempo', 'lectura']);
    const u = rng.elegir(UNIDADES_T), T = rng.elegir([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30]);
    const variables = { m0: { nombre: 'masa inicial', color: 'o' }, T: { nombre: 'vida media', color: 'i' }, t: { nombre: 'tiempo', color: 'h' }, m: { nombre: 'lo que queda', color: 'd' } };
    const ctx = rng.elegir(['Un laboratorio guarda una muestra de un isótopo radiactivo', 'Un hospital recibe una muestra de un radioisótopo', 'Una fuente radiactiva de un equipo de medición contiene un isótopo']);
    const mu = ctx.startsWith('Un hospital') ? 'mg' : 'g';   // en el hospital, dosis en miligramos
    if (sub === 'queda') {
      const m0 = rng.elegir([40, 48, 64, 80, 96, 120, 160, 200, 240, 320, 400, 480, 640]), n = rng.entero(2, 5), t = n * T, m = m0 / 2 ** n;
      if (!corto(m)) return null;
      const errores = [
        hv('AQ-vm-divide-entre-2n', { valor: m0 / (2 * n) }, `Bien contar ${n} vidas medias. Pero cada una divide entre 2 otra vez: se divide entre 2^${n} = ${2 ** n}, no entre 2 × ${n}. Así queda ${f(m0 / (2 * n))} ${mu}.`),
        hv('AQ-vm-desintegrada', { valor: m0 - m }, `Bien contar las vidas medias. Pero ${f(m0 - m)} ${mu} es la masa que se desintegró; lo que queda es ${f(m0)} − ${f(m0 - m)}.`),
        hv('AQ-vm-una-vida-de-mas', { valor: m0 / 2 ** (n + 1) }, `Bien dividir entre 2 cada vida media. Pero contaste una de más: en ${f(t)} ${u} caben ${f(t)} ÷ ${T} = ${n}. Así queda ${f(m0 / 2 ** (n + 1))} ${mu}.`),
        hv('AQ-vm-una-vida-de-menos', { valor: m0 / 2 ** (n - 1) }, `Bien dividir entre 2 cada vida media. Pero contaste una de menos: en ${f(t)} ${u} caben ${f(t)} ÷ ${T} = ${n}. Así queda ${f(m0 / 2 ** (n - 1))} ${mu}.`),
      ];
      return cerrar(rng, semilla, { numero: true, correcta: m, errores, unidad: mu, variables,
        enunciado: [`${ctx}: hay `, v('m0', `${f(m0)} ${mu}`), ' y su vida media es de ', v('T', `${T} ${u}`), '.'],
        pregunta: ['¿Qué masa del isótopo ', v('m', 'queda sin desintegrar'), ' después de ', v('t', `${f(t)} ${u}`), '?'],
        solucion: [
          ['Vidas medias que pasan: ', v('t', f(t)), ' ÷ ', v('T', String(T)), ` = ${n}.`],
          [`Cada vida media queda la mitad: `, v('m0', f(m0)), ` → ${Array.from({ length: n }, (x, i) => f(m0 / 2 ** (i + 1))).join(' → ')} ${mu}.`],
          ['Queda ', v('m', `${f(m)} ${mu}`), ` (${f(m0)} ÷ ${2 ** n}).`],
        ], datos: DATOS_VIDA, _datos: { tipo: 'vida-media', sub, m0, T, t, unidad: u } });
    }
    if (sub === 'tiempo') {
      const porcentaje = rng.moneda(), n = porcentaje ? rng.entero(2, 4) : rng.entero(2, 5);
      const m0 = rng.elegir([64, 80, 96, 160, 320, 480, 640]), m = m0 / 2 ** n, correcta = n * T;
      if (!corto(m)) return null;
      const pct = 100 * (1 - 1 / 2 ** n);
      const errores = [
        hv('AQ-vm-lineal', { valor: 2 * T * (1 - 1 / 2 ** n) }, `Bien ver que la muestra se desintegra con el tiempo. Pero no siempre la misma cantidad: en cada vida media se va la mitad de lo que queda. Así salen ${f(2 * T * (1 - 1 / 2 ** n))} ${u}.`),
        hv('AQ-vm-multiplica-fraccion', { valor: T * 2 ** n }, `Bien usar la vida media. Pero que quede 1/${2 ** n} es partir por la mitad ${n} veces: ${n} vidas medias, no ${2 ** n}. Así salen ${f(T * 2 ** n)} ${u}.`),
        hv('AQ-vm-una-vida-de-mas', { valor: (n + 1) * T }, `Bien multiplicar por la vida media. Pero contaste una de más: ${porcentaje ? `de 100 % a ${f(100 - pct)} %` : `de ${f(m0)} a ${f(m)}`} hay ${n} mitades.`),
        hv('AQ-vm-una-vida-de-menos', { valor: (n - 1) * T }, `Bien multiplicar por la vida media. Pero contaste una de menos: ${porcentaje ? `de 100 % a ${f(100 - pct)} %` : `de ${f(m0)} a ${f(m)}`} hay ${n} mitades.`),
      ];
      const pregunta = porcentaje
        ? ['¿Cuánto ', v('t', 'tiempo'), ' debe pasar para que se haya desintegrado el ', v('pd', `${f(pct)} %`), ' de la muestra?']
        : ['¿Cuánto ', v('t', 'tiempo'), ' debe pasar para que queden ', v('m', `${f(m)} ${mu}`), '?'];
      // Con porcentaje no se da la masa: el color naranja pasa al porcentaje desintegrado.
      const vars = porcentaje ? { pd: { nombre: 'porcentaje desintegrado', color: 'o' }, T: variables.T, t: variables.t, m: { nombre: 'porcentaje que queda', color: 'd' } } : variables;
      return cerrar(rng, semilla, { numero: true, correcta, errores, unidad: u, variables: vars,
        enunciado: porcentaje ? [`${ctx}, cuya vida media es de `, v('T', `${T} ${u}`), '.'] : [`${ctx}: hay `, v('m0', `${f(m0)} ${mu}`), ' y su vida media es de ', v('T', `${T} ${u}`), '.'],
        pregunta,
        solucion: [
          porcentaje ? ['Si se desintegró el ', v('pd', `${f(pct)} %`), ' queda el ', v('m', `${f(100 - pct)} %`), `: 1/${2 ** n} de la muestra.`]
            : ['Queda ', v('m', `${f(m)} ${mu}`), ' de ', v('m0', `${f(m0)} ${mu}`), `: 1/${2 ** n} de la muestra.`],
          [`1/${2 ** n} = (1/2)^${n}: la muestra se partió por la mitad ${n} veces.`],
          ['Tiempo: ', `${n} × `, v('T', String(T)), ' = ', v('t', `${f(correcta)} ${u}`), '.'],
        ], datos: DATOS_VIDA, _datos: { tipo: 'vida-media', sub, m0, T, n, porcentaje, unidad: u } });
    }
    // lectura: tres mediciones de la actividad
    const k1 = rng.entero(2, 3), k2 = rng.entero(1, 3), base = rng.elegir([5, 10, 15, 20, 25, 40]);
    const A0 = base * 2 ** (k1 + k2), A1 = base * 2 ** k2, A2 = base, t1 = k1 * T, t2 = (k1 + k2) * T;
    const errores = [
      hv('AQ-vm-lee-tiempo-sin-mitad', { valor: t1 }, `Bien leer la primera medición. Pero en ${f(t1)} ${u} la actividad no bajó a la mitad: bajó de ${A0} a ${A1}, a la ${A0 / A1 === 4 ? 'cuarta' : 'octava'} parte.`),
      hv('AQ-vm-divide-entre-fraccion', { valor: t1 / 2 ** k1 }, `Bien ver que quedó 1/${2 ** k1}. Pero la actividad se partió por la mitad ${k1} veces: ${f(t1)} se divide entre ${k1}, no entre ${2 ** k1}.`),
      hv('AQ-vm-intervalo', { valor: t2 - t1 }, `Bien usar las dos mediciones. Pero de ${A1} a ${A2} la actividad bajó a 1/${2 ** k2}: en ${f(t2)} − ${f(t1)} ${u} hay ${k2} mitades, no una.`),
      hv('AQ-vm-mitad-del-tiempo', { valor: t2 / 2 }, `Bien buscar una mitad. Pero la vida media es el tiempo en que la actividad baja a la mitad, no la mitad del tiempo total: ${f(t2 / 2)} ${u}.`),
    ];
    const varsL = { m0: { nombre: 'actividad inicial', color: 'o' }, T: variables.T, t: variables.t, m: { nombre: 'actividad medida', color: 'd' } };
    return cerrar(rng, semilla, { numero: true, correcta: T, errores, unidad: u, variables: varsL,
      enunciado: [`${ctx}. Un detector mide su actividad: al empezar, `, v('m0', `${A0} desintegraciones por minuto`), '; a los ', v('t', `${f(t1)} ${u}`), ', ', v('m', String(A1)), '; y a los ', v('t', `${f(t2)} ${u}`), ', ', v('m', String(A2)), '.'],
      pregunta: ['¿Cuál es la ', v('T', 'vida media'), ' del isótopo?'],
      solucion: [
        ['De ', v('m0', String(A0)), ' a ', v('m', String(A1)), ` la actividad se dividió entre ${2 ** k1} = 2^${k1}: pasaron ${k1} vidas medias.`],
        [v('T', 'Vida media'), ' = ', v('t', f(t1)), ` ÷ ${k1} = `, v('T', `${f(T)} ${u}`), '.'],
        ['Comprobación: de ', v('m', String(A1)), ' a ', v('m', String(A2)), ` hay ${k2} mitad${k2 > 1 ? 'es' : ''} en ${f(t2 - t1)} ${u} = ${k2} × ${f(T)}.`],
      ], datos: DATOS_VIDA, _datos: { tipo: 'vida-media', sub, A0, A1, A2, t1, t2, unidad: u } });
  }

  // ======================================================================================================================
  // Estructura atómica (quimica.estructura-atomica; etapa 4, propuesta §9, aprobada el 18 nov). La práctica de esta unidad
  // sigue a su teoría (contenido/teoria/quimica/estructura-atomica.js): solo los tipos de las ideas 1, 4, 5 y 6, con un
  // color fijo por magnitud (COLOR_EA, copia de `colores` de la teoría; lo compara colores.test.js), datos en lista (una
  // línea por dato: el orden de llenado, lo que cabe, la regla de las anómalas, el gas noble de la abreviada, la
  // convención de mₗ y mₛ), los códigos QM- de la teoría (docs/investigacion/atomo-enlace-ideas-erroneas.md, «Estructura
  // atómica (18 nov)») y explicaciones que empiezan por lo que el alumno hizo bien. Los números cuánticos salen también
  // con Z ≤ 36 y en cationes (San Marcos 2027-I), pero nunca de Cr, Cu, Mo, Ag ni Au, ni de sus iones (el solucionario
  // de San Marcos 2026-I tomó el 4s como último electrón del cromo). El nitrógeno no sale como «N» (N son los neutrones):
  // va por su nombre. Sin ubicar, familia ni vida media (Tabla periódica y Materia y energía). Cada problema trae
  // unidadCatalogo, para la cola de repaso. Las mismas cuentas de arriba (Möller, cationes, Hund, último electrón).
  // ======================================================================================================================
  const EA = 'quimica.estructura-atomica';
  const COLOR_EA = { protones: 'o', neutrones: 'i', electrones: 'f', carga: 'h', orbitales: 'i' };
  const vaEA = (nombre, mag) => ({ nombre, mag, color: COLOR_EA[mag] });
  const VEA = { Z: vaEA('número atómico', 'protones'), q: vaEA('carga', 'carga'), e: vaEA('electrones', 'electrones'),
    c: vaEA('configuración electrónica', 'electrones'), d: vaEA('electrones desapareados', 'electrones'), N: vaEA('neutrones', 'neutrones') };
  const usaEA = (...ks) => Object.fromEntries(ks.map(k => [k, VEA[k]]));
  const qa = (id, extra, explicacion) => ({ id, ...extra, explicacion, respaldo: 'hipotesis', fuente: FUENTE });
  const NOMBRE_EA = ['', 'hidrógeno', 'helio', 'litio', 'berilio', 'boro', 'carbono', 'nitrógeno', 'oxígeno', 'flúor', 'neón', 'sodio',
    'magnesio', 'aluminio', 'silicio', 'fósforo', 'azufre', 'cloro', 'argón', 'potasio', 'calcio', 'escandio', 'titanio', 'vanadio',
    'cromo', 'manganeso', 'hierro', 'cobalto', 'níquel', 'cobre', 'cinc', 'galio', 'germanio', 'arsénico', 'selenio', 'bromo', 'kriptón',
    'rubidio', 'estroncio', 'itrio', 'circonio', 'niobio', 'molibdeno', 'tecnecio', 'rutenio', 'rodio', 'paladio', 'plata', 'cadmio',
    'indio', 'estaño', 'antimonio', 'telurio', 'yodo', 'xenón', 'cesio', 'bario'];
  Object.assign(NOMBRE_EA, { 72: 'hafnio', 73: 'tantalio', 74: 'tungsteno', 75: 'renio', 76: 'osmio', 77: 'iridio', 78: 'platino', 79: 'oro',
    80: 'mercurio', 81: 'talio', 82: 'plomo', 83: 'bismuto', 84: 'polonio', 85: 'astato', 86: 'radón' });
  const NomEA = z => NOMBRE_EA[z][0].toUpperCase() + NOMBRE_EA[z].slice(1);
  const ANOMALOS_EA = Object.keys(EXCEPCIONES).map(Number);
  const signoQ = q => (q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0');
  const qTxtEA = q => (q > 0 ? `${q}+` : `${-q}−`);
  const art = Z => (Z === 47 ? 'la' : 'el');
  const confEA = c => { const t = abreviar(c); return { clave: 'conf:' + t, texto: bonito(t) }; };
  const confCompleta = c => ({ clave: 'conf:' + plano(c), texto: bonito(plano(c)) });
  const tieneF = c => c.some(s => s.l === 3);
  // ---- Datos de la unidad: una línea por dato (las mismas palabras de la teoría) ----
  const DEA = {
    orden: e => `Orden de llenado: ${(e <= 36 ? '1s 2s 2p 3s 3p 4s 3d 4p' : e <= 54 ? '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p' : '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p')}`,
    capacidad: f => `Caben: 2 en un s, 6 en un p, 10 en un d${f ? ', 14 en un f' : ''}`,
    anomalia: e => (e <= 36 ? 'Cromo y cobre: un electrón del 4s pasa al 3d' : e <= 54 ? 'Cromo, cobre, molibdeno y plata: un electrón del s de afuera pasa al d'
      : 'Cromo, cobre, molibdeno, plata y oro: un electrón del s de afuera pasa al d'),
    gas: g => `[${SIMBOLOS[g]}]: los ${g} electrones del ${NOMBRE_EA[g]}`,
    orbitales: f => `Orbitales: 1 en un s, 3 en un p, 5 en un d${f ? ', 7 en un f' : ''}`,
    carga: 'carga = Z − e⁻',
    masa: 'A = Z + N',
    nota: 'Número de arriba a la izquierda: A; arriba a la derecha: la carga',
    letras: 'ℓ: s es 0, p es 1, d es 2, f es 3',
    valencia: 'Último nivel (capa de valencia): el de mayor n',
    conv1: 'Convención: las cajas van de mₗ = −ℓ (izquierda) a +ℓ (derecha)',
    conv2: 'Convención: primero una ↑ (mₛ = +½) en cada caja; después las ↓ (mₛ = −½)',
    magnetico: 'Paramagnética: con electrones desapareados; un imán la atrae. Diamagnética: sin ellos',
    // Correcciones del 18 nov (auditoría A2): la salida del catión y Hund, las herramientas de las ideas 5 y 6, como el
    // orden de llenado en la 4. Las mismas palabras que DC en la teoría.
    cation: 'Catión: salen primero los de mayor n; a igual n, los de mayor ℓ',
    hund: 'Hund: una flecha en cada caja vacía antes de aparear',
  };
  // Un gas abreviado que se lee en el problema (enunciado, alternativas o solución) lleva su línea en «Datos»
  // (auditoría A3): se agrega al final si falta. Así la solución de los desapareados, que abrevia, también la trae.
  const planoEA = x => (Array.isArray(x) ? x.map(planoEA).join(' ') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
  function conGasesEA(datos, ...partes) {
    const leido = planoEA(partes), out = datos.slice();
    for (const m of new Set(leido.match(/\[(He|Ne|Ar|Kr|Xe)\]/g) || [])) {
      const g = gasDe(m);
      if (g && !out.some(l => l.startsWith(`${m}:`))) out.push(DEA.gas(g));
    }
    return out;
  }
  const gasDe = t => { const m = /^\[(\w+)\]/.exec(t); return m ? zDe(m[1]) : 0; };
  // Datos de configuración de una especie con e electrones: orden, lo que cabe y, si la respuesta va abreviada, su gas.
  const datosConf = (e, c, extra = []) => {
    const g = gasDe(abreviar(c));
    return [DEA.orden(e), DEA.capacidad(tieneF(c) || e > 56), ...(g ? [DEA.gas(g)] : []), ...extra];
  };
  function cerrarEA(rng, semilla, o) {
    let alternativas;
    if (o.numero) {
      // Cada distractor muestra el valor que produce su error: si la explicación no lo dice, se agrega al final.
      const conValor = x => (/Así salen? \d+\.$/.test(x.explicacion) ? x
        : { ...x, explicacion: `${x.explicacion} Así ${x.valor === 1 ? 'sale' : 'salen'} ${x.valor}.` });
      const errores = o.errores.filter(x => Number.isInteger(x.valor) && x.valor >= 0 && x.valor !== o.correcta &&
        (o.correcta === 0 ? x.valor <= 6 : P.enEscala(Math.max(x.valor, 0.5), o.correcta, x.id))).map(conValor);
      alternativas = P.armar({ correcta: o.correcta, errores, rng, negativos: true, texto: x => String(x) });
    } else {
      alternativas = P.armarTexto({ correcta: o.correcta, errores: o.errores.filter(x => x.clave !== o.correcta.clave), rng });
    }
    const ids = alternativas.filter(a => a.error).map(a => a.error.id);
    if (new Set(ids).size !== ids.length) return null;   // un código por alternativa: nunca dos con el mismo error
    return { id: `configuracion-ubicacion#${semilla}`, unidadCatalogo: EA, variables: o.variables, enunciado: o.enunciado, pregunta: o.pregunta,
      datos: conGasesEA(o.datos, o.enunciado, o.pregunta, o.solucion, alternativas.map(a => a.texto)), alternativas, solucion: o.solucion, ...(o.convenciones ? { convenciones: o.convenciones } : {}),
      respuesta: { valor: o.numero ? o.correcta : o.correcta.clave, unidad: '' }, _datos: o._datos };
  }

  // ---- particulas (idea 1): neutrones y electrones de un ion con su A ----
  const NUCLIDOS_EA = [...NUCLIDOS, [8, 16, -2], [11, 23, 1], [12, 24, 2], [13, 27, 3], [16, 32, -2], [17, 37, -1], [19, 39, 1], [20, 40, 2],
    [26, 56, 3], [26, 56, 2], [9, 19, -1], [29, 63, 2], [30, 65, 2], [15, 31, -3], [24, 52, 3]];
  function eaParticulas(rng, semilla) {
    const [Z, A, q] = rng.elegir(NUCLIDOS_EA), n = A - Z, e = Z - q;
    const errores = [
      qa('QM-CARGA-N', partTxt(A - Z - q, e), `Bien los ${e} electrones. Pero la carga es de los electrones: no se resta en el núcleo. Los neutrones son A − Z = ${A} − ${Z}.`),
      qa('QM-CARGA-SIGNO', partTxt(n, Z + q), `Bien los ${n} neutrones. Pero la carga va al revés: ${q > 0 ? `un catión ${qTxtEA(q)} perdió ${q}` : `un anión ${qTxtEA(q)} ganó ${-q}`}, así que tiene ${Z} ${q > 0 ? '−' : '+'} ${Math.abs(q)} electrones.`),
      qa('QM-CARGA-E', partTxt(n, Z), `Bien los ${n} neutrones. Pero ${Z} electrones tendría el átomo neutro; el ion ${q > 0 ? 'perdió' : 'ganó'} ${electrones(Math.abs(q))}.`),
      qa('QM-CARGA-A', partTxt(A - e, e), `Bien los ${e} electrones. Pero para los neutrones restaste los electrones (A − e⁻): se restan los protones, A − Z.`),
    ];
    return cerrarEA(rng, semilla, { correcta: partTxt(n, e), errores, variables: usaEA('Z', 'N', 'e', 'q'),
      enunciado: [`El ion ${sup(A)}${esp(Z, q)} tiene `, v('Z', `Z = ${Z}`), ' y carga ', v('q', qTxtEA(q)), '.'],
      pregunta: ['¿Cuántos ', v('N', 'neutrones'), ' y cuántos ', v('e', 'electrones'), ' tiene?'],
      datos: [DEA.masa, DEA.carga, DEA.nota],
      solucion: [
        [v('N', 'N'), ` = A − `, v('Z', 'Z'), ` = ${A} − ${Z} = `, v('N', `${n} neutrones`), '. La carga no toca el núcleo.'],
        [v('e', 'e⁻'), ' = ', v('Z', 'Z'), ' − carga = ', `${Z} − (`, v('q', signoQ(q)), ') = ', v('e', `${e} electrones`), '.'],
      ], _datos: { tipo: 'particulas', Z, A, carga: q } });
  }

  // ---- atomo-ion (idea 1): electrones y configuración completa de un ion del cuerpo ----
  function eaAtomoIon(rng, semilla) {
    const [Z, q, ctx] = rng.elegir(IONES_CUERPO), e = Z - q;
    const cIon = plano(configDe(Z, q)), cAt = plano(neutro(Z)), cRev = plano(neutro(Z + q));
    const errores = [
      qa('QM-CARGA-E', ionTxt(Z, cAt), `Bien escrita la configuración del átomo de ${NOMBRE_EA[Z]}. Pero el ion ${q > 0 ? 'perdió' : 'ganó'} ${electrones(Math.abs(q))}.`),
      qa('QM-CARGA-SIGNO', ionTxt(Z + q, cRev), `Bien usar la carga. Pero al revés: con carga positiva faltan electrones; con negativa, sobran.`),
      qa('QM-CUENTA', ionTxt(e, cAt), `Bien contar ${e} electrones. Pero la configuración es la del átomo y suma ${Z}: tiene que sumar ${e}.`),
    ];
    return cerrarEA(rng, semilla, { correcta: ionTxt(e, cIon), errores, variables: usaEA('Z', 'q', 'e', 'c'),
      enunciado: [`${ctx}, ${esp(Z, q)}. El ${NOMBRE_EA[Z]} tiene `, v('Z', `Z = ${Z}`), ' y el ion tiene carga ', v('q', qTxtEA(q)), '.'],
      pregunta: ['¿Cuántos ', v('e', 'electrones'), ' tiene el ion y cuál es su ', v('c', 'configuración'), '?'],
      datos: [DEA.carga, DEA.orden(20), DEA.capacidad(false)],
      solucion: [
        [`El ion: `, v('e', 'e⁻'), ` = ${Z} − (`, v('q', signoQ(q)), ') = ', v('e', `${e} electrones`), '.'],
        [`Se reparten en el orden de llenado: `, v('c', bonito(cIon)), '. Tiene los mismos protones que el átomo, pero no es lo mismo.'],
      ], _datos: { tipo: 'atomo-ion', Z, carga: q } });
  }

  // ---- neutro (idea 4): configuración de un átomo neutro ----
  const NEUTROS_EA = [5, 6, 8, 9, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 25, 26, 27, 28, 30, 31, 32, 33, 34, 35, 37, 38, 39, 40, 43, 48, 49, 50, 51, 52, 53,
    55, 56, 74, 80, 81, 82, 83];
  const porPisosEA = e => { const o = []; let r = e; for (let n = 1; n <= 7 && r > 0; n++) for (let l = 0; l < Math.min(n, 4) && r > 0; l++) { const k = Math.min(cap(l), r); o.push({ n, l, e: k }); r -= k; } return o; };
  const textoDe = (c, completa) => (completa ? confCompleta(c) : confEA(c));
  function eaNeutro(rng, semilla) {
    const Z = rng.elegir(NEUTROS_EA), c = neutro(Z), completa = Z <= 20, txt = x => textoDe(x, completa);
    const tope = c.length > 2 ? ordenar([...clonar(c.slice(0, -2)), { ...c[c.length - 2], e: c[c.length - 2].e + c[c.length - 1].e }]) : null;
    const errores = [
      qa('QM-PISO-ANTES', txt(porPisosEA(Z)), 'Bien llenar subnivel por subnivel. Pero no se llena por pisos: se sigue el orden de llenado de los datos (por eso el 4s va antes que el 3d).'),
      qa('QM-CUENTA', txt(moller(Z + rng.elegir([-1, 1]))), `Bien el orden de llenado. Pero esa configuración no suma ${Z} electrones, los del átomo neutro.`),
      ...(tope && totalE(tope) === Z ? [qa('QM-TOPE', txt(tope), 'Bien el orden y la cuenta total. Pero un subnivel no pasa su tope: lo que cabe en cada uno está en los datos.')] : []),
    ];
    if (c.length >= 2 && c[c.length - 1].e < cap(c[c.length - 1].l)) {
      const r = clonar(c); r[r.length - 2].e -= 1; r[r.length - 1].e += 1;
      errores.push(qa('QM-PASILLO-NUEVO', txt(ordenar(r)), `Bien el total de ${Z} electrones. Pero pasaste al ${nom(c[c.length - 1])} antes de llenar el ${nom(c[c.length - 2])}: cada subnivel se llena antes de empezar el siguiente.`));
    }
    if (Z > 48 && Z <= 54) {
      const r = clonar(c), d = r.find(s => s.n === 4 && s.l === 2), p = r.find(s => s.n === 5 && s.l === 1);
      if (d && p) { const k = 6 - p.e; d.e -= k; p.e = 6; errores.push(qa('QM-5P-ANTES', txt(ordenar(r)), 'Bien llenar el nivel 5. Pero el 4d va antes que el 5p: se llena primero, hasta 10.')); }
    }
    const datos = completa ? [DEA.orden(Z), DEA.capacidad(false)] : datosConf(Z, c);
    return cerrarEA(rng, semilla, { correcta: txt(c), errores, variables: usaEA('Z', 'c'),
      enunciado: [`Un átomo neutro de ${NOMBRE_EA[Z]} tiene `, v('Z', `Z = ${Z}`), '.'],
      pregunta: ['¿Cuál es su ', v('c', completa ? 'configuración electrónica' : 'configuración abreviada'), '?'], datos,
      solucion: [
        [`Neutro: ${Z} electrones, en el orden de llenado y sin pasar el tope de ningún subnivel.`],
        [completa ? '' : `${bonito(plano(c))}, que se abrevia con el gas noble de adentro.`].filter(Boolean),
        ['Configuración: ', v('c', txt(c).texto), '.'],
      ].filter(l => l.length), _datos: { tipo: 'neutro', Z } });
  }

  // ---- valencia (idea 4): electrones del último nivel ----
  const VALENCIA_EA = [11, 12, 13, 15, 16, 17, 19, 20, 31, 32, 33, 34, 35, 49, 50, 51, 52, 53, 81, 82, 83];
  function eaValencia(rng, semilla) {
    const Z = rng.elegir(VALENCIA_EA), c = neutro(Z), n = Math.max(...c.map(s => s.n)), val = c.filter(s => s.n === n).reduce((t, s) => t + s.e, 0);
    const conD = val + c.filter(s => s.n === n - 1 && s.l === 2).reduce((t, s) => t + s.e, 0), ult = c[c.length - 1];
    const errores = [
      qa('QM-VALENCIA-D', { valor: conD }, `Bien la configuración. Pero el ${n - 1}d es del nivel ${n - 1}: no es el último. Así salen ${conD}.`),
      qa('QM-VALENCIA-SUB', { valor: ult.e }, `Bien mirar el final de la configuración. Pero el nivel ${n} tiene también su ${n}s: se suman. Así salen ${ult.e}.`),
      qa('QM-VALENCIA-N', { valor: n }, `Bien hallar el último nivel: el ${n}. Pero piden cuántos electrones tiene, no su número.`),
      qa('QM-OCHO-POR-NIVEL', { valor: val === 8 ? 2 : 8 }, `Bien buscar el último nivel. Pero no siempre tiene 8: cuenta sus electrones.`),
      qa('QM-VALENCIA-TODO', { valor: Z }, `Bien la configuración. Pero ${Z} son todos los electrones del átomo; piden solo los del último nivel.`),
    ];
    return cerrarEA(rng, semilla, { numero: true, correcta: val, errores, variables: usaEA('Z', 'e'),
      enunciado: [`Un átomo neutro de ${NOMBRE_EA[Z]} tiene `, v('Z', `Z = ${Z}`), '.'],
      pregunta: ['¿Cuántos ', v('e', 'electrones'), ' tiene en su último nivel?'],
      datos: [DEA.orden(Z), DEA.capacidad(tieneF(c)), DEA.valencia],
      solucion: [[`Configuración: ${bonito(abreviar(c))}. El último nivel es el n = ${n}.`],
        [`Se suman sus subniveles: ${c.filter(s => s.n === n).map(s => bonito(nom(s) + s.e)).join(' + ')} → `, v('e', `${val} electrones`), '.']],
      _datos: { tipo: 'valencia', Z } });
  }

  // ---- anomala (idea 4): Cr, Cu, Mo, Ag y Au, y los vecinos V y Ni, que no lo son ----
  function eaAnomala(rng, semilla) {
    const Z = rng.elegir(ANOMALA_Z), c = neutro(Z), sin = neutro(Z, true), es = !!EXCEPCIONES[Z];
    const n = Math.max(...c.map(x => x.n)), d = c.find(x => x.l === 2 && x.n === n - 1);
    const mismoN = x => { const t = abreviar(x).replace(new RegExp(`${n - 1}d`), `${n}d`); return { clave: 'conf:' + t, texto: bonito(t) }; };
    const mover = (x, k) => { const y = clonar(x); y.find(s => s.l === 0 && s.n === n).e -= k; y.find(s => s.l === 2 && s.n === n - 1).e += k; return ordenar(y); };
    const errores = es ? [
      qa('QM-ANOMALIA', confEA(sin), `Bien el orden de llenado. Pero ${art(Z)} ${NOMBRE_EA[Z]} es una de las excepciones: un electrón del ${n}s pasa al ${n - 1}d, que queda ${d.e === 5 ? 'semilleno' : 'lleno'}.`),
      qa('QM-D-MISMO-N', mismoN(c), `Bien la excepción. Pero el d que va junto al ${n}s es el ${n - 1}d (n − 1), no el ${n}d.`),
      qa('QM-TODO-3D', confEA(mover(c, 1)), d.e === 5 ? `Bien mover electrones al d. Pero pasa uno solo: el ${n}s se queda con uno y el d, semilleno.`
        : `Bien mover electrones al d. Pero pasa uno solo: el ${n}s se queda con uno, y un d no admite más de 10.`),
    ] : [
      qa('QM-ANOMALIA-EXTIENDE', confEA(mover(c, 1)), `Bien recordar la excepción del cromo y del cobre. Pero el ${NOMBRE_EA[Z]} no está entre ellos: sigue la regla de llenado.`),
      qa('QM-D-MISMO-N', mismoN(c), `Bien el orden de llenado. Pero el d que va junto al ${n}s es el ${n - 1}d (n − 1), no el ${n}d.`),
      ...(d.e < 9 ? [qa('QM-TODO-3D', confEA(mover(c, 2)), `Bien pensar en el d. Pero ningún electrón del ${n}s pasa al d en el ${NOMBRE_EA[Z]}: no es una excepción.`)] : []),
    ];
    const g = gasDe(abreviar(c));
    return cerrarEA(rng, semilla, { correcta: confEA(c), errores, variables: usaEA('Z', 'c'),
      enunciado: [`Un átomo neutro de ${NOMBRE_EA[Z]} tiene `, v('Z', `Z = ${Z}`), '.'],
      pregunta: ['¿Cuál es su ', v('c', 'configuración abreviada'), '?'],
      datos: [DEA.orden(Z), DEA.capacidad(tieneF(c)), DEA.anomalia(Z), DEA.gas(g)],
      solucion: es ? [
        [`Por el orden de llenado saldría ${bonito(abreviar(sin))}.`],
        [`${art(Z) === 'la' ? 'La' : 'El'} ${NOMBRE_EA[Z]} es una excepción: un electrón del ${n}s pasa al ${n - 1}d, que queda ${d.e === 5 ? 'semilleno (d⁵)' : 'lleno (d¹⁰)'}.`],
        ['Configuración: ', v('c', bonito(abreviar(c))), '.'],
      ] : [
        [`El ${NOMBRE_EA[Z]} no está entre las excepciones de los datos: sigue el orden de llenado.`],
        [`El ${n}s se llena antes que el ${n - 1}d; ningún electrón cambia de subnivel.`],
        ['Configuración: ', v('c', bonito(abreviar(c))), '.'],
      ], _datos: { tipo: 'anomala', Z } });
  }

  // ---- contar (idea 4): electrones con un ℓ dado ----
  function eaContar(rng, semilla) {
    const el = rng.elegir(ELEMENTOS.filter(x => x.Z > 10 && conConfig(x.Z))), Z = el.Z, c = neutro(Z);
    const ls = [0, 1, 2, ...(tieneF(c) ? [3] : [])].filter(l => c.some(s => s.l === l));
    const l = rng.elegir(ls), correcta = contarL(Z, l), conL = c.filter(s => s.l === l);
    const vecino = l === 3 || (l >= 1 && rng.moneda()) ? l - 1 : l + 1;
    const errores = [
      qa('QM-SOLO-ULTIMO', { valor: conL[conL.length - 1].e }, `Bien hallar el último subnivel ${LETRA[l]}. Pero piden todos los electrones con ℓ = ${l}, de todos los niveles. Así salen ${conL[conL.length - 1].e}.`),
      qa('QM-ORBITAL-ELECTRON', { valor: conL.reduce((t, s) => t + Math.min(s.e, 2 * s.l + 1), 0) }, `Bien juntar los subniveles ${LETRA[l]}. Pero contaste cajas ocupadas, no electrones: en cada caja llena hay dos.`),
      qa('QM-L-DESDE-UNO', { valor: contarL(Z, vecino) }, `Bien sumar subniveles de todos los niveles. Pero ℓ = ${l} es la letra ${LETRA[l]}: s es 0, p es 1, d es 2. Así salen los ${LETRA[vecino]}: ${contarL(Z, vecino)}.`),
      ...(EXCEPCIONES[Z] ? [qa('QM-ANOMALIA', { valor: neutro(Z, true).filter(s => s.l === l).reduce((t, s) => t + s.e, 0) }, `Bien la suma por subniveles. Pero ${art(Z)} ${NOMBRE_EA[Z]} es una excepción: un electrón del s de afuera pasa al d.`)] : []),
    ];
    return cerrarEA(rng, semilla, { numero: true, correcta, errores, variables: usaEA('Z', 'e'),
      enunciado: [`Un átomo neutro de ${NOMBRE_EA[Z]} tiene `, v('Z', `Z = ${Z}`), '.'],
      pregunta: ['¿Cuántos ', v('e', 'electrones'), ` tienen número cuántico secundario ℓ = ${l}?`],
      datos: [DEA.orden(Z), DEA.capacidad(tieneF(c)), DEA.anomalia(Z), DEA.letras],
      solucion: [[`Configuración completa: ${bonito(plano(c))}.`],
        [`ℓ = ${l} son los subniveles ${LETRA[l]}: ${conL.map(s => bonito(nom(s) + s.e)).join(' + ')} → `, v('e', `${correcta} electrones`), '.']],
      _datos: { tipo: 'contar', Z, l } });
  }

  // ---- cation (idea 5): configuración abreviada de un catión ----
  const CATIONES_EA = [...CATIONES, ['Mn', 3], ['Ni', 3], ['Ga', 3], ['In', 3]];
  function eaCation(rng, semilla) {
    const [s, q] = rng.elegir(CATIONES_EA), Z = zDe(s), base = neutro(Z), c = configDe(Z, q);
    const afuera = Math.max(...base.map(x => x.n)), ult = base[base.length - 1];
    const errores = [
      qa('QM-ULTIMO', confEA(quitarUltimos(base, q)), `Bien quitar ${electrones(q)}. Pero no salen los últimos en entrar: salen primero los del nivel más alto, el ${afuera}.`),
      qa('QM-CARGA-E', confEA(base), `Bien escrita la configuración del átomo neutro. Pero el ion ${esp(Z, q)} perdió ${electrones(q)}.`),
      qa('QM-CARGA-SIGNO', confEA(agregar(base, q)), `Bien mover ${electrones(q)}. Pero la carga positiva dice que el ion los PERDIÓ, no que los ganó.`),
    ];
    if (q > 1) errores.push(qa('QM-REPARTE', confEA(quitarUltimos(quitarDeAfuera(base, 1), q - 1)), `Bien empezar por el nivel ${afuera}. Pero salen todos los del nivel más alto antes de tocar los de adentro.`));
    if (EXCEPCIONES[Z]) errores.push(qa('QM-ANOMALIA', confEA(quitarDeAfuera(neutro(Z, true), q)), `Bien el orden de salida. Pero partiste del átomo sin su excepción: ${art(Z)} ${NOMBRE_EA[Z]} tiene un solo electrón en el ${afuera}s.`));
    const pA = base.find(x => x.n === afuera && x.l === 1);
    if (pA && ult.l === 1) {
      const r = clonar(base), sA = r.find(x => x.n === afuera && x.l === 0), pr = r.find(x => x.n === afuera && x.l === 1);
      const deS = Math.min(q, sA.e); sA.e -= deS; pr.e -= q - deS;
      if (pr.e >= 0) errores.push(qa('QM-S-PRIMERO', confEA(ordenar(r)), `Bien sacarlos del nivel ${afuera}. Pero a igual n salen primero los de mayor ℓ: los ${afuera}p antes que los ${afuera}s.`));
    }
    return cerrarEA(rng, semilla, { correcta: confEA(c), errores: rng.barajar(errores), variables: usaEA('Z', 'q', 'c'),
      enunciado: [`El ion ${esp(Z, q)} viene del ${NOMBRE_EA[Z]} (`, v('Z', `Z = ${Z}`), ') y tiene carga ', v('q', qTxtEA(q)), '.'],
      pregunta: ['¿Cuál es su ', v('c', 'configuración abreviada'), '?'],
      datos: [...datosConf(Z, c), DEA.anomalia(Z), DEA.carga, DEA.cation],
      solucion: [
        ['Átomo neutro: ', v('Z', `Z = ${Z}`), ` → ${bonito(abreviar(base))}.`],
        ['Carga ', v('q', qTxtEA(q)), `: ${q === 1 ? 'sale 1 electrón' : `salen ${q} electrones`}, primero del nivel de mayor n (n = ${afuera}) y, a igual n, del subnivel de mayor ℓ.`],
        [`${esp(Z, q)}: `, v('c', bonito(abreviar(c))), '.'],
      ], _datos: { tipo: 'cation', Z, carga: q } });
  }

  // ---- anion (idea 5): configuración de un anión ----
  const ANIONES_EA = [...ANIONES, [8, -2], [9, -1], [16, -2], [17, -1], [15, -3], [34, -2], [35, -1]].map(([s, q]) => [typeof s === 'string' ? zDe(s) : s, q])
    .filter((x, i, l) => l.findIndex(y => y[0] === x[0] && y[1] === x[1]) === i);
  function eaAnion(rng, semilla) {
    const [Z, q] = rng.elegir(ANIONES_EA), k = -q, base = neutro(Z), c = configDe(Z, q), ult = base[base.length - 1];
    const nueva = clonar(base); nueva.push({ n: ult.n + 1, l: 0, e: k });
    const errores = [
      qa('QM-CARGA-E', confEA(base), `Bien escrita la configuración del átomo neutro. Pero el ion ${esp(Z, q)} ganó ${electrones(k)}.`),
      qa('QM-CARGA-SIGNO', confEA(quitarDeAfuera(base, k)), `Bien mover ${electrones(k)}. Pero la carga negativa dice que el ion los GANÓ, no que los perdió.`),
      qa('QM-PASILLO-NUEVO', confEA(ordenar(nueva)), `Bien agregar ${electrones(k)}. Pero todavía hay sitio en el ${nom(ult)}: entran ahí hasta llenarlo, no en el ${ult.n + 1}s.`),
      ...(k > 1 ? [qa('QM-CUENTA', confEA(agregar(base, 1)), `Bien seguir el orden de llenado. Pero la carga ${qTxtEA(q)} dice que entran ${k}, no uno.`)] : []),
    ];
    return cerrarEA(rng, semilla, { correcta: confEA(c), errores, variables: usaEA('Z', 'q', 'c'),
      enunciado: [`El ion ${esp(Z, q)} viene del ${NOMBRE_EA[Z]} (`, v('Z', `Z = ${Z}`), ') y tiene carga ', v('q', qTxtEA(q)), '.'],
      pregunta: ['¿Cuál es su ', v('c', 'configuración abreviada'), '?'],
      datos: [...datosConf(Z - q, c), DEA.carga],
      solucion: [
        ['Átomo neutro: ', v('Z', `Z = ${Z}`), ` → ${bonito(abreviar(base))}.`],
        ['Carga ', v('q', qTxtEA(q)), `: ${k === 1 ? 'entra 1 electrón' : `entran ${k} electrones`} en el orden de llenado, al ${nom(ult)}, que queda lleno.`],
        [`${esp(Z, q)}: `, v('c', bonito(abreviar(c))), `, con ${Z + k} electrones, como el ${NOMBRE_EA[Z + k]}.`],
      ], _datos: { tipo: 'anion', Z, carga: q } });
  }

  // ---- desapareados (idea 6) ----
  const ESPECIES_EA = [...ESPECIES_D.map(([s, q]) => [zDe(s), q]), [5, 0], [6, 0], [8, 0], [9, 0], [14, 0], [15, 0], [16, 0], [17, 0], [21, 0], [22, 0],
    [23, 0], [26, 0], [27, 0], [28, 0], [33, 0], [34, 0]].filter((x, i, l) => l.findIndex(y => y[0] === x[0] && y[1] === x[1]) === i);
  function eaDesapareados(rng, semilla) {
    const [Z, q] = rng.elegir(ESPECIES_EA), base = neutro(Z), c = configDe(Z, q), correcta = desap(c);
    const ref = c.filter(s => s.e < cap(s.l)).pop() || c[c.length - 1], k = 2 * ref.l + 1;
    const errores = [
      qa('QM-HUND', { valor: desapSinHund(c) }, 'Bien la configuración. Pero se aparean antes de llenar las cajas vacías: por Hund, primero una flecha en cada caja.'),
      qa('QM-HUND-TODOS', { valor: ref.e }, `Bien mirar el ${nom(ref)}. Pero con ${ref.e} electrones en ${k} caja${k > 1 ? 's' : ''}, ${ref.e > k ? 'algunos ya van en pareja' : 'no todos cuentan así'}: solos son los que quedan sin pareja.`),
      qa('QM-ORBITAL-ELECTRON', { valor: k }, `Bien contar las cajas del ${nom(ref)}: ${k}. Pero se piden los electrones solos, no las cajas.`),
      ...(ref.e > k ? [qa('QM-DESAP-RESTA', { valor: ref.e - k }, `Bien que sobren ${ref.e - k} después de una flecha por caja. Pero esos se aparean: los solos son los otros.`)] : []),
      ...(q > 0 ? [qa('QM-ULTIMO', { valor: desap(quitarUltimos(base, q)) }, `Bien usar Hund. Pero en el catión salieron primero los del nivel más alto, no los últimos en entrar.`),
        qa('QM-CARGA-E', { valor: desap(base) }, `Bien contar con Hund. Pero esos son los del átomo neutro: el ion ${esp(Z, q)} perdió ${electrones(q)}.`)] : []),
      ...(q < 0 ? [qa('QM-CARGA-E', { valor: desap(base) }, `Bien contar con Hund. Pero esos son los del átomo neutro: el ion ${esp(Z, q)} ganó ${electrones(-q)}.`)] : []),
      ...(EXCEPCIONES[Z] ? [qa('QM-ANOMALIA', { valor: desap(quitarDeAfuera(neutro(Z, true), Math.max(q, 0))) }, `Bien usar Hund. Pero partiste del átomo sin su excepción: un electrón del s pasa al d.`)] : []),
    ];
    const e = Z - q, detalle = c.filter(x => x.e < cap(x.l)).map(x => `${bonito(nom(x) + x.e)} en ${2 * x.l + 1} caja${x.l ? 's' : ''} → ${desap([x])}`).join('; ');
    return cerrarEA(rng, semilla, { numero: true, correcta, errores: rng.barajar(errores), variables: usaEA('Z', 'q', 'd'),
      enunciado: q === 0 ? ['Un átomo de ', NOMBRE_EA[Z], ' (', v('Z', `Z = ${Z}`), ') está en su estado fundamental.']
        : [`El ion ${esp(Z, q)} (`, v('Z', `Z = ${Z}`), ', carga ', v('q', qTxtEA(q)), ') está en su estado fundamental.'],
      pregunta: ['¿Cuántos ', v('d', 'electrones desapareados'), ' tiene?'],
      datos: [DEA.orden(e), DEA.capacidad(tieneF(c) || e > 56), DEA.anomalia(Z), DEA.orbitales(tieneF(c)), ...(q ? [DEA.carga] : []), ...(q > 0 ? [DEA.cation] : []), DEA.hund],
      solucion: [
        [`Configuración: ${bonito(abreviar(c))}.`],
        [detalle ? `Subniveles incompletos (Hund, una flecha por caja antes de aparear): ${detalle}.` : 'Todos los subniveles están llenos: cada caja tiene dos flechas.'],
        ['Total: ', v('d', `${correcta} desapareado${correcta === 1 ? '' : 's'}`), correcta === 0 ? ' (diamagnética).' : ' (paramagnética).'],
      ], _datos: { tipo: 'desapareados', Z, carga: q } });
  }

  // ---- magnetico (idea 6): ¿cuál es diamagnética? o ¿cuál es paramagnética? ----
  // Cada distractor con su error: par de electrones con solos (Hund), catión que con «los últimos salen primero» quedaría
  // sin solos, el ion cuyo átomo sí tiene solos, el subnivel lleno contado como solos, y el caso general.
  const MAG = {
    dia: [[30, 0], [12, 0], [20, 0], [10, 0], [18, 0], [30, 2], [4, 0], [36, 0], [48, 0], [20, 2], [12, 2]],
    diaCarga: [[29, 1], [11, 1], [19, 1], [31, 3], [47, 1], [17, -1], [16, -2]],
    diaLleno: [[30, 0], [10, 0], [18, 0], [36, 0], [48, 0], [30, 2]],
    diaS: [[12, 0], [20, 0], [4, 0], [38, 0]],
    paraPar: [[8, 0], [6, 0], [26, 0], [26, 2], [28, 2], [22, 0], [27, 3], [14, 0], [16, 0], [28, 0]],
    paraUltimo: [[22, 2], [23, 3], [21, 1]],
    paraImpar: [[9, 0], [17, 0], [11, 0], [19, 0], [29, 2], [26, 3], [27, 2], [13, 0], [25, 2], [24, 3]],
  };
  function eaMagnetico(rng, semilla) {
    const buscaDia = rng.moneda(), de = k => rng.elegir(MAG[k]);
    const meta = buscaDia ? de('dia') : rng.elegir([...MAG.paraPar, ...MAG.paraUltimo, ...MAG.paraImpar]);
    const otros = buscaDia
      ? [['QM-HUND', de('paraPar'), 'Bien: tiene un número par de electrones. Pero por Hund no todos se aparean: le quedan electrones solos, así que un imán la atrae.'],
        ['QM-ULTIMO', de('paraUltimo'), 'Bien quitar los electrones de la carga. Pero salen primero los del 4s, no los del 3d: le quedan electrones solos en el 3d.'],
        ['QM-PARA-DIA', de('paraImpar'), 'Bien mirar su configuración. Pero tiene electrones solos: es paramagnética.']]
      : [['QM-CARGA-E', de('diaCarga'), 'Bien: el átomo neutro sí tiene un electrón solo. Pero este ion ya cambió sus electrones y los tiene todos en pareja.'],
        ['QM-HUND-TODOS', de('diaLleno'), 'Bien mirar su último subnivel. Pero está lleno: todas sus cajas tienen dos flechas, ninguna sola.'],
        ['QM-PARA-DIA', de('diaS'), 'Bien mirar su configuración. Pero termina en un s² lleno: no tiene electrones solos.']];
    const todas = [meta, ...otros.map(x => x[1])];
    if (new Set(todas.map(x => x.join(':'))).size < 4) return null;
    if (todas.some(([z, q]) => z === 7)) return null;
    const ok = ([z, q]) => (desap(configDe(z, q)) === 0) === buscaDia;
    if (!ok(meta) || otros.some(([, x]) => ok(x))) return null;
    const txt = ([z, q]) => ({ clave: `esp:${z}:${q}`, texto: q ? esp(z, q) : NomEA(z) });
    const maxE = Math.max(...todas.map(([z, q]) => z - q)), hayIon = todas.some(([, q]) => q), hayAnom = todas.some(([z]) => EXCEPCIONES[z]);
    const zs = [...new Set(todas.map(([z]) => z))].sort((a, b) => a - b);
    return cerrarEA(rng, semilla, { correcta: txt(meta), errores: otros.map(([id, x, ex]) => qa(id, txt(x), ex)), variables: usaEA('d'),
      enunciado: ['Se comparan cuatro especies en su estado fundamental.'],
      pregunta: [buscaDia ? '¿Cuál de estas especies es diamagnética?' : '¿Cuál de estas especies es paramagnética?'],
      datos: [`Z: ${zs.map(z => `${SIMBOLOS[z]} ${z}`).join(', ')}`, DEA.orden(maxE), DEA.capacidad(false), ...(hayAnom ? [DEA.anomalia(maxE)] : []),
        DEA.orbitales(false), ...(hayIon ? [DEA.carga] : []), ...(todas.some(([, q]) => q > 0) ? [DEA.cation] : []), DEA.hund, DEA.magnetico],
      solucion: [
        ...todas.map(([z, q]) => [`${q ? esp(z, q) : NomEA(z)}: ${bonito(abreviar(configDe(z, q)))} → `, v('d', `${desap(configDe(z, q))} solo${desap(configDe(z, q)) === 1 ? '' : 's'}`), '.']),
        [`Solo ${meta[1] ? `el ${esp(...meta)}` : `el ${NOMBRE_EA[meta[0]]}`} ${buscaDia ? 'tiene todos sus electrones en pareja: es la especie diamagnética' : 'tiene electrones solos: es la especie paramagnética'}.`],
      ], _datos: { tipo: 'magnetico', busca: buscaDia ? 'dia' : 'para', especies: todas } });
  }

  // ---- cuanticos (idea 6): (n; ℓ; mₗ; mₛ) del último electrón, de un átomo neutro o de un catión ----
  const QN_EA36 = [3, 5, 6, 8, 9, 11, 13, 14, 15, 16, 17, 21, 22, 23, 25, 26, 27, 28, 30, 31, 32, 33, 34, 35];
  const QN_EA86 = ELEMENTOS.filter(x => x.Z > 36 && conConfig(x.Z) && !EXCEPCIONES[x.Z] && x.bloque !== 's').map(x => x.Z);
  // Cationes cuyo último subnivel escrito es también el de afuera (sin un ns² delante de un d lleno, como el Pb²⁺).
  const QN_EACAT = [[26, 2], [27, 2], [28, 2], [25, 2], [26, 3], [27, 3], [22, 2], [23, 3], [30, 2], [23, 2], [25, 3], [28, 3], [40, 2], [48, 2], [80, 2]];
  const qnEA = q => ({ clave: `qn:${q.n}:${q.l}:${q.ml}:${q.ms > 0 ? '+' : '-'}`, texto: `(${q.n}; ${q.l}; ${q.ml < 0 ? '−' + -q.ml : q.ml > 0 ? '+' + q.ml : 0}; ${q.ms > 0 ? '+½' : '−½'})` });
  function eaCuanticos(rng, semilla) {
    const sub = rng.elegir(['neutro36', 'neutro36', 'neutro86', 'cation', 'cation']);
    const [Z, q] = sub === 'cation' ? rng.elegir(QN_EACAT) : [rng.elegir(sub === 'neutro36' ? QN_EA36 : QN_EA86), 0];
    if (ANOMALOS_EA.includes(Z)) return null;
    const c = configDe(Z, q), s = c[c.length - 1], k = 2 * s.l + 1, qn = cuanticos(s, s.e);
    const errores = [
      qa('QM-ML-CERO', qnEA({ ...qn, ml: qn.ml + s.l }), `Bien n y ℓ. Pero las cajas no empiezan en 0: van de mₗ = −${s.l} a +${s.l}.`),
      qa('QM-MS-AL-REVES', qnEA({ ...qn, ms: -qn.ms }), `Bien la caja. Pero ese electrón ${qn.ms > 0 ? 'está solo: flecha ↑, mₛ = +½' : 'se aparea con otro: flecha ↓, mₛ = −½'}.`),
      ...(k > 1 ? [qa('QM-SIN-HUND', qnEA(cuanticosSinHund(s)), 'Bien la convención de los signos. Pero llenaste cada caja con dos flechas antes de pasar a la siguiente: Hund pide primero una ↑ en cada caja.')] : []),
      qa('QM-L-DESDE-UNO', qnEA({ ...qn, l: qn.l + 1 }), `Bien la caja y el espín. Pero ℓ de un ${LETRA[s.l]} es ${s.l}: s es 0, p es 1, d es 2, f es 3.`),
      s.l >= 2 ? qa('QM-N-DEL-PERIODO', qnEA({ ...qn, n: s.n + 1 }), `Bien ℓ, mₗ y mₛ. Pero el último electrón está en el ${nom(s)}: n = ${s.n}, no el nivel de afuera.`)
        : qa('QM-N-MENOS', qnEA({ ...qn, n: s.n - 1 }), `Bien ℓ, mₗ y mₛ. Pero el último electrón está en el ${nom(s)}: n = ${s.n}.`),
      ...(s.l > 0 ? [qa('QM-ML-AL-REVES', qnEA({ ...qn, ml: -qn.ml }), `Bien la cuenta de flechas. Pero en el examen las cajas van de −${s.l}, a la izquierda, a +${s.l}, a la derecha.`)] : []),
    ];
    if (q > 0) {
      const b = neutro(Z), u = b[b.length - 1], m = quitarUltimos(b, q), w = m[m.length - 1];
      errores.unshift(qa('QM-ULTIMO', qnEA(cuanticos(w, w.e)), `Bien la convención. Pero al formar el catión no salen los últimos en entrar: salen primero los del nivel más alto.`),
        qa('QM-ULTIMO-4S', qnEA(cuanticos(u, u.e)), 'Bien la convención. Pero ese es el último electrón del átomo neutro; el ion ya perdió electrones.'));
    }
    const vistos = new Set([qnEA(qn).clave]), unicos = [];
    for (const x of errores) if (!vistos.has(x.clave) && !unicos.some(y => y.id === x.id)) { vistos.add(x.clave); unicos.push(x); }
    const e = Z - q, g = gasDe(abreviar(c));
    return cerrarEA(rng, semilla, { correcta: qnEA(qn), errores: q > 0 ? [...unicos.slice(0, 2), ...rng.barajar(unicos.slice(2))] : rng.barajar(unicos), variables: usaEA('Z', 'q'),
      enunciado: q ? [`El ion ${esp(Z, q)} viene del ${NOMBRE_EA[Z]} (`, v('Z', `Z = ${Z}`), ') y tiene carga ', v('q', qTxtEA(q)), '.']
        : [`Un átomo neutro de ${NOMBRE_EA[Z]} tiene `, v('Z', `Z = ${Z}`), '.'],
      pregunta: ['¿Cuáles son los números cuánticos (n; ℓ; mₗ; mₛ) de su último electrón?'],
      datos: [DEA.orden(Math.max(Z, e)), DEA.capacidad(tieneF(neutro(Z))), ...(g && e > 18 ? [DEA.gas(g)] : []), ...(q ? [DEA.carga, DEA.cation] : []), DEA.letras, DEA.conv1, DEA.conv2],
      convenciones: ['ultimo-electron'],
      solucion: [
        [q ? `${esp(Z, q)}: primero el átomo, ${bonito(abreviar(neutro(Z)))}; salen ${electrones(q)} del nivel más alto: ${bonito(abreviar(c))}.` : `Configuración: ${bonito(abreviar(c))}.`],
        [`El último subnivel escrito es el ${bonito(nom(s) + s.e)}: n = ${s.n}, ℓ = ${s.l}. Sus ${k} caja${k > 1 ? 's' : ''} van de mₗ = −${s.l} a +${s.l}; el electrón ${s.e} ${s.e <= k ? `es una ↑ en la caja ${s.e}` : `es una ↓ en la caja ${s.e - k}`}.`],
        ['Último electrón: ', qnEA(qn).texto, '.'],
      ], _datos: { tipo: 'cuanticos', sub, Z, carga: q } });
  }

  const TIPOS_EA = ['particulas', 'particulas', 'atomo-ion', 'neutro', 'neutro', 'valencia', 'anomala', 'anomala', 'contar', 'cation', 'cation', 'cation',
    'anion', 'desapareados', 'desapareados', 'magnetico', 'cuanticos', 'cuanticos', 'cuanticos'];
  const CONSTRUIR_EA = { particulas: eaParticulas, 'atomo-ion': eaAtomoIon, neutro: eaNeutro, valencia: eaValencia, anomala: eaAnomala,
    contar: eaContar, cation: eaCation, anion: eaAnion, desapareados: eaDesapareados, magnetico: eaMagnetico, cuanticos: eaCuanticos };
  function generarEA(semilla) {
    const rng = Azar.crear(`configuracion-ubicacion|${EA}|${semilla}`);
    const tipo = rng.elegir(TIPOS_EA);
    for (let intento = 0; intento < 500; intento++) {
      const p = CONSTRUIR_EA[tipo](rng, semilla);
      if (p && p.alternativas.length >= 4) return p;
    }
    throw new Error(`No se pudo generar un problema de ${EA} con 4 alternativas distintas`);
  }

  const CONSTRUIR = { ubicar, familia, cation, anion, desapareados, anomala, cuanticos: cuanticosP, contar,
    particulas: particulasP, 'atomo-ion': atomoIon, 'vida-media': vidaMediaP };

  return { id: 'configuracion-ubicacion', titulo: 'Configuración y lugar en la tabla, hasta Z = 86', generar, tiposPorUnidad: TIPOS_POR_UNIDAD,
    configuracion, ubicacion, ultimoElectron, particulas, contarL, vidaQueda, vidaTiempo, SIMBOLOS, EXCEPCIONES, conConfig, COLOR: COLOR_EA,
    TIPOS_EA: [...new Set(TIPOS_EA)], NOMBRE_EA,
    LISTAS: { CATIONES, ANIONES, ESPECIES_D, NUCLIDOS, IONES_CUERPO, ANOMALA_Z, UBICAR: CAND_UBICAR.map(x => x.Z) },
    LISTAS_EA: { NUCLIDOS: NUCLIDOS_EA, NEUTROS: NEUTROS_EA, VALENCIA: VALENCIA_EA, CATIONES: CATIONES_EA.map(([x, q]) => [zDe(x), q]), ANIONES: ANIONES_EA,
      ESPECIES: ESPECIES_EA, MAG, QN36: QN_EA36, QN86: QN_EA86, QNCAT: QN_EACAT } };
});
