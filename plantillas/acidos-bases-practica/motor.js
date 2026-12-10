/*
 * Motor de la práctica «Ácidos y bases» (acidos-bases-practica): los constructores de cada tipo de problema, con su
 * correcta, el valor de cada error y los pasos resueltos. Lo usan el generador (generador.js, que arma las alternativas) y
 * la teoría de la unidad (contenido/teoria/quimica/acidos-y-bases.js: «Así se resuelve» y «Ahora tú»), así los dos hacen
 * las mismas cuentas (regla 1). Sin DOM: la química (pH, mezclas, equivalencia) sale del motor de la escena
 * (plantillas/acidos-bases/motor.js: solucion, mezclar, volumenEquivalencia, razonH). Funciona en el navegador
 * (window.MotorAcidosBasesPractica) y en Node (require).
 *
 * crear(semilla) es el mismo azar con semilla de nucleo/azar.js (FNV-1a y mulberry32): la teoría no carga nucleo/azar.js.
 * construir(tipo, rng, banco) → { correcta, clave, errores (de 3 a 4, sin repetir ni fuga), enunciado, pregunta, datos,
 *   solucion, pasos, respuesta, _datos }. banco 'ahoraTu' (el de la práctica y de «Ahora tú») o 'resuelve' (otras listas,
 *   para que «Así se resuelve» no repita un caso de «Ahora tú»).
 *
 * Tipos por idea (nivel 1 un paso, 2 dos pasos, 3 de examen):
 *   acido-da-proton           quien-acido (1) · conjugado (2) · lewis (3)
 *   fuerte-no-es-concentrado  grado-ionizacion (1) · h-con-alfa (2) · ordenar-fuerza (3)
 *   ph-al-diluir              ph-fuerte (1) · ph-base (2) · veces-ph (2) · ph-log (3) · diluir-ph (3)
 *   constante-de-acidez       h-debil (1) · ph-debil (2) · k-conjugado (2) · ka-desde-ph (3)
 *   neutralizacion            moles-sobran (1) · ph-mezcla (2) · ph-mezcla-theta (3)
 *   titulacion                volumen-equivalencia (1) · concentracion-titulada (2) · ph-equivalencia (3)
 * Colores (los de la unidad, docs/etapa16/propuesta-quimica.md §8): concentración naranja (o: C, [H⁺], [OH⁻]), volumen
 * turquesa (i), moles violeta (f), pH y pOH carmín (h). K_a, K_b, K_w, α y θ en tinta. Letras: «K_a» se escribe con «_» (la
 * práctica lo muestra como subíndice y la teoría lo convierte); lo demás, en Unicode.
 * Constantes de libro (25 °C), dadas en los Datos de cada problema: K_w = 10⁻¹⁴; K_a del CH₃COOH 1,8 × 10⁻⁵, HF 6,8 × 10⁻⁴,
 * HNO₂ 4,5 × 10⁻⁴, HCOOH 1,8 × 10⁻⁴, HClO 3,0 × 10⁻⁸, HCN 4,9 × 10⁻¹⁰; K_b del NH₃ 1,8 × 10⁻⁵. Logaritmos de academia en los
 * Datos (log 2 = 0,30; log 3 = 0,48…): el pH se da con dos decimales y coincide con el del motor de la escena.
 * Convención de academia: H₂SO₄ entrega sus dos H⁺ (θ = 2), como en plantillas/acidos-bases/motor.js.
 * Errores: AB1 a AB9 (docs/investigacion/equilibrio-acidos-electroquimica-ideas-erroneas.md) y E01 a E21
 * (docs/investigacion/etapa16/quimica.acidos-y-bases.md, por verificar: van como parciales); los QM- son hipótesis.
 * Cada explicación empieza por lo que el alumno pensó bien y da el valor de su error.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../acidos-bases/motor.js') : root.MotorAcido);
  if (nodo) module.exports = api;
  else root.MotorAcidosBasesPractica = api;
})(typeof self !== 'undefined' ? self : this, function (MA) {
  'use strict';
  const ID = 'acidos-bases-practica', UNIDAD = 'quimica.acidos-y-bases';
  const VARS = { o: { nombre: 'concentración', color: 'o' }, i: { nombre: 'volumen', color: 'i' }, f: { nombre: 'moles', color: 'f' }, h: { nombre: 'pH', color: 'h' } };
  const v = (clave, texto) => ({ v: clave, t: String(texto) });
  // El azar con semilla de nucleo/azar.js, igual número a número.
  function hash(texto) { let h = 0x811c9dc5; for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), elegir: lista => lista[Math.floor(sig() * lista.length)],
      barajar: lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, moneda: () => sig() < 0.5 };
  }
  // Números con coma decimal; notación científica con el exponente en superíndice (10⁻⁵, 1,8 × 10⁻⁵).
  const red = x => Math.round(x * 1e12) / 1e12;
  const fmt = (x, d = 2) => { const r = Math.round(x * 10 ** d + (x >= 0 ? 1e-9 : -1e-9)) / 10 ** d; return String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace('.', ','); };
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = e => String(e).split('').map(c => SUP[c]).join('');
  function partes(x) { let e = Math.floor(Math.log10(x) + 1e-9), m = Math.round(x / 10 ** e * 10) / 10; if (m >= 10) { m /= 10; e += 1; } return { m, e }; }
  const sci = x => { const { m, e } = partes(x); return m === 1 ? `10${sup(e)}` : `${fmt(m, 1)} × 10${sup(e)}`; };
  const cn = x => (x >= 0.001 - 1e-12 || (x >= 0.0001 - 1e-12 && Math.abs(x * 1e4 - Math.round(x * 1e4)) < 1e-7) ? fmt(x, 4) : sci(x));               // una concentración o unos moles, sin unidad
  const molL = x => `${cn(x)} mol/L`, mol = x => `${cn(x)} mol`, mL = x => `${fmt(x, 1)} mL`;
  const pH2 = x => fmt(x, 2);
  const pct = x => `${fmt(x, 3)} %`;
  const lg2 = x => x.toFixed(2).replace('.', ',');                          // un logaritmo de academia, siempre con dos decimales
  // «=» si el número escrito es el exacto; «≈» si está redondeado (igualdad-falsa).
  const ig = (exacto, escrito) => (Math.abs(exacto - escrito) <= 1e-9 * Math.max(1e-12, Math.abs(exacto)) ? ' = ' : ' ≈ ');
  const sciNum = x => { const { m, e } = partes(x); return m * 10 ** e; };

  // ---- Armado: la correcta y de 3 a 4 errores sin repetir y sin fuga por parecido ----
  const DOC = { AB2: 'parcial', AB5: 'parcial', AB6: 'parcial', AB7: 'parcial', AB8: 'parcial', AB9: 'parcial', E01: 'parcial', E04: 'parcial', E05: 'parcial', E09: 'parcial', E12: 'parcial', E20: 'parcial' };
  const fuenteDe = id => (/^E\d/.test(id) ? 'docs/investigacion/etapa16/quimica.acidos-y-bases.md' : 'docs/investigacion/equilibrio-acidos-electroquimica-ideas-erroneas.md');
  const err = (id, texto, explicacion, clave) => (texto ? { id, clave: clave === undefined ? texto : clave, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: fuenteDe(id) } : null);
  // Un error numérico: `texto(x)` escribe el valor como en la alternativa y la explicación lo recibe para darlo exacto.
  const errN = (id, x, texto, explicacion) => (x !== null && Number.isFinite(x) ? err(id, texto(x), explicacion(texto(x)), x) : null);
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,:]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function* combinaciones(l, k, i = 0, acc = []) { if (acc.length === k) { yield acc; return; } for (let j = i; j < l.length; j++) yield* combinaciones(l, k, j + 1, [...acc, l[j]]); }
  function elegirSinFuga(correcta, pool) {
    for (const k of [4, 3]) for (const subc of combinaciones(pool, Math.min(k, pool.length))) {
      if (subc.length < 3) continue;
      const al = [correcta, ...subc.map(e => e.texto)], sc = al.map(a => al.reduce((t, x) => t + dist(a, x), 0)), min = Math.min(...sc);
      if (!(sc[0] === min && sc.filter(x => x === min).length === 1)) return subc;
    }
    // Sin un grupo limpio (la correcta es la que más se parece a todas), van los primeros del pozo ya barajado: la prueba
    // del generador mide que eso no pase de 40 % en ningún tipo (probarFugas).
    return pool.length >= 3 ? pool.slice(0, 4) : null;
  }
  // La lista de errores de un caso, sin vacíos ni repetidos. Un distractor numérico va a más del 2 % de la correcta (en un
  // pH, a más de 0,05). No hay tope de escala: en este tema los errores típicos cambian el resultado por potencias de 10.
  function pozo(rng, o) {
    const vistos = new Set([o.correcta]), pool = [];
    const c = typeof o.clave === 'number' ? o.clave : NaN;
    const lejos = e => (!(typeof e.clave === 'number') || !Number.isFinite(c) ? true : Math.abs(e.clave - c) > Math.max(0.02 * Math.abs(c), o.esPH ? 0.05 : 0));
    for (const e of rng.barajar(o.errores.filter(Boolean))) if (e.texto && !/NaN|Infinity|undefined/.test(e.texto) && !vistos.has(e.texto) && lejos(e)) { vistos.add(e.texto); pool.push(e); }
    return pool;
  }
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion } : { tipo, texto });
  const thDe = (fa, ta, fb, tb) => `En ${fa}, θ = ${ta}; en ${fb}, θ = ${tb}`;
  const KW = MA.KW;
  const TH = { 1: 'un', 2: 'dos' };

  // =====================================================================================================================
  // ---- Idea 1: quién da el protón ----
  const D1 = {
    bl: 'Brønsted-Lowry: el ácido da un H⁺ y la base lo recibe',
    conj: 'Par conjugado: dos especies que se diferencian en un solo H⁺',
    carga: 'Un H⁺ lleva carga +1: quien lo pierde baja su carga en 1 y quien lo gana la sube en 1',
    lewis: 'Lewis: el ácido acepta un par de electrones y la base lo da',
  };
  // [ácido, base, base conjugada del ácido, ácido conjugado de la base]
  const RX = {
    ahoraTu: [['HCl', 'H₂O', 'Cl⁻', 'H₃O⁺'], ['HNO₃', 'H₂O', 'NO₃⁻', 'H₃O⁺'], ['H₂O', 'NH₃', 'OH⁻', 'NH₄⁺'], ['HF', 'H₂O', 'F⁻', 'H₃O⁺'], ['CH₃COOH', 'H₂O', 'CH₃COO⁻', 'H₃O⁺'],
      ['NH₄⁺', 'H₂O', 'NH₃', 'H₃O⁺'], ['HCO₃⁻', 'OH⁻', 'CO₃²⁻', 'H₂O'], ['H₂O', 'CO₃²⁻', 'OH⁻', 'HCO₃⁻'], ['HCl', 'NH₃', 'Cl⁻', 'NH₄⁺'], ['HSO₄⁻', 'H₂O', 'SO₄²⁻', 'H₃O⁺'],
      ['H₂O', 'CN⁻', 'OH⁻', 'HCN'], ['HCN', 'OH⁻', 'CN⁻', 'H₂O']],
    resuelve: [['H₂S', 'H₂O', 'HS⁻', 'H₃O⁺'], ['H₂O', 'F⁻', 'OH⁻', 'HF'], ['HNO₂', 'OH⁻', 'NO₂⁻', 'H₂O']],
  };
  function quienAcido(rng, banco = 'ahoraTu') {
    const [a, b, ca, cb] = rng.elegir(RX[banco] || RX.ahoraTu);
    const izq = rng.moneda() ? [a, b] : [b, a], der = rng.moneda() ? [ca, cb] : [cb, ca], eq = `${izq.join(' + ')} ⇌ ${der.join(' + ')}`;
    return { correcta: a, clave: a, _datos: { a, b, ca, cb, eq },
      enunciado: [`En la reacción ${eq}, leída de izquierda a derecha, una especie le da un H⁺ a la otra.`],
      pregunta: ['¿Cuál hace de ácido de Brønsted-Lowry?'], datos: [D1.bl],
      errores: [err('E02', b, `Bien que ${b} participa en el traspaso. Pero ${b} recibe el H⁺ y termina como ${cb}: hace de base`),
        err('E03', ca, `Bien que ${ca} tiene que ver con el ácido. Pero es lo que queda de ${a} después de dar el H⁺: su base conjugada`),
        err('QM-INVERSA', cb, `Bien que ${cb} puede dar un H⁺. Pero eso ocurre de derecha a izquierda; aquí se lee de izquierda a derecha`)],
      solucion: [[`${a} pierde un H⁺ y queda como ${ca}; ${b} lo gana y queda como ${cb}. El que lo da es el ácido.`], [`${a} → ${ca} + H⁺`]],
      pasos: [paso('pide', 'Piden cuál de las dos especies de la izquierda da el H⁺.'),
        paso('datos', `A la izquierda están ${izq[0]} y ${izq[1]}; a la derecha, ${der[0]} y ${der[1]}.`),
        paso('regla', 'El ácido de Brønsted-Lowry es la especie que da un H⁺; la base, la que lo recibe.'),
        paso('aplica', `Comparo cada especie con la que se le parece al otro lado: ${a} pasa a ${ca}, con un H menos y una carga menos; ${b} pasa a ${cb}, con un H más.`, [`${a} → ${ca} + H⁺`]),
        paso('sentido', `Los átomos y las cargas cuadran: el H⁺ que sale de ${a} es el que entra a ${b}.`)],
      respuesta: [`${a} es el ácido`] };
  }
  // [especie, qué se pide, correcta, sin cambiar la carga, en el sentido contrario, otra que no cumple]
  const CJ = {
    ahoraTu: [['HCl', 'base', 'Cl⁻', 'Cl', 'H₂Cl⁺', 'Cl⁺'], ['HNO₃', 'base', 'NO₃⁻', 'NO₃', 'H₂NO₃⁺', 'NO₂⁻'], ['H₂SO₄', 'base', 'HSO₄⁻', 'HSO₄', 'H₃SO₄⁺', 'SO₄²⁻'],
      ['HCO₃⁻', 'base', 'CO₃²⁻', 'CO₃⁻', 'H₂CO₃', 'CO₃'], ['NH₄⁺', 'base', 'NH₃', 'NH₃⁺', 'NH₅²⁺', 'NH₂⁻'], ['H₂O', 'base', 'OH⁻', 'OH', 'H₃O⁺', 'O²⁻'],
      ['H₂PO₄⁻', 'base', 'HPO₄²⁻', 'HPO₄⁻', 'H₃PO₄', 'PO₄³⁻'], ['NH₃', 'ácido', 'NH₄⁺', 'NH₄', 'NH₂⁻', 'NH₅²⁺'], ['OH⁻', 'ácido', 'H₂O', 'H₂O⁻', 'O²⁻', 'H₃O⁺'],
      ['HCO₃⁻', 'ácido', 'H₂CO₃', 'H₂CO₃⁻', 'CO₃²⁻', 'H₃CO₃⁺'], ['H₂O', 'ácido', 'H₃O⁺', 'H₃O', 'OH⁻', 'H₄O²⁺'], ['HPO₄²⁻', 'ácido', 'H₂PO₄⁻', 'H₂PO₄²⁻', 'PO₄³⁻', 'H₃PO₄'],
      ['HS⁻', 'ácido', 'H₂S', 'H₂S⁻', 'S²⁻', 'H₃S⁺']],
    resuelve: [['HF', 'base', 'F⁻', 'F', 'H₂F⁺', 'F⁺'], ['HSO₄⁻', 'ácido', 'H₂SO₄', 'H₂SO₄⁻', 'SO₄²⁻', 'H₃SO₄⁺'], ['H₂S', 'base', 'HS⁻', 'HS', 'H₃S⁺', 'S²⁻']],
  };
  function conjugado(rng, banco = 'ahoraTu') {
    const [e, pide, bien, sinCarga, contrario, otra] = rng.elegir(CJ[banco] || CJ.ahoraTu), base = pide === 'base';
    const hace = base ? 'pierde' : 'gana', verbo = base ? 'quitar' : 'agregar', mov = base ? 'baja' : 'sube';
    return { correcta: bien, clave: bien, _datos: { e, pide, bien },
      enunciado: [`La especie ${e} ${base ? 'puede dar un H⁺' : 'puede recibir un H⁺'}.`],
      pregunta: [`¿Cuál es ${base ? 'su base conjugada' : 'su ácido conjugado'}?`], datos: [D1.conj, D1.carga],
      errores: [err('QM-CARGA', sinCarga, `Bien que hay que ${verbo} un H. Pero el H⁺ lleva carga +1 y la carga ${mov} en 1; sin ese cambio queda ${sinCarga}, que no existe así`),
        err('E02', contrario, `Bien que cambias un solo H⁺. Pero ${base ? 'la base conjugada' : 'el ácido conjugado'} sale de ${verbo}lo; con el cambio contrario sale ${contrario}`),
        err('QM-DOS-H', otra, `Bien que la fórmula cambia. Pero un par conjugado se diferencia en un solo H⁺ y una sola carga, y ${otra} no cumple eso con ${e}`)],
      solucion: [[`${e} ${hace} un H⁺: un H ${base ? 'menos' : 'más'} en la fórmula y la carga ${mov} en 1.`], [base ? `${e} → ${bien} + H⁺` : `${e} + H⁺ → ${bien}`]],
      pasos: [paso('pide', `Piden la especie que queda cuando ${e} ${hace} un H⁺.`),
        paso('datos', `La especie es ${e}; el H⁺ lleva carga +1.`),
        paso('regla', 'Un par conjugado se diferencia en un solo H⁺: el ácido lo tiene y su base conjugada no.'),
        paso('aplica', `Al ${verbo} un H⁺, la fórmula queda con un H ${base ? 'menos' : 'más'} y la carga ${mov} en 1.`, [base ? `${e} → ${bien} + H⁺` : `${e} + H⁺ → ${bien}`]),
        paso('sentido', `Las cargas cuadran a los dos lados de la flecha, y ${e} y ${bien} solo se diferencian en un H⁺.`)],
      respuesta: [bien] };
  }
  // [ácido de Lewis, base de Lewis, ecuación, lo que tiene cada uno]
  const LW = {
    ahoraTu: [['BF₃', 'NH₃', 'BF₃ + NH₃ → F₃B–NH₃', 'Al B del BF₃ le falta un par para completar su octeto; el N del NH₃ tiene un par libre'],
      ['AlCl₃', 'Cl⁻', 'AlCl₃ + Cl⁻ → AlCl₄⁻', 'Al Al del AlCl₃ le falta un par para completar su octeto; el Cl⁻ tiene cuatro pares libres'],
      ['H⁺', 'H₂O', 'H⁺ + H₂O → H₃O⁺', 'El H⁺ no tiene ningún electrón; el O del H₂O tiene dos pares libres'],
      ['Ag⁺', 'NH₃', 'Ag⁺ + 2 NH₃ → Ag(NH₃)₂⁺', 'El Ag⁺ tiene orbitales vacíos; el N de cada NH₃ tiene un par libre'],
      ['BF₃', 'F⁻', 'BF₃ + F⁻ → BF₄⁻', 'Al B del BF₃ le falta un par para completar su octeto; el F⁻ tiene cuatro pares libres'],
      ['Cu²⁺', 'NH₃', 'Cu²⁺ + 4 NH₃ → Cu(NH₃)₄²⁺', 'El Cu²⁺ tiene orbitales vacíos; el N de cada NH₃ tiene un par libre']],
    resuelve: [['BCl₃', 'NH₃', 'BCl₃ + NH₃ → Cl₃B–NH₃', 'Al B del BCl₃ le falta un par para completar su octeto; el N del NH₃ tiene un par libre'],
      ['Zn²⁺', 'OH⁻', 'Zn²⁺ + 4 OH⁻ → Zn(OH)₄²⁻', 'El Zn²⁺ tiene orbitales vacíos; el O de cada OH⁻ tiene pares libres']],
  };
  function lewis(rng, banco = 'ahoraTu') {
    const [a, b, eq, hecho] = rng.elegir(LW[banco] || LW.ahoraTu), bien = `${a}: acepta un par de electrones`;
    return { correcta: bien, clave: bien, _datos: { a, b, eq },
      enunciado: [`En ${eq} se forma un enlace nuevo y ningún H⁺ pasa de una especie a otra.`],
      pregunta: ['¿Cuál es el ácido de Lewis y qué hace?'], datos: [D1.lewis, hecho],
      errores: [err('E02', `${b}: da un par de electrones`, `Bien: ${b} da el par con el que se forma el enlace. Pero quien da el par es la base de Lewis; el ácido es quien lo acepta`),
        err('QM-LEWIS-REVES', `${a}: da un par de electrones`, `Bien que ${a} es el ácido. Pero ${a} no tiene un par que dar: lo acepta de ${b}`),
        err('QM-LEWIS-CRUZ', `${b}: acepta un par de electrones`, `Bien que el ácido acepta un par. Pero ${b} es quien tiene el par libre y lo da: hace de base`)],
      solucion: [[`${b} tiene un par libre y lo pone en el enlace nuevo; ${a} lo acepta. El que acepta el par es el ácido de Lewis.`], [`${a} ← :${b}`]],
      pasos: [paso('pide', 'Piden cuál especie es el ácido de Lewis y por qué.'),
        paso('datos', `${hecho}.`),
        paso('regla', 'En el modelo de Lewis, la base da un par de electrones para formar un enlace y el ácido lo acepta.'),
        paso('aplica', `${b} tiene el par libre: lo da y hace de base. ${a} lo acepta: hace de ácido.`, [`${a} ← :${b}`]),
        paso('sentido', 'Aquí ningún H⁺ cambia de dueño: el modelo de Brønsted-Lowry no alcanza y el de Lewis sí.')],
      respuesta: [bien] };
  }

  // =====================================================================================================================
  // ---- Idea 2: fuerte no es concentrado ----
  const D2 = {
    alfa: 'Grado de ionización: α = [H⁺] / C · 100 %, con C la molaridad del ácido que se disolvió',
    fuerte: 'Un ácido fuerte se ioniza por completo: su α es 100 %',
    fuerza: 'A mayor K_a, más fuerte es el ácido y más débil es su base conjugada',
  };
  // [fórmula, C en mol/L, [H⁺] en mol/L]: valores cercanos a los del equilibrio real de cada ácido.
  const GI = { ahoraTu: [['HF', 0.1, 0.008], ['CH₃COOH', 0.2, 0.002], ['HNO₂', 0.05, 0.0045], ['HCOOH', 0.5, 0.01], ['CH₃COOH', 0.05, 0.001], ['HF', 0.5, 0.018], ['HNO₂', 0.2, 0.009]],
    resuelve: [['C₆H₅COOH', 0.1, 0.0025], ['HF', 0.02, 0.0034]] };
  function gradoIonizacion(rng, banco = 'ahoraTu') {
    const [fo, C, x] = rng.elegir(GI[banco] || GI.ahoraTu), a = red(100 * x / C);
    return { correcta: pct(a), clave: a, _datos: { fo, C, x },
      enunciado: ['Se disuelve ', fo, ' hasta ', v('o', molL(C)), '. En el equilibrio se mide ', String(`[H⁺] = ${molL(x)}`), '.'],
      pregunta: ['¿Qué porcentaje del ácido se ionizó?'], datos: [D2.alfa],
      errores: [errN('QM-QUEDA', red(100 * (C - x) / C), pct, t => `Bien que comparas con lo disuelto. Pero ${t} es la parte que quedó entera; se pide la que se ionizó`),
        errN('QM-SIN-CIEN', red(x / C), pct, t => `Bien la división de [H⁺] entre C. Pero falta pasar a porcentaje: sin multiplicar por 100 queda ${t}`),
        errN('QM-INV', red(C / x), pct, t => `Bien que usas los dos datos. Pero al revés: C entre [H⁺] da ${t}; va lo ionizado entre lo disuelto`),
        errN('E04', 100, pct, t => `Bien para un ácido fuerte, que se ioniza entero. Pero aquí [H⁺] es mucho menor que C: no llega a ${t}`)],
      solucion: [['Lo que se ionizó, entre lo que se disolvió, por 100.'], [`α = ${cn(x)} / ${cn(C)} · 100 % = `, pct(a)]],
      pasos: [paso('pide', 'Piden qué parte del ácido disuelto soltó su H⁺, en porcentaje.'),
        paso('datos', ['Se disolvieron ', v('o', molL(C)), ' y hay ', String(molL(x)), ' de H⁺.']),
        paso('regla', 'El grado de ionización compara lo que se ionizó con lo que se disolvió.', ['α = [H⁺] / C · 100 %']),
        paso('cuentas', 'Divido y paso a porcentaje.', [`α = ${cn(x)} / ${cn(C)} · 100 % = `, pct(a)]),
        paso('sentido', `Es mucho menos que 100 %: la mayoría de las moléculas de ${fo} sigue entera. Es un ácido débil.`)],
      respuesta: ['α = ', pct(a)] };
  }
  // [fórmula, C en mol/L, α en %]
  const HA = { ahoraTu: [['CH₃COOH', 0.1, 1.3], ['HF', 0.1, 8], ['HNO₂', 0.05, 9], ['HCOOH', 0.2, 3], ['CH₃COOH', 0.5, 0.6], ['HF', 0.25, 5], ['HCOOH', 0.05, 6]],
    resuelve: [['HNO₂', 0.5, 3], ['CH₃COOH', 0.2, 0.95]] };
  function hConAlfa(rng, banco = 'ahoraTu') {
    const [fo, C, a] = rng.elegir(HA[banco] || HA.ahoraTu), x = red(C * a / 100), hcl = 0.001;
    return { correcta: molL(x), clave: x, _datos: { fo, C, a, hcl },
      enunciado: ['Una solución de ', fo, ' tiene ', v('o', molL(C)), ` y se ioniza ${pct(a)}.`],
      pregunta: ['¿Qué concentración de H⁺ tiene?'], datos: [D2.alfa],
      errores: [errN('E04', C, molL, t => `Bien para un ácido fuerte, que suelta todos sus H⁺. Pero este se ioniza solo ${pct(a)}: no llega a ${t}`),
        errN('QM-QUEDA', red(C * (100 - a) / 100), molL, t => `Bien que usas el porcentaje. Pero ${t} es el ácido que quedó entero; los H⁺ salen de la parte ionizada`),
        errN('QM-SIN-CIEN', red(C * a), molL, t => `Bien que multiplicas C por α. Pero ${pct(a)} es ${fmt(a / 100, 4)} en decimal: sin dividir entre 100 sale ${t}`),
        errN('QM-INV', red(C / a), molL, t => `Bien que usas los dos datos. Pero se multiplica: dividir C entre ${fmt(a, 2)} da ${t}`),
        errN('QM-COMA', red(x / 10), molL, t => `Bien que multiplicas C por α en decimal. Pero ${pct(a)} es ${fmt(a / 100, 4)}: con la coma un lugar de más sale ${t}`)],
      solucion: [[`De cada 100 moléculas se ionizan ${fmt(a, 2)}: se multiplica C por ${fmt(a / 100, 4)}.`], [`[H⁺] = ${fmt(a / 100, 4)} · ${cn(C)} = `, String(molL(x))]],
      pasos: [paso('pide', 'Piden cuántos moles de H⁺ hay en cada litro.'),
        paso('datos', ['Hay ', v('o', molL(C)), ` de ${fo} y se ioniza ${pct(a)}.`]),
        paso('regla', 'Del grado de ionización se despeja [H⁺]: la parte ionizada de lo disuelto.', ['[H⁺] = α · C']),
        paso('cuentas', `${pct(a)} es ${fmt(a / 100, 4)} en decimal.`, [`[H⁺] = ${fmt(a / 100, 4)} · ${cn(C)} = `, String(molL(x))]),
        paso('sentido', `Un HCl de solo ${molL(hcl)}, fuerte y diluido, tiene ${x > hcl ? 'menos' : 'más'} H⁺ que esta solución: fuerte no es concentrado.`)],
      respuesta: ['[H⁺] = ', String(molL(x))] };
  }
  // [fórmula, base conjugada, K_a]
  const KAS = [['HF', 'F⁻', 6.8e-4], ['HNO₂', 'NO₂⁻', 4.5e-4], ['HCOOH', 'HCOO⁻', 1.8e-4], ['CH₃COOH', 'CH₃COO⁻', 1.8e-5], ['HClO', 'ClO⁻', 3.0e-8], ['HCN', 'CN⁻', 4.9e-10]];
  const TRIOS = { ahoraTu: [[0, 3, 4, 5], [1, 3, 4, 5], [0, 2, 4, 5], [1, 2, 3, 5], [0, 2, 3, 4], [1, 2, 4, 5], [0, 1, 3, 5]], resuelve: [[2, 3, 4, 5], [0, 1, 4, 5]] };
  function ordenarFuerza(rng, banco = 'ahoraTu') {
    const lista = rng.barajar(rng.elegir(TRIOS[banco] || TRIOS.ahoraTu).map(i => KAS[i])), orden = lista.slice().sort((p, q) => q[2] - p[2]);
    const pideBase = rng.moneda(), fuerte = orden[0], debil = orden[orden.length - 1], bien = pideBase ? debil[1] : fuerte[0];
    const mant = lista.slice().sort((p, q) => partes(q[2]).m - partes(p[2]).m)[0];
    const datosK = `K_a: ${lista.map(x => `${x[0]}, ${sci(x[2])}`).join('; ')}`;
    const errores = pideBase
      ? [err('QM-CONJ-IGUAL', fuerte[1], `Bien que ${fuerte[0]} es el ácido más fuerte. Pero el ácido más fuerte suelta su H⁺ con facilidad, y su base, ${fuerte[1]}, casi no lo recupera: es la más débil`),
        ...orden.slice(1, -1).map(x => err('QM-MEDIO', x[1], `Bien que ${x[1]} es una base conjugada. Pero su ácido, ${x[0]}, tiene K_a = ${sci(x[2])}, mayor que el de ${debil[0]}: no es el más débil`))]
      : [err('QM-EXP-REVES', debil[0], `Bien que miras los exponentes. Pero ${sci(debil[2])} es el número más chico: ${debil[0]} es el ácido más débil`),
        ...orden.slice(1, -1).map(x => err(x === mant ? 'QM-MANTISA' : 'QM-MEDIO', x[0], x === mant
          ? `Bien que comparas los números. Pero primero manda la potencia de 10: ${sci(x[2])} es menor que ${sci(fuerte[2])}`
          : `Bien que ${x[0]} es un ácido débil de la lista. Pero su K_a, ${sci(x[2])}, es menor que ${sci(fuerte[2])}`))];
    return { correcta: bien, clave: bien, _datos: { lista: lista.map(x => [x[0], x[2]]), pideBase },
      enunciado: [`Se comparan cuatro ácidos débiles: ${lista.map(x => x[0]).join(', ')}.`],
      pregunta: [pideBase ? `¿Cuál de sus bases conjugadas es la más fuerte: ${lista.slice(0, -1).map(x => x[1]).join(', ')} o ${lista[lista.length - 1][1]}?` : '¿Cuál es el ácido más fuerte?'], datos: [datosK, D2.fuerza],
      errores,
      solucion: [[pideBase ? `El K_a más chico es el de ${debil[0]}, ${sci(debil[2])}: es el ácido más débil, y su base conjugada, la más fuerte.` : `El K_a más grande es el de ${fuerte[0]}: primero se compara la potencia de 10 y después el número que la acompaña.`],
        [orden.map(x => x[0]).join(' > ')]],
      pasos: [paso('pide', pideBase ? 'Piden la base conjugada que recibe un H⁺ con más facilidad.' : 'Piden el ácido que más se ioniza.'),
        paso('datos', `${datosK}.`),
        paso('regla', 'A mayor K_a, más fuerte es el ácido; y cuanto más fuerte es un ácido, más débil es su base conjugada.'),
        paso('aplica', 'Ordeno los ácidos del K_a mayor al menor: primero la potencia de 10, después el número que la acompaña.', [orden.map(x => x[0]).join(' > ')]),
        paso('sentido', pideBase ? `${debil[0]} casi no suelta su H⁺: por eso ${debil[1]} lo recibe con facilidad.` : `${fuerte[0]} es el más fuerte de estos cuatro, y aun así es un ácido débil: se ioniza solo en parte.`)],
      respuesta: [bien] };
  }

  // =====================================================================================================================
  // ---- Idea 3: la escala de pH ----
  const D3 = {
    ph: 'pH = −log [H⁺], con [H⁺] en mol/L',
    poh: 'pOH = −log [OH⁻]',
    suma: 'A 25 °C: pH + pOH = 14',
    pot: 'El logaritmo de una potencia de 10 es su exponente: log 10⁻⁹ = −9',
    fuerte: 'Un ácido fuerte se ioniza por completo: cada fórmula entrega θ iones H⁺',
    baseF: 'Una base fuerte se disocia por completo: cada fórmula entrega θ iones OH⁻',
    logs: 'log 2 = 0,30; log 3 = 0,48; log 5 = 0,70',
    prod: 'log (a · b) = log a + log b',
  };
  const LOG = { 2: 0.3, 3: 0.48, 5: 0.7, 6: 0.78, 7: 0.85, 1.2: 0.08, 1.4: 0.15, 1.5: 0.18, 2.1: 0.32 };
  const ACF = { ahoraTu: ['HCl', 'HNO₃', 'HBr', 'HClO₄'], resuelve: ['HI', 'HCl'] };
  function phFuerte(rng, banco = 'ahoraTu') {
    const fo = rng.elegir(ACF[banco] || ACF.ahoraTu), k = banco === 'resuelve' ? rng.elegir([2, 4]) : rng.elegir([1, 2, 3, 4]), C = 10 ** -k, s = MA.solucion({ acido: C });
    const p = Math.round(s.aprox.pH);
    return { correcta: pH2(p), clave: p, esPH: true, _datos: { fo, C },
      enunciado: ['Una solución de ', fo, ', un ácido fuerte, tiene ', v('o', molL(C)), '.'],
      pregunta: ['¿Cuál es su pH?'], datos: [D3.ph, D3.pot, D3.fuerte.replace('θ iones H⁺', 'θ iones H⁺ (aquí θ = 1)')],
      errores: [errN('AB7', 14 - p, pH2, t => `Bien que el pH y el pOH suman 14. Pero ${t} es el pOH; con [H⁺] se calcula el pH directo`),
        errN('QM-CEROS', p - 1, pH2, t => `Bien que cuentas los ceros de ${cn(C)}. Pero el exponente cuenta también la cifra del 1: ${cn(C)} es 10${sup(-p)}, no pH ${t}`),
        errN('QM-CEROS', p + 1, pH2, t => `Bien que pasas ${cn(C)} a potencia de 10. Pero es 10${sup(-p)}: una posición menos que pH ${t}`),
        errN('QM-SIGNO', -p, pH2, t => `Bien el logaritmo: log ${sci(C)} = ${t}. Pero el pH lleva un signo menos delante que lo vuelve positivo`)],
      solucion: [[`El ${fo} se ioniza entero: [H⁺] = ${molL(C)} = ${sci(C)} mol/L. El pH es el exponente con el signo cambiado.`], [`pH = −log ${sci(C)} = `, v('h', pH2(p))]],
      pasos: [paso('pide', 'Piden el pH de un ácido fuerte.'),
        paso('datos', ['El ácido es fuerte y tiene ', v('o', molL(C)), '.']),
        paso('regla', 'Un ácido fuerte entrega todos sus H⁺; el pH es menos el logaritmo de su concentración.', ['pH = −log [H⁺]']),
        paso('cuentas', `Como se ioniza entero, [H⁺] es ${sci(C)} mol/L, y el logaritmo de una potencia de 10 es su exponente.`, [`pH = −log ${sci(C)} = `, v('h', pH2(p))]),
        paso('sentido', 'Es menor que 7: la solución es ácida, como debe ser.')],
      respuesta: ['pH = ', v('h', pH2(p))] };
  }
  // [fórmula, θ, C]: [OH⁻] = θ · C es una potencia de 10.
  const BF = { ahoraTu: [['NaOH', 1, 0.01], ['KOH', 1, 0.001], ['NaOH', 1, 0.1], ['Ca(OH)₂', 2, 0.005], ['Ba(OH)₂', 2, 0.05], ['Ca(OH)₂', 2, 0.0005], ['KOH', 1, 0.0001]],
    resuelve: [['Ba(OH)₂', 2, 0.005], ['NaOH', 1, 0.001]] };
  function phBase(rng, banco = 'ahoraTu') {
    const [fo, th, C] = rng.elegir(BF[banco] || BF.ahoraTu), s = MA.solucion({ base: C, theta: th }), OH = red(th * C), pOH = Math.round(s.aprox.pOH), p = 14 - pOH;
    return { correcta: pH2(p), clave: p, esPH: true, _datos: { fo, th, C },
      enunciado: ['Una solución de ', fo, ', una base fuerte, tiene ', v('o', molL(C)), '.'],
      pregunta: ['¿Cuál es su pH a 25 °C?'], datos: [D3.poh, D3.suma, `${D3.baseF}${th === 2 ? ` (en ${fo}, θ = 2)` : ` (en ${fo}, θ = 1)`}`],
      errores: [errN('AB7', pOH, pH2, t => `Bien el −log [OH⁻] = ${t}. Pero eso es el pOH; el pH sale de restarlo de 14`),
        errN('QM-SIETE', 7 + pOH, pH2, t => `Bien que una base queda por encima de 7. Pero el pOH se resta de 14, no se suma a 7: así sale ${t}`),
        th === 2 ? errN('QM-SIN-THETA', red(s.errores.sinTheta), pH2, t => `Bien el camino por el pOH. Pero cada ${fo} entrega 2 OH⁻: con [OH⁻] = ${cn(C)} mol/L sale ${t}`) : null,
        errN('QM-CEROS', 14 - (pOH - 1), pH2, t => `Bien restar de 14. Pero ${cn(OH)} es 10${sup(-pOH)}: con pOH ${pOH - 1} sale ${t}`)],
      solucion: [[`Cada ${fo} entrega ${th === 2 ? '2' : 'un'} OH⁻: [OH⁻] = ${molL(OH)}, así que pOH = ${pOH}. El pH es lo que falta para 14.`], [`pH = 14 − ${pOH} = `, v('h', pH2(p))]],
      pasos: [paso('pide', 'Piden el pH de una base fuerte.'),
        paso('datos', ['La base tiene ', v('o', molL(C)), ` y cada fórmula entrega ${th === 2 ? '2' : '1'} OH⁻.`]),
        paso('regla', 'Con una base se halla primero el pOH, y el pH es lo que falta para 14.', ['pOH = −log [OH⁻]', '   ·   ', 'pH + pOH = 14']),
        paso('cuentas', th === 2 ? 'Primero los OH⁻ por litro, con θ = 2; después el pOH.' : 'Primero los OH⁻ por litro; después el pOH.', [`[OH⁻] = ${th} · ${cn(C)} = `, String(molL(OH))]),
        paso('cuentas', `${cn(OH)} es ${sci(OH)}: el pOH es ${pOH}.`, [`pH = 14 − ${pOH} = `, v('h', pH2(p))]),
        paso('sentido', 'Es mayor que 7: la solución es básica.')],
      respuesta: ['pH = ', v('h', pH2(p))] };
  }
  const PARES_PH = { ahoraTu: [[2, 4, 'el jugo de limón', 'el jugo de tomate'], [3, 6, 'el vinagre', 'la leche'], [5, 6, 'el café', 'la leche'], [1, 4, 'un limpiador de sarro', 'el jugo de tomate'],
    [2, 5, 'el jugo de limón', 'el café'], [4, 7, 'el jugo de tomate', 'el agua pura'], [3, 5, 'el vinagre', 'el café']], resuelve: [[4, 6, 'el jugo de naranja', 'la leche'], [2, 6, 'el jugo de limón', 'la leche']] };
  function vecesPH(rng, banco = 'ahoraTu') {
    const [a, b, na, nb] = rng.elegir(PARES_PH[banco] || PARES_PH.ahoraTu), r = MA.razonH(a, b), x = Math.round(r.veces), veces = y => `${fmt(y, 4).replace(/\B(?=(\d{3})+(?!\d))/g, y >= 10000 ? ' ' : '')} veces`;
    return { correcta: veces(x), clave: x, _datos: { a, b },
      enunciado: [`Se mide el pH de dos muestras: ${na} marca `, v('h', `pH ${a}`), ` y ${nb}, `, v('h', `pH ${b}`), '.'],
      pregunta: [`¿Cuántas veces más H⁺ por litro tiene ${na}?`], datos: [D3.ph, D3.pot],
      errores: [errN('AB8', b - a === 1 ? null : b - a, veces, t => `Bien que restas los pH: ${b} − ${a}. Pero esa resta es un exponente: no son ${t}, sino 10 elevado a ${b - a}`),
        errN('QM-DIEZ-POR', 10 * (b - a), veces, t => `Bien que cada unidad de pH vale un factor 10. Pero los factores se multiplican, no se suman: ${t} sale de 10 por ${b - a}`),
        errN('E07', red(b / a), veces, t => `Bien que comparas los dos pH. Pero dividirlos da ${t}: el pH es un exponente, y lo que se compara son las potencias`),
        errN('QM-CUENTA-PUNTAS', x * 10, veces, t => `Bien que cada unidad de pH vale un factor 10. Pero de ${a} a ${b} hay ${b - a === 1 ? 'una unidad' : `${b - a} unidades`}, no ${b - a + 1}: con una de más sale ${t}`),
        errN('AB5', red(1 / x), veces, t => `Bien la potencia de 10. Pero el pH menor es el de más H⁺: ${na} tiene más, no ${t}`)],
      solucion: [[`[H⁺] es 10${sup(-a)} mol/L en una muestra y 10${sup(-b)} en la otra. Se dividen: los exponentes se restan.`], [`10${sup(-a)} / 10${sup(-b)} = 10${sup(b - a)} = `, veces(x)]],
      pasos: [paso('pide', `Piden comparar los H⁺ por litro de ${na} con los de ${nb}.`),
        paso('datos', ['Los pH son ', v('h', String(a)), ' y ', v('h', String(b)), '.']),
        paso('regla', 'De la definición se despeja [H⁺]: es 10 elevado a menos el pH.', ['[H⁺] = 10⁻ᵖᴴ']),
        paso('cuentas', 'Divido las dos concentraciones: al dividir potencias de 10, los exponentes se restan.', [`10${sup(-a)} / 10${sup(-b)} = 10${sup(b - a)} = `, veces(x)]),
        paso('sentido', `Cada unidad de pH es un factor 10: ${b - a} unidades son ${veces(x)}, no ${b - a} veces.`)],
      respuesta: [veces(x)] };
  }
  // [fórmula, tipo, θ, C]: [H⁺] o [OH⁻] = m × 10⁻ᵏ, con m = 2, 3 o 5.
  const PL = { ahoraTu: [['H₂SO₄', 'acido', 2, 0.001], ['HCl', 'acido', 1, 0.005], ['HNO₃', 'acido', 1, 0.03], ['H₂SO₄', 'acido', 2, 0.01], ['H₂SO₄', 'acido', 2, 0.0025], ['Ba(OH)₂', 'base', 2, 0.001],
    ['NaOH', 'base', 1, 0.05], ['HCl', 'acido', 1, 0.0002], ['Ca(OH)₂', 'base', 2, 0.015]], resuelve: [['H₂SO₄', 'acido', 2, 0.015], ['KOH', 'base', 1, 0.002]] };
  function phLog(rng, banco = 'ahoraTu') {
    const [fo, tipo, th, C] = rng.elegir(PL[banco] || PL.ahoraTu), ac = tipo === 'acido', s = MA.solucion({ [tipo]: C, theta: th });
    const X = red(th * C), { m, e } = partes(X), k = -e, lg = LOG[m], pX = red(k - lg), p = ac ? pX : red(14 - pX), ion = ac ? 'H⁺' : 'OH⁻', pn = ac ? 'pH' : 'pOH';
    if (Math.abs(p - s.pH) > 0.011) throw new Error(`${ID}: el pH de academia (${p}) se aleja del motor (${s.pH})`);
    return { correcta: pH2(p), clave: p, esPH: true, _datos: { fo, clase: tipo, th, C },
      enunciado: ['Una solución de ', fo, `, ${ac ? 'un ácido fuerte' : 'una base fuerte'}, tiene `, v('o', molL(C)), '.'],
      pregunta: ['¿Cuál es su pH a 25 °C?'], datos: [ac ? D3.ph : D3.poh, ...(ac ? [] : [D3.suma]), `${ac ? D3.fuerte : D3.baseF} (en ${fo}, θ = ${th})`, `log ${m} = ${lg2(lg)}`, D3.prod],
      errores: [errN('QM-SIGNO-LOG', ac ? red(k + lg) : red(14 - (k + lg)), pH2, t => `Bien que separas ${fmt(m, 1)} y 10${sup(-k)}. Pero −log (${fmt(m, 1)} × 10${sup(-k)}) es ${k} − ${lg2(lg)}; con ${k} + ${lg2(lg)} sale ${t}`),
        errN('QM-SOLO-EXP', ac ? k : 14 - k, pH2, t => `Bien la potencia 10${sup(-k)}. Pero falta el ${fmt(m, 1)} que la acompaña: sin su logaritmo sale ${t}`),
        th === 2 ? errN('QM-SIN-THETA', red(s.errores.sinTheta), pH2, t => `Bien la definición. Pero cada ${fo} entrega 2 ${ion}: con ${cn(C)} mol/L de ${ion} sale ${t}`) : null,
        errN('QM-CEROS', ac ? red(k - 1 - lg) : red(14 - (k - 1 - lg)), pH2, t => `Bien el logaritmo de ${fmt(m, 1)}. Pero ${cn(X)} es ${fmt(m, 1)} × 10${sup(-k)}, no ${fmt(m, 1)} × 10${sup(-k + 1)}: con ese exponente sale ${t}`),
        ac ? errN('AB7', red(14 - p), pH2, t => `Bien que el pH y el pOH suman 14. Pero ${t} es el pOH: con [H⁺] el pH sale directo`) : errN('AB7', pX, pH2, t => `Bien el −log [OH⁻] ≈ ${t}. Pero eso es el pOH; el pH es lo que falta para 14`)],
      solucion: [[`Cada ${fo} entrega ${th === 2 ? '2' : 'un'} ${ion}: [${ion}] = ${cn(X)} mol/L, que es ${fmt(m, 1)} × 10${sup(-k)}. El logaritmo del producto es la suma de los dos logaritmos${ac ? '' : `, y eso da un pOH de ${pH2(pX)}`}.`],
        ac ? [`pH = ${k} − ${lg2(lg)} = `, v('h', pH2(p))] : [`pH = 14 − ${pH2(pX)} = `, v('h', pH2(p))]],
      pasos: [paso('pide', `Piden el pH de ${ac ? 'un ácido fuerte' : 'una base fuerte'} cuya concentración no es una potencia exacta de 10.`),
        paso('datos', ['Tiene ', v('o', molL(C)), ` y cada fórmula entrega ${th} ${ion}; log ${fmt(m, 1)} = ${lg2(lg)}.`]),
        paso('regla', ac ? 'El pH es menos el logaritmo de [H⁺].' : 'Con una base se halla el pOH con [OH⁻], y el pH es lo que falta para 14.', ac ? ['pH = −log [H⁺]'] : ['pOH = −log [OH⁻]', '   ·   ', 'pH + pOH = 14']),
        paso('cuentas', `Primero los ${ion} por litro.`, [`[${ion}] = ${th} · ${cn(C)} = `, String(`${fmt(m, 1)} × 10${sup(-k)} mol/L`)]),
        paso('cuentas', `El logaritmo de ${fmt(m, 1)} × 10${sup(-k)} es ${lg2(lg)} − ${k}; se le cambia el signo.`, [`${pn} = ${k} − ${lg2(lg)} = `, ac ? v('h', pH2(pX)) : pH2(pX)]),
        ...(ac ? [] : [paso('cuentas', 'Y el pH es lo que falta para 14.', [`pH = 14 − ${pH2(pX)} = `, v('h', pH2(p))])]),
        paso('sentido', ac ? `Queda entre ${k - 1} y ${k}, porque [H⁺] está entre 10${sup(-k)} y 10${sup(-k + 1)} mol/L.` : `Es mayor que 7, y queda entre ${14 - k} y ${14 - k + 1}.`)].slice(0, 6),
      respuesta: ['pH ≈ ', v('h', pH2(p))] };
  }
  // [fórmula, tipo, pH inicial, veces que se diluye]
  const DL = { ahoraTu: [['HCl', 'acido', 2, 10], ['HCl', 'acido', 1, 100], ['HNO₃', 'acido', 3, 10], ['NaOH', 'base', 12, 10], ['KOH', 'base', 13, 100], ['HCl', 'acido', 2, 1000], ['NaOH', 'base', 11, 10]],
    resuelve: [['HNO₃', 'acido', 1, 1000], ['KOH', 'base', 12, 100]] };
  function diluirPH(rng, banco = 'ahoraTu') {
    const [fo, tipo, p0, fac] = rng.elegir(DL[banco] || DL.ahoraTu), ac = tipo === 'acido', C = ac ? 10 ** -p0 : 10 ** -(14 - p0), r = MA.diluir({ [tipo]: C }, fac);
    const p = Math.round(r.despues.aprox.pH), lf = Math.round(Math.log10(fac)), ion = ac ? 'H⁺' : 'OH⁻';
    return { correcta: pH2(p), clave: p, esPH: true, _datos: { fo, clase: tipo, p0, fac },
      enunciado: ['Una solución de ', fo, `, ${ac ? 'un ácido fuerte' : 'una base fuerte'}, tiene `, v('h', `pH ${p0}`), '. Se le agrega agua hasta que su volumen es ', v('i', `${fac} veces`), ' el inicial.'],
      pregunta: ['¿Qué pH queda?'], datos: [ac ? D3.ph : D3.poh, ...(ac ? [] : [D3.suma]), 'Al agregar agua, los moles de soluto no cambian: C₁ · V₁ = C₂ · V₂'],
      errores: [errN('AB5', red(r.errores.alReves), pH2, t => `Bien que el pH cambia en ${lf}. Pero al diluir hay menos ${ion} por litro y el pH se acerca a 7: no llega a ${t}, que se aleja`),
        errN('AB6', p0, pH2, t => `Bien que la sustancia es la misma. Pero ahora hay ${fac} veces menos ${ion} por litro: el pH no se queda en ${t}`),
        errN('QM-NEUTRO-AGUA', 7, pH2, t => `Bien que el pH se acerca a 7. Pero todavía hay ${ion} de sobra: para llegar a ${t} haría falta diluir muchísimo más`),
        errN('QM-DIVIDE-PH', (ac ? p0 * lf : p0 / lf) === p0 ? null : ac ? red(p0 * lf) : red(p0 / lf), pH2, t => `Bien que usas el factor ${fac}. Pero el factor cambia la concentración, no el pH directamente: así sale ${t}`)],
      solucion: [[`Con ${fac} veces más volumen, [${ion}] se divide entre ${fac}: ${lf === 1 ? 'es una potencia' : `son ${lf} potencias`} de 10, y el ${ac ? 'pH sube' : 'pOH sube y el pH baja'} ${lf}.`], [`pH = ${p0} ${ac ? '+' : '−'} ${lf} = `, v('h', pH2(p))]],
      pasos: [paso('pide', 'Piden el pH después de diluir.'),
        paso('datos', ['Empieza en ', v('h', `pH ${p0}`), ' y el volumen se hace ', v('i', `${fac} veces`), ' mayor.']),
        paso('regla', `Al diluir, los moles no cambian y la concentración se divide entre el factor. ${ac ? 'El pH es menos el logaritmo de [H⁺].' : 'Con una base se pasa por el pOH.'}`, ac ? ['pH = −log [H⁺]'] : ['pH + pOH = 14']),
        paso('cuentas', ac ? `[H⁺] pasa de 10${sup(-p0)} a 10${sup(-p0 - lf)} mol/L.` : `El pOH era ${14 - p0}: [OH⁻] pasa de 10${sup(-(14 - p0))} a 10${sup(-(14 - p0) - lf)} mol/L, y el pOH sube a ${14 - p0 + lf}.`,
          [ac ? `pH = −log 10${sup(-p0 - lf)} = ` : `pH = 14 − ${14 - p0 + lf} = `, v('h', pH2(p))]),
        paso('sentido', `El pH se acercó a 7 sin cruzarlo: una solución ${ac ? 'ácida' : 'básica'} diluida con agua sigue siendo ${ac ? 'ácida' : 'básica'}.`)],
      respuesta: ['pH = ', v('h', pH2(p))] };
  }

  // =====================================================================================================================
  // ---- Idea 4: la constante de acidez ----
  const D4 = {
    ka: 'Para HA ⇌ H⁺ + A⁻: K_a = [H⁺] · [A⁻] / [HA]',
    raiz: 'Si se ioniza menos del 5 %: [H⁺] = √(K_a · C)',
    raizB: 'Para una base débil que se ioniza menos del 5 %: [OH⁻] = √(K_b · C)',
    conj: 'En un par conjugado, a 25 °C: K_a · K_b = K_w = 10⁻¹⁴',
    desde: 'Si se ioniza menos del 5 %: K_a = [H⁺]² / C',
  };
  // [fórmula, nombre de la constante, K, C, tipo]: K · C es un cuadrado exacto y se ioniza menos del 5 %.
  const DB = {
    ahoraTu: [['CH₃COOH', 1.8e-5, 0.5, 'acido'], ['CH₃COOH', 1.8e-5, 0.02, 'acido'], ['HNO₂', 4.5e-4, 0.5, 'acido'], ['HCN', 4.9e-10, 0.1, 'acido'], ['HCN', 4.9e-10, 0.4, 'acido'],
      ['HClO', 3.0e-8, 0.12, 'acido'], ['HClO', 3.0e-8, 0.03, 'acido'], ['HCOOH', 1.8e-4, 0.2, 'acido'], ['NH₃', 1.8e-5, 0.5, 'base'], ['NH₃', 1.8e-5, 0.02, 'base']],
    resuelve: [['CH₃COOH', 1.8e-5, 2, 'acido'], ['HCN', 4.9e-10, 0.9, 'acido'], ['HClO', 3.0e-8, 0.48, 'acido'], ['NH₃', 1.8e-5, 2, 'base']],
  };
  function debil(rng, banco, soloAcido) {
    const lista = (DB[banco] || DB.ahoraTu).filter(x => !soloAcido || x[3] === 'acido'), [fo, K, C, tipo] = rng.elegir(lista), ac = tipo === 'acido';
    const s = MA.solucion(ac ? { acido: C, Ka: K } : { base: C, Kb: K }), x = sciNum(Math.sqrt(K * C));
    if (!s.aproxValida || Math.abs(x - Math.sqrt(K * C)) > 1e-9 * x) throw new Error(`${ID}: ${fo} ${C} no da un cuadrado exacto o se ioniza más del 5 %`);
    return { fo, K, C, ac, s, x, kn: ac ? 'K_a' : 'K_b', ion: ac ? 'H⁺' : 'OH⁻' };
  }
  function hDebil(rng, banco = 'ahoraTu') {
    const { fo, K, C, ac, x, kn, ion } = debil(rng, banco), prod = red(K * C);
    return { correcta: molL(x), clave: x, _datos: { fo, K, C, clase: ac ? 'acido' : 'base' },
      enunciado: ['Una solución de ', fo, `, ${ac ? 'un ácido débil' : 'una base débil'}, tiene `, v('o', molL(C)), '.'],
      pregunta: [`¿Cuál es su concentración de ${ion}?`], datos: [`${kn} de ${fo} = ${sci(K)}`, ac ? D4.raiz : D4.raizB],
      errores: [errN('QM-SIN-RAIZ', prod, molL, t => `Bien el producto de ${kn} por C. Pero ese producto es [${ion}]²: sin sacar la raíz queda ${t}`),
        errN('E04', C, molL, t => `Bien para ${ac ? 'un ácido fuerte' : 'una base fuerte'}, que se ioniza por completo. Pero ${fo} es débil: no llega a ${t}`),
        errN('QM-SIN-C', sciNum(Math.sqrt(K)), molL, t => `Bien la raíz. Pero adentro va ${kn} por C: la raíz de ${kn} solo da ${t}`),
        errN('QM-DIVIDE', sciNum(Math.sqrt(K / C)), molL, t => `Bien la raíz y los dos datos. Pero se multiplican: con ${kn} entre C sale ${t}`)],
      solucion: [[`Es ${ac ? 'un ácido' : 'una base'} débil: se usa su constante. El producto de ${kn} por C es ${sci(prod)}, y su raíz es [${ion}].`], [`[${ion}] = √(${sci(K)} · ${cn(C)}) = `, String(molL(x))]],
      pasos: [paso('pide', `Piden los moles de ${ion} por litro de ${ac ? 'un ácido' : 'una base'} débil.`),
        paso('datos', ['Hay ', v('o', molL(C)), ` de ${fo} y su ${kn} es ${sci(K)}.`]),
        paso('regla', `Como se ioniza poco, casi todo ${fo} sigue entero y [${ion}] es la raíz de la constante por la concentración.`, [`[${ion}] = √(${kn} · C)`]),
        paso('cuentas', 'Primero el producto.', [`${sci(K)} · ${cn(C)} = ${sci(prod)}`]),
        paso('cuentas', 'Después su raíz.', [`[${ion}] = √(${sci(prod)}) = `, String(molL(x))]),
        paso('sentido', `Se ionizó ${pct(red(100 * x / C))} de lo disuelto: menos del 5 %, así que la aproximación vale.`)],
      respuesta: [`[${ion}] = `, String(molL(x))] };
  }
  function phDebil(rng, banco = 'ahoraTu') {
    const { fo, K, C, ac, s, x, kn, ion } = debil(rng, banco), { m, e } = partes(x), k = -e, lg = LOG[m], pX = red(k - lg), p = ac ? pX : red(14 - pX);
    if (lg === undefined || Math.abs(p - s.pH) > 0.02) throw new Error(`${ID}: falta el logaritmo de ${m} o el pH (${p}) se aleja del motor (${s.pH})`);
    const fuerte = ac ? red(s.errores.comoFuerte) : red(s.errores.comoFuerte);
    return { correcta: pH2(p), clave: p, esPH: true, _datos: { fo, K, C, clase: ac ? 'acido' : 'base' },
      enunciado: ['Una solución de ', fo, `, ${ac ? 'un ácido débil' : 'una base débil'}, tiene `, v('o', molL(C)), '.'],
      pregunta: ['¿Cuál es su pH a 25 °C?'], datos: [`${kn} de ${fo} = ${sci(K)}`, ac ? D4.raiz : D4.raizB, ac ? D3.ph : `${D3.poh}; pH + pOH = 14`, `log ${fmt(m, 1)} = ${lg2(lg)}`],
      errores: [errN('E04', fuerte, pH2, t => `Bien para ${ac ? 'un ácido fuerte' : 'una base fuerte'}: con [${ion}] = C sale ${t}. Pero ${fo} es débil y se ioniza solo en parte`),
        errN('QM-SIGNO-LOG', ac ? red(k + lg) : red(14 - (k + lg)), pH2, t => `Bien [${ion}] = ${sci(x)} mol/L. Pero su −log es ${k} − ${lg2(lg)}; con ${k} + ${lg2(lg)} sale ${t}`),
        ac ? errN('QM-SOLO-EXP', k, pH2, t => `Bien el exponente de ${sci(x)}. Pero falta el logaritmo de ${fmt(m, 1)}: sin él sale ${t}`)
          : errN('AB7', pX, pH2, t => `Bien el −log [OH⁻] ≈ ${t}. Pero eso es el pOH; el pH es lo que falta para 14`),
        errN('QM-SIN-RAIZ', ac ? red(-Math.log10(K * C)) : red(14 + Math.log10(K * C)), pH2, t => `Bien el producto de ${kn} por C. Pero falta su raíz: con ${sci(red(K * C))} como [${ion}] sale ${t}`)],
      solucion: [[`[${ion}] es la raíz de ${kn} por C: ${sci(x)} mol/L. Su −log es ${k} − ${lg2(lg)}${ac ? '' : `: el pOH es ${pH2(pX)}, y el pH, lo que falta para 14`}.`],
        ac ? [`pH = ${k} − ${lg2(lg)} = `, v('h', pH2(p))] : [`pH = 14 − ${pH2(pX)} = `, v('h', pH2(p))]],
      pasos: [paso('pide', `Piden el pH de ${ac ? 'un ácido' : 'una base'} débil: primero hace falta [${ion}].`),
        paso('datos', ['Hay ', v('o', molL(C)), ` de ${fo}; ${kn} = ${sci(K)} y log ${fmt(m, 1)} = ${lg2(lg)}.`]),
        paso('regla', `Con la constante se halla [${ion}], y con su logaritmo, el ${ac ? 'pH' : 'pOH'}.`, [`[${ion}] = √(${kn} · C)`]),
        paso('cuentas', 'La raíz del producto.', [`[${ion}] = √(${sci(K)} · ${cn(C)}) = `, String(`${sci(x)} mol/L`)]),
        paso('cuentas', ac ? 'Menos el logaritmo: el exponente menos el logaritmo del número que lo acompaña.' : 'El pOH es el exponente menos el logaritmo del número que lo acompaña; el pH, lo que falta para 14.',
          ac ? [`pH = ${k} − ${lg2(lg)} = `, v('h', pH2(p))] : [`pH = 14 − (${k} − ${lg2(lg)}) = `, v('h', pH2(p))]),
        paso('sentido', ac ? `Un ácido fuerte de la misma concentración tendría pH ${pH2(fuerte)}: el débil queda más cerca de 7.` : `Una base fuerte de la misma concentración tendría pH ${pH2(fuerte)}: la débil queda más cerca de 7.`)],
      respuesta: ['pH ≈ ', v('h', pH2(p))] };
  }
  // [especie de la que se da la constante, K, su conjugada, lo que se pide]
  const KC = { ahoraTu: [['CH₃COOH', 1.8e-5, 'CH₃COO⁻', 'K_b'], ['NH₃', 1.8e-5, 'NH₄⁺', 'K_a'], ['HF', 6.8e-4, 'F⁻', 'K_b'], ['HCN', 4.9e-10, 'CN⁻', 'K_b'], ['HClO', 3.0e-8, 'ClO⁻', 'K_b'], ['HNO₂', 4.5e-4, 'NO₂⁻', 'K_b'], ['HCOOH', 1.8e-4, 'HCOO⁻', 'K_b']],
    resuelve: [['C₆H₅COOH', 6.5e-5, 'C₆H₅COO⁻', 'K_b'], ['CH₃NH₂', 4.4e-4, 'CH₃NH₃⁺', 'K_a']] };
  function kConjugado(rng, banco = 'ahoraTu') {
    const [fo, K, cj, pide] = rng.elegir(KC[banco] || KC.ahoraTu), da = pide === 'K_b' ? 'K_a' : 'K_b', x = sciNum(KW / K), S = y => sci(y);
    return { correcta: S(x), clave: x, _datos: { fo, K, cj, pide },
      enunciado: [`A 25 °C, el ${da} de ${fo} es ${sci(K)}.`],
      pregunta: [`¿Cuánto vale el ${pide} de ${cj}, su ${pide === 'K_b' ? 'base conjugada' : 'ácido conjugado'}?`], datos: [D4.conj],
      errores: [errN('QM-CONJ-IGUAL', K, S, t => `Bien que las dos constantes van juntas. Pero no son iguales: su producto es K_w, y ${t} es la de ${fo}`),
        errN('QM-SIN-KW', sciNum(1 / K), S, t => `Bien que una sube cuando la otra baja. Pero el producto es K_w, no 1: con 1 entre ${da} sale ${t}`),
        errN('QM-MULT', sciNum(K * KW), S, t => `Bien que usas K_w. Pero se despeja dividiendo: multiplicar K_w por ${da} da ${t}`),
        errN('QM-KW', KW, S, t => `Bien que K_w entra en la cuenta. Pero ${t} es el producto de las dos constantes, no una de ellas`)],
      solucion: [[`${fo} y ${cj} son un par conjugado: el producto de sus constantes es K_w. Se despeja dividiendo.`], [`${pide} = 10⁻¹⁴ / (${sci(K)})`, ig(KW / K, x), S(x)]],
      pasos: [paso('pide', `Piden la constante de ${cj}, la pareja conjugada de ${fo}.`),
        paso('datos', `${da} de ${fo} = ${sci(K)}, a 25 °C.`),
        paso('regla', 'En un par conjugado, el producto de las dos constantes es la del agua.', ['K_a · K_b = K_w']),
        paso('cuentas', 'Despejo y divido.', [`${pide} = 10⁻¹⁴ / (${sci(K)})`, ig(KW / K, x), S(x)]),
        paso('sentido', `${K > 1e-7 ? `${fo} no es de los más débiles` : `${fo} es muy débil`}, y su pareja resulta ${x > 1e-7 ? 'bastante más fuerte que el agua' : 'muy débil'}: cuanto mayor es una constante, menor es la otra.`)],
      respuesta: [`${pide}`, ig(KW / K, x), S(x)] };
  }
  // [C, pH]: K_a = (10⁻ᵖᴴ)² / C
  const KP = { ahoraTu: [[0.1, 3], [0.2, 3], [0.05, 4], [0.25, 3], [0.4, 3], [0.1, 4], [0.5, 2], [0.02, 4]], resuelve: [[0.5, 3], [0.04, 4]] };
  function kaDesdePH(rng, banco = 'ahoraTu') {
    const [C, p] = rng.elegir(KP[banco] || KP.ahoraTu), x = 10 ** -p, K = sciNum(x * x / C), S = y => sci(y);
    return { correcta: S(K), clave: K, _datos: { C, p },
      enunciado: ['Una solución de un ácido débil HA tiene ', v('o', molL(C)), ' y su pH es ', v('h', String(p)), '.'],
      pregunta: ['¿Cuánto vale su K_a?'], datos: [D3.ph, D4.ka, 'Cada HA que se ioniza da un H⁺ y un A⁻; aquí se ioniza menos del 5 %'],
      errores: [errN('QM-SIN-CUADRADO', sciNum(x / C), S, t => `Bien [H⁺] = ${sci(x)} mol/L y la división entre C. Pero arriba van [H⁺] y [A⁻], que valen lo mismo: sin elevar al cuadrado sale ${t}`),
        errN('QM-SIN-C', x * x, S, t => `Bien [H⁺] · [A⁻] = ${t}. Pero falta dividir entre [HA], que es casi toda la concentración`),
        errN('QM-KA-ES-H', x, S, t => `Bien el paso del pH a [H⁺] = ${t}. Pero eso es una concentración; K_a sale de reemplazarla en su expresión`),
        errN('QM-MULT', sciNum(x * x * C), S, t => `Bien el producto [H⁺] · [A⁻]. Pero [HA] va dividiendo: multiplicar por C da ${t}`)],
      solucion: [[`Del pH: [H⁺] = ${sci(x)} mol/L, y [A⁻] vale lo mismo. Casi todo el HA sigue entero: [HA] ≈ ${cn(C)} mol/L.`], [`K_a = (${sci(x)})² / ${cn(C)} = `, S(K)]],
      pasos: [paso('pide', 'Piden la constante de acidez a partir de una medida de pH.'),
        paso('datos', ['Hay ', v('o', molL(C)), ' de HA y el pH es ', v('h', String(p)), '.']),
        paso('regla', 'K_a compara lo ionizado con lo que quedó entero, en el equilibrio.', ['K_a = [H⁺] · [A⁻] / [HA]']),
        paso('cuentas', `Del pH sale [H⁺] = ${sci(x)} mol/L; cada HA que se ioniza deja también un A⁻, así que [A⁻] vale lo mismo.`, [`[H⁺] · [A⁻] = (${sci(x)})² = ${sci(x * x)}`]),
        paso('cuentas', `Se ionizó muy poco: [HA] sigue en ${cn(C)} mol/L.`, [`K_a = ${sci(x * x)} / ${cn(C)} = `, S(K)]),
        paso('sentido', `Se ionizó ${pct(red(100 * x / C))}: menos del 5 %, así que tomar [HA] como ${cn(C)} mol/L está bien.`)],
      respuesta: ['K_a = ', S(K)] };
  }

  // =====================================================================================================================
  // ---- Idea 5: neutralizar es contar moles ----
  const D5 = {
    n: 'Moles de soluto: n = C · V, con V en litros (1 L = 1000 mL)',
    neu: 'Neutralización: H⁺ + OH⁻ → H₂O, uno con uno',
    theta: 'Moles de H⁺ de un ácido (o de OH⁻ de una base): n = θ · C · V',
    tot: 'Los volúmenes se suman; la concentración de lo que sobra es sus moles entre el volumen total',
  };
  const AC1 = ['HCl', 'HNO₃'], BA1 = ['NaOH', 'KOH'];
  // [C del ácido, mL del ácido, C de la base, mL de la base], ácido y base de θ = 1.
  const MZ1 = { ahoraTu: [[0.3, 100, 0.1, 100], [0.2, 50, 0.1, 50], [0.1, 40, 0.1, 60], [0.5, 20, 0.2, 80], [0.1, 150, 0.2, 50], [0.25, 40, 0.1, 60], [0.4, 25, 0.1, 75]], resuelve: [[0.2, 30, 0.1, 80], [0.6, 50, 0.4, 50]] };
  function molesSobran(rng, banco = 'ahoraTu') {
    const [Ca, Va, Cb, Vb] = rng.elegir(MZ1[banco] || MZ1.ahoraTu), fa = rng.elegir(AC1), fb = rng.elegir(BA1), m = MA.mezclar({ acido: { C: Ca, mL: Va }, base: { C: Cb, mL: Vb } });
    const nA = red(m.eqAcido), nB = red(m.eqBase), ex = red(m.exceso), ion = m.sobra === 'acido' ? 'H⁺' : 'OH⁻', otro = m.sobra === 'acido' ? 'OH⁻' : 'H⁺', T = (x, i) => `${mol(x)} de ${i}`;
    return { correcta: T(ex, ion), clave: T(ex, ion), _datos: { Ca, Va, Cb, Vb },
      enunciado: ['Se mezclan ', v('i', mL(Va)), ' de ', fa, ' ', v('o', molL(Ca)), ' con ', v('i', mL(Vb)), ' de ', fb, ' ', v('o', molL(Cb)), '.'],
      pregunta: ['¿Qué sobra después de la neutralización?'], datos: [D5.n, D5.neu],
      errores: [err('QM-SOBRA-REVES', T(ex, otro), `Bien la resta: sobran ${mol(ex)}. Pero había más ${ion} que ${otro}: lo que sobra es ${ion}, no ${T(ex, otro)}`),
        err('QM-SUMA', T(red(nA + nB), ion), `Bien los moles de cada uno. Pero al reaccionar se gastan uno con uno: se restan, y sumarlos da ${T(red(nA + nB), ion)}`),
        err('QM-RESTA-C', T(red(Math.abs(Ca - Cb)), Ca > Cb ? 'H⁺' : 'OH⁻'), `Bien que comparas el ácido con la base. Pero restaste las concentraciones: eso da ${T(red(Math.abs(Ca - Cb)), Ca > Cb ? 'H⁺' : 'OH⁻')}; se restan los moles, que dependen del volumen`),
        err('E09', 'Nada: queda neutra', 'Bien que el ácido y la base se neutralizan. Pero solo hasta que uno se acaba: aquí no hay los mismos moles de H⁺ que de OH⁻'),
        err('QM-MAYOR', T(Math.max(nA, nB), ion), `Bien que ${ion} es lo que sobra. Pero ${mol(Math.max(nA, nB))} es todo lo que había: una parte se gastó con el ${otro}`)],
      solucion: [[`Hay ${mol(nA)} de H⁺ y ${mol(nB)} de OH⁻. Se gastan uno con uno hasta que se acaba el ${otro}; se restan.`], [`${cn(Math.max(nA, nB))} − ${cn(Math.min(nA, nB))} = `, v('f', T(ex, ion))]],
      pasos: [paso('pide', 'Piden qué ion queda sin pareja después de mezclar, y cuántos moles.'),
        paso('datos', [v('i', mL(Va)), ' de ácido ', v('o', molL(Ca)), ' y ', v('i', mL(Vb)), ' de base ', v('o', molL(Cb)), '.']),
        paso('regla', 'Cada H⁺ reacciona con un OH⁻ y forma agua. Se cuentan los moles de cada uno y se restan.', ['n = C · V']),
        paso('cuentas', 'Moles de H⁺, con el volumen en litros.', [`n = ${cn(Ca)} · ${fmt(Va / 1000, 3)} = `, v('f', `${mol(nA)}`)]),
        paso('cuentas', 'Moles de OH⁻.', [`n = ${cn(Cb)} · ${fmt(Vb / 1000, 3)} = `, v('f', `${mol(nB)}`)]),
        paso('cuentas', `Se acaba el ${otro} y sobra ${ion}.`, [`${cn(Math.max(nA, nB))} − ${cn(Math.min(nA, nB))} = `, v('f', T(ex, ion))])],
      respuesta: ['Sobran ', v('f', T(ex, ion))] };
  }
  // Sobra ácido y el exceso entre el volumen total es una potencia de 10.
  const MZ2 = { ahoraTu: [[0.3, 100, 0.1, 100], [0.12, 50, 0.1, 50], [0.1, 55, 0.1, 45], [0.5, 30, 0.2, 70], [0.25, 100, 0.05, 100], [0.11, 100, 0.09, 100], [0.06, 50, 0.04, 50], [0.012, 500, 0.01, 500]],
    resuelve: [[0.15, 80, 0.1, 20], [0.07, 50, 0.05, 50]] };
  function phMezcla(rng, banco = 'ahoraTu') {
    const [Ca, Va, Cb, Vb] = rng.elegir(MZ2[banco] || MZ2.ahoraTu), fa = rng.elegir(AC1), fb = rng.elegir(BA1), m = MA.mezclar({ acido: { C: Ca, mL: Va }, base: { C: Cb, mL: Vb } });
    const nA = red(m.eqAcido), nB = red(m.eqBase), ex = red(m.exceso), H = red(m.excesoH), p = Math.round(m.pH), Vt = red(m.mL / 1000);
    if (m.sobra !== 'acido' || Math.abs(m.pH - p) > 1e-6) throw new Error(`${ID}: la mezcla ${[Ca, Va, Cb, Vb]} no da un pH entero con exceso de ácido`);
    return { correcta: pH2(p), clave: p, esPH: true, _datos: { Ca, Va, Cb, Vb },
      enunciado: ['Se mezclan ', v('i', mL(Va)), ' de ', fa, ' ', v('o', molL(Ca)), ' con ', v('i', mL(Vb)), ' de ', fb, ' ', v('o', molL(Cb)), '.'],
      pregunta: ['¿Cuál es el pH de la mezcla?'], datos: [D5.n, D5.neu, D5.tot, D3.ph],
      errores: [errN('AB9', 7, pH2, t => `Bien que el ácido y la base se neutralizan. Pero no hay los mismos moles: sobra H⁺, y el pH no queda en ${t}`),
        errN('E16', red(m.errores.sinSumarVolumenes), pH2, t => `Bien el exceso, ${mol(ex)} de H⁺. Pero está repartido en los ${fmt(m.mL, 0)} mL de la mezcla: con solo los ${fmt(Va, 0)} mL del ácido sale ${t}`),
        errN('QM-SIN-V', red(-Math.log10(ex)), pH2, t => `Bien el exceso, ${mol(ex)} de H⁺. Pero el pH usa moles por litro: sin dividir entre el volumen sale ${t}`),
        errN('QM-RESTA-C', red(-Math.log10(Math.abs(Ca - Cb))), pH2, t => `Bien que comparas el ácido con la base. Pero restaste las concentraciones y no los moles: así sale ${t}`),
        errN('AB7', 14 - p, pH2, t => `Bien toda la cuenta del exceso. Pero lo que sobra es H⁺: su −log ya es el pH, y ${t} sería el pOH`)],
      solucion: [[`Hay ${mol(nA)} de H⁺ y ${mol(nB)} de OH⁻: sobran ${mol(ex)} de H⁺ en ${fmt(Vt, 3)} L de mezcla. Eso da [H⁺] = ${molL(H)}.`], [`pH = −log ${sci(H)} = `, v('h', pH2(p))]],
      pasos: [paso('pide', 'Piden el pH después de que el ácido y la base reaccionan.'),
        paso('datos', [v('i', mL(Va)), ' de ácido ', v('o', molL(Ca)), ' y ', v('i', mL(Vb)), ' de base ', v('o', molL(Cb)), '.']),
        paso('regla', 'Primero los moles: H⁺ y OH⁻ se gastan uno con uno. Lo que sobra, entre el volumen total, da el pH.', ['n = C · V']),
        paso('cuentas', `Hay ${mol(nA)} de H⁺ y ${mol(nB)} de OH⁻.`, [`${cn(nA)} − ${cn(nB)} = `, v('f', `${mol(ex)} de H⁺`)]),
        paso('cuentas', `El volumen total es ${fmt(Va, 0)} + ${fmt(Vb, 0)} = ${fmt(m.mL, 0)} mL.`, [`[H⁺] = ${cn(ex)} / ${fmt(Vt, 3)} = `, String(molL(H))]),
        paso('cuentas', 'Y el pH.', [`pH = −log ${sci(H)} = `, v('h', pH2(p))])],
      respuesta: ['pH = ', v('h', pH2(p))] };
  }
  // [ácido, θ, C, mL, base, θ, C, mL]: con θ = 2 en alguno o con la base de sobra; el exceso entre el volumen total es potencia de 10.
  const MZ3 = { ahoraTu: [['HCl', 1, 0.1, 100, 'NaOH', 1, 0.3, 100], ['H₂SO₄', 2, 0.05, 100, 'NaOH', 1, 0.12, 100], ['HCl', 1, 0.1, 50, 'Ba(OH)₂', 2, 0.06, 50], ['H₂SO₄', 2, 0.1, 50, 'KOH', 1, 0.22, 50],
    ['HNO₃', 1, 0.2, 25, 'Ba(OH)₂', 2, 0.2, 25], ['H₂SO₄', 2, 0.06, 100, 'NaOH', 1, 0.1, 100], ['HCl', 1, 0.05, 200, 'Ba(OH)₂', 2, 0.035, 200]],
    resuelve: [['H₂SO₄', 2, 0.1, 30, 'NaOH', 1, 0.1, 70], ['HCl', 1, 0.2, 50, 'Ba(OH)₂', 2, 0.2, 50]] };
  function phMezclaTheta(rng, banco = 'ahoraTu') {
    const [fa, ta, Ca, Va, fb, tb, Cb, Vb] = rng.elegir(MZ3[banco] || MZ3.ahoraTu), m = MA.mezclar({ acido: { C: Ca, mL: Va, theta: ta }, base: { C: Cb, mL: Vb, theta: tb } });
    const sin = MA.mezclar({ acido: { C: Ca, mL: Va }, base: { C: Cb, mL: Vb } });
    const nA = red(m.eqAcido), nB = red(m.eqBase), ex = red(m.exceso), ac = m.sobra === 'acido', X = red(ac ? m.excesoH : m.excesoOH), p = Math.round(m.pH), pX = ac ? p : 14 - p, Vt = red(m.mL / 1000), ion = ac ? 'H⁺' : 'OH⁻';
    if (m.sobra === 'nada' || Math.abs(m.pH - p) > 1e-6) throw new Error(`${ID}: la mezcla ${[fa, Ca, Va, fb, Cb, Vb]} no da un pH entero`);
    return { correcta: pH2(p), clave: p, esPH: true, _datos: { fa, ta, Ca, Va, fb, tb, Cb, Vb },
      enunciado: ['Se mezclan ', v('i', mL(Va)), ' de ', fa, ' ', v('o', molL(Ca)), ' con ', v('i', mL(Vb)), ' de ', fb, ' ', v('o', molL(Cb)), '.'],
      pregunta: ['¿Cuál es el pH de la mezcla, a 25 °C?'], datos: [D5.theta, thDe(fa, ta, fb, tb), D5.neu, D5.tot, `${D3.ph}; ${D3.suma.replace('A 25 °C: ', '')}`],
      errores: [ac ? errN('AB7', 14 - p, pH2, t => `Bien la cuenta del exceso. Pero lo que sobra es H⁺: su −log ya es el pH, y ${t} sería el pOH`)
        : errN('AB7', pX, pH2, t => `Bien el exceso de OH⁻ y su −log, ${t}. Pero eso es el pOH; el pH es lo que falta para 14`),
        ta + tb > 2 && Math.abs(sin.pH - m.pH) > 0.05 ? errN('QM-SIN-THETA', red(sin.pH), pH2, t => `Bien el método. Pero ${ta === 2 ? `cada ${fa} entrega 2 H⁺` : `cada ${fb} entrega 2 OH⁻`}: contando uno solo sale ${t}`) : null,
        errN('AB9', 7, pH2, t => `Bien que hay neutralización. Pero no hay los mismos moles de H⁺ que de OH⁻: sobra ${ion}, y el pH no queda en ${t}`),
        errN('E16', red(m.errores.sinSumarVolumenes), pH2, t => `Bien el exceso, ${mol(ex)} de ${ion}. Pero está en los ${fmt(m.mL, 0)} mL de la mezcla: con solo los ${fmt(Va, 0)} mL del ácido sale ${t}`),
        errN('QM-SIN-V', ac ? red(-Math.log10(ex)) : red(14 + Math.log10(ex)), pH2, t => `Bien el exceso, ${mol(ex)} de ${ion}. Pero el pH usa moles por litro: sin dividir entre el volumen sale ${t}`),
        errN('QM-LADO', ac ? null : red(pX + 7), pH2, t => `Bien el pOH, ${pX}. Pero se resta de 14, no se suma a 7: así sale ${t}`),
        errN('QM-CEROS', ac ? p - 1 : p + 1, pH2, t => `Bien todo hasta [${ion}] = ${molL(X)}. Pero ${cn(X)} es 10${sup(-pX)}: con un cero menos sale ${t}`)],
      solucion: [[`Hay ${mol(nA)} de H⁺ y ${mol(nB)} de OH⁻: sobran ${mol(ex)} de ${ion} en ${fmt(Vt, 3)} L. Eso da [${ion}] = ${molL(X)}${ac ? '' : `, un pOH de ${pX}`}.`],
        ac ? [`pH = −log ${sci(X)} = `, v('h', pH2(p))] : [`pH = 14 − ${pX} = `, v('h', pH2(p))]],
      pasos: [paso('pide', 'Piden el pH de la mezcla: hay que ver qué sobra, contando cuántos H⁺ u OH⁻ entrega cada fórmula.'),
        paso('datos', [v('i', mL(Va)), ` de ${fa} `, v('o', molL(Ca)), ' y ', v('i', mL(Vb)), ` de ${fb} `, v('o', molL(Cb)), '.']),
        paso('regla', 'Los moles de H⁺ y de OH⁻ llevan el θ de cada fórmula. Se restan, y lo que sobra se divide entre el volumen total.', ['n = θ · C · V']),
        paso('cuentas', 'Moles de H⁺.', [`n = ${ta} · ${cn(Ca)} · ${fmt(Va / 1000, 3)} = `, v('f', mol(nA))]),
        paso('cuentas', 'Moles de OH⁻.', [`n = ${tb} · ${cn(Cb)} · ${fmt(Vb / 1000, 3)} = `, v('f', mol(nB))]),
        paso('cuentas', `Sobran ${mol(ex)} de ${ion} en ${fmt(Vt, 3)} L: [${ion}] = ${molL(X)}${ac ? '' : `, y el pOH es ${pX}`}.`, ac ? [`pH = −log ${sci(X)} = `, v('h', pH2(p))] : [`pH = 14 − ${pX} = `, v('h', pH2(p))])],
      respuesta: ['pH = ', v('h', pH2(p))] };
  }

  // =====================================================================================================================
  // ---- Idea 6: la titulación ----
  const D6 = {
    eq: 'En el punto de equivalencia: θ_a · C_a · V_a = θ_b · C_b · V_b (a: el ácido; b: la base)',
    theta: 'θ: los H⁺ que entrega cada fórmula del ácido o los OH⁻ que entrega cada fórmula de la base',
    sal: 'El ion que deja un ácido débil es una base débil; el que deja una base débil es un ácido débil',
    fuertes: 'Los iones que dejan los ácidos y las bases fuertes, como Na⁺, K⁺, Cl⁻ y NO₃⁻, no reaccionan con el agua',
  };
    // [ácido, θ, C, mL, base, θ, C]
  const VE = { ahoraTu: [['HCl', 1, 0.2, 20, 'NaOH', 1, 0.1], ['H₂SO₄', 2, 0.1, 25, 'NaOH', 1, 0.2], ['CH₃COOH', 1, 0.1, 30, 'NaOH', 1, 0.15], ['HNO₃', 1, 0.05, 40, 'KOH', 1, 0.1], ['H₂SO₄', 2, 0.05, 20, 'KOH', 1, 0.1],
    ['HCl', 1, 0.1, 30, 'Ba(OH)₂', 2, 0.05], ['H₂SO₄', 2, 0.2, 15, 'NaOH', 1, 0.5], ['HCl', 1, 0.3, 10, 'Ba(OH)₂', 2, 0.1]], resuelve: [['H₂SO₄', 2, 0.15, 20, 'NaOH', 1, 0.1], ['HNO₃', 1, 0.4, 25, 'Ba(OH)₂', 2, 0.1]] };
  function volumenEquivalencia(rng, banco = 'ahoraTu') {
    const [fa, ta, Ca, Va, fb, tb, Cb] = rng.elegir(VE[banco] || VE.ahoraTu), r = MA.volumenEquivalencia({ C: Ca, mL: Va, theta: ta }, { C: Cb, theta: tb }), x = red(r.mL);
    return { correcta: mL(x), clave: x, _datos: { fa, ta, Ca, Va, fb, tb, Cb },
      enunciado: ['Se titulan ', v('i', mL(Va)), ' de ', fa, ' ', v('o', molL(Ca)), ' con ', fb, ' ', v('o', molL(Cb)), '.'],
      pregunta: ['¿Qué volumen de base se gasta hasta el punto de equivalencia?'], datos: [D6.eq, D6.theta, thDe(fa, ta, fb, tb)],
      errores: [ta + tb > 2 ? errN('QM-SIN-THETA', red(r.errores.sinTheta), mL, t => `Bien la igualdad de la equivalencia. Pero ${ta === 2 ? `cada ${fa} entrega 2 H⁺` : `cada ${fb} entrega 2 OH⁻`}: sin θ sale ${t}`) : null,
        ta + tb > 2 ? errN('QM-THETA-REVES', red(Ca * Va * tb / (Cb * ta)), mL, t => `Bien que usas θ. Pero cada θ va con su sustancia: puesto en el otro lado sale ${t}`) : null,
        errN('E11', Va, mL, t => `Bien para dos soluciones de la misma concentración y el mismo θ. Aquí no lo son: no se gastan ${t}, lo mismo que hay de ácido`),
        errN('QM-CRUZA', red(Cb * Va * tb / (Ca * ta)), mL, t => `Bien que relacionas concentraciones y volúmenes. Pero al despejar V_b, la del ácido va arriba y la de la base abajo: al revés sale ${t}`),
        errN('QM-SUMA-V', red(x + Va), mL, t => `Bien el volumen de base, ${mL(x)}. Pero ${t} es el volumen total del matraz; se pide solo lo que salió de la bureta`)],
      solucion: [[`En la equivalencia, los OH⁻ que llegan igualan a los H⁺ que había: ${cn(red(ta * Ca * Va))} mmol de cada uno. Se despeja el volumen de la base.`], [`V_b = ${ta} · ${cn(Ca)} · ${fmt(Va, 1)} / (${tb} · ${cn(Cb)}) = `, v('i', mL(x))]],
      pasos: [paso('pide', 'Piden cuánta base hay que agregar para gastar justo todo el ácido.'),
        paso('datos', [v('i', mL(Va)), ` de ${fa} `, v('o', molL(Ca)), `; la base es ${fb} `, v('o', molL(Cb)), `. ${thDe(fa, ta, fb, tb)}.`]),
        paso('regla', 'En el punto de equivalencia, los moles de OH⁻ que entregó la base igualan a los moles de H⁺ del ácido.', ['θ_a · C_a · V_a = θ_b · C_b · V_b']),
        paso('cuentas', 'Despejo el volumen de la base; con los dos volúmenes en mL no hace falta pasar a litros.', [`V_b = ${ta} · ${cn(Ca)} · ${fmt(Va, 1)} / (${tb} · ${cn(Cb)}) = `, v('i', mL(x))]),
        paso('sentido', x > Va ? 'Se gasta más base que el volumen de ácido: la base aporta menos OH⁻ por litro que H⁺ el ácido.' : x < Va ? 'Se gasta menos base que el volumen de ácido: la base aporta más OH⁻ por litro que H⁺ el ácido.' : 'Los dos volúmenes coinciden: cada litro de base aporta tantos OH⁻ como H⁺ cada litro de ácido.')],
      respuesta: ['V_b = ', v('i', mL(x))] };
  }
  // [ácido, θ, mL, base, θ, C, mL gastados]
  const CT = { ahoraTu: [['HCl', 1, 20, 'NaOH', 1, 0.1, 30], ['H₂SO₄', 2, 25, 'NaOH', 1, 0.2, 15], ['CH₃COOH', 1, 10, 'NaOH', 1, 0.1, 8], ['HNO₃', 1, 50, 'KOH', 1, 0.05, 20], ['H₂SO₄', 2, 10, 'KOH', 1, 0.1, 24],
    ['HCl', 1, 25, 'Ba(OH)₂', 2, 0.05, 20], ['CH₃COOH', 1, 25, 'NaOH', 1, 0.5, 40]], resuelve: [['H₂SO₄', 2, 20, 'NaOH', 1, 0.1, 32], ['HCl', 1, 10, 'Ca(OH)₂', 2, 0.02, 15]] };
  function concentracionTitulada(rng, banco = 'ahoraTu') {
    const [fa, ta, Va, fb, tb, Cb, Vb] = rng.elegir(CT[banco] || CT.ahoraTu), x = red(tb * Cb * Vb / (ta * Va));
    const comp = MA.volumenEquivalencia({ C: x, mL: Va, theta: ta }, { C: Cb, theta: tb });
    if (Math.abs(comp.mL - Vb) > 1e-9) throw new Error(`${ID}: la titulación de ${fa} no cierra con el motor`);
    return { correcta: molL(x), clave: x, _datos: { fa, ta, Va, fb, tb, Cb, Vb },
      enunciado: ['Para titular ', v('i', mL(Va)), ' de una solución de ', fa, ' se gastan ', v('i', mL(Vb)), ' de ', fb, ' ', v('o', molL(Cb)), ' hasta el punto de equivalencia.'],
      pregunta: ['¿Cuál es la concentración del ácido?'], datos: [D6.eq, thDe(fa, ta, fb, tb)],
      errores: [ta + tb > 2 ? errN('QM-SIN-THETA', red(Cb * Vb / Va), molL, t => `Bien la igualdad de la equivalencia. Pero ${ta === 2 ? `cada ${fa} entrega 2 H⁺` : `cada ${fb} entrega 2 OH⁻`}: sin θ sale ${t}`) : null,
        ta + tb > 2 ? errN('QM-THETA-REVES', red(ta * Cb * Vb / (tb * Va)), molL, t => `Bien que usas θ. Pero cada θ va con su sustancia: puesto en el otro lado sale ${t}`) : null,
        errN('QM-CRUZA', red(tb * Cb * Va / (ta * Vb)), molL, t => `Bien que relacionas concentraciones y volúmenes. Pero cada volumen va con su solución: cruzados sale ${t}`),
        errN('E11', Cb, molL, t => `Bien si los dos volúmenes fueran iguales y los θ también. Aquí no lo son: el ácido no tiene la concentración de la base, ${t}`),
        errN('QM-MILIMOL', red(tb * Cb * Vb), molL, t => `Bien los milimoles de OH⁻ que entregó la base. Pero falta dividirlos entre el volumen y el θ del ácido: sin eso queda ${t}`)],
      solucion: [[`La base entregó ${cn(red(tb * Cb * Vb))} mmol de OH⁻: esos mismos milimoles de H⁺ tenía el ácido. Se despeja su concentración.`], [`C_a = ${tb} · ${cn(Cb)} · ${fmt(Vb, 1)} / (${ta} · ${fmt(Va, 1)}) = `, v('o', molL(x))]],
      pasos: [paso('pide', 'Piden la concentración de un ácido a partir de la base que se gastó en titularlo.'),
        paso('datos', [v('i', mL(Va)), ` de ${fa}; se gastaron `, v('i', mL(Vb)), ` de ${fb} `, v('o', molL(Cb)), `. ${thDe(fa, ta, fb, tb)}.`]),
        paso('regla', 'En el punto de equivalencia, los moles de H⁺ del ácido igualan a los moles de OH⁻ que entregó la base.', ['θ_a · C_a · V_a = θ_b · C_b · V_b']),
        paso('cuentas', 'Despejo la concentración del ácido.', [`C_a = ${tb} · ${cn(Cb)} · ${fmt(Vb, 1)} / (${ta} · ${fmt(Va, 1)}) = `, v('o', molL(x))]),
        paso('sentido', `Compruebo con los milimoles: el ácido tenía ${cn(red(ta * x * Va))} mmol de H⁺ y la base entregó ${cn(red(tb * Cb * Vb))} mmol de OH⁻.`)],
      respuesta: ['C_a = ', v('o', molL(x))] };
  }
  // [ácido, K_a (Infinity: fuerte), base, K_b, ion que queda]
  const PE = { ahoraTu: [['CH₃COOH', 1.8e-5, 'NaOH', Infinity, 'CH₃COO⁻'], ['HF', 6.8e-4, 'KOH', Infinity, 'F⁻'], ['HCN', 4.9e-10, 'NaOH', Infinity, 'CN⁻'], ['HCl', Infinity, 'NH₃', 1.8e-5, 'NH₄⁺'],
    ['HNO₃', Infinity, 'NH₃', 1.8e-5, 'NH₄⁺'], ['HCl', Infinity, 'NaOH', Infinity, null], ['HNO₃', Infinity, 'KOH', Infinity, null], ['HCOOH', 1.8e-4, 'NaOH', Infinity, 'HCOO⁻']],
    resuelve: [['HNO₂', 4.5e-4, 'KOH', Infinity, 'NO₂⁻'], ['HBr', Infinity, 'NH₃', 1.8e-5, 'NH₄⁺']] };
  function phEquivalencia(rng, banco = 'ahoraTu') {
    const [fa, Ka, fb, Kb, ion] = rng.elegir(PE[banco] || PE.ahoraTu), m = MA.mezclar({ acido: { C: 0.1, mL: 25, Ka }, base: { C: 0.1, mL: 25, Kb } });
    const lado = m.pH > 7.5 ? 'mayor' : m.pH < 6.5 ? 'menor' : 'igual', fuerteA = Ka === Infinity, fuerteB = Kb === Infinity;
    const TX = { mayor: i => `Mayor que 7: queda ${i}, una base débil`, menor: i => `Menor que 7: queda ${i}, un ácido débil`, igual: () => 'Igual a 7: los iones que quedan no reaccionan con el agua' };
    const bien = TX[lado](ion), sal = `${fb === 'NH₃' ? 'NH₄⁺' : fb === 'KOH' ? 'K⁺' : 'Na⁺'} y ${fa === 'HCl' ? 'Cl⁻' : fa === 'HNO₃' ? 'NO₃⁻' : fa === 'HBr' ? 'Br⁻' : ion}`;
    const errores = lado === 'igual'
      ? [err('QM-EQUIV-BASICA', `Mayor que 7: sobra ${fb}`, `Bien que ${fb} es una base fuerte. Pero en la equivalencia no sobra: se agregó justo la que gasta todo el ácido`),
        err('QM-EQUIV-ACIDA', `Menor que 7: se tituló un ácido`, `Bien que al inicio la solución era ácida. Pero en la equivalencia ya no queda ${fa}, y ni ${sal.split(' y ')[0]} ni ${sal.split(' y ')[1]} reaccionan con el agua`),
        err('QM-SAL-BASICA', `Mayor que 7: queda ${sal.split(' y ')[1]}, una base débil`, `Bien que ${sal.split(' y ')[1]} es la base conjugada de ${fa}. Pero ${fa} es un ácido fuerte: su base conjugada es tan débil que no toma H⁺ del agua`)]
      : [err('E12', 'Igual a 7: toda neutralización deja una sal neutra', `Bien cuando el ácido y la base son fuertes. Pero aquí ${fuerteA ? fb : fa} es débil, y el ${ion} que queda reacciona con el agua`),
        err('E10', 'Igual a 7: se gastaron tantos OH⁻ como H⁺ había', `Bien: eso es la equivalencia, moles iguales. Pero no dice que la solución quede neutra: el ${ion} que queda reacciona con el agua`),
        lado === 'mayor' ? err('QM-EQUIV-ACIDA', 'Menor que 7: se tituló un ácido', `Bien que al inicio la solución era ácida. Pero en la equivalencia ya no queda ${fa}: queda ${ion}, que toma H⁺ del agua y deja OH⁻`)
          : err('QM-EQUIV-BASICA', 'Mayor que 7: se tituló una base', `Bien que al inicio la solución era básica. Pero en la equivalencia ya no queda ${fb}: queda ${ion}, que le da H⁺ al agua`),
        lado === 'mayor' ? err('QM-SOBRA', `Mayor que 7: sobra ${fb}`, `Bien que el pH queda por encima de 7. Pero en la equivalencia no sobra ${fb}: el OH⁻ sale de ${ion}, que toma H⁺ del agua`)
          : err('QM-SOBRA', `Menor que 7: sobra ${fa}`, `Bien que el pH queda por debajo de 7. Pero en la equivalencia no sobra ${fa}: el H⁺ sale de ${ion}, que se lo da al agua`)];
    const rx = lado === 'mayor' ? `${ion} + H₂O ⇌ ${fa} + OH⁻` : lado === 'menor' ? `NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺` : `${fa} + ${fb} → sal + H₂O`;
    return { correcta: bien, clave: bien, _datos: { fa, Ka, fb, Kb, lado },
      enunciado: [`Se titula ${fa}, un ácido ${fuerteA ? 'fuerte' : 'débil'}, con ${fb}, una base ${fuerteB ? 'fuerte' : 'débil'}, hasta el punto de equivalencia, a 25 °C.`],
      pregunta: ['¿Cómo es el pH en ese punto, y por qué?'], datos: [D6.sal, D6.fuertes],
      errores,
      solucion: [[lado === 'igual' ? `En la equivalencia no sobra ácido ni base: quedan ${sal} en agua. Ninguno de los dos reacciona con ella: el pH es 7.`
        : `En la equivalencia no sobra ácido ni base: quedan ${sal}. El ${ion} sale de ${fuerteA ? 'una base débil' : 'un ácido débil'} y reacciona con el agua.`], [rx]],
      pasos: [paso('pide', 'Piden si la solución queda ácida, neutra o básica justo en la equivalencia.'),
        paso('datos', `${fa} es un ácido ${fuerteA ? 'fuerte' : 'débil'} y ${fb} es una base ${fuerteB ? 'fuerte' : 'débil'}.`),
        paso('regla', 'En la equivalencia no sobra ácido ni base: el pH lo deciden los iones que quedaron. El ion que deja un ácido débil es una base débil; el que deja una base débil, un ácido débil.'),
        paso('aplica', lado === 'igual' ? `Quedan ${sal}: salen de un ácido fuerte y de una base fuerte, y no reaccionan con el agua.` : `Quedan ${sal}. El ${ion} ${lado === 'mayor' ? 'toma un H⁺ del agua y deja OH⁻ libre' : 'le da un H⁺ al agua'}.`, [rx]),
        paso('sentido', lado === 'igual' ? 'Solo con ácido fuerte y base fuerte la equivalencia cae en pH 7.' : `La equivalencia dice que los moles se igualaron, no que el pH sea 7: aquí queda ${lado === 'mayor' ? 'sobre' : 'bajo'} 7.`)],
      respuesta: [bien] };
  }

  const TIPOS_POR_IDEA = {
    'acido-da-proton': ['quien-acido', 'conjugado', 'lewis'],
    'fuerte-no-es-concentrado': ['grado-ionizacion', 'h-con-alfa', 'ordenar-fuerza'],
    'ph-al-diluir': ['ph-fuerte', 'ph-base', 'veces-ph', 'ph-log', 'diluir-ph'],
    'constante-de-acidez': ['h-debil', 'ph-debil', 'k-conjugado', 'ka-desde-ph'],
    neutralizacion: ['moles-sobran', 'ph-mezcla', 'ph-mezcla-theta'],
    titulacion: ['volumen-equivalencia', 'concentracion-titulada', 'ph-equivalencia'],
  };
  const NIVEL = { 'quien-acido': 1, conjugado: 2, lewis: 3, 'grado-ionizacion': 1, 'h-con-alfa': 2, 'ordenar-fuerza': 3, 'ph-fuerte': 1, 'ph-base': 2, 'veces-ph': 2, 'ph-log': 3, 'diluir-ph': 3,
    'h-debil': 1, 'ph-debil': 2, 'k-conjugado': 2, 'ka-desde-ph': 3, 'moles-sobran': 1, 'ph-mezcla': 2, 'ph-mezcla-theta': 3, 'volumen-equivalencia': 1, 'concentracion-titulada': 2, 'ph-equivalencia': 3 };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const CONSTRUIR = { 'quien-acido': quienAcido, conjugado, lewis, 'grado-ionizacion': gradoIonizacion, 'h-con-alfa': hConAlfa, 'ordenar-fuerza': ordenarFuerza, 'ph-fuerte': phFuerte, 'ph-base': phBase,
    'veces-ph': vecesPH, 'ph-log': phLog, 'diluir-ph': diluirPH, 'h-debil': hDebil, 'ph-debil': phDebil, 'k-conjugado': kConjugado, 'ka-desde-ph': kaDesdePH, 'moles-sobran': molesSobran, 'ph-mezcla': phMezcla,
    'ph-mezcla-theta': phMezclaTheta, 'volumen-equivalencia': volumenEquivalencia, 'concentracion-titulada': concentracionTitulada, 'ph-equivalencia': phEquivalencia };
  // Un caso con su correcta y sus errores listos (de 3 a 4, sin fuga), para la teoría y el generador.
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let intento = 0; intento < 200; intento++) {
      const o = CONSTRUIR[tipo](rng, banco);
      if (!o) continue;
      const pool = pozo(rng, o);
      if (pool.length < 3) continue;
      const subc = elegirSinFuga(o.correcta, pool);
      if (subc) return Object.assign({}, o, { errores: subc, _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos) });
    }
    throw new Error(`${ID}: no se pudo armar ${tipo}`);
  }
  return { ID, UNIDAD, VARS, crear, construir, CONSTRUIR, TIPOS_POR_IDEA, NIVEL, IDEA_DE, pozo, elegirSinFuga, fmt, sci, cn, pH2, ig, LOG, KAS, RX, CJ, LW, MA };
});
