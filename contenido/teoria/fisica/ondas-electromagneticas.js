/*
 * Teoría de «Ondas electromagnéticas» (fisica.ondas-electromagneticas). Rehecha el 23 dic 2026 (tanda B3,
 * docs/tanda-b3/propuesta-ondas-electromagneticas.md) contra el contrato «se entiende sin profesor»: cuatro ideas, una por
 * tema del catálogo, con Lee, misión, «En el mundo», «Así se resuelve» y 15 ejemplos. Los ids de ideas, mesas, controles y
 * opciones de Predice son los de la 0.2.0 (nada guardado se pierde); solo cambió la pregunta de `todas-a-c`.
 * Investigación: docs/investigacion/ondas-electromagneticas-ideas-erroneas.md (OE1 a OE20) y
 * docs/investigacion/etapa20/fisica.ondas-electromagneticas.md.
 * Colores (regla 4): E naranja (c-o), B turquesa (c-i, como en Magnetismo), λ verde (c-d) y f carmín (c-h), como en Ondas
 * mecánicas. c, n, v, d, t, T e I van en tinta.
 * E = hf no se enseña aquí: es de Física moderna. Snell y los ángulos son de Óptica geométrica.
 * Códigos de error propios (hipótesis, sin dato propio): OE-LENTO, OE-FREC, OE-POR-C, OE-C2, OE-IDA, ES-UNIDAD, ES-INVERSA,
 * ES-POR, ME-FREC, ME-RAPIDEZ, ME-POR-N.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // nucleo/fisica3d.js arma la mesa 3D «E y B que avanzan» con el motor de plantillas/ondas-electromagneticas (regla 1).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/fisica3d.js'), () => require('../../../nucleo/ondasem3d.js'))
    : fabrica(root.Kit, root.Fisica3D, () => root.OndasEM3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, F3, ondasem3d) {
  'use strict';
  // Cuatro cifras van juntas (1500), como pide la casa; de cinco en adelante, con espacio (15 000).
  const f = (n, d = 2) => Kit.formatear(n, d).replace(/^(−?\d) (\d{3})(?!\d| \d)/, '$1$2');
  const E = { v: 'c-o', t: 'E' }, B = { v: 'c-i', t: 'B' }, lam = { v: 'c-d', t: 'λ' }, fr = { v: 'c-h', t: 'f' };
  const C = 3e8;
  const E0 = { sub: [E, '0'] }, B0 = { sub: [B, '0'] }, lam0 = { sub: [lam, '0'] };
  const frac = (a, b) => ({ frac: [a, b] });
  const neg = t => ({ negrita: [t] });
  // Notación científica con exponente en superíndice Unicode: «3 × 10⁸» (sin «1 ×» cuando la mantisa es 1).
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const pot = e => '10' + String(e).split('').map(ch => SUP[ch]).join('');
  function cient(x, dec = 2) {
    if (x === 0) return '0';
    let e = Math.floor(Math.log10(Math.abs(x)) + 1e-9), m = Number((x / Math.pow(10, e)).toFixed(dec));
    if (m >= 10) { m /= 10; e += 1; }
    if (e >= -2 && e <= 3) return f(m * Math.pow(10, e), Math.max(0, dec - e));   // 0,05 · 47,9 · 1500: sin potencia
    return m === 1 ? pot(e) : `${f(m, dec)} × ${pot(e)}`;
  }
  // Número corriente si se lee bien (0,001 a 9999); si no, notación científica.
  const num = (x, dec = 3) => (x !== 0 && (Math.abs(x) < 0.001 || Math.abs(x) >= 1e4) ? cient(x) : f(x, Math.abs(x) < 0.1 ? 4 : Math.abs(x) >= 100 ? 1 : dec));
  // «=» solo si el número escrito es exacto; si está redondeado, «≈».
  const ig = (x, dec = 2) => { const e = x === 0 ? 0 : Math.floor(Math.log10(Math.abs(x)) + 1e-9), m = x / Math.pow(10, e); return Math.abs(m - Number(m.toFixed(dec))) < 1e-9 ? '=' : '≈'; };
  const igD = (x, dec) => (Math.abs(x - Number(x.toFixed(dec))) < 1e-9 ? '=' : '≈');
  const caso = (lista, s) => lista[((s % lista.length) + lista.length) % lista.length];
  // Un número no se separa de su unidad ni de su potencia de diez al cambiar de renglón. La pregunta de Predice queda como
  // está: la app guarda su huella con la respuesta, y un espacio distinto la volvería a preguntar.
  const UN = '(?:km/s|m/s|km|cm|mm|µm|nm|m|kHz|MHz|GHz|Hz|V/m|W/m²|nT|T|ns|µs|ms|s|h|min|años|%)';
  const RE_UN = new RegExp(`([\\d⁰¹²³⁴⁵⁶⁷⁸⁹]) (${UN})(?![A-Za-zÁÉÍÓÚáéíóúñ0-9])`, 'g');
  const pegaT = s => s.replace(/= (?=[\d−])/g, '=\u00a0').replace(/(\d) × 10/g, '$1\u00a0×\u00a010').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(RE_UN, '$1\u00a0$2');
  const pega = x => (typeof x === 'string' ? pegaT(x) : Array.isArray(x) ? x.map(pega)
    : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'id' || k === 'dibujo' || k === 'figura' ? v : pega(v)])) : x);
  // En la lectura, además, la letra va con su valor: el renglón se parte en el «·» o en la coma, nunca en el «=».
  const lec = x => pega(x).map(t => (typeof t === 'string' ? t.replace(/ ([=≈])[ \u00a0]?/g, '\u00a0$1\u00a0') : t));
  // Gesto directo. Onda: la manija es la primera cresta de E (x → λ, y → E₀), con puntos() de la pieza.
  const OEM = () => Kit.piezas['fis-onda-em'], EJ = () => Kit.piezas.ejes, RECTA = () => Kit.piezas.recta;
  const cresta = (E0v, Lv) => { const k = OEM().constantes, p = OEM().puntos(ondaEM(E0v, Lv)); return { x: k.X0 + p.L / 4, y: k.EJE - p.a }; };
  const deCresta = (pt, E0v, Lv) => {
    const k = OEM().constantes, p = OEM().puntos(ondaEM(E0v, Lv));
    return { E: (k.EJE - pt.y) * E0v / p.a, L: 12 * 4 * (pt.x - k.X0) / (k.X1 - k.X0) };
  };
  // Opciones de «Ahora tú»: la correcta y hasta tres errores, cada uno con su valor en la explicación.
  function opciones(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (ops.length === 4) break;
      if (!Number.isFinite(d.valor) || d.valor <= 0 || Math.abs(d.valor / correcta - 1) < 0.03) continue;
      const txt = fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      ops.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera(txt) });
    }
    return ops;
  }
  // Datos (contrato, punto 13): constantes, valores y fórmulas; nunca el paso hecho.
  const D = {
    c: 'Rapidez de la luz: c = 3 × 10⁸ m/s',
    eb: ['En el vacío: ', E, ' = c·', B, ', en cada punto y en cada instante'],
    eb0: ['En el vacío: ', E0, ' = c·', B0],
    mano: 'Mano derecha: dedos hacia E, se cierran hacia B, y el pulgar da el avance',
    viaje: 'Distancia recorrida: d = c·t',
    eco: 'Un eco recorre dos veces la distancia al objeto',
    son: 'Rapidez del sonido en el aire: 340 m/s',
    onda: ['c = ', lam, '·', fr],
    nm: '1 nm = 10⁻⁹ m',
    mhz: '1 MHz = 10⁶ Hz',
    khz: '1 kHz = 10³ Hz',
    ghz: '1 GHz = 10⁹ Hz',
    nt: '1 nT = 10⁻⁹ T',
    vis: 'Luz visible: de 400 a 700 nm',
    n: 'Índice de refracción: n = c/v, con v la rapidez en el medio',
    ln: [lam, ' = ', lam0, '/n, con ', lam0, ' la longitud de onda en el aire'],
    vf: ['En el medio: v = ', lam, '·', fr],
    dv: 'Distancia recorrida en el medio: d = v·t',
  };
  const Ej = (nivel, titulo, enunciado, datos, lineas, respuesta, extra = {}) => Object.assign({ nivel, titulo, enunciado: [].concat(enunciado), datos,
    solucion: lineas.map(l => { if (l.length > 2) throw new Error(`«${titulo}»: una línea del resuelto lleva un texto y una sola ecuación`); const [texto, ecuacion] = l; return ecuacion ? { texto, ecuacion } : { texto }; }), respuesta: [].concat(respuesta) }, extra);
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion } : { tipo, texto });

  // ---------- Idea 1: E y B van juntos y cruzados ----------
  // La onda se dibuja con fis-onda-em: amplitud relativa a 400 V/m y tantos ciclos como caben en 12 m de eje.
  const ondaEM = (Eamp, L, nota) => ({ amplitud: Eamp / 400, ciclos: 12 / L, rotuloL: `λ = ${f(L, 0)} m`, nota });
  // La onda avanza a c en cámara lenta (t en ns; 1 s de pantalla son 10 ns). Lo avanzado, en largos de onda, es c t / λ con
  // c = 0,3 m/ns. El reloj da la vuelta a los 200 ns, múltiplo del período de todas las λ de la idea: la onda no salta.
  const C_MNS = 0.3;
  const faseOnda = (Lv, tns) => C_MNS * tns / Lv;
  const eBorde = (E0v, Lv, tns) => E0v * Math.sin(-2 * Math.PI * faseOnda(Lv, tns));   // E en el borde izquierdo
  // Dónde está la primera cresta de E en el instante t (la misma cuenta que usa fis-onda-em con su fase).
  const xCresta = (E0v, Lv, tns) => { const k = OEM().constantes, L = (k.X1 - k.X0) * Lv / 12, q = ((0.25 + faseOnda(Lv, tns)) % 1 + 1) % 1; return k.X0 + L * q; };
  const EJ1 = [
    Ej(1, 'Del campo eléctrico al magnético', ['En el vacío, el campo eléctrico de una onda llega a ', E0, ' = 600 V/m. ¿Cuánto vale ', B0, '?'], [D.eb0, D.c],
      [['El campo eléctrico es c veces el magnético, así que para volver se divide entre c:', [B0, ' = ', frac('600', '3 × 10⁸'), ' = ', neg('2 × 10⁻⁶ T')]]], [B0, ' = ', neg('2 × 10⁻⁶ T')]),
    Ej(1, 'Del campo magnético al eléctrico', ['En el vacío, el campo magnético de una onda llega a ', B0, ' = 4 × 10⁻⁷ T. ¿Cuánto vale ', E0, '?'], [D.eb0, D.c],
      [['Se multiplica por c, porque el campo eléctrico es el que tiene el número grande:', [E0, ' = 3 × 10⁸ · 4 × 10⁻⁷ = ', neg('120 V/m')]]], [E0, ' = ', neg('120 V/m')]),
    Ej(1, 'En la cresta', ['En cierto punto, el campo eléctrico llega a su valor máximo. Si ', B0, ' = 3 × 10⁻⁸ T, ¿cuánto vale el campo magnético en ese punto y en ese momento?'], [[B0, ': el mayor valor del campo magnético']],
      [['Los dos campos van en fase: donde uno tiene su cresta, el otro también. El campo magnético está en su máximo.']], [B, ' = ', neg('3 × 10⁻⁸ T')]),
    Ej(1, 'Tres direcciones', ['Una onda avanza hacia el este y su campo eléctrico oscila de arriba abajo. ¿En qué dirección oscila su campo magnético?'], ['Los dos campos y el avance forman 90° entre sí'],
      [['El campo magnético no puede apuntar de arriba abajo, porque ahí está el eléctrico, ni de este a oeste, porque por ahí avanza la onda. Queda una sola dirección perpendicular a las dos.']], [neg('De norte a sur')]),
    Ej(1, 'Lo que oscila en el vacío', ['Entre el Sol y la Tierra casi no hay materia, y la luz llega igual. ¿Qué es lo que oscila en ese camino?'], ['Onda electromagnética: campo eléctrico y campo magnético que oscilan'],
      [['No hace falta que se mueva un material. En cada punto del camino crecen, se anulan y cambian de sentido los dos campos.']], [neg('El campo eléctrico y el magnético')]),
    Ej(2, 'A mitad de altura', ['Una onda en el vacío tiene ', E0, ' = 240 V/m. En un punto, el campo eléctrico vale la mitad de ese máximo. ¿Cuánto vale ahí el campo magnético?'], [D.eb, D.c],
      [['El campo eléctrico en ese punto es la mitad de 240:', [E, ' = 120 V/m']], ['La relación vale en cada punto, no solo en la cresta:', [B, ' = ', frac('120', '3 × 10⁸'), ' = ', neg('4 × 10⁻⁷ T')]]], [B, ' = ', neg('4 × 10⁻⁷ T')]),
    Ej(2, 'Contar ondas en un tramo', ['En 20 m de camino caben justo 8 ondas completas. ¿Cuál es la longitud de onda?'], [[lam, ': distancia entre dos crestas seguidas']],
      [['Se reparten los 20 m entre las 8 ondas:', [lam, ' = ', frac('20', '8'), ' = ', neg('2,5 m')]]], [lam, ' = ', neg('2,5 m')]),
    Ej(2, 'De la cresta al cero', ['Una onda tiene ', lam, ' = 6 m. ¿A qué distancia de una cresta del campo eléctrico está el punto más cercano donde el campo magnético vale cero?'], ['De una cresta al cero más cercano hay un cuarto de onda'],
      [['Los dos campos se anulan en el mismo lugar, así que basta buscar el cero del campo eléctrico:', [frac(lam, '4'), ' = ', frac('6', '4'), ' = ', neg('1,5 m')]]], [neg('1,5 m')]),
    Ej(2, 'Campo magnético en nanoteslas', ['En el vacío, una señal de radio tiene ', B0, ' = 50 nT. ¿Cuánto vale ', E0, '?'], [D.eb0, D.c, D.nt],
      [['Primero se pasa a teslas:', ['50 nT = 5 × 10⁻⁸ T']], ['Después se multiplica por c:', [E0, ' = 3 × 10⁸ · 5 × 10⁻⁸ = ', neg('15 V/m')]]], [E0, ' = ', neg('15 V/m')]),
    Ej(2, 'Hacia dónde avanza', ['En un punto, el campo eléctrico apunta hacia arriba y el magnético apunta hacia ti, saliendo de la pantalla. ¿Hacia dónde avanza la onda?'], [D.mano],
      [['Estira los dedos hacia arriba, con la palma mirando hacia ti, y ciérralos hacia ti. El pulgar queda apuntando a la derecha. Es el mismo caso del dibujo del juego.']], [neg('Hacia la derecha')]),
    Ej(3, 'La onda escrita como seno', ['En el vacío y en t = 0, el campo eléctrico de una onda es 60 sen(πx/3), en V/m, con x en metros. ¿Cuánto valen ', lam, ' y ', B0, '?'],
      [['Onda en t = 0: ', E, ' = ', E0, '·sen(2πx/', lam, ')'], D.eb0, D.c],
      [['Se comparan los ángulos: 2πx/λ tiene que ser πx/3.', [frac('2', lam), ' = ', frac('1', '3'), '   ·   ', lam, ' = 6 m']], ['El número de adelante es la amplitud:', [B0, ' = ', frac('60', '3 × 10⁸'), ' = 2 × 10⁻⁷ T']], ['A toma el 3 como longitud de onda; B, además, no divide entre c; D acierta λ, pero multiplica por c; E toma la mitad de 3.']],
      ['La ', neg('C'), ': 6 m y 2 × 10⁻⁷ T'], { alternativas: ['3 m y 2 × 10⁻⁷ T', '3 m y 60 T', '6 m y 2 × 10⁻⁷ T', '6 m y 1,8 × 10¹⁰ T', '1,5 m y 2 × 10⁻⁷ T'] }),
    Ej(3, 'El sentido del campo magnético', ['Una onda avanza horizontal hacia el norte. En un instante, su campo eléctrico en un punto apunta hacia arriba. ¿Hacia dónde apunta ahí el campo magnético?'], [D.mano],
      [['Tiene que ser perpendicular a arriba y al norte: solo quedan el este y el oeste.'], ['Con los dedos hacia arriba y el pulgar hacia el norte, los dedos se cierran hacia el este.'], ['B da el sentido contrario, que haría avanzar la onda hacia el sur; C lo pone en la dirección del avance; D y E no forman 90° con el campo eléctrico o con el avance.']],
      ['La ', neg('A'), ': al este'], { alternativas: ['Al este', 'Al oeste', 'Al norte', 'Hacia abajo', 'Al sur'] }),
    Ej(3, 'Si la amplitud se triplica', ['Una emisora triplica la amplitud ', E0, ' con la que su onda llega a un receptor. ¿Qué pasa con ', B0, ' y con la intensidad I, que es la potencia que llega a cada metro cuadrado?'],
      [D.eb0, ['Intensidad media: I = ½·c·ε₀·', E0, '²'], 'ε₀: constante eléctrica del vacío'],
      [['El campo magnético sigue al eléctrico: si uno se triplica, el otro también.'], ['La intensidad depende del cuadrado de la amplitud:', ['3² = 9']], ['A olvida el cuadrado; B deja quieto el campo magnético; C también eleva al cuadrado el campo magnético; D confunde 3² con 3 · 2.']],
      ['La ', neg('E'), ': B₀ se triplica e I se hace 9 veces mayor'], { alternativas: ['Las dos se triplican', 'B₀ no cambia e I se hace 9 veces mayor', 'Las dos se hacen 9 veces mayores', 'B₀ se triplica e I se hace 6 veces mayor', 'B₀ se triplica e I se hace 9 veces mayor'] }),
    Ej(3, 'La intensidad de un haz', ['La luz de un haz llega a una pared con ', E0, ' = 200 V/m. ¿Cuál es su intensidad media?'], [['Intensidad media: I = ½·c·ε₀·', E0, '²'], D.c, 'Constante eléctrica del vacío: ε₀ = 8,85 × 10⁻¹² C²/(N·m²)'],
      [['El cuadrado de 200 es 40 000. Aparte, c por la constante eléctrica:', ['3 × 10⁸ · 8,85 × 10⁻¹² = 0,002655']], ['Ese resultado, por el cuadrado de la amplitud:', ['0,002655 · 40 000 = 106,2']], ['Falta la mitad:', ['I = ½ · 106,2 = ', neg('53,1 W/m²')]], ['A olvida el ½; C no eleva al cuadrado; D divide dos veces entre 2; E olvida multiplicar por c.']],
      ['La ', neg('B'), ': 53,1 W/m²'], { alternativas: ['106,2 W/m²', '53,1 W/m²', '0,27 W/m²', '26,55 W/m²', '1,77 × 10⁻⁷ W/m²'] }),
    Ej(3, '¿Cuál es verdadera?', ['Sobre una onda de radio que viaja por el vacío, ¿qué afirmación es verdadera?'], [D.eb],
      [['Los campos crecen y se anulan a la vez, y forman 90° entre sí y con el avance.'], ['A confunde la radio con el sonido; B describe campos que se turnan, pero van en fase; C pone los campos en la misma dirección; E lee la curva como un camino: su altura es el valor del campo, no un recorrido.']],
      ['La ', neg('D'), ': si E se anula en un punto, B también'], { alternativas: ['Necesita aire para propagarse', 'E es máximo donde B vale cero', 'E y B oscilan en la misma dirección', 'Si E se anula en un punto, B también', 'La onda sube y baja mientras avanza'] }),
  ];
  const RES1 = [
    { q: 'B', Ev: 750 }, { q: 'fase', Ev: 480, k: 3 }, { q: 'E', Bv: 8e-7 }, { q: 'B', Ev: 210 }, { q: 'fase', Ev: 1500, k: 5 }, { q: 'E', Bv: 3e-6 },
  ];
  const AHORA1 = [
    { q: 'B', Ev: 90 }, { q: 'E', Bv: 5e-7 }, { q: 'fase', Ev: 360, k: 2 }, { q: 'B', Ev: 900 }, { q: 'E', Bv: 2e-8 }, { q: 'fase', Ev: 600, k: 4 },
    { q: 'B', Ev: 30 }, { q: 'E', Bv: 9e-7 }, { q: 'fase', Ev: 900, k: 3 }, { q: 'B', Ev: 1200 }, { q: 'E', Bv: 1.5e-6 }, { q: 'fase', Ev: 1800, k: 2 },
  ];
  const PARTE = { 2: 'la mitad', 3: 'la tercera parte', 4: 'la cuarta parte', 5: 'la quinta parte' };
  const T1 = x => `${cient(x)} T`, VM = x => `${num(x, 2)} V/m`;
  const campos = {
    id: 'campos-cruzados',
    titulo: 'E y B, juntos y cruzados',
    pregunta: '¿Qué es lo que oscila en una onda de luz o de radio?',
    temas: ['Características de las ondas electromagnéticas'],
    pieza: 'fis-onda-em',
    aprendizaje: 'En una onda electromagnética, los campos E y B crecen y se anulan juntos, y forman 90° entre sí y con el avance.',
    actividad: 'Cambiar la altura y el largo de una onda y comparar sus dos campos.',
    lee: { tarjetas: [
      { titulo: 'Dos campos que ya conoces', texto: ['Una carga crea a su alrededor un campo eléctrico, ', E, ', que se mide en voltios por metro (V/m). Un imán crea un campo magnético, ', B, ', que se mide en teslas (T). Cuando las cargas de una antena van y vienen, los dos campos cambian a la vez y ese cambio se aleja como una onda.'] },
      { titulo: 'Las curvas no son caminos', texto: ['En una ola del mar sube y baja el agua. En una onda electromagnética, lo que crece, se anula y cambia de sentido es el valor de los campos en cada punto. La altura de la curva dice cuánto vale el campo ahí; no es un camino que alguien recorre.'], dibujo: { datos: ondaEM(300, 4), estado: { paso: 1 } } },
      { titulo: 'Cómo se mide la onda', texto: ['El mayor valor de cada campo es su amplitud: ', E0, ' para el eléctrico y ', B0, ' para el magnético. La distancia entre dos crestas seguidas es la longitud de onda, ', lam, '. Al jugar, mira qué hace la curva turquesa donde la naranja tiene su cresta.'] },
    ] },
    ejemplos: pega(EJ1),
    juega: {
      consigna: 'Una onda avanza en cámara lenta. La curva naranja es el campo eléctrico; la turquesa, el magnético, que oscila entre el fondo y tú.',
      voz: 'Busca la cresta naranja y mira qué hace la turquesa ahí.',
      mision: { texto: 'Consigue la onda más larga con el campo magnético más débil.', logrado: val => val.L === 6 && val.E === 100,
        bien: 'El campo magnético bajó junto con el eléctrico; estirar la onda no lo cambió.', pista: 'Mira B₀ en la lectura: ¿qué control lo cambia?' },
      leyenda: [{ s: E, t: 'campo eléctrico en el borde izquierdo' }, { s: E0, t: 'amplitud del campo eléctrico' }, { s: B0, t: 'amplitud del campo magnético' }, { s: lam, t: 'longitud de onda' }, { s: 't', t: 'tiempo, en nanosegundos (milmillonésimas de segundo)' }],
      controles: [
        { id: 'E', etiqueta: 'E₀', color: 'c-o', min: 100, max: 400, paso: 100, inicio: 300, unidad: 'V/m', decimales: 0 },
        { id: 'L', etiqueta: 'λ', color: 'c-d', min: 3, max: 6, paso: 1, inicio: 4, unidad: 'm', decimales: 0 },
        { id: 't', etiqueta: 't', min: 0, max: 200, paso: 1, inicio: 0, unidad: 'ns', decimales: 0, auto: { velocidad: 10 } },
      ],
      dibujo: val => ({ datos: Object.assign(ondaEM(val.E, val.L), { fase: faseOnda(val.L, val.t) }), estado: {} }),
      lectura: val => lec([E, ` en el borde = ${f(eBorde(val.E, val.L, Math.round(val.t)), 0)} V/m · `, B0, ` = ${cient(val.E / C)} T`]),
      minimo: 3,
      // Toma la primera cresta de E: arriba-abajo cambia E₀; a los lados, la longitud de onda.
      arrastres: [{ id: 'cresta', etiqueta: 'primera cresta del campo eléctrico', color: 'c-o',
        donde: val => ({ x: xCresta(val.E, val.L, val.t), y: cresta(val.E, val.L).y }),
        // La cresta corre con t: se busca la λ que la deja bajo el dedo en este instante (la más cercana a la actual).
        mover: (pt, val) => {
          let mejor = val.L, err = Infinity;
          for (let L = 2.5; L <= 6.5 + 1e-9; L += 0.005) { const e = Math.abs(xCresta(val.E, L, val.t) - pt.x) + 0.2 * Math.abs(L - val.L); if (e < err) { err = e; mejor = L; } }
          return { E: deCresta(pt, val.E, val.L).E, L: mejor };
        } }],
    },
    predice: {
      pregunta: 'Entre la Tierra y un satélite casi no hay aire. ¿Llegan las ondas de radio que manda la antena?',
      datos: ['Casi todo el camino hasta el satélite es vacío', 'El sonido no se propaga en el vacío'],
      opciones: [
        { id: 'c', texto: 'Sí, aunque no haya aire en el camino', correcta: true },
        { id: 'aire', texto: 'No: necesitan aire, igual que el sonido', error: 'OE1', siFuera: 'Sería cierto si la radio fuera sonido, que necesita aire para empujar. La radio es una onda de campos: el sonido recién aparece en el parlante del receptor.' },
        { id: 'lento', texto: 'Sí, pero más lentas que en el aire', error: 'OE-LENTO', siFuera: 'Sería cierto si el aire ayudara a la onda a avanzar. No la ayuda: la onda va incluso un poco más rápido donde no hay nada.' },
        { id: 'debil', texto: 'Solo si la antena es muy potente', error: 'OE1', siFuera: 'La potencia decide cuánta energía llega al satélite, y con poca la señal se pierde en el ruido. Pero no es lo que permite cruzar el vacío.' },
      ],
      dibujo: { datos: ondaEM(300, 4), estado: {} },
      revelar: { datos: ondaEM(300, 4, 'también avanza en el vacío'), estado: {} },
      coincide: 'Coincide: lo que oscila son los campos, y los campos existen también donde no hay aire.',
    },
    mira: {
      haz: ['Suma el campo magnético', 'Junta las crestas', 'Usa la mano derecha', 'Compara E con B'],
      datos: ondaEM(300, 4),
      pasos: [
        { estado: { paso: 1 }, texto: 'El campo eléctrico oscila arriba y abajo. Su mayor valor es la amplitud.', ecuacion: [E0, ' = 300 V/m'] },
        { estado: { paso: 2 }, texto: 'El campo magnético oscila entre el fondo y tú: forma 90° con el eléctrico y con el avance. El signo ⊥ se lee «perpendicular a».', ecuacion: [E, ' ⊥ ', B, '   ·   ', E, ' ⊥ avance   ·   ', B, ' ⊥ avance'] },
        { estado: { paso: 3 }, texto: 'Los dos tienen sus crestas en el mismo lugar y se anulan en el mismo lugar. Por eso se dice que van en fase.' },
        { estado: { paso: 3 }, texto: 'La mano derecha da el sentido: los dedos apuntan hacia E, se cierran hacia B, y el pulgar señala hacia dónde avanza la onda.' },
        { estado: { paso: 3 }, texto: 'En el vacío, el campo eléctrico vale c veces el magnético, con c = 3 × 10⁸ m/s. Por eso B sale tan pequeño.', ecuacion: [B0, ' = ', frac('300', '3 × 10⁸'), ' = 10⁻⁶ T'] },
      ],
    },
    regla: {
      texto: 'Una onda electromagnética son dos campos que oscilan en fase: el eléctrico, E, y el magnético, B, crecen y se anulan en el mismo lugar. Forman 90° entre sí y con el avance. Como lo que oscila son los campos y no un material, la onda también cruza el vacío, donde E vale c veces B.',
      ecuacion: [{ llave: [E0, ' = c·', B0], nota: 'en el vacío', color: 'c-o' }, '   ·   ', 'c = 3 × 10⁸ m/s'],
      condicion: 'la onda viaja en el vacío o en el aire, lejos de la antena que la emite. Dentro del agua o del vidrio la onda va más lento, y E vale menos de c veces B.',
    },
    mundo: {
      hecho: 'Jicamarca escucha con 18 432 antenas en cruz',
      parrafos: [
        'En el Radio Observatorio de Jicamarca, el Instituto Geofísico del Perú estudia la alta atmósfera con ondas de radio. Su antena principal es un campo de 18 432 dipolos, que son varillas de metal donde la onda pone a oscilar las cargas.',
        'Los dipolos están repartidos en dos juegos que forman 90° entre sí. Cada varilla responde al campo eléctrico que oscila a lo largo de ella, así que con los dos juegos la antena puede notar en qué dirección oscila el campo de la onda que llega.',
      ],
      pregunta: {
        texto: 'Una onda baja en vertical hacia la antena y su campo eléctrico oscila de norte a sur. ¿En qué dirección oscila su campo magnético?',
        opciones: [
          { id: 'c', texto: 'De este a oeste', correcta: true },
          { id: 'igual', texto: 'De norte a sur, como el eléctrico', error: 'OE13', siFuera: 'Los dos campos crecen y se anulan juntos, pero no apuntan en la misma dirección: forman 90°.' },
          { id: 'avance', texto: 'De arriba abajo, por donde avanza', error: 'OE13', siFuera: 'Esa es la dirección del avance, y ninguno de los dos campos oscila por ahí.' },
        ],
        porque: 'La vertical la ocupa el avance y la línea norte a sur, el campo eléctrico. La única dirección que forma 90° con las dos es la de este a oeste.',
      },
      fuente: 'IGP, Radio Observatorio de Jicamarca: R. Yanque, «Antennas and transmitters» (igp.gob.pe).',
    },
    resuelve: {
      pieza: 'fis-onda-em',
      generar(s) {
        const q = caso(RES1, s);
        if (q.q === 'B') { const v = q.Ev / C; return pega({
          enunciado: ['En el vacío, el campo eléctrico de una onda llega a ', E0, ` = ${f(q.Ev, 0)} V/m. ¿Cuál es la amplitud de su campo magnético?`], datos: [D.eb0, D.c],
          pasos: [paso('pide', ['Piden ', B0, ', el mayor valor del campo magnético, en teslas.']), paso('datos', ['Se conoce ', E0, ` = ${f(q.Ev, 0)} V/m y la onda viaja en el vacío.`]),
            paso('regla', 'En el vacío el campo eléctrico es c veces el magnético. Como se busca el magnético, se divide entre c.', [B0, ' = ', frac(E0, 'c')]),
            paso('cuentas', 'Se reemplaza:', [B0, ' = ', frac(f(q.Ev, 0), '3 × 10⁸'), ` = ${cient(v)} T`]),
            paso('sentido', 'Sale un número muy pequeño, y está bien: c es enorme. Si saliera mayor que el campo eléctrico, habría que revisar si se multiplicó.')],
          respuesta: [B0, ' = ', neg(T1(v))] }); }
        if (q.q === 'E') { const v = q.Bv * C; return pega({
          enunciado: ['En el vacío, el campo magnético de una onda llega a ', B0, ` = ${cient(q.Bv)} T. ¿Cuál es la amplitud de su campo eléctrico?`], datos: [D.eb0, D.c],
          pasos: [paso('pide', ['Piden ', E0, ', el mayor valor del campo eléctrico, en V/m.']), paso('datos', ['Se conoce ', B0, ` = ${cient(q.Bv)} T y la onda viaja en el vacío.`]),
            paso('regla', 'La fórmula ya tiene despejado el campo eléctrico, así que se multiplica por c.', [E0, ' = c·', B0]),
            paso('cuentas', 'Las potencias de diez se suman:', [E0, ` = 3 × 10⁸ · ${cient(q.Bv)} = ${num(v)} V/m`]),
            paso('sentido', 'El campo eléctrico sale como un número corriente aunque el magnético sea diminuto. No es que uno sea «más fuerte»: se miden en unidades distintas.')],
          respuesta: [E0, ' = ', neg(VM(v))] }); }
        const Ep = q.Ev / q.k, v = Ep / C;
        return pega({
          enunciado: ['Una onda en el vacío tiene ', E0, ` = ${f(q.Ev, 0)} V/m. En un punto, el campo eléctrico vale ${PARTE[q.k]} de ese máximo. ¿Cuánto vale ahí el campo magnético?`], datos: [D.eb, D.c],
          pasos: [paso('pide', ['Piden ', B, ' en ese punto, no su amplitud.']), paso('datos', ['El campo eléctrico del punto es ', `${PARTE[q.k]} de ${f(q.Ev, 0)} V/m:`], [E, ` = ${f(q.Ev, 0)} / ${q.k} = ${f(Ep, 0)} V/m`]),
            paso('regla', 'Los campos van en fase, así que la relación vale en cada punto y no solo en la cresta.', [B, ' = ', frac(E, 'c')]),
            paso('cuentas', 'Se reemplaza el valor del punto:', [B, ' = ', frac(f(Ep, 0), '3 × 10⁸'), ` ${ig(v)} ${cient(v)} T`]),
            paso('sentido', `También es ${PARTE[q.k]} de su propia amplitud: los dos campos bajan en la misma proporción.`)],
          respuesta: [B, ` ${ig(v)} `, neg(T1(v))] });
      },
    },
    ahoraTu: {
      pieza: 'fis-onda-em',
      generar(s) {
        const q = caso(AHORA1, s);
        if (q.q === 'B') { const v = q.Ev / C; return pega({
          pregunta: ['En el vacío, el campo eléctrico de una onda llega a ', E0, ` = ${f(q.Ev, 0)} V/m. ¿Cuánto vale `, B0, '?'], datos: [D.eb0, D.c],
          opciones: opciones(v, [
            { id: 'por', valor: q.Ev * C, error: 'OE-POR-C', siFuera: t => `Salen ${t} si multiplicas por c. El campo que es c veces mayor es el eléctrico, así que se divide.` },
            { id: 'c2', valor: v / C, error: 'OE-C2', siFuera: t => `Salen ${t} si divides dos veces entre c. Basta una.` },
            { id: 'igual', valor: q.Ev, error: 'OE-POR-C', siFuera: t => `${t} repite el número del campo eléctrico. Van en fase, pero se miden en unidades distintas y no valen lo mismo.` },
          ], T1),
          solucion: { texto: 'El campo eléctrico es c veces el magnético, así que se divide entre c.', ecuacion: [B0, ' = ', frac(f(q.Ev, 0), '3 × 10⁸'), ` = ${T1(v)}`] } }); }
        if (q.q === 'E') { const v = q.Bv * C; return pega({
          pregunta: ['En el vacío, el campo magnético de una onda llega a ', B0, ` = ${cient(q.Bv)} T. ¿Cuánto vale `, E0, '?'], datos: [D.eb0, D.c],
          opciones: opciones(v, [
            { id: 'div', valor: q.Bv / C, error: 'OE-POR-C', siFuera: t => `Salen ${t} si divides entre c. El campo eléctrico es c veces el magnético: se multiplica.` },
            { id: 'igual', valor: q.Bv, error: 'OE-POR-C', siFuera: t => `${t} repite el número del campo magnético. Van en fase, pero no valen lo mismo.` },
            { id: 'c2', valor: v * C, error: 'OE-C2', siFuera: t => `Salen ${t} si multiplicas dos veces por c. Basta una.` },
          ], VM),
          solucion: { texto: 'El campo eléctrico es c veces el magnético.', ecuacion: [E0, ` = 3 × 10⁸ · ${cient(q.Bv)} = ${VM(v)}`] } }); }
        const v = q.Ev / q.k / C;
        return pega({
          pregunta: ['Una onda en el vacío tiene ', E0, ` = ${f(q.Ev, 0)} V/m. En un punto, el campo eléctrico vale ${PARTE[q.k]} de ese máximo. ¿Cuánto vale ahí `, B, '?'], datos: [D.eb, D.c],
          opciones: opciones(v, [
            { id: 'max', valor: q.Ev / C, error: 'OE14', siFuera: t => `${t} es la amplitud del campo magnético. En ese punto el eléctrico no está en su máximo, y el magnético tampoco.` },
            { id: 'turno', valor: q.Ev / C * (q.k + 1) / q.k, error: 'OE14', siFuera: t => `Salen ${t} si crees que un campo crece cuando el otro baja. Van en fase: bajan juntos.` },
            { id: 'por', valor: q.Ev / q.k * C, error: 'OE-POR-C', siFuera: t => `Salen ${t} si multiplicas por c en vez de dividir.` },
          ], T1),
          solucion: { texto: `En ese punto E vale ${f(q.Ev / q.k, 0)} V/m, y la relación con B vale en cada punto.`, ecuacion: [B, ' = ', frac(f(q.Ev / q.k, 0), '3 × 10⁸'), ` ${ig(v)} ${T1(v)}`] } });
      },
    },
  };

  // ---------- Idea 2: todas viajan a c ----------
  // Al jugar se ve que el tipo de onda no mueve el punto; la Predice lo lleva a un caso que el juego no tiene: otra
  // intensidad y una distancia de años luz. Hasta la 0.2.0 preguntaba por rayos X y radio a la Luna, que el juego ya muestra.
  const DESTINOS = { gps: { d: 2.02e7, nombre: 'satélite GPS' }, geo: { d: 3.58e7, nombre: 'satélite geoestacionario' }, luna: { d: 3.84e8, nombre: 'la Luna' } };
  const TIPOS = { radio: 'radio', luz: 'luz visible', x: 'rayos X' };
  const rectaC = (puntos = [], extra = {}) => Object.assign({
    x: { min: 0, max: 1.4, paso: 0.2, nombre: 't', unidad: 's', decimales: 1 },
    y: { min: 0, max: 4, paso: 1, nombre: 'd', unidad: '×10⁸ m', decimales: 0 },
    curvas: [{ puntos: [[0, 0], [1.4, 4.2]], color: 'tinta', rotulo: 'd = c·t', en: [0.75, 1.1] }],
    puntos,
  }, extra);
  const rectaAnios = (puntos = []) => ({
    x: { min: 0, max: 120, paso: 20, nombre: 't', unidad: 'años', decimales: 0 },
    y: { min: 0, max: 120, paso: 20, nombre: 'd', unidad: 'años luz', decimales: 0 },
    curvas: [{ puntos: [[0, 0], [120, 120]], color: 'tinta', rotulo: 'luz visible', en: [62, 30] }],
    puntos,
  });
  const EJ2 = [
    Ej(1, 'Del Sol a la Tierra', ['La luz del Sol recorre 1,5 × 10¹¹ m hasta la Tierra. ¿Cuánto tarda?'], [D.viaje, D.c],
      [['El tiempo es la distancia entre la rapidez:', ['t = ', frac('1,5 × 10¹¹', '3 × 10⁸'), ' = ', neg('500 s')]], ['Son algo más de 8 minutos: vemos el Sol como era hace un rato.']], ['t = ', neg('500 s')]),
    Ej(1, 'El destello de un rayo', ['Un rayo cae a 3 km de tu casa. ¿Cuánto tarda en llegarte su luz?'], [D.viaje, D.c],
      [['Se pasa a metros y se divide:', ['t = ', frac('3000', '3 × 10⁸'), ' = ', neg('10⁻⁵ s')]], ['Es una cienmilésima de segundo: por eso parece que se ve en el acto.']], ['t = ', neg('10⁻⁵ s')]),
    Ej(1, 'Qué tan lejos está', ['Una señal de radio tarda 0,12 s en llegar a un satélite. ¿A qué distancia está?'], [D.viaje, D.c],
      [['Se multiplica la rapidez por el tiempo:', ['d = 3 × 10⁸ · 0,12 = ', neg('3,6 × 10⁷ m')]], ['Son 36 000 km, casi tres veces el ancho de la Tierra.']], ['d = ', neg('3,6 × 10⁷ m')]),
    Ej(1, 'Carrera de colores', ['Un láser rojo y uno violeta se encienden a la vez y apuntan a la Luna. ¿Cuál llega primero?'], ['Entre la Tierra y la Luna casi todo es vacío'],
      [['La luz roja y la violeta tienen distinta frecuencia, pero la misma rapidez en el vacío. Recorren la misma distancia, así que tardan lo mismo.']], [neg('Llegan juntas')]),
    Ej(1, 'Cuánto mide un año luz', ['Un año luz es la distancia que recorre la luz en un año, que tiene 3,15 × 10⁷ s. ¿Cuántos metros son?'], [D.viaje, D.c],
      [['Es una distancia, no un tiempo:', ['d = 3 × 10⁸ · 3,15 × 10⁷ = ', neg('9,45 × 10¹⁵ m')]]], ['d = ', neg('9,45 × 10¹⁵ m')]),
    Ej(2, 'El eco de un radar', ['Un radar envía un pulso a un avión y recibe el eco 2 × 10⁻⁴ s después. ¿A qué distancia está el avión?'], [D.viaje, D.c, D.eco],
      [['En ese tiempo la onda recorrió, entre ida y vuelta:', ['3 × 10⁸ · 2 × 10⁻⁴ = 60 000 m']], ['El avión está a la mitad de ese recorrido:', ['d = ', frac('60 000', '2'), ' = ', neg('30 000 m')]]], ['d = ', neg('30 000 m'), ', o 30 km']),
    Ej(2, 'El relámpago y el trueno', ['Un rayo cae a 1700 m. ¿Cuántos segundos después del relámpago oyes el trueno?'], [D.c, D.son],
      [['La luz tarda unas 6 millonésimas de segundo: se toma como cero.'], ['El sonido hace el mismo camino mucho más lento:', ['t = ', frac('1700', '340'), ' = ', neg('5 s')]]], ['t = ', neg('5 s')]),
    Ej(2, 'Hablar con Marte', ['En su punto más cercano, Marte está a unos 5,4 × 10¹⁰ m. ¿Cuántos minutos tarda una señal de radio en llegar?'], [D.viaje, D.c, '1 min = 60 s'],
      [['Primero, en segundos:', ['t = ', frac('5,4 × 10¹⁰', '3 × 10⁸'), ' = 180 s']], ['Luego, en minutos:', [frac('180', '60'), ' = ', neg('3 min')]]], ['t = ', neg('3 min')]),
    Ej(2, '¿En la plaza o por radio?', ['Ana oye un concierto a 34 m del parlante. Luis lo oye en vivo por radio, a 900 km. ¿Quién oye antes cada nota?'], [D.c, D.son, 'Junto al parlante hay un micrófono conectado a la emisora'],
      [['El sonido le llega a Ana en:', [frac('34', '340'), ' = 0,1 s']], ['La onda de radio le llega a Luis en:', [frac('9 × 10⁵', '3 × 10⁸'), ' = 0,003 s']], ['Luis está más de 26 000 veces más lejos y aun así oye antes.']], [neg('Luis'), ', el que oye por radio']),
    Ej(2, 'Si la frecuencia se triplica', ['Una luz de ', lam, ' = 690 nm viaja en el vacío. Otra tiene el triple de frecuencia. ¿Cuál es su longitud de onda?'], [D.onda],
      [['El producto de λ y f es c, que no cambia. Si f se multiplica por 3, λ se divide entre 3:', [lam, ' = ', frac('690', '3'), ' = ', neg('230 nm')]]], [lam, ' = ', neg('230 nm')]),
    Ej(3, 'Un reloj adelantado', ['Un receptor GPS calcula la distancia a un satélite con el tiempo que tarda la señal. Si su reloj falla en 2 µs, ¿en cuánto falla la distancia?'], [D.viaje, D.c, '1 µs = 10⁻⁶ s'],
      [['El error de tiempo se vuelve error de distancia al multiplicar por c:', ['3 × 10⁸ · 2 × 10⁻⁶ = ', neg('600 m')]], ['A toma la mitad, como si hubiera ida y vuelta; B toma los 2 µs como 2 s; C usa la rapidez del sonido; E confunde el micro con el mili.']],
      ['La ', neg('D'), ': 600 m'], { alternativas: ['300 m', '600 000 km', '0,00068 m', '600 m', '600 km'] }),
    Ej(3, 'La rapidez de un avión', ['Un radar mide el eco de un avión que se acerca de frente: 4 × 10⁻⁴ s. Un segundo después, el eco tarda 3,98 × 10⁻⁴ s. ¿Con qué rapidez vuela?'], [D.viaje, D.c, D.eco],
      [['Las dos distancias, a la mitad de cada recorrido:', ['1,5 × 10⁸ · 4 × 10⁻⁴ = 60 000 m']], ['Y un segundo después:', ['1,5 × 10⁸ · 3,98 × 10⁻⁴ = 59 700 m']], ['En ese segundo se acercó 60 000 − 59 700 = 300 m.'], ['A olvida la mitad y halla 600 m; C divide dos veces entre 2; D responde con la rapidez de la señal; E la confunde con la del sonido.']],
      ['La ', neg('B'), ': 300 m/s'], { alternativas: ['600 m/s', '300 m/s', '150 m/s', '3 × 10⁸ m/s', '340 m/s'] }),
    Ej(3, 'Frenar un robot en Marte', ['Un robot avanza en Marte a 5 cm/s y su señal tarda 12 min en llegar. En la Tierra ven una roca y mandan parar. ¿Cuánto avanza desde que tomó la imagen hasta recibir la orden?'], ['La orden también viaja por radio', '1 min = 60 s'],
      [['La imagen demora 12 min en venir y la orden, otros 12 en ir:', ['24 · 60 = 1440 s']], ['En ese tiempo el robot avanza:', ['0,05 · 1440 = ', neg('72 m')]], ['B cuenta un solo viaje; C deja el tiempo en minutos; D cree que la señal es instantánea; E cuenta dos veces la ida y la vuelta.']],
      ['La ', neg('A'), ': 72 m'], { alternativas: ['72 m', '36 m', '1,2 m', '0 m', '144 m'] }),
    Ej(3, 'La estrella que ya no está', ['Una estrella está a 80 años luz. Explotó hace 50 años. ¿Cuándo se verá la explosión desde la Tierra?'], ['1 año luz: distancia que recorre la luz en un año'],
      [['La luz de la explosión necesita 80 años para llegar y ya viaja hace 50. Le faltan:', ['80 − 50 = ', neg('30 años')]], ['A cree que se vio en el acto; B cuenta los 80 años desde hoy; D suma los dos tiempos; E usa solo los 50 años.']],
      ['La ', neg('C'), ': dentro de 30 años'], { alternativas: ['Se vio hace 50 años', 'Dentro de 80 años', 'Dentro de 30 años', 'Dentro de 130 años', 'Dentro de 50 años'] }),
    Ej(3, '¿Cuál es verdadera?', ['Sobre la luz y la radio en el vacío, ¿qué afirmación es verdadera?'], [D.onda],
      [['La rapidez es la misma para todas; lo que cambia de una a otra es el par λ y f, siempre con producto c.'], ['A le da más rapidez a la mayor frecuencia; B dice que la señal no demora; C cree que el brillo empuja la onda; D hace crecer λ y f a la vez, y así el producto no daría c.']],
      ['La ', neg('E'), ': si f es la mitad, λ es el doble'], { alternativas: ['La luz azul va más rápido que la roja', 'En el vacío la señal llega al instante', 'Un láser más potente llega antes', 'Si f sube, λ también sube', 'Si f es la mitad, λ es el doble'] }),
  ];
  const RES2 = [
    { q: 'ida', que: 'Una señal de radio sale hacia una sonda', d: 6e10 }, { q: 'eco', que: 'un barco', t: 8e-5 },
    { q: 'ida', que: 'La luz del Sol viaja hacia Venus', d: 1.08e11 }, { q: 'eco', que: 'una nube de lluvia', t: 3e-4 },
    { q: 'ida', que: 'Un pulso de luz sale hacia un satélite', d: 7.5e5 }, { q: 'eco', que: 'un cerro', t: 6e-5 },
  ];
  const AHORA2 = [
    { q: 'ida', que: 'la luz del Sol hasta Mercurio', d: 5.7e10 }, { q: 'eco', que: 'un helicóptero', t: 1e-4 },
    { q: 'ida', que: 'una señal desde un satélite del clima', d: 3.6e7 }, { q: 'eco', que: 'un avión', t: 5e-4 },
    { q: 'ida', que: 'una señal de radio hasta Júpiter', d: 6.3e11 }, { q: 'eco', que: 'una lancha', t: 4e-5 },
    { q: 'ida', que: 'la luz del Sol hasta Marte', d: 2.28e11 }, { q: 'eco', que: 'una tormenta', t: 1.2e-3 },
    { q: 'ida', que: 'una señal desde una estación espacial', d: 4.2e5 }, { q: 'eco', que: 'un globo', t: 2.4e-4 },
    { q: 'ida', que: 'la luz de Venus en su punto más cercano', d: 3.9e10 }, { q: 'eco', que: 'un barco pesquero', t: 9e-5 },
  ];
  const sT = x => `${num(x)} s`, mT = x => `${x >= 1000 && x < 1e6 ? f(x, 0) : num(x)} m`;
  const rapidez = {
    id: 'todas-a-c',
    titulo: 'Cuánto tarda una señal en llegar',
    pregunta: '¿Qué tan rápido viajan la luz y la radio?',
    temas: ['Rapidez de la luz'],
    pieza: 'ejes',
    aprendizaje: 'En el vacío, cualquier onda electromagnética recorre 3 × 10⁸ m cada segundo; el tiempo de viaje depende solo de la distancia.',
    actividad: 'Enviar pulsos a un satélite y a la Luna, y leer cuánto tardan.',
    lee: { tarjetas: [
      { titulo: 'Rápida, pero no instantánea', texto: ['Cuando enciendes un foco, la luz parece llegar en el acto. En realidad demora, aunque muy poco: cruza un cuarto de 3 m en una cienmillonésima de segundo. La demora se empieza a notar cuando la distancia es de miles de kilómetros.'] },
      { titulo: 'La letra c', texto: ['La rapidez de la luz en el vacío se escribe con la letra c y vale 300 000 km/s, que son 3 × 10⁸ m/s. Con ella se calcula el tiempo de un viaje igual que con un auto: la distancia entre la rapidez.'] },
      { titulo: 'Qué mirar al jugar', texto: ['Vas a mandar un pulso, que es un destello corto, hacia un satélite o hacia la Luna. La gráfica pone el tiempo, t, en el eje horizontal y la distancia recorrida, d, en el vertical. Compara qué cambia cuando eliges otra onda y cuando eliges otro destino.'], dibujo: { datos: rectaC(), estado: {} } },
    ] },
    ejemplos: pega(EJ2),
    juega: {
      consigna: 'Elige qué onda envías y a dónde, y mírala viajar en cámara lenta. La recta muestra cuánto avanza en el vacío.',
      voz: 'Cambia el tipo de onda y fíjate si cambia el tiempo de llegada.',
      mision: { texto: 'Haz que un pulso de rayos X llegue a su destino en menos de 0,1 s.', logrado: val => val.tipo === 'x' && DESTINOS[val.dest].d / C < 0.1 && val.dest !== 'geo' && val.t >= DESTINOS[val.dest].d / C,
        bien: 'El satélite GPS está mucho más cerca que la Luna: llega en 0,067 s.', pista: 'Prueba el destino más cercano y deja correr el tiempo.' },
      leyenda: [{ s: 't', t: 'tiempo desde que sale el pulso' }, { s: 'd', t: 'distancia que ya recorrió' }, { s: 'c', t: 'rapidez de la luz en el vacío' }],
      controles: [
        { id: 'tipo', etiqueta: 'Onda', opciones: Object.entries(TIPOS).map(([valor, texto]) => ({ valor, texto })) },
        { id: 'dest', etiqueta: 'Destino', opciones: [{ valor: 'gps', texto: 'GPS' }, { valor: 'geo', texto: 'geoestacionario' }, { valor: 'luna', texto: 'Luna' }], inicio: 'luna' },
        { id: 't', etiqueta: 't', min: 0, max: 1.4, paso: 0.05, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.5 } },
      ],
      // El pulso sale en t = 0 y avanza d = c t hasta llegar; ahí se queda (regla 1: la misma recta).
      dibujo: val => {
        const X = DESTINOS[val.dest], t = X.d / C, tv = Math.min(val.t, t);
        return { datos: rectaC([{ x: t, y: X.d / 1e8, color: 'tinta', rotulo: `${TIPOS[val.tipo]}: ${f(t, 3)} s`, guias: true }, { x: tv, y: C * tv / 1e8, color: 'o' }]), estado: {} };
      },
      lectura: val => { const X = DESTINOS[val.dest], t = X.d / C, tv = Math.round(val.t * 100) / 100; return lec(tv >= t ? [`Llegó a ${X.nombre} en ${f(t, 3)} s`] : [`Va por ${f(C * tv / 1e8, 2)} × 10⁸ m; llega en ${f(t, 3)} s`]); },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una estrella lejana lanza a la vez un destello de rayos X muy intenso y otro de radio muy débil. Si todo el camino es vacío, ¿cuál llega primero a la Tierra?',
      datos: ['La estrella está a 100 años luz: su luz visible demora 100 años en llegar', 'La frecuencia de los rayos X es miles de millones de veces la de la radio'],
      opciones: [
        { id: 'c', texto: 'Llegan los dos al mismo tiempo', correcta: true },
        { id: 'x', texto: 'Los rayos X, porque tienen más frecuencia', error: 'OE2', siFuera: 'Más frecuencia quiere decir más ondas por segundo, no más metros por segundo. Cada onda de rayos X es mucho más corta, y el avance resulta el mismo.' },
        { id: 'radio', texto: 'La radio, porque su onda es más larga', error: 'OE3', siFuera: 'Cada onda de radio sí avanza más metros, pero pasan muchas menos por segundo. Las dos cosas se compensan y la rapidez es la misma.' },
        { id: 'fuerte', texto: 'Los rayos X, porque son más intensos', error: 'OE4', siFuera: 'La intensidad dice cuánta energía llega, no qué tan rápido viaja. Un foco potente y una vela mandan su luz con la misma rapidez.' },
      ],
      dibujo: { datos: rectaAnios(), estado: {} },
      revelar: { datos: rectaAnios([{ x: 100, y: 100, color: 'tinta', rotulo: 'los dos: 100 años', guias: true }]), estado: {} },
      coincide: 'Coincide: en el vacío, ni la frecuencia ni la intensidad cambian la rapidez, por lejos que esté la estrella.',
    },
    mira: {
      haz: ['Envíala a la Luna', 'Hazla regresar', 'Cambia de onda'],
      datos: rectaC([{ x: 1.28, y: 3.84, color: 'tinta', rotulo: 'Luna: 1,28 s', guias: true, desde: 2 }]),
      pasos: [
        { estado: { corte: 1 }, texto: 'En el vacío, toda onda electromagnética recorre 3 × 10⁸ m cada segundo. Por eso una sola recta sirve para todas.', ecuacion: ['c = 3 × 10⁸ m/s'] },
        { estado: { corte: 2 }, texto: 'El tiempo es la distancia entre la rapidez. A la Luna hay 3,84 × 10⁸ m.', ecuacion: ['t = ', frac('3,84 × 10⁸', '3 × 10⁸'), ' = 1,28 s'] },
        { estado: { corte: 2 }, texto: 'Si la señal rebota y regresa, como el eco de un radar, recorre el doble y tarda el doble.', ecuacion: ['2 · 1,28 = 2,56 s'] },
        { estado: { corte: 2 }, texto: 'La radio y los rayos X difieren en la longitud de onda, λ, y en la frecuencia, f: cuántas ondas pasan por segundo. Si una es grande, la otra es pequeña: su producto da c.', ecuacion: [lam, '·', fr, ' = c'] },
      ],
    },
    regla: {
      texto: 'En el vacío, todas las ondas electromagnéticas viajan con la misma rapidez, c, sin importar su frecuencia, su longitud de onda ni su intensidad. Por eso el tiempo de viaje depende solo de la distancia: se divide entre c. Si la señal va y regresa, la distancia recorrida es el doble.',
      ecuacion: ['t = ', frac('d', 'c'), '   ·   ', { llave: [lam, '·', fr], nota: 'producto fijo', color: 'c-d' }, ' = c = 3 × 10⁸ m/s'],
      condicion: 'la onda viaja en el vacío. En el aire la diferencia es tan pequeña que se usa el mismo valor; en el agua o en el vidrio la luz va más lento, y no todos los colores van igual.',
    },
    mundo: {
      hecho: 'Voyager 1 quedó a un día luz',
      parrafos: [
        'El 18 de noviembre de 2026, la sonda Voyager 1 de la NASA llegó a un día luz de la Tierra. Esa es la distancia que la luz recorre en 24 horas: unos 25 900 millones de kilómetros.',
        'Las órdenes viajan por radio y no hay manera de apurarlas. Un mensaje tarda 24 horas en llegar a la sonda, y la respuesta demora otras 24 en volver. Quien le pregunta algo un lunes recibe la contestación recién el miércoles.',
      ],
      pregunta: {
        texto: 'Cuando la sonda estaba a la mitad de esa distancia, ¿cuánto pasaba entre enviar un mensaje y recibir su respuesta?',
        opciones: [
          { id: 'c', texto: '24 horas', correcta: true },
          { id: 'ida', texto: '12 horas', error: 'OE-IDA', siFuera: 'En 12 horas el mensaje recién llegaba a la sonda. Falta el tiempo que demora la respuesta en volver.' },
          { id: 'hoy', texto: '48 horas', error: 'OE-FREC', siFuera: '48 horas es lo que demora ahora la ida y la vuelta. A la mitad de la distancia, el tiempo también era la mitad.' },
        ],
        porque: 'La mitad de un día luz se recorre en 12 horas. Con la ida y la vuelta son 12 más 12: 24 horas.',
      },
      fuente: 'NASA JPL, «NASA’s Voyager 1 Makes History Reaching One Light-Day From Earth», 2026.',
    },
    resuelve: {
      generar(s) {
        const q = caso(RES2, s);
        if (q.q === 'ida') { const t = q.d / C; return pega({
          enunciado: [`${q.que}, a ${cient(q.d)} m. ¿Cuánto tarda en llegar?`], datos: [D.viaje, D.c],
          pasos: [paso('pide', 'Piden el tiempo de un viaje de ida, en segundos.'), paso('datos', `La distancia es ${cient(q.d)} m y la rapidez es c, porque casi todo el camino es vacío.`),
            paso('regla', 'Da lo mismo si es radio o luz: la rapidez es c. Se despeja el tiempo.', ['t = ', frac('d', 'c')]),
            paso('cuentas', 'Los números se dividen y los exponentes se restan:', ['t = ', frac(cient(q.d), '3 × 10⁸'), ` = ${sT(t)}`]),
            paso('sentido', t >= 60 ? `Son ${f(t / 60, 1)} minutos. A distancias de planetas, ni la luz llega en el acto.` : 'Es una fracción de segundo muy pequeña: a esa distancia, la demora no se nota.')],
          respuesta: ['t = ', neg(sT(t))] }); }
        const total = C * q.t, d = total / 2;
        return pega({
          enunciado: [`Un radar envía un pulso hacia ${q.que} y recibe el eco ${cient(q.t)} s después. ¿A qué distancia está?`], datos: [D.viaje, D.c, D.eco],
          pasos: [paso('pide', 'Piden la distancia al objeto, no todo lo que recorrió la onda.'), paso('datos', `Entre que sale el pulso y vuelve el eco pasan ${cient(q.t)} s.`),
            paso('regla', 'La onda va y vuelve, así que en ese tiempo recorre dos veces la distancia. Por eso se divide entre 2.', ['d = ', frac('c·t', '2')]),
            paso('cuentas', 'Primero el recorrido completo y después la mitad:', [`3 × 10⁸ · ${cient(q.t)} = ${f(total, 0)} m`, '   ·   ', 'd = ', frac(f(total, 0), '2'), ` = ${f(d, 0)} m`]),
            paso('sentido', `Son ${f(d / 1000, 1)} km. Si se olvida la mitad, el objeto parece estar al doble de lejos.`)],
          respuesta: ['d = ', neg(mT(d))] });
      },
    },
    ahoraTu: {
      generar(s) {
        const q = caso(AHORA2, s);
        if (q.q === 'ida') { const t = q.d / C; return pega({
          pregunta: [`¿Cuánto tarda ${q.que}, si recorre ${cient(q.d)} m?`], datos: [D.viaje, D.c, D.son],
          opciones: opciones(t, [
            { id: 'inv', valor: C / q.d, error: 'OE-POR-C', siFuera: x => `Salen ${x} si divides la rapidez entre la distancia. Está al revés: el tiempo es distancia entre rapidez.` },
            { id: 'sonido', valor: q.d / 340, error: 'OE1', siFuera: x => `Salen ${x} si usas la rapidez del sonido. La luz y la radio van a 3 × 10⁸ m/s.` },
            { id: 'doble', valor: 2 * t, error: 'OE-IDA', siFuera: x => `Salen ${x} si cuentas la ida y la vuelta. Aquí la señal hace un solo viaje.` },
          ], sT),
          solucion: { texto: 'Es un solo viaje: la distancia entre la rapidez de la luz.', ecuacion: ['t = ', frac(cient(q.d), '3 × 10⁸'), ` = ${sT(t)}`] } }); }
        const d = C * q.t / 2;
        return pega({
          pregunta: [`El eco de un radar que apunta a ${q.que} vuelve ${cient(q.t)} s después de salir el pulso. ¿A qué distancia está?`], datos: [D.viaje, D.c, D.eco],
          opciones: opciones(d, [
            { id: 'ida', valor: 2 * d, error: 'OE-IDA', siFuera: x => `${x} es todo lo que recorrió la onda, de ida y de vuelta. El objeto está a la mitad.` },
            { id: 'cuarto', valor: d / 2, error: 'OE-IDA', siFuera: x => `Salen ${x} si divides dos veces entre 2. La onda hace dos tramos iguales, así que basta una vez.` },
            { id: 'inv', valor: C / q.t, error: 'OE-POR-C', siFuera: x => `Salen ${x} si divides la rapidez entre el tiempo. Para hallar una distancia se multiplican.` },
          ], mT),
          solucion: { texto: 'La onda recorre dos veces la distancia, así que se toma la mitad de c·t.', ecuacion: ['d = ', frac(`3 × 10⁸ · ${cient(q.t)}`, '2'), ` = ${mT(d)}`] } });
      },
    },
  };

  // ---------- Idea 3: el espectro es una sola regla ----------
  // La regla marca λ por su exponente de diez. Los límites entre bandas son convenciones; estos son los que se usan aquí.
  const BANDAS = [
    { id: 'radio', texto: 'radio', a: 0, b: 3 },
    { id: 'micro', texto: 'microondas', a: -3, b: 0 },
    { id: 'ir', texto: 'infrarrojo', a: -6.15, b: -3 },
    { id: 'vis', texto: 'visible', a: -6.4, b: -6.15 },   // de 400 a 700 nm (hasta el 23 dic llegaba a 794 nm)
    { id: 'uv', texto: 'ultravioleta', a: -8, b: -6.4 },
    { id: 'x', texto: 'rayos X', a: -11, b: -8 },
    { id: 'g', texto: 'gamma', a: -12, b: -11 },
  ];
  const reglaEsp = (marca, extra = {}) => Object.assign({
    min: -12, max: 3, paso: 1, cada: 3, variable: 'log λ', color: 'd', filas: 4, decimales: 0,
    elementos: BANDAS.filter(b => b.id !== 'vis').map((b, i) => ({ tipo: 'intervalo', a: b.a, b: b.b, ca: true, cb: false, color: 'd', rotulo: b.texto, fila: i % 2, desde: 0, guia: false }))
      .concat([{ tipo: 'intervalo', a: -6.4, b: -6.15, ca: true, cb: true, color: 'h', rotulo: 'visible', fila: 2, desde: 0, guia: false }])
      .concat(marca !== undefined ? [{ tipo: 'punto', x: Math.log10(marca), color: 'd', rotulo: 'λ', fila: 3, desde: 0 }] : []),
  }, extra);
  const lamEnBanda = val => { const b = BANDAS.find(x => x.id === val.banda); return 10 ** (b.a + (val.u === undefined ? 0.5 : val.u) * (b.b - b.a)); };
  const LAMF = [lam, ' = ', frac('c', fr)], FLAM = [fr, ' = ', frac('c', lam)];
  const EJ3 = [
    Ej(1, 'Una señal de televisión', ['Un canal de televisión transmite a 600 MHz. ¿Cuál es la longitud de onda de su señal?'], [D.onda, D.c, D.mhz],
      [['Se pasa a hertz y se divide c entre la frecuencia:', [lam, ' = ', frac('3 × 10⁸', '6 × 10⁸'), ' = ', neg('0,5 m')]]], [lam, ' = ', neg('0,5 m')]),
    Ej(1, 'La frecuencia de una onda', ['Una onda de radio tiene ', lam, ' = 1,5 m. ¿Cuál es su frecuencia?'], [D.onda, D.c],
      [['Se despeja la frecuencia: c entre la longitud de onda.', [fr, ' = ', frac('3 × 10⁸', '1,5'), ' = ', neg('2 × 10⁸ Hz')]], ['Son 200 MHz.']], [fr, ' = ', neg('2 × 10⁸ Hz')]),
    Ej(1, 'De la larga a la corta', ['Ordena de mayor a menor longitud de onda: rayos X, microondas, luz visible y radio.'], ['Radio: más de 1 m', 'Microondas: de 1 mm a 1 m', D.vis, 'Rayos X: de 0,01 a 10 nm', D.nm, '1 mm = 10⁻³ m'],
      [['Se pasan todas a metros para comparar. La radio mide más de 1 m; las microondas, de 10⁻³ m a 1 m; la luz visible, cerca de 5 × 10⁻⁷ m; los rayos X, 10⁻⁸ m o menos.'], ['De la mayor a la menor quedan en ese mismo orden.']], [neg('Radio, microondas, visible, rayos X')]),
    Ej(1, 'En qué banda cae', ['Una onda tiene ', lam, ' = 10⁻¹⁰ m, el tamaño de un átomo. ¿A qué banda del espectro pertenece?'], ['Rayos X: de 10⁻¹¹ a 10⁻⁸ m', 'Ultravioleta: de 10⁻⁸ a 4 × 10⁻⁷ m'],
      [['El exponente −10 está entre −11 y −8, así que cae en la banda de los rayos X.']], [neg('A los rayos X')]),
    Ej(1, '¿Se ve o no se ve?', ['Una cámara de seguridad alumbra de noche con luz de 850 nm. ¿La ve una persona?'], [D.vis],
      [['El ojo llega hasta unos 700 nm y 850 nm es una onda más larga: cae en el infrarrojo. La cámara la detecta, pero el ojo no.']], [neg('No la ve'), ': es infrarroja']),
    Ej(2, 'Una radio AM', ['Una emisora AM transmite a 1200 kHz. ¿Cuál es la longitud de onda?'], [D.onda, D.c, D.khz],
      [['Se pasa a hertz:', ['1200 kHz = 1,2 × 10⁶ Hz']], ['Se divide:', [lam, ' = ', frac('3 × 10⁸', '1,2 × 10⁶'), ' = ', neg('250 m')]]], [lam, ' = ', neg('250 m')]),
    Ej(2, 'La luz violeta', ['La luz violeta tiene ', lam, ' = 400 nm. ¿Cuál es su frecuencia?'], [D.onda, D.c, D.nm],
      [['En metros son 4 × 10⁻⁷ m. Entonces:', [fr, ' = ', frac('3 × 10⁸', '4 × 10⁻⁷'), ' = ', neg('7,5 × 10¹⁴ Hz')]]], [fr, ' = ', neg('7,5 × 10¹⁴ Hz')]),
    Ej(2, 'El horno de la cocina', ['Un horno microondas trabaja a 2,45 GHz. ¿Cuántos centímetros mide su onda?'], [D.onda, D.c, D.ghz],
      [['En metros:', [lam, ' = ', frac('3 × 10⁸', '2,45 × 10⁹'), ' ≈ 0,122 m']], ['En centímetros se multiplica por 100.']], [lam, ' ≈ ', neg('12,2 cm')]),
    Ej(2, 'El largo de una antena', ['Muchas antenas miden la mitad de la longitud de onda que reciben. ¿Cuánto mide la de una señal de 75 MHz?'], [D.onda, D.c, D.mhz],
      [['Primero, la onda:', [lam, ' = ', frac('3 × 10⁸', '7,5 × 10⁷'), ' = 4 m']], ['La antena mide la mitad.']], [neg('2 m')]),
    Ej(2, 'Cuánto dura una oscilación', ['Una luz naranja tiene ', lam, ' = 600 nm. ¿Cuánto dura una oscilación completa?'], [D.onda, D.c, 'Período: T = 1/f'],
      [['La frecuencia:', [fr, ' = ', frac('3 × 10⁸', '6 × 10⁻⁷'), ' = 5 × 10¹⁴ Hz']], ['El período es su inverso:', ['T = ', frac('1', '5 × 10¹⁴'), ' = ', neg('2 × 10⁻¹⁵ s')]]], ['T = ', neg('2 × 10⁻¹⁵ s')]),
    Ej(3, 'AM contra FM', ['Una emisora FM transmite a 90 MHz y una AM, a 900 kHz. ¿Cuántas veces más larga es la onda AM?'], [D.onda, D.mhz, D.khz],
      [['En hertz son 9 × 10⁷ y 9 × 10⁵. Como el producto λ·f es el mismo, las longitudes van al revés que las frecuencias:', [frac('9 × 10⁷', '9 × 10⁵'), ' = ', neg('100')]], ['A divide 90 entre 900 sin mirar los prefijos; C hace lo mismo al revés; D toma mil, que es solo el cambio de prefijo; E cree que la onda es igual porque la rapidez lo es.']],
      ['La ', neg('B'), ': 100 veces'], { alternativas: ['0,1 veces', '100 veces', '10 veces', '1000 veces', 'Son iguales'] }),
    Ej(3, 'Ondas en un milímetro', ['¿Cuántas ondas completas de luz de 500 nm caben en 1 mm?'], [D.nm, '1 mm = 10⁻³ m'],
      [['Se divide el tramo entre el largo de una onda, los dos en metros:', [frac('10⁻³', '5 × 10⁻⁷'), ' = ', neg('2000')]], ['A y C yerran una potencia de diez al pasar los nanómetros; B responde con el largo de la onda; E multiplica en vez de dividir.']],
      ['La ', neg('D'), ': 2000'], { alternativas: ['200', '500', '20 000', '2000', '5 × 10⁻¹⁰'] }),
    Ej(3, 'De la frecuencia a la banda', ['Una onda tiene ', fr, ' = 6 × 10¹⁴ Hz. ¿Cuál es su longitud de onda y a qué banda pertenece?'], [D.onda, D.c, D.nm, D.vis],
      [['La longitud de onda:', [lam, ' = ', frac('3 × 10⁸', '6 × 10¹⁴'), ' = 5 × 10⁻⁷ m = 500 nm']], ['Está entre 400 y 700 nm: es luz visible.'], ['A escribe micrómetros donde van nanómetros; B y D yerran la división y salen de la franja visible; E acierta el número, pero lo pone en otra banda.']],
      ['La ', neg('C'), ': 500 nm, visible'], { alternativas: ['500 µm, infrarrojo', '50 nm, ultravioleta', '500 nm, visible', '2000 nm, infrarrojo', '500 nm, ultravioleta'] }),
    Ej(3, 'La banda de FM', ['Las emisoras FM transmiten entre 88 y 108 MHz. ¿Entre qué valores está la longitud de onda?'], [D.onda, D.c, D.mhz],
      [['Se calcula en cada extremo:', [frac('3 × 10⁸', '8,8 × 10⁷'), ' ≈ 3,41 m', '   ·   ', frac('3 × 10⁸', '1,08 × 10⁸'), ' ≈ 2,78 m']], ['La menor frecuencia da la onda más larga.'], ['A divide la frecuencia entre c; B usa kilohertz; C usa gigahertz; D multiplica las dos por 10.']],
      ['La ', neg('E'), ': entre 2,78 y 3,41 m'], { alternativas: ['Entre 0,29 y 0,36 m', 'Entre 2780 y 3410 m', 'Entre 2,78 y 3,41 mm', 'Entre 27,8 y 34,1 m', 'Entre 2,78 y 3,41 m'] }),
    Ej(3, '¿Cuál es verdadera?', ['Se comparan una luz ultravioleta de 250 nm y una luz verde de 500 nm, las dos en el vacío. ¿Qué afirmación es verdadera?'], [D.onda],
      [['La onda ultravioleta mide la mitad, así que su frecuencia es el doble: el producto no cambia.'], ['B invierte la relación; C cree que mayor frecuencia es mayor rapidez; D olvida que el ojo no pasa de los 400 nm; E supone que λ no influye en la frecuencia.']],
      ['La ', neg('A'), ': la ultravioleta tiene el doble de frecuencia'], { alternativas: ['La ultravioleta tiene el doble de frecuencia', 'La ultravioleta tiene la mitad de frecuencia', 'La ultravioleta viaja al doble de rapidez', 'Las dos se ven a simple vista', 'Las dos tienen la misma frecuencia'] }),
  ];
  const RES3 = [
    { q: 'l', que: 'Un control de garaje', dato: '300 MHz', f: 3e8, pref: D.mhz, p: '3 × 10⁸ Hz' }, { q: 'f', que: 'Una luz ultravioleta', L: 2.5e-7, dato: '250 nm', p: '2,5 × 10⁻⁷ m' },
    { q: 'a', f: 5e7, dato: '50 MHz', pref: D.mhz, p: '5 × 10⁷ Hz' }, { q: 'l', que: 'Un radar de carretera', dato: '24 GHz', f: 2.4e10, pref: D.ghz, p: '2,4 × 10¹⁰ Hz' },
    { q: 'f', que: 'Una luz naranja', L: 6e-7, dato: '600 nm', p: '6 × 10⁻⁷ m' }, { q: 'a', f: 1.5e8, dato: '150 MHz', pref: D.mhz, p: '1,5 × 10⁸ Hz' },
  ];
  const AHORA3 = [
    { q: 'l', que: 'de una emisora AM', f: 1e6, dato: '1000 kHz', pref: D.khz, mil: 1000 }, { q: 'f', que: 'una luz verde', L: 5e-7, dato: '500 nm' },
    { q: 'l', que: 'de un wifi', f: 5e9, dato: '5 GHz', pref: D.ghz, mil: 1000 }, { q: 'a', f: 6e7, dato: '60 MHz', pref: D.mhz },
    { q: 'l', que: 'de una emisora FM', f: 9.6e7, dato: '96 MHz', pref: D.mhz, mil: 1000 }, { q: 'f', que: 'una lámpara infrarroja', L: 1.5e-6, dato: '1500 nm' },
    { q: 'l', que: 'de un celular', f: 7.5e8, dato: '750 MHz', pref: D.mhz, mil: 1000 }, { q: 'a', f: 3e6, dato: '3 MHz', pref: D.mhz },
    { q: 'l', que: 'de una señal GPS', f: 1.5e9, dato: '1,5 GHz', pref: D.ghz, mil: 1000 }, { q: 'f', que: 'un haz de rayos X', L: 2e-10, dato: '0,2 nm' },
    { q: 'a', f: 2e8, dato: '200 MHz', pref: D.mhz }, { q: 'f', que: 'una luz ultravioleta', L: 3e-7, dato: '300 nm' },
  ];
  const HZ = x => `${cient(x)} Hz`, LM = x => `${num(x)} m`;
  const espectro = {
    id: 'espectro',
    titulo: 'El espectro es una regla',
    pregunta: '¿Qué distingue a una onda de radio de un rayo X?',
    temas: ['Espectro electromagnético'],
    pieza: 'recta',
    aprendizaje: 'La radio, la luz y los rayos X son la misma clase de onda; cuanto más corta es la onda, mayor es su frecuencia.',
    actividad: 'Recorrer las bandas del espectro y leer la frecuencia de cada una.',
    lee: { tarjetas: [
      { titulo: 'Siete nombres, una sola onda', texto: ['La señal de una emisora, el calor de una brasa, la luz y los rayos X parecen cosas distintas. Todas son campos eléctricos y magnéticos que oscilan. Ordenadas por su longitud de onda forman el espectro electromagnético, que se divide en siete bandas.'] },
      { titulo: 'Una regla de potencias de diez', texto: ['Una onda de radio puede medir cientos de metros; una de rayos X, menos que un átomo. Para que quepan juntas, la regla marca solo el exponente de diez y se llama «log λ»: −6 es 10⁻⁶ m. De una marca a la siguiente, la onda es diez veces más larga. Cada banda va del punto lleno al hueco.'], dibujo: { datos: reglaEsp(), estado: {} } },
      { titulo: 'Unidades que vas a ver', texto: ['La frecuencia, ', fr, ', dice cuántas ondas pasan cada segundo y se mide en hertz (Hz). Un kilohertz (kHz) son 10³ Hz; un megahertz (MHz), 10⁶ Hz; un gigahertz (GHz), 10⁹ Hz. La luz se mide en nanómetros: 1 nm es 10⁻⁹ m.'] },
    ] },
    ejemplos: pega(EJ3),
    juega: {
      consigna: 'La regla marca λ por su exponente de diez: −6 es 10⁻⁶ m. El punto recorre la banda elegida: lee su frecuencia.',
      voz: 'Fíjate en lo angosta que es la franja visible.',
      mision: { texto: 'Encuentra una onda de más de 10²⁰ Hz.', logrado: val => C / lamEnBanda(val) > 1e20,
        bien: 'Está en la banda gamma, en el extremo de las ondas más cortas.', pista: 'Compara la frecuencia en las dos puntas de la regla.' },
      leyenda: [{ s: lam, t: 'longitud de onda' }, { s: fr, t: 'frecuencia: ondas por segundo' }, { s: 'log λ', t: 'exponente de diez de la longitud de onda' }],
      controles: [
        { id: 'banda', etiqueta: 'Banda', opciones: BANDAS.map(b => ({ valor: b.id, texto: b.texto })) },
        { id: 'u', etiqueta: 'lugar en la banda', min: 0, max: 1, paso: 0.25, inicio: 0.5, decimales: 2, auto: { velocidad: 0.3, modo: 'rebota' } },
      ],
      dibujo: val => ({ datos: reglaEsp(lamEnBanda(val)), estado: {} }),
      lectura: val => { const L = lamEnBanda({ banda: val.banda, u: Math.round(val.u * 100) / 100 }); return lec([lam, ` ≈ ${cient(L)} m · `, fr, ` ≈ ${cient(C / L)} Hz`]); },
      minimo: 3,
      // Corre el punto λ por la regla: la banda es la que lo contiene (el control de opciones sigue al dedo).
      arrastres: [{ id: 'lambda', etiqueta: 'punto λ sobre la regla', color: 'c-d',
        donde: val => { const d = reglaEsp(lamEnBanda(val)), g = RECTA().geometria(d); return { x: g.x(Math.log10(lamEnBanda(val))), y: g.filaY(3) }; },
        mover: pt => ({ banda: bandaDe(logDe(pt)).id }) }],
    },
    predice: {
      pregunta: ['Una radio FM transmite con ', fr, ' = 100 MHz (', { sup: ['10', '8'] }, ' Hz). ¿Qué longitud de onda tiene su señal?'],
      datos: ['La señal avanza 3 × 10⁸ m cada segundo', '100 MHz: pasan 10⁸ ondas cada segundo'],
      opciones: [
        { id: 'c', texto: '3 m', correcta: true },
        { id: 'mhz', texto: '300 m', error: 'ES-UNIDAD', siFuera: '300 m es la onda de 1 MHz. Aquí pasan 100 veces más ondas en el mismo segundo, así que cada una mide 100 veces menos.' },
        { id: 'inv', texto: '0,33 m', error: 'ES-INVERSA', siFuera: 'Sale si divides la frecuencia entre c. Es al revés: los metros recorridos se reparten entre las ondas que pasan.' },
        { id: 'por', texto: '3 × 10¹⁶ m', error: 'ES-POR', siFuera: 'Sale si multiplicas c por la frecuencia. Esa onda sería más larga que un año luz.' },
      ],
      dibujo: { datos: reglaEsp(), estado: {} },
      revelar: { datos: reglaEsp(3), estado: {} },
      coincide: 'Coincide: 3 × 10⁸ m repartidos entre 10⁸ ondas dan 3 m por onda. Cae en la banda de radio.',
    },
    mira: {
      haz: ['Busca la luz visible', 'Acorta la onda', 'Mide una onda de FM'],
      datos: Object.assign(reglaEsp(), { elementos: reglaEsp().elementos.map(e => Object.assign({}, e, { desde: e.color === 'h' ? 2 : 1 })).concat([{ tipo: 'salto', a: 2, b: -11, color: 'h', rotulo: 'sube la frecuencia', fila: 3, desde: 3 }]) }),
      pasos: [
        { estado: { corte: 1 }, texto: 'De la radio a los rayos gamma, todas son ondas de campos y en el vacío todas avanzan c.', ecuacion: ['c = ', lam, '·', fr] },
        { estado: { corte: 2 }, texto: 'La luz que vemos ocupa una franja muy angosta: de 400 nm, el violeta, a 700 nm, el rojo.', ecuacion: ['400 nm = 4 × 10⁻⁷ m'] },
        { estado: { corte: 3 }, texto: 'Hacia la izquierda la onda es más corta. Como el producto es fijo, la frecuencia sube en la misma proporción.', ecuacion: FLAM },
        { estado: { corte: 3 }, texto: 'Con la FM de 100 MHz: los metros que avanza en un segundo se reparten entre las ondas de ese segundo.', ecuacion: [lam, ' = ', frac('3 × 10⁸', '10⁸'), ' = 3 m'] },
      ],
    },
    regla: {
      texto: 'El espectro electromagnético ordena todas estas ondas por su longitud de onda: radio, microondas, infrarrojo, luz visible, ultravioleta, rayos X y gamma. Como el producto de la longitud de onda y la frecuencia siempre es c, a menor longitud de onda le toca mayor frecuencia. Los límites entre bandas son acuerdos, porque el espectro es continuo.',
      ecuacion: [...LAMF, '   ·   ', ...FLAM],
      condicion: 'la onda viaja en el vacío o en el aire, y todo está en metros y hertz. En otro medio, el producto da la rapidez de ese medio.',
    },
    mundo: {
      hecho: 'El ozono frena las ondas ultravioletas más cortas',
      parrafos: [
        'El Senamhi publica el pronóstico del índice de radiación ultravioleta de 195 capitales de provincia del Perú. Esa radiación llega del Sol junto con la luz, pero el ojo no la ve: su onda es más corta que la del violeta.',
        'No toda esa radiación llega al suelo, porque la capa de ozono y el aire absorben por completo las ondas de 100 a 280 nm y buena parte de las de 280 a 315 nm, mientras que las de 315 a 400 nm pasan. En la altura hay menos aire encima y llega más.',
      ],
      pregunta: {
        texto: 'Una onda ultravioleta del Sol tiene una frecuencia de 1,2 × 10¹⁵ Hz. ¿Llega al suelo?',
        opciones: [
          { id: 'c', texto: 'No: mide 250 nm y se absorbe arriba', correcta: true },
          { id: 'pasa', texto: 'Sí: mide 400 nm y pasa', error: 'ES-INVERSA', siFuera: '400 nm le toca a una frecuencia menor, 7,5 × 10¹⁴ Hz. A mayor frecuencia, onda más corta.' },
          { id: 'f', texto: 'Sí: con esa frecuencia atraviesa todo', error: 'OE2', siFuera: 'Tener mayor frecuencia no asegura que pase. Lo que decide es cuánto absorbe el aire en esa parte del espectro.' },
        ],
        porque: 'Dividir 3 × 10⁸ entre 1,2 × 10¹⁵ da 2,5 × 10⁻⁷ m, que son 250 nm. Está entre 100 y 280 nm, la parte que se absorbe por completo.',
      },
      fuente: 'Senamhi, pronóstico del índice UV (gob.pe); CDC, «Ultraviolet Radiation» (cdc.gov); OMS, «Ultraviolet radiation» (who.int).',
    },
    resuelve: {
      generar(s) {
        const q = caso(RES3, s);
        if (q.q === 'l') { const L = C / q.f; return pega({
          enunciado: [`${q.que} emite ondas de ${q.dato}. ¿Cuál es su longitud de onda?`], datos: [D.onda, D.c, q.pref],
          pasos: [paso('pide', 'Piden la longitud de onda, en metros.'), paso('datos', `La frecuencia, en hertz, es ${q.p}. El prefijo se cambia antes de operar.`),
            paso('regla', 'En un segundo la onda avanza c metros y pasan f ondas. Cada una mide el cociente:', LAMF),
            paso('cuentas', 'Se reemplaza:', [lam, ' = ', frac('3 × 10⁸', cient(q.f)), ` = ${LM(L)}`]),
            paso('sentido', L >= 1 ? 'La onda mide un metro o más: cae en la banda de radio.' : `Son ${f(L * 100, 2)} cm: cae en la banda de las microondas.`)],
          respuesta: [lam, ' = ', neg(LM(L))] }); }
        if (q.q === 'f') { const v = C / q.L; return pega({
          enunciado: [`${q.que} tiene ${q.dato} de longitud de onda. ¿Cuál es su frecuencia?`], datos: [D.onda, D.c, D.nm],
          pasos: [paso('pide', 'Piden la frecuencia, en hertz.'), paso('datos', `La longitud de onda, en metros, es ${q.p}.`),
            paso('regla', 'El producto de las dos es c, así que la frecuencia es c entre la longitud de onda:', FLAM),
            paso('cuentas', 'El exponente negativo del denominador sube y se suma:', [fr, ' = ', frac('3 × 10⁸', cient(q.L)), ` = ${HZ(v)}`]),
            paso('sentido', 'Son cientos de billones de ondas por segundo o más, lo normal cerca de la luz visible. Si saliera un número menor que 1, la división estaría al revés.')],
          respuesta: [fr, ' = ', neg(HZ(v))] }); }
        const L = C / q.f;
        return pega({
          enunciado: [`Una antena mide la mitad de la longitud de onda que recibe. ¿Cuánto debe medir para una señal de ${q.dato}?`], datos: [D.onda, D.c, q.pref],
          pasos: [paso('pide', 'Piden el largo de la antena, no el de la onda.'), paso('datos', `La frecuencia es ${q.p}.`),
            paso('regla', 'Primero se halla la onda y después se toma la mitad:', LAMF),
            paso('cuentas', 'Las dos cuentas:', [lam, ' = ', frac('3 × 10⁸', cient(q.f)), ` = ${LM(L)}`, '   ·   ', frac(f(L), '2'), ` = ${LM(L / 2)}`]),
            paso('sentido', 'Con una frecuencia mayor, la antena sería más corta. Por eso la de un celular cabe en la mano.')],
          respuesta: ['La antena mide ', neg(LM(L / 2))] });
      },
    },
    ahoraTu: {
      generar(s) {
        const q = caso(AHORA3, s);
        if (q.q === 'l') { const L = C / q.f; return pega({
          pregunta: [`La onda ${q.que} tiene `, fr, ` = ${q.dato}. ¿Cuál es su longitud de onda?`], datos: [D.onda, D.c, q.pref], dibujo: { datos: reglaEsp(), estado: {} },
          opciones: opciones(L, [
            { id: 'inv', valor: q.f / C, error: 'ES-INVERSA', siFuera: t => `Salen ${t} si divides la frecuencia entre c. La longitud de onda es c entre la frecuencia.` },
            { id: 'mil', valor: L * q.mil, error: 'ES-UNIDAD', siFuera: t => `Salen ${t} si el prefijo se queda mil veces corto. Revisa cuántos hertz son ${q.dato}.` },
            { id: 'por', valor: q.f * C, error: 'ES-POR', siFuera: t => `Salen ${t} si multiplicas c por la frecuencia; hay que dividir.` },
          ], LM),
          solucion: { texto: 'Los metros de un segundo, repartidos entre las ondas de ese segundo.', ecuacion: [lam, ' = ', frac('3 × 10⁸', cient(q.f)), ` = ${LM(L)}`], dibujo: { datos: reglaEsp(L), estado: {} } } }); }
        if (q.q === 'f') { const v = C / q.L; return pega({
          pregunta: [`¿Qué frecuencia tiene ${q.que} de ${q.dato}?`], datos: [D.onda, D.c, D.nm], dibujo: { datos: reglaEsp(q.L), estado: {} },
          opciones: opciones(v, [
            { id: 'por', valor: C * q.L, error: 'ES-POR', siFuera: t => `Salen ${t} si multiplicas c por la longitud de onda; hay que dividir.` },
            { id: 'nm', valor: v / 1e9, error: 'ES-UNIDAD', siFuera: t => `Salen ${t} si dejas los nanómetros como si fueran metros.` },
            { id: 'mil', valor: v * 1000, error: 'ES-UNIDAD', siFuera: t => `Salen ${t} si usas 10⁻¹² m por nanómetro. Son 10⁻⁹ m.` },
          ], HZ),
          solucion: { texto: `En metros, ${q.dato} son ${cient(q.L)} m. Se divide c entre ese valor.`, ecuacion: [fr, ' = ', frac('3 × 10⁸', cient(q.L)), ` = ${HZ(v)}`] } }); }
        const L = C / q.f;
        return pega({
          pregunta: [`Una antena mide la mitad de la longitud de onda. ¿Cuánto mide la de una señal de ${q.dato}?`], datos: [D.onda, D.c, q.pref],
          opciones: opciones(L / 2, [
            { id: 'toda', valor: L, error: 'ES-UNIDAD', siFuera: t => `${t} mide la onda completa. La antena mide la mitad.` },
            { id: 'cuarto', valor: L / 4, error: 'ES-UNIDAD', siFuera: t => `${t} es un cuarto de la onda: divides entre 2 una vez de más.` },
            { id: 'inv', valor: q.f / C / 2, error: 'ES-INVERSA', siFuera: t => `Salen ${t} si divides la frecuencia entre c. La longitud de onda es c entre la frecuencia.` },
          ], LM),
          solucion: { texto: `La onda mide ${LM(L)} y la antena, la mitad.`, ecuacion: [frac(LM(L), '2'), ` = ${LM(L / 2)}`] } });
      },
    },
  };

  // ---------- Idea 4: al cambiar de medio ----------
  // El juego muestra λ y v; que la frecuencia se queda es lo que se predice, así que ni el título ni la lectura lo dicen.
  const COLORES = { rojo: 700, verde: 530, violeta: 400 };
  function medio(L0nm, n, rot = true, nr = n) {   // nr: el índice que se escribe (el que muestra el control mientras corre)
    const pts = [], a = L0nm / 100, b = a / n;
    for (let k = 0; k <= 120; k++) { const x = k * 20 / 120; pts.push([x, x < 10 ? Math.sin(2 * Math.PI * (x - 10) / a) : Math.sin(2 * Math.PI * (x - 10) / b)]); }
    return {
      x: { min: 0, max: 20, paso: 5, nombre: 'x', unidad: '×100 nm', decimales: 0 },
      y: { min: -2, max: 1.5, paso: 1, nombre: 'E', decimales: 0, color: 'o' },
      curvas: [{ puntos: pts, color: 'o' }, { puntos: [[10, -2], [10, 1.5]], color: 'tinta', discontinua: true, rotulo: `aire | n = ${f(nr, 2)}`, en: [6.2, 1.3] }],
      puntos: rot ? [{ x: 0.6, y: -1.8, color: 'd', rotulo: `λ₀ = ${f(L0nm, 0)} nm` }, { x: 10.6, y: -1.8, color: 'd', rotulo: `λ = ${f(L0nm / nr, 0)} nm` }] : [],
    };
  }
  const VN = ['v = ', frac('c', 'n')], LN = [lam, ' = ', frac(lam0, 'n')];
  const EJ4 = [
    Ej(1, 'La luz en el vidrio', ['Un vidrio tiene índice n = 1,5. ¿Con qué rapidez viaja la luz dentro de él?'], [D.n, D.c],
      [['Se despeja la rapidez: c entre el índice.', ['v = ', frac('3 × 10⁸', '1,5'), ' = ', neg('2 × 10⁸ m/s')]]], ['v = ', neg('2 × 10⁸ m/s')]),
    Ej(1, 'Medir el índice', ['En un líquido, la luz avanza a 2,5 × 10⁸ m/s. ¿Cuál es el índice de refracción del líquido?'], [D.n, D.c],
      [['Se comparan las dos rapideces:', ['n = ', frac('3 × 10⁸', '2,5 × 10⁸'), ' = ', neg('1,2')]], ['No lleva unidad: es un cociente de rapideces.']], ['n = ', neg('1,2')]),
    Ej(1, 'La onda dentro de un líquido', ['Una luz de ', lam0, ' = 650 nm en el aire entra a un líquido de n = 1,3. ¿Cuánto mide su onda ahí dentro?'], [D.ln],
      [['Se divide entre el índice:', [lam, ' = ', frac('650', '1,3'), ' = ', neg('500 nm')]]], [lam, ' = ', neg('500 nm')]),
    Ej(1, 'Ondas por segundo', ['Una luz de ', fr, ' = 5 × 10¹⁴ Hz pasa del aire a un vidrio de n = 1,5. ¿Cuál es su frecuencia dentro del vidrio?'], [D.n],
      [['Cada cresta que llega a la superficie la cruza. Pasan tantas por segundo antes como después, así que el índice no interviene.']], [fr, ' = ', neg('5 × 10¹⁴ Hz')]),
    Ej(1, 'El láser en la piscina', ['Un láser rojo entra al agua. Dentro, su onda mide 490 nm, que en el aire sería verde azulado. ¿De qué color lo ve un buzo?'], ['El color que vemos depende de la frecuencia'],
      [['La frecuencia no cambia al entrar al agua, y el color va con ella. Lo que se acorta es la onda.']], [neg('Rojo')]),
    Ej(2, 'Cruzar un cable de vidrio', ['¿Cuánto tarda la luz en recorrer 600 m de fibra de vidrio con n = 1,5?'], [D.n, D.dv, D.c],
      [['La rapidez dentro:', ['v = ', frac('3 × 10⁸', '1,5'), ' = 2 × 10⁸ m/s']], ['El tiempo:', ['t = ', frac('600', '2 × 10⁸'), ' = ', neg('3 × 10⁻⁶ s')]]], ['t = ', neg('3 × 10⁻⁶ s')]),
    Ej(2, 'Con la frecuencia como dato', ['Una luz de ', fr, ' = 4 × 10¹⁴ Hz viaja en un plástico de n = 1,25. ¿Cuánto mide su onda?'], [D.n, D.vf, D.c, D.nm],
      [['La rapidez en el plástico:', ['v = ', frac('3 × 10⁸', '1,25'), ' = 2,4 × 10⁸ m/s']], ['La onda, con la misma frecuencia:', [lam, ' = ', frac('2,4 × 10⁸', '4 × 10¹⁴'), ' = 6 × 10⁻⁷ m']]], [lam, ' = ', neg('600 nm')]),
    Ej(2, 'Al salir', ['Dentro de un vidrio de n = 1,6, una luz mide 300 nm. ¿Cuánto mide al salir al aire?'], [D.ln],
      [['Al salir acelera y la onda se alarga: se multiplica por el índice.', [lam0, ' = 1,6 · 300 = ', neg('480 nm')]]], [lam0, ' = ', neg('480 nm')]),
    Ej(2, 'El índice desde las crestas', ['Una luz mide 560 nm en el aire y 400 nm dentro de un material. ¿Cuál es el índice del material?'], [D.ln],
      [['Es cuántas veces se acortó la onda:', ['n = ', frac('560', '400'), ' = ', neg('1,4')]]], ['n = ', neg('1,4')]),
    Ej(2, 'Ondas en una lámina', ['Una lámina de n = 1,5 mide 3 µm de grosor. ¿Cuántas ondas de luz de ', lam0, ' = 600 nm caben en ella?'], [D.ln, '1 µm = 1000 nm'],
      [['Dentro, la onda mide:', [lam, ' = ', frac('600', '1,5'), ' = 400 nm']], ['Y en 3000 nm caben:', [frac('3000', '400'), ' = ', neg('7,5')]]], [neg('7,5 ondas')]),
    Ej(3, 'A un medio de mayor índice', ['Una luz recorre un tramo en un medio de n = 1,2 y luego otro igual en uno de n = 1,5. Comparado con el primero, ¿qué pasa con su onda y con el tiempo del recorrido?'], [D.n, D.ln],
      [['La onda se compara dividiendo los índices al revés:', [frac('1,2', '1,5'), ' = 0,8']], ['La rapidez baja en esa misma proporción, así que el tiempo sube:', [frac('1,5', '1,2'), ' = 1,25']], ['A invierte las dos; B olvida que el tiempo también cambia; D hace bajar el tiempo con la onda; E multiplica los dos índices.']],
      ['La ', neg('C'), ': onda 0,8 veces y tiempo 1,25 veces'], { alternativas: ['Onda 1,25 veces y tiempo 0,8 veces', 'Onda 0,8 veces y el mismo tiempo', 'Onda 0,8 veces y tiempo 1,25 veces', 'Onda 0,8 veces y tiempo 0,8 veces', 'Onda 1,8 veces y tiempo 1,8 veces'] }),
    Ej(3, 'De un medio a otro', ['En un líquido de n = 1,2 una luz mide 500 nm. Pasa a un vidrio de n = 1,5. ¿Cuánto mide en el vidrio?'], [D.ln],
      [['Primero se busca cuánto mediría en el aire:', [lam0, ' = 1,2 · 500 = 600 nm']], ['Después se entra al vidrio:', [lam, ' = ', frac('600', '1,5'), ' = ', neg('400 nm')]], ['A se queda en el aire; B divide 500 entre 1,5 como si viniera del aire; C invierte los índices; D cree que no cambia.']],
      ['La ', neg('E'), ': 400 nm'], { alternativas: ['600 nm', '333 nm', '625 nm', '500 nm', '400 nm'] }),
    Ej(3, 'La demora de la fibra', ['Un mensaje recorre 900 km por una fibra de n = 1,5. ¿Cuánto más tarda que si fuera por el vacío?'], [D.n, D.dv, D.c, '1 ms = 10⁻³ s'],
      [['Por el vacío:', [frac('9 × 10⁵', '3 × 10⁸'), ' = 3 ms']], ['Por la fibra, a 2 × 10⁸ m/s:', [frac('9 × 10⁵', '2 × 10⁸'), ' = 4,5 ms']], ['La diferencia es 1,5 ms.'], ['A da el tiempo por la fibra; C da el tiempo por el vacío; D suma los dos; E usa metros en vez de kilómetros.']],
      ['La ', neg('B'), ': 1,5 ms'], { alternativas: ['4,5 ms', '1,5 ms', '3 ms', '7,5 ms', '0,0015 ms'] }),
    Ej(3, 'Cuántas ondas más', ['En 1 mm de aire cabe cierto número de ondas de una luz de 500 nm. ¿Cuántas más caben en 1 mm de vidrio de n = 1,5?'], [D.ln, '1 mm = 10⁶ nm'],
      [['En el aire caben:', [frac('10⁶', '500'), ' = 2000']], ['En el vidrio cada onda es 1,5 veces más corta, así que caben 1,5 veces más:', ['1,5 · 2000 = 3000']], ['Son 1000 más.'], ['B da el total del vidrio; C, el del aire; D divide 2000 entre 1,5; E cree que caben las mismas.']],
      ['La ', neg('A'), ': 1000 ondas más'], { alternativas: ['1000', '3000', '2000', '1333', 'Ninguna más'] }),
    Ej(3, '¿Cuál es verdadera?', ['Un rayo de luz pasa del aire al vidrio. ¿Qué afirmación es verdadera?'], [D.n, D.vf],
      [['La frecuencia la fija la lámpara. Al bajar la rapidez con la misma frecuencia, la onda tiene que acortarse.'], ['A cambia la frecuencia; B cree que c vale en todo medio; C cambia el color, que va con la frecuencia; E alarga la onda, y eso pasa al salir.']],
      ['La ', neg('D'), ': bajan v y λ, y f no cambia'], { alternativas: ['Baja la frecuencia y λ no cambia', 'La rapidez sigue siendo 3 × 10⁸ m/s', 'El color cambia porque λ cambia', 'Bajan v y λ, y f no cambia', 'Baja v y sube λ'] }),
  ];
  const RES4 = [
    { q: 'l', m: 'un aceite', n: 1.5, L0: 690 }, { q: 't', m: 'una barra de acrílico', n: 1.5, d: 2 }, { q: 'n', v: 2.4e8 },
    { q: 'l', m: 'un cristal', n: 2, L0: 640 }, { q: 't', m: 'una fibra', n: 1.5, d: 3000 }, { q: 'n', v: 1.5e8 },
  ];
  const AHORA4 = [
    { q: 'l', m: 'un vidrio', n: 1.5, L0: 480 }, { q: 'v', m: 'el diamante', n: 2.4 }, { q: 'n', v: 2e8 }, { q: 't', m: 'una fibra', n: 1.5, d: 1200 },
    { q: 'l', m: 'un líquido', n: 1.25, L0: 600 }, { q: 'v', m: 'un gel', n: 1.2 }, { q: 'n', v: 1.2e8 }, { q: 't', m: 'un bloque de vidrio', n: 1.5, d: 0.4 },
    { q: 'l', m: 'un vidrio denso', n: 1.6, L0: 560 }, { q: 'v', m: 'un plástico', n: 1.6 }, { q: 'n', v: 1.875e8 }, { q: 't', m: 'un líquido', n: 1.25, d: 24 },
  ];
  const MS = x => `${cient(x, 3)} m/s`, NM = x => `${f(x, 1)} nm`;
  const medioIdea = {
    id: 'cambio-de-medio',
    titulo: 'La luz entra a otro medio',
    pregunta: '¿Qué le pasa a la luz cuando entra al agua o al vidrio?',
    temas: ['Luz visible', 'Características de las ondas electromagnéticas'],
    pieza: 'ejes',
    aprendizaje: 'Al entrar a otro medio, la luz cambia de rapidez y de longitud de onda, pero conserva su frecuencia y su color.',
    actividad: 'Subir el índice de un medio y mirar qué hacen las crestas.',
    lee: { tarjetas: [
      { titulo: 'La luz también se frena', texto: ['En el vacío, la luz avanza 3 × 10⁸ m cada segundo. En el agua, en el vidrio o en el aceite avanza menos, porque el material responde a los campos de la onda y la retrasa. En el aire la diferencia es tan pequeña que no se toma en cuenta.'] },
      { titulo: 'El índice de refracción', texto: ['El índice de refracción, n, dice cuántas veces más lenta va la luz en un material que en el vacío. El agua tiene 1,33; un vidrio común, alrededor de 1,5; el diamante, 2,4. Cuanto mayor es el índice, más despacio avanza la luz.'] },
      { titulo: 'Qué mirar al jugar', texto: ['La luz llega por el aire, a la izquierda, y entra a un material a la derecha de la línea punteada. La longitud de onda en el aire se escribe ', lam0, '; dentro del material, ', lam, '. Compara las crestas a los dos lados.'], dibujo: { datos: medio(700, 1.4), estado: {} } },
    ] },
    ejemplos: pega(EJ4),
    juega: {
      consigna: 'La luz pasa del aire a un medio transparente, y su índice cambia solo. Mira las crestas y prueba otro color.',
      voz: 'Compara las crestas a cada lado de la línea punteada.',
      mision: { texto: 'Consigue que la onda mida menos de 200 nm dentro del medio.', logrado: val => COLORES[val.col] / val.n < 200 - 1e-9,
        bien: 'Partiste del color de onda más corta y usaste un índice alto.', pista: 'Empieza por el color de menor longitud de onda en el aire.' },
      leyenda: [{ s: lam, t: 'longitud de onda dentro del medio' }, { s: lam0, t: 'longitud de onda en el aire' }, { s: 'n', t: 'índice de refracción del medio' }, { s: 'v', t: 'rapidez de la luz dentro del medio' }, { s: E, t: 'campo eléctrico, en proporción a su amplitud' }],
      controles: [
        { id: 'col', etiqueta: 'Color', opciones: Object.keys(COLORES).map(k => ({ valor: k, texto: k })) },
        { id: 'n', etiqueta: 'n', min: 1, max: 2.4, paso: 0.2, inicio: 1.4, unidad: '', decimales: 1, auto: { velocidad: 0.4, modo: 'rebota' } },
      ],
      dibujo: val => ({ datos: medio(COLORES[val.col], val.n, true, Math.round(val.n * 10) / 10), estado: {} }),
      lectura: val => { const n = Math.round(val.n * 10) / 10, L = COLORES[val.col] / n, v = C / n;
        return lec([lam, ` ${igD(L, 0)} ${f(L, 0)} nm · v ${ig(v)} ${cient(v)} m/s`]); },
      minimo: 3,
      // Aprieta las crestas del medio: arrastra la última cresta que cabe a la derecha; más cerca de la frontera, más n.
      arrastres: [{ id: 'cresta', etiqueta: 'cresta dentro del medio',
        donde: val => { const a = COLORES[val.col] / 100, g = EJ().geometria(medio(COLORES[val.col], val.n)); return { x: g.X(10 + (crestaN(a) + 0.25) * a / val.n), y: g.Y(1) }; },
        mover: (pt, val) => { const a = COLORES[val.col] / 100, g = EJ().geometria(medio(COLORES[val.col], val.n)); return { n: (crestaN(a) + 0.25) * a / Math.max(0.01, g.Xi(pt.x) - 10) }; } }],
    },
    predice: {
      pregunta: 'Luz roja pasa del aire al agua. ¿Qué se mantiene igual?',
      datos: ['Índice del agua: 1,33', 'Cada cresta que llega a la superficie del agua sigue su camino dentro'],
      opciones: [
        { id: 'c', texto: 'Su frecuencia', correcta: true },
        { id: 'v', texto: 'Su rapidez', error: 'ME-RAPIDEZ', siFuera: 'La rapidez es la misma para todas las ondas en el vacío. En el agua, de índice 1,33, la luz avanza 1,33 veces más lento.' },
        { id: 'l', texto: 'Su longitud de onda', error: 'ME-FREC', siFuera: 'Se mantendría si la rapidez no cambiara. Al frenar, cada cresta avanza menos antes de que entre la siguiente, y las crestas se juntan.' },
        { id: 'nada', texto: 'Nada: cambian las tres', error: 'ME-FREC', siFuera: 'La longitud de onda y la rapidez sí cambian. Pero las crestas no se crean ni se pierden en la superficie: entran tantas por segundo como llegan.' },
      ],
      dibujo: { datos: medio(700, 1.33, false), estado: {} },
      revelar: { datos: medio(700, 1.33, true), estado: {} },
      coincide: 'Coincide: cada cresta que llega a la superficie la cruza, así que pasan las mismas por segundo. Por eso tampoco cambia el color.',
    },
    mira: {
      haz: ['Cuenta las crestas', 'Hazla entrar al vidrio', 'Mide la onda adentro'],
      datos: Object.assign(medio(600, 1.5, false), { puntos: [{ x: 0.6, y: -1.8, color: 'd', rotulo: 'λ₀ = 600 nm', desde: 1 }, { x: 10.6, y: -1.8, color: 'd', rotulo: 'λ = 400 nm', desde: 3 }] }),
      pasos: [
        { estado: { corte: 1 }, texto: 'En el aire, una luz naranja tiene ondas de 600 nm.', ecuacion: [lam0, ' = 600 nm'] },
        { estado: { corte: 2 }, texto: 'Las crestas que llegan cada segundo a la superficie son las mismas que entran. La frecuencia no cambia.', ecuacion: [fr, ' = ', frac('3 × 10⁸', '6 × 10⁻⁷'), ' = 5 × 10¹⁴ Hz'] },
        { estado: { corte: 2 }, texto: 'En un vidrio de índice 1,5 la luz avanza más lento.', ecuacion: ['v = ', frac('3 × 10⁸', '1,5'), ' = 2 × 10⁸ m/s'] },
        { estado: { corte: 3 }, texto: 'Si avanza menos entre cresta y cresta, las crestas quedan más juntas: la onda se acorta 1,5 veces.', ecuacion: [lam, ' = ', frac('600', '1,5'), ' = 400 nm'] },
      ],
    },
    regla: {
      texto: 'Cuando la luz pasa del aire a otro medio, su frecuencia no cambia, porque cada cresta que llega a la superficie la cruza. La rapidez y la longitud de onda se dividen entre el índice de refracción del medio. El color va con la frecuencia, así que tampoco cambia.',
      ecuacion: [...VN, '   ·   ', ...LN, '   ·   ', fr, ' no cambia'],
      condicion: 'el medio es transparente, está quieto y la luz viene del aire o del vacío. Si viene de otro medio, primero se halla cuánto mide en el aire. El índice varía un poco con el color; aquí se toma fijo.',
    },
    mundo: {
      hecho: 'La fibra óptica une 22 capitales de región',
      parrafos: [
        'La Red Dorsal Nacional de Fibra Óptica une 22 capitales de región y 180 capitales de provincia del Perú. Por cada hilo de vidrio viajan destellos de luz infrarroja que llevan los datos de internet.',
        'Dentro del vidrio la luz va más lento que en el aire. El fabricante de una fibra muy usada indica un índice cercano a 1,47: cada kilómetro de vidrio demora a la luz lo mismo que casi un kilómetro y medio de vacío.',
      ],
      pregunta: {
        texto: 'Dos ciudades están unidas por fibra y por antenas de radio, con recorridos del mismo largo. ¿Por dónde llega antes una señal?',
        opciones: [
          { id: 'c', texto: 'Por la radio, que viaja en el aire', correcta: true },
          { id: 'fibra', texto: 'Por la fibra, porque lleva luz', error: 'OE2', siFuera: 'La luz y la radio van igual de rápido en el aire. Dentro del vidrio, la luz va cerca de 1,47 veces más lento.' },
          { id: 'igual', texto: 'Llegan juntas: las dos van a c', error: 'ME-RAPIDEZ', siFuera: 'Sería cierto si la fibra fuera un tubo vacío. En el vidrio, la rapidez es c entre el índice.' },
        ],
        porque: 'En el aire el índice es casi 1 y en la fibra, 1,47. Con el mismo recorrido, la luz de la fibra demora 1,47 veces más.',
      },
      fuente: 'Agencia Andina, 14 de enero de 2022 (red dorsal); Corning, ficha de la fibra SMF-28 (índice).',
    },
    resuelve: {
      generar(s) {
        const q = caso(RES4, s);
        if (q.q === 'l') { const L = q.L0 / q.n; return pega({
          enunciado: ['Una luz de ', lam0, ` = ${f(q.L0, 0)} nm en el aire entra a ${q.m} de n = ${f(q.n)}. ¿Cuánto mide su onda dentro?`], datos: [D.ln],
          pasos: [paso('pide', 'Piden la longitud de onda dentro del material.'), paso('datos', `En el aire mide ${f(q.L0, 0)} nm y el índice es ${f(q.n)}.`),
            paso('regla', 'La luz va más lento, pero entran las mismas crestas por segundo. Por eso se juntan:', LN),
            paso('cuentas', 'Se puede dejar todo en nanómetros:', [lam, ' = ', frac(f(q.L0, 0), f(q.n)), ` = ${NM(L)}`]),
            paso('sentido', 'Es más corta que en el aire, como debe ser. El color no cambió, porque la frecuencia es la misma.')],
          respuesta: [lam, ' = ', neg(NM(L))] }); }
        if (q.q === 't') { const v = C / q.n, t = q.d / v; return pega({
          enunciado: [`La luz recorre ${f(q.d, 1)} m dentro de ${q.m} de n = ${f(q.n)}. ¿Cuánto tarda?`], datos: [D.n, D.dv, D.c],
          pasos: [paso('pide', 'Piden el tiempo que la luz pasa dentro del material.'), paso('datos', `El recorrido es ${f(q.d, 1)} m y el índice, ${f(q.n)}. La rapidez no es c: hay que hallarla.`),
            paso('regla', 'Primero la rapidez en el medio y después el tiempo:', [...VN, '   ·   ', 't = ', frac('d', 'v')]),
            paso('cuentas', 'Las dos cuentas:', ['v = ', frac('3 × 10⁸', f(q.n)), ` = ${MS(v)}`, '   ·   ', 't = ', frac(f(q.d, 1), cient(v, 3)), ` = ${cient(t)} s`]),
            paso('sentido', `Es ${f(q.n)} veces lo que tardaría en el vacío. Si saliera menos que en el vacío, el índice estaría mal puesto.`)],
          respuesta: ['t = ', neg(`${cient(t)} s`)] }); }
        const n = C / q.v;
        return pega({
          enunciado: [`En un material, la luz avanza a ${cient(q.v)} m/s. ¿Cuál es su índice de refracción?`], datos: [D.n, D.c],
          pasos: [paso('pide', 'Piden el índice, que no lleva unidad.'), paso('datos', `La rapidez en el material es ${cient(q.v)} m/s; en el vacío, c.`),
            paso('regla', 'El índice dice cuántas veces cabe la rapidez del material en la del vacío:', ['n = ', frac('c', 'v')]),
            paso('cuentas', 'Las potencias de diez se simplifican:', ['n = ', frac('3 × 10⁸', cient(q.v)), ` = ${f(n)}`]),
            paso('sentido', 'Sale mayor que 1, como en todos los materiales de esta unidad. Un valor menor que 1 avisaría que la división está al revés.')],
          respuesta: ['n = ', neg(f(n))] });
      },
    },
    ahoraTu: {
      generar(s) {
        const q = caso(AHORA4, s);
        if (q.q === 'l') { const L = q.L0 / q.n; return pega({
          pregunta: ['Una luz de ', lam0, ` = ${f(q.L0, 0)} nm en el aire entra a ${q.m} de n = ${f(q.n)}. ¿Cuánto mide su onda dentro?`], datos: [D.ln],
          opciones: opciones(L, [
            { id: 'igual', valor: q.L0, error: 'ME-FREC', siFuera: t => `${t} es lo que mide en el aire. Lo que se conserva es la frecuencia; la onda se acorta.` },
            { id: 'por', valor: q.L0 * q.n, error: 'ME-POR-N', siFuera: t => `Salen ${t} si multiplicas por el índice. Al frenar, las crestas se juntan: se divide.` },
            { id: 'cua', valor: q.L0 / q.n / q.n, error: 'ME-POR-N', siFuera: t => `Salen ${t} si divides dos veces entre el índice. Basta una.` },
          ], NM),
          solucion: { texto: 'La onda se acorta tantas veces como dice el índice.', ecuacion: [lam, ' = ', frac(f(q.L0, 0), f(q.n)), ` = ${NM(L)}`] } }); }
        if (q.q === 'v') { const v = C / q.n; return pega({
          pregunta: [`¿Con qué rapidez viaja la luz dentro de ${q.m}, de índice n = ${f(q.n)}?`.replace('de el ', 'del ')], datos: [D.n, D.c],
          opciones: opciones(v, [
            { id: 'vacio', valor: C, error: 'ME-RAPIDEZ', siFuera: t => `${t} es la rapidez en el vacío. Dentro del material la luz va más lento.` },
            { id: 'por', valor: C * q.n, error: 'ME-POR-N', siFuera: t => `Salen ${t} si multiplicas por el índice. Sería más rápido que en el vacío, y el material la frena.` },
            { id: 'cua', valor: C / (q.n * q.n), error: 'ME-POR-N', siFuera: t => `Salen ${t} si divides dos veces entre el índice. Basta una.` },
          ], MS),
          solucion: { texto: 'La rapidez es c entre el índice.', ecuacion: ['v = ', frac('3 × 10⁸', f(q.n)), ` = ${MS(v)}`] } }); }
        if (q.q === 'n') { const n = C / q.v; return pega({
          pregunta: [`En un material, la luz avanza a ${cient(q.v, 3)} m/s. ¿Cuál es su índice de refracción?`], datos: [D.n, D.c],
          opciones: opciones(n, [
            { id: 'inv', valor: q.v / C, error: 'ME-POR-N', siFuera: t => `Sale ${t} si divides al revés. El índice es c entre la rapidez en el material, y da más que 1.` },
            { id: 'uno', valor: 1, error: 'ME-RAPIDEZ', siFuera: t => `El índice ${t} le toca al vacío, donde la luz va a c. Aquí va más lento.` },
            { id: 'cua', valor: n * n, error: 'ME-POR-N', siFuera: t => `Sale ${t} si elevas el índice al cuadrado. Es el cociente solo.` },
          ], x => f(x, 2)),
          solucion: { texto: 'Se compara la rapidez del vacío con la del material.', ecuacion: ['n = ', frac('3 × 10⁸', cient(q.v, 3)), ` = ${f(n)}`] } }); }
        const t = q.d * q.n / C;
        return pega({
          pregunta: [`¿Cuánto tarda la luz en recorrer ${f(q.d, 1)} m dentro de ${q.m} de n = ${f(q.n)}?`], datos: [D.n, D.dv, D.c],
          opciones: opciones(t, [
            { id: 'vacio', valor: q.d / C, error: 'ME-RAPIDEZ', siFuera: x => `Salen ${x} si usas la rapidez del vacío. Dentro del material la luz va más lento.` },
            { id: 'div', valor: q.d / C / q.n, error: 'ME-POR-N', siFuera: x => `Salen ${x} si crees que el material la acelera. La frena, así que tarda más que en el vacío.` },
            { id: 'cua', valor: q.d * q.n * q.n / C, error: 'ME-POR-N', siFuera: x => `Salen ${x} si aplicas el índice dos veces. Basta una.` },
          ], x => `${cient(x)} s`),
          solucion: { texto: `Dentro, la rapidez es ${cient(C / q.n)} m/s. El tiempo es la distancia entre ella.`, ecuacion: ['t = ', frac(f(q.d, 1), cient(C / q.n)), ` = ${cient(t)} s`] } });
      },
    },
  };

  // Arrastres de la regla y del medio.
  const logDe = pt => { const d = reglaEsp(1), g = RECTA().geometria(d); return d.min + (pt.x - g.x(d.min)) * (d.max - d.min) / (g.x(d.max) - g.x(d.min)); };
  const bandaDe = lg => BANDAS.find(b => lg >= b.a && lg < b.b) || (lg < -12 ? BANDAS[BANDAS.length - 1] : BANDAS[0]);
  const crestaN = a => Math.floor(10 / a - 0.25);   // la cresta de más a la derecha que cabe con n = 1

  // Mesa «regla continua»: λ en potencias de diez, de 10⁻¹² m a 10³ m, con la banda que le toca y su frecuencia.
  const nombreBanda = lg => (lg >= -6.4 && lg < -6.15 ? 'visible' : bandaDe(lg).texto);
  const reglaLibre = val => ({ datos: Object.assign(reglaEsp(), { elementos: reglaEsp().elementos.concat([{ tipo: 'punto', x: val.lg, color: 'd', rotulo: 'λ', fila: 3 }]) }), estado: {} });

  // E y B que avanzan (laboratorio 3D, 15 nov: exploración libre, sin predicciones). Desde la ronda 5 la onda avanza
  // sola (t con auto, en cámara lenta: 1 s de pantalla son 2,5 ns) y fis-espacio-3d la mueve sin rearmar (forma y mover). f, el período, B₀ y el valor de E en el origen los calcula el motor de
  // plantillas/ondas-electromagneticas (ondaDeLambda, campos e instante) a través de nucleo/fisica3d.js.
  const onda3 = val => F3.ondaEM(val);
  const mismo = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  const mesaOnda = {
    id: 'onda-3d', titulo: 'E y B que avanzan', pieza: 'fis-espacio-3d',
    consigna: 'La onda avanza sola, en cámara lenta. Gírala con el dedo y mírala de frente y de costado: E y B suben juntos.',
    controles: [
      // Abre en 6 m (f = 50 MHz): con 3 m la lectura decía «f = 100 MHz», el caso de la Predice de la idea 3.
      { id: 'lam', etiqueta: 'λ', color: 'c-d', min: 1.5, max: 6, paso: 1.5, inicio: 6, unidad: 'm', decimales: 1 },
      { id: 'E0', etiqueta: 'E₀', color: 'c-o', min: 1, max: 6, paso: 1, inicio: 3, unidad: 'V/m', decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: 20, paso: 0.5, inicio: 0, unidad: 'ns', decimales: 1, auto: { velocidad: 2.5 } },
    ],
    dibujo: val => ({ datos: onda3(val).datos, estado: {} }),
    lectura: val => { const o = onda3(val); return [fr, ` = ${f(o.f / 1e6, 0)} MHz · `, B0, ` = ${f(o.B0 * 1e9, 0)} nT · `, E, ` origen = ${f(o.Eorigen, 1)} V/m`]; },
    invitaciones: [
      { texto: 'Detén la onda cuando, en el origen, E apunte abajo con todo su valor.',
        logrado: val => mismo(onda3(val).Eorigen, -val.E0),
        bien: 'Justo ahí B también llega a su máximo: suben y bajan juntos.',
        pista: 'Avanza t de a poco y mira la bolita E del origen.' },
      { texto: 'Busca la onda de mayor frecuencia de la mesa.',
        logrado: (val, g, mesa) => mismo(onda3(val).f, onda3({ lam: mesa.controles[0].min, E0: 1, t: 0 }).f),
        bien: 'λ más corta, más vaivenes cada segundo: f = c/λ.' },
      { texto: 'Haz que B₀ valga 20 nT.',
        logrado: val => mismo(onda3(val).B0, 2e-8),
        bien: 'B₀ = E₀/c: un campo diminuto, pero siempre junto a E.',
        pista: 'B₀ sale de dividir E₀ entre c. ¿Qué E₀ da 20 nT?' },
      { texto: 'Guarda dos momentos de la misma onda separados por un período.',
        logrado: (val, guardados) => guardados.some(a => guardados.some(b => a.lam === b.lam && a.E0 === b.E0
          && mismo(Math.abs(a.t - b.t), onda3(a).T))),
        bien: 'Un período después la onda se ve igual: avanzó justo una λ.' },
    ],
  };

  // Mesa «La misma onda en cinco lugares» (Mesa 7, 22 dic 2026; docs/3d.md): E, B y el avance, perpendiculares entre sí, en
  // una antena de radio, un horno microondas, un control remoto, la luz del Sol y una placa de rayos X. t va en períodos de
  // cada onda (0,3 T por segundo: cámara muy lenta) y E se puede inclinar: B gira con él. Todo sale de nucleo/ondasem3d.js con
  // el motor de plantillas/ondas-electromagneticas (pieza fis-ondas-em-3d). Solo el horno está a escala: la lectura lo dice.
  const LUGARES3 = [{ valor: 'radio', texto: 'Antena de radio' }, { valor: 'horno', texto: 'Microondas' }, { valor: 'remoto', texto: 'Control remoto' },
    { valor: 'sol', texto: 'Luz del Sol' }, { valor: 'placa', texto: 'Rayos X' }];
  const o3 = val => ondasem3d().escena(val);
  const guardada = (val, gs) => gs.some(g => g.caso === val.caso);
  const mesaLugares = {
    id: 'onda-lugares-3d', titulo: 'La misma onda en cinco lugares', pieza: 'fis-ondas-em-3d',
    consigna: 'Elige un lugar. La onda avanza en cámara muy lenta. Gírala y toca los objetos. La lectura avisa si está a escala.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: LUGARES3, inicio: 'radio' },
      { id: 'ang', etiqueta: 'Inclinación de E', color: 'c-o', min: 0, max: 90, paso: 15, inicio: 0, unidad: '°', decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: 1, paso: 0.05, inicio: 0, unidad: 'T', decimales: 2, auto: { velocidad: 0.3, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: o3(val).datos, estado: {} }),
    lectura: val => {
      const M = ondasem3d(), r = o3(val);
      const junto = x => x.replace(/ /g, '\u00a0');             // un número no se separa de su unidad al cambiar de línea
      return [fr, junto(` = ${M.textoF(r.f)}`) + ' · ', lam, junto(` = ${M.textoL(r.lambda)}`) + ', ' + junto(r.aEscala ? 'a escala' : 'no a escala')];
    },
    invitaciones: [
      { texto: 'Pausa la onda cuando E valga cero en el marco del medio. ¿Cuánto vale B ahí?',
        logrado: val => o3(val).E === 0,
        bien: 'B también vale cero: los dos campos crecen y se anulan juntos.',
        pista: 'Pausa y avanza t de a poco hasta que la flecha gruesa de E desaparezca.' },
      { texto: 'Inclina E hasta que B quede vertical.',
        logrado: val => Math.abs(o3(val).dirB[1]) > 1 - 1e-9,
        bien: 'E quedó horizontal y B, vertical: siguen perpendiculares entre sí y al avance.',
        pista: 'B gira lo mismo que E. ¿Cuánto le falta para quedar vertical?' },
      { texto: 'Guarda la onda de mayor frecuencia y la de menor. Compara sus λ.',
        logrado: (val, gs) => { const fs = ondasem3d().CASOS.map(caso => o3({ caso, ang: 0, t: 0 }).f), tiene = x => gs.some(g => o3(g).f === x);
          return guardada(val, gs) && tiene(Math.max(...fs)) && tiene(Math.min(...fs)); },
        bien: 'Rayos X: 1,5 × 10¹⁹ Hz y 0,02 nm. Radio: 1,5 MHz y 200 m.',
        pista: 'Lee f en cada lugar y fíjate en el exponente de 10.' },
      { texto: 'Guarda la luz visible y una onda invisible con λ menor que su doble.',
        logrado: (val, gs) => guardada(val, gs) && gs.some(a => o3(a).region.visible) && gs.some(b => { const l = o3(b), v = o3({ caso: 'sol', ang: 0, t: 0 }); return !l.region.visible && l.lambda > v.lambda && l.lambda < 2 * v.lambda; }),
        bien: 'El infrarrojo del control es vecino de la luz: 940 nm frente a 550 nm.',
        pista: 'El doble de 550 nm es 1100 nm. ¿Qué onda queda por debajo?' },
      { texto: 'Encuentra el lugar donde la onda está dibujada a escala.',
        logrado: val => o3(val).aEscala,
        bien: 'En los 30,6 cm del horno caben 2,5 λ: justo las que ves.',
        pista: 'Busca una λ que quepa pocas veces en el objeto dibujado.' },
    ],
  };

  return {
    unidad: 'fisica.ondas-electromagneticas',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/fis-onda-em.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/recta.js',
      '/plantillas/ondas-electromagneticas/motor.js', '/nucleo/fisica3d.js', '/nucleo/kit/piezas/fis-espacio-3d.js',
      '/nucleo/ondasem3d.js', '/nucleo/kit/piezas/fis-ondas-em-3d.js',
      '/app/sala/holo-lab.js', '/app/sala/holo-luz.js', '/contenido/escenas/fisica/ondas-electromagneticas.js'],
    letras: { E: 'campo eléctrico', 'E₀': 'amplitud del campo eléctrico', B: 'campo magnético', 'B₀': 'amplitud del campo magnético',
      'λ': 'longitud de onda', 'λ₀': 'longitud de onda en el aire', f: 'frecuencia', c: 'rapidez de la luz en el vacío', v: 'rapidez de la luz en un medio',
      n: 'índice de refracción', d: 'distancia recorrida', t: 'tiempo', T: 'período', I: 'intensidad', 'ε₀': 'constante eléctrica del vacío' },
    // Glosario del tema (docs/teoria.md, 4d). Longitud de onda viene de ondas mecánicas; campo eléctrico, de electrostática;
    // los rayos X, de física moderna. Las definiciones de «onda electromagnética» y «vacío» no dicen que la onda cruza el
    // vacío: es la Predice de la primera idea.
    glosario: [
      { termino: 'onda electromagnética', def: 'Un campo eléctrico y uno magnético que oscilan juntos y avanzan, a 90° entre sí y con el avance.', simple: 'Dos campos que oscilan juntos y avanzan.',
        formas: ['onda electromagnética', 'ondas electromagnéticas'], ejemplos: ['La luz de una vela.', 'La señal de una emisora de radio.', 'Los rayos X de una placa de tórax.'], ver: ['en fase', 'espectro electromagnético'] },
      { termino: 'en fase', def: 'Dos oscilaciones que llegan a su máximo y pasan por cero a la vez.', simple: 'Suben, bajan y se anulan juntas.',
        ejemplos: ['El campo eléctrico y el magnético de una onda.', 'Dos niños que se columpian a la par.', 'Dos relojes que hacen tic a la vez.'], ver: ['onda electromagnética'] },
      { termino: 'vacío', def: 'Espacio donde casi no hay materia, ni siquiera aire.', simple: 'Lugar sin aire ni otro material.',
        ejemplos: ['El espacio entre la Tierra y la Luna.', 'La pared doble de un termo, de donde se sacó el aire.', 'El interior de un envase sellado al vacío, casi sin aire.'], ver: ['rapidez de la luz'] },
      { termino: 'rapidez de la luz', simbolo: 'c', medida: 'm/s', def: 'Lo que avanza la luz cada segundo en el vacío: 3 × 10⁸ m/s.', simple: '300 000 km en cada segundo.',
        ejemplos: ['A la Luna, 3,84 × 10⁸ m, la luz tarda 1,28 s.', 'Del Sol a la Tierra tarda unos 500 s.', 'En un segundo daría más de 7 vueltas a la Tierra.'], ver: ['vacío', 'índice de refracción'] },
      { termino: 'año luz', formas: ['año luz', 'años luz'], def: 'Distancia que recorre la luz en un año: unos 9,5 × 10¹⁵ m. Es una distancia, no un tiempo.', simple: 'Lo que la luz avanza en un año.',
        ejemplos: ['Próxima Centauri está a unos 4,2.', 'Una estrella a 80 se ve como era hace 80 años.', 'La Luna está a mucho menos: 1,28 segundos luz.'], ver: ['rapidez de la luz'] },
      { termino: 'espectro electromagnético', def: 'Todas las ondas electromagnéticas ordenadas por su longitud de onda, de los rayos gamma a la radio.', simple: 'La lista ordenada de todas estas ondas.',
        formas: ['espectro electromagnético', 'espectro'], ejemplos: ['Una AM de 1,5 MHz, con λ = 200 m, cae en la radio.', 'Una luz de 500 nm cae en la franja visible.', 'Una onda de 10⁻¹⁰ m cae en los rayos X.'], ver: ['luz visible', 'ondas de radio'] },
      { termino: 'luz visible', def: 'La franja del espectro que ve el ojo: longitudes de onda de unos 400 a 700 nm.', simple: 'La parte del espectro que vemos.',
        formas: ['luz visible', 'visible'], ejemplos: ['Rojo: unos 700 nm.', 'Verde: unos 530 nm.', 'Violeta: unos 400 nm.'], ver: ['infrarrojo', 'ultravioleta'] },
      { termino: 'ondas de radio', def: 'Las ondas electromagnéticas más largas, de más de un metro. Llevan las señales de AM y FM.',
        formas: ['ondas de radio', 'onda de radio'], ejemplos: ['Una AM de 1 MHz mide 300 m.', 'La de un radio de mano de 150 MHz mide 2 m.', 'El radar de Jicamarca trabaja en esta banda.'], ver: ['espectro electromagnético'] },
      { termino: 'microondas', def: 'Ondas de un milímetro a un metro de largo. Las usan el horno, el wifi y los radares.',
        ejemplos: ['El horno: 2,45 GHz, unos 12 cm.', 'Un wifi de 5 GHz: 6 cm.', 'Un radar de 24 GHz: 1,25 cm.'], ver: ['espectro electromagnético'] },
      { termino: 'infrarrojo', def: 'Ondas más largas que la luz roja y más cortas que las microondas. No se ven.', simple: 'Ondas algo más largas que la luz roja.',
        formas: ['infrarrojo', 'infrarrojos', 'infrarroja'], ejemplos: ['La señal del control remoto del televisor.', 'El calor que llega de una brasa sin tocarla.', 'La luz de una fibra óptica, de unos 1550 nm.'], ver: ['luz visible'] },
      { termino: 'ultravioleta', def: 'Ondas más cortas que la luz violeta. No se ven y pueden quemar la piel.', simple: 'Ondas algo más cortas que la luz violeta.',
        formas: ['ultravioleta', 'ultravioletas'], ejemplos: ['La parte del Sol que quema sin que se vea.', 'La lámpara que revela marcas en un billete.', 'Una onda de 300 nm, más corta que la violeta.'], ver: ['luz visible'] },
      { termino: 'rayos gamma', def: 'Las ondas electromagnéticas más cortas y de mayor frecuencia. Salen de los núcleos de los átomos.',
        formas: ['rayos gamma', 'gamma'], ejemplos: ['Los que emite el cobalto-60.', 'Una onda de 10⁻¹² m.', 'Los que se usan para esterilizar material médico.'], ver: ['espectro electromagnético'] },
      { termino: 'índice de refracción', simbolo: 'n', def: 'Cuántas veces más lenta va la luz en un medio que en el vacío: n = c/v.', simple: 'Cuántas veces frena la luz un material.',
        formas: ['índice de refracción', 'índices de refracción'], ejemplos: ['Agua, 1,33: la luz va a unos 2,26 × 10⁸ m/s.', 'Vidrio, 1,5: va a 2 × 10⁸ m/s.', 'Diamante, 2,4: va a 1,25 × 10⁸ m/s.'], ver: ['rapidez de la luz', 'medio transparente'] },
      { termino: 'medio transparente', def: 'Material que deja pasar la luz visible. La luz lo cruza más lento que el vacío.', simple: 'Material que la luz atraviesa.',
        ejemplos: ['El agua limpia.', 'El vidrio de una ventana.', 'El aceite de cocina.'], ver: ['índice de refracción'] },
    ],
    // Laboratorio: la regla del espectro sin bandas fijas (el punto corre de a cuarto de potencia), la onda con un
    // rango de λ más amplio (y su frecuencia) y el cambio de medio de la idea 4.
    laboratorio: [
      mesaLugares,
      mesaOnda,
      {
        id: 'regla-continua', titulo: 'Recorre todo el espectro', pieza: 'recta',
        consigna: 'Corre el punto λ por la regla, de los rayos gamma a la radio. Mira en qué banda cae y su frecuencia.',
        controles: [{ id: 'lg', etiqueta: 'log λ', color: 'c-d', min: -12, max: 3, paso: 0.25, inicio: -6.25, unidad: '', decimales: 2 }],
        dibujo: val => reglaLibre(val),
        lectura: val => [`${nombreBanda(val.lg)}: `, lam, ' ≈ ', `${cient(Math.pow(10, val.lg), 1)} m · `, fr, ` ≈ ${cient(C / Math.pow(10, val.lg), 1)} Hz`],
        arrastres: [{ id: 'lambda', etiqueta: 'punto λ sobre la regla', color: 'c-d',
          donde: val => ({ x: RECTA().geometria(reglaLibre(val).datos).x(val.lg), y: RECTA().geometria(reglaLibre(val).datos).filaY(3) }),
          mover: pt => ({ lg: logDe(pt) }) }],
        invitaciones: [
          { texto: 'Lleva el punto a la banda de las microondas.',
            logrado: val => nombreBanda(val.lg) === 'microondas',
            bien: 'Del milímetro al metro: aquí viven el horno y el wifi.' },
          { texto: 'Sal de la franja visible hacia el lado de mayor frecuencia.',
            logrado: val => nombreBanda(val.lg) === 'ultravioleta',
            bien: 'Ultravioleta: onda más corta que la violeta. No se ve, pero puede quemar la piel.' },
          { texto: 'Pon el punto donde la frecuencia valga 3 × 10¹⁴ Hz.',
            logrado: val => Math.abs(C / Math.pow(10, val.lg) / 3e14 - 1) < 1e-9,
            bien: 'Un micrómetro, justo pasando el rojo: infrarrojo, el que sentimos como calor.' },
          { texto: 'Lleva el punto a la frecuencia más alta de toda la regla.',
            logrado: val => val.lg <= -12 + 1e-9,
            bien: 'Rayos gamma: la λ más corta da la f más alta.' },
          { texto: 'Guarda dos puntos separados por un factor de diez y compara sus frecuencias.',
            logrado: (val, guardados) => guardados.some(g => Math.abs(Math.abs(g.lg - val.lg) - 1) < 1e-9)
              && guardados.some(g => g.lg === val.lg),
            bien: 'Diez veces más λ, diez veces menos f: el producto sigue siendo c.' },
        ],
      },
      {
        id: 'onda-larga', titulo: 'Ondas largas y cortas', pieza: 'fis-onda-em',
        consigna: 'Toma la primera cresta de E y estírala: más alta, más campo; más lejos, onda más larga. Lee B₀ y la frecuencia.',
        controles: [
          { id: 'E', etiqueta: 'E₀', color: 'c-o', min: 50, max: 400, paso: 50, inicio: 200, unidad: 'V/m', decimales: 0 },
          { id: 'L', etiqueta: 'λ', color: 'c-d', min: 2, max: 9, paso: 1, inicio: 6, unidad: 'm', decimales: 0 },
        ],
        dibujo: val => ({ datos: ondaEM(val.E, val.L), estado: {} }),
        lectura: val => lec([fr, ` ${ig(C / val.L)} ${cient(C / val.L)} Hz · `, B0, ` ${ig(val.E / C)} ${cient(val.E / C)} T`]),
        arrastres: [{ id: 'cresta', etiqueta: 'primera cresta del campo eléctrico', color: 'c-o',
          donde: val => cresta(val.E, val.L), mover: (pt, val) => deCresta(pt, val.E, val.L) }],
        invitaciones: [
          // Hasta el 22 dic pedía 100 MHz (λ = 3 m), el caso de la Predice de la idea 3. 150 MHz: 3e8 ÷ 1,5e8 = 2 m.
          { texto: 'Consigue una onda de 150 MHz, como la de algunos radios de mano.',
            logrado: val => Math.abs(C / val.L / 1.5e8 - 1) < 1e-9,
            bien: 'λ = 2 m: una onda de radio del alto de una puerta.' },
          { texto: 'Busca la frecuencia más baja que permite la mesa.',
            logrado: val => C / val.L <= C / 9 * (1 + 1e-9),
            bien: 'La onda más larga es la de menor frecuencia. ¿Cambió su rapidez?' },
          { texto: 'Haz que B₀ valga justo 10⁻⁶ T.',
            logrado: val => Math.abs(val.E / C / 1e-6 - 1) < 1e-9,
            bien: 'E₀ = 300 V/m: el campo eléctrico es c veces el magnético.' },
          { texto: 'Guarda dos ondas con el mismo E₀ y distinta λ. ¿Cambió B₀?',
            logrado: (val, guardados) => guardados.some(g => g.E === val.E && g.L !== val.L)
              && guardados.some(g => g.E === val.E && g.L === val.L),
            bien: 'B₀ solo sigue a E₀: la longitud de onda no lo toca.' },
        ],
      },
      Object.assign({ id: 'cambio-medio', titulo: 'Luz que cambia de medio', pieza: 'ejes', invitaciones: [
        { texto: 'Haz que la luz roja mida 350 nm dentro del medio.',
          logrado: val => val.col === 'rojo' && Math.abs(COLORES[val.col] / val.n - 350) < 1e-6,
          bien: 'Con n = 2 va a la mitad de c y las crestas se juntan.' },
        { texto: 'Busca el medio donde la luz va más lenta.',
          logrado: val => val.n >= 2.4 - 1e-9,
          bien: 'n = 2,4, como el diamante: la luz va a 1,25 × 10⁸ m/s.' },
        { texto: 'Haz que las crestas no cambien al cruzar la línea punteada.',
          logrado: val => Math.abs(COLORES[val.col] / val.n - COLORES[val.col]) < 1e-9,
          bien: 'Con n = 1 el medio es como el vacío: nada frena la luz.' },
        { texto: 'Guarda dos casos con el mismo color y distinto medio. ¿Cambió el color?',
          logrado: (val, guardados) => guardados.some(g => g.col === val.col && g.n !== val.n)
            && guardados.some(g => g.col === val.col && g.n === val.n),
          bien: 'El color lo fija la frecuencia, y la frecuencia no cambia al entrar.' },
      ] }, medioIdea.juega, { mision: undefined }),   // la mesa es libre: tiene sus invitaciones, no la misión del juego
    ],
    historia: {
      texto: 'Electricidad, magnetismo e inducción parecían temas distintos. En 1865, Maxwell publicó una teoría del campo electromagnético que predecía ondas que avanzan solas, y calculó su rapidez: coincidía con la de la luz. La luz resultó ser una de esas ondas. Las cuatro ecuaciones compactas que se enseñan hoy son una reescritura posterior.',
      pregunta: '¿Qué tendría que medir alguien para saber que la luz es una onda de campos?',
      fuente: { titulo: 'Maxwell, A dynamical theory of the electromagnetic field (1865)', url: 'https://doi.org/10.1098/rstl.1865.0008' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'onda-lugares-3d': ['campos-cruzados', 'espectro'],
      'onda-3d': ['campos-cruzados'],
      'regla-continua': ['espectro'],
      'onda-larga': ['campos-cruzados'],
      'cambio-medio': ['cambio-de-medio'],
    },
    // «Lee», «Mira», la regla, el mundo y lo de Predice que no entra en la huella van con los números pegados a su unidad.
    ideas: [campos, rapidez, espectro, medioIdea].map(i => Object.assign(i, { lee: pega(i.lee), regla: pega(i.regla), mundo: pega(i.mundo),
      mira: Object.assign({}, i.mira, { pasos: i.mira.pasos.map(q => Object.assign({}, q, { texto: pega(q.texto), ecuacion: pega(q.ecuacion) })) }),
      predice: Object.assign({}, i.predice, { datos: pega(i.predice.datos), coincide: pega(i.predice.coincide) }) })),
  };
});
