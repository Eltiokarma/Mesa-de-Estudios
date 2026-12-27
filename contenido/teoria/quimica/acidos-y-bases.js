/*
 * Teoría de «Ácidos y bases» (quimica.acidos-y-bases). Molde: docs/teoria.md y docs/molde-unidad.md; unidad modelo:
 * contenido/teoria/quimica/cinetica-quimica.js. Compañera: Bruna (castora).
 *
 * Etapa 16 del plan de calidad (10 dic 2026), con criterio delegado (docs/metodo/unidad/etapa-delegada.md y
 * lecciones-e10-e11.md). Propuesta: docs/etapa16/propuesta-quimica.md. Seis ideas, en este orden y con estos id:
 * 1 «Quién da el protón» (`acido-da-proton`, otra Predice), 2 «Fuerte no es concentrado» (`fuerte-no-es-concentrado`,
 * la misma pregunta con otros datos), 3 «La escala de pH» (`ph-al-diluir`, otra Predice), 4 «La constante de acidez»
 * (`constante-de-acidez`, nueva), 5 «Neutralizar es contar moles» (`neutralizacion`, otra Predice) y 6 «La titulación»
 * (`titulacion`, nueva; hereda la Predice de la antigua `neutralizacion`).
 *
 * Regla 1: la química (pH con el balance de cargas, mezclas, equivalencia, partículas de la lupa) sale del motor de la
 * escena (plantillas/acidos-bases/motor.js); «Así se resuelve» y «Ahora tú» salen del motor de la práctica
 * (plantillas/acidos-bases-practica/motor.js: CONSTRUIR y construir), el mismo que usa su generador.
 *
 * Tabla de letras (propuesta §7, también en `letras`): C molaridad (como en Soluciones; se dice «0,1 mol/L»), [H⁺] y
 * [OH⁻] concentraciones de esos iones (H⁺ es la forma corta de H₃O⁺), V volumen, n moles, α grado de ionización, K_a, K_b
 * y K_w constantes, θ los H⁺ u OH⁻ que entrega cada fórmula (como en Soluciones), HA un ácido cualquiera y A⁻ su base
 * conjugada, B una base cualquiera; subíndices a (ácido) y b (base).
 * Mapa de colores (propuesta §8, un color fijo por magnitud): la molaridad C naranja (c-o); [H⁺] y [OH⁻] en tinta (lector en frío, 10 dic: junto a C no se distinguían), V
 * turquesa (c-i), n violeta (c-f), como en Soluciones; pH y pOH carmín (c-h). Las constantes, α y θ en tinta. Las
 * partículas van con la paleta de elementos (nucleo/elementos.js), nunca junto a un color de variable.
 * Objetos de la primera pantalla (quim-acidos, de prueba): el limón y el jabón (1), dos frascos iguales (2), el medidor
 * de pH (3), el frasco de HClO₂ (4), los frascos de HCl y NaOH (5); la bureta (6) es la de quim-soluciones.
 * Errores: AB1 a AB9 (equilibrio-acidos-electroquimica-ideas-erroneas.md), E01 a E21
 * (docs/investigacion/etapa16/quimica.acidos-y-bases.md, por verificar); los QM- son hipótesis.
 * Seguridad: nada invita a mezclar ácidos ni bases en casa; todo ocurre en el laboratorio, con guantes y lentes.
 * Fuentes (no van al alumno): OpenStax, Chemistry 2e, cap. 14; NOAA PMEL; EPA; FDA CPG 525.825; COI/T.15/NC n.º 3.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // nucleo/acidos3d.js arma las escenas de la mesa 3D «El banco del pH» (Mesa 6) con el motor de la escena; en la app
  // llega por `requiere` (window.Acidos3D, después de window.MotorAcido).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/acidos-bases/motor.js'),
    require('../../../plantillas/acidos-bases-practica/motor.js'), require('../../../nucleo/acidos3d.js'))
    : fabrica(root.Kit, root.MotorAcido, root.MotorAcidosBasesPractica, root.Acidos3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MA, MP, A3) {
  'use strict';
  const idx = (s, k) => ((s % k) + k) % k;
  const SEP = '   ·   ';
  const letra = L => ({ negrita: [L] });
  const f = (x, d = 2) => Kit.formatear(x, d);
  const cn = MP.cn, sci = MP.sci;
  const red = x => Math.round(x * 1e9) / 1e9;
  const ig = (exacto, d) => (Math.abs(exacto - Math.round(exacto * 10 ** d) / 10 ** d) < 1e-9 ? ' = ' : ' ≈ ');

  // ---------- Colores (un color fijo por magnitud en la unidad) ----------
  const col = (c, m) => t => ({ v: c, t: String(t), m });
  const Co = col('c-o', 'concentración'), Vi = col('c-i', 'volumen'), Nf = col('c-f', 'moles'), Ph = col('c-h', 'pH');
  const sb = (x, s) => ({ sub: [x, s] });
  const Ka = sb('K', 'a'), Kb = sb('K', 'b'), Kw = sb('K', 'w');
  const C_ = Co('C'), V_ = Vi('V'), n_ = Nf('n'), pH_ = Ph('pH'), pOH_ = Ph('pOH'), H_ = '[H⁺]', OH_ = '[OH⁻]';
  // De un texto a partes: cada letra toma su color y los subíndices escritos con «_» pasan a subíndices de verdad.
  const RE = /(?<![A-Za-zÁ-úñ0-9₀-₉°])(\[[^\]\s]+\]|pOH|pH|K_[abw]|θ_[ab]|[CV]_[ab]|[CV][₁₂]?|n)(?![A-Za-zÁ-úñ₀-₉(])/g;
  function ficha(t) {
    if (t[0] === '[') return t;
    if (t === 'pH' || t === 'pOH') return Ph(t);
    if (t[0] === 'K' || t[0] === 'θ') return sb(t[0], t[2]);
    if (t[1] === '_') return sb((t[0] === 'C' ? Co : Vi)(t[0]), t[2]);
    return t === 'n' ? Nf(t) : (t[0] === 'C' ? Co : Vi)(t);
  }
  function pintar(s) {
    const out = [];
    let i = 0, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(s))) { if (m.index > i) out.push(s.slice(i, m.index)); out.push(ficha(m[1])); i = RE.lastIndex; }
    if (i < s.length) out.push(s.slice(i));
    return out;
  }
  const COLOR_G = { o: Co, i: Vi, f: Nf, h: Ph };
  const conv = linea => [].concat(...[].concat(linea).map(x => (typeof x === 'string' ? pintar(x) : x && x.v && COLOR_G[x.v] ? [COLOR_G[x.v](x.t)] : [x])));
  const planoG = linea => [].concat(linea).map(x => (typeof x === 'string' ? x : x.t)).join('');
  const dat = (...l) => l.map(x => conv(x));
  function desdeGenerador(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], o = MP.construir(tipo, MP.crear(`acidos-teoria|${tipo}|${s}`));
    const ultima = o.solucion[o.solucion.length - 1], antes = o.solucion.slice(0, -1);
    return {
      pregunta: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv(l)),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: conv(e.explicacion) }))],
      solucion: { texto: conv(antes.map(planoG).join(' ')), ecuacion: conv(ultima) },
    };
  }
  function resolverDesde(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], o = MP.construir(tipo, MP.crear(`acidos-resuelve|${tipo}|${s}`), 'resuelve');
    return {
      enunciado: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv(l)),
      pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: conv(p.texto) }, p.ecuacion ? { ecuacion: conv(p.ecuacion) } : {})),
      respuesta: conv(o.respuesta),
    };
  }
  const T = MP.TIPOS_POR_IDEA;

  // ---------- Ejemplos: armado corto ----------
  // sol: lista de textos o de [texto, ecuación]. En el nivel 3, cada error lleva su valor y la explicación lo nombra.
  const pasoE = x => (Array.isArray(x) ? { texto: conv(x[0]), ecuacion: conv(x[1]) } : { texto: conv(x) });
  const E = (nivel, titulo, enunciado, datos, sol, respuesta) => ({ nivel, titulo, enunciado: conv(enunciado), datos: dat(...datos), solucion: sol.map(pasoE), respuesta: conv(respuesta) });
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];
  function E3(titulo, enunciado, datos, sol, bien, malas, L) {
    const k = LETRAS.indexOf(L), lista = malas.slice(0, 4).map(([t, por]) => ({ t, por }));
    lista.splice(k, 0, { t: bien, bien: true });
    if (new Set(lista.map(x => x.t)).size !== 5) throw new Error(`alternativas repetidas: ${lista.map(x => x.t).join(' | ')}`);
    const expl = [], malasI = lista.map((x, i) => i).filter(i => !lista[i].bien);
    malasI.forEach((i, j) => expl.push(j === 0 ? 'La ' : j === malasI.length - 1 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${lista[i].por}`));
    expl.push('.');
    return { nivel: 3, titulo, enunciado: conv(enunciado), datos: dat(...datos), alternativas: lista.map(x => x.t), solucion: [...sol.map(pasoE), { texto: expl }], respuesta: [letra(L), ', ', bien] };
  }

  // ---------- Figuras ----------
  const OBJ = (objeto, nombre, extra = {}) => ({ pieza: 'quim-acidos', datos: Object.assign({ vista: 'objeto', objeto, nombre }, extra), estado: {} });
  const FR = (etiquetas, nombre, extra = {}) => OBJ('frascos', nombre, Object.assign({ etiquetas }, extra));
  // Partículas con la paleta de elementos (nunca con colores de variable). El agua que disuelve no se dibuja.
  const ATOMOS = { H: { el: 'H', estilo: 'hueco', r: 4.5 }, Hp: { el: 'H', estilo: 'hueco', r: 6, carga: '+' }, Cl: { el: 'Cl', estilo: 'lleno', r: 6.5 }, Clm: { el: 'Cl', estilo: 'lleno', r: 6.5, carga: '-' },
    F: { el: 'F', estilo: 'lleno', r: 6 }, Fm: { el: 'F', estilo: 'lleno', r: 6, carga: '-' }, O: { el: 'O', estilo: 'lleno', r: 5 }, Om: { el: 'O', estilo: 'lleno', r: 6, carga: '-' }, Na: { el: 'Na', estilo: 'lleno', r: 7.5, carga: '+' } };
  const ESPECIES = { HCl: [['Cl', -3, 0], ['H', 6, 0]], HF: [['F', -3, 0], ['H', 6, 0]], 'H+': [['Hp', 0, 0]], 'Cl-': [['Clm', 0, 0]], 'F-': [['Fm', 0, 0]], 'Na+': [['Na', 0, 0]],
    HClO2: [['Cl', 0, -2], ['O', -8, 4], ['O', 8, 4], ['H', 12, -2]], 'ClO2-': [['Clm', 0, -2], ['O', -8, 4], ['O', 8, 4]], 'OH-': [['Om', 0, 0], ['H', 8, -3]], H2O: [['O', 0, -1], ['H', -6, 4], ['H', 6, 4]] };
  // Átomos y especies a escala k (auditoría, 10 dic): con muchas partículas en la caja, las de tamaño normal se encimaban.
  const chicos = k => ({ atomos: Object.fromEntries(Object.entries(ATOMOS).map(([e, a]) => [e, Object.assign({}, a, { r: Math.round(a.r * k * 10) / 10 })])),
    especies: Object.fromEntries(Object.entries(ESPECIES).map(([e, l]) => [e, l.map(([sim, dx, dy]) => [sim, Math.round(dx * k * 10) / 10, Math.round(dy * k * 10) / 10])])) });
  const lupa = (cajas, alt, extra = {}) => ({ pieza: 'quim-particulas', datos: Object.assign({ atomos: ATOMOS, especies: ESPECIES, alto: 150, separacion: 22, cajas, alt: `Lupa (modelo; el agua que disuelve no se dibuja): ${alt}` }, extra), estado: {} });

  // =====================================================================================================================
  // ---------- Idea 1: quién da el protón ----------
  // Objeto: el limón y el jabón. Juego: cuatro ácidos le pasan su H⁺ al agua, paso a paso (el agua siempre recibe). Se
  // reserva: el NH₃, donde el agua es la que da (la Predice). Errores: E01, E02, E03, AB1.
  const PARES = {
    hcl: { n: 'HCl', a: 'Cl', b: 'H₂O', ac: 'Cl⁻', bc: 'OH₂⁺', cj: 'H₃O⁺' }, hf: { n: 'HF', a: 'F', b: 'H₂O', ac: 'F⁻', bc: 'OH₂⁺', cj: 'H₃O⁺' },
    hno3: { n: 'HNO₃', a: 'NO₃', b: 'H₂O', ac: 'NO₃⁻', bc: 'OH₂⁺', cj: 'H₃O⁺' }, acetico: { n: 'CH₃COOH', a: 'CH₃COO', b: 'H₂O', ac: 'CH₃COO⁻', bc: 'OH₂⁺', cj: 'H₃O⁺' },
    nh3: { n: 'H₂O', a: 'HO', b: 'NH₃', ac: 'HO⁻', bc: 'NH₃⁺', cj: 'NH₄⁺' },
  };
  function parDibujo(k, corte = 0, pares = false) {
    const P = PARES[k];
    return { pieza: 'quim-molecula', datos: { escala: 50, alto: 230,
      atomos: [{ id: 'a', t: P.a, x: 0, y: 0 }, { id: 'h', t: 'H', x: 1.15, y: 0 }, { id: 'b', t: P.b, x: 3.4, y: 0 },
        { id: 'a2', t: P.ac, x: 0.1, y: 1.9, desde: 2 }, { id: 'h2', t: 'H', x: 2.5, y: 1.9, desde: 2 }, { id: 'b2', t: P.bc, x: 3.6, y: 1.9, desde: 2 }],
      enlaces: [{ a: 'a', b: 'h' }, { a: 'h2', b: 'b2', desde: 2 }],
      // Lector en frío (10 dic): «H—NH₃⁺» no se reconocía como NH₄⁺; debajo va su fórmula de siempre.
      textos: [{ x: 1.85, y: 0, t: '+' }, { x: 1.85, y: 1.9, t: '+', desde: 2 }, { x: 3.1, y: pares ? 2.95 : 2.75, t: `(${P.cj})`, desde: 2 }],
      flechas: [{ de: [1.3, -0.5], a: [3.1, -0.5], desde: 1 }],
      resaltos: pares ? [{ atomos: ['a', 'h', 'a2'], texto: 'par 1', desde: 3 }, { atomos: ['b', 'h2', 'b2'], texto: 'par 2', desde: 4 }] : [],
      alt: `${P.n} + ${P.b}: arriba, el ${P.n} con su H unido y, al lado, ${P.b}${corte >= 2 ? `; abajo, lo que queda: ${P.ac} y ${P.cj}, con el H ya unido al ${P.b}` : corte === 1 ? '; una flecha lleva el H de uno al otro' : ''}.` }, estado: { corte } };
  }
  const LEE1 = (k, p) => (p === 0 ? [`El ${PARES[k].n} todavía tiene su H; el agua espera`] : p === 1 ? [`El H⁺ sale del ${PARES[k].n} y va hacia el agua`] : [`El ${PARES[k].n} dio el H⁺: quedan ${PARES[k].ac} y H₃O⁺`]);
  const D1 = { ar: 'Arrhenius: en agua, un ácido libera H⁺ y una base libera OH⁻', bl: 'Brønsted-Lowry: el ácido da un H⁺ y la base lo recibe', conj: 'Par conjugado: dos especies que se diferencian en un solo H⁺',
    carga: 'Un H⁺ lleva carga +1: quien lo pierde baja su carga en 1 y quien lo gana la sube en 1', lw: 'Lewis: el ácido acepta un par de electrones y la base lo da' };
  const EJ1 = [
    E(1, 'El ácido bromhídrico', 'En HBr + H₂O → Br⁻ + H₃O⁺, ¿cuál es el ácido de Brønsted-Lowry?', [D1.bl], [['El HBr pierde su H⁺ y queda como Br⁻; el agua lo gana.', 'HBr → Br⁻ + H⁺']], 'El HBr'),
    E(1, 'Quién recibe', 'En HCOOH + H₂O ⇌ HCOO⁻ + H₃O⁺, ¿cuál es la base de Brønsted-Lowry?', [D1.bl], [['El agua gana un H⁺ y queda como H₃O⁺: quien lo recibe es la base.', 'H₂O + H⁺ → H₃O⁺']], 'El H₂O'),
    E(1, 'La soda cáustica', 'El NaOH se disuelve en agua así: NaOH → Na⁺ + OH⁻. Según Arrhenius, ¿es ácido o base?', [D1.ar], ['Al disolverse libera iones OH⁻ en el agua: eso es una base de Arrhenius.'], 'Es una base'),
    E(1, 'Lo que queda del HBr', '¿Cuál es la base conjugada del HBr?', [D1.conj, D1.carga], [['Se le quita un H⁺: un H menos y la carga baja de 0 a −1.', 'HBr → Br⁻ + H⁺']], 'Br⁻'),
    E(1, 'La metilamina gana un protón', '¿Cuál es el ácido conjugado de la metilamina, CH₃NH₂?', [D1.conj, D1.carga], [['Se le agrega un H⁺: un H más y la carga sube de 0 a +1.', 'CH₃NH₂ + H⁺ → CH₃NH₃⁺']], 'CH₃NH₃⁺'),
    E(2, 'Los dos pares', 'En H₂CO₃ + H₂O ⇌ HCO₃⁻ + H₃O⁺, ¿cuáles son los dos pares conjugados?', [D1.bl, D1.conj], ['El H₂CO₃ da un H⁺ y queda como HCO₃⁻: ese es un par.', 'El H₂O lo recibe y queda como H₃O⁺: ese es el otro. Cada par cruza la flecha.'], 'H₂CO₃ / HCO₃⁻ y H₃O⁺ / H₂O'),
    E(2, 'El agua de ácido', 'En CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻, ¿qué papel hace el agua?', [D1.bl], [['El agua pierde un H⁺ y queda como OH⁻; el CH₃COO⁻ lo gana.', 'H₂O → OH⁻ + H⁺'], 'Quien da el H⁺ es el ácido: aquí el agua hace de ácido.'], 'Hace de ácido'),
    E(2, 'Con dos cargas', 'El ion HPO₄²⁻ pierde un H⁺. ¿Qué especie queda?', [D1.carga], [['Un H menos, y la carga baja de −2 a −3.', 'HPO₄²⁻ → PO₄³⁻ + H⁺']], 'PO₄³⁻'),
    E(2, 'Para los dos lados', 'El ion HSO₃⁻ puede dar un H⁺ o recibir uno. ¿Qué queda en cada caso?', [D1.conj, D1.carga], [['Si lo da, queda con un H menos y una carga menos.', 'HSO₃⁻ → SO₃²⁻ + H⁺'], ['Si lo recibe, queda con un H más y sin carga.', 'HSO₃⁻ + H⁺ → H₂SO₃']], 'SO₃²⁻ si lo da; H₂SO₃ si lo recibe'),
    E(2, 'Sin protones', 'En Fe³⁺ + 6 H₂O → Fe(H₂O)₆³⁺, cada agua se une al hierro con un par de electrones del O. ¿Quién es la base de Lewis?', [D1.lw], ['El agua pone el par de electrones del enlace nuevo: es la base de Lewis. El Fe³⁺ lo acepta: es el ácido.'], 'El H₂O'),
    E3('Tres teorías, tres frases', 'I. Todo ácido de Arrhenius es también ácido de Brønsted-Lowry. II. El NH₃ es base de Arrhenius porque tiene OH. III. El BF₃ es un ácido de Lewis. ¿Cuál es la secuencia correcta?', [D1.ar, D1.bl, D1.lw],
      ['I es verdadera: el que libera H⁺ en agua se lo da al agua. II es falsa: el NH₃ no tiene OH; es base porque recibe un H⁺. III es verdadera: el BF₃ acepta un par de electrones.'], 'VFV',
      [['VVV', 'cree que el NH₃ tiene OH'], ['FFV', 'separa a Arrhenius de Brønsted-Lowry, y un modelo contiene al otro'], ['VFF', 'niega que el BF₃ acepte un par'], ['FVV', 'falla en I y en II']], 'C'),
    E3('Ida y vuelta', 'En HSO₄⁻ + CO₃²⁻ ⇌ SO₄²⁻ + HCO₃⁻, ¿cuáles son los dos ácidos: el de ida y el de vuelta?', [D1.bl, D1.conj],
      ['De ida, el HSO₄⁻ da el H⁺ y queda como SO₄²⁻. De vuelta, el HCO₃⁻ lo devuelve y queda como CO₃²⁻.'], 'HSO₄⁻ y HCO₃⁻',
      [['HSO₄⁻ y CO₃²⁻', 'toma los dos reactivos'], ['SO₄²⁻ y HCO₃⁻', 'toma los dos productos'], ['CO₃²⁻ y SO₄²⁻', 'da las dos bases'], ['HSO₄⁻ y SO₄²⁻', 'da un par conjugado, con un solo ácido']], 'A'),
    E3('Ácido y base a la vez', '¿Cuál de estas especies puede hacer de ácido y también de base de Brønsted-Lowry?', [D1.bl],
      ['Tiene que tener un H para dar y poder recibir otro. El H₂PO₄⁻ da uno y queda como HPO₄²⁻, o recibe uno y queda como H₃PO₄.'], 'H₂PO₄⁻',
      [['PO₄³⁻', 'no tiene H que dar: solo es base'], ['NH₄⁺', 'no recibe otro H⁺: solo es ácido'], ['CO₃²⁻', 'tampoco tiene H: solo es base'], ['H₃O⁺', 'no recibe otro H⁺: solo es ácido']], 'E'),
    E3('¿Cuál es un par?', '¿Cuál de estas parejas es un par conjugado ácido-base?', [D1.conj, D1.carga],
      ['Un par se diferencia en un solo H⁺ y en una carga: HNO₂ y NO₂⁻.'], 'HNO₂ y NO₂⁻',
      [['H₂SO₄ y SO₄²⁻', 'se diferencia en dos H⁺'], ['H₃O⁺ y OH⁻', 'se diferencia en dos H⁺'], ['NaOH y Na⁺', 'se diferencia en un OH⁻, no en un H⁺'], ['H₂CO₃ y CO₃²⁻', 'también se diferencia en dos H⁺']], 'B'),
    E3('Un ácido sin H que dar', 'En Al(OH)₃ + OH⁻ → Al(OH)₄⁻, ¿qué teoría explica que el Al(OH)₃ haga de ácido, y por qué?', [D1.ar, D1.bl, D1.lw],
      ['El Al(OH)₃ no suelta ningún H⁺: se une al OH⁻, que pone el par de electrones del enlace nuevo. Eso lo explica Lewis.'], 'Lewis: acepta un par de electrones',
      [['Arrhenius: libera H⁺ en el agua', 'le hace soltar un H⁺ que no suelta'], ['Brønsted-Lowry: le da un H⁺ al OH⁻', 'supone un traspaso de protón que no hay'], ['Arrhenius: tiene grupos OH', 'lo que describe es una base'], ['Lewis: da un par de electrones', 'describe a la base, que aquí es el OH⁻']], 'D'),
  ];
  const quien = {
    id: 'acido-da-proton', titulo: 'Quién da el protón', pregunta: '¿Cómo se sabe quién es el ácido y quién la base?',
    temas: ['Teorías de Arrhenius, Brønsted-Lowry y Lewis', 'Pares conjugados y fuerza relativa'], pieza: 'quim-molecula',
    aprendizaje: 'El ácido da un H⁺ y la base lo recibe; cada uno queda como su conjugado. El papel depende de la reacción.',
    actividad: 'Seguir al H⁺ de cuatro ácidos mientras pasa al agua.',
    lee: { tarjetas: [
      { titulo: 'Agrio y resbaloso', texto: 'El jugo de limón es agrio y el jabón se siente resbaloso. Los químicos llaman ácido a lo primero y base a lo segundo. En el laboratorio nada se prueba ni se toca: se mira qué hacen las partículas en el agua.', pieza: 'quim-acidos', dibujo: OBJ('limon', 'Un limón y un jabón') },
      { titulo: 'El protón', texto: 'Un átomo de hidrógeno tiene un protón y un electrón. Si pierde su electrón, queda solo el protón: el ion H⁺. Por eso, en este tema, «protón» y «H⁺» son lo mismo.', ecuacion: ['H → H⁺ + e⁻'] },
      { titulo: 'En el agua', texto: 'Un H⁺ no anda suelto en el agua: se pega a una molécula de agua y forma el ion hidronio, H₃O⁺. Muchos libros escriben H⁺ para abreviar. Aquí verás las dos formas.', ecuacion: ['H⁺ + H₂O → H₃O⁺'] },
      { titulo: 'Qué mirar', texto: 'En el juego, elige un ácido y sigue al H que sale de su molécula y llega al agua. Fíjate en cómo queda cada uno después, y con qué carga.' },
    ] },
    ejemplos: EJ1,
    juega: {
      consigna: 'Cuatro ácidos del laboratorio se disuelven en agua. Elige uno y sigue a su H⁺ paso a paso.',
      mision: { texto: 'Elige el HF y haz que le pase su H⁺ al agua.', logrado: v => v.k === 'hf' && v.p === 2, bien: 'Listo: el HF quedó como F⁻ y el agua, como H₃O⁺.' },
      voz: 'Mira cómo queda cada molécula después del traspaso.',
      leyenda: [{ s: 'H⁺', t: 'protón: un H sin su electrón' }, { s: 'H₃O⁺', t: 'hidronio: agua con un H⁺ de más' }],
      controles: [{ id: 'k', etiqueta: 'Ácido', opciones: ['hcl', 'hf', 'hno3', 'acetico'].map(k => ({ valor: k, texto: PARES[k].n })) },
        { id: 'p', etiqueta: 'Momento', opciones: [{ valor: 0, texto: 'Antes' }, { valor: 1, texto: 'El H⁺ pasa' }, { valor: 2, texto: 'Después' }] }],
      dibujo: v => parDibujo(v.k, v.p),
      lectura: v => LEE1(v.k, v.p),
      minimo: 3,
    },
    predice: {
      pregunta: 'El amoníaco, NH₃, también se disuelve en agua y reacciona con ella: NH₃ + H₂O ⇌ NH₄⁺ + OH⁻. En esta reacción, ¿quién hace de ácido?',
      datos: ['A la izquierda están NH₃ y H₂O; a la derecha, NH₄⁺ y OH⁻'],
      voz: 'Compara cada molécula con lo que queda de ella.',
      opciones: [
        { id: 'c', texto: 'El agua: le da un H⁺ al NH₃', correcta: true },
        { id: 'tiene-h', texto: 'El NH₃: tiene tres hidrógenos', error: 'E01', siFuera: 'Bien que miras los H: sin H no hay protón que dar. Pero tener H no basta: aquí el NH₃ no suelta ninguno; gana uno y queda como NH₄⁺.' },
        { id: 'recibe', texto: 'El NH₃: es el que recibe el H⁺', error: 'E02', siFuera: 'Bien visto: el NH₃ recibe el H⁺. Pero quien lo recibe es la base; el ácido es quien lo da, y aquí lo da el agua.' },
        { id: 'neutra', texto: 'Ninguno: el agua es neutra y no cuenta', error: 'AB1', siFuera: 'Bien que el agua pura es neutra. Pero neutra no quiere decir que no participe: aquí pierde un H⁺ y queda como OH⁻.' },
      ],
      // Sin el H suelto del juego: dibujar el agua como HO—H junto al NH₃ diría cuál da el protón (lo vería el alumno antes de responder).
      dibujo: { pieza: 'quim-molecula', datos: { escala: 50, alto: 230, atomos: [{ id: 'n', t: 'NH₃', x: 0.4, y: 0 }, { id: 'w', t: 'H₂O', x: 3, y: 0 }], enlaces: [],
        textos: [{ x: 1.7, y: 0, t: '+' }], flechas: [], resaltos: [], alt: 'NH₃ + H₂O: el amoníaco y una molécula de agua, antes de reaccionar.' }, estado: { corte: 0 } },
      revelar: parDibujo('nh3', 4, true),
      coincide: 'Coincide: el agua pierde un H⁺ y queda como OH⁻; el NH₃ lo gana y queda como NH₄⁺.',
      noCoincide: 'El ácido es el agua: pierde un H⁺ y queda como OH⁻. El NH₃ lo recibe y queda como NH₄⁺: es la base.',
    },
    mira: Object.assign({ haz: ['Pasa el H⁺ al NH₃', 'Busca el primer par', 'Busca el otro par', 'Compara con el HF', 'Mira otras definiciones'], voz: 'Sigamos al H⁺ del agua hasta el NH₃.', pasos: [
      { estado: { corte: 1 }, texto: 'El agua suelta un H⁺ y el NH₃ lo recibe. El que da el protón es el ácido de Brønsted-Lowry; el que lo recibe, la base.', ecuacion: ['H₂O + NH₃ ⇌ OH⁻ + NH₄⁺'] },
      { estado: { corte: 2 }, texto: 'El agua perdió un H⁺ y, con él, una carga positiva: queda OH⁻. El NH₃ ganó ese H⁺ con su carga: queda NH₄⁺.' },
      { estado: { corte: 3 }, texto: 'H₂O y OH⁻ solo se diferencian en un H⁺: son un par conjugado. El OH⁻ es la base conjugada del agua.', ecuacion: ['H₂O → OH⁻ + H⁺'] },
      { estado: { corte: 4 }, texto: 'NH₃ y NH₄⁺ son el otro par: el NH₄⁺ es el ácido conjugado del NH₃. De vuelta, el NH₄⁺ da el H⁺ y el OH⁻ lo recibe.', ecuacion: ['NH₃ + H⁺ → NH₄⁺'] },
      { estado: { corte: 4 }, texto: 'Con el HF, el agua recibió el H⁺; con el NH₃, lo dio. Una sustancia que puede hacer las dos cosas se llama anfótera.' },
      { estado: { corte: 4 }, texto: 'Arrhenius, antes y solo en agua: el ácido libera H⁺ y la base, OH⁻. Lewis, sin protones: la base da un par de electrones y el ácido lo acepta, como el BF₃.', ecuacion: ['BF₃ + F⁻ → BF₄⁻'] },
    ] }, { pieza: 'quim-molecula', datos: parDibujo('nh3', 4, true).datos }),
    regla: {
      texto: 'Arrhenius: en agua, un ácido libera H⁺ y una base libera OH⁻. Brønsted-Lowry: el ácido da un H⁺ y la base lo recibe; lo que queda del ácido es su base conjugada, y lo que se forma de la base, su ácido conjugado. Lewis: el ácido acepta un par de electrones y la base lo da.',
      ecuacion: [{ llave: ['HA'], nota: 'ácido' }, ' + ', { llave: ['B'], nota: 'base' }, ' ⇌ A⁻ + HB⁺'],
      condicion: 'cada par conjugado se diferencia en un solo H⁺ y en una carga. El papel depende de la reacción: el agua hace de base con el HF y de ácido con el NH₃.',
      voz: 'El ácido da el protón; la base lo recibe.',
      dibujo: parDibujo('nh3', 4, true),
    },
    mundo: {
      hecho: 'El bicarbonato de tu sangre da y recibe protones',
      parrafos: [
        ['Cuando corres fuerte, tus músculos sueltan ácidos a la sangre que los rodea. El ion bicarbonato, HCO₃⁻, que la sangre lleva disuelto, recibe esos protones de sobra y se convierte en ácido carbónico, que después sale como dióxido de carbono por los pulmones.', { linea: ['HCO₃⁻ + H⁺ → H₂CO₃'] }],
        'Si en cambio faltan protones, el ácido carbónico suelta uno y vuelve a quedar como bicarbonato. Por eso la sangre resiste los cambios: lleva un par conjugado que recibe o da protones según lo que haga falta.',
      ],
      pregunta: {
        texto: 'Cuando el HCO₃⁻ recibe un H⁺ y queda como H₂CO₃, ¿qué papel hace, y qué es el H₂CO₃ para él?',
        opciones: [
          { id: 'c', texto: 'Hace de base; el H₂CO₃ es su ácido conjugado', correcta: true },
          { id: 'tiene-h', texto: 'Hace de ácido, porque tiene un H', error: 'E01', siFuera: 'Bien que el HCO₃⁻ tiene un H que podría dar. Pero aquí no lo da: recibe otro, y quien recibe el protón hace de base.' },
          { id: 'conj', texto: 'Hace de base; el H₂CO₃ es su base conjugada', error: 'E03', siFuera: 'Bien: recibe el H⁺ y hace de base. Pero lo que se forma al ganar un H⁺ puede devolverlo: es su ácido conjugado.' },
        ],
        porque: 'Quien recibe el H⁺ es la base de Brønsted-Lowry. El H₂CO₃ tiene un H⁺ más que el HCO₃⁻: es su ácido conjugado.',
      },
      fuente: 'OpenStax, Anatomy and Physiology 2e, §26.4 (Acid-Base Balance): el sistema amortiguador de bicarbonato de la sangre.',
    },
    resuelve: { generar: s => resolverDesde(T['acido-da-proton'], s) },
    ahoraTu: { voz: 'Compara cada especie con su pareja al otro lado.', generar: s => desdeGenerador(T['acido-da-proton'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 2: fuerte no es concentrado ----------
  // Objeto: dos frascos iguales. Juego: la lupa de una gota de HCl o de HF, a tres concentraciones (cada dibujo vale
  // 0,005 mol/L; los conteos salen de MA.particulas). Se reserva: el fuerte diluido contra el débil concentrado.
  const KA = { hf: 6.8e-4, acetico: 1.8e-5, cloroso: 0.01 }, ESC2 = 0.005;
  const AC2 = { hcl: { n: 'HCl', e: 'HCl', an: 'Cl-', ant: 'Cl⁻', ka: undefined }, hf: { n: 'HF', e: 'HF', an: 'F-', ant: 'F⁻', ka: KA.hf } };
  function gota(k, c) {
    const s = MA.solucion({ acido: c, Ka: AC2[k].ka }), p = MA.particulas(s, ESC2), tot = Math.round(c / ESC2), ion = k === 'hcl' ? tot : p.n.H;
    return { s, tot, ion, entero: tot - ion };
  }
  function cajaGota(k, c, desde = 0) {
    const g = gota(k, c), A = AC2[k];
    return { titulo: `${A.n} ${f(c, 2)} mol/L`, forma: 'vaso', nivel: 0.95, particulas: [{ e: A.e, n: g.entero, desde }, { e: 'H+', n: g.ion, desde }, { e: A.an, n: g.ion, desde }],
      cuenta: [{ e: A.e, texto: `${g.entero} ${A.n}`, desde }, { e: 'H+', texto: `${g.ion} H⁺`, desde }, { e: A.an, texto: `${g.ion} ${A.ant}`, desde }] };
  }
  const altGota = (k, c) => { const g = gota(k, c); return `${AC2[k].n} ${f(c, 2)} mol/L, ${g.entero} moléculas enteras, ${g.ion} iones H⁺ y ${g.ion} iones ${AC2[k].ant}`; };
  // Auditoría (10 dic): con 80 partículas (HCl 0,2 mol/L) la caja de alto 150 se quedaba sin casillas y se encimaban; la
  // lupa doble, además, pisaba su cuenta en un solo renglón.
  const L2 = Object.assign({ alto: 200 }, chicos(0.85)), L2D = Object.assign({ alto: 190, cuentaPorFila: 1 }, chicos(0.85));
  const lupaGota = (k, c) => lupa([cajaGota(k, c)], `${altGota(k, c)}.`, L2);
  const AC = MA.solucion({ acido: 0.5, Ka: KA.acetico }), HF1 = MA.solucion({ acido: 0.1, Ka: KA.hf });
  const P2 = { hcl: 0.001, ac: 0.5, de1000: Math.round(1000 * AC.ionizacion), hAc: Math.round(AC.H * 1e4) / 1e4 };
  const VIN = MA.solucion({ acido: 0.8, Ka: KA.acetico });
  const D2 = { alfa: 'Grado de ionización: α = [H⁺] / C · 100 %, con C la molaridad del ácido que se disolvió', fuerte: 'Un ácido fuerte se ioniza por completo: su α es 100 %',
    fuerza: 'A mayor K_a, más fuerte es el ácido y más débil es su base conjugada', n: 'Moles de soluto: n = C · V, con V en litros' };
  const EJ2 = [
    E(1, 'El ácido nitroso', 'En una solución de HNO₂ de 0,1 mol/L se mide [H⁺] = 0,0065 mol/L. ¿Qué porcentaje se ionizó?', [D2.alfa], [['Lo ionizado, entre lo disuelto, por 100.', 'α = 0,0065 / 0,1 · 100 % = 6,5 %']], 'α = 6,5 %'),
    E(1, '¿Fuerte o débil?', 'En una solución de un ácido HA de 0,2 mol/L se mide [H⁺] = 0,2 mol/L. ¿El ácido es fuerte o débil?', [D2.alfa, D2.fuerte], [['Todo lo disuelto soltó su H⁺.', 'α = 0,2 / 0,2 · 100 % = 100 %']], 'Es fuerte: α = 100 %'),
    E(1, 'Los H⁺ del ácido nítrico', 'El HNO₃ es un ácido fuerte. ¿Qué concentración de H⁺ tiene una solución de 0,03 mol/L?', [D2.fuerte], ['Se ioniza por completo: cada HNO₃ deja un H⁺, así que hay tantos H⁺ como ácido se disolvió.'], '[H⁺] = 0,03 mol/L'),
    E(1, 'Una flecha o dos', 'El HClO₄ es un ácido fuerte y el HClO, uno débil. ¿Cuál de sus ecuaciones lleva doble flecha?', ['Una flecha: la reacción es completa. Doble flecha: queda una parte sin reaccionar'], ['El HClO₄ se ioniza entero: una flecha. El HClO, solo en parte: doble flecha.'], 'La del HClO'),
    E(1, 'Del porcentaje a los H⁺', 'Una solución de HCOOH de 0,1 mol/L está ionizada 4,2 %. ¿Qué concentración de H⁺ tiene?', [D2.alfa], [['4,2 % es 0,042 en decimal.', '[H⁺] = 0,042 · 0,1 = 0,0042 mol/L']], '[H⁺] = 0,0042 mol/L'),
    E(2, 'Fuerte diluido, débil concentrado', 'Un frasco tiene HNO₃ (fuerte) 0,002 mol/L y otro, HF 0,2 mol/L ionizado 5,7 %. ¿Cuál tiene más H⁺ por litro?', [D2.alfa, D2.fuerte], ['El HNO₃ da todo: 0,002 mol/L de H⁺.', ['El HF da su parte ionizada.', '[H⁺] = 0,057 · 0,2 = 0,0114 mol/L'], 'El HF tiene más H⁺, aunque es el débil.'], 'El HF: 0,0114 mol/L'),
    E(2, 'La misma concentración', 'A 0,1 mol/L, el HF se ioniza 7,9 % y el CH₃COOH, 1,3 %. ¿Cuántas veces más H⁺ tiene la solución de HF?', [D2.alfa], [['Con la misma C, los H⁺ van como los porcentajes.', '7,9 / 1,3 ≈ 6,1']], 'Unas 6,1 veces'),
    E(2, 'Lo que sigue entero', 'Una solución de HCOOH de 0,5 mol/L está ionizada 1,9 %. ¿Qué concentración de HCOOH sigue sin ionizar?', [D2.alfa], [['Si se ioniza 1,9 %, queda entero el 98,1 %.', '0,981 · 0,5 = 0,4905 mol/L']], '0,4905 mol/L de HCOOH'),
    E(2, 'También con las bases', 'A 0,01 mol/L, el NaOH se disocia por completo y el NH₃ se ioniza 4,2 %. ¿Cuántas veces más OH⁻ tiene la solución de NaOH?', ['Para una base, el grado de ionización compara [OH⁻] con C'], [['El NH₃ da su parte ionizada.', '[OH⁻] = 0,042 · 0,01 = 0,00042 mol/L'], ['El NaOH da todo: 0,01 mol/L.', '0,01 / 0,00042 ≈ 24']], 'Unas 24 veces'),
    E(2, 'Dos constantes', 'El K_a del HF es 6,8 × 10⁻⁴ y el del HCN, 4,9 × 10⁻¹⁰. ¿Cuál ácido es más fuerte y cuál tiene la base conjugada más fuerte?', [D2.fuerza], ['10⁻⁴ es mucho mayor que 10⁻¹⁰: el HF es el más fuerte.', 'El HCN es el más débil, así que su base conjugada, CN⁻, es la más fuerte.'], 'El HF; la base más fuerte es CN⁻'),
    E3('Tres frases sobre la fuerza', 'I. Un ácido débil concentrado puede tener más H⁺ que uno fuerte diluido. II. Al diluir un ácido débil, deja de ser débil. III. La base conjugada de un ácido fuerte es fuerte. ¿Cuál es la secuencia correcta?', [D2.alfa, D2.fuerza],
      ['I es verdadera: cuenta también cuánto ácido hay. II es falsa: la fuerza es del ácido y no cambia con el agua. III es falsa: es tan débil que no recupera el H⁺.'], 'VFF',
      [['VVF', 'cree que el agua cambia la fuerza'], ['FFF', 'cree que el fuerte siempre tiene más H⁺'], ['VFV', 'le da al conjugado la fuerza de su ácido'], ['FVV', 'falla en las tres']], 'B'),
    E3('El HCl que lo iguala', 'Un ácido débil HA de 0,25 mol/L está ionizado 2 %. ¿Qué molaridad debe tener un HCl para dar los mismos H⁺ por litro?', [D2.alfa, D2.fuerte],
      [['Los H⁺ del débil.', '[H⁺] = 0,02 · 0,25 = 0,005 mol/L'], 'El HCl se ioniza entero: necesita esa misma molaridad.'], '0,005 mol/L',
      [['0,25 mol/L', 'iguala las molaridades, como si HA fuera fuerte: 0,25 mol/L'], ['0,5 mol/L', 'multiplica por 2 sin pasar el porcentaje a decimal: 0,5 mol/L'], ['0,125 mol/L', 'divide entre 2: 0,125 mol/L'], ['0,245 mol/L', 'da lo que quedó sin ionizar: 0,245 mol/L']], 'D'),
    E3('Ordenar tres bases', 'K_a: HNO₂, 4,5 × 10⁻⁴; HClO, 3 × 10⁻⁸; HCOOH, 1,8 × 10⁻⁴. Ordena sus bases conjugadas de la más fuerte a la más débil.', [D2.fuerza],
      ['De más débil a más fuerte, los ácidos van HClO, HCOOH, HNO₂. Sus bases conjugadas van en ese mismo orden, de la más fuerte a la más débil.'], 'ClO⁻ > HCOO⁻ > NO₂⁻',
      [['NO₂⁻ > HCOO⁻ > ClO⁻', 'ordena las bases como sus ácidos'], ['NO₂⁻ > ClO⁻ > HCOO⁻', 'mira solo los números 4,5; 3 y 1,8'], ['HCOO⁻ > NO₂⁻ > ClO⁻', 'pone primero el número menor, 1,8'], ['ClO⁻ > NO₂⁻ > HCOO⁻', 'acierta la primera y cruza las otras dos']], 'A'),
    E3('Moles de fluoruro', 'En 2 L de una solución de HF de 0,05 mol/L, ionizada 11 %, ¿cuántos moles de F⁻ hay?', [D2.alfa, D2.n, 'Cada HF que se ioniza deja un H⁺ y un F⁻'],
      [['La concentración de F⁻ es la de H⁺.', '0,11 · 0,05 = 0,0055 mol/L'], ['Por los 2 L.', 'n = 0,0055 · 2 = 0,011 mol']], '0,011 mol',
      [['0,0055 mol', 'no multiplica por los 2 L: 0,0055 mol'], ['0,1 mol', 'cuenta todo el HF como ionizado: 0,1 mol'], ['0,089 mol', 'da el HF que quedó entero: 0,089 mol'], ['1,1 mol', 'no pasa el 11 % a decimal: 1,1 mol']], 'E'),
    E3('Más H⁺ no es más fuerte', 'HA tiene 0,5 mol/L y [H⁺] = 0,002 mol/L. HB tiene 0,01 mol/L y [H⁺] = 0,001 mol/L. ¿Cuál es el ácido más fuerte?', [D2.alfa],
      [['HA se ioniza muy poco.', 'α = 0,002 / 0,5 · 100 % = 0,4 %'], ['HB, bastante más.', 'α = 0,001 / 0,01 · 100 % = 10 %']], 'HB: se ioniza 10 %, y HA, 0,4 %',
      [['HA: tiene más H⁺ por litro', 'confunde fuerza con cantidad de H⁺'], ['HA: está más concentrado', 'confunde fuerte con concentrado'], ['Igual de fuertes: los dos son débiles', 'no compara los porcentajes'], ['HA: se ioniza 0,4 % y HB, 0,1 %', 'calcula mal el α de HB']], 'C'),
  ];
  const fuerza = {
    id: 'fuerte-no-es-concentrado', titulo: 'Fuerte no es concentrado', pregunta: '¿Un ácido fuerte siempre tiene más H⁺ que uno débil?',
    temas: ['Pares conjugados y fuerza relativa'], pieza: 'quim-particulas',
    aprendizaje: 'Fuerte es cuánto se ioniza un ácido; concentrado es cuánto ácido hay por litro. Los H⁺ dependen de las dos cosas.',
    actividad: 'Contar en una lupa las moléculas enteras y los iones de dos ácidos.',
    lee: { tarjetas: [
      { titulo: 'Dos frascos iguales', texto: 'En el laboratorio hay dos frascos con la misma molaridad: uno de ácido clorhídrico, HCl, y otro de ácido fluorhídrico, HF. Por fuera se ven iguales, pero no se portan igual en el agua.', pieza: 'quim-acidos', dibujo: FR([{ t: 'HCl', s: '0,1 mol/L' }, { t: 'HF', s: '0,1 mol/L' }], 'Dos frascos del laboratorio') },
      { titulo: 'Ionizarse', texto: 'Cuando una molécula de ácido le da su H⁺ al agua, deja dos iones: el H⁺ y lo que quedó del ácido. A eso se le llama ionizarse. No todas las moléculas de un ácido lo hacen.', ecuacion: ['HF ⇌ H⁺ + F⁻'] },
      { titulo: 'Un número para cada ácido', texto: ['Cada ácido tiene su constante de acidez, ', Ka, ': un número que sale de experimentos. Cuanto mayor es, más se ioniza el ácido. En la idea 4 verás de dónde sale; por ahora sirve para comparar.'] },
      { titulo: 'Qué mirar', texto: 'En el juego, la lupa muestra el ácido que hay en una gota, sin dibujar el agua. Cada dibujo vale 0,005 mol/L. Cuenta las moléculas enteras y los iones H⁺, y cambia la concentración.' },
    ] },
    ejemplos: EJ2,
    juega: {
      consigna: 'Una gota de ácido bajo la lupa, sin dibujar el agua. Cambia el ácido y su concentración, y cuenta.',
      mision: { texto: 'Consigue una lupa con 40 ácidos disueltos y solo 2 iones H⁺.', logrado: v => { const g = gota(v.k, v.c); return g.tot === 40 && g.ion === 2; }, bien: 'Listo: es el HF más concentrado. Hay mucho ácido, pero casi todo sigue entero.' },
      voz: 'Cuenta las moléculas enteras y los iones H⁺.',
      leyenda: [{ s: 'H⁺', t: 'protón suelto (en el agua, H₃O⁺)' }, { s: C_, t: 'molaridad: moles de ácido disueltos por litro' }],
      controles: [{ id: 'k', etiqueta: 'Ácido', opciones: [{ valor: 'hcl', texto: 'HCl' }, { valor: 'hf', texto: 'HF' }] },
        { id: 'c', etiqueta: 'C', color: 'c-o', opciones: [0.05, 0.1, 0.2].map(c => ({ valor: c, texto: `${f(c, 2)} mol/L` })) }],
      dibujo: v => lupaGota(v.k, v.c),
      lectura: v => { const g = gota(v.k, v.c); return [`${AC2[v.k].n} ${f(v.c, 2)} mol/L: ${g.ion} H⁺ por ${g.tot} disueltos`]; },
      minimo: 3,
    },
    predice: {
      pregunta: `El HCl se diluye hasta ${f(P2.hcl, 4)} mol/L. En otro frasco hay CH₃COOH, el ácido débil del vinagre, a ${f(P2.ac, 1)} mol/L. ¿Cuál de los dos tiene más H⁺ por litro?`,
      datos: ['El HCl se ioniza por completo', `En el CH₃COOH ${f(P2.ac, 1)} mol/L se ionizan ${P2.de1000} de cada 1000 moléculas`],
      voz: 'Dos preguntas: qué parte se ioniza y cuánto ácido hay.',
      opciones: [
        { id: 'c', texto: 'El CH₃COOH: es débil, pero hay mucho más ácido', correcta: true },
        { id: 'fuerte', texto: 'El HCl: un ácido fuerte siempre tiene más H⁺', error: 'E04', siFuera: `Bien que el HCl se ioniza entero. Pero del acético hay 500 veces más ácido disuelto, y su pequeña parte ionizada alcanza para superar al HCl diluido.` },
        { id: 'igual', texto: 'Los dos igual: son ácidos y sueltan sus H⁺', error: 'E20', siFuera: 'Bien que los dos sueltan H⁺. Pero no en la misma cantidad: cuenta qué parte se ioniza y cuánto ácido hay en cada litro.' },
        { id: 'debil', texto: 'El HCl: el ácido débil casi no suelta H⁺', error: 'E06', siFuera: `Bien que el acético se ioniza poco. Pero poco no es nada: ${P2.de1000} de cada 1000, de una solución 500 veces más concentrada, superan al HCl diluido.` },
      ],
      dibujo: FR([{ t: 'HCl', s: `${f(P2.hcl, 4)} mol/L` }, { t: 'CH₃COOH', s: `${f(P2.ac, 1)} mol/L` }], 'Dos frascos: ¿cuál tiene más H⁺?'),
      revelar: FR([{ t: 'HCl', s: `H⁺: ${f(P2.hcl, 4)}` }, { t: 'CH₃COOH', s: `H⁺: ${f(P2.hAc, 4)}` }], 'H⁺ de cada frasco, en mol/L'),
      coincide: 'Coincide: el acético se ioniza poco, pero hay quinientas veces más ácido disuelto.',
      noCoincide: `El acético tiene más: ${P2.de1000} de cada 1000 moléculas de una solución de ${f(P2.ac, 1)} mol/L dejan ${f(P2.hAc, 4)} mol/L de H⁺, más que el HCl diluido.`,
    },
    mira: Object.assign({ haz: ['Mira el HF', 'Saca la parte ionizada', 'Vuelve a la predicción', 'Separa fuerte de concentrado'], voz: 'Contemos iones, lupa por lupa.', pasos: [
      { estado: { corte: 1 }, texto: `HCl a 0,1 mol/L: las ${gota('hcl', 0.1).tot} moléculas se ionizaron. Un ácido que se ioniza por completo es un ácido fuerte, y su ecuación lleva una sola flecha.`, ecuacion: ['HCl → H⁺ + Cl⁻'] },
      { estado: { corte: 2 }, texto: `HF a la misma concentración: solo ${gota('hf', 0.1).ion} de ${gota('hf', 0.1).tot}. Es un ácido débil, y su ecuación lleva doble flecha: unas moléculas se rompen mientras otras se vuelven a formar.`, ecuacion: ['HF ⇌ H⁺ + F⁻'] },
      { estado: { corte: 2 }, texto: 'La parte ionizada se llama grado de ionización, α: compara los H⁺ que hay con el ácido que se disolvió. Para el HF de la lupa, la medida exacta da esto.', ecuacion: ['α = ', { frac: [H_, C_] }, ` · 100 % ≈ ${f(100 * HF1.ionizacion, 1)} %`] },
      { estado: { corte: 2 }, texto: `En la predicción, el acético se ioniza ${f(100 * AC.ionizacion, 1)} %. Eso basta para pasar al HCl de ${f(P2.hcl, 4)} mol/L, que da todo lo suyo.`, ecuacion: [H_, ` ≈ ${f(AC.ionizacion, 3)} · ${f(P2.ac, 1)} ≈ `, `${f(P2.hAc, 4)} mol/L`] },
      { estado: { corte: 2 }, texto: ['Fuerte o débil es de cada ácido, y lo mide su ', Ka, '. Concentrado o diluido es de cada solución. Cuanto más fuerte es un ácido, más débil es su base conjugada.'] },
    ] }, { pieza: 'quim-particulas', datos: lupa([cajaGota('hcl', 0.1, 1), cajaGota('hf', 0.1, 2)], `${altGota('hcl', 0.1)}; ${altGota('hf', 0.1)}.`, L2D).datos }),
    regla: {
      texto: 'Un ácido fuerte se ioniza por completo; uno débil, solo en parte: su grado de ionización, α, es la parte ionizada de lo disuelto. Fuerte no es concentrado: la fuerza es del ácido y la concentración, de la solución. A mayor constante de acidez, Kₐ, más fuerte es el ácido y más débil su base conjugada.',
      ecuacion: ['α = ', { frac: [H_, C_] }, ' · 100 %'],
      condicion: 'el ácido entrega un solo H⁺ por molécula. En los exámenes son ácidos fuertes HCl, HBr, HI, HNO₃, HClO₄ y H₂SO₄, y bases fuertes NaOH, KOH, Ca(OH)₂ y Ba(OH)₂; los demás se toman como débiles.',
      voz: 'Fuerte es cuánto se ioniza; concentrado, cuánto hay.',
      dibujo: lupa([cajaGota('hcl', 0.1), cajaGota('hf', 0.1)], `${altGota('hcl', 0.1)}; ${altGota('hf', 0.1)}.`, L2D),
    },
    mundo: {
      hecho: 'El vinagre lleva más ácido que tu estómago',
      parrafos: [
        'El vinagre de cocina trae al menos 4 g de ácido acético en cada 100 mL; uno común, cerca de 5 g: unos 0,8 mol/L. Tu jugo gástrico lleva ácido clorhídrico mucho más diluido, casi siempre menos de 0,1 mol/L, y aun así, en sus momentos más ácidos, tiene más H⁺ por litro que el vinagre.',
        `La diferencia está en la fuerza de cada ácido y no en la cantidad disuelta: el HCl se ioniza por completo, mientras que en el vinagre solo se ionizan unas ${Math.round(1000 * VIN.ionizacion)} de cada 1000 moléculas de ácido acético.`,
      ],
      pregunta: {
        texto: 'Un vinagre tiene 0,8 mol/L de ácido acético, ionizado 0,5 %. ¿Qué concentración de H⁺ tiene?',
        opciones: [
          { id: 'c', texto: `${f(0.8 * 0.005, 3)} mol/L`, correcta: true },
          { id: 'todo', texto: '0,8 mol/L', error: 'E04', siFuera: 'Bien para un ácido fuerte, que suelta todos sus H⁺. Pero el acético es débil: solo se ioniza el 0,5 % de lo disuelto.' },
          { id: 'cien', texto: `${f(0.8 * 0.5, 1)} mol/L`, error: 'QM-SIN-CIEN', siFuera: 'Bien que multiplicas la molaridad por el porcentaje. Pero 0,5 % es 0,005 en decimal, no 0,5.' },
        ],
        porque: `El grado de ionización es la parte ionizada: el 0,5 % de 0,8 mol/L son ${f(0.8 * 0.005, 3)} mol/L de H⁺. Un HCl de 0,01 mol/L, mucho más diluido, ya tiene más.`,
      },
      fuente: 'FDA, CPG 525.825 (vinagre: al menos 4 g de acético por 100 mL); OpenStax, Anatomy and Physiology 2e, §23.4 (la acidez del estómago).',
    },
    resuelve: { generar: s => resolverDesde(T['fuerte-no-es-concentrado'], s) },
    ahoraTu: { voz: 'Separa cuánto ácido hay de cuánto se ioniza.', generar: s => desdeGenerador(T['fuerte-no-es-concentrado'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 3: la escala de pH ----------
  // Objeto: el medidor de pH. Juego: el alumno elige el exponente de [H⁺] y la recta marca el pH (y la lectura, [OH⁻]).
  // Se reserva: qué le pasa al pH al diluir (la Predice). Errores: AB5, AB6, AB7, AB8, E07, QM-NEUTRO-AGUA.
  const sup = e => String(e).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const RECTA = (elementos, extra = {}) => ({ pieza: 'recta', datos: Object.assign({ min: 0, max: 14, paso: 1, cada: 2, variable: 'pH', color: 'h', decimales: 0, filas: 2, elementos }, extra), estado: extra.estado || {} });
  const P3 = { ph0: 2, veces: 100 };
  P3.ph = Math.round(MA.diluir({ acido: 10 ** -P3.ph0 }, P3.veces).despues.aprox.pH);
  const EXT = MA.solucion({ acido: 1e-8 });
  const D3 = { ph: 'pH = −log [H⁺], con [H⁺] en mol/L', poh: 'pOH = −log [OH⁻]', suma: 'A 25 °C: pH + pOH = 14', kw: 'A 25 °C: [H⁺] · [OH⁻] = K_w = 10⁻¹⁴', pot: 'El logaritmo de una potencia de 10 es su exponente: log 10⁻³ = −3',
    th: 'En un ácido o una base fuertes, cada fórmula entrega θ iones H⁺ u OH⁻', prod: 'log (a · b) = log a + log b' };
  const EJ3 = [
    E(1, 'El pH del HBr', 'El HBr es un ácido fuerte. ¿Cuál es el pH de una solución de HBr de 10⁻⁵ mol/L?', [D3.ph, D3.pot], [['Se ioniza entero: [H⁺] = 10⁻⁵ mol/L. El pH es el exponente con el signo cambiado.', 'pH = −log 10⁻⁵ = 5']], 'pH = 5'),
    E(1, 'Del pH a los H⁺', 'Una solución marca pH 9. ¿Cuál es su concentración de H⁺?', [D3.ph, D3.pot], ['El pH es el exponente de [H⁺] con el signo cambiado: aquí el exponente es −9.'], '[H⁺] = 10⁻⁹ mol/L'),
    E(1, 'El agua de mar', 'El agua de mar marca pH 8,1 a 25 °C. ¿Es ácida, neutra o básica?', ['A 25 °C: pH menor que 7, ácida; pH 7, neutra; pH mayor que 7, básica'], ['8,1 es mayor que 7: hay más OH⁻ que H⁺.'], 'Es básica'),
    E(1, 'El otro número', 'Una gaseosa marca pH 3,5 a 25 °C. ¿Cuál es su pOH?', [D3.suma], [['Lo que le falta al pH para 14.', 'pOH = 14 − 3,5 = 10,5']], 'pOH = 10,5'),
    E(1, 'Los OH⁻ de un ácido', 'En una solución ácida, a 25 °C, [H⁺] = 10⁻⁴ mol/L. ¿Cuál es su concentración de OH⁻?', [D3.kw], [['El producto de las dos es 10⁻¹⁴: se divide.', '[OH⁻] = 10⁻¹⁴ / 10⁻⁴ = 10⁻¹⁰ mol/L']], '[OH⁻] = 10⁻¹⁰ mol/L'),
    E(2, 'Una base muy diluida', '¿Cuál es el pH de una solución de NaOH, una base fuerte, de 10⁻⁵ mol/L, a 25 °C?', [D3.poh, D3.suma, D3.pot], [['Cada NaOH entrega un OH⁻: [OH⁻] = 10⁻⁵ mol/L.', 'pOH = −log 10⁻⁵ = 5'], ['El pH es lo que falta para 14.', 'pH = 14 − 5 = 9']], 'pH = 9'),
    E(2, 'Dos OH⁻ por fórmula', '¿Cuál es el pH de una solución de Ba(OH)₂, una base fuerte, de 0,05 mol/L, a 25 °C?', [D3.poh, D3.suma, `${D3.th} (en Ba(OH)₂, θ = 2)`], [['Cada fórmula entrega 2 OH⁻.', '[OH⁻] = 2 · 0,05 = 0,1 mol/L'], ['0,1 es 10⁻¹: el pOH es 1.', 'pH = 14 − 1 = 13']], 'pH = 13'),
    E(2, 'Cuatro unidades de diferencia', 'Un jugo de tomate marca pH 4 y un agua de mar, pH 8. ¿Cuántas veces más H⁺ por litro tiene el jugo?', [D3.ph, D3.pot], [['Sus concentraciones de H⁺ son 10⁻⁴ y 10⁻⁸ mol/L. Se dividen: los exponentes se restan.', '10⁻⁴ / 10⁻⁸ = 10⁴ = 10 000']], '10 000 veces'),
    E(2, 'El ácido de dos H⁺', 'En los exámenes, el H₂SO₄ entrega sus dos H⁺. ¿Cuál es el pH de una solución de H₂SO₄ de 0,005 mol/L?', [D3.ph, `${D3.th} (en H₂SO₄, θ = 2)`], [['Cada fórmula entrega 2 H⁺.', '[H⁺] = 2 · 0,005 = 0,01 mol/L'], ['0,01 es 10⁻².', 'pH = −log 10⁻² = 2']], 'pH = 2'),
    E(2, 'Diluir una base', 'Una solución de KOH, una base fuerte, marca pH 13. Se le agrega agua hasta 10 veces su volumen. ¿Qué pH queda?', [D3.poh, D3.suma], [['El pOH era 1: [OH⁻] pasa de 10⁻¹ a 10⁻² mol/L y el pOH sube a 2.', 'pH = 14 − 2 = 12'], 'El pH de una base baja al diluirla: se acerca a 7.'], 'pH = 12'),
    E3('Con log 2', '¿Cuál es el pH de una solución de HCl, un ácido fuerte, de 0,02 mol/L?', [D3.ph, 'log 2 = 0,30', D3.prod],
      [['[H⁺] = 0,02 mol/L = 2 × 10⁻² mol/L. Su logaritmo es log 2 + log 10⁻², o sea, 0,30 − 2; se le cambia el signo.', 'pH = 2 − 0,30 = 1,70']], '1,70',
      [['2,30', 'suma el logaritmo en vez de restarlo: 2,30'], ['2', 'olvida el 2 que acompaña a la potencia: 2'], ['0,70', 'escribe 0,02 como 2 × 10⁻¹: 0,70'], ['12,30', 'da el pOH: 12,30']], 'A'),
    E3('El hidróxido de bario', '¿Cuál es el pH de una solución de Ba(OH)₂, una base fuerte, de 0,025 mol/L, a 25 °C?', [D3.poh, D3.suma, `${D3.th} (en Ba(OH)₂, θ = 2)`, 'log 5 = 0,70', D3.prod],
      [['Cada fórmula entrega 2 OH⁻.', '[OH⁻] = 2 · 0,025 = 0,05 mol/L'], ['0,05 es 5 × 10⁻².', 'pOH = 2 − 0,70 = 1,30'], ['Lo que falta para 14.', 'pH = 14 − 1,30 = 12,70']], '12,70',
      [['1,30', 'da el pOH: 1,30'], ['12,40', 'no cuenta los 2 OH⁻ de cada fórmula: 12,40'], ['11,30', 'suma el logaritmo en el pOH: 11,30'], ['12', 'olvida el 5 que acompaña a la potencia: 12']], 'C'),
    E3('Un ácido casi sin ácido', `¿Cuál es el pH de una solución de HCl de 10⁻⁸ mol/L, a 25 °C?`, [D3.ph, 'El H⁺ total es el del ácido más el del agua', `En esta solución, el agua aporta ${sci(EXT.OH)} mol/L de H⁺`, 'log 1,05 ≈ 0,02', D3.prod],
      [['El ácido está tan diluido que el agua aporta más H⁺ que él.', '[H⁺] = 10⁻⁸ + 9,5 × 10⁻⁸ = 1,05 × 10⁻⁷ mol/L'], ['Es 1,05 × 10⁻⁷: su logaritmo es log 1,05 + log 10⁻⁷, o sea, 0,02 − 7.', `pH = 7 − 0,02 = ${f(EXT.pH, 2)}`]], f(EXT.pH, 2),
      [['8', 'no cuenta el H⁺ del agua, y un ácido no puede quedar básico: 8'], ['7', 'da el pH del agua pura, sin el ácido: 7'], ['6', 'cuenta mal el exponente: 6'], ['7,02', 'suma el 0,02 en vez de restarlo: 7,02']], 'E'),
    E3('No se promedia', 'Se mezclan volúmenes iguales de HCl de pH 2 y de HCl de pH 4. ¿Qué pH tiene la mezcla?', [D3.ph, 'Al mezclar, se suman los moles y se suman los volúmenes', 'log 5 = 0,70', D3.prod],
      [['En volúmenes iguales, la concentración es el promedio de las dos concentraciones, no de los pH.', '[H⁺] = (10⁻² + 10⁻⁴) / 2 ≈ 5 × 10⁻³ mol/L'], ['Es 5 × 10⁻³: su logaritmo es log 5 + log 10⁻³, o sea, 0,70 − 3.', 'pH ≈ 3 − 0,70 = 2,30']], '2,30',
      [['3', 'promedia los dos pH: 3'], ['6', 'suma los dos pH: 6'], ['2', 'se queda con el más ácido, sin diluirlo: 2'], ['3,70', 'suma el logaritmo en vez de restarlo: 3,70']], 'B'),
    E3('Tres frases sobre el pH', 'I. Ninguna solución tiene pH 0. II. A 25 °C, con [OH⁻] = 10⁻³ mol/L el pH es 11. III. Si el pH baja de 5 a 3, los H⁺ se duplican. ¿Cuál es la secuencia?', [D3.ph, D3.suma],
      ['I es falsa: un HCl de 1 mol/L tiene pH 0. II es verdadera: su pOH es 3. III es falsa: dos unidades de pH son 100 veces más H⁺.'], 'FVF',
      [['VVF', 'cree que la escala empieza en 1'], ['FVV', 'trata el pH como una cantidad que se duplica'], ['FFF', 'toma el pOH por el pH en II'], ['VFV', 'falla en las tres']], 'D'),
  ];
  const escala = {
    id: 'ph-al-diluir', titulo: 'La escala de pH', pregunta: '¿Qué mide el número del pH?',
    temas: ['pH y pOH', 'Ka, Kb y Kw'], pieza: 'recta',
    aprendizaje: 'El pH es el exponente de [H⁺] con el signo cambiado: cada unidad es un factor 10. A 25 °C, pH + pOH = 14.',
    actividad: 'Cambiar cuánto H⁺ hay por litro y leer el medidor.',
    lee: { tarjetas: [
      { titulo: 'El medidor', texto: 'En un laboratorio de suelos, cada muestra se mezcla con agua y se le mete un electrodo. El medidor no muestra moles ni mililitros: muestra un número sin unidad, el pH.', pieza: 'quim-acidos', dibujo: OBJ('medidor', 'El medidor de pH', { lectura: 'pH 5' }) },
      { titulo: 'Números con muchos ceros', texto: 'En el agua pura, a 25 °C, hay 0,0000001 mol/L de H⁺. En el jugo de limón hay unas cien mil veces más. Escribir y comparar números así es incómodo: conviene pasarlos a potencias de 10.', ecuacion: ['0,0000001 = 10⁻⁷'] },
      { titulo: 'El logaritmo', texto: 'El logaritmo de un número es el exponente al que hay que elevar 10 para obtenerlo. Lo viste en Álgebra; aquí casi siempre bastan las potencias de 10.', ecuacion: ['log 1000 = 3', SEP, 'log 0,001 = −3'] },
      { titulo: 'Qué mirar', texto: 'En el juego eliges el exponente de la concentración de H⁺, desde 1 mol/L hasta 10⁻¹⁴ mol/L, y el medidor responde. Mira qué número marca y qué pasa a la vez con los OH⁻.' },
    ] },
    ejemplos: EJ3,
    juega: {
      consigna: 'El medidor responde a los H⁺ que hay en cada litro. Cambia el exponente k y mira el pH.',
      mision: { texto: 'Encuentra el punto donde hay tanto H⁺ como OH⁻.', logrado: v => Math.abs(MA.desdePH(v.k).H - MA.desdePH(v.k).OH) < 1e-12, bien: 'Listo: los dos valen 10⁻⁷ mol/L. A una solución así se le llama neutra.' },
      voz: 'Mira el exponente del H⁺ y el número del medidor.',
      leyenda: [{ s: pH_, t: 'lo que marca el medidor, sin unidad' }, { s: H_, t: 'moles de H⁺ en cada litro' }, { s: OH_, t: 'moles de OH⁻ en cada litro' }, { s: 'k', t: 'tú lo eliges: [H⁺] = 10⁻ᵏ mol/L' }],
      controles: [{ id: 'k', etiqueta: 'k', min: 0, max: 14, paso: 1, inicio: 3, decimales: 0 }],
      dibujo: v => RECTA([{ tipo: 'punto', x: v.k, color: 'h', rotulo: `pH ${v.k}`, fila: 1 }]),
      lectura: v => [H_, ` = 10${sup(-v.k)} y `, OH_, ` = 10${sup(v.k - 14)} mol/L: `, Ph(`pH ${v.k}`)],
      minimo: 3,
    },
    predice: {
      pregunta: `Un frasco de HCl marca pH ${P3.ph0}. Le agregas agua pura hasta que su volumen es ${P3.veces} veces mayor. ¿Qué pH marca ahora el medidor?`,
      datos: ['Al agregar agua, los moles de H⁺ no cambian: se reparten en más volumen', '100 = 10²'],
      voz: 'Piensa qué le pasa al exponente del H⁺.',
      opciones: [
        { id: 'c', texto: `${P3.ph}: dos unidades más`, correcta: true },
        { id: 'baja', texto: '0: dos unidades menos', error: 'AB5', siFuera: 'Bien que cambia en 2 unidades. Pero al diluir quedan menos H⁺ por litro: el exponente se hace más negativo y el pH sube, no baja.' },
        { id: 'igual', texto: '2: sigue siendo el mismo ácido', error: 'AB6', siFuera: 'Bien que sigue siendo HCl, igual de fuerte. Pero el pH no mide la fuerza: mide los H⁺ por litro, y ahora queda la centésima parte.' },
        { id: 'neutro', texto: '7: con tanta agua queda neutro', error: 'QM-NEUTRO-AGUA', siFuera: 'Bien que el agua pura marca 7. Pero el ácido no desaparece: sus H⁺ siguen ahí, repartidos en más volumen, y todavía son muchos más que los del agua.' },
      ],
      dibujo: RECTA([{ tipo: 'punto', x: P3.ph0, color: 'h', rotulo: 'antes de diluir', fila: 1 }]),
      revelar: RECTA([{ tipo: 'punto', x: P3.ph0, color: 'h', rotulo: 'antes', fila: 1 }, { tipo: 'salto', a: P3.ph0, b: P3.ph, color: 'h', rotulo: `${P3.veces} veces más agua`, fila: 2 }]),
      coincide: 'Coincide: cien veces menos H⁺ por litro son dos potencias de 10, y el pH sube 2.',
      noCoincide: `El pH sube a ${P3.ph}: la concentración de H⁺ pasa de 10⁻² a 10⁻⁴ mol/L, dos potencias de 10 menos.`,
    },
    mira: Object.assign({ haz: ['Dilúyelo 100 veces', 'Cuenta los OH⁻ del agua', 'Busca el punto neutro', 'Lee la escala', 'Acércate a 7'], voz: 'Del exponente al pH, y del pH al pOH.', pasos: [
      { estado: { corte: 1 }, texto: 'Con 10⁻² mol/L de H⁺ el medidor marcó 2, y con 10⁻³, marcó 3. El pH es el exponente de esa concentración con el signo cambiado: menos su logaritmo.', ecuacion: [pH_, ' = −log ', H_] },
      { estado: { corte: 2 }, texto: 'Al diluir 100 veces, la concentración de H⁺ se divide entre 100 y baja dos potencias de 10. Cada unidad de pH es un factor 10 en los H⁺.', ecuacion: [H_, ' = 10⁻² / 10² = ', '10⁻⁴ mol/L'] },
      { estado: { corte: 2 }, texto: ['El agua misma se ioniza un poco. A 25 °C, el producto de las concentraciones de H⁺ y de OH⁻ vale siempre lo mismo: la constante del agua, ', Kw, '.'], ecuacion: [H_, ' · ', OH_, ' = ', Kw, ' = 10⁻¹⁴'] },
      { estado: { corte: 3 }, texto: 'Con los OH⁻ se define igual el pOH. Como el producto es 10⁻¹⁴, los dos exponentes siempre suman 14.', ecuacion: [pH_, ' + ', pOH_, ' = 14'] },
      { estado: { corte: 3 }, texto: 'Si hay tanto H⁺ como OH⁻, cada uno vale 10⁻⁷ mol/L y el pH es 7: la solución es neutra. Por debajo de 7 es ácida; por encima, básica.' },
      { estado: { corte: 3 }, texto: 'Por eso un ácido que se diluye se acerca a 7 y nunca lo cruza: cuando le quedan cerca de 10⁻⁷ mol/L, los H⁺ del agua ya no se pueden dejar de lado.' },
    ] }, { pieza: 'recta', datos: RECTA([{ tipo: 'punto', x: 2, color: 'h', rotulo: 'pH 2', fila: 1, desde: 1 }, { tipo: 'salto', a: 2, b: 4, color: 'h', rotulo: 'H⁺ entre 100', fila: 2, desde: 2 },
      { tipo: 'punto', x: 7, rotulo: 'neutro', fila: 1, abierto: true, desde: 3 }]).datos }),
    regla: {
      texto: 'El pH es menos el logaritmo de [H⁺]; el pOH, lo mismo con [OH⁻]. Suman 14: el producto de [H⁺] y [OH⁻] es la constante del agua, 10⁻¹⁴. Cada unidad de pH es un factor 10; a menor pH, más ácida. Un ácido o una base fuertes entregan θ iones por fórmula: los H⁺ u OH⁻ de cada una.',
      ecuacion: [pH_, ' = −log ', H_, SEP, pH_, ' + ', pOH_, ' = 14'],
      condicion: 'la solución está a 25 °C, donde la constante del agua vale 10⁻¹⁴. En H₂SO₄, Ca(OH)₂ y Ba(OH)₂, θ = 2. Si un ácido se diluye hasta cerca de 10⁻⁷ mol/L, se cuenta también el H⁺ del agua.',
      voz: 'El pH es el exponente del H⁺, cambiado de signo.',
      dibujo: RECTA([{ tipo: 'distancia', a: 0, b: 7, rotulo: 'ácida', fila: 1 }, { tipo: 'distancia', a: 7, b: 14, rotulo: 'básica', fila: 1 }, { tipo: 'punto', x: 7, rotulo: 'neutra', fila: 2, abierto: true }]),
    },
    mundo: {
      hecho: 'El mar bajó 0,1 de pH, y eso es mucho',
      parrafos: [
        'Desde que las fábricas y los motores queman carbón y petróleo, el mar absorbe parte del dióxido de carbono que queda en el aire. Ese gas forma un ácido débil en el agua, y el pH de la superficie del mar bajó de cerca de 8,2 a cerca de 8,1.',
        ['Parece poco, pero el pH es una escala de potencias de 10, y un décimo de unidad ya es un cambio grande en los H⁺:', { linea: [{ sup: ['10', '0,1'] }, ' ≈ 1,26'] }, 'Es cerca de 26 % más H⁺ en cada litro, lo bastante para que a los corales y a las conchas les cueste más formar su esqueleto de carbonato.'],
      ],
      pregunta: {
        texto: 'Si el pH del mar bajara una unidad entera, de 8,1 a 7,1, ¿cuánto H⁺ por litro habría comparado con hoy?',
        opciones: [
          { id: 'c', texto: '10 veces más', correcta: true },
          { id: 'parte', texto: 'Un 12 % más', error: 'E07', siFuera: 'Bien que comparas 1 con 8,1. Pero el pH no es una cantidad que se reparta: es un exponente, y una unidad entera es un factor 10.' },
          { id: 'menos', texto: '10 veces menos', error: 'AB5', siFuera: 'Bien el factor 10. Pero a menor pH, más H⁺: si el pH baja, la acidez sube.' },
        ],
        porque: 'Cada unidad de pH es un factor 10 en la concentración de H⁺, y el pH baja cuando los H⁺ suben: habría 10 veces más.',
      },
      fuente: 'NOAA, «Ocean acidification» (noaa.gov): desde la era industrial, el pH de la superficie del mar bajó unas 0,1 unidades; hoy ronda 8,1.',
    },
    resuelve: { generar: s => resolverDesde(T['ph-al-diluir'], s) },
    ahoraTu: { voz: 'Primero la concentración del ion; después, su logaritmo.', generar: s => desdeGenerador(T['ph-al-diluir'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 4: la constante de acidez ----------
  // Objeto: el frasco de HClO₂ (K_a ≈ 0,01 de libro: 1,1 × 10⁻²). Juego: 20 moléculas (cada dibujo, 0,01 mol/L); el alumno
  // elige cuántas están ionizadas y la lectura da el cociente. Se reserva: qué pasa con la parte ionizada al diluir.
  const N4 = 20, U4 = 0.01, C4 = N4 * U4;
  const coc = x => (x * U4) * (x * U4) / ((N4 - x) * U4);
  const EQ4 = MA.solucion({ acido: C4, Ka: KA.cloroso }), DIL4 = MA.solucion({ acido: C4 / 2, Ka: KA.cloroso });
  const cajaCl = (x, titulo, desde = 0, cuenta = true) => ({ titulo, forma: 'vaso', nivel: 0.95, particulas: [{ e: 'HClO2', n: N4 - x, desde }, { e: 'H+', n: x, desde }, { e: 'ClO2-', n: x, desde }],
    cuenta: cuenta ? [{ e: 'HClO2', texto: `${N4 - x} HClO₂`, desde }, { e: 'H+', texto: `${x} H⁺`, desde }, { e: 'ClO2-', texto: `${x} ClO₂⁻`, desde }] : [] });
  // Auditoría (10 dic): el HClO₂ mide unos 30 de ancho y se encimaba en casillas de 22 a 26; aquí va a 0,7 de tamaño.
  const AT4 = chicos(0.7).atomos, ES4 = chicos(0.7).especies;
  const lupaCl = x => lupa([cajaCl(x, 'HClO₂ en una gota')], `${N4 - x} moléculas de HClO₂ enteras, ${x} iones H⁺ y ${x} iones ClO₂⁻.`, { separacion: 26, atomos: AT4, especies: ES4 });
  const X4D = Math.round(N4 * DIL4.ionizacion);
  const lupaDil = lupa([cajaCl(Math.round(N4 * EQ4.ionizacion), `Antes: ${f(C4, 1)} mol/L`, 1), cajaCl(X4D, `Doble de agua`, 2)],
    `antes, ${N4 - 4} moléculas enteras y 4 pares de iones; con el doble de agua, ${N4 - X4D} enteras y ${X4D} pares de iones.`, { separacion: 24, alto: 170, cuentaPorFila: 1, atomos: AT4, especies: ES4 });
  const D4 = { ka: 'Para HA ⇌ H⁺ + A⁻: K_a = [H⁺] · [A⁻] / [HA], con las concentraciones del equilibrio', raiz: 'Si se ioniza menos del 5 %: [H⁺] = √(K_a · C)', raizB: 'Para una base débil que se ioniza menos del 5 %: [OH⁻] = √(K_b · C)',
    conj: 'En un par conjugado, a 25 °C: K_a · K_b = K_w = 10⁻¹⁴', alfa: 'Grado de ionización: α = [H⁺] / C · 100 %', ph: 'pH = −log [H⁺]', prod: 'log (a · b) = log a + log b' };
  const EJ4 = [
    E(1, 'Escribir la constante', 'El HF se ioniza así: HF ⇌ H⁺ + F⁻. ¿Cómo se escribe su K_a?', [D4.ka], ['Arriba van los dos iones, multiplicados; abajo, el ácido que quedó entero.'], 'K_a = [H⁺] · [F⁻] / [HF]'),
    E(1, 'Con las tres concentraciones', 'En el equilibrio de un ácido HA hay [H⁺] = 0,002 mol/L, [A⁻] = 0,002 mol/L y [HA] = 0,4 mol/L. ¿Cuánto vale K_a?', [D4.ka], [['Se reemplaza.', 'K_a = 0,002 · 0,002 / 0,4 = 10⁻⁵']], 'K_a = 10⁻⁵'),
    E(1, 'Los H⁺ del vinagre de laboratorio', 'El K_a del CH₃COOH es 1,8 × 10⁻⁵. ¿Qué concentración de H⁺ tiene una solución de 0,18 mol/L?', [D4.raiz], [['El producto de K_a por C es 3,24 × 10⁻⁶; su raíz es la respuesta.', '[H⁺] = √(1,8 × 10⁻⁵ · 0,18) = 1,8 × 10⁻³ mol/L']], '[H⁺] = 1,8 × 10⁻³ mol/L'),
    E(1, 'La pareja del ácido láctico', 'El K_a del ácido láctico es 1,4 × 10⁻⁴ a 25 °C. ¿Cuánto vale el K_b de su base conjugada?', [D4.conj], [['Se despeja dividiendo.', 'K_b = 10⁻¹⁴ / (1,4 × 10⁻⁴) ≈ 7,1 × 10⁻¹¹']], 'K_b ≈ 7,1 × 10⁻¹¹'),
    E(1, 'Qué parte se ionizó', 'Una solución de CH₃COOH de 0,18 mol/L tiene [H⁺] = 1,8 × 10⁻³ mol/L. ¿Qué porcentaje se ionizó?', [D4.alfa], [['Lo ionizado entre lo disuelto.', 'α = 0,0018 / 0,18 · 100 % = 1 %']], 'α = 1 %'),
    E(2, 'Hasta el pH', 'El K_a del CH₃COOH es 1,8 × 10⁻⁵. ¿Cuál es el pH de una solución de 0,18 mol/L?', [D4.raiz, D4.ph, 'log 1,8 = 0,26', D4.prod], [['Primero los H⁺.', '[H⁺] = √(1,8 × 10⁻⁵ · 0,18) = 1,8 × 10⁻³ mol/L'], ['Es 1,8 × 10⁻³: su logaritmo es log 1,8 + log 10⁻³, o sea, 0,26 − 3.', 'pH ≈ 3 − 0,26 = 2,74']], 'pH ≈ 2,74'),
    E(2, 'Un ácido cualquiera', 'Un ácido débil HA tiene K_a = 4 × 10⁻⁶. ¿Cuál es el pH de una solución de 0,25 mol/L?', [D4.raiz, D4.ph], [['El producto es 10⁻⁶ y su raíz, 10⁻³.', '[H⁺] = √(4 × 10⁻⁶ · 0,25) = 10⁻³ mol/L'], ['El pH es el exponente con el signo cambiado.', 'pH = −log 10⁻³ = 3']], 'pH = 3'),
    E(2, 'Del porcentaje a la constante', 'Un ácido débil HA de 0,1 mol/L está ionizado 2 %. ¿Cuánto vale su K_a?', [D4.ka, D4.alfa], [['Los H⁺ son el 2 % de lo disuelto, y hay tantos A⁻ como H⁺.', '[H⁺] = 0,02 · 0,1 = 0,002 mol/L'], ['Queda entero casi todo: 0,098 mol/L, que se toma como 0,1.', 'K_a ≈ 0,002 · 0,002 / 0,1 = 4 × 10⁻⁵']], 'K_a ≈ 4 × 10⁻⁵'),
    E(2, 'De una base a su ácido', 'El K_b de la piridina, una base débil, es 1,7 × 10⁻⁹ a 25 °C. ¿Cuánto vale el K_a de su ácido conjugado?', [D4.conj], [['Se despeja dividiendo.', 'K_a = 10⁻¹⁴ / (1,7 × 10⁻⁹) ≈ 5,9 × 10⁻⁶']], 'K_a ≈ 5,9 × 10⁻⁶'),
    E(2, 'Diluir cuatro veces', 'Una solución de CH₃COOH (K_a = 1,8 × 10⁻⁵) de 0,18 mol/L se ioniza 1 %. Si se diluye hasta 0,045 mol/L, ¿cuánto se ioniza?', [D4.raiz, D4.alfa], [['Los H⁺ de la solución diluida.', '[H⁺] = √(1,8 × 10⁻⁵ · 0,045) = 9 × 10⁻⁴ mol/L'], ['Entre lo disuelto.', 'α = 0,0009 / 0,045 · 100 % = 2 %'], 'K_a no cambió; la parte ionizada se duplicó.'], 'α = 2 %'),
    E3('El pH del amoníaco', 'El K_b del NH₃ es 1,8 × 10⁻⁵. ¿Cuál es el pH de una solución de NH₃ de 0,18 mol/L, a 25 °C?', [D4.raizB, 'pOH = −log [OH⁻]; pH + pOH = 14', 'log 1,8 = 0,26', D4.prod],
      [['Primero los OH⁻.', '[OH⁻] = √(1,8 × 10⁻⁵ · 0,18) = 1,8 × 10⁻³ mol/L'], ['El pOH.', 'pOH ≈ 3 − 0,26 = 2,74'], ['Y lo que falta para 14.', 'pH ≈ 14 − 2,74 = 11,26']], '11,26',
      [['2,74', 'da el pOH: 2,74'], ['13,26', 'trata al NH₃ como base fuerte: 13,26'], ['10,74', 'suma el logaritmo en el pOH: 10,74'], ['11', 'olvida el 1,8 que acompaña a la potencia: 11']], 'B'),
    E3('La constante desde el pH', 'Una solución de un ácido débil HA de 0,2 mol/L tiene [H⁺] = 2 × 10⁻³ mol/L. ¿Cuánto vale su K_a?', [D4.ka, 'Cada HA que se ioniza deja un H⁺ y un A⁻; aquí se ioniza menos del 5 %'],
      [['Hay tantos A⁻ como H⁺, y casi todo el HA sigue entero.', 'K_a = (2 × 10⁻³)² / 0,2 = 2 × 10⁻⁵']], '2 × 10⁻⁵',
      [['10⁻²', 'no eleva al cuadrado: 10⁻²'], ['4 × 10⁻⁶', 'no divide entre la concentración: 4 × 10⁻⁶'], ['8 × 10⁻⁷', 'multiplica por la concentración: 8 × 10⁻⁷'], ['2 × 10⁻³', 'toma los H⁺ como si fueran la constante: 2 × 10⁻³']], 'E'),
    E3('Fuerte diluido, débil concentrado', 'Un ácido débil HA (K_a = 10⁻⁵) tiene 0,1 mol/L, y un HCl tiene 0,001 mol/L. ¿Qué pH marca cada uno?', [D4.raiz, D4.ph, 'El HCl se ioniza por completo'],
      [['El débil.', '[H⁺] = √(10⁻⁵ · 0,1) = 10⁻³ mol/L'], 'El HCl da todo: también 10⁻³ mol/L. Los dos marcan lo mismo.'], 'Los dos marcan pH 3',
      [['HA marca 1 y el HCl, 3', 'trata al débil como fuerte: 1'], ['HA marca 5 y el HCl, 3', 'usa el exponente de la constante: 5'], ['HA marca 6 y el HCl, 3', 'no saca la raíz: 6'], ['HA marca 3 y el HCl, 11', 'da el pOH del HCl: 11']], 'A'),
    E3('Cuánto ácido hace falta', 'El K_a del CH₃COOH es 1,8 × 10⁻⁵. ¿Qué molaridad de CH₃COOH da una solución de pH 3?', [D4.raiz, D4.ph],
      [['Con pH 3, [H⁺] = 10⁻³ mol/L. De la raíz se despeja C: el cuadrado de los H⁺ entre la constante.', 'C = (10⁻³)² / (1,8 × 10⁻⁵) ≈ 0,056 mol/L']], '0,056 mol/L',
      [['0,001 mol/L', 'trata al acético como fuerte: 0,001 mol/L'], ['18 mol/L', 'divide al revés: 18 mol/L'], ['0,018 mol/L', 'divide la constante entre los H⁺ sin elevar: 0,018 mol/L'], ['55,6 mol/L', 'no eleva los H⁺ al cuadrado: 55,6 mol/L']], 'D'),
    E3('Tres frases sobre la constante', 'I. Al diluir un ácido débil, su K_a baja. II. Al diluirlo, su grado de ionización sube. III. Si K_a = 10⁻⁵, el K_b de su base conjugada es 10⁻⁹, a 25 °C. ¿Cuál es la secuencia correcta?', [D4.ka, D4.conj],
      ['I es falsa: K_a solo cambia con la temperatura. II es verdadera: con más agua se ioniza una parte mayor. III es verdadera: el producto de las dos es 10⁻¹⁴.'], 'FVV',
      [['VVV', 'cree que el agua cambia la constante'], ['FFV', 'cree que la parte ionizada no cambia'], ['VFV', 'cambia la constante y deja fijo el porcentaje'], ['FVF', 'no usa el producto de las dos constantes']], 'C'),
  ];
  const constante = {
    id: 'constante-de-acidez', titulo: 'La constante de acidez', pregunta: '¿Cuánto H⁺ deja un ácido débil?',
    temas: ['Ka, Kb y Kw', 'pH y pOH'], pieza: 'quim-particulas',
    aprendizaje: 'La constante de acidez es el cociente de concentraciones en el equilibrio; no cambia al diluir, y con ella salen los H⁺.',
    actividad: 'Elegir cuántas moléculas se ionizan y mirar un cociente.',
    lee: { tarjetas: [
      { titulo: 'Un ácido débil del laboratorio', texto: ['El ácido cloroso, HClO₂, es un ácido débil. Disuelto en agua, una parte de sus moléculas se ioniza y la otra sigue entera. Al poco rato, las dos partes dejan de cambiar: la solución llegó al equilibrio. Su ', Ka, ' es de unos 0,01.'], pieza: 'quim-acidos', dibujo: FR([{ t: 'HClO₂', s: `${f(C4, 1)} mol/L` }], 'Un frasco de ácido cloroso') },
      { titulo: 'Ida y vuelta', texto: 'En el equilibrio, la reacción no se detiene. A cada instante unas moléculas sueltan su H⁺ y, al mismo ritmo, otros iones se vuelven a juntar. Por eso las cantidades ya no cambian.', ecuacion: ['HClO₂ ⇌ H⁺ + ClO₂⁻'] },
      { titulo: 'Un cociente', texto: 'Para saber si una mezcla llegó al equilibrio se calcula un cociente: arriba, las concentraciones de los dos iones, multiplicadas; abajo, la del ácido que sigue entero. Lo viste en Equilibrio químico.', ecuacion: [{ frac: [['[H⁺] · [ClO₂⁻]'], ['[HClO₂]']] }] },
      { titulo: 'Qué mirar', texto: 'En el juego decides cuántas de las moléculas de HClO₂ de la lupa están ionizadas, y la lectura calcula el cociente. Cada dibujo vale 0,01 mol/L.' },
    ] },
    ejemplos: EJ4,
    juega: {
      consigna: ['Veinte moléculas de HClO₂ en la lupa; cada dibujo vale 0,01 mol/L. Su ', Ka, ' es 0,01. Elige cuántas están ionizadas.'],
      mision: { texto: 'Encuentra cuántas moléculas se ionizan para que el cociente valga 0,01.', logrado: v => Math.abs(coc(v.x) - KA.cloroso) < 1e-9, bien: 'Listo: con ese reparto el cociente es la constante del ácido. Ahí está el equilibrio.' },
      voz: 'Con más iones, el cociente sube.',
      leyenda: [{ s: 'H⁺', t: 'protón suelto (en el agua, H₃O⁺)' }, { s: 'ClO₂⁻', t: 'lo que queda del ácido al ionizarse' }, { s: Ka, t: 'la constante de acidez del HClO₂' }],
      controles: [{ id: 'x', etiqueta: 'Ionizadas', min: 0, max: 10, paso: 1, inicio: 1, decimales: 0 }],
      dibujo: v => lupaCl(v.x),
      // Lector en frío (10 dic): el cociente salía con números, sin decir de qué concentraciones; ahora va su fórmula.
      lectura: v => ['Cociente ', { frac: [['[H⁺] · [ClO₂⁻]'], ['[HClO₂]']] }, ...(v.x === 0 ? [' = 0: sin iones'] : [' = ', { frac: [[`${f(v.x * U4, 2)} · ${f(v.x * U4, 2)}`], [f((N4 - v.x) * U4, 2)]] }, `${ig(coc(v.x), 4)}${f(coc(v.x), 4)}`])],
      minimo: 3,
    },
    predice: {
      pregunta: `La solución de HClO₂ de ${f(C4, 1)} mol/L está en equilibrio, con la quinta parte de sus moléculas ionizada. Se le agrega agua hasta el doble de volumen. En el nuevo equilibrio, ¿qué parte queda ionizada?`,
      datos: [['La ', Ka, ' del HClO₂ no cambia al agregar agua'], 'Con el doble de volumen, cada concentración baja a la mitad'],
      voz: 'Piensa qué le pasa al cociente con el doble de agua.',
      opciones: [
        { id: 'c', texto: 'Una parte mayor que antes', correcta: true },
        { id: 'igual', texto: 'La misma parte: la constante no cambió', error: 'E14', siFuera: 'Bien que la constante no cambia con el agua. Pero la constante es el cociente, no la parte ionizada: al diluir, el cociente cae y hacen falta más iones para recuperarlo.' },
        { id: 'menos', texto: 'Una parte menor: hay menos ácido por litro', error: 'QM-ALFA-BAJA', siFuera: 'Bien que hay menos ácido por litro. Pero bajan las tres concentraciones a la vez: arriba se multiplican dos mitades y abajo va una sola. El cociente cae y se ionizan más moléculas.' },
        { id: 'mitad', texto: 'La mitad de antes, como la concentración', error: 'QM-MITAD', siFuera: 'Bien que la concentración baja a la mitad. Pero la parte ionizada compara iones con moléculas de la misma solución: no se reparte con el agua.' },
      ],
      dibujo: lupa([cajaCl(4, `En equilibrio: ${f(C4, 1)} mol/L`)], `${N4 - 4} moléculas de HClO₂ enteras y 4 pares de iones, antes de agregar agua.`, { separacion: 26, atomos: AT4, especies: ES4 }),
      revelar: Object.assign({}, lupaDil, { estado: { corte: 2 } }),
      coincide: 'Coincide: con más agua, el cociente cae por debajo de la constante y se ionizan más moléculas hasta recuperarlo.',
      noCoincide: `Se ioniza una parte mayor, cerca del ${f(100 * DIL4.ionizacion, 0)} %: al diluir, el cociente cae a la mitad de la constante y la reacción avanza hasta recuperarlo.`,
    },
    mira: Object.assign({ haz: ['Echa el doble de agua', 'Espera el equilibrio', 'Prueba un ácido más débil', 'Prueba una base débil', 'Junta las dos constantes'], voz: 'El cociente antes y después del agua.', pasos: [
      { estado: { corte: 1 }, texto: ['En el equilibrio del juego hay 0,04 mol/L de cada ion y 0,16 mol/L de ácido entero. El cociente de esas concentraciones es la constante de acidez, ', Ka, '.'], ecuacion: [Ka, ` = 0,04 · 0,04 / 0,16 = ${f(coc(4), 2)}`] },
      { estado: { corte: 1 }, texto: 'Con el doble de volumen, las tres concentraciones bajan a la mitad. El cociente cae a la mitad de la constante: ya no hay equilibrio.', ecuacion: [`0,02 · 0,02 / 0,08 = ${f(0.02 * 0.02 / 0.08, 3)}`] },
      { estado: { corte: 2 }, texto: `Para volver al valor de la constante se ionizan más moléculas: en el nuevo equilibrio, cerca del ${f(100 * DIL4.ionizacion, 0)} % (en la lupa, ${X4D} de ${N4}). La constante no cambió; el grado de ionización, sí.`, ecuacion: [`${f(DIL4.H, 3)} · ${f(DIL4.H, 3)} / ${f(C4 / 2 - DIL4.H, 3)} ≈ 0,01`] },
      { estado: { corte: 2 }, texto: 'Si el ácido es mucho más débil, casi todo sigue entero y hay tantos H⁺ como A⁻. Entonces la concentración de H⁺ sale con una raíz.', ecuacion: [H_, ' = ', { raiz: [Ka, ' · ', C_] }] },
      { estado: { corte: 2 }, texto: ['Una base débil, como el NH₃, tiene su constante de basicidad, ', Kb, ', y con ella sale la concentración de OH⁻ de la misma manera.'], ecuacion: [OH_, ' = ', { raiz: [Kb, ' · ', C_] }] },
      { estado: { corte: 2 }, texto: 'En un par conjugado, las dos constantes multiplicadas dan la del agua: cuanto mayor es una, menor es la otra.', ecuacion: [Ka, ' · ', Kb, ' = ', Kw] },
    ] }, { pieza: 'quim-particulas', datos: lupaDil.datos }),
    regla: {
      texto: 'La constante de acidez, Kₐ, es el cociente de concentraciones en el equilibrio: los dos iones multiplicados, entre el ácido entero. No cambia al diluir. Si se ioniza menos del 5 %, los H⁺ salen con la raíz. Una base débil tiene su constante de basicidad, que da los OH⁻. En un par conjugado, su producto es 10⁻¹⁴.',
      ecuacion: [Ka, ' = ', { frac: [['[H⁺] · [A⁻]'], ['[HA]']] }, SEP, H_, ' = ', { raiz: [Ka, ' · ', C_] }, SEP, Ka, ' · ', Kb, ' = ', Kw],
      condicion: 'la solución está en equilibrio a 25 °C y el ácido da un solo H⁺. La raíz vale si se ioniza menos del 5 %; si no, se resuelve la ecuación completa. [HA] es el ácido que quedó entero.',
      voz: 'La constante no cambia al diluir; la parte ionizada, sí.',
      dibujo: lupaCl(4),
    },
    mundo: {
      hecho: 'La lluvia limpia ya es un poco ácida',
      parrafos: [
        ['Aunque el aire esté limpio, cada gota de lluvia disuelve algo del dióxido de carbono que encuentra al caer. Ese gas forma con el agua ácido carbónico, un ácido tan débil que apenas una pequeña parte de sus moléculas se ioniza.', { linea: ['CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻'] }],
        'Por eso la lluvia normal no marca pH 7, sino cerca de 5,6. Se habla de lluvia ácida recién cuando el pH baja de ese valor, porque al agua se le sumaron ácidos fuertes que vienen del humo de fábricas y motores.',
      ],
      pregunta: {
        texto: ['La primera ', Ka, ' del ácido carbónico es 4,3 × 10⁻⁷ y la del ácido acético, 1,8 × 10⁻⁵. A la misma concentración, ¿cuál deja más H⁺?'],
        opciones: [
          { id: 'c', texto: 'El acético: su constante es mayor', correcta: true },
          { id: 'mantisa', texto: 'El carbónico: 4,3 es mayor que 1,8', error: 'QM-MANTISA', siFuera: 'Bien que comparas los números. Pero primero manda la potencia de 10: 10⁻⁷ es cien veces menor que 10⁻⁵.' },
          { id: 'igual', texto: 'Igual: los dos son ácidos débiles', error: 'E20', siFuera: 'Bien: los dos son débiles. Pero débil no es un solo nivel: cada ácido tiene su constante, y a mayor constante, más se ioniza.' },
        ],
        porque: 'A la misma concentración, los H⁺ salen de la raíz de la constante por C: el ácido de mayor constante deja más. La del acético es unas 40 veces mayor.',
      },
      fuente: 'EPA, «What is Acid Rain?»: la lluvia normal tiene pH cerca de 5,6 por el CO₂ disuelto. Constantes: OpenStax, Chemistry 2e, apéndice H.',
    },
    resuelve: { generar: s => resolverDesde(T['constante-de-acidez'], s) },
    ahoraTu: { voz: 'Con la constante salen los H⁺; con los H⁺, el pH o la constante.', generar: s => desdeGenerador(T['constante-de-acidez'], s) },
  };

  // =====================================================================================================================
  // ---------- Idea 5: neutralizar es contar moles ----------
  // Objeto: los frascos de HCl y NaOH. Juego: 8 H⁺ en la lupa y los OH⁻ que el alumno agrega. Se reserva: volúmenes
  // iguales con concentraciones distintas (la Predice). Errores: E09, E11, E16, AB9, QM-SOBRA-REVES.
  const NH5 = 8;
  const cuenta5 = b => ({ agua: Math.min(NH5, b), h: Math.max(0, NH5 - b), oh: Math.max(0, b - NH5) });
  function lupaNeu(b, titulo = 'La mezcla, de cerca') {
    const q = cuenta5(b);
    return lupa([{ titulo, forma: 'vaso', nivel: 0.95, particulas: [{ e: 'H+', n: q.h }, { e: 'OH-', n: q.oh }, { e: 'H2O', n: q.agua }, { e: 'Cl-', n: NH5 }, { e: 'Na+', n: b }],
      cuenta: [{ e: 'H+', texto: `${q.h} H⁺` }, { e: 'OH-', texto: `${q.oh} OH⁻` }, { e: 'H2O', texto: `${q.agua} H₂O` }, { e: 'Cl-', texto: `${NH5} Cl⁻` }, { e: 'Na+', texto: `${b} Na⁺` }] }],
    `${q.h} iones H⁺, ${q.oh} iones OH⁻, ${q.agua} moléculas de agua recién formadas, ${NH5} iones Cl⁻ y ${b} iones Na⁺.`, { separacion: 26, cuentaPorFila: 3 });
  }
  // Lector en frío (10 dic): la Mira mostraba la mezcla final desde el paso 1. Ahora va por pasos: el ácido solo (corte 1),
  // llega la base (corte 2) y reaccionan (corte 3). Cada dibujo, 0,005 mol: 0,04 mol son 8 H⁺ y 0,02 mol, 4 OH⁻.
  const miraNeu = lupa([{ titulo: 'Cada dibujo: 0,005 mol', forma: 'vaso', nivel: 0.95,
    particulas: [{ e: 'H+', n: 4, desde: 1 }, { e: 'H+', n: 4, desde: 1, hasta: 2 }, { e: 'Cl-', n: NH5, desde: 1 }, { e: 'OH-', n: 4, desde: 2, hasta: 2 }, { e: 'Na+', n: 4, desde: 2 }, { e: 'H2O', n: 4, desde: 3 }],
    cuenta: [{ e: 'H+', texto: '8 H⁺', desde: 1, hasta: 2 }, { e: 'H+', texto: '4 H⁺', desde: 3 }, { e: 'OH-', texto: '4 OH⁻', desde: 2, hasta: 2 }, { e: 'OH-', texto: '0 OH⁻', desde: 3 },
      { e: 'H2O', texto: '4 H₂O', desde: 3 }, { e: 'Cl-', texto: `${NH5} Cl⁻`, desde: 1 }, { e: 'Na+', texto: '4 Na⁺', desde: 2 }] }],
    'antes, 8 iones H⁺ y 8 Cl⁻; llega la base con 4 OH⁻ y 4 Na⁺; al final, 4 H⁺, 0 OH⁻, 4 moléculas de agua recién formadas, 8 Cl⁻ y 4 Na⁺.', { separacion: 26, cuentaPorFila: 3 });
  const sobra5 = b => { const q = cuenta5(b); return q.h ? `sobra${q.h === 1 ? '' : 'n'} ${q.h} H⁺` : q.oh ? `sobra${q.oh === 1 ? '' : 'n'} ${q.oh} OH⁻` : 'no sobra ninguno'; };
  const P5 = MA.mezclar({ acido: { C: 0.2, mL: 200 }, base: { C: 0.1, mL: 200 } });
  const p5 = { nA: red(P5.eqAcido), nB: red(P5.eqBase), ex: red(P5.exceso), H: red(P5.excesoH) };
  const D5 = { n: 'Moles de soluto: n = C · V, con V en litros (1 L = 1000 mL)', neu: 'Neutralización: H⁺ + OH⁻ → H₂O, uno con uno', th: 'Moles de H⁺ de un ácido o de OH⁻ de una base: n = θ · C · V',
    tot: 'Los volúmenes se suman; la concentración de lo que sobra es sus moles entre el volumen total', ph: 'pH = −log [H⁺]; pOH = −log [OH⁻]; a 25 °C, pH + pOH = 14', prod: 'log (a · b) = log a + log b' };
  const EJ5 = [
    E(1, 'Los H⁺ de un frasco', '¿Cuántos moles de H⁺ hay en 250 mL de HCl, un ácido fuerte, de 0,2 mol/L?', [D5.n], [['250 mL son 0,25 L.', 'n = 0,2 · 0,25 = 0,05 mol']], '0,05 mol de H⁺'),
    E(1, 'Dos OH⁻ por fórmula', '¿Cuántos moles de OH⁻ hay en 50 mL de Ba(OH)₂, una base fuerte, de 0,1 mol/L?', [D5.th, 'En Ba(OH)₂, θ = 2'], [['50 mL son 0,05 L, y cada fórmula entrega 2 OH⁻.', 'n = 2 · 0,1 · 0,05 = 0,01 mol']], '0,01 mol de OH⁻'),
    E(1, 'Qué sobra', 'En un vaso se juntan 0,03 mol de H⁺ y 0,05 mol de OH⁻. ¿Qué sobra, y cuánto?', [D5.neu], [['Se gastan uno con uno hasta que se acaba el H⁺.', '0,05 − 0,03 = 0,02 mol de OH⁻']], 'Sobran 0,02 mol de OH⁻'),
    E(1, 'Los que solo miran', 'Se mezcla HNO₃ con KOH, los dos fuertes. ¿Cuál es la reacción de verdad y qué iones quedan sin cambiar?', [D5.neu], ['El HNO₃ está como H⁺ y NO₃⁻; el KOH, como K⁺ y OH⁻. Reaccionan el H⁺ y el OH⁻; el K⁺ y el NO₃⁻ son espectadores.'], 'H⁺ + OH⁻ → H₂O; quedan K⁺ y NO₃⁻'),
    E(1, 'Justo', 'Se mezclan 40 mL de HCl de 0,5 mol/L con 100 mL de NaOH de 0,2 mol/L. ¿Sobra algo?', [D5.n, D5.neu], [['Moles de H⁺.', 'n = 0,5 · 0,04 = 0,02 mol'], ['Moles de OH⁻.', 'n = 0,2 · 0,1 = 0,02 mol'], 'Son iguales: no sobra ninguno. Con ácido y base fuertes, la mezcla queda en pH 7.'], 'No sobra nada: pH 7'),
    E(2, 'Sobra ácido', 'Se mezclan 300 mL de HCl de 0,1 mol/L con 200 mL de NaOH de 0,1 mol/L. ¿Cuál es el pH?', [D5.n, D5.neu, D5.tot, D5.ph, 'log 2 = 0,30'], [['Hay 0,03 mol de H⁺ y 0,02 mol de OH⁻: sobran 0,01 mol de H⁺ en 0,5 L.', '[H⁺] = 0,01 / 0,5 = 0,02 mol/L'], ['0,02 es 2 × 10⁻².', 'pH = 2 − 0,30 = 1,70']], 'pH = 1,70'),
    E(2, 'Sobra base', 'Se mezclan 100 mL de HCl de 0,1 mol/L con 150 mL de NaOH de 0,1 mol/L. ¿Cuál es el pH, a 25 °C?', [D5.n, D5.neu, D5.tot, D5.ph, 'log 2 = 0,30'], [['Hay 0,01 mol de H⁺ y 0,015 mol de OH⁻: sobran 0,005 mol de OH⁻ en 0,25 L.', '[OH⁻] = 0,005 / 0,25 = 0,02 mol/L'], ['Primero el pOH.', 'pOH = 2 − 0,30 = 1,70'], ['Y lo que falta para 14.', 'pH = 14 − 1,70 = 12,30']], 'pH = 12,30'),
    E(2, 'Soda en gramos', '¿Cuántos gramos de NaOH sólido neutralizan 500 mL de HCl de 0,1 mol/L?', [D5.n, D5.neu, 'Masa molar del NaOH: 40 g/mol'], [['Moles de H⁺.', 'n = 0,1 · 0,5 = 0,05 mol'], ['Hacen falta los mismos moles de NaOH.', '0,05 · 40 = 2 g']], '2 g de NaOH'),
    E(2, 'Parece que sobra base', 'Se mezclan 50 mL de H₂SO₄ de 0,1 mol/L con 50 mL de NaOH de 0,2 mol/L. ¿Qué sobra?', [D5.th, 'En H₂SO₄, θ = 2; en NaOH, θ = 1', D5.neu], [['Moles de H⁺: cada H₂SO₄ entrega 2.', 'n = 2 · 0,1 · 0,05 = 0,01 mol'], ['Moles de OH⁻.', 'n = 1 · 0,2 · 0,05 = 0,01 mol'], 'Son iguales: no sobra nada.'], 'No sobra nada'),
    E(2, 'Cuánta base', '¿Qué volumen de NaOH de 0,5 mol/L neutraliza 0,03 mol de H⁺?', [D5.n, D5.neu], [['Hacen falta 0,03 mol de OH⁻; se despeja el volumen.', 'V = 0,03 / 0,5 = 0,06 L'], '0,06 L son 60 mL.'], '60 mL'),
    E3('Antes de la equivalencia', 'A 40 mL de HCl de 0,25 mol/L se le agregan 10 mL de NaOH de 0,5 mol/L. ¿Cuál es el pH de la mezcla?', [D5.n, D5.neu, D5.tot, D5.ph],
      [['Hay 0,01 mol de H⁺ y 0,005 mol de OH⁻: sobran 0,005 mol de H⁺ en 0,05 L.', '[H⁺] = 0,005 / 0,05 = 0,1 mol/L'], ['0,1 es 10⁻¹.', 'pH = −log 10⁻¹ = 1']], '1',
      [['7', 'cree que toda mezcla de ácido y base queda neutra: 7'], ['0,90', 'divide solo entre los 40 mL del ácido: 0,90'], ['2,30', 'no divide entre el volumen: 2,30'], ['13', 'da el pOH: 13']], 'D'),
    E3('Con el ácido de dos H⁺', 'Se mezclan 200 mL de H₂SO₄ de 0,05 mol/L con 300 mL de KOH de 0,1 mol/L. ¿Cuál es el pH, a 25 °C?', [D5.th, 'En H₂SO₄, θ = 2; en KOH, θ = 1', D5.neu, D5.tot, D5.ph, 'log 2 = 0,30'],
      [['Hay 0,02 mol de H⁺ y 0,03 mol de OH⁻: sobran 0,01 mol de OH⁻ en 0,5 L.', '[OH⁻] = 0,01 / 0,5 = 0,02 mol/L'], ['El pOH.', 'pOH = 2 − 0,30 = 1,70'], ['Y el pH.', 'pH = 14 − 1,70 = 12,30']], '12,30',
      [['1,70', 'da el pOH: 1,70'], ['12,60', 'cuenta un solo H⁺ por cada H₂SO₄: 12,60'], ['7', 'cree que toda mezcla de ácido y base queda neutra: 7'], ['12,70', 'divide solo entre los 200 mL del ácido: 12,70']], 'A'),
    E3('Llegar a pH 2', '¿Qué volumen de NaOH de 0,1 mol/L hay que agregar a 100 mL de HCl de 0,1 mol/L para que el pH quede en 2?', [D5.n, D5.neu, D5.tot, D5.ph],
      [['Con pH 2 deben quedar 0,01 mol/L de H⁺. Si V es el volumen de base en litros, sobran 0,01 − 0,1 · V moles en 0,1 + V litros.', '0,01 − 0,1 · V = 0,01 · (0,1 + V)'], ['Se despeja V.', 'V = 0,009 / 0,11 ≈ 0,0818 L']], '81,8 mL',
      [['100 mL', 'neutraliza todo el ácido: 100 mL'], ['90 mL', 'olvida que el volumen crece al agregar la base: 90 mL'], ['99 mL', 'deja sin neutralizar el 1 % del ácido: 99 mL'], ['10 mL', 'neutraliza solo los 0,001 mol que deben sobrar: 10 mL']], 'C'),
    E3('Cal en gramos', '¿Cuántos gramos de Ca(OH)₂ sólido neutralizan 2 L de HCl de 0,05 mol/L?', [D5.n, D5.neu, 'Cada Ca(OH)₂ entrega 2 OH⁻', 'Masa molar del Ca(OH)₂: 74 g/mol'],
      [['Moles de H⁺.', 'n = 0,05 · 2 = 0,1 mol'], ['Cada Ca(OH)₂ neutraliza 2 H⁺: hace falta la mitad de moles.', '0,05 · 74 = 3,7 g']], '3,7 g',
      [['7,4 g', 'usa un mol de cal por cada mol de H⁺: 7,4 g'], ['14,8 g', 'multiplica por 2 en vez de dividir: 14,8 g'], ['0,05 g', 'da los moles de cal, no los gramos: 0,05 g'], ['1,85 g', 'divide dos veces entre 2: 1,85 g']], 'B'),
    E3('Tres frases sobre neutralizar', 'I. Volúmenes iguales de un ácido y una base fuertes siempre dan pH 7. II. Al neutralizar HCl con NaOH, el Na⁺ y el Cl⁻ no cambian. III. Si sobra OH⁻, el pH pasa de 7. ¿Cuál es la secuencia?', [D5.neu, D5.n],
      ['I es falsa: cuentan los moles, no los volúmenes. II es verdadera: son iones espectadores. III es verdadera: con OH⁻ de sobra la mezcla es básica.'], 'FVV',
      [['VVV', 'cree que volúmenes iguales son moles iguales'], ['FFV', 'hace reaccionar a los espectadores'], ['VVF', 'iguala volúmenes y niega que la base suba el pH'], ['FVF', 'niega que la base de sobra suba el pH']], 'E'),
  ];
  // Lector en frío (10 dic): ninguna tarjeta traía dibujo. Las de mezclas llevan los frascos con su volumen (el
  // planteamiento: la concentración va en el enunciado y nada de la respuesta va en la figura).
  const FR5 = { 0: [['HCl', '250 mL']], 1: [['Ba(OH)₂', '50 mL']], 4: [['HCl', '40 mL'], ['NaOH', '100 mL']], 5: [['HCl', '300 mL'], ['NaOH', '200 mL']],
    6: [['HCl', '100 mL'], ['NaOH', '150 mL']], 8: [['H₂SO₄', '50 mL'], ['NaOH', '50 mL']], 9: [['NaOH', '? mL']], 10: [['HCl', '40 mL'], ['NaOH', '10 mL']],
    11: [['H₂SO₄', '200 mL'], ['KOH', '300 mL']], 12: [['HCl', '100 mL'], ['NaOH', '? mL']] };
  for (const [k, et] of Object.entries(FR5)) EJ5[k].figura = FR(et.map(([t, s]) => ({ t, s })), et.length === 1 ? `Un frasco de ${et[0][0]}` : `${et[0][0]} y ${et[1][0]}, antes de mezclar`);
  const neutralizar = {
    id: 'neutralizacion', titulo: 'Neutralizar es contar moles', pregunta: '¿Qué queda al mezclar un ácido con una base?',
    temas: ['Neutralización y titulación'], pieza: 'quim-particulas',
    aprendizaje: 'Cada H⁺ se junta con un OH⁻ y forma agua. Se cuentan los moles; lo que sobra, entre el volumen total, da el pH.',
    actividad: 'Agregar iones OH⁻ a una lupa con ocho H⁺.',
    lee: { tarjetas: [
      { titulo: 'Dos frascos que se juntan', texto: 'En el laboratorio, con guantes y lentes, se vierte una solución de ácido clorhídrico sobre otra de hidróxido de sodio. El vaso se entibia: hubo una reacción. A la reacción de un ácido con una base se le llama neutralización.', pieza: 'quim-acidos', dibujo: FR([{ t: 'HCl' }, { t: 'NaOH' }], 'Un ácido y una base del laboratorio') },
      { titulo: 'Qué reacciona de verdad', texto: 'En el agua, el HCl está como H⁺ y Cl⁻, y el NaOH, como Na⁺ y OH⁻. Los que reaccionan son el H⁺ y el OH⁻, que forman agua. El Na⁺ y el Cl⁻ quedan como estaban: son iones espectadores.', ecuacion: ['H⁺ + OH⁻ → H₂O'] },
      { titulo: 'Contar en moles', texto: 'Para saber cuántos H⁺ o cuántos OH⁻ trae un frasco no basta su volumen ni su concentración por separado: los moles son la molaridad por el volumen en litros, como en Soluciones.', ecuacion: [n_, ' = ', C_, ' · ', V_] },
      { titulo: 'Qué mirar', texto: 'En el juego hay ocho iones H⁺ en la lupa y tú agregas los OH⁻ de uno en uno. Mira qué se forma, qué iones quedan sin pareja y cuáles no cambian.' },
    ] },
    ejemplos: EJ5,
    juega: {
      consigna: 'Ocho H⁺ de un ácido fuerte esperan en la lupa. Agrega OH⁻ de una base fuerte y mira qué pasa.',
      mision: { texto: 'Agrega OH⁻ hasta que no sobre ni H⁺ ni OH⁻.', logrado: v => cuenta5(v.b).h === 0 && cuenta5(v.b).oh === 0, bien: 'Listo: cada H⁺ encontró su OH⁻. Solo quedan agua, Na⁺ y Cl⁻: agua con sal.' },
      voz: 'Cada OH⁻ busca un H⁺.',
      leyenda: [{ s: 'H⁺', t: 'protón del ácido' }, { s: 'OH⁻', t: 'ion hidróxido de la base' }, { s: 'Na⁺, Cl⁻', t: 'iones espectadores: no reaccionan' }],
      controles: [{ id: 'b', etiqueta: 'OH⁻ agregados', min: 0, max: 12, paso: 1, inicio: 0, decimales: 0 }],
      dibujo: v => lupaNeu(v.b),
      lectura: v => [`${NH5} H⁺ con ${v.b} OH⁻: ${cuenta5(v.b).agua} H₂O y ${sobra5(v.b)}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Mezclas 200 mL de HCl de 0,2 mol/L con 200 mL de NaOH de 0,1 mol/L. ¿Cómo queda la mezcla?',
      datos: ['200 mL son 0,2 L', 'Cada HCl entrega un H⁺, y cada NaOH, un OH⁻'],
      voz: 'Cuenta moles, no mililitros.',
      opciones: [
        { id: 'c', texto: `Ácida: sobran ${cn(p5.ex)} mol de H⁺`, correcta: true },
        { id: 'vol', texto: 'Neutra: se mezclaron volúmenes iguales', error: 'E11', siFuera: 'Bien que los volúmenes son iguales. Pero lo que reacciona son moles, y el ácido es el doble de concentrado: trae el doble de H⁺ que OH⁻ trae la base.' },
        { id: 'cancela', texto: 'Neutra: un ácido y una base siempre se neutralizan', error: 'E09', siFuera: 'Bien que se neutralizan uno con uno. Pero solo hasta que se acaba el que está en menor cantidad: aquí se acaban los OH⁻ y quedan H⁺ sin pareja.' },
        { id: 'basica', texto: `Básica: sobran ${cn(p5.ex)} mol de OH⁻`, error: 'QM-SOBRA-REVES', siFuera: 'Bien la resta de moles. Pero el que estaba de más es el H⁺: lo que queda sin pareja es H⁺, no OH⁻.' },
      ],
      dibujo: FR([{ t: 'HCl', s: '0,2 mol/L' }, { t: 'NaOH', s: '0,1 mol/L' }], '200 mL de cada uno'),
      revelar: lupaNeu(4, 'Cada dibujo: 0,005 mol'),
      coincide: `Coincide: ${cn(p5.nA)} mol de H⁺ contra ${cn(p5.nB)} mol de OH⁻. Sobra H⁺ y la mezcla queda ácida.`,
      noCoincide: `Queda ácida: había ${cn(p5.nA)} mol de H⁺ y solo ${cn(p5.nB)} mol de OH⁻. Los volúmenes iguales no bastan: se cuentan moles.`,
    },
    mira: Object.assign({ haz: ['Agrega la base', 'Junta H⁺ con OH⁻', 'Repártelo en la mezcla', 'Saca el pH', 'Prueba con 2 OH⁻'], voz: 'Moles, resta, volumen total y pH.', pasos: [
      { estado: { corte: 1 }, texto: 'Primero los moles de cada uno, con el volumen en litros. El ácido trae estos moles de H⁺.', ecuacion: [n_, ' = 0,2 · 0,2 = ', Nf(`${cn(p5.nA)} mol`)] },
      { estado: { corte: 2 }, texto: 'La base trae la mitad de moles de OH⁻. Reaccionan uno con uno, hasta que el OH⁻ se acaba.', ecuacion: [n_, ' = 0,1 · 0,2 = ', Nf(`${cn(p5.nB)} mol`)] },
      { estado: { corte: 3 }, texto: 'Lo que sobra es H⁺, y queda repartido en todo el líquido: los dos volúmenes se suman.', ecuacion: [`${cn(p5.nA)} − ${cn(p5.nB)} = `, Nf(`${cn(p5.ex)} mol de H⁺`)] },
      { estado: { corte: 3 }, texto: 'La concentración de lo que sobra son esos moles entre los 0,4 L de mezcla.', ecuacion: [H_, ` = ${cn(p5.ex)} / 0,4 = `, `${cn(p5.H)} mol/L`] },
      { estado: { corte: 3 }, texto: 'Y de ahí sale el pH, con log 5 igual a 0,70: la mezcla queda ácida.', ecuacion: [pH_, ' = 2 − 0,70 = ', Ph(f(P5.pH, 2))] },
      { estado: { corte: 3 }, texto: 'Si la base entrega 2 OH⁻ por fórmula, como el Ca(OH)₂, o el ácido 2 H⁺, como el H₂SO₄, sus moles se multiplican por ese número, θ.', ecuacion: [n_, ' = θ · ', C_, ' · ', V_] },
    ] }, { pieza: 'quim-particulas', datos: miraNeu.datos }),
    regla: {
      texto: 'Neutralizar es juntar H⁺ con OH⁻ para formar agua, uno con uno. Se cuentan los moles de cada uno, con su θ (los H⁺ u OH⁻ de cada fórmula), y se restan. Lo que sobra, entre el volumen total, da la concentración de H⁺ o de OH⁻, y de ahí el pH. Si no sobra nada, el pH es 7.',
      ecuacion: [n_, ' = θ · ', C_, ' · ', V_, SEP, H_, ' = ', { frac: [['moles que sobran'], [V_, ' total']] }],
      condicion: 'el ácido y la base son fuertes, los volúmenes se pueden sumar y la temperatura es 25 °C. Si sobra OH⁻, primero sale el pOH. Volúmenes iguales no significan moles iguales.',
      voz: 'Primero moles; después, volumen total; al final, pH.',
      dibujo: lupaNeu(4, 'Cada dibujo: 0,005 mol'),
    },
    mundo: {
      hecho: 'La cal le quita la acidez a la chacra',
      parrafos: [
        'En la selva peruana, la lluvia abundante lava el suelo y lo deja ácido, a veces con pH menor que 5. En un suelo así, el cacao y el café crecen mal. Por eso muchos agricultores le echan cal meses antes de sembrar, y a eso le llaman encalar.',
        ['Una de las que se usan es la cal apagada, hidróxido de calcio, y cada una de sus fórmulas entrega dos OH⁻, que se juntan con los H⁺ del suelo y forman agua:', { linea: ['Ca(OH)₂ + 2 H⁺ → Ca²⁺ + 2 H₂O'] }, 'La dosis no se calcula a ojo: sale de un análisis del suelo y de contar moles, igual que en el laboratorio.'],
      ],
      pregunta: {
        texto: '¿Cuántos moles de H⁺ neutralizan 5 mol de Ca(OH)₂?',
        opciones: [
          { id: 'c', texto: '10 mol', correcta: true },
          { id: 'uno', texto: '5 mol', error: 'QM-SIN-THETA', siFuera: 'Bien para una base como el NaOH, que entrega un OH⁻. Pero cada Ca(OH)₂ entrega dos: neutraliza el doble de H⁺.' },
          { id: 'medio', texto: '2,5 mol', error: 'QM-THETA-REVES', siFuera: 'Bien que usas el 2 de la fórmula. Pero va multiplicando: cada mol de cal trae 2 mol de OH⁻, no medio.' },
        ],
        porque: 'Cada OH⁻ neutraliza un H⁺, y cada Ca(OH)₂ entrega 2 OH⁻: 5 mol de cal traen 10 mol de OH⁻.',
      },
      fuente: 'FAO, Portal de Suelos, «Suelos ácidos»: el encalado con cal o dolomita neutraliza la acidez del suelo.',
    },
    resuelve: { generar: s => resolverDesde(T.neutralizacion, s) },
    ahoraTu: { voz: 'Cuenta los moles de H⁺ y de OH⁻ antes que nada.', generar: s => desdeGenerador(T.neutralizacion, s) },
  };

  // =====================================================================================================================
  // ---------- Idea 6: la titulación ----------
  // Objeto: la bureta (quim-soluciones). Juego: la curva de 25 mL de HCl 0,1 mol/L con NaOH 0,1 mol/L, punto a punto
  // (sin automático: la misión no se cumple sola). Se reserva: la equivalencia de un ácido débil (la Predice).
  const VA = 25, CA = 0.1, CB = 0.1;
  const phTit = (vb, ka, ca = CA) => MA.titulacion({ C: ca, mL: VA, Ka: ka }, { C: CB }, [vb])[0].pH;
  const curva = (ka, hasta = 50, ca = CA) => Array.from({ length: Math.round(hasta * 2) + 1 }, (_, i) => [i / 2, phTit(i / 2, ka, ca)]);
  const ejesTit = (extra = {}) => ({ pieza: 'ejes', datos: Object.assign({
    x: { min: 0, max: 50, paso: 10, nombre: 'V de NaOH', unidad: 'mL', decimales: 0, color: 'i' },
    y: { min: 0, max: 14, paso: 2, nombre: 'pH', decimales: 0, color: 'h' }, ajustado: true,
    alt: 'Curva de titulación: pH contra el volumen de NaOH de 0,1 mol/L agregado a 25 mL de ácido de 0,1 mol/L.' }, extra), estado: extra.estado || {} });
  const PE6 = phTit(25, KA.acetico), zona = v => (v < VA ? 'sobra ácido' : v > VA ? 'sobra base' : 'no sobra ninguno');
  const D6 = { eq: 'En el punto de equivalencia: θ_a · C_a · V_a = θ_b · C_b · V_b (a: el ácido; b: la base)', n: 'Moles de soluto: n = C · V, con V en litros',
    ind: 'Viraje: naranja de metilo, pH 3,1 a 4,4; rojo de metilo, 4,4 a 6,2; fenolftaleína, 8,2 a 10', sal: 'El ion que deja un ácido débil es una base débil; el que deja una base débil es un ácido débil',
    tot: 'Los volúmenes se suman; la concentración de lo que sobra es sus moles entre el volumen total', ph: 'pH = −log [H⁺]; pOH = −log [OH⁻]; a 25 °C, pH + pOH = 14', prod: 'log (a · b) = log a + log b' };
  const EJ6 = [
    E(1, 'Cuánta base se gasta', 'Se titulan 20 mL de HCl de 0,15 mol/L con NaOH de 0,1 mol/L. ¿Qué volumen de base se gasta hasta la equivalencia?', [D6.eq, 'En HCl y en NaOH, θ = 1'], [['Se despeja el volumen de la base.', 'V_b = 0,15 · 20 / 0,1 = 30 mL']], 'V_b = 30 mL'),
    E(1, 'Los OH⁻ que salieron', 'En una titulación se gastaron 18 mL de NaOH de 0,1 mol/L. ¿Cuántos moles de OH⁻ salieron de la bureta?', [D6.n], [['18 mL son 0,018 L.', 'n = 0,1 · 0,018 = 0,0018 mol']], '0,0018 mol de OH⁻'),
    E(1, 'Leer la bureta', 'Al empezar, la bureta marcaba 2,4 mL; al llegar al punto final, 26,9 mL. ¿Qué volumen de base se gastó?', ['El volumen gastado es la lectura final menos la inicial'], [['Se restan las dos lecturas.', '26,9 − 2,4 = 24,5 mL']], '24,5 mL'),
    E(1, 'Dos puntos distintos', 'En una titulación, ¿qué diferencia hay entre el punto de equivalencia y el punto final?', ['Punto de equivalencia: la base agregada gastó justo todo el ácido', 'Punto final: el momento en que el indicador cambia de color'], ['Uno sale de contar moles; el otro es lo que se ve. Un buen indicador hace que casi coincidan.'], 'Equivalencia: moles justos; punto final: cambio de color'),
    E(1, 'Fuerte con fuerte', 'Se titula HNO₃, un ácido fuerte, con KOH, una base fuerte, a 25 °C. ¿Qué pH hay en el punto de equivalencia?', ['Los iones K⁺ y NO₃⁻ no reaccionan con el agua'], ['En la equivalencia no sobra ácido ni base: quedan K⁺ y NO₃⁻ en agua, y ninguno cambia el pH.'], 'pH 7'),
    E(2, 'La concentración que faltaba', 'Para titular 25 mL de una solución de HCl se gastan 20 mL de NaOH de 0,125 mol/L. ¿Cuál es la concentración del ácido?', [D6.eq, 'En HCl y en NaOH, θ = 1'], [['Se despeja la concentración del ácido.', 'C_a = 0,125 · 20 / 25 = 0,1 mol/L']], 'C_a = 0,1 mol/L'),
    E(2, 'El ácido de batería, diluido', 'Para titular 10 mL de una solución de H₂SO₄ se gastan 16 mL de NaOH de 0,25 mol/L. ¿Cuál es la concentración del ácido?', [D6.eq, 'En H₂SO₄, θ = 2; en NaOH, θ = 1'], [['Cada H₂SO₄ entrega 2 H⁺: el 2 va con el ácido.', 'C_a = 1 · 0,25 · 16 / (2 · 10) = 0,2 mol/L']], 'C_a = 0,2 mol/L'),
    E(2, 'Un vinagre de cocina', 'Para titular 5 mL de vinagre se gastan 42 mL de NaOH de 0,1 mol/L. ¿Cuál es la molaridad de su ácido acético?', [D6.eq, 'En CH₃COOH y en NaOH, θ = 1'], [['Aunque el ácido sea débil, los moles se cuentan igual.', 'C_a = 0,1 · 42 / 5 = 0,84 mol/L']], 'C_a = 0,84 mol/L'),
    E(2, 'Elegir el indicador', 'Al titular CH₃COOH con NaOH, el punto de equivalencia cae en pH 8,7. ¿Qué indicador conviene?', [D6.ind], ['Tiene que cambiar de color cerca de pH 8,7: solo el intervalo de la fenolftaleína lo contiene.'], 'La fenolftaleína'),
    E(2, 'Una base débil en el matraz', 'Al titular NH₃ con HCl, el punto de equivalencia cae en pH 5,3. ¿Qué indicador conviene?', [D6.ind, D6.sal], ['Queda NH₄⁺, un ácido débil: por eso el pH cae por debajo de 7. El intervalo que contiene 5,3 es el del rojo de metilo.'], 'El rojo de metilo'),
    E3('La acidez de un vinagre', 'Para titular 10 mL de vinagre se gastan 14 mL de NaOH de 0,5 mol/L. ¿Cuántos gramos de ácido acético hay en 100 mL de ese vinagre?', [D6.n, 'En la equivalencia, los moles de NaOH igualan a los de ácido acético', 'Masa molar del ácido acético: 60 g/mol'],
      [['Moles de NaOH gastados, que son los de ácido en 10 mL.', 'n = 0,5 · 0,014 = 0,007 mol'], ['En gramos.', '0,007 · 60 = 0,42 g'], 'En 100 mL hay 10 veces más: 4,2 g.'], '4,2 g',
      [['0,42 g', 'da los gramos de los 10 mL: 0,42 g'], ['42 g', 'multiplica por 100 en vez de por 10: 42 g'], ['0,07 g', 'da los moles de los 100 mL sin pasarlos a gramos: 0,07 g'], ['2,1 g', 'cuenta dos H⁺ por cada CH₃COOH: 2,1 g']], 'C'),
    E3('A mitad de camino', 'A 25 mL de HCl de 0,1 mol/L se le agregan 15 mL de NaOH de 0,1 mol/L. ¿Cuál es el pH?', [D6.n, D6.tot, D6.ph, 'log 2,5 = 0,40', D6.prod],
      [['Hay 0,0025 mol de H⁺ y 0,0015 mol de OH⁻: sobran 0,001 mol de H⁺ en 0,04 L.', '[H⁺] = 0,001 / 0,04 = 0,025 mol/L'], ['0,025 es 2,5 × 10⁻².', 'pH = 2 − 0,40 = 1,60']], '1,60',
      [['7', 'cree que toda mezcla de ácido y base queda neutra: 7'], ['1,40', 'divide solo entre los 25 mL del ácido: 1,40'], ['3', 'no divide entre el volumen: 3'], ['12,40', 'da el pOH: 12,40']], 'E'),
    E3('Pasada la equivalencia', 'A 25 mL de HCl de 0,1 mol/L se le agregan 37,5 mL de NaOH de 0,1 mol/L. ¿Cuál es el pH, a 25 °C?', [D6.n, D6.tot, D6.ph, 'log 2 = 0,30', D6.prod],
      [['Hay 0,0025 mol de H⁺ y 0,00375 mol de OH⁻: sobran 0,00125 mol de OH⁻ en 0,0625 L.', '[OH⁻] = 0,00125 / 0,0625 = 0,02 mol/L'], ['El pOH.', 'pOH = 2 − 0,30 = 1,70'], ['Y el pH.', 'pH = 14 − 1,70 = 12,30']], '12,30',
      [['1,70', 'da el pOH: 1,70'], ['12,70', 'divide solo entre los 25 mL del ácido: 12,70'], ['7', 'cree que toda mezcla de ácido y base queda neutra: 7'], ['11,10', 'no divide entre el volumen: 11,10']], 'A'),
    E3('La pureza de una soda', 'Una muestra de 0,5 g de soda cáustica se disuelve y gasta 20 mL de HCl de 0,5 mol/L. ¿Qué porcentaje de la muestra es NaOH?', [D6.n, 'En la equivalencia, los moles de HCl igualan a los de NaOH', 'Masa molar del NaOH: 40 g/mol'],
      [['Moles de HCl gastados, que son los de NaOH.', 'n = 0,5 · 0,02 = 0,01 mol'], ['En gramos.', '0,01 · 40 = 0,4 g'], ['De los 0,5 g de muestra.', '0,4 / 0,5 · 100 % = 80 %']], '80 %',
      [['100 %', 'supone que toda la muestra es NaOH: 100 %'], ['40 %', 'no divide entre la masa de la muestra: 40 %'], ['20 %', 'da la parte que no es NaOH: 20 %'], ['125 %', 'divide al revés: 125 %']], 'B'),
    E3('Tres frases sobre titular', 'I. En toda titulación, la equivalencia cae en pH 7. II. Para titular CH₃COOH con NaOH sirve la fenolftaleína. III. 25 mL de H₂SO₄ 0,1 mol/L gastan 50 mL de NaOH 0,1 mol/L. ¿Cuál es la secuencia?', [D6.eq, D6.ind, D6.sal],
      ['I es falsa: con un ácido débil la equivalencia queda básica. II es verdadera: vira en esa zona. III es verdadera: cada H₂SO₄ entrega 2 H⁺.'], 'FVV',
      [['VVV', 'cree que equivalencia es pH 7'], ['FFV', 'descarta la fenolftaleína'], ['FVF', 'cuenta un solo H⁺ por cada H₂SO₄'], ['VFF', 'falla en las tres']], 'D'),
  ];
  // Las de titulación llevan la bureta con lo que tiene cada recipiente (lector en frío, 10 dic).
  const BU6 = { 0: 'NaOH en la bureta; 20 mL de HCl', 1: 'NaOH en la bureta', 5: 'NaOH en la bureta; 25 mL de HCl', 6: 'NaOH en la bureta; 10 mL de H₂SO₄',
    7: 'NaOH en la bureta; 5 mL de vinagre', 10: 'NaOH en la bureta; 10 mL de vinagre', 11: 'NaOH en la bureta; 25 mL de HCl', 12: 'NaOH en la bureta; 25 mL de HCl', 13: 'HCl en la bureta; la soda disuelta' };
  for (const [k, nombre] of Object.entries(BU6)) EJ6[k].figura = { pieza: 'quim-soluciones', datos: { vista: 'objeto', objeto: 'bureta', nombre }, estado: {} };
  const titular = {
    id: 'titulacion', titulo: 'La titulación', pregunta: '¿Qué pH hay cuando la base gastó todo el ácido?',
    temas: ['Neutralización y titulación'], pieza: 'ejes',
    aprendizaje: 'En la equivalencia los moles se igualan, pero el pH depende de lo que queda: 7 solo con ácido y base fuertes.',
    actividad: 'Agregar NaOH a un ácido y seguir el pH en una curva.',
    lee: { tarjetas: [
      { titulo: 'La bureta', texto: 'Para saber cuánto ácido tiene una muestra, se le agrega una base de concentración conocida, gota a gota, desde una bureta. Cuando la base gastó justo todo el ácido, se lee cuánto volumen salió. Eso es una titulación.', pieza: 'quim-soluciones', dibujo: { pieza: 'quim-soluciones', datos: { vista: 'objeto', objeto: 'bureta', nombre: 'Bureta y matraz' }, estado: {} } },
      { titulo: 'El punto de equivalencia', texto: 'Es el momento en que los OH⁻ agregados igualan a los H⁺ que podía dar la muestra: no sobra ácido ni base. Lo viste en Soluciones, contando moles. Aquí vas a mirar qué le pasa al pH en ese momento.' },
      { titulo: 'El indicador', texto: 'El punto de equivalencia no se ve a simple vista. Por eso se agregan unas gotas de indicador: una sustancia que cambia de color dentro de un intervalo de pH. A ese cambio de color se le llama viraje.' },
      { titulo: 'Qué mirar', texto: 'En el juego cae NaOH sobre 25 mL de HCl, y la curva muestra el pH después de cada agregado. Fíjate dónde casi no cambia y dónde cambia de golpe.' },
    ] },
    ejemplos: EJ6,
    juega: {
      consigna: 'En el matraz hay 25 mL de HCl de 0,1 mol/L. Desde la bureta cae NaOH de 0,1 mol/L: mira el pH.',
      mision: { texto: 'Encuentra el volumen de NaOH con el que no sobra ácido ni base.', logrado: v => MA.mezclar({ acido: { C: CA, mL: VA }, base: { C: CB, mL: Math.max(v.v, 1e-9) } }).sobra === 'nada', bien: 'Listo: ahí se gastó todo el ácido. Mira el pH justo antes y después.' },
      voz: 'Busca dónde la curva da el salto.',
      leyenda: [{ s: V_, t: 'volumen de NaOH agregado, en mL' }, { s: pH_, t: 'lo que marca el medidor en el matraz' }],
      controles: [{ id: 'v', etiqueta: 'V', color: 'c-i', min: 0, max: 50, paso: 2.5, inicio: 0, unidad: 'mL', decimales: 1 }],
      dibujo: v => ejesTit({ curvas: [{ puntos: curva(undefined, v.v), color: 'h' }], puntos: [{ x: v.v, y: phTit(v.v), color: 'i', rotulo: f(phTit(v.v), 2), guias: true }] }),
      lectura: v => [`Con ${f(v.v, 1)} mL de NaOH, `, Ph(`pH ${f(phTit(v.v), 2)}`), `: ${zona(v.v)}`],
      minimo: 4,
    },
    predice: {
      pregunta: 'Ahora en el matraz hay 25 mL de CH₃COOH de 0,1 mol/L, un ácido débil, y cae el mismo NaOH. En el punto de equivalencia, ¿cómo es el pH?',
      datos: ['Punto de equivalencia: con 25 mL de NaOH, los moles de OH⁻ igualan a los de ácido', 'En ese punto, en el matraz hay agua, Na⁺ y CH₃COO⁻'],
      voz: 'Piensa qué queda en el matraz justo en ese punto.',
      opciones: [
        { id: 'c', texto: 'Mayor que 7', correcta: true },
        { id: 'siete', texto: 'Igual a 7, como con el HCl', error: 'E12', siFuera: 'Bien: con el HCl dio 7, porque quedaron Na⁺ y Cl⁻, que no reaccionan con el agua. Aquí queda CH₃COO⁻, la base conjugada de un ácido débil, y sí reacciona.' },
        { id: 'menor', texto: 'Menor que 7: lo que se tituló es un ácido', error: 'QM-EQUIV-ACIDA', siFuera: 'Bien que antes de la equivalencia la solución es ácida. Pero en ese punto ya no queda ácido acético sin reaccionar: lo que queda es su base conjugada.' },
      ],
      dibujo: ejesTit({ curvas: [{ puntos: curva(KA.acetico, 20), color: 'h' }], alt: 'Curva de titulación del ácido acético con NaOH, dibujada solo hasta los 20 mL: empieza cerca de pH 3 y sube despacio.' }),
      revelar: ejesTit({ curvas: [{ puntos: curva(KA.acetico), color: 'h' }], puntos: [{ x: 25, y: PE6, color: 'i', rotulo: `equivalencia: ${f(PE6, 2)}`, guias: true }], alt: `Curva completa del ácido acético: el salto es más corto que el del HCl y la equivalencia, con 25 mL, cae en pH ${f(PE6, 2)}.` }),
      coincide: `Coincide: queda CH₃COO⁻, que toma H⁺ del agua y deja OH⁻. La equivalencia cae en pH ${f(PE6, 2)}.`,
      noCoincide: `Queda por encima de 7, en pH ${f(PE6, 2)}: en la equivalencia hay CH₃COO⁻, que toma H⁺ del agua y deja OH⁻.`,
    },
    mira: Object.assign({ haz: ['Prueba con ácido acético', 'Busca la equivalencia', 'Compara los saltos', 'Titula una base débil', 'Elige el indicador'], voz: 'La misma titulación, con un ácido débil.', pasos: [
      { estado: { corte: 1 }, texto: `Con el HCl, entre 24,9 y 25,1 mL de NaOH el pH saltó de ${f(phTit(24.9), 1)} a ${f(phTit(25.1), 1)}. Justo en la equivalencia quedan Na⁺ y Cl⁻, que no reaccionan con el agua: pH 7.` },
      { estado: { corte: 2 }, texto: 'Con el ácido acético, la equivalencia llega también con 25 mL: los moles se cuentan igual, sea fuerte o débil el ácido.', ecuacion: conv('θ_a · C_a · V_a = θ_b · C_b · V_b') },
      { estado: { corte: 3 }, texto: 'Pero ahí queda CH₃COO⁻, la base conjugada de un ácido débil: le quita H⁺ al agua y deja OH⁻. A la reacción de un ion con el agua se le llama hidrólisis.', ecuacion: ['CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻'] },
      { estado: { corte: 3 }, texto: `Por eso la equivalencia cae en pH ${f(PE6, 2)}, y el salto es más corto que con el HCl: va de cerca de 7 a cerca de 10.` },
      { estado: { corte: 3 }, texto: 'Si se titula una base débil, como el NH₃, con un ácido fuerte, queda NH₄⁺, que le da H⁺ al agua: la equivalencia cae por debajo de 7.', ecuacion: ['NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺'] },
      { estado: { corte: 4 }, texto: 'El indicador se elige para que vire dentro del salto: la fenolftaleína, que vira entre pH 8,2 y 10, sirve aquí. El naranja de metilo, entre 3,1 y 4,4, cambiaría mucho antes.' },
    ] }, { pieza: 'ejes', datos: ejesTit({ curvas: [{ puntos: curva(undefined), discontinua: true, rotulo: 'HCl', en: [6, 2.3], desde: 1 }, { puntos: curva(KA.acetico), color: 'h', rotulo: 'CH₃COOH', en: [3, 6.1], desde: 2 }],
      puntos: [{ x: 25, y: 7, color: 'i', desde: 1 }, { x: 25, y: PE6, color: 'i', rotulo: f(PE6, 2), guias: true, desde: 3 }],
      alt: `Dos curvas de titulación con NaOH: la del HCl, punteada, salta en 25 mL y pasa por pH 7; la del ácido acético empieza más arriba y su equivalencia, también en 25 mL, cae en pH ${f(PE6, 2)}.` }).datos }),
    regla: {
      texto: 'En el punto de equivalencia, los moles de OH⁻ de la base igualan a los de H⁺ del ácido, con el θ de cada uno. Ahí el pH depende de lo que queda: 7 si los dos son fuertes; mayor si el ácido es débil; menor si la base es débil. El indicador debe virar dentro del salto.',
      ecuacion: conv('θ_a · C_a · V_a = θ_b · C_b · V_b'),
      condicion: 'la temperatura es 25 °C y los dos volúmenes van en la misma unidad; a es el ácido y b, la base. El punto final, donde vira el indicador, vale como punto de equivalencia solo si el viraje cae dentro del salto.',
      voz: 'Equivalencia es moles iguales, no pH 7.',
    },
    mundo: {
      hecho: 'El aceite de oliva «extra virgen» se decide titulando',
      parrafos: [
        'Un aceite de oliva solo puede llamarse extra virgen si su acidez no pasa de 0,8 %: menos de 0,8 g de ácido oleico libre por cada 100 g de aceite. Ese número no se adivina probando el aceite: hay que medirlo.',
        'Se mide en el laboratorio: se pesa el aceite, se disuelve y se le agrega una base fuerte desde una bureta, con fenolftaleína, hasta que aparece un rosado que no se va. Con el volumen gastado se cuentan los moles de ácido, como en cualquier titulación.',
      ],
      pregunta: {
        texto: 'El ácido oleico es débil y la base de la bureta es fuerte. ¿Por qué sirve la fenolftaleína, que vira entre pH 8,2 y 10?',
        opciones: [
          { id: 'c', texto: 'Porque esa equivalencia queda por encima de 7', correcta: true },
          { id: 'siete', texto: 'Porque toda equivalencia cae en 7 y después sube', error: 'E12', siFuera: 'Bien que tras la equivalencia el pH sigue subiendo. Pero con un ácido débil la equivalencia no cae en 7: queda su base conjugada, que deja el pH más arriba.' },
          { id: 'color', texto: 'Porque el rosado se ve bien en el aceite', error: 'QM-INDICADOR-COLOR', siFuera: 'Bien que el color tiene que verse. Pero un indicador se elige por su intervalo de pH: tiene que virar justo en el salto de la titulación.' },
        ],
        porque: 'Al titular un ácido débil con una base fuerte queda su base conjugada, que deja la equivalencia en zona básica: ahí vira la fenolftaleína.',
      },
      fuente: 'Consejo Oleícola Internacional, norma comercial COI/T.15/NC n.º 3: aceite de oliva virgen extra, acidez libre de 0,8 % como máximo.',
    },
    resuelve: { generar: s => resolverDesde(T.titulacion, s) },
    ahoraTu: { voz: 'Iguala los moles de H⁺ y de OH⁻: de ahí sale lo que piden.', generar: s => desdeGenerador(T.titulacion, s) },
  };

  // =====================================================================================================================
  // ---------- Glosario ----------
  const GLOSARIO = [
    { termino: 'ácido', formas: ['ácido', 'ácidos'], simple: 'Lo que le da un protón a otra sustancia: lo agrio del limón.', def: 'Especie que da un H⁺ a otra (Brønsted-Lowry); en agua, aumenta los H⁺.',
      ejemplos: ['El HCl le da su H⁺ al agua.', 'El NH₄⁺ puede soltar un H⁺ y quedar como NH₃.', 'El CH₃COOH del vinagre.'], ver: ['base', 'par conjugado'] },
    { termino: 'base', formas: ['base', 'bases'], simple: 'Lo que recibe un protón: el jabón, el amoníaco.', def: 'Especie que recibe un H⁺ de otra (Brønsted-Lowry); en agua, aumenta los OH⁻.',
      ejemplos: ['El NH₃ recibe un H⁺ y queda como NH₄⁺.', 'El NaOH libera OH⁻ en el agua.', 'El agua recibe el H⁺ del HF.'], ver: ['ácido'] },
    { termino: 'par conjugado', formas: ['par conjugado', 'pares conjugados', 'base conjugada', 'ácido conjugado', 'conjugado', 'conjugada', 'conjugados'], simple: 'Dos especies que solo se diferencian en un protón.', def: 'Un ácido y la base que queda cuando da su H⁺; se diferencian en un H⁺ y una carga.',
      ejemplos: ['HF y F⁻.', 'NH₄⁺ y NH₃.', 'H₂O y OH⁻, o H₃O⁺ y H₂O.'], ver: ['ácido', 'base'] },
    { termino: 'anfótero', formas: ['anfótero', 'anfótera', 'anfóteros'], def: 'Sustancia que puede dar un H⁺ o recibirlo, según la otra especie de la reacción.',
      ejemplos: ['El agua: recibe del HF y le da al NH₃.', 'El HCO₃⁻ de la sangre.', 'El H₂PO₄⁻.'], ver: ['par conjugado'] },
    { termino: 'hidronio', simbolo: 'H₃O⁺', def: 'Ion que se forma cuando un H⁺ se une a una molécula de agua; se abrevia H⁺.', ejemplos: ['HCl + H₂O → Cl⁻ + H₃O⁺.', 'En el agua pura hay 10⁻⁷ mol/L.', 'Es el ácido conjugado del agua.'], ver: ['ácido'] },
    { termino: 'ácido de Lewis', formas: ['ácido de Lewis', 'base de Lewis'], def: 'Especie que acepta un par de electrones para formar un enlace; la que lo da es la base.', ejemplos: ['El BF₃ acepta el par del NH₃.', 'El H⁺ acepta un par del agua.', 'El Ag⁺ acepta pares de dos NH₃.'], ver: ['par libre'] },
    { termino: 'ionización', formas: ['ionización', 'ionizarse', 'ioniza', 'ionizan', 'ionizó', 'ionizada', 'ionizadas', 'ionizado', 'ionizaron'], simple: 'Cuando una molécula se separa en iones dentro del agua.', def: 'Paso de una molécula a iones al reaccionar con el agua.',
      ejemplos: ['HF ⇌ H⁺ + F⁻.', 'El HCl lo hace por completo.', 'El NH₃ toma un H⁺ del agua y deja OH⁻.'], ver: ['grado de ionización'] },
    { termino: 'ácido fuerte', formas: ['ácido fuerte', 'ácidos fuertes'], simple: 'El que suelta todos sus protones en el agua, como el HCl.', def: 'El que se separa en iones por completo en agua.', ejemplos: ['HCl, HNO₃ y HClO₄.', 'Su ecuación lleva una sola flecha.', 'Un HCl de 0,01 mol/L tiene 0,01 mol/L de H⁺.'], ver: ['ácido débil'] },
    { termino: 'ácido débil', formas: ['ácido débil', 'ácidos débiles'], simple: 'El que suelta solo una parte de sus protones, como el del vinagre.', def: 'El que se separa en iones solo en parte: la mayoría de sus moléculas sigue entera.', ejemplos: ['CH₃COOH, HF y HCN.', 'Su ecuación lleva doble flecha.', 'El acético de 0,1 mol/L se ioniza cerca de 1,3 %.'], ver: ['ácido fuerte', 'constante de acidez'] },
    { termino: 'grado de ionización', simbolo: 'α', simple: 'La parte del ácido disuelto que se separó en iones.', def: 'Cociente entre la concentración de H⁺ y la molaridad del ácido disuelto; se da en porcentaje.', ejemplos: ['HF de 0,1 mol/L: cerca de 8 %.', 'Un ácido fuerte: 100 %.', 'Sube cuando la solución se diluye.'], ver: ['ionización'] },
    { termino: 'constante de acidez', simbolo: 'K_a', def: 'Cociente, en el equilibrio, del producto de las concentraciones de los dos iones entre la del ácido entero.', ejemplos: ['CH₃COOH: 1,8 × 10⁻⁵.', 'HF: 6,8 × 10⁻⁴, más fuerte que el acético.', 'No cambia al agregar agua.'], ver: ['ácido débil', 'constante de basicidad'] },
    { termino: 'escala de pH', formas: ['escala de pH', 'pH'], simbolo: 'pH', simple: 'Un número que dice qué tan ácida es una solución: menor número, más ácida.', def: 'Menos el logaritmo de la concentración de H⁺ en mol/L; no lleva unidad.', ejemplos: ['Con 10⁻³ mol/L de H⁺, marca 3.', 'El jugo de limón marca cerca de 2.', 'El agua pura marca 7 a 25 °C.'], ver: ['pOH'] },
    { termino: 'pOH', simple: 'Lo mismo que el pH, pero contando los OH⁻.', def: 'Menos el logaritmo de la concentración de OH⁻; a 25 °C, es lo que le falta al otro para 14.', ejemplos: ['Con 10⁻² mol/L de OH⁻, vale 2.', 'Si uno vale 3, el otro vale 11.', 'En el agua pura vale 7.'], ver: ['escala de pH'] },
    { termino: 'solución neutra', formas: ['solución neutra', 'neutra', 'neutro'], simple: 'La que tiene tanto H⁺ como OH⁻, como el agua pura.', def: 'Solución con la misma concentración de H⁺ que de OH⁻; a 25 °C marca 7.', ejemplos: ['El agua pura.', 'Agua con sal de mesa.', 'HCl y NaOH mezclados en moles iguales.'], ver: ['escala de pH'] },
    { termino: 'constante del agua', simbolo: 'K_w', def: 'Producto de las concentraciones de H⁺ y de OH⁻ en cualquier solución en agua: 10⁻¹⁴ a 25 °C.', ejemplos: ['En el agua pura: 10⁻⁷ por 10⁻⁷.', 'Con 10⁻³ mol/L de H⁺ hay 10⁻¹¹ mol/L de OH⁻.', 'Cambia con la temperatura.'], ver: ['escala de pH', 'pOH'] },
    { termino: 'constante de basicidad', simbolo: 'K_b', simple: 'El número que dice qué tan fuerte es una base débil.', def: 'Cociente de equilibrio de una base débil con el agua; con él sale la concentración de OH⁻.', ejemplos: ['NH₃: 1,8 × 10⁻⁵.', 'La del CN⁻ sale de dividir 10⁻¹⁴ entre la del HCN.', 'A mayor valor, más OH⁻.'], ver: ['constante de acidez'] },
    { termino: 'ácido cloroso', simple: 'Un ácido débil de laboratorio, de fórmula HClO₂.', def: 'Ácido débil, HClO₂, bastante más fuerte que el acético: su constante es de unos 0,01.', ejemplos: ['HClO₂ ⇌ H⁺ + ClO₂⁻.', 'Se ioniza bastante más que el ácido acético a la misma concentración.', 'Su base conjugada es el ClO₂⁻.'], ver: ['ácido débil'] },
    { termino: 'neutralización', formas: ['neutralización', 'neutralizar', 'neutraliza', 'neutralizan'], simple: 'Cuando un ácido y una base se gastan uno al otro y forman agua.', def: 'Reacción de un ácido con una base: cada H⁺ se une a un OH⁻ y forma agua.', ejemplos: ['HCl + NaOH → NaCl + H₂O.', 'H⁺ + OH⁻ → H₂O.', 'La cal sobre un suelo ácido.'], ver: ['ion espectador'] },
    { termino: 'ion espectador', formas: ['ion espectador', 'iones espectadores', 'espectadores'], simple: 'Un ion que está en la mezcla pero no reacciona.', def: 'Ion que queda igual antes y después de una reacción en solución.', ejemplos: ['El Na⁺ del NaOH.', 'El Cl⁻ del HCl.', 'El K⁺ y el NO₃⁻ al mezclar KOH con HNO₃.'], ver: ['neutralización'] },
    { termino: 'titulación', formas: ['titulación', 'titulaciones', 'titular', 'titula', 'titulan'], simple: 'Medir cuánto ácido hay agregándole una base gota a gota.', def: 'Agregar una solución de concentración conocida hasta gastar justo lo que se quiere medir.', ejemplos: ['HCl con NaOH desde una bureta.', 'La acidez de un vinagre.', 'La acidez del aceite de oliva.'], ver: ['punto de equivalencia', 'indicador'] },
    { termino: 'punto de equivalencia', formas: ['punto de equivalencia', 'equivalencia'], simple: 'El momento en que la base agregada gastó justo todo el ácido.', def: 'Momento de una titulación en que los moles de OH⁻ agregados igualan a los de H⁺ del ácido.', ejemplos: ['25 mL de HCl y 25 mL de NaOH, los dos de 0,1 mol/L.', 'Con HCl y NaOH cae en 7.', 'Con un ácido débil queda en zona básica.'], ver: ['titulación'] },
    { termino: 'indicador', formas: ['indicador', 'indicadores', 'viraje', 'vira', 'virar'], simple: 'Una sustancia que cambia de color según el pH.', def: 'Sustancia que cambia de color dentro de un intervalo de pH y avisa el final de una titulación.', ejemplos: ['La fenolftaleína: incolora hasta 8,2 y rosada desde 10.', 'El naranja de metilo: de 3,1 a 4,4.', 'El rojo de metilo: de 4,4 a 6,2.'], ver: ['titulación'] },
    { termino: 'hidrólisis', local: true, def: 'Reacción de un ion con el agua que deja H⁺ u OH⁻ de más y cambia el pH.', ejemplos: ['CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻.', 'NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺.', 'El Na⁺ y el Cl⁻ no la hacen.'], ver: ['punto de equivalencia'] },
  ];

  // ---------- Laboratorio: la curva de titulación con ácido fuerte o débil ----------
  const LABAC = { hcl: { n: 'HCl (fuerte)', ka: undefined }, acetico: { n: 'CH₃COOH (débil)', ka: KA.acetico } };
  const vEq = val => VA * val.c / CB;
  const LAB = [{
    id: 'curva-de-titulacion', titulo: 'La curva de titulación', pieza: 'ejes',
    consigna: 'En el matraz, 25 mL de ácido; en la bureta, NaOH de 0,1 mol/L. Cambia el ácido, su concentración y el volumen agregado.',
    controles: [
      { id: 'k', etiqueta: 'Ácido', opciones: Object.keys(LABAC).map(k => ({ valor: k, texto: LABAC[k].n })) },
      { id: 'c', etiqueta: 'C', color: 'c-o', opciones: [0.05, 0.1, 0.2].map(c => ({ valor: c, texto: `${f(c, 2)} mol/L` })) },
      { id: 'v', etiqueta: 'V', color: 'c-i', min: 0, max: 50, paso: 2.5, inicio: 10, unidad: 'mL', decimales: 1 },
    ],
    dibujo: val => { const d = ejesTit({ curvas: [{ puntos: curva(LABAC[val.k].ka, 50, val.c), color: 'h' }], puntos: [{ x: val.v, y: phTit(val.v, LABAC[val.k].ka, val.c), color: 'i', rotulo: f(phTit(val.v, LABAC[val.k].ka, val.c), 2), guias: true }],
      alt: `Curva de titulación de 25 mL de ${LABAC[val.k].n} de ${f(val.c, 2)} mol/L con NaOH de 0,1 mol/L; con ${f(val.v, 1)} mL, el pH es ${f(phTit(val.v, LABAC[val.k].ka, val.c), 2)}.` }); return { datos: d.datos, estado: {} }; },
    lectura: val => [`Con ${f(val.v, 1)} mL de NaOH, `, Ph(`pH ${f(phTit(val.v, LABAC[val.k].ka, val.c), 2)}`)],
    invitaciones: [
      { texto: 'Con el ácido acético, lleva el volumen justo al punto de equivalencia.', logrado: val => val.k === 'acetico' && Math.abs(val.v - vEq(val)) < 1e-9, bien: 'Ahí no sobra ácido ni base. ¿El pH quedó en 7?' },
      { texto: 'Haz que la equivalencia llegue recién con 50 mL de NaOH.', logrado: val => Math.abs(vEq(val) - 50) < 1e-9 && Math.abs(val.v - 50) < 1e-9, bien: 'El doble de ácido pide el doble de base.' },
      { texto: 'Consigue un pH mayor que 12.', logrado: val => phTit(val.v, LABAC[val.k].ka, val.c) > 12, bien: 'Sobra bastante base. ¿Con qué ácido cuesta menos llegar?' },
      { texto: 'Guarda el mismo volumen y la misma concentración con los dos ácidos.', logrado: (val, guardados) => guardados.some(g => g.k !== val.k && g.c === val.c && g.v === val.v) && guardados.some(g => g.k === val.k && g.c === val.c && g.v === val.v), bien: 'Antes de la equivalencia, el débil marca más pH; después, los dos coinciden.' },
    ],
  }];

  // ---------- Laboratorio: la mesa 3D «El banco del pH» (Mesa 6, 17 dic 2026; pieza quim-ph-3d) ----------
  // Cinco casos en un banco de laboratorio, con una lupa que deja ver los iones: el pH de siete sustancias de la casa, un
  // ácido fuerte frente a uno débil con la misma concentración, una titulación con fenolftaleína y su curva, un ácido
  // diluido diez veces y un antiácido en el jugo gástrico. Todo sale de nucleo/acidos3d.js, que lo pide al motor de la
  // escena (pH, [H⁺], [OH⁻], α, mezcla, moles neutralizados y volumen de equivalencia). t corre en cámara rápida.
  const cache3 = new Map();
  const esc3 = val => {
    const clave = `${val.caso}|${val.t}`;
    let r = cache3.get(clave);
    if (!r) { if (cache3.size > 800) cache3.clear(); r = A3.escena(val.caso, val.t); cache3.set(clave, r); }
    return r;
  };
  const CORTO = { limon: 'Limón', vinagre: 'Vinagre', cafe: 'Café', agua: 'Agua pura', sangre: 'Sangre', bicarbonato: 'Bicarbonato', lejia: 'Lejía' };
  const mmol = x => `${fx(x * 1000, 2)} mmol`;
  const fx = (x, d) => x.toFixed(d).replace('.', ',');   // con sus ceros: pH 1,00 junto a pH 2,88
  const rotulos3 = (val, r) => {
    const L = r.lupas.map(l => l.cuenta), pH2 = x => `pH ${fx(x, 2)}`;
    if (val.caso === 'casa') return { pH: [`pH ${f(r.medidas.pH, 1)}`], nombre: [r.sustancia.nombre], lupa: [`${L[0].H3O} H₃O⁺ · ${L[0].OH} OH⁻`], escala: `1 bolita: ${sci(r.medidas.escala)} mol/L` };
    if (val.caso === 'fuerza') return { pH: r.acidos.map(a => pH2(a.pH)), nombre: ['HCl', 'CH₃COOH'],
      lupa: [`${L[0].H3O} H₃O⁺ · ${L[0].Cl} Cl⁻`, `${L[1].HA} enteras · ${L[1].H3O} H₃O⁺`] };
    if (val.caso === 'titula') return { pH: [pH2(r.medidas.pH)], V: `V = ${fx(r.medidas.V, 1)} mL`, lupa: [`${L[0].H3O} H₃O⁺ · ${L[0].OH} OH⁻ · ${L[0].agua} H₂O`] };
    if (val.caso === 'diluye') return { pH: [pH2(r.medidas.pH)], V: `V = ${f(r.medidas.V, 1)} mL`, lupa: [`${L[0].H3O} H₃O⁺ · ${L[0].Cl} Cl⁻`] };
    return { pH: [pH2(r.medidas.pH)], lupa: [`${L[0].H3O} H₃O⁺ · ${L[0].agua} H₂O nuevas`] };
  };
  const alt3 = (val, r) => {
    const m = r.medidas, L = r.lupas.map(l => l.cuenta);
    if (val.caso === 'casa') return `${r.sustancia.nombre} en un vaso, con el medidor dentro: pH ${f(m.pH, 1)}, [H⁺] = ${sci(m.H)} mol/L y [OH⁻] = ${sci(m.OH)} mol/L. En la lupa, ${L[0].H3O} H₃O⁺ y ${L[0].OH} OH⁻; cada bolita vale ${sci(m.escala)} mol/L.`;
    if (val.caso === 'fuerza') return `Dos matraces con 25 mL de agua; ya se sirvieron ${r.k} de 40 fórmulas de ácido (${f(r.C, 4)} mol/L). HCl: pH ${f(r.acidos[0].pH, 2)}, todas separadas en H₃O⁺ y Cl⁻. CH₃COOH: pH ${f(r.acidos[1].pH, 2)}, ${L[1].HA} moléculas enteras y ${L[1].H3O} H₃O⁺.`;
    if (val.caso === 'titula') return `Titulación: 25 mL de HCl 0,1 mol/L con fenolftaleína; la bureta echó ${f(m.V, 1)} mL de NaOH 0,1 mol/L. pH ${f(m.pH, 2)}; se neutralizaron ${mmol(m.nNeut)}; la equivalencia llega con ${f(m.Veq, 0)} mL. El matraz está ${r.indicador > 0 ? 'rosado' : 'incoloro'}. En la pizarra, la curva de pH hasta ahora.`;
    if (val.caso === 'diluye') return `Vaso con 10 mL de HCl 0,01 mol/L al que se le agrega agua: ahora hay ${f(m.V, 1)} mL, ${f(m.C, 4)} mol/L y pH ${f(m.pH, 2)}. En la lupa, ${L[0].H3O} H₃O⁺ (al empezar, 30).`;
    return `Vaso con 100 mL de jugo gástrico (HCl 0,05 mol/L) y una tableta de 140 mg de Mg(OH)₂: ya se disolvieron ${f(m.mg, 0)} mg, se neutralizaron ${mmol(m.nNeut)} y el pH es ${f(m.pH, 2)}. En la lupa, ${L[0].H3O} H₃O⁺ y ${L[0].agua} moléculas de agua nuevas.`;
  };
  const banco = val => {
    const r = esc3(val);
    return { datos: { caso: val.caso, t: val.t, e: r, rotulos: rotulos3(val, r), alt: `${alt3(val, r)} Lupa: modelo; el agua que disuelve no se dibuja.` } };
  };
  const quieto = val => val.caso === 'casa' && esc3(val).viaje === null;
  const vDil = val => esc3(val).medidas.V;
  const BANCO0 = { caso: 'casa', t: 0 };
  const mesaBanco = {
    id: 'banco-del-ph', titulo: 'El banco del pH', pieza: 'quim-ph-3d',
    consigna: 'Elige un caso: corre solo, en cámara rápida. Mira el pH en el medidor y los iones H₃O⁺ y OH⁻ en la lupa.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', opciones: A3.CASOS, inicio: 'casa' },
      { id: 't', etiqueta: 't', min: 0, max: A3.T_MAX, paso: 0.05, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 1, modo: 'repite' } },
    ],
    dibujo: banco,
    lectura: val => {
      const r = esc3(val), m = r.medidas;
      if (val.caso === 'casa') return [`${CORTO[r.sustancia.id]}: `, Ph(`pH ${f(m.pH, 1)}`), SEP, `[H⁺] = ${sci(m.H)} mol/L`];
      if (val.caso === 'fuerza') return [C_, ` = ${fx(r.C, 4)} mol/L`, SEP, 'HCl ', Ph(`pH ${fx(r.acidos[0].pH, 2)}`), SEP, 'CH₃COOH ', Ph(`pH ${fx(r.acidos[1].pH, 2)}`)];
      if (val.caso === 'titula') return [V_, ` = ${fx(m.V, 1)} mL`, SEP, Ph(`pH ${fx(m.pH, 2)}`), SEP, n_, ` = ${mmol(m.nNeut)} neutralizados`];
      if (val.caso === 'diluye') return [V_, ` = ${f(m.V, 1)} mL`, SEP, C_, ` = ${fx(m.C, 4)} mol/L`, SEP, Ph(`pH ${fx(m.pH, 2)}`)];
      return [`${f(m.mg, 0)} mg disueltos`, SEP, Ph(`pH ${fx(m.pH, 2)}`), SEP, n_, ` = ${mmol(m.nNeut)} neutralizados`];
    },
    invitaciones: [
      { texto: 'Guarda dos sustancias de la casa que se lleven 2 de pH o más.',
        logrado: (val, gs) => quieto(val) && gs.some(g => quieto(g) && Math.abs(esc3(g).medidas.pH - esc3(val).medidas.pH) >= 2),
        bien: 'Dos unidades de pH son 100 veces más H₃O⁺: mira cuánto vale cada bolita.',
        pista: 'Pausa en el limón y guárdalo; después pausa en el café.',
        testigo: [Object.assign({}, BANCO0, { t: 1 }), Object.assign({}, BANCO0, { t: 5 })] },
      { texto: 'En «Fuerte y débil», pausa cuando la lupa del HCl tenga 30 H₃O⁺ o más.',
        logrado: val => val.caso === 'fuerza' && esc3(val).lupas[0].cuenta.H3O >= 30,
        bien: 'Mira la otra lupa: con la misma concentración, el ácido acético sigue casi entero.',
        testigo: [{ caso: 'fuerza', t: 8 }] },
      { texto: 'Pausa la titulación en la primera gota que vuelve rosado el matraz.',
        logrado: val => val.caso === 'titula' && esc3(val).indicador > 0 && esc3(val).medidas.V <= 26,
        bien: 'Una gota después de 25 mL, el pH salta de 7 a más de 10.',
        pista: 'La base gasta justo el ácido con 25 mL; mira la curva de la pizarra.',
        testigo: [{ caso: 'titula', t: 6.3 }] },
      { texto: 'Guarda el ácido antes de echarle agua y con diez veces su volumen.',
        logrado: (val, gs) => val.caso === 'diluye' && gs.some(g => g.caso === 'diluye' && (vDil(g) * 10 === vDil(val) || vDil(val) * 10 === vDil(g))),
        bien: 'De 30 H₃O⁺ a 3 en la lupa: diez veces menos, y el pH subió 1.',
        testigo: [{ caso: 'diluye', t: 0 }, { caso: 'diluye', t: 9 }] },
      { texto: 'Con el antiácido, pausa cuando el estómago llegue a pH 2 o más.',
        logrado: val => val.caso === 'estomago' && esc3(val).medidas.pH >= 2,
        bien: 'Sigue ácido: el antiácido gasta parte de los H₃O⁺, no deja el estómago neutro.',
        testigo: [{ caso: 'estomago', t: 10 }] },
    ],
  };
  LAB.unshift(mesaBanco);

  const LETRAS_U = { C: 'molaridad, en mol/L', V: 'volumen', n: 'moles', 'α': 'grado de ionización, en porcentaje', K_a: 'constante de acidez', K_b: 'constante de basicidad', K_w: 'constante del agua, 10⁻¹⁴ a 25 °C',
    'θ': 'los H⁺ que entrega cada fórmula de un ácido, o los OH⁻ de una base', a: 'subíndice del ácido', b: 'subíndice de la base', k: 'el exponente de la concentración de H⁺', A: 'lo que queda de un ácido HA', B: 'una base cualquiera' };
  const HISTORIA = {
    texto: 'En 1884, Svante Arrhenius propuso que los ácidos sueltan iones hidrógeno en el agua y las bases, iones hidróxido. La idea no explicaba por qué el amoníaco, que no tiene OH, es una base. En 1923, Johannes Brønsted en Dinamarca y Thomas Lowry en Inglaterra dieron, cada uno por su cuenta, la misma respuesta: una base es lo que recibe un protón.',
    pregunta: '¿Qué tienen en común el jabón, la lejía y el amoníaco?',
    fuente: { titulo: 'OpenStax, Chemistry 2e, §14.1', url: 'https://openstax.org/books/chemistry-2e/pages/14-1-bronsted-lowry-acids-and-bases' },
  };
  return {
    unidad: 'quimica.acidos-y-bases',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/elementos.js', '/plantillas/acidos-bases/motor.js', '/plantillas/acidos-bases-practica/motor.js', '/nucleo/kit/piezas/quim-molecula.js', '/nucleo/kit/piezas/quim-particulas.js',
      '/nucleo/kit/piezas/recta.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/quim-acidos.js', '/nucleo/kit/piezas/quim-soluciones.js',
      '/nucleo/acidos3d.js', '/nucleo/kit/piezas/quim-ph-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/acidos-y-bases.js'],
    letras: LETRAS_U,
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: LAB,
    laboratorioIdeas: { 'banco-del-ph': ['ph-al-diluir', 'fuerte-no-es-concentrado', 'neutralizacion', 'titulacion'], 'curva-de-titulacion': ['titulacion', 'neutralizacion'] },
    ideas: [quien, fuerza, escala, constante, neutralizar, titular],
  };
});
